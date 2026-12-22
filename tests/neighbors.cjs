const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const source=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')
function valley(){
 const game={Path2D:class{rect(){}},setTimeout:()=>0,Pressing:{find(){},buffer(){}},UI:{modal:{open:false}},notes:[],
  Journal:{remember(s,id,note){game.notes.push([id,note])}},
  Discover:{add(room){if(room.rooms?.summit)game.tick=room.tick}}}
 game.window=game
 for(const file of ['neighbors','summit'])runInNewContext(source(file),game,{filename:file+'.js'})
 return game
}
const {Neighbors}=valley()
const rate=11025,tune=[62,66,69,74,71,69,66,64]
function pluck(notes,bpm,turns=4){
 const step=30/bpm,pcm=new Float32Array(Math.round(notes.length*turns*step*rate))
 for(let i=0;i<pcm.length;i++){
  const t=i/rate,k=Math.min(notes.length*turns-1,Math.floor(t/step)),n=notes[k%notes.length]
  if(!n)continue
  const w=2*Math.PI*440*2**((n-69)/12),u=t-k*step
  pcm[i]=.2*Math.exp(-3*u)*(Math.sin(w*t)+.5*Math.sin(2*w*t)+.2*Math.sin(3*w*t))
 }
 return pcm
}
let seed=7
const chance=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5

test('a neighbor hears the notes that were played, with their rests',()=>{
 const phrase=[62,0,66,69,0,74,71,0]
 const heard=Neighbors.listen(pluck(phrase,80),rate,80)
 assert.equal(heard.length,32)
 heard.forEach((note,i)=>assert.equal(note,phrase[i%8],'step '+i))
})
test('rain, footsteps and silence bring the bell instead of an invented tune',()=>{
 const n=rate*12
 const sounds={
  rain:Float32Array.from({length:n},()=>chance()*.2),
  steps:Float32Array.from({length:n},(_,i)=>chance()*Math.exp(-40*(i/rate%.6))),
  silence:new Float32Array(n)
 }
 for(const [name,pcm] of Object.entries(sounds)){
  const plan=Neighbors.meet({steps:Neighbors.listen(pcm,rate,80),bpm:80,duration:12})
  assert.equal(plan.who,'bell',name)
  assert.ok(Neighbors.along(plan).notes.length,name)
 }
})
test('tempo decides who picks up and every note stays in the song',()=>{
 assert.equal(Neighbors.meet({steps:tune,bpm:76}).who,'fiddle')
 assert.equal(Neighbors.meet({steps:tune,bpm:108}).who,'harmonica')
 const allowed=new Set(tune.map(n=>n%12))
 for(const bpm of [76,108]){
  const plan=Neighbors.meet({steps:tune,bpm}),{low}=Neighbors.people[plan.who]
  for(const {note} of Neighbors.along(plan).notes){
   assert.ok(allowed.has(note%12))
   assert.ok(note>=low&&note<=low+19)
  }
 }
})
test('they leave two bars alone and stay with a record whose length is not a whole bar',()=>{
 const bpm=80,step=30/bpm,steps=Array.from({length:37},(_,i)=>tune[i%8]),duration=37.4*step
 const part=Neighbors.along(Neighbors.meet({steps,bpm,duration}))
 assert.ok(part.notes.every(n=>n.time>=16*step-1e-6))
 // A short side goes round again, using the record's real length.
 const short=Neighbors.along(Neighbors.meet({steps:tune,bpm,duration:8.4*step}))
 assert.ok(Math.abs(short.seconds-4*8.4*step)<1e-9)
 assert.ok(Math.abs(short.notes[0].time-2*8.4*step)<1e-9)
})
test('the tune sent back is a short whole performance that ends at home',()=>{
 const plan=Neighbors.meet({steps:tune,bpm:80}),{seconds,notes}=Neighbors.alone(plan)
 assert.ok(seconds>20&&seconds<40)
 const last=notes.filter(n=>!n.low).pop()
 assert.equal(last.note%12,plan.root)
 assert.ok(last.time+last.hold<=seconds+1e-9)
})

// The station itself, with a clock that only moves when we say so.
function station(){
 const game=valley(),param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},
  setTargetAtTime(){},cancelScheduledValues(){}})
 const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param(),frequency:param(),detune:param(),Q:param()})
 const ctx={currentTime:0,createGain:node,createBufferSource:node,createBiquadFilter:node,createAnalyser:node,createOscillator:node,
  createBuffer(count,length,sampleRate){const data=Array.from({length:count},()=>new Float32Array(length));return {length,sampleRate,numberOfChannels:count,duration:length/sampleRate,getChannelData:i=>data[i]}}}
 game.Sound={ctx,musicBus:{}}
 const s={room:'music',source:'fm',day:1,minute:1200,elapsed:0,discover:{skyNotes:{lyra:true},broadcast:'lyra',airTime:0}}
 const said=[],api={toast:t=>said.push(t),save(){}}
 const run=seconds=>{for(let t=0;t<seconds;t+=.1){ctx.currentTime+=.1;s.elapsed+=.1;game.tick(s,{t:ctx.currentTime},api)}}
 return {game,s,run,said}
}
test('the first answer waits for a listener and arrives once',()=>{
 const {game,s,run,said}=station()
 s.source='vinyl';run(60)
 assert.equal(s.discover.answers,undefined)
 s.source='fm';run(4)
 assert.equal(s.discover.answers,undefined)
 run(24)
 assert.equal(s.discover.answers.lyra.who,'fiddle')
 assert.equal(game.Summit.guest(s).solo,false)
 run(40)
 assert.equal(said.length,1)
 assert.equal(game.notes.length,1)
})
test('the tune comes back the next morning, waits while you are out, and only once',()=>{
 const {game,s,run,said}=station()
 run(30);s.day=2;s.minute=10;run(5)
 assert.equal(game.Summit.guest(s).solo,false,'nobody plays just after midnight')
 s.minute=420;run(6)
 assert.equal(game.Summit.guest(s).solo,true)
 s.room='trail';run(90)
 assert.equal(s.discover.answers.lyra.learned,undefined)
 s.room='music';run(40)
 assert.equal(s.discover.answers.lyra.learned,2)
 assert.equal(game.Summit.guest(s).solo,false)
 s.day=3;run(60)
 assert.equal(game.Summit.guest(s).solo,false)
 assert.equal(said.length,2)
 assert.equal(game.notes.length,2)
})
test('changing the program sends the caller home and an older save has none',()=>{
 const {game,s,run}=station()
 run(30);s.discover.broadcast=null;run(1)
 assert.equal(game.Summit.guest(s),null)
 delete s.discover.answers;run(5)
 assert.equal(s.discover.answers,undefined)
})
