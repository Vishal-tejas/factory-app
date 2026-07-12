-- Run this in Supabase: Project -> SQL Editor -> New query -> paste -> Run

create table if not exists kv_store (
  key text primary key,
  value jsonb,
  updated_at timestamptz default now()
);

-- Keep updated_at fresh on every write
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists kv_store_set_updated_at on kv_store;
create trigger kv_store_set_updated_at
before update on kv_store
for each row execute procedure set_updated_at();

-- Row Level Security: this app has no per-user login yet, so this policy
-- allows anyone with your public "anon" key (embedded in the HTML) to
-- read and write. Fine for a small trusted team; tighten this once you
-- add real phone-based login.
alter table kv_store enable row level security;

drop policy if exists "public read/write" on kv_store;
create policy "public read/write"
  on kv_store
  for all
  using (true)
  with check (true);
