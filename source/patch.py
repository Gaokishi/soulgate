import re,os
S='src/'
def sub(f,pairs):
    t=open(S+f,encoding='utf-8').read()
    for a,b,*n in pairs:
        c=t.count(a); want=n[0] if n else 1
        assert c==want,(f,a[:70],c)
        t=t.replace(a,b)
    open(S+f,'w',encoding='utf-8').write(t)
sub('game.js',[
 ("ax = input.mx + G.cam.x - P.x; ay = input.my + G.cam.y - P.y; }","[ax, ay] = unS(input.mx + G.cam.x - isoX(P.x, P.y), input.my + G.cam.y - isoY(P.x, P.y) + 8); }"),
 ("P.face = a.x >= 0 ? 1 : -1; P.swing = 0.18;","faceTo(P, a.x, a.y); P.swing = 0.18;"),
 ("if (k.KeyS || k.ArrowDown) my += 1;\n  const m = Math.hypot(mx, my);","if (k.KeyS || k.ArrowDown) my += 1;\n  const m = Math.hypot(mx, my); [mx, my] = unS(mx, my);"),
 ("if (Math.abs(P.dx) > 0.1) P.face = P.dx > 0 ? 1 : -1;","faceTo(P, P.dx, P.dy);"),
 (" if (!input.touchAim && Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1; if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1; }"," if (!(P.swing > 0)) faceTo(P, mx, my); }"),
 ("if (!G.dead && Math.abs(a.x) > 0.2) P.face = a.x > 0 ? 1 : -1; }","if (!G.dead && (G.scene === 'dungeon' || !P.moving)) faceTo(P, a.x, a.y); }"),
 ("tx = clamp(P.x - VIEW_W / 2, 0, wr.w - VIEW_W), ty = clamp(P.y - VIEW_H / 2, -over, wr.h - VIEW_H);","tx = isoX(P.x, P.y) - VIEW_W / 2, ty = isoY(P.x, P.y) - VIEW_H / 2 - 16 - over * 0.3;"),
 ("p.y - (P.y - 8)) < 11","p.y - P.y) < 11"),
 ("G.eprojs.push({ x: e.x, y: e.y - 8,","G.eprojs.push({ x: e.x, y: e.y,"),
 ("if (Math.abs(dx) > 1) e.face = dx > 0 ? 1 : -1;","faceTo(e, dx, dy);"),
 ("P.face = e.x >= P.x ? 1 : -1;","faceTo(P, e.x - P.x, e.y - P.y);"),
 ("townBg = townBg || bakeTint(buildTownBackground(), 'Town');","townBg = townBg || buildTownIso(); G.props = TOWN_PROPS;"),
 ("bakeTint(buildDungeonBackground(stage, M), G.zone.id);","buildMazeIso(stage, M);"),
 ("function addText(x, y, txt, col, big) { if (G.texts.length > 22) G.texts.shift(); G.texts.push({ x, y,","function addText(x, y, txt, col, big) { if (G.texts.length > 22) G.texts.shift(); const an = anchorOf(x, y); G.texts.push({ x, y, ox: Math.round(isoX(x, an) - x), oy: Math.round(isoY(x, an) - an),"),
])
sub('tower.js',[("G.bg = G.dunBg = buildTowerBg(f); }","G.bg = G.dunBg = buildTowerIso(f); }"),("({ x: x - 15, y: y - 8, w: 30, h: 11 })","({ x: x - 13, y: y - 13, w: 26, h: 26 })")])
sub('skills2.js',[
 ("const m = Math.hypot(mx, my); return m > 0.1 ? [mx / m, my / m] : null; }","const m = Math.hypot(mx, my); [mx, my] = unS(mx, my); return m > 0.1 ? [mx / m, my / m] : null; }"),
 ("s.y - 8 + Math.sin(s.a) * 10","s.y + Math.sin(s.a) * 10"),
 ("s.face = e.x > s.x ? 1 : -1;","faceTo(s, e.x - s.x, e.y - s.y);"),
 ("ctx.scale(1, 0.85); ctx.globalAlpha = 0.55; ctx.drawImage(vCircle('#b070ff', 5)","ctx.globalAlpha = 0.55; ctx.drawImage(vCircle('#b070ff', 5)"),
 ("ctx.arc(f.x + Math.cos(a) * d, f.y - 6 - k * 14 + Math.sin(a) * d * 0.7, r, 0, 6.3)","ctx.arc(f.x + Math.cos(a) * d * KX, f.y - 6 - k * 14 + Math.sin(a) * d * KY, r, 0, 6.3)"),
 ("drawImg(chibiImg(playerDesc(save), fr), s.x","drawImg(chibiImg(backOf(playerDesc(save), s.back), fr), s.x"),
])
t=open(S+'skills2.js',encoding='utf-8').read()
# ภาพที่วาดด้วยพิกัดโลก -> แปลงใน iso.js
open(S+'skills2.js','w',encoding='utf-8').write(t)
sub('boss.js',[("y: e.y - 6, a, arc","y: e.y, a, arc"),("y: e.y - 4, a: toP(e) + 0.785","y: e.y, a: toP(e) + 0.785"),("y: e.y - 8 + Math.sin(a) * 18","y: e.y + Math.sin(a) * 18"),
 ("P.x + (i ? input.stick.x * 14 : 0), y: P.y + (i ? input.stick.y * 14 : 0)","P.x + (i ? unS(input.stick.x, input.stick.y)[0] * 14 : 0), y: P.y + (i ? unS(input.stick.x, input.stick.y)[1] * 14 : 0)"),
 ("ctx.drawImage(s, Math.round(Math.cos(a) * R) - 6, Math.round(Math.sin(a) * R) - u + 4, 12, u);","STAND(Math.cos(a) * R, Math.sin(a) * R, () => ctx.drawImage(s, -6, -u + 4, 12, u));")])
