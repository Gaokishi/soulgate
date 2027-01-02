import math,sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
INK,CREAM='#2a1630','#fffaf0'
def glyphs(font,wt):
    f=TTFont(f'node_modules/@fontsource/{font}/files/{font}-latin-{wt}-normal.woff2'); return f,f.getGlyphSet(),f.getBestCmap()
def flat(gs,name):
    p=DecomposingRecordingPen(gs); gs[name].draw(p); cs=[];c=[]
    for op,a in p.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo':
            x0,y0=c[-1];x1,y1=a[0];n=max(1,int(math.hypot(x1-x0,y1-y0)/25)); c+=[(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n) for i in range(1,n+1)]
        elif op=='curveTo':
            a=[c[-1],*a]; c+=[tuple(sum(k*q[j] for k,q in zip(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),a)) for j in (0,1)) for t in [i/14 for i in range(1,15)]]
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:
                pts=pts[:-1]; m=((pts[-1][0]+pts[0][0])/2,(pts[-1][1]+pts[0][1])/2); c=[m]; pts.append(m)
            p0=c[-1]
            for i in range(len(pts)-1):
                q=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                c+=[tuple((1-t)**2*p0[j]+2*t*(1-t)*q[j]+t*t*e[j] for j in (0,1)) for t in [i/10 for i in range(1,11)]]; p0=e
        elif c: cs.append(c); c=[]
    return cs
def portal(cx,cy,r,u):
    # ประตูวิญญาณแทนตัว O : วงหิน + เกลียววิญญาณ + เพชร
    def arm(a0,w):
        L=[];R=[]
        for i in range(41):
            t=i/40; rr=r*.70*(1-t)**.85; a=a0+t*5.0; ww=w*(1-t)*r
            x,y=cx+rr*math.cos(a),cy+rr*math.sin(a); L.append((x,y)); a2=a+.62*(1-t*.6); R.append((cx+rr*math.cos(a2),cy+rr*math.sin(a2)))
        return 'M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in L+R[::-1])+'Z'
    s=f'<circle cx="{cx}" cy="{cy}" r="{r*.72:.1f}" fill="url(#{u}pt)"/>'
    for k in range(3): s+=f'<path d="{arm(k*2.094,.3)}" fill="#d9c4ff" opacity="{.95 if k==0 else .8}"/>'
    s+=f'<circle cx="{cx}" cy="{cy}" r="{r*.17:.1f}" fill="#fff"/>'
    s+=f'<circle cx="{cx}" cy="{cy}" r="{r*.72:.1f}" fill="none" stroke="{INK}" stroke-width="{r*.07:.1f}"/>'
    return s
def gem(cx,cy,w,h,u,rot=0):
    s=f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({rot})"><path d="M0,{-h} L{w},{-h*.1} L0,{h*.75} L{-w},{-h*.1}Z" fill="#a98bff" stroke="{INK}" stroke-width="{w*.3:.1f}" stroke-linejoin="round"/><path d="M0,{-h} L0,{h*.75} L{-w},{-h*.1}Z" fill="#d9c8ff"/><path d="M0,{-h} L{w*.34},{-h*.1} L0,{h*.75} L{w},{-h*.1}Z" fill="#7a55ef"/></g>'
    return s
