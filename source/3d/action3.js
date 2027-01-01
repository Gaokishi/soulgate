'use strict';
// ===================== การฟันแบบใหม่ (ระยะเท่าความสูงตัวละคร คอมโบ 3 จังหวะ โดนตอนใบดาบผ่านจริง) และเมืองลานกว้าง =====================
Object.assign(SKILLS.Cleave, { range: 74, arc: 200, mult: 0.92, desc: 'ฟันกว้าง 200 องศา คอมโบ 3 จังหวะ จังหวะที่ 3 หมุนฟันรอบตัว แรง 1.5 เท่า' });
Object.assign(SKILLS.Thrust, { range: 104, arc: 34 }); Object.assign(SKILLS.ShieldBash, { range: 68, arc: 130 }); Object.assign(SKILLS.Rend, { range: 88, arc: 220, desc: 'ตะปบ 3 กรงเล็บกว้าง 220 องศา แรงมาก' });
Object.assign(SKILLS.Whirlwind, { radius: 86 }); Object.assign(SKILLS.Earthshatter, { radius: 124 }); Object.assign(SKILLS.GroundSlam, { radius: 58 });
Object.assign(SKILLS.WarRhythm, { range: 74, arc: 190, auto: 84 }); Object.assign(SKILLS.LeapStrike, { radius: 62 }); Object.assign(SKILLS.Aegis, { radius: 74, auto: 70 }); Object.assign(SKILLS.ShieldArc, { radius: 54, auto: 110 }); Object.assign(SKILLS.ChainHook, { blast: 48 });
Object.assign(SKILLS.TomeSmash, { range: 72, arc: 150, auto: 80 }); Object.assign(SKILLS.PulseRing, { radius: 64, auto: 80 }); Object.assign(SKILLS.FrostNova, { radius: 78 }); Object.assign(SKILLS.SerpentStab, { range: 76, arc: 100, auto: 84 });

