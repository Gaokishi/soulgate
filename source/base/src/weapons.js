'use strict';
// ===================== โมเดลอาวุธใหม่: คริสตัลน้ำแข็ง + สีแสงเหนือ + รอยร้าวประสานทอง (ออกแบบเอง วาดด้วยโค้ด) =====================
const WW = 56, WHH = 46, WCX = 10, WCY = 23, W_FRAMES = 6; // มือจับอยู่ที่ (WCX, WCY) อาวุธชี้ไปทางขวา
const AURORA = ['#5ff0d0', '#6ab8ff', '#c08cff'];
function hexMix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function inPoly(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
const mir = p => p.map(([x, y]) => [x, -y]);
// รูปทรง: ice = เนื้อคริสตัล, gold = ชิ้นทอง, shaft = ด้าม [x0,x1,หนา] (พิกัด y เทียบกับมือจับ)
function weaponShape(cls, tier) {
  const n = WEAPON_NAMES[cls][tier - 1], big = tier > 10, L = Math.min(4, Math.floor(tier / 5)), S = { ice: [], gold: [], shaft: [], shards: big ? 2 + (tier > 15 ? 2 : 0) : 0, string: null };
  if (cls === 'Vanguard') {
    if (/Axe|axe|plitter/.test(n)) {
      S.shaft.push([2, 40, 3]); const h = [[27, -1], [24, -10 - L], [30, -14 - L], [40, -12 - L], [44, -5], [40, -1]]; S.ice.push(h); if (big) S.ice.push(mir(h)); else S.ice.push([[30, 1], [32, 7], [37, 5], [37, 1]]);
      S.gold.push([[26, -3], [42, -3], [42, 3], [26, 3]], [[40, -2], [46, 0], [40, 2]]);
    } else if (/Maul|Hammer/.test(n)) {
      S.shaft.push([2, 30, 3]); const q = 9 + L; S.ice.push([[27, -q + 2], [30, -q], [42, -q], [45, -q + 3], [45, q - 3], [42, q], [30, q], [27, q - 2]]); S.gold.push([[33, -q - 1], [36, -q - 1], [36, q + 1], [33, q + 1]], [[26, -3], [29, -3], [29, 3], [26, 3]]);
    } else if (/Falchion|Scimitar|Khopesh/.test(n)) {
      S.shaft.push([3, 13, 3]); S.gold.push([[12, -5], [15, -5], [15, 5], [12, 5]]);
      if (/Khopesh/.test(n)) S.ice.push([[15, -2], [24, -2], [27, -9], [36, -13], [45, -10], [49, -2], [44, -5], [37, -7], [32, -3], [31, 3], [15, 3]]); else S.ice.push([[15, -3], [26, -5], [37, -9], [48, -15], [46, -5], [38, 1], [27, 4], [15, 4]]);
    } else if (/leaver/.test(n)) { S.shaft.push([3, 14, 3]); S.gold.push([[13, -4], [16, -4], [16, 4], [13, 4]]); S.ice.push([[16, -4], [22, -8 - L], [42, -9 - L], [46, -5], [44, 5], [16, 4]]); }
    else { const w = 4 + (big ? 2 : 0), len = 42 + L * 3; S.shaft.push([3, 13, 3]); S.gold.push([[12, -8 - L], [15, -6], [15, 6], [12, 8 + L]], [[1, -2], [4, -2], [4, 2], [1, 2]]); S.ice.push([[15, -w], [len - 8, -w], [len, 0], [len - 8, w], [15, w]]); if (big) { const sp = [[18, -w], [22, -w - 5], [26, -w]]; S.ice.push(sp, mir(sp)); } }
  } else if (cls === 'Arcanist') {
    if (/Wand/.test(n)) { S.shaft.push([2, 24, 2]); S.gold.push([[22, -3], [25, -3], [25, 3], [22, 3]]); S.ice.push([[24, 0], [29, -6 - L], [38 + L, 0], [29, 6 + L]], [[25, -4], [27, -11], [30, -5]], [[25, 4], [27, 11], [30, 5]]); }
    else if (/Scepter/.test(n)) { S.shaft.push([0, 30, 3]); const c = [[29, -2], [30, -10], [36, -14], [45, -12], [39, -9], [35, -4], [34, -2]]; S.gold.push(c, mir(c)); S.ice.push([[35, 0], [41, -6 - L], [48, 0], [41, 6 + L]]); }
    else if (/Rod/.test(n)) { S.shaft.push([0, 26, 3]); S.gold.push([[24, -4], [27, -4], [27, 4], [24, 4]]); S.ice.push([[27, -4], [40, -3 - L], [51, 0], [40, 3 + L], [27, 4]], [[27, -4], [31, -11], [36, -4]], [[27, 4], [31, 11], [36, 4]]); }
    else { S.shaft.push([-6, 34, 3]); const c = [[31, -2], [33, -9], [38, -12], [36, -7], [36, -2]]; S.gold.push(c, mir(c)); S.ice.push([[35, 0], [40, -8 - L], [46, -4], [49, 0], [46, 4], [40, 8 + L]]); }
  } else {
    const H = /Short/.test(n) ? 13 : /Long/.test(n) || big ? 20 : 17, re = /Recurve/.test(n), o = [], q = [], th = 3 + (big ? 1 : 0);
    for (let i = -10; i <= 10; i++) { const t = i / 10, x = 24 - 12 * t * t + (re && Math.abs(t) > 0.8 ? (Math.abs(t) - 0.8) * 26 : 0), w = th * (1 - Math.abs(t) * 0.55); o.push([x + w, t * H]); q.unshift([x - w * 0.6, t * H]); }
    S.ice.push(o.concat(q)); S.gold.push([[19, -4], [27, -4], [28, 0], [27, 4], [19, 4]]); if (big) { const s = [[22, -8], [30, -12], [24, -4]]; S.ice.push(s, mir(s)); }
    S.string = [11 + (re ? 5 : 0), H - 1]; S.arrow = true;
  }
  return S;
}
const wSprCache = {};
function weaponSprite(cls, tier, frame) { // วาดที่ความละเอียด HDR เท่า: ใบผลึกมีสันกลาง ขอบคมสว่าง ทองนูน
  const key = cls + tier + '_' + frame; if (wSprCache[key]) return wSprCache[key];
  const S = weaponShape(cls, tier), def = WEAPON_BY_CLASS[cls][tier - 1], el = weaponKind(def)[1], rng = seeded(tier * 131 + cls.length * 977), K = HDR, W = WW * K, H = WHH * K, CY = WCY * K + 1, c = mkCanvas(W, H), g = c.getContext('2d'), bow = cls === 'Stalker';
  const put = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); }, ph = frame / W_FRAMES, au = AURORA[tier % 3], pal = [hexMix(au, '#ffffff', 0.35), au, hexMix(au, el, 0.6), hexMix(el, '#ffffff', 0.1)];
  // ด้าม: ทรงกระบอกพันหนัง + วงแหวนทอง
  for (const [x0, x1, t] of S.shaft) { const T = t * K; for (let x = Math.max(0, x0 * K); x < x1 * K; x++) for (let y = 0; y < T; y++) { const Y = CY - (T >> 1) + y, q = y / (T - 1), ring = Math.floor(x / K) % 7 === 3, l = q < 0.2 ? 0.35 : q < 0.5 ? 0.1 : q < 0.8 ? -0.2 : -0.45; put(x, Y, ring ? shade('#e8b03a', l) : shade((x + y) % 6 < 2 ? '#2c376c' : '#46549a', l)); } }
  const mask = polys => { const m = new Uint8Array(W * H); for (const p of polys) { const xs = p.map(a => a[0] * K), ys = p.map(a => a[1] * K + CY); for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(H, Math.max(...ys) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(W, Math.max(...xs) + 1); x++) if (inPoly(p, (x + 0.5) / K, (y + 0.5 - CY) / K)) m[y * W + x] = 1; } return m; };
  const M = mask(S.ice), at = (m, x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x], pts = [];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (M[y * W + x]) {
    pts.push([x, y]); let u = 0, d = 0; while (u < 14 && at(M, x, y - u - 1)) u++; while (d < 14 && at(M, x, y + d + 1)) d++;
    const X = x / K, Y = y / K, q = clamp((X - 13) / 34 + Math.sin(Y * 0.5 + ph * 6.283) * 0.05, 0, 1) * 3, i = Math.min(2, Math.floor(q)); let col = hexMix(pal[i], pal[i + 1], Math.round((q - i) * 5) / 5);
    const T = u + d + 1, k = (u - d) / T; let l = k < -0.72 ? 0.5 : k < 0 ? 0.24 : k < 0.12 ? 0.6 : k < 0.7 ? -0.16 : -0.34; // ครึ่งบนรับแสง สันกลางสว่าง ครึ่งล่างเงา
    const fac = Math.sin((X * 0.8 + (k < 0 ? Y : -Y) * 1.1) * 0.55 + tier); if (fac > 0.62) l += 0.2; else if (fac < -0.7) l -= 0.14;
    if (Math.abs(((X + Y * 1.5 - ph * 48) % 48 + 48) % 48 - 6) < 2) l += 0.4; if (u === 0) { col = '#f6ffff'; l = 0; } else if (d === 0) l = -0.55; else if (!at(M, x + 1, y)) l = 0.7;
    put(x, y, shade(col, clamp(l, -0.7, 0.85)));
  }
  for (let k = 0; k < 1 + Math.floor(tier / 7) && pts.length; k++) { let [x, y] = pts[Math.floor(rng() * pts.length)], dx = rng() < 0.6 ? 1 : -1, dy = rng() < 0.5 ? 1 : -1; for (let s = 0; s < 26; s++) { if (!at(M, x, y)) break; put(x, y, Math.floor(s / 3 + frame) % W_FRAMES === 0 ? '#ffffff' : s % 5 ? '#ffd24a' : '#fff0a8'); if (at(M, x, y + 1)) put(x, y + 1, '#8a5a1a'); if (rng() < 0.62) x += dx; else y += dy; if (rng() < 0.12) dy = -dy; } }
  const Gm = mask(S.gold); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(Gm, x, y)) { const t = !at(Gm, x, y - 1) || !at(Gm, x - 1, y), b = !at(Gm, x, y + 1) || !at(Gm, x + 1, y), t2 = !at(Gm, x, y - 2), b2 = !at(Gm, x, y + 2); put(x, y, t ? '#fff6c8' : b ? '#8a5210' : t2 ? '#ffdc70' : b2 ? '#c08020' : '#ecb440'); }
  if (S.gold.length) { const p = S.gold[0], mx = Math.round(p.reduce((a, q) => a + q[0], 0) / p.length * K); for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const D = Math.abs(u) + Math.abs(v); if (D <= 3) put(mx + u, CY + v, D === 3 ? '#4a2a10' : u + v < -1 ? '#ffffff' : u + v < 1 ? shade(el, 0.3) : shade(el, -0.25)); } }
  if (S.string) { const [sx, h] = S.string; for (let y = -h * K; y <= h * K; y++) put(sx * K, CY + y, y % 8 ? '#d8f8ff' : '#ffffff'); }
  if (S.arrow) { for (let x = 9 * K; x < 34 * K; x++) { put(x, CY - 1, Math.floor(x / K) % 6 === 0 ? '#ffe890' : '#ffffff'); put(x, CY, Math.floor(x / K) % 6 === 0 ? '#c08020' : '#a8c0dc'); } for (let i = 0; i < 9; i++) for (let v = -Math.floor(i / 2); v <= Math.floor(i / 2); v++) put(37 * K + 1 - i, CY + v, v < 0 ? shade(el, 0.5) : v ? shade(el, -0.25) : '#ffffff'); for (const m of [-1, 1]) for (let i = 0; i < 5; i++) for (let v = 1; v < 4; v++) put(8 * K + i + v, CY + m * v - (m < 0 ? 1 : 0), v < 2 ? '#fff' : el); }
  const o = outlineHD(c), og = o.getContext('2d');
  for (let i = 0; i < S.shards; i++) { const x = (26 + i * 6) * K, y = CY + ((i % 2 ? 1 : -1) * (15 + (i > 1 ? 3 : 0)) + Math.sin(ph * 6.283 + i * 1.6) * 1.5) * K; for (const [s, cl] of [[5, '#10142e'], [3.6, pal[i % 4]]]) { og.fillStyle = cl; og.beginPath(); og.moveTo(x, y - s * 1.5); og.lineTo(x + s, y); og.lineTo(x, y + s * 1.5); og.lineTo(x - s, y); og.fill(); } og.fillStyle = '#fff'; og.beginPath(); og.moveTo(x, y - 5); og.lineTo(x, y); og.lineTo(x - 3, y); og.fill(); }
  return (wSprCache[key] = o);
}
// วาดอาวุธในมือ (g ใดก็ได้) จุดหมุน = มือจับ
function drawWeaponAt(g, cls, tier, x, y, ang, scale, t) {
  const spr = weaponSprite(cls, tier, Math.floor((t || 0) * 7) % W_FRAMES), left = Math.cos(ang) < 0;
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(scale, left ? -scale : scale); g.imageSmoothingEnabled = scale > 1.2 && scale !== 2; g.drawImage(spr, -WCX - 1.25, -WCY - 1.25, sw(spr), sh(spr)); g.restore();
}
function weaponIcon(cls, tier) {
  const key = 'W2' + cls + tier; if (itemIconCache[key]) return itemIconCache[key];
  const c = mkCanvas(114, 114), g = c.getContext('2d'), bow = cls === 'Stalker';
  g.save(); g.scale(114 / 80, 114 / 80); drawWeaponAt(g, cls, tier, bow ? 14 : 17, bow ? 40 : 63, bow ? 0 : -Math.PI / 4, bow ? 1.75 : 1.5, 0); g.restore();
  return (itemIconCache[key] = c.toDataURL());
}
