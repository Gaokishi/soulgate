from models import *
import chs
def prop(nm,fn,seed=9): reset(); REC.clear(); R.seed(seed); CUR[0]='root'; fn(); save(nm,*bake(REC,nm))
_fo=ch.foliage
ch.foliage=lambda loc,r,c='#5aa848',n=230,s=1,fl=.8:_fo(loc,r,c,150,s,fl)
s=open('/home/claude/work/exp2.py').read(); i=s.index('def lamp():'); j=s.index("prop('lamp',lamp)"); exec(s[i:j])
prop('tree',lambda:ch.tree((0,0,0),1,'#5aa848',None)); prop('tree2',lambda:ch.tree((0,0,0),1,'#ff9ab8',None)); prop('tree3',lambda:ch.tree((0,0,0),1,'#f09038',None)); prop('fern',lambda:ch.fern((0,0,0),1)); prop('bush',lambda:ch.foliage((0,0,.25),.65,'#4a9a58')); prop('stones',lambda:ch.stones([(0,0,.7),(.75,-.25,.42),(-.5,-.35,.3)])); prop('fence',lambda:ch.fence((-1.5,0),(1.5,0),4))
prop('lamp',lamp); prop('chest',chestb); prop('lid',chestl); prop('gate',gate)
for n,w,r in (('hut1','#fff0d4','#e8703a'),('hut2','#ffe4c8','#3a78c8'),('hut3','#fff0d4','#8a4ac8'),('hut4','#fff0d4','#e0a830')): prop(n,lambda:chs.hut((0,0,0),0,3.4,2.6,2.3,w,r))
def goods(g,p,i): c=('#ff8a3a','#7a2a6a','#ffcf3a','#e8342a','#8ac83a','#ff6a8a')[i]; ch.ball(ch.toon(c),p+V((0,-.05,.08)),.26,g)
for n,c in (('stall1','#e8584a'),('stall2','#f0902a'),('stall3','#8a50d0'),('stall4','#2aa89a')): prop(n,lambda:chs.stall((0,0,0),0,c,goods))
def stone(a='#a8a2b8'): return toon(a,hexm(hexm(a,'#000000',.15),'#5a3a7a',.4),hexm(a,'#fff6e0',.45),paint=.15)
def sgate():
    st=stone(); gd=toon(GOLD); pu=toon('#b99cff')
    for d in (-1,1):
        for k in range(4): box(st,(d*1.62,0,.42+k*.72),(.9-.05*(k%2),.95-.05*(k%2),.72),(0,0,.03*d*(k-1)))
        box(stone('#c8c2d8'),(d*1.62,0,3.25),(1.1,1.12,.26)); sweep(pu,[(d*1.62,0,3.3),(d*1.62,0,3.7),(d*1.62,0,4.15)],.24,.24); box(pu,(d*1.62,-.48,1.6),(.2,.08,.9))
    for i in range(9): a=math.pi*(i+.5)/9; box(st,(1.42*math.cos(a),0,2.55+1.15*math.sin(a)),(.62,.9,.52),(0,-a+math.pi/2,0))
    sweep(gd,[(-.34,-.46,3.72),(0,-.5,4.0),(.34,-.46,3.72)],.12,.08); ball(toon('#d8c8ff',spec=.1),(0,-.5,3.72),.34); box(st,(0,0,.06),(4.3,1.5,.14))
prop('sgate',sgate)
def tower():
    gd=toon(GOLD,spec=.1); z=0
    for r,h,c in ((1.7,2.6,'#8c96b8'),(1.36,2.0,'#9ca6c8'),(1.02,1.7,'#b0b8d8')):
        st=stone(c); seg(st,(0,0,z),(0,0,z+h),r,r*.94,n=14); 
        for k in range(int(h/.55)): ring(stone(hexm(c,'#4a4a7a',.25)),(0,0,z+.4+k*.55),r*(1-.06*k*.55/h)+.01,.02,n=28)
        z+=h; seg(gd,(0,0,z-.12),(0,0,z+.08),r+.14,r+.14,n=14)
        for a in (-1.57,-.5,-2.64) if r<1.6 else (): x,y=(r*.96)*math.cos(a),(r*.96)*math.sin(a); box(toon('#3a3050'),(x,y,z-.85),(.1,.46,.72),(0,0,a)); box(flat('#ffe28a'),(x*1.02,y*1.02,z-.85),(.1,.32,.56),(0,0,a))
    seg(toon('#3a68d0','#2a3a90','#8ac0ff'),(0,0,z),(0,0,z+2.1),1.36,.05,n=16); ring(gd,(0,0,z+.02),1.34,.05); ball(gd,(0,0,z+2.15),.26)
    ring(gd,(0,-1.58,.9),.72,.1,rot=(math.pi/2,0,0)); ball(toon('#0a5a78'),(0,-1.5,.9),(1.36,.34,1.4)); [box(gd,(d*.72,-1.6,.42),(.16,.2,.86)) for d in (-1,1)]; [box(stone('#c8c2d8'),(0,-1.9-.3*k,.16-.08*k),(1.9+.3*k,.4,.18)) for k in range(2)]
