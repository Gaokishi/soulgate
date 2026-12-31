'use strict';
// ===================== UI แบบหน้าต่างเขียวเข้ม (อ้างอิงเลย์เอาต์ Lumivara): สถานะ, เมนูแท็บ, แชท, มินิแมพ, อุปกรณ์ =====================
const UI = { panel: null, sel: null, create: null, pz: 0.85, build: null, dragged: false };
const el = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inTown = () => G.scene === 'town';
function needTown() { if (!inTown()) { toast('ทำได้เฉพาะในเมือง', '#ff7a6a'); return false; } return true; }
function uiOpen() { return UI.panel !== null; }
const RC = { Common: '#6a6a6a', Magic: '#2a62d8', Rare: '#b8860a', Legendary: '#d85a10' };
const rarCol = r => RC[r] || '#6a6a6a';

// ---------- ล็อกข้อความระบบ ----------
const LOG = [{ k: '[System]', t: 'ยินดีต้อนรับสู่ Soulgate — โหมดเล่นคนเดียว', c: '#fff2c0' }];
function drawLog() { const b = el('clog'); if (b) b.innerHTML = LOG.slice(-6).map(l => `<div style="color:${l.c || '#f6f1da'}"><b>${l.k}</b>${esc(l.t)}</div>`).join(''); }
function logTo(k, txt, col) { LOG.push({ k, t: txt, c: col }); if (LOG.length > 40) LOG.shift(); drawLog(); }
function logExp(txt) { logTo('[EXP]', txt, '#b8f0c0'); }
function toast(msg, col) {
  logTo('[System]', msg, col);
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; if (col) d.style.color = col;
  const box = el('toasts'); box.appendChild(d); while (box.children.length > (isTouch ? 2 : 3)) box.firstChild.remove();
  setTimeout(() => d.remove(), 2600);
}

// ---------- ตัวช่วยสร้าง HTML ----------
const LBL = { Helmet: 'Helmet', Chest: 'Armor', Gloves: 'Gloves', Boots: 'Boots', Ring1: 'Ring', Ring2: 'Ring', Amulet: 'Amulet', Weapon: 'Weapon' };
function itemCell(it, attrs, on, extra) {
  return `<button class="cell${on ? ' on' : ''}" style="--rc:${rarityOf(it.rar).col}" ${attrs} title="${esc(it.name)}"><img alt="${esc(it.name)}" src="${itemIcon(it)}">${it.fx ? `<i class="lgd" style="background:${fxKind(Object.keys(it.fx)[0])[1]}"></i>` : ''}${it.up ? `<span class="up2">+${it.up}</span>` : ''}${extra || ''}</button>`;
}
const emptyCell = label => `<div class="cell ph"><span>${label || ''}</span></div>`;
function slotOf(it) { return it.kind !== 'Ring' ? it.kind : (!save.eq.Ring1 ? 'Ring1' : (!save.eq.Ring2 ? 'Ring2' : 'Ring1')); }
function itemDetail(it, extra, cmp) {
  const st = itemStats(it), lines = STAT_ORDER.filter(k => st[k]).map(k => fmtStat(k, st[k]));
  let diff = '';
  if (cmp && cmp !== it) {
    const cs = itemStats(cmp), out = [];
    for (const k of STAT_ORDER) { const d = (st[k] || 0) - (cs[k] || 0); if (Math.abs(d) > 0.001) out.push(`<span class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${fmtStat(k, Math.abs(d)).replace(/^\+/, '')}</span>`); }
    diff = `\n<span style="color:var(--dim)">เทียบกับ ${esc(cmp.name)} ที่สวมอยู่</span>\n${out.join('\n') || '<span style="color:var(--dim)">เท่ากัน</span>'}${cmp.fx ? `\n<span class="dn">▼ เสียพลัง ★ ${esc(itemFxText(cmp))}</span>` : ''}`;
  }
  return `<div class="detail"><div class="nm" style="color:${rarCol(it.rar)}">${esc(it.name)}${it.up ? ' +' + it.up : ''}</div><span style="color:var(--dim)">${it.rar} · ${it.kind} · Lv ${it.lvl} · ${MATERIAL_NAMES[matIndex(it.lvl)]}</span>\n${it.fx ? `<span class="fxl">★ ${esc(itemFxText(it))}</span>\n` : ''}${lines.join('\n')}${diff}${extra || ''}</div>`;
}
const ORN_C = c => `<svg class="orn c ${c}" viewBox="0 0 46 46" aria-hidden="true"><path d="M3 44V14Q3 3 14 3H44V9H20Q9 9 9 20V44Z" fill="#e9c85c" stroke="#5a3a08" stroke-width="2"/><path d="M6 40V16Q6 6 16 6H40" fill="none" stroke="#fff2b8" stroke-width="1.5"/><path d="M13 13Q28 12 30 22Q24 18 20 20Q18 24 22 30Q12 28 13 13Z" fill="#f4d77a" stroke="#5a3a08" stroke-width="1.5"/><path d="M12 5L19 12L12 19L5 12Z" fill="#3a7af0" stroke="#5a3a08" stroke-width="2"/><path d="M12 8L15 12L12 12Z" fill="#cfe4ff"/></svg>`;
const ORN_F = c => `<svg class="orn flag ${c}" viewBox="0 0 40 54" aria-hidden="true"><path d="M5 3H35V44L20 52L5 44Z" fill="#2450b8" stroke="#e9c85c" stroke-width="3"/><path d="M5 3H35V44L20 52L5 44Z" fill="none" stroke="#0a1233" stroke-width="1"/><path d="M20 11V39M12 19L20 25L28 19M13 30L20 36L27 30" fill="none" stroke="#e6efff" stroke-width="2.5"/><path d="M20 8L24 13L20 18L16 13Z" fill="#fff"/><rect x="1" y="0" width="38" height="5" rx="2" fill="#f4d77a" stroke="#5a3a08"/></svg>`;
const win = (title, body, extra, cls) => `<div class="win ${cls || ''}" role="dialog" aria-label="${esc(title)}">${ORN_C('c1')}${ORN_C('c2')}${ORN_C('c3')}${ORN_C('c4')}${ORN_F('f1')}${ORN_F('f2')}<header><h2>${esc(title)}</h2>${extra === 'noclose' ? '' : '<button class="btn red" style="z-index:3" data-act="close" aria-label="close">✕</button>'}</header><div class="body">${body}</div><div class="wfoot">✦ SOULGATE ✦</div></div>`;
const bagById = id => save.bag.find(i => i.id === id);
const selIs = (w, k) => UI.sel && UI.sel.w === w && UI.sel.k === k;
function selItem() { if (!UI.sel) return null; if (UI.sel.w === 'eq') return save.eq[UI.sel.k]; if (UI.sel.w === 'shop') return save.shop.find(i => i.id === UI.sel.k); if (UI.sel.w === 'stash') return save.stash.find(i => i.id === UI.sel.k); return bagById(UI.sel.k); }
const bagGrid = (act, cap, cls) => { let h = ''; for (let i = 0; i < cap; i++) { const it = save.bag[i]; h += it ? itemCell(it, `data-act="${act}" data-k="${it.id}"`, selIs('bag', it.id)) : emptyCell(); } return `<div class="igrid ${cls || ''}">${h}</div>`; };

// ---------- เปิด/ปิดหน้าต่าง ----------
function openPanel(name) {
  if (!save.cls && name !== 'class' && name !== 'saveio') return;
  UI.openAt = performance.now();
  UI.panel = name; UI.sel = null; PT.tab = 'node'; PT.conf = null; delete el('panel').dataset.p;
  if (name === 'class') UI.create = UI.create || { cls: 'Vanguard', name: '', look: { hair: 0, hc: 0, skin: 0 } };
  if (name === 'shop') ensureShop();
  el('panel').hidden = false; renderPanel();
}
function closePanel() { if (!save.cls && UI.panel === 'saveio') return openPanel('class'); UI.panel = null; el('panel').hidden = true; el('panel').innerHTML = ''; input.mouseDown = false; }
function togglePanel(n) { if (UI.panel === n) closePanel(); else openPanel(n); }
function uiRefresh() { if (UI.panel) renderPanel(); }
function closeDungeonUi() { el('dinfo').style.display = 'none'; el('leave').style.display = 'none'; }
function ensureShop() { const br = Math.ceil(save.lvl / 5); if (!save.shop || save.shopBr !== br) genShop(); }
function genShop() {
  const out = [];
  for (let i = 0; i < SHOP_SIZE; i++) { let it; for (let t = 0; t < 10; t++) { it = rollItem(Math.max(1, save.lvl), 0.4); if (it.rar !== 'Legendary') break; } it.price = buyPrice(it); it.sold = false; it.id = i + 1; out.push(it); }
  save.shop = out; save.shopBr = Math.ceil(save.lvl / 5);
}
let animFrame = 0;
function paintCanvases() {
  document.querySelectorAll('#panel canvas.cv').forEach(c => {
    const alt = c.dataset.alt ? save.alts[UI.swap] : null; if (c.dataset.alt && !alt) return;
    const d = alt ? playerDesc(alt) : c.dataset.create ? playerDesc({ cls: UI.create.cls, look: UI.create.look, eq: {} }) : playerDesc(save);
    const sc = +c.dataset.scale || 3, cls = alt ? alt.cls : c.dataset.create ? UI.create.cls : save.cls, wt = alt ? (WEAPONS[alt.wid] ? WEAPONS[alt.wid].tier : 1) : c.dataset.create ? 1 : WEAPONS[save.wid] ? WEAPONS[save.wid].tier : 1;
    const h = drawChibiTo(c, d, sc, animFrame);
    if (cls && h) drawWeaponAt(c.getContext('2d'), cls, wt, h.x, h.y, cls === 'Stalker' ? -0.2 : -1.2, h.s * (cls === 'Stalker' ? 0.62 : 0.72), performance.now() / 1000);
  });
}
setInterval(() => { animFrame ^= 1; if (UI.panel) paintCanvases(); }, 520);
function renderPanel() {
  const p = UI.panel, box = el('panel');
  if (!p) return;
  const ob = box.querySelector('.win .body'), top = ob && box.dataset.p === p ? ob.scrollTop : 0;
  const fn = RENDER[p]; box.innerHTML = fn ? fn() : ''; box.dataset.p = p; { const nb = box.querySelector('.win .body'); if (nb && top) nb.scrollTop = top; }
  { const c = el('ptcv'); if (c) ptInit(c); }
  paintCanvases();
}

function passiveSummary() {
  const agg = {}; for (const id in save.pass) { const n = PBY_ID[id]; if (n) for (const k in n.stats) agg[k] = (agg[k] || 0) + n.stats[k]; }
  const st = STAT_ORDER.filter(k => agg[k]).map(k => fmtStat(k, Math.round(agg[k] * 100) / 100)), fx = Object.keys(F.fx).map(k => '★ ' + FX_DESC[k](F.fx[k]));
  return `<div class="detail" style="min-height:0">${st.length || fx.length ? st.map(esc).join('\n') + (fx.length ? '\n' + fx.map(t => `<span class="fxl">${esc(t)}</span>`).join('\n') : '') : '<span style="color:var(--dim)">ยังไม่ได้ลงโหนด</span>'}</div>`;
}


