const K=KA,{mesh,hero,Gd,BOW,CAST}=K; K.SH.uT.value=2.2; const V=h>w;
const cam=V?{p:[0,1.3,17],t:[0,4.1,0],fov:50}:{p:[0,1.5,16],t:[0,2.55,0],fov:36};
const back=[mesh('sgate',V?[0,1.2,-5]:[0,0,-5],V?2.55:2.2,0,.04),
 mesh('tower',[-13,-1,-13],1.6,.3),mesh('hut1',[13.2,0,-12],1.9,-.5),mesh('tree2',[9.2,0,-7.5],2,1),mesh('tree',[-9.6,0,-7.5],2,2),mesh('lamp',[-4.9,0,-2.4],1.6,0),mesh('lamp',[4.9,0,-2.4],1.6,0),mesh('crystal2',[-9.6,0,-1.6],1.6,.4),mesh('crystal1',[9.6,0,-1.6],1.6,2)];
const X=V?.62:1;
const mobs=[mesh('durian',V?[4.2,5.6,-2.6]:[8.3,1.7,-2.2],V?1.5:1.9,-.42,.05),mesh('dragon',V?[-4.0,5.8,-2.6]:[-7.5,2.0,-2.2],V?2.5:2.7,[.1,V?.5:.78,0],.05),mesh('bat',[V?3.4:4.6,V?10.2:7.1,-3],1.2,[.2,-.5,.25]),mesh('bat',[V?-3.3:-4.4,V?10.6:7.5,-3],.95,[.2,.4,-.2]),
 mesh('chili',V?[-2.7,-1.15,4.9]:[-5.7,-.5,4.6],1.25,.5),mesh('mango',V?[2.7,-1.05,4.9]:[5.7,-.4,4.6],1.4,-.45),mesh('slime',V?[20,0,0]:[-7.0,-.3,3.6],1.15,.5),mesh('spirit',V?[20,0,0]:[7.3,1.2,3.2],1.05,-.5)];
const H=[...hero('Vanguard',19,{...Gd,hipY:.35,spY:.25,hdY:-.5,hdX:-.08,spX:.08,aRx:-2.55,aRy:-.1,aRz:-.45,fRx:-.35,swX:2.2,aLx:-.35,aLz:1.15,fLx:-.5,lLx:-.95,sLx:.9,lRx:.55,sRx:.35,hy:.02},V?[0,.1,5]:[0,-.1,6],.05,2.2,{cape:.9}),
 ...hero('Arcanist',18,{...CAST,spX:-.05,hipY:.1,hdY:.0,hdZ:-.06,aRx:-2.5,aRz:-.15,fRx:-.25,swX:2.9,aLx:-1.3,aLz:.95,fLx:-.4,lLx:-.3,sLx:.6,lRx:.25,sRx:.5},V?[2.3,1.2,2.8]:[3.15,.35,4.1],-.42,2.25,{cape:.6}),
 ...hero('Stalker',17,{...BOW,hipY:-.9,spY:-.1,hdY:.75,aLx:-1.0,aRx:-.95,aRy:-.85,fRx:-1.9},V?[-2.3,1.0,2.8]:[-3.2,.1,4.1],.72,2.25,{cape:.7})];
return {back:K.shot(w,h,back,cam),mobs:K.shot(w,h,mobs,cam),hero:K.shot(w,h,H,cam)};
