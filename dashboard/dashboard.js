/* 「한 잔의 단서」 선생님 대시보드 (별도 사이트, 2026-12-28)
 * 결정 출처: CLAUDE.md 「판정과 결과」 — 관리자는 운영자가 만든 이메일 계정으로 들어가 자기 그룹 기록만 본다.
 * 보여 주는 것: 학생별·문제별 틀린 항목, 학생별 추론 기록, 그룹 전체에서 많이 틀린 항목,
 *              다시 도전 횟수·힌트 사용, 주차 진행, 도전 모드 순위, 발급 명단, 주차표·순위표 설정.
 * 접근 제한은 Supabase RLS가 한다(선생님은 자기 그룹만 읽고 설정만 바꾼다).
 */
(function () {
  const G = window.GAME_DATA;
  const { PROBLEMS, RARES, WEEK_COUNT, WEEK_STAGE, WEEK_TITLE, ratingLabel } = G;
  const Store = window.Store;
  const root = document.getElementById('root');
  const S = { admin: null, groups: [], key: null, tab: 'overview', boardWeek: null, cache: {} };

  const TABS = [
    ['overview', '개요'],
    ['students', '학생'],
    ['problems', '문제'],
    ['board', '도전 순위'],
    ['roster', '아이디 명단'],
    ['settings', '주차표·설정'],
  ];

  /* ---------- 도우미 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DRINKS = {};
  PROBLEMS.forEach(p => { DRINKS[p.id] = p; });
  RARES.forEach(p => { DRINKS[p.id] = p; });
  const isCollected = r => r.solved || (r.cupScore != null && r.cupScore >= 80);
  const fmt1 = n => (Math.round(n * 10) / 10).toFixed(1);
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const dateTxt = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function currentWeek(group) {
    const [y, m, d] = String(group.startDate).split('-').map(Number);
    const start = new Date(y, (m || 1) - 1, d || 1);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const days = Math.floor((now - start) / 86400000);
    if (!(days >= 0)) return 1;
    return Math.min(WEEK_COUNT, Math.floor(days / Math.max(1, group.weekDays || 7)) + 1);
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }
  const wrongOf = r => (r.attemptsDetail || []).flatMap(a => a.wrongItems || []);
  const countMap = arr => arr.reduce((m, k) => { m[k] = (m[k] || 0) + 1; return m; }, {});
  const topN = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);

  /* ---------- 데이터 정리 ---------- */
  async function load(key, force) {
    if (S.cache[key] && !force) return S.cache[key];
    const [group, recs] = await Promise.all([Store.getGroup(key), Store.groupRecords(key)]);
    let roster = [];
    try { roster = await Store.roster(key); } catch (e) { /* 명단을 못 읽어도 나머지는 보여 준다 */ }
    const cur = currentWeek(group);

    // 학생: 기록의 학생 고유값 기준 (닉네임은 바뀔 수 있어 가장 최근 것을 쓴다)
    const students = {};
    recs.slice().sort((a, b) => a.createdAt - b.createdAt).forEach(r => {
      const id = r.studentUid || r.nickname;
      const s = (students[id] = students[id] || { id, nickname: r.nickname, recs: [] });
      s.nickname = r.nickname || s.nickname;
      s.recs.push(r);
    });
    Object.values(students).forEach(s => {
      const learn = s.recs.filter(r => r.mode !== 'challenge');
      const got = new Set(s.recs.filter(r => !r.rare && isCollected(r)).map(r => r.problemId));
      s.weekDone = group.weeks.map(ids => ids.filter(id => got.has(id)).length);
      s.collected = got.size;
      s.retries = learn.reduce((a, r) => a + (r.wrongAttempts || 0), 0);
      s.hints = learn.reduce((a, r) => a + (r.hintsUsed || 0), 0);
      s.learnCount = learn.length;
      s.challengeCount = s.recs.length - learn.length;
      s.wrong = s.recs.flatMap(wrongOf);
      s.last = s.recs.length ? s.recs[s.recs.length - 1].createdAt : 0;
    });
    // 기록이 아직 없는 가입 학생도 명단에서 보이게
    roster.filter(r => r.activated && !Object.values(students).some(s => s.nickname === r.nickname)).forEach(r => {
      students['roster:' + r.userId] = { id: 'roster:' + r.userId, nickname: r.nickname, recs: [], weekDone: group.weeks.map(() => 0), collected: 0, retries: 0, hints: 0, learnCount: 0, challengeCount: 0, wrong: [], last: 0 };
    });

    const learnRecs = recs.filter(r => r.mode !== 'challenge');
    const data = { key, group, recs, learnRecs, roster, cur, students: Object.values(students).sort((a, b) => a.nickname.localeCompare(b.nickname, 'ko')) };
    S.cache[key] = data;
    return data;
  }

  /* ---------- 로그인 ---------- */
  function showLogin(msg) {
    root.innerHTML = `
      <div class="login-wrap">
        <form class="login" id="f" novalidate>
          <div class="brand">한 잔의 단서</div>
          <h1>선생님 대시보드</h1>
          <p>맡은 그룹 학생들의 배움 기록과 도전 결과를 확인하고, 주차표를 설정합니다.</p>
          ${Store.live ? `
            <label class="field"><span>이메일</span><input name="email" type="email" required autocomplete="username"></label>
            <label class="field"><span>비밀번호</span><input name="pw" type="password" required autocomplete="current-password"></label>
            <p class="err" id="err">${esc(msg || '')}</p>
            <button class="btn primary block">로그인</button>
            <p class="small muted" style="margin:16px 0 0">계정은 게임 운영자가 발급합니다. 이 화면에는 가입 양식이 없습니다.</p>` : `
            <div class="note">Supabase 설정이 없어 시연 모드로 열렸습니다. 예시 기록이 든 그룹(DEMO24)을 볼 수 있습니다.</div>
            <button class="btn primary block" id="demo" type="button">시연용 계정으로 보기</button>`}
        </form>
      </div>`;
    const f = document.getElementById('f');
    if (Store.live) {
      f.onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(f);
        const btn = f.querySelector('button');
        btn.disabled = true;
        try { S.admin = await Store.adminLogin(String(fd.get('email')).trim(), fd.get('pw')); await enter(); }
        catch (err) { document.getElementById('err').textContent = err.message; btn.disabled = false; }
      };
      f.querySelector('input').focus();
    } else {
      document.getElementById('demo').onclick = async () => { S.admin = await Store.adminLogin(); await enter(); };
    }
  }

  async function enter() {
    S.groups = await Store.adminGroups(S.admin);
    S.key = S.key || (S.groups[0] && S.groups[0].key) || null;
    render();
  }

  async function logout() {
    await Store.logout();
    Object.assign(S, { admin: null, groups: [], key: null, tab: 'overview', boardWeek: null, cache: {} });
    showLogin();
  }

  /* ---------- 틀 ---------- */
  async function render() {
    const g = S.groups.find(x => x.key === S.key);
    root.innerHTML = `
      <header class="topbar">
        <div class="title">한 잔의 단서<span>선생님 대시보드</span></div>
        <div class="spacer"></div>
        <span class="who">${esc(S.admin.email)}</span>
        <button class="link" id="out">로그아웃</button>
      </header>
      <div class="layout">
        <nav class="side" aria-label="내 그룹">
          <h2>내 그룹</h2>
          ${S.groups.map(x => `<button class="group-btn ${x.key === S.key ? 'on' : ''}" data-g="${esc(x.key)}"><b>${esc(x.name || x.key)}</b><span>${esc(x.key)}</span></button>`).join('') || '<p class="small muted" style="padding:0 10px">맡은 그룹이 없습니다.</p>'}
          <p class="help">그룹과 학생 아이디는 게임 운영자가 발급합니다. 추가가 필요하면 운영자에게 요청해 주세요.</p>
        </nav>
        <main class="main" id="main">
          ${g ? `
            <div class="page-head">
              <div><h1>${esc(g.name || g.key)}</h1><div class="sub" id="sub">그룹 키 ${esc(g.key)}</div></div>
              <button class="btn" id="reload">새로고침</button>
            </div>
            <div class="tabs" role="tablist">${TABS.map(([id, label]) => `<button class="tab ${id === S.tab ? 'on' : ''}" role="tab" aria-selected="${id === S.tab}" data-tab="${id}">${label}</button>`).join('')}</div>
            <div id="view"><p class="muted">불러오는 중입니다…</p></div>` : `
            <div class="panel"><div class="empty">아직 맡은 그룹이 없습니다. 게임 운영자에게 그룹 발급을 요청해 주세요.</div></div>`}
        </main>
      </div>`;
    document.getElementById('out').onclick = logout;
    root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.key = b.dataset.g; S.boardWeek = null; render(); });
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); });
    if (!g) return;
    document.getElementById('reload').onclick = async () => { await load(S.key, true); render(); toast('최신 기록을 불러왔습니다.'); };
    const view = document.getElementById('view');
    try {
      const d = await load(S.key);
      document.getElementById('sub').innerHTML = `그룹 키 ${esc(d.key)} · 지금 <b>${d.cur}주 차</b> (${esc(WEEK_TITLE[d.cur - 1])}) · 시작일 ${esc(d.group.startDate)}${d.recs.some(r => r.sample) ? ' <span class="chip warn">예시 데이터 포함</span>' : ''}`;
      ({ overview, students, problems, board, roster, settings })[S.tab](view, d);
    } catch (err) {
      view.innerHTML = `<div class="panel"><div class="empty">기록을 불러오지 못했습니다: ${esc(err.message)}</div></div>`;
    }
  }

  /* ---------- 개요 ---------- */
  function overview(view, d) {
    const joined = d.roster.filter(r => r.activated).length;
    const curIds = d.group.weeks[d.cur - 1] || [];
    const doneNow = d.students.filter(s => s.weekDone[d.cur - 1] >= curIds.length).length;
    const n = d.learnRecs.length;
    const avgRetry = n ? d.learnRecs.reduce((a, r) => a + (r.wrongAttempts || 0), 0) / n : 0;
    const avgHint = n ? d.learnRecs.reduce((a, r) => a + (r.hintsUsed || 0), 0) / n : 0;
    const top = topN(countMap(d.recs.flatMap(wrongOf)), 8);
    const base = Math.max(1, d.students.length);
    view.innerHTML = `
      <div class="kpis">
        <div class="kpi"><div class="label">가입한 학생</div><div class="value">${joined}<small>/ ${d.roster.length}명</small></div><div class="foot">발급한 아이디 기준</div></div>
        <div class="kpi"><div class="label">${d.cur}주 차 과제 완료</div><div class="value">${doneNow}<small>/ ${d.students.length}명</small></div><div class="foot">그 주 5잔을 모두 완성</div></div>
        <div class="kpi"><div class="label">배움 모드 완성</div><div class="value">${n}<small>잔</small></div><div class="foot">그룹 전체 누적</div></div>
        <div class="kpi"><div class="label">음료당 다시 제출</div><div class="value">${fmt1(avgRetry)}<small>회</small></div><div class="foot">배움 모드 평균</div></div>
        <div class="kpi"><div class="label">음료당 힌트</div><div class="value">${fmt1(avgHint)}<small>회</small></div><div class="foot">배움 모드 평균 (최대 2)</div></div>
      </div>
      <div class="grid-2">
        <section class="panel">
          <div class="panel-head"><h3>주차별 과제 완료</h3><span class="desc">5잔을 모두 완성한 학생 수</span></div>
          <div class="panel-body">
            <ul class="bars">${d.group.weeks.map((ids, w) => {
              const c = d.students.filter(s => s.weekDone[w] >= ids.length).length;
              const open = w + 1 <= d.cur;
              return `<li><span>${w + 1}주 · ${esc(WEEK_TITLE[w])}${open ? '' : ' <span class="muted small">(예정)</span>'}</span><div class="track"><div class="fill" style="width:${(c / base) * 100}%"></div></div><b>${c}</b></li>`;
            }).join('')}</ul>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><h3>그룹 전체에서 많이 틀린 항목</h3><span class="desc">제출마다 틀린 항목 누적</span></div>
          <div class="panel-body">
            ${top.length ? `<ul class="bars">${top.map(([w, c]) => `<li><span>${esc(w)}</span><div class="track"><div class="fill warn" style="width:${(c / top[0][1]) * 100}%"></div></div><b>${c}</b></li>`).join('')}</ul>` : '<p class="empty">아직 기록이 없습니다.</p>'}
          </div>
        </section>
      </div>`;
  }

  /* ---------- 학생 ---------- */
  function students(view, d) {
    const total = d.group.weeks.map(ids => ids.length);
    view.innerHTML = `
      <section class="panel">
        <div class="panel-head"><h3>학생별 기록</h3><span class="desc">행을 누르면 문제별 추론 기록을 볼 수 있습니다. 이 정보는 학생 화면에는 보이지 않습니다.</span></div>
        ${d.students.length ? `
        <div class="table-wrap"><table>
          <thead><tr><th>닉네임</th>${total.map((_, i) => `<th class="c">${i + 1}주</th>`).join('')}<th class="n">완성 잔</th><th class="n">다시 제출</th><th class="n">힌트</th><th class="n">도전</th><th>자주 틀린 항목</th><th>최근 활동</th></tr></thead>
          <tbody>${d.students.map((s, idx) => `
            <tr class="click" data-i="${idx}" tabindex="0">
              <td><b>${esc(s.nickname)}</b></td>
              ${s.weekDone.map((c, w) => {
                const cls = c >= total[w] ? 'done' : (w + 1 < d.cur ? 'late' : '');
                return `<td class="c"><span class="wk ${cls}">${w + 1 <= d.cur || c ? `${c}/${total[w]}` : '–'}</span></td>`;
              }).join('')}
              <td class="n">${s.collected}</td>
              <td class="n">${s.retries}</td>
              <td class="n">${s.hints}</td>
              <td class="n">${s.challengeCount}</td>
              <td><div class="tags">${topN(countMap(s.wrong), 2).map(([w, c]) => `<span class="tag">${esc(w)} ${c}</span>`).join('') || '<span class="muted">—</span>'}</div></td>
              <td class="small muted">${s.last ? dateTxt(s.last) : '기록 없음'}</td>
            </tr>`).join('')}</tbody>
        </table></div>
        <div class="legend"><span><i class="wk done">5/5</i> 그 주 완료</span><span><i class="wk late">2/5</i> 지난 주인데 남음</span><span><i class="wk">1/5</i> 이번 주 진행 중</span><span>다시 제출·힌트는 배움 모드 합계</span></div>` : '<div class="empty">아직 기록이 없습니다.</div>'}
      </section>`;
    view.querySelectorAll('tr[data-i]').forEach(tr => {
      const open = () => studentDrawer(d.students[+tr.dataset.i], d);
      tr.onclick = open;
      tr.onkeydown = e => { if (e.key === 'Enter') open(); };
    });
  }

  function studentDrawer(s, d) {
    const close = () => { scrim.remove(); dr.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    const scrim = document.createElement('div');
    scrim.className = 'scrim'; scrim.onclick = close;
    const dr = document.createElement('aside');
    dr.className = 'drawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', s.nickname + ' 학생 기록');
    const recs = s.recs.slice().sort((a, b) => b.createdAt - a.createdAt);
    dr.innerHTML = `
      <div class="drawer-head">
        <div><h2>${esc(s.nickname)}</h2><div class="small muted">완성 ${s.collected}잔 · 배움 ${s.learnCount}건 · 도전 ${s.challengeCount}건 · 다시 제출 ${s.retries}회 · 힌트 ${s.hints}회</div></div>
        <button class="btn" id="x">닫기</button>
      </div>
      <div class="drawer-body">
        ${recs.map(r => {
          const meta = DRINKS[r.problemId] || {};
          const head = r.mode === 'challenge'
            ? `<span class="chip">도전</span> <span class="num">${r.cupScore != null ? r.cupScore + '점' : ''}</span>`
            : `<span class="chip ${r.solved ? 'ok' : ''}">배움</span> <span class="small muted">제출 ${(r.wrongAttempts || 0) + 1}회 · 힌트 ${r.hintsUsed || 0}회</span>`;
          return `<details class="rec">
            <summary><span><b>${esc(r.drinkName || meta.name || r.problemId)}</b>${r.rare ? ' <span class="chip warn">레어</span>' : ''}<span class="small muted"> · ${dateTxt(r.createdAt)}</span></span><span>${head}</span></summary>
            <div class="in">
              <h4>제출마다 틀린 항목</h4>
              <ol>${(r.attemptsDetail || []).map(a => `<li>${a.wrongItems && a.wrongItems.length ? `<span class="tags">${a.wrongItems.map(w => `<span class="tag bad">${esc(w)}</span>`).join('')}</span>` : '완성'}</li>`).join('') || '<li class="muted">기록 없음</li>'}</ol>
              <h4>찾은 단서와 순서</h4>
              ${r.foundClues && r.foundClues.length ? `<ol>${r.foundClues.map(f => `<li>${esc(f.text)} <span class="small muted">${mmss(f.at)}</span></li>`).join('')}</ol>` : '<p class="muted small">찾은 단서 없음</p>'}
              <h4>만든 레시피 (넣은 순서)</h4>
              ${r.finalSteps && r.finalSteps.length ? `<ol>${r.finalSteps.map(st => `<li>${esc(st.name)}</li>`).join('')}</ol>` : '<p class="muted small">레시피 기록 없음</p>'}
              ${r.mode !== 'challenge' && r.hintLog && r.hintLog.length ? `<h4>힌트 사용</h4><p class="small">${r.hintLog.map(h => `${esc(h.type)} (${mmss(h.at)})`).join(', ')}</p>` : ''}
              <p class="small muted" style="margin:10px 0 0">걸린 시간 ${mmss(r.durationSec)}${meta.stage ? ` · ${meta.stage}단계 · 난이도 ${ratingLabel(meta.rating)}` : ''}</p>
              ${r.reflection ? `<h4>학생의 되돌아보기</h4><p class="quote">${esc(r.reflection)}</p>` : ''}
              ${r.aiFeedback ? `<h4>AI 피드백</h4><p class="quote">${esc(r.aiFeedback)}</p>` : ''}
            </div>
          </details>`;
        }).join('') || '<p class="empty">아직 기록이 없습니다.</p>'}
      </div>`;
    document.body.append(scrim, dr);
    dr.querySelector('#x').onclick = close;
    dr.querySelector('#x').focus();
    document.addEventListener('keydown', onKey);
  }

  /* ---------- 문제 ---------- */
  function problems(view, d) {
    const by = {};
    d.recs.forEach(r => {
      const e = (by[r.problemId] = by[r.problemId] || { id: r.problemId, name: r.drinkName, students: new Set(), subs: 0, wrong: [], learn: 0, retries: 0, scores: [] });
      e.students.add(r.studentUid || r.nickname);
      e.subs += (r.attemptsDetail || []).length || 1;
      e.wrong.push(...wrongOf(r));
      if (r.mode === 'challenge') { if (r.cupScore != null) e.scores.push(r.cupScore); }
      else { e.learn += 1; e.retries += r.wrongAttempts || 0; }
    });
    const rows = Object.values(by).sort((a, b) => (b.wrong.length / b.subs) - (a.wrong.length / a.subs));
    view.innerHTML = `
      <section class="panel">
        <div class="panel-head"><h3>문제별 틀린 항목</h3><span class="desc">틀린 항목이 많은 음료부터</span></div>
        ${rows.length ? `<div class="table-wrap"><table>
          <thead><tr><th>음료</th><th class="c">단계</th><th>난이도</th><th class="n">학생</th><th class="n">제출</th><th class="n">배움 평균 제출</th><th class="n">도전 평균</th><th>자주 틀린 항목</th></tr></thead>
          <tbody>${rows.map(e => {
            const m = DRINKS[e.id] || {};
            return `<tr>
              <td><b>${esc(e.name || m.name || e.id)}</b>${m.rare ? ' <span class="chip warn">레어</span>' : ''}</td>
              <td class="c">${m.stage || '—'}</td>
              <td class="small">${m.rating ? ratingLabel(m.rating) : '—'}</td>
              <td class="n">${e.students.size}</td>
              <td class="n">${e.subs}</td>
              <td class="n">${e.learn ? fmt1(1 + e.retries / e.learn) : '—'}</td>
              <td class="n">${e.scores.length ? Math.round(e.scores.reduce((a, b) => a + b, 0) / e.scores.length) + '점' : '—'}</td>
              <td><div class="tags">${topN(countMap(e.wrong), 3).map(([w, c]) => `<span class="tag">${esc(w)} ${c}</span>`).join('') || '<span class="muted">—</span>'}</div></td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>` : '<div class="empty">아직 기록이 없습니다.</div>'}
      </section>`;
  }

  /* ---------- 도전 순위 ---------- */
  async function board(view, d) {
    const week = S.boardWeek || d.cur;
    view.innerHTML = `
      <section class="panel">
        <div class="panel-head">
          <h3>도전 모드 주간 순위 ${d.group.boardOn === false ? '<span class="chip warn">학생 화면에서 꺼짐</span>' : '<span class="chip ok">학생 화면에 보임</span>'}</h3>
          <select class="select-inline" id="wk" aria-label="주차">${d.group.weeks.map((_, i) => `<option value="${i + 1}" ${i + 1 === week ? 'selected' : ''}>${i + 1}주 차</option>`).join('')}</select>
        </div>
        <div id="bd"><p class="empty">불러오는 중입니다…</p></div>
        <div class="legend"><span>한 주 최고 점수 기준 · 학생 화면에는 상위 5명과 본인 순위만 보입니다 · 켜고 끄기는 주차표·설정 탭</span></div>
      </section>`;
    view.querySelector('#wk').onchange = e => { S.boardWeek = +e.target.value; board(view, d); };
    let rows = [];
    try { rows = await Store.board(d.key, week); } catch (e) { /* 없음 */ }
    view.querySelector('#bd').innerHTML = rows.length ? `<div class="table-wrap"><table>
      <thead><tr><th class="n" style="width:80px">순위</th><th>닉네임</th><th class="n">최고 점수</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(r.nickname)}</b></td><td class="n">${r.best}</td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="empty">이 주에는 도전 기록이 없습니다.</p>';
  }

  /* ---------- 아이디 명단 ---------- */
  function roster(view, d) {
    const joined = d.roster.filter(r => r.activated).length;
    view.innerHTML = `
      <section class="panel">
        <div class="panel-head"><h3>발급한 학생 아이디 <span class="muted small">${joined} / ${d.roster.length}명 가입</span></h3><button class="btn" id="print">인쇄</button></div>
        ${d.roster.length ? `<div class="table-wrap"><table>
          <thead><tr><th>학생 아이디</th><th>상태</th><th>닉네임</th></tr></thead>
          <tbody>${d.roster.map(r => `<tr><td class="num"><b>${esc(r.userId)}</b></td><td>${r.activated ? '<span class="chip ok">가입함</span>' : '<span class="chip">가입 전</span>'}</td><td>${r.activated ? esc(r.nickname) : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody>
        </table></div>
        <div class="legend"><span>학생은 처음 한 번 그룹 키 ${esc(d.key)}와 아이디로 가입하며 비밀번호와 닉네임을 직접 정합니다. 비밀번호 초기화나 아이디 추가는 운영자에게 요청해 주세요.</span></div>` : '<div class="empty">발급된 아이디가 없습니다.</div>'}
      </section>`;
    const p = view.querySelector('#print');
    if (p) p.onclick = () => window.print();
  }

  /* ---------- 주차표·설정 (M3·M9·6장): 주마다 그 주 단계까지의 음료만 고른다 ---------- */
  function settings(view, d, draftWeeks) {
    const group = d.group;
    const weeks = (draftWeeks || group.weeks).map(w => w.slice());
    const opt = (w, sel) => PROBLEMS.filter(p => p.stage <= WEEK_STAGE[w]).sort((a, b) => a.stage - b.stage || a.rating - b.rating)
      .map(p => `<option value="${esc(p.id)}" ${p.id === sel ? 'selected' : ''}>${esc(p.name)} · ${p.stage}단계 · ${ratingLabel(p.rating)}</option>`).join('');
    view.innerHTML = `
      <section class="panel">
        <div class="panel-head"><h3>진행 설정</h3><span class="desc">지금 ${d.cur}주 차</span></div>
        <div class="panel-body form-row">
          <label class="field" style="margin:0"><span>시작일</span><input type="date" id="start" value="${esc(group.startDate)}"></label>
          <label class="field" style="margin:0"><span>한 주 길이 (일)</span><input type="number" id="days" min="1" max="30" value="${group.weekDays || 7}"></label>
          <label class="check"><input type="checkbox" id="boardOn" ${group.boardOn !== false ? 'checked' : ''}> 학생에게 도전 모드 순위표 보여 주기</label>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><h3>주차표 (한 주 5잔)</h3><span class="desc">주마다 그 주 단계까지의 음료만 고를 수 있습니다. 같은 그룹 학생은 모두 같은 과제를 받습니다.</span></div>
        <div class="panel-body">
          ${weeks.map((ids, w) => `
            <div class="week-edit">
              <div class="wt"><b>${w + 1}주 · ${esc(WEEK_TITLE[w])}</b><span>${WEEK_STAGE[w]}단계까지 · 이번 주 레어: ${esc((RARES.find(r => r.id === group.rares[w]) || {}).name || '—')}</span></div>
              <div class="sels">${ids.map((id, i) => `<select data-w="${w}" data-i="${i}" aria-label="${w + 1}주 ${i + 1}번째 음료">${opt(w, id)}</select>`).join('')}</div>
            </div>`).join('')}
          <p class="err" id="err"></p>
        </div>
        <div class="actions"><button class="btn" id="reset">기본 주차표로 되돌리기</button><button class="btn primary" id="save">저장</button></div>
      </section>`;
    view.querySelectorAll('select[data-w]').forEach(s => s.onchange = () => { weeks[+s.dataset.w][+s.dataset.i] = s.value; });
    view.querySelector('#reset').onclick = () => { settings(view, d, G.defaultWeeks(d.key)); toast('기본 주차표를 불러왔습니다. 저장해야 반영됩니다.'); };
    view.querySelector('#save').onclick = async () => {
      const err = view.querySelector('#err');
      if (weeks.some(ids => new Set(ids).size !== ids.length)) { err.textContent = '한 주 안에 같은 음료가 두 번 들어 있습니다.'; return; }
      const btn = view.querySelector('#save');
      btn.disabled = true;
      try {
        await Store.updateGroup(d.key, {
          startDate: view.querySelector('#start').value || group.startDate,
          weekDays: Math.max(1, Math.min(30, +view.querySelector('#days').value || 7)),
          boardOn: view.querySelector('#boardOn').checked,
          weeks,
        });
        await load(d.key, true);
        toast('저장했습니다.');
        render();
      } catch (e) { err.textContent = '저장하지 못했습니다: ' + e.message; btn.disabled = false; }
    };
  }

  /* ---------- 시작 ---------- */
  Store.adminResume().then(a => { if (a) { S.admin = a; enter(); } else showLogin(); }).catch(() => showLogin());
})();
