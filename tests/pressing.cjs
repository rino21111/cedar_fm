const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const studio=readFileSync(join(__dirname,'../js/pressing.js'),'utf8')
const loops=readFileSync(join(__dirname,'../js/loops.js'),'utf8')
const deck=readFileSync(join(__dirname,'../js/deck.js'),'utf8')
const tick=()=>new Promise(resolve=>setImmediate(resolve))

// A fresh studio instance on each load, sharing only the committed data.
// Stage both stores until completion to exercise an aborted reservation.
function database(){
 const data={labels:new Map(),sound:new Map()}
 function request(result){
  const r={result}
  queueMicrotask(()=>r.onsuccess())
  return r
 }
 const db={...data,open:()=>request(db),transaction(names,mode){
  const changes=[]
  const tx={objectStore:name=>({
   getAll:()=>request(structuredClone([...data[name].values()])),
   get:key=>request(structuredClone(data[name].get(key))),
   put:(v,k)=>changes.push(()=>data[name].set(k,structuredClone(v))),
   delete:k=>changes.push(()=>data[name].delete(k))
  })}
  if(mode==='readwrite')queueMicrotask(()=>{
   if(db.full)return tx.onabort()
   changes.forEach(commit=>commit())
   tx.oncomplete()
  })
  return tx
 }}
 return db
}
class AudioBuffer{
 constructor(options){
  Object.assign(this,options)
  this.duration=this.length/this.sampleRate
  this.channels=Array.from({length:this.numberOfChannels},()=>new Float32Array(this.length))
 }
 getChannelData(i){return this.channels[i]}
}
function phrase(value=.25){
 const buffer=new AudioBuffer({length:16,sampleRate:32000,numberOfChannels:2})
 buffer.getChannelData(0).fill(value);buffer.getChannelData(1).fill(-value)
 return {buffer,bpm:98}
}
const cassette={id:'cassette1',group:'Field tapes',name:'Rain at the lake',detail:'Tape 2'}
const game=()=>({day:4,room:'music',minute:872,discover:{cutDraft:{title:'First light',print:'pier'}}})
async function load(indexedDB,parts=[cassette],layers=[]){
 const window={}
 runInNewContext(studio,{window,indexedDB,AudioBuffer,structuredClone,
  Spools:{current:()=>null},CedarLoops:{sources:()=>layers},CedarBeat:{bpm:()=>98},
  CedarFilm:{prints:()=>[{url:'pier'}]},
  ReelSources:{sides:()=>parts,ensemble:()=>layers.join(' + '),side:()=>phrase(.5)}})
 await window.Pressing.ready
 return window.Pressing
}
test('keeping a second performance leaves the sleeve and its chosen take untouched',async()=>{
 const db=database(),cut=await load(db),s=game()
 const a=await cut.keepTake(s,'Guitar',phrase())
 const row=(await cut.sources(s))[0]
 const side=await cut.prepare(a.id,s)
 assert.equal((await cut.pinSide(side,row,s)).id,a.id)
 s.discover.cutDraft.source=a.id
 const old=structuredClone(s)
 await cut.keepTake(s,'Pipes',phrase(-.5))
 await cut.releaseSide(a.id)
 assert.deepEqual(s,old)
 assert.equal(db.sound.size,2)
 const reload=await load(db)
 assert.equal((await reload.prepare(s.discover.cutDraft.source,s)).buffer.getChannelData(0)[0],.25)
})
test('the exact auditioned mix survives reuse of its source slot and a reload',async()=>{
 const db=database(),cut=await load(db),s=game()
 const side=await cut.prepare(cassette.id,s)
 const row=await cut.pinSide(side,cassette,s)
 assert.equal(s.discover.cutDraft.source,undefined)
 s.discover.cutDraft.source=row.id
 side.buffer.getChannelData(0).fill(.75)
 const reload=await load(db)
 const [saved,live]=await reload.sources(s)
 assert.equal(saved.name,cassette.name)
 assert.equal(saved.originalId,live.id)
 assert.equal(saved.duration,16/32000)
 const fromSleeve=await reload.prepare(saved.id,s)
 assert.equal(fromSleeve.buffer.getChannelData(0)[0],.5)
 assert.equal(fromSleeve.buffer.getChannelData(1)[15],-.5)
 assert.equal(fromSleeve.bpm,98)
 assert.equal((await reload.pinSide(fromSleeve,saved,s)).id,saved.id)
 assert.equal(db.sound.size,1)
 assert.equal((await reload.sources(game())).length,1)
})

