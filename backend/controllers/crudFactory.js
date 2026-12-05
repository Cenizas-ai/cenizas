import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PROTECTED = ['_id', 'id', 'createdAt', 'updatedAt', '__v'];

/**
 * Generic CMS controller: search, filters, pagination, publish/unpublish, CRUD.
 * options:
 *  - searchFields: fields used for case-insensitive search (?q=)
 *  - filterFields: query params allowed as exact filters (?category=Healthcare)
 *  - arrayFilterFields: array fields filtered with $in
 *  - sort: default sort
 *  - populate: populate spec
 *  - publicQuery: extra filter for public listing (default { published: true })
 *  - publicSelect: projection for public list
 */
export function makeCrud(Model, options = {}) {
  const {
    searchFields = ['title'],
    filterFields = [],
    arrayFilterFields = [],
    sort = 'order -createdAt',
    populate,
    publicQuery = { published: true },
    publicSelect,
    lookupField = 'slug',
  } = options;

  function buildQuery(query, isPublic) {
    const filter = isPublic ? { ...publicQuery } : {};
    if (query.q) {
      const re = new RegExp(escapeRegex(String(query.q).slice(0, 80)), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: re }));
    }
    for (const f of filterFields) if (query[f] !== undefined && query[f] !== '' && query[f] !== 'all') filter[f] = query[f];
    for (const f of arrayFilterFields) if (query[f] && query[f] !== 'all') filter[f] = { $in: String(query[f]).split(',') };
    if (!isPublic && query.published !== undefined && query.published !== '') filter.published = query.published === 'true';
    if (query.featured === 'true') filter.featured = true;
    return filter;
  }

  const list = (isPublic) =>
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || (isPublic ? 24 : 20)));
      const filter = buildQuery(req.query, isPublic);
      const sortBy = req.query.sort && /^-?[a-zA-Z.]+$/.test(req.query.sort) ? req.query.sort : sort;
      let q = Model.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit);
      if (populate) q = q.populate(populate);
      if (isPublic && publicSelect) q = q.select(publicSelect);
      const [items, total] = await Promise.all([q.lean({ virtuals: true }), Model.countDocuments(filter)]);
      res.json({ items, page, limit, total, pages: Math.ceil(total / limit) || 1 });
    });

  const findOne = async (idOrSlug, isPublic) => {
    const or = [];
    if (mongoose.isValidObjectId(idOrSlug)) or.push({ _id: idOrSlug });
    if (Model.schema.path(lookupField)) or.push({ [lookupField]: idOrSlug });
    if (!or.length) throw ApiError.notFound();
    let q = Model.findOne({ $or: or, ...(isPublic ? publicQuery : {}) });
    if (populate) q = q.populate(populate);
    const doc = await q;
    if (!doc) throw ApiError.notFound(`${Model.modelName} not found`);
    return doc;
  };

  const sanitize = (body = {}) => {
    const data = { ...body };
    for (const k of PROTECTED) delete data[k];
    return data;
  };

  return {
    publicList: list(true),
    adminList: list(false),
    publicGet: asyncHandler(async (req, res) => res.json(await findOne(req.params.id, true))),
    adminGet: asyncHandler(async (req, res) => res.json(await findOne(req.params.id, false))),
    create: asyncHandler(async (req, res) => {
      const doc = await Model.create(sanitize(req.body));
      res.status(201).json(doc);
    }),
    update: asyncHandler(async (req, res) => {
      const doc = await findOne(req.params.id, false);
      doc.set(sanitize(req.body));
      await doc.save();
      res.json(doc);
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await findOne(req.params.id, false);
      await doc.deleteOne();
      res.json({ ok: true });
    }),
    togglePublish: asyncHandler(async (req, res) => {
      const doc = await findOne(req.params.id, false);
      doc.published = req.body.published ?? !doc.published;
      await doc.save();
      res.json(doc);
    }),
  };
}
