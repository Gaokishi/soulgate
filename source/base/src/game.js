'use strict';
// ===================== ตัวเกม: เซฟ, สเตตัส, ฉาก, ต่อสู้ =====================
let save = null;
let F = null; // สเตตัสสุดท้ายที่คำนวณแล้ว
const G = {
  scene: 'town', eprojs: [], haz: [], t: 0, sceneId: 0, enemies: [], projs: [], fx: [], texts: [], timers: [], cd: {}, cdLen: {},
  cam: { x: 0, y: 0 }, bg: null, solids: [], doors: [], bounds: null, stage: 0, room: 0, alive: [], finished: false, dead: false,
  totals: null, bossRef: null, shake: 0, run: { hits: 0, sw: false, bl: [] },
};
const P = { x: 480, y: 490, r: 5, dash: 0, dashV: 430, dx: 1, dy: 0, hp: 100, face: 1, aimX: 1, aimY: 0, swing: 0, hurt: 0, moving: false, step: 0 };
const input = { keys: {}, mx: 320, my: 180, mouseDown: false, touchAim: null, stick: { x: 0, y: 0 } };
let townBg = null;

// ---------- เซฟ ----------
// ข้อมูลที่แยกต่อตัวละคร (ที่เหลือ เช่น gold, stash, auto ใช้ร่วมกันทุกอาชีพ)
const CHAR_KEYS = ['name', 'cls', 'lvl', 'xp', 'souls', 'spent', 'sk', 'cp', 'look', 'loadout', 'pity', 'pass', 'cleared', 'eq', 'bag', 'wp', 'wid', 'shop', 'shopBr', 'stone', 'tower'];
function switchChar(cls, init) {
  if (!save.cls || cls === save.cls || !CLASSES[cls]) return false;
  const pack = {}; for (const k of CHAR_KEYS) pack[k] = save[k]; save.alts[save.cls] = pack;
  let c = save.alts[cls]; delete save.alts[cls];
  if (!c) { const n = newSave(); c = {}; for (const k of CHAR_KEYS) c[k] = n[k]; c.cls = cls; c.name = (init && init.name) || cls; if (init && init.look) c.look = Object.assign({}, init.look); const d = WEAPON_BY_CLASS[cls][0]; c.wp = { [d.id]: { lv: 1, xp: 0 } }; c.wid = d.id; c.loadout = CLASSES[cls].skills.slice(); }
  for (const k of CHAR_KEYS) save[k] = c[k];
  ensureLoadout(save); G.cd = {}; G.cdLen = {}; G.buff = null; recompute(); P.hp = F.maxHp; writeSave(); return true;
}
// อาชีพที่ไม่ได้เล่นอยู่ ยืนรอใต้ต้นไม้ใหญ่
const ALT_SPOTS = [{ x: 432, y: 392 }, { x: 540, y: 392 }];
function townAlts() { if (!save || !save.cls) return []; return CLASS_ORDER.filter(c => c !== save.cls).map((cls, i) => ({ key: 'alt:' + cls, cls, x: ALT_SPOTS[i].x, y: ALT_SPOTS[i].y, data: save.alts[cls] || null })); }
function newSave() { return { v: 1, alts: {}, name: 'Hero', cls: null, lvl: 1, xp: 0, gold: 0, souls: 0, spent: 0, sk: {}, cp: {}, look: { hair: 0, hc: 0, skin: 0 }, loadout: null, auto: { Common: false, Magic: false, Rare: false }, pity: 0, pass: {}, cleared: {}, eq: {}, bag: [], stash: [], nid: 1, wp: {}, wid: null, shop: null, shopBr: 0, stone: 0, tower: 0, autoSkip: false, seen: false }; }
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) { const o = Object.assign(newSave(), s); o.look = Object.assign({ hair: 0, hc: 0, skin: 0 }, o.look || {}); o.auto = Object.assign({ Common: false, Magic: false, Rare: false }, o.auto || {}); for (const k in o.wp) if (o.wp[k] === true) o.wp[k] = { lv: 1, xp: 0 }; o.alts = o.alts || {}; for (const c in o.alts) { const a = o.alts[c]; if (!CLASSES[c] || !a || a.cls !== c) { delete o.alts[c]; continue; } const n = newSave(); for (const k of CHAR_KEYS) if (a[k] === undefined) a[k] = n[k]; ensureLoadout(a); for (const k in a.pass) if (!PBY_ID[k]) delete a.pass[k]; }
    for (const it of o.bag.concat(o.stash, Object.values(o.eq), ...Object.values(o.alts).map(a => a.bag.concat(Object.values(a.eq))))) if (it.rar === 'Legendary' && !it.fx && LEG_FX[it.kind]) it.fx = rollLegFx(it.kind); if (o.cls) ensureLoadout(o); for (const k in o.pass) if (!PBY_ID[k]) delete o.pass[k]; return o; } } catch (e) { /* ไม่มีเซฟ */ }
  return newSave();
}
let lastSaveAt = 0;
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* เบราว์เซอร์บล็อก storage */ } }
function resetSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } save = newSave(); recompute(); enterTown(); P.hp = F.maxHp; uiRefresh(); }

// ---------- สเตตัส ----------
const passiveCount = () => Object.keys(save.pass).length;
const specialEarned = () => Object.keys(save.cleared).length;
const specialFree = () => Math.max(0, specialEarned() - passiveCount());
function recompute() {
  const s = save, f = {};
  for (const k of STAT_ORDER) f[k] = 0;
  const add = (st, m = 1) => { for (const k in st) f[k] = (f[k] || 0) + st[k] * m; };
  f.Health += 100 + 6 * (s.lvl - 1); f.Damage += 10 + 1.2 * (s.lvl - 1); f.CritChance += 5; f.Armor += 5 + 0.6 * (s.lvl - 1);
  for (const slot of SLOTS) if (s.eq[slot]) add(itemStats(s.eq[slot]));
  const fx = {};
  for (const slot of SLOTS) if (s.eq[slot]) { const f = itemFx(s.eq[slot]); for (const k in f) fx[k] = Math.round(((fx[k] || 0) + f[k]) * 100) / 100; }
  for (const id in s.pass) if (PBY_ID[id]) { add(PBY_ID[id].stats); const x = PBY_ID[id].fx; if (x) for (const k in x) fx[k] = (fx[k] || 0) + x[k]; }
  for (const id in s.cp || {}) { const d = CP_BY_ID[id], n = s.cp[id]; if (d && d.cls === s.cls) { add(d.stats, n); for (const k in d.fx) fx[k] = Math.round(((fx[k] || 0) + d.fx[k] * n) * 100) / 100; } }
  if (s.wid && WEAPONS[s.wid]) { const lv = s.wp[s.wid] ? s.wp[s.wid].lv : 1, wf = weaponFx(WEAPONS[s.wid], lv); add(weaponStats(WEAPONS[s.wid], lv)); for (const k in wf) fx[k] = Math.round(((fx[k] || 0) + wf[k]) * 100) / 100; }
  const cdr = clamp(f.CooldownReduction, 0, 60);
  F = {
    raw: f, maxHp: Math.max(20, f.Health * (1 + f.HealthPct / 100)), dmg: f.Damage * (1 + f.DamagePct / 100),
    critC: clamp(f.CritChance, 0, 80), critM: 1.5 + f.CritDamage / 100, asp: f.AttackSpeedPct, cdr,
    spd: 100 * clamp(1 + f.MoveSpeed * 0.02, 0.6, 1.8), dr: clamp(f.Armor / (f.Armor + 100 + 10 * s.lvl), 0, 0.8),
    lok: f.LifeOnKill, fx, regen: f.Regen, gold: f.GoldFind, xp: f.XpGain, wxp: f.WeaponXpGain, wdrop: f.WeaponDrop, soul: f.SoulFind,
  };
  P.hp = Math.min(P.hp, F.maxHp);
}
function ensureLoadout(s) {
  const pool = CLASSES[s.cls].pool, def = CLASSES[s.cls].skills;
  if (!Array.isArray(s.loadout) || s.loadout.length !== 4 || s.loadout.some(id => !pool.includes(id))) s.loadout = def.slice();
}
const skillLv = id => (save.sk && save.sk[id]) || 1;
const sumCost = (n, f) => { let t = 0; for (let i = 0; i < n; i++) t += f(i); return t; };
const cpPoints = () => Object.values(save.cp).reduce((a, b) => a + b, 0);
const skillSpent = () => Object.keys(save.sk).reduce((t, id) => t + sumCost(save.sk[id] - 1, i => skillCost(i + 1)), 0);
const cpSpent = () => Object.keys(save.cp).reduce((t, id) => t + (CP_BY_ID[id] ? sumCost(save.cp[id], i => cpCost(CP_BY_ID[id], i)) : 0), 0);
function skillAt(slot) { return save.cls ? skillScaled(save.loadout[slot], skillLv(save.loadout[slot]), F.fx) : null; }
function skillId(slot) { return save.loadout[slot]; }
const buffVal = k => (G.buff && G.t < G.buff.until ? G.buff[k] || 0 : 0);

