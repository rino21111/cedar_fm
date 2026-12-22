const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function table(save,onBite){
 let patio
 vm.runInNewContext(readFileSync(join(__dirname,'../js/patio.js'),'utf8'),{
  Discover:{add(plugin){patio=plugin}}
 })
 const s=save||{
  room:'deck',p:{},lamps:{},
  pizza:{phase:'result',cuts:[0,1.1,2.2],eaten:0,print:'fav'},
  discover:{takeHome:{name:'Rainbow trout',cook:{side:0,skin:[.83,1.1]}}}
 }
 const bites=[]
 const api={
  sit(x,y,dir){Object.assign(s.p,{x,y,dir,seat:'resting'})},
  stand(){s.p.seat=null},dog(){},save(){},
  tableBite(kind,finish,slice){
   assert.equal(s.p.seat,'resting')
   bites.push(kind)
   if(onBite)onBite(finish,slice)
   else finish()
   return true
  }
 }
 function hit(x,y){
  const hits=[]
  patio.items(s,(id,name,l,t,w,h)=>{
   if(x>=l&&x<=l+w&&y>=t&&y<=t+h)hits.push(id)
  })
  return hits.at(-1)
 }
 function tap(x,y=247,slice){
  const id=hit(x,y)
  assert.ok(id)
  assert.ok(patio.use(id,s,api,{slice}))
 }
 return {s,bites,tap,hit}
}

test('the long table serves both dishes independently, including partially eaten pizzas from older saves',()=>{
 const {s,bites,tap,hit}=table()
 s.pizza.eaten=0b100101
 assert.equal(hit(1242,241),'flask')
 assert.equal(hit(1277,231),'stormLight')
 tap(1163)
 assert.equal(s.pizza.eaten,0b100111)
 tap(1205)
 assert.equal(s.discover.takeHome.bites,1)
 assert.equal(s.pizza.eaten,0b100111)
 tap(1163);tap(1163)
 assert.equal(s.pizza.eaten,63)
 assert.equal(s.pizza.print,'fav')
 assert.deepEqual(bites,['pizza','fish','pizza','pizza'])
})

test('a packed fish from an old save lasts three forkfuls, including after reloading',()=>{
 const {s,tap}=table()
 s.pizza.phase='bake'
 tap(1106,284)
 assert.equal(s.p.seat,'resting')
 assert.equal(s.discover.takeHome.bites,undefined)
 tap(1205)
 const restored=table(JSON.parse(JSON.stringify(s)))
 restored.tap(1205)
 assert.equal(restored.s.discover.takeHome.bites,2)
 restored.tap(1106,284)
 assert.equal(restored.s.discover.takeHome,undefined)
 assert.equal(restored.s.pizza.eaten,0)
 assert.deepEqual(restored.bites,['fish','fish'])
 restored.tap(1106,284)
 assert.equal(restored.s.p.seat,null)
})

test('only finished pizza is served and leftovers stay available from the stool',()=>{
 const {s,bites,tap}=table()
 delete s.discover.takeHome
 s.pizza.phase='cut'
 tap(1103,283)
 assert.equal(s.pizza.eaten,0)
 s.pizza.phase='result'
 for(let n=1;n<=6;n++){
  tap(1103,283)
  assert.equal(s.pizza.eaten,2**n-1)
 }
 tap(1103,283)
 assert.deepEqual(bites,Array(6).fill('pizza'))
 assert.equal(s.p.seat,null)
})

test('walking away leaves the selected slice or last forkful available',()=>{
 let contact,selected
 const {tap,s}=table(null,(finish,i)=>{contact=finish;selected=i})
 tap(1163,247,4)
 assert.equal(selected,4)
 assert.equal(s.pizza.eaten,0)
 // Leave before the hand reaches the mouth and try a different slice.
 s.p.seat=null
 tap(1163,247,2)
 assert.equal(selected,2)
 assert.equal(s.pizza.eaten,0)
 contact()
 assert.equal(s.pizza.eaten,4)
 s.discover.takeHome.bites=2
 tap(1205)
 assert.equal(s.discover.takeHome.bites,2)
 contact()
 assert.equal(s.discover.takeHome,undefined)
 assert.equal(s.pizza.eaten,4)
})
