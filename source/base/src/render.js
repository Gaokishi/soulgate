'use strict';
// ===================== วาดภาพ: สไปรต์แอนิเมชัน, เอฟเฟกต์เวท, แสงเรืองและบรรยากาศ =====================
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const FONT = '"Noto Sans Thai", "Segoe UI", system-ui, sans-serif';
const whiteCache = new WeakMap();
function whiteOf(img) {
  let w = whiteCache.get(img);
  if (!w) { w = mkCanvas(img.width, img.height); const g = w.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, img.width, img.height); w.r = img.r; whiteCache.set(img, w); }
  return w;
}
const tintCache = new WeakMap();
function tintOf(img, col) { let w = tintCache.get(img); if (!w) { w = mkCanvas(img.width, img.height); const g = w.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.85; g.fillStyle = col; g.fillRect(0, 0, img.width, img.height); g.globalAlpha = 0.8; g.fillStyle = '#ffffff'; for (let i = -img.height; i < img.width; i += 26) { g.beginPath(); g.moveTo(i, img.height); g.lineTo(i + img.height, 0); g.lineTo(i + img.height + 4, 0); g.lineTo(i + 4, img.height); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0); w.r = img.r; tintCache.set(img, w); } return w; }
// ---- แสงเรือง (additive) ----
const glowCache = {};
function glowSprite(col) {
  if (glowCache[col]) return glowCache[col];
  const c = mkCanvas(64, 64), g = c.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, col); grd.addColorStop(0.35, col + '88'); grd.addColorStop(1, col + '00');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return (glowCache[col] = c);
}
function hex6(c) { if (c.length === 4) return '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return c.slice(0, 7); }
const lights = [];
function light(x, y, rad, col, a) { lights.push([x, y, rad, hex6(col), a]); }
// ---- ภาพซ้อนหน้าจอ ----
let vignette = null;
function bakeTint(c, zid) { const g = c.getContext('2d'); g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = zid === 'Town' ? 0.22 : 0.45; g.fillStyle = TINT[zid]; g.fillRect(0, 0, c.width, c.height); g.restore(); return c; }
function getVignette() {
  if (vignette) return vignette;
  vignette = mkCanvas(VIEW_W, VIEW_H); const g = vignette.getContext('2d'), grd = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.38, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.62);
  grd.addColorStop(0, 'rgba(20,8,40,0)'); grd.addColorStop(1, 'rgba(20,8,40,0.3)'); g.fillStyle = grd; g.fillRect(0, 0, VIEW_W, VIEW_H); return vignette;
}
const TINT = { Town: '#fff0b0', Forest: '#b8ff90', Crystal: '#b88cff', Desert: '#ffc860', Ice: '#7ac0ff' };

let shadowSpr = null;
function shadow(x, y, w, a) {
  if (!shadowSpr) { shadowSpr = mkCanvas(48, 18); const g = shadowSpr.getContext('2d'); g.fillStyle = 'rgb(30,20,40)'; g.beginPath(); g.ellipse(24, 9, 23, 8, 0, 0, 6.3); g.fill(); }
  const o = ctx.globalAlpha; ctx.globalAlpha = o * (a || 0.3); ctx.drawImage(shadowSpr, Math.round(x - w), Math.round(y - w * 0.36), w * 2, w * 0.72); ctx.globalAlpha = o;
}
// ข้อความ: วาดครั้งเดียวเก็บเป็นภาพ (การวาดตัวอักษรมีขอบทุกเฟรมช้ามากบนมือถือ)
const labelCache = new Map();
function labelSprite(txt, col, size) {
  const k = txt + '|' + col + '|' + size; let c = labelCache.get(k); if (c) return c;
  const font = '700 ' + size + 'px ' + FONT; ctx.font = font; const w = Math.ceil(ctx.measureText(txt).width) + 8, h = Math.ceil(size * 1.9) + 6;
  c = mkCanvas(w, h); const g = c.getContext('2d'); g.font = font; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,16,40,0.95)';
  c.by = Math.round(size * 1.35) + 3; g.strokeText(txt, w / 2, c.by); g.fillStyle = col; g.fillText(txt, w / 2, c.by);
  if (labelCache.size > 260) labelCache.delete(labelCache.keys().next().value);
  labelCache.set(k, c); return c;
}
function label(txt, x, y, col, size, sc) {
  const c = labelSprite(String(txt), col || '#fff', size || 10); sc = sc || 1;
  ctx.drawImage(c, Math.round(x - c.width * sc / 2), Math.round(y - c.by * sc), c.width * sc, c.height * sc);
}
// วาดสไปรต์ (จุดยึด = กึ่งกลางล่าง) พร้อม squash/stretch และหมุนเล็กน้อย
function drawImg(img, cx, bottom, scale, flip, flash, sx, sy, rot) {
  ctx.save(); ctx.translate(Math.round(cx), Math.round(bottom)); if (rot) ctx.rotate(rot);
  ctx.scale((flip ? -1 : 1) * scale * (sx || 1), scale * (sy || 1));
  const w = sw(img), h = sh(img); ctx.drawImage(img, -w / 2, -h, w, h);
  if (flash) { ctx.globalAlpha *= w > 90 ? 0.3 : 0.6; ctx.drawImage(whiteOf(img), -w / 2, -h, w, h); }
  ctx.restore();
}
function drawWeapon(cls, x, y, ang, swing) {
  const d = WEAPONS[save.wid], bow = cls === 'Stalker', q = swing > 0 ? 1 - swing / 0.18 : 0;
  const a = ang + (swing > 0 && !bow ? (0.5 - q) * -(cls === 'Vanguard' ? 2.6 : 0.9) * (Math.cos(ang) < 0 ? -1 : 1) : 0), kick = swing > 0 ? (bow ? -4 * (1 - q) : cls === 'Vanguard' ? 5 * Math.sin(q * 3.14) : 3 * (1 - q)) : 0;
  drawWeaponAt(ctx, cls, d ? d.tier : 1, Math.round(x + Math.cos(ang) * kick), Math.round(y + Math.sin(ang) * kick), a, 0.92, G.t);
}

