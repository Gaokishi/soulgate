from kit import *
W,H=(int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '1280x720').split('x'))
JS=open('scene.js').read()
with sync_playwright() as p:
    b,pg=page(p); d=pg.evaluate("([w,h])=>{%s}"%JS,[W,H])
    for k in d: save(d[k],f'l_{k}.png')
    b.close()
from PIL import Image
o=Image.new('RGBA',(W,H),'#4a3a7a')
for k in ('back','mobs','hero'):
    o.alpha_composite(Image.open(f'l_{k}.png').convert('RGBA'))
o.convert('RGB').resize((1280,720)).save('comp.png')