prop('tower',tower)
def crystal(c):
    m=toon(c,hexm(c,'#4a2a8a',.45),hexm(c,'#ffffff',.6),spec=.05)
    for x,y,h,r,t in ((0,0,1.5,.26,.05),(.34,.05,.95,.2,.35),(-.34,.0,1.05,.2,-.32),(.12,-.28,.7,.16,.1),(-.14,.28,.8,.17,-.1)): seg(m,(x,y,0),(x+t*h*.7,y*1.4,h*.72),r,r*1.05,n=6); seg(m,(x+t*h*.7,y*1.4,h*.72),(x+t*h,y*1.5,h),r*1.05,.01,n=6)
    rock(stone('#8a7ab8'),(.1,-.1,.06),(.9,.8,.24))
prop('crystal1',lambda:crystal('#d09aff')); prop('crystal2',lambda:crystal('#8ae0ff')); prop('crystal3',lambda:crystal('#ff9ad8')); prop('ice',lambda:crystal('#b8ecff'))
def cactus():
    g=toon('#4aa04a',hi='#a8e07a'); sweep(g,[(0,0,0),(0,0,.7),(0,0,1.5)],.26,.26,prof=lambda t:.95 if t<.8 else .95*math.sqrt(max(.01,1-((t-.8)/.2)**2))); 
    for d,z,h in ((1,.6,1.25),(-1,.85,1.4)): sweep(g,[(d*.16,0,z),(d*.52,0,z+.04),(d*.58,0,z+.26),(d*.58,0,h)],.15,.15,prof=lambda t:1 if t<.9 else .6)
    ball(toon('#ff7aa8'),(0,0,1.54),(.26,.26,.16)); ball(toon('#ffd24a'),(0,0,1.6),.1)
prop('cactus',cactus)
def pillar(c,h=2.0,broken=True):
    s_=stone(c); box(s_,(0,0,.12),(.95,.95,.24)); seg(s_,(0,0,.24),(0,0,h),.34,.3,n=12); [seg(stone(hexm(c,'#ffffff',.25)),(0,0,z),(0,0,z+.12),.38,.38,n=12) for z in (.24,h*.55)]
    if broken: rock(s_,(0,0,h),(.6,.6,.3)); rock(s_,(.7,-.3,.14),(.5,.4,.3))
    else: box(s_,(0,0,h+.1),(.9,.9,.24)); box(toon(GOLD),(0,0,h+.28),(1.0,1.0,.12))
prop('ruin',lambda:pillar('#e0bc78')); 
for n,c in (('pil1','#8aa088'),('pil2','#8a7ab8'),('pil3','#d8a860'),('pil4','#9ac0e0')): prop(n,lambda:pillar(c,3.4,False))
# walls: one block of 1 x 1 x 1.5, stretched along the run
def hedge():
    g=toon('#4a9a3c','#2a6a44','#a0dc60',paint=.1); l=toon('#7cc850'); box(g,(0,0,.72),(1.02,1.0,1.44),bev=.16); [ball(l,(x,y,1.36+.05*((x+y)>0)),(.62,.6,.4)) for x in (-.25,.25) for y in (-.25,.25)]; [ball(l,(x,y,z),(.3,.3,.26)) for x,y,z in ((-.2,-.5,.9),(.28,-.5,.5),(.5,.2,.9),(.5,-.2,.4),(-.3,.5,.7),(-.5,-.1,.6))]
def rockw(c,top,g=None):
    s_=stone(c); t=stone(top); box(s_,(0,0,.36),(1.02,1.0,.74),bev=.07); box(stone(hexm(c,'#ffffff',.1)),(-.26,0,1.02),(.5,.98,.6),bev=.07); box(s_,(.26,0,1.02),(.5,.98,.6),bev=.07); box(t,(0,0,1.42),(1.04,1.1,.2),bev=.05)
    if g: sweep(toon(g,hexm(g,'#4a2a8a',.4),hexm(g,'#ffffff',.6)),[(.1,-.1,1.5),(.12,-.12,1.72),(.18,-.16,2.0)],.13,.13); sweep(toon(g),[(-.2,.2,1.5),(-.24,.2,1.66),(-.3,.22,1.82)],.09,.09)
