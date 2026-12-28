# 한 잔의 단서 — 음료 추리 게임 프로토타입

음료의 생김새와 맛 설명에 숨은 단서를 찾아 재료·조리 동작·순서를 추리하는 웹 게임입니다. 게임 설계 결정은 [game-design.md](game-design.md), 작업 규칙은 [CLAUDE.md](CLAUDE.md), 결정 과정은 [docs/grip/GRIP_REGISTER.md](docs/grip/GRIP_REGISTER.md)에 있습니다.

## 바로 해 보기 (시연 모드)

설정 없이도 끝까지 플레이할 수 있습니다. 이때는 "시연 모드"로 동작하므로 아래 세 가지에 유의합니다.

- 기록은 열려 있는 탭에만 남고, 새로고침하면 사라집니다.
- 도전 모드는 로그인 없이 체험 계정으로 시작합니다.
- 관리자 화면에서는 예시 학생 기록이 든 그룹(DEMO24)을 볼 수 있습니다.

```powershell
python -m http.server 5173
```

브라우저에서 http://localhost:5173 을 엽니다. 로컬 실행에서는 AI 피드백 대신 규칙 기반 기본 피드백이 나옵니다.

## 파일 구성

| 파일 | 하는 일 |
|---|---|
| `index.html`, `css/style.css` | 화면과 다방 분위기 스타일 |
| `js/data.js` | 문제 풀 25개, 재료 28개, 조리 동작 7개, 정답표 |
| `js/glass3d.js` | 입체 잔 그리기 도구 (문제 그림과 내가 만드는 한 잔이 함께 씀) |
| `js/mix-svg.js` | 내가 만드는 한 잔: 누른 순서대로 붓기·섞기·층을 그림 |
| `js/icons.js` | 작업대 선반의 재료 그림과 조리 도구 아이콘 |
| `manifest.webmanifest` | 태블릿 홈 화면 설치 정보 (이름, 아이콘, 가로 화면, 전체 화면) |
| `sw.js` | 설치 후 인터넷이 잠깐 끊겨도 화면이 열리게 하는 서비스 워커 |
| `images/icons/` | 앱 아이콘 |
| `images/cafe-bg.svg` | 화면 배경 카페 그림 |
| `js/drink-svg.js` | 눌러서 단서를 찾는 음료 그림 |
| `js/judge.js` | 정답표 비교 판정, 도전 모드 점수 |
| `js/app.js` | 모든 화면 흐름 (시작, 입장, 풀기, 결과, 요약, 라이브러리, 관리자) |
| `js/store.js` | Supabase 저장·로그인 (설정이 없으면 시연 모드) |
| `js/ai.js`, `api/feedback.js` | AI "내 생각 피드백" (브라우저 → Vercel 함수 → OpenAI) |
| `supabase/schema.sql` | DB 표와 접근 규칙(RLS) |

## 실제 저장·로그인 켜기 (Supabase)

자세한 순서는 [SUPABASE_SETUP.md](SUPABASE_SETUP.md)에 있습니다. 요약:
1. Supabase에서 프로젝트를 만듭니다.
2. SQL Editor에 `supabase/schema.sql`을 붙여 넣고 실행합니다(표 4개 + 접근 규칙).
3. Authentication에서 **익명 로그인**(학생)과 **이메일 로그인**(선생님)을 켜고, 선생님 계정을 직접 추가합니다.
4. Project URL과 anon 키를 `js/supabase-config.js`의 `window.SUPABASE_CONFIG`에 넣습니다. 공개되어도 되는 값입니다.

## 공개와 AI 피드백 켜기 (Vercel)

1. 이 GitHub 저장소를 Vercel에 연결합니다. 빌드 설정은 필요 없습니다.
2. Vercel 프로젝트 → Settings → Environment Variables에 `OPENAI_API_KEY`를 넣습니다. 모델을 바꾸려면 `OPENAI_MODEL`도 넣습니다.
3. API 키는 코드나 `.env` 파일로 저장소에 올리지 않습니다.

## 태블릿에 앱으로 설치하기

태블릿 가로 화면이 기본인 설치형 웹앱(PWA)입니다. 같은 주소를 일반 웹 브라우저로 열어도 똑같이 동작합니다. 설치는 Vercel에 올린 https 주소에서만 됩니다(로컬은 `localhost`에서만 확인 가능).

- **아이패드 (Safari):** 공유 버튼 → "홈 화면에 추가"
- **갤럭시 탭 등 안드로이드 (Chrome):** 주소창 오른쪽 메뉴 → "앱 설치" 또는 "홈 화면에 추가"

설치하면 주소창 없이 전체 화면으로 열립니다. AI 피드백과 Supabase 기록은 인터넷이 있어야 동작합니다.

## 테스트용 바로 입장 (임시)

테스트 아이디를 만들기 전까지, 시작 화면에서 모드를 누르면 입력·로그인 없이 바로 게임이 시작됩니다.
- 배움 모드: 그룹 `DEMO24`, 닉네임 `테스트`로 들어갑니다.
- 도전 모드: 체험 계정으로 들어갑니다.
- 끄는 법: `js/app.js`의 `const TEST_ENTRY = true;`를 `false`로 바꿉니다. 공개 전에 반드시 끕니다.
- Supabase 설정값을 넣으면(실제 저장 켜짐) 이 스위치와 상관없이 원래 입장 화면이 나옵니다.
