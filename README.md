# Tizy Leads: application

Next.js (Vercel) + PostgreSQL (Neon free plan for now). Plain JavaScript.

## What is built
**Everything on screen is built** (39 pages). Some screens read the real database, the rest show sample data and say so at the bottom
("Sample data. This screen is connected to the database in the backend step.").

| Area | Real database / server | Sample data for now (backend step) |
|---|---|---|
| Public site | Demo (`/api/demo`) | All other pages are content. Forms (Pay, Book a call) only pretend to send |
| Login | Yes | |
| Client | Overview, Carrier database (search, details, CSV download with limits), Research leads, Download center, Subscription | Saved leads, Upload leads, Suggest, Services, Settings |
| Admin | Login and role guard | All 14 admin screens |

Forms are switched on one by one in `lib/api-client.js` (set the form's name to `true` once its `/api/...` endpoint exists).
Texts you must fill in are in `lib/site-config.js` (contact details, bank and wallet details). Sample data lives in `lib/sample.js`.

## Backend still to do
Pay form (screenshot upload and storage), payment approval with the password-set link, book-a-call and other form endpoints,
all admin screens (carriers, bulk import with duplicate check, clients, plans, calls, uploads, suggestions, services, research
categories, filter settings, demo list), saved leads and searches, lead-upload credits, Excel export, login rate limiting,
legal page text, and real carrier data.

## Run it on your computer (VS Code)
1. Install **Node.js (LTS)** from nodejs.org and **VS Code**.
2. Unzip the folder. In VS Code: File > Open Folder > choose `tizy-leads-app`.
3. Open the terminal in VS Code (Terminal > New Terminal) and run: `npm install`
4. Make a free database at **neon.com**. Create a project, then copy the connection string (it starts with `postgresql://`).
5. Copy `.env.example` to `.env.local` and fill it in:
   - `DATABASE_URL` = the Neon connection string
   - `SESSION_SECRET` = a long random text. Make one with:
     `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
6. Load the environment and create the tables. In the terminal:
   - Windows PowerShell: `$env:DATABASE_URL="paste-your-string"; npm run migrate`
   - Mac/Linux: `DATABASE_URL="paste-your-string" npm run migrate`
7. Add sample data (60 sample carriers, a sample client, the research categories). Same way as step 6 but with `npm run seed`. If you already ran an older seed, run it again: it only adds what is missing.
8. Create your admin: `npm run create-admin -- you@example.com "a long password"` (with DATABASE_URL set as in step 6).
9. Start the site: `npm run dev`, then open http://localhost:3000 (the public site) or http://localhost:3000/login
   - Sample client: `client@example.com` / `sample-client-123`
   - Your admin login opens the admin panel at /admin.

If something fails, copy the exact error message and send it to Claude.

## On Vercel
Add the same two values as Environment Variables in the Vercel project. Vercel's free Hobby plan is for
non-commercial use only, so use Pro or your own hosting before real customers pay you.

## Tests
`npm test` runs: passwords and sessions, filter safety, CSV, login and download-limit routes, the main pages rendered on the server,
and **all 39 pages rendered on the server** with no React warnings. They use a stand-in for the database.
Also run in a real browser (against a mocked API): the Carrier database, pricing slider, Pay form, Book form, public demo,
admin payment approve/reject, carriers delete, plan editing, filter settings, and "no sideways scroll" on a 390px phone for 5 public pages.

Not tested yet: `schema.sql` and `request_download()` on a real PostgreSQL (you ran these and reported no errors),
the animations (logo intro, scroll effects) which need the real GSAP package, `next build`, and the package versions in `package.json`.
