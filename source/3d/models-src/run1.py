from models import *
import sys
BN=['hips','spine','head','armL','foreL','armR','foreR','legL','shinL','legR','shinR','cape1','cape2','cape3']
s=open('/home/claude/work/exp2.py').read(); i=s.index('def ss('); j=s.index("P,N,C,F,T=bake(bodyr,'hero')"); exec(s[i:j])
which=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def start(seed=3): reset(); REC.clear(); R.seed(seed); CUR[0]='spine'
for n,f in dict(hVanguard=vanguard,hArcanist=arcanist,hStalker=stalker,nUpgrade=npc_smith,nShop=npc_shop,nReset=npc_priest,nStash=npc_stash).items():
    start(); f(); P,N,C,F,T=bake(REC,n); save(n,P,N,C,F,T,[skinw(p,t) for p,t in zip(P,T)])
for n,f in dict(slime=slime,quad=wolf,shroom=shroom,bat=bat,golem=golem,scorp=scorp,mummy=mummy,snake=snake,knight=knight,spirit=spirit,treant=treant,dragon=dragon,pharaoh=pharaoh,queen=queen).items():
    start(); f(); save(n,*bake(REC,n))
OUT['_']={'bones':BN}; json.dump(OUT,open('/home/claude/work/sg/m1.json','w')); open('/home/claude/work/sg/m1.bin','wb').write(bytes(BLOB)); print(len(BLOB)/1e6,'MB')
