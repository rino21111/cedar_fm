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
  assert.ok(cycle.settle(pos,.075).feet[leg].lift>0)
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
