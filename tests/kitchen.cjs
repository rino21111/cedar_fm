const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function game(){
 const systems=[]
 const world={handWords:t=>t,CedarLibrary:{hasBooks:()=>false},Discover:{rooms:{},add:entry=>systems.push(entry),each:(k,...args)=>systems.forEach(e=>e[k]?.(...args))}}
 world.window=world
 for(const name of ['home','pantry','mise'])
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),world,{filename:name+'.js'})
 return world
}
const state=()=>({room:'kitchen',day:1,minute:610,elapsed:23,discover:{},p:{x:395},dog:{},duck:{},lamps:{},open:{}})

test('one kettle at the coffee station, one skillet, and one plate at the nook',()=>{
 const {House}=game(),s=state()
 const at=(x,y)=>House.items(s).reverse().find(o=>x>=o.l&&x<=o.l+o.w&&y>=o.t&&y<=o.t+o.h)
 assert.equal(at(320,160).id,'brew')
 assert.equal(at(195,399).id,'breakfast')
 s.discover.teaFavorite={name:'White Hart'}
 s.discover.hotWater=s.elapsed+40
 s.pancakes={phase:'served'}
 assert.equal(at(320,160).label,'Pour White Hart')
 assert.equal(at(356,143).id,'brew')
 assert.equal(at(753,165).id,'pancakes')
 assert.equal(at(782,161).id,'pancakes')
 assert.equal(at(195,399).id,'stack')
 assert.equal(at(468,146).id,'pantry-basil')
 assert.notEqual(at(639,137)?.id,'plant')
 assert.equal(House.items(s).filter(o=>o.id==='kettle').length,1)
})

test('each find stocks the oven with no second harvest or repeated pickup',()=>{
 const {House,Pantry,Discover}=game(),s=state()
 for(const [k,room] of Object.entries({basil:'kitchen',chili:'glasshouse',mushroom:'trail',rosemary:'spring'})){
  s.room=room
  const item=()=>House.items(s).find(o=>o.id==='pantry-'+k)
  const id=item().id
  Discover.each('use',id,s,{hold(){},fx(){},save(){},toast(){}})
  assert.ok(!item())
  assert.equal(Pantry.has(JSON.parse(JSON.stringify(s)),k),true)
  assert.equal(Pantry.keep(s,k,{}),false)
 }
 assert.equal(s.discover.garden,undefined)
})
test('a new pantry stays empty on reload, older ingredients and their dates survive',()=>{
 const {Pantry}=game()
 const fresh={pantryVersion:1},legacy={},current={garden:{beds:{},harvests:{basil:6,rosemary:8}},
  pantry:{chili:{room:'glasshouse',day:7},rosemary:{room:'spring',day:3}}}
 for(const d of [fresh,legacy,current]){
  Pantry.restore(d)
  const first=JSON.stringify(d)
  Pantry.restore(d)
  assert.equal(JSON.stringify(d),first)
  assert.equal(d.garden,undefined)
 }
 assert.equal(fresh.pantry,undefined)
 assert.ok(legacy.pantry.basil&&legacy.pantry.mushroom)
 assert.equal(current.pantry.mushroom,undefined)
 assert.equal(current.pantry.chili.day,7)
 assert.equal(current.pantry.rosemary.day,3)
 assert.equal(current.pantry.basil.day,6)
})
test('there are no tending or bench actions in the house, even with old plants',()=>{
 const {House}=game(),s=state()
 s.discover={garden:{jar:{}},pantry:{mushroom:{},chili:{},basil:{}},binoculars:true}
 for(s.room of ['kitchen','deck','music','bed']){
  const items=House.items(s)
  assert.ok(items.every(o=>!['plant','cutting','bench','pothos','garden','chili','mushroom','pantry-basil'].includes(o.id)))
  if(s.room==='deck')assert.ok(items.some(o=>o.id==='look'))
 }
})

test('every combination of optional ingredients has a usable bowl and stable shortcut order',()=>{
 const {PizzaBowls}=game()
 const options=['basil','mushroom','rosemary','trout','chili','garlic','gold','honey']
 for(let bits=0;bits<256;bits++){
  const foods=['red','cheese','salami',...options.filter((k,i)=>bits&(1<<i))]
  const layout=PizzaBowls.layout(foods)
  assert.deepEqual(Object.keys(layout),foods)
  for(const [i,id] of foods.entries()){
   const [x,y,r]=layout[id]
   assert.ok(x-r>0&&x+r<1280&&y-r>0&&y+r<720&&r>=60)
   for(const other of foods.slice(0,i)){
    const [u,v,a]=layout[other]
    assert.ok(Math.hypot(x-u,y-v)>=(r+a)-3,id+' overlaps '+other)
   }
  }
 }
})
