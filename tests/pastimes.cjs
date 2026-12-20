const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

// Exercise the room registry in the same order as the game. Multiple
// targets can share a surface. As in hit(), the last entry takes priority.
function setup(){
 const g={RailPostcards:{},SceneRaster:{snap:x=>x},CedarLibrary:{hasBooks:()=>true}}
 g.window=g
 vm.createContext(g)
 for(const script of ['discover','activities','road','bike','paperfold','pastimes','home']){
  vm.runInContext(readFileSync(join(__dirname,'../js',script+'.js'),'utf8'),g,{filename:script})
 }
 const s={room:'yard',day:4,minute:470,discover:{},p:{x:116,y:441},duck:{},dog:{},lamps:{},open:{}}
 function tap(x,y,expected){
  const a=g.House.items(s).reverse().find(o=>x>=o.l&&x<=o.l+o.w&&y>=o.t&&y<=o.t+o.h)
  assert.equal(a?.id,expected,s.room+' at '+x+', '+y)
  if(!a)return
  assert.ok(g.House.coords(s.room,a.x,a.y),a.id+' can be reached on foot')
 }
 return {s,g,tap}
}

test('the pump, rack, bike and car controls have distinct targets',()=>{
 const {tap}=setup()
 tap(277,151,'bikestand')
 tap(368,244,'bikestand')
 tap(302,207,'rideBike')
 tap(405,218,'plug')
 tap(255,204,'bell')
 tap(218,207,'bikeLight')
})

test('the kite leaves room for both flower patches and the bicycle',()=>{
 const {s,tap}=setup()
 s.room='meadow'
 tap(858,338,'sportkite')
 tap(843,380,'sportkite')
 tap(764,352,'posy')
 tap(858,502,'posy')
 tap(122,369,'rideExit')
})

test('books, binoculars and the mug remain usable next to the writing paper',()=>{
 const {s,tap}=setup()
 s.room='bed'
 tap(146,417,'takeBinoculars')
 tap(197,468,'books')
 s.cup='hand'
 tap(237,417,'table')
 tap(209,417,'paperfold')
 s.cup='bed'
 tap(202,417,'paperfold')
 tap(236,417,'mug')
})

test('only a saved plane opens directly onto the flight line',()=>{
 const {s,g,tap}=setup()
 const opened=[],api={device:(...a)=>opened.push(a)}
 s.room='bed'
 g.Discover.handle('use','paperfold',s,api)
 s.room='deck'
 s.discover.paperPlanes={draft:{},planes:[]}
 tap(160,191,undefined)
 const book=s.discover.paperPlanes
 book.planes.push({id:1},{id:2})
 book.select=1
 tap(160,191,'paperfold')
 tap(160,252,'seat')
 assert.equal(g.PaperFold.latest(s).id,1)
 g.Discover.handle('use','paperfold',s,api)
 assert.deepEqual(opened,[['paperfold',undefined],['paperfold','fly']])
})

test('activity pages retain their first stamp if reopened in a different room',()=>{
 const {s,g:{FieldActivities:a}}=setup()
 const ids=['bikestand','sportkite','paperfold']
 for(const [i,room] of ['yard','meadow','bed'].entries()){
  s.room=room
  a.start(s,ids[i])
 }
 s.room='deck';s.day++
 a.start(s,'paperfold')
 const pages=Array.from(a.list(s),p=>[p.id,p.room,p.day])
 assert.deepEqual(pages,[['bikestand','yard',4],['sportkite','meadow',4],['paperfold','bed',4]])
})
