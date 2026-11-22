-- GrubList database setup.
--
-- HOW TO USE: open your Supabase project, go to "SQL Editor", paste this whole
-- file, and press Run. It is safe to run more than once, and it works both on
-- a brand-new project and on the existing GrubList database.
--
-- What it does:
--   1. Creates the lists and items tables (or adds any missing columns).
--   2. Turns on row-level security so the DATABASE enforces who can delete
--      or edit an item — not just the buttons in the app.
--   3. Turns on live updates for items.
--
-- How "who are you" works without logins: each browser has a secret token.
-- The app sends it in the "x-device-token" header with every request, and
-- stores only its SHA-256 hash on the rows it creates (lists.creator_token,
-- items.owner_token). The rules below hash the header and compare.

-- ---------------------------------------------------------------- tables --

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  creator_token text,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null,
  name text,
  owner_token text,
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

-- For databases created by earlier versions of the app.
alter table public.lists add column if not exists creator_token text;
alter table public.items add column if not exists name text;
alter table public.items add column if not exists owner_token text;
alter table public.items add column if not exists checked boolean not null default false;

-- The tokens must be text (a hash is not a valid uuid).
alter table public.lists alter column creator_token type text using creator_token::text;
alter table public.items alter column owner_token type text using owner_token::text;

create index if not exists items_list_id_idx on public.items (list_id);

-- Older versions stored the raw device token. Replace each with its hash so
-- the secret is no longer readable. (Raw tokens are 36 characters; hashes
-- are 64, so running this twice does nothing the second time.)
update public.lists
  set creator_token = encode(sha256(convert_to(creator_token, 'UTF8')), 'hex')
  where length(creator_token) = 36;

update public.items
  set owner_token = encode(sha256(convert_to(owner_token, 'UTF8')), 'hex')
  where length(owner_token) = 36;

-- ------------------------------------------------------ who is asking? --

-- The hash of the "x-device-token" header on the current request, or null
-- if the request has no such header.
create or replace function public.request_device_id()
returns text
language sql
stable
as $$
  select encode(
    sha256(
      convert_to(
        nullif(current_setting('request.headers', true), '')::json ->> 'x-device-token',
        'UTF8'
      )
    ),
    'hex'
  )
$$;

-- ------------------------------------------------------------- security --

alter table public.lists enable row level security;
alter table public.items enable row level security;

-- Start from a clean slate: remove any existing rules on these two tables.
do $$
declare
  existing record;
begin
  for existing in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename in ('lists', 'items')
  loop
    execute format('drop policy %I on public.%I', existing.policyname, existing.tablename);
  end loop;
end $$;

-- Anyone with the link can read a list and create lists. Nobody can edit or
-- delete a list through the app.
create policy "Anyone can read lists"
  on public.lists for select using (true);

create policy "Anyone can create lists"
  on public.lists for insert with check (true);

-- Anyone with the link can read items, add items, and check items off.
create policy "Anyone can read items"
  on public.items for select using (true);

create policy "Anyone can add items"
  on public.items for insert with check (true);

create policy "Anyone can update items"
  on public.items for update using (true) with check (true);

-- Only the person who added an item, or the list's creator, can delete it.
create policy "Only the adder or the list creator can delete items"
  on public.items for delete using (
    owner_token = public.request_device_id()
    or exists (
      select 1
      from public.lists
      where lists.id = items.list_id
        and lists.creator_token = public.request_device_id()
    )
  );

-- Checking an item off is open to everyone, but changing anything else about
-- an item (its text, name, owner, or list) is only for whoever added it.
create or replace function public.items_guard_edit()
returns trigger
language plpgsql
as $$
begin
  -- Changes made directly in the Supabase dashboard have no request headers.
  if coalesce(current_setting('request.headers', true), '') = '' then
    return new;
  end if;

  if (
    new.text is distinct from old.text
    or new.name is distinct from old.name
    or new.owner_token is distinct from old.owner_token
    or new.list_id is distinct from old.list_id
  ) and old.owner_token is distinct from public.request_device_id() then
    raise exception 'Only the person who added this item can edit it'
      using errcode = '42501';
  end if;

  return new;
end $$;

drop trigger if exists items_guard_edit on public.items;
create trigger items_guard_edit
  before update on public.items
  for each row execute function public.items_guard_edit();

-- --------------------------------------------------------- live updates --

-- Send the full old row on deletes so the app's per-list filter still works.
alter table public.items replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'items'
  ) then
    alter publication supabase_realtime add table public.items;
  end if;
end $$;
