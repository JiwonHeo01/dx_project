/* 「한 잔의 단서」 화면과 흐름
 * 결정 출처: CLAUDE.md, game-design.md (T1~T15, 2~4차 검토)
 */
(function () {
  const G = window.GAME_DATA;
  const { stepKey, stepName, INGREDIENT_GROUPS, ACTIONS, ITEMS, PROBLEMS, RARES, COURSE, ITEM_CARD, ratingLabel, CHALLENGE_SEC } = G;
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
      reactions: ['사진이랑 똑같네요. 감사합니다!', '네, 바로 이 맛이에요.', '딱 원하던 거예요. 잘 마실게요!'],
      solved: '음료 완성!',
      reveal: n => `이 음료는 「${n}」였어요.`,
      reflectQ: '이 음료에서 가장 결정적인 단서는 무엇이었나요?',
      next: '다음 음료로',
      finish: '이번 단계 마치기',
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

  const S = { player: null, group: null, mode: null, round: null, play: null, run: null };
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
        <button class="link" data-go="library">📒 레시피 수첩</button>` : ''}`;
  }
  navEl.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if ((S.play || S.run) && !confirm('지금 하던 것을 그만둘까요?')) return;
    stopTimer(); S.play = null; S.run = null; S.round = null;
    if (b.dataset.go === 'library') showLibrary();
    if (b.dataset.go === 'home') showHome();
    if (b.dataset.go === 'settings') { showHome(); showSettings(); }
  });
  document.getElementById('brand').addEventListener('click', () => {
    if ((S.play || S.run) && !confirm('지금 하던 것을 그만두고 처음으로 갈까요?')) return;
    stopTimer(); S.play = null; S.run = null; S.round = null;
    S.player ? showHome() : showStart();
  });

  /* ---------- 진행: 모은 음료 · 6단계 과정 (2026-12-28 크루 온보딩) ---------- */
  // 모은 음료(선명한 카드) = 배움 모드에서 완성했거나 도전 모드 한 잔 점수 80점 이상.
  const isCollected = r => r.solved || (r.cupScore != null && r.cupScore >= 80);
  async function loadProgress() {
    let recs = [];
    try { recs = await window.Store.myRecords(S.player); } catch (e) { toast('기록을 불러오지 못했어요: ' + e.message); }
    const got = new Set(), rareGot = new Set(), met = new Set();
    recs.forEach(r => {
      if (r.rare) { if (isCollected(r)) rareGot.add(r.problemId); else met.add(r.problemId); return; }
      if (isCollected(r)) got.add(r.problemId); else if (r.mode === 'challenge') met.add(r.problemId);
    });
    return { recs, got, rareGot, met };
  }
  // 도전 모드 순위표만 달력 주 단위로 매기고 매주 새로 시작한다 (매장 시작일 기준)
  function boardWeek(group) {
    const [y, m, d] = String(group.startDate || '').split('-').map(Number);
    const start = new Date(y || 2026, (m || 1) - 1, d || 1);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const days = Math.floor((now - start) / 86400000);
    return days >= 0 ? Math.floor(days / 7) + 1 : 1;
  }
  // 과정은 순서대로: 앞 단계 메뉴를 모두 완성하면 다음 단계가 열린다. 1단계를 끝내면 도전 모드가 열린다.
  function courseInfo(prog) {
    const doneCount = n => COURSE[n - 1].ids.filter(id => prog.got.has(id)).length;
    const total = n => COURSE[n - 1].ids.length;
    let assign = null;
    for (let n = 1; n <= COURSE.length; n++) if (doneCount(n) < total(n)) { assign = n; break; }
    const open = assign || COURSE.length; // 열린 가장 뒤 단계
    return { assign, open, doneCount, total, allDone: assign === null, challengeOpen: doneCount(1) >= total(1) };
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
            <p class="small">크루 아이디와 내가 정한 비밀번호로 들어와요.</p>
            <label>크루 아이디 <input name="uid" required maxlength="20" autocomplete="username" autocapitalize="none" placeholder="${demo ? '시연용: demo01' : '예: t1_01'}"></label>
            <label>비밀번호 <input name="pw" type="password" required autocomplete="current-password"></label>
            <p class="err" id="err"></p>
            <div class="row">
              ${TEST_ENTRY && demo ? '<button type="button" class="btn ghost" id="quick">테스트로 바로 들어가기 (demo01)</button>' : ''}
              <button class="btn primary">로그인</button>
            </div>
          </form>` : `
          <form id="f">
            <p class="small">매니저에게 받은 <b>매장 코드</b>와 <b>크루 아이디</b>로 처음 한 번만 가입해요. 비밀번호와 동료들에게 보일 <b>닉네임</b>을 정해 주세요. 실명은 적지 않아요.</p>
            <label>매장 코드 <input name="key" required maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="${demo ? '시연용: DEMO24' : '예: TEST01'}"></label>
            <label>크루 아이디 <input name="uid" required maxlength="20" autocomplete="username" autocapitalize="none" placeholder="${demo ? '시연용: demo02' : '예: t1_01'}"></label>
            <label>비밀번호 (6자 이상) <input name="pw" type="password" required minlength="6" autocomplete="new-password"></label>
            <label>비밀번호 한 번 더 <input name="pw2" type="password" required minlength="6" autocomplete="new-password"></label>
            <label>닉네임 <input name="nick" required maxlength="12" autocomplete="off" placeholder="예: 라떼장인"></label>
            <p class="err" id="err"></p>
            <div class="row"><button class="btn primary">가입하고 들어가기</button></div>
          </form>`}
        </div>
        <p class="small muted">아이디가 없으면 매니저에게 물어보세요. 로그인한 뒤에 배움 모드와 도전 모드 중 하나를 골라요.</p>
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
      <p class="small muted">크루 아이디: <b>${esc(S.player.userId || '')}</b> · 매장 ${esc(S.player.groupKey)}</p>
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
    const ci = courseInfo(prog);
    const learnN = ci.assign || COURSE.length;
    app.innerHTML = `
      <section class="home">
        <div class="shelf-head wood"><h2>☕ 어서 오세요, ${esc(S.player.nickname)} 크루님</h2><span>${ci.allDone ? '6단계 과정 완료' : `${ci.assign}단계 · ${esc(COURSE[ci.assign - 1].title)}`} · 모은 메뉴 ${prog.got.size} / ${PROBLEMS.length}</span></div>
        <div class="mode-cards">
          <button class="mode-card paper tilt-l" data-mode="learn">
            <span class="pin"></span>
            <span class="mode-icon">🌱</span>
            <strong>배움 모드</strong>
            <span class="mode-who">${learnN}단계 · ${esc(COURSE[learnN - 1].title)} ${ci.doneCount(learnN)} / ${ci.total(learnN)}</span>
            <span class="mode-desc">${ci.allDone ? '모든 단계를 마쳤어요! 아래에서 다시 배울 단계를 고를 수 있어요.' : `${esc(COURSE[learnN - 1].title)} 메뉴를 하나씩 배워요.`}<br>시간 제한 없이, 힌트를 보며 끝까지 추리해요.</span>
          </button>
          <button class="mode-card paper tilt-r ${ci.challengeOpen ? '' : 'locked'}" data-mode="challenge" ${ci.challengeOpen ? '' : 'aria-disabled="true"'}>
            <span class="pin"></span>
            <span class="mode-icon">${ci.challengeOpen ? '🔍' : '🔒'}</span>
            <strong>도전 모드</strong>
            <span class="mode-who">${ci.challengeOpen ? '3분 사건 해결 · 매장 순위' : '1단계를 마치면 열려요'}</span>
            <span class="mode-desc">지금까지 배운 메뉴로 3분 동안 최대한 정확하게 만들어 점수를 모아요.<br>힌트 없음 · 레어 메뉴가 숨어 있어요 🌟</span>
          </button>
        </div>
        <div class="week-strip">${COURSE.map((c, i) => {
          const n = i + 1, d = ci.doneCount(n), locked = n > ci.open;
          return `<button class="week-chip ${n === ci.assign ? 'cur' : ''} ${d === c.ids.length ? 'done' : ''} ${locked ? 'future' : ''}" data-course="${n}" ${locked ? 'disabled' : ''}><b>${n}단계</b><span>${esc(c.title)}</span><i>${locked ? '🔒' : `${d}/${c.ids.length}`}</i></button>`;
        }).join('')}</div>
        <div class="row"><button class="btn ghost" id="out">로그아웃</button></div>
      </section>`;
    app.querySelector('#out').onclick = async () => { await window.Store.logout(); showStart(); };
    app.querySelectorAll('[data-course]').forEach(b => b.addEventListener('click', () => startLearn(prog, +b.dataset.course)));
    app.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.mode === 'learn') return startLearn(prog, learnN);
      if (!ci.challengeOpen) return toast('1단계 기본 커피를 모두 마치면 도전 모드가 열려요.');
      startChallenge(prog, ci);
    }));
  }

  /* ---------- 작업대 재료 (2026-12-28) ---------- */
  // 실제 매장처럼 재료 28개를 늘 모두 놓는다 (레벨별 후보 수와 단계별 열림을 없앰)
  const ALL_INGREDIENTS = INGREDIENT_GROUPS.flatMap(g => g.items.map(i => i.id));
  const copyStep = s => (s.sub ? { k: s.k, sub: s.sub.slice() } : { k: s.k });
  function newPlay(problem) {
    return {
      problem, shelf: new Set(ALL_INGREDIENTS), steps: [], shot: [], target: 'cup', found: [], hintLog: [], usedPlace: false, usedQuestion: false,
      attempts: [], wrongAttempts: 0, startedAt: Date.now(), tab: 'ing',
    };
  }

  /* ---------- 배움 모드: 한 단계 = 그 분야 메뉴 전부, 쉬운 것부터 ---------- */
  function startLearn(prog, n) {
    S.mode = 'learn';
    const ids = COURSE[n - 1].ids;
    let todo = ids.filter(id => !prog.got.has(id));
    const replay = !todo.length;
    if (replay) todo = ids.slice();
    const problems = todo.map(byId).filter(Boolean).sort((a, b) => a.rating - b.rating);
    S.round = { week: n, total: ids.length, doneBefore: ids.length - (replay ? ids.length : todo.length), replay, problems, idx: 0, results: [], startCount: prog.got.size };
    startProblem();
  }
  function startProblem() {
    S.play = newPlay(S.round.problems[S.round.idx]);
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
          <span class="step-ico">${s.k === 'shot' ? window.MixSVG.shotIcon(s.sub) : icon(s.k)}</span>
          <span class="step-name ${s.k === 'shot' ? 'ing shot' : ITEMS[s.k].type}">${esc(stepName(s))}</span>
          <span class="step-tools">
            <button class="icon" data-act="up" title="앞으로" ${i === 0 ? 'disabled' : ''}>◀</button>
            <button class="icon" data-act="down" title="뒤로" ${i === P.steps.length - 1 ? 'disabled' : ''}>▶</button>
            <button class="icon" data-act="del" title="빼기">✕</button>
          </span>
        </div>
      </li>`).join('') : `<li class="muted small empty-recipe">${c.recipeEmpty}</li>`;

    const inRecipe = k => P.steps.some(s => s.k === k || (s.sub || []).includes(k));
    const toShot = P.target === 'shot';
    const tile = it => {
      const act = ITEMS[it.id].type === 'act';
      const cls = (P.shot.includes(it.id) ? ' in-shot' : (inRecipe(it.id) ? ' on' : '')) + (act ? ' tool' : '');
      return `<button class="tile${cls}" data-add="${it.id}" title="${esc(it.name)}" ${toShot && act ? 'disabled' : ''}>${icon(it.id)}<span>${esc(it.name)}</span></button>`;
    };
    // 샷잔 (2026-12-28): 담을 곳을 '샷잔'으로 바꾸면 재료가 샷잔에 모이고, '샷잔 붓기'로 큰 잔에 한 번에 붓는다
    const targetBar = `<div class="target-bar"><span>담을 곳</span>
        <button class="tgt${toShot ? '' : ' on'}" data-target="cup">🥛 큰 잔</button>
        <button class="tgt${toShot ? ' on' : ''}" data-target="shot">🥃 샷잔</button></div>`;
    const palette = P.tab === 'ing'
      ? targetBar + INGREDIENT_GROUPS.map(g => {
          const items = g.items.filter(it => P.shelf.has(it.id));
          return items.length ? `<div class="tile-group"><span class="tile-title">${g.name}</span><div class="tile-row">${items.map(tile).join('')}</div></div>` : '';
        }).join('')
      : `<div class="tile-group"><span class="tile-title">조리 도구를 눌러 동작을 더해요</span><div class="tile-row">${ACTIONS.map(tile).join('')}</div></div>`;

    const clueTotal = Object.keys(pr.clues).length;
    const rq = pr.request;
    const requestHTML = rq ? (learn
      ? `<div class="request memo"><span class="rq-who">🙋 ${esc(rq.lw)}</span><p>“${esc(rq.l)}”</p></div>`
      : `<div class="request memo case ${pr.rare ? 'rare' : ''}"><span class="rq-who">📁 의뢰인 · ${esc(rq.cw)}</span><p>${esc(rq.c)}</p></div>`) : '';

    const head = learn
      ? `<span>🌱 ${c.modeName}</span>
          <strong>${S.round.week}단계 · ${esc(COURSE[S.round.week - 1].title)}</strong>
          <span class="tag rating" title="어려움 rating ${pr.rating}">${ratingLabel(pr.rating)}</span>
          <span class="progress">${S.round.replay ? '다시 풀기' : `${S.round.doneBefore + S.round.results.length} / ${S.round.total} 완성`}</span>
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
                <button class="wb-reset" id="reset" ${P.steps.length || P.shot.length ? '' : 'disabled'} title="넣은 재료와 동작을 모두 비워요">🧽 잔 비우기</button>
                <div class="mix-stage">${window.MixSVG.render(P.steps, ITEMS, { animate: P.animate, formal: !learn, cup: pr.cup })}</div>
                <div class="shot-station${toShot ? ' active' : ''}${P.shot.length ? ' filled' : ''}">
                  <button class="shot-glass" data-target="shot" title="샷잔에 담기">${window.MixSVG.shotSVG(P.shot)}</button>
                  <span class="shot-label">${P.shot.length ? esc(P.shot.map(k => ITEMS[k].name).join(' + ')) : '샷잔'}</span>
                  <button class="shot-pour" id="pourShot" ${P.shot.length ? '' : 'disabled'}>샷잔 붓기</button>
                </div>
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
      const z = parseFloat(document.documentElement.style.zoom) || 1;  // 웹 기본: 화면 배율만큼 나눈다
      m.style.left = `${(e.clientX - box.left) / z}px`;
      m.style.top = `${(e.clientY - box.top) / z}px`;
      scene.appendChild(m);
      setTimeout(() => m.remove(), 900);
    }));
    app.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => { P.tab = el.dataset.tab; renderPlay(); }));
    app.querySelectorAll('[data-target]').forEach(el => el.addEventListener('click', () => {
      P.target = el.dataset.target; if (P.target === 'shot') P.tab = 'ing'; renderPlay();
    }));
    const pour = app.querySelector('#pourShot');
    if (pour) pour.addEventListener('click', () => {
      if (!P.shot.length) return;
      P.steps.push({ k: 'shot', sub: P.shot.slice() }); P.shot = []; P.target = 'cup'; P.animate = true;
      renderPlay();
    });
    app.querySelectorAll('[data-add]').forEach(el => el.addEventListener('click', () => {
      const k = el.dataset.add;
      if (P.target === 'shot' && ITEMS[k].type === 'ing') {
        const si = P.shot.indexOf(k);
        if (si >= 0) P.shot.splice(si, 1); else P.shot.push(k);
        renderPlay(); return;
      }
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
      if (!P.steps.length && !P.shot.length) return;
      modal(`<h3>🧽 잔을 비울까요?</h3><p>넣은 재료와 동작 ${P.steps.length}개${P.shot.length ? '와 샷잔' : ''}이 모두 지워져요. 찾은 단서 카드는 그대로 남아요.</p>
        <div class="row"><button class="btn ghost" data-close>그대로 두기</button><button class="btn primary" id="doReset">비우기</button></div>`, m => {
        m.querySelector('#doReset').addEventListener('click', () => {
          P.steps = []; P.shot = []; P.target = 'cup';
          closeModal(); renderPlay(); toast('잔을 비웠어요. 처음부터 다시 만들어 보세요.');
        });
      });
    });
    const h = app.querySelector('#hint');
    if (h) h.addEventListener('click', useHint);
    app.querySelector('#submit').addEventListener('click', () => {
      if (P.shot.length) { toast('샷잔에 담은 것을 아직 큰 잔에 붓지 않았어요. "샷잔 붓기"를 눌러 주세요.'); return; }
      return S.mode === 'learn' ? submitLearn() : submitCup();
    });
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
        <figure><div class="cmp-glass">${window.MixSVG.render(steps, ITEMS, { formal, cup: problem.cup })}</div><figcaption>내가 만든 잔</figcaption></figure>
        <span class="cmp-vs">↔</span>
        <figure><div class="cmp-glass">${window.DrinkSVG.render(problem, { interactive: false })}</div><figcaption>${formal ? '증거 사진' : '사진 속 음료'}</figcaption></figure>
      </div>`;
  }

  /* ---------- 배움 모드 제출 (T5): 점수·맞음·틀림을 보여 주지 않는다. 틀린 항목은 기록에만 ---------- */
  function submitLearn() {
    const P = S.play;
    const steps = P.steps.map(copyStep);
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
      finalSteps: P.steps.map(s => Object.assign(copyStep(s), { name: stepName(s) })),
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
            ${rq ? `<div class="reaction memo"><span class="rq-who">🙋 ${esc(rq.lw)}</span><p>“${esc(c.reactions[Math.floor(Math.random() * c.reactions.length)])}”</p></div>` : ''}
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

    stowCards([{ pr, rare: false, stamp: rec.allClues }]);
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

  /* ---------- 배움 모드 요약: 단계를 마치면 다음 단계가 열린다 ---------- */
  async function showLearnSummary() {
    renderNav();
    const prog = await loadProgress();
    const ci = courseInfo(prog);
    const n = S.round.week, title = COURSE[n - 1].title;
    const done = ci.doneCount(n) === ci.total(n);
    const nextOpened = done && !S.round.replay && n < COURSE.length;
    app.innerHTML = `
      <section class="summary paper">
        <h2>🌱 ${n}단계 · ${esc(title)} ${done ? '완료!' : '진행 중'}</h2>
        <p>${done ? `${esc(title)} 메뉴 ${ci.total(n)}잔을 모두 완성했어요. 어떤 단서가 가장 기억에 남나요?` : `${esc(title)} 메뉴 ${ci.doneCount(n)} / ${ci.total(n)}잔을 완성했어요.`}</p>
        ${nextOpened ? `<p class="note">🔓 ${n + 1}단계 「${esc(COURSE[n].title)}」가 열렸어요!</p>` : ''}
        ${n === 1 && done && !S.round.replay ? '<p class="note">🔓 도전 모드가 열렸어요! 3분 동안 매장 동료들과 겨뤄 보세요.</p>' : ''}
        <p class="lv-line">📒 모은 메뉴 ${prog.got.size} / ${PROBLEMS.length}</p>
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
      <span class="ic-kind">${ITEMS[k].type === 'act' ? '조리 도구' : '재료'}</span><p>${esc(ITEM_CARD[k])}</p></div>`;
  }

  /* ---------- 도전 모드: 3분 경쟁 (M4·M7·M8·M10·M11·3장·9장) ---------- */
  // 지금까지 끝낸 단계의 메뉴에서, rating 낮은 것부터 점점 어렵게. 레어 다섯 개 중 하나가 약 다섯 잔에 한 잔꼴로 끼어든다 (2026-12-28)
  function startChallenge(prog, ci) {
    S.mode = 'challenge';
    const doneCourses = COURSE.filter((c, i) => ci.doneCount(i + 1) >= c.ids.length);
    const ids = new Set(doneCourses.flatMap(c => c.ids));
    const pool = PROBLEMS.filter(p => ids.has(p.id));
    const queue = [];
    [1, 2, 3, 4].forEach(r => queue.push(...shuffle(pool.filter(p => p.rating === r))));
    // 아직 모으지 않은 레어를 먼저 고른다
    const fresh = RARES.filter(p => !prog.rareGot.has(p.id));
    const rare = shuffle(fresh.length ? fresh : RARES)[0] || null;
    S.run = { week: boardWeek(S.group), queue, qi: 0, rare, rareShown: false, left: CHALLENGE_SEC, cups: [], gotBefore: new Set(prog.got), rareBefore: new Set(prog.rareGot), timer: null };
    modal(`<h3>🔍 3분 도전</h3>
      <ul class="rules">
        <li>📋 지금까지 마친 단계(${doneCourses.map(c => esc(c.title)).join(' · ')})의 메뉴가 나와요.</li>
        <li>⏱ 제한 시간 <b>3분</b>. 시간 안에 사건(음료)을 몇 잔이든 풀 수 있어요.</li>
        <li>📝 한 잔에 <b>한 번</b>만 제출하고, 바로 다음 사건으로 넘어가요. 채점은 3분이 끝난 뒤에 한 번에 보여 줘요.</li>
        <li>🎯 점수는 얼마나 정확한지로 매겨요. 대충 내면 50점이 안 돼 0점이 되니 단서를 꼼꼼히 찾아요.</li>
        <li>⭐ 어려운 메뉴일수록 점수가 커지고(최대 2배), 🌟 레어 메뉴는 2배예요.</li>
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
    S.play = newPlay(problem);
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
    const steps = P.steps.map(copyStep);
    const sc = window.Judge.cupScore(pr, steps);
    const cup = { problem: pr, steps, found: P.found.slice(), base: sc.base, points: sc.points, mult: sc.mult, j: sc.j, correct: sc.correct, need: sc.need, extra: sc.extra,
      durationSec: Math.round((Date.now() - P.startedAt) / 1000) };
    R.cups.push(cup);
    const rec = {
      mode: 'challenge', week: R.week, problemId: pr.id, drinkName: pr.name, rating: pr.rating, rare: !!pr.rare,
      solved: sc.j.solved, cupScore: sc.base, points: sc.points,
      attemptsDetail: [{ wrongItems: window.Judge.wrongItems(sc.j) }], wrongAttempts: sc.j.solved ? 0 : 1, hintsUsed: 0,
      foundClues: P.found.map(f => ({ id: f.id, text: pr.clues[f.id], at: f.at })),
      finalSteps: P.steps.map(s => Object.assign(copyStep(s), { name: stepName(s) })),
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
        <details><summary>🗂 이 사건의 추론 기록</summary>${recordHTML({ mode: 'challenge', foundClues: c.found.map(f => ({ text: c.problem.clues[f.id], at: f.at })), finalSteps: c.steps.map(s => ({ name: stepName(s) })), durationSec: c.durationSec })}</details>
      </div>`;
    };
    const myIdx = rows.findIndex(r => r.uid === S.player.uid);
    const boardHTML = !boardOn ? '<p class="muted small">이 매장은 매니저가 순위표를 꺼 두었어요.</p>'
      : `<ol class="board-list">${rows.slice(0, 5).map((r, i) => `<li class="${r.uid === S.player.uid ? 'me' : ''}"><span>${i + 1}위</span><b>${esc(r.nickname)}</b><span>${r.best}점</span></li>`).join('') || '<li class="muted small">아직 기록이 없어요.</li>'}</ol>
        ${myIdx >= 5 ? `<p class="small">내 순위: <b>${myIdx + 1}위</b> (${rows[myIdx].best}점)</p>` : ''}
        <p class="small muted">이번 주 최고 점수로 매기고, 다음 주에 처음부터 다시 시작해요.</p>`;

    app.innerHTML = `
      <section class="summary paper run-result">
        <h2>🔍 3분 도전 결과</h2>
        <p class="score big">이번 도전 점수 <b>${total}</b>점 <span class="muted small">(${R.cups.length}잔 제출)</span></p>
        ${newGot.length ? `<p class="note">📒 레시피 수첩에 새로 담긴 음료: ${newGot.map(esc).join(', ')}</p>` : ''}
        ${newRare ? `<p class="note gold">🌟 레어 메뉴 「${esc(newRare.problem.name)}」를 금테 카드로 모았어요!</p>` : ''}
        <h3>📁 사건별 채점</h3>
        <div class="cups">${R.cups.map(cupHTML).join('') || '<p class="muted">제출한 사건이 없어요.</p>'}</div>
        <h3>🏆 우리 매장 이번 주 순위</h3>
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
    const stowList = [];
    R.cups.forEach(c => {
      const id = c.problem.id;
      if (c.base < 80 || stowList.some(x => x.pr.id === id)) return;
      if (c.problem.rare ? R.rareBefore.has(id) : R.gotBefore.has(id)) return;
      stowList.push({ pr: c.problem, rare: !!c.problem.rare, stamp: c.found.length === Object.keys(c.problem.clues).length });
    });
    stowCards(stowList);
    app.querySelector('#again').onclick = async () => { S.run = null; const prog = await loadProgress(); startChallenge(prog, courseInfo(prog)); };
    // AI 피드백은 맨 마지막에, 도전 전체를 보고 한 번만 (3장·5장)
    const fb = await window.AIFeedback.getRun(R.cups);
    const aiEl = document.getElementById('ai');
    if (aiEl) aiEl.innerHTML = `${esc(fb.text)}${fb.source === 'rule' ? '<span class="small muted"> (AI 연결 전 기본 피드백)</span>' : ''}`;
  }

  /* ---------- 카드 수납 연출 (2026-12-28): 카드가 나타났다가 상단 '레시피 수첩'으로 날아 들어간다 ----------
   * 배움 모드는 완성할 때마다 한 장, 도전 모드는 3분이 끝난 뒤 새로 모은 카드를 한꺼번에. 화면을 누르면 바로 넘어간다. */
  function stowCards(cards) {
    if (!cards || !cards.length) return Promise.resolve();
    S.justStowed = new Set(cards.map(c => c.pr.id));
    const target = document.querySelector('#nav [data-go="library"]');
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bump = () => { if (!target) return; target.dataset.plus = '+' + cards.length; target.classList.remove('stow-hit'); void target.offsetWidth; target.classList.add('stow-hit'); };
    if (reduce) { bump(); return Promise.resolve(); }
    return new Promise(resolve => {
      const ov = document.createElement('div');
      ov.className = 'stow';
      ov.setAttribute('role', 'status');
      ov.innerHTML = `
        <p class="stow-title">${cards.length > 1 ? `새 카드 ${cards.length}장을 레시피 수첩에 담아요` : '레시피 수첩에 담아요'}</p>
        <div class="stow-row">${cards.map((c, i) => `
          <div class="stow-card ${c.rare ? 'rare' : ''}" style="--i:${i}">
            <div class="stow-face">
              <div class="drink-box tiny">${window.DrinkSVG.render(c.pr, { interactive: false })}</div>
              <b>${esc(c.pr.name)}</b>
              <span>${c.rare ? '레어 카드' : ratingLabel(c.pr.rating)}</span>
              ${c.stamp ? '<i class="stow-stamp" title="단서를 모두 찾았어요">🔍</i>' : ''}
            </div>
          </div>`).join('')}</div>
        <p class="stow-skip">화면을 누르면 바로 넘어가요</p>`;
      document.body.appendChild(ov);
      let done = false;
      const finish = () => { if (done) return; done = true; ov.remove(); bump(); resolve(); };
      ov.addEventListener('click', finish);
      const hold = 1100 + Math.min(cards.length, 6) * 160;
      setTimeout(() => {
        if (done) return;
        const tr = target ? target.getBoundingClientRect() : { left: innerWidth - 90, top: 8, width: 80, height: 30 };
        const tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2;
        ov.classList.add('flying');
        const els = [...ov.querySelectorAll('.stow-card')];
        els.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const z = parseFloat(document.documentElement.style.zoom) || 1;
          const dx = (tx - (r.left + r.width / 2)) / z, dy = (ty - (r.top + r.height / 2)) / z;
          el.animate([
            { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
            { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 50}px) scale(.62) rotate(-6deg)`, opacity: 1, offset: 0.45 },
            { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(-16deg)`, opacity: 0.15 },
          ], { duration: 780, delay: i * 140, easing: 'cubic-bezier(.55, 0, .7, .2)', fill: 'forwards' });
        });
        setTimeout(bump, 650);
        setTimeout(finish, 780 + (els.length - 1) * 140 + 200);
      }, hold);
    });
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
    const just = S.justStowed || new Set(); S.justStowed = null;
    const openItems = Object.keys(ITEM_CARD);
    const card = (p, i, gold) => {
      const r = bestBy[p.id];
      const state = r ? 'got' : (prog.met.has(p.id) ? 'met' : 'locked');
      return `<button class="lib-card paper ${state} ${gold ? 'gold' : ''} ${r && just.has(p.id) ? 'just' : ''}" data-lib="${p.id}" style="--r:${((i * 29) % 5) - 2}deg" ${r ? '' : 'disabled'}>
            <div class="drink-box tiny">${window.DrinkSVG.render(p, { interactive: false, silhouette: state === 'locked' })}</div>
            <strong>${r ? esc(p.name) : '???'}</strong>
            <span class="tag rating">${gold ? '🌟 레어' : ratingLabel(p.rating)}</span>
            ${state === 'met' ? '<span class="met-note">만나 봤어요</span>' : ''}
            ${r && just.has(p.id) ? '<span class="new-tag">NEW</span>' : ''}
            ${gold && r ? '<i class="sparkle s1"></i><i class="sparkle s2"></i><i class="sparkle s3"></i>' : ''}
            ${stamped.has(p.id) ? '<span class="mag-stamp" title="단서를 모두 찾고 완성했어요">🔍</span>' : ''}
          </button>`;
    };
    const cards = COURSE.map((c, ci) => `<h3 class="ic-head">${ci + 1}단계 · ${esc(c.title)} <span class="muted small">${c.ids.filter(id => bestBy[id]).length} / ${c.ids.length}</span></h3><div class="shelf">${c.ids.map(byId).filter(Boolean).map((p, i) => card(p, i, false)).join('')}</div>`).join('');
    app.innerHTML = `
      <section class="library">
        <div class="shelf-head wood"><h2>📒 레시피 수첩</h2><span>모은 메뉴 ${prog.got.size} / ${PROBLEMS.length}</span></div>
        ${cards}
        <p class="small muted">🔍 도장은 그 음료의 단서를 모두 찾고 완성했다는 표시예요. 흐린 카드는 도전 모드에서 만나 봤지만 아직 모으지 못한 음료예요(80점 이상이면 모여요). 모은 음료를 누르면 그 음료를 풀 때의 내 추론 과정을 다시 볼 수 있어요. 레시피 정답은 보여 주지 않아요.</p>
        <h3 class="ic-head">🌟 레어 음료 (금테 카드 · ${prog.rareGot.size} / ${RARES.length})</h3>
        <p class="small muted">도전 모드에서만 가끔 나오는 레어 메뉴예요. 과정 진도에는 들어가지 않아요.</p>
        <div class="shelf">${RARES.map((p, i) => card(p, i, true)).join('')}</div>
        ${openItems.length ? `<h3 class="ic-head">🫙 재료·조리 도구 카드</h3><div class="item-cards">${openItems.map(itemCard).join('')}</div>` : ''}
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

  /* 매니저 화면은 별도 사이트 dashboard/ 에 있다 (2026-12-28). 게임에는 크루 화면만 둔다. */

  // 새로고침해도 크루 로그인이 이어지게
  window.Store.resume().then(p => { if (p) { S.player = p; showHome(); } else showStart(); }).catch(() => showStart());
})();
