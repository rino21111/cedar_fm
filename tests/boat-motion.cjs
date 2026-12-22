const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Exercise the actual helm, without exposing controls or changing saves in-game.
const world={window:{},Discover:{add(){}},ValleyDay:{at:s=>s}}
const code=readFileSync(join(__dirname,'../js/voyage.js'),'utf8')
runInNewContext(code.replace('return {open,moored','return {motion,steer,aim,areas,open,moored'),world)
const {motion,steer,breeze,aim,areas}=world.window.Voyage
const speed=245
function run(m,seconds,x,y,wind=0){
 for(let i=0;i<seconds*40;i++)steer(m,1/40,x,y,speed,wind,false)
}

test('let go and the motor dies before the wake, without changing course',()=>{
 const m=motion(296,521,0)
 run(m,.25,1,0)
 assert.ok(m.headway>.45&&m.headway<.8)
 run(m,1,1,0)
 const x=m.x
 run(m,.45,0,0)
 assert.ok(m.throttle<.03&&m.headway>.3)
 run(m,5,0,0)
 assert.ok(m.x>x+165&&m.x<x+215)
 assert.equal(m.headway,0)
 assert.equal(m.y,521)
 const down=motion(580,510,Math.PI/2)
 run(down,.45,0,1)
 run(down,3,0,0)
 assert.equal(down.a,Math.PI/2)
 assert.ok(down.y>550)
})

test('a tight turn swings the bow before the stern comes round',()=>{
 const m=motion(870,597,0)
 run(m,1,1,0)
 const x=m.x
 run(m,.25,-1,0)
 assert.ok(m.x>x&&m.a<-.55&&m.headway<.8)
 run(m,1,-1,0)
 assert.ok(m.vx<-200&&m.y<597)
})

test('a held heading settles without repeatedly mirroring the riders at bow-on',()=>{
 for(const dt of [1/48,1/30,.065])for(const start of [0,Math.PI])for(const dir of [-1,1]){
  const m=motion(805,dir<0?666:489,start)
  let side=Math.sign(Math.cos(start)),flips=0
  for(let t=0;t<2;t+=dt){
   steer(m,dt,0,dir,152,0,false)
   const next=Math.sign(Math.cos(m.a))
   if(next!==side)flips++
   side=next
  }
  assert.ok(flips<=1)
  assert.ok(Math.abs(Math.cos(m.a))<1e-7)
  assert.ok(Math.abs(m.turn)<1e-6)
 }
})

test('shelter, still water and wind affect the last few metres of a drift',()=>{
 assert.equal(breeze({wind:.08,still:1}),0)
 const air={wind:.84}
 assert.ok(breeze(air,296,506)<breeze(air,690,591))
 const finish=wind=>{
  const m=motion(350,567,0)
  run(m,1,1,0,wind)
  run(m,7,0,0,wind)
  const {x}=m
  run(m,3,0,0,wind)
  assert.equal(m.x,x)
  return x
 }
 const drift=finish(breeze(air))-finish(0)
 assert.ok(drift>2&&drift<13)
})

test('fishing from the hull stops in place or coasts briefly without a steering correction',()=>{
 const anchor={anchoring:true,id:'deep'}
 for(const dt of [1/48,1/30,.065])for(const [x,y,a] of [[296,521,0],[1965,630,Math.PI],[650,505,Math.PI/2],[920,660,0]]){
  const m=motion(x,y,a)
  assert.equal(aim(m,anchor,speed),null)
  m.vx=speed*Math.cos(a);m.vy=speed*Math.sin(a);m.headway=1
  let t=0
  for(;t<1;t+=dt){
   const input=aim(m,anchor,speed)
   if(!input)break
   steer(m,dt,...input,speed,.5,anchor)
  }
  assert.ok(t<.5)
  assert.equal(m.a,a)
  const forward=(m.x-x)*Math.cos(a)+(m.y-y)*Math.sin(a)/.44
  assert.ok(forward>20&&forward<40)
  assert.ok(Math.abs((m.x-x)*Math.sin(a)-(m.y-y)*Math.cos(a)/.44)<3)
 }
})

test('tap courses dock or stop on target, even when reversing from the edge',()=>{
 const points=Object.values(areas).map(({x})=>({x,y:489}))
 points.push({x:1300,y:603},{x:735,y:624},{x:201,y:666},{x:1971,y:666})
 for(const dt of [1/48,1/30,.065])for(const v of [152,245]){
  for(const start of points)for(const target of points)for(const yaw of [0,Math.PI/2,Math.PI]){
   const m=motion(start.x,start.y,yaw)
   m.vx=v*Math.cos(yaw);m.vy=v*Math.sin(yaw)
   let t=0
   for(;t<15;t+=dt){
    const input=aim(m,target,v)
    if(!input)break
    steer(m,dt,...input,v,1,true)
    assert.ok(m.x>=201&&m.x<=1971&&m.y>=489&&m.y<=666)
   }
   assert.ok(t<15&&Math.hypot(target.x-m.x,target.y-m.y)<7)
   if(start!==target)assert.ok(m.headway<.28)
  }
 }
})
