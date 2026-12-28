const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const originals={cass:84,dipper:96,lyra:76,northlight:72}
const additions={orion:'Winter Belt',cygnus:'Swan Flight',crown:'Northern Crown',dolphin:'Little Dolphin'}
const charts=[...Object.keys(originals),...Object.keys(additions)]
function load(){
 const game={handWords:t=>t,Path2D:class{rect(){}},Pressing:{find(){}},Discover:{add(room){
  if(room.rooms?.summit)game.transmit=room.tick
  if(room.enter)game.visit=room.enter
 }}}
 game.window=game
 for(const file of ['scores','patches','neighbors','summit','expansion'])runInNewContext(
  readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),game,{filename:file+'.js'})
 return game
}

test('only completed constellations leave scores at home, each with its own playable voice',()=>{
 const {Expansion,RackPatches,Summit}=load()
 const s={discover:{skyNotes:{}}},sounds=new Set()
 assert.equal(Expansion.sheets(s).length,0)
 for(const id of charts){
  const key='sky-'+id
  assert.equal(Expansion.patch(key,s),undefined)
  s.discover.skyNotes[id]=true
  const sheet=Expansion.sheets(s).find(page=>page.id===key)
  assert.ok(sheet,id)
  assert.equal(sheet.tune,additions[id]||Summit.title(id))
  const patch=Expansion.patch(key,s)
  assert.equal(patch.bars,2)
  assert.equal(patch.tempo,originals[id]||sheet.sky.tempo)
  assert.equal(patch.title,sheet.tune)
  assert.deepEqual(patch.notes,sheet.sky.notes)
  assert.deepEqual(RackPatches.restore(patch),patch)
  sounds.add(JSON.stringify(patch.params))
 }
 assert.equal(sounds.size,charts.length)
 assert.equal(Expansion.sheets(s).length,charts.length)
})

test('the patch book copies both bars including rests and never edits the saved summit arrangement',()=>{
 const {Expansion}=load()
 const take=Array(16).fill(0)
 take[3]=71;take[15]=74
 for(const id of ['cass','dolphin']){
  const s={discover:{skyNotes:{[id]:true},skyTakes:{[id]:take.slice()}}}
  const key='sky-'+id
  const part=Expansion.patch(key,s)
  assert.equal(Expansion.sheets(s)[0].sky.hand,true)
  assert.deepEqual(Array.from(part.notes,n=>[n[0],n[1]]),[[6,71],[30,74]])
  part.notes[1][1]=69
  assert.deepEqual(s.discover.skyTakes[id],take)
  assert.equal(Expansion.patch(key,s).notes[1][1],74)
 }
})

// Exercise the actual station renderer and clock with a silent Web Audio sink.
function receiver(){
 const node=()=>({connect(){},start(){},stop(){},gain:{cancelScheduledValues(){},setTargetAtTime(){}},frequency:{setTargetAtTime(){}},Q:{}})
 return {currentTime:0,createGain:node,createBufferSource:node,createBiquadFilter:node,createAnalyser:node,
  createBuffer(count,length,sampleRate){
   const data=Array.from({length:count},()=>new Float32Array(length))
   return {sampleRate,length,duration:length/sampleRate,getChannelData:i=>data[i]}
  }}
}
test('each chart broadcasts a stereo loop at the home score tempo and keeps its place across receivers',()=>{
 const radio=load(),ctx=receiver()
 radio.Sound={ctx,musicBus:{}}
 for(const id of charts){
  const s={room:'music',source:'fm',elapsed:30,discover:{skyNotes:{[id]:true},broadcast:id,airTime:28}}
  radio.visit(s)
  radio.transmit(s)
  const {buffer,offset,chart}=radio.Expansion.air(ctx)
  const {tempo}=radio.Expansion.patch('sky-'+id,s)
  assert.equal(chart.id,id)
  assert.equal(offset,2)
  assert.equal(radio.Summit.clock(s).bpm,tempo)
  // Each of 128 eighth notes is rounded to a whole sample.
  assert.equal(buffer.length,128*Math.round(30*buffer.sampleRate/tempo))
  for(const side of [0,1]){
   const pcm=buffer.getChannelData(side)
   assert.ok(pcm.every(Number.isFinite),id)
   assert.ok(pcm.some(v=>Math.abs(v)>.01),id)
  }
  ctx.currentTime+=1
  s.room='boathouse';s.discover.boatFM=true
  radio.transmit(s)
  assert.equal(radio.Expansion.air(ctx).buffer,buffer)
  assert.equal(radio.Expansion.air(ctx).offset,3)
 }
})