t=open(S+'boss.js',encoding='utf-8').read(); t=re.sub(r"e\.face = Math\.cos\(a\) >= 0 \? 1 : -1;","faceTo(e, Math.cos(a), Math.sin(a));",t); t=t.replace('y: e.y - 10, vx: Math.cos(a + i','y: e.y, vx: Math.cos(a + i'); print('boss eproj',re.findall(r"eprojs\.push\(\{ x[^;]{0,150}",t)); open(S+'boss.js','w',encoding='utf-8').write(t)
sub('vfx.js',[
 ("out.push([f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, g *","out.push([f.x + Math.cos(a) * r * KX, f.y + Math.sin(a) * r * KY, g *"),
 ("x = f.x + Math.cos(a) * r + 14 * (1 - q), y = f.y + Math.sin(a) * r - 130 * (1 - q)","x = f.x + Math.cos(a) * r * KX + 14 * (1 - q), y = f.y + Math.sin(a) * r * KY - 130 * (1 - q)"),
 ("x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r; ctx.globalAlpha = (1 - k) * (c <","x = f.x + Math.cos(a) * r * KX, y = f.y + Math.sin(a) * r * KY; ctx.globalAlpha = (1 - k) * (c <"),
 ("ctx.arc(f.x, f.y, f.rad * (0.4 + i * 0.25), k * 9 + i * 2, k * 9 + i * 2 + 2.4)","ctx.ellipse(f.x, f.y, f.rad * (0.4 + i * 0.25) * KX, f.rad * (0.4 + i * 0.25) * KY, 0, k * 9 + i * 2, k * 9 + i * 2 + 2.4)"),
 ("ctx.translate(Math.sin(a) * R, -Math.cos(a) * R * 0.6 + 4)","ctx.translate(Math.sin(a) * R * KX, -Math.cos(a) * R * KY + 4)"),
 ("ctx.ellipse(0, 4, f.rad * 0.85, f.rad * 0.52,","ctx.ellipse(0, 4, f.rad * 0.85 * KX, f.rad * 0.85 * KY,"),
])
sub('vfxhd.js',[
 ("ctx.ellipse(0, 3, R * ease(k) * 1.05, R * ease(k) * 0.86,","ctx.ellipse(0, 3, R * ease(k) * 1.05 * KX, R * ease(k) * 1.05 * KY,"),
 ("x = Math.cos(a) * d * (0.45 + 0.6 * ease(q)), y = Math.sin(a) * d * 0.85 *","x = Math.cos(a) * d * KX * (0.45 + 0.6 * ease(q)), y = Math.sin(a) * d * KY *"),
 ("ctx.scale(1, 0.72); ctx.globalAlpha","ctx.globalAlpha"),
 ("ctx.arc(0, 0, R * (0.35 + 0.75 * q), 0, 6.3); ctx.fill(); }","ctx.ellipse(0, 0, R * (0.35 + 0.75 * q) * KX, R * (0.35 + 0.75 * q) * KY, 0, 0, 6.3); ctx.fill(); }"),
])
sub('models.js',[
 ("const eyes = (x, y, r, c, gap) => [","let MBACK = 0; const eyes = (x, y, r, c, gap) => MBACK ? [] : ["),
 ("function monsterImg(key, tint, frame, size) {","function monsterImg(key, tint, frame, size, back) {"),
 ("+ frame + '|' + N; if","+ frame + '|' + N + (back ? 'b' : ''); if"),
 ("parts = MODEL[def.kind](p[0], p[1], p[2], p[3], s, A).map(","parts = (MBACK = back ? 1 : 0, MODEL[def.kind](p[0], p[1], p[2], p[3], s, A)).map("),
 ("ctx.scale(1, 0.55); ctx.rotate(f.t * 4)","ctx.rotate(f.t * 4)"),
 # หลังตัวละคร
 ("  // แขนหน้า\n","""  if (d.back) L.push(pP(shade(main, -0.12), [[19, 26 + Y], [34, 26 + Y], [33, 39 + Y], [20.5, 39 + Y]], { cr: d.chest || O.pads ? 1 : 0 }), pLine(20.5, 37.6 + Y, 33, 37.6 + Y, 1.3, 1.3, O.belt || AU));
  // แขนหน้า
"""),
 ("  // หัว\n","""  if (d.back && O.cape) L.push(pP(O.cape, [[17, 26 + Y], [36, 26 + Y], [40 + sw * 0.6, 50], [34 + sw * 0.6, 48], [27 + sw * 0.6, 52], [20 + sw * 0.6, 48], [13 + sw * 0.6, 51]]), pP(shade(O.cape, -0.22), [[25, 28 + Y], [29, 28 + Y], [31 + sw * 0.6, 50], [27 + sw * 0.6, 52], [23 + sw * 0.6, 49.5]]), pLine(17, 27 + Y, 36, 27 + Y, 1, 1, AU, { f: 1 }));
  if (d.back && O.quiver) L.push(pLine(22, 25 + Y, 31, 41 + Y, 3.6, 3.2, '#5a3a5a'), pLine(21, 26 + Y, 25.5, 24.6 + Y, 1.4, 1.4, AU), pLine(18, 16 + Y, 23, 26 + Y, 0.8, 0.8, '#e8f8ff', { f: 1 }), pGem(17.6, 15 + Y, 2, 3, ice), pLine(22, 14 + Y, 25, 25 + Y, 0.8, 0.8, '#e8f8ff', { f: 1 }), pGem(22, 13 + Y, 2, 3, ice));
  // หัว
"""),
 ("  if (O.beard) L.push(","""  if (d.back) { const bc2 = O.hood && !d.helm ? cl : hair; L.push(pP(shade(bc2, -0.08), [[17.4, 12 + Y], [37.2, 12 + Y], [37.4, 19 + Y], [34, 25 + Y], [27, 26.4 + Y], [20.6, 25 + Y], [17, 19 + Y]]), pP(shade(bc2, 0.16), [[21, 13 + Y], [27, 12.4 + Y], [25, 19 + Y], [21.4, 20 + Y]], { f: 1 }), pLine(29, 14 + Y, 30, 24 + Y, 0.7, 0.4, shade(bc2, -0.35), { f: 1 }), pLine(33.6, 14 + Y, 33, 23 + Y, 0.7, 0.4, shade(bc2, -0.35), { f: 1 })); if (O.hood && !d.helm) L.push(pP(cl, [[17, 14 + Y], [19.4, 6 + Y], [28, 3 + Y], [35.4, 6 + Y], [37.6, 14 + Y], [37, 21 + Y], [32, 25.4 + Y], [22, 25.4 + Y], [17.4, 21 + Y]]), pLine(28, 4 + Y, 27.4, 24 + Y, 0.8, 0.6, shade(cl, -0.35), { f: 1 }), pP(shade(cl, 0.18), [[20, 8 + Y], [25.6, 5.4 + Y], [24.6, 15 + Y], [19.4, 16 + Y]], { f: 1 })); if (d.hair === 1 && !O.hood) L.push(pP(shade(hair, -0.05), [[17, 16 + Y], [37, 16 + Y], [36 + sw * 0.4, 37 + Y], [31, 34 + Y], [27, 38 + Y], [22, 34 + Y], [17 + sw * 0.4, 37 + Y]])); }
  if (O.beard && !d.back) L.push("""),
 ("  for (const [x, m] of [[22.5, 0], [30.5, 1]]) {","  if (d.back) return (spriteCache[id] = outlineHD(c));\n  for (const [x, m] of [[22.5, 0], [30.5, 1]]) {"),
])
# render
r=open(S+'render.js',encoding='utf-8').read()
def R(a,b,n=1):
    global r; assert r.count(a)==n,(a[:80],r.count(a)); r=r.replace(a,b)