function render() {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.imageSmoothingEnabled = RS < 2;
  lights.length = 0;
  const shk = G.shake > 0 ? (Math.random() - 0.5) * Math.min(4, G.shake * 12) : 0;
  const cx = Math.round(G.cam.x + shk), cy = Math.round(G.cam.y + shk);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = G.scene === 'dungeon' ? G.zone.sky : '#14111c'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save(); ctx.translate(-cx, -cy);
  { const sx = Math.max(0, cx), sy = Math.max(0, cy), sw = Math.min(VIEW_W + 2, G.bg.width - sx), sh = Math.min(VIEW_H + 2, G.bg.height - sy); ctx.drawImage(G.bg, sx, sy, sw, sh, sx, sy, sw, sh); }
  if (G.scene === 'town') drawTownDecor(); else drawDungeonDecor();

  if (G.haz.length) drawHaz();
  drawSums(0); drawFx(true);
  const list = [];
  if (save.cls) list.push({ y: P.y, f: drawPlayer });
  if (G.scene === 'town') {
    for (const k in TOWN_NPCS) if (k !== 'Gate' && k !== 'Tower') list.push({ y: TOWN_NPCS[k].y, f: () => drawNpc(k) });
    for (const pr of TOWN_PROPS) if (pr.x > cx - 160 && pr.x < cx + VIEW_W + 160 && pr.y > cy - 20 && pr.y < cy + VIEW_H + 160) list.push({ y: pr.y, f: () => drawProp(pr) });
    for (const a of townAlts()) list.push({ y: a.y, f: () => drawAlt(a) });
    for (const b of BUNNIES) list.push({ y: b.y, f: () => drawBunny(b) });
  }
  for (const e of G.enemies) if (e.x > cx - 60 && e.x < cx + VIEW_W + 60 && e.y > cy - 40 && e.y < cy + VIEW_H + 90) list.push({ y: e.y, f: () => drawEnemy(e) });
  for (const s of G.sums) if (!s.ground && !s.top) list.push({ y: s.k === 'dagger' ? s.y - 30 : s.y, f: () => SDRAW[s.k](s) });
  list.sort((a, b) => a.y - b.y); for (const it of list) it.f();

  drawProjectiles();
  drawSums(2); drawFx();
  if (G.scene === 'town') { drawTownAir(); const n = TOWN_NPCS.Tower; label('หอคอย 100 ชั้น', n.x, n.y + 15, '#9af4ea', 10); if (nearNpc() === 'Tower') label('[E]', n.x, n.y - 44 - Math.abs(Math.sin(G.t * 6)) * 3, '#9aff9a', 12); }
  for (const t of G.texts) { const k = t.t / t.d, pop = k < 0.15 ? 1 + (0.15 - k) * 4 : 1; ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2; label(t.txt, t.x, t.y, t.col, t.big ? 16 : 11, pop); ctx.globalAlpha = 1; }

  // แสงเรือง
  ctx.globalCompositeOperation = 'lighter';
  if (!G.lite) for (const L of lights) { if (L[0] + L[2] < cx || L[0] - L[2] > cx + VIEW_W || L[1] + L[2] < cy || L[1] - L[2] > cy + VIEW_H) continue; ctx.globalAlpha = L[4]; const s = L[2] * 2; ctx.drawImage(glowSprite(L[3]), Math.round(L[0] - L[2]), Math.round(L[1] - L[2]), s, s); }
  ctx.globalAlpha = 1;
  // อนุภาคบรรยากาศ
  const cfg = AMB[G.scene === 'town' ? 'Town' : (G.zone && G.zone.id)];
  if (cfg) for (const a of G.amb) {
    const tw = 0.55 + 0.45 * Math.sin(G.t * 3 + a.ph);
    ctx.globalAlpha = cfg.glow ? tw * 0.9 : 0.8 * a.z; ctx.fillStyle = a.col;
    ctx.fillRect(Math.round(a.x), Math.round(a.y), cfg.sz, cfg.sz);
    if (cfg.glow && tw > 0.8) { ctx.globalAlpha = 0.25; ctx.fillRect(Math.round(a.x) - 1, Math.round(a.y), 3, 1); ctx.fillRect(Math.round(a.x), Math.round(a.y) - 1, 1, 3); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.restore();

  // ---- เลเยอร์หน้าจอ ----
  const zid = G.scene === 'town' ? 'Town' : G.zone.id;
  // สีโทนของโซนอบลงพื้นหลังแล้วตอนสร้าง (bakeTint) ไม่ต้องผสมสีทั้งจอทุกเฟรม
  if (!G.lite && zid !== 'Crystal' && zid !== 'Town') { // ลำแสงเฉียงจากฟ้า
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 190 + G.t * 6 - G.cam.x * 0.2) % (VIEW_W + 160)) - 60, w = 30 + i * 9;
      ctx.globalAlpha = 0.035 + 0.025 * Math.sin(G.t * 0.7 + i * 1.7); ctx.fillStyle = zid === 'Ice' ? '#cfe8ff' : '#fff2b0';
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + w, 0); ctx.lineTo(bx + w - 70, VIEW_H); ctx.lineTo(bx - 70, VIEW_H); ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(getVignette(), 0, 0);
  if (G.scene === 'dungeon') drawBossArrow(cx, cy); else drawGuide(cx, cy);
  if (P.hurt > 0) { ctx.globalAlpha = 0.09 * (P.hurt / 0.15); ctx.fillStyle = '#ff2a2a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
  if (save.cls && F && P.hp / F.maxHp < 0.3 && !G.dead) { ctx.globalAlpha = 0.12 + 0.08 * Math.sin(G.t * 6); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ctx.strokeRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
  if (G.dead) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#200010'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
}

// ---------- เมืองทุ่งหญ้า: เอฟเฟกต์เคลื่อนไหว ----------
const BUNNIES = [{ hx: 330, hy: 380, x: 330, y: 380 }, { hx: 560, hy: 250, x: 560, y: 250 }, { hx: 150, hy: 480, x: 150, y: 480 }, { hx: 700, hy: 440, x: 700, y: 440 }].map((b, i) => Object.assign(b, { st: 0, wait: i, hop: 0, tx: 0, ty: 0, face: 1 }));
let lastDecorT = 0;
function updateBunnies() {
  const dt = Math.min(0.1, Math.max(0, G.t - lastDecorT)); lastDecorT = G.t;
  for (const b of BUNNIES) {
    if (b.st === 0) { b.wait -= dt; if (b.wait <= 0) { const a = Math.random() * 6.28, d = 14 + Math.random() * 18; b.tx = clamp(b.hx + Math.cos(a) * 40 + Math.cos(a) * d * 0, b.hx - 50, b.hx + 50); b.ty = clamp(b.hy + Math.sin(a) * 26, b.hy - 30, b.hy + 30); b.st = 1; b.hop = 0; b.face = b.tx >= b.x ? 1 : -1; if (Math.hypot(P.x - b.x, P.y - b.y) < 60) { b.tx = b.x + (b.x - P.x) * 0.7; b.ty = b.y + (b.y - P.y) * 0.4; b.face = b.tx >= b.x ? 1 : -1; } } }
    else { b.hop += dt * 3.2; const k = Math.min(1, dt * 3.2); b.x += (b.tx - b.x) * k * 0.9; b.y += (b.ty - b.y) * k * 0.9; if (b.hop >= 1) { b.st = 0; b.wait = 0.8 + Math.random() * 2.4; } }
  }
}
function drawBunny(b) {
  const h = b.st === 1 ? Math.sin(Math.min(1, b.hop) * Math.PI) * 6 : 0, x = Math.round(b.x), y = Math.round(b.y - h);
  shadow(b.x, b.y + 1, 5 - h * 0.3, 0.28);
  ctx.save(); ctx.translate(x, y); ctx.scale(b.face, 1);
  const O = '#2a2236'; ctx.fillStyle = O; ctx.fillRect(-6, -9, 12, 10); ctx.fillRect(1, -17, 4, 9); ctx.fillRect(-2, -16, 3, 8);
  ctx.fillStyle = '#f4f4fa'; ctx.fillRect(-5, -8, 10, 8); ctx.fillRect(2, -16, 2, 8); ctx.fillRect(-1, -15, 2, 7); ctx.fillStyle = '#ffb0c8'; ctx.fillRect(2, -15, 1, 5);
  ctx.fillStyle = '#cfd0e0'; ctx.fillRect(-5, -2, 10, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(-4, -7, 3, 3); ctx.fillStyle = '#2a2236'; ctx.fillRect(3, -6, 1, 2); ctx.fillStyle = '#ff90a8'; ctx.fillRect(4, -4, 1, 1);
  ctx.restore();
}
function drawProp(pr) {
  const p = pr.p, behind = pr.fade && P.y < pr.y && P.x + 14 > pr.left && P.x - 14 < pr.left + p.w && P.y + 4 > pr.top && P.y - 38 < pr.y;
  pr.a = (pr.a == null ? 1 : pr.a) + ((behind ? 0.42 : 1) - (pr.a == null ? 1 : pr.a)) * 0.2;
  if (pr.a < 0.999) ctx.globalAlpha = pr.a;
  ctx.drawImage(p.img, Math.round(pr.left), Math.round(pr.top), p.w, p.h); ctx.globalAlpha = 1;
}
function drawTownDecor() {
  const t = G.t, g = TOWN_NPCS.Gate, gx = g.x;
  updateBunnies();
  // ประกายผิวน้ำ
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 60; i++) { const y = (i * 37 + t * (6 + (i % 3) * 4)) % TOWN.h, off = ((i * 53) % 54) - 27; ctx.globalAlpha = 0.3 + 0.35 * Math.sin(t * 2 + i); ctx.fillRect(Math.round(riverX(y) + off), Math.round(y), 3 + (i % 3) * 2, 1); }
  ctx.globalAlpha = 1;
  // ประตูดันเจียน: วงวาร์ปหมุนอยู่หลังโค้ดหิน
  const pulse = 0.8 + 0.2 * Math.sin(t * 3);
  ctx.save(); ctx.beginPath(); ctx.rect(gx - 22, 88, 44, 54); ctx.clip();
  ctx.fillStyle = '#1a0f46'; ctx.fillRect(gx - 22, 88, 44, 54);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.7 - i * 0.1; ctx.fillStyle = ['#4a2cd8', '#7a5cff', '#a88cff', '#d8c8ff', '#ffffff'][i]; const s = (10 + i * 12) * pulse; ctx.beginPath(); ctx.ellipse(gx, 120, s * 0.5, s * 0.78, 0, 0, 6.3); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore();
  for (let i = 0; i < 10; i++) { const a = t * 2.4 + i * 0.628, rr = 6 + (i % 3) * 6; ctx.fillStyle = i % 2 ? '#fff' : '#d8c0ff'; ctx.fillRect(Math.round(gx + Math.cos(a) * rr * 1.2), Math.round(120 + Math.sin(a) * rr * 1.5), 2, 2); }
  light(gx, 118, 70, '#9a7cff', 0.55 * pulse); light(gx, 130, 120, '#7a5cff', 0.2);
  // กระถางไฟข้างประตู
  for (const bx of [gx - 58, gx + 58]) {
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(bx - 5, 140, 10, 8); ctx.fillStyle = '#3a2c20'; ctx.fillRect(bx - 6, 138, 12, 3); ctx.fillRect(bx - 2, 148, 4, 5);
    const fl = Math.sin(t * 14 + bx) * 1.2; ctx.fillStyle = '#ff7a1e'; ctx.fillRect(bx - 3, Math.round(132 + fl), 6, 7); ctx.fillStyle = '#ffc03a'; ctx.fillRect(bx - 2, Math.round(133 + fl), 4, 5); ctx.fillStyle = '#fff2b0'; ctx.fillRect(bx - 1, Math.round(135 + fl), 2, 3);
    light(bx, 136, 40, '#ff9a3a', 0.5 + 0.12 * Math.sin(t * 11 + bx));
  }
  for (const k of ['Shop', 'Upgrade', 'Reset', 'Stash']) { const n = TOWN_NPCS[k]; light(n.x, n.y - 30, 34, '#ffdc90', 0.26 + 0.06 * Math.sin(t * 5 + n.x)); }
  for (const [x, y] of [[420, 190], [540, 190], [406, 454], [530, 454], [790, 306], [790, 392]]) light(x, y - 28, 26, '#ffe8a0', 0.4 + 0.08 * Math.sin(t * 4 + x));
  label('DUNGEON GATE', gx, 66, '#ffe9a0', 11); drawTowerTown();
}
function drawTownAir() {
  const t = G.t;
  // ผีเสื้อ
  const cols = ['#ffd84a', '#ff8ab8', '#8ad0ff', '#ffffff', '#c8a0ff', '#ff9a4a', '#ffe8a0'];
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 92 + Math.sin(t * 0.4 + i) * 60 + Math.sin(t * 1.3 + i * 2) * 10, y = 190 + (i * 61) % 300 + Math.cos(t * 0.5 + i * 1.7) * 40 + Math.sin(t * 2.1 + i) * 6;
    const wv = Math.abs(Math.sin(t * 13 + i * 3)), w = 1 + Math.round(wv * 2); ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(Math.round(x) - w - 1, Math.round(y) - 2, w + 1, 3); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 2, w + 1, 3); ctx.fillStyle = '#2a2236'; ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
  }
  // ผึ้งรอบรัง
  for (let i = 0; i < 5; i++) { const a = t * 2.6 + i * 1.26, x = 780 + Math.cos(a) * (12 + i * 2), y = 214 + Math.sin(a * 1.3) * 9; ctx.fillStyle = '#2a2236'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2); ctx.fillStyle = '#ffd84a'; ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), Math.round(y) - 2, 1, 1); }
}
let ringSpr = null;
function ringSprite() {
  if (ringSpr) return ringSpr; ringSpr = {};
  for (const [k, a, b] of [['idle', '#b070ff', '#e8d0ff'], ['on', '#ff5a8a', '#ffd0dc'], ['done', '#5a9a80', '#a8d8c0']]) {
    const c = mkCanvas(84, 60), g = c.getContext('2d'), el2 = (rx, ry, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(42, 30, rx, ry, 0, 0, 6.3); g.stroke(); };
    g.globalAlpha = 0.28; g.fillStyle = a; g.beginPath(); g.ellipse(42, 30, 38, 26, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;
    el2(39, 27, '#1c1034', 4); el2(39, 27, a, 2); el2(32, 22, a, 1); el2(14, 10, b, 1);
    g.strokeStyle = b; g.lineWidth = 1; for (const o of [0, 1.047]) { g.beginPath(); for (let i = 0; i < 4; i++) { const t = o + i * 2.094 - 1.57; g[i ? 'lineTo' : 'moveTo'](42 + Math.cos(t) * 32, 30 + Math.sin(t) * 22); } g.stroke(); }
    ringSpr[k] = c;
  }
  return ringSpr;
}
function drawDungeonDecor() {
  if (G.tower) return drawTowerDecor();
  const S = ringSprite(), t = G.t;
  for (const r of G.rings) {
    if (r.x < G.cam.x - 60 || r.x > G.cam.x + VIEW_W + 60 || r.y < G.cam.y - 50 || r.y > G.cam.y + VIEW_H + 50) continue;
    const k = r.done ? 'done' : r.on ? 'on' : 'idle'; ctx.globalAlpha = r.done ? 0.5 : 0.8 + 0.2 * Math.sin(t * 3 + r.x); ctx.drawImage(S[k], Math.round(r.x - 42), Math.round(r.y - 30)); ctx.globalAlpha = 1;
    if (r.done) continue;
    for (let i = 0; i < 8; i++) { const a = t * (r.on ? 2.4 : 0.9) + i * 0.785; ctx.fillStyle = i % 2 ? '#ffffff' : r.on ? '#ff8aa8' : '#d0a0ff'; ctx.fillRect(Math.round(r.x + Math.cos(a) * 36) - 1, Math.round(r.y + Math.sin(a) * 25 - (r.on ? 0 : 2 + 2 * Math.sin(t * 4 + i))) - 1, 3, 3); }
    light(r.x, r.y, 60, r.on ? '#ff4a7a' : '#a060ff', 0.4);
  }
}
// ลูกศรชี้บอสเมื่ออยู่นอกจอ
function drawBossArrow(cx, cy) {
  const b = G.bossRef; if (!b || b.dead) return; const x = b.x - cx, y = b.y - cy; if (x > 0 && x < VIEW_W && y > 0 && y < VIEW_H) return;
  const a = Math.atan2(b.y - P.y, b.x - P.x), X = P.x - cx + Math.cos(a) * 60, Y = P.y - cy - 12 + Math.sin(a) * 50;
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); ctx.rotate(a); ctx.fillStyle = '#2a0a1a'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, -9); ctx.lineTo(-7, 9); ctx.fill(); ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.fill(); ctx.restore();
}

