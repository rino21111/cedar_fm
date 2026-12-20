/* A stride runs from a heel strike to the next strike of the same foot.
   Coordinates are on the floor, before the actor's depth scale is applied.
   A world-space anchor survives speed changes and bends in a route. */
window.Footwork=(()=>{
 'use strict'
 const smooth=q=>q*q*(3-2*q)
 const span=(dx,dy,pet)=>pet?Math.hypot(dx/48,dy/30):Math.hypot(dx/96,dy/56)
 const lift=q=>Math.sin(Math.PI*q)*(1+.18*Math.sin(2*Math.PI*q))
 function foot(x,y,phase,air=2*phase-1){
  return {x,y,phase,lift:air>0?lift(air):0}
 }
 // Sample a straight crossing from either end, even between rendered frames.
 function at(stride,dx,dy,pet=false){
  const cycles=span(dx,dy,pet)||1
  const feet=[0,.5].map(delay=>{
   const phase=(stride+delay)%1
   const k=(.25-phase+(phase>.5?smooth(2*phase-1):0))/cycles
   return foot(dx*k,dy*k,phase)
  })
  return {stride,feet}
 }
 function tracker(pet=false){
  let anchor,previous,stride,starting,dir,px,py,feet,elapsed
  function reset(){anchor=feet=null}
  // Stop the body immediately. Finish the airborne step first, then
  // lift the supporting leg under the pelvis without dragging a sole.
  function settle(pos,dt){
   if(!feet)return
   const half=pet?.068:.094
   elapsed+=dt
   if(elapsed>=2*half||pos.dir!==dir||Math.hypot(pos.x-px,pos.y-py)>.01){reset();return}
   anchor=null
   const resting=feet.map(f=>{
    const q=Math.max(0,Math.min(1,elapsed/half-(f.phase<.5?1:0)))
    const k=1-smooth(q)
    const rise=Math.min(.45,Math.hypot(f.x,f.y)/(pet?13:25))
    return {x:f.x*k,y:f.y*k,lift:f.lift*k+rise*Math.sin(Math.PI*q),phase:.75,reach:k}
   })
   return {stride,feet:resting,settle:1-smooth(elapsed/(half*2))}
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
   const air=starting?2*q-1:q
   const blend=smooth(air),reach=.75-q*.5
   const a=foot((anchor.x-px)/z,(anchor.y-py)/z,q*.5)
   const b=foot(((previous.x-px)*(1-blend)+vx*reach*blend)/z,
    ((previous.y-py)*(1-blend)+vy*reach*blend)/z,.5+q*.5,air)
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
 return {at,span,tracker,align}
})()