// ---------- ขายด่วน / ขายอัตโนมัติ ----------
function autoSellHtml() {
  const R = ['Common', 'Magic', 'Rare'], cnt = r => save.bag.filter(i => i.rar === r).length;
  const tg = R.map(r => `<button class="chip${save.auto[r] ? ' on' : ' off'}" data-act="auto" data-k="${r}"><span class="rc" style="background:${rarityOf(r).col}"></span>${r}: ${save.auto[r] ? 'ขายอัตโนมัติ' : 'เก็บไว้'}</button>`).join('') + `<span class="chip off"><span class="rc" style="background:${rarityOf('Legendary').col}"></span>Legendary: เก็บเสมอ</span>`;
  const qs = [['Common'], ['Common', 'Magic'], ['Common', 'Magic', 'Rare']].map(a => { const k = a.join(','), n = a.reduce((t, r) => t + cnt(r), 0), g = save.bag.filter(i => a.includes(i.rar)).reduce((t, i) => t + sellPrice(i), 0); const sure = UI.qsConfirm === k; return `<button class="btn${sure ? ' red' : ''}" data-act="qsell" data-k="${k}" ${n ? '' : 'disabled'}>${sure ? 'กดอีกครั้งเพื่อยืนยัน' : 'ขาย ' + (a.length === 1 ? a[0] : a[0] + '–' + a[a.length - 1])} (${n}) +${fmt(g)}</button>`; }).join('');
  return `<div class="tg">${tg}</div><div class="acts" style="margin-top:8px">${qs}</div><div class="note" style="margin-top:6px">ขายได้ทุกที่ ไม่ขายของที่สวมอยู่ · ของที่เปิดขายอัตโนมัติจะถูกขายทันทีที่ดรอป</div>`;
}

