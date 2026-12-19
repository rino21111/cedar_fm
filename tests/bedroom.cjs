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

test('the hybrid art affects only the bedroom after both images load',async()=>{
 const style=trial(),s={room:'bed',bedroomArt:'hybrid'}
 assert.equal(style.hybrid(s),false)
 await style.load()
 assert.equal(style.hybrid(s),true)
 assert.equal(style.hybrid({...s,room:'kitchen'}),false)
 assert.equal(style.hybrid({...s,bedroomArt:'original'}),false)
 assert.equal(style.hybrid({...s,bedroomArt:'clean'}),false)
})

test('the comparison key returns from Original to the last design, including after reload',async()=>{
 const style=trial()
 let s={room:'bed'}
 style.select(s,'clean')
 style.toggle(s)
 assert.equal(s.bedroomArt,'original')
 style.toggle(s)
 assert.equal(s.bedroomArt,'clean')
 await style.load()
 style.select(s,'hybrid')
 style.toggle(s)
 assert.equal(s.bedroomArt,'original')
 s=JSON.parse(JSON.stringify(s))
 style.select(s,s.bedroomArt)
 style.toggle(s)
 assert.equal(s.bedroomArt,'hybrid')
})

test('missing or retired preferences default to Clean without the optional images',()=>{
 const style=trial()
 for(const id of [undefined,'soft','unknown']){
  const s={room:'bed',bedroomArt:id,bedroomCompare:id}
  style.select(s,s.bedroomArt)
  assert.equal(s.bedroomArt,'clean')
  style.toggle(s)
  assert.equal(s.bedroomArt,'original')
  s.bedroomCompare=id
  style.toggle(s)
  assert.equal(s.bedroomArt,'clean')
 }
})

test('a missing hybrid background or portrait sheet still allows Clean and Original',async()=>{
 for(const file of ['bedroom-hybrid','bedroom-portraits']){
  const style=trial(file)
  await style.load()
  assert.equal(style.available(),false)
  const s={room:'bed'}
  style.select(s,'hybrid')
  assert.equal(s.bedroomArt,'clean')
  style.toggle(s)
  assert.equal(s.bedroomArt,'original')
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
