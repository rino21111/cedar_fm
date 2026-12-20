/* A stride runs from a heel strike to the next strike of the same foot.
   Coordinates are on the floor, before the actor's depth scale is applied.
   A world-space anchor survives speed changes and bends in a route. */
window.Footwork=(()=>{
 'use strict'
 const smooth=q=>q*q*(3-2*q)
 const span=(dx,dy,pet)=>pet?Math.hypot(dx/48,dy/30):Math.hypot(dx/96,dy/56)
 const ramp=(x,a,b)=>smooth(Math.max(0,Math.min(1,(x-a)/(b-a))))
 // One stride per second at a comfortable walk. Convert actual floor
 // distance (including foreshortening) to time for keys and tap routes.
 function cadence(slow,jog=0){return (slow?.72:1)*(1+.55*jog)}
 function speed(dx,dy,rate,z=1){
  return rate*z*(dx||dy?Math.hypot(dx,dy)/span(dx,dy):96)
 }
 // The back foot continues to support weight for the first 7% of the
 // next step cycle. It rolls onto its toe before leaving the ground.
 const doubleSupport=.14
 const swing=q=>Math.max(0,(q-doubleSupport)/(1-doubleSupport))
 const lift=q=>Math.sin(Math.PI*q)*(1+.18*Math.sin(2*Math.PI*q))
 function foot(x,y,phase,air,pet,first=false){
  if(pet)return {x,y,phase,lift:air>0?lift(air):0}
  const heel=-.32*(1-ramp(phase,0,.105)+ramp(phase,.795,.947))
  const toe=.95*(ramp(phase,.345,.628)-ramp(phase,.628,.81))
  const pitch=heel+(first?0:toe)
  // Clear the ground soon after push-off, then skim it on the way in.
  const height=air>0?Math.sin(Math.PI*air)*(1+.27*Math.sin(2*Math.PI*air)):0
  return {x,y,phase,pitch,lift:height*(first?.68:1)}
 }
 // Sample a straight crossing from either end, even between rendered frames.
 function at(stride,dx,dy,pet=false){
  const cycles=span(dx,dy,pet)||1
  const feet=[0,.5].map(delay=>{
   const phase=(stride+delay)%1
   const air=pet?Math.max(0,2*phase-1):swing(2*phase-1)
   const k=(.25-phase+smooth(air))/cycles
   return foot(dx*k,dy*k,phase,air,pet)
  })
  return {stride,feet}
 }
 function tracker(pet=false){
  let anchor,previous,stride,starting,dir,px,py,feet,elapsed,weight
  function reset(){anchor=feet=null}
  // Stop the body immediately. Finish the airborne step first, then
  // lift the supporting leg under the pelvis without dragging a sole.
  function settle(pos,dt){
   if(!feet)return
   const half=pet?.068:.135
   elapsed+=dt
   if(elapsed>=2*half||pos.dir!==dir||Math.hypot(pos.x-px,pos.y-py)>.01){reset();return}
   anchor=null
   const resting=feet.map(f=>{
    const q=Math.max(0,Math.min(1,elapsed/half-(f.phase<.5?1:0)))
    const k=1-smooth(q)
    const rise=Math.min(.45,Math.hypot(f.x,f.y)/(pet?13:25))
    return {x:f.x*k,y:f.y*k,lift:f.lift*k+rise*Math.sin(Math.PI*q),pitch:(f.pitch||0)*k,phase:f.phase,first:f.first,reach:k,flex:k*weight}
   })
   return {stride,feet:resting,settle:weight*(1-smooth(elapsed/(half*2)))}
  }
  function advance(pos,dx,dy,z=1){
   const cycles=span(dx,dy,pet)/z
   if(!cycles){reset();return}
   const vx=dx/cycles,vy=dy/cycles
   const x0=pos.x-dx,y0=pos.y-dy
   if(!anchor||dir!==pos.dir||Math.hypot(x0-px,y0-py)>1){
    // First push is from a rest pose with the feet together. A turn
    // plants a fresh support instead of dragging the old pose sideways.
    anchor=previous={x:x0,y:y0}
    stride=.25;starting=true;dir=pos.dir
   }
   px=pos.x;py=pos.y
   let landing
   const end=stride+cycles
   for(let next=(Math.floor(stride*2)+1)*.5;next<=end;next+=.5){
    // Include the fraction of travel before contact, even on a slow frame.
    const lead=next-end+.25
    previous=anchor
    landing=anchor={x:px+vx*lead,y:py+vy*lead,side:Math.round(next*2)%2}
    starting=false
   }
   stride=end%1
   const step=Math.floor(stride*2),q=stride*2-step
   const air=starting?2*q-1:pet?q:swing(q)
   const blend=smooth(air),reach=.75-q*.5
   const a=foot((anchor.x-px)/z,(anchor.y-py)/z,q*.5,0,pet)
   const b=foot(((previous.x-px)*(1-blend)+vx*reach*blend)/z,
    ((previous.y-py)*(1-blend)+vy*reach*blend)/z,.5+q*.5,air,pet,starting)
   // From rest the knees unlock gradually, starting over the support.
   weight=starting&&!pet?ramp(air,0,.5):1
   if(weight<1){a.flex=weight;b.flex=weight}
   // Blend out the pup’s resting paw offsets on the first swing of
   // each diagonal pair. The other pair stays on its original mark.
   if(pet){
    if(anchor.side==null)a.first=1
    if(previous.side==null)b.first=1-blend
   }
   elapsed=0
   feet=step?[b,a]:[a,b]
   return {stride,feet,landing}
  }
  return {reset,advance,settle}
 }
 // Bind the contacts to the same pixel as the actor. The scratch
 // layers for the figures are always drawn at native resolution.
 function align(feet,x,y,z,grid){
  return feet.map(f=>({...f,
   x:(Math.round((x+z*f.x)*grid)-Math.round(x*grid))/(grid*z),
   y:(Math.round((y+z*f.y)*grid)-Math.round(y*grid))/(grid*z)
  }))
 }
 return {at,span,tracker,align,cadence,speed}
})()
