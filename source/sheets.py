import numpy as np,base64,io
from PIL import Image
U='/home/claude/newchar/sheet_'
o={}
for cls,f in [('Vanguard','V'),('Arcanist','M'),('Stalker','S')]:
    a=np.array(Image.open(U+f+'.png').convert('RGBA')); a[a[...,3]==0]=0
    u,inv=np.unique(a.reshape(-1,4),axis=0,return_inverse=True); assert len(u)<=256
    p=Image.fromarray(inv.reshape(a.shape[:2]).astype('uint8'),'P'); p.putpalette(u[:,:3].astype('uint8').tobytes())
    b=io.BytesIO(); p.save(b,'PNG',optimize=True,transparency=bytes(u[:,3].astype('uint8').tolist()))
    assert (np.array(Image.open(io.BytesIO(b.getvalue())).convert('RGBA'))[...,3]==a[...,3]).all()
    o[cls]=base64.b64encode(b.getvalue()).decode(); print(cls,len(b.getvalue()))
open('sheets/sheets.js','w').write('// แผ่นภาพตัวละคร 3 อาชีพ (224x176 ต่อเฟรม, 8 เฟรม x ยืน/เดิน/โจมตี x หน้า/หลัง)\nconst HERO_SRC = {'+','.join(f"{k}: 'data:image/png;base64,{v}'" for k,v in o.items())+'};\n')

import json
J=json.load(open('/home/claude/newchar/pose.json'))
open('sheets/sheets.js','a').write('// จุดจับอาวุธต่อเฟรม [x, y, มุม, ง้างสาย, มีลูกธนู, เรืองแสง] แถว ยืน/เดิน/โจมตี\nconst HERO_POSE = '+json.dumps({'Vanguard':J['V'],'Arcanist':J['M'],'Stalker':J['S']},separators=(',',':'))+';\n')
