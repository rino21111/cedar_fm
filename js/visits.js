/* The wildlife clock is independent of the glasses. Rooms looking onto
   one piece of water or one ridge share its arrivals and quiet spells. */
window.BirdVisits=(()=>{
 'use strict'
 const {floor,sin,min}=Math
 const fraction=x=>x-floor(x)
 const noise=n=>fraction(sin(n*8.371+1.253)*8137.418)
 const flyers=[
  {i:17,kind:'soar',x:1270,y:278,rx:429,ry:84,size:1.14},
  {i:13,kind:'soar',x:1196,y:238,rx:528,ry:115,size:1.05,rare:true}
 ]
 const locations={
  ...LowPerches,...HighPerches,
  // From the top of the climb and through the refuge window the only
  // thing closer than the distant peaks is the occasional high flier.
  crag:{image:'bluepeaks',width:2700,height:900,visits:flyers},
  offshore:{image:'offshore',width:1900,height:1069,visits:[
   {i:8,x:1110,y:674,rx:316,ry:33,size:1.16,kind:'swim'},
   {i:19,x:725,y:758,rx:184,ry:27,size:1.22,kind:'swim'},
   {i:11,x:928,y:194,rx:397,ry:61,size:1.12,kind:'soar',rare:true}
  ]}
 }
 // An uncommon visitor takes just one turn between two rounds of
 // regulars. Day, weather and the particular spot stagger their visits.
 const classic={
  home:[1,6,2,0,12,5],trail:[0,1,2,3,4,10,5],lake:[4,7,8],island:[8,7,11,5],
  falls:[9,10,3,5],saddle:[14,13,5]
 }
 const rare={home:12,trail:4,island:11,falls:3}
 const schedules={}
 for(const id of [...Object.keys(classic),...Object.keys(locations)]){
  const visits=locations[id]?.visits||classic[id].map(i=>({i,rare:i===rare[id]}))
  const regular=visits.filter(v=>v.i!==5&&!v.rare),special=visits.filter(v=>v.i!==5&&v.rare)
  const night=visits.filter(v=>v.i===5||v.i===8)
  const day=special.length?[...regular,...special,...regular]:regular
  const seed=Array.from(id==='haltline'?'halt':id).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,17)
  schedules[id]={day,night,seed}
 }
 function now(site,s){
  const {day,night,seed}=schedules[site],hour=s.minute
  const sun=hour>=325&&hour<1110
  const pool=sun?day:night
  if(!pool.length)return null
  const dayKey=seed+83*(s.day||1)
  const period=27+noise(seed)*5
  const t=(s.elapsed||0)+noise(dayKey)*period
  const number=floor(t/period),phase=t-number*period
  const key=dayKey+number*37
  const age=phase-noise(key+9)*2
  const nearDawn=sun&&(hour<486||hour>995)
  const duration=(sun?15:8)+noise(key)*4+(nearDawn?2:0)-min(1,s.rain||0)*4
  if(age<0||age>duration)return null
  const visit=pool[(number+floor(noise(dayKey+1)*pool.length))%pool.length]
  // A sheltered feeder remains useful during a storm. Small birds stay
  // under cover, soaring birds wait out the worst gusts.
  if((visit.i===12&&s.rain>.54)||(s.rain>.78&&(visit.kind==='soar'||visit.i===13)))return null
  if(site==='home'&&visit.i===12&&s.watered?.deck!==s.day&&noise(key+4)<.45)return null
  if(site==='lake'&&visit.i===7&&s.birding?.flushUntil>s.elapsed)return null
  return {visit,age,left:duration-age,duration,serial:key,number}
 }
 // A few beats at the start and end of a visit carry a perched bird
 // across the frame. The approach stays in the existing world plane.
 function crossing(f,event,still){
  if(still||f.feed||f.water||f.wire||f.air||f.i===14||f.i===10)return
  const departing=event.left<1.7
  const time=departing?event.left:event.age
  if(time>=1.7)return
  const progress=(1-time/1.7)**1.55,dir=departing?1:-1
  if(departing&&f.i===22)f.face*=-1
  f.landing={x:f.aimX,y:f.aimY}
  const length=(f.i===22?540:680)*f.size
  const dx=dir*f.face*length*progress,dy=-length*.42*(progress**.78)
  f.x+=dx;f.y+=dy;f.aimX+=dx;f.aimY+=dy
  f.air=true;f.pose='flight';f.blink=false;f.tilt=0
  f.behavior=departing?'Taking off':'Coming in to land'
  f.flap=floor(time*18)%6
 }
 return {locations,now,crossing}
})()