// ---------- ไอเทม ----------
function rollRarity(bonus) {
  const ws = RARITIES.map((r, i) => r.w * (i > 0 ? 1 + bonus : 1)), tot = ws.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot;
  for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) return RARITIES[i]; }
  return RARITIES[0];
}
function rollItem(ilvl, bonus) {
  const kind = pick(ITEM_KINDS), rar = rollRarity(bonus || 0), it = { id: 0, kind, name: pick(BASE_NAMES[kind]), rar: rar.name, lvl: ilvl, base: {}, aff: [], stats: {}, up: 0 }, sc = itemScale(it), m = sc * affBoost(it);
  for (const k in BASES[kind]) { const [a, b] = BASES[kind][k]; it.base[k] = statRound((a + (b - a) * Math.random()) * sc, k); }
  const pool = AFFIXES.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < rar.aff; i++) { const [k, a, b] = pool[i]; it.aff.push([k, statRound((a + (b - a) * Math.random()) * m, k), 0]); }
  syncStats(it);
  if (rar.name === 'Legendary') { it.name = pick(LEG_PREFIX) + ' ' + it.name; it.fx = rollLegFx(kind); }
  return it;
}
function giveItem(it) {
  if (save.auto[it.rar]) { const p = sellPrice(it); save.gold += p; if (G.totals) G.totals.gold += p; logExp(`ขายอัตโนมัติ ${it.name} (${it.rar}) +${p} Silver`); return true; }
  if (save.bag.length >= BAG_SIZE) { toast('กระเป๋าเต็ม! ของดรอปหายไป', '#ff7a6a'); return false; }
  it.id = save.nid++; save.bag.push(it);
  toast('ได้ ' + it.name + ' (' + it.rar + ')' + (it.fx ? ' ★ ' + itemFxText(it) : ''), rarityOf(it.rar).col);
  if (it.fx && G.scene === 'dungeon') { G.fx.push({ k: 'pillar', x: P.x, y: P.y, col: '#ff9a2a', t: 0, d: 1.2 }); addRing(P.x, P.y, 40, '#ff9a2a', 0.5); }
  return true;
}

// ---------- ค่าประสบการณ์ ----------
function giveXp(n) {
  if (save.lvl >= MAX_LEVEL) return;
  save.xp += n;
  while (save.lvl < MAX_LEVEL && save.xp >= XpForLevel(save.lvl)) {
    save.xp -= XpForLevel(save.lvl); save.lvl++;
    recompute(); P.hp = F.maxHp;
    toast('เลเวลอัป! Lv ' + save.lvl, '#ffe070'); addRing(P.x, P.y, 40, '#ffe070'); G.fx.push({ k: 'pillar', x: P.x, y: P.y, col: '#ffe070', t: 0, d: 0.9 }); spark(P.x, P.y - 8, '#fff2a0', 16);
  }
  if (save.lvl >= MAX_LEVEL) save.xp = 0;
}
function giveWeaponXp(n) {
  const w = save.wp[save.wid]; if (!w || w.lv >= 100) return;
  w.xp += n;
  while (w.lv < 100 && w.xp >= MasteryXp(w.lv)) { w.xp -= MasteryXp(w.lv); w.lv++; toast(WEAPONS[save.wid].name + ' Mastery ' + w.lv, '#ffc8a0'); recompute(); }
}
const weaponFxText = (def, lv) => { const f = weaponFx(def, lv); return Object.keys(f).map(k => FX_DESC[k](f[k])).join(' + '); };
function grantWeapon(id) { if (save.wp[id]) return false; save.wp[id] = { lv: 1, xp: 0 }; return true; }
// ขายด่วนตามระดับไอเทม (ไม่ขายของที่สวมอยู่) คืนจำนวนที่ขายและเงิน
function quickSell(rars) {
  let n = 0, gold = 0;
  for (const it of save.bag.slice()) if (rars.includes(it.rar)) { gold += sellPrice(it); n++; save.bag.splice(save.bag.indexOf(it), 1); }
  save.gold += gold; return { n, gold };
}

// ---------- ฉาก ----------
function resetScene() { G.snap = true; G.freeze = 0; G.amb = []; G.sceneId++; G.enemies = []; G.projs = []; G.eprojs = []; G.haz = []; G.fx = []; G.texts = []; G.timers = []; G.finished = false; G.dead = false; G.bossRef = null; G.maze = null; G.rings = []; G.debuffs = []; trimSprites(); G.shake = 0; G.buff = null; G.sums = []; G.tower = null; G.guard = null; G.veil = 0; P.leap = P.roll = null; P.dash = 0; }
function enterTown() {
  resetScene();
  G.scene = 'town'; G.auto = false; townBg = townBg || bakeTint(buildTownBackground(), 'Town'); G.bg = townBg; G.solids = TOWN_SOLIDS.slice();
  G.bounds = { x0: 14, y0: 118, x1: TOWN.w - 14, y1: TOWN.h - 10 }; G.world = { w: TOWN.w, h: TOWN.h };
  P.x = TOWN_SPAWN.x; P.y = TOWN_SPAWN.y;
  if (F) P.hp = F.maxHp;
  closeDungeonUi();
  if (save && save.cls && !G.welcomed) { G.welcomed = true; toast('ประตูดันเจียนอยู่ทางเหนือ — เดินขึ้นไปแล้วกด E (มือถือกด USE)', '#ffe9a0'); }
}
function enterDungeon(stage) {
  if (stage > 1 && !save.cleared[stage - 1]) { toast('ต้องเคลียร์ด่าน ' + (stage - 1) + ' ก่อน', '#ff7a6a'); return; }
  resetScene();
  G.scene = 'dungeon'; G.stage = stage; G.zone = zoneOf(stage);
  if (G.dunBg) { G.dunBg.width = 0; G.dunBg = null; }
  const M = G.maze = buildMaze(); G.bg = G.dunBg = bakeTint(buildDungeonBackground(stage, M), G.zone.id);
  G.world = { w: DW, h: RH }; G.bounds = { x0: 12, y0: WALK_Y0, x1: DW - 12, y1: RH - 10 };
  G.solids = buildSolids(M); G.visited = {}; G.pc = -1; G.debuffs = []; G.waves = 0;
  { const db = DEBUFFS.slice().sort(() => Math.random() - 0.5); G.rings = M.rings.map((c, i) => { const m = cellMid(c); return { x: m.x, y: m.y, cell: c, on: false, done: false, left: 0, deb: db[i % db.length] }; }); }
  G.totals = { kills: 0, gold: 0, souls: 0 }; G.run = { hits: 0, sw: false, bl: [] };
  { const m = cellMid(M.start); P.x = m.x - 60; P.y = m.y; } P.hp = F.maxHp;
  spawnMaze(); trackCell(); { const b = BOSSES[stage]; warmMob(b[1], b[3] || null, MON[b[1]].size * b[2]); }
  closePanel();
  toast('Stage ' + stage + ' — ' + G.zone.name, '#ffe9a0'); toast('หาวงแหวนเวทให้ครบ ' + RINGS + ' วงเพื่อเรียกบอส', '#d8c0ff');
}
function leaveToTown() { enterTown(); uiRefresh(); writeSave(); }

