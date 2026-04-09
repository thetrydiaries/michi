-- ─────────────────────────────────────────────────────────────────────────────
-- Michi — initial schema
-- Run this in: Supabase dashboard > SQL editor
-- ─────────────────────────────────────────────────────────────────────────────


-- ─── items ───────────────────────────────────────────────────────────────────

create table items (
  id                   uuid        primary key default gen_random_uuid(),
  user_id              uuid        not null references auth.users(id) on delete cascade,
  type                 text        not null check (type in ('link', 'note', 'voice')),
  bucket               text        not null check (bucket in ('save', 'think', 'make', 'do')),
  ai_suggested_bucket  text        check (ai_suggested_bucket in ('save', 'think', 'make', 'do')),
  title                text,
  summary              text,
  full_content         text,
  url                  text,
  source               text,
  image_url            text,
  personal_notes       text,
  transcription        text,
  read_time_minutes    integer,
  opened_at            timestamptz,
  snoozed_until        timestamptz,
  archived             boolean     not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table items enable row level security;

create policy "Users can only access their own items"
  on items for all
  using (auth.uid() = user_id);

-- Keep updated_at current on every row update
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger items_updated_at
  before update on items
  for each row execute procedure set_updated_at();

-- Index for the feed query: user's non-archived, non-snoozed items newest first
create index items_feed_idx
  on items (user_id, archived, snoozed_until, created_at desc);

-- Index for the resurface banner: unread items older than N days
create index items_resurface_idx
  on items (user_id, archived, opened_at, created_at);

-- Index for the quick-wins filter: unread link items by read time
create index items_quick_wins_idx
  on items (user_id, archived, opened_at, type, read_time_minutes)
  where type = 'link';


-- ─── highlights ──────────────────────────────────────────────────────────────

create table highlights (
  id             uuid        primary key default gen_random_uuid(),
  item_id        uuid        not null references items(id) on delete cascade,
  user_id        uuid        not null references auth.users(id) on delete cascade,
  selected_text  text        not null,
  note           text,
  colour         text        not null check (colour in ('ochre', 'green', 'purple')),
  created_at     timestamptz not null default now()
);

alter table highlights enable row level security;

create policy "Users can only access their own highlights"
  on highlights for all
  using (auth.uid() = user_id);

create index highlights_item_idx on highlights (item_id);


-- ─── related_items ───────────────────────────────────────────────────────────

create table related_items (
  id               uuid        primary key default gen_random_uuid(),
  item_id          uuid        not null references items(id) on delete cascade,
  related_item_id  uuid        not null references items(id) on delete cascade,
  user_id          uuid        not null references auth.users(id) on delete cascade,
  created_at       timestamptz not null default now(),
  unique (item_id, related_item_id)
);

alter table related_items enable row level security;

create policy "Users can only access their own connections"
  on related_items for all
  using (auth.uid() = user_id);

create index related_items_item_idx on related_items (item_id);
