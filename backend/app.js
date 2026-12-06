import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { notFound, errorHandler } from './middleware/error.js';
import { UPLOAD_ROOT, openGridFile } from './services/storage.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import { sitemap } from './controllers/publicController.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowed = [env.clientUrl, ...(env.isProd ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173'])];
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)), credentials: false }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
if (!env.isProd) app.use(morgan('dev'));

// Public media only. Private files (resumes) are served exclusively via authenticated admin routes.
app.use('/uploads', express.static(path.join(UPLOAD_ROOT, 'public'), { maxAge: '30d', immutable: true, index: false, dotfiles: 'deny' }));

// Public media stored in MongoDB (used on Vercel when Cloudinary is not configured).
app.get('/api/files/:id', async (req, res, next) => {
  try {
    const f = await openGridFile(req.params.id);
    if (!f) return res.status(404).json({ message: 'File not found' });
    res.type(f.contentType);
    res.setHeader('Content-Length', f.doc.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    if (f.contentType === 'image/svg+xml') res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    f.stream().on('error', () => res.destroy()).pipe(res);
  } catch (err) { next(err); }
});
app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.get('/sitemap.xml', sitemap);
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
