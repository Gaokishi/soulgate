import base64,sys
from playwright.sync_api import sync_playwright
KA="""
;window.KA=(()=>{const C=new T.PerspectiveCamera(30,16/9,.1,200),SC=new T.Scene();
 const shot=(w,h,objs,cam)=>{C.fov=cam.fov;C.aspect=w/h;C.position.set(...cam.p);C.up.set(Math.sin(cam.roll||0),Math.cos(cam.roll||0),0);C.lookAt(...cam.t);C.updateProjectionMatrix();C.updateMatrixWorld();const par=objs.map(o=>o.parent);objs.forEach(o=>SC.add(o));SC.updateMatrixWorld(true);const rt=new T.WebGLRenderTarget(w,h,{samples:4}),fc=SH.uSee.value,fa=ren.getClearAlpha();ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.clear();ren.render(SC,C);const px=new Uint8Array(w*h*4);ren.readRenderTargetPixels(rt,0,0,w,h,px);ren.setRenderTarget(null);ren.setClearColor(0,fa);objs.forEach((o,i)=>{SC.remove(o);par[i]&&par[i].add(o)});rt.dispose();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);return c.toDataURL('image/png')};
 const mesh=(n,p,s,r,ink=.03,map)=>{const o=new T.Group(),g=geom(n,map);for(const i of [false,true]){const m=new T.Mesh(g,toon(i,{both:!i,ink}));m.frustumCulled=false;o.add(m)}o.position.set(...p);o.scale.setScalar(s);o.rotation.set(...(Array.isArray(r)?r:[0,r,0]),'YXZ');return o};
 const hero=(cls,tier,ps,p,yaw,s=2.1,o={})=>{const r=new Rig('h'+cls,cls);r.look({},tier,'');const P=pose(ps);r.t=.6;r.put(0,0,0,.0001,{hold:P});r.cape[0]=o.cape??.5;r.cape[1]=o.cape2??.45;r.cape[2]=.35;r.cv.fill(0);r.put(0,0,0,.0001,{hold:P});r.g.position.set(...p);r.g.rotation.set(o.pitch||0,yaw,o.roll||0,'YXZ');r.g.scale.setScalar(s);r.g.updateMatrixWorld(true);for(const m of r.m)m.visible=true;return [r.g,...r.m]};
 return {shot,mesh,hero,T,swirl:(p,r,a,b,ro)=>{const m=swirl(0,0,0,r,a,b,ro||0);world.remove(m);m.position.set(...p);return m},SH,Gd,BOW,CAST,ren}})();
"""
def page(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_context(viewport={'width':900,'height':420}).new_page(); pg.set_default_timeout(280000); pg.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    W='/home/claude/sg3/web/'
    def rt(r):
        u=r.request.url.split('?')[0]; f=u.split('/')[-1] or 'index.html'
        if 'app.test' not in u: return r.abort()
        try:
            if f=='soul3d.js': r.fulfill(body=open(W+f).read()+KA,content_type='text/javascript')
            else: r.fulfill(path=W+f)
        except Exception: r.abort()
    pg.route('**/*',rt); pg.goto('http://app.test/index.html'); pg.wait_for_function('window.KA&&typeof booted!=="undefined"&&booted'); pg.evaluate("()=>{window.update=()=>{};window.render=()=>{}}"); return b,pg
def save(u,f): open(f,'wb').write(base64.b64decode(u.split(',')[1]))
