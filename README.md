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
