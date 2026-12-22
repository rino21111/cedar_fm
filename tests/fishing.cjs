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
const lake=()=>({elapsed:0,minute:750,rain:0,fishing:{},discover:{},birding:{}})
function find(s,deep=false,accept=()=>true){
 for(let i=0;i<180;i++,s.elapsed++){
  const a=rise(s,deep)
  if(a&&a.left>=6&&accept(a))return a
 }
 assert.fail('No suitable fishing opportunity in three minutes')
}

for(const deep of [false,true]){
 test((deep?'Boat':'Dock')+' feeding windows are brief, separated and reachable near and far',()=>{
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

test('a cast away from the rings never produces a random bite',()=>{
 const s=lake()
 for(let i=0;i<300;i++,s.elapsed++){
  if(rise(s))continue
  assert.equal(present(s,false,.52,.53),null)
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

test('a clear night glimmer takes an accurate cast and nothing else',()=>{
 for(const deep of [false,true]){
  const s=lake()
  s.minute=1240
  const a=find(s,deep,a=>a.blue)
  assert.ok(a.r>.81)
  const rain={...s,rain:.5}
  assert.equal(rise(rain,deep).blue,false)
  assert.equal(present(s,deep,a.x+.18,a.r),null)
  assert.equal(present(s,deep,a.x,a.r).f.id,'lantern')
 }
})

test('the sign belongs to a real fish before casting and an accurate cast always brings it',()=>{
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
    const hit=present(s,deep,a.x,a.r)
    assert.equal(hit.f.id,a.fish)
    assert.ok(hit.cm>=f.cm[0]&&hit.cm<=f.cm[1])
   }
  }
 }
 assert.equal(seen.size,fish.length)
})

test('each of the three rare visitors needs its own conditions, then takes a plain cast',()=>{
 for(const [id,minute,rain,deep] of [['mirror',650,0,false],['tiger',405,0,false],['ghost',720,.8,true]]){
  const s={...lake(),minute,rain}
  const a=find(s,deep,a=>a.fish===id),f=model().fish.find(f=>f.id===id)
  assert.ok(f.protected&&f.clue)
  assert.notEqual(rise({...s,minute:1245,rain:0},deep).fish,id)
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
 const b=hooked({f,cm:f.cm[1]*.93,quality:.89},.79,.87,deep)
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
 const run=deep=>Object.assign(hooked({f,cm:100,quality:.6},.5,.8,deep),{sprint:true,force:.8,dir:-1,turn:9,x:.14,dive:false})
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
 assert.equal(present(s,false,b.x,b.r).f.id,'tiger')
 assert.equal(present(s,false,b.x,b.r,16/9,b),null)
})

test('the two books give each fish one outcome and tolerate partial older records',()=>{
 const {catchCounts,bestDay}=model()
 assert.equal(catchCounts({n:5,kept:3,grilled:2}),'2 released · 1 kept · 2 grilled')
 assert.equal(catchCounts({n:1,grilled:1}),'0 released · 1 grilled')
 assert.equal(catchCounts({n:4}),'4 released')
 assert.equal(bestDay({day:4}),'Day 4')
 assert.equal(bestDay({}),'')
 assert.equal(bestDay({when:'Dawn',bait:2,depth:1}),'Dawn')
})

test('small pressure dips keep the line strained until the angler really gives line',()=>{
 const {fish,hooked,playLine}=model()
 const f=fish.find(f=>f.id==='pike')
 const b=hooked({f,cm:90,quality:.6},.34,.8,false)
 Object.assign(b,{load:.8,fray:.2})
 playLine(b,1/60,false)
 assert.equal(b.fray,.2)
 b.load=.4
 playLine(b,1/60,false)
 assert.ok(b.fray<.2)
})

// One fish in the water, heading right across the middle of the view.
const views={desktop:[1280,720],phone:[390*720/664,720]}
function pond([W,H],change={}){
 const {schoolOf,shoal,posY}=model(),s=lake(),c=schoolOf(s,false)
 const a=Object.assign(c.fish[0],{x:.3,y:posY(.5),dir:1,face:1,age:9,life:60,calm:0,mood:'cruise',shy:false},change)
 c.fish=[a];c.next=1e9
 const seen=[]
 return {a,c,seen,run(sec,lure){
  for(let i=0;i<sec*60;i++){const e=shoal(c,s,false,1/60,W,H,lure);if(e)seen.push(e.type)}
  return seen
 },at:(dx,live)=>({x:a.x+dx/W,y:a.y,plop:true,twitch:false,live})}
}

for(const [name,view] of Object.entries(views)){
 test('a cast ahead of a fish brings it to the hook on a '+name,()=>{
  const p=pond(view)
  p.run(8,p.at(130))
  assert.equal(p.seen[0],'notice')
  assert.ok(p.seen.includes('nibble')&&p.seen.includes('take'))
 })
 test('a splash on its back frightens a fish on a '+name,()=>{
  const p=pond(view)
  assert.deepEqual(p.run(3,p.at(10)),['spook'])
  assert.equal(p.c.fish.length,0)
 })
 test('a fish misses what lands well behind it on a '+name,()=>{
  const p=pond(view)
  assert.deepEqual(p.run(1,p.at(-150)),[])
  assert.equal(p.a.mood,'cruise')
 })
}

test('a wary fish stops short, a twitch settles it and a second at the hook scares it',()=>{
 const p=pond(views.desktop,{shy:true}),lure=p.at(160)
 for(let i=0;i<300&&p.a.mood!=='doubt';i++)p.run(1/60,lure)
 assert.equal(p.a.mood,'doubt')
 lure.twitch=true
 for(let i=0;i<300&&p.a.mood!=='nose';i++)p.run(1/60,lure)
 assert.equal(p.a.mood,'nose')
 lure.twitch=true;p.run(.1,lure)
 assert.equal(p.a.mood,'flee')
 assert.deepEqual(p.seen,['notice','doubt','pulled'])
})

test('a wary fish that sees nothing move swims away and can be tried again',()=>{
 const p=pond(views.desktop,{shy:true}),lure=p.at(160)
 p.run(8,lure)
 assert.ok(p.seen.includes('left')&&!p.seen.includes('take'))
 assert.equal(p.c.fish.length,1)
 assert.equal(p.a.mood,'cruise')
})

test('live bait draws fish from farther off, settles the wary ones and never frightens',()=>{
 assert.deepEqual(pond(views.desktop).run(.5,pond(views.desktop).at(330)),[])
 const far=pond(views.desktop,{shy:true});far.run(9,far.at(330,true))
 assert.ok(far.seen.includes('take')&&!far.seen.includes('doubt'))
 const near=pond(views.desktop)
 assert.ok(!near.run(4,near.at(10,true)).includes('spook'))
})

test('the same fish are still there after a look away, and the water fills up again',()=>{
 const {schoolOf,shoal}=model(),s=lake(),c=schoolOf(s,false)
 assert.equal(c.fish.length,4)
 assert.equal(schoolOf(s,false),c)
 assert.notEqual(schoolOf(s,true),c)
 c.fish.length=1
 for(let i=0;i<60*20;i++)shoal(c,s,false,1/60,1280,720,null)
 assert.equal(c.fish.length,4)
})

test('two fish crossing at the same depth pass above and below each other',()=>{
 for(const [W,H] of Object.values(views)){
  const {schoolOf,shoal,posY}=model(),s=lake(),c=schoolOf(s,false)
  const fishAt=(a,x,dir,phase)=>Object.assign(a,{x,y:posY(.4),dir,face:dir,age:9,life:60,phase,pace:36})
  c.fish=[fishAt(c.fish[0],.32,1,1),fishAt(c.fish[1],.68,-1,2)];c.next=1e9
  let apart
  for(let i=0;i<60*20;i++){
   shoal(c,s,false,1/60,W,H,null)
   const [a,b]=c.fish
   if(Math.abs(a.x-b.x)*W<4){apart=Math.abs(a.y-b.y)*H;break}
  }
  assert.ok(apart>30,`${apart} px apart as they cross`)
 }
})
