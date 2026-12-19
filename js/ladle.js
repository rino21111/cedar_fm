/* Work on the dough itself, in dough units. Only the tomato dabs and
   individual shreds are saved. The stroke, flying cheese and sampling
   grid live here so undo and reload can use the same plain arrays. */
window.PizzaLadle=(()=>{
 'use strict'
 const {PI,cos,sin,atan2,hypot,floor,round,min,max,sqrt}=Math
 const TAU=2*PI
 const clamp=x=>max(0,min(1,x))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const round2=x=>round(2*x)/2
 const sauceLimit=380,cheeseLimit=1050
 const records=new WeakMap()
 const radius=(p,a)=>p.dough&&window.PizzaDough?PizzaDough.radius(p,a):100
 function clear(p,x,y,margin){
  return !p.dough?.holes?.some(h=>(h.x-x)**2+(h.y-y)**2<(h.r+margin)**2)
 }
 function record(p){
  let state=records.get(p)
  if(!state||state.dough!==p.dough||state.rev!==p.dough?.rev){
   state={dough:p.dough,rev:p.dough?.rev,flight:[]}
   records.set(p,state)
  }
  return state
 }
 // A sample is reproducible from the saved pinch count. Frame rate
 // changes the time in the air, never the weight or scatter of a pinch.
 function roll(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
 }
 function pinch(p,s,x,y,t){
  const shreds=p.shreds,flight=record(p).flight
  // A nearly empty cheese bowl gives gradually smaller pinches. It
  // takes repeated heavy coats to exhaust it, leaving room for repairs.
  const supply=clamp((cheeseLimit-shreds.length)/400)
  const count=min(cheeseLimit-shreds.length,1+round((s.placed?4:15)*supply))
  const turn=roll(s)*PI*2
  for(let i=0;i<count;i++){
   // A loose tuft thumbed from a pinch, with the longer shreds
   // landing at different angles. Fan out instead of piling up.
   const dir=turn+i*2.399963
   const r=(s.placed?24:20)*sqrt((i+roll(s))/count)
   let u=x+r*cos(dir),v=y+r*sin(dir)
   // Leave exposed crust. Repeat the toss inward if it would miss.
   const limit=radius(p,atan2(v,u))-12
   if(hypot(u,v)>limit||!clear(p,u,v,4)){
    u=x-r*.76*cos(dir);v=y-r*.76*sin(dir)
    if(hypot(u,v)>radius(p,atan2(v,u))-11||!clear(p,u,v,4))continue
   }
   const a=round(roll(s)*PI*100)/100,l=round2(6+roll(s)*5)
   const flake={x:round2(u),y:round2(v),a,l}
   if(i%3===0)flight.push({flake,index:shreds.length,at:t,duration:.18+.09*sin(i*5+a)**2,x,y})
   shreds.push(flake)
  }
  if(flight.length>50)flight.splice(0,flight.length-50)
 }
 function stamp(p,s,x,y,t){
  const sauce=s.phase==='sauce'
  if(sauce?p.spoon.length>=sauceLimit:p.shreds.length>=cheeseLimit)return
  const r=hypot(x,y),edge=radius(p,atan2(y,x))
  if(r>edge+1||!clear(p,x,y,0))return
  // The rim catches the bowl of the spoon. Shreds need a little more
  // room than the brush because some of a pinch spreads to either side.
  const reach=edge-(sauce?11:16)
  if(r>reach){x*=reach/r;y*=reach/r}
  if(sauce)p.spoon.push({x:round2(x),y:round2(y)})
  else pinch(p,s,x,y,t)
  s.placed++
 }
 const valid=q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y)
 function begin(p,q,t){
  if(!valid(q)||(p.phase!=='sauce'&&p.phase!=='cheese'))return null
  const gap=p.phase==='sauce'?7:6
  const seed=0x8d6c05b3^Math.imul(131071,p.shreds?.length||0)
  const s={phase:p.phase,x:q.x,y:q.y,placed:0,gap,left:gap,seed,at:t,swing:0}
  stamp(p,s,q.x,q.y,t)
  return s
 }
 function move(p,s,q,t){
  if(!s||s.done||s.phase!==p.phase||!valid(q))return
  const dx=q.x-s.x,dy=q.y-s.y,d=hypot(dx,dy)
  if(!d||d>Number.MAX_SAFE_INTEGER)return
  // Carry the exact unused length across events. The same line drawn
  // as a single fast swipe or many slow drags leaves identical marks.
  const ux=dx/d,uy=dy/d
  const steps=max(0,1+floor((d+1e-7-s.left)/s.gap))
  // Only visit samples within a diameter of the board. The pointer
  // can travel far outside the peel while captured by the canvas.
  const mid=-s.x*ux-s.y*uy
  const first=max(0,Math.ceil((mid-109-s.left)/s.gap))
  const last=min(steps-1,floor((mid+109-s.left)/s.gap))
  for(let i=first;i<=last;i++){
   const a=s.left+i*s.gap
   stamp(p,s,s.x+a*ux,s.y+a*uy,t)
  }
  s.left+=steps*s.gap-d
  s.x=q.x;s.y=q.y
  s.swing+=(ux*.29+uy*.14-s.swing)*(1-Math.exp(-d/15))
 }
 function end(p,s,t){
  if(!s||s.done||s.phase!==p.phase)return
  if(s.left<s.gap*.5||!s.placed)stamp(p,s,s.x,s.y,t)
  s.done=true
 }
 // Sample the finished pie, omitting the raised rim and any tears.
 // Each point records the depth of crushed tomato or the melt of each
 // shred. These are the same footprints and falloffs as PizzaPie. The
 // assessment never depends on stroke order or what sits on top.
 const step=2,N=109,bias=(N-1)/2
 function grid(p){
  const points=[],mask=new Uint8Array(N*N)
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=(i-bias)*step,y=(j-bias)*step,r=hypot(x,y)
   const edge=radius(p,atan2(y,x))-14
   if(r>edge||!clear(p,x,y,2))continue
   const index=i+j*N
   points.push({index,x,y,ratio:r/edge})
   mask[index]=1
  }
  return {points,mask}
 }
 function mark(field,q,sauce){
  const r=sauce?23:12
  const co=cos(q.a||0),si=sin(q.a||0),half=max(1,(q.l||8)*.5-1)
  const u=(q.x-r)/step+bias,v=(q.y-r)/step+bias,w=2*r/step
  for(let j=max(0,Math.ceil(v));j<=min(N-1,v+w);j++){
   const dy=(j-bias)*step-q.y
   for(let i=max(0,Math.ceil(u));i<=min(N-1,u+w);i++){
    const dx=(i-bias)*step-q.x
    if(sauce)field[i+j*N]+=clamp(6*(1-(dx*dx+dy*dy)/529))
    else{
     const across=dy*co-dx*si,end=max(0,Math.abs(dx*co+dy*si)-half)
     field[i+j*N]+=max(0,1-(end*end+across*across)/49)**3
    }
   }
  }
 }
 // Look at patches about the size of the spoon. A strip of exposed
 // dough or a wet pocket matters more than scattered flecks of red.
 // Divide by the edible area inside each patch, including at the edge.
 function inspect({points,mask},field,sauce){
  const visible=new Float32Array(field.length),mass=new Float32Array(field.length)
  let coat=0,total=0
  for(const {index} of points){
   const v=field[index]
   const area=sauce?1-ease(v*2.5):ease((v-.32)/.64)
   const depth=sauce?ease((v-9)/10):v
   coat+=visible[index]=area;total+=mass[index]=depth
  }
  coat/=points.length;total/=points.length
  // A sparse scattering reads as distinct bites. Compare a broader
  // area for a light sprinkle than for a continuous blanket of cheese.
  const r=sauce?12:12+16*(1-coat)**1.8,reach=Math.ceil(r),edge=r*r+r
  const probes=[]
  for(const q of points){
   if(q.x%10||q.y%10)continue
   let area=0,depth=0,n=0
   const x=q.x/step+bias,y=q.y/step+bias
   for(let j=max(0,y-reach);j<=min(N-1,y+reach);j++){
    const span=Math.ceil(sqrt(reach*reach-(y-j)**2))
    const stop=min(N-1,x+span)
    for(let i=max(0,x-span);i<=stop;i++){
     const k=j*N+i
     if(!mask[k])continue
     const weight=clamp((edge-(x-i)**2-(y-j)**2)/(2*r))
     area+=visible[k]*weight;depth+=mass[k]*weight;n+=weight
    }
   }
   probes.push({...q,area:area/n,depth:depth/n})
  }
  return {coat,total,probes}
 }
 // Locate a real patch, then name its position on the serving board.
 // For a broad gap prefer its centre over one of its outer corners.
 function where(probes,key){
  let patch,high=-1
  for(const q of probes){
   const rank=q[key]*(1-.12*q.ratio)
   if(rank>high){high=rank;patch=q}
  }
  const {x,y,ratio}=patch
  if(ratio<.34)return 'in the middle'
  let count=0,across=0,edge=0
  for(const q of probes){
   if(q[key]<patch[key]*.78)continue
   count++
   if(q.x*x+q.y*y<0)across++
   if(q.ratio>.71)edge++
  }
  if(across>.25*count)return edge>.82*count?'around the rim':'in a few places'
  const left=x<0?'left':'right'
  if(Math.abs(x)>1.8*Math.abs(y))return 'on the '+left
  if(Math.abs(y)>1.8*Math.abs(x))return y<0?'at the top':'at the bottom'
  return 'at the '+(y<0?'upper ':'lower ')+left
 }
 function tomato({coat,total,probes}){
  let dry=0,pool=0,gap=0,deepest=0
  for(const {area,depth} of probes){
   dry+=area*area;gap=max(gap,area)
   pool+=depth*depth;deepest=max(deepest,depth)
  }
  // The average catches a generally soggy crust. The second moment
  // and the worst bite distinguish a puddle from a few stray glints.
  const bare=max(0,.38*coat+.62*sqrt(dry/probes.length)+.18*max(0,gap-.12)-.006)
  const wet=max(0,.17*total+.7*sqrt(pool/probes.length)+.19*deepest-.01)
  const score=clamp(1-bare)*clamp(1-wet)
  let thought
  if(score>.97)thought='The tomato went right to the rim.'
  else if(coat>.73)thought='I barely covered the dough with sauce.'
  else if(total>.47)thought='Too much sauce left the base soggy.'
  else if(wet>bare)thought='The sauce pooled '+where(probes,'depth')+'.'
  else thought='The sauce ran thin '+where(probes,'area')+'.'
  return {score,thought}
 }
 function mozzarella({coat,total,probes}){
  let drift=0,bare=0,thick=0
  for(const q of probes){
   // Compare each bite to this pie's own average, never to a fixed
   // portion. A mound still has extra body after it melts smooth.
   const delta=.72*q.area/(coat||1)+.28*q.depth/(total||1)-1
   drift+=delta*delta
   q.sparse=-delta;q.clump=delta
   bare=max(bare,-delta);thick=max(thick,delta)
  }
  const scatter=sqrt(drift/probes.length)
  // A few discrete pinches naturally leave more tomato showing.
  const light=(1-coat)**2
  const uneven=max(0,scatter-.088-.235*light)
  const spot=max(0,max(bare,thick)-.28-.52*light)
  const score=clamp(1-1.2*uneven-.18*spot)
  let thought
  if(score>.96)thought='The mozzarella melted evenly across the pie.'
  else if(thick>bare)thought=(score>.9?'A little extra cheese ':'The cheese bunched up ')+where(probes,'clump')+'.'
  else thought='The cheese was sparse '+where(probes,'sparse')+'.'
  return {score,thought}
 }
 function judge(board,list,sauce,turns=0){
  if(!list?.length)return {score:1,thought:''}
  const field=new Float64Array(N*N)
  for(const q of list)mark(field,q,sauce)
  const layer=inspect(board,field,sauce)
  // The plate keeps its last turn. Name a patch where the player
  // can see it after cutting, even when it started on the other side.
  for(const q of layer.probes){
   for(let i=0;i<turns%4;i++)[q.x,q.y]=[-q.y,q.x]
  }
  return sauce?tomato(layer):mozzarella(layer)
 }
 function report(p){
  const state=record(p),board=state.board??=grid(p)
  const a=judge(board,p.spoon,true,p.turns),b=judge(board,p.shreds,false,p.turns)
  return {sauce:a.score,cheese:b.score,sauceThought:a.thought,cheeseThought:b.thought}
 }
 function surface(r){
  const c=document.createElement('canvas')
  c.width=c.height=r*2
  const g=c.getContext('2d')
  g.translate(r,r)
  g.imageSmoothingEnabled=false
  return g
 }
 function ladle(gold){
  const g=surface(68)
  const fill=(d,col)=>{g.fillStyle=col;g.fill(new Path2D(d))}
  const line=(d,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))}
  const oval=(x,y,w,h,col)=>{
   g.fillStyle=col
   g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
  }
  // Oiled cherry, worn bright at the bowl and along the thumb groove.
  const stem='M-6 -11Q-3 -21 -6 -53Q-7 -63 0 -63Q7 -63 6 -53Q3 -21 6 -11Z'
  g.save();g.translate(-1.5,4)
  fill(stem,'#43152066');oval(0,1,13,16,'#47162070')
  g.restore()
  fill(stem,'#48171a')
  fill('M-4 -11Q-2 -21 -4.5 -54Q-5 -62 0 -62Q6 -62 4.5 -54Q2 -20 5 -11Z','#ac5225')
  fill('M-2 -12Q0 -29 -3 -56Q-3 -61 0 -61Q5 -61 4 -54Q1 -35 4 -12Z','#de8234')
  line('M2 -59Q4 -57 3 -51L2 -39M1 -32L2 -15M-3 -57L-2 -49','#ffc25b',1.3)
  line('M-2 -48Q1 -33 -1 -21M0 -48L1 -39','#b45227')
  oval(0,-55,2.3,2.5,'#ffc363');oval(0,-56,2,2,'#541c15')
  oval(0,0,13.4,17,'#511b19')
  oval(0,-1,12.6,16,'#ab4921')
  oval(.6,-2,12,15,'#e78834')
  oval(.8,-2.5,11.5,14.2,'#ffc05d')
  oval(0,-1,10.8,13.2,'#803118')
  oval(0,.2,10.2,12.2,'#9a3914')
  line('M-7 -5Q-3 -14 4 -10M3 -15Q10 -12 11 -7','#ffdc84',1.2)
  line('M-6 -6Q-1 -12 4 -9M-4 -6L1 -8','#dc6b2e')
  fill('M-10 -3Q-6 -7 -2 -5Q4 -2 10 -5Q12 11 0 13Q-10 12 -10 -3',gold?'#9f4210':'#8d1017')
  fill('M-9 -2Q-6 -6 -1 -4Q5 -1 9 -3Q9 11 0 11Q-8 10 -9 -2',gold?'#e47b10':'#db2a10')
  fill('M-6 3Q-2 0 2 2L7 0Q9 8 0 9Q-6 8 -6 3',gold?'#ffb71a':'#ff4a13')
  line('M7 0L6 4M-7 -3L-4 -4M0 0L2 0M-1 6L2 5','#ffd08a',1.3)
  line('M-5 2L-4 4M4 6L3 8M-2 8L-1 8',gold?'#c45a08':'#b21918',1.3)
  return g.canvas
 }
 // Tools share the 1-unit pixel grid of the dough and toppings. The
 // bowl eases into contact while the handle trails the wrist.
 const tools=[]
 let overlay
 function stir(g,p,s,t,still){
  const gold=p.tool?p.tool==='gold':!!p.heirloom
  const tool=tools[+gold]??=ladle(gold)
  const lift=still?0:1-ease((t-s.at)*10)
  g.save()
  g.translate(s.x,s.y)
  g.rotate(.67+(still?0:s.swing))
  g.fillStyle='#671c1642'
  g.beginPath();g.ellipse(0,3+lift*2,15,16,0,0,PI*2);g.fill()
  g.translate(0,-lift*6)
  g.drawImage(tool,-68,-68)
  g.restore()
 }
 function rain(g,p,flight,t){
  let count=0
  for(const f of flight){
   const q=f.flake,u=(t-f.at)/f.duration
   if(u<0||u>=1||p.shreds?.[f.index]!==q)continue
   flight[count++]=f
   const air=1-u*u,wind=1-u
   const x=q.x+(f.x-q.x)*wind+sin(u*PI)*cos(q.a*4)*4
   const y=q.y+(f.y-q.y)*wind-air*(24+q.l)
   g.save()
   g.globalAlpha=ease((1-u)*4)
   g.translate(x,y)
   g.rotate(q.a+sin(q.a*5)*wind*2)
   const l=round(q.l),left=-floor(l*.5)
   g.fillStyle='#a84e2c';g.fillRect(left,0,l,2)
   g.fillStyle='#d99553';g.fillRect(left-1,0,l+1,1)
   g.fillStyle='#f9d994';g.fillRect(left,-1,l,2)
   g.fillStyle='#fff2c4';g.fillRect(left+1,-1,l-2,1)
   g.restore()
  }
  flight.length=count
 }
 function draw(ctx,p,s,t,still){
  const state=records.get(p),flight=state?.flight
  const spoon=p.phase==='sauce'&&s&&!s.done&&s.phase===p.phase
  const cheese=p.phase==='cheese'&&flight?.length&&!still
  if(!spoon&&!cheese)return
  const g=overlay??=surface(172)
  g.clearRect(-172,-172,344,344)
  if(spoon)stir(g,p,s,t,still)
  if(cheese)rain(g,p,flight,t)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(g.canvas,-172,-172)
  ctx.restore()
 }
 return {begin,move,end,report,draw}
})()
