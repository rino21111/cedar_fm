const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const source=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')
const window={}
runInNewContext(source('skipping'),{window})
const {cast,tilt,waves,stones,rate,spine}=window.Skipping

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