R("function light(x, y, rad, col, a) { lights.push([x, y, rad, hex6(col), a]); }","function light(x, y, rad, col, a) { if (LM === 1) { x += LOX; y += LOY; } else if (LM === 2) { const X = isoX(x, y); y = isoY(x, y) + LOY; x = X; } lights.push([x, y, rad, hex6(col), a]); }")
R("Math.round(y - w * 0.36), w * 2, w * 0.72)","Math.round(y - w * 0.58), w * 2, w * 1.16)")
R("function drawFx(ground) {\n  for (const f of G.fx) {\n    if (VGROUND.has(f.k) !== !!ground) continue;\n","function fxBody(f) {\n  for (let once = 0; once < 1; once++) {\n")
R("ang = Math.atan2(P.aimY, P.aimX);","ang = sA(Math.atan2(P.aimY, P.aimX));")
R("chibiImg(playerDesc(save), frame)","chibiImg(backOf(playerDesc(save), P.back), frame)")
R("if (P.face < 0 && !dead) drawWeapon","if ((P.back || P.face < 0) && !dead) drawWeapon")
R("drawWeapon(save.cls, P.x - 7, P.y - 11 - hop, ang, P.swing);","drawWeapon(save.cls, P.x + 7 * P.face, P.y - 11 - hop, ang, P.swing);")
R("if (P.face >= 0 && !dead) drawWeapon","if (!P.back && P.face >= 0 && !dead) drawWeapon")
R("P.dx < 0 ? -1 : 1","P.dx < P.dy ? -1 : 1")
R("G.fx.push({ k: 'dot', x: P.x","G.fx.push({ k: 'dot', ox: LOX, oy: LOY, x: P.x",2)
R("bx = P.x + Math.cos(a) * ORBIT_R, by = P.y - 6 + Math.sin(a) * ORBIT_R * 0.75;","bx = P.x + Math.cos(a) * ORBIT_R * KX, by = P.y - 8 + Math.sin(a) * ORBIT_R * KY;")
R("ctx.fillRect(Math.round(P.x + P.aimX * 24), Math.round(P.y - 8 + P.aimY * 24), 2, 2);","ctx.fillRect(Math.round(P.x + isoX(P.aimX, P.aimY) * 24), Math.round(P.y - 8 + isoY(P.aimX, P.aimY) * 24), 2, 2);")
R("10 + Math.floor(e.anim * 2) % 8, e.size)","10 + Math.floor(e.anim * 2) % 8, e.size, e.back)")
R("ctx.arc(e.x, e.y + 2, e.size * 0.6 * a, 0, 6.3)","ctx.ellipse(e.x, e.y + 2, e.size * 0.6 * a, e.size * 0.3 * a, 0, 0, 6.3)")
R("a.x > 480, w = d","a.x - a.y > 160, w = d"); R("n.x > 480, false","n.x - n.y > 60, false")
open(S+'render.js','w',encoding='utf-8').write(r)
sub('ui.js',[("Math.hypot(n.x - wx, n.y - 18 - wy) < 28","Math.hypot(isoX(n.x, n.y) - wx, isoY(n.x, n.y) - 18 - wy) < 28")])
b=open('build.py').read().replace("'render.js','ui.js'","'render.js','iso.js','isoworld.js','ui.js'"); open('build.py','w').write(b)

sub('ui.js',[("function drawMinimap() {","function drawMinimapOld() {")]); sub('release.js',[("function drawGuide(cx, cy) {","function drawGuideOld(cx, cy) {")])
sub('render.js',[("c = mkCanvas(w, h); const g = c.getContext('2d'); g.font = font;","c = mkCanvas(w * 2, h * 2); const g = c.getContext('2d'); g.scale(2, 2); g.font = font;"),
 ("Math.round(x - c.width * sc / 2), Math.round(y - c.by * sc), c.width * sc, c.height * sc)","Math.round(x - c.width * sc / 4), Math.round(y - c.by * sc), c.width * sc / 2, c.height * sc / 2)")])

