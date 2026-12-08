// Generates the dot-matrix artwork of the qlayer-welcome README.
// usage: node scripts/make-art.mjs assets [path/to/qlayer-icon.png]
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const out = process.argv[2];
if (!out) throw new Error('usage: node scripts/make-art.mjs assets [path/to/qlayer-icon.png]');
mkdirSync(out, { recursive: true });
const ICON = process.argv[3] ?? join(out, 'qlayer-icon.png');

const C = {
  ground: '#0c1215', line: '#35403f', ink: '#f2edda', muted: '#b4b9af',
  dim: '#8d998e', mint: '#a6d7b5', amber: '#d8bd87',
};
const f = (n) => Number(n.toFixed(2));
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

// 5x7 glyphs, drawn for this banner.
const GLYPHS = {
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
};

// The QLAYER mark: qlayer-icon.png embedded as a data URI, because GitHub does not load
// external references from inside an SVG. With cwebp (brew install webp) it goes in as a
// 480px WebP (~100 KB); without it the full PNG is embedded and banner.svg gets large.
function iconDataUri(file) {
  const tmp = join(tmpdir(), `qlayer-icon-${process.pid}.webp`);
  try {
    execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '88', '-alpha_q', '100', '-sharp_yuv', '-resize', '480', '0', file, '-o', tmp], { stdio: 'ignore' });
    return `data:image/webp;base64,${readFileSync(tmp).toString('base64')}`;
  } catch {
    console.warn('cwebp not available: embedding the full-size PNG, banner.svg will be large');
    return `data:image/png;base64,${readFileSync(file).toString('base64')}`;
  } finally {
    try { unlinkSync(tmp); } catch {}
  }
}

function wordmark(word, x, y, pitch, r) {
  const dots = [];
  [...word].forEach((ch, k) => {
    GLYPHS[ch].forEach((row, j) => {
      [...row].forEach((c, i) => {
        if (c === '#') dots.push(`<circle cx="${f(x + (k * 7 + i) * pitch)}" cy="${f(y + j * pitch)}" r="${r}"/>`);
      });
    });
  });
  return dots.join('');
}

