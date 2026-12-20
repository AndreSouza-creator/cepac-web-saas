-- Apenas as funções invocadoras ficam na Data API.
create schema if not exists cepac_louvor;
revoke all on schema cepac_louvor from public;
grant usage on schema cepac_louvor to authenticated, anon;
create table if not exists cepac_louvor.groups (
 id uuid primary key default gen_random_uuid(),
 version bigint not null default 0,
 doc jsonb not null
);
create table if not exists cepac_louvor.keys (
 hash bytea primary key,
 ministry uuid not null references cepac_louvor.groups on delete cascade,
 kind text not null, expires timestamptz not null
);
alter table cepac_louvor.groups enable row level security;
alter table cepac_louvor.keys enable row level security;

create index if not exists louvor_keys_ministry on cepac_louvor.keys(ministry);
revoke all on all tables in schema cepac_louvor from public,anon,authenticated;

create or replace function cepac_louvor.strings(items jsonb) returns boolean
language sql immutable set search_path='' as $$
 select case when jsonb_typeof(items)='array' then
  not exists(select from jsonb_array_elements(items) x where jsonb_typeof(x)<>'string')
 else false end
$$;
revoke all on function cepac_louvor.strings from public,anon,authenticated;

create or replace function cepac_louvor.run(g uuid, rev bigint, op text, p jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u text := auth.uid()::text;
 copies int:=1; spacing int:=7;
 d jsonb; me jsonb; rights jsonb; admin boolean; v bigint;
 k text := p->>'kind'; i text := coalesce(p->>'id',gen_random_uuid()::text);
 b jsonb := p->'body'; old jsonb; item jsonb; token text; h bytea;
 name text := btrim(p->>'name'); result jsonb; needed text; selected text;
begin
 if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) or jsonb_typeof(p) is distinct from 'object' or length(p::text)>800000 then raise exception 'invalid'; end if;
 if length(i)>100 or i in ('','__proto__','constructor','prototype') then raise exception 'invalid'; end if;
 if op='list' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',doc->'name') order by doc->>'name') from cepac_louvor.groups where doc->'members' ? u),'[]');
 end if;
 if op in ('create','join') then
  if coalesce(length(name),0) not between 1 and 80 then raise exception 'name'; end if;
  me := jsonb_build_object('name',name,'role','member','jobs','[]'::jsonb,'away','[]'::jsonb);
  if op='create' then
   if coalesce(length(btrim(p->>'group')),0) not between 1 and 80 then raise exception 'name'; end if;
   insert into cepac_louvor.groups(doc) values(jsonb_build_object(
    'name',btrim(p->>'group'),'cover','','members',jsonb_build_object(u,me||'{"role":"admin"}'),
    'roles','{"member":{"name":"Membro","rights":["scales","respond","songs","chat","post","directory","profile","reports"]},"leader":{"name":"Líder","rights":["scales","respond","plan","songs","music","chat","post","directory","invite","profile","reports","settings"]}}'::jsonb,
    'settings','{"jobs":["Vocalista","Teclado","Violão","Guitarra","Baixo","Bateria","Mesa de som","Projeção"],"teams":[],"categories":["Louvor","Especiais"],"disabled":[]}'::jsonb,
    'scales','{}'::jsonb,'songs','{}'::jsonb,'templates','{}'::jsonb,'chat','{}'::jsonb,'tokens','{}'::jsonb
   )) returning id into g;
   return to_jsonb(g);
  end if;
  h:=sha256(convert_to(p->>'code','UTF8'));
  select ministry into g from cepac_louvor.keys where hash=h and kind='invite' and expires>now();
 end if;
 select doc,version into d,v from cepac_louvor.groups where id=g for update;
 if d is null then raise exception 'missing'; end if;
 me:=d->'members'->u;
 if op='join' then
  delete from cepac_louvor.keys where hash=h and expires>now();
  if not found or me is not null then raise exception 'invite'; end if;
  update cepac_louvor.groups set doc=jsonb_set(d,array['members',u],jsonb_build_object('name',name,'role','member','jobs','[]'::jsonb,'away','[]'::jsonb)),version=v+1 where id=g;
  return to_jsonb(g);
 end if;
 if me is null then raise exception 'denied'; end if;
 admin:=coalesce(me->>'role'='admin',false);
 rights:=case when admin then '["scales","respond","plan","songs","music","chat","post","directory","invite","profile","reports","settings","access","integrations","trash"]'::jsonb
 else coalesce(d->'roles'->(me->>'role')->'rights','[]') end;
 if d->'settings'->'disabled' ? 'scales' then rights:=rights-array['scales','respond','plan','reports']; end if;
 if d->'settings'->'disabled' ? 'songs' then rights:=rights-array['songs','music']; end if;
 if d->'settings'->'disabled' ? 'chat' then rights:=rights-array['chat','post']; end if;
 if op='read' then
  result:=jsonb_build_object('id',g,'version',v,'name',d->'name','cover',d->'cover','settings',d->'settings','rights',rights,'me',me,'uid',u);
  if rights ? 'access' then result:=result||jsonb_build_object('roles',d->'roles'); end if;
  if rights ? 'integrations' then result:=result||jsonb_build_object('tokens',d->'tokens'); end if;
  if rights ?| array['directory','access','plan','scales','chat'] then
   result:=result||jsonb_build_object('members',(select jsonb_object_agg(key,
    case when rights ?| array['directory','access'] then
      case when rights ?| array['plan','access'] then value else value-'away' end
     when rights ? 'plan' then value-array['birthday','whatsapp','role']
     else jsonb_build_object('name',value->'name','photo',value->'photo') end)
    from jsonb_each(d->'members')));
  end if;
  foreach k in array array['scales','songs','chat','templates'] loop
   if rights ? k or (k='templates' and rights ?| array['settings','plan']) then
    result:=result||jsonb_build_object(k,coalesce((select jsonb_object_agg(key,value) from jsonb_each(d->k)
      where (rights ? 'trash' or not(value ? 'deleted'))
      and (k<>'scales' or rights ? 'plan' or coalesce(value->>'published','yes')<>'no')
      and (k<>'chat' or coalesce(value->>'scale','')='' or
       (rights ? 'scales' and d->'scales' ? (value->>'scale') and not(d->'scales'->(value->>'scale') ? 'deleted')
        and (rights ? 'plan' or coalesce(d->'scales'->(value->>'scale')->>'published','yes')<>'no')))),'{}'::jsonb));
   end if;
  end loop;
  return result;
 end if;
 if rev is distinct from v then raise exception 'stale'; end if;
 if op='schedule' then
  if k is distinct from 'scales' then raise exception 'invalid'; end if;
  copies:=coalesce((p->>'copies')::int,1);
  spacing:=coalesce((p->>'spacing')::int,7);
  if copies not between 1 and 12 or spacing not in (7,14) or (copies>1 and p ? 'id') then raise exception 'invalid'; end if;
  op:='save';
 end if;
 if op='profile' and rights ? 'profile' then
  if coalesce(length(name),0) not between 1 and 80 or not cepac_louvor.strings(p->'away') then raise exception 'invalid'; end if;
  d:=jsonb_set(d,array['members',u],me||jsonb_build_object('name',name,'photo',p->>'photo','birthday',p->>'birthday','away',p->'away','whatsapp',p->>'whatsapp'));
 elsif op='settings' and rights ? 'settings' then
  if coalesce(length(name),0) not between 1 and 80 or not cepac_louvor.strings(b->'jobs') or not cepac_louvor.strings(b->'teams') or not cepac_louvor.strings(b->'categories') or not cepac_louvor.strings(b->'disabled') then raise exception 'invalid'; end if;
  d:=d||jsonb_build_object('name',name,'cover',p->>'cover','settings',b);
 elsif op='role' and rights ? 'access' then
  if i='admin' or coalesce(length(name),0) not between 1 and 60 or not cepac_louvor.strings(p->'rights') or p->'rights' ? 'access' then raise exception 'invalid'; end if;
  d:=jsonb_set(d,array['roles',i],jsonb_build_object('name',name,'rights',p->'rights'));
 elsif op='member' and rights ?| array['access','settings'] then
  old:=d->'members'->i;
  if old is null or not cepac_louvor.strings(p->'jobs') then raise exception 'invalid'; end if;
  selected:=old->>'role';
  if rights ? 'access' then
   selected:=p->>'role';
   if selected is null or (selected<>'admin' and not(d->'roles' ? selected)) or (i=u and selected<>old->>'role') then raise exception 'invalid'; end if;
  end if;
  d:=jsonb_set(d,array['members',i],old||jsonb_build_object('role',selected,'jobs',p->'jobs','team',p->>'team'));
 elsif op='remove' and admin and i<>u then
  d:=d#-array['members',i];
 elsif (op='invite' and rights ? 'invite') or (op='token' and rights ? 'integrations' and rights ?& array['songs','scales']) then
  token:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  h:=sha256(convert_to(token,'UTF8'));
  insert into cepac_louvor.keys values(h,g,op,now()+case when op='invite' then interval '7 days' else interval '90 days' end);
  if op='token' then d:=jsonb_set(d,array['tokens',encode(h,'hex')],jsonb_build_object('name',name,'created',now(),'owner',u)); end if;
 elsif op='revoke' and rights ? 'integrations' then
  delete from cepac_louvor.keys where ministry=g and hash=decode(i,'hex') and kind='token';
  d:=d#-array['tokens',i];
 elsif op='post' and rights ?& array['chat','post'] then
  if coalesce(p->>'scale','')<>'' and (d->'scales'->(p->>'scale') ? 'deleted' or
    (d->'scales'->(p->>'scale')->>'published'='no' and not(rights ? 'plan'))) then raise exception 'denied'; end if;
  if coalesce(length(btrim(p->>'text')),0) not between 1 and 2000 or (coalesce(p->>'scale','')<>'' and not(rights ? 'scales' and d->'scales' ? (p->>'scale'))) then raise exception 'invalid'; end if;
  d:=jsonb_set(d,array['chat',gen_random_uuid()::text],jsonb_build_object('author',u,'text',p->>'text','scale',p->>'scale','created',now()));
 elsif op='respond' and rights ?& array['scales','respond'] then
  old:=d->'scales'->i;
  if old is null or old ? 'deleted' or old->>'published'='no' or old->>'confirmation'='no' or not(old->'people' ? u) or coalesce(p->>'answer','') not in ('Confirmado','Recusado','Pendente') then raise exception 'invalid'; end if;
  d:=jsonb_set(d,array['scales',i,'answers',u],p->'answer');
 elsif op in ('save','delete','restore','import') and k in ('songs','scales','templates') then
  needed:=case k when 'songs' then 'music' when 'scales' then 'plan' else 'settings' end;
  if not(rights ? needed) or (k<>'templates' and not(rights ? k)) then raise exception 'denied'; end if;
  old:=d->k->i;
  if op='delete' and old is not null then d:=jsonb_set(d,array[k,i,'deleted'],'true');
  elsif op='restore' and rights ? 'trash' and old is not null then d:=d#-array[k,i,'deleted'];
  elsif op='import' and k='songs' then
   for item in select value from jsonb_array_elements(b) loop
    if exists(select from jsonb_each(item) where jsonb_typeof(value)<>'string') or coalesce(length(btrim(item->>'title')),0)=0 then raise exception 'invalid'; end if;
    d:=jsonb_set(d,array[k,gen_random_uuid()::text],item-'deleted');
   end loop;
  elsif op='save' and coalesce(length(btrim(b->>'title')),0)>0 and jsonb_typeof(b)='object' and not coalesce(old ? 'deleted',false) then
   if exists(select from jsonb_each(b) where jsonb_typeof(value)<>'string' and (k<>'scales' or key not in ('people','absent','songs'))) then raise exception 'invalid'; end if;
   if k='templates' and not(b ? 'script') then raise exception 'invalid'; end if;
   if k='scales' then
    if not(b ?& array['script','details']) or exists(select from jsonb_each(b->'people') where jsonb_typeof(value)<>'string' or not(d->'members' ? key)) then raise exception 'invalid'; end if;
    perform (b->>'date')::date,(b->>'time')::time;
    if jsonb_typeof(b->'people') is distinct from 'object' or not cepac_louvor.strings(b->'songs') or not cepac_louvor.strings(b->'absent') or coalesce(b->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(b->>'time','') !~ '^\d\d:\d\d$' then raise exception 'invalid'; end if;
    b:=b||jsonb_build_object('answers',coalesce((select jsonb_object_agg(key,value) from jsonb_each(old->'answers') where coalesce(b->>'confirmation','yes')<>'no' and b->'people' ? key and old->>'date'=b->>'date' and old->>'time'=b->>'time'),'{}'::jsonb));
    if not(rights ? 'songs') then b:=b||jsonb_build_object('songs',coalesce(old->'songs','[]')); end if;
   end if;
   d:=jsonb_set(d,array[k,i],b-'deleted');
   for n in 1..(copies-1) loop
    d:=jsonb_set(d,array[k,gen_random_uuid()::text],(b-'deleted')||jsonb_build_object(
     'date',to_char((b->>'date')::date + n*spacing,'YYYY-MM-DD'),'answers','{}'::jsonb,'absent','[]'::jsonb));
   end loop;
  else raise exception 'invalid'; end if;
 else raise exception 'denied'; end if;
 update cepac_louvor.groups set doc=d,version=v+1 where id=g;
 return to_jsonb(coalesce(token,i));
end $$;
revoke all on function cepac_louvor.run from public, anon;
grant execute on function cepac_louvor.run to authenticated;
create or replace function public.louvor(g uuid, rev bigint, op text, p jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select cepac_louvor.run(g,rev,op,p) $$;
revoke all on function public.louvor from public,anon;
grant execute on function public.louvor to authenticated;

create or replace function cepac_louvor.feed(secret text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('name',doc->'name',
 'songs',(select jsonb_object_agg(key,value) from jsonb_each(doc->'songs') where not(value ? 'deleted')),
 'scales',(select jsonb_object_agg(key,jsonb_build_object('title',value->'title','date',value->'date','time',value->'time','songs',value->'songs','script',value->'script')) from jsonb_each(doc->'scales') where not(value ? 'deleted') and coalesce(value->>'published','yes')<>'no'))
 from cepac_louvor.groups join cepac_louvor.keys on ministry=id
 where kind='token' and expires>now() and hash=sha256(convert_to(secret,'UTF8'))
 and not(doc->'settings'->'disabled' ?| array['songs','scales'])
 and exists (select 1 from jsonb_each(doc->'members') m where m.key=doc->'tokens'->encode(hash,'hex')->>'owner' and (m.value->>'role'='admin' or doc->'roles'->(m.value->>'role')->'rights' ?& array['songs','scales','integrations']))
$$;
revoke all on function cepac_louvor.feed from public;
grant execute on function cepac_louvor.feed to anon,authenticated;
create or replace function public.louvor_feed(secret text) returns jsonb language sql stable security invoker set search_path='' as $$ select cepac_louvor.feed(secret) $$;
revoke all on function public.louvor_feed from public;
grant execute on function public.louvor_feed to anon,authenticated;
