# 결정 기록부 — 음료 추리 게임 제작 전 결정

- 참조 범위: `files/01-project-topic-scope.md`, `files/interview-questionnaire.md`, `files/images/game-example.png`
- 관심 방향: 게임(프로토타입) 설계 — 핵심 루프, 문제 구성, 단서, 재료, 정답 판정, 추론 기록·피드백, 화면, 두 대상 차이, 프로토타입 범위와 도구
- 완료 조건: 아래 토픽 전부 RESOLVED 또는 DROPPED
- 반영 대상: 근거 문서 `game-design.md`(게임 기획서) · 규범 문서 `CLAUDE.md`(이후 작업 규칙)

재료 점검 — 2026-12-22
- [x] R1 목적·성공기준 — files/01-project-topic-scope.md §2·§3
- [x] R2 범위·산출물 — files/01-project-topic-scope.md §5
- [x] R3 대상 — files/01-project-topic-scope.md §4 (초등 4~6학년 / 방탈출·추리 게임 이용자)
- [x] R4 제약 — files/01-project-topic-scope.md §6·§7 (12/29까지, 개인, 회원·결제 없음)
- [x] R5 기결정 — files/images/game-example.png (재료 선택 + 순서 + 근거 단서 연결 화면 시안)

RESOLVED: 19 / DROPPED: 0 / TOTAL: 19
STATUS: ALL_RESOLVED (2026-12-22)
- [x] T1  | CORE  | 프로토타입 형태와 제작 도구 | status:RESOLVED | decision:작동하는 웹페이지 (HTML/JS, 회원가입·결제 없음) — T5로 "서버·저장 없음" 부분 철회, 저장 방식은 T13 | applied:game-design.md §1, CLAUDE.md 제작
- [x] T2  | CORE  | 두 대상을 게임에서 나누는 방식 | status:RESOLVED | decision:시작 시 모드 선택 (배움 모드 / 도전 모드, 문제는 같고 말투·제한 시간·힌트 수만 다름) | applied:game-design.md §2, CLAUDE.md 대상과 모드
- [x] T3  | CORE  | 추리 입력 방식 | status:RESOLVED | decision:재료+순서+근거 연결 (양은 입력하지 않음) — T5에서 "둘다, 순서도 포함, 섞기나 흔들기, 갈기 등등"으로 조리 동작 추가 | applied:game-design.md §3, CLAUDE.md 핵심 행동
- [x] T4  | CORE  | 생김새 단서 제시 방식 | status:RESOLVED | decision:직접 찾아 표시 (그림 부분·맛 문구를 눌러 단서 카드 생성) | applied:game-design.md §4, CLAUDE.md 단서
- [x] T5  | CORE  | 정답 판정과 점수 기준 | status:RESOLVED | decision:초중등 대상 모드는 점수를 안 매기고, 틀리는 부분은 내부적으로만 저장해 관리자만 확인 (그룹 키 입력 → 관리자 대시보드). 일반 대상자 모드는 정답·오답 + 항목별 맞음·틀림+개수 | applied:game-design.md §5, CLAUDE.md 판정과 결과·대상과 모드
- [x] T6  | CORE  | 결과·피드백 화면에 보여 줄 것 | status:RESOLVED | decision:규칙 기반 + AI 피드백 (내 추론 기록 + OpenAI 내 생각 피드백, 정답 레시피 비공개) | applied:game-design.md §8, CLAUDE.md 판정과 결과
- [x] T7  | CORE  | 한 판의 구조 | status:RESOLVED | decision:A안을 바탕으로 하되 5문제로 하자 (쉬움→어려움 고정, 배움 무제한 / 도전 문제당 5분) | applied:game-design.md §10, CLAUDE.md 한 판의 구조
- [x] T8  | MINOR | 첫 문제 세트 | status:RESOLVED | decision:A안이되, 굳이 항상 같을 필요는 없을 것 같아. 랜덤으로 나와도 좋을 것 같아 → 난이도 칸별 무작위 (풀 8개: A안 5 + 초코라떼·자몽에이드·아인슈페너) | applied:game-design.md §10·§11, CLAUDE.md 한 판의 구조
- [x] T9  | MINOR | 재료·조리 동작 목록 구성 | status:RESOLVED | decision:재료는 전체적으로 다 보여주고, 동작도 여러개로 해줘 (재료 약 20개 묶음 표시, 동작 8개) | applied:game-design.md §12, CLAUDE.md 핵심 행동
- [x] T10 | MINOR | 힌트 규칙 | status:RESOLVED | decision:도전은 무제한이나, 힌트는 한 문제당 2개로 한정. 일반모드는 틀린 횟수를 점수에 반영, 학생모드는 그냥 계속 도전. 성적은 관리자의 대쉬보드에만 | applied:game-design.md §13, CLAUDE.md 단서·판정과 결과
- [x] T11 | MINOR | 추론 기록 모아 보기 화면의 범위 | status:RESOLVED | decision:라이브러리처럼 탭 하나 만들어서 메뉴를 모으는 재미 + 메뉴에 들어가면 내 추론과정. 일반모드는 로그인으로 들어가서 데이터베이스에 저장 (Google 로그인, Firebase) | applied:game-design.md §1·§14, CLAUDE.md 제작·라이브러리
- [x] T12 | MINOR | 게임 이름과 비주얼 톤 | status:RESOLVED | decision:한 잔의 단서 / 아늑한 다방느낌, 베이지·연두·초록 베이스 + 우드 가구 느낌, 카페와 탐정 느낌 동시에, 카드는 양피지·메모지 느낌 | applied:game-design.md §15, CLAUDE.md 이름과 비주얼
- [x] T13 | CORE  | 배움 모드 기록 저장 방식 | status:RESOLVED | decision:Firebase 등 클라우드 DB → 2026-12-28 "Supabase로 바꾸기" | applied:game-design.md §6, CLAUDE.md 제작
- [x] T14 | CORE  | 관리자 대시보드에서 볼 것과 학생 식별 방법 | status:RESOLVED | decision:그룹 키+닉네임 (실명·연락처 없음) → 2026-12-28 "운영자가 그룹 키·선생님 아이디·학생 아이디 발급, 학생은 그룹 키+아이디로 가입(비밀번호·닉네임 설정), 이후 아이디+비밀번호 로그인, 닉네임은 개인 설정에서 변경", 관리자는 이메일 로그인 → 학생별·문제별 틀린 항목 + 추론 기록 + 그룹 통계 | applied:game-design.md §7, CLAUDE.md 판정과 결과
- [x] T15 | CORE  | 웹페이지 공개 위치와 AI 피드백 서버 | status:RESOLVED | decision:Vercel (웹페이지 공개 + AI 호출 serverless function, DB는 Firebase → 2026-12-28 Supabase) | applied:game-design.md §9, CLAUDE.md 제작

