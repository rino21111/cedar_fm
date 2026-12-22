// node --test tests/drift.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// The real helm and the real water, without a screen.
function load(){
 const days=[],said=[],heard=[]
 const window={Journal:{remember(s,id,note){if(!days.some(d=>d.id===id))days.push({id,note})}}}
 const context={window,Discover:{add(){}},ValleyDay:{at:s=>s}}
 const read=f=>readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8')
 runInNewContext(read('drift'),context)
 runInNewContext(read('voyage').replace('return {open,moored','return {motion,steer,course,open,moored'),context)
 runInNewContext(read('forage'),context)
 const api={fx:n=>heard.push(n),toast:t=>said.push(t),save(){}}
 return {window,days,said,heard,api,...window.Voyage,Drift:window.Drift}
}
const fresh=(o={})=>({day:1,minute:700,rain:0,elapsed:0,discover:{},...o})
const dt=1/40
// Drive with a held direction, or tap a find and cut the motor at a distance.
const gap=(m,f)=>Math.hypot(f.x-m.x,(f.y-m.y)/.44)
function drive(g,trip,boat,seconds,input,until){
 const events=[]
 for(let i=0;i<seconds/dt;i++){
  let v=typeof input==='function'?input(i*dt):input,assist
  if(!Array.isArray(v)){
   const f=v.find
   if(!v.cut&&gap(boat,f)<v.at)v.cut=true
   v.target??={}
   assist=Object.assign(v.target,{x:f.x,y:Math.max(489,Math.min(f.y-12,666))})
   v=v.cut?[0,0]:g.course(boat,assist)
   if(v[0]===0&&v[1]===0)assist=undefined
  }
  g.steer(boat,dt,...v,245,0,assist)
  for(const e of trip.tick(dt,boat,0)){events.push({...e,t:i*dt});if(e.type===until)return events}
 }
 return events
}
const kinds=events=>events.map(e=>e.type)

test('three finds a day, the same on every trip, spread over the whole lake',()=>{
 const {Drift}=load(),layouts=new Set()
 for(let day=1;day<=60;day++){
  const s=fresh({day}),a=Drift.voyage(s).finds,b=Drift.voyage(s).finds
  assert.equal(a.length,3)
  assert.equal(new Set(a.map(f=>f.id)).size,3)
  assert.deepEqual(a.map(f=>[f.id,f.x,f.y]),b.map(f=>[f.id,f.x,f.y]))
  const xs=a.map(f=>f.x).sort((x,y)=>x-y)
  assert.ok(xs[2]-xs[0]>500,'day '+day)
  // Clear of the buoy and of the water where fish feed.
  for(const f of a){
   assert.ok(Math.hypot(f.x-1376,f.y-578)>90)
   for(const x of [665,1195,1588])assert.ok(Math.hypot(f.x-x,f.y-549)>60)
  }
  layouts.add(xs.join())
 }
 assert.ok(layouts.size>12)
})

test('a tapped find needs the motor cut. The right moment lasts long enough to hit',()=>{
 const g=load()
 for(let day=1;day<=24;day++)for(let n=0;n<3;n++){
  let good=0,first=0
  for(let at=60;at<=420;at+=10){
   const s=fresh({day}),trip=g.Drift.voyage(s),f=trip.finds[n]
   if(!f)continue
   trip.finds.splice(0,3,f);trip.loon.x=trip.loon.hx=f.x>1000?450:1750
   const from=f.x>1000?f.x-600:f.x+600,e=drive(g,trip,g.motion(from,f.y-20,f.x>from?0:Math.PI),14,{find:f,at})
   const k=kinds(e).filter(k=>k==='take'||k==='knock')[0]
   if(at===60)assert.equal(k,'knock','day '+day+' '+f.id)
   if(at===420)assert.equal(k,undefined)
   if(k==='take'){good+=10;first||=at}
  }
  // Half a second at the speed of an approach, and the find is already close.
  assert.ok(good>=80,'day '+day+' '+good)
  assert.ok(first>110&&first<230,String(first))
 }
})

test('full speed pushes a find away, and easing off brings it in',()=>{
 const g=load(),s=fresh(),trip=g.Drift.voyage(s),f=trip.finds[1]
 trip.loon.x=trip.loon.hx=f.x>1000?500:1700
 const run=ease=>{
  Object.assign(f,{y:600,x:900,vx:0,vy:0,knock:0,taken:0})
  const boat=g.motion(500,598,0)
  return drive(g,trip,boat,6,t=>boat.x<(ease?f.x-270:1100)?[1,0]:[0,0],'take')
 }
 const rushed=run(false)
 assert.ok(kinds(rushed).includes('knock'))
 assert.ok(!kinds(rushed).includes('take'))
 assert.ok(Math.hypot(f.x-900,f.y-600)>20)
 const eased=run(true)
 assert.ok(!kinds(eased).includes('knock'))
 assert.equal(eased.at(-1).type,'take')
})

