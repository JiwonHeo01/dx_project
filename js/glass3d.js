/* 입체 잔 그리기 도구 — 문제 그림(drink-svg)과 내가 만드는 한 잔(mix-svg)이 함께 쓴다
 * 잔을 위에서 살짝 내려다본 원통으로 그린다: 층의 윗면은 타원, 옆면은 가장자리가 어두운 원통 음영.
 */
window.Glass3D = (function () {
  const TOP = 40, BOTTOM = 238, CX = 100;
  const xl = y => 42 + 18 * ((y - TOP) / (BOTTOM - TOP));
  const xr = y => 158 - 18 * ((y - TOP) / (BOTTOM - TOP));
  const rx = y => (xr(y) - xl(y)) / 2;
  const ry = y => rx(y) * 0.2;
  const f = n => n.toFixed(1);

  // y1(위)~y2(아래) 사이 옆면: 위쪽·아래쪽 모두 앞쪽 반 타원으로 휜다
  const side = (y1, y2) =>
    `M${f(xl(y1))} ${f(y1)} A${f(rx(y1))} ${f(ry(y1))} 0 0 0 ${f(xr(y1))} ${f(y1)} L${f(xr(y2))} ${f(y2)} A${f(rx(y2))} ${f(ry(y2))} 0 0 1 ${f(xl(y2))} ${f(y2)} Z`;
  const ellipse = (y, fill, extra) => `<ellipse cx="${CX}" cy="${f(y)}" rx="${f(rx(y) - 0.5)}" ry="${f(ry(y))}" fill="${fill}" ${extra || ''}/>`;
  const frontArc = y => `M${f(xl(y))} ${f(y)} A${f(rx(y))} ${f(ry(y))} 0 0 0 ${f(xr(y))} ${f(y)}`;

  // 액체 한 층: 옆면 + 원통 음영 + 윗면
  function layer(y1, y2, color, opts) {
    opts = opts || {};
    return `<path d="${side(y1, y2)}" fill="${color}"/>
      ${opts.flat ? '' : `<path d="${side(y1, y2)}" fill="url(#g3cyl)"/>`}
      ${ellipse(y1, color)}${opts.flat ? '' : ellipse(y1, 'url(#g3surf)')}`;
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

  const shadow = () => `<ellipse cx="${CX + 6}" cy="${BOTTOM + 12}" rx="58" ry="9" fill="#5e3b22" opacity=".16"/>`;

  // 잔의 뒤쪽 (액체보다 먼저 그린다)
  const back = sil => `
    <path d="${side(TOP, BOTTOM)}" fill="${sil ? '#e7dcc1' : 'url(#g3glass)'}"/>
    ${ellipse(TOP, sil ? '#efe6d0' : 'rgba(232,242,243,.12)', `stroke="${sil ? '#bfb08b' : '#6b5040'}" stroke-width="2"`)}`;

  // 잔의 앞쪽 (액체 위에 겹쳐 그린다)
  const front = sil => {
    const ink = sil ? '#bfb08b' : '#5b3f2c';
    return `<g pointer-events="none">
      <path d="${side(BOTTOM, BOTTOM + 9)}" fill="${sil ? '#e2d6b8' : 'rgba(225,238,240,.45)'}" stroke="${ink}" stroke-width="2"/>
      <path d="M${f(xl(TOP))} ${TOP} L${f(xl(BOTTOM))} ${BOTTOM}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M${f(xr(TOP))} ${TOP} L${f(xr(BOTTOM))} ${BOTTOM}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="${frontArc(TOP)}" fill="none" stroke="${ink}" stroke-width="3"/>
      ${sil ? '' : `<path d="M54 62 Q58 140 66 214" stroke="#fff" stroke-opacity=".5" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M66 70 Q68 110 71 140" stroke="#fff" stroke-opacity=".3" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M146 80 Q143 150 137 210" stroke="#fff" stroke-opacity=".2" stroke-width="2" fill="none" stroke-linecap="round"/>`}
    </g>`;
  };

  // 입체 얼음 조각
  const ice = (x, y, rot, cls, delay) => `<g class="${cls || ''}" style="${delay ? `animation-delay:${delay}s` : ''}" transform="rotate(${rot} ${x + 12} ${y})">
      <rect x="${f(x)}" y="${f(y - 11)}" width="24" height="22" rx="5" fill="rgba(255,255,255,.25)" stroke="rgba(255,255,255,.9)" stroke-width="1.4"/>
      <path d="M${f(x + 3)} ${f(y - 8)} l6 -5 h14 l-6 5 z" fill="rgba(255,255,255,.45)"/>
      <path d="M${f(x + 5)} ${f(y - 4)} v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    </g>`;

  return { TOP, BOTTOM, CX, xl, xr, rx, ry, side, ellipse, frontArc, layer, defs, shadow, back, front, ice };
})();