## 변경 기록
- 2026-12-22 T9 보완 (사용자 요청): 조리 동작에서 "섞지 않고 붓기"를 빼고 7개로 줄임. 층은 붓는 순서와 재료 무게로 정해짐(무거운 것 위에 가벼운 것 → 층, 반대 → 섞임). applied: game-design.md §12, js/data.js, js/mix-svg.js
- 2026-12-23 T1 보완 (사용자 요청): "태블릿 앱으로, 웹과도 호환되지만 태블릿이 기본". 설치형 웹앱(PWA) 선택, 가로 방향 기본. applied: CLAUDE.md 제작, game-design.md §1, manifest.webmanifest, sw.js, css/style.css
- 2026-12-23 T3 변경 (사용자 요청): "단서카드랑 조리과정을 연결하는건 빼줘" → 전부 빼기. 입력은 재료·조리 동작·순서 세 가지. 단서는 찾기만 하고 판정에 넣지 않음. applied: CLAUDE.md 핵심 행동·판정과 결과, game-design.md §3·§5·§6·§13·§14, files/01, js/app.js, js/judge.js, js/ai.js, api/feedback.js
- 2026-12-23 T8 보완 (사용자 요청): "음료는 랜덤으로 다양하게" → 문제 풀 8개에서 16개(쉬움 6·보통 6·어려움 4)로 늘림, 직전 판 음료는 가능하면 다시 내지 않음. 칸 순서·무작위 규칙은 그대로. applied: game-design.md §11·§14, js/data.js, js/app.js
- 2026-12-23 T4 보완 (사용자 요청): "맛설명에 '젓지 않아'이런식으로의 직접적인 설명은 빼줬으면 좋겠어" → 맛 설명에서 조리 동작을 직접 말하는 표현 삭제. applied: CLAUDE.md 단서, game-design.md §11, js/data.js
- 2026-12-23 T8·T9 보완 (사용자 요청): "재미있으려면 좀 다양한 음료가 나와야" → 사용자가 '토핑·씹는 재미, 생과일, 색다른 라떼' 선택. 문제 풀 25개(쉬움 8·보통 11·어려움 6), 재료 28개(10개 추가). applied: game-design.md §11·§12·§14, js/data.js, js/icons.js, js/mix-svg.js, js/drink-svg.js

