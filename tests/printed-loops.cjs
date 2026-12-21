// Replace each voice with a single impulse, then let the actual tape,
// swing and overdub code place those impulses on the recording.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const read=id=>readFileSync(join(__dirname,'../js/'+id+'.js'),'utf8')
const noop=()=>{}
const hz=32000

function createBuffer(numberOfChannels,length,sampleRate){
 const ch=Array.from({length:numberOfChannels},()=>new Float32Array(length))
 return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:i=>ch[i]}
}
class OfflineAudioContext{
 constructor(...args){this.out=createBuffer(...args)}
 createGain(){return {gain:{setTargetAtTime:noop},connect:noop}}
 createDelay(){return {delayTime:{},connect:noop}}
 createBiquadFilter(){return {frequency:{},Q:{},connect:noop}}
 createStereoPanner(){return {pan:{},connect:noop}}
 createBufferSource(){return {start:t=>this.pulse(t),playbackRate:{},connect:noop}}
 pulse(t){
  for(const i of [0,1])this.out.getChannelData(i)[Math.round(t*hz)]+=.1
 }
 async startRendering(){return this.out}
}
function studio(){
 const bpm=127
 const kit={swing:63,steps:Array.from({length:8},()=>Array(16).fill(0)),level:[1],mute:[]}
 kit.steps[0][5]=1
 const session={
  discover:{instruments:{beat:true},beats:{bank:0,patterns:[kit]},parts:{
   // A legacy two-bar take, a four-bar horn and a key in bar eight.
   guitar:{offset:1,events:[[6,50,.8,2]]},
   sax:{offset:11,bars:4,events:[[37,57,.7,0,1],[52,0]]},
   keys:{offset:19,bars:8,events:[[116,64,.68,1.5]]}
  }},
  patch:{notes:[[9,65,1,.8]],bars:3,tempo:bpm}
 }
 const w={structuredClone,OfflineAudioContext,Math,
  Sound:{ctx:{createBuffer},guitarTone:noop},
  CedarBeat:{bpm:()=>bpm,printKit:c=>(i,v,t)=>c.pulse(t)},
  CedarLoops:{connected:()=>true},Tape:{reel:noop,caseSources:()=>[]},
  CedarBreath:{create:c=>({express:noop,off:noop,note:(m,v,l,t)=>c.pulse(t)})},
  createRackAudio:c=>({sync:noop,loopNote:(m,v,t)=>c.pulse(t)})
 }
 w.window=w
 runInNewContext(read('scores'),w)
 runInNewContext(read('patches'),w)
 session.patch={...w.RackPatches.factory(0),...session.patch,song:-1}
 runInNewContext(read('reelsources'),w)
 return {s:session,bpm,tape:w.ReelSources,patches:w.RackPatches}
}

test('the mixer and lathe identify the actual length of each loop after reload',()=>{
 const {s,tape,bpm}=studio()
 const loaded=JSON.parse(JSON.stringify(s))
 for(const rows of [tape.list(loaded),tape.sides(loaded)]){
  for(const [kind,bars] of [['guitar',2],['sax',4],['keys',8]]){
   const item=rows.find(t=>t.id==='part-'+kind)
   assert.equal(item.bars,bars)
   assert.equal(item.bpm,bpm)
   assert.match(item.detail,new RegExp(bars+' bars'))
  }
 }
 loaded.discover.parts.keys.bars=99
 assert.equal(tape.list(loaded).find(t=>t.id==='part-keys').bars,2)
})

test('lathe jam retains odd entry offsets, swing and independent 808, desk and 2/4/8 bar repeats',async()=>{
 const {s,tape,bpm}=studio()
 // Put the keys just after the splice on step 11, distinct from every
 // other attack. The three-bar sequence meets the eight-bar keys at 24.
 s.discover.parts.keys.offset=23
 const {buffer}=await tape.performance(['808','desk','part-guitar','part-sax','part-keys'],s)
 assert.equal(buffer.length,Math.round(hz*24*240/bpm))
 const expected=[]
 for(const [start,period] of [[5,16],[9,48],[7,32],[48,64],[11,128]]){
  for(let q=start;q<24*16;q+=period){
   const at=30/bpm*(Math.floor(q/2)+(q%2)*.63)
   expected.push(Math.round(at*hz))
  }
 }
 expected.sort((a,b)=>a-b)
 for(const side of [0,1]){
  const row=buffer.getChannelData(side),found=[]
  for(let i=0;i<row.length;i++)if(row[i])found.push(i)
  assert.equal(found.length,expected.length)
  found.forEach((sample,i)=>assert.ok(Math.abs(sample-expected[i])<=2,[i,sample,expected[i]].join(' ')))
 }
})

test('an eight-bar part reaches the reel in full at the minimum 42 BPM',async()=>{
 const {s,tape}=studio()
 const b=await tape.render('part-keys',s,{createBuffer},42)
 assert.equal(b.length,Math.round(hz*8*240/42))
 assert.ok(b.getChannelData(0).some(Boolean))
})

