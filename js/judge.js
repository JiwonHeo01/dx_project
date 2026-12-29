/* 판정 규칙 (T5)
 * 정답표(재료, 조리 동작, 순서)와 플레이어 입력을 비교한다. 단서 연결은 판정하지 않는다 (2026-12-23 사용자 요청).
 * 결과에는 "어느 항목이 틀렸는지"까지 들어 있지만, 화면에는 모드 규칙대로만 보여 준다.
 *  - 도전 모드: 항목별 맞음·틀림과 개수만 (어느 재료인지는 숨김)
 *  - 배움 모드: 아무것도 보여 주지 않고 기록으로만 저장 (관리자 대시보드)
 */
window.Judge = (function () {
  // 샷잔 단계는 'shot:재료+재료' 하나의 항목으로 본다 (2026-12-28). 샷잔에 담은 재료가 다르면 다른 항목이다.
  const { stepKey, keyType, keyName } = window.GAME_DATA;

  function judge(problem, steps) {
    const keys = steps.map(stepKey);
    // 장식·토핑도 정답표의 다른 항목과 똑같이 본다. 빠뜨리면 틀린다 (4차 검토 4장, 2026-12-25)
    const ans = problem.answer.map(a => ({ key: stepKey(a), r: a.r }));
    const ansMap = {};
    ans.forEach(a => { ansMap[a.key] = a; });

    const part = type => {
      const need = ans.filter(a => keyType(a.key) === type).map(a => a.key);
      const have = keys.filter(k => keyType(k) === type);
      const correct = have.filter(k => need.includes(k));
      return {
        need: need.length,
        correct: correct.length,
        extra: have.filter(k => !need.includes(k)),
        missing: need.filter(k => !have.includes(k)),
        ok: correct.length === need.length && have.length === need.length,
      };
    };
    const ing = part('ing');
    const act = part('act');

    // 순서: 정답에 있는 항목끼리의 순서가 정답 순서(r)를 거스르지 않는가. r이 null인 항목은 순서 비교에서 뺀다
    const common = keys.filter(k => ansMap[k]);
    const ordered = common.filter(k => ansMap[k].r != null);
    let orderOk = true;
    for (let i = 1; i < ordered.length; i++) {
      if (ansMap[ordered[i]].r < ansMap[ordered[i - 1]].r) { orderOk = false; break; }
    }
    const orderJudgeable = ordered.length >= 2;

    const solved = ing.ok && act.ok && orderOk && common.length === ans.length;
    return {
      solved,
      ing, act,
      order: { ok: orderOk && orderJudgeable, judgeable: orderJudgeable },
    };
  }

  // 관리자 대시보드용 "틀린 항목" 요약 (학생 화면에는 쓰지 않는다)
  function wrongItems(j) {
    const out = [];
    j.ing.missing.forEach(k => out.push(`빠진 재료: ${keyName(k)}`));
    j.ing.extra.forEach(k => out.push(`필요 없는 재료: ${keyName(k)}`));
    j.act.missing.forEach(k => out.push(`빠진 동작: ${keyName(k)}`));
    j.act.extra.forEach(k => out.push(`필요 없는 동작: ${keyName(k)}`));
    if (j.order.judgeable && !j.order.ok) out.push('순서 틀림');
    return out;
  }

  // 도전 모드 한 잔 점수 (4차 검토 M8·M11·9장)
  //  - 재료·동작 70점 = 70 × 맞은 항목 수 ÷ (정답 항목 수 + 필요 없이 넣은 항목 수)
  //  - 순서 30점 = 맞은 항목이 2개 이상이고 순서가 정답을 거스르지 않을 때
  //  - 한 잔 점수(base)가 50점 미만이면 0점. 여기에 rating 배수(×1·1.3·1.6·2), 레어는 배수 대신 ×2
  //  - base 80점 이상이면 레시피 수첩에 모인다 (5장)
  function cupScore(problem, steps) {
    const { RATING_MULT, RARE_MULT } = window.GAME_DATA;
    const j = judge(problem, steps);
    const correct = j.ing.correct + j.act.correct;
    const need = j.ing.need + j.act.need;
    const extra = j.ing.extra.length + j.act.extra.length;
    let base = j.solved ? 100 : Math.round(70 * correct / Math.max(1, need + extra) + (j.order.ok ? 30 : 0));
    if (base < 50) base = 0;
    const mult = problem.rare ? RARE_MULT : RATING_MULT[problem.rating];
    return { j, base, mult, points: Math.round(base * mult), correct, need, extra };
  }

  return { judge, wrongItems, cupScore };
})();
