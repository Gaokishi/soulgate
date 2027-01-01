import re
s=open(S+'template.html').read()
i=s.index('    <div id="status" class="hp">'); j=s.index('    <div id="buffs">'); s=s[:i]+'''    <div id="purse"><span id="p_g"></span><span class="s" id="p_s"></span><span class="k" id="p_k"></span></div>
    <div class="orb" id="ol" role="img" aria-label="พลังชีวิต"><i id="hp"></i><b id="hptxt"></b></div>
    <div class="orb" id="om" role="img" aria-label="ค่าประสบการณ์"><i id="xp"></i><b id="xptxt"></b></div>
    <div id="msbar"><span id="mstxt"></span><u><i id="ms"></i></u></div>
'''+s[j:]
s=s.replace('<canvas id="mm" width="176" height="118">','<canvas id="mm" width="354" height="228">').replace('<div id="stage">','<style>'+open('/home/claude/sg3/theme3.css').read()+'</style>\n<div id="stage">',1)
s=re.sub(r'a 2D pixel-art action RPG seen from','a chibi ink-outline 3D action RPG seen from',s).replace('browser pixel MMORPGs','browser action RPGs')
open(S+'template.html','w').write(s)
s=open(S+'ui.js').read()
def cut(a,b,n):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+n+s[j:]
cut("  setTxt('stName',","  { const P0 = CLASSES[save.cls].pool","""  setTxt('p_g', fmt(save.gold)); setTxt('p_s', fmt(save.souls)); setTxt('p_k', fmt(save.stone));
  setSty('hp', 'transform', 'translateY(' + (100 - clamp(P.hp / F.maxHp, 0, 1) * 100).toFixed(1) + '%)'); setTxt('hptxt', fmt(Math.ceil(P.hp)) + '<small>/ ' + fmt(Math.ceil(F.maxHp)) + '</small>');
""")
cut("  setSty('xp', 'width'","  { const w = save.wp[save.wid]","  setSty('xp', 'transform', 'translateY(' + (100 - xpP).toFixed(1) + '%)'); setTxt('xptxt', 'Lv ' + save.lvl + '<small>' + (save.lvl >= MAX_LEVEL ? 'MAX' : xpP.toFixed(0) + '%') + '</small>');\n")
cut("setTxt('mstxt',"," }\n","setTxt('mstxt', 'อาวุธ Lv ' + (w ? w.lv : 1));")
cut("  const pk = JSON.stringify(playerDesc(save));","  el('tE').style.display","")
cut("h = heldWeapon(save.cls, t,"," });","h = awIcon(save.cls, t, AWAKE[save.cls][t - 1][1], 120); g.drawImage(h, 0, 0, 120, 120);")
cut("<button class=\"chip${HZ.on ?","</div><div class=\"opt\"><span class=\"sec\">ระยะกล้อง</span>","<span class=\"note\" style=\"margin:0;align-self:center\">เกมลดความละเอียดเองเมื่อเฟรมตก เพื่อรักษา 60 FPS</span>")
s=s.replace("${ORN_C('c1')}${ORN_C('c2')}${ORN_C('c3')}${ORN_C('c4')}${ORN_F('f1')}${ORN_F('f2')}","")
open(S+'ui.js','w').write(s)
s=open(S+'iso.js').read(); a="mmx.fillStyle = c; mmx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);"; assert a in s
s=s.replace(a,"mmx.fillStyle = '#3a2430'; mmx.beginPath(); mmx.arc(x, y, s + 1.6, 0, 6.3); mmx.fill(); mmx.fillStyle = c; mmx.beginPath(); mmx.arc(x, y, s, 0, 6.3); mmx.fill();"); s=s.replace("mmx.fillStyle = town ? '#0a1a10' : '#0c1028';","mmx.fillStyle = town ? '#5a8a4a' : '#4a3040';").replace("v ? '#3a6a9a' : '#1a2248'","v ? '#e8cfa4' : '#604a5a'").replace("box('#3a6a9a'","box('#e8cfa4'"); open(S+'iso.js','w').write(s)
s=open(S+'passive.js').read(); i=s.index("const glyphBits = {};"); j=s.index("\n",i); print('glyph line',len(s[i:j])); k=s.index("function drawGlyph",i)
s=s.replace("g.fillRect(x, y, s, s); } g.globalAlpha = 1;","g.beginPath(); g.arc(x, y, s * .7, 0, 6.3); g.fill(); } g.globalAlpha = 1;"); open(S+'passive.js','w').write(s)
