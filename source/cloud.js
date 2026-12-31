// ===================== ล็อกอินและเซฟออนไลน์ (ใช้เฉพาะเวอร์ชันบนเว็บของเกมเอง) =====================
// เซฟในเครื่องยังเป็นตัวหลักเสมอ เล่นออฟไลน์/Guest ได้ ออนไลน์เป็นสำเนาที่ส่งขึ้นเมื่อมีอะไรเปลี่ยน
// meta = เครื่องนี้ซิงก์กับบัญชีไหน (uid) รุ่นไหน (rev) เนื้อหาอะไร (h) ใช้ตัดสินว่าใครใหม่กว่า
const CL_WEB = typeof window !== 'undefined' && !!window.SG_WEB, CL_KEY = 'soulgate-cloud', CL_EVERY = 90000;
const CL = { st: CL_WEB ? 'load' : 'off', user: null, msg: '', meta: {}, busy: false, conf: null, last: 0, scene: '', hid: 0, want: false, del: false, t0: Date.now() };
try { CL.meta = JSON.parse(localStorage.getItem(CL_KEY)) || {}; } catch (e) { CL.meta = {}; }
function clMeta(m) { CL.meta = m; try { localStorage.setItem(CL_KEY, JSON.stringify(m)); } catch (e) { /* storage ถูกบล็อก */ } }
// ลายนิ้วมือของเนื้อหาเซฟ ไม่นับค่าที่เป็นของเครื่องหรือสุ่มใหม่เองได้
const CL_SKIP = new Set(['id', 'nid', 'shop', 'shopBr', 'lite', 'zoom', 'seen']);
function clHash(s) {
  const flat = v => (Array.isArray(v) ? '[' + v.map(flat).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => !CL_SKIP.has(k) && v[k] !== undefined).sort().map(k => k + ':' + flat(v[k])).join() + '}' : JSON.stringify(v));
  const t = flat(s); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const clDirty = () => !!save.cls && !(CL.user && CL.meta.uid === CL.user.uid && clHash(save) === CL.meta.h);
