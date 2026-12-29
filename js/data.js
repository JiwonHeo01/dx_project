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
      { id: 'green_grape_syrup', name: '청포도청' },  // 2026-12-28
      { id: 'melon_syrup', name: '메론 시럽' },  // 2026-12-28
      { id: 'vanilla_syrup', name: '바닐라 시럽' },
      { id: 'caramel_syrup', name: '카라멜 시럽' },  // 2026-12-28
      { id: 'choco', name: '초코 소스' },
      { id: 'honey', name: '꿀' },
      { id: 'brown_sugar', name: '흑당 시럽' },
    ] },
    { name: '과일·유제품', items: [
      { id: 'mango', name: '냉동 망고' },
      { id: 'banana', name: '바나나' },
      { id: 'watermelon', name: '수박' },
      { id: 'yogurt', name: '요거트 가루' },  // 2026-12-28: 요거트 → 요거트 가루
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

  // 2026-12-28: 위에 올리기·흔들기·거품 내기·으깨기를 없앴다 (쓰는 음료가 없어짐, 사용자 지시)
  const ACTIONS = [
    { id: 'stir', name: '섞기' },
    { id: 'blend', name: '갈기' },
    { id: 'steep', name: '우리기' },
  ];

  const ITEMS = {};
  INGREDIENT_GROUPS.forEach(g => g.items.forEach(i => { ITEMS[i.id] = { ...i, type: 'ing' }; }));
  ACTIONS.forEach(a => { ITEMS[a.id] = { ...a, type: 'act' }; });

  /* 샷잔 (2026-12-28): 작업대 옆 작은 잔에 재료를 모았다가 한 번에 큰 잔에 붓는다.
   * 레시피 한 단계 = { k: 'shot', sub: [재료들] }. 판정에서는 'shot:재료+재료'(가나다순) 하나로 본다. 샷잔 안 순서는 보지 않는다. */
  const stepKey = s => (s.k === 'shot' ? 'shot:' + (s.sub || []).slice().sort().join('+') : s.k);
  const subOf = key => key.slice(5).split('+').filter(Boolean);
  const keyType = key => (key.startsWith('shot:') ? 'ing' : ITEMS[key].type);
  const keyName = key => (key.startsWith('shot:') ? `샷잔(${subOf(key).map(k => ITEMS[k].name).join('+') || '빈 잔'})` : ITEMS[key].name);
  const stepName = s => keyName(stepKey(s));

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
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_yellow', 't_even'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
        { k: 'lemon_slice', r: 5, clues: ['l_slice'] },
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
        { k: 'ice', r: 2, clues: ['l_ice'] },
        { k: 'milk', r: 3, clues: ['l_white', 't_milk', 'l_line', 't_diff'] },
      ],
      hint2: '빨간 층이 아래에 있다는 건 무엇을 먼저 넣었다는 뜻일까요? 무거운 것을 먼저 넣고 가벼운 것을 나중에 부으면 층이 생겨요.',
    },
    {
      id: 'choco_latte', name: '따뜻한 초코라떼', difficulty: 'easy', cup: 'mug',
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
      ],
      hint2: '맨 위의 하얀 것은 무엇일까요? 초콜릿색이 고르게 된 다음에 올렸을까요, 그 전에 올렸을까요?',
    },
    {
      id: 'vanilla_latte', name: '아이스 바닐라라떼', difficulty: 'normal',
      taste: [{ t: '은은한 바닐라 향', c: 't_vanilla' }, '과 ', { t: '부드러운 단맛', c: 't_sweet' }, '이 ', { t: '쌉싸름한 커피 맛', c: 't_coffee' }, '과 어우러지고, ',
        { t: '고소한 우유 맛이 처음부터 끝까지 고르게', c: 't_even' }, ' 나요.'],
      clues: {
        l_even: '위아래 모두 같은 밝은 갈색이다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_vanilla: '은은한 바닐라 향',
        t_sweet: '부드러운 단맛',
        t_coffee: '쌉싸름한 커피 맛',
        t_even: '고소한 우유 맛이 처음부터 끝까지 고름',
      },
      svg: { layers: [{ h: 0.74, color: '#b39479', clue: 'l_even' }], ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['t_even', 'l_even'] },
        { k: 'shot', sub: ['espresso', 'vanilla_syrup'], r: 3, clues: ['t_vanilla', 't_sweet', 't_coffee', 'l_even'] },
      ],
      hint2: '커피 맛, 바닐라 향, 단맛이 따로 놀지 않고 한데 섞여 있어요. 커피와 시럽을 먼저 한데 담아 둘 작은 잔이 있다면? 시럽이 섞인 커피는 우유보다 가벼울까요, 무거울까요?',
    },
    {
      id: 'mango_smoothie', name: '망고 스무디', difficulty: 'normal',
      taste: [{ t: '진하고 달콤한 망고 맛', c: 't_mango' }, '을 ', { t: '고소하고 부드러운 맛', c: 't_soft' }, '이 감싸요. ',
        { t: '살얼음처럼 시원하고 사각사각 넘어가요', c: 't_cold' }, '.'],
      clues: {
        l_thick: '불투명하고 걸쭉한 주황색이다',
        l_peak: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각이 보이지 않는다',
        t_mango: '진하고 달콤한 망고 맛',
        t_soft: '고소하고 부드러운 맛',
        t_cold: '살얼음처럼 시원하고 사각사각함',
      },
      svg: { layers: [{ h: 0.7, color: '#f6ae48', clue: 'l_thick', thick: true }], peak: 'l_peak' },
      answer: [
        { k: 'mango', r: 1, clues: ['l_thick', 't_mango'] },
        { k: 'milk', r: 1, clues: ['t_soft', 'l_thick'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_peak'] },
        { k: 'blend', r: 2, clues: ['l_peak', 'l_thick', 't_cold'] },
      ],
      hint2: '시원한데 얼음 조각이 안 보여요. 얼음은 어디로 갔을까요? 고소하고 부드러운 맛은 어떤 재료에서 올까요?',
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
      id: 'einspanner', name: '아인슈페너', difficulty: 'hard',
      taste: [{ t: '묵직하고 고소한 크림', c: 't_cream' }, ' 아래로 ', { t: '쌉싸름한 커피', c: 't_bitter' }, '가 흘러나와요. 커피는 진하지만 ',
        { t: '아메리카노처럼 깔끔해요', c: 't_clean' }, '.'],
      clues: {
        l_dark: '아래는 검고 진한 층이다',
        l_cream: '두툼한 하얀 크림층이 위에 떠 있다',
        l_line: '크림과 커피가 섞이지 않고 또렷이 나뉜다',
        l_ice: '투명한 얼음 조각이 보인다',
        t_cream: '묵직하고 고소한 크림',
        t_bitter: '쌉싸름한 커피',
        t_clean: '아메리카노처럼 깔끔함',
      },
      svg: { layers: [{ h: 0.55, color: '#2c1b12', clue: 'l_dark' }, { h: 0.2, color: '#fbf6ea', clue: 'l_cream', thick: true }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'water', r: 2, clues: ['t_clean', 'l_dark'] },
        { k: 'espresso', r: 3, clues: ['l_dark', 't_bitter'] },
        { k: 'cream', r: 4, clues: ['l_cream', 't_cream', 'l_line'] },
      ],
      hint2: '맨 위 크림은 휘핑크림처럼 봉긋하지 않고 판판하게 떠 있어요. 어떤 크림일까요? 아메리카노는 무엇과 무엇으로 만들까요?',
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
      id: 'honey_lemon_tea', name: '허니 레몬티', difficulty: 'easy', cup: 'mug',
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
      taste: [{ t: '달콤 쌉싸름한 초코 커피 맛', c: 't_mocha' }, '과 ', { t: '고소한 우유 맛', c: 't_milk' }, '이 ',
        { t: '첫 모금부터 끝까지 한결같아요', c: 't_even' }, '.'],
      clues: {
        l_even: '위아래 모두 같은 초콜릿빛 갈색이다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_mocha: '달콤 쌉싸름한 초코 커피 맛',
        t_milk: '고소한 우유 맛',
        t_even: '첫 모금부터 끝까지 한결같은 맛',
      },
      svg: { layers: [{ h: 0.74, color: '#8e6a54', clue: 'l_even' }], ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_even'] },
        { k: 'shot', sub: ['espresso', 'choco'], r: 3, clues: ['t_mocha', 't_even', 'l_even'] },
      ],
      hint2: '초콜릿 맛과 커피 맛이 우유와 고르게 섞여 있어요. 둘을 먼저 섞어 둘 작은 잔이 있다면? 소스가 섞인 커피는 우유 위에 뜰까요?',
    },
    {
      id: 'strawberry_smoothie', name: '딸기 요거트 스무디', difficulty: 'normal',
      taste: [{ t: '달콤한 딸기 맛', c: 't_berry' }, '과 ', { t: '새콤한 요거트 맛', c: 't_sour' }, '이 어우러지고, ', { t: '끝맛은 고소하고 부드러워요', c: 't_soft' }, '. ',
        { t: '얼음처럼 차갑고 사각사각해요', c: 't_cold' }, '.'],
      clues: {
        l_pink: '불투명하고 걸쭉한 분홍색이다',
        l_peak: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각이 보이지 않는다',
        t_berry: '달콤한 딸기 맛',
        t_sour: '새콤한 요거트 맛',
        t_soft: '고소하고 부드러운 끝맛',
        t_cold: '얼음처럼 차갑고 사각사각함',
      },
      svg: { layers: [{ h: 0.7, color: '#eba0a8', clue: 'l_pink', thick: true }], peak: 'l_peak' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['t_berry', 'l_pink'] },
        { k: 'yogurt', r: 1, clues: ['t_sour', 'l_pink'] },
        { k: 'milk', r: 1, clues: ['t_soft', 'l_pink'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_peak'] },
        { k: 'blend', r: 2, clues: ['l_peak', 'l_pink', 't_cold'] },
      ],
      hint2: '새콤한 맛과 고소한 맛은 서로 다른 재료에서 와요. 각각 무엇일까요? 얼음은 어디로 사라졌을까요?',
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
        l_smooth: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각이 보이지 않는다',
        t_banana: '달콤하고 부드러운 바나나 맛',
        t_milk: '고소한 우유 맛',
        t_cold: '살얼음처럼 시원하고 걸쭉함',
      },
      svg: { layers: [{ h: 0.7, color: '#f3e3a6', clue: 'l_yellow', thick: true }], peak: 'l_smooth' },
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
        { k: 'ice', r: 2, clues: ['l_ice'] },
        { k: 'milk', r: 3, clues: ['t_milk', 'l_white', 'l_tiger'] },
      ],
      hint2: '줄무늬가 하얀 층에 남아 있으려면, 무거운 갈색 시럽과 우유 중 무엇을 먼저 넣어야 할까요? 그리고 젓는 게 좋을까요?',
    },
    {
      id: 'affogato', name: '아포가토', difficulty: 'normal', cup: 'espresso',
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
      ],
      hint2: '차갑고 진한 바닐라 맛은 우유만으로 날까요? 까만 부스러기가 음료 전체에 고루 퍼지려면 어떤 동작이 필요할까요?',
    },
    // ---- 4차 검토 8장(2026-12-25)에서 더한 일반 음료 10개 ----
    {
      id: 'iced_choco_milk', name: '아이스 초코라떼', difficulty: 'easy',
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
        { k: 'ice', r: 4, clues: ['l_ice'] },
      ],
      hint2: '기포는 어떤 재료에서 생길까요? 분홍색이 아래에만 가라앉지 않고 위아래 고르려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'peach_iced_tea', name: '복숭아 아이스티', difficulty: 'easy',
      taste: [{ t: '달콤하고 향긋한 복숭아 맛', c: 't_peach' }, '이 나요. ', { t: '물처럼 맑고 가볍게 넘어가요', c: 't_clear' }, '. ',
        { t: '어느 모금이나 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_amber: '맑은 연주황색이고 속이 훤히 비친다',
        l_flat: '맨 위가 거품 없이 잔잔하다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_peach: '달콤하고 향긋한 복숭아 맛',
        t_clear: '물처럼 맑고 가벼움',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.78, color: '#f0b070', clue: 'l_amber' }], surface: 'l_flat', surfaceColor: '#f3bd83', surfaceLine: '#d99550', ice: 'l_ice' },
      answer: [
        { k: 'peach_syrup', r: 1, clues: ['t_peach', 'l_amber'] },
        { k: 'water', r: 2, clues: ['t_clear', 'l_amber'] },
        { k: 'stir', r: 3, clues: ['t_same', 'l_amber'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
      ],
      hint2: '복숭아 맛 말고 다른 맛은 나지 않아요. 맑고 가벼우려면 시럽에 무엇을 더했을까요? 위아래 맛이 같으려면 얼음을 넣기 전에 무엇을 해야 할까요?',
    },
    {
      id: 'mango_banana_smoothie', name: '망고 바나나 스무디', difficulty: 'normal',
      taste: [{ t: '진한 망고 맛', c: 't_mango' }, '에 ', { t: '부드러운 바나나 향', c: 't_banana' }, '과 ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 어우러져요. ', { t: '얼음 알갱이 없이 걸쭉한데 아주 차가워요', c: 't_cold' }, '.'],
      clues: {
        l_yellow: '불투명하고 걸쭉한 진한 노란색이다',
        l_noice: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각은 보이지 않는다',
        t_mango: '진한 망고 맛',
        t_banana: '부드러운 바나나 향',
        t_milk: '고소한 우유 맛',
        t_cold: '얼음 알갱이 없이 걸쭉하고 아주 차가움',
      },
      svg: { layers: [{ h: 0.7, color: '#f2bf3e', clue: 'l_yellow', thick: true }], peak: 'l_noice' },
      answer: [
        { k: 'mango', r: 1, clues: ['t_mango', 't_cold', 'l_yellow'] },
        { k: 'banana', r: 1, clues: ['t_banana', 'l_yellow'] },
        { k: 'milk', r: 1, clues: ['t_milk'] },
        { k: 'blend', r: 2, clues: ['l_yellow', 't_cold'] },
      ],
      hint2: '얼음이 안 보이는데 아주 차가워요. 얼린 재료가 있을까요? 과일 덩어리 없이 걸쭉하려면 어떤 동작이 필요할까요?',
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
    // ---- 2026-12-28 추가: 뜨거운 음료 6개(머그잔) + 펄 밀크티 ----
    {
      id: 'hot_americano', name: '따뜻한 아메리카노', difficulty: 'easy', cup: 'mug',
      taste: [{ t: '쌉싸름한 커피 맛', c: 't_bitter' }, '이 ', { t: '물처럼 가볍고 깔끔해요', c: 't_clean' }, '. ',
        { t: '첫 모금에 고소한 커피 향이 확 올라와요', c: 't_aroma' }, '. ', { t: '따끈해요', c: 't_warm' }, '.'],
      clues: {
        l_dark: '진한 갈색이고 빛에 비추면 속이 살짝 비친다',
        l_crema: '맨 위에 옅은 갈색 거품 띠가 얇게 떠 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_bitter: '쌉싸름한 커피 맛',
        t_clean: '물처럼 가볍고 깔끔함',
        t_aroma: '첫 모금에 확 올라오는 커피 향',
        t_warm: '따끈함',
      },
      svg: { layers: [{ h: 0.74, color: '#5b3a2a', clue: 'l_dark' }], surface: 'l_crema', surfaceColor: '#b07a4a', surfaceLine: '#8a5530', steam: 'l_steam' },
      answer: [
        { k: 'water', r: 1, clues: ['t_clean', 'l_dark', 'l_steam'] },
        { k: 'espresso', r: 2, clues: ['t_bitter', 'l_crema', 't_aroma'] },
      ],
      hint2: '맨 위의 옅은 갈색 거품 띠는 진한 커피를 나중에 부어야 남아요. 무엇을 먼저 담았을까요?',
    },
    {
      id: 'hot_latte', name: '따뜻한 카페라떼', difficulty: 'normal', cup: 'mug',
      taste: [{ t: '고소하고 부드러운 우유 맛', c: 't_milk' }, '에 ', { t: '은은한 커피 맛', c: 't_coffee' }, '이 스며 있어요. ',
        { t: '처음부터 끝까지 맛이 같아요', c: 't_same' }, '. ', { t: '달지 않아요', c: 't_nosweet' }, '.'],
      clues: {
        l_beige: '위아래 고르게 밝은 우유빛 갈색이다',
        l_foam: '맨 위에 고운 우유 거품이 얇게 덮여 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_milk: '고소하고 부드러운 우유 맛',
        t_coffee: '은은한 커피 맛',
        t_same: '처음부터 끝까지 같은 맛',
        t_nosweet: '달지 않음',
      },
      svg: { layers: [{ h: 0.66, color: '#caa47e', clue: 'l_beige' }], foam: 'l_foam', foamColor: '#f6ecdc', steam: 'l_steam' },
      answer: [
        { k: 'espresso', r: 1, clues: ['t_coffee', 'l_beige'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_beige', 'l_foam', 't_same'] },
      ],
      hint2: '아이스 카페라떼는 커피층이 위에 떠 있지만, 이 잔은 위아래 색이 같아요. 커피와 우유 중 무엇을 먼저 담아야 저절로 섞일까요?',
    },
    {
      id: 'hot_vanilla_latte', name: '따뜻한 바닐라라떼', difficulty: 'normal', cup: 'mug',
      taste: [{ t: '은은한 바닐라 향', c: 't_vanilla' }, '과 ', { t: '부드러운 커피 맛', c: 't_coffee' }, '이 ',
        { t: '잔 전체에 고르게 퍼져 있어요', c: 't_same' }, '. ', { t: '달콤하고 고소해요', c: 't_sweet' }, '.'],
      clues: {
        l_beige: '위아래 고르게 노르스름한 우유빛 갈색이다',
        l_foam: '맨 위에 고운 우유 거품이 얇게 덮여 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_vanilla: '은은한 바닐라 향',
        t_coffee: '부드러운 커피 맛',
        t_same: '잔 전체에 고르게 퍼진 맛',
        t_sweet: '달콤하고 고소함',
      },
      svg: { layers: [{ h: 0.66, color: '#d6b184', clue: 'l_beige' }], foam: 'l_foam', foamColor: '#f7eedb', steam: 'l_steam' },
      answer: [
        { k: 'shot', sub: ['espresso', 'vanilla_syrup'], r: 1, clues: ['t_vanilla', 't_coffee', 't_sweet'] },
        { k: 'milk', r: 2, clues: ['l_beige', 'l_foam', 't_same'] },
      ],
      hint2: '바닐라 향이 커피와 함께 잔 전체에 고르게 퍼져 있어요. 커피와 시럽을 먼저 한데 담아 둘 작은 잔이 있다면? 우유는 언제 부었을까요?',
    },
    {
      id: 'hot_mocha', name: '따뜻한 카페모카', difficulty: 'hard', cup: 'mug',
      taste: [{ t: '달콤한 초콜릿 맛', c: 't_choco' }, '과 ', { t: '쌉싸름한 커피 맛', c: 't_bitter' }, '이 ', { t: '한 모금마다 똑같이', c: 't_same' }, ' 어우러져요. ',
        { t: '위에는 달콤한 크림이 사르르 녹아요', c: 't_cream' }, '.'],
      clues: {
        l_mocha: '위아래 고르게 밀크초콜릿색이다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_choco: '달콤한 초콜릿 맛',
        t_bitter: '쌉싸름한 커피 맛',
        t_same: '한 모금마다 같은 맛',
        t_cream: '위에서 녹는 달콤한 크림',
      },
      svg: { layers: [{ h: 0.66, color: '#8a5c40', clue: 'l_mocha' }], dome: 'l_whip', steam: 'l_steam' },
      answer: [
        { k: 'shot', sub: ['espresso', 'choco'], r: 1, clues: ['t_choco', 't_bitter', 'l_mocha'] },
        { k: 'milk', r: 2, clues: ['l_mocha', 't_same', 'l_steam'] },
        { k: 'whipped', r: 3, clues: ['l_whip', 't_cream'] },
      ],
      hint2: '초콜릿과 커피는 먼저 작은 잔에 함께 담아 두는 게 좋아요. 그다음 무엇을 부어야 위아래가 고르게 섞일까요? 맨 위 크림은 언제일까요?',
    },
    {
      id: 'hot_milk_tea', name: '따뜻한 밀크티', difficulty: 'normal', cup: 'mug',
      taste: [{ t: '진한 홍차 향', c: 't_tea' }, '이 먼저 느껴지고, ', { t: '고소한 우유 맛', c: 't_milk' }, '이 따뜻하게 감싸요. ',
        { t: '어느 모금이나 맛이 같아요', c: 't_same' }, '.'],
      clues: {
        l_milky: '탁한 우유빛 갈색이고 위아래 색이 같다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_tea: '진한 홍차 향',
        t_milk: '고소한 우유 맛',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.74, color: '#c9a283', clue: 'l_milky', cloudy: true }], steam: 'l_steam' },
      answer: [
        { k: 'blacktea', r: 1, clues: ['t_tea', 'l_milky'] },
        { k: 'steep', r: 2, clues: ['t_tea'] },
        { k: 'milk', r: 3, clues: ['t_milk', 'l_milky', 't_same'] },
      ],
      hint2: '홍차 향이 "진하다"면 찻잎을 어떻게 했을까요? 아이스 밀크티와 무엇이 다를까요?',
    },
    {
      id: 'pearl_milk_tea', name: '펄 밀크티', difficulty: 'hard',
      taste: [{ t: '쫀득쫀득 씹히는 알갱이', c: 't_chewy' }, '가 빨대로 올라와요. ', { t: '진한 홍차 향', c: 't_tea' }, '과 ',
        { t: '고소한 우유 맛', c: 't_milk' }, '이 ', { t: '어느 모금이나 같아요', c: 't_same' }, '.'],
      clues: {
        l_milky: '탁한 우유빛 갈색이고 위아래 색이 같다',
        l_pearls: '바닥에 까맣고 동그란 알갱이가 가득하다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_chewy: '쫀득쫀득 씹히는 알갱이',
        t_tea: '진한 홍차 향',
        t_milk: '고소한 우유 맛',
        t_same: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.76, color: '#c8a585', clue: 'l_milky', cloudy: true }], pearls: 'l_pearls', ice: 'l_ice' },
      answer: [
        { k: 'tapioca', r: 1, clues: ['t_chewy', 'l_pearls'] },
        { k: 'blacktea', r: 2, clues: ['t_tea', 'l_milky'] },
        { k: 'steep', r: 3, clues: ['t_tea'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
        { k: 'milk', r: 5, clues: ['t_milk', 'l_milky', 't_same'] },
      ],
      hint2: '알갱이가 바닥에 깔려 있으니 가장 먼저 담았겠죠? 차는 어떻게 진하게 만들고, 우유는 얼음 다음에 부을까요?',
    },
    // ---------- 2026-12-28 사용자 메뉴 추가 ----------
    {
      id: 'caramel_latte', name: '아이스 카라멜라떼', difficulty: 'normal',
      taste: [{ t: '고소하게 그을린 카라멜 단맛', c: 't_caramel' }, '이 ', { t: '쌉싸름한 커피 맛', c: 't_coffee' }, '과 어우러지고, ',
        { t: '고소한 우유 맛이 처음부터 끝까지 고르게', c: 't_even' }, ' 나요.'],
      clues: {
        l_even: '위아래 모두 같은 황갈색이다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_caramel: '고소하게 그을린 카라멜 단맛',
        t_coffee: '쌉싸름한 커피 맛',
        t_even: '고소한 우유 맛이 처음부터 끝까지 고름',
      },
      svg: { layers: [{ h: 0.74, color: '#b48a62', clue: 'l_even' }], ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['t_even', 'l_even'] },
        { k: 'shot', sub: ['espresso', 'caramel_syrup'], r: 3, clues: ['t_caramel', 't_coffee', 'l_even'] },
      ],
      hint2: '커피 맛과 그을린 단맛이 우유와 고르게 섞여 있어요. 커피와 시럽을 먼저 한데 담아 둘 작은 잔이 있다면? 시럽이 섞인 커피는 우유 위에 뜰까요?',
    },
    {
      id: 'hot_caramel_latte', name: '따뜻한 카라멜라떼', difficulty: 'normal', cup: 'mug',
      taste: [{ t: '달콤 고소한 카라멜 향', c: 't_caramel' }, '과 ', { t: '부드러운 커피 맛', c: 't_coffee' }, '이 ',
        { t: '잔 전체에 고르게 퍼져 있어요', c: 't_same' }, '.'],
      clues: {
        l_beige: '위아래 고르게 황갈빛 우유색이다',
        l_foam: '맨 위에 고운 우유 거품이 얇게 덮여 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_caramel: '달콤 고소한 카라멜 향',
        t_coffee: '부드러운 커피 맛',
        t_same: '잔 전체에 고르게 퍼진 맛',
      },
      svg: { layers: [{ h: 0.66, color: '#c89a6a', clue: 'l_beige' }], foam: 'l_foam', foamColor: '#f5e6cc', steam: 'l_steam' },
      answer: [
        { k: 'shot', sub: ['espresso', 'caramel_syrup'], r: 1, clues: ['t_caramel', 't_coffee'] },
        { k: 'milk', r: 2, clues: ['l_beige', 'l_foam', 't_same'] },
      ],
      hint2: '카라멜 향이 커피와 함께 잔 전체에 퍼져 있어요. 커피와 시럽을 먼저 한데 담아 둘 작은 잔이 있다면? 우유는 언제 부었을까요?',
    },
    {
      id: 'hot_matcha_latte', name: '따뜻한 말차라떼', difficulty: 'normal', cup: 'mug',
      taste: [{ t: '쌉싸름한 풀 향', c: 't_grass' }, '과 ', { t: '고소한 우유 맛', c: 't_milk' }, '이 ',
        { t: '처음부터 끝까지 고르게', c: 't_same' }, ' 어우러져요. ', { t: '달지 않아요', c: 't_nosweet' }, '.'],
      clues: {
        l_green: '위아래 고르게 연한 초록색이다',
        l_foam: '맨 위에 고운 우유 거품이 얇게 덮여 있다',
        l_steam: '김이 모락모락 난다 (얼음이 없다)',
        t_grass: '쌉싸름한 풀 향',
        t_milk: '고소한 우유 맛',
        t_same: '처음부터 끝까지 고른 맛',
        t_nosweet: '달지 않음',
      },
      svg: { layers: [{ h: 0.66, color: '#a8bf7c', clue: 'l_green' }], foam: 'l_foam', foamColor: '#f1f0dc', steam: 'l_steam' },
      answer: [
        { k: 'matcha', r: 1, clues: ['t_grass', 'l_green'] },
        { k: 'milk', r: 2, clues: ['t_milk', 'l_green', 'l_foam', 't_same'] },
      ],
      hint2: '아이스 말차라떼는 초록층이 위에 떠 있지만, 이 잔은 위아래 색이 같아요. 무엇을 먼저 담아야 저절로 섞일까요?',
    },
    {
      id: 'green_grape_ade', name: '청포도 에이드', difficulty: 'easy',
      taste: ['한 모금 마시면 ', { t: '톡 쏘는 기포', c: 't_fizz' }, '와 함께 ', { t: '새콤달콤한 청포도 맛', c: 't_grape' }, '이 ',
        { t: '처음부터 끝까지 똑같이', c: 't_even' }, ' 나요.'],
      clues: {
        l_green: '위아래 모두 같은 맑은 연두색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_fizz: '톡 쏘는 기포',
        t_grape: '새콤달콤한 청포도 맛',
        t_even: '처음부터 끝까지 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#d4e79a', clue: 'l_green' }], bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'green_grape_syrup', r: 1, clues: ['t_grape', 'l_green'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_green', 't_even'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
      ],
      hint2: '연두색은 어떤 재료에서 왔을까요? 색과 맛이 위아래 똑같으려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'choco_shake', name: '초코 쉐이크', difficulty: 'hard',
      taste: [{ t: '진하고 달콤한 초콜릿 맛', c: 't_choco' }, '이 ', { t: '차갑고 진한 바닐라 맛', c: 't_vanilla' }, '과 섞여 ',
        { t: '아주 걸쭉하고 부드러워요', c: 't_thick' }, '. ', { t: '맨 위는 가볍고 달콤해요', c: 't_cream' }, '.'],
      clues: {
        l_brown: '불투명하고 걸쭉한 밀크 초콜릿색이다',
        l_whip: '하얀 크림이 봉긋하게 올라가 있다',
        t_choco: '진하고 달콤한 초콜릿 맛',
        t_vanilla: '차갑고 진한 바닐라 맛',
        t_thick: '아주 걸쭉하고 부드러움',
        t_cream: '맨 위는 가볍고 달콤함',
      },
      svg: { layers: [{ h: 0.66, color: '#a87556', clue: 'l_brown', thick: true }], dome: 'l_whip' },
      answer: [
        { k: 'choco', r: 1, clues: ['t_choco', 'l_brown'] },
        { k: 'icecream', r: 1, clues: ['t_vanilla', 't_thick'] },
        { k: 'milk', r: 1, clues: ['l_brown', 't_thick'] },
        { k: 'blend', r: 2, clues: ['t_thick', 'l_brown'] },
        { k: 'whipped', r: 3, clues: ['l_whip', 't_cream'] },
      ],
      hint2: '차갑고 진한 바닐라 맛은 우유만으로 날까요? 이렇게 걸쭉해지려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'matcha_shake', name: '말차 쉐이크', difficulty: 'hard',
      taste: [{ t: '쌉싸름한 풀 향', c: 't_grass' }, '이 ', { t: '차갑고 진한 바닐라 맛', c: 't_vanilla' }, '에 감싸여 있어요. ',
        { t: '아주 걸쭉하고 부드러워요', c: 't_thick' }, '.'],
      clues: {
        l_green: '불투명하고 걸쭉한 연한 초록색이다',
        l_peak: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각이 보이지 않는다',
        t_grass: '쌉싸름한 풀 향',
        t_vanilla: '차갑고 진한 바닐라 맛',
        t_thick: '아주 걸쭉하고 부드러움',
      },
      svg: { layers: [{ h: 0.7, color: '#b9cf8a', clue: 'l_green', thick: true }], peak: 'l_peak' },
      answer: [
        { k: 'matcha', r: 1, clues: ['t_grass', 'l_green'] },
        { k: 'icecream', r: 1, clues: ['t_vanilla', 't_thick'] },
        { k: 'milk', r: 1, clues: ['l_green', 't_thick'] },
        { k: 'blend', r: 2, clues: ['t_thick', 'l_peak'] },
      ],
      hint2: '차갑고 진한 바닐라 맛은 우유만으로 날까요? 윗면이 봉긋 솟을 만큼 걸쭉해지려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'peach_ade', name: '복숭아 에이드', difficulty: 'easy',
      taste: [{ t: '톡 쏘는 기포', c: 't_fizz' }, '와 함께 ', { t: '달콤하고 향긋한 복숭아 맛', c: 't_peach' }, '이 ',
        { t: '어느 모금이나 똑같아요', c: 't_even' }, '.'],
      clues: {
        l_peach: '위아래 모두 같은 맑은 살구색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        t_fizz: '톡 쏘는 기포',
        t_peach: '달콤하고 향긋한 복숭아 맛',
        t_even: '어느 모금이나 같은 맛',
      },
      svg: { layers: [{ h: 0.8, color: '#f7c49a', clue: 'l_peach' }], bubbles: 'l_bubble', ice: 'l_ice' },
      answer: [
        { k: 'peach_syrup', r: 1, clues: ['t_peach', 'l_peach'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_peach', 't_even'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
      ],
      hint2: '복숭아 아이스티와 비슷한 색인데 기포가 올라와요. 기포는 어떤 재료에서 생길까요? 색이 위아래 고르려면 어떤 동작이 필요할까요?',
    },
    {
      id: 'mango_yogurt_smoothie', name: '망고 요거트 스무디', difficulty: 'normal',
      taste: [{ t: '진하고 달콤한 망고 맛', c: 't_mango' }, '에 ', { t: '새콤한 요거트 맛', c: 't_sour' }, '이 어우러지고, ',
        { t: '끝맛은 고소하고 부드러워요', c: 't_soft' }, '. ', { t: '살얼음처럼 시원하고 사각사각해요', c: 't_cold' }, '.'],
      clues: {
        l_thick: '불투명하고 걸쭉한 연한 주황색이다',
        l_peak: '윗면이 뿔처럼 봉긋 솟아 있고 얼음 조각이 보이지 않는다',
        t_mango: '진하고 달콤한 망고 맛',
        t_sour: '새콤한 요거트 맛',
        t_soft: '끝맛은 고소하고 부드러움',
        t_cold: '살얼음처럼 시원하고 사각사각함',
      },
      svg: { layers: [{ h: 0.7, color: '#f7c37a', clue: 'l_thick', thick: true }], peak: 'l_peak' },
      answer: [
        { k: 'mango', r: 1, clues: ['t_mango', 'l_thick'] },
        { k: 'yogurt', r: 1, clues: ['t_sour', 'l_thick'] },
        { k: 'milk', r: 1, clues: ['t_soft', 'l_thick'] },
        { k: 'ice', r: 1, clues: ['t_cold', 'l_peak'] },
        { k: 'blend', r: 2, clues: ['l_peak', 'l_thick', 't_cold'] },
      ],
      hint2: '망고 스무디보다 색이 연하고 새콤한 맛이 나요. 새콤한 맛은 어떤 재료에서 올까요? 얼음 조각은 어디로 갔을까요?',
    },
  ];

  // 문제마다 시작하는 의뢰 한 줄 (2차 검토 P2). 정답 재료·동작은 적지 않는다.
  // lw·l: 배움 모드 손님과 주문, cw·c: 도전 모드 의뢰인과 의뢰
  // 2026-12-28: 프랜차이즈 크루 온보딩용 실제 매장 주문 말투로 다시 씀
  const REQUESTS = {
    lemonade: { lw: '점심 후 직장인', l: '점심 먹고 왔어요. 메뉴판 사진 속 이거 하나 주세요.', cw: '본사 품질 점검관', c: '대표 메뉴 맛이 매장마다 다르다는 민원입니다. 표준 레시피를 밝혀 주십시오.' },
    strawberry_latte: { lw: '대학생 손님', l: '메뉴판 사진이랑 똑같은 걸로 하나 테이크아웃이요.', cw: '신메뉴 개발팀', c: '시즌 메뉴 레시피 문서가 유실되었습니다. 사진만 보고 재현해 주십시오.' },
    choco_latte: { lw: '아이 엄마 손님', l: '아이랑 나눠 마시려고요. 사진에 있는 이걸로 주세요.', cw: '가맹점주', c: '폐점한 지점의 인기 메뉴를 되살리려 합니다. 레시피를 밝혀 주십시오.' },
    vanilla_latte: { lw: '출근길 직장인', l: '출근 전에 늘 마시는 거요. 메뉴판 사진 그대로 주세요.', cw: '미스터리 쇼퍼', c: '지난 방문 때 받은 한 잔입니다. 같은 레시피인지 확인해 주십시오.' },
    mango_smoothie: { lw: '키오스크 주문', l: '키오스크에서 사진 보고 골랐어요. 그대로 부탁드려요.', cw: '본사 메뉴 감사관', c: '판매량 1위 메뉴의 표준 레시피가 지점마다 다릅니다. 기준을 밝혀 주십시오.' },
    grapefruit_ade: { lw: '배달 주문', l: '[요청사항] 앱 사진이랑 똑같이 만들어 주세요.', cw: '고객센터 담당자', c: '사진과 다르다는 리뷰가 접수되었습니다. 원래 레시피를 밝혀 주십시오.' },
    einspanner: { lw: '단골 손님', l: '늘 먹던 그거요. 메뉴판 사진이랑 똑같이 부탁해요.', cw: '본사 바리스타 트레이너', c: '교육 자료에서 빠진 메뉴입니다. 사진만으로 레시피를 밝혀 주십시오.' },
    americano: { lw: '출근길 직장인', l: '바빠서요, 메뉴판 맨 위 사진 속 이거 하나요.', cw: '오픈 점검 매니저', c: '오픈 첫 잔의 기준 레시피를 확인합니다. 정확히 재현해 주십시오.' },
    cafe_latte: { lw: '회의 전 직장인', l: '회의 들어가기 전에요. 사진 속 이걸로 하나 주세요.', cw: '미스터리 쇼퍼', c: '방문 기록에 남은 사진 한 장입니다. 레시피를 밝혀 주십시오.' },
    honey_lemon_tea: { lw: '목이 잠긴 손님', l: '목이 좀 칼칼해서요. 메뉴판 사진 속 이거 주세요.', cw: '가맹점주', c: '단골들이 찾는 메뉴인데 담당 크루가 그만두었습니다. 레시피를 밝혀 주십시오.' },
    cafe_mocha: { lw: '야근 중 직장인', l: '오늘 야근이라서요. 사진에 나온 이걸로 부탁해요.', cw: '본사 품질 점검관', c: '레시피 카드와 다른 잔이 나간다는 제보입니다. 정확한 레시피를 밝혀 주십시오.' },
    strawberry_smoothie: { lw: '운동 후 손님', l: '운동 끝나고 왔어요. 사진이랑 똑같은 걸로 주세요.', cw: '신메뉴 개발팀', c: '시식회 사진만 남은 메뉴입니다. 레시피를 재구성해 주십시오.' },
    milk_tea: { lw: '대학생 손님', l: '친구가 추천한 거요. 메뉴판 사진 속 이걸로 주세요.', cw: '미스터리 쇼퍼', c: '지난주 받은 한 잔과 같은지 점검합니다. 레시피를 밝혀 주십시오.' },
    grapefruit_honey_tea: { lw: '단골 손님', l: '항상 마시는 그거요. 사진에 있는 그대로 부탁해요.', cw: '본사 메뉴 감사관', c: '인기 메뉴의 순서가 지점마다 다르다는 보고입니다. 기준을 밝혀 주십시오.' },
    banana_smoothie: { lw: '아침 거른 손님', l: '아침을 못 먹었어요. 사진 속 이거 하나 테이크아웃이요.', cw: '가맹점주', c: '아침 시간 대표 메뉴의 레시피 카드가 사라졌습니다. 재현해 주십시오.' },
    watermelon_juice: { lw: '키오스크 주문', l: '사진 보고 바로 골랐어요. 이대로 만들어 주세요.', cw: '시즌 메뉴 담당자', c: '작년 시즌 메뉴를 다시 출시합니다. 사진만 보고 레시피를 밝혀 주십시오.' },
    bubble_tea: { lw: 'SNS 보고 온 분', l: '인스타에서 본 이거요. 사진이랑 똑같이 주세요.', cw: '마케팅팀 담당자', c: 'SNS에서 화제가 된 메뉴입니다. 표준 레시피를 확인해 주십시오.' },
    affogato: { lw: '식사 후 손님', l: '식사 마치고 왔어요. 메뉴판 사진 속 이걸로 하나요.', cw: '본사 바리스타 트레이너', c: '교육용 시연 메뉴입니다. 사진만 보고 순서까지 재현해 주십시오.' },
    matcha_latte: { lw: '관광객 손님', l: '메뉴판 사진 보고 왔어요. 이거랑 똑같이 주세요.', cw: '미스터리 쇼퍼', c: '해외 고객 리뷰에 남은 한 잔입니다. 레시피를 밝혀 주십시오.' },
    cookie_shake: { lw: '학생 단체 손님', l: '다 같은 걸로요. 사진에 있는 이거 하나 먼저 주세요.', cw: '신메뉴 개발팀', c: '단종 메뉴 재출시 요청이 쏟아집니다. 레시피를 되살려 주십시오.' },
    iced_choco_milk: { lw: '아이 엄마 손님', l: '아이가 사진 보고 고른 거예요. 이대로 부탁해요.', cw: '가맹점주', c: '가족 손님이 자주 찾는 메뉴입니다. 레시피 카드를 다시 써 주십시오.' },
    strawberry_ade: { lw: '배달 주문', l: '[요청사항] 메뉴 사진이랑 똑같이 부탁드립니다.', cw: '고객센터 담당자', c: '배달 사진과 실물이 다르다는 문의입니다. 원래 레시피를 밝혀 주십시오.' },
    peach_iced_tea: { lw: '어르신 손님', l: '사진에 있는 이거 하나 주세요. 천천히 해도 돼요.', cw: '본사 품질 점검관', c: '기본 메뉴인데 맛이 제각각이라는 보고입니다. 표준을 밝혀 주십시오.' },
    mango_banana_smoothie: { lw: '점심 후 직장인', l: '점심 먹고 디저트 삼아요. 사진 속 이걸로 주세요.', cw: '본사 메뉴 감사관', c: '세트 메뉴 구성 음료의 레시피가 누락되었습니다. 밝혀 주십시오.' },
    brown_sugar_matcha: { lw: 'SNS 보고 온 분', l: '사진이 예뻐서 왔어요. 이거랑 똑같이 만들어 주세요.', cw: '마케팅팀 담당자', c: '광고 촬영에 쓴 한 잔입니다. 사진 그대로 재현해 주십시오.' },
    hot_americano: { lw: '새벽 출근 손님', l: '오픈하자마자 왔어요. 사진 속 이거 하나 주세요.', cw: '오픈 점검 매니저', c: '새벽 첫 주문의 기준 잔을 점검합니다. 정확히 재현해 주십시오.' },
    hot_latte: { lw: '출근길 직장인', l: '매일 시키는 그거요. 사진이랑 똑같이 부탁해요.', cw: '미스터리 쇼퍼', c: '출근 시간대 방문 기록의 한 잔입니다. 레시피를 밝혀 주십시오.' },
    hot_vanilla_latte: { lw: '비 오는 날 손님', l: '비가 와서 잠깐 들렀어요. 사진 속 이걸로 주세요.', cw: '가맹점주', c: '비 오는 날 매출 1위 메뉴입니다. 레시피 카드를 복원해 주십시오.' },
    hot_mocha: { lw: '외근 중 직장인', l: '외근 나왔다가 들렀어요. 메뉴판 사진 그대로 주세요.', cw: '본사 품질 점검관', c: '겨울 대표 메뉴의 점검 날입니다. 표준 레시피를 밝혀 주십시오.' },
    hot_milk_tea: { lw: '공부하는 손님', l: '오래 앉아 있을게요. 사진에 있는 이거 하나 주세요.', cw: '신메뉴 개발팀', c: '겨울 한정 메뉴의 개발 기록이 사라졌습니다. 재구성해 주십시오.' },
    caramel_latte: { lw: '오후 휴식 직장인', l: '오후에 당 떨어져서요. 사진 속 이걸로 부탁해요.', cw: '미스터리 쇼퍼', c: '오후 시간대 방문 때 받은 한 잔입니다. 레시피를 밝혀 주십시오.' },
    hot_caramel_latte: { lw: '야간 근무 손님', l: '야간 근무 들어가기 전이에요. 사진 그대로 주세요.', cw: '본사 바리스타 트레이너', c: '야간 크루 교육용 메뉴입니다. 사진만 보고 재현해 주십시오.' },
    hot_matcha_latte: { lw: '단골 손님', l: '오늘은 이걸로 할게요. 메뉴판 사진이랑 똑같이요.', cw: '본사 메뉴 감사관', c: '레시피 카드가 두 가지로 돌고 있습니다. 올바른 쪽을 밝혀 주십시오.' },
    green_grape_ade: { lw: '키오스크 주문', l: '사진 보고 눌렀어요. 화면에 나온 그대로 부탁해요.', cw: '시즌 메뉴 담당자', c: '여름 시즌 메뉴를 재출시합니다. 레시피를 밝혀 주십시오.' },
    choco_shake: { lw: '학생 손님', l: '친구 사 주려고요. 메뉴판 사진 속 이거 하나요.', cw: '가맹점주', c: '주말마다 찾는 메뉴인데 레시피가 전달되지 않았습니다. 밝혀 주십시오.' },
    matcha_shake: { lw: '관광객 손님', l: '가이드북 사진에 있던 거예요. 똑같이 부탁해요.', cw: '마케팅팀 담당자', c: '해외 매체에 소개된 메뉴입니다. 레시피를 확인해 주십시오.' },
    peach_ade: { lw: '배달 주문', l: '[요청사항] 사진처럼 예쁘게 부탁드려요.', cw: '고객센터 담당자', c: '주문 사진과 다르다는 후기가 이어집니다. 원래 레시피를 밝혀 주십시오.' },
    mango_yogurt_smoothie: { lw: '운동 후 손님', l: '필라테스 끝나고 왔어요. 사진 속 이걸로 주세요.', cw: '신메뉴 개발팀', c: '시식 평가 1위 메뉴입니다. 사진만 보고 레시피를 밝혀 주십시오.' },
    pearl_milk_tea: { lw: '대학생 손님', l: '수업 끝나고 왔어요. 사진이랑 똑같은 걸로 하나요.', cw: '본사 품질 점검관', c: '인기 메뉴의 넣는 순서가 제각각이라는 보고입니다. 기준을 밝혀 주십시오.' },
  };
  PROBLEMS.forEach(p => { p.request = REQUESTS[p.id]; });


  /* ---------- 6단계 과정 (2026-12-28: 대상이 프랜차이즈 크루 온보딩으로 바뀜) ----------
   * 레벨과 단계별 재료 열림을 없앴다. 작업대에는 재료 28개·조리 도구가 처음부터 늘 모두 놓인다.
   * 크루는 메뉴 분야별로 배운다: 앞 단계 메뉴를 모두 완성하면 다음 단계가 열린다. 한 단계 = 그 분야 메뉴 전부. */
  const COURSE = [
    { title: '기본 커피', ids: ['americano', 'hot_americano', 'cafe_latte', 'hot_latte', 'affogato', 'einspanner'] },
    { title: '시럽 커피', ids: ['hot_vanilla_latte', 'vanilla_latte', 'hot_caramel_latte', 'caramel_latte', 'cafe_mocha', 'hot_mocha'] },
    { title: '라떼', ids: ['strawberry_latte', 'iced_choco_milk', 'choco_latte', 'matcha_latte', 'hot_matcha_latte', 'brown_sugar_matcha'] },
    { title: '에이드', ids: ['lemonade', 'grapefruit_ade', 'strawberry_ade', 'green_grape_ade', 'peach_ade'] },
    { title: '차·밀크티', ids: ['honey_lemon_tea', 'peach_iced_tea', 'milk_tea', 'hot_milk_tea', 'bubble_tea', 'grapefruit_honey_tea', 'pearl_milk_tea'] },
    { title: '스무디·쉐이크', ids: ['watermelon_juice', 'mango_smoothie', 'banana_smoothie', 'mango_banana_smoothie', 'strawberry_smoothie', 'mango_yogurt_smoothie', 'matcha_shake', 'choco_shake', 'cookie_shake'] },
  ];
  // 음료별 어려움 rating: 한 단계 안에서 낮은 것부터 내고, 도전 모드 점수 배수에 쓴다
  const RATING = {
    // 2026-12-28 메뉴 개편: 일반 39개
    americano: 1, strawberry_latte: 1, lemonade: 1, honey_lemon_tea: 1, iced_choco_milk: 1, strawberry_ade: 1, watermelon_juice: 1, grapefruit_ade: 1,
    hot_americano: 1, peach_iced_tea: 1, green_grape_ade: 1, peach_ade: 1,
    cafe_latte: 2, choco_latte: 2, hot_matcha_latte: 2, matcha_shake: 2, mango_yogurt_smoothie: 2, banana_smoothie: 2, mango_smoothie: 2, strawberry_smoothie: 2, milk_tea: 2, mango_banana_smoothie: 2,
    matcha_latte: 2, bubble_tea: 2, affogato: 2, hot_latte: 2, hot_milk_tea: 2,
    grapefruit_honey_tea: 3, einspanner: 3, brown_sugar_matcha: 3, cookie_shake: 3, hot_vanilla_latte: 3, hot_caramel_latte: 3, choco_shake: 3,
    vanilla_latte: 4, caramel_latte: 4, cafe_mocha: 4, hot_mocha: 4, pearl_milk_tea: 4,
  };
  PROBLEMS.forEach(p => {
    p.rating = RATING[p.id];
    p.stage = COURSE.findIndex(c => c.ids.includes(p.id)) + 1; // 과정 단계 1~6
  });
  // 새 재료·도구 카드: 생김새·맛 특징만 쓰고 어느 음료에 쓰는지는 쓰지 않는다 (L5)
  const ITEM_CARD = {
    blacktea: '찻잎을 말린 것. 물에 오래 담글수록 붉은 갈색이 진해지고 떫은 향이 짙어져요.',
    grapefruit_syrup: '분홍빛 과육이 든 청. 새콤하면서 끝맛이 살짝 쌉싸름해요.',
    peach_syrup: '맑은 주황빛 시럽. 달콤하고 향긋한 복숭아 향이 나요.',
    green_grape_syrup: '연두빛 알갱이가 든 청. 새콤달콤하고 상큼한 포도 향이 나요.',
    melon_syrup: '선명한 초록 시럽. 달콤하고 진한 메론 향이 나요.',
    mango: '꽁꽁 얼린 노란 과일 조각. 아주 차갑고 진하게 달아요.',
    banana: '노란 껍질 속 하얀 과일. 부드럽고 달콤한 향이 나요.',
    watermelon: '초록 껍질 속 빨간 과일. 물이 많고 시원하게 달아요.',
    yogurt: '하얗고 고운 가루. 새콤한 요거트 맛이 나고 액체에 잘 녹아요.',
    blend: '재료를 잘게 부숴 걸쭉하게 만드는 동작. 덩어리와 얼음이 사라져요.',
    steep: '찻잎을 물에 담가 맛과 색을 우려내는 동작.',
    matcha: '고운 초록 가루. 풀 향이 나고 쌉싸름해요.',
    brown_sugar: '진한 갈색의 끈적한 시럽. 깊고 진한 단맛이 나고 무거워서 가라앉아요.',
    cream: '하얗고 묽은 크림. 그대로는 흐르지만 공기를 넣으면 쫀득해져요.',
    tapioca: '까맣고 동그란 알갱이. 쫀득쫀득 씹혀요.',
    cookie: '까만 초코 과자. 바삭하고 달콤하며 부스러기가 생겨요.',
    icecream: '하얗고 차가운 디저트. 진한 바닐라 맛이 나고 따뜻한 것에 닿으면 녹아요.',
  };
  const ratingLabel = r => '★'.repeat(r) + '☆'.repeat(4 - r);

  /* ---------- 레어 음료 5개: 도전 모드에서만, 다섯 개 중 무작위로 섞여 나온다 (2026-12-28) ---------- */
  const RARES = [
    {
      id: 'rare_strawberry_cream_soda', name: '딸기 크림 소다', rare: true, week: 1, rating: 2,
      taste: [{ t: '바닥 쪽은 진하고 달콤한 딸기 맛', c: 't_berry' }, '이고, ', { t: '위쪽은 톡 쏘는 기포', c: 't_fizz' }, '가 가득해요. ',
        { t: '맨 위는 차갑고 진한 바닐라 맛', c: 't_vanilla' }, '이 녹아내려요.'],
      clues: {
        l_red: '바닥에 진한 빨간 층이 가라앉아 있다',
        l_pink: '위는 맑고 연한 분홍색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        l_scoop: '맨 위에 동그란 하얀 덩어리가 떠 있다',
        t_berry: '바닥 쪽은 진한 딸기 맛',
        t_fizz: '위쪽은 톡 쏘는 기포',
        t_vanilla: '맨 위는 차갑고 진한 바닐라 맛',
      },
      svg: { layers: [{ h: 0.22, color: '#d8404f', clue: 'l_red', pulp: true }, { h: 0.5, color: '#f6d3da', clue: 'l_pink' }], bubbles: 'l_bubble', ice: 'l_ice', scoop: 'l_scoop' },
      answer: [
        { k: 'strawberry_syrup', r: 1, clues: ['l_red', 't_berry'] },
        { k: 'ice', r: 2, clues: ['l_ice'] },
        { k: 'soda', r: 3, clues: ['l_bubble', 'l_pink', 't_fizz'] },
        { k: 'icecream', r: 4, clues: ['l_scoop', 't_vanilla'] },
      ],
      hint2: '빨간색이 바닥에만 있어요. 섞었을까요? 기포는 어디서 왔고, 맨 위의 하얀 덩어리는 크림일까요, 다른 것일까요?',
    },
    {
      id: 'rare_matcha_affogato', name: '말차 아포가토', rare: true, week: 2, rating: 3, cup: 'espresso',
      taste: [{ t: '차갑고 달콤한 바닐라 맛', c: 't_vanilla' }, '과 ', { t: '쌉싸름하고 풀 향이 나는 맛', c: 't_matcha' }, '이 한 숟가락에 같이 와요. ',
        { t: '둘이 닿은 곳은 사르르 녹아 있어요', c: 't_melt' }, '.'],
      clues: {
        l_scoop: '동그란 하얀 덩어리가 작은 잔에 담겨 있다',
        l_drizzle: '하얀 덩어리 위로 초록 물줄기 자국이 흘러내려 있다',
        l_pool: '바닥에 진한 초록 액체가 조금 고여 있다',
        t_vanilla: '차갑고 달콤한 바닐라 맛',
        t_matcha: '쌉싸름하고 풀 향이 나는 맛',
        t_melt: '둘이 닿은 곳이 녹아 있음',
      },
      svg: { layers: [{ h: 0.18, color: '#5f8a2e', clue: 'l_pool' }], scoop: 'l_scoop', drizzle: 'l_drizzle', drizzleColor: '#5f8a2e' },
      answer: [
        { k: 'icecream', r: 1, clues: ['t_vanilla', 'l_scoop'] },
        { k: 'matcha', r: 2, clues: ['t_matcha', 'l_pool', 'l_drizzle', 't_melt'] },
      ],
      hint2: '아포가토와 닮았지만 커피가 아니에요. 쌉싸름하고 풀 향이 나는 초록 재료는 무엇일까요? 무엇을 먼저 담았을까요?',
    },
    {
      id: 'rare_matcha_cream_latte', name: '말차 크림 라떼', rare: true, week: 3, rating: 3,
      taste: [{ t: '첫 모금은 묵직하고 고소한 크림', c: 't_cream' }, ', 그 아래로 ', { t: '쌉싸름한 풀 향', c: 't_grass' }, '이 진하게 나고, ',
        { t: '끝으로 갈수록 부드러운 우유 맛', c: 't_milk' }, '이 이어져요.'],
      clues: {
        l_white: '맨 아래는 하얀 층이다',
        l_green: '가운데는 진한 초록 층이다',
        l_cream: '두툼한 하얀 크림층이 맨 위에 판판하게 떠 있다',
        l_line: '층과 층이 섞이지 않고 또렷이 나뉜다',
        l_ice: '투명한 얼음 조각이 보인다',
        t_cream: '첫 모금은 묵직하고 고소한 크림',
        t_grass: '쌉싸름한 풀 향',
        t_milk: '끝으로 갈수록 부드러운 우유 맛',
      },
      svg: { layers: [{ h: 0.42, color: '#f3ece0', clue: 'l_white' }, { h: 0.18, color: '#6f9a3a', clue: 'l_green' }, { h: 0.16, color: '#fbf6ea', clue: 'l_cream', thick: true }], boundary: 'l_line', ice: 'l_ice' },
      answer: [
        { k: 'ice', r: 1, clues: ['l_ice'] },
        { k: 'milk', r: 2, clues: ['l_white', 't_milk'] },
        { k: 'matcha', r: 3, clues: ['l_green', 't_grass'] },
        { k: 'cream', r: 4, clues: ['l_cream', 't_cream', 'l_line'] },
      ],
      hint2: '층이 세 개예요. 아이스 말차라떼와 아인슈페너를 떠올려 보세요. 맨 위 크림은 봉긋하지 않고 판판해요. 가벼운 것일수록 언제 부어야 할까요?',
    },
    {
      id: 'rare_melon_cream_soda', name: '메론 크림 소다', rare: true, week: 4, rating: 3,
      taste: [{ t: '톡 쏘는 기포', c: 't_fizz' }, '와 ', { t: '진하고 달콤한 메론 향', c: 't_melon' }, '이 ', { t: '처음부터 끝까지 똑같이', c: 't_even' }, ' 나요. ',
        { t: '맨 위는 차갑고 진한 바닐라 맛', c: 't_vanilla' }, '이 녹아내려요.'],
      clues: {
        l_green: '위아래 모두 같은 선명한 초록색이다',
        l_bubble: '투명한 기포가 계속 올라온다',
        l_ice: '투명한 얼음 조각이 떠 있다',
        l_scoop: '맨 위에 동그란 하얀 덩어리가 떠 있다',
        t_fizz: '톡 쏘는 기포',
        t_melon: '진하고 달콤한 메론 향',
        t_even: '처음부터 끝까지 같은 맛',
        t_vanilla: '맨 위는 차갑고 진한 바닐라 맛',
      },
      svg: { layers: [{ h: 0.72, color: '#6fcf78', clue: 'l_green' }], bubbles: 'l_bubble', ice: 'l_ice', scoop: 'l_scoop' },
      answer: [
        { k: 'melon_syrup', r: 1, clues: ['t_melon', 'l_green'] },
        { k: 'soda', r: 2, clues: ['l_bubble', 't_fizz'] },
        { k: 'stir', r: 3, clues: ['l_green', 't_even'] },
        { k: 'ice', r: 4, clues: ['l_ice'] },
        { k: 'icecream', r: 5, clues: ['l_scoop', 't_vanilla'] },
      ],
      hint2: '딸기 크림 소다와 닮았지만 색이 위아래 똑같아요. 섞은 다음에 아이스크림을 올렸을까요, 그 전에 올렸을까요?',
    },
    {
      id: 'rare_choco_parfait', name: '초코 파르페', rare: true, week: 5, rating: 4,
      taste: [{ t: '바닥에는 바삭한 초코 쿠키', c: 't_cookie' }, '가 깔려 있고, ', { t: '차갑고 진한 바닐라 맛', c: 't_vanilla' }, ' 위로 ',
        { t: '달콤 쌉싸름한 초콜릿 소스', c: 't_choco' }, '가 흘러요. ', { t: '맨 위는 가볍고 달콤해요', c: 't_cream' }, '.'],
      clues: {
        l_crumbs: '바닥에 까만 쿠키 부스러기가 소복이 깔려 있다',
        l_scoop: '가운데에 동그란 하얀 덩어리가 있다',
        l_drizzle: '하얀 덩어리 위로 진한 갈색 물줄기가 흘러내려 있다',
        l_whip: '맨 위에 하얀 크림이 봉긋하게 올라가 있다',
        t_cookie: '바닥의 바삭한 초코 쿠키',
        t_vanilla: '차갑고 진한 바닐라 맛',
        t_choco: '달콤 쌉싸름한 초콜릿 소스',
        t_cream: '맨 위는 가볍고 달콤함',
      },
      svg: { layers: [{ h: 0.3, color: '#3a2a22', clue: 'l_crumbs', thick: true, pulp: true, pulpColor: '#1d1410' }], scoop: 'l_scoop', drizzle: 'l_drizzle', drizzleColor: '#5b321c', dome: 'l_whip' },
      answer: [
        { k: 'cookie', r: 1, clues: ['l_crumbs', 't_cookie'] },
        { k: 'icecream', r: 2, clues: ['l_scoop', 't_vanilla'] },
        { k: 'choco', r: 3, clues: ['l_drizzle', 't_choco'] },
        { k: 'whipped', r: 4, clues: ['l_whip', 't_cream'] },
      ],
      hint2: '아래에서 위로 층을 하나씩 세어 보세요. 갈색 물줄기는 하얀 덩어리보다 먼저 들어갔을까요, 나중에 들어갔을까요?',
    },
  ];
  // 2026-12-28: 프랜차이즈 크루 온보딩용 실제 매장 주문 말투로 다시 씀
  const RARE_REQUESTS = {
    rare_strawberry_cream_soda: { lw: '', l: '', cw: '🌟 레어 · 창업주의 비밀 노트', c: '창업 초기 간판 메뉴입니다. 빛바랜 사진 한 장으로 레시피를 밝혀 주십시오.' },
    rare_matcha_affogato: { lw: '', l: '', cw: '🌟 레어 · 해외 제휴 매장', c: '제휴 매장에서만 팔던 한정 메뉴입니다. 레시피를 재현해 주십시오.' },
    rare_matcha_cream_latte: { lw: '', l: '', cw: '🌟 레어 · 은퇴한 수석 바리스타', c: '수석 바리스타만 만들던 세 겹 음료입니다. 레시피를 밝혀 주십시오.' },
    rare_melon_cream_soda: { lw: '', l: '', cw: '🌟 레어 · 1호점 기록 보관실', c: '1호점 개업 기념 메뉴입니다. 남은 사진 한 장으로 재현해 주십시오.' },
    rare_choco_parfait: { lw: '', l: '', cw: '🌟 레어 · 본사 기념일 위원회', c: '기념일에만 내던 높다란 한 잔입니다. 층마다 무엇이 있는지 밝혀 주십시오.' },
  };
  RARES.forEach(p => { p.request = RARE_REQUESTS[p.id]; p.stage = 0; }); // 레어는 과정에 속하지 않는다

  /* 대시보드·저장소가 쓰던 이름을 과정에 맞춰 둔다: '주차' 자리에 6단계가 들어간다 */
  const WEEK_COUNT = COURSE.length;
  const WEEK_STAGE = COURSE.map((_, i) => i + 1);
  const WEEK_TITLE = COURSE.map(c => c.title);
  const defaultWeeks = () => COURSE.map(c => c.ids.slice());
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
    vanilla_syrup: ['honey', 'cream', 'caramel_syrup'],
    caramel_syrup: ['vanilla_syrup', 'honey', 'brown_sugar'],
    green_grape_syrup: ['lemon_syrup', 'melon_syrup'],
    melon_syrup: ['green_grape_syrup', 'matcha'],
    honey: ['vanilla_syrup', 'lemon_syrup', 'brown_sugar'],
    choco: ['brown_sugar', 'espresso', 'cookie'],
    brown_sugar: ['choco', 'honey', 'blacktea'],
    espresso: ['blacktea', 'choco', 'brown_sugar'],
    blacktea: ['espresso', 'brown_sugar'],
    milk: ['yogurt', 'cream', 'water'],
    water: ['soda', 'milk'],
    soda: ['water'],
    matcha: ['melon_syrup', 'espresso'],
    mango: ['banana', 'peach_syrup'],
    banana: ['mango', 'yogurt'],
    watermelon: ['strawberry_syrup', 'grapefruit_syrup'],
    yogurt: ['milk', 'cream', 'banana'],
    cream: ['milk', 'whipped', 'yogurt'],
    whipped: ['cream', 'icecream'],
    icecream: ['whipped', 'cream'],
    tapioca: ['cookie', 'choco'],
    cookie: ['choco', 'tapioca'],
    lemon_slice: ['lemon_syrup'],
    ice: ['water'],
  };
  // 장식: 2026-12-25 4장 확인에서 "빠뜨려도 정답" 규칙을 없앴다. 지금은 후보 고르기 참고용 목록이다.
  const DECOR = ['lemon_slice', 'whipped'];

  return { stepKey, keyType, keyName, stepName, subOf, INGREDIENT_GROUPS, ACTIONS, ITEMS, PROBLEMS, RARES, CONFUSE, DECOR, COURSE, ITEM_CARD, ratingLabel,
    WEEK_COUNT, WEEK_STAGE, WEEK_TITLE, defaultWeeks, CHALLENGE_SEC, RATING_MULT, RARE_MULT };
})();
