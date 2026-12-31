// ===================== หอคอย 100 ชั้น: คลื่นมอน ชั้นละ 50 ตัว ทยอยเกิดครั้งละ 10 ทุก 4 วิ =====================
const TOWER = { floors: 100, per: 50, batch: 10, every: 4, cap: 70, hp: 0.5, dmg: 0.42, soul: 0.75, gold: 1.5, xp: 0.35, w: 840, h: 540 };
const towerStage = f => 1 + (f - 1) * 0.2; // ชั้น 1 = ด่าน 1, ชั้น 100 ≈ เกินด่าน 20 เล็กน้อย
const towerStone = f => 2 + Math.floor(f / 10) + (f % 10 === 0 ? 5 : 0);
const lerpScale = (fn, s) => { const a = Math.floor(s), k = s - a; return k ? fn(a) * Math.pow(fn(a + 1) / fn(a), k) : fn(a); };
const TOWER_ZONES = [
  Object.assign({}, ZONES[0], { name: 'โถงศิลา', g1: '#b4bca6', g2: '#a6b09a', wall: '#6a7a6a', wallTop: '#94a68e', sky: '#1a2440' }),
  Object.assign({}, ZONES[1], { name: 'หอดวงดาว', g1: '#8c80c4', g2: '#8074ba', sky: '#1a1440' }),
  Object.assign({}, ZONES[2], { name: 'วิหารสุริยะ', g1: '#dcc48a', g2: '#d2b87c', sky: '#40240e' }),
  Object.assign({}, ZONES[3], { name: 'ยอดหอเหมันต์', g1: '#c4dcee', g2: '#b6d0e6', sky: '#101c40' }),
];
const towerZone = f => TOWER_ZONES[clamp(Math.floor((f - 1) / 25), 0, 3)];
const TC = ['#8ae0a0', '#c090ff', '#ffc84a', '#8cdcff'];
const towerCol = f => TC[clamp(Math.floor((f - 1) / 25), 0, 3)];
function towerMobs(f) { // 3 ชนิดต่อชั้น ยิงไกลไม่เกิน 1 ชนิด
  const r = seeded(f * 7919 + 5), top = clamp(Math.floor((f - 1) / 25), 0, 3); for (let i = 0; i < 4; i++) r();
  const all = []; for (let i = 0; i <= top; i++) all.push(...ZONES[i].mon); const o = [];
  while (o.length < 3) { const own = o.length === 0 ? ZONES[top].mon : all, k = own[Math.floor(r() * own.length)]; if (o.includes(k) || (MON[k].shoot && o.some(q => MON[q].shoot))) continue; o.push(k); } return o;
}
function buildTowerBg(f) {
  const z = towerZone(f), W = TOWER.w, H = TOWER.h, c = mkCanvas(W, H), g = c.getContext('2d'), rng = seeded(991 + Math.floor((f - 1) / 25)), col = towerCol(f);
  floorTiles(g, W, 70, H, z.g1, z.g2, rng, shade(z.g2, -0.14));
  // พรมวงกลมกลางห้อง
  const cx = W / 2, cy = 310; for (const [rx, ry, cl, a] of [[232, 158, shade(z.wall, -0.35), 0.5], [224, 151, shade(z.g2, -0.22), 1], [212, 142, shade(z.g1, 0.1), 1], [206, 138, z.g2, 1]]) { g.globalAlpha = a; g.fillStyle = cl; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1;
  g.globalAlpha = 0.5; g.drawImage(vCircle(col, 4), cx - 200, cy - 134, 400, 268); g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const a = i * 0.5236, x = cx + Math.cos(a) * 218, y = cy + Math.sin(a) * 147; px(g, shade(z.wall, -0.4), x - 5, y - 4, 10, 8); px(g, col, x - 3, y - 3, 6, 5); px(g, '#ffffff', x - 2, y - 3, 2, 2); }
  // กำแพงบน + หน้าต่างเห็นฟ้ากลางคืน
  px(g, '#0c1230', 0, 0, W, 24); brickBand(g, 0, 24, W, 58, z.wall, z.wallTop);
  for (let x = 70; x < W; x += 140) {
    px(g, shade(z.wall, -0.5), x - 21, 28, 42, 46); px(g, '#101a4a', x - 18, 31, 36, 40); px(g, '#1c3070', x - 18, 50, 36, 21);
    for (let i = 0; i < 18; i++) px(g, shade(AURORA[i % AURORA.length], 0), x - 18 + i * 2, 42 + Math.sin(i * 0.5 + x) * 5, 2, 9 - (i % 3)); for (let i = 0; i < 9; i++) px(g, '#ffffff', x - 17 + rng() * 34, 32 + rng() * 14, 1, 1);
    px(g, shade(z.wall, -0.4), x - 1, 31, 2, 40); px(g, shade(z.wall, -0.4), x - 18, 50, 36, 2); px(g, z.wallTop, x - 23, 72, 46, 5); px(g, shade(z.wallTop, 0.3), x - 23, 72, 46, 1);
    g.globalAlpha = 0.13; g.fillStyle = '#dff0ff'; g.beginPath(); g.moveTo(x - 18, 84); g.lineTo(x + 18, 84); g.lineTo(x + 58, 190); g.lineTo(x - 2, 190); g.fill(); g.globalAlpha = 1;
  }
  for (let x = 140; x < W - 40; x += 140) { px(g, '#14182e', x - 11, 26, 22, 46); px(g, col, x - 9, 28, 18, 40); px(g, shade(col, -0.3), x - 9, 28, 4, 40); px(g, GOLD, x - 9, 28, 18, 3); g.fillStyle = GOLD; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 6, 48); g.lineTo(x, 56); g.lineTo(x - 6, 48); g.fill(); px(g, z.wall, x - 9, 64, 5, 5); px(g, z.wall, x + 4, 64, 5, 5); }
  px(g, shade(z.wall, -0.5), 0, 82, W, 3); g.globalAlpha = 0.25; px(g, '#000', 0, 85, W, 8); g.globalAlpha = 1;
  for (const x of [0, W - 12]) { px(g, z.wall, x, 24, 12, H); px(g, z.wallTop, x ? x : 0, 24, 9, H); px(g, shade(z.wall, -0.5), x ? x : 11, 24, 1, H); } px(g, z.wallTop, 0, H - 10, W, 10); px(g, shade(z.wall, -0.5), 0, H - 11, W, 1); px(g, shade(z.wallTop, 0.3), 0, H - 10, W, 1);
  for (const [x, y] of TOWER_PIL) { softShadow(g, x + 6, y + 2, 30, 11, 0.5); px(g, '#141a30', x - 17, y - 8, 34, 12); px(g, z.wallTop, x - 16, y - 7, 32, 9); px(g, '#141a30', x - 13, y - 66, 26, 60); px(g, z.wall, x - 12, y - 66, 24, 59); px(g, shade(z.wall, 0.25), x - 10, y - 66, 5, 59); px(g, shade(z.wall, -0.25), x + 6, y - 66, 5, 59); px(g, '#141a30', x - 17, y - 76, 34, 12); px(g, z.wallTop, x - 16, y - 75, 32, 9); px(g, shade(z.wallTop, 0.3), x - 16, y - 75, 32, 2); px(g, col, x - 3, y - 46, 6, 14); px(g, '#fff', x - 2, y - 45, 2, 6); }
  return bakeTint(c, z.id);
}
const TOWER_PIL = [[150, 190], [690, 190], [150, 450], [690, 450]];
function enterTower(f) {
  f = clamp(f, 1, Math.min(TOWER.floors, (save.tower || 0) + 1)); resetScene(); G.scene = 'dungeon';
  G.tower = { f, from: f, out: 0, next: 1.2, left: { [f]: TOWER.per }, wait: 0, bg: -1, cleared: 0 };
  G.totals = { kills: 0, gold: 0, souls: 0, stone: 0 }; G.run = { hits: 0, sw: false, bl: [] };
  G.maze = null; G.world = { w: TOWER.w, h: TOWER.h }; G.bounds = { x0: 16, y0: 92, x1: TOWER.w - 16, y1: TOWER.h - 16 }; G.solids = TOWER_PIL.map(([x, y]) => ({ x: x - 15, y: y - 8, w: 30, h: 11 }));
  G.pc = 0; G.cellD = Array(CELLS).fill(0); G.visited = {}; towerSetFloor(f); P.x = TOWER.w / 2; P.y = 310; P.hp = F.maxHp; closePanel();
  toast('หอคอย ชั้น ' + f + ' — ' + G.zone.name, '#ffe9a0');
}
function towerSetFloor(f) {
  const T = G.tower, th = Math.floor((f - 1) / 25); G.stage = towerStage(f); G.zone = towerZone(f); T.f = f; T.mobs = towerMobs(f);
  if (T.bg !== th) { T.bg = th; if (G.dunBg) { G.dunBg.width = 0; } G.bg = G.dunBg = buildTowerBg(f); }
}
const towerAlive = () => { let n = 0; for (const e of G.enemies) if (!e.dead) n++; return n; };
const towerCanSkip = () => !!G.tower && G.tower.out >= TOWER.per && G.tower.f < TOWER.floors && !G.finished && !G.dead;
function towerNext() {
  if (!towerCanSkip()) return false; const T = G.tower, f = T.f + 1; T.out = 0; T.next = 0.8; T.wait = 0; T.left[f] = TOWER.per; towerSetFloor(f);
  addRing(P.x, P.y, 60, towerCol(f), 0.5); G.fx.push({ k: 'pillar', x: P.x, y: P.y, col: towerCol(f), t: 0, d: 0.8 }); if (typeof showBanner === 'function') showBanner('ชั้น ' + f, G.zone.name); return true;
}
function updateTower(dt) {
  const T = G.tower; if (!T || G.dead || G.finished) return;
  if (T.out < TOWER.per) {
    T.next -= dt; if (T.next > 0) return; const n = Math.min(TOWER.batch, TOWER.per - T.out);
    if (towerAlive() + n > TOWER.cap) { T.next = 0.5; return; } // กันมอนล้นจอ
    for (let i = 0; i < n; i++) {
      let x, y, k = 0; do { x = rnd(40, TOWER.w - 40); y = rnd(112, TOWER.h - 34); } while (k++ < 20 && (Math.hypot(x - P.x, y - P.y) < 135 || hitsSolid(x, y, 10)));
      const e = spawnEnemy(T.mobs[i % 5 < 2 ? 0 : i % 5 < 4 ? 1 : 2], x, y, { elite: i === 0 && (T.out % 20 === 0) }); e.fl = T.f; e.aggro = true; fxAdd('dspawn', x, y, 0.7, { rad: 16, col: towerCol(T.f) });
    }
    T.out += n; T.next = TOWER.every; if (T.out >= TOWER.per) T.wait = 1.5; return;
  }
  if (T.f >= TOWER.floors) return;
  if (T.left[T.f] <= 0) { T.wait -= dt; if (T.wait <= 0) towerNext(); }
  else if (save.autoSkip) { T.next -= dt; if (T.next <= 0) towerNext(); } // คงจังหวะ 4 วิ ต่อชุดเดิม
}
function giveStone(n, x, y) { if (n <= 0) return; save.stone += n; if (G.totals) G.totals.stone = (G.totals.stone || 0) + n; if (x !== undefined) addText(x, y, '+' + n + ' ◈', '#7af0e0', true); }
function towerKill(e) {
  const T = G.tower, f = e.fl; if (!T || !f) return; if (e.elite && Math.random() < 0.3) giveStone(1, e.x, e.y - 34);
  if (--T.left[f] > 0) return;
  T.cleared++; const n = towerStone(f), first = f > (save.tower || 0), s = towerStage(f), g = Math.floor(GoldPerKill(s) * 12 * (1 + F.gold / 100)); save.gold += g; G.totals.gold += g; giveStone(n + (first ? 2 : 0), P.x, P.y - 40); healP(F.maxHp * 0.15);
  if (Math.random() < 0.6) giveItem(rollItem(Math.ceil(StageMaxLevel(s)), 0.6));
  if (first) save.tower = f; toast(`ผ่านชั้น ${f}${first ? ' (ครั้งแรก)' : ''}  +${n + (first ? 2 : 0)} ◈  +${fmt(g)} Silver`, '#a0ffd0'); writeSave();
  if (f >= TOWER.floors) { G.finished = true; for (const q of G.enemies) if (!q.dead) { q.dead = true; q.deadT = 0; } after(1.4, () => openPanelRaw('tresult')); }
}
// ---------- หอคอยในเมือง ----------
function drawTowerProp(g, ax, ay) {
  const st = (y, w, h, a) => { px(g, '#1a1c34', ax - w / 2 - 1, y - h - 1, w + 2, h + 2); px(g, a, ax - w / 2, y - h, w, h); px(g, shade(a, 0.22), ax - w / 2, y - h, Math.round(w * 0.22), h); px(g, shade(a, -0.24), ax + w / 2 - Math.round(w * 0.24), y - h, Math.round(w * 0.24), h); for (let q = y - h + 6; q < y - 2; q += 7) px(g, shade(a, -0.16), ax - w / 2, q, w, 1); };
  const rim = (y, w) => { px(g, '#1a1c34', ax - w / 2 - 1, y - 6, w + 2, 7); px(g, '#d8c07a', ax - w / 2, y - 5, w, 5); px(g, '#fff2b8', ax - w / 2, y - 5, w, 1); };
  st(ay, 60, 50, '#7c86a8'); rim(ay - 48, 66); st(ay - 53, 48, 34, '#8c96b8'); rim(ay - 86, 54); st(ay - 91, 36, 28, '#9ca6c8'); rim(ay - 118, 44);
  for (let i = 0; i < 26; i++) { const w = 38 - i * 1.45; px(g, '#1a1c34', ax - w / 2 - 1, ay - 124 - i, w + 2, 1); px(g, i % 6 < 1 ? '#8ac0ff' : '#3a68d0', ax - w / 2, ay - 124 - i, w, 1); px(g, '#7aa8ff', ax - w / 2, ay - 124 - i, w * 0.3, 1); }
  px(g, GOLD, ax - 1, ay - 158, 2, 10); px(g, '#fff', ax - 2, ay - 160, 4, 4);
  for (const [dx, y] of [[-12, -62], [8, -62], [-2, -98]]) { px(g, '#1a1c34', ax + dx - 1, ay + y - 13, 7, 14); px(g, '#ffe28a', ax + dx, ay + y - 12, 5, 12); px(g, '#fff8d8', ax + dx, ay + y - 12, 2, 5); }
  px(g, '#1a1c34', ax - 15, ay - 38, 30, 38); px(g, '#d8c07a', ax - 14, ay - 37, 28, 37); g.clearRect(ax - 11, ay - 33, 22, 33);
}
function drawTowerTown() { // วังวนประตูหอคอย (วาดก่อนพร็อพ)
  const n = TOWN_NPCS.Tower, x = n.x, y = n.y - 14, t = G.t; ctx.fillStyle = '#062a38'; ctx.fillRect(x - 12, y - 34, 24, 34); ctx.save(); ctx.beginPath(); ctx.rect(x - 12, y - 34, 24, 34); ctx.clip();
  for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.75 - i * 0.12; ctx.fillStyle = ['#0a7a90', '#2ac0c8', '#8af0e0', '#ffffff'][i]; const s = (26 - i * 6) * (0.9 + 0.1 * Math.sin(t * 3 + i)); ctx.beginPath(); ctx.ellipse(x, y - 16, s * 0.45, s * 0.7, Math.sin(t + i) * 0.2, 0, 6.3); ctx.fill(); } ctx.restore();
  light(x, y - 16, 54, '#4ae0d8', 0.5); light(x, y - 158, 20, '#fff0a0', 0.5 + 0.2 * Math.sin(t * 3)); ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(x, n.y + 2); ctx.scale(1, 0.55); ctx.rotate(t * 0.5); ctx.drawImage(vCircle('#4ae0d8', 4), -24, -24, 48, 48); ctx.restore();
}
function drawTowerDecor() { const f = G.tower.f, t = G.t, cx = TOWER.w / 2, cy = 310; ctx.save(); ctx.globalAlpha = 0.3 + 0.06 * Math.sin(t * 1.5); ctx.fillStyle = '#fff6d0'; ctx.font = '900 92px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(f), cx, cy + 6); ctx.restore(); for (const [x, y] of TOWER_PIL) light(x, y - 40, 40, towerCol(f), 0.4); }

// ===================== เศษหินศักดิ์สิทธิ์: โรลสเตตไอเทม + ล็อก =====================
// it.base = ค่าพื้นฐานประจำช่อง, it.aff = [[สเตต, ค่า, ล็อก(0/1)], …] ; it.stats = ผลรวม (ใช้คำนวณจริงเหมือนเดิม)
const ROLL_COST = { Common: 1, Magic: 2, Rare: 3, Legendary: 5 };
const itemScale = it => 1 + (it.lvl - 1) * 0.08, affBoost = it => (it.rar === 'Legendary' ? 1.25 : 1);
const statRound = (v, k) => (k === 'MoveSpeed' ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10);
const affRange = (it, k) => { const a = AFFIXES.find(q => q[0] === k), m = itemScale(it) * affBoost(it); return [statRound(a[1] * m, k), statRound(a[2] * m, k)]; };
const lockN = it => it.aff.filter(a => a[2]).length;
const rollCost = it => ROLL_COST[it.rar] * Math.pow(2, lockN(it));
function syncStats(it) { const o = Object.assign({}, it.base); for (const [k, v] of it.aff) o[k] = statRound((o[k] || 0) + v, k); it.stats = o; }
function ensureAff(it) { // ของเก่าก่อนมีระบบนี้: แยกค่าพื้นฐานกับสเตตสุ่มออกจากกัน ค่ารวมเท่าเดิม
  if (it.aff) return it; const B = BASES[it.kind], sc = itemScale(it), base = {}, aff = [];
  for (const k in it.stats) if (B[k]) base[k] = it.stats[k]; else aff.push([k, it.stats[k], 0]);
  let miss = rarityOf(it.rar).aff - aff.length;
  const cand = Object.keys(base).filter(k => AFFIXES.some(a => a[0] === k)).sort((a, b) => base[b] / B[b][1] - base[a] / B[a][1]);
  for (const k of cand) { if (miss <= 0) break; const r = affRange(it, k), b = clamp(base[k] - (r[0] + r[1]) / 2, B[k][0] * sc, B[k][1] * sc), v = statRound(base[k] - b, k); if (v <= 0) continue; base[k] = statRound(b, k); aff.push([k, statRound(it.stats[k] - base[k], k), 0]); miss--; }
  it.base = base; it.aff = aff; return it;
}
function rollStats(it) { // สุ่มใหม่ทุกบรรทัดที่ไม่ได้ล็อก (ไม่ซ้ำกันในชิ้นเดียว)
  ensureAff(it); const c = rollCost(it); if (save.stone < c || lockN(it) >= it.aff.length) return false; save.stone -= c;
  const used = new Set(it.aff.filter(a => a[2]).map(a => a[0])), m = itemScale(it) * affBoost(it), pool = AFFIXES.filter(a => !used.has(a[0])).sort(() => Math.random() - 0.5);
  it.aff = it.aff.map(a => { if (a[2]) return a; const [k, lo, hi] = pool.pop(); return [k, statRound((lo + (hi - lo) * Math.random()) * m, k), 0]; }); syncStats(it); return true;
}
