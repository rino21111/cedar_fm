// The cassette, the case, and a device playing from it have different
// lifetimes. Exercise the recorder's real cut/copy path with no IndexedDB.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

async function studio(){
 const ctx={createBuffer(numberOfChannels,length,sampleRate){
  const channels=Array.from({length:numberOfChannels},()=>new Float32Array(length))
  return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:i=>channels[i]}
 }}
 const slots=[]
 const game={addEventListener(){},setTimeout,clearTimeout,Sound:{ctx},
  CedarBirds:{birds:[{id:'loon',name:'Common loon'},{id:'crow',name:'Crow'}]}}
 game.window=game
 for(const file of ['sampler','tape','sounds'])vm.runInNewContext(
  readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),game,{filename:file+'.js'})
 const {Tape,CedarSampler:shelf,CedarSounds:bank}=game
 function cassette(stamp=32,value=8192){
  const pcm=Int16Array.from({length:16000},(_,i)=>i%2?value:-value)
  return {id:0,stamp,name:'Little falls',wave:Tape.wav(pcm,8000,2),duration:1}
 }
 Tape.reel=i=>slots[i]
 const beat={bank:0,patterns:[{samples:[]},{samples:[]}]}
 const state={patch:{params:{},slots:[]},discover:{beats:beat},birding:{sightings:{}}}
 bank.bind(state,Promise.resolve())
 await bank.ready()
 return {ctx,slots,bank,shelf,state,game,beat,cassette}
}

test('one catalog keeps a named tape, its cut and a live slot distinct across overwrite',async()=>{
 const {bank,shelf,ctx,slots,cassette}=await studio()
 assert.deepEqual(Array.from(bank.list(),t=>t.id),['whistle'])
 slots[0]=cassette()
 const copy=await shelf.keep(slots[0],slots[0].name)
 const cut=await shelf.keep(slots[0],'Drop',.125,.375)
 assert.equal(copy.temporary,true)
 assert.deepEqual(Array.from(bank.list(),t=>t.id),[cut.id,copy.id,'whistle'])
 assert.equal(bank.find('tape1').name,'Little falls')
 const left=id=>bank.buffer(ctx,id).getChannelData(0)[80]
 assert.equal(left('tape1'),-.25)
 slots[0]=cassette(33,16384)
 assert.equal(left('tape1'),-.5)
 assert.equal(await bank.warm(copy.id),true)
 assert.equal(left(copy.id),-.25)
 assert.equal(await bank.warm(cut.id),true)
 const audio=bank.buffer(ctx,cut.id)
 assert.equal(audio.duration,.25)
 assert.equal(audio.getChannelData(1)[80],.25)
 assert.equal(left(cut.id),-.25)
 assert.equal(bank.gain(audio),bank.gain(audio))
 assert.ok(bank.gain(audio)>0)
 assert.equal(bank.list().filter(t=>t.group==='Tapes').length,2)
 assert.equal(bank.find(cut.id).name,'Drop')
 await shelf.remove(cut.id)
 assert.equal(await bank.warm(cut.id),false)
 assert.equal(bank.buffer(ctx,cut.id),undefined)
 assert.equal(left(copy.id),-.25)
})

test('filing a whole tape under a new name leaves one useful choice on every instrument',async()=>{
 const {bank,shelf,slots,cassette}=await studio()
 slots[0]=cassette()
 const saved=await shelf.keep(slots[0],'Deck chimes')
 const tapes=()=>Array.from(bank.list().filter(row=>row.whole),row=>row.id)
 assert.deepEqual(tapes(),[saved.id])
 assert.equal(bank.find(saved.id).name,'Deck chimes')
 assert.equal(bank.find('tape1').name,'Little falls')
 slots[0]=cassette(77)
 assert.deepEqual(tapes(),[saved.id,'tape1'])
})

