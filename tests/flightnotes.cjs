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
