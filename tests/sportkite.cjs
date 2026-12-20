// node --test tests/sportkite.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/sportkite.js'),'utf8'),{window})
const {fresh,launch,step,course}=window.SportKite.model
function fly(f,t,left=0,right=0,wind=.42){
 for(let i=0;i<Math.round(t*120);i++)step(f,left,right,wind,1/120)
}

test('both hands launch, matched pulls accelerate and differential tension turns',()=>{
 const a=fresh(1)
 fly(a,.8,1)
 assert.equal(a.started,false)
 fly(a,.12,1,1)
 assert.equal(a.started,true)
 const b={...a}
 fly(a,.4)
 fly(b,.4,1,1)
 assert.ok(b.y>a.y&&b.tension>a.tension)
 fly(a,.6,1,0)
 fly(b,.6,0,1)
 assert.ok(a.heading<0&&a.dx<0&&b.heading>0&&b.dx>0)
})

test('parking, dipping and recovering never award a phantom loop',()=>{
 const f=fresh(1)
 launch(f);fly(f,7);fly(f,.45,1);fly(f,.45,0,1);fly(f,5)
 assert.ok(!f.done&&f.y>.6&&f.y<1)
 assert.equal(f.moves.length,0)
 fly(f,5,-1,-1)
 assert.equal(f.done,'land')
 assert.equal(f.tricks.land,1)
})

test('opposing lobes earn an eight, repeated circles and partial turns do not',()=>{
 const loops=(t,reverse)=>{
  const f=fresh(1)
  launch(f);fly(f,1.29);fly(f,t,1);fly(f,t,reverse?0:1,reverse?1:0);fly(f,.5)
  return f.tricks
 }
 assert.deepEqual({...loops(2.1,true)},{loop:1,eight:1})
 assert.deepEqual({...loops(2.1,false)},{loop:2})
 assert.deepEqual({...loops(1.65,true)},{})
})

test('a skim requires a real traverse and a late recovery hits the grass',()=>{
 const attempt=time=>{
  const f=fresh(1)
  launch(f);fly(f,.9);fly(f,1.07,1);fly(f,time);fly(f,.6,0,1);fly(f,1)
  return f
 }
 assert.equal(attempt(.25).tricks.low,1)
 assert.equal(attempt(.04).tricks.low,undefined)
 const crash=attempt(.92)
 assert.equal(crash.done,'bump')
 assert.equal(crash.tricks.land,undefined)
})

test('the course repeats within a day and takes steering to finish',()=>{
 assert.deepEqual(course(2),course(2))
 assert.notDeepEqual(course(2),course(3))
 const f=fresh(2,true)
 launch(f);fly(f,10)
 assert.equal(f.gate,1)
 assert.equal(f.done,false)
})

test('every hoop can be reached with real pulls in still and gusty air',()=>{
 for(let day=1;day<=14;day++)for(const wind of [0,.42,1]){
  const f=fresh(day,true)
  fly(f,.15,.95,.95,wind)
  while(f.t<15&&!f.done){
   // Look a fraction of a second ahead and steer using the two lines.
   const [x,y]=f.gates[f.gate]
   const a=Math.atan2(x-f.x-f.dx*.18,y-f.y-f.dy*.18)-f.heading-.17*f.spin
   const steer=Math.max(-1,Math.min(1,2*Math.atan2(Math.sin(a),Math.cos(a))))
   fly(f,1/20,Math.max(0,-steer),Math.max(0,steer),wind)
  }
  assert.equal(f.done,'finish','day '+day+' wind '+wind)
  assert.equal(f.gate,5)
  assert.equal(f.moves.length,0)
  const timeout=f.t
  fly(f,.5)
  assert.equal(f.t,timeout)
 }
})
