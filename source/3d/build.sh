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
D='/home/claude/sg3/'; U='https://gaokishi.github.io/soulgate/'; ds='เกมแอ็กชัน RPG จิบิบนเบราว์เซอร์ ฝ่าเมืองโคม ล่าบอส และเปิดประตูวิญญาณ'
head='<link rel="icon" type="image/png" sizes="48x48" href="icon-48.png"><link rel="icon" type="image/png" sizes="512x512" href="icon.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#2b1a6b"><meta name="description" content="'+ds+'"><meta property="og:type" content="website"><meta property="og:title" content="Soulgate"><meta property="og:description" content="'+ds+'"><meta property="og:url" content="'+U+'"><meta property="og:image" content="'+U+'share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
t=t.replace('</head>',head+'<style>#portrait,#panel canvas.cv,#panel img{image-rendering:auto!important}\n'+open(D+'title.css').read()+'</style></head>',1)
import re
m=re.search(r'<body[^>]*>',t); t=t[:m.end()]+open(D+'title.html').read()+t[m.end():]
open(f,'w').write(t)
P
