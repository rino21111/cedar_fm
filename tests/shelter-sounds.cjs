const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const code=readFileSync(join(__dirname,'../js/shelter-sounds.js'),'utf8')

function listen(room,props={}){
 const sources=[],ambience={},document={hidden:false},window={},captions=[]
 const s={room,x:480,y:308,rain:0,open:false,volume:1,ambience:.8,
  minute:660,caption:t=>captions.push(t),...props}
 const param=()=>({value:1,setTargetAtTime(v){this.value=v}})
 const node={connect(to){this.to=to},disconnect(){this.to=null}}
 const ctx={currentTime:0,state:'running',
  createGain:()=>({...node,gain:param()}),
  createStereoPanner:()=>({...node,pan:param()}),
  createBufferSource:()=>({...node,playbackRate:param(),
   start(t){this.time=t;sources.push(this)},stop(t){this.stopAt=t}}),
  createBuffer:(_,n,sr)=>{
   const wave=new Float32Array(n)
   return {duration:n/sr,getChannelData:()=>wave}
  }
 }
 const math=Object.create(Math)
 // Keep placement consistent across comparisons, without silent noise.
 math.random=()=>.61
 window.Linen={shade:()=>s.shade||0}
 runInNewContext(code,{window,document,Math:math})
 const layer=window.CedarShelter.create({ctx,ambience})
 const at=(t,patch={})=>{
  ctx.currentTime=t
  const i=sources.length
  layer.update(Object.assign(s,patch))
  const fresh=sources.slice(i)
  for(const v of fresh){
   assert.equal(v.to.to.to.to,ambience)
   assert.ok(v.to.gain.value>=0&&v.to.gain.value<.22)
   assert.ok(v.buffer.getChannelData().every(Number.isFinite))
  }
  return fresh
 }
 return {at,document,captions}
}

test('a covered pane softens a shower, the kitchen door changes material and distance',()=>{
 const bed=listen('bed',{rain:.9})
 const pane=bed.at(0)[0],drawn=bed.at(1,{shade:1})[0]
 assert.equal(pane.buffer,drawn.buffer)
 assert.ok(drawn.to.gain.value<pane.to.gain.value*.4)
 assert.ok(drawn.playbackRate.value<pane.playbackRate.value)
 const k=listen('kitchen',{rain:1,x:115})
 const shut=k.at(0)[0],near=k.at(1,{open:true})[0],far=k.at(2,{x:879})[0]
 assert.notEqual(near.buffer,shut.buffer)
 assert.ok(near.to.gain.value>far.to.gain.value*5)
 assert.ok(far.to.to.pan.value<-.6)
})

test('Hollow Halt vents only a waiting train. The Night Line follows the cutting and stops',()=>{
 const l=listen('halt')
 assert.equal(l.at(0).length,0)
 l.at(.1,{room:'trail'})
 assert.equal(l.at(.2,{room:'halt',nightLine:true}).length,2)
 const [floor,window]=l.at(1,{room:'carriage',lineProgress:0})
 assert.equal(floor.to.gain.value,0)
 l.at(2,{lineProgress:7})
 const cruising=window.to.gain.value
 l.at(3,{lineProgress:20})
 assert.ok(window.to.gain.value>cruising*2)
 assert.equal(l.at(4,{lineProgress:30}).length,1)
 assert.equal(l.at(5,{lineProgress:32}).length,1)
 assert.equal(floor.to.gain.value,0)
 assert.equal(window.to.gain.value,0)
 assert.equal(l.at(6,{room:'halt'}).length,0)
 assert.ok(floor.stopAt<6.06)
 const returning=l.at(7,{room:'carriage',returnTrain:true,lineProgress:10})[1]
 assert.ok(returning.to.gain.value>cruising*2)
})

test('a sleeping dog sighs nearby and the Glasshouse beds trickle only after irrigation',()=>{
 const l=listen('bed')
 assert.equal(l.at(0).length,0)
 l.at(8)
 assert.equal(l.captions.length,0)
 l.at(9,{napX:420})
 assert.equal(l.captions.length,1)
 l.at(10,{room:'glasshouse'})
 const pond=l.at(15)
 const beds=l.at(20,{glassFlow:true})
 assert.equal(beds.length,pond.length+3)
 assert.ok(beds.at(-1).to.to.pan.value>0)
})

test('paused or hidden rooms release even queued hits and never reconnect them on reentry',()=>{
 const l=listen('deck',{rain:1})
 const old=l.at(0)
 const previous=old[0].to.to.to
 l.document.hidden=true
 assert.deepEqual(l.at(.01),[])
 for(const src of old)assert.ok(src.stopAt<.06)
 assert.equal(previous.gain.value,0)
 l.document.hidden=false
 const next=l.at(.03)[0]
 assert.notEqual(previous,next.to.to.to)
 for(const src of old)src.onended()
 assert.equal(previous.to,null)
 assert.ok(next.to.to.to.to)
 assert.deepEqual(l.at(2,{muted:true}),[])
 assert.deepEqual(l.at(3,{muted:false,ambience:0}),[])
})

test('the compressor cycles, falls off at the far wall and releases on exit',()=>{
 const k=listen('kitchen',{x:260})
 k.at(0)
 const [motor,click]=k.at(5)
 assert.ok(motor.loop&&click)
 const near=motor.to.gain.value
 k.at(6,{x:861})
 assert.ok(near>motor.to.gain.value*5)
 k.at(22)
 assert.equal(motor.to.gain.value,0)
 k.at(23,{room:'music'})
 assert.ok(motor.stopAt<23.1)
})