sub('template.html',[("Soulgate is a 2D pixel-art action RPG that","Soulgate is a 2D pixel-art action RPG seen from a tilted isometric camera that")])

sub('ui.js',[("Math.max(h / (small ? 300 : 360), w / 900)","Math.max(h / (small ? 375 : 430), w / 1075)")])
sub('render.js',[("sc = sc || 1;","sc = (sc || 1) * 1.25;"),("a.x, a.y + 28, d ?","a.x, a.y + 31, d ?")])

import re as _r
sub('models.js',[("function chibiImg(d, frame) {","function chibiImgOld(d, frame) {"),("img = chibiImg(d, frame || 0)","img = chibiImgOld(d, frame || 0)"),("function drawChibiTo(","function drawChibiToOld(")])
sub('chibi.js',[("return { eye: EYE_COLORS[save2.cls || 'Vanguard'],","return { hero: save2.cls || 'Vanguard', wt: WEAPONS[save2.wid] ? WEAPONS[save2.wid].tier : 1, eye: EYE_COLORS[save2.cls || 'Vanguard'],")])
sub('game.js',[("img: chibiImg(playerDesc(save), 3)","img: chibiImg(backOf(playerDesc(save), P.back), 3)")])
sub('render.js',[("chibiImg(backOf(playerDesc(save), P.back), frame)","chibiImg(backOf(playerDesc(save), P.back), heroOn(save.cls) ? heroFrame() : frame)"),
 ("Math.abs(Math.sin(P.step * Math.PI / 2)) * 1.2","heroOn(save.cls) ? 0 : Math.abs(Math.sin(P.step * Math.PI / 2)) * 1.2"),
 ("function drawWeapon(cls, x, y, ang, swing) {","function drawWeapon(cls, x, y, ang, swing) {\n  if (heroOn(cls)) return; // ภาพตัวละครถืออาวุธอยู่แล้ว"),
 ("chibiImg(desc, Math.floor(t * 1.5) % 2)","chibiImg(desc, heroOn(a.cls) ? 100 + Math.floor(t * 6) % 8 : Math.floor(t * 1.5) % 2)"),
 ("  drawWeaponAt(ctx, a.cls, w,","  if (!heroOn(a.cls)) drawWeaponAt(ctx, a.cls, w,")])
u=open(S+'ui.js',encoding='utf-8').read()
u,n=_r.subn(r'<div class="opt"><span class="sec">ทรงผม</span>.*?SKIN_TONES, \'skin\', [\w.]+\)\}</div>','',u); print('look ui',n)
u,n=_r.subn(r"\$\{town \? `<div class=\"opt\" style=\"margin-top:8px\"><span class=\"sec\">ผม</span>.*?L\.skin\)\}</div>` : ''\}",'',u); print('status ui',n)
a='เลือกรูปลักษณ์ของคุณ แล้วเลือกสายอาชีพ'; assert a in u; u=u.replace(a,'ตั้งชื่อ แล้วเลือกสายอาชีพ').replace(' ชุดเกราะที่สวมจะแสดงบนตัวละครจริง','')
open(S+'ui.js','w',encoding='utf-8').write(u)
b=open('build.py').read().replace("'ui.js','release.js'","'sheets.js','wpn.js','hero.js','ui.js','release.js'"); open('build.py','w').write(b)
sub('render.js',[("P.y - 9 + Math.sin(ang) * 14, 15, wc, 0.5)","P.y - 9 + Math.sin(ang) * 14, 15, wc, heroOn(save.cls) ? 0.22 : 0.5)")])
sub('data.js',[("let VIEW_W = 640,","let ZK = 1; const ZOOMS = [['ใกล้มาก', 0.84], ['ใกล้', 0.92], ['ปกติ', 1], ['ไกล', 1.1], ['ไกลมาก', 1.2]]; // ระยะกล้องที่ผู้เล่นเลือก\nlet VIEW_W = 640,")])
sub('ui.js',[("s = Math.max(h / (small ? 375 : 430), w / 1075);","s = Math.max(h / (small ? 375 : 430), w / 1075) / (ZK = (ZOOMS[save && save.zoom !== undefined ? save.zoom : 2] || ZOOMS[2])[1]);"),
 ("ตอนนี้ ${FPS.v} FPS</span></div>","ตอนนี้ ${FPS.v} FPS</span></div><div class=\"opt\"><span class=\"sec\">ระยะกล้อง</span>${ZOOMS.map((z, i) => `<button class=\"chip${(save.zoom === undefined ? 2 : save.zoom) === i ? ' on' : ''}\" data-act=\"camz\" data-k=\"${i}\">${z[0]}</button>`).join('')}</div>"),
 ("  lite() { G.lite = !G.lite;","  camz(i) { save.zoom = clamp(+i || 0, 0, 4); resize(); writeSave(); renderPanel(); },\n  lite() { G.lite = !G.lite;")])
