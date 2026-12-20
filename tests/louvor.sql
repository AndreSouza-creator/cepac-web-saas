set local role authenticated;
do $$
declare a text:=gen_random_uuid()::text; b text:=gen_random_uuid()::text; g uuid; code text; s text; t text;
begin
 perform set_config('request.jwt.claim.sub',a,true);
 g:=(public.louvor(null,null,'create','{"group":"Teste","name":"A"}')#>>'{}')::uuid;
 code:=public.louvor(g,0,'invite','{}')#>>'{}';
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.louvor(null,null,'join',jsonb_build_object('code',code,'name','B'));
 begin perform public.louvor(g,2,'role','{"name":"Outro","rights":[]}'); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='denied'; end;
 perform set_config('request.jwt.claim.sub',a,true);
 s:=public.louvor(g,2,'save',jsonb_build_object('kind','scales','body',jsonb_build_object('title','Culto','script','','details','','date','2026-12-16','time','20:00','people',jsonb_build_object(b,'Vocal'),'songs','[]'::jsonb,'absent','[]'::jsonb)))#>>'{}';
 t:=public.louvor(g,3,'token','{"name":"Teste"}')#>>'{}';
 assert public.louvor_feed(t)->'scales' ? s;
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.louvor(g,4,'respond',jsonb_build_object('id',s,'answer','Confirmado'));
 assert public.louvor(g,null,'read','{}')->'scales'->s->'answers'->>b='Confirmado';
 assert not(public.louvor(g,null,'read','{}') ? 'tokens');
 begin perform public.louvor(g,5,'save','{"kind":"songs","body":{"title":"Sem acesso"}}'); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='denied'; end;
 perform set_config('request.jwt.claim.sub',a,true);
 perform public.louvor(g,5,'delete',jsonb_build_object('kind','scales','id',s));
 assert public.louvor(g,null,'read','{}')->'scales'->s ? 'deleted';
 perform public.louvor(g,6,'restore',jsonb_build_object('kind','scales','id',s));
 perform public.louvor(g,7,'revoke',jsonb_build_object('id',encode(sha256(convert_to(t,'UTF8')),'hex')));
 assert public.louvor_feed(t) is null;
 perform public.louvor(g,8,'role','{"id":"member","name":"Visitante","rights":["chat"]}');
 perform set_config('request.jwt.claim.sub',b,true);
 assert not(public.louvor(g,null,'read','{}') ? 'scales');
 begin perform public.louvor(g,9,'respond',jsonb_build_object('id',s,'answer','Recusado')); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='denied'; end;
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 begin perform public.louvor(null,null,'join',jsonb_build_object('code',code,'name','C')); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='missing'; end;
end $$;

do $$
declare
 a text:=gen_random_uuid()::text; b text:=gen_random_uuid()::text;
 g uuid; code text; profile text; snapshot jsonb;
begin
 perform set_config('request.jwt.claim.sub',a,true);
 g:=(public.louvor(null,null,'create','{"group":"Ensaio","name":"A"}')#>>'{}')::uuid;
 code:=public.louvor(g,0,'invite','{}')#>>'{}';
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.louvor(null,null,'join',jsonb_build_object('code',code,'name','B'));
 perform set_config('request.jwt.claim.sub',a,true);
 profile:=public.louvor(g,2,'role','{"name":"Repertório","rights":["songs","music","chat","post","profile"]}')#>>'{}';
 perform public.louvor(g,3,'member',jsonb_build_object('id',b,'role',profile,'jobs','["Vocal"]'::jsonb));
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.louvor(g,4,'import','{"kind":"songs","body":[{"title":"A"},{"title":"B"}]}');
 perform public.louvor(g,5,'post','{"text":"Ensaio amanhã"}');
 perform public.louvor(g,6,'profile','{"name":"B","away":["2026-12-20"],"whatsapp":"123"}');
 snapshot:=public.louvor(g,null,'read','{}');
 assert snapshot->'me'->>'role'=profile;
 assert not(snapshot ? 'roles');
 assert (select count(*) from jsonb_each(snapshot->'songs'))=2;
 assert (select count(*) from jsonb_each(snapshot->'chat'))=1;
 perform set_config('request.jwt.claim.sub',a,true);
 perform public.louvor(g,7,'settings','{"name":"Ensaio","body":{"jobs":["Vocal"],"teams":[],"categories":[],"disabled":["songs"]}}');
 perform set_config('request.jwt.claim.sub',b,true);
 assert not(public.louvor(g,null,'read','{}') ? 'songs');
 begin perform public.louvor(g,8,'save','{"kind":"songs","body":{"title":"C"}}'); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='denied'; end;
end $$;

do $$
declare a text:=gen_random_uuid()::text; b text:=gen_random_uuid()::text; g uuid; code text; s text; t text;
begin
 perform set_config('request.jwt.claim.sub',a,true);
 g:=(public.louvor(null,null,'create','{"group":"Teste","name":"A"}')#>>'{}')::uuid;
 code:=public.louvor(g,0,'invite','{}')#>>'{}';
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.louvor(null,null,'join',jsonb_build_object('code',code,'name','B'));
 perform set_config('request.jwt.claim.sub',a,true);
 s:=public.louvor(g,2,'schedule',jsonb_build_object('kind','scales','copies',3,'spacing',14,'body',jsonb_build_object('title','Privado','published','no','script','','details','','date','2026-12-16','time','20:00','people',jsonb_build_object(b,'Vocal'),'songs','[]'::jsonb,'absent','[]'::jsonb)))#>>'{}';
 assert (select array_agg(value->>'date' order by value->>'date') from jsonb_each(public.louvor(g,null,'read','{}')->'scales'))=array['2026-12-16','2026-12-30','2027-01-13'];
 perform public.louvor(g,3,'post',jsonb_build_object('scale',s,'text','Privado'));
 t:=public.louvor(g,4,'token','{"name":"Teste"}')#>>'{}';
 assert coalesce(public.louvor_feed(t)->>'scales','')='';
 perform set_config('request.jwt.claim.sub',b,true);
 assert public.louvor(g,null,'read','{}')->'scales'='{}'::jsonb;
 assert public.louvor(g,null,'read','{}')->'chat'='{}'::jsonb;
 begin perform public.louvor(g,5,'respond',jsonb_build_object('id',s,'answer','Confirmado')); raise exception 'unexpected' using errcode='22000'; exception when raise_exception then assert sqlerrm='invalid'; end;
end $$;
