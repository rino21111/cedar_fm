/* Growth only follows the valley clock. All saves use the same beds the rooms draw. */
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const sandbox={}
sandbox.window=sandbox
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/garden.js'),'utf8'),sandbox)
const G=sandbox.Garden
const start=(discover={})=>({day:1,minute:540,rain:0,discover})
function tick(s,minutes){
 s.minute+=minutes
 s.day+=Math.floor(s.minute/1440)
 s.minute%=1440
 return G.sync(s)
}
const clone=x=>JSON.parse(JSON.stringify(x))

{
 const s=start()
 const a=G.sync(s)
 assert(!a.beds.chili&&!a.beds.mushroom)
 assert(!G.harvested(s,'basil'))
 const p=G.get(s,'basil')
 assert(!G.snip(s,p,0).ok,'dry young plant needs watering')
 G.water(p,.52)
 assert(G.snip(s,p,0).harvest,'the first healthy tip unlocks the kitchen')
 assert(!G.snip(s,p,0).ok,'cannot cut the same stem twice')
 assert(G.harvested(clone(s),'basil'))
 tick(s,1440)
 assert(p.pruned[0]===undefined&&p.bush>0,'regrowth branches after a clean cut')
 assert.equal(G.snip(s,p,0).harvest,false,'second picking does not duplicate an unlock')
}
{
 const s=start({legacyGarden:true,pantry:{rosemary:{room:'spring',day:1}}})
 G.sync(s)
 for(const id of ['basil','mushroom','rosemary']){
  assert(G.harvested(s,id))
  assert(G.get(s,id).growth>.6)
 }
 assert(!G.harvested(s,'chili'))
 assert(!G.get(s,'chili'))
 assert.equal(s.discover.pantry.mushroom.room,'deck')
 const a=clone(s.discover.garden)
 G.sync(s)
 assert.deepEqual(clone(s.discover.garden),a,'migration is idempotent')
}
{
 const s=start({pantry:{}})
 const p=G.get(s,'rosemary')
 G.water(p,.26)
 tick(s,500)
 assert(!G.snip(s,p,0).ok,'rosemary sprig needs a cutting')
 s.discover.pantry.rosemary={day:1,room:'spring'}
 G.sync(s)
 assert(G.snip(s,p,0).harvest)
 for(const id of ['mushroom','chili']){
  s.discover.pantry[id]={room:'deck',day:1}
  const crop=G.get(s,id)
  assert(crop&&!crop.ripe)
  assert(!G.harvested(s,id))
  G.water(crop,.35)
  assert(!G.snip(s,crop,0).ok,'give the crop time to develop')
  tick(s,320)
  assert(G.snip(s,crop,0).harvest)
  assert.equal(crop.ripe,0)
 }
}
{
 const s=start()
 const a=G.sync(s)
 const mother=a.beds.pothos
 assert(G.snip(s,mother,0,true).cut)
 assert(!G.snip(s,a.beds.music,1,true).cut,'one glass on the deck')
 assert(!G.transplant(a,false))
 tick(s,60)
 assert(a.jar.roots>0&&a.jar.roots<1)
 s.minute-=60
 G.sync(s)
 assert.equal(tick(s,60).jar.roots,.6,'rewinding a clock cannot double growth')
 const reload=clone(s)
 const after=tick(reload,40)
 assert(G.transplant(after,true))
 assert(!after.jar&&after.beds.cutting.custom)
 assert.equal(after.beds.cutting.source,mother.id)
 assert(!G.transplant(after,true))
 assert(!G.snip(reload,after.beds.music,1,true).cut)
 G.fit(after,'basil')
 assert(!after.beds.cutting.custom&&after.beds.basil.custom)
 G.fit(after,'deck')
 assert(!after.beds.deck.custom,'large built-in deck planter stays on the deck')
 G.fit(after,null)
 sandbox.Ceramics={fitted:()=>true}
 assert(!G.sync(reload).beds.basil.custom,'removing a handmade planter sticks')
 assert(G.sync(start()).beds.basil.custom,'a newly made planter defaults to basil')
 delete sandbox.Ceramics
}
{
 const s=start()
 const a=G.sync(s)
 const before=JSON.stringify(a)
 G.sync(s)
 assert.equal(JSON.stringify(a),before)
 const dry=a.beds.bed
 tick(s,6*1440)
 assert(dry.wilt>.95&&dry.water===0&&dry.growth>0)
 G.water(dry,.59)
 tick(s,160)
 assert(dry.wilt<.4,'the fern recovers')
 const flooded=a.beds.basil
 G.water(flooded,1)
 assert(!G.snip(s,flooded,0).ok)
 const clay=clone(s)
 G.fit(clay.discover.garden,'basil')
 tick(s,200)
 tick(clay,200)
 assert(G.get(clay,'basil').water<flooded.water,'pierced planter drains faster')
 const soaked=start(),clear=start()
 G.sync(soaked);G.sync(clear)
 soaked.rain=1
 assert(tick(soaked,320).beds.deck.water>tick(clear,320).beds.deck.water)
}
console.log('Garden growth, harvesting, propagation, drainage and legacy migration passed.')
