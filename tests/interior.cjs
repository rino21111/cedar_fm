const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function load(name,world){
 world.window=world
 runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),world)
 return world
}

test('the two interiors use independent settings, including the view from the driveway',()=>{
 const {InteriorArt}=load('interior-art',{})
 const s={room:'kitchen',musicArt:'refined',kitchenArt:'original'}
 assert.equal(InteriorArt.active(s),false)
 s.room='yard'
 assert.equal(InteriorArt.active(s),false)
 assert.equal(InteriorArt.active(s,'music'),true)
 s.kitchenArt='refined'
 s.musicArt='original'
 assert.equal(InteriorArt.active(s,'kitchen'),true)
 assert.equal(InteriorArt.active(s,'music'),false)
})

test('interior furniture is painted once per source plate, preserving separate pickup and patch states',()=>{
 const actions=[]
 const world={document:{createElement:()=>({getContext:()=>({drawImage(){}})})}}
 for(const id of ['InteriorFloor','KitchenCounter','KitchenHerbs','KitchenNook','MusicStudio','MusicLounge']){
  world[id]={paint:()=>actions.push(id)}
 }
 const {InteriorArt}=load('interior-art',world)
 const {plate}=InteriorArt,original={width:1280,height:720}
 const first=plate(original,'music-day',{})
 assert.notEqual(first,original)
 assert.equal(first,plate(original,'music-day',{}))
 assert.deepEqual(actions.splice(0),['InteriorFloor','MusicStudio','MusicLounge'])
 const bare=plate({...original},'music-day',{})
 assert.notEqual(first,bare)
 assert.deepEqual(actions.splice(0),['InteriorFloor','MusicStudio','MusicLounge'])
 plate({...original},'kitchen-night',{})
 // Living herbs are drawn after the plate, so watering and clipping
 // don't require rebuilding the fixed counter or baking in old leaves.
 assert.deepEqual(actions,['InteriorFloor','KitchenCounter','KitchenNook'])
})

test('the receiver responds to the active clock or synth level and respects mute and Less motion',()=>{
 let beats=.95,peak=-100
 const {MusicStudio}=load('music-studio',{Sound:{danceClock:()=>({beats}),rack:{peak:()=>peak}}})
 const frame=(options={})=>{
  const pixels=[]
  MusicStudio.animate({fillRect:(...p)=>pixels.push(p)},{source:'vinyl',music:1,volume:1,...options})
  return pixels
 }
 const rest=frame()
 beats=0
 assert.ok(frame().length>rest.length)
 for(const settings of [{calm:true},{muted:true},{volume:0},{music:0},{source:'off'}]){
  assert.deepEqual(frame(settings),rest)
 }
 beats=.95;peak=-4
 assert.ok(frame({source:'desk'}).length>rest.length)
})

test('the kitchen towel stays pinned at the rim while the open door lifts the hem',()=>{
 const {KitchenCounter}=load('kitchen-counter',{document:{createElement:()=>({getContext:()=>({fillRect(){}})})}})
 const frame=(slide,calm=false)=>{
  const rows=[]
  const g={drawImage:(_, ...p)=>rows.push(p)}
  KitchenCounter.animate(g,{calm},{eye:{slide},fx:{},t:1},1,false)
  return rows
 }
 const still=frame(0)
 assert.deepEqual(frame(1,true),still)
 const folds=frame(1)
 assert.ok(folds.length>1)
 assert.equal(folds[0][4],still[0][0])
 assert.equal(folds.reduce((h,row)=>h+row[3],0),58)
})