const RENDER = {
  class() {
    const C = UI.create, cc = CLASSES[C.cls];
    const cards = CLASS_ORDER.map(id => {
      const c = CLASSES[id], sk = c.skills.map(s => `<li>${SKILLS[s].name}</li>`).join('');
      return `<button class="card${C.cls === id ? ' on' : ''}" style="--cc:${c.col}" data-act="selClass" data-k="${id}"><h3>${c.name}</h3><div class="th">${CLASS_TITLE[id]}</div><p>${c.desc}</p><ul>${sk}</ul></button>`;
    }).join('');
    const sw = (arr, key, cur) => arr.map((c, i) => `<button class="sw${cur === i ? ' on' : ''}" style="background:${c}" data-act="look" data-k="${key}:${i}" aria-label="${key} ${i + 1}"></button>`).join('');
    const hairs = HAIR_STYLE_NAMES.map((n, i) => `<button class="chip${C.look.hair === i ? ' on' : ''}" data-act="look" data-k="hair:${i}">${n}</button>`).join('');
    return win('สร้างตัวละคร', `<div class="crwrap"><div><div class="prev"><canvas class="cv" data-create="1" data-scale="5" width="200" height="210"></canvas></div></div><div><p class="note">เลือกรูปลักษณ์ของคุณ แล้วเลือกสายอาชีพ ทุกอาชีพมีค่าพื้นฐานเท่ากัน ความต่างอยู่ที่สกิลและอาวุธประจำสาย (อีก 2 อาชีพจะยืนรออยู่ในเมือง คุยเพื่อสลับไปเล่นได้ตลอด) ชุดเกราะที่สวมจะแสดงบนตัวละครจริง</p><div class="opt"><span class="sec">ชื่อ</span><input id="nameInp" class="nameinp" maxlength="12" placeholder="Hero" value="${esc(C.name || '')}" autocomplete="off"></div><div class="opt"><span class="sec">ทรงผม</span>${hairs}</div><div class="opt"><span class="sec">สีผม</span>${sw(HAIR_COLORS, 'hc', C.look.hc)}</div><div class="opt"><span class="sec">สีผิว</span>${sw(SKIN_TONES, 'skin', C.look.skin)}</div></div></div><div class="cards">${cards}</div><div class="acts stickb"><button class="btn gold" data-act="pickClass">เริ่มผจญภัยเป็น ${cc.name}</button><button class="btn grey" data-act="openSave">มีเซฟอยู่แล้ว</button></div>`, 'noclose', 'mid');
  },
  status() {
    const r = F.raw, w = save.wp[save.wid], wd = WEAPONS[save.wid];
    const row = (a, b) => `<span>${a}<em>${b}</em></span>`;
    const stats = [row('HP', fmt(F.maxHp)), row('Damage', fmt(F.dmg)), row('Armor', fmt(r.Armor) + ' (-' + Math.round(F.dr * 100) + '%)'), row('Crit Chance', F.critC.toFixed(1) + '%'), row('Crit Damage', 'x' + F.critM.toFixed(2)), row('Attack Speed', '+' + Math.round(F.asp) + '%'), row('Cooldown Red.', Math.round(F.cdr) + '%'), row('Move Speed', Math.round(F.spd)), row('HP Regen', (0.4 + F.regen).toFixed(1) + '%/s'), row('Life on Kill', fmt(F.lok)), row('Silver Find', '+' + Math.round(F.gold) + '%'), row('XP Gain', '+' + Math.round(F.xp) + '%'), row('Weapon XP', '+' + Math.round(F.wxp) + '%'), row('Weapon Drop', '+' + Math.round(F.wdrop) + '%'), row('Soul Find', '+' + Math.round(F.soul) + '%')].join('');
    const fx = Object.keys(F.fx).map(k => `<div class="fxl">★ ${esc(FX_DESC[k](F.fx[k]))}</div>`).join('') || '<div style="color:var(--dim)">ไม่มี — ลงโหนด Notable ในต้นไม้ passive</div>';
    const L = save.look, town = inTown();
    const sw = (arr, key, cur) => arr.map((c, i) => `<button class="sw${cur === i ? ' on' : ''}" style="background:${c}" data-act="look" data-k="${key}:${i}"></button>`).join('');
    const hairs = HAIR_STYLE_NAMES.map((n, i) => `<button class="chip${L.hair === i ? ' on' : ''}" data-act="look" data-k="hair:${i}">${n}</button>`).join('');
    return win('Status', `<div class="opt"><span class="sec">ชื่อ</span><input id="nameEd" class="nameinp" maxlength="12" value="${esc(save.name || 'Hero')}" autocomplete="off"></div><div class="eqrow"><div style="width:190px"><div class="prev"><canvas class="cv" data-scale="5" width="190" height="210"></canvas></div><div style="text-align:center;margin-top:6px"><b style="color:${CLASSES[save.cls].col}">${CLASSES[save.cls].name}</b> <span style="color:var(--gold)">${CLASS_TITLE[save.cls]}</span><br><span style="color:var(--dim)">Base Lv ${save.lvl} · ${wd ? esc(wd.name) : '-'} Mastery ${w ? w.lv : 1}</span></div>${town ? `<div class="opt" style="margin-top:8px"><span class="sec">ผม</span>${hairs}</div><div class="opt"><span class="sec">สีผม</span>${sw(HAIR_COLORS, 'hc', L.hc)}</div><div class="opt"><span class="sec">ผิว</span>${sw(SKIN_TONES, 'skin', L.skin)}</div>` : ''}</div><div style="flex:1;min-width:240px"><div class="sec">ค่าสเตตัส</div><div class="statgrid">${stats}</div><div class="sec" style="margin-top:12px">เอฟเฟกต์จาก Passive</div><div style="font-size:12px;line-height:1.6">${fx}</div></div></div>`, null, 'mid');
  },
  inv() {
    const SL = [['Helmet', 'Upper head'], ['Chest', 'Body'], ['Gloves', 'Hands'], ['Boots', 'Shoes']], SR = [['Amulet', 'Necklace'], ['Ring1', 'Accessory 1'], ['Ring2', 'Accessory 2'], ['Weapon', 'Right hand']];
    const wd = WEAPONS[save.wid];
    const card = ([s, lb]) => {
      let ic, nm = null, col = '', on;
      if (s === 'Weapon') { ic = wd ? weaponIcon(save.cls, wd.tier) : itemIcon({ id: 0, kind: 'Helmet', name: 'x', lvl: 1, rar: 'Common' }); nm = wd ? wd.name : null; on = UI.sel && UI.sel.w === 'wpn'; }
      else { const it = save.eq[s]; ic = itemIcon(it || { id: 0, kind: s.replace(/\d/, ''), name: 'x', lvl: 1, rar: 'Common' }); if (it) { nm = it.name + (it.up ? ' +' + it.up : ''); col = rarCol(it.rar); } on = selIs('eq', s); }
      return `<button class="eqs${nm ? '' : ' empty2'}${on ? ' on' : ''}" data-act="${s === 'Weapon' ? 'selWpn' : 'selEq'}" data-k="${s}"><span class="ico"><img alt="" src="${ic}"></span><span><small>${lb}${s !== 'Weapon' && save.eq[s] && save.eq[s].fx ? ` <span class="wtag" style="background:${shade(fxKind(Object.keys(save.eq[s].fx)[0])[1], -0.45)}">${fxKind(Object.keys(save.eq[s].fx)[0])[0]}</span>` : s === 'Weapon' && wd ? ` <span class="wtag" style="background:${shade(weaponKind(wd)[1], -0.45)}">${weaponKind(wd)[0]}</span>` : ''}</small><b${col ? ` style="color:${col}"` : ''}>${nm ? esc(nm) : 'Empty'}</b></span></button>`;
    };
    const bar = (ic, nm, col, sub, txt, btns) => `<div class="eqbar"><div class="ico">${ic ? `<img alt="" src="${ic}">` : ''}</div><div class="txt"><div class="nm" style="color:${col}">${nm}</div><div class="sub">${sub}</div>${txt}</div><div class="btns">${btns}</div></div>`;
    const stl = (it, cmp) => {
      const st = itemStats(it), ln = STAT_ORDER.filter(k => st[k]).map(k => fmtStat(k, st[k])); let d = '';
      if (cmp && cmp !== it) { const cs = itemStats(cmp), out = []; for (const k of STAT_ORDER) { const v = (st[k] || 0) - (cs[k] || 0); if (Math.abs(v) > 0.001) out.push(`<span class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '▲' : '▼'} ${fmtStat(k, Math.abs(v)).replace(/^\+/, '')}</span>`); } d = `\n<span class="sub">เทียบกับ ${esc(cmp.name)} ที่สวมอยู่:</span> ${out.join('  ') || 'เท่ากัน'}${cmp.fx ? ` <span class="dn">▼ เสียพลัง ★ ${esc(itemFxText(cmp))}</span>` : ''}`; }
      return (it.fx ? `<span class="fxl">★ ${esc(itemFxText(it))}</span>\n` : '') + ln.map(esc).join('  ·  ') + d;
    };
    const it = selItem(); let b;
    if (UI.sel && UI.sel.w === 'wpn' && wd) { const w = save.wp[save.wid], st = weaponStats(wd, w ? w.lv : 1); b = bar(weaponIcon(save.cls, wd.tier), esc(wd.name), '#ffe9a0', 'Weapon · Mastery ' + (w ? w.lv : 1) + '/100', `★ ${esc(weaponFxText(wd, w ? w.lv : 1))}\nDmg ${fmt(st.Damage)} · ${fmtStat(wd.spec, st[wd.spec])}`, '<button class="btn" data-act="open" data-k="weapons">Select item</button>'); }
    else if (it) { const bagSel = UI.sel.w === 'bag'; b = bar(itemIcon(it), esc(it.name) + (it.up ? ' +' + it.up : ''), rarityOf(it.rar).col, `${it.rar} · ${it.kind} · Lv ${it.lvl}`, stl(it, bagSel ? save.eq[slotOf(it)] : null), bagSel ? `<button class="btn" data-act="equip" data-k="${it.id}">Equip</button><button class="btn red" data-act="sell" data-k="${it.id}">Sell ${fmt(sellPrice(it))}</button>` : `<button class="btn grey" data-act="unequip" data-k="${UI.sel.k}">Unequip</button>`); }
    else b = bar('', 'Select an item', '#ffffff', 'คลิกช่องอุปกรณ์หรือไอเทมในกระเป๋า (คลิกซ้ำเพื่อสวมใส่)', `HP ${fmt(F.maxHp)} · DMG ${fmt(F.dmg)} · ARM ${fmt(F.raw.Armor)} · Crit ${F.critC.toFixed(0)}% x${F.critM.toFixed(2)}`, '');
    return win('Equipped Items', `<div class="eqtop"><div class="eqcol">${SL.map(card).join('')}</div><div class="eqmid"><div class="figure"><canvas class="cv" data-scale="4" width="150" height="170"></canvas></div><button class="btn" data-act="autoEquip">Auto equip</button><button class="btn grey" data-act="unequipAll">Unequip all</button></div><div class="eqcol">${SR.map(card).join('')}</div></div><div class="eqrow"><div><div class="sec">Bag ${save.bag.length}/${BAG_SIZE}</div>${bagGrid('selBag', BAG_SIZE, 'w10')}</div><div style="flex:1;min-width:230px"><div class="sec">Quick sell / Auto sell</div>${autoSellHtml()}</div></div>${b}`);
  },
  skills() {
    const C = CLASSES[save.cls], cp = UI.skTab === 'cp', soul = `<span class="soulc">◆ ${fmt(save.souls)}</span>`;
    const tabs = `<div class="tabs2"><button class="chip${cp ? '' : ' on'}" data-act="skTab" data-k="sk">Active · สกิล</button><button class="chip${cp ? ' on' : ''}" data-act="skTab" data-k="cp">Passive · ${C.name}</button>${soul}</div>`;
    const ups = (act, id, cost, done, lockTxt) => done ? '<span class="maxed">MAX</span>' : `<button class="btn gold" data-act="${act}" data-k="${id}:1" ${lockTxt || save.souls < cost ? 'disabled' : ''}>${lockTxt || 'อัป ◆ ' + fmt(cost)}</button><button class="btn" data-act="${act}" data-k="${id}:99" ${lockTxt || save.souls < cost ? 'disabled' : ''}>อัปเท่าที่พอ</button>`;
    if (cp) {
      const list = CLASS_PASSIVES[save.cls], pts = cpPoints(), cur = CP_BY_ID[UI.cpSel] && CP_BY_ID[UI.cpSel].cls === save.cls ? CP_BY_ID[UI.cpSel] : list[0], rk = save.cp[cur.id] || 0;
      const card = d => { const r = save.cp[d.id] || 0, lock = pts < d.need, can = !lock && r < d.max && save.souls >= cpCost(d, r); return `<button class="skc${cur === d ? ' on' : ''}${lock ? ' lock' : ''}${r ? ' eq' : ''}" data-act="cpPick" data-k="${d.id}"><b>${esc(d.name)}</b><span class="ib"><img alt="" src="${glyphIcon(d.icon, C.col)}">${can ? '<i class="upa">▲</i>' : ''}</span><span class="pill">${lock ? 'ต้องลง ' + d.need + ' แต้ม' : r + ' / ' + d.max}</span></button>`; };
      const now = rk ? cpLines(cur, rk).map(esc).join(', ') : 'ยังไม่ได้อัป', nx = rk < cur.max ? '\n<span style="color:var(--good)">แรงก์ถัดไป: ' + cpLines(cur, rk + 1).map(esc).join(', ') + '</span>' : '';
      return win('Skill Tree', `${tabs}<div class="skcards">${list.map(card).join('')}</div><div class="skbot"><div class="big"><img alt="" src="${glyphIcon(cur.icon, C.col)}"></div><div class="info" style="white-space:pre-line;line-height:1.5"><b style="font-size:15px">${esc(cur.name)}</b> <span style="color:var(--dim)">แรงก์ ${rk}/${cur.max}</span>\n${now}${nx}</div><div class="upb">${ups('cpUp', cur.id, cpCost(cur, rk), rk >= cur.max, pts < cur.need ? 'ลงรวม ' + pts + '/' + cur.need : '')}</div></div><div class="skfoot"><span>แต้มที่ลงแล้ว ${pts}</span><span>ใช้ Soul อย่างเดียว ไม่ใช้วิญญาณพิเศษ</span></div>`, null, 'mid');
    }
    const sel = SKILLS[UI.skSel] && C.pool.includes(UI.skSel) ? UI.skSel : null, keys = [isTouch ? 'ATK' : 'LMB', 'Q', 'E', 'R'];
    const card = id => { const s = SKILLS[id], lv = skillLv(id), si = save.loadout.indexOf(id), can = lv < SKILL_MAX && save.souls >= skillCost(lv); return `<button class="skc${sel === id ? ' on' : ''}${si >= 0 ? ' eq' : ''}" data-act="skPick" data-k="${id}"><b>${esc(s.name)}</b><span class="ib"><img alt="" src="${skillIcon(id)}">${can ? '<i class="upa">▲</i>' : ''}</span><span class="pill">Lv.${lv}${si >= 0 ? ' · ' + keys[si] : ''}</span></button>`; };
    const cards = C.pool.filter(id => SKILLS[id].basic).concat(C.pool.filter(id => !SKILLS[id].basic)).map(card).join('');
    const slots = save.loadout.map((id, i) => `<div class="slot"><button class="${sel && (i === 0) === !!SKILLS[sel].basic ? 'tgt' : ''}" data-act="skSlot" data-k="${i}" title="${esc(SKILLS[id].name)}"><img alt="" src="${skillIcon(id)}"></button><div>${keys[i]}</div></div>`).join('');
    const cur = sel || save.loadout[0]; let info = '<span style="color:var(--dim)">เลือกสกิลเพื่ออัปเลเวลด้วย Soul หรือกดช่อง Q / E / R เพื่อใส่\nทุกสกิลใช้ได้ตั้งแต่แรก ไม่จำกัดเลเวลตัวละคร</span>', up = '';
    if (sel) {
      const s = SKILLS[sel], lv = skillLv(sel), a = skillScaled(sel, lv, F.fx), b = lv < SKILL_MAX ? skillScaled(sel, lv + 1, F.fx) : null, f = v => Math.round(v * 100) / 100;
      const ln = (lb, k, u, pre) => a[k] ? `${lb} ${pre || ''}${f(a[k])}${u || ''}${b && f(b[k]) !== f(a[k]) ? ` <span class="up">→ ${pre || ''}${f(b[k])}${u || ''}</span>` : ''}` : '';
      info = `<b style="font-size:15px">${esc(s.name)}</b> <span style="color:var(--dim)">Lv.${lv}/${SKILL_MAX} · ${s.basic ? 'Basic' : s.type === 'buff' ? 'Buff' : 'Active'}${s.kind ? ' · ' + s.kind : ''}</span>\n${s.type === 'buff' ? '' : esc(s.desc) + '\n'}${[ln('ดาเมจ', 'mult', '', '×'), ln('ตีเร็ว', 'asp', '%', '+'), ln('ดาเมจ', 'dmg', '%', '+'), ln('วิ่งไว', 'spd', '%', '+'), ln('นาน', 'dur', ' วิ'), ln('คูลดาวน์', 'cd', ' วิ'), ln('รัศมี', 'radius')].filter(Boolean).join(' · ')}`;
      up = `<div class="upb">${ups('skUp', sel, skillCost(lv), lv >= SKILL_MAX)}</div>`;
    }
    return win('Skill Tree', `${tabs}<div class="skcards">${cards}</div><div class="skbot"><div class="big"><img alt="" src="${skillIcon(cur)}"></div><div class="info" style="white-space:pre-line;line-height:1.5">${info}</div>${up}<div class="slots">${slots}</div></div><div class="skfoot"><span>Base Lv ${save.lvl}</span><span>อัปเลเวลสกิลได้ทุกที่</span></div>`, null, 'mid');
  },
  weapons() {
    const list = WEAPON_BY_CLASS[save.cls], owned = Object.keys(save.wp).length;
    const chance = Math.min(WEAPON_DROP.max, (WEAPON_DROP.base + save.pity * WEAPON_DROP.pity) * (1 + F.wdrop / 100));
    const rows = list.map(def => {
      const w = save.wp[def.id], ic = weaponIcon(save.cls, def.tier);
      if (!w) return `<div class="row lock"><img alt="" src="${ic}" style="filter:brightness(0)"><div><b>${String(def.tier).padStart(2, '0')}. ???</b><span class="wtag" style="background:${shade(weaponKind(def)[1], -0.45)}">${weaponKind(def)[0]}</span><small>ยังไม่เคยได้ — สุ่มดรอปจากบอสตัวไหนก็ได้</small></div><span></span></div>`;
      const st = weaponStats(def, w.lv), eqd = save.wid === def.id, need = w.lv >= 100 ? 0 : MasteryXp(w.lv);
      const kd = weaponKind(def);
      return `<div class="row${eqd ? ' on' : ''}" data-act="wequip" data-k="${def.id}"><img alt="" src="${ic}"><div><b>${String(def.tier).padStart(2, '0')}. ${esc(def.name)}</b> <span class="wtag" style="background:${shade(kd[1], -0.45)}">${kd[0]}</span>${eqd ? ' <span style="color:var(--gold)">[สวมอยู่]</span>' : ''}<small class="wfx">★ ${esc(weaponFxText(def, w.lv))}</small><small>Mastery ${w.lv}/100${need ? ` (${w.xp}/${need})` : ''} · Dmg ${fmt(st.Damage)} · ${fmtStat(def.spec, st[def.spec])}</small></div><span></span></div>`;
    }).join('');
    return win('Weapons & Mastery', `<p class="note">อาวุธทุกชิ้นมีพลังเฉพาะตัว (★) และแรงขึ้นตาม Mastery เริ่มที่ 40% ของค่าเต็ม · Mastery เพิ่มเมื่อฆ่ามอนด้วยอาวุธที่สวมอยู่ · สะสมแล้ว ${owned}/20 · อาวุธสุ่มตกจากบอส <b>ทุกด่าน</b> (เฉพาะชิ้นที่ยังไม่มี) โอกาสตอนนี้ต่อการฆ่าบอส 1 ครั้ง <b style="color:var(--gold)">${(chance * 100).toFixed(1)}%</b> — ยิ่งไม่ดรอปยิ่งเพิ่ม และเพิ่มได้จากสเตต Weapon Drop</p>${rows}`, null, 'mid');
  },
  shop() {
    let stock = ''; save.shop.forEach(it => { stock += it.sold ? `<div class="cell sold ph"></div>` : itemCell(it, `data-act="buy" data-k="${it.id}"`, selIs('shop', it.id), `<span class="pr">${fmt(it.price)}</span>`); });
    let det = '<div class="detail" style="color:var(--dim)">คลิกสินค้าเพื่อดู แล้วกดซื้อ / คลิกของในกระเป๋าเพื่อขาย</div>';
    const it = selItem();
    if (it) {
      if (UI.sel.w === 'shop') det = itemDetail(it, `\n<span style="color:var(--gold)">ราคา ${fmt(it.price)} Silver</span>`, save.eq[slotOf(it)]) + `<div class="acts"><button class="btn gold" data-act="buyok" data-k="${it.id}" ${save.gold < it.price ? 'disabled' : ''}>ซื้อ ${fmt(it.price)}</button></div>`;
      else det = itemDetail(it, `\n<span style="color:var(--gold)">รับ ${fmt(sellPrice(it))} Silver</span>`) + `<div class="acts"><button class="btn red" data-act="sell" data-k="${it.id}">ขาย ${fmt(sellPrice(it))}</button></div>`;
    }
    return win('Armor Merchant — ขายเฉพาะเกราะ/เครื่องประดับ', `<p class="note">Silver ${fmt(save.gold)} · อาวุธไม่มีขาย ต้องหาจากบอส · <button class="btn" data-act="refresh">รีเฟรชร้าน ${fmt(save.lvl * 40)}</button></p><div class="eqrow"><div><div class="sec">สินค้า</div><div class="igrid w5">${stock}</div></div><div><div class="sec">กระเป๋า ${save.bag.length}/${BAG_SIZE}</div>${bagGrid('selBag', BAG_SIZE)}</div><div class="dtl"><div class="sec">รายละเอียด</div>${det}</div></div>`);
  },
  smith() {
    const roll = UI.smTab === 'roll', tabs = `<div class="tabs2"><button class="chip${roll ? '' : ' on'}" data-act="smTab" data-k="up">อัปเกรด +</button><button class="chip${roll ? ' on' : ''}" data-act="smTab" data-k="roll">โรลสเตต ◈</button><span class="smw">◎ ${fmt(save.gold)} <b class="stn">◈ ${fmt(save.stone)}</b></span></div>`;
    let eq = ''; for (const s of SLOTS) if (save.eq[s]) eq += itemCell(save.eq[s], `data-act="selEq" data-k="${s}"`, selIs('eq', s));
    const it = selItem(); let det;
    if (roll) {
      det = '<div class="detail" style="color:var(--dim)">เลือกไอเทมเพื่อสุ่มสเตตใหม่ด้วย <b class="stn">◈ เศษหินศักดิ์สิทธิ์</b>\nได้สเตตที่ชอบแล้วกดล็อกไว้ บรรทัดที่ล็อกจะไม่เปลี่ยน แต่ค่าโรลเพิ่ม: ล็อก 1 = ×2, ล็อก 2 = ×4, ล็อก 3 = ×8\nหาเศษหินได้จากหอคอย 100 ชั้น และบอสในดันเจียน</div>';
      if (it) {
        ensureAff(it); const c = rollCost(it), n = lockN(it), m = itemMult(it), mx = it.aff.length;
        const rows = it.aff.map(([k, v, lk], i) => { const [lo, hi] = affRange(it, k), q = clamp((v - lo) / (hi - lo || 1), 0, 1), full = !lk && n >= mx - 1; return `<div class="rl${lk ? ' lk' : ''}"><button class="lkb" data-act="lockAff" data-k="${i}" ${full ? 'disabled' : ''} aria-label="${lk ? 'ปลดล็อก' : 'ล็อก'}">${lk ? '🔒' : '🔓'}</button><div><b>${fmtStat(k, v * m)}</b><small>${q >= 0.9 ? '★ ' : ''}${fmtStat(k, lo * m).replace(/ .*/, '')} ถึง ${fmtStat(k, hi * m).replace(/ .*/, '')}</small><i class="qb"><i style="width:${Math.round(q * 100)}%"></i></i></div></div>`; }).join('');
        const bs = Object.keys(it.base).map(k => fmtStat(k, it.base[k] * m)).join(' · ');
        det = `<div class="acts rbt"><button class="btn gold" data-act="rollStat" ${save.stone < c ? 'disabled' : ''}>โรล ◈ ${c}${n ? ` (ล็อก ${n} · ×${2 ** n})` : ''}</button></div><div class="detail rdet"><div class="nm" style="color:${rarCol(it.rar)}">${esc(it.name)}${it.up ? ' +' + it.up : ''}</div><span style="color:var(--dim)">${it.rar} · ${it.kind} · Lv ${it.lvl}\nพื้นฐาน (ไม่เปลี่ยน): ${bs}</span>${it.fx ? `\n<span class="fxl">★ ${esc(itemFxText(it))} (ไม่เปลี่ยน)</span>` : ''}${rows}</div>`;
      }
    } else {
      det = '<div class="detail" style="color:var(--dim)">เลือกเกราะ/เครื่องประดับเพื่ออัปเกรดด้วย Silver (สูงสุด +10 ไม่มีโอกาสพัง) ค่าสเตตัสรวมเพิ่มขึ้น 12% ต่อระดับ</div>';
      if (it) { const max = (it.up || 0) >= MAX_UPGRADE, c = upgradeCost(it); det = itemDetail(it, max ? '\n(อัปเกรดสูงสุดแล้ว)' : `\n<span style="color:var(--gold)">อัปเกรด → +${(it.up || 0) + 1}: ${fmt(c)} Silver</span>`) + (max ? '' : `<div class="acts"><button class="btn gold" data-act="upgrade" ${save.gold < c ? 'disabled' : ''}>อัปเกรด ${fmt(c)}</button></div>`); }
    }
    return win('Blacksmith', `${tabs}<div class="eqrow"><div><div class="sec">สวมใส่อยู่</div><div class="igrid w4">${eq || '<div class="empty">ยังไม่ได้สวมใส่</div>'}</div></div><div><div class="sec">กระเป๋า</div>${bagGrid('selBag', BAG_SIZE)}</div><div class="dtl"><div class="sec">รายละเอียด</div>${det}</div></div>`);
  },
  tower() {
    const best = save.tower || 0, max = Math.min(TOWER.floors, best + 1), f = UI.twF = clamp(UI.twF || max, 1, max), z = towerZone(f), s = towerStage(f), mobs = towerMobs(f);
    const bt = (d, l) => `<button class="btn" data-act="twPick" data-k="${d}" ${clamp(f + d, 1, max) === f ? 'disabled' : ''}>${l}</button>`;
    return win('หอคอย 100 ชั้น', `<div class="twg"><div class="twl"><div class="twn" style="color:${shade(z.wall, -0.45)}"><small>ชั้น</small>${f}</div><div class="twz">${z.name}</div><div class="acts tws">${bt(-10, '−10')}${bt(-1, '−1')}${bt(1, '+1')}${bt(10, '+10')}</div><button class="chip" data-act="twPick" data-k="999">ชั้นสูงสุดที่เข้าได้ (${max})</button></div><div><dl class="sum"><dt>ผ่านสูงสุด</dt><dd>${best}/${TOWER.floors}</dd><dt>มอนสเตอร์</dt><dd>${mobs.map(k => MON[k].name || k).join(', ')}</dd><dt>แนะนำ</dt><dd>Lv ${Math.max(1, Math.round(1 + (s - 1) * 3.3))}+</dd><dt>ต่อตัว</dt><dd><span style="color:var(--gold)">◎ ${Math.floor(GoldPerKill(s) * TOWER.gold)}</span> · <span style="color:var(--soul)">◆ ${Math.floor(SoulsPerKill(s) * TOWER.soul)}</span></dd><dt>ผ่านชั้นได้</dt><dd><span class="stn">◈ ${towerStone(f)}</span>${f > best ? ' (+2 ครั้งแรก)' : ''}</dd></dl><p class="note">ชั้นละ 50 ตัว ออกทีละ 10 ทุก 4 วิ ออกครบแล้วกด “ไปชั้นต่อไป” ได้เลยแม้ยังฆ่าไม่หมด หรือเปิด AUTO SKIP ให้ไปต่อเอง · ตายหรือออกกลางคัน ของที่ได้ไม่หาย</p></div></div><div class="acts stickb"><button class="btn gold" data-act="twGo">เข้าชั้น ${f}</button></div>`, null, 'mid');
  },
  tresult() { const t = G.totals; return win('พิชิตหอคอย 100 ชั้น!', towerSum(t) + '<button class="btn gold" data-act="home">กลับเมือง</button>', 'noclose', 'narrow'); },
  reset() {
    const n = passiveCount(), c = ResetCost(n), back = skillSpent() + cpSpent(), c2 = Math.floor(back * 0.1);
    return win('Soul Priest — รีเซ็ต Passive', `<p>ล้างโหนด passive ทั้งหมดและ <b>คืนวิญญาณที่ใช้ไปทั้งหมด</b> (วิญญาณพิเศษคืนด้วย) โดยจ่าย Silver ตามจำนวนโหนดที่ลงไว้ — ลองสลับบิลด์ได้ตลอด</p><dl class="sum"><dt>โหนดที่ลงแล้ว</dt><dd>${n}</dd><dt>ค่ารีเซ็ต</dt><dd style="color:var(--gold)">${fmt(c)} Silver</dd><dt>Silver ที่มี</dt><dd>${fmt(save.gold)}</dd><dt>วิญญาณที่จะได้คืน</dt><dd style="color:var(--soul)">${fmt(save.spent)}</dd></dl><button class="btn gold" data-act="doreset" ${n === 0 || save.gold < c ? 'disabled' : ''}>รีเซ็ต Passive</button><div class="sec" style="margin-top:14px">สกิลและ Passive อาชีพ</div><dl class="sum"><dt>Soul ที่จะได้คืน</dt><dd style="color:var(--soul)">${fmt(back)}</dd><dt>ค่ารีเซ็ต</dt><dd style="color:var(--gold)">${fmt(c2)} Silver</dd></dl><button class="btn gold" data-act="resetSk" ${!back || save.gold < c2 ? 'disabled' : ''}>รีเซ็ตเลเวลสกิล + Passive อาชีพ</button>`, null, 'narrow');
  },
  stash() {
    let st = ''; for (let i = 0; i < STASH_SIZE; i++) { const it = save.stash[i]; st += it ? itemCell(it, `data-act="fromstash" data-k="${it.id}"`) : emptyCell(); }
    return win('Stash Keeper', `<p class="note">คลิกไอเทมเพื่อย้ายไป/กลับระหว่างกระเป๋ากับคลัง · คลังและ Silver ใช้ร่วมกันทุกอาชีพ</p><div class="eqrow"><div><div class="sec">กระเป๋า ${save.bag.length}/${BAG_SIZE}</div>${bagGrid('tostash', BAG_SIZE)}</div><div><div class="sec">คลัง ${save.stash.length}/${STASH_SIZE}</div><div class="igrid">${st}</div></div></div>`);
  },
  swap() {
    const cls = UI.swap, d = save.alts[cls], c = CLASSES[cls], me = CLASSES[save.cls], n = d ? Object.keys(d.cleared).length : 0;
    const sw = (arr, key, cur) => arr.map((q, i) => `<button class="sw${cur === i ? ' on' : ''}" style="background:${q}" data-act="look" data-k="${key}:${i}" aria-label="${key} ${i + 1}"></button>`).join('');
    const right = d ? `<dl class="sum"><dt>เลเวล</dt><dd>${d.lvl}</dd><dt>วิญญาณ</dt><dd style="color:var(--soul)">◆ ${fmt(d.souls)}</dd><dt>ด่านที่ผ่าน</dt><dd>${n}/20</dd><dt>อาวุธ</dt><dd>${WEAPONS[d.wid] ? esc(WEAPONS[d.wid].name) : '-'} (มี ${Object.keys(d.wp).length}/20)</dd><dt>ของในกระเป๋า</dt><dd>${d.bag.length}/${BAG_SIZE}</dd></dl>`
      : `<p class="note">${c.desc} — เริ่มใหม่ที่เลเวล 1</p><div class="opt"><span class="sec">ชื่อ</span><input id="nameInp" class="nameinp" maxlength="12" placeholder="${c.name}" value="${esc(UI.create.name || '')}" autocomplete="off"></div><div class="opt"><span class="sec">ทรงผม</span>${HAIR_STYLE_NAMES.map((q, i) => `<button class="chip${UI.create.look.hair === i ? ' on' : ''}" data-act="look" data-k="hair:${i}">${q}</button>`).join('')}</div><div class="opt"><span class="sec">สีผม</span>${sw(HAIR_COLORS, 'hc', UI.create.look.hc)}</div><div class="opt"><span class="sec">สีผิว</span>${sw(SKIN_TONES, 'skin', UI.create.look.skin)}</div>`;
    return win(d ? esc(d.name) + ' — ' + c.name : c.name + ' — ตัวละครใหม่', `<div class="crwrap"><div class="prev"><canvas class="cv" ${d ? 'data-alt="1"' : 'data-create="1"'} data-scale="4" width="200" height="210"></canvas></div><div>${right}<div class="detail" style="min-height:0"><b>ใช้ร่วมกันทุกอาชีพ:</b> Silver และของในคลัง (Stash)\n<b>แยกกัน:</b> วิญญาณ เลเวล สกิล passive อาวุธ ของสวมใส่ กระเป๋า และด่านที่ผ่าน</div></div></div><div class="acts stickb"><button class="btn gold" data-act="doSwap">${d ? 'สลับไปเล่น ' + esc(d.name) : 'เริ่มเล่น ' + c.name}</button><button class="btn grey" data-act="close">ยังเล่น ${me.name} ต่อ</button></div>`, null, 'mid');
  },
  gate() {
    let html = '', last = null;
    for (let s = 1; s <= STAGES; s++) {
      const z = zoneOf(s);
      if (z !== last) { html += `<div class="zonehd" style="color:${shade(z.wall, -0.25)}">${z.name} (Stage ${(ZONES.indexOf(z)) * 5 + 1}–${(ZONES.indexOf(z)) * 5 + 5})</div>`; last = z; }
      const lock = s > 1 && !save.cleared[s - 1];
      html += `<button class="stg" data-act="enter" data-k="${s}" ${lock ? 'disabled' : ''}><b>${s}${save.cleared[s] ? ' ★' : ''}</b><small>${BOSSES[s][0]}</small><small>${lock ? '🔒 เคลียร์ด่าน ' + (s - 1) + ' ก่อน' : 'แนะนำ Lv ' + Math.round(1 + (s - 1) * 3.3) + '+'}</small></button>`;
    }
    return win('Dungeon Gate — เลือกด่าน', `<p class="note">เขาวงกตสุ่มผังใหม่ทุกรอบ เดินได้ทุกห้อง · เหยียบวงแหวนเวทให้ครบ 5 วงและกำจัดมอนที่ออกมา บอสจึงจะเกิด (แต่ละวงติดดีบัฟเล็กน้อย 30 วิ) · ต้องเคลียร์ด่านก่อนหน้าก่อนจึงเข้าด่านถัดไปได้ · ★ = เคลียร์แล้ว (วิญญาณพิเศษได้เฉพาะครั้งแรก)</p><div class="grid">${html}</div>`);
  },
  result() {
    const r = UI.result, wp = r.weapons.length ? r.weapons.map(n => `<span style="color:var(--gold)">${esc(n)}</span>`).join(', ') : '—';
    return win('Stage ' + r.stage + ' Clear!', `<dl class="sum"><dt>ฆ่ามอนสเตอร์</dt><dd>${r.kills}</dd><dt>Silver</dt><dd style="color:var(--gold)">+${fmt(r.gold)}</dd><dt>วิญญาณ</dt><dd style="color:var(--soul)">+${fmt(r.souls)}</dd><dt>เศษหินศักดิ์สิทธิ์</dt><dd class="stn">+${r.stone} ◈</dd><dt>วิญญาณพิเศษ</dt><dd>${r.special ? '<span style="color:var(--gold)">+1 (ครั้งแรกของด่านนี้)</span>' : '—'}</dd><dt>อาวุธใหม่</dt><dd>${wp}</dd></dl><button class="btn gold" data-act="home">กลับเมือง</button>`, 'noclose', 'narrow');
  },
  death() { if (G.tower) return win('จบการท้าทาย — ถึงชั้น ' + G.tower.f, towerSum(G.totals) + '<div class="acts"><button class="btn gold" data-act="twAgain">เล่นอีกครั้ง</button><button class="btn grey" data-act="home">กลับเมือง</button></div>', 'noclose', 'narrow'); return win('คุณพ่ายแพ้', `<p>ตายแล้วไม่มีการชุบ ถูกส่งกลับเมือง วิญญาณที่เก็บไว้ไม่หาย ไอเทมที่ได้ระหว่างทางยังอยู่</p><button class="btn gold" data-act="home">กลับเมือง</button>`, 'noclose', 'narrow'); },
  cheats() {
    return win('Settings', `<div class="sec">การแสดงผล</div><div class="acts" style="margin:0 0 12px"><button class="chip${G.lite ? ' on' : ''}" data-act="lite">ลดเอฟเฟกต์ (เฟรมเรตลื่นขึ้น): ${G.lite ? 'เปิด' : 'ปิด'}</button><span class="note" style="margin:0;align-self:center">ตอนนี้ ${FPS.v} FPS</span></div><div class="sec">เซฟและคู่มือ</div><p class="note">เซฟเก็บในเบราว์เซอร์นี้เท่านั้น ถ้าล้างข้อมูลเว็บหรือเปลี่ยนเครื่องเซฟจะหาย ควรสำรองไว้</p><div class="acts"><button class="btn gold" data-act="openSave">สำรอง / กู้คืนเซฟ</button><button class="btn" data-act="openHelp">วิธีเล่น</button></div><div class="sec" style="margin-top:14px">ขายด่วน / ขายอัตโนมัติ ตามระดับไอเทม</div>${autoSellHtml()}<p class="note" style="margin-top:14px"></p><button class="btn red" data-act="${UI.confirmReset ? 'wipe' : 'askwipe'}">${UI.confirmReset ? 'กดอีกครั้งเพื่อลบเซฟและเริ่มใหม่' : 'ลบเซฟ / เริ่มใหม่ (ลบทั้ง 3 อาชีพ)'}</button><p class="note" style="margin-top:12px">Soulgate v${GAME_VER}</p>`, null, 'narrow');
  },
};
const towerSum = t => `<dl class="sum"><dt>ผ่านไป</dt><dd>${G.tower ? G.tower.cleared : 0} ชั้น</dd><dt>ฆ่ามอนสเตอร์</dt><dd>${t.kills}</dd><dt>Silver</dt><dd style="color:var(--gold)">+${fmt(t.gold)}</dd><dt>วิญญาณ</dt><dd style="color:var(--soul)">+${fmt(t.souls)}</dd><dt>เศษหินศักดิ์สิทธิ์</dt><dd class="stn">+${t.stone || 0} ◈</dd></dl>`;
function openResult(sum) { UI.result = sum; openPanelRaw('result'); }
function openDeath() { openPanelRaw('death'); }
function openPanelRaw(n) { UI.panel = n; UI.sel = null; el('panel').hidden = false; renderPanel(); }

