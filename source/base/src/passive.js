// ===================== หน้า Passive Tree ใหม่: แผนที่ลากด้วยนิ้ว จีบซูม แตะโหนดง่าย รายละเอียดอยู่ขวาตลอด =====================
const PT = { x: 500, y: 500, z: 0, tx: null, ty: null, tz: null, tab: 'node', ptr: new Map(), moved: 0, conf: null, flash: {} }; // x,y = จุดกลางจอบนแผนที่ 1000x1000
const BRANCH_TH = { Ferocity: 'คริและดาเมจ', Tempest: 'ความเร็วและสายฟ้า', Sorcery: 'เวทและคูลดาวน์', Fortune: 'เงินและวิญญาณ', Vitality: 'เลือดและฟื้นฟู', Bulwark: 'เกราะและสะท้อน' };
const BRANCH_G = { Ferocity: 'sword', Tempest: 'bolt', Sorcery: 'flame', Fortune: 'star', Vitality: 'heart', Bulwark: 'shield' };
const STAT_G = { Damage: 'sword', DamagePct: 'sword', Health: 'heart', HealthPct: 'heart', Armor: 'shield', CritChance: 'eye', CritDamage: 'burst', AttackSpeedPct: 'double', CooldownReduction: 'glass', MoveSpeed: 'boot', LifeOnKill: 'skull', Regen: 'drop', GoldFind: 'ring', XpGain: 'star', WeaponXpGain: 'sword', WeaponDrop: 'sword', SoulFind: 'flame' };
const FX_G = { execute: 'skull', bloodlust: 'drop', lucky: 'star', berserk: 'burst', static: 'bolt', windwalk: 'boot', phantom: 'eye', echo: 'double', frostbite: 'snow', burn: 'flame', overflow: 'glass', explode: 'burst', adrenaline: 'heart', vamp: 'drop', secondwind: 'heart', laststand: 'shield', thorns: 'burst', fortress: 'shield' };
const nodeGlyph = n => (n.fx && FX_G[Object.keys(n.fx)[0]]) || STAT_G[Object.keys(n.stats)[0]] || 'star';
const nodeR = n => (n.kind === 'k' ? 27 : n.kind === 'n' ? 22 : 16.5);
const glyphBits = {}; function drawGlyph(g, k, x, y, s, col) { const b = glyphBits[k] || (glyphBits[k] = GLYPH[k].replace(/ /g, '').match(/../g).map(h => parseInt(h, 16))), q = s / 8; g.fillStyle = col; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r] & (128 >> c)) g.fillRect(x - s / 2 + c * q, y - s / 2 + r * q, q + 0.25, q + 0.25); }
function passPath(id) { // เส้นทางสั้นสุดจากโหนดที่ลงแล้ว (หรือจุดกลาง) ไปถึง id
  if (!PBY_ID[id] || pActive(save, id)) return []; const prev = {}, q = ['origin', ...Object.keys(save.pass)]; for (const s of q) prev[s] = null;
  while (q.length) { const c = q.shift(); if (c === id) break; for (const x of PBY_ID[c].nb) if (!(x in prev)) { prev[x] = c; q.push(x); } }
  const p = []; for (let c = id; c && !pActive(save, c); c = prev[c]) p.unshift(c); return p;
}
const pathCost = n => { let t = 0; const c = passiveCount(); for (let i = 1; i <= n; i++) t += SoulCost(c + i); return t; };
function ptGo(x, y, z) { PT.tx = clamp(x, 60, 940); PT.ty = clamp(y, 60, 940); if (z) PT.tz = z; }
const ptMin = cv2 => Math.min(cv2.clientWidth, cv2.clientHeight) / 1000;
function ptInit(cv2) {
  if (!PT.z) { PT.z = cv2.clientHeight < 420 ? 0.92 : 1.05; } if (!PT.tz) PT.tz = PT.z;
  const pos = e => { const r = cv2.getBoundingClientRect(); return ROT ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; };
  const world = (a, b) => [PT.x + (a - cv2.clientWidth / 2) / PT.z, PT.y + (b - cv2.clientHeight / 2) / PT.z], P2 = PT.ptr; P2.clear(); let d0 = 0, z0 = 1;
  const zoomAt = (a, b, z) => { const [wx, wy] = world(a, b); PT.z = PT.tz = clamp(z, ptMin(cv2), 2.2); PT.x = clamp(wx - (a - cv2.clientWidth / 2) / PT.z, 0, 1000); PT.y = clamp(wy - (b - cv2.clientHeight / 2) / PT.z, 0, 1000); PT.tx = PT.ty = null; };
  cv2.addEventListener('pointerdown', e => { e.preventDefault(); try { cv2.setPointerCapture(e.pointerId); } catch (q) { /* ignore */ } if (!P2.size) { PT.moved = 0; PT.vx = PT.vy = 0; } P2.set(e.pointerId, pos(e)); PT.tx = PT.ty = null; PT.tz = PT.z; if (P2.size === 2) { const [a, b] = [...P2.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; z0 = PT.z; PT.moved = 99; } });
  cv2.addEventListener('pointermove', e => { const o = P2.get(e.pointerId); if (!o) return; const p = pos(e); if (P2.size === 1) { const dx = p[0] - o[0], dy = p[1] - o[1]; PT.moved += Math.abs(dx) + Math.abs(dy); if (PT.moved > 7) { PT.x = clamp(PT.x - dx / PT.z, 0, 1000); PT.y = clamp(PT.y - dy / PT.z, 0, 1000); PT.vx = dx; PT.vy = dy; } } P2.set(e.pointerId, p); if (P2.size === 2) { const [a, b] = [...P2.values()]; zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0); } });
  const up = e => {
    const o = P2.get(e.pointerId); P2.delete(e.pointerId); if (!o || e.type === 'pointercancel' || P2.size) return; if (PT.moved > 7) { if (Math.abs(PT.vx) + Math.abs(PT.vy) > 3 && PT.moved < 9000) ptGo(PT.x - PT.vx * 5 / PT.z, PT.y - PT.vy * 5 / PT.z); return; }
    const [wx, wy] = world(o[0], o[1]); let b = null, bd = Math.max(30, 34 / PT.z); for (const n of PNODES) { const d = Math.hypot(n.x - wx, n.y - wy) - nodeR(n) * 0.5; if (d < bd) { bd = d; b = n; } } // นิ้วแตะเฉียดก็ติด
    if (b) ACT.pnode(b.id); else if (UI.sel) { UI.sel = null; ptPanel(); }
  };
  cv2.addEventListener('pointerup', up); cv2.addEventListener('pointercancel', up);
  cv2.addEventListener('wheel', e => { e.preventDefault(); zoomAt(...pos(e), PT.z * Math.exp(-e.deltaY * 0.0014)); }, { passive: false });
  const loop = () => { if (!cv2.isConnected) return; ptDraw(cv2); requestAnimationFrame(loop); }; loop();
}
let ptStars = null;
function ptDraw(cv2) {
  const W = cv2.clientWidth, H = cv2.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (!W) return; if (cv2.width !== Math.round(W * dpr) || cv2.height !== Math.round(H * dpr)) { cv2.width = Math.round(W * dpr); cv2.height = Math.round(H * dpr); PT.key = ''; }
  if (PT.tx != null) { PT.x += (PT.tx - PT.x) * 0.2; PT.y += (PT.ty - PT.y) * 0.2; if (Math.abs(PT.tx - PT.x) + Math.abs(PT.ty - PT.y) < 0.4) PT.tx = PT.ty = null; } if (PT.tz && Math.abs(PT.tz - PT.z) > 0.002) PT.z += (PT.tz - PT.z) * 0.2;
  const t = performance.now() / 1000, B = UI.build != null ? new Set(BUILDS[UI.build].nodes) : null, path = UI.sel && !save.pass[UI.sel] ? passPath(UI.sel) : [], pset = new Set(path);
  const key = [PT.x.toFixed(1), PT.y.toFixed(1), PT.z.toFixed(3), UI.sel, UI.build, passiveCount(), Math.floor(t * 20)].join(); if (key === PT.key) return; PT.key = key;
  const g = cv2.getContext('2d'), z = PT.z; g.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); bg.addColorStop(0, '#22356e'); bg.addColorStop(1, '#0a1130'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (!ptStars) { const r = seeded(77); ptStars = Array.from({ length: 130 }, () => [r() * 1200 - 100, r() * 1200 - 100, r() * 1.4 + 0.4, r() * 6]); }
  g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-PT.x, -PT.y);
  for (const b of BRANCHES) { const gr = g.createRadialGradient(PC, PC, 40, PC, PC, 520); gr.addColorStop(0, b.col + '00'); gr.addColorStop(0.55, b.col + '1c'); gr.addColorStop(1, b.col + '00'); g.fillStyle = gr; g.beginPath(); g.moveTo(PC, PC); g.arc(PC, PC, 520, b.angle - 0.5236, b.angle + 0.5236); g.fill(); }
  for (const [x, y, s, p] of ptStars) { g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.5 + p); g.fillStyle = '#cfe0ff'; g.fillRect(x, y, s, s); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(130,160,240,.14)'; g.lineWidth = 1; for (const r of [126, 246, 366, 440]) { g.beginPath(); g.arc(PC, PC, r, 0, 6.3); g.stroke(); }
  g.lineCap = 'round';
  for (const [a, b] of PEDGES) { const aa = pActive(save, a.id), bb = pActive(save, b.id), on = aa && bb, av = aa || bb, c = (b.root ? a : b).col, pa = (pset.has(a.id) || aa) && (pset.has(b.id) || bb) && (pset.has(a.id) || pset.has(b.id)), bl = B && (B.has(a.id) || a.root) && (B.has(b.id) || b.root);
    const ln = (w, cl) => { g.strokeStyle = cl; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
    if (on) { ln(11, c + '40'); ln(5, c); ln(1.6, '#ffffffcc'); } else { ln(6, '#0a1030'); ln(3, av ? '#6d8fdc' : '#324684'); if (bl) ln(4, '#ffe07099'); }
    if (pa) { g.setLineDash([7, 7]); g.lineDashOffset = -t * 26; ln(4, '#ffffff'); g.setLineDash([]); } }
  // แกนกลาง
  { const p = 1 + Math.sin(t * 2) * 0.03, c = g.createRadialGradient(PC - 8, PC - 10, 2, PC, PC, 36); c.addColorStop(0, '#ffffff'); c.addColorStop(0.45, '#d8c0ff'); c.addColorStop(1, '#6a3ac0'); g.fillStyle = 'rgba(190,150,255,.2)'; g.beginPath(); g.arc(PC, PC, 48 * p, 0, 6.3); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(PC, PC, 33, 0, 6.3); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke(); drawGlyph(g, 'flame', PC, PC, 28, '#fff8d8'); }
  const shape = (n, r) => { g.beginPath(); if (n.kind === 's') g.arc(n.x, n.y, r, 0, 6.3); else { const m = n.kind === 'n' ? 4 : 8, o = n.kind === 'n' ? 0 : Math.PI / 8; for (let i = 0; i < m; i++) g[i ? 'lineTo' : 'moveTo'](n.x + Math.cos(o + i * 6.2832 / m) * r * (m === 4 ? 1.12 : 1), n.y + Math.sin(o + i * 6.2832 / m) * r * (m === 4 ? 1.12 : 1)); g.closePath(); } };
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  for (const n of PNODES) {
    const own = !!save.pass[n.id], can = pCanAlloc(save, n.id), sel = UI.sel === n.id, r = nodeR(n), dim = !own && !can && !pset.has(n.id) && !(B && B.has(n.id));
    if (own) { shape(n, r + 6); g.fillStyle = n.col + '38'; g.fill(); } else if (can) { shape(n, r + 4 + 2.5 * (0.5 + 0.5 * Math.sin(t * 4))); g.strokeStyle = n.col + 'aa'; g.lineWidth = 2; g.stroke(); }
    shape(n, r + 2.4); g.fillStyle = '#0a0f2c'; g.fill(); shape(n, r); g.fillStyle = own ? n.col : can ? shade(n.col, -0.55) : dim ? '#18224c' : '#26356e'; g.fill();
    g.save(); shape(n, r); g.clip(); g.fillStyle = own ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.09)'; g.beginPath(); g.ellipse(n.x, n.y - r * 0.75, r * 1.3, r * 0.8, 0, 0, 6.3); g.fill(); g.restore();
    shape(n, r); g.lineWidth = sel ? 4 : n.kind === 's' ? 2.4 : 3; g.strokeStyle = sel ? '#ffffff' : own ? '#fff3c0' : pset.has(n.id) ? '#ffffff' : B && B.has(n.id) ? '#ffe070' : can ? n.col : n.kind === 's' ? '#46599c' : '#8a7a4a'; g.stroke();
    const gs = n.kind === 'k' ? 26 : n.kind === 'n' ? 19 : 13, gc = own ? '#1a1230' : can ? '#ffffff' : dim ? shade(n.col, -0.25) : shade(n.col, 0.2); drawGlyph(g, nodeGlyph(n), n.x, n.y - (n.kind === 's' ? 2.5 : 0), gs, gc);
    if (n.kind === 's') { const k = Object.keys(n.stats)[0], v = n.stats[k]; g.font = '800 8.5px "Noto Sans Thai",sans-serif'; g.fillStyle = '#0a0f2c'; const s = (v > 0 ? '+' : '') + v; if (own) g.fillText(s, n.x, n.y + 12); else { g.fillStyle = can ? '#fff' : '#a8b8e8'; g.fillText(s, n.x, n.y + 12); } }
    const fl = PT.flash[n.id]; if (fl) { const q = (t - fl) / 0.7; if (q > 1) delete PT.flash[n.id]; else { g.globalAlpha = 1 - q; g.strokeStyle = '#fff'; g.lineWidth = 5 * (1 - q); g.beginPath(); g.arc(n.x, n.y, r + 46 * q, 0, 6.3); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.fillStyle = i % 2 ? GOLD : n.col; g.fillRect(n.x + Math.cos(a) * (r + 40 * q) - 2, n.y + Math.sin(a) * (r + 40 * q) - 2, 4, 4); } g.globalAlpha = 1; } }
  }
  for (const n of PNODES) { const own = !!save.pass[n.id], can = pCanAlloc(save, n.id), sel = UI.sel === n.id, r = nodeR(n); if (n.kind !== 's' && (z > 0.6 || sel)) { g.font = `800 ${n.kind === 'k' ? 13 : 11}px "Noto Sans Thai",sans-serif`; g.strokeStyle = '#080c24'; g.lineWidth = 3.4; g.strokeText(n.name, n.x, n.y + r + 15); g.fillStyle = own ? '#fff3c0' : can ? '#ffffff' : '#93a6dc'; g.fillText(n.name, n.x, n.y + r + 15); } } // ชื่ออยู่บนสุด ไม่โดนโหนดบัง
}
// ---------- แผงขวา ----------
function ptSide() {
  const free = specialFree(), tabs = [['node', 'โหนด'], ['build', 'บิลด์'], ['sum', 'สรุป']].map(([k, l]) => `<button class="${PT.tab === k ? 'on' : ''}" data-act="ptTab" data-k="${k}">${l}</button>`).join(''); let body = '', foot = '';
  if (PT.tab === 'build') {
    const B = UI.build != null ? BUILDS[UI.build] : null;
    body = `<p class="ptn">แตะเพื่อโชว์เส้นทางสีทองบนแผนที่</p>` + BUILDS.map((b, i) => { const have = b.nodes.filter(id => save.pass[id]).length; return `<button class="ptb${UI.build === i ? ' on' : ''}" data-act="build" data-k="${UI.build === i ? -1 : i}"><b>${esc(b.name)}</b><span>${have}/${b.nodes.length}</span><small>${esc(b.desc)}</small><i><i style="width:${have / b.nodes.length * 100}%"></i></i></button>`; }).join('');
    if (B) { const nx = B.nodes.find(id => pCanAlloc(save, id)), c = SoulCost(passiveCount() + 1); foot = !nx ? '<div class="ptdone">ลงครบบิลด์นี้แล้ว</div>' : !inTown() ? '<div class="ptw">ลงโหนดได้เฉพาะในเมือง</div>' : `<button class="btn gold ptgo" data-act="buildNext" ${free < 1 || save.souls < c ? 'disabled' : ''}>ลงโหนดถัดไป<small>${esc(PBY_ID[nx].name)} · ★1 ◆${fmt(c)}</small></button>`; }
  } else if (PT.tab === 'sum') {
    body = `<p class="ptn">ลงแล้ว ${passiveCount()} จาก ${PNODES.length} โหนด · รีเซ็ตได้ที่ NPC Reset ในเมือง</p>${passiveSummary()}`;
  } else {
    const n = UI.sel && UI.sel !== 'origin' ? PBY_ID[UI.sel] : null;
    if (n) {
      const own = !!save.pass[n.id], path = own ? [] : passPath(n.id), c = pathCost(path.length), need = path.length;
      body = `<div class="ptnode" style="--nc:${n.col}"><h3>${esc(n.name)}</h3><span class="ptk">${n.kind === 'k' ? 'Keystone · แรงแต่มีข้อเสีย' : n.kind === 'n' ? 'Notable · เอฟเฟกต์พิเศษ' : 'โหนดทั่วไป'}</span>${pDesc(n).map(t => `<p class="${t.startsWith('★') ? 'fx' : /^-/.test(t) ? 'bad' : ''}">${esc(t)}</p>`).join('')}</div>`;
      if (own) foot = '<div class="ptdone">✓ ลงโหนดนี้แล้ว</div>';
      else {
        if (need > 1) body += `<div class="ptpath"><b>ต้องผ่านทั้งหมด ${need} โหนด</b>${path.map((id, i) => `<button data-act="pnode" data-k="${id}">${i + 1}. ${esc(PBY_ID[id].name)}</button>`).join('')}</div>`;
        const lackS = free < need, lackG = save.souls < c, one = need > 1 && !(free < 1 || save.souls < SoulCost(passiveCount() + 1));
        foot = !inTown() ? '<div class="ptw">ลงโหนดได้เฉพาะในเมือง</div>' : (lackS || lackG ? `<div class="ptw">${lackS ? `วิญญาณพิเศษไม่พอ (มี ${free}/${need}) ชนะบอสด่านใหม่เพื่อเพิ่ม` : `วิญญาณไม่พอ (ต้องใช้ ◆${fmt(c)})`}</div>` : '') + `<button class="btn gold ptgo" data-act="ptAlloc" ${lackS || lackG ? 'disabled' : ''}>${PT.conf === n.id ? 'แตะอีกครั้งเพื่อยืนยัน' : need > 1 ? `ลงทั้งเส้นทาง ${need} โหนด` : 'ลงโหนดนี้'}<small>★${need} ◆${fmt(c)}</small></button>` + (one && (lackS || lackG) ? `<button class="btn ptgo2" data-act="alloc" data-k="${path[0]}">ลงแค่โหนดแรก: ${esc(PBY_ID[path[0]].name)}</button>` : '');
      }
    } else {
      const av = PNODES.filter(q => pCanAlloc(save, q.id)).sort((a, b) => 'kns'.indexOf(a.kind) - 'kns'.indexOf(b.kind));
      body = `<p class="ptn">แตะโหนดบนแผนที่เพื่อดูรายละเอียด โหนดที่กระพริบคือลงได้ตอนนี้</p><div class="ptpath"><b>ลงได้ตอนนี้ ${av.length} โหนด</b>${av.map(q => `<button data-act="pnode" data-k="${q.id}" style="--nc:${q.col}"><u></u>${esc(q.name)}<small>${esc(pDesc(q)[0].replace('★ ', ''))}</small></button>`).join('')}</div>`;
    }
  }
  return `<div class="pttabs">${tabs}</div><div class="ptbody">${body}</div>${foot ? `<div class="ptfoot">${foot}</div>` : ''}`;
}
const ptMoney = () => `<b class="s">★ ${specialFree()}</b><i>วิญญาณพิเศษ</i><b class="g">◆ ${fmt(save.souls)}</b><i>วิญญาณ</i>`;
function ptPanel() { const s = el('ptside'); if (!s) return; const b = s.querySelector('.ptbody'), top = b && PT.last === PT.tab + (UI.sel || '') ? b.scrollTop : 0; s.innerHTML = ptSide(); PT.last = PT.tab + (UI.sel || ''); s.querySelector('.ptbody').scrollTop = top; el('ptmoney').innerHTML = ptMoney(); PT.key = ''; }
RENDER.passives = () => `<div class="ptwrap"><div class="ptmap"><canvas id="ptcv" aria-label="แผนที่ Passive"></canvas><div class="ptmoney" id="ptmoney">${ptMoney()}</div><div class="ptzoom"><button data-act="zoom" data-k="1" aria-label="ซูมเข้า">+</button><button data-act="zoom" data-k="-1" aria-label="ซูมออก">−</button><button data-act="ptHome" aria-label="กลับกลาง">⌖</button></div><div class="ptbr">${BRANCHES.map(b => `<button data-act="ptBranch" data-k="${b.id}" style="--nc:${b.col}"><img alt="" src="${glyphIcon(BRANCH_G[b.id], b.col)}"><span>${b.id}<small>${BRANCH_TH[b.id]}</small></span></button>`).join('')}</div></div><div class="ptside"><button class="btn red ptx" data-act="close" aria-label="ปิด">✕</button><div id="ptside" class="ptin">${ptSide()}</div></div></div>`;
Object.assign(ACT, {
  pnode(k) { const n = PBY_ID[k]; if (!n) return; UI.sel = k; PT.conf = null; PT.tab = 'node'; const c = el('ptcv'); if (c) { const X = (n.x - PT.x) * PT.z, Y = (n.y - PT.y) * PT.z; if (Math.abs(X) > c.clientWidth * 0.36 || Y < -c.clientHeight * 0.26 || Y > c.clientHeight * 0.2) ptGo(n.x, n.y + 20 / PT.z); } ptPanel(); },
  ptTab(k) { PT.tab = k; PT.conf = null; ptPanel(); },
  zoom(d) { const c = el('ptcv'); PT.tz = clamp((PT.tz || PT.z) * (+d > 0 ? 1.35 : 1 / 1.35), c ? ptMin(c) : 0.35, 2.2); },
  ptHome() { ptGo(PC, PC, 0.92); },
  ptBranch(k) { const b = BRANCHES.find(x => x.id === k); ptGo(PC + Math.cos(b.angle) * 270, PC + Math.sin(b.angle) * 270, Math.max(PT.z, 0.8)); },
  build(i) { UI.build = +i < 0 ? null : +i; PT.tab = 'build'; if (UI.build != null) { const l = BUILDS[UI.build].nodes.map(id => PBY_ID[id]), a = f => l.reduce((t, n) => t + f(n), 0) / l.length, c = el('ptcv'), xs = l.map(n => n.x), ys = l.map(n => n.y); if (c) ptGo((Math.min(...xs) + Math.max(...xs)) / 2 * 0.6 + a(n => n.x) * 0.4, (Math.min(...ys) + Math.max(...ys)) / 2 * 0.6 + a(n => n.y) * 0.4, clamp(Math.min(c.clientWidth / (Math.max(...xs) - Math.min(...xs) + 130), c.clientHeight / (Math.max(...ys) - Math.min(...ys) + 170)), ptMin(c), 1)); } ptPanel(); },
  buildNext() { const B = BUILDS[UI.build]; if (!B) return; const nx = B.nodes.find(id => pCanAlloc(save, id)); if (nx) { ACT.alloc(nx); const n = PBY_ID[nx]; ptGo(n.x, n.y); } },
  alloc(k) {
    if (!needTown()) return false; const n = PBY_ID[k], cost = SoulCost(passiveCount() + 1); if (!n || n.root || save.pass[k]) return false;
    if (!pCanAlloc(save, k)) { toast('ต้องลงโหนดที่เชื่อมอยู่ก่อน', '#ff7a6a'); return false; }
    if (specialFree() <= 0) { toast('วิญญาณพิเศษไม่พอ (ได้จากการฆ่าบอสครั้งแรกของแต่ละด่าน)', '#ff7a6a'); return false; }
    if (save.souls < cost) { toast('วิญญาณไม่พอ ต้องใช้ ' + fmt(cost), '#ff7a6a'); return false; }
    save.souls -= cost; save.spent += cost; save.pass[k] = true; PT.flash[k] = performance.now() / 1000; recompute(); writeSave(); hudTick(true); ptPanel(); return true;
  },
  ptAlloc() { const id = UI.sel, p = passPath(id); if (!p.length) return; if (p.length > 1 && PT.conf !== id) { PT.conf = id; ptPanel(); return; } PT.conf = null; for (const k of p) if (!ACT.alloc(k)) break; },
});
