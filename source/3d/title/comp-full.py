# รวมภาพ : ฟ้า + ฉาก + มอน + ฮีโร่ + แสงขอบ + โลโก้
import sys,math,random,subprocess,numpy as np
from PIL import Image,ImageFilter
W,H=(int(x) for x in sys.argv[1].split('x')); V=H>W; out=sys.argv[2]; random.seed(7)
k=H/1440 if not V else W/1440

CP,CT,FV=((0,1.3,17),(0,4.1,0),50) if V else ((0,1.5,16),(0,2.55,0),36)
def proj(y,z):
    p=math.atan2(CT[1]-CP[1],CP[2]); dy,dz=y-CP[1],CP[2]-z; f=1/math.tan(math.radians(FV/2)); d_=dz*math.cos(p)+dy*math.sin(p); return H/2*(1-f*(dy*math.cos(p)-dz*math.sin(p))/d_),H/2*f/d_
cx=W/2; cy,pu=proj(1.2+4.75 if V else 4.1,-5.4); pr=pu*(4.85 if V else 4.2); hz=H*(.63 if V else .80)
def chrome(svg,f,tr=False):
    open('t.html','w').write(f'<body style="margin:0;background:transparent">{svg}'); subprocess.run(['google-chrome','--headless=new','--no-sandbox','--allow-file-access-from-files',f'--window-size={W},{H}','--default-background-color=00000000',f'--screenshot={f}',f'file:///home/claude/key/t.html'],capture_output=True); return Image.open(f).convert('RGBA').crop((0,0,W,H))
def puff(x,y,s,c,o=1):
    return f'<g fill="{c}" opacity="{o}">'+''.join(f'<circle cx="{x+dx*s:.0f}" cy="{y+dy*s:.0f}" r="{r*s:.0f}"/>' for dx,dy,r in [(-1.5,.2,.6),(-.8,-.1,.85),(0,-.35,1.05),(.9,-.05,.85),(1.6,.25,.55)])+f'<rect x="{x-2*s:.0f}" y="{y+.1*s:.0f}" width="{4*s:.0f}" height="{.7*s:.0f}" rx="{.35*s:.0f}"/></g>'
