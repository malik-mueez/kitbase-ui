# Kitebase Next.js starter

A Next.js 15 App Router app built with Kitebase UI:

- `/login`: sign-in screen (any email and password work; plug in your own auth)
- `/dashboard`: KPI cards and a revenue chart inside the admin shell
- `/deals`: a 10,000-row data grid (sort, group, pin, edit, CSV export)
- `/assistant`: an AI chat backed by Claude (`app/api/chat/route.ts`)
- `/settings`: profile, billing, team and security tabs

## Run it

```bash
cd templates/nextjs
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY for the assistant
npm run dev
```

Open http://localhost:3000. For local development you can also run `ant auth login` instead of setting a key.

Build Kitebase first (`npm run build:lib` in the repo root), because this starter installs it from `../..`. Once Kitebase is on npm, change `"kitebase": "file:../.."` in `package.json` to a version number.

## Make it yours

- **Menu:** `lib/nav.ts`. Each item id is also its route.
- **Colours and fonts:** `app/globals.css` (`--ui-primary` and the font variables).
- **Shell:** `app/(app)/layout.tsx`. Try `layout="horizontal"` or `preset="galaxy"` on `AdminShell`.
- **Assistant:** the system prompt and model settings are in `app/api/chat/route.ts`.