// ท่า: [ความยาว, วินาทีที่โดน] ต้องตรงกับท่าใน soul3d.js
const SW3 = { a1: [0.44, 0.15], a2: [0.46, 0.14], a3: [0.66, 0.27], stab: [0.42, 0.15], bash: [0.5, 0.17], slam: [0.6, 0.23] };
function meleeHit(ang, R, half, mult, sk, big) {
  let n = 0; for (const e of G.enemies.slice()) {
    if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > R + e.r) continue;
    let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da; if (half < 3.1 && d > 18 && da > half + e.r / Math.max(20, d)) continue; if (!sees(e)) continue;
    if (n++ < 8) fxAdd('hit', e.x, e.y, 0.2, { h3: e.size * 0.6, rad: big ? 34 : 24, col: sk.col, a: Math.atan2(dy, dx) }); hitEnemy(e, mult, sk.slow); if (big && !e.boss) { e.kx *= 1.7; e.ky *= 1.7; } skDot(e, sk);
  }
  if (n && performance.now() - (G.ms3 || 0) > 140) { G.ms3 = performance.now(); G.freeze = Math.max(G.freeze, big ? 0.06 : 0.03); G.shake = Math.max(G.shake, big ? 0.12 : 0.045); }
  return n;
}
function swing3(id, sk, ang, mv, o) { // o = { fx(จังหวะภาพ), hit(จังหวะโดน), half, k, R }
  const [len, hit] = SW3[mv], cd = G.cdLen[id] || sk.cd || 0.5, rate = clamp(len / Math.max(0.12, cd * 0.95), 1, 3.2), T = hit / rate, R = (o.R || sk.range);
  P.mv3 = [mv, rate]; P.slowT = G.t + T + 0.05; const e = nearestEnemy(150), ed = e ? Math.hypot(e.x - P.x, e.y - P.y) - e.r : 99; if (ed > 26) P.lun = { a: G.t + Math.max(0, T - 0.1), b: G.t + T + 0.02, x: Math.cos(ang), y: Math.sin(ang), v: (o.big ? 130 : 80) };
  after(Math.max(0, T - 0.045), () => { if (alive() && o.fx) o.fx(rate); });
  after(T, () => { if (!alive()) return; const n = meleeHit(ang, R, o.half === undefined ? sk.arc * Math.PI / 360 : o.half, sk.mult * (o.k || 1), sk, o.big); if (o.hit) o.hit(n); });
}
function swingCone(id, sk, ang) {
  const c2 = wcol(), R = sk.range, x = () => P.x, y = () => P.y, S = (n, o) => fxAdd('slash', P.x, P.y, 0.27, Object.assign({ a: ang, range: R, mv: n, col: '#ffe27a', c2 }, o));
  if (id === 'Thrust') return swing3(id, sk, ang, 'stab', { fx: () => fxAdd('spear', x(), y(), 0.26, { a: ang, range: R, col: '#bfeaff', c2 }) });
  if (id === 'SerpentStab') { const s = G.sd = -(G.sd || 1); return swing3(id, sk, ang, 'stab', { fx: () => fxAdd('fang', x(), y(), 0.26, { a: ang, range: R, arc: sk.arc, dir: s, col: '#a8f04a', c2: '#2a9a5a' }) }); }
  if (id === 'ShieldBash') return swing3(id, sk, ang, 'bash', { big: true, fx: () => fxAdd('shield', x(), y(), 0.4, { a: ang, range: R, col: '#7ac8ff' }) });
  if (id === 'Rend') return swing3(id, sk, ang, 'a3', { big: true, half: sk.arc * Math.PI / 360, fx: () => fxAdd('claw', x(), y(), 0.42, { a: ang, range: R, arc: sk.arc, col: '#ff5a6a', c2: '#8a1440' }) });
  G.cmb = G.t - (G.cmbT || -9) < 1.1 ? ((G.cmb || 0) + 1) % 3 : 0; G.cmbT = G.t; const c = G.cmb;
  if (c === 2) return swing3(id, sk, ang, 'a3', { big: true, R: R * 1.16, half: 4, k: 1.5, fx: () => { S('a3', { range: R * 1.16, d: 0.36 }); addRing(P.x, P.y, R * 1.16, '#ffd86a', 0.5); } });
  return swing3(id, sk, ang, c ? 'a2' : 'a1', { fx: () => S(c ? 'a2' : 'a1') });
}
SK2.WarRhythm = (sk, id, ang) => {
  const n = G.run.rhy = (G.run.rhy || 0) + 1, q = n % 5, col = ['', '#ffe27a', '#ffc24a', '#ff9a3a', '#ff6a2a'][q], R = sk.range;
  if (!q) return swing3(id, sk, ang, 'a3', { big: true, R: R * 1.3, half: 4, k: 2, fx: () => { fxAdd('spin', P.x, P.y, 0.45, { rad: R * 1.3, col: '#ffb84a', c2: '#ff5a1e' }); fxAdd('quake', P.x, P.y, 0.9, { rad: R * 1.1, n: 9, col: '#ffb84a' }); G.shake = Math.max(G.shake, 0.16); addText(P.x, P.y - 34, 'FINALE!', '#ffd070', true); } });
  swing3(id, sk, ang, q % 2 ? 'a1' : 'a2', { fx: () => fxAdd('slash', P.x, P.y, 0.27, { a: ang, range: R, mv: q % 2 ? 'a1' : 'a2', col, c2: '#ff7a2a' }) });
};
SK2.TomeSmash = (sk, id, ang) => swing3(id, sk, ang, 'slam', { fx: () => fxAdd('book', P.x + Math.cos(ang) * sk.range * 0.6, P.y + Math.sin(ang) * sk.range * 0.6, 0.42, { a: ang, rad: sk.range * 0.55, col: sk.col }), hit: n => { if (n) for (const k in G.cd) if (k !== id) G.cd[k] -= 0.15; } });
function meleeMove(dt) { const l = P.lun; if (!l || G.dead) return; if (G.t > l.b) { P.lun = null; return; } if (G.t >= l.a) moveBody(P, l.x * l.v * dt, l.y * l.v * dt); }

// ---------- เลือกเอฟเฟกต์ตามสกิล (ชุดสามมิติ) ----------
window.vfxCone = () => { };
window.vfxSelf = (id, sk) => { const x = P.x, y = P.y, r = sk.radius; if (id === 'Whirlwind') fxAdd('spin', x, y, 0.62, { rad: r, col: '#ffe27a', c2: wcol(), follow: true }); else if (id === 'FrostNova') fxAdd('nova', x, y, 1.1, { rad: r, col: '#8cdcff' }); else { fxAdd('quake', x, y, 1.4, { rad: r, n: 13, col: '#ff8a3a', big: true }); G.shake = Math.max(G.shake, 0.35); } };
window.vfxWind = (id, sk, x, y) => { const col = VCOL[id] || sk.col, d = sk.delay, o = { rad: sk.radius, col }; if (id !== 'GroundSlam') fxAdd('mcircle', x, y, d, { rad: sk.radius, col, n: id === 'Blizzard' ? 6 : id === 'Fireburst' ? 4 : 3, sp: 2.4 }); if (id === 'Meteor') fxAdd('meteor', x, y, d, {}); else if (id === 'RainOfArrows') fxAdd('arrowrain', x, y, d + 0.9, { rad: sk.radius, col, fall: d }); else if (id === 'BearTrap') fxAdd('jaws', x, y, d, { rad: sk.radius, col, pre: true }); else if (id === 'Fireburst') fxAdd('meteor', x, y, d, { small: true }); else if (id === 'GroundSlam') fxAdd('tele', x, y, d, { rad: sk.radius, col }); };
window.vfxLand = (id, sk, x, y) => { const r = sk.radius, col = VCOL[id] || sk.col; if (id === 'Fireburst') fxAdd('lotus', x, y, 0.75, { rad: r }); else if (id === 'Meteor') { fxAdd('lotus', x, y, 1, { rad: r * 1.1, big: true }); fxAdd('quake', x, y, 1.6, { rad: r * 1.1, n: 12, col: '#ff5a1e', hot: true }); } else if (id === 'RainOfArrows') fxAdd('wave', x, y, 0.45, { rad: r, col: '#b8f08a', c2: '#4a9a3a' }); else if (id === 'Blizzard') { fxAdd('storm', x, y, 1.6, { rad: r, col: '#a8e4ff' }); fxAdd('nova', x, y, 1.5, { rad: r * 0.95, col: '#8cdcff' }); } else if (id === 'BearTrap') fxAdd('jaws', x, y, 0.9, { rad: r, col }); else fxAdd('quake', x, y, 1.1, { rad: r, n: 9, col: '#ffb050' }); };
window.vfxBuff = (id, sk) => fxAdd('buff', P.x, P.y, 1.15, { rad: 44, col: sk.col, c2: { BattleCry: '#ffb040', ArcaneHaste: '#6ab8ff', SwiftShot: '#5ff0d0' }[id] || '#ffffff', st: id });

