/* Feeders and field glasses share birds, calls and plumage. Offer seed
   in daylight, then listen for that individual on the walk down. */
window.Perch=(()=>{
 'use strict'
 const clamp=x=>Math.max(0,Math.min(1,x))
 const {sin,round,PI}=Math
 const ages=[-10,-10,-10,-10,-10]
 const scale=[74,71,78,76,69]
 const notes=[0,1,3,2,4]
 const wind=(t)=>.026*sin(1.6*t)+.017*sin(2.84*t)
 let signal=0,called=false
 function scatter(s,v,byHand=false){
  if(byHand&&!s.calm)v.fx.seedToss={at:v.t,x:s.p.x+37,y:s.p.y-73}
  const b=s.birding
  const day= s.minute>=338&&s.minute<1098
  b.seedUntil=s.elapsed+210
  b.seedDay=s.day
  if(day&&s.birdLeft<.8){
   b.feed=((b.feed||0)+1)%4
   b.nearby=[1,0,10,1][(b.feed+s.day)%4]
   s.birdLeft=14;called=false
  }
 }
 function strike(s,v,api,x=100){
  const n=Math.min(4,Math.max(0,round((x-87)/6)))
  if(v.t-ages[n]<.11)return
  FieldActivities.start(s,'chimes')
  ages[n]=v.t;signal=v.t
  api.note(scale[n],.55,'bell')
  if(!s.calm)v.fx.stroke={at:v.t}
  api.react('note')
 }
 function tick(s,v,api){
  if(s.room!=='deck'&&s.room!=='bed')return
  const b=s.birding
  if(!b)return
  const night=s.minute<338||s.minute>=1098
  if(s.birdLeft>0&&night)s.birdLeft=0
  if(s.birdLeft<=0&&b.seedDay===s.day&&!night&&s.elapsed<b.seedUntil&&s.elapsed>=(b.nextVisit||0)){
   scatter(s,v);b.seedUntil=s.elapsed+18
  }
  if(s.birdLeft>0&&s.birdLeft<12.4&&!called){
   called=true
   const i=b.nearby||0
   b.lastVisit=s.elapsed;b.nextVisit=s.elapsed+116-62*ValleyDay.at(s).cold
   api.fx(CedarBirds.birds[i].id,s.room==='deck'?.73:.3,Math.min(.96,(1796-s.p.x)/610))
   if(s.dog.room==='deck'&&s.dog.x>1390)v.fx.watch={x:1795,until:v.t+4.2,room:'deck'}
  }
 }
 // The window, deck and eyepiece all read the same flight and seed.
 function visitor(s){
  const q=s.birdLeft
  if(!(q>0)||s.minute<338||s.minute>=1098)return null
  const i=s.birding.nearby??1,a=14-q
  const flight=s.calm?0:(clamp(1-a/1.47)||clamp(1-q/1.6))
  const pose=flight?'flight':a<2.6?'song':q%3.66<.95?'dip':q%3.66>2.22?'catch':'rest'
  return {i,flight,pose,flap:flight?Math.floor(s.elapsed*22)%6:0,face:q<1.6?-1:1}
 }
 function sway(s,t){
  if(s.calm)return 0
  const age=s.birdLeft>0?14-s.birdLeft:15
  const impulse=a=>a<0||a>2.4?0:sin(7*a)*Math.exp(-1.84*a)
  return wind(t)*(.1+.87*ValleyDay.at(s).wind)-.039*impulse(age-1.47)+.03*impulse(age-12.4)
 }
 function rail(g,s,v){
  const toss=v.fx.seedToss,age=toss?v.t-toss.at:2
  const dark=s.minute<325||s.minute>=1110
  for(let i=0;i<15;i++){
   const stop=1748+(i*17)%33
   const u=s.calm?1:clamp((age-i*.011)/(.52+i%5*.036))
   if(!u)continue
   const x=u===1?stop:toss.x+(stop-toss.x)*u
   const y=196+i%3+(u===1?0:(toss.y-196)*(1-u)-(175+8*(i%6))*u*(1-u))
   const px=SceneRaster.snap(x),py=SceneRaster.snap(y)
   g.fillStyle='#48211d';g.fillRect(px,py,2.25,1.5)
   g.fillStyle=dark?'#bf8d59':i%3?'#ffcf75':'#fff2c4';g.fillRect(px,py,1.5,.75)
  }
 }
 function paint(g,s,v,t){
  if(!s.birding)return
  const b=s.birding,q=s.birdLeft
  if(s.elapsed<b.seedUntil&&b.seedDay===s.day)rail(g,s,v)
  // A watered flower box draws a visitor down to the rail. Use the very
  // same circuit of red flowers, bill position and wing beat as the lens.
  if(s.watered?.deck===s.day&&window.CedarHabitat){
   const sky=CedarBirds.skyAt(s.minute,s.rain)
   const hum=CedarHabitat.frames('home',s,sky,s.calm).find(f=>f.i===12)
   if(hum){
    const dx=hum.x-251
    const x=1775+dx*.44,y=202+(hum.y-217)*.72-dx*.18
    CedarBirds.paintBird(g,12,{...hum,x,y,size:.36},sky)
   }
  }
  const f=visitor(s)
  if(!f)return
  const {i,flight,face,flap,pose}=f
  const a=sway(s,t)*(1-flight)
  const x=1773-101*a-flight*(q<1.6?405:296),y=125-20*a-flight*(q<1.6?18:77)-12*sin(8*flight)
  CedarBirds.paintBird(g,i,{x,y,face,size:.42,pose,air:flight>0,flap},CedarBirds.skyAt(s.minute,s.rain))
 }
 function tubes(g,s,v,t,img){
  if(!img)return
  const gust=s.calm?0:wind(t)*(.08+1.28*ValleyDay.at(s).wind)
  const age=t-signal
  g.save();g.scale(960/1671,540/941)
  g.imageSmoothingEnabled=false
  for(const [i,x] of [149,161,170,178,189].entries()){
   const w=[9,8,7,7,8][i],y=[117,116,115,113,117][i],h=[79,95,49,84,85][i]
   const a=t-ages[i]
   const swing=s.calm?0:gust*(1+i*.08)+.082*sin(a*(16-i))*Math.exp(-2*Math.max(0,a))
   g.save();g.translate(x+w*.5,91);g.rotate(swing)
   g.fillStyle='#552721';g.fillRect(-1,0,2,y-90)
   g.drawImage(img,x,y,w,h,-w*.5,y-91,w,h)
   g.restore()
  }
  g.translate(173,92)
  if(!s.calm)g.rotate(gust*1.84+.14*sin(11*age)*Math.exp(-2*Math.max(age,0)))
  g.drawImage(img,157,149,32,6,-16,57,32,6)
  g.fillStyle='#45241a';g.fillRect(-1,63,2,71)
  g.beginPath();g.moveTo(0,132);g.lineTo(10,143);g.lineTo(10,159);g.lineTo(1,170);g.lineTo(-9,160);g.lineTo(-9,142);g.closePath();g.clip()
  g.drawImage(img,164,224,20,39,-9,132,20,39)
  g.restore()
 }
 Discover.add({tick})
 return {scatter,paint,tubes,strike,visitor,sway}
})()
