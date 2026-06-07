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

### `lists` table
- `id`
- `title`
- `created_at`

### `items` table
- `id`
- `list_id` (references `lists.id`)
- `text`
- `created_at`

### Relationship
- One list has many items.

### Design note
- Recipients don't log in; anyone with a list's link can add items to it.
