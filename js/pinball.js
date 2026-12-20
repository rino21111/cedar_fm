/* METEOR LAKE • No. 047
   The playfield print and the switch positions use the same coordinates.
   The ball always moves in table space, independently of rendering speed. */
window.Meteor=(()=>{
 'use strict'
 const {abs,cos,sin,floor,round,PI,min,max,hypot}=Math
 const TAU=PI*2, X=197, W=430,H=680,R=10,DT=1/300
 const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
 const sides=[-1,1], mirror=(x,d)=>X+d*(X-x)
 const arch=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+cos(t)*r,y+sin(t)*r]
 })
 const ink='#100e21',gold='#ffb246',paper='#ffe9ab',coral='#ff5634',mint='#73ede1'
 const pop=[[148,167],[246,167],[197,224]]
 const eyes=[128,197,266]
 const fingers=[93,162,232,301]
 const bank=[[141,278,172,287],[181,288,213,288],[222,287,253,278]]
 const sling=[[78,424],[82,491],[126,516],[78,424]]
 const ramps=[87,307]
 const archway=[[24,519],...arch(130,132,106,PI,1.5*PI,18),...arch(299,136,110,-PI/2,0,18),[409,640]]
 const rails=[archway,[[371,129],[371,640]],[[24,519],[101,557]],[[371,519],[293,557]]]
 const wire=[[87,333],[77,286],[59,221],...arch(164,173,116,PI,1.5*PI,16), ...arch(230,173,116,-PI/2,0,16),[346,416]]
 const rampPath=[wire,wire.map(([x,y])=>[394-x,y])]
 function segment(x,y,u,v,r,e,kind='metal',index=0){
  const dx=u-x,dy=v-y
  return {x,y,dx,dy,d:dx*dx+dy*dy||1,r,e,kind,index,
   left:min(x,u)-r-R,right:max(x,u)+r+R,top:min(y,v)-r-R,bottom:max(y,v)+r+R}
 }
 const posts=[]
 function addWall(points,r,bounce,kind,index){
  for(let i=1;i<points.length;i++)posts.push(segment(...points[i-1],...points[i],r,bounce,kind,index))
 }
 rails.forEach((p,i)=>addWall(p,4,i===0?.22:.35))
 const gate=segment(370,129,351,86,2,.5,'gate')
 fingers.forEach(x=>addWall([[x,83],[x,111]],4,.62))
 sides.forEach((d,i)=>{
  const pts=sling.map(([x,y])=>[mirror(x,d),y])
  addWall(pts.slice(0,3),5,.62)
  addWall(pts.slice(2),5,.79,'sling',i)
  for(const x of [62,112])addWall([[mirror(x,d),329],[mirror(x-9,d),299]],3,.59)
  addWall([[mirror(24,d),366],[mirror(42,d),393],[mirror(24,d),407]],3,.76,'kick',i)
 })
 bank.forEach((p,i)=>posts.push(segment(...p,5,.64,'drop',i)))
 pop.forEach(([x,y],i)=>posts.push(segment(x,y,x,y,24,.89,'pop',i)))
 const newBall=(x,y,vx,vy)=>({x,y,vx,vy,roll:0,still:0,guide:null,trail:[]})
 // The September 1985 print in the downstairs album records this order.
 const order=[1,0,2]
 function machine(audio,store){
  const bats=sides.map(d=>({x:X+d*96,y:564,d,angle:.44,held:false,spin:0,pulse:0}))
  const m={bats,balls:[],time:0,score:0,ball:1,skill:2,phase:'ready',best:store.meteorBest||0,pull:null,power:0,
   mult:1,drop:[false,false,false],lit:[false,false],pop:[],sling:[],kick:[],lane:[],hits:[],ramp:[],eclipse:0,wait:0,
   skills:[false,false,false],arcs:0,orbits:0,moon:false,sky:[false,false,false],bankAt:0,correct:0,saver:0,drum:0,lastRail:0,tilt:0,nudged:0,eclipsed:!!store.meteorEclipse}
  function light(text,duration=1.6,level=1){
   if(m.time<m.until&&level<m.priority)return
   m.line=text;m.until=m.time+duration;m.priority=level
  }
  function add(points,x,y,col=paper){
   const n=points*m.mult*(m.eclipse>0?2:1)
   m.score+=n
   if(m.score>m.best)store.meteorBest=m.best=m.score
   m.hits.push({x,y,v:0,value:n,col})
  }
  function resetRack(){
   m.drop=[false,false,false];m.correct=0;m.bankAt=0
  }
  function serve(rescue){
   m.balls=[];m.phase='ready';m.pull=null;m.power=0
   m.skill=(m.ball+1)%3;m.heat=0;m.tilt=0
   m.until=0;m.saver=0
   if(rescue){m.rescued=true;light('BALL SAVED',1.9,3);audio('rescue')}
   else {m.rescued=false;m.mult=1;m.sky.fill(false);m.lit.fill(false);m.eclipse=0;audio('feed')}
  }
  function arm(){
   if(m.phase==='over'){
    if(m.wait>0)return false
    m.ball=1;m.score=0;m.skills.fill(false);m.arcs=m.orbits=0;m.moon=false;resetRack();serve(false)
   }
   if(m.phase!=='ready'||m.pull!==null)return false
   m.pull=m.time
   audio('spring')
   return true
  }
  function wind(strength){
   if(m.pull===null)return
   if(floor(clamp(strength)*5)!==floor(m.power*5))audio('rail',1)
   m.power=clamp(strength)
  }
  function fire(){
   if(m.pull===null)return
   m.balls=[newBall(390,528+m.power*53,0,-(1010+480*m.power))]
   m.phase='play';m.pull=null;m.saver=m.rescued?0:7.5
   m.rescued=false
   m.balls[0].skill=true
   audio('launch')
  }
  function flip(i,down){
   const bat=bats[i]
   if(bat.held===down)return
   bat.held=down
   if(down)bat.pulse=m.time+.047
   if(m.phase==='play')audio(down?'flap':'return',i)
   // Lane change is wired to the two flipper relays, as on a real table.
   // Only the collected lamps move. A launch target stays put.
   if(down&&m.phase==='play'&&m.tilt===0&&m.sky.some(Boolean)){
    if(i)m.sky.unshift(m.sky.pop())
    else m.sky.push(m.sky.shift())
    m.lane=[]
   }
  }
  function nudge(d=1){
   if(m.phase!=='play'||m.time-m.nudged<.32||m.tilt>0)return
   m.heat=(m.heat||0)+1
   m.nudged=m.time
   if(m.heat>=2.5){
    m.tilt=1.5;light('TILT',1.5,5);audio('tilt')
    return
   }
   if(m.heat>1.6)light('STEADY',1)
   for(const b of m.balls)if(!b.guide&&b.x<365){b.vx+=d*136;b.vy-=116}
   audio('bump')
  }
  function release(){
   if(m.balls.length>=3)return
   const d=m.balls.length===2?1:-1
   const b=newBall(X+34*d,54,d*121,110)
   b.gated=true;m.balls.push(b)
   audio('feed')
  }
  function target(i){
   if(m.drop[i])return
   m.drop[i]=true
   m.correct=m.correct>=0&&i===order[m.correct]?m.correct+1:-1
   add(250,bank[i][0]+16,278,gold);audio('drop',i)
   if(m.correct>0&&m.correct<3)audio('chime',m.correct)
   if(m.drop.every(Boolean)){
    m.bankAt=m.time+2.8
    release()
    if(m.correct===3){
     release();m.eclipse=28
     add(5000,X,358,mint)
     store.meteorEclipse=m.eclipsed=m.moon=true
     audio('eclipse');light('ECLIPSE   ×2',3,4)
    }else{
     audio('multi');light('MULTIBALL',2.2,3);add(1000,X,354,gold)
    }
   }
  }
  function rollover(b){
   const i=eyes.findIndex(x=>abs(x-b.x)<34)
   if(i!==-1&&m.time-(b.switchAt??-1)>.32){
    const skill=b.skill&&m.skill===i&&!m.skills[m.ball-1]
    b.switchAt=m.time;m.lane[i]=m.time;m.sky[i]=true
    add(skill?1500:150,b.x,107,skill?gold:mint)
    if(skill){
     m.skills[m.ball-1]=true
     if(m.skills.every(Boolean)){
      m.arcs++;store.meteorArc=true
      add(5000,X,139,gold);audio('eclipse');light('PERFECT ARC',3.6,4)
     }
    }
    if(m.sky.every(Boolean)){
     m.sky.fill(false);m.constellation=m.time;m.orbits++
     add(3000,X,138,gold);light('THREE STARS',2,2);audio('orbit')
    }else if(skill){audio('skill');light('SKILL SHOT',2.3,2)}
    else audio('bell',i)
   }
   b.skill=false
  }
  function crest(i){
   m.ramp[i]=m.time;m.lit[i]=true
   if(m.lit.every(Boolean)){
    m.lit=[false,false]
    add(m.eclipse?10000:2500,X,193,gold)
    m.mult=min(4,m.mult+1)
    light(m.eclipse?'COMET JACKPOT':'ORBIT   ×'+m.mult,2.3,3);audio('orbit')
   }else{
    add(750,i?275:119,127,mint)
    light(i?'EAST RAMP':'WEST RAMP');audio('bell',i)
   }
  }
  function ballOnWire(b){
   const a=b.guide,pts=rampPath[a.i]
   a.speed+=DT*(a.j<19?-245:380)
   a.p+=a.speed*DT
   while(a.j<pts.length){
    const v=pts[a.j],u=pts[a.j-1]
    const d=hypot(v[0]-u[0],v[1]-u[1])
    if(a.p<d){
     b.x=u[0]+(v[0]-u[0])*a.p/d;b.y=u[1]+(v[1]-u[1])*a.p/d
     return
    }
    a.p-=d
    if(++a.j===20)crest(a.i)
   }
   b.guide=null;b.x=a.i?48:346;b.y=416;b.vx=0;b.vy=250
   audio('return',a.i)
  }
  function hit(b,p,bat=null){
   // A flipper is a driven capsule. Bounce in the frame of its
   // contact point, then restore the moving rubber's velocity.
   const u=clamp(((b.x-p.x)*p.dx+(b.y-p.y)*p.dy)/p.d)
   const ox=b.x-p.x-u*p.dx,oy=b.y-p.y-u*p.dy
   const r=p.r+R-(bat?u*3:0),dd=ox*ox+oy*oy
   if(dd>=r*r||dd<.00001)return
   const dst=Math.sqrt(dd),nx=ox/dst,ny=oy/dst
   b.x+=nx*(r-dst+.002);b.y+=ny*(r-dst+.002)
   const v=bat?bat.spin*(-bat.d)*u:0
   const n=(b.vx+v*p.dy)*nx+(b.vy-v*p.dx)*ny
   if(n>=0)return
   let kick=-n*(1+p.e)
   const i=p.index,t=m.time
   if(p.kind==='pop'&&t-(m.pop[i]??-1)>.1){
    m.pop[i]=t
    kick=max(kick,510-n)
    add(100,p.x,p.y-20,mint);audio('pop',i)
   }else if((p.kind==='sling'||p.kind==='kick')&&-n>50&&t-(m[p.kind][i]??-1)>.19){
    m[p.kind][i]=t;kick=max(kick,426-n)
    if(p.kind==='sling')b.vy-=106
    add(35,b.x,b.y-14,gold);audio('bump',i)
   }else if(p.kind==='drop'&&-n>50){
    target(i)
   }else if(n<-150&&t-m.lastRail>.065){
    m.lastRail=t;audio('rail',b.x/394)
   }
   if(bat&&bat.spin<0&&ny<0&&u>.12){
    // The leaf switch energizes the inner rubber all the way to the heel.
    kick=max(kick,320+640*u-(b.vx*nx+b.vy*ny))
   }
   b.vx+=kick*nx;b.vy+=kick*ny
   if(bat){
    const slip=b.vx*ny-b.vy*nx
    b.vx-=ny*slip*.016;b.vy+=nx*slip*.016
   }
  }
  function integrate(b){
   if(b.guide){ballOnWire(b);return}
   const speed=hypot(b.vx,b.vy),limit=min(1,1550/max(1,speed))
   b.vy=(b.vy+DT*820)*(.99972*limit)
   b.vx*=.99972*limit
   const x=b.x,y=b.y
   b.x+=b.vx*DT;b.y+=b.vy*DT
   b.roll+=b.vx*DT/R
   if(b.x<357||b.y<86)b.gated=true
   if(b.gated&&b.y>64&&b.y<160&&b.x>325)hit(b,gate)
   // The spring-loaded wire at the crown brakes the launch. A short,
   // middle or long pull feeds the three rollover lanes in order.
   if(b.skill&&x>305&&b.x<=305&&b.y<65){
    b.vx=-(53+540*m.power);b.vy=0;audio('return')
   }
   if(b.x<350&&(b.y>=96)!==(y>=96))rollover(b)
   if(b.y<334&&y>=334&&b.vy<-300){
    const i=ramps.findIndex(x=>abs(x-b.x)<16)
    if(i!==-1){
     b.guide={i,p:0,j:1,speed:clamp(speed,608,930)}
     audio('ramp',i);return
    }
   }
   for(const p of posts){
    if(b.x<p.left||b.x>p.right||b.y<p.top||b.y>p.bottom)continue
    if(p.kind==='drop'&&m.drop[p.index])continue
    hit(b,p)
   }
   if(b.y>497&&b.y<628)for(const bat of bats)hit(b,bat.p,bat)
   if(b.x>371&&b.y>535&&b.vy>0){
    b.x=390;b.vx=0;b.vy=-1330;b.skill=false
    audio('launch')
   }
   if(speed<15)b.still+=DT
   else b.still=0
   if(b.still>1.75&&!(b.y>493&&bats.some(p=>p.held))){
    b.still=0;b.vx=b.x<X?130:-130;b.vy=-260;audio('feed')
   }
   if(b.y<0||b.x<0||b.x>W)b.y=679
  }
  function pair(a,b){
   if(a.guide||b.guide)return
   const x=a.x-b.x,y=a.y-b.y,q=x*x+y*y
   if(q>=R*R*4||q===0)return
   const d=Math.sqrt(q),nx=x/d,ny=y/d,shift=R-.5*d
   a.x+=nx*shift;a.y+=ny*shift;b.x-=nx*shift;b.y-=ny*shift
   const v=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.95
   if(v>=0)return
   a.vx-=v*nx;a.vy-=v*ny;b.vx+=v*nx;b.vy+=v*ny
   if(v<-100)audio('rail',.5)
  }
  function tick(){
   m.time+=DT;m.wait=max(0,m.wait-DT)
   m.heat=max(0,(m.heat||0)-DT*.51);m.tilt=max(0,m.tilt-DT)
   if(m.phase==='drain'&&m.wait<=0){m.ball++;serve(false)}
   if(m.pull!==null&&!m.drag)wind((m.time-m.pull)/.91)
   if(m.bankAt&&m.time>=m.bankAt&&!m.balls.some(b=>!b.guide&&b.y>258&&b.y<310&&b.x>120&&b.x<275)){
    resetRack();audio('feed')
   }
   for(const b of bats){
    // Keep a real coil pulse even for a tap shorter than one display frame.
    const up=(b.held||m.time<b.pulse)&&m.tilt===0
    const move=clamp((up?-.51:.44)-b.angle,-DT*16,DT*9)
    b.angle+=move;b.spin=move/DT
    if(move||!b.p)b.p=segment(b.x,b.y,b.x-b.d*cos(b.angle)*78,b.y+sin(b.angle)*78,10,.52,'bat')
   }
   if(m.phase!=='play')return
   m.saver=max(0,m.saver-DT);m.eclipse=max(0,m.eclipse-DT)
   for(let i=0;i<m.balls.length;i++){
    const b=m.balls[i]
    integrate(b)
    for(let j=0;j<i;j++)pair(b,m.balls[j])
   }
   for(let i=m.balls.length-1;i>=0;i--)if(m.balls[i].y>644)m.balls.splice(i,1)
   if(m.balls.length===0){
    if(m.saver>0){serve(true);return}
    m.phase=m.ball>=3?'over':'drain';m.wait=m.phase==='over'?.65:1.17
    m.until=0;m.eclipse=0;audio(m.phase)
    if(m.phase==='over'){
     const run={score:m.score,skills:m.skills.filter(Boolean).length,orbits:m.orbits,moon:m.moon}
     const log=store.meteorScores??=[]
     log.unshift(run);log.sort((a,b)=>b.score-a.score);log.length=min(log.length,5)
    }
   }
  }
  return {m,arm,wind,fire,nudge,flip,tick}
 }
 // Two little solenoids, bell tree and a tuned steel frame. Synthesize each
 // strike once, then pan it through the same bus that feeds the tape deck.
 function coils(s){
  const cache=new Map(),voices=new Set()
  const metallic=(t,n)=>.28*n*Math.exp(-320*t)+.3*sin(1180*t)*Math.exp(-42*t)
  const sound={
   rail:(t,n)=>n*.14*Math.exp(-420*t)+(.14*sin(3120*t)+.08*sin(531*t))*Math.exp(-65*t),
   flap:(t,n)=>metallic(t,n)+(.54*sin(522*t)+n*.5)*Math.exp(-44*t),
   bump:(t,n)=>metallic(t,n)+.7*sin((730-1570*t)*t)*Math.exp(-36*t),
   spring:(t,n)=>.38*(sin(1850*t)+n*.4)*Math.exp(-44*(t%.05))*Math.exp(-13*t),
   launch:(t,n)=>metallic(t,n)+.52*(sin((521+625*t)*t)+n*.7)*Math.exp(-25*t),
   ramp:(t,n)=>.17*(n*.6+sin(195*t))*Math.exp(-110*(t%.034))*Math.exp(-4*t),
   drop:(t,n)=>metallic(t,n)+(.43*n+.36*sin(4010*t))*Math.exp(-72*t)
  }
  const melodies={rescue:[7,12],orbit:[0,4,7,11,14],eclipse:[-5,2,7,11,14,19,23],multi:[0,7,12,16],
   skill:[11,14,19],over:[11,7,4,2,-5],drain:[2,-5],tilt:[-16,-17],feed:[-9]}
  function play(name,index=0){
   const c=window.Sound?.ctx
   if(!c||!Sound.playbackBus||s.muted||!s.fx||!c.createBuffer)return
   function strike(key,delay=0,loud=1){
    const bell=typeof key==='number',rate=24000
    let buffer=cache.get(key)
    if(!buffer){
     const length=bell?.65:key==='ramp'?.55:.22
     buffer=c.createBuffer(1,round(rate*length),rate)
     const wave=buffer.getChannelData(0)
     const f=TAU*277.18*2**(Number(key)/12)
     for(let i=0;i<wave.length;i++){
      const t=i/rate,n=Math.random()*2-1
      const sample=bell?.54*sin(t*f)*Math.exp(-9*t)+(.19*sin(2.005*t*f)+.09*sin(4.14*t*f))*Math.exp(-18*t):sound[key](t,n)
      wave[i]=sample*min(1,i/16,(wave.length-i)/145)
     }
     cache.set(key,buffer)
    }
    const src=c.createBufferSource(),g=c.createGain(),pan=c.createStereoPanner?.()
    src.buffer=buffer;g.gain.value=(bell?.086:.15)*loud*s.fx
    src.connect(g)
    if(pan){pan.pan.value=(clamp(index)-.5)*.68;g.connect(pan);pan.connect(Sound.playbackBus)}
    else g.connect(Sound.playbackBus)
    voices.add(src)
    src.onended=()=>{src.disconnect();g.disconnect();pan?.disconnect();voices.delete(src)}
    src.start(c.currentTime+delay)
   }
   if(sound[name])strike(name)
   if(name==='return')strike('rail',0,1.75)
   if(name==='pop'){strike('bump',0,.8);strike([4,7,12][index])}
   if(name==='chime')strike(index===1?19:23,.12)
   if(name==='bell'||name==='drop')strike([12,16,19][index])
   melodies[name]?.forEach((note,i)=>strike(note,i*.068))
  }
  play.stop=()=>{for(const src of voices)src.stop()}
  return play
 }

 // Screen-printed playfield, colored inserts and chrome hardware.
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h;return c
 }
 function box(g,x,y,w,h,c,r=0){
  g.fillStyle=c
  if(!r){g.fillRect(x,y,w,h);return}
  g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function dot(g,x,y,r,c,h=r){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fill()
 }
 function path(g,pts,c,w=1){
  g.beginPath();g.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
  if(w===0){g.fillStyle=c;g.fill()}
  else {g.lineWidth=w;g.lineJoin=g.lineCap='round';g.strokeStyle=c;g.stroke()}
 }
 const line=(g,x,y,X,Y,c,w=1)=>path(g,[[x,y],[X,Y]],c,w)
 function grad(g,x,y,w,h,...cols){
  const f=g.createLinearGradient(x,y,x+w,y+h)
  cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c))
  return f
 }
 function strip(g,x,y,w,h,...cols){box(g,x,y,w,h,grad(g,x,y,0,h,...cols))}
 function glow(g,x,y,r,col,a=.6){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,col);f.addColorStop(1,col+'00')
  g.save();g.globalAlpha*=a;g.globalCompositeOperation='screen';box(g,x-r,y-r,2*r,2*r,f);g.restore()
 }
 function type(g,t,x,y,size,col,maxW=390){
  g.font='bold '+size+'px Cedar, monospace'
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;PanelType.legend(g,t,x,y,size,maxW)
 }
 function screw(g,x,y,r=4){
  dot(g,x,y+1,r+1,'#241225');dot(g,x,y,r,'#976052')
  dot(g,x,y-1,r*.76,'#ffdf9c');line(g,x-r*.5,y+r*.5-1,x+r*.5,y-r*.5-1,'#5f3935',1.5)
 }
 function star(g,x,y,r,c){
  const p=[]
  for(let j=0;j<8;j++)p.push([x+cos(j*PI/4)*r*(j%2?.27:1),y+sin(j*PI/4)*r*(j%2?.27:1)])
  path(g,p,c,0)
 }
 function emblem(g,i,x,y,size,col,bg){
  g.save();g.translate(x,y);g.scale(size/10,size/10)
  if(i===0){
   path(g,[[-9,7],[-4,0],[-7,0],[0,-10],[7,0],[4,0],[9,7]],col,0);box(g,-2,6,4,4,col)
  }else if(i===1){
   dot(g,0,0,9,col);dot(g,4,-3,7,bg)
  }else for(const v of [-4,3])path(g,[[-9,v+3],[-4,v],[3,v+3],[9,v]],col,3)
  g.restore()
 }
 function lacquer(g,w,h){
  box(g,0,0,w,h,ink,8)
  box(g,2,2,w-4,h-4,grad(g,0,0,w,27,'#592010','#cf762c','#902e13','#c8712d','#571d14'),6)
  for(let i=0;i<640;i++){
   const x=5+floor(abs(sin(i*631))* (w-9)),y=3+floor(abs(cos(i*721))*(h-9))
   box(g,x,y,1,min(90,h-y-5),i%2?'#ffbd764f':'#37121460')
  }
  box(g,8,5,w-16,h-10,'#321520',4)
  box(g,10,7,w-20,h-14,grad(g,0,3,0,h,'#ffda88','#834534','#fff4b0','#452636','#fca75b'),4)
  box(g,13,10,w-26,h-20,'#181322',3)
  for(const x of [6,w-6])for(const y of [12,h-12])screw(g,x,y,3)
 }
 function rail(g,pts){
  path(g,pts,ink,11);path(g,pts,'#8c6260',8)
  path(g,pts,'#f3c37d',5);path(g,pts,'#fff5d2',2)
 }
 function stripe(g,x,y,w,d=1){
  for(const [i,c] of [coral,gold,paper].entries())line(g,x,y+i*5,x+w,y+d*16+i*5,c,4)
 }
 function patina(g,w,h){
  // A single pass at print time keeps the varnish still under the glass.
  let seed=714
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const grain=canvas(72,72),brush=grain.getContext('2d')
  for(let i=0;i<1040;i++){
   const x=floor(rnd()*72),y=floor(rnd()*72)
   box(brush,x,y,rnd()>.932?2:1,1,i%2?'#ffe7a514':'#1006261b')
  }
  box(g,0,0,w,h,g.createPattern(grain,'repeat'))
 }
 // A second screen print for the glass over the ball lane. The mountains
 // sit lower than the drop targets. The railway carries the eclipse train.
 function mountainPrint(g){
  const p=SceneRaster.shape(g)(0,0)
  const {box:fill,line:stroke,oval,noise}=SceneRaster.pens(g)
  g.save()
  g.beginPath();g.rect(24,317,346,258);g.clip()
  strip(g,24,317,346,98,'#132e4d00','#3e2854','#bf413a','#fe9441','#fad059')
  for(const [x,y,w] of [[91,391,96],[122,386,24],[172,378,51],[167,382,21],[217,364,46],[242,362,19],[282,354,38],[77,374,51],[90,378,16]]){
   fill(x,y,w,1,'#ff915b');fill(x+w*.3,y+1,w*.8,2,'#d85347')
  }
  // Red, vermilion and cream inks meet at the head of the meteor.
  p('#a01e3a',126,377,140,353,202,327,157,353,227,324,149,368,133,377)
  p('#fe562a',126,372,141,354,182,338,168,347,226,323,150,367,132,376)
  p('#ffac35',129,371,146,353,181,340,160,353,209,332,136,373)
  oval(134,367,7,7,'#feb63c');oval(134,367,5,5,'#fff4b7')
  p('#fff4b7',131,364,169,347,148,360,194,340,136,372)
  oval(134,367,3,3,'#fa6028')
  for(const [x,y,n] of [[165,340,17],[171,357,14],[142,376,22],[168,366,7],[124,360,13],[186,344,28],[205,333,13]]){
   stroke(x,y,x+n,y-n*.48,'#fec96e')
  }
  glow(g,135,367,29,'#ff5e12',.64)
  // Far ridge in the sunset, then the fluted west face of the summit.
  p('#8e3948',39,389,91,361,124,386,144,397,172,380,192,389,261,362,343,389,369,419,25,421)
  p('#5e3451',44,395,81,374,106,384,112,381,126,398,144,402,174,385,202,388,288,356,350,367,369,424,38,425)
  p('#422f4c',63,391,84,382,117,397,140,402,178,384,201,362,206,364,225,340,234,350,241,351,251,366,264,354,294,379,320,386,361,408,364,437,31,437)
  p('#b24d4e',123,415,182,380,201,362,205,366,224,341,203,383,211,378,180,404)
  p('#ff9e56',158,396,180,380,201,362,205,366,225,340,216,360,197,376,203,368,183,388,189,380)
  p('#ffe195',173,386,201,362,206,364,225,340,221,353,218,351,201,370,201,365)
  p('#c18074',225,341,234,350,241,351,248,364,240,355,241,360,229,351,235,367,225,355,218,363)
  p('#5c415b',228,355,245,383,233,377,205,389,222,361,219,372)
  p('#cc6850',236,383,264,354,255,372,252,371,243,382)
  p('#ffd786',247,371,264,354,259,363,256,362)
  p('#21334b',40,371,81,373,95,389,126,404,155,407,178,400,194,391,214,385,230,375,249,385,270,366,302,354,358,373,367,428,27,428)
  // West-facing spruce tips catch a last stripe of the meteor's light.
  for(let i=0;i<112;i++){
   const x=52+i*2.5,y=x<134?388+(x-52)*.35:max(355,424-(x-125)*.38)
   const tip=y-noise(i)*11
   p(i%4?'#1b2943':'#24435c',x,tip,x+3,y+5,x-3,y+5)
   if(i%5===2)stroke(x,tip+1,x+(x>137?-1:1),tip+4,'#884756')
  }
  p('#111e36',24,364,63,379,93,407,121,412,172,418,220,399,242,400,271,385,308,375,369,335,369,435,24,435)
  for(let i=0;i<110;i++){
   const x=52+i*2.6,y=x<121?390+(x-52)*.37:min(419,426-(x-143)*.32)
   p('#111e36',x,y-noise(100+i)*15,x+3,y+6,x-3,y+7)
  }
  // Indigo lake with broken rose-gold reflections between wooded banks.
  strip(g,25,419,345,109,'#286279','#194260','#132a47','#14253e00')
  fill(49,419,276,2,'#48808a')
  for(let i=0;i<200;i++){
   const y=420+floor(noise(i)*76),x=83+noise(i+211)*207
   fill(x,y,3+noise(i+457)*20,1,i%3?'#3c809341':'#0c163b77')
  }
  for(let y=419;y<486;y++){
   const spread=7+(y-419)*.33,center=137+(noise(y)-.5)*11
   fill(center-spread,y,spread*2,1,y%3?'#862b49ac':'#b53f46aa')
   fill(center+noise(y)*14-spread,y,spread*1.25,1,y%4?'#fa7c3690':'#f7ae6490')
   if(y%3)fill(center-5,y,6+noise(y+31)*7,1,'#ffdd789a')
  }
  // A cut through the trees reveals the lit station at the end of the bridge.
  p('#0f1b35',211,419,251,403,271,409,350,375,350,434,268,427,268,422)
  fill(238,406,24,11,'#89323c')
  fill(242,401,14,4,'#38182a')
  p('#bd4a32',235,407,239,402,259,402,266,408)
  stroke(239,402,257,402,'#ffa341')
  fill(244,397,3,6,'#14132b')
  for(const x of [239,243,249,257]){
   fill(x,409,2,4,'#ffce6c');fill(x,414,3,2,'#3a1c30')
  }
  for(let i=0;i<60;i++){
   const x=202+noise(i)*88
   if(x>234&&x<264)continue
   fill(x,415+noise(i+4)*4,1+noise(i)*2,1,i%2?'#dc5e34':'#ffc962')
  }
  for(let x=67;x<326;x+=28){
   fill(x,433,4,11,'#101630')
   fill(x,434,1,9,'#ea8444')
   stroke(x+3,440,x+14,432,'#181525',2);stroke(x+14,432,x+25,440,'#181525',2)
   fill(x,444,4,3,'#12203e')
  }
  fill(64,430,260,4,'#17172c');fill(64,430,260,1,'#ee8b48')
  for(let x=70;x<315;x+=14)fill(x,432,8,1,'#954340')
  // Frame the live rubbers with irregular silhouettes of black spruce.
  for(const d of sides){
   const bank=SceneRaster.shape(g)(d<0?394:0,0,d,1)
   bank('#11162b',24,492,51,486,78,501,104,500,126,520,101,556,24,519)
   bank('#211b33',26,502,46,493,67,509,92,508,116,527,79,519,64,534,26,519)
   bank('#4b293d',32,513,50,508,59,514,82,517,91,523,104,521,112,529,86,527,64,520)
  }
  for(const [x,y,h] of [[74,441,48],[89,462,53],[105,470,44],[47,513,109],[67,520,84],[295,474,58],[319,446,71],[302,446,49],[343,500,121],[334,509,95]]){
   fill(x,y-h,2,h,'#0d132a')
   for(let i=0;i<11;i++){
    const base=y-h+h*(i+.23)/12
    for(const d of sides){
     const w=d*h*.25*(.19+i/12)*(.63+.62*noise(x*i+d))
     p('#0d132a',x,base-2,x+w*.6,base+5,x+w*.52,base+3,x+w,base+11,x,base+8)
     if(i%3===1)stroke(x,base,x+w*.53,base+5,d*(x-195)<0?'#794054':'#272243')
    }
   }
  }
  g.restore()
 }
 // Foil facets inside the eclipse medallion and a winged ball-save socket.
 function foil(g){
  const {line:stroke,box:fill,oval}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  p('#803043',157,198,176,179,179,181,198,154,210,171,216,168,238,198)
  p('#f46b32',157,198,176,179,179,181,198,154,191,181,195,178,184,198)
  p('#ffc653',163,192,176,179,180,180,198,154,191,172,184,177,171,190,176,182)
  p('#ffc653',194,194,216,168,213,178,207,179)
  p('#ffedaa',181,178,198,154,203,163,197,159,194,167,193,164)
  p('#391e39',166,198,179,190,185,193,199,180,207,188,212,185,230,198)
  fill(177,145,7,1,gold);fill(213,154,5,1,coral)
  for(let i=0;i<36;i++){
   const a=TAU*i/36
   stroke(X+69*cos(a),187+69*sin(a),X+74*cos(a),187+74*sin(a),i%3?'#b04432':'#ffe390',2)
  }
  oval(X,544,16,16,'#dc7840');oval(X,544,14,14,ink);oval(X,544,11,11,'#203e50')
  star(g,X,544,8,'#518479')
  for(const d of sides){
   const wing=SceneRaster.shape(g)(X,544,d,1)
   for(let j=0;j<3;j++){
    const y=-6+j*6,w=51-j*9
    wing([coral,gold,paper][j],18,y,w,y-8,w-4,y-3,18,y+4)
   }
  }
 }
 function print(g,art,refined){
  lacquer(g,W,H)
  box(g,15,12,400,656,grad(g,0,12,0,600,'#0d1d3c','#096879','#113550','#24172b','#133c58'))
  if(refined)mountainPrint(g)
  else if(art){
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(art,0,481,1536,543,22,322,349,205)
   strip(g,22,319,349,208,'#132b51','#211f4499','#112d4828','#16233466','#162038')
   g.imageSmoothingEnabled=false
  }
  // A field of hand-set enamel stars.
  for(let i=0;i<166;i++){
   const x=round(195+161*sin(3.75*i)),y=round(185+158*sin(i*1.72))
   if(i%11===0)star(g,x,y,4,paper)
   else box(g,x,y,1.5,1.5,i%3?'#fdeeb2b3':'#67fcef')
  }
  // Mountaintop eclipse crest between the three bell housings.
  dot(g,X,187,86,'#103454');dot(g,X,187,83,'#ffe6a0');dot(g,X,187,81,'#5b2038')
  dot(g,X,187,76,'#d43824');dot(g,X,187,69,'#f06f23');dot(g,X,187,61,'#ffc658')
  dot(g,X,187,58,ink)
  for(let i=0;i<12;i++)star(g,X+46*cos(i*PI/6),187+46*sin(i*PI/6),i%3?2:6,paper)
  if(refined)foil(g)
  // Triptych telescope etchings, clear of the ball path.
  for(const d of sides){
   g.save()
   if(d===1){g.translate(394,0);g.scale(-1,1)}
   path(g,[[102,144],[87,175],[87,221],[120,261]],'#f4c685ab',2)
   path(g,[[98,142],[80,175],[80,212]],'#f57345bd',2)
   for(const [x,y,r] of [[99,129,4],[92,195,7],[111,250,4],[124,265,5]])star(g,x,y,r,paper)
   g.restore()
  }
  // Shooter rail, graduated spring and casting.
  box(g,374,145,31,501,grad(g,374,145,31,0,'#21182d','#8a4532','#371e2a','#171020'))
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   const y=181+k*126+14*j
   path(g,[[383,y+6],[390,y],[397,y+6]],[paper,gold,coral][j],3)
  }
  for(const y of [244,370,496])star(g,390,y,7,'#f5b657')
  for(let i=0;i<6;i++)line(g,376,536+i*11,381,536+i*11,paper,1)
  // Starburst apron and scoring arcs.
  for(const d of sides){
   g.save()
   if(d===1){g.translate(394,0);g.scale(-1,1)}
   path(g,[[21,523],[161,595],[161,626],[21,624]],'#194559',0)
   stripe(g,37,549,73,1);stripe(g,52,563,73,1)
   screw(g,34,595,3)
   line(g,123,355,148,350,paper,1.5)
   for(const [i,c] of [mint,gold,coral].entries()){
    line(g,33+i*6,353,33+i*6,331,c,3)
    line(g,150+i*7,477,120+i*4,539,c,4)
   }
   path(g,[[23,369],[43,393],[23,408]],coral,0)
   path(g,[[23,369],[43,393],[23,408]],paper,3)
   g.restore()
  }
  // Four multiplier inserts sit below the distant lake.
  box(g,132,465,130,40,ink,19);box(g,134,467,126,36,'#d48149',18)
  box(g,135,468,124,34,'#1b1b38',16)
  // Shadow cast by the perimeter rail and the overpass.
  path(g,archway,'#080d1a80',21)
  rails.forEach(p=>rail(g,p))
  for(const x of fingers){
   line(g,x,83,x,111,ink,13);line(g,x,83,x,111,coral,9)
   line(g,x,83,x,111,paper,5)
   screw(g,x,84,3);screw(g,x,110,3)
  }
  line(g,370,129,351,86,ink,4);line(g,370,129,351,86,'#c4d4c4',1.5)
  line(g,306,32,299,45,ink,5);line(g,306,32,299,45,'#e17a35',3)
  screw(g,306,31);screw(g,370,130)
  // Twin wireforms share the high bridge. The steel rails shine at the
  // edges, leaving the ball visible as it rolls under the bridge.
  for(const pts of rampPath)path(g,pts,'#0c112359',30)
  for(const [i,p] of rampPath.entries()){
   path(g,p,grad(g,0,40,0,350,'#ffe99f','#6d716c','#fff6bf','#55363e','#fec76f','#422f3e'),26)
   path(g,p,'#16122c',23)
   path(g,p,i?'#9f3f2a':'#0d7e87',19);path(g,p,'#132334',14)
   path(g,p,grad(g,0,45,0,310,'#b7e2df','#223450','#66809b','#233541','#aa8c70'),11)
   path(g,p,'#12192d',8)
   for(let j=5;j<34;j+=4)dot(g,...p[j],2,paper)
  }
  for(const d of sides){
   g.save()
   if(d===1){g.translate(394,0);g.scale(-1,1)}
   for(const x of [62,112]){
    line(g,x,329,x-9,299,ink,11);line(g,x,329,x-9,299,paper,7)
    screw(g,x,329,3);screw(g,x-9,299,3)
   }
   path(g,[[72,325],[85,304],[99,325]],d<0?mint:gold,3)
   path(g,[[77,311],[84,299],[92,311]],d<0?mint:gold,2)
   box(g,40,402,16,17,'#604132',3);box(g,41,404,14,10,'#13182e',2)
   for(let y=405;y<=413;y+=4)line(g,41,y,54,y,'#ca8b5c',1)
   path(g,sling,ink,17);path(g,sling,paper,11);path(g,sling,'#ba4427',6)
   path(g,sling,'#66213b',0)
   path(g,[[84,455],[89,490],[110,502]],coral,0)
   path(g,[[86,463],[90,486],[105,497]],gold,0)
   star(g,94,490,7,paper)
   for(const a of sling.slice(0,3))screw(g,...a)
   g.restore()
  }
  // Roll-over shutters and the maple return apron, sunk below the glass.
  box(g,160,618,74,34,ink,11)
  box(g,18,614,357,51,ink,6)
  box(g,20,616,353,47,grad(g,0,615,0,48,'#087979','#064456','#042c39'),5)
  for(const x of [31,361]){
   screw(g,x,624);screw(g,x,655)
   for(let i=0;i<3;i++)line(g,x===31?32:336,634+i*5,x===31?56:360,634+i*5,[gold,coral,paper][i],3)
  }
  box(g,63,622,268,34,'#ffa14d',5);box(g,65,624,264,30,'#151326',4)
  strip(g,13,664,404,7,'#f9dd97','#6f463e','#e4b06e')
  if(!refined)patina(g,W,H)
 }
 function lamp(g,x,y,r,c,on){
  dot(g,x,y+2,r+2,'#ba7954');dot(g,x,y,r+2,ink)
  dot(g,x,y,r,on?c:'#433040')
  dot(g,x,y-2,r*.74,on?'#fff1af':'#675056',r*.53)
  if(on)glow(g,x,y,r*2.8,c,.54)
 }
 function bumper(g,x,y,i,light){
  const c=[coral,coral,mint][i]
  dot(g,x+3,y+5,28,'#08081f8f')
  dot(g,x,y+3,26,ink);dot(g,x,y+2,24,'#b16934')
  dot(g,x,y,24,'#ffd27a');dot(g,x,y-1,22,ink)
  dot(g,x,y-4,21,c);dot(g,x,y-5,17,paper)
  dot(g,x,y-5,15,c);dot(g,x,y-5,13,i===2?'#006771':'#ae2028')
  for(let j=0;j<8;j++)dot(g,x+17*cos(j*PI/4),y-5+17*sin(j*PI/4),1.7,light?paper:ink)
  star(g,x,y-5,11,light?'#fffefb':paper)
  if(light)glow(g,x,y-4,60,c,.97)
 }
 function bat(g,b,refined){
  g.save();g.translate(b.x,b.y);g.rotate(-b.d*b.angle);g.scale(-b.d,1)
  function paddle(y,a,b,col){
   dot(g,0,y,a,col);dot(g,78,y,b,col)
   path(g,[[0,y-a],[78,y-b],[78,y+b],[0,y+a]],col,0)
  }
  paddle(4,12,8,'#140f23a1');paddle(0,12,8,ink)
  paddle(0,10,7,'#d32d24');paddle(-2,10,7,'#ff5630')
  paddle(-3,7,4,paper)
  if(refined){
   line(g,17,-4,45,-4,'#de5135',2)
   for(let x=48;x<=61;x+=6)path(g,[[x,-6],[x+3,-4],[x,-2]],b.held?'#172950':'#c84127',2)
  }else line(g,16,-4,59,-4,'#dd723e',2)
  screw(g,1,-3,4)
  g.restore()
 }
 function steel(g,x,y,r,angle=0){
  dot(g,x+2,y+6,r+2,'#080d22b8',r*.9)
  dot(g,x,y,r+1,ink)
  dot(g,x,y,r,grad(g,x-3,y-r,7,r*2,'#ffffff','#7ee0ff','#fffef0','#243349','#06182d','#a3ebff'))
  dot(g,x-2,y-r*.4,r*.62,'#fbffff',r*.34)
  dot(g,x+r*.58,y-r*.2,r*.17,'#54719b',r*.32)
  dot(g,x-r*.62,y+r*.12,r*.19,'#ffb448')
  dot(g,x+cos(angle)*r*.62,y+3+sin(angle)*r*.13,.9,'#ffebb58a')
 }
 function ball(g,b,calm){
  const x=round(b.x),y=round(b.y)
  if(!calm){
   b.trail.unshift([x,y])
   if(b.trail.length>4)b.trail.pop()
   for(let i=1;i<b.trail.length;i++){
    const p=b.trail[i]
    dot(g,...p,9-i*1.2,'#bcf6fa39')
   }
  }
  steel(g,x,y,b.guide?11:10,b.roll)
 }
 function night(g,m,calm){
  const t=calm?5:28-m.eclipse
  g.save()
  // A second print concealed under the frosted lake lights up at totality.
  g.globalAlpha=calm?1:min(1,t*2,m.eclipse*2)
  box(g,17,15,351,595,'#17104285',8)
  strip(g,64,320,265,125,'#0f153400','#0a1739cb','#242b6085','#1b104b00')
  const e=clamp(t/2)
  glow(g,X,372,77,'#ff5a41',.86)
  dot(g,X,372,27,'#fea331');dot(g,X,372,25,'#fffbea')
  dot(g,X-22+e*22,372,23,'#141334')
  for(let i=0;i<14;i++){
   const a=i*TAU/14
   const r=29+sin(t*2+i)*3
   star(g,X+r*cos(a),372+r*sin(a),i%3?2:5,'#ffe29d')
   box(g,X-8+6*sin(i+t),443+i,10+cos(i)*4,1,'#ffb164bd')
  }
  // The train on the backglass crosses the lake. Its lights reflect below.
  const pos=(t*.12%1)*350-20
  g.save();g.beginPath();g.rect(66,411,260,47);g.clip()
  line(g,72,431,323,431,ink,2)
  for(let i=0;i<4;i++){
   const x=round(pos-i*20)
   box(g,x,423,19,7,ink)
   box(g,x,424,18,5,i?'#752c40':coral)
   for(let j=0;j<3;j++){
    box(g,x+2+5*j,425,3,2,paper)
    box(g,x+2+5*j,444+round(2*sin(t+j)),2,5,'#fea33180')
   }
  }
  glow(g,pos+18,426,16,gold,.9)
  g.restore()
  for(let i=0;i<46;i++){
   const y=96+210*(1+cos(i*6.73+t*.23))
   star(g,196+134*cos(i*2.7),y,2+i%4,mint)
  }
  glow(g,X,186,146,'#087de9',.83)
  g.restore()
 }
 function table(g,plate,m,calm,paused,touch){
  const now=m.time,active=m.phase==='play',ready=m.phase==='ready'
  const recent=(t,life=.17)=>t>0&&now-t<life
  g.drawImage(plate,0,0)
  if(m.refined){
   // The station lamps come on as a ball clears the ramp. Their reflections
   // and the sunset move only on open water, behind all live hardware.
   if(recent(m.ramp[0],1)||recent(m.ramp[1],1))glow(g,248,411,29,gold,.73)
   const t=calm?0:floor(now*5)
   for(let i=0;i<13;i++){
    const y=421+round(i*3.2),x=136+round(8*sin(i*5+t*.34))
    if(y>=430&&y<444)continue
    box(g,x-3,y,5+i%6,1,'#ffd882bd')
    box(g,247+round(6*sin(t*.23+i)),y,3,1,'#e9764393')
   }
  }
  if(m.eclipse)night(g,m,calm)
  if(m.correct>0){
   glow(g,X,152,24,coral,.72)
   dot(g,X,152,10,gold);dot(g,X-12+4*m.correct,152,9,ink)
  }
  if(!active){
   // Supersoft attract lights under the tinted upper plastics.
   for(let j=0;j<9;j++){
    const a=PI+j*PI/8
    const lit=calm||floor(now*4)%9===j
    if(lit)glow(g,X+152*cos(a),159+101*sin(a),26,j%2?gold:mint,.47)
   }
  }
  eyes.forEach((x,i)=>{
   const aim=(ready||m.balls.some(b=>b.skill))&&m.skill===i&&!m.skills[m.ball-1]
   const on=aim||m.sky[i]||recent(m.lane[i],.4)||recent(m.constellation,1)
   lamp(g,x,98,12,aim?gold:mint,on)
   star(g,x,98,10,on?'#ac411f':'#efb875')
   if(on&&!aim)star(g,x,98,9,'#153c54')
  })
  pop.forEach(([x,y],i)=>bumper(g,x,y,i,recent(m.pop[i])))
  bank.forEach(([x,y,u,v],i)=>{
   const down=m.drop[i],c=[mint,gold,coral][i]
   g.save();g.translate((x+u)/2,(y+v)/2);g.rotate(Math.atan2(v-y,u-x))
   box(g,-19,-11,38,24,ink,4);box(g,-17,-9,34,19,'#62443f',3)
   box(g,-16,-7,32,15,'#110f24',2)
   if(down){
    line(g,-12,1,12,1,c,3)
   }else{
    box(g,-16,-12,32,22,'#8f6250',3)
    box(g,-16,-15,32,22,'#fff4c9',3)
    box(g,-14,-13,28,18,c,3)
    emblem(g,i,0,-4,9,ink,c)
   }
   lamp(g,0,23,6,c,down)
   g.restore()
  })
  sides.forEach((d,i)=>{
   const c=i?gold:mint
   const x=mirror(87,d)
   const on=m.lit[i]||recent(m.ramp[i],1)
   if(on)glow(g,x,345,36,c,.9)
   path(g,[[x-10,356],[x,338],[x+10,356],[x,352]],on?paper:c,0)
   if(recent(m.sling[i]))glow(g,mirror(97,d),486,57,gold)
   if(recent(m.kick[i]))glow(g,mirror(39,d),391,37,coral)
  })
  for(let i=0;i<4;i++){
   const x=152+i*30,lit=i+1===m.mult
   lamp(g,x,485,11,i===3?coral:gold,lit)
   type(g,(i+1)+'×',x,486,13,lit?ink:paper)
  }
  // Leaf spring marker. Every click of the ratchet winds the same spring.
  const top=ready?538+round(m.power*53):535
  // Fine ticks are engraved beside the spring so a pull can be repeated.
  for(let i=0;i<=10;i++){
   const y=541+round(i*5.3),w=i%5?3:7
   line(g,403,y,403+w,y,i%5?'#ba804d':'#ffca72',i%5?1:2)
  }
  for(let i=0;i<13;i++){
   const y=top+9+i*(620-top)/13
   line(g,381,y,399,y+2,'#1d1720',4);line(g,381,y,399,y+2,'#f1cd90',1.6)
  }
  box(g,379,top,22,8,coral,2);box(g,379,top,22,2,paper)
  box(g,383,623,14,33,grad(g,383,623,14,0,'#65372c','#ffd390','#5f3126'))
  dot(g,390,644+round(m.power*5),18,ink)
  dot(g,390,642+round(m.power*5),15,'#9f271f')
  dot(g,390,639+round(m.power*5),13,coral)
  dot(g,388,634+round(m.power*5),7,'#ffcc6e',3)
  if(ready){
   glow(g,390,635,36,coral,.42)
   steel(g,390,top-10,10)
  }
  if(m.saver>0){
   const lit=m.saver>2||calm||floor(now*5)%2===0
   lamp(g,X,544,10,mint,lit);star(g,X,543,8,ink)
  }
  for(const batInfo of m.bats)bat(g,batInfo,m.refined)
  if(!calm){
   for(const q of m.hits){
    g.save();g.globalAlpha=clamp(1-q.v)
    type(g,'+'+q.value,q.x+1,q.y-28*q.v+1,15,ink)
    type(g,'+'+q.value,q.x,q.y-28*q.v,15,q.col)
    g.restore()
   }
  }
  for(const b of m.balls)ball(g,b,calm)
  // A brief moving reflection on the launch glass.
  if(!calm&&ready){
   const k=now%7
   if(k<1.7){
    const x=k*320-80
    path(g,[[x,34],[x-90,395],[x-58,395],[x+24,34]],'#fff6cd0b',0)
   }
  }
  const label=paused?(touch?'TAP TO RESUME':'P  •  RESUME'):
   m.phase==='over'?(touch?'TAP TO PLAY AGAIN':'SPACE  •  PLAY AGAIN'):
   ready?(m.pull!==null?'RELEASE TO LAUNCH':touch?'HOLD TO LAUNCH':'HOLD SPACE TO LAUNCH'):
   m.phase==='drain'?'NEXT BALL':
   m.eclipse?'ECLIPSE   '+Math.ceil(m.eclipse)+' s':
   m.until>now?m.line:touch?'TAP LEFT    /    RIGHT':'LEFT  /  RIGHT   FLIPPERS'
  type(g,label,X,640,19,ready?paper:mint,251)
 }
 const digits=(n,len=7)=>String(floor(n)).padStart(len,'0')
 function reel(g,n,x,y,w,h){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  box(g,x,y,w,h,'#ffecb5')
  for(let i=-1;i<=1;i++){
   const dy=(i-n%1)*h
   type(g,String((floor(n)+10+i)%10),x+w/2,y+h/2+dy+1,h*.81,'#301b21',w*.89)
  }
  strip(g,x,y,w,h,'#412027de','#6a2e1e22','#fffbe700','#a55f2f22','#23121dda')
  g.restore()
 }
 function board(g,m,x,y,w,h){
  box(g,x-5,y-5,w+10,h+10,'#432833',5)
  box(g,x-4,y-4,w+8,h+8,'#ffc179',4)
  box(g,x-2,y-2,w+4,h+4,'#161223',3)
  const n=7
  for(let i=0;i<n;i++){
   const scale=10**(n-i-1),num=m.drum/scale
   // Every drum advances only during the last tooth of a carry.
   const value=floor(num)+clamp((num%1-.77)/.23)
   reel(g,value,x+i*w/n+1,y,w/n-2,h)
  }
 }
 function plaque(g,x,y,w,h){
  box(g,x-4,y-5,w+8,h+10,'#120d18',6)
  box(g,x-2,y-3,w+4,h+5,'#bc814d',5)
  box(g,x,y,w,h,grad(g,x,y,0,h,'#ffedae','#ead39b','#d59755'),4)
  for(const u of [x+8,x+w-8])for(const v of [y+8,y+h-8])screw(g,u,v,3)
 }
 function rules(g,x,y,w,h,touch,full=false){
  plaque(g,x,y,w,h)
  const cx=x+w/2
  const lines=touch?['Hold and release to launch','Tap each side to flip','Swipe up to nudge']:['Hold Space, release to launch','Left and right arrows flip','Up nudges  /  P pauses']
  const size=min(h/10.8,w/18)
  const dy=h/(full?12:8)
  type(g,'METEOR   •   047',cx,y+dy*.74,size,'#99241a',w-36)
  for(let i=0;i<3;i++)type(g,lines[i],cx,y+dy*(1.8+i),size,ink,w-24)
  line(g,x+14,y+dy*4.46,x+w-14,y+dy*4.46,'#964c30',1)
  const tips=full?['Soft pull right, hard pull left','Gold on all 3 balls lights a comet','Flippers move the stars you light','Drop all tabs for multiball','Both ramps raise the bonus','Eclipse doubles every hit','Three fast nudges tilt the table']:
   ['Lit lane on launch   +1500','Clear the tabs for multiball','Both ramps raise the bonus']
  for(const [i,t] of tips.entries()){
   type(g,t,cx,y+dy*(5.05+i),size,i===1?'#9c2b20':ink,w-24)
  }
 }
 // The reverse of the instruction card keeps the owner's actual runs.
 // A new score is entered when the third ball drains, not on a save.
 function scorecard(g,rows,x,y,w,h){
  plaque(g,x,y,w,h)
  const lineHt=h/7.5,size=min(lineHt*.92,w/17)
  type(g,'HOUSE SCORES',x+w/2,y+lineHt*.78,size,'#97241a',w-36)
  line(g,x+14,y+lineHt*1.39,x+w-14,y+lineHt*1.39,'#964c30',1)
  for(let i=0;i<5;i++){
   const row=rows[i],cy=y+lineHt*(2.06+i*1.07)
   type(g,String(i+1),x+w*.115,cy,size*.86,'#9c2b20')
   type(g,row?digits(row.score):'–   –   –',x+w*.4,cy,size,ink,w*.41)
   if(!row)continue
   for(let j=0;j<3;j++)star(g,x+w*(.67+.063*j),cy,lineHt*.34,j<row.skills?'#ad3c17':'#cfa568')
   if(row.moon){dot(g,x+w*.894,cy,lineHt*.34,ink);dot(g,x+w*.878,cy-2,lineHt*.29,'#ffdd8b')}
  }
 }
 function status(m,paused){
  if(paused)return 'PAUSED'
  if(m.phase==='over')return m.score!==0&&m.score===m.best?'HIGH SCORE':'GAME OVER'
  if(m.phase==='drain')return 'BALL OUT'
  if(m.until>m.time)return m.line
  if(m.phase==='ready')return 'BALL   '+m.ball+'   /   3'
  if(m.eclipse>0)return 'ECLIPSE   ×2'
  if(m.balls.length>1)return 'MULTIBALL'
  return 'BALL   '+m.ball+'   /   3'
 }
 function panel(g,art,small,touch,refined){
  const w=small?430:390,h=small?158:680
  lacquer(g,w,h)
  box(g,14,11,w-28,h-22,grad(g,0,0,0,h,'#095564','#117478','#063443'))
  const iw=small?168:348,ih=small?112:232,ix=small?22:21,iy=small?22:20
  box(g,ix-4,iy-4,iw+8,ih+8,'#da9859',4)
  box(g,ix-2,iy-2,iw+4,ih+4,ink,3)
  if(art){
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(art,ix,iy,iw,ih);g.imageSmoothingEnabled=false
  }else type(g,'METEOR LAKE',ix+iw/2,iy+ih/2,iw*.12,paper)
  if(small){if(!refined)patina(g,w,h);return}
  for(const x of [30,360])for(const y of [267,651])screw(g,x,y,4)
  box(g,27,272,336,164,'#130f1d',5)
  box(g,29,274,332,160,'#dfa355',4)
  box(g,31,276,328,156,'#4f2830',4)
  box(g,33,278,324,152,'#211628',4)
  line(g,54,292,136,292,gold,2);line(g,254,292,336,292,gold,2)
  type(g,'S C O R E',195,292,15,paper)
  box(g,47,370,294,31,'#100c1a',3)
  for(let j=0;j<2;j++){
   const x=j?347:41,d=j?-1:1
   for(let i=0;i<3;i++)line(g,x,458+i*6,x+d*90,480+i*6,[coral,gold,paper][i],5)
  }
  rules(g,47,497,296,155,touch)
  for(const x of [26,363])for(let i=0;i<11;i++)box(g,x-4,504+i*13,9,6,ink,3)
  if(refined){
   for(const x of [26,363])for(let i=0;i<11;i++){
    box(g,x-3,510+i*13,7,1,'#68bbaa')
    box(g,x-3,506+i*13,7,2,'#030a19')
   }
   for(const d of sides){
    for(let i=0;i<3;i++){
     const x=195+d*(58+i*17)
     star(g,x,447+i*4,5+i,[paper,gold,coral][i])
    }
    for(let i=0;i<4;i++)star(g,195+d*(71+i*21),292,5,i%2?coral:paper)
   }
  }else patina(g,w,h)
 }
 function display(g,plate,m,small,touch,paused,rows){
  g.drawImage(plate,0,0)
  const state=status(m,paused)
  if(small){
   board(g,m,204,26,158,41)
   box(g,204,79,197,35,ink,3)
   type(g,state,302,97,19,gold,186)
   type(g,'BEST  '+digits(m.best),302,130,16,paper,190)
  }else{
   board(g,m,52,309,286,50)
   glow(g,195,384,108,coral,.11)
   type(g,state,195,386,23,gold,267)
   type(g,'BEST   '+digits(m.best),195,415,16,paper)
   for(let i=0;i<3;i++){
    const x=155+i*40,lit=m.phase!=='over'&&i>=m.ball-1
    lamp(g,x,463,14,m.skills[i]?mint:i===2?coral:gold,lit||m.skills[i])
    if(m.skills[i])star(g,x,463,10,ink)
    else type(g,String(i+1),x,463,16,lit?ink:paper)
   }
   if(rows?.length&&(paused||m.phase==='over'))scorecard(g,rows,47,497,296,155)
   if(m.eclipsed){
    glow(g,334,43,35,coral,.85)
    dot(g,334,43,14,'#141325')
   }
  }
  for(let j=0;j<5;j++){
   const x=[42,258,357,345,191][j],y=[32,58,122,32,44][j]
   const r=m.artCalm?2:2+sin(j*4+m.time*3)
   star(g,small?22+(x-21)*.48:x,small?22+(y-20)*.48:y,r,'#fffcd2')
  }
 }
 function cabinet(host,s,api){
  const root=document.createElement('section')
  root.className='meteor-machine'
  const body=document.createElement('div')
  body.className='meteor-case'
  const score=canvas(390,680),field=canvas(W,H)
  score.className='meteor-count';field.className='meteor-field'
  const pause=document.createElement('button')
  pause.className='meteor-pause';pause.type='button'
  pause.setAttribute('aria-label','Pause and read rules')
  pause.setAttribute('aria-keyshortcuts','P')
  const live=document.createElement('div')
  live.setAttribute('role','status');live.className='meteor-speech'
  field.tabIndex=0
  field.setAttribute('aria-label','Meteor Lake. Hold and release Space to launch. Use Left and Right for flippers and rollover lights. Up nudges the cabinet. P pauses.')
  body.append(score,field,pause,live);root.append(body);host.append(root)
  const fx=coils(s),sim=machine(fx,s.discover),m=sim.m
  const portrait=window.matchMedia('(max-aspect-ratio: 10/11)')
  const coarse=window.matchMedia('(pointer: coarse)')
  const g=field.getContext('2d'),displayG=score.getContext('2d')
  const plate=canvas(W,H),boxArt=canvas(390,680)
  let paused=false,closed=false,previous='',frame,then=0,elapsed=0,lastPhase=m.phase
  let small=portrait.matches,touch=coarse.matches
  m.artCalm=s.calm
  m.refined=s.basementArt==='refined'
  let art=api.art?.('meteor')
  function prepare(){
   if(closed)return
   small=portrait.matches
   touch=coarse.matches
   score.width=boxArt.width=small?430:390
   score.height=boxArt.height=small?158:680
   const loaded=(art?.naturalWidth||art?.width)?art:null
   print(plate.getContext('2d'),loaded,m.refined);panel(boxArt.getContext('2d'),loaded,small,touch,m.refined)
   g.imageSmoothingEnabled=displayG.imageSmoothingEnabled=false
  }
  if(!art){
   art=new Image();art.onload=prepare;art.src=asset('meteor.png')
  }
  prepare()
  document.fonts?.ready?.then(prepare)
  const fingers=new Map(),keys=new Set()
  const keySide=e=>({arrowleft:0,a:0,z:0,arrowright:1,d:1,'/':1,x:1,
   shift:e.code==='ShiftRight'?1:0})[e.key.toLowerCase()]
  const id=e=>e.code||e.key.toLowerCase()
  let launchKey
  function updateBats(){
   for(let i=0;i<2;i++){
    const side=[...fingers.values()].some(p=>p.side===i)
    sim.flip(i,side||[...keys].some(k=>k.endsWith('/'+i)))
   }
  }
  function clear(){
   fingers.clear();keys.clear();launchKey=null
   m.pull=null;m.drag=false;m.power=0
   updateBats()
  }
  function pauseGame(value){
   clear();paused=value
   pause.classList.toggle('is-paused',paused)
   pause.setAttribute('aria-label',paused?'Resume':'Pause and read rules')
   if(paused)fx.stop()
   then=0
  }
  const blur=()=>{if(m.phase==='play')pauseGame(true);else clear()}
  const hidden=()=>{if(document.hidden)blur()}
  pause.onclick=()=>{pauseGame(!paused);field.focus({preventScroll:true})}
  root.oncontextmenu=e=>e.preventDefault()
  root.onpointerdown=e=>{
   if(e.button!==0||e.target===pause||fingers.has(e.pointerId))return
   e.preventDefault()
   if(paused){pauseGame(false);return}
   const rect=field.getBoundingClientRect()
   const side=e.clientX<rect.left+rect.width*.46?0:1
   const launch=sim.arm()
   if(!launch&&m.phase!=='play')return
   if(launch)m.drag=false
   fingers.set(e.pointerId,{launch,side:launch?-1:side,y:e.clientY,h:rect.height})
   root.setPointerCapture(e.pointerId)
   updateBats()
  }
  root.onpointermove=e=>{
   const p=fingers.get(e.pointerId)
   if(!p)return
   const dy=(e.clientY-p.y)/p.h
   if(p.launch){
    if(dy>.017)m.drag=true
    if(m.drag)sim.wind(dy/.23)
   }else if(!p.nudged&&dy<-.075){
    p.nudged=true;sim.nudge(p.side?1:-1)
   }
  }
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   const p=fingers.get(e.pointerId)
   if(!p)return
   fingers.delete(e.pointerId)
   if(p.launch){
    if(e.type==='pointerup')sim.fire()
    else {m.pull=null;m.power=0}
    m.drag=false
   }
   updateBats()
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='p'||(paused&&k==='escape')){
    if(!e.repeat)pauseGame(!paused)
    return true
   }
   if(e.target===pause&&(k===' '||k==='enter'))return false
   const side=keySide(e)
   if(side===undefined&&![' ','enter','arrowup','arrowdown'].includes(k))return false
   if(e.repeat)return true
   if(paused){pauseGame(false);return true}
   if(side!==undefined){keys.add(id(e)+'/'+side);updateBats()}
   else if(k==='arrowup')sim.nudge(m.balls[0]?.x<X?1:-1)
   else if(sim.arm())launchKey=id(e)
   return true
  }
  function releaseKey(e){
   const k=id(e)
   if(launchKey===k){launchKey=null;sim.fire()}
   if(keys.delete(k+'/0')||keys.delete(k+'/1'))updateBats()
  }
  const events=[[window,'keyup',releaseKey],[window,'blur',blur],[document,'visibilitychange',hidden],[portrait,'change',prepare],[coarse,'change',prepare]]
  for(const [el,k,fn] of events)el.addEventListener?.(k,fn)
  function loop(now){
   if(closed)return
   frame=requestAnimationFrame(loop)
   const dt=then?clamp((now-then)/1000,0,.064):0
   then=now
   if(document.hidden)return
   if(!paused){
    elapsed+=dt
    while(elapsed>=DT){sim.tick();elapsed-=DT}
    m.hits=m.hits.filter(q=>(q.v+=dt*1.8)<1)
    if(m.drum>m.score||s.calm)m.drum=m.score
    else m.drum=min(m.score,m.drum+max(175,10*(m.score-m.drum))*dt)
    if(lastPhase!==m.phase){
     if(lastPhase==='play')api.save()
     lastPhase=m.phase
    }
   }
   const next=status(m,paused)
   if(next!==previous){
    previous=next
    live.textContent=next+' · '+m.score+' points · best '+m.best
   }
   table(g,plate,m,s.calm||paused,paused,touch)
   display(displayG,boxArt,m,small,touch,paused,s.discover.meteorScores)
   if(paused){
    box(g,15,12,400,597,'#100b2880')
    if(small&&s.discover.meteorScores?.length){
     rules(g,35,48,360,335,touch,true)
     scorecard(g,s.discover.meteorScores,53,396,324,196)
    }else rules(g,35,128,360,355,touch,true)
   }
  }
  loop(performance.now())
  return {key,destroy(){
   closed=true;cancelAnimationFrame(frame);fx.stop()
   for(const [el,k,fn] of events)el.removeEventListener?.(k,fn)
   api.save();root.remove()
  }}
 }
 return {open(s,api){api.show('Meteor Lake',host=>cabinet(host,s,api))}}
})()
