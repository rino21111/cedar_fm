/* Forward is right on the deck and up over the valley. The deck also
   uses the vertical stroke to aim. Speeds are in arm lengths per second. */
window.PaperThrow=(()=>{
 'use strict'
 const {min,max,abs,exp,hypot,atan2,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const empty=()=>({valid:false,power:0,speed:0})
 function forwardStroke(samples,span,aimed){
  if(!Number.isFinite(span)||span<=0||!samples?.length)return null
  const pts=[]
  for(const p of samples){
   if(!Number.isFinite(p?.x)||!Number.isFinite(p.t)||aimed&&!Number.isFinite(p.y))continue
   const prior=pts[pts.length-1]
   if(prior&&p.t<prior.t)continue
   if(!aimed&&prior&&p.x===prior.x&&p.t===prior.t)continue
   pts.push(p)
  }
  if(pts.length<2)return null
  const end=pts[pts.length-1]
  let last=pts.length-1
  // A finger stops for a moment as it leaves the glass. Ignore those
  // final repeats. Resting longer, or reversing direction, cancels.
  while(last>0){
   const p=pts[last-1],dx=p.x-end.x
   if((aimed?hypot(dx,p.y-end.y):abs(dx))>=1.5)break
   last--
  }
  if(!last||end.t-pts[last].t>180)return null
  // Compare with the reversal itself, even after a very slow backswing.
  const margin=aimed?max(2,.012*span):max(3,.015*span)
  let start=last
  for(let i=last-1;i>=0;i--){
   if(pts[i].x>pts[start].x+margin)break
   if(pts[i].x<pts[start].x)start=i
  }
  return {pts,start,last,a:pts[start],b:pts[last],end}
 }
 // The valley launch uses only forward momentum. Once clear of the
 // rail the player can steer, independently of the gesture.
 function measure(samples,span){
  const swing=forwardStroke(samples,span,false)
  if(!swing)return empty()
  const {pts,start,last,a,b,end}=swing,slop=max(7,.046*span)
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
 // On the deck and in basket practice the final stroke determines
 // both the angle and the speed of release.
 function deck(samples,span,stunt=false){
  const miss=()=>({valid:false,power:0,angle:0,hook:0,speed:0})
  const swing=forwardStroke(samples,span,true)
  if(!swing)return miss()
  const {pts,start,last,a,b}=swing
  if(b.x-a.x<max(7,span*.05))return miss()
  // Take velocity over the final part of the forward stroke. Interpolate
  // at the time boundary so event frequency doesn't change the throw.
  const duration=min(92,b.t-a.t)
  const cut=b.t-duration
  let i=last-1
  while(i>start&&pts[i].t>cut)i--
  const l=pts[i],r=pts[i+1]
  const u=clamp((cut-l.t)/max(1,r.t-l.t))
  const dx=b.x-l.x-u*(r.x-l.x),dy=l.y-b.y+u*(r.y-l.y)
  if(dx<max(2,abs(dy)*.33))return miss()
  const speed=hypot(dx,dy)*1000/(span*max(16,duration))
  if(speed<.22)return miss()
  const power=clamp((speed-.22)/4.12)
  let aim=atan2(dy,dx),hook=0
  // Only a pronounced curl on a stunt wing requests a roll. A normal
  // throw always follows the hand, even after a long or uneven windup.
  if(stunt&&speed>1.6&&b.x-a.x>span*.28){
   const line=atan2(a.y-b.y,b.x-a.x)
   // Compare the last quarter with the chord, including quick flicks
   // shorter than the velocity window.
   let j=last-1
   while(j>start&&b.x-pts[j].x<(b.x-a.x)*.25)j--
   const turn=atan2(pts[j].y-b.y,b.x-pts[j].x)-line
   hook=Math.sign(turn)*clamp((abs(turn)-.15)/.16)||0
   aim+=(line-aim)*abs(hook)
  }
  return {valid:true,power,angle:clamp(aim*180/PI,-26,40),hook,speed}
 }
 // Roll only on lifting a finger after a fast sideways sweep. A quick
 // bank inside the stick, or snapping it back to centre, is steering.
 function flick(samples,span){
  if(!Number.isFinite(span)||span<=0||!samples?.length)return 0
  const pts=[]
  for(const p of samples){
   if(!Number.isFinite(p?.x)||!Number.isFinite(p.y)||!Number.isFinite(p.t))continue
   if(!pts.length||p.t>=pts[pts.length-1].t)pts.push(p)
  }
  const end=pts[pts.length-1]
  let last=pts.length-1
  // Preserve the full displacement even at high sample rates, but
  // exclude time spent hovering over the last few pixels.
  while(last>0&&hypot(pts[last-1].x-end.x,pts[last-1].y-end.y)<3)last--
  if(last<1)return 0
  const finish=pts[last].t,offset=end.x-pts[0].x,dir=Math.sign(offset)
  if(end.t-finish>65||abs(offset)<span)return 0
  let reach=0,ms=0,low=end.y,high=end.y,start=last
  for(let i=last-1;i>=0;i--){
   const p=pts[i],next=pts[i+1],dx=dir*(end.x-p.x)/span
   if(dx<reach-.08)break
   // A stationary thumb produces no events. Allow one 30 Hz frame
   // for the first moving sample after a hold, with further evidence
   // of a moving finger before lift-off.
   const held=next.t-p.t>145
   if(held&&dir*(end.x-next.x)<span*.35)break
   const dt=held?finish-next.t+33:finish-p.t
   if(dt>145)break
   low=min(low,p.y);high=max(high,p.y)
   if(dx>reach){reach=dx;ms=dt;start=i}
   if(held)break
  }
  const speed=reach*1000/max(24,ms)
  if(reach<1.05||speed<9||high-low>span*reach*.5)return 0
  // A long drag easing to a stop is still a bank.
  let tail=last
  while(tail>start&&finish-pts[tail].t<50)tail--
  if(dir*(end.x-pts[tail].x)<span*.24)return 0
  return dir*clamp(.8*min(reach,speed*.11)-.36)
 }
 function grip(plane){
  const breadth=window.Airframe?.profile(plane).broad||0
  return {x:0,y:0,roll:0,vx:0,vy:0,vr:0,rate:49/Math.sqrt(plane.weight||1)/(1+breadth*.15)}
 }
 // A heavy sheet lags the hand more. Solve the damped spring exactly
 // at display rate. Leave some extension for the final push.
 function carry(hand,dt,travel=0,y=0,roll=0){
  if(dt<=0)return
  const decay=exp(-dt*hand.rate)
  function follow(k,v,goal){
   const dx=hand[k]-goal,a=hand[v]+dx*hand.rate
   hand[k]=goal+(dx+dt*a)*decay
   hand[v]=(hand[v]-dt*hand.rate*a)*decay
  }
  const limit=travel<0?1:.48
  follow('x','vx',limit*Math.tanh(travel*3.3/limit))
  follow('y','vy',y)
  follow('roll','vr',roll)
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
 return {measure,deck,flick,grip,carry,stroke}
})()
