// One pitch at a time. Only the distant valley slips behind the rock.
// Keep foreground cuts, wet spray, rope anchors and holds in world space.
window.MountainScene=(()=>{
 'use strict'
 const {sin,cos,min,max,round,abs,PI}=Math
 const {clamp}=Climb
 function layer(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  // These are one-time pixel paintings with many short clipped spans.
  // Keep them off the GPU command queue, particularly on mobile WebKit.
  const g=c.getContext('2d',{willReadFrequently:true})
  g.imageSmoothingEnabled=false
  draw(g)
  return c
 }
 function make(name,d){
  let W,back,front,sky,flock,drift,burst,bits=[],thin,moving,work,job,half=[]
  // The whole mountain in one go behind the curtain, or in strips while he
  // is still on the trail below it.
  function*paint(strip){
   W=window[name]
   sky=W.id==='windward'||W.id==='crown'
   drift=sky?960:1760
   const far=sky?layer(W.W,drift,g=>MountainSky.paint(g,W.id,W.W,drift)):layer(1152,1280,g=>{
    g.scale(8/11,8/11);MountainValley.paint(g,W.id,W.W,drift)
   })
   half=[far];yield
   // Some mobile GPUs can't upload a texture taller than 4096.
   const near=[],h=W.H/2
   for(const y of [0,h]){
    const c=layer(W.W,h,()=>{}),g=c.getContext('2d',{willReadFrequently:true}),band=strip||h
    near.push(c);half.push(c)
    for(let v=0;v<h;v+=band){
     const tall=min(band,h-v)
     g.save();g.beginPath();g.rect(0,v,W.W,tall);g.clip();g.translate(0,-y)
     MountainStone.paint(g,W,d,y+v,tall);g.restore();yield
    }
   }
   half=[]
   return [far,...near]
  }
  function hang([far,...near]){
   W=window[name]
   sky=W.id==='windward'||W.id==='crown'
   drift=sky?960:1760
   thin=W.paths.filter(l=>l.kind==='snow')
   moving=MountainMoving.make(W,MountainStone.palette(W.id).ledge,d.flags);moving.prepare()
   back=far;front=near
  }
  function*build(strip){hang(yield*paint(strip))}
  function forget(){window.ClimbPainter?.cancel(job);job=null}
  function prepare(){
   if(front)return true
   if(job?.layers){hang(job.layers);job=null;return true}
   forget()
   work??=build();while(!work.next().done);work=null
   return true
  }
  // `aside` leaves it to the other thread, or to the curtain. In the middle
  // of a climb there is no still moment to paint a strip in.
  function warm(s,aside){
   if(front)return true
   if(!work){
    job??=window.ClimbPainter?.ask(name)
    if(job?.layers)return prepare()
    if(job&&!job.failed)return false
    if(aside)return true
   }
   work??=build(210)
   if(work.next().done)work=null
   return !!front
  }
  function begin(){
   prepare()
   bits=[];burst=null;flock=MountainBirds.flock(W.id,W)
   WindwardClimber.begin()
  }
  function drop(){
   for(const c of [back,...front||[],...half])if(c)c.close?c.close():c.width=0
   forget()
   moving?.drop();front=back=flock=burst=moving=work=null;bits=[];half=[]
  }
  function advance(dt,s,a,events){
   WindwardClimber.advance(dt,s,a.rising?{...a,mode:'ride'}:a)
   flock.advance(dt,s,a,events)
   for(const b of bits){b.age+=dt;b.vy+=dt*563;b.x+=dt*b.vx;b.y+=dt*b.vy}
   bits=bits.filter(b=>b.life>b.age)
   if(burst&&(s.calm||(burst.age+=dt)>.48))burst=null
   for(const e of events){
    if(W.id==='sleepingstones'&&e.type==='land'&&a.on?.kind==='boulder'&&e.force>.35)Climb.encounter(s,e.x)
    if(s.calm)continue
    if(e.type==='burst')burst={...e,age:0}
    // The banks are dry. Only what floats on the water throws it about.
    const afloat=d.water&&(e.y>d.water-12||a.on?.kind==='drift')
    const broken=e.type==='break',splash=a.wet||e.type==='spray'||afloat
    const ice=e.type==='shatter',leaves=e.type==='spring',wide=e.p?e.p.r-e.p.l:ice?20:16
    const cold=e.p?e.p.kind==='snow':ice||splash||sky&&e.type!=='slip'
    const count=broken?28:ice?18:leaves||e.type==='hit'?14:splash?13:e.type==='wedge'||e.type==='slip'?11:e.type==='land'?5+6*e.force:4
    for(let i=0;i<count&&bits.length<90;i++){
     const r=Math.random(),w=broken?2+r*(cold?9:6):ice?1+r*4:1+r*2
     bits.push({x:e.x+(Math.random()-.5)*wide,y:e.y,vx:(ice||leaves?210:120)*(Math.random()-.5),
      vy:broken?76*r:-r*(splash||ice||leaves?165:102),w,c:leaves?['#91be42','#1b7955','#ceca37'][i%3]:cold?['#e9ffff','#99d6ef','#c5f7ec'][i%3]:['#ffd186','#594754','#d69655'][i%3],
      life:.21+r*.36,age:0})
    }
   }
  }
  function landscape(g,s,v,a,cam){
   prepare()
   const t=s.calm?0:a.clock
   g.save();g.translate(0,-cam);g.imageSmoothingEnabled=false
   g.drawImage(back,0,round(cam*(W.H-drift)/(W.H-540)),W.W,drift)
   for(const [i,f] of front.entries()){
    const y=i*W.H/2
    if(y<cam+541&&y+W.H/2>cam)g.drawImage(f,0,y)
   }
   if(d.water&&cam+610>d.water){
    for(let j=0;j<124;j++){
     const x=(j*281+t*(W.id==='lanternwood'?42:7)*(1+.41*sin(j)))%1620
     const y=d.water+6+(j*17.23)%130+2*cos(t*2+j)
     if(x<468||x>1060)continue
     g.fillStyle=j%5?'#b8eeff65':'#deffff'
     g.fillRect(round(x),round(y),round(12+10*sin(t*2+j)),1+j%2)
    }
   }
   if(d.falls)GraniteStream.motion(g,t,cam,d.falls)
   if(W.spray.length)WeepingstairScene.air(g,t,cam,a,W,burst)
   for(const l of thin)if(abs(l.path[0][1]-cam-270)<345)MountainStone.bridge(g,l,t)
   if(d.pennant){
    const [x,y]=d.pennant
    g.fillStyle='#3a2c46';g.fillRect(x,y-76,5,76)
    g.fillStyle='#ffc07e';g.fillRect(x,y-75,2,75)
    for(let j=0;j<47;j++){
     const v=round(y-74+sin(j*.18-t*7)*j*.11+j*.07),h=round(21-j*.41)
     g.fillStyle='#9a3346';g.fillRect(x+5+j,v,1,h+2)
     g.fillStyle=sin(j*.18-t*7+.8)>0?'#ff6f33':'#e9472b';g.fillRect(x+5+j,v,1,h)
     g.fillStyle='#ffca69';g.fillRect(x+5+j,v,1,2)
    }
   }
   moving.behind(g,t,cam,a)
   WeepingstairScene.lines(g,t,cam,a,W)
   for(const c of W.lamps)if(c.y>cam-10&&c.y<cam+610)WeepingstairScene.lamp(g,c,W.camps.indexOf(c)<=a.rest,t,W)
   flock?.draw(g,t,cam)
   g.restore()
  }
  function actors(g,s,v,a,cam){
   const t=s.calm?0:a.clock,ground=W.surface(a.x,a.y-3,a.y+132)
   g.save()
   if(ground!=null){
    g.globalAlpha=.58*clamp(1-max(0,ground-a.y)/130)
    g.fillStyle='#241a2e';g.beginPath();g.ellipse(a.x+3,ground-1,16,3.3,0,0,2*PI);g.fill()
   }
   g.restore()
   GraniteClimber.draw(g,a,a.pose)
   if(d.falls)GraniteStream.veil(g,t,cam,a.x,a.y,d.falls)
   moving?.front(g,t,cam,a,s.calm)
   g.save()
   if(sky&&!s.calm){
    for(let i=0;i<69;i++){
     const u=(t*.18+i*.1457)%1,x=(i*119-290*u+1710)%1632-24,y=cam+(i*201)%562+17*sin(3*u+i)-12
     g.globalAlpha=sin(u*PI)*.66;g.fillStyle='#efffff';g.fillRect(round(x),round(y),i%9?2:7,1.5)
    }
   }
   for(const b of bits){
    g.globalAlpha=clamp((b.life-b.age)*6)
    g.fillStyle=b.c;g.fillRect(round(b.x),round(b.y),b.w,b.w*.76)
   }
   g.restore()
  }
  return {begin,prepare,warm,paint,drop,ready:()=>!!front,landscape,actors,advance,get interest(){return flock?.interest}}
 }
 return {make}
})()
