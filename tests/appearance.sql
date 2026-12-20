-- Executar em um banco de teste com um superadmin existente.
begin;
do $$
declare
  administrator uuid := (select user_id from public.cepac_superadmins limit 1);
  member uuid := gen_random_uuid();
  affected integer;
begin
  assert administrator is not null;
  set local role anon;
  assert (select count(*) from public.cepac_appearance) = 1;
  assert not has_column_privilege('public.cepac_appearance','radius','UPDATE');
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',member::text,true);
  assert not exists(select from public.cepac_superadmins);
  assert not has_table_privilege('public.cepac_superadmins','INSERT');
  update public.cepac_appearance set radius=5 where singleton;
  get diagnostics affected = row_count;
  assert affected=0;
  perform set_config('request.jwt.claim.sub',administrator::text,true);
  assert (select count(*) from public.cepac_superadmins)=1;
  update public.cepac_appearance set radius=0 where singleton;
  assert (select radius from public.cepac_appearance)=0;
  update public.cepac_appearance set radius=64 where singleton;
  assert (select radius from public.cepac_appearance)=64;
  begin
    update public.cepac_appearance set radius=65 where singleton;
    raise exception 'Raio inválido aceito';
  exception when check_violation then null;
  end;
  update public.cepac_appearance set radius=null where singleton;
  assert (select radius from public.cepac_appearance) is null;
end $$;

reset role;
do $$
declare
  administrator uuid := (select user_id from public.cepac_superadmins limit 1);
  member uuid := gen_random_uuid();
begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',administrator::text,true);
  insert into public.cepac_preferences(user_id,theme,accent) values(administrator,'system','#00ab12')
    on conflict(user_id) do update set theme='system',accent='#00ab12';
  update public.cepac_preferences set radius=0 where user_id=administrator;
  assert (select theme='system' and radius=0 from public.cepac_preferences);
  update public.cepac_appearance set theme='dark',button='#121212' where singleton;
  perform set_config('request.jwt.claim.sub',member::text,true);
  assert not exists(select from public.cepac_preferences);
  update public.cepac_preferences set theme='light' where user_id=administrator;
  assert not found;
  begin
    insert into public.cepac_preferences(user_id,theme) values(administrator,'dark');
    raise exception 'Escrita cruzada';
  exception when insufficient_privilege then null;
  end;
  update public.cepac_appearance set theme='light' where singleton;
  assert not found;
  assert (select theme='dark' from public.cepac_appearance);
end $$;
rollback;