sub('release.js',[("lite: !!o.lite, seen: true","lite: !!o.lite, zoom: int(o.zoom, 0, 4, 2), seen: true")])
sub('render.js',[("sc = (sc || 1) * 1.25;","sc = (sc || 1) * 1.25 * ZK;")])
sub('game.js',[("function newSave() { return { v: 1, alts: {},","function newSave() { return { v: 1, zoom: 2, alts: {},")])
sub('release.js',[("G.lite = !!s.lite; recompute();","G.lite = !!s.lite; resize(); recompute();")])
sub('game.js',[("[{ x: 432, y: 392 }, { x: 540, y: 392 }]","[{ x: 442, y: 356 }, { x: 550, y: 316 }]")])
sub('tower.js',[("every: 4, cap: 70","every: 2, cap: 120"),
 ("T.next = TOWER.every; if (T.out >= TOWER.per) T.wait = 1.5; return;","T.next = T.out >= TOWER.per ? 0.6 : TOWER.every; if (T.out >= TOWER.per) T.wait = 1.5; return;"),
 ("  if (T.left[T.f] <= 0) { T.wait -= dt; if (T.wait <= 0) towerNext(); }\n  else if (save.autoSkip) { T.next -= dt; if (T.next <= 0) towerNext(); } // คงจังหวะ 4 วิ ต่อชุดเดิม",
  "  if (save.autoSkip) { T.next -= dt; if (T.next <= 0) { towerNext(); T.next = 1.4; } } // เกิดครบ 50 แล้วขึ้นชั้นใหม่ทันที ไม่รอมอนตาย และคงจังหวะ 2 วิ\n  else if (T.left[T.f] <= 0) { T.wait -= dt; if (T.wait <= 0) towerNext(); }"),
 ("ทยอยเกิดครั้งละ 10 ทุก 4 วิ","ทยอยเกิดครั้งละ 10 ทุก 2 วิ")])
sub('ui.js',[("ออกทีละ 10 ทุก 4 วิ ออกครบแล้วกด “ไปชั้นต่อไป” ได้เลยแม้ยังฆ่าไม่หมด หรือเปิด AUTO SKIP ให้ไปต่อเอง","ออกทีละ 10 ทุก 2 วิ ออกครบแล้วกด “ไปชั้นต่อไป” ได้เลยแม้ยังฆ่าไม่หมด หรือเปิด AUTO SKIP ให้ขึ้นชั้นต่อไปทันทีที่ออกครบ 50 ตัว")])
sub('weapons.js',[("function weaponIcon(cls, tier) {","function weaponIconOld(cls, tier) {")])
sub('game.js',[("'stone', 'tower'];","'stone', 'tower', 'at'];"),("stone: 0, tower: 0, autoSkip","stone: 0, tower: 0, at: {}, autoSkip"),
 ("f.Health += 100 + 6 * (s.lvl - 1);","f.Health += baseHp(s.lvl);"),
 ("  const cdr = clamp(f.CooldownReduction, 0, 60);","  const am = applyAttrs(s, f, fx); f.Armor *= am.arm;\n  const cdr = clamp(f.CooldownReduction, 0, 60);"),
 ("f.Health * (1 + f.HealthPct / 100)), dmg: f.Damage * (1 + f.DamagePct / 100),","f.Health * (1 + f.HealthPct / 100) * am.hp), at: am, dmg: f.Damage * (1 + f.DamagePct / 100) * am.dmg,"),
 ("  P.hp -= d;\n","  { const c = Math.ceil(F.maxHp * hitCap(src)); if (d > c) d = c; }\n  P.hp -= d;\n  if (P.hp <= 0 && F.at.undy && !G.run.undy) { G.run.undy = true; P.hp = F.maxHp * 0.4; addText(P.x, P.y - 30, 'รอดตาย!', '#ffd84a', true); addRing(P.x, P.y, 60, '#ffd84a', 0.6); }\n"),
 ("  const d = Math.max(1, Math.round(amount * (save.cls","  let d = Math.max(1, Math.round(amount * (1 - F.at.dr) * (src && (src.boss || src.elite) ? 1 - F.at.bdr : 1) * (save.cls"),
 ("function healP(n) { if (G.dead || G.finished || n <= 0) return; n *=","function healP(n) { if (G.dead || G.finished || n <= 0) return; n *= F.at.heal; n *="),
 ("if (F.lok > 0) P.hp = Math.min(F.maxHp, P.hp + F.lok);","if (F.lok > 0 || F.at.lokp) P.hp = Math.min(F.maxHp, P.hp + (F.lok + F.maxHp * F.at.lokp) * F.at.heal);"),
 ("(0.004 + F.regen / 100) *","(0.004 + F.regen / 100) * F.at.heal *"),
 ("toast('เลเวลอัป! Lv ' + save.lvl,","toast('เลเวลอัป! Lv ' + save.lvl + ' · ได้แต้ม Stat 1 แต้ม',")])
sub('release.js',[("tower: int(s.tower, 0, 100, 0) };","tower: int(s.tower, 0, 100, 0), at: {} };\n    { let left = r.lvl; for (const a of ATTRS) { const v = Math.min(left, int(obj(s.at)[a.id], 0, AT_MAX, 0)); if (v) { r.at[a.id] = v; left -= v; } } }"),
 ("[['◆ วิญญาณ',","[['Stat', 'ได้แต้มเลเวลละ 1 แต้ม ลงในหน้า Stats เลือดน้อยให้ลง Toughness ครบทุก 15 แต้มได้พลังพิเศษ'], ['◆ วิญญาณ',")])
