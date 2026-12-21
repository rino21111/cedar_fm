const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
for(const file of ['clay-wheel','pottery-home','ceramics']){
 runInNewContext(readFileSync(join(__dirname,'../js',file+'.js'),'utf8'),{window})
}
const {start,adopt,model:{material,press,advance,offset,addWater}}=window.ClayWheel
const {blank,seat}=window.Ceramics.model
const lump=(body=1,kind='mug')=>start({...blank(kind),seed:7142},body)
function hand(c,kind,x,y,w,h,t,speed=.58,fps=50){
 const a=press(c,kind,{x,y},x<480?-1:1)
 const n=Math.round(fps*t)
 const box=()=>{
  const base=355-c.form[11]*.3
  return {cx:480+c.dx*Math.cos(c.angle)+c.dz*Math.sin(c.angle),base,top:base-c.h}
 }
 for(let i=1;i<=n;i++)advance(c,a,{x:x+w*i/n,y:y+h*i/n},t/n,speed,box)
 assert.ok(Math.abs(material(c)-c.mass)<.01,'a hand cannot create or discard clay')
 assert.ok(c.depth>=0&&c.depth<c.h&&c.wall.every(v=>v>0))
 return c
}
function open(c,center=true){
 if(center)hand(c,'center',542,300,-18,0,1.85)
 hand(c,'open',480,255,0,56,1)
 hand(c,'open',480,255,56,0,.91)
 return c
}
const spread=a=>Math.max(...a)-Math.min(...a)
test('the choice of vessel sets the lump weight, not a finished outline',()=>{
 for(const k of ['mug','dog','planter','fruit','dripper','vase']){
  const c=lump(1,k)
  assert.equal(c.open,0)
  assert.equal(c.depth,0)
  assert.notDeepEqual(c.form,blank(k).form)
  assert.ok(offset(c)>10)
  assert.deepEqual(c.form,c.wall)
  assert.equal(c.relief.length,384)
 }
})
test('the off-center well is still uneven after the wire frees it',()=>{
 const lopsided=open(lump(),false),even=open(lump())
 assert.ok(offset(even)<1.6)
 assert.ok(spread(even.bias)<spread(lopsided.bias)/4)
 lopsided.dx=lopsided.dz=0
 assert.ok(spread(lopsided.bias)>12)
 const before=JSON.stringify(lopsided.relief)
 advance(lopsided,null,null,4,.87)
 assert.equal(JSON.stringify(lopsided.relief),before)
})
test('widening the well does not dig deeper. Forcing a thumb through leaves a drain',()=>{
 const c=open(lump())
 assert.equal(c.h-c.depth,15)
 const r=c.open
 hand(c,'open',480,256,32,0,.89)
 assert.equal(c.h-c.depth,15)
 assert.ok(c.open>r)
 hand(c,'open',480,256,0,92,.74)
 assert.equal(c.pierced,true)
 addWater(c);addWater(c)
 assert.equal(c.pool,0,'water drains through a punctured floor')
 const s={discover:{pottery:{cups:[],home:[],using:{},pick:-1}}}
 c.stage='fired'
 seat(s.discover.pottery,0,c)
 assert.equal(window.Ceramics.fitted(s,'pencil'),c)
 assert.equal(window.Ceramics.selected(s),null)
 seat(s.discover.pottery,0,blank('fruit'))
 assert.equal(s.discover.pottery.using.pencil,undefined)
})
test('a steady pass makes height and a fast yank leaves a local high point',()=>{
 const steady=open(lump()),fast=JSON.parse(JSON.stringify(steady))
 const before=steady.wall[4]
 hand(steady,'wall',554,320,3,-92,1.4)
 hand(fast,'wall',554,320,3,-92,.18)
 assert.ok(steady.h>fast.h+15)
 assert.ok(steady.wall[4]<before)
 assert.ok(spread(steady.rim)<spread(fast.rim))
 const raised=spread(fast.rim)
 hand(fast,'sponge',506,253,0,0,2)
 assert.ok(spread(fast.rim)<raised)
})
test('porcelain yields faster, but lifting a waterlogged wall can fold the shoulder',()=>{
 const red=open(lump(0)),white=open(lump(2))
 hand(white,'wall',555,319,0,-79,1.2)
 hand(red,'wall',555,319,0,-79,1.2)
 assert.ok(white.h>red.h)
 for(let i=0;i<4;i++)addWater(white)
 hand(white,'wall',560,322,14,-90,1,1)
 assert.ok(white.slumped)
 const pool=white.pool
 hand(white,'sponge',510,145,0,0,1)
 assert.ok(white.pool<pool)
})
test('dry drag can tear the clay. Wetting fingers afterwards cannot undo it',()=>{
 const pot=open(lump())
 pot.water=0
 hand(pot,'wall',567,318,0,-22,4.3,.8)
 assert.ok(pot.crack>=.55)
 assert.ok(Number.isFinite(pot.tearTurn))
 addWater(pot)
 assert.ok(pot.crack>=.55)
})
test('real elapsed time governs pulls and a reload can resume the next pass',()=>{
 const a=open(lump()),b=JSON.parse(JSON.stringify(a))
 hand(a,'wall',563,315,-7,-85,1,.55,30)
 hand(b,'wall',563,315,-7,-85,1,.55,90)
 assert.ok(Math.abs(a.h-b.h)<1)
 assert.ok(Math.abs(a.open-b.open)<1)
 assert.ok(Math.abs(a.water-b.water)<.01)
})
test('legacy work adopts the existing shape, holes, handle and painted marks',()=>{
 const pot=blank('mug')
 pot.grip={reach:45,bend:.11}
 pot.marks=[{ink:1,w:6,d:[86,100,95,55]}]
 const shape=pot.form.slice()
 adopt(pot,156)
 assert.deepEqual(pot.form,shape)
 assert.equal(pot.grip.reach,45)
 assert.equal(pot.marks[0].d[1],100)
 assert.equal(pot.h,156)
 hand(pot,'wall',546,314,25,-13,1)
})
