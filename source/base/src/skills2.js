// ===================== สกิลชุดใหม่ (กลไกได้แรงบันดาลใจจาก The Slormancer ชื่อ/ภาพ/ตัวเลขออกแบบเอง) =====================
// type 'x' = มีกลไกเฉพาะตัวใน SK2[id] ; auto = ระยะที่โหมด AUTO จะใช้
Object.assign(SKILLS, {
  WarRhythm:   { name: 'War Rhythm', type: 'x', kind: 'จังหวะ', range: 42, arc: 100, mult: 0.8, cd: 0.44, basic: true, auto: 60, col: '#ffb84a', desc: 'ฟันเร็วเป็นจังหวะ ครั้งที่ 5 ระเบิดคลื่นดาบรอบตัว ×2' },
  BladeToss:   { name: 'Blade Toss', type: 'proj', kind: 'ขว้าง', speed: 260, range: 135, mult: 0.48, cd: 0.6, count: 3, spread: 26, bleedM: 0.22, basic: true, col: '#ff8a7a', desc: 'ขว้างมีด 3 เล่มจากระยะไกล ทำให้เลือดไหล 3 วิ' },
  ChainHook:   { name: 'Chain Hook', type: 'x', kind: 'เคลื่อนที่', range: 175, blast: 34, mult: 2.2, cd: 6, auto: 170, col: '#c8d4e8', desc: 'ขว้างตะขอ ดึงตัวเองพุ่งเข้าหาศัตรูหรือกำแพง อมตะระหว่างพุ่ง ถึงแล้วกระแทกจนมึน (พลาด = คูลดาวน์เหลือ 1 วิ)' },
  ShieldArc:   { name: 'Shield Arc', type: 'x', kind: 'บินวน', radius: 46, mult: 1.9, cd: 6, auto: 90, col: '#7ac8ff', desc: 'ขว้างโล่บินเป็นวงใหญ่ด้านหน้า 2 รอบ โดนได้รอบละครั้ง และปัดกระสุนศัตรูทิ้ง' },
  LeapStrike:  { name: 'Leap Strike', type: 'x', kind: 'เคลื่อนที่', range: 135, radius: 48, mult: 3, cd: 8, slow: [1.5, 0.35], auto: 130, col: '#ffa04a', desc: 'กระโดดข้ามไปทุบเป้าหมาย อมตะระหว่างลอย ศัตรูรอบจุดลงช้าลง' },
  WarBanner:   { name: 'War Banner', type: 'x', kind: 'ปักธง', radius: 78, dur: 8, mult: 0.55, cd: 13, auto: 90, col: '#ffd24a', desc: 'ปักธงสุ่ม 1 ใน 3 ยืนในวงได้ผล: ธงแดง ดาเมจ +25% ตีเร็ว +15% / ธงเขียว รับดาเมจ −30% ฟื้นเลือด 1.5%/วิ / ธงม่วง ฟ้าผ่าศัตรูต่อเนื่อง' },
  Aegis:       { name: 'Aegis Stance', type: 'x', kind: 'ตั้งรับ', radius: 58, dur: 1.6, mult: 1.6, cd: 12, auto: 50, col: '#ffe9a0', desc: 'กางโล่แสง กันดาเมจทั้งหมด ทุกครั้งที่กันได้จะสวนกลับเป็นคลื่นรอบตัว' },

  TomeSmash:   { name: 'Tome Smash', type: 'x', kind: 'ประชิด', range: 46, arc: 110, mult: 1.35, cd: 0.6, basic: true, auto: 60, col: '#e0a0ff', desc: 'ฟาดด้วยตำราเวทระยะประชิด แรงกว่ายิงปกติ โดนแล้วลดคูลดาวน์สกิลอื่น 0.15 วิ' },
  PulseRing:   { name: 'Pulse Ring', type: 'x', kind: 'คลื่น', radius: 48, mult: 0.68, cd: 0.58, basic: true, auto: 70, col: '#7af0e0', desc: 'ปล่อยคลื่นรอบตัว ปล่อยต่อเนื่องวงยิ่งกว้างขึ้น สูงสุด +50%' },
  ArcaneRay:   { name: 'Arcane Ray', type: 'x', kind: 'ลำแสง', range: 190, dur: 2, mult: 0.24, cd: 9, auto: 170, col: '#ff8af0', desc: 'ยิงลำแสงทะลุต่อเนื่อง หันตามเป้าได้ ยิ่งยิงนานยิ่งแรงถึง 2 เท่า เดินไปด้วยได้' },
  RoamingOrb:  { name: 'Roaming Orb', type: 'x', kind: 'อัญเชิญ', range: 105, dur: 5, mult: 0.5, cd: 13, auto: 150, col: '#8a9aff', desc: 'ปล่อยลูกแก้วลอยช้าๆ ปล่อยสายฟ้าใส่ศัตรูใกล้สุดเอง' },
  TimeEcho:    { name: 'Time Echo', type: 'x', kind: 'วาร์ป', range: 200, dur: 6, mult: 0.6, cd: 13, auto: 70, col: '#a8c0ff', desc: 'วาร์ปหนี แล้วทิ้งร่างเงาไว้ที่เดิม ร่างเงายิงเวทช่วยสู้' },
  RuneWall:    { name: 'Rune Wall', type: 'x', kind: 'กำแพง', dur: 6, mult: 0.3, cd: 12, auto: 120, len: 100, col: '#ffcf6a', desc: 'ตั้งกำแพงรูนข้างหน้า ศัตรูที่ผ่านช้าลงมากและโดนเผา กระสุนศัตรูที่ชนสะท้อนกลับไป' },
  VoidRift:    { name: 'Void Rift', type: 'x', kind: 'ดูด', range: 160, radius: 72, dur: 2.2, mult: 0.28, cd: 14, auto: 150, col: '#b070ff', desc: 'เปิดหลุมมิติดูดศัตรูเข้ากลาง แล้วยุบตัวระเบิด ×2 (บอสดูดไม่ได้)' },

  SerpentStab: { name: 'Serpent Stab', type: 'cone', kind: 'ประชิด', range: 50, arc: 90, mult: 0.92, cd: 0.42, poisonM: 0.09, basic: true, auto: 60, col: '#8ae04a', desc: 'แทงมีดคู่ระยะประชิด เร็วและสะสมพิษได้ 5 ชั้น' },
  SeekerArrow: { name: 'Seeker Arrow', type: 'proj', kind: 'ติดตาม', speed: 230, range: 270, mult: 0.88, cd: 0.52, seek: 7, basic: true, col: '#7af0b0', desc: 'ธนูเลี้ยวตามศัตรูเอง' },
  Ballista:    { name: 'Ballista', type: 'x', kind: 'ป้อมปืน', range: 200, dur: 8, mult: 0.7, cd: 14, auto: 180, col: '#e0b070', desc: 'ตั้งป้อมหน้าไม้ ยิงศัตรูใกล้สุดเอง ลูกดอกทะลุ 1 ตัว วางพร้อมกันได้ 2 ป้อม' },
  TumbleShot:  { name: 'Tumble Shot', type: 'x', kind: 'เคลื่อนที่', range: 200, mult: 0.8, cd: 4.5, auto: 110, col: '#a0f0ff', desc: 'กลิ้งหลบ (อมตะ) ตามทิศที่เดิน แล้วยิงธนู 3 ดอกสวนทันที' },
  SmokeVeil:   { name: 'Smoke Veil', type: 'x', kind: 'ล่องหน', radius: 60, dur: 2.5, mult: 0.8, cd: 13, auto: 75, col: '#a8a0c8', desc: 'ปาระเบิดควัน ศัตรูใกล้ๆ มึน และมองไม่เห็นเรา 2.5 วิ ระหว่างล่องหนดาเมจ +40% (บอสยังมองเห็น แต่เราโดนเบาลงครึ่งหนึ่ง)' },
  UndyingArrow:{ name: 'Undying Arrow', type: 'x', kind: 'บินวน', range: 170, dur: 5, mult: 0.5, cd: 13, auto: 160, col: '#ffe86a', desc: 'ธนูแสงที่ไม่ตก พุ่งทะลุไปมาระหว่างศัตรูเองจนหมดเวลา' },
  DaggerDance: { name: 'Dagger Dance', type: 'x', kind: 'เรียกกลับ', range: 95, mult: 0.75, cd: 8, auto: 90, col: '#ff9ad0', desc: 'สาดมีด 7 เล่มปักพื้น แล้วเรียกทั้งหมดบินกลับหาตัว โดนได้ทั้งขาไปและขากลับ' },
});
CLASSES.Vanguard.pool.push('WarRhythm', 'BladeToss', 'ChainHook', 'ShieldArc', 'LeapStrike', 'WarBanner', 'Aegis');
CLASSES.Arcanist.pool.push('TomeSmash', 'PulseRing', 'ArcaneRay', 'RoamingOrb', 'TimeEcho', 'RuneWall', 'VoidRift');
CLASSES.Stalker.pool.push('SerpentStab', 'SeekerArrow', 'Ballista', 'TumbleShot', 'SmokeVeil', 'UndyingArrow', 'DaggerDance');
Object.assign(PSTY, { BladeToss: 'dart', SeekerArrow: 'arrow', TumbleShot: 'arrow', Ballista: 'lance', TimeEcho: 'orb', RuneWall: 'spark' });

