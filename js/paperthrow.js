/* Both views use the same throw. The forward axis points right on
   the porch and up over the railing. Time is in milliseconds. */
window.PaperThrow=(()=>{
 'use strict'
 const {min,max,abs,hypot,atan2,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const empty=()=>({valid:false,power:0,angle:0,hook:0,speed:0})
 function measure(samples,span,stunt=false){
  if(!Number.isFinite(span)||span<=0||!samples?.length)return empty()
  const pts=[]
  for(const s of samples){
   if(!s||![s.x,s.y,s.t].every(Number.isFinite))continue
   if(pts.length&&s.t<pts[pts.length-1].t)continue
   pts.push(s)
  }
  if(pts.length<2)return empty()
  // Pointer-up often repeats the last move. Give the player time to
  // lift a finger, but a deliberate stop puts the plane back in hand.
  const end=pts[pts.length-1]
  let last=pts.length-1
  while(last>0&&hypot(pts[last-1].x-end.x,pts[last-1].y-end.y)<1.5)last--
  if(!last||end.t-pts[last].t>180)return empty()
  let start=last
  // Compare to the reversal itself. A slow pull can have hundreds
  // of tiny steps, each individually smaller than the jitter margin.
  for(let i=last-1;i>=0;i--){
   if(pts[i].x>pts[start].x+max(2,.012*span))break
   if(pts[i].x<pts[start].x)start=i
  }
  const a=pts[start],b=pts[last]
  if(b.x-a.x<max(7,span*.05))return empty()
  // Take velocity over the final part of the forward stroke. Interpolate
  // at the time boundary so event frequency doesn't change the throw.
  const duration=min(92,b.t-a.t)
  const cut=b.t-duration
  let i=last-1
  while(i>start&&pts[i].t>cut)i--
  const l=pts[i],r=pts[i+1]
  const u=clamp((cut-l.t)/max(1,r.t-l.t))
  const dx=b.x-l.x-u*(r.x-l.x),dy=l.y-b.y+u*(r.y-l.y)
  if(dx<max(2,abs(dy)*.33))return empty()
  const speed=hypot(dx,dy)*1000/(span*max(16,duration))
  if(speed<.22)return empty()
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
 // The paper trails the grip slightly. Integrate the damped
 // spring analytically so a slow frame can't throw it off the page.
 function grip(plane){
  const breadth=window.Airframe?.profile(plane).broad||0
  return {x:0,y:0,vx:0,vy:0,roll:0,vr:0,
   rate:74/Math.sqrt(plane.weight||1)/(1+breadth*.13)}
 }
 function carry(hand,dt,x=0,y=0,roll=0){
  if(dt<=0)return
  function follow(k,v,goal,rate){
   const decay=Math.exp(-dt*rate),dx=hand[k]-goal
   const a=hand[v]+dx*rate
   hand[k]=goal+(dx+dt*a)*decay
   hand[v]=(hand[v]-dt*rate*a)*decay
  }
  follow('x','vx',x,hand.rate)
  follow('y','vy',y,hand.rate)
  follow('roll','vr',roll,hand.rate*.63)
 }
 return {measure,grip,carry}
})()
