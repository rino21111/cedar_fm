// node --test tests/ascent.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

const climbs=['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']
const route=['lanternwood','ravine','weepingstair','timberline','sleepingstones','starhollow','saddle','windward','crown','crest']
function mountain(discover={}){
 const noop=()=>{},loaded=[]
 const w={Path2D:class{moveTo(){}lineTo(){}closePath(){}},SceneRaster:{snap:Math.round,scale:4/3},Scene:{load:id=>loaded.push(id),warm:id=>loaded.push(id)},
  Journal:{remember:noop},document:{hidden:false},matchMedia:()=>({matches:false})}
 w.window=w
 for(const name of ['discover','alpine','mountain-pad','climb','mountain-ground',...climbs,'upperline'])
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),w,{filename:name+'.js'})
 const {Discover,Climb}=w
 const s={room:'station',p:{},dog:{},day:4,muted:true,keys:{},discover}
 let destination
 const api={state:s,hold:noop,fx:noop,save:noop,toast:noop,go:id=>destination=id}
 function enter(room,from=s.room){
  s.room=room
  const [x,y,dir]=Discover.rooms[room]?.arrival??[900,421,'right']
  Object.assign(s.p,{x,y,dir})
  const seen=s.discover.visits??=[]
  if(!seen.includes(room))seen.push(room)
  destination=null
  Discover.each('enter',s,api,from)
 }
 function exit(edge,dir=1){
  destination=null
  if(edge){
   s.p.x=s.room==='station'?927:dir>0?1590:30
   Discover.handle('edge',s,api,dir,0)
  }else Discover.handle('use',s.room==='station'?'peakStart':dir>0?'peakOn':'peakBack',s,api)
  return destination
 }
 function items(){
  const list={}
  Discover.each('items',s,(id,label)=>list[id]=label)
  return list
 }
 const leg=id=>w[id[0].toUpperCase()+id.slice(1)]
 return {Discover,Climb,s,loaded,enter,exit,items,leg,w,api}
}

test('PEAK starts below the unpowered tram. Both taps and walking lead through three lookouts to the peak',()=>{
 const {s,enter,exit,Climb,items,loaded,Discover,leg}=mountain()
 enter('station',null)
 assert.match(items().peakStart,/Cedar Run/)
 assert.equal(exit(false),'lanternwood')
 assert.equal(exit(true),'lanternwood')
 for(const [i,id] of route.entries()){
  enter(id)
  const next=route[i+1],room=Discover.rooms[id]
  assert.equal(Climb.next(id),next)
  assert.equal(s.discover.peakTrail,id)
  assert.equal(Climb.trailhead(s),id)
  if(room.climb){
   const c=leg(id).camps[0]
   assert.deepEqual([...room.arrival],[c.x,c.y,'right'])
   assert.equal(leg(id).look(s).home,0)
  }else if(id!=='crest'){
   assert.ok(room.trail.contains(s.p.x,s.p.y))
   assert.ok(items().peakBell)
   assert.equal(items().peakOn,Discover.rooms[next].title)
   assert.equal(exit(false),next)
   assert.equal(exit(true),next)
  }
 }
 assert.ok(items().peakView&&items().peakDoor&&items().upperCar)
 assert.equal(s.discover.liftPower,undefined)
 assert.equal(s.discover.upperLine,undefined)
 assert.ok(!loaded.some(id=>climbs.includes(id)))
 enter('summit')
 assert.equal(items().upperDoor,undefined)
 assert.equal(exit(true),null)
})

test('old walks do not skip climbs. Pre-move lanterns still work, even at the final ledge',()=>{
 for(const [i,id] of climbs.entries()){
  const seen=['ravine','timberline','saddle',...climbs.slice(0,i+1)]
  const {s,leg,enter,exit}=mountain({visits:seen})
  const level=leg(id),n=level.camps.indexOf(level.lamps[1])
  s.discover[id]={home:n}
  enter('station',null)
  assert.equal(exit(false),id)
  enter(id)
  assert.equal(level.look(s).home,n)
  enter(id,null)
  assert.equal(level.look(s).home,n)
 }
 const {exit}=mountain({visits:['ravine','fork','timberline','saddle','crest']})
 assert.equal(exit(true),'lanternwood')
 assert.equal(mountain({visits:[...climbs],crown:{topped:true}}).exit(true),'crown')
})

test('the old descent cannot be taken on foot or by tapping. Home preserves the last pause. The tram unlock allows a fresh replay without losing finds',()=>{
 const {enter,exit,s,items,leg}=mountain({visits:[...climbs],lanternwood:{home:11,topped:true},peakBells:7})
 for(const id of ['ravine','timberline','saddle','crest']){
  enter(id,route[route.indexOf(id)-1])
  assert.equal(items().peakBack,undefined)
  assert.equal(exit(false,-1),null)
  assert.equal(exit(true,-1),null)
  enter('station','yard')
  assert.equal(exit(false),id)
 }
 s.discover.upperLine=4
 assert.equal(exit(true),'lanternwood')
 enter('lanternwood')
 assert.equal(leg('lanternwood').look(s).home,0)
 enter('lanternwood',null)
 assert.equal(leg('lanternwood').look(s).home,0)
 assert.equal(s.discover.peakBells,7)
 assert.equal(s.discover.lanternwood.topped,true)
})

test('the wheel unlocks the whole line. One ride from the peak to anywhere he has been, and no walking back down',()=>{
 const {enter,items,s,Discover,w,api}=mountain({visits:[...climbs]})
 const go=[],trips=[],shown=[]
 api.go=(id,...at)=>go.push([id,...at]);api.show=(title,draw)=>shown.push([title,draw])
 w.CedarLift={kit:{crisp:{}},ride(s,api,trip){trips.push(trip)}}
 for(const f of ['mountain-arrival','route-board'])runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),Object.assign(w,{setTimeout:()=>0,clearTimeout(){}}))
 enter('crest','crown')
 assert.equal(items().upperCar,'Free the last wheel')
 Discover.handle('use','upperCar',s,api)
 assert.ok(s.discover.upperLine)
 assert.equal(shown.length,0)
 assert.match(items().upperCar,/Ride the gondola/)
 Discover.handle('use','upperCar',s,api)
 assert.deepEqual(shown.map(e=>e[0]),['Line 04'])
 assert.deepEqual(go,[])
 w.Upperline.ride(s,api,'station')
 assert.equal(trips.length,1)
 assert.equal(trips[0].up,false);assert.equal(trips[0].room,'station');assert.ok(trips[0].from>trips[0].to)
 trips[0].arrive()
 assert.deepEqual(go,[['station',718,412,'down']])
 w.Upperline.ride(s,api,'crest');assert.equal(trips.length,1)
})

test('the game no longer boots the retired descent. Earlier souvenirs stay readable',()=>{
 const index=readFileSync(join(__dirname,'../index.html'),'utf8')
 assert.doesNotMatch(index,/src="js\/(fork|crag|icefall|highwire|scrambler)\.js/)
 const {w,Discover,s}=mountain()
 const source=readFileSync(join(__dirname,'../js/mountain-archive.js'),'utf8')
 runInNewContext(source,w)
 assert.equal(Discover.keepsakes(s).length,0)
 s.discover.lupine={day:1}
 s.discover.grottoEcho={day:2}
 s.discover.windFeather={day:3}
 const old=Discover.keepsakes(s)
 assert.deepEqual(Array.from(old,e=>e.id),['lupine','grottoEcho','windFeather'])
 w.Scene={art:()=>null}
 const g=new Proxy({},{get:(t,k)=>t[k]||(()=>{})})
 for(const e of old)e.paint(g)
})