// ---------- การกระทำของปุ่มในหน้าต่าง ----------
const SCORE_W = { Damage: 3, DamagePct: 4, Health: 0.5, HealthPct: 3, Armor: 1, CritChance: 3, CritDamage: 1.2, AttackSpeedPct: 3, CooldownReduction: 3, MoveSpeed: 5 };
const itemScore = it => { const st = itemStats(it); let t = 0; for (const k in st) t += st[k] * (SCORE_W[k] || 1); return it.fx ? t * 1.3 + 25 : t; };
const ACT = {
  skPick(id) {
    const s = SKILLS[id];
    UI.skSel = id;
    if (s.basic) { save.loadout[0] = id; hudBuildSkills(); writeSave(); }
    renderPanel();
  },
  skSlot(i) {
    i = +i; const id = UI.skSel; if (!id) return toast('เลือกสกิลก่อน', '#ffd75a'); const s = SKILLS[id];
    if ((i === 0) !== !!s.basic) return toast(i === 0 ? 'ช่อง LMB ใช้ได้เฉพาะสกิลโจมตีหลัก' : 'สกิลโจมตีหลักใส่ได้เฉพาะช่อง LMB', '#ff7a6a');
    const cur = save.loadout.indexOf(id); if (cur >= 0 && cur !== i) save.loadout[cur] = save.loadout[i];
    save.loadout[i] = id; UI.skSel = null; hudBuildSkills(); writeSave(); renderPanel();
  },
  lite() { G.lite = !G.lite; save.lite = G.lite; UI.noHD = false; resize(); G.amb = []; FPS.low = -999; writeSave(); renderPanel(); },
  doSwap() {
    if (!inTown()) return; const cls = UI.swap, isNew = !save.alts[cls], ok = switchChar(cls, { name: (UI.create.name || '').trim().slice(0, 12), look: UI.create.look }); if (!ok) return;
    UI.create = null; UI.skSel = null; UI.cpSel = null; UI.build = null; closePanel(); hudBuildSkills(); fxAdd('mcircle', P.x, P.y, 1, { rad: 34, col: CLASSES[cls].col, n: 4, grow: true, fade: true, follow: true, sp: 3 }); fxAdd('ribbon', P.x, P.y, 1, { col: CLASSES[cls].col, c2: '#ffffff' });
    toast((isNew ? 'เริ่มเล่น ' : 'สลับมาเป็น ') + save.name + ' (' + CLASSES[cls].name + ' Lv ' + save.lvl + ')', '#ffe9a0');
  },
  skTab(k) { UI.skTab = k; renderPanel(); },
  cpPick(id) { UI.cpSel = id; renderPanel(); },
  skUp(k) {
    let [id, n] = k.split(':'), did = 0; if (!SKILLS[id] || !CLASSES[save.cls].pool.includes(id)) return;
    for (n = +n; n > 0; n--) { const lv = skillLv(id), c = skillCost(lv); if (lv >= SKILL_MAX || save.souls < c) break; save.souls -= c; save.sk[id] = lv + 1; did++; }
    if (did) { toast(SKILLS[id].name + ' Lv.' + skillLv(id), '#d0b0ff'); writeSave(); } renderPanel();
  },
  cpUp(k) {
    let [id, n] = k.split(':'), did = 0; const d = CP_BY_ID[id]; if (!d || d.cls !== save.cls || cpPoints() < d.need) return;
    for (n = +n; n > 0; n--) { const r = save.cp[id] || 0, c = cpCost(d, r); if (r >= d.max || save.souls < c) break; save.souls -= c; save.cp[id] = r + 1; did++; }
    if (did) { recompute(); toast(d.name + ' แรงก์ ' + save.cp[id], '#d0b0ff'); writeSave(); } renderPanel();
  },
  resetSk() {
    const back = skillSpent() + cpSpent(), c = Math.floor(back * 0.1); if (!back || save.gold < c) return;
    save.gold -= c; save.souls += back; save.sk = {}; save.cp = {}; recompute(); toast('รีเซ็ตสกิลและ passive อาชีพแล้ว คืน ◆ ' + fmt(back), '#ffd75a'); writeSave(); renderPanel();
  },
  auto(r) { save.auto[r] = !save.auto[r]; writeSave(); renderPanel(); },
  qsell(k) {
    if (k.includes('Rare') && UI.qsConfirm !== k) { UI.qsConfirm = k; setTimeout(() => { UI.qsConfirm = null; if (UI.panel) renderPanel(); }, 3000); return renderPanel(); }
    UI.qsConfirm = null; const r = quickSell(k.split(',')); toast(`ขาย ${r.n} ชิ้น ได้ ${fmt(r.gold)} Silver`, '#ffd75a'); UI.sel = null; writeSave(); renderPanel();
  },
  close() { closePanel(); },
  open(k) { openPanel(k); },
  selClass(k) { UI.create.cls = k; renderPanel(); },
  look(v) { const [key, i] = v.split(':'), mk = UI.panel === 'class' || UI.panel === 'swap', L = mk ? UI.create.look : save.look; L[key] = +i; if (!mk) writeSave(); renderPanel(); },
  pickClass() {
    const k = UI.create.cls; save.cls = k; save.name = ((UI.create.name || '').trim().slice(0, 12)) || 'Hero'; save.look = Object.assign({}, UI.create.look); save.wp = {}; const d = WEAPON_BY_CLASS[k][0]; grantWeapon(d.id); save.wid = d.id; save.loadout = CLASSES[k].skills.slice();
    recompute(); P.hp = F.maxHp; writeSave(); closePanel(); toast('ยินดีต้อนรับ ' + CLASSES[k].name + '!', '#ffe9a0'); hudBuildSkills(); if (!saveOk()) toast('เบราว์เซอร์นี้ไม่ให้บันทึกเซฟ ปิดหน้าแล้วข้อมูลจะหาย (ลองปิดโหมดส่วนตัว)', '#ff9a8a'); if (!save.seen) { save.seen = true; writeSave(); ACT.openHelp(); }
  },
  selEq(k) { UI.sel = { w: 'eq', k }; renderPanel(); },
  selWpn() { UI.sel = { w: 'wpn' }; renderPanel(); },
  autoEquip() {
    if (!needTown()) return;
    const all = save.bag.concat(SLOTS.map(x => save.eq[x]).filter(Boolean)); save.eq = {};
    for (const kind of ITEM_KINDS) { const arr = all.filter(i => i.kind === kind).sort((a, b) => itemScore(b) - itemScore(a)); if (kind === 'Ring') { if (arr[0]) save.eq.Ring1 = arr[0]; if (arr[1]) save.eq.Ring2 = arr[1]; } else if (arr[0]) save.eq[kind] = arr[0]; }
    const used = new Set(Object.values(save.eq)); save.bag = all.filter(i => !used.has(i));
    UI.sel = null; recompute(); writeSave(); toast('สวมใส่ชุดที่ดีที่สุดให้แล้ว', '#b8f0c0'); renderPanel();
  },
  unequipAll() {
    if (!needTown()) return; const items = SLOTS.map(x => save.eq[x]).filter(Boolean); if (!items.length) return;
    if (save.bag.length + items.length > BAG_SIZE) return toast('กระเป๋าไม่พอ', '#ff7a6a');
    save.eq = {}; save.bag.push(...items); UI.sel = null; recompute(); writeSave(); renderPanel();
  },
  selBag(k) {
    const id = +k;
    if (UI.sel && UI.sel.w === 'bag' && UI.sel.k === id && UI.panel === 'inv') return ACT.equip(id);
    UI.sel = { w: 'bag', k: id }; renderPanel();
  },
  equip(k) {
    if (!needTown()) return; const it = bagById(+k); if (!it) return;
    const slot = slotOf(it), old = save.eq[slot];
    save.eq[slot] = it; save.bag.splice(save.bag.indexOf(it), 1); if (old) save.bag.push(old);
    UI.sel = null; recompute(); writeSave(); renderPanel();
  },
  unequip(k) { if (!needTown()) return; const it = save.eq[k]; if (!it) return; if (save.bag.length >= BAG_SIZE) return toast('กระเป๋าเต็ม', '#ff7a6a'); delete save.eq[k]; save.bag.push(it); UI.sel = null; recompute(); writeSave(); renderPanel(); },
  discard(k) { if (!needTown()) return; const it = bagById(+k); if (!it) return; save.bag.splice(save.bag.indexOf(it), 1); UI.sel = null; writeSave(); renderPanel(); },
  wequip(k) {
    if (!needTown()) return; const d = WEAPONS[k];
    if (!save.wp[k]) return;
    save.wid = k; recompute(); writeSave(); renderPanel();
  },
  buy(k) { UI.sel = { w: 'shop', k: +k }; renderPanel(); },
  buyok(k) {
    const it = save.shop.find(i => i.id === +k); if (!it || it.sold) return;
    if (save.gold < it.price) return toast('Silver ไม่พอ', '#ff7a6a'); if (save.bag.length >= BAG_SIZE) return toast('กระเป๋าเต็ม', '#ff7a6a');
    save.gold -= it.price; it.sold = true;
    save.bag.push({ id: save.nid++, kind: it.kind, name: it.name, rar: it.rar, lvl: it.lvl, stats: Object.assign({}, it.stats), up: 0, fx: it.fx });
    UI.sel = null; writeSave(); renderPanel();
  },
  sell(k) { const it = bagById(+k); if (!it) return; const p = sellPrice(it); save.bag.splice(save.bag.indexOf(it), 1); save.gold += p; toast('ขาย ' + it.name + ' ได้ ' + fmt(p) + ' Silver', '#ffd75a'); UI.sel = null; writeSave(); renderPanel(); },
  refresh() { const c = save.lvl * 40; if (save.gold < c) return toast('Silver ไม่พอ', '#ff7a6a'); save.gold -= c; genShop(); UI.sel = null; writeSave(); renderPanel(); },
  upgrade() {
    const it = selItem(); if (!it) return;
    if ((it.up || 0) >= MAX_UPGRADE) return; const c = upgradeCost(it); if (save.gold < c) return toast('Silver ไม่พอ', '#ff7a6a');
    save.gold -= c; it.up = (it.up || 0) + 1; toast(it.name + ' +' + it.up, rarityOf(it.rar).col); recompute(); writeSave(); renderPanel();
  },
  doreset() {
    const n = passiveCount(), c = ResetCost(n); if (!n || save.gold < c) return;
    save.gold -= c; save.souls += save.spent; save.spent = 0; save.pass = {}; recompute(); toast('รีเซ็ต passive แล้ว คืนวิญญาณทั้งหมด', '#ffd75a'); writeSave(); renderPanel();
  },
  tostash(k) { const it = bagById(+k); if (!it) return; if (save.stash.length >= STASH_SIZE) return toast('คลังเต็ม', '#ff7a6a'); save.bag.splice(save.bag.indexOf(it), 1); save.stash.push(it); writeSave(); renderPanel(); },
  fromstash(k) { const it = save.stash.find(i => i.id === +k); if (!it) return; if (save.bag.length >= BAG_SIZE) return toast('กระเป๋าเต็ม', '#ff7a6a'); save.stash.splice(save.stash.indexOf(it), 1); save.bag.push(it); writeSave(); renderPanel(); },
  enter(k) { enterDungeon(+k); },
  twPick(k) { UI.twF = clamp((UI.twF || 1) + +k, 1, Math.min(TOWER.floors, (save.tower || 0) + 1)); renderPanel(); },
  twGo() { enterTower(UI.twF || 1); },
  twAgain() { const f = G.tower ? G.tower.from : 1; closePanel(); enterTower(f); },
  smTab(k) { UI.smTab = k; renderPanel(); },
  lockAff(k) { const it = selItem(); if (!it || !it.aff || !it.aff[+k]) return; const a = it.aff[+k]; if (!a[2] && lockN(it) >= it.aff.length - 1) return; a[2] = a[2] ? 0 : 1; writeSave(); renderPanel(); },
  rollStat() { const it = selItem(); if (!it) return; ensureAff(it); if (save.stone < rollCost(it)) return toast('เศษหินศักดิ์สิทธิ์ไม่พอ — หาได้จากหอคอย', '#ff7a6a'); if (rollStats(it)) { recompute(); writeSave(); renderPanel(); } },
  home() { closePanel(); leaveToTown(); },
  askwipe() { UI.confirmReset = true; renderPanel(); setTimeout(() => { UI.confirmReset = false; if (UI.panel === 'cheats') renderPanel(); }, 4000); },
  wipe() { UI.confirmReset = false; UI.create = null; closePanel(); resetSave(); hudBuildSkills(); openPanel('class'); },
};
el('panel').addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (t) { const f = ACT[t.dataset.act]; if (f) f(t.dataset.k); return; }
  if (performance.now() - (UI.openAt || 0) < 450) return; // แตะปุ่มเดียวกับที่เปิดหน้าต่าง
  if (e.target === el('panel') && UI.panel && UI.panel !== 'class' && !['result', 'death', 'tresult'].includes(UI.panel)) closePanel();
});