## 2차 검토 — 플레이 경험 중심 (2026-12-23 시작)

- 계기: 플레이 테스트 의견 "쉬운버전인데 너무 어렵다", "왤케 재미가 없지"
- 범위: 플레이에 닿는 결정만 다시 연다 (사용자 선택: 플레이 경험 중심). 저장·로그인·공개 등 기술 결정은 유지
- 참조: game-design.md, CLAUDE.md, 이 기록부, files/01-project-topic-scope.md, 현재 프로토타입
- 반영 대상: 근거 문서 game-design.md · 규범 문서 CLAUDE.md

RESOLVED: 9 / DROPPED: 1 / TOTAL: 10
STATUS: ALL_RESOLVED (2026-12-24, P10은 4차 검토로 흡수되어 DROPPED). 결정 P2~P6·P9는 프로토타입 코드에 반영 완료 (2026-12-24: js/data.js·judge.js·app.js·css/style.css)
- [x] P1  | CORE  | 이 게임의 핵심 재미를 무엇으로 둘지 | status:RESOLVED | decision:추리 퍼즐 (만들기·이야기·모으기는 돕는 장치) | applied:game-design.md §0, CLAUDE.md 핵심 재미
- [x] P2  | CORE  | 한 문제의 목표와 흐름 (주문·사건 틀 여부) | status:RESOLVED | decision:의뢰 한 줄 + 지금 흐름 (배움=손님 주문, 도전=사건 의뢰 말투) | applied:game-design.md §0-1, CLAUDE.md 한 판의 구조
- [x] P3  | CORE  | 난이도를 낮추고 높이는 방법 | status:RESOLVED | decision:후보 줄이기 + 판정 너그럽게 (쉬움·보통 후보 축소, 장식은 빠져도 정답, 어려움은 전체 목록) — T9 "같은 전체 목록" 변경 | applied:game-design.md §12, CLAUDE.md 핵심 행동
- [x] P4  | CORE  | 재료·조리 도구 목록을 보여 주는 방식 (28개) | status:RESOLVED | decision:비슷한 재료로 헷갈리게 (쉬움 8·보통 14·어려움 전체, 도구 7개는 늘 전부, 장식=레몬 조각·휘핑크림·위에 올리기) | applied:game-design.md §12, CLAUDE.md 핵심 행동
- [x] P5  | CORE  | 단서 찾기 방식 | status:RESOLVED | decision:남은 개수 + 돋보기 반응 (위치는 알려 주지 않음) | applied:game-design.md §4, CLAUDE.md 단서
- [x] P6  | CORE  | 틀렸을 때 알려 주는 정도 | status:RESOLVED | decision:두 잔 나란히 보여 주기 (배움=비교 안내만, 도전=항목별 개수도) | applied:game-design.md §5, CLAUDE.md 라이브러리(틀렸을 때)
- [x] P7  | MINOR | 힌트 규칙 | status:RESOLVED | decision:지금처럼 2개 유지 | applied:game-design.md §13, CLAUDE.md 단서
- [x] P8  | MINOR | 한 판의 길이와 시간 | status:RESOLVED | decision:지금처럼 5문제, 도전 5분 | applied:game-design.md §10, CLAUDE.md 한 판의 구조
- [x] P9  | MINOR | 다시 하고 싶게 만드는 보상 | status:RESOLVED | decision:완성 연출 + 단서 도장 (모든 단서 찾고 완성 시 돋보기 도장) | applied:game-design.md §14, CLAUDE.md 라이브러리
- [x] P10 | MINOR | 두 모드의 차이를 어디까지 둘지 | status:DROPPED | note:4차 검토 M1~M10에서 두 모드 구조를 새로 정해 흡수됨 (2026-12-24) | note:사용자 보류 "일단 이부분은 뒤로 미루자" (2026-12-24) — 그동안 T2 규칙(말투·시간·힌트 수·결과 표시만 다름) 유지

## 3차 검토 — 레벨 제도 (2026-12-24 시작)

- 계기: 사용자 제안 "레벨이 올라갈수록 다룰 수 있는 재료나 조리도구가 다양해지는 식"
- 범위: 레벨 제도와, 그것 때문에 다시 열리는 결정(한 판 구조 T7·T8, 후보 보여 주기 P4). 저장·로그인 등 기술 결정은 유지
- 참조: game-design.md, CLAUDE.md, 이 기록부, 현재 프로토타입 (25문제, 재료 28개, 도구 7개)
- 반영 대상: 근거 문서 game-design.md · 규범 문서 CLAUDE.md