function spawnEnemy(key, x, y, o) {
  o = o || {};
  const d = MON[key], st = G.stage, boss = o.boss, sc = boss ? boss[2] : 1;
  const tw = G.tower ? TOWER : null, hp = d.hp * lerpScale(EnemyHpScale, st) * (tw ? tw.hp : 1) * (o.elite ? 2.5 : 1) * (boss ? boss[4] : 1);
  const e = {
    key, d, x, y, hp, max: hp, dmg: d.dmg * lerpScale(EnemyDmgScale, st) * (tw ? tw.dmg : 1) * (boss ? boss[5] : 1) * (o.elite ? 1.5 : 1),
    size: d.size * sc, r: d.size * sc * 0.32, spd: d.spd, range: d.range * sc, cd: d.cd, atk: rnd(0, d.cd), aggro: false, slow: 0, slowF: 1,
    elite: !!o.elite, boss: boss || null, tint: boss && boss[3] ? boss[3] : null, counts: o.counts !== false, room: o.room, flash: 0, lunge: 0,
    face: -1, nextSlam: G.t + 5, dead: false, bob: rnd(0, 6), spawnT: 0, kx: 0, ky: 0, moving: false, anim: rnd(0, 3),
  };
  if (boss) { e.name = boss[0]; G.bossRef = e; if (typeof showBanner === 'function') showBanner(boss[0], 'STAGE ' + G.stage + ' BOSS'); }
  G.enemies.push(e); warmMob(key, e.tint, e.size);
  return e;
}
function spawnMaze() {
  const z = G.zone, rings = new Set(G.rings.map(r => r.cell));
  for (let i = 0; i < CELLS; i++) {
    if (i === G.maze.start) continue; const m = cellMid(i), n = rings.has(i) ? 3 : 4 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) { let x, y, t = 0; do { x = m.x + rnd(-115, 115); y = m.y + rnd(-60, 70); } while (rings.has(i) && Math.hypot(x - m.x, y - m.y) < 55 && t++ < 9); spawnEnemy(pick(z.mon), x, y, { elite: Math.random() < 0.07 }); }
  }
}
// ห้องที่ผู้เล่นอยู่ + ระยะห้อง (ใช้นำทางมอนและเปิดแผนที่)
function trackCell() { if (!G.maze) return; const c = cellAt(P.x, P.y); if (c !== G.pc) { G.pc = c; G.visited[c] = true; G.cellD = mazeDist(G.maze, c); } }
function los(x0, y0, x1, y1) {
  if (!G.maze || cellAt(x0, y0) === cellAt(x1, y1)) return true;
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9); for (let i = 1; i < n; i++) if (hitsSolid(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1)) return false; return true;
}
const sees = e => los(P.x, P.y, e.x, e.y);
// จุดที่มอนควรเดินไปเพื่อผ่านช่องไปหาผู้เล่น
function wayTo(e) {
  if (!G.maze) return P;
  const c = cellAt(e.x, e.y); if (c === G.pc) return P;
  let nx = -1; for (const k in G.maze.links[c]) if (nx < 0 || G.cellD[k] < G.cellD[nx]) nx = +k; if (nx < 0) return P;
  const d = G.maze.links[c][nx];
  if (d.side) { const s = nx > c ? 1 : -1; return Math.abs(e.y - d.y) < GAP / 2 - e.r - 3 ? { x: d.x + s * 40, y: d.y } : { x: d.x - s * (e.r + 16), y: d.y }; }
  const s = nx > c ? 1 : -1; return Math.abs(e.x - d.x) < GAP / 2 - e.r - 3 ? { x: d.x, y: d.y + s * 46 } : { x: d.x, y: d.y - s * (e.r + 24) };
}
const debVal = id => { let v = 0; for (const d of G.debuffs || []) if (d.id === id && G.t < d.until) v += d.v; return v; };
function updateRings() {
  for (const r of G.rings) {
    if (r.on || Math.hypot(r.x - P.x, (r.y - P.y) * 1.4) > 26) continue;
    r.on = true; const n = G.rings.filter(q => q.on).length, d = r.deb, gen = G.zone.mon;
    G.debuffs.push(Object.assign({ until: G.t + DEBUFF_T }, d)); const WN = waveN(G.stage); r.left = WN;
    for (let k = 0; k < WN; k++) { const a = k / WN * 6.283; const e = spawnEnemy(pick(gen), r.x + Math.cos(a) * 88, r.y + Math.sin(a) * 58, { elite: k === 0 }); e.ring = r; e.aggro = true; fxAdd('dspawn', e.x, e.y, 0.8, { rad: 20, col: '#b060ff' }); }
    addRing(r.x, r.y, 70, '#b060ff', 0.6); G.fx.push({ k: 'pillar', x: r.x, y: r.y, col: '#b060ff', t: 0, d: 0.9 }); spark(r.x, r.y, '#d8b0ff', 16); G.shake = 0.25;
    toast(`วงแหวนเวท ${n}/${RINGS} — ติดดีบัฟ "${d.name}" ${d.desc} (${DEBUFF_T} วิ)`, '#e0b0ff');
  }
}
function ringKill(r) {
  if (--r.left > 0 || r.done) return; r.done = true; const n = G.rings.filter(q => q.done).length;
  addRing(r.x, r.y, 60, '#7affc0', 0.5); healP(F.maxHp * 0.2);
  if (n < RINGS) { toast(`ผนึกวงแหวนแล้ว ${n}/${RINGS}`, '#a0ffd0'); return; }
  toast('ผนึกครบทุกวง! บอสกำลังปรากฏ…', '#ff9ab8'); G.shake = 0.4; const m = cellMid(r.cell);
  G.fx.push({ k: 'tele', x: m.x, y: m.y, rad: 46, col: '#ff4a8a', t: 0, d: 2.2 });
  after(2.2, () => {
    const b = BOSSES[G.stage]; if (G.dead) return; const e = spawnEnemy(b[1], m.x, m.y, { boss: b }); e.aggro = true; fxAdd('dspawn', m.x, m.y, 1.3, { rad: 70, col: '#ff4a8a' }); fxAdd('spikes', m.x, m.y, 1, { rad: 58, n: 16, col: e.tint || e.d.pal[0] }); addRing(m.x, m.y, 80, '#ff4a8a', 0.6); G.shake = 0.5;
    for (let i = 0; i < 3; i++) spawnEnemy(pick(G.zone.mon), m.x + rnd(-110, 110), m.y + rnd(-55, 65), {}).aggro = true;
  });
}

