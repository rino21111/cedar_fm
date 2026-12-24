const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(id){
 const window={},images=[],calls=[]
 const sceneName=id[0].toUpperCase()+id.slice(1)+'Scene'
 const falls=Array.from({length:14},(_,i)=>({i,x:1425,l:1360,r:1490,t:5310,b:6306,flow:i===1?-1:1,left:9}))
 const world={window,Image:class{constructor(){images.push(this)}},ClimbPaint:{},
  WindwardClimber:{begin(){},advance(){}},Climb:{encounter(s,x){calls.push(x)}},
  Lanternwood:{surface:(x,y)=>y+35},Weepingstair:{falls,rivers:[]}}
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
 test(id+' discards late image completions even when a new visit has begun',()=>{
  const {scene,images}=visit(id),old=images.slice()
  assert.ok(old.length)
  scene.drop()
  scene.begin()
  // No canvas is available in this test. Stale callbacks must not allocate one.
  for(const image of old)image.onload()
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

test('moon trout wait for the upper part of a tall fall and keep a continuous arc',()=>{
 const {scene,calls,tick}=visit('weepingstair')
 for(let i=0;i<120;i++)tick({x:1425,y:6210})
 assert.equal(calls.length,0)
 for(let i=0;i<67;i++)tick({y:5300})
 const fish=scene.interest,y=fish.y
 tick({},true)
 assert.ok(Math.abs(fish.y-y)<5)
 for(let i=0;i<52;i++)tick()
 assert.equal(calls.length,1)
})
