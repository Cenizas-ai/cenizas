import { makeCrud } from '../controllers/crudFactory.js';
import Service from '../models/Service.js';
import Product from '../models/Product.js';
import CaseStudy from '../models/CaseStudy.js';
import Client from '../models/Client.js';
import TeamMember from '../models/TeamMember.js';
import Insight from '../models/Insight.js';
import Event from '../models/Event.js';
import GalleryItem from '../models/GalleryItem.js';
import Career from '../models/Career.js';
import ZenKnowledge from '../models/ZenKnowledge.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import Appointment from '../models/Appointment.js';
import JobApplication from '../models/JobApplication.js';
import Media from '../models/Media.js';
import Visitor from '../models/Visitor.js';
import ZenConversation from '../models/ZenConversation.js';

/** Content resources exposed both publicly (published only) and to the admin CMS. */
export const contentResources = {
  services: makeCrud(Service, { searchFields: ['title', 'shortDescription'], populate: { path: 'relatedCaseStudies', select: 'name title slug coverImage businessCategory published' } }),
  products: makeCrud(Product, { searchFields: ['name', 'category', 'tagline'] }),
  'case-studies': makeCrud(CaseStudy, { searchFields: ['name', 'title', 'summary'], arrayFilterFields: ['categories'] }),
  clients: makeCrud(Client, { searchFields: ['name', 'industry'], lookupField: '_id', publicQuery: { published: true, assetsApproved: true } }),
  team: makeCrud(TeamMember, { searchFields: ['name', 'designation', 'domain'], filterFields: ['domain'], lookupField: '_id' }),
  insights: makeCrud(Insight, {
    searchFields: ['title', 'excerpt'], filterFields: ['category'], sort: '-publishedAt -createdAt',
    populate: { path: 'author', select: 'name designation photo linkedinUrl' }, publicSelect: '-content',
  }),
  events: makeCrud(Event, { searchFields: ['title', 'location', 'summary'], filterFields: ['category'], sort: '-date' }),
  gallery: makeCrud(GalleryItem, { searchFields: ['title', 'caption'], filterFields: ['category', 'type', 'event'], lookupField: '_id', sort: 'order -createdAt', populate: { path: 'event', select: 'title slug' } }),
  careers: makeCrud(Career, { searchFields: ['title', 'department', 'location'], filterFields: ['department', 'employmentType'] }),
  knowledge: makeCrud(ZenKnowledge, { searchFields: ['title', 'question', 'content', 'category'], filterFields: ['category'], lookupField: '_id', sort: '-priority title' }),
};

/** Admin-only resources (submissions & media). */
export const adminResources = {
  enquiries: makeCrud(ContactEnquiry, { searchFields: ['fullName', 'email', 'company', 'message'], filterFields: ['status', 'source', 'service'], lookupField: '_id', sort: '-createdAt' }),
  appointments: makeCrud(Appointment, { searchFields: ['fullName', 'email', 'company', 'reference'], filterFields: ['status', 'date'], lookupField: 'reference', sort: '-createdAt' }),
  applications: makeCrud(JobApplication, { searchFields: ['fullName', 'email', 'position'], filterFields: ['status', 'position'], lookupField: '_id', sort: '-createdAt', populate: { path: 'career', select: 'title slug' } }),
  visitors: makeCrud(Visitor, { searchFields: ['name', 'email', 'phone', 'visitorId', 'lastPage'], filterFields: ['device', 'browser'], lookupField: 'visitorId', sort: '-lastSeen' }),
  conversations: makeCrud(ZenConversation, { searchFields: ['name', 'email', 'phone', 'messages.content'], filterFields: ['status'], lookupField: 'sessionId', sort: '-lastMessageAt' }),
  media: makeCrud(Media, { searchFields: ['originalName', 'alt'], filterFields: ['type', 'folder'], lookupField: '_id', sort: '-createdAt' }),
};
