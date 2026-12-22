const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(d={}){
 const world={};world.window=world
 runInNewContext(readFileSync(join(__dirname,'../js/nursery.js'),'utf8'),world)
 return {N:world.Nursery,d}
}
const plain=x=>JSON.parse(JSON.stringify(x))
const grow=(N,d,i,lamp,wet=.6,nights=4)=>{
 const pot=d.nursery.pots[i]
 pot.stems=[]
 for(let j=0;j<nights;j++){pot.lamp=lamp(j,N.tip(pot.stems));pot.wet=wet;N.settle(d,pot.day+1)}
 pot.seen=pot.stems.length
 return pot
}

test('one watered night opens the first flower and a dry pot waits',()=>{
 const {N,d}=setup()
 N.settle(d,1);N.settle(d,9)
 assert.deepEqual(plain(d.nursery.pots.map(p=>p.stems.length)),[3,2,1])
 assert.ok(!d.blooms)
 d.nursery.pots[0].wet=.5
 assert.equal(N.stirring(d,10),true)
 N.settle(d,10)
 assert.equal(d.blooms,1)
 assert.deepEqual(plain(d.nursery.pots.map(p=>p.stems.length)),[4,2,1])
})

test('a month away uses one drink and never harms the plant',()=>{
 const {N,d}=setup()
 N.book(d,1)
 const pot=d.nursery.pots[2];pot.wet=1
 N.settle(d,31)
 const after=plain(pot.stems)
 assert.ok(after.length>=3&&after.length<=4)
 assert.ok(after.every(n=>n.l>0))
 N.settle(d,61)
 assert.deepEqual(plain(pot.stems),after)
})

test('bells follow the lamp, irises lean and the lotus turns away',()=>{
 const {N,d}=setup();N.book(d,1)
 const lean=[0,1,2].map(i=>N.tip(grow(N,d,i,()=>[100,-150],i===2?.8:.6).stems)[0])
 assert.ok(lean[0]>lean[1]&&lean[1]>8)
 assert.ok(lean[2]<-20)
 const other=N.tip(grow(N,d,0,()=>[-100,-150]).stems)[0]
 assert.ok(Math.abs(other+lean[0])<1)
})

test('moving the lamp each evening leaves a zigzag',()=>{
 const {N,d}=setup();N.book(d,1)
 const s=grow(N,d,0,j=>[j%2?-110:110,-120]).stems
 for(let j=1;j<4;j++)assert.ok((s[j].a-s[j-1].a)*(j%2?-1:1)>.2)
})

test('distance and water show in the growth, and every plant still flowers',()=>{
 const {N,d}=setup();N.book(d,1)
 const good=plain(grow(N,d,0,(j,[x,y])=>[x+10,y-90]).stems)
 const singed=plain(grow(N,d,0,(j,[x,y])=>[x+10,y-20]).stems)
 const reaching=plain(grow(N,d,0,(j,[x,y])=>[x+10,y-190]).stems)
 const soaked=plain(grow(N,d,0,(j,[x,y])=>[x+10,y-90],1).stems)
 const all=(s,f)=>assert.ok(s.every(n=>n.f===f),f)
 all(good,'good');all(singed,'scorch');all(reaching,'stretch');all(soaked,'soaked')
 assert.ok(singed[1].l<good[1].l&&reaching[1].l>good[1].l)
 for(const s of [good,singed,reaching,soaked])assert.equal(N.flowering({stems:s}),true)
 all(plain(grow(N,d,2,(j,[x,y])=>[x,y-90],.3).stems),'thirsty')
})

test('stems stay under the glass for any lamp position',()=>{
 const {N,d}=setup();N.book(d,1)
 for(let i=0;i<3;i++)for(let n=0;n<60;n++){
  const p=grow(N,d,i,j=>[Math.sin(n*7+j*(n%3))*112,-30-Math.abs(Math.cos(n*5+j))*140],.3+n%7/10)
  for(let j=1;j<=4;j++){
   const [x,y]=N.tip(p.stems.slice(0,j))
   assert.ok(Math.abs(x)<=125&&y>-160&&y<8,[i,n,j,x,y].join())
  }
 }
})

test('taking a flower home keeps its shape and leaves a seed',()=>{
 const {N,d}=setup();N.book(d,1)
 grow(N,d,0,()=>[100,-150])
 const shape=plain(d.nursery.pots[0].stems)
 assert.equal(N.takeHome(d,1,5),null)
 assert.ok(N.takeHome(d,0,5))
 assert.equal(N.takeHome(d,0,5),null)
 const saved=plain(d)
 assert.deepEqual(saved.nursery.shelf[saved.glassPot].stems,shape)
 assert.equal(saved.nursery.pots[0].stems.length,0)
 assert.equal(saved.blooms&1,1)
})

test('neighbours in flower pass on a colour and a lone plant breeds true',()=>{
 const {N,d}=setup();N.book(d,1)
 grow(N,d,0,()=>[80,-150]);grow(N,d,2,()=>[80,-150],.8)
 assert.equal(N.suitor(d,0),2)
 N.takeHome(d,0,9)
 assert.equal(d.nursery.pots[0].tint,2)
 grow(N,d,0,()=>[80,-150])
 assert.equal(N.suitor(d,0),-1)
 N.takeHome(d,0,20)
 assert.equal(d.nursery.pots[0].tint,2)
})

test('older saves keep their blooms and the flower on the counter',()=>{
 const {N,d}=setup({blooms:6,glassPot:2,glassSeed:1,cloche:[[0,0],[4,1],[5,4]]})
 assert.equal(N.shelf(d).length,2)
 assert.equal(N.shelf(d)[d.glassPot].i,2)
 assert.equal(d.blooms,6)
 const once=JSON.stringify(d);N.book(d,4)
 assert.equal(JSON.stringify(d),once)
 assert.equal(N.shelf({}).length,0)
})
