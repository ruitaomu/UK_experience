/* Hand-drawn SVG illustrations — no external images, works offline. */
(function () {
  const UKX = window.UKX;
  let uid = 0;
  const PAL = {
    dusk: ['#1c2c4f', '#8a5a6b', '#f0b98a', '#f6dcae'],
    dawn: ['#34527a', '#c98b7a', '#f5d6a8', '#fdf0d2'],
    night: ['#0c1630', '#1c2f57', '#3b4d7c', '#f3e3b3'],
    mist: ['#5d7a84', '#a9bcb8', '#e3e0cf', '#fff6dd'],
    garden: ['#2b5a4b', '#7fa08a', '#e6e2bf', '#fff3c9'],
    rose: ['#5b2733', '#b4535a', '#f0b9a0', '#fbe3c4']
  };
  const INK = '#101a30';
  const g = (x, s, body) => `<g transform="translate(${x},0)${s ? ` scale(${s})` : ''}">${body}</g>`;

  const P = {
    bigben: (a) => `<rect x="-13" y="80" width="26" height="130"/><rect x="-16" y="72" width="32" height="36"/><polygon points="-16,72 0,26 16,72"/><rect x="-1" y="14" width="2" height="16"/>
      <circle cx="0" cy="90" r="10" fill="${a}"/><path d="M0 90V83M0 90h5" stroke="${INK}" stroke-width="1.6" fill="none"/>
      <rect x="13" y="158" width="150" height="52"/><path d="M30 158v-22l5-8 5 8v22M70 158v-16l4-7 4 7v16M110 158v-16l4-7 4 7v16M148 158v-30l6-10 6 10v30"/>
      <g fill="${a}" opacity=".55">${[24, 44, 64, 84, 104, 124].map((x) => `<rect x="${x}" y="172" width="5" height="12" rx="2.5"/>`).join('')}</g>`,
    bridge: (a) => `<rect x="-190" y="178" width="380" height="9"/>
      <path d="M-74 112Q-128 172-190 177M74 112Q128 172 190 177" stroke="${INK}" stroke-width="3.5" fill="none"/>
      ${[-60, 60].map((x) => `<rect x="${x - 15}" y="96" width="30" height="120"/><polygon points="${x - 15},96 ${x},60 ${x + 15},96"/><rect x="${x - 18}" y="84" width="5" height="16"/><rect x="${x + 13}" y="84" width="5" height="16"/><rect x="${x - 1}" y="50" width="2" height="12"/><rect x="${x - 22}" y="196" width="44" height="24"/><rect x="${x - 5}" y="120" width="10" height="16" rx="5" fill="${a}" opacity=".7"/><rect x="${x - 5}" y="148" width="10" height="16" rx="5" fill="${a}" opacity=".5"/>`).join('')}
      <rect x="-46" y="108" width="92" height="8"/><rect x="-46" y="120" width="92" height="3"/>`,
    eye: (a) => `<g stroke="${INK}" fill="none"><circle cx="0" cy="128" r="66" stroke-width="4"/><circle cx="0" cy="128" r="58" stroke-width="1"/>
      ${Array.from({ length: 16 }, (_, i) => { const t = (i * Math.PI) / 8; return `<path d="M0 128L${(66 * Math.cos(t)).toFixed(1)} ${(128 + 66 * Math.sin(t)).toFixed(1)}" stroke-width=".8"/>`; }).join('')}
      <path d="M0 128L-34 212M0 128L30 212" stroke-width="4"/></g><circle cx="0" cy="128" r="6"/>
      ${Array.from({ length: 16 }, (_, i) => { const t = (i * Math.PI) / 8 + 0.2; return `<ellipse cx="${(71 * Math.cos(t)).toFixed(1)}" cy="${(128 + 71 * Math.sin(t)).toFixed(1)}" rx="4.5" ry="3.2" fill="${i % 4 === 0 ? a : INK}"/>`; }).join('')}`,
    dome: (a) => `<rect x="-70" y="168" width="140" height="44"/><rect x="-36" y="138" width="72" height="32"/><path d="M-32 138a32 38 0 0164 0z"/><rect x="-5" y="88" width="10" height="16"/><circle cx="0" cy="84" r="4" fill="${a}"/><path d="M0 80V68M-4 73h8" stroke="${INK}" stroke-width="1.6"/>
      ${[-66, 50].map((x) => `<rect x="${x}" y="128" width="16" height="44"/><polygon points="${x},128 ${x + 8},110 ${x + 16},128"/>`).join('')}
      <g fill="${a}" opacity=".5">${[-28, -18, -8, 2, 12, 22].map((x) => `<rect x="${x}" y="144" width="4" height="20"/>`).join('')}</g>
      <polygon points="-40,168 0,152 40,168"/>`,
    column: (a) => `<rect x="-4" y="72" width="8" height="120"/><rect x="-10" y="66" width="20" height="7"/><rect x="-3" y="46" width="6" height="20"/><circle cx="0" cy="42" r="3.6"/><path d="M3 50l7-3" stroke="${INK}" stroke-width="1.6"/>
      <rect x="-20" y="188" width="40" height="24"/><rect x="-28" y="204" width="56" height="8"/>
      ${[-52, 52].map((x) => `<path d="M${x - 16} 210q2-12 14-12q8-6 14 0q4 4 2 12z"/>`).join('')}
      <g transform="translate(118,0)"><rect x="-70" y="176" width="140" height="36"/><polygon points="-38,160 0,144 38,160"/><rect x="-38" y="160" width="76" height="16"/><path d="M-10 144a10 12 0 0120 0z"/><g fill="${a}" opacity=".5">${[-32, -22, -12, -2, 8, 18, 28].map((x) => `<rect x="${x}" y="162" width="3" height="14"/>`).join('')}</g></g>`,
    portico: (a) => `<rect x="-130" y="170" width="260" height="42"/><rect x="-78" y="204" width="156" height="8"/><polygon points="-74,150 0,118 74,150"/><rect x="-74" y="150" width="148" height="10"/>
      <rect x="-70" y="160" width="140" height="46" fill="${a}" opacity=".45"/>${[-68, -50, -32, -14, 4, 22, 40, 58].map((x) => `<rect x="${x}" y="160" width="9" height="46"/>`).join('')}
      <g fill="${a}" opacity=".45">${[-120, -106, -92, 86, 100, 114].map((x) => `<rect x="${x}" y="180" width="6" height="18"/>`).join('')}</g>`,
    palace: (a) => `<rect x="-150" y="156" width="300" height="56"/><rect x="-36" y="142" width="72" height="70"/><polygon points="-40,142 0,122 40,142"/><rect x="-150" y="150" width="34" height="62"/><rect x="116" y="150" width="34" height="62"/>
      <path d="M0 122V92" stroke="${INK}" stroke-width="2"/><path d="M1 93h22l-5 6 5 6H1z" fill="#b3262e"/>
      <g fill="${a}" opacity=".55">${Array.from({ length: 13 }, (_, i) => `<rect x="${-138 + i * 22.5}" y="166" width="6" height="12"/><rect x="${-138 + i * 22.5}" y="188" width="6" height="12"/>`).join('')}</g>
      <path d="M-170 212v-20M-150 212v-20M150 212v-20M170 212v-20M-176 192h36M140 192h36" stroke="${INK}" stroke-width="2"/>`,
    observatory: (a) => `<path d="M-220 214q110-80 220-66t220 66z" fill="#274d3f"/><rect x="-46" y="118" width="92" height="40"/><rect x="-60" y="134" width="120" height="26"/>
      <path d="M-18 118a18 22 0 0136 0z"/><rect x="28" y="96" width="10" height="24"/><path d="M33 96V66" stroke="${INK}" stroke-width="2"/><circle cx="33" cy="74" r="7" fill="#b3262e"/>
      <g fill="${a}" opacity=".55">${[-50, -34, 20, 42].map((x) => `<rect x="${x}" y="140" width="6" height="12"/>`).join('')}</g>
      <path d="M-200 214L200 214" stroke="${a}" stroke-width="1.5" stroke-dasharray="2 6" opacity=".8"/>`,
    market: (a) => `<path d="M-150 150q50-56 100 0q50-56 100 0q50-56 100 0v62h-300z"/><path d="M-150 150h300" stroke="${a}" stroke-width="2" opacity=".6"/>
      ${[-125, -75, -25, 25, 75, 125].map((x) => `<rect x="${x - 1.5}" y="150" width="3" height="62" fill="${a}" opacity=".4"/>`).join('')}
      ${[-100, 0, 100].map((x, i) => `<g transform="translate(${x},0)"><path d="M-34 176h68l6 14h-80z" fill="${i % 2 ? '#1d4a3c' : '#b3262e'}"/><path d="M-22 176l-4 14M-8 176l-2 14M8 176l2 14M22 176l4 14" stroke="${a}" stroke-width="3" opacity=".8"/><rect x="-30" y="190" width="60" height="22" fill="${a}" opacity=".35"/></g>`).join('')}`,
    glasshouse: (a) => `<g fill="${a}" fill-opacity=".28" stroke="${INK}" stroke-width="2.5"><path d="M-150 212v-30q0-22 50-22v52zM150 212v-30q0-22-50-22v52z"/><path d="M-100 212v-52q0-58 100-58t100 58v52z"/><path d="M-40 104q0-34 40-34t40 34"/></g>
      <g stroke="${INK}" stroke-width="1.2" fill="none">${[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((x) => `<path d="M${x} 212V${Math.round(112 + Math.abs(x) * 0.55)}"/>`).join('')}<path d="M-100 160h200M-150 186h300"/></g>
      <path d="M-200 212c20-30 30-30 44-8M200 212c-20-30-30-30-44-8" fill="#274d3f"/>`,
    shard: () => `<polygon points="-14,212 0,60 6,212"/><polygon points="2,212 8,84 18,212" opacity=".8"/>`,
    bus: () => `<g><rect x="-34" y="170" width="68" height="36" rx="5" fill="#b3262e"/><rect x="-30" y="174" width="60" height="9" rx="2" fill="#f6ead0"/><rect x="-30" y="188" width="46" height="8" rx="2" fill="#f6ead0"/><rect x="20" y="188" width="10" height="16" rx="1" fill="#f6ead0"/><circle cx="-18" cy="207" r="5.5" fill="${INK}"/><circle cx="16" cy="207" r="5.5" fill="${INK}"/><path d="M-30 185.5h60" stroke="#8d1c23" stroke-width="1"/></g>`,
    phonebox: () => `<g><rect x="-10" y="168" width="20" height="42" fill="#b3262e"/><path d="M-11 168q11-9 22 0z" fill="#b3262e"/><rect x="-7" y="174" width="14" height="28" fill="#f6ead0" opacity=".85"/><path d="M-7 181h14M-7 188h14M-7 195h14M-2.3 174v28M2.3 174v28" stroke="#b3262e" stroke-width="1"/></g>`,
    lantern: () => `<g>${[[-150, 40], [-90, 62], [90, 58], [150, 36]].map(([x, y]) => `<path d="M${x} 0V${y}" stroke="#e7c98f" stroke-width="1"/><ellipse cx="${x}" cy="${y + 13}" rx="10" ry="13" fill="#c7333b"/><rect x="${x - 5}" y="${y - 1}" width="10" height="3" fill="#e7c98f"/><rect x="${x - 5}" y="${y + 25}" width="10" height="3" fill="#e7c98f"/><path d="M${x} ${y + 28}v10" stroke="#e7c98f" stroke-width="1.5"/>`).join('')}</g>`
  };

  const farline = (c) => {
    const hs = [34, 52, 28, 66, 40, 58, 30, 46, 72, 36, 50, 26, 60, 42, 32, 54, 38, 64, 30, 48];
    return `<g fill="${c}" opacity=".32">${hs.map((hh, i) => `<rect x="${i * 21 - 6}" y="${212 - hh}" width="${15 + (i % 3) * 4}" height="${hh}"/>`).join('')}</g>`;
  };

  /* scene(kind, palette, extras) → full-bleed landscape illustration */
  UKX.art = (kind, pal, extras) => {
    const p = PAL[pal] || PAL.dusk, id = 'g' + ++uid, ex = extras || [];
    const main = P[kind] ? g(kind === 'bigben' ? 120 : kind === 'column' ? 150 : 200, 0, `<g fill="${INK}">${P[kind](p[3])}</g>`) : '';
    return `<svg class="artsvg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset=".86" stop-color="${p[2]}"/></linearGradient></defs>
      <rect width="400" height="260" fill="url(#${id})"/>
      <circle cx="${kind === 'bigben' ? 300 : 78}" cy="${pal === 'night' ? 56 : 150}" r="${pal === 'night' ? 16 : 30}" fill="${p[3]}" opacity="${pal === 'night' ? 0.95 : 0.75}"/>
      ${pal === 'night' ? Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 37) % 110 + 6}" r="${i % 3 ? 0.8 : 1.3}" fill="#fff" opacity=".7"/>`).join('') : `<g fill="#fff" opacity=".22"><ellipse cx="300" cy="52" rx="46" ry="8"/><ellipse cx="330" cy="62" rx="30" ry="6"/><ellipse cx="96" cy="78" rx="38" ry="6"/></g>`}
      ${kind === 'observatory' || kind === 'glasshouse' ? '' : farline(p[0])}
      ${ex.includes('shard') ? g(352, 0, `<g fill="${INK}" opacity=".75">${P.shard()}</g>`) : ''}
      ${main}
      <rect y="212" width="400" height="48" fill="${INK}"/>
      <g stroke="${p[2]}" stroke-width="1.4" opacity=".35" stroke-linecap="round"><path d="M30 226h60M130 234h90M260 224h50M300 242h70M60 246h40"/></g>
      ${ex.includes('bus') ? g(330, 0, P.bus()) : ''}${ex.includes('phonebox') ? g(40, 0, P.phonebox()) : ''}${ex.includes('lantern') ? g(200, 0, P.lantern()) : ''}
    </svg>`;
  };

  /* product illustrations on paper backgrounds */
  const PR = {
    tea: `<rect x="62" y="48" width="76" height="110" rx="8" fill="#1d4a3c"/><rect x="58" y="40" width="84" height="16" rx="5" fill="#a98a55"/><ellipse cx="100" cy="104" rx="28" ry="34" fill="#f6ead0"/><path d="M100 84v40M86 104h28" stroke="#b3262e" stroke-width="5"/><path d="M82 92l36 24M118 92l-36 24" stroke="#13233f" stroke-width="2.5"/>`,
    tote: `<path d="M74 70q0-38 26-38t26 38" fill="none" stroke="#13233f" stroke-width="6"/><path d="M52 70h96l-6 96H58z" fill="#f6ead0" stroke="#13233f" stroke-width="3"/><circle cx="100" cy="116" r="22" fill="none" stroke="#b3262e" stroke-width="8"/><rect x="68" y="110" width="64" height="12" fill="#13233f"/>`,
    pin: `<circle cx="100" cy="100" r="54" fill="#a98a55"/><circle cx="100" cy="100" r="48" fill="#13233f"/><circle cx="100" cy="100" r="40" fill="none" stroke="#e7c98f" stroke-width="1.5" stroke-dasharray="2 4"/><rect x="96" y="84" width="8" height="44" fill="#e7c98f"/><rect x="90" y="80" width="20" height="5" fill="#e7c98f"/><rect x="98" y="66" width="4" height="14" fill="#e7c98f"/><circle cx="100" cy="63" r="3" fill="#e7c98f"/><rect x="84" y="126" width="32" height="6" fill="#e7c98f"/>`,
    mug: `<path d="M138 82h14q16 0 16 22t-16 22h-14" fill="none" stroke="#b3262e" stroke-width="9"/><rect x="56" y="62" width="84" height="94" rx="8" fill="#b3262e"/><rect x="56" y="62" width="84" height="12" rx="6" fill="#8d1c23"/><path d="M82 96h32l-16 30zM86 132h24" fill="#f6ead0" stroke="#f6ead0" stroke-width="4" stroke-linejoin="round"/><path d="M84 46q-6-8 0-16M100 46q-6-8 0-16M116 46q-6-8 0-16" stroke="#a98a55" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    brolly: `<path d="M30 104q4-64 70-64t70 64q-12-12-23 0q-12-12-23.5 0q-12-12-23.5 0q-12-12-23.5 0q-12-12-23 0z" fill="#13233f"/><path d="M53.5 104q10-50 46.5-64q36 14 46.5 64M100 40v64" stroke="#a98a55" stroke-width="1.5" fill="none"/><path d="M100 104v50q0 14-12 14t-12-12" fill="none" stroke="#7a4b2a" stroke-width="5" stroke-linecap="round"/><rect x="98" y="30" width="4" height="12" fill="#a98a55"/>`,
    print: `<rect x="48" y="30" width="104" height="140" fill="#fffdf7" stroke="#7a4b2a" stroke-width="7"/><rect x="62" y="44" width="76" height="84" fill="#34527a"/><circle cx="82" cy="72" r="10" fill="#f5d6a8"/><path d="M62 128v-18h10v-14h8v14h12v-40l5-8 5 8v40h10v-22h12v22h14v18z" fill="#101a30"/><rect x="70" y="140" width="60" height="4" fill="#13233f"/><rect x="82" y="150" width="36" height="3" fill="#a98a55"/>`
  };
  UKX.partArt = (kind, bg) => `<svg class="artsvg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="200" fill="${bg || '#ece3d0'}"/><g opacity=".5" stroke="#fff" stroke-width="1">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 30 - 200} 0l200 200"/>`).join('')}</g><ellipse cx="100" cy="174" rx="56" ry="7" fill="#13233f" opacity=".12"/>${PR[kind] || ''}</svg>`;

  /* crest */
  UKX.crest = (c) => `<svg class="crest" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="${c || 'currentColor'}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M24 4l16 5v13c0 11-7 18-16 22C15 40 8 33 8 22V9z"/><path d="M15 21l-2-7 5 4 6-7 6 7 5-4-2 7zM15 24h18"/><path d="M19 29h10M21 33h6" opacity=".8"/></g></svg>`;

  /* stylised London map */
  UKX.mapSvg = (pins, activeId) => `<svg class="mapsvg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="London map">
    <rect width="400" height="520" fill="#f1eadb"/>
    <g stroke="#e2d8c2" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M-10 120L410 150M-10 200L410 176M40 -10L70 530M150 -10L130 230M235 -10L250 230M330 -10L320 250M-10 380L410 400M-10 460L410 440M190 300L210 530M290 310L280 530M90 300L100 530M-10 60L410 40"/></g>
    <g stroke="#ebe2cf" stroke-width="2" fill="none"><path d="M-10 90L410 100M-10 160L410 210M100 -10L110 230M200 -10L190 230M290 -10L290 230M370 -10L375 260M-10 330L140 340M240 350L410 350M-10 420L410 480M150 310L140 530M250 300L245 530M340 320L345 530"/></g>
    <g fill="#cfdcc0"><rect x="34" y="158" width="72" height="44" rx="10"/><circle cx="132" cy="62" r="30"/><path d="M112 214l44-8 6 18-46 12z"/><rect x="312" y="322" width="70" height="56" rx="12"/><rect x="18" y="400" width="60" height="50" rx="14"/></g>
    <path d="M-10 250C60 235 90 300 150 290S215 215 262 240S330 330 410 280" fill="none" stroke="#b9cdd6" stroke-width="24" stroke-linecap="round"/>
    <path d="M-10 250C60 235 90 300 150 290S215 215 262 240S330 330 410 280" fill="none" stroke="#d3e1e6" stroke-width="12" stroke-linecap="round"/>
    <g font-family="Georgia,serif" font-style="italic" font-size="9" fill="#6f8f6a"><text x="46" y="184">Hyde Park</text><text x="106" y="64">Regent’s Park</text><text x="318" y="368">Greenwich</text></g>
    <text font-family="Georgia,serif" font-style="italic" font-size="10" fill="#7d98a3" letter-spacing="3" transform="translate(60 262) rotate(8)">RIVER THAMES</text>
    <g font-family="Georgia,serif" font-size="8.5" fill="#a39a85" letter-spacing="2"><text x="150" y="160">BLOOMSBURY</text><text x="286" y="150">THE CITY</text><text x="216" y="318">SOUTHWARK</text><text x="24" y="130">MARYLEBONE</text></g>
    <g transform="translate(356 60)" stroke="#a98a55" fill="none"><circle r="20"/><path d="M0-26L5 0 0 26-5 0zM-26 0L0-5 26 0 0 5z" fill="#a98a55" fill-opacity=".35"/><text y="-30" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#a98a55" stroke="none">N</text></g>
    ${pins.map((p) => `<g class="mpin ${p.id === activeId ? 'on' : ''}" data-act="mapPin" data-arg="${p.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${UKX.esc(p.label)}"><circle r="20" fill="transparent"/><path d="M0 0c-9-11-13-17-13-23a13 13 0 0126 0c0 6-4 12-13 23z" fill="${p.color || '#13233f'}" stroke="#fffdf7" stroke-width="2"/><circle cy="-23" r="5" fill="#fffdf7"/></g>`).join('')}
  </svg>`;
})();