// หยุดภาพสั้น ๆ ตอนโดนหนัก: เว้นอย่างน้อย 0.7 วิ ไม่ให้เกมหน่วงต่อเนื่อง
function hitStop(d, force) { const n = G.t; if (!force && n - (G.lastStop || -9) < 0.8) return; G.lastStop = n; G.freeze = Math.max(G.freeze, d); }
// ---------- เอฟเฟกต์ ----------
function addRing(x, y, rad, col, d) { G.fx.push({ k: 'ring', x, y, rad, col, t: 0, d: d || 0.3 }); }
function addText(x, y, txt, col, big) { if (G.texts.length > 22) G.texts.shift(); G.texts.push({ x, y, txt, col, t: 0, d: 0.8, big }); }
function spark(x, y, col, n) { if (G.fx.length > 90) n = Math.ceil(n / 3); if (G.lite) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) G.fx.push({ k: 'dot', x, y, vx: rnd(-60, 60), vy: rnd(-70, 20), col, t: 0, d: rnd(0.25, 0.5) }); }

// ---------- ต่อสู้ ----------
function rollDmg(mult, e) {
  const x = F.fx; let bonus = 0;
  if (e) {
    if (x.execute && e.hp < e.max * 0.3) bonus += x.execute;
    if (x.frostbite && G.t < e.slow) bonus += x.frostbite;
    if (x.opener && e.hp >= e.max) bonus += x.opener;
    if (x.giant && (e.boss || e.elite)) bonus += x.giant;
  }
  if (x.windwalk && P.moving) bonus += x.windwalk;
  if (x.berserk) bonus += x.berserk * (1 - clamp(P.hp / F.maxHp, 0, 1));
  bonus += buffVal('dmg') + auraVal('dmg') - debVal('weak');
  let d = F.dmg * mult * rnd(0.92, 1.08) * (1 + bonus / 100), crit = Math.random() * 100 < F.critC;
  if (!crit && x.lucky) crit = Math.random() * 100 < F.critC;
  if (crit) d *= F.critM;
  return [Math.max(1, Math.round(d)), crit];
}
// ดาเมจตรง (ติดไฟ/สะท้อน/ระเบิด/สายฟ้า) ไม่ทริกเกอร์ passive ซ้ำ
function rawDamage(e, d, col) {
  if (!e || e.dead) return; d = Math.max(1, Math.round(d));
  e.hp -= d; e.flash = 0.08; addText(e.x + rnd(-10, 10), e.y - e.size * 0.6 + rnd(-4, 6), String(d), col || '#ffb060');
  if (e.hp <= 0) killEnemy(e);
}
function healP(n) { if (G.dead || G.finished || n <= 0) return; n *= 1 - debVal('wither') / 100; const h = Math.min(F.maxHp - P.hp, n); if (h > 0) { P.hp += h; if (h >= 2) addText(P.x, P.y - 18, '+' + Math.round(h), '#7cff8a'); } }
function hitEnemy(e, mult, slow, noProc) {
  if (e.dead) return;
  const [d, crit] = rollDmg(mult, e), x = F.fx;
  e.hp -= d; e.flash = 0.1; e.aggro = true;
  { const kx = e.x - P.x, ky = e.y - P.y, km = Math.hypot(kx, ky) || 1, kb = e.boss ? 14 : (e.size > 30 ? 40 : 95); e.kx += kx / km * kb; e.ky += ky / km * kb; }
  if (crit) hitStop(0.045);
  addText(e.x, e.y - e.size * 0.6, String(d), crit ? '#ffe040' : '#ffffff', crit);
  spark(e.x, e.y - e.size * 0.3, crit ? '#ffe040' : '#ffffff', 3);
  if (slow) { e.slow = G.t + slow[0]; e.slowF = slow[1]; }
  if (x.vamp) healP(d * x.vamp / 100);
  if (x.burn && !e.dead) { e.burnDps = d * x.burn / 100; e.burnUntil = G.t + 3; }
  if (e.hp > 0) elementHit(e, d, x);
  if (e.hp <= 0 && !e.dead) { killEnemy(e); }
  if (!noProc && x.static && (++G.run.hits % 5 === 0)) {
    let n = 0; const from = { x: e.x, y: e.y };
    for (const o of G.enemies.slice()) if (n < 3 && !o.dead && o !== e && Math.hypot(o.x - from.x, o.y - from.y) < 110) { n++; G.fx.push({ k: 'bolt', x: from.x, y: from.y - 4, x2: o.x, y2: o.y - 4, t: 0, d: 0.15 }); rawDamage(o, F.dmg * x.static / 100, '#ffe84a'); }
  }
}
// พลังธาตุและพลังพิเศษของอาวุธ ทำงานทุกครั้งที่ตีโดน
const boltTo = (a, b) => G.fx.push({ k: 'bolt', x: a.x, y: a.y - 6, x2: b.x, y2: b.y - 6, t: 0, d: 0.16 });
function chill(e, sec, f) { if (G.t >= e.slow || f <= e.slowF) { e.slow = Math.max(G.t < e.slow && f === e.slowF ? e.slow : 0, G.t + sec); e.slowF = f; } }
function elementHit(e, d, x) {
  if (x.poison) { const on = e.poisonUntil > G.t; e.poisonN = Math.min(5, (on ? e.poisonN : 0) + 1); e.poisonDps = Math.max(on ? e.poisonDps : 0, d * x.poison / 100); e.poisonUntil = G.t + 4; }
  if (x.bleed) { e.bleedDps = Math.max(e.bleedUntil > G.t ? e.bleedDps : 0, d * x.bleed / 300); e.bleedUntil = G.t + 3; }
  if (x.freeze && Math.random() * 100 < x.freeze) { if (e.boss) chill(e, 1.2, 0.5); else if (!(e.frozen > G.t)) { e.frozen = G.t + 1.2; chill(e, 1.6, 0.5); addText(e.x, e.y - e.size - 4, 'FREEZE', '#a8ecff'); } spark(e.x, e.y - 6, '#c8f4ff', 6); }
  if (x.iceDmg) { chill(e, 1.8, 0.75); spark(e.x, e.y - 6, '#a8e8ff', 2); rawDamage(e, d * x.iceDmg / 100, '#7ad8ff'); }
  if (x.fireDmg) { spark(e.x, e.y - 6, '#ff8a30', 3); rawDamage(e, d * x.fireDmg / 100, '#ff7a2a'); }
  if (x.boltDmg) { let o = null, bd = 95; for (const q of G.enemies) if (!q.dead && q !== e) { const dd = Math.hypot(q.x - e.x, q.y - e.y); if (dd < bd) { bd = dd; o = q; } } boltTo(P, e); rawDamage(e, d * x.boltDmg / 100, '#ffe84a'); if (o) { boltTo(e, o); rawDamage(o, d * x.boltDmg / 100, '#ffe84a'); } }
  if (x.meteor && G.t > (G.metCd || 0) && Math.random() * 100 < x.meteor) {
    G.metCd = G.t + 0.35; const tx = e.x, ty = e.y; fxAdd('meteor', tx, ty, 0.45, { small: true });
    after(0.45, () => { fxAdd('lotus', tx, ty, 0.45, { rad: 40 }); shardBurst(tx, ty, '#ffb050', 8, 120); G.shake = Math.max(G.shake, 0.12); for (const o of G.enemies.slice()) if (!o.dead && Math.hypot(o.x - tx, o.y - ty) <= 38 + o.r) rawDamage(o, F.dmg * 1.8, '#ff7a2a'); });
  }
}
const ORBIT_R = 44;
function updateOrbit(dt) {
  if (!F.fx.orbit) return; G.orbT = (G.orbT || 0) - dt; if (G.orbT > 0) return; G.orbT = 0.4;
  for (const e of G.enemies.slice()) if (!e.dead && Math.abs(Math.hypot(e.x - P.x, e.y - P.y) - ORBIT_R * 0.6) < ORBIT_R * 0.6 + e.r && sees(e)) { e.aggro = true; rawDamage(e, F.dmg * F.fx.orbit / 100 * 0.4, '#c0d0ff'); spark(e.x, e.y - 6, '#ffffff', 2); }
}
function killEnemy(e) {
  e.dead = true; e.deadT = 0;
  const st = G.stage, boss = !!e.boss, elite = e.elite, tw = G.tower ? TOWER : null;
  const xm = (boss ? 25 : 1) * (elite ? 3 : 1), gm = (boss ? 15 : 1) * (elite ? 2 : 1), sm = (boss ? 20 : 1) * (elite ? 3 : 1);
  const xp = MonsterXp(st) * xm * (tw ? tw.xp : 1);
  const gold = Math.floor(GoldPerKill(st) * gm * (tw ? tw.gold : 1) * (1 + F.gold / 100)), souls = Math.floor(SoulsPerKill(st) * sm * (tw ? tw.soul : 1) * (1 + F.soul / 100));
  giveXp(Math.floor(xp * (1 + F.xp / 100))); giveWeaponXp(Math.floor(xp * 0.5 * (1 + F.wxp / 100)));
  save.gold += gold; save.souls += souls; G.totals.kills++; G.totals.gold += gold; G.totals.souls += souls;
  if (F.lok > 0) P.hp = Math.min(F.maxHp, P.hp + F.lok);
  { const x = F.fx;
    if (x.bloodlust) { G.run.bl.push(G.t + 4); if (G.run.bl.length > 5) G.run.bl.shift(); }
    if (x.overflow) for (const k in G.cd) G.cd[k] -= x.overflow;
    if (x.adrenaline && (boss || elite)) healP(F.maxHp * x.adrenaline / 100);
    if (x.explode && !e.noExplode) {
      addRing(e.x, e.y, 36, '#ff9040', 0.3);
      for (const o of G.enemies.slice()) if (!o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 40) { o.noExplode = true; rawDamage(o, e.max * x.explode / 100, '#ff9040'); }
    } }
  let drops = boss ? 3 : tw ? (elite && Math.random() < 0.15 ? 1 : 0) : (elite || Math.random() < 0.16 ? 1 : 0);
  if (!tw && (boss || (elite && Math.random() < 0.12))) giveStone(boss ? 4 + Math.floor(st / 3) : 1, e.x, e.y - e.size - 20);
  for (let i = 0; i < drops; i++) giveItem(rollItem(Math.ceil(StageMaxLevel(st)), boss || elite ? 1.5 : 0));
  mobDeathFx(e);
  addRing(e.x, e.y, e.size * 0.8, e.d.pal[2], 0.3); if (boss || elite) hitStop(boss ? 0.16 : 0.05, boss); if (boss) G.shake = 0.5;
  addText(e.x, e.y - e.size - 6, '+' + souls + ' ◆', '#d0b0ff');
  if (typeof logExp === 'function') logExp(`${e.boss ? e.name : e.d.name || e.key}  EXP +${Math.floor(xp * (1 + F.xp / 100))}  Silver +${gold}  Soul +${souls}`);
  if (boss) finishDungeon(); else if (e.ring) ringKill(e.ring); else if (e.fl) towerKill(e);
}
function finishDungeon() {
  G.finished = true;
  for (const e of G.enemies) if (!e.dead) { e.dead = true; e.deadT = 0; }
  const st = G.stage, sum = { stage: st, kills: G.totals.kills, gold: G.totals.gold, souls: G.totals.souls, stone: G.totals.stone || 0, special: false, weapons: [] };
  if (!save.cleared[st]) { save.cleared[st] = true; sum.special = true; }
  const missing = WEAPON_BY_CLASS[save.cls].filter(d => !save.wp[d.id]);
  if (missing.length) {
    const chance = Math.min(WEAPON_DROP.max, (WEAPON_DROP.base + save.pity * WEAPON_DROP.pity) * (1 + F.wdrop / 100));
    if (Math.random() < chance) { const def = pick(missing); grantWeapon(def.id); sum.weapons.push(def.name + ' [' + weaponKind(def)[0] + '] — ' + weaponFxText(def, 1)); save.pity = 0; } else save.pity++;
  }
  writeSave();
  after(1.4, () => openResult(sum));
}
function playerDie() {
  if (G.dead) return; G.dead = true; spark(P.x, P.y, '#ff6a5a', 14); writeSave();
  after(0.9, () => openDeath());
}
function hurtPlayer(amount, fromX, src) {
  if (G.dead || G.finished || P.dash > 0) return;
  if (guardHit()) return;
  const x = F.fx;
  if (x.phantom && Math.random() * 100 < Math.min(50, x.phantom)) { addText(P.x, P.y - 16, 'MISS', '#c8e0ff'); G.fx.push({ k: 'ring', x: P.x, y: P.y, rad: 12, col: '#c8e0ff', t: 0, d: 0.2 }); return; }
  let dr = F.dr;
  if (x.fortress && !P.moving) { const A = F.raw.Armor * (1 + x.fortress / 100); dr = clamp(A / (A + 100 + 10 * save.lvl), 0, 0.85); }
  if (x.laststand && P.hp < F.maxHp * 0.35) dr = Math.min(0.9, dr + x.laststand / 100);
  const d = Math.max(1, Math.round(amount * (save.cls === 'Vanguard' ? meleeGuard(G.stage) : save.cls === 'Stalker' ? 0.85 : 1) * (auraOf('guard') ? 0.7 : 1) * (G.veil > G.t ? 0.5 : 1) * (1 - dr) * (1 + debVal('frail') / 100)));
  if (x.thorns && src && !src.dead && !src.isShot) rawDamage(src, d * x.thorns / 100, '#c8d8f0');
  P.hp -= d;
  if (P.hp > 0 && x.secondwind && !G.run.sw && P.hp < F.maxHp * 0.2) { G.run.sw = true; P.hp = Math.min(F.maxHp, P.hp + F.maxHp * 0.5); addText(P.x, P.y - 24, 'SECOND WIND', '#7cff8a', true); addRing(P.x, P.y, 34, '#7cff8a', 0.5); } P.hurt = 0.15; addText(P.x, P.y - 16, '-' + d, '#ff6a5a'); G.shake = Math.max(G.shake, 0.08);
  if (P.hp <= 0) { P.hp = 0; playerDie(); }
}
function after(sec, fn) { G.timers.push({ at: G.t + sec, fn, id: G.sceneId }); }

