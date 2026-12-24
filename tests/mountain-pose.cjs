// node --test tests/mountain-pose.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function rig(s={}){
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
  c.advance(dt,s,a)
  for(const value of Object.values(c.now))assert.ok(Number.isFinite(value))
 }
 return {a,c,tick,window}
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

test('an idle chin scratch yields to the next step and never reaches for an empty pack',()=>{
 for(const mode of ['normal','calm','away']){
  const {tick,c}=rig({calm:mode==='calm'})
  for(let i=0;i<265;i++)tick({pup:{out:mode==='away'}})
  if(mode==='normal')assert.ok(c.now.cx< -9)
  else assert.ok(c.now.cx> -4)
  for(let i=0;i<12;i++)tick({vx:285})
  assert.ok(c.now.cx> -4)
  assert.equal(Math.max(c.now.ay,c.now.by),0)
 }
})

test('still air and shelter relax the stance, exposed ice braces both feet',()=>{
 for(const room of ['lanternwood','weepingstair','sleepingstones','starhollow','windward','crown']){
  const {tick,c}=rig({room})
  for(let i=0;i<30;i++)tick({wind:1.1})
  assert.equal(c.now.lean,0)
  if(room!=='windward')continue
  for(let i=0;i<15;i++)tick({crosswind:1})
  assert.ok(c.now.lean>.14)
  assert.equal(Math.max(c.now.ay,c.now.by),0)
  for(let i=0;i<15;i++)tick({crosswind:0})
  assert.ok(Math.abs(c.now.lean)<.01)
 }
})

test('the chin scratch waits for the dog to settle after returning to the pack',()=>{
 const {tick,c}=rig({room:'starhollow'})
 for(let i=0;i<255;i++)tick({pup:{out:true}})
 for(let i=0;i<15;i++)tick({pup:null})
 assert.ok(c.now.cx> -4)
 for(let i=0;i<250;i++)tick()
 assert.ok(c.now.cx< -9)
})

test('the climber follows the dog’s gaze, then looks back at the route',()=>{
 const {window,c,tick}=rig({room:'lanternwood'})
 window.LanternwoodScene={interest:{x:200,y:295}}
 for(let i=0;i<25;i++)tick()
 assert.ok(c.now.nod<-.2)
 window.LanternwoodScene.interest=null
 for(let i=0;i<80;i++)tick()
 assert.ok(Math.abs(c.now.nod)<.1)
})

test('the pup shakes off the falls on landing, once, unless reduced motion is on',()=>{
 const {window,a}=rig()
 const pup=window.ClimberPup,s={room:'weepingstair'}
 function sample(mode,wet=false){
  a.mode=mode;a.wet=wet
  let count=0
  for(let i=0;i<60;i++){
   a.clock+=1/60
   if(pup.advance(1/60,s,a).flick)count++
  }
  return count
 }
 assert.equal(sample('hang',true),0)
 assert.equal(sample('air'),0)
 assert.ok(sample('ground')>0)
 assert.equal(sample('ground'),0)
 sample('hang',true)
 pup.begin()
 assert.equal(sample('ground'),0)
 s.calm=true
 sample('hang',true)
 assert.equal(sample('ground'),0)
})
