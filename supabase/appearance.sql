-- Atribua o papel separadamente, usando o UUID de uma conta confirmada.
create table public.cepac_superadmins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.cepac_appearance (
  singleton boolean primary key default true check (singleton),
  radius smallint check (radius between 0 and 64)
);
insert into public.cepac_appearance (radius) values (null);

alter table public.cepac_superadmins enable row level security;
alter table public.cepac_appearance enable row level security;
revoke all on public.cepac_superadmins, public.cepac_appearance from public, anon, authenticated;
grant select on public.cepac_superadmins to authenticated;
grant select on public.cepac_appearance to anon, authenticated;
grant update (radius) on public.cepac_appearance to authenticated;

create policy own_role on public.cepac_superadmins for select to authenticated
  using (user_id = (select auth.uid()));
create policy public_appearance on public.cepac_appearance for select to anon, authenticated
  using (true);
create policy superadmin_appearance on public.cepac_appearance for update to authenticated
  using ((select auth.uid()) in (select user_id from public.cepac_superadmins))
  with check ((select auth.uid()) in (select user_id from public.cepac_superadmins));
