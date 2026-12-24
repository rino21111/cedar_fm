/* Lantern Wood. The trail above the lower tram station, at dusk,
   and the first place on the long way up. One button again: jump, kick off
   a trunk, and hold it in the air to take hold of a lantern seed, which
   carries him up until it goes out.
   The place is about light. Wherever a seed goes out, by letting go or by
   burning down, the boughs asleep nearby wake for a few seconds and the
   pale brambles draw back. So when to let go is the question all the way up.
   The white hart knows the way, and the wood grows under its feet.
   LanternwoodScene draws all of it and never changes anything here. */
window.Lanternwood=(()=>{
 'use strict'
 const {abs,min,max,sin,hypot,floor,sign,exp,PI}=Math
 const {at,walk,chime,clamp,mix,ease,HAND,RUN}=Climb
 const W=1920,H=7300,RISE=210,GLOW=1.3,CATCH=74,REACH=340,WAKE=4.4
 // The upper edge of each painted bough, measured out from its trunk
 const BOUGH={
  long:[[0,28],[24,27],[72,22],[120,20],[168,29],[216,31],[264,23],[300,17],[336,23],[380,28],[412,25]],
  mid:[[0,29],[48,27],[96,20],[144,22],[192,32],[240,26],[306,26]],
  low:[[0,31],[72,25],[144,30],[216,35],[264,26],[312,13],[328,11]],
  moss:[[0,10],[53,11],[101,13],[149,31],[197,40],[317,37],[365,26],[398,19]],
  thin:[[0,14],[30,9],[60,8],[110,12],[140,18],[220,17]],
  elder:[[0,46],[48,54],[96,41],[144,49],[192,75],[216,77],[264,67],[312,33],[338,14]]
 }
 // kind, trunk x, y of the walk where it leaves the trunk, way it grows
 const L=138,M=886,N=1034,R=1752
 const boughs=[
  ['moss',R,6856,-1],['mid',N,6570,1],['long',M,6500,-1],['long',L,6090,1],
  ['thin',R,5335,-1],['moss',R,5000,-1],['mid',N,4668,1],
  ['long',M,4604,-1],['thin',L,4575,1],
  ['thin',R,3260,-1],['mid',N,2800,1],['long',M,2720,-1],['mid',N,2075,1],
  ['moss',R,1730,-1],['moss',R,1130,-1],['elder',1735,300,-1]
 ].map(([kind,x,y,dir],i)=>({kind,x,y,dir,i}))
 const curve=(kind,x,y,dir)=>{
  const c=BOUGH[kind],p=c.map(([u,v])=>[x+dir*u,y+v-c[0][1]])
  return dir<0?p.reverse():p
 }
 const FLOOR=4050
 const ground=[
  [[-60,2990],[60,3004],[200,3020],[330,3027],[470,3010],[560,3000],[618,3006],[648,3028]],
  [[832,3028],[870,3004],[980,3006],[1100,3020],[1250,3028],[1400,3012],[1560,2982],[1700,2966],[1990,2950]]
 ].map(c=>c.map(([x,y])=>[x,y+FLOOR]))
 // The two that wall it in, then the logs the wood caught on their way down
 const trunks=[[-60,-400,150,H],[1740,-400,1990,H],[330,4110,450,4420],[640,3700,760,4160],[330,3630,450,3980]].map(([l,t,r,b])=>({l,t,r,b}))
 const logs=trunks.slice(2)
 for(const w of logs){w.ledge=true;w.top=walk([[w.l,w.t+2],[(w.l+w.r)/2,w.t-2],[w.r,w.t+2]])}
 const seeds=[
  [1190,6756],[372,6400],[262,6198],   // to begin with
  [650,5960],[985,5690],               // light
  [1425,5240],[1590,4880],[1300,4875], // brambles
  [1430,3155],                         // toadstools
  [400,2620],[290,2345],[1430,1940],   // all of it
  [1500,1245]                          // the hart
 ].map(([x,y],i)=>({x,y,home:[x,y],i,q:0,out:0,vx:0,vy:0}))
 // Learn to land on a cap over the pool. The last grows in toward
 // the trunk, so ease off for it and push out again on the rebound.
 const caps=[
  [1330,7040,34,0],[880,3725,34,942,74],[1095,3530,32,N],[1310,3335,32,R],[1190,3010,34,N],
  [497,7015,42,0],[786,6918,42,906,72],[1026,6842,36,958,78],
  // Two shelves over the bark tunnel land at the same log as the long wall climb.
  [654,4527,36,834,58],[514,4325,33,417,68]
 ].map(([x,y,r,root,depth=96],i)=>({x,y,r,root,depth,i,hit:9,gold:i===8||i===2,struck:false}))
 const arch=(l,r,y)=>{const m=(l+r)/2;return [[l,y+7],[mix(l,m,.5),y+1],[m,y-2],[mix(m,r,.5),y+1],[r,y+7]]}
 // Boughs that only hold while the light lasts
 const sleepers=[
  [690,872,5790,M],[1060,1230,5500,N],[1310,1470,5420,R],
  [420,590,2205,L],[695,880,2140,M]
 ].map(([l,r,y,root],i)=>{const z={l,r,y,root,i,on:0,lit:0,touched:0,gone:0};z.surface=walk(arch(l,r,y),{sleeper:z});return z})
 // Thorns. The pale ones cannot stand the light.
 const brambles=[
  [[[1745,5150],[1640,5168],[1560,5154],[1470,5166]],11],
  [[[1030,5060],[1130,5078],[1245,5068]],11],
  [[[1745,4700],[1560,4728],[1400,4712],[1220,4730],[1030,4706]],13,true],
  [[[150,4300],[153,4350]],9],
  [[[330,4215],[327,4262]],9],
  [[[450,3730],[447,3775]],9],
  [[[1030,2862],[1160,2876],[1290,2862],[1420,2874]],11,true],
  [[[1745,1850],[1660,1866],[1575,1856]],11],
  [[[150,2500],[230,2520],[310,2508]],11],
  [[[886,2590],[700,2606],[520,2596]],11],
  [[[150,2235],[300,2262],[450,2244],[640,2262]],13,true]
 ].map(([pts,r,shy],i)=>({pts,r,shy:!!shy,i,open:0,lit:0}))
 // What grows where the hart lands, in two runs. Left, right, height, and the way it came
 const grown=[
  [1190,1350,1655,N],[1450,1590,1588,R],[1235,1360,1502,N],[1044,1166,1418,N],[1260,1378,1352,R],
  [1070,1236,1062,1060],[776,944,994,1040],[556,724,928,880],[316,484,860,150],[474,640,782,150],[694,872,706,880],[1020,1212,632,1040]
 ].map(([l,r,y,root],i)=>({l,r,y,root,i,run:i<5?0:1,on:0,touched:null,gone:0}))
 const HIGH=grown.length-1
 for(const g of grown)g.surface=walk(arch(g.l,g.r,g.y),{grown:g})
 const camps=[[170,7067,1],[1600,6874,-1],[1112,6562,-1],[300,6100,1],[1650,5335,-1],[1120,4668,-1],[700,3700,1],[1130,2800,-1],[1130,2075,1],[1600,1750,-1],[1600,1150,-1],[1600,304,-1]]
 const SUMMIT=11,LAST=10,RUNS=9
 // Where the hart waits: x, the height to look for footing under, which way it faces.
 // `at` is the lantern he has when it is waiting there.
 const waits=[[593,6950,-1,0],[1180,6950,-1],[1440,6750,-1],[1250,6470,1,1],[560,6430,1,2],[470,6010,-1,3],[1690,5250,-1],[1450,4920,-1,4],[1290,4570,-1],[600,4500,-1,5],[390,4070,1],[720,3630,1],[1690,3180,-1,6],[1290,2720,-1],[520,2640,1,7],[1290,1990,1,8],[1440,1640,1,9]]
 // A root just above water catches the first short step off the bank.
 const root={l:642,r:753,y:7102,root:618,i:0,on:1,gone:0}
 const paths=[...ground.map(p=>walk(p,{ground:true})),...boughs.map(b=>walk(curve(b.kind,b.x,b.y,b.dir),{bough:b})),...logs.map(w=>w.top),walk(arch(root.l,root.r,root.y),{root})]
 // Every catch, landing and leap is a note of the same slow chord.
 const NOTES=[293.66,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66,1318.5]
 const note=(i,power)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power)
 let seed=null,ride=0,hart=null,bloom=0,spots=[]
 const place=Climb.place({id:'lanternwood',title:'Lantern Wood',W,H,paths,walls:trunks,camps,lamps:[5,9],deep:400,button:'Jump, or hold in the air to catch a seed',
  memory:'The white hart went up through the trees and the trees made room. From the top we could see where we were going.',
  on:{scene:()=>window.LanternwoodScene,look,reset,tick,air,meet,lift,ground:breathe,land:touch,fall:()=>{seed=null},modes:{drift},after,
   walks:()=>[...grown.filter(g=>g.on>.35&&!g.gone),...sleepers.filter(z=>z.on>.35)].map(g=>g.surface),
   reaches:i=>i!==SUMMIT||a.x>1380,eye:()=>bloom||a.arrived?345:325,
   describe:()=>a.mode==='drift'?'Let go of jump for a hop.':a.home===SUMMIT?'The peak, still a long way up.':'Up, after the white hart.'}})
 const {a,surface,emit}=place
 const leaf=g=>({x:(g.l+g.r)/2,y:g.y-2,dir:(grown[g.i+1]?.l??g.r)<g.l?-1:1,g})
 spots=waits.map(([x,y,dir,from])=>({x,y:surface(x,y,y+200),dir,from}))
 spots.push(...grown.filter(g=>!g.run).map(leaf),{x:1440,y:surface(1440,1040,1240),dir:1,from:LAST},...grown.filter(g=>g.run).map(leaf),{x:1572,y:surface(1572,250,400),dir:1,from:SUMMIT})
 const END=spots.length-1,BLOOM=END-1
 // Where each run of grown boughs sets out from
 const starts=[0,1].map(n=>spots.findIndex(b=>b.g?.run===n)-1)
 function reset(fresh){
  if(fresh)hart=null
  for(const c of caps){c.hit=9;c.struck=false}
  for(const s of seeds){[s.x,s.y]=s.home;s.q=s.out=s.vx=s.vy=0}
  for(const g of grown){g.on=0;g.touched=null;g.gone=0}
  for(const z of sleepers)z.on=z.lit=0
  for(const b of brambles)b.open=b.lit=0
  bloom=0;seed=null
  const k=spots.findIndex(b=>b.from===a.home)
  if(!hart||hart.k<k||a.home>=RUNS)hart={k,x:spots[k].x,y:spots[k].y,dir:spots[k].dir,q:1,from:null,still:0,gone:0}
 }
 // Light, all at once, where a seed has gone out
 function flare(x,y){
  let woke=0
  const gap=(l,r,v)=>hypot(x-clamp(x,l,r),y-v)
  for(const z of sleepers)if(gap(z.l,z.r,z.y)<REACH){if(!z.lit)woke++;z.lit=WAKE;z.gone=0;emit('wake',(z.l+z.r)/2,z.y,{g:z})}
  for(const b of brambles)if(b.shy&&b.pts.some(([u,v],i)=>i&&gap(min(u,b.pts[i-1][0]),max(u,b.pts[i-1][0]),(v+b.pts[i-1][1])/2)<REACH)){if(!b.lit)woke++;b.lit=WAKE;emit('part',x,b.pts[0][1],{b})}
  emit('burst',x,y,{woke});if(woke){note(5,.6);note(7,.4)}
 }
 const gapTo=(x,y,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return hypot(x-ax-dx*u,y-ay-dy*u)}
 function caught(){
  for(const b of brambles){
   if(b.open>.4)continue
   for(let i=1;i<b.pts.length;i++)for(const h of [12,28,44])if(gapTo(a.x,a.y-h,b.pts[i-1],b.pts[i])<b.r+6)return b
  }
  return null
 }
 // The seed he would catch if he held on now
 function target(){
  if(a.mode!=='air'&&a.mode!=='wall')return null
  let pick=null,near=CATCH
  for(const q of seeds){
   if(q.out||q===seed)continue
   const d=hypot(q.x-a.x,(q.y-(a.y-HAND))*.8)
   if(d<near){near=d;pick=q}
  }
  return pick
 }
 function letGo(burst){
  const q=seed
  seed=null;q.out=.001;q.q=0;emit('pop',q.x,q.y,{i:q.i});flare(q.x,q.y)
  Object.assign(a,{mode:'air',air:0,cut:true,pressed:9,vy:burst?-455:-250});a.vx*=1.12
  a.spin=burst&&abs(a.vx)>150?.0001:0
  place.fx('cloth',.35)
 }
 function touch(p){
  if(p.grown&&p.grown.touched==null)p.grown.touched=0
  if(p.grown?.i===HIGH&&!bloom)bloom=.001
 }
 function breathe(){
  if(!(bloom>.9&&a.on?.grown?.i===HIGH))return false
  place.leave(420);a.cut=true;emit('jump',a.x,a.y);return true
 }
 function follow(dt){
  // The hart lets him come close, then it is somewhere higher.
  const h=hart
  h.still+=dt
  if(h.from){
   h.q+=dt/h.time
   const u=clamp(h.q),o=h.from,b=spots[h.k]
   h.x=mix(o.x,b.x,u);h.y=mix(o.y,b.y,u)-sin(u*PI)*h.arc
   if(h.q>=1){
    h.from=null;h.still=0;h.x=b.x;h.y=b.y
    if(b.g&&!b.g.on){b.g.on=.001;b.g.touched=null;emit('grow',b.x,b.y,{g:b.g});note(b.g.run?b.g.i-2:3+b.g.i,.5)}
    else emit('hoof',b.x,b.y)
   }
   return
  }
  h.dir=spots[h.k].dir
  // He has dropped out of the branches. It comes back down for him.
  const g0=spots[h.k].g,back=g0&&starts[g0.run]
  if(g0&&a.mode==='ground'&&!a.on.grown&&!spots[back+1].g.on&&a.on.bough){
   h.from={x:h.x,y:h.y};h.k=back;h.q=0;h.time=.9;h.arc=60;h.dir=1
   for(const g of grown)if(g.on&&!g.gone)g.gone=.001
   return
  }
  if(h.k===END){if(a.arrived)h.gone=min(1,h.gone+dt*(a.arrived>3.4?.45:0));return}
  const d=hypot(h.x-a.x,(h.y-a.y)*.8),finale=!!(spots[h.k].g||spots[h.k+1]?.g)
  if(h.k===BLOOM&&!bloom)return
  if(h.still>.22&&(d<(finale?285:235)||a.y<h.y-60&&d<520)&&a.mode!=='tug'){
   h.k++
   const b=spots[h.k],span=hypot(b.x-h.x,b.y-h.y)
   h.from={x:h.x,y:h.y};h.q=0;h.time=clamp(span/760,.36,1.05);h.arc=46+span*.13;h.dir=sign(b.x-h.x)||1
   emit('leap',h.x,h.y);note(h.k%(finale?9:5),.22)
  }
 }
 function tick(dt){
  if(bloom)bloom+=dt
  for(const c of caps){
   c.hit+=dt
   if(c.hit<.09&&a.mode==='air'&&a.vy<0)spring(c)
  }
  for(const q of seeds){
   if(q.out){q.out+=dt;if(q.out>1.2){[q.x,q.y]=q.home;q.out=0;q.q=-.5}}
   else if(q!==seed){q.q=min(0,q.q+dt);q.x=q.home[0]+sin(a.clock*.7+q.i*2)*9;q.y=q.home[1]+sin(a.clock*1.1+q.i)*7}
  }
  for(const g of grown){
   if(g.on)g.on=min(1,g.on+dt*2.6)
   if(g.touched!=null){g.touched+=dt;if(g.touched>3&&!g.gone&&g.i!==HIGH){g.gone=.001;emit('wither',(g.l+g.r)/2,g.y)}}
   if(g.gone){g.gone+=dt*2;if(g.gone>=1){g.on=0;g.gone=0;g.touched=null;if(a.on===g.surface)place.drop()}}
  }
  for(const z of sleepers){
   z.lit=max(0,z.lit-dt);z.on=clamp(z.on+(z.lit?dt*4:-dt*3));z.touched=z.lit?3.1-z.lit:3.1
   if(!z.lit&&a.on===z.surface&&a.mode==='ground')place.drop()
  }
  for(const b of brambles){b.lit=max(0,b.lit-dt);b.open=clamp(b.open+(b.lit?dt*5:-dt*2))}
  if(a.mode!=='tug'&&a.mode!=='mantle'&&!a.arrived){
   const b=caught()
   if(b){emit('prick',a.x,a.y-28,{b});place.fall()}
  }
  follow(dt)
 }
 // Once the canopy opens, the whole wood breathes out.
 function lift(dt){
  if(!(bloom>.7&&a.x>1010&&a.x<1392&&a.y<700&&a.y>236))return false
  a.vy+=(-330-a.vy)*(1-exp(-dt*3.4));return true
 }
 function air(){
  if(!(a.holding&&a.air>.09&&a.vy>-430))return false
  const q=target()
  if(!q)return false
  seed=q;q.q=0;ride=0;Object.assign(a,{mode:'drift',spin:0,pressed:9})
  emit('catch',q.x,q.y,{i:q.i});place.fx('cloth',.3);note(q.i,.8)
  return true
 }
 // Two gold caps reward a fresh jump on impact. Accept a late tap during
 // compression as well. A held jump still gives the ordinary rebound.
 function spring(c){
  if(!c.gold||c.struck||a.pressed>=.19)return
  c.struck=true;a.pressed=9;a.vy-=315
  emit('spring',c.x,c.y,{i:c.i})
 }
 function meet(ox,oy){
  for(const c of caps)if(abs(a.x-c.x)<c.r+7&&oy<=c.y+2&&a.y>=c.y){
   Object.assign(a,{y:c.y,vy:-900,cut:true,air:0,spin:.0001,landed:9,vx:clamp(a.vx,-RUN,RUN)});c.hit=0;c.struck=false;spring(c)
   emit('bounce',c.x,c.y,{i:c.i});place.fx('cloth',.6);note(c.i*2,.7);return true
  }
  return false
 }
 function drift(dt,dir){
  const q=seed
  ride+=dt
  if(!a.holding){letGo(true);return}
  if(ride>GLOW){letGo(false);return}
  a.vx+=(dir*215-a.vx)*(1-exp(-dt*3.6));a.vy+=(-RISE-a.vy)*(1-exp(-dt*6.5))
  a.x+=a.vx*dt;a.y+=a.vy*dt
  place.side()
  // His hands come up to it, and then it is the seed that leads.
  const k=1-exp(-dt*16)
  q.x+=(a.x+a.face*1.5-q.x)*k;q.y+=(a.y-HAND-7-q.y)*k
 }
 function after(b,dir){
  const {hint}=place
  if(a.clock>.8&&a.home===0)hint('start',`${b} to jump.`)
  if(a.home===1&&a.x<1560)hint('seed',`Jump, and keep holding ${b} to catch a lantern seed. Lean where you want it to go.`,7000)
  if(a.mode==='drift'&&ride>.7)hint('hop','Let go early for a hop.')
  if(a.home===3)hint('wake','Where a seed goes out, whatever is asleep nearby wakes up. Not for long.',7000)
  if(a.home===4)hint('thorn','Mind the thorns. Steer.',4200)
  if(a.home===4&&a.y<5010&&a.mode==='ground')hint('pale','The pale ones cannot stand the light. Let a seed go near them.',6500)
  if((a.home===5&&a.x<1000&&a.x>610)||(a.home===6&&a.mode==='ground'))hint('gold',`Tap ${b} as you land on a gold cap to spring higher.`,5200)
  if(a.home===5&&a.x<560)hint('trunk','Jump at the bark and kick off it.')
  if(a.home===RUNS&&spots[hart.k].g)hint('hart','Where it lands, the wood grows. Not for long.',4200)
  if(bloom>.4)hint('bloom','Lean into the light.',3600)
  if(a.arrived>5)hint('on','Past the old trunk I can hear Cedar Falls.',7000)
  if(a.arrived>5&&a.mode==='ground'&&dir>0&&a.x>=1726){place.onward();return true}
 }
 function look(){return Object.assign(a,{seed,ride,bloom,hart,aim:target()})}
 return {W,H,FLOOR,BOUGH,root,boughs,ground,trunks,logs,seeds,caps,grown,sleepers,brambles,camps:place.camps,lamps:place.lamps,paths,spots,GLOW,WAKE,REACH,HAND,surface,look,press:place.press,release:place.release,target,enter:place.enter}
})()
