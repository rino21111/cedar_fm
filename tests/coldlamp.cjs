const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')
const root=join(__dirname,'..')

function lamps(){
 const asked=[],window={}
 vm.runInNewContext(readFileSync(join(root,'js/coldlamp.js'),'utf8'),{
  window,console,Image:class{},
  SceneRaster:{loadImage:(image,file)=>{asked.push(file);Object.assign(image,size(file));return Promise.resolve(image)}}
 })
 return {ColdLamp:window.ColdLamp,asked}
}
const size=file=>{const b=readFileSync(join(root,'assets',file));return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)}}
const state=(o={})=>({minute:1320,lamps:{},discover:{},...o})

test('a room entered in the dark waits for its own unlit lamp art',async()=>{
 const {ColdLamp,asked}=lamps()
 await ColdLamp.prepare(state({lamps:{bed:false,kitchen:false}}),'bed')
 assert.deepEqual(asked,['unlit-bed-night.png'])
 await ColdLamp.prepare(state({minute:360,lamps:{bed:false}}),'bed')
 await ColdLamp.prepare(state({minute:700,bedroomArt:'hybrid',lamps:{bed:false}}),'bed')
 await ColdLamp.prepare(state({minute:700,lamps:{album:false},discover:{floorDark:true}}),'basement')
 assert.deepEqual(asked.slice(1),['unlit-bed-dawn.png','unlit-hybrid-day.png','unlit-album-day.png','unlit-floor-day.png'])
})

test('the two lanterns with their own cold glass use one picture at every hour',async()=>{
 const {ColdLamp,asked}=lamps()
 await ColdLamp.prepare(state({elapsed:5,lamps:{fern:false},discover:{stoveEnd:9}}),'sauna')
 await ColdLamp.prepare(state({minute:700,discover:{shedDark:true}}),'boathouse')
 assert.deepEqual(asked,['unlit-fern.png','unlit-boat.png'])
 const g={save(){},restore(){},drawImage(){}}
 ColdLamp.draw(g,'fern');assert.equal(g.globalCompositeOperation,undefined)
})

test('nothing is fetched for lamps that are on, or rooms without one',async()=>{
 const {ColdLamp,asked}=lamps()
 for(const room of ['bed','kitchen','music','gameroom','basement','sauna','boathouse','lake'])await ColdLamp.prepare(state({elapsed:5,discover:{stoveEnd:9}}),room)
 assert.deepEqual(asked,[])
})

test('every lamp has day and night art that fits inside the room',async()=>{
 const {ColdLamp}=lamps()
 for(const name of ['music','bed','hybrid','kitchen','paint','album','floor']){
  for(const hour of name==='bed'||name==='hybrid'?['dawn','day','night']:['day','night']){
   const drawn=[],g={save(){},restore(){},drawImage:(...a)=>drawn.push(a)}
   ColdLamp.ready(g,name,hour);await null;await null;await null
   ColdLamp.draw(g,name,hour,1,1)
   assert.equal(drawn.length,1,name+' '+hour)
   const [,x,y,w,h]=drawn[0]
   assert.ok(x>=0&&y>=0&&x+w<=1280&&y+h<=720,name+' '+hour)
   assert.equal(g.globalCompositeOperation,'multiply')
  }
 }
})
