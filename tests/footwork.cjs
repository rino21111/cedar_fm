const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {Footwork}=runInNewContext(readFileSync(join(__dirname,'../js/footwork.js'),'utf8')+'\nwindow',{window:{}})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)

for(const pet of [false,true]){
 const name=pet?'trot':'walk',length=pet?48:96,depth=pet?30:56
 test(name+' advances by projected travel at any frame rate and depth',()=>{
  near(Footwork.span(length,0,pet),1)
  near(Footwork.span(0,-depth,pet),1)
  function run(steps,z){
   const cycle=Footwork.tracker(pet)
   const pos={x:0,y:0,dir:'left'}
   let last
   for(const step of steps){
    const dx=-length*.8*z*step,dy=depth*.6*z*step
    pos.x+=dx;pos.y+=dy
    last=cycle.advance(pos,dx,dy,z)
   }
   return last
  }
  const large=run([.82],1)
  near(large.stride,.07)
  near(large.landing.x,-.8*length)
  near(large.landing.y,.6*depth)
  for(const z of [1,.76,1.1]){
   const short=run([.03,.28,.02,.37,.06,.06],z)
   near(short.stride,large.stride)
   for(const i of [0,1])for(const k of ['x','y','phase','lift'])near(short.feet[i][k],large.feet[i][k])
  }
 })
 test(name+' pins the supporting foot across bends, changing speeds and fractional pixels',()=>{
  const cycle=Footwork.tracker(pet)
  const pos={x:-82.28,y:34.51,dir:'right'}
  const grid=4/3
  let x=pos.x,y=pos.y,hits=0
  for(let i=0;i<180;i++){
   const dx=[.4,1.275,5.1,3.4][i%4],dy=.8*Math.sin(i*.08)
   pos.x+=dx;pos.y+=dy
   const {landing,feet}=cycle.advance(pos,dx,dy)
   if(landing){
    ++hits
    x=landing.x;y=landing.y
   }
   const side=hits%2,planted=feet[side]
   assert.ok(planted.phase<.5)
   assert.equal(planted.lift,0)
   near(pos.x+planted.x,x);near(pos.y+planted.y,y)
   const pixel=Footwork.align(feet,pos.x,pos.y,1,grid)[side]
   near(Math.round(pos.x*grid)+pixel.x*grid,Math.round(x*grid))
   near(Math.round(pos.y*grid)+pixel.y*grid,Math.round(y*grid))
  }
  assert.ok(hits>=9)
 })
 test(name+' finishes a step under a stationary body and resets after turns or a blocked step',()=>{
  const cycle=Footwork.tracker(pet),pos={x:17,y:20,dir:'up'}
  const step=cycle.advance(pos,0,-depth*.35)
  const start=cycle.settle(pos,.025)
  assert.ok(start.settle<1)
  const leg=step.landing.side
  assert.equal(start.feet[leg].reach,1)
  near(start.feet[leg].y,step.feet[leg].y)
  assert.equal(start.feet[leg].lift,0)
  assert.ok(cycle.settle(pos,pet?.075:.15).feet[leg].lift>0)
  assert.equal(cycle.settle(pos,.1),undefined)
  assert.equal(cycle.advance(pos,0,0),undefined)
  pos.x+=2;pos.dir='right'
  near(cycle.advance(pos,2,0).feet[0].x,-2)
  pos.y+=1;pos.dir='down'
  const first=cycle.advance(pos,0,1)
  near(first.feet[0].x,0);near(first.feet[0].y,-1)
  assert.equal(first.landing,undefined)
  cycle.reset()
  assert.equal(cycle.settle(pos,.02),undefined)
 })
 test(name+' keeps a stable contact along a scripted doorway crossing',()=>{
  const dx=length*.6,dy=-depth*.8
  for(const t of [.1,.2,.4,.499]){
   const foot=Footwork.at(t,dx,dy,pet).feet[0]
   near(t*dx+foot.x,.25*dx)
   near(t*dy+foot.y,.25*dy)
   assert.equal(foot.lift,0)
  }
 })
}

