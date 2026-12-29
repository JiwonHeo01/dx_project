/* 문제 음료 그림(SVG) — 입체 잔
 * 그림의 각 부분(층, 얼음, 기포, 거품 등)은 data-clue 속성을 가져, 누르면 단서 카드가 생긴다 (T4).
 */
window.DrinkSVG = (function () {

  function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  function area(clue, inner, opts) {
    if (!clue || opts.silhouette || !opts.interactive) return `<g>${inner}</g>`;
    const found = opts.found && opts.found.includes(clue) ? ' found' : '';
    return `<g class="clue-area${found}" data-clue="${clue}" tabindex="0" role="button" aria-label="음료의 이 부분 살펴보기">${inner}</g>`;
  }

  function render(problem, opts) {
    opts = Object.assign({ interactive: true, silhouette: false, found: [] }, opts || {});
    const spec = problem.svg;
    // 잔 모양: 아이스 = 긴 유리잔, 뜨거운 음료 = 투명 머그잔, 아포가토 = 에스프레소 잔 (2026-12-28)
    const G = window.Glass3D.shape(problem.cup);
    const { BOTTOM, xl, xr, UNIT } = G;
    const sil = opts.silhouette;
    const col = c => (sil ? '#cdbf9c' : c);
    const rand = rng(problem.id.length * 97 + 13);
    let out = '';
    let y = BOTTOM;
    const tops = [];

    spec.layers.forEach(L => {
      const y2 = y - L.h * UNIT;
      let inner = G.layer(y2, y, col(L.color), { flat: sil });
      let pulpDots = '';
      if (L.pulp && !sil) {
        for (let k = 0; k < 16; k++) {
          const py = y2 + 8 + rand() * (y - y2 - 12);
          const px = xl(py) + 8 + rand() * (xr(py) - xl(py) - 16);
          pulpDots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.6 + rand() * 1.8).toFixed(1)}" fill="${L.pulpColor || '#8e1f2c'}" opacity=".7"/>`;
        }
      }
      // 알갱이를 따로 누를 수 있는 단서로 둘 때(pulpClue)는 층과 나눠 그린다
      if (!spec.pulpClue) inner += pulpDots;
      if (L.thick && !sil && spec.peak) inner += window.MixSVG.frostSVG(G, y2, y, rand, L.color);
      if (L.thick && !sil) {
        for (let k = 0; k < 8; k++) {
          const py = y2 + 10 + rand() * (y - y2 - 16);
          const px = xl(py) + 12 + rand() * (xr(py) - xl(py) - 34);
          inner += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} q8 -4 16 0" stroke="#ffffff" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
        }
      }
      if (L.cloudy && !sil) inner += `<path d="${G.side(y2, y)}" fill="url(#cloudy)"/>`;
      out += area(L.clue, inner, opts);
      if (spec.pulpClue && pulpDots) out += area(spec.pulpClue, pulpDots, opts);
      tops.push(y2);
      y = y2;
    });
    const liquidTop = y;

    if (spec.boundary && spec.layers.length > 1) {
      const by = tops[0];
      const a = col(spec.layers[0].color), b = col(spec.layers[1].color);
      const gid = 'bd' + problem.id + (sil ? 's' : '');
      out += `<defs><linearGradient id="${gid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
      out += area(spec.boundary, `<path d="${G.side(by - 5, by + 5)}" fill="url(#${gid})"/><path d="${G.frontArc(by)}" fill="none" stroke="${sil ? 'transparent' : 'rgba(255,255,255,.6)'}" stroke-width="1" stroke-dasharray="3 3"/>`, opts);
    }

    // 흑당 줄무늬: 첫 층(시럽) 위 층의 잔 벽을 따라 흘러내린 자국
    if (spec.tiger) {
      let inner = '';
      const y0 = tops[0];
      for (let n = 0; n < 7; n++) {
        const fx0 = 0.1 + n * 0.13, len = 0.45 + rand() * 0.5;
        const ya = liquidTop + 6, yb = ya + (y0 - ya) * len;
        const xa = xl(ya) + fx0 * (xr(ya) - xl(ya)), xb = xl(yb) + fx0 * (xr(yb) - xl(yb));
        inner += `<path d="M${xa.toFixed(1)} ${ya.toFixed(1)} Q${(xa + 6).toFixed(1)} ${((ya + yb) / 2).toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}" stroke="${col(spec.layers[0].color)}" stroke-opacity=".55" stroke-width="${(3 + rand() * 4).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
      }
      out += area(spec.tiger, inner, opts);
    }
    if (spec.pearls) {
      let inner = '';
      for (let k = 0; k < 16; k++) {
        const py = BOTTOM - 7 - rand() * 22, px = xl(py) + 12 + rand() * (xr(py) - xl(py) - 24);
        inner += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${col('#2a1a12')}"/>${sil ? '' : `<circle cx="${(px - 1.5).toFixed(1)}" cy="${(py - 1.8).toFixed(1)}" r="1.4" fill="#7a5a48"/>`}`;
      }
      out += area(spec.pearls, inner, opts);
    }

    let crown = liquidTop;
    if (spec.scoop) {
      const cy = liquidTop - 24;
      const M = window.MixSVG;
      out += area(spec.scoop, sil ? `<circle cx="${G.CX}" cy="${cy - 4}" r="32" fill="#d9ceb0"/>` : M.scoopSVG(G.CX, cy, null), opts);
      if (spec.drizzle && !sil) out += area(spec.drizzle, M.scoopDrizzleSVG(G.CX, cy, spec.drizzleColor || '#5a3220'), opts);
      crown = cy - 26;
    }
    if (spec.foam) {
      const fy = liquidTop - 0.12 * UNIT;
      let inner = G.layer(fy, liquidTop, col(spec.foamColor || '#f1ddb9'), { flat: sil });
      if (!sil) for (let k = 0; k < 22; k++) {
        const py = fy - 4 + rand() * (liquidTop - fy + 4);
        const px = xl(py) + 6 + rand() * (xr(py) - xl(py) - 12);
        inner += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1 + rand() * 2).toFixed(1)}" fill="#fff8ea"/>`;
      }
      out += area(spec.foam, inner, opts);
      crown = fy;
    }

    if (spec.peak) {
      const topColor = spec.layers[spec.layers.length - 1].color;
      out += area(spec.peak, window.MixSVG.peakSVG(G, liquidTop, col(topColor), sil, rand), opts);
      crown = liquidTop - 70;
    }
    if (spec.surface) {
      out += area(spec.surface, `${G.ellipse(liquidTop, col(spec.surfaceColor || '#f8bd5c'))}<path d="M${G.CX - 30} ${liquidTop} q15 -5 30 0 t30 0" stroke="${sil ? 'transparent' : (spec.surfaceLine || '#e48f1e')}" stroke-width="1.5" fill="none"/>`, opts);
    }

    if (spec.bubbles && !sil) {
      let inner = '';
      const topLayerBottom = spec.layers.length > 1 ? tops[0] : BOTTOM;
      for (let k = 0; k < 12; k++) {
        const py = liquidTop + 12 + rand() * (topLayerBottom - liquidTop - 18);
        const px = xl(py) + 14 + rand() * (xr(py) - xl(py) - 28);
        inner += `<circle class="bubble" style="animation-delay:${(rand() * 3).toFixed(2)}s" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.8 + rand() * 2).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".9"/>`;
      }
      inner += `<rect x="${xl(liquidTop) + 8}" y="${liquidTop + 8}" width="${xr(liquidTop) - xl(liquidTop) - 16}" height="${topLayerBottom - liquidTop - 12}" fill="transparent"/>`;
      out += area(spec.bubbles, inner, opts);
    }

    if (spec.ice) {
      let inner = '';
      [[0.28, 10, -8], [0.55, 20, 10], [0.78, 6, -4]].forEach(([fx, dy, rot]) => {
        const py = liquidTop + dy;
        const px = xl(py) + fx * (xr(py) - xl(py)) - 13;
        inner += sil ? `<rect x="${px.toFixed(1)}" y="${(py - 11).toFixed(1)}" width="24" height="22" rx="5" fill="#d9ceb0"/>` : G.ice(px, py, rot);
      });
      out += area(spec.ice, inner, opts);
    }

    if (spec.slice) {
      const cx = G.CX + 18, cy = liquidTop - 2;
      let inner = `<ellipse cx="${cx}" cy="${cy + 3}" rx="18" ry="6" fill="${sil ? 'transparent' : 'rgba(0,0,0,.12)'}"/><circle cx="${cx}" cy="${cy}" r="17" fill="${col('#f7e35a')}" stroke="${sil ? 'none' : '#e2b92b'}" stroke-width="3"/>`;
      if (!sil) for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        inner += `<line x1="${cx}" y1="${cy}" x2="${(cx + 13 * Math.cos(a)).toFixed(1)}" y2="${(cy + 13 * Math.sin(a)).toFixed(1)}" stroke="#fff6b8" stroke-width="1.5"/>`;
      }
      out += area(spec.slice, inner, opts);
    }

    if (spec.dome) {
      const l = xl(crown) + 6, w = xr(crown) - xl(crown) - 12;
      out += area(spec.dome, `<path d="M${l} ${crown} C${l} ${crown - 30} ${l + w * 0.3} ${crown - 44} ${l + w / 2} ${crown - 44} C${l + w * 0.7} ${crown - 44} ${l + w} ${crown - 30} ${l + w} ${crown} Z" fill="${col('#fffaf0')}" stroke="${sil ? 'none' : '#e9dcc4'}" stroke-width="2"/>
        ${sil ? '' : `<path d="M${l + 14} ${crown - 20} q10 -10 22 -4 q10 -10 22 0" stroke="#eadfc9" stroke-width="2" fill="none"/><ellipse cx="${l + w * 0.35}" cy="${crown - 30}" rx="8" ry="5" fill="#fff" opacity=".8"/>`}`, opts);
      if (spec.domeDrizzle && !sil) out += area(spec.domeDrizzle, window.MixSVG.drizzleSVG(l, w, crown, spec.drizzleColor || '#5b321c'), opts);
    }

    if (spec.steam) {
      let inner = '';
      const sy = Math.min(G.TOP, crown - (spec.dome ? 44 : 0)) - 14;
      [G.CX - 26, G.CX, G.CX + 26].forEach((x, k) => {
        inner += `<path class="steam" style="animation-delay:${k * 0.6}s" d="M${x} ${sy} q-8 -8 0 -16 q8 -8 0 -16" stroke="${sil ? '#d9ceb0' : '#b9a98f'}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      });
      inner += `<rect x="${G.CX - 45}" y="${sy - 40}" width="90" height="42" fill="transparent"/>`;
      out += area(spec.steam, inner, opts);
    }

    const extraDefs = `<defs><pattern id="cloudy" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#fff" opacity=".18"/><circle cx="6" cy="6" r="1" fill="#fff" opacity=".12"/></pattern></defs>`;
    return `<svg class="drink-svg" viewBox="0 -24 200 290" xmlns="http://www.w3.org/2000/svg">${G.defs()}${extraDefs}${G.zoom(G.shadow() + G.back(sil) + out + G.front(sil))}</svg>`;
  }

  return { render };
})();
