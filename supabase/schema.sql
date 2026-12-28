-- 「한 잔의 단서」 Supabase DB 구조와 접근 규칙 (T13·T14, 4차 검토 M2·M3·M9, 2026-12-28 Firebase → Supabase)
-- Supabase 대시보드 → SQL Editor에 이 파일 전체를 붙여 넣고 Run 하면 된다. 여러 번 실행해도 안전하다.
-- 테스트용 그룹·명단은 supabase/seed-test.sql
--
-- 운영 방식 (2026-12-28): 게임 운영자가 그룹 키, 선생님 계정, 학생 아이디 명단(roster)을 만들어 준다.
-- 학생: 발급받은 그룹 키 + 학생 아이디로 한 번 가입(activate_student)하며 비밀번호·닉네임을 정한다.
--       그 뒤에는 학생 아이디 + 비밀번호로 로그인한다. 실명·연락처·이메일 칸은 없다.
-- 선생님: 운영자가 대시보드 Authentication에서 만든 이메일 계정. 그룹은 운영자가 만든다.
--
-- 접근 규칙 요약 (모든 표에 RLS를 켠다)
--   groups   : 운영자(SQL·대시보드)만 만든다. 선생님(주인)은 자기 그룹 설정을 바꾼다. 학생은 자기 그룹 하나만 읽는다.
--   roster   : 발급 명단. 운영자만 넣는다. 선생님은 자기 그룹 명단(가입 여부)을 읽는다.
--   members  : 가입한 학생. activate_student 함수로만 생긴다. 학생은 자기 줄을 읽고 닉네임만 바꾼다. 선생님은 자기 그룹 줄을 읽는다.
--   records  : 학생은 자기 기록만 쓰고 읽는다. 선생님은 자기 그룹 기록을 읽는다. 고치기·지우기 없음.
--   board    : 도전 모드 주간 최고 점수(닉네임·점수만). save_best 함수로만 쓴다.
--              같은 그룹 학생이 읽는다(선생님이 순위표를 켰을 때만). 선생님은 늘 읽는다.

-- ---------- 표 ----------
create table if not exists public.groups (
  key         text primary key check (key ~ '^[A-Z0-9]{4,12}$'),
  name        text not null default '' check (char_length(name) <= 40),
  owner_uid   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  start_date  date not null default current_date,
  week_days   int  not null default 7 check (week_days between 1 and 30),
  weeks       jsonb not null default '[]'::jsonb,   -- [[음료 id ×5] ×5]
  rares       jsonb not null default '[]'::jsonb,   -- [레어 id ×5]
  board_on    boolean not null default true
);

create table if not exists public.members (
  group_key  text not null references public.groups(key) on delete cascade,
  uid        uuid not null references auth.users(id) on delete cascade,
  nickname   text not null check (char_length(nickname) between 1 and 12),
  joined_at  timestamptz not null default now(),
  primary key (group_key, uid)
);

-- 발급 명단: 학생 아이디는 전체에서 하나뿐이다(로그인할 때 그룹 키를 묻지 않으므로)
create table if not exists public.roster (
  user_id       text primary key check (user_id ~ '^[a-z0-9_]{3,20}$'),
  group_key     text not null references public.groups(key) on delete cascade,
  uid           uuid unique references auth.users(id) on delete set null,   -- 가입하면 채워진다
  issued_at     timestamptz not null default now(),
  activated_at  timestamptz
);

create table if not exists public.records (
  id           bigint generated always as identity primary key,
  group_key    text not null references public.groups(key) on delete cascade,
  student_uid  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nickname     text not null default '',
  mode         text not null check (mode in ('learn', 'challenge')),
  week         int,
  problem_id   text not null,
  solved       boolean not null default false,
  rare         boolean not null default false,
  cup_score    int,
  created_at   timestamptz not null default now(),
  detail       jsonb not null default '{}'::jsonb    -- 찾은 단서·순서, 레시피, 제출마다 틀린 항목, 힌트, AI 피드백 등
);
create index if not exists records_group_idx on public.records (group_key);
create index if not exists records_student_idx on public.records (student_uid);

create table if not exists public.board (
  group_key  text not null references public.groups(key) on delete cascade,
  week       int  not null check (week between 1 and 52),
  uid        uuid not null references auth.users(id) on delete cascade,
  nickname   text not null,
  best       int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (group_key, week, uid)
);

-- ---------- 도우미 함수 (RLS 안에서 서로 부를 때 무한 반복을 막으려고 security definer) ----------
create or replace function public.is_anon() returns boolean
language sql stable as $$ select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) $$;

create or replace function public.owns_group(k text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from groups g where g.key = k and g.owner_uid = auth.uid())
$$;

create or replace function public.is_member(k text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members m where m.group_key = k and m.uid = auth.uid())
$$;

-- ---------- RLS ----------
alter table public.groups  enable row level security;
alter table public.members enable row level security;
alter table public.roster  enable row level security;
alter table public.records enable row level security;
alter table public.board   enable row level security;

