# WeavrCRM

A polished CRM web app with a metallic yellow-green & black theme.

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Supabase · Vercel · GitHub Actions

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The workspace starts **completely empty** — there is no seeded or sample data anywhere. With no Supabase credentials, records you create are saved in `localStorage`; with Supabase configured, they are also synced to your project.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck (`tsc --noEmit`) and build to `dist/` |
| `npm run preview` | Preview the production build |

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It creates all nine tables and permissive demo RLS policies.
3. Copy `.env.example` to `.env.local` and fill in your project URL and anon key:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Restart the dev server. The app loads from Supabase and writes changes back (upsert/delete). The Settings page shows **Supabase connected** when active.

> **Security note:** the included RLS policies allow public anon access so the demo works without auth. Before production, add Supabase Auth and scope policies to `auth.uid()`.

## GitHub

The repo is ready to push:

```bash
git remote add origin https://github.com/<you>/weavrcrm.git
git branch -M main
git push -u origin main
```

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci` and `npm run build` on every push and pull request to `main`.

## Vercel deployment

1. Push the repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects Vite automatically (also configured in `vercel.json`).
3. Add the two Supabase environment variables in **Project Settings → Environment Variables** (optional — omit for an empty, localStorage-backed workspace).
4. Deploy. SPA routing is handled by the rewrite rule in `vercel.json`.

## Features

- Sidebar exactly as specified: Home, Inbox, **Internal Ops** (Dashboard, Tasks, Team Chat, Training), **Field Ops** (Contacts, Leads, Appointments), **Admin** (Reports, Budgets, Settings)
- 12 responsive views with charts, tables, calendar, chat, kanban pipeline, and modals
- Add/delete contacts, tasks, deals, and appointments; toggle tasks; drag deals between stages; read/delete mail; send chat messages
- Global search (`⌘/Ctrl + K`), notifications, Quick Add, light/dark theme
- Shared data layer (`src/data/store.tsx`) with optimistic updates, Supabase sync, and localStorage fallback