test('level walking holds two steps per second in profile, in depth and on a diagonal',()=>{
 assert.equal(Footwork.cadence(false),1)
 assert.equal(Footwork.speed(1,0,1),96)
 assert.equal(Footwork.speed(0,1,1),56)
 assert.ok(Footwork.cadence(true)<1)
 assert.ok(Footwork.cadence(false,1)>1)
 for(const z of [1,.66])for(const [dx,dy] of [[1,0],[0,-1],[-.6,.8]]){
  const speed=Footwork.speed(dx,dy,1,z)
  near(Footwork.span(speed*dx,speed*dy)/z,1)
  const walker=Footwork.tracker(),p={x:0,y:0,dir:'right'}
  let count=0
  for(let i=0;i<120;i++){
   const x=speed*dx/60,y=speed*dy/60
   p.x+=x;p.y+=y
   if(walker.advance(p,x,y,z).landing)count++
  }
  assert.equal(count,4)
 }
})

test('the back toe stays planted past heel strike, then clears the ground',()=>{
 const phase=t=>Footwork.at(t,1,0).feet[0]
 assert.ok(phase(0).pitch<-.25)
 assert.equal(phase(.17).pitch,0)
 assert.ok(phase(.45).pitch>.2)
 for(const t of [.5,.53,.56]){
  const f=phase(t)
  near(f.x+t*96,24)
  assert.equal(f.lift,0)
  assert.ok(f.pitch>.45)
 }
 assert.ok(phase(.61).lift>0)
 assert.ok(phase(.76).lift>.9)
 assert.ok(phase(.94).pitch<-.25)
 const cycle=Footwork.tracker()
 const p={x:24,y:0,dir:'right'}
 const step=cycle.advance(p,24,0)
 const stop=cycle.settle(p,.001)
 for(let i=0;i<2;i++)assert.ok(Math.abs(step.feet[i].pitch-stop.feet[i].pitch)<.001)
 const done=cycle.settle(p,.265)
 for(const f of done.feet){
  assert.ok(Math.abs(f.pitch)<.01)
  assert.ok(f.flex<.01)
 }
})

test('the actual boot tread meets the floor through each roll without dragging',()=>{
 // Read the painted outline so a change to the boot art is covered too.
 const art=[]
 const document={createElement(){
  const pixels=[]
  art.push(pixels)
  return {getContext:()=>({drawImage(){},fillRect(x,y){pixels.push([x-18,y-20])}})}
 }}
 const {Boots}=runInNewContext(readFileSync(join(__dirname,'../js/boots.js'),'utf8')+'\nwindow',
  {window:{},document,Path2D:class{}})
 for(const back of [false,true])for(let n=0;n<180;n++){
  const pitch=Footwork.at(n/180,1,1).feet[0].pitch*(back?.65:.43)
  const c=Math.cos(pitch),s=Math.sin(pitch)
  const ankle=Boots.obliqueRock(pitch,back)
  const bottom=Math.max(...art[back?10:8].filter(([,y])=>y>=-5)
   .map(([x,y])=>(x+(s>0?1:0))*s+(y+1)*c))
  near(bottom+ankle.y,0)
 }
 for(let n=0;n<180;n++){
  const f=Footwork.at(n/180,1,0).feet[0]
  const a=f.pitch,c=Math.cos(a),s=Math.sin(a)
  const ankle=Boots.rocker(a)
  const bottom=Math.max(...art[0].map(([x,y])=>(x+(s>0?1:0))*s+(y+1)*c))
  near(bottom+ankle.y,0)
  // The contact transfers to the next corner as the toe rolls over.
  if(n/180<.57){
   const x=a<0?-10:a<Math.atan(.5)?19:a<Math.PI/4?23:24
   const y=x<=19?10:x===23?8:7
   const expected=x<=19?x:19+Math.hypot(4,2)+(x===24?Math.SQRT2:0)
   near(n/180*128+f.x*4/3+ankle.x+x*c-y*s,32+expected)
  }
 }
})