test('every keepsake comes home once, then the lake keeps giving small things',()=>{
 const g=load(),s=fresh(),kept=[]
 for(let day=1;day<=14;day++){
  s.day=day
  const trip=g.Drift.voyage(s)
  assert.ok(trip.finds.length>=2)
  for(const f of [...trip.finds]){
   const [e]=(Object.assign(f,{vx:0,vy:0}),trip.tick(dt,{...g.motion(f.x,f.y,0)},0)).filter(e=>e.type==='take')
   g.Drift.tell(e,s,g.api)
   if(g.Drift.keepsakes.includes(e.id))kept.push(e.id)
  }
 }
 assert.deepEqual([...kept].sort(),[...g.Drift.keepsakes].sort())
 assert.equal(s.discover.drift.letters,g.Drift.letters.length)
 assert.equal(g.days.filter(d=>d.id.startsWith('bottle-')).length,g.Drift.letters.length)
 assert.equal(g.window.Forage.carried(s).id,'mayfly')
})

test('the loon warns first. Ease off and she stays, press on and she dives',()=>{
 for(const eases of [true,false]){
  const g=load(),s=fresh({day:3}),trip=g.Drift.voyage(s),l=trip.loon
  trip.finds.length=0
  const boat=g.motion(l.x-560<230?l.x+560:l.x-560,l.y-20,0),way=boat.x<l.x?1:-1
  if(way<0)boat.a=Math.PI
  let warned=0
  const events=drive(g,trip,boat,4,t=>{
   if(l.warned)warned+=dt
   // Half a second to notice and lift a finger.
   return eases&&warned>.5?[0,0]:[way,0]
  })
  assert.ok(kinds(events).includes('warn'))
  assert.equal(kinds(events).includes('dive'),!eases)
  if(!eases){
   const back=drive(g,trip,boat,6,[0,0],'surface')
   assert.equal(back.at(-1).type,'surface')
   assert.ok(l.x>=390&&l.x<=1790)
  }
 }
})

test('drift quietly and she comes over, once a day, with the chick a little older',()=>{
 const g=load(),s=fresh()
 for(let day=1;day<=6;day++){
  s.day=day
  const trip=g.Drift.voyage(s),l=trip.loon
  assert.equal(l.stage,Math.min(day-1,4))
  const boat=g.motion(l.x+290,l.y,Math.PI)
  const e=drive(g,trip,boat,16,[0,0])
  assert.equal(kinds(e).filter(k=>k==='sit').length,1)
  assert.ok(Math.abs(l.x-boat.x)<200)
  e.filter(e=>e.type==='sit').forEach(e=>g.Drift.tell(e,s,g.api))
  assert.ok(g.Drift.voyage(s).loon.met)
 }
 assert.equal(g.days.filter(d=>d.id.startsWith('loon-')).length,g.Drift.visits.length)
})

test('lanterns come out on dry nights, take a light slowly and lose it to a wake',()=>{
 const g=load(),s=fresh({minute:1300,day:4}),trip=g.Drift.voyage(s)
 trip.finds.length=0
 const boat=g.motion(296,521,0)
 trip.tick(dt,boat,0)
 assert.equal(trip.lanterns.length,3)
 for(const f of trip.lanterns)assert.equal(drive(g,trip,boat,20,{find:f,at:190},'light').at(-1).type,'light')
 assert.equal([...s.discover.drift.lit].sort().join(),'0,1,2')
 // Past midnight it is still the same night.
 s.day=5;s.minute=40
 const later=g.Drift.voyage(s);later.tick(dt,boat,0)
 assert.ok(later.lanterns.every(f=>f.lit))
 const f=later.lanterns[0],fast=g.motion(f.x-300<230?f.x+300:f.x-300,f.y-6,0),way=fast.x<f.x?1:-1
 if(way<0)fast.a=Math.PI
 assert.ok(kinds(drive(g,later,fast,2,[way,0])).includes('snuff'))
 assert.equal(s.discover.drift.lit.length,2)
 const wet=g.Drift.voyage(fresh({minute:1300,rain:.8}));wet.tick(dt,boat,0)
 assert.equal(wet.lanterns,null)
})

test('the dog looks toward the nearest find from either heading',()=>{
 const g=load(),trip=g.Drift.voyage(fresh()),f=trip.finds[1]
 trip.finds.splice(0,3,f)
 for(const [x,a,look] of [[f.x-200,0,1],[f.x-200,Math.PI,-1],[f.x+200,0,-1],[f.x+200,Math.PI,1]]){
  trip.tick(dt,g.motion(x,600,a),0)
  assert.equal(trip.crew.look,look)
  assert.ok(trip.crew.keen)
 }
})

test('a save from the release with a loose canoe loads clean and keeps its finds',()=>{
 const g=load(),drift={kept:['mug'],letters:2,sits:1,towed:3,rode:['otter'],canoeDue:4,
  canoe:{x:900,y:610,a:0,hitched:true,rider:'egret'},ashore:{day:1,rider:'otter'},tug:true}
 const s=fresh({discover:{drift}}),trip=g.Drift.voyage(s)
 assert.equal(trip.finds.length,3)
 assert.ok(!['canoe','canoeDue','towed','rode','ashore','tug'].some(k=>k in drift))
 assert.deepEqual([drift.kept,drift.letters,drift.sits],[['mug'],2,1])
})