el('panel').addEventListener('input', e => { if (e.target.id === 'nameInp' && UI.create) UI.create.name = e.target.value; if (e.target.id === 'nameEd') { save.name = e.target.value.trim() || 'Hero'; writeSave(); } });
el('mmbtn').addEventListener('click', () => { el('mmbtn').textContent = el('mmwrap').classList.toggle('min') ? '+' : '–'; });

// ---------- HUD ----------
const hudCache = {};
function setTxt(id, html) { const n = el(id); if (n && hudCache[id] !== html) { hudCache[id] = html; n.innerHTML = html; } }
const TOPMENU = [['Stats', 'status', 'stats'], ['Skills', 'skills', 'skills'], ['Equip', 'inv', 'equip'], ['Weapons', 'weapons', 'weapons'], ['Passives', 'passives', 'passives'], ['Settings', 'cheats', 'settings']];
function buildTopMenu() {
  el('topmenu').innerHTML = TOPMENU.map(([lb, pn, ic]) => `<button class="tm" data-open="${pn}"><img alt="" src="${miscIcon(ic)}"><span>${lb}</span><i class="bd${pn === 'inv' ? ' g' : ''}" id="bd_${pn}"></i></button>`).join('');
  el('topmenu').querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { if (save.cls) togglePanel(b.dataset.open); }));
}
function hudBuildSkills() {
  const act = el('act'); act.innerHTML = '';
  if (!save.cls) return;
  const mk = (cls, id, img, kb, title) => `<div class="rb ${cls}" id="${id}" title="${esc(title)}"><div class="wrap"><img alt="" src="${img}"><span class="lk"></span><div class="cd"></div></div><span class="kb">${kb}</span></div>`;
  let h = '';
  for (let i = 0; i < 4; i++) h += mk('r' + i, 'sk' + i, skillIcon(skillId(i)), [isTouch ? 'ATK' : 'LMB', 'Q', 'E', 'R'][i], SKILLS[skillId(i)].name + ' — ' + SKILLS[skillId(i)].desc);
  h += '<button id="bAuto">' + (isTouch ? 'AUTO' : 'AUTO · Space') + '</button>';
  act.innerHTML = h;
  const sk0 = el('sk0'); sk0.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!uiOpen()) input.mouseDown = true; }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) sk0.addEventListener(t, () => { input.mouseDown = false; });
  for (let i = 1; i < 4; i++) el('sk' + i).addEventListener('pointerdown', ev => { ev.preventDefault(); cast(i); });
  el('bAuto').addEventListener('click', toggleAuto);
}
const mmc = el('mm'), mmx = mmc.getContext('2d');
function drawMinimap() {
  const W = mmc.width, H = mmc.height, town = inTown(), ww = G.world.w, wh = G.world.h, top = town ? 118 : WALL_B;
  mmx.fillStyle = town ? '#0a1a10' : '#0c1028'; mmx.fillRect(0, 0, W, H);
  const s = town ? Math.min(W / ww, H / wh) : Math.min(W / ww, H / (wh - WALL_B)), ox = (W - ww * s) / 2, oy = town ? (H - wh * s) / 2 : (H - (wh - WALL_B) * s) / 2 - WALL_B * s;
  const X = x => Math.round(ox + x * s), Y = y => Math.round(oy + y * s);
  if (town) { mmx.fillStyle = '#4a9a38'; mmx.fillRect(X(0), Y(top), Math.round(ww * s), Math.round((wh - top) * s)); }
  if (town) {
    mmx.fillStyle = '#d4b474'; for (const [x, y, w, h] of [[394, 168, 14, 350], [400, 250, 100, 20], [470, 210, 170, 40], [640, 268, 290, 90]]) mmx.fillRect(X(x), Y(y), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
    mmx.fillStyle = '#3aa8e0'; for (let y = top; y < wh; y += 8) mmx.fillRect(X(riverX(y) - 30), Y(y), Math.max(2, Math.round(60 * s)), Math.max(1, Math.round(8 * s) + 1));
    for (const a of townAlts()) { mmx.fillStyle = CLASSES[a.cls].col; mmx.fillRect(X(a.x) - 1, Y(a.y) - 1, 3, 3); }
    for (const k in TOWN_NPCS) { mmx.fillStyle = k === 'Gate' ? '#b99cff' : k === 'Tower' ? '#4af0e0' : '#ffd86a'; mmx.fillRect(X(TOWN_NPCS[k].x) - 1, Y(TOWN_NPCS[k].y) - 1, 3, 3); }
  } else if (!G.maze) {
    mmx.fillStyle = '#3a6a9a'; mmx.fillRect(X(12), Y(88), Math.round((ww - 24) * s), Math.round((wh - 100) * s)); mmx.strokeStyle = towerCol(G.tower.f); mmx.lineWidth = 1; mmx.beginPath(); mmx.ellipse(X(ww / 2), Y(310), 212 * s, 142 * s, 0, 0, 6.3); mmx.stroke();
    for (const e of G.enemies) if (!e.dead) { mmx.fillStyle = e.elite ? '#ffb030' : '#ff6a5a'; mmx.fillRect(X(e.x) - 1, Y(e.y) - 1, 2, 2); }
  } else {
    for (let i = 0; i < CELLS; i++) {
      const c = i % MC, r = Math.floor(i / MC), x0 = X(c * CW) + 1, y0 = Y(WALL_B + r * CH) + 1, w = X((c + 1) * CW) - x0 - 1, h = Y(WALL_B + (r + 1) * CH) - y0 - 1, v = G.visited[i];
      mmx.fillStyle = v ? '#3a6a9a' : '#1a2248'; mmx.fillRect(x0, y0, w, h);
      if (v) for (const k in G.maze.links[i]) { const d = G.maze.links[i][k]; mmx.fillStyle = '#3a6a9a'; if (d.side) mmx.fillRect(X(d.x) - 2, Y(d.y) - 4, 4, 8); else mmx.fillRect(X(d.x) - 5, Y(d.y) - 1, 10, 5); }
    }
    for (const r of G.rings) { mmx.fillStyle = r.done ? '#5ae0a0' : r.on ? '#ff5a8a' : '#c890ff'; mmx.fillRect(X(r.x) - 3, Y(r.y) - 3, 7, 7); mmx.fillStyle = '#141a3a'; if (!r.done) mmx.fillRect(X(r.x) - 1, Y(r.y) - 1, 3, 3); }
    for (const e of G.enemies) if (!e.dead && (e.boss || e.aggro || cellAt(e.x, e.y) === G.pc)) { mmx.fillStyle = e.boss ? '#ff4aa0' : e.elite ? '#ffb030' : '#ff6a5a'; const q = e.boss ? 6 : 2; mmx.fillRect(X(e.x) - q / 2, Y(e.y) - q / 2, q, q); }
  }
  mmx.fillStyle = '#7dff9a'; mmx.fillRect(X(P.x) - 2, Y(P.y) - 2, 4, 4); mmx.fillStyle = '#fff'; mmx.fillRect(X(P.x) - 1, Y(P.y) - 1, 2, 2);
}
let portraitKey = '', hudAt = 0;
const styCache = {};
function setSty(id, prop, v) { const k = id + prop; if (styCache[k] !== v) { styCache[k] = v; const n = el(id); if (n) n.style[prop] = v; } }
function setCd(id, node, pct) { const v = 'scaleY(' + (Math.round(clamp(pct, 0, 100) / 4) * 0.04).toFixed(2) + ')'; if (node.dataset.v !== v) { node.dataset.v = v; node.style.transform = v; } }
// วัดเฟรมเรต + ลดเอฟเฟกต์อัตโนมัติเมื่อเครื่องไม่ไหว
const FPS = { n: 0, t: 0, v: 60, low: 0 };
function fpsTick(now) {
  FPS.n++; if (!FPS.t) FPS.t = now; const d = now - FPS.t; if (d < 1000) return;
  FPS.v = Math.round(FPS.n * 1000 / d); FPS.n = 0; FPS.t = now; if (d > 2500) return;
  if (!uiOpen() && !document.hidden) { FPS.low = FPS.v < 45 ? FPS.low + 1 : 0; if (FPS.low >= 3 && !G.lite) { if (!UI.noHD) { UI.noHD = true; FPS.low = 0; resize(); } else { G.lite = true; G.amb = []; } } }
}
function hudTick(force) {
  if (!save.cls) return;
  const nowT = performance.now(); if (force !== true && nowT - hudAt < 90) return; hudAt = nowT;
  const town = inTown(), xpP = save.lvl >= MAX_LEVEL ? 100 : save.xp / XpForLevel(save.lvl) * 100;
  setTxt('stName', esc(save.name || 'Hero') + `<span>◎ ${fmt(save.gold)}</span>`);
  setTxt('lvbadge', 'Lv. ' + save.lvl); setTxt('clsname', CLASSES[save.cls].name);
  setSty('hp', 'width', Math.round(P.hp / F.maxHp * 200) / 2 + '%'); setTxt('hptxt', Math.ceil(P.hp) + ' / ' + Math.ceil(F.maxHp));
  setTxt('sptxt', fmt(save.souls) + ` <span class="stn">◈ ${fmt(save.stone)}</span>`);
  { const P0 = CLASSES[save.cls].pool, pts = cpPoints(); setTxt('bd_skills', P0.some(id => skillLv(id) < SKILL_MAX && save.loadout.includes(id) && save.souls >= skillCost(skillLv(id))) || CLASS_PASSIVES[save.cls].some(d => pts >= d.need && (save.cp[d.id] || 0) < d.max && save.souls >= cpCost(d, save.cp[d.id] || 0)) ? '▲' : ''); }
  setSty('xp', 'width', xpP.toFixed(1) + '%'); setTxt('xptxt', 'EXP ' + (save.lvl >= MAX_LEVEL ? 'MAX' : xpP.toFixed(1) + '%'));
  { const w = save.wp[save.wid], wn = w && w.lv < 100 ? w.xp / MasteryXp(w.lv) * 100 : 100; setSty('ms', 'width', wn.toFixed(1) + '%'); setTxt('mstxt', 'Mastery Lv.' + (w ? w.lv : 1) + ' ' + Math.round(wn) + '%'); }
  setTxt('mmloc', town ? 'Soulgate Meadow' : G.tower ? G.zone.name + ' · ชั้น ' + G.tower.f : G.zone.name + ' ' + G.stage); setTxt('mmco', Math.round(P.x / 10) + ', ' + Math.round(P.y / 10));
  setTxt('bd_inv', save.bag.length + '/' + BAG_SIZE); setTxt('bd_passives', specialFree() > 0 ? '+' + specialFree() : '');
  const pk = JSON.stringify(playerDesc(save)); if (pk !== portraitKey) { portraitKey = pk; drawChibiTo(el('portrait'), playerDesc(save), 1, 0, true); }
  el('tE').style.display = town ? '' : 'none';
  const act = el('act'); act.classList.toggle('town', town); el('bAuto').classList.toggle('on', !!G.auto);
  if (town && el('twb').style.display !== 'none') el('twb').style.display = 'none';
  for (const k of ['dinfo', 'leave']) { const v = town ? 'none' : 'block'; if (el(k).style.display !== v) el(k).style.display = v; }
  setTxt('buffs', town ? '' : G.debuffs.map(d => `<div class="bf" title="${d.name}: ${d.desc}"><img alt="" src="${glyphIcon(d.icon, d.col)}"><b>${Math.max(0, Math.ceil(d.until - G.t))}</b></div>`).join(''));
  drawMinimap();
  if (!town) {
    for (let i = 0; i < 4; i++) {
      const s = skillAt(i), d = el('sk' + i); if (!d) continue; const wrap = d.children[0];
      const left = Math.max(0, (G.cd[skillId(i)] || 0) - G.t), len = G.cdLen[skillId(i)] || 1;
      d.classList.toggle('on', i === 0 && input.mouseDown); d.classList.toggle('ready', i > 0 && left <= 0);
      setCd('sk' + i, wrap.children[2], left / len * 100);
    }
    const dn = G.rings.filter(r => r.done).length, act = G.rings.filter(r => r.on && !r.done).reduce((t, r) => t + r.left, 0), bo = G.bossRef && !G.bossRef.dead;
    { const T = G.tower, tb = el('twb'), v = T ? 'flex' : 'none'; if (tb.style.display !== v) tb.style.display = v; if (T) { const can = towerCanSkip(); el('twNext').disabled = !can; setTxt('twNext', T.f >= TOWER.floors ? 'ชั้นสุดท้าย' : `ไปชั้น ${T.f + 1} ▶`); setTxt('twAuto', 'AUTO SKIP: ' + (save.autoSkip ? 'เปิด' : 'ปิด')); el('twAuto').classList.toggle('on', !!save.autoSkip); } }
    if (G.tower) { const T = G.tower, q = Math.max(0, T.next).toFixed(1); setTxt('dtxt', `หอคอย ชั้น ${T.f}/${TOWER.floors} · ออกมาแล้ว ${T.out}/${TOWER.per} · เหลือในสนาม ${towerAlive()}` + (T.out < TOWER.per ? ` · ชุดต่อไป ${q} วิ` : T.left[T.f] > 0 && T.f < TOWER.floors ? ' · กดไปชั้นต่อไปได้' : '')); }
    else setTxt('dtxt', `STAGE ${G.stage} · ` + (bo ? 'กำจัดบอส!' : `วงแหวนเวท ${dn}/${RINGS}` + (act ? ` · มอนจากวงเหลือ ${act}` : dn < RINGS ? ' · ตามหาวงแหวน' : '')));
    const b = G.bossRef, bx = el('boss');
    if (b && !b.dead) { bx.style.display = 'block'; el('bname').textContent = b.name; el('bhp').style.width = (b.hp / b.max * 100) + '%'; } else bx.style.display = 'none';
  }
  setTxt('fps', FPS.v + ' FPS'); const d = new Date(); setTxt('clk', String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
}
el('twNext').addEventListener('click', () => { towerNext(); hudTick(true); });
el('twAuto').addEventListener('click', () => { save.autoSkip = !save.autoSkip; writeSave(); hudTick(true); });
el('leave').addEventListener('click', () => {
  const b = el('leave');
  if (b.dataset.sure) { delete b.dataset.sure; b.textContent = 'ออกจากดันเจียน'; leaveToTown(); }
  else { b.dataset.sure = '1'; b.textContent = 'กดอีกครั้งเพื่อออก'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'ออกจากดันเจียน'; }, 2500); }
});
drawLog();

