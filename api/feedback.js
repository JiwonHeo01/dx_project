// Vercel 서버리스 함수: "내 생각 피드백" (T6·T15)
// OpenAI API 키는 Vercel 환경 변수 OPENAI_API_KEY에만 둔다. 코드나 저장소에 넣지 않는다.
// 사용할 모델은 환경 변수 OPENAI_MODEL로 바꿀 수 있다.

const MAX_BODY = 20000;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI feedback is not configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (JSON.stringify(body).length > MAX_BODY) return res.status(413).json({ error: 'too large' });

  const learn = body.mode === 'learn';
  const run = body.mode === 'challenge-run';
  const system = run ? [
    '너는 음료 추리 게임 「한 잔의 단서」의 피드백 도우미다.',
    '플레이어는 3분 도전 동안 여러 잔을 만들었다. cups에는 잔마다 문제 단서, 정답표(clues는 재료·동작과 관련된 단서), 플레이어가 고른 레시피, 찾은 단서 순서, 점수(100점 만점)가 있다.',
    '도전 전체를 보고 생각의 과정에 대해 3~4문장으로 피드백한다: 잘한 추리 습관 하나, 다음 도전에서 고칠 습관 하나(예: 단서를 덜 찾고 냈다, 층 순서 단서를 놓쳤다).',
    '절대 정답 레시피, 빠진 재료 이름, 틀린 재료 이름을 직접 말하지 않는다.',
    '대상은 프랜차이즈 카페에 새로 들어온 크루(성인 아르바이트생)다. 탐정 사건 보고서 같은 담백한 말투(합니다체)로 쓴다.',
    '한국어로만 답한다.',
  ].join('\n') : [
    '너는 음료 추리 게임 「한 잔의 단서」의 피드백 도우미다.',
    '플레이어는 음료 그림과 맛 설명에서 단서를 찾고, 재료·조리 동작·순서를 골랐다. 정답표의 clues는 각 재료·동작과 관련된 단서다.',
    '찾은 단서와 고른 레시피를 보고 생각의 과정에 대해 2~3문장으로 피드백한다: 단서에서 재료를 잘 떠올린 점 하나, 다시 살펴볼 단서 하나.',
    '절대 정답 레시피, 빠진 재료 이름, 틀린 재료 이름을 직접 말하지 않는다.',
    learn
      ? '대상은 프랜차이즈 카페에 새로 들어온 크루(성인 아르바이트생)다. 친절한 선임처럼 존댓말(해요체)로 쓰고, 맞음·틀림·점수라는 말을 쓰지 않는다. 생각의 과정을 짚어 주고 질문으로 이끈다.'
      : '대상은 프랜차이즈 카페에 새로 들어온 크루(성인 아르바이트생)다. 탐정 사건 보고서 같은 담백한 말투(합니다체)로 쓴다.',
    '한국어로만 답하고, 따옴표로 단서 문구를 인용해도 된다.',
  ].join('\n');

  const pick = c => ({ drink: c.drink, solved: c.solved, wrongAttempts: c.wrongAttempts, score: c.score,
    clues: c.clues, answer: c.answer, player: c.player, foundOrder: c.foundOrder });
  const user = JSON.stringify(run ? { cups: (body.cups || []).slice(0, 12).map(pick) } : pick(body));

  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        max_tokens: run ? 420 : 300,
        temperature: 0.6,
      }),
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream ' + r.status });
    const data = await r.json();
    const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return res.status(200).json({ text: (text || '').trim() });
  } catch (e) {
    return res.status(502).json({ error: 'upstream failed' });
  }
};