function aimDir() {
  let ax, ay;
  if (input.touchAim || G.auto) {
    let best = null, bd = 260;
    for (const e of G.enemies) if (!e.dead) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd && sees(e)) { bd = d; best = e; } }
    if (best) { ax = best.x - P.x; ay = best.y - P.y; } else { ax = P.aimX; ay = P.aimY; }
  } else { ax = input.mx + G.cam.x - P.x; ay = input.my + G.cam.y - P.y; }
  const m = Math.hypot(ax, ay) || 1;
  return { x: ax / m, y: ay / m, tx: P.x + (ax / m) * Math.min(m, 400), ty: P.y + (ay / m) * Math.min(m, 400), tmx: P.x + ax, tmy: P.y + ay };
}
function cast(slot) {
  if (G.scene !== 'dungeon' || G.dead || G.finished || !save.cls || uiOpen()) return;
  const sk = skillAt(slot), id = skillId(slot);
  if (!sk) return;
  if (G.t < (G.cd[id] || 0)) return;
  const bl = G.run.bl.filter(t => t > G.t); G.run.bl = bl;
  const cd = sk.basic ? sk.cd / Math.max(0.2, 1 + (F.asp + buffVal('asp') + auraVal('asp') - debVal('numb') + bl.length * (F.fx.bloodlust || 0)) / 100) : sk.cd * (1 - F.cdr / 100);
  G.cd[id] = G.t + cd; G.cdLen[id] = cd;
  castEffect(sk, id);
  if (sk.basic && F.fx.shock && (G.run.basic = (G.run.basic || 0) + 1) % 4 === 0) {
    const rad = 48; addRing(P.x, P.y, rad, '#ffd070', 0.35);
    for (const e of G.enemies.slice()) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= rad + e.r) rawDamage(e, F.dmg * F.fx.shock / 100, '#ffd070');
  }
  if (!sk.basic && F.fx.surge && Math.random() * 100 < F.fx.surge) { G.cd[id] = G.t + 0.3; addText(P.x, P.y - 30, 'SURGE', '#c8a0ff', true); }
  if (F.fx.echo && Math.random() * 100 < F.fx.echo) after(0.22, () => { if (!G.dead && !G.finished) { addRing(P.x, P.y, 14, '#c8a0ff', 0.2); castEffect(sk, id); } });
}
function castEffect(sk, id) {
  const a = aimDir(); P.aimX = a.x; P.aimY = a.y; P.face = a.x >= 0 ? 1 : -1; P.swing = 0.18;
  const ang = Math.atan2(a.y, a.x);
  if (sk.type === 'buff') {
    G.buff = { until: G.t + sk.dur, asp: sk.asp || 0, spd: sk.spd || 0, dmg: sk.dmg || 0, col: sk.col };
    vfxBuff(id, sk); toast(sk.name + ' (' + sk.dur + ' วิ)', sk.col);
  } else if (sk.type === 'cone') {
    vfxCone(id, sk, ang);
    for (const e of G.enemies.slice()) {
      if (e.dead) continue;
      const dx = e.x - P.x, dy = e.y - P.y, dist = Math.hypot(dx, dy);
      if (dist > sk.range + e.r) continue;
      let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da;
      if (dist < 8 || da <= (sk.arc / 2) * Math.PI / 180) if (sees(e)) { hitEnemy(e, sk.mult, sk.slow); skDot(e, sk); }
    }
  } else if (sk.type === 'x') {
    SK2[id](sk, id, ang, a);
  } else if (sk.type === 'self') {
    addRing(P.x, P.y, sk.radius, sk.col, 0.35); vfxSelf(id, sk);
    for (const e of G.enemies.slice()) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= sk.radius + e.r && sees(e)) hitEnemy(e, sk.mult, sk.slow);
  } else if (sk.type === 'target') {
    let dx = a.tmx - P.x, dy = a.tmy - P.y; const m = Math.hypot(dx, dy) || 1;
    if (m > sk.range) { dx = dx / m * sk.range; dy = dy / m * sk.range; }
    if (input.touchAim || G.auto) { const best = nearestEnemy(sk.range); if (best) { dx = best.x - P.x; dy = best.y - P.y; } }
    const tx = P.x + dx, ty = P.y + dy;
    vfxWind(id, sk, tx, ty);
    after(sk.delay, () => {
      addRing(tx, ty, sk.radius, sk.col, 0.35); vfxLand(id, sk, tx, ty); G.shake = Math.max(G.shake, id === 'Meteor' ? 0.35 : 0.14);
      for (const e of G.enemies.slice()) if (!e.dead && Math.hypot(e.x - tx, e.y - ty) <= sk.radius + e.r) hitEnemy(e, sk.mult, sk.slow);
    });
  } else if (sk.type === 'proj') {
    const extra = sk.basic && F.fx.multishot && Math.random() * 100 < F.fx.multishot ? 1 : 0, n = (sk.count || 1) + extra, spread = sk.spread || 8;
    for (let i = 0; i < n; i++) {
      const off = n > 1 ? ((i - (n - 1) / 2) * (spread / (n - 1))) * Math.PI / 180 : 0, an = ang + off;
      G.projs.push({ x: P.x + Math.cos(an) * 8, y: P.y - 2 + Math.sin(an) * 8, vx: Math.cos(an) * sk.speed, vy: Math.sin(an) * sk.speed, left: sk.range, sk, id, pierce: (sk.pierce || 0) + (F.fx.pierce && Math.random() * 100 < F.fx.pierce ? 2 : 0), sz: sk.sz || 1, bounce: 2, hit: new Set(), a: an });
    }
  }
}
function nearestEnemy(range) {
  let best = null, bd = range;
  for (const e of G.enemies) if (!e.dead) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd && sees(e)) { bd = d; best = e; } }
  return best;
}