sub('ui.js',[("    return win('Status', `<div class=\"opt\">","    if (!UI.stTab) return atPanel();\n    return win('Status', AT_TABS() + `<div class=\"opt\">"),
 ("  camz(i) {","  stTab(i) { UI.stTab = +i; renderPanel(); },\n  atSel(k) { UI.atSel = k; renderPanel(); const d = document.querySelector('#panel .atd'); if (d) d.scrollIntoView({ block: 'nearest' }); },\n  atPt(k) { const [id, n] = k.split(':'), q = +n; UI.atSel = id; if (q < 0 && !needTown()) return; if (!atAdd(id, q)) return; atDone(); },\n  atAuto() { const n = atAuto(); if (n) toast('ลงแต้มให้ ' + n + ' แต้มแล้ว', '#a0ffd0'); atDone(); },\n  atReset() { if (!needTown()) return; save.at = {}; atDone(); toast('ล้างแต้ม Stat แล้ว ลงใหม่ได้ฟรี', '#ffd75a'); },\n  camz(i) {"),
 ("const towerSum = t =>","""const AT_TABS = () => `<div class="tabs2"><button class="chip${UI.stTab ? '' : ' on'}" data-act="stTab" data-k="0">แต้ม Stat</button><button class="chip${UI.stTab ? ' on' : ''}" data-act="stTab" data-k="1">ค่าทั้งหมด</button></div>`;
function atDone() { const r = P.hp / F.maxHp; recompute(); P.hp = F.maxHp * r; writeSave(); hudTick(true); renderPanel(); }
function atPanel() {
  const o = atOf(save), free = atFree(save), town = inTown(), st = topStage(), sel = AT_BY[UI.atSel] || ATTRS[0], sv = o[sel.id] || 0;
  const card = a => { const v = o[a.id] || 0; return `<div class="atc${sel === a ? ' on' : ''}" style="--c:${a.col}"><button class="atn" data-act="atSel" data-k="${a.id}"><b>${a.name}</b><small>${a.th} · ${a.per[0]}</small><span class="atp">${[1, 2, 3, 4, 5].map(i => `<i class="${v >= i * AT_STEP ? 'f' : ''}" style="--p:${clamp((v - (i - 1) * AT_STEP) / AT_STEP, 0, 1) * 100}%"></i>`).join('')}</span></button><em>${v}</em><button class="btn atb grey" aria-label="ลด ${a.name}" data-act="atPt" data-k="${a.id}:-1" ${v && town ? '' : 'disabled'}>−</button><button class="btn atb gold" aria-label="เพิ่ม ${a.name}" data-act="atPt" data-k="${a.id}:1" ${free && v < AT_MAX ? '' : 'disabled'}>+</button><button class="btn atb gold" aria-label="เพิ่ม ${a.name} 5 แต้ม" data-act="atPt" data-k="${a.id}:5" ${free && v < AT_MAX ? '' : 'disabled'}>+5</button></div>`; };
  const n = hitsToDie(st);
  return win('Stat', AT_TABS().replace('</div>', `<button class="btn gold ats" data-act="atAuto" ${free ? '' : 'disabled'}>ลงแต้มให้อัตโนมัติ</button><button class="btn grey ats" data-act="atReset" ${atUsed(save) && town ? '' : 'disabled'}>ล้างแต้ม</button><span class="soulc" style="color:${free ? '#b04a08' : 'var(--dim)'}">แต้มเหลือ ${free}</span></div>`) + `<div class="atsum"><span>HP <b>${fmt(F.maxHp)}</b></span><span>ดาเมจ <b>${fmt(F.dmg)}</b></span><span>ลดดาเมจ <b>${Math.round((1 - (1 - F.dr) * (1 - F.at.dr)) * 100)}%</b></span><span>มอนด่าน ${st} ตี <b class="${n <= 4 ? 'dn' : 'up'}">${n} ที</b>ถึงตาย</span></div><div class="atg">${ATTRS.map(card).join('')}</div><div class="atd" style="--c:${sel.col}"><b>${sel.name} ${sv}/${AT_MAX}</b> <span>ต่อ 1 แต้ม: ${sel.per.join(' · ')}</span><ol>${sel.tr.map((t, i) => `<li class="${sv >= (i + 1) * AT_STEP ? 'on' : ''}"><b>${(i + 1) * AT_STEP}</b> ${t}</li>`).join('')}</ol></div><p class="note" style="margin:6px 0 0">ได้ 1 แต้มทุกเลเวล ครบทุก 15 แต้มได้พลังพิเศษ · ลดหรือล้างแต้มได้ฟรีในเมือง</p>`, null, 'mid');
}
const towerSum = t =>""")])
sub('template.html',[("\n.tg { display: flex;","\n.atsum { display: flex; flex-wrap: wrap; gap: 2px 16px; font-size: 13px; margin-bottom: 7px; } .atsum b { color: #1d3c8e; } .atsum b.up { color: var(--good); } .atsum b.dn { color: var(--bad); }\n.btn.ats { padding: 4px 12px; font-size: 13px; min-height: 32px; }\n.atg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }\n.atc { display: flex; align-items: center; gap: 5px; padding: 4px 6px 4px 0; background: #fbf5e2; box-shadow: 0 0 0 1px #c8b888; border-radius: 6px; border-left: 5px solid var(--c); } .atc.on { box-shadow: 0 0 0 2px #2f8cf0; background: #eef6ff; }\n.atn { flex: 1; min-width: 0; border: 0; background: none; text-align: left; padding: 2px 0 2px 8px; font: inherit; color: var(--brown); cursor: pointer; min-height: 40px; } .atn b { display: block; font-size: 14px; line-height: 1.2; } .atn small { display: block; font-size: 11px; opacity: .8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.atp { display: flex; gap: 2px; margin-top: 3px; } .atp i { flex: 1; height: 5px; border-radius: 2px; background: linear-gradient(90deg, var(--c) var(--p), #ddd0aa var(--p)); } .atp i.f { box-shadow: 0 0 0 1px var(--c); }\n.atc em { font-style: normal; font-weight: 800; font-size: 18px; min-width: 24px; text-align: center; font-variant-numeric: tabular-nums; color: var(--c); } .btn.atb { padding: 0; min-width: 36px; height: 38px; font-size: 16px; }\n.atd { margin-top: 8px; padding: 7px 10px; border-left: 5px solid var(--c); background: #fbf5e2; font-size: 12px; line-height: 1.5; border-radius: 6px; } .atd > b { color: var(--c); font-size: 14px; } .atd ol { list-style: none; margin: 3px 0 0; padding: 0; } .atd li { opacity: .62; } .atd li b { display: inline-block; min-width: 24px; } .atd li.on { opacity: 1; font-weight: 700; color: var(--good); }\n.tg { display: flex;")])
b=open('build.py').read().replace("'tower.js','game.js'","'tower.js','stat.js','game.js'"); open('build.py','w').write(b)
sub('ui.js',[("setTxt('bd_passives',","setTxt('bd_status', atFree(save) > 0 ? '+' + atFree(save) : ''); setTxt('bd_passives',")])