// ---------- อินพุต ----------
function interact() {
  if (!inTown() || uiOpen()) return false;
  const k = nearNpc(); if (!k) return false;
  if (k.startsWith('alt:')) { const cls = k.slice(4); UI.swap = cls; UI.create = { cls, name: '', look: { hair: 0, hc: CLASS_ORDER.indexOf(cls), skin: 0 } }; openPanel('swap'); return true; }
  openPanel(TOWN_NPCS[k].panel); return true;
}
window.addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.repeat && ['KeyI', 'KeyK', 'KeyP', 'KeyC', 'KeyL', 'Escape'].includes(e.code)) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!save.cls) return;
  if (e.code === 'Escape') { if (UI.panel && !['class', 'result', 'death', 'tresult'].includes(UI.panel)) closePanel(); return; }
  if (e.code === 'KeyI') { if (!['result', 'death', 'tresult'].includes(UI.panel)) togglePanel('inv'); return; }
  if (e.code === 'KeyC') { if (!['result', 'death', 'tresult'].includes(UI.panel)) togglePanel('status'); return; }
  if (e.code === 'KeyL') { if (!['result', 'death', 'tresult'].includes(UI.panel)) togglePanel('skills'); return; }
  if (e.code === 'KeyK') { if (!['result', 'death', 'tresult'].includes(UI.panel)) togglePanel('weapons'); return; }
  if (e.code === 'KeyP') { if (!['result', 'death', 'tresult'].includes(UI.panel)) togglePanel('passives'); return; }
  if (uiOpen()) return;
  input.keys[e.code] = true;
  if (e.code === 'KeyE') { if (inTown()) interact(); else cast(2); }
  else if (e.code === 'KeyQ') cast(1); else if (e.code === 'KeyR') cast(3); else if (e.code === 'Space') { if (!e.repeat) toggleAuto(); }
});
window.addEventListener('keyup', e => { input.keys[e.code] = false; });
window.addEventListener('blur', () => { input.keys = {}; input.mouseDown = false; });
function canvasPos(ev) { const r = cv.getBoundingClientRect(); input.mx = (ev.clientX - r.left) / r.width * VIEW_W; input.my = (ev.clientY - r.top) / r.height * VIEW_H; }
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvasPos(e); });
cv.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return; canvasPos(e);
  if (uiOpen() || !save.cls) return;
  if (inTown()) { const k = nearNpc(), wx = input.mx + G.cam.x, wy = input.my + G.cam.y; if (k) { const n = k.startsWith('alt:') ? townAlts().find(a => a.key === k) : TOWN_NPCS[k]; if (n && Math.hypot(n.x - wx, n.y - 18 - wy) < 28) interact(); } }
  else input.mouseDown = true;
});
window.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') input.mouseDown = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---- ทัช ----
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) {
  document.body.classList.add('touch'); input.touchAim = true;
  const stick = el('stick'), knob = el('knob'); let sid = null;
  const move = ev => { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = ev.clientX - cx, dy = ev.clientY - cy; if (ROT) [dx, dy] = [dy, -dx]; const m = Math.hypot(dx, dy), max = 48; if (m > max) { dx = dx / m * max; dy = dy / m * max; } knob.style.transform = `translate(${dx}px,${dy}px)`; input.stick.x = dx / max; input.stick.y = dy / max; };
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); move(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === sid) move(e); });
  const end = e => { if (e.pointerId === sid) { sid = null; knob.style.transform = ''; input.stick.x = input.stick.y = 0; } };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  el('tE').addEventListener('pointerdown', e => { e.preventDefault(); interact(); });
}