const BANNERS = { fury: ['#ff5a3a', 'ธงศึก', 'ดาเมจ +25% ตีเร็ว +15%'], guard: ['#5ad07a', 'ธงพิทักษ์', 'รับดาเมจ −30% ฟื้นเลือด'], storm: ['#b48cff', 'ธงอัสนี', 'ฟ้าผ่าศัตรู'] };
const alive = () => !G.dead && !G.finished;
const sumAdd = (k, x, y, d, o) => { const s = Object.assign({ k, x, y, t: 0, d, T: 0 }, o); G.sums.push(s); return s; };
const sumCap = (k, n) => { const l = G.sums.filter(s => s.k === k); while (l.length >= n) { const s = l.shift(); G.sums.splice(G.sums.indexOf(s), 1); } };
const inArea = (x, y, r, f) => { for (const e of G.enemies.slice()) if (!e.dead && Math.hypot(e.x - x, e.y - y) <= r + e.r) f(e); };
// ดาเมจต่อเนื่อง: คิดคริ/โบนัสครบ แต่ไม่ทริกเกอร์พลังอาวุธซ้ำทุกติ๊ก
function tickHit(e, mult, col, slow) { const [d] = rollDmg(mult, e); e.aggro = true; if (slow) chill(e, slow[0], slow[1]); if (F.fx.vamp) healP(d * F.fx.vamp / 100); rawDamage(e, d, col); }
function skDot(e, sk) {
  if (e.dead) return;
  if (sk.bleedM) { e.bleedDps = Math.max(e.bleedUntil > G.t ? e.bleedDps : 0, F.dmg * sk.bleedM); e.bleedUntil = G.t + 3; }
  if (sk.poisonM) { const on = e.poisonUntil > G.t; e.poisonN = Math.min(5, (on ? e.poisonN : 0) + 1); e.poisonDps = Math.max(on ? e.poisonDps : 0, F.dmg * sk.poisonM); e.poisonUntil = G.t + 4; }
}
function shootFrom(x, y, an, sk, id, o) { const s = Object.assign({}, sk, o); G.projs.push({ x, y, vx: Math.cos(an) * s.speed, vy: Math.sin(an) * s.speed, left: s.range, sk: s, id, pierce: s.pierce || 0, sz: 1, bounce: 2, hit: new Set(), a: an }); }
function nearFrom(x, y, r, skip) { let b = null, bd = r; for (const e of G.enemies) if (!e.dead && !(skip && skip(e))) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd && los(x, y, e.x, e.y)) { bd = d; b = e; } } return b; }
const auraOf = b => alive() && G.sums.some(s => s.k === 'banner' && s.b === b && Math.hypot(s.x - P.x, s.y - P.y) <= s.rad);
const auraVal = k => (k === 'dmg' ? (auraOf('fury') ? 25 : 0) + (G.veil > G.t ? 40 : 0) : k === 'asp' && auraOf('fury') ? 15 : 0);
// คืน true = ไม่รับดาเมจ
function guardHit() {
  const g = G.guard; if (!g || G.t >= g.until) return false;
  addText(P.x, P.y - 18, 'BLOCK', '#ffe9a0'); fxAdd('impact', P.x, P.y - 8, 0.25, { rad: 22, col: '#ffe9a0' });
  if (G.t > (g.next || 0)) { g.next = G.t + 0.35; fxAdd('spin', P.x, P.y, 0.35, { rad: g.sk.radius, col: '#ffe9a0', c2: '#ffb040' }); addRing(P.x, P.y, g.sk.radius, '#ffe9a0', 0.3); G.shake = Math.max(G.shake, 0.12); inArea(P.x, P.y, g.sk.radius, e => { if (sees(e)) hitEnemy(e, g.sk.mult, [0.6, 0.3]); }); }
  return true;
}
function stickDir() { let mx = input.stick.x, my = input.stick.y; const k = input.keys; if (k.KeyA || k.ArrowLeft) mx -= 1; if (k.KeyD || k.ArrowRight) mx += 1; if (k.KeyW || k.ArrowUp) my -= 1; if (k.KeyS || k.ArrowDown) my += 1; const m = Math.hypot(mx, my); return m > 0.1 ? [mx / m, my / m] : null; }
const pushP = (dx, dy, dist, sp) => { P.dx = dx; P.dy = dy; P.dashV = sp; P.dash = Math.max(0.02, dist / sp); G.dashT = 0; return P.dash; };

