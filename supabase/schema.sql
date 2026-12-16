create table public.cepac (
 kind text not null check(kind in ('highlights','weekly','exceptions','events','ministries','messages')),
 position integer not null,
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 published boolean not null default false,
 primary key(kind,position),
 check (kind <> 'events' or payload ?& array['slug','title','start','description','photo']),
 check (kind <> 'exceptions' or payload ?& array['id','date','time'])
);
create unique index event_slug on public.cepac ((payload->>'slug')) where kind='events' and published;
create unique index exception_date on public.cepac ((payload->>'id'),(payload->>'date')) where kind='exceptions' and published;
alter table public.cepac enable row level security;
revoke all on public.cepac from public, anon, authenticated;
grant select on public.cepac to anon, authenticated;
create policy published_only on public.cepac for select to anon, authenticated using (published);