test('the side walk turns the shoulders against the hips, drops onto each step and loops smoothly',()=>{
 const {BeachWalk}=runInNewContext(readFileSync(join(__dirname,'../js/beach-walk.js'),'utf8')+'\nwindow',
  {window:{},SceneRaster:{scale:4/3}})
 const {pose}=BeachWalk
 for(const contact of [0,.5]){
  const hit=pose(contact),down=pose(contact+.125),passing=pose(contact+.25),rise=pose(contact+.375)
  const near=contact===0
  assert.equal(hit[3]<hit[9],near) // shoulders
  assert.equal(hit[7]<hit[13],near) // hands
  assert.equal(hit[15]>hit[19],near) // hips
  assert.equal(hit[17]>hit[21],near) // knees
  assert.ok(down[1]>hit[1]&&passing[1]<down[1]&&rise[1]<passing[1])
 }
 assert.deepEqual(pose(0),pose(1))
 const rest=pose(0,0)
 for(let n=0;n<60;n++){
  const t=n/60,frame=pose(t),next=pose(t+1/60),calm=pose(t,1,true)
  assert.ok(frame.every((v,i)=>Math.abs(v-next[i])<6))
  assert.deepEqual(pose(t,0),rest)
  assert.deepEqual(calm.slice(0,3),rest.slice(0,3))
  assert.deepEqual(calm.slice(15,23),frame.slice(15,23))
 }
})

test('the first pair of paws keeps its standing offset until it leaves the ground',()=>{
 const cycle=Footwork.tracker(true),p={dir:'left',x:0,y:0}
 function move(dx){
  p.x-=dx
  return cycle.advance(p,-dx,0).feet
 }
 const first=move(6)
 near(first[0].first,1)
 near(first[1].first,.5)
 const stop=cycle.settle(p,.025)
 near(stop.feet[0].first,1)
 near(stop.feet[1].first,.5)
 cycle.reset()
 const next=move(24)
 near(next[0].first,.5)
 assert.equal(next[1].first,undefined)
 assert.ok(move(12).every(f=>f.first===undefined))
})

test('the trial faces the travelled direction, with eight stable views and a separate interaction direction',()=>{
 for(const pet of [false,true])for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue
  const cycle=Footwork.tracker(pet)
  const pos={x,y,dir:'down'}
  const step=cycle.advance(pos,x,y,1,true)
  const facing=Footwork.view(step.heading,pos.dir)
  assert.equal(facing.x,x)
  assert.equal(facing.y,y)
  assert.equal(pos.dir,'down')
  assert.deepEqual(cycle.settle(pos,.02).heading,step.heading)
  assert.equal(cycle.advance(pos,x,y).heading,undefined)
 }
 const cycle=Footwork.tracker(),pos={x:0,y:0,dir:'right'}
 function move(y){
  pos.x++;pos.y+=y
  return cycle.advance(pos,1,y,1,true).heading.facing.y
 }
 assert.equal(move(.32),0)
 assert.equal(move(.44),0)
 assert.equal(move(.53),1)
 assert.equal(move(.39),1)
 assert.equal(move(.30),0)
})

