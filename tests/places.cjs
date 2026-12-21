const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function setup(room,opts={},random=.5){
 const shots=[],captions=[],calls=[]
 const world={Math:Object.assign(Object.create(Math),{random:()=>random}),UI:{},Discover:{add(){}},document:{hidden:false}}
 world.window=world
 for(const f of ['lowperches','highperches','visits','birding','habitats','places']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),world,{filename:f+'.js'})
 }
 const param=()=>({setTargetAtTime(v){this.value=v}})
 const node=()=>({connect(dest){this.out=dest},disconnect(){this.out=null}})
 const ambience=node(),ctx={state:'running',currentTime:0,
  createGain:()=>({...node(),gain:param()}),
  createStereoPanner:()=>({...node(),pan:param()}),
  createBiquadFilter:()=>({...node(),frequency:param(),Q:param()}),
  createBuffer(ch,n,sr){
   assert.equal(ch,1);assert.ok(n<sr*2)
   const arr=new Float32Array(n)
   return {duration:n/sr,getChannelData:()=>arr}
  },
  createBufferSource:()=>({...node(),playbackRate:param(),start(time){this.time=time;shots.push(this)},stop(time){this.stopAt=time}})
 }
 world.Sound={fieldCall(id,play){calls.push(id);play({},.09,1,.03)}}
 const s={room,x:280,y:278,air:{},day:2,minute:720,rain:0,volume:1,ambience:1,caption:t=>captions.push(t),...opts}
 const audio=world.CedarPlaces.create({ctx,ambience})
 function tick(t,settings={}){ctx.currentTime=t;Object.assign(s,{elapsed:t},settings);audio.update(s)}
 return {ctx,s,world,tick,shots,caption:captions,calls,ambience}
}
test('the pocket tape hears the same pilings with less detail from the sand',()=>{
 const {tick,shots,ambience,world}=setup('lake')
 world.Sound=null
 tick(0);tick(3)
 assert.equal(shots.length,3)
 const filter=shots[1].out,level=filter.out,pan=level.out
 const near=level.gain.value,hz=filter.frequency.value
 assert.equal(pan.out,ambience)
 assert.ok(pan.pan.value>0)
 tick(3.1,{x:891,y:421})
 assert.ok(level.gain.value<near*.4)
 assert.ok(filter.frequency.value<hz*.5)
 assert.ok(pan.pan.value<0)
 tick(18)
 assert.equal(shots[3].buffer,shots[0].buffer)
})
test('travel, closing the page and disabling Outdoors cancel pending echoes',()=>{
 for(const change of [{room:'bed'},{muted:true},{paused:true},{ambience:0}]){
  const {tick,shots}=setup('icefall')
  tick(0);tick(3)
  assert.equal(shots.length,4)
  tick(3.05,change);tick(26)
  for(const src of shots){
   assert.ok(src.stopAt<=3.11)
   assert.equal(src.out.out.gain.value,0)
   src.onended();assert.equal(src.out,null)
  }
 }
})
test('a warm wet evening brings the tree frogs. Heavy rain and midday stay quiet',()=>{
 for(const [rain,minute,heard] of [[.13,1160,true],[.95,1160,false],[.13,720,false],[0,1160,false]]){
  const {tick,caption}=setup('meadow',{rain,minute})
  tick(0);tick(4)
  assert.equal(caption.some(t=>t.includes('frog')),heard)
 }
})
test('loon answers and drumming belong to the visible visitor, once per visit',()=>{
 for(const [room,site,id] of [['lake','lake','loon'],['boathouse','offshore','loon'],['island','island','loon'],['yard','yard','pileated'],['meadow','meadow','pileated']]){
  const {tick,calls,s,world}=setup(room,{minute:431})
  for(let i=0;i<4200&&!calls.length;i++)tick(i/10)
  const f=world.CedarHabitat.frames(site,s,{air:s.air})[0]
  assert.ok(f,room);assert.equal(world.CedarBirds.birds[f.i].id,id)
  if(id==='loon')assert.equal(f.pose,'rest')
  assert.ok(!f.hidden&&!f.hunt)
  tick(s.elapsed+.12)
  assert.deepEqual(calls,id==='loon'?[id,id]:[id])
 }
 const {tick,world,calls}=setup('lake',{minute:431})
 world.UI.modal={open:true,dataset:{type:'look'}}
 for(let i=0;i<420;i++)tick(i)
 assert.deepEqual(calls,[])
})
test('all material voices have finite samples and soft edges',()=>{
 for(const room of ['lake','island','camp','boathouse','yard','trail','meadow','ravine','fork','timberline','highwire','crag','saddle','icefall','crest']){
  const {tick,shots,world}=setup(room,{x:800},.12)
  world.Sound=null
  tick(0);tick(4);tick(26,{rain:.62})
  assert.ok(shots.length,room)
  for(const buffer of new Set(shots.map(src=>src.buffer))){
   const a=buffer.getChannelData(0)
   assert.ok(a.every(Number.isFinite))
   assert.ok(a.some(x=>Math.abs(x)>.015),room)
   assert.equal(Math.abs(a[0])+Math.abs(a[a.length-1]),0)
  }
 }
})
