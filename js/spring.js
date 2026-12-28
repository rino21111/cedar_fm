/* The fork through the sword ferns. Swing, swim and throw all stay on the
   same stretch of water. A ball thrown by the swimmer belongs to the dog
   until he reaches the swimmer again, even if the player keeps moving. */
(()=>{
 'use strict'
 const {sin,cos,PI,abs,sqrt,min,max,round,hypot}=Math,turn=2*PI,scale=4/3
 const clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const seed=i=>abs(sin(i*148.7+1.3)*6273.71)%1
 const nightfall=s=>s.minute<325||s.minute>=1110
 const X=485
 function tile(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function fill(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(g,x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,turn);g.fill()
 }
 function path(g,pts,c,w){
  g.beginPath()
  for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=c;g.fill()}
 }
 function glow(g,x,y,r,c,alpha=1){
  const m=g.createRadialGradient(x,y,0,x,y,r)
  m.addColorStop(0,c);m.addColorStop(1,c.slice(0,7)+'00')
  g.save();g.globalAlpha*=alpha;fill(g,x-r,y-r,2*r,2*r,m);g.restore()
 }
 // An ordinary patch of undergrowth. Paint only the sides of the fern
 // sheet into the trail before its moonlight and weather passes.
 let lead=null,again=0,fronds
 function terrain(g,s){
  if(s.room!=='trail')return
  if(s.trailArt==='refined')return TrailCedars.fork(g,X,338)
  const sheet=Discover.art('fernway')
  if(!sheet)return
  const dx=sheet.width/290,dy=sheet.height/200
  g.translate(X,338)
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  oval(g,1,-10,80,8,'#1b111e53')
  g.drawImage(sheet,0,0,108*dx,191*dy,-85,-98,94,102)
  // Let the fronds interleave at different heights along the fence.
  g.beginPath()
  path(g,[-17,-124,115,-124,115,4,-14,4,-7,-22,3,-32,-12,-29,3,-46,-9,-44,2,-61,-16,-59,-7,-75,-13,-82],'#0000')
  g.clip()
  g.drawImage(sheet,187*dx,0,103*dx,191*dy,-18,-113,107,113)
 }
 // Brush only the fronds above his nose. Borrow pixels from this frame
 // so the leaves keep their light, rain and palette after sundown.
 function rustle(g,s,v){
  if(s.calm||lead?.at==null)return
  const age=v.t-lead.at
  const u=age<1?age:age-1.92
  if(u<=0||u>=.94)return
  const pulse=sin(u*PI/.94)*sin(u*19)
  const x=round(X*scale),y=round(338*scale)
  // Keep the three moving fans independent, even where their tips overlap.
  fronds??=tile(136,83)
  fronds.drawImage(g.canvas,x-68,y-80,136,83,0,0,136,83)
  g.save()
  g.resetTransform()
  g.translate(x,y)
  g.imageSmoothingEnabled=false
  function wave(side,depth,points){
   const dx=round(side*depth*pulse),dy=round(abs(pulse)*depth*.55)
   if(!dx&&!dy)return
   g.save()
   path(g,points,'#0000');g.clip()
   g.drawImage(fronds.canvas,-68+dx,-80+dy)
   g.restore()
  }
  wave(-1,2,[-5,-27,-17,-54,-45,-59,-61,-51,-62,-40,-56,-20,-16,-16])
  wave(1,3,[3,-38,19,-58,39,-64,62,-58,66,-42,51,-27,15,-16])
  wave(lead.side,4,[-42,-16,-19,-28,2,-19,15,-29,30,-24,47,-13,19,-3,-22,-1])
  g.restore()
 }
 function cue(s,v,api){
  const dx=s.p.x-X,away=abs(dx),t=v.t
  if(s.discover.spring||s.p.seat||s.dog.room!=='trail'||s.duck.room==='dog'||v.fx.flying||window.UI?.modal?.open){
   lead=null;return
  }
  // Catch it on either walk. Let him range ahead while we're moving,
  // but don't leave the player staring at an empty trail on a phone.
  const visible=clamp((v.viewCenter-v.viewLeft)||320,112,320)
  const toward=v.player.pose==='walk'&&s.p.dir===(dx<0?'right':'left')
  if(away>336){lead=null;again=0;return}
  const start=!lead
  if(start){
   if(t<again||away>(toward?308:visible-35))return
   const side=dx<0?-1:1
   lead={side,x:X+side*22,y:341,started:t}
  }
  if(!api.scent(start?lead.x:null,lead.y)){
   lead=null;again=t+2;return
  }
  const finish=()=>{
   // Rejoin an idle walker. A moving one already has a follow route.
   if(v.player.pose!=='walk'&&away>68)api.scent(s.p.x-Math.sign(dx)*52,s.p.y+12)
   lead=null;again=t+8+seed(t)*5
  }
  if(t-lead.started>6||away>visible+48&&!toward){finish();return}
  if(hypot(s.dog.x-lead.x,s.dog.y-lead.y)>2)return
  if(lead.at==null){
   if(abs((v.viewCenter??s.p.x)-X)>visible-12&&away>visible-25)return
   lead.at=t
   api.fx('breath',.74,clamp(-dx/420,-.6,.6))
  }
  const age=t-lead.at
  if(age>=3.2||away>254&&dx*lead.side<0){finish();return}
  // Nose in the leaves, ears up toward the player, one more sniff.
  const passing=dx*lead.side<0&&away>135
  const sniff=age<(passing ? .49 : .94)||age>=1.92&&age<2.74&&!passing
  const look=s.p.x-s.dog.x
  const dir=sniff?(lead.side<0?'right':'left'):abs(look)<52?'down':look<0?'left':'right'
  if(sniff&&age>=1.92&&!lead.brush){lead.brush=true;api.fx('cloth',.57)}
  Object.assign(v.pet,{pose:sniff?'sniff':'tilt',dir,t:age})
 }
 const anchor={x:327,y:59},length=208
 function rope(g,a,night){
  const x=anchor.x,y=anchor.y
  g.save()
  const dark=night?'#0d152e':'#351917',brown=night?'#404a68':'#b37539',light=night?'#6f7fa1':'#ffda8a'
  g.translate(x,y)
  // Two half hitches around the bow, and a short frayed tail.
  for(let i=0;i<3;i++){
   const u=i*5-7
   path(g,[u,-20,u+3,9-i],dark,5);path(g,[u,-20,u+3,9-i],brown,3)
   path(g,[u-1,-19,u+2,7-i],light,1)
  }
  g.rotate(-a)
  fill(g,-3,5,6,length-4,dark);fill(g,-2,5,4,length-4,brown)
  for(let i=6;i<length;i+=5){
   fill(g,-1.75,i+1,1.5,3,light)
   fill(g,-.5,i,2,1.5,light)
   fill(g,1,i+3,1,1,dark)
  }
  for(const h of [9,length-6]){
   fill(g,-5,h,10,12,dark);fill(g,-4,h+1,8,9,brown)
   for(let i=1;i<10;i+=4)fill(g,-4,h+i,6,1.5,light)
  }
  for(let i=0;i<5;i++)path(g,[0,length+4,(i-2)*2,length+14-seed(i)*4],i%2?brown:light,1.7)
  g.restore()
 }
 function spray(g,t,night){
  g.save()
  const light=night?'#90cded':'#f0ffff'
  for(let i=0;i<83;i++){
   const h=(t*(.8+seed(i+4)*.6)+seed(i))%1
   const x=430+seed(i+8)*83+3*sin(h*7+i)
   g.globalAlpha=.16+.38*seed(i+13)
   fill(g,round(x),round(134+100*h*h),1+seed(i)*2,2+13*h,light)
  }
  for(let i=0;i<30;i++){
   const u=(seed(i)+t*.57)%1
   g.globalAlpha=.42*(1-u)
   glow(g,469+(seed(i+8)-.5)*(105+u*80),239-u*23,11+18*u,light)
  }
  for(let i=0;i<101;i++){
   const v=seed(i+4)
   const x=175+462*seed(i)+4*sin(t*1.5+i),y=250+127*v
   g.globalAlpha=max(0,sin(3.5*t+i*3.26))**6*.82
   fill(g,round(x),round(y),1+4*seed(i+3),1,light)
   if(i%6===0)fill(g,round(x+1),round(y)-1,1,3,light)
  }
  g.restore()
 }
 function pool(g,s,t,night,angle,hasBall=false){
  const u=s.calm?0:t
  if(s.springArt!=='refined')spray(g,u,night)
  Woods.sign(g,57,385,true,'TRAIL',night)
  rope(g,angle,night)
  if(!hasBall){
   oval(g,538,416,10,3,night?'#0a103076':'#481d1c76')
   Swimmer.ball(g,541,408,8,night)
  }
  if(night||s.minute>1000){
   if(s.lamps.fern!==false){
    glow(g,859,308,57,'#ff7d1e',.14)
    glow(g,814,391,70,'#ffae44',.12)
   }
  }

 }

 // The real atlas supplies the grip, tucked knees, shoulders and expressions.
 // Cache these three scales at the stage resolution, then composite the water
 // in shallow bands so only the immersed part refracts under a passing wave.
 const figures=new Map()
 function figure(pose,dir,night){
  const key=pose+dir+night
  if(!figures.has(key)){
   const g=tile(124,170)
   g.save();g.translate(62,160);g.scale(1.009,1.009)
   Sprites.person(g,0,0,{pose,dir,t:.14,calm:true})
   g.restore()
   g.globalCompositeOperation='source-atop'
   if(night)SceneRaster.dusk(g,'#1020448d')
   else fill(g,0,0,124,170,'#14284114')
   if(pose==='stand'){
    const water=g.createLinearGradient(0,68,0,110)
    water.addColorStop(0,'#00656400');water.addColorStop(1,'#007d86bf')
    fill(g,0,0,124,170,water)
   }
   figures.set(key,g.canvas)
  }
  return figures.get(key)
 }
 // Use the seated cel from the waist down for a tucked knee, cut at
 // the garment seam to leave the outstretched arms around the knot.
 function jumping(night){
  const key='jump'+night
  if(!figures.has(key)){
   const g=tile(124,170),reach=figure('throw','right',night)
   g.drawImage(reach,0,0,124,110,0,0,124,110)
   g.drawImage(reach,0,110,67,13,0,110,67,13)
   g.drawImage(figure('sit','right',night),63,118,42,42,62,106,42,42)
   figures.set(key,g.canvas)
  }
  return figures.get(key)
 }
 function wake(g,x,y,r,u,night,alpha=1){
  g.save();g.globalAlpha*=alpha
  for(let i=0;i<46;i++){
   const a=turn*i/46
   if(sin(9*a+u)<-.57)continue
   const X=x+r*cos(a),Y=y+r*.22*sin(a)+sin(4*a+u)*.8
   fill(g,round(X),round(Y)+1,round(2+r/12),1.5,night?'#225270':'#288893')
   fill(g,round(X),round(Y),round(2+r/12),1,night?'#799cb6':'#c4ffff')
  }
  g.restore()
 }
 // The ball on the water dims with the pool, in rain and at dusk.
 function felt(g,s,x,y,r,night){
  WeatherArt.settle(g,{minute:s.minute,rain:(s.rain||0)*.7},night,to=>Swimmer.ball(to,x,y,r,night),[x-10,y-10,20,20])
 }
 function swimmer(g,s,p,u,night,ready){
  const dir=abs(p.dx)>abs(p.dy)?p.dx>0?'right':'left':p.dy<0?'up':'down'
  const head=figure('stand',dir,night)
  const x=round(p.x),y=round(p.y)
  oval(g,x,y,23,5,night?'#081e36b0':'#05405e93')
  g.save();g.imageSmoothingEnabled=false
  // The waterline moves independently of the head in frame space.
  const high=round(84+2*sin(u*5.7))
  g.drawImage(head,0,0,124,high,x-46.5,y-high*.75,93,high*.75)
  for(let i=0;i<22;i+=2){
   const d=round(3*sin(i*1.37+u*9))
   g.globalAlpha=.63-i*.025
   g.drawImage(head,0,high+i,124,2,x-46.5+d,y+i*.75,93,1.5)
   if(i<10){
    g.globalAlpha=.22
    g.drawImage(head,0,high-5-i*3,124,2,x-46.5+d*1.23,y+i*.75,93,1.5)
   }
  }
  g.restore()
  if(p.speed>0){
   for(let k=0;k<3;k++){
    const i=(u*2.2+k)%3
    wake(g,x-i*p.dx*13,y-i*p.dy*10,15+7*i,u*4+i,night,1-i/3)
   }
   for(let i=0;i<2;i++){
    const a=u*8+PI*i,wave=max(0,cos(a))
    const dx=p.dx*sin(a)*14+p.dy*(i?1:-1)*15
    const dy=p.dy*sin(a)*8-p.dx*(i?1:-1)*6
    if(!wave||dy<-5)continue
    oval(g,x+dx,y+dy-2*wave,4,3*wave,night?'#885449':'#b77857')
    oval(g,x+dx+1,y+dy-3*wave,3,1.9*wave,night?'#956863':'#f4bd88')
   }
  }
  wake(g,x,y,19+2*sin(u*4),u*4,night)
  if(ready)felt(g,s,x+18,y-4+sin(u*3),6.4,night)
 }
 function splash(g,x,y,age,size,night){
  if(age>=1)return
  wake(g,x,y,(15+65*age)*size,age*5,night,1-age)
  for(let i=0;i<54*size;i++){
   const a=age-seed(i)*.09
   if(a<0)continue
   const dy=a*(345*a-196*seed(i+73)*size)
   if(dy>0)continue
   const dx=(i%2?1:-1)*(5+110*seed(i+3)*a)*size
   fill(g,round(x+dx),round(y+dy),2,3,night?'#4697bf':'#3fdadf')
   fill(g,round(x+dx),round(y+dy),2,2,night?'#bbe5ff':'#f8ffff')
  }
 }
 function lilies(g,x,y,u,night,won){
  for(let i=0;i<11;i++){
   const a=i*turn/11
   if(i===3||i===8)continue
   const X=x+38*cos(a),Y=y+11*sin(a)+sin(i+u*2)
   oval(g,X,Y+2,8,3,night?'#0d293f':'#155c5e')
   oval(g,X,Y,8,3,night?'#25495a':'#539647')
   oval(g,X,Y-1,6,1.6,night?'#546969':'#a8c74f')
   if(i%5===0||won){
    for(let j=-1;j<=1;j++)oval(g,X+j*3,Y-4+abs(j),2.5,j?2.5:4.5,night?'#aac1db':'#fff4e3')
    oval(g,X,Y-3,2,2,'#ffb836')
   }
  }
 }
 function enterPool(host,s,api,entry){
  const history=s.discover
  host.innerHTML='<div class="spring-play"><canvas width="1280" height="720" tabindex="0" aria-label="Swimming hole. Swim with the arrows. R catches the rope. Space releases the swing."></canvas><p role="status"></p></div>'
  const el=host.querySelector('.spring-play'),canvas=el.querySelector('canvas'),tip=el.querySelector('p')
  // One long reflection reads as more boughs above and more sand below.
  canvas.dataset.open=''
  window.Scene?.beyond?.(el,canvas,96,8)
  const g=canvas.getContext('2d')
  g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingEnabled=false
  canvas.focus({preventScroll:true})
  const keys=new Set(),calm=s.calm
  // Leave the ball on the bank when entering via the water or rope.
  // The swimmer can reach up from the near edge, or tap it to swim over.
  let hasBall=entry==='poolBall'
  const bank={x:541,y:364}
  function takeBall(){
   hasBall=true
   canvas.setAttribute('aria-label','Swimming hole. Swim with the arrows. Space throws the ball or releases the swing. R catches the rope.')
   hint(touch()?'Flick across the pool to throw. Tap to swim.':'Space throws the ball. Swim with the arrows.',5)
  }
  const p={x:hasBall?518:439,y:355,dx:0,dy:-1,speed:0}
  const dog={x:p.x+43,y:363,dx:0,dy:-1,speed:0}
  let mode='swim',t=0,start=0,flight,raf,last=0,closed=false,pointer,camX=0,viewW=960,ratio=1
  let goal={x:p.x,y:311},cast=null,nextPaddle=0,hit=null,tipEnd=0,got=false,again=false,landing=null
  const params={}
  const padX=()=>[528,468,416,493][(history.lilyJumps||0)%4]
  let target=padX()
  const touch=()=>matchMedia('(pointer:coarse)').matches
  function hint(words,duration=4){
   tip.textContent=words;tipEnd=t+duration
  }
  function catchRope(){
   if(mode!=='swim'||cast)return
   mode='swing';start=t;got=false;cast=hit=goal=null
   if(viewW<540)camX=follow(bob().x)
   target=padX()
   api.fx('cloth',.56)
   hint((touch()?'Tap':'Click or press Space')+' to let go over the lilies.',5)
  }
  if(entry==='ropeSwing')catchRope()
  else{
   api.fx('splash',.7)
   if(hasBall)takeBall()
   else hint(touch()?'Tap to swim.':'Swim with the arrows or a click.',4)
  }
  // One arc drives the man and the free end of the rope. At release,
  // conserve tangential velocity and intersect the parabola with the pool.
  function bob(){
   const phase=(t-start)*(calm?1.1:1.8)
   const a=-.8*cos(phase),w=1.44*sin(phase)
   return {a,x:anchor.x+length*sin(a),y:anchor.y+length*cos(a),vx:length*cos(a)*w,vy:-length*sin(a)*w}
  }
  function letGo(){
   if(mode!=='swing')return
   const b=bob(),y=b.y+66
   const duration=(-b.vy+sqrt(b.vy*b.vy+1200*(344-y)))/600
   flight={...b,y,duration,land:clamp(b.x+b.vx*duration,190,632)}
   mode='air';start=t
   tip.textContent=''
   api.fx('toss',.46)
  }
  function arrive(){
   mode='swim'
   Object.assign(p,{x:flight.land,y:344,dx:0,dy:1,speed:0})
   landing={x:p.x,y:p.y,t}
   const distance=Math.max(0,round((p.x-162)/5.1))/10,near=abs(p.x-target)<31
   const record=distance>(history.bestJump||0)
   if(record)history.bestJump=distance
   if(near){
    got=true;history.lilyJumps=(history.lilyJumps||0)+1
    api.fx('yip',.84)
   }
   again=true
   const result=near?'Right between the lilies!':record?'My longest jump yet.':'A cool landing.'
   hint(result+'  '+distance.toFixed(1)+' m',2.7)
   api.fx('splash',1.25)
   api.save()
  }
  function throwBall(x,y){
   if(!hasBall||mode!=='swim'||cast)return
   const ex=clamp(x,185,635),ey=clamp(y,265,358)
   const d=hypot(ex-p.x,ey-p.y)
   if(d<22)return
   cast={x:p.x+18,y:p.y-4,ex,ey,at:t,duration:clamp(d*.0023,.36,.91),carried:false}
   tip.textContent=''
   api.fx('toss',.68)
  }
  function move(q,x,y,speed,dt){
   const d=hypot(x-q.x,y-q.y)
   q.speed=d>1?1:0
   if(!q.speed)return
   q.dx=(x-q.x)/d;q.dy=(y-q.y)/d
   q.x+=q.dx*min(speed*dt,d);q.y+=q.dy*min(speed*dt,d)
  }
  function swim(dt){
   const down=(a,b)=>Number(keys.has(a)||keys.has(b))
   const dx=down('arrowright','d')-down('arrowleft','a')
   const dy=down('arrowdown','s')-down('arrowup','w')
   if(dx||dy){
    goal=null
    move(p,clamp(p.x+dx*15,179,622),clamp(p.y+dy*15,268,364),99,dt)
   }else if(goal){
    move(p,goal.x,goal.y,97,dt)
    if(!p.speed)goal=null
   }else p.speed=0
   if(again&&t>tipEnd&&tip.textContent){
    again=false
    hint(touch()?'Tap to swim. Tap the rope to go again.':hasBall?'Swim with the arrows. R takes the rope again.':'Swim with the arrows. Space takes the rope again.',4)
   }
   if(!hasBall&&api.canThrow()&&abs(p.x-bank.x)<28&&p.y>=bank.y-7){
    takeBall()
    api.fx('cloth',.45)
   }
   if(cast){
    const q=(t-cast.at)/cast.duration
    if(q>=1&&!cast.wet){
     cast.wet=true
     hit={t,x:cast.ex,y:cast.ey}
     api.fx('splash',.58)
    }
    if(q>.16&&!cast.carried){
     move(dog,cast.ex,cast.ey,134,dt)
     if(q>=1&&hypot(dog.x-cast.ex,dog.y-cast.ey)<11){
      cast.carried=true;api.fx('swim',.8)
     }
    }else if(cast.carried){
     move(dog,p.x,p.y,133,dt)
     if(hypot(p.x-dog.x,p.y-dog.y)<30){
      cast=null
      history.springFetch=(history.springFetch||0)+1
      api.fx('tag',.51);api.save()
     }
    }
   }else{
    const offset=dog.x>p.x?50:-50
    move(dog,clamp(p.x+offset,155,637),p.y+10,106,dt)
   }
   if(t>nextPaddle&&(p.speed||dog.speed)){
    nextPaddle=t+.49;api.fx('swim',p.speed?.37:.19)
   }
  }
  // Keep both the launch and landing in view. On a phone the camera
  // follows the pendulum without changing zoom during the jump.
  function follow(q){
   const targetView=clamp((q-340)/170,-1,1)
   const swing=332+targetView*clamp(530-viewW,0,280)*.63+clamp((440-viewW)/135)*29
   return clamp((mode==='swing'?swing:q)-viewW*.5,0,960-viewW)
  }
  function resize(){
   const w=el.clientWidth||960,h=el.clientHeight||540
   ratio=min(h/540,w/(calm?500:293))
   viewW=min(960,w/ratio)
   canvas.style.width=960*ratio+'px';canvas.style.height=540*ratio+'px'
   canvas.style.top=round((h-540*ratio)/2)+'px'
   camX=follow(mode==='swim'?p.x:bob().x)
  }
  function draw(dt){
   const u=calm?0:t,night=nightfall(s)
   const b=bob()
   if(mode==='air'&&t-start>=flight.duration)arrive()
   if(mode==='swim')swim(dt)
   const primary=mode==='swing'?b.x:mode==='air'?flight.land:p.x
   const focus=mode==='swim'&&cast?p.x+clamp((cast.ex-p.x)*.5,-viewW*.33,viewW*.33):primary
   camX+=(follow(focus)-camX)*min(1,dt*10)
   canvas.style.left=round((el.clientWidth-viewW*ratio)/2-camX*ratio)+'px'
   const free=flight?t-start:20
   const sway=flight&&free<4?(flight.a*cos(2.8*free)+flight.vx/580*sin(2.8*free))*Math.exp(-1.5*free):0
   const a=mode==='swing'?b.a:sway+.025*sin(u*1.7)
   Woods.background(g,api.art('fernpool'),s,params,u,night,s.minute<510)
   // The same rain and dusk fall on these as when you see them from the bank.
   const props=dark=>to=>{
    pool(to,s,u,dark,a,hasBall)
    lilies(to,target,344,u,dark,got)
   }
   WeatherArt.settle(g,s,night,props(night))
   if(!night)WeatherArt.rise(g,WeatherArt.hour(s).night,props(true))
   function pup(){
    Swimmer.draw(g,{...dog,t:dog.speed?t:t*.17,phase:'swim',age:1+t,ball:!!cast?.carried,night,calm,minute:s.minute,rain:s.rain})
   }
   if(mode==='swing'||mode==='air'){
    const air=mode==='air'
    let x=b.x,y=b.y-4,tilt=-b.a*.4
    if(air){
     const f=clamp((t-start)/flight.duration)
     x=flight.x+(flight.land-flight.x+18)*f
     y=flight.y-70+flight.vy*(t-start)+300*(t-start)**2
     tilt=-flight.a*.4*(1-f)+.18*sin(f*PI)
    }
    oval(g,x-20,345,18,4,'#092b3d5f')
    g.save()
    g.translate(round(x),round(y))
    g.rotate(tilt)
    WeatherArt.settle(g,{minute:s.minute,rain:(s.rain||0)*.35},night,to=>to.drawImage(jumping(night),-75,-44,93,127.5))
    g.restore()
    move(dog,clamp(x+51,178,555),365,78,dt);pup()
   }else{
    if(dog.y<=p.y)pup()
    if(!landing||t-landing.t>.19)swimmer(g,s,p,u,night,hasBall&&!cast)
    if(dog.y>p.y)pup()
    if(landing){
     const age=t-landing.t
     splash(g,landing.x,landing.y,age,1.2,night)
     if(got&&age<2&&!calm){
      for(let i=0;i<25;i++){
       const a=age*.5,r=16+120*a
       const x=target+cos(i*5)*r,y=344+sin(i*5)*r*.16-16*a*(1-a)*(4+14*seed(i))
       g.save();g.globalAlpha=clamp(3*(1-a))
       oval(g,x,y,1+2*abs(cos(i+age*6)),1.8,i%2?'#ffefa8':'#fffcef')
       g.restore()
      }
     }
    }
    if(cast&&!cast.carried){
     const q=clamp((t-cast.at)/cast.duration)
     const x=cast.x+(cast.ex-cast.x)*q,y=cast.y+(cast.ey-cast.y)*q
     if(q<1)oval(g,x,y,5,2,'#10263c94')
     else wake(g,x,y,8+2*sin(u*7),u,night)
     felt(g,s,x,y-((1-q)*q*255)-(q===1?3+sin(u*7):6),6,night)
    }
    if(hit)splash(g,hit.x,hit.y,t-hit.t,.58,night)
   }
   Woods.foreground(g,s,params,u,night)
   if(t>tipEnd&&tip.textContent)tip.textContent=''
  }
  function frame(now){
   if(closed)return
   raf=requestAnimationFrame(frame)
   if(document.hidden){last=now;return}
   if(last&&now-last<1000/48)return
   const dt=clamp((now-last)/1000,0,.06);last=now;t+=dt
   draw(dt)
  }
  function point(e){
   const r=canvas.getBoundingClientRect()
   return {x:(e.clientX-r.left)/ratio,y:(e.clientY-r.top)/ratio}
  }
  canvas.onpointerdown=e=>{
   if(e.button||pointer||mode==='air')return
   if(mode==='swing'){letGo();return}
   canvas.setPointerCapture(e.pointerId)
   pointer={...point(e),id:e.pointerId}
  }
  canvas.onpointercancel=()=>pointer=null
  canvas.onpointerup=e=>{
   if(pointer?.id!==e.pointerId)return
   const q=point(e),dx=q.x-pointer.x,dy=q.y-pointer.y
   pointer=null
   if(hasBall&&hypot(dx,dy)>19)throwBall(p.x+dx*1.6,p.y+dy*1.15)
   else if(!hasBall&&api.canThrow()&&House.pickupAt('spring',q.x,q.y))goal=bank
   else if(abs(q.x-anchor.x)<37&&q.y<285)catchRope()
   else if(q.y>391)api.close()
   else goal={x:clamp(q.x,179,622),y:clamp(q.y,268,364)}
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'||k==='tab')return false
   if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k))keys.add(k)
   if(!e.repeat){
    if(k==='r')catchRope()
    if(k===' '||k==='enter'){
     if(mode==='swing')letGo()
     // A short wait keeps an eager second press from skipping the landing.
     else if(!hasBall&&landing){if(t-landing.t>1.2)catchRope()}
     else throwBall(p.x+(abs(p.dx)>.4?p.dx:p.x>446?-1:1)*193,p.y+p.dy*81)
    }
   }
   return true
  }
  const up=e=>keys.delete(e.key.toLowerCase()),blur=()=>{keys.clear();pointer=null}
  window.addEventListener('keyup',up)
  window.addEventListener('blur',blur)
  const observer=new ResizeObserver(resize)
  observer.observe(el);resize()
  draw(0);raf=requestAnimationFrame(frame)
  return {key,destroy(){
   closed=true;cancelAnimationFrame(raf)
   observer.disconnect()
   window.removeEventListener('keyup',up)
   window.removeEventListener('blur',blur)
   history.swam=true
   api.save()
  }}
 }

 // All three close-ups share the room's pixel grid. On phones keep the full
 // width so that both matching edges of each reflection stay on-screen.
 const smooth=q=>clamp(q)**2*(3-2*clamp(q))
 function caption(g,str,x,y,size,color='#fff5d6',shade='#341c18'){
  g.save()
  g.font='bold '+size+'px Cedar';g.textAlign='center';g.textBaseline='middle'
  if(shade){g.fillStyle=shade;g.fillText(str,x+1,y+1.7)}
  g.fillStyle=color;g.fillText(str,x,y)
  g.restore()
 }
 function ring(g,x,y,r,col,w=1,e=r){
  g.beginPath();g.ellipse(x,y,r,e,0,0,turn);g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function counter(host,s,api,setup){
  const keys=setup===brewing?[...TeaLife.leaves,'teacoals']:['teabowls','fernbridge']
  return TeaLife.prepare(host,keys,()=>worktop(host,s,api,setup))
 }
 function worktop(host,s,api,setup){
  host.innerHTML='<section class="ff-table"><canvas width="1280" height="720" tabindex="0"></canvas><p role="status"></p></section>'
  const el=host.querySelector('.ff-table'),canvas=el.querySelector('canvas'),words=el.querySelector('p')
  el.classList.toggle('ff-hob',setup===brewing)
  const g=canvas.getContext('2d')
  g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingEnabled=false
  const hand={clock:0,decoration:0,focus:0,keys:false,tall:false}
  function layout(){
   const tall=setup===brewing&&el.clientWidth>0&&el.clientWidth<el.clientHeight*.92
   if(hand.tall===tall)return
   hand.tall=tall
   el.classList.toggle('ff-upright',tall)
   canvas.width=tall?760:1280;canvas.height=tall?1392:720
   g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingEnabled=false
  }
  layout()
  const resize=new ResizeObserver(layout);resize.observe(el)
  const art=id=>LeafLight.plate(id,api.art(id),s)
  function show(line,swatch=''){
   if(words.textContent!==line)words.textContent=line
   if(words.dataset.swatch!==swatch){
    words.dataset.swatch=swatch
    words.style.setProperty('--liquor',swatch||'transparent')
   }
  }
  const table=setup(g,s,api,hand,art,show)
  canvas.setAttribute('aria-label',table.label)
  canvas.focus({preventScroll:true})
  function pt(e){
   const r=canvas.getBoundingClientRect()
   return {x:(e.clientX-r.left)*canvas.width/scale/r.width,y:(e.clientY-r.top)*canvas.height/scale/r.height}
  }
  // A tall window sees more of the bowls' table. The fern and the sun fold
  // over the edge once. Past that it is bare boards, turned about so that no
  // knot lines up.
  let wood,folds
  function fold(below){
   const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
   c.width=1280;c.height=170
   g.scale(1,below?-1:1);g.drawImage(art('teabowls'),0,below?-720:0);g.resetTransform()
   // Leaves are greener than the wood or the cloth. The rest is light, which
   // is gone a little way out. Two tips reach over the cloth and its stitches.
   const pix=g.getImageData(0,0,1280,170),q=pix.data
   for(let y=0,i=0;y<170;y++)for(let x=0;x<1280;x++,i+=4){
    const leaf=!below&&(y<66?x<350:y<112?x<246:x<72||y<127&&x>200&&x<246)&&q[i+1]>q[i]*.86&&q[i+1]>q[i+2]*1.25
    q[i+3]=leaf?255:Math.round(255*(1-smooth(y/62)))
   }
   g.putImageData(pix,0,0)
   return c
  }
  function tabletop(g,below,gap,w){
   wood??=LeafLight.plate('teabowls',api.art('teabowls'),{minute:0,rain:0})
   folds??=[fold(false),fold(true)]
   for(let y=0,i=0;y<gap;y+=97,i++){
    const flip=i%2===0,turned=i%4>1
    g.save();g.translate(turned?w:0,below?y:-y);g.scale(turned?-1:1,flip?-1:1)
    g.drawImage(wood,0,623,w,97,0,below===flip?-97:0,w,97)
    g.restore()
    if(i&&flip)fill(g,0,(below?y:-y)-1,w,3,'#2a0f0c')
   }
   g.save();if(!below)g.scale(1,-1)
   g.drawImage(folds[+below],0,0);g.restore()
   const dim=table.dim?.()||0
   if(dim){g.globalAlpha=dim;fill(g,0,below?0:-gap,w,gap,'#140f18')}
   return 1
  }
  let active=null,closed=false,raf=0,last=0
  canvas.onpointerdown=e=>{
   if(active||e.button)return
   const q=pt(e),n=table.hit(q)
   if(n<0)return
   hand.keys=false
   canvas.setPointerCapture(e.pointerId)
   active={...q,n,id:e.pointerId}
   hand.focus=n
  }
  canvas.onpointermove=e=>{
   if(e.pointerId!==active?.id)return
   const q=pt(e)
   if(table.slide&&hypot(q.x-active.x,q.y-active.y)>12)table.slide(active.n,q)
  }
  canvas.onpointerup=e=>{
   if(e.pointerId!==active?.id)return
   const q=pt(e),n=table.hit(q)
   if(n===active.n&&hypot(q.x-active.x,q.y-active.y)<36)table.take(n)
   else if(table.swap&&n>=0&&n!==active.n)table.swap(active.n,n)
   cancel()
  }
  function cancel(){active=null;table.slide?.(-1)}
  canvas.onpointercancel=cancel
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='tab'||k==='escape'||e.target?.tagName==='BUTTON')return false
   if(!['arrowup','arrowdown','arrowleft','arrowright',' ','enter','e'].includes(k))return false
   hand.keys=true
   if(k.startsWith('arrow')){
    const n=table.move(hand.focus,k)
    if(e.shiftKey&&table.swap&&n!==hand.focus)table.swap(hand.focus,n)
    hand.focus=n
   }else if(!e.repeat)table.take(hand.focus)
   return true
  }
  function frame(now){
   if(closed)return
   raf=requestAnimationFrame(frame)
   if(document.hidden){last=now;return}
   if(last&&now-last<1000/45)return
   const dt=last?clamp((now-last)/1000,0,.08):0
   last=now
   hand.clock+=dt
   if(!s.calm)hand.decoration+=dt
   table.paint(dt)
  }
  table.paint(0)
  window.Scene?.beyond?.(el,canvas,setup===brewing?14:64,setup===brewing?14:22,setup===mirrors&&tabletop)
  raf=requestAnimationFrame(frame)
  return {key,destroy(){closed=true;resize.disconnect();cancelAnimationFrame(raf);api.save()}}
 }
 // A narrow jet accelerates away from the lip. Broken streaks of
 // reflected copper follow the stream rather than moving with the pot.
 function pourStream(g,x,y,bx,by,w,t,c,level,cy,h){
  if(w<=0)return
  // Follow the near meniscus down into an almost-empty kettle.
  // The target must stay behind the front rim.
  const back=cy+h*((1-level)*1.85+.09-.93)
  by=min(cy+h-8,max(by,back+9))
  const {line,oval:disc,dot}=SceneRaster.pens(g)
  const jet=(f,d=0)=>[
   bx-(bx-x)*(1-f)**2+d*w*(1-.4*f)+sin(t*12-f*9)*sin(f*PI),
   y+(by-y)*f*f+24*f*(1-f)
  ]
  g.save()
  for(const [a,k,dx,alpha] of [[12,'#373340',0,.47],[10,c,0,.79],[4,'#ffefb3',-2,.38],[2,'#f1fbce',-4,.82]]){
   g.globalAlpha=alpha
   g.strokeStyle=k
   for(let j=0;j<4;j++){
    g.beginPath();g.moveTo(...jet(j/4,dx))
    g.quadraticCurveTo(...jet((j+.5)/4,dx),...jet((j+1)/4,dx))
    g.lineWidth=a*w*(1-j*.125);g.stroke()
   }
  }
  g.globalAlpha=1
  for(let i=0;i<12;i++){
   const f=(t*1.61+seed(i))%.97,k=seed(i+2)*6-3
   line(...jet(f,k),...jet(f+.016,k),'#fffedea5')
  }
  disc(bx,by,9*w,3*w,'#5e33189f')
  for(let i=0;i<12;i++){
   const f=(t*1.92+seed(i+11))%1
   const u=bx+sin(7*i)*f*31*w,v=by-(44+seed(i)*48)*f*(1-f)*w
   disc(u,v,w,1.6*w,c)
   dot(u,v-1,'#fffad0')
  }
  for(let i=0;i<2&&by>back+5;i++){
   const f=(t*2+i*.5)%1
   ring(g,bx,by,(9+f*20)*w,'#ffe9b291',1.3,(3+f*6)*w)
  }
  g.restore()
 }
 function stream(g,x,y,bx,by,w,t,c){
  const k=sin(t*9)*1.6
  for(const [width,color,shift] of [[11,c,0],[5,'#ffedbd77',-2],[1.5,'#fff9e1de',-3]]){
   if(w<=0)continue
   g.beginPath();g.moveTo(x+shift,y)
   g.quadraticCurveTo(bx+k+shift,y+12,bx+shift,by)
   g.lineWidth=width*w;g.strokeStyle=color;g.stroke()
  }
  for(let i=0;i<5;i++){
   const a=(t*2+i/5)%1
   fill(g,bx+sin(7*i)*a*21,by-36*a*(1-a),w*2.8,2.1,'#ffefc8')
  }
 }
 const teaKinds=[
  {name:'Meadow',heat:'Pearls',time:3.1,hue:[169,188,64],deep:[71,78,27],note:'Sweet grass and new peas.'},
  {name:'Orchard',heat:'Plume',time:4.6,hue:[222,99,28],deep:[91,24,10],note:'Roasted apricot. A little smoke.'},
  {name:'White Hart',heat:'Song',time:5.3,hue:[157,69,104],deep:[55,24,62],note:'Rose hips and wild plums.'}
 ]
 function liquor(n,q){
  const kind=teaKinds[n],low=q<=1?[244,213,139]:kind.hue,high=q<=1?kind.hue:kind.deep
  const a=clamp(q>1?q-1:q)
  return 'rgb('+high.map((c,i)=>round(low[i]*(1-a)+a*c)).join(',')+')'
 }
 // The iron shows through the water while the kettle stands on the coals.
 const clear='rgba(66,104,116,.7)'
 // A bead of air swells on its way up, lit from the upper left like the pot,
 // and opens into a thin ring at the top.
 function bead(g,x,y,r,a){
  const {oval:disc,dot}=SceneRaster.pens(g)
  g.save();g.scale(1/scale,1/scale)
  x*=scale;y*=scale;r*=scale
  if(a>.9){g.globalAlpha=(1-a)*7;ring(g,x,y,r*(1+(a-.9)*7),'#d5f1ea',1,r*(.7+(a-.9)*4));g.restore();return}
  disc(x,y+.6,r+1,r+.4,'#263a41');disc(x,y,r,r-.4,'#78979a')
  if(r>2){disc(x-.5,y-.8,r-1.6,r-2,'#9fbab4');dot(x+r*.2,y+r*.55,'#d3dfc9',2)}
  dot(x-r*.5,y-r*.5,'#fbfff0',2)
  g.restore()
 }
 function steep(g,x,y,w,h,level,col,t,n,ripple,showLeaves=false){
  g.save()
  g.beginPath();g.ellipse(x,y,w,h,0,0,turn);g.clip()
  // The liquor meets the front lip while rising up the far wall.
  const height=(1-level)*h*1.85+h*.09
  if(level>0){
   g.beginPath();g.ellipse(x,y+height,w+1,h*.93,0,0,turn);g.clip()
   fill(g,x-w-2,y-h,w*2+4,h*2,col)
   const shade=g.createLinearGradient(x,y-h,x,y+h)
   shade.addColorStop(0,'#290e12a6');shade.addColorStop(.56,'#31162400');shade.addColorStop(1,'#ffc4524a')
   fill(g,x-w-2,y-h,w*2+4,h*2,shade)
   g.save();g.translate(x,y+height);g.scale(1,h/w)
   const edge=g.createRadialGradient(0,0,w*.28,0,0,w)
   edge.addColorStop(0,'#ffffff00');edge.addColorStop(.69,'#74393308');edge.addColorStop(.88,'#2e182346');edge.addColorStop(.98,'#21101ac0')
   fill(g,-w,-w,2*w,2*w,edge)
   g.restore()
   ring(g,x,y+height,w-1,h>50?'#f6f4d58e':'#ffdf8f94',1.5,h*.93)
   ring(g,x,y+h*.21,w*.88,'#fffde03f',1.5,h*.65)
   for(let j=0;j<12;j++){
    const a=j*3.2
    g.globalAlpha=.44+.25*sin(j*5+t*2)
    fill(g,round(x+cos(a)*w*.82+2*sin(t+j)),round(y+height+sin(a)*h*.69),1.5+j%7,1.5,'#fffce2')
   }
   g.globalAlpha=1
   if(ripple){
    for(let i=0;i<2;i++){
     const q=(t*2+i*.5)%1
     g.globalAlpha=(1-q)*.7;ring(g,x,y+height,1+w*q*.64,'#f5ecb5',2,1+h*q*.6)
    }
    g.globalAlpha=1
   }
  }
  if(showLeaves)for(let i=0;i<(level?22:50);i++){
   const a=seed(i)*turn+.33*t,dist=.19+.67*seed(i+17)
   const lx=level?x+w*dist*sin(a):x+(seed(i)-.5)*82
   const ly=level?y+height+cos(a)*dist*h*.86:y+h-seed(i+50)*20-3
   g.save();g.translate(round(lx),round(ly));g.rotate(i+a)
   oval(g,0,0,5,1.85,['#635721','#4d281a','#571b23'][n])
   fill(g,-4,0,6.5,1,n===0?'#a9a64b':'#ab5732')
   g.restore()
  }
  g.restore()
 }
 // Rigid props on a counter. Register their origin at each spout, so the
 // free stream follows a stable point even while the handle turns.
 let cutouts
 // The counter behind a vessel comes from a second painting, whose boards
 // are not quite the same. Each side eases in between the outline and
 // whatever stands next to it.
 const uncovered=new WeakMap()
 function counterBehind(coals,kettle){
  const both=uncovered.get(coals)||[];uncovered.set(coals,both)
  const n=kettle?0:1
  if(both[n])return both[n]
  const [x,y,r,b,sides]=kettle?[8,136,392,500,[32,14,16,22]]:[378,212,740,502,[22,28,28,26]]
  const w=r-x,h=b-y,c=tile(w*scale,h*scale),W=c.canvas.width,H=c.canvas.height
  c.drawImage(coals,x*scale,y*scale,W,H,0,0,W,H)
  c.globalCompositeOperation='destination-out'
  sides.map(n=>n*scale).forEach((n,i)=>{
   const flat=i%2===0,far=i>1?(flat?W:H):0,near=far?far-n:n
   const fade=flat?c.createLinearGradient(far,0,near,0):c.createLinearGradient(0,far,0,near)
   fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
   fill(c,flat?min(far,near):0,flat?0:min(far,near),flat?n:W,flat?H:n,fade)
  })
  return both[n]={art:c.canvas,x,y,w,h}
 }
 function lift(g,art,coals,kettle,q,f,level,col,t,n,tall=false,jet=stream,trim){
  if(!cutouts)cutouts=[
   new Path2D('M64 292C18 96 345 121 311 292L320 323Q338 324 342 300C345 275 397 294 374 309C321 327 333 358 311 383C263 469 87 463 53 379Q43 339 59 307Q43 298 61 286ZM73 291Q93 214 185 216Q265 218 297 290C323 139 38 140 73 291Z'),
   new Path2D('M489 276Q524 223 595 259L651 308Q670 302 680 293C688 280 716 292 711 307Q682 321 676 353Q672 375 656 384C610 508 476 467 453 400Q371 375 402 307Q421 259 489 292ZM452 377Q440 347 458 317Q461 302 426 305Q393 348 452 377Z')
  ]
  const silhouette=cutouts[kettle?0:1]
  const x=kettle?361:694,y=kettle?300:299,dx=kettle?(tall?-67:149):98,dy=kettle?(tall?129:-110):-91
  // Uncover the hot coals and counter behind the moving vessels.
  const behind=counterBehind(coals,kettle)
  g.drawImage(behind.art,behind.x,behind.y,behind.w,behind.h)
  trim?.()
  g.save()
  g.globalAlpha=.63-.5*q
  if(kettle)oval(g,186+q*80,418,116,36,'#2b0a10')
  else oval(g,560+q*33,440,110,33,'#2b0a10')
  g.restore()
  g.save()
  g.translate(x+dx*q,y+dy*q);g.rotate(q*.48);g.translate(-x,-y)
  g.clip(silhouette)
  g.drawImage(art,0,0,960,540)
  if(kettle)steep(g,187,281,91,59,level,clear,t,n,false)
  else steep(g,557,300,68,46,level,col,t,n,false,true)
  g.restore()
  if(f>0&&f<1)jet(g,x+dx*q,y+dy*q,kettle?(tall?166:553):826,kettle?(tall?619:316):340,clamp(sin(f*PI)*2.5),t,col,f,kettle?(tall?603:300):333,kettle?46:43)
 }
 function brewing(g,s,api,hand,art,show){
  const d=s.discover,desk=art('teawater'),coals=art('teacoals')
  // Cut the lacquered handle off its pin. In portrait the very same
  // patch of bare wall is used again to the right of the upright.
  const refined=s.saunaArt==='refined'
  const jet=refined?pourStream:stream
  let handle
  if(refined){
   const wall=desk.getContext('2d'),cut=tile(140,44)
   cut.beginPath()
   path(cut,[3,14,27,14,35,2,46,3,57,8,111,2,124,2,134,10,138,23,132,36,123,43,105,43,57,36,45,42,33,40,27,31,3,31],'#0000')
   cut.clip()
   cut.drawImage(desk,233,21,140,44,0,0,140,44)
   handle=cut.canvas
   wall.drawImage(desk,378,14,82,56,253,14,122,56)
   wall.drawImage(desk,385,19,74,7,253,19,14,10)
  }
  function valve(age){
   const active=age>0&&age<1.14
   const swing=active?(s.calm?1:smooth(age*6)*smooth((1.14-age)*6)):0
   g.save();g.translate(174.75,32.25);g.rotate(swing*.53)
   g.globalAlpha=.55
   g.drawImage(handle,2,-12,105,33)
   g.globalAlpha=1
   g.drawImage(handle,0,-16.5,105,33)
   g.restore()
   // Small slotted screw down the centre of the spindle.
   oval(g,174.75,32.25,7.5,7.5,'#612005');oval(g,174,32,6.5,6.5,'#ffd884')
   oval(g,174.5,33,5.5,5,'#ba5b19')
   g.save();g.translate(174.75,32.25);g.rotate(swing*.53)
   path(g,[-3,3,3,-3],'#4b1409',2)
   path(g,[-4,2,2,-4],'#fff2ba',1);g.restore()
  }
  const points=[[175,60,132,65],[417,86,72,88],[571,86,72,88],[724,86,72,88],[186,317,148,146],[555,347,133,122],[826,364,84,91],[861,132,72,74]]
  // Keep the narrow workbench at hand scale. The jars sit above the
  // kettle. The pot and cup share the lower board, within thumb reach.
  const tallPoints=[[175,267,132,65],[100,86,72,88],[254,86,72,88],[407,86,72,88],[186,524,148,146],[165,857,133,125],[436,874,95,104],[473,449,91,107]]
  const targets=()=>hand.tall?tallPoints:points
  let shelf,bare
  // Only the leaves and their ink, without the boards behind them.
  function ivy(desk){
   const c=tile(232,211)
   c.drawImage(desk,1048,0,232,211,0,0,232,211)
   const all=c.getImageData(0,0,232,211),q=all.data,leaf=new Uint8Array(232*211)
   for(let i=0;i<leaf.length;i++)if(q[i*4+1]>40&&q[i*4+1]>q[i*4]*.92)leaf[i]=1
   for(let y=0;y<211;y++)for(let x=0;x<232;x++){
    let near=0
    for(let v=max(0,y-2);v<=min(210,y+2);v++)for(let u=max(0,x-2);u<=min(231,x+2);u++)near+=leaf[v*232+u]
    if(near<4)q[(y*232+x)*4+3]=0
   }
   c.putImageData(all,0,0)
   return c.canvas
  }
  // A length of board whose ends ease into whatever lies beneath.
  function feather(src,x,y,w,h,left,right){
   const c=tile(round(w*scale),round(h*scale)),W=c.canvas.width,H=c.canvas.height
   c.drawImage(src,x*scale,y*scale,W,H,0,0,W,H)
   c.globalCompositeOperation='destination-out'
   for(const [n,from,to] of [[left,0,left*scale],[right,W,W-right*scale]])if(n){
    const fade=c.createLinearGradient(from,0,to,0)
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
    fill(c,min(from,to),0,n*scale,H,fade)
   }
   return c.canvas
  }
  function upright(){
   if(!shelf){
    const c=tile(760,1392)
    c.scale(scale,scale)
    function cut(src,x,y,w,h,u,v,ww=w,hh=h){
     c.drawImage(src,x*scale,y*scale,w*scale,h*scale,u,v,ww,hh)
    }
    cut(desk,317,0,570,207,0,0)
    // The empty counter lies under the kettle at the same spot, so nothing
    // shifts when it lifts. The jars have moved up, so their end of the wall
    // repeats the bare boards beside the tap, each length easing into the next.
    cut(coals,0,0,570,540,0,207)
    for(const [y,h,from] of [[0,54,284],[54,182,222]]){
     const w=328-from,over=w>60?26:14
     for(let x=328-over;x<570;x+=w-over)c.drawImage(feather(coals,from,y,w,h,over,0),x,207+y,w,h)
    }
    bare=tile(1280,720).canvas
    bare.getContext('2d').drawImage(c.canvas,0,276,760,720,0,0,760,720)
    // Its shadow ran on beneath the teapot. Let it fade out instead.
    const kettle=tile(516,720)
    kettle.drawImage(desk,0,0,516,720,0,0,516,720)
    kettle.globalCompositeOperation='destination-out'
    const fade=kettle.createLinearGradient(456,0,514,0)
    fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
    fill(kettle,440,430,76,290,fade)
    kettle.clearRect(438,0,78,314)
    const wall=kettle.createLinearGradient(424,0,438,0)
    wall.addColorStop(0,'#0000');wall.addColorStop(1,'#000')
    fill(kettle,424,0,14,314,wall);kettle.clearRect(400,0,38,250)
    c.drawImage(kettle.canvas,0,207,387,540)
    cut(desk,390,215,570,319,0,725)
    // Bare wood over the tip of the ivy, which hangs further up here.
    c.drawImage(feather(coals,527,215,110,54,18,18),432,725,110,54)
    for(const y of [207,725]){
     fill(c,0,y,570,6,'#35170e')
     fill(c,0,y+6,570,3,'#e38943')
     fill(c,0,y+9,570,13,'#210c1063')
    }
    cut(desk,335,177,477,28,0,724,570,31)
    fill(c,0,755,570,5,'#21111768')
    c.drawImage(ivy(desk),357,207,213,199)
    shelf=c.canvas
   }
   g.drawImage(shelf,0,0,570,1044)
   g.save();g.translate(474,443);g.scale(1.33,1.33);g.translate(-870,-125)
   Blends.cover(g,bits)
   g.restore()
  }
  // The front of the upper board crosses the top of the pot's place.
  function ledge(){
   g.drawImage(shelf,0,724*scale,760,31*scale,390,214,570,31)
   fill(g,390,245,570,5,'#21111768')
  }
  function station(x,y){g.save();if(hand.tall)g.translate(x,y)}
  const aqua='#89bbbd'
  let tea=-1,fillAt=null,moveAt=null,steepAt=null,cupAt=null,servedAt=null,cold=0,density=0,alert='',until=-1,song=false
  const pause=d.kettleBrew
  let bits=(pause?.bits??d.teaMix??0)&d.foraged
  if(pause){
   ;({tea=-1,fillAt=null,moveAt=null,steepAt=null,cupAt=null,servedAt=null,cold=0,density=0,song=false}=pause)
   hand.clock=pause.clock
  }
  // Pause the steep when leaving the counter, even halfway through pouring.
  // The room, the recipe book and the kettle can all be closed independently.
  const session=d.kettleBrew=pause||{}
  function keep(){
   if(d.kettleBrew===session)Object.assign(session,{tea,bits,clock:hand.clock,fillAt,moveAt,steepAt,cupAt,servedAt,cold,density,song})
  }
  const duration=pause?.duration??(s.calm?.44:1.43)
  session.duration=duration
  const personal=window.Ceramics?.selected(s)
  // Reuse the wood grain of the empty counter under the personal cup.
  // Only its footprint changes. Keep the hand-cut outer rim of the coaster.
  if(personal){
   const counter=desk.getContext('2d'),wood=tile(276,246)
   wood.drawImage(coals,485*scale,261*scale,276,246,0,0,276,246)
   wood.globalCompositeOperation='destination-in'
   const edge=wood.createRadialGradient(138,118,103,138,118,136)
   edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0')
   fill(wood,0,0,276,246,edge)
   counter.save();counter.scale(scale,scale)
   counter.drawImage(wood.canvas,721.5,261,207,184.5)
   oval(counter,825,406,78,45,'#471d11')
   ring(counter,825,406,77,'#bf5722',1.6,45)
   for(let j=0;j<10;j++)ring(counter,825,406,51+2.25*j,j%2?'#2b100f6e':'#ff91271c',1,29+1.4*j)
   for(let j=0;j<285;j++){
    const angle=j*2.39,r=seed(j)*18+54
    fill(counter,823+cos(angle)*r,406+sin(angle)*r*.59,1+seed(j+3)*5,1,j%2?'#e77f302e':'#2c0e093f')
   }
   oval(counter,829,412,62,34,'#1f0c0fc8')
   counter.restore()
  }
  function myCup(level,color){
   Ceramics.draw(g,s,826,436,151,149,{level,color,angle:.55})
  }
  // A pinch can be tipped from any tin by dragging toward the pot.
  // A tap on the same object remains equivalent on a small screen.
  let scoop=null,tipped=null
  function servingSpoon(g,x,y,n){
   g.save();g.translate(round(x),round(y));g.rotate(-.28)
   oval(g,3,7,36,16,'#1f10167d')
   path(g,[9,-4,104,-3,111,0,110,6,103,9,13,6],'#451919')
   path(g,[10,-3,103,-2,109,1,106,5,103,6,13,3],'#ac5724')
   path(g,[18,-3,103,-2,106,0,19,0],'#ffc076')
   oval(g,0,0,32,17,'#44181a')
   oval(g,0,-3,32,15,'#d28138')
   oval(g,0,-3,29,13,'#73301c')
   ring(g,0,-3,31,'#ffd586',1.5,14)
   dryLeaves(g,n,0)
   g.restore()
  }
  function dryLeaves(g,n,fall){
   for(let j=0;j<38;j++){
    const a=j*2.4,b=seed(j+23),x=cos(a)*23*b,y=-3+sin(a)*10*b
    const v=clamp(fall*1.6-.6*b)
    g.save();g.translate(x+sin(j)*v*20,y+v*v*60);g.rotate(a+v*3)
    oval(g,0,0,5.7,2.7,['#38421b','#603118','#592430'][n])
    fill(g,-4,-1,7,1.5,['#97af36','#d9782d','#ce6a83'][n])
    g.restore()
   }
  }
  const stage=age=>age<1.65?-1:age<4.7?0:age<8?1:2
  const heatNow=()=>stage(hand.clock-fillAt)
  const strength=()=>steepAt==null?0:max(0,(hand.clock-steepAt)/Blends.steepTime(teaKinds[tea].time,bits))*(cold<0?.83:cold>0?1.16:1)
  function remark(text,delay=2.1){alert=text;until=hand.clock+delay}
  function info(){
   if(hand.clock<until){show(alert);return}
   if(servedAt!=null){
    const taste=Blends.taste(tea,bits,cold,density)
    if(hand.clock-servedAt<3.4)show(taste)
    else show('Take the cup. '+(!d.railBridge?'I saved spring water for the bowls.':''))
   }else if(cupAt!=null||moveAt!=null&&steepAt==null)show('')
   else if(steepAt!=null)show('Pour when the tea matches the dot on its jar.',liquor(tea,1))
   else if(fillAt==null)show(tea>=0?Blends.title(tea,bits,false)+'  ·  Fill from the tap.':d.foraged?'Fresh leaves in the green book. Or brew straight from a jar.':'Turn the brass tap to fill the kettle.')
   else if(tea<0)show('Choose a jar of leaves. Its label says when to pour.')
   else{
    const clue=['tiny pearls at the bottom','a plume of steam','the kettle to sing'][tea]
    const blend=teaKinds[tea]
    const missed=heatNow()>tea
    if(missed)show(blend.name+' likes cooler water. Try the tap again, or pour now.')
    else show(blend.name+'  ·  Wait for '+clue+', then pour from the kettle.')
   }
  }
  function take(i){
   act(i)
   keep()
  }
  function act(i){
   if(i===7){
    keep()
    Blends.book(s,api,()=>api.show('The spring kettle',host=>counter(host,s,api,brewing)))
    return
   }
   const t=hand.clock
   if(servedAt!=null){
    if(i!==6){remark('The tea is ready. Take the cup.',1.3);return}
    const good=cold===0&&density>=.72&&density<=1.32
    d.teaCups=(d.teaCups||0)+1
    if(good)d.teaBlends=(d.teaBlends||0)|(1<<tea)
    if(tea===2&&good)d.stagTea=s.elapsed+240
    const cup=Blends.record(s,tea,bits,cold,density,liquor(tea,density))
    delete d.kettleBrew
    api.close()
    if(window.TeaLife?.served)TeaLife.served(s,api,cup)
    else{
     api.fx('sip',.83);api.hold('drink',1.2)
     if(tea===2&&good)api.toast('The blue jar reads “At dusk, sit still by the falls.”',4100)
     else if(!d.railBridge)api.toast('I saved spring water for the bowls.',3100)
    }
    api.save()
    return
   }
   if(cupAt!=null)return
   if(moveAt!=null){
    if(steepAt==null)return
    if(i!==5){remark('Tip the pot to fill the cup.',1.35);return}
    cupAt=t
    density=strength()
    until=-1;api.fx('water',.44);api.fx('mug',.66)
    return
   }
   if(i===0){
    fillAt=t;song=false;until=-1
    d.stoveEnd=s.elapsed+156
    api.fx('water',.72);api.fx('peg',.66)
    return
   }
   if(i<=3){
    tea=i-1
    tipped=s.calm?null:t
    api.fx('cloth',.72);api.fx('mug',.6)
    until=-1
    if(tea===2)remark('White Hart. “At dusk, sit still by the falls.”',1.8)
    return
   }
   if(fillAt==null){remark('The kettle is empty. There’s a brass tap above it.');return}
   if(tea<0){remark('A few leaves from a jar first.');return}
   if(i!==4){remark('Pour from the iron kettle.');return}
   if(heatNow()<0){remark('Cold water. Give it a moment.',1.1);return}
   moveAt=t
   cold=heatNow()-tea;until=-1
   api.fx('water',.57);api.fx('mug',.59)
  }
  function label(i){
   const x=points[i+1][0],kind=teaKinds[i]
   const active=i===tea
   g.save()
   g.translate(x,105)
   fill(g,-49,-30,98,63,active?'#452010':'#201411')
   fill(g,-48,-29,96,60,active?'#ffe079':'#d9ae66')
   fill(g,-46,-27,92,56,active?'#f8d99e':'#eddaab')
   // A paper band with a foil edge, creased over the glaze.
   const paper=g.createLinearGradient(-46,0,46,0)
   ;['#49150e78','#f795360c','#fff8bb30','#f68b1808','#310e1594'].forEach((c,i)=>paper.addColorStop(i/4,c))
   fill(g,-46,-27,92,56,paper)
   for(let i=0;i<55;i++)fill(g,-44+round(seed(i+12)*86),-26+round(seed(i)*53),1+4*seed(i+5),1,'#904a1a20')
   caption(g,kind.name,0,-14,15,'#36201c',null)
   caption(g,kind.heat,11,11,17,'#522f24',null)
   oval(g,-30,9,10,10,'#4b251a');oval(g,-30,9,8.7,8.7,liquor(i,1))
   if(refined){
    const gild=active?'#ffe99a':'#cc8c41'
    for(const k of [-1,1]){
     path(g,[k*48,20,k*55,23,k*55,31,k*48,29],'#773218')
     path(g,[k*48,22,k*55,24],gild,1)
     path(g,[k*47,32,k*31,36,k*13,37],gild,1.4)
     path(g,[k*46,35,k*30,39,k*13,40],'#511710',1.4)
     path(g,[k*43,-31,k*16,-32,k*4,-30],gild,1.2)
     oval(g,k*44,24,2,2,'#6f371c')
     oval(g,k*44,23.6,1,1,'#ffd786')
    }
    Blends.sealMark(g,i,0,38,1)
    if(active){
     const sheen=hand.decoration
     path(g,[-42,-55,-27,-49,0,-46,27,-49,42,-55],'#ffdb74',1.4)
     glow(g,sin(sheen*1.5)*25,-46,14,'#ffdf83',.57)
    }
   }else if(i===2){
    // A setting sun between two antlers, embossed just above the paper.
    oval(g,0,-35,3.4,3.4,'#ffcb6b')
    for(const k of [-1,1]){
     path(g,[2*k,-31,9*k,-34,11*k,-39],'#ffd680',1.6)
     path(g,[9*k,-34,15*k,-35,17*k,-38],'#ffd680',1.6)
    }
   }
   if(active){
    fill(g,-42,26,83,1,'#60310e')
    glow(g,-3,-80,30,'#ffe46e',.31)
   }
   g.restore()
  }
  function pour(when){
   const a=clamp((hand.clock-when)/duration)
   return [s.calm?0:smooth(a*4)*smooth((1-a)*4),smooth((a-.22)/.54),a]
  }
  function paint(){
   const t=hand.clock,u=hand.decoration,age=fillAt==null?-1:t-fillAt
   if(hand.tall)upright()
   else{
    g.drawImage(desk,0,0,960,540)
    g.drawImage(desk,411*scale,177*scale,163*scale,27*scale,767,177,163,27)
    g.drawImage(desk,786*scale,177*scale,34*scale,27*scale,917,177,34,27)
    Blends.cover(g,bits)
   }
   station(-390,510)
   if(personal&&cupAt==null)myCup(0,null)
   g.restore()
   station(-317,0)
   for(let j=0;j<3;j++)label(j)
   g.restore()
   station(0,207)
   if(refined)valve(age)
   glow(g,187,463,106,'#ff621c',.28+.04*sin(u*6.3))
   if(steepAt==null&&moveAt!=null&&t-moveAt>=duration)steepAt=t
   if(servedAt==null&&cupAt!=null&&t-cupAt>=duration){servedAt=t;api.fx('mug',.62)}
   if(age>0&&moveAt==null){
    steep(g,187,281,91,59,smooth(age/1.14),clear,u,0,age<1.5)
    if(age<1.14){
     jet(g,202,151,202,292+28*(1-age/1.14),clamp((1.14-age)*8),u,aqua,smooth(age/1.14),281,59)
     g.drawImage(desk,239,206,58,33,179.25,154.5,43.5,24.75)
    }
    if(age>=1.65){
     const st=heatNow()
     for(let i=0;i<10+st*19;i++){
      const a=(u*(.6+seed(i))+seed(i+8))%1
      bead(g,125+seed(i+4)*125,308-46*a,(2.1+st+.8*sin(i))*(.6+.4*a),a)
     }
     SceneRaster.vapor(g,185,276,u,st===0?.06:st===1?.9:1.2,st===2?1.47:1)
     if(st===2){
      if(!song){song=true;api.fx('kettle',.98)}
      if(!s.calm)SceneRaster.vapor(g,360,300,u,1.35,1.1)
      const by=209+round(sin(u*4)*3)
      for(const [x,y] of [[312,by],[326,by-4]]){
       oval(g,x,y,5,3.8,'#ffdeb0')
       fill(g,x+2,y-15,3,15,'#ffdeb0')
      }
      path(g,[314,by-15,331,by-20,331,by-15,314,by-10],'#ffdeb0')
     }
    }
   }
   g.restore()
   if(tea>=0){
    station(-390,510)
    const [h,a]=moveAt==null?[0,0]:pour(moveAt)
    const [k,b]=cupAt==null?[0,0]:pour(cupAt)
    const shade=liquor(tea,cupAt!=null?density:strength())
    if(cupAt==null){
     steep(g,557,300,68,46,a,shade,u,tea,a>0&&a<1,true)
     Blends.infusion(g,bits,u,a)
     if(a>0)SceneRaster.vapor(g,550,282,u,.47)
    }else{
     if(personal)myCup(b,shade)
     else steep(g,826,333,65,43,b,shade,u,tea,b<1)
     SceneRaster.vapor(g,822,335,u,b*.42,.85)
     if(b<1||k>0){
      if(!s.calm)lift(g,desk,coals,false,k,b,1-b,shade,u,tea,false,jet,hand.tall?ledge:null)
      else steep(g,557,300,68,46,1-b,shade,u,tea,false,true)
     }
    }
    g.restore()
    station(0,207)
    if(moveAt!=null&&(a<1||h>0)){
     if(!s.calm)lift(g,desk,hand.tall&&bare||coals,true,h,a,1-a,aqua,u,tea,hand.tall,jet)
     else steep(g,187,281,91,59,1-a,clear,u,0,false)
    }
    g.restore()
   }
   if(scoop)servingSpoon(g,scoop.x,scoop.y,scoop.tea)
   if(tipped!=null&&t-tipped<.48&&moveAt==null){
    station(-390,510);g.translate(557,269);g.globalAlpha=1-smooth((t-tipped-.33)/.15)
    dryLeaves(g,tea,(t-tipped)/.48);g.restore()
   }
   if(hand.keys){
    const [x,y,w,h]=targets()[hand.focus]
    for(const i of [-1,1])for(const j of [-1,1]){
     const l=x+i*(w-5),top=y+j*(h-7)
     path(g,[l,top-j*17,l,top,l-i*17,top],'#fff2a9',3)
    }
   }
   keep();info()
  }
  return {
   label:'Tea hearth. Arrows and Enter choose the tap, a tea jar, the hot kettle, the steeping pot and your cup. The green book holds blends.',
   take,paint,
   slide(i,q){
    scoop=i>=1&&i<=3&&moveAt==null?{...q,tea:i-1}:null
   },
   swap(i,target){
    if(i===0&&target===4||i>=1&&i<=4&&target===5||i===5&&target===6)take(i)
   },
   move(n,k){
    if(hand.tall&&k==='arrowdown')return [4,0,0,7,5,5,6,6][n]
    if(hand.tall&&k==='arrowup')return [1,1,2,3,0,4,7,3][n]
    if(k==='arrowdown')return [4,5,5,6,4,5,6,6][n]
    if(k==='arrowup')return [0,1,2,3,0,2,7,7][n]
    if(k==='arrowleft')return [6,0,1,2,7,4,5,3][n]
    return [1,2,3,7,5,6,0,4][n]
   },
   hit:q=>targets().findIndex(([x,y,w,h])=>abs(q.x-x)<w&&abs(q.y-y)<h)
  }
 }
 // The three geared seats are stationary. Swapping moves the porcelain
 // (including its angle), while turning acts on that seat and its neighbors.
 // Left + center cancels both of them, turning only the far right. The
 // inverse trick works for left. Every arrangement has a solution.
 function mirrors(g,s,api,hand,art,show){
  const d=s.discover,cloth=art('teabowls'),photo=art('fernbridge')
  const cx=[167,477,788],y=267
  const m=d.teaMirrors??={order:[2,0,1],angles:[7,5,6],wet:[false,false,false],turns:0}
  const served=()=>d.teaCups>0
  const arrival=[-10,-10,-10]
  const slips=[0,0,0],offsets=[0,0,0],wakeAt=[-10,-10,-10]
  let slideId=-1,point=null,end=d.railBridge?-9:null,click=false
  const all=()=>m.wet.every(Boolean)
  const correct=i=>m.order[i]===i&&m.angles[i]===0
  function inspect(){
   if(d.railBridge)return
   if(!served())show('Three empty bowls. I’ll brew some tea at the kettle and save a little water.')
   else if(!all())show('A little spring water in each bowl should catch the light.')
   else if(m.turns<2)show(hand.keys?'Shift + arrows to swap. Enter to turn.':handWords('Slide bowls to swap. Tap a rim to turn it.'))
   else if(m.turns<6)show('A picture in the water. The rims turn against each other.')
   else if(m.turns<13||m.order.some((id,n)=>id!==n))show('Slide the tree to the left bank. The falls run down the middle.')
   else if(m.turns<20)show('Turning two neighbors once each leaves their pictures still.')
   else show('To turn only the left, turn the middle then the right. It works both ways.')
  }
  function test(){
   if(all()&&m.order.every((_,i)=>correct(i))){
    d.railBridge=true
    end=hand.clock
    slideId=-1
    api.fx('chime',.89)
    show('')
   }else inspect()
   api.save()
  }
  function take(i){
   if(d.railBridge){
    if(hand.clock-end>2.4){api.fx('cloth',.68);api.close()}
    return
   }
   if(!served()){
    api.fx('mug',.54)
    show('The kettle’s on the right. I’ll keep the spring water left over from tea.')
    return
   }
   const id=m.order[i]
   if(!m.wet[id]){
    arrival[id]=hand.clock
    m.wet[id]=true
    api.fx('water',.61)
    test()
    return
   }
   if(!all()){show('The other bowls are still dry.');return}
   const lit=cx.map((_,j)=>correct(j))
   // Each click is a discrete eighth-turn. The easing is visual only.
   for(let j=max(0,i-1);j<=min(2,i+1);j++){
    const turnBy=j===i?1:-1,part=m.order[j]
    m.angles[part]=(m.angles[part]+turnBy+8)%8
    if(!s.calm)offsets[part]-=turnBy
    wakeAt[part]=hand.clock
   }
   api.fx('reel',.75)
   if(cx.some((_,i)=>!lit[i]&&correct(i)))api.fx('bell',.45)
   m.turns++
   test()
  }
  function swap(i,j){
   if(d.railBridge||i===j)return
   if(!all()){inspect();return}
   const a=m.order[i],b=m.order[j]
   m.order[i]=b;m.order[j]=a
   if(!s.calm){
    slips[a]=(slideId===i?point.x:cx[i])-cx[j]
    slips[b]=cx[j]-cx[i]
   }
   wakeAt[a]=wakeAt[b]=hand.clock
   api.fx('mug',.91);api.fx('cloth',.56)
   if(correct(i)||correct(j))api.fx('bell',.45)
   hand.focus=j
   test()
  }
  function slide(i,q){
   if(i===-1){slideId=-1;point=null;return}
   if(d.railBridge||!all())return
   slideId=i;point=q
  }
  function rim(x,Y,id,a){
   g.save();g.translate(x,Y);g.rotate(a)
   // Three different small gold inlays: fir, sun, and reed.
   const gold='#ffe184',edge='#602710'
   for(let i=0;i<8;i++){
    if(i===0){
     const m=id===0?[0,-141,9,-125,-9,-125]:[-9,-134,0,-141,9,-134,0,-124]
     path(g,m,edge);path(g,m.concat(m[0],m[1]),gold,2)
     if(id===1)oval(g,0,-133,4,4,gold)
     if(id===2)path(g,[-6,-134,3,-135,-3,-131,5,-132],gold,1.4)
    }else{
     fill(g,-1.7,-139,3.4,7,edge);fill(g,-1,-138,2,5,gold)
    }
    g.rotate(turn/8)
   }
   g.restore()
  }
  function water(i,id,x,Y,t){
   const a=(m.angles[id]+offsets[id])*PI/4
   const r=m.wet[id]?122*smooth((hand.clock-arrival[id])/.78):0
   if(r>0){
    const ripple=1-clamp((hand.clock-wakeAt[id])/.7)
    const shimmer=sin(t*1.6+id)*1.4
    g.save()
    g.beginPath();g.arc(x,Y,r,0,turn);g.clip()
    oval(g,x,Y,r,r,'#084255')
    g.save()
    g.translate(x,Y);g.rotate(a)
    // Each circular lens samples a different third of one continuous view.
    g.globalAlpha=.96
    g.drawImage(photo,-123-id*246,-190+shimmer,738,416)
    g.restore()
    const w=g.createRadialGradient(x-4,Y-24,47,x,Y,r+49)
    w.addColorStop(0,'#47dfdc00');w.addColorStop(.47,'#16b7b236');w.addColorStop(.69,'#001c38a6');w.addColorStop(1,'#041d2b')
    oval(g,x,Y,r,r,w)
    if(!s.calm&&ripple>0)ring(g,x,Y,r*(1-ripple),'rgba(219,255,255,'+ripple*.73+')',2)
    for(let j=0;j<9;j++){
     const q=seed(j)*6.28
     g.globalAlpha=.53+sin(t*2+j)*.28
     fill(g,round(x+cos(q)*109),round(Y+sin(q)*110),2+j%5,1.5,'#ddfff8')
    }
    g.restore()
    ring(g,x,Y,r,'#a0e8dd83',1.5)
   }
   rim(x,Y,id,a)
   if(hand.keys&&hand.focus===i)ring(g,x,Y,149,'#fff4ba',3)
   if(all()&&correct(i)&&slideId===-1){
    // Properly seated brass toes line up below the three aligned lenses.
    const p=cx[i]
    path(g,[p-12,422,p,412,p+12,422,p,432],'#492412')
    path(g,[p-9,422,p,415,p+9,422,p,429],'#f2b655')
    fill(g,p-2,417,4,4,'#fff4bf')
   }
   if(!s.calm&&hand.clock-arrival[id]<.67){
    const q=(hand.clock-arrival[id])/.67
    stream(g,x-61,-3,x,Y,clamp((1-q)*6),t,'#89d9df')
   }
  }
  function openDrawer(){
   const t=s.calm?5:hand.clock-end
   if(!click&&t>.9){
    click=true
    if(end>=0)api.fx('slider',.47)
   }
   if(t<.83)return
   const h=smooth((t-.83)/1.1)
   g.save()
   g.globalAlpha=h*.72
   fill(g,0,0,960,540,'#140f18')
   g.globalAlpha=h
   g.translate(0,round((1-h)*412))
   // The original print and the pocket-sized curved bridge nestled in linen.
   g.save();g.translate(end<0?478:363,236);g.rotate(-.055)
   fill(g,-298,-181,612,389,'#160c12ad')
   fill(g,-305,-190,610,387,'#f8e8c6')
   g.drawImage(photo,-290,-176,580,326.25)
   caption(g,'Fern Falls   ·   The Night Line',-10,173,23,'#472b22',null)
   g.restore()
   if(end<0){
    // The little bridge is with the railway now. The original photograph
    // stays in the drawer, even after returning to the house.
    g.restore()
    show(d.railFitted&2||d.nightLine?'The brass bridge is on our little railway at home.':'The brass bridge fits the model at home, behind the hi-fi.')
    return
   }
   const brass='#d89438',gold='#ffda79',dark='#421b19'
   g.save();g.translate(735,320);g.rotate(.065)
   for(const [dy,c,w] of [[8,'#0c060969',10],[2,dark,10],[0,brass,7],[-2,gold,2]]){
    g.save();g.translate(0,dy)
    for(let n=0;n<10;n++){
     const x=n*30-150
     const top=k=>4+80*(k/150)**2
     path(g,[x,0,x,top(x),x+30,0],c,w*.47)
    }
    g.beginPath();g.moveTo(-150,84);g.quadraticCurveTo(0,-76,150,84)
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
    path(g,[-170,-1,170,-1],c,w)
    for(const dx of [-150,150]){
     path(g,[dx,-12,dx,91],c,w)
     path(g,[dx-10,91,dx+10,91],c,w)
    }
    g.restore()
   }
   for(let n=-10;n<=10;n++)fill(g,n*16,-4,3,6,dark)
   g.restore();g.restore()
   if(t>1.9)show('A tiny brass bridge. I’ll fit it to the railway at home, behind the hi-fi.')
  }
  function socket(i){
   // Lifting the porcelain reveals the brass races under the linen.
   const x=cx[i],id=m.order[i]
   oval(g,x,y+3,145,145,'#120f1c')
   oval(g,x,y,133,133,'#4e3024')
   ring(g,x,y,131,'#ae7740',3)
   ring(g,x,y,118,'#29171d',3)
   for(let j=0;j<48;j++){
    const r=turn*j/48+(m.angles[id]+offsets[id])*PI/4
    g.save();g.translate(x,y);g.rotate(r)
    fill(g,-7,-139,13,10,'#120f17');fill(g,-6,-138,11,8,'#916638')
    fill(g,-6,-138,11,2,'#cf9d54')
    if(j%8===0){
     fill(g,-9,-118,18,118,'#794226');fill(g,-8,-118,3,118,'#dea553')
    }else if(j%8<7){
     path(g,[-9,-113,8,-113,1.5,-22,-2,-22],'#241a22')
    }
    g.restore()
   }
   oval(g,x,y,29,29,'#301b1e');oval(g,x,y,24,24,'#ba7a37')
   ring(g,x,y,22,'#ecce81',2)
   fill(g,x-13,y-2,26,5,'#522922')
  }
  function paint(dt){
   g.drawImage(cloth,0,0,960,540)
   if(hand.keys&&m.turns<2&&!d.railBridge)inspect()
   const t=hand.decoration
   const moving=[0,1,2].filter(i=>i!==slideId)
   if(slideId>=0)moving.push(slideId)
   for(let i=0;i<3;i++){
    const id=m.order[i]
    offsets[id]*=Math.exp(-17*dt);slips[id]*=Math.exp(-18*dt)
    if(i===slideId||abs(slips[id])>1)socket(i)
   }
   for(const i of moving){
    const id=m.order[i],drag=i===slideId
    let x=cx[i]+slips[id],Y=y
    if(drag){x=clamp(point.x,131,826);Y=clamp(point.y-26,153,375)}
    if(drag||abs(slips[id])>1){
     oval(g,x+7,Y+13,144,145,'#110b14a0')
     g.save()
     g.beginPath();g.arc(x,Y,144,0,turn);g.clip()
     g.drawImage(cloth,x-cx[i],Y-y,960,540)
     g.restore()
    }
    water(i,id,x,Y,t)
   }
   if(d.railBridge)openDrawer()
  }
  inspect()
  // The table darkens under the open drawer, and so does the wood around it.
  const dim=()=>d.railBridge?.72*smooth(((s.calm?5:hand.clock-end)-.83)/1.1):0
  return {dim,label:d.railBridge?'A photograph of the train crossing Fern Falls. Enter to return.':'Three ceramic bowls. Use arrows to select and Enter to fill or turn. Shift and an arrow swap bowls.',paint,take,swap,slide,
   move:(n,k)=>clamp(n+(k==='arrowleft'?-1:k==='arrowright'?1:0),0,2),
   hit:q=>d.railBridge?0:cx.findIndex(x=>hypot(q.x-x,q.y-y)<153)}
 }
 function visit(s,api){
  s.discover.spring=true
  api.fx('cloth',.72)
  api.go('spring')
 }
 const poolDoor=(s,api)=>{api.fx('door',.63);api.go('sauna')}
 const exitDoor=(s,api)=>{api.fx('door',.63);api.go('spring',854,443,'left')}
 const goBack=api=>api.go('trail',X,395,'down')
 function items(s,A){
  if(s.room==='trail')A('fernway','Part the ferns',421,215,149,140,X,345,'up')
  if(s.room==='spring'){
   A('fernback','Back to the trail',0,277,97,224,48,435,'left')
   A('poolSwim','Swim under the falls',145,143,513,246,426,403,'up')
   A('ropeSwing','Swing out',277,61,87,270,325,405,'up')
   A('poolBall','Swim with the ball',502,379,78,69,537,435,'up')
   A('saunaDoor','Enter the hideaway',735,150,222,268,854,421,'up')
  }
  if(s.room==='sauna')TeaLife.items(s,A)

 }
 function use(id,s,api){
  switch(id){
   case 'fernway':visit(s,api);break
   case 'fernback':goBack(api);break
   case 'saunaDoor':poolDoor(s,api);break
   case 'saunaExit':exitDoor(s,api);break
   case 'poolBall':case 'poolSwim':case 'ropeSwing':
    api.show('Swimming hole',host=>enterPool(host,s,api,id));break
   case 'teaKettle':
    if(!TeaLife.canBrew(s,api))break
    api.show('The spring kettle',host=>counter(host,s,api,brewing));break
   case 'teaBowls':
    api.show('The three mirrors',host=>counter(host,s,api,mirrors));break
   default:return s.room==='sauna'&&TeaLife.use(id,s,api)
  }
  return true
 }
 function edge(s,api,dx,dy){
  const {x,y}=s.p
  if(s.room==='trail'&&dy<-.6&&abs(x-X)<53&&y<349){visit(s,api);return true}
  if(s.room==='spring'){
   if(dx<-.7&&x<33){goBack(api);return true}
   if(dy<-.8&&y<418&&x>741){poolDoor(s,api);return true}
   if(dy<-.8&&y<401&&x>145&&x<655){
    api.act(abs(x-anchor.x)<38?'ropeSwing':'poolSwim')
    return true
   }
  }
  if(s.room==='sauna'&&dy<-.6&&x>362&&x<460&&y<356){exitDoor(s,api);return true}
  return false
 }
 function tick(s,v,api,dt){
  if(s.room==='trail')cue(s,v,api)
  if(s.room==='sauna')TeaLife.tick(s,v,api,dt)
 }
 function under(g,s,v,t,night,dawn){
  if(s.room==='trail')rustle(g,s,v)
  if(s.room==='spring')pool(g,s,t,night,s.calm?0:.025*sin(1.7*t))
  if(s.room==='sauna')TeaLife.draw(g,s,v,t,night,dawn)
 }
 Discover.add({
  rooms:{
   spring:{title:'Fern Falls',art:'fernpool',outside:true,bounds:[29,397,929,505,[658,314,960,413],[0,479,112,540],[858,478,960,540]],arrival:[129,441,'right']},
   sauna:TeaLife.room
  },items,use,terrain,under,tick,edge,clip:TeaLife.clip,enter(s,api,from){
   lead=null;again=0
   if(s.room==='spring')for(const id of [TeaLife.room.art,...TeaLife.room.needs])Scene.load(id)
   if(s.room==='sauna')TeaLife.enter(s,api,from)
  }
 })
})()