D=max(W,H)*1.3
rays=''.join(f'<path d="M{cx},{cy} L{cx+D*math.cos(a-q):.0f},{cy+D*math.sin(a-q):.0f} L{cx+D*math.cos(a+q):.0f},{cy+D*math.sin(a+q):.0f}Z"/>' for i in range(22) for a,q in [(i*math.tau/22+.07,.045+.03*(i%3))])
stars=''.join(f'<path transform="translate({random.random()*W:.0f} {random.random()*hz*.62:.0f}) scale({random.uniform(.5,1.7)*k:.2f})" d="M0,-9 Q1,-1 9,0 Q1,1 0,9 Q-1,1 -9,0 Q-1,-1 0,-9Z" fill="#fff6d8" opacity="{random.uniform(.5,1):.2f}"/>' for _ in range(90))
sky=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a6b"/><stop offset=".34" stop-color="#6a3fb5"/><stop offset=".6" stop-color="#e86a9a"/><stop offset=".8" stop-color="#ffb36a"/></linearGradient><radialGradient id="r" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{D*.52}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a8e"/><stop offset="1" stop-color="#2e1a4a"/></linearGradient></defs>
<rect width="{W}" height="{H}" fill="url(#s)"/>{stars}<g fill="url(#r)" opacity=".3">{rays}</g>
{puff(W*.1,hz-150*k,150*k,'#c0609e',.75)}{puff(W*.9,hz-190*k,170*k,'#c0609e',.75)}{puff(W*.27,hz-60*k,120*k,'#ffc99a',.9)}{puff(W*.74,hz-50*k,130*k,'#ffc99a',.9)}{puff(W*.02,hz-20*k,130*k,'#ffdcae',.95)}{puff(W*.99,hz-30*k,140*k,'#ffdcae',.95)}
<path d="M0,{hz-25*k} Q{W/2},{hz-75*k} {W},{hz-25*k} L{W},{H} L0,{H}Z" fill="url(#g)"/><ellipse cx="{cx}" cy="{hz+40*k}" rx="{620*k}" ry="{85*k}" fill="#b58cff" opacity=".35"/></svg>'''
im=chrome(sky,'sky.png')
A=lambda i:np.asarray(i).astype(np.float32)/255
def over(b,l): a=l[...,3:]; return np.dstack([b[...,:3]*(1-a)+l[...,:3]*a,np.ones(b.shape[:2])])
def rim(l,px,col,amt,mult,tint,ta):
    a=l[...,3]; yy,xx=np.mgrid[0:H,0:W]; im_=Image.fromarray((a*255).astype('uint8'))
    # ขอบที่หันเข้าหาประตู
    dx=np.where(xx<cx,1,-1); R=np.asarray(im_.transform((W,H),Image.AFFINE,(1,0,px,0,1,-px*.7))).astype(np.float32)/255; L=np.asarray(im_.transform((W,H),Image.AFFINE,(1,0,-px,0,1,-px*.7))).astype(np.float32)/255
    f=np.clip((xx-cx)/(160*k)+.5,0,1); e=np.clip(a-(R*(1-f)+L*f),0,1)*a; lum=l[...,:3].mean(-1); e*=np.clip(lum*3,.25,1)
    c=l[...,:3]*mult; c=c*(1-ta)+np.array(tint)*ta; c=c*(1-e[...,None]*amt)+np.array(col)*e[...,None]*amt
    return np.dstack([np.clip(c,0,1),a])
def glow(b,l,rad,col,amt):
    g=np.asarray(Image.fromarray((l[...,3]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(rad))).astype(np.float32)/255*amt
    return np.dstack([b[...,:3]*(1-g[...,None])+np.array(col)*g[...,None],b[...,3]])
b=A(im); L={n:A(Image.open(f'l_{n}.png').convert('RGBA')) for n in('back','mobs','hero')}
yy,xx=np.mgrid[0:H,0:W]; d=np.hypot(xx-cx,yy-cy)
from logo import portal
pt='<defs><radialGradient id="qpt"><stop offset="0" stop-color="#d8c6ff"/><stop offset=".5" stop-color="#7a4cff"/><stop offset="1" stop-color="#3a18c0"/></radialGradient></defs>'+portal(cx,cy,pr/.72,'q')
b=over(b,A(chrome(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{pt}</svg>','pt.png')))
b=over(b,rim(L['back'],9*k,(.86,.74,1),.55,.84,(.42,.22,.62),.20))
g=np.clip(1-d/(760*k),0,1)[...,None]**1.5; b[...,:3]+=g*np.array([.55,.45,.70])*(.5 if V else .95)
rb=''
for i in range(9):
    a0=i*math.tau/9+.3; Lp=[];Rp=[]
    for j in range(40):
        t=j/39; r=(90+t**1.2*900)*k; a=a0+1.7*t; w_=(4+34*math.sin(t*math.pi)**1.5)*k; x=cx+r*math.cos(a)*1.15; y=cy+r*math.sin(a)*.8
        Lp.append((x-w_*math.sin(a)*.5,y+w_*math.cos(a)*.5)); Rp.append((x+w_*math.sin(a)*.5,y-w_*math.cos(a)*.5))
    rb+='<path d="M'+' '.join(f'{x:.0f},{y:.0f}' for x,y in Lp+Rp[::-1])+f'Z" fill="{["#e9dcff","#b79cff","#ffe2b0"][i%3]}" opacity=".62"/>'
rl=A(chrome(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{rb}</svg>','rb.png')); b=glow(b,rl,16*k,(.72,.55,1),.7); b=over(b,rl)
b=glow(b,L['mobs'],26*k,(.16,.07,.28),.55); b=over(b,rim(L['mobs'],9*k,(.90,.78,1),.8,.88,(.36,.14,.52),.10))
# หมอกพื้น
m=np.exp(-((yy-(hz+10*k))/(75*k))**2)[...,None]*.42; b[...,:3]=b[...,:3]*(1-m)+np.array([.80,.58,.95])*m
# ละอองวิญญาณ
sp=''
for _ in range(95):
    a=random.random()*math.tau; r=random.uniform(.15,1)*W*.52; x=cx+r*math.cos(a); y=cy+r*.72*math.sin(a)+H*.06; s=random.uniform(3,11)*k; c=random.choice(['#d9c4ff','#fff3c4','#ffd27a','#b79cff'])
    sp+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s*3:.1f}" fill="{c}" opacity=".16"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="{c}"/>'
b=over(b,A(chrome(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{sp}</svg>','sp.png')))
b=glow(b,L['hero'],30*k,(.16,.06,.28),.6); b=over(b,rim(L['hero'],8*k,(1,.93,.78),.7,1.06,(1,.9,.8),0))
br=np.clip(b[...,:3]-.72,0,1)*2.2; bl=A(Image.fromarray((np.clip(br,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(22*k))); b[...,:3]=1-(1-np.clip(b[...,:3],0,1))*(1-bl*.38)
vg=np.clip((np.hypot((xx-cx)/(W*.62),(yy-H*.45)/(H*.68))-.62),0,1)[...,None]; b[...,:3]*=1-vg*.75
bt=np.clip((yy-H*(.74))/(H*.26),0,1)[...,None]; b[...,:3]=b[...,:3]*(1-bt*.72)+np.array([.14,.06,.25])*bt*.72
b=Image.fromarray((np.clip(b,0,1)*255).astype('uint8')[...,:3]).convert('RGBA')
lw=(W*.92 if V else W*.6); lg=open('logo.svg').read(); import re
vb=[float(x) for x in re.search(r'viewBox="([^"]+)"',lg)[1].split()]; lh=lw*vb[3]/vb[2]; lg=re.sub(r'width="\d+" height="\d+"',f'x="{(W-lw)/2:.0f}" y="{H-lh-(H*.075 if V else -H*.012):.0f}" width="{lw:.0f}" height="{lh:.0f}"',lg,count=1)
art=b.copy(); art.convert('RGB').save(out+'-clean.png')
art.alpha_composite(chrome(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{lg}</svg>','lg.png')); art.convert('RGB').save(out+'.png')
art.convert('RGB').resize((W*1100//max(W,H),H*1100//max(W,H)),Image.LANCZOS).save('see.png')