// ---------- ขนาดแคนวาส ----------
let ROT = false; // มือถือถือแนวตั้ง: หมุนทั้งเกม 90° ให้เป็นแนวนอนเสมอ
function resize() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return; // คีย์บอร์ดเปิดอยู่
  const st = el('stage'), iw = window.innerWidth, ih = window.innerHeight;
  ROT = isTouch && ih > iw; const w = ROT ? ih : iw, h = ROT ? iw : ih;
  st.classList.toggle('rot', ROT); st.style.width = w + 'px'; st.style.height = h + 'px';
  // ภาพเต็มจอ: ขยายพื้นที่มองเห็นตามสัดส่วนจอ แทนการเหลือขอบ
  const small = h < 500, s = Math.max(h / (small ? 300 : 360), w / 900);
  VIEW_W = Math.ceil(w / s); VIEW_H = Math.ceil(h / s); G.over = small ? Math.round(46 + el('hud').offsetTop / s) : 0; // เผื่อที่ให้ HUD ด้านบนไม่บังตัวละคร
  RS = G.lite || UI.noHD ? 1 : 2; if (cv.width !== VIEW_W * RS || cv.height !== VIEW_H * RS) { cv.width = VIEW_W * RS; cv.height = VIEW_H * RS; vignette = null; G.amb = []; G.snap = true; }
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
}
for (const [t, ev] of [[window, 'pagehide'], [document, 'visibilitychange']]) t.addEventListener(ev, () => { if (save && save.cls && (ev === 'pagehide' || document.hidden)) writeSave(); });
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
document.addEventListener('focusout', () => setTimeout(resize, 300));
window.addEventListener('resize', resize);

