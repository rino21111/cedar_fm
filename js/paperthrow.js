/* A throw is measured in arm lengths, with the positive y-axis up.
   Sample the path by distance for hand motion and by time for speed.
   The same arc drawn with a mouse or a thumb gets the same release. */
window.PaperThrow=(()=>{
 'use strict'
 const {min,max,abs,hypot,atan2,sqrt,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const ramp=(x,a,b)=>clamp((x-a)/(b-a))
 const empty=()=>({valid:false,power:0,angle:0,quality:1,hook:0,speed:0,hitch:0,rough:0})
 function measure(samples,span){
  if(!Number.isFinite(span)||span<=0||!samples?.length)return empty()
  const points=[]
  for(const s of samples){
   if(!s||![s.x,s.y,s.t].every(Number.isFinite))continue
   const prev=points[points.length-1]
   if(prev&&s.t<prev.t)continue
   points.push(s)
  }
  if(points.length<2)return empty()
  // A backswing is optional. Begin at its reversal, not pointer-down.
  let start=0
  for(let i=1;i<points.length;i++)if(points[i].x<points[start].x)start=i
  const a=points[start],b=points[points.length-1]
  const dx=(b.x-a.x)/span,dy=(a.y-b.y)/span
  const run=hypot(dx,dy)
  if(dx<max(.056,6/span)||dx<.33*abs(dy))return empty()

  // Project onto the chord of the throw. Sample sideways deviations at
  // equal stations along it. A retraced section costs smoothness only
  // once, even if the device delivers dozens of duplicate positions.
  const path=[]
  let far=0,reverse=0
  for(let i=start;i<points.length;i++){
   const x=(points[i].x-a.x)/span,y=(a.y-points[i].y)/span
   const d=(x*dx+y*dy)/run
   path.push({d,v:(y*dx-x*dy)/run,t:points[i].t})
   far=max(far,d);reverse=max(reverse,far-d)
  }
  const lerp=(u,v,f)=>u+(v-u)*clamp(f)
  const y=[0]
  let j=1
  for(let i=1;i<12;i++){
   const d=run*i/12
   while(j<path.length-1&&path[j].d<d)j++
   const l=path[j-1],r=path[j]
   y.push(lerp(l.v,r.v,(d-l.d)/max(1e-8,r.d-l.d)))
  }
  y.push(0)
  const section=i=>(y[i-1]+2*y[i]+y[i+1])*.25
  const slope=(i,k)=>Math.atan((section(k)-section(i))*12/((k-i)*run))
  const turns=[slope(1,4),slope(3,6),slope(5,8),slope(7,10),slope(9,11)]
  const curl=turns[4]-slope(1,7)
  let variation=0
  for(let i=1;i<turns.length;i++)variation+=abs(turns[i]-turns[i-1])
  // One smooth arc is a deliberate wrist turn. Successive changes of
  // direction instead leave the wings rocking when the fingers open.
  const wobble=variation-abs(turns[4]-turns[0])
  const rough=clamp(ramp(wobble,.26+max(0,.52-run)*.4,1.6)+ramp(reverse/run,.045,.27))

  // Estimate speed over two windows to absorb a late pointer-up or
  // single imprecise sample. A genuine pause still takes the push away.
  // A pointer-up often repeats the last coordinate one frame later.
  // Absorb up to 26 ms of that tail even on high-rate styluses.
  let last=points.length-1
  while(last>start+1&&hypot(points[last-1].x-b.x,points[last-1].y-b.y)<=1)last--
  const release=max(points[last].t,b.t-26)
  const duration=release-a.t
  function pace(ms){
   if(duration<=0)return run/.26
   const time=release-min(duration,ms)
   let i=path.length-1
   while(i>1&&path[i-1].t>time)i--
   const l=path[i-1],r=path[i]
   const before=lerp(l.d,r.d,(time-l.t)/max(.01,r.t-l.t))
   return max(0,run-before)*1000/min(duration,ms)
  }
  const speed=min(9,.65*pace(90)+.35*pace(158))
  const reference=max(.1,pace(240),pace(500)*.8)
  const hitch=1-ramp(pace(72)/reference,.04,.53)
  const reach=min(1.12,hypot(dx,.6*dy))
  // A short, fast finger-flick has less leverage than a full arm swing.
  const push=clamp(speed/4.7)*min(1,sqrt(reach/.52))
  const power=clamp((.53*reach+.55*push)*(1-.45*hitch)*(1-.15*rough))
  const quality=clamp(1-.8*rough-.48*hitch)
  const hook=Math.sign(curl)*ramp(abs(curl),.13,.63)*ramp(run,.16,.42)*
   ramp(speed,.6,2.7)*(1-.77*rough)*(1-hitch)||0
  const angle=clamp(atan2(dy,dx)*.75*180/PI,-26,40)
  return {valid:true,power,angle,quality,hook,speed,hitch,rough}
 }
 // The paper trails the grip slightly. Integrate the damped
 // spring analytically so a slow frame can't throw it off the page.
 function grip(plane){
  const breadth=window.Airframe?.profile(plane).broad||0
  return {x:0,y:0,vx:0,vy:0,roll:0,vr:0,
   rate:47/Math.sqrt(plane.weight||1)/(1+breadth*.13)}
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