sub('data.js',[("const EnemyHpScale = s => 1.4 *","// ผู้เล่นมีแต้ม Stat แล้ว: เลือดมอนตั้งแต่ด่าน 7 เพิ่มทีละนิด สูงสุด +35% ที่ด่าน 20\nconst EnemyHpScale = s => 1.4 * (1 + 0.025 * clamp(s - 6, 0, 14)) *")])
sub('data.js',[("const MasteryXp = l => Math.floor(25 * Math.pow(l, 1.5));","// ช่วงท้าย ๆ (30 ขึ้นไป) ใช้น้อยลง ให้ไปถึงปลุกพลังได้จริง\nconst MasteryXp = l => Math.floor(25 * Math.pow(l, 1.5) * (l > 30 ? Math.max(0.3, 1 - (l - 30) * 0.02) : 1));")])
sub('game.js',[("wf = weaponFx(WEAPONS[s.wid], lv); add(weaponStats(WEAPONS[s.wid], lv));","wf = weaponFx(WEAPONS[s.wid], lv), aw = awOn(s, s.wid), ws = weaponStats(WEAPONS[s.wid], lv); if (aw) { for (const k in wf) wf[k] = Math.round(wf[k] * AW_FX * 10) / 10; ws.Damage *= AW_DMG; } add(ws);"),
 ("  P.hp = Math.min(P.hp, F.maxHp);\n}\nfunction ensureLoadout","  awRecompute(); P.hp = Math.min(P.hp, F.maxHp);\n}\nfunction ensureLoadout"),
 ("toast(WEAPONS[save.wid].name + ' Mastery ' + w.lv, '#ffc8a0'); recompute();","toast(w.lv >= 100 ? WEAPONS[save.wid].name + ' Mastery 100! ปลุกพลังได้ในหน้า Weapons' : WEAPONS[save.wid].name + ' Mastery ' + w.lv, w.lv >= 100 ? '#ffe070' : '#ffc8a0'); recompute(); if (w.lv >= 100) hudTick(true);"),
 ("auraVal('dmg') - debVal('weak');","auraVal('dmg') + awVal('dmg') - debVal('weak');"),
 ("* (1 + bonus / 100), crit = Math","* (1 + bonus / 100) * awMul(e), crit = Math"),
 ("auraVal('asp') - debVal('numb')","auraVal('asp') + awVal('asp') - debVal('numb')"),
 ("sk.cd * (1 - F.cdr / 100);","sk.cd * (1 - F.cdr / 100) * F.cuCd;"),
 ("  castEffect(sk, id);\n  if (sk.basic && F.fx.shock","  awCast(slot, sk, id); castEffect(sk, id);\n  if (sk.basic && F.fx.shock"),
 ("  if (e.hp > 0) elementHit(e, d, x);","  if (e.hp > 0) elementHit(e, d, x); awHit(e, d);"),
 ("  e.dead = true; e.deadT = 0;","  e.dead = true; e.deadT = 0; awKill(e);"),
 ("if (d > c) d = c; }\n","if (d > c) d = c; } d = awHurt(d); if (d <= 0) return;\n"),
 ("updateOrbit(dt); updateSums(dt);","updateOrbit(dt); updateAwake(dt); updateSums(dt);")])
sub('chibi.js',[("WEAPONS[save2.wid].tier : 1, eye","WEAPONS[save2.wid].tier : 1, aw: awOn(save2, save2.wid) ? awDef(WEAPONS[save2.wid]).c : '', eye")])
sub('release.js',[("xp: num(obj(wp[k]).xp, 0, 1e9, 0) };","xp: num(obj(wp[k]).xp, 0, 1e9, 0), ...(obj(wp[k]).aw ? { aw: 1 } : {}), ...(obj(wp[k]).sn ? { sn: 1 } : {}) };")])
sub('ui.js',[("<small>Mastery ${w.lv}/100${need ? ` (${w.xp}/${need})` : ''} · Dmg","<small>${awOn(save, def.id) ? '<b style=\"color:' + shade(awDef(def).c, -0.4) + '\">✦ ปลุกพลัง</b> · ' : ''}Mastery ${w.lv}/100${need ? ` (${w.xp}/${need})` : ''} · Dmg"),
 ("<span></span></div>`;\n    }).join('');\n    return win('Weapons & Mastery', `<p","<span></span></div>${eqd ? awBox(def) : ''}`;\n    }).join('');\n    return win('Weapons & Mastery', `<p"),
 ("  camz(i) {","  awaken(id) { if (awakenWeapon(id)) { const on = awOn(save, id); hudTick(true); if (on) { closePanel(); toast(WEAPONS[id].name + ' ปลุกพลังแล้ว!', '#ffe070'); } else renderPanel(); } },\n  camz(i) {"),
 ("setTxt('bd_status', atFree","setTxt('bd_weapons', awReady(save.wid) && !save.wp[save.wid].sn ? '✦' : ''); setTxt('bd_status', atFree"),
 ("  { const c = el('ptcv'); if (c) ptInit(c); }","  { const c = el('ptcv'); if (c) ptInit(c); } box.querySelectorAll('.awc').forEach(c => { const g = c.getContext('2d'), t = +c.dataset.aw, h = heldWeapon(save.cls, t, save.cls === 'Stalker' ? -42 : -45, { aw: AWAKE[save.cls][t - 1][1] }), [x, y, w, q] = trimBox(h), z = Math.min(1, 118 / Math.max(w, q)); g.drawImage(h, x, y, w, q, 60 - w * z / 2, 60 - q * z / 2, w * z, q * z); });")])
