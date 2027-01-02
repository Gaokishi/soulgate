# คัดลอกเกมที่สร้างแล้วไปยัง repo พร้อมเลขรุ่นกันเบราว์เซอร์จำไฟล์เก่า
set -e; W=/home/claude/sg3/web; R=${1:-/home/claude/soulgate}
cp $W/{models.js,three.module.min.js,three.core.min.js,grass.jpg,dirt.jpg,pave.jpg,moontree.png,title.jpg,title-tall.jpg,logo.webp,icon.png,icon-180.png,icon-48.png,share.jpg} $R/
python3 - "$W" "$R" <<'P'
import sys,hashlib,re
W,R=sys.argv[1:]; h=lambda b:hashlib.md5(b).hexdigest()[:8]; rd=lambda f:open(f'{W}/{f}',encoding='utf-8').read(); wr=lambda f,s:open(f'{R}/{f}','w',encoding='utf-8').write(s)
v={}
for f in ('fx3d.js','icons3d.js'): s=rd(f); wr(f,s); v[f]=h(s.encode())
s=rd('soul3d.js')
for f in v: assert f"'./{f}'" in s; s=s.replace(f"'./{f}'",f"'./{f}?v={v[f]}'")
wr('soul3d.js',s); v3=h(s.encode()); vm=h(open(f'{W}/models.js','rb').read())
t=rd('index.html')
for a,b in (('src="models.js"',f'src="models.js?v={vm}"'),('src="soul3d.js"',f'src="soul3d.js?v={v3}"')): assert t.count(a)==1; t=t.replace(a,b)
for f in ('title.jpg','title-tall.jpg','logo.webp','icon.png','icon-180.png','icon-48.png','share.jpg'):
    n=f+'?v='+h(open(f'{W}/{f}','rb').read())
    for q in ('"','/'):
        t=t.replace(q+f+'"',q+n+'"')
wr('index.html',t); print('v',v3)
P
