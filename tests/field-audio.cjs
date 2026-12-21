// Inspect the live routing graph without speakers or browser permissions.
// Count the dry path separately so reflection taps cannot mask a duplicate.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function dryPaths(from,to,seen=new Set()){
 if(from===to)return 1
 if(seen.has(from)||from.delayTime)return 0
 return from.outputs.reduce((n,out)=>n+dryPaths(out,to,new Set(seen).add(from)),0)
}

async function studio(){
 const strikes=[]
 const param=()=>({setTargetAtTime(value){this.value=value}})
 function node(fields={}){
  return {outputs:[],connect(out){this.outputs.push(out);return out},...fields}
 }
 class AudioContext{
  state='running'
  currentTime=0
  destination=node()
  createGain(){return node({gain:param()})}
  createDelay(){return node({delayTime:param()})}
  createBiquadFilter(){return node({frequency:param(),Q:param()})}
  createStereoPanner(){return node({pan:param()})}
  createWaveShaper(){return node()}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  createBufferSource(){return node({playbackRate:param(),start(){if(!this.loop)strikes.push(this)}})}
 }
 const window={AudioContext},document={addEventListener(){}}
 runInNewContext(readFileSync(join(__dirname,'../js/audio.js'),'utf8'),{
  window,document,console:{warn(){}}
 })
 const sound=window.Sound
 sound.update({room:'deck',muted:true,ambience:0})
 await sound.start()
 assert.equal(sound.fieldInput.gain.value,0)
 sound.update({muted:false})
 return {sound,strikes,window}
}

test('Listening closely lowers the room after the recording tap and restores it on exit',async()=>{
 const {sound,window}=await studio()
 const room=sound.fieldInput.outputs[0]
 window.Tape={monitoring:true}
 sound.update({muted:false,ambience:.6,fx:.7})
 assert.equal(room.gain.value,.04)
 assert.equal(sound.fieldInput.gain.value,1)
 assert.equal(sound.fieldBus.gain.value,.6)
 assert.equal(sound.effectsBus.gain.value,.7)
 window.Tape.monitoring=false
 sound.update({muted:false})
 assert.equal(room.gain.value,1)
})

test('Field hears physical contact once, without menus, playback or studio sources',async()=>{
 const {sound,strikes}=await studio()
 assert.equal(dryPaths(sound.fieldBus,sound.fieldInput),1)
 assert.equal(dryPaths(sound.effectsBus,sound.fieldInput),1)
 for(const channel of [sound.playbackBus,sound.musicBus]){
  assert.equal(dryPaths(channel,sound.fieldInput),0)
  assert.equal(dryPaths(channel,sound.bus),1)
 }
 for(const key of ['yip','peg','paw','skim','bikeBell','fieldBell','tape','click','page','onMark','bell']){
  strikes.length=0
  if(key==='fieldBell'||key==='bell')sound.note(74,.62,key)
  else sound.fx(key)
  assert.ok(strikes.length,key)
  const field=['yip','peg','paw','skim','bikeBell','fieldBell'].includes(key)
  for(const strike of strikes){
   assert.equal(dryPaths(strike,sound.fieldInput),Number(field),key)
   assert.equal(dryPaths(strike,sound.bus),1,key)
  }
 }
})

test('outdoor level and foley are independent, and mute closes the field input',async()=>{
 const {sound}=await studio()
 assert.equal(sound.fieldBus.gain.value,0)
 assert.equal(sound.effectsBus.gain.value,1)
 sound.update({ambience:.32,fx:.61})
 assert.equal(sound.fieldInput.gain.value,1)
 assert.equal(sound.fieldBus.gain.value,.32)
 assert.equal(sound.effectsBus.gain.value,.61)
 sound.update({muted:true})
 assert.equal(sound.fieldInput.gain.value,0)
 sound.update({muted:false,paused:true})
 assert.equal(sound.fieldInput.gain.value,0)
})
