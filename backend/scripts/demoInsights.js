/**
 * Adds 6 SAMPLE blog articles (one per Insights category) so the Insights pages can be previewed.
 * They are general, educational articles written as samples: review, edit or replace them in
 * Admin → Insights / Blogs before launch. They contain no client stories, statistics or claims.
 *   npm run seed:demo-insights               add them (skips any that already exist)
 *   npm run seed:demo-insights -- --remove   delete them again
 */
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Insight from '../models/Insight.js';

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

const ARTICLES = [
  {
    slug: 'ai-for-small-business',
    title: 'Practical AI for Growing Businesses: Where to Start',
    category: 'Artificial Intelligence',
    excerpt: 'AI does not have to mean a moonshot project. Here is a grounded way to find the first use cases that actually save time and improve customer experience.',
    tags: ['AI', 'Strategy', 'Chatbots'],
    featured: true,
    publishedAt: daysAgo(3),
    content: `Artificial intelligence is now part of everyday business software, from email filters to customer support tools. For a growing business, the real question is no longer *whether* to use AI, but **where it will make a meaningful difference first**.

## Start with a problem, not a model

The most successful AI projects begin with a clear, repetitive problem:

- Customers ask the same questions again and again.
- Staff spend hours copying data between documents and systems.
- Decisions depend on reports that take days to prepare.

If a task is frequent, follows recognisable patterns and has a clear "good" outcome, it is a strong candidate for AI assistance.

## Three good first use cases

### 1. An assistant that answers common questions
A well-scoped assistant, trained only on your approved information, can answer routine questions instantly at any hour, and hand over to your team when a question needs a human.

### 2. Document and data extraction
Invoices, forms and emails often contain the same fields every time. AI can read them, pull out the details and place them in your system for a person to review.

### 3. Smarter search across your knowledge
Instead of hunting through folders, your team can ask a question in plain language and get the relevant passage, with a link to the source.

## Keep people in the loop

AI works best as a co-pilot. Design workflows where people review important outputs, can correct mistakes and can see *why* a suggestion was made. This builds trust and keeps quality high.

## Measure what matters

Before you begin, agree how you will judge success: time saved per task, faster response times or fewer errors. Track it from day one, so decisions about scaling up are based on evidence.

> The best first AI project is small enough to ship quickly and useful enough that people ask for more.

Thinking about where AI could help your business? [Book a conversation with our team](/book-a-demo).`,
  },
  {
    slug: 'custom-software-vs-off-the-shelf',
    title: 'Custom Software or Off-the-Shelf? How to Decide',
    category: 'Software Development',
    excerpt: 'Ready-made tools are quick to start with, while custom software fits the way you work. A simple framework for choosing the right path for each part of your business.',
    tags: ['Custom Software', 'Planning'],
    publishedAt: daysAgo(9),
    content: `Every business eventually reaches a point where spreadsheets and generic tools start to feel limiting. Do you adopt another off-the-shelf product, or build something tailored?

## When off-the-shelf makes sense

Ready-made software is usually the right choice when:

- The process is **standard** across industries (payroll, email, basic accounting).
- You need to start **this week**, not this quarter.
- The tool's way of working is close enough to yours.

## When custom software pays off

Custom development becomes valuable when:

- Your process is a **competitive advantage** that generic tools cannot capture.
- Your team juggles several disconnected systems and re-enters the same data.
- Licence costs keep rising as you add users or features you do not need.
- You need full control over your data, integrations and roadmap.

## A middle path: integrate and extend

It is rarely all-or-nothing. Many businesses keep proven tools for standard tasks and build custom pieces around them: a portal for customers, an internal dashboard, or automations that connect everything.

## Questions to ask before you build

1. What exact problem will this solve, and for whom?
2. What does the smallest useful first version look like?
3. Which existing systems must it connect to?
4. Who will own and maintain it after launch?

Answering these early keeps a project focused and avoids building features nobody uses.

## Build iteratively

Whatever you choose, deliver in small, working increments. Get the first version into real users' hands quickly, learn from how they use it, and improve from there.

Want help mapping your options? [Talk to our team](/contact).`,
  },
  {
    slug: 'cloud-migration-checklist',
    title: 'A Practical Checklist for Moving to the Cloud',
    category: 'Cloud Computing',
    excerpt: 'Cloud migration is as much about planning as technology. Use this checklist to move applications safely, control costs and avoid surprises.',
    tags: ['Cloud', 'Infrastructure', 'Security'],
    publishedAt: daysAgo(16),
    content: `Moving to the cloud can make systems easier to scale, maintain and secure. A smooth migration, though, depends on careful preparation.

## 1. Take inventory

List every application, database and integration you run today. Note who uses each one, how critical it is and what it depends on. Surprises during migration almost always come from forgotten dependencies.

## 2. Choose the right approach for each system

Not every application should move the same way:

- **Rehost**: move it as-is, for a quick win.
- **Replatform**: make small changes to benefit from managed services, such as a managed database.
- **Refactor**: redesign it to be cloud-native when it needs to scale or change often.
- **Retire**: switch off what nobody needs any more.

## 3. Plan security from the start

- Use strong identity and access controls with the principle of least privilege.
- Encrypt data in transit and at rest.
- Keep secrets out of code and in a dedicated secrets manager.
- Turn on logging and alerts before go-live, not after.

## 4. Control costs

Cloud costs grow quietly. Set budgets and alerts, tag resources by project, and review usage regularly. Switch off development environments when they are not in use.

## 5. Test, then move in stages

Migrate a low-risk system first and treat it as a rehearsal. Test backups and restores, measure performance and agree a rollback plan for every step.

## 6. Train the team

New infrastructure brings new ways of working. Make sure the people who run and support your systems are confident with the tools before the final switch.

Planning a migration? [Speak with our cloud team](/contact).`,
  },
  {
    slug: 'workflow-automation-quick-wins',
    title: '5 Workflow Automation Quick Wins for Busy Teams',
    category: 'Automation',
    excerpt: 'Small automations can remove hours of repetitive work every week. Five practical places to start, and how to roll them out without disrupting your team.',
    tags: ['Automation', 'Productivity'],
    publishedAt: daysAgo(23),
    content: `Automation is not about replacing people. It is about removing the repetitive steps that slow them down, so they can focus on work that needs their judgement.

## 1. Lead capture and follow-up

When someone fills in a form on your website, the details can flow straight into your CRM, the right person can be notified and a confirmation email can go out automatically.

## 2. Approvals

Leave requests, purchase approvals and document sign-offs often travel by email and get lost. A simple approval workflow routes each request to the right person, sends reminders and keeps a clear record.

## 3. Reporting

Instead of building the same report by hand every week, connect your data sources once and let a dashboard update itself.

## 4. Onboarding

New customers and new employees go through the same steps each time: accounts, documents, welcome messages and checklists. Automating the sequence makes every onboarding consistent.

## 5. Data entry between systems

If your team copies information from one system to another, that is a prime candidate for an integration. It saves time and removes copy-paste errors.

## Rolling out automation well

- **Map the process first.** Automating a messy process only makes the mess faster.
- **Start with one workflow,** prove its value, then expand.
- **Keep a human checkpoint** for anything with financial or customer impact.
- **Document what runs where,** so the team knows how things work.

Curious which of your workflows could be automated? [Let's talk](/book-a-demo).`,
  },
  {
    slug: 'dashboards-that-drive-decisions',
    title: 'Building Dashboards That Actually Drive Decisions',
    category: 'Business Technology',
    excerpt: 'Many dashboards are looked at once and forgotten. The principles that turn business data into a tool your team uses every day.',
    tags: ['Analytics', 'Dashboards', 'Data'],
    publishedAt: daysAgo(31),
    content: `A dashboard is only useful if it changes what people do. Too often, dashboards are crowded with charts that look impressive but answer no specific question.

## Start with decisions, not data

Ask each audience: *"What decision do you make regularly, and what would help you make it faster or better?"* Design the dashboard around those answers.

## Choose a few key measures

A focused dashboard shows a small number of measures that genuinely matter, each with context:

- **Compared to what?** Last week, last month or a target.
- **Trending which way?** A small trend line tells more than a single number.
- **What should I do next?** Link to the detail or the action.

## Design for a quick read

- Put the most important number at the top left, where eyes land first.
- Use colour sparingly, to highlight what needs attention.
- Prefer simple bar and line charts over decorative visuals.
- Label clearly in plain language, not database field names.

## Trust the data

If people doubt the numbers, they stop using the dashboard. Define each measure once, document how it is calculated and show when the data was last updated.

## Make it part of a routine

Dashboards work best when they anchor a regular habit, such as a Monday team review or a daily stand-up. Review the dashboard itself every few months, and remove what nobody uses.

Need a dashboard your team will actually use? [Get in touch](/contact).`,
  },
  {
    slug: 'choosing-the-right-saas-platform',
    title: 'What to Look for When Choosing a SaaS Platform',
    category: 'SaaS Innovation',
    excerpt: 'From security to scalability, the questions to ask before committing your business to a software-as-a-service platform.',
    tags: ['SaaS', 'Buying Guide', 'Security'],
    publishedAt: daysAgo(38),
    content: `Software-as-a-service (SaaS) platforms make powerful tools available without installing or maintaining servers. With so many options, how do you choose one you will be happy with in the long run?

## Fit with your workflow

Shortlist platforms by how closely they match the way your team works. Ask for a demo using *your* real scenarios, not the vendor's standard script.

## Security and data ownership

- Where is your data stored, and who can access it?
- Is data encrypted in transit and at rest?
- Can you export **all** of your data in a usable format at any time?
- What happens to your data if you leave?

## Integrations

A platform that cannot connect to your other tools creates manual work. Check for ready-made integrations and a documented API.

## Scalability and performance

Consider where your business will be in a few years. Will the platform handle more users, more data and new locations without a painful migration?

## Support and roadmap

Find out how support works, how quickly issues are answered and how often the product improves. A clear roadmap shows the platform will grow with you.

## Total cost of ownership

Look beyond the monthly price: onboarding, training, add-ons, extra users and integration work all add up. Compare the full picture over several years.

## Run a pilot

Before rolling out company-wide, run a short pilot with a small team. Real usage reveals more than any feature list.

Exploring SaaS options for your business? [Book a demo with us](/book-a-demo).`,
  },
];

await mongoose.connect(env.mongoUri);
if (process.argv.includes('--remove')) {
  const r = await Insight.deleteMany({ slug: { $in: ARTICLES.map((a) => a.slug) }, demo: true });
  console.log(`Removed ${r.deletedCount} sample article(s).`);
} else {
  let added = 0;
  for (const [i, a] of ARTICLES.entries()) {
    // eslint-disable-next-line no-await-in-loop
    if (await Insight.exists({ slug: a.slug })) continue;
    // eslint-disable-next-line no-await-in-loop
    await Insight.create({ ...a, featuredImage: `/demo-insights/${a.slug}.svg`, authorName: 'CENIZAS Team', published: true, order: i, demo: true });
    added += 1;
  }
  console.log(`Added ${added} sample article(s). Review or replace them before launch.`);
}
await mongoose.disconnect();
