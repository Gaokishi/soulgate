'use strict';
// ===================== สไปรต์พิกเซล (วาดด้วยโค้ด มีหลายเฟรมสำหรับแอนิเมชัน) =====================
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => clamp(Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)), 0, 255));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ผ่านเงาอัตโนมัติ: ขอบบน/ซ้ายสว่าง ขอบล่าง/ขวามืด และไล่เฉดมืดช่วงล่างของตัว ทำให้ดูมีมิติ
function autoShade(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data;
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const out = new Uint8ClampedArray(d);
  let top = h, bot = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y) > 0) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const span = Math.max(1, bot - top);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (A(x, y) === 0) continue;
    let f = 0;
    if (A(x, y - 1) === 0) f += 0.3; if (A(x - 1, y) === 0) f += 0.14;
    if (A(x, y + 1) === 0) f -= 0.3; if (A(x + 1, y) === 0) f -= 0.16;
    f -= 0.13 * Math.max(0, (y - top) / span - 0.55) / 0.45; // มืดช่วงล่าง
    if (f === 0) continue;
    const i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) { const v = d[i + k]; out[i + k] = f > 0 ? v + (255 - v) * f : v * (1 + f); }
  }
  g.putImageData(new ImageData(out, w, h), 0, 0);
  return c;
}

const spriteCache = {};
function outlined(src, col) {
  const c = mkCanvas(src.width + 2, src.height + 2), g = c.getContext('2d');
  const tmp = mkCanvas(src.width, src.height), t = tmp.getContext('2d');
  t.drawImage(src, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, src.width, src.height);
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(tmp, dx, dy);
  g.drawImage(src, 1, 1);
  return c;
}
// ---- ไอคอนสกิล (วาดใน vfx.js) ----
const iconCache = {};
