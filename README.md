# Hands On

The website for Hands On, a community of student builders at UNN. It runs on Cloudflare Workers, and sign-ups are saved in a Cloudflare D1 database.

- `public/` is the site: `index.html`, `styles.css`, `site.js`, photos and fonts
- `src/worker.js` saves sign-ups and gives out builder numbers

## Put it online

1. In the Cloudflare dashboard, open **Workers & Pages**, create an application and import this GitHub repo.
2. Keep the deploy command as `npx wrangler deploy`. No build command is needed.
3. Deploy. After that, every push to `main` updates the site.

The sign-up table is created by itself the first time it is needed.

### If the database step fails

The token Cloudflare uses for GitHub deploys may not be allowed to create databases. In the dashboard, create a D1 database called `hands-on`, copy its ID, and add it in `wrangler.jsonc`:

    "d1_databases": [{ "binding": "DB", "database_name": "hands-on", "database_id": "PASTE-ID-HERE" }]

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