RESOLVED: 5 / DROPPED: 0 / TOTAL: 5
STATUS: ALL_RESOLVED (2026-12-24) — 프로토타입 코드에는 아직 반영 전
- [x] L1 | CORE  | 레벨을 무엇으로 올릴지 (완성한 잔 수 등) | status:RESOLVED | decision:완성한 잔 수 (라이브러리에 모은 서로 다른 음료 수) | applied:game-design.md §0-2, CLAUDE.md 레벨
- [x] L2 | CORE  | 레벨마다 여는 재료·조리 도구 묶음 | status:RESOLVED | decision:4단계 (0·5·10·16잔: 섞기 → 갈기·우리기 → 으깨기·흔들기·거품 내기 → 위에 올리기·토핑) | applied:game-design.md §0-2, CLAUDE.md 레벨
- [x] L3 | CORE  | 한 판의 칸 순서를 레벨과 어떻게 맞출지 (T7·T8 재검토) | status:RESOLVED | decision:"각 음료마다 난이도를 각각 rating" — rating 1~4, 레벨1=r1×5 / 레벨2=r1 3~4 + r2 1~2 / 레벨3=r1 1~2 + r2 2 + r3 1~2 / 레벨4=r2 2 + r3 1~2 + r4 1~2, 낮은 rating부터 출제. 25개 rating은 에이전트 제안(조정 가능). T7·T8 고정 칸 대체 | applied:game-design.md §0-2, CLAUDE.md 한 판의 구조
- [x] L4 | MINOR | 후보 줄이기(P4)와 함께 쓰는 방법 | status:RESOLVED | decision:"rating별로 줄이는게 아니라 레벨 별로" — 레벨 1·2·3·4 = 재료 후보 8·12·16·20개 (열린 재료 안에서, P4 개수 대체) | applied:game-design.md §0-2·§12, CLAUDE.md 핵심 행동
- [x] L5 | MINOR | 새 재료가 열릴 때 보여 주는 방법 | status:RESOLVED | decision:레벨업 화면 + 새 재료 카드 (생김새·맛 특징만, 라이브러리에서 다시 보기) | applied:game-design.md §0-2, CLAUDE.md 레벨
- note: 두 모드에 레벨을 똑같이 둘지는 보류 중인 P10에서 함께 정한다

## 4차 검토 — 정리본 장별 확인 (2026-12-24 시작)

- 계기: 사용자 "각 항목에 대한 내용을 하나하나 확인해봐야할 것 같아. 챕터별로 나랑 이야기하자"
- 1장 답변(사용자): "이 게임의 목표는 '논리적인 사고력 기르기'가 주된 목표야. 원래는 배움모드랑 도전모드의 타겟층이 달랐는데, 타켓층을 합쳤으면 좋겠어. 배움모드에서는 진도를 나가듯, 주에 할당된 내용을 해결해야 한다면, 도전모드에서는 같은 그룹에 있는 친구들과 경쟁하면서 할 수 있으면 좋을 것 같아."
- 반영 대상: 근거 문서 game-design.md · 규범 문서 CLAUDE.md
- 이 묶음이 T2(두 대상), T11·T14(도전 모드 입장), T5(결과 표시), P10(두 모드 차이)를 다시 연다

