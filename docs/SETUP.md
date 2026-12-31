# Orbit Rank setup

Orbit Rank is a Bing-first SEO operations console for WordPress sites that use Rank Math. It shows real problems with a source and a date, and it changes a page only after you approve the fix.

It does not rewrite articles, invent metrics, send outreach, or build a disavow file.

## Run without Docker

This machine can use the local Prisma database. It does not need Docker, PostgreSQL, or Redis installed.

1. Copy `.env.example` to `.env`.
2. Generate secrets:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put one value in `SESSION_SECRET` and another in `ENCRYPTION_KEY`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

3. Install, start the local database, migrate, and seed:

```bash
npm install
npx prisma generate
npm run setup
```

4. Start the app:

```bash
npm run dev
```

`npm run setup` and `npm run dev` start the local Prisma database on port 51214 when `.env` points at that port. Keep `JOBS_INLINE=true` when Redis is not running.

Open `http://localhost:3000` and sign in with the seeded owner.

## Run with Docker

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL=postgresql://orbit:orbit@localhost:5432/orbit_rank` and leave `SHADOW_DATABASE_URL` empty.
3. Generate secrets and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
4. Start databases:

```bash
docker compose up -d
```

5. Install, migrate, seed:

```bash
npm install
npx prisma generate
npm run setup
```

6. Start the app and worker:

```bash
npm run dev
npm run worker
```

Open `http://localhost:3000` and sign in with the seeded owner.

## Bing API key

In Bing Webmaster Tools open Settings → API Access and generate a key. Paste it during onboarding or on Settings → Integrations. The key is stored encrypted. The UI shows a masked hint.

JSON methods used, from the current Microsoft docs: `GetUserSites`, `GetRankAndTrafficStats`, `GetQueryStats`, `GetPageStats`, `GetPageQueryStats`, `GetQueryPageStats`, `GetCrawlStats`, `GetCrawlIssues`, `GetFeeds`, `GetUrlInfo`.

## WordPress plugin

Copy `wordpress-plugin/rank-orbit-bridge` into `wp-content/plugins` and activate it. Create an application password for a user who can `edit_posts`. Save the username and application password on the site Settings tab. If `/wp-json/rank-orbit/v1/version` is missing, writes are refused and the site shows plugin required.

Rank Math keys written by the plugin: `rank_math_title`, `rank_math_description`, `rank_math_focus_keyword`, `rank_math_canonical_url`, `rank_math_robots`. Schema is read from `rank_math_schema_{Type}`.

## IndexNow

Host `{key}.txt` at the site root, or set `INDEXNOW_KEY_LOCATION`. Orbit Rank submits after a successful apply and stores accepted or rejected. A network error is not marked accepted.

## Google later

Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`. The Bing workflow works without Google.

## Paid providers and the cap

Empty DataForSEO, Moz, and Ahrefs keys mean those adapters stay `not_configured`. The monthly cap defaults to 25 USD. At 100% paid calls stop. Bing, WordPress, IndexNow, and Search Console are not charged against the cap.

## Approve and undo

Propose a field change, open Fixes, Approve. Orbit Rank reads the live value, saves a backup, writes through the plugin, reads back, then submits IndexNow. Undo writes the snapshot back.

## AI Performance upload

There is no API for that Bing report. Upload the CSV or Excel file on AI visibility.

## Second user

Team → Members → Invite. The one-time password is shown once. If SMTP is empty, the UI says the email was not sent.

## Acceptance checks

- Bing numbers match Bing Webmaster Tools for the same dates.
- The audit finds known title, heading, image, and duplicate problems.
- An approved fix appears on the page and in Rank Math, and Undo restores it.
- IndexNow accepts the changed URL when the key file is valid.
- The Excel file opens.
- Every number has a source and a date, or it says Not available.
