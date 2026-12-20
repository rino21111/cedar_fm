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