// ---------- การเคลื่อนที่/ชน ----------
function hitsSolid(x, y, r) { for (const s of G.solids) if (x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h) return true; return false; }
function moveBody(o, dx, dy) {
  const b = G.bounds, r = o.r;
  let nx = clamp(o.x + dx, b.x0 + r, b.x1 - r); if (!hitsSolid(nx, o.y, r)) o.x = nx;
  let ny = clamp(o.y + dy, b.y0 + r, b.y1 - r); if (!hitsSolid(o.x, ny, r)) o.y = ny;
}

// ---------- อัปเดต ----------
function update(dt) {
  if (G.freeze > 0) { G.freeze -= dt; dt *= 0.1; }
  G.t += dt;
  for (let i = G.timers.length - 1; i >= 0; i--) { const tm = G.timers[i]; if (tm.id !== G.sceneId) { G.timers.splice(i, 1); continue; } if (G.t >= tm.at) { G.timers.splice(i, 1); tm.fn(); } }
  // ผู้เล่น
  let mx = input.stick.x, my = input.stick.y;
  const k = input.keys;
  if (k.KeyA || k.ArrowLeft) mx -= 1; if (k.KeyD || k.ArrowRight) mx += 1; if (k.KeyW || k.ArrowUp) my -= 1; if (k.KeyS || k.ArrowDown) my += 1;
  const m = Math.hypot(mx, my);
  P.moving = m > 0.1 && !G.dead;
  if (P.dash > 0) {
    P.dash -= dt; const sp = P.dashV * dt, n = Math.ceil(sp / 5);
    for (let i = 0; i < n; i++) moveBody(P, P.dx * sp / n, P.dy * sp / n);
    P.step += dt * 9; if (Math.abs(P.dx) > 0.1) P.face = P.dx > 0 ? 1 : -1;
    G.dashT = (G.dashT || 0) - dt; if (G.dashT <= 0) { G.dashT = 0.03; G.fx.push({ k: 'ghost', x: P.x, y: P.y, flip: P.face < 0, img: chibiImg(playerDesc(save), 3), t: 0, d: 0.28 }); }
  } else if (P.moving) { const sp = F.spd * (1 + (buffVal('spd') - debVal('slow')) / 100) * dt / Math.max(1, m); moveBody(P, mx * sp, my * sp); P.step += dt * 9; P.dust = (P.dust || 0) - dt; if (P.dust <= 0) { P.dust = 0.11; G.fx.push({ k: 'dot', x: P.x - mx * 2, y: P.y + 1, vx: rnd(-8, 8), vy: rnd(-14, -4), col: G.scene === 'town' ? '#d8c4a0' : 'rgba(230,230,230,.8)', t: 0, d: 0.35 }); } if (!input.touchAim && Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1; if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1; }
  if (!input.touchAim && !(G.auto && G.scene === 'dungeon')) { const a = aimDir(); P.aimX = a.x; P.aimY = a.y; if (!G.dead && Math.abs(a.x) > 0.2) P.face = a.x > 0 ? 1 : -1; }
  P.swing = Math.max(0, P.swing - dt); P.hurt = Math.max(0, P.hurt - dt);
  if (G.scene === 'dungeon') {
    trackCell(); if (!G.dead && !G.finished) updateRings(); updateTower(dt);
    if (input.mouseDown) cast(0);
    if (G.auto && !G.dead && !G.finished) autoFight();
    if (!G.dead && !G.finished && P.hp < F.maxHp) P.hp = Math.min(F.maxHp, P.hp + F.maxHp * (0.004 + F.regen / 100) * (1 - debVal('wither') / 100) * dt);
    if (!G.dead && !G.finished) updateOrbit(dt); updateSums(dt); updateEnemies(dt); updateProjs(dt); updateEprojs(dt); updateHaz(dt); for (let i = G.debuffs.length - 1; i >= 0; i--) if (G.t >= G.debuffs[i].until) G.debuffs.splice(i, 1);
  }
  updateAmbient(dt);
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.k === 'dot') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; } if (f.t >= f.d) G.fx.splice(i, 1); }
  for (let i = G.texts.length - 1; i >= 0; i--) { const t = G.texts[i]; t.t += dt; t.y -= 22 * dt; if (t.t >= t.d) G.texts.splice(i, 1); }
  G.shake = Math.max(0, G.shake - dt);
  // กล้อง
  const wr = G.world, over = G.scene === 'dungeon' ? G.over || 0 : 0, tx = clamp(P.x - VIEW_W / 2, 0, wr.w - VIEW_W), ty = clamp(P.y - VIEW_H / 2, -over, wr.h - VIEW_H);
  if (G.snap) { G.snap = false; G.cam.x = tx; G.cam.y = ty; }
  G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 10); G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 10);
  if (Math.abs(tx - G.cam.x) < 0.3) G.cam.x = tx; if (Math.abs(ty - G.cam.y) < 0.3) G.cam.y = ty;
  if (G.t - lastSaveAt > 15) { lastSaveAt = G.t; writeSave(); }
}
function updateEprojs(dt) {
  for (let i = G.eprojs.length - 1; i >= 0; i--) {
    const p = G.eprojs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.t > 2 || hitsSolid(p.x, p.y, 1) || p.x < G.bounds.x0 || p.x > G.bounds.x1 || p.y < G.bounds.y0 - 10 || p.y > G.bounds.y1) { G.eprojs.splice(i, 1); continue; }
    if (P.dash <= 0 && Math.hypot(p.x - P.x, p.y - (P.y - 8)) < 11) { G.eprojs.splice(i, 1); fxAdd('impact', p.x, p.y, 0.25, { rad: 16, col: p.col }); shardBurst(p.x, p.y, p.col, 4, 70); hurtPlayer(p.dmg, p.x, p.src); }
  }
}
function updateProjs(dt) {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const p = G.projs[i]; if (p.sk.seek) { const e = nearFrom(p.x, p.y, 120, q => p.hit.has(q)); if (e) { const sp = Math.hypot(p.vx, p.vy); let da = Math.atan2(e.y - 2 - p.y, e.x - p.x) - p.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; p.a += clamp(da, -p.sk.seek * dt, p.sk.seek * dt); p.vx = Math.cos(p.a) * sp; p.vy = Math.sin(p.a) * sp; } }
    const st = Math.min(Math.hypot(p.vx, p.vy) * dt, p.left);
    const a = Math.atan2(p.vy, p.vx); const mid = st > 8 && hitsSolid(p.x + Math.cos(a) * st / 2, p.y + Math.sin(a) * st / 2, 1); p.x += Math.cos(a) * st; p.y += Math.sin(a) * st; p.left -= st; if (mid) p.left = 0;
    let rm = p.left <= 0 || hitsSolid(p.x, p.y, 1) || p.x < G.bounds.x0 || p.x > G.bounds.x1;
    if (!rm) for (const e of G.enemies) {
      if (e.dead || p.hit.has(e)) continue;
      if (Math.hypot(e.x - p.x, e.y - 2 - p.y) <= e.r + 3 * p.sz) { p.hit.add(e); fxAdd('impact', p.x, p.y, 0.24, { rad: 16, col: p.sk.col }); shardBurst(p.x, p.y, p.sk.col, 3, 80); hitEnemy(e, p.sk.mult, p.sk.slow); skDot(e, p.sk);
        if (p.pierce <= 0 && p.bounce > 0 && F.fx.ricochet && Math.random() * 100 < F.fx.ricochet) {
          let o = null, bd = 140; for (const q of G.enemies) if (!q.dead && !p.hit.has(q)) { const dd = Math.hypot(q.x - p.x, q.y - p.y); if (dd < bd && los(p.x, p.y, q.x, q.y)) { bd = dd; o = q; } }
          if (o) { const sp = Math.hypot(p.vx, p.vy); p.a = Math.atan2(o.y - 2 - p.y, o.x - p.x); p.vx = Math.cos(p.a) * sp; p.vy = Math.sin(p.a) * sp; p.left = 160; p.bounce--; spark(p.x, p.y, '#9af0c0', 4); break; }
        }
        if (p.pierce <= 0) { rm = true; break; } p.pierce--; }
    }
    if (rm) G.projs.splice(i, 1);
  }
}
function updateEnemies(dt) {
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i];
    if (e.dead) { e.deadT += dt; if (e.deadT > 0.5) G.enemies.splice(i, 1); continue; }
    if (G.dead || G.finished) continue;
    const rd = G.cellD[cellAt(e.x, e.y)];
    if (!e.aggro && rd > 2) continue; // ห้องไกล: พักไว้ ไม่กินแรงเครื่อง
    if (e.aggro && rd > 3 && !e.boss) { e.aggro = false; continue; }
    if (e.burnUntil > G.t) { e.burnT = (e.burnT || 0) - dt; if (e.burnT <= 0) { e.burnT = 0.5; rawDamage(e, e.burnDps * 0.5, '#ff7a30'); if (e.dead) continue; } if (Math.random() < dt * 8) G.fx.push({ k: 'dot', x: e.x + rnd(-4, 4), y: e.y - e.size * 0.3, vx: 0, vy: -20, col: '#ff8a30', t: 0, d: 0.3 }); }
    if (e.poisonUntil > G.t || e.bleedUntil > G.t) { e.dotT = (e.dotT || 0) - dt; if (e.dotT <= 0) { e.dotT = 0.5; if (e.poisonUntil > G.t) { rawDamage(e, e.poisonDps * e.poisonN * 0.5, '#8ae04a'); G.fx.push({ k: 'dot', x: e.x + rnd(-5, 5), y: e.y - e.size * 0.5, vx: 0, vy: -30, col: '#8ae04a', t: 0, d: 0.45 }); } if (!e.dead && e.bleedUntil > G.t) { rawDamage(e, e.bleedDps * 0.5, '#ff4a5a'); spark(e.x, e.y - 4, '#d02030', 2); } if (e.dead) continue; } }
    e.flash = Math.max(0, e.flash - dt); e.lunge = Math.max(0, e.lunge - dt); e.atk -= dt; e.spawnT += dt; e.anim += dt * (e.moving ? 7 : 2.5);
    if (Math.abs(e.kx) + Math.abs(e.ky) > 1) { moveBody(e, e.kx * dt, e.ky * dt); const dec = Math.min(1, dt * 9); e.kx -= e.kx * dec; e.ky -= e.ky * dec; }
    if (e.spawnT < 0.45 || e.frozen > G.t || e.castUntil > G.t) continue;
    e.moving = false; if (G.veil > G.t && !e.boss) continue;
    const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy);
    if (!e.aggro && dist < 135 && sees(e)) e.aggro = true;
    if (!e.aggro) continue;
    if (Math.abs(dx) > 1) e.face = dx > 0 ? 1 : -1;
    if (e.d.shoot && !e.boss && dist > 34 && dist < 150 && sees(e)) {
      if (e.atk <= 0) { e.atk = e.cd * 1.7; e.lunge = 0.26; fxAdd('puff', e.x + dx / (dist || 1) * 10, e.y - e.size * 0.7, 0.3, { rad: 9, col: e.d.shoot }); const m = dist || 1; G.eprojs.push({ x: e.x, y: e.y - 8, vx: dx / m * 105, vy: dy / m * 105, t: 0, dmg: e.dmg * 0.9, col: e.d.shoot, src: e }); }
      if (dist > 115) { const sp = e.spd * (G.t < e.slow ? e.slowF : 1) * dt; e.moving = true; moveBody(e, dx / dist * sp, dy / dist * sp); }
    } else if (dist <= e.range + e.r + P.r && sees(e)) {
      if (e.atk <= 0) { e.atk = e.cd; e.lunge = 0.26; mobHitFx(e); hurtPlayer(e.dmg, e.x, e); }
    } else {
      const sp = e.spd * (G.t < e.slow ? e.slowF : 1) * dt; e.moving = true;
      const w = wayTo(e), wx = w.x - e.x, wy = w.y - e.y, wd = Math.hypot(wx, wy) || 1; moveBody(e, wx / wd * sp, wy / wd * sp);
    }
    for (let j = i - 1; j >= 0; j--) { // แยกตัวไม่ให้ซ้อนกัน
      const o = G.enemies[j]; if (o.dead || Math.abs(o.x - e.x) > 60) continue;
      const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy), min = (e.r + o.r) * 0.8;
      if (od > 0 && od < min) { const push = (min - od) / 2; moveBody(e, ox / od * push, oy / od * push); moveBody(o, -ox / od * push, -oy / od * push); }
    }
    if (e.boss) bossThink(e);
  }
}
function bossSlam(e) {
  e.nextSlam = G.t + 8;
  const tx = P.x, ty = P.y, rad = 40;
  G.fx.push({ k: 'tele', x: tx, y: ty, rad, col: '#ff4632', t: 0, d: 1.2, danger: true });
  after(1.2, () => {
    bossSlamFx(e, tx, ty, rad); G.shake = 0.3;
    if (!G.dead && !G.finished && Math.hypot(P.x - tx, P.y - ty) <= rad + P.r) hurtPlayer(e.dmg * 2);
  });
}

