const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/paperthrow.js'),'utf8'),{window})
const {measure}=window.PaperThrow

// Coordinates are in fractions of one arm extension. The input samples
// use browser pixels and millisecond timestamps, including pointer-up.
function swipe(reach,ms,{arc=()=>0,span=320,n=15,delay=0,progress=t=>t,stunt=false}={}){
 const pts=Array.from({length:n+1},(_,i)=>{
  const u=progress(i/n)
  return {x:120+reach*u*span,y:236-arc(u)*span,t:421+ms*i/n}
 })
 if(delay)pts.push({...pts[n],t:pts[n].t+delay})
 return measure(pts,span,stunt)
}
const flick=t=>.68*Math.max(t-.72,0)

test('speed alone sets power, including a short fast flick and controlled basket throws',()=>{
 const targets=[.22,.3,.4,.6,1]
 for(const power of targets){
  const shoot=ms=>swipe((.22+power*4.12)*ms/1000,ms).power
  assert.ok(Math.abs(shoot(180)-power)<.001)
  assert.ok(Math.abs(shoot(80)-shoot(280))<.001)
 }
 assert.equal(swipe(.35,70).power,1)
 assert.ok(swipe(.7,180).power>swipe(.7,420).power+.4)
})

test('screen size, sample density and time to lift a finger preserve the launch vector',()=>{
 const arc=t=>t*.14
 const ref=swipe(.70,222,{arc})
 assert.ok(Math.abs(ref.angle-Math.atan(.2)*180/Math.PI)<.01)
 for(const span of [145,260,366])for(const n of [1,5,14,31,80]){
  const release=swipe(.70,222,{span,n,arc,delay:61})
  assert.ok(Math.abs(release.power-ref.power)<.005)
  assert.ok(Math.abs(release.angle-ref.angle)<.01)
  assert.equal(release.hook,0)
 }
})

test('acceleration at release matters, a stopped hand cancels and a new windup starts fresh',()=>{
 const smooth=swipe(.72,230)
 const snap=swipe(.72,230,{progress:t=>t*t})
 const checked=swipe(.72,230,{progress:t=>1-(1-t)**2})
 assert.ok(snap.power>smooth.power+.1)
 assert.ok(checked.power<smooth.power-.15)
 assert.equal(swipe(.72,230,{delay:230}).valid,false)
 const last=[{x:0,y:0,t:420},{x:70,y:-14,t:500},{x:110,y:-22,t:540}]
 const retry=[{x:0,y:-50,t:0},{x:200,y:-11,t:150},...last]
 assert.deepEqual(measure(retry,320),measure(last,320))
})

test('a late change in direction aims ordinary paper and a deliberate curl rolls stunt wings',()=>{
 for(const sign of [-1,1])for(const n of [5,12,24,90]){
  const arc=t=>sign*flick(t)
  const ordinary=swipe(.72,180,{arc,n})
  const stunt=swipe(.72,180,{arc,n,stunt:true})
  assert.equal(ordinary.hook,0)
  assert.ok(ordinary.angle*sign>stunt.angle*sign)
  assert.ok(stunt.hook*sign>.9)
  assert.equal(swipe(.72,180,{arc:t=>sign*t*flick(1),n,stunt:true}).hook,0)
 }
})

test('finger jitter and small lift-off reversals do not spoil an ordinary throw',()=>{
 const jitter=swipe(.6,170,{span:160,n:34,arc:t=>Math.sin(t*41)/160})
 assert.ok(jitter.valid&&Math.abs(jitter.angle)<3)
 assert.equal(jitter.hook,0)
 assert.ok(measure([0,80,150,147].map((x,i)=>({x,y:0,t:i*30})),320).valid)
})

test('a backswing is optional and incomplete gestures or invalid samples never launch',()=>{
 const pts=[{x:0,y:0,t:0},{x:50,y:0,t:60},{x:100,y:0,t:120}]
 const plain=measure(pts,220)
 const windup=measure([{x:72,y:22,t:-90},...pts],220)
 assert.deepEqual(plain,windup)
 const slowPull=Array.from({length:140},(_,i)=>({x:140-i,y:12,t:4*i}))
 const snap=[{x:0,y:12,t:560},{x:45,y:12,t:592},{x:90,y:12,t:624}]
 assert.deepEqual(measure([...slowPull,...snap],320),measure(snap,320))
 for(const bad of [[],pts.slice(0,1),[null,{x:0,y:0,t:0},{x:NaN,y:0,t:12}]]){
  assert.equal(measure(bad,220).valid,false)
 }
 assert.equal(measure(pts,0).valid,false)
 assert.equal(swipe(.03,100).valid,false)
 assert.equal(swipe(-.8,170).valid,false)
 const sparse=measure(pts.map(p=>({...p,t:12})),220)
 assert.ok(sparse.valid&&Number.isFinite(sparse.power))
})

test('the grip follows a backswing, has weight and settles without overshooting',()=>{
 const {grip,carry}=window.PaperThrow
 const light=grip({weight:.78}),heavy=grip({weight:1.16})
 for(const hand of [light,heavy])carry(hand,1/30,-55,20,-.3)
 assert.ok(heavy.x>light.x&&heavy.x<0)
 assert.ok(heavy.y>0&&heavy.y<light.y)
 assert.ok(heavy.roll<0)
 carry(heavy,.45,113,-42,.12)
 assert.ok(Math.abs(heavy.x-113)<.01&&Math.abs(heavy.y+42)<.01)
 carry(heavy,.65)
 assert.ok(Math.abs(heavy.x)+Math.abs(heavy.y)+Math.abs(heavy.roll)<.001)
})

test('the same hand motion has the same response at 30 and 120 frames per second',()=>{
 const {grip,carry}=window.PaperThrow
 const a=grip({weight:1}),b=grip({weight:1})
 carry(a,1/30,62,-17,.44)
 for(let i=0;i<4;i++)carry(b,1/120,62,-17,.44)
 for(const key of Object.keys(a))assert.ok(Math.abs(a[key]-b[key])<1e-8)
})
