import dotenv from 'dotenv';
dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}
// On Vercel NODE_ENV must stay unset at build time (so dev tools install), so VERCEL also means production.
const isProd = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
if (isProd && process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}

export const env = {
  nodeEnv: isProd ? 'production' : process.env.NODE_ENV || 'development',
  isProd,
  serverless: !!process.env.VERCEL,
  port: Number(process.env.PORT) || 5000,
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  apiUrl: (process.env.API_URL || 'http://localhost:5000').replace(/\/$/, ''),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || 'CENIZAS <no-reply@example.com>',
  },
  notifyEmail: process.env.NOTIFY_EMAIL,
  storage: {
    driver: process.env.STORAGE_DRIVER || 'local',
    cloudinary: {
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    },
    maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 100,
  },
  zen: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.ZEN_MODEL || 'claude-opus-5-5',
    effort: process.env.ZEN_EFFORT || 'low',
    storeConversations: process.env.ZEN_STORE_CONVERSATIONS !== 'false',
    retentionDays: Number(process.env.ZEN_RETENTION_DAYS) || 180,
  },
};
