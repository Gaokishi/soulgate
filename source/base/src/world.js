'use strict';
// ===================== ฉาก: เมืองทุ่งหญ้าและดันเจียน (วาดพื้นหลังลงแคนวาสครั้งเดียว) สไตล์ Lumivara =====================
const TOWN = { w: 960, h: 560 };
let SHADOWS = true;
const TOWN_NPCS = {
  Shop:    { x: 240, y: 274, label: 'Shop',     title: 'Armor Merchant', panel: 'shop' },
  Upgrade: { x: 312, y: 448, label: 'Smith',    title: 'Blacksmith',     panel: 'smith' },
  Reset:   { x: 716, y: 274, label: 'Reset',    title: 'Soul Priest',    panel: 'reset' },
  Stash:   { x: 650, y: 448, label: 'Stash',    title: 'Stash Keeper',   panel: 'stash' },
  Gate:    { x: 480, y: 162, label: 'Gate',     title: 'Dungeon Gate',   panel: 'gate' },
  Tower:   { x: 318, y: 374, label: 'Tower',    title: 'Tower of 100 Floors', panel: 'tower' },
};
const TOWN_SPAWN = { x: 480, y: 496 };

function px(g, col, x, y, w, h) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

function ell(g, col, cx, cy, rx, ry) { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
function gshadow(g, x, y, rx, a) { if (!SHADOWS) return; g.globalAlpha = a || 0.28; ell(g, '#1a2a20', x, y, rx, Math.max(2, rx * 0.35)); g.globalAlpha = 1; }
function drawTree(g, x, y, s, rng) {
  s = s || 1; const r = rng || Math.random;
  gshadow(g, x + 3 * s, y, 13 * s, 0.3);
  px(g, '#4a2e16', x - 3 * s, y - 12 * s, 6 * s, 12 * s); px(g, '#6a4524', x - 2 * s, y - 12 * s, 3 * s, 12 * s); px(g, '#8a6034', x - 2 * s, y - 11 * s, 1, 9 * s);
  px(g, '#4a2e16', x - 5 * s, y - 2, 3 * s, 2); px(g, '#4a2e16', x + 2 * s, y - 2, 3 * s, 2);
  const blobs = [[0, -30, 12, 9], [-9, -23, 9, 7], [9, -23, 9, 7], [0, -20, 12, 7], [-5, -35, 7, 6], [5, -34, 7, 6]];
  for (const [bx, by, rx, ry] of blobs) ell(g, '#2a6a2c', x + bx * s + 2, y + by * s + 2, rx * s, ry * s);
  for (const [bx, by, rx, ry] of blobs) ell(g, '#3f8f3a', x + bx * s, y + by * s, rx * s, ry * s);
  for (const [bx, by, rx, ry] of blobs) ell(g, '#58b04a', x + bx * s - 2 * s, y + by * s - 2 * s, rx * s * 0.65, ry * s * 0.6);
  for (const [bx, by, rx, ry] of blobs.slice(0, 3)) ell(g, '#8fdc6a', x + bx * s - 4 * s, y + by * s - 4 * s, rx * s * 0.3, ry * s * 0.25);
  for (let i = 0; i < 14; i++) px(g, i % 3 ? '#2a6a2c' : '#a8ec80', x + (r() - 0.5) * 24 * s, y - 40 * s + r() * 28 * s, 2, 1);
}
function drawBush(g, x, y, s, c1, c2) { gshadow(g, x + 2, y, 9 * s, 0.25); ell(g, shade(c1, -0.35), x, y - 4 * s, 8 * s, 5 * s); ell(g, c1, x - 1, y - 5 * s, 7 * s, 4.5 * s); ell(g, c2, x - 2 * s, y - 7 * s, 4 * s, 2.5 * s); }
function drawCrystal(g, x, y, s, col) {
  gshadow(g, x + 2, y, 9 * s, 0.35); const d = shade(col, -0.4), l = shade(col, 0.5);
  for (const [dx, h, w] of [[-5, 10, 3], [4, 12, 3], [0, 19, 4]]) { const X = x + dx * s, W = w * s, H = h * s; px(g, d, X - W, y - H * 0.6, W * 2, H * 0.6); px(g, col, X - W + 1, y - H, W * 2 - 2, H * 0.5 + 2); px(g, col, X - W * 0.6, y - H - 3 * s, W * 1.2, 3 * s); px(g, l, X - W * 0.4, y - H, Math.max(1, W * 0.35), H * 0.8); px(g, d, X + W - 2, y - H * 0.8, 2, H * 0.8); }
  px(g, '#ffffff', x - 1, y - 19 * s, 2, 2);
}
function drawCactus(g, x, y, s) {
  gshadow(g, x + 3, y, 9 * s, 0.25); px(g, '#2f7a30', x - 3 * s, y - 18 * s, 6 * s, 18 * s); px(g, '#4aa044', x - 2 * s, y - 18 * s, 3 * s, 17 * s); px(g, '#7acc6a', x - 2 * s, y - 17 * s, 1, 14 * s);
  px(g, '#2f7a30', x - 9 * s, y - 12 * s, 6 * s, 3 * s); px(g, '#2f7a30', x - 9 * s, y - 17 * s, 3 * s, 8 * s); px(g, '#4aa044', x - 8 * s, y - 17 * s, 1 * s, 7 * s);
  px(g, '#2f7a30', x + 3 * s, y - 9 * s, 6 * s, 3 * s); px(g, '#2f7a30', x + 6 * s, y - 14 * s, 3 * s, 8 * s); px(g, '#4aa044', x + 6 * s, y - 14 * s, 1 * s, 7 * s);
  for (const [dx, dy] of [[0, -12], [-1, -6], [1, -15]]) px(g, '#f0f0c0', x + dx * s, y + dy * s, 1, 1); px(g, '#ff8aa8', x - 1, y - 20 * s, 3, 2);
}
function drawIce(g, x, y, s) {
  gshadow(g, x + 2, y, 10 * s, 0.3);
  for (const [dx, h, w] of [[-5, 10, 3], [5, 12, 3], [0, 19, 4]]) { const X = x + dx * s, W = w * s, H = h * s; px(g, '#6a9ccc', X - W, y - H, W * 2, H); px(g, '#8cc0e8', X - W + 1, y - H, W * 2 - 2, H); px(g, '#d6f0ff', X - W + 1, y - H, W - 1, H - 2); px(g, '#ffffff', X - W + 1, y - H + 1, 1, H - 4); px(g, '#8cc0e8', X - W * 0.5, y - H - 3 * s, W, 3 * s); px(g, '#ffffff', X - W * 0.4, y - H - 3 * s, 1, 3 * s); }
  px(g, '#ffffff', x - 8 * s, y - 2, 16 * s, 2);
}
function drawPillar(g, x, y, col) { gshadow(g, x + 3, y, 11, 0.3); px(g, shade(col, -0.35), x - 6, y - 4, 12, 4); px(g, col, x - 5, y - 28, 10, 25); px(g, shade(col, 0.35), x - 4, y - 28, 2, 24); px(g, shade(col, -0.25), x + 3, y - 28, 2, 24); for (let i = 0; i < 5; i++) px(g, shade(col, -0.2), x - 5, y - 24 + i * 5, 10, 1); px(g, shade(col, 0.3), x - 7, y - 31, 14, 4); px(g, shade(col, -0.3), x - 7, y - 28, 14, 1); }
function drawRock(g, x, y, s, col) { gshadow(g, x + 2, y, 8 * s, 0.28); ell(g, shade(col, -0.3), x, y - 3 * s, 7 * s, 4.5 * s); ell(g, col, x - 1, y - 4 * s, 6 * s, 3.8 * s); ell(g, shade(col, 0.35), x - 2 * s, y - 6 * s, 3 * s, 1.5 * s); }
function drawTorch(g, x, y) { px(g, '#3a2a1a', x - 1, y, 3, 10); px(g, '#6a5a4a', x - 3, y - 2, 7, 3); px(g, '#ff7a1e', x - 2, y - 7, 5, 6); px(g, '#ffc03a', x - 1, y - 6, 3, 4); px(g, '#fff2b0', x, y - 4, 1, 2); }
function drawBarrel(g, x, y) { gshadow(g, x + 2, y, 8, 0.28); px(g, '#6a4524', x - 6, y - 14, 12, 14); px(g, '#8a6034', x - 5, y - 13, 3, 12); px(g, '#3a3a44', x - 6, y - 11, 12, 2); px(g, '#3a3a44', x - 6, y - 5, 12, 2); px(g, '#4a2e16', x - 6, y - 14, 12, 1); px(g, '#3a2412', x - 4, y - 14, 8, 2); }
function drawCrate(g, x, y) { gshadow(g, x + 2, y, 9, 0.28); px(g, '#9a6a34', x - 7, y - 13, 14, 13); px(g, '#6a4520', x - 7, y - 13, 14, 2); px(g, '#6a4520', x - 7, y - 2, 14, 2); px(g, '#6a4520', x - 7, y - 13, 2, 13); px(g, '#6a4520', x + 5, y - 13, 2, 13); px(g, '#b88444', x - 5, y - 11, 10, 1); for (let i = 0; i < 6; i++) px(g, '#6a4520', x - 5 + i * 2, y - 9 + i * 1, 2, 1); }
function drawLantern(g, x, y) { px(g, '#2a2a34', x - 1, y - 28, 3, 28); px(g, '#2a2a34', x - 4, y - 30, 9, 2); px(g, '#ffd870', x - 3, y - 27, 7, 7); px(g, '#fff2b0', x - 1, y - 25, 3, 3); px(g, '#2a2a34', x - 4, y - 21, 9, 1); px(g, '#2a2a34', x - 4, y - 28, 9, 1); }
function drawFence(g, x0, x1, y) { px(g, '#7a5530', x0, y - 10, x1 - x0, 2); px(g, '#7a5530', x0, y - 5, x1 - x0, 2); for (let x = x0; x < x1; x += 14) { px(g, '#5a3c20', x, y - 14, 3, 14); px(g, '#9a7040', x, y - 14, 1, 14); px(g, '#9a7040', x - 0, y - 15, 3, 1); } }
function drawSign(g, x, y, col) { px(g, '#4a2e16', x - 1, y - 16, 3, 16); px(g, col || '#c89a5a', x - 9, y - 24, 18, 9); px(g, '#8a6034', x - 9, y - 24, 18, 1); px(g, '#8a6034', x - 9, y - 16, 18, 1); px(g, '#5a3c20', x - 6, y - 21, 12, 1); px(g, '#5a3c20', x - 6, y - 19, 8, 1); }
function drawHouse(g, x, y, w, h, wall, roof) {
  gshadow(g, x + w / 2 + 6, y + 1, w * 0.62, 0.3);
  px(g, '#7a7488', x - 1, y - 8, w + 2, 8); for (let i = 0; i < w; i += 8) { px(g, '#8e889c', x + i, y - 7, 6, 3); px(g, '#5e586c', x + i + 6, y - 8, 1, 8); } px(g, '#5e586c', x - 1, y - 1, w + 2, 1);
  px(g, wall, x, y - h, w, h - 8); px(g, shade(wall, 0.18), x, y - h, w, 2); px(g, shade(wall, -0.18), x + w - 4, y - h, 4, h - 8);
  px(g, '#6a4524', x, y - h, 3, h - 8); px(g, '#6a4524', x + w - 3, y - h, 3, h - 8); px(g, '#6a4524', x, y - h + 12, w, 2);
  const rh = 20; for (let r = 0; r < 6; r++) { const ry = y - h - rh + r * 4, rw = w + 10 - (5 - r) * 2 - 2; px(g, r % 2 ? roof : shade(roof, 0.12), x - 5 + (5 - r), ry, rw, 4); for (let sx = 0; sx < rw; sx += 6) px(g, shade(roof, -0.3), x - 5 + (5 - r) + sx + (r % 2) * 3, ry + 3, 5, 1); }
  px(g, shade(roof, 0.4), x - 1, y - h - rh, w + 2, 2); px(g, shade(roof, -0.4), x - 5, y - h + 2, w + 10, 2);
  px(g, '#6a6070', x + w - 14, y - h - rh - 8, 7, 12); px(g, '#8a8090', x + w - 14, y - h - rh - 8, 2, 12); px(g, '#4a4050', x + w - 15, y - h - rh - 9, 9, 2);
  const win = wx => { px(g, '#4a2e16', wx - 1, y - h + 14, 12, 12); px(g, '#9ad8f0', wx, y - h + 15, 10, 10); px(g, '#ffe9a0', wx + 1, y - h + 16, 8, 8); px(g, '#4a2e16', wx + 4, y - h + 15, 1, 10); px(g, '#4a2e16', wx, y - h + 20, 10, 1); px(g, '#c05a4a', wx - 1, y - h + 26, 12, 3); px(g, '#ff8aa8', wx + 1, y - h + 25, 2, 2); px(g, '#fff08a', wx + 5, y - h + 25, 2, 2); };
  win(x + 7); if (w > 60) win(x + w - 17);
  const dx = x + w / 2 - 6; px(g, '#4a2e16', dx - 1, y - 28, 14, 21); px(g, '#7a5030', dx, y - 27, 12, 20); px(g, '#4a2e16', dx + 5, y - 27, 1, 20); px(g, '#ffd060', dx + 9, y - 17, 2, 2); px(g, '#4a2e16', dx + 2, y - 24, 8, 1);
}
function groundTexture(g, W, y0, y1, c1, c2, rng, tuft, flower) {
  px(g, c1, 0, y0, W, y1 - y0);
  for (let y = y0; y < y1; y += 8) for (let x = ((y / 8) % 2) * 8; x < W; x += 16) px(g, c2, x, y, 8, 8);
  for (let i = 0; i < (W * (y1 - y0)) / 90; i++) { const x = rng() * W, y = y0 + rng() * (y1 - y0); const t = rng(); if (t < 0.5) px(g, shade(c1, -0.12), x, y, 2, 1); else if (t < 0.85) { px(g, shade(c1, -0.22), x, y, 1, 2); px(g, shade(c1, 0.12), x + 1, y - 1, 1, 2); px(g, shade(c1, -0.22), x + 2, y, 1, 2); } else if (flower) px(g, pick(flower), x, y, 2, 2); }
  if (tuft) for (let i = 0; i < 6; i++) drawRock(g, rng() * W, y0 + 20 + rng() * (y1 - y0 - 30), 0.6 + rng() * 0.4, tuft);
}
function brickBand(g, x, y, w, h, base, hi) {
  px(g, base, x, y, w, h);
  for (let by = y; by < y + h; by += 8) { px(g, shade(base, -0.28), x, by + 7, w, 1); for (let bx = x + ((by - y) / 8 % 2) * 8; bx < x + w; bx += 16) px(g, shade(base, -0.28), bx, by, 1, 8); px(g, shade(base, 0.12), x, by, w, 1); }
  px(g, hi, x, y, w, 3); px(g, shade(hi, 0.3), x, y, w, 1); px(g, shade(base, -0.4), x, y + h - 2, w, 2);
}
function floorTiles(g, w, y0, y1, c1, c2, rng, speck) {
  for (let y = y0; y < y1; y += 16) for (let x = 0; x < w; x += 16) {
    px(g, ((x + y) / 16) % 2 ? c1 : c2, x, y, 16, 16); px(g, shade(c1, 0.08), x, y, 16, 1); px(g, shade(c1, -0.1), x, y + 15, 16, 1);
    if (rng() < 0.4) px(g, speck, x + rng() * 12, y + rng() * 12, 2, 1);
  }
}


// ---------- พร็อพแบบมีเส้นขอบ (ต้นไม้/บ้าน/แผงขาย) ----------
const propCache = {};
function propOf(key, w, h, ax, ay, draw) {
  if (propCache[key]) return propCache[key];
  const c = mkCanvas(w, h), g = c.getContext('2d'); SHADOWS = false; draw(g, ax, ay); SHADOWS = true;
  return (propCache[key] = { img: epx2(outlined(c, '#1c1830')), ax: ax + 1, ay: ay + 1, w: w + 2, h: h + 2 });
}
function stamp(g, p, x, y) { g.drawImage(p.img, Math.round(x - p.ax), Math.round(y - p.ay), p.w, p.h); }
function softShadow(g, x, y, rx, ry, a) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, 'rgba(12,50,28,' + a + ')'); gr.addColorStop(0.55, 'rgba(12,50,28,' + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(12,50,28,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 6.3); g.fill(); g.restore();
}
const OAK_PAL = {
  green: { d: '#2a7a34', m: '#3fa63e', l: '#66cc4e', h: '#a4ee70' },
  lime: { d: '#3a8a2c', m: '#58b83a', l: '#86dc4a', h: '#c0f27a' },
  autumn: { d: '#b8501c', m: '#e47a24', l: '#f8aa40', h: '#ffd878' },
  pink: { d: '#c8508c', m: '#f07cb0', l: '#ffaad0', h: '#ffd8ea' },
};
function drawOak(g, x, y, s, pal, rng) {
  const r = rng || Math.random;
  px(g, '#5a3a1c', x - 7 * s, y - 16 * s, 14 * s, 16 * s); px(g, '#80562a', x - 5 * s, y - 16 * s, 6 * s, 16 * s); px(g, '#46290f', x + 3 * s, y - 16 * s, 4 * s, 16 * s); px(g, '#a8763c', x - 5 * s, y - 14 * s, Math.max(1, s), 9 * s);
  px(g, '#5a3a1c', x - 11 * s, y - 3 * s, 7 * s, 3 * s); px(g, '#5a3a1c', x + 4 * s, y - 3 * s, 7 * s, 3 * s);
  const B = [[0, -44, 17, 14], [-15, -36, 14, 11], [15, -36, 14, 11], [-8, -54, 13, 10], [9, -53, 13, 10], [0, -30, 19, 10], [-20, -28, 10, 8], [20, -28, 10, 8]];
  for (const [bx, by, rx, ry] of B) ell(g, pal.d, x + bx * s + 2 * s, y + by * s + 3 * s, rx * s, ry * s);
  for (const [bx, by, rx, ry] of B) ell(g, pal.m, x + bx * s, y + by * s, rx * s, ry * s);
  for (const [bx, by, rx, ry] of B) ell(g, pal.l, x + bx * s - 3 * s, y + by * s - 3 * s, rx * s * 0.68, ry * s * 0.62);
  for (const [bx, by, rx, ry] of B.slice(0, 5)) ell(g, pal.h, x + bx * s - 6 * s, y + by * s - 6 * s, rx * s * 0.3, ry * s * 0.25);
  for (let i = 0; i < 26; i++) px(g, i % 2 ? pal.d : pal.l, x + (r() - 0.5) * 34 * s, y - 62 * s + r() * 34 * s, 2, 2);
}
function oakProp(name, s, pal) {
  s = Math.round(s * 10) / 10;
  const w = Math.ceil(54 * s) + 8, h = Math.ceil(70 * s) + 8;
  return propOf('oak' + name + s, w, h, Math.round(w / 2), h - 4, (g, ax, ay) => drawOak(g, ax, ay, s, OAK_PAL[pal], seeded(Math.round(s * 100) + pal.length)));
}
function bushProp(c1, c2, s) { s = Math.round(s * 4) / 4; const w = 30 * s + 8, h = 20 * s + 8; return propOf('bush' + c1 + s, Math.ceil(w), Math.ceil(h), Math.ceil(w / 2), Math.ceil(h - 4), (g, ax, ay) => { drawBush(g, ax, ay, s, c1, c2); }); }

