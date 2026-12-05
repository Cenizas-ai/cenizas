import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';
import { zenMode } from './services/zen.js';

try {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[api] CENIZAS API listening on ${env.apiUrl} (${env.nodeEnv})`);
    console.log(`[zen] mode: ${zenMode()}`);
  });
} catch (err) {
  console.error('[startup] failed:', err.message);
  process.exit(1);
}
