// ===================== เวอร์ชันผู้เล่นจริง: สำรอง/กู้คืนเซฟ + คู่มือผู้เล่นใหม่ =====================
const GAME_VER = '1.1';
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pipe = async (u8, tr) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(tr)).arrayBuffer());
async function encodeSave() {
  const raw = new TextEncoder().encode(JSON.stringify(save));
  if (typeof CompressionStream !== 'undefined') try { return 'SG2.' + b64(await pipe(raw, new CompressionStream('gzip'))) + '.END'; } catch (e) { /* ใช้แบบไม่บีบอัด */ }
  return 'SG1.' + b64(raw) + '.END';
}
async function decodeSave(txt) { // คืนเซฟที่ตรวจแล้ว หรือโยน Error พร้อมข้อความ
  const t = String(txt || '').replace(/\s+/g, ''), m = /(SG[12])\.([A-Za-z0-9+/=]+)\.END/.exec(t);
  if (!t) throw Error('ยังไม่ได้วางรหัส'); if (t.length > 400000) throw Error('รหัสยาวผิดปกติ');
  if (!m) throw Error(/SG[12]\./.test(t) ? 'รหัสไม่ครบ คัดลอกให้ถึงคำว่า .END' : 'ไม่ใช่รหัสเซฟของ Soulgate');
  let u; try { u = unb64(m[2]); if (m[1] === 'SG2') { if (typeof DecompressionStream === 'undefined') throw 0; u = await pipe(u, new DecompressionStream('gzip')); } } catch (e) { throw Error('อ่านรหัสไม่ได้ รหัสอาจเสียหายหรือเบราว์เซอร์เก่าเกินไป'); }
  let o; try { o = JSON.parse(new TextDecoder().decode(u)); } catch (e) { throw Error('รหัสเสียหาย'); }
  const c = cleanSave(o); if (!c) throw Error('ไม่พบข้อมูลตัวละครในรหัสนี้'); return c;
}
// รหัสอาจมาจากคนอื่น: สร้างเซฟใหม่จากเฉพาะช่องที่รู้จักและชนิดข้อมูลที่ถูกต้องเท่านั้น
function cleanSave(o) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []), has = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? clamp(v, lo, hi) : d), int = (v, lo, hi, d) => Math.floor(num(v, lo, hi, d));
  const str = (v, d) => (typeof v === 'string' ? v.replace(/[<>&"'`]/g, '').trim().slice(0, 40) : '') || d;
  const nmap = (v, ok, lo, hi, whole) => { const r = {}; v = obj(v); for (const k in v) if (ok(k) && typeof v[k] === 'number' && isFinite(v[k])) r[k] = whole ? int(v[k], lo, hi, lo) : num(v[k], lo, hi, lo); return r; };
  const flags = (v, ok) => { const r = {}; v = obj(v); for (const k in v) if (ok(k) && v[k]) r[k] = true; return r; };
  let nid = 1; const stat = k => has(STAT_INFO, k);
  const item = i => {
    i = obj(i); if (!ITEM_KINDS.includes(i.kind) || !RARITIES.some(r => r.name === i.rar)) return null;
    const r = { id: nid++, kind: i.kind, name: str(i.name, i.kind), rar: i.rar, lvl: int(i.lvl, 1, 200, 1), stats: nmap(i.stats, stat, -1e5, 1e5), up: int(i.up, 0, MAX_UPGRADE, 0) };
    const fx = nmap(i.fx, k => has(FX_DESC, k), 0, 1000); if (Object.keys(fx).length) r.fx = fx;
    const aff = arr(i.aff).filter(a => Array.isArray(a) && AFFIXES.some(q => q[0] === a[0]) && typeof a[1] === 'number' && isFinite(a[1])).slice(0, 4).map(a => [a[0], num(a[1], -1e5, 1e5, 0), a[2] ? 1 : 0]);
    if (i.base && aff.length) { r.base = nmap(i.base, stat, -1e5, 1e5); r.aff = aff; } return r;
  };
  const char = s => {
    s = obj(s); if (!has(CLASSES, s.cls)) return null; const n = newSave(), c = s.cls, mine = k => has(WEAPONS, k) && WEAPONS[k].cls === c, look = obj(s.look);
    const r = { cls: c, name: str(s.name, 'Hero').slice(0, 12), lvl: int(s.lvl, 1, MAX_LEVEL, 1), xp: num(s.xp, 0, 1e9, 0), souls: int(s.souls, 0, 1e12, 0), spent: int(s.spent, 0, 1e12, 0), sk: nmap(s.sk, k => CLASSES[c].pool.includes(k), 1, SKILL_MAX, true), cp: {}, pity: int(s.pity, 0, 1000, 0),
      look: { hair: int(look.hair, 0, HAIR_STYLE_NAMES.length - 1, 0), hc: int(look.hc, 0, HAIR_COLORS.length - 1, 0), skin: int(look.skin, 0, SKIN_TONES.length - 1, 0) }, loadout: arr(s.loadout).slice(0, 4),
      pass: flags(s.pass, k => has(PBY_ID, k)), cleared: flags(s.cleared, k => /^\d+$/.test(k) && +k >= 1 && +k <= STAGES), eq: {}, bag: arr(s.bag).slice(0, BAG_SIZE).map(item).filter(Boolean), wp: {}, wid: null, shop: null, shopBr: 0, stone: int(s.stone, 0, 1e9, 0), tower: int(s.tower, 0, 100, 0) };
    for (const d of CLASS_PASSIVES[c]) { const v = int(obj(s.cp)[d.id], 0, d.max, 0); if (v) r.cp[d.id] = v; }
    for (const q of SLOTS) { const it = item(obj(s.eq)[q]); if (it && (it.kind === q || (it.kind === 'Ring' && q.startsWith('Ring')))) r.eq[q] = it; }
    const wp = obj(s.wp); for (const k in wp) if (mine(k)) r.wp[k] = { lv: int(obj(wp[k]).lv, 1, 100, 1), xp: num(obj(wp[k]).xp, 0, 1e9, 0) };
    const d0 = WEAPON_BY_CLASS[c][0].id; if (!Object.keys(r.wp).length) r.wp[d0] = { lv: 1, xp: 0 }; r.wid = typeof s.wid === 'string' && r.wp[s.wid] ? s.wid : Object.keys(r.wp)[0];
    for (const k of CHAR_KEYS) if (r[k] === undefined) r[k] = n[k]; ensureLoadout(r); return r;
  };
  o = obj(o); const me = char(o); if (!me) return null;
  const r = Object.assign(newSave(), me, { gold: int(o.gold, 0, 1e12, 0), stash: arr(o.stash).slice(0, STASH_SIZE).map(item).filter(Boolean), autoSkip: !!o.autoSkip, lite: !!o.lite, seen: true });
  for (const k in r.auto) r.auto[k] = !!obj(o.auto)[k];
  for (const c of CLASS_ORDER) if (c !== me.cls) { const a = char(obj(o.alts)[c]); if (a && a.cls === c) r.alts[c] = a; }
  r.nid = nid; return r;
}
async function copyText(t, ta) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* ลองวิธีเก่า */ }
  try { ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); return document.execCommand('copy'); } catch (e) { return false; }
}
function applySave(s) { save = s; UI.imp = null; UI.impTxt = ''; UI.saveCode = ''; UI.create = null; G.cd = {}; G.cdLen = {}; G.lite = !!s.lite; recompute(); UI.panel = null; closePanel(); enterTown(); hudBuildSkills(); P.hp = F.maxHp; writeSave(); hudTick(true); toast('กู้คืนเซฟแล้ว ยินดีต้อนรับกลับ ' + s.name, '#a0ffd0'); }
const saveOk = () => { try { localStorage.setItem('sg-test', '1'); localStorage.removeItem('sg-test'); return true; } catch (e) { return false; } };