test('the same supporting boot stays put as a route turns through all four diagonals',()=>{
 const {BeachWalk}=runInNewContext(readFileSync(join(__dirname,'../js/beach-walk.js'),'utf8')+'\nwindow',
  {window:{},SceneRaster:{scale:4/3}})
 const cycle=Footwork.tracker(),pos={x:212,y:392,dir:'right'},grid=4/3
 let previous,turns=0,checks=0
 for(let n=0;n<360;n++){
  const angle=.043*n,dx=1.22*Math.cos(angle),dy=1.22*Math.sin(angle)
  pos.x+=dx;pos.y+=dy
  pos.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'
  const step=cycle.advance(pos,dx,dy,1,true)
  const view=Footwork.view(step.heading,pos.dir)
  const i=step.feet[0].phase<.5?0:1
  const foot=Footwork.align(step.feet,pos.x,pos.y,1,grid)[i]
  const offset=BeachWalk.lane(view,i,foot)
  const x=Math.round(pos.x*grid)+foot.x*grid+offset.x
  const y=Math.round(pos.y*grid)+foot.y*grid+offset.y
  if(previous&&!step.landing){
   near(x,previous.x);near(y,previous.y)
   checks++
   if(view.x!==previous.view.x||view.y!==previous.view.y)turns++
  }
  previous={x,y,view}
 }
 assert.ok(checks>330)
 assert.ok(turns>=16)
})

test('both three-quarter cycles have independent elbow and knee poses and return to their own stance',()=>{
 const {BeachWalk}=runInNewContext(readFileSync(join(__dirname,'../js/beach-walk.js'),'utf8')+'\nwindow',
  {window:{},SceneRaster:{scale:4/3}})
 for(const y of [-1,1]){
  const pose=(t,w)=>BeachWalk.pose(t,w,false,y)
  assert.deepEqual(pose(0),pose(1))
  assert.notDeepEqual(pose(0),BeachWalk.pose(0))
  assert.ok(pose(0)[7]<pose(.5)[7])
  assert.ok(pose(0)[17]>pose(.5)[17])
  for(let i=0;i<60;i++){
   const a=pose(i/60),b=pose((i+1)/60)
   assert.ok(a.every((v,j)=>Math.abs(v-b[j])<6))
   assert.deepEqual(pose(i/60,0),pose(0,0))
   assert.ok(a[18]>a[16]&&a[22]>a[20])
  }
 }
})

// Evaluate the same joint and contact functions that the beach draws.
function beachActors(){
 const world={
  SceneRaster:{scale:4/3},Path2D:class{},
  document:{createElement:()=>({getContext:()=>({drawImage(){},fillRect(){}})})}
 }
 world.window=world
 for(const name of ['boots','beach-walk','beach-trot']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),world)
 }
 return world
}

test('the shoulder leads the elbow and wrist through the back swing without stretching an arm',()=>{
 const {BeachWalk}=beachActors()
 const poses=Array.from({length:60},(_,n)=>BeachWalk.pose(n/120-.25))
 const lowest=j=>poses.findIndex(p=>p[j]===Math.min(...poses.map(a=>a[j])))
 assert.ok(lowest(3)<lowest(5)&&lowest(5)<lowest(7))
 for(let n=0;n<120;n++){
  const p=BeachWalk.pose(n/120)
  for(const j of [3,9]){
   near(Math.hypot(p[j+2]-p[j],p[j+3]-p[j+1]),24)
   near(Math.hypot(p[j+4]-p[j+2],p[j+5]-p[j+3]),23)
  }
 }
})

test('a level profile stride keeps the knees and ankles in reach with and without boots',()=>{
 const {BeachWalk}=beachActors()
 for(const x of [-1,1])for(const boots of [false,true])for(let n=0;n<120;n++){
  const step=Footwork.at(n/120,x,0)
  const pose=BeachWalk.pose(step.stride)
  for(const [i,f] of step.feet.entries()){
   const q=BeachWalk.leg(pose,{x,y:0},i,f,boots,false)
   const thigh=Math.hypot(q.kx-q.hx,q.ky-q.hy),calf=Math.hypot(q.kx-q.ax,q.ky-q.ay)
   assert.ok(thigh>26&&thigh<30&&calf>26&&calf<30)
   assert.ok(q.hy<q.ky&&q.ky<q.ay)
  }
 }
})