def build(font,wt,fat=0,track=10,arch=.42,uid='a'):
    f,gs,cm=glyphs(font,wt); T='SOULGATE'; x=0; G=[]
    cap=f['OS/2'].sCapHeight if getattr(f['OS/2'],'sCapHeight',0) else 700
    for i,ch in enumerate(T):
        n=cm[ord(ch)]; cs=flat(gs,n); xs=[p[0] for c in cs for p in c]; a,b=min(xs),max(xs)
        if ch=='O': w=cap*1.16; G.append(('O',x,w,None)); x+=w+track-8
        else: G.append((ch,x,b-a,[[(p[0]-a+x,p[1]) for p in c] for c in cs])); x+=b-a+track-(46 if ch in 'LAT' else 0)+(40 if i==0 else 0)
    W=x-track
    def warp(px,py):
        t=(px-W/2)/(W/2); top=1+arch*(1-t*t); base=-cap*.10*(1-t*t)   # ยอดโค้งแบบซุ้มประตู
        return px,-(py*top+base*0)+cap*.10*(t*t)*-1
    d=''; O=None
    for ch,gx,gw,cs in G:
        if ch=='O': O=(gx+gw/2,gw/2); continue
        for c in cs: d+='M'+' '.join('%.1f,%.1f'%warp(*p) for p in c)+'Z'
    ox,oy=warp(O[0],cap/2); t=(O[0]-W/2)/(W/2); R=cap*(1+arch*(1-t*t))*.56
    ring=f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R*.86:.1f}"/>'
    sw=cap*.15; u=uid
    shape=f'<path d="{d}"/><circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R:.1f}"/>'
    ext=''.join(f'<use href="#{u}s" y="{k}"/>' for k in range(0,int(cap*.15),6))
    stones=''.join(f'<path d="M{ox+R*.77*math.cos(a):.1f},{oy+R*.77*math.sin(a):.1f} L{ox+R*.99*math.cos(a+.03):.1f},{oy+R*.99*math.sin(a+.03):.1f}" stroke="{INK}" stroke-width="{R*.035:.1f}" stroke-linecap="round" opacity=".8"/>' for a in [i*math.pi/5+.2 for i in range(10)])
    top=cap*(1+arch); m=cap*.55; vb=(-m*.7,-top-m,W+m*1.4,top+m*1.95)
    cy0=-top-cap*.06
    svg=f'''<defs>
<linearGradient id="{u}f" gradientUnits="userSpaceOnUse" x1="0" y1="{-top:.0f}" x2="0" y2="0"><stop offset="0" stop-color="#fffdf2"/><stop offset=".42" stop-color="#ffe9a6"/><stop offset=".62" stop-color="#ffc247"/><stop offset="1" stop-color="#ff8a2e"/></linearGradient>
<radialGradient id="{u}pt"><stop offset="0" stop-color="#b79cff"/><stop offset="1" stop-color="#4a22d6"/></radialGradient>
<clipPath id="{u}c"><path d="{d}"/></clipPath>
<g id="{u}s">{shape}</g></defs>
<g fill="#ffffff" stroke="#ffffff" stroke-width="{sw*2.55:.0f}" stroke-linejoin="round" class="halo">{''.join(f'<use href="#{u}s" y="{k}"/>' for k in (0,int(cap*.07),int(cap*.15)))}</g>
<g fill="{INK}" stroke="{INK}" stroke-width="{sw*1.7:.0f}" stroke-linejoin="round">{ext}</g>
<g fill="#5b34c9" stroke="#5b34c9" stroke-width="{sw*.95:.0f}" stroke-linejoin="round">{''.join(f'<use href="#{u}s" y="{k}"/>' for k in range(0,int(cap*.1),6))}</g>
<g fill="#8a6cff" stroke="#8a6cff" stroke-width="{sw*.95:.0f}" stroke-linejoin="round"><use href="#{u}s"/></g>
<g fill="{INK}" stroke="{INK}" stroke-width="{sw*.42:.0f}" stroke-linejoin="round"><use href="#{u}s"/></g>
<path d="{d}" fill="url(#{u}f)" stroke="url(#{u}f)" stroke-width="{fat}" stroke-linejoin="round"/>
<g clip-path="url(#{u}c)"><path d="{d}" fill="none" stroke="#fff" stroke-width="{cap*.035:.0f}" transform="translate({cap*.012:.0f} {cap*.018:.0f})" opacity=".75"/><path d="M{-m},{-cap*.34:.0f} Q{W/2:.0f},{-cap*.62:.0f} {W+m},{-cap*.34:.0f} L{W+m},{m} L{-m},{m}Z" fill="#e8602a" opacity=".26"/></g>
<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R*1.07:.1f}" fill="{INK}"/><circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R:.1f}" fill="#b9aecb"/><path d="M{ox-R:.1f},{oy:.1f} A{R:.1f},{R:.1f} 0 0 1 {ox+R:.1f},{oy:.1f} Q{ox:.1f},{oy-R*.55:.1f} {ox-R:.1f},{oy:.1f}Z" fill="#f4efff"/>{stones}{portal(ox,oy,R,u)}
{gem(ox,oy-R*1.02,cap*.115,cap*.2,u)}'''
    return svg,vb
