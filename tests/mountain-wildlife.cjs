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
  Weepingstair:{FACE:300,POOL:1800}}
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

test('Granite Wall discards late image completions even when a new visit has begun',async()=>{
 const {scene,images}=visit('weepingstair'),old=images.slice()
 assert.ok(old.length)
 const previous=scene.prepare()
 scene.drop()
 scene.begin()
 // No canvas is available in this test. Stale callbacks must not allocate one.
 for(const image of old)image.onload()
 await previous
 assert.equal(scene.ready(),false)
})

const {visit:pitch}=require('./support/pitch.cjs')
for(const id of ['lanternwood','sleepingstones','starhollow','windward','crown']){
 test(id+' paints locally and releases its layers when leaving',()=>{
  const {W}=pitch(id),name=id[0].toUpperCase()+id.slice(1)
  const layers=[],noop=()=>{},calls=[]
  let moving=0
  const world={window:{[name]:W},Climb:{clamp:x=>x,at:(p,x)=>W.surface(x,p.path[0][1]-50,p.path[0][1]+50),
   encounter(s,x){calls.push(x)}},WindwardClimber:{begin:noop,advance:noop},
   MountainValley:{paint:noop},MountainSky:{paint:noop},MountainStone:{paint:noop,palette:()=>({})},
   MountainMoving:{make:()=>({prepare(){moving++},drop(){moving--}})},
   document:{createElement(){const c={getContext:()=>({scale:noop,translate:noop,save:noop,restore:noop,beginPath:noop,rect:noop,clip:noop})};layers.push(c);return c}}}
  for(const f of ['mountain-birds','mountain-scene',id+'-scene']){
   runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),world)
   Object.assign(world,world.window)
  }
  const scene=world[name+'Scene']
  scene.prepare();scene.begin()
  assert.equal(layers.length,3)
  assert.ok(layers.every(c=>c.width>0&&c.height<=4096))
  assert.ok(scene.ready())
  if(id==='lanternwood'){
   const tick=(mode,calm=false)=>scene.advance(1/60,{calm},{mode,x:681,y:2980},[])
   tick('tug');assert.equal(calls.length,0)
   tick('ground')
   const bird=scene.interest
   for(let i=0;i<18;i++)tick('ground')
   const x=bird.x
   tick('ground',true)
   assert.ok(bird.x>x&&bird.x<x+6)
   assert.equal(calls.length,1)
  }
  scene.drop()
  assert.equal(scene.ready(),false)
  assert.ok(layers.every(c=>!c.width));assert.equal(moving,0)
  scene.begin();assert.equal(layers.length,6)
  scene.drop()
  // Painted a strip at a time from the trail below, then opened, or not.
  const s={[id+'Art']:'refined'},before=layers.length
  let steps=1;while(!scene.warm(s))assert.ok(++steps<60)
  assert.ok(steps>4);assert.equal(layers.length-before,3);assert.ok(scene.ready())
  scene.drop();scene.warm(s);scene.warm(s);scene.drop()
  assert.equal(scene.ready(),false);assert.ok(layers.every(c=>!c.width))
 })
}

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
