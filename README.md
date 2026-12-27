# Portfolio

Public portfolio site and private admin panel in one Next.js app, with a MySQL database.

## Run it on your computer

1. Install Node.js 22 and MySQL (XAMPP also works), and create an empty database named `portfolio`.
2. Copy `.env.example` to `.env` and fill in your database details.
3. Run:

```bash
npm install
npx prisma migrate dev     # creates the tables
npx prisma generate
npm run db:seed            # optional: 10 demo projects with generated artwork
npm run admin:create       # your login; run it again to reset the password
npm run dev
```

The site is at http://localhost:3000 and the admin panel at http://localhost:3000/admin.

## No animation?

The site follows the visitor's device setting for reduced motion. On Windows, turn on
Settings > Accessibility > Visual effects > Animation effects, then reload.

## Where things are

| What | Where |
| --- | --- |
| Editable page fields and their starting text | `src/lib/blocks.ts` |
| Colors | top of `src/app/globals.css` |
| Fonts | `src/app/layout.tsx` |
| Animation | `src/app/globals.css` and `src/components/site/` |
| Admin saves and deletes | `src/app/admin/(panel)/actions.ts` |

## Go live

Push to `main` on GitHub. The workflow builds `site.zip`, which you extract in cPanel as described in the
development guide. Set the same variables as in `.env.example`, with `SITE_URL` as your https address.
Fill in the `SMTP_` values to receive contact messages by email. Without them, messages are only
saved in the admin panel.

## Books, Articles, Photographs and Collab

These four menu pages share the `Entry` table, one admin form and one set of actions. Their field names and wording are in `src/lib/sections.ts`; the menu itself is `MENU` in `src/components/site/chrome.tsx`.

## Database backups

`npm run dev` saves a copy of the database to `backups/` each time it starts and keeps the newest 30. To do it by hand:

```
npm run db:backup
npm run db:restore -- backups/<file>.sql
```

Restoring replaces what is in the database now. Backups hold contact messages and the admin login, so never publish them. Uploaded pictures are in `uploads/`; copy that folder too.
