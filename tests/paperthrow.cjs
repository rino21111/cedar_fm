const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/paperthrow.js'),'utf8'),{window})
const {measure,deck}=window.PaperThrow

// Coordinates are in fractions of one arm extension. The input samples
// use browser pixels and millisecond timestamps, including pointer-up.
function gesture(read,reach,ms,{arc=()=>0,span=320,n=15,delay=0,progress=t=>t,stunt=false}={}){
 const pts=Array.from({length:n+1},(_,i)=>{
  const u=progress(i/n)
  return {x:120+reach*u*span,y:236-arc(u)*span,t:421+ms*i/n}
 })
 if(delay)pts.push({...pts[n],t:pts[n].t+delay})
 return read(pts,span,stunt)
}
const swipe=(...args)=>gesture(measure,...args)
const deckSwipe=(...args)=>gesture(deck,...args)

test('valley power follows the speed of the forward stroke',()=>{
 const targets=[.22,.3,.4,.6,1]
 for(const power of targets){
  const shoot=ms=>swipe((.22+power*4.96)*ms/1000,ms).power
  assert.ok(Math.abs(shoot(180)-power)<.001)
  assert.ok(Math.abs(shoot(80)-shoot(280))<.001)
 }
 assert.equal(swipe(.37,70).power,1)
 assert.ok(swipe(.7,180).power>swipe(.7,420).power+.39)
})

test('valley momentum survives changes to screen size, sample density and lift-off delay',()=>{
 const ref=swipe(.70,222)
 for(const span of [145,260,366])for(const n of [1,5,14,31,80]){
  const release=swipe(.70,222,{span,n,arc:t=>t*.34,delay:61})
  assert.ok(Math.abs(release.power-ref.power)<.005)
  assert.deepEqual(Object.keys(release).sort(),['power','speed','valid'])
 }
})

test('in the valley, curves, jitter and lateral movement cannot aim or spin the plane',()=>{
 for(const sign of [-1,1])for(const n of [5,12,24,90]){
  const arc=t=>sign*.85*Math.max(t-.62,0)
  const ordinary=swipe(.72,180,{n})
  assert.deepEqual(swipe(.72,180,{arc,n}),ordinary)
  assert.deepEqual(swipe(.72,180,{n,arc:t=>Math.sin(t*41)/160}),ordinary)
 }
 const test=xs=>measure(xs.map((x,i)=>({x,t:i*30})),320)
 assert.ok(test([0,80,150,147]).valid)
 assert.equal(test([0,80,150,121]).valid,false)
})

test('a short coast carries the driving stroke, but a hold dissipates the momentum',()=>{
 const power=ms=>swipe(.43,106,{delay:ms}).power
 assert.ok(Math.abs(power(66)-power(0))<1e-8)
 assert.ok(power(145)<power(0)*.5)
 assert.equal(power(200),0)
})

for(const [mode,read] of [['valley',measure],['deck',deck]]){
 const swipe=(...args)=>gesture(read,...args)
 test(mode+' – acceleration at release matters, a stopped hand cancels and a new windup starts fresh',()=>{
  const smooth=swipe(.72,230)
  const snap=swipe(.72,230,{progress:t=>t*t})
  const checked=swipe(.72,230,{progress:t=>1-(1-t)**2})
  assert.ok(snap.power>smooth.power+.1)
  assert.ok(checked.power<smooth.power-.15)
  assert.equal(swipe(.72,230,{delay:230}).valid,false)
  const last=[{x:0,y:0,t:420},{x:70,y:-14,t:500},{x:110,y:-22,t:540}]
  const retry=[{x:0,y:-50,t:0},{x:200,y:-11,t:150},...last]
  assert.deepEqual(read(retry,320),read(last,320))
 })

 test(mode+' – a backswing is optional and incomplete gestures or invalid samples never launch',()=>{
  const pts=[{x:0,y:0,t:0},{x:50,y:0,t:60},{x:100,y:0,t:120}]
  const plain=read(pts,220)
  const windup=read([{x:72,y:22,t:-90},...pts],220)
  assert.deepEqual(plain,windup)
  const slowPull=Array.from({length:140},(_,i)=>({x:140-i,y:12,t:4*i}))
  const snap=[{x:0,y:12,t:560},{x:45,y:12,t:592},{x:90,y:12,t:624}]
  assert.deepEqual(read([...slowPull,...snap],320),read(snap,320))
  for(const bad of [[],pts.slice(0,1),[null,{x:0,y:0,t:0},{x:NaN,y:0,t:12}]]){
   assert.equal(read(bad,220).valid,false)
  }
  assert.equal(read(pts,0).valid,false)
  assert.equal(swipe(.03,100).valid,false)
  assert.equal(swipe(-.8,170).valid,false)
  const sparse=read(pts.map(p=>({...p,t:12})),220)
  assert.ok(sparse.valid&&Number.isFinite(sparse.power))
 })
}

