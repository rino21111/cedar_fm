const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/flightnotes.js'),'utf8'),{window})
const {sample,record}=window.FlightNotes
const reload=x=>JSON.parse(JSON.stringify(x))

function throwOnce(p,speed,side){
 const f={angle:8.4,speed0:speed,wind:{across:-.21},release:{quality:.87,hook:-.4}}
 for(let i=1;i<=840;i++){
  const t=i/840
  Object.assign(f,{x:21*t,y:1.32*(1-t)+3*Math.sin(Math.PI*t),z:side*t,t:i/120})
  sample(f)
 }
 f.hit='floor'
 record(p,f)
}
test('last two throws follow one physical sheet through saves and trim changes',()=>{
 const p={flap:-.3,trim:.2,dihedral:.1,best:22},other={}
 throwOnce(p,6,1)
 throwOnce(other,9,0)
 throwOnce(p,7.5,-1.54)
 const restored=reload(p)
 restored.trim=-.4
 throwOnce(restored,10,1.31)
 const rows=reload(restored).log
 assert.equal(rows.length,2)
 assert.deepEqual(rows.map(r=>[r.speed,r.trim,r.contact[2],r.quality,r.hook]),
  [[100,-4,131,87,-40],[75,2,-154,87,-40]])
 assert.deepEqual(rows[0].path.slice(0,3),[0,132,0])
 assert.deepEqual(rows[1].path.slice(-3),[2100,0,-154])
 assert.equal(rows[1].time,700)
 assert.ok(rows.every(r=>JSON.stringify(r).length<1000))
 assert.equal(restored.best,22)
 assert.equal(other.log.length,1)
 assert.equal(other.log[0].speed,90)
})
test('a skip shows first contact and the whole path to rest',()=>{
 const f={x:6.01,y:.04,z:.32,t:1.65,speed0:6,angle:9}
 const p={}
 f.landing={...f}
 Object.assign(f,{x:6.54,y:.15,t:1.72});sample(f)
 Object.assign(f,{x:7.19,y:.04,t:1.81,bounces:1,hit:'floor'})
 record(p,f)
 const [r]=reload(p.log)
 assert.deepEqual(r.contact,[601,4,32])
 assert.deepEqual(r.path.slice(3,6),r.contact)
 assert.equal(r.time,165)
 assert.deepEqual(r.path.slice(-3),[719,4,32])
 assert.equal(r.bounces,1)
 assert.equal(r.quality,100)
})

function valleyThrow(p,hit,side,controls={}){
 const f={valley:true,bearing:side*12,angle:6,speed0:10.4,wind:{along:-1.34,across:side*.75},...controls}
 for(let i=0;i<=42*120;i++){
  const t=i/120,u=t/42
  Object.assign(f,{t,x:299.81*u,y:1.32*(1-u)+15*Math.sin(Math.PI*u)-50*u*u,z:60*side*u})
  sample(f)
 }
 f.hit=hit
 record(p,f)
}
test('valley throws keep signed height, drift, launch wind and their own compact history',()=>{
 const p={time:1.84,best:12.45}
 throwOnce(p,7,1.2)
 const deck=reload(p.log)
 valleyThrow(p,'trees',1)
 valleyThrow(p,'water',-1)
 const restored=reload(p)
 valleyThrow(restored,'meadow',1)
 assert.deepEqual(restored.log,deck)
 assert.equal(restored.time,1.84)
 assert.equal(restored.best,12.45)
 const history=reload(restored.valleyLog)
 assert.deepEqual(history.map(r=>[r.hit,r.along,r.gust]),[['meadow',-134,75],['water',-134,-75]])
 assert.deepEqual(history.map(r=>r.bearing),[12,-12])
 assert.deepEqual(history[0].contact,[29981,-5000,6000])
 assert.deepEqual(history[1].path.slice(-3),[29981,-5000,-6000])
 for(const r of history){
  assert.equal(r.time,4200)
  assert.deepEqual(r.path.slice(0,3),[0,132,0])
  assert.ok(r.path.some((value,i)=>i%3===1&&value>300))
  assert.ok(JSON.stringify(r).length<1000)
 }
 throwOnce(restored,8,-1)
 assert.deepEqual(reload(restored.valleyLog),history)
})
test('a rail strike before the first sample still has a two-point valley path',()=>{
 const p={}
 record(p,{valley:true,angle:-35,speed0:10,hit:'rail',x:.18,y:1.2,z:.01,t:.02})
 assert.deepEqual(reload(p.valleyLog[0].path),[0,132,0,18,120,1])
 assert.equal(p.log,undefined)
})
test('steering, stalls and rising air belong to one valley flight and leave older logs intact',()=>{
 const legacy={hit:'water',contact:[12133,-3300,500],time:1234,path:[0,132,0,12133,-3300,500]}
 const p={valleyLog:[reload(legacy)]}
 valleyThrow(p,'water',1,{piloted:true,turnTime:6.32,buffet:.53,lifted:11.22,cores:2})
 const restored=reload(p)
 const [r,old]=restored.valleyLog
 assert.deepEqual(old,legacy)
 assert.deepEqual([r.piloted,r.turnTime,r.buffet,r.lifted,r.cores],[true,632,53,112,2])
 assert.ok(JSON.stringify(r).length<1000)
 valleyThrow(restored,'meadow',-1,{lifted:3.75})
 const free=restored.valleyLog[0]
 assert.deepEqual([free.piloted,free.turnTime,free.buffet,free.lifted,free.cores],[false,0,0,38,0])
 assert.equal(restored.valleyLog[1],r)
 throwOnce(restored,8,0)
 assert.equal(restored.log[0].piloted,undefined)
})

test('a Valley trace keeps the roll directions and just the updrafts entered by that throw',()=>{
 const p={}
 valleyThrow(p,'water',1,{piloted:true,rolls:3,rollSides:3,cores:2,pilot:{visited:5}})
 valleyThrow(p,'trees',-1,{piloted:true,rolls:1,rollSides:1,cores:0,pilot:{visited:0}})
 const [last,prior]=reload(p.valleyLog)
 assert.deepEqual([last.rolls,last.rollSides,last.cores,last.visited],[1,1,0,undefined])
 assert.deepEqual([prior.rolls,prior.rollSides,prior.cores,prior.visited],[3,3,2,5])
 for(const r of [last,prior])assert.ok(JSON.stringify(r).length<1000)
})

test('trace thinning preserves a short bank near the end of a long glide',()=>{
 const p={},f={valley:true,angle:0,speed0:8}
 for(let i=0;i<360;i++){
  Object.assign(f,{x:i*.5,y:1.32-i/12,t:i*.13,z:Math.max(0,1-Math.abs(i-323)/4)*2.3})
  sample(f)
 }
 f.hit='trees'
 record(p,f)
 const [r]=p.valleyLog
 assert.ok(r.path.length<=33*3)
 assert.ok(r.path.some((v,i)=>i%3===2&&v===230))
 assert.deepEqual(reload(r.path.slice(-3)),reload(r.contact))
})
