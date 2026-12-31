# Hands On

The website for Hands On, a community of student builders at UNN. It runs on Cloudflare Pages, and sign-ups are saved in a Cloudflare D1 database.

- `public/` is the site: `index.html`, `styles.css`, `site.js`, photos and fonts
- `src/worker.js` saves sign-ups and gives out builder numbers (`functions/` connects it to Pages)

## Put it online

The site is on Cloudflare Pages, connected to this repo. Every push to `main` updates it. Settings come from `wrangler.jsonc`, so nothing needs filling in on the build page.

### Turn on sign-ups

1. In the Cloudflare dashboard, open **Storage & Databases**, then **D1**, and create a database called `hands-on`.
2. Copy its ID and add this to `wrangler.jsonc`, then push:

       "d1_databases": [{ "binding": "DB", "database_name": "hands-on", "database_id": "PASTE-ID-HERE" }]

The sign-up table is created by itself the first time it is needed. Until the database is added, the form says sign-ups are not open yet.

The ID is not a secret. Never commit API tokens: this repo is public.

## Before launch

Fill in `LINKS` at the top of `public/site.js`: the WhatsApp group invite, X, Instagram, contact email (as `mailto:...`) and privacy page. The visible `[contact email]` and `@handle` text is in `public/index.html`.

## See and manage sign-ups

In the dashboard, open the `hands-on` D1 database and its console:

    SELECT id, name, phone, email, track FROM members ORDER BY id;
    DELETE FROM members WHERE id = 12;   -- when someone asks to be removed

`npm run signups` prints everyone in a terminal. Numbers are never reused.

## Work on it

    npm install
    npm run dev     # local site with its own local database
    npm test
