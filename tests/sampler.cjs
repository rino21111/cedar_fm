// Small audio fixtures exercise the same WAV cutter, catalog and cassette
// reader used by the real recorder, including mono safety copies.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function bench(indexedDB){
 const browser={addEventListener(){},setTimeout,clearTimeout,indexedDB}
 browser.window=browser
 for(const file of ['sampler','tape'])runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),browser)
 return browser
}
function fixture(b,channels=2,hz=44100){
 const data=Int16Array.from({length:2*hz*channels},(_,i)=>1000+(i%channels)*6000+Math.floor(i/channels)%1100)
 return {id:1,stamp:133,name:'Water',field:{stamp:'Inlet · Day 04 · 08:45 · Clear'},wave:b.Tape.wav(data,hz,channels),duration:2}
}
test('a sub-second cut preserves stereo order, time, the original tape and the transient',()=>{
 const b=bench(),sam=b.CedarSampler,t=fixture(b)
 const original=Buffer.from(t.wave).toString('base64')
 const clip=sam.cut(t,.25,.35)
 assert.equal(clip.duration,.1)
 assert.equal(clip.whole,false)
 const pcm=new Int16Array(clip.wave,44)
 assert.equal(pcm.length,8820)
 assert.equal(pcm[0],0)
 assert.equal(pcm.at(-1),0)
 assert.equal(pcm[200],new Int16Array(t.wave,44)[22050+200])
 assert.equal(pcm[201]-pcm[200],6000)
 assert.equal(Buffer.from(t.wave).toString('base64'),original)
 assert.throws(()=>sam.cut(t,.32,.31))
 assert.throws(()=>sam.cut(t,1,1.01))
 assert.throws(()=>sam.cut(t,NaN,1))
})
test('an older 16 kHz mono cassette retains its original timing and uncut samples',()=>{
 const b=bench(),sam=b.CedarSampler,t=fixture(b,1,16000)
 const copy=sam.cut(t,0,t.duration)
 assert(copy.whole)
 assert.notEqual(copy.wave,t.wave)
 assert(Buffer.from(t.wave).equals(Buffer.from(copy.wave)))
 const clip=sam.cut(t,0,.25)
 const shape=sam.format(clip.wave)
 assert.equal(shape.rate,16000)
 assert.equal(shape.channels,1)
 assert.equal(shape.frames,4000)
 assert.equal(new Int16Array(clip.wave,44)[0],1000)
})
test('without storage a kept sound remains playable and exportable for this visit',async()=>{
 const b=bench(),sam=b.CedarSampler,t=fixture(b)
 const mark=await sam.keep(t,'Raindrop',.3,1.5)
 assert.equal(mark.temporary,true)
 assert.equal(sam.available()[0].kind,'sample')
 assert.equal(b.Tape.caseSources('Cassettes')[0].id,mark.id)
 const a=await sam.read(mark.id)
 const shorter=await sam.keep(a,'Tick',.1,.4)
 assert.equal(shorter.offset,.4)
 assert.equal(shorter.slot,t.id)
 assert.equal(shorter.field.stamp,t.field.stamp)
 new Uint8Array(a.wave).fill(0)
 assert.equal(Buffer.from((await sam.read(mark.id)).wave).subarray(0,4).toString(),'RIFF')
 await sam.remove(mark.id)
 await assert.rejects(sam.read(mark.id))
 assert.equal((await sam.read(shorter.id)).duration,.3)
})
// Reopen the stores in a fresh window. Read counts catch eager sample
// decoding, which would make loading a long-lived game expensive on phones.
function shelf(){
 const labels=new Map(),audio=new Map()
 const api={reads:0,full:false}
 const store=m=>({
  add(x,key=x.id){if(api.full)throw Error('Full');m.set(key,structuredClone(x))},
  get(key){api.reads++;return {result:structuredClone(m.get(key))}},
  getAll(){return {result:structuredClone([...m.values()])}},
  delete(key){m.delete(key)}
 })
 api.open=()=>{
  const r={result:{transaction(){
   const tx={objectStore:name=>store(name==='audio'?audio:labels),abort(){tx.cancel=true}}
   queueMicrotask(()=>tx.cancel?tx.onabort():tx.oncomplete())
   return tx
  }}}
  queueMicrotask(()=>r.onsuccess())
  return r
 }
 return api
}
test('case labels load without audio and reusing a cassette leaves its chosen sound intact',async()=>{
 const db=shelf(),b=bench(db),sam=b.CedarSampler,t=fixture(b)
 const a=await sam.keep(t,'A')
 const cut=await sam.keep(t,'B',.55,.88)
 assert(!a.temporary)
 new Uint8Array(t.wave).fill(0)
 assert.equal(db.reads,0)
 const again=bench(db).CedarSampler
 await again.init()
 assert.equal(again.size,2)
 assert.equal(db.reads,0)
 const kept=await again.read(a.id)
 assert.equal(kept.name,'A')
 assert.equal(new Int16Array(kept.wave,44)[0],1000)
 assert.equal(db.reads,1)
 db.full=true
 const extra=await again.keep(kept,'New tape')
 assert(extra.temporary)
 const reopened=bench(db).CedarSampler
 await reopened.init()
 assert.equal(reopened.size,2)
 await reopened.remove(a.id)
 assert.equal((await reopened.read(cut.id)).duration,.33)
})
