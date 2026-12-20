const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function game(){
 const systems=[]
 const world={Discover:{rooms:{},add:entry=>systems.push(entry),each:(k,...args)=>systems.forEach(e=>e[k]?.(...args))}}
 world.window=world
 for(const name of ['home','garden','pantry','mise'])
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
 assert.equal(at(468,146).id,'basil')
 assert.equal(at(639,137).id,'plant')
 assert.equal(House.items(s).filter(o=>o.id==='kettle').length,1)
})

test('the mushroom block leaves the trail and the first picking supplies the oven',()=>{
 const {House,Garden,Pantry}=game(),s=state()
 s.room='trail'
 Garden.sync(s)
 const block=()=>House.items(s).find(o=>o.id==='pantry-mushroom')
 assert.ok(block())
 assert.equal(Pantry.keep(s,'mushroom',{save(){}}),true)
 assert.ok(!block())
 assert.equal(Garden.harvested(s,'mushroom'),false)
 const crop=Garden.get(s,'mushroom')
 Garden.water(crop,.35)
 s.minute+=180
 Garden.sync(s)
 assert.ok(Garden.snip(s,crop,0,false).harvest)
 assert.equal(Garden.harvested(JSON.parse(JSON.stringify(s)),'mushroom'),true)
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