// ---------- พื้นหญ้าอิ่มสี + ทางดิน ----------
function meadow(g, W, H, y0, rng, base) {
  px(g, base, 0, y0, W, H - y0);
  for (let i = 0; i < (W * (H - y0)) / 7000; i++) {
    const x = rng() * W, y = y0 + rng() * (H - y0), r = 34 + rng() * 70, dark = rng() < 0.5, rgb = dark ? '24,120,48' : '210,255,120';
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + (dark ? 0.2 : 0.2) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const dk = shade(base, -0.24), lt = shade(base, 0.24);
  for (let i = 0; i < (W * (H - y0)) / 230; i++) { const x = rng() * W, y = y0 + rng() * (H - y0), t = rng(); px(g, dk, x, y, 1, 3); px(g, lt, x + 1, y - 1, 1, 3); px(g, dk, x + 2, y + 1, 1, 2); if (t < 0.12) { px(g, lt, x + 3, y, 1, 2); } }
}
function flowerSpray(g, rng, x, y, n, rad) {
  const cols = ['#ff8ab0', '#fff08a', '#ffffff', '#c8a0ff', '#ff9a6a', '#8ad0ff'];
  for (let i = 0; i < n; i++) { const fx = x + (rng() - 0.5) * rad * 2, fy = y + (rng() - 0.5) * rad, c = cols[Math.floor(rng() * cols.length)]; px(g, '#2f8a34', fx, fy + 1, 1, 2); px(g, c, fx - 1, fy - 1, 3, 3); px(g, '#fff6c0', fx, fy, 1, 1); }
}
function spline(p, step) {
  step = step || 3; const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(p[p.length - 1]); return out;
}
function dirtPath(g, pts, w, rng) {
  const sp = spline(pts, 2);
  for (const [x, y] of sp) ell(g, '#a67e46', x, y + 1, w + 2, (w + 2) * 0.62);
  for (const [x, y] of sp) ell(g, '#d9b878', x, y, w, w * 0.6);
  for (const [x, y] of sp) if (rng() < 0.18) ell(g, '#ecd29c', x - w * 0.3, y - w * 0.2, w * 0.4, w * 0.18);
  for (const [x, y] of sp) if (rng() < 0.1) { px(g, '#b8925a', x + (rng() - 0.5) * w, y + (rng() - 0.5) * w * 0.6, 2, 1); }
}
const riverX = y => 872 + 14 * Math.sin(y / 70 + 1);
const BRIDGE = { y0: 328, y1: 384 };
function drawRiver(g, H, rng) {
  for (let y = 0; y < H; y++) {
    const cx = Math.round(riverX(y)), hw = 33 + Math.round(2 * Math.sin(y / 31));
    px(g, '#b89458', cx - hw - 5, y, hw * 2 + 10, 1); px(g, '#d8b878', cx - hw - 3, y, hw * 2 + 6, 1);
    px(g, '#2f95c8', cx - hw, y, hw * 2, 1); px(g, '#46b4e0', cx - hw + 3, y, hw * 2 - 6, 1); px(g, '#62cef0', cx - hw + 9, y, hw * 2 - 18, 1);
    px(g, '#ffffff', cx - hw, y, 1, 1); px(g, '#ffffff', cx + hw - 1, y, 1, 1);
    if ((y >> 2) % 3 === 0) px(g, '#8ce0f8', cx - hw + 2, y, 3, 1);
  }
  for (let i = 0; i < 90; i++) { const y = rng() * H, cx = riverX(y); px(g, '#b4ecff', cx + (rng() - 0.5) * 44, y, 4 + rng() * 6, 1); }
}
function drawBridge(g) {
  const cx = Math.round(riverX((BRIDGE.y0 + BRIDGE.y1) / 2)), x0 = cx - 46, x1 = cx + 46, y0 = BRIDGE.y0, y1 = BRIDGE.y1;
  softShadow(g, cx, y1 + 4, 52, 10, 0.4);
  px(g, '#2a1a0c', x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  for (let x = x0; x < x1; x += 6) { px(g, ((x - x0) / 6) % 2 ? '#a8763c' : '#b8844a', x, y0, 5, y1 - y0); px(g, '#d8a868', x, y0 + 8, 5, 1); px(g, '#6a4420', x + 5, y0, 1, y1 - y0); }
  for (const ry of [y0, y1 - 8]) { px(g, '#4a2c12', x0 - 4, ry, x1 - x0 + 8, 8); px(g, '#7a4e24', x0 - 4, ry + 1, x1 - x0 + 8, 3); px(g, '#c08a4a', x0 - 4, ry + 1, x1 - x0 + 8, 1); for (let x = x0 - 4; x <= x1; x += 22) { px(g, '#4a2c12', x, ry - 5, 5, 16); px(g, '#8a5a2c', x + 1, ry - 4, 2, 14); } }
}

// ---------- เมือง ----------
let TOWN_PROPS = [], TOWN_SOLIDS = [];
function addProp(p, x, y, o) {
  o = o || {}; TOWN_PROPS.push({ p, x, y, fade: o.fade !== false && p.h > 46, top: y - p.ay, left: x - p.ax });
  if (o.sol) TOWN_SOLIDS.push({ x: x + o.sol[0], y: y + o.sol[1], w: o.sol[2], h: o.sol[3] });
}
function buildTownBackground() {
  const W = TOWN.w, H = TOWN.h, c = mkCanvas(W, H), g = c.getContext('2d'), rng = seeded(77), R = (a, b) => a + rng() * (b - a);
  TOWN_PROPS = []; TOWN_SOLIDS = [];
  meadow(g, W, H, 0, rng, '#6cc84a');
  // ลานต้นไม้ใหญ่กลางเมือง + วงดอกไม้
  const TX = 468, TY = 326;
  ell(g, '#78d654', TX, TY + 10, 120, 62); ell(g, '#82de5c', TX, TY + 8, 104, 52);
  for (let a = 0; a < 6.283; a += 0.045) { const rr = 1 + rng() * 0.08; const fx = TX + Math.cos(a) * 112 * rr, fy = TY + 10 + Math.sin(a) * 56 * rr; flowerSpray(g, rng, fx, fy, 2, 5); }
  for (let i = 0; i < 40; i++) { const a = rng() * 6.283, d = rng() * 0.8; flowerSpray(g, rng, TX + Math.cos(a) * 100 * d, TY + 10 + Math.sin(a) * 50 * d, 1, 3); }
  // แม่น้ำ + ทางเดินดิน
  drawRiver(g, H, rng);
  const NP = TOWN_NPCS;
  dirtPath(g, [[480, 168], [474, 212], [432, 252], [394, 302], [394, 352], [420, 410], [468, 462], [480, 520]], 17, rng);
  dirtPath(g, [[428, 254], [352, 270], [286, 288], [NP.Shop.x + 4, NP.Shop.y + 14]], 12, rng);
  dirtPath(g, [[474, 214], [548, 236], [636, 268], [NP.Reset.x - 6, NP.Reset.y + 14]], 12, rng);
  dirtPath(g, [[396, 392], [350, 424], [NP.Upgrade.x + 2, NP.Upgrade.y + 14]], 12, rng);
  dirtPath(g, [[452, 462], [540, 474], [612, 462], [NP.Stash.x - 2, NP.Stash.y + 14]], 12, rng);
  dirtPath(g, [[640, 268], [716, 292], [786, 330], [850, 356], [930, 350]], 13, rng);
  // ดอกไม้โปรย
  for (let i = 0; i < 70; i++) { const x = R(20, 800), y = R(130, H - 20); flowerSpray(g, rng, x, y, 3, 8); }
  // แม่น้ำ: สะพานไม้
  drawBridge(g);
  TOWN_SOLIDS.push({ x: riverX(BRIDGE.y0) - 52, y: BRIDGE.y0 - 4, w: 104, h: 10 }, { x: riverX(BRIDGE.y1) - 52, y: BRIDGE.y1 - 6, w: 104, h: 10 });
  for (let y = 100; y < H; y += 12) { if (y + 12 > BRIDGE.y0 - 6 && y < BRIDGE.y1 + 6) continue; const hw = 33 + Math.round(2 * Math.sin(y / 31)); TOWN_SOLIDS.push({ x: riverX(y) - hw + 5, y, w: hw * 2 - 10, h: 12 }); }

  // ---- พร็อพ (เรียงตามแกน Y ตอนวาด) ----
  const shadowAt = (x, y, rx, a) => softShadow(g, x, y + 2, rx, rx * 0.34, a || 0.36);
  const tree = (x, y, s, pal, solid) => { const p = oakProp(pal, s, pal); shadowAt(x + 4 * s, y, 22 * s, 0.38); addProp(p, x, y, { sol: solid === false ? null : [-5 * s, -8 * s, 10 * s, 8 * s] }); };
  // ต้นไม้ใหญ่กลางเมือง
  { const p = oakProp('great', 2.2, 'lime'); shadowAt(TX + 14, TY, 76, 0.4); addProp(p, TX, TY, { sol: [-16, -20, 32, 20], fade: true }); }
  // แนวต้นไม้ด้านเหนือ (เว้นช่องประตู)
  const pals = ['green', 'green', 'lime', 'green', 'autumn', 'green', 'pink', 'lime'];
  for (let x = 16, i = 0; x < W; x += R(44, 62), i++) { if (x > 396 && x < 566) continue; if (x > 812 && x < 930) { tree(x, R(60, 80), R(1.0, 1.3), 'lime'); continue; } tree(x, R(92, 110), R(1.1, 1.5), pals[i % pals.length]); }
  tree(402, 96, 1.2, 'green'); tree(560, 98, 1.2, 'autumn');
  // รอบนอกซ้าย/ขวา/ล่าง
  for (let y = 190; y < H; y += R(70, 96)) { tree(14, y + 30, R(1.2, 1.5), pals[Math.floor(rng() * pals.length)]); }
  for (let y = 150; y < H; y += R(80, 110)) { tree(944, y + 30, R(1.1, 1.4), pals[Math.floor(rng() * pals.length)]); }
  for (let x = 60; x < 800; x += R(60, 90)) { if (Math.abs(x - 480) < 40) continue; tree(x, H - 4, R(1.0, 1.3), pals[Math.floor(rng() * pals.length)]); }
  // ต้นไม้กระจายในลาน
  for (const [x, y, s, p] of [[96, 360, 1.3, 'green'], [150, 430, 1.1, 'autumn'], [80, 500, 1.2, 'lime'], [742, 400, 1.2, 'pink'], [730, 500, 1.3, 'green'], [600, 330, 1.1, 'autumn'], [208, 220, 0.9, 'pink'], [560, 170, 1.0, 'green'], [380, 170, 1.0, 'lime'], [800, 250, 1.1, 'green']]) tree(x, y, s, p);
  // บ้าน
  for (const [x, y, w, h, wall, roof] of [[40, 202, 72, 50, '#ecd6a4', '#c05a3a'], [138, 176, 62, 44, '#f4e2b8', '#4a7ac0'], [608, 176, 62, 44, '#f4e2b8', '#d0a040'], [700, 202, 72, 50, '#ecd6a4', '#7a4ac0']]) {
    const p = propOf('house' + x, w + 24, h + 42, 12, h + 36, (gg, ax, ay) => drawHouse(gg, ax, ay, w, h, wall, roof));
    shadowAt(x + w / 2 + 8, y, w * 0.6, 0.4); addProp(p, x, y, { sol: [0, -12, w, 12] });
  }
  // แผงขายของ (ตรงกับ NPC)
  const stallCol = { Shop: '#d05a4a', Upgrade: '#e08a2a', Reset: '#7a4ac0', Stash: '#2a9a8a' };
  for (const k of ['Shop', 'Upgrade', 'Reset', 'Stash']) {
    const n = NP[k], col = stallCol[k];
    const p = propOf('stall' + k, 70, 46, 35, 42, (gg, ax, ay) => {
      px(gg, '#5a3c20', ax - 25, ay - 31, 4, 32); px(gg, '#5a3c20', ax + 22, ay - 31, 4, 32); px(gg, '#8a6034', ax - 25, ay - 31, 1, 32);
      px(gg, '#7a5530', ax - 24, ay - 12, 49, 9); px(gg, '#9a7040', ax - 24, ay - 12, 49, 2); px(gg, '#5a3c20', ax - 24, ay - 4, 49, 2);
      for (let i = 0; i < 7; i++) { const cx = ax - 28 + i * 8; px(gg, i % 2 ? '#ffffff' : col, cx, ay - 36, 8, 10); px(gg, i % 2 ? '#e8e0d0' : shade(col, -0.25), cx, ay - 28, 8, 2); px(gg, i % 2 ? '#ffffff' : col, cx + 1, ay - 26, 6, 3); }
      px(gg, shade(col, 0.4), ax - 28, ay - 36, 57, 2); px(gg, shade(col, -0.4), ax - 28, ay - 26, 57, 1);
    });
    shadowAt(n.x + 4, n.y - 6, 36, 0.35); addProp(p, n.x, n.y - 6, { sol: [-28, -34, 56, 30], fade: false });
  }
  // ประตูดันเจียน (โค้ดหิน)
  { const G0 = NP.Gate, p = propOf('gate', 90, 80, 45, 76, (gg, ax, ay) => {
      px(gg, '#6a647a', ax - 36, ay - 64, 72, 64); px(gg, '#8a8498', ax - 34, ay - 62, 68, 60); px(gg, '#a8a2b8', ax - 34, ay - 62, 68, 3);
      for (let i = 0; i < 8; i++) px(gg, '#7a748a', ax - 33 + i * 8, ay - 58, 1, 54);
      px(gg, '#6a647a', ax - 36, ay - 68, 72, 6); px(gg, '#a8a2b8', ax - 36, ay - 68, 72, 2); gg.clearRect(ax - 22, ay - 54, 44, 54); px(gg, '#3a3450', ax - 24, ay - 56, 48, 4);
      for (let i = 0; i < 6; i++) { px(gg, '#b99cff', ax - 30, ay - 56 + i * 8, 3, 3); px(gg, '#b99cff', ax + 27, ay - 56 + i * 8, 3, 3); }
      px(gg, '#5a9a4a', ax - 34, ay - 20, 6, 18); px(gg, '#4a8a3a', ax + 30, ay - 16, 4, 14);
    }); shadowAt(G0.x + 6, 142, 50, 0.4); addProp(p, G0.x, 142, { sol: [-36, -10, 72, 10], fade: false }); }
  { const T0 = NP.Tower, p = propOf('tower100', 80, 172, 40, 166, drawTowerProp); shadowAt(T0.x + 8, T0.y - 14, 44, 0.45); addProp(p, T0.x, T0.y - 14, { sol: [-30, -12, 60, 12], fade: true }); }
  // ป้าย, โคม, ถัง, ลัง, โต๊ะปิกนิก, รังผึ้ง, หิน, พุ่มไม้
  const sign = propOf('sign', 24, 28, 12, 26, (gg, ax, ay) => drawSign(gg, ax, ay, '#c89a5a'));
  for (const x of [436, 524]) { shadowAt(x + 2, 168, 10, 0.3); addProp(sign, x, 168); }
  const lantern = propOf('lantern', 14, 36, 7, 34, (gg, ax, ay) => drawLantern(gg, ax, ay));
  for (const [x, y] of [[420, 190], [540, 190], [406, 454], [530, 454], [790, 306], [790, 392]]) { shadowAt(x + 2, y, 8, 0.3); addProp(lantern, x, y, { sol: [-2, -4, 4, 4] }); }
  const barrel = propOf('barrel', 18, 20, 9, 18, (gg, ax, ay) => drawBarrel(gg, ax, ay)), crate = propOf('crate', 20, 20, 10, 18, (gg, ax, ay) => drawCrate(gg, ax, ay));
  for (const k of ['Shop', 'Upgrade', 'Reset', 'Stash']) { const n = NP[k], s = n.x < 480 ? -1 : 1; shadowAt(n.x + s * 48, n.y + 2, 9, 0.3); addProp(barrel, n.x + s * 48, n.y + 2, { sol: [-6, -6, 12, 6] }); shadowAt(n.x + s * 66, n.y + 6, 10, 0.3); addProp(crate, n.x + s * 66, n.y + 6, { sol: [-7, -6, 14, 6] }); }
  const table = propOf('table', 72, 40, 36, 36, (gg, ax, ay) => {
    px(gg, '#6a4524', ax - 30, ay - 6, 5, 8); px(gg, '#6a4524', ax + 25, ay - 6, 5, 8);
    px(gg, '#8a5a2c', ax - 32, ay - 8, 64, 4); px(gg, '#a8763c', ax - 32, ay - 8, 64, 1);
    px(gg, '#8a5a2c', ax - 32, ay - 30, 64, 4); px(gg, '#a8763c', ax - 32, ay - 30, 64, 1);
    px(gg, '#7a4a20', ax - 28, ay - 26, 5, 20); px(gg, '#7a4a20', ax + 23, ay - 26, 5, 20);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) px(gg, (i + j) % 2 ? '#fff4e4' : '#e0503c', ax - 24 + i * 7, ay - 24 + j * 5, 7, 5);
    px(gg, '#e8c86a', ax - 8, ay - 28, 6, 5); px(gg, '#c8402a', ax + 8, ay - 28, 5, 4);
  });
  for (const [x, y] of [[596, 392], [338, 500], [204, 396]]) { shadowAt(x + 4, y, 36, 0.35); addProp(table, x, y, { sol: [-30, -14, 60, 12] }); }
  const hive = propOf('hive', 26, 44, 13, 42, (gg, ax, ay) => {
    px(gg, '#6a4524', ax - 8, ay - 14, 3, 14); px(gg, '#6a4524', ax + 5, ay - 14, 3, 14); px(gg, '#8a5a2c', ax - 10, ay - 16, 20, 3);
    ell(gg, '#c8801c', ax, ay - 28, 9, 11); ell(gg, '#f0b830', ax - 1, ay - 29, 8, 10); ell(gg, '#ffd860', ax - 3, ay - 33, 3, 4);
    for (let i = 0; i < 4; i++) px(gg, '#a86a14', ax - 8 + (i % 2), ay - 36 + i * 5, 16 - (i % 2) * 2, 1);
    ell(gg, '#3a2410', ax, ay - 22, 3, 3);
  });
  shadowAt(782, 236, 14, 0.35); addProp(hive, 780, 236, { sol: [-8, -6, 16, 6] });
  const rock = propOf('rockG', 26, 18, 13, 16, (gg, ax, ay) => drawRock(gg, ax, ay, 1.3, '#9aa09a'));
  for (const [x, y] of [[118, 300], [696, 360], [560, 420], [770, 480], [250, 120]]) { shadowAt(x + 2, y, 12, 0.3); addProp(rock, x, y, { sol: [-8, -6, 16, 6] }); }
  for (let i = 0; i < 26; i++) {
    const x = R(40, 800), y = R(150, H - 20), n = Math.floor(rng() * 3); const p = bushProp(['#2f9a3a', '#3fa63e', '#d86a8a'][n], ['#66cc4e', '#86dc4a', '#ffa0c0'][n], 0.9 + rng() * 0.5);
    if (Math.hypot(x - TX, (y - TY) * 1.8) < 140) continue; if (x > 800 && x < 940) continue; if (NP && Object.values(NP).some(o => Math.hypot(o.x - x, o.y - y) < 46)) continue;
    shadowAt(x + 2, y, 14, 0.3); addProp(p, x, y);
  }
  return c;
}

// ---------- ดันเจียน ----------
// เขาวงกต: ตารางห้อง สุ่มทางเชื่อมแบบ spanning tree (ไปได้ทุกห้องแน่นอน) แล้วเปิดทางลัดเพิ่ม
const WALL_T = 26, WALL_B = 76, WALK_Y0 = 82, MC = 5, MR = 4, CW = 320, CH = 240, WV = 20, WH = 34, GAP = 100;
const DW = MC * CW, RH = WALL_B + MR * CH, CELLS = MC * MR;
const cellAt = (x, y) => clamp(Math.floor(x / CW), 0, MC - 1) + clamp(Math.floor((y - WALL_B) / CH), 0, MR - 1) * MC;
const cellMid = i => ({ x: (i % MC) * CW + CW / 2, y: WALL_B + Math.floor(i / MC) * CH + (CH - WH) / 2 });
function buildMaze() {
  const links = Array.from({ length: CELLS }, () => ({})), start = Math.floor(Math.random() * MR) * MC;
  const nbs = i => { const c = i % MC, o = []; if (c > 0) o.push(i - 1); if (c < MC - 1) o.push(i + 1); if (i >= MC) o.push(i - MC); if (i < CELLS - MC) o.push(i + MC); return o; };
  const join = (a, b) => {
    if (links[a][b]) return; const lo = Math.min(a, b), m = cellMid(lo), side = Math.abs(a - b) === 1;
    const d = side ? { x: (lo % MC + 1) * CW, y: m.y + rnd(-34, 34), side } : { x: m.x + rnd(-70, 70), y: WALL_B + (Math.floor(lo / MC) + 1) * CH - WH / 2, side };
    links[a][b] = links[b][a] = d;
  };
  const seen = new Set([start]), st = [start];
  while (st.length) { const i = st[st.length - 1], o = nbs(i).filter(n => !seen.has(n)); if (!o.length) { st.pop(); continue; } const n = pick(o); join(i, n); seen.add(n); st.push(n); }
  for (let k = 0; k < 5; k++) { const i = Math.floor(Math.random() * CELLS); join(i, pick(nbs(i))); }
  const M = { links, start };
  // วงแหวน: คนละห้อง ไม่ใช่ห้องเริ่ม และกระจายห่างกัน
  const d0 = mazeDist(M, start), cand = [...Array(CELLS).keys()].filter(i => d0[i] >= 2), rings = [];
  while (rings.length < RINGS) { let best = -1, bs = -1; for (const i of cand) { if (rings.includes(i)) continue; const sc = Math.min(9, ...rings.map(r => Math.abs(r % MC - i % MC) + Math.abs(Math.floor(r / MC) - Math.floor(i / MC)))) + Math.random() * 1.5; if (sc > bs) { bs = sc; best = i; } } rings.push(best); }
  M.rings = rings; return M;
}
function mazeDist(M, from) { const d = Array(CELLS).fill(99), q = [from]; d[from] = 0; while (q.length) { const i = q.shift(); for (const k in M.links[i]) if (d[k] === 99) { d[k] = d[i] + 1; q.push(+k); } } return d; }
// กำแพงทั้งหมดของผัง: v = แนวตั้ง, h = แนวนอน
function mazeWalls(M) {
  const o = [];
  for (let i = 0; i < CELLS; i++) {
    const c = i % MC, x0 = c * CW, y0 = WALL_B + Math.floor(i / MC) * CH;
    if (c < MC - 1) { const X = x0 + CW - WV / 2, d = M.links[i][i + 1]; if (!d) o.push({ x: X, y: y0, w: WV, h: CH, v: true }); else { o.push({ x: X, y: y0, w: WV, h: d.y - GAP / 2 - y0, v: true, end: true }); const a = d.y + GAP / 2; o.push({ x: X, y: a, w: WV, h: y0 + CH - a, v: true }); } }
    if (i < CELLS - MC) { const Y = y0 + CH - WH, d = M.links[i][i + MC]; if (!d) o.push({ x: x0, y: Y, w: CW, h: WH }); else { o.push({ x: x0, y: Y, w: d.x - GAP / 2 - x0, h: WH }); const a = d.x + GAP / 2; o.push({ x: a, y: Y, w: x0 + CW - a, h: WH }); } }
  }
  return o;
}
function buildDungeonBackground(stage, maze) {
  const z = zoneOf(stage), W = DW;
  const c = mkCanvas(W, RH), g = c.getContext('2d'), rng = seeded(stage * 977 + 13 + maze.start * 31);
  px(g, z.sky, 0, 0, W, RH);
  if (z.id === 'Forest') meadow(g, W, RH, WALL_B - 6, rng, shade(z.g1, -0.12));
  else { floorTiles(g, W, WALL_B - 6, RH, z.g1, z.g2, rng, shade(z.g2, -0.14)); }
  for (let i = 0; i < W * RH / 7000; i++) {
    const x = rng() * W, y = WALK_Y0 + rng() * (RH - WALK_Y0 - 14);
    if (z.id === 'Crystal') { px(g, shade(z.deco, 0.1), x, y, 7 + rng() * 9, 1); px(g, '#fff', x + 2, y, 1, 1); }
    else if (z.id === 'Desert') { px(g, shade(z.g2, -0.13), x, y, 10 + rng() * 14, 1); px(g, shade(z.g2, 0.12), x + 1, y - 1, 8, 1); }
    else if (z.id === 'Ice') { px(g, '#ffffff', x, y, 4 + rng() * 8, 2); px(g, shade(z.wall, 0.3), x + 3, y + 3, 6 + rng() * 6, 1); px(g, shade(z.wall, 0.3), x + 7, y + 4, 1, 4); }
    else if (rng() < 0.2) flowerSpray(g, rng, x, y, 3, 8);
  }
  brickBand(g, 0, WALL_T, W, WALL_B - WALL_T, z.wall, z.wallTop);
  px(g, z.sky, 0, 0, W, WALL_T);
  px(g, shade(z.g2, -0.35), 0, RH - 6, W, 6); px(g, shade(z.g2, -0.2), 0, RH - 8, W, 2);
  for (let x = 40; x < W; x += 95 + rng() * 40) {
    if (z.id === 'Ice') { for (let k = 0; k < 4; k++) { px(g, '#e8f6ff', x + k * 4, 54, 3, 5 + (k % 2) * 4); px(g, '#a3c9ec', x + k * 4 + 1, 58, 1, 4); } }
    else if (z.id === 'Forest') { px(g, '#2f7a30', x, WALL_T + 2, 3, 30 + rng() * 14); px(g, '#58b04a', x + 3, WALL_T + 2, 2, 26); for (let k = 0; k < 6; k++) px(g, '#3f8f3a', x - 2 + (k % 2) * 4, WALL_T + 8 + k * 6, 4, 3); }
    else drawTorch(g, x, 40);
  }
  const deco = (x, y, s, top) => {
    if (z.id === 'Forest') { const pal = top && rng() < 0.2 ? 'autumn' : rng() < 0.4 ? 'lime' : 'green', p = oakProp(pal, top ? 0.9 : 0.6, pal); softShadow(g, x + 4, y + 2, 18 * s, 6 * s, 0.35); stamp(g, p, x, y); }
    else if (z.id === 'Crystal') { const col = pick(['#d6a8ff', '#a8e0ff', '#ffa8e0']); const p = propOf('cr' + col + s.toFixed(1), 60, 56, 30, 52, (gg, ax, ay) => drawCrystal(gg, ax, ay, s, col)); softShadow(g, x + 2, y + 2, 14 * s, 5 * s, 0.35); stamp(g, p, x, y); }
    else if (z.id === 'Desert') { const cac = rng() < 0.55, p = propOf('ds' + cac + s.toFixed(1), 50, 52, 25, 48, (gg, ax, ay) => (cac ? drawCactus(gg, ax, ay, s) : drawPillar(gg, ax, ay, '#d6ac62'))); softShadow(g, x + 2, y + 2, 12 * s, 4 * s, 0.3); stamp(g, p, x, y); }
    else { const p = propOf('ic' + s.toFixed(1), 50, 54, 25, 50, (gg, ax, ay) => drawIce(gg, ax, ay, s)); softShadow(g, x + 2, y + 2, 12 * s, 4 * s, 0.3); stamp(g, p, x, y); }
  };
  for (let x = 24; x < W; x += 44 + rng() * 46) deco(x, WALL_B + 4, 0.85 + rng() * 0.3, true);
  for (let x = 30; x < W; x += 64 + rng() * 80) deco(x, RH - 2, 0.7 + rng() * 0.25, false);
  // กำแพงเขาวงกต
  const walls = mazeWalls(maze), cap = z.wallTop, capD = shade(cap, -0.25), capL = shade(cap, 0.3), line = shade(z.wall, -0.5);
  for (const w of walls) { g.globalAlpha = 0.22; px(g, '#101828', w.x + 3, w.y + (w.v ? 6 : WH), w.w + 3, w.v ? w.h : 7); g.globalAlpha = 1; }
  for (const w of walls) if (!w.v) {
    brickBand(g, w.x, w.y + 12, w.w, WH - 12, z.wall, z.wallTop); px(g, cap, w.x, w.y, w.w, 13); px(g, capL, w.x, w.y, w.w, 2); px(g, capD, w.x, w.y + 11, w.w, 2); px(g, line, w.x, w.y - 1, w.w, 1); px(g, line, w.x, w.y + WH, w.w, 1);
    px(g, line, w.x - 1, w.y, 1, WH); px(g, line, w.x + w.w, w.y, 1, WH);
  }
  for (const w of walls) if (w.v) {
    const f = w.end ? 18 : 0, h = w.h - f; px(g, line, w.x - 1, w.y - 1, w.w + 2, w.h + 2); px(g, cap, w.x, w.y, w.w, h); px(g, capL, w.x, w.y, 2, h); px(g, capD, w.x + w.w - 3, w.y, 3, h);
    for (let y = w.y + 10; y < w.y + h - 4; y += 16) px(g, capD, w.x + 3, y, w.w - 7, 1);
    if (f) brickBand(g, w.x, w.y + h, w.w, f, z.wall, z.wallTop);
  }
  px(g, cap, 0, WALL_B, 10, RH); px(g, capD, 8, WALL_B, 3, RH); px(g, cap, W - 10, WALL_B, 10, RH); px(g, capD, W - 11, WALL_B, 3, RH);
  // ของตกแต่งมุมห้อง
  for (let i = 0; i < CELLS; i++) for (const sd of [0, 1]) if (rng() < 0.6) {
    const x = (i % MC) * CW + (sd ? CW - 38 : 38), y = WALL_B + Math.floor(i / MC) * CH + 50 + rng() * 6;
    if (z.id === 'Forest' && rng() < 0.6) { const p = bushProp('#3fa63e', '#86dc4a', 1.1); softShadow(g, x + 2, y + 2, 14, 5, 0.3); stamp(g, p, x, y); } else if (y - 60 > WALL_B || z.id !== 'Forest') deco(x, y, 0.8, false);
  }
  return c;
}
function buildSolids(M) { return mazeWalls(M).map(w => ({ x: w.x, y: w.y, w: w.w, h: w.h })); }
