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

test('the sign belongs to a real fish before casting and a matching rig reaches it',()=>{
 const {fish}=model(),seen=new Set()
 assert.equal(new Set(fish.map(f=>f.id)).size,16)
 for(const [minute,rain] of [[750,0],[395,0],[1030,.9],[1230,0]]){
  for(const deep of [false,true]){
   for(let i=0;i<140;i++){
    const s={...lake(),elapsed:27*i+10-(deep?13:0),minute,rain}
    const a=rise(s,deep)
    assert.ok(['roll','bubbles','peck','slash'].includes(a.sign))
    const f=fish.find(f=>f.id===a.fish)
    seen.add(f.id)
    Object.assign(s.fishing,{bait:f.b,depth:f.d})
    assert.deepEqual(rise(s,deep),a)
    const hit=present(s,deep,a.x,a.r)
    assert.equal(hit.f.id,a.fish)
    assert.ok(hit.cm>=f.cm[0]&&hit.cm<=f.cm[1])
   }
  }
 }
 assert.equal(seen.size,fish.length)
})

test('each of the three rare visitors needs its conditions and its own presentation',()=>{
 for(const [id,minute,rain,deep] of [['mirror',650,0,false],['tiger',405,0,false],['ghost',720,.8,true]]){
  const s={...lake(),minute,rain}
  const a=find(s,deep,a=>a.fish===id),f=model().fish.find(f=>f.id===id)
  assert.ok(f.protected&&f.clue)
  assert.notEqual(rise({...s,minute:1245,rain:0},deep).fish,id)
  const wrong=structuredClone(s)
  wrong.fishing={bait:f.b,depth:(f.d+1)%3}
  assert.notEqual(present(wrong,deep,a.x,a.r).f.id,id)
  s.fishing={bait:f.b,depth:f.d}
  assert.equal(present(s,deep,a.x,a.r).f.id,id)
 }
})

test('motoring to a late rise preserves its species and only lets you fish that school once',()=>{
 const s=lake(),a=find(s,true)
 s.elapsed+=a.left+2
 assert.equal(rise(s,true),null)
 s.discover.anchored={rise:{...a,age:a.age+a.left+2,left:1,until:s.elapsed+7}}
 s.elapsed+=6.4
 const b=rise(s,true)
 assert.equal(b.fish,a.fish)
 assert.ok(b.age>a.age&&b.left>0&&b.left<1)
 s.elapsed+=.7
 assert.equal(rise(s,true),null)
 s.elapsed-=.7
 assert.ok(present(s,true,a.x,a.r))
 assert.equal(rise(s,true),null)
})

function fight(id,mode,fps=60,deep=true){
 const {fish,hooked,playLine}=model(.5),f=fish.find(f=>f.id===id)
 const b=hooked({f,cm:f.cm[1]*.93,quality:.89},.79,.87,deep,f.d)
 let held=true,alarm=0,result,maxLoad=0,leaps=0
 for(let i=0;i<fps*55&&!result;i++){
  if(i%Math.round(fps*.15)===0){
   if(mode!=='hold'&&mode!=='loose')held=b.load<(held?.74:.34)
   if(mode==='loose')held=false
  }
  const jump=b.jump
  result=playLine(b,1/fps,held,mode==='turn'?-b.dir:mode==='late'&&b.wrap>.12?-b.dir:0)
  if(!jump&&b.jump)leaps++
  if(!alarm&&b.load>.66)alarm=b.elapsed
  maxLoad=Math.max(maxLoad,b.load)
  assert.ok(b.x>=.115&&b.x<=.875&&Number.isFinite(b.meters))
 }
 return {result,time:b.elapsed,alarm,maxLoad,leaps}
}

test('a panfish tolerates a steady crank, larger fish telegraph the break and slack costs the catch',()=>{
 assert.equal(fight('bluegill','hold').result,'land')
 for(const id of ['pike','lake','ghost','sturgeon','kokanee','mirror']){
  const hard=fight(id,'hold')
  assert.equal(hard.result,'snap',id)
  assert.ok(hard.alarm>0&&hard.time-hard.alarm>.42,id)
  assert.equal(fight(id,'loose').result,'slack',id)
 }
})

test('turning a run lands every species at phone and desktop frame rates, even when the angler reacts late',()=>{
 for(const {id} of model().fish)for(const deep of [false,true]){
  const a=fight(id,'turn',30,deep),b=fight(id,'turn',90,deep)
  assert.equal(a.result,'land',id)
  assert.equal(b.result,'land',id)
  assert.ok(Math.abs(a.time-b.time)<6,id)
  const late=fight(id,'late',60,deep)
  assert.equal(late.result,'land',id)
  assert.ok(late.time>=b.time-.5,id)
 }
 assert.ok(fight('kokanee','late').leaps>=2)
})

test('small fish forgive a still rod, strong fish use the reeds, the log or the pier against one',()=>{
 for(const id of ['bluegill','pumpkinseed'])assert.equal(fight(id,'give').result,'land',id)
 for(const id of ['pike','catfish','tiger'])assert.match(fight(id,'give',60,false).result,/cover|under/,id)
 assert.equal(fight('sturgeon','give').result,'under')
})

test('leaning against a run turns the fish, and open water has nothing to wrap',()=>{
 const {fish,hooked,playLine}=model(.5),f=fish.find(f=>f.id==='pike')
 const run=deep=>Object.assign(hooked({f,cm:100,quality:.6},.5,.8,deep,f.d),{sprint:true,force:.8,dir:-1,turn:9,x:.14,dive:false})
 const turned=run(false)
 for(let i=0;i<90&&turned.dir<0;i++)playLine(turned,1/60,false,1)
 assert.equal(turned.dir,1)
 const wrapped=run(false),open=run(true)
 let result
 for(let i=0;i<90&&!result;i++){result=playLine(wrapped,1/60,false);assert.notEqual(playLine(open,1/60,false),'cover')}
 assert.equal(result,'cover')
})

test('a dawn rise stays the same fish across sunrise and through the cast',()=>{
 const s=lake()
 s.minute=509
 const a=find(s,false,a=>a.fish==='tiger')
 s.elapsed+=1
 s.minute=511
 const b=rise(s)
 assert.equal(b.fish,'tiger')
 assert.ok(b.age>a.age&&b.left<a.left)
 assert.notEqual(rise({...s}).fish,'tiger')
 Object.assign(s.fishing,{bait:2,depth:1})
 assert.equal(present(s,false,b.x,b.r).f.id,'tiger')
 assert.equal(present(s,false,b.x,b.r,16/9,b),null)
})

test('the two books give each fish one outcome and tolerate partial older records',()=>{
 const {catchCounts,bestRig}=model()
 assert.equal(catchCounts({n:5,kept:3,grilled:2}),'2 released · 1 kept · 2 grilled')
 assert.equal(catchCounts({n:1,grilled:1}),'0 released · 1 grilled')
 assert.equal(catchCounts({n:4}),'4 released')
 assert.equal(bestRig({day:4}),'Day 4')
 assert.equal(bestRig({}),'')
 assert.equal(bestRig({when:'Dawn',bait:2}),'Dawn · Minnow')
})

test('small pressure dips keep the line strained until the angler really gives line',()=>{
 const {fish,hooked,playLine}=model()
 const f=fish.find(f=>f.id==='pike')
 const b=hooked({f,cm:90,quality:.6},.34,.8,false,0)
 Object.assign(b,{load:.8,fray:.2})
 playLine(b,1/60,false)
 assert.equal(b.fray,.2)
 b.load=.4
 playLine(b,1/60,false)
 assert.ok(b.fray<.2)
})
