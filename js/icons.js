/* 작업대의 재료 그림과 조리 도구 아이콘 (작은 SVG, 48×48) */
window.Icons = (function () {
  const svg = inner => `<svg class="ico" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const ink = '#5b3f2c';

  // 청·시럽 병: 내용물 색과 라벨 위 과일 그림
  const jar = (fill, fruit) => svg(`
    <rect x="15" y="6" width="18" height="6" rx="2" fill="#b07a4c" stroke="${ink}" stroke-width="1.5"/>
    <path d="M13 14 h22 v24 a5 5 0 0 1 -5 5 h-12 a5 5 0 0 1 -5 -5 z" fill="#f4efe6" stroke="${ink}" stroke-width="1.8"/>
    <path d="M14.5 22 h19 v16 a4 4 0 0 1 -4 4 h-11 a4 4 0 0 1 -4 -4 z" fill="${fill}"/>
    <rect x="16" y="26" width="16" height="10" rx="2" fill="#fffaf0" opacity=".92"/>
    ${fruit}
    <path d="M16.5 16 v20" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`);
  const dot = (c, extra) => `<circle cx="24" cy="31" r="3.6" fill="${c}"/>${extra || ''}`;

  const I = {
    espresso: svg(`<path d="M12 18 h20 l-2 18 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" fill="#fff" stroke="${ink}" stroke-width="1.8"/>
      <path d="M13 22 h18 l-1.4 13 a3 3 0 0 1 -3 3 h-9.2 a3 3 0 0 1 -3 -3 z" fill="#5a3220"/><ellipse cx="22" cy="22.5" rx="8.6" ry="2" fill="#c98b52"/>
      <path d="M32 22 h3 a4 4 0 0 1 0 8 h-3.6" fill="none" stroke="${ink}" stroke-width="1.8"/><path d="M18 8 q-3 4 0 7 M24 7 q-3 4 0 7" stroke="#b9a98f" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
    blacktea: svg(`<path d="M8 22 h24 v6 a10 10 0 0 1 -10 10 h-4 a10 10 0 0 1 -10 -10 z" fill="#fff" stroke="${ink}" stroke-width="1.8"/>
      <ellipse cx="20" cy="22" rx="12" ry="2.6" fill="#c47a3a"/><path d="M32 24 h3 a4 4 0 0 1 0 8 h-4" fill="none" stroke="${ink}" stroke-width="1.8"/>
      <path d="M26 6 v12" stroke="#b8a487" stroke-width="1.2"/><rect x="22" y="4" width="8" height="7" rx="1.5" fill="#e9d6ad" stroke="#a98d62"/><ellipse cx="20" cy="41" rx="15" ry="2.5" fill="#e6d9c3"/>`),
    milk: svg(`<path d="M15 14 l4 -7 h10 l4 7 z" fill="#e6eef4" stroke="${ink}" stroke-width="1.8"/><rect x="15" y="14" width="18" height="28" rx="2" fill="#fff" stroke="${ink}" stroke-width="1.8"/>
      <rect x="15" y="22" width="18" height="10" fill="#7fb0d6"/><text x="24" y="30" text-anchor="middle" font-size="7" font-weight="bold" fill="#fff">MILK</text>`),
    water: svg(`<rect x="20" y="4" width="8" height="5" rx="1.5" fill="#7fb0d6" stroke="${ink}" stroke-width="1.4"/>
      <path d="M19 9 h10 v4 q5 3 5 9 v16 a5 5 0 0 1 -5 5 h-10 a5 5 0 0 1 -5 -5 v-16 q0 -6 5 -9 z" fill="#e3f1f6" stroke="${ink}" stroke-width="1.8"/>
      <path d="M15 24 h18 v14 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#bfe0ec"/><path d="M24 27 q-3 4 0 6 q3 -2 0 -6" fill="#fff"/>`),
    soda: svg(`<path d="M20 4 h8 v8 q6 4 6 10 v17 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 v-17 q0 -6 6 -10 z" fill="#cfeee2" stroke="${ink}" stroke-width="1.8"/>
      <rect x="14" y="24" width="20" height="9" fill="#4f9f7a"/><circle cx="20" cy="38" r="1.6" fill="#fff"/><circle cx="27" cy="36" r="1.2" fill="#fff"/><circle cx="24" cy="18" r="1.4" fill="#fff"/><circle cx="28" cy="15" r="1" fill="#fff"/>`),
    lemon_syrup: jar('#f1d54a', dot('#f1d54a', '<path d="M24 27.6 q2 -1.6 3 -1" stroke="#5c8a3a" stroke-width="1.3" fill="none"/>')),
    strawberry_syrup: jar('#d33c4c', `<path d="M20.5 29 q3.5 -2 7 0 q-0.5 5 -3.5 7 q-3 -2 -3.5 -7 z" fill="#d33c4c"/><path d="M21 28.6 l3 1.2 l3 -1.2" stroke="#4f7d3f" stroke-width="1.6" fill="none"/>`),
    grapefruit_syrup: jar('#df5a4a', `<circle cx="24" cy="31" r="4" fill="#f08a6a" stroke="#df5a4a" stroke-width="1.2"/><path d="M24 27 v8 M20 31 h8" stroke="#ffd2c2" stroke-width=".9"/>`),
    peach_syrup: jar('#f2a46b', `<circle cx="24" cy="31.5" r="3.8" fill="#f5a37a"/><path d="M24 28 q-1 3 0 7" stroke="#e07d5c" stroke-width=".9" fill="none"/><ellipse cx="26" cy="27.2" rx="2" ry="1" fill="#6c9a46"/>`),
    vanilla_syrup: svg(`<path d="M24 4 v6 M24 4 h7" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><rect x="19" y="10" width="10" height="5" rx="1.5" fill="#d8c8a8" stroke="${ink}" stroke-width="1.4"/>
      <path d="M15 15 h18 v24 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#f2dfae" stroke="${ink}" stroke-width="1.8"/><rect x="17" y="24" width="14" height="10" rx="2" fill="#fffaf0"/>
      <path d="M20 31 q4 -6 8 -4" stroke="#5a3a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="28" cy="27" r="1.4" fill="#f5e7c3" stroke="#5a3a1c" stroke-width=".8"/>`),
    choco: svg(`<path d="M21 4 h6 l1 6 h-8 z" fill="#c43c3c" stroke="${ink}" stroke-width="1.4"/><path d="M17 10 h14 l2 6 v22 a5 5 0 0 1 -5 5 h-8 a5 5 0 0 1 -5 -5 v-22 z" fill="#5b321c" stroke="${ink}" stroke-width="1.8"/>
      <rect x="18" y="22" width="12" height="10" rx="2" fill="#f4e6cf"/><rect x="21" y="24.5" width="6" height="5" rx="1" fill="#6b3a1e"/>`),
    honey: svg(`<rect x="13" y="8" width="22" height="6" rx="2" fill="#b07a4c" stroke="${ink}" stroke-width="1.5"/><path d="M12 14 h24 v20 a8 8 0 0 1 -8 8 h-8 a8 8 0 0 1 -8 -8 z" fill="#e0a22c" stroke="${ink}" stroke-width="1.8"/>
      <path d="M12 18 q4 4 6 0 q2 5 5 0 q3 6 6 0 q3 4 7 0" fill="#f6c95a"/><path d="M18 26 l3 -2 l3 2 v3 l-3 2 l-3 -2 z M24 26 l3 -2 l3 2 v3 l-3 2 l-3 -2 z" fill="none" stroke="#fff3c4" stroke-width="1"/>`),
    mango: svg(`<path d="M10 28 C10 16 22 10 32 14 C42 18 40 34 30 39 C20 44 10 38 10 28 z" fill="#f4a43a" stroke="#c97716" stroke-width="1.8"/><path d="M14 22 C18 17 24 16 28 17" stroke="#ffd08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M31 14 q3 -6 9 -6 q-2 6 -9 6" fill="#6c9a46" stroke="#4f7d3f" stroke-width="1.2"/><path d="M30 14 l1 -4" stroke="#5e3b22" stroke-width="1.6"/>`),
    yogurt: svg(`<rect x="12" y="10" width="24" height="5" rx="1.5" fill="#f2b8c6" stroke="${ink}" stroke-width="1.5"/><path d="M13 15 h22 l-2 24 a4 4 0 0 1 -4 3.6 h-10 a4 4 0 0 1 -4 -3.6 z" fill="#fff" stroke="${ink}" stroke-width="1.8"/>
      <path d="M14 22 h20 l-.6 8 h-18.8 z" fill="#f7d3dd"/><text x="24" y="28.6" text-anchor="middle" font-size="5.6" font-weight="bold" fill="#b44d6a">YOGURT</text>`),
    cream: svg(`<path d="M16 16 h16 l2 22 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 z" fill="#fffaf0" stroke="${ink}" stroke-width="1.8"/><path d="M16 16 q-1 -5 4 -6 h8 q5 1 4 6" fill="#fffaf0" stroke="${ink}" stroke-width="1.8"/>
      <path d="M32 20 h3 a4 4 0 0 1 0 9 h-2" fill="none" stroke="${ink}" stroke-width="1.8"/><path d="M16 12 l-5 -2" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/><rect x="18" y="25" width="12" height="7" rx="1.5" fill="#e9dcc4"/>`),
    ice: svg(`<g transform="rotate(-10 18 28)"><rect x="8" y="20" width="18" height="17" rx="4" fill="#dff1f6" stroke="#7fb0d6" stroke-width="1.8"/><path d="M11 23 h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>
      <g transform="rotate(12 32 20)"><rect x="23" y="10" width="17" height="16" rx="4" fill="#eaf6fa" stroke="#7fb0d6" stroke-width="1.8"/><path d="M26 13 h7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>`),
    lemon_slice: svg(`<circle cx="24" cy="25" r="16" fill="#f7e35a" stroke="#e2b92b" stroke-width="3"/><circle cx="24" cy="25" r="11" fill="#fbef8e"/>
      ${[0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3; return `<line x1="24" y1="25" x2="${(24 + 11 * Math.cos(a)).toFixed(1)}" y2="${(25 + 11 * Math.sin(a)).toFixed(1)}" stroke="#fff6b8" stroke-width="1.6"/>`; }).join('')}`),
    whipped: svg(`<path d="M12 40 C10 32 14 30 18 30 C14 26 18 20 24 22 C22 16 30 12 30 6 C36 12 36 20 32 23 C38 22 40 30 34 32 C38 34 38 40 36 40 z" fill="#fffaf0" stroke="#d9c9ab" stroke-width="1.8"/>
      <path d="M17 34 q6 -3 13 0 M20 27 q4 -2 8 0" stroke="#e9dcc4" stroke-width="1.4" fill="none"/><ellipse cx="24" cy="41" rx="14" ry="2.5" fill="#e6d9c3"/>`),

    matcha: svg(`<path d="M8 26 h32 a16 14 0 0 1 -32 0 z" fill="#f4efe6" stroke="${ink}" stroke-width="1.8"/><ellipse cx="24" cy="26" rx="16" ry="3.2" fill="#6f9a3a"/>
      <path d="M17 24 q3 -3 6 0 q3 -3 6 0" stroke="#a9c96c" stroke-width="1.4" fill="none"/><path d="M30 6 l-3 14" stroke="#c8a36a" stroke-width="2.4" stroke-linecap="round"/><path d="M24 20 q3 -3 6 0" stroke="#c8a36a" stroke-width="1.4" fill="none"/>`),
    brown_sugar: jar('#5a3015', `<rect x="20" y="28" width="5" height="5" rx="1" fill="#a8743f" stroke="#6b3f1a" stroke-width=".8"/><rect x="24" y="30" width="5" height="5" rx="1" fill="#8a5a2c" stroke="#6b3f1a" stroke-width=".8"/>`),
    caramel_syrup: svg(`<path d="M24 4 v6 M24 4 h7" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><rect x="19" y="10" width="10" height="5" rx="1.5" fill="#d8c8a8" stroke="${ink}" stroke-width="1.4"/>
      <path d="M15 15 h18 v24 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#c98a3e" stroke="${ink}" stroke-width="1.8"/><rect x="17" y="24" width="14" height="10" rx="2" fill="#fffaf0"/>
      <rect x="20.5" y="26.5" width="7" height="5" rx="1.4" fill="#d9993f" stroke="#8a5a22" stroke-width=".8"/><path d="M22 27.5 l4 3" stroke="#f6d49a" stroke-width=".8"/>`),
    green_grape_syrup: jar('#b9d36a', `<circle cx="22" cy="29" r="1.9" fill="#a8cc52"/><circle cx="26" cy="29" r="1.9" fill="#a8cc52"/><circle cx="24" cy="32.2" r="1.9" fill="#98bf44"/><circle cx="21" cy="32.4" r="1.6" fill="#b5d566"/><circle cx="27" cy="32.4" r="1.6" fill="#b5d566"/><path d="M24 27 v-1.6" stroke="#6b5030" stroke-width="1"/>`),
    melon_syrup: jar('#5fc06a', `<path d="M19 33 a5 5 0 0 1 10 0 z" fill="#9fdc7a" stroke="#4e9a46" stroke-width="1.2"/><path d="M20.5 32 a3.5 3.5 0 0 1 7 0" fill="#f3f6d0"/><circle cx="23" cy="31" r=".5" fill="#4e9a46"/><circle cx="25" cy="31" r=".5" fill="#4e9a46"/>`),
    banana: svg(`<path d="M10 14 q2 22 26 24 q4 0 3 -3 q-20 -4 -22 -22 q-1 -3 -4 -2 z" fill="#f6d84a" stroke="#c9a520" stroke-width="1.8"/><path d="M14 16 q4 14 18 18" stroke="#fff1a6" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M10 14 l-2 -4" stroke="#6b4a1e" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="36" r="1.6" fill="#6b4a1e"/>`),
    watermelon: svg(`<path d="M6 16 h36 a18 20 0 0 1 -36 0 z" fill="#4f9a3f"/><path d="M9 16 h30 a15 17 0 0 1 -30 0 z" fill="#f4f6d8"/><path d="M11 16 h26 a13 15 0 0 1 -26 0 z" fill="#ef5a6a"/>
      ${[[18, 21], [24, 25], [30, 21], [21, 29], [27, 29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="1.9" fill="#2b1d16"/>`).join('')}`),
    kiwi: svg(`<circle cx="24" cy="25" r="16" fill="#8a6a3c" stroke="#5f4524" stroke-width="1.6"/><circle cx="24" cy="25" r="13.5" fill="#8cbf3f"/><circle cx="24" cy="25" r="5" fill="#e9f1c4"/>
      ${[...Array(12)].map((_, k) => { const a = k * Math.PI / 6; return `<ellipse cx="${(24 + 8 * Math.cos(a)).toFixed(1)}" cy="${(25 + 8 * Math.sin(a)).toFixed(1)}" rx=".9" ry="1.5" transform="rotate(${k * 30} ${(24 + 8 * Math.cos(a)).toFixed(1)} ${(25 + 8 * Math.sin(a)).toFixed(1)})" fill="#1f1a12"/>`; }).join('')}`),
    sweet_potato: svg(`<path d="M8 30 C6 20 18 12 30 14 C40 16 44 24 38 32 C32 40 12 40 8 30 z" fill="#8a4a5a" stroke="#5e2f3c" stroke-width="1.8"/>
      <ellipse cx="34" cy="24" rx="6" ry="7" transform="rotate(30 34 24)" fill="#f0c46a" stroke="#c99a3a" stroke-width="1.2"/><path d="M14 26 q6 -6 14 -6" stroke="#a96676" stroke-width="1.6" fill="none"/>`),
    tapioca: svg(`<path d="M8 24 h32 a16 14 0 0 1 -32 0 z" fill="#f4efe6" stroke="${ink}" stroke-width="1.8"/>
      ${[[16, 22], [22, 20], [28, 21], [33, 23], [19, 26], [25, 25], [31, 27], [22, 30], [28, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#2a1a12"/><circle cx="${x - 1}" cy="${y - 1.2}" r=".9" fill="#7a5a48"/>`).join('')}`),
    cookie: svg(`<ellipse cx="24" cy="31" rx="16" ry="5" fill="#2a1d18"/><rect x="8" y="24" width="32" height="7" fill="#f4efe6"/><ellipse cx="24" cy="24" rx="16" ry="5" fill="#3a2a22" stroke="#1d1410" stroke-width="1.2"/>
      <path d="M14 23 q2 2 4 0 M22 21 q2 2 4 0 M30 23 q2 2 4 0" stroke="#5a463c" stroke-width="1.2" fill="none"/><ellipse cx="24" cy="31" rx="16" ry="5" fill="none" stroke="#1d1410" stroke-width="1.2"/>`),
    icecream: svg(`<path d="M12 30 h24 l-3 12 h-18 z" fill="#e8d6b4" stroke="${ink}" stroke-width="1.6"/>
      <path d="M11 30 C8 26 12 20 16 21 C16 14 26 10 30 16 C36 14 40 22 37 26 C39 28 37 31 35 30 z" fill="#fbf3dc" stroke="#d9c9ab" stroke-width="1.8"/>
      <circle cx="20" cy="22" r="1" fill="#3a2a1a"/><circle cx="27" cy="19" r="1" fill="#3a2a1a"/><circle cx="31" cy="25" r="1" fill="#3a2a1a"/>`),

    // 조리 도구
    stir: svg(`<path d="M30 6 L22 30" stroke="#8d969b" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="20.5" cy="34.5" rx="5" ry="7.5" transform="rotate(20 20.5 34.5)" fill="#aeb6ba" stroke="#7a8388" stroke-width="1.4"/>
      <path d="M33 20 q6 4 2 9 M8 24 q-2 6 4 8" stroke="#b5d67f" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    shake: svg(`<path d="M19 4 h10 l1 5 h-12 z" fill="#aeb6ba" stroke="#6d7479" stroke-width="1.4"/><path d="M16 9 h16 l-1 8 h-14 z" fill="#c7cdd0" stroke="#6d7479" stroke-width="1.4"/>
      <path d="M15 17 h18 l-3 25 h-12 z" fill="#d9dee0" stroke="#6d7479" stroke-width="1.6"/><path d="M19 20 l-1.5 18" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <path d="M6 14 l4 2 M5 22 h5 M38 14 l-4 2 M43 22 h-5" stroke="#8a5a35" stroke-width="1.8" stroke-linecap="round"/>`),
    blend: svg(`<rect x="15" y="4" width="18" height="4" rx="1.5" fill="#5e6468"/><path d="M14 8 h20 l-2 22 h-16 z" fill="#e3f1f6" stroke="#6d7479" stroke-width="1.6"/>
      <path d="M17 18 h14 l-1 11 h-12 z" fill="#f4a43a" opacity=".8"/><path d="M20 26 l8 -3 M20 23 l8 3" stroke="#6d7479" stroke-width="1.6"/>
      <path d="M12 30 h24 l-2 12 h-20 z" fill="#8a5a35" stroke="${ink}" stroke-width="1.6"/><circle cx="24" cy="36" r="2.6" fill="#f2c94c" stroke="${ink}"/>`),
    whip: svg(`<rect x="21.5" y="28" width="5" height="16" rx="2.5" fill="#8a5a35" stroke="${ink}" stroke-width="1.2"/>
      <path d="M24 28 C12 24 12 6 24 4 C36 6 36 24 24 28" fill="none" stroke="#8d969b" stroke-width="2"/><path d="M24 28 C17 24 17 6 24 4 C31 6 31 24 24 28" fill="none" stroke="#8d969b" stroke-width="2"/><path d="M24 4 v24" stroke="#8d969b" stroke-width="2"/>`),
    steep: svg(`<path d="M8 22 h26 v6 a11 11 0 0 1 -11 11 h-4 a11 11 0 0 1 -11 -11 z" fill="#fff" stroke="${ink}" stroke-width="1.8"/><ellipse cx="21" cy="22" rx="13" ry="2.8" fill="#9a5a26"/>
      <path d="M28 4 l-6 18" stroke="#b8a487" stroke-width="1.3"/><rect x="25" y="2" width="9" height="7" rx="1.5" fill="#e9d6ad" stroke="#a98d62"/><path d="M17 22 q2 -4 6 -1" stroke="#c47a3a" stroke-width="1.6" fill="none"/><ellipse cx="21" cy="41" rx="16" ry="2.5" fill="#e6d9c3"/>`),
    muddle: svg(`<rect x="20" y="4" width="8" height="26" rx="4" fill="#b07a4c" stroke="${ink}" stroke-width="1.6"/><path d="M18 30 h12 l-1 8 h-10 z" fill="#8a5a35" stroke="${ink}" stroke-width="1.6"/>
      <path d="M22 8 v16" stroke="#d6a67a" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="42" r="3" fill="#d33c4c"/><circle cx="34" cy="41" r="2.4" fill="#d33c4c"/><circle cx="24" cy="43" r="2" fill="#8e1f2c"/>`),
    top: svg(`<path d="M12 26 h24 l-3 16 h-18 z" fill="#e3f1f6" stroke="#6d7479" stroke-width="1.6"/><path d="M12 26 q3 -8 12 -8 q9 0 12 8 z" fill="#fffaf0" stroke="#d9c9ab" stroke-width="1.6"/>
      <circle cx="24" cy="14" r="4.4" fill="#d33c4c"/><path d="M24 10 q2 -5 6 -6" stroke="#4f7d3f" stroke-width="1.6" fill="none"/><path d="M14 8 l2 3 M36 9 l-2 3 M10 16 h3" stroke="#f2c94c" stroke-width="1.8" stroke-linecap="round"/>`),
  };
  return { get: id => I[id] || svg('<circle cx="24" cy="24" r="12" fill="#d9c6a2"/>') };
})();
