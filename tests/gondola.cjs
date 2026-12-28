// node --test tests/gondola.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const climbs=['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']
function mountain(discover={}){
 const noop=()=>{},trips=[],boards=[],toasts=[]
 const w={Path2D:class{moveTo(){}lineTo(){}closePath(){}},SceneRaster:{snap:Math.round,scale:4/3},Scene:{load:async()=>null,warm:async()=>null},
  Journal:{remember:noop},document:{hidden:false},matchMedia:()=>({matches:false}),setTimeout:()=>0,clearTimeout:noop,
  CedarLift:{kit:{crisp:{}},ring:noop,ride:(s,api,trip)=>trips.push(trip)}}
 w.window=w
 for(const name of ['discover','alpine','mountain-pad','climb','mountain-ground',...climbs,'gondola-stops','route-board','upperline','mountain-arrival'])
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),w,{filename:name+'.js'})
 const {Discover}=w,s={room:'station',p:{},dog:{},day:4,minute:700,muted:true,keys:{},discover}
 const api={state:s,hold:noop,fx:noop,save:noop,close:noop,toast:t=>toasts.push(t),show:(title,draw)=>boards.push(draw)}
 function enter(room,from=s.room,at){
  s.room=room;const [x,y,dir]=at||Discover.rooms[room]?.arrival||[718,412,'down'];Object.assign(s.p,{x,y,dir})
  const seen=s.discover.visits??=[];if(!seen.includes(room))seen.push(room)
  Discover.each('enter',s,api,from)
 }
 api.land=(room,...at)=>{enter(room,s.room,at.length?at:null);return true}
 const ride=id=>{w.Upperline.ride(s,api,id);w.MountainArrival.ahead(s,id);trips.pop().arrive()}
 const items=()=>{const list={};Discover.each('items',s,(id,label,l,t,w,h,x,y)=>list[id]={label,l,t,w,h,x,y});return list}
 const leg=id=>w[id[0].toUpperCase()+id.slice(1)]
 return {w,s,api,enter,ride,items,leg,trips,boards,toasts,tick:(n,dt=.05)=>{for(let i=0;i<n;i++)Discover.each('tick',s,{},api,dt)}}
}

