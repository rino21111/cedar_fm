const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(room,width=960,tune,extra={}){
 const heard=[]
 const s={room,minute:720,rain:0,discover:{...extra},keys:{left:'j',right:'l',up:'i',down:'k',use:'u'}}
 let plugin,controls,frame,q,angle,cv,now=0
 const events={addEventListener(k,f){this[k]=f},removeEventListener(k){delete this[k]}}
 const element=()=>({
  ...events,style:{},classList:{add(){},remove(){},contains(){return true}},
  clientWidth:width,clientHeight:540,append(child){this.firstChild??=child},focus(){},setAttribute(){},
  getContext:()=>({setTransform(){},save(){},translate(){}}),
  getBoundingClientRect:()=>({left:0,top:0,width,height:540})
 })
 const world={
  ...events,SceneRaster:{snap:x=>Math.round(x*4/3)*.75},Scene:{art:()=>true},
  Discover:{add(p){plugin=p}},RailPostcards:{},Sound:{},
  document:{...events,createElement:element,createTextNode:t=>t},
  performance:{now:()=>now},requestAnimationFrame(f){frame=f},cancelAnimationFrame(){},
  capture(state,tilt){q=state;angle=tilt}
 }
 if(tune)world.BikeStand={bonus:()=>tune}
 world.window=world
 const read=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')
 runInNewContext(read('road'),world)
 // Observe each simulation at the paint boundary, without a canvas renderer.
 const source=read('bike')
  .replace('function paint(w){','function paint(w){capture(q);return;')
  .replace('landscape(g,q,s,t,w,true)','capture(q,angle);return')
 runInNewContext(source,world)
 const api={
  fx(name){heard.push(name)},save(){},close(){controls.destroy()},go(to){s.room=to;this.close()},
  show(title,open){controls=open({append(root){cv=root.firstChild}})}
 }
 const actions={yard:'rideBike',shed:'pumpCar',halt:'rideExit'}
 const key=key=>assert.ok(controls.key({key}))
 const tick=(count=1)=>{for(let n=0;n<count;n++)frame(now+=20)}
 plugin.use(actions[room],s,api)
 return {s,q,heard,key,tick,road:world.CedarRoad,stops:world.CedarRoad.stops,get angle(){return angle},
  release:key=>world.document.keyup({key}),
  pointer(type,x,y){cv['onpointer'+type]({pointerId:1,clientX:q.x+x,clientY:y})}}
}

test('parking just beyond a sign coasts forward without a U-turn',()=>{
 const {s,q,key,tick,stops,release}=setup('yard',400)
 key('l')
 for(let n=0;n<1000&&q.pos<stops.shed+18;n++)tick()
 assert.ok(q.pos>stops.shed)
 release('l')
 key('u')
 for(let n=0;n<120&&s.room==='yard';n++){
  const prev=q.pos
  tick()
  assert.ok(q.pos>=prev)
 }
 assert.equal(s.room,'shed')
 assert.equal(s.discover.roadDir,1)
})

test('the first bell by the meadow stops there, later rings leave the rider in control',()=>{
 const first=setup('yard')
 first.key('ArrowRight')
 for(let n=0;n<2600&&first.q.pos<first.stops.meadow-360;n++)first.tick()
 first.key('b')
 first.tick(150)
 assert.equal(first.s.discover.bellPath,true)
 assert.equal(first.s.room,'meadow')
 const back=setup('halt')
 back.s.discover.bellPath=true
 back.key('j')
 for(let n=0;n<800&&back.q.pos>back.stops.meadow+220;n++)back.tick()
 assert.ok(Math.abs(back.q.pos-back.stops.meadow)<250)
 back.key('b')
 back.tick(2600)
 assert.equal(back.s.room,'yard')
})

test('the remapped brake stops a wet bike farther along the bridge',()=>{
 function brake(rain){
  const {q,s,key,tick,release}=setup('halt')
  s.rain=rain
  key('j')
  // Ride from the halt onto the timber span at cruising speed.
  for(let n=0;n<400&&q.pos>10700;n++)tick()
  const before=q.pos
  release('j');key(' ');tick(35)
  assert.equal(q.speed,0)
  return before-q.pos
 }
 assert.ok(brake(1)>brake(0))
})