RESOLVED: 19 / DROPPED: 0 / TOTAL: 19
STATUS: ALL_RESOLVED (2026-12-24) — M6은 임시 결정(사용자 재검토 예정). 코드 반영 전
- [x] M0 | CORE  | 이 게임의 교육 목표 | status:RESOLVED | decision:"논리적인 사고력 기르기"가 주된 목표 | applied:game-design.md §0, CLAUDE.md 핵심 재미
- [x] M1 | CORE  | 하나로 합친 대상(타깃층) | status:RESOLVED | decision:"일단은 A로 하되, 납품대상은 중학생까지" — 주 대상 초등 4~6학년, 도입 범위 중학생까지, 그룹별 난이도 조절 가능 | applied:game-design.md §0, CLAUDE.md 대상과 모드
- [x] M2 | CORE  | 도전 모드 입장 방식 (Google 로그인 유지 여부) | status:RESOLVED | decision:"처음 로그인을 할때 key를 받고, 로그인 후 배움모드를 할지 도전모드를 할지 선택" — 그룹 키+닉네임 한 번 입력 후 모드 선택, Google 로그인 없앰 | applied:game-design.md §0, CLAUDE.md 제작
- [x] M3 | CORE  | 배움 모드: 주별로 할당된 내용을 해결하는 진도 방식 | status:RESOLVED | decision:기본 주차표 + 선생님 조정 (레벨 단계 따른 5주·주당 5잔, 시작일·속도·음료 변경 가능) | applied:game-design.md §0, CLAUDE.md 대상과 모드
- [x] M4 | CORE  | 도전 모드: 같은 그룹 친구들과 경쟁하는 방식 | status:RESOLVED | decision:"제한시간내에 음료를 무제한으로 만들 수 있고, 각 음료를 얼만큼 정확하게 맞췄는지에 대해 점수를 매겨서 점수로 경쟁" (T7·T10 도전 모드 부분 변경) | applied:game-design.md §0, CLAUDE.md 한 판의 구조·판정과 결과
- [x] M7 | CORE  | 도전 모드 제한 시간 길이 | status:RESOLVED | decision:"3분이 낫지 않을까" — 도전 한 번 3분 (그룹별 변경 여부는 M6) | applied:game-design.md §0, CLAUDE.md 한 판의 구조
- [x] M8 | CORE  | 도전 모드 정확도 점수 계산과 제출 방식 | status:RESOLVED | decision:한 번 제출 + 부분 점수 × rating (재료·동작 70 + 순서 30, 배수 1·1.5·2·3, 3분 합계) | applied:game-design.md §0, CLAUDE.md 판정과 결과·라이브러리
- [x] M9 | MINOR | 도전 모드 순위 보여 주기 (범위·초기화·선생님 설정) | status:RESOLVED | decision:주간 최고 점수 순위표 (상위 5명+내 순위, 닉네임만, 매주 초기화, 선생님 켜고 끄기) | applied:game-design.md §0, CLAUDE.md 판정과 결과
- [x] M5 | MINOR | 두 모드가 레벨·라이브러리를 공유할지 (P10 흡수) | status:RESOLVED | decision:"둘이서 공유" + 도전 모드에는 배움 모드 음료 + 도전 전용 레어 음료, 도전에서 모은 음료도 하나의 목록, 이름은 "레시피 수첩" | applied:game-design.md §0, CLAUDE.md 레시피 수첩
- [x] M10 | CORE | 도전 모드 레어 음료 (개수, 나오는 방식, 레벨 계산) | status:RESOLVED | decision:이번 주 레어 음료 (그룹 전원 같은 1개, 약 1/5 확률, 점수 2배, 금테 카드, 레벨 계산 제외, 5개 신규 제작) | applied:game-design.md §0, CLAUDE.md 레시피 수첩
- [x] M6 | CORE  | 그룹별 난이도 조절 방식 (관리자가 무엇을 바꾸는지) | status:RESOLVED | decision:"일단 A로 하고 나중에 다시 정할래" — 기본·심화·도전 3단계, 도전 모드 음료는 그룹 주차 기준, 3분 고정 (임시, 재검토 예정) | applied:game-design.md §0, CLAUDE.md 대상과 모드
- [x] C3 | CORE  | 3장: 도전 모드 3분 안의 결과 화면과 힌트 | status:RESOLVED | decision:"채점결과는 도전이 끝나면 한번에 보여주면 좋을 것 같아. 그리고 마지막에 AI피드백이 나오면 좋을 것 같아. 힌트는 배움 모드에서만 있는걸로 하자" | applied:game-design.md §0, CLAUDE.md 단서·판정과 결과·레시피 수첩
- 장별 확인 진척 (2026-12-25): 1장·2장(M0~M10으로 대체)·3장 확인 완료. STATUS: USER_PAUSED — 다음은 4장(판정 규칙)부터. 4장 질문: 그림으로 순서를 구분할 수 없는 음료만 여러 정답을 허용할지(권장) / 현실에서 되는 순서는 모두 정답 / 고칠 부분. 이어서 5장 결과·점수·보상, 6장 레벨, 7장 재료, 8장 음료 레시피·rating, 9장 남은 과제
- [x] C4 | CORE  | 4장: 판정 규칙 확인 | status:RESOLVED | decision:"1번으로 해줘. 그리고 라떼는 원래 아이스의 경우 얼음-> 우유 -> 에스프레소 순서야. 그리고 위에 올리는 장식(토핑)을 빠트리면 정답이 아니어야지" — 그림 기준 순서 유지, 아이스 라떼 얼음→우유→에스프레소, 장식 생략 허용 폐지(P3·P4 일부 변경), 휘핑크림·위에 올리기 1단계로 이동(L2 조정) | applied:game-design.md §0·§0-2·§12, CLAUDE.md 핵심 행동·판정과 결과·레벨, js/data.js, js/judge.js
- [x] C5 | CORE  | 5장: 결과·점수·보상 확인 | status:RESOLVED | decision:"배움모드의 점수는 없어. 다만 학생이 틀렸던 내용은 선생님 대쉬보드에서 확인이 가능햇으면 좋겠어. … 1. 80점 이상이 된 점수라면 레시피 수첩에 넣어줘. 80점 언더면 그냥 카드의 존재만 … 그림자만 있다가 흐린 그림으로 바뀌는 것 처럼 2. 그룹의 단계를 기준으로 하자 3. 권장으로 해줘" — 카드 3단계(그림자·흐린 그림·선명), 도전 음료는 그룹 주차 단계 기준, AI 피드백은 도전 1회에 한 번 | applied:game-design.md §0, CLAUDE.md 대상과 모드·판정과 결과·레시피 수첩
- [x] M11 | CORE  | 도전 모드 점수 규칙 다시 정하기 | status:RESOLVED | decision:"지금 방식 + 50점 문턱 (권장)" / "최대값을 2배까지만 해줘. 3배는 오바인듯" / "속도 보너스 없음 (권장)" / "80점 유지 (권장)" — 배수 ×1·1.3·1.6·2 | applied:game-design.md §0 M8·M11, CLAUDE.md 판정과 결과
- [x] C6 | CORE  | 6장: 레벨 확인 (개인 레벨과 그룹 주차 단계 충돌) | status:RESOLVED | decision:"이번주차 배움모드를 끝내야 도전 모드가 가능하도록 하면 상관없지 않을까?" + "세 가지 모두 확정 (권장)" — 과제 주차 순서대로, 레벨 0·5·10·15잔, 선생님 음료 변경은 그 주 단계까지 | applied:game-design.md §0·§0-2·M3, CLAUDE.md 대상과 모드·레벨
- [x] C7 | CORE  | 7장: 재료 확인 | status:RESOLVED | decision:"일반 음료도 더 만들기" / "토핑·간식으로 옮기기 (권장)" / "지금 목록 유지 (권장)" — 모든 재료·동작을 일반 음료 2개 이상에 쓰기(개수·레시피는 8장), 휘핑크림 묶음 이동 | applied:game-design.md §0, CLAUDE.md 핵심 행동, js/data.js
- [x] C8 | CORE  | 8장: 음료 레시피·rating 확인 | status:RESOLVED | decision:"8개 그대로 더하기 (권장)" / "5개 그대로 정하기 (권장)" / "rating 2로 올리고 쉬운 음료 2개 추가 (권장)" / "그대로 두기 (권장)" — 일반 35개·레어 5개, 카페라떼·초코라떼 rating 2, 아이스 초코 우유·딸기 에이드 추가 | applied:game-design.md §0·§0-2, CLAUDE.md 한 판의 구조 (음료 10개·레어 5개는 아직 코드에 없음)

