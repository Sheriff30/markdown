# Markdown

A Markdown editor: write on one side, watch the page on the other.

**Live:** https://markdown-one-zeta.vercel.app

## What it does

- The editor, the drawer of documents and the dialogs from a design by Frontend Mentor, matched at three sizes
- The two sides scroll together, and the line between them can be moved
- Every save is kept: see what changed since any version, line by line, and go back to it
- What isn’t saved yet stays in the browser, so a closed tab loses nothing
- Share a page by its link, print it, or take it away as Markdown or a web page; drop a file to open it
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- React 19 with the React Compiler, Vite, React Router, TanStack Query
- Supabase for accounts and data. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data
- Tailwind CSS 4 and Radix UI, on a component kit with its own checks for contrast, motion and accessibility
- English and Arabic, light and dark
- `save()` only writes over the revision somebody started from: two tabs can’t undo each other
- The comparison is a longest-common-subsequence diff, with the parts both share set aside first
- Markdown never runs HTML it is given

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase project's URL and publishable key
pnpm dev
```

The database is in `supabase/migrations`, in its own schema, `markdown`: expose it in the project's API settings. Guests need anonymous sign-ins turned on.
