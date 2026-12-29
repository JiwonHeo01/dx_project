/* "내 생각 피드백" (T6)
 * Vercel 서버리스 함수(/api/feedback)를 거쳐 OpenAI를 부른다. API 키는 브라우저에 두지 않는다.
 * 함수에 닿지 못하면(파일로 열었거나 키가 없을 때) 규칙 기반 기본 피드백을 대신 보여 준다.
 * 닉네임·그룹 키 등 사람을 알아볼 수 있는 정보는 보내지 않는다.
 */
window.AIFeedback = (function () {
  const { stepKey, stepName } = window.GAME_DATA;

  function payload(mode, problem, steps, foundClues, solved, wrongAttempts) {
    return {
      mode, solved, wrongAttempts,
      drink: problem.name,
      clues: Object.entries(problem.clues).map(([id, text]) => ({ id, text })),
      answer: problem.answer.map(a => ({ item: stepName(a), clues: a.clues })),
      player: steps.map(s => ({ item: stepName(s) })),
      foundOrder: foundClues.map(f => f.id),
    };
  }

  function fallback(mode, problem, steps, foundClues, solved) {
    const learn = mode === 'learn';
    const ansMap = {};
    problem.answer.forEach(a => { ansMap[stepKey(a)] = a; });
    // 정답 재료 중 플레이어가 고른 것과, 그 재료와 관련된 단서 가운데 플레이어가 찾은 것
    const goodStep = steps.find(s => ansMap[stepKey(s)] && ansMap[stepKey(s)].clues.some(c => foundClues.some(f => f.id === c)));
    const unfound = Object.keys(problem.clues).find(id => !foundClues.some(f => f.id === id));
    const lines = [];
    if (goodStep && solved) {
      const c = ansMap[stepKey(goodStep)].clues.find(x => foundClues.some(f => f.id === x));
      lines.push(learn
        ? `"${problem.clues[c]}" 단서를 보고 ${stepName(goodStep)}을(를) 떠올린 점이 좋았어요.`
        : `"${problem.clues[c]}"에서 ${stepName(goodStep)}을(를) 짚어 낸 추리가 정확했습니다.`);
    } else {
      lines.push(learn ? '단서를 하나하나 찾아서 재료를 골라 본 과정이 멋졌어요.' : '단서를 모아 레시피를 세운 과정이 기록에 남았습니다.');
    }
    if (unfound) lines.push(learn ? '그림과 맛 설명에는 아직 찾지 못한 단서가 남아 있어요. 다음에는 구석구석 눌러 볼까요?' : '현장에는 아직 발견되지 않은 단서가 남아 있었습니다.');
    else lines.push(learn ? '모든 단서를 찾아냈어요. 찾은 단서마다 어떤 재료가 떠올랐는지 다시 생각해 봐요.' : '모든 단서를 확보했습니다. 단서마다 어느 재료를 가리키는지 되짚어 보십시오.');
    return { text: lines.join(' '), source: 'rule' };
  }

  async function get(mode, problem, steps, foundClues, solved, wrongAttempts) {
    if (location.protocol === 'file:') return fallback(mode, problem, steps, foundClues, solved);
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch('/api/feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(mode, problem, steps, foundClues, solved, wrongAttempts)), signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) throw new Error('status ' + res.status);
      const data = await res.json();
      if (!data.text) throw new Error('empty');
      return { text: data.text, source: 'ai' };
    } catch (e) {
      return fallback(mode, problem, steps, foundClues, solved);
    }
  }

  // 도전 모드: 3분 동안 만든 잔 전체를 보고 피드백을 한 번만 준다 (4차 검토 3장·5장). 틀린 재료를 직접 짚지 않는다.
  function runFallback(cups) {
    if (!cups.length) return { text: '이번 도전에서는 제출한 잔이 없습니다. 다음에는 단서를 하나씩 확보하며 한 잔씩 재현해 보십시오.', source: 'rule' };
    const clueRate = cups.reduce((a, c) => a + c.found.length / Math.max(1, Object.keys(c.problem.clues).length), 0) / cups.length;
    const good = cups.filter(c => c.base >= 80).length;
    const lines = [];
    lines.push(good ? `${cups.length}잔 가운데 ${good}잔을 80점 이상으로 재현했습니다. 단서에서 재료를 이끌어 낸 추리가 통했습니다.` : `${cups.length}잔에 도전했습니다. 빠르게 내기보다 단서를 하나씩 맞춰 보는 쪽이 점수에 더 유리합니다.`);
    lines.push(clueRate < 0.6 ? '확보한 단서가 절반 남짓이었습니다. 그림의 층과 맛 설명 문장을 더 꼼꼼히 조사해 보십시오.' : '단서를 고르게 확보했습니다. 이제 단서마다 어떤 순서를 뜻하는지 되짚어 보십시오.');
    return { text: lines.join(' '), source: 'rule' };
  }
  async function getRun(cups) {
    if (location.protocol === 'file:' || !cups.length) return runFallback(cups);
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch('/api/feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'challenge-run',
          cups: cups.map(c => Object.assign(payload('challenge', c.problem, c.steps, c.found, c.base >= 80, 0), { score: c.base })),
        }),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) throw new Error('status ' + res.status);
      const data = await res.json();
      if (!data.text) throw new Error('empty');
      return { text: data.text, source: 'ai' };
    } catch (e) {
      return runFallback(cups);
    }
  }

  return { get, getRun };
})();
