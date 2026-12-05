import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = path.resolve(__dirname, '../uploads');
const useCloudinary = env.storage.driver === 'cloudinary' && env.storage.cloudinary.cloud_name;
if (useCloudinary) cloudinary.config({ ...env.storage.cloudinary, secure: true });

const EXT = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'application/pdf': 'pdf',
  'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};
const safeFolder = (f = 'general') => f.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'general';
// Serverless hosts (Vercel) have a read-only, temporary disk: uploads must go to Cloudinary there.
function assertWritableDisk() {
  if (env.serverless) {
    const err = new Error('File uploads need Cloudinary on this host. Set STORAGE_DRIVER=cloudinary and the CLOUDINARY_* variables.');
    err.status = 503; err.statusCode = 503; err.expose = true;
    throw err;
  }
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
  assertWritableDisk();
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
        .upload_stream({ folder: `cenizas-private/${folder}`, resource_type: 'raw', type: 'private' }, (err, res) => (err ? reject(err) : resolve(res)))
        .end(file.buffer);
    });
    return { storageKey: result.public_id, driver: 'cloudinary' };
  }
  assertWritableDisk();
  const name = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}.${EXT[file.mimetype] || 'bin'}`;
  const dir = path.join(UPLOAD_ROOT, 'private', folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), file.buffer);
  return { storageKey: `${folder}/${name}`, driver: 'local' };
}

/** Resolve a private file for an authenticated download. */
export function privateFile({ storageKey, driver }) {
  if (driver === 'cloudinary') {
    return { redirect: cloudinary.utils.private_download_url(storageKey, '', { resource_type: 'raw', type: 'private', expires_at: Math.floor(Date.now() / 1000) + 300 }) };
  }
  const full = path.resolve(UPLOAD_ROOT, 'private', storageKey);
  if (!full.startsWith(path.join(UPLOAD_ROOT, 'private'))) throw new Error('Invalid storage key');
  return { path: full };
}

export async function removeStored({ storageKey, driver }) {
  try {
    if (driver === 'cloudinary') {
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
