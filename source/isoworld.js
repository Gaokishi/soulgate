// ===================== ฉาก isometric: พื้น/กำแพง/บ้าน สร้างเป็นพิกเซลจากโมเดลบล็อก (มองลงมาเฉียง 45 องศา) =====================
const RGBC = {}; const rgbTr = c => RGBC[c] || (RGBC[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
const pack = c => { const p = rgbTr(c); return (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0; };
const NT = new Float32Array(1024); { const r = seeded(4242); for (let i = 0; i < 40; i++) r(); for (let i = 0; i < 1024; i++) NT[i] = r(); }
const nh = (x, y) => NT[(x * 73 + y * 179 + ((x * y) & 255)) & 1023];
function vno(x, y) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (nh(X, Y) * (1 - a) + nh(X + 1, Y) * a) * (1 - b) + (nh(X, Y + 1) * (1 - a) + nh(X + 1, Y + 1) * a) * b; }
const voidCol = z => shade(z.wall, -0.8);
// โมเดลบล็อก -> ภาพพิกเซล: fn(x,y,z) คืนสีหรือ 0 ; แสงมาจากซ้ายบน (บนสว่าง ซ้ายปกติ ขวาเข้ม)
function vox(w, d, h, fn, o) {
  o = o || {}; const ax = Math.ceil(d * IA) + 1, ay = h + 1, W = ax + Math.ceil(w * IA) + 1, H = Math.ceil((w + d) * IB + h) + 2, c = mkCanvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), q = im.data, own = new Int16Array(W * H).fill(-1);
  for (let py = 0; py < H; py++) for (let px1 = 0; px1 < W; px1++) {
    const D = (px1 + 0.5 - ax) / IA, sy = py + 0.5 - ay, a = (h + sy) / IB, b = 2 * w - D, e = 2 * d + D; let S = Math.min(a, b, e) - 0.01, face = S > a - 0.1 ? 0 : S > b - 0.1 ? 2 : 1; const lo = Math.max(Math.abs(D), sy / IB); let ox = -1, oy = -1, oz = -1;
    for (; S > lo; S -= 0.7) {
      const x = Math.floor((S + D) / 2), y = Math.floor((S - D) / 2), z = Math.floor(S * IB - sy); if (x === ox && y === oy && z === oz) continue;
      if (x < 0 || y < 0 || z < 0) break; if (ox >= 0) face = z !== oz ? 0 : x !== ox ? 2 : 1; ox = x; oy = y; oz = z; if (x >= w || y >= d || z >= h) continue;
      const cl = fn(x, y, z); if (!cl) continue; const i = py * W + px1; own[i] = o.axis === 'y' ? y : x; if ((face === 2 && o.noR && x === w - 1) || (face === 1 && o.noL && y === d - 1)) break;
      const p = rgbTr(cl), m = face === 0 ? 1.12 : face === 1 ? 0.98 : 0.74, j = i * 4; q[j] = Math.min(255, p[0] * m); q[j + 1] = Math.min(255, p[1] * m); q[j + 2] = Math.min(255, p[2] * (face === 2 ? 0.8 : m)); q[j + 3] = 255; break;
    }
  }
  g.putImageData(im, 0, 0); return { c, own, W, H, ax, ay };
}
const voxCache = {};
// วางโมเดลบล็อกลงฉาก แบ่งเป็นท่อนตามแนวยาวเพื่อเรียงหน้า/หลังกับตัวละครได้ถูกต้อง
function voxProp(list, key, x, y, w, d, h, fn, o) {
  o = o || {}; const ax2 = o.axis || 'x', n = o.n || 1; let m = voxCache[key];
  if (!m) {
    const v = vox(w, d, h, fn, { axis: ax2 }), full = epx2(outlined(v.c, '#1c1830')), L = (ax2 === 'x' ? w : d) / n; m = voxCache[key] = { ax: v.ax + 1, ay: v.ay + 1, w: v.W + 2, h: v.H + 2, im: [] };
    if (n === 1) m.im.push(full); else {
      const src = full.getContext('2d').getImageData(0, 0, full.width, full.height), at = (X, Y) => (X >= 0 && Y >= 0 && X < v.W && Y < v.H ? v.own[Y * v.W + X] : -1), who = new Int8Array(m.w * m.h).fill(-1);
      for (let Y = 0; Y < m.h; Y++) for (let X = 0; X < m.w; X++) { let q = at(X - 1, Y - 1); if (q < 0) q = Math.max(at(X, Y - 1), at(X - 2, Y - 1), at(X - 1, Y), at(X - 1, Y - 2)); who[Y * m.w + X] = q < 0 ? -1 : Math.min(n - 1, Math.floor(q / L)); }
      for (let i = 0; i < n; i++) { const c = mkCanvas(full.width, full.height), g = c.getContext('2d'), im = g.createImageData(full.width, full.height); for (let Y = 0; Y < full.height; Y++) for (let X = 0; X < full.width; X++) if (who[(Y >> 1) * m.w + (X >> 1)] === i) { const j = (Y * full.width + X) * 4; im.data.set(src.data.subarray(j, j + 4), j); } g.putImageData(im, 0, 0); m.im.push(c); }
    }
  }
  const X = Math.round(isoX(x, y)) - m.ax, Y = Math.round(isoY(x, y)) - m.ay, g = { fade: o.fade !== false, key: x + y + (w + d) / 2, box: [X + 6, Y, X + m.w - 6, Y + m.h - (w + d) * IB * 0.5] };
  for (let i = 0; i < n; i++) { const L = 1 / n, k = ax2 === 'x' ? x + w * (i + 0.5) * L + y + d / 2 : x + w / 2 + y + d * (i + 0.5) * L; list.push({ img: m.im[i], X, Y, w: m.w, h: m.h, k, g, pre: o.pre && i === (o.preAt || 0) ? o.pre : null, post: i === n - 1 ? o.post : null }); }
  return g;
}
function spProp(list, p, x, y, o) { const X = Math.round(isoX(x, y)) - p.ax, Y = Math.round(isoY(x, y)) - p.ay; list.push({ img: p.img, X, Y, w: p.w, h: p.h, k: x + y, fade: (!o || o.fade !== false) && p.h > 40, key: x + y, box: [X + p.w * 0.12, Y, X + p.w * 0.88, Y + p.h - 6] }); }
const isoShadow = (g, x, y, r, a) => { const X = isoX(x, y), Y = isoY(x, y); g.save(); g.translate(X, Y); g.scale(1, IB / IA); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(10,20,24,' + a + ')'); q.addColorStop(0.6, 'rgba(10,20,24,' + a * 0.6 + ')'); q.addColorStop(1, 'rgba(10,20,24,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
function isoCanvas(x0, y0, x1, y1) { const c = mkCanvas(Math.ceil(x1 - x0), Math.ceil(y1 - y0)), g = c.getContext('2d'); c.ox = Math.floor(x0); c.oy = Math.floor(y0); g.translate(-c.ox, -c.oy); return [c, g]; }
const planeOn = (g, f) => { g.save(); g.transform(IA, IB, -IA, IB, 0, 0); f(); g.restore(); };
// ทาพื้นทีละพิกเซลด้วยพิกัดโลกจริง ภาพจึงคมไม่เบลอ
function paintFloor(c, F, col) {
  const W = c.width, H = c.height, g = c.getContext('2d'), im = g.createImageData(W, H), o = new Uint32Array(im.data.buffer);
  for (let py = 0; py < H; py++) { const v = (py + 0.5 + c.oy) / IB; for (let q = 0; q < W; q++) { const u = (q + 0.5 + c.ox) / IA, x = (u + v) / 2, y = (v - u) / 2; if (x >= F[0] && x < F[2] && y >= F[1] && y < F[3]) o[py * W + q] = col(x, y, q, py); } }
  g.putImageData(im, 0, 0);
}
function flagstone(z, S) { // แผ่นหินปูพื้นสลับแถว ขอบมีแสง/เงา บางแผ่นแตก
  const b = [-0.13, -0.05, 0, 0.05, 0.12].map(q => pack(shade(q < 0 ? z.g2 : z.g1, q))), jt = pack(shade(z.g2, -0.46)), hi = pack(shade(z.g1, 0.3)), lo = pack(shade(z.g2, -0.26)), sp = pack(shade(z.g2, -0.18));
  return (x, y, q, p) => { const r = Math.floor(y / S), X = x + (r & 1) * S * 0.5, t = Math.floor(X / S), u = X - t * S, v = y - r * S, n = nh(t, r * 3 + 1); if (u < 1.3 || v < 1.3) return jt; if (u < 2.7 || v < 2.7) return hi; if (u > S - 1.6 || v > S - 1.6) return lo; if (n > 0.8 && Math.abs(u - v * (n - 0.5) * 2 - S * 0.25 - nh(Math.floor(v / 4), t) * 5) < 0.8) return jt; if (nh(q >> 1, p) > 0.955) return sp; return b[Math.floor(n * 4.99)]; };
}
function zoneFloor(z) {
  const st = flagstone(z, 40), P4 = a => a.map(pack), id = z.id;
  const pal = id === 'Forest' ? P4([shade(z.g2, -0.3), shade(z.g2, -0.2), shade(z.g1, -0.12), shade(z.g1, -0.03), shade(z.g1, 0.07)]) : id === 'Desert' ? P4([shade(z.g2, -0.17), shade(z.g2, -0.08), z.g2, z.g1, shade(z.g1, 0.16)]) : id === 'Ice' ? P4([shade(z.g2, -0.17), shade(z.g2, -0.07), z.g1, '#eef8ff', '#ffffff']) : P4([shade(z.g2, -0.42), shade(z.g2, -0.35), shade(z.g2, -0.27), shade(z.g2, -0.2), shade(z.g1, -0.1)]);
  const stz = id === 'Forest' ? flagstone(Object.assign({}, z, { g1: '#a8b09a', g2: '#98a28c' }), 40) : st, thr = { Forest: 0.36, Desert: 0.5, Ice: 0.53, Crystal: 0.6 }[id], edge = pack(shade(id === 'Forest' ? '#5a7a3a' : z.g2, -0.3));
  return (x, y, q, p) => {
    const m = vno(x / 92, y / 92) * 0.62 + vno(x / 31 + 40, y / 31) * 0.38 + (nh(q, p) - 0.5) * 0.035; if (m < thr - 0.012) return stz(x, y, q, p); if (m < thr) return edge;
    let n = vno(x / 23, y / 23) * 0.7 + nh(q >> 1, p) * 0.3; if (id === 'Desert') n = n * 0.55 + 0.45 * (0.5 + 0.5 * Math.sin((x + y * 0.35) * 0.42 + vno(x / 50, y / 50) * 14)); return pal[clamp(Math.floor(n * 5.4 - 0.2), 0, 4)];
  };
}
// ---------- กำแพงอิฐ ----------
const WALLH = 30;
function wallTex(z, w, d, h, sd) {
  const a = z.wall, js = shade(a, -0.42), hs = shade(a, 0.14), cap = z.wallTop, capL = shade(cap, 0.32), capD = shade(cap, -0.22), drip = z.id === 'Forest' ? '#5fae48' : z.id === 'Ice' ? '#f4fbff' : z.id === 'Crystal' ? '#c8a4ff' : '#f0d490', dk = { Forest: 11, Ice: 8, Crystal: 0, Desert: 3 }[z.id];
  return (x, y, z1) => {
    const al = x === w - 1 && y !== d - 1 ? y : x, t = h - 1 - z1; if (dk && t >= 1 && t < 2 + nh((al >> 1) + sd * 7, 9) * dk) return drip;
    if (t < 5) { if (t === 4) return js; if (t === 0) return al % 24 === 0 ? capD : nh(x >> 1, y >> 1) > 0.86 ? capL : cap; return t === 1 ? capL : cap; }
    const r = z1 >> 3, u = (al + (r & 1) * 6) % 12; if (z1 % 8 === 0 || u === 0) return js; if (z1 % 8 === 7) return hs; const n = nh(((al + (r & 1) * 6) / 12 | 0) + sd * 5, r + 3); return z.id === 'Crystal' && n > 0.93 ? '#d6a8ff' : n > 0.66 ? shade(a, 0.07) : n < 0.25 ? shade(a, -0.12) : a;
  };
}
let wallC = {}, wallCz = '';
function wallImg(z, w, d, h, noR, noL, sd) { if (wallCz !== z.name) { wallC = {}; wallCz = z.name; } const k = [w, d, h, noR ? 1 : 0, noL ? 1 : 0, sd].join(); if (!wallC[k]) { const v = vox(w, d, h, wallTex(z, w, d, h, sd), { noR, noL }); wallC[k] = v; } return wallC[k]; }
function wallRun(z, w, h, put) { // แบ่งกำแพงเป็นท่อนละ 24
  const L = 24, len = w.v ? w.h : w.w, T = w.v ? w.w : w.h; for (let a = 0, i = 0; a < len - 0.5; a += L, i++) { const l = Math.round(Math.min(L, len - a)), last = a + L >= len - 0.5; if (l < 1) break; const v = w.v ? wallImg(z, T, l, h, false, !last, i % 3) : wallImg(z, l, T, h, !last, false, i % 3), x = w.v ? w.x : w.x + a, y = w.v ? w.y + a : w.y; put(v, x, y, w.v ? T : l, w.v ? l : T); }
}
function wallProps(list, z, w) { wallRun(z, w, WALLH, (v, x, y, a, b) => { const X = Math.round(isoX(x, y)) - v.ax, Y = Math.round(isoY(x, y)) - v.ay; list.push({ img: v.c, X, Y, w: v.W, h: v.H, k: x + y + (a + b) / 2, fade: true, key: x + y + (a + b) / 2, box: [X - 10, Y - 4, X + v.W + 10, Y + v.H - 4] }); }); }
const TORCHC = { Forest: '#ff9a3a', Crystal: '#ff8af0', Desert: '#ffb040', Ice: '#ffb060' };
function isoRoom(z, F, floor, inner) { // ห้องใหญ่: พื้น + กำแพงหลังสองด้าน + ขอบหน้าผา
  const BH = 66, [x0, y0, x1, y1] = F, [c, g] = isoCanvas(isoX(x0 - 24, y1) - 4, isoY(x0, y0) - BH - 26, isoX(x1, y0 - 24) + 4, isoY(x1, y1) + 44); paintFloor(c, F, floor);
  g.imageSmoothingEnabled = false; if (inner) inner(g);
  planeOn(g, () => { for (const [a, l] of [[0.2, 22], [0.22, 9]]) { g.fillStyle = 'rgba(8,10,28,' + a + ')'; g.fillRect(x0, y0, x1 - x0, l); g.fillRect(x0, y0, l, y1 - y0); } });
  const put = (v, x, y) => g.drawImage(v.c, Math.round(isoX(x, y)) - v.ax, Math.round(isoY(x, y)) - v.ay);
  wallRun(z, { x: x0 - 20, y: y0 - 20, w: 20, h: y1 - y0 + 20, v: true }, BH, put); wallRun(z, { x: x0, y: y0 - 20, w: x1 - x0, h: 20 }, BH, put);
  // หน้าผาด้านหน้า จางลงสู่ความมืด
  const cl = shade(z.wall, -0.3), cd = shade(z.wall, -0.5), X = (x, y, d) => [isoX(x, y), isoY(x, y) + d], poly = (co, p) => { g.fillStyle = co; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.fill(); };
  for (let i = 0; i < 5; i++) { const a = i * 8, b = a + 8.6, q = -i * 0.17; poly(shade(cl, q), [X(x0, y1, a), X(x1, y1, a), X(x1, y1, b), X(x0, y1, b)]); poly(shade(cd, q), [X(x1, y1, a), X(x1, y0, a), X(x1, y0, b), X(x1, y1, b)]); }
  g.fillStyle = shade(z.wallTop, 0.25); for (let x = x0; x < x1; x += 1) g.fillRect(Math.floor(isoX(x, y1)), Math.floor(isoY(x, y1)) - 1, 2, 2); for (let y = y0; y < y1; y += 1) g.fillRect(Math.floor(isoX(x1, y)), Math.floor(isoY(x1, y)) - 1, 2, 2);
  G.torch = []; const tor = (x, y) => { const X1 = Math.round(isoX(x, y)), Y1 = Math.round(isoY(x, y)) - 38; px(g, '#2a2230', X1 - 1, Y1, 3, 10); px(g, '#6a5a4a', X1 - 4, Y1 - 2, 9, 3); px(g, '#c89a5a', X1 - 4, Y1 - 2, 9, 1); G.torch.push([X1, Y1 - 2, TORCHC[z.id]]); };
  for (let x = x0 + 70; x < x1 - 20; x += 160) tor(x, y0 + 1); for (let y = y0 + 70; y < y1 - 20; y += 160) tor(x0 + 1, y);
  return c;
}
function buildMazeIso(stage, M) {
  const z = zoneOf(stage), F = [8, 78, DW - 8, RH - 6], rng = seeded(stage * 977 + 13 + M.start * 31), walls = mazeWalls(M); G.props = [];
  const decos = []; for (let i = 0; i < CELLS; i++) for (const [ex, ey] of [[36, 34], [CW - 38, 34], [36, 172], [CW - 38, 172]]) if (rng() < 0.42) decos.push([(i % MC) * CW + ex + rng() * 8, WALL_B + Math.floor(i / MC) * CH + ey + rng() * 8, rng()]);
  const bg = isoRoom(z, F, zoneFloor(z), g => {
    planeOn(g, () => { for (const w of walls) for (const [a, l] of [[0.2, 15], [0.24, 6]]) { g.fillStyle = 'rgba(8,10,28,' + a + ')'; g.fillRect(w.x, w.y + w.h, w.w, l); g.fillRect(w.x + w.w, w.y, l, w.h); } });
    const n = z.id === 'Forest' ? 5200 : 700; for (let i = 0; i < n; i++) { const x = 20 + rng() * (DW - 40), y = 90 + rng() * (RH - 110), X = Math.round(isoX(x, y)), Y = Math.round(isoY(x, y)); if (z.id === 'Forest') { px(g, shade(z.g2, -0.34), X, Y - 3, 1, 4); px(g, shade(z.g1, 0.22), X + 1, Y - 4, 1, 4); px(g, shade(z.g2, -0.22), X + 2, Y - 2, 1, 3); if (i % 16 === 0) flowerSpray(g, rng, X, Y, 3, 7); } else if (z.id === 'Desert') { px(g, shade(z.g2, -0.35), X, Y, 3, 2); px(g, shade(z.g1, 0.35), X, Y - 1, 2, 1); } else if (z.id === 'Ice') { px(g, '#ffffff', X, Y, 2, 1); if (i % 7 === 0) { px(g, '#8cc0e8', X, Y - 5, 2, 6); px(g, '#ffffff', X, Y - 6, 1, 4); } } else { px(g, z.deco, X, Y - 3, 2, 4); px(g, '#ffffff', X, Y - 3, 1, 1); } }
    for (const [x, y] of decos) isoShadow(g, x + 3, y + 1, 20, 0.45);
  });
  for (const w of walls) wallProps(G.props, z, w);
  for (const [x, y, r] of decos) {
    let p; const s = 0.85 + (r * 7 % 1) * 0.25;
    if (z.id === 'Forest') { const pal = r < 0.2 ? 'autumn' : r < 0.5 ? 'lime' : 'green'; p = r > 0.72 ? bushProp('#3fa63e', '#86dc4a', 1.1) : oakProp(pal, 0.8, pal); } else if (z.id === 'Crystal') { const col = ['#d6a8ff', '#a8e0ff', '#ffa8e0'][Math.floor(r * 3)], q = s > 0.97 ? 1.2 : 0.9; p = propOf('cr' + col + q.toFixed(1), 60, 56, 30, 52, (gg, ax, ay) => drawCrystal(gg, ax, ay, q, col)); } else if (z.id === 'Desert') { const cac = r < 0.5; p = propOf('ds' + cac + '1.0', 50, 52, 25, 48, (gg, ax, ay) => (cac ? drawCactus(gg, ax, ay, 1) : drawPillar(gg, ax, ay, '#d6ac62'))); } else { const q = s > 0.97 ? 1.1 : 0.9; p = propOf('ic' + q.toFixed(1), 50, 54, 25, 50, (gg, ax, ay) => drawIce(gg, ax, ay, q)); }
    spProp(G.props, p, x, y);
  }
  return bg;
}
function buildTowerIso(f) {
  const z = towerZone(f), F = [12, 88, TOWER.w - 12, TOWER.h - 12], col = towerCol(f), st = flagstone(z, 36), cx = TOWER.w / 2, cy = 310; G.props = [];
  const A = pack(shade(z.g1, 0.12)), B = pack(shade(z.g2, -0.05)), C = pack(shade(col, -0.25)), D = pack(shade(z.wall, -0.4)), A2 = pack(shade(z.g1, 0.04));
  const bg = isoRoom(z, F, (x, y, q, p) => { const r = Math.hypot(x - cx, y - cy); if (r > 196) return st(x, y, q, p); if (r > 193) return D; if (r > 186) return C; if (r > 184) return D; if (r > 158) return ((Math.atan2(y - cy, x - cx) * 12 / 3.1416 + 24) % 1) < 0.08 ? D : B; if (r > 156) return D; return nh(q >> 1, p) > 0.9 ? A2 : A; }, g => { planeOn(g, () => { g.globalAlpha = 0.5; g.imageSmoothingEnabled = true; g.drawImage(vCircle(col, 4), cx - 154, cy - 154, 308, 308); g.globalAlpha = 1; }); g.imageSmoothingEnabled = false; for (const [x, y] of TOWER_PIL) isoShadow(g, x + 6, y + 2, 38, 0.55); });
  const a = z.wall, js = shade(a, -0.4), cap = z.wallTop, key = 'pil' + z.name;
  for (const [x, y] of TOWER_PIL) voxProp(G.props, key, x - 15, y - 15, 30, 30, 82, (X, Y, Z) => { const dx = X - 14.5, dy = Y - 14.5, r = Math.hypot(dx, dy); if (Z < 6 || Z > 75) return Z === 5 || Z === 81 ? shade(cap, 0.25) : cap; if (Z < 10 || Z > 71) return r < 13.5 ? GOLD : 0; if (r > 10.6) return 0; if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 2.6 && Z > 34 && Z < 52) return Z > 47 ? '#ffffff' : col; return Z % 12 === 0 ? js : (Math.round(Math.atan2(dy, dx) * 4) & 1 ? a : shade(a, 0.1)); });
  return bg;
}
// ---------- เมือง ----------
function townHouse(list, id, x, y, w, d, h, wall, roof) {
  const D = d + 8, W = w + 8, beam = '#6a4524', fr = '#4a2e16', dx0 = Math.round(w * 0.5) - 6; const rl = shade(roof, 0.14), rd = shade(roof, -0.3);
  const win = (u, z, a, b) => { if (u < a || u >= a + 12 || z < b || z >= b + 13) return 0; const p = u - a, q = z - b; if (p === 0 || p === 11 || q === 0 || q === 12 || p === 6 || q === 6) return fr; return q > 6 ? '#fff2b8' : '#ffe08a'; };
  voxProp(list, 'ihouse' + id, x - 4, y - 4, W, D, h + 38, (X, Y, z) => {
    const a = X - 4, b = Y - 4, ins = a >= 0 && a < w && b >= 0 && b < d, k = 1 - Math.abs(Y + 0.5 - D / 2) / (D / 2), rz = h + k * 26;
    if (a > w - 17 && a < w - 8 && b > 7 && b < 16 && z < h + 34) { if (z >= rz) return z > h + 30 ? '#4a4050' : (z % 4 === 0 ? '#5e586c' : '#8a8090'); }
    if (z < rz && z >= rz - 5) { const t = Math.floor(Math.abs(Y + 0.5 - D / 2)); if (k > 0.94) return shade(roof, 0.42); return t % 5 === 0 ? rd : (X + (Math.floor(t / 5) & 1) * 4) % 8 === 0 ? shade(roof, -0.16) : t % 5 === 1 ? rl : roof; }
    if (!ins) return 0; if (z >= h) return z < rz ? (Math.abs(b - d / 2) < 1.5 || z === h ? beam : wall) : 0;
    if (z < 8) return z === 7 ? '#a8a2b8' : (z % 4 === 0 || (X + Y) % 9 === 0 ? '#5e586c' : '#8a8498');
    if (b === d - 1) { if (a >= dx0 && a < dx0 + 13 && z < 32) return a === dx0 || a === dx0 + 12 || z === 31 ? fr : a === dx0 + 9 && z === 18 ? '#ffd060' : (a - dx0) % 4 === 0 ? '#5a3820' : '#7a5030'; const q = win(a, z, 6, 18) || win(a, z, w - 18, 18); if (q) return q; if (a < 3 || a >= w - 3 || z > h - 4 || (z >= 13 && z < 15)) return beam; return (a * 7 + z * 3) % 41 === 0 ? shade(wall, -0.1) : wall; }
    if (a === w - 1) { const q = win(b, z, Math.round(d / 2) - 6, 18); if (q) return q; if (b < 3 || z > h - 4 || (z >= 13 && z < 15)) return beam; }
    return wall;
  }, { n: 2 });
}
let LAMPS = [], TOWN_PATHS = [];
function buildTownIso() {
  const M = 720, W = TOWN.w, H = TOWN.h, NP = TOWN_NPCS, rng = seeded(77), R = (a, b) => a + rng() * (b - a), fl = mkCanvas(W + M * 2, H + M * 2), f = fl.getContext('2d'); TOWN_PROPS = []; TOWN_SOLIDS = []; LAMPS = [];
  // ระบายพื้นราบก่อน (หญ้า แม่น้ำ ทางดิน สะพาน) แล้วฉายลงมุมเฉียง
  px(f, '#6cc84a', 0, 0, fl.width, fl.height); for (let i = 0; i < 720; i++) { const x = rng() * fl.width, y = rng() * fl.height, r = 40 + rng() * 80, dk = rng() < 0.5, q = f.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, dk ? 'rgba(24,120,48,.24)' : 'rgba(210,255,120,.22)'); q.addColorStop(1, dk ? 'rgba(24,120,48,0)' : 'rgba(210,255,120,0)'); f.fillStyle = q; f.fillRect(x - r, y - r, r * 2, r * 2); }
  f.translate(M, M); const TX = 468, TY = 326; ell(f, '#78d654', TX, TY, 96, 96); ell(f, '#84de5e', TX, TY, 84, 84);
  for (let y = -M; y < H + M; y++) { const cx = Math.round(riverX(y)), hw = 33 + Math.round(2 * Math.sin(y / 31)); for (const [c, a] of [['#a88448', 7], ['#d8b878', 4], ['#2f95c8', 0], ['#46b4e0', -4], ['#62cef0', -11]]) px(f, c, cx - hw - a, y, (hw + a) * 2, 1); if ((y >> 2) % 3 === 0) px(f, '#b4ecff', cx + (nh(y >> 2, 5) - 0.5) * 50, y, 5, 1); }
  // ทางเดิน: ระบายขอบของทุกเส้นก่อน แล้วค่อยเนื้อทาง ทุกแยกจึงเชื่อมเป็นผืนเดียว
  const PATHS = [[[[480, 118], [478, 176], [468, 220], [432, 256], [396, 304], [394, 352], [418, 408], [462, 458], [480, 520], [470, 620], [500, 740], [480, 900], [500, 1300]], 15], [[[438, 250], [392, 268], [340, 282], [286, 290], [NP.Shop.x + 2, NP.Shop.y + 12]], 12], [[[470, 214], [548, 236], [636, 268], [716, 294], [786, 330], [850, 356], [930, 352], [1100, 344], [1700, 340]], 12], [[[394, 346], [366, 360], [324, 356]], 12], [[[410, 394], [368, 426], [NP.Upgrade.x + 2, NP.Upgrade.y + 12]], 12], [[[456, 452], [536, 472], [606, 464], [NP.Stash.x, NP.Stash.y + 10]], 12]].map(([p, w]) => ({ w, sp: spline(p, 2) }));
  TOWN_PATHS = PATHS; const RC = 4, RW = Math.ceil((W + M * 2) / RC), RH2 = Math.ceil((H + M * 2) / RC), rmask = new Uint8Array(RW * RH2); // 1 = ทาง, 2 = ริมทาง
  for (const [v, ex] of [[2, 9], [1, 1]]) for (const q of PATHS) for (const [x, y] of q.sp) { const r = q.w + ex, a = Math.floor((x - r + M) / RC), b = Math.floor((x + r + M) / RC), c1 = Math.floor((y - r + M) / RC), d = Math.floor((y + r + M) / RC); for (let Y = Math.max(0, c1); Y <= Math.min(RH2 - 1, d); Y++) for (let X = Math.max(0, a); X <= Math.min(RW - 1, b); X++) if (Math.hypot((X + 0.5) * RC - M - x, (Y + 0.5) * RC - M - y) <= r) rmask[Y * RW + X] = v; }
  const road = (x, y) => { const X = Math.floor((x + M) / RC), Y = Math.floor((y + M) / RC); return X < 0 || Y < 0 || X >= RW || Y >= RH2 ? 0 : rmask[Y * RW + X]; };
  const each = (c1, ex) => { for (const q of PATHS) for (const [x, y] of q.sp) ell(f, c1, x, y, q.w + ex, q.w + ex); };
  each('#5aa83c', 5); each('#8a6434', 2); each('#cda868', 0); each('#dcbc7e', -3); each('#e6ca90', -7);
  for (const q of PATHS) for (const [x, y] of q.sp) if (rng() < 0.5) { const u = x + R(-q.w, q.w) * 0.75, v = y + R(-q.w, q.w) * 0.75, k = rng(); if (k < 0.45) ell(f, '#d2ae6e', u, v, R(1, 3), R(1, 3)); else if (k < 0.8) ell(f, '#eed6a2', u, v, R(1, 3), R(1, 2)); else { ell(f, '#94836a', u, v, 2.4, 2.4); ell(f, '#c4b89e', u - 0.4, v - 0.4, 1.6, 1.6); } }
  const bx = Math.round(riverX(356)), b0 = BRIDGE.y0, b1 = BRIDGE.y1; px(f, '#3a2412', bx - 48, b0, 96, b1 - b0); for (let x = bx - 47; x < bx + 47; x += 7) { px(f, ((x - bx + 47) / 7) % 2 ? '#a8763c' : '#ba864c', x, b0 + 1, 6, b1 - b0 - 2); px(f, '#d8a868', x, b0 + 1, 1, b1 - b0 - 2); }
  const [c, g] = isoCanvas(isoX(0, H) - 690, isoY(0, 118) - 270, isoX(W, 118) + 690, isoY(W, H) + 270); g.imageSmoothingEnabled = false; planeOn(g, () => g.drawImage(fl, -M, -M)); fl.width = 0; f.canvas.width = 0;
  const wet = (x, y, m) => Math.abs(x - riverX(y)) < 40 + (m || 0), inC = (X, Y) => X > c.ox - 50 && X < c.ox + c.width + 50 && Y > c.oy - 10 && Y < c.oy + c.height + 90, at = (x, y) => [Math.round(isoX(x, y)), Math.round(isoY(x, y))];
  const onR = (x, y) => road(x, y) > 0;
  for (let i = 0; i < 12000; i++) { const x = R(-M, W + M), y = R(-M, H + M); if (wet(x, y, 4) || onR(x, y)) continue; const [X, Y] = at(x, y); px(g, '#4c9a38', X, Y - 3, 1, 4); px(g, '#9ae86a', X + 1, Y - 4, 1, 4); px(g, '#56a840', X + 2, Y - 2, 1, 3); }
  const spray = (x, y, n, r) => { if (!wet(x, y, 6) && !onR(x, y)) { const [X, Y] = at(x, y); flowerSpray(g, rng, X, Y, n, r); } };
  for (let a = 0; a < 6.283; a += 0.05) { const q = R(88, 97); spray(TX + Math.cos(a) * q, TY + Math.sin(a) * q, 2, 4); } for (let i = 0; i < 110; i++) spray(R(-200, 1160), R(-60, 760), 3, 9);
  // ก้อนหินเรียงริมทางสองฝั่ง เว้นตรงทางแยกและสะพาน
  const kerb = []; for (const q of PATHS) for (const sd of [-1, 1]) { let acc = 0, gap = 0; for (let i = 1; i < q.sp.length; i++) { const [x0, y0] = q.sp[i - 1], [x1, y1] = q.sp[i], l = Math.hypot(x1 - x0, y1 - y0) || 1; acc += l; if (acc < gap) continue; const o = q.w + 3 + R(-0.8, 1.2), x = x1 - (y1 - y0) / l * o * sd, y = y1 + (x1 - x0) / l * o * sd; if (road(x, y) === 1 || wet(x, y, 8) || kerb.some(k => Math.abs(k[0] - x) < 5 && Math.abs(k[1] - y) < 5 && Math.hypot(k[0] - x, k[1] - y) < 5.5)) continue; const s = R(2.6, 4.6); kerb.push([x, y, s, Math.floor(rng() * 3)]); acc = 0; gap = s * 2 + R(0.4, 2.6); } }
  kerb.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [x, y, s, k] of kerb) { const [X, Y] = at(x, y); if (!inC(X, Y)) continue; const co = ['#a4a6b0', '#b4aea2', '#8e94a2'][k], h = Math.max(2, Math.round(s * 0.62)); g.globalAlpha = 0.35; ell(g, '#1c3a1c', X + 1, Y + 1, Math.round(s + 1), h); g.globalAlpha = 1; ell(g, '#2e2c3c', X, Y - h + 1, Math.round(s + 1), h + 1); ell(g, shade(co, -0.28), X, Y - h + 1, Math.round(s), h); ell(g, co, X, Y - h, Math.round(s), h - 1); ell(g, shade(co, 0.38), X - 1, Y - h - 1, Math.max(1, Math.round(s * 0.5)), Math.max(1, h - 2)); if (nh(X, Y) > 0.78) px(g, '#6cc04a', X + 1, Y - h, 2, 1); }
  const L = TOWN_PROPS, sol = (x, y, w, h) => TOWN_SOLIDS.push({ x, y, w, h }), sh = (x, y, r, a) => isoShadow(g, x, y, r, a || 0.42), tree = (x, y, s, p, s2) => { sh(x + 5, y + 2, 34 * s, 0.42); spProp(L, oakProp(p, s, p), x, y); if (s2 !== false) sol(x - 6 * s, y - 6 * s, 12 * s, 12 * s); };
  // แม่น้ำกั้นทาง + ราวสะพาน
  for (let y = 100; y < H; y += 12) { if (y + 12 > b0 && y < b1) continue; const hw = 33 + Math.round(2 * Math.sin(y / 31)); sol(riverX(y) - hw + 3, y, hw * 2 - 6, 12); } sol(bx - 48, b0 - 2, 96, 7); sol(bx - 48, b1 - 5, 96, 7);
  for (const y of [b0 - 2, b1 - 4]) voxProp(L, 'rail', bx - 48, y, 96, 6, 17, (x, Y, z) => (x % 19 < 5 ? (z > 14 ? '#c08a4a' : '#7a4e24') : Y > 1 && Y < 5 && ((z > 9 && z < 13) || (z > 3 && z < 6)) ? '#a8763c' : 0), { n: 8, fade: false });
  // ต้นไม้ใหญ่กลางเมือง
  sh(TX + 10, TY + 4, 84, 0.5); spProp(L, oakProp('great', 2.0, 'lime'), TX, TY); sol(TX - 15, TY - 15, 30, 30);
  // ชายป่ารอบเมือง: ต้นใกล้เป็นของจริง ต้นไกลอบลงพื้นหลัง
  const pals = ['green', 'green', 'lime', 'green', 'autumn', 'green', 'pink', 'lime'], far = [];
  for (let y = -M; y < H + M; y += 74) for (let x = -M; x < W + M; x += 74) { const X = x + R(-26, 26), Y = y + R(-26, 26), dx = Math.max(-X, X - W, 0), dy = Math.max(104 - Y, Y - H, 0), d = Math.hypot(dx, dy); const fr = Y > H || X > W; if (fr && (d < 70 || rng() < 0.62)) continue; if (d <= 0 || onR(X, Y) || onR(X - 14, Y) || onR(X + 14, Y) || onR(X, Y + 14) || onR(X, Y - 14) || wet(X, Y, 18) || (X > W && Math.abs(Y - 348) < 34)) continue; const [sx, sy] = at(X, Y); if (!inC(sx, sy)) continue; const s = Math.round(R(1.0, 1.5) * 5) / 5, p = pals[Math.floor(rng() * 8)]; if (d < 70) tree(X, Y, s, p, false); else far.push([X, Y, s, p]); }
  far.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [x, y, s, p] of far) { sh(x + 5, y + 2, 32 * s, 0.4); stamp(g, oakProp(p, s, p), ...at(x, y)); }
  for (const [x, y, s, p] of [[96, 372, 1.3, 'green'], [752, 412, 1.2, 'pink'], [800, 474, 1.2, 'green'], [386, 160, 1.0, 'lime'], [806, 262, 1.1, 'green'], [30, 280, 1.2, 'green'], [226, 520, 1.2, 'green']]) tree(x, y, s, p);
  for (const [x, y, w, d, h, wall, roof] of [[40, 158, 72, 46, 42, '#ecd6a4', '#c05a3a'], [146, 134, 62, 42, 38, '#f4e2b8', '#4a7ac0'], [610, 138, 62, 42, 38, '#f4e2b8', '#d0a040'], [712, 158, 72, 46, 42, '#ecd6a4', '#7a4ac0']]) { sh(x + w / 2 + 10, y + d / 2 + 8, 74, 0.5); townHouse(L, x, x, y, w, d, h, wall, roof); sol(x, y, w, d); }
  // แผงขายของ
  const sc = { Shop: '#d05a4a', Upgrade: '#e08a2a', Reset: '#7a4ac0', Stash: '#2a9a8a' }, goods = { Shop: ['#8ac0ff', '#d8dce8', '#c89a5a'], Upgrade: ['#ff8a3a', '#9aa0b0', '#ffd060'], Reset: ['#c8a0ff', '#7af0e0', '#ff8af0'], Stash: ['#c89a5a', '#8a6034', '#ffd060'] };
  for (const k in sc) { const n = NP[k], co = sc[k], x = n.x - 28, y = n.y - 42; sh(n.x + 4, n.y - 24, 50, 0.45);
    voxProp(L, 'istall' + k, x, y, 56, 30, 46, (X, Y, z) => { const az = 44 - Math.floor(Y * 0.36); if (z <= az && z > az - 3) return X % 14 < 7 ? co : '#fff8ec'; if (Y === 29 && z <= az - 3 && z > az - 7 - (X % 7 > 1 && X % 7 < 5 ? 2 : 0)) return X % 14 < 7 ? shade(co, -0.12) : '#f0e6d4'; if ((X < 3 || X > 52) && (Y < 3 || Y > 26) && z <= az) return '#7a5530'; if (Y > 13 && Y < 27 && X > 2 && X < 53) { if (z < 13) return z === 12 ? '#c08a4a' : X % 8 === 0 ? '#5a3c20' : '#94683a'; if (z < 13 + 3 + (X >> 3) % 3 * 2 && X % 8 > 1 && X % 8 < 7 && Y > 16 && Y < 23) return goods[k][(X >> 3) % 3]; } if (Y < 2 && z < az) return X % 10 === 0 ? '#4a3018' : '#6a4726'; return 0; }, { n: 2, fade: false }); sol(x, y, 56, 28); }
  // ประตูดันเจียนหิน
  { const n = NP.Gate, x = n.x - 42, y = 120; sh(n.x + 8, 134, 70, 0.5); voxProp(L, 'igate', x, y, 84, 20, 86, (X, Y, z) => { const u = Math.abs(X - 41.5), op = u < 23 && z < 44 + Math.sqrt(Math.max(0, 529 - u * u)) * 0.6; if (op) return 0; const co = u > 31; if (z > 74 && !co) return z < 80 && (X >> 2) % 2 ? '#a8a2b8' : 0; if (Y < 3 || Y > 16) { if (!co && z <= 74 && (Y < 1 || Y > 18)) return 0; } if (z < 5) return '#6a647a'; if (co && z > 80) return X % 11 < 7 ? '#c0bad0' : 0; if (Y > 15 && u > 24 && u < 29 && z % 12 > 5 && z % 12 < 10) return z % 12 === 9 ? '#ffffff' : '#b99cff'; if (co && z < 30 && nh(X >> 1, z >> 3) > 0.62) return '#5a9a4a'; if (z % 9 === 0 || (X + ((z / 9) & 1) * 6) % 13 === 0) return '#5e586e'; if (z === 74 || (co && z === 80)) return '#c8c2d8'; return nh(X >> 2, z >> 2) > 0.7 ? '#9a94a8' : '#8a8498'; }, { n: 4, fade: false, preAt: 1, pre: () => gatePortal(n.x, 131) }); sol(x, y, 20, 20); sol(x + 64, y, 20, 20); sol(x + 20, y, 44, 12); }
  // หอคอย 100 ชั้น
  { const n = NP.Tower, x = n.x - 48, y = n.y - 76; sh(x + 40, y + 38, 78, 0.55); const T = [[52, 30, '#7c86a8'], [90, 24, '#8c96b8'], [124, 18, '#9ca6c8']];
    voxProp(L, 'itower', x, y, 64, 64, 166, (X, Y, z) => { const dx = X - 31.5, dy = Y - 31.5, r = Math.hypot(dx, dy); if (z >= 126) { const q = (160 - z) * 0.68; if (z > 159) return r < 1.6 ? (z > 163 ? '#ffffff' : GOLD) : 0; return r < q ? (z % 7 === 0 ? '#8ac0ff' : Math.round(Math.atan2(dy, dx) * 5) & 1 ? '#3a68d0' : '#4a7ae0') : 0; } const i = z < T[0][0] ? 0 : z < T[1][0] ? 1 : 2, [top, R0, co] = T[i]; if (z > top - 5) return r < R0 + 3 ? (z === top - 1 ? '#fff2b8' : '#d8c07a') : 0; if (r > R0) return 0; const a = Math.atan2(dy, dx) - 0.7854, aa = Math.abs(a) * R0; if (i === 0 && aa < 12 && z < 38) return aa < 9 && z < 34 ? '#062a38' : '#d8c07a'; if (i > 0) for (const c1 of [-0.62, 0.62]) { const q = Math.abs(a - c1) * R0; if (q < 4 && z > top - 28 && z < top - 12) return q < 2.6 ? (z > top - 18 ? '#fff8d8' : '#ffe28a') : '#1a1c34'; } const al = Math.round(a * R0); return z % 8 === 0 || (al + ((z >> 3) & 1) * 5 + 100) % 10 === 0 ? shade(co, -0.22) : nh(al >> 2, z >> 3) > 0.75 ? shade(co, 0.12) : co; }, { post: () => towerDoor(x + 32 + 21, y + 32 + 21) }); sol(x + 3, y + 3, 58, 58); }
  // ของตกแต่ง
  const sign = propOf('sign', 24, 28, 12, 26, (q, ax, ay) => drawSign(q, ax, ay, '#c89a5a')), lan = propOf('lantern', 14, 36, 7, 34, (q, ax, ay) => drawLantern(q, ax, ay)), bar = propOf('barrel', 18, 20, 9, 18, (q, ax, ay) => drawBarrel(q, ax, ay)), rock = propOf('rockG', 26, 18, 13, 16, (q, ax, ay) => drawRock(q, ax, ay, 1.3, '#9aa09a'));
  for (const x of [428, 532]) { sh(x, 168, 11); spProp(L, sign, x, 168); } for (const [x, y] of [[420, 196], [540, 190], [400, 458], [530, 450], [790, 306], [790, 398]]) { sh(x, y, 9); spProp(L, lan, x, y); sol(x - 2, y - 2, 4, 4); LAMPS.push([x, y]); }
  const crate = (x, y) => { sh(x + 2, y + 2, 14); voxProp(L, 'icrate', x - 8, y - 8, 16, 16, 15, (X, Y, z) => { const e = q => q < 2 || q > 13; return (e(X) ? 1 : 0) + (e(Y) ? 1 : 0) + (z < 2 || z > 12 ? 1 : 0) > 1 ? '#6a4520' : (X + Y + z) % 5 === 0 ? '#8a5c2c' : '#a87440'; }, { fade: false }); sol(x - 8, y - 8, 16, 16); };
  for (const k in sc) { const n = NP[k], s = n.x < 480 ? -1 : 1; sh(n.x + s * 44, n.y - 8, 13); spProp(L, bar, n.x + s * 44, n.y - 8); sol(n.x + s * 44 - 6, n.y - 14, 12, 12); crate(n.x + s * 46, n.y - 30); }
  for (const [x, y] of [[330, 510], [180, 396]]) { sh(x + 4, y, 44); voxProp(L, 'itable', x - 30, y - 14, 60, 28, 16, (X, Y, z) => { if (Y < 6 || Y > 21) return z < 7 && z > 4 ? '#a8763c' : z <= 4 && (X < 5 || X > 54) ? '#6a4524' : 0; if (z > 12) return X > 20 && X < 27 && Y > 11 && Y < 17 ? '#e8c86a' : X > 36 && X < 41 && Y > 12 && Y < 17 ? '#c8402a' : 0; if (z > 10) return ((X >> 2) + (Y >> 2)) & 1 ? '#fff4e4' : '#e0503c'; return X > 6 && X < 53 && (X < 11 || X > 48) && Y > 11 && Y < 17 ? '#7a4a20' : 0; }, { n: 2, fade: false }); sol(x - 30, y - 12, 60, 24); }
  for (const [x, y] of [[118, 312], [696, 372], [610, 500], [770, 500], [260, 140]]) { sh(x, y, 16); spProp(L, rock, x, y); sol(x - 8, y - 7, 16, 14); }
  const busy = (x, y, r) => TOWN_SOLIDS.some(s => x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.h + r);
  for (let i = 0; i < 34; i++) { const x = R(30, 810), y = R(130, H - 14), n = Math.floor(rng() * 3), p = bushProp(['#2f9a3a', '#3fa63e', '#d86a8a'][n], ['#66cc4e', '#86dc4a', '#ffa0c0'][n], 0.9 + rng() * 0.5); if (onR(x, y) || wet(x, y, 12) || busy(x, y, 14) || Math.hypot(x - TX, y - TY) < 104 || Math.hypot(x - TOWN_SPAWN.x, y - TOWN_SPAWN.y) < 60 || Object.values(NP).some(o => Math.hypot(o.x - x, o.y - y) < 44) || ALT_SPOTS.some(o => Math.hypot(o.x - x, o.y - y) < 30)) continue; sh(x, y, 16, 0.35); spProp(L, p, x, y); }
  return c;
}
function gatePortal(x, y) { // วังวนในซุ้มหิน อยู่ในระนาบเดียวกับซุ้ม
  const t = G.t, pu = 0.9 + 0.1 * Math.sin(t * 3), X = isoX(x, y), Y = isoY(x, y); ctx.save(); ctx.translate(X, Y); ctx.transform(IA, IB, 0, 1, 0, 0); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-24, -44); ctx.quadraticCurveTo(-20, -59, 0, -59); ctx.quadraticCurveTo(20, -59, 24, -44); ctx.lineTo(24, 0); ctx.clip(); ctx.fillStyle = '#1a0f46'; ctx.fillRect(-26, -64, 52, 66);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.85 - i * 0.1; ctx.fillStyle = ['#4a2cd8', '#7a5cff', '#a88cff', '#d8c8ff', '#ffffff'][i]; const s = (58 - i * 12) * pu; ctx.beginPath(); ctx.ellipse(0, -29, s * 0.4, s * 0.52, Math.sin(t + i) * 0.25, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = t * 2.4 + i * 0.524, r = 6 + (i % 4) * 5; ctx.fillStyle = i % 2 ? '#ffffff' : '#d8c0ff'; ctx.fillRect(Math.round(Math.cos(a) * r), Math.round(-29 + Math.sin(a) * r * 1.3), 2, 2); } ctx.restore();
  light(X, Y - 28, 76, '#9a7cff', 0.55 * pu); light(X, Y - 6, 120, '#7a5cff', 0.2);
}
function towerDoor(x, y) { const X = Math.round(isoX(x, y)), Y = Math.round(isoY(x, y)), t = G.t; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.8 - i * 0.12; ctx.fillStyle = ['#0a7a90', '#2ac0c8', '#8af0e0', '#ffffff'][i]; const s = (28 - i * 7) * (0.92 + 0.08 * Math.sin(t * 3 + i)); ctx.beginPath(); ctx.ellipse(X, Y - 17, s * 0.4, s * 0.58, Math.sin(t + i) * 0.2, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; light(X, Y - 16, 56, '#4ae0d8', 0.5); light(isoX(x - 21, y - 21), isoY(x - 21, y - 21) - 162, 22, '#fff0a0', 0.5 + 0.2 * Math.sin(t * 3)); }
function townDecorIso() {
  const t = G.t, n = TOWN_NPCS.Tower; updateBunnies(); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const y = (i * 37 + t * (6 + (i % 3) * 4)) % 900 - 180, x = riverX(y) + ((i * 53) % 54) - 27; if (y > 326 && y < 386) continue; ctx.globalAlpha = 0.3 + 0.35 * Math.sin(t * 2 + i); ctx.fillRect(Math.round(isoX(x, y)), Math.round(isoY(x, y)), 3 + (i % 3) * 2, 1); } ctx.globalAlpha = 1;
  PLANE(() => { ctx.globalAlpha = 0.5; ctx.translate(n.x + 8, n.y - 8); ctx.rotate(t * 0.5); ctx.drawImage(vCircle('#4ae0d8', 4), -26, -26, 52, 52); ctx.globalAlpha = 1; });
}
function townAirIso() {
  const t = G.t, cols = ['#ffd84a', '#ff8ab8', '#8ad0ff', '#ffffff', '#c8a0ff', '#ff9a4a', '#ffe8a0'];
  for (const [x, y] of LAMPS) light(isoX(x, y), isoY(x, y) - 24, 30, '#ffe8a0', 0.42 + 0.08 * Math.sin(t * 4 + x)); for (const k of ['Shop', 'Upgrade', 'Reset', 'Stash']) { const n = TOWN_NPCS[k]; light(isoX(n.x, n.y), isoY(n.x, n.y) - 22, 40, '#ffdc90', 0.24 + 0.05 * Math.sin(t * 5 + n.x)); }
  for (let i = 0; i < 9; i++) { const x = 120 + i * 92 + Math.sin(t * 0.4 + i) * 60, y = 190 + (i * 61) % 300 + Math.cos(t * 0.5 + i * 1.7) * 40, X = Math.round(isoX(x, y) + Math.sin(t * 1.3 + i * 2) * 10), Y = Math.round(isoY(x, y) - 16 + Math.sin(t * 2.1 + i) * 6), w = 1 + Math.round(Math.abs(Math.sin(t * 13 + i * 3)) * 2); ctx.fillStyle = cols[i % 7]; ctx.fillRect(X - w - 1, Y - 2, w + 1, 3); ctx.fillRect(X + 1, Y - 2, w + 1, 3); ctx.fillStyle = '#2a2236'; ctx.fillRect(X, Y - 1, 1, 3); }
  const g = TOWN_NPCS.Gate, n = TOWN_NPCS.Tower; label('DUNGEON GATE', isoX(g.x, 131), isoY(g.x, 131) - 92, '#ffe9a0', 11); label('หอคอย 100 ชั้น', isoX(n.x, n.y), isoY(n.x, n.y) + 15, '#9af4ea', 10);
  const k = nearNpc(); if (k === 'Tower' || k === 'Gate') { const o = TOWN_NPCS[k]; label('[E]', isoX(o.x, o.y), isoY(o.x, o.y) - 50 - Math.abs(Math.sin(t * 6)) * 3, '#9aff9a', 12); }
}