function drawPlayer() {
  const frame = P.moving ? 2 + (Math.floor(P.step) % 4) : Math.floor(G.t * 1.8) % 2;
  const spr = chibiImg(playerDesc(save), frame), hop = P.leap ? Math.sin(clamp((G.t - P.leap.t) / P.leap.d, 0, 1) * Math.PI) * 34 : P.moving ? Math.abs(Math.sin(P.step * Math.PI / 2)) * 1.2 : 0;
  const dead = G.dead, ang = Math.atan2(P.aimY, P.aimX);
  shadow(P.x, P.y + 1, Math.max(5, 11 - hop * 0.5), 0.34);
  if (G.veil > G.t) ctx.globalAlpha = 0.38;
  if (P.face < 0 && !dead) drawWeapon(save.cls, P.x - 7, P.y - 11 - hop, ang, P.swing);
  ctx.save();
  if (dead) { ctx.translate(P.x, P.y + 3); ctx.rotate(1.4 * P.face); ctx.translate(-P.x, -P.y - 3); ctx.globalAlpha = 0.85; }
  if (P.roll) { const q = clamp((G.t - P.roll.t) / P.roll.d, 0, 1); ctx.translate(P.x, P.y - 9); ctx.rotate(q * 6.283 * (P.dx < 0 ? -1 : 1)); ctx.translate(-P.x, -P.y + 9); }
  drawImg(spr, P.x, P.y + 3 - hop, 1, P.face < 0, P.hurt > 0, 1, 1, 0);
  ctx.restore();
  if (P.face >= 0 && !dead) drawWeapon(save.cls, P.x + 7, P.y - 11 - hop, ang, P.swing);
  ctx.globalAlpha = 1; drawGuard();
  label(save.name || 'Hero', P.x, P.y + 17, '#ffffff', 10);
  if (!dead && WEAPONS[save.wid]) { // แสงธาตุบนอาวุธ
    const wc = weaponKind(WEAPONS[save.wid])[1]; light(P.x + Math.cos(ang) * 14, P.y - 9 + Math.sin(ang) * 14, 15, wc, 0.5);
    if (Math.random() < 0.12) G.fx.push({ k: 'dot', x: P.x + Math.cos(ang) * 16, y: P.y - 9 + Math.sin(ang) * 16, vx: rnd(-6, 6), vy: rnd(-26, -10), col: wc, t: 0, d: 0.4 });
  }
  if (F.fx.orbit && !dead && G.scene === 'dungeon') for (let i = 0; i < 3; i++) { const a = G.t * 4.2 + i * 2.094, bx = P.x + Math.cos(a) * ORBIT_R, by = P.y - 6 + Math.sin(a) * ORBIT_R * 0.75; ctx.save(); ctx.translate(Math.round(bx), Math.round(by)); ctx.rotate(a + 1.57); ctx.fillStyle = '#1c2040'; ctx.fillRect(-9, -3, 18, 6); ctx.fillStyle = '#c0d0ff'; ctx.fillRect(-8, -2, 16, 4); ctx.fillStyle = '#fff'; ctx.fillRect(-8, -2, 16, 1); ctx.restore(); light(bx, by, 16, '#90a8ff', 0.35); }
  if (G.scene === 'dungeon' && !dead) {
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(P.x + P.aimX * 24), Math.round(P.y - 8 + P.aimY * 24), 2, 2); ctx.globalAlpha = 1;
    if (save.cls === 'Arcanist') light(P.x + P.face * 12, P.y - 13, 16, '#b48cff', 0.55);
    light(P.x, P.y - 8, 40, '#fff0c0', 0.07);
    if (G.buff && G.t < G.buff.until) { for (let i = 0; i < 3; i++) { const a = G.t * 3 + i * 2.094; ctx.fillStyle = i ? G.buff.col : GOLD; ctx.fillRect(Math.round(P.x + Math.cos(a) * 17) - 1, Math.round(P.y - 6 + Math.sin(a) * 7 - 6 * Math.sin(G.t * 2 + i)) - 2, 3, 5); } light(P.x, P.y - 8, 34, G.buff.col, 0.38 + 0.12 * Math.sin(G.t * 8)); if (Math.random() < 0.3) G.fx.push({ k: 'dot', x: P.x + rnd(-8, 8), y: P.y, vx: 0, vy: -26, col: G.buff.col, t: 0, d: 0.5 }); }
  }
}
function drawAlt(a) { // อาชีพอื่นของผู้เล่น ยืนถืออาวุธของตัวเอง
  const d = a.data, desc = playerDesc(d || { cls: a.cls, look: { hair: 0, hc: CLASS_ORDER.indexOf(a.cls), skin: 0 }, eq: {} }), t = G.t + a.x, left = a.x > 480, w = d && WEAPONS[d.wid] ? WEAPONS[d.wid].tier : 1, m = left ? -1 : 1, bow = a.cls === 'Stalker';
  shadow(a.x, a.y + 1, 11, 0.32); light(a.x, a.y - 16, 30, CLASSES[a.cls].col, 0.16 + 0.05 * Math.sin(t * 2));
  drawImg(chibiImg(desc, Math.floor(t * 1.5) % 2), a.x, a.y + 3, 1, left, false, 1, 1, 0);
  drawWeaponAt(ctx, a.cls, w, a.x + 11 * m, a.y - 10, bow ? (left ? Math.PI + 0.2 : -0.2) : left ? -Math.PI + 1.15 : -1.15, 0.8, G.t);
  label(d ? d.name : CLASSES[a.cls].name, a.x, a.y + 17, '#ffffff', 10); label(d ? a.cls + ' Lv.' + d.lvl : 'ตัวละครใหม่', a.x, a.y + 28, d ? '#a8e4ff' : '#ffe9a0', 9);
  if (nearNpc() === a.key) label('[E] คุย', a.x, a.y - 60 - Math.abs(Math.sin(G.t * 6)) * 3, '#9aff9a', 12);
}
function drawNpc(k) {
  const n = TOWN_NPCS[k], frame = Math.floor(G.t * 1.6 + n.x * 0.01) % 2, spr = chibiImg(npcDesc(k), frame);
  shadow(n.x, n.y + 1, 11, 0.32); drawImg(spr, n.x, n.y + 3, 1, n.x > 480, false, 1, 1, 0);
  label(n.label, n.x, n.y + 17, '#ffe9a0', 10);
  if (nearNpc() === k) { label('[E]', n.x, n.y - 58 - Math.abs(Math.sin(G.t * 6)) * 3, '#9aff9a', 12); }
}
function drawEnemy(e) {
  const img = monsterImg(e.key, e.tint, e.lunge > 0 ? 4 : 10 + Math.floor(e.anim * 2) % 8, e.size), scale = 1, vh = e.size * 1.45;
  const hov = (e.d.hover || 0) + (e.d.hover ? Math.sin(G.t * 5 + e.bob) * 2 : 0);
  const a = Math.min(1, e.spawnT / 0.45), sq = Math.sin(e.anim * 2.4) * (e.moving ? 0.035 : 0.02);
  let sx = 1 - sq, sy = 1 + sq, rot = e.moving ? Math.sin(e.anim * 1.2) * 0.07 : 0, alpha = a;
  if (e.dead) { alpha = Math.max(0, 1 - e.deadT * 2.2); sx = 1 + e.deadT * 0.8; sy = Math.max(0.05, 1 - e.deadT * 1.6); }
  const lunge = e.lunge > 0 ? Math.sin(e.lunge / 0.18 * Math.PI) * 6 * e.face : 0;
  const drop = (1 - a) * -26;
  shadow(e.x, e.y + 2, e.size * 0.52 * (e.dead ? Math.max(0.2, 1 - e.deadT) : 1), 0.3 * alpha);
  ctx.globalAlpha = alpha;
  drawImg(img, e.x + lunge, e.y + 2 - hov + drop, scale, e.face < 0, e.flash > 0, sx, sy, rot);
  if (e.spawnT < 0.45) { ctx.globalAlpha = 0.7 * (1 - a); ctx.strokeStyle = e.boss ? '#ff6a8a' : '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(e.x, e.y + 2, e.size * 0.6 * a, 0, 6.3); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (e.elite && !e.dead) { light(e.x, e.y - e.size * 0.5, e.size * 0.9, '#ffd040', 0.35); const bs = Math.sin(G.t * 6) * 0.5; ctx.fillStyle = '#ffd040'; ctx.fillRect(Math.round(e.x - 1), Math.round(e.y - vh - hov - 12 + bs), 4, 4); }
  if (e.frozen > G.t && !e.dead) { // หุ้มด้วยน้ำแข็ง: ย้อมตัวเป็นฟ้า + ผลึกเกาะเท้า
    const w = sw(img), h = sh(img); ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y + 2 - hov)); if (e.face < 0) ctx.scale(-1, 1); ctx.globalAlpha = 0.62; ctx.drawImage(tintOf(img, '#8edcff'), -w / 2, -h, w, h); ctx.restore();
    const s = vSpike('#a8e4ff'), q = e.size * 0.62; ctx.globalAlpha = 0.9; for (const [u, z] of [[-0.6, 0.7], [0.55, 0.8], [0, 0.6]]) ctx.drawImage(s, e.x + u * e.size * 0.7 - q * z * 0.35, e.y + 4 - q * z, q * z * 0.62, q * z); ctx.globalAlpha = 1; light(e.x, e.y - e.size * 0.5, e.size, '#8edcff', 0.35);
  }
  if (e.poisonUntil > G.t && !e.dead) light(e.x, e.y - e.size * 0.4, e.size * 0.7, '#6ad030', 0.35);
  if (e.burnUntil > G.t && !e.dead) light(e.x, e.y - e.size * 0.4, e.size * 0.8, '#ff7a20', 0.4);
  if (e.boss && !e.dead) light(e.x, e.y - e.size * 0.5, e.size * 1.1, '#ff4a8a', 0.22 + 0.08 * Math.sin(G.t * 4));
  if (!e.dead && e.hp < e.max && !e.boss) {
    const bw = Math.max(14, e.size * 0.8), x = e.x - bw / 2, y = e.y - vh - hov - 6;
    ctx.fillStyle = '#12060c'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, Math.round(bw) + 2, 5);
    ctx.fillStyle = '#4a1a24'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw), 3);
    ctx.fillStyle = e.elite ? '#ffb030' : '#e84a4a'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw * Math.max(0, e.hp / e.max)), 3);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw * Math.max(0, e.hp / e.max)), 1);
  }
}

