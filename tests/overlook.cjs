const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(){
 const world={CedarBirds:{},BirdVisits:{locations:{}},Discover:{add(){}},Linen:{covers:x=>x>=555}}
 world.window=world
 for(const file of ['look','habitats'])vm.runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),world)
 return {CedarOverlook:world.CedarOverlook,lens:world.CedarOverlook.create(),...world.CedarHabitat}
}

test('the binocular shortcut and the action button share a clear sight line',()=>{
 const {site}=setup()
 const where=(room,x,y,seat)=>site({room,p:{x,y,seat},discover:{}})
 assert.equal(where('bed',375,261),'home')
 assert.equal(where('bed',615,261),null)
 assert.equal(where('bed',650,399),null)
 assert.equal(where('bed',83,393,'window'),'home')
 assert.equal(where('deck',820,323),null)
 assert.equal(where('deck',670,330),'home')
 assert.equal(where('kitchen',520,298),'home')
 assert.equal(where('kitchen',180,319),null)
 assert.equal(where('music',490,278),'home')
})

test('new shots use the deck art while earlier journal prints keep their landscape',()=>{
 const {layers}=setup()
 for(const options of [undefined,{site:'home'},{x:0,sky:{pass:true}}])
  assert.deepEqual([...layers('home',options)],['deck','deck-night'])
 for(const options of [{x:0},{x:125,sky:{minute:730}}])
  assert.deepEqual([...layers('home',options)],['roadlake','roadtrees'])
})

test('looking across from camp opens on the fire lookout',()=>{
 const {CedarOverlook,lens}=setup()
 assert.equal(lens.match(CedarOverlook.lookout)?.name,'Fire lookout')
})

test('the relay and lookout remain reachable in either orientation and keep the night puzzle',()=>{
 const {lens}=setup()
 const state={},api={sky:()=>({minute}),fx(){},save(){}}
 let minute=720
 const tower={x:165,y:-60},west={x:-205,y:-35}
 for(const height of [305,556]){
  for(const pt of [tower,west])assert.deepEqual({...lens.fit(pt,height/8)},pt)
 }
 assert.equal(lens.inscription(api,state,tower,1),'')
 assert.match(lens.inscription(api,state,tower,2),/94\.7 FM/)
 assert(state.relay)
 assert.equal(lens.inscription(api,state,west,2),'')
 state.echo=true
 assert.match(lens.inscription(api,state,west,2),/After dark/)
 assert(!state.lights)
 minute=1250
 assert.match(lens.inscription(api,state,west,2),/Four stars/)
 assert(state.lights)
})