// ---- banner.svg (1280 x 420) ----
{
  const W = 1280, H = 420, pitch = 15;
  const wx = 470, wy = 120;
  const wordW = (6 * 7 - 2) * pitch;
  const ix = 110, iy = 76, isz = 264; // icon box, centred on the left panel
  const banner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="QLAYER. Trust beyond today's cryptography.">
<title>QLAYER. Trust beyond today's cryptography.</title>
<defs>
  <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.1" fill="${C.line}"/></pattern>
  <linearGradient id="scan" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="${C.mint}" stop-opacity="0"/>
    <stop offset="0.5" stop-color="${C.mint}" stop-opacity="0.55"/>
    <stop offset="1" stop-color="${C.mint}" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="word"><rect x="${wx - 10}" y="${wy - 10}" width="${wordW + 20}" height="${6 * pitch + 20}"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="${C.ground}"/>
<rect width="${W}" height="${H}" fill="url(#grid)" opacity="0.55"/>
<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${C.line}" stroke-width="1"/>
<text x="44" y="56" fill="${C.dim}" font-family="${MONO}" font-size="13" letter-spacing="3">QLAYER / GENESIS</text>
<text x="${W - 44}" y="56" fill="${C.dim}" font-family="${MONO}" font-size="13" letter-spacing="3" text-anchor="end">ROBINHOOD CHAIN · TESTNET 46630</text>
<image href="${iconDataUri(ICON)}" x="${ix}" y="${iy}" width="${isz}" height="${isz}" preserveAspectRatio="xMidYMid meet"/>
<g fill="${C.ink}">${wordmark('QLAYER', wx, wy, pitch, 5.2)}</g>
<g clip-path="url(#word)"><rect x="${wx - 140}" y="${wy - 10}" width="120" height="${6 * pitch + 20}" fill="url(#scan)">
  <animate attributeName="x" values="${wx - 140};${wx + wordW + 20};${wx - 140}" keyTimes="0;0.6;1" dur="7s" repeatCount="indefinite"/>
</rect></g>
<text x="${wx - 4}" y="${wy + 6 * pitch + 62}" fill="${C.ink}" font-family="${MONO}" font-size="21" letter-spacing="5">TRUST BEYOND TODAY'S CRYPTOGRAPHY</text>
<text x="${wx - 4}" y="${wy + 6 * pitch + 96}" fill="${C.muted}" font-family="${MONO}" font-size="13" letter-spacing="2.5">POST-QUANTUM SIGNATURES · PORTABLE PROOFS · ON-CHAIN KEY HISTORY</text>
<g font-family="${MONO}" font-size="12" letter-spacing="2">
  <circle cx="50" cy="${H - 52}" r="4" fill="${C.mint}"><animate attributeName="opacity" values="1;0.25;1" dur="2.4s" repeatCount="indefinite"/></circle>
  <text x="64" y="${H - 48}" fill="${C.mint}">SIGNATURE: PASS</text>
  <text x="230" y="${H - 48}" fill="${C.dim}">KEYBINDING: PASS</text>
  <text x="410" y="${H - 48}" fill="${C.dim}">ANCHORED: PASS</text>
  <text x="${W - 44}" y="${H - 48}" fill="${C.dim}" text-anchor="end">EXPERIMENTAL · NOT AUDITED</text>
</g>
</svg>
`;
  writeFileSync(join(out, 'banner.svg'), banner);
}

// ---- flow.svg (1280 x 250): sign -> prove -> bind -> anchor -> verify ----
{
  const W = 1280, H = 250;
  const steps = [
    ['01', 'SIGN', 'Dilithium / Falcon'],
    ['02', 'PROVE', 'QLP-001 bundle'],
    ['03', 'BIND', 'QID key history'],
    ['04', 'ANCHOR', 'commitment on-chain'],
    ['05', 'VERIFY', 'anyone, anywhere'],
  ];
  const cx0 = 150, gap = 245, cy = 104, R = 58;
  const parts = [];
  steps.forEach(([n, name, sub], i) => {
    const cx = cx0 + i * gap;
    const last = i === steps.length - 1;
    const color = last ? C.mint : C.ink;
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * Math.PI * 2;
      parts.push(`<circle cx="${f(cx + R * Math.cos(a))}" cy="${f(cy + R * Math.sin(a))}" r="2.2" fill="${color}"/>`);
    }
    parts.push(`<text x="${cx}" y="${cy - 6}" fill="${C.dim}" font-family="${MONO}" font-size="12" letter-spacing="2" text-anchor="middle">${n}</text>`);
    parts.push(`<text x="${cx}" y="${cy + 14}" fill="${color}" font-family="${MONO}" font-size="16" letter-spacing="3" text-anchor="middle">${name}</text>`);
    parts.push(`<text x="${cx}" y="${cy + 88}" fill="${C.muted}" font-family="${MONO}" font-size="13" letter-spacing="1" text-anchor="middle">${sub}</text>`);
    if (!last) {
      for (let x = cx + R + 16; x < cx + gap - R - 12; x += 11) {
        parts.push(`<circle cx="${x}" cy="${cy}" r="1.6" fill="${C.line}"/>`);
      }
      const px = cx + R + 16;
      parts.push(`<circle cx="${px}" cy="${cy}" r="3" fill="${C.amber}"><animate attributeName="cx" values="${px};${cx + gap - R - 16}" dur="2.2s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur="2.2s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite"/></circle>`);
    }
  });
  const flow = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Sign, prove, bind, anchor, verify.">
<title>Sign, prove, bind, anchor, verify.</title>
<rect width="${W}" height="${H}" fill="${C.ground}"/>
<rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="${C.line}"/>
${parts.join('\n')}
</svg>
`;
  writeFileSync(join(out, 'flow.svg'), flow);
}

console.log('wrote banner.svg and flow.svg to', out);
