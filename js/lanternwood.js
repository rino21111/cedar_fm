/* Lantern Wood. The floor of the valley behind the observatory, at dusk,
   and the first place on the long way up. One button again: jump, kick off
   a trunk, and hold it in the air to take hold of a lantern seed, which
   carries him up until it goes out. Boughs are curves he can come up
   through. The white hart knows the way, and the wood grows under its feet.
   LanternwoodScene draws all of it and never changes anything here. */
window.Lanternwood=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,floor,sign,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const W=1920,H=3250,VIEW=540
 const HALF=11,TALL=54,HAND=60
 const STEP=1/120,G=1650,RUN=285,JUMP=590,RISE=178,GLOW=1.5,CATCH=74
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
 const seeds=[[1190,2706],[372,2350],[262,2148],[600,1590],[1236,1340]].map(([x,y],i)=>({x,y,home:[x,y],i,q:0,out:0,vx:0,vy:0}))
 const caps=[[1330,2990,34],[856,1545,38]].map(([x,y,r],i)=>({x,y,r,i,hit:9}))
 // What grows where the hart lands. Left, right, height, and the way it came
 const grown=[
  [1070,1236,1062,1060],[776,944,994,1040],[556,724,928,880],[316,484,860,150],
  [474,640,782,150],[694,872,706,880],[1020,1212,632,1040]
 ].map(([l,r,y,root],i)=>({l,r,y,root,i,on:0,touched:null,gone:0,path:null}))
 for(const g of grown){const m=(g.l+g.r)/2;g.path=[[g.l,g.y+7],[mix(g.l,m,.5),g.y+1],[m,g.y-2],[mix(m,g.r,.5),g.y+1],[g.r,g.y+7]]}
 const camps=[[170,3017,1],[1600,2824,-1],[1112,2512,-1],[300,2050,1],[1190,1480,1],[1600,1150,-1],[1600,304,-1]].map(([x,y,face])=>({x,y,face}))
 const SUMMIT=6,LAST=5
 // Where the hart waits, and how close he may come before it goes on
 const waits=[[560,0,2900,-1],[1180,0,2900,-1],[1440,0,2700,-1],[1250,0,2420,1],[560,0,2380,1],[470,0,1960,-1],[392,1690,0,-1],[1300,0,1400,-1],[1440,0,1040,1]]
 const paths=[],solidTop={l:330,r:450,path:[[330,1692],[390,1688],[450,1692]],snag:true}
 for(const p of ground)paths.push({path:p,ground:true})
 for(const b of boughs)paths.push({path:curve(b.kind,b.x,b.y,b.dir),bough:b})
 paths.push(solidTop)
 for(const p of paths){p.l=p.path[0][0];p.r=p.path[p.path.length-1][0]}
 function at(p,x){
  const c=p.path
  if(x<=c[0][0])return c[0][1]
  for(let i=1;i<c.length;i++)if(x<=c[i][0])return mix(c[i-1][1],c[i][1],(x-c[i-1][0])/(c[i][0]-c[i-1][0]))
  return c[c.length-1][1]
 }
 const surface=(x,y0,y1)=>{for(const p of paths)if(x>=p.l&&x<=p.r){const y=at(p,x);if(y>=y0&&y<=y1)return y}return null}
 for(const c of camps)c.y=surface(c.x,c.y-80,c.y+80)
 const spots=waits.map(([x,y,from,dir])=>({x,y:y||surface(x,from,from+200),dir})).concat(
  grown.map((g,i)=>({x:(g.l+g.r)/2,y:g.y-2,dir:i<3?-1:1,g})),[{x:1572,y:surface(1572,250,400),dir:1}])
 const FIRST=waits.length,END=spots.length-1

 let mode,home=0,vx=0,vy=0,face=1,clock=0,air=0,ground_=9,pressed=9,holding=false,cut=false,lock=0
 let on=null,seed=null,ride=0,wall=0,wallTime=0,wallOf=null,mantle=null,tug=null,stride=0,steps=0,landed=9,impact=0,spin=0
 let hart,bloom=0,arrived=0,falls=0,best=0,carry=0,shake=0,want=0
 let events=[],pad=null,touchDir=0,told={},cam={y:0},keys=null
 const emit=(type,x,y,more)=>events.push({type,x,y,...more})
 function reset(){
  for(const s of seeds){[s.x,s.y]=s.home;s.q=s.out=s.vx=s.vy=0}
  for(const g of grown){g.on=0;g.touched=null;g.gone=0}
  bloom=0
  const k=[0,1,3,4,7,8,END][home]
  if(!hart||hart.k<k||home>=LAST)hart={k,x:spots[k].x,y:spots[k].y,dir:spots[k].dir,q:1,from:null,still:0,gone:0}
 }
 function settle(s){
  const c=camps[home]
  mode='ground';on=paths.find(p=>c.x>=p.l&&c.x<=p.r&&abs(at(p,c.x)-c.y)<2)
  vx=vy=0;seed=mantle=tug=null;wall=0;face=c.face;spin=0;landed=9
  s.p.x=c.x;s.p.y=c.y;place(s)
 }
 function enter(s,api,from){
  if(s.room!=='lanternwood'){pad?.remove();pad=null;return}
  pad?.remove()
  const saved=s.discover.lanternwood
  home=camps[saved?.home]?saved.home:0
  if(from)home=0
  events=[];told={};clock=0;falls=0;holding=false;pressed=9;touchDir=0;arrived=home===SUMMIT?20:0;hart=null
  reset();settle(s)
  best=height(s);cam.y=goalY(s)
  pad=Windward.pad({press,release,turn:d=>{touchDir=d}},'Jump, or hold in the air to catch a seed')
  window.LanternwoodScene?.begin?.()
 }
 const height=s=>clamp((3017-s.p.y)/(3017-300))
 function place(s){
  s.p.dir=face<0?'left':'right';s.p.seat=null
  Object.assign(s.dog,{room:'lanternwood',x:s.p.x-face*8,y:s.p.y-4,bed:false,couch:false,dir:s.p.dir})
 }
 const goalY=s=>clamp(s.p.y-(bloom||arrived?345:325)+clamp(vy*.16,-46,120),0,H-VIEW)
 function press(){pressed=0;holding=true}
 function release(){holding=false}
 const jumpKey=(k,s)=>k===' '||k==='arrowup'||k===s.keys.up||k==='enter'||k===s.keys.use
 function key(k,e,s){
  keys=s.keys
  if(jumpKey(k,s)){if(!e.repeat)press();return true}
  return k===s.keys.call
 }
 window.addEventListener?.('keyup',e=>{if(keys&&jumpKey(e.key.toLowerCase(),{keys}))holding=false})
 window.addEventListener?.('blur',()=>{holding=false;touchDir=0})
 // The seed he would catch if he held on now
 function target(s){
  if(mode!=='air'&&mode!=='wall')return null
  let pick=null,near=CATCH
  for(const q of seeds){
   if(q.out||q===seed)continue
   const d=hypot(q.x-s.p.x,(q.y-(s.p.y-HAND))*.8)
   if(d<near){near=d;pick=q}
  }
  return pick
 }
 function letGo(api,burst){
  const q=seed
  seed=null;mode='air';air=0;cut=true;pressed=9
  q.out=.001;q.q=0;emit('pop',q.x,q.y,{i:q.i})
  vy=burst?-455:-250;vx*=1.12
  spin=burst&&abs(vx)>150?.0001:0
  api.fx('cloth',.35)
 }
 function leave(power,api){mode='air';on=null;vy=-power;air=0;ground_=9;pressed=9;cut=false;landed=9;spin=0;api.fx('cloth',.3)}
 function land(p,s,api){
  impact=clamp((vy-120)/620);mode='ground';on=p;vy=0;landed=0;wall=0;spin=0
  s.p.y=at(p,s.p.x)
  emit('land',s.p.x,s.p.y,{force:impact});api.fx('step',.3+impact*.35)
  if(p.grown&&p.grown.touched==null)p.grown.touched=0
  if(p.grown?.i===6&&!bloom)bloom=.001
  for(let i=home+1;i<camps.length;i++){
   const c=camps[i]
   if(p===campPath[i]&&(i!==SUMMIT||s.p.x>1380)){
    home=i;s.discover.lanternwood={...s.discover.lanternwood,home:i}
    api.save();api.fx('peg',.3);emit('camp',c.x,c.y,{i})
    if(i===SUMMIT)top(s,api)
    break
   }
  }
 }
 const campPath=camps.map(c=>paths.find(p=>c.x>=p.l&&c.x<=p.r&&abs(at(p,c.x)-c.y)<1))
 function top(s,api){
  arrived=.001
  if(!s.discover.lanternwood.topped){
   s.discover.lanternwood={...s.discover.lanternwood,topped:true}
   Journal.remember?.(s,'lanternwood','The white hart went up through the trees and the trees made room. From the top we could see where we were going.')
  }
  api.save()
 }
 function fall(s,api){
  falls++;tug={x:s.p.x,y:s.p.y,q:0};mode='tug';seed=null;vx=vy=0;spin=0;on=null
  emit('fall',s.p.x,s.p.y);api.fx('cloth',.5)
 }
 function follow(dt,s,api){
  // The hart lets him come close, then it is somewhere higher.
  const h=hart
  h.still+=dt
  if(h.from){
   h.q+=dt/h.time
   const u=clamp(h.q),a=h.from,b=spots[h.k]
   h.x=mix(a.x,b.x,u);h.y=mix(a.y,b.y,u)-sin(u*PI)*h.arc
   if(h.q>=1){
    h.from=null;h.still=0;h.x=b.x;h.y=b.y
    if(b.g&&!b.g.on){b.g.on=.001;b.g.touched=null;emit('grow',b.x,b.y,{g:b.g});chime(3+b.g.i,.5)}
    else emit('hoof',b.x,b.y)
   }
   return
  }
  h.dir=spots[h.k].dir
  // He has dropped out of the branches. It comes back down for him.
  if(h.k>=FIRST&&h.k<END&&mode==='ground'&&!on.grown&&!grown[0].on){
   h.from={x:h.x,y:h.y};h.k=FIRST-1;h.q=0;h.time=.9;h.arc=60;h.dir=1
   for(const g of grown)if(g.on&&!g.gone)g.gone=.001
   return
  }
  if(h.k===END){if(arrived)h.gone=min(1,h.gone+dt*(arrived>3.4?.45:0));return}
  const d=hypot(h.x-s.p.x,(h.y-s.p.y)*.8),finale=h.k>=FIRST-1
  if(h.k===END-1&&!bloom)return
  if(h.still>.22&&(d<(finale?285:235)||s.p.y<h.y-60&&d<520)&&mode!=='tug'){
   h.k++
   const b=spots[h.k],span=hypot(b.x-h.x,b.y-h.y)
   h.from={x:h.x,y:h.y};h.q=0;h.time=clamp(span/760,.36,1.05);h.arc=46+span*.13;h.dir=sign(b.x-h.x)||1
   emit('leap',h.x,h.y);chime(finale?2+h.k-FIRST:h.k%5,.22)
  }
 }
 function step(dt,dir,down,s,api){
  const p=s.p
  clock+=dt;air+=dt;ground_+=dt;pressed+=dt;landed+=dt;lock=max(0,lock-dt);wallTime+=dt;shake=max(0,shake-dt*1.6)
  if(arrived)arrived+=dt
  if(bloom)bloom+=dt
  for(const c of caps)c.hit+=dt
  for(const q of seeds){
   if(q.out){q.out+=dt;if(q.out>1.5){[q.x,q.y]=q.home;q.out=0;q.q=-.5}}
   else if(q!==seed){q.q=min(0,q.q+dt);q.x=q.home[0]+sin(clock*.7+q.i*2)*9;q.y=q.home[1]+sin(clock*1.1+q.i)*7}
  }
  for(const g of grown){
   if(g.on)g.on=min(1,g.on+dt*2.6)
   if(g.touched!=null){g.touched+=dt;if(g.touched>3&&!g.gone&&g.i!==6){g.gone=.001;emit('wither',(g.l+g.r)/2,g.y)}}
   if(g.gone){g.gone+=dt*2;if(g.gone>=1){g.on=0;g.gone=0;g.touched=null;if(on===g.surface){mode='air';on=null;vy=0;air=.2;cut=true}}}
  }
  follow(dt,s,api)
  if(mode==='tug'){
   tug.q+=dt/.85
   const c=camps[home],u=ease(tug.q)
   p.x=mix(tug.x,c.x,u);p.y=mix(tug.y,c.y,u)-sin(u*PI)*70
   if(tug.q>=1){reset();settle(s);landed=0;impact=.3;emit('land',p.x,p.y,{force:.3})}
   return
  }
  if(mode==='mantle'){
   const m=mantle;m.q+=dt/m.time
   const u=clamp(m.q)
   p.y=mix(m.y,m.a.t,ease(u*1.3));p.x=mix(m.x,m.x+m.side*27,ease((u-.38)/.62))
   if(u>=1){mantle=null;vy=140;vx=dir*RUN*.75;land(solidTop,s,api);impact=.1}
   return
  }
  if(dir&&!lock&&mode!=='wall')face=dir
  if(mode==='drift'){drift(dt,dir,s,api);return}
  if(mode==='wall'){
   const a=wallOf
   if(p.y-TALL*.35>a.b||p.y<a.t+2){mode='air';wall=0;return}
   face=wall
   if(pressed<.14){
    vx=-wall*345;face=-wall;lock=.17
    emit('kick',p.x+wall*HALF,p.y-16,{side:wall});leave(585,api);wall=0;api.fx('step',.4)
    return
   }
   if(dir===-wall||down){want+=dt;if(want>.13||down){mode='air';vx=-wall*90;wall=0;want=0;lock=.12;return}}else want=0
   vy+=((wallTime<.22?6:dir===wall?46:92)-vy)*(1-exp(-dt*11))
   if(catchEdge(a,wall,api,s))return
   const was=p.y;p.y+=vy*dt
   const f=under(p.x,was,p.x,p.y)
   if(f)land(f,s,api)
   return
  }
  const run=dir*RUN,push=mode==='ground'?(dir&&sign(vx)!==dir?4200:2500):lock?500:abs(vx)>RUN&&sign(vx)===dir?0:1750
  if(dir)vx+=clamp(run-vx,-push*dt,push*dt)
  else vx-=clamp(vx,-(mode==='ground'?2700:110)*dt,(mode==='ground'?2700:110)*dt)
  if(mode==='ground'){
   if(pressed<.13){leave(JUMP,api);emit('jump',p.x,p.y);return}
   if(bloom>.9&&on?.grown?.i===6){leave(420,api);cut=true;emit('jump',p.x,p.y);return}
   stride+=abs(vx)*dt/118
   if(floor(stride*2)!==steps){steps=floor(stride*2);if(abs(vx)>70){api.fx('step',.18);emit('step',p.x,p.y)}}
   p.x+=vx*dt;side(s)
   if(p.x<on.l-5||p.x>on.r+5){mode='air';on=null;air=0;ground_=0;vy=0;cut=true;return}
   p.y=at(on,p.x)
   return
  }
  // In the air
  if(ground_<.1&&pressed<.13){leave(JUMP,api);emit('jump',p.x,p.y);return}
  if(!holding&&!cut&&vy<-220){vy*=.48;cut=true}
  // Once the canopy opens, the whole wood breathes out.
  if(bloom>.7&&p.x>1010&&p.x<1392&&p.y<700&&p.y>236)vy+=(-330-vy)*(1-exp(-dt*3.4))
  else vy=min(790,vy+G*(abs(vy)<85&&holding?.62:vy>0?1.12:1)*dt)
  if(spin)spin=min(1,spin+dt/.52)
  if(spin===1)spin=0
  if(holding&&air>.09&&vy>-430){
   const q=target(s)
   if(q){
    seed=q;q.q=0;ride=0;mode='drift';spin=0;pressed=9
    emit('catch',q.x,q.y,{i:q.i});api.fx('cloth',.3);chime(q.i,.8)
    return
   }
  }
  const ox=p.x,oy=p.y
  p.x+=vx*dt
  const w=side(s)
  p.y+=vy*dt
  if(vy>=0){
   for(const c of caps)if(abs(p.x-c.x)<c.r+7&&oy<=c.y+2&&p.y>=c.y){
    p.y=c.y;vy=-900;cut=true;air=0;spin=.0001;c.hit=0;landed=9
    vx=clamp(vx,-RUN,RUN)
    emit('bounce',c.x,c.y,{i:c.i});api.fx('cloth',.6);chime(c.i*2,.7);return
   }
   const f=under(ox,oy,p.x,p.y)
   if(f){land(f,s,api);return}
  }else{
   const a=trunks[2]
   if(p.x+HALF-1>a.l&&p.x-HALF+1<a.r&&oy-TALL>=a.b-1&&p.y-TALL<a.b){
    const out=p.x>a.r-9?a.r+HALF:p.x<a.l+9?a.l-HALF:null
    if(out!=null)p.x=out;else{p.y=a.b+TALL;vy=30}
   }
  }
  if(w){
   const q=w.l>p.x?1:-1
   if(catchEdge(w,q,api,s))return
   if(vy>-300&&p.y-TALL*.35<w.b&&p.y-14>w.t&&dir!==-q&&!arrived){
    mode='wall';wall=q;wallOf=w;wallTime=0;want=0;vy=min(vy,60)*.3;vx=0;cut=true;spin=0
    emit('wall',p.x+q*HALF,p.y-34,{side:q});api.fx('step',.3)
   }
  }
  if(p.y>min(H-60,camps[home].y+470))fall(s,api)
 }
 function under(ox,oy,x,y){
  let pick=null,top=1e9
  const see=p=>{
   if(x+6<p.l||x-6>p.r)return
   const v=at(p,x),was=at(p,ox)
   if(oy<=was+2&&y>=v&&v<top){top=v;pick=p}
  }
  for(const p of paths)see(p)
  for(const g of grown)if(g.on>.35&&!g.gone)see(g.surface)
  return pick
 }
 for(const g of grown)g.surface={path:g.path,l:g.l,r:g.r,grown:g}
 function catchEdge(a,q,api,s){
  if(a!==trunks[2])return false
  const p=s.p,over=p.y-a.t
  if(over>58||over<4||vy<-430)return false
  mantle={a,side:q,q:0,x:p.x,y:p.y,time:.16+.17*over/58};mode='mantle';face=q;vx=vy=0;wall=0;spin=0
  emit('grab',q>0?a.l:a.r,a.t,{side:q});api.fx('cloth',.4)
  return true
 }
 function side(s){
  const p=s.p
  p.x=clamp(p.x,14,W-14)
  if(mode==='ground'&&on?.ground)return null
  const a=trunks.find(a=>p.x+HALF>a.l&&p.x-HALF<a.r&&p.y-3>a.t&&p.y-TALL+3<a.b)
  if(!a)return null
  const l=p.x+HALF-a.l,r=a.r-p.x+HALF
  if(min(l,r)>34)return null
  if(l<r){p.x=a.l-HALF;vx=min(vx,0)}else{p.x=a.r+HALF;vx=max(vx,0)}
  return a
 }
 function drift(dt,dir,s,api){
  const p=s.p,q=seed
  ride+=dt
  if(!holding){letGo(api,true);return}
  if(ride>GLOW){letGo(api,false);return}
  vx+=(dir*215-vx)*(1-exp(-dt*3.6));vy+=(-RISE-vy)*(1-exp(-dt*6.5))
  p.x+=vx*dt;p.y+=vy*dt
  side(s)
  // His hands come up to it, and then it is the seed that leads.
  const k=1-exp(-dt*16)
  q.x+=(p.x+face*1.5-q.x)*k;q.y+=(p.y-HAND-7-q.y)*k
 }
 function hint(s,api,id,text,ms=5200){
  if(told[id]||s.discover.lanternwood?.told?.[id])return
  told[id]=true
  s.discover.lanternwood={...s.discover.lanternwood,told:{...s.discover.lanternwood?.told,[id]:true}}
  api.toast(text,ms)
 }
 function traverse(s,v,api,dt,held){
  if(!dt)return true
  const axis=d=>held.has('arrow'+d)||held.has(s.keys[d])
  const dir=clamp(+axis('right')-+axis('left')+touchDir,-1,1),down=axis('down')
  carry=min(carry+dt,.07)
  while(carry>=STEP){carry-=STEP;step(STEP,dir,down,s,api)}
  place(s)
  best=max(best,height(s))
  cam.y+=(goalY(s)-cam.y)*(s.calm?1:1-exp(-dt*(vy>450?9:5)))
  const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,b=touch?'▲':'Space'
  if(clock>.8&&home===0)hint(s,api,'start',`${b} to jump.`)
  if(home===1&&s.p.x<1560)hint(s,api,'seed',`Jump, and keep holding ${b} to catch a lantern seed. Lean where you want it to go.`,7000)
  if(mode==='drift'&&ride>.7)hint(s,api,'hop','Let go early for a hop.')
  if(home===3)hint(s,api,'trunk','Jump at the bark and kick off it.')
  if(home===LAST&&hart.k>FIRST)hint(s,api,'hart','Where it lands, the wood grows. Not for long.',4200)
  if(bloom>.4)hint(s,api,'bloom','Lean into the light.',3600)
  if(arrived>5)hint(s,api,'on','The way goes on, much higher. Walk to the old trunk to jump ahead to the Blue Ice.',9000)
  if(arrived>5&&mode==='ground'&&dir>0&&s.p.x>=1726){api.go('windward',150,2380,'right');return true}
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:s.p.dir,calm:s.calm}
  v.pet={t:v.t,pose:'stand',dir:s.dog.dir}
  sing(s)
  window.LanternwoodScene?.advance?.(dt,s,state(s),events)
  events=[]
  return true
 }
 // Every catch, landing and leap is a note of the same slow chord.
 const NOTES=[293.66,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66,1318.5]
 let bus,quiet=true
 function sing(s){
  const a=window.Sound?.ctx
  quiet=s.muted||!s.volume||!a||!Sound.fieldBus||document.hidden
  if(quiet||bus)return
  bus=a.createGain();bus.gain.value=.5
  const echo=a.createDelay(1),back=a.createGain(),soft=a.createBiquadFilter()
  echo.delayTime.value=.37;back.gain.value=.42;soft.type='lowpass';soft.frequency.value=2100
  bus.connect(Sound.fieldBus);bus.connect(echo);echo.connect(soft);soft.connect(back);back.connect(echo);soft.connect(Sound.fieldBus)
 }
 function chime(i,power){
  if(quiet||!bus)return
  const a=Sound.ctx,t=a.currentTime,f=NOTES[clamp(floor(i),0,NOTES.length-1)]
  for(const [m,g,d] of [[1,.16,1.9],[2.01,.05,1.1],[3.98,.018,.45]]){
   const o=a.createOscillator(),e=a.createGain()
   o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*power,t+.012);e.gain.exponentialRampToValueAtTime(.0001,t+d)
   o.connect(e);e.connect(bus);o.start(t);o.stop(t+d+.05)
  }
 }
 function state(s){
  return {mode,vx,vy,face,clock,air,landed,impact,stride,spin,wall,wallTime,mantle,tug,seed,ride,home,bloom,arrived,best,falls,shake,hart,wind:.5,rim:'#ffdca0',
   x:s.p.x,y:s.p.y,camp:camps[home],aim:target(s),on}
 }
 const room={title:'Lantern Wood',art:'icefall',outside:true,width:W,height:H,
  needs:[],arrival:[170,3017,'right'],bounds:[14,200,W-14,H],
  trail:{point:(x,y)=>({x:clamp(x,14,W-14),y:clamp(y??3017,200,H)}),contains:()=>true,route:(a,b)=>[b],cross:()=>[3017,10],pace:()=>1},
  describe:()=>mode==='drift'?'Let go of jump for a hop.':home===SUMMIT?'The peak, still a long way up.':'Up, after the white hart.',
  key,traverse,viewY:()=>SceneRaster.snap(cam.y),viewpoint:()=>false,touch:()=>true,
  landscape:(g,art,s,v,t)=>window.LanternwoodScene?.landscape(g,s,v,state(s),cam.y),
  actors:(g,s,v,t)=>{window.LanternwoodScene?.actors(g,s,v,state(s),cam.y);return true}}
 Discover.add({rooms:{lanternwood:room},enter})
 return {W,H,BOUGH,boughs,ground,trunks,seeds,caps,grown,camps,paths,spots,GLOW,HAND,surface,look:s=>state(s),press,release,target,enter}
})()