test('a right-angle input goes through the intermediate view without restarting a stride',()=>{
 for(const pet of [false,true])for(const stop of [false,true]){
  const cycle=Footwork.tracker(pet),pos={x:0,y:0,dir:'right'}
  function advance(x){
   const delta=1/(60*Footwork.span(x,-1,pet))
   pos.x+=delta*x;pos.y-=delta
   return cycle.advance(pos,delta*x,-delta,1,true)
  }
  let step
  for(let n=0;n<23;n++)step=advance(1)
  const support=step.feet[1]
  const mark=pos.x+support.x
  const corner=advance(-1)
  near(corner.stride,step.stride+1/60)
  near(corner.heading.facing.x,0)
  near(corner.heading.facing.y,-1)
  near(pos.x+corner.feet[1].x,mark)
  for(let n=0;n<6;n++)step=stop?cycle.settle(pos,1/60):advance(-1)
  near(step.heading.facing.x,-1)
  near(step.heading.facing.y,-1)
  if(!stop)near(pos.x+step.feet[0].x,mark)
 }
})

test('a fast change to a diagonal redirects the airborne leg progressively',()=>{
 for(const pet of [false,true]){
  const cycle=Footwork.tracker(pet),pos={x:0,y:0,dir:'right'}
  let previous
  for(let n=0;n<45;n++){
   const y=n<36?0:1,delta=1/(60*Footwork.span(1,y,pet))
   pos.x+=delta;pos.y+=y*delta
   const step=cycle.advance(pos,delta,delta*y,1,true)
   if(previous&&n>=36){
    for(const [i,f] of step.feet.entries()){
     assert.ok(Footwork.span(f.x-previous[i].x,f.y-previous[i].y,pet)<.08)
    }
   }
   previous=step.feet
  }
 }
})

test('the poodle transfers weight in diagonal pairs in every view, with the hock above the paw',()=>{
 const {BeachTrot,SceneRaster:{scale}}=beachActors()
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue
  const v={x,y}
  let lead=false,lag=false
  for(let n=0;n<120;n++){
   const {feet,stride}=Footwork.at(n/120,x,y,true)
   const {hip,shoulder,legs}=BeachTrot.skeleton(v,stride,feet)
   const quiet=BeachTrot.skeleton(v,stride,feet,true)
   lead ||= hip.y<quiet.hip.y&&shoulder.y>quiet.shoulder.y
   lag ||= hip.y>quiet.hip.y&&shoulder.y<quiet.shoulder.y
   for(const l of legs){
    const foot=feet[Number(l.hind!==l.far)],mark=BeachTrot.lane(v,l.hind,l.far,foot)
    near(l.x*(x||1),Math.round(foot.x*scale+mark.x))
    if(!foot.lift)near(l.y,Math.round(foot.y*scale+mark.y))
    else assert.ok(l.y<=l.touchY)
    for(let k=3;k<l.points.length;k+=2)assert.ok(l.points[k]>l.points[k-2])
    assert.ok(l.points.at(-1)<l.y)
   }
  }
  assert.ok(lead&&lag)
 }
})

test('the poodle folds a leg under the chest when a tight turn crosses its old lane',()=>{
 const {BeachTrot}=beachActors()
 for(const rate of [.7,1,1.5])for(const direction of [-1,1]){
  const cycle=Footwork.tracker(true),p={x:222.04,y:344.12,dir:'right'}
  for(let tick=0;tick<180;tick++){
   const angle=.9+direction*Math.floor(tick/30)*Math.PI/2
   const x=Math.cos(angle),y=Math.sin(angle),distance=rate/(30*Footwork.span(x,y,true))
   p.x+=distance*x;p.y+=distance*y
   const step=cycle.advance(p,distance*x,distance*y,1,true)
   const feet=Footwork.align(step.feet,p.x,p.y,1,4/3)
   const pose=BeachTrot.skeleton(step.heading.facing,step.stride,feet,false,step.settle,step.turn)
   for(const leg of pose.legs){
    const chain=leg.points
    for(let j=3;j<chain.length;j+=2)assert.ok(chain[j]>chain[j-2])
    assert.ok(leg.y>chain.at(-1))
    if(!leg.curl)near(leg.y,leg.touchY)
   }
  }
 }
})

