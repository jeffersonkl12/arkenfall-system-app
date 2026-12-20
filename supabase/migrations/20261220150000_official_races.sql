-- Characters now store the official race name instead of an English key.
update public.characters
set heritage = case heritage
  when 'Human' then 'Humano'
  when 'Dwarf' then 'Anão'
end
where heritage in ('Human', 'Dwarf');

alter table public.characters drop column people;