const flick=t=>.68*Math.max(t-.72,0)

test('deck and basket power retain their original speed calibration',()=>{
 const targets=[.22,.3,.4,.6,1]
 for(const power of targets){
  const shoot=ms=>deckSwipe((.22+power*4.12)*ms/1000,ms).power
  assert.ok(Math.abs(shoot(180)-power)<.001)
  assert.ok(Math.abs(shoot(80)-shoot(280))<.001)
 }
 assert.equal(deckSwipe(.35,70).power,1)
 assert.ok(deckSwipe(.7,180).power>deckSwipe(.7,420).power+.4)
})

test('deck and basket angles are consistent across screen sizes, sampling rates and lift-off delays',()=>{
 const arc=t=>t*.14
 const ref=deckSwipe(.70,222,{arc})
 assert.ok(Math.abs(ref.angle-Math.atan(.2)*180/Math.PI)<.01)
 for(const span of [145,260,366])for(const n of [1,5,14,31,80]){
  const release=deckSwipe(.70,222,{span,n,arc,delay:61})
  assert.ok(Math.abs(release.power-ref.power)<.005)
  assert.ok(Math.abs(release.angle-ref.angle)<.01)
  assert.equal(release.hook,0)
 }
})

test('a late change in direction aims ordinary paper and a deliberate curl rolls stunt wings',()=>{
 for(const sign of [-1,1])for(const n of [5,12,24,90]){
  const arc=t=>sign*flick(t)
  const ordinary=deckSwipe(.72,180,{arc,n})
  const stunt=deckSwipe(.72,180,{arc,n,stunt:true})
  assert.equal(ordinary.hook,0)
  assert.ok(ordinary.angle*sign>stunt.angle*sign)
  assert.ok(stunt.hook*sign>.9)
  assert.equal(deckSwipe(.72,180,{arc:t=>sign*t*flick(1),n,stunt:true}).hook,0)
 }
})

test('deck throws tolerate finger jitter and small lift-off reversals',()=>{
 const jitter=deckSwipe(.6,170,{span:160,n:34,arc:t=>Math.sin(t*41)/160})
 assert.ok(jitter.valid&&Math.abs(jitter.angle)<3)
 assert.equal(jitter.hook,0)
 assert.ok(deck([0,80,150,147].map((x,i)=>({x,y:0,t:i*30})),320).valid)
})

test('a diagonal changes deck speed and angle but never affects valley launch',()=>{
 const up=t=>t*.5,down=t=>-t*.5
 const level=deckSwipe(.5,220),dive=deckSwipe(.5,220,{arc:down}),climb=deckSwipe(.5,220,{arc:up})
 assert.equal(climb.angle,40)
 assert.equal(dive.angle,-26)
 assert.ok(Math.abs(climb.speed-Math.SQRT2*level.speed)<1e-8)
 assert.equal(climb.power,dive.power)
 assert.deepEqual(swipe(.5,220,{arc:up}),swipe(.5,220))
 const axial=[{x:0,t:0},{x:88,t:33}]
 assert.ok(measure(axial,320).valid)
 assert.equal(deck(axial,320).valid,false)
 assert.equal(deckSwipe(.2,105,{arc:t=>t*.8}).valid,false)
})

test('the grip follows a backswing, has weight and settles without overshooting',()=>{
 const {grip,carry}=window.PaperThrow
 const light=grip({weight:.78}),heavy=grip({weight:1.16})
 for(const hand of [light,heavy])carry(hand,1/30,-.55,20,-.3)
 assert.ok(heavy.x>light.x&&heavy.x<0)
 assert.ok(heavy.y>0&&heavy.y<light.y)
 assert.ok(heavy.roll<0&&heavy.roll>light.roll)
 carry(heavy,.45,1,-42,.12)
 assert.ok(Math.abs(heavy.y+42)+Math.abs(heavy.roll-.12)<.001)
 assert.ok(heavy.x>.47&&heavy.x<=.48)
 carry(heavy,.65)
 for(const k of ['x','vx','y','vy','roll','vr'])assert.ok(Math.abs(heavy[k])<.001)
})

test('the same hand motion has the same response at 30 and 120 frames per second',()=>{
 const {grip,carry}=window.PaperThrow
 const a=grip({weight:1}),b=grip({weight:1})
 carry(a,1/30,-.63,-17,.44)
 for(let i=0;i<4;i++)carry(b,1/120,-.63,-17,.44)
 for(const key of Object.keys(a))assert.ok(Math.abs(a[key]-b[key])<1e-8)
})