// ---------- เริ่มเกม ----------
function boot() {
  save = loadSave(); G.lite = !!save.lite; recompute(); if (save.cls) writeSave(); P.hp = F.maxHp;
  buildTopMenu(); hudBuildSkills(); resize(); enterTown();
  if (!save.cls) openPanel('class');
  let last = performance.now();
  function frame(now) {
    fpsTick(now);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (warmQ.length) warmStep(); if (save.cls && !uiOpen()) update(dt); else if (!save.cls) G.t += dt;
      document.body.classList.toggle('nochar', !save.cls); if (!uiOpen() || now - (G.lastDraw || 0) > 120) { G.lastDraw = now; render(); hudTick(); }
    } catch (err) { console.error(err); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
let booted = false;
function startOnce() { if (booted) return; booted = true; boot(); }
if (document.fonts && document.fonts.load) { Promise.race([document.fonts.load('700 12px "Noto Sans Thai"'), new Promise(r => setTimeout(r, 1200))]).then(startOnce, startOnce); setTimeout(startOnce, 1500); } else startOnce();

// ---------- แบนเนอร์บอส ----------
function showBanner(title, sub) {
  const b = el('banner'); if (!b) return;
  b.innerHTML = `<small>${esc(sub)}</small><div>${esc(title)}</div>`; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
