-- Equipped weapon slots, as a list of { name, category }. The frontend fills missing slots.
alter table public.characters
  add column equipped_weapons jsonb not null default '[]'::jsonb;