drop policy if exists groups_select on public.groups;
create policy groups_select on public.groups for select to authenticated
  using (public.owns_group(key) or public.is_member(key));
-- 그룹은 운영자만 만든다 (클라이언트에서 만들기 없음)
drop policy if exists groups_insert on public.groups;
drop policy if exists groups_update on public.groups;
create policy groups_update on public.groups for update to authenticated
  using (public.owns_group(key)) with check (owner_uid = auth.uid());

drop policy if exists members_select on public.members;
create policy members_select on public.members for select to authenticated
  using (uid = auth.uid() or public.owns_group(group_key));
drop policy if exists members_update on public.members;
create policy members_update on public.members for update to authenticated
  using (uid = auth.uid()) with check (uid = auth.uid());

drop policy if exists roster_select on public.roster;
create policy roster_select on public.roster for select to authenticated
  using (public.owns_group(group_key));

drop policy if exists records_insert on public.records;
create policy records_insert on public.records for insert to authenticated
  with check (student_uid = auth.uid() and public.is_member(group_key));
drop policy if exists records_select on public.records;
create policy records_select on public.records for select to authenticated
  using (student_uid = auth.uid() or public.owns_group(group_key));

drop policy if exists board_select on public.board;
create policy board_select on public.board for select to authenticated
  using (public.owns_group(group_key)
         or (public.is_member(group_key) and exists (select 1 from public.groups g where g.key = group_key and g.board_on)));

-- 선생님이 바꿀 수 있는 칸만 열어 둔다 (주인·키는 못 바꾼다)
revoke update on public.groups from authenticated, anon;
grant  update (name, start_date, week_days, weeks, board_on) on public.groups to authenticated;
-- 로그인하지 않은 요청(anon 역할)은 어떤 표도 직접 못 만진다
revoke all on public.groups, public.members, public.roster, public.records, public.board from anon;
-- 학생은 닉네임만 바꾼다
revoke update on public.members from authenticated;
grant  update (nickname) on public.members to authenticated;
revoke insert, update, delete on public.roster from authenticated;

-- ---------- 함수: 학생 첫 가입 (발급 명단 확인 → 계정 만들기 → 그룹에 넣기) ----------
-- 로그인 전(anon)에 부른다. 학생 아이디는 내부적으로 '{아이디}@students.hanjan.app' 이메일 계정이 된다(실제 메일 없음).
drop function if exists public.join_group(text, text);
create or replace function public.student_email(p_user_id text) returns text
language sql immutable as $$ select lower(trim(p_user_id)) || '@students.hanjan.app' $$;

create or replace function public.activate_student(p_key text, p_user_id text, p_password text, p_nickname text)
returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  r public.roster;
  new_uid uuid := gen_random_uuid();
  em text := public.student_email(p_user_id);
begin
  select * into r from public.roster where user_id = lower(trim(p_user_id)) for update;
  if not found or r.group_key <> upper(trim(p_key)) then raise exception 'NOT_ISSUED'; end if;
  if r.uid is not null then raise exception 'ALREADY_ACTIVATED'; end if;
  if char_length(coalesce(p_password, '')) < 6 then raise exception 'WEAK_PASSWORD'; end if;
  if char_length(trim(coalesce(p_nickname, ''))) not between 1 and 12 then raise exception 'BAD_NICKNAME'; end if;
  if exists (select 1 from auth.users where email = em) then raise exception 'ALREADY_ACTIVATED'; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', new_uid, 'authenticated', 'authenticated', em,
          extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
          '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('role', 'student'),
          now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), new_uid, new_uid::text,
          jsonb_build_object('sub', new_uid::text, 'email', em, 'email_verified', true),
          'email', now(), now(), now());

  update public.roster set uid = new_uid, activated_at = now() where user_id = r.user_id;
  insert into public.members (group_key, uid, nickname) values (r.group_key, new_uid, left(trim(p_nickname), 12));
  return em;
end $$;

-- ---------- 함수: 도전 모드 주간 최고 점수 저장 (더 높을 때만 바꾼다) ----------
create or replace function public.save_best(p_key text, p_week int, p_score int)
returns void
language plpgsql security definer set search_path = public as $$
declare nick text;
begin
  select nickname into nick from members where group_key = p_key and uid = auth.uid();
  if nick is null then raise exception 'NOT_MEMBER'; end if;
  insert into board (group_key, week, uid, nickname, best) values (p_key, p_week, auth.uid(), nick, greatest(0, p_score))
    on conflict (group_key, week, uid) do update
      set best = greatest(board.best, excluded.best), nickname = excluded.nickname, updated_at = now();
end $$;

revoke execute on function public.activate_student(text, text, text, text) from public;
grant  execute on function public.activate_student(text, text, text, text) to anon, authenticated;
revoke execute on function public.save_best(text, int, int) from public, anon;
grant  execute on function public.save_best(text, int, int) to authenticated;
