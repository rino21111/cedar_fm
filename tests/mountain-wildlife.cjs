const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(id){
 const window={},images=[],calls=[]
 const sceneName=id[0].toUpperCase()+id.slice(1)+'Scene'
 const world={window,Image:class{constructor(){images.push(this)}},ClimbPaint:{},
  WindwardClimber:{begin(){},advance(){}},Climb:{encounter(s,x){calls.push(x)}},
  SceneRaster:{loadImage(image){return new Promise(resolve=>image.onload=()=>resolve(image))}},
  Lanternwood:{surface:(x,y)=>y+35},Weepingstair:{FACE:300,POOL:1800}}
 if(!['lanternwood','weepingstair'].includes(id)){
  runInNewContext(readFileSync(join(__dirname,'../js/climb-paint.js'),'utf8'),world)
  world.ClimbPaint=window.ClimbPaint
 }
 runInNewContext(readFileSync(join(__dirname,'../js/'+id+'-scene.js'),'utf8'),world)
 const scene=window[sceneName]
 scene.begin()
 const a={x:300,y:7070,hart:{},face:1,mode:'ground',clock:0,tide:1}
 function tick(data={},calm=false){
  Object.assign(a,data)
  a.clock+=1/60
  scene.advance(1/60,{calm},a,[])
 }
 return {scene,images,calls,tick}
}

for(const id of ['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']){
 test(id+' discards late image completions even when a new visit has begun',async()=>{
  const {scene,images}=visit(id),old=images.slice()
  assert.ok(old.length)
  const previous=scene.prepare?.()
  scene.drop()
  scene.begin()
  // No canvas is available in this test. Stale callbacks must not allocate one.
  for(const image of old)image.onload()
  await previous
  assert.equal(scene.ready(),false)
 })
}

test('a rescue leaves waxwings perched and Less motion never rewinds their flight',()=>{
 const {scene,calls,tick}=visit('lanternwood')
 tick({mode:'tug'})
 assert.equal(calls.length,0)
 tick({mode:'ground'})
 const bird=scene.interest
 for(let i=0;i<48;i++)tick()
 const x=bird.x
 tick({},true)
 assert.ok(bird.x>x&&bird.x<x+6)
 assert.equal(calls.length,1)
})

test('a trout leaps just once on crossing the pool and keeps its arc in reduced motion',()=>{
 const {scene,calls,tick}=visit('weepingstair')
 tick({x:320,y:1740})
 tick({x:320,y:3030,mode:'tug'})
 tick({x:108,mode:'ground'})
 assert.equal(calls.length,0)
 tick({x:215})
 assert.equal(calls.length,1)
 const start=scene.interest
 for(let i=0;i<25;i++)tick()
 const peak=scene.interest
 assert.ok(peak.y<start.y-48&&peak.x<start.x)
 tick({},true)
 assert.ok(Math.abs(scene.interest.y-peak.y)<5)
 assert.ok(scene.interest.x<peak.x)
 for(let i=0;i<25;i++)tick()
 assert.ok(scene.interest.y>peak.y+48)
 for(let i=0;i<60;i++)tick()
 assert.equal(scene.interest,null)
 tick({x:108});tick({x:215})
 assert.equal(calls.length,1)
})
