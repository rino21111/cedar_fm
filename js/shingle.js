/* A stretch of shore stays put for a day. Keep a seed and the empty
   places, so turning a phone or returning from the grill can't reroll it. */
window.Shingle=(()=>{
 'use strict'
 const {min,max,abs,sin,floor,hypot}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const hash=i=>abs(sin(97.4*i+1.73)*39519.306)%1
 function day(s){
  if(!s.shingle||s.shingle.day!==s.day)s.shingle={day:s.day,seed:floor(Math.random()*2147483647),taken:[],at:.5,last:[]}
  return s.shingle
 }
 function stretch(seed,n){
  const salt=(seed+Math.imul(n,982451653))|0
  const pebbles=Skipping.finds(salt)
  const q=i=>hash(salt%9533+i)
  const out=[]
  for(const [i,stone] of pebbles.entries()){
   // Try scattered positions first, keeping a fingertip of space around
   // each stone. Coordinates are local to the beach, not to the viewport.
   let u,v,best=-1
   for(let j=0;j<48;j++){
    const k=151*i+2*j
    const x=.068+.864*q(k),y=.054+.892*q(k+1)
    const gap=min(1,...out.map(p=>hypot(x-p.u,(y-p.v)*.44)))
    if(gap>best){best=gap;u=x;v=y}
    if(gap>.184)break
   }
   out.push({stone,u,v,turn:(q(i+1500)-.5)*.44,id:n*9+i})
  }
  return out
 }
 function taken(beach,id){
  if(beach.taken.includes(id))return
  beach.taken.push(id)
  if(beach.taken.length>240)beach.taken.shift()
 }
 function log(s,count){
  const beach=day(s)
  const best=count>(s.skipBest||0)
  s.skipBest=max(s.skipBest||0,count)
  beach.last.push(count)
  if(beach.last.length>3)beach.last.shift()
  const run=beach.last.length===3?beach.last.reduce((a,b)=>a+b,0):0
  const record=run>(s.skipSet||0)
  s.skipSet=max(run,s.skipSet||0)
  return {best,record,run}
 }
 function describe(r){
  const ratio=r.thickness/r.mm
  const shape=ratio<.155?'flat':ratio<.28?'oval':'round'
  const feel=r.rough>.66?'gritty':r.rough<.32?'smooth':r.grams>57?'heavy':r.grams<21?'light':'worn'
  return r.name+'  ·  '+shape+', '+feel
 }
 // Estimate speed from the last part of a real stroke. A wandering wrist
 // costs spin even if the release point lines up with the starting point.
 function release(points,width){
  const a=points[0],b=points.at(-1)
  const elapsed=max(.06,b.t-a.t)
  const dx=(b.x-a.x)/width
  if(dx<.075)return null
  let path=0,travel=0,penalty=0
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i]
   const d=hypot(q.x-p.x,q.y-p.y)
   path+=d
   const error=abs((p.y-a.y)-(b.y-a.y)*(p.x-a.x)/(b.x-a.x))
   penalty+=d*error
   // Only count the part within the release window. Coalesced events
   // can span most of a swipe on a phone that is busy drawing the lake.
   const cutoff=b.t-.14
   if(q.t>cutoff)travel+=(q.x-p.x)*(p.t>=cutoff?1:(q.t-cutoff)/(q.t-p.t))
  }
  const speed=.54*dx/elapsed+.46*travel/width/min(elapsed,.14)
  const power=clamp(.49*clamp(dx/.46)+.51*clamp((speed-.16)/1.56))
  const angle=clamp(Math.atan2(a.y-b.y,b.x-a.x),-.58,.58)
  const pitch=clamp(.055+.36*abs(angle)+2.6*penalty/(width*path)+1.7*(1-hypot(b.x-a.x,b.y-a.y)/path))
  return {angle,power,pitch}
 }
 return {day,stretch,taken,log,describe,release,hash}
})()
