/* The Prow. All grips, including the split below the overhang, are in
   coordinates on the same piece of granite. The camera has no game state.
   Only completed moves are committed, so a reload never leaves a hand loose. */
window.Crag=(()=>{
 'use strict'
 const {abs,hypot,min,max,sin,cos,PI,round}=Math
 const clamp=(q,l=0,h=1)=>min(h,max(l,q)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const snap=SceneRaster.snap,seed=i=>abs(sin(i*742.71+57.2)*8834)%1
 const dot=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(snap(x),snap(y),snap(w),snap(h))}
 const k=960/1024,floor=1342,lip=73,apron=496,bolt=713,below=900,above=-142.5
 // Left, straight up, right. Down always goes back along your own line.
 // Each group denotes the lip the hands will reach, not a tile to stand on.
 const ledges=[
  [543,1293,1,,19],    // starting shelf, with two very different lines
  [436,1205,2],
  [326,1151,,,3],
  [420,1016,23,,4],
  [548,1013,,5],
  [566,906,6,,7],
  [484,783,,,7],
  [609,777,,,8],
  [733,674,9,,27],
  [647,613,10],
  [546,586,11,,28],
  [429,569,12],
  [342,479,,13],
  [371,381,,14],
  [403,282,,,15],
  [522,203,,,16],
  [647,208,,,17],
  [747,146,,,18],
  [814,82,,30],        // mantle
  [665,1163,,,20],     // quicker corner out right
  [777,1087,,21],
  [793,965,22,,26],
  [728,891,7],
  [303,958,24],         // exposed arête
  [175,895,,,25],
  [293,785,,29],
  [894,840],           // feather snagged in the ice
  [850,687],           // narrows to a seam
  [604,409,,,31],      // upper traverse
  [309,636,,,11],
  [842,75],
  [723,370,,,32],
  [848,373,,33],
  [866,204,17]
 ].map(([x,y,left,up,right],i)=>({x:x*k,y:y*k,left,up,right,i}))
 const summit=30
 // A single extra crack between widely spaced bands of stone. Reachable
 // edges get rubbed chalk from passing hands, distant ones stay unlit.
 const added=new Set([5,13,17])
 const feetOf=a=>a.y+118
 const base={x:apron,y:floor-118,i:-1}
 const at=i=>i<0?base:ledges[i]
 const topX=784,ropeStart=bolt-22,ropeEnd=apron-21
 let yCam=below,mode='walk',line=[],move=null,walk=null,lean=null,buffer=null
 let onTop=false,stroll=0,pressed=0,dust=[],rope=null,probe=null
 const current=()=>line.at(-1)??-1
 const rest=s=>{
  s.discover.prow={top:onTop,line:[...line]}
 }
 const trail={
  point:(x,y)=>({x:clamp(x,22,936),y:clamp(y,lip,floor)}),
  contains:(x,y)=>x>=22&&x<=936&&y>=lip&&y<=floor,
  route:(a,b)=>[b],cross:()=>[floor,17],pace:()=>1
 }
 function arrive(dir,api){
  const up=dir>0
  api.go('crag',up?67:867,up?floor:lip,up?'right':'left')
 }
 function enter(s,api,from){
  if(s.room!=='crag'){
   if(face)SceneRaster.release(far,face,eagle)
   rope=far=face=eagle=null;return
  }
  const saved=!from&&s.discover.prow
  move=null;walk=null;buffer=null;lean=null;probe=null;rope=null;stroll=0;pressed=0;dust=[]
  line=Array.isArray(saved?.line)&&saved.line.every(i=>ledges[i]&&i!==summit)?saved.line.slice():[]
  onTop=saved?saved.top:s.p.y<200
  mode=line.length?'climb':'walk'
  if(mode==='climb'){
   onTop=false
   const a=at(current())
   Object.assign(s.p,{x:a.x,y:feetOf(a),dir:'up'})
  }else{
   s.p.x=onTop?clamp(s.p.x,ropeStart,936):clamp(s.p.x,22,apron)
   s.p.y=onTop?lip:floor
  }
  yCam=snap(goal(s))
  Object.assign(s.dog,{room:'crag',x:s.p.x+(s.p.dir==='left'?46:-46),y:s.p.y+6,bed:false,couch:false,dir:s.p.dir})
  rest(s)
 }
 function goal(s){
  return clamp(s.p.y-352,above,below)
 }
 function effect(a,api){
  api.fx('step',.52,clamp((a.x-480)/1000,-.35,.35))
  for(let j=0;j<7;j++)dust.push({x:a.x+(j%2?28:-26),y:a.y+5,vx:seed(dust.length+j*7)*88-44,q:0,n:j})
 }
 function takeFeather(s,api){
  if(s.discover.windFeather)return
  s.discover.windFeather={day:s.day,minute:s.minute,room:'crag'}
  Journal.remember(s,'windFeather','One barred feather, caught under a curl of snow on the Prow.')
  api.fx('bird',.6)
  api.toast('A feather from the high ledge.',2300)
 }
 function start(n,s,api,back=false){
  probe=null
  const a=at(current()),b=at(n)
  const duration=n===summit?.82:clamp(hypot(b.x-a.x,b.y-a.y)/188,.49,1.02)
  move={a,b,n,back,q:0,duration:s.calm?.25:duration,grasp:false}
  mode='climb';walk=null;lean=null
  s.p.dir='up'
  api.fx('cloth',.37)
 }
 function reach(dir,s,api){
  probe=null
  if(move){
   if(move.q>.49&&mode==='climb')buffer=dir
   return
  }
  const a=at(current())
  if(dir==='down'){start(line.at(-2)??-1,s,api,true);return}
  // A vertical reach is also a sensible reading of a steep diagonal.
  const to=a[dir]??(dir==='up'?[a.left,a.right].find(i=>i!=null&&a.y-ledges[i].y>abs(a.x-ledges[i].x)*1.13):null)
  if(to!=null||a.i===18&&dir==='right'){start(to??summit,s,api);return}
  // Try the rock, then pull back under the secure hand. No drop, timer,
  // or invalid move penalty. A narrow seam can always be reversed.
  const last=at(line.at(-2)??-1)
  if((dir==='left'&&last.x<a.x-58)||(dir==='right'&&last.x>a.x+58)){
   start(last.i,s,api,true);return
  }
  if(!lean||lean.q>.4)api.fx('cloth',.26)
  lean={dir,q:0}
 }
 function finish(s,api){
  const {n,b,back}=move
  move=null
  if(n===summit||n<0){
   onTop=n===summit;mode='walk';line=[];buffer=null
   const x=onTop?topX:apron-28
   Object.assign(s.p,{x,y:onTop?lip:floor,dir:onTop?'right':'left'})
   Object.assign(s.dog,{x:x+(onTop?-47:48),y:s.p.y+5,dir:s.p.dir})
   api.fx('tag',.35)
   if(onTop&&!s.discover.prowClimbed){
    s.discover.prowClimbed=true
    Journal.remember(s,'prowClimbed','We topped out in the wind. He was asleep in the pack.')
   }
  }else{
   if(back)line.pop();else line.push(n)
   s.p.x=b.x;s.p.y=feetOf(b)
   if(n===26)takeFeather(s,api)
  }
  rest(s);api.save()
  if(buffer){const next=buffer;buffer=null;reach(next,s,api)}
 }
 function rappel(api){
  mode='rope';walk=null;buffer=null;move=null;lean=null
  rope={q:0,last:0}
  api.fx('cloth',.6)
 }
 function edge(dir,s,api){
  if(onTop){
   if(dir>0)api.go('crest',66,Alpine.rooms.crest.trail.cross(66)[0],'right')
   else rappel(api)
  }else if(dir<0)Discover.rooms.icefall.arrive(-1,api)
  else start(0,s,api)
 }
 function intent(key,s){
  return ['left','right','up','down'].find(dir=>key==='arrow'+dir||key===s.keys[dir])
 }
 function key(key,event,s,v,api){
  const dir=intent(key,s),use=key===s.keys.use||key===' '||key==='enter'
  if(!dir&&!use&&key!==s.keys.call)return false
  if(mode==='walk'&&(dir==='left'||dir==='right')){
   walk=null
   return false
  }
  if(event.repeat||mode==='rope'||key===s.keys.call)return true
  if(mode==='climb'){
   if(use&&current()===18)reach('up',s,api)
   else if(dir)reach(dir,s,api)
  }else if(onTop){
   if(dir==='down'||use)walk=use&&s.p.x>824?{x:932,edge:1}:{x:ropeStart,edge:-1}
   else if(dir==='up')walk={x:932,edge:1}
  }else if(dir==='up'||use)walk={x:apron,edge:1}
  return true
 }
 // A weight shift previews a reachable lip under the pointer. This also
 // works during a drag on glass. No target reticle covers the rock.
 function feel(p,s,v){
  if(!p||s.calm||mode!=='climb'||move){probe=null;return}
  const a=at(current())
  const dir=['left','up','right'].find(dir=>{
   const b=ledges[a[dir]]
   return b&&hypot((p.x-b.x)*.83,p.y-b.y)<53
  })
  if(!dir){probe=null;return}
  if(dir!==probe?.dir)probe={dir,time:v.t}
 }
 function touch(p,origin,s,v,api,gesture){
  if(mode==='rope')return true
  const {dx,dy}=gesture??{dx:p.x-origin.x,dy:p.y-origin.y}
  // Keep the ledge that was under the finger as the climber rose.
  if(gesture&&hypot(dx,dy)<=39)p=origin
  if(mode==='walk'){
   if(onTop){
    // The blaze leads on. Keep the descent tied to the rope, even
    // when tapping below the skyline on a narrow screen.
    const swipe=hypot(dx,dy)>39
    const side=swipe?Math.sign(abs(dx)>abs(dy)?dx:-dy):p.x<bolt+32?-1:p.x>824?1:0
    walk=side<0?{x:ropeStart,edge:-1}:side>0?{x:932,edge:1}:{x:p.x}
   }else{
    walk=p.x<114&&p.y>floor-137?{x:26,edge:-1}:p.y<floor-45||p.x>apron-62||abs(p.x-400)<40&&p.y<floor+14?{x:apron,edge:1}:{x:p.x}
   }
   return true
  }
  if(move&&move.q<.5)return true
  const a=move?move.b:at(current())
  let dir
  if(hypot(dx,dy)>39){
   dir=abs(dx)>abs(dy)*.74?dx>0?'right':'left':dy>0?'down':'up'
  }else{
   const options=['left','right','up'].filter(dir=>a[dir]!=null)
   // The full sunlit edge, rather than a single pixel, accepts a finger.
   const delta=dir=>{const b=ledges[a[dir]];return hypot((p.x-b.x)*.87,(p.y-b.y)*1.07)}
   const closest=options.sort((a,b)=>delta(a)-delta(b))[0]
   const last=move?at(current()):at(line.at(-2)??-1)
   const retreat=hypot(last.x-p.x,last.y-p.y)
   if(a.i!==0&&retreat<54&&(!closest||retreat<delta(closest)))dir='down'
   else if(closest&&delta(closest)<75)dir=closest
   else if(p.y>a.y+51)dir='down'
   else if(p.x<a.x-47)dir='left'
   else if(p.x>a.x+47)dir='right'
   else dir='up'
  }
  reach(dir,s,api)
  return true
 }
 let boots,paws
 function traverse(s,v,api,dt,held){
  if(!dt)return true
  const p=s.p,d=s.dog
  const px=p.x,ox=d.x,oy=d.y
  let moving=false
  if(mode==='walk'){
   const axis=dir=>held.has('arrow'+dir)||held.has(s.keys[dir])
   const dir=walk?Math.sign(walk.x-p.x):+axis('right')-axis('left')
   const speed=Footwork.speed(1,0,Footwork.cadence(s.slow,+held.has('shift')))
   const dx=dir*min(dt*speed,walk?abs(walk.x-p.x):1e6)
   const x=clamp(p.x+dx,onTop?ropeStart:26,onTop?932:apron)
   if(dir){
    moving=true;p.dir=dir>0?'right':'left'
    if(!(s.gait>1)&&(!pressed||Math.floor(stroll/47)!==Math.floor((stroll+abs(dx))/47)))api.fx('step',.42)
    stroll+=abs(dx);pressed=dir
   }else pressed=0
   p.x=x
   const target=clamp(x+(p.dir==='right'?-51:51),onTop?ropeStart-44:20,onTop?946:555)
   d.dir=target>d.x?'right':'left'
   if(abs(target-d.x)>1)d.x+=clamp(target-d.x,-dt*243,dt*243)
   else d.dir=p.dir
   d.y=p.y+6
   if(walk&&abs(x-walk.x)<1){
    const side=walk.edge;walk=null
    if(side)edge(side,s,api)
   }else if(dir<0&&x<=(onTop?ropeStart:26)||dir>0&&x>=(onTop?932:apron))edge(dir,s,api)
  }else if(mode==='rope'){
   rope.q=clamp(rope.q+dt/(s.calm?2.2:5.8))
   const q=rope.q,z=ease(q)
   p.y=mix(lip,floor,z)+sin(z*PI*16)*3
   p.x=mix(ropeStart,ropeEnd,z)
   if(rope.last!==Math.floor(z*9)){api.fx('step',.27);rope.last=Math.floor(z*9)}
   if(q===1){
    rope=null;mode='walk';onTop=false;line=[]
    Object.assign(p,{x:ropeEnd,y:floor,dir:'left'})
    Object.assign(d,{x:apron+21,y:floor+6,dir:'left'})
    api.fx('tag',.47);rest(s);api.save()
   }
  }else if(move){
   const m=move,q=m.q=clamp(m.q+dt/m.duration)
   const a=m.a,b=m.b
   const u=ease((q-.08)/.84)
   p.x=mix(a.x,b.i===summit?topX:b.i<0?apron-28:b.x,u)
   p.y=mix(feetOf(a),b.i===summit?lip:feetOf(b),u)
   if(!m.grasp&&q>.68){effect(b,api);m.grasp=true}
   if(q===1)finish(s,api)
  }else if(lean&&(lean.q+=dt/.48)>=1)lean=null
  for(const p of dust)p.q+=dt
  dust=dust.filter(p=>p.q<.61)
  if(mode!=='walk')Object.assign(d,{x:p.x,y:p.y,dir:'up'})
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:moving?'walk':'stand',stride:stroll/98%1,calm:s.calm,dir:p.dir}
  v.pet={t:v.t,pose:moving?'walk':'stand',dir:d.dir,stride:stroll/71%1}
  if(s.gait>1&&mode==='walk'){
   boots??=Footwork.tracker();paws??=Footwork.tracker(true)
   for(const [actor,view,cycle,dx,dy] of [[p,v.player,boots,p.x-px,0],[d,v.pet,paws,d.x-ox,d.y-oy]]){
    const distance=hypot(dx,dy)
    if(distance>32){cycle.reset();view.pose='stand';continue}
    const step=distance?cycle.advance(actor,dx,dy):!s.calm&&cycle.settle(actor,dt)
    view.pose=step&&!step.settle?'walk':'stand'
    if(step){
     Object.assign(view,step,{gait:s.gait,calm:s.calm})
     if(step.landing)api.fx(actor===p?'step':'paw',.4)
    }
   }
  }else{boots?.reset();paws?.reset()}
  yCam+= (goal(s)-yCam)*(s.calm?1:1-Math.exp(-dt*8.8))
  return true
 }
 // Split the near face at its actual broken silhouette. While the cliff
 // scrolls nearly three screens, the far snow line moves only a little.
 const profile=[[0,1194],[10,1162],[30,1154],[35,1096],[31,1060],[41,991],[48,978],[59,905],[68,893],[72,833],[82,788],[107,717],[141,687],[159,680],[171,644],[185,606],[188,568],[206,501],[220,494],[228,480],[219,460],[232,401],[235,337],[247,292],[259,275],[271,268],[282,230],[295,216],[307,184],[324,144],[349,126],[372,139],[387,122],[405,113],[433,124],[452,109],[474,87],[511,81],[537,95],[599,80],[658,66],[703,76],[732,60],[786,69],[845,63],[932,63],[937,48],[948,42],[952,21],[964,16],[971,29],[973,43],[989,59],[1024,59]]
 const outline=new Path2D()
 for(const [x,y] of profile)outline.lineTo(x*k,y*k)
 outline.lineTo(960,1440);outline.lineTo(0,1440);outline.closePath()
 let far,face,eagle
 // Short flakes are fragments of the actual rock. Bury the uphill edge
 // in a slanted seam, with room under the lip for a boot sole.
 const flake=new Path2D('M-21 1L-12 -1 -9 -3 6 -3 13 -1 22 -2 15 5 2 6 -15 9 -11 5Z')
 function chip(g,tile,x,y,i){
  const dx=seed(i)*56,stretch=.81+seed(i+27)*.54
  g.save()
  g.translate(snap(x),snap(y));g.scale(stretch,1)
  g.clip(flake)
  g.globalAlpha=.87
  g.drawImage(tile,(464+dx)*1.25,774*1.25,69,19,-22,-4,45,12)
  g.globalAlpha=.54
  dot(g,-7,-1,14,1,'#ffce91')
  g.restore()
 }
 // Same bird that circles the saddle. Its shadow crosses the rock before
 // the wings come back out over the cloud deck.
 function pass(g,s,t,cam){
  if(!eagle||s.calm||cam>726||BirdVisits.now('crag',s)?.visit.i!==13)return
  const a=t*.31, x=401+602*cos(a),y=cam+176+55*sin(a*2)
  const inSky=x<114&&y<574
  g.save()
  if(!inSky)g.clip(outline)
  g.translate(snap(x),snap(y));g.rotate(.28*cos(a)-.24)
  g.scale(sin(a)>0?1:-1,1)
  g.globalAlpha=inSky?.89:.26
  const w=inSky?60:169
  g.drawImage(eagle,-w/2,-w*.3,w,w*.6)
  g.restore()
 }
 // Long, oblique beds of gneiss. Follow the faults between holds,
 // leaving the flowering arête and exposed snow shelves in full sun.
 function strata(g){
  g.save();g.resetTransform()
  g.globalCompositeOperation='source-atop'
  g.globalAlpha=.74
  const p=SceneRaster.shape(g)(0,0,1.25,1.25)
  p('#273c66a3',624,198,679,111,802,94,792,131,877,128,844,213,793,219,744,255,682,244)
  p('#8594ac70',702,199,782,109,750,186,756,183,807,138,767,209)
  p('#21325b72',318,463,364,386,421,358,465,235,550,221,639,224,596,289,551,292,473,410)
  p('#5e708fae',352,444,430,365,469,349,545,287,514,351,470,364,430,440)
  p('#29396492',447,565,502,442,647,435,701,399,926,387,906,433,858,456,802,520,587,534,519,577)
  p('#5f7093a0',561,504,585,440,633,432,618,462,728,408,743,423,655,478,631,480,595,514)
  p('#1e305473',291,776,423,640,482,596,602,608,677,653,672,720,598,736,516,766)
  p('#435e83a5',365,764,486,605,547,610,479,681,483,692,425,749)
  p('#202b5387',313,868,377,807,484,796,466,825,519,811,779,810,718,864,470,910,380,888)
  p('#1d315967',160,1048,222,920,285,900,248,961,320,962,301,1016,225,1043)
  p('#485d8394',451,981,491,893,581,879,620,839,745,817,662,888,639,922,614,951)
  p('#23335587',227,1101,279,1040,325,1040,320,1062,438,1048,586,1042,640,1022,753,991,717,1067,612,1154,464,1159,314,1143,280,1159)
  p('#82849c67',276,1134,320,1082,486,1055,434,1098,395,1101,335,1145)
  p('#2e41669d',350,1261,394,1212,515,1213,559,1181,720,1173,637,1251,536,1251,454,1283)
  p('#34476b97',391,1378,440,1302,593,1303,632,1286,781,1287,734,1379,705,1395,631,1393,607,1385,548,1394)
  // A few broken overlapping seams continue beneath the flakes.
  for(const [x,y,s] of [[714,148,.75],[570,374,.92],[803,558,.86],[429,739,.75],[589,752,.92],
     [476,975,.87],[840,1060,.81],[387,1137,.7],[504,1278,.76],[574,1381,.65]]){
   const cut=SceneRaster.shape(g)(x*1.25,y*1.25,s*1.25,s*1.25)
   cut('#212e51cd',-42,1,-16,-6,8,-43,12,-41,48,-88,22,-46,10,-35,-13,-4)
   cut('#7c88a87c',-18,-7,-12,-26,0,-44,-6,-27,10,-44)
   cut('#2031578c',9,-37,53,-46,42,-42)
   cut('#dba16792',-19,-9,-12,-24,-9,-24)
  }
  // A clear approach underneath the hanging rope.
  p('#9c594b9c',12,1440,98,1419,264,1421,340,1411,529,1418,600,1412,817,1427,937,1425,756,1456,525,1453,413,1462,307,1448,184,1458)
  p('#f69f5782',21,1432,146,1423,288,1434,426,1423,364,1436,301,1438,247,1446,183,1445,145,1435)
  p('#67506c87',272,1433,417,1414,532,1420,475,1428,371,1426)
  p('#ffd07d99',434,1442,535,1426,565,1432,653,1428,572,1441,539,1437)
  for(let i=0;i<51;i++){
   const q=SceneRaster.shape(g)(29+seed(i)*894,1770+seed(i+71)*52,.8+seed(i+22),.8+seed(i+197))
   q(i%2?'#743f3d8f':'#ffd68599',-6,0,-2,-1,2,-2,9,0,0,0,-2,1)
  }
  g.restore()
 }
 // Keep the recess one value below the fingers. The fingers land at
 // ±28, the soles at ±21 in world units, even on the three extra holds.
 function wornLip(g,a){
  g.save();g.resetTransform()
  const f=SceneRaster.scale,x=round(a.x*f),y=round(a.y*f)
  const p=SceneRaster.shape(g)(x,y,1,.65+.5*seed(a.i+10))
  const l=48+round(24*seed(a.i)),r=44+round(18*seed(a.i+17))
  const shade=['#354469bf','#445072d9','#253963a8'][a.i%3]
  g.globalAlpha=.62
  p('#181f42b5',-l,2,-13,-1,r+8,1,r-14,14,18,17,7,23,-35,22,-l-8,28)
  p(shade,-l,1,3,-4,r,1,r-10,12,11,13,4,19,-30,17,-l,24)
  p('#82829caf',-l,1,-24,0,-44,17,-52,18)
  p('#e6a05f9d',-l,1,-35,0,-46,5,-52,12)
  p('#273254bd',-17,3,-6,3,-23,15,-41,20)
  g.globalAlpha=.86
  p('#1e2747',-l,-1,-28,-4,7,-3,r,-2,r-3,3,19,2,9,7,9,4,-26,3,-32,5,-l,3)
  p('#bb875d',-l-3,-1,-29,-7,-7,-6,24,-8,r,-2,r-6,0,10,-1,-16,1)
  p('#ffd992',-l,-1,-31,-6,-13,-6,-23,-4,2,-4,17,-6,29,-6,21,-2,-14,-1)
  p('#ffe0a7',27,-3,42,-4,r,-2,33,-1)
  p('#fff3b1',-47,-2,-36,-5,-25,-4,-32,-2)
  p('#f4b576',-43,2,-37,1,-46,8)
  for(let j=0;j<15;j++){
   const k=seed(a.i*69+j),u=round(k*90)-45
   const t=1+round(seed(j+a.i*51)*9)
   p(j%4?'#8591ac6b':'#1f2949bc',u+6,t-2,u+10,t-1,u,t+5,u-2,t+5)
   p(j%3?'#ffdeaeb5':'#9f7357a9',u,-5,u+4,-7,u+9,-7,u+3,-5,u,-3)
  }
  // Foot chips sit deeper in the same stone. A few of these overlap
  // a usable lip lower down. Keep them darker than the chalk line.
  g.globalAlpha=.54
  if(a.i>0)for(const h of [-1,1]){
   const hip=round(f*(a.x+h*21)),toe=round(f*(feetOf(a)-(a.i%3&&h===1?7:0)))
   const foot=SceneRaster.shape(g)(hip,toe,h*(.6+seed(a.i+h)*.57),1)
   foot('#1d2c49b8',-15,1,-5,-2,11,-1,21,1,11,6,1,6,-11,9)
   foot('#425473',-13,0,17,-1,9,4,-7,5)
   foot('#b89977',-16,0,-7,-3,7,-3,15,-2,10,0)
   foot('#d8af81',-10,-1,4,-2,9,0,-7,1)
  }
  g.restore()
 }
 let refinedFace
 function scenery(tile,refined){
  if(face)SceneRaster.release(far,face,eagle)
  refinedFace=refined
  eagle=Alpine.eagleCel(Scene.art('saddle'))
  far=SceneRaster.prepare(Scene.art('bluepeaks'),2700,900)
  if(refined){
   const base=far
   far=UpperValley.finish(base,'crest')
   if(far!==base)SceneRaster.release(base)
  }
  face=document.createElement('canvas');face.width=tile.width;face.height=tile.height
  const g=face.getContext('2d')
  g.scale(SceneRaster.scale,SceneRaster.scale)
  g.save();g.clip(outline);g.drawImage(tile,0,0,960,1440);g.restore()
  if(refined)strata(g)
  for(const a of ledges){
   if(a.i===summit)continue
   const {x,y,i}=a
   if(added.has(i)){
    // Fit a narrow shelf to the two clefts in the face, sampling the
    // same strata instead of inventing a second palette for the holds.
    g.save()
    g.translate(x,y)
    g.clip(new Path2D('M-63 7L-55 1 -24 -5 0 -7 39 -6 61 0 47 11 31 16 -43 14Z'))
    g.drawImage(tile,300*1.25,1181*1.25,192,53,-65,-14,132,37)
    g.restore()
   }
   if(refined)continue
   for(const h of [-1,1]){
    if(i>0)chip(g,tile,x+h*21,feetOf(a)-(h===1&&i%3?7:0)+1,i*3+h)
   }
   // Quartz grains worn bright by palms.
   for(let j=0;j<18;j++){
    const u=seed(i*101+j),v=seed(305+j)
    dot(g,x+(u-.5)*78,y+v*5-4,1+3*seed(j+2),.75,j%2?'#fff1ca69':'#faa45768')
   }
  }
  if(refined)for(const a of ledges)if(a.i!==summit)wornLip(g,a)
  for(const [x,y] of [[66,1312],[400,1301],[859,62]]){
   Alpine.contact(g,x,y,61);Alpine.blaze(g,x,y,61)
  }
 }
 function pin(g,x,y,large=false){
  g.save();g.translate(snap(x),snap(y))
  // An old folded sling of red and cream webbing under a steel pin.
  dot(g,1,1,10,19,'#15203e8d');dot(g,0,0,8,18,'#8d2d1a')
  dot(g,0,0,6,16,'#d94322');dot(g,0,3,6,4,'#ffe7ce')
  dot(g,0,13,6,3,'#ffdec0');dot(g,1,1,1,16,'#fff1b88a')
  if(large)dot(g,-4,-26,16,27,'#303143')
  dot(g,-2,-4,11,6,'#162239');dot(g,-3,-5,10,5,'#a09884')
  dot(g,-2,-5,7,2,'#fce5b7');dot(g,1,-3,3,2,'#514541')
  g.restore()
 }
 function feather(g,x,y,size){
  g.save();g.translate(x,y);g.rotate(-.85);g.scale(size,size)
  for(let j=0;j<31;j++){
   const w=sin(PI*j/32)**.65*6,bend=j*j*.005
   const c=j<8?'#3f2e2e':j<13?'#755446':j<17||j>23&&j<27?'#fef7dc':'#bc9070'
   dot(g,bend-w,-31+j,w*1.86,1.5,c)
   dot(g,bend,-31+j,w*.84,1,'#291b424d')
   dot(g,bend-w*.16,-31+j,1.2,1.2,'#fff3c2')
  }
  dot(g,4,-1,1.5,9,'#e5c499')
  g.restore()
 }
 function lineX(j,t){
  const x=bolt+1-j*(bolt-488)/(floor-lip)
  if(!rope)return x+sin(j*.02)*2
  return x+sin(j*.018+t*4)*min(4,j*.03)*abs(ease(rope.q)-j/(floor-lip))
 }
 function handline(g,t){
  if(!onTop&&!rope)return
  g.save()
  // The return rope is only uncoiled when walking down from the rim.
  const drop=rope?floor-lip:108
  for(let j=0;j<drop;j+=1.5){
   const x=lineX(j,t)
   dot(g,x+4,lip+j+4,4,2,'#16133382')
   dot(g,x-2,lip+j,4.5,2,'#501f22')
   dot(g,x-1,lip+j,3,2,j%6?'#c2391a':'#873228')
   dot(g,x-1,lip+j,1.5,2,j%15?'#ff9a44':'#fff2be')
  }
  pin(g,bolt,lip,true)
  g.restore()
 }
 function landscape(g,tile,s,v,t,night){
  const refined=s.cragArt==='refined'
  if(!face||refinedFace!==refined)scenery(tile,refined)
  const cam=viewY(),blue=1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96)
  g.imageSmoothingEnabled=false
  const shift=snap(-295-(v.viewCenter??480)*.16)
  g.drawImage(far,shift,snap(-.119*(cam-above)),2025,675)
  g.save();g.translate(0,-cam)
  g.drawImage(face,0,0,960,1440)
  if(!night)pass(g,s,t,cam)
  for(const i of [0,3,7,12,16,21,31]){
   const a=ledges[i];pin(g,a.x-49,a.y+6)
  }
  if(!s.discover.windFeather){
   const a=ledges[26]
   feather(g,a.x+26,a.y-2,.97)
  }
  handline(g,t)
  g.restore()
  Alpine.light(g,s,blue)
  if(blue>.14){
   for(let j=0;j<113;j++){
    const x=seed(j+910)*960,y=seed(j+816)*140
    if(y+cam>53)continue
    dot(g,x,y,1.5,1.5,'rgba(251,243,212,'+(blue*(.56+.28*sin((s.calm?0:t)+j)))+')')
   }
  }
  if(mode!=='rope'&&!onTop)highlights(g,s,t,blue,cam)
 }
 function highlights(g,s,t,blue,cam){
  const a=move?move.b:at(current())
  // A downclimb from the first grip targets the ground, not another lip.
  if(move&&(move.n<0||move.n===summit))return
  let options=mode==='walk'?[0]:[a.left,a.up,a.right].filter(i=>i!=null)
  if(move&&move.q<.4)options=[a.i]
  if(!options.length&&a.i!==summit)options=[(move&&!move.back?current():line.at(move?-3:-2))??0]
  g.save()
  g.translate(0,-cam)
  for(const i of options){
   const {x,y}=ledges[i]
   const alpha=s.calm?.94:.83+.17*sin(2.67*t+i)
   const glow=g.createRadialGradient(x,0,0,x,0,50)
   glow.addColorStop(0,'#ffb55abd');glow.addColorStop(1,'#fda03000')
   g.save()
   g.translate(0,snap(y));g.scale(1,.36)
   g.fillStyle=glow;g.globalAlpha=alpha;g.fillRect(x-50,-50,100,100)
   g.restore()
   g.globalAlpha=min(1,alpha+.22*blue)
   // A run of chalk on the upper edge stays visible under snow and at night.
   for(const h of [-1,1]){
    // The off-white streaks sit just above the darker fracture.
    for(let j=0;j<11;j++)dot(g,x+h*(13+j*2),y+seed(j+37)*2,3,1.5,'#2e233bba')
    for(let j=0;j<8;j++){
     const dx=h*(16+j*2.25)
     dot(g,x+dx,y-5+seed(j+i)*2,3.75,3+seed(j)*2,j%3?'#fff4d6':'#ffe0b3')
     dot(g,x+dx,y-7+seed(i-j)*3,1.5,1.5,'#fff5d3bc')
    }
   }
   for(let j=0;j<43;j++){
    const dx=seed(i*43+j+31)-.5,fall=1-4*dx*dx
    dot(g,x+dx*81,y+dx*2.1-2+seed(63+j)*3,2+fall*5,j%3?1.5:.75,j%3?'#fff7cd':'#f2b064')
   }

  }
  g.restore()
 }
 // Pull across in short strokes. Hands lead, toes stay planted until the
 // shoulders are over the next grip, then the high boot takes the weight.
 function climbing(g,s,t,night,dawn){
  const p=s.p,a=at(current()),q=move?.q??0
  const rising=move?Math.sign(a.y-move.b.y):1
  const direction=move?Math.sign(move.b.x-a.x):1
  const span=move?hypot(a.x-move.b.x,a.y-move.b.y):0
  const strokes=max(2,round(span/31))
  const phase=strokes*ease((q-.08)/.84)
  const u=phase%1,step=Math.floor(phase)
  const lead=direction*(step%2?-1:1)
  const vx=move?(move.b.x-a.x)/strokes:0
  const vy=move?(move.b.y-a.y)/strokes:0
  const wave=sin(PI*u)
  const feeling=probe&&!s.calm?clamp((t-probe.time)*6)*clamp((2.2-t+probe.time)*2):0
  const test=lean?sin(PI*lean.q):feeling*.76
  const side=lean?.dir??probe?.dir
  const aside=side==='right'?1:side==='left'?-1:0
  let x=p.x+test*aside*5,y=p.y-44+(s.calm?0:sin(t*3.4)*.83)+wave*2
  const hands=[],feet=[]
  for(const h of [-1,1]){
   const early=h===lead
   const pull=wave*(early?.39:-.36),push=wave*(early?-.32:.29)
   const high=test*(aside===h||(!aside&&h===(a.i%2?1:-1))?1:0)
   hands.push({x:p.x+h*28+vx*pull+high*aside*17,
               y:p.y-118+vy*pull-(early?7:0)*wave*rising-high*(aside?4:19)})
   const start=a.i>0&&a.i%3&&h===1?7:0,end=move?.n>0&&move.n%3&&h===1?7:0
   feet.push({x:p.x+h*21+vx*push+h*wave*3,
              y:p.y+vy*push-(early?0:9)*wave-mix(start,end,move?ease(q):0)})
  }
  // Crouch over the rim as weight transfers between boots and palms.
  // Once the shoulders clear it, release before the arms overextend.
  if(move?.n===summit||rope)y+=21*ease(1-(p.y-lip)/63)
  if(rope){
   // One palm slides along the actual handline. The free hand stays
   // against the face rather than crossing behind the pack.
   const cycle=ease(rope.q)*PI*18
   hands[0].y=min(y-10,max(lip+2,y-60+sin(cycle)*6))
   hands[1].y=max(lip-26,y-54-sin(cycle)*6)
   hands[1].x=lineX(max(0,hands[1].y-lip),t)
   for(let j=0;j<2;j++)feet[j].y-=(9+9*sin(cycle+PI*j))*ease((floor-p.y)/60)
  }else if(move?.n===summit){
   for(const hand of hands)hand.y=min(y-10,max(hand.y,lip+2))
  }
  if(move?.n===summit||rope)for(const foot of feet)foot.y=max(foot.y,lip+4)
  Scrambler.paint(g,{x,y,hands,feet,t:s.calm?0:t,night,dawn,minute:s.minute,rain:s.rain})
 }
 function actors(g,s,v,t,night,dawn){
  if(mode==='walk')return false
  if(!s.calm)for(const m of dust){
   const y=m.y+330*m.q*m.q
   dot(g,m.x+m.vx*m.q,y,2,2,m.n%2?'#c89d77':'#7a7282')
  }
  climbing(g,s,t,night,dawn)
  return true
 }
 function keepsakes(s){
  const stamp=s.discover.windFeather
  if(!stamp)return []
  return [{id:'windFeather',title:'Barred feather',kind:'Plume',...stamp,note:'From a ledge barely wide enough for two hands. All the way up, a broad shadow kept turning across the rock.',
   paint(g){feather(g,76,66,2.1)}}]
 }
 function viewY(){return snap(yCam)}
 function describe(){
  if(mode==='rope')return 'Rappelling down the Prow'
  if(mode==='walk')return onTop?'Right to Bellweather Peak. Left to the descent rope.':'Right to the cliff. Left to the grotto.'
  if(move)return 'Reaching for the next grip'
  const shelf=at(current())
  const ways=['left','up','right'].filter(key=>shelf[key]!=null)
  return (ways.length?'Reach '+ways.join(' or ')+'. ':'')+'Down to retrace the last move.'
 }
 const room={describe,feel,viewpoint:()=>mode==='walk'&&onTop,portrait:()=>mode==='climb'&&!move&&[12,13,15,31,32,33].includes(current()),title:'The Prow',art:'crag',outside:true,width:960,height:1440,postcardY:128.25,needs:['bluepeaks','saddle'],
  arrival:[67,floor,'right'],bounds:[22,lip,936,floor],trail,arrive,key,touch,traverse,landscape,viewY,actors}
 Discover.add({rooms:{crag:room},enter,keepsakes})
 return {arrive}
})()
