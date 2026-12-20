/* Project onto the throwing arm. Forward is right on the deck and
   up over the valley. All velocities are in arm lengths per second. */
window.PaperThrow=(()=>{
 'use strict'
 const {min,max,abs,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const empty=()=>({valid:false,power:0,speed:0})
 function measure(samples,span){
  if(!Number.isFinite(span)||span<=0||!samples?.length)return empty()
  const pts=[]
  for(const p of samples){
   if(!Number.isFinite(p?.x)||!Number.isFinite(p.t))continue
   const prior=pts[pts.length-1]
   if(prior&&p.t<prior.t)continue
   if(prior&&p.x===prior.x&&p.t===prior.t)continue
   pts.push(p)
  }
  if(pts.length<2)return empty()
  const end=pts[pts.length-1]
  let last=pts.length-1
  // A finger stops for a moment as it leaves the glass. Ignore those
  // final repeats. Resting longer, or reversing direction, cancels.
  while(last>0&&abs(pts[last-1].x-end.x)<1.5)last--
  if(!last||end.t-pts[last].t>180)return empty()
  let start=last
  for(let i=last-1;i>=0;i--){
   if(pts[i].x>pts[start].x+max(3,.015*span))break
   if(pts[i].x<pts[start].x)start=i
  }
  const a=pts[start],b=pts[last],slop=max(7,.046*span)
  if(b.x-a.x<slop)return empty()
  // Keep the momentum of the driving stroke through a short finger
  // follow-through. A long, slow push cannot charge up a fast launch.
  const pause=max(0,end.t-b.t-84)
  let speed=0,left=start
  for(let i=start+1;i<=last;i++){
   const p=pts[i],age=b.t-p.t
   if(age>280||p.x-a.x<slop)continue
   const dt=min(72,p.t-a.t),cut=p.t-dt
   while(left+1<i&&pts[left+1].t<cut)left++
   const l=pts[left],r=pts[left+1]
   const dx=p.x-l.x-(r.x-l.x)*clamp((cut-l.t)/max(1,r.t-l.t))
   const decay=exp(-(max(0,age-33)+pause)/76)
   speed=max(speed,dx*1000/(span*max(24,dt))*decay)
  }
  if(speed<.22)return empty()
  return {valid:true,power:clamp((speed-.22)/4.96),speed}
 }
 function grip(plane){
  const breadth=window.Airframe?.profile(plane).broad||0
  return {x:0,vx:0,rate:49/Math.sqrt(plane.weight||1)/(1+breadth*.15)}
 }
 // A heavy sheet lags the hand more. Solve the damped spring exactly
 // at display rate. Leave some extension for the final push.
 function carry(hand,dt,travel=0){
  if(dt<=0)return
  const limit=travel<0?1:.48
  const goal=limit*Math.tanh(travel*3.3/limit)
  const decay=exp(-dt*hand.rate),dx=hand.x-goal
  const a=hand.vx+dx*hand.rate
  hand.x=goal+(dx+dt*a)*decay
  hand.vx=(hand.vx-dt*hand.rate*a)*decay
 }
 // -1 fully drawn back, 0 ready, 1 fingers open. Finish with a moving
 // wrist so the plane carries straight on from the last frame in hand.
 function stroke(hand,power,keyboard,calm){
  const wind=keyboard&&!calm?.155:0
  const start=wind?-(.4+.5*power):hand.x
  const drive=(.064+.052*(1-power))*(1-.43*start)
  const moving=clamp(hand.vx*drive/(1-start),0,.92)
  return {wind,duration:wind+drive,at(t){
   if(t<wind)return hand.x+(start-hand.x)*Math.sin(Math.PI/2*t/wind)**2
   const u=clamp((t-wind)/drive)
   return start+(1-start)*u*(moving+(1-moving)*u)
  }}
 }
 return {measure,grip,carry,stroke}
})()