test('a working tape, its case copy and the version on the sleeve share one choice until the audio changes',async()=>{
 const db=database(),s=game()
 const working={...cassette,stamp:71,version:'tape-1-71'}
 const studio=await load(db,[working])
 const pinned=await studio.pinSide(await studio.prepare(working.id,s),working,s)
 s.discover.cutDraft.source=pinned.id
 const filed={...working,id:'cut-filed',stamp:72}
 const reload=await load(db,[filed])
 const rows=await reload.sources(s)
 assert.equal(rows.length,1)
 assert.equal(rows[0].id,pinned.id)
 assert.equal(rows[0].alternative.id,filed.id)
 // Same name, same slot and length, different recording.
 const reused=await load(db,[{...working,version:'tape-1-73',stamp:73}])
 assert.deepEqual(Array.from(await reused.sources(s),row=>row.id),[pinned.id,working.id])
 assert.equal((await reused.prepare(pinned.id,s)).buffer.getChannelData(0)[0],.5)
})

test('a solo part is listed once, a layered jam still offers a combined side',async()=>{
 const s=game(),db=database()
 const parts=[{id:'part-guitar',name:'Guitar'},{id:'part-sax',name:'Tenor'}]
 const layers=['part-guitar']
 const studio=await load(db,parts,layers)
 assert.deepEqual(Array.from(await studio.sources(s),row=>row.id),['part-guitar','part-sax'])
 layers.push('part-sax')
 assert.deepEqual(Array.from(await studio.sources(s),row=>row.id),['jam','part-guitar','part-sax'])
})

test('the latest recording is first until a sleeve is started, and an unchanged mix does not appear twice',async()=>{
 const db=database(),s=game(),studio=await load(db,[{...cassette,stamp:1}])
 const take=await studio.keepTake(s,'Guitar',phrase())
 assert.equal((await studio.sources(s))[0].id,take.id)
 await tick()
 await studio.print(phrase(.35).buffer,93,5)
 const master=(await studio.sources(s)).find(item=>item.id==='master')
 const pinned=await studio.pinSide(await studio.prepare(master.id,s),master,s)
 s.discover.cutDraft.source=pinned.id
 const reload=await load(db,[{...cassette,stamp:Date.now()+100}])
 const options=await reload.sources(s)
 assert.deepEqual(Array.from(options,row=>row.id),[pinned.id,cassette.id,take.id])
 assert.equal(options[0].alternative.id,'master')
})

