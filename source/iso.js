// ===================== มุมกล้อง isometric: ตรรกะเกมใช้พิกัดพื้นราบเดิมทั้งหมด เปลี่ยนเฉพาะการฉายภาพ =====================
const IA = 0.76, IB = 0.5, KX = IA * Math.SQRT2, KY = IB * Math.SQRT2; // KX/KY = วงกลมบนพื้น -> วงรีบนจอ
const isoX = (x, y) => (x - y) * IA, isoY = (x, y) => (x + y) * IB;
function unS(sx, sy) { const m = Math.hypot(sx, sy); if (m < 1e-4) return [0, 0]; const x = (sx / IA + sy / IB) / 2, y = (sy / IB - sx / IA) / 2; if (m > 1.5) return [x, y]; const q = m / Math.hypot(x, y) * (0.93 + 0.25 * Math.abs(sy) / m); return [x * q, y * q]; } // จอ -> พื้น (คันบังคับคงความแรงเดิม)
const sA = a => Math.atan2((Math.cos(a) + Math.sin(a)) * IB, (Math.cos(a) - Math.sin(a)) * IA);
const sL = a => Math.hypot((Math.cos(a) + Math.sin(a)) * IB, (Math.cos(a) - Math.sin(a)) * IA);
function faceTo(o, dx, dy) { const m = Math.hypot(dx, dy) || 1, h = (dx - dy) / m, v = (dx + dy) / m; if (Math.abs(h) > 0.12) o.face = h > 0 ? 1 : -1; if (v < -0.22) o.back = true; else if (v > -0.05) o.back = false; }
const backOf = (d, b) => (b ? Object.assign({}, d, { back: 1 }) : d);
let LM = 0, LOX = 0, LOY = 0;
// วาดของตั้งตรง ณ จุดบนพื้น (โค้ดวาดเดิมใช้พิกัดโลกได้เลย)
function UP(x, y, f, h) { const ox = Math.round(isoX(x, y)) - Math.round(x), oy = Math.round(isoY(x, y) - (h || 0)) - Math.round(y), a = LM, b = LOX, c = LOY; ctx.save(); ctx.translate(ox, oy); LM = 1; LOX = ox; LOY = oy; f(); ctx.restore(); LM = a; LOX = b; LOY = c; }
// วาดของที่แนบไปกับพื้น (วงเวท รอยฟันแนวราบ เขตอันตราย)
function PLANE(f, h) { const a = LM, c = LOY; ctx.save(); ctx.transform(IA, IB, -IA, IB, 0, -(h || 0)); LM = 2; LOY = -(h || 0); f(); ctx.restore(); LM = a; LOY = c; }
function STAND(x, y, f) { ctx.save(); ctx.translate(x, y); ctx.transform(0.5 / IA, -0.5 / IA, 0.5 / IB, 0.5 / IB, 0, 0); f(); ctx.restore(); }
// หาพื้นของตัวละครที่เอฟเฟกต์/ตัวเลขนี้ลอยอยู่เหนือหัว
function anchorOf(x, y) {
  let g = y, bd = 1e9; const t = (o, w, h) => { const d = o.y - y; if (d >= 0 && d < bd && d <= h && Math.abs(x - o.x) <= w) { bd = d; g = o.y; } };
  t(P, 18, 46); for (const e of G.enemies) t(e, e.size * 0.5 + 10, e.size * 1.6 + 16); for (const s of G.sums) t(s, 14, 40); return g;
}
const FXPLANE = new Set(['slash', 'spin', 'cracks', 'mcircle', 'flake', 'wave', 'dspawn', 'scorch', 'ring', 'tele']), FXDIR = new Set(['spear', 'spear0', 'shield', 'lash', 'breath', 'claw']);
const FXFLOAT = new Set(['dot', 'shard', 'impact', 'puff', 'wisp', 'bite', 'splash', 'slash', 'spear', 'lash', 'breath', 'claw', 'book']), FXME = new Set(['wings', 'ribbon']);
function drawFx(ground) {
  for (const f of G.fx) {
    if (VGROUND.has(f.k) !== !!ground) continue; const k = f.k;
    if (k === 'bolt') { if (!f.pj) { f.pj = 1; const a = anchorOf(f.x, f.y), b = anchorOf(f.x2, f.y2), h1 = a - f.y, h2 = b - f.y2; [f.x, f.y] = [isoX(f.x, a), isoY(f.x, a) - Math.max(8, h1)]; [f.x2, f.y2] = [isoX(f.x2, b), isoY(f.x2, b) - Math.max(8, h2)]; } fxBody(f); continue; }
    if (k === 'chain') { const X = f.x2, Y = f.y2, y0 = f.y, dx = X - P.x, dy = Y + 6 - P.y; UP(P.x, P.y, () => { f.x = P.x; f.y = P.y - 6; f.x2 = P.x + isoX(dx, dy); f.y2 = P.y - 6 + isoY(dx, dy); fxBody(f); }); f.x2 = X; f.y2 = Y; f.y = y0; continue; }
    if (FXME.has(k)) { UP(P.x, P.y, () => fxBody(f)); continue; }
    if (f.gy === undefined) { f.gx = f.x; f.gy = FXFLOAT.has(k) ? anchorOf(f.x, f.y) : f.y; f.gh = f.gy - f.y; if (k === 'impact' && f.gh < 6) f.gh2 = 9; }
    if (FXPLANE.has(k)) { PLANE(() => { if (f.gh) ctx.translate(0, f.gh); fxBody(f); }, (f.gh || 0) + (k === 'slash' || k === 'spin' ? 9 : 0)); continue; }
    if (f.ox !== undefined) { ctx.save(); ctx.translate(f.ox, f.oy); LM = 1; LOX = f.ox; LOY = f.oy; fxBody(f); LM = 0; ctx.restore(); continue; }
    if (FXDIR.has(k)) { const a = f.a, r = f.range; UP(f.gx, f.gy, () => { f.a = sA(a); f.range = r * sL(a); fxBody(f); }, k === 'spear' || k === 'claw' || k === 'shield' ? 6 : 0); f.a = a; f.range = r; continue; }
    UP(f.gx, f.gy, () => fxBody(f), f.gh2);
  }
}
// ---------- ของอัญเชิญ ----------
const SD0 = Object.assign({}, SDRAW);
const mapS = (s, o, f) => { const b = {}; for (const k in o) { b[k] = s[k]; s[k] = o[k]; } try { f(); } finally { for (const k in b) s[k] = b[k]; } };
Object.assign(SDRAW, {
  sarc(s) { const n = 5; for (let i = n; i > 0; i--) { const a = s.a0 + Math.max(0, s.t / s.d - i * 0.018) * 4 * Math.PI, x = s.cx + Math.cos(a) * s.R, y = s.cy + Math.sin(a) * s.R; ctx.globalAlpha = 0.34 - i * 0.05; ctx.fillStyle = '#7ac8ff'; ctx.beginPath(); ctx.ellipse(isoX(x, y), isoY(x, y) - 9, 11, 7, 0, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; UP(s.x, s.y, () => { shadow(s.x, s.y, 9, 0.28); mapS(s, { a0: 0, R: 0, cx: -9999, cy: -9999, y: s.y - 3 }, () => SD0.sarc(s)); }); },
  ray(s) { UP(P.x, P.y, () => mapS(s, { a: sA(s.a), len: s.len * sL(s.a) }, () => SD0.ray(s))); },
  orb(s) { UP(s.x, s.y, () => SD0.orb(s)); },
  echo(s) { UP(s.x, s.y, () => mapS(s, { a: s.a === undefined ? undefined : sA(s.a) }, () => SD0.echo(s))); },
  ballista(s) { UP(s.x, s.y, () => mapS(s, { a: sA(s.a) }, () => SD0.ballista(s))); },
  banner(s, g) { if (g) PLANE(() => SD0.banner(s, true)); else UP(s.x, s.y, () => SD0.banner(s)); },
  rift(s) { PLANE(() => SD0.rift(s)); },
  wall(s) { const a = sA(s.a), L = s.L * sL(s.a); UP(s.x, s.y, () => mapS(s, { a, L }, () => SD0.wall(s))); },
  undying(s) { const tr = []; for (let i = 0; i < s.tr.length; i += 2) tr.push(isoX(s.tr[i], s.tr[i + 1]), isoY(s.tr[i], s.tr[i + 1]) - 12); mapS(s, { tr, x: isoX(s.x, s.y), y: isoY(s.x, s.y) - 12, a: sA(s.a) }, () => SD0.undying(s)); },
  dagger(s) { const l = s.l.map(d => Object.assign({}, d, { x: isoX(d.x, d.y), y: isoY(d.x, d.y) - 7, r: sA(d.r) })); mapS(s, { l }, () => SD0.dagger(s)); },
});
const drawHaz0 = drawHaz; // เขตอันตรายทั้งหมดนอนราบกับพื้น
function drawProjectiles() {
  for (const p of G.eprojs) { const { x, y, vx, vy } = p; shadow(isoX(x, y), isoY(x, y), 5, 0.22); p.x = isoX(x, y); p.y = isoY(x, y) - 12; p.vx = isoX(vx, vy); p.vy = isoY(vx, vy); drawEshot(p); p.x = x; p.y = y; p.vx = vx; p.vy = vy; }
  for (const p of G.projs) { const { x, y, a } = p; shadow(isoX(x, y), isoY(x, y), 5, 0.2); p.x = isoX(x, y); p.y = isoY(x, y) - 11; p.a = sA(a); drawShot(p); p.x = x; p.y = y; p.a = a; }
}
// ---------- สิ่งปลูกสร้าง ----------
function drawPropIso(pr) {
  const X = pr.X, Y = pr.Y, px0 = isoX(P.x, P.y), py0 = isoY(P.x, P.y), g = pr.g || pr;
  if (g.fst !== G.t) { // ของบังผู้เล่น -> จางลง (คำนวณครั้งเดียวต่อเฟรมต่อกลุ่ม)
    g.fst = G.t; const b = g.box, hit = g.fade && P.x + P.y < g.key && px0 + 11 > b[0] && px0 - 11 < b[2] && py0 > b[1] && py0 - 34 < b[3]; g.a = (g.a == null ? 1 : g.a) + ((hit ? 0.24 : 1) - (g.a == null ? 1 : g.a)) * 0.18;
  }
  if (pr.pre) pr.pre(); if (g.a < 0.995) ctx.globalAlpha = g.a; ctx.drawImage(pr.img, X, Y, pr.w, pr.h); ctx.globalAlpha = 1; if (pr.post) pr.post();
}
const FIRE_FL = ['#ff7a1e', '#ffc03a', '#fff2b0'];
function flameAt(x, y, s) { const t = G.t; for (let i = 0; i < 3; i++) { const w = (4 - i * 1.2) * s, h = (10 - i * 3) * s + Math.sin(t * 13 + x + i) * 1.4; ctx.fillStyle = FIRE_FL[i]; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w, y - h * 0.6, x + Math.sin(t * 9 + x) * 1.4, y - h); ctx.quadraticCurveTo(x + w, y - h * 0.6, x + w, y); ctx.fill(); } }
function render() {
  if (GX.on) ctx.begin();
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.imageSmoothingEnabled = RS < 2; lights.length = 0; LM = 0;
  const shk = G.shake > 0 ? (Math.random() - 0.5) * Math.min(4, G.shake * 12) : 0, cx = Math.round(G.cam.x + shk), cy = Math.round(G.cam.y + shk), town = G.scene === 'town', B = G.bg;
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = town ? '#2c6a34' : voidCol(G.zone); ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save(); ctx.translate(-cx, -cy);
  { const sx = Math.max(0, cx - B.ox), sy = Math.max(0, cy - B.oy), w = Math.min(VIEW_W + 2, B.width - sx), h = Math.min(VIEW_H + 2, B.height - sy); if (w > 0 && h > 0) ctx.drawImage(B, sx, sy, w, h, sx + B.ox, sy + B.oy, w, h); }
  if (town) townDecorIso(); else dungeonDecorIso(cx, cy);
  if (G.haz.length) PLANE(drawHaz0);
  for (const s of G.sums) { if (s.ground) SDRAW[s.k](s); else if (s.k === 'banner') SDRAW.banner(s, true); }
  drawFx(true); drawAwake(0);
  const list = [], see = (x, y, m, up) => { const X = isoX(x, y), Y = isoY(x, y); return X > cx - m && X < cx + VIEW_W + m && Y > cy - 20 && Y < cy + VIEW_H + (up || 90); };
  const ent = (o, f) => list.push({ k: o.x + o.y, f: () => UP(o.x, o.y, f) });
  if (save.cls) ent(P, drawPlayer);
  if (town) {
    for (const k in TOWN_NPCS) if (k !== 'Gate' && k !== 'Tower') ent(TOWN_NPCS[k], () => drawNpc(k));
    for (const a of townAlts()) ent(a, () => drawAlt(a)); for (const b of BUNNIES) ent(b, () => drawBunny(b));
  }
  for (const pr of G.props) if (pr.X < cx + VIEW_W && pr.X + pr.w > cx && pr.Y < cy + VIEW_H && pr.Y + pr.h > cy) list.push({ k: pr.k, f: () => drawPropIso(pr) });
  for (const e of G.enemies) if (see(e.x, e.y, 60, 90)) ent(e, () => drawEnemy(e));
  for (const s of G.sums) if (!s.ground && !s.top) list.push({ k: s.x + s.y - (s.k === 'dagger' ? 30 : 0), f: () => SDRAW[s.k](s) });
  list.sort((a, b) => a.k - b.k); for (const it of list) it.f();
  drawProjectiles(); for (const s of G.sums) if (s.top) SDRAW[s.k](s); drawAwake(1); drawFx();
  if (town) townAirIso();
  for (const t of G.texts) { const k = t.t / t.d, pop = k < 0.15 ? 1 + (0.15 - k) * 4 : 1; ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2; label(t.txt, t.x + t.ox, t.y + t.oy, t.col, t.big ? 16 : 11, pop); ctx.globalAlpha = 1; }
  ctx.globalCompositeOperation = 'lighter';
  if (!G.lite) for (const L of lights) { if (L[0] + L[2] < cx || L[0] - L[2] > cx + VIEW_W || L[1] + L[2] < cy || L[1] - L[2] > cy + VIEW_H) continue; ctx.globalAlpha = L[4]; ctx.drawImage(glowSprite(L[3]), Math.round(L[0] - L[2]), Math.round(L[1] - L[2]), L[2] * 2, L[2] * 2); }
  ctx.globalAlpha = 1; const cfg = AMB[town ? 'Town' : G.zone.id];
  if (cfg) for (const a of G.amb) { const tw = 0.55 + 0.45 * Math.sin(G.t * 3 + a.ph); ctx.globalAlpha = cfg.glow ? tw * 0.9 : 0.8 * a.z; ctx.fillStyle = a.col; ctx.fillRect(Math.round(a.x), Math.round(a.y), cfg.sz, cfg.sz); if (cfg.glow && tw > 0.8) { ctx.globalAlpha = 0.25; ctx.fillRect(Math.round(a.x) - 1, Math.round(a.y), 3, 1); ctx.fillRect(Math.round(a.x), Math.round(a.y) - 1, 1, 3); } }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.restore();
  ctx.drawImage(town ? getVignette() : darkVig(), 0, 0);
  if (town) drawGuide(cx, cy); else drawBossArrow(cx, cy);
  if (P.hurt > 0) { ctx.globalAlpha = 0.09 * (P.hurt / 0.15); ctx.fillStyle = '#ff2a2a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
  if (save.cls && F && P.hp / F.maxHp < 0.3 && !G.dead) { ctx.globalAlpha = 0.12 + 0.08 * Math.sin(G.t * 6); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ctx.strokeRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
  if (G.dead) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#200010'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = 1; }
  if (GX.on) ctx.end();
}
function drawBossArrow(cx, cy) {
  const b = G.bossRef; if (!b || b.dead) return; const bx = isoX(b.x, b.y), by = isoY(b.x, b.y), x = bx - cx, y = by - cy; if (x > 0 && x < VIEW_W && y > 0 && y < VIEW_H) return;
  const px0 = isoX(P.x, P.y), py0 = isoY(P.x, P.y), a = Math.atan2(by - py0, bx - px0);
  ctx.save(); ctx.translate(Math.round(px0 - cx + Math.cos(a) * 62), Math.round(py0 - cy - 12 + Math.sin(a) * 48)); ctx.rotate(a); POLY('#2a0a1a', [[12, 0], [-7, -9], [-7, 9]]); POLY('#ff5a8a', [[9, 0], [-5, -6], [-5, 6]]); ctx.restore();
}
function drawGuide(cx, cy) {
  if (G.scene !== 'town' || !save.cls || save.cleared[1] || uiOpen()) return; const n = TOWN_NPCS.Gate; if (Math.hypot(n.x - P.x, n.y - P.y) < 44) return;
  const px0 = isoX(P.x, P.y), py0 = isoY(P.x, P.y), a = Math.atan2(isoY(n.x, n.y) - py0, isoX(n.x, n.y) - px0), b = 38 + Math.sin(G.t * 5) * 3;
  ctx.save(); ctx.translate(Math.round(px0 - cx + Math.cos(a) * b), Math.round(py0 - cy - 12 + Math.sin(a) * b)); ctx.rotate(a); POLY('#141a42', [[13, 0], [-7, -10], [-3, 0], [-7, 10]]); POLY(GOLD, [[10, 0], [-4, -7], [-1, 0], [-4, 7]]); ctx.restore();
}
function ringSprite() {
  if (ringSpr) return ringSpr; ringSpr = {};
  for (const [k, a, b] of [['idle', '#b070ff', '#e8d0ff'], ['on', '#ff5a8a', '#ffd0dc'], ['done', '#5a9a80', '#a8d8c0']]) {
    const c = mkCanvas(208, 124), g = c.getContext('2d'); g.scale(2, 2); const el2 = (r, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(52, 31, r * KX, r * KY, 0, 0, 6.3); g.stroke(); };
    g.globalAlpha = 0.3; g.fillStyle = a; g.beginPath(); g.ellipse(52, 31, 38 * KX, 38 * KY, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; el2(39, '#1c1034', 4); el2(39, a, 2); el2(32, a, 1); el2(13, b, 1);
    g.strokeStyle = b; g.lineWidth = 1; for (const o of [0, 1.047]) { g.beginPath(); for (let i = 0; i < 4; i++) { const t = o + i * 2.094 - 1.57; g[i ? 'lineTo' : 'moveTo'](52 + Math.cos(t) * 32 * KX, 31 + Math.sin(t) * 32 * KY); } g.stroke(); }
    ringSpr[k] = c;
  }
  return ringSpr;
}
function dungeonDecorIso(cx, cy) {
  const t = G.t;
  for (const q of G.torch || []) if (q[0] > cx - 60 && q[0] < cx + VIEW_W + 60 && q[1] > cy - 60 && q[1] < cy + VIEW_H + 60) { flameAt(q[0], q[1], 0.9); light(q[0], q[1] - 3, 46, q[2], 0.42 + 0.08 * Math.sin(t * 11 + q[0])); }
  if (G.tower) { const f = G.tower.f; PLANE(() => { ctx.translate(TOWER.w / 2, 310); ctx.rotate(-Math.PI / 4); ctx.globalAlpha = 0.32 + 0.06 * Math.sin(t * 1.5); ctx.fillStyle = '#fff6d0'; ctx.font = '900 96px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(f), 0, 6); ctx.globalAlpha = 1; }); for (const [x, y] of TOWER_PIL) light(isoX(x, y), isoY(x, y) - 40, 44, towerCol(f), 0.4); return; }
  const S = ringSprite();
  for (const r of G.rings) {
    const X = isoX(r.x, r.y), Y = isoY(r.x, r.y); if (X < cx - 60 || X > cx + VIEW_W + 60 || Y < cy - 50 || Y > cy + VIEW_H + 50) continue;
    ctx.globalAlpha = r.done ? 0.5 : 0.8 + 0.2 * Math.sin(t * 3 + r.x); ctx.drawImage(S[r.done ? 'done' : r.on ? 'on' : 'idle'], Math.round(X - 52), Math.round(Y - 31), 104, 62); ctx.globalAlpha = 1; if (r.done) continue;
    for (let i = 0; i < 8; i++) { const a = t * (r.on ? 2.4 : 0.9) + i * 0.785; ctx.fillStyle = i % 2 ? '#ffffff' : r.on ? '#ff8aa8' : '#d0a0ff'; ctx.fillRect(Math.round(X + Math.cos(a) * 36 * KX) - 1, Math.round(Y + Math.sin(a) * 36 * KY - (r.on ? 0 : 2 + 2 * Math.sin(t * 4 + i))) - 1, 3, 3); }
    light(X, Y, 64, r.on ? '#ff4a7a' : '#a060ff', 0.4);
  }
}
// ---------- แผนที่ย่อหมุน 45 องศาให้ตรงกับจอ ----------
function drawMinimap() {
  const W = mmc.width, H = mmc.height, town = inTown(), ww = G.world.w, wh = G.world.h, top = town ? 118 : G.maze ? WALL_B : 88, hh = wh - top, k = Math.min(W / (ww + hh), H * 2 / (ww + hh)) * 0.97;
  mmx.setTransform(1, 0, 0, 1, 0, 0); mmx.fillStyle = town ? '#0a1a10' : '#0c1028'; mmx.fillRect(0, 0, W, H);
  const mx = W / 2 - (ww - hh) * k / 2, my = H / 2 - (ww + hh) * k / 4, X = (x, y) => mx + (x - y + top) * k, Y = (x, y) => my + (x + y - top) * k / 2;
  mmx.setTransform(k, k / 2, -k, k / 2, mx + top * k, my - top * k / 2); const box = (c, x, y, w, h) => { mmx.fillStyle = c; mmx.fillRect(x, y, w, h); }, dots = [], dot = (c, o, s) => dots.push([c, X(o.x, o.y), Y(o.x, o.y), s]);
  if (town) {
    box('#4a9a38', 0, top, ww, hh); mmx.save(); mmx.beginPath(); mmx.rect(0, top, ww, hh); mmx.clip(); mmx.strokeStyle = '#e6c88a'; mmx.lineCap = mmx.lineJoin = 'round'; for (const q of TOWN_PATHS) { mmx.lineWidth = q.w * 2; mmx.beginPath(); q.sp.forEach(([x, y], n) => { if (n % 6 === 0) mmx.lineTo(x, y); }); mmx.stroke(); } mmx.restore(); for (let y = top; y < wh; y += 8) if (y < BRIDGE.y0 + 8 || y > BRIDGE.y1 - 14) box('#3aa8e0', riverX(y) - 30, y, 60, 9);
    for (const a of townAlts()) dot(CLASSES[a.cls].col, a, 3); for (const n in TOWN_NPCS) dot(n === 'Gate' ? '#b99cff' : n === 'Tower' ? '#4af0e0' : '#ffd86a', TOWN_NPCS[n], 4);
  } else if (!G.maze) { box('#3a6a9a', 12, 88, ww - 24, wh - 100); mmx.strokeStyle = towerCol(G.tower.f); mmx.lineWidth = 7; mmx.beginPath(); mmx.arc(ww / 2, 310, 180, 0, 6.3); mmx.stroke(); for (const e of G.enemies) if (!e.dead) dot(e.elite ? '#ffb030' : '#ff6a5a', e, 2); }
  else {
    for (let i = 0; i < CELLS; i++) { const c = i % MC, r = Math.floor(i / MC), v = G.visited[i]; box(v ? '#3a6a9a' : '#1a2248', c * CW + 9, WALL_B + r * CH + 9, CW - 18, CH - 18); if (v) for (const j in G.maze.links[i]) { const d = G.maze.links[i][j]; if (d.side) box('#3a6a9a', d.x - 20, d.y - 34, 40, 68); else box('#3a6a9a', d.x - 34, d.y - 12, 68, 44); } }
    for (const r of G.rings) dot(r.done ? '#5ae0a0' : r.on ? '#ff5a8a' : '#c890ff', r, 6); for (const e of G.enemies) if (!e.dead && (e.boss || e.aggro || cellAt(e.x, e.y) === G.pc)) dot(e.boss ? '#ff4aa0' : e.elite ? '#ffb030' : '#ff6a5a', e, e.boss ? 6 : 2);
  }
  mmx.setTransform(1, 0, 0, 1, 0, 0); dot('#ffffff', P, 6); dot('#3ae06a', P, 4); for (const [c, x, y, s] of dots) { mmx.fillStyle = c; mmx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); }
}
let dvg = null; function darkVig() { const v = getVignette(); if (dvg && dvg.v === v) return dvg; dvg = mkCanvas(v.width, v.height); const g = dvg.getContext('2d'); g.drawImage(v, 0, 0); g.globalAlpha = 0.9; g.drawImage(v, 0, 0); dvg.v = v; return dvg; }
