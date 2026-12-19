const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const source=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')
const window={}
runInNewContext(source('skipping'),{window})
const {cast,tilt,waves,stones,rate,spine,finds}=window.Skipping

test('each patch has a mix of stones, and a longer search preserves earlier finds',()=>{
 const seed=73.31,beach=finds(seed,270)
 assert.equal(finds(seed,0).length,0)
 assert.equal(beach.length,270)
 assert.deepEqual(beach.slice(0,13),finds(seed,13))
 assert.notDeepEqual(finds(seed),finds(seed+.1))
 const positions=new Set()
 for(let i=0;i<beach.length;i+=9){
  const patch=beach.slice(i,i+9)
  const thin=patch.filter(q=>6*q.thickness<=q.mm)
  const round=patch.filter(q=>q.thickness/q.mm>.275)
  assert.ok(thin.length>=2&&round.length>=2)
  for(const q of thin)positions.add(patch.indexOf(q))
  for(const q of patch){
   assert.equal(q.name,['Quartz','Sandstone','Shale'][q.kind])
   assert.ok([q.seed,q.w,q.h,q.mm,q.thickness,q.grams].every(Number.isInteger))
   assert.ok(q.mm>=36&&q.mm<=68&&q.thickness>=5&&q.thickness<=24)
   // A resting stone projects at least its edge, up to its full face.
   assert.ok(q.h>=Math.round(q.w*q.thickness/q.mm)&&q.h<=Math.round(q.w*.86))
   assert.ok(q.grams>5&&q.grams<140&&q.rough>=0&&q.rough<=1)
  }
 }
 assert.equal(positions.size,9)
})

test('the resting angle gives clues without sorting each beach by thickness',()=>{
 let thinnest=0
 for(let seed=1;seed<=100;seed++){
  const stones=finds(seed)
  const lowest=stones.reduce((a,b)=>a.h/a.w<b.h/b.w?a:b)
  const edge=stones.reduce((a,b)=>a.thickness/a.mm<b.thickness/b.mm?a:b)
  if(lowest===edge)thinnest++
 }
 assert.ok(thinnest>12&&thinnest<70)
})

test('shape, finish and weight affect the same throw without a hidden quality roll',()=>{
 const glass=waves(7,0)
 const flick=(q,power=1)=>cast(q,glass,0,0,power,.08,{angle:0})
 const flat={mm:55,thickness:7,grams:24,rough:.24}
 const rough={...flat,rough:.93},chunk={...flat,thickness:21,grams:77}
 assert.ok(flick(flat).count>flick(rough).count)
 assert.ok(flick(rough).count>flick(chunk).count)
 assert.equal(flick(chunk).reason,'Too round')
 const small={mm:40,thickness:8,grams:14,rough:.3}
 const large={mm:65,thickness:13,grams:61,rough:.3}
 assert.ok(flick(small,.7).count>=4)
 assert.equal(flick(large,.7).count,0)
 assert.ok(flick(large).count>=6)
 const q=finds(87).find(q=>q.mm>=6*q.thickness)
 assert.deepEqual(flick(q),flick({...q,seed:1,name:'Other',kind:0}))
 assert.deepEqual(flick(stones[0]),flick(0))
})

test('a low sidearm release beats a lob or a spike, independently of wrist tilt',()=>{
 const glass=waves(.83,0),q={mm:55,thickness:7,grams:24,rough:.24}
 const flick=(degrees,pitch=.04)=>cast(q,glass,0,0,1,pitch,{angle:degrees*Math.PI/180})
 const flat=flick(0),high=flick(10),lob=flick(20),spike=flick(-20)
 assert.equal(flat.steps[0].h,.51)
 assert.ok(flick(-3).count>=8&&flick(4).count>=8)
 assert.ok(flat.count>=high.count+4&&high.count>0)
 assert.ok(flat.count>flick(0,.55).count)
 assert.equal(flick(0,.8).reason,'Lost spin')
 assert.ok(lob.impacts[0].d>flat.impacts[0].d&&spike.impacts[0].d<flat.impacts[0].d)
 assert.equal(lob.count,0)
 assert.equal(spike.count,0)
})