test('an archived master and its replacement can both be auditioned, with no duplicate draft labels',async()=>{
 const db=database(),cut=await load(db),s=game()
 await cut.print(phrase(.25).buffer,92,4)
 const master=(await cut.sources(s)).find(o=>o.id==='master')
 const pinned=await cut.pinSide(await cut.prepare(master.id,s),master,s)
 s.discover.cutDraft.source=pinned.id
 await cut.print(phrase(-.25).buffer,112,5)
 const reload=await load(db)
 const rows=await reload.sources(s)
 assert.equal(rows.filter(o=>o.id===pinned.id).length,1)
 const old=await reload.prepare(pinned.id,s),now=await reload.prepare('master',s)
 assert.equal(old.bpm,92);assert.equal(now.bpm,112)
 assert.equal(old.buffer.getChannelData(0)[0],.25)
 assert.equal(now.buffer.getChannelData(0)[0],-.25)
 db.full=true
 await assert.rejects(reload.cut({title:'A',photo:'pier'},s,old),/storage/)
 assert.equal(reload.list().length,0)
 assert.equal((await reload.prepare(pinned.id,s)).bpm,92)
})
test('quota failure, stale completions and simultaneous tabs never overwrite the last good reservation',async()=>{
 const db=database(),tab=await load(db),s=game()
 const reserve=(cut,n)=>cut.pinSide({id:cassette.id,...phrase(n)},cassette,s)
 const a=await reserve(tab,.5)
 s.discover.cutDraft.source=a.id
 db.full=true
 await assert.rejects(reserve(tab,-.5),/No space/)
 assert.equal(db.labels.size,1)
 assert.equal(db.sound.size,1)
 db.full=false
 const other=await load(db)
 const [b,c]=await Promise.all([reserve(tab,-.25),reserve(other,.75)])
 await tab.releaseSide(b.id)
 const restored=await load(db)
 assert.equal((await restored.prepare(a.id,s)).buffer.getChannelData(0)[0],.5)
 assert.equal((await restored.prepare(c.id,s)).buffer.getChannelData(0)[0],.75)
 await assert.rejects(restored.prepare(b.id,s),/unavailable/)
 await assert.rejects(tab.pinSide({id:'jam',...phrase()},cassette,s),/Choose a take/)
})
test('a finished disc keeps the sleeve data and sound after its draft goes away',async()=>{
 const db=database(),cut=await load(db),s=game()
 const tape=await cut.pinSide({id:cassette.id,...phrase()},cassette,s)
 const side=await cut.prepare(tape.id,s)
 const meta={title:'Inlet',note:'Taken at dawn',photo:'pier',jacket:{x:.1,y:.6,zoom:1.5,stock:3},place:'lake',photoTime:'06:30',photoDay:2}
 const record=await cut.cut(meta,s,side)
 await cut.releaseSide(tape.id)
 assert.equal(db.sound.size,1)
 assert.equal(record.source,cassette.id)
 assert.equal(record.takeName,cassette.name)
 assert.notEqual(record.jacket,meta.jacket)
 const reload=await load(db)
 const disc=reload.find(record.id)
 for(const [key,value] of Object.entries(meta))assert.deepEqual(disc[key],value)
 assert.equal((await reload.ensure(disc.id)).getChannelData(1)[10],-.25)
})
test('without storage, draft copies remain usable in this tab only',async()=>{
 const cut=await load(),s=game()
 assert.equal(cut.persistent,false)
 const row=await cut.pinSide({id:cassette.id,...phrase()},cassette,s)
 const side=await cut.prepare(row.id,s)
 assert.equal(side.buffer.getChannelData(0)[0],.25)
 const record=await cut.cut({photo:'pier',title:'Evening'},s,side)
 assert.equal(record.jacket,undefined)
 const reload=await load()
 await assert.rejects(reload.prepare(row.id,s),/unavailable/)
})

