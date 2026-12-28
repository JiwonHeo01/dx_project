# Supabase 데이터베이스 연결 방법

`js/supabase-config.js`가 `null`이면 게임은 **시연 모드**(이 탭의 메모리에만 저장, 새로고침하면 사라짐)로 돌아갑니다.

## 1. 프로젝트 만들기
1. https://supabase.com/dashboard 에서 **New project**.
2. 이름 `hanjan-clue`, 지역 **Northeast Asia (Seoul)**, DB 비밀번호는 직접 정해 따로 보관합니다(저장소에 넣지 않음).

## 2. 표와 접근 규칙 만들기
- **SQL Editor** → 새 쿼리 → `supabase/schema.sql` 전체를 붙여 넣고 **Run**.
- 표 4개(groups·members·records·board)와 RLS 규칙, 입장·최고 점수 함수가 만들어집니다.

## 3. 로그인 방식 (운영자 발급 방식, 2026-12-28)
- **Authentication → Sign In / Providers**
  - **Allow new users to sign up**: 끄기 — 아무나 가입하지 못하게. 학생 계정은 `activate_student` 함수가 발급 명단을 확인한 뒤에만 만듭니다.
  - **Allow anonymous sign-ins**: 끄기.
  - **Email**: 켜 두기 — 선생님과 학생(내부적으로 `{아이디}@students.hanjan.app`) 로그인에 씁니다.
- **선생님 계정**: Authentication → Users → Add user → Create new user (Auto Confirm 체크).
- **그룹과 학생 아이디 발급**: SQL Editor에서 `groups`, `roster`에 넣습니다. 예시는 `supabase/seed-test.sql`.

## 4. 설정값 붙여 넣기
- **Project Settings → API**(Data API)에서 **Project URL**과 **anon public** 키를 복사해 `js/supabase-config.js`에 넣습니다.
  ```js
  window.SUPABASE_CONFIG = { url: 'https://xxxx.supabase.co', anonKey: 'eyJ...' };
  ```
- **service_role** 키는 절대 넣지 않습니다.

## 5. 확인
1. 학생 화면 → **처음 가입하기** → 그룹 키 + 발급 아이디 + 비밀번호 + 닉네임.
2. 한 잔 완성 → Table Editor의 `records`에 줄이 생기면 성공.
3. 관리자 → 선생님 이메일 로그인 → 학생 아이디 명단(가입 여부)과 기록 확인.

## 주의
- 무료 프로젝트는 **7일 동안 접속이 없으면 일시 정지**됩니다. 시연 전에 대시보드에서 **Restore**를 눌러 다시 켭니다.
