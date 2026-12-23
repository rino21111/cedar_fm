/* Windward Ridge. The top of the tram is where the mountain starts.
   Run, jump and catch an edge with your hands. Ride the gusts and swing
   from the red ropes. A slip only ever costs the last few moves: the rope
   brings you back to the ledge where you last stood by a cairn.
   Units are the 1620-wide room. Feet are at s.p, as everywhere else. */
window.Windward=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,round,floor,sign,atan2,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const snap=SceneRaster.snap,seed=i=>abs(sin(i*531.7+77.1)*9713.3)%1
 const W=1620,H=1935,size=.6,tall=78,grip=57
 // left, right, height, and the cairn where the rope is tied, if any
 const ledges=[
  [0,442,1860,235],[503,646,1790],[743,896,1700],[1002,1128,1560],[1233,1620,1470,1330],
  [433,656,1290,560],[0,186,1040],[563,746,880,650],[1103,1286,560,1200],[1356,1620,420,1480]
 ].map(([l,r,y,cairn],i)=>({l,r,y,cairn,i}))
 const ropes=[[1088,1232,150],[818,1178,150],[905,618,152]].map(([x,y,length],i)=>({x,y,length,i,a:0,w:0}))
 // Warm air climbs these two gullies. l, r, bottom, top, offset in time
 const gusts=[{l:190,r:452,b:1330,t:690,o:0},{l:1000,r:1172,b:900,t:430,o:1.7}]
 const PERIOD=4,GUST=2.35
 const G=1500,JUMP=610,RUN=252,STEP=1/120
 let mode='ground',on=0,home=0,vx=0,vy=0,clock=0,air=0,since=9,pressed=9,holding=false,cut=false
 let rope=null,last=null,slip=0,free=0,hang=null,climb=null,tug=null,squash=0,stride=0,face=1,lean=0,yCam=H-540,steps=0
 let dust=[],pup=null,trail=[],top=false,told={},pad=null,touchDir=0,duck=false,falls=0
 const strength=(g,t=clock)=>{
  const q=((t+g.o)%PERIOD+PERIOD)%PERIOD
  return ease(q/.45)*ease((GUST-q)/.4)
 }
 const blowing=(x,y)=>{
  for(const g of gusts)if(x>g.l&&x<g.r&&y<g.b&&y>g.t)return strength(g)
  return 0
 }
 function save(s){s.discover.windward={...s.discover.windward,home}}
 function hint(s,api,key,text,ms=4200){
  const seen=s.discover.windward?.told||{}
  if(told[key]||seen[key])return
  told[key]=true
  s.discover.windward={...s.discover.windward,told:{...seen,[key]:true}}
  api.toast(text,ms)
 }
 function puff(x,y,n=6,force=1){
  for(let i=0;i<n;i++)dust.push({x:x+(i/n-.5)*20,y:y-1,vx:(i/n-.5)*110*force+(seed(i+clock)-.5)*30,vy:-seed(i+clock*7)*46*force,q:0,snow:i%3===0})
 }
 function stand(s,i){
  const a=ledges[i]
  mode='ground';on=i;vx=vy=0;rope=hang=climb=tug=null
  s.p.x=a.cairn??clamp(s.p.x,a.l+20,a.r-20);s.p.y=a.y
 }
 function enter(s,api,from){
  pad?.remove();pad=null
  if(s.room!=='windward')return
  const saved=s.discover.windward
  const above=from==='crest'||s.p.y<460&&from
  home=above?9:ledges[saved?.home]?saved.home:0
  if(from&&!above)home=0
  told={};dust=[];trail=[];clock=0;holding=false;pressed=9;since=9;touchDir=0;falls=0
  for(const r of ropes)r.a=r.w=0
  stand(s,home)
  if(above){s.p.x=1560;face=-1}else face=1
  pup={x:s.p.x-34*face,y:s.p.y,on:home,hop:null,dir:face,stride:0,run:false}
  yCam=goal(s)
  place(s)
  pad=controls(s)
 }
 const goal=s=>clamp(s.p.y-(mode==='air'&&vy>250?300:345),0,H-540)
 function place(s){
  Object.assign(s.dog,{room:'windward',x:pup.x,y:pup.y,bed:false,couch:false,dir:pup.dir<0?'left':'right'})
  s.p.dir=face<0?'left':'right';s.p.seat=null
 }
 // On glass: two arrows under the left thumb, one jump under the right.
 function controls(s){
  if(!document.body?.append||!document.querySelector)return null
  const root=document.createElement('div');root.id='windwardPad'
  const make=(name,text,label)=>{
   const b=document.createElement('button')
   b.type='button';b.className=name;b.textContent=text;b.setAttribute('aria-label',label);b.tabIndex=-1
   root.append(b);return b
  }
  const walk=document.createElement('div');walk.className='walk';root.append(walk)
  const left=make('left','◀','Left'),right=make('right','▶','Right');walk.append(left,right)
  const up=make('up','▲','Jump')
  const aim=e=>{
   const b=walk.getBoundingClientRect()
   touchDir=e.clientX<b.left+b.width/2?-1:1
   left.classList.toggle('on',touchDir<0);right.classList.toggle('on',touchDir>0)
  }
  const rest=()=>{touchDir=0;left.classList.remove('on');right.classList.remove('on')}
  walk.onpointerdown=e=>{e.preventDefault();walk.setPointerCapture(e.pointerId);aim(e)}
  walk.onpointermove=e=>{if(walk.hasPointerCapture(e.pointerId))aim(e)}
  walk.onpointerup=walk.onpointercancel=walk.onlostpointercapture=rest
  up.onpointerdown=e=>{e.preventDefault();up.setPointerCapture(e.pointerId);up.classList.add('on');press()}
  up.onpointerup=up.onpointercancel=()=>{up.classList.remove('on');holding=false}
  root.oncontextmenu=e=>e.preventDefault()
  document.querySelector('#game').append(root)
  return root
 }
 function press(){pressed=0;holding=true}
 const jumpKey=(k,s)=>k===' '||k==='arrowup'||k===s.keys.up||k==='enter'||k===s.keys.use
 let keys=null
 function key(k,e,s){
  keys=s.keys
  if(jumpKey(k,s)){if(!e.repeat)press();return true}
  if(k===s.keys.call)return true
  return false
 }
 function lift(e){if(keys&&jumpKey(e.key.toLowerCase(),{keys}))holding=false}
 window.addEventListener?.('keyup',lift)
 window.addEventListener?.('blur',()=>{holding=false;touchDir=0})
 function takeoff(api,power=JUMP){
  mode='air';vy=-power;air=0;since=9;pressed=9;cut=false;squash=-.16
  api.fx('cloth',.3)
 }
 function land(i,s,api){
  const a=ledges[i],hard=vy>560
  mode='ground';on=i;s.p.y=a.y;since=0;squash=clamp(vy/2600,.06,.24);vy=0;rope=null
  api.fx('step',hard?.75:.5,clamp((s.p.x-810)/1000,-.4,.4))
  puff(s.p.x,a.y,hard?9:5,hard?1.4:.8)
  if(a.cairn!=null&&i!==home&&(a.y<ledges[home].y||i===0)){
   home=i;save(s);api.save();api.fx('peg',.45)
  }
  if(i===9&&!top){
   top=true
   if(!s.discover.windward?.topped){
    s.discover.windward={...s.discover.windward,topped:true}
    Journal.remember?.(s,'windward','We came up the windward side. He was at every ledge before I had my breath back.')
   }
   api.toast('Bellweather Peak is just ahead.',3200);api.save()
  }
 }
 function fall(s,api){
  // The rope comes tight. Nothing is lost but the last few moves.
  const a=ledges[home]
  falls++
  tug={x:s.p.x,y:s.p.y,q:0,tx:a.cairn??a.l+40,ty:a.y}
  mode='tug';vx=vy=0;rope=null
  api.fx('cloth',.7);api.fx('tag',.4)
 }
 function step(dt,dir,down,s,api){
  const p=s.p
  clock+=dt;air+=dt;since+=dt;pressed+=dt;free=max(0,free-dt)
  if(dir)face=dir
  for(const r of ropes){
   if(rope===r)continue
   r.w+=(-G*.45/r.length*sin(r.a)-r.w*1.1)*dt;r.a+=r.w*dt
  }
  if(mode==='tug'){
   tug.q+=dt/.82
   const u=ease(tug.q)
   p.x=mix(tug.x,tug.tx,u);p.y=mix(tug.y,tug.ty,u)-sin(u*PI)*36
   if(tug.q>=1){vy=200;p.x=tug.tx;land(home,s,api)}
   return
  }
  if(mode==='climb'){
   // Elbows over the lip, a knee, then up.
   climb.q+=dt/.27
   const u=clamp(climb.q),a=ledges[climb.i]
   p.y=mix(climb.y,a.y,ease(u*1.25));p.x=mix(climb.x,climb.tx,ease((u-.25)/.75))
   if(u>=1){vy=80;vx=dir*RUN*.5;land(climb.i,s,api)}
   return
  }
  if(mode==='hang'){
   hang.q+=dt
   if(down){mode='air';vy=60;free=.32;hang=null;return}
   if(pressed<.14||hang.q>.14&&dir===hang.side||hang.q>.55&&hang.mid){
    const a=ledges[hang.i]
    pressed=9
    climb={q:0,i:hang.i,x:p.x,y:p.y,tx:clamp(p.x+hang.side*20,a.l+14,a.r-14)}
    mode='climb';hang=null;api.fx('cloth',.42)
   }else if(dir===-hang.side&&!hang.mid&&hang.q>.18){mode='air';vx=dir*120;vy=20;free=.3;hang=null}
   return
  }
  if(mode==='rope'){
   const r=rope
   // Lean with the swing to go higher. Leaning against it settles you.
   r.w+=(-G/r.length*sin(r.a)*.82+dir*3.4*cos(r.a)-r.w*.16)*dt
   r.w=clamp(r.w,-4.9,4.9)
   r.a+=r.w*dt
   if(abs(r.a)>1.25){r.a=clamp(r.a,-1.25,1.25);r.w*=-.2}
   slip*=1-dt*9
   const hold=r.length-slip,hx=r.x+sin(r.a)*hold,hy=r.y+cos(r.a)*hold
   p.x=hx-sin(r.a)*2;p.y=hy+grip-4
   if(pressed<.12&&air>.12){
    vx=r.w*r.length*cos(r.a)*1.08;vy=-r.w*r.length*sin(r.a)*.55-430
    free=.42;rope=null;mode='air';air=0;pressed=9;cut=true;squash=-.14
    api.fx('cloth',.45)
   }else if(down){vx=r.w*r.length*cos(r.a);vy=0;free=.5;rope=null;mode='air';cut=true}
   return
  }
  const push=mode==='ground'?2300:1500
  if(dir)vx+=clamp(dir*RUN-vx,-push*dt,push*dt)
  else vx-=clamp(vx,-(mode==='ground'?2600:420)*dt,(mode==='ground'?2600:420)*dt)
  if(mode==='ground'){
   const a=ledges[on]
   p.x=clamp(p.x+vx*dt,16,W-16)
   stride+=abs(vx)*dt/112
   if(floor(stride*2)!==steps){steps=floor(stride*2);if(abs(vx)>60)api.fx('step',.32)}
   if(abs(vx)<20)stride=.02
   if(pressed<.13){takeoff(api);return}
   if(p.x<a.l-4&&a.l>0||p.x>a.r+4&&a.r<W){mode='air';air=0;since=0;vy=0;p.y+=2;cut=true}
   return
  }
  // In the air
  const wind=blowing(p.x,p.y)
  if(since<.1&&air<.1&&pressed<.13){takeoff(api);return}
  if(!holding&&!cut&&vy<-230){vy*=.5;cut=true}
  const float=abs(vy)<90&&holding?.72:1
  vy+=G*float*dt
  if(wind>.05){
   vy-=G*2.05*wind*dt
   vy=max(vy,-420);if(wind>.5)vy=min(vy,190)
   cut=true
  }
  vy=min(vy,760)
  const was=p.y
  p.x=clamp(p.x+vx*dt,16,W-16);p.y+=vy*dt
  if(vy>=0)for(const a of ledges){
   if(was<=a.y+1&&p.y>=a.y&&p.x>a.l-9&&p.x<a.r+9){p.x=clamp(p.x,a.l,a.r);land(a.i,s,api);return}
  }
  if(!free&&!down){
   for(const r of ropes){
    // Anywhere on the lower half will do. The hands slide to the toggle.
    if(r===last&&air<.8)continue
    const hand=p.y-grip+4-r.y,along=clamp(hand/cos(r.a),r.length*.42,r.length)
    if(abs(p.x-r.x-sin(r.a)*along)<25&&abs(hand-cos(r.a)*along)<26){
     rope=last=r;mode='rope';air=0;slip=r.length-along
     r.w=clamp(vx/r.length*cos(r.a)*1.05,-3.6,3.6);vy=0;pressed=9
     api.fx('ratchet',.35);api.fx('cloth',.3)
     hint(s,api,'rope','Lean into the swing, then jump.')
     return
    }
   }
   // Fingers over an edge. From the side, or straight up from below.
   if(vy>-170&&wind<.4)for(const a of ledges){
    const reach=a.y-(p.y-tall)
    if(reach>26||reach<-8||p.x<a.l-24||p.x>a.r+24)continue
    const side=p.x<a.l+10?1:p.x>a.r-10?-1:0
    if(side&&dir===-side)continue
    hang={i:a.i,q:0,side:side||face,mid:!side}
    p.y=a.y+grip+1
    if(side)p.x=side>0?a.l-3:a.r+3
    mode='hang';vx=vy=0
    api.fx('step',.34)
    for(let i=0;i<4;i++)dust.push({x:p.x+i*4-6,y:a.y+2,vx:(i-2)*14,vy:10,q:0})
    return
   }
  }
  const depth=p.y-ledges[home].y
  if(depth>285||p.y>H+40)fall(s,api)
 }
 // He doesn't need the ropes. He waits where you left him, then comes
 // over in one leap once you are standing somewhere he can see.
 function dogStep(dt,s,api){
  const p=s.p
  if(pup.hop){
   const h=pup.hop
   h.q+=dt/h.time
   const u=clamp(h.q)
   pup.x=mix(h.x,h.tx,u);pup.y=mix(h.y,h.ty,u)-sin(u*PI)*h.rise
   pup.dir=sign(h.tx-h.x)||pup.dir
   if(u===1){pup.hop=null;pup.on=h.i;pup.y=h.ty;api.fx('paw',.4);puff(pup.x,pup.y,3,.5)}
   pup.run=true;return
  }
  pup.run=false
  if(mode!=='ground')return
  const a=ledges[on]
  if(pup.on!==on){
   if(since>.16){
    let tx=clamp(p.x-face*36,a.l+18,a.r-18)
    if(abs(tx-p.x)<20)tx=clamp(p.x+face*36,a.l+18,a.r-18)
    const d=hypot(tx-pup.x,a.y-pup.y)
    pup.hop={q:0,x:pup.x,y:pup.y,tx,ty:a.y,i:on,time:clamp(.3+d/900,.36,.85),rise:34+max(0,pup.y-a.y)*.12+abs(tx-pup.x)*.14}
    api.fx('cloth',.16)
   }
   return
  }
  const tx=clamp(p.x-face*38,a.l+16,a.r-16),dx=tx-pup.x
  if(abs(dx)>(pup.moving?3:26)){
   pup.moving=true;pup.run=true
   const v=clamp(abs(dx)*6,60,330)*dt
   pup.x+=clamp(dx,-v,v);pup.dir=sign(dx);pup.stride=(pup.stride+v/62)%1
  }else{pup.moving=false;pup.dir=sign(p.x-pup.x)||pup.dir}
 }
 let carry=0
 function traverse(s,v,api,dt,held){
  if(!dt||!pup)return true
  const axis=d=>held.has('arrow'+d)||held.has(s.keys[d])
  const dir=clamp(+axis('right')-+axis('left')+touchDir,-1,1),down=axis('down')
  carry=min(carry+dt,.07)
  while(carry>=STEP){
   carry-=STEP
   step(STEP,dir,down,s,api)
   if(s.room!=='windward')return true
  }
  dogStep(dt,s,api)
  lean+=((mode==='ground'?vx/RUN*.09:mode==='air'?clamp(vx/RUN,-1,1)*.13:0)-lean)*(1-exp(-dt*14))
  squash*=exp(-dt*13)
  for(const d of dust){d.q+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=190*dt;d.vx*=1-dt*2}
  dust=dust.filter(d=>d.q<.55)
  place(s)
  yCam+=(goal(s)-yCam)*(s.calm?1:1-exp(-dt*(mode==='tug'?5:vy>420?9:5.5)))
  whoosh(s,api)
  if(mode==='ground'){
   if(clock>.7&&home===0&&on===0)hint(s,api,'start',matchMedia('(pointer:coarse)').matches?'Up and to the right. Jump, and he’ll grab the edge.':'Arrows to move, Space to jump. Reach an edge and he’ll grab it.',5200)
   if(on===5)hint(s,api,'gust','Wait for the snow to rise, then jump into it.')
   if(on===9&&dir>0&&s.p.x>=W-20){api.go('crest',66,Alpine.rooms.crest.trail.cross(66)[0],'right');return true}
  }
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:s.p.dir,calm:s.calm}
  v.pet={t:v.t,pose:'stand',dir:s.dog.dir}
  return true
 }
 // The gust can be heard half a breath before it can lift anyone.
 let noise,gale
 function whoosh(s){
  const a=window.Sound?.ctx
  if(!a||!Sound.fieldBus)return
  let level=0,pan=0
  if(!s.muted&&s.volume&&!document.hidden)for(const g of gusts){
   const near=clamp(1.3-abs(s.p.x-(g.l+g.r)/2)/620)*clamp(1.4-abs(s.p.y-(g.t+g.b)/2)/560)
   const q=strength(g,clock+.25)*near
   if(q>level){level=q;pan=clamp(((g.l+g.r)/2-s.p.x)/500,-.7,.7)}
  }
  if(!gale){
   noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate)
   const d=noise.getChannelData(0);let b=0
   for(let i=0;i<d.length;i++){b+=.05*(Math.random()*2-1-b);d[i]=b*3}
   const source=a.createBufferSource(),f=a.createBiquadFilter(),gain=a.createGain(),p=a.createStereoPanner()
   source.buffer=noise;source.loop=true;f.type='bandpass';f.Q.value=.8;gain.gain.value=0
   source.connect(f);f.connect(gain);gain.connect(p);p.connect(Sound.fieldBus);source.start()
   gale={f,gain,p}
  }
  gale.gain.gain.setTargetAtTime(level*.34,a.currentTime,.09)
  gale.f.frequency.setTargetAtTime(260+level*620,a.currentTime,.12)
  gale.p.pan.setTargetAtTime(pan,a.currentTime,.2)
 }
 function tick(s){if(gale&&s.room!=='windward'){gale.gain.gain.value=0}}
 const dot=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(snap(x),snap(y),snap(w),snap(h))}
 let far=null
 function landscape(g,art,s,v,t,night){
  far??=SceneRaster.prepare(Scene.art('bluepeaks'),2700,900)
  const cam=viewY(),blue=1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96)
  g.imageSmoothingEnabled=false
  const eye=v.viewCenter??810
  g.drawImage(far,snap(-190-eye*.13),snap(-.092*cam),2025,675)
  drift(g,s,eye,cam)
  g.imageSmoothingEnabled=true
  g.drawImage(art,0,cam*4/3,2160,720,0,0,W,540)
  g.imageSmoothingEnabled=false
  g.save();g.translate(0,-cam)
  for(const a of ledges)if(a.cairn!=null&&a.i!==9)cairn(g,a.cairn+(a.i?26:42),a.y,a.i===home,s,t)
  for(const r of ropes)line(g,r)
  g.restore()
  Alpine.light(g,s,blue)
  if(blue>.02){
   // Moonlight on the lips and the ropes, so the next move still reads.
   g.save();g.translate(0,-cam)
   g.globalAlpha=blue*.5
   for(const r of ropes)line(g,r)
   for(const a of ledges){
    for(let x=a.l;x<a.r;x+=6){
     const w=3+seed(x+a.i)*5
     g.globalAlpha=blue*(.3+.4*seed(x*3+a.i))
     dot(g,x,a.y-.75+seed(x+7)*2.5,w,1.5,'#c9dcff')
    }
   }
   g.restore()
  }
 }
 // Cloud passes between the ridge and the far range as you gain height.
 function drift(g,s,eye,cam){
  g.save()
  for(let i=0;i<5;i++){
   const y=700+i*265-cam*.55,span=W+900
   if(y<-120||y>620)continue
   const x=((seed(i)*span+(s.calm?0:clock*(7+i*2))-eye*.3)%span+span)%span-450
   g.globalAlpha=.8
   g.drawImage(puffs(i%3),snap(x),snap(y))
  }
  g.restore()
 }
 // A torn-off piece of the painted cloud sea, soft at every edge.
 const clouds=[]
 function puffs(i){
  if(clouds[i])return clouds[i]
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=465;c.height=150
  g.drawImage(far,240+i*560,560,620,200,0,0,465,150)
  g.globalCompositeOperation='destination-in'
  g.translate(232,75);g.scale(1,.32)
  const soft=g.createRadialGradient(0,0,60,0,0,230)
  soft.addColorStop(0,'#000');soft.addColorStop(.5,'#000b');soft.addColorStop(1,'#0000')
  g.fillStyle=soft;g.fillRect(-240,-240,480,480)
  return clouds[i]=c
 }
 function cairn(g,x,y,lit,s,t){
  const stones=[[-13,-7,26,8],[-10,-13,20,7],[-7,-19,15,7],[-4,-24,9,6]]
  for(const [dx,dy,w,h] of stones){
   dot(g,x+dx-1,y+dy-1,w+2,h+1,'#1c1a26')
   dot(g,x+dx,y+dy,w,h-1,'#75695f');dot(g,x+dx,y+dy,w*.72,h*.45,'#c79f74');dot(g,x+dx+2,y+dy,w*.4,1.5,'#ffe0a8')
   dot(g,x+dx+w*.6,y+dy+h*.45,w*.4,h*.4,'#454154')
  }
  // The end of the rope is tied here. A scrap of red cloth shows which.
  if(!lit)return
  dot(g,x-1,y-44,2,21,'#2a1c1f');dot(g,x-1,y-44,1,20,'#b58658')
  for(let i=0;i<14;i++){
   const w=s.calm?0:sin(t*6-i*.55)*i*.16
   dot(g,x+1+i,y-43+w,1.5,9-i*.3,i%5===3?'#ffb27a':'#d8401f')
   dot(g,x+1+i,y-35+w-i*.3,1.5,1.5,'#7b2018')
  }
 }
 function line(g,r){
  const hx=r.x+sin(r.a)*r.length,hy=r.y+cos(r.a)*r.length
  dot(g,r.x-9,r.y-8,18,5,'#1c1c28');dot(g,r.x-8,r.y-8,15,2,'#d5bc94')
  dot(g,r.x-3,r.y-5,7,9,'#262433');dot(g,r.x-2,r.y-5,3,7,'#a59986')
  const n=round(r.length/1.5)
  for(let i=0;i<=n;i++){
   const u=i/n,bow=rope===r?0:sin(u*PI)*r.w*2.4
   const x=mix(r.x,hx,u)+bow,y=mix(r.y,hy,u)
   dot(g,x-2.25,y,4.5,2.25,'#4b1b21');dot(g,x-1.5,y,3,2.25,i%7<2?'#ffe6bd':'#d8401f')
   dot(g,x-1.5,y,.75,2.25,'#ff9b5c')
  }
  // A wooden toggle, worn pale in the middle.
  g.save();g.translate(snap(hx),snap(hy));g.rotate(-r.a)
  dot(g,-17,-3,34,8,'#2b1a1a');dot(g,-16,-2,32,6,'#9a5d33');dot(g,-15,-2,30,2,'#f0bd76');dot(g,-6,-1,12,3,'#ffdca0')
  dot(g,-4,-5,8,9,'#4b1b21');dot(g,-3,-5,6,8,'#d8401f');dot(g,-3,-3,6,2,'#ffe6bd')
  g.restore()
 }
 // Snow lifting off the rock is the only gauge. It creeps, then streams.
 function wind(g,s){
  const n=s.calm?18:84
  for(const [k,b] of gusts.entries()){
   const q=strength(b),soon=strength(b,clock+.5)
   for(let i=0;i<n;i++){
    const j=i+k*97,span=b.b-b.t
    const travel=clock*(24+seed(j)*20)+rise(b)*(300+240*seed(j+9))
    const u=((seed(j+3)*span+travel)%span)/span
    const y=b.b-u*span,x=mix(b.l+8,b.r-8,seed(j+61))+sin(u*9+j)*13
    const fade=sin(u*PI)
    g.globalAlpha=clamp(fade*(.28+.72*max(q,soon*.6)))
    const len=2+q*(16+seed(j+5)*34)
    if(q>.3)dot(g,x+1.5,y+len*.2,1.5,len*.8,'#3f78c4')
    dot(g,x,y,i%4?1.5:2.25,len,'#ffffff')
   }
  }
  g.globalAlpha=1
 }
 // Integral of the gust, so a streak never jumps when the wind changes.
 function rise(b){
  const t=clock+b.o,n=floor(t/PERIOD),q=t-n*PERIOD
  let sum=0
  for(let i=0;i<12;i++)sum+=strength(b,(i+.5)/12*q-b.o)*q/12
  return n*(GUST-.425)+sum
 }
 // Whole painted drawings only. Lean and a little give in the knees are
 // applied to the finished figure, never to an arm or a leg by itself.
 const grid=SceneRaster.scale
 let body
 function figure(g,draw,x,y,{turn=0,sx=1,sy=1,pivot=0},s,blue){
  if(!body){body=document.createElement('canvas');body.width=260*grid;body.height=230*grid;body=body.getContext('2d')}
  const b=body
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,b.canvas.width,b.canvas.height)
  b.setTransform(grid,0,0,grid,0,0)
  b.save();draw(b,130,190);b.restore()
  b.globalCompositeOperation='source-atop'
  b.fillStyle='rgba(22,34,86,'+(.05+blue*.38)+')';b.fillRect(0,0,260,230)
  b.globalCompositeOperation='source-over'
  g.save()
  g.translate(snap(x),snap(y-pivot));g.rotate(turn);g.scale(size*sx,size*sy)
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(b.canvas,-130,-190+pivot/size,260,230)
  g.restore()
 }
 function pose(s,t){
  const base={jacket:true,alpine:true,boots:true,dir:face<0?'left':'right',calm:s.calm,t,gait:1}
  if(mode==='ground'){
   if(abs(vx)>24)return {...base,pose:'walk',stride:stride%1}
   if(since<.13)return {...base,pose:'kneel'}
   return {...base,pose:'stand',breath:!s.calm&&clock%3.4>1.7}
  }
  if(mode==='climb')return climb.q<.4?{...base,pose:'reach',dir:'up'}:{...base,pose:'walk',stride:.34}
  if(mode==='hang'||mode==='rope'||mode==='tug')return {...base,pose:'reach',dir:'up'}
  if(blowing(s.p.x,s.p.y)>.3)return {...base,pose:'throw'}
  // Knee up on the way, a long stride over the top, feet under to land.
  return vy<-150?{...base,pose:'walk',stride:.34}:vy<330?{...base,pose:'walk',stride:.02}:{...base,pose:'walk',stride:.6}
 }
 function shadow(g,x,y,w){
  let a=null
  for(const l of ledges)if(x>l.l-6&&x<l.r+6&&l.y>=y-2&&(!a||l.y<a.y))a=l
  if(!a||a.y-y>240)return
  const k=1-(a.y-y)/260
  g.save();g.globalAlpha=.42*k;g.fillStyle='#1a1330'
  g.beginPath();g.ellipse(snap(x),a.y+1.5,w*(.5+.5*k),3.2,0,0,PI*2);g.fill();g.restore()
 }
 function actors(g,s,v,t,night){
  if(!pup)return true
  const blue=1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96),p=s.p
  wind(g,s)
  shadow(g,pup.x,pup.y,17);shadow(g,p.x,p.y,15)
  const h=pup.hop
  const pet={dir:pup.dir<0?'left':'right',t:s.calm?0:t,gait:1,
   pose:h||pup.run?'walk':mode==='ground'&&pup.on===on?'stand':'tilt',stride:h?(h.q<.72?.05:.55):pup.stride}
  figure(g,(b,x,y)=>Sprites.dog(b,x,y,pet),pup.x,pup.y,{turn:h?pup.dir*(h.q-.5)*.5:0,pivot:h?14:0},s,blue)
  if(mode==='tug'){
   const a=ledges[home],x=a.cairn??a.l
   for(let i=0;i<=60;i++){
    const u=i/60
    dot(g,mix(x,p.x,u),mix(a.y-14,p.y-grip+6,u),2.25,2.25,i%6<2?'#ffe6bd':'#d8401f')
   }
  }
  const o=pose(s,t),hung=mode==='rope'||mode==='hang'||mode==='tug'
  // On the rope the whole figure hangs from the hands.
  const swing=mode==='rope'?-rope.a*.8:mode==='tug'?sin(clock*8)*.08:0
  const bob=mode==='ground'&&abs(vx)>60&&!s.calm?abs(sin(stride*PI*2))*3.4:0
  const draw=(b,x,y)=>Sprites.person(b,x,y,o)
  figure(g,draw,p.x,p.y-bob,hung?{turn:swing,pivot:grip}:{turn:lean,sx:1+squash*.6,sy:1-squash},s,blue)
  for(const d of dust){
   g.globalAlpha=clamp(1-d.q/.55)
   dot(g,d.x,d.y,2.25,2.25,d.snow?'#fff':'#c9a27a')
  }
  g.globalAlpha=1
  return true
 }
 const viewY=()=>snap(yCam)
 function describe(){
  if(mode==='rope')return 'Swinging. Lean left or right, then jump.'
  if(mode==='hang')return 'Holding the edge. Jump to climb up, down to let go.'
  return top||on===9?'Right to Bellweather Peak.':'Jump between the ledges and up to the peak.'
 }
 const room={title:'Windward Ridge',art:'windward',directArt:true,outside:true,width:W,height:H,
  needs:['bluepeaks'],arrival:[235,1860,'right'],bounds:[16,300,W-16,H],
  trail:{point:(x,y)=>({x:clamp(x,16,W-16),y:clamp(y??1860,300,H)}),contains:()=>true,route:(a,b)=>[b],cross:()=>[1860,10],pace:()=>1},
  describe,key,traverse,landscape,actors,viewY,viewpoint:()=>false,touch:()=>true}
 Discover.add({rooms:{windward:room},enter,tick})
 return {ledges,ropes,gusts,strength,
  look:()=>({mode,on,home,vx,vy,clock,falls,rope:rope&&{i:rope.i,a:rope.a,w:rope.w}}),press,release:()=>{holding=false}}
})()