test('the final stroke starts at the held pose, accelerates and always releases at full extension',()=>{
 const {grip,carry,stroke}=window.PaperThrow
 for(const pos of [-1,0,.2,.7]){
  const hand=grip({weight:1})
  carry(hand,.18,pos)
  const soft=stroke(hand,.15),snap=stroke(hand,.93)
  assert.ok(snap.duration<soft.duration)
  for(const drive of [soft,snap]){
   assert.equal(drive.at(0),hand.x)
   assert.ok(drive.at(drive.duration/2)<(hand.x+1)/2)
   assert.ok(Math.abs(drive.at(drive.duration)-1)<1e-7)
   assert.ok(Math.abs(drive.at(1)-1)<1e-7)
  }
 }
 const hand=grip({weight:1})
 const keyboard=stroke(hand,.86,true,false)
 assert.equal(keyboard.at(0),0)
 assert.ok(keyboard.at(keyboard.wind)<-.8)
 assert.ok(keyboard.at(keyboard.duration)>.99)
 assert.equal(stroke(hand,.86,true,true).wind,0)
})

const {rollTaps,isTap}=window.PaperThrow
test('a pair of taps requests one roll on the chosen side and consumes both taps',()=>{
 for(const source of ['key','mouse','touch'])for(const side of [-1,1]){
  const {tap}=rollTaps()
  assert.equal(tap(side,0,source),0)
  assert.equal(tap(side,180,source),side)
  assert.equal(tap(side,300,source),0)
  assert.equal(tap(side,620,source),side)
 }
})

test('late, opposite and mixed-device presses start fresh pairs',()=>{
 const {tap}=rollTaps()
 assert.equal(tap(1,100,'key'),0)
 assert.equal(tap(1,500,'key'),0)
 assert.equal(tap(-1,610,'key'),0)
 assert.equal(tap(-1,730,'mouse'),0)
 assert.equal(tap(-1,820,'touch'),0)
 assert.equal(tap(-1,1010,'touch'),-1)
})

test('a cancelled or malformed press cannot carry into another gesture or flight',()=>{
 const {tap,reset}=rollTaps()
 assert.equal(tap(1,40,'touch'),0)
 reset()
 assert.equal(tap(1,130,'touch'),0)
 for(const [side,time] of [[0,131],[2,132],['1',133],[1,NaN],[1,Infinity],[1,-1]]){
  assert.equal(tap(side,time,'touch'),0)
  assert.equal(tap(1,150,'touch'),0)
 }
 assert.equal(tap(1,121,'touch'),0)
 assert.equal(rollTaps().tap(1,255,'touch'),0)
})

test('pointer taps allow slight thumb jitter but reject holds and steering excursions',()=>{
 assert.ok(isTap(0,0))
 assert.ok(isTap(195,Math.hypot(7,8)))
 assert.equal(isTap(330,2),false)
 assert.equal(isTap(75,16),false)
 for(const bad of [NaN,Infinity,-1,null,undefined]){
  assert.equal(isTap(bad,0),false)
  assert.equal(isTap(0,bad),false)
 }
})

function stick(){
 return {x:120,y:400,center:400,span:70,travel:0}
}

test('Valley steering pushes the nose down moving up, and pulls it up moving down',()=>{
 const s=stick(),{steer}=window.PaperThrow
 steer(s,120,400,10)
 assert.equal(steer(s,80,328,70),-1)
 assert.ok(s.bank<0)
 assert.equal(steer(s,192,472,680),1)
 assert.equal(s.nose,1)
 assert.equal(s.bank,1)
})

test('a long dive can be held, then reversed quickly without retracing the entire screen',()=>{
 const s=stick(),{steer}=window.PaperThrow
 steer(s,120,400,0)
 steer(s,120,115,75)
 steer(s,120,117,150)
 assert.ok(s.nose<-.96)
 steer(s,120,135,2050)
 assert.equal(steer(s,120,187,2230),1)
 assert.equal(s.nose,0)
 assert.equal(steer(s,120,187,2230),0)
 assert.equal(s.travel,285)
})

test('a slow return to centre or diagonal bank does not request a loop',()=>{
 const s=stick(),{steer}=window.PaperThrow
 steer(s,120,105,0)
 steer(s,120,121,100)
 steer(s,120,149,300)
 assert.equal(steer(s,120,177,520),0)
 steer(s,120,105,800)
 assert.equal(steer(s,200,177,890),0)
})