test('a chosen pebble interacts with moving wave fronts on the side view',()=>{
 const water=waves(1.78,.88),q=finds(1.44).find(q=>q.thickness/q.mm<.15)
 const scores=new Set()
 for(let i=0;i<18;i++){
  const t=i*.53
  const f=cast(q,water,t,0,.94,.11,{angle:.05})
  scores.add(f.count)
  assert.ok(f.reason&&f.d>0&&f.d<45)
  assert.equal(f.impacts.length,f.count+1)
  for(const a of f.impacts)assert.equal(a.h,water.sample(a.x,a.z,t+a.step/rate))
 }
 assert.ok(scores.size>2)
})

test('an edge-on release and a long throw matter for every kind of stone',()=>{
 const glass=waves(7,0),scores=new Set()
 assert.ok(tilt(.58)<.01&&tilt(1.27)>.99)
 for(const i of stones.keys()){
  const flat=cast(i,glass,.58,0,1,tilt(.58))
  const soft=cast(i,glass,.58,0,.4,tilt(.58))
  const steep=cast(i,glass,1.27,0,1,tilt(1.27))
  assert.ok(flat.count>soft.count&&soft.count>steep.count)
  assert.ok(flat.d>soft.d)
  assert.ok(flat.count>=8)
  scores.add(flat.count)
 }
 assert.equal(scores.size,3)
})

test('whitecaps are physical waves, and throwing down different lanes and at different times changes the result',()=>{
 const water=waves(.92,.97)
 for(const w of water.fronts(5)){
  if(w.z<0||w.z>35)continue
  const x=w.x+w.width*.25
  assert.ok(water.sample(x,spine(w,x),5)>=w.h*.85)
 }
 const lanes=new Set(),times=new Set()
 for(let i=0;i<=24;i++){
  lanes.add(cast(1,water,.5,i/12-1,1,0).count)
  times.add(cast(1,water,i*.65,.31,1,0).count)
 }
 assert.ok(lanes.size>1&&times.size>1)
 assert.deepEqual(cast(1,water,7,.1,.84,0),cast(1,water,7,.1,.84,0))
})

test('each contact is on the surface, the final splash earns no skip, and no flight runs forever',()=>{
 for(let i=0;i<144;i++){
  const water=waves((i*7.15)%15,i%2?1.3:.32)
  const f=cast(i%3,water,i*2,Math.cos(i),i%4?(i%17)/16:1,(i%4)/4)
  assert.ok(f.reason)
  assert.equal(f.impacts.length,f.count+1)
  assert.equal(f.impacts.at(-1).step,f.steps.length-1)
  let last=-1
  for(const q of f.impacts){
   assert.ok(q.step>last)
   assert.equal(q.h,water.sample(q.x,q.z,i*2+q.step/rate))
   assert.ok(q.z>0&&q.z<45)
   last=q.step
  }
 }
})

test('the tennis ball still makes a full trip to the dog and back, and saves once',()=>{
 const noop=()=>{},s={room:'lake',p:{x:490,y:430},dog:{x:392,y:415},throws:0}
 const House={route:(_r,_p,b)=>[b],nearest:(_r,x,y)=>({x,y})}
 const win={House}
 runInNewContext(source('shore'),{window:win,House})
 let saves=0,returns=0
 const f=win.Shore.setup(s,{},{sound:noop,toast:noop,holdAction:noop,interrupt:noop,save:()=>saves++,returnDog:()=>returns++})
 for(let i=0;i<2;i++){
  f.pick({from:{x:500,y:418},pt:{x:563,y:229}})
  for(let j=0;j<800&&f.active();j++)f.tick(1/60)
  assert.equal(f.active(),false)
  assert.equal(s.throws,i+1)
  assert.equal(saves,i+1)
  assert.equal(returns,i+1)
 }
})