장별 확인 진척 (2026-12-25): 1장~8장 확인 완료(C4~C8, M11). STATUS: USER_PAUSED — 다음은 9장(남은 과제)부터. 새 일반 음료 10개·레어 5개, 레벨·도전 3분 경쟁 등은 아직 코드에 없음.
- [x] C9 | CORE  | 9장: 남은 과제 확인 | status:RESOLVED | decision:"일단 그룹 난이도 없애고, 나중에 추가할거면 추가할게" / "아,, 더만들어야하는데, 일단 5주까지만 하자" / "쉬운 것부터 점점 어렵게 (권장)" / "레어는 항상 ×2 (권장)" — M6 없앰, 과정 5주, 도전 rating 오름차순, 레어 ×2 고정, 문구 정리 | applied:game-design.md §0, CLAUDE.md 대상과 모드·한 판의 구조·레시피 수첩·레벨

장별 확인 진척 (2026-12-25): 1장~9장 모두 확인 완료. STATUS: ALL_RESOLVED. 다음 단계는 결정 내용을 게임 코드에 반영하는 일(레벨·rating·새 음료 15개·입장·주차표·도전 3분 경쟁·순위표·레시피 수첩 세 단계·대시보드·DB 규칙).
코드 반영 1단계 (2026-12-25): 레벨(0·5·10·15잔)·rating 표시·레벨별 한 판 구성·레벨별 재료 후보(8·12·16·20)와 열린 도구만 표시·새 일반 음료 10개·레벨업 화면과 새 재료 카드·"레시피 수첩" 이름과 카드 세 단계 완료. 남은 것: 입장·주차표(2단계), 도전 3분 경쟁·점수·순위·레어 5개(3단계), 대시보드·DB 규칙(4단계).

