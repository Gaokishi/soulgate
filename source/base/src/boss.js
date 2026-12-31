'use strict';
// ===================== ท่าเฉพาะตัวบอสใหญ่ 4 ตัว: ทุกท่าเตือนก่อนเสมอ (tele) แล้วจึงทำดาเมจ =====================
// hazard: { k, e:บอส, t, tele, dur, mult:ตัวคูณดาเมจ, every:ช่วงห่างการโดนซ้ำ (0 = โดนครั้งเดียว) }
const inAng = (a, b, w) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) <= w;
function hazIn(h, x, y, t) { // จุด (x,y) อยู่ในพื้นที่อันตราย ณ เวลา t หรือไม่
  const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  if (h.k === 'circle' || h.k === 'storm') return d <= h.r + 4;
  if (h.k === 'line') { const u = dx * Math.cos(h.a) + dy * Math.sin(h.a), v = -dx * Math.sin(h.a) + dy * Math.cos(h.a); return u > 0 && u < h.len && Math.abs(v) < h.w + 4; }
  if (h.k === 'breath') return d < h.r && (t < h.tele ? inAng(a, h.a, h.arc) : inAng(a, h.a + h.dir * h.arc * (2 * Math.min(1, (t - h.tele) / h.dur) - 1), 0.26));
  if (h.k === 'beams') { const o = h.a + Math.max(0, t - h.tele) * h.sp; if (d < 14 || d > h.r) return false; for (let i = 0; i < h.n; i++) { const b = o + i * 6.283 / h.n; if (Math.cos(a - b) > 0 && Math.abs(Math.sin(a - b) * d) < 10) return true; } return false; }
  if (h.k === 'wave') { if (t < h.tele) return false; const R = (t - h.tele) * h.sp; if (Math.abs(d - R) > 10) return false; for (const q of h.gaps) if (inAng(a, q, 0.38)) return false; return true; }
  return false;
}
function addHaz(o) { G.haz.push(Object.assign({ t: 0, tele: 1, dur: 0.1, mult: 1, every: 0, last: -9, hit: false, go: false }, o)); }
function updateHaz(dt) {
  for (let i = G.haz.length - 1; i >= 0; i--) {
    const h = G.haz[i]; if (h.e.dead || G.finished) { G.haz.splice(i, 1); continue; }
    h.t += dt; if (h.t < h.tele) continue;
    if (!h.go) { h.go = true; hazStart(h); }
    if (h.t > h.tele + h.dur) { G.haz.splice(i, 1); continue; }
    if (G.dead || (h.every ? h.t - h.last < h.every : h.hit)) continue;
    if (hazIn(h, P.x, P.y, h.t) && (h.k === 'circle' || h.k === 'storm' || los(h.x, h.y, P.x, P.y))) { h.last = h.t; h.hit = true; if (P.dash > 0) { if (h.k === 'wave') continue; h.hit = false; continue; } hurtPlayer(h.e.dmg * h.mult, h.e.x, h.e); if (h.slow) slowPlayer(h.slow); }
  }
}
function slowPlayer(sec) { const d = G.debuffs.find(q => q.id === 'slow' && q.v === 35); if (d) d.until = G.t + sec; else G.debuffs.push({ id: 'slow', name: 'ถูกตรึง', desc: 'วิ่งช้าลง 35%', v: 35, icon: 'snow', col: '#8cdcff', until: G.t + sec }); }
function hazStart(h) { // เอฟเฟกต์ตอนเริ่มออกฤทธิ์
  if (h.k === 'line') { for (let u = 16; u < h.len; u += 24) { const x = h.x + Math.cos(h.a) * u, y = h.y + Math.sin(h.a) * u; after(u / 900, () => fxAdd('spikes', x, y, 0.8, { rad: 10, n: 4, col: '#7aa84a', h: 0.95 })); } fxAdd('cracks', h.x, h.y, 0.7, { rad: 34, n: 7, col: '#6ac04a' }); G.shake = Math.max(G.shake, 0.2); }
  else if (h.k === 'circle') { if (h.fx === 'seal') { fxAdd('lotus', h.x, h.y, 0.45, { rad: h.r }); fxAdd('spikes', h.x, h.y, 0.6, { rad: h.r * 0.8, n: 7, col: '#ffd24a', h: 0.8 }); } else { fxAdd('spikes', h.x, h.y, 0.7, { rad: h.r * 0.9, n: 8, col: '#6ac04a', fill: true, h: 0.9 }); fxAdd('splash', h.x, h.y, 0.4, { rad: h.r, col: '#a8e060' }); } G.shake = Math.max(G.shake, 0.1); }
  else if (h.k === 'storm') { fxAdd('storm', h.x, h.y, h.dur, { rad: h.r, col: '#a8e4ff' }); fxAdd('flake', h.x, h.y, 1.2, { rad: h.r, col: '#8cdcff' }); }
  else if (h.k === 'wave') { fxAdd('flake', h.x, h.y, 0.6, { rad: 40, col: '#8cdcff' }); shardBurst(h.x, h.y - 20, '#c8f4ff', 14, 150); G.shake = Math.max(G.shake, 0.2); }
}
// ---------- เลือกท่า ----------
const say = (e, s) => { addText(e.x, e.y - e.size * 1.5 - 10, s, '#ff9ab8', true); };
const toP = e => Math.atan2(P.y - e.y, P.x - e.x);
function volley(e, n, off, col, key, sp) { for (let i = 0; i < n; i++) { const a = off + i * 6.283 / n; G.eprojs.push({ x: e.x + Math.cos(a) * 18, y: e.y - 8 + Math.sin(a) * 18, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, dmg: e.dmg * 0.6, col, src: { key, dead: false, isShot: true } }); } fxAdd('puff', e.x, e.y - 10, 0.35, { rad: 26, col }); }
const minions = (key, n, e) => { const c = G.enemies.filter(q => !q.dead && !q.boss && q.summon).length; for (let i = 0; i < n && c + i < 5; i++) { const m = cellMid(cellAt(e.x, e.y)), q = spawnEnemy(key, clamp(e.x + rnd(-60, 60), m.x - 130, m.x + 130), clamp(e.y + rnd(-40, 40), m.y - 75, m.y + 75), {}); q.aggro = true; q.summon = true; fxAdd('dspawn', q.x, q.y, 0.8, { rad: 20, col: '#b060ff' }); } };
const BOSS_SKILLS = {
  Treant: [
    e => { say(e, 'รากพิโรธ'); const a = toP(e); for (const o of [-0.45, 0, 0.45]) addHaz({ k: 'line', e, x: e.x, y: e.y, a: a + o, len: 200, w: 11, tele: 1.05, dur: 0.15, mult: 1.3, slow: 1.6 }); return 1.4; },
    e => { say(e, 'ฝนเมล็ดพันธุ์'); for (let i = 0; i < 6; i++) { const r = i ? rnd(28, 85) : 0, b = rnd(0, 6.283); addHaz({ k: 'circle', e, x: P.x + Math.cos(b) * r, y: P.y + Math.sin(b) * r, r: 24, tele: 1 + i * 0.14, mult: 1.1 }); } minions('Shroom', 2, e); return 1.2; },
  ],
  CrystalDragon: [
    e => { say(e, 'ลมหายใจแสงเหนือ'); const a = toP(e); e.face = Math.cos(a) >= 0 ? 1 : -1; addHaz({ k: 'breath', e, x: e.x + e.face * 26, y: e.y - 6, a, arc: 0.8, dir: Math.random() < 0.5 ? 1 : -1, r: 185, tele: 1.1, dur: 1.3, mult: 0.75, every: 0.28 }); return 2.6; },
    e => { say(e, 'พายุเศษคริสตัล'); const o = rnd(0, 6.283); for (let w = 0; w < 3; w++) after(0.5 + w * 0.5, () => { if (!e.dead) volley(e, 12, o + w * 0.26, '#ff9ae8', 'CrystalBat', 88); }); return 1.9; },
  ],
  Pharaoh: [
    e => { say(e, 'รังสีสุริยะ'); addHaz({ k: 'beams', e, x: e.x, y: e.y - 4, a: toP(e) + 0.785, n: 4, sp: (Math.random() < 0.5 ? 1 : -1) * 0.62, r: 210, tele: 1.1, dur: 2.8, mult: 0.8, every: 0.4 }); return 4; },
    e => { say(e, 'คำสาปสุสาน'); for (let i = 0; i < 5; i++) after(i * 0.42, () => { if (!e.dead && !G.dead) addHaz({ k: 'circle', fx: 'seal', e, x: P.x + (i ? input.stick.x * 14 : 0), y: P.y + (i ? input.stick.y * 14 : 0), r: 27, tele: 0.85, mult: 1 }); }); minions('Mummy', 2, e); return 1.6; },
  ],
  IceQueen: [
    e => { say(e, 'พายุหิมะนิรันดร์'); addHaz({ k: 'storm', e, x: P.x, y: P.y, r: 82, tele: 1.25, dur: 3, mult: 0.34, every: 0.5, slow: 0.7 }); return 1.5; },
    e => { say(e, 'คลื่นน้ำแข็ง'); const g = toP(e) + rnd(-0.9, 0.9); addHaz({ k: 'wave', e, x: e.x, y: e.y, sp: 105, gaps: [g, g + 2.1, g + 4.2], tele: 0.95, dur: 2, mult: 1.3, slow: 1.2 }); after(1.6, () => { if (!e.dead) { const a = toP(e); for (let i = -2; i <= 2; i++) G.eprojs.push({ x: e.x, y: e.y - 10, vx: Math.cos(a + i * 0.22) * 115, vy: Math.sin(a + i * 0.22) * 115, t: 0, dmg: e.dmg * 0.6, col: '#a8e8ff', src: { key: 'FrostSpirit', isShot: true } }); } }); return 1.8; },
  ],
};
function bossThink(e) {
  const S = BOSS_SKILLS[e.key];
  if (S && sees(e) && G.t >= (e.nextSkill || 0)) {
    if (!e.nextSkill) { e.nextSkill = G.t + 2.5; return; }
    const rage = e.hp < e.max * 0.5; if (rage && !e.rage) { e.rage = true; say(e, 'คลุ้มคลั่ง!'); addRing(e.x, e.y, 70, '#ff4a6a', 0.6); G.shake = 0.3; }
    e.si = (e.si || 0) + 1; const c = S[e.si % S.length](e); e.castUntil = G.t + c; e.nextSkill = G.t + c + (rage ? 3.2 : 5); e.nextSlam = Math.max(e.nextSlam, G.t + c + 1.2); e.lunge = 0.26; return;
  }
  if (G.t >= e.nextSlam) bossSlam(e);
}
// ---------- วาด ----------
function drawHaz() {
  for (const h of G.haz) {
    const w = h.t < h.tele, k = Math.min(1, h.t / h.tele), q = (h.t - h.tele) / h.dur, bl = 0.16 + 0.1 * Math.sin(h.t * 16); ctx.save(); ctx.translate(h.x, h.y);
    if (h.k === 'line' && w) { ctx.rotate(h.a); ctx.globalAlpha = bl + 0.08; ctx.fillStyle = '#ff4632'; ctx.fillRect(0, -h.w, h.len, h.w * 2); ctx.globalAlpha = 0.4; ctx.fillRect(0, -h.w, h.len * k, h.w * 2); ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 1.5; ctx.strokeRect(0, -h.w, h.len, h.w * 2); }
    else if (h.k === 'circle' && w) { const S = h.r * 2.1; ctx.save(); ctx.rotate(h.t * 2); ctx.globalAlpha = 0.5 + 0.4 * k; ctx.drawImage(vCircle('#ff4632', h.fx === 'seal' ? 4 : 3), -S / 2, -S / 2, S, S); ctx.restore(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff4632'; ctx.beginPath(); ctx.arc(0, 0, h.r * k, 0, 6.3); ctx.fill(); }
    else if (h.k === 'storm') { if (w) { ctx.globalAlpha = bl + 0.06; ctx.fillStyle = '#ff4632'; ctx.beginPath(); ctx.arc(0, 0, h.r, 0, 6.3); ctx.fill(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(0, 0, h.r * k, 0, 6.3); ctx.fill(); } else { ctx.globalAlpha = 0.22; ctx.fillStyle = '#8cdcff'; ctx.beginPath(); ctx.arc(0, 0, h.r, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 0.95; ctx.strokeStyle = w ? '#ffb0a0' : '#e8faff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, h.r, 0, 6.3); ctx.stroke(); }
    else if (h.k === 'breath') {
      if (w) { ctx.fillStyle = '#ff4632'; for (const [r, al] of [[h.r, bl + 0.06], [h.r * k, 0.28]]) { ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, h.a - h.arc, h.a + h.arc); ctx.fill(); } ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, h.r, h.a - h.arc, h.a + h.arc); ctx.closePath(); ctx.stroke(); const s = h.a - h.dir * h.arc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s) * h.r, Math.sin(s) * h.r); ctx.stroke(); }
      else { const a = h.a + h.dir * h.arc * (2 * q - 1); ctx.rotate(a); for (let i = 0; i < (G.lite ? 14 : 26); i++) { const u = (i / 26 + h.t * 1.9 + (i % 3) * 0.1) % 1; ctx.globalAlpha = (1 - u) * 0.8 + 0.1; ctx.fillStyle = ['#e06aff', '#ffffff', '#6ab8ff', '#ff8af0', '#5ff0d0'][i % 5]; ctx.beginPath(); ctx.arc(u * h.r, Math.sin(i * 2.4 + h.t * 9) * u * h.r * 0.22, 4 + u * 12, 0, 6.3); ctx.fill(); } vlight(h.x + Math.cos(a) * h.r * 0.5, h.y + Math.sin(a) * h.r * 0.5, h.r * 0.7, '#d070ff', 1); }
    } else if (h.k === 'beams') {
      const o = h.a + Math.max(0, h.t - h.tele) * h.sp; for (let i = 0; i < h.n; i++) { ctx.save(); ctx.rotate(o + i * 6.283 / h.n); if (w) { ctx.globalAlpha = 0.25 + 0.4 * k; ctx.fillStyle = '#ff4632'; ctx.fillRect(14, -10, h.r - 14, 20); ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffd0a0'; ctx.fillRect(14, -1, (h.r - 14) * k, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(h.r * 0.45, Math.sign(h.sp) * 13 - 1, 14, 2); } else { const f = 1 + 0.15 * Math.sin(h.t * 30 + i); for (const [c, ww, al] of [['#c86a10', 11, 0.75], ['#ffc83a', 7.5, 0.95], ['#fffbe0', 3, 1]]) { ctx.globalAlpha = al * Math.min(1, (1 - q) * 6); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(10, -ww * 0.4); ctx.lineTo(24, -ww * f); ctx.lineTo(h.r, -ww * f); ctx.lineTo(h.r + 8, 0); ctx.lineTo(h.r, ww * f); ctx.lineTo(24, ww * f); ctx.lineTo(10, ww * 0.4); ctx.fill(); } } ctx.restore(); } if (!w) vlight(h.x, h.y, 90, '#ffc040', 1);
    } else if (h.k === 'wave') {
      if (w) { ctx.globalAlpha = 0.5 + 0.4 * k; const S = 90; ctx.save(); ctx.rotate(h.t * 3); ctx.drawImage(vCircle('#ff4632', 6), -S / 2, -S / 2, S, S); ctx.restore(); for (const g of h.gaps) { ctx.globalAlpha = 0.3; ctx.fillStyle = '#6aff9a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 200, g - 0.36, g + 0.36); ctx.fill(); } }
      else { const R = (h.t - h.tele) * h.sp, s = vSpike('#8cdcff'), n = Math.min(64, Math.max(14, Math.floor(R * 0.42))); ctx.globalAlpha = Math.min(1, (1 - q) * 4); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * 6.283; if (h.gaps.some(g => inAng(a, g, 0.36))) continue; const u = 20 + (i * 7 % 5) * 2; ctx.drawImage(s, Math.round(Math.cos(a) * R) - 6, Math.round(Math.sin(a) * R) - u + 4, 12, u); } }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
