-- =====================================================================
-- Tyne Dungeon: initial schema (mirrors docs/SUPABASE.md)
--
-- Four independent areas: sessions, places, npcs and characters.
-- The only relation is character -> inventory_items.
--
-- The app has no authentication yet, so the Data API roles (anon and
-- authenticated) get open policies. Table grants limit what each table
-- allows, following the operations listed in the document.
-- Add auth and tighten the policies before going to production.
-- =====================================================================

create schema if not exists private;

-- ---------- Status values (same strings used by the frontend) ----------
create type public.session_status as enum ('active', 'completed');
create type public.place_status   as enum ('Unvisited', 'In progress', 'Explored');
create type public.npc_status     as enum ('Ally', 'Neutral', 'Threat');

-- ---------- Sessions ----------
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  status      public.session_status not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- At most one active session.
create unique index sessions_single_active_idx on public.sessions (status) where status = 'active';

-- ---------- Places ----------
create table public.places (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  region      text not null default '',
  description text not null default '',
  status      public.place_status not null default 'Unvisited',
  image_url   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- NPCs ----------
create table public.npcs (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  role       text not null default '',
  location   text not null default '',  -- free text for now, not linked to places
  status     public.npc_status not null default 'Neutral',
  summary    text not null default '',
  image_url  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Characters ----------
create table public.characters (
  id                 uuid primary key default gen_random_uuid(),

  -- identity
  name               text not null,
  player_name        text not null default '',
  people             text not null default '',
  homeland           text not null default '',
  age                text not null default '',
  heritage           text not null default '',
  image_url          text,

  -- sheet
  eyes               text not null default '',
  hair               text not null default '',
  family_trade       text not null default '',
  belief             text not null default '',
  notes              text not null default '',
  traits             text[] not null default '{}',
  mastered_weapons   text not null default '',
  proficiency_light  boolean not null default false,
  proficiency_heavy  boolean not null default false,
  proficiency_ranged boolean not null default false,
  wearing            text not null default '',
  armor              integer not null default 0,
  experience_total   integer not null default 0 check (experience_total >= 0),
  experience_spent   integer not null default 0 check (experience_spent >= 0),

  -- 14 mirrors DEFAULT_CHARACTER_MAX_HP in the frontend
  current_hp         integer not null default 14,
  max_hp             integer not null default 14,

  constraint characters_current_hp_range check (current_hp between 0 and max_hp)
);

-- ---------- Inventory (belongs to a character) ----------
create table public.inventory_items (
  id           uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  name         text not null,
  -- slots >= 1 keeps the 18-slot limit from being bypassed with zero or negative items
  slots        integer not null check (slots >= 1),
  durability   integer not null check (durability between 1 and 6)
);

create index inventory_items_character_idx on public.inventory_items (character_id);

-- ---------- Triggers ----------
create function private.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger sessions_set_updated_at before update on public.sessions
  for each row execute function private.set_updated_at();
create trigger places_set_updated_at before update on public.places
  for each row execute function private.set_updated_at();
create trigger npcs_set_updated_at before update on public.npcs
  for each row execute function private.set_updated_at();

-- A session that becomes active completes the previous active one.
create function private.complete_previous_active_session()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'active' then
    update public.sessions
       set status = 'completed'
     where status = 'active' and id <> new.id;
  end if;
  return new;
end;
$$;

create trigger sessions_single_active
  before insert or update of status on public.sessions
  for each row execute function private.complete_previous_active_session();

-- The sum of an inventory's slots cannot exceed 18.
create function private.enforce_inventory_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  max_slots constant integer := 18;  -- mirrors INVENTORY_MAX_SLOTS in the frontend
  used_slots integer;
begin
  -- lock the character so two concurrent inserts cannot exceed the limit together
  perform 1 from public.characters where id = new.character_id for update;

  -- exclude the item itself so editing it does not count its slots twice
  select coalesce(sum(slots), 0) into used_slots
    from public.inventory_items
   where character_id = new.character_id and id <> new.id;

  if used_slots + new.slots > max_slots then
    raise exception 'Inventory limit exceeded: % of % slots used, item needs %',
      used_slots, max_slots, new.slots
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger inventory_items_limit
  before insert or update of slots, character_id on public.inventory_items
  for each row execute function private.enforce_inventory_limit();

-- ---------- Access: grants follow the operations listed in the document ----------
revoke all on table public.sessions, public.places, public.npcs, public.characters, public.inventory_items
  from anon, authenticated;

grant select, insert, update, delete on public.sessions        to anon, authenticated;
grant select, insert, update, delete on public.places          to anon, authenticated;
grant select, insert                 on public.npcs            to anon, authenticated;
grant select, insert, update         on public.characters      to anon, authenticated;
grant select, insert, update, delete on public.inventory_items to anon, authenticated;

alter table public.sessions        enable row level security;
alter table public.places          enable row level security;
alter table public.npcs            enable row level security;
alter table public.characters      enable row level security;
alter table public.inventory_items enable row level security;

-- Open policies (no auth yet). See the note at the top of this file.
create policy sessions_select on public.sessions for select to anon, authenticated using (true);
create policy sessions_insert on public.sessions for insert to anon, authenticated with check (true);
create policy sessions_update on public.sessions for update to anon, authenticated using (true) with check (true);
create policy sessions_delete on public.sessions for delete to anon, authenticated using (true);

create policy places_select on public.places for select to anon, authenticated using (true);
create policy places_insert on public.places for insert to anon, authenticated with check (true);
create policy places_update on public.places for update to anon, authenticated using (true) with check (true);
create policy places_delete on public.places for delete to anon, authenticated using (true);

create policy npcs_select on public.npcs for select to anon, authenticated using (true);
create policy npcs_insert on public.npcs for insert to anon, authenticated with check (true);

create policy characters_select on public.characters for select to anon, authenticated using (true);
create policy characters_insert on public.characters for insert to anon, authenticated with check (true);
create policy characters_update on public.characters for update to anon, authenticated using (true) with check (true);

create policy inventory_items_select on public.inventory_items for select to anon, authenticated using (true);
create policy inventory_items_insert on public.inventory_items for insert to anon, authenticated with check (true);
create policy inventory_items_update on public.inventory_items for update to anon, authenticated using (true) with check (true);
create policy inventory_items_delete on public.inventory_items for delete to anon, authenticated using (true);
