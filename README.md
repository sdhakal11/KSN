# Krishi Sansar Nepal website

Brochure site for KSN: what we sell, starting prices, branches, and which branch has what in stock. English and Nepali.

Built with Next.js 16 (App Router, Cache Components) and Tailwind CSS 4.

## Run it locally

### 1. Install the tools (once)

- **Git**: https://git-scm.com
- **Node.js 20.9 or newer** (pick the LTS version): https://nodejs.org

On Windows you can install both from PowerShell instead:

```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
```

Close and reopen your terminal afterwards, then check with `git --version` and `node --version`.

### 2. Get the code

```bash
git clone https://github.com/sdhakal11/KSN.git
cd KSN
npm install
```

### 3. Start it

```bash
npm run dev
```

Open http://localhost:3000. It redirects to `/ne` (Nepali); `/en` is English. Pages: `/en`, `/en/products`, `/en/products/eicher-380`, `/en/branches`.

You don't need access to the Google Sheet. If the dev server can't read it, it uses the test data in `data/sample.xlsx` and prints a warning in the terminal. That's expected. Edits to code and styles show up in the browser as soon as you save.

To open it on your phone, connect to the same Wi-Fi and use the `Network:` address the terminal prints (e.g. `http://192.168.1.5:3000`). On Windows, allow Node.js through the firewall for private networks when asked.

### Common problems

- **`npm.ps1 cannot be loaded because running scripts is disabled`** (Windows PowerShell): run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, answer Y, and open a new terminal. Or use `npm.cmd` instead of `npm`.
- **`Could not read package.json`**: you're in the wrong folder. `cd` into the folder that contains `package.json`.
- **Hydration warnings in the browser console** with `data-darkreader` in them: the Dark Reader extension is changing the page. Turn it off for localhost.

## Where the styles live

- `src/app/globals.css`: colours and the neumorphic shadow utilities (`neu`, `neu-lg`, `neu-inset`, `neu-btn`, `neu-primary`, `neu-accent`, ...). Change a shadow or colour here and it changes everywhere.
- `src/components/`: header, footer, logo, product card, stock badge, catalog filters.
- `src/app/[lang]/`: the page layouts.
- Styling is Tailwind CSS classes in the components. Font is Mukta (Latin + Devanagari).
- Placeholder product drawings are in `public/samples/`.

## Where the content comes from

Everything on the site (products, prices, categories, branches, stock) comes from the Google Sheet **KSN Website Data**. Edit the sheet and the live site picks it up at the next hourly rebuild (or straight away if you run the deploy workflow by hand, see below). The sheet's "How to edit" tab explains the rules for whoever updates it.

The sheet must be shared as **Anyone with the link can view**, because the site downloads it without logging in.

If the sheet can't be read while running `npm run dev`, the site falls back to `data/sample.xlsx` and prints a warning. In a production build it fails instead, so fake data never goes live. To always use the sample, create `.env.local` with `KSN_DATA_SOURCE=sample` (see `.env.example`).

Branches: each row is one shop. `Name` is the location (Birtamod) and `Shop name` is the name on the shop (Red Panda Auto, Mithila Krishi Sansar). On the Stock tab, branch columns are headed with the branch ID, so two shops in the same town don't clash.

Photos: put a link per line in the Photo link column. Google Drive links work if the file is shared as "Anyone with the link"; the site resizes them automatically.

## Inquiry form

`/ne/inquiry` lets a customer pick a branch (and optionally a machine), leave their name and phone number, and send it. The "Send an inquiry" buttons on product pages and branch cards open it with the machine or branch already chosen.

Inquiries are saved to a **separate, private** Google Sheet, never the public "KSN Website Data" sheet, because they contain customers' phone numbers. Each inquiry goes to an "All inquiries" tab and to a tab named after the branch. Branch staff change the Status column from "New" to "Called" once they've phoned the customer.

One-time setup (about 5 minutes):

1. Create a new Google Sheet called **KSN Inquiries**. Keep it private and share it only with family and branch staff.
2. In that sheet: **Extensions** > **Apps Script**. Delete what's there and paste in `scripts/inquiries-apps-script.gs`. Save.
3. **Deploy** > **New deployment** > gear icon > **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and allow access when Google asks. Google warns that the app isn't verified; that's expected for your own script, so click **Advanced** > **Go to ... (unsafe)**.
4. Copy the **Web app URL** (ends in `/exec`). Opening it in a browser should show "KSN inquiry endpoint is running."
5. On GitHub: **Settings** > **Secrets and variables** > **Actions** > **Variables** > add `KSN_INQUIRY_URL` with that URL, then re-run the deploy workflow.

Until the URL is set, the form shows a "not switched on yet" note and the send button is disabled. To test locally, put `NEXT_PUBLIC_INQUIRY_URL=...` in `.env.local`.

If you change the script later, use **Deploy** > **Manage deployments** > edit > **New version**. That keeps the same URL.

Spam: a hidden field and a 3-second minimum catch simple bots. If spam becomes a problem, we can add a captcha.

## Deploying (GitHub Pages)

The site is published to GitHub Pages by `.github/workflows/deploy.yml`. GitHub Pages only serves plain files, so the workflow builds a static copy of the site (`KSN_STATIC_EXPORT=1` turns that on in `next.config.ts`) and publishes the `out/` folder.

It runs:
- on every push to `main`
- every hour, so edits to the Google Sheet show up without anyone pushing
- by hand: **Actions** tab > **Deploy to GitHub Pages** > **Run workflow**

If a build fails (for example the sheet can't be read), the last good version stays online.

One-time setup: **Settings** > **Pages** > **Source: GitHub Actions**. The site is then at https://sdhakal11.github.io/KSN/.

Repository variables (**Settings** > **Secrets and variables** > **Actions** > **Variables**):

| Variable | Value | Effect |
| --- | --- | --- |
| `KSN_DATA_SOURCE` | `sheet` | Read the live Google Sheet. Without it the site shows `data/sample.xlsx`. |
| `KSN_INQUIRY_URL` | Apps Script `/exec` URL | Turns on the inquiry form (see "Inquiry form"). |
| `KSN_LIVE` | `true` | Let Google list the site. Without it every page has a "noindex" tag, so the preview stays out of search results. |

Custom domain: once `ksn.com.np` is approved, enter it under **Settings** > **Pages** > **Custom domain** first, then add these DNS records where the domain's nameservers are hosted:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `sdhakal11.github.io` |

Then tick **Enforce HTTPS** once GitHub has issued the certificate. The workflow picks up the domain by itself (the `/KSN` prefix goes away).

GitHub turns off hourly workflows in public repos after 60 days without commits. If the site stops picking up sheet edits, re-enable it in the Actions tab.

To try the static build locally: `KSN_STATIC_EXPORT=1 KSN_DATA_SOURCE=sample npx next build`, then serve the `out/` folder.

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
scripts/static-extras.mjs  adds the "/" -> "/ne/" redirect page to the static build
scripts/inquiries-apps-script.gs  Google Apps Script that saves inquiries to a sheet
.github/workflows/         GitHub Pages deploy
src/lib/site.ts            email and site URL
```

Columns are matched by their header text, so headers in the sheet must not be renamed without updating `parse-sheet.ts`.
