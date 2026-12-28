const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/clay-trim.js'),'utf8'),{window,handWords:t=>t,SceneRaster:{pens:()=>({})}})
const {wire,dry,shave,bore,attach,weld,bisque,drawMark}=window.ClayTrim.model
const save=c=>JSON.parse(JSON.stringify(c))
function leather(kind='mug',floor=16,skew=0){
 const c={kind,stage:'wet',h:120,depth:120-floor,body:1,open:64,
  form:Array(12).fill(75),wall:Array(12).fill(11),relief:Array(384).fill(0),rim:Array(32).fill(0),
  water:.5,pool:.06}
 wire(c,.34,skew)
 const picked=save(c)
 wire(picked,1,skew)
 dry(picked)
 return picked
}
test('the wire leaves its cut in the foot, even across a save',()=>{
 const a=leather(),b=leather('mug',16,1)
 assert.equal(a.stage,'leather')
 assert.ok(a.floor>b.floor&&a.floor<16)
 assert.ok(a.form[0]<75&&a.wall[0]<11)
 const first=save(b)
 dry(b)
 assert.deepEqual(save(b),first)
})
test('the loop follows the rotating clay and can cut through the floor',()=>{
 const c=leather('mug',6)
 for(let i=0;i<6;i++)shave(c,.52,Math.PI/2,1/48)
 assert.ok(c.trim.cuts[10*32+8]>0)
 assert.equal(c.trim.cuts[10*32+24],0)
 assert.equal(c.trim.cuts[3*32+8],0)
 const resumed=save(c)
 for(let i=0;i<110;i++)shave(resumed,.52,Math.PI/2,1/48)
 assert.equal(resumed.floor,0)
 assert.ok(resumed.pierced)
 assert.ok(resumed.breach[0]>30&&resumed.breach[1]<1)
 const breach=save(resumed.breach)
 for(let i=0;i<110;i++)shave(resumed,.25,0,1/48)
 assert.deepEqual(save(resumed.breach),breach)
 bisque(resumed)
 assert.ok(resumed.notes.some(n=>/through/.test(n)))
})
test('skimming the interior leaves the support wide, grinding the edge narrows it',()=>{
 const a=leather(),b=leather()
 const turn=(c,r)=>{for(let i=0;i<220;i++)shave(c,r,i*4.6/48,1/48)}
 turn(a,.35);turn(b,.92)
 assert.ok(a.footR>b.footR&&b.footH>a.footH)
 assert.ok(a.floor<a.trim.stock&&a.floor>4)
 assert.ok(!a.pierced&&!b.pierced)
})
test('offset drains stay in the clay, with room between bores',()=>{
 const cone=leather('dripper'),pot=leather('planter')
 assert.ok(bore(cone,5,-4))
 assert.ok(!bore(cone,0,0))
 assert.deepEqual(save(cone.holes),[[5,-4]])
 assert.ok(!bore(pot,78,0))
 assert.ok(bore(pot,14,2))
 assert.ok(!bore(pot,11,5))
 assert.ok(bore(pot,-12,2))
})
test('both handle joins have to hold. Firing twice cannot rescue one',()=>{
 const a=leather(),b=leather(),d=leather()
 for(const c of [a,b,d])attach(c,56,.03,24)
 weld(a,0,1)
 weld(b,0,1);weld(b,1,1)
 weld(d,0,1);weld(d,1,.32)
 for(const c of [a,b,d])bisque(c)
 assert.equal(a.grip,undefined)
 assert.equal(a.lostHandle,true)
 assert.ok(b.grip.bond>.6)
 assert.ok(d.grip.bond<.35&&d.grip.bond>.09)
 const before=save(a);bisque(a)
 assert.deepEqual(save(a),before)
})
test('a heavy uneven floor can split while the same wall around a lighter base holds',()=>{
 const stable=leather(),heavy=leather('mug',41)
 bisque(stable);bisque(heavy)
 assert.ok(!stable.crack)
 assert.ok(heavy.crack>.5)
})
test('a reusable seal preserves separate strokes at a bounded size',()=>{
 const top={x:16,y:6},left={x:7,y:23},right={x:25,y:23}
 const stroke=drawMark(null,top,left)
 assert.equal(stroke.length,171)
 const mark=drawMark(stroke,top,right)
 assert.notEqual(mark,stroke)
 assert.equal(mark,drawMark(mark,left,top))
 assert.equal(mark,drawMark(mark,{x:0,y:1},{x:0,y:3}))
})
test('a weak sector in an otherwise thick wall survives shrinkage and can crack',()=>{
 const c={stage:'wet',body:1,h:126,depth:112,open:77,form:Array(12).fill(80),
  wall:Array(12).fill(6),bias:Array(32).fill(0),relief:Array(384).fill(0),
  rim:Array(32).fill(0),water:.5,pool:0}
 c.bias[3]=-4.8
 wire(c,1,0);dry(c)
 assert.ok(c.bias[3]>-4.8&&c.bias[3]<-4)
 bisque(c)
 assert.ok(c.crack>.2&&c.notes.some(n=>/thin place/.test(n)))
})
test('flipping a finished mug recovers the cuts from a compact, shrinkable imprint',()=>{
 const c=leather(),{pack,unpack}=window.ClayTrim.model
 assert.equal(pack(c.trim).length,30)
 for(let i=0;i<220;i++)shave(c,.32+.2*Math.sin(i/83),i*4.6/48,1/48)
 bisque(c)
 assert.ok(c.footprint.length<=640)
 const actual=save(c.trim.cuts)
 delete c.trim
 c.floor*=.9;c.cutDepth*=.9
 const {cuts}=unpack(save(c))
 for(let i=0;i<actual.length;i++)assert.ok(Math.abs(cuts[i]-actual[i]*.9)<.2*128)
})
test('the wheel is compacted once, only after a complete cut',()=>{
 const c={water:.6,pool:0}
 let count=0
 window.ClayWheel={finish(){count++}}
 try{
  wire(c,.1,0);wire(c,.8,0)
  assert.equal(count,0)
  wire(c,1,0);wire(c,1,0)
  assert.equal(count,1)
 }finally{delete window.ClayWheel}
})
function bench(c){
 c.angle??=0
 const buf={replaceChildren(){},setAttribute(){}}
 return window.ClayTrim.mount({
  c,state:{makerMark:'saved'},tray:buf,link:buf,canvas:buf,button:()=>buf,
  say(){},save(){},fx(){},range:{width:421}
 })
}
test('a jittery tap leaves the wheel available and a deliberate pull still commits',()=>{
 const c={form:Array(12).fill(75),water:.5,pool:0}
 const v=bench(c)
 const knob={x:311,y:303}
 v.down(knob);v.up({x:314,y:306})
 assert.equal(c.trim.travel,0)
 v.down(knob);v.up({x:311,y:315})
 assert.ok(c.trim.travel>0)
 const next=save(c),resumed=bench(next)
 resumed.down(knob);resumed.up({x:311,y:404})
 assert.equal(next.trim.phase,'dry')
})
test('drag the punch to a drain, or cancel without piercing',()=>{
 const c=leather('dripper'),v=bench(c)
 const tool={x:619,y:341},p={x:480,y:219}
 v.key({key:'p'})
 v.down(tool);v.move(p);v.cancel()
 assert.equal(c.holes?.length||0,0)
 v.down(tool);v.move(p);v.up(p)
 assert.deepEqual(save(c.holes),[[0,0]])
 v.down(tool);v.up({x:530,y:219})
 assert.equal(c.holes.length,1)
})
test('a seal commits where released, once, clear of holes, even with stray key events',()=>{
 const c=leather('planter'),v=bench(c)
 assert.ok(bore(c,0,0))
 v.key({key:'m'})
 const a={x:405,y:219},p={x:550,y:219}
 v.down(a);v.move(p);v.cancel()
 assert.ok(!c.stamp)
 v.down(a);v.up({x:480,y:219})
 assert.ok(!c.stamp)
 v.down(a);v.move(p);v.keyup({key:' '});v.key({key:'ArrowDown'})
 assert.ok(!c.stamp)
 v.up(p)
 assert.ok(c.stamp.x>30&&c.stamp.z===0)
 const saved=save(c),again=bench(saved)
 again.down(a);again.up(a)
 assert.deepEqual(saved.stamp,save(c.stamp))
})
test('a short mug does not snap a half-pulled handle onto the lower seam',()=>{
 const c=leather()
 c.h=48
 const v=bench(c)
 v.key({key:'h'})
 const start={x:548,y:300}
 v.down(start);v.up({x:569,y:300})
 assert.ok(!c.grip&&c.trim.loose)
 v.down({x:569,y:300});v.up({x:548,y:330})
 assert.ok(c.grip&&!c.trim.loose)
})
