import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { Readable } from 'stream';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = path.resolve(__dirname, '../uploads');
const { cloud_name, api_key, api_secret } = env.storage.cloudinary;
const hasCloudinary = !!(cloud_name && api_key && api_secret);
// Configure whenever keys exist, so files already in Cloudinary stay readable even if the driver changes.
if (hasCloudinary) cloudinary.config({ ...env.storage.cloudinary, secure: true });
const useCloudinary = env.storage.driver === 'cloudinary' && hasCloudinary;
// Serverless hosts (Vercel) have a read-only, temporary disk, so without Cloudinary files go into
// MongoDB (GridFS). STORAGE_DRIVER=mongo forces this anywhere.
const useMongo = !useCloudinary && (env.storage.driver === 'mongo' || env.serverless);
export const storageDriver = useCloudinary ? 'cloudinary' : useMongo ? 'mongo' : 'local';

const EXT = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'application/pdf': 'pdf',
  'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};
const safeFolder = (f = 'general') => f.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'general';
const bucket = (name) => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: name });
const PUBLIC_BUCKET = 'publicfiles';
const PRIVATE_BUCKET = 'privatefiles';

async function putGrid(bucketName, file, folder) {
  const upload = bucket(bucketName).openUploadStream(file.originalname?.slice(0, 200) || 'file', {
    metadata: { folder, contentType: file.mimetype, size: file.size },
  });
  await new Promise((resolve, reject) => {
    Readable.from(file.buffer).pipe(upload).on('finish', resolve).on('error', reject);
  });
  return String(upload.id);
}

function gridId(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return new mongoose.Types.ObjectId(String(id));
}

/** Open a GridFS file for streaming. Returns null if it does not exist. */
export async function openGridFile(id, { isPrivate = false } = {}) {
  const _id = gridId(id);
  if (!_id) return null;
  const b = bucket(isPrivate ? PRIVATE_BUCKET : PUBLIC_BUCKET);
  const [doc] = await b.find({ _id }).limit(1).toArray();
  if (!doc) return null;
  return { doc, contentType: doc.metadata?.contentType || 'application/octet-stream', stream: () => b.openDownloadStream(_id) };
}

export const kindOf = (mime) => (mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : 'document');

/** Store a public media file. Returns { url, storageKey, driver, width?, height? } */
export async function storePublic(file, folder = 'general') {
  folder = safeFolder(folder);
  if (useCloudinary) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: `cenizas/${folder}`, resource_type: 'auto' }, (err, res) => (err ? reject(err) : resolve(res)))
        .end(file.buffer);
    });
    return { url: result.secure_url, storageKey: `${result.resource_type}:${result.public_id}`, driver: 'cloudinary', width: result.width, height: result.height };
  }
  if (useMongo) {
    const id = await putGrid(PUBLIC_BUCKET, file, folder);
    return { url: `${env.apiUrl}/api/files/${id}`, storageKey: id, driver: 'mongo' };
  }
  const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${EXT[file.mimetype] || 'bin'}`;
  const dir = path.join(UPLOAD_ROOT, 'public', folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), file.buffer);
  const key = `${folder}/${name}`;
  return { url: `${env.apiUrl}/uploads/${key}`, storageKey: key, driver: 'local' };
}

/** Store a private file (resumes). Never publicly addressable. */
export async function storePrivate(file, folder = 'resumes') {
  folder = safeFolder(folder);
  if (useCloudinary) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        // Raw files keep their extension in the public ID, so Cloudinary knows the format (resume.pdf, not "N/A").
        .upload_stream({
          folder: `cenizas-private/${folder}`, resource_type: 'raw', type: 'private',
          public_id: `${Date.now()}-${crypto.randomBytes(12).toString('hex')}.${EXT[file.mimetype] || 'bin'}`,
        }, (err, res) => (err ? reject(err) : resolve(res)))
        .end(file.buffer);
    });
    return { storageKey: result.public_id, driver: 'cloudinary' };
  }
  if (useMongo) return { storageKey: await putGrid(PRIVATE_BUCKET, file, folder), driver: 'mongo' };
  const name = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}.${EXT[file.mimetype] || 'bin'}`;
  const dir = path.join(UPLOAD_ROOT, 'private', folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), file.buffer);
  return { storageKey: `${folder}/${name}`, driver: 'local' };
}

/** Resolve a private file for an authenticated download. */
export async function privateFile({ storageKey, driver }) {
  if (driver === 'mongo') {
    const f = await openGridFile(storageKey, { isPrivate: true });
    if (!f) throw new Error('File not found');
    return { grid: f };
  }
  if (driver === 'cloudinary') {
    // Fetched server-side and streamed to the admin, so the file arrives with its real name and type.
    const url = cloudinary.utils.private_download_url(storageKey, '', { resource_type: 'raw', type: 'private', expires_at: Math.floor(Date.now() / 1000) + 300 });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Cloudinary download failed (${res.status})`);
    return { buffer: Buffer.from(await res.arrayBuffer()) };
  }
  const full = path.resolve(UPLOAD_ROOT, 'private', storageKey);
  if (!full.startsWith(path.join(UPLOAD_ROOT, 'private'))) throw new Error('Invalid storage key');
  return { path: full };
}

export async function removeStored({ storageKey, driver }) {
  try {
    if (driver === 'mongo') {
      const _id = gridId(storageKey);
      if (_id) await bucket(PUBLIC_BUCKET).delete(_id);
    } else if (driver === 'cloudinary') {
      const [resourceType, ...rest] = storageKey.split(':');
      await cloudinary.uploader.destroy(rest.join(':'), { resource_type: resourceType });
    } else {
      const full = path.resolve(UPLOAD_ROOT, 'public', storageKey);
      if (full.startsWith(path.join(UPLOAD_ROOT, 'public'))) await fs.unlink(full);
    }
  } catch (err) {
    console.warn('[storage] remove failed:', err.message);
  }
}
