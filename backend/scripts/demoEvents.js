/**
 * Adds SAMPLE events (4 past, 2 upcoming) and gallery items with illustrated scenes, so the Events and
 * Gallery pages can be previewed. They are placeholders, not real CENIZAS events: replace them with real
 * events and photos in Admin → Events / Gallery before launch.
 *   npm run seed:demo-events               add them (skips any that already exist)
 *   npm run seed:demo-events -- --remove   delete them again
 */
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Event from '../models/Event.js';
import GalleryItem from '../models/GalleryItem.js';

const day = (offset, hour = 10) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(hour, 0, 0, 0); return d; };
const img = (name) => `/demo-events/${name}.svg`;
const SIZE = { landscape: [1600, 1000], portrait: [800, 1000], square: [1000, 1000] };

const EVENTS = [
  {
    slug: 'tech-talk-building-practical-ai-assistants',
    title: 'Tech Talk: Building Practical AI Assistants',
    category: 'Technical Session', date: day(-20, 16), location: 'CENIZAS office',
    summary: 'An internal session on designing AI assistants that answer from approved knowledge, hand over to people when needed and earn users\' trust.',
    description: 'Our engineers walked through how we design conversational assistants: grounding answers in approved information, handling questions the assistant should not answer, and measuring quality.\n\nThe session closed with an open Q&A on prompt design, evaluation and keeping people in the loop.',
    cover: 'tech-talk', images: ['tech-talk-audience', 'product-demo'],
  },
  {
    slug: 'diwali-celebration',
    title: 'Diwali Celebration at CENIZAS',
    category: 'Celebration', date: day(-26, 17), location: 'CENIZAS office',
    summary: 'Lights, sweets and good company: the team came together to celebrate the festival of lights.',
    description: 'The office was decorated with lights and colour as the whole team gathered to celebrate Diwali together.\n\nAn evening of games, sweets and conversation, and a reminder of the people behind everything we build.',
    cover: 'celebration', images: ['celebration-lights'],
  },
  {
    slug: 'workshop-automating-everyday-workflows',
    title: 'Hands-on Workshop: Automating Everyday Workflows',
    category: 'Workshop', date: day(-45, 11), location: 'CENIZAS office',
    summary: 'A practical workshop on spotting repetitive tasks and turning them into reliable automated workflows.',
    description: 'Participants mapped real processes on the whiteboard, identified the repetitive steps and built simple automations together.\n\nThe focus was on starting small, keeping a human checkpoint and documenting what runs where.',
    cover: 'workshop', images: ['workshop-close', 'brainstorm'],
  },
  {
    slug: 'team-day-out',
    title: 'Team Day Out',
    category: 'Team Activity', date: day(-70, 9), location: 'Off-site',
    summary: 'A day away from screens: outdoor games, a sunset and plenty of laughs with the whole team.',
    description: 'The team swapped keyboards for an outdoor day of games and team challenges, ending with everyone together for the sunset.\n\nDays like this are part of how we build a team that works well together.',
    cover: 'team-outing', images: ['team-outing-group'],
  },
  {
    slug: 'product-demo-day',
    title: 'Product Demo Day',
    category: 'Product Launch', date: day(12, 15), location: 'CENIZAS office & online',
    summary: 'Live walkthroughs of our SaaS products, with time for questions from businesses exploring them.',
    description: 'Join us for live demonstrations of our products and a look at how teams use them day to day.\n\nBring your questions: our team will be on hand to discuss your requirements. To reserve a slot, [book a demo](/book-a-demo).',
    cover: 'product-demo', images: [], featured: true,
  },
  {
    slug: 'webinar-ai-for-business-leaders',
    title: 'Webinar: AI for Business Leaders',
    category: 'Conference', date: day(30, 16), location: 'Online',
    summary: 'A practical, jargon-free session on where AI can help your business first, and how to get started responsibly.',
    description: 'This webinar is for founders and managers who want a clear picture of what AI can do for their business today.\n\nWe will cover choosing first use cases, keeping people in the loop and measuring results. [Contact us](/contact) to register your interest.',
    cover: 'tech-talk-audience', images: [],
  },
];

// Gallery: [image, title, category, shape, event slug]
const GALLERY = [
  ['celebration', 'Diwali celebrations', 'Company Events', 'landscape', 'diwali-celebration'],
  ['celebration-lights', 'Festival of lights', 'Company Events', 'portrait', 'diwali-celebration'],
  ['tech-talk', 'Tech talk on AI assistants', 'Company Events', 'landscape', 'tech-talk-building-practical-ai-assistants'],
  ['team-outing', 'Team day out', 'Team', 'landscape', 'team-day-out'],
  ['team-outing-group', 'Together at sunset', 'Team', 'square', 'team-day-out'],
  ['office', 'A day at the office', 'Office Activities', 'landscape'],
  ['office-desk', 'Heads down, building', 'Office Activities', 'portrait'],
  ['workshop', 'Automation workshop', 'Workshops', 'landscape', 'workshop-automating-everyday-workflows'],
  ['workshop-close', 'Mapping the workflow', 'Workshops', 'portrait', 'workshop-automating-everyday-workflows'],
  ['product-demo', 'Product walkthrough', 'Product Demonstrations', 'landscape'],
  ['tech-talk-audience', 'Live demo session', 'Product Demonstrations', 'square'],
  ['brainstorm', 'Brainstorming the next feature', 'Behind the Scenes', 'landscape'],
];

await mongoose.connect(env.mongoUri);
if (process.argv.includes('--remove')) {
  const g = await GalleryItem.deleteMany({ demo: true });
  const e = await Event.deleteMany({ demo: true });
  console.log(`Removed ${e.deletedCount} sample event(s) and ${g.deletedCount} gallery item(s).`);
} else {
  const ids = {};
  let ev = 0;
  for (const [i, e] of EVENTS.entries()) {
    // eslint-disable-next-line no-await-in-loop
    let doc = await Event.findOne({ slug: e.slug });
    if (!doc) {
      const { cover, images, ...rest } = e;
      // eslint-disable-next-line no-await-in-loop
      doc = await Event.create({
        ...rest, coverImage: img(cover), images: images.map((n) => ({ url: img(n), alt: e.title, type: 'image' })),
        published: true, order: i, demo: true,
      });
      ev += 1;
    }
    ids[e.slug] = doc._id;
  }
  let gi = 0;
  for (const [i, [name, title, category, shape, eventSlug]] of GALLERY.entries()) {
    // eslint-disable-next-line no-await-in-loop
    if (await GalleryItem.exists({ url: img(name), demo: true })) continue;
    const [width, height] = SIZE[shape];
    // eslint-disable-next-line no-await-in-loop
    await GalleryItem.create({ title, category, url: img(name), type: 'image', width, height, event: eventSlug ? ids[eventSlug] : undefined, published: true, order: i, demo: true });
    gi += 1;
  }
  console.log(`Added ${ev} sample event(s) and ${gi} gallery item(s). Replace them with real ones before launch.`);
}
await mongoose.disconnect();