function drawProjectiles() {
  for (const p of G.eprojs) drawEshot(p);
  for (const p of G.projs) drawShot(p);
}
function drawFx(ground) {
  for (const f of G.fx) {
    if (VGROUND.has(f.k) !== !!ground) continue;
    const k = Math.min(1, f.t / f.d);
    if (VFX[f.k]) { VFX[f.k](f, k); ctx.globalAlpha = 1; continue; }
if (f.k === 'ring') {
      const rr = f.rad * (0.25 + 0.75 * Math.sqrt(k)); ctx.save(); ctx.globalAlpha = (1 - k) * 0.3; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, 6.3); ctx.fill();
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 3 * (1 - k) + 1; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.x, f.y, rr * 0.97, 0, 6.3); ctx.stroke(); ctx.restore();
      light(f.x, f.y, f.rad * 1.1, f.col, (1 - k) * 0.5);
    } else if (f.k === 'tele') {
      { const im = vCircle(f.col, 4), S = f.rad * 2.1; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(-f.t * 2); ctx.globalAlpha = 0.5 + 0.4 * k; ctx.drawImage(im, -S / 2, -S / 2, S, S); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = 0.18 + 0.12 * Math.sin(f.t * 18); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.rad, 0, 6.3); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = f.col; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -f.t * 30; ctx.beginPath(); ctx.arc(f.x, f.y, f.rad, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.rad * k, 0, 6.3); ctx.stroke(); ctx.restore();
    } else if (f.k === 'pillar') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const h = 90 * Math.sin(Math.min(1, k * 1.4) * 1.57), w = 18 * (1 - k) + 4; const grd = ctx.createLinearGradient(0, f.y, 0, f.y - h); grd.addColorStop(0, f.col); grd.addColorStop(1, f.col + '00');
      ctx.globalAlpha = 1 - k; ctx.fillStyle = grd; ctx.fillRect(Math.round(f.x - w / 2), Math.round(f.y - h), Math.round(w), Math.round(h)); ctx.restore();
    } else if (f.k === 'bolt') {
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y);
      const n = 5; for (let i = 1; i < n; i++) { const u = i / n; ctx.lineTo(f.x + (f.x2 - f.x) * u + (Math.random() - 0.5) * 10, f.y + (f.y2 - f.y) * u + (Math.random() - 0.5) * 10); } ctx.lineTo(f.x2, f.y2); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); light(f.x2, f.y2, 22, '#ffe84a', (1 - k) * 0.6);
    } else if (f.k === 'ghost') {
      ctx.globalAlpha = (1 - k) * 0.28; drawImg(tintOf(f.img, '#7ac8ff'), f.x, f.y + 3, 1, f.flip, false, 1, 1, 0); ctx.globalAlpha = (1 - k) * 0.3; drawImg(f.img, f.x, f.y + 3, 1, f.flip, false, 1, 1, 0); ctx.globalAlpha = 1;
    } else if (f.k === 'dot') {
      ctx.globalAlpha = 1 - k; ctx.fillStyle = f.col; const s = 2.4 * (1 - k * 0.7); ctx.beginPath(); ctx.moveTo(f.x, f.y - s); ctx.lineTo(f.x + s * 0.7, f.y); ctx.lineTo(f.x, f.y + s); ctx.lineTo(f.x - s * 0.7, f.y); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
}
function nearNpc() {
  if (G.scene !== 'town') return null;
  let best = null, bd = 34;
  for (const k in TOWN_NPCS) { const n = TOWN_NPCS[k], d = Math.hypot(n.x - P.x, n.y - P.y); if (d < bd) { bd = d; best = k; } }
  for (const a of townAlts()) { const d = Math.hypot(a.x - P.x, a.y - P.y); if (d < bd) { bd = d; best = a.key; } }
  return best;
}
