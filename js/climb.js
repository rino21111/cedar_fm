/* The body of the long climb. How he runs, jumps, kicks off a wall, falls and
   is brought back is the same in every place on the mountain. What a place
   adds is what the button does in the air, and it adds it through `on`.
   A place describes its walks as curves he can come up through, its walls as
   boxes he can kick off, and the ledges he reaches in order. `home` is the
   last of those he stood on, and is how a place knows what comes next. Only a
   few have a lantern. `rest` is the last one lit, and a fall goes back to it. */
window.Climb=(()=>{
 'use strict'
 const {abs,min,max,sin,PI,floor,sign,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const VIEW=540,HALF=11,TALL=54,HAND=60,STEP=1/120,PACE=1.12,G=1650,RUN=285,JUMP=590
 // The ascent alternates climbing and ordinary walks. Every stop uses its
 // own arrival, so changing a landing never leaves its neighbour out of sync.
 const route=['lanternwood','ravine','weepingstair','timberline','sleepingstones','starhollow','saddle','windward','crown','crest']
 function next(id){
  const i=route.indexOf(id)
  if(i>=0)return route[i+1]
 }
 function lastStop(s){
  const d=s.discover
  if(route.includes(d.peakTrail))return d.peakTrail
  // Earlier saves had two trails. Only climbing rooms establish progress
  // there, and the last lantern of the Crown is still short of the peak.
  const visited=id=>d.visits?.includes(id)
  if(d.crown?.topped&&visited('crest'))return 'crest'
  return route.findLast(id=>Discover.rooms[id]?.climb&&visited(id))
 }
 function trailhead(s){
  const last=lastStop(s)
  if(last==='crest'&&s.discover.upperLine)return 'lanternwood'
  return last||'lanternwood'
 }
 function lantern(s,from,camps,lit){
  const saved=s.discover[s.room]
  // Returning from home can mean standing at the last lantern before
  // the exit. Replaying a finished leg from below starts at its foot.
  const replay=from==='station'?lastStop(s)==='crest':from&&(next(from)===s.room||saved?.topped)
  if(replay&&saved)saved.home=0
  let i=Number.isInteger(saved?.home)&&camps[saved.home]?saved.home:0
  while(i&&!lit(i))i--
  return i
 }
 // Height of a walk at x
 function at(p,x){
  const c=p.path
  if(x<=c[0][0])return c[0][1]
  for(let i=1;i<c.length;i++)if(x<=c[i][0])return mix(c[i-1][1],c[i][1],(x-c[i-1][0])/(c[i][0]-c[i-1][0]))
  return c[c.length-1][1]
 }
 const walk=(path,more)=>({path,l:path[0][0],r:path[path.length-1][0],...more})
 // Tiny one-shots for the first movement of a flock, shoal or face.
 // A late download is useful at the next encounter. Never stall a jump
 // or play a sound after its source has already disappeared.
 const encounters={
  lanternwood:{file:'feather',level:.25},weepingstair:{file:'trout',level:.29},
  sleepingstones:{file:'stone',level:.16}
 }
 function prepareEncounter(s,ctx){
  const cue=encounters[s.room]
  if(!cue||cue.loading||cue.buffer||cue.failed||!window.asset)return
  cue.loading=true
  fetch(window.asset('peak-'+cue.file+'.mp3')).then(r=>{
   if(!r.ok)throw Error('Missing wildlife sound')
   return r.arrayBuffer()
  }).then(buf=>ctx.decodeAudioData(buf)).then(buf=>{cue.buffer=buf})
   .catch(()=>{cue.failed=true}).finally(()=>{cue.loading=false})
 }
 function encounter(s,x){
  const cue=encounters[s.room],ctx=window.Sound?.ctx
  if(!cue?.buffer||bells.quiet||s.muted||!s.volume||ctx?.state!=='running')return
  if(ctx.currentTime<cue.next)return
  cue.next=ctx.currentTime+1.8
  const source=ctx.createBufferSource(),level=ctx.createGain()
  source.buffer=cue.buffer;level.gain.value=cue.level
  source.connect(level)
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner()
   pan.pan.value=clamp((x-s.p.x)/460,-.7,.7)
   level.connect(pan);pan.connect(Sound.fieldBus)
  }else level.connect(Sound.fieldBus)
  source.start()
 }
 // ---- one slow chord for the whole mountain, each place on its own notes
 const bells={bus:null,quiet:true}
 function listen(s){
  const a=window.Sound?.ctx
  bells.quiet=s.muted||!s.volume||!a||!Sound.fieldBus||document.hidden
  if(!bells.quiet)prepareEncounter(s,a)
  if(bells.quiet||bells.bus)return
  const bus=bells.bus=a.createGain(),echo=a.createDelay(1),back=a.createGain(),soft=a.createBiquadFilter()
  bus.gain.value=.5;echo.delayTime.value=.37;back.gain.value=.42;soft.type='lowpass';soft.frequency.value=2100
  bus.connect(Sound.fieldBus);bus.connect(echo);echo.connect(soft);soft.connect(back);back.connect(echo);soft.connect(Sound.fieldBus)
 }
 function chime(f,power,long=1,late=0){
  if(bells.quiet||!bells.bus)return
  const a=Sound.ctx,t=a.currentTime+late
  for(const [m,g,d] of [[1,.16,1.9],[2.01,.05,1.1],[3.98,.018,.45]]){
   const o=a.createOscillator(),e=a.createGain()
   o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*power,t+.012);e.gain.exponentialRampToValueAtTime(.0001,t+d*long)
   o.connect(e);e.connect(bells.bus);o.start(t);o.stop(t+d*long+.05)
  }
 }
 // Water, as near and as bright as the place says it is
 let river=null
 // He is told once that the phone can be turned.
 let turned=false
 function rush(level,bright=900){
  const a=window.Sound?.ctx
  if(bells.quiet||!bells.bus)level=0
  if(!river){
   if(!level)return
   const n=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=n.getChannelData(0),src=a.createBufferSource(),soft=a.createBiquadFilter(),gain=a.createGain(),o=a.sampleRate/4
   let low=0
   for(let i=0;i<d.length;i++){low+=(Math.random()*2-1-low)*.16;d[i]=low}
   // The end runs into the beginning, so the loop has no seam.
   for(let i=0;i<o;i++){const u=i/o,j=d.length-o+i;d[j]=d[j]*(1-u)+d[i]*u}
   src.buffer=n;src.loop=true;src.loopStart=.25;soft.type='lowpass';gain.gain.value=0
   src.connect(soft);soft.connect(gain);gain.connect(Sound.fieldBus);src.start();river={soft,gain}
  }
  const t=a.currentTime
  river.gain.gain.setTargetAtTime(level,t,level?.18:.08);river.soft.frequency.setTargetAtTime(bright,t,.2)
 }
 // Shared with Windward. Only boots in contact with the ground can kick
 // up grit. Measure the stride after collisions, so pushing a wall is quiet.
 const motion={
  buffer:.145,grace:.115,
  // Landing and standing must agree, even at the last pixel of a ledge.
  onWalk(x,p){return x+6>=p.l&&x-6<=p.r},
  // Releasing another binding while Space or a thumb is still down must
  // not cut the jump short or drop a rider from a rope.
  input(press,release,cancel){
   const held=new Set()
   function start(k){held.add(k);press()}
   function end(k){if(held.delete(k)&&!held.size)release()}
   function key(k,e,s){
    if(k===' '||k==='arrowup'||k===s.keys.up||k==='enter'||k===s.keys.use){
     if(!e.repeat)start(k)
     return true
    }
    return k===s.keys.call
   }
   function reset(){held.clear();release();cancel()}
   window.addEventListener?.('keyup',e=>end(e.key.toLowerCase()))
   window.addEventListener?.('blur',reset)
   return {key,reset,press:()=>start('touch'),release:()=>end('touch')}
  },
  reset(a){Object.assign(a,{skid:0,skidDir:0,kick:0,launch:0,wallGrace:0,kickFrom:0})},
  tick(a,dt){
   a.skid=max(0,a.skid-dt/.14);a.launch=max(0,a.launch-dt/.145);a.kick=max(0,a.kick-dt/.19)
   a.wallGrace=max(0,a.wallGrace-dt)
  },
  drive(a,dt,vx,dir,ground,lock,kicked,p,emit){
   const speed=abs(vx),turn=dir!==sign(vx)
   if(ground&&turn&&speed>195&&!a.skid){
    a.skidDir=sign(vx);a.skid=clamp(speed/RUN)*(dir?1:.72)
    emit('skid',p.x,p.y,{side:a.skidDir,force:a.skid})
   }
   // First step plants firmly. Changing direction brakes before driving
   // forward again. A kick carries hands-free, until the next steering input.
   const push=ground?(!dir?5000:!vx?10800:turn?7800:4500)
    :!dir?(kicked?0:speed>RUN?500:1900):lock?500:speed>RUN&&!turn?0:3400
   return vx+clamp(dir*RUN-vx,-push*dt,push*dt)
  },
  walk(a,stride,dx,dt,p,emit,api,volume){
   const next=stride+abs(dx)/118
   // The two soles meet the ground at the quarter and three-quarter beats.
   if(floor(next*2.5+.5)!==floor(stride*2.5+.5)&&abs(dx)>70*dt&&a.skid<.45){
    api.fx('step',volume);emit('step',p.x,p.y)
   }
   return next
  },
  // Release trims the fastest part of the rise most. Approaching the apex
  // the trim tends to zero, without a sudden threshold between jump heights.
  trim(vy){return vy/Math.sqrt(1+(vy/310)**2)},
  peel(a,side,down){
   a.wallGrace=down?0:.075;a.kickFrom=side
  }
 }
 // Frame the last foothold through a jump. A landing moves the view to the
 // new ledge. Rides and longer falls need to show where he's going sooner.
 function camera(W,H,sky=0){
  let x=0,y=0,ledge=0,center=null,prev=0,lead=0,calm=false,mode=''
  const start=(p,eye=325)=>{
   x=p.x;ledge=p.y;y=clamp(ledge-eye,-sky,H-VIEW)
   center=null;lead=0
  }
  function follow(dt,p,state,vy,reduced,eye=325,haste=5){
   x=p.x;mode=state;calm=reduced
   if(mode!=='air')ledge=p.y
   const drop=max(0,p.y-ledge)
   const look=calm?0:min(75,drop*.65,max(0,vy*.11))
   const focus=clamp(ledge,p.y-14,p.y+(calm?115:88))+look
   const rate=mode==='tug'||mode==='leap'?16:drop>14||mode==='ride'?10:haste+1
   y=mix(y,clamp(focus-eye,-sky,H-VIEW),1-exp(-rate*dt))
   // Even a crystal leap or a long pull back to a lantern must stay in shot.
   y=clamp(clamp(y,p.y-407,p.y-171),-sky,H-VIEW)
  }
  function left(width,dt,snap){
   if(snap||center===null){center=x;prev=x;lead=0}
   // Look into a run by distance travelled. A tap, turn in place or change
   // of facing on a wall can't swing the camera across a phone screen.
   const dx=x-prev;prev=x
   const reach=min(135,width*.23)
   if(calm||mode==='tug'||mode==='wall')lead*=exp(-dt*9)
   else lead=mix(lead,sign(dx)*reach,1-exp(-abs(dx)/95))
   const still=min(width*.04,calm?32:12),goal=x+lead
   const rate=mode==='tug'||mode==='leap'?18:10
   center=mix(center,clamp(center,goal-still,goal+still),1-exp(-rate*dt))
   const room=width*.24
   center=clamp(clamp(center,x-room,x+room),width/2,W-width/2)
   return center-width/2
  }
  return {start,follow,left,get y(){return y}}
 }
 function place(def){
  const {id,W,H,paths,walls,on}=def,summit=def.camps.length-1,deep=def.deep??470
  // `a` is him, and everything the painter needs to know about him.
  const a={x:0,y:0,vx:0,vy:0,mode:'ground',face:1,clock:0,air:0,coyote:9,pressed:9,holding:false,cut:false,lock:0,on:null,wall:0,wallTime:0,wallOf:null,mantle:null,tug:null,
   stride:0,landed:9,impact:0,spin:0,home:0,rest:0,best:0,falls:0,shake:0,arrived:0,camp:null,wind:.5,rim:'#ffdca0',dir:0}
  let S,A,high=0,want=0,carry=0,pad=null,touch=0,events=[],told={}
  const emit=(type,x,y,more)=>events.push({type,x,y,...more})
  const extra=()=>on.walks?.()??[]
  function surface(x,y0,y1){
   let best=null
   for(const p of [...paths,...extra()])if(x>=p.l&&x<=p.r){const y=at(p,x);if(y>=y0&&y<=y1&&(best==null||y<best))best=y}
   return best
  }
  const camps=def.camps.map(([x,y,face])=>({x,y:surface(x,y-80,y+80),face}))
  const under=camps.map(c=>paths.find(p=>c.x>=p.l&&c.x<=p.r&&abs(at(p,c.x)-c.y)<1))
  // Foot, top, and the few in between that he can count on
  const lit=i=>i===0||i===summit||(def.lamps??[]).includes(i),lamps=camps.filter((c,i)=>lit(i))
  const height=()=>clamp((camps[0].y-a.y)/(camps[0].y-camps[summit].y))
  const cam=camera(W,H,def.sky),viewY=()=>SceneRaster.snap(cam.y)
  function sync(s){
   s.p.x=a.x;s.p.y=a.y;s.p.dir=a.face<0?'left':'right';s.p.seat=null
   // He rides in the pack, with his chin on the lid.
   Object.assign(s.dog,{room:id,x:a.x-a.face*8,y:a.y-4,bed:false,couch:false,dir:s.p.dir})
  }
  function settle(){
   const c=a.camp=camps[a.home=a.rest]
   motion.reset(a);want=0;high=c.y
   Object.assign(a,{air:0,wallOf:null,wallTime:0,coyote:9,lock:0,kicked:false,cut:false,stride:0,impact:0})
   Object.assign(a,{mode:'ground',on:under[a.home],x:c.x,y:c.y,vx:0,vy:0,face:c.face,spin:0,landed:9,mantle:null,tug:null,wall:0,shake:0})
  }
  function enter(s,api,from){
   pad?.remove();pad=null;input.reset()
   rush(0)
   if(s.room!==id){
    // The next stop can be home. Release this room's large painted
    // layers even when no other climb is about to load.
    if(from===id)on.scene()?.drop?.()
    return
   }
   S=s;A=api
   // Retry a missed download once on a return visit, never every frame.
   if(encounters[id])encounters[id].failed=false
   a.home=lantern(s,from,camps,lit)
   a.rest=a.home
   Object.assign(a,{clock:0,falls:0,holding:false,pressed:9,arrived:a.home===summit?20:0});events=[];told={};touch=0;carry=0
   on.reset?.(true);settle();a.best=height();sync(s);cam.start(a,on.eye?.())
   pad=window.Windward?.pad({...input,turn:d=>{touch=d}},def.button)
   on.scene()?.begin?.()
  }
  function press(){a.pressed=0;a.holding=true}
  function release(){a.holding=false}
  const input=motion.input(press,release,()=>{pad?.cancelTouches();touch=0;a.pressed=9})
  function keep(more){S.discover[id]={...S.discover[id],...more}}
  function leave(power){motion.reset(a);a.launch=1;Object.assign(a,{mode:'air',on:null,kicked:false,vy:-power,air:0,coyote:9,pressed:9,cut:false,landed:9,spin:0});A.fx('cloth',.3)}
  function jump(){leave(on.takeoff?.()??JUMP);emit('jump',a.x,a.y)}
  function kick(q){
   a.vx=-q*345;a.face=-q;a.lock=.17
   emit('kick',a.x+q*HALF,a.y-16,{side:q});leave(585)
   a.wall=0;a.kicked=true;a.launch=0;a.kick=1;A.fx('step',.4)
  }
  function drop(){Object.assign(a,{mode:'air',on:null,vy:0,air:.2,cut:true});high=a.y}
  function land(p){
   motion.reset(a)
   a.impact=clamp((a.vy-120)/620)
   Object.assign(a,{mode:'ground',on:p,vy:0,landed:0,wall:0,spin:0,y:at(p,a.x)})
   emit('land',a.x,a.y,{force:a.impact});A.fx('step',.3+a.impact*.35)
   on.land?.(p)
   for(let i=a.home+1;i<camps.length;i++)if(p===under[i]&&(on.reaches?.(i)??true)){
    a.home=i
    if(!lit(i)||i<=a.rest)return
    a.rest=i;a.camp=camps[i];keep({home:i});emit('camp',a.camp.x,a.camp.y,{i,top:i===summit});A.fx('peg',.3)
    if(i===summit){
     a.arrived=.001
     if(!S.discover[id].topped){keep({topped:true});Journal.remember?.(S,id,def.memory)}
    }
    A.save();return
   }
   // Down on something he had already passed. That is where he is now.
   if(!a.arrived)for(let i=a.home-1;i>=0;i--)if(p===under[i]){if(on.last?.())fall();else a.home=i;return}
  }
  function fall(){
   if(a.mode==='tug')return
   motion.reset(a);a.wall=0;a.mantle=null;a.pressed=9;a.holding=false
   a.falls++;Object.assign(a,{tug:{x:a.x,y:a.y,q:0},mode:'tug',vx:0,vy:0,spin:0,on:null})
   on.fall?.();emit('fall',a.x,a.y);A.fx('cloth',.5)
  }
  function below(ox,oy,x,y){
   let pick=null,top=1e9
   for(const p of [...paths,...extra()]){
    if(!motion.onWalk(x,p))continue
    const v=at(p,x);if(oy<=at(p,ox)+(p.rise??0)+2&&y>=v&&v<top){top=v;pick=p}
   }
   return pick
  }
  function catchEdge(w,q){
   if(!w.ledge)return false
   const over=a.y-w.t
   if(over>58||over<4||a.vy<-430)return false
   Object.assign(a,{mantle:{a:w,side:q,q:0,x:a.x,y:a.y,time:.16+.17*over/58},mode:'mantle',face:q,vx:0,vy:0,wall:0,spin:0})
   emit('grab',q>0?w.l:w.r,w.t,{side:q});A.fx('cloth',.4)
   return true
  }
  // Out of whatever wall he has met, and which it was
  function side(){
   a.x=clamp(a.x,14,W-14)
   if(a.mode==='ground'&&a.on?.ground)return null
   const w=walls.find(w=>a.x+HALF>=w.l&&a.x-HALF<=w.r&&a.y-3>w.t&&a.y-TALL+3<w.b)
   if(!w)return null
   const l=a.x+HALF-w.l,r=w.r-a.x+HALF
   if(min(l,r)>34)return null
   if(l<r){a.x=w.l-HALF;a.vx=min(a.vx,0)}else{a.x=w.r+HALF;a.vx=max(a.vx,0)}
   return w
  }
  function bump(oy){
   const w=walls.find(w=>a.x+HALF-1>w.l&&a.x-HALF+1<w.r&&oy-TALL>=w.b-1&&a.y-TALL<w.b)
   if(!w)return false
   const out=a.x>w.r-9?w.r+HALF:a.x<w.l+9?w.l-HALF:null
   if(out!=null){a.x=out;return false}
   a.y=w.b+TALL;a.vy=30;return true
  }
  function step(dt,dir,down){
   for(const k of ['clock','air','coyote','pressed','landed','wallTime'])a[k]+=dt
   motion.tick(a,dt)
   a.lock=max(0,a.lock-dt);a.shake=max(0,a.shake-dt*1.6);a.dir=dir
   if(a.arrived)a.arrived+=dt
   on.tick?.(dt)
   if(a.mode==='tug'){
    const c=a.camp,g=a.tug;g.q+=dt/.65
    const u=ease(g.q);a.x=mix(g.x,c.x,u);a.y=mix(g.y,c.y,u)-sin(u*PI)*70
    if(g.q>=1){a.home=a.rest;on.reset?.(false);settle();a.landed=0;a.impact=.3;emit('land',a.x,a.y,{force:.3})}
    return
   }
   if(a.mode==='mantle'){
    const m=a.mantle;m.q+=dt/m.time
    const u=clamp(m.q);a.y=mix(m.y,m.a.t,ease(u*1.3));a.x=mix(m.x,m.x+m.side*27,ease((u-.38)/.62))
    if(u>=1){a.mantle=null;a.vy=140;a.vx=dir*RUN*.75;land(m.a.top);a.impact=.1}
    return
   }
   if(dir&&!a.lock&&a.mode!=='wall')a.face=dir
   if(on.modes?.[a.mode]){on.modes[a.mode](dt,dir,down);return}
   if(a.mode==='wall'){
    const w=a.wallOf
    if(a.y-TALL*.35>w.b||a.y<w.t+2){motion.peel(a,a.wall,down);a.mode='air';a.wall=0;return}
    a.face=a.wall
    if(a.pressed<motion.buffer){kick(a.wall);return}
    if(dir===-a.wall||down){
     want+=dt
     if(want>.1||down){
      motion.peel(a,a.wall,down)
      a.mode='air';a.vx=-a.wall*90;a.wall=0;want=0;a.lock=.12;return
     }
    }else want=0
    a.vy+=((a.wallTime<.22?6:dir===a.wall?46:92)-a.vy)*(1-exp(-dt*11))
    if(catchEdge(w,a.wall))return
    const was=a.y;a.y+=a.vy*dt
    const f=below(a.x,was,a.x,a.y);if(f)land(f)
    return
   }
   const ground=a.mode==='ground'
   if(!ground&&a.wallGrace&&a.pressed<motion.buffer&&!down){kick(a.kickFrom);return}
   if(dir&&!a.lock||ground)a.kicked=false
   a.vx=motion.drive(a,dt,a.vx,dir,ground,a.lock,a.kicked,a,emit)
   if(ground){
    if(a.pressed<motion.buffer){jump();return}
    if(on.ground?.(dt))return
    const from=a.x
    a.x+=a.vx*dt;side()
    a.stride=motion.walk(a,a.stride,a.x-from,dt,a,emit,A,.18)
    if(!motion.onWalk(a.x,a.on)){drop();a.air=0;a.coyote=0;return}
    a.y=at(a.on,a.x);return
   }
   if(a.coyote<motion.grace&&a.pressed<motion.buffer){jump();return}
   if(!a.holding&&!a.cut&&a.vy<0){a.vy=motion.trim(a.vy);a.cut=true}
   if(!on.lift?.(dt))a.vy=min(790,a.vy+G*(abs(a.vy)<85&&a.holding?.62:a.vy>0?1.12:1)*dt)
   if(a.spin)a.spin=min(1,a.spin+dt/.52)
   if(a.spin===1)a.spin=0
   if(on.air?.(dt,dir))return
   const ox=a.x,oy=a.y
   a.x+=a.vx*dt
   const w=side()
   a.y+=a.vy*dt
   if(a.vy>=0){
    if(on.meet?.(ox,oy))return
    const f=below(ox,oy,a.x,a.y);if(f){land(f);return}
   }else bump(oy)
   if(w){
    const q=w.l>a.x?1:-1
    if(!down&&catchEdge(w,q))return
    if(!down&&a.vy>-300&&a.y-TALL*.35<w.b&&a.y-14>w.t&&dir!==-q&&!a.arrived&&!w.slick){
     Object.assign(a,{mode:'wall',wall:q,wallOf:w,wallTime:0,vy:min(a.vy,60)*.3,vx:0,cut:true,spin:0});want=0
     emit('wall',a.x+q*HALF,a.y-34,{side:q});A.fx('step',.3)
    }
   }
   // Too low, or a long way down with nothing under him
   if(a.vy<=0)high=a.y
   if(a.y>min(H-60,a.camp.y+deep)||a.vy>300&&a.y>high+320&&surface(a.x,a.y,a.y+560)==null)fall()
  }
  function hint(name,text,ms=5200){
   if(told[name]||S.discover[id]?.told?.[name])return
   told[name]=true;keep({told:{...S.discover[id]?.told,[name]:true}});A.toast(text,ms)
  }
  function traverse(s,v,api,dt,held){
   if(!dt)return true
   S=s;A=api;a.x=s.p.x;a.y=s.p.y
   const axis=d=>held.has('arrow'+d)||held.has(s.keys[d])
   const dir=clamp(+axis('right')-+axis('left')+touch,-1,1),down=axis('down')
   carry=min(carry+dt*PACE,.078)
   while(carry>=STEP){carry-=STEP;step(STEP,dir,down)}
   sync(s);a.best=max(a.best,height())
   cam.follow(dt,a,on.viewMode?.()??a.mode,a.vy,s.calm,on.eye?.(),on.haste?.())
   const finger=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
   if(finger&&!turned&&a.clock>9&&a.mode==='ground'){turned=true;if(matchMedia('(orientation:portrait)').matches)A.toast('There is more to see with the phone on its side.',5200)}
   if(on.after?.(finger?'▲':'Space',dir))return true
   v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:s.p.dir,calm:s.calm}
   v.pet={t:v.t,pose:'stand',dir:s.dog.dir}
   listen(s)
   on.scene()?.advance?.(dt,s,on.look(),events);events=[]
   return true
  }
  const c0=camps[0],room={title:def.title,climb:true,art:'icefall',outside:true,width:W,height:H,
   needs:[],arrival:[c0.x,c0.y,'right'],bounds:[14,200,W-14,H],
   trail:{point:(x,y)=>({x:clamp(x,14,W-14),y:clamp(y??c0.y,200,H)}),contains:()=>true,route:(p,q)=>[q],cross:()=>[c0.y,10],pace:()=>1},
   describe:on.describe,key:input.key,resetInput:input.reset,traverse,viewX:cam.left,viewY,viewpoint:()=>false,touch:()=>true,
   landscape:(g,art,s,v)=>on.scene()?.landscape(g,s,v,on.look(),viewY()),
   actors:(g,s,v)=>{on.scene()?.actors(g,s,v,on.look(),viewY());return true}}
  Discover.add({rooms:{[id]:room},enter})
  return {a,camps,lamps,surface,emit,press,release,enter,leave,drop,land,fall,side,bump,below,hint,onward:()=>A.go(next(id)),fx:(...x)=>A.fx(...x),summit}
 }
 return {next,trailhead,lantern,motion,place,at,walk,chime,rush,encounter,clamp,mix,ease,HALF,TALL,HAND,G,RUN,JUMP,camera}
})()
