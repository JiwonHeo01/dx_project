/* "내가 만드는 한 잔" — 플레이어가 누른 재료·동작대로 잔이 채워지는 모습
 * 정답과 비교하지 않는다. 고른 재료와 동작의 결과만 보여 준다 (맞음·틀림 표시 아님, T5).
 *
 * 붓기 규칙 (실제 음료처럼): 따로 "층 만들기" 동작은 없다. 그냥 부으면 된다.
 *  - 지금 맨 위 액체보다 가벼운 것을 부으면 위에 떠서 층이 생긴다.   예) 우유 위에 샷 → 층
 *  - 무겁거나 같은 무게의 것을 부으면 아래로 파고들어 섞인다.        예) 샷 위에 우유 → 섞임
 */
window.MixSVG = (function () {

  // 재료가 잔에서 어떻게 보이는지 (d: 무게 = 밀도. 시럽·청 > 우유 > 샷·물·차 > 크림)
  const LOOK = {
    espresso: { color: '#5a3220', amt: 0.18, d: 1.0, tint: 9 },
    blacktea: { color: '#c47a3a', amt: 0.6, d: 1.0, tea: true },
    milk: { color: '#f3ebdb', amt: 0.6, d: 1.035 },
    water: { color: '#e4ecec', amt: 0.5, d: 1.0, tint: 0.4 },
    soda: { color: '#e3f2ee', amt: 0.6, d: 1.0, bubbles: true },
    lemon_syrup: { color: '#f1d54a', amt: 0.14, d: 1.3, tint: 5 },
    strawberry_syrup: { color: '#d33c4c', amt: 0.16, d: 1.3, tint: 5, pulp: '#8e1f2c' },
    grapefruit_syrup: { color: '#df5a4a', amt: 0.16, d: 1.3, tint: 5, pulp: '#9b2a20' },
    peach_syrup: { color: '#f2a46b', amt: 0.1, d: 1.3, tint: 5 },
    vanilla_syrup: { color: '#f2dfae', amt: 0.06, d: 1.3, tint: 5 },
    choco: { color: '#5b321c', amt: 0.1, d: 1.3, tint: 14 },
    honey: { color: '#e0a22c', amt: 0.06, d: 1.4, tint: 5 },
    yogurt: { color: '#f7f3ea', amt: 0.06, d: 1.0, tint: 3 },  // 2026-12-28: 요거트 가루
    cream: { color: '#fffaf0', amt: 0.12, d: 0.99, cream: true },
    matcha: { color: '#6f9a3a', amt: 0.16, d: 1.0, tint: 8 },
    brown_sugar: { color: '#5a3015', amt: 0.1, d: 1.4, tint: 8, tiger: true },
    caramel_syrup: { color: '#c98a3e', amt: 0.06, d: 1.3, tint: 6 },      // 2026-12-28
    green_grape_syrup: { color: '#b9d36a', amt: 0.14, d: 1.3, tint: 5 },  // 2026-12-28
    melon_syrup: { color: '#4fbf5e', amt: 0.12, d: 1.3, tint: 6 },        // 2026-12-28
    // 덩어리 재료: 갈거나 으깨면 액체가 된다 (shape: 잔 속 모양, seeds: 으깼을 때 씨)
    mango: { color: '#f4a43a', amt: 0.28, chunk: true, tint: 6, shape: 'cube', fill: '#f39a1f', edge: '#d27a0c' },
    banana: { color: '#f3dc7a', amt: 0.28, chunk: true, tint: 3, shape: 'round', fill: '#f8e9a8', edge: '#d9bb4a' },
    watermelon: { color: '#ef5a6a', amt: 0.42, chunk: true, tint: 4, juicy: true, shape: 'wedge', fill: '#ef5a6a', edge: '#3f8a35' },
    cookie: { color: '#4a3a33', amt: 0.08, chunk: true, tint: 2, seeds: '#2a1d18', shape: 'disc', fill: '#3a2a22', edge: '#1d1410' },
  };

  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const sum = (a, k) => a.reduce((s, x) => s + x[k], 0);
  function mixAll(parts, k) {
    const total = sum(parts, 'amt') || 1;
    // 시럽·샷처럼 진한 재료는 양에 비해 색이 강하게 섞인다 (tint)
    const wsum = parts.reduce((s, p) => s + p.amt * (p.tint || 1), 0) || 1;
    const rgb = [0, 0, 0];
    parts.forEach(p => hex(p.color).forEach((v, i) => { rgb[i] += v * p.amt * (p.tint || 1) / wsum; }));
    const withPulp = parts.find(p => p.pulp);
    return {
      k, color: toHex(rgb), amt: total, tint: wsum / total,
      d: parts.reduce((s, p) => s + (p.d || 1) * p.amt, 0) / total,
      bubbles: parts.some(p => p.bubbles), thick: parts.some(p => p.thick),
      pulp: withPulp ? withPulp.pulp : null, tea: parts.some(p => p.tea), juicy: parts.every(p => p.juicy),
    };
  }
  const darken = (c, f) => toHex(hex(c).map(v => v * f));
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b; };

  /* 단계를 처음부터 차례로 적용해 잔의 상태를 만든다 */
  function simulate(steps, ITEMS, formal) {
    const S = { liquids: [], chunks: [], ice: false, slice: false, dome: false, creamTop: false, foam: false, foamColor: null, smooth: false, effect: null,
      pearls: false, scoop: false, drizzle: null, domeDrizzle: null };
    let caption = '';
    steps.forEach(st => {
      const k = st.k;
      let name, L;
      if (k === 'shot') {
        // 샷잔: 담은 재료를 미리 섞어 한 번에 붓는다 (2026-12-28)
        const parts = (st.sub || []).filter(x => LOOK[x] && !LOOK[x].chunk).map(x => ({ k: x, ...LOOK[x] }));
        name = '샷잔';
        L = parts.length ? mixAll(parts, 'shot') : null;
        // 샷잔의 밀도는 담은 재료의 평균이다: 에스프레소만 담으면 우유 위에 뜨고,
        // 시럽·소스가 섞이면 무거워져 우유 위에 부어도 파고들며 섞인다 (2026-12-28 사용자 지시)
        // 샷잔은 한 잔(약 30ml)이라 우유와 섞이면 색이 생각보다 옅어진다
        if (L) { L.pulp = null; L.shot = true; L.tint = L.tint * 0.45; S.lastShot = L.color; }
      } else { name = ITEMS[k].name; L = LOOK[k]; }
      S.effect = null;
      S.liquids.forEach(l => { delete l.fresh; });
      if (L && L.chunk) { S.chunks.push(k); S.smooth = false; caption = `${name}${josa(name, '을', '를')} 넣었어요`; }
      else if (L && S.dome && L.d >= 1.3) {
        // 휘핑크림 위에 붓는 소스·시럽은 크림 위에 줄무늬로 남는다
        S.domeDrizzle = L.color;
        caption = `${name}${josa(name, '을', '를')} 크림 위에 뿌렸어요`;
      }
      else if (L) {
        if (S.scoop) S.drizzle = L.color;
        const nw = { k, ...L };
        // 위에서부터 보면서, 새로 붓는 것보다 가볍거나 같은 층은 새 액체와 섞인다
        let i = S.liquids.length - 1;
        while (i >= 0 && S.liquids[i].d <= nw.d + 0.002) i--;
        // 샷잔으로 부은 적은 양의 커피 위에 다른 음료를 부으면 무게와 상관없이 섞인다
        if (i === S.liquids.length - 1 && i >= 0 && S.liquids[i].shot) i--;
        const above = S.liquids.slice(i + 1);
        if (!above.length) {
          nw.fresh = 'grow';
          const floats = S.liquids.length > 0;
          S.liquids.push(nw);
          caption = floats ? `${name}${josa(name, '이', '가')} 위에 떠서 층이 생겼어요` : `${name}${josa(name, '을', '를')} 부었어요`;
          if (S.scoop) caption = `${name}${josa(name, '이', '가')} 아이스크림 위로 흘러내렸어요`;
        } else {
          const m = mixAll(above.concat(nw), k);
          m.fresh = 'mix';
          S.liquids = S.liquids.slice(0, i + 1).concat(m);
          caption = `${name}${josa(name, '이', '가')} 아래로 파고들며 섞였어요`;
        }
        S.smooth = false;
      }
      else if (k === 'tapioca') { S.pearls = true; caption = '타피오카 펄을 담았어요'; }
      else if (k === 'icecream') { S.scoop = true; caption = '아이스크림을 한 스쿱 담았어요'; }
      else if (k === 'ice') { S.ice = true; S.smooth = false; caption = '얼음을 넣었어요'; }
      else if (k === 'lemon_slice') { S.slice = true; caption = '레몬 조각을 넣었어요'; }
      else if (k === 'whipped') { S.dome = true; caption = '휘핑크림을 짜 올렸어요'; }
      else if (k === 'shot') { caption = '샷잔이 비어 있어요'; }
      else if (k === 'stir' || k === 'shake') {
        const mix = S.liquids.filter(l => !l.cream);
        if (mix.length) {
          const one = mixAll(mix, 'mix');
          one.cloudy = k === 'shake';
          one.fresh = 'mix';
          S.liquids = [one].concat(S.liquids.filter(l => l.cream));
        }
        if (k === 'shake') { S.foam = mix.length > 0; S.foamColor = null; }
        caption = k === 'stir' ? '스푼으로 저어 하나로 섞었어요' : '셰이커로 힘껏 흔들었어요';
      } else if (k === 'blend') {
        const mix = S.liquids.filter(l => !l.cream);
        S.chunks.forEach(c => mix.push({ color: LOOK[c].color, amt: LOOK[c].amt, d: 1.1, tint: LOOK[c].tint, juicy: LOOK[c].juicy, pulp: LOOK[c].seeds || null }));
        if (S.scoop) mix.push({ color: '#fbf3dc', amt: 0.3, d: 1.05, tint: 1.5, thick: true });
        if (S.ice) mix.push({ color: '#eef6f8', amt: 0.18, d: 1.0, juicy: true });
        S.foam = false;
        if (mix.length) {
          const m = mixAll(mix, 'mix');
          const cookie = S.chunks.includes('cookie');
          m.thick = !m.juicy; m.pulp = cookie ? LOOK.cookie.seeds : null; m.fresh = 'mix';
          S.liquids = [m];
          // 과즙만 간 것(수박 등)은 묽고, 위에 옅은 거품이 생긴다
          if (m.juicy) { S.foam = true; S.foamColor = toHex(hex(m.color).map(v => v + (255 - v) * 0.55)); }
        }
        S.chunks = []; S.ice = false; S.scoop = false; S.drizzle = null; S.smooth = mix.length > 0 && !S.foam;
        caption = '블렌더로 곱게 갈았어요';
      } else if (k === 'steep') {
        const tea = S.liquids.find(l => l.tea);
        if (tea) { tea.color = darken(tea.color, 0.75); tea.fresh = 'mix'; caption = '찻잎을 우려 색이 진해졌어요'; }
        else caption = '우려낼 찻잎이 없어요';
      } else if (k === 'whip') {
        const ci = S.liquids.findIndex(l => l.cream);
        if (ci >= 0) { S.liquids.splice(ci, 1); S.creamTop = true; caption = '생크림을 휘저어 거품을 냈어요'; }
        else caption = '거품을 낼 크림이 없어요';
      } else if (k === 'muddle') {
        if (S.chunks.length) {
          // 과일 덩어리를 으깨면 씨와 과육이 보이는 무거운 과일층이 바닥에 깔린다
          const pulp = S.chunks.map(c => ({ k: c, color: LOOK[c].color, amt: LOOK[c].amt * 0.7, d: 1.2, tint: LOOK[c].tint, pulp: LOOK[c].seeds || darken(LOOK[c].color, 0.6) }));
          const m = pulp.length > 1 ? mixAll(pulp, 'mix') : pulp[0];
          m.d = 1.2; m.fresh = 'mix';
          S.liquids = [m].concat(S.liquids);
          S.chunks = [];
        } else if (S.slice) {
          // 레몬 조각을 으깨면 위에 뜬 조각 대신 잘게 부서진 레몬이 음료 속에 퍼진다
          S.slice = false;
          if (!S.liquids.length) S.liquids.push({ k: 'lemon_juice', color: '#f2e9a8', amt: 0.04, d: 1.05, tint: 2 });
          S.liquids.forEach(l => { if (!l.cream) l.pulp = '#c9ad25'; });
        } else {
          S.liquids.forEach(l => { if (!l.pulp && !l.cream) l.pulp = darken(l.color, 0.7); });
        }
        caption = '재료를 꾹꾹 으깼어요';
      } else if (k === 'top') {
        S.effect = 'top';
        caption = '맨 위에 올려 마무리했어요';
      }
    });
    S.caption = steps.length ? (formal ? caption.replace(/어요$/, '습니다').replace(/요$/, '니다') : caption) : '';
    return S;
  }

  function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  // 아이스크림 한 스쿱 (위에 커피 등을 부으면 흘러내린 자국)
  function scoopSVG(cx, cy, drizzle) {
    let out = `<path d="M${cx - 32} ${cy + 14} C${cx - 38} ${cy - 4} ${cx - 22} ${cy - 30} ${cx} ${cy - 28} C${cx + 24} ${cy - 30} ${cx + 38} ${cy - 4} ${cx + 32} ${cy + 14} q-8 6 -16 2 q-8 6 -16 0 q-8 6 -16 0 q-8 6 -16 -2 z" fill="#fbf3dc" stroke="#e3d2ad" stroke-width="2"/>
      <ellipse cx="${cx - 12}" cy="${cy - 14}" rx="9" ry="5" fill="#fff" opacity=".8"/><circle cx="${cx + 8}" cy="${cy - 4}" r="1.2" fill="#3a2a1a"/><circle cx="${cx - 6}" cy="${cy + 4}" r="1.2" fill="#3a2a1a"/>`;
    if (drizzle) out += scoopDrizzleSVG(cx, cy, drizzle);
    return out;
  }
  function scoopDrizzleSVG(cx, cy, color) {
    return `<path d="M${cx - 14} ${cy - 26} q-4 14 -6 34 M${cx + 2} ${cy - 28} q2 18 0 40 M${cx + 16} ${cy - 24} q4 12 6 30" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/><path d="M${cx - 18} ${cy - 22} q18 -10 36 0" stroke="${color}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  // 휘핑크림 위에 뿌린 소스 줄무늬
  function drizzleSVG(l, w, crown, color) {
    return `<path d="M${l + 8} ${crown - 12} q${w * 0.2} -22 ${w * 0.42} -26 q${w * 0.2} 4 ${w * 0.42} 20 M${l + 14} ${crown - 4} q${w * 0.18} -18 ${w * 0.36} -22 q${w * 0.2} 2 ${w * 0.4} 18" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }

  function render(steps, ITEMS, opts) {
    opts = opts || {};
    const G = window.Glass3D.shape(opts.cup);
    const { BOTTOM, xl, xr, UNIT } = G;
    const S = simulate(steps, ITEMS, opts.formal);
    const last = opts.animate && steps.length ? steps[steps.length - 1].k : null;
    const rand = rng(7 + steps.length);
    // 얼음을 넣으면 그만큼 물 높이가 올라가고, 거품·크림층까지 합쳐 잔 입구를 넘지 않게 맞춘다
    const raise = S.ice && S.liquids.length ? 0.08 : 0;
    const solid = S.chunks.length * 0.05 + (S.pearls ? 0.06 : 0);
    const total = sum(S.liquids, 'amt') * (1 + raise) + solid;
    const peak = S.smooth && S.liquids.length === 1 && S.liquids[0].thick;
    const above = (S.foam ? 0.1 : 0) + (S.creamTop ? 0.14 : 0) + (S.scoop ? 0.12 : 0) + (peak ? 0.3 : 0);
    const scale = (total + above) > 0.9 ? (0.9 - above - solid) / Math.max(sum(S.liquids, 'amt'), 0.01) : 1 + raise;

    let liquid = '', y = BOTTOM;
    S.liquids.forEach((l, i) => {
      const h = Math.max(4, l.amt * scale * UNIT);
      const y2 = y - h;
      let inner = G.layer(y2, y, l.color);
      if (peak) inner += frostSVG(G, y2, y, rand, l.color);
      if (l.pulp) for (let n = 0; n < 9; n++) {
        const py = y2 + 6 + rand() * Math.max(2, h - 8), px = xl(py) + 8 + rand() * (xr(py) - xl(py) - 16);
        inner += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.4 + rand() * 1.6).toFixed(1)}" fill="${l.pulp}" opacity=".75"/>`;
      }
      if (l.cloudy) inner += `<path d="${G.side(y2, y)}" fill="url(#mxcloudy)"/>`;
      if (l.bubbles) for (let n = 0; n < 7; n++) {
        const py = y2 + 8 + rand() * Math.max(2, h - 12), px = xl(py) + 12 + rand() * (xr(py) - xl(py) - 24);
        inner += `<circle class="bubble" style="animation-delay:${(rand() * 3).toFixed(2)}s" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.5 + rand() * 1.5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1"/>`;
      }
      if (i > 0) inner += `<path d="${G.frontArc(y)}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>`;
      const cls = last && l.fresh === 'grow' ? 'grow' : (last && l.fresh === 'mix' ? 'mixin' : '');
      liquid += `<g class="${cls}">${inner}</g>`;
      y = y2;
    });
    const top = y;

    let extras = '';
    // 흑당 시럽 위에 우유처럼 가벼운 것을 부으면 잔 벽에 호랑이 줄무늬가 남는다
    if (S.liquids.length > 1 && S.liquids[0].tiger) {
      const y0 = BOTTOM - S.liquids[0].amt * scale * UNIT;
      let st = '';
      for (let n = 0; n < 7; n++) {
        const fx0 = 0.1 + n * 0.13, len = 0.45 + rand() * 0.5;
        const ya = top + 6, yb = ya + (y0 - ya) * len;
        const xa = xl(ya) + fx0 * (xr(ya) - xl(ya)), xb = xl(yb) + fx0 * (xr(yb) - xl(yb));
        st += `<path d="M${xa.toFixed(1)} ${ya.toFixed(1)} Q${(xa + 6).toFixed(1)} ${((ya + yb) / 2).toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}" stroke="${S.liquids[0].color}" stroke-opacity=".55" stroke-width="${(3 + rand() * 4).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
      }
      extras += `<g class="${last === 'milk' ? 'mixin' : ''}">${st}</g>`;
    }
    if (S.pearls) for (let n = 0; n < 16; n++) {
      const py = BOTTOM - 7 - rand() * 22, px = xl(py) + 12 + rand() * (xr(py) - xl(py) - 24);
      extras += `<g class="${last === 'tapioca' ? 'drop' : ''}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="#2a1a12"/><circle cx="${(px - 1.5).toFixed(1)}" cy="${(py - 1.8).toFixed(1)}" r="1.4" fill="#7a5a48"/></g>`;
    }
    S.chunks.forEach((c, ci) => {
      const L = LOOK[c];
      for (let n = 0; n < 4; n++) {
        const py = BOTTOM - 12 - rand() * 30 - ci * 4, px = xl(py) + 14 + rand() * (xr(py) - xl(py) - 34);
        let shape;
        if (L.shape === 'round') shape = `<circle cx="${(px + 7).toFixed(1)}" cy="${(py + 6).toFixed(1)}" r="7" fill="${L.fill}" stroke="${L.edge}" stroke-width="1.5"/>${L.seeds ? `<circle cx="${(px + 7).toFixed(1)}" cy="${(py + 6).toFixed(1)}" r="3" fill="none" stroke="${L.seeds}" stroke-width="1.2" stroke-dasharray="1 2"/>` : `<circle cx="${(px + 7).toFixed(1)}" cy="${(py + 6).toFixed(1)}" r="2" fill="${L.edge}" opacity=".5"/>`}`;
        else if (L.shape === 'wedge') shape = `<path d="M${px.toFixed(1)} ${py.toFixed(1)} h16 l-8 13 z" fill="${L.fill}"/><path d="M${px.toFixed(1)} ${py.toFixed(1)} h16" stroke="${L.edge}" stroke-width="3"/>`;
        else if (L.shape === 'disc') shape = `<ellipse cx="${(px + 8).toFixed(1)}" cy="${(py + 6).toFixed(1)}" rx="9" ry="4" fill="${L.fill}" stroke="${L.edge}"/><rect x="${(px - 1).toFixed(1)}" y="${(py + 6).toFixed(1)}" width="18" height="2" fill="#f4efe6"/>`;
        else shape = `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="14" height="12" rx="3" fill="${L.fill}" stroke="${L.edge}"/>`;
        extras += `<g class="${last === c ? 'drop' : ''}">${shape}</g>`;
      }
    });
    let surface = top;
    if (S.foam && S.liquids.length) {
      const fy = top - 0.1 * UNIT;
      extras += `<g class="${last === 'shake' || last === 'blend' ? 'grow' : ''}">${G.layer(fy, top, S.foamColor || '#f1ddb9')}`;
      for (let n = 0; n < 14; n++) { const py = fy - 3 + rand() * (top - fy + 3), px = xl(py) + 8 + rand() * (xr(py) - xl(py) - 16); extras += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1 + rand() * 2).toFixed(1)}" fill="#fff8ea"/>`; }
      extras += '</g>';
      surface = fy;
    }
    let crown = surface;
    if (peak) { extras += `<g class="${last === 'blend' ? 'pop' : ''}">${peakSVG(G, surface, S.liquids[0].color, false, rand)}</g>`; crown = surface - 70; }
    else if (S.smooth) extras += G.ellipse(surface, '#ffffff', 'opacity=".18"');
    if (S.creamTop) {
      const cy = surface - 0.14 * UNIT;
      extras += `<g class="${last === 'whip' ? 'pop' : ''}">${G.layer(cy, surface, '#fffaf0')}<path d="M${xl(cy) + 14} ${cy + 2} q12 -6 24 0 t24 0 t24 0" stroke="#eadfc9" fill="none"/></g>`;
      crown = cy;
    }
    if (S.scoop) {
      const cy = (S.liquids.length ? top : BOTTOM - 4) - 24;
      extras += `<g class="${last === 'icecream' ? 'drop' : ''}">${scoopSVG(G.CX, cy, S.drizzle)}</g>`;
      crown = Math.min(crown, cy - 26);
    }
    if (S.ice) {
      const floating = S.liquids.length > 0;
      [[0.25, 12, -8], [0.55, 22, 10], [0.8, 8, -4]].forEach(([fx, dy, rot], n) => {
        const py = floating ? Math.min(BOTTOM - 14, top + dy) : BOTTOM - 14 - n * 4;
        const px = xl(py) + fx * (xr(py) - xl(py)) - 12;
        extras += G.ice(px, py, rot, last === 'ice' ? 'drop' : '', n * 0.08);
      });
    }
    if (S.slice) {
      const cx = 118, cy = (S.liquids.length ? crown : BOTTOM - 10) - 2;
      extras += `<g class="${last === 'lemon_slice' ? 'drop' : ''}${S.effect === 'top' && last ? ' bounce' : ''}"><circle cx="${cx}" cy="${cy}" r="15" fill="#f7e35a" stroke="#e2b92b" stroke-width="3"/>${[0, 1, 2].map(n => `<line x1="${(cx - 11 * Math.cos(n * 1.05)).toFixed(1)}" y1="${(cy - 11 * Math.sin(n * 1.05)).toFixed(1)}" x2="${(cx + 11 * Math.cos(n * 1.05)).toFixed(1)}" y2="${(cy + 11 * Math.sin(n * 1.05)).toFixed(1)}" stroke="#fff6b8" stroke-width="1.5"/>`).join('')}</g>`;
    }
    if (S.dome) {
      const l = xl(crown) + 6, w = xr(crown) - xl(crown) - 12;
      extras += `<g class="${last === 'whipped' ? 'pop' : ''}${S.effect === 'top' && last ? ' bounce' : ''}"><path d="M${l} ${crown} C${l} ${crown - 30} ${l + w * 0.3} ${crown - 44} ${l + w / 2} ${crown - 44} C${l + w * 0.7} ${crown - 44} ${l + w} ${crown - 30} ${l + w} ${crown} Z" fill="#fffaf0" stroke="#e9dcc4" stroke-width="2"/><ellipse cx="${l + w * 0.35}" cy="${crown - 30}" rx="8" ry="5" fill="#fff"/></g>`;
      if (S.domeDrizzle) extras += `<g class="${last && LOOK[last] && LOOK[last].d >= 1.3 ? 'drop' : ''}">${drizzleSVG(l, w, crown, S.domeDrizzle)}</g>`;
    }

    // 동작 연출 (마지막으로 누른 것만)
    let fx = '';
    const streamColor = last === 'shot' ? S.lastShot : (last && LOOK[last] && !LOOK[last].chunk ? LOOK[last].color : null);
    if (streamColor) fx += `<path class="stream" d="M114 -22 Q107 ${top - 40} 102 ${top}" stroke="${streamColor}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (last === 'stir') fx += `<g class="spoon"><line x1="100" y1="-20" x2="100" y2="${Math.max(top + 30, 120)}" stroke="#9aa3a8" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="${Math.max(top + 34, 124)}" rx="6" ry="9" fill="#9aa3a8"/></g>`;
    if (last === 'blend') fx += `<g class="spin" style="transform-origin:100px ${BOTTOM - 30}px"><path d="M80 ${BOTTOM - 30} h40 M100 ${BOTTOM - 50} v40" stroke="#6d7479" stroke-width="5" stroke-linecap="round"/></g>`;
    if (last === 'whip') fx += `<g class="whisk"><line x1="100" y1="-20" x2="100" y2="40" stroke="#8b6b4a" stroke-width="5"/><ellipse cx="100" cy="56" rx="10" ry="18" fill="none" stroke="#9aa3a8" stroke-width="2.5"/><ellipse cx="100" cy="56" rx="4" ry="18" fill="none" stroke="#9aa3a8" stroke-width="2"/></g>`;
    if (last === 'steep') fx += `<g class="bob"><line x1="130" y1="-20" x2="122" y2="${top + 10}" stroke="#b8a487" stroke-width="1.5"/><rect x="112" y="${top + 6}" width="20" height="24" rx="3" fill="#d9c6a2" stroke="#a98d62"/></g>`;
    if (last === 'muddle') fx += `<g class="press"><rect x="94" y="-22" width="12" height="${Math.max(top + 10, 100) + 22}" rx="6" fill="#a57a4c"/></g>`;

    const empty = !steps.length ? `<text x="100" y="150" text-anchor="middle" font-size="12" fill="#a08a6c">빈 잔</text>` : '';
    return `<svg class="mix-svg" viewBox="0 -28 200 296" xmlns="http://www.w3.org/2000/svg">${G.defs()}
      <defs><pattern id="mxcloudy" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#fff" opacity=".2"/></pattern></defs>
      ${G.zoom(`${G.shadow()}<g class="glass">${G.back()}${liquid}${extras}${G.front()}</g>${fx}`)}${empty}</svg>`;
  }

  const lighten = (c, f) => toHex(hex(c).map(v => v + (255 - v) * f));

  // 스무디의 뿔 모양 윗면 (2026-12-28): 잔 입구 위로 봉긋 솟고 끝이 살짝 말린다. 사각사각한 얼음 결이 보인다
  function peakSVG(G, y, color, sil, rand) {
    const { xl, xr } = G;
    const l = xl(y) + 2, r = xr(y) - 2, w = r - l, cx = (l + r) / 2;
    // 아이스크림처럼 두 단으로 봉긋 쌓이고 끝이 뾰족하게 말린 모양
    const d = `M${l} ${y} C${l - 4} ${y - 14} ${l + w * 0.04} ${y - 26} ${l + w * 0.16} ${y - 28}
      C${l + w * 0.1} ${y - 40} ${cx - w * 0.22} ${y - 50} ${cx - w * 0.06} ${y - 52}
      C${cx - w * 0.04} ${y - 62} ${cx + 2} ${y - 68} ${cx + 10} ${y - 70}
      C${cx + 6} ${y - 62} ${cx + w * 0.12} ${y - 56} ${cx + w * 0.2} ${y - 50}
      C${cx + w * 0.34} ${y - 46} ${r - w * 0.08} ${y - 36} ${r - w * 0.14} ${y - 28}
      C${r + 2} ${y - 26} ${r + 4} ${y - 14} ${r} ${y} Z`;
    if (sil) return `<path d="${d}" fill="${color}"/>`;
    const hi = lighten(color, 0.4), lo = darken(color, 0.8);
    let out = `<path d="${d}" fill="${color}" stroke="${lo}" stroke-opacity=".35" stroke-width="1.2"/>
      <path d="${d}" fill="url(#g3cyl)" opacity=".8"/>
      <path d="M${l + 6} ${y - 4} C${l + w * 0.3} ${y - 16} ${r - w * 0.3} ${y - 16} ${r - 6} ${y - 4}" stroke="${lo}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>
      <path d="M${l + w * 0.14} ${y - 27} C${cx - w * 0.1} ${y - 38} ${cx + w * 0.2} ${y - 38} ${r - w * 0.14} ${y - 27}" stroke="${lo}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/>
      <path d="M${cx - w * 0.07} ${y - 51} C${cx} ${y - 56} ${cx + w * 0.12} ${y - 54} ${cx + w * 0.2} ${y - 49}" stroke="${lo}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>
      <path d="M${l + w * 0.1} ${y - 14} C${l + w * 0.14} ${y - 22} ${l + w * 0.22} ${y - 26} ${l + w * 0.3} ${y - 27}" stroke="${hi}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M${l + w * 0.24} ${y - 38} C${l + w * 0.28} ${y - 45} ${cx - w * 0.12} ${y - 49} ${cx - w * 0.05} ${y - 50}" stroke="${hi}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M${cx - 1} ${y - 58} C${cx + 1} ${y - 63} ${cx + 4} ${y - 66} ${cx + 8} ${y - 68}" stroke="${hi}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>`;
    for (let n = 0; n < 40; n++) {
      const t = rand(), py = y - 3 - t * 56, span = (1 - t * 0.85) * w * 0.44;
      const px = cx - span + rand() * span * 2;
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.6 + rand() * 1.2).toFixed(1)}" fill="${n % 3 ? '#ffffff' : lo}" opacity="${n % 3 ? 0.8 : 0.4}"/>`;
    }
    return out;
  }
  // 걸쭉한 스무디 층의 결: 잘게 부서진 얼음 알갱이와 굵은 결무늬
  function frostSVG(G, y1, y2, rand, color) {
    const { xl, xr } = G;
    const lo = darken(color, 0.88);
    let out = '';
    for (let n = 0; n < 34; n++) {
      const py = y1 + 4 + rand() * Math.max(2, y2 - y1 - 8), px = xl(py) + 6 + rand() * (xr(py) - xl(py) - 12);
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.6 + rand() * 1.2).toFixed(1)}" fill="${n % 4 ? '#ffffff' : lo}" opacity="${n % 4 ? 0.6 : 0.4}"/>`;
    }
    for (let n = 0; n < 4; n++) {
      const py = y1 + 10 + rand() * Math.max(2, y2 - y1 - 20), px = xl(py) + 10 + rand() * (xr(py) - xl(py) - 50);
      out += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} q12 -6 24 -1 t22 2" stroke="${lo}" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    }
    return out;
  }
  // 작업대 옆 샷잔 그림 (담긴 재료가 섞인 색으로 찬다)
  function shotFill(sub) {
    const parts = (sub || []).filter(k => LOOK[k] && !LOOK[k].chunk).map(k => ({ k, ...LOOK[k] }));
    return parts.length ? mixAll(parts, 'shot').color : null;
  }
  function shotSVG(sub) {
    const c = shotFill(sub), n = (sub || []).length;
    const h = Math.min(40, 12 + n * 12);
    return `<svg class="shot-svg" viewBox="0 0 60 70" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="30" cy="64" rx="20" ry="4" fill="#5e3b22" opacity=".15"/>
      <path d="M12 10 L16 60 h28 L48 10 z" fill="rgba(232,242,243,.35)"/>
      ${c ? `<path d="M${(16 - 4 * (h / 50)).toFixed(1)} ${60 - h} L16 60 h28 L${(44 + 4 * (h / 50)).toFixed(1)} ${60 - h} z" fill="${c}"/><ellipse cx="30" cy="${60 - h}" rx="${(14 + 4 * (h / 50)).toFixed(1)}" ry="2.5" fill="${lighten(c, 0.25)}"/>` : ''}
      <path d="M12 10 L16 60 h28 L48 10" fill="none" stroke="#5b3f2c" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="30" cy="10" rx="18" ry="3.5" fill="none" stroke="#5b3f2c" stroke-width="2"/>
      <path d="M17 16 L20 54" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }
  function shotIcon(sub) {
    const c = shotFill(sub) || '#e9e1d2';
    return `<svg class="ico" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 8 L15 40 h18 L36 8 z" fill="#f4efe6" stroke="#5b3f2c" stroke-width="1.8"/>
      <path d="M13.6 22 L15 40 h18 L34.4 22 z" fill="${c}"/>
      <path d="M38 12 q6 4 2 10" stroke="#5b3f2c" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M41 22 l-2 3 l4 0 z" fill="#5b3f2c"/>
    </svg>`;
  }

  return { render, simulate, scoopSVG, scoopDrizzleSVG, drizzleSVG, peakSVG, frostSVG, shotSVG, shotIcon };
})();
