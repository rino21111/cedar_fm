/* Metres out from the railing (x), height above the boards (y) and
   displacement to the right (z). Rendering and collision share the
   hillside and each individual tree, including the gaps between them. */
window.ValleyFlight=(()=>{
 'use strict'
 const {sin,cos,exp,abs,min,max,hypot,round,floor}=Math
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const shore=94,water=-33
 const ground=x=>max(water,-12-.27*x,-25-.1*(x-14))
 const trees=[]
 const grove=[]
 let seed=93
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // A long clearing below the house opens into the meadow at the inlet.
 // The nearest pair frames the gap through which the paper is launched.
 for(let x=3;x<shore-1;x+=2.85){
  const row=[]
  for(let i=-21;i<=21;i++){
   const d=x+2*rand(),z=i*3.3+2.6*rand()-1.3
   const width=4+min(13,d*.16)+sin(d*.11)*2
   if(abs(z)<width||d>49&&rand()<.73||d>79&&rand()<.72)continue
   const h=5+rand()*6.5+cos(d*.15)*1.1
   const tree={x:d,z,h,r:h*(.18+.085*rand()),base:ground(d),i:floor(rand()*7)}
   tree.top=tree.base+h
   row.push(tree);trees.push(tree)
  }
  grove.push(row)
 }
 const columns=[{x:30,z:-3},{x:74,z:4}]
 function breeze(s){
  const t=s.elapsed||0,weather=window.ValleyDay.at(s)
  const phase=t*.47+s.day*2.2
  const gust=.22+1.8*weather.wind
  const sun=clamp(weather.daylight*(1-weather.rain*.86)*(1-.7*weather.fog))
  return {along:gust*(.27+1.14*sin(phase)+.42*sin(phase*.63)),
   across:gust*(.83*cos(.61*phase)+.23*sin(phase*1.4)),
   sun,phase,strength:weather.wind}
 }
 function begin(f,bearing){
  f.valley=true;f.bearing=bearing
  const a=bearing*Math.PI/180
  f.w=f.u*sin(a);f.u*=cos(a)
  f.flow={...f.wind,up:0}
  f.lifted=0
  return f
 }
 function current(f){
  const {along,across,phase=0,sun=0,strength=.36}=f.wind
  const q=f.t*.79+phase+f.x*.028
  const breeze=f.flow
  let thermal=0
  for(const c of columns){
   const dx=(f.x-c.x)/10,dz=(f.z-c.z)/6
   thermal+=exp(-dx*dx-dz*dz)
  }
  breeze.up=(.32+sun*1.7)*thermal+strength*.26*sin(q*1.42)
  // Cool air sinks above the inlet. A broad wing cannot ride the
  // rising air from the sunlit clearing all the way across the lake.
  breeze.up-=clamp((f.x-shore+9)/19)*(.62+.49*sun)
  breeze.along=along+strength*.37*sin(q)
  breeze.across=across+strength*.41*sin(.7*q)
  return breeze
 }
 function contact(f,dt){
  f.lifted+=max(0,f.flow.up)*dt
  const a=max(0,floor((f.x-9)/2.85)),b=min(grove.length,a+5)
  if(f.x<shore){
   for(let i=a;i<b;i++)for(const p of grove[i]){
    if(f.y>p.top||abs(p.z-f.z)>p.r+.1)continue
    const radius=clamp((p.top-f.y)/p.h*1.45)*p.r+.1
    if(hypot(p.x-f.x,p.z-f.z)<radius){f.hit='trees';return}
   }
  }
  const y=ground(f.x)
  if(f.y<=y){
   f.hit=f.x>=shore?'water':'meadow'
   f.y=y
  }else if(f.t>55||f.x<-.2||!Number.isFinite(f.x))f.hit='stall'
 }
 return {begin,current,contact,breeze,ground,trees,columns,water,shore}
})()
