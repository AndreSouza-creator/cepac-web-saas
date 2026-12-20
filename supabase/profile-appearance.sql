alter table public.cepac_appearance
  add column theme text check (theme in ('light','dark','system')),
  add column accent text check (accent ~ '^#[a-fA-F0-9]{6}$'),
  add column button text check (button ~ '^#[a-fA-F0-9]{6}$');
grant update (theme,accent,button) on public.cepac_appearance to authenticated;

create table public.cepac_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text check (theme in ('light','dark','system')),
  accent text check (accent ~ '^#[a-fA-F0-9]{6}$'),
  button text check (button ~ '^#[a-fA-F0-9]{6}$'),
  radius smallint check (radius between 0 and 64)
);
alter table public.cepac_preferences enable row level security;
revoke all on public.cepac_preferences from public, anon, authenticated;
grant select, insert, update on public.cepac_preferences to authenticated;
create policy own_preferences on public.cepac_preferences for all to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()));