test('the handcar waits for a stroke and either end of the beam can drive it',()=>{
 const car=setup('shed')
 const {pointer,tick,q}=car
 pointer('down',-34,310)
 tick(20)
 assert.equal(q.pos,0)
 pointer('move',-34,349)
 tick(20)
 assert.ok(car.angle<-.9&&q.pos>0)
 pointer('up',-34,349)
 tick(20)
 assert.ok(car.angle<-.9,'releasing a drag must not count as another tap')
 pointer('down',34,310)
 pointer('move',34,349)
 tick(20)
 assert.ok(car.angle>.9)
 pointer('up',34,349)
 for(let n=0;n<100&&q.stamps<3;n++){
  if(q.pos>835*(q.stamps+1)-24)car.key(' ')
  else car.key(car.angle>0?'ArrowLeft':'ArrowRight')
  tick(16)
 }
 assert.equal(car.s.discover.haltStamps,3)
 assert.equal(car.s.discover.railTrack,true)
 // Down and up work the beam as well as left and right.
 const other=setup('shed')
 other.key('ArrowDown');other.tick(20)
 assert.ok(other.q.pos>0&&other.angle<-.9)
 other.key('ArrowUp');other.tick(20)
 assert.ok(other.angle>.9)
})

test('a serviced bicycle gets off the mark quicker, rolls longer and brakes sooner at the same top speed',()=>{
 function ride(tune){
  const {q,key,tick,release,stops}=setup('yard',960,tune)
  q.pos=stops.shed-330
  key('ArrowRight');tick(21)
  const start=q.speed
  tick(45)
  const top=q.speed
  release('ArrowRight');tick(22)
  const coast=q.speed
  key('ArrowRight');tick(46)
  assert.equal(q.speed,top)
  release('ArrowRight');key(' ')
  const x=q.pos
  tick(40)
  assert.equal(q.speed,0)
  return {start,top,coast,stop:q.pos-x}
 }
 const base=ride()
 assert.deepEqual(ride({drive:0,coast:0,brake:0}),base)
 const tuned=ride({drive:1,coast:1,brake:1})
 assert.ok(tuned.start>base.start)
 assert.equal(tuned.top,base.top)
 assert.ok(tuned.coast>base.coast)
 assert.ok(tuned.stop<base.stop)
})

// Start a little below the lookout, pedal over it and let go by the board.
// A careful rider keeps to the dry side of each puddle.
function letItRoll(dir,careful,{day=1,tune}={}){
 const ride=setup(dir>0?'yard':'halt',960,tune,{bellPath:true})
 const {q,s,key,release,tick,road,heard}=ride,go=dir>0?'l':'j',from=s.room
 s.day=day
 Object.assign(q,{pos:road.crest-dir*700,dir,look:dir,speed:dir*150})
 q.cam=q.pos
 key(go)
 for(let n=0;n<600&&(q.pos-road.crest)*dir<20;n++)tick()
 release(go)
 let held=''
 for(let n=0;n<2400&&s.room===from&&(Math.abs(q.speed)>2||n<50);n++){
  const pool=careful&&road.puddles(s).find(p=>{const gap=(p.x-q.pos)*dir;return gap>-80&&gap<520})
  const want=!pool?'':pool.line>0&&q.line>-.3?'i':pool.line<0&&q.line<.3?'k':''
  if(want!==held){if(held)release(held);if(want)key(want);held=want}
  tick()
 }
 tick(30)
 return {...ride,far:Math.abs(q.pos-road.crest),splashes:heard.filter(f=>f==='splash').length}
}

test('every stop, the lookout and the bridge are level and free of water',()=>{
 const {road,s}=setup('yard')
 for(let day=0;day<40;day++){
  s.day=day;s.rain=day%2
  const pools=road.puddles(s)
  assert.ok(pools.length>7)
  for(const p of pools){
   assert.equal(road.crossing(p.x),false)
   for(const at of [...Object.values(road.stops),road.crest])assert.ok(Math.abs(at-p.x)>=300)
   assert.ok(road.inPuddle(s,p.x,0),'the middle of the road gets wet')
   assert.ok(!road.inPuddle(s,p.x,-Math.sign(p.line)*.5),'the other side stays dry')
  }
 }
 for(const at of Object.values(road.stops))assert.ok(Math.abs(road.slope(at))<.001)
 for(let x=9976;x<11136;x+=50)assert.ok(Math.abs(road.slope(x))<.001)
})