const HELP = [
  ['เริ่มเล่น', () => [[isTouch ? 'เดิน' : 'ควบคุม', isTouch ? 'ลากวงกลมมุมซ้ายล่าง' : 'WASD เดิน · คลิกซ้ายโจมตี · Q E R ใช้สกิล · E คุยกับ NPC'], [isTouch ? 'ต่อสู้' : 'AUTO', isTouch ? 'กดปุ่มใหญ่ค้างเพื่อโจมตี ปุ่มเล็ก 3 ปุ่มคือสกิล เปิด AUTO ให้ตีเองได้' : 'กด Space ให้ตัวละครโจมตีเอง'], ['เข้าดันเจียน', `เดินตามลูกศรไปที่ Dungeon Gate ทางเหนือของเมือง แล้วกด ${isTouch ? 'USE' : 'E'}`], ['เรียกบอส', 'ในเขาวงกตมีวงแหวนเวท 5 วง เหยียบแล้วกำจัดมอนที่ออกมาให้ครบทุกวง บอสจะเกิด']]],
  ['เก่งขึ้นยังไง', () => [['◆ วิญญาณ', 'ได้จากมอนทุกตัว ใช้อัปสกิล และ Passive อาชีพ ในหน้า Skills'], ['สกิล', 'เปลี่ยนได้ตลอดในหน้า Skills ทุกสกิลใช้ได้ตั้งแต่เริ่ม ลองผสมดู'], ['ของสวมใส่', 'ใส่ในหน้า Equip แล้วใช้ Silver อัปเกรดที่ช่างตีเหล็ก (Smith)'], ['อาวุธ', 'ดรอปจากบอสทุกตัว ยิ่งใช้ยิ่งเก่ง (Mastery)'], ['Passives', 'ชนะบอสแต่ละด่านครั้งแรกได้วิญญาณพิเศษ 1 เม็ด ใช้เปิดโหนด 1 โหนด']]],
  ['ฟาร์มและเซฟ', () => [['หอคอย 100 ชั้น', 'อยู่เหนือช่างตีเหล็ก ฟาร์มเงิน วิญญาณ และเศษหิน ◈ ตายแล้วของไม่หาย'], ['◈ เศษหินศักดิ์สิทธิ์', 'โรลสเตตไอเทมใหม่ที่ช่างตีเหล็ก ล็อกสเตตที่ชอบไว้ได้'], ['เปลี่ยนอาชีพ', 'คุยกับอีก 2 คนที่ยืนในเมือง เงินกับคลังใช้ร่วมกัน'], ['สำรองเซฟ', 'เซฟอยู่ในเบราว์เซอร์นี้เท่านั้น คัดลอกรหัสเซฟเก็บไว้ได้ที่ Settings']]],
];
Object.assign(RENDER, {
  help() {
    const n = clamp(UI.helpPg || 0, 0, HELP.length - 1), last = n === HELP.length - 1;
    return win('วิธีเล่น', `<div class="tabs2">${HELP.map((h, i) => `<button class="chip${i === n ? ' on' : ''}" data-act="helpPg" data-k="${i}">${h[0]}</button>`).join('')}</div><dl class="hlp">${HELP[n][1]().map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="acts stickb">${last ? '<button class="btn gold" data-act="close">เริ่มเล่น</button>' : `<button class="btn gold" data-act="helpPg" data-k="${n + 1}">ถัดไป</button><button class="btn grey" data-act="close">ข้าม</button>`}</div>`, null, 'mid');
  },
  saveio() {
    const im = UI.imp, chars = s => [s, ...Object.values(s.alts)].map(c => `${esc(c.name)} · ${CLASSES[c.cls].name} Lv ${c.lvl}`).join('<br>');
    const out = save.cls ? `<div><div class="sec">สำรองเซฟ</div><p class="note">คัดลอกรหัสไปเก็บในโน้ตหรือแชตของตัวเอง รหัสเก็บทุกอาชีพ ของ และเงิน ณ ตอนนี้</p><textarea id="saveOut" class="codebox" readonly aria-label="รหัสเซฟ">${UI.saveCode || 'กำลังสร้างรหัส…'}</textarea><div class="acts"><button class="btn gold" data-act="saveCopy" ${UI.saveCode ? '' : 'disabled'}>คัดลอกรหัส</button></div></div>` : '';
    const inn = `<div><div class="sec">กู้คืนเซฟ</div>${im ? `<div class="detail" style="min-height:0"><b>พบเซฟนี้</b><br>${chars(im)}<br>Silver ${fmt(im.gold)}</div><p class="note">${save.cls ? '<b>เซฟปัจจุบันในเครื่องนี้จะถูกแทนที่ทั้งหมด</b> ถ้ายังอยากเก็บไว้ให้คัดลอกรหัสก่อน' : 'พร้อมเล่นต่อจากเซฟนี้'}</p><div class="acts"><button class="btn gold" data-act="impGo">ใช้เซฟนี้</button><button class="btn grey" data-act="impNo">ยกเลิก</button></div>` : `<p class="note">วางรหัสเซฟจากเครื่องเดิมลงในช่องนี้</p><textarea id="saveIn" class="codebox" placeholder="SG2.…END" aria-label="วางรหัสเซฟ" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(UI.impTxt || '')}</textarea><div class="acts"><button class="btn" data-act="impChk">ตรวจรหัส</button></div>${UI.impErr ? `<p class="note" style="color:#b02a1a;font-weight:800">${esc(UI.impErr)}</p>` : ''}`}</div>`;
    return win('สำรอง / กู้คืนเซฟ', `<div class="sio${out ? '' : ' one'}">${out}${inn}</div>`, null, 'mid');
  },
});
Object.assign(ACT, {
  helpPg(k) { UI.helpPg = +k; renderPanel(); },
  openHelp() { UI.helpPg = 0; openPanel('help'); },
  openSave() { UI.saveCode = ''; UI.imp = null; UI.impErr = ''; UI.impTxt = ''; openPanel('saveio'); if (save.cls) { writeSave(); encodeSave().then(c => { UI.saveCode = c; if (UI.panel === 'saveio') renderPanel(); }); } },
  saveCopy() { copyText(UI.saveCode, el('saveOut')).then(ok => toast(ok ? 'คัดลอกแล้ว นำไปวางเก็บไว้ได้เลย' : 'คัดลอกอัตโนมัติไม่ได้ แตะค้างที่รหัส เลือกทั้งหมด แล้วคัดลอก', ok ? '#a0ffd0' : '#ffd75a')); },
  impChk() { decodeSave(UI.impTxt).then(s => { UI.imp = s; UI.impErr = ''; }, e => { UI.impErr = e.message; }).then(() => { if (UI.panel === 'saveio') renderPanel(); }); },
  impNo() { UI.imp = null; renderPanel(); },
  impGo() { if (UI.imp) applySave(UI.imp); },
});
el('panel').addEventListener('input', e => { if (e.target.id === 'saveIn') UI.impTxt = e.target.value; });
// ลูกศรชี้ประตูดันเจียนจนกว่าจะเคลียร์ด่าน 1
function drawGuide(cx, cy) {
  if (G.scene !== 'town' || !save.cls || save.cleared[1] || uiOpen()) return; const n = TOWN_NPCS.Gate, a = Math.atan2(n.y - P.y, n.x - P.x); if (Math.hypot(n.x - P.x, n.y - P.y) < 44) return;
  const b = 34 + Math.sin(G.t * 5) * 3; ctx.save(); ctx.translate(Math.round(P.x - cx + Math.cos(a) * b), Math.round(P.y - cy - 12 + Math.sin(a) * b)); ctx.rotate(a); POLY('#141a42', [[13, 0], [-7, -10], [-3, 0], [-7, 10]]); POLY(GOLD, [[10, 0], [-4, -7], [-1, 0], [-4, 7]]); ctx.restore();
}
