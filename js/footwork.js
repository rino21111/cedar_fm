/* A stride runs from a heel strike to the next strike of the same foot.
   Coordinates are on the floor, before the actor's depth scale is applied.
   A world-space anchor survives speed changes and bends in a route. */
window.Footwork=(()=>{
 'use strict'
 const smooth=q=>q*q*(3-2*q)
 // The smaller stride in Stroll sets both the distance between prints
 // and the travel speed. Keep the same two beats a second.
 function span(dx,dy,pet=false,stroll=false){
  if(pet)return Math.hypot(dx/48,dy/30)
  return stroll?Math.hypot(dx/76,dy/40):Math.hypot(dx/96,dy/56)
 }
 const ramp=(x,a,b)=>smooth(Math.max(0,Math.min(1,(x-a)/(b-a))))
 // One stride per second at a comfortable walk. Convert actual floor
 // distance (including foreshortening) to time for keys and tap routes.
 function cadence(slow,jog=0){return (slow?.72:1)*(1+.55*jog)}
 function speed(dx,dy,rate,z=1,stroll=false){
  if(!dx&&!dy)dx=1
  return rate*z*(Math.hypot(dx,dy)/span(dx,dy,false,stroll))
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
 function at(stride,dx,dy,pet=false,stroll=false){
  const cycles=span(dx,dy,pet,stroll)||1
  const feet=[0,.5].map(delay=>{
   const phase=(stride+delay)%1
   const air=pet?Math.max(0,2*phase-1):swing(2*phase-1)
   const k=(.25-phase+smooth(air))/cycles
   return foot(dx*k,dy*k,phase,air,pet)
  })
  return {stride,feet}
 }
 // Navigation keeps its four interaction directions. The drawing faces
 // actual travel, with a little overlap between neighbouring octants so
 // a small correction on a tap route doesn't make the profile flicker.
 function view(heading,dir){
  if(heading?.facing)return heading.facing
  if(!heading||!(heading.x||heading.y)){
   return {x:dir==='left'?-1:dir==='right'?1:0,y:dir==='up'?-1:dir==='down'?1:0}
  }
  const {x,y}=heading,k=Math.SQRT2-1
  return {x:Math.abs(x)<Math.abs(y)*k?0:Math.sign(x),y:Math.abs(y)<Math.abs(x)*k?0:Math.sign(y)}
 }
 function bearing(dx,dy,previous,cycles){
  const length=Math.hypot(dx,dy),x=dx/length,y=dy/length
  const facing=view({x,y}),old=previous?.facing
  if(old){
   // Within 26 degrees of the old centre, keep the earlier drawing.
   const dot=(old.x*x+old.y*y)/Math.hypot(old.x,old.y)
   if(dot>.899)return {x,y,facing:old}
   // Pass through the intermediate drawing on a right-angle turn.
   // Retain the true velocity for travel, interaction and footprint timing.
   const same=previous.x*x+previous.y*y>.97
   const via=(previous.via||0)-cycles
   if(same&&via>0)return {x,y,facing:old,via}
   if(old.x*facing.x+old.y*facing.y===0&&previous.x*x+previous.y*y>=-.15){
    return {x,y,facing:view({x:old.x+facing.x,y:old.y+facing.y}),via:.085-cycles}
   }
  }
  return {x,y,facing}
 }
 function tracker(pet=false){
  let anchor,previous,stride,starting,dir,px,py,feet,elapsed,weight,heading,aimX,aimY,turn
  function reset(){anchor=feet=null;heading=turn=undefined}
  function follow(distance){
   if(!turn)return
   const remaining=turn.remaining-distance/.105
   turn=remaining>0?{from:turn.from,remaining}:undefined
  }
  function changeView(next){
   if((heading.facing.x<0)!==(next.facing.x<0)){
    // On crossing the camera axis the other leg becomes the near leg.
    // Swap the drawing order without losing the planted world contact.
    stride=(stride+.5)%1
    if(feet)feet=[feet[1],feet[0]]
   }
   turn={from:heading.facing,remaining:1}
  }
  // Stop the body immediately. Finish the airborne step first, then
  // lift the supporting leg under the pelvis without dragging a sole.
  function settle(pos,dt){
   if(!feet)return
   const half=pet?.068:.135
   elapsed+=dt
   if(elapsed>=2*half||pos.dir!==dir||Math.hypot(pos.x-px,pos.y-py)>.01){reset();return}
   anchor=null
   if(heading?.via!==undefined){
    const next=bearing(heading.x,heading.y,heading,dt*(pet?2:1))
    if(next.facing!==heading.facing)changeView(next)
    heading=next
   }
   const resting=feet.map(f=>{
    const q=Math.max(0,Math.min(1,elapsed/half-(f.phase<.5?1:0)))
    const k=1-smooth(q)
    const rise=Math.min(.45,Math.hypot(f.x,f.y)/(pet?13:25))
    return {...f,x:f.x*k,y:f.y*k,lift:f.lift*k+rise*Math.sin(Math.PI*q),pitch:(f.pitch||0)*k,
     release:1-(1-(f.release??1))*k,reach:k,flex:k*weight}
   })
   follow(dt*(pet?2:1))
   return {stride,heading,turn,feet:resting,settle:weight*(1-smooth(elapsed/(half*2)))}
  }
  function advance(pos,dx,dy,z=1,directional=false,stroll=false){
   const cycles=span(dx,dy,pet,stroll)/z
   if(!cycles){reset();return}
   const vx=dx/cycles,vy=dy/cycles
   const x0=pos.x-dx,y0=pos.y-dy
   const nextHeading=directional?bearing(dx,dy,anchor&&heading,cycles):undefined
   const pivot=heading&&nextHeading?heading.x*nextHeading.x+heading.y*nextHeading.y<-.15:dir!==pos.dir
   if(!anchor||pivot||Math.hypot(x0-px,y0-py)>1){
    // Start over a fresh support on a sharp turn or reversal.
    anchor=previous={x:x0,y:y0,facing:nextHeading?.facing}
    stride=.25;starting=true;turn=undefined
    aimX=vx;aimY=vy
   }else if(heading&&nextHeading&&heading.facing!==nextHeading.facing)changeView(nextHeading)
   follow(cycles)
   heading=nextHeading;dir=pos.dir
   px=pos.x;py=pos.y
   // Redirect a swinging leg over a short arc. A sudden diagonal input
   // used to move its target an entire boot length in a single frame.
   // Limit the change by distance, including partial frames at contact.
   // The actor and any weight-bearing foot keep their exact positions.
   const bend=directional?span(vx-aimX,vy-aimY,pet,stroll)/z:0
   const steer=distance=>bend?Math.min(1,distance*6/bend):1
   let landing
   const end=stride+cycles
   for(let next=(Math.floor(stride*2)+1)*.5;next<=end;next+=.5){
    // Include the fraction of travel before contact, even on a slow frame.
    const progress=steer(next-stride)
    const x=px+vx*(next-end)+.25*(aimX+(vx-aimX)*progress)
    const y=py+vy*(next-end)+.25*(aimY+(vy-aimY)*progress)
    previous=anchor
    landing=anchor={x,y,side:Math.round(next*2)%2,facing:heading?.facing}
    starting=false
   }
   const progress=steer(cycles)
   aimX+=(vx-aimX)*progress
   aimY+=(vy-aimY)*progress
   stride=end%1
   const step=Math.floor(stride*2),q=stride*2-step
   const air=starting?2*q-1:pet?q:swing(q)
   const blend=smooth(air),reach=.75-q*.5
   const a=foot((anchor.x-px)/z,(anchor.y-py)/z,q*.5,0,pet)
   const b=foot(((previous.x-px)*(1-blend)+aimX*reach*blend)/z,
    ((previous.y-py)*(1-blend)+aimY*reach*blend)/z,.5+q*.5,air,pet,starting)
   if(heading){
    // A planted foot keeps its old lane until lift, even as the body
    // turns. Only the airborne foot crosses to the new lane.
    a.plant=anchor.facing;a.release=0
    b.plant=previous.facing;b.release=blend
   }
   // From rest the knees unlock gradually, starting over the support.
   weight=starting&&(!pet||directional)?ramp(air,0,.5):1
   if(weight<1){a.flex=weight;b.flex=weight}
   // Leave each support on its wider resting mark until the first
   // time that foot (or the pup’s diagonal pair of paws) lifts.
   if(pet||heading){
    if(anchor.side==null)a.first=1
    if(previous.side==null)b.first=1-blend
   }
   elapsed=0
   feet=step?[b,a]:[a,b]
   return {stride,feet,landing,heading,turn}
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
 return {at,span,tracker,align,cadence,speed,view}
})()
