from PIL import Image
K='/home/claude/key/'; W='/home/claude/sg3/web/'
Image.open(K+'cover-clean.png').convert('RGB').resize((1920,1080),Image.LANCZOS).save(W+'title.jpg',quality=86,progressive=True,optimize=True)
Image.open(K+'cover-tall-clean.png').convert('RGB').resize((1080,1920),Image.LANCZOS).save(W+'title-tall.jpg',quality=86,progressive=True,optimize=True)
c=Image.open(K+'cover.png').convert('RGB'); w,h=c.size; H=int(w*630/1200); c.crop((0,h-H,w,h)).resize((1200,630),Image.LANCZOS).save(W+'share.jpg',quality=86)
for n in('cover','cover-tall'): Image.open(K+n+'.png').convert('RGB').save(K+f'out/soulgate-{n}.jpg',quality=93,subsampling=0)
