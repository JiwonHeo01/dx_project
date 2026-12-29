/* 저장·로그인 연결부 (T11·T13·T14, 4차 검토 M2·M3·M9 · 2026-12-28 Firebase → Supabase)
 * - SUPABASE_CONFIG가 있으면 Supabase(Auth + Postgres)를 쓴다.
 * - 없으면 "시연 모드": 이 탭의 메모리에만 기록한다. (브라우저 저장소 등 다른 저장소는 쓰지 않는다)
 *
 * 학생: 운영자가 발급한 그룹 키 + 학생 아이디로 한 번 가입(비밀번호·닉네임 설정), 그 뒤 아이디 + 비밀번호로 로그인. 개인정보 없음.
 * 관리자(선생님): 이메일 로그인. 계정은 Supabase 대시보드에서 만든다(자체 회원가입 양식 없음).
 *
 * 표 구조와 접근 규칙(RLS)은 supabase/schema.sql
 *   groups   그룹 설정(이름, 주인, 시작일, 한 주 길이, 주차표, 주별 레어, 순위표 켜짐)
 *   members  입장한 학생(닉네임)
 *   records  한 잔 기록(배움·도전 공통). 자주 거르는 값은 칸으로, 나머지는 detail(jsonb)에
 *   board    도전 모드 주간 최고 점수
 */