// ---------- ออโต้ ----------
function toggleAuto() { if (G.scene !== 'dungeon') { toast('โหมด AUTO ใช้ได้ในดันเจียน', '#ffd75a'); return; } G.auto = !G.auto; toast(G.auto ? 'AUTO เปิด — โจมตีและใช้สกิลอัตโนมัติ' : 'AUTO ปิด', '#ffe9a0'); }
function autoFight() {
  const e = nearestEnemy(280); if (!e) return;
  const d = Math.hypot(e.x - P.x, e.y - P.y); P.face = e.x >= P.x ? 1 : -1;
  for (let i = 1; i <= 3; i++) {
    const sk = skillAt(i); if (!sk || G.t < (G.cd[skillId(i)] || 0)) continue;
    const rg = sk.auto ? sk.auto / 0.9 : sk.range || sk.radius || 160; if (sk.type === 'buff' ? d < 200 : d < rg * 0.9) cast(i);
  }
  cast(0);
}


// ---------- อนุภาคบรรยากาศ (ตามโซน) ----------
const AMB = {
  Town: { n: 34, col: ['#fff6c8', '#ffe9a0'], vx: [4, 10], vy: [-6, -1], sz: 1, glow: true },
  Forest: { n: 40, col: ['#fff6a0', '#d8ff9a', '#ffffff'], vx: [-6, 6], vy: [-8, -2], sz: 1, glow: true },
  Crystal: { n: 46, col: ['#ffd0ff', '#b8e8ff', '#ffffff'], vx: [-4, 4], vy: [-10, -3], sz: 1, glow: true },
  Desert: { n: 36, col: ['#fff0b8', '#f0d890'], vx: [14, 30], vy: [-2, 3], sz: 1, glow: false },
  Ice: { n: 70, col: ['#ffffff', '#e8f6ff'], vx: [-8, 3], vy: [14, 30], sz: 2, glow: false },
};
function updateAmbient(dt) {
  const cfg = AMB[G.scene === 'town' ? 'Town' : G.zone.id], w = G.world;
  if (!cfg) return;
  while (G.amb.length < Math.round(cfg.n * (G.lite ? 0.4 : input.touchAim ? 0.8 : 1.7))) G.amb.push({ x: G.cam.x + rnd(0, VIEW_W), y: G.cam.y + rnd(0, VIEW_H), vx: rnd(cfg.vx[0], cfg.vx[1]), vy: rnd(cfg.vy[0], cfg.vy[1]), ph: rnd(0, 6.28), col: pick(cfg.col), z: rnd(0.4, 1) });
  for (const a of G.amb) {
    a.x += (a.vx + Math.sin(G.t * 1.3 + a.ph) * 6) * dt * a.z; a.y += a.vy * dt * a.z + Math.cos(G.t + a.ph) * 3 * dt;
    if (a.x < G.cam.x - 10) a.x += VIEW_W + 20; if (a.x > G.cam.x + VIEW_W + 10) a.x -= VIEW_W + 20;
    if (a.y < G.cam.y - 10) a.y += VIEW_H + 20; if (a.y > G.cam.y + VIEW_H + 10) a.y -= VIEW_H + 20;
  }
}
