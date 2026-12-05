/**
 * Adds 3 DEMO employees so the About page team section can be previewed.
 * These are placeholder people with illustrated portraits (scripts/demoPortraits.js), not real staff: replace or delete them in Admin → Team & Employees before launch.
 *   npm run seed:demo-team          add them (skips any that already exist)
 *   npm run seed:demo-team -- --remove   delete them again
 */
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import TeamMember from '../models/TeamMember.js';

const DEMO = [
  {
    name: 'Arjun Prakash', photo: '/demo-team/arjun-prakash.svg', designation: 'Senior AI Engineer', domain: 'AI & Machine Learning',
    skills: ['Python', 'LLMs', 'Computer Vision', 'MLOps'],
    bio: 'Designs and ships the intelligent features inside our products, from conversational assistants to prediction models.',
  },
  {
    name: 'Divya Raghavan', photo: '/demo-team/divya-raghavan.svg', designation: 'Full-Stack Developer', domain: 'Software Development',
    skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
    bio: 'Builds fast, reliable web platforms end to end and loves turning complex workflows into simple screens.',
  },
  {
    name: 'Karthik Selvam', photo: '/demo-team/karthik-selvam.svg', designation: 'UI/UX Designer', domain: 'UI/UX Design',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
    bio: 'Shapes how our products look and feel, making every interaction clear, accessible and enjoyable.',
  },
];

await mongoose.connect(env.mongoUri);
if (process.argv.includes('--remove')) {
  const r = await TeamMember.deleteMany({ name: { $in: DEMO.map((d) => d.name) }, demo: true });
  console.log(`Removed ${r.deletedCount} demo employee(s).`);
} else {
  let added = 0;
  for (const [i, d] of DEMO.entries()) {
    // eslint-disable-next-line no-await-in-loop
    const exists = await TeamMember.findOne({ name: d.name });
    if (exists) {
      // Give existing demo entries the sample portrait if they have no photo yet.
      // eslint-disable-next-line no-await-in-loop
      if (exists.demo && !exists.photo) await TeamMember.updateOne({ _id: exists._id }, { $set: { photo: d.photo } });
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await TeamMember.create({ ...d, demo: true, published: true, order: 10 + i });
    added += 1;
  }
  console.log(`Added ${added} demo employee(s). Replace them with real team members before launch.`);
}
await mongoose.disconnect();
