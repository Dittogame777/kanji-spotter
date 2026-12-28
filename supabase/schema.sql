create table public.scores (
 id bigint generated always as identity primary key,
 mode text not null, name text not null, value integer not null,
 sort_value integer generated always as (case when mode='エンドレス' then -value else value end) stored
);
alter table public.scores enable row level security;
revoke all on public.scores from public,anon,authenticated;
grant select,insert,delete on public.scores to service_role;
create index scores_order on public.scores(mode,sort_value,id);
create function public.kanji_board(m text,n text default null,v integer default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare position_no integer;
begin
 if m is null or m not in ('エンドレス','小学校レベル','常用漢字','食べ物','自然','感情','動物','地名') then raise exception 'mode'; end if;
 if n is null and v is null then
 return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select name,value from public.scores where mode=m order by sort_value,id limit 10) t);
 end if;
 if n is null or length(trim(n)) not between 1 and 12 or n ~ '[[:cntrl:]]' or v is null or
 (case when m='エンドレス' then v not between 0 and 100000 else v not between 7650 and 86400000 end) then raise exception 'invalid'; end if;
 perform pg_advisory_xact_lock(hashtext(m));
 select count(*)+1 into position_no from public.scores where mode=m and sort_value < case when m='エンドレス' then -v else v end;
 insert into public.scores(mode,name,value) values(m,trim(n),v);
 delete from public.scores where id in (select id from public.scores where mode=m order by sort_value,id offset 1000);
 return jsonb_build_object('rank',position_no);
end $$;
revoke execute on function public.kanji_board(text,text,integer) from public,anon,authenticated;
grant execute on function public.kanji_board(text,text,integer) to service_role;
