// node --test tests/fishing.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function model(roll=.42){
 const window={}
 const MathStub=Object.create(Math)
 MathStub.random=()=>roll
 const ValleyDay={at:()=>({cold:0,still:0,heat:0,fog:0,storm:0,dew:0})}
 runInNewContext(readFileSync(join(__dirname,'../js/fishing.js'),'utf8'),{window,Math:MathStub,ValleyDay})
 return window.CedarFish
}
const {rise,present}=model()
const lake=()=>({elapsed:0,minute:750,rain:0,fishing:{bait:0,depth:0},discover:{},birding:{}})
function find(s,deep=false,accept=()=>true){
 for(let i=0;i<180;i++,s.elapsed++){
  const a=rise(s,deep)
  if(a&&a.left>=6&&accept(a))return a
 }
 assert.fail('No suitable fishing opportunity in three minutes')
}

for(const deep of [false,true]){
 test((deep?'Boat':'Dock')+' feeding windows are brief, separated and reachable at each depth',()=>{
  const s=lake(),bands=new Set()
  let active=0,last=null,ended,windows=0
  for(s.elapsed=0;s.elapsed<900;s.elapsed+=.25){
   const a=rise(s,deep)
   if(!a)continue
   if(a.turn!==last){
    const start=s.elapsed-a.age
    if(ended!=null)assert.ok(start-ended>5&&start-ended<27)
    ended=s.elapsed+a.left
    assert.ok(a.age+a.left>=9&&a.age+a.left<=13)
    assert.ok(a.x>=.10&&a.x<=.9&&a.r>=.072&&a.r<=1)
    if(!deep)assert.ok(Math.abs(a.x-.285)>.108||Math.abs(a.r-.31)>.22,'clear of the key')
    bands.add(a.r<.37?'near':a.r>.81?'far':'middle')
    windows++
    last=a.turn
   }
   active+=.25
  }
  assert.ok(active>900*.33&&active<900*.48)
  assert.ok(windows>26&&windows<40)
  assert.equal(bands.size,3)
 })
 test((deep?'Boat':'Dock')+' rejects off-target casts, allows retries and remembers a fished rise',()=>{
  for(const ratio of [390/844,16/9,844/390]){
   const s=lake(),a=find(s,deep)
   assert.equal(present(s,deep,a.x+.103,a.r,ratio),null)
   assert.equal(present(s,deep,a.x,a.r+.117,ratio),null)
   assert.deepEqual(rise(s,deep),a)
   s.elapsed+=a.left-.01
   const hit=present(s,deep,a.x+.012,a.r-.029,ratio)
   assert.ok(hit?.f&&Number.isFinite(hit.delay),'last moment still counts')
   const reload=JSON.parse(JSON.stringify(s))
   assert.equal(rise(reload,deep),null)
   assert.equal(present(reload,deep,a.x,a.r,ratio),null)
   assert.notEqual(find(reload,deep).turn,a.turn)
  }
 })
}

test('quiet water never produces a random bite, even with the right bait',()=>{
 const s=lake()
 for(let i=0;i<300;i++,s.elapsed++){
  if(rise(s))continue
  for(const bait of [0,1,2]){
   s.fishing.bait=bait
   assert.equal(present(s,false,.52,.53),null)
  }
 }
})

test('a centered cast improves size and strike time for the same fish',()=>{
 const s=lake(),a=find(s),other=structuredClone(s)
 const {present}=model(.001)
 const center=present(s,false,a.x,a.r),edge=present(other,false,a.x+.035,a.r)
 assert.equal(center.f.id,edge.f.id)
 assert.ok(center.delay<edge.delay&&center.cm>edge.cm)
})

test('photographed dives produce local, temporary schools and a journal link on the catch',()=>{
 const s=lake()
 s.birding={diveBy:'kingfisher',diveUntil:240,diveAt:.74}
 const a=find(s)
 assert.equal(a.x,.74)
 assert.equal(a.bird,'kingfisher')
 assert.equal(present(s,false,.29,a.r),null)
 assert.equal(present(s,false,a.x,a.r).bird,'kingfisher')
 assert.equal(rise(s),null)
 s.elapsed=241
 assert.equal(find(s).bird,undefined)
})

test('a clear night glimmer requires a targeted shallow spinner, and deep worms can still find sturgeon',()=>{
 for(const deep of [false,true]){
  const s=lake()
  s.minute=1240
  const a=find(s,deep,a=>a.blue)
  assert.ok(a.r>.81)
  const rain={...s,rain:.5}
  assert.equal(rise(rain,deep).blue,false)
  const worm=structuredClone(s)
  worm.fishing.depth=2
  const highRoll=model(.99999)
  assert.equal(highRoll.present(worm,deep,a.x,a.r).f.id,'sturgeon')
  s.fishing.bait=1
  assert.equal(present(s,deep,a.x+.18,a.r),null)
  assert.equal(present(s,deep,a.x,a.r).f.id,'lantern')
 }
})