window.Store = (function () {
  const cfg = window.SUPABASE_CONFIG;
  const live = !!(cfg && cfg.url && cfg.anonKey);
  const { defaultWeeks } = window.GAME_DATA;
  let sb = null;

  const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('Supabase를 불러오지 못했습니다.'));
      document.head.appendChild(s);
    });
  }
  async function ready() {
    if (!live || sb) return;
    await loadScript(SDK);
    sb = window.supabase.createClient(cfg.url, cfg.anonKey);
  }
  // Supabase 응답에서 오류를 꺼내 던진다
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  // records 한 줄 ↔ 게임 기록 객체
  const REC_COLS = { mode: 'mode', week: 'week', problemId: 'problem_id', solved: 'solved', rare: 'rare', cupScore: 'cup_score', nickname: 'nickname', studentUid: 'student_uid' };
  function toRow(groupKey, rec) {
    const row = { group_key: groupKey, detail: {} };
    Object.entries(rec).forEach(([k, v]) => { if (REC_COLS[k]) row[REC_COLS[k]] = v; else if (k !== 'createdAt') row.detail[k] = v; });
    return row;
  }
  function fromRow(r) {
    const rec = Object.assign({}, r.detail || {});
    Object.entries(REC_COLS).forEach(([k, c]) => { if (r[c] !== null && r[c] !== undefined) rec[k] = r[c]; });
    rec.createdAt = new Date(r.created_at).getTime();
    return rec;
  }
  function fromGroup(g) {
    return { name: g.name, ownerUid: g.owner_uid, startDate: g.start_date, weekDays: g.week_days, weeks: g.weeks, rares: g.rares, boardOn: g.board_on };
  }

  function makeKey() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let k = '';
    for (let i = 0; i < 6; i++) k += chars[Math.floor(Math.random() * chars.length)];
    return k;
  }
  const clean = o => JSON.parse(JSON.stringify(o));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // 그룹 설정 기본값: 시작일 오늘, 한 주 7일, 기본 주차표, 이번 주 레어 기본 순서, 순위표 켜짐
  function withDefaults(key, g) {
    return Object.assign({ name: '', startDate: today(), weekDays: 7, boardOn: true }, g, {
      key,
      // 2026-12-28: 주차표 대신 6단계 과정(모든 매장 같음). 저장된 주차표·주별 레어는 쓰지 않는다
      weeks: defaultWeeks(),
      rares: [],
    });
  }

  /* ---------- 시연 모드 (메모리) ---------- */
  const mem = { groups: {}, members: {}, records: {}, board: {}, roster: {} };
  function demoGroup(key, name) {
    mem.groups[key] = { name, ownerUid: 'demo-admin', createdAt: Date.now(), startDate: today(), weekDays: 7, boardOn: true, weeks: defaultWeeks(), rares: [] };
    mem.records[key] = mem.records[key] || [];
    mem.board[key] = mem.board[key] || {};
    mem.members[key] = mem.members[key] || {};
  }
  function seedDemo() {
    demoGroup('DEMO24', '시연용 매장 (예시 데이터)');
    const ex = (nickname, problemId, drinkName, attempts, wrong, hints, solved) => ({
      sample: true, mode: 'learn', nickname, studentUid: 'demo-' + nickname,
      problemId, drinkName, solved, wrongAttempts: attempts - 1,
      attemptsDetail: wrong.map(w => ({ wrongItems: w })),
      hintsUsed: hints, foundClues: [], finalSteps: [], reflection: '', aiFeedback: '',
      createdAt: Date.now() - Math.floor(Math.random() * 86400000),
    });
    mem.records.DEMO24.push(
      ex('별빛', 'lemonade', '레몬에이드', 1, [[]], 0, true),
      ex('별빛', 'strawberry_latte', '딸기라떼', 3, [['순서 틀림'], ['필요 없는 동작: 섞기'], []], 1, true),
      ex('별빛', 'americano', '아이스 아메리카노', 2, [['빠진 재료: 물'], []], 0, true),
      ex('토끼', 'honey_lemon_tea', '허니 레몬티', 2, [['필요 없는 재료: 얼음', '빠진 재료: 레몬 조각'], []], 1, true),
      ex('토끼', 'strawberry_latte', '딸기라떼', 4, [['순서 틀림'], ['필요 없는 재료: 탄산수'], ['순서 틀림'], []], 2, true),
      ex('레몬', 'lemonade', '레몬에이드', 2, [['빠진 동작: 섞기'], []], 0, true),
      ex('레몬', 'strawberry_ade', '딸기 에이드', 3, [['빠진 재료: 탄산수', '필요 없는 재료: 우유'], ['순서 틀림'], []], 2, true),
    );
    [['별빛', 312], ['토끼', 205], ['레몬', 148]].forEach(([n, best]) => { mem.board.DEMO24['w1_demo-' + n] = { uid: 'demo-' + n, nickname: n, week: 1, best }; });
    seedDemoNotebook();
  }
  // 시연 계정 demo01의 레시피 수첩이 비어 보이지 않게 도전 모드 기록을 미리 넣는다 (2026-12-28).
  // 1주 차 배움 과제 음료는 건드리지 않아 배움 모드 시연은 처음부터 할 수 있다.
  // 80점 이상 8잔(선명한 카드, 레벨 2), 80점 미만 4잔(흐린 카드), 레어 1잔(금테 카드).
  function seedDemoNotebook() {
    const { PROBLEMS, RARES, ITEMS, RATING_MULT } = window.GAME_DATA;
    const byId = {}; PROBLEMS.concat(RARES).forEach(p => { byId[p.id] = p; });
    const weeks = defaultWeeks();
    const rec = (p, cup, rare, minsAgo) => {
      const clueIds = Object.keys(p.clues);
      const found = clueIds.slice(0, Math.max(2, clueIds.length - (cup === 100 ? 0 : 2)));
      return {
        sample: true, mode: 'challenge', week: 1, nickname: '테스트', studentUid: 'demo-demo01',
        problemId: p.id, drinkName: p.name, solved: cup === 100, rare, cupScore: cup,
        points: Math.round(cup * (rare ? 2 : (RATING_MULT[p.rating] || 1))),
        attemptsDetail: [{ wrongItems: cup === 100 ? [] : ['순서 틀림'] }],
        foundClues: found.map((id, i) => ({ id, text: p.clues[id], at: 6 + i * 7 })),
        finalSteps: p.answer.map(a => ({ k: a.k, sub: a.sub, name: window.GAME_DATA.stepName(a) })),
        durationSec: 40 + found.length * 6,
        createdAt: Date.now() - minsAgo * 60000,
      };
    };
    // 1단계(기본 커피)를 모두 끝내 2단계와 도전 모드가 열린 상태
    const got = weeks[0].concat(weeks[1].slice(0, 2));
    const met = weeks[1].slice(2, 4);
    let ago = 3000;
    got.forEach((id, i) => byId[id] && mem.records.DEMO24.push(rec(byId[id], i % 3 === 2 ? 86 : 100, false, (ago -= 90))));
    met.forEach(id => byId[id] && mem.records.DEMO24.push(rec(byId[id], 64, false, (ago -= 90))));
    const rare0 = window.GAME_DATA.RARES[0];
    if (rare0) mem.records.DEMO24.push(rec(rare0, 100, true, (ago -= 90)));
  }
  seedDemo();
  // 시연용 발급 명단: demo01~demo05 (DEMO24)
  ['demo01', 'demo02', 'demo03', 'demo04', 'demo05'].forEach(id => { mem.roster[id] = { groupKey: 'DEMO24', uid: null }; });

  /* ---------- 학생 가입·로그인 (2026-12-28 운영자 발급 방식) ----------
   * 첫 가입: 그룹 키 + 발급 학생 아이디 + 비밀번호(6자 이상) + 닉네임 → 그 뒤 로그인: 아이디 + 비밀번호 */
  const ERR = {
    NOT_ISSUED: '매장 코드나 크루 아이디가 맞지 않아요. 매니저에게 받은 정보를 다시 확인해 주세요.',
    ALREADY_ACTIVATED: '이미 가입한 아이디예요. "로그인"에서 아이디와 비밀번호로 들어와 주세요.',
    WEAK_PASSWORD: '비밀번호는 6자 이상으로 정해 주세요.',
    BAD_NICKNAME: '닉네임은 1~12자로 적어 주세요.',
  };
  const friendly = msg => { const k = Object.keys(ERR).find(c => (msg || '').includes(c)); return k ? ERR[k] : msg; };
  const normId = id => String(id || '').trim().toLowerCase();

  async function playerFromSession(user) {
    const m = ok(await sb.from('members').select('group_key, nickname').eq('uid', user.id).maybeSingle());
    if (!m) throw new Error('이 계정은 크루 계정이 아니에요. 매니저는 매니저 대시보드 사이트에서 로그인해 주세요.');
    return { groupKey: m.group_key, nickname: m.nickname, uid: user.id, userId: user.email.split('@')[0] };
  }

  async function activate(groupKey, userId, password, nickname) {
    groupKey = String(groupKey || '').trim().toUpperCase(); userId = normId(userId); nickname = String(nickname || '').trim();
    if (!groupKey || !userId || !password || !nickname) throw new Error('네 칸을 모두 적어 주세요.');
    if (password.length < 6) throw new Error(ERR.WEAK_PASSWORD);
    if (!live) {
      const r = mem.roster[userId];
      if (!r || r.groupKey !== groupKey) throw new Error(ERR.NOT_ISSUED);
      if (r.uid) throw new Error(ERR.ALREADY_ACTIVATED);
      r.uid = 'demo-' + userId; r.password = password;
      mem.members[groupKey][r.uid] = { nickname, joinedAt: Date.now() };
      return { groupKey, nickname, uid: r.uid, userId };
    }
    await ready();
    await sb.auth.signOut();
    const { data: email, error } = await sb.rpc('activate_student', { p_key: groupKey, p_user_id: userId, p_password: password, p_nickname: nickname });
    if (error) throw new Error(friendly(error.message));
    const { user } = ok(await sb.auth.signInWithPassword({ email, password }));
    return playerFromSession(user);
  }

  async function login(userId, password) {
    userId = normId(userId);
    if (!userId || !password) throw new Error('아이디와 비밀번호를 적어 주세요.');
    if (!live) {
      const r = mem.roster[userId];
      if (!r || !r.uid || r.password !== password) throw new Error('아이디나 비밀번호가 맞지 않아요. 처음이라면 "처음 가입하기"를 눌러 주세요.');
      return { groupKey: r.groupKey, nickname: mem.members[r.groupKey][r.uid].nickname, uid: r.uid, userId };
    }
    await ready();
    const { data, error } = await sb.auth.signInWithPassword({ email: userId + '@students.hanjan.app', password });
    if (error) throw new Error('아이디나 비밀번호가 맞지 않아요. 처음이라면 "처음 가입하기"를 눌러 주세요.');
    return playerFromSession(data.user);
  }

  // 새로고침해도 로그인이 이어지게 (학생 계정일 때만)
  async function resume() {
    if (!live) return null;
    await ready();
    const { data: { session } } = await sb.auth.getSession();
    if (!session || !/@students\.hanjan\.app$/.test(session.user.email || '')) return null;
    try { return await playerFromSession(session.user); } catch (e) { return null; }
  }
  async function logout() { if (live) { await ready(); await sb.auth.signOut(); } }

  async function setNickname(player, nickname) {
    nickname = String(nickname || '').trim();
    if (nickname.length < 1 || nickname.length > 12) throw new Error(ERR.BAD_NICKNAME);
    if (!live) { mem.members[player.groupKey][player.uid].nickname = nickname; return nickname; }
    await ready();
    ok(await sb.from('members').update({ nickname }).eq('uid', player.uid).eq('group_key', player.groupKey));
    return nickname;
  }

  async function getGroup(key) {
    if (!live) return withDefaults(key, mem.groups[key]);
    await ready();
    const g = ok(await sb.from('groups').select('*').eq('key', key).maybeSingle());
    return withDefaults(key, g ? fromGroup(g) : {});
  }

  /* ---------- 기록 ---------- */
  async function saveRecord(player, rec) {
    const data = clean(Object.assign({}, rec, { createdAt: Date.now(), nickname: player.nickname, studentUid: player.uid }));
    if (!live) { mem.records[player.groupKey].push(data); return; }
    await ready();
    ok(await sb.from('records').insert(toRow(player.groupKey, data)));
  }
  async function myRecords(player) {
    if (!live) return (mem.records[player.groupKey] || []).filter(r => r.studentUid === player.uid);
    await ready();
    return ok(await sb.from('records').select('*').eq('group_key', player.groupKey).eq('student_uid', player.uid)).map(fromRow);
  }

  /* ---------- 도전 모드 순위표 (M9): 그룹 안, 주마다 최고 점수 ---------- */
  async function saveBest(player, week, score) {
    const id = `w${week}_${player.uid}`;
    if (!live) {
      const b = mem.board[player.groupKey];
      if (!b[id] || b[id].best < score) b[id] = { uid: player.uid, nickname: player.nickname, week, best: score };
      return;
    }
    await ready();
    ok(await sb.rpc('save_best', { p_key: player.groupKey, p_week: week, p_score: Math.round(score) }));
  }
  async function board(groupKey, week) {
    let rows;
    if (!live) rows = Object.values(mem.board[groupKey] || {}).filter(r => r.week === week);
    else {
      await ready();
      rows = ok(await sb.from('board').select('uid, nickname, week, best').eq('group_key', groupKey).eq('week', week));
    }
    return rows.sort((a, b) => b.best - a.best);
  }

  /* ---------- 관리자 ---------- */
  const isStudentEmail = e => /@students\.hanjan\.app$/.test(e || '');
  async function adminLogin(email, password) {
    if (!live) return { uid: 'demo-admin', email: '시연용 관리자' };
    if (isStudentEmail(String(email || '').trim().toLowerCase())) throw new Error('크루 계정으로는 대시보드에 들어올 수 없습니다.');
    await ready();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error('이메일이나 비밀번호가 맞지 않습니다.');
    return { uid: data.user.id, email: data.user.email };
  }
  // 대시보드: 새로고침해도 선생님 로그인이 이어지게 (학생 계정 세션은 무시)
  async function adminResume() {
    if (!live) return null;
    await ready();
    const { data: { session } } = await sb.auth.getSession();
    if (!session || isStudentEmail(session.user.email)) return null;
    return { uid: session.user.id, email: session.user.email };
  }
  async function adminGroups(admin) {
    if (!live) return Object.entries(mem.groups).filter(([, g]) => g.ownerUid === admin.uid).map(([key, g]) => ({ key, name: g.name }));
    await ready();
    return ok(await sb.from('groups').select('key, name').eq('owner_uid', admin.uid).order('created_at'));
  }
  // 선생님이 바꿀 수 있는 것: 시작일, 한 주 길이, 주별 음료, 순위표 켜기/끄기 (M3·M9)
  async function updateGroup(key, patch) {
    const allowed = {};
    ['startDate', 'weekDays', 'weeks', 'boardOn'].forEach(f => { if (patch[f] !== undefined) allowed[f] = patch[f]; });
    if (!live) { Object.assign(mem.groups[key], clean(allowed)); return; }
    await ready();
    const row = {};
    if (allowed.startDate !== undefined) row.start_date = allowed.startDate;
    if (allowed.weekDays !== undefined) row.week_days = allowed.weekDays;
    if (allowed.weeks !== undefined) row.weeks = allowed.weeks;
    if (allowed.boardOn !== undefined) row.board_on = allowed.boardOn;
    ok(await sb.from('groups').update(row).eq('key', key));
  }
  // 선생님: 자기 그룹 발급 명단과 가입 여부
  async function roster(key) {
    if (!live) return Object.entries(mem.roster).filter(([, r]) => r.groupKey === key).map(([userId, r]) => ({ userId, activated: !!r.uid, nickname: r.uid ? mem.members[key][r.uid].nickname : '' }));
    await ready();
    const rows = ok(await sb.from('roster').select('user_id, uid, activated_at').eq('group_key', key).order('user_id'));
    const mem2 = ok(await sb.from('members').select('uid, nickname').eq('group_key', key));
    return rows.map(r => ({ userId: r.user_id, activated: !!r.uid, nickname: (mem2.find(m => m.uid === r.uid) || {}).nickname || '' }));
  }
  async function groupRecords(key) {
    if (!live) return mem.records[key] || [];
    await ready();
    return ok(await sb.from('records').select('*').eq('group_key', key).order('created_at')).map(fromRow);
  }

  return { live, activate, login, resume, logout, setNickname, getGroup, saveRecord, myRecords, saveBest, board, adminLogin, adminResume, adminGroups, updateGroup, groupRecords, roster };
})();