def doc(svg,vb,halo=True,w=1600):
    if not halo: 
        import re; svg=re.sub(r'<g fill="#ffffff".*?</g>\n','',svg,count=1,flags=re.S)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.0f} {vb[1]:.0f} {vb[2]:.0f} {vb[3]:.0f}" width="{w}" height="{w*vb[3]/vb[2]:.0f}">{svg}</svg>'
if __name__=='__main__':
    o=''
    for i,(f,wt,fat,tr) in enumerate([('new-rocker',400,22,34),('almendra',700,14,40),('grenze-gotisch',900,0,34),('lilita-one',400,0,34)]):
        s,vb=build(f,wt,fat,tr,uid='abcd'[i]); o+=f'<div style="background:{"#6a5ab0" if i%2 else "#cfe3d8"};display:inline-block">{doc(s,vb,i%2==0,690)}</div>'
    open('logos.html','w').write('<body style="margin:0">'+o)

    s,vb=build('almendra',700,14,62,uid='z'); open('logo.svg','w').write(doc(s,vb,False,2400)); open('logo-white.svg','w').write(doc(s,vb,True,2400))
    # ไอคอน : ประตูวิญญาณ
    R=300
    st=''.join(f'<path d="M{512+R*.78*math.cos(a):.1f},{540+R*.78*math.sin(a):.1f} L{512+R*.98*math.cos(a+.03):.1f},{540+R*.98*math.sin(a+.03):.1f}" stroke="{INK}" stroke-width="11" stroke-linecap="round" opacity=".8"/>' for a in [i*math.pi/5+.2 for i in range(10)])
    rays=''.join(f'<path d="M512,540 L{512+1000*math.cos(a-.09):.0f},{540+1000*math.sin(a-.09):.0f} L{512+1000*math.cos(a+.09):.0f},{540+1000*math.sin(a+.09):.0f}Z" fill="#fff" opacity=".13"/>' for a in [i*math.pi/8+.1 for i in range(16)])
    wing=lambda k:f'<path transform="translate(512 0) scale({k} 1)" d="M150,262 Q250,210 330,80 Q345,190 300,262 Q380,240 430,170 Q430,300 290,372Z" fill="#ffc247" stroke="{INK}" stroke-width="24" stroke-linejoin="round"/><path transform="translate(512 0) scale({k} 1)" d="M178,272 Q262,226 318,128 Q312,210 262,280Z" fill="#fff0bd"/>'
    open('icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs><radialGradient id="zpt"><stop offset="0" stop-color="#b79cff"/><stop offset="1" stop-color="#4a22d6"/></radialGradient><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset="1" stop-color="#e0508a"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#bg)"/>{rays}{wing(1)}{wing(-1)}<circle cx="512" cy="572" r="{R*1.1}" fill="{INK}"/><circle cx="512" cy="540" r="{R*1.1}" fill="{INK}"/><circle cx="512" cy="540" r="{R}" fill="#b9aecb"/><path d="M{512-R},540 A{R},{R} 0 0 1 {512+R},540 Q512,{540-R*.55} {512-R},540Z" fill="#f4efff"/>{st}{portal(512,540,R,"z")}{gem(512,232,74,132,"z")}</svg>')
