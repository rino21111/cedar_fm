const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(room,width=960,tune,extra={}){
 const heard=[],notes=[]
 const s={room,minute:720,rain:0,discover:{...extra},keys:{left:'j',right:'l',up:'i',down:'k',use:'u'}}
 let plugin,controls,frame,q,angle,cv,now=0
 const events={addEventListener(k,f){this[k]=f},removeEventListener(k){delete this[k]}}
 const element=()=>({
  ...events,style:{},classList:{add(){},remove(){},contains(){return true}},
  clientWidth:width,clientHeight:540,append(child){this.firstChild??=child},focus(){},setAttribute(){},
  getContext:()=>({setTransform(){}}),
  getBoundingClientRect:()=>({left:0,top:0,width,height:540})
 })
 const world={
  ...events,SceneRaster:{snap:x=>Math.round(x*4/3)*.75},Scene:{art:()=>true},
  Discover:{add(p){plugin=p}},RailPostcards:{},Sound:{note(midi){notes.push(midi)}},
  document:{...events,createElement:element,createTextNode:t=>t},
  performance:{now:()=>now},requestAnimationFrame(f){frame=f},cancelAnimationFrame(){},
  capture(state,tilt){q=state;angle=tilt}
 }
 if(tune)world.BikeStand={bonus:()=>tune}
 world.window=world
 const read=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')
 runInNewContext(read('road'),world)
 runInNewContext(read('leafride'),world)
 const create=world.LeafRide.create
 let air=[]
 world.LeafRide.create=(...a)=>{const gust=create(...a);air=gust.air;return gust}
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
 return {s,q,heard,notes,leaves:world.LeafRide,get air(){return air},key,tick,road:world.CedarRoad,stops:world.CedarRoad.stops,get angle(){return angle},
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

// Follow each leaf across the road once it is well on its way down, a
// quarter of a second late. With leaves out of reach, only dodge water.
function rollForLeaves(dir,follow,{day=1,songs=0,coast={east:6000}}={}){
 const ride=setup(dir>0?'yard':'halt',960,undefined,{bellPath:true,coast,rides:2})
 const {q,s,key,release,tick,road,leaves,notes}=ride,go=dir>0?'l':'j',from=s.room
 const tune=leaves.tunes[songs]
 s.discover.leafTunes=Object.fromEntries(leaves.tunes.slice(0,songs).map(a=>[a.id,a.notes.flat().length]))
 s.day=day
 assert.ok(!q.doe)
 Object.assign(q,{pos:road.crest-dir*700,dir,look:dir,speed:dir*150});q.cam=q.pos
 key(go)
 while((q.pos-road.crest)*dir<20)tick()
 release(go);notes.length=0
 let held='';const plan=[]
 for(let n=0;n<2400&&s.room===from&&(Math.abs(q.speed)>2||n<50);n++){
  const pool=road.puddles(s).find(p=>{const gap=(p.x-q.pos)*dir;return gap>-70&&gap<330})
  const leaf=follow&&ride.air.filter(a=>!a.state&&a.u>0).sort((a,b)=>b.u-a.u)[0]
  let goal=pool?-Math.sign(pool.line)*.45:null
  if(leaf&&(!pool||leaf.u>.62||leaf.now*pool.line<0))goal=leaf.now
  plan.push(goal);goal=plan[Math.max(0,n-12)]
  const want=goal===null||Math.abs(goal-q.line)<.14?'':goal<q.line?'i':'k'
  if(want!==held){if(held)release(held);if(want)key(want);held=want}
  tick()
 }
 if(s.room===from)tick(700)
 return {...ride,tune,total:tune.notes.flat().length,caught:s.discover.leafTunes[tune.id]||0}
}

test('every song can be caught in both directions on an untuned bicycle',()=>{
 for(const songs of [0,1,2])for(const dir of [1,-1]){
  const rolls=[1,2,3].map(day=>rollForLeaves(dir,true,{day,songs}))
  assert.ok(rolls.some(r=>r.caught===r.total),`song ${songs} heading ${dir}: ${rolls.map(r=>r.caught)}`)
  const whole=rolls.find(r=>r.caught===r.total),melody=whole.tune.notes.flat()
  assert.deepEqual([...whole.notes.slice(0,whole.total)],[...melody])
  assert.ok(whole.notes.length>=whole.total*2,'the finished song plays through, even when the ride ends at a stop')
  assert.equal(whole.leaves.finished(whole.s.discover).length,songs+1)
 }
})

test('dodging water alone leaves gaps in the tune',()=>{
 for(const songs of [0,1,2]){
  const caught=[1,2,3,4].map(day=>{const r=rollForLeaves(1,false,{day,songs});return r.caught/r.total})
  const mean=caught.reduce((a,b)=>a+b)/4
  assert.ok(mean>.2&&mean<.8,`song ${songs}: ${mean}`)
 }
})

test('the songs wait until a roll has passed every old ribbon, and a worse try keeps the best',()=>{
 const early=rollForLeaves(1,true,{coast:{east:4000,west:3000}})
 assert.equal(early.caught,0)
 assert.equal(early.notes.length,0)
 const {leaves}=early,d={leafTunes:{clementine:9}},tune=leaves.tunes[0]
 assert.equal(leaves.keep(d,{tune,caught:6}),false)
 assert.equal(d.leafTunes.clementine,9)
 assert.equal(leaves.keep(d,{tune,caught:11}),true)
})

test('the first leaf on the way out falls right over the basket',()=>{
 const {q,key,tick,notes}=setup('yard')
 key('l')
 for(let n=0;n<500&&!notes.length;n++)tick()
 assert.equal(notes.length,1)
 assert.ok(q.pos<2000)
})

test('the dog runs up the big hill and is back in the basket for the descent',()=>{
 const {q,key,tick,road,heard}=setup('yard')
 Object.assign(q,{pos:4000,speed:200});key('l')
 let paws=[]
 for(let n=0;n<1200&&q.pos<road.crest+300;n++){tick();paws=heard.filter(f=>f==='paw')}
 assert.equal(paws.length,2,'one leap down and one leap back up')
})
