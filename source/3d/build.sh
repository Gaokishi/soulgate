set -e; cd /home/claude/isoarpg; bash mk.sh >/dev/null 2>&1; cd src
python3 - <<'P'
import re
S='/home/claude/isoarpg/src/'
def ed(f,L):
    s=open(S+f).read()
    for a,b in L: assert a in s,(f,a); s=s.replace(a,b)
    open(S+f,'w').write(s)
ed('render.js',[("ctx = gxMake();","_g = 0; let ctx = cv.getContext('2d');")])
ed('ui.js',[("function startOnce() { if (booted) return;","function startOnce() { if (booted || !window.S3ready) return;")])
ed('hero.js',[("for (const k in HERO_SRC) {","for (const k in {}) {"),("const heroOn = cls => !!HERO_IMG[cls];","const heroOn = cls => true;")])
import os
open(S+'sheets.js','w').write("// แผ่นภาพพิกเซลเดิมเลิกใช้แล้ว\nconst HERO_SRC = {}, HERO_POSE = {};\n")
for f in sorted(os.listdir('/home/claude/sg3/patch')) if os.path.isdir('/home/claude/sg3/patch') else []: exec(open('/home/claude/sg3/patch/'+f).read())
P
cd ..; python3 build.py
python3 - <<'P'
import re
t=open('/home/claude/isoarpg/dist/soulgate-web.html').read()
i=t.rindex('</body>'); t=t[:i]+'<script src="models.js"></script>\n<script type="module" src="soul3d.js"></script>\n'+t[i:]
open('/home/claude/sg3/web/index.html','w').write(t); print(len(t))
P
python3 - <<'P'
f='/home/claude/sg3/web/index.html'; t=open(f).read()
t=t.replace('</head>','<style>#portrait,#panel canvas.cv,#panel img{image-rendering:auto!important}#sgload{position:fixed;inset:0;z-index:99;background:#10183a;color:#ffe9a0;display:grid;place-content:center;text-align:center;font:700 20px/1.5 "Noto Sans Thai",sans-serif}#sgload b{font-size:40px}</style></head>',1)
import re
m=re.search(r'<body[^>]*>',t); t=t[:m.end()]+'<div id="sgload"><b>SOULGATE</b><span id="sgmsg">กำลังโหลดโลกสามมิติ…</span></div><script>window.addEventListener("error",function(){if(!window.S3ready){var m=document.getElementById("sgmsg");if(m)m.textContent="โหลดไม่สำเร็จ ลองรีเฟรชอีกครั้ง"}},true);</script>'+t[m.end():]
open(f,'w').write(t)
P
