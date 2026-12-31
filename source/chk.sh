cat $(python3 -c "
import re;print(' '.join('src/'+p for p in re.findall(r\"'(\w+\.js)'\",open('build.py').read().split('parts=')[1].split(']')[0])))") > /tmp/all.js; node --check /tmp/all.js 2>&1 | cut -c1-300 | head -8
