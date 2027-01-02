const K=KA,{mesh,hero,Gd,BOW,CAST}=K; K.SH.uT.value=2.2; const V=h>w;
const cam=V?{p:[0,1.3,17],t:[0,4.1,0],fov:50}:{p:[0,1.5,16],t:[0,2.55,0],fov:36};
const back=[mesh('sgate',V?[0,1.2,-5]:[0,0,-5],V?2.55:2.2,0,.04)];
const X=V?.62:1;
const mobs=[];
const H=[...hero('Vanguard',19,{...Gd,hipY:.35,spY:.25,hdY:-.5,hdX:-.08,spX:.08,aRx:-2.55,aRy:-.1,aRz:-.45,fRx:-.35,swX:2.2,aLx:-.35,aLz:1.15,fLx:-.5,lLx:-.95,sLx:.9,lRx:.55,sRx:.35,hy:.02},V?[0,.1,5]:[0,-.1,6],.05,2.2,{cape:.9}),
 ...hero('Arcanist',18,{...CAST,spX:-.05,hipY:.1,hdY:.0,hdZ:-.06,aRx:-2.5,aRz:-.15,fRx:-.25,swX:2.9,aLx:-1.3,aLz:.95,fLx:-.4,lLx:-.3,sLx:.6,lRx:.25,sRx:.5},V?[2.3,1.2,2.8]:[3.15,.35,4.1],-.42,2.25,{cape:.6}),
 ...hero('Stalker',17,{...BOW,hipY:-.9,spY:-.1,hdY:.75,aLx:-1.0,aRx:-.95,aRy:-.85,fRx:-1.9},V?[-2.3,1.0,2.8]:[-3.2,.1,4.1],.72,2.25,{cape:.7})];
return {back:K.shot(w,h,back,cam),mobs:K.shot(w,h,mobs,cam),hero:K.shot(w,h,H,cam)};