test('keeping to the dry side rolls farther, and steering never counts as pedalling',()=>{
 for(const day of [1,2,3]){
  const wet=letItRoll(1,false,{day}),dry=letItRoll(1,true,{day})
  assert.ok(wet.splashes>dry.splashes)
  assert.ok(dry.far>wet.far+300,`day ${day}: ${dry.far} against ${wet.far}`)
  assert.ok(Math.abs(dry.s.discover.coast.east-dry.far)<3)
 }
})

test('any bicycle can roll all the way home, a serviced one also reaches the halt',()=>{
 const home=letItRoll(-1,true)
 assert.equal(home.s.room,'yard')
 assert.equal(home.s.discover.coast.full,true)
 assert.ok(!home.s.discover.coast.east)
 const plain=letItRoll(1,true),tuned=letItRoll(1,true,{tune:{drive:1,coast:1,brake:1}})
 assert.ok(!plain.s.discover.coast.full&&plain.far>5800)
 assert.equal(tuned.s.room,'halt')
})

test('a shorter roll leaves the ribbon where it was',()=>{
 const {q,s,key,release,tick,road}=setup('yard',960,undefined,{coast:{east:5000}})
 Object.assign(q,{pos:road.crest-30,speed:200});tick(150)
 key('l');release('l');tick()
 assert.equal(s.discover.coast.east,5000)
})

test('pedalling after the board ends the roll there',()=>{
 const {q,s,key,release,tick,road}=setup('yard')
 Object.assign(q,{pos:road.crest-30,speed:250});tick(200)
 const at=q.pos-road.crest
 assert.ok(at>700)
 key('l');tick(100);release('l')
 assert.ok(Math.abs(s.discover.coast.east-at)<10)
})

test('ringing in time saves the speed that a startled doe costs',()=>{
 function meet(ring){
  // The second ride of a save brings the doe out.
  const {q,key,tick}=setup('yard',960,undefined,{rides:1})
  const {x}=q.doe
  Object.assign(q,{pos:x-600,speed:300});key('l')
  let slowest=Infinity
  for(let n=0;n<400&&q.pos<x+40;n++){
   if(ring&&x-q.pos<400){key('b');ring=false}
   tick();slowest=Math.min(slowest,q.speed)
  }
  assert.ok(q.doe.run)
  return slowest
 }
 assert.ok(meet(true)>meet(false)+50)
})

test('letting go of a held steering key holds the line, a tap still crosses half a lane',()=>{
 function steer(ticks){
  const {q,key,release,tick}=setup('yard')
  Object.assign(q,{pos:700,speed:300,line:-.8});key('l');tick(30)
  const from=q.line
  key('k');tick(ticks);release('k')
  const at=q.line;tick(60)
  return {after:q.line-at,moved:q.line-from}
 }
 assert.ok(steer(15).after<.2)
 assert.ok(steer(2).moved>.4)
})

test('a finger held on the road during a roll steers without pedalling',()=>{
 const {q,s,tick,road,pointer}=setup('yard')
 Object.assign(q,{pos:road.crest-30,speed:250});tick(100)
 pointer('down',120,422+38+(q.drop?.(0)||0));tick(100)
 assert.ok(q.line>.5)
 assert.ok(!s.discover.coast,'the roll is still going')
})

test('the dog runs up the big hill and is back in the basket for the descent',()=>{
 const {q,key,tick,road,heard}=setup('yard')
 Object.assign(q,{pos:4000,speed:200});key('l')
 let paws=[]
 for(let n=0;n<1200&&q.pos<road.crest+300;n++){tick();paws=heard.filter(f=>f==='paw')}
 assert.equal(paws.length,2,'one leap down and one leap back up')
})
