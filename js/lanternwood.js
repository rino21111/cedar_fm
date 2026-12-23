/* Lantern Wood. The floor of the valley behind the observatory, at dusk,
   and the first place on the long way up. One button again: jump, kick off
   a trunk, and hold it in the air to take hold of a lantern seed, which
   carries him up until it goes out. Boughs are curves he can come up
   through. The white hart knows the way, and the wood grows under its feet.
   LanternwoodScene draws all of it and never changes anything here. */
window.Lanternwood=(()=>{
 'use strict'
 const {abs,min,max,sin,hypot,floor,sign,exp,PI}=Math
 const {at,walk,chime,clamp,mix,ease,HAND,RUN}=Climb
 const W=1920,H=3250,RISE=178,GLOW=1.5,CATCH=74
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
 const boughs=[
  ['moss',1752,2806,-1],['mid',1034,2520,1],['long',886,2450,-1],['long',138,2040,1],
  ['low',1034,1480,1],['moss',1752,1130,-1],['elder',1735,300,-1]
 ].map(([kind,x,y,dir],i)=>({kind,x,y,dir,i}))
 const curve=(kind,x,y,dir)=>{
  const c=BOUGH[kind],p=c.map(([u,v])=>[x+dir*u,y+v-c[0][1]])
  return dir<0?p.reverse():p
 }
 const ground=[
  [[-60,2990],[60,3004],[200,3020],[330,3027],[470,3010],[560,3000],[618,3006],[648,3028]],
  [[832,3028],[870,3004],[980,3006],[1100,3020],[1250,3028],[1400,3012],[1560,2982],[1700,2966],[1990,2950]]
 ]
 const trunks=[[-60,-400,150,3250],[1740,-400,1990,3250],[330,1690,450,1945]].map(([l,t,r,b])=>({l,t,r,b}))
 trunks[2].ledge=true;trunks[2].top=walk([[330,1692],[390,1688],[450,1692]])
 const seeds=[[1190,2706],[372,2350],[262,2148],[600,1590],[1236,1340]].map(([x,y],i)=>({x,y,home:[x,y],i,q:0,out:0,vx:0,vy:0}))
 const caps=[[1330,2990,34],[856,1545,38]].map(([x,y,r],i)=>({x,y,r,i,hit:9}))
 // What grows where the hart lands. Left, right, height, and the way it came
 const grown=[
  [1070,1236,1062,1060],[776,944,994,1040],[556,724,928,880],[316,484,860,150],
  [474,640,782,150],[694,872,706,880],[1020,1212,632,1040]
 ].map(([l,r,y,root],i)=>({l,r,y,root,i,on:0,touched:null,gone:0}))
 for(const g of grown){const m=(g.l+g.r)/2;g.surface=walk([[g.l,g.y+7],[mix(g.l,m,.5),g.y+1],[m,g.y-2],[mix(m,g.r,.5),g.y+1],[g.r,g.y+7]],{grown:g})}
 const camps=[[170,3017,1],[1600,2824,-1],[1112,2512,-1],[300,2050,1],[1190,1480,1],[1600,1150,-1],[1600,304,-1]]
 const SUMMIT=6,LAST=5
 // Where the hart waits, and how close he may come before it goes on
 const waits=[[560,0,2900,-1],[1180,0,2900,-1],[1440,0,2700,-1],[1250,0,2420,1],[560,0,2380,1],[470,0,1960,-1],[392,1690,0,-1],[1300,0,1400,-1],[1440,0,1040,1]]
 const paths=[...ground.map(p=>walk(p,{ground:true})),...boughs.map(b=>walk(curve(b.kind,b.x,b.y,b.dir),{bough:b})),trunks[2].top]
 // Every catch, landing and leap is a note of the same slow chord.
 const NOTES=[293.66,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66,1318.5]
 const note=(i,power)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power)
 let seed=null,ride=0,hart=null,bloom=0,spots=[]
 const place=Climb.place({id:'lanternwood',title:'Lantern Wood',W,H,paths,walls:trunks,camps,button:'Jump, or hold in the air to catch a seed',
  memory:'The white hart went up through the trees and the trees made room. From the top we could see where we were going.',
  on:{scene:()=>window.LanternwoodScene,look,reset,tick,air,meet,lift,ground:breathe,land:touch,fall:()=>{seed=null},modes:{drift},after,
   walks:()=>grown.filter(g=>g.on>.35&&!g.gone).map(g=>g.surface),
   reaches:i=>i!==SUMMIT||a.x>1380,eye:()=>bloom||a.arrived?345:325,
   describe:()=>a.mode==='drift'?'Let go of jump for a hop.':a.home===SUMMIT?'The peak, still a long way up.':'Up, after the white hart.'}})
 const {a,surface,emit}=place
 spots=waits.map(([x,y,from,dir])=>({x,y:y||surface(x,from,from+200),dir})).concat(
  grown.map((g,i)=>({x:(g.l+g.r)/2,y:g.y-2,dir:i<3?-1:1,g})),[{x:1572,y:surface(1572,250,400),dir:1}])
 const FIRST=waits.length,END=spots.length-1
 function reset(fresh){
  if(fresh)hart=null
  for(const s of seeds){[s.x,s.y]=s.home;s.q=s.out=s.vx=s.vy=0}
  for(const g of grown){g.on=0;g.touched=null;g.gone=0}
  bloom=0;seed=null
  const k=[0,1,3,4,7,8,END][a.home]
  if(!hart||hart.k<k||a.home>=LAST)hart={k,x:spots[k].x,y:spots[k].y,dir:spots[k].dir,q:1,from:null,still:0,gone:0}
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
  seed=null;q.out=.001;q.q=0;emit('pop',q.x,q.y,{i:q.i})
  Object.assign(a,{mode:'air',air:0,cut:true,pressed:9,vy:burst?-455:-250});a.vx*=1.12
  a.spin=burst&&abs(a.vx)>150?.0001:0
  place.fx('cloth',.35)
 }
 function touch(p){
  if(p.grown&&p.grown.touched==null)p.grown.touched=0
  if(p.grown?.i===6&&!bloom)bloom=.001
 }
 function breathe(){
  if(!(bloom>.9&&a.on?.grown?.i===6))return false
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
    if(b.g&&!b.g.on){b.g.on=.001;b.g.touched=null;emit('grow',b.x,b.y,{g:b.g});note(3+b.g.i,.5)}
    else emit('hoof',b.x,b.y)
   }
   return
  }
  h.dir=spots[h.k].dir
  // He has dropped out of the branches. It comes back down for him.
  if(h.k>=FIRST&&h.k<END&&a.mode==='ground'&&!a.on.grown&&!grown[0].on){
   h.from={x:h.x,y:h.y};h.k=FIRST-1;h.q=0;h.time=.9;h.arc=60;h.dir=1
   for(const g of grown)if(g.on&&!g.gone)g.gone=.001
   return
  }
  if(h.k===END){if(a.arrived)h.gone=min(1,h.gone+dt*(a.arrived>3.4?.45:0));return}
  const d=hypot(h.x-a.x,(h.y-a.y)*.8),finale=h.k>=FIRST-1
  if(h.k===END-1&&!bloom)return
  if(h.still>.22&&(d<(finale?285:235)||a.y<h.y-60&&d<520)&&a.mode!=='tug'){
   h.k++
   const b=spots[h.k],span=hypot(b.x-h.x,b.y-h.y)
   h.from={x:h.x,y:h.y};h.q=0;h.time=clamp(span/760,.36,1.05);h.arc=46+span*.13;h.dir=sign(b.x-h.x)||1
   emit('leap',h.x,h.y);note(finale?2+h.k-FIRST:h.k%5,.22)
  }
 }
 function tick(dt){
  if(bloom)bloom+=dt
  for(const c of caps)c.hit+=dt
  for(const q of seeds){
   if(q.out){q.out+=dt;if(q.out>1.5){[q.x,q.y]=q.home;q.out=0;q.q=-.5}}
   else if(q!==seed){q.q=min(0,q.q+dt);q.x=q.home[0]+sin(a.clock*.7+q.i*2)*9;q.y=q.home[1]+sin(a.clock*1.1+q.i)*7}
  }
  for(const g of grown){
   if(g.on)g.on=min(1,g.on+dt*2.6)
   if(g.touched!=null){g.touched+=dt;if(g.touched>3&&!g.gone&&g.i!==6){g.gone=.001;emit('wither',(g.l+g.r)/2,g.y)}}
   if(g.gone){g.gone+=dt*2;if(g.gone>=1){g.on=0;g.gone=0;g.touched=null;if(a.on===g.surface)place.drop()}}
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
 function meet(ox,oy){
  for(const c of caps)if(abs(a.x-c.x)<c.r+7&&oy<=c.y+2&&a.y>=c.y){
   Object.assign(a,{y:c.y,vy:-900,cut:true,air:0,spin:.0001,landed:9,vx:clamp(a.vx,-RUN,RUN)});c.hit=0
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
  if(a.home===3)hint('trunk','Jump at the bark and kick off it.')
  if(a.home===LAST&&hart.k>FIRST)hint('hart','Where it lands, the wood grows. Not for long.',4200)
  if(bloom>.4)hint('bloom','Lean into the light.',3600)
  if(a.arrived>5)hint('on','Past the old trunk there is water falling, somewhere below the moon.',7000)
  if(a.arrived>5&&a.mode==='ground'&&dir>0&&a.x>=1726){place.go('weepingstair',170,3010,'right');return true}
 }
 function look(){return Object.assign(a,{seed,ride,bloom,hart,aim:target()})}
 return {W,H,BOUGH,boughs,ground,trunks,seeds,caps,grown,camps:place.camps,paths,spots,GLOW,HAND,surface,look,press:place.press,release:place.release,target,enter:place.enter}
})()
