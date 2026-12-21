const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const noop=()=>{}
function house(){
 const game={
  addEventListener:noop,document:{addEventListener:noop},
  House:{names:{music:'Music room',refuge:'Refuge'}},
  CedarBeat:{onStep:noop,running:()=>false,playing:()=>false},
  Tape:{reel:noop,caseSources:()=>[]},CedarFish:{fish:[]},CedarBirds:{birds:[]},
  CedarLibrary:{ids:[]},Expansion:{cases:{}},Pantry:{ids:[]},
  Records:{collection:()=>[],albums:{}}
 }
 game.window=game
 for(const f of ['discover','session','activities','collections','loops','reelsources']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),game,{filename:f+'.js'})
 }
 return game
}

test('the refuge and music room have no pipe pickup or missing discovery, even on old saves',()=>{
 const {Discover,CedarSession,FieldActivities:activities,FieldCollections:journal}=house()
 const s={room:'refuge',discover:{}}
 const inRoom=r=>{
  const ids=[]
  s.room=r
  Discover.each('items',s,id=>ids.push(id))
  return ids
 }
 assert.deepEqual(inRoom('refuge'),[])
 assert.deepEqual(inRoom('lodge'),['found-sax'])
 assert.deepEqual(inRoom('basement'),['found-beat'])
 assert.equal(Discover.handle('use','found-flute',s),false)
 assert.equal(CedarSession.inspect('flute',s),false)
 const notes={'a-flute':'That passage worked.','d-3':'A cold night.'}
 s.discover.journal={notes,days:[{id:'found-flute',day:3},{id:'found-sax',day:4}]}
 journal.sync(s)
 assert.equal(s.discover.instruments.flute,undefined)
 assert.equal(s.discover.instruments.sax.day,4)
 s.discover.instruments.flute={day:3}
 s.discover.journal.activities.flute={day:3}
 journal.sync(s)
 assert.deepEqual(inRoom('music'),['found-sax'])
 assert.deepEqual(Array.from(journal.catalog(s).secrets,t=>t.id),['found-sax'])
 assert.deepEqual(Array.from(activities.list(s),t=>t.id),['sax'])
 assert.equal(s.discover.journal.notes['a-flute'],'That passage worked.')
 assert.equal(s.discover.journal.notes['d-3'],'A cold night.')
})

test('saved pipe takes are available to the four-track and lathe without a live layer',()=>{
 const {CedarLoops:band,ReelSources:tapes}=house()
 const s={discover:{},patch:{tempo:98}}
 const recording=()=>tapes.list(s).find(t=>t.id==='part-flute')
 assert.equal(recording(),undefined)
 const events=[[2,69,.51,0,1],[3.4,69,.47,-.05,0],[6,0]]
 s.discover.windPart={kind:'flute',events}
 band.bind(s,noop,noop)
 assert.equal(s.discover.windPart,undefined)
 assert.deepEqual(s.discover.parts.flute.events,events)
 assert.equal(recording().group,'My takes')
 assert.equal(recording().bars,2)
 assert.equal(recording().bpm,98)
 assert.ok(tapes.sides(s).some(t=>t.id==='part-flute'))
 band.arm('flute')
 band.toggle('flute')
 assert.equal(band.status('flute').armed,false)
 assert.equal(band.status('flute').saved,false)
 assert.equal(band.sources().length,0)
 s.discover.windPart={kind:'sax',events}
 const restored=JSON.parse(JSON.stringify(s))
 band.bind(restored,noop,noop)
 assert.equal(band.status('sax').saved,true)
 assert.ok(tapes.sides(restored).some(t=>t.id==='part-flute'))
 assert.ok(tapes.sides(restored).some(t=>t.id==='part-sax'))
})
