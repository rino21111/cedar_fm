/* The Alpine Start. The saddle sits below Bellweather Peak and
   the ice is only safe before the sun is on it. He leaves in the dark.
   One button does everything: jump, kick off a wall, and in the air throw
   the line at blue ice. Hold to swing, let go to fly. The ice remembers his
   weight. Units are the 1920-wide room and feet are at s.p, as elsewhere.
   WindwardScene draws all of it and never changes anything here. */
window.Windward=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,floor,sign,atan2,exp,sqrt}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const W=1920,H=4020,FOOT=3880
 const HALF=11,TALL=54,HAND=60
 const STEP=1/120,PACE=1.12,G=1650,RUN=285,JUMP=590,REACH=285
 // A low tooth catches early drops on the first swing. The small shelf
 // in the grotto gives a second chance between the four brittle anchors.
 const rock=[
  [-60,3880,430,4100],[540,3810,690,4100],[934,3900,1016,4100],[1090,3790,1660,4100],
  [-60,3400,90,3880],[1620,3260,1990,4100],[800,3390,1180,3560],[1180,3390,1500,3660],
  [-60,3200,330,3400],[-60,2750,190,3100],
  [330,2830,640,2980],[596,2752,640,2830],[788,2810,1054,2994],[945,2742,1054,2810],[1230,2760,1430,2990],[1386,2682,1430,2760],
  [1290,2180,1440,2560],[1600,2060,1990,2900],[800,2200,965,2290],[1490,1700,1650,1860],[875,1788,970,1870],
  [-60,1700,330,1900],[-60,1250,190,1600],[1700,1330,1990,1760],
  [-60,640,250,1250],[1560,560,1990,1180],[1300,800,1430,1040]
 ].map(([l,t,r,b])=>({l,t,r,b}))
 // Shelves that come down once he has crossed them. [from, to] in the order
 // they go, with the delay after the first boot.
 const shelves=[
  [330,1330,480,1480,9],[480,1330,610,1480,.95],[610,1330,750,1480,.9],[750,1330,900,1480,1],
  [1230,1180,1400,1330,2.6],[1400,1180,1990,1330,3.4],
  [1020,760,1130,910,1.05],[895,760,1020,910,.85],[660,802,750,950,.85],[560,802,660,950,1.1]
 ].map(([l,t,r,b,delay],i)=>({l,t,r,b,delay,i,shelf:true}))
 // Blue ice, and how many seconds it holds. The pale ones are thin.
 // 11 and 12 span the windbreaks. On the final crossing a fragile
 // accretion on the tram wire lets him swing clear of BOTH shelves.
 const anchors=[[890,3586],[690,3006],[428,3006],[1095,1822],[1300,1606],[1290,1470,1.25],[1040,1480,1.25],[790,1500,1.25],[440,1490,1.25],[1062,926],[404,478,9],[783,2480],[1163,2470]].map(([x,y,hold=2.1],i)=>({x,y,i,hold,load:0,gone:0,glow:0}))
 const eye=anchors[10],frost={x:1048,y:442,i:anchors.length,hold:1.25,load:0,gone:0,glow:0}
 anchors.push(frost)
 // Icicles. They hear him coming.
 const spikes=[[210,2776,54],[1582,2430,74],[1458,2330,74],[1582,2240,74]].map(([x,y,len],i)=>({x,y,len,i,mode:'hang',q:0,drop:0,v:0}))
 // Where the wind gets at him. It only ever blows from the right.
 const gaps=[
  {l:330,r:1440,t:2560,b:3040,rough:true,posts:[{x:606,y:2752},{x:978,y:2742}]},
  {l:700,r:1440,t:2050,b:2320,posts:[{x:1320,y:2180},{x:935,y:2200}]}
 ]
 const LULL=2.4,BLOW=1.9,WIND=230
 // Where the rope is tied. x, y, facing
 const camps=[[150,FOOT,1],[1210,3790,1],[1390,3390,-1],[120,3200,1],[420,2830,1],[1290,2760,1],[1370,2180,-1],[1580,1700,-1],[120,1700,1],[395,1330,1],[1660,1180,-1],[150,640,-1]].map(([x,y,face])=>({x,y,face}))
 const SUMMIT=11,WAKE=9
 // `home` is the last ledge he reached. `rest` is the last lantern he lit, and a fall goes back there.
 const LIT=[0,5,WAKE,SUMMIT],lamps=LIT.map(i=>camps[i])
 let mode,home=0,rest=0,vx=0,vy=0,face=1,clock=0,air=0,ground=9,pressed=9,holding=false,want=0,cut=false,lock=0
 let line=null,wall=0,wallTime=0,mantle=null,tug=null,stride=0,landed=9,impact=0,spin=0,last=null,since=0
 let fallen={},touched={},plume=9999,awake=false,quiet=0,shake=0,freeze=0,arrived=0,falls=0,best=0
 let events=[],pad=null,touchDir=0,told={},cam={y:0},motion,carry=0,input,kicked=false
 const feel={}
 const emit=(type,x,y,more)=>events.push({type,x,y,...more})
 const solid=()=>rock.concat(shelves.filter(a=>fallen[a.i]==null))
 let solids=solid()
 const near=(s,i)=>s.discover.windward={...s.discover.windward,home:i}
 function reset(s){
  fallen={};touched={};solids=solid();awake=false;plume=9999;quiet=0
  for(const a of anchors)a.load=a.gone=0
  for(const k of spikes)Object.assign(k,{mode:'hang',q:0,drop:0,v:0})
 }
 function settle(s){
  const c=camps[home=rest]
  motion.reset(feel);lock=air=impact=wallTime=want=stride=freeze=shake=0;kicked=cut=false;last=null;ground=9
  mode='ground';vx=vy=0;line=mantle=tug=null;wall=0;face=c.face;spin=0
  s.p.x=c.x;s.p.y=c.y;landed=9
  place(s)
 }
 function enter(s,api,from){
  pad?.remove();pad=null;input?.reset()
  if(s.room!=='windward'){
   if(from==='windward')window.WindwardScene?.drop?.()
   return
  }
  motion=window.Climb.motion;carry=0
  input??=motion.input(press,()=>{holding=false},()=>{pad?.cancelTouches();touchDir=0;pressed=9})
  home=window.Climb.lantern(s,from,camps,i=>LIT.includes(i))
  rest=home
  events=[];told={};clock=0;falls=0;holding=false;pressed=9;touchDir=0;arrived=home===SUMMIT?20:0
  reset(s);settle(s)
  best=arrived?1:height(s)
  cam=window.Climb.camera(W,H);cam.start(s.p,awake?300:325)
  pad=controls({...input,turn:d=>{touchDir=d}},'Jump, or hold in the air to swing')
  window.WindwardScene?.begin?.()
 }
 const height=s=>clamp((FOOT-s.p.y)/(FOOT-640))
 function place(s){
  s.p.dir=face<0?'left':'right';s.p.seat=null
  // He rides in the pack, with his chin on the lid.
  Object.assign(s.dog,{room:'windward',x:s.p.x-face*8,y:s.p.y-4,bed:false,couch:false,dir:s.p.dir})
 }
 // Thumbs on a phone. Every place on the climb uses the same three buttons.
 function controls(to,label){
  if(!document.body?.append||!document.querySelector)return null
  const root=document.createElement('div');root.id='windwardPad'
  const make=(name,text,label)=>{
   const b=document.createElement('button')
   b.type='button';b.className=name;b.textContent=text;b.setAttribute('aria-label',label);b.tabIndex=-1
   root.append(b);return b
  }
  const walk=document.createElement('div');walk.className='walk';root.append(walk)
  const left=make('left','◀\uFE0E','Left'),right=make('right','▶\uFE0E','Right');walk.append(left,right)
  const up=make('up','▲',label)
  const aim=e=>{
   const b=walk.getBoundingClientRect()
   const d=e.clientX<b.left+b.width/2?-1:1
   to.turn(d);left.classList.toggle('on',d<0);right.classList.toggle('on',d>0)
  }
  const rest=()=>{to.turn(0);left.classList.remove('on');right.classList.remove('on')}
  // A native touch keeps its original target as the thumb slides. Use the
  // live contact list to recover even if WebKit swallowed a previous end.
  const native='ontouchstart' in window
  function bind(node,start,end,move){
   let owner=null
   // During a fast reversal both directions can briefly be down. Use
   // the newest thumb, and hand steering back if that one lifts first.
   // Only accept starts since the last reset, never an old live contact.
   const fingers=new Map()
   const cancel=()=>{owner=null;fingers.clear();end()}
   function touch(e){
    if(owner!=null)return
    const prior=fingers.size
    const live=Array.from(e.touches)
    for(const id of fingers.keys()){
     const t=live.find(t=>t.identifier===id&&node.contains(t.target))
     if(t)fingers.set(id,t)
     else fingers.delete(id)
    }
    if(e.type==='touchstart')for(const t of Array.from(e.changedTouches)){
     if(!node.contains(t.target))continue
     // A repeated ID means we missed its release. A second distinct
     // finger on Jump extends the existing hold without a new launch.
     fingers.delete(t.identifier)
     if(!move&&!fingers.size)start(t)
     fingers.set(t.identifier,t)
    }
    if(!fingers.size){if(prior)end()}
    else move?.(Array.from(fingers.values()).at(-1))
   }
   // Mouse, pen and browsers without Touch Events.
   node.onpointerdown=e=>{
    if(native&&e.pointerType==='touch')return
    e.preventDefault()
    if(owner!=null||fingers.size)return
    try{node.setPointerCapture(e.pointerId)}catch{return}
    owner=e.pointerId;start(e)
   }
   if(move)node.onpointermove=e=>{if(owner===e.pointerId)move(e)}
   node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{if(owner===e.pointerId)cancel()}
   return {cancel,touch}
  }
  const direction=bind(walk,aim,rest,aim)
  const jump=bind(up,()=>{up.classList.add('on');to.press()},()=>{up.classList.remove('on');to.release()})
  if(native){
   const handle=e=>{
    if(e.cancelable)e.preventDefault()
    direction.touch(e);jump.touch(e)
   }
   for(const type of ['touchstart','touchmove','touchend','touchcancel'])root.addEventListener(type,handle,{passive:false})
  }
  root.cancelTouches=()=>{direction.cancel();jump.cancel()}
  root.oncontextmenu=e=>e.preventDefault()
  document.querySelector('#game').append(root)
  return root
 }
 function press(){pressed=0;holding=true}
 function key(k,e,s){return input.key(k,e,s)}
 // The same foothold that caught the boots must continue to support them.
 const onIce=(x,a)=>x+HALF-1>a.l&&x-HALF+1<a.r
 const hit=(x,y)=>solids.find(a=>x+HALF>a.l&&x-HALF<a.r&&y>a.t&&y-TALL<a.b)
 function clear(x0,y0,x1,y1){
  for(let i=1;i<24;i++){
   const x=mix(x0,x1,i/24),y=mix(y0,y1,i/24)
   if(i<22&&solids.some(a=>x>a.l&&x<a.r&&y>a.t&&y<a.b))return false
  }
  return true
 }
 // The ice he would throw at from here, if he threw now.
 function target(s,dir=0){
  if(mode!=='air'&&mode!=='wall')return null
  const x=s.p.x,y=s.p.y-HAND
  let pick=null,score=1e9
  for(const a of anchors){
   if(a.gone||a===last&&since<.55)continue
   const dx=a.x-x,dy=y-a.y,d=hypot(dx,dy)
   if(d>REACH||dy<24||!clear(x,y,a.x,a.y))continue
   const ahead=dx*(dir||face),q=d-(ahead>0?90:0)
   if(q<score){score=q;pick=a}
  }
  return pick
 }
 function throwLine(a,s,api){
  const x=s.p.x,y=s.p.y-HAND,d=hypot(x-a.x,y-a.y)
  // The fixed eye lets him haul in a little more rope. At maximum
  // reach a full-length swing would hit the wall below the rim.
  line={a,length:d,goal:clamp(d*.8,120,a===eye?184:REACH),q:0,throw:0}
  mode='swing';spin=0;wall=0
  // Keep the way he was already moving. A standing throw still gets a tug.
  const tx=(y-a.y)/d,ty=-(x-a.x)/d
  let along=vx*tx+vy*ty
  if(abs(along)<210)along=210*(sign(a.x-x)||face)
  vx=tx*along*1.06;vy=ty*along*1.06
  emit('hook',a.x,a.y,{i:a.i});shake=max(shake,.12)
  api.fx('ratchet',.4);api.fx('cloth',.35)
 }
 function letGo(api,burst=true){
  last=line.a;since=0;line=null;mode='air';air=.2;cut=true;pressed=9;want=0
  if(burst){
   vx*=1.1;vy=vy*1.08-165
   const v=hypot(vx,vy);if(v>720){vx*=720/v;vy*=720/v}
   spin=vy<-150&&abs(vx)>210?.0001:0
   api.fx('cloth',.45)
  }
 }
 function shatter(a,s,api){
  a.gone=2.6;a.load=0
  emit('shatter',a.x,a.y,{i:a.i});shake=max(shake,.35)
  api.fx('iceBite',.4);api.fx('step',.7)
  if(line?.a===a)letGo(api,false)
 }
 // Nothing, then a second of snow going by, then all of it
 function gust(t=clock){
  const u=t%(LULL+BLOW)-LULL
  return u<0?0:min(ease(u/.4),ease((BLOW-u)/.35))
 }
 function blowing(p){
  const z=gaps.find(z=>p.x>z.l&&p.x<z.r&&p.y>z.t&&p.y<z.b);if(!z)return null
  // A stone on the windward side of him is as good as a door
  const lee=solids.some(a=>a.l>=p.x&&a.l-p.x<(mode==='ground'?120:34)&&a.t<p.y-32&&a.b>p.y-32)
  return lee?null:z
 }
 function icicles(dt,s,api){
  const p=s.p
  for(const k of spikes){
   k.q+=dt
   if(k.mode==='hang'){if(mode!=='tug'&&abs(p.x-k.x)<76&&p.y>k.y+30&&p.y<k.y+215){k.mode='shake';k.q=0;emit('rattle',k.x,k.y);api.fx('iceBite',.25)}}
   else if(k.mode==='shake'){if(k.q>.5){k.mode='fall';k.q=0;api.fx('cloth',.3)}}
   else if(k.mode==='fall'){
    k.v=min(820,k.v+1500*dt);k.drop+=k.v*dt
    const tip=k.y+k.drop+k.len
    if(mode!=='tug'&&mode!=='mantle'&&abs(p.x-k.x)<HALF+9&&tip>p.y-TALL&&tip-k.len<p.y-8){emit('shatter',k.x,p.y-TALL);k.mode='gone';k.q=0;fall(s,api);api.fx('iceBite',.6);continue}
    const floor=solids.find(a=>k.x>a.l&&k.x<a.r&&tip>=a.t&&tip-k.v*dt<=a.t+2)
    if(floor||k.drop>900){if(floor)emit('shatter',k.x,floor.t-8);k.mode='gone';k.q=0}
   }else if(k.q>2.6)Object.assign(k,{mode:'hang',q:0,drop:0,v:0})
  }
 }
 function leave(power,api){
  motion.reset(feel);feel.launch=1
  mode='air';kicked=false;vy=-power;air=0;ground=9;pressed=9;cut=false;landed=9;spin=0
  api.fx('cloth',.3)
 }
 function kick(q,p,api){
  vx=-q*345;face=-q;lock=.17
  emit('kick',p.x+q*HALF,p.y-16,{side:q});leave(585,api)
  wall=0;kicked=true;feel.launch=0;feel.kick=1;api.fx('step',.5)
 }
 function land(a,s,api){
  motion.reset(feel)
  impact=clamp((vy-120)/620);mode='ground';vy=0;landed=0;wall=0;spin=0;last=null
  s.p.y=a.t
  emit('land',s.p.x,a.t,{force:impact})
  api.fx('step',.4+impact*.4)
  if(impact>.7)shake=max(shake,.12)
  if(a.shelf&&awake&&touched[a.i]==null)touched[a.i]=0
  for(let i=home+1;i<camps.length;i++){
   const c=camps[i]
   // A fast swing can clear the lantern and plant on the high lip of
   // its windbreak. Both halves of the same stone light the lantern.
   const lip=i===5&&a.t===2682&&a.l===1386
   if(lip||abs(c.y-a.t)<2&&abs(c.x-s.p.x)<(i===SUMMIT?260:210)){
    home=i
    if(!LIT.includes(i)||i<=rest)return
    rest=i;near(s,i);api.save();api.fx('peg',.4);emit('camp',c.x,c.y,{i})
    if(i===SUMMIT)summit(s,api)
    return
   }
  }
  // Down on something he had already passed. That is where he is now.
  if(!arrived&&!awake)for(let i=home-1;i>=0;i--)if(abs(camps[i].y-a.t)<2&&abs(camps[i].x-s.p.x)<210){home=i;return}
 }
 function summit(s,api){
  arrived=.001;awake=false;quiet=1
  for(const a of shelves)if(fallen[a.i]==null){fallen[a.i]=0}
  solids=solid();shake=max(shake,.5)
  if(!s.discover.windward?.topped){
   s.discover.windward={...s.discover.windward,topped:true}
   Journal.remember?.(s,'windward','We left in the dark. The ice came down behind us, and when it stopped there was a line of light along the bottom of the sky.')
  }
  api.save()
 }
 function wake(s,api){
  awake=true;plume=s.p.y+430
  shake=1;emit('crack',s.p.x,s.p.y)
  api.fx('step',1);api.fx('iceBite',.6)
 }
 function fall(s,api){
  if(mode==='tug')return
  motion.reset(feel);wall=0;mantle=null;pressed=9;holding=false
  falls++
  const c=camps[rest]
  tug={x:s.p.x,y:s.p.y,q:0};mode='tug';line=null;vx=vy=0;spin=0
  emit('fall',s.p.x,s.p.y);api.fx('cloth',.6);api.fx('tag',.4)
  c.face&&(face=c.face)
 }
 function step(dt,dir,down,s,api){
  const p=s.p
  motion.tick(feel,dt)
  clock+=dt;air+=dt;ground+=dt;pressed+=dt;landed+=dt;since+=dt;lock=max(0,lock-dt);wallTime+=dt
  shake=max(0,shake-dt*(awake?.75:1.6))
  if(arrived)arrived+=dt
  for(const a of anchors){
   if(a.gone){a.gone=max(0,a.gone-dt);continue}
   if(line?.a===a){a.load+=dt;if(a.load>a.hold)shatter(a,s,api)}
   else a.load=max(0,a.load-dt*.5)
  }
  icicles(dt,s,api)
  if(awake){
   shake=max(shake,.1+.13*max(0,sin(clock*1.7)))
   for(const a of shelves){
    if(touched[a.i]!=null&&fallen[a.i]==null){
     touched[a.i]+=dt
     if(touched[a.i]>a.delay)drop(a,s,api)
    }
    if(fallen[a.i]==null&&plume<a.t-20)drop(a,s,api)
   }
   // It keeps coming, slower when it is right behind him.
   const gap=plume-p.y
   plume-=dt*clamp(68+(gap-170)*.42,54,420)
   // The slide can catch someone clinging to the last wall, too.
   if(p.y-20>plume)fall(s,api)
  }
  for(const i in fallen)fallen[i]+=dt
  if(mode==='tug'){
   tug.q+=dt/.62
   if(tug.q>=1){reset(s);settle(s);landed=0;impact=.6;cam.start(s.p,awake?300:325);emit('land',p.x,p.y,{force:.5})}
   return
  }
  if(mode==='mantle'){
   const m=mantle;m.q+=dt/m.time
   const u=clamp(m.q)
   p.y=mix(m.y,m.a.t,ease(u*1.3));p.x=mix(m.x,m.x+m.side*27,ease((u-.38)/.62))
   if(fallen[m.a.i]!=null&&m.a.shelf){mode='air';mantle=null;return}
   if(u>=1){mantle=null;vy=140;vx=dir*RUN*.75;land(m.a,s,api);impact=.1}
   return
  }
  if(dir&&!lock&&mode!=='wall'&&mode!=='swing')face=dir
  // Both of them turn round to look.
  else if(arrived>.9&&arrived<1.2&&mode==='ground')face=1
  if(mode==='swing'){swing(dt,dir,s,api);return}
  if(mode==='wall'){
   const a=solids.find(a=>p.y>a.t+2&&p.y-TALL<a.b&&(wall>0?abs(p.x+HALF-a.l)<2:abs(p.x-HALF-a.r)<2))
   if(!a||p.y-TALL*.35>a.b){motion.peel(feel,wall,down);mode='air';p.x-=wall;wall=0;return}
   face=wall
   if(pressed<motion.buffer){kick(wall,p,api);return}
   if(dir===-wall||down){
    want+=dt
    if(want>.1||down){
     motion.peel(feel,wall,down)
     mode='air';vx=-wall*90;wall=0;want=0;lock=.12;return
    }
   }else want=0
   vy+=((wallTime<.22?6:dir===wall?46:92)-vy)*(1-exp(-dt*11))
   if(catchEdge(a,wall,s,api))return
   p.y+=vy*dt
   const floor=solids.find(b=>b!==a&&onIce(p.x,b)&&p.y>=b.t&&p.y<b.t+14)
   if(floor){land(floor,s,api);return}
   return
  }
  const open=blowing(p),blow=open?gust()*WIND:0
  if(mode==='air'&&feel.wallGrace&&pressed<motion.buffer&&!down){kick(feel.kickFrom,p,api);return}
  if(dir&&!lock||mode==='ground')kicked=false
  if(blow>4&&(mode==='air'||dir||open.rough)){const v=mode==='ground'&&!dir?-blow*.45:dir*RUN-blow;vx+=clamp(v-vx,-3400*dt,3400*dt)}
  else vx=motion.drive(feel,dt,vx,dir,mode==='ground',lock,kicked,p,emit)
  if(mode==='ground'){
   if(pressed<motion.buffer){leave(JUMP,api);emit('jump',p.x,p.y);return}
   const from=p.x
   p.x+=vx*dt
   side(s)
   stride=motion.walk(feel,stride,p.x-from,dt,p,emit,api,.24)
   const a=solids.find(a=>abs(a.t-p.y)<3&&onIce(p.x,a))
   if(!a){mode='air';air=0;ground=0;vy=0;cut=true;return}
   if(a.shelf&&awake&&touched[a.i]==null)touched[a.i]=0
   if(!awake&&home===WAKE&&a.i>=1&&a.shelf&&a.i<4)wake(s,api),touched[a.i]=0
   return
  }
  // In the air
  if(ground<motion.grace&&pressed<motion.buffer){leave(JUMP,api);emit('jump',p.x,p.y);return}
  if(!holding&&!cut&&vy<0){vy=motion.trim(vy);cut=true}
  vy=min(790,vy+G*(abs(vy)<85&&holding?.62:vy>0?1.12:1)*dt)
  if(spin)spin=min(1,spin+dt/.52)
  if(spin===1)spin=0
  // A fresh press in the air throws. Keep holding and it goes when it can.
  if(air>.08&&pressed<.34&&holding){
   const a=target(s,dir)
   if(a){pressed=9;throwLine(a,s,api);return}
  }
  p.x+=vx*dt
  const w=side(s)
  const was=p.y;p.y+=vy*dt
  if(vy>=0){
   const a=solids.find(a=>onIce(p.x,a)&&was<=a.t+1&&p.y>=a.t)
   if(a){land(a,s,api);return}
  }else{
   const a=solids.find(a=>p.x+HALF-1>a.l&&p.x-HALF+1<a.r&&was-TALL>=a.b-1&&p.y-TALL<a.b)
   if(a){
    // Slip round a corner rather than stop dead against it.
    const out=p.x>a.r-9?a.r+HALF:p.x<a.l+9?a.l-HALF:null
    if(out!=null)p.x=out;else{p.y=a.b+TALL;vy=30}
   }
  }
  if(w){
   const s0=w.l>p.x?1:-1
   if(!down&&catchEdge(w,s0,s,api))return
   if(!down&&vy>-300&&p.y-TALL*.35<w.b&&p.y-14>w.t&&dir!==-s0){
    mode='wall';wall=s0;wallTime=0;want=0;vy=min(vy,60)*.3;vx=0;cut=true;spin=0
    emit('wall',p.x+s0*HALF,p.y-34,{side:s0});api.fx('step',.4)
   }
  }
  if(p.y>min(H+90,camps[rest].y+430)||awake&&p.y-20>plume)fall(s,api)
 }
 function catchEdge(a,side,s,api){
  const p=s.p,over=p.y-a.t
  if(over>58||over<4||vy<-430)return false
  const x=side>0?a.l+16:a.r-16
  if(solids.some(b=>x+9>b.l&&x-9<b.r&&a.t-3>b.t&&a.t-TALL<b.b))return false
  mantle={a,side,q:0,x:p.x,y:p.y,time:.16+.17*over/58};mode='mantle';face=side;vx=vy=0;wall=0;spin=0
  emit('grab',side>0?a.l:a.r,a.t,{side});api.fx('cloth',.4)
  return true
 }
 // Push out of whatever he has walked or flown into, and say what it was.
 function side(s){
  const p=s.p
  p.x=clamp(p.x,14,W-14)
  const a=solids.find(a=>p.x+HALF>=a.l&&p.x-HALF<=a.r&&p.y-3>a.t&&p.y-TALL+3<a.b)
  if(!a)return null
  const l=p.x+HALF-a.l,r=a.r-p.x+HALF
  if(min(l,r)>26)return null
  if(l<r){p.x=a.l-HALF;vx=min(vx,0)}else{p.x=a.r+HALF;vx=max(vx,0)}
  return a
 }
 function swing(dt,dir,s,api){
  const p=s.p,a=line.a
  line.q+=dt;line.length+=(line.goal-line.length)*(1-exp(-dt*7))
  if(!holding||line.q>4){letGo(api);return}
  vy+=G*.86*dt
  let x=p.x-a.x,y=p.y-HAND-a.y,d=hypot(x,y),nx=x/d,ny=y/d
  // Leaning into it feeds the swing. So does simply holding on.
  const along=vx*ny-vy*nx
  const lean=dir?dir*620:sign(along)*60
  vx+=ny*lean*dt;vy-=nx*lean*dt
  const v=hypot(vx,vy);if(v>640){vx*=640/v;vy*=640/v}
  let nxp=p.x+vx*dt,nyp=p.y+vy*dt
  x=nxp-a.x;y=nyp-HAND-a.y;d=hypot(x,y)
  if(d>line.length){
   nx=x/d;ny=y/d
   const out=vx*nx+vy*ny
   if(out>0){vx-=out*nx;vy-=out*ny}
   nxp=a.x+nx*line.length;nyp=a.y+ny*line.length+HAND
  }
  if(y<18){vy+=900*dt}
  const block=solids.find(b=>nxp+HALF>b.l&&nxp-HALF<b.r&&nyp>b.t&&nyp-TALL<b.b)
  if(block){
   if(p.y<=block.t+8&&vy>0){p.x=nxp;letGo(api,false);land(block,s,api);return}
   const side=p.x<block.l?1:p.x>block.r?-1:0
   if(side&&catchEdge(block,side,s,api)){line=null;return}
   vx*=-.25;vy*=.6;return
  }
  p.x=clamp(nxp,14,W-14);p.y=nyp
  if(abs(vx)>60)face=sign(vx)
  if(awake&&p.y-20>plume)fall(s,api)
 }
 function drop(a,s,api){
  fallen[a.i]=0;solids=solid();emit('drop',(a.l+a.r)/2,a.t,{a});shake=max(shake,.55);api.fx('step',.9)
 }
 function hint(s,api,id,text,ms=4600){
  if(told[id]||s.discover.windward?.told?.[id])return
  told[id]=true
  s.discover.windward={...s.discover.windward,told:{...s.discover.windward?.told,[id]:true}}
  api.toast(text,ms)
 }
 function traverse(s,v,api,dt,held){
  if(!dt)return true
  const axis=d=>held.has('arrow'+d)||held.has(s.keys[d])
  const dir=clamp(+axis('right')-+axis('left')+touchDir,-1,1),down=axis('down')
  carry=min(carry+dt*PACE,.078)
  while(carry>=STEP){
   carry-=STEP
   if(freeze>0){freeze-=STEP;continue}
   step(STEP,dir,down,s,api)
  }
  place(s)
  best=max(best,height(s))
  // Look up as he leaves the chimney so both routes are visible
  // before takeoff. Settle back on the shelves as he swings above them.
  const lift=ease((1070-s.p.y)/220)*ease((s.p.y-660)/140)
  cam.follow(dt,s.p,mode,vy,s.calm,awake?300+104*lift:325,awake?7:5)
  const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
  if(clock>.8&&home===0)hint(s,api,'start',touch?'▲ to jump. Press and hold it again in the air to throw your line at the blue ice.':'Space to jump. Press and hold it again in the air to throw your line at the blue ice.',6500)
  if(mode==='swing'&&line.q>.25)hint(s,api,'swing','Lean with the swing. Let go to fly.')
  if(home===1&&s.p.x>1500&&s.p.y>3700)hint(s,api,'wall','Jump at the ice and kick off it.')
  if(home===4&&clock>1)hint(s,api,'gust','Cross when the flags droop, or try the blue ice overhead.',6500)
  if(home===5)hint(s,api,'icicle','Icicles. When one shakes, be on the other wall.',6000)
  if(home===6)hint(s,api,'tail','Too far to jump alone. Go when the wind does.',6000)
  if(mode==='swing'&&line.a.hold<2)hint(s,api,'thin','Pale ice is thin. It will not hold for long.',4600)
  if(awake)hint(s,api,'run','It’s all coming down. Climb!',2600)
  if(arrived>1.2)hint(s,api,'sun','Left, along the ridge. There is one more, and it is mostly sky.')
  if(home===SUMMIT&&mode==='ground'&&dir<0&&s.p.x<=16){api.go(window.Climb.next('windward'));return true}
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:s.p.dir,calm:s.calm}
  v.pet={t:v.t,pose:'stand',dir:s.dog.dir}
  window.WindwardScene?.advance?.(dt,s,state(s),events)
  events=[]
  hear(s)
  return true
 }
 // Wind in his ears as he flies, and the slide, felt before it is seen.
 let air_,noise
 function hear(s){
  const a=window.Sound?.ctx
  if(!a||!Sound.fieldBus)return
  if(!air_){
   noise=a.createBuffer(1,a.sampleRate*3,a.sampleRate)
   const d=noise.getChannelData(0);let b=0
   for(let i=0;i<d.length;i++){b+=.05*(Math.random()*2-1-b);d[i]=b*3}
   const voice=(type,f,q)=>{
    const from=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
    from.buffer=noise;from.loop=true;filter.type=type;filter.frequency.value=f;filter.Q.value=q;gain.gain.value=0
    from.connect(filter);filter.connect(gain);gain.connect(Sound.fieldBus);from.start();return {filter,gain}
   }
   air_={wind:voice('bandpass',420,.7),slide:voice('lowpass',130,.4)}
  }
  const on=!s.muted&&s.volume&&!document.hidden&&s.room==='windward'
  const v=clamp(hypot(vx,vy)/700)*(mode==='air'||mode==='swing'?1:.15)
  const loud=gaps.some(z=>s.p.y>z.t-80&&s.p.y<z.b+80)?gust():0
  air_.wind.gain.gain.setTargetAtTime(on?.05+v*.3+loud*.6:0,a.currentTime,.1)
  air_.wind.filter.frequency.setTargetAtTime(320+v*900+loud*260,a.currentTime,.1)
  air_.slide.gain.gain.setTargetAtTime(on&&awake?.35+.65*clamp(1-(plume-s.p.y-60)/420):0,a.currentTime,.25)
 }
 function tick(s){if(air_&&s.room!=='windward')for(const k in air_)air_[k].gain.gain.value=0}
 function state(s){
  return {...feel,crosswind:blowing(s.p)?gust():0,gust:gust(),lull:LULL-clock%(LULL+BLOW),mode,vx,vy,face,clock,air,landed,impact,stride,spin,wall,wallTime,mantle,tug,line,home,rest,awake,plume,shake,arrived,best,fallen,touched,falls,
   x:s.p.x,y:s.p.y,camp:camps[rest],rest,aim:target(s)}
 }
 const viewY=()=>SceneRaster.snap(cam.y)
 const room={title:'Windward Ice',climb:true,art:'icefall',outside:true,width:W,height:H,
  needs:[],arrival:[camps[0].x,camps[0].y,'right'],bounds:[14,300,W-14,H],
  trail:{point:(x,y)=>({x:clamp(x,14,W-14),y:clamp(y??FOOT,300,H)}),contains:()=>true,route:(a,b)=>[b],cross:()=>[FOOT,10],pace:()=>1},
  describe:()=>mode==='swing'?'Let go of jump to fly.':home===SUMMIT?'Left, along the ridge.':'Up, before the sun gets to the ice.',
  key,resetInput:()=>input?.reset(),traverse,viewX:(...args)=>cam.left?.(...args)??0,viewY,viewpoint:()=>false,touch:()=>true,
  landscape:(g,art,s,v,t)=>window.WindwardScene?.landscape(g,s,v,t,state(s),viewY()),
  actors:(g,s,v,t)=>{window.WindwardScene?.actors(g,s,v,t,state(s),viewY());return true}}
 Discover.add({rooms:{windward:room},enter,tick})
 return {W,H,rock,shelves,anchors,eye,frost,spikes,gaps,camps,lamps,REACH,HAND,TALL,look:s=>state(s),press,release:()=>{holding=false},target,pad:controls}
})()
