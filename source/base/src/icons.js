'use strict';
// ===================== ไอคอนไอเทม (วาดด้วยโค้ด ตามชนิด/วัสดุ/ความหายาก) =====================
const itemIconCache = {};
function iconCanvas(draw) {
  const c = mkCanvas(20, 20), g = c.getContext('2d');
  const r = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, w, h); };
  draw(r, g);
  return outlined(autoShade(c), 'rgba(14,20,16,0.95)').toDataURL();
}
// kind: Helmet/Chest/Gloves/Boots/Ring/Amulet, m = สีวัสดุ, t = สีตามความหายาก, v = ทรง 0-2, L = ขั้นวัสดุ 0-4 (ยิ่งสูงยิ่งประดับเยอะ), leg = Legendary
function drawKind(kind, m, t, v, L, leg) {
  L = L || 0; const d = shade(m, -0.34), l = shade(m, 0.4), au = L >= 2 ? AU : '#b88a4a', cr = L >= 1 ? { cr: 1 } : { t: 'fur' }, k = leg ? 3 : 0, crk = Object.assign({ k }, cr), o = [], add = (...a) => o.push(...a), gem = (x, y, s) => add(pGem(x, y, s + 2.6, s * 1.25 + 3, au, { cr: 0 }), pGem(x, y, s, s * 1.25, t)), sp = (x, y, w, h, q) => add(pSpk(x, y, w, h, q, L >= 4 ? '#8ae4ff' : l));
  if (kind === 'Helmet') {
    if (v === 1) { add(pP(d, [[16, 92], [14, 46], [28, 18], [52, 8], [76, 20], [88, 48], [84, 92], [66, 96], [34, 96]]), pE(50, 58, 25, 29, '#140e24', { f: 1 }), pP(m, [[12, 94], [10, 46], [24, 18], [50, 5], [78, 18], [91, 46], [88, 94], [74, 90], [76, 56], [66, 38], [50, 32], [34, 38], [24, 56], [27, 90]], { t: 'cloth', k }), pLine(27, 88, 25, 56, 2, 2, au), pLine(25, 56, 35, 39, 2, 2, au), pLine(35, 39, 50, 33, 2, 2, au), pLine(50, 33, 65, 39, 2, 2, au), pLine(65, 39, 75, 56, 2, 2, au), pLine(75, 56, 73, 88, 2, 2, au), pE(41, 58, 3.6, 4.6, t, { f: 1 }), pE(59, 58, 3.6, 4.6, t, { f: 1 })); gem(50, 22, 7); }
    else if (v === 2) { add(pE(50, 76, 40, 12, d), pP(m, [[8, 78], [4, 30], [24, 52], [32, 16], [44, 48], [50, 6], [56, 48], [68, 16], [76, 52], [96, 30], [92, 78], [70, 88], [50, 91], [30, 88]], Object.assign({}, crk)), pP(au, [[8, 70], [28, 79], [50, 82], [72, 79], [92, 70], [92, 80], [72, 90], [50, 93], [28, 90], [8, 80]])); for (const [x, y] of [[4, 28], [32, 14], [68, 14], [96, 28]]) add(pE(x, y, 4.4, 4.4, au)); gem(50, 62, 9); gem(25, 66, 4.6); gem(75, 66, 4.6); add(pE(50, 5, 5, 5, t)); }
    else { if (L >= 2) add(pP(l, [[18, 44], [-2, 26], [2, 4], [14, 22], [28, 30]], { cr: 1 }), pP(l, [[82, 44], [102, 26], [98, 4], [86, 22], [72, 30]], { cr: 1 })); add(pP(m, [[14, 60], [16, 34], [30, 16], [50, 10], [70, 16], [84, 34], [86, 60], [84, 90], [66, 96], [62, 62], [38, 62], [34, 96], [16, 90]], crk), pP('#120e22', [[26, 50], [74, 50], [72, 63], [57, 63], [54, 88], [46, 88], [43, 63], [28, 63]], { f: 1 }), pE(38, 57, 4, 3, t, { f: 1 }), pE(62, 57, 4, 3, t, { f: 1 }), pP(au, [[46, 8], [54, 8], [57, 50], [50, 60], [43, 50]]), pLine(17, 47, 43, 45, 3, 3, au), pLine(57, 45, 83, 47, 3, 3, au), pP(l, [[34, 66], [40, 66], [42, 92], [35, 95]]), pP(l, [[66, 66], [60, 66], [58, 92], [65, 95]])); gem(50, 30, 7); if (L >= 3 || leg) add(pP(t, [[47, 9], [40, -4], [50, 2], [62, -6], [54, 9]])); }
  } else if (kind === 'Chest') {
    if (v === 1) { add(pP(d, [[8, 30], [26, 14], [34, 60], [16, 72], [4, 62]]), pP(d, [[92, 30], [74, 14], [66, 60], [84, 72], [96, 62]]), pP(m, [[26, 12], [74, 12], [76, 50], [86, 96], [62, 92], [50, 97], [38, 92], [14, 96], [24, 50]], { t: 'cloth', k }), pP(shade(m, 0.2), [[42, 12], [58, 12], [62, 92], [50, 97], [38, 92]], { t: 'cloth' }), pLine(40, 14, 37, 90, 2, 2, au), pLine(60, 14, 63, 90, 2, 2, au), pLine(24, 54, 76, 54, 4, 4, au), pP(l, [[26, 10], [42, 6], [50, 24], [58, 6], [74, 10], [62, 36], [50, 30], [38, 36]]), pLine(15, 94, 38, 90, 2, 2, au), pLine(85, 94, 62, 90, 2, 2, au)); gem(50, 54, 7); }
    else { add(pP(m, [[24, 18], [38, 12], [50, 22], [62, 12], [76, 18], [80, 48], [72, 90], [50, 97], [28, 90], [20, 48]], crk), pP(d, [[30, 64], [70, 64], [68, 72], [32, 72]]), pP(d, [[31, 76], [69, 76], [66, 84], [34, 84]]), pP(l, [[28, 30], [48, 28], [48, 54], [32, 58]], L >= 1 ? { cr: 1 } : {}), pP(l, [[72, 30], [52, 28], [52, 54], [68, 58]], L >= 1 ? { cr: 1 } : {}), pE(15, 30, 14, 15, m, { k: k ? 1 : 0 }), pE(85, 30, 14, 15, m, { k: k ? 1 : 0 }), pLine(3, 38, 27, 40, 2.4, 2.4, au), pLine(97, 38, 73, 40, 2.4, 2.4, au), pLine(28, 60, 72, 60, 2.6, 2.6, au), pP(au, [[36, 12], [50, 24], [64, 12], [62, 20], [50, 32], [38, 20]])); if (v === 2 || L >= 3) { sp(12, 20, 6, 20, -4); sp(88, 20, 6, 20, 4); if (L >= 4) { sp(4, 28, 4, 14, -5); sp(96, 28, 4, 14, 5); } } gem(50, 44, 8); }
  } else if (kind === 'Gloves') {
    add(pP(m, [[26, 58], [22, 30], [32, 28], [36, 44], [36, 14], [47, 12], [49, 40], [53, 10], [64, 12], [62, 42], [69, 20], [79, 24], [74, 62], [66, 70], [36, 70]], { k, t: 'fur' }), pP(m, [[28, 60], [8, 46], [6, 34], [16, 32], [34, 48]]), pLine(47.5, 42, 47, 54, 1, 1, d, { f: 1 }), pLine(61, 44, 59, 55, 1, 1, d, { f: 1 }), pLine(36, 44, 38, 54, 1, 1, d, { f: 1 })); for (const [x, y] of [[41, 26], [58, 24], [73, 32], [27, 38]]) add(pP(l, [[x - 5, y - 4], [x + 5, y - 4], [x + 4, y + 6], [x - 4, y + 6]], L >= 1 ? { cr: 1 } : {})); add(pP(L >= 1 ? l : d, [[32, 46], [70, 48], [66, 66], [36, 66]], L >= 1 ? { cr: 1 } : {}), pP(m, [[30, 68], [70, 68], [80, 94], [50, 98], [20, 94]], crk), pLine(29, 70, 71, 70, 3, 3, au), pLine(21, 92, 79, 92, 2.6, 2.6, au)); if (L >= 3) { sp(20, 88, 5, 16, -9); sp(80, 88, 5, 16, 9); } gem(50, 57, 6.4); gem(50, 82, 4);
  } else if (kind === 'Boots') {
    const boot = (x, y, a, b) => { add(pP(a, [[x, y], [x + 27, y], [x + 28, y + 42], [x + 50, y + 52], [x + 53, y + 66], [x - 1, y + 66], [x - 2, y + 40]], Object.assign({ k }, L >= 1 ? { cr: 1 } : { t: 'fur' })), pP('#3a2a30', [[x - 3, y + 64], [x + 55, y + 64], [x + 54, y + 72], [x - 3, y + 72]]), pLine(x - 1, y + 5, x + 28, y + 5, 4, 4, au), pP(b, [[x + 26, y + 44], [x + 49, y + 53], [x + 52, y + 63], [x + 30, y + 60]], L >= 1 ? { cr: 1 } : {}), pLine(x + 1, y + 40, x + 27, y + 42, 2.6, 2.6, au), pP(b, [[x + 6, y + 13], [x + 21, y + 13], [x + 20, y + 34], [x + 13, y + 38], [x + 7, y + 34]], L >= 1 ? { cr: 1 } : {})); if (L >= 2) add(pP(L >= 4 ? '#8ae4ff' : l, [[x + 1, y + 18], [x - 14, y + 2], [x - 10, y + 16], [x - 16, y + 18], [x + 1, y + 32]], { cr: 1 })); };
    boot(36, 8, d, m); boot(14, 22, m, l); gem(27, 46, 5);
  } else if (kind === 'Ring') {
    const n = 26; for (const [r, w, c] of [[31, 7.4, au], [31, 3.6, m]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.57, b = a + 0.3; add(pLine(50 + Math.cos(a) * r, 63 + Math.sin(a) * r, 50 + Math.cos(b) * r, 63 + Math.sin(b) * r, w * 0.5 + 0.6, w * 0.5 + 0.6, Math.sin(a) < 0 && Math.abs(Math.cos(a)) < 0.9 ? shade(c, 0.12) : c, { nt: 1 })); }
    if (L >= 2) for (const s of [-1, 1]) add(pP(au, [[50 + s * 10, 34], [50 + s * 34, 16], [50 + s * 28, 38]])); add(pP(au, [[30, 26], [42, 40], [58, 40], [70, 26], [62, 46], [38, 46]]), pP(shade(t, -0.05), [[50, 0], [70, 10], [68, 28], [50, 40], [32, 28], [30, 10]], { cr: 1 }), pP(shade(t, 0.5), [[50, 6], [62, 12], [50, 20], [38, 12]], { f: 1 }), pE(42, 10, 2.6, 2.2, '#ffffff', { f: 1 }));
  } else {
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const q = i / 8, x = 50 + s * (40 * Math.cos(q * 1.35) + 1), y = 4 + 46 * Math.sin(q * 1.4); add(pE(x, y, 4.2, 4.2, i % 2 ? au : '#ffe6a0')); }
    if (L >= 2) add(pP(au, [[34, 60], [8, 46], [18, 66], [10, 80], [34, 76]]), pP(au, [[66, 60], [92, 46], [82, 66], [90, 80], [66, 76]])); add(pE(50, 68, 26, 27, au, { k }), pE(50, 68, 20, 21, m, L >= 3 ? { cr: 1 } : {}), pP(t, [[50, 50], [64, 62], [60, 80], [50, 88], [40, 80], [36, 62]], { cr: 1 }), pP(shade(t, 0.55), [[50, 54], [58, 62], [50, 70], [42, 62]], { f: 1 }), pE(44, 60, 2.4, 2.4, '#ffffff', { f: 1 }), pE(50, 43, 5, 5, au)); if (L >= 4 || leg) add(pSpk(50, 94, 4, -8, 0, t));
  }
  const N = 72, P0 = q => Object.assign({}, q, q.p ? { p: q.p.map(([x, y]) => [x + 10, y + 10]) } : { e: [q.e[0] + 10, q.e[1] + 10, q.e[2], q.e[3], q.e[4]] }), s = outlineHD(rasterParts(N, N, N / 118, o.map(P0), kind.length * 31 + L * 7 + v, null)), c = mkCanvas(N + 4, N + 4), g = c.getContext('2d');
  if (leg) { const gr = g.createRadialGradient(38, 38, 4, 38, 38, 38); gr.addColorStop(0, t + 'cc'); gr.addColorStop(0.6, t + '55'); gr.addColorStop(1, t + '00'); g.fillStyle = gr; g.fillRect(0, 0, 76, 76); }
  g.drawImage(s, 0, 0); if (leg) for (const [x, y, q] of [[13, 16, 5], [63, 24, 4], [18, 60, 3.4], [60, 62, 4.6]]) { g.fillStyle = '#fff8d8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, R = i % 2 ? q * 0.22 : q; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); } g.fill(); }
  return c.toDataURL();
}
function itemIcon(it) {
  const v = (it.id * 7 + it.name.length) % (it.kind === 'Gloves' || it.kind === 'Boots' || it.kind === 'Ring' || it.kind === 'Amulet' ? 1 : 3);
  const nameV = /Hood|Robe|Circlet/.test(it.name) ? 1 : /Crown/.test(it.name) ? 2 : /Vest|Hauberk/.test(it.name) ? 1 : 0;
  const var2 = it.kind === 'Chest' ? (/Robe|Vest/.test(it.name) ? 1 : /Hauberk/.test(it.name) ? 2 : 0) : it.kind === 'Helmet' ? nameV : 0;
  const key = it.kind + (it.kind === 'Ring' || it.kind === 'Amulet' ? '' : var2) + matIndex(it.lvl) + it.rar;
  return itemIconCache[key] || (itemIconCache[key] = drawKind(it.kind, MATERIALS[matIndex(it.lvl)], rarityOf(it.rar).col, var2 + (v * 0), matIndex(it.lvl), it.rar === 'Legendary'));
}
// ---------- ไอคอนเมนู / ยา / แดช (วาดด้วยโค้ด) ----------
const miscIconCache = {};
function miscIcon(k) {
  if (miscIconCache[k]) return miscIconCache[k];
  const U = {
    stats: () => iconCanvas(r => { r('#c8402a', 5, 2, 10, 5); r('#e86a4a', 6, 2, 5, 2); r('#c8402a', 4, 5, 2, 6); r('#c8402a', 14, 5, 2, 6); r('#f8d8bc', 6, 5, 8, 7); r('#2a1a2a', 7, 8, 2, 2); r('#2a1a2a', 11, 8, 2, 2); r('#ffffff', 7, 8, 1, 1); r('#ffffff', 11, 8, 1, 1); r('#e87a7a', 9, 11, 2, 1); r('#3a62c8', 3, 13, 14, 5); r('#6a90e8', 3, 13, 14, 1); r('#e9c85c', 9, 13, 2, 5); }),
    skills: () => iconCanvas(r => { r('#2a4aa4', 2, 3, 16, 14); r('#1a3484', 2, 15, 16, 2); r('#f8f0d8', 3, 4, 7, 11); r('#fffaf0', 10, 4, 7, 11); r('#e8c040', 9, 3, 2, 14); r('#b8a878', 4, 6, 5, 1); r('#b8a878', 4, 8, 5, 1); r('#b8a878', 4, 10, 5, 1); r('#b8a878', 11, 6, 5, 1); r('#b8a878', 11, 8, 5, 1); r('#ffd24a', 13, 10, 3, 3); }),
    equip: () => null,
    weapons: () => iconCanvas(r => { for (let i = 0; i < 12; i++) { r('#d8e4f4', 3 + i, 14 - i, 3, 3); r('#ffffff', 3 + i, 14 - i, 1, 1); } r('#e9c85c', 2, 12, 6, 2); r('#e9c85c', 4, 10, 2, 6); r('#6a4524', 1, 15, 3, 3); r('#ff5a5a', 2, 16, 1, 1); }),
    passives: () => iconCanvas(r => { r('#6a4524', 9, 9, 3, 9); r('#2f7a30', 3, 4, 14, 7); r('#4aa04a', 4, 3, 12, 6); r('#7ad06a', 5, 3, 5, 3); r('#ffe070', 9, 0, 3, 4); r('#fff6b0', 10, 1, 1, 2); r('#ff8a8a', 5, 7, 2, 2); r('#8ac8ff', 13, 6, 2, 2); }),
    settings: () => iconCanvas(r => { r('#9aa4b8', 5, 5, 10, 10); r('#c8d0e0', 5, 5, 10, 2); r('#9aa4b8', 8, 2, 4, 3); r('#9aa4b8', 8, 15, 4, 3); r('#9aa4b8', 2, 8, 3, 4); r('#9aa4b8', 15, 8, 3, 4); r('#9aa4b8', 4, 4, 3, 3); r('#9aa4b8', 13, 4, 3, 3); r('#9aa4b8', 4, 13, 3, 3); r('#9aa4b8', 13, 13, 3, 3); r('#2a3450', 8, 8, 4, 4); r('#5a6480', 5, 13, 10, 2); }),
    dash: () => iconCanvas(r => { for (const [x, c] of [[2, '#8ad0ff'], [8, '#c8ecff'], [13, '#ffffff']]) { r(c, x, 3, 3, 3); r(c, x + 2, 6, 3, 3); r(c, x + 4, 9, 3, 2); r(c, x + 2, 11, 3, 3); r(c, x, 14, 3, 3); } }),
    swords: () => iconCanvas(r => { for (let i = 0; i < 12; i++) { r('#d8e4f4', 3 + i, 14 - i, 3, 3); r('#d8e4f4', 14 - i, 14 - i, 3, 3); } r('#e9c85c', 8, 8, 4, 4); r('#6a4524', 1, 16, 3, 3); r('#6a4524', 16, 16, 3, 3); }),
  };
  const url = k === 'equip' ? drawKind('Chest', '#b4bcc8', '#ffd86a', 0, 2) : U[k]();
  return (miscIconCache[k] = url);
}

// ไอคอน passive อาชีพ: ลายบิต 8x8 บนแผ่นสี
const GLYPH = { sword: '03070e5c3870d880', shield: '7e7e7e7e7e3c3c18', bolt: '0c18307e0c183060', ring: '3c42819999813c00', drop: '10103838 7c7c7c38', heart: '66ffffff7e3c1800', burst: '995a3ce7e73c5a99', skull: '3c7edbff7e5a3c00', star: '1818ff7e3c7e6642', glass: '7e42241824 5a7e00', snow: '925438ef38549210', flame: '10183c7e7e6e3c18', double: 'f0909f9ff9090f0f', eye: '003c7edbdb7e3c00', arrow: '0f0307 0d18306080', boot: '383838383c7e7f7f' };
function glyphIcon(k, col) {
  const key = 'G' + k + col; if (itemIconCache[key]) return itemIconCache[key];
  const h = GLYPH[k].replace(/ /g, '');
  return (itemIconCache[key] = iconCanvas(r => {
    r(shade(col, -0.62), 1, 1, 16, 16); r(shade(col, -0.45), 2, 2, 14, 14);
    for (let y = 0; y < 8; y++) { const b = parseInt(h.slice(y * 2, y * 2 + 2), 16); for (let x = 0; x < 8; x++) if (b & (128 >> x)) r(y < 3 ? shade(col, 0.6) : shade(col, 0.25), 5 + x, 5 + y, 1, 1); }
  }));
}
