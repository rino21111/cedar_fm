/* The trail and tea garden share the same family. The painted coat, head,
   ears and tail are rigid pieces. Hooves follow the ground, independently
   of the lift at the shoulder or the motion of the muzzle. */
(()=>{
 'use strict'
 const {PI,sin,cos,max,min,round,abs,hypot}=Math
 const tau=2*PI,clamp=n=>min(1,max(0,n)),ease=n=>(n=clamp(n),n*n*(3-2*n))
 const snap=x=>round(x*4/3)*.75
 const pieces=new Map()
 function cut(art,scale,points){
  const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
  const x=min(...xs),y=min(...ys),c=document.createElement('canvas')
  c.width=Math.ceil((max(...xs)-x)*scale);c.height=Math.ceil((max(...ys)-y)*scale)
  const g=c.getContext('2d')
  g.scale(scale,scale);g.translate(-x,-y);g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.clip();g.drawImage(art,0,0,art.width/scale,art.height/scale)
  return (ctx,px=0,py=0)=>ctx.drawImage(c,x-px,y-py,c.width/scale,c.height/scale)
 }
 function parts(kind){
  if(pieces.has(kind))return pieces.get(kind)
  const hart=kind==='hart',art=Discover.art(hart?'whitehart':'wildlife')
  if(!art)return
  const piece=(...p)=>cut(art,art.width/(hart?620:930),p)
  const data=hart?{
   body:piece(210,209,300,204,473,211,477,505,180,505,182,300,150,261,178,233),
   head:piece(72,0,364,0,365,189,237,197,223,230,172,245,106,222)
  }:kind==='doe'?{
   body:piece(86,144,89,125,94,112,104,103,121,94,243,75,268,103,268,131,260,160,252,179,231,185,207,166,144,190,123,187,106,178,86,161),
   tail:piece(250,99,288,100,289,181,267,179,261,138),
   face:piece(14,37,59,37,81,35,101,50,98,73,91,84,55,89,14,87),
   far:piece(52,3,91,4,89,41,56,39),
   ear:piece(83,42,91,9,120,1,123,57,93,52)
  }:{
   body:piece(741,155,766,131,866,114,874,151,862,180,844,197,817,186,787,198,760,194,741,178),
   tail:piece(861,129,892,123,891,186,875,181,868,159),
   face:piece(692,86,740,86,762,101,757,126,747,134,696,135),
   far:piece(737,92,729,52,769,53,769,86,752,98),
   ear:piece(746,99,772,76,792,69,798,115,753,110)
  }
  pieces.set(kind,data)
  return data
 }
 function oval(g,x,y,w,h,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
 }
 function line(g,x,y,u,v,width,color){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function neck(g,x,y,endX,endY,r){
  const dx=endX-x,dy=endY-y,length=hypot(dx,dy)
  g.save();g.translate(x,y);g.rotate(Math.atan2(-dx,dy))
  const shade=g.createLinearGradient(-r,0,r,0)
  ;['#572b1f','#884527','#b26c39','#a35931','#bc7847','#ebc4a1','#60372f'].forEach((c,i)=>shade.addColorStop([0,.16,.37,.58,.75,.9,1][i],c))
  g.fillStyle=shade;g.beginPath();g.moveTo(-r*1.34,-6);g.lineTo(-r*.61,length)
  g.lineTo(r*.66,length);g.lineTo(r*1.2,-5);g.fill();g.restore()
 }
 // A rear hock folds back, the knee of a raised foreleg folds forward.
 // During stance the foot slides through local space at the exact opposite
 // speed to the animal. Swing starts at toe-off and ends at heel strike.
 function leg(g,x,y,foot,bottom,phase,stride,near,rear,young){
  const stance=stride>145?.37:.59,flight=clamp((phase-stance)/(1-stance))
  const lift=sin(PI*flight)
  const u=foot+stride*(phase-stance*.5-ease(flight)),v=bottom-7-(near?0:4)-stride*.23*lift
  const kx=x*.52+u*.48+(rear?1:-1)*(rear?22:5)-(rear?-1:1)*lift*stride*.12
  const ky=y+(v-y)*.48
  const ink=near?'#522d24':'#392126',fur=near?'#a15930':'#6a3928',light=near?'#d58b48':'#88553b'
  const r=young?10:13
  g.lineCap='round'
  for(const outline of [true,false]){
   const pad=outline?4:0,color=outline?ink:fur
   line(g,x,y,kx,ky,r+pad,color)
   line(g,kx,ky,u,v,r*.68+pad,color)
   line(g,x,y,x*.58+kx*.42,y*.58+ky*.42,r*1.36+pad,color)
   oval(g,kx,ky,r*.58+pad*.5,r*.71+pad*.5,color)
   oval(g,u,v-4,r*.45+pad*.5,r*.55+pad*.5,color)
  }
  line(g,x-r*.3,y,kx-r*.32,ky,r*.28,light)
  line(g,kx-r*.25,ky+5,u-r*.27,v-2,r*.2,light)
  g.fillStyle='#281c22';g.beginPath();g.moveTo(u-5,v-2);g.lineTo(u+5,v)
  g.lineTo(u+4,v+7);g.lineTo(u-12,v+7);g.fill()
  line(g,u-6,v+3,u-9,v+6,2,'#9d8065')
 }
 function family(g,a,young,t,lower,travel,stride,lift,alert){
  const root=young?808:178,y=289,hip=young?165:145,fore=young?777:131,hind=young?845:228
  g.translate(-root,-y)
  const step=(i,rear,x,foot)=>{
   const offset=stride>145?i*.09+(rear?.42:0):i*.5+(rear?.28:0)
   leg(g,x,hip-lift,foot,y,(travel+offset)%1,stride,!i,rear,young)
  }
  step(1,true,hind-16,hind-20);step(1,false,fore-14,fore-31)
  step(0,true,hind+7,hind+36);step(0,false,fore,fore-1)
  g.translate(0,-lift)
  const tx=young?869:262,ty=young?144:116
  g.save();g.translate(tx,ty)
  g.rotate(-.62*Math.pow(max(0,sin(t*2.53)),16)-.45*alert)
  a.tail(g,tx,ty);g.restore()
  const breath=sin(2.6*t)*1.1
  const sx=young?764:109,sy=(young?166:138)+breath
  const nod=lower*(young?2.18:2.21)+.033*sin(2*t)-alert*.09
  const len=(young?50:76)+lower*(young?41:43)
  const jx=sx-len*sin(.35+nod),jy=sy-len*cos(.35+nod)
  neck(g,sx,sy,jx,jy,young?17:22)
  a.body(g)
  const ox=young?744:81,oy=young?122:68
  g.translate(jx,jy);g.rotate(-1.15*lower+.041*sin(t*1.87)+alert*.09);g.translate(-ox,-oy)
  const ear=(sprite,x,y,angle)=>{
   g.save();g.translate(x,y);g.rotate(angle);sprite(g,x,y);g.restore()
  }
  ear(a.far,ox-7,oy-28,-.18*alert-.42*Math.pow(max(0,cos(t*1.71)),20))
  a.face(g)
  ear(a.ear,ox+8,oy-22,.4*lower+.58*Math.pow(max(0,cos(t*2.14+.8)),23)-.26*alert)
  if(t%4.71<.13)line(g,ox-18,oy-12,ox-6,oy-14,8,'#874726')
 }
 function stag(g,a,t){
  g.translate(-298,-481)
  a.body(g)
  g.translate(203,223)
  g.rotate(.046*sin(t*1.23)-.23*Math.pow(max(0,sin(t*.69)),4))
  a.head(g,203,223)
 }
 let scratch,ink
 function draw(g,kind,x,y,height,dir,t,lower,travel,stride,alert,dusk=0,wet=0){
  const a=parts(kind)
  if(!a)return
  const young=kind==='fawn',hart=kind==='hart'
  const scale=height/(hart?468:young?229:281)
  const lift=(stride>145?36:5)*sin(2*PI*travel)**2*min(1,stride/50)
  const w=round(height*2.11*4/3),h=round(height*1.25*4/3)
  const u=w*2,v=h*2
  if(!scratch){
   scratch=document.createElement('canvas')
   scratch.width=640;scratch.height=384
   ink=scratch.getContext('2d')
  }
  ink.clearRect(0,0,u,v);ink.save()
  ink.translate(u/2,v-2);ink.scale(-dir*scale*8/3,scale*8/3)
  if(hart)stag(ink,a,t)
  else family(ink,a,young,t,lower,travel,stride,lift,alert)
  ink.restore()
  if(!hart){
   ink.save();ink.globalCompositeOperation='source-atop'
   ink.fillStyle='rgba(26,30,46,'+(.085+wet*.18)+')';ink.fillRect(0,0,u,v)
   if(dusk){ink.fillStyle='rgba(9,26,68,'+dusk*.63+')';ink.fillRect(0,0,u,v)}
   ink.restore()
  }
  g.save();g.translate(snap(x),snap(y))
  oval(g,0,-1,.37*height,.043*height,'#170e2147')
  oval(g,-height*.1,2,.4*height,.061*height,'#18122432')
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
  g.drawImage(scratch,0,0,u,v,-snap(w*.375),-h*.75,w*.75,h*.75)
  g.restore()
 }
 const graze=(t,alert)=>{
  const u=t%10.7
  return (1-alert)*ease((u-1.75)/1.5)*ease((7.3-u)/1.1)*(.98+.02*cos(5*t))
 }
 // Two quiet steps through the grass, then a stop to feed. Each animal
 // keeps its own stride clock, including the delay before the fawn follows.
 function wander(t,young){
  const phase=ease((t-(young?1.7:.15))/(young?2.17:2.58))
  return {distance:phase*(young?58:69),travel:phase*2,stride:100*min(1,phase*14,(1-phase)*14)}
 }
 const clearing=920
 let visit
 function enter(s,playing){
  visit=null
  if(s.room!=='trail'||!playing)return
  // Always leave the clearing away from the end the walkers came from.
  visit={dir:s.p.x>clearing?-1:1,time:0,alert:0,run:null}
 }
 function update(s,dt){
  if(!visit||s.room!=='trail')return
  const a=visit
  a.time+=dt
  if(a.run!==null){
   a.alert=min(1,a.alert+dt*6)
   if(a.time-a.run>(a.dir>0?3.6:6.4))visit=null
   return
  }
  const distance=p=>hypot(max(0,abs(p.x-clearing)-87),p.y-339)
  const near=min(distance(s.p),s.dog.room==='trail'?distance(s.dog):Infinity)
  a.alert=clamp(a.alert+dt*(near<173?3.7:-.9))
  if(near<78&&a.time>.65)a.run=a.time
 }
 function position(young,dir,walk){
  return clearing+dir*((young?-79:51)-42+walk.distance)
 }
 function items(s,A){
  if(!visit||visit.run!==null)return
  // Leave the berries between them tappable.
  const {dir,time,alert}=visit,t=s.calm?4:time
  const spot=(x,y,w,h)=>A('doe','Watch the deer',x-w/2,y-h/2,w,h,clearing-dir*217,402,dir>0?'right':'left')
  for(const young of [false,true]){
   const x=position(young,dir,wander(t,young))
   const dip=graze(t+(young?5.2:.15),alert)
   spot(x,young?317:297,young?47:67,young?36:50)
   spot(x+dir*(young?29:41),young?298+dip*40:265+dip*64,young?31:36,young?33:43)
  }
 }
 function trail(g,s,night){
  if(!visit||s.room!=='trail')return
  const {time,run,alert,dir}=visit
  const dusk=night?1:clamp(max((s.minute-1064)/46,(373-s.minute)/48))
  for(const young of [false,true]){
   const t=s.calm?4:time
   const walk=wander(s.calm?4:(run??time),young)
   const flight=run===null?0:max(0,time-run-(young?.27:.09))
   const speed=young?342:311
   const distance=speed*(flight-.14*min(1,flight/.28)*(2-min(1,flight/.28)))
   const x=position(young,dir,walk)+dir*distance
   if(x<-90||x>1530)continue
   const h=young?68:99
   const stride=flight?(young?224:235):walk.stride
   const travel=flight?distance/(stride*h/(young?229:281)):walk.travel
   const at=t+(young?5.2:.15)
   draw(g,young?'fawn':'doe',x,young?351:345,h,dir,at,graze(at,alert),travel,stride,alert,dusk,s.rain)
  }
 }
 function garden(g,kind,t,edge,calm){
  const x=edge+944
  if(kind==='hart'){
   draw(g,kind,x,228,95,-1,calm?1:t,0,0,0,0)
   return
  }
  for(const young of [false,true]){
   const time=calm?3.3:t
   const walk=wander(time,young),at=time+(young?3.2:.17)
   draw(g,young?'fawn':'doe',x+(young?-23:52)-walk.distance*.64,young?231:226,
    young?44:64,-1,at,graze(at,0),walk.travel,walk.stride,0)
  }
 }
 window.CedarDeer={enter,update,items,trail,garden,draw}
})()
