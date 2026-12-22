// node --test tests/outing.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function load(){
 const plugins=[],days=[]
 const window={Discover:{add:p=>plugins.push(p)},House:{beachChair:{x:680,y:430}},
  Journal:{remember(s,id,note){if(!days.some(d=>d.id===id))days.push({id,note})}}}
 const context={window,House:window.House,SceneRaster:{scale:4/3},Discover:window.Discover,
  document:{querySelector:()=>null},addEventListener(){},
  ValleyDay:{at:()=>({cold:0,still:0,heat:0,fog:0,storm:0,dew:0})}}
 for(const f of ['forage','supper','reach','fishing'])runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),context)
 const s={room:'trail',day:2,elapsed:0,minute:750,rain:0,p:{x:700,y:420,seat:null},fishing:{},discover:{},birding:{}}
 const said=[],api={hold(){},fx(){},react(){},save(){},toast:t=>said.push(t),dog(x,y){api.led=[x,y]},act(id){api.acted=id}}
 return {window,plugins,days,s,api,said,
  use:id=>plugins.some(p=>p.use?.(id,s,api)),tick:v=>plugins.forEach(p=>p.tick?.(s,v,api,.1)),
  items(){const out=[];plugins.forEach(p=>p.items?.(s,(id,label,l,t,w,h,x,y,dir)=>out.push({id,label,l,t,w,h,x,y,dir})));return out}}
}

test('two baits are out each day, stay put on a return and all three come round',()=>{
 const {window:{Forage}}=load(),seen=new Set()
 for(let day=1;day<=40;day++){
  const out=Forage.today(day)
  assert.equal(out.length,2)
  assert.notEqual(out[0].id,out[1].id)
  assert.deepEqual(out,Forage.today(day))
  out.forEach(b=>seen.add(b.id))
 }
 assert.equal(seen.size,3)
})

test('both baits can come along and yesterday’s stays with you',()=>{
 const {s,use,items,window:{Forage}}=load()
 s.day=6
 const [a,b]=items()
 s.p.x=a.x;s.p.y=a.y;use(a.id)
 assert.equal('bait-'+Forage.carried(s).id,a.id)
 assert.equal(items().length,1)
 s.day=8
 assert.equal('bait-'+Forage.carried(s).id,a.id)
 s.day=6
 s.discover.forage={day:6,taken:[a.id.slice(5)],kit:a.id.slice(5),left:1}
 s.p.x=b.x;s.p.y=b.y;use(b.id)
 if(b.id==='bait-hopper'&&!items().every(o=>o.id!==b.id)){const o=items()[0];s.p.x=o.x;s.p.y=o.y;use(b.id)}
 assert.equal('bait-'+Forage.carried(s).id,b.id)
 assert.equal(Forage.carried(s).left,2)
 assert.equal(items().length,0)
 Forage.spend(s);assert.ok(Forage.carried(s))
 Forage.spend(s);assert.equal(Forage.carried(s),null)
})

test('a grasshopper jumps from the first approach and can be caught on the second',()=>{
 const {s,use,tick,items,window:{Forage}}=load()
 const before=items().find(o=>o.id==='bait-hopper')
 s.p.x=before.x;s.p.y=before.y
 tick({t:3})
 use('bait-hopper')
 assert.equal(Forage.carried(s),null)
 const after=items().find(o=>o.id==='bait-hopper')
 assert.ok(Math.abs(after.l-before.l)>80)
 s.p.x=after.x;use('bait-hopper')
 assert.equal(Forage.carried(s).id,'hopper')
})

test('live bait works in any rings and is gone after the bite',()=>{
 const {s,window:{Forage,CedarFish:{rise,present}}}=load()
 s.discover.forage={day:2,taken:['grub'],kit:'grub',left:1}
 let a
 for(;!(a=rise(s,true));s.elapsed+=1)assert.ok(s.elapsed<4000)
 const plain=structuredClone(s);delete plain.discover.forage
 const pick=present(s,true,a.x,a.r),other=present(plain,true,a.x,a.r)
 assert.equal(pick.f.id,a.fish)
 assert.equal(pick.live,'Beetle grub')
 assert.equal(other.f.id,a.fish)
 assert.equal(other.live,'')
 Forage.spend(s)
 assert.equal(Forage.carried(s),null)
 Forage.spend(s)
})

test('sharing supper sends the dog to a bait next time, and he finds two',()=>{
 const {s,api,use,tick,items,days,window:{Supper,Forage}}=load()
 s.room='lake';s.p={x:680,y:430,seat:'lake'}
 s.fishing.shore={id:'rainbow',name:'Rainbow trout',cm:41.2,live:'Grasshopper',bites:1}
 assert.equal(Supper.choose('dog',s,api),false)
 s.fishing.shore.bites=2
 assert.ok(Supper.choose('dog',s,api))
 assert.equal(s.fishing.shore,undefined)
 assert.match(days.at(-1).note,/41 cm rainbow trout I caught on a grasshopper\. I gave him the last bite/)
 s.room='trail';s.day=6;s.p={x:300,y:430,seat:null}
 tick({t:20})
 assert.ok(api.led)
 const led=s.discover.forage.led
 s.p.x=api.led[0]
 use('bait-'+led)
 assert.equal(Forage.carried(s).left,2)
 Forage.spend(s);assert.ok(Forage.carried(s))
 Forage.spend(s);assert.equal(Forage.carried(s),null)
 assert.equal(s.discover.treat,undefined)
})

test('scraps only go in at the shore and wear off',()=>{
 const {s,api,window:{Supper}}=load()
 s.room='deck';s.p={x:1109,y:309,seat:'resting'}
 s.discover.takeHome={id:'perch',name:'Yellow perch',cm:22,bites:2}
 assert.equal(Supper.choose('lake',s,api),false)
 assert.ok(s.discover.takeHome)
 Supper.choose('ate',s,api);assert.equal(api.acted,'supper')
 s.room='lake';s.p={x:680,y:430,seat:'lake'};s.fishing.shore=s.discover.takeHome
 assert.ok(Supper.choose('lake',s,api))
 assert.ok(Supper.chummed(s))
 s.elapsed+=241
 assert.equal(Supper.chummed(s),false)
})

test('a tag names plain things, waits for a pause and never gives away a secret',()=>{
 const {window:{Reach}}=load()
 const box=(id,x=0)=>({id,label:id,l:300,t:200,w:60,h:40,...x})
 assert.ok(Reach.choose({hover:box('meadowSwing')}).pointed)
 assert.equal(Reach.choose({hover:box('islandDig')}),null)
 assert.equal(Reach.choose({hover:box('module-spring')}),null)
 assert.ok(Reach.choose({hover:box('pantry-honey')}))
 assert.equal(Reach.choose({near:box('seat'),still:.05,idle:.05}),null)
 assert.ok(Reach.choose({near:box('seat'),still:.5,idle:.5}))
 assert.equal(Reach.choose({near:box('pet'),still:.5,idle:.5}),null)
 assert.equal(Reach.choose({near:{id:'stand',label:'Stand up'},still:1,idle:1}),null)
 // A narrow phone keeps the whole tag on screen, clear of the player's face.
 const at=Reach.anchor(box('path',{l:0,w:20}),null,1440,0,0,300)
 assert.ok(at.x>=92)
 assert.ok(Reach.clear({x:330,y:260},{x:330,y:330}).y<=330-100)
})
