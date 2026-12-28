/* 「한 잔의 단서」 화면과 흐름
 * 결정 출처: CLAUDE.md, game-design.md (T1~T15, 2~4차 검토)
 */
(function () {
  const G = window.GAME_DATA;
  const { INGREDIENT_GROUPS, ACTIONS, ITEMS, PROBLEMS, RARES, CONFUSE, LEVEL_AT, LEVEL_SHELF, ITEM_CARD, levelOf, ratingLabel,
    WEEK_COUNT, WEEK_STAGE, WEEK_TITLE, CHALLENGE_SEC } = G;
  const app = document.getElementById('app');
  const navEl = document.getElementById('nav');

  const HINTS_PER_PROBLEM = 2; // 배움 모드에만 (4차 검토 3장)

  // 모드별로 다른 것은 진행 방식·힌트·말투·결과 표시뿐이다 (CLAUDE.md 대상과 모드)
  const COPY = {
    learn: {
      modeName: '배움 모드',
      findGuide: '그림의 여러 부분과 맛 설명 문장을 눌러서 단서를 찾아보세요.',
      cluesTitle: '내가 찾은 단서',
      noClues: '아직 찾은 단서가 없어요. 그림이나 문장을 눌러 볼까요?',
      recipeTitle: '내가 만드는 한 잔',
      recipeEmpty: '위 선반에서 재료와 도구를 넣는 순서대로 눌러 보세요.',
      submit: '음료 완성하기',
      notYet: '아직 완성되지 않았어요. 두 잔을 비교해 볼까요?',
      reactions: ['와, 사진이랑 똑같아요! 고마워요!', '바로 이 맛이에요! 최고예요!', '우아, 정말 똑같아요. 잘 마실게요!'],
      solved: '음료 완성!',
      reveal: n => `이 음료는 「${n}」였어요.`,
      reflectQ: '이 음료에서 가장 결정적인 단서는 무엇이었나요?',
      next: '다음 음료로',
      finish: '이번 과제 마치기',
      hintPlace: '반짝이는 곳을 살펴보세요. 아직 찾지 못한 단서가 있어요.',
      aiTitle: '내 생각 피드백',
    },
    challenge: {
      modeName: '도전 모드',
      findGuide: '현장(그림)과 진술(맛 설명)을 조사해 단서를 확보하십시오.',
      cluesTitle: '확보한 단서',
      noClues: '확보한 단서가 없습니다. 현장과 진술을 조사하십시오.',
      recipeTitle: '레시피 재현하기',
      recipeEmpty: '위 선반에서 재료와 도구를 투입 순서대로 고르십시오.',
      submit: '제출하고 다음 사건',
      aiTitle: '추리 피드백',
    },
  };

  const S = { player: null, group: null, mode: null, round: null, play: null, run: null, admin: null };
  const C = () => COPY[S.mode || 'learn'];

  /* ---------- 공통 도구 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const byId = id => PROBLEMS.find(p => p.id === id) || RARES.find(p => p.id === id);
  const josa = (n, a, b) => ([2, 4, 5, 9].includes(n % 10) ? b : a); // 숫자 뒤 이/가

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2400);
  }
  function modal(html, onMount) {
    closeModal();
    const w = document.createElement('div');
    w.className = 'modal-wrap';
    w.innerHTML = `<div class="modal paper">${html}</div>`;
    document.body.appendChild(w);
    w.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModal));
    if (onMount) onMount(w);
  }
  function closeModal() { document.querySelectorAll('.modal-wrap').forEach(x => x.remove()); }

  function renderNav() {
    navEl.innerHTML = `
      ${S.player ? `<span class="who small">👤 ${esc(S.player.nickname)} · ${esc(S.player.groupKey)}</span>
        <button class="link" data-go="settings">⚙️ 개인 설정</button>
        <button class="link" data-go="home">🏠 모드 고르기</button>
        <button class="link" data-go="library">📒 레시피 수첩</button>` : ''}
      <button class="link" data-go="admin">관리자</button>`;
  }
  navEl.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if ((S.play || S.run) && !confirm('지금 하던 것을 그만둘까요?')) return;
    stopTimer(); S.play = null; S.run = null; S.round = null;
    if (b.dataset.go === 'library') showLibrary();
    if (b.dataset.go === 'home') showHome();
    if (b.dataset.go === 'admin') showAdmin();
    if (b.dataset.go === 'settings') { showHome(); showSettings(); }
  });
  document.getElementById('brand').addEventListener('click', () => {
    if ((S.play || S.run) && !confirm('지금 하던 것을 그만두고 처음으로 갈까요?')) return;
    stopTimer(); S.play = null; S.run = null; S.round = null;
    S.player ? showHome() : showStart();
  });

  /* ---------- 진행: 모은 음료·레벨·주차 (L1·L2, M3, 5·6장) ---------- */
  // 모은 음료(선명한 카드) = 배움 모드에서 완성했거나 도전 모드 한 잔 점수 80점 이상. 레어는 레벨에 넣지 않는다.
  const isCollected = r => r.solved || (r.cupScore != null && r.cupScore >= 80);
  async function loadProgress() {
    let recs = [];
    try { recs = await window.Store.myRecords(S.player); } catch (e) { toast('기록을 불러오지 못했어요: ' + e.message); }
    const got = new Set(), rareGot = new Set(), met = new Set();
    recs.forEach(r => {
      if (r.rare) { if (isCollected(r)) rareGot.add(r.problemId); else met.add(r.problemId); return; }
      if (isCollected(r)) got.add(r.problemId); else if (r.mode === 'challenge') met.add(r.problemId);
    });
    return { recs, got, rareGot, met, level: levelOf(got.size) };
  }
  function currentWeek(group) {
    const [y, m, d] = String(group.startDate).split('-').map(Number);
    const start = new Date(y, (m || 1) - 1, d || 1);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const days = Math.floor((now - start) / 86400000);
    if (!(days >= 0)) return 1;
    return Math.min(WEEK_COUNT, Math.floor(days / Math.max(1, group.weekDays || 7)) + 1);
  }
  // 과제는 주차 순서대로 푼다. 밀린 학생에게는 아직 끝내지 않은 가장 앞 주가 먼저 나온다. 이번 주 과제까지 끝내야 도전이 열린다 (6장)
  function weekInfo(group, prog) {
    const cur = currentWeek(group);
    const doneCount = w => group.weeks[w - 1].filter(id => prog.got.has(id)).length;
    let assign = null;
    for (let w = 1; w <= cur; w++) if (doneCount(w) < group.weeks[w - 1].length) { assign = w; break; }
    return { cur, assign, doneCount, challengeOpen: assign === null };
  }

  /* ---------- 시작: 로그인 · 처음 가입하기 (2026-12-28 운영자 발급 방식) ---------- */
  // 테스트용: 시연 모드(Supabase 설정 없음)일 때 demo01로 바로 들어가는 버튼을 보여 준다. 공개 전에 false로 바꾼다.
  const TEST_ENTRY = true;
  function showStart(tab) {
    S.player = null; S.group = null; S.mode = null;
    tab = tab || 'login';
    renderNav();
    const demo = !window.Store.live;
    app.innerHTML = `
      <section class="start">
        <div class="sign wood">
          <p class="sign-sub">단서를 모아 한 잔을 완성하는 추리 다방</p>
          <h1>한 잔의 단서</h1>
        </div>
        <p class="lead">음료의 생김새와 맛 설명에 숨은 단서를 찾아, 어떤 재료를 어떤 순서로 넣고 어떻게 만들었는지 추리해 보세요.</p>
        <div class="enter paper">
          <div class="tabs enter-tabs">
            <button class="tab ${tab === 'login' ? 'on' : ''}" data-etab="login">🔑 로그인</button>
            <button class="tab ${tab === 'join' ? 'on' : ''}" data-etab="join">✏️ 처음 가입하기</button>
          </div>
          ${tab === 'login' ? `
          <form id="f">
            <p class="small">학생 아이디와 내가 정한 비밀번호로 들어와요.</p>
            <label>학생 아이디 <input name="uid" required maxlength="20" autocomplete="username" autocapitalize="none" placeholder="${demo ? '시연용: demo01' : '예: t1_01'}"></label>
            <label>비밀번호 <input name="pw" type="password" required autocomplete="current-password"></label>
            <p class="err" id="err"></p>
            <div class="row">
              ${TEST_ENTRY && demo ? '<button type="button" class="btn ghost" id="quick">테스트로 바로 들어가기 (demo01)</button>' : ''}
              <button class="btn primary">로그인</button>
            </div>
          </form>` : `
          <form id="f">
            <p class="small">선생님께 받은 <b>그룹 키</b>와 <b>학생 아이디</b>로 처음 한 번만 가입해요. 비밀번호와 친구들에게 보일 <b>닉네임</b>을 정해 주세요. 진짜 이름은 적지 않아요.</p>
            <label>그룹 키 <input name="key" required maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="${demo ? '시연용: DEMO24' : '예: TEST01'}"></label>
            <label>학생 아이디 <input name="uid" required maxlength="20" autocomplete="username" autocapitalize="none" placeholder="${demo ? '시연용: demo02' : '예: t1_01'}"></label>
            <label>비밀번호 (6자 이상) <input name="pw" type="password" required minlength="6" autocomplete="new-password"></label>
            <label>비밀번호 한 번 더 <input name="pw2" type="password" required minlength="6" autocomplete="new-password"></label>
            <label>닉네임 <input name="nick" required maxlength="12" autocomplete="off" placeholder="예: 별빛탐정"></label>
            <p class="err" id="err"></p>
            <div class="row"><button class="btn primary">가입하고 들어가기</button></div>
          </form>`}
        </div>
        <p class="small muted">아이디가 없으면 선생님께 물어보세요. 로그인한 뒤에 배움 모드와 도전 모드 중 하나를 골라요.</p>
      </section>`;
    app.querySelectorAll('[data-etab]').forEach(b => b.onclick = () => showStart(b.dataset.etab));
    const err = m => { app.querySelector('#err').textContent = m; };
    const enterAs = async p => { S.player = p; S.group = await window.Store.getGroup(p.groupKey); showHome(); };
    const f = app.querySelector('#f');
    f.onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(f);
      const btn = f.querySelector('.btn.primary'); btn.disabled = true;
      try {
        if (tab === 'login') await enterAs(await window.Store.login(fd.get('uid'), fd.get('pw')));
        else {
          if (fd.get('pw') !== fd.get('pw2')) throw new Error('비밀번호 두 칸이 서로 달라요.');
          const p = await window.Store.activate(fd.get('key'), fd.get('uid'), fd.get('pw'), fd.get('nick'));
          toast('가입했어요! 다음부터는 아이디와 비밀번호로 로그인해요.');
          await enterAs(p);
        }
      } catch (ex) { err(ex.message); btn.disabled = false; }
    };
    const q = app.querySelector('#quick');
    if (q) q.onclick = async () => {
      try { await enterAs(await window.Store.login('demo01', 'test1234')); }
      catch (e) { await enterAs(await window.Store.activate('DEMO24', 'demo01', 'test1234', '테스트')); }
    };
  }

  /* ---------- 개인 설정: 닉네임 바꾸기 · 로그아웃 ---------- */
  function showSettings() {
    modal(`<h3>⚙️ 개인 설정</h3>
      <p class="small muted">학생 아이디: <b>${esc(S.player.userId || '')}</b> · 그룹 ${esc(S.player.groupKey)}</p>
      <label>닉네임 <input id="nick" maxlength="12" value="${esc(S.player.nickname)}"></label>
      <p class="err" id="nerr"></p>
      <div class="row"><button class="btn ghost" id="logout">로그아웃</button><button class="btn ghost" data-close>닫기</button><button class="btn primary" id="save">닉네임 저장</button></div>`, m => {
      m.querySelector('#save').onclick = async () => {
        try { S.player.nickname = await window.Store.setNickname(S.player, m.querySelector('#nick').value); closeModal(); toast('닉네임을 바꿨어요.'); showHome(); }
        catch (e) { m.querySelector('#nerr').textContent = e.message; }
      };
      m.querySelector('#logout').onclick = async () => { await window.Store.logout(); closeModal(); showStart(); };
    });
  }

  /* ---------- 모드 고르기 (M1·M2·M3·6장) ---------- */
  async function showHome() {
    if (!S.player) return showStart();
    S.mode = null;
    renderNav();
    app.innerHTML = '<section class="home"><p class="muted">불러오는 중…</p></section>';
    S.group = await window.Store.getGroup(S.player.groupKey);
    const prog = await loadProgress();
    const wi = weekInfo(S.group, prog);
    const learnWeek = wi.assign || wi.cur;
    const next = LEVEL_AT[prog.level];
    app.innerHTML = `
      <section class="home">
        <div class="shelf-head wood"><h2>☕ 어서 오세요, ${esc(S.player.nickname)} 탐정님</h2><span>${wi.cur}주 차 · ${esc(WEEK_TITLE[wi.cur - 1])} · 레벨 ${prog.level}${next != null ? ` (다음 레벨까지 ${next - prog.got.size}잔)` : ''}</span></div>
        <div class="mode-cards">
          <button class="mode-card paper tilt-l" data-mode="learn">
            <span class="pin"></span>
            <span class="mode-icon">🌱</span>
            <strong>배움 모드</strong>
            <span class="mode-who">${learnWeek}주 차 과제 ${wi.doneCount(learnWeek)} / ${S.group.weeks[learnWeek - 1].length}</span>
            <span class="mode-desc">${wi.assign ? (wi.assign < wi.cur ? `아직 끝내지 않은 ${wi.assign}주 차 과제부터 이어서 풀어요.` : '이번 주 과제를 풀어요.') : '이번 주 과제를 모두 끝냈어요! 다시 풀어 볼 수도 있어요.'}<br>시간 제한 없이, 힌트를 보며 끝까지 추리해요.</span>
          </button>
          <button class="mode-card paper tilt-r ${wi.challengeOpen ? '' : 'locked'}" data-mode="challenge" ${wi.challengeOpen ? '' : 'aria-disabled="true"'}>
            <span class="pin"></span>
            <span class="mode-icon">${wi.challengeOpen ? '🔍' : '🔒'}</span>
            <strong>도전 모드</strong>
            <span class="mode-who">${wi.challengeOpen ? '3분 사건 해결 · 그룹 순위' : `${wi.cur}주 차 배움 과제를 끝내면 열려요`}</span>
            <span class="mode-desc">3분 동안 사건을 최대한 정확하게 풀어 점수를 모아요.<br>힌트 없음 · 이번 주 레어 음료가 숨어 있어요 🌟</span>
          </button>
        </div>
        <div class="week-strip">${S.group.weeks.map((ids, i) => {
          const w = i + 1, d = wi.doneCount(w);
          return `<div class="week-chip ${w === wi.cur ? 'cur' : ''} ${d === ids.length ? 'done' : ''} ${w > wi.cur ? 'future' : ''}"><b>${w}주</b><span>${esc(WEEK_TITLE[i])}</span><i>${w > wi.cur ? '🔒' : `${d}/${ids.length}`}</i></div>`;
        }).join('')}</div>
        <div class="row"><button class="btn ghost" id="out">로그아웃</button></div>
      </section>`;
    app.querySelector('#out').onclick = async () => { await window.Store.logout(); showStart(); };
    app.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.mode === 'learn') return startLearn(prog, wi);
      if (!wi.challengeOpen) return toast(`${wi.assign}주 차 배움 과제를 먼저 끝내면 도전 모드가 열려요.`);
      startChallenge(prog, wi);
    }));
  }

  /* ---------- 작업대 재료 후보 (L4·P4) ---------- */
  // 레벨별 개수(8·12·16·20), 열린 재료 안에서. 정답 재료 + 비슷한 재료(헷갈리는 짝 → 같은 묶음 → 무작위).
  // 열린 단계 = max(개인 레벨, 음료 단계): 선생님이 주차표를 바꿔도 정답 재료·도구가 늘 작업대에 있게 한다.
  function buildShelf(problem, open) {
    const all = INGREDIENT_GROUPS.flatMap(g => g.items.map(i => i.id)).filter(k => ITEMS[k].stage <= open);
    const size = LEVEL_SHELF[open - 1];
    const need = problem.answer.map(a => a.k).filter(k => ITEMS[k].type === 'ing');
    const groupOf = k => INGREDIENT_GROUPS.findIndex(g => g.items.some(i => i.id === k));
    const needGroups = new Set(need.map(groupOf));
    const rank = all.filter(k => !need.includes(k)).map(k => ({
      k,
      v: (need.some(n => (CONFUSE[n] || []).includes(k)) ? 3 : 0) + (needGroups.has(groupOf(k)) ? 1 : 0) + Math.random() * 0.9,
    })).sort((a, b) => b.v - a.v);
    return new Set([...need, ...rank.slice(0, Math.max(0, size - need.length)).map(r => r.k)]);
  }
  function newPlay(problem, level) {
    const open = Math.max(level, problem.stage || 1);
    return {
      problem, open, shelf: buildShelf(problem, open), steps: [], found: [], hintLog: [], usedPlace: false, usedQuestion: false,
      attempts: [], wrongAttempts: 0, startedAt: Date.now(), tab: 'ing',
    };
  }

  /* ---------- 배움 모드: 주차표 과제 (M3·6장) ---------- */
  function startLearn(prog, wi) {
    S.mode = 'learn';
    const w = wi.assign || wi.cur;
    const ids = S.group.weeks[w - 1];
    let todo = ids.filter(id => !prog.got.has(id));
    const replay = !todo.length;
    if (replay) todo = ids.slice();
    const problems = todo.map(byId).filter(Boolean).sort((a, b) => a.rating - b.rating);
    S.round = { week: w, total: ids.length, doneBefore: ids.length - (replay ? ids.length : todo.length), replay, problems, idx: 0, results: [], level: prog.level, startCount: prog.got.size };
    startProblem();
  }
  function startProblem() {
    S.play = newPlay(S.round.problems[S.round.idx], S.round.level);
    renderPlay();
  }

  /* ---------- 문제 풀기 화면 (두 모드 공통) ---------- */
  function renderPlay() {
    renderNav();
    const P = S.play, pr = P.problem, c = C(), learn = S.mode === 'learn';
    const hintsLeft = HINTS_PER_PROBLEM - P.hintLog.length;

    const taste = pr.taste.map(seg => typeof seg === 'string'
      ? esc(seg)
      : `<span class="taste-clue${P.found.some(f => f.id === seg.c) ? ' found' : ''}" data-clue="${seg.c}" tabindex="0" role="button">${esc(seg.t)}</span>`).join('');

    const clueCards = P.found.length ? P.found.map((f, i) => `<div class="clue-card memo ${f.id.startsWith('l_') ? 'look' : 'taste'}" data-card="${f.id}" style="--r:${((i * 37) % 7) - 3}deg">
        <span class="clue-no">${i + 1}</span><span class="clue-kind">${f.id.startsWith('l_') ? '👁 생김새' : '👅 맛'}</span>
        <span class="clue-text">${esc(pr.clues[f.id])}</span></div>`).join('') : `<p class="muted small">${c.noClues}</p>`;

    const icon = k => window.Icons.get(k);
    const stepRows = P.steps.length ? P.steps.map((s, i) => `
      <li class="step" data-step="${i}">
        <div class="step-top">
          <span class="step-no">${i + 1}</span>
          <span class="step-ico">${icon(s.k)}</span>
          <span class="step-name ${ITEMS[s.k].type}">${esc(ITEMS[s.k].name)}</span>
          <span class="step-tools">
            <button class="icon" data-act="up" title="앞으로" ${i === 0 ? 'disabled' : ''}>◀</button>
            <button class="icon" data-act="down" title="뒤로" ${i === P.steps.length - 1 ? 'disabled' : ''}>▶</button>
            <button class="icon" data-act="del" title="빼기">✕</button>
          </span>
        </div>
      </li>`).join('') : `<li class="muted small empty-recipe">${c.recipeEmpty}</li>`;

    const inRecipe = k => P.steps.some(s => s.k === k);
    const tile = it => `<button class="tile${inRecipe(it.id) ? ' on' : ''}${ITEMS[it.id].type === 'act' ? ' tool' : ''}" data-add="${it.id}" title="${esc(it.name)}">${icon(it.id)}<span>${esc(it.name)}</span></button>`;
    const palette = P.tab === 'ing'
      ? INGREDIENT_GROUPS.map(g => {
          const items = g.items.filter(it => P.shelf.has(it.id));
          return items.length ? `<div class="tile-group"><span class="tile-title">${g.name}</span><div class="tile-row">${items.map(tile).join('')}</div></div>` : '';
        }).join('')
      : `<div class="tile-group"><span class="tile-title">조리 도구를 눌러 동작을 더해요</span><div class="tile-row">${ACTIONS.filter(a => ITEMS[a.id].stage <= P.open).map(tile).join('')}</div></div>`;

    const clueTotal = Object.keys(pr.clues).length;
    const rq = pr.request;
    const requestHTML = rq ? (learn
      ? `<div class="request memo"><span class="rq-who">🙋 손님 ${esc(rq.lw)}</span><p>“${esc(rq.l)}”</p></div>`
      : `<div class="request memo case ${pr.rare ? 'rare' : ''}"><span class="rq-who">📁 의뢰인 · ${esc(rq.cw)}</span><p>${esc(rq.c)}</p></div>`) : '';

    const head = learn
      ? `<span>🌱 ${c.modeName}</span>
          <strong>${S.round.week}주 차 과제 · 오늘의 음료</strong>
          <span class="tag rating" title="어려움 rating ${pr.rating}">${ratingLabel(pr.rating)}</span>
          <span class="progress">${S.round.replay ? '다시 풀기' : `과제 ${S.round.doneBefore + S.round.results.length} / ${S.round.total} 완료`}</span>
          <span class="timer calm">시간 제한 없음</span>`
      : `<span>🔍 ${c.modeName}</span>
          <strong>사건 파일 #${S.run.cups.length + 1}${pr.rare ? ' 🌟' : ''}</strong>
          <span class="tag rating" title="어려움 rating ${pr.rating}">${ratingLabel(pr.rating)}</span>
          <span class="progress">제출 ${S.run.cups.length}잔</span>
          <span class="timer" id="timer">${mmss(Math.max(0, S.run.left))}</span>`;

    app.innerHTML = `
      <section class="play">
        <div class="play-head wood">${head}</div>
        <div class="play-body">
          <div class="col scene-col">
            <div class="paper scene">
              ${requestHTML}
              <p class="guide">🔎 ${c.findGuide} <span class="clue-meter">단서 <b>${P.found.length}</b> / ${clueTotal}</span></p>
              <div class="drink-box">${window.DrinkSVG.render(pr, { found: P.found.map(f => f.id) })}</div>
              <blockquote class="taste">${taste}</blockquote>
            </div>
            <div class="board">
              <h3>📌 ${c.cluesTitle} <span class="count">${P.found.length} / ${clueTotal}</span></h3>
              <div class="clue-cards">${clueCards}</div>
            </div>
          </div>
          <div class="col bench-col">
            <div class="workbench">
              <div class="wb-wall">
                <span class="wb-sign">☕ 나만의 작업대</span>
                <span class="wb-lamp"></span>
                <button class="wb-reset" id="reset" ${P.steps.length ? '' : 'disabled'} title="넣은 재료와 동작을 모두 비워요">🧽 잔 비우기</button>
                <div class="mix-stage">${window.MixSVG.render(P.steps, ITEMS, { animate: P.animate, formal: !learn })}</div>
              </div>
              <div class="wb-counter"><p class="mix-caption${P.animate ? ' fresh' : ''}">${esc(window.MixSVG.simulate(P.steps, ITEMS, !learn).caption || '아래 재료를 눌러 잔을 채워 보세요')}</p></div>
              <div class="wb-scroll">
              <div class="wb-shelf">
                <div class="tabs">
                  <button class="tab${P.tab === 'ing' ? ' on' : ''}" data-tab="ing">🫙 재료</button>
                  <button class="tab${P.tab === 'act' ? ' on' : ''}" data-tab="act">🥄 조리 도구</button>
                </div>
                <div class="pal-body">${palette}</div>
              </div>
              <div class="wb-recipe bench-recipe">
                <h3>🧾 ${c.recipeTitle}</h3>
                <ol class="steps">${stepRows}</ol>
              </div>
              </div>
            </div>
          </div>
          <div class="col board-col">
            <div class="wb-recipe side-recipe paper">
                <h3>🧾 ${c.recipeTitle}</h3>
                <ol class="steps">${stepRows}</ol>
              </div>
            <div class="play-actions">
              ${learn ? `<button class="btn ghost" id="hint" ${hintsLeft <= 0 ? 'disabled' : ''}>💡 힌트 (${hintsLeft}/${HINTS_PER_PROBLEM})</button>` : '<span class="small muted">도전 모드에는 힌트가 없어요. 한 잔에 한 번만 제출해요.</span>'}
              <button class="btn primary" id="submit" ${P.steps.length ? '' : 'disabled'}>${c.submit}</button>
            </div>
            ${learn && P.attempts.length ? `<p class="small muted">제출 ${P.attempts.length}회</p>` : ''}
          </div>
        </div>
      </section>`;
    P.animate = false;
    bindPlay();
  }

  function discover(id) {
    const P = S.play;
    if (!P.found.some(f => f.id === id)) {
      P.found.push({ id, at: Math.round((Date.now() - P.startedAt) / 1000) });
      toast(`단서 발견: ${P.problem.clues[id]}`);
      renderPlay();
    } else {
      const card = app.querySelector(`[data-card="${id}"]`);
      if (card) { card.classList.add('pulse'); setTimeout(() => card.classList.remove('pulse'), 700); }
    }
  }

  function bindPlay() {
    const P = S.play;
    app.querySelectorAll('.clue-area, .taste-clue').forEach(el => {
      const go = () => discover(el.dataset.clue);
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    // 단서가 없는 곳을 누르면 돋보기가 짧게 반응한다. 단서 위치는 알려 주지 않는다 (2차 검토 P5)
    const scene = app.querySelector('.scene');
    scene.querySelectorAll('.drink-box, .taste').forEach(zone => zone.addEventListener('click', e => {
      if (e.target.closest('.clue-area, .taste-clue')) return;
      const box = scene.getBoundingClientRect();
      const m = document.createElement('span');
      m.className = 'miss-mag';
      m.innerHTML = '🔍<i>여긴 특별한 게 없어요</i>';
      m.style.left = `${e.clientX - box.left}px`;
      m.style.top = `${e.clientY - box.top}px`;
      scene.appendChild(m);
      setTimeout(() => m.remove(), 900);
    }));
    app.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => { P.tab = el.dataset.tab; renderPlay(); }));
    app.querySelectorAll('[data-add]').forEach(el => el.addEventListener('click', () => {
      const k = el.dataset.add;
      const i = P.steps.findIndex(s => s.k === k);
      if (i >= 0) P.steps.splice(i, 1);
      else { P.steps.push({ k }); P.animate = true; }
      renderPlay();
    }));
    app.querySelectorAll('[data-step]').forEach(el => el.addEventListener('click', e => {
      const i = +el.dataset.step;
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'del') P.steps.splice(i, 1);
      if (a === 'up' && i > 0) [P.steps[i - 1], P.steps[i]] = [P.steps[i], P.steps[i - 1]];
      if (a === 'down' && i < P.steps.length - 1) [P.steps[i + 1], P.steps[i]] = [P.steps[i], P.steps[i + 1]];
      renderPlay();
    }));
    app.querySelector('#reset').addEventListener('click', () => {
      if (!P.steps.length) return;
      modal(`<h3>🧽 잔을 비울까요?</h3><p>넣은 재료와 동작 ${P.steps.length}개가 모두 지워져요. 찾은 단서 카드는 그대로 남아요.</p>
        <div class="row"><button class="btn ghost" data-close>그대로 두기</button><button class="btn primary" id="doReset">비우기</button></div>`, m => {
        m.querySelector('#doReset').addEventListener('click', () => {
          P.steps = [];
          closeModal(); renderPlay(); toast('잔을 비웠어요. 처음부터 다시 만들어 보세요.');
        });
      });
    });
    const h = app.querySelector('#hint');
    if (h) h.addEventListener('click', useHint);
    app.querySelector('#submit').addEventListener('click', () => (S.mode === 'learn' ? submitLearn() : submitCup()));
  }

  /* ---------- 힌트 (배움 모드만, T10·3장): 1번째 못 찾은 단서 위치, 2번째 생각할 방향 질문 ---------- */
  function useHint() {
    const P = S.play, pr = P.problem;
    if (P.hintLog.length >= HINTS_PER_PROBLEM) return;
    const needed = [...new Set(pr.answer.flatMap(a => a.clues))];
    const unfound = needed.filter(id => !P.found.some(f => f.id === id));
    const at = Math.round((Date.now() - P.startedAt) / 1000);
    if (!P.usedPlace && unfound.length) {
      P.usedPlace = true;
      P.hintLog.push({ type: '못 찾은 단서 위치', at });
      renderPlay();
      const target = unfound.find(id => id.startsWith('l_')) || unfound[0];
      app.querySelectorAll(`[data-clue="${target}"]`).forEach(el => el.classList.add('hint-flash'));
      toast(C().hintPlace);
      return;
    }
    if (!P.usedQuestion) {
      P.usedQuestion = true;
      P.hintLog.push({ type: '생각할 방향 질문', at });
      renderPlay();
      modal(`<h3>💡 힌트</h3><p class="hint-q">${esc(pr.hint2)}</p><div class="row"><button class="btn primary" data-close>계속 추리하기</button></div>`);
      return;
    }
    toast('지금은 더 보여 줄 힌트가 없어요.');
  }

  function compareHTML(steps, problem, formal) {
    return `<div class="compare">
        <figure><div class="cmp-glass">${window.MixSVG.render(steps, ITEMS, { formal })}</div><figcaption>내가 만든 잔</figcaption></figure>
        <span class="cmp-vs">↔</span>
        <figure><div class="cmp-glass">${window.DrinkSVG.render(problem, { interactive: false })}</div><figcaption>${formal ? '증거 사진' : '사진 속 음료'}</figcaption></figure>
      </div>`;
  }

  /* ---------- 배움 모드 제출 (T5): 점수·맞음·틀림을 보여 주지 않는다. 틀린 항목은 기록에만 ---------- */
  function submitLearn() {
    const P = S.play;
    const steps = P.steps.map(s => ({ k: s.k }));
    const j = window.Judge.judge(P.problem, steps);
    P.attempts.push({ steps, wrongItems: window.Judge.wrongItems(j), at: Math.round((Date.now() - P.startedAt) / 1000) });
    if (j.solved) { finishLearnProblem(); return; }
    P.wrongAttempts += 1;
    modal(`<h3>🌱 조금만 더!</h3>${compareHTML(steps, P.problem, false)}<p>${C().notYet}</p><div class="row"><button class="btn primary" data-close>다시 생각해 보기</button></div>`);
    renderPlay();
  }

  async function finishLearnProblem() {
    const P = S.play, pr = P.problem, c = C();
    const rec = {
      mode: 'learn', week: S.round.week, problemId: pr.id, drinkName: pr.name, rating: pr.rating, solved: true,
      wrongAttempts: P.wrongAttempts, attemptsDetail: P.attempts.map(a => ({ wrongItems: a.wrongItems, at: a.at })),
      hintsUsed: P.hintLog.length, hintLog: P.hintLog,
      foundClues: P.found.map(f => ({ id: f.id, text: pr.clues[f.id], at: f.at })),
      finalSteps: P.steps.map(s => ({ k: s.k, name: ITEMS[s.k].name })),
      durationSec: Math.round((Date.now() - P.startedAt) / 1000),
      reflection: '', aiFeedback: '', aiSource: '',
      allClues: P.found.length === Object.keys(pr.clues).length,
    };
    S.play = null;
    const last = S.round.idx === S.round.problems.length - 1;
    const rq = pr.request;
    // 완성하면 손님의 짧은 반응과 카드가 레시피 수첩에 꽂히는 연출 (2차 검토 P9)
    app.innerHTML = `
      <section class="result">
        <div class="paper result-card">
          <div class="celebrate">
            ${rq ? `<div class="reaction memo"><span class="rq-who">🙋 손님 ${esc(rq.lw)}</span><p>“${esc(c.reactions[Math.floor(Math.random() * c.reactions.length)])}”</p></div>` : ''}
            <div class="fly-card paper"><div class="drink-box tiny">${window.DrinkSVG.render(pr, { interactive: false })}</div>
              ${rec.allClues ? '<span class="mag-stamp" title="단서를 모두 찾고 완성했어요">🔍</span>' : ''}<span>📒 레시피 수첩에 꽂혔어요</span></div>
          </div>
          ${rec.allClues ? '<p class="stamp-note">🔍 단서를 모두 찾아내 돋보기 도장을 받았어요!</p>' : `<p class="small muted">단서 ${rec.foundClues.length} / ${Object.keys(pr.clues).length} — 단서를 모두 찾고 완성하면 돋보기 도장을 받아요.</p>`}
          <div class="result-top">
            <div class="drink-box small">${window.DrinkSVG.render(pr, { interactive: false })}</div>
            <div><p class="stamp ok">${c.solved}</p><h2>${c.reveal(pr.name)}</h2></div>
          </div>
          <h3>🗂 내 추론 기록</h3>
          ${recordHTML(rec)}
          <div class="ai-box memo"><h3>💬 ${c.aiTitle}</h3><p id="ai">생각을 읽어 보는 중이에요…</p></div>
          <label class="reflect">✏️ ${c.reflectQ}<textarea id="reflect" rows="2" maxlength="200" placeholder="자유롭게 적어 보세요 (적지 않아도 괜찮아요)"></textarea></label>
          <div class="row"><button class="btn primary" id="next" disabled>${last ? c.finish : c.next}</button></div>
        </div>
      </section>`;

    const fb = await window.AIFeedback.get('learn', pr, P.steps, P.found, true, P.wrongAttempts);
    rec.aiFeedback = fb.text; rec.aiSource = fb.source;
    const aiEl = document.getElementById('ai');
    if (aiEl) aiEl.innerHTML = `${esc(fb.text)}${fb.source === 'rule' ? '<span class="small muted"> (AI 연결 전 기본 피드백)</span>' : ''}`;
    const nextBtn = document.getElementById('next');
    if (!nextBtn) return;
    nextBtn.disabled = false;
    nextBtn.onclick = async () => {
      const r = document.getElementById('reflect');
      if (r) rec.reflection = r.value.trim();
      nextBtn.disabled = true;
      try { await window.Store.saveRecord(S.player, rec); }
      catch (e) { toast('기록을 저장하지 못했어요: ' + e.message); }
      S.round.results.push(rec);
      S.round.idx += 1;
      if (S.round.idx < S.round.problems.length) startProblem(); else showLearnSummary();
    };
  }

  function recordHTML(rec) {
    const found = rec.foundClues && rec.foundClues.length
      ? `<ol class="rec-clues">${rec.foundClues.map(f => `<li>${esc(f.text)} <span class="muted small">${mmss(f.at)}</span></li>`).join('')}</ol>`
      : '<p class="muted small">찾은 단서 없음</p>';
    const steps = rec.finalSteps && rec.finalSteps.length
      ? `<ol class="rec-steps">${rec.finalSteps.map(s => `<li><b>${esc(s.name)}</b></li>`).join('')}</ol>`
      : '<p class="muted small">레시피 없음</p>';
    const hints = rec.mode === 'challenge' ? '' : ` · 💡 ${rec.hintsUsed ? `힌트 ${rec.hintsUsed}회 (${(rec.hintLog || []).map(h => `${h.type} ${mmss(h.at)}`).join(', ')})` : '힌트 사용 안 함'}`;
    return `<div class="rec">
      <div><h4>찾은 단서와 순서</h4>${found}</div>
      <div><h4>내가 만든 레시피 (넣은 순서)</h4>${steps}</div>
      <p class="small muted rec-meta">⏱ ${mmss(rec.durationSec || 0)}${hints}</p>
    </div>`;
  }

  /* ---------- 배움 모드 요약 + 레벨업 (L5) ---------- */
  async function showLearnSummary() {
    renderNav();
    const prog = await loadProgress();
    const wi = weekInfo(S.group, prog);
    const before = S.round.level, after = prog.level;
    const next = LEVEL_AT[after];
    const newItems = after > before ? Object.keys(ITEM_CARD).filter(k => ITEMS[k].stage > before && ITEMS[k].stage <= after) : [];
    const levelUp = newItems.length ? `
        <div class="levelup memo">
          <p class="lv-title">🎉 레벨 ${after}${josa(after, '이', '가')} 되었어요!</p>
          <p class="small">새 재료와 조리 도구가 작업대에 열렸어요. 생김새와 맛을 잘 기억해 두세요.</p>
          <div class="item-cards">${newItems.map(itemCard).join('')}</div>
        </div>` : '';
    const w = S.round.week;
    const weekDone = wi.doneCount(w) === S.group.weeks[w - 1].length;
    app.innerHTML = `
      <section class="summary paper">
        <h2>🌱 ${w}주 차 과제 ${weekDone ? '완료!' : '진행 중'}</h2>
        ${levelUp}
        <p>${weekDone ? `${w}주 차 과제 다섯 잔을 모두 완성했어요. 어떤 단서가 가장 기억에 남나요?` : `${w}주 차 과제 ${wi.doneCount(w)} / ${S.group.weeks[w - 1].length}잔을 완성했어요.`}</p>
        ${wi.challengeOpen && weekDone && !S.round.replay ? '<p class="note">🔓 이번 주 도전 모드가 열렸어요! 3분 동안 그룹 친구들과 겨뤄 보세요.</p>' : ''}
        <p class="lv-line">📒 레벨 <b>${after}</b> · 모은 음료 ${prog.got.size}잔${next != null ? ` · 다음 레벨까지 ${next - prog.got.size}잔` : ' · 최고 레벨'}</p>
        <ul class="sum-list">${S.round.results.map((r, i) => `
          <li><span class="tag rating">${ratingLabel(r.rating)}</span> ${i + 1}. ${esc(r.drinkName)}
            <span class="muted small">단서 ${r.foundClues.length}개 찾음</span></li>`).join('')}</ul>
        <div class="row">
          <button class="btn ghost" id="home">🏠 모드 고르기</button>
          <button class="btn ghost" id="lib">📒 레시피 수첩 보기</button>
        </div>
      </section>`;
    app.querySelector('#home').onclick = showHome;
    app.querySelector('#lib').onclick = showLibrary;
  }

  function itemCard(k) {
    return `<div class="item-card paper"><span class="ic-ico">${window.Icons.get(k)}</span><b>${esc(ITEMS[k].name)}</b>
      <span class="ic-kind">${ITEMS[k].type === 'act' ? '조리 도구' : '재료'} · ${ITEMS[k].stage}단계</span><p>${esc(ITEM_CARD[k])}</p></div>`;
  }

  /* ---------- 도전 모드: 3분 경쟁 (M4·M7·M8·M10·M11·3장·9장) ---------- */
  // 그룹의 이번 주 단계 음료에서, rating 낮은 것부터 점점 어렵게. 이번 주 레어가 약 다섯 잔에 한 잔꼴로 끼어든다.
  function startChallenge(prog, wi) {
    S.mode = 'challenge';
    const stage = WEEK_STAGE[wi.cur - 1];
    const pool = PROBLEMS.filter(p => p.stage <= stage);
    const queue = [];
    [1, 2, 3, 4].forEach(r => queue.push(...shuffle(pool.filter(p => p.rating === r))));
    const rare = RARES.find(p => p.id === S.group.rares[wi.cur - 1]);
    S.run = { week: wi.cur, stage, queue, qi: 0, rare: rare && rare.stage <= Math.max(stage, prog.level) ? rare : null, rareShown: false, left: CHALLENGE_SEC, cups: [], level: prog.level, gotBefore: new Set(prog.got), rareBefore: new Set(prog.rareGot), timer: null };
    modal(`<h3>🔍 ${wi.cur}주 차 도전</h3>
      <ul class="rules">
        <li>⏱ 제한 시간 <b>3분</b>. 시간 안에 사건(음료)을 몇 잔이든 풀 수 있어요.</li>
        <li>📝 한 잔에 <b>한 번</b>만 제출하고, 바로 다음 사건으로 넘어가요. 채점은 3분이 끝난 뒤에 한 번에 보여 줘요.</li>
        <li>🎯 점수는 얼마나 정확한지로 매겨요. 대충 내면 50점이 안 돼 0점이 되니 단서를 꼼꼼히 찾아요.</li>
        <li>⭐ 어려운 사건일수록 점수가 커지고(최대 2배), 🌟 이번 주 레어 음료는 2배예요.</li>
        <li>💡 도전 모드에는 힌트가 없어요.</li>
      </ul>
      <div class="row"><button class="btn ghost" data-close>나중에</button><button class="btn primary" id="go">도전 시작!</button></div>`, m => {
      m.querySelector('[data-close]').addEventListener('click', () => { S.run = null; showHome(); });
      m.querySelector('#go').addEventListener('click', () => { closeModal(); nextCup(); startTimer(); });
    });
  }
  function nextCup() {
    const R = S.run;
    let problem;
    if (R.rare && !R.rareShown && R.cups.length >= 1 && Math.random() < 0.25) { problem = R.rare; R.rareShown = true; }
    else {
      if (R.qi >= R.queue.length) R.qi = 0; // 다 돌면 처음부터 다시
      problem = R.queue[R.qi++];
    }
    S.play = newPlay(problem, R.level);
    renderPlay();
  }
  function startTimer() {
    stopTimer();
    S.run.timer = setInterval(() => {
      if (!S.run) return stopTimer();
      S.run.left -= 1;
      const el = document.getElementById('timer');
      if (el) { el.textContent = mmss(Math.max(0, S.run.left)); el.classList.toggle('urgent', S.run.left <= 30); }
      if (S.run.left <= 0) { closeModal(); endRun(); }
    }, 1000);
  }
  function stopTimer() { if (S.run && S.run.timer) { clearInterval(S.run.timer); S.run.timer = null; } }

  // 한 잔에 한 번 제출: 채점 결과를 보여 주지 않고 바로 다음 사건으로 (M8·3장)
  function submitCup() {
    const P = S.play, R = S.run, pr = P.problem;
    const steps = P.steps.map(s => ({ k: s.k }));
    const sc = window.Judge.cupScore(pr, steps);
    const cup = { problem: pr, steps, found: P.found.slice(), base: sc.base, points: sc.points, mult: sc.mult, j: sc.j, correct: sc.correct, need: sc.need, extra: sc.extra,
      durationSec: Math.round((Date.now() - P.startedAt) / 1000) };
    R.cups.push(cup);
    const rec = {
      mode: 'challenge', week: R.week, problemId: pr.id, drinkName: pr.name, rating: pr.rating, rare: !!pr.rare,
      solved: sc.j.solved, cupScore: sc.base, points: sc.points,
      attemptsDetail: [{ wrongItems: window.Judge.wrongItems(sc.j) }], wrongAttempts: sc.j.solved ? 0 : 1, hintsUsed: 0,
      foundClues: P.found.map(f => ({ id: f.id, text: pr.clues[f.id], at: f.at })),
      finalSteps: P.steps.map(s => ({ k: s.k, name: ITEMS[s.k].name })),
      durationSec: cup.durationSec, allClues: P.found.length === Object.keys(pr.clues).length,
    };
    window.Store.saveRecord(S.player, rec).catch(e => toast('기록을 저장하지 못했어요: ' + e.message));
    toast(`사건 #${R.cups.length} 제출! 다음 사건으로`);
    nextCup();
  }

  async function endRun() {
    stopTimer();
    const R = S.run;
    S.play = null;
    const total = R.cups.reduce((a, c) => a + c.points, 0);
    renderNav();
    app.innerHTML = '<section class="summary paper"><p class="muted">⏱ 시간 종료! 채점하는 중…</p></section>';
    try { await window.Store.saveBest(S.player, R.week, total); } catch (e) { toast('점수를 저장하지 못했어요: ' + e.message); }
    let rows = [];
    const boardOn = S.group.boardOn !== false;
    if (boardOn) { try { rows = await window.Store.board(S.player.groupKey, R.week); } catch (e) { /* 순위표를 못 읽어도 결과는 보여 준다 */ } }
    const newGot = [...new Set(R.cups.filter(c => c.base >= 80 && !c.problem.rare && !R.gotBefore.has(c.problem.id)).map(c => c.problem.name))];
    const newRare = R.cups.find(c => c.problem.rare && c.base >= 80 && !R.rareBefore.has(c.problem.id));

    const cupHTML = (c, i) => {
      const ok = v => (v ? '✔' : '✘');
      const scoreLine = c.base === 0 && !c.j.solved
        ? '<b>0점</b> <span class="muted small">(한 잔 점수가 50점 미만)</span>'
        : `한 잔 <b>${c.base}</b>점 × ${c.mult}${c.problem.rare ? ' 🌟레어' : ''} = <b>${c.points}</b>점`;
      return `<div class="cup paper ${c.problem.rare ? 'rare' : ''}">
        <div class="cup-head"><b>사건 #${i + 1}${c.problem.rare ? ' 🌟' : ''} · ${esc(c.problem.name)}</b><span class="tag rating">${ratingLabel(c.problem.rating)}</span></div>
        ${compareHTML(c.steps, c.problem, true)}
        <ul class="verdict">
          <li class="${c.j.ing.ok && c.j.act.ok ? 'ok' : 'no'}"><span>${ok(c.j.ing.ok && c.j.act.ok)} 재료·동작</span><span>${c.need}개 중 ${c.correct}개 맞음${c.extra ? ` · 필요 없는 것 ${c.extra}개` : ''}</span></li>
          <li class="${c.j.order.ok ? 'ok' : 'no'}"><span>${ok(c.j.order.ok)} 순서</span><span>${c.j.order.judgeable ? (c.j.order.ok ? '맞음' : '틀림') : '판단 불가 (맞은 항목이 부족)'}</span></li>
        </ul>
        <p class="cup-score">${scoreLine}${c.base >= 80 ? ' · 📒 수첩에 담김' : ''}</p>
        <details><summary>🗂 이 사건의 추론 기록</summary>${recordHTML({ mode: 'challenge', foundClues: c.found.map(f => ({ text: c.problem.clues[f.id], at: f.at })), finalSteps: c.steps.map(s => ({ name: ITEMS[s.k].name })), durationSec: c.durationSec })}</details>
      </div>`;
    };
    const myIdx = rows.findIndex(r => r.uid === S.player.uid);
    const boardHTML = !boardOn ? '<p class="muted small">이 그룹은 선생님이 순위표를 꺼 두었어요.</p>'
      : `<ol class="board-list">${rows.slice(0, 5).map((r, i) => `<li class="${r.uid === S.player.uid ? 'me' : ''}"><span>${i + 1}위</span><b>${esc(r.nickname)}</b><span>${r.best}점</span></li>`).join('') || '<li class="muted small">아직 기록이 없어요.</li>'}</ol>
        ${myIdx >= 5 ? `<p class="small">내 순위: <b>${myIdx + 1}위</b> (${rows[myIdx].best}점)</p>` : ''}
        <p class="small muted">${R.week}주 차 최고 점수로 매기고, 다음 주에 처음부터 다시 시작해요.</p>`;

    app.innerHTML = `
      <section class="summary paper run-result">
        <h2>🔍 ${R.week}주 차 도전 결과</h2>
        <p class="score big">이번 도전 점수 <b>${total}</b>점 <span class="muted small">(${R.cups.length}잔 제출)</span></p>
        ${newGot.length ? `<p class="note">📒 레시피 수첩에 새로 담긴 음료: ${newGot.map(esc).join(', ')}</p>` : ''}
        ${newRare ? `<p class="note gold">🌟 이번 주 레어 음료 「${esc(newRare.problem.name)}」를 금테 카드로 모았어요!</p>` : ''}
        <h3>📁 사건별 채점</h3>
        <div class="cups">${R.cups.map(cupHTML).join('') || '<p class="muted">제출한 사건이 없어요.</p>'}</div>
        <h3>🏆 우리 그룹 순위 (${R.week}주 차)</h3>
        ${boardHTML}
        <div class="ai-box memo"><h3>💬 ${COPY.challenge.aiTitle}</h3><p id="ai">3분 동안의 추리를 읽어 보는 중입니다…</p></div>
        <div class="row">
          <button class="btn ghost" id="home">🏠 모드 고르기</button>
          <button class="btn ghost" id="lib">📒 레시피 수첩</button>
          <button class="btn primary" id="again">다시 도전</button>
        </div>
      </section>`;
    app.querySelector('#home').onclick = () => { S.run = null; showHome(); };
    app.querySelector('#lib').onclick = () => { S.run = null; showLibrary(); };
    app.querySelector('#again').onclick = async () => { S.run = null; const prog = await loadProgress(); startChallenge(prog, weekInfo(S.group, prog)); };
    // AI 피드백은 맨 마지막에, 도전 전체를 보고 한 번만 (3장·5장)
    const fb = await window.AIFeedback.getRun(R.cups);
    const aiEl = document.getElementById('ai');
    if (aiEl) aiEl.innerHTML = `${esc(fb.text)}${fb.source === 'rule' ? '<span class="small muted"> (AI 연결 전 기본 피드백)</span>' : ''}`;
  }

  /* ---------- 레시피 수첩 (옛 이름: 라이브러리, T11 → M5·M10·5장) ---------- */
  // 카드 세 단계: 아직 만나지 않음 = 그림자, 도전 모드 80점 미만 = 흐린 그림, 모음 = 선명한 그림. 레어는 금테 카드로 따로.
  async function showLibrary() {
    if (!S.player) return showStart();
    renderNav();
    app.innerHTML = '<section class="library"><p class="muted">레시피 수첩을 불러오는 중…</p></section>';
    const prog = await loadProgress();
    const recs = prog.recs;
    const bestBy = {};
    recs.filter(isCollected).sort((a, b) => a.createdAt - b.createdAt).forEach(r => { bestBy[r.problemId] = r; });
    const stamped = new Set(recs.filter(r => isCollected(r) && r.allClues).map(r => r.problemId));
    const level = prog.level, next = LEVEL_AT[level];
    const openItems = Object.keys(ITEM_CARD).filter(k => ITEMS[k].stage <= level);
    const card = (p, i, gold) => {
      const r = bestBy[p.id];
      const state = r ? 'got' : (prog.met.has(p.id) ? 'met' : 'locked');
      return `<button class="lib-card paper ${state} ${gold ? 'gold' : ''}" data-lib="${p.id}" style="--r:${((i * 29) % 5) - 2}deg" ${r ? '' : 'disabled'}>
            <div class="drink-box tiny">${window.DrinkSVG.render(p, { interactive: false, silhouette: state === 'locked' })}</div>
            <strong>${r ? esc(p.name) : '???'}</strong>
            <span class="tag rating">${gold ? `🌟 ${p.week}주 레어` : ratingLabel(p.rating)}</span>
            ${state === 'met' ? '<span class="met-note">만나 봤어요</span>' : ''}
            ${stamped.has(p.id) ? '<span class="mag-stamp" title="단서를 모두 찾고 완성했어요">🔍</span>' : ''}
          </button>`;
    };
    const cards = PROBLEMS.slice().sort((a, b) => a.stage - b.stage || a.rating - b.rating).map((p, i) => card(p, i, false)).join('');
    app.innerHTML = `
      <section class="library">
        <div class="shelf-head wood"><h2>📒 레시피 수첩</h2><span>레벨 ${level} · 모은 음료 ${prog.got.size} / ${PROBLEMS.length}${next != null ? ` · 다음 레벨까지 ${next - prog.got.size}잔` : ''}</span></div>
        <div class="shelf">${cards}</div>
        <p class="small muted">🔍 도장은 그 음료의 단서를 모두 찾고 완성했다는 표시예요. 흐린 카드는 도전 모드에서 만나 봤지만 아직 모으지 못한 음료예요(80점 이상이면 모여요). 모은 음료를 누르면 그 음료를 풀 때의 내 추론 과정을 다시 볼 수 있어요. 레시피 정답은 보여 주지 않아요.</p>
        <h3 class="ic-head">🌟 레어 음료 (금테 카드 · ${prog.rareGot.size} / ${RARES.length})</h3>
        <p class="small muted">도전 모드에서만 나오는 이번 주 레어 음료예요. 레벨 계산에는 들어가지 않아요.</p>
        <div class="shelf">${RARES.map((p, i) => card(p, i, true)).join('')}</div>
        ${openItems.length ? `<h3 class="ic-head">🫙 열린 재료·조리 도구 카드</h3><div class="item-cards">${openItems.map(itemCard).join('')}</div>` : ''}
        <div class="row"><button class="btn primary" id="home">🏠 모드 고르기</button></div>
      </section>`;
    app.querySelectorAll('[data-lib]').forEach(b => b.addEventListener('click', () => {
      const r = bestBy[b.dataset.lib];
      if (!r) return;
      modal(`<h3>${esc(r.drinkName)} — 내 추론 과정</h3>${recordHTML(r)}
        ${r.aiFeedback ? `<div class="ai-box memo"><h4>💬 피드백</h4><p>${esc(r.aiFeedback)}</p></div>` : ''}
        ${r.reflection ? `<p class="reflect-view">✏️ ${esc(r.reflection)}</p>` : ''}
        <div class="row"><button class="btn primary" data-close>닫기</button></div>`);
    }));
    app.querySelector('#home').onclick = showHome;
  }

  /* ---------- 관리자 (T14·M3·M9) ---------- */
  function showAdmin() {
    renderNav();
    if (S.admin) return showAdminHome();
    app.innerHTML = `
      <section class="enter paper">
        <h2>🗝 관리자 로그인</h2>
        <p>선생님·강사 등 관리자는 이메일로 로그인해 자기 그룹 학생들의 기록을 보고, 주차표와 순위표를 설정합니다.</p>
        ${window.Store.live ? `
        <form id="f">
          <label>이메일 <input name="email" type="email" required autocomplete="username"></label>
          <label>비밀번호 <input name="pw" type="password" required autocomplete="current-password"></label>
          <p class="err" id="err"></p>
          <div class="row"><button type="button" class="btn ghost" id="back">뒤로</button><button class="btn primary">로그인</button></div>
        </form>
        <p class="small muted">선생님 계정은 게임 운영자가 만들어 드립니다. (이 화면에는 가입 양식이 없습니다)</p>` : `
          <p class="note">지금은 시연 모드라 로그인 없이 시연용 관리자로 들어갑니다. 예시 학생 기록이 들어 있는 그룹(DEMO24)을 볼 수 있습니다.</p>
          <div class="row"><button class="btn ghost" id="back">뒤로</button><button class="btn primary" id="demo">시연용 관리자로 보기</button></div>`}
      </section>`;
    app.querySelector('#back').onclick = () => (S.player ? showHome() : showStart());
    const f = app.querySelector('#f');
    if (f) f.onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(f);
      try { S.admin = await window.Store.adminLogin(fd.get('email'), fd.get('pw')); showAdminHome(); }
      catch (err) { app.querySelector('#err').textContent = '로그인하지 못했습니다: ' + err.message; }
    };
    const d = app.querySelector('#demo');
    if (d) d.onclick = async () => { S.admin = await window.Store.adminLogin(); showAdminHome(); };
  }

  async function showAdminHome(selectedKey, tab) {
    renderNav();
    const groups = await window.Store.adminGroups(S.admin);
    const key = selectedKey || (groups[0] && groups[0].key);
    tab = tab || 'records';
    app.innerHTML = `
      <section class="admin">
        <div class="shelf-head wood"><h2>🗝 관리자 대시보드</h2><span>${esc(S.admin.email)}</span></div>
        <div class="admin-grid">
          <aside class="paper">
            <h3>내 그룹</h3>
            <ul class="group-list">${groups.map(g => `<li><button class="${g.key === key ? 'on' : ''}" data-g="${g.key}"><b>${g.key}</b><span>${esc(g.name)}</span></button></li>`).join('') || '<li class="muted small">아직 그룹이 없어요</li>'}</ul>
            <p class="small muted">그룹과 학생 아이디는 게임 운영자가 만들어 드려요. 더 필요하면 운영자에게 요청해 주세요.</p>
          </aside>
          <div>
            ${key ? `<div class="tabs admin-tabs"><button class="tab ${tab === 'records' ? 'on' : ''}" data-tab="records">📊 학생 기록</button><button class="tab ${tab === 'settings' ? 'on' : ''}" data-tab="settings">🗓 주차표·설정</button></div>` : ''}
            <div id="dash">${key ? '<p class="muted">불러오는 중…</p>' : '<p class="muted">아직 맡은 그룹이 없습니다. 게임 운영자에게 그룹 발급을 요청해 주세요.</p>'}</div>
          </div>
        </div>
      </section>`;
    app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => showAdminHome(b.dataset.g, tab));
    app.querySelectorAll('.admin-tabs [data-tab]').forEach(b => b.onclick = () => showAdminHome(key, b.dataset.tab));
    if (!key) return;
    const group = await window.Store.getGroup(key);
    if (tab === 'settings') renderSettings(key, group);
    else renderDashboard(key, group, await window.Store.groupRecords(key));
  }

  // 대시보드: 학생별·문제별 틀린 항목, 학생별 추론 기록, 그룹 전체에서 많이 틀린 항목, 주차 완료 (T14·M3). 학생 화면에는 보이지 않는다.
  async function renderDashboard(key, group, recs) {
    const dash = document.getElementById('dash');
    const cur = currentWeek(group);
    const students = {};
    recs.forEach(r => { (students[r.nickname] = students[r.nickname] || []).push(r); });
    const counts = {};
    recs.forEach(r => (r.attemptsDetail || []).forEach(a => (a.wrongItems || []).forEach(w => { counts[w] = (counts[w] || 0) + 1; })));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const byDrink = {};
    recs.forEach(r => {
      const d = (byDrink[r.drinkName] = byDrink[r.drinkName] || { tries: 0, wrong: {} });
      (r.attemptsDetail || []).forEach(a => { d.tries += 1; (a.wrongItems || []).forEach(w => { d.wrong[w] = (d.wrong[w] || 0) + 1; }); });
    });
    const sample = recs.some(r => r.sample);
    const learnRecs = recs.filter(r => r.mode !== 'challenge');
    let rows = [];
    try { rows = await window.Store.board(key, cur); } catch (e) { /* 순위표 없음 */ }
    const weekDone = rs => {
      const got = new Set(rs.filter(r => !r.rare && isCollected(r)).map(r => r.problemId));
      return group.weeks.map(ids => ids.every(id => got.has(id)));
    };

    dash.innerHTML = `
      <div class="paper">
        <h3>그룹 ${esc(key)} · 지금 ${cur}주 차 ${sample ? '<span class="badge demo">예시 데이터 포함</span>' : ''}</h3>
        <div class="stats">
          <div><b>${Object.keys(students).length}</b><span>학생</span></div>
          <div><b>${learnRecs.length}</b><span>배움 모드로 완성한 음료</span></div>
          <div><b>${learnRecs.length ? (learnRecs.reduce((a, r) => a + (r.wrongAttempts || 0), 0) / learnRecs.length).toFixed(1) : 0}</b><span>음료당 다시 도전</span></div>
          <div><b>${learnRecs.length ? (learnRecs.reduce((a, r) => a + (r.hintsUsed || 0), 0) / learnRecs.length).toFixed(1) : 0}</b><span>음료당 힌트</span></div>
        </div>
        <h4>그룹 전체에서 많이 틀린 항목</h4>
        ${top.length ? `<ul class="bars">${top.map(([w, n]) => `<li><span>${esc(w)}</span><i style="--w:${(n / top[0][1]) * 100}%"></i><b>${n}</b></li>`).join('')}</ul>` : '<p class="muted small">아직 기록이 없어요.</p>'}
      </div>
      <div class="paper">
        <h3>학생별 기록</h3>
        <table class="tbl">
          <thead><tr><th>닉네임</th>${group.weeks.map((_, i) => `<th>${i + 1}주</th>`).join('')}<th>다시 도전</th><th>힌트</th><th>최근 틀린 항목</th></tr></thead>
          <tbody>${Object.entries(students).map(([nick, rs]) => {
            const wrong = rs.flatMap(r => (r.attemptsDetail || []).flatMap(a => a.wrongItems || []));
            const wd = weekDone(rs);
            return `<tr data-nick="${esc(nick)}"><td><b>${esc(nick)}</b></td>${wd.map((d, i) => `<td class="${d ? 'ok' : (i + 1 <= cur ? 'no' : '')}">${d ? '✔' : (i + 1 <= cur ? '…' : '')}</td>`).join('')}
              <td>${rs.filter(r => r.mode !== 'challenge').reduce((a, r) => a + (r.wrongAttempts || 0), 0)}</td><td>${rs.reduce((a, r) => a + (r.hintsUsed || 0), 0)}</td>
              <td class="small">${esc(wrong.slice(-2).join(', ') || '—')}</td></tr>`;
          }).join('') || `<tr><td colspan="${group.weeks.length + 4}" class="muted">아직 기록이 없어요.</td></tr>`}</tbody>
        </table>
        <p class="small muted">✔ 그 주 과제 5잔 완료 · … 진행 중. 학생 이름을 누르면 문제별 추론 기록을 볼 수 있어요. 이 정보는 학생 화면에는 보이지 않아요.</p>
      </div>
      <div class="paper">
        <h3>문제별 틀린 항목</h3>
        <table class="tbl">
          <thead><tr><th>음료</th><th>제출</th><th>자주 틀린 항목</th></tr></thead>
          <tbody>${Object.entries(byDrink).sort((a, b) => b[1].tries - a[1].tries).map(([name, d]) => {
            const w = Object.entries(d.wrong).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${esc(k)} (${n})`).join(', ');
            return `<tr><td><b>${esc(name)}</b></td><td>${d.tries}</td><td class="small">${w || '—'}</td></tr>`;
          }).join('') || '<tr><td colspan="3" class="muted">아직 기록이 없어요.</td></tr>'}</tbody>
        </table>
      </div>
      <div class="paper">
        <h3>🏆 도전 모드 순위 (${cur}주 차) ${group.boardOn === false ? '<span class="badge">학생 화면에서 꺼짐</span>' : ''}</h3>
        <ol class="board-list">${rows.map((r, i) => `<li><span>${i + 1}위</span><b>${esc(r.nickname)}</b><span>${r.best}점</span></li>`).join('') || '<li class="muted small">아직 기록이 없어요.</li>'}</ol>
      </div>`;
    // 발급 명단과 가입 여부 (운영자가 만든 학생 아이디)
    try {
      const ros = await window.Store.roster(key);
      dash.insertAdjacentHTML('afterbegin', `<div class="paper"><h3>🪪 학생 아이디 명단 <span class="muted small">${ros.filter(r => r.activated).length} / ${ros.length}명 가입</span></h3>
        <div class="roster">${ros.map(r => `<span class="ros ${r.activated ? 'on' : ''}"><b>${esc(r.userId)}</b>${r.activated ? ` · ${esc(r.nickname)}` : ' · 아직 가입 전'}</span>`).join('') || '<span class="muted small">발급된 아이디가 없어요.</span>'}</div></div>`);
    } catch (e) { /* 명단을 못 읽어도 나머지는 보여 준다 */ }
    dash.querySelectorAll('[data-nick]').forEach(tr => tr.onclick = () => {
      const rs = students[tr.dataset.nick];
      modal(`<h3>${esc(tr.dataset.nick)} 학생의 기록</h3>
        ${rs.map(r => `<details class="stu-rec"><summary><b>${esc(r.drinkName)}</b> · ${r.mode === 'challenge' ? `도전 ${r.cupScore}점` : `배움 · 제출 ${(r.wrongAttempts || 0) + 1}회 · 힌트 ${r.hintsUsed || 0}회`}</summary>
          <h4>제출마다 틀린 항목</h4>
          <ol>${(r.attemptsDetail || []).map(a => `<li>${a.wrongItems && a.wrongItems.length ? esc(a.wrongItems.join(', ')) : '완성'}</li>`).join('')}</ol>
          ${r.finalSteps && r.finalSteps.length ? recordHTML(r) : '<p class="muted small">(예시 데이터라 상세 추론 기록이 없습니다)</p>'}
          ${r.aiFeedback ? `<p class="small"><b>AI 피드백:</b> ${esc(r.aiFeedback)}</p>` : ''}
          ${r.reflection ? `<p class="small"><b>되돌아보기:</b> ${esc(r.reflection)}</p>` : ''}
        </details>`).join('')}
        <div class="row"><button class="btn primary" data-close>닫기</button></div>`);
    });
  }

  // 주차표·설정: 시작일, 한 주 길이, 주별 음료(그 주 단계까지의 음료만), 순위표 켜기/끄기 (M3·M9·6장)
  function renderSettings(key, group) {
    const dash = document.getElementById('dash');
    const weeks = group.weeks.map(w => w.slice());
    const opt = (w, sel) => PROBLEMS.filter(p => p.stage <= WEEK_STAGE[w]).sort((a, b) => a.stage - b.stage || a.rating - b.rating)
      .map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.name)} · ${ratingLabel(p.rating)} · ${p.stage}단계</option>`).join('');
    dash.innerHTML = `
      <div class="paper settings">
        <h3>그룹 ${esc(key)} 설정 <span class="muted small">· 지금 ${currentWeek(group)}주 차</span></h3>
        <div class="set-row">
          <label>시작일 <input type="date" id="start" value="${esc(group.startDate)}"></label>
          <label>한 주 길이(일) <input type="number" id="days" min="1" max="30" value="${group.weekDays || 7}"></label>
          <label class="chk"><input type="checkbox" id="board" ${group.boardOn !== false ? 'checked' : ''}> 학생에게 도전 모드 순위표 보여 주기</label>
        </div>
        <h4>주차표 (한 주 5잔)</h4>
        <p class="small muted">주마다 그 주 단계까지의 음료만 고를 수 있어요. 같은 그룹 학생은 모두 같은 과제를 받아요.</p>
        <div class="weeks-edit">${weeks.map((ids, w) => `
          <div class="week-edit"><b>${w + 1}주 · ${esc(WEEK_TITLE[w])}</b> <span class="small muted">(${WEEK_STAGE[w]}단계까지 · 이번 주 레어: ${esc((RARES.find(r => r.id === group.rares[w]) || {}).name || '-')})</span>
            ${ids.map((id, i) => `<select data-w="${w}" data-i="${i}">${opt(w, id)}</select>`).join('')}
          </div>`).join('')}</div>
        <p class="err" id="err"></p>
        <div class="row"><button class="btn ghost" id="reset">기본 주차표로 되돌리기</button><button class="btn primary" id="save">저장하기</button></div>
      </div>`;
    dash.querySelectorAll('select[data-w]').forEach(s => s.onchange = () => { weeks[+s.dataset.w][+s.dataset.i] = s.value; });
    dash.querySelector('#reset').onclick = () => { renderSettings(key, Object.assign({}, group, { weeks: G.defaultWeeks(key) })); toast('기본 주차표를 불러왔어요. 저장해야 반영돼요.'); };
    dash.querySelector('#save').onclick = async () => {
      const dup = weeks.find(ids => new Set(ids).size !== ids.length);
      if (dup) { dash.querySelector('#err').textContent = '한 주 안에 같은 음료가 두 번 들어 있어요.'; return; }
      try {
        await window.Store.updateGroup(key, {
          startDate: dash.querySelector('#start').value || group.startDate,
          weekDays: Math.max(1, Math.min(30, +dash.querySelector('#days').value || 7)),
          boardOn: dash.querySelector('#board').checked,
          weeks,
        });
        toast('저장했어요.');
        showAdminHome(key, 'settings');
      } catch (err) { dash.querySelector('#err').textContent = '저장하지 못했어요: ' + err.message; }
    };
  }

  // 새로고침해도 학생 로그인이 이어지게
  window.Store.resume().then(p => { if (p) { S.player = p; showHome(); } else showStart(); }).catch(() => showStart());
})();
