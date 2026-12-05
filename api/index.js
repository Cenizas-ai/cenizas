/**
 * Vercel serverless entry: runs the Express API (backend/app.js) as one function.
 * vercel.json rewrites /api/* and /sitemap.xml here; req.url keeps the original path,
 * so Express routes work unchanged. The MongoDB connection is reused across warm invocations.
 */
import app from '../backend/app.js';
import { connectDB } from '../backend/config/db.js';

let ready;

export default async function handler(req, res) {
  ready ??= connectDB().catch((err) => {
    ready = undefined; // retry on the next request
    throw err;
  });
  try {
    await ready;
  } catch (err) {
    console.error('[db] connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Service temporarily unavailable. Please try again shortly.' }));
    return;
  }
  return app(req, res);
}