test('the line runs to wherever he has been on foot, and to the top once the wheel is free',()=>{
 const {w,s}=mountain({visits:['station','lanternwood','ravine','weepingstair']}),can=id=>w.Upperline.reached(s,id)
 assert.deepEqual([...w.RouteBoard.LINE].filter(can),['station','ravine'])
 assert.deepEqual([...w.RouteBoard.CLIMBS].filter(can),['lanternwood','weepingstair'])
 s.discover.liftPower=true;assert.ok(can('summit'))
 s.discover.visits.push('crest');assert.ok(!can('crest'))
 s.discover.upperLine=3;assert.ok(can('crest'))
})
test('with the observatory alone to go to there is no board to read',()=>{
 const {w,s,api,trips,boards}=mountain({liftPower:true,visits:['station']})
 assert.equal(w.Upperline.label(s),'Ride to the observatory')
 w.Upperline.board(s,api);assert.equal(boards.length,0);assert.equal(trips[0].room,'summit')
})
test('the car comes up to meet him, once, and is already there when he rode in it',()=>{
 const {s,enter,items,tick,toasts,w,ride}=mountain({visits:['station','lanternwood']})
 enter('ravine','lanternwood')
 assert.ok(!items().upperCar);tick(80)
 assert.ok(items().upperCar);assert.equal(toasts.length,1)
 enter('timberline','weepingstair');s.p.x=300;tick(80);assert.ok(!items().upperCar)
 s.p.x=1000;tick(80);assert.ok(items().upperCar);assert.equal(toasts.length,1)
 ride('ravine');assert.equal(s.room,'ravine');assert.ok(items().upperCar);assert.equal(w.GondolaStops.here.open,1)
})
test('every door opens on to the path, and he can reach it',()=>{
 const {w,s,enter,items,ride}=mountain({upperLine:1,visits:['ravine','timberline','saddle','crest','crown']})
 for(const id of ['ravine','timberline','saddle','crest']){
  enter('station','yard');ride(id)
  const {trail}=w.Discover.rooms[id],car=items().upperCar,at=trail.point(car.x,car.y)
  assert.ok(trail.contains(s.p.x,s.p.y),id+' landing')
  assert.ok(Math.hypot(at.x-car.x,at.y-car.y)<14,id+' reach')
  assert.ok(Math.abs(s.p.x-car.x)<2)
 }
})
test('leaving halfway up a climb keeps the lantern, by car, on foot or from home',()=>{
 for(const back of ['car','foot','home']){
  const {s,enter,ride,leg}=mountain({visits:['station','lanternwood','ravine','weepingstair'],peakTrail:'weepingstair',weepingstair:{home:5}})
  enter('weepingstair',null);assert.equal(leg('weepingstair').look(s).home,5)
  ride('ravine');assert.equal(s.discover.peakTrail,'weepingstair');assert.equal(s.discover.weepingstair.home,5)
  if(back==='car')ride('weepingstair')
  else if(back==='foot')enter('weepingstair','ravine')
  else{enter('bed','ravine');enter('station','yard');enter('weepingstair','station')}
  assert.equal(leg('weepingstair').look(s).home,5,back)
 }
})
test('a climb he has finished starts over from its foot, unless he only stepped out of it',()=>{
 const {s,enter,ride,leg}=mountain({upperLine:1,visits:['station','ravine','weepingstair','crest','crown'],peakTrail:'crest',weepingstair:{home:5,topped:true}})
 enter('crest',null);ride('weepingstair');assert.equal(leg('weepingstair').look(s).home,0)
 s.discover.weepingstair.home=5;enter('weepingstair',null)
 ride('station');ride('weepingstair');assert.equal(leg('weepingstair').look(s).home,5)
})
test('riding down to a station with no power leaves the car there to ride back up',()=>{
 const {w,s,enter,ride,trips}=mountain({visits:['station','ravine']})
 enter('station','yard');assert.ok(!w.Upperline.live(s))
 enter('ravine',null);ride('station')
 assert.ok(w.Upperline.live(s));assert.ok(!s.discover.liftPower);assert.ok(!w.Upperline.reached(s,'summit'))
 ride('ravine');assert.equal(s.room,'ravine');assert.equal(trips.length,0)
})
test('the car leaves the clock alone at a stop, and sets it for a climb',()=>{
 const {s,enter,ride,w}=mountain({upperLine:1,visits:['station','ravine','saddle','windward','crest']})
 enter('station','yard');s.minute=700;ride('saddle');assert.equal(s.minute,700)
 ride('windward');assert.equal(s.minute,w.MountainArrival.places.windward[0])
 const m=s.minute;ride('crest');assert.equal(s.minute,m)
})
test('nothing on the board sits on anything else, upright or on its side',()=>{
 const {w}=mountain(),{layouts,LINE,CLIMBS,NAMES}=w.RouteBoard
 for(const [name,p] of Object.entries(layouts)){
  const [px,py,pw,ph]=p.pic,tags=[...LINE,...CLIMBS].map(id=>{
   const stop=LINE.includes(id),[u,v,side]=p.stops[id]||p.climbs[id],w=NAMES[id].length*(stop?7.8:6.4)+(stop?16:8),h=stop?24:17,right=side==='right'||!stop
   return {id,l:right?u+(stop?15:10):u-15-w,t:v-h/2,w,h}
  })
  for(const a of tags){
   assert.ok(a.l>=px&&a.l+a.w<=px+pw+4&&a.t>=py&&a.t+a.h<=py+ph,name+' '+a.id+' is off the plate')
   for(const b of tags)if(a.id<b.id)assert.ok(a.l+a.w<=b.l||b.l+b.w<=a.l||a.t+a.h<=b.t||b.t+b.h<=a.t,name+' '+a.id+' covers '+b.id)
  }
  // Higher on the mountain is higher on the board.
  for(let i=1;i<LINE.length;i++)assert.ok(p.stops[LINE[i]][1]<p.stops[LINE[i-1]][1]&&p.stops[LINE[i]][0]>p.stops[LINE[i-1]][0])
 }
})
