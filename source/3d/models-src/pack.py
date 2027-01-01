"""merge the two exports into one compact file: 16-bit positions, palette colours, 2-bone skin"""
import json,numpy as np,base64
out={};blob=bytearray()
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(a.tobytes()); return o
for f in ('m1','m2'):
    H=json.load(open(f+'.json')); B=open(f+'.bin','rb').read()
    for k,d in H.items():
        if k=='_':
            if d: out['_']=d
            continue
        n=d['n']; g=lambda key,t,c:np.frombuffer(B,t,n*c,d[key]).reshape(n,c)
        p=g('p',np.float32,3); lo,hi=p.min(0),p.max(0); s=float((hi-lo).max())/65535; q=((p-lo)/s+.5).astype(np.uint16)
        c=g('c',np.uint8,4); pal,ix=np.unique(c,axis=0,return_inverse=True); assert len(pal)<256
        e={'n':n,'lo':[round(float(x),4) for x in lo],'hi':[round(float(x),3) for x in hi],'s':s,'p':put(q),'nm':put(g('nm',np.int8,4)[:,:3].copy()),'c':put(ix.astype(np.uint8).ravel()),'pal':[('%02x%02x%02x'%tuple(x[:3]))+('!' if x[3] else '') for x in pal],'ni':d['ni'],'i':put(np.frombuffer(B,np.uint16,d['ni'],d['i']))}
        if 'si' in d: si,sw=g('si',np.uint8,4),g('sw',np.uint8,4); e['sk']=put(np.stack([si[:,0],si[:,1],sw[:,0]],1).astype(np.uint8))
        out[k]=e
open('/home/claude/sg3/web/models.js','w').write('window.SG_INFO='+json.dumps(out,separators=(',',':'))+';window.SG_DATA="'+base64.b64encode(bytes(blob)).decode()+'";')
import gzip; d=open('/home/claude/sg3/web/models.js','rb').read(); print(len(d)/1e6,len(gzip.compress(d))/1e6)
