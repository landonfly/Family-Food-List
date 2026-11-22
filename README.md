# GrubList

A shared-list app. Create a list with a prompt ("What do you want from
Costco?"), share the link, and anyone who opens it can add items — no login.

Live site: https://family-food-list.vercel.app

## Run it

```
npm install
npm run dev
```

The app needs a Supabase project. Put its URL and anon key in `.env`:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Then open the project's SQL Editor in Supabase, paste in
`supabase/schema.sql`, and run it. That creates the tables, the security
rules, and live updates. It is safe to run again after pulling changes.

### No database handy?

```
VITE_DATA_MODE=local npm run dev
```

This keeps everything in your browser's localStorage, so you can work on the
app offline. Lists made this way only exist in that browser.

## How it works

- **No logins.** Each browser gets a secret token. The database stores only
  a hash of it, and uses it to decide who may edit or delete an item.
- **Anyone with the link** can add items and check them off.
- **Only the person who added an item** can edit it. They, or the list's
  creator, can delete it.
- **Live updates.** Everyone looking at a list sees changes as they happen.
- **Your lists.** The home page remembers lists you created or opened on
  this device.

## Other commands

- `npm run build` — build for production
- `npm run lint` — check the code for problems
