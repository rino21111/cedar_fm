const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function world(){
 const g={CedarLibrary:{hasBooks:()=>false}}
 g.window=g
 for(const file of ['discover','hands','home']){
  vm.runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),g)
 }
 const s={room:'bed',day:2,elapsed:100,discover:{},p:{x:300,y:280},duck:{},dog:{},lamps:{},open:{}}
 return {s,H:g.House,h:g.FieldHands}
}

test('each bedroom pickup has a walkable route to the front and back out again',()=>{
 const {s,H}=world()
 const items=H.items(s)
 let from=s.p
 for(const id of ['takeBinoculars','takeRecorder','hikers','wardrobe',null]){
  const to=id?items.find(o=>o.id===id):s.p
  assert.ok(to)
  if(id)assert.ok(to.y>500)
  const route=H.route(s.room,from,to)
  assert.ok(route.length)
  for(const step of route){
   for(let j=1;j<=100;j++){
    const pos=k=>from[k]+(step[k]-from[k])*j/100
    assert.ok(H.coords(s.room,pos('x'),pos('y')),id+' clipped the furniture')
   }
   from=step
  }
  assert.ok(H.dist(from,to)<.1)
 }
 // A passage for the player's feet is still too narrow for a thrown toy.
 for(const x of [155,710,852])assert.equal(H.toyClear('bed',x,507),false)
})

test('an object only appears in hand once its room has granted the pickup',()=>{
 const {s,h}=world()
 for(const id of ['takeRecorder','takeBinoculars','camera','pantry-honey','module-field','teaSprig0','shoreAgate','railMini']){
  const o={id,l:180,t:200,w:40,h:20,x:200,y:320}
  const hand=h.plan(o,s)
  const p=h.approach(o,hand,'trail')
  h.start(hand,o,p,10)
  assert.equal(p.dir,'right')
  assert.equal(h.pose(hand,10.1).pose,id==='shoreAgate'?'kneel':'reach')
  assert.ok(!h.pose(hand,10.62).grip.visible)
  hand.taken=true
  for(const calm of [false,true]){
   const raised=h.pose(hand,10.62,calm)
   assert.equal(raised.grip.id,id)
   assert.ok(raised.grip.visible)
   assert.ok(Number.isFinite(raised.grip.angle))
  }
 }
})

test('table and mug exchange the same cup once, including from a seat',()=>{
 const {s,h}=world()
 s.p.seat='kitchen'
 for(const put of [true,false]){
  s.cup=put?'hand':'kitchen'
  const o={id:put?'table':'mug',l:130,w:30,t:390,h:25}
  const hand=h.plan(o,s)
  h.start(hand,o,s.p,0)
  assert.equal(h.seated(hand,.1).holding,put)
  hand.taken=true
  assert.equal(h.seated(hand,hand.contact).holding,!put)
  assert.equal(h.seated(hand,hand.duration).reach,0)
 }
 s.cup='hand'
 assert.ok(!h.plan({id:'duck'},s))
 assert.ok(!h.plan({id:'flask'},s))
 s.cup=null
 s.discover.flaskDay=s.day
 s.discover.flask=s.elapsed+100
 assert.ok(h.plan({id:'flask'},s))
 s.discover.flaskDay--
 assert.ok(!h.plan({id:'flask'},s))
})
