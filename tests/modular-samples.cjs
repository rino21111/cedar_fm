const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const clip='cut-mxxfysqj-28gzbhbh'
function load(){
 const game={handWords:t=>t,Discover:{add(){}},CedarSounds:{list:()=>[{id:clip}]}}
 game.window=game
 for(const f of ['scores','patches','expansion','voice'])runInNewContext(
  readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),game,{filename:f+'.js'})
 return game
}
test('the sampler is discovered on the trail and the patch-book demo still works with an empty case',()=>{
 const {Expansion,RackPatches}=load()
 const s={discover:{}}
 assert.equal(Expansion.patch('field',s),undefined)
 s.discover.modules={field:3}
 const demo=Expansion.patch('field',s)
 assert.equal(demo.params.clip,'whistle')
 assert.equal(RackPatches.playsSample(demo),true)
 assert.deepEqual(Expansion.clips(),[{id:clip}])
 demo.params.mixB=0
 assert.equal(RackPatches.playsSample(demo),false)
 Object.assign(demo.links,{out:'sample',sampleGate:'pulse'})
 assert.equal(RackPatches.playsSample(demo),false)
 demo.links.clockIn='gate'
 assert.equal(RackPatches.playsSample(demo),true)
})

test('recover the exact saved sample ID and trim before audio and labels have arrived',()=>{
 const {RackPatches}=load(),p=RackPatches.factory()
 for(const id of ['whistle','loon','tape1','tape3',clip]){
  Object.assign(p.params,{clip:id,reverse:'Reverse',start:.33,length:.79})
  assert.deepEqual(RackPatches.restore(p).params,p.params)
 }
 for(const id of ['tape9','cut-','cut-1','cut-a-!?',clip+'/bad']){
  p.params.clip=id
  assert.equal(RackPatches.restore(p).params.clip,'whistle')
 }
})

// Capture the actual buffers passed to Web Audio, with no microphone or
// hardware dependency. A right-only take catches mono waveform regressions.
function context(){
 const strikes=[]
 const param=()=>({setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){}})
 const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param(),frequency:param(),
  Q:param(),offset:param(),detune:param(),threshold:param(),ratio:param(),knee:param(),attack:param(),release:param()})
 return {currentTime:0,startRendering(){},strikes,createAnalyser:node,createGain:node,createWaveShaper:node,
  createBiquadFilter:node,createDynamicsCompressor:node,createOscillator:node,createConstantSource:node,
  createBufferSource(){const src=node();strikes.push(src);return src},
  createBuffer(numberOfChannels,length,sampleRate){
   const channels=Array.from({length:numberOfChannels},()=>new Float32Array(length))
   return {numberOfChannels,length,sampleRate,getChannelData:i=>channels[i]}
  }}
}

test('play a stereo cut at pitch, trim and reverse it locally, and stay silent if the sound is removed',()=>{
 const {RackPatches,CedarSounds,createRackAudio}=load(),p=RackPatches.factory(),c=context()
 const recording=c.createBuffer(2,1000,8000)
 const right=recording.getChannelData(1)
 for(let i=0;i<right.length;i++)right[i]=i/right.length
 const original=right.slice()
 CedarSounds.buffer=(ctx,id)=>ctx===c&&id===clip?recording:null
 Object.assign(p.links,{sampleGate:'gate',samplePitch:'pitch',out:'sample'})
 Object.assign(p.params,{clip,start:.2,length:.5,reverse:'Reverse'})
 const rack=createRackAudio(c,{})
 rack.sync(p)
 const shape=rack.sampleShape(clip)
 assert.ok(shape[0]<shape.at(-1))
 assert.equal(Math.max(...shape),1)
 rack.loopNote(72,.8,.25,.4)
 const first=c.strikes[0]
 assert.equal(first.detune.value,1200)
 assert.equal(first.buffer.length,400)
 assert.equal(first.buffer.getChannelData(1)[80],original[519])
 p.params.reverse='Forward'
 rack.sync(p)
 rack.loopNote(60,.8,1,.4)
 assert.equal(c.strikes[1].buffer.getChannelData(1)[80],original[280])
 assert.deepEqual(right,original)
 CedarSounds.buffer=()=>null
 rack.loopNote(57,.8,2,.4)
 assert.equal(c.strikes.length,2)
 assert.equal(rack.sampleShape(clip),undefined)
})
