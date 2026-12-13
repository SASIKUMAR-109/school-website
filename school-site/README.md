# Sri Vidhya Nikethan E.M. School Website

A bilingual (English / Telugu) website for **Sri Vidhya Nikethan E.M. School**, West Vipparru, Pentapadu Mandal, West Godavari District, Andhra Pradesh, with an admin area that the school staff use to manage content themselves.

**Live site:** https://sri-vidhya-nikethan.netlify.app

![Home page](docs/screenshots/home.jpg)

## Contents

- [What it does](#what-it-does)
- [Technical highlights](#technical-highlights)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deployment](#deployment)
- [Design decisions](#design-decisions)
- [Future improvements](#future-improvements)
- [License](#license)
- [Developer](#developer)

## What it does

### Public site (English and Telugu)

- Home page with an image slider and clear calls to action
- About page with the principal's profile and how the school teaches
- Events page driven by the database, with photos

**Academics.** Class 1 to Class 7, then the subjects of each class, then official textbook links.

![Academics page](docs/screenshots/academics.png)

**Admissions.** An enquiry form that opens WhatsApp with the details filled in, and a short "what happens next" guide.

![Admissions page](docs/screenshots/admissions.png)

**Contact.** Call, WhatsApp, email and an embedded map with directions.

![Contact page](docs/screenshots/contact.png)

### Admin area (login required)

- **Events:** add, edit, archive and restore. Each event has an English and a Telugu title, a photo (JPG, PNG or WebP, up to 5 MB) with English and Telugu image descriptions, an optional date, an optional icon and a sort order
- **Subjects:** add, edit, archive and restore, with English and Telugu names
- **Classes:** choose which subjects each class studies
- **Resources:** add official textbook or notes links for each class and subject

![Admin: add event form](docs/screenshots/admin-event-form.png)

## Technical highlights

- **Next.js App Router** with server components and server actions
- **Internationalisation** with `next-intl`: translated routes (`/en`, `/te`), a language switch, and Telugu-specific typography and line heights
- **Authentication** with Better Auth (email and password). Public sign-up is disabled, and the first admin is created only through a seed script that needs an explicit flag
- **Authorisation in depth:** the admin layout guards the pages, and every server action checks the session again
- **PostgreSQL (Neon)** with a normalised schema and constraints:
  - `subjects`, `class_subjects` (composite primary key) and `resources`
  - a composite foreign key, so a resource can only exist for a subject that is ticked for that class
  - a partial unique index: only one published textbook per class, subject and medium
  - a case-insensitive unique index on subject names
- **Link safety:** resource links are validated on the server. The URL must use `https` and its hostname must be on an allow-list of official government education sites
- **Archive instead of delete** for events, subjects and resources, so a mistake can always be undone
- **Image uploads** to Cloudinary with signed uploads and an allow-listed image host
- **SEO:** per-page titles and descriptions, canonical and language alternate links, a dynamic `sitemap.xml` (including class and subject pages), `robots.txt`, `School` structured data (JSON-LD), an Open Graph image and a favicon. The admin area is marked `noindex`
- **Performance and accessibility:** loading states on the Academics routes, and Lighthouse scores of 100 for Accessibility, Best Practices and SEO on the main public pages (mobile, lab test)

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| i18n | next-intl |
| Database | Neon (PostgreSQL) with `@neondatabase/serverless` and `pg` |
| Auth | Better Auth |
| Images | Cloudinary |
| Icons | lucide-react, react-icons |
| Scripts | tsx |
| Hosting | Netlify (`@netlify/plugin-nextjs`) |

## Project structure

```
school-site/
  app/
    [locale]/          public pages (home, about, academics, admissions, events, contact)
    admin/             admin layout, login and protected pages
    api/auth/          authentication route
  components/          shared UI (header, footer, forms, academics components)
  lib/                 database access, auth, SEO helpers, site settings
  messages/            en.json and te.json (all interface text)
  scripts/             one-off database and seed scripts
  public/              images, logo, icons
```

## Run it locally

You need Node.js 20.9 or newer and a PostgreSQL database (a free Neon project works).

```bash
git clone https://github.com/SASIKUMAR-109/school-website.git
cd school-website/school-site
npm install
```

Create a file named `.env.local` inside `school-site/` and set these variables (names only here; use your own values and never commit this file):

```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

`ADMIN_PASSWORD` is only needed while creating the first admin. Remove it from `.env.local` afterwards.

**1. Create the tables and sample data**

```bash
npx tsx --env-file=.env.local scripts/create-events-table.ts
npx tsx --env-file=.env.local scripts/create-academics-tables.ts
npx tsx --env-file=.env.local scripts/seed-academics.ts
```

**2. Create the first admin**

Sign-up is turned off in the app, so the seed script only works when you switch it on for that single command:

```bash
ALLOW_ADMIN_SEED=true npx tsx --env-file=.env.local scripts/seed-admin.ts
```

(In Windows PowerShell: `$env:ALLOW_ADMIN_SEED="true"; npx tsx --env-file=.env.local scripts/seed-admin.ts`)

**3. Start the app**

```bash
npm run dev
```

Open http://localhost:3000/en. The admin login is at `/admin/login`.

For a production check, run `npm run build` and then `npm start`.

## Deployment

The site is deployed on Netlify from the `school-site` folder of this repository. `school-site/netlify.toml` sets the build command, the publish directory and the Next.js plugin. All secrets are stored as Netlify environment variables, and none are in the repository.

Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the real site address (for example `https://sri-vidhya-nikethan.netlify.app`). If `BETTER_AUTH_URL` does not match the address in the browser, admin login is rejected.

## Design decisions

- **Official textbooks are linked, not copied.** The textbooks belong to the state government and are re-issued each year, so the site links to the official pages. This avoids copyright doubts, large files and out-of-date editions.
- **Free tiers only.** The project is built to run without any payment method.
- **School staff can run it alone.** Content changes happen in the admin area, and a short staff guide explains each step.

## Future improvements

- A custom domain for the school, which would make the address permanent and stronger for search (the site address is a single setting, `NEXT_PUBLIC_SITE_URL`)
- Add Class 8 to Class 10 as the school grows (the highest class is one setting in `lib/site.ts`)
- Cache the public pages and refresh them when the admin saves a change, to speed up the first load and reduce hosting usage
- Resize the home page photos to improve the mobile performance score without changing the design
- A separate "syllabus" type for resources, next to textbooks and notes
- A Telugu version of the staff guide
- Automated database backups
- A Google Business Profile for the school, with the same name, address and phone number as the site

## License

Copyright (c) 2026 Sasi Kumar. All rights reserved.

The source code is published to show the project. It may be read, but it may not be copied, modified, redistributed or used in other projects without written permission.

The school's name, logo, photos and content belong to Sri Vidhya Nikethan E.M. School.

## Developer

Built by **Sasi Kumar** ([@SASIKUMAR-109](https://github.com/SASIKUMAR-109)).