// Exercise the same transport and Keep buttons as the instrument views.
function instrument(s,Pressing,performance){
 const noop=()=>{},buttons={},window={}
 const node=()=>({
  dataset:{},setAttribute:noop,getAttribute:noop,classList:{toggle:noop},
  append:noop,isConnected:true,remove(){this.isConnected=false},getClientRects(){return this.isConnected?[{}]:[]},
  set innerHTML(html){
   this.children=[node(),node()]
   this.children[1].hidden=true
   if(html.includes('duet-lights'))this.lastChild={children:Array.from({length:8},node)}
  },
  firstChild:{},lastChild:{}
 })
 let run=true
 const CedarBeat={bpm:()=>98,onStep:noop,position:()=>2,running:()=>run,playing:()=>run,release:noop,stop(){run=false}}
 s.discover.instruments={beat:true}
 s.discover.beats={bank:0,patterns:[{steps:[[1]],level:[1],mute:[false]}]}
 runInNewContext(loops,{window,CedarBeat,Pressing,Sound:{ctx:{currentTime:4}},
  document:{createElement:node,addEventListener:noop,removeEventListener:noop},
  performance:{now:()=>100},requestAnimationFrame:noop,cancelAnimationFrame:noop,
  ReelSources:{performance,ensemble:()=>'808'}})
 const band=window.CedarLoops
 band.bind(s,noop,noop)
 const ui=band.mount(node(),'guitar',s,{bindTap(b,click){buttons[b.dataset.control]=Object.assign(b,{click})},save:noop,toast:noop})
 return {band,buttons,ui}
}
test('keeping a looping backing once still allows new notes and changed sounds',async()=>{
 const cut=await load(database()),s=game()
 s.patch={notes:[]}
 let runs=0
 const {buttons,band}=instrument(s,cut,()=>{runs++;return phrase()})
 buttons.keep.click()
 await tick()
 assert.equal(buttons.keep.textContent,'At lathe')
 assert.equal(buttons.keep.disabled,true)
 buttons.keep.click()
 await tick()
 assert.equal(runs,1)
 s.discover.beats.patterns[0].level[0]=.43
 buttons.layers.click()
 assert.equal(buttons.keep.disabled,false)
 buttons.keep.click()
 await tick()
 assert.equal(runs,2)
 buttons.arm.click()
 assert.equal(buttons.keep.textContent,'Keep take')
 buttons.arm.click()
 band.input('guitar',[64,.72,0])
 buttons.layers.click()
 assert.equal(buttons.keep.disabled,false)
 buttons.keep.click()
 await tick()
 assert.equal(runs,3)
 assert.equal(cut.keptTakes().length,3)
})

test('cancelling before the first loop note keeps a phrase and playing through a save starts the next one',async()=>{
 const cut=await load(database()),s=game()
 const notes=[]
 let finish
 const {buttons,band}=instrument(s,cut,(ids,state,lead)=>{
  notes.push(Array.from(lead.notes,n=>n.data[0]))
  return new Promise(resolve=>{finish=resolve})
 })
 band.input('guitar',[62,.8,2])
 buttons.arm.click()
 buttons.arm.click()
 buttons.keep.click()
 band.input('guitar',[65,.8,1])
 finish(phrase())
 await tick()
 buttons.keep.click()
 finish(phrase())
 await tick()
 assert.deepEqual(notes,[[62],[65]])
})

test('stop, background, keep and immediately leave for the lathe while the guitar renders',async()=>{
 const cut=await load(database()),s=game()
 let finish,captured
 const {band,buttons,ui}=instrument(s,cut,(ids,state,lead)=>{
  captured={ids,lead}
  return new Promise(resolve=>{finish=resolve})
 })
 band.input('guitar',[62,.8,2])
 buttons.transport.click()
 assert.equal(buttons.keep.disabled,false)
 band.leave()
 buttons.keep.click()
 ui.destroy()
 assert.equal(captured.ids.length,0)
 assert.equal(captured.lead.notes[0].data[0],62)
 assert.equal(cut.keeping,true)
 const opening=cut.sources(s)
 await tick()
 finish(phrase())
 const [row]=await opening
 assert.equal(row.name,'Take 01 · Guitar')
 assert.equal(cut.keeping,false)
 assert.equal((await cut.prepare(row.id,s)).buffer.getChannelData(0)[0],.25)
})
test('a failed render or full disk does not block the other takes',async()=>{
 const db=database(),cut=await load(db),s=game()
 const saved=cut.keepTake(s,'Keys',phrase(.5))
 const failed=cut.keepTake(s,'Guitar',Promise.reject(Error('No sound')))
 const opening=cut.sources(s)
 await assert.rejects(failed,/No sound/)
 const first=await saved
 assert.equal((await opening)[0].id,first.id)
 db.full=true
 const full=cut.keepTake(s,'808',phrase())
 const again=cut.sources(s)
 await assert.rejects(full,/No space/)
 assert.equal((await again)[0].id,first.id)
 assert.equal(cut.keeping,false)
})
test('a take pinned to a sleeve survives decoded audio eviction and reload',async()=>{
 const db=database(),cut=await load(db),s=game()
 const first=await cut.keepTake(s,'Pipes',phrase())
 s.discover.cutDraft.source=first.id
 for(let i=0;i<10;i++)await cut.keepTake(s,'Guitar',phrase(-.5))
 assert.equal(cut.buffer(first.id),null)
 assert.equal((await cut.ensure(first.id)).getChannelData(0)[0],.25)
 const reload=await load(db)
 assert.equal(reload.keptTakes().length,11)
 assert.equal((await reload.prepare(s.discover.cutDraft.source,s)).buffer.getChannelData(0)[0],.25)
})