코드 반영 2단계 — 2026-12-25: 정한 내용 전체 반영 + DB 구성
- 입장 하나(그룹 키+닉네임, 익명 로그인) → 모드 고르기. Google 로그인·players 컬렉션 없앰 (M2)
- 주차표 5주(그룹별 기본표, 선생님이 시작일·한 주 길이·주별 음료(그 주 단계까지) 변경), 밀린 주부터, 이번 주 5잔 끝내야 도전 열림 (M3·6장)
- 도전 모드 3분 경쟁: 한 잔 한 번 제출, 힌트 없음, 끝난 뒤 잔별 비교·점수·항목 개수 → 순위표(상위 5+내 순위, 주간 최고, 선생님이 끄고 켬) → AI 피드백 1회 (M4·M7~M9·M11·3장·5장)
- 레어 음료 5개(주마다 1개, 약 5잔에 1잔, ×2, 금테 카드, 레벨 제외) (M10·8장·9장)
- Firestore 구조와 접근 규칙(firestore.rules), 연결 방법(FIREBASE_SETUP.md) → 2026-12-28 Supabase로 교체: supabase/schema.sql, SUPABASE_SETUP.md

- 2026-12-28 사용자 지시: 선생님 대시보드를 게임과 별도 사이트로 분리(dashboard/, Vercel 프로젝트 따로). 대시보드는 단정·고가독성 업무 화면. 게임에서 관리자 입구 제거. applied: CLAUDE.md(판정과 결과, 이름과 비주얼), dashboard/, js/app.js
- 2026-12-28 사용자 지시: 대상에 프랜차이즈 알바생 사전 학습(온보딩)을 더함(학생 대상과 함께). 이에 맞춰 게임 화면을 따뜻하지만 어른스럽고 트렌디한 모던 카페 무드로 변경(전체 기조 유지). 레시피는 브랜드 없는 표준 레시피로 정리 중(standard-recipes.md). applied: CLAUDE.md(이름과 비주얼), css/style.css, index.html. 대상·레시피 결정의 문서 반영은 레시피 확인 뒤 진행
- 2026-12-28 사용자 지시: 모던 카페 화면이 "별로" → 더 따뜻하고 우디한 분위기로 조정(오크·월넛 결, 앰버 조명, 크림 카드). applied: CLAUDE.md(이름과 비주얼), css/style.css(우디 레이어)
- 2026-12-28 | 사용자 레시피 검사 반영 | decision: 12개 메뉴 뺌(레몬 모히토·키위 에이드·고구마 라떼·쉐이큰 복숭아 아이스티(복숭아 아이스티로 합침)·바닐라 밀크티·수박 키위 주스·쉐이큰 민트 레몬에이드·고구마 크림 라떼·쿠키 버블 밀크티·레어 3개), 새 메뉴 8개(따뜻한 아메리카노·카페라떼·바닐라라떼·카페모카·밀크티, 비엔나 커피, 펄 밀크티, 레어 말차 아포가토), 위에 올리기·흔들기·거품 내기·으깨기·키위·찐 고구마 없앰, 요거트 → 요거트 가루, 샷잔 추가, 머그잔·에스프레소 잔·뿔 모양 스무디 | applied: js/data.js, js/judge.js, js/app.js, js/mix-svg.js, js/drink-svg.js, js/glass3d.js, CLAUDE.md | 남은 것: 일반 2개·레어 2개 빈자리, 한 곳에만 쓰이는 재료 5개
- 2026-12-28 | 메뉴 빈자리 채우기·샷잔 밀도 | decision: 시럽·소스 섞은 샷은 우유 위에 부어도 섞임(아이스 바닐라라떼·카페모카 그림을 한 색으로). 비엔나 커피 뺌, 아이스 초코 우유 → 아이스 초코라떼, 초코라떼 → 따뜻한 초코라떼, 새 일반 6개(아이스·따뜻한 카라멜라떼, 따뜻한 말차라떼, 청포도 에이드, 초코 쉐이크, 말차 쉐이크), 새 레어 2개(메론 크림 소다 4주·초코 파르페 5주), 새 재료 카라멜 시럽·청포도청·메론 시럽 → 일반 38 / 레어 5 / 재료 29 | applied: js/data.js, js/mix-svg.js, js/icons.js, CLAUDE.md | 남은 것: 한 곳에만 쓰이는 재료 8개
- 2026-12-28 | 새 음료 레시피 검사 | decision: 카라멜라떼 2종·따뜻한 말차라떼·청포도 에이드·초코/말차 쉐이크·메론 크림 소다·초코 파르페 확인. 복숭아 에이드·망고 요거트 스무디 추가. 민트초코 메뉴 모두 뺌(라떼·쉐이크·레어 쿠키 쉐이크) + 민트 시럽 뺌 → 일반 39 / 레어 4 / 재료 28, 3주 레어 빈자리 | applied: js/data.js, js/store.js, js/mix-svg.js, js/icons.js, CLAUDE.md | 남은 것: 3주 레어 대체, 한 곳에만 쓰이는 재료 5개
- 2026-12-28 | 3주 레어 | decision: 말차 크림 라떼(얼음 → 우유 → 말차 → 생크림, ★3) | applied: js/data.js, CLAUDE.md

