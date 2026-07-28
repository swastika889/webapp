const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'public', 'posters');

const LANG_STYLE = {
  English: { bgFrom: '#0d1128', bgTo: '#182247', badge: '#7396ff', code: 'EN', glow: '#5c7fff' },
  Hindi: { bgFrom: '#2a0a12', bgTo: '#4a1020', badge: '#ff9933', code: 'HI', glow: '#ff9933' },
  Nepali: { bgFrom: '#280a10', bgTo: '#4a121a', badge: '#dc3545', code: 'NE', glow: '#dc3545' },
};

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function wrapTitle(title, maxCharsPerLine) {
  const words = title.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// A stylized standing-figure silhouette (coat/hero silhouette), local origin at
// shoulder-center, feet ~180 units below. Reusable for figure/duel/trio/family motifs.
function figureSilhouette(cx, cy, scale, opacity, rotate) {
  const t = `translate(${cx} ${cy}) rotate(${rotate || 0}) scale(${scale})`;
  return `<g transform="${t}" opacity="${opacity}">
    <circle cx="0" cy="-32" r="15" fill="#05070f"/>
    <path d="M -35 -10 C -40 0 -45 30 -50 80 L -55 170 L -20 155 L 0 170 L 20 155 L 55 170 L 50 80 C 45 30 40 0 35 -10 C 25 -25 -25 -25 -35 -10 Z" fill="#05070f"/>
  </g>`;
}

function motifSpace(style) {
  return `<g opacity="0.9">
    <circle cx="290" cy="150" r="70" fill="#05070f"/>
    <path d="M 235 120 A 70 70 0 0 0 290 220 A 85 85 0 0 1 235 120 Z" fill="${style.glow}" opacity="0.35"/>
    <ellipse cx="290" cy="150" rx="115" ry="26" fill="none" stroke="${style.glow}" stroke-opacity="0.4" stroke-width="2" transform="rotate(-18 290 150)"/>
    ${[[70,70,2.2],[120,40,1.4],[330,60,1.8],[100,220,1.2],[60,280,1.6],[340,260,1.3],[200,50,1.5],[170,300,1.7]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="0.8"/>`)
      .join('')}
  </g>`;
}

function motifCity(style) {
  const buildings = [
    [20, 340, 45, 140], [70, 320, 40, 160], [115, 355, 35, 125],
    [155, 300, 50, 180], [210, 335, 42, 145], [258, 310, 46, 170],
    [310, 345, 38, 135], [352, 325, 40, 155],
  ];
  return `<g>
    <circle cx="330" cy="110" r="42" fill="#05070f" opacity="0.8"/>
    <path d="M 200 480 L 145 200 L 155 200 L 210 480 Z" fill="${style.glow}" opacity="0.18"/>
    <path d="M 200 480 L 255 200 L 245 200 L 190 480 Z" fill="${style.glow}" opacity="0.18"/>
    ${buildings.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#05070f"/>`).join('')}
    ${buildings.map(([x, y, w, h]) => {
      const winCount = Math.floor(h / 22);
      let wins = '';
      for (let i = 0; i < winCount; i++) {
        if (Math.random() > 0.45) continue;
        wins += `<rect x="${x + 6}" y="${y + 10 + i * 22}" width="6" height="8" fill="${style.glow}" opacity="0.5"/>`;
      }
      return wins;
    }).join('')}
  </g>`;
}

function motifFigure(style) {
  return `<g>
    <circle cx="200" cy="230" r="130" fill="${style.glow}" opacity="0.28"/>
    <circle cx="200" cy="230" r="80" fill="${style.glow}" opacity="0.3"/>
    ${figureSilhouette(200, 300, 1.05, 1, 0)}
  </g>`;
}

function motifDuel(style) {
  return `<g>
    <ellipse cx="200" cy="420" rx="150" ry="20" fill="#05070f" opacity="0.4"/>
    ${figureSilhouette(140, 300, 0.85, 1, -14)}
    ${figureSilhouette(260, 300, 0.85, 1, 14)}
    <circle cx="200" cy="230" r="90" fill="${style.glow}" opacity="0.2"/>
  </g>`;
}

function motifTrio(style) {
  return `<g>
    ${figureSilhouette(120, 320, 0.72, 0.85, -6)}
    ${figureSilhouette(200, 305, 0.85, 1, 0)}
    ${figureSilhouette(280, 320, 0.72, 0.85, 6)}
  </g>`;
}

function motifMusic(style) {
  return `<g transform="translate(200 250)">
    <ellipse cx="-20" cy="60" rx="65" ry="80" fill="#05070f" transform="rotate(-18 -20 60)"/>
    <rect x="15" y="-95" width="14" height="150" rx="6" fill="#05070f" transform="rotate(-18 22 -20)"/>
    <circle cx="70" cy="-60" r="26" fill="#05070f"/>
    <rect x="63" y="-36" width="14" height="70" rx="6" fill="#05070f"/>
    <circle cx="70" cy="-60" r="26" fill="none" stroke="${style.glow}" stroke-opacity="0.5" stroke-width="3"/>
    <circle cx="-20" cy="60" r="110" fill="${style.glow}" opacity="0.14"/>
  </g>`;
}

function motifFamily(style) {
  return `<g>
    <path d="M 270 200 L 340 260 L 320 260 L 320 340 L 220 340 L 220 260 L 200 260 Z" fill="#05070f"/>
    <circle cx="130" cy="260" r="26" fill="#05070f"/>
    <rect x="122" y="285" width="16" height="90" fill="#05070f"/>
    <circle cx="150" cy="230" r="9" fill="${style.glow}" opacity="0.7"/>
    ${figureSilhouette(80, 380, 0.5, 0.9, 0)}
    ${figureSilhouette(115, 385, 0.62, 1, 0)}
    ${figureSilhouette(155, 380, 0.45, 0.85, 0)}
  </g>`;
}

const MOTIFS = {
  space: motifSpace,
  city: motifCity,
  figure: motifFigure,
  duel: motifDuel,
  trio: motifTrio,
  music: motifMusic,
  family: motifFamily,
};

function posterSvg({ title, language, genre, motif }) {
  const style = LANG_STYLE[language] || LANG_STYLE.English;
  const fontSize = title.length > 14 ? 34 : 44;
  const lines = wrapTitle(title, title.length > 14 ? 13 : 10).slice(0, 2);
  const lineHeight = fontSize * 1.1;
  const titleTopY = 470;
  const titleTspans = lines
    .map((line, i) => `<tspan x="200" y="${titleTopY + i * lineHeight}">${escapeXml(line)}</tspan>`)
    .join('');
  const genreY = titleTopY + lines.length * lineHeight + 22;

  const perforations = Array.from({ length: 12 }, (_, i) => {
    const cy = 30 + i * 48;
    return `<circle cx="18" cy="${cy}" r="6" fill="#080a15" opacity="0.55"/><circle cx="382" cy="${cy}" r="6" fill="#080a15" opacity="0.55"/>`;
  }).join('');

  const motifFn = MOTIFS[motif] || motifFigure;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0%" stop-color="${style.bgFrom}"/>
      <stop offset="100%" stop-color="${style.bgTo}"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="42%" r="75%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.55"/>
    </radialGradient>
    <linearGradient id="titleBand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#04050c" stop-opacity="0"/>
      <stop offset="35%" stop-color="#04050c" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#04050c" stop-opacity="0.92"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/>
    </filter>
  </defs>
  <rect width="400" height="600" fill="url(#bg)"/>
  <g>${motifFn(style)}</g>
  <rect width="400" height="600" fill="url(#vignette)"/>
  <rect x="0" y="360" width="400" height="240" fill="url(#titleBand)"/>
  <rect width="400" height="600" filter="url(#grain)"/>
  <rect x="0" y="0" width="400" height="600" fill="none" stroke="#f0b429" stroke-opacity="0.4" stroke-width="3"/>
  ${perforations}
  <rect x="36" y="40" width="80" height="28" rx="14" fill="${style.badge}"/>
  <text x="76" y="59" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#0a0d1f" text-anchor="middle">${style.code}</text>
  <text text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${fontSize}" fill="#ffffff">${titleTspans}</text>
  <text x="200" y="${genreY}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" letter-spacing="2" fill="#c3ccdb">${escapeXml(genre.join('  ·  ').toUpperCase())}</text>
  <text x="200" y="580" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" letter-spacing="4" fill="#f0b429" opacity="0.9">🐝 CINEBEE</text>
</svg>`;
}

const movies = require('./poster-data.json');

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const movie of movies) {
  const slug = slugify(movie.title);
  const svg = posterSvg(movie);
  fs.writeFileSync(path.join(OUT_DIR, `${slug}.svg`), svg, 'utf-8');
  console.log(`Generated poster: ${slug}.svg`);
}
console.log(`Done. ${movies.length} posters written to ${OUT_DIR}`);
