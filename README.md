# CENIZAS AI Technology — Website & CMS

Corporate website for **CENIZAS AI Technology Pvt. Ltd.**, built with:
- a public site;
- an AI assistant ("Zen");
- demo booking;
- careers;
- an admin CMS at `/admin`.

| Part | Stack |
| --- | --- |
| `frontend/` | React 19, Vite, Tailwind CSS v4, Framer Motion, React Router, Lucide |
| `backend/` | Node.js, Express 5, MongoDB / Mongoose, JWT + bcrypt, Nodemailer, Claude API (Zen) |
| Media | Local disk (`backend/uploads`) or Cloudinary |

## Requirements

- Node.js 20+ (22 recommended)
- MongoDB 6+ (local service or MongoDB Atlas)

## Local setup

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # then edit values (see below)
npm run seed                # approved content + first super-admin
npm run dev                 # API on http://localhost:5000

# 2. Frontend (second terminal)
cd frontend
npm install
npm run dev                 # site on http://localhost:5173
```

In development, Vite proxies `/api`, `/uploads` and `/sitemap.xml` to the API, so no frontend env file is needed.

### Admin sign-in

`npm run seed` (or `npm run create-admin`) creates a super-admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`.
- Sign in at `/admin/login`.
- Change the password straight away under **Profile**.
- Remove `ADMIN_PASSWORD` from the server's `.env` once the account exists.
- Further admins are added by a super-admin under **Profile → Admin users**.

### Seeding

- `npm run seed` only creates records that are missing, so it is safe to re-run.
- `npm run seed -- --force` resets the seeded records (settings, company profile, services, products, case studies, clients, Zen knowledge) to the defaults in `backend/scripts/content.js`. It overwrites edits made in the CMS.

## Environment variables (`backend/.env`)

| Key | Purpose |
| --- | --- |
| `NODE_ENV`, `PORT` | `production` in production; API port |
| `CLIENT_URL` | Public site URL, used for CORS, email links and the sitemap |
| `API_URL` | Public API URL, used to build local media URLs |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | **Use a long random secret in production** |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First super-admin, created by seed / create-admin |
| `SMTP_*`, `MAIL_FROM` | Outgoing mail. With `SMTP_HOST` empty, emails are only logged to the console |
| `NOTIFY_EMAIL` | Inbox for enquiry, booking and application notifications |
| `STORAGE_DRIVER` | `local` or `cloudinary` (then set `CLOUDINARY_*`) |
| `MAX_UPLOAD_MB` | Upload size limit |
| `ANTHROPIC_API_KEY` | Enables Zen's conversational answers via Claude. Without it, Zen answers directly from the approved knowledge base |
| `ZEN_MODEL`, `ZEN_EFFORT` | Claude model / effort for Zen (defaults: `claude-opus-5-5`, `low`) |
| `ZEN_STORE_CONVERSATIONS` | Store Zen transcripts for visitors who accepted cookies or shared their details (default `true`; `false` switches storage off) |
| `ZEN_RETENTION_DAYS` | How long transcripts are kept (default 180) |

Frontend: set `VITE_API_URL` (see `frontend/.env.example`) only if the API is on a different origin from the site.

## Production deployment

### Vercel (site and API together)

The repository is ready for Vercel: `vercel.json` builds `frontend/` as the site and runs the Express API as one serverless function (`api/index.js`), so the site and `/api` share one domain and `VITE_API_URL` stays empty.

1. In Vercel, **Add New → Project → Import** the GitHub repository. Keep the root directory as the repository root; build settings come from `vercel.json`.
2. Add these **Environment Variables** (Production and Preview):
   - `MONGODB_URI`: the Atlas connection string **including the database name**, e.g. `mongodb+srv://USER:PASSWORD@HOST/cenizas?retryWrites=true&w=majority`
   - `JWT_SECRET`: at least 32 random characters
   - `CLIENT_URL` and `API_URL`: the site address, e.g. `https://your-project.vercel.app` (update when a custom domain is added)
   - Optional: `ANTHROPIC_API_KEY` (Zen AI answers), `NOTIFY_EMAIL`, SMTP and Cloudinary variables
   - Do **not** set `NODE_ENV`: Vercel would then skip build tools. Production mode is detected automatically on Vercel.
3. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0`: Vercel functions do not have fixed IP addresses.
4. Deploy. Every push to `main` redeploys automatically.

Limits on Vercel:
- **File uploads need Cloudinary** (`STORAGE_DRIVER=cloudinary` plus `CLOUDINARY_*`): the serverless disk is read-only. Without it, admin media uploads and résumé uploads on the careers form return a clear error. Uploads are capped at 4 MB per file (Vercel's request limit).
- "Active users right now" is counted per serverless instance, so it is approximate. Page views, sessions and everything else are stored in MongoDB and are exact.

### Your own server

1. **API:**
   - Run `npm ci && npm start` in `backend/` behind HTTPS, with a process manager such as PM2, systemd or Docker.
   - With `STORAGE_DRIVER=local`, `backend/uploads` must sit on persistent disk. Résumés are stored privately there and are served only to signed-in admins.
2. **Site:**
   - Run `npm ci && npm run build` in `frontend/` and host `frontend/dist` on any static host (Nginx, Netlify, Vercel, S3 + CloudFront).
   - Configure a **SPA fallback** that rewrites unknown paths to `/index.html`.
   - Either reverse-proxy `/api`, `/uploads` and `/sitemap.xml` to the API on the same domain (recommended), or build with `VITE_API_URL` pointing at the API.
3. Set `CLIENT_URL` and `API_URL` to the real domains, and configure SMTP.
4. Update `frontend/public/robots.txt` with the real sitemap URL.

## Admin CMS overview

The CMS at `/admin` covers:
- Dashboard: active users right now, page views and sessions (7/30/90 days), traffic chart, top pages, devices, browsers, operating systems, referrers, latest demo bookings, Zen conversations and visitors, plus business counts.
- Visitors: people who clicked **Accept all** on the cookie banner, with device, browser, language, timezone, anonymised IP, landing page, page history, chats, bookings and enquiries. "Erase visitor data" handles deletion requests.
- Zen conversations: full transcripts with the visitor's name, email and phone (from the optional form at the start of the chat), status and internal notes.
- Company profile, team and founder.
- Services, products, case studies, clients, insights / blogs, events, gallery (bulk upload) and careers.
- Job applications (résumé download), contact enquiries, appointments (confirm, reschedule or cancel, with visitor emails).
- Zen knowledge base and Zen test console, media library, website settings (branding, contact details, socials, SEO, booking hours, hero videos, announcement bar).

Every content type has a **Published** switch; nothing unpublished appears on the public site.

## ⚠️ Content that needs client verification before launch

The brief forbids invented facts, so the following are deliberately left blank, as drafts, or unpublished:

- **Official logo:** upload it in *Website Settings → Branding*. Until then the header shows the name set in type.
- **Office address, map and business hours:** not provided, so not shown.
- **Founder / leadership details:** add them under *Team & Employees* once approved.
- **Demo employees:** Arjun Prakash, Divya Raghavan and Karthik Selvam are **placeholders** added by `npm run seed:demo-team`. Replace them with real staff (with consent) or remove them with `npm run seed:demo-team -- --remove`.
- **Sample blog articles:** 6 general articles under *Insights / Blogs* (one per category, by "CENIZAS Team") were added by `npm run seed:demo-insights`. They contain no client stories or statistics, but review, edit or remove them (`npm run seed:demo-insights -- --remove`) before launch.
- **Sample events and gallery:** 6 events (4 past, 2 upcoming, dated relative to the day they were added) and 12 gallery items, all with illustrations rather than photos, were added by `npm run seed:demo-events`. They are not real CENIZAS events: replace them with real events and photos, or remove them with `npm run seed:demo-events -- --remove`.
- **Service and product images:** the 6 services and 3 products use generated illustrations (`frontend/public/demo-services`, `demo-products`), set by `npm run seed:demo-service-images`. The product images are illustrative app screens, not real screenshots: upload real screenshots in Admin → Products, or clear them with `npm run seed:demo-service-images -- --remove`.
- **Cookie banner and analytics:** the privacy policy now describes visitor tracking and chat storage. Have it legally reviewed. "Active users right now" is kept in API memory, so it resets when the API restarts and needs Redis if you run more than one API instance.
- **Company story:** seeded as a draft (`storyVerified: false`).
- **Brand story ("The Birth of CENIZAS"):** unpublished. The meaning of the name must come from the client.
- **Clients:** five seeded, all **unpublished** with `assetsApproved: false`. Publish each one only after written permission to show the name and logo.
- **Case studies:** project descriptions only, with no metrics, results or tech stacks. Add verified results if available.
- **Products:** Cenizas CRM has no public URL (none was provided). No pricing is shown anywhere.
- **Support email:** the brief gives `support@gmail.com`, which is a generic Gmail address. Confirm the real support inbox (contact addresses are `hello@cenizas.com` and `contactus@cenizas.in`) and edit it in *Website Settings*.
- **Hero videos / imagery:** none supplied. Upload them in *Website Settings*. Pages fall back to animated backgrounds.
- **Zen mascot:** a 3D model (`frontend/public/zen/zen.glb`, 1.25 MB, compressed from the 54 MB Tripo original with glTF-Transform: `gltf-transform optimize in.glb zen.glb --compress meshopt --simplify-ratio 0.08 --texture-compress webp --texture-size 2048`). It is drawn with three.js on the home page and Meet Zen, where visitors can drag to turn him. Phones and tablets get stills instead of the live model (except on Meet Zen), which also show while the model loads: `zen-head.webp` (chat avatar) and `zen-3d-full.webp` / `zen-3d-wide.webp` are rendered from the same model (`zen-3d-wide` uses the 'body' camera at a 3:1 width so it lines up with the live view). Approved artwork uploaded in *Website Settings* replaces all of them.
- **Privacy Policy / Terms:** template text. Have it legally reviewed.
- **Testimonials:** none were provided, so none are shown.
- **`ANTHROPIC_API_KEY` and SMTP credentials:** required for full Zen answers and for real email delivery.

## Project scripts

| Where | Command | What it does |
| --- | --- | --- |
| backend | `npm run dev` | API with auto-restart |
| backend | `npm start` | API (production) |
| backend | `npm run seed` | Seed approved content and the first admin |
| backend | `npm run create-admin` | Create the first admin only |
| backend | `npm run seed:demo-team` | Add 3 demo employees (`-- --remove` deletes them) |
| backend | `npm run seed:demo-insights` | Add 6 sample blog articles with cover art (`-- --remove` deletes them) |
| backend | `npm run seed:demo-events` | Add 6 sample events and 12 gallery items with illustrated scenes (`-- --remove` deletes them) |
| backend | `npm run seed:demo-service-images` | Generate illustrations for services and products and set them where no image exists (`-- --remove` clears them) |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build to `frontend/dist` |
| frontend | `npm run preview` | Serve the built site locally |
