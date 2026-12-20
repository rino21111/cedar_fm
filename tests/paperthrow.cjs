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
function swipe(reach,ms,{arc=()=>0,span=320,n=15,delay=0,progress=t=>t}={}){
 const pts=Array.from({length:n+1},(_,i)=>{
  const u=progress(i/n)
  return {x:120+reach*u*span,y:236-arc(u)*span,t:421+ms*i/n}
 })
 if(delay)pts.push({...pts[n],t:pts[n].t+delay})
 return measure(pts,span)
}
const flick=t=>.68*Math.max(t-.72,0)

test('short controlled tosses span the basket range while a hard full stroke reaches the top',()=>{
 const taps=[swipe(.2,160),swipe(.30,150),swipe(.4,220),swipe(.5,200)]
 const targets=[.2,.34,.40,.55]
 for(const [i,f] of taps.entries()){
  assert.ok(f.valid&&Math.abs(f.power-targets[i])<.025)
  assert.equal(f.angle,0);assert.equal(f.hook,0);assert.equal(f.quality,1)
 }
 assert.equal(swipe(1,184).power,1)
 assert.ok(swipe(.8,200).power>swipe(.8,530).power+.23)
})

test('sample density, screen size and normal lift-off delay preserve direction and clean technique',()=>{
 const arc=t=>t*.14
 const ref=swipe(.70,222,{arc})
 assert.ok(ref.angle>8&&ref.angle<9)
 for(const span of [145,260,366])for(const n of [1,5,14,31,80]){
  const release=swipe(.70,222,{span,n,arc,delay:22})
  assert.ok(Math.abs(release.power-ref.power)<.005)
  assert.ok(Math.abs(release.angle-ref.angle)<.01)
  assert.equal(release.hook,0)
  assert.equal(release.quality,1)
 }
})

test('same endpoint with different timing changes power and release quality',()=>{
 const smooth=swipe(.72,230)
 const snap=swipe(.72,230,{progress:t=>t*t})
 const checked=swipe(.72,230,{progress:t=>1-(1-t)**2})
 const pause=swipe(.72,230,{delay:164})
 assert.ok(snap.power>smooth.power+.1)
 assert.ok(checked.power<smooth.power-.15&&checked.hitch>.3)
 assert.ok(pause.hitch>.95&&pause.quality<.6&&pause.power<.27)
 assert.equal(pause.hook,0)
})

test('a deliberate late wrist rotation produces a signed hook distinct from launch pitch',()=>{
 for(const sign of [-1,1])for(const n of [5,12,24,90]){
  const throwArc=swipe(.72,180,{arc:t=>sign*flick(t),n})
  const direct=swipe(.72,180,{arc:t=>sign*t*flick(1),n})
  assert.ok(Math.abs(throwArc.angle-direct.angle)<.001)
  assert.ok(throwArc.hook*sign>.94)
  assert.equal(throwArc.quality,1)
  assert.equal(direct.hook,0)
 }
 assert.ok(swipe(.72,860,{arc:flick}).hook<.3)
 assert.equal(swipe(.72,180,{arc:flick,delay:210}).hook,0)
})

test('jitter is tolerated while a wavy or retraced stroke leaves a wobble',()=>{
 const jitter=swipe(.6,170,{span:160,n:34,arc:t=>Math.sin(t*41)/160})
 assert.equal(jitter.quality,1);assert.equal(jitter.hook,0)
 const wave=swipe(.72,180,{arc:t=>.06*Math.sin(t*16)})
 assert.ok(wave.quality<.60&&wave.rough>.52)
 const retrace=measure([0,72,168,86,192,240].map((x,i)=>({x,y:0,t:i*46})),300)
 assert.equal(retrace.rough,1)
 assert.ok(retrace.quality<.25)
})

test('a backswing is optional and incomplete gestures or invalid samples never launch',()=>{
 const pts=[{x:0,y:0,t:0},{x:50,y:0,t:60},{x:100,y:0,t:120}]
 const plain=measure(pts,220)
 const windup=measure([{x:72,y:22,t:-90},...pts],220)
 assert.deepEqual(plain,windup)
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
