// ===================== ตัววาด WebGL: รับคำสั่งแบบ Canvas 2D แล้วรวมเป็นก้อนเดียวส่งให้ GPU =====================
// GCtx เลียนแบบเฉพาะคำสั่ง 2D ที่เกมใช้ สะสมเป็นสามเหลี่ยม แล้ว gxBackend วาดทั้งเฟรมในไม่กี่คำสั่ง
// gxBackend ต้องไม่อ้างตัวแปรข้างนอก เพราะถูกส่งเป็นข้อความเข้าไปรันใน worker ด้วย
function gxBackend(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const S = 2048, N = 5, big = {}, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const VS = '#version 300 es\nlayout(location=0) in vec2 p;layout(location=1) in vec3 t;layout(location=2) in vec4 c;uniform vec2 r;out vec3 T;out vec4 C;void main(){T=t;C=c;gl_Position=vec4(p.x*r.x-1.,1.-p.y*r.y,0.,1.);}';
  const mk = f => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2DArray;in vec3 T;in vec4 C;out vec4 o;' + f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('gl link'); return { p, r: gl.getUniformLocation(p, 'r') }; };
  const A = mk('uniform sampler2DArray s;void main(){o=texture(s,T)*C;}'), B = mk('uniform sampler2D s;void main(){o=texture(s,T.xy)*C;}');
  const filt = (T, f) => { gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, f); }, wrap = T => { gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  const atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, S, S, N); wrap(gl.TEXTURE_2D_ARRAY); filt(gl.TEXTURE_2D_ARRAY, gl.NEAREST);
  const white = new Uint8Array(4 * 4 * 4).fill(255); for (let i = 0; i < N; i++) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 4, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, white);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const fb = gl.createFramebuffer(), vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (const i of [0, 1, 2]) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 20);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); let cap = 0, lin = false;
  return {
    lost: () => gl.isContextLost(),
    frame(d) { // d: {w,h,lin,ups,buf,n,bat}
      if (gl.isContextLost()) return false;
      if (canvas.width !== d.w || canvas.height !== d.h) { canvas.width = d.w; canvas.height = d.h; }
      if (d.lin !== lin) { lin = d.lin; const f = lin ? gl.LINEAR : gl.NEAREST; gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); filt(gl.TEXTURE_2D_ARRAY, f); for (const k in big) { gl.bindTexture(gl.TEXTURE_2D, big[k]); filt(gl.TEXTURE_2D, f); } }
      for (const u of d.ups) {
        if (u.del) { gl.deleteTexture(big[u.del]); delete big[u.del]; continue; }
        if (u.big) { if (!big[u.big]) big[u.big] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, big[u.big]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, u.src); wrap(gl.TEXTURE_2D); filt(gl.TEXTURE_2D, lin ? gl.LINEAR : gl.NEAREST); }
        else { gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); if (u.clr) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, atlas, 0, u.l); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, u.l, 4, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, white); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); } else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, u.x, u.y, u.l, u.w, u.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, u.src); }
        if (u.src && u.src.close) u.src.close();
      }
      gl.viewport(0, 0, d.w, d.h); const v = new Uint8Array(d.buf, 0, d.n * 24); if (cap < v.length) { cap = v.length * 2; gl.bufferData(gl.ARRAY_BUFFER, cap, gl.STREAM_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, v);
      let at = 0; for (let i = 0; i < d.bat.length; i += 2) { const k = d.bat[i], e = d.bat[i + 1], q = k ? B : A; if (e > at && (!k || big[k])) { gl.useProgram(q.p); gl.uniform2f(q.r, 2 / d.w, 2 / d.h); if (k) gl.bindTexture(gl.TEXTURE_2D, big[k]); else gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.drawArrays(gl.TRIANGLES, at, e - at); } at = e; }
      return true;
    },
  };
}
const GX_S = 2048, GX_N = 5; const GX = { on: false, mode: '', c: null, be: null, w: null, url: null, pend: 0, skip: 0, live: false, pool: [], q: Promise.resolve(), fr: 0, layers: [], bigs: new Map(), bid: 1, ups: [], tag: 0, sent: 0, err: '', ndc: 0, nup: 0, nv: 0 };
const GX_KEY = 'soulgate-gl';
function gxReset() { GX.tag++; GX.layers = Array.from({ length: GX_N }, () => ({ gen: 0, x: 6, y: 0, h: 6, full: false, clean: true })); GX.bigs = new Map(); GX.ups = []; for (const R of GX_RING) R.c = 0; }
// atlas หมุนเวียนเป็นวง: ภาพทั่วไปใช้แผ่น 0-2, ตัวเลข/ข้อความที่อยู่แป๊บเดียวใช้แผ่น 3-4
// แผ่นปัจจุบันใกล้เต็มเมื่อไรจะล้างแผ่นถัดไปตอนต้นเฟรม ภาพที่ยังใช้อยู่จะถูกส่งขึ้นใหม่เอง จึงไม่มีภาพหาย
const GX_RING = [{ l: [0, 1, 2], c: 0 }, { l: [3, 4], c: 0 }];
function gxTurn() { for (const R of GX_RING) { const L = GX.layers[R.l[R.c]], k = R.l[(R.c + 1) % R.l.length], N = GX.layers[k]; if ((L.full || L.y + L.h > GX_S * 0.6) && !N.clean) { N.gen++; N.x = 6; N.y = 0; N.h = 6; N.full = false; N.clean = true; GX.ups.push({ clr: 1, l: k }); } } }
function gxPlace(w, h, tmp) {
  const R = GX_RING[tmp ? 1 : 0]; for (let i = 0; i < 2; i++) { const l = R.l[R.c], L = GX.layers[l]; if (L.x + w + 2 > GX_S) { L.y += L.h; L.x = 0; L.h = 0; } if (L.y + h + 2 <= GX_S) { const p = { l, x: L.x, y: L.y }; L.x += w + 2; L.h = Math.max(L.h, h + 2); L.clean = false; return p; } L.full = true; const n = (R.c + 1) % R.l.length; if (!GX.layers[R.l[n]].clean) return null; R.c = n; } return null;
}
function gxTex(img) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if (!w || !h) return null; let t = img._t;
  if (t && t.tag === GX.tag && t.w === w && t.h === h && (t.big || GX.layers[t.l].gen === t.gen)) { if (t.dirty) { t.dirty = false; GX.nup++; GX.ups.push(t.big ? { big: t.big, src: img } : { l: t.l, x: t.x, y: t.y, w, h, src: img }); } }
  else if (w > 700 || h > 700 || w * h > 250000) { t = img._t = { tag: GX.tag, w, h, big: GX.bid++, dirty: false }; GX.nup++; GX.ups.push({ big: t.big, src: img }); GX.bigs.set(t.big, t); }
  else { const p = gxPlace(w, h, img.by !== undefined); if (!p) return null; t = img._t = { tag: GX.tag, w, h, l: p.l, x: p.x, y: p.y, gen: GX.layers[p.l].gen, dirty: false }; GX.nup++; GX.ups.push({ l: p.l, x: p.x, y: p.y, w, h, src: img }); }
  t.used = GX.fr; return t;
}
// ภาพต้นฉบับที่ถูกวาดทับทีหลังต้องส่งขึ้น GPU ใหม่
function gxWatch() { const p = CanvasRenderingContext2D.prototype; for (const k of ['fillRect', 'clearRect', 'drawImage', 'fill', 'stroke', 'strokeRect', 'putImageData', 'fillText', 'strokeText']) { const f = p[k]; p[k] = function () { const t = this.canvas._t; if (t) t.dirty = true; return f.apply(this, arguments); }; } }
const gxCols = new Map(), gxProbe = document.createElement('canvas').getContext('2d');
function gxCol(s) {
  let c = gxCols.get(s); if (c) return c; gxProbe.fillStyle = '#000'; gxProbe.fillStyle = s; const v = gxProbe.fillStyle;
  if (v[0] === '#') c = [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1]; else c = v.match(/[\d.]+/g).map(Number);
  if (gxCols.size > 4000) gxCols.clear(); gxCols.set(s, c); return c;
}
class GxGrad {
  constructor(a, b, c, d) { this.p = [a, b, c, d]; this.s = []; }
  addColorStop(o, c) { this.s.push([o, c]); }
  strip() { const k = this.s.join(';'); let c = GxGrad.m.get(k); if (!c) { c = document.createElement('canvas'); c.width = 128; c.height = 3; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 128, 0); for (const [o, v] of this.s) r.addColorStop(o, v); g.fillStyle = r; g.fillRect(0, 0, 128, 3); if (GxGrad.m.size > 200) GxGrad.m.clear(); GxGrad.m.set(k, c); } return c; }
}
GxGrad.m = new Map();
const GX_ST = ['a', 'b', 'c', 'd', 'e', 'f', 'globalAlpha', 'add', '_f', '_fc', '_s', '_sc', 'lineWidth', 'dash', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'cl', 'lineJoin'];
const gxCopy = new Function('o', 's', GX_ST.map(k => `o.${k}=s.${k};`).join(''));
class GCtx {
  constructor() {
    this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; this.globalAlpha = 1; this.add = false; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1; this.dash = null; this.lineDashOffset = 0; this.font = '10px sans-serif'; this.textAlign = 'start'; this.textBaseline = 'alphabetic'; this.lineJoin = 'miter'; this.cl = null;
    this.imageSmoothingEnabled = false; this.st = []; this.sp = 0; this.pt = []; this.sub = []; this.n = 0; this.cap = 0; this.bat = []; this.tx = 0; this.buf(36000); this.txt = new Map();
  }
  buf(cap) { const i = GX.pool.findIndex(b => b.byteLength >= cap * 24), b = i >= 0 ? GX.pool.splice(i, 1)[0] : new ArrayBuffer(cap * 24), o = this.F && this.F.byteLength ? this.F : null; this.cap = Math.floor(b.byteLength / 24); const F = new Float32Array(b); if (o && this.n) F.set(o.subarray(0, this.n * 6)); this.F = F; this.U = new Uint32Array(b); }
  begin() { if (!this.F.byteLength) { this.n = 0; this.buf(36000); } this.n = 0; this.bat.length = 0; this.tx = 0; this.sp = 0; this.cl = null; this.dash = null; GX.fr++; gxTurn(); }
  set fillStyle(v) { if (v === this._f) return; this._f = v; this._fc = typeof v === 'string' ? gxCol(v) : null; } get fillStyle() { return this._f; }
  set strokeStyle(v) { if (v === this._s) return; this._s = v; this._sc = typeof v === 'string' ? gxCol(v) : gxCol('#fff'); } get strokeStyle() { return this._s; }
  set globalCompositeOperation(v) { this.add = v === 'lighter'; } get globalCompositeOperation() { return this.add ? 'lighter' : 'source-over'; }
  save() { let o = this.st[this.sp]; if (!o) o = this.st[this.sp] = {}; gxCopy(o, this); this.sp++; }
  restore() { if (this.sp > 0) gxCopy(this, this.st[--this.sp]); }
  setTransform(a, b, c, d, e, f) { this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f; }
  transform(a, b, c, d, e, f) { const A = this.a, B = this.b, C = this.c, D = this.d; this.e += A * e + C * f; this.f += B * e + D * f; this.a = A * a + C * b; this.b = B * a + D * b; this.c = A * c + C * d; this.d = B * c + D * d; }
  translate(x, y) { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
  scale(x, y) { this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
  rotate(r) { const s = Math.sin(r), k = Math.cos(r), A = this.a, B = this.b, C = this.c, D = this.d; this.a = A * k + C * s; this.b = B * k + D * s; this.c = C * k - A * s; this.d = D * k - B * s; }
  setLineDash(d) { this.dash = d && d.length ? d : null; }
  createLinearGradient(a, b, c, d) { return new GxGrad(a, b, c, d); }
  measureText(t) { gxProbe.font = this.font; return gxProbe.measureText(t); }
  // ---------- ปล่อยสามเหลี่ยม ----------
  col(c) { let a = this.globalAlpha * c[3]; a = a < 0 ? 0 : a > 1 ? 1 : a; return ((this.add ? 0 : Math.round(a * 255)) << 24 | Math.round(c[2] * a) << 16 | Math.round(c[1] * a) << 8 | Math.round(c[0] * a)) >>> 0; }
  colI() { const a = Math.round(Math.max(0, Math.min(1, this.globalAlpha)) * 255); return ((this.add ? 0 : a) << 24 | a << 16 | a << 8 | a) >>> 0; }
  use(k) { if (k !== this.tx) { this.bat.push(this.tx, this.n); this.tx = k; } }
  v(x, y, u, w, l, c) { const i = this.n++ * 6, F = this.F; F[i] = x; F[i + 1] = y; F[i + 2] = u; F[i + 3] = w; F[i + 4] = l; this.U[i + 5] = c; }
  tri(x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2, l, c) {
    if (this.n + 40 > this.cap) this.buf(this.cap * 2);
    if (!this.cl) { this.v(x0, y0, u0, v0, l, c); this.v(x1, y1, u1, v1, l, c); this.v(x2, y2, u2, v2, l, c); return; }
    let p = [[x0, y0, u0, v0], [x1, y1, u1, v1], [x2, y2, u2, v2]]; const q = this.cl, n = q.length / 2;
    for (let i = 0; i < n && p.length; i++) { const ax = q[i * 2], ay = q[i * 2 + 1], j = (i + 1) % n, dx = q[j * 2] - ax, dy = q[j * 2 + 1] - ay, o = [], D = r => dx * (r[1] - ay) - dy * (r[0] - ax); for (let k = 0; k < p.length; k++) { const s = p[k], e = p[(k + 1) % p.length], ds = D(s), de = D(e); if (ds >= 0) o.push(s); if ((ds >= 0) !== (de >= 0)) { const t = ds / (ds - de); o.push(s.map((z, m) => z + (e[m] - z) * t)); } } p = o; }
    for (let k = 1; k + 1 < p.length; k++) { if (this.n + 40 > this.cap) this.buf(this.cap * 2); for (const r of [p[0], p[k], p[k + 1]]) this.v(r[0], r[1], r[2], r[3], l, c); }
  }
  quad(x, y, w, h, u0, v0, u1, v1, l, c) {
    const a = this.a, b = this.b, C = this.c, d = this.d, X = a * x + C * y + this.e, Y = b * x + d * y + this.f, wx = a * w, wy = b * w, hx = C * h, hy = d * h;
    this.tri(X, Y, X + wx, Y + wy, X + wx + hx, Y + wy + hy, u0, v0, u1, v0, u1, v1, l, c); this.tri(X, Y, X + wx + hx, Y + wy + hy, X + hx, Y + hy, u0, v0, u1, v1, u0, v1, l, c);
  }
  fillRect(x, y, w, h) { if (this._fc) { this.use(0); this.quad(x, y, w, h, 0.001, 0.001, 0.001, 0.001, 0, this.col(this._fc)); } else { this.beginPath(); this.rect(x, y, w, h); this.fill(); } }
  clearRect(x, y, w, h) { const f = this._f; this.fillStyle = '#000'; this.fillRect(x, y, w, h); this.fillStyle = f; }
  drawImage(img, x, y, w, h, X, Y, W, H) {
    if (this.globalAlpha <= 0.002) return; const t = gxTex(img); if (!t) return; let sx = 0, sy = 0, sw = t.w, sh = t.h;
    if (X !== undefined) { sx = x; sy = y; sw = w; sh = h; x = X; y = Y; w = W; h = H; if (sx < 0) { x -= sx * w / sw; w += sx * w / sw; sw += sx; sx = 0; } if (sy < 0) { y -= sy * h / sh; h += sy * h / sh; sh += sy; sy = 0; } if (sx + sw > t.w) { const k = (t.w - sx) / sw; w *= k; sw *= k; } if (sy + sh > t.h) { const k = (t.h - sy) / sh; h *= k; sh *= k; } if (sw <= 0 || sh <= 0) return; } else if (w === undefined) { w = sw; h = sh; }
    if (t.big) { this.use(t.big); this.quad(x, y, w, h, sx / t.w, sy / t.h, (sx + sw) / t.w, (sy + sh) / t.h, 0, this.colI()); }
    else { this.use(0); this.quad(x, y, w, h, (t.x + sx) / GX_S, (t.y + sy) / GX_S, (t.x + sx + sw) / GX_S, (t.y + sy + sh) / GX_S, t.l, this.colI()); }
  }
  // ---------- เส้นและรูปทรง ----------
  beginPath() { this.pt.length = 0; this.sub.length = 0; }
  moveTo(x, y) { this.sub.push(this.pt.length); this.pt.push(this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f); }
  lineTo(x, y) { if (!this.sub.length) this.sub.push(0); this.pt.push(this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f); }
  closePath() { const s = this.sub[this.sub.length - 1]; if (s !== undefined && this.pt.length > s) { this.pt.push(this.pt[s], this.pt[s + 1]); } }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.lineTo(x, y); }
  arc(x, y, r, s, e, cc) { this.ellipse(x, y, r, r, 0, s, e, cc); }
  ellipse(x, y, rx, ry, rot, s, e, cc) {
    const T = 6.283185307; let d = e - s; if (!cc) d = d >= T ? T : ((d % T) + T) % T; else d = -d >= T ? -T : -(((-d % T) + T) % T); if (!d) { this.lineTo(x + Math.cos(s) * rx, y + Math.sin(s) * ry); return; }
    const R = Math.max(rx, ry) * Math.sqrt(Math.max(Math.abs(this.a * this.d - this.b * this.c), 0.01)), n = Math.max(3, Math.min(56, Math.ceil(Math.abs(d) * (1.1 + Math.sqrt(R) * 0.72)))), cr = rot ? Math.cos(rot) : 1, sr = rot ? Math.sin(rot) : 0;
    for (let i = 0; i <= n; i++) { const q = s + d * i / n, u = Math.cos(q) * rx, v = Math.sin(q) * ry; this.lineTo(x + u * cr - v * sr, y + u * sr + v * cr); }
  }
  quadraticCurveTo(cx, cy, x, y) { const p = this.pt, l = p.length; if (!l) { this.moveTo(cx, cy); } const X0 = p[p.length - 2], Y0 = p[p.length - 1], X1 = this.a * cx + this.c * cy + this.e, Y1 = this.b * cx + this.d * cy + this.f, X2 = this.a * x + this.c * y + this.e, Y2 = this.b * x + this.d * y + this.f, n = Math.max(3, Math.min(20, Math.ceil(Math.sqrt(Math.hypot(X1 - X0, Y1 - Y0) + Math.hypot(X2 - X1, Y2 - Y1)) * 0.8))); for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t; p.push(m * m * X0 + 2 * m * t * X1 + t * t * X2, m * m * Y0 + 2 * m * t * Y1 + t * t * Y2); } }
  clip() { const p = this.pt.slice(this.sub[0], this.sub[1]); let A = 0; const n = p.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; } if (A < 0) { const r = []; for (let i = n - 1; i >= 0; i--) r.push(p[i * 2], p[i * 2 + 1]); this.cl = r; } else this.cl = p; }
  fill() {
    let c, T, uv = null; if (this._fc) c = this.col(this._fc);
    else { const g = this._f, t = gxTex(g.strip()); if (!t) return; T = t; c = this.colI(); const [x0, y0, x1, y1] = g.p, X0 = this.a * x0 + this.c * y0 + this.e, Y0 = this.b * x0 + this.d * y0 + this.f, dx = this.a * x1 + this.c * y1 + this.e - X0, dy = this.b * x1 + this.d * y1 + this.f - Y0, L = dx * dx + dy * dy || 1; uv = (x, y) => (t.x + 0.5 + 127 * Math.max(0, Math.min(1, ((x - X0) * dx + (y - Y0) * dy) / L))) / GX_S; }
    this.use(0); const P = this.pt, w = 0.001, V = T ? (T.y + 1.5) / GX_S : w, l = T ? T.l : 0;
    const tr = (i, j, k) => { const a = P[i], b = P[i + 1], d = P[j], e = P[j + 1], f = P[k], g = P[k + 1]; if (uv) this.tri(a, b, d, e, f, g, uv(a, b), V, uv(d, e), V, uv(f, g), V, l, c); else this.tri(a, b, d, e, f, g, w, w, w, w, w, w, 0, c); };
    for (let s = 0; s < this.sub.length; s++) {
      const a = this.sub[s]; let z = s + 1 < this.sub.length ? this.sub[s + 1] : P.length; while (z - a >= 6 && Math.abs(P[z - 2] - P[a]) < 0.01 && Math.abs(P[z - 1] - P[a + 1]) < 0.01) z -= 2; const n = (z - a) / 2; if (n < 3) continue;
      if (n === 3) { tr(a, a + 2, a + 4); continue; }
      let pos = 0, neg = 0, chg = 0, ld = 0, area = 0; for (let i = 0; i < n; i++) { const p = a + i * 2, q = a + (i + 1) % n * 2, r = a + (i + 2) % n * 2, dx = P[q] - P[p], dy = P[q + 1] - P[p + 1], x = dx * (P[r + 1] - P[q + 1]) - dy * (P[r] - P[q]); if (x > 0.001) pos++; else if (x < -0.001) neg++; area += P[p] * P[q + 1] - P[q] * P[p + 1]; const sd = dx > 0.001 ? 1 : dx < -0.001 ? -1 : 0; if (sd) { if (ld && sd !== ld) chg++; ld = sd; } }
      if ((!pos || !neg) && chg <= 2) { for (let i = 1; i + 1 < n; i++) tr(a, a + i * 2, a + i * 2 + 2); continue; }
      const id = []; for (let i = 0; i < n; i++) id.push(a + i * 2); const sg = area > 0 ? 1 : -1; let guard = n * 3;
      const X = (i, j, k) => ((P[j] - P[i]) * (P[k + 1] - P[i + 1]) - (P[j + 1] - P[i + 1]) * (P[k] - P[i])) * sg;
      while (id.length > 3 && guard-- > 0) { let cut = -1; for (let i = 0; i < id.length; i++) { const p = id[(i + id.length - 1) % id.length], q = id[i], r = id[(i + 1) % id.length]; if (X(p, q, r) <= 0) continue; let ok = true; for (const o of id) if (o !== p && o !== q && o !== r && X(p, q, o) >= 0 && X(q, r, o) >= 0 && X(r, p, o) >= 0) { ok = false; break; } if (ok) { cut = i; tr(p, q, r); break; } } if (cut < 0) break; id.splice(cut, 1); }
      for (let i = 1; i + 1 < id.length; i++) tr(id[0], id[i], id[i + 1]);
    }
  }
  strokeRect(x, y, w, h) { this.beginPath(); this.rect(x, y, w, h); this.stroke(); }
  stroke() {
    const P = this.pt, D = this.a * this.d - this.b * this.c; if (Math.abs(D) < 1e-6 || !(this.lineWidth > 0)) return; this.use(0); const c = this.col(this._sc);
    const ia = this.d / D, ib = -this.b / D, ic = -this.c / D, id = this.a / D;
    for (let s = 0; s < this.sub.length; s++) {
      const a = this.sub[s], z = s + 1 < this.sub.length ? this.sub[s + 1] : P.length, L = []; for (let i = a; i < z; i += 2) { const X = P[i] - this.e, Y = P[i + 1] - this.f, x = ia * X + ic * Y, y = ib * X + id * Y, m = L.length; if (m && Math.abs(L[m - 2] - x) + Math.abs(L[m - 1] - y) < 0.01) continue; L.push(x, y); }
      if (L.length < 4) continue; const m = L.length, cl = m > 6 && Math.abs(L[0] - L[m - 2]) + Math.abs(L[1] - L[m - 1]) < 0.02; if (cl) L.length = m - 2;
      if (!this.dash) { this.strip(L, cl, c); continue; }
      if (cl) L.push(L[0], L[1]); const ds = this.dash, tot = ds.reduce((p, q) => p + q, 0); let o = ((this.lineDashOffset % tot) + tot) % tot, k = 0; while (o >= ds[k]) { o -= ds[k]; k = (k + 1) % ds.length; } let left = ds[k] - o, cur = k % 2 ? null : [L[0], L[1]];
      for (let i = 2; i < L.length; i += 2) { let x = L[i - 2], y = L[i - 1]; const X = L[i], Y = L[i + 1]; let r = Math.hypot(X - x, Y - y); const ux = (X - x) / r, uy = (Y - y) / r; while (r > left) { x += ux * left; y += uy * left; r -= left; if (cur) { cur.push(x, y); this.strip(cur, false, c); cur = null; } else cur = [x, y]; k = (k + 1) % ds.length; left = ds[k]; } left -= r; if (cur) cur.push(X, Y); }
      if (cur && cur.length >= 4) this.strip(cur, false, c);
    }
  }
  strip(L, cl, c) { // แถบเส้นต่อเนื่อง มุมใช้จุดร่วมกัน จึงไม่ซ้อนทับเมื่อโปร่งใส
    const n = L.length / 2, h = this.lineWidth / 2, A = this.a, B = this.b, C = this.c, D = this.d, E = this.e, F = this.f, w = 0.001; let px, py, qx, qy, fx, fy, gx, gy;
    for (let i = 0; i < n; i++) {
      const p = i ? i - 1 : cl ? n - 1 : -1, q = i < n - 1 ? i + 1 : cl ? 0 : -1; let ax = 0, ay = 0, bx = 0, by = 0; if (p >= 0) { const x = L[i * 2] - L[p * 2], y = L[i * 2 + 1] - L[p * 2 + 1], l = Math.hypot(x, y) || 1; ax = -y / l; ay = x / l; } if (q >= 0) { const x = L[q * 2] - L[i * 2], y = L[q * 2 + 1] - L[i * 2 + 1], l = Math.hypot(x, y) || 1; bx = -y / l; by = x / l; }
      if (p < 0) { ax = bx; ay = by; } if (q < 0) { bx = ax; by = ay; } let mx = ax + bx, my = ay + by; const l = Math.hypot(mx, my); if (l < 0.05) { mx = ax; my = ay; } else { mx /= l; my /= l; } const k = h / Math.max(0.4, mx * ax + my * ay); mx *= k; my *= k;
      const x = L[i * 2], y = L[i * 2 + 1], X = A * (x + mx) + C * (y + my) + E, Y = B * (x + mx) + D * (y + my) + F, U = A * (x - mx) + C * (y - my) + E, V = B * (x - mx) + D * (y - my) + F;
      if (i) { this.tri(px, py, X, Y, U, V, w, w, w, w, w, w, 0, c); this.tri(px, py, U, V, qx, qy, w, w, w, w, w, w, 0, c); } else { fx = X; fy = Y; gx = U; gy = V; } px = X; py = Y; qx = U; qy = V;
    }
    if (cl) { this.tri(px, py, fx, fy, gx, gy, w, w, w, w, w, w, 0, c); this.tri(px, py, gx, gy, qx, qy, w, w, w, w, w, w, 0, c); }
  }
  fillText(t, x, y) { const k = t + '|' + this.font + '|' + this._f; let c = this.txt.get(k); if (!c) { gxProbe.font = this.font; const w = Math.ceil(gxProbe.measureText(t).width) + 8, h = Math.ceil(parseFloat(this.font.match(/([\d.]+)px/)[1]) * 1.6); c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.font = this.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = this._f; g.fillText(t, w / 2, h / 2); if (this.txt.size > 30) this.txt.clear(); this.txt.set(k, c); } const w = c.width / 2, h = c.height / 2; this.drawImage(c, this.textAlign === 'center' ? x - w / 2 : x - 4, this.textBaseline === 'middle' ? y - h / 2 : y - h * 0.66, w, h); }
  // ---------- จบเฟรม ----------
  end() {
    this.bat.push(this.tx, this.n); for (const [k, t] of GX.bigs) if (t.used < GX.fr - 240) { GX.ups.push({ del: k }); GX.bigs.delete(k); t.tag = -1; }
    const d = { w: cv.width, h: cv.height, lin: !!this.imageSmoothingEnabled, ups: GX.ups, buf: this.F.buffer, n: this.n, bat: this.bat.slice() }; GX.ups = []; GX.ndc = this.bat.length / 2; GX.nv = this.n;
    if (GX.mode === 'main') { if (!GX.be.frame(d)) gxStart(false); else GX.sent++; return; }
    const w = GX.w; GX.pend++; this.F = new Float32Array(0); // บัฟเฟอร์ถูกส่งต่อให้ worker แล้ว
    const post = () => { if (GX.w === w) w.postMessage(d, [d.buf, ...d.ups.filter(u => u.src).map(u => u.src)]); };
    const jobs = d.ups.filter(u => u.src).map(u => createImageBitmap(u.src, { premultiplyAlpha: 'premultiply' }).then(b => { u.src = b; }, () => { u.bad = 1; }));
    if (!jobs.length && !GX.wait) post(); else { GX.wait = (GX.wait || 0) + 1; GX.q = GX.q.then(() => Promise.all(jobs)).then(() => { d.ups = d.ups.filter(u => !u.bad); post(); GX.wait--; }); }
  }
}
const gxWant = () => { try { return localStorage.getItem(GX_KEY) !== '0'; } catch (e) { return true; } };
// เริ่ม/เริ่มใหม่ตัววาด (ย้ายเข้า-ออก worker หรือเมื่อ iOS คืนหน่วยความจำ GPU ไปแล้ว)
function gxStart(worker) {
  const old = GX.c; if (GX.w) GX.w.terminate(); if (GX.url) URL.revokeObjectURL(GX.url); gxReset(); const c = document.createElement('canvas'); c.id = 'gamegl'; c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;image-rendering:pixelated'; c.style.width = cv.style.width; c.style.height = cv.style.height;
  Object.assign(GX, { c, w: null, url: null, be: null, pend: 0, skip: 0, live: false, pool: [], q: Promise.resolve(), wait: 0 });
  if (worker) {
    const src = gxBackend.toString() + ";let b;onmessage=e=>{const d=e.data;if(d.c){b=gxBackend(d.c);if(!b)postMessage({err:'gl'});return}if(b.frame(d))postMessage({buf:d.buf},[d.buf]);else postMessage({err:'lost'})}";
    GX.url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); const w = GX.w = new Worker(GX.url), o = c.transferControlToOffscreen(); GX.mode = 'worker'; w.postMessage({ c: o }, [o]);
    const fail = m => { if (GX.w !== w) return; if (m === 'lost' && ++GX.lost < 4) { gxStart(true); return; } hzStop(m); }; w.onerror = () => fail('worker'); w.onmessage = e => { if (GX.w !== w) return; if (e.data.err) { fail(e.data.err); return; } GX.pend--; GX.sent++; GX.live = true; if (GX.pool.length < 4) GX.pool.push(e.data.buf); if (old && old.isConnected) old.remove(); };
  } else { GX.mode = 'main'; try { GX.be = gxBackend(c); } catch (e) { GX.be = null; } if (!GX.be) { try { localStorage.setItem(GX_KEY, '0'); } catch (e) {} location.reload(); return; } GX.live = true; if (old) old.remove(); c.addEventListener('webglcontextlost', e => e.preventDefault()); }
  cv.after(c);
}
GX.lost = 0;
function gxMake() { // เลือกตัววาดตอนเปิดเกม
  if (gxWant()) { try { const g = document.createElement('canvas').getContext('webgl2'); if (g && g.getParameter(g.MAX_TEXTURE_SIZE) >= 4096) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); GX.on = true; gxWatch(); gxReset(); return new GCtx(); } } catch (e) {} }
  return cv.getContext('2d');
}