// ---------- เมือง: ลานวงกลมโล่ง ประตูสามบานเรียงด้านบน ร้านค้าสองข้าง ----------
const TC3 = { x: 450, y: 450, R: 300 }, scr3 = (sx, sy) => ({ x: TC3.x + (sx + sy) * Math.SQRT1_2, y: TC3.y + (sy - sx) * Math.SQRT1_2 }); // sx ขวา, sy ลง ตามที่เห็นบนจอ
TOWN.w = TOWN.h = 900; Object.assign(TOWN_SPAWN, scr3(0, -14));
for (const [k, sx, sy] of [['Lantern', -165, -128], ['Gate', 0, -172], ['Tower', 165, -128], ['Shop', -250, 4], ['Upgrade', -205, 128], ['Reset', 250, 4], ['Stash', 205, 128]]) Object.assign(TOWN_NPCS[k], scr3(sx, sy));
Object.assign(ALT_SPOTS[0], scr3(-108, 74)); Object.assign(ALT_SPOTS[1], scr3(108, 74));
const PADS3 = ['Lantern', 'Gate', 'Tower'], CIRC3 = []; for (const k of ['Shop', 'Upgrade', 'Reset', 'Stash']) CIRC3.push({ x: TOWN_NPCS[k].x, y: TOWN_NPCS[k].y, r: 9 });
function townPush(o) { // ชนเป็นวงกลม ไถลตามขอบได้เสมอ ไม่มีมุมให้ติด
  for (const c of CIRC3) { const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy) || 0.01, m = c.r + o.r; if (d < m) { o.x = c.x + dx / d * m; o.y = c.y + dy / d * m; } }
  const dx = o.x - TC3.x, dy = o.y - TC3.y, d = Math.hypot(dx, dy), m = TC3.R - o.r; if (d > m) { o.x = TC3.x + dx / d * m; o.y = TC3.y + dy / d * m; }
}
let pad3; function townStep() { // เดินเข้าวงแสงหน้าประตู = เปิดเลย ไม่ต้องกดปุ่ม
  if (G.scene !== 'town' || !save.cls) { pad3 = undefined; return; } let k = null; for (const q of PADS3) { const n = TOWN_NPCS[q]; if (Math.hypot(n.x - P.x, n.y - P.y) < (pad3 === q ? 46 : 32)) k = q; }
  if (pad3 === undefined) { pad3 = k; return; } if (k && k !== pad3 && !uiOpen()) { pad3 = k; input.keys = {}; openPanel(TOWN_NPCS[k].panel); } else if (!k) pad3 = null;
}
function townMini(box, dot) { const C = (c, r) => { mmx.fillStyle = c; mmx.beginPath(); mmx.arc(TC3.x, TC3.y, r, 0, 6.3); mmx.fill(); }; C('#3f8a34', 330); C('#e6cfa0', 236); C('#f2e0b8', 120); for (const k of PADS3) { const n = TOWN_NPCS[k]; mmx.strokeStyle = '#e6cfa0'; mmx.lineWidth = 60; mmx.beginPath(); mmx.moveTo(TC3.x, TC3.y); mmx.lineTo(n.x, n.y); mmx.stroke(); } for (const a of townAlts()) dot(CLASSES[a.cls].col, a, 3); for (const n in TOWN_NPCS) dot({ Gate: '#8a6cff', Tower: '#20c8c0', Lantern: '#ff6a98' }[n] || '#e0902a', TOWN_NPCS[n], PADS3.includes(n) ? 6 : 4); }
