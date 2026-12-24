// node --test tests/mountain-pose.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function rig(){
 const window={}
 for(const name of ['climber-pup','windward-climber']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),{window})
 }
 const c=window.WindwardClimber
 c.begin()
 const a={x:90,y:500,face:1,vx:0,vy:0,landed:9,impact:0,stride:0,mode:'ground',clock:0}
 function tick(changes={},dt=1/60){
  Object.assign(a,changes)
  a.clock+=dt
  c.advance(dt,{},a)
  for(const value of Object.values(c.now))assert.ok(Number.isFinite(value))
 }
 return {a,c,tick}
}

test('a turn mirrors the head, pack and hand without a frame at reduced width',()=>{
 const {a,c,tick}=rig()
 for(const dt of [1/120,1/60,1/30]){
  for(const face of [1,-1,1,-1]){
   tick({face},dt)
   assert.ok(Math.abs(c.hand(a).x-a.x-face*c.now.cx)<1e-6)
   assert.ok(Math.abs(c.neck(a).x-a.x-face*(c.now.hx-1.4))<1e-6)
  }
 }
})

test('keep a sole on the ground through every step and bend on impact, then recover',()=>{
 const {a,c,tick}=rig()
 for(let i=0;i<72;i++){
  tick({vx:285,stride:i*.04})
  assert.equal(Math.max(c.now.ay,c.now.by),0)
 }
 for(let i=0;i<12;i++)tick({mode:'air',vy:600,vx:0})
 const height=c.neck(a).y
 for(let i=0;i<4;i++)tick({mode:'ground',vy:0,landed:i/60,impact:1})
 assert.ok(c.neck(a).y>height+2)
 assert.equal(Math.max(c.now.ay,c.now.by),0)
 for(let i=0;i<30;i++)tick({landed:(4+i)/60})
 assert.ok(Math.abs(c.now.hip)<.1)
})

test('the lamp stays on his brow during a wall catch, the next kick and a fresh start',()=>{
 const {a,c,tick}=rig()
 for(let i=0;i<20;i++)tick({mode:'wall',wallTime:i/60,vy:42})
 const r=c.now.nod+c.now.lean*.25
 assert.ok(Math.abs(c.lamp(a).x-c.neck(a).x-2-9.6*Math.cos(r)-12.4*Math.sin(r))<1e-6)
 tick({mode:'air',face:-1,kick:1,vx:-345,vy:-585})
 assert.ok(c.lamp(a).x<a.x)
 c.begin()
 assert.equal(c.now.hip,0)
 assert.equal(c.now.lean,0)
 assert.ok(c.lamp(a).x>a.x)
})
