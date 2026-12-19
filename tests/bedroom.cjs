const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const source=readFileSync(join(__dirname,'../js/bedroom-style.js'),'utf8')

function trial(missing){
 const world={
  Path2D:class {},
  Scene:{load:name=>name===missing?null:{naturalWidth:1672,naturalHeight:941}},
  SceneRaster:{width:1280,height:720,prepare:room=>room},
  document:{createElement:()=>({getContext:()=>({drawImage(){}})})},
  bedroomProps(){}
 }
 world.window=world
 runInNewContext(source,world)
 return world.BedroomStyle
}

test('the art switch affects only the bedroom after both images load',async()=>{
 const style=trial(),s={room:'bed',bedroomHybrid:true}
 assert.equal(style.enabled(s),false)
 await style.load()
 assert.equal(style.enabled(s),true)
 assert.equal(style.enabled({...s,room:'kitchen'}),false)
 assert.equal(style.enabled({...s,bedroomHybrid:false}),false)
})

test('a missing background or portrait sheet leaves the original room intact',async()=>{
 for(const file of ['bedroom-hybrid','bedroom-portraits']){
  const style=trial(file)
  await style.load()
  assert.equal(style.available(),false)
 }
})

test('moving the duck reuses the plate, while collecting a painted item rebuilds it',async()=>{
 const style=trial(),s={discover:{},jacket:false,duck:{room:'bed'}}
 await style.load()
 const plate=()=>style.plate('bed-day',s)
 let previous=plate()
 s.duck.room='hand'
 assert.equal(plate(),previous)
 for(const [owner,key] of [[s.discover,'binoculars'],[s.discover,'recorder'],[s,'jacket'],[s,'jacket']]){
  owner[key]=!owner[key]
  const next=plate()
  assert.notEqual(next,previous)
  assert.equal(plate(),next)
  previous=next
 }
})
