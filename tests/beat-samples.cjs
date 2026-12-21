// Check the live and reel paths against the same trace of AudioNode
// schedules. No audio device, wall clock or IndexedDB required.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const {join}=require('node:path')

function bench(s={room:'music',discover:{},patch:{tempo:94}}){
 const hits=[],takes=[],clips=new Map()
 for(const id of ['cut-a','cut-b'])clips.set(id,{name:id,short:id,duration:2})
 const param=()=>({
  values:[],setValueAtTime(v,t){this.values.push([v,t])},
  linearRampToValueAtTime(v,t){this.values.push([v,t])},
  setTargetAtTime(){},cancelScheduledValues(){}
 })
 const node=()=>({connect(dest){this.dest=dest},disconnect(){}})
 const c={currentTime:0,
  createGain:()=>({...node(),context:c,gain:param()}),
  createStereoPanner:()=>({...node(),pan:{}}),
  createBufferSource:()=>({...node(),playbackRate:{},
   start(...args){this.startArgs=args;hits.push(this)},stop(t){this.end=t}
  })
 }
 let picker,refresh,closed=false
 const w={
  document:{},Sound:{ctx:c,musicBus:{}},setInterval:()=>1,clearInterval(){},
  RoomArt:{refined:()=>true},UI:{modal:{}},Spools:{recording:false},
  CedarLoops:{input:(k,data)=>takes.push(data)},
  CedarSounds:{
   listen(fn){refresh=fn},initialized:true,warm:async id=>clips.has(id),find:id=>clips.get(id),buffer:(_,id)=>clips.get(id),gain:()=>2,
   pick(host,opt){assert.equal(host,w.UI.modal);picker=opt;return ()=>{closed=true}}
  }
 }
 w.window=w
 for(const file of ['beat','drummachine'])runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),w)
 const B=w.CedarBeat,b=B.data(s),panel=w.CedarDrum.open(s,{save(){}})
 return {s,c,B,b,hits,remove:id=>{clips.delete(id);refresh()},takes,panel,picker:()=>picker,closed:()=>closed}
}

test('legacy pads can load or clear a sound without losing steps, accents or controls',()=>{
 const old=bench()
 for(const p of old.b.patterns)delete p.samples
 const {B,b,s,panel,picker,closed}=bench(structuredClone(old.s))
 const p=b.patterns[0],before=JSON.stringify(p)
 assert.equal(p.samples.length,8)
 for(let i=0;i<8;i++){
  b.track=i
  panel.key({key:'s'})
  assert.equal(picker().selected,null)
  picker().onpick('cut-a')
  assert.equal(panel.pad().name,'cut-a')
  panel.sample()
  assert.equal(picker().selected,'cut-a')
  picker().onpick(null)
 }
 assert.equal(JSON.stringify(p),before)
 panel.key({key:'ArrowRight'})
 B.assign(1,'cut-a')
 panel.key({key:'ArrowLeft'})
 assert.equal(panel.pad(1).name,'Snare')
 B.assign(1,'cut-b')
 B.reset(s)
 panel.destroy()
 assert.equal(closed(),true)
 assert.equal(b.patterns[0].samples[1],null)
 assert.equal(b.patterns[1].samples[1],'cut-a')
})

test('saved banks restore independently and a missing sound stays silent',()=>{
 const {B,s}=bench()
 B.assign(6,'cut-b')
 B.bank(2)
 B.assign(6,'cut-a')
 const r=bench(structuredClone(s))
 assert.equal(r.panel.pad(6).id,'cut-a')
 r.B.bank(0)
 assert.equal(r.panel.pad(6).id,'cut-b')
 r.remove('cut-b')
 assert.equal(r.panel.pad(6).missing,true)
 r.panel.key({key:'7'})
 assert.equal(r.hits.length,0)
 assert.equal(r.takes.length,0)
 assert.equal(r.b.patterns[0].samples[6],'cut-b')
})

test('a played pad keeps its exact sound and controls through a bank swap and offline print',()=>{
 const {c,B,b,panel,hits,takes}=bench()
 B.assign(1,'cut-a')
 const p=b.patterns[0]
 p.level[1]=.375;p.decay[1]=0;p.tune[1]=1
 panel.key({key:'2',shiftKey:true})
 const [i,v,pad]=takes[0],live=hits[0]
 assert.deepEqual(live.startArgs,[0])
 assert.equal(live.end,.05)
 assert.equal(B.sampleDuration(live.buffer,pad.tune,pad.decay),live.end)
 assert.equal(live.playbackRate.value,Math.SQRT2)
 assert.equal(live.dest.dest.gain.value,.25)
 assert.equal(live.dest.gain.values[1][0],.42)
 assert.equal(live.dest.gain.values.at(-1)[0],0)
 B.assign(i,'cut-b')
 B.bank(2)
 const print=B.printKit(c,{},b.patterns[2])
 print(i,v,1,pad)
 assert.equal(hits[1].buffer.name,'cut-a')
 assert.equal(hits[1].end,1.05)
 assert.equal(hits[1].dest.dest.gain.value,.25)
})

test('a long hit printed on a loop stops on its own next attack, even across the splice',()=>{
 const {B,b,c,hits}=bench()
 const p=b.patterns[0]
 p.decay[1]=1
 B.assign(1,'cut-a')
 const hit=B.printKit(c,{},p,1.5)
 hit(1,1,.25)
 hit(1,1,1.375)
 assert.equal(hits[0].end,1.375+.013)
 assert.equal(hits[1].end,1.5+.25+.013)
})

test('sampled hat pads ring independently, while a retrigger closes only its own tail',()=>{
 const {B,b,c,hits,s}=bench()
 const p=b.patterns[0]
 for(const row of p.steps)row.fill(0)
 B.assign(3,'cut-a');B.assign(4,'cut-b')
 p.steps[3][0]=1;p.steps[4][0]=2
 B.start(s)
 assert.deepEqual(hits.map(h=>h.dest.dest.gain.value),[.69,1])
 assert(hits[0].end>1)
 c.currentTime=.2
 B.hit(4)
 assert(hits[1].end<.22)
 assert(hits[0].end>1)
 B.stop()
 assert(hits[0].end<.22)
})

test('changing one assignment replaces just that queued gate, keeping the clock and mutes',()=>{
 const {B,b,s,hits}=bench()
 const p=b.patterns[0]
 p.mute[3]=true
 B.assign(0,'cut-a')
 B.start(s)
 const edge=B.queued()
 B.assign(0,'cut-b')
 assert.equal(B.queued(),edge)
 assert.deepEqual(hits.map(h=>h.buffer.name),['cut-a','cut-b'])
 assert(hits[0].dest.dest.gain.values.some(([v])=>v===0))
 assert.deepEqual(hits[1].startArgs,[edge.at])
 B.stop()
})
