# Suzuki Auto Centre (Butt Brothers)

Next.js starter for the multi-brand spare parts catalog and owner dashboard.

## Local setup

Install Node.js 20.9 or newer and npm. In PowerShell, run these commands from the project folder.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). The starter can also run with no environment file. Put future local credentials in `.env.local` and keep example values in `.env.example`.

## Checks and build

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
npm.cmd start
```

Run `npm.cmd run format` to format project files. Stop the dev server before starting the production server on the same port. Both dev and production builds use Webpack because the default Turbopack build failed in the Windows project folder. Tailwind uses PostCSS.

## Project files

- `src/app/` contains Next.js routes and layouts.
- `public/` contains static assets.
- `Suzuki Auto Centre - Website Roadmap.docx` is the local task tracker.

## Pages and search engines

- Every page is sent complete from the server (`src/app/storefront`), so any crawler can read it without running JavaScript. The browser scripts then add the cart, live search and motion.
- `public/design-preview/pages.js` draws the pages, both on the server and in the browser. `preview.js` handles what a visitor does, `motion.js` holds the animations and `customer.js` the accounts.
- `src/lib/shop-layout.ts` holds the header and footer, `src/lib/logo.ts` the logo, and `src/lib/shop-facts.ts` the descriptions and structured data.
- `/sitemap.xml` and `/robots.txt` are made from the shop's current products, categories and guides.
- Prices are left out of the structured data until a product is marked as verified in the CMS.
- Set `SITE_URL` when the domain is live. Set `HIDE_FROM_SEARCH=1` on test copies.