async function mixer(s,Pressing){
 const noop=()=>{},window={addEventListener:noop}
 let controls
 runInNewContext(deck,{window,Pressing,document:{addEventListener:noop},
  setTimeout:noop,clearTimeout:noop,console:{warn:noop},Sound:{ctx:{}},
  OpenReel:{open(host,s,api,deck){controls=deck;return {}}},
  Tape:{silence:noop,reel:()=>null,caseSources:()=>[]},
  ReelSources:{list:()=>[{id:'part-keys',name:'Keys',bpm:75,bars:2}],
   render:async(id,s,ctx,bpm)=>{
    assert.equal(id,'part-keys')
    assert.equal(bpm,98)
    return phrase(-.5).buffer
   }}})
 window.Spools.open({},s,{save:noop})
 await tick()
 return controls
}
test('transfer a kept take to the four-track, match a loop to it, and preserve both on failure',async()=>{
 const db=database(),cut=await load(db),s=game()
 let finish
 const writing=cut.keepTake(s,'Tenor',new Promise(resolve=>{finish=resolve}))
 const desk=await mixer(s,cut)
 assert.equal(desk.status().busy,true)
 finish(phrase())
 const first=await writing
 assert.equal(desk.status().busy,false)
 const row=desk.sources()[0]
 assert.equal(row.group,'My takes')
 assert.equal(row.id,first.id)
 assert.equal(await desk.load(0,row.id),true)
 assert.equal(desk.status().duration,first.duration)
 assert.equal(await desk.load(1,'part-keys'),true)
 assert.equal(desk.state.bpm,98)
 const other=await cut.keepTake(s,'Pipes',phrase(-.25))
 db.full=true
 assert.equal(await desk.load(0,other.id),false)
 assert.equal(desk.state.tracks[0].source,first.id)
 assert.equal(desk.status().busy,false)
 db.full=false
 db.sound.delete(other.id)
 const reload=await load(db),again=await mixer(s,reload)
 assert.equal(await again.load(1,other.id),false)
 assert.equal(again.state.tracks[1].source,'part-keys')
 const {tracks}=await reload.readDesk()
 assert.equal(tracks[0].getChannelData(0)[0],.25)
 assert.equal(tracks[1].getChannelData(0)[0],-.5)
})

test('the lathe hides the unchanged live version of a kept loop, even after reopening',async()=>{
 const db=database(),s=game(),live={id:'part-guitar',name:'Guitar loop',version:'guitar-a'}
 const studio=await load(db,[live],[live.id])
 const kept=await studio.keepTake(s,'Guitar',{...phrase(),version:live.version})
 const reopened=await load(db,[live],[live.id])
 assert.deepEqual(Array.from(await reopened.sources(s),item=>item.id),[kept.id])
 live.version='guitar-b'
 assert.deepEqual(Array.from(await reopened.sources(s),item=>item.id),[kept.id,live.id])
})
