# WeavrCRM

A polished CRM web app with a metallic yellow-green & black theme.

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Supabase · Vercel · GitHub Actions

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The workspace starts **completely empty** — there is no seeded or sample data anywhere. With no Supabase credentials, records you create are saved in `localStorage`; with Supabase configured, they are also synced to your project.

### Demo workspace

Click **Use Demo Workspace** on the landing/sign-in page to explore the full dashboard with sample data without creating an account or signing in. Demo changes are kept in a separate `localStorage` key (`weavrcrm_demo_v2`), never read from or written to Supabase, and never touch your real local workspace. A banner in the app lets you **Reset demo** or **Sign in** (which exits demo mode). Demo sessions are scoped to the browser tab via `sessionStorage`, and demo visitors do not have admin access.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck (`tsc --noEmit`) and build to `dist/` |
| `npm run preview` | Preview the production build |

## Supabase & authentication

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It creates all tables (including workspace members and user feedback) and restricts access to authenticated users.
3. In **Authentication → Providers**, make sure **Email** is enabled. Disable email confirmation if you want instant sign-in, or keep it on to verify new accounts by email.
4. Copy `.env.example` to `.env.local` and fill in your project URL and anon key:

   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   ```

5. Restart the dev server. You'll be redirected to `/signin`; create an account at `/signup`. Sign-up now requires a **Brevo verification code** (see below). Once verified and signed in, data loads from Supabase and changes sync back. **Sign out** is available in the sidebar, the topbar account menu, and in Settings.

### Brevo (signup verification)

1. Create an account at [brevo.com](https://www.brevo.com) and generate an API key (SMTP & API → API Keys).
2. Verify a sender email address in Brevo (Senders & IP) — this becomes `BREVO_SENDER_EMAIL`.
3. Add these to `.env.local`:

   ```env
   BREVO_API_KEY=your-brevo-api-key
   BREVO_SENDER_EMAIL=verified-sender@yourdomain.com
   BREVO_SENDER_NAME=WeavrCRM
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

   `SUPABASE_SERVICE_ROLE_KEY` is required so the Vercel function can store and check verification codes (it bypasses RLS). Never expose it to the client.

4. In Supabase **Authentication → Providers → Email**, disable "Confirm email" if you want Brevo to be the only verification step.

5. Run locally with `vercel dev` (not `npm run dev`) so the `/api/*` functions are available. In production on Vercel, the functions deploy automatically.

Without Supabase credentials, sign-in and sign-up are unavailable and the app works with local storage only.

> **Security note:** RLS currently grants all authenticated users access to one shared workspace. For multi-tenant use, add a `user_id` column to each table and scope the policies with `auth.uid()`.

## Workspace admin

`venjrd@gmail.com` is the workspace administrator. Admin privileges are keyed off the signed-in email (see [`src/lib/admin.ts`](src/lib/admin.ts)), not the editable `workspace_members.role` label, so members cannot promote themselves. The role label is still set to `Admin` for that email by `supabase/schema.sql` and by the signup API.

Admins get an **Admin Control** page (sidebar → Founder → Admin Control, or the account menu) that lists every chat and every member-created record — contacts, deals, tasks, mail, appointments, feedback and more — with the creator/owner where available and a delete action. Non-admins are redirected away from `/admin` and can only delete chat threads they created; admins can delete anyone's.

To change the admin, set `VITE_ADMIN_EMAIL` (browser) and `ADMIN_EMAIL` (signup API) to a comma-separated list of emails, update the seed in `supabase/schema.sql`, and re-run that file in the Supabase SQL editor.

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

- Sidebar: Home, Inbox, **Internal Ops** (Dashboard, Tasks, Team Chat, Training), **Field Ops** (Contacts, Leads, Appointments), **Admin** (Reports, Budgets, Settings), **Founder** (Dashboard, All Users, User Feedback, Admin Control for admins only)
- 12 responsive views with charts, tables, calendar, chat, kanban pipeline, and modals
- Add/delete contacts, tasks, deals, appointments, workspace members, and feedback; toggle tasks; drag deals between stages; update feedback status; read/delete mail; send chat messages
- Inbox buckets (Inbox, Work, Personal, Updates) with filters and recategorizing
- Settings split into **Preferences** and **Operations** (sidebar tab visibility toggles + detailing process timers); Reports has an **Overview** and **Process** analytics tab
- Supabase Auth sign in/sign up with protected routes, session restore, and sign out
- Global search (`⌘/Ctrl + K`), notifications, Quick Add, light/dark theme
- Shared data layer (`src/data/store.tsx`) with optimistic updates, Supabase sync, and localStorage fallback
