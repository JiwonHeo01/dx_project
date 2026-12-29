/* 입체 잔 그리기 도구 — 문제 그림(drink-svg)과 내가 만드는 한 잔(mix-svg)이 함께 쓴다
 * 잔을 위에서 살짝 내려다본 원통으로 그린다: 층의 윗면은 타원, 옆면은 가장자리가 어두운 원통 음영.
 * 잔 모양 (2026-12-28): tall = 아이스 음료용 긴 유리잔, mug = 뜨거운 음료용 투명 머그잔(손잡이),
 *                       espresso = 작은 에스프레소 잔(손잡이·받침). 음료의 cup 값으로 고른다.
 */
window.Glass3D = (function () {
  const CX = 100;
  const f = n => n.toFixed(1);
  const SHAPES = {
    tall: { TOP: 40, BOTTOM: 238, L0: 42, L1: 60, R0: 158, R1: 140 },
    mug: { TOP: 100, BOTTOM: 236, L0: 40, L1: 44, R0: 152, R1: 148, handle: 'mug' },
    espresso: { TOP: 160, BOTTOM: 234, L0: 62, L1: 72, R0: 132, R1: 122, handle: 'cup', saucer: true, zoom: 1.45 },
  };

  function make(name) {
    const S = SHAPES[name] || SHAPES.tall;
    const { TOP, BOTTOM } = S;
    const t = y => (y - TOP) / (BOTTOM - TOP);
    const xl = y => S.L0 + (S.L1 - S.L0) * t(y);
    const xr = y => S.R0 + (S.R1 - S.R0) * t(y);
    const rx = y => (xr(y) - xl(y)) / 2;
    const cx = y => (xl(y) + xr(y)) / 2;
    const ry = y => rx(y) * 0.2;
    const UNIT = Math.round((BOTTOM - TOP) * 0.96);
    const MID = (S.L0 + S.R0) / 2;

    const side = (y1, y2) =>
      `M${f(xl(y1))} ${f(y1)} A${f(rx(y1))} ${f(ry(y1))} 0 0 0 ${f(xr(y1))} ${f(y1)} L${f(xr(y2))} ${f(y2)} A${f(rx(y2))} ${f(ry(y2))} 0 0 1 ${f(xl(y2))} ${f(y2)} Z`;
    const ellipse = (y, fill, extra) => `<ellipse cx="${f(cx(y))}" cy="${f(y)}" rx="${f(rx(y) - 0.5)}" ry="${f(ry(y))}" fill="${fill}" ${extra || ''}/>`;
    const frontArc = y => `M${f(xl(y))} ${f(y)} A${f(rx(y))} ${f(ry(y))} 0 0 0 ${f(xr(y))} ${f(y)}`;

    function layer(y1, y2, color, opts) {
      opts = opts || {};
      return `<path d="${side(y1, y2)}" fill="${color}"/>
      ${opts.flat ? '' : `<path d="${side(y1, y2)}" fill="url(#g3cyl)"/>`}
      ${ellipse(y1, color)}${opts.flat ? '' : ellipse(y1, 'url(#g3surf)')}`;
    }

    const shadow = () => S.saucer
      ? `<ellipse cx="${CX + 4}" cy="${BOTTOM + 14}" rx="${f(rx(BOTTOM) + 34)}" ry="9" fill="#5e3b22" opacity=".14"/>
         <ellipse cx="${CX}" cy="${BOTTOM + 8}" rx="${f(rx(BOTTOM) + 32)}" ry="11" fill="#fbf7f0" stroke="#b9a58a" stroke-width="2"/>
         <ellipse cx="${CX}" cy="${BOTTOM + 6}" rx="${f(rx(BOTTOM) + 10)}" ry="5" fill="none" stroke="#e3d6c2" stroke-width="1.5"/>`
      : `<ellipse cx="${CX + 6}" cy="${BOTTOM + 12}" rx="${f(rx(BOTTOM) + 10)}" ry="9" fill="#5e3b22" opacity=".16"/>`;

    // 손잡이 (투명 유리처럼): 잔 오른쪽 벽에 붙는다
    function handle(sil) {
      if (!S.handle) return '';
      const ink = sil ? '#bfb08b' : '#5b3f2c';
      const glass = sil ? '#e2d6b8' : '#eaf2f3';
      const h = BOTTOM - TOP;
      const y1 = TOP + h * (S.handle === 'mug' ? 0.16 : 0.18), y2 = TOP + h * (S.handle === 'mug' ? 0.74 : 0.66);
      const x1 = xr(y1) - 2, x2 = xr(y2) - 2;
      const out = S.handle === 'mug' ? 34 : 20;
      const d = `M${f(x1)} ${f(y1)} C${f(x1 + out + 6)} ${f(y1 - 4)} ${f(x2 + out + 8)} ${f(y2 + 6)} ${f(x2)} ${f(y2)}`;
      return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${S.handle === 'mug' ? 15 : 10}" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="${glass}" stroke-width="${S.handle === 'mug' ? 10 : 6}" stroke-linecap="round"/>
        ${sil ? '' : `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round" transform="translate(-2 -2)"/>`}`;
    }

    // 잔의 뒤쪽 (액체보다 먼저 그린다)
    const back = sil => `
    ${handle(sil)}
    <path d="${side(TOP, BOTTOM)}" fill="${sil ? '#e7dcc1' : 'url(#g3glass)'}"/>
    ${ellipse(TOP, sil ? '#efe6d0' : 'rgba(232,242,243,.12)', `stroke="${sil ? '#bfb08b' : '#6b5040'}" stroke-width="2"`)}`;

    // 잔의 앞쪽 (액체 위에 겹쳐 그린다)
    const front = sil => {
      const ink = sil ? '#bfb08b' : '#5b3f2c';
      const h = BOTTOM - TOP;
      const base = S.handle === 'mug' ? 12 : (S.handle === 'cup' ? 7 : 9);
      const hx = y => xl(y) + (xr(y) - xl(y)) * 0.1;
      return `<g pointer-events="none">
      <path d="${side(BOTTOM, BOTTOM + base)}" fill="${sil ? '#e2d6b8' : 'rgba(225,238,240,.5)'}" stroke="${ink}" stroke-width="2"/>
      <path d="M${f(xl(TOP))} ${TOP} L${f(xl(BOTTOM))} ${BOTTOM}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M${f(xr(TOP))} ${TOP} L${f(xr(BOTTOM))} ${BOTTOM}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="${frontArc(TOP)}" fill="none" stroke="${ink}" stroke-width="3"/>
      ${sil ? '' : `<path d="M${f(hx(TOP + h * 0.11))} ${f(TOP + h * 0.11)} Q${f(hx(TOP + h * 0.5) + 3)} ${f(TOP + h * 0.5)} ${f(hx(TOP + h * 0.88) + 6)} ${f(TOP + h * 0.88)}" stroke="#fff" stroke-opacity=".5" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M${f(hx(TOP + h * 0.15) + 12)} ${f(TOP + h * 0.15)} Q${f(hx(TOP + h * 0.3) + 13)} ${f(TOP + h * 0.3)} ${f(hx(TOP + h * 0.5) + 14)} ${f(TOP + h * 0.5)}" stroke="#fff" stroke-opacity=".3" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
    </g>`;
    };

    const ice = (x, y, rot, cls, delay) => `<g class="${cls || ''}" style="${delay ? `animation-delay:${delay}s` : ''}" transform="rotate(${rot} ${x + 12} ${y})">
      <rect x="${f(x)}" y="${f(y - 11)}" width="24" height="22" rx="5" fill="rgba(255,255,255,.25)" stroke="rgba(255,255,255,.9)" stroke-width="1.4"/>
      <path d="M${f(x + 3)} ${f(y - 8)} l6 -5 h14 l-6 5 z" fill="rgba(255,255,255,.45)"/>
      <path d="M${f(x + 5)} ${f(y - 4)} v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    </g>`;

    // 작은 잔은 그림 안에서 키워 보여 준다 (바닥 가운데를 기준으로)
    const zoom = inner => (S.zoom ? `<g transform="translate(${CX} ${BOTTOM + 10}) scale(${S.zoom}) translate(${-CX} ${-(BOTTOM + 10)})">${inner}</g>` : inner);
    return { name: SHAPES[name] ? name : 'tall', zoom, TOP, BOTTOM, CX: MID, UNIT, xl, xr, rx, ry, side, ellipse, frontArc, layer, defs, shadow, back, front, ice };
  }

  const defs = () => `<defs>
    <linearGradient id="g3cyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".28"/>
      <stop offset=".18" stop-color="#fff" stop-opacity=".08"/>
      <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".82" stop-color="#000" stop-opacity=".06"/>
      <stop offset="1" stop-color="#000" stop-opacity=".32"/>
    </linearGradient>
    <radialGradient id="g3surf" cx=".38" cy=".35" r=".8">
      <stop offset="0" stop-color="#fff" stop-opacity=".3"/>
      <stop offset=".6" stop-color="#fff" stop-opacity=".05"/>
      <stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </radialGradient>
    <linearGradient id="g3glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe3e6" stop-opacity=".22"/>
      <stop offset=".25" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset=".75" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="1" stop-color="#b9d2d6" stop-opacity=".22"/>
    </linearGradient>
  </defs>`;

  const cache = {};
  const shape = name => (cache[name || 'tall'] = cache[name || 'tall'] || make(name || 'tall'));
  return Object.assign({ shape }, shape('tall'));
})();
