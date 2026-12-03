# Krishi Sansar Nepal website

Brochure site for KSN: what we sell, starting prices, branches, and which branch has what in stock. English and Nepali.

Built with Next.js 16 (App Router, Cache Components) and Tailwind CSS 4.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. It redirects to `/ne` (Nepali); `/en` is English.

## Where the content comes from

Everything on the site (products, prices, categories, branches, stock) comes from the Google Sheet **KSN Website Data**. Edit the sheet and the live site picks it up within about 5 minutes. The sheet's "How to edit" tab explains the rules for whoever updates it.

The sheet must be shared as **Anyone with the link can view**, because the site downloads it without logging in.

If the sheet can't be read while running `npm run dev`, the site falls back to `data/sample.xlsx` and prints a warning. In a production build it fails instead, so fake data never goes live. To always use the sample, create `.env.local` with `KSN_DATA_SOURCE=sample` (see `.env.example`).

Photos: put a link per line in the Photo link column. Google Drive links work if the file is shared as "Anyone with the link"; the site resizes them automatically.

## Code layout

```
src/app/[lang]/            pages; [lang] is "ne" or "en"
  page.tsx                 home
  products/page.tsx        catalog with filters
  products/[id]/page.tsx   product page with per-branch stock
  branches/page.tsx        branches
src/components/            header, footer, product cards, catalog filters
src/i18n/dictionaries.ts   all fixed text in English and Nepali
src/lib/data.ts            downloads and caches the Google Sheet
src/lib/parse-sheet.ts     turns the sheet into products/branches/stock
src/lib/site.ts            email and site URL
```

Columns are matched by their header text, so headers in the sheet must not be renamed without updating `parse-sheet.ts`.
