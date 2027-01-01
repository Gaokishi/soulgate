"""export concept models as light real-time meshes: one binary blob + json header"""
import sys, json, struct; sys.path.insert(0,'/home/claude/work')
import ch; from ch import *
import numpy as np
CUR=['root',None]; REC=[]
# lighter primitives, no baked outlines
_b=ch.ball
def ball(m,loc,size,g=None,rot=(0,0,0),ol=None,sub=4): return _b(m,loc,size,g,rot,0,{5:4,4:3,3:2}.get(sub,2) if max(tup(size))>.3 else 2)
_s=ch.sweep
def sweep(m,pts,w,th=None,g=None,c=None,ol=None,n=10,prof=None,sub=5): return _s(m,pts,w,th,g,c,0,6,prof,3 if sub==5 else 4)
_sg=ch.seg
def seg(m,a,b,r1,r2=None,g=None,n=20,ol=None,flatt=1): return _sg(m,a,b,r1,r2,g,min(n,10),0,flatt)
_r=ch.ring
def ring(m,loc,r,t=.03,arc=1.0,rot=(0,0,0),g=None,fl=1.0,ol=0,n=72): return _r(m,loc,r,t,arc,rot,g,fl,0,20)
_sf=ch.surf
def surf(m,f,nu=32,nv=12,g=None,ol=None,close=False): return _sf(m,f,max(8,nu//2),max(3,nv//2),g,0)
_f=ch.finish
def finish(*a,**k):
    a=list(a)
    if len(a)>6: a[6]=0
    else: k['ol']=0
    o=_f(*a,**k); REC.append((o,CUR[0])); return o
for k in ('ball','sweep','seg','ring','surf','finish'): setattr(ch,k,globals()[k])
_body,_head=ch.body,ch.head
def body(g,*a,**k):
    n=len(REC); r=_body(g,*a,**k); new=REC[n:]; tags=['legL']*3+['legR']*3+['spine']*4+['armL']*3+['armR']*3
    assert len(new)==len(tags),(len(new),len(tags))
    for i,t in enumerate(tags): REC[n+i]=(new[i][0],t)
    return r
def head(*a,**k): CUR[0]='head'; return _head(*a,**k)
ch.body,ch.head=body,head
_sk=ch.skirt
def skirt(m,r0,r1,z0,z1,g=None,*a,**k):
    o=CUR[0]; CUR[0]='cape' if z0>.72 else 'hips'; r=_sk(m,r0,r1,z0,z1,g,*a,**k); CUR[0]=o; return r
ch.skirt=skirt
def key(o):
    m=o.material_slots[0].material
    for k,v in M.items():
        if v==m: return k
def bake(recs,name,mw=None):
    bpy.context.view_layer.update(); P,N,C,F,T=[],[],[],[],[]; off=0
    for o,tag in recs:
        me=o.data; k=key(o); col=lin(k[1]); un=k[0]=='f'; w=o.matrix_world; w=(mw@w) if mw else w; n3=w.to_3x3().inverted().transposed(); me.calc_loop_triangles()
        for v in me.vertices: P.append(w@v.co); N.append((n3@v.normal).normalized()); C.append([int(255*c**(1/2.2)+.5) for c in col]+[255 if un else 0]); T.append(tag)
        fl=w.to_3x3().determinant()<0
        for t in me.loop_triangles: a=[i+off for i in t.vertices]; F.append(a[::-1] if fl else a)
        off+=len(me.vertices)
    return P,N,C,F,T
OUT={}; BLOB=bytearray()
def put(a):
    while len(BLOB)%4: BLOB.append(0)
    o=len(BLOB); BLOB.extend(a.tobytes()); return o
def save(name,P,N,C,F,T,skin=None):
    p=np.array([(v.x,v.z,-v.y) for v in P],np.float32); n=np.array([(v.x,v.z,-v.y,0) for v in N]); d={'n':len(p),'p':put(p),'nm':put((n*127).astype(np.int8)),'c':put(np.array(C,np.uint8)),'i':put(np.array(F,np.uint32 if len(p)>65535 else np.uint16).ravel()),'ni':len(F)*3}
    if skin: si,sw=zip(*skin); d['si']=put(np.array(si,np.uint8)); d['sw']=put((np.array(sw)*255+.5).astype(np.uint8))
    OUT[name]=d; print(name,len(p),'verts',len(F),'tris')
