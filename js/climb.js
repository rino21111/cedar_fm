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
  // there, and the last lantern of Summit Ridge is still short of the peak.
  const visited=id=>d.visits?.includes(id)
  if(d.crown?.topped&&visited('crest'))return 'crest'
  return route.findLast(id=>Discover.rooms[id]?.climb&&visited(id))
 }
 function trailhead(s){
  const last=lastStop(s)
  if(last==='crest'&&s.discover.upperLine)return 'lanternwood'
  return last||'lanternwood'
 }
 function lantern(s,from,camps,lit,moved){
  const saved=s.discover[s.room]
  // Coming back, from home or in the gondola, can mean standing at the last
  // lantern before the exit. Replaying a finished leg starts at its foot, and
  // an unfinished one never does.
  const back=from==='station'||window.Upperline?.riding===s.room&&lastStop(s)===s.room
  const replay=back?lastStop(s)==='crest':from&&saved?.topped
  if(replay&&saved)saved.home=0
  let i=Number.isInteger(saved?.home)&&camps[saved.home]?saved.home:0
  // Nobody who saved at a lantern that has since gone loses ground by it.
  if(moved?.[i])i=moved[i]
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
  let x=0,y=0,ledge=0,center=null,prev=0,lead=0,calm=false,mode='',pace=0
  const start=(p,eye=325)=>{
   x=p.x;ledge=p.y;y=clamp(ledge-eye,-sky,H-VIEW)
   center=null;lead=pace=0
  }
  function follow(dt,p,state,vy,reduced,eye=325,haste=5){
   x=p.x;mode=state;calm=reduced
   if(mode!=='air')ledge=p.y
   const drop=max(0,p.y-ledge)
   const look=calm?0:min(75,drop*.65,max(0,vy*.11))
   const focus=clamp(ledge,p.y-14,p.y+(calm?115:88))+look
   const rate=mode==='tug'||mode==='leap'?16:drop>14||mode==='ride'?10:haste+1
   // A new ledge sets the view moving over a few frames, not all in one.
   // It slows down as it always has, so it never runs past the ledge.
   const want=(clamp(focus-eye,-sky,H-VIEW)-y)*(1-exp(-rate*dt))/max(dt,.001)
   if(pace*want<0)pace=0
   pace=abs(want)>abs(pace)?mix(pace,want,1-exp(-15*dt)):want
   y+=pace*dt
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
 // How far he drops before anyone gives up on him, and how much of the
 // mountain is in the picture below him while he does.
 const DROP=352,SIGHT=369
 function place(def){
  const {id,W,H,paths,walls,on}=def,summit=def.camps.length-1,bottom=def.bottom??H-60
  // `a` is him, and everything the painter needs to know about him.
  const a={x:0,y:0,vx:0,vy:0,mode:'ground',face:1,clock:0,air:0,coyote:9,pressed:9,holding:false,cut:false,lock:0,on:null,wall:0,wallTime:0,wallOf:null,mantle:null,tug:null,
   stride:0,landed:9,impact:0,spin:0,home:0,rest:0,best:0,winded:0,falls:0,shake:0,arrived:0,camp:null,wind:.5,rim:'#ffdca0',dir:0}
  let S,A,high=0,foot=0,want=0,carry=0,pad=null,touch=0,events=[],told={}
  // He runs in from the edge of the picture and off the far side of it.
  // `quiet` keeps the first hint back until the name of the place has gone.
  let inward=0,outward=0,gone=0,quiet=0
  // Falls in a row from one lantern. Every third brings that ledge's hint back.
  let slips=0,slipped=-1,again=false,said=0
  const emit=(type,x,y,more)=>events.push({type,x,y,...more})
  const extra=()=>on.walks?.()??[]
  function surface(x,y0,y1){
   let best=null
   for(const p of [...paths,...extra()])if(!(p.age<0)&&x>=p.l&&x<=p.r){const y=at(p,x);if(y>=y0&&y<=y1&&(best==null||y<best))best=y}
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
   Object.assign(a,{air:0,winded:0,wallOf:null,wallTime:0,coyote:9,lock:0,kicked:false,cut:false,stride:0,impact:0})
   Object.assign(a,{mode:'ground',on:under[a.home],x:c.x,y:c.y,vx:0,vy:0,face:c.face,spin:0,landed:9,mantle:null,tug:null,wall:0,shake:0})
  }
  function enter(s,api,from){
   pad?.remove();pad=null;input.reset();inward=outward=gone=quiet=0
   rush(0)
   if(s.room!==id){
    // The next stop can be home. Release this room's large painted
    // layers, and any painted ahead of a climb he then turned back from.
    if(from===id||next(s.room)!==id)on.scene()?.drop?.()
    return
   }
   S=s;A=api
   // Retry a missed download once on a return visit, never every frame.
   if(encounters[id])encounters[id].failed=false
   a.home=lantern(s,from,camps,lit,def.moved)
   a.rest=a.home
   Object.assign(a,{clock:0,falls:0,holding:false,pressed:9,arrived:a.home===summit?20:0});events=[];told={};touch=0;carry=0
   on.reset?.(true);settle();a.best=height()
   if(from&&!a.home&&!s.calm){
    const w=under[0],c=camps[0],left=c.x<W/2
    inward=left?1:-1;a.face=inward;quiet=2.9
    a.x=left?max(w.l,-12):min(w.r,W+12);a.y=at(w,a.x)
   }
   sync(s);cam.start(a,on.eye?.())
   pad=window.Windward?.pad({...input,turn:d=>{touch=d}},def.button,id)
   on.scene()?.begin?.()
  }
  function press(){a.pressed=0;a.holding=true}
  function release(){a.holding=false}
  const input=motion.input(press,release,()=>{pad?.cancelTouches();touch=0;a.pressed=9})
  function keep(more){S.discover[id]={...S.discover[id],...more}}
  function leave(power){motion.reset(a);a.launch=1;Object.assign(a,{mode:'air',on:null,kicked:false,vy:-power,air:0,coyote:9,pressed:9,cut:false,landed:9,spin:0});A.fx('cloth',.3)}
  function jump(){
   leave(on.takeoff?.()??JUMP)
   // A bough lets go of him all at once. Nothing is left to hold back.
   if(a.sprung){a.cut=true;a.sprung=false;emit('spring',a.x,a.y)}
   emit('jump',a.x,a.y)
  }
  function kick(q){
   a.vx=-q*345;a.face=-q;a.lock=.17
   emit('kick',a.x+q*HALF,a.y-16,{side:q});leave(585)
   a.wall=0;a.kicked=true;a.launch=0;a.kick=1;A.fx('step',.4)
  }
  function drop(){Object.assign(a,{mode:'air',on:null,vy:0,air:.2,cut:true});high=a.y}
  function land(p){
   motion.reset(a)
   a.impact=clamp((a.vy-120)/620)
   // A long drop takes the wind out of him for a moment. A bough gives.
   a.heavy=a.y>high+DROP&&p.kind!=='bough'
   a.winded=a.heavy?.32:0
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
   if(slipped!==a.home){slipped=a.home;slips=0;again=false}
   if(++slips%3===0)again=true
   a.falls++;Object.assign(a,{tug:{x:a.x,y:a.y,q:0},mode:'tug',vx:0,vy:0,spin:0,on:null})
   on.fall?.();emit('fall',a.x,a.y);A.fx('cloth',.5)
  }
  function below(ox,oy,x,y){
   let pick=null,top=1e9
   for(const p of [...paths,...extra()]){
    if(p.age<0||!motion.onWalk(x,p))continue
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
   if(!inward&&!outward)a.x=clamp(a.x,14,W-14)
   if(a.mode==='ground'&&a.on?.ground)return null
   const w=walls.find(w=>a.x+HALF>=w.l&&a.x-HALF<=w.r&&a.y-3>w.t&&a.y-TALL+3<w.b)
   if(!w)return null
   const l=a.x+HALF-w.l,r=w.r-a.x+HALF
   if(w.r>W-14&&l>34){
    // This pillar runs off the picture. Down on top of it, he slides off
    // the near side. The far one would put him out of sight.
    a.x-=5;a.vx=min(a.vx,0);return null
   }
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
   if(outward)dir=outward
   else if(inward){
    if(dir||down||a.pressed<motion.buffer||(camps[0].x-a.x)*inward<34){
     // Whoever takes over early starts from inside the picture.
     inward=0;a.x=clamp(a.x,14,W-14)
    }else dir=inward
   }
   a.winded=max(0,a.winded-dt);if(a.winded)dir=0
   for(const k of ['clock','air','coyote','pressed','landed','wallTime'])a[k]+=dt
   motion.tick(a,dt)
   if(a.mode!=='air')high=foot=a.y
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
   const pace=motion.drive(a,dt,a.vx,dir,ground,a.lock,a.kicked,a,emit),hold=ground?a.on?.grip??1:1
   a.vx=hold<1?mix(a.vx,pace,hold):pace
   if(ground){
    if(a.pressed<motion.buffer){jump();return}
    if(on.ground?.(dt))return
    const from=a.x
    a.x+=a.vx*dt;side()
    a.stride=motion.walk(a,a.stride,a.x-from,dt,a,emit,A,.18)
    if(!motion.onWalk(a.x,a.on)&&!outward){drop();a.air=0;a.coyote=0;return}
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
    if(!down&&a.vy>-300&&a.y-TALL*.35<w.b&&a.y-14>w.t&&dir!==-q&&!a.arrived&&!w.slick&&!a.knock){
     Object.assign(a,{mode:'wall',wall:q,wallOf:w,wallTime:0,vy:min(a.vy,60)*.3,vx:0,cut:true,spin:0});want=0
     emit('wall',a.x+q*HALF,a.y-34,{side:q});A.fx('step',.3)
    }
   }
   if(a.vy<=0)high=a.y
   if(a.y>bottom||a.vy>0&&lost())fall()
  }
  // How long until he has dropped this far
  function until(d){
   const g=G*1.12,v=max(0,a.vy),q=(790-v)/g,near=v*q+g*q*q/2
   return d<near?(Math.sqrt(v*v+2*g*d)-v)/g:q+(d-near)/790
  }
  // A lantern takes him back only when there is nothing left to come down on.
  // Above it, any ledge or crack he could still steer to will do. Below it, or
  // below wherever he jumped from if that is lower, only ground that is in the
  // picture and right under his boots. Never so far down that climbing back to
  // the lantern would cost him more than the fall did.
  function lost(){
   if(a.y<high+DROP)return false
   const base=max(a.camp.y,foot)+60,under=a.y>base
   for(const p of [...paths,...extra(),...(on.holds??[])]){
    if(p.age<0||under&&p.seam)continue
    const y=at(p,clamp(a.x,p.l,p.r)),d=y-a.y
    if(d<-4||(under?d>SIGHT||y>a.camp.y+DROP:y>base))continue
    const t=until(max(0,d)),x=a.x+a.vx*t,far=under?18:RUN*t+18
    if((under?x:a.x)>p.l-far&&(under?x:a.x)<p.r+far)return false
   }
   return true
  }
  function hint(name,text,ms=5200){
   if(a.clock<quiet)return
   if(told[name]||S.discover[id]?.told?.[name]){
    if(!again||a.mode!=='ground'||slipped!==a.home||a.clock-said<25)return
   }
   again=false;slips=0;said=a.clock;told[name]=true;keep({told:{...S.discover[id]?.told,[name]:true}});A.toast(text,ms)
  }
  function traverse(s,v,api,dt,held){
   if(!dt)return true
   S=s;A=api;a.x=s.p.x;a.y=s.p.y
   const axis=d=>held.has('arrow'+d)||held.has(s.keys[d])
   const dir=clamp(+axis('right')-+axis('left')+touch,-1,1),down=axis('down')
   carry=min(carry+dt*PACE,.078)
   while(carry>=STEP){carry-=STEP;step(STEP,dir,down)}
   // The way on is shut. Hand him back.
   if(outward&&(gone+=dt)>2.5){outward=gone=0;a.x=clamp(a.x,14,W-14)}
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
  function onward(d){
   if(outward)return
   outward=d;gone=0
   const to=next(id),p=Discover.rooms[to]?.climb?null:Discover.rooms[to]?.trail
   // On the open trail he comes in walking as well.
   if(p&&A.through)A.through(to,62,p.cross(62)[0],'right')
   else A.go(to)
  }
  return {a,camps,lamps,surface,emit,press,release,enter,leave,drop,land,fall,side,bump,below,hint,onward,fx:(...x)=>A.fx(...x),summit}
 }
 // Climbers share a physical reach, hand traverse, mantle and pendulum.
 // A route supplies its own rock profile and where to set protection.
 function pitch(def){
  const {id,W,H,WEST=0,FACE=0,POOL=0,camps,walls=[],spray=[],exit=1}=def
  const wall=id==='weepingstair'
  const scene=()=>window[id[0].toUpperCase()+id.slice(1)+'Scene']
  const paths=def.paths||def.ledges.map(([name,line,kind,more])=>walk(line,{name,kind,...more}))
  const seams=def.seams||(def.cracks||[]).map(([name,x,y,r,dy=0])=>walk(
   [[x,y],[mix(x,r,.55),y+dy*.5-2],[r,y+dy]],{name,seam:true}))
  const ropes=(def.ropes||[]).map(([x,y,len,dir,style])=>({x,y,len,dir,style,angle:0,speed:0,away:0}))
  const snow=paths.filter(p=>p.kind==='snow')
  for(const p of snow)p.age=0
  function current(j,y){
   const h=clamp((j.base-y)/(j.base-j.top))
   return j.bend?j.x+j.bend*sin(h*PI)-22*h:j.x
  }
  // Some of the water only comes in pulses, and the draught comes with it.
  const rises=j=>!j.beat||MountainGround.beat(j,a.clock).on
  let sling=null,draft=null,blown=0,free=0
  const handLines=[...paths,...seams]
  let grip,releaseAge,launch,wet,ground
  const route=Climb.place({
   id,title:def.title,W,H,paths,walls,camps,bottom:wall?POOL+1281:H-60,lamps:def.lamps,moved:def.moved,memory:def.memory,
   button:'Jump and reach. Move along a crack, then jump again.',
   on:{scene,look,reset,tick,air,after,holds:seams,takeoff:()=>ground.takeoff(a.on,612),
    lift:updraft,modes:{hang,pull,swing},fall:reset,land:p=>{launch=null;free=0;ground.land(p)},
    eye:()=>331+(draft?22:0),haste:()=>6,viewMode:()=>draft?'ride':a.mode,
    describe:()=>a.arrived?def.arrival||'Over the rim.':def.description}
  })
  Object.assign(Discover.rooms[id],{art:'timberline',directArt:true,refineForeground:true,
   prepare:s=>scene().prepare(s)})
  const {a,emit}=route
  Object.assign(a,{rim:'#ffe2a1',wind:.4})
  // Whatever he was on or holding, he is off it now.
  function lose(){
   if(sling){sling.a.away=.62;sling=a.line=null}
   draft=null;grip=launch=a.pose=null;releaseAge=9;free=0;a.wall=0
   route.drop()
  }
  function carry(p,dx){
   a.x+=dx
   if(grip?.p===p){grip.x+=dx;grip.ox+=dx;if(grip.tx!=null)grip.tx+=dx}
  }
  ground=MountainGround.make({def,paths,a,held:()=>grip?.p,lose,carry,emit,fx:(...x)=>route.fx(...x)})
  // A pendulum with an initial push from the run-up. Keep swinging hands
  // free of the rock. Pump in the direction of travel or wait for a return.
  function ropesTick(dt){
   for(const r of ropes){
    r.away=max(0,r.away-dt)
    if(sling?.a===r)continue
    // Open to the wind above the treeline. The same oscillation drives
    // both the visible knot and the catch test. Let go and it settles
    // back into the wind from whatever position the rider left it.
    if(r.style==='wind'){
     const frequency=2.22,wind=.44*frequency*Math.cos(a.clock*frequency)
     r.speed+=dt*(3*(wind-r.speed)-frequency*frequency*r.angle)
    }else r.speed+=(-1300/r.len*sin(r.angle)-r.speed*4.4)*dt
    r.angle+=r.speed*dt
   }
  }
  function ropeGrab(){
   if(!a.holding||a.vy< -405||a.vy>525)return false
   for(const r of ropes){
    if(r.away)continue
    // Measure along the actual moving strand. A hand reaches the knots
    // near its end, never the higher, unmarked part of the line.
    const dx=a.x-r.x,dy=a.y-55-r.y,ux=sin(r.angle),uy=Math.cos(r.angle)
    const gripDist=clamp(dx*ux+dy*uy,r.len-77,r.len)
    if(Math.hypot(dx-gripDist*ux,dy-gripDist*uy)>35)continue
    const len=clamp(Math.hypot(dx,dy+26)-28,r.len-77,r.len)
    const angle=Math.atan2(dx,a.y-29-r.y)
    const speed=a.vx*Math.cos(angle)-a.vy*sin(angle)+(r.style==='wind'?r.speed*len*.24:0)
    const dir=Math.sign(speed)||r.dir
    r.angle=angle;r.speed=dir*clamp(abs(speed)*1.24,286,430)/len
    a.line=sling={a:r,len,age:0,side:dir,ox:a.x,oy:a.y}
    free=0;a.mode='swing';a.face=dir;a.pressed=9;a.pose=grip=launch=null
    motion.reset(a)
    emit('rope',a.x,a.y-55);route.fx('cloth',.5)
    return true
   }
  }
  function swing(dt,dir,down){
   const {a:r,len}=sling
   sling.age+=dt
   // Ease out near the top of a pumped swing. A natural turning point
   // gives the player time to choose the high line without a hard bounce.
   const arc=abs(r.angle),pump=dir&&r.speed*dir>0?595:235
   const restoring=1460*sin(r.angle)+Math.sign(r.angle)*max(0,arc-.88)**2*14700
   r.speed+=dt*((pump*dir*clamp(1.4-arc)-restoring)/len-.3*r.speed)
   r.angle+=r.speed*dt
   const dx=sin(r.angle),dy=Math.cos(r.angle)
   const take=ease(sling.age/.075)
   a.x=mix(sling.ox,r.x+dx*(len+28),take)
   a.y=mix(sling.oy,r.y+dy*(len+28)+29,take)
   a.vx=dy*r.speed*(len+28);a.vy=-dx*r.speed*(len+28)
   if(abs(a.vx)>65)sling.side=Math.sign(a.vx)
   a.face=sling.side
   if(sling.age<.08||!down&&a.pressed>=motion.buffer)return
   const side=dir||a.face
   r.away=.62;sling=a.line=null
   free=.85
   if(down){a.vx*=.55;route.drop();return}
   // You can cut back on a late release. Banking at the right time
   // carries more horizontal speed and gives a little extra height.
   const impulse=clamp(a.vx*side,0,455)
   const angle=r.angle*side
   const lift=clamp((angle-.14)/(r.style!=='wind'?.69:.81))*clamp(1+a.vx*side/300)
   const reach=clamp((angle-.54)/.58)
   const returning=a.vx*side<0
   a.face=side
   a.vx=returning?a.vx*.8+side*68:side*(230+impulse*.53)*mix(.48,1,lift)
   route.leave((592+clamp(-a.vy*.49+reach*72,-91,178))*mix(.30,1,lift))
   a.cut=a.kicked=true;a.kick=1;a.launch=0
   emit('kick',a.x,a.y-43,{side})
  }
  // The wind at the foot of a fall rolls back up with the spray.
  // Holding jump rides it, steering out of the column ends it early.
  function updraft(dt){
   blown=max(0,blown-dt)
   if(!a.holding||blown)return false
   const j=spray.find(j=>rises(j)&&abs(a.x-current(j,a.y))<j.r&&a.y>=j.top&&a.y<j.base+26)
   if(!j)return false
   if(!draft&&a.vy<380){
    a.charge=0;draft=j;emit('spray',a.x,a.y)
   }
   if(draft!==j)return false
   // A glancing pass gives a small lift. Ride the bright core to the
   // crest to convert the whole pitch into one sweeping jump.
   const core=clamp((1-abs(a.x-current(j,a.y))/j.r)*1.8)
   a.charge=clamp(a.charge+dt*core*2.65)
   a.vy+=(-430-110*core-a.vy)*(1-Math.exp(-dt*11))
   a.wet=!j.dry
   return true
  }
  function reset(){
   sling=draft=a.line=null;blown=free=a.charge=0
   for(const p of snow)p.age=0
   for(const r of ropes)r.angle=r.speed=r.away=0
   grip=launch=a.pose=null;releaseAge=9;wet=0;a.wet=a.rising=false
   ground.reset()
  }
  function tick(dt){
   free=max(0,free-dt)
   ropesTick(dt)
   ground.tick(dt)
   for(const p of snow){
    if(p.age<0){p.age=min(0,p.age+dt);continue}
    if(!p.age&&a.on!==p)continue
    p.age+=dt
    if(p.age>=.8){
     p.age=-2.6;emit('break',(p.l+p.r)/2,at(p,(p.l+p.r)/2),{p})
     if(a.on===p||grip?.p===p){
      grip=a.pose=launch=null;route.drop();releaseAge=9
     }
    }
   }
   if(draft&&(!a.holding||a.mode!=='air'||!rises(draft)||a.y<=draft.top||abs(a.x-current(draft,a.y))>=draft.r)){
    if(a.mode==='air'&&a.vy<0){
     const crest=a.y<=draft.top
     const power=crest?a.charge:0
     if(crest)a.vy=min(a.vy,-mix(545,draft.jet,power))
     a.cut=true;free=.72;a.launch=power
     a.vx*=1.11
     emit('burst',a.x,a.y,{power})
    }
    a.charge=0
    draft=null;blown=.4
   }
   releaseAge=a.holding?0:releaseAge+dt
   a.pose=null
   wet=max(0,wet-dt)
   const x=a.x-WEST,y=a.y-FACE
   a.wet=!!draft&&!draft.dry||wall&&x>68&&(y>405&&y<1290&&x<367||y>1440&&y<3330&&x<340)
   a.rising=!!draft
   if(a.wet)wet=.6
  }
  // A lip above the boots within arm's reach. Air steering sets which
  // edge a hand can touch. No homing or steering toward a chosen route.
  function air(){
   if(a.knock)return false
   if(ropeGrab())return true
   if(draft)return false
   // The boots can pass a flake on the way up. If jump was held
   // through the push, lifting a thumb at the apex should still let the
   // hands take the weight on the way back down. Short hops stay short.
   // The time spent in a column can exceed the entire normal jump.
   // Measure the extra reach from the exit, not from the takeoff below.
   const committed=free||a.air<.65&&(launch||a.air-releaseAge>=.22)
   if(a.vy< -290||releaseAge>.17&&!committed)return
   const hand=a.x+a.face*11
   let best=null,score=100
   for(const p of handLines){
    if(p.age<0||hand<p.l-11||hand>p.r+11)continue
    const x=clamp(hand,p.l+2,p.r-2),y=at(p,x),d=a.y-y
    if(d>62||d<6)continue
    if(launch===p&&a.air<.48)continue
    // If the feet will clear the break, let the whole body pass it
    // cleanly. Reach once, on the way back down.
    if(a.vy<0&&d-a.vy*a.vy/3300<(p.seam?24:4))continue
    const cost=abs(d-39)+abs(hand-x)*.8
    if(cost<score){score=cost;best={p,x,y,d}}
   }
   if(!best)return
   const {p,x,y,d}=best,side=a.face
   const pose={kind:'reach',side,x,y,l:p.l,r:p.r,q:clamp(1-(d-39)/25)*clamp((d-6)/18)}
   a.pose=pose
   if(a.vy<0||d>45||p.seam&&d<24)return
   const speed=clamp(a.vx*side/Climb.RUN)
   const vault=p.seam?0:speed*clamp((48-d)/30)
   grip={p,x,y,side,vault,time:0,rest:p.seam?39:min(39,d+6),ox:a.x,oy:a.y,vx:a.vx}
   free=0;a.mode='hang';a.vx=a.vy=0;a.coyote=9;a.kicked=false;a.lock=0
   // If the next press was a fraction early, let the catch absorb the
   // weight before it springs. A continuing hold never chains jumps.
   a.pressed=a.pressed<motion.buffer?0:9
   motion.reset(a)
   emit('grab',x,y,{side});route.fx('cloth',.48)
   a.pose={...pose,kind:'hang',q:0}
   return true
  }
  function pose(kind,q){
   const {x,y,p,side}=grip
   return {kind,q,x,y,side,l:p.l,r:p.r}
  }
  function hang(dt,dir,down){
   const g=grip,{p,side}=g
   a.face=side;g.time+=dt
   const q=clamp(g.time/(.158-.09*g.vault))
   if(q>.6){
    const prev=g.x,drive=dir*147-a.vx
    g.x=clamp(g.x+(a.vx+clamp(drive,-dt*2130,dt*2130))*dt,p.l+2,p.r-2)
    a.vx=(g.x-prev)/dt;g.y=at(p,g.x)
   }
   const target=g.x-side*11
   a.x=mix(g.ox,target,ease(q))+g.vx*.009*sin(q*PI)
   a.y=mix(g.oy,g.y+g.rest,ease(q))+sin(q*PI)*(3-2*g.vault)
   a.pose=pose('hang',q)
   if(q<.65)return
   if(down){launch=p;route.drop();grip=a.pose=null;releaseAge=9;return}
   const tapped=a.pressed<motion.buffer
   // Keep running over a shallow lip even if the jump button was
   // released on approach. A deep catch still lets the player hang.
   const over=q===1&&(a.holding||launch||dir===side&&g.vault>.35)
   if(!p.seam&&(tapped||over||dir===side&&g.time>.25)){
    g.time=0;g.ox=a.x;g.oy=a.y;g.tx=clamp(g.x+side*(10+10*g.vault),p.l+7,p.r-7)
    a.vx=0;a.pressed=9;a.mode='pull'
    route.fx('cloth',.28)
   }else if(p.seam&&tapped){
    launch=p;grip=null;a.face=dir||side
    // Pushing off a hold commits the legs. A tap gets the same spring
    // as a long press, leaving the other thumb free to steer the catch.
    a.vx=dir*(174+min(74,max(0,a.vx*dir)*.52));route.leave(675);a.cut=true
    emit('kick',g.x,g.y,{side})
   }
  }
  function pull(dt,dir){
   const g=grip
   a.face=g.side
   const q=clamp((g.time+=dt)/(.265-.106*g.vault))
   a.pose=pose('pull',q)
   const flow=dir===g.side?g.vault:0
   a.y=mix(g.oy,at(g.p,g.tx),ease(q*1.2))-3*sin(q*PI)
   a.x=mix(g.ox,g.tx,mix(ease((q-.16)/.84),q*q,flow))
   // A second, deliberate tap during the pull is a push off the lip.
   // Holding the first jump still ends with both boots on the rock.
   if(a.pressed<motion.buffer)g.spring=true
   if(q===1){
    a.vx=dir*mix(144,Climb.RUN,flow);route.land(g.p)
    a.impact=.12;grip=a.pose=null
    if(g.spring){
     route.leave(612);a.cut=!a.holding;emit('jump',a.x,a.y)
    }
   }
  }
  function after(b,dir){
   if(wall)return wallHints(b,dir)
   const name=a.on?.name
   const hint=def.hints?.[name]
   if(hint&&a.landed>.1)route.hint('route-'+name,hint.replaceAll('{jump}',b),4300)
   if(a.mode==='swing'&&sling.age>1.1)route.hint('rope-jump','Lean into the swing. Press '+b+' again to leap.',3600)
   if(a.mode==='hang'&&grip.p.seam&&grip.time>.44)route.hint('reach','Move along the crack. Press '+b+' to push off.',4600)
   if(a.mode==='hang'&&!grip.p.seam&&grip.time>.8)route.hint('mantle','Hold '+b+' to pull up.',3200)
   if(a.arrived&&a.mode==='ground'&&dir===exit&&(exit>0?a.x>=W-36:a.x<=36)){
    route.onward(exit);return true
   }
  }
  function wallHints(b,dir){
   const dist=abs(a.x-WEST-239)
   Climb.rush(.12+.26*clamp(1-dist/560)+.08*wet,1200+1400*clamp(1-dist/600))
   if(a.on&&['anchor','launch','arches'].includes(a.on.name)&&a.landed>.09)route.hint('line','Hold '+b+' to catch the rope. Jump again to let go.',4400)
   if(a.on?.name==='anchor'&&a.falls&&a.landed>.3)route.hint('arc','Let the rope carry you up before you leap.',3600)
   if(a.mode==='swing'&&sling.age>1.45)route.hint('sling','Steer into the swing. Tap '+b+' to leap off.',3600)
   if(a.on&&a.landed>.1&&(a.on.name==='spray'||a.on.name==='rowan'&&a.x<1050))route.hint('spray','Where the leaves rise, hold '+b+' to ride the spray.',3900)
   if(a.on?.name==='approach'&&a.landed>.65)route.hint('curl','Follow the leaves. The mist curls back to the left.',3800)
   if(a.on?.name==='falls'&&a.landed>2.6)route.hint('run','Take a run at the gap. Jump from the very edge.',3400)
   if(a.on?.name==='base'&&a.landed>.16)route.hint('granite',`Hold ${b} to reach the pale crack above.`,3900)
   if(a.mode==='hang'&&grip.p.seam&&grip.time>.45)route.hint('hands',`Move along the crack. Press ${b} again to spring up.`,4650)
   if(a.mode==='hang'&&!grip.p.seam&&grip.time>.85)route.hint('pull',`Hold ${b} to pull up.`,3300)
   if(a.arrived&&a.on?.name==='rim'&&a.x>1548&&dir>0){route.onward(1);return true}
   if(a.arrived>4&&a.on?.name==='rim')route.hint('tarn','Blue Tarn is just over the rim.',3900)

  }
  function look(){
   if(a.mode==='wall')a.pose={kind:'brace',side:a.wall,x:a.x+11*a.wall,y:a.y-29,q:clamp(a.wallTime/.14)}
   return a
  }
  return {id,W,H,WEST,FACE,POOL,paths,ropes,spray,current,seams,walls,exit,ground,camps:route.camps,lamps:route.lamps,surface:route.surface,look,press:route.press,release:route.release,enter:route.enter}
  }
 return {route,next,trailhead,lantern,motion,place,pitch,at,walk,chime,rush,encounter,clamp,mix,ease,HALF,TALL,HAND,G,RUN,JUMP,camera}
})()
