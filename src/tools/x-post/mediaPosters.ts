/**
 * Built-in SVG poster images for the default Kuroko's Basketball sample.
 * They are stored as data URLs so the sample works offline and persists to
 * localStorage without shipping binary assets.
 */

function svgDataUrl(svg: string): string {
  const compact = svg.replace(/\n\s*/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

function fakeQr(x: number, y: number, size: number, seed: number): string {
  const cells = 17;
  const cell = size / cells;
  const rects: string[] = [];
  const finder = (cx: number, cy: number) => {
    rects.push(
      `<rect x="${(x + cx * cell).toFixed(1)}" y="${(y + cy * cell).toFixed(1)}" width="${(5 * cell).toFixed(1)}" height="${(5 * cell).toFixed(1)}" rx="${(cell * 0.6).toFixed(1)}" fill="#0f2233"/>`,
    );
    rects.push(
      `<rect x="${(x + (cx + 1) * cell).toFixed(1)}" y="${(y + (cy + 1) * cell).toFixed(1)}" width="${(3 * cell).toFixed(1)}" height="${(3 * cell).toFixed(1)}" rx="${(cell * 0.4).toFixed(1)}" fill="#ffffff"/>`,
    );
    rects.push(
      `<rect x="${(x + (cx + 2) * cell).toFixed(1)}" y="${(y + (cy + 2) * cell).toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" fill="#0f2233"/>`,
    );
  };
  finder(0, 0);
  finder(cells - 5, 0);
  finder(0, cells - 5);
  const inFinder = (i: number, j: number) =>
    (i < 5 && j < 5) || (i >= cells - 5 && j < 5) || (i < 5 && j >= cells - 5);
  for (let j = 0; j < cells; j += 1) {
    for (let i = 0; i < cells; i += 1) {
      if (inFinder(i, j)) continue;
      if ((i * 7 + j * 13 + seed * 5) % 11 < 5) {
        rects.push(
          `<rect x="${(x + i * cell).toFixed(1)}" y="${(y + j * cell).toFixed(1)}" width="${(cell * 0.92).toFixed(1)}" height="${(cell * 0.92).toFixed(1)}" rx="${(cell * 0.18).toFixed(1)}" fill="#0f2233"/>`,
        );
      }
    }
  }
  return `<g>${rects.join('')}</g>`;
}

/* ---------- Main post: cyan "KUROKO" video poster ---------- */

export const X_POSTER_MAIN = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#05e6fb"/>
      <stop offset="1" stop-color="#46f1ff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="1110" cy="70" r="150" fill="#ffffff" opacity="0.16"/>
  <circle cx="110" cy="640" r="190" fill="#0a9ef5" opacity="0.2"/>
  <circle cx="520" cy="120" r="70" fill="#ffffff" opacity="0.14"/>
  <text x="46" y="508" font-family="Arial Black, Arial, sans-serif" font-size="232" font-weight="900" font-style="italic" fill="#ffffff" stroke="#04386b" stroke-width="10" paint-order="stroke" letter-spacing="-6">KUROKO</text>
  <g transform="rotate(11 800 330)">
    <rect x="646" y="64" width="306" height="520" rx="44" fill="#ffffff"/>
    <rect x="668" y="86" width="262" height="476" rx="30" fill="#eefbff"/>
    <rect x="738" y="104" width="122" height="20" rx="10" fill="#15243c"/>
    <circle cx="799" cy="292" r="90" fill="#ff9d2e" stroke="#15243c" stroke-width="9"/>
    <path d="M709 292h180M799 202v180M743 236c44 38 44 78 0 112M855 236c-44 38-44 78 0 112" fill="none" stroke="#15243c" stroke-width="9"/>
    <text x="799" y="478" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="46" font-weight="900" font-style="italic" fill="#0f2f5c">SEIRIN #11</text>
  </g>
  <g transform="rotate(-12 965 552)">
    <rect x="888" y="474" width="154" height="156" rx="32" fill="#0e76d0" stroke="#ffffff" stroke-width="8"/>
    <text x="965" y="584" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="92" font-weight="900" font-style="italic" fill="#ffffff">11</text>
  </g>
  <path d="M150 70l14 36 36 14-36 14-14 36-14-36-36-14 36-14z" fill="#ffe23d"/>
  <path d="M1010 612l11 28 28 11-28 11-11 28-11-28-28-11 28-11z" fill="#ffe23d"/>
  <path d="M360 612l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="#ffe23d" opacity="0.9"/>
</svg>
`);

/* ---------- Reply 1: light "The Phantom Sixth Man" poster ---------- */

export const X_POSTER_PHANTOM = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7eeaff"/>
      <stop offset="0.55" stop-color="#c9f8ff"/>
      <stop offset="1" stop-color="#f2feff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="80" cy="86" r="46" fill="#ffffff" opacity="0.55"/>
  <circle cx="1140" cy="560" r="96" fill="#ffffff" opacity="0.45"/>
  <circle cx="600" cy="44" r="20" fill="#ff9d2e" stroke="#142440" stroke-width="4"/>
  <path d="M578 44h44M600 22v44" stroke="#142440" stroke-width="3"/>
  <text x="632" y="56" font-family="Arial, sans-serif" font-weight="800" font-size="34" fill="#142440">KUROKO</text>
  <text x="600" y="192" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="62" font-weight="900" fill="#12285a">The Phantom Sixth Man</text>
  <text x="432" y="292" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="56" font-weight="900" fill="#ffffff" stroke="#5540d8" stroke-width="14" paint-order="stroke">One Pass</text>
  <rect x="596" y="246" width="316" height="64" rx="14" fill="#6b4df6"/>
  <text x="754" y="290" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="29" font-weight="900" fill="#ffffff">ZERO PRESENCE</text>
  <g transform="rotate(-5 600 470)">
    <rect x="418" y="336" width="364" height="292" rx="38" fill="#ffffff" stroke="#bfeaf7" stroke-width="6"/>
    <rect x="444" y="362" width="150" height="86" rx="18" fill="#d9f7ff"/>
    <rect x="608" y="362" width="150" height="86" rx="18" fill="#e5e1ff"/>
    <rect x="444" y="462" width="150" height="86" rx="18" fill="#fff0d9"/>
    <rect x="608" y="462" width="150" height="86" rx="18" fill="#dcf8ec"/>
    <circle cx="519" cy="405" r="26" fill="#ff9d2e" stroke="#142440" stroke-width="4"/>
    <path d="M497 405h44M519 383v44" stroke="#142440" stroke-width="3"/>
    <text x="683" y="414" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="34" font-weight="900" fill="#5540d8">#11</text>
    <text x="519" y="514" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="26" font-weight="900" fill="#c17a0c">ZONE</text>
    <text x="683" y="514" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="26" font-weight="900" fill="#0c8e58">WIN</text>
  </g>
  <rect x="336" y="588" width="528" height="58" rx="29" fill="#6b4df6"/>
  <text x="600" y="626" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#ffffff">seirin-high.jp/starting-five</text>
  <g transform="rotate(14 150 420)">
    <rect x="102" y="372" width="96" height="96" rx="22" fill="#17a7d8"/>
    <text x="150" y="436" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="46" font-weight="900" fill="#ffffff">11</text>
  </g>
  <g transform="rotate(-12 1050 420)">
    <rect x="1000" y="372" width="96" height="96" rx="22" fill="#17c488"/>
    <text x="1048" y="432" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="24" font-weight="900" fill="#ffffff">PASS</text>
  </g>
  <path d="M1058 204l10 26 26 10-26 10-10 26-10-26-26-10 26-10z" fill="#ffffff"/>
  <path d="M164 276l9 22 22 9-22 9-9 22-9-22-22-9 22-9z" fill="#ffffff"/>
</svg>
`);

/* ---------- Reply 2 media A (square): "Watch the Winter Cup" ---------- */

export const X_POSTER_WATCH = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9beeff"/>
      <stop offset="1" stop-color="#f0feff"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#48b6ff"/>
      <stop offset="1" stop-color="#1f6be0"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="742" cy="96" r="86" fill="#ffffff" opacity="0.5"/>
  <circle cx="60" cy="740" r="120" fill="#ffe23d" opacity="0.55"/>
  <circle cx="98" cy="70" r="18" fill="#ff9d2e" stroke="#132440" stroke-width="4"/>
  <text x="124" y="80" font-family="Arial, sans-serif" font-weight="800" font-size="28" fill="#132440">KUROKO</text>
  <rect x="64" y="118" width="112" height="32" rx="16" fill="#6b4df6"/>
  <text x="120" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="17" fill="#ffffff">WINTER CUP</text>
  <text x="64" y="236" font-family="Arial Black, Arial, sans-serif" font-size="58" font-weight="900" fill="#10265a">Watch the</text>
  <text x="64" y="304" font-family="Arial Black, Arial, sans-serif" font-size="58" font-weight="900" fill="#10265a">Winter Cup</text>
  <text x="66" y="344" font-family="Arial, sans-serif" font-size="21" fill="#34557a">Seirin vs Kaijo · Tip-off 19:00</text>
  ${fakeQr(64, 390, 210, 2)}
  <text x="64" y="640" font-family="Arial, sans-serif" font-weight="700" font-size="22" fill="#10265a">Scan to watch</text>
  <g transform="rotate(4 600 480)">
    <rect x="474" y="150" width="252" height="530" rx="42" fill="#0f2233"/>
    <rect x="490" y="166" width="220" height="498" rx="32" fill="#f7fdff"/>
    <rect x="562" y="180" width="76" height="16" rx="8" fill="#0f2233"/>
    <rect x="510" y="222" width="180" height="154" rx="18" fill="url(#screen)"/>
    <path d="M584 276l44 24-44 24z" fill="#ffffff"/>
    <rect x="510" y="400" width="180" height="22" rx="11" fill="#d6ecf6"/>
    <rect x="510" y="436" width="130" height="16" rx="8" fill="#e3f3fa"/>
    <rect x="510" y="466" width="180" height="58" rx="14" fill="#e8e3ff"/>
    <rect x="526" y="482" width="96" height="12" rx="6" fill="#6b4df6"/>
    <rect x="526" y="502" width="140" height="8" rx="4" fill="#b7a8f5"/>
    <rect x="510" y="548" width="180" height="64" rx="16" fill="#dff8ec"/>
    <circle cx="544" cy="580" r="20" fill="#ff9d2e" stroke="#132440" stroke-width="4"/>
    <rect x="578" y="566" width="88" height="12" rx="6" fill="#0c8e58"/>
    <rect x="578" y="588" width="56" height="9" rx="4" fill="#8ed9b9"/>
  </g>
  <path d="M420 652l10 26 26 10-26 10-10 26-10-26-26-10 26-10z" fill="#ffffff"/>
</svg>
`);

/* ---------- Reply 2 media B (square): "Open the Seirin app" ---------- */

export const X_POSTER_WINTER = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8fe9ff"/>
      <stop offset="1" stop-color="#fff3df"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffb347"/>
      <stop offset="1" stop-color="#ff7a2f"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="730" cy="120" r="92" fill="#ffffff" opacity="0.45"/>
  <circle cx="70" cy="720" r="130" fill="#6b4df6" opacity="0.16"/>
  <circle cx="98" cy="70" r="18" fill="#ff9d2e" stroke="#132440" stroke-width="4"/>
  <text x="124" y="80" font-family="Arial, sans-serif" font-weight="800" font-size="28" fill="#132440">KUROKO</text>
  <rect x="64" y="118" width="92" height="32" rx="16" fill="#0f7fe0"/>
  <text x="110" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="17" fill="#ffffff">SEIRIN</text>
  <text x="64" y="236" font-family="Arial Black, Arial, sans-serif" font-size="56" font-weight="900" fill="#10265a">Open the</text>
  <text x="64" y="302" font-family="Arial Black, Arial, sans-serif" font-size="56" font-weight="900" fill="#10265a">Seirin link</text>
  <text x="66" y="342" font-family="Arial, sans-serif" font-size="21" fill="#5a4a33">Game 4 · Seirin vs Too</text>
  ${fakeQr(64, 390, 210, 7)}
  <text x="64" y="640" font-family="Arial, sans-serif" font-weight="700" font-size="22" fill="#10265a">Scan to join</text>
  <g transform="rotate(-4 600 480)">
    <rect x="474" y="150" width="252" height="530" rx="42" fill="#0f2233"/>
    <rect x="490" y="166" width="220" height="498" rx="32" fill="#fffdf8"/>
    <rect x="562" y="180" width="76" height="16" rx="8" fill="#0f2233"/>
    <rect x="510" y="222" width="180" height="154" rx="18" fill="url(#screen)"/>
    <circle cx="600" cy="290" r="44" fill="#ffffff" opacity="0.9"/>
    <path d="M578 290h44M600 268v44M586 274c12 10 12 22 0 32M614 274c-12 10-12 22 0 32" fill="none" stroke="#15243c" stroke-width="4"/>
    <rect x="510" y="400" width="180" height="22" rx="11" fill="#f1e4d2"/>
    <rect x="510" y="436" width="130" height="16" rx="8" fill="#f6ecdc"/>
    <rect x="510" y="466" width="180" height="58" rx="14" fill="#e8e3ff"/>
    <rect x="526" y="482" width="96" height="12" rx="6" fill="#6b4df6"/>
    <rect x="526" y="502" width="140" height="8" rx="4" fill="#b7a8f5"/>
    <rect x="510" y="548" width="180" height="64" rx="16" fill="#dff8ec"/>
    <circle cx="544" cy="580" r="20" fill="#ff9d2e" stroke="#132440" stroke-width="4"/>
    <rect x="578" y="566" width="88" height="12" rx="6" fill="#0c8e58"/>
    <rect x="578" y="588" width="56" height="9" rx="4" fill="#8ed9b9"/>
  </g>
  <path d="M420 652l10 26 26 10-26 10-10 26-10-26-26-10 26-10z" fill="#ffffff"/>
</svg>
`);