function clSet(st, msg) { CL.st = st; CL.msg = msg || ''; if (['cheats', 'class', 'cloud'].includes(UI.panel) && document.activeElement?.id !== 'nameInp') renderPanel(); }
function clErr(e) {
  const c = String((e && e.code) || e), T = { 'auth/unauthorized-domain': 'ยังไม่ได้เพิ่มชื่อเว็บนี้ใน Authorized domains ของ Firebase', 'auth/operation-not-allowed': 'ยังไม่ได้เปิดล็อกอินด้วย Google ใน Firebase', 'auth/configuration-not-found': 'ยังไม่ได้เปิดระบบ Authentication ใน Firebase', 'auth/popup-blocked': 'เบราว์เซอร์บล็อกหน้าต่างล็อกอิน อนุญาตป๊อปอัปแล้วลองใหม่', 'auth/network-request-failed': 'ต่ออินเทอร์เน็ตไม่ได้', 'permission-denied': 'Firestore ไม่อนุญาต ตรวจกฎ (Rules) ใน Firebase', 'not-found': 'ยังไม่ได้สร้างฐานข้อมูล Firestore', unavailable: 'ต่อเซิร์ฟเวอร์ไม่ได้ จะลองใหม่เอง' };
  return T[c] || T[c.replace('firestore/', '')] || 'เชื่อมต่อไม่สำเร็จ จะลองใหม่เอง (' + c.slice(0, 60) + ')';
}
const clInApp = () => /\bLine\/|FBAN|FBAV|Instagram|Messenger|TikTok|musical_ly/i.test(navigator.userAgent);
// ---------- ส่งขึ้น ----------
async function clPush(force) {
  const u = CL.user; if (!u || CL.busy || CL.conf || !save.cls || (CL.meta.uid && CL.meta.uid !== u.uid)) return false; const h = clHash(save); if (!force && h === CL.meta.h) return true;
  CL.busy = true; CL.last = Date.now(); clSet('sync'); let clash = false;
  try {
    writeSave(); const d = { name: save.name || 'Hero', cls: save.cls, lvl: save.lvl, at: Date.now() }; d.code = await encodeSave(); if (CL.user !== u) return false;
    const r = await SGFB.put(u.uid, CL.meta.rev || 0, d); if (CL.user !== u) return false;
    if (r.conflict) clash = true; else { clMeta({ uid: u.uid, rev: r.rev, h, lat: d.at }); clSet('ok'); return true; }
  } catch (e) { if (CL.user === u) clSet('err', clErr(e)); } finally { CL.busy = false; }
  if (clash) await clSync(); return false;
}
// ---------- เทียบกับออนไลน์ ----------
async function clSync() {
  const u = CL.user; if (!u || CL.busy || CL.conf) return; if (save.cls && !inTown()) { CL.want = true; return; } CL.want = false; CL.busy = true; CL.last = Date.now(); clSet('sync'); let next = null;
  try {
    const d = await SGFB.get(u.uid); if (CL.user !== u) return; const mine = CL.meta.uid === u.uid;
    if (!d) { if (!save.cls) { clMeta({ uid: u.uid, rev: 0 }); clSet('ok'); } else if (CL.meta.uid && !mine) { CL.conf = { rev: 0, s: null }; next = clAsk; } else { clMeta({ uid: u.uid, rev: 0 }); next = () => clPush(true); } }
    else {
      let s; try { s = await decodeSave(d.code); } catch (e) { clSet('err', 'อ่านเซฟออนไลน์ไม่ได้ จึงยังไม่เขียนทับ'); return; } if (CL.user !== u) return;
      if (!save.cls) clTake(s, d.rev);
      else if (clHash(s) === clHash(save)) { clMeta({ uid: u.uid, rev: d.rev, h: clHash(save), lat: d.at }); clSet('ok'); }
      else if (mine && d.rev === CL.meta.rev) next = () => clPush(true);
      else if (!clDirty() && inTown()) clTake(s, d.rev);
      else { CL.conf = { rev: d.rev, s, at: d.at }; next = clAsk; }
    }
  } catch (e) { if (CL.user === u) clSet('err', clErr(e)); } finally { CL.busy = false; }
  if (next) await next();
}
function clTake(s, rev) { if (save.cls) { s.lite = save.lite; s.zoom = save.zoom; } CL.conf = null; applySave(s); clMeta({ uid: CL.user.uid, rev, h: clHash(save), lat: Date.now() }); clSet('ok'); }
function clAsk() { clSet('conf'); if (inTown() && (!UI.panel || ['cheats', 'cloud', 'class'].includes(UI.panel))) openPanel('cloud'); }
// ---------- จังหวะซิงก์ ----------
function clTick() {
  if (!CL_WEB || !booted) return;
  if (!CL.init) {
    if (!window.SGFB) { if (CL.st === 'load' && Date.now() - CL.t0 > 12000) clSet('dead', 'โหลดระบบล็อกอินไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดเกมใหม่'); return; } CL.init = true;
    SGFB.onUser(u => { if (u && CL.user && u.uid === CL.user.uid) return; CL.user = u; CL.conf = null; CL.busy = false; CL.del = false; if (UI.panel === 'cloud') closePanel(); if (u) clSync(); else clSet('out', CL.msg); }); return;
  }
  if (!CL.user || document.hidden) return; const town = save.cls && inTown(), back = town && CL.scene === 'x'; CL.scene = town ? 't' : 'x';
  if (CL.conf) { if (back || (town && CL.st !== 'conf')) clAsk(); return; } if (CL.busy) return;
  if (CL.want) { if (town) clSync(); return; } if (CL.st === 'err') { if (Date.now() - CL.last > 30000) clSync(); return; }
  if (save.cls && (back ? Date.now() - CL.last > 15000 : Date.now() - CL.last > CL_EVERY) && clDirty()) clPush();
}
if (CL_WEB) {
  setInterval(clTick, 1000);
  document.addEventListener('visibilitychange', () => { if (!CL.user) return; if (document.hidden) { CL.hid = Date.now(); if (clDirty()) clPush(); } else if (Date.now() - CL.hid > 30000) clSync(); });
  const h = HELP.map(x => x[1]); HELP.forEach((x, i) => { x[1] = () => h[i]().map(r => (r[0] === 'สำรองเซฟ' ? ['เก็บเซฟ', 'ล็อกอินที่ Settings เพื่อเก็บเซฟออนไลน์และเล่นต่อบนเครื่องอื่น หรือคัดลอกรหัสเซฟเก็บไว้เอง'] : r)); });
}
// ---------- หน้าจอ ----------
const clWhen = t => { if (!t) return 'ไม่ทราบเวลา'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'เมื่อสักครู่' : m < 60 ? m + ' นาทีที่แล้ว' : m < 1440 ? Math.floor(m / 60) + ' ชั่วโมงที่แล้ว' : Math.floor(m / 1440) + ' วันที่แล้ว'; };
const clBtn = () => (CL_WEB && !CL.user ? `<button class="btn" data-act="clLogin" ${CL.st === 'out' ? '' : 'disabled'}>${CL.st === 'load' ? 'กำลังเตรียมล็อกอิน…' : 'ล็อกอินด้วย Google'}</button>` : '');
const clNote = () => (CL_WEB && CL.msg ? `<p class="note" role="status" style="color:#b03a10">${esc(CL.msg)}</p>` : CL.user && CL.st === 'sync' && !save.cls ? '<p class="note" role="status">กำลังตรวจเซฟออนไลน์…</p>' : '');
function clBox() {
  if (!CL_WEB) return ''; const u = CL.user;
  if (!u) return `<div class="sec">บัญชีและเซฟออนไลน์</div><p class="note">ล็อกอินเพื่อเก็บเซฟออนไลน์ แล้วเล่นต่อบนเครื่องอื่นได้ ไม่ล็อกอินก็เล่นได้ตามปกติ</p>${clNote()}<div class="acts" style="margin:0 0 12px">${clBtn()}<a class="btn grey" href="privacy.html" target="_blank" rel="noopener" style="text-decoration:none">ความเป็นส่วนตัว</a></div>`;
  const st = CL.st === 'sync' ? 'กำลังซิงก์…' : CL.st === 'conf' ? 'รอเลือกว่าจะใช้เซฟไหน' : CL.st === 'err' ? 'ยังซิงก์ไม่ได้ เซฟยังอยู่ในเครื่องนี้' : clDirty() ? 'มีความคืบหน้าใหม่ รอส่งขึ้น' : CL.meta.lat ? 'เซฟออนไลน์ล่าสุด ' + clWhen(CL.meta.lat) : 'พร้อมใช้';
  return `<div class="sec">บัญชีและเซฟออนไลน์</div><p class="note"><b>${esc(u.name)}</b>${u.email && u.email !== u.name ? ' · ' + esc(u.email) : ''}<br>${st}</p>${clNote()}<div class="acts" style="margin:0 0 12px">${CL.conf ? '<button class="btn gold" data-act="clAsk">เลือกเซฟ</button>' : `<button class="btn gold" data-act="clNow" ${CL.busy ? 'disabled' : ''}>ซิงก์ตอนนี้</button>`}<button class="btn grey" data-act="clOut">ออกจากระบบ</button><button class="btn grey" data-act="clDel">${CL.del ? 'กดอีกครั้งเพื่อลบถาวร' : 'ลบบัญชีและเซฟออนไลน์'}</button><a class="btn grey" href="privacy.html" target="_blank" rel="noopener" style="text-decoration:none">ความเป็นส่วนตัว</a></div>`;
}
RENDER.cloud = () => {
  const c = CL.conf; if (!c) return win('เซฟออนไลน์', '<p class="note">ไม่มีอะไรต้องเลือกแล้ว</p>', null, 'mid');
  const box = (t, s, when, act, lab) => `<div><div class="sec">${t}</div><div class="detail" style="min-height:0">${s ? `<b>${esc(s.name || 'Hero')} · ${CLASSES[s.cls].name} Lv ${s.lvl}</b>${Object.values(s.alts || {}).filter(a => a && a.cls).map(a => `<br>${CLASSES[a.cls].name} Lv ${a.lvl}`).join('')}<br>Silver ${fmt(s.gold)} · หอคอยชั้น ${s.tower || 0}<br>${when}` : '<b>ยังไม่มีเซฟ</b><br>เริ่มเล่นใหม่ด้วยบัญชีนี้'}</div><div class="acts"><button class="btn gold" data-act="${act}">${lab}</button></div></div>`;
  return win('เลือกเซฟที่จะเล่นต่อ', `<p class="note">${c.s ? 'เซฟในเครื่องนี้กับเซฟออนไลน์ไม่ตรงกัน <b>เซฟที่ไม่ได้เลือกจะถูกแทนที่</b> ถ้าอยากเก็บทั้งคู่ คัดลอกรหัสเซฟเครื่องนี้ไว้ก่อน' : 'เซฟในเครื่องนี้เคยผูกกับอีกบัญชีหนึ่ง จะเอามาใช้กับบัญชีนี้ไหม'}</p><div class="sio">${box('เครื่องนี้', save, c.s ? 'กำลังเล่นอยู่' : '', 'clKeep', 'ใช้เซฟเครื่องนี้')}${box('ออนไลน์', c.s, 'บันทึก' + clWhen(c.at), 'clUse', c.s ? 'ใช้เซฟออนไลน์' : 'เริ่มใหม่')}</div><div class="acts"><button class="btn grey" data-act="openSave">คัดลอกรหัสเซฟเครื่องนี้</button></div>`, null, 'mid');
};
Object.assign(ACT, {
  clLogin() {
    if (!window.SGFB || CL.user) return; if (clInApp()) { clSet('out', 'Google ไม่ให้ล็อกอินในแอปนี้ เปิดลิงก์เกมใน Safari หรือ Chrome แล้วลองใหม่'); return; }
    CL.msg = ''; SGFB.login().catch(e => { if (!/popup-closed|cancelled-popup|user-cancelled/.test(e.code || '')) clSet('out', clErr(e)); });
  },
  clNow() { if (!inTown()) { clPush(true); return; } clSync(); }, clAsk() { openPanel('cloud'); },
  async clOut() { if (!CL.conf && clDirty()) await clPush(); CL.msg = ''; await SGFB.logout(); toast('ออกจากระบบแล้ว เซฟยังอยู่ในเครื่องนี้', '#ffe9a0'); },
  clDel() {
    if (!CL.del) { CL.del = true; renderPanel(); setTimeout(() => { if (CL.del) { CL.del = false; if (UI.panel === 'cheats') renderPanel(); } }, 5000); return; }
    CL.del = false; CL.busy = true; clMeta({}); SGFB.wipe(CL.user.uid).then(ok => { CL.busy = false; clSet('out', ok ? '' : 'ลบเซฟออนไลน์แล้ว แต่ Google ขอให้ยืนยันตัวก่อนลบบัญชี ล็อกอินใหม่แล้วกดลบอีกครั้ง'); if (ok) toast('ลบบัญชีและเซฟออนไลน์แล้ว เซฟในเครื่องยังอยู่', '#ffe9a0'); }, e => { CL.busy = false; clSet('err', clErr(e)); });
  },
  clKeep() { const c = CL.conf; if (!c || !CL.user) return; CL.conf = null; clMeta({ uid: CL.user.uid, rev: c.rev }); closePanel(); clPush(true).then(ok => { if (ok) toast('ใช้เซฟเครื่องนี้ และส่งขึ้นออนไลน์แล้ว', '#a0ffd0'); }); },
  clUse() { const c = CL.conf; if (!c || !CL.user) return; if (c.s) { closePanel(); clTake(c.s, c.rev); return; } CL.conf = null; clMeta({ uid: CL.user.uid, rev: 0 }); ACT.wipe(); clSet('ok'); },
});