async function desk(bpm){
 const noop=()=>{}
 let deck
 const sources=[{id:'part-keys',bars:8},{id:'part-sax',bars:4},{id:'desk',bars:24}].map(t=>({...t,name:t.id,bpm}))
 const w={
  document:{addEventListener:noop},addEventListener:noop,setTimeout:noop,clearTimeout:noop,
  Sound:{ctx:{}},Tape:{silence:noop},CedarBeat:{bpm:()=>bpm},
  Pressing:{keptTakes:()=>[],readDesk:async()=>null,saveDesk:noop,master:noop,persistent:true},
  OpenReel:{open(h,s,a,d){deck=d;return {}}},
  ReelSources:{list:()=>structuredClone(sources),render:async(id,s,ctx,speed,maxBars)=>{
   const n=Math.min(sources.find(t=>t.id===id).bars,maxBars)
   return {length:Math.round(hz*n*240/speed),duration:n*240/speed}
  }}
 }
 w.window=w
 runInNewContext(read('deck'),w)
 w.Spools.open({},{discover:{}},{save:noop})
 await new Promise(r=>setImmediate(r))
 return deck
}
test('mixer keeps a full 24-bar score with loops, shortens only when it exceeds the tape, and reads old excerpt lengths',async()=>{
 for(const bpm of [42,55,112]){
  const d=await desk(bpm)
  const bars=bpm===42?8:bpm===55?16:24
  assert.ok(await d.load(0,'part-keys'))
  assert.ok(await d.load(1,'part-sax'))
  assert.equal(d.status().duration,8*240/bpm)
  assert.ok(await d.load(2,'desk'))
  assert.equal(d.state.tracks[2].bars,bars)
  assert.equal(d.status().duration,bars*240/bpm)
  d.state.tracks[2].bars=24
  assert.equal(d.status().duration,bars*240/bpm)
 }
 const d=await desk(112)
 await d.load(0,'part-keys')
 d.state.tracks[1]={source:'live-guitar',seconds:9*240/112}
 assert.equal(d.status().duration,16*240/112)
})

test('the mixer and lathe offer the player’s loops, piano takes and patterns without premade recordings',()=>{
 const {s,tape}=studio()
 s.discover.hallTake={score:[[0,60,30,75]],length:100}
 s.discover.previousTake={score:[[0,61,31,70]],length:110}
 const list=tape.list(s)
 const group=id=>list.find(t=>t.id===id)?.group
 for(const id of ['camp','camp-previous'])assert.equal(group(id),'My takes')
 for(const id of ['part-keys','part-sax','part-guitar'])assert.equal(group(id),'My loops')
 for(const id of ['desk','808'])assert.equal(group(id),'Patterns')
 const ids=['part-keys','part-guitar','part-sax','808','desk','camp','camp-previous'].sort()
 for(const rows of [list,tape.sides(s)]){
  assert.deepEqual(Array.from(rows,t=>t.id).sort(),ids)
 }
})

test('an idle starter score stays at the desk while edits and playing parts are available',async()=>{
 const {tape,patches}=studio()
 const s={discover:{},patch:patches.restore(patches.factory(0))}
 s.patch.tempo=105
 assert.equal(tape.list(s).length,0)
 assert.equal(tape.sides(s).length,0)
 // Printing a live performance can finish after the sequencer has stopped.
 assert.ok((await tape.render('desk',s,{createBuffer})).duration>0)
 s.patch.step=true
 assert.equal(tape.sides(s)[0].id,'desk')
 s.patch.step=false
 s.patch.notes[0][1]++
 assert.equal(tape.list(s)[0].id,'desk')
 s.patch=patches.factory(0)
 s.patch.params.cutoff++
 assert.equal(tape.sides(s)[0].id,'desk')
})

test('a blank session has an empty tape box and no fallback recording',()=>{
 const {tape}=studio()
 const blank={discover:{}}
 assert.equal(tape.list(blank).length,0)
 assert.equal(tape.sides(blank).length,0)
})

test('new loops keep their identity through reload and separate again on edits',async()=>{
 const {s,tape}=studio()
 const guitar=s.discover.parts.guitar
 const version=()=>tape.sides(s).find(row=>row.id==='part-guitar').version
 assert.equal(version(),undefined)
 guitar.recordedAt=10001
 const printed=await tape.performance(['part-guitar'],s)
 assert.ok(printed.version)
 assert.equal(printed.version,version())
 assert.equal(tape.performanceVersion(['part-guitar'],JSON.parse(JSON.stringify(s))),printed.version)
 s.patch.tempo++
 assert.notEqual(version(),printed.version)
 s.patch.tempo--
 guitar.recordedAt++
 assert.notEqual(version(),printed.version)
})