/* ---------- Ad reply: satellite court -> 3D tactics board ---------- */

export const X_POSTER_TACTICS = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="map" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#233b31"/>
      <stop offset="1" stop-color="#3f5a3c"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c39a68"/>
      <stop offset="1" stop-color="#8d6a43"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#map)"/>
  <g stroke="#9fb7a8" stroke-width="5" opacity="0.55" fill="none">
    <path d="M0 70h1200M0 150h1200M0 230h1200M0 310h1200"/>
    <path d="M110 0v350M270 0v350M430 0v350M610 0v350M790 0v350M970 0v350M1130 0v350"/>
    <path d="M0 110l260-40 300 30 240-60 400 50"/>
    <path d="M260 350c80-80 240-110 380-70s260 60 380-10" stroke="#5f8fb0" stroke-width="26"/>
  </g>
  <g fill="#d6c6a8" opacity="0.8">
    <rect x="140" y="88" width="70" height="42" rx="6"/>
    <rect x="500" y="170" width="90" height="40" rx="6"/>
    <rect x="850" y="92" width="76" height="48" rx="6"/>
    <rect x="1020" y="250" width="84" height="46" rx="6"/>
    <rect x="330" y="250" width="64" height="38" rx="6"/>
  </g>
  <rect x="36" y="30" width="266" height="52" rx="26" fill="#101a17" opacity="0.9"/>
  <text x="169" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="24" letter-spacing="2" fill="#ffffff">COURT VIEW</text>
  <rect x="0" y="356" width="1200" height="319" fill="url(#wood)"/>
  <g opacity="0.35" stroke="#6e4f30" stroke-width="3">
    <path d="M0 400h1200M0 450h1200M0 500h1200M0 560h1200M0 620h1200"/>
  </g>
  <polygon points="250,665 480,420 760,420 1010,665" fill="#dfe8d2" stroke="#78956a" stroke-width="8"/>
  <polygon points="345,605 486,468 754,468 895,605" fill="#b9d49c" stroke="#ffffff" stroke-width="6"/>
  <path d="M600 468v137M470 515h260M500 520c60 30 140 30 200 0" stroke="#ffffff" stroke-width="5" fill="none"/>
  <g fill="#e9edf2" stroke="#7b8794" stroke-width="3">
    <rect x="380" y="560" width="42" height="26" rx="4"/>
    <rect x="455" y="540" width="36" height="22" rx="4"/>
    <rect x="640" y="548" width="44" height="24" rx="4"/>
    <rect x="720" y="572" width="38" height="22" rx="4"/>
    <rect x="565" y="506" width="32" height="20" rx="4"/>
  </g>
  <circle cx="600" cy="358" r="34" fill="#ffffff"/>
  <path d="M600 338v34m0 0-12-12m12 12 12-12" stroke="#15243c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="36" y="402" width="230" height="52" rx="26" fill="#ffffff"/>
  <text x="151" y="437" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="24" letter-spacing="2" fill="#15243c">YOUR TACTICS</text>
  <text x="60" y="626" font-family="Arial Black, Arial, sans-serif" font-size="42" font-weight="900" fill="#ffffff">Every court, mapped.</text>
  <text x="1124" y="626" text-anchor="end" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="38" fill="#ffffff">TactiBoard</text>
</svg>
`);
