-- 테스트용 그룹 2개 + 학생 아이디 명단 (2026-12-28)
-- 먼저 Authentication → Users에서 선생님 계정 teacher1@hanjan.test, teacher2@hanjan.test를 만든 뒤 실행한다.
-- 여러 번 실행해도 안전하다. 학생 비밀번호는 학생이 첫 가입할 때 정한다.
do $$
declare t1 uuid; t2 uuid;
begin
  select id into t1 from auth.users where email = 'teacher1@hanjan.test';
  select id into t2 from auth.users where email = 'teacher2@hanjan.test';
  if t1 is null or t2 is null then raise exception '선생님 계정(teacher1@hanjan.test, teacher2@hanjan.test)을 먼저 만들어 주세요.'; end if;

  insert into public.groups (key, name, owner_uid) values
    ('TEST01', '테스트 5학년 1반', t1),
    ('TEST02', '테스트 6학년 2반', t2)
  on conflict (key) do update set name = excluded.name, owner_uid = excluded.owner_uid;

  insert into public.roster (user_id, group_key)
  select 't1_' || lpad(n::text, 2, '0'), 'TEST01' from generate_series(1, 5) n
  union all
  select 't2_' || lpad(n::text, 2, '0'), 'TEST02' from generate_series(1, 5) n
  on conflict (user_id) do nothing;
end $$;

select g.key, g.name, u.email as teacher, count(r.*) as student_ids
from public.groups g join auth.users u on u.id = g.owner_uid left join public.roster r on r.group_key = g.key
group by g.key, g.name, u.email order by g.key;