## 크루 온보딩 개편 — 2026-12-28 (대상·진행 방식 다시 열기)
- 다시 연 토픽: T2·M1(대상), M3·6장(주차표), L1~L5(레벨·재료 열림), L4(작업대 후보 수), M9(순위표 주기), M10(레어), P2(의뢰 말투), T14(호칭)
- [x] O1 | CORE  | 대상 | status:RESOLVED | decision:"바뀐 타겟층은 프렌차이즈 알바생 온보딩이야" | applied:CLAUDE.md(핵심 재미·대상과 모드), api/feedback.js(AI 말투 대상)
- [x] O2 | CORE  | 과정 구성 | status:RESOLVED | decision:"커피는 2번에 나눠서 가고 나머지 각각은 그대로 1번에 배우면 될것 같아. 그러면 총 6단계" — 기본 커피 → 시럽 커피 → 라떼 → 에이드 → 차·밀크티 → 스무디·쉐이크 | applied:js/data.js(COURSE), CLAUDE.md, game-design.md §16
- [x] O3 | CORE  | 진행 방식 | status:RESOLVED | decision:앞 단계를 끝내면 다음 단계 열림(날짜·주차표 없음), 한 단계 = 그 분야 메뉴 전부(쉬운 것부터) | applied:js/app.js(courseInfo·startLearn·홈 단계 칩), dashboard(과정·설정 탭은 보기 전용)
- [x] O4 | CORE  | 작업대·레벨 | status:RESOLVED | decision:"전체 메뉴가 한번에 열리고" — 늘 재료 28개 전부, 레벨·재료 열림 없앰 | applied:js/data.js(UNLOCK·LEVEL_* 삭제), js/app.js(buildShelf 삭제·레벨업 화면 삭제)
- [x] O5 | CORE  | 도전 모드 | status:RESOLVED | decision:1단계를 끝내면 열림, 끝낸 단계 메뉴 전부에서 출제 | applied:js/app.js(startChallenge)
- [x] O6 | CORE  | 레어 | status:RESOLVED | decision:"레어 레시피는 어차피 도전 모드에서만 나올 거니까" — 다섯 개 중 무작위(안 모은 것 먼저), 약 다섯 잔에 한 잔, ×2 유지 | applied:js/app.js, js/data.js(DEFAULT_RARES 삭제), js/store.js
- [x] O7 | MINOR | 호칭 | status:RESOLVED | decision:선생님 → 매니저, 학생 → 크루, 그룹 키 → 매장 코드 | applied:js/app.js, js/store.js, dashboard/*, CLAUDE.md
- [x] O8 | MINOR | 주문 문구 | status:RESOLVED | decision:44개 모두 실제 매장 주문 말투로(배움), 도전은 어른스러운 사건 의뢰 | applied:js/data.js(REQUESTS·RARE_REQUESTS)
- [x] O9 | MINOR | 순위표 주기 | status:RESOLVED | decision:(기본값) 매장 시작일부터 7일 단위로 매주 초기화 — 따로 묻지 않고 정함, 바꾸려면 다시 연다 | applied:js/app.js(boardWeek), dashboard.js
- [x] O10 | CORE | 기본 기기 | status:RESOLVED | decision:"앱의 전체 비율을 태블릿 말고 웹으로 맞춰줘 / 게임할때 스크롤을 안내리고 싶어" (2026-12-29 사용자 지시) → 1600×880 기준으로 창에 맞춰 확대·축소, 게임 화면 스크롤 없음 | applied:CLAUDE.md, index.html, css/style.css, js/app.js
STATUS: ALL_RESOLVED (O1~O10). DB 열 이름(group_key, week 등)은 바꾸지 않았다. supabase/dummy-teacher1.sql은 옛 음료 이름이 남아 있다.