sub('template.html',[("\n.atsum { display: flex;","\n.awb { display: flex; gap: 12px; align-items: center; margin: -2px 0 10px; padding: 10px 12px; border-radius: 0 0 8px 8px; border-left: 5px solid var(--c); background: #14183a; color: #eef2ff; font-size: 13px; line-height: 1.5; } .awb p { margin: 2px 0; } .awb b { color: var(--c); font-size: 14px; } .awb i.bn, .awb i.cu { font-style: normal; font-weight: 800; font-size: 11px; padding: 1px 7px; border-radius: 8px; color: #10142c; background: #8af0a8; } .awb i.cu { background: #ff9a9a; } .awb .nt { color: #aab4e0; font-size: 12px; } .awc { width: 96px; height: 96px; flex: none; image-rendering: pixelated; } .awb.lk .awc { filter: grayscale(.5) brightness(.75); }\n.awm { display: block; height: 7px; background: #2c3468; border-radius: 4px; margin-top: 6px; max-width: 260px; } .awm i { display: block; height: 100%; background: var(--c); border-radius: 4px; }\n.atsum { display: flex;")])
b=open('build.py').read().replace("'tower.js','stat.js'","'tower.js','stat.js','awake.js'"); open('build.py','w').write(b)

# ---------- โหมด 120 Hz ----------
b=open('build.py').read().replace("'hero.js','ui.js'","'hero.js','hz.js','ui.js'"); open('build.py','w').write(b)
sub('ui.js',[("  function frame(now) {\n    fpsTick(now);","  hzInit();\n  function step(now) {\n    const t0 = performance.now(); fpsTick(now); heroWarm();"),
 ("G.lastDraw = now; render(); hudTick(); }\n    } catch (err) { console.error(err); }\n    requestAnimationFrame(frame);\n  }","if (!hzBusy()) { G.lastDraw = now; render(); FPS.n++; } hudTick(); }\n    } catch (err) { console.error(err); }\n    hzCost(performance.now() - t0);\n  }\n  function frame(now) { step(now); hzRaf(now, step); requestAnimationFrame(frame); }"),
 ("cv.style.width = w + 'px'; cv.style.height = h + 'px';","cv.style.width = w + 'px'; cv.style.height = h + 'px'; if (GX.c) { GX.c.style.width = w + 'px'; GX.c.style.height = h + 'px'; }"),
 ("  camz(i) {","  hz() { hzToggle(); renderPanel(); },\n  glsw() { try { localStorage.setItem(GX_KEY, GX.on ? '0' : '1'); } catch (e) {} writeSave(); location.reload(); },\n  camz(i) {"),
 ("<div class=\"opt\"><span class=\"sec\">ระยะกล้อง</span>","<div class=\"acts\" style=\"margin:0 0 12px\"><button class=\"chip${HZ.on ? ' on' : ''}\" data-act=\"hz\" ${hzCan() ? '' : 'disabled'}>โหมด 120 Hz สำหรับ iPhone (ทดลอง): ${HZ.on ? 'เปิด' : 'ปิด'}</button>${HZ.err ? '<span class=\"note\" style=\"margin:0;align-self:center\">เครื่องนี้ใช้ไม่ได้ (' + HZ.err + ')</span>' : ''}<button class=\"chip${GX.on ? ' on' : ''}\" data-act=\"glsw\">ตัววาด WebGL: ${GX.on ? 'เปิด' : 'ปิด'}</button><span class=\"note\" style=\"margin:0;align-self:center\">${gxInfo()}</span></div><div class=\"opt\"><span class=\"sec\">ระยะกล้อง</span>")])

b=open('build.py').read().replace("'world.js','tower.js'","'world.js','gx.js','tower.js'"); open('build.py','w').write(b)
sub('render.js',[("ctx = cv.getContext('2d');\n","ctx = gxMake();\n")])
sub('ui.js',[("  FPS.n++; if (!FPS.t)","  if (!FPS.t)"),("FPS.v + ' FPS')","FPS.v + ' FPS · ' + HZ.cost.toFixed(1) + 'ms')")])

# ---------- ล็อกอิน / เซฟออนไลน์ ----------
b=open('build.py').read().replace("'release.js','passive.js'","'release.js','cloud.js','passive.js'")
b=b.replace("""<html lang="th">\\n<head>\\n<meta charset="utf-8">\\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\\n'+t[:i]""","""<html lang="th">\\n<head>\\n<meta charset="utf-8">\\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\\n<script>window.SG_WEB=1</script>\\n<script type="module" src="fb.js?v='+FBV+'"></script>\\n'+t[:i]""")
b=b.replace("import os\n","import os,hashlib\nFBV=hashlib.md5(open('/home/claude/isoarpg/web/fb.js','rb').read()).hexdigest()[:8]\n",1); assert 'SG_WEB' in b and 'cloud.js' in b; open('build.py','w').write(b)
sub('ui.js',[("""data-act="openSave">มีเซฟอยู่แล้ว</button></div>`""","""data-act="openSave">${CL_WEB ? 'ใช้รหัสเซฟ' : 'มีเซฟอยู่แล้ว'}</button>${clBtn()}</div>`"""),("return win('สร้างตัวละคร', `","return win('สร้างตัวละคร', `${clNote()}"),
 ("""<div class="sec">เซฟและคู่มือ</div><p class="note">เซฟเก็บในเบราว์เซอร์นี้เท่านั้น ถ้าล้างข้อมูลเว็บหรือเปลี่ยนเครื่องเซฟจะหาย ควรสำรองไว้</p>""","""${clBox()}<div class="sec">เซฟและคู่มือ</div>${CL.user ? '' : '<p class="note">เซฟเก็บในเบราว์เซอร์นี้เท่านั้น ถ้าล้างข้อมูลเว็บหรือเปลี่ยนเครื่องเซฟจะหาย ควรสำรองไว้</p>'}""")])
