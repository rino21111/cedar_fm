/* The dough is held against the peel in the middle. The outer edge and
   the tension in the skin are sampled on the same circular strip. */
window.PizzaDough=(()=>{
 'use strict'
 const {sin,cos,exp,hypot,atan2,floor,round,sqrt,max,min,abs,PI}=Math
 const N=64,M=N-1,STEP=2*PI/N
 const clamp=(v,a=0,b=1)=>max(a,min(v,b))
 const average=ring=>ring.reduce((sum,n)=>sum+n,0)/N
 const point=q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y)
 const unit=Array.from({length:N},(_,i)=>[cos(i*STEP),sin(i*STEP)])
 const seams=new WeakMap()
 // Periodic cubic B-spline. Its four weights are nonnegative and sum
 // to one. The contour never kinks or overshoots between control points.
 function sample(r,a){
  const t=a/STEP,j=floor(t),u=t-j,v=1-u
  return (r[(j-1)&M]*v*v*v+r[j&M]*(4-6*u*u+3*u*u*u)
   +r[(j+1)&M]*(4-6*v*v+3*v*v*v)+r[(j+2)&M]*u*u*u)/6
 }
 function radius(p,a){
  const r=p?.dough?.rim
  return r?clamp(sample(r,a),36,107):100
 }
 function init(p){
  if(p.dough)return p.dough
  const r=p.radius>.47?clamp(p.radius*100,47,107):47
  p.radius=r/100
  return p.dough={rim:Array(N).fill(r),strain:Array(N).fill(0),rev:0,holes:[],thin:[],pulls:0,repairs:0}
 }
 function begin(p,q){
  if(!point(q))return null
  const d=init(p)
  const len=hypot(q.x,q.y),a=atan2(q.y,q.x),r=sample(d.rim,a)
  if(len>r+11)return null
  const contact={x:q.x,y:q.y,amount:0,torn:false,pinch:false,angle:a}
  // A fingertip can be wider than a tear. Leave the outer crust free to
  // grab even beside a small hole, and prefer the nearer of two openings.
  let index=-1,best=Infinity
  for(const [i,h] of d.holes.entries()){
   const gap=hypot(h.x-q.x,h.y-q.y)
   if(gap<=h.r+8&&gap<best){best=gap;index=i}
  }
  if(index>=0)return {...contact,pinch:true,index}
  // Each event solves the deformation from this relaxed shape, never by
  // accumulating per-event impulses. A finger and a mouse pull identically.
  return {...contact,from:{x:q.x,y:q.y},len,a,mean:average(d.rim),
   inner:clamp(1-len/(r*.86)),rim:d.rim.slice(),strain:d.strain.slice(),
   holes:d.holes.map(h=>({...h})),peak:0}
 }
 // Stiffness increases smoothly near the limit of extension. The finger
 // can carry on past the dough, but the excess load goes into the skin.
 function extend(r,delta){
  if(delta<=0)return max(36,r+delta)
  if(r+delta<=98)return r+delta
  const extra=delta-max(0,98-r)
  return 107-(107-max(r,98))*exp(-extra/9)
 }
 const position=(a,len,r)=>({x:len*cos(a),y:len*sin(a),r})
 const decimal=n=>round(n*100)/100
 function weakSpots(d){
  const tips=[]
  for(let i=0;i<N;i++){
   const load=d.strain[i]
   if(load<.39||load<d.strain[(i-1)&M]||load<=d.strain[(i+1)&M])continue
   const a=i*STEP,r=sample(d.rim,a)
   const strength=clamp((load-.32)/.68)
   const flag=position(a,min(.72*r,r-19),8+5*strength)
   if(!d.holes.some(h=>hypot(h.x-flag.x,h.y-flag.y)<h.r+14))
    tips.push({x:decimal(flag.x),y:decimal(flag.y),r:decimal(flag.r),strength:decimal(strength)})
  }
  d.thin=tips
 }
 // Old tears travel with the surrounding dough instead of floating above
 // it. A second pull over the same weak spot opens that tear a little more.
 function openings(d,s){
  d.holes=s.holes.map(h=>{
   const angle=atan2(h.y,h.x),r=sample(d.rim,angle)
   const x=hypot(h.x,h.y)*(r/sample(s.rim,angle))**.76
   return position(angle,min(x,r-h.r-12),h.r)
  })
  if(s.torn){
   const r=sample(d.rim,s.breakAt),size=clamp(5.3+5*(s.peak-1),5.3,10)
   const h=position(s.breakAt,min(.72*r,r-size-13),size)
   const near=d.holes.find(b=>hypot(b.x-h.x,b.y-h.y)<b.r+size+7)
   if(near)near.r=min(10,max(near.r+1.25,size))
   else d.holes.push(h)
  }
 }
 function move(p,s,q){
  if(!s||s.done||s.pinch||!point(q))return
  if(s.x===q.x&&s.y===q.y)return
  const d=p.dough,dx=q.x-s.from.x,dy=q.y-s.from.y
  const dist=hypot(dx,dy)
  // A tap may contain a small amount of pointer jitter. If a pull is
  // cancelled by moving back to its starting point, restore the exact skin.
  if(dist<=.5&&!s.torn){
   if(s.x!==s.from.x||s.y!==s.from.y){
    d.rim=s.rim.slice();d.strain=s.strain.slice()
    d.holes=s.holes.map(h=>({...h}));weakSpots(d)
    p.radius=s.mean/100;d.rev++
    s.angle=s.a;s.amount=0;s.x=s.from.x;s.y=s.from.y
   }
   return
  }
  let a=s.a,travel,side
  if(s.len<12){
   // Push from the centre with the pads of the fingers. More dough moves
   // together, so it takes a longer sweep to exert the same local strain.
   a=atan2(dy,dx)
   travel=dist;side=0
  }else{
   const tangent=dy*cos(a)-dx*sin(a)
   const normal=dx*cos(a)+dy*sin(a)
   travel=normal< -s.len?-s.len:hypot(q.x,q.y)-s.len
   side=clamp(tangent,-45,45)
   a+=clamp(atan2(side,max(24,s.len+normal*.4))*.48,-.48,.48)
  }
  const pull=clamp(travel*(1-.5*s.inner),-34,144)
  s.amount=pull;s.angle=a;s.x=q.x;s.y=q.y
  const out=pull>0,amount=abs(pull)
  const u=cos(a),v=sin(a)
  // A small round moves almost as one. Close to full size only the part
  // between the fingers gives, so a short side can be corrected in place.
  const spread=clamp((s.mean-47)/50)
  const tight=out?2.3+1.1*spread-.69*s.inner:5.3
  const floorWeight=out?.062*(1-spread):0
  const pressure=out?.976:.74
  const strength=out?min(65,amount):amount
  const stress=max(0,(pull-23)/37)
  let peak=0,where=0
  for(let i=0;i<N;i++){
   const [x,y]=unit[i],alignment=x*u+y*v
   const w=exp((alignment-1)*tight)
   // A sideways sweep pushes the leading shoulder forward and gently
   // draws the other one in. A straight pull leaves both symmetrical.
   const shear=side*.42*(y*u-x*v)*w
   const extension=pressure*strength*(w+(1-w)*floorWeight)
   const r=s.rim[i]
   d.rim[i]=extend(r,(out?extension:-extension)+shear)
   const focus=exp(9*(alignment-1))
   const over=max(0,r+pull-103)/30*clamp(pull/9)
   const uneven=max(0,r-s.mean-18)*.005*clamp(pull/15)
   const load=out?(stress+over+uneven)*focus-amount*.002*(1-focus):-amount*.038*w
   const tension=max(0,s.strain[i]+load)
   d.strain[i]=min(1.45,tension)
   if(load>0&&tension>peak){peak=tension;where=i}
  }
  // Reversing a pull before failure saves the skin. Once ruptured the
  // fibres stay apart even if the finger slides back to the starting point.
  if(peak>=1&&peak>s.peak&&out){
   s.torn=true;s.breakAt=where*STEP;s.peak=peak
  }
  openings(d,s)
  weakSpots(d)
  p.radius=average(d.rim)/100
  d.rev++
 }
 function finish(p,d){
  for(const h of d.holes){
   h.x=decimal(h.x);h.y=decimal(h.y);h.r=decimal(h.r)
  }
  weakSpots(d)
  p.radius=average(d.rim)/100
  d.rev++
 }
 function end(p,s){
  const d=p.dough
  if(!s||s.done||!d)return report(p)
  s.done=true
  if(s.pinch){
   const h=d.holes[s.index]
   if(h){
    const a=atan2(h.y,h.x)
    d.holes.splice(s.index,1)
    for(let i=0;i<N;i++){
     const w=exp(5*(cos(i*STEP-a)-1))
     d.strain[i]=decimal(d.strain[i]*(1-w))
     d.rim[i]=decimal(max(36,d.rim[i]-2.15*w))
    }
    d.repairs++;s.repaired=true
    finish(p,d)
    seams.set(d,{h,rev:d.rev})
   }
  }else if(s.torn||hypot(s.x-s.from.x,s.y-s.from.y)>.5){
   // Release some elastic tension and let adjacent fingers' worth of
   // dough level out. This rounding is done once, never at frame rate.
   const live=d.rim.slice()
   const recoil=s.torn?.17:.068
   for(let i=0;i<N;i++){
    const smooth=(live[(i-2)&M]+live[(i+2)&M]-2*live[i])*.138
    d.rim[i]=decimal(live[i]*(1-recoil)+s.rim[i]*recoil+smooth)
    d.strain[i]=decimal(min(.88,d.strain[i]*.82))
   }
   openings(d,s);d.pulls++
   finish(p,d)
  }
  return {...report(p),torn:s.torn,repaired:!!s.repaired}
 }
 function report(p){
  const d=p?.dough
  if(!d)return {score:1,ready:true,mean:100,thought:''}
  const mean=average(d.rim),variance=d.rim.reduce((total,r)=>total+(r-mean)**2,0)/N
  // A smaller round bakes more slowly. Grade the evenness of the skin
  // independently of its size and of how many repairs it took to get here.
  const shoulder=max(mean-min(...d.rim),max(...d.rim)-mean)
  const uneven=max(0,sqrt(variance)/mean-.034)*3.1+max(0,shoulder/mean-.09)*1.05
  const thin=d.thin.reduce((sum,h)=>sum+h.strength*.16,0)
  const score=clamp(1-uneven-thin-.32*d.holes.length)
  const ready=mean>=73&&!d.holes.length
  const thought=d.holes.length?'A gentler pull would keep the dough together.':
   thin>uneven?'A few spots went paper thin. I’d tuck those back in.':
   uneven>.05?'I’d work the short side out a little farther.':
   uneven>0?'A little thicker on one side.':
   d.repairs?'The seam held. An even stretch all the way around.':'The dough stretched evenly.'
  return {mean,ready,score,thought}
 }
 function press(c,x,y,a){
  for(const [off,col,w] of [[1.1,'#fff5c7a8',3.4],[0,'#ac622859',3.7],[.25,'#f8ce935c',2.8]]){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y+off,w,w*.83,a,0,2*PI);c.fill()
  }
 }
 // Pinching gathers the two lips of a tear into a low ridge. It relaxes
 // into the skin, leaving no permanent mark on the baked pie.
 function mend(c,h,age){
  if(!h)return
  const a=atan2(h.y,h.x),close=1-(1-clamp(age/.21))**3
  const gap=3.8+(1-close)*h.r
  c.save()
  c.globalAlpha=.92*clamp(1-age/.47)
  for(const sign of [-1,1])press(c,h.x+sign*gap*cos(a),h.y+sign*gap*sin(a),a)
  if(close>0){
   c.translate(h.x,h.y);c.rotate(a)
   c.globalAlpha=clamp((1-age)*1.25)*close
   for(let i=-floor(h.r);i<=h.r;i++){
    const x=round(sin(i*.8)*.6)
    c.fillStyle='#ac622872';c.fillRect(x-1,i,2,1)
    c.fillStyle='#fff9c6d4';c.fillRect(x-1,i-1,1,1)
   }
  }
  c.restore()
 }
 // Two shallow impressions inside the lip. Tiny flour grains are swept
 // out from under the crust by a pull. All positions are in peel units.
 function draw(c,p,s,t,still){
  if(!p.dough)return
  const seam=seams.get(p.dough)
  if(seam){
   seam.at??=t
   const age=(t-seam.at)/.92
   if(still||seam.rev!==p.dough.rev||!(age>=0&&age<1))seams.delete(p.dough)
   else mend(c,seam.h,age)
  }
  if(!s||s.done)return
  if(s.pinch)return mend(c,p.dough.holes[s.index],0)
  const a=s.angle,r=radius(p,a),power=clamp(abs(s.amount)/32)
  const x=cos(a),y=sin(a)
  c.save()
  if(!still&&power>.12){
   for(let k=0;k<26*power;k++){
    const b=a+sin(43*k+.5)*.38
    const d=radius(p,b)+1+power*(5+4*cos(k*23.7))
    c.fillStyle=k%3?'#fff4d89e':'#ffeaac57'
    c.fillRect(round(d*cos(b)),round(d*sin(b)),k%4?1:2,1)
   }
  }
  const h=clamp(hypot(s.x,s.y),0,r-6)
  const cx=h*x,cy=h*y
  if(![...p.dough.thin,...p.dough.holes].some(f=>hypot(f.x-cx,f.y-cy)<f.r+7)){
   c.globalAlpha=.52+power*.36
   for(const sign of [-1,1])press(c,cx-sign*y*4,cy+sign*x*4,a)
  }
  c.restore()
 }
 return {init,radius,begin,move,end,report,draw}
})()
