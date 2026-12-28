/* 「한 잔의 단서」 문제·재료·동작 데이터
 * 규칙 출처: game-design.md §11(문제 풀) §12(재료·동작 목록) / CLAUDE.md
 * - 재료와 동작은 모든 문제에서 같은 전체 목록을 보여 준다 (T9)
 * - 정답표: 재료·동작(k), 순서(r: 같은 r끼리는 순서 무관, null이면 언제 넣어도 됨), 관련 단서(clues: 판정에는 안 쓰고 힌트·AI 피드백에만 씀) (T5)
 */
window.GAME_DATA = (function () {
  const INGREDIENT_GROUPS = [
    { name: '기본 음료', items: [
      { id: 'espresso', name: '에스프레소' },
      { id: 'blacktea', name: '홍차' },
      { id: 'milk', name: '우유' },
      { id: 'water', name: '물' },
      { id: 'soda', name: '탄산수' },
      { id: 'matcha', name: '말차' },
    ] },
    { name: '청·시럽', items: [
      { id: 'lemon_syrup', name: '레몬청' },
      { id: 'strawberry_syrup', name: '딸기청' },
      { id: 'grapefruit_syrup', name: '자몽청' },
      { id: 'peach_syrup', name: '복숭아 시럽' },
      { id: 'vanilla_syrup', name: '바닐라 시럽' },
      { id: 'choco', name: '초코 소스' },
      { id: 'honey', name: '꿀' },
      { id: 'brown_sugar', name: '흑당 시럽' },
      { id: 'mint_syrup', name: '민트 시럽' },
    ] },
    { name: '과일·채소·유제품', items: [
      { id: 'mango', name: '냉동 망고' },
      { id: 'banana', name: '바나나' },
      { id: 'watermelon', name: '수박' },
      { id: 'kiwi', name: '키위' },
      { id: 'sweet_potato', name: '찐 고구마' },
      { id: 'yogurt', name: '요거트' },
      { id: 'cream', name: '생크림' },
    ] },
    { name: '기타', items: [
      { id: 'ice', name: '얼음' },
      { id: 'lemon_slice', name: '레몬 조각' },
    ] },
    { name: '토핑·간식', items: [
      { id: 'whipped', name: '휘핑크림' },  // 4차 검토 7장: '기타'에서 옮김
      { id: 'tapioca', name: '타피오카 펄' },
      { id: 'cookie', name: '초코 쿠키' },
      { id: 'icecream', name: '바닐라 아이스크림' },
    ] },
  ];

  const ACTIONS = [
    { id: 'stir', name: '섞기' },
    { id: 'shake', name: '흔들기' },
    { id: 'blend', name: '갈기' },
    { id: 'whip', name: '거품 내기' },
    { id: 'steep', name: '우리기' },
    { id: 'muddle', name: '으깨기' },
    { id: 'top', name: '위에 올리기' },
  ];

  const ITEMS = {};
  INGREDIENT_GROUPS.forEach(g => g.items.forEach(i => { ITEMS[i.id] = { ...i, type: 'ing' }; }));
  ACTIONS.forEach(a => { ITEMS[a.id] = { ...a, type: 'act' }; });

  const DIFF_LABEL = { easy: '쉬움', normal: '보통', hard: '어려움' };
  // 한 판의 칸 순서 (T7·T8)
  const SLOTS = ['easy', 'easy', 'normal', 'normal', 'hard'];

  const PROBLEMS = [
    {
      id: 'lemonade', name: '레몬에이드', difficulty: 'easy',
      taste: ['한 모금 마시면 ', { t: '톡 쏘는 기포가 혀를 간질여요', c: 't_fizz' }, '. ',
        { t: '새콤달콤한 레몬 맛', c: 't_lemon' }, '이 ', { t: '첫 모금부터 끝까지 똑같이', c: 't_even' }, ' 느껴져요.'],
      clues: {
        l_yellow: '위아래 모두 같은 연노란색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        l_slice: '동그란 레몬 조각이 맨 위에 떠 있다',
        t_fizz: '톡 쏘는 기포',
        t_lemon: '새콤달콤한 레몬 맛',
        t_even: '처음부터 끝까지 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#f2e07a', clue: 'l_yellow' }], bubbles: 'l_bubble', ice: 'l_ice', slice: 'l_slice' },
      answer: [
        { k: 'lemon_syrup', r: 1, clues: ['t_lemon', 'l_yellow'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_yellow', 't_even'] },
        { k: 'lemon_slice', r: 4, clues: ['l_slice'] },
      ],
      hint2: '기포는 어떤 재료에서 생길까요? 색과 맛이 위아래 똑같으려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'strawberry_latte', name: '딸기라떼', difficulty: 'easy',
      taste: [{ t: '달콤한 딸기 과육이 씹히고', c: 't_berry' }, ', ', { t: '고소한 우유 맛', c: 't_milk' }, '이 이어져요. ',
        { t: '위쪽은 고소하고, 바닥 쪽은 진한 딸기 맛이에요', c: 't_diff' }, '.'],
      clues: {
        l_red: '아래는 빨간 층, 작은 알갱이가 보인다',
        l_white: '위는 하얀 층이다',
        l_line: '두 층의 경계가 또렷하다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_berry: '씹히는 딸기 과육',
        t_milk: '고소한 우유 맛',
        t_diff: '위는 고소하고 바닥 쪽은 진한 딸기 맛',
      },
      svg: { layers: [{ h: 0.32, color: '#d8404f', clue: 'l_red', pulp: true }, { h: 0.48, color: '#f7f1e6', clue: 'l_white' }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['l_red', 't_berry'] },
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['l_white', 't_milk', 'l_line', 't_diff'] },
      ],
      hint2: '빨간 층이 아래에 있다는 건 무엇을 먼저 넣었다는 뜻일까요? 무거운 것을 먼저 넣고 가벼운 것을 나중에 부으면 층이 생겨요.',
    },
    {
      id: 'choco_latte', name: '초코라떼', difficulty: 'easy',
      taste: [{ t: '진한 초콜릿 맛', c: 't_choco' }, '과 ', { t: '고소하고 부드러운 우유 맛', c: 't_soft' }, '이 ',
        { t: '한 모금마다 똑같이', c: 't_same' }, ' 어우러지고, ', { t: '위에는 달콤한 크림이 사르르 녹아요', c: 't_cream' }, '.'],
      clues: {
        l_brown: '위아래 고르게 초콜릿색이다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_choco: '진한 초콜릿 맛',
        t_soft: '고소하고 부드러운 우유 맛',
        t_same: '한 모금마다 같은 맛',
        t_cream: '위에서 녹는 달콤한 크림',
      },
      svg: { layers: [{ h: 0.72, color: '#7b4b2a', clue: 'l_brown' }], dome: 'l_whip', steam: 'l_steam' },
      answer: [
        { k: 'choco', r: 1, clues: ['t_choco', 'l_brown'] },
        { k: 'milk', r: 2, clues: ['t_soft', 'l_brown', 'l_steam'] },
        { k: 'stir', r: 3, clues: ['l_brown', 't_same'] },
        { k: 'whipped', r: 4, clues: ['l_whip', 't_cream'] },
        { k: 'top', r: 5, clues: ['l_whip', 't_cream'] },
      ],
      hint2: '맨 위의 하얀 것은 무엇일까요? 그리고 그건 어떤 동작으로 그 자리에 갔을까요?',
    },
    {
      id: 'vanilla_latte', name: '아이스 바닐라라떼', difficulty: 'normal',
      taste: [{ t: '처음엔 쌉싸름한 커피 맛', c: 't_bitter_first' }, '이 나다가, ', { t: '은은한 바닐라 향', c: 't_vanilla' }, '이 퍼지고 ',
        { t: '끝으로 갈수록 달콤하고 부드러워요', c: 't_sweet_end' }, '.'],
      clues: {
        l_white: '아래는 하얀 층이다',
        l_brown_top: '위는 갈색 층이다',
        l_line: '갈색이 하얀 층 위로 살짝 번져 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_bitter_first: '처음엔 쌉싸름한 커피 맛',
        t_vanilla: '은은한 바닐라 향',
        t_sweet_end: '끝으로 갈수록 달고 부드러움',
      },
      svg: { layers: [{ h: 0.5, color: '#f3ece0', clue: 'l_white' }, { h: 0.24, color: '#7a4a2a', clue: 'l_brown_top' }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'vanilla_syrup', r: 1, clues: ['t_vanilla', 't_sweet_end'] },
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['l_white', 't_sweet_end'] },
        { k: 'espresso', r: 3, clues: ['l_brown_top', 't_bitter_first', 'l_line'] },
      ],
      hint2: '그림에 보이지 않는 재료도 있어요. 맛 설명에서만 알 수 있는 재료는 무엇일까요? 커피가 위에 떠 있으려면 무엇을 먼저 부어야 할까요?',
    },
    {
      id: 'mango_smoothie', name: '망고 스무디', difficulty: 'normal',
      taste: [{ t: '진하고 달콤한 망고 맛', c: 't_mango' }, '에 ', { t: '살짝 새콤한 맛', c: 't_sour' }, '이 섞여 있어요. ',
        { t: '살얼음처럼 시원하고 부드럽게 넘어가요', c: 't_cold' }, '.'],
      clues: {
        l_thick: '불투명하고 걸쭉한 주황색이다',
        l_smooth: '윗면이 매끈하고 얼음 조각이 보이지 않는다',
        t_mango: '진하고 달콤한 망고 맛',
        t_sour: '살짝 새콤한 맛',
        t_cold: '살얼음처럼 시원하고 부드러움',
      },
      svg: { layers: [{ h: 0.84, color: '#f4a43a', clue: 'l_thick', thick: true }], surface: 'l_smooth' },
      answer: [
        { k: 'mango', r: 1, clues: ['l_thick', 't_mango'] },
        { k: 'yogurt', r: 1, clues: ['t_sour', 'l_thick'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_smooth'] },
        { k: 'blend', r: 2, clues: ['l_smooth', 'l_thick', 't_cold'] },
      ],
      hint2: '시원한데 얼음 조각이 안 보여요. 얼음은 어디로 갔을까요? 새콤한 맛은 우유일까요, 다른 재료일까요?',
    },
    {
      id: 'grapefruit_ade', name: '자몽에이드', difficulty: 'normal',
      taste: [{ t: '쌉싸름하면서 새콤한 과일 맛', c: 't_bitter' }, '에 ', { t: '톡 쏘는 청량감', c: 't_fizz' }, '이 더해져요. ',
        { t: '바닥 쪽으로 갈수록 훨씬 달아져요', c: 't_stir' }, '.'],
      clues: {
        l_red: '아래는 붉은 층, 과육 알갱이가 보인다',
        l_clear: '위는 거의 투명한 층이다',
        l_bubble: '투명한 기포가 올라온다',
        l_line: '붉은 층과 투명한 층이 나뉘어 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_bitter: '쌉싸름하고 새콤한 과일 맛',
        t_fizz: '톡 쏘는 청량감',
        t_stir: '바닥 쪽으로 갈수록 훨씬 달다',
      },
      svg: { layers: [{ h: 0.3, color: '#e0574c', clue: 'l_red', pulp: true }, { h: 0.5, color: '#eef2e8', clue: 'l_clear' }], boundary: 'l_line', bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'grapefruit_syrup', r: 1, clues: ['l_red', 't_bitter'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 'l_clear', 't_fizz', 'l_line', 't_stir'] },
      ],
      hint2: '빨간 청은 딸기청 말고도 있어요. "쌉싸름한" 맛이 나는 과일은 무엇일까요?',
    },
    {
      id: 'shaken_peach_tea', name: '쉐이큰 복숭아 아이스티', difficulty: 'hard',
      taste: [{ t: '첫 모금이 가볍고 폭신해요', c: 't_fluffy' }, '. 이어서 ', { t: '은은한 홍차 향', c: 't_tea' }, '과 ',
        { t: '달콤한 복숭아 맛', c: 't_peach' }, '이 느껴지고, ', { t: '아주 차가워요', c: 't_cold' }, '.'],
      clues: {
        l_cloudy: '탁한 호박색이고 속이 비치지 않는다',
        l_foam: '위에 고운 거품층이 두껍게 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_fluffy: '가볍고 폭신한 첫 모금',
        t_tea: '은은한 홍차 향',
        t_peach: '달콤한 복숭아 맛',
        t_cold: '아주 차가움',
      },
      svg: { layers: [{ h: 0.62, color: '#d39448', clue: 'l_cloudy', cloudy: true }], foam: 'l_foam', ice: 'l_ice' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_cloudy'] },
        { k: 'steep', r: 2, clues: ['t_tea'] },
        { k: 'peach_syrup', r: 3, clues: ['t_peach'] },
        { k: 'ice', r: 3, clues: ['l_ice', 't_cold'] },
        { k: 'shake', r: 4, clues: ['l_foam', 'l_cloudy', 't_fluffy'] },
      ],
      hint2: '거품은 크림 없이도 생길 수 있어요. 섞기, 흔들기, 거품 내기 중 무엇일까요? 차는 어떻게 만들까요?',
    },
    {
      id: 'einspanner', name: '아인슈페너', difficulty: 'hard',
      taste: [{ t: '휘핑크림보다 쫀득하고 묵직한 크림', c: 't_cream' }, ' 아래로 ', { t: '쌉싸름한 커피', c: 't_bitter' }, '가 흘러나와요. 커피는 진하지만 ',
        { t: '아메리카노처럼 깔끔해요', c: 't_clean' }, '.'],
      clues: {
        l_dark: '아래는 검고 진한 층이다',
        l_cream: '두툼한 하얀 크림층이 위에 얹혀 있다',
        l_line: '크림과 커피가 섞이지 않고 또렷이 나뉜다',
        l_ice: '투명한 얼음 조각이 보인다',
        t_cream: '휘핑크림보다 쫀득하고 묵직한 크림',
        t_bitter: '쌉싸름한 커피',
        t_clean: '아메리카노처럼 깔끔함',
      },
      svg: { layers: [{ h: 0.55, color: '#2c1b12', clue: 'l_dark' }, { h: 0.22, color: '#fbf6ea', clue: 'l_cream', thick: true }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'water', r: 1, clues: ['t_clean', 'l_dark'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'espresso', r: 2, clues: ['l_dark', 't_bitter'] },
        { k: 'cream', r: 3, clues: ['l_cream', 't_cream'] },
        { k: 'whip', r: 4, clues: ['t_cream', 'l_cream'] },
        { k: 'top', r: 5, clues: ['l_cream', 'l_line'] },
      ],
      hint2: '휘핑크림을 그대로 쓴 걸까요, 생크림을 직접 거품 낸 걸까요? 아메리카노는 무엇과 무엇으로 만들까요?',
    },

    /* ---------- 2026-12-23 추가 (사용자 요청: 더 다양한 음료) ---------- */
    {
      id: 'americano', name: '아이스 아메리카노', difficulty: 'easy',
      taste: [{ t: '쌉싸름한 커피 맛', c: 't_bitter' }, '이 나지만 ', { t: '물처럼 가볍고 깔끔해요', c: 't_clean' }, '. ',
        { t: '단맛은 전혀 없어요', c: 't_nosweet' }, '.'],
      clues: {
        l_dark: '위아래 고르게 진한 갈색이고, 빛에 비추면 속이 살짝 비친다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_bitter: '쌉싸름한 커피 맛',
        t_clean: '물처럼 가볍고 깔끔함',
        t_nosweet: '단맛이 전혀 없음',
      },
      svg: { layers: [{ h: 0.7, color: '#6a4838', clue: 'l_dark' }], ice: 'l_ice' },
      answer: [
        { k: 'espresso', r: 1, clues: ['t_bitter', 'l_dark'] },
        { k: 'water', r: 1, clues: ['t_clean', 'l_dark'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '커피 맛이 나는데 물처럼 가벼워요. 진한 커피에 무엇을 더하면 이렇게 될까요?',
    },
    {
      id: 'cafe_latte', name: '아이스 카페라떼', difficulty: 'easy',
      taste: [{ t: '첫 모금은 쌉싸름한 커피 맛', c: 't_bitter_first' }, '이 나고, ', { t: '아래로 갈수록 고소한 우유 맛', c: 't_milk_below' }, '이 나요. ',
        { t: '달지는 않아요', c: 't_nosweet' }, '.'],
      clues: {
        l_white: '아래는 하얀 층이다',
        l_brown_top: '위는 갈색 층이다',
        l_line: '갈색이 하얀 층 위로 살짝 번져 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_bitter_first: '첫 모금은 쌉싸름한 커피 맛',
        t_milk_below: '아래로 갈수록 고소한 우유 맛',
        t_nosweet: '달지 않음',
      },
      svg: { layers: [{ h: 0.52, color: '#f3ece0', clue: 'l_white' }, { h: 0.24, color: '#6e4630', clue: 'l_brown_top' }], boundary: 'l_line', ice: 'l_ice' },
      // 아이스 라떼는 얼음 → 우유 → 에스프레소 (2026-12-25 사용자 지적)
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['l_white', 't_milk_below'] },
        { k: 'espresso', r: 3, clues: ['l_brown_top', 't_bitter_first', 'l_line'] },
      ],
      hint2: '갈색이 위에, 하얀색이 아래에 있어요. 어떤 순서로 부으면 이렇게 될까요?',
    },
    {
      id: 'honey_lemon_tea', name: '허니 레몬티', difficulty: 'easy',
      taste: [{ t: '따뜻하고', c: 't_warm' }, ' ', { t: '새콤한 레몬 맛', c: 't_lemon' }, '에 ',
        { t: '꿀처럼 진하고 부드러운 단맛', c: 't_honey' }, '이 더해져요. ', { t: '첫 모금부터 끝까지 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_gold: '맑은 금빛이고 위아래 색이 같다',
        l_slice: '동그란 레몬 조각이 맨 위에 떠 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_warm: '따뜻함',
        t_lemon: '새콤한 레몬 맛',
        t_honey: '꿀처럼 진하고 부드러운 단맛',
        t_same: '처음부터 끝까지 같은 맛',
      },
      svg: { layers: [{ h: 0.7, color: '#ead68c', clue: 'l_gold' }], slice: 'l_slice', steam: 'l_steam' },
      answer: [
        { k: 'lemon_syrup', r: 1, clues: ['t_lemon', 'l_gold'] },
        { k: 'honey', r: 1, clues: ['t_honey'] },
        { k: 'water', r: 2, clues: ['l_steam', 't_warm', 'l_gold'] },
        { k: 'stir', r: 3, clues: ['t_same', 'l_gold'] },
        { k: 'lemon_slice', r: 4, clues: ['l_slice'] },
      ],
      hint2: '단맛이 두 가지예요. 레몬청 말고 "진하고 부드러운" 단맛은 무엇일까요? 가벼운 물을 무거운 청 위에 부으면 저절로 섞일까요?',
    },
    {
      id: 'cafe_mocha', name: '아이스 카페모카', difficulty: 'normal',
      taste: [{ t: '달콤한 초콜릿 맛', c: 't_choco' }, '과 ', { t: '쌉싸름한 커피 맛', c: 't_bitter' }, '이 함께 나요. ',
        { t: '우유 덕분에 부드럽고', c: 't_milk' }, ', ', { t: '한 모금마다 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_mocha: '위아래 고르게 진한 밀크초콜릿색이다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_choco: '달콤한 초콜릿 맛',
        t_bitter: '쌉싸름한 커피 맛',
        t_milk: '우유처럼 부드러움',
        t_same: '한 모금마다 같은 맛',
      },
      svg: { layers: [{ h: 0.78, color: '#7a5541', clue: 'l_mocha' }], ice: 'l_ice' },
      answer: [
        { k: 'choco', r: 1, clues: ['t_choco', 'l_mocha'] },
        { k: 'espresso', r: 1, clues: ['t_bitter', 'l_mocha'] },
        { k: 'milk', r: 1, clues: ['t_milk', 'l_mocha'] },
        { k: 'stir', r: 2, clues: ['t_same', 'l_mocha'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '맛이 세 가지예요: 단맛, 쓴맛, 부드러움. 각각 어떤 재료에서 왔을까요? 무거운 초코 소스는 그냥 두면 어디에 있을까요?',
    },
    {
      id: 'strawberry_smoothie', name: '딸기 요거트 스무디', difficulty: 'normal',
      taste: [{ t: '달콤한 딸기 맛', c: 't_berry' }, '과 ', { t: '새콤하고 진한 맛', c: 't_sour' }, '이 어우러져요. ',
        { t: '얼음처럼 차가운데 부드럽게 넘어가요', c: 't_cold' }, '.'],
      clues: {
        l_pink: '불투명하고 걸쭉한 분홍색이다',
        l_smooth: '윗면이 매끈하고 얼음 조각이 보이지 않는다',
        t_berry: '달콤한 딸기 맛',
        t_sour: '새콤하고 진한 맛',
        t_cold: '얼음처럼 차갑고 부드러움',
      },
      svg: { layers: [{ h: 0.84, color: '#e6939c', clue: 'l_pink', thick: true }], surface: 'l_smooth', surfaceColor: '#f4b3bd', surfaceLine: '#d9707f' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['t_berry', 'l_pink'] },
        { k: 'yogurt', r: 1, clues: ['t_sour', 'l_pink'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_smooth'] },
        { k: 'blend', r: 2, clues: ['l_smooth', 'l_pink', 't_cold'] },
      ],
      hint2: '분홍색은 빨간 재료와 하얀 재료가 합쳐진 색이에요. 새콤하고 진한 하얀 재료는 무엇일까요? 얼음은 어디로 사라졌을까요?',
    },
    {
      id: 'milk_tea', name: '아이스 밀크티', difficulty: 'normal',
      taste: [{ t: '진한 홍차 향', c: 't_tea' }, '이 먼저 느껴지고, ', { t: '고소한 우유 맛', c: 't_milk' }, '이 부드럽게 감싸요. ',
        { t: '어느 모금이나 맛이 고르게 같아요', c: 't_same' }, '.'],
      clues: {
        l_milky: '탁한 우유빛 갈색이고 위아래 색이 같다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_tea: '진한 홍차 향',
        t_milk: '고소한 우유 맛',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#c6a383', clue: 'l_milky', cloudy: true }], ice: 'l_ice' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_milky'] },
        { k: 'steep', r: 2, clues: ['t_tea'] },
        { k: 'milk', r: 3, clues: ['t_milk', 'l_milky', 't_same'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '홍차 향이 "진하다"면 찻잎을 어떻게 했을까요? 우유를 차 위에 부을 때와 차를 우유 위에 부을 때는 어떻게 다를까요?',
    },
    {
      id: 'lemon_mojito', name: '레몬 모히토 에이드', difficulty: 'hard',
      taste: [{ t: '레몬 껍질의 상큼하고 쌉쌀한 향', c: 't_peel' }, '이 확 퍼지고, ', { t: '꿀처럼 부드러운 단맛', c: 't_honey' }, '이 남아요. ',
        { t: '톡 쏘는 기포', c: 't_fizz' }, '가 시원해요.'],
      clues: {
        l_pale: '아주 연한 노란빛으로 거의 투명하다',
        l_bits: '잘게 부서진 레몬 조각이 음료 속에 퍼져 있다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_peel: '레몬 껍질의 상큼 쌉쌀한 향',
        t_honey: '꿀처럼 부드러운 단맛',
        t_fizz: '톡 쏘는 기포',
      },
      svg: { layers: [{ h: 0.76, color: '#e6dcb2', clue: 'l_pale', pulp: true, pulpColor: '#c9ad25' }], bubbles: 'l_bubble', ice: 'l_ice', pulpClue: 'l_bits' },
      answer: [
        { k: 'lemon_slice', r: 1, core: true, clues: ['l_bits', 't_peel'] },
        { k: 'honey', r: 1, clues: ['t_honey', 'l_pale'] },
        { k: 'muddle', r: 2, clues: ['l_bits', 't_peel'] },
        { k: 'ice', r: 3, clues: ['l_ice'] },
        { k: 'soda', r: 3, clues: ['l_bubble', 't_fizz', 'l_pale'] },
        { k: 'stir', r: 4, clues: ['l_pale', 'l_bits'] },
      ],
      hint2: '레몬청이 아니라 "껍질 향"이 나요. 레몬 조각을 어떻게 하면 껍질 향이 퍼질까요? 얼음을 넣은 뒤에도 그 동작을 할 수 있을까요?',
    },
    {
      id: 'grapefruit_honey_tea', name: '자몽 허니 블랙티', difficulty: 'hard',
      taste: [{ t: '은은한 홍차 향', c: 't_tea' }, ' 위로 ', { t: '쌉싸름하고 새콤한 과일 맛', c: 't_fruit' }, '이 나요. ',
        { t: '끝맛은 꿀처럼 부드럽게 달아요', c: 't_honey' }, '.'],
      clues: {
        l_amber: '맑은 붉은 호박색이고 위아래 색이 같다',
        l_pulp: '작은 과육 알갱이가 떠다닌다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_tea: '은은한 홍차 향',
        t_fruit: '쌉싸름하고 새콤한 과일 맛',
        t_honey: '꿀처럼 부드러운 끝맛',
      },
      svg: { layers: [{ h: 0.76, color: '#c2643a', clue: 'l_amber', pulp: true, pulpColor: '#7d1f14' }], ice: 'l_ice', pulpClue: 'l_pulp' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_amber'] },
        { k: 'steep', r: 2, clues: ['t_tea', 'l_amber'] },
        { k: 'grapefruit_syrup', r: 3, clues: ['t_fruit', 'l_pulp', 'l_amber'] },
        { k: 'honey', r: 3, clues: ['t_honey'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '그림에는 안 보이고 맛에서만 알 수 있는 재료가 있어요. 쌉싸름한 과일은 무엇일까요? 차는 언제 우려야 할까요?',
    },

    /* ---------- 2026-12-23 3차 추가 (사용자 선택: 토핑·씹는 재미, 생과일, 색다른 라떼) ---------- */
    {
      id: 'banana_smoothie', name: '바나나 스무디', difficulty: 'easy',
      taste: [{ t: '달콤하고 부드러운 바나나 맛', c: 't_banana' }, '에 ', { t: '고소한 우유 맛', c: 't_milk' }, '이 어우러져요. ',
        { t: '살얼음처럼 시원하고 걸쭉해요', c: 't_cold' }, '.'],
      clues: {
        l_yellow: '불투명하고 걸쭉한 연노란색이다',
        l_smooth: '윗면이 매끈하고 얼음 조각이 보이지 않는다',
        t_banana: '달콤하고 부드러운 바나나 맛',
        t_milk: '고소한 우유 맛',
        t_cold: '살얼음처럼 시원하고 걸쭉함',
      },
      svg: { layers: [{ h: 0.84, color: '#f3e3a6', clue: 'l_yellow', thick: true }], surface: 'l_smooth', surfaceColor: '#f7ecc0', surfaceLine: '#d9bb4a' },
      answer: [
        { k: 'banana', r: 1, clues: ['t_banana', 'l_yellow'] },
        { k: 'milk', r: 1, clues: ['t_milk', 'l_yellow'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_smooth'] },
        { k: 'blend', r: 2, clues: ['l_smooth', 'l_yellow', 't_cold'] },
      ],
      hint2: '연노란색은 노란 과일과 하얀 재료가 합쳐진 색이에요. 시원한데 얼음 조각이 없다면 얼음은 어디로 갔을까요?',
    },
    {
      id: 'watermelon_juice', name: '수박 주스', difficulty: 'easy',
      taste: [{ t: '달콤하고 시원한 수박 맛', c: 't_melon' }, '이 가득해요. ', { t: '물처럼 가볍게 술술 넘어가고', c: 't_light' }, ', ',
        { t: '이가 시릴 만큼 차가워요', c: 't_cold' }, '.'],
      clues: {
        l_red: '맑고 밝은 빨간색이다',
        l_froth: '맨 위에 분홍빛 거품이 얇게 덮여 있다',
        t_melon: '달콤하고 시원한 수박 맛',
        t_light: '물처럼 가볍게 넘어감',
        t_cold: '이가 시릴 만큼 차가움',
      },
      svg: { layers: [{ h: 0.72, color: '#ea6474', clue: 'l_red' }], foam: 'l_froth', foamColor: '#f6b3bb' },
      answer: [
        { k: 'watermelon', r: 1, clues: ['t_melon', 'l_red'] },
        { k: 'ice', r: 1, clues: ['t_cold'] },
        { k: 'blend', r: 2, clues: ['l_froth', 't_light', 'l_red'] },
      ],
      hint2: '아주 차가운데 얼음 조각이 안 보여요. 과일과 얼음을 함께 어떻게 했을까요? 위의 분홍 거품은 언제 생길까요?',
    },
    {
      id: 'bubble_tea', name: '흑당 버블티', difficulty: 'normal',
      taste: [{ t: '쫀득쫀득 씹히는 알갱이', c: 't_chewy' }, '가 빨대로 올라와요. ', { t: '진하고 깊은 흑설탕 단맛', c: 't_deep' }, '과 ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 함께 나요.'],
      clues: {
        l_bottom: '바닥에 진한 갈색 시럽이 고여 있다',
        l_white: '음료 대부분은 하얀 우유색이다',
        l_tiger: '잔 벽을 따라 갈색 줄무늬가 흘러내린다',
        l_pearls: '바닥에 까맣고 동그란 알갱이가 가득하다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_chewy: '쫀득쫀득 씹히는 알갱이',
        t_deep: '진하고 깊은 흑설탕 단맛',
        t_milk: '고소한 우유 맛',
      },
      svg: { layers: [{ h: 0.1, color: '#5a3015', clue: 'l_bottom' }, { h: 0.62, color: '#f3ebdb', clue: 'l_white' }], tiger: 'l_tiger', pearls: 'l_pearls', ice: 'l_ice' },
      answer: [
        { k: 'brown_sugar', r: 1, clues: ['t_deep', 'l_bottom', 'l_tiger'] },
        { k: 'tapioca', r: 1, clues: ['t_chewy', 'l_pearls'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_white', 'l_tiger'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '줄무늬가 하얀 층에 남아 있으려면, 무거운 갈색 시럽과 우유 중 무엇을 먼저 넣어야 할까요? 그리고 젓는 게 좋을까요?',
    },
    {
      id: 'affogato', name: '아포가토', difficulty: 'normal',
      taste: [{ t: '차갑고 달콤한 바닐라 맛', c: 't_vanilla' }, '과 ', { t: '진하고 쌉싸름한 커피 맛', c: 't_bitter' }, '이 한 숟가락에 같이 와요. ',
        { t: '둘이 닿은 곳은 사르르 녹아 있어요', c: 't_melt' }, '.'],
      clues: {
        l_scoop: '동그란 하얀 덩어리가 잔에 담겨 있다',
        l_drizzle: '하얀 덩어리 위로 갈색 물줄기 자국이 흘러내려 있다',
        l_pool: '바닥에 진한 갈색 액체가 조금 고여 있다',
        t_vanilla: '차갑고 달콤한 바닐라 맛',
        t_bitter: '진하고 쌉싸름한 커피 맛',
        t_melt: '둘이 닿은 곳이 녹아 있음',
      },
      svg: { layers: [{ h: 0.13, color: '#5a3220', clue: 'l_pool' }], scoop: 'l_scoop', drizzle: 'l_drizzle', drizzleColor: '#5a3220' },
      answer: [
        { k: 'icecream', r: 1, clues: ['t_vanilla', 'l_scoop'] },
        { k: 'espresso', r: 2, clues: ['t_bitter', 'l_pool', 'l_drizzle', 't_melt'] },
      ],
      hint2: '갈색 자국이 하얀 덩어리의 "위"에 있어요. 둘 중 무엇을 먼저 잔에 담았을까요?',
    },
    {
      id: 'kiwi_ade', name: '키위 에이드', difficulty: 'normal',
      taste: [{ t: '새콤달콤한 키위 맛', c: 't_kiwi' }, '에 ', { t: '작은 씨가 톡톡 씹혀요', c: 't_seed' }, '. ',
        { t: '톡 쏘는 청량감', c: 't_fizz' }, '이 시원해요.'],
      clues: {
        l_green: '아래는 초록 층이고 까만 씨가 콕콕 박혀 있다',
        l_clear: '위는 거의 투명한 층이다',
        l_line: '초록 층과 투명한 층이 나뉘어 있다',
        l_bubble: '투명한 기포가 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_kiwi: '새콤달콤한 키위 맛',
        t_seed: '작은 씨가 톡톡 씹힘',
        t_fizz: '톡 쏘는 청량감',
      },
      svg: { layers: [{ h: 0.22, color: '#8cbf3f', clue: 'l_green', pulp: true, pulpColor: '#1f1a12' }, { h: 0.52, color: '#e3f2ee', clue: 'l_clear' }], boundary: 'l_line', bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'kiwi', r: 1, clues: ['t_kiwi', 'l_green', 't_seed'] },
        { k: 'muddle', r: 2, clues: ['l_green', 't_seed'] },
        { k: 'ice', r: 3, clues: ['l_ice'] },
        { k: 'soda', r: 3, clues: ['l_bubble', 'l_clear', 't_fizz', 'l_line'] },
      ],
      hint2: '통째로 넣은 과일이 어떻게 하면 씨가 보이는 초록 층이 될까요? 얼음을 넣은 다음에도 그 동작을 할 수 있을까요?',
    },
    {
      id: 'matcha_latte', name: '아이스 말차라떼', difficulty: 'normal',
      taste: [{ t: '처음엔 쌉싸름한 풀 향', c: 't_grass' }, '이 진하게 나다가, ', { t: '고소한 우유 맛', c: 't_milk' }, '이 이어지고 ',
        { t: '끝으로 갈수록 부드러워요', c: 't_soft' }, '.'],
      clues: {
        l_white: '아래는 하얀 층이다',
        l_green_top: '위는 진한 초록 층이다',
        l_line: '초록이 하얀 층 위로 살짝 번져 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_grass: '처음엔 쌉싸름한 풀 향',
        t_milk: '고소한 우유 맛',
        t_soft: '끝으로 갈수록 부드러움',
      },
      svg: { layers: [{ h: 0.52, color: '#f3ece0', clue: 'l_white' }, { h: 0.2, color: '#6f9a3a', clue: 'l_green_top' }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['l_white', 't_milk', 't_soft'] },
        { k: 'matcha', r: 3, clues: ['l_green_top', 't_grass', 'l_line'] },
      ],
      hint2: '초록색이 위에 떠 있어요. 가벼운 것은 무거운 것보다 먼저 부어야 할까요, 나중에 부어야 할까요?',
    },
    {
      id: 'sweet_potato_latte', name: '고구마 라떼', difficulty: 'normal',
      taste: [{ t: '달콤하고 포근한 고구마 맛', c: 't_potato' }, '과 ', { t: '고소한 우유 맛', c: 't_milk' }, '이 나요. ',
        { t: '알갱이 없이 걸쭉하게 넘어가요', c: 't_thick' }, '.'],
      clues: {
        l_beige: '불투명하고 걸쭉한 노르스름한 베이지색이다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_potato: '달콤하고 포근한 고구마 맛',
        t_milk: '고소한 우유 맛',
        t_thick: '알갱이 없이 걸쭉함',
      },
      svg: { layers: [{ h: 0.78, color: '#ecd3a0', clue: 'l_beige', thick: true }], steam: 'l_steam' },
      answer: [
        { k: 'sweet_potato', r: 1, clues: ['t_potato', 'l_beige'] },
        { k: 'milk', r: 1, clues: ['t_milk', 'l_beige', 'l_steam'] },
        { k: 'blend', r: 2, clues: ['t_thick', 'l_beige'] },
      ],
      hint2: '고구마 덩어리가 하나도 안 씹혀요. 덩어리를 어떻게 하면 걸쭉한 음료가 될까요?',
    },
    {
      id: 'cookie_shake', name: '쿠키 앤 크림 쉐이크', difficulty: 'hard',
      taste: [{ t: '바삭하고 달콤한 초코 쿠키 맛', c: 't_cookie' }, '이 ', { t: '차갑고 진한 바닐라 맛', c: 't_vanilla' }, ' 속에 콕콕 박혀 있어요. ',
        { t: '아주 걸쭉하고 부드러워요', c: 't_thick' }, '. ', { t: '맨 위는 가볍고 달콤해요', c: 't_cream' }, '.'],
      clues: {
        l_speckle: '회색빛 하얀 바탕에 까만 부스러기가 콕콕 박혀 있다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        t_cookie: '바삭하고 달콤한 초코 쿠키 맛',
        t_vanilla: '차갑고 진한 바닐라 맛',
        t_thick: '아주 걸쭉하고 부드러움',
        t_cream: '맨 위는 가볍고 달콤함',
      },
      svg: { layers: [{ h: 0.66, color: '#ebe1d0', clue: 'l_speckle', thick: true, pulp: true, pulpColor: '#2a1d18' }], dome: 'l_whip' },
      answer: [
        { k: 'icecream', r: 1, clues: ['t_vanilla', 't_thick', 'l_speckle'] },
        { k: 'milk', r: 1, clues: ['l_speckle', 't_thick'] },
        { k: 'cookie', r: 1, clues: ['t_cookie', 'l_speckle'] },
        { k: 'blend', r: 2, clues: ['l_speckle', 't_thick'] },
        { k: 'whipped', r: 3, clues: ['l_whip', 't_cream'] },
        { k: 'top', r: 4, clues: ['l_whip'] },
      ],
      hint2: '차갑고 진한 바닐라 맛은 우유만으로 날까요? 까만 부스러기가 음료 전체에 고루 퍼지려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'mint_choco_latte', name: '아이스 민트초코 라떼', difficulty: 'hard',
      taste: [{ t: '입안이 화해지는 민트 향', c: 't_mint' }, '과 ', { t: '부드러운 우유 맛', c: 't_milk' }, '이 ',
        { t: '한 모금마다 똑같이', c: 't_same' }, ' 나요. ', { t: '크림을 떠먹으면 달콤한 초콜릿 맛', c: 't_choco' }, '이 나요.'],
      clues: {
        l_mint: '위아래 고르게 연한 민트색이다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        l_drizzle: '크림 위에 갈색 소스가 줄무늬로 뿌려져 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_mint: '입안이 화해지는 민트 향',
        t_milk: '부드러운 우유 맛',
        t_same: '한 모금마다 같은 맛',
        t_choco: '크림에서 나는 초콜릿 맛',
      },
      svg: { layers: [{ h: 0.66, color: '#bde1ca', clue: 'l_mint' }], ice: 'l_ice', dome: 'l_whip', domeDrizzle: 'l_drizzle', drizzleColor: '#5b321c' },
      answer: [
        { k: 'mint_syrup', r: 1, clues: ['t_mint', 'l_mint'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_mint'] },
        { k: 'stir', r: 3, clues: ['t_same', 'l_mint'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'whipped', r: 4, clues: ['l_whip'] },
        { k: 'top', r: 5, clues: ['l_whip'] },
        { k: 'choco', r: 6, clues: ['l_drizzle', 't_choco'] },
      ],
      hint2: '초콜릿 맛은 음료가 아니라 크림에서 나요. 초코 소스는 크림보다 먼저 넣었을까요, 나중에 뿌렸을까요?',
    },
    // ---- 4차 검토 8장(2026-12-25)에서 더한 일반 음료 10개 ----
    {
      id: 'iced_choco_milk', name: '아이스 초코 우유', difficulty: 'easy',
      taste: [{ t: '달콤한 초코 맛', c: 't_choco' }, '과 ', { t: '고소한 우유 맛', c: 't_milk' }, '이 나요. ',
        { t: '처음부터 끝까지 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_brown: '위아래 고르게 연한 초코색이다',
        l_plain: '맨 위가 매끈하고 아무것도 올라가 있지 않다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_choco: '달콤한 초코 맛',
        t_milk: '고소한 우유 맛',
        t_same: '처음부터 끝까지 같은 맛',
      },
      svg: { layers: [{ h: 0.78, color: '#a9785a', clue: 'l_brown' }], surface: 'l_plain', surfaceColor: '#b3856a', surfaceLine: '#946349', ice: 'l_ice' },
      answer: [
        { k: 'choco', r: 1, clues: ['t_choco', 'l_brown'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_brown'] },
        { k: 'stir', r: 3, clues: ['l_brown', 't_same'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '진한 갈색 소스와 하얀 재료가 위아래 똑같은 연한 갈색이 되려면 어떻게 해야 할까요? 맨 위에는 무엇이 있나요?',
    },
    {
      id: 'strawberry_ade', name: '딸기 에이드', difficulty: 'easy',
      taste: [{ t: '톡 쏘는 기포가 혀를 간질여요', c: 't_fizz' }, '. ', { t: '새콤달콤한 딸기 맛', c: 't_berry' }, '이 ',
        { t: '어느 모금이나 똑같아요', c: 't_even' }, '.'],
      clues: {
        l_pink: '위아래 모두 같은 맑은 분홍색이고 딸기 알갱이가 떠 있다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_fizz: '톡 쏘는 기포',
        t_berry: '새콤달콤한 딸기 맛',
        t_even: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#f08a9c', clue: 'l_pink', pulp: true, pulpColor: '#b8243d' }], bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['t_berry', 'l_pink'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_pink', 't_even'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '기포는 어떤 재료에서 생길까요? 분홍색이 아래에만 가라앉지 않고 위아래 고르려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'peach_iced_tea', name: '복숭아 아이스티', difficulty: 'normal',
      taste: [{ t: '은은한 홍차 향', c: 't_tea' }, '과 ', { t: '달콤한 복숭아 맛', c: 't_peach' }, '이 나요. ',
        { t: '맑고 깔끔하게 넘어가요', c: 't_clear' }, '.'],
      clues: {
        l_amber: '맑은 호박색이고 속이 훤히 비친다',
        l_flat: '맨 위가 거품 없이 잔잔하다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_tea: '은은한 홍차 향',
        t_peach: '달콤한 복숭아 맛',
        t_clear: '맑고 깔끔함',
      },
      svg: { layers: [{ h: 0.78, color: '#e0a04c', clue: 'l_amber' }], surface: 'l_flat', surfaceColor: '#e8ad5e', surfaceLine: '#c98530', ice: 'l_ice' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_amber'] },
        { k: 'steep', r: 2, clues: ['t_tea', 'l_amber'] },
        { k: 'peach_syrup', r: 3, clues: ['t_peach'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '맑은 호박색 차는 찻잎으로 어떻게 만들까요? 거품이 없다는 건 무엇을 하지 않았다는 뜻일까요?',
    },
    {
      id: 'vanilla_milk_tea', name: '바닐라 밀크티', difficulty: 'normal',
      taste: [{ t: '진한 홍차 향', c: 't_tea' }, ' 사이로 ', { t: '달콤한 바닐라 향', c: 't_vanilla' }, '이 퍼지고, ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 감싸요. ', { t: '어느 모금이나 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_milky: '탁한 우유빛 갈색이고 위아래 색이 같다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_tea: '진한 홍차 향',
        t_vanilla: '달콤한 바닐라 향',
        t_milk: '고소한 우유 맛',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#cfae8c', clue: 'l_milky', cloudy: true }], ice: 'l_ice' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_milky'] },
        { k: 'steep', r: 2, clues: ['t_tea'] },
        { k: 'vanilla_syrup', r: 3, clues: ['t_vanilla'] },
        { k: 'milk', r: 3, clues: ['t_milk', 'l_milky', 't_same'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '보통 밀크티와 무엇이 다를까요? 달콤한 향은 어떤 재료에서 날까요?',
    },
    {
      id: 'mango_banana_smoothie', name: '망고 바나나 스무디', difficulty: 'normal',
      taste: [{ t: '진한 망고 맛', c: 't_mango' }, '에 ', { t: '부드러운 바나나 향', c: 't_banana' }, '과 ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 어우러져요. ', { t: '얼음 알갱이 없이 걸쭉한데 아주 차가워요', c: 't_cold' }, '.'],
      clues: {
        l_yellow: '불투명하고 걸쭉한 진한 노란색이다',
        l_noice: '얼음 조각은 보이지 않는다',
        t_mango: '진한 망고 맛',
        t_banana: '부드러운 바나나 향',
        t_milk: '고소한 우유 맛',
        t_cold: '얼음 알갱이 없이 걸쭉하고 아주 차가움',
      },
      svg: { layers: [{ h: 0.8, color: '#f2bf3e', clue: 'l_yellow', thick: true }], surface: 'l_noice', surfaceColor: '#f5c853', surfaceLine: '#dca22a' },
      answer: [
        { k: 'mango', r: 1, clues: ['t_mango', 't_cold', 'l_yellow'] },
        { k: 'banana', r: 1, clues: ['t_banana', 'l_yellow'] },
        { k: 'milk', r: 1, clues: ['t_milk'] },
        { k: 'blend', r: 2, clues: ['l_yellow', 't_cold'] },
      ],
      hint2: '얼음이 안 보이는데 아주 차가워요. 얼린 재료가 있을까요? 과일 덩어리 없이 걸쭉하려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'watermelon_kiwi_juice', name: '수박 키위 주스', difficulty: 'normal',
      taste: [{ t: '시원하고 달콤한 수박 맛', c: 't_melon' }, '에 ', { t: '새콤한 키위 맛', c: 't_kiwi' }, '이 섞여 있어요. ',
        { t: '작은 씨앗이 톡톡 씹혀요', c: 't_seed' }, '. ', { t: '끝에 은은한 꽃 향 단맛이 남아요', c: 't_honey' }, '.'],
      clues: {
        l_coral: '불투명한 연한 다홍색이다',
        l_seeds: '까만 작은 씨앗이 콕콕 박혀 있다',
        t_melon: '시원하고 달콤한 수박 맛',
        t_kiwi: '새콤한 키위 맛',
        t_seed: '톡톡 씹히는 작은 씨앗',
        t_honey: '끝에 남는 은은한 꽃 향 단맛',
      },
      svg: { layers: [{ h: 0.8, color: '#ea8a68', clue: 'l_coral', thick: true, pulp: true, pulpColor: '#1d1712' }], pulpClue: 'l_seeds' },
      answer: [
        { k: 'watermelon', r: 1, clues: ['t_melon', 'l_coral'] },
        { k: 'kiwi', r: 1, clues: ['t_kiwi', 't_seed', 'l_seeds'] },
        { k: 'honey', r: 1, clues: ['t_honey'] },
        { k: 'blend', r: 2, clues: ['l_coral', 'l_seeds'] },
      ],
      hint2: '과일 맛이 두 가지예요. 작은 까만 씨앗은 어느 과일에서 왔을까요? 끝에 남는 단맛은요?',
    },
    {
      id: 'brown_sugar_matcha', name: '흑당 말차 라떼', difficulty: 'hard',
      taste: [{ t: '처음엔 쌉싸름한 풀 향', c: 't_grass' }, ', 가운데는 ', { t: '고소한 우유 맛', c: 't_milk' }, ', ',
        { t: '바닥으로 갈수록 진하고 깊은 흑설탕 단맛', c: 't_deep' }, '이 나요.'],
      clues: {
        l_bottom: '바닥에 진한 갈색 시럽이 고여 있다',
        l_line: '갈색과 하얀 층의 경계가 또렷하다',
        l_white: '가운데는 하얀 우유색이다',
        l_green: '맨 위는 초록색 층이다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_grass: '처음엔 쌉싸름한 풀 향',
        t_milk: '가운데는 고소한 우유 맛',
        t_deep: '바닥으로 갈수록 진한 흑설탕 단맛',
      },
      svg: { layers: [{ h: 0.12, color: '#5a3015', clue: 'l_bottom' }, { h: 0.42, color: '#f3ece0', clue: 'l_white' }, { h: 0.2, color: '#6f9a3a', clue: 'l_green' }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'brown_sugar', r: 1, clues: ['l_bottom', 't_deep', 'l_line'] },
        { k: 'ice', r: 2, clues: ['l_ice'] },
        { k: 'milk', r: 3, clues: ['l_white', 't_milk'] },
        { k: 'matcha', r: 4, clues: ['l_green', 't_grass'] },
      ],
      hint2: '세 가지 색이 섞이지 않고 층층이 있어요. 가장 무거운 것부터 차례로 쌓으려면 무엇을 먼저 넣었을까요?',
    },
    {
      id: 'shaken_mint_lemonade', name: '쉐이큰 민트 레몬에이드', difficulty: 'hard',
      taste: [{ t: '첫 모금이 가볍고 폭신해요', c: 't_fluffy' }, '. ', { t: '화한 민트 향', c: 't_mint' }, '과 ',
        { t: '새콤한 레몬 맛', c: 't_lemon' }, ' 뒤로 ', { t: '톡 쏘는 기포', c: 't_fizz' }, '가 따라와요.'],
      clues: {
        l_mint: '연한 연둣빛이고 탁하다',
        l_foam: '위에 고운 거품층이 있다',
        l_bubble: '거품 아래로 투명한 기포가 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        l_slice: '동그란 레몬 조각이 맨 위에 올라가 있다',
        t_fluffy: '가볍고 폭신한 첫 모금',
        t_mint: '화한 민트 향',
        t_lemon: '새콤한 레몬 맛',
        t_fizz: '톡 쏘는 기포',
      },
      svg: { layers: [{ h: 0.6, color: '#cde5a0', clue: 'l_mint', cloudy: true }], foam: 'l_foam', foamColor: '#eef6d6', bubbles: 'l_bubble', ice: 'l_ice', slice: 'l_slice' },
      answer: [
        { k: 'lemon_syrup', r: 1, clues: ['t_lemon', 'l_mint'] },
        { k: 'mint_syrup', r: 1, clues: ['t_mint', 'l_mint'] },
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'shake', r: 2, clues: ['l_foam', 't_fluffy', 'l_mint'] },
        { k: 'soda', r: 3, clues: ['l_bubble', 't_fizz'] },
        { k: 'lemon_slice', r: 4, clues: ['l_slice'] },
      ],
      hint2: '거품은 크림 없이도 생길 수 있어요. 기포가 살아 있으려면 기포 나는 재료는 거품을 만들기 전에 넣었을까요, 뒤에 넣었을까요?',
    },
    {
      id: 'sweet_potato_cream', name: '고구마 크림 라떼', difficulty: 'hard',
      taste: [{ t: '달콤하고 포근한 고구마 맛', c: 't_potato' }, '이 ', { t: '알갱이 없이 걸쭉하게', c: 't_thick' }, ' 넘어가요. ',
        { t: '맨 위는 쫀득하고 묵직한 크림', c: 't_cream' }, '이에요.'],
      clues: {
        l_beige: '아래는 불투명하고 걸쭉한 노르스름한 베이지색이다',
        l_cream: '두툼한 하얀 크림층이 위에 얹혀 있다',
        l_line: '크림과 아래층이 섞이지 않고 또렷이 나뉜다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_potato: '달콤하고 포근한 고구마 맛',
        t_thick: '알갱이 없이 걸쭉함',
        t_cream: '쫀득하고 묵직한 크림',
      },
      svg: { layers: [{ h: 0.56, color: '#ecd3a0', clue: 'l_beige', thick: true }, { h: 0.2, color: '#fbf6ea', clue: 'l_cream', thick: true }], boundary: 'l_line', steam: 'l_steam' },
      answer: [
        { k: 'sweet_potato', r: 1, clues: ['t_potato', 'l_beige'] },
        { k: 'milk', r: 1, clues: ['l_beige', 'l_steam'] },
        { k: 'blend', r: 2, clues: ['t_thick', 'l_beige'] },
        { k: 'cream', r: 3, clues: ['l_cream', 't_cream'] },
        { k: 'whip', r: 4, clues: ['t_cream', 'l_cream'] },
        { k: 'top', r: 5, clues: ['l_cream', 'l_line'] },
      ],
      hint2: '위의 크림은 휘핑크림처럼 가벼운가요, 쫀득하고 묵직한가요? 고구마는 어떻게 해야 걸쭉한 음료가 될까요?',
    },
    {
      id: 'cookie_bubble_tea', name: '쿠키 버블 밀크티', difficulty: 'hard',
      taste: [{ t: '쫀득쫀득 씹히는 알갱이', c: 't_chewy' }, '가 빨대로 올라와요. ', { t: '진한 홍차 향', c: 't_tea' }, '과 ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 나고, ', { t: '첫 모금에 바삭하고 달콤한 초코 쿠키 맛', c: 't_cookie' }, '이 나요.'],
      clues: {
        l_pearls: '바닥에 까맣고 동그란 알갱이가 가득하다',
        l_milky: '우유빛 갈색이고 위아래 색이 같다',
        l_crumbs: '맨 위에 까만 쿠키 부스러기가 소복이 덮여 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_chewy: '쫀득쫀득 씹히는 알갱이',
        t_tea: '진한 홍차 향',
        t_milk: '고소한 우유 맛',
        t_cookie: '첫 모금에 바삭한 초코 쿠키 맛',
      },
      svg: { layers: [{ h: 0.74, color: '#c6a383', clue: 'l_milky', cloudy: true }], pearls: 'l_pearls', ice: 'l_ice', surface: 'l_crumbs', surfaceColor: '#3a2a22', surfaceLine: '#1f1410' },
      answer: [
        { k: 'tapioca', r: 1, clues: ['l_pearls', 't_chewy'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'blacktea', r: 2, clues: ['t_tea', 'l_milky'] },
        { k: 'steep', r: 3, clues: ['t_tea'] },
        { k: 'milk', r: 4, clues: ['t_milk', 'l_milky'] },
        { k: 'cookie', r: 5, clues: ['l_crumbs', 't_cookie'] },
        { k: 'top', r: 6, clues: ['l_crumbs'] },
      ],
      hint2: '알갱이는 바닥에, 부스러기는 맨 위에 있어요. 무엇을 가장 먼저, 무엇을 가장 나중에 넣었을까요? 차 향이 진하려면 찻잎을 어떻게 했을까요?',
    },
  ];

  // 문제마다 시작하는 의뢰 한 줄 (2차 검토 P2). 정답 재료·동작은 적지 않는다.
  // lw·l: 배움 모드 손님과 주문, cw·c: 도전 모드 의뢰인과 의뢰
  const REQUESTS = {
    lemonade: { lw: '민지', l: '운동장에서 실컷 뛰고 왔어요! 사진 속 이 음료랑 똑같이 만들어 주세요.', cw: '해변 카페 사장', c: '여름마다 줄을 세우던 대표 음료의 레시피 노트가 사라졌습니다. 똑같이 재현해 주십시오.' },
    strawberry_latte: { lw: '서윤', l: '생일 파티에서 마셨던 음료예요. 사진이랑 똑같이 만들어 줄 수 있어요?', cw: '디저트 가게 점장', c: '봄 한정 메뉴를 만들던 직원과 연락이 끊겼습니다. 남은 것은 사진 한 장뿐입니다.' },
    choco_latte: { lw: '하준', l: '눈싸움하고 왔더니 손이 꽁꽁 얼었어요. 이 사진 속 음료 주세요!', cw: '산장 주인', c: '겨울밤 손님들이 찾던 음료입니다. 만들던 바리스타가 떠났습니다.' },
    vanilla_latte: { lw: '지우', l: '엄마가 제일 좋아하는 음료래요. 사진 보고 똑같이 만들어 주세요.', cw: '회사원', c: '매일 아침 마시던 음료의 가게가 문을 닫았습니다. 같은 맛을 찾아 주십시오.' },
    mango_smoothie: { lw: '도윤', l: '여행 가서 마셨던 음료예요. 다시 마시고 싶어요!', cw: '여행 작가', c: '남쪽 섬에서 마신 한 잔입니다. 남은 기록은 사진 한 장뿐입니다.' },
    grapefruit_ade: { lw: '예린', l: '언니가 카페에서 사진을 찍어 왔어요. 저도 마셔 보고 싶어요.', cw: '음료 평론가', c: '기사에 실을 음료인데, 가게가 레시피를 끝내 밝히지 않습니다.' },
    shaken_peach_tea: { lw: '시우', l: '할머니 댁 근처 카페에서 마신 거예요. 똑같이 만들어 주세요!', cw: '호텔 라운지 매니저', c: '전임 바텐더의 대표 음료입니다. 재현하지 못하면 메뉴에서 빠집니다.' },
    einspanner: { lw: '수아', l: '아빠가 여행 사진을 보여 줬는데, 이 음료가 궁금하대요.', cw: '오래된 다방 주인의 손녀', c: '할아버지가 남긴 사진 속 음료입니다. 레시피는 남지 않았습니다.' },
    americano: { lw: '사서 선생님', l: '책을 오래 읽을 때 꼭 마시는 음료예요. 사진이랑 똑같이 부탁해요.', cw: '야간 경비원', c: '밤새 깨어 있게 해 주던 한 잔입니다. 늘 가던 가게가 사라졌습니다.' },
    cafe_latte: { lw: '보안관 아저씨', l: '아침마다 마시는 음료예요. 사진이랑 똑같이 부탁해요.', cw: '출판사 편집자', c: '마감 날마다 마시던 음료의 맛을 되찾아 주십시오.' },
    honey_lemon_tea: { lw: '은우', l: '감기 기운이 있어서 목이 칼칼해요. 사진 속 이 음료 주세요.', cw: '합창단 지휘자', c: '공연 전 단원들이 마시던 음료입니다. 만들던 단원이 이사를 갔습니다.' },
    cafe_mocha: { lw: '소율', l: '삼촌이 좋아하는 음료래요. 사진 보고 만들어 주세요.', cw: '탐정 사무소 조수', c: '소장님이 사건을 풀 때마다 마시던 음료입니다. 오늘 밤 꼭 필요합니다.' },
    strawberry_smoothie: { lw: '하윤', l: '체육 시간 끝나고 마시고 싶었던 음료예요!', cw: '체육관 관장', c: '회원들이 운동 뒤에 찾던 음료입니다. 만들던 트레이너가 그만뒀습니다.' },
    milk_tea: { lw: '유나', l: '동화책 속 티타임에 나온 음료랑 닮았대요. 사진처럼 만들어 주세요.', cw: '찻집 단골손님', c: '단골 찻집이 문을 닫았습니다. 그 맛을 잊을 수가 없습니다.' },
    lemon_mojito: { lw: '준서', l: '바닷가 캠핑장에서 본 음료예요. 엄청 시원해 보였어요!', cw: '여름 축제 운영자', c: '작년 축제에서 가장 잘 팔린 음료입니다. 올해도 똑같이 내야 합니다.' },
    grapefruit_honey_tea: { lw: '채원', l: '이모가 카페에 가면 꼭 이것만 마신대요.', cw: '라디오 진행자', c: '청취자 사연 속 음료입니다. 방송에서 재현해 보이려 합니다.' },
    banana_smoothie: { lw: '지호', l: '아침을 못 먹고 왔어요. 사진 속 이거 마시고 싶어요!', cw: '새벽 시장 상인', c: '새벽 장 손님들이 찾던 음료입니다. 만들던 가게가 멀리 옮겨 갔습니다.' },
    watermelon_juice: { lw: '다은', l: '한여름에 시골 할머니 댁에서 마신 거예요!', cw: '해수욕장 관리인', c: '작년 여름 날마다 매진되던 음료입니다. 사진만 남았습니다.' },
    bubble_tea: { lw: '민준', l: '친구들이 다 이 사진을 올렸어요. 저도 마셔 보고 싶어요!', cw: '인기 블로거', c: '구독자들이 정체를 묻는 음료입니다. 레시피를 밝혀 주십시오.' },
    affogato: { lw: '서아', l: '엄마 아빠 결혼기념일에 디저트로 드리고 싶어요.', cw: '레스토랑 셰프', c: '코스 마지막에 나가던 디저트입니다. 담당 셰프가 떠났습니다.' },
    kiwi_ade: { lw: '로운', l: '색이 너무 예뻐서 사진을 찍었어요. 똑같이 만들어 주세요.', cw: '카페 창업 준비생', c: '경쟁 가게의 인기 메뉴입니다. 무엇으로 만들었는지 알아내 주십시오.' },
    matcha_latte: { lw: '하린', l: '여행 사진에 있던 음료예요. 어떤 맛인지 궁금해요.', cw: '다도 선생님', c: '제자가 보내온 사진 속 음료입니다. 어떻게 만들었는지 밝혀 주십시오.' },
    sweet_potato_latte: { lw: '이안', l: '가을 소풍 때 마신 거랑 비슷해 보여요. 만들어 주세요!', cw: '가을 축제 운영자', c: '축제 날 따뜻하게 팔리던 음료입니다. 레시피 카드가 비에 젖어 지워졌습니다.' },
    cookie_shake: { lw: '예준', l: '시험 끝난 날 친구들이랑 마시기로 했어요!', cw: '분식점 사장', c: '단종된 인기 메뉴를 다시 내 달라는 요청이 쏟아집니다.' },
    mint_choco_latte: { lw: '아린', l: '좋아하는 사람만 좋아한다는 음료래요. 저는 좋아해요! 사진이랑 똑같이요.', cw: '비밀 동호회 회장', c: '회원만 아는 음료입니다. 사진을 보고 정체를 밝혀 주십시오.' },
    iced_choco_milk: { lw: '태오', l: '학교 끝나고 목이 말라요! 사진 속 이 음료 주세요.', cw: '놀이터 앞 문방구 주인', c: '아이들이 매일 찾던 한 잔입니다. 만들던 아르바이트생이 그만뒀습니다.' },
    strawberry_ade: { lw: '나연', l: '자전거 타고 왔더니 땀이 뻘뻘! 사진이랑 똑같이 만들어 주세요.', cw: '운동장 매점 주인', c: '체육대회 날 동났던 분홍빛 음료입니다. 레시피 쪽지가 사라졌습니다.' },
    peach_iced_tea: { lw: '할머니 손님', l: '도서관에서 책 읽다가 마시던 음료예요. 사진처럼 부탁해요.', cw: '도서관 사서', c: '창가 자리 손님들이 늘 시키던 음료입니다. 카페가 문을 닫았습니다.' },
    vanilla_milk_tea: { lw: '건우', l: '학원 가기 전에 꼭 마시는 음료예요. 사진이랑 똑같이요!', cw: '학원 원장', c: '학생들이 쉬는 시간마다 찾던 음료입니다. 같은 맛을 내야 합니다.' },
    mango_banana_smoothie: { lw: '지안', l: '축구 끝나고 배고프고 목말라요. 이 사진 속 음료 주세요!', cw: '축구 클럽 코치', c: '선수들이 경기 뒤에 마시던 음료입니다. 만들던 매니저가 떠났습니다.' },
    watermelon_kiwi_juice: { lw: '이모 손님', l: '바닷가에서 마신 음료예요. 사진처럼 만들어 줄래요?', cw: '바닷가 노점 주인', c: '여름 한 철 가장 잘 팔린 음료입니다. 레시피를 아는 사람이 없습니다.' },
    brown_sugar_matcha: { lw: '미술 선생님', l: '색이 예뻐서 사진을 찍어 뒀어요. 똑같이 만들어 줄 수 있나요?', cw: '미술관 카페 점장', c: '전시마다 사진이 올라오던 음료입니다. 담당 바리스타가 휴가를 떠났습니다.' },
    shaken_mint_lemonade: { lw: '등산객 아저씨', l: '산 위 매점에서 마셨던 음료예요. 사진이랑 똑같이 부탁해요.', cw: '산장 매점 주인', c: '등산객들이 정상에서 찾던 음료입니다. 비법을 아는 직원이 내려갔습니다.' },
    sweet_potato_cream: { lw: '아빠 손님', l: '추운 날 퇴근길에 마시던 음료예요. 사진처럼 만들어 주세요.', cw: '겨울 포장마차 주인', c: '눈 오는 밤마다 팔리던 음료입니다. 레시피 공책이 젖어 버렸습니다.' },
    cookie_bubble_tea: { lw: '서진', l: '시험 끝나면 마시려고 사진을 저장해 뒀어요!', cw: '시험장 앞 카페 사장', c: '시험이 끝나는 날마다 줄을 서던 음료입니다. 똑같이 내야 합니다.' },
  };
  PROBLEMS.forEach(p => { p.request = REQUESTS[p.id]; });

  // 쉬움·보통 칸의 재료 후보 수 (2차 검토 P3·P4) — 지금은 쓰지 않음. 레벨별 후보 수(LEVEL_SHELF)를 쓴다 (3차 검토 L4)
  const SHELF_SIZE = { easy: 8, normal: 14 };

  /* ---------- 레벨 (3차 검토 L1~L5, 4차 검토 4·6·7·8장) ---------- */
  // 레벨은 레시피 수첩에 모은 서로 다른 음료 수로 오른다: 0·5·10·15잔
  const LEVEL_AT = [0, 5, 10, 15];
  // 레벨별 작업대 재료 후보 수
  const LEVEL_SHELF = [8, 12, 16, 20];
  // 재료·도구가 열리는 단계 (game-design.md §0-2). 휘핑크림·위에 올리기는 1단계 (4장)
  const UNLOCK = {
    1: ['espresso', 'milk', 'water', 'soda', 'lemon_syrup', 'strawberry_syrup', 'choco', 'honey', 'vanilla_syrup', 'ice', 'lemon_slice', 'whipped', 'stir', 'top'],
    2: ['blacktea', 'grapefruit_syrup', 'peach_syrup', 'mango', 'banana', 'watermelon', 'yogurt', 'blend', 'steep'],
    3: ['matcha', 'kiwi', 'sweet_potato', 'mint_syrup', 'brown_sugar', 'cream', 'muddle', 'shake', 'whip'],
    4: ['tapioca', 'cookie', 'icecream'],
  };
  Object.entries(UNLOCK).forEach(([lv, ks]) => ks.forEach(k => { ITEMS[k].stage = +lv; }));
  // 레벨별 한 판 구성: rating별 [최소, 최대] 잔 수, 합은 5잔 (3차 검토 L3)
  const LEVEL_MIX = [
    { 1: [5, 5] },
    { 1: [3, 4], 2: [1, 2] },
    { 1: [1, 2], 2: [2, 2], 3: [1, 2] },
    { 2: [2, 2], 3: [1, 2], 4: [1, 2] },
  ];
  // 음료별 어려움 rating (game-design.md §0-2 표, 8장 반영)
  const RATING = {
    americano: 1, strawberry_latte: 1, lemonade: 1, honey_lemon_tea: 1, iced_choco_milk: 1, strawberry_ade: 1, watermelon_juice: 1, grapefruit_ade: 1,
    cafe_latte: 2, choco_latte: 2, vanilla_latte: 2, cafe_mocha: 2, banana_smoothie: 2, mango_smoothie: 2, strawberry_smoothie: 2, milk_tea: 2,
    peach_iced_tea: 2, vanilla_milk_tea: 2, mango_banana_smoothie: 2, kiwi_ade: 2, matcha_latte: 2, sweet_potato_latte: 2, watermelon_kiwi_juice: 2,
    bubble_tea: 2, affogato: 2,
    grapefruit_honey_tea: 3, einspanner: 3, mint_choco_latte: 3, brown_sugar_matcha: 3, shaken_mint_lemonade: 3, cookie_shake: 3,
    shaken_peach_tea: 4, lemon_mojito: 4, sweet_potato_cream: 4, cookie_bubble_tea: 4,
  };
  // 음료의 단계 = 쓰는 재료·도구 중 가장 늦게 열리는 단계 (장식·토핑 포함)
  PROBLEMS.forEach(p => {
    p.rating = RATING[p.id];
    p.stage = Math.max(...p.answer.map(a => ITEMS[a.k].stage));
  });
  const levelOf = collected => LEVEL_AT.filter(n => collected >= n).length; // 1~4
  // 새 재료·도구 카드: 생김새·맛 특징만 쓰고 어느 음료에 쓰는지는 쓰지 않는다 (L5)
  const ITEM_CARD = {
    blacktea: '찻잎을 말린 것. 물에 오래 담글수록 붉은 갈색이 진해지고 떫은 향이 짙어져요.',
    grapefruit_syrup: '분홍빛 과육이 든 청. 새콤하면서 끝맛이 살짝 쌉싸름해요.',
    peach_syrup: '맑은 주황빛 시럽. 달콤하고 향긋한 복숭아 향이 나요.',
    mango: '꽁꽁 얼린 노란 과일 조각. 아주 차갑고 진하게 달아요.',
    banana: '노란 껍질 속 하얀 과일. 부드럽고 달콤한 향이 나요.',
    watermelon: '초록 껍질 속 빨간 과일. 물이 많고 시원하게 달아요.',
    yogurt: '하얗고 꾸덕한 유제품. 새콤하고 부드러워요.',
    blend: '재료를 잘게 부숴 걸쭉하게 만드는 동작. 덩어리와 얼음이 사라져요.',
    steep: '찻잎을 물에 담가 맛과 색을 우려내는 동작.',
    matcha: '고운 초록 가루. 풀 향이 나고 쌉싸름해요.',
    kiwi: '갈색 털 껍질 속 초록 과일. 새콤하고 까만 씨앗이 콕콕 박혀 있어요.',
    sweet_potato: '김이 나는 노란 속살. 포근하고 달콤해요.',
    mint_syrup: '연한 초록 시럽. 입안이 화해지는 시원한 향이 나요.',
    brown_sugar: '진한 갈색의 끈적한 시럽. 깊고 진한 단맛이 나고 무거워서 가라앉아요.',
    cream: '하얗고 묽은 크림. 그대로는 흐르지만 공기를 넣으면 쫀득해져요.',
    muddle: '재료를 꾹꾹 눌러 즙과 향을 짜내는 동작.',
    shake: '재료를 통에 넣고 세게 흔드는 동작. 공기가 들어가 거품이 생기고 아주 차가워져요.',
    whip: '공기를 넣어 부풀리는 동작. 묽던 것이 몽글몽글 쫀득해져요.',
    tapioca: '까맣고 동그란 알갱이. 쫀득쫀득 씹혀요.',
    cookie: '까만 초코 과자. 바삭하고 달콤하며 부스러기가 생겨요.',
    icecream: '하얗고 차가운 디저트. 진한 바닐라 맛이 나고 따뜻한 것에 닿으면 녹아요.',
  };
  const ratingLabel = r => '★'.repeat(r) + '☆'.repeat(4 - r);

  /* ---------- 레어 음료 5개 (4차 검토 M10·8장): 도전 모드에서만, 주마다 하나 ---------- */
  const RARES = [
    {
      id: 'rare_strawberry_cream_soda', name: '딸기 크림 소다', rare: true, week: 1, rating: 2,
      taste: [{ t: '바닥 쪽은 진하고 달콤한 딸기 맛', c: 't_berry' }, '이고, ', { t: '위쪽은 톡 쏘는 기포', c: 't_fizz' }, '가 가득해요. ',
        { t: '맨 위는 가볍고 달콤한 크림', c: 't_cream' }, '이에요.'],
      clues: {
        l_red: '바닥에 진한 빨간 층이 가라앉아 있다',
        l_pink: '위는 맑고 연한 분홍색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        t_berry: '바닥 쪽은 진한 딸기 맛',
        t_fizz: '위쪽은 톡 쏘는 기포',
        t_cream: '맨 위는 가볍고 달콤한 크림',
      },
      svg: { layers: [{ h: 0.22, color: '#d8404f', clue: 'l_red', pulp: true }, { h: 0.5, color: '#f6d3da', clue: 'l_pink' }], bubbles: 'l_bubble', ice: 'l_ice', dome: 'l_whip' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['l_red', 't_berry'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 'l_pink', 't_fizz'] },
        { k: 'whipped', r: 3, clues: ['l_whip', 't_cream'] },
        { k: 'top', r: 4, clues: ['l_whip'] },
      ],
      hint2: '빨간색이 바닥에만 있어요. 섞었을까요? 기포는 어디서 왔고, 맨 위 크림은 마지막에 어떻게 했을까요?',
    },
    {
      id: 'rare_peach_grapefruit_tea', name: '피치 자몽 블렌딩티', rare: true, week: 2, rating: 3,
      taste: [{ t: '은은한 홍차 향', c: 't_tea' }, ' 위로 ', { t: '새콤하고 끝이 살짝 쌉싸름한 과일 맛', c: 't_grape' }, '과 ',
        { t: '달콤한 복숭아 향', c: 't_peach' }, '이 나요. ', { t: '어느 모금이나 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_rose: '맑은 장밋빛 주황색이고 위아래 색이 같다',
        l_pulp: '분홍빛 과육 조각이 고루 떠 있다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_tea: '은은한 홍차 향',
        t_grape: '새콤하고 끝이 쌉싸름한 과일 맛',
        t_peach: '달콤한 복숭아 향',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.78, color: '#e8875a', clue: 'l_rose', pulp: true, pulpColor: '#d24d5a' }], pulpClue: 'l_pulp', ice: 'l_ice' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_rose'] },
        { k: 'steep', r: 2, clues: ['t_tea'] },
        { k: 'grapefruit_syrup', r: 3, clues: ['t_grape', 'l_pulp'] },
        { k: 'peach_syrup', r: 3, clues: ['t_peach'] },
        { k: 'stir', r: 4, clues: ['l_rose', 'l_pulp', 't_same'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '과일 맛이 두 가지예요. 쌉싸름한 끝맛과 분홍 과육은 어떤 청일까요? 과육이 바닥에 가라앉지 않고 고루 떠 있으려면요?',
    },
    {
      id: 'rare_kiwi_mojito', name: '키위 모히토', rare: true, week: 3, rating: 4,
      taste: [{ t: '바닥에서 새콤한 과육이 씹혀요', c: 't_kiwi' }, '. ', { t: '상큼한 레몬 향', c: 't_lemon' }, '과 ',
        { t: '화한 민트 향', c: 't_mint' }, ' 사이로 ', { t: '톡 쏘는 기포', c: 't_fizz' }, '가 올라와요.'],
      clues: {
        l_mash: '바닥에 뭉개진 초록 과육과 까만 씨앗이 깔려 있다',
        l_clear: '위는 맑은 연둣빛이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_kiwi: '바닥에서 씹히는 새콤한 과육',
        t_lemon: '상큼한 레몬 향',
        t_mint: '화한 민트 향',
        t_fizz: '톡 쏘는 기포',
      },
      svg: { layers: [{ h: 0.22, color: '#7fb04a', clue: 'l_mash', pulp: true, pulpColor: '#1d1712', thick: true }, { h: 0.55, color: '#e4f2cf', clue: 'l_clear' }], bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'kiwi', r: 1, clues: ['l_mash', 't_kiwi'] },
        { k: 'lemon_slice', r: 1, clues: ['t_lemon'] },
        { k: 'mint_syrup', r: 1, clues: ['t_mint', 'l_clear'] },
        { k: 'muddle', r: 2, clues: ['l_mash', 't_kiwi', 't_lemon'] },
        { k: 'soda', r: 3, clues: ['l_bubble', 't_fizz'] },
        { k: 'ice', r: null, clues: ['l_ice'] },
      ],
      hint2: '과육이 바닥에 뭉개져 있어요. 어떤 동작을 했을까요? 레몬 향은 레몬청일까요, 다른 레몬일까요?',
    },
    {
      id: 'rare_brown_sugar_potato_boba', name: '흑당 고구마 펄 라떼', rare: true, week: 4, rating: 4,
      taste: [{ t: '쫀득쫀득 씹히는 알갱이', c: 't_chewy' }, '가 빨대로 올라와요. ', { t: '포근한 고구마 맛이 걸쭉하게', c: 't_potato' }, ' 넘어가고, ',
        { t: '진하고 깊은 흑설탕 단맛', c: 't_deep' }, '이 섞여 있어요.'],
      clues: {
        l_syrup: '바닥에 진한 갈색 시럽이 고여 있다',
        l_beige: '불투명하고 걸쭉한 노르스름한 베이지색이다',
        l_tiger: '잔 벽을 따라 갈색 줄무늬가 흘러내린다',
        l_pearls: '바닥에 까맣고 동그란 알갱이가 가득하다 (하나도 부서지지 않았다)',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_chewy: '쫀득쫀득 씹히는 알갱이',
        t_potato: '걸쭉한 고구마 맛',
        t_deep: '진하고 깊은 흑설탕 단맛',
      },
      svg: { layers: [{ h: 0.08, color: '#5a3015', clue: 'l_syrup' }, { h: 0.66, color: '#ecd3a0', clue: 'l_beige', thick: true }], tiger: 'l_tiger', pearls: 'l_pearls', steam: 'l_steam' },
      answer: [
        { k: 'sweet_potato', r: 1, clues: ['t_potato', 'l_beige'] },
        { k: 'milk', r: 1, clues: ['l_beige', 'l_steam'] },
        { k: 'blend', r: 2, clues: ['t_potato', 'l_beige'] },
        { k: 'brown_sugar', r: 3, clues: ['l_syrup', 'l_tiger', 't_deep'] },
        { k: 'tapioca', r: 3, clues: ['l_pearls', 't_chewy'] },
      ],
      hint2: '알갱이가 하나도 부서지지 않고 동그래요. 걸쭉한 고구마 음료를 다 만든 다음에 넣었을까요, 먼저 넣었을까요?',
    },
    {
      id: 'rare_mint_choco_cookie_shake', name: '민트초코 쿠키 쉐이크', rare: true, week: 5, rating: 4,
      taste: [{ t: '화한 민트 향', c: 't_mint' }, '과 ', { t: '달콤한 초코 맛', c: 't_choco' }, '이 ', { t: '차갑고 진한 바닐라 맛', c: 't_vanilla' }, ' 속에 섞여 ',
        { t: '아주 걸쭉해요', c: 't_thick' }, '. ', { t: '첫 모금에 바삭한 쿠키', c: 't_cookie' }, '가 씹혀요.'],
      clues: {
        l_shake: '불투명하고 걸쭉한 연한 민트빛 갈색이다',
        l_crumbs: '맨 위에 까만 쿠키 부스러기가 소복이 덮여 있다',
        t_mint: '화한 민트 향',
        t_choco: '달콤한 초코 맛',
        t_vanilla: '차갑고 진한 바닐라 맛',
        t_thick: '아주 걸쭉함',
        t_cookie: '첫 모금에 바삭한 쿠키',
      },
      svg: { layers: [{ h: 0.74, color: '#b8c596', clue: 'l_shake', thick: true, cloudy: true }], surface: 'l_crumbs', surfaceColor: '#3a2a22', surfaceLine: '#1f1410' },
      answer: [
        { k: 'mint_syrup', r: 1, clues: ['t_mint', 'l_shake'] },
        { k: 'choco', r: 1, clues: ['t_choco', 'l_shake'] },
        { k: 'icecream', r: 1, clues: ['t_vanilla', 't_thick'] },
        { k: 'milk', r: 1, clues: ['l_shake', 't_thick'] },
        { k: 'blend', r: 2, clues: ['t_thick', 'l_shake'] },
        { k: 'cookie', r: 3, clues: ['l_crumbs', 't_cookie'] },
        { k: 'top', r: 4, clues: ['l_crumbs'] },
      ],
      hint2: '차갑고 진한 바닐라 맛은 우유만으로 날까요? 쿠키는 갈아 넣었을까요, 맨 위에만 있을까요?',
    },
  ];
  const RARE_REQUESTS = {
    rare_strawberry_cream_soda: { lw: '', l: '', cw: '🌟 이번 주 레어 · 옛 소다 가게 주인', c: '40년 전 간판 메뉴였던 한 잔입니다. 남은 것은 빛바랜 사진뿐입니다.' },
    rare_peach_grapefruit_tea: { lw: '', l: '', cw: '🌟 이번 주 레어 · 비밀 찻집 손님', c: '간판도 없는 찻집에서만 팔던 음료입니다. 찻집이 사라졌습니다.' },
    rare_kiwi_mojito: { lw: '', l: '', cw: '🌟 이번 주 레어 · 섬 마을 바텐더', c: '섬 축제 하룻밤에만 나오는 음료입니다. 레시피는 입으로만 전해졌습니다.' },
    rare_brown_sugar_potato_boba: { lw: '', l: '', cw: '🌟 이번 주 레어 · 겨울 장터 상인', c: '첫눈 오는 날에만 팔던 음료입니다. 올해는 만들 사람이 없습니다.' },
    rare_mint_choco_cookie_shake: { lw: '', l: '', cw: '🌟 이번 주 레어 · 전설의 디저트 탐정', c: '전설로만 전해지는 마지막 사건의 음료입니다. 정체를 밝혀 주십시오.' },
  };
  RARES.forEach(p => { p.request = RARE_REQUESTS[p.id]; p.stage = Math.max(...p.answer.map(a => ITEMS[a.k].stage)); });

  /* ---------- 주차표 (4차 검토 M3·6장·9장): 기본 5주, 한 주 5잔 ---------- */
  const WEEK_COUNT = 5;
  const WEEK_STAGE = [1, 2, 3, 4, 4]; // 5주는 종합(앞에서 열린 음료 중 rating 높은 것)
  const WEEK_TITLE = ['섞기', '갈기·우리기', '으깨기·흔들기·거품 내기', '펄·쿠키·아이스크림', '종합'];
  function seeded(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } let s = h >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
  // 그룹 키로 정해지는 기본 주차표: 같은 그룹은 같은 5잔. 주 단계까지의 음료만, 새 단계 음료를 먼저, 주끼리 겹치지 않게.
  function defaultWeeks(seedKey) {
    const rand = seeded(seedKey || 'default');
    const shuffleR = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const used = new Set();
    return WEEK_STAGE.map((st, w) => {
      const mix = LEVEL_MIX[st - 1];
      const rs = Object.keys(mix).map(Number);
      let counts = null;
      for (let t = 0; t < 60 && !counts; t++) {
        const c = {}; rs.forEach(r => { c[r] = mix[r][0] + Math.floor(rand() * (mix[r][1] - mix[r][0] + 1)); });
        if (rs.reduce((a, r) => a + c[r], 0) === 5) counts = c;
      }
      const ids = [];
      rs.sort((a, b) => a - b).forEach(r => {
        for (let i = 0; i < counts[r]; i++) {
          const order = [r, r - 1, r + 1, r - 2, r + 2, r - 3, r + 3].filter(x => x >= 1 && x <= 4);
          let pick = null;
          for (const x of order) {
            const pool = PROBLEMS.filter(p => p.rating === x && p.stage <= st && !ids.includes(p.id));
            const tiers = w < 4 ? [pool.filter(p => !used.has(p.id) && p.stage === st), pool.filter(p => !used.has(p.id))] : [pool.filter(p => !used.has(p.id))];
            const t = tiers.find(a => a.length);
            if (t) { pick = shuffleR(t)[0]; break; }
          }
          if (!pick) pick = shuffleR(PROBLEMS.filter(p => p.rating === r && p.stage <= st && !ids.includes(p.id)))[0];
          if (pick) { ids.push(pick.id); used.add(pick.id); }
        }
      });
      return ids;
    });
  }
  const DEFAULT_RARES = RARES.map(p => p.id);

  /* ---------- 도전 모드 점수 (4차 검토 M8·M11·9장) ---------- */
  const CHALLENGE_SEC = 180;
  const RATING_MULT = { 1: 1, 2: 1.3, 3: 1.6, 4: 2 };
  const RARE_MULT = 2;

  // 헷갈리는 재료: 색이나 쓰임이 비슷해 단서로 골라내야 하는 짝 (P4)
  const CONFUSE = {
    lemon_syrup: ['peach_syrup', 'honey', 'grapefruit_syrup', 'lemon_slice'],
    strawberry_syrup: ['grapefruit_syrup', 'watermelon', 'peach_syrup'],
    grapefruit_syrup: ['strawberry_syrup', 'peach_syrup', 'lemon_syrup'],
    peach_syrup: ['lemon_syrup', 'mango', 'grapefruit_syrup'],
    vanilla_syrup: ['honey', 'cream'],
    honey: ['vanilla_syrup', 'lemon_syrup', 'brown_sugar'],
    choco: ['brown_sugar', 'espresso', 'cookie'],
    brown_sugar: ['choco', 'honey', 'blacktea'],
    mint_syrup: ['matcha', 'kiwi', 'soda'],
    espresso: ['blacktea', 'choco', 'brown_sugar'],
    blacktea: ['espresso', 'brown_sugar'],
    milk: ['yogurt', 'cream', 'water'],
    water: ['soda', 'milk'],
    soda: ['water'],
    matcha: ['kiwi', 'mint_syrup'],
    mango: ['banana', 'peach_syrup', 'sweet_potato'],
    banana: ['mango', 'sweet_potato'],
    watermelon: ['strawberry_syrup', 'grapefruit_syrup'],
    kiwi: ['matcha', 'mint_syrup'],
    sweet_potato: ['banana', 'mango'],
    yogurt: ['milk', 'cream'],
    cream: ['milk', 'whipped', 'yogurt'],
    whipped: ['cream', 'icecream'],
    icecream: ['whipped', 'cream'],
    tapioca: ['cookie', 'choco'],
    cookie: ['choco', 'tapioca'],
    lemon_slice: ['lemon_syrup'],
    ice: ['water'],
  };
  // 장식: 2026-12-25 4장 확인에서 "빠뜨려도 정답" 규칙을 없앴다. 지금은 후보 고르기 참고용 목록이다.
  const DECOR = ['lemon_slice', 'whipped', 'top'];

  return { INGREDIENT_GROUPS, ACTIONS, ITEMS, PROBLEMS, RARES, CONFUSE, DECOR, LEVEL_AT, LEVEL_SHELF, LEVEL_MIX, UNLOCK, ITEM_CARD, levelOf, ratingLabel,
    WEEK_COUNT, WEEK_STAGE, WEEK_TITLE, defaultWeeks, DEFAULT_RARES, CHALLENGE_SEC, RATING_MULT, RARE_MULT };
})();
