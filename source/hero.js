// ===================== ตัวละครผู้เล่นจากแผ่นภาพ: 100+n ยืน, 200+n เดิน, 300+n โจมตี (เลขเดิม 0-1 ยืน, 2-5 เดิน) =====================
const heroC = new Map(), HERO_IMG = {}, HERO_HEAD = { Vanguard: [119, 58, 52], Arcanist: [115, 54, 60], Stalker: [118, 59, 54] };
for (const k in HERO_SRC) { const im = new Image(); im.onload = () => { HERO_IMG[k] = im; portraitKey = ''; if (UI.panel) paintCanvases(); }; im.src = HERO_SRC[k]; }
function chibiImg(d, frame) {
  const im = d.hero && HERO_IMG[d.hero]; if (!im) return chibiImgOld(d, frame);
  const act = frame >= 300 ? 2 : frame >= 200 || (frame > 1 && frame < 100) ? 1 : 0, row = act + (d.back ? 3 : 0), col = frame >= 100 ? frame % 100 % 8 : frame > 1 ? (frame - 2) * 2 : frame * 4, wt = d.wt || 1, id = d.hero + row + col + '|' + wt + (d.aw || ''); let c = heroC.get(id); if (c) return c;
  if (heroC.size > 110) { const k = heroC.keys().next().value; heroC.delete(k); }
  const p = HERO_POSE[d.hero][act * 8 + col], X = col * 224, w = heldWeapon(d.hero, wt, p[2], { draw: p[3], nock: !!p[4], glow: p[5], aw: d.aw, ph: col % 4 }); c = mkCanvas(288, 189); const g = c.getContext('2d');
  g.drawImage(im, X, row * 176, 224, 175, 44, 14, 224, 175); g.drawImage(w, p[0] + 44 - WPR, p[1] + 14 - WPR); g.drawImage(im, X, (row + 6) * 176, 224, 175, 44, 14, 224, 175); c.r = 2; heroC.set(id, c); return c;
}
function heroFrame() { // เลือกเฟรมจากสิ่งที่ผู้เล่นทำอยู่
  if (P.swing > (P.sw0 || 0) + 0.001 && !(G.t - (P.atT || -9) < 0.12)) P.atT = G.t; P.sw0 = P.swing;
  if (G.sums.some(s => s.k === 'ray')) return 304; const q = (G.t - (P.atT === undefined ? -9 : P.atT)) / 0.34; if (q >= 0 && q < 1) return 302 + Math.floor(q * 6);
  return P.moving ? 200 + Math.floor(P.step * 1.4) % 8 : 100 + Math.floor(G.t * 6) % 8;
}
const heroOn = cls => !!HERO_IMG[cls];
function drawChibiTo(canvas, d, scale, frame, headOnly) {
  if (!d.hero || !HERO_IMG[d.hero]) return drawChibiToOld(canvas, d, scale, frame, headOnly);
  const g = canvas.getContext('2d'), img = chibiImg(d, 100 + (frame || 0) * 3); g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height);
  if (headOnly) { const [x, y, s] = HERO_HEAD[d.hero]; g.drawImage(img, x, y, s, s, 0, 0, canvas.width, canvas.height); return null; }
  const w = 172, h = 146, s = Math.min((canvas.width - 4) / w, (canvas.height - 2) / h), q = s >= 1 ? Math.floor(s * 4) / 4 : s, W = Math.round(w * q), H = Math.round(h * q); g.drawImage(img, 60, 43, w, h, Math.round((canvas.width - W) / 2), canvas.height - H, W, H); return null;
}
// เตรียมท่าทั้งหมดของตัวละครทีละภาพตอนเครื่องว่าง จะได้ไม่กระตุกตอนเริ่มเดิน/โจมตี/เปลี่ยนอาวุธ
const heroW = { k: '', i: 0 };
function heroWarm() {
  if (!save.cls || !HERO_IMG[save.cls]) return; const d = playerDesc(save), k = save.cls + '|' + (d.wt || 1) + (d.aw || ''); if (k !== heroW.k) { heroW.k = k; heroW.i = 0; } if (heroW.i >= 48) return;
  const i = heroW.i++, c = chibiImg(backOf(d, i >= 24), 100 * (1 + Math.floor(i % 24 / 8)) + i % 8); if (GX.on) gxTex(c);
}