test('Stroll holds the gaze and keeps a continuous wrist arc through the passing pose',()=>{
 const {BeachWalk}=beachActors()
 const sample=t=>BeachWalk.pose(t,1,false,0,false,true)
 const side=Array.from({length:60},(_,n)=>sample(n/60))
 const range=i=>Math.max(...side.map(p=>p[i]))-Math.min(...side.map(p=>p[i]))
 assert.deepEqual(sample(0),sample(1))
 near(range(0),0)
 near(range(1),3)
 assert.ok(range(7)>32&&range(7)<40)
 assert.ok(side[0][3]<side[0][9]&&side[0][15]>side[0][19])
 assert.ok(side[30][3]>side[30][9]&&side[30][15]<side[30][19])
 for(const [n,p] of side.entries()){
  const next=side[(n+1)%60]
  for(const j of [3,9]){
   near(Math.hypot(p[j+2]-p[j],p[j+3]-p[j+1]),24)
   near(Math.hypot(p[j+4]-p[j+2],p[j+5]-p[j+3]),23)
   assert.ok(Math.abs(p[j+4]-next[j+4])<2.2)
  }
  const step=Footwork.at(n/60,1,0)
  for(const [i,f] of step.feet.entries()){
   const {hx,hy,kx,ky,ax,ay}=BeachWalk.leg(p,{x:1,y:0},i,f,true,false,null,true)
   for(const length of [Math.hypot(kx-hx,ky-hy),Math.hypot(ax-kx,ay-ky)]){
    assert.ok(length>26&&length<30)
   }
  }
 }
})

test('Stroll keeps the original ground contacts in every view between held drawings',()=>{
 const {BeachWalk,BeachTrot}=beachActors()
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue
  const view={x,y},heads=new Set(),torsos=new Set()
  for(let n=0;n<120;n++){
   const t=n/120
   const p=BeachWalk.frame(view,t,1,false,null,true)
   const still=BeachWalk.frame(view,t,1,true,null,true)
   const old=BeachWalk.frame(view,t,1,false)
   near(p[2],0)
   heads.add(p.slice(0,2).join())
   assert.deepEqual(p.slice(15,23),still.slice(15,23))
   for(const [i,f] of Footwork.at(t,x,y).feet.entries()){
    if(f.lift)continue
    for(const boots of [false,true]){
     const a=BeachWalk.leg(p,view,i,f,boots,false,null,true)
     const b=BeachWalk.leg(old,view,i,f,boots,false)
     near(a.ax-a.contact.x*a.scale,b.ax-b.contact.x*b.scale)
     near(a.ay-a.contact.y*a.scale,b.ay-b.contact.y*b.scale)
    }
   }
   const feet=Footwork.at(t,x,y,true).feet
   const {head,hip,shoulder,legs}=BeachTrot.skeleton(view,t,feet,false,1,null,true)
   near(head.pitch,0)
   torsos.add([hip.x,hip.y,shoulder.x,shoulder.y].join())
   const calm=BeachTrot.skeleton(view,t,feet,true,1,null,true)
   near(calm.head.wag,0)
   near(calm.head.ear,0)
   for(const l of legs){
    const f=feet[Number(l.hind!==l.far)]
    const lane=BeachTrot.lane(view,l.hind,l.far,f)
    near(l.x*(x||1),Math.round(f.x*4/3+lane.x))
    if(!f.lift)near(l.y,Math.round(f.y*4/3+lane.y))
    for(let j=3;j<l.points.length;j+=2)assert.ok(l.points[j]>l.points[j-2])
    assert.ok(l.y>l.points.at(-1))
   }
  }
  assert.ok(heads.size>1&&heads.size<=16)
  assert.ok(torsos.size>1&&torsos.size<=8)
 }
})
