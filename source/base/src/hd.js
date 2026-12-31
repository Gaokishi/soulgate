'use strict';
// ===================== ระบบสไปรต์ความละเอียดสูง (HD): แสง 3 มิติ เงาซ้อนชิ้น เหลี่ยมผลึก แสงขอบ เส้นขอบตามสี =====================
// ภาพที่ได้มี .r = จำนวนพิกเซลต่อ 1 หน่วยเกม (HDR) ใช้ sw()/sh() แทน width/height เวลาวาง
const HDR = 2, sw = i => i.width / (i.r || 1), sh = i => i.height / (i.r || 1);
const rgbOf = (() => { const c = {}; return h => c[h] || (c[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); })();
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rampCache = {};
function ramp(hex, skin) { // ไล่สี 13 ระดับ เงาเอียงไปทางคราม ไฮไลต์เอียงไปทางอุ่น
  const key = hex + (skin || ''); if (rampCache[key]) return rampCache[key]; const c = rgbOf(hex), lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, sd = skin ? mix3(c, [176, 92, 84], 0.62) : mix3([c[0] * 0.3, c[1] * 0.26, c[2] * 0.38], [44, 30, 104], 0.34 + lum * 0.16), hi = mix3([Math.min(255, c[0] * 1.35 + 40), Math.min(255, c[1] * 1.35 + 40), Math.min(255, c[2] * 1.3 + 36)], [255, 250, 226], 0.4), o = [];
  for (let i = -6; i <= 6; i++) o.push(i < 0 ? mix3(c, sd, Math.pow(-i / 6, 0.85)) : mix3(c, hi, Math.pow(i / 6, 1.1))); return (rampCache[key] = o);
}
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const TEXF = { // ลายผิว: คืนค่าสว่าง/มืดเล็กน้อย (หน่วยพิกเซล)
  fur: (x, y) => { const h = hash2(Math.floor((x + y * 0.5) / 3), Math.floor(y / 5)); return h > 0.8 ? 0.26 : h < 0.2 ? -0.24 : 0; },
  scale: (x, y) => { const a = (x + y) % 8, b = (x - y + 800) % 8, h = hash2(Math.floor((x + y) / 8), Math.floor((x - y + 800) / 8)); return a === 0 || b === 0 ? (h > 0.35 ? -0.2 : 0) : a === 1 && b < 5 && h > 0.5 ? 0.18 : 0; },
  bark: (x, y) => { const q = Math.sin(x * 0.9 + Math.sin(y * 0.16) * 2.4); return q > 0.72 ? -0.42 : q < -0.8 ? 0.22 : 0; },
  stone: (x, y) => { const h = hash2(Math.floor(x / 3), Math.floor(y / 2)); return h > 0.9 ? 0.24 : h < 0.13 ? -0.26 : 0; },
  leaf: (x, y) => { const r = Math.floor(y / 5), X = x + Math.floor(hash2(r, 3) * 9), k = Math.floor(X / 6), h = hash2(k, r), a = X % 6, b = y % 5; if (h > 0.62) return a + b < 5 && a > 0 ? 0.42 : a + b === 5 ? -0.22 : 0; return h < 0.3 && a > 1 && b > 1 ? -0.26 : 0; },
  cloth: (x, y) => ((x + y) % 5 === 0 ? -0.1 : 0),
};
function rasterParts(w, h, sc, parts, seed, tex) {
  const rng = seeded(seed || 7), B = new Float32Array(w * h * 3), Al = new Uint8Array(w * h), stamp = new Int32Array(w * h); let pid = 0;
  const lx = -0.46, ly = -0.68, lz = 0.57;
  for (const q of parts) {
    pid++; let x0, x1, y0, y1, test, E = null;
    if (q.e) { const [cx, cy, rx, ry, ro] = q.e, m = Math.max(rx, ry), cs = Math.cos(ro || 0), sn = Math.sin(ro || 0); x0 = (cx - m) * sc - 1; x1 = (cx + m) * sc + 2; y0 = (cy - m) * sc - 1; y1 = (cy + m) * sc + 2; E = (x, y) => { const X = x - cx, Y = y - cy, a = (X * cs + Y * sn) / rx, b = (-X * sn + Y * cs) / ry; return [a * cs - b * sn, a * sn + b * cs, a * a + b * b]; }; test = (x, y) => E(x, y)[2] <= 1; }
    else { const xs = q.p.map(a => a[0]), ys = q.p.map(a => a[1]); x0 = Math.min(...xs) * sc - 1; x1 = Math.max(...xs) * sc + 2; y0 = Math.min(...ys) * sc - 1; y1 = Math.max(...ys) * sc + 2; test = (x, y) => inPoly(q.p, x, y); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w, Math.ceil(x1)); y1 = Math.min(h, Math.ceil(y1)); const W = x1 - x0, H = y1 - y0; if (W <= 0 || H <= 0) continue;
    const S = W + 2, d = new Float32Array(S * (H + 2)), px = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test((x0 + x + 0.5) / sc, (y0 + y + 0.5) / sc)) { d[(y + 1) * S + x + 1] = 999; px.push(x, y); }
    if (!px.length) continue;
    // ระยะถึงขอบ (chamfer)
    for (let y = 1; y <= H; y++) for (let x = 1; x <= W; x++) { const i = y * S + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - S] + 1, d[i - S - 1] + 1.41, d[i - S + 1] + 1.41); }
    let mx = 0; for (let y = H; y >= 1; y--) for (let x = W; x >= 1; x--) { const i = y * S + x; if (d[i]) { d[i] = Math.min(d[i], d[i + 1] + 1, d[i + S] + 1, d[i + S + 1] + 1.41, d[i + S - 1] + 1.41); if (d[i] > mx) mx = d[i]; } }
    const small = mx < 2.2, area = px.length / 2, R = ramp(q.c, q.soft && 1), base = rgbOf(q.c);
    // เงาทาบชิ้นที่อยู่ข้างหลัง
    if (!q.f || area > 30) { const ao = q.f ? 0.8 : 0.6; for (let n = 0; n < px.length; n += 2) { const x = px[n], y = px[n + 1]; if (d[(y + 1) * S + x + 1] > 1.5) continue; for (let v = -1; v <= 2; v++) for (let u = -1; u <= 2; u++) { const X = x0 + x + u, Y = y0 + y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (!Al[j] || stamp[j] === pid) continue; const ix = x + u, iy = y + v; if (ix >= 0 && iy >= 0 && ix < W && iy < H && d[(iy + 1) * S + ix + 1]) continue; stamp[j] = pid; B[j * 3] *= ao; B[j * 3 + 1] *= ao; B[j * 3 + 2] = B[j * 3 + 2] * ao + 6; } } }
    // ความสูงมน
    let hm = null; const bev = Math.min(mx, Math.max(3, Math.min(W, H) * 0.42));
    if (!q.f && !E && !q.cr && !small) { hm = new Float32Array(S * (H + 2)); for (let i = 0; i < d.length; i++) if (d[i]) { const t = Math.min(1, d[i] / bev); hm[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * bev; } for (let k = 0; k < 2; k++) { const o = hm.slice(); for (let y = 1; y <= H; y++) for (let x = 1; x <= W; x++) { const i = y * S + x; if (d[i]) hm[i] = (o[i] * 2 + o[i - 1] + o[i + 1] + o[i - S] + o[i + S]) / 6; } } }
    // เหลี่ยมผลึก
    let fac = null; if (q.cr && !small) { fac = []; const n = clamp(Math.round(Math.sqrt(area) / 6), 2, 11), mxx = W / 2, myy = H / 2; for (let k = 0; k < n; k++) { const j = Math.floor(rng() * area) * 2, fx = px[j], fy = px[j + 1]; fac.push([fx, fy, clamp((-(fx - mxx) / W * 0.9 - (fy - myy) / H * 1.1) + (rng() - 0.5) * 0.8, -0.85, 0.75)]); } }
    const T = tex && !q.f && !q.cr && !q.nt && area > w * h * 0.012 ? TEXF[q.t || (tex === 'leaf' && base[0] > base[1] ? 'bark' : tex)] : null;
    for (let n = 0; n < px.length; n += 2) {
      const x = px[n], y = px[n + 1], i = (y + 1) * S + x + 1, j = ((y0 + y) * w + x0 + x) * 3; Al[j / 3] = 1; let c;
      if (q.f) c = base;
      else {
        let v = 0, sp = 0;
        if (fac) { let b1 = 1e9, b2 = 1e9, fv = 0; for (const f of fac) { const a = (x - f[0]) + (y - f[1]) * 0.35, b = (y - f[1]) * 0.8, D = Math.sqrt(a * a + b * b); if (D < b1) { b2 = b1; b1 = D; fv = f[2]; } else if (D < b2) b2 = D; } v = fv; if (b2 - b1 < 0.9) v += 0.42; if (d[i] < 2) { const gx = d[i + 1] - d[i - 1], gy = d[i + S] - d[i - S]; v = (gx * 0.5 + gy) > 0 ? 0.85 : -0.8; } else v -= 0.22 * (y / H - 0.5); }
        else if (small) { v = !d[i - S] ? 0.5 : !d[i + S] ? -0.55 : !d[i - 1] ? 0.2 : !d[i + 1] ? -0.3 : 0; }
        else {
          let nx, ny, nz; if (E) { const e = E((x0 + x + 0.5) / sc, (y0 + y + 0.5) / sc); nx = e[0]; ny = e[1]; nz = Math.sqrt(Math.max(0, 1 - e[2])); } else { nx = (hm[i - 1] - hm[i + 1]) * 0.5; ny = (hm[i - S] - hm[i + S]) * 0.5; nz = 1; const m = Math.hypot(nx, ny, 1); nx /= m; ny /= m; nz /= m; }
          const D = nx * lx + ny * ly + nz * lz; v = (D - 0.52) * 1.35 * (q.soft || 1); if (v < 0) v *= 0.82; if (D > 0.965 && area > 60) sp = 1; if (area > 200) v -= Math.max(0, y / H - 0.6) * 0.5; if (T) v += T(x0 + x, y0 + y);
        }
        c = R[clamp(Math.round(v * 5.4), -6, 6) + 6]; if (sp) c = mix3(c, [255, 255, 255], 0.35);
      }
      B[j] = c[0]; B[j + 1] = c[1]; B[j + 2] = c[2];
    }
    // รอยประสานทอง: เส้นทองพร้อมเงาใต้เส้น
    const has = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y + 1) * S + x + 1] > 0;
    for (let n = 0; n < Math.ceil((q.k || 0) * 0.6); n++) { const s0 = Math.floor(rng() * area) * 2; let x = px[s0], y = px[s0 + 1]; const dx = rng() < 0.5 ? 1 : -1; let dy = rng() < 0.6 ? 1 : -1; const L = 8 + W * 0.42; for (let s = 0; s < L && has(x, y); s++) { let j = ((y0 + y) * w + x0 + x) * 3; const g = s % 6 === 1 ? [255, 246, 190] : [246, 190, 62]; B[j] = g[0]; B[j + 1] = g[1]; B[j + 2] = g[2]; if (has(x, y + 1)) { j += w * 3; B[j] = B[j] * 0.5 + 40; B[j + 1] = B[j + 1] * 0.5 + 18; B[j + 2] *= 0.5; } if (rng() < 0.55) x += dx; else y += dy; if (rng() < 0.12) dy = -dy; } }
  }
  // แสงขอบสีฟ้าด้านขวา/ล่างของเงาร่าง + แสงอุ่นด้านบน
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Al[y * w + x]), c = mkCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!Al[i]) continue; let c3 = [B[i * 3], B[i * 3 + 1], B[i * 3 + 2]]; if (!A(x + 1, y) || !A(x + 2, y)) c3 = mix3(c3, [150, 190, 255], 0.34); else if (!A(x, y - 1)) c3 = mix3(c3, [255, 250, 220], 0.3); D[i * 4] = c3[0]; D[i * 4 + 1] = c3[1]; D[i * 4 + 2] = c3[2]; D[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
function outlineHD(src) { // เส้นขอบ 2 ชั้น: ชั้นในย้อมตามสีตัว ชั้นนอกเข้ม
  const w = src.width + 4, h = src.height + 4, c = mkCanvas(w, h), g = c.getContext('2d'); g.drawImage(src, 2, 2); const im = g.getImageData(0, 0, w, h), D = im.data, a0 = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a0[i] = D[i * 4 + 3] > 0 ? 1 : 0;
  const near = [[1, 0], [-1, 0], [0, 1], [0, -1]], r1 = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a0[y * w + x]) continue; for (const [u, v] of near) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h || !a0[Y * w + X]) continue; r1.push(y * w + x, Y * w + X); break; } }
  for (let n = 0; n < r1.length; n += 2) { const i = r1[n] * 4, j = r1[n + 1] * 4; D[i] = D[j] * 0.22 + 10; D[i + 1] = D[j + 1] * 0.2 + 10; D[i + 2] = D[j + 2] * 0.24 + 26; D[i + 3] = 255; } const a1 = a0.slice(); for (let n = 0; n < r1.length; n += 2) a1[r1[n]] = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a1[y * w + x]) continue; for (const [u, v] of near) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < w && Y < h && a1[Y * w + X]) { const i = (y * w + x) * 4; D[i] = 12; D[i + 1] = 13; D[i + 2] = 36; D[i + 3] = 215; break; } } }
  g.putImageData(im, 0, 0); c.r = HDR; return c;
}
function epx2(src) { // ขยายภาพพิกเซลเดิม 2 เท่าแบบเก็บขอบคม (ใช้กับต้นไม้/ฉาก)
  const w = src.width, h = src.height, s = new Uint32Array(src.getContext('2d').getImageData(0, 0, w, h).data.buffer), c = mkCanvas(w * 2, h * 2), g = c.getContext('2d'), im = g.createImageData(w * 2, h * 2), o = new Uint32Array(im.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = s[i], a = y ? s[i - w] : p, b = x < w - 1 ? s[i + 1] : p, d = y < h - 1 ? s[i + w] : p, e = x ? s[i - 1] : p, k = y * 2 * w * 2 + x * 2; o[k] = e === a && e !== d && a !== b ? a : p; o[k + 1] = a === b && a !== e && b !== d ? b : p; o[k + w * 2] = d === e && d !== b && e !== a ? e : p; o[k + w * 2 + 1] = b === d && b !== a && d !== e ? d : p; }
  g.putImageData(im, 0, 0); c.r = 2; return c;
}
