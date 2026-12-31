set -e; cd /home/claude/isoarpg; rm -rf src; cp -r ../webarpg/src src; cp ../webarpg/build.py .; python3 patch.py; cp stat.js awake.js cloud.js src/; cp iso.js isoworld.js wpn.js hero.js hz.js gx.js sheets/sheets.js src/; python3 build.py
python3 -c "
import hashlib;v=hashlib.md5(open('web/fb.js','rb').read()).hexdigest()[:8];open('dist/login.html','w').write(open('web/login.src.html').read().replace('@FBV@',v))"