test('only photographed species play and each call is frozen once for identical notes',async()=>{
 const {game,bank,ctx,state}=await studio()
 let issued=0
 game.Sound.fieldCall=(id,add)=>{
  assert.equal(id,'loon')
  const b=ctx.createBuffer(1,800,8000)
  b.getChannelData(0).fill(.4)
  issued++;add(b,.2)
 }
 assert.equal(bank.buffer(ctx,'loon'),undefined)
 state.birding.sightings.loon={best:{room:'deck'}}
 assert.deepEqual(Array.from(bank.list(),q=>q.id),['loon','whistle'])
 assert.equal(bank.buffer(ctx,'crow'),undefined)
 const one=bank.buffer(ctx,'loon')
 assert.equal(bank.buffer(ctx,'loon'),one)
 assert.equal(issued,1)
 assert.ok(one.getChannelData(0)[10]>.07)
 assert.ok(bank.buffer(ctx,'whistle').duration>.7)
})

test('eight pads, a keyboard, and a print of replaced hits survive competing auditions',async()=>{
 const {bank,beat,ctx,shelf,cassette,state}=await studio()
 const ids=[]
 for(let i=0;i<20;i++)ids.push((await shelf.keep(cassette(i),'Tap '+i,0,.12)).id)
 beat.patterns[0].samples=ids.slice(0,8)
 state.patch.params.clip=ids[8]
 state.patch.slots.push({params:{clip:ids[9]}})
 assert.equal(bank.inUse(ids[9]),true)
 assert.equal(bank.inUse(ids[10]),false)
 for(const id of ids){
  assert.equal(await bank.warm(id),true)
  assert.ok(bank.buffer(ctx,id))
 }
 for(const id of ids.slice(0,9))assert.ok(bank.buffer(ctx,id))
 await bank.schedule(ids.slice(9),async()=>{
  await Promise.resolve()
  for(const id of ids)assert.ok(bank.buffer(ctx,id))
 })
 for(const id of ids.slice(0,9))assert.ok(bank.buffer(ctx,id))
 await assert.rejects(bank.schedule(['cut-deleted-1'],()=>assert.fail('must not print silence')),/missing/)
})

test('an unreadable file stops passive retries but explicit reloading works',async()=>{
 const {bank,ctx,shelf,cassette}=await studio()
 const {id}=await shelf.keep(cassette(),'Water',0,.25)
 const read=shelf.read
 let reads=0
 shelf.read=async()=>{reads++;throw Error('unavailable')}
 assert.deepEqual(await Promise.all([bank.warm(id),bank.warm(id)]),[false,false])
 assert.equal(bank.find(id).missing,true)
 for(let i=0;i<32;i++)assert.equal(bank.buffer(ctx,id),undefined)
 await Promise.resolve()
 assert.equal(reads,1)
 shelf.read=read
 assert.equal(await bank.warm(id),true)
 assert.equal(bank.find(id).missing,false)
 assert.equal(bank.buffer(ctx,id).duration,.25)
})

test('deleting a cut during a pending read cannot bring it back',async()=>{
 const {bank,ctx,shelf,cassette}=await studio()
 const {id}=await shelf.keep(cassette(),'Tap',0,.125)
 const material=await shelf.read(id)
 let resume,request
 const started=new Promise(r=>request=r)
 shelf.read=()=>new Promise(r=>{resume=r;request()})
 const result=bank.warm(id)
 await started
 await shelf.remove(id)
 resume(material)
 assert.equal(await result,false)
 assert.equal(bank.buffer(ctx,id),undefined)
})

test('the lathe uses one whole recording from the shared case and leaves shorter cuts in the mixer',async()=>{
 const {game,slots,state,cassette,shelf}=await studio()
 vm.runInNewContext(readFileSync(join(__dirname,'../js/reelsources.js'),'utf8'),game)
 const sides=()=>game.ReelSources.sides(state)
 slots[0]=cassette()
 const original=sides()[0]
 assert.equal(original.id,'cassette0')
 const copy=await shelf.keep(slots[0],'Creek')
 await shelf.keep(slots[0],'Splash',.1,.3)
 const filed=sides()
 assert.equal(filed.length,1)
 assert.equal(filed[0].id,copy.id)
 assert.equal(filed[0].version,original.version)
 slots[0]=cassette(56)
 const both=sides()
 assert.equal(both.length,2)
 assert.notEqual(both[0].version,both[1].version)
})
