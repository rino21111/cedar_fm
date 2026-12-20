const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(room,width=960,tune){
 const s={room,minute:720,rain:0,discover:{},keys:{left:'j',right:'l',down:'k',use:'u'}}
 let plugin,controls,frame,q,angle,cv,now=0
 const events={addEventListener(k,f){this[k]=f},removeEventListener(k){delete this[k]}}
 const element=()=>({
  ...events,style:{},classList:{add(){},contains(){return true}},
  clientWidth:width,clientHeight:540,append(child){this.firstChild??=child},focus(){},setAttribute(){},
  getContext:()=>({setTransform(){}}),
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
  fx(){},save(){},close(){controls.destroy()},go(to){s.room=to;this.close()},
  show(title,open){controls=open({append(root){cv=root.firstChild}})}
 }
 const actions={yard:'rideBike',shed:'pumpCar',halt:'rideExit'}
 const key=key=>assert.ok(controls.key({key}))
 const tick=(count=1)=>{for(let n=0;n<count;n++)frame(now+=20)}
 plugin.use(actions[room],s,api)
 return {s,q,key,tick,stops:world.CedarRoad.stops,get angle(){return angle},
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
 for(let n=0;n<1200&&first.q.pos<first.stops.meadow-360;n++)first.tick()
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
 back.tick(1500)
 assert.equal(back.s.room,'yard')
})

test('the remapped brake stops a wet bike farther along the bridge',()=>{
 function brake(rain){
  const {q,s,key,tick,release}=setup('halt')
  s.rain=rain
  key('j')
  // Ride from the halt onto the timber span at cruising speed.
  for(let n=0;n<400&&q.pos>7700;n++)tick()
  const before=q.pos
  release('j');key('k');tick(35)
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
  const {q,key,tick,release}=setup('yard',960,tune)
  key('ArrowRight');tick(21)
  const start=q.speed
  tick(45)
  const top=q.speed
  release('ArrowRight');tick(22)
  const coast=q.speed
  key('ArrowRight');tick(46)
  assert.equal(q.speed,top)
  release('ArrowRight');key('k')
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