prop('wForest',hedge); prop('wCrystal',lambda:rockw('#7a66b8','#a08ee0','#e0a0ff')); prop('wDesert',lambda:rockw('#d0a05a','#ecc888')); prop('wIce',lambda:rockw('#8ab4dc','#e4f4ff','#d8f6ff'))
def torch(): st=toon('#6a4a3a'); seg(st,(0,0,0),(0,0,1.3),.07,.06); seg(toon(GOLD),(0,0,1.24),(0,0,1.42),.12,.18); sweep(flat('#ff8a2a'),[(0,0,1.4),(0,0,1.62),(.03,0,1.95)],.16,.16); sweep(flat('#ffe27a'),[(0,-.06,1.42),(0,-.07,1.56),(.02,-.05,1.76)],.1,.1)
prop('torch',torch)
def barrel(): w=toon('#b0783c',paint=.15); sweep(w,[(0,0,.02),(0,0,.4),(0,0,.8)],.36,.36,prof=lambda t:.84+.2*math.sin(math.pi*t)); [ring(toon('#6a6478'),(0,0,z),.35,.035) for z in (.2,.62)]; seg(toon('#7a4a28'),(0,0,.76),(0,0,.82),.28)
def crate(): w=toon('#c88a4a',paint=.15); d_=toon('#8a5a30'); box(w,(0,0,.38),(.74,.74,.74)); [box(d_,(x,y,.38),(.12,.12,.8)) for x in (-.36,.36) for y in (-.36,.36)]; [box(d_,(0,-.37,z),(.74,.06,.11)) for z in (.07,.7)]; [box(d_,(.37,0,z),(.06,.74,.11)) for z in (.07,.7)]
def table(): w=toon('#b0783c'); box(w,(0,0,.5),(2.6,1.1,.1)); box(toon('#fff4e4'),(0,0,.56),(1.5,1.14,.05)); [box(toon('#e8584a'),(x,0,.565),(.25,1.15,.05)) for x in (-.5,0,.5)]; [box(toon('#7a4a28'),(x,0,.24),(.14,.9,.48)) for x in (-1,1)]; [box(w,(0,y,.3),(2.5,.34,.09)) for y in (-.95,.95)]; [box(toon('#7a4a28'),(x,y,.14),(.12,.3,.28)) for x in (-.9,.9) for y in (-.95,.95)]; ball(toon('#ffcf6a'),(.9,.1,.68),(.4,.3,.24)); seg(toon('#e8584a'),(-.9,.1,.56),(-.9,.1,.82),.1)
def sign(): w=toon('#c8904e'); seg(toon('#7a4a28'),(0,0,0),(0,0,1.2),.06); box(w,(0,-.08,1.05),(.9,.08,.42)); [box(toon('#7a4a28'),(0,-.13,z),(.6,.03,.05)) for z in (1.12,.98)]
def rail(): w=toon('#b0783c'); [box(w,(0,0,z),(1.06,.12,.12)) for z in (.45,.8)]; box(toon('#7a4a28'),(-.5,0,.5),(.2,.2,1.05))
def ballista(): w=toon('#8a5a34'); g=toon('#6ad08a'); gd=toon(GOLD); [seg(w,(0,0,.5),(.45*math.cos(a),.45*math.sin(a),0),.07) for a in (.6,2.5,4.7)]; box(w,(0,-.1,.62),(.2,1.1,.16)); sweep(g,[(-.62,-.1,.66),(-.3,-.46,.68),(0,-.54,.68),(.3,-.46,.68),(.62,-.1,.66)],.07,.07,prof=lambda t:1); seg(toon('#fff0d0'),(0,.3,.74),(0,-.8,.74),.035); ball(gd,(0,-.84,.74),(.14,.24,.1)); [seg(toon('#fff0d0'),(d*.62,-.1,.68),(0,.3,.72),.015) for d in (-1,1)]
def banner(): gd=toon(GOLD); seg(gd,(0,0,0),(0,0,2.4),.05); ball(gd,(0,0,2.46),.2); seg(gd,(-.5,0,2.2),(.5,0,2.2),.04); box(toon('#ff5a4a'),(0,-.03,1.62),(.84,.05,1.1)); box(toon('#ffe9a0'),(0,-.07,1.7),(.34,.03,.34),(0,.785,0))
for n,f in dict(barrel=barrel,crate=crate,table=table,sign=sign,rail=rail,ballista=ballista,banner=banner).items(): prop(n,f)
for nm,f in (('mango',ch.mango),('chili',ch.chili),('coco',ch.coco),('durian',ch.durian)): prop(nm,lambda:f((0,0,0)),3)
OUT['_']={}; json.dump(OUT,open('/home/claude/work/sg/m2.json','w')); open('/home/claude/work/sg/m2.bin','wb').write(bytes(BLOB)); print(len(BLOB)/1e6,'MB')