const SK2 = {
  WarRhythm(sk, id, ang) {
    G.run.rhy = (G.run.rhy || 0) + 1;
    if (G.run.rhy % 5 === 0) {
      const r = 62 * (sk.range / 42); fxAdd('spin', P.x, P.y, 0.4, { rad: r, col: '#ffb84a', c2: '#fff0b0' }); fxAdd('cracks', P.x, P.y, 0.6, { rad: r, n: 9, col: '#ffb84a' }); shardBurst(P.x, P.y, '#ffd070', 12, 150); G.shake = Math.max(G.shake, 0.14); addText(P.x, P.y - 28, 'FINALE!', '#ffd070', true);
      inArea(P.x, P.y, r, e => { if (sees(e)) hitEnemy(e, sk.mult * 2, [0.8, 0.4]); });
    } else { G.sd = -(G.sd || 1); fxAdd('slash', P.x, P.y, 0.22, { a: ang, range: sk.range, arc: sk.arc, col: ['#ffd070', '#ffb84a', '#ff9a3a', '#ff7a2a'][G.run.rhy % 5 - 1], c2: '#fff0b0', dir: G.sd }); coneHit(sk, ang); }
  },
  ChainHook(sk, id, ang) {
    const cx = Math.cos(ang), cy = Math.sin(ang); let L = 0, e = null, wall = false;
    while (L < sk.range) { L += 5; const x = P.x + cx * L, y = P.y + cy * L; if (hitsSolid(x, y, 2) || x < G.bounds.x0 || x > G.bounds.x1 || y < G.bounds.y0 || y > G.bounds.y1) { wall = true; break; } e = G.enemies.find(q => !q.dead && Math.hypot(q.x - x, q.y - y) < q.r + 8); if (e) break; }
    fxAdd('chain', P.x, P.y - 6, 0.34, { x2: P.x + cx * L, y2: P.y + cy * L - 6, col: sk.col });
    if (!e && !wall) { G.cd[id] = G.t + 1; return; }
    const stop = e ? e.r + P.r + 2 : 12, d = pushP(cx, cy, Math.max(0, L - stop), 520); if (e) chill(e, d + 0.8, 0.05);
    after(d + 0.01, () => { if (!alive()) return; const x = P.x + cx * 14, y = P.y + cy * 14; fxAdd('impact', x, y - 4, 0.3, { rad: 30, col: '#fff0c0' }); fxAdd('cracks', x, y, 0.7, { rad: sk.blast, n: 8, col: '#c8d4e8' }); shardBurst(x, y, '#e8f0ff', 10, 130); G.shake = Math.max(G.shake, 0.16); inArea(x, y, sk.blast, q => { if (sees(q)) hitEnemy(q, sk.mult, [1, 0.1]); }); });
  },
  ShieldArc(sk, id, ang) { const b = nearestEnemy(sk.radius * 2.2), R = b ? clamp(Math.hypot(b.x - P.x, b.y - P.y) / 2, 26, sk.radius) : sk.radius; sumCap('sarc', 2); sumAdd('sarc', P.x, P.y, 1.3, { cx: P.x + Math.cos(ang) * R, cy: P.y + Math.sin(ang) * R, a0: ang + Math.PI, R, sk, hit: new Map(), top: true }); },
  LeapStrike(sk, id, ang, a) {
    let dx = a.tmx - P.x, dy = a.tmy - P.y; if (input.touchAim || G.auto) { const b = nearestEnemy(sk.range); if (b) { dx = b.x - P.x; dy = b.y - P.y; } else { dx = a.x * 80; dy = a.y * 80; } }
    const m = Math.hypot(dx, dy) || 1, dist = Math.min(m, sk.range), T = 0.34; P.dx = dx / m; P.dy = dy / m; P.dashV = dist / T; P.dash = T; P.leap = { t: G.t, d: T };
    after(T + 0.01, () => { P.leap = null; if (!alive()) return; vfxLand('GroundSlam', sk, P.x, P.y); addRing(P.x, P.y, sk.radius, sk.col, 0.35); G.shake = Math.max(G.shake, 0.28); inArea(P.x, P.y, sk.radius, e => { if (sees(e)) hitEnemy(e, sk.mult, sk.slow); }); });
  },
  WarBanner(sk) { sumCap('banner', 1); const b = pick(['fury', 'guard', 'storm']), B = BANNERS[b]; sumAdd('banner', P.x + P.face * 10, P.y + 2, sk.dur, { b, rad: sk.radius, sk }); fxAdd('cracks', P.x + P.face * 10, P.y + 2, 0.8, { rad: 26, n: 8, col: B[0] }); shardBurst(P.x, P.y, B[0], 12, 120); toast(B[1] + ' — ' + B[2], B[0]); },
  Aegis(sk) { G.guard = { until: G.t + sk.dur, sk, next: 0 }; fxAdd('mcircle', P.x, P.y, 0.7, { rad: 30, col: '#ffe9a0', n: 4, grow: true, fade: true, follow: true, sp: 3 }); },
  TomeSmash(sk, id, ang) {
    const x = P.x + Math.cos(ang) * sk.range * 0.6, y = P.y + Math.sin(ang) * sk.range * 0.6; fxAdd('book', x, y, 0.32, { col: sk.col, dir: P.face }); fxAdd('impact', x, y, 0.3, { rad: 24, col: sk.col }); shardBurst(x, y, '#f0d8ff', 5, 90);
    if (coneHit(sk, ang)) for (const k in G.cd) if (k !== id) G.cd[k] -= 0.15;
  },
  PulseRing(sk) {
    const on = G.t < (G.run.puT || 0); G.run.pu = on ? Math.min(5, (G.run.pu || 0) + 1) : 0; G.run.puT = G.t + 1.3; const r = sk.radius * (1 + G.run.pu * 0.1);
    fxAdd('wave', P.x, P.y - 2, 0.36, { rad: r, col: sk.col, c2: wcol() }); inArea(P.x, P.y, r, e => { if (sees(e)) hitEnemy(e, sk.mult, sk.slow); });
  },
  ArcaneRay(sk, id, ang) { sumCap('ray', 1); sumAdd('ray', P.x, P.y, sk.dur, { a: ang, sk, len: 0, top: true }); },
  RoamingOrb(sk, id, ang) { sumCap('orb', 2); sumAdd('orb', P.x + Math.cos(ang) * 12, P.y + Math.sin(ang) * 12, sk.dur, { vx: Math.cos(ang) * 32, vy: Math.sin(ang) * 32, r: 5, sk, top: true }); },
  TimeEcho(sk, id, ang) {
    const x0 = P.x, y0 = P.y, s = stickDir(), dx = s ? s[0] : -Math.cos(ang), dy = s ? s[1] : -Math.sin(ang);
    sumCap('echo', 2); sumAdd('echo', x0, y0, sk.dur, { sk, face: P.face, T: 0.3 }); for (let i = 0; i < 19; i++) moveBody(P, dx * 5, dy * 5);
    for (const [x, y] of [[x0, y0], [P.x, P.y]]) { fxAdd('mcircle', x, y, 0.5, { rad: 24, col: sk.col, n: 5, grow: true, fade: true, sp: 6 }); shardBurst(x, y - 6, '#c8d8ff', 8, 100); }
    P.dash = Math.max(P.dash, 0.12); P.dx = P.dy = 0; P.dashV = 0;
  },
  RuneWall(sk, id, ang) { sumCap('wall', 1); sumAdd('wall', P.x + Math.cos(ang) * 40, P.y + Math.sin(ang) * 40, sk.dur, { a: ang + Math.PI / 2, L: sk.len / 2, sk }); shardBurst(P.x + Math.cos(ang) * 40, P.y + Math.sin(ang) * 40, sk.col, 12, 120); },
  VoidRift(sk, id, ang, a) {
    let dx = a.tmx - P.x, dy = a.tmy - P.y; const m = Math.hypot(dx, dy) || 1; if (m > sk.range) { dx *= sk.range / m; dy *= sk.range / m; }
    if (input.touchAim || G.auto) { const b = nearestEnemy(sk.range); if (b) { dx = b.x - P.x; dy = b.y - P.y; } }
    sumCap('rift', 2); sumAdd('rift', P.x + dx, P.y + dy, sk.dur, { rad: sk.radius, sk, ground: true });
  },
  Ballista(sk, id, ang) { sumCap('ballista', 2); let bx = P.x + P.face * 24, by = P.y + 6; if (!los(P.x, P.y, bx, by) || hitsSolid(bx, by, 6)) { bx = P.x; by = P.y + 2; } sumAdd('ballista', bx, by, sk.dur, { sk, a: ang, T: 0.35 }); fxAdd('impact', bx, by - 4, 0.3, { rad: 22, col: sk.col }); shardBurst(bx, by, '#e8c890', 8, 90); },
  TumbleShot(sk, id, ang) {
    const s = stickDir(), dx = s ? s[0] : -Math.cos(ang), dy = s ? s[1] : -Math.sin(ang), d = pushP(dx, dy, 78, 420); P.roll = { t: G.t, d }; spark(P.x, P.y, '#ffffff', 6);
    after(d + 0.02, () => { P.roll = null; if (!alive()) return; const b = nearestEnemy(sk.range + 40), an = b ? Math.atan2(b.y - P.y, b.x - P.x) : ang; P.swing = 0.18; P.aimX = Math.cos(an); P.aimY = Math.sin(an); for (const o of [-0.16, 0, 0.16]) shootFrom(P.x, P.y - 2, an + o, sk, id, { speed: 340 }); });
  },
  SmokeVeil(sk) { G.veil = G.t + sk.dur; fxAdd('smoke', P.x, P.y, 1.6, { rad: sk.radius, col: sk.col }); shardBurst(P.x, P.y, '#d0c8f0', 10, 110); inArea(P.x, P.y, sk.radius, e => { if (sees(e)) hitEnemy(e, sk.mult, [2, 0.1]); }); },
  UndyingArrow(sk, id, ang) { sumCap('undying', 1); sumAdd('undying', P.x, P.y - 4, sk.dur, { a: ang, sk, hit: new Map(), top: true, tr: [] }); },
  DaggerDance(sk, id, ang) {
    sumCap('dagger', 2); const l = []; for (let i = 0; i < 7; i++) { const a = ang + (i - 3) * 0.3; let L = 0; while (L < sk.range && !hitsSolid(P.x + Math.cos(a) * (L + 5), P.y + Math.sin(a) * (L + 5), 1)) L += 5; l.push({ a, L, x: P.x, y: P.y - 4, h1: new Set(), h2: new Set() }); }
    sumAdd('dagger', P.x, P.y - 4, 2, { l, sk });
  },
};
function coneHit(sk, ang) {
  let n = 0; for (const e of G.enemies.slice()) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, dist = Math.hypot(dx, dy); if (dist > sk.range + e.r) continue; let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da; if ((dist < 8 || da <= sk.arc * Math.PI / 360) && sees(e)) { n++; hitEnemy(e, sk.mult, sk.slow); skDot(e, sk); } } return n;
}
// ---------- ของที่ค้างอยู่ในฉาก ----------
const segD = (x, y, s) => { const c = Math.cos(s.a), n = Math.sin(s.a), dx = x - s.x, dy = y - s.y, u = dx * c + dy * n; return Math.hypot(dx - c * clamp(u, -s.L, s.L), dy - n * clamp(u, -s.L, s.L)); };
const SUPD = {
  sarc(s) { const k = s.t / s.d, a = s.a0 + k * 4 * Math.PI; s.x = s.cx + Math.cos(a) * s.R; s.y = s.cy + Math.sin(a) * s.R; const lap = k < 0.5 ? 1 : 2; inArea(s.x, s.y, 13, e => { if (s.hit.get(e) !== lap && sees(e)) { s.hit.set(e, lap); fxAdd('impact', e.x, e.y - 4, 0.24, { rad: 18, col: '#a8e4ff' }); hitEnemy(e, s.sk.mult, [0.5, 0.5]); } }); for (let i = G.eprojs.length - 1; i >= 0; i--) { const p = G.eprojs[i]; if (Math.hypot(p.x - s.x, p.y - s.y) < 18) { G.eprojs.splice(i, 1); shardBurst(p.x, p.y, '#a8e4ff', 3, 80); } } },
  banner(s, dt) {
    s.T -= dt; if (s.T > 0) return; s.T = 0.5; const near = Math.hypot(s.x - P.x, s.y - P.y) <= s.rad;
    if (s.b === 'guard' && near) healP(F.maxHp * 0.0075);
    if (s.b === 'storm') { const e = nearFrom(s.x, s.y, s.rad * 1.35); if (e) { G.fx.push({ k: 'bolt', x: s.x, y: s.y - 34, x2: e.x, y2: e.y - 6, t: 0, d: 0.18 }); tickHit(e, s.sk.mult, '#c8a0ff'); } }
  },
  ray(s, dt) {
    s.x = P.x; s.y = P.y - 6; const a = aimDir(); let da = Math.atan2(a.y, a.x) - s.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; s.a += clamp(da, -dt * 5, dt * 5); P.aimX = Math.cos(s.a); P.aimY = Math.sin(s.a); P.swing = 0.1;
    const c = Math.cos(s.a), n = Math.sin(s.a); let L = 0; while (L < s.sk.range && !hitsSolid(P.x + c * (L + 6), P.y + n * (L + 6), 1)) L += 6; s.len = L;
    s.T -= dt; if (s.T > 0) return; s.T = 0.15; const pw = 1 + s.t / s.d; for (const e of G.enemies.slice()) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, u = dx * c + dy * n; if (u > -4 && u < L + e.r && Math.abs(-dx * n + dy * c) < e.r + 5 + 3 * pw) { tickHit(e, s.sk.mult * pw, '#ff9af0'); spark(e.x, e.y - 6, '#ffc8f8', 2); } }
  },
  orb(s, dt) { const o = s.x, q = s.y; if (!hitsSolid(o + s.vx * dt * 4, q + s.vy * dt * 4, 4)) { s.x += s.vx * dt; s.y += s.vy * dt; } s.T -= dt; if (s.T <= 0) { const e = nearFrom(s.x, s.y, s.sk.range); s.T = e ? 0.45 : 0.1; if (e) { boltTo({ x: s.x, y: s.y - 2 }, e); s.p = G.t; tickHit(e, s.sk.mult, '#a8b0ff'); const e2 = nearFrom(e.x, e.y, 60, z => z === e); if (e2) { boltTo(e, e2); tickHit(e2, s.sk.mult * 0.5, '#a8b0ff'); } } } },
  echo(s, dt) { s.T -= dt; if (s.T <= 0) { const e = nearFrom(s.x, s.y, s.sk.range); s.T = e ? 0.7 : 0.15; if (e) { s.face = e.x > s.x ? 1 : -1; s.a = Math.atan2(e.y - s.y, e.x - s.x); s.p = G.t; shootFrom(s.x + Math.cos(s.a) * 8, s.y - 4, s.a, s.sk, 'TimeEcho', { speed: 250, range: 230 }); } } },
  wall(s, dt) {
    for (let i = G.eprojs.length - 1; i >= 0; i--) { const p = G.eprojs[i]; if (segD(p.x, p.y, s) < 10) { G.eprojs.splice(i, 1); const an = Math.atan2(-p.vy, -p.vx); shootFrom(p.x + Math.cos(an) * 6, p.y + Math.sin(an) * 6, an, s.sk, 'RuneWall', { speed: 240, range: 200, mult: s.sk.mult * 3 }); fxAdd('impact', p.x, p.y, 0.25, { rad: 18, col: s.sk.col }); } }
    s.T -= dt; if (s.T > 0) return; s.T = 0.4; for (const e of G.enemies.slice()) if (!e.dead && segD(e.x, e.y, s) < e.r + 10) tickHit(e, s.sk.mult, '#ffcf6a', [0.8, e.boss ? 0.6 : 0.15]);
  },
  rift(s, dt) {
    for (const e of G.enemies) if (!e.dead && !e.boss) { const dx = s.x - e.x, dy = s.y - e.y, d = Math.hypot(dx, dy); if (d < s.rad + e.r && d > 6) { const v = Math.min(d, (e.elite ? 45 : 95) * dt); moveBody(e, dx / d * v, dy / d * v); } }
    s.T -= dt; if (s.T <= 0) { s.T = 0.25; inArea(s.x, s.y, s.rad, e => tickHit(e, s.sk.mult, '#c890ff', [0.4, 0.5])); }
    if (s.t >= s.d && !s.done) { s.done = true; fxAdd('wave', s.x, s.y, 0.5, { rad: s.rad * 1.1, col: '#c080ff', c2: '#6a2ad0' }); fxAdd('wave', s.x, s.y, 0.35, { rad: s.rad * 0.7, col: '#ff8af0', c2: '#b070ff' }); fxAdd('spikes', s.x, s.y, 0.8, { rad: s.rad * 0.8, n: 14, col: '#b070ff' }); shardBurst(s.x, s.y, '#d0a0ff', 18, 170); G.shake = Math.max(G.shake, 0.25); inArea(s.x, s.y, s.rad, e => hitEnemy(e, s.sk.mult * 7.2)); }
  },
  ballista(s, dt) { s.T -= dt; const e = nearFrom(s.x, s.y, s.sk.range); if (e) s.a = Math.atan2(e.y - s.y, e.x - s.x); if (s.T <= 0) { s.T = e ? 0.7 : 0.15; if (e) { s.p = G.t; shootFrom(s.x + Math.cos(s.a) * 10, s.y - 8 + Math.sin(s.a) * 10, s.a, s.sk, 'Ballista', { speed: 380, range: 230, pierce: 1 }); } } },
  undying(s, dt) {
    if (!s.e || s.e.dead || G.t > s.re) { s.e = nearFrom(s.x, s.y, s.sk.range, e => (s.hit.get(e) || 0) > G.t) || nearFrom(s.x, s.y, s.sk.range); s.re = G.t + 0.6; }
    const tx = s.e ? s.e.x : P.x + Math.cos(G.t * 3) * 40, ty = s.e ? s.e.y - 4 : P.y + Math.sin(G.t * 3) * 30; let da = Math.atan2(ty - s.y, tx - s.x) - s.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    s.a += clamp(da, -dt * 9, dt * 9); s.x += Math.cos(s.a) * 250 * dt; s.y += Math.sin(s.a) * 250 * dt; s.tr.push(s.x, s.y); if (s.tr.length > 24) s.tr.splice(0, 2);
    inArea(s.x, s.y, 4, e => { if (!((s.hit.get(e) || 0) > G.t)) { s.hit.set(e, G.t + 0.4); fxAdd('impact', s.x, s.y, 0.22, { rad: 16, col: s.sk.col }); hitEnemy(e, s.sk.mult); if (e === s.e) s.e = null; } });
  },
  dagger(s) {
    const back = s.t > 1.35, q = Math.min(1, s.t / 0.22); for (const d of s.l) {
      if (!back) { d.x = s.x + Math.cos(d.a) * d.L * ease(q); d.y = s.y + Math.sin(d.a) * d.L * ease(q); d.fx = d.x; d.fy = d.y; d.r = d.a; } else { const k = Math.min(1, (s.t - 1.35) / 0.38), w = k * k; d.x = d.fx + (P.x - d.fx) * w; d.y = d.fy + (P.y - 6 - d.fy) * w; d.r = Math.atan2(P.y - 6 - d.fy, P.x - d.fx); if (k >= 1) d.gone = true; }
      const h = back ? d.h2 : d.h1; if ((back || q < 1) && !d.gone) inArea(d.x, d.y, 6, e => { if (!h.has(e)) { h.add(e); fxAdd('impact', d.x, d.y, 0.2, { rad: 14, col: s.sk.col }); hitEnemy(e, s.sk.mult); } });
    } if (s.t > 1.75) s.t = s.d;
  },
};
function updateSums(dt) {
  if (!alive()) { if (G.finished) G.sums.length = 0; return; }
  for (const s of G.sums.slice()) { s.t += dt; if (SUPD[s.k]) SUPD[s.k](s, dt); if (!alive()) return; }
  for (let i = G.sums.length - 1; i >= 0; i--) if (G.sums[i].t >= G.sums[i].d) { const s = G.sums[i]; if (s.k === 'ballista' || s.k === 'echo' || s.k === 'wall' || s.k === 'banner') shardBurst(s.x, s.y - 8, s.sk.col, 8, 90); G.sums.splice(i, 1); }
}

