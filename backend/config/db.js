import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  if (mongoose.connection.readyState === 1) return;
  // Small pool on serverless: each function instance keeps its own connection.
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000, ...(env.serverless ? { maxPoolSize: 5 } : {}) });
  console.log(`[db] connected to ${mongoose.connection.name}`);
}
