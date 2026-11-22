# GrubList

A shared-list app. Someone creates a list with a prompt (like "What do you want
from McDonald's?"), shares a link, and anyone who opens that link can add items
(like "Big Mac, no lettuce"). The creator gets one combined list for shopping.
Recipients never log in — the no-login flow is intentional.

## Stack

- Vite + React (JavaScript template, NOT TypeScript)
- Supabase for the database (added in a later session)
- Vercel for hosting (added in a later session)

## Data model

The full database setup (tables, security rules, live updates) is in
`supabase/schema.sql`. Paste it into the Supabase SQL Editor to set up or
update a project.

### `lists` table
- `id`
- `title`
- `creator_token` — public ID of the device that created the list
- `created_at`

### `items` table
- `id`
- `list_id` (references `lists.id`)
- `text`
- `name` — who added it (optional)
- `owner_token` — public ID of the device that added it
- `checked`
- `created_at`

### Relationship
- One list has many items.

### Design notes
- Recipients don't log in; anyone with a list's link can add items to it.
- Identity without logins: each browser has a secret token (localStorage).
  Only its SHA-256 hash (the "public ID") is stored in the database. The
  secret is sent in the `x-device-token` header, and the database rules hash
  it to decide who may delete or edit an item. See `src/deviceToken.js`.
- Anyone can add items and check them off. Only the person who added an
  item can edit it. The adder or the list's creator can delete it.

## Code layout

- `src/data/api.js` — the one place the app reads and writes data.
  `supabaseApi.js` is the real database; `localApi.js` is a browser-only
  stand-in.
- `src/storage.js` — what this device remembers (name, "Your lists").
- `src/components/` — `ItemRow`, `NameField`, `Toast`.

## Running without a database

`VITE_DATA_MODE=local npm run dev` keeps all data in the browser's
localStorage. Useful for design work or when Supabase is unavailable.
