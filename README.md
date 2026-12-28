# CricMotion

A prototype for a Pune-focused cricket improvement product: book a practice venue, upload a clip, get motion-based feedback, track progress and request a coach review.

Built with React 18, TypeScript, Vite, React Router and Supabase.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually <http://127.0.0.1:5173>.

## Configuration

Copy `.env.example` to `.env.local` and set your Supabase project URL and publishable key. If they are missing, the app uses the project defaults in `src/lib/supabase.ts`. Never put a Supabase secret or service-role key in a `VITE_` variable.

To set up the database, run `supabase/schema.sql` in the Supabase SQL editor.

## Structure

| Path | Purpose |
|---|---|
| `src/App.tsx` | Routes and screens |
| `src/auth/` | Sign-in state and route protection |
| `src/lib/` | Supabase client and data calls |
| `src/data.ts`, `src/storage.ts` | Sample data and browser storage |
| `public/` | Images |
| `supabase/schema.sql` | Current database schema |
| `supabase/archive/` | Earlier schema, for reference only |
| `dist/` | Committed production build |

## Build

```bash
npm run build
```

This type-checks the code and writes the production site to `dist/`, for Vercel or any static host. `vercel.json` sends every route to `index.html`.
