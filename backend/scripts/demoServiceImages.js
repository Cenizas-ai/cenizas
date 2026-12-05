/**
 * Sets illustrated images on the services (image) and products (heroImage) that have none,
 * using the SVGs from scripts/demoServiceArt.js. Replace them with real visuals in Admin any time.
 *   npm run seed:demo-service-images               add them (only fills empty fields)
 *   npm run seed:demo-service-images -- --remove   clear them again (only these generated images)
 */
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Service from '../models/Service.js';
import Product from '../models/Product.js';

await mongoose.connect(env.mongoUri);
if (process.argv.includes('--remove')) {
  const s = await Service.updateMany({ image: /^\/demo-services\// }, { $unset: { image: 1 } });
  const p = await Product.updateMany({ heroImage: /^\/demo-products\// }, { $unset: { heroImage: 1 } });
  console.log(`Cleared ${s.modifiedCount} service and ${p.modifiedCount} product image(s).`);
} else {
  let s = 0; let p = 0;
  for (const doc of await Service.find({ $or: [{ image: null }, { image: '' }] })) {
    doc.image = `/demo-services/${doc.slug}.svg`; await doc.save(); s += 1;
  }
  for (const doc of await Product.find({ $or: [{ heroImage: null }, { heroImage: '' }] })) {
    doc.heroImage = `/demo-products/${doc.slug}.svg`; await doc.save(); p += 1;
  }
  console.log(`Set images on ${s} service(s) and ${p} product(s).`);
}
await mongoose.disconnect();
