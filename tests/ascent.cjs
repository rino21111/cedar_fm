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
 const w={Path2D:class{moveTo(){}lineTo(){}closePath(){}},SceneRaster:{snap:Math.round,scale:4/3},Scene:{load:id=>loaded.push(id)},
  Journal:{remember:noop},document:{hidden:false},matchMedia:()=>({matches:false})}
 w.window=w
 for(const name of ['discover','alpine','mountain-pad','climb',...climbs,'upperline'])
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),w,{filename:name+'.js'})
 const {Discover,Climb}=w
 const s={room:'station',p:{},dog:{},day:4,muted:true,keys:{},discover}
 let destination
 const api={state:s,fx:noop,save:noop,toast:noop,go:id=>destination=id}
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
 return {Discover,Climb,s,loaded,enter,exit,items,leg}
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
 assert.equal(mountain({visits:climbs,crown:{topped:true}}).exit(true),'crown')
})

test('the last pause survives a downhill walk. The tram unlock allows a fresh replay without losing finds',()=>{
 const {enter,exit,s,Discover,leg}=mountain({visits:climbs,lanternwood:{home:11,topped:true},peakBells:7})
 for(const [id,back] of [['ravine','station'],['timberline','fork'],['saddle','highwire'],['crest','crag']]){
  if(back!=='station')Discover.rooms[back]={arrive(dir,api){assert.equal(dir,-1);api.go(back)}}
  enter(id,route[route.indexOf(id)-1])
  assert.equal(exit(false,-1),back)
  assert.equal(exit(true,-1),back)
  enter('station',back)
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
