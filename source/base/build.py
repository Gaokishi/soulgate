#!/usr/bin/env python3
import os,hashlib
FBV=hashlib.md5(open('/home/claude/isoarpg/web/fb.js','rb').read()).hexdigest()[:8]
R=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(R,'src')
parts=['data.js','sprites.js','chibi.js','icons.js','weapons.js','hd.js','vfx.js','models.js','boss.js','skills2.js','vfxhd.js','world.js','gx.js','tower.js','stat.js','awake.js','game.js','render.js','iso.js','isoworld.js','sheets.js','wpn.js','hero.js','hz.js','ui.js','release.js','cloud.js','passive.js','lantern.js','action3.js']
js='\n'.join(open(os.path.join(S,p),encoding='utf-8').read() for p in parts)
assert '</script' not in js
t=open(os.path.join(S,'template.html'),encoding='utf-8').read().replace('/*SCRIPT*/',js)
out=os.path.join(R,'dist','index.html'); W='''<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n'''
open(out,'w',encoding='utf-8').write(W+t+'\n</body></html>\n'); print(out,len(t))
# ไฟล์เดี่ยวสำหรับอัปขึ้นเว็บอื่น (itch.io ฯลฯ)
web=os.path.join(R,'dist','soulgate-web.html'); i=t.index('</style>')+8
open(web,'w',encoding='utf-8').write('<!doctype html>\n<html lang="th">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<script>window.SG_WEB=1</script>\n<script type="module" src="fb.js?v='+FBV+'"></script>\n'+t[:i]+'\n</head>\n<body>'+t[i:]+'\n</body>\n</html>\n')