// ---------- ภาพ ----------
const POLY = (c, a) => { ctx.fillStyle = c; ctx.beginPath(); a.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
const LINE = (c, w, a) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); a.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
function drawDagger(x, y, a, col) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); POLY('#141a42', [[11, 0], [1, 4], [-8, 2], [-8, -2], [1, -4]]); POLY(col, [[9, 0], [1, 2.5], [-3, 0], [1, -2.5]]); POLY('#fff', [[8, -0.3], [1, -2], [-1, -0.3]]); ctx.fillStyle = GOLD; ctx.fillRect(-4, -3, 2, 6); ctx.restore(); }
const SDRAW = {
  sarc(s) { for (let i = 4; i > 0; i--) { const a = s.a0 + Math.max(0, s.t / s.d - i * 0.018) * 4 * Math.PI; ctx.globalAlpha = 0.32 - i * 0.06; ctx.fillStyle = '#7ac8ff'; ctx.beginPath(); ctx.arc(s.cx + Math.cos(a) * s.R, s.cy + Math.sin(a) * s.R - 6, 10, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y) - 6); ctx.scale(1, 0.75); ctx.rotate(G.t * 18); for (const [r, c] of [[12, '#141a42'], [10.5, '#7ac8ff'], [7.5, '#2a4a9a'], [4, GOLD], [2, '#fff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); } LINE('#fff', 1.5, [[-9, 0], [-4, 0]]); LINE('#fff', 1.5, [[4, 0], [9, 0]]); ctx.restore(); vlight(s.x, s.y, 30, '#7ac8ff', 0.6); },
  banner(s, g) {
    const c = BANNERS[s.b][0], fade = Math.min(1, (s.d - s.t) * 2, s.t * 5);
    if (g) { ctx.save(); ctx.globalAlpha = 0.5 * fade; const im = vCircle(c, 3); ctx.translate(s.x, s.y); ctx.scale(1, 0.9); ctx.rotate(G.t * 0.4); ctx.drawImage(im, -s.rad, -s.rad, s.rad * 2, s.rad * 2); ctx.restore(); return; }
    const x = Math.round(s.x), y = Math.round(s.y - 26 * (1 - Math.min(1, s.t * 7))); shadow(x, y + 1, 7, 0.3); ctx.fillStyle = '#141a42'; ctx.fillRect(x - 2, y - 46, 4, 47); ctx.fillStyle = '#c89a5a'; ctx.fillRect(x - 1, y - 45, 2, 45); POLY(GOLD, [[x, y - 54], [x + 4, y - 47], [x, y - 44], [x - 4, y - 47]]);
    const w = i => Math.round(Math.sin(G.t * 5 - i * 0.5) * i * 0.14); for (let i = 0; i < 22; i++) { const h = 20 - (i > 15 ? (i - 15) * 1.6 : 0), yy = y - 42 + w(i); ctx.fillStyle = '#141a42'; ctx.fillRect(x + 2 + i, yy - 1, 1, h + 2); ctx.fillStyle = shade(c, Math.sin(G.t * 5 - i * 0.5) * 0.18); ctx.fillRect(x + 2 + i, yy, 1, h); if (i > 5 && i < 13) { ctx.fillStyle = GOLD; const q = 4 - Math.abs(i - 9); ctx.fillRect(x + 2 + i, yy + 9 - q, 1, q * 2 + 1); } } vlight(x, y - 26, 44, c, 0.5);
  },
  ray(s) {
    const pw = 1 + s.t / s.d, w = (4 + 4 * pw) * Math.min(1, s.t * 8, (s.d - s.t) * 6); ctx.save(); ctx.translate(P.x, P.y - 8); ctx.rotate(s.a); const L = Math.max(16, s.len);
    for (const [c, q, a] of [['#5a1ad0', 1.45, 0.5], ['#e04ae0', 1, 0.9], ['#ff9af4', 0.68, 1], ['#ffffff', 0.32, 1]]) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(14, 0); for (let i = 0; i <= 10; i++) ctx.lineTo(16 + (L - 16) * i / 10, -w * q * (0.85 + 0.18 * Math.sin(i * 2 - G.t * 40))); for (let i = 10; i >= 0; i--) ctx.lineTo(16 + (L - 16) * i / 10, w * q * (0.85 + 0.18 * Math.sin(i * 2.3 - G.t * 36))); ctx.fill(); }
    ctx.globalAlpha = 0.9; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const X = 14 + (L - 14) * i / 24, Y = Math.sin(i * 0.9 - G.t * 26) * w * 1.15; ctx[i ? 'lineTo' : 'moveTo'](X, Y); } ctx.stroke(); for (const [c, q] of [['#e04ae0', 1.5], ['#ffc8f8', 1], ['#fff', 0.55]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(L, 0, w * q, 0, 6.3); ctx.fill(); } ctx.restore();
    vlight(P.x + Math.cos(s.a) * L, P.y + Math.sin(s.a) * L, 40, '#ff8af0', 0.7);
  },
  orb(s) { const x = Math.round(s.x), y = Math.round(s.y - 10 + Math.sin(G.t * 3) * 3), pu = Math.max(0, 1 - (G.t - (s.p || -9)) * 5), r = (9 + pu * 3) * Math.min(1, s.t * 6, (s.d - s.t) * 5); shadow(s.x, s.y + 4, 8, 0.3); for (const [q, c] of [[1.15, '#141a42'], [1, '#5a5ae0'], [0.75, '#8a9aff'], [0.4, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * q, 0, 6.3); ctx.fill(); } ctx.save(); ctx.translate(x, y); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; for (const o of [0, 1.05, 2.1]) { ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.6, G.t * 2 + o, 0, 6.3); ctx.stroke(); } ctx.restore(); vlight(x, y, 46, '#8a9aff', 0.7); },
  echo(s) { const fr = Math.floor(G.t * 1.8) % 2; ctx.save(); ctx.globalAlpha = 0.62 * Math.min(1, (s.d - s.t) * 2); shadow(s.x, s.y + 1, 10, 0.25); drawImg(chibiImg(playerDesc(save), fr), s.x, s.y + 3 + Math.sin(G.t * 3), 1, s.face < 0, false, 1, 1, 0); const a = s.a === undefined ? (s.face < 0 ? 3.14 : 0) : s.a; drawWeapon(save.cls, s.x + s.face * 7, s.y - 11, a, Math.max(0, 0.18 - (G.t - (s.p || -9)))); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#6a90ff'; ctx.beginPath(); ctx.ellipse(s.x, s.y - 14, 12, 18, 0, 0, 6.3); ctx.fill(); ctx.restore(); },
  wall(s) { const c = Math.cos(s.a), n = Math.sin(s.a), N = 7, up = Math.min(1, s.t * 6, (s.d - s.t) * 4), pts = []; for (let i = 0; i < N; i++) { const u = (i / (N - 1) * 2 - 1) * s.L; pts.push([s.x + c * u, s.y + n * u, i]); } pts.sort((a, b) => a[1] - b[1]); LINE(s.sk.col, 2, [[s.x - c * s.L, s.y - n * s.L], [s.x + c * s.L, s.y + n * s.L]]); for (const [x, y, i] of pts) { const h = (24 + (i % 2) * 7) * up * (0.55 + 0.45 * Math.abs(c)), X = Math.round(x), Y = Math.round(y); POLY('#141a42', [[X - 7, Y + 2], [X - 6, Y - h], [X, Y - h - 6], [X + 6, Y - h], [X + 7, Y + 2]]); POLY('#4a4470', [[X - 5, Y], [X - 4, Y - h + 1], [X, Y - h - 3], [X + 4, Y - h + 1], [X + 5, Y]]); POLY('#6a64a0', [[X - 5, Y], [X - 4, Y - h + 1], [X, Y - h - 3], [X - 1, Y]]); if (up > 0.5) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(G.t * 6 + i); ctx.fillStyle = s.sk.col; const q = Y - h * 0.62; POLY(s.sk.col, [[X, q - 5], [X + 3, q], [X, q + 5], [X - 3, q]]); ctx.fillStyle = '#fff'; ctx.fillRect(X - 1, q - 1, 2, 2); ctx.globalAlpha = 1; } } vlight(s.x, s.y - 12, 60, s.sk.col, 0.5); },
  rift(s) { const k = Math.min(1, s.t * 4), r = s.rad * k; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.85); ctx.globalAlpha = 0.55; ctx.drawImage(vCircle('#b070ff', 5), -r, -r, r * 2, r * 2); ctx.globalAlpha = 0.9; for (let j = 0; j < 4; j++) { ctx.strokeStyle = ['#b070ff', '#6a3ad0', '#ff8af0', GOLD][j]; ctx.lineWidth = j === 3 ? 1.2 : 3; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, a = j * 1.571 - G.t * 5 + q * 3.4, R = r * (1 - q) * 0.95 + 8 * q; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } ctx.stroke(); } ctx.fillStyle = '#0a0420'; ctx.beginPath(); ctx.arc(0, 0, (13 + 2 * Math.sin(G.t * 12)) * k, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#ff8af0'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); vlight(s.x, s.y, 60, '#b070ff', 0.6); },
  ballista(s) { const x = Math.round(s.x), y = Math.round(s.y), up = Math.min(1, s.t * 6), ki = Math.max(0, 1 - (G.t - (s.p || -9)) * 5) * 4; shadow(x, y + 1, 11, 0.34); LINE('#141a42', 5, [[x - 9, y], [x, y - 11], [x + 9, y]]); LINE('#9a6a3a', 2.5, [[x - 9, y], [x, y - 11], [x + 9, y]]); LINE('#c89a5a', 2.5, [[x, y + 2], [x, y - 11]]); ctx.save(); ctx.translate(x, y - 13); ctx.rotate(s.a); ctx.scale(up, up); ctx.translate(-ki, 0); ctx.fillStyle = '#141a42'; ctx.fillRect(-12, -4, 25, 8); ctx.fillStyle = '#b8824a'; ctx.fillRect(-11, -3, 23, 6); ctx.fillStyle = '#e0b070'; ctx.fillRect(-11, -3, 23, 2); ctx.strokeStyle = '#141a42'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-3, 0, 14, -1.15, 1.15); ctx.stroke(); ctx.strokeStyle = '#8ae0d0'; ctx.lineWidth = 2.6; ctx.stroke(); const sx = 3 - (1 - Math.min(1, ki)) * 9; LINE('#fff', 1, [[2.7, -12.8], [sx, 0], [2.7, 12.8]]); if (ki < 0.5) POLY('#fff6c0', [[17, 0], [8, 3], [sx, 1], [sx, -1], [8, -3]]); ctx.fillStyle = GOLD; ctx.fillRect(-7, -1, 4, 2); ctx.restore(); ctx.fillStyle = '#141a42'; ctx.fillRect(x - 10, y + 5, 20, 3); ctx.fillStyle = '#e0b070'; ctx.fillRect(x - 9, y + 6, Math.round(18 * (1 - s.t / s.d)), 1); },
  undying(s) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 2; i < s.tr.length; i += 2) { ctx.globalAlpha = i / s.tr.length * 0.8; ctx.strokeStyle = i % 4 ? '#ffe86a' : '#7af0ff'; ctx.lineWidth = i / s.tr.length * 6; ctx.beginPath(); ctx.moveTo(s.tr[i - 2], s.tr[i - 1]); ctx.lineTo(s.tr[i], s.tr[i + 1]); ctx.stroke(); } ctx.restore(); ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); POLY('#141a42', [[15, 0], [2, 6], [-10, 5], [-6, 0], [-10, -5], [2, -6]]); POLY('#ffe86a', [[13, 0], [2, 4], [-7, 3], [-4, 0], [-7, -3], [2, -4]]); POLY('#fff', [[12, 0], [2, -3], [-4, 0]]); ctx.restore(); vlight(s.x, s.y, 34, '#ffe86a', 0.7); },
  dagger(s) { for (const d of s.l) if (!d.gone) { const st = s.t > 0.22 && s.t < 1.35; if (s.t > 1.35) { ctx.globalAlpha = 0.5; LINE(s.sk.col, 3, [[d.x, d.y], [d.x - Math.cos(d.r) * 18, d.y - Math.sin(d.r) * 18]]); ctx.globalAlpha = 1; } if (st) { shadow(d.x, d.y + 3, 4, 0.25); drawDagger(d.x, d.y - 3 + Math.sin(G.t * 9 + d.a * 5) * 0.8, 1.57, s.sk.col); } else drawDagger(d.x, d.y, d.r, s.sk.col); } },
};
function drawSums(layer) { for (const s of G.sums) { if (layer === 0) { if (s.ground) SDRAW[s.k](s); else if (s.k === 'banner') SDRAW.banner(s, true); } else if (layer === 2 && s.top) SDRAW[s.k](s); } }
function drawGuard() { // โล่แสงของ Aegis
  const g = G.guard; if (!g || G.t >= g.until) return; const k = Math.min(1, (g.until - G.t) * 5); ctx.save(); ctx.translate(P.x, P.y - 9); ctx.globalAlpha = 0.24 * k; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 6.3); ctx.fill(); ctx.globalAlpha = 0.95 * k; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 6.3); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = G.t * 3 + i * 1.571; ctx.save(); ctx.translate(Math.cos(a) * 25, Math.sin(a) * 21); POLY('#141a42', [[0, -10], [7, -7], [6, 4], [0, 10], [-6, 4], [-7, -7]]); POLY('#ffe9a0', [[0, -8], [5, -5.5], [4.5, 3], [0, 8], [-4.5, 3], [-5, -5.5]]); POLY('#fff', [[0, -8], [0, 8], [-4.5, 3], [-5, -5.5]]); ctx.restore(); } ctx.restore(); vlight(P.x, P.y - 8, 44, '#ffe9a0', 0.7);
}
Object.assign(VFX, {
  chain(f, k) { const q = Math.min(1, k * 3), X = f.x + (f.x2 - f.x) * q, Y = f.y + (f.y2 - f.y) * q, L = Math.hypot(X - P.x, Y - P.y + 6), n = Math.floor(L / 6), a = Math.atan2(Y - P.y + 6, X - P.x); ctx.save(); ctx.translate(P.x, P.y - 6); ctx.rotate(a); ctx.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; for (let i = 0; i < n; i++) { ctx.fillStyle = '#141a42'; ctx.fillRect(i * 6 - 1, i % 2 ? -2 : -3, 7, i % 2 ? 4 : 6); ctx.fillStyle = i % 2 ? '#8a98b8' : '#e8f0ff'; ctx.fillRect(i * 6, i % 2 ? -1 : -2, 5, i % 2 ? 2 : 4); } ctx.translate(L, 0); LINE('#141a42', 6, [[0, 0], [8, 0], [2, 9]]); LINE('#141a42', 6, [[8, 0], [2, -9]]); LINE(GOLD, 3, [[0, 0], [8, 0], [2, 9]]); LINE(GOLD, 3, [[8, 0], [2, -9]]); ctx.restore(); },
  book(f, k) { const q = Math.min(1, k * 2.5), a = (-1.5 + 1.7 * ease(q)) * f.dir; ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) * 3.3 : 1; ctx.translate(f.x, f.y - 10 - 14 * (1 - q)); ctx.rotate(a); ctx.fillStyle = '#141a42'; ctx.fillRect(-12, -15, 24, 30); ctx.fillStyle = '#7a3ac0'; ctx.fillRect(-10, -13, 20, 26); ctx.fillStyle = '#f4ecd0'; ctx.fillRect(7, -11, 3, 22); ctx.fillStyle = GOLD; for (const [x, y] of [[-10, -13], [4, -13], [-10, 10], [4, 10]]) ctx.fillRect(x, y, 3, 3); POLY(GOLD, [[-1, -7], [5, 0], [-1, 7], [-7, 0]]); POLY('#fff', [[-1, -3], [2, 0], [-1, 3], [-4, 0]]); ctx.restore(); vlight(f.x, f.y, 34, f.col, 1 - k); },
  wave(f, k) { const r = f.rad * ease(k); ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.88); ctx.globalAlpha = 1 - k * k; for (const [c, w, o] of [[f.c2, 8, -5], [f.col, 4, 0], ['#ffffff', 1.6, 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (1 - k * 0.6); ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i * 0.17453, R = Math.max(2, r + o + Math.sin(a * 9 + f.seed) * 2.2); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } ctx.stroke(); } ctx.restore(); vlight(f.x, f.y, f.rad, f.col, (1 - k) * 0.5); },
  smoke(f, k) { ctx.save(); for (let i = 0; i < 13; i++) { const a = i * 2.4 + f.seed, d = f.rad * (0.15 + 0.75 * ((i * 0.37) % 1)) * ease(Math.min(1, k * 3)), r = (13 + (i % 4) * 4) * (0.6 + k * 0.7); ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = ['#3a3658', '#6a6490', '#a8a0c8'][i % 3]; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y - 6 - k * 14 + Math.sin(a) * d * 0.7, r, 0, 6.3); ctx.fill(); } ctx.restore(); },
});
// ---------- ไอคอน ----------
const ICON2 = {
  WarRhythm({ cres, L }) { for (let i = 0; i < 4; i++) cres(['#ff7a2a', '#ffb84a', '#ffd070', '#fff'][i], 6, 34, 32 - i * 7, -1.4, -0.15, 0.78); L(GOLD, 2, [[28, 8], [34, 14]]); L(GOLD, 2, [[34, 6], [36, 8]]); },
  BladeToss({ dag }) { dag(12, 12, -0.5, '#ff8a7a'); dag(20, 21, -0.78, '#ffb0a0'); dag(28, 30, -1.05, '#ff8a7a'); },
  ChainHook({ L, g }) { for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#8a98b8' : '#e8f0ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(6 + i * 4.5, 34 - i * 4.5, 3.6, 2.2, -0.78, 0, 6.3); g.stroke(); } L('#0e1434', 7, [[23, 17], [32, 8], [34, 20]]); L('#0e1434', 7, [[32, 8], [20, 6]]); L(GOLD, 3.5, [[23, 17], [32, 8], [34, 20]]); L(GOLD, 3.5, [[32, 8], [20, 6]]); },
  ShieldArc({ g, cres }) { cres('#7ac8ff', 20, 20, 18, 0.2, 3.6, 0.7); cres('#fff', 20, 20, 17, 0.5, 3.3, 0.86); for (const [r, c] of [[11, '#0e1434'], [9.5, '#7ac8ff'], [6.5, '#2a4a9a'], [3.5, GOLD]]) { g.fillStyle = c; g.beginPath(); g.arc(25, 14, r, 0, 6.3); g.fill(); } },
  LeapStrike({ L, poly, crk }) { crk(); L('#ffa04a', 2.5, [[5, 26], [9, 12], [18, 6]]); poly('#0e1434', [[14, 4], [30, 6], [25, 26], [18, 20]]); poly('#ffa04a', [[17, 6], [28, 8], [24, 23], [20, 18]]); poly('#fff', [[19, 8], [23, 9], [23, 20], [21, 17]]); },
  WarBanner({ g, poly }) { g.fillStyle = '#0e1434'; g.fillRect(9, 4, 5, 33); g.fillStyle = '#c89a5a'; g.fillRect(10, 5, 3, 31); poly('#0e1434', [[13, 6], [36, 8], [30, 16], [35, 25], [13, 25]]); poly('#ff5a3a', [[14, 8], [33, 10], [28, 16], [32, 23], [14, 23]]); poly(GOLD, [[21, 11], [25, 16], [21, 21], [17, 16]]); },
  Aegis({ poly }) { poly('#0e1434', [[20, 3], [35, 8], [32, 26], [20, 38], [8, 26], [5, 8]]); poly('#ffe9a0', [[20, 6], [32, 10], [30, 25], [20, 35], [10, 25], [8, 10]]); poly('#fff', [[20, 6], [20, 35], [10, 25], [8, 10]]); poly(GOLD, [[20, 13], [26, 20], [20, 28], [14, 20]]); },
  TomeSmash({ g, poly }) { g.save(); g.translate(20, 20); g.rotate(-0.4); g.fillStyle = '#0e1434'; g.fillRect(-12, -15, 25, 30); g.fillStyle = '#8a4ad0'; g.fillRect(-10, -13, 20, 26); g.fillStyle = '#f4ecd0'; g.fillRect(8, -12, 3, 24); poly(GOLD, [[-1, -8], [6, 0], [-1, 8], [-8, 0]]); poly('#fff', [[-1, -3], [2, 0], [-1, 3], [-4, 0]]); g.restore(); },
  PulseRing({ g }) { for (const [r, w, c] of [[17, 3, '#7af0e0'], [12, 2.5, '#fff'], [7, 2, '#7af0e0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(20, 20, r, 0, 6.3); g.stroke(); } g.fillStyle = GOLD; g.beginPath(); g.arc(20, 20, 3.5, 0, 6.3); g.fill(); },
  ArcaneRay({ L, g }) { L('#7a3aff', 13, [[8, 32], [38, 2]]); L('#ff8af0', 8, [[8, 32], [38, 2]]); L('#fff', 3, [[8, 32], [38, 2]]); g.fillStyle = GOLD; g.beginPath(); g.arc(8, 32, 6, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(8, 32, 3, 0, 6.3); g.fill(); },
  RoamingOrb({ g, L }) { for (const [r, c] of [[12, '#0e1434'], [10.5, '#5a5ae0'], [7.5, '#8a9aff'], [4, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(20, 18, r, 0, 6.3); g.fill(); } g.strokeStyle = GOLD; g.lineWidth = 1.6; g.beginPath(); g.ellipse(20, 18, 17, 6, -0.4, 0, 6.3); g.stroke(); L('#c8d0ff', 2, [[24, 28], [21, 32], [27, 33], [24, 38]]); },
  TimeEcho({ g, L }) { for (const [x, c] of [[13, '#5a78d8'], [26, '#e0eaff']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 13, 6.5, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(x - 8, 34); g.quadraticCurveTo(x, 14, x + 8, 34); g.fill(); } g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.arc(20, 21, 16, -0.4, 4.2); g.stroke(); L(GOLD, 2, [[20, 21], [20, 13]]); L(GOLD, 2, [[20, 21], [26, 24]]); },
  RuneWall({ g, poly }) { for (const [x, h] of [[8, 24], [20, 30], [32, 24]]) { poly('#0e1434', [[x - 6, 36], [x - 5, 36 - h], [x, 30 - h], [x + 5, 36 - h], [x + 6, 36]]); poly('#6a64a0', [[x - 4, 35], [x - 3, 37 - h], [x, 34 - h], [x + 3, 37 - h], [x + 4, 35]]); poly('#ffcf6a', [[x, 38 - h], [x + 3, 44 - h], [x, 50 - h], [x - 3, 44 - h]]); g.fillStyle = '#fff'; g.fillRect(x - 1, 43 - h, 2, 2); } },
  VoidRift({ g }) { for (let j = 0; j < 4; j++) { g.strokeStyle = ['#b070ff', '#6a3ad0', '#ff8af0', GOLD][j]; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) { const q = i / 12, a = j * 1.571 + q * 3, r = 18 * (1 - q) + 6 * q; g[i ? 'lineTo' : 'moveTo'](20 + Math.cos(a) * r, 20 + Math.sin(a) * r); } g.stroke(); } g.fillStyle = '#0a0420'; g.beginPath(); g.arc(20, 20, 6, 0, 6.3); g.fill(); },
  SerpentStab({ dag, cres }) { cres('#8ae04a', 20, 24, 16, 0.3, 2.9, 0.6); dag(14, 16, -0.9, '#8ae04a'); dag(26, 22, -0.9, '#c8ff8a'); },
  SeekerArrow({ g, arrow }) { g.strokeStyle = '#7af0b0'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 8); g.bezierCurveTo(4, 34, 22, 36, 24, 20); g.stroke(); arrow(26, 14, -1.0, 0.8); },
  Ballista({ g, L, poly }) { L('#0e1434', 5, [[10, 37], [20, 25], [30, 37]]); L('#c89a5a', 3, [[10, 37], [20, 25], [30, 37]]); g.save(); g.translate(20, 20); g.rotate(-0.6); g.fillStyle = '#0e1434'; g.fillRect(-14, -4, 26, 8); g.fillStyle = '#e0b070'; g.fillRect(-13, -3, 24, 6); g.strokeStyle = '#8ae0d0'; g.lineWidth = 3; g.beginPath(); g.arc(-4, 0, 15, -1.1, 1.1); g.stroke(); poly('#fff', [[19, 0], [9, 4], [-6, 1], [-6, -1], [9, -4]]); g.restore(); },
  TumbleShot({ g, arrow, poly }) { g.strokeStyle = '#a0f0ff'; g.lineWidth = 4; g.beginPath(); g.arc(15, 24, 10, 0.6, 5.4); g.stroke(); poly('#a0f0ff', [[25, 14], [27, 23], [17, 20]]); arrow(27, 12, -0.6, 0.65); },
  SmokeVeil({ g, poly }) { for (const [x, y, r, c] of [[12, 26, 9, '#4a4668'], [28, 27, 9, '#6a6490'], [20, 20, 11, '#8a84b0'], [13, 16, 6, '#a8a0c8'], [28, 15, 6, '#a8a0c8']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } poly('#fff', [[11, 20], [17, 22], [13, 24]]); poly('#fff', [[29, 20], [23, 22], [27, 24]]); },
  UndyingArrow({ g, arrow }) { g.strokeStyle = '#ffe86a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 6.283, d = 1 + Math.sin(a) * Math.sin(a); g[i ? 'lineTo' : 'moveTo'](20 + Math.cos(a) * 16 / d, 24 + Math.sin(a) * Math.cos(a) * 18 / d); } g.stroke(); arrow(26, 14, -0.7, 0.7); },
  DaggerDance({ dag }) { for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52; dag(20 + Math.cos(a) * 12, 31 + Math.sin(a) * 17, a, i % 2 ? '#ffc8e4' : '#ff9ad0'); } },
};
