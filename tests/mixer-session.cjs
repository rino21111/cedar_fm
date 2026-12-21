// Feed the real four-track a known first attack followed by a held note.
// The monitor can loop a short bed while the lead keeps recording.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const deck=readFileSync(join(__dirname,'../js/deck.js'),'utf8')
const noop=()=>{},tick=()=>new Promise(resolve=>setImmediate(resolve)),hz=8000
function createBuffer(numberOfChannels,length,sampleRate){
 const pcm=Array.from({length:numberOfChannels},()=>new Float32Array(length))
 return {length,sampleRate,numberOfChannels,duration:length/sampleRate,
  getChannelData:i=>pcm[i],copyToChannel:(a,i)=>pcm[i].set(a)}
}
async function open(){
 let controls,packet,channel
 const buttons=[],voices=[]
 const param={setValueAtTime:noop,setTargetAtTime:noop,cancelScheduledValues:noop,linearRampToValueAtTime:noop}
 const node=()=>({connect:noop,disconnect:noop,gain:{...param},pan:{...param},frequency:{...param},Q:{...param}})
 const ctx={currentTime:0,sampleRate:hz,createBuffer,resume:noop,createGain:node,createBiquadFilter:node,
  createStereoPanner:node,createWaveShaper:node,createChannelSplitter:node,
  createAnalyser:()=>({...node(),getFloatTimeDomainData:noop}),
  createBufferSource:()=>({...node(),playbackRate:{...param},start(){voices.push(this)},stop(){this.stopped=true}})}
 const tape=createBuffer(2,hz*3,hz)
 tape.getChannelData(0).fill(.25)
 const w={
  addEventListener:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,
  document:{addEventListener:noop,createElement:()=>({append:noop,dataset:{},remove:noop,querySelector:()=>({focus:noop})})},
  UI:{modal:{append:noop},host:{append:noop}},
  Sound:{ctx,musicBus:node(),playbackBus:node()},CedarBeat:{bpm:()=>120},
  Tape:{silence:noop,tap:async(c,push)=>{packet=push;return node()},status:()=>({}),detach:noop},
  CedarSampler:{seconds:t=>t+' s'},
  CedarSounds:{list:()=>[{id:'whistle'},{id:'tape1',name:'Rain',field:true,whole:true,seconds:3,group:'Tapes'}],
   warm:async()=>true,buffer:()=>tape},
  CedarLoops:{leave:noop},
  ReelSources:{list:()=>[8,24].map(bars=>({id:'keys'+bars,bpm:120,bars})),
   render:async(id,s,c,tempo,bars)=>createBuffer(2,bars*2*hz,hz)},
  Pressing:{keptTakes:()=>[],master:noop,persistent:true,readDesk:async()=>null,
   saveDesk:async(_,changed)=>{channel=changed[0][1]}},
  OpenReel:{open(host,s,tools,d){controls=d;return {}}}
 }
 w.window=w
 const make=w.document.createElement
 w.document.createElement=tag=>{
  const el=make()
  if(tag==='button')buttons.push(el)
  return el
 }
 runInNewContext(deck,w)
 w.Spools.open({},{room:'music',volume:1,music:1,discover:{},patch:{}},{close:noop,save:noop,perform:noop,show:noop})
 await tick()
 async function playFor(seconds){
  await controls.record(1)
  buttons.find(b=>b.dataset?.input==='guitar').onclick()
  await tick()
  packet(new Float32Array(hz*seconds*2).fill(.5))
  assert.equal(w.Spools.recording,true)
  w.Spools.closing()
  await tick()
  return channel
 }
 return {d:controls,playFor,voices,tape}
}

test('a short field recording repeats under a longer live performance',async()=>{
 const {d,playFor,voices}=await open()
 const sources=d.sources()
 assert.ok(!sources.some(s=>s.id==='sampler:whistle'))
 assert.equal(sources[0].group,'Tapes')
 assert.ok(await d.load(0,'sampler:tape1'))
 const b=await playFor(7)
 assert.equal(voices.length,1)
 assert.equal(voices[0].loop,true)
 assert.equal(voices[0].buffer.duration,3)
 assert.equal(b.duration,7)
 assert.equal(b.getChannelData(0)[6*hz],.5)
 assert.equal(d.status().duration,7)
})
test('overdubs keep an early stop in time and can run past the eighth bar',async()=>{
 for(const [bars,seconds,length] of [[8,5,8],[8,19,32],[24,42,48]]){
  const {d,playFor}=await open()
  assert.ok(await d.load(0,'keys'+bars))
  const b=await playFor(seconds)
  assert.equal(b.duration,length)
  assert.equal(b.getChannelData(0)[(seconds-1)*hz],.5)
  assert.equal(b.getChannelData(0)[seconds*hz],0)
  assert.equal(d.status().duration,Math.max(length,bars*2))
 }
})
test('previewing pauses the running mix, never replaces a channel and releases cleanly',async()=>{
 const {d,voices,tape}=await open()
 assert.ok(await d.load(0,'keys8'))
 d.play()
 let stopped=0
 await d.preview(0,'sampler:tape1',()=>stopped++)
 assert.equal(d.status().playing,false)
 assert.equal(d.state.tracks[0].source,'keys8')
 const heard=voices.at(-1)
 assert.notEqual(heard.buffer,tape)
 assert.equal(heard.buffer.getChannelData(0)[0],.25)
 d.stopPreview()
 assert.equal(stopped,1)
 assert.ok(heard.stopped)
 assert.equal(d.status().playing,true)
 d.play()
 const cancelled=d.preview(1,'sampler:tape1',()=>stopped++)
 d.stopPreview()
 await cancelled
 assert.equal(stopped,2)
 assert.equal(voices.length,3)
 assert.equal(d.status().playing,false)
})
