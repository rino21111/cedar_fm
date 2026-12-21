const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/clay-glaze.js'),'utf8'),{window})
const {model:m,atlas}=window.ClayFinish
const copy=c=>JSON.parse(JSON.stringify(c))
const pot=()=>({
 body:1,stage:'glaze',angle:0,h:142,depth:127,footH:7,form:Array(12).fill(90),open:78,
 seed:318,rim:Array(32).fill(0),wall:Array(12).fill(12),relief:Array(384).fill(0)
})
function closeKiln(c,hours=8){
 assert.ok(m.fire(c,hours))
 assert.equal(c.stage,'fired')
 assert.equal(c.firing,hours+' hours')
}
function wipe(c){for(let j=0;j<64;j+=4)m.wipeFoot(c,j/64)}
function pour(c,id,duration){
 for(let j=1;j<=Math.round(duration*21);j++)m.pour(c,.5,id,1,j/21)
}
test('glaze maps round trip full and empty wraps, preserving overglaze and fine lines',()=>{
 const c=pot(),d=m.bed(c)
 assert.deepEqual(m.unpack(m.pack(d)),d)
 m.daub(c,1,0,.45,5,11,14)
 m.daub(c,1,0,.45,2,9,5)
 const index=Math.round(.45*(m.outer.y-1))*m.outer.x
 assert.ok(d[index]&&d[index+m.outer.x-1])
 const p=d[index]
 assert.equal((p>>6)&7,5)
 assert.equal((p>>9)&7,2)
 assert.ok(p>>12)
 m.commit(c)
 assert.ok(c.glazeMap.length<800)
 assert.deepEqual(m.bed(copy(c)),d)
 assert.deepEqual(atlas(copy(c)).outer,atlas(c).outer)
})
test('dipping leaves a tide line, follows a curved handle, and wets the whole foot',()=>{
 const c=pot(),a=m.outer
 c.grip={reach:40,bend:0,bond:1}
 m.dip(c,.55,.28,2,13)
 const map=m.bed(c)
 const at=x=>map[52*a.x+x]&63
 assert.equal(at(a.x*.25),0)
 assert.equal(at(a.x*.75),13)
 assert.equal(map[m.grip],0)
 assert.equal(map[m.grip+63]&63,13)
 assert.ok(m.dirtyFoot(c))
 m.wipeFoot(c,0)
 assert.ok(m.dirtyFoot(c))
 wipe(c)
 assert.ok(!m.dirtyFoot(c))
 closeKiln(c)
 assert.ok(!c.stuck)
 assert.equal(c.coatNames,'Indigo')
})
test('a well timed pour lines the inside, a longer pour spills down the outer wall',()=>{
 const short=pot(),full=pot(),spill=pot()
 pour(short,0,.58);pour(full,0,1.29);pour(spill,0,1.86)
 const outside=c=>m.bed(c).slice(0,m.inner.start).some(Boolean)
 assert.ok(!outside(full))
 assert.ok(outside(spill))
 closeKiln(short);closeKiln(full)
 assert.ok(short.lined<.55)
 assert.ok(full.lined>.9)
 assert.equal(full.stuck,false)
})
test('a bare foot, excess ash, and untouched foot glaze leave different firing evidence',()=>{
 const light=pot(),heavy=pot(),touched=pot()
 for(const c of [light,heavy,touched]){
  m.dip(c,.82,.02,4,c===heavy?58:14)
  if(c!==touched)wipe(c)
  closeKiln(c)
 }
 assert.ok(!light.stuck)
 assert.ok(touched.stuck)
 assert.ok(heavy.notes.some(note=>note.includes('ran')))
 assert.ok(heavy.notes.some(note=>note.includes('crawled')))
 assert.ok(heavy.stuck)
})
test('the three lengths set different finishes instantly, from the same saved glaze',()=>{
 const c=pot()
 m.dip(c,.82,.02,4,17);wipe(c);m.commit(c)
 c.loaded=true
 const pots=[6,8,10].map(h=>{
  const piece=copy(c)
  closeKiln(piece,h)
  assert.equal(piece.loaded,undefined)
  assert.equal(piece.kiln,undefined)
  const once=copy(piece)
  assert.equal(m.fire(piece,6),false)
  assert.deepEqual(copy(piece),once)
  return piece
 })
 const [short,normal,long]=pots
 assert.ok(short.heatwork<normal.heatwork&&normal.heatwork<long.heatwork)
 assert.notEqual(short.h,normal.h)
 assert.notEqual(normal.glazeMap,long.glazeMap)
 assert.ok(long.notes.some(x=>x.includes('ran')))
 assert.equal(m.fire(c,7),false)
 assert.equal(c.stage,'glaze')
})
test('an older cooling or lit load keeps its glaze and finishes exactly once',()=>{
 for(const [kiln,result] of [[{work:.21,temp:.72},1],[{result:.86,coolAt:2000,duration:9900},.86],[{work:1.16,temp:1},1.227]]){
  const c=pot()
  m.dip(c,.55,.06,2,12);wipe(c);m.commit(c)
  c.loaded=true;c.kiln=kiln
  const resumed=copy(c)
  assert.equal(m.fire(resumed,10),false)
  assert.ok(window.ClayFinish.resume(resumed))
  assert.equal(resumed.heatwork,result)
  assert.equal(resumed.coatNames,'Indigo')
  assert.equal(resumed.stage,'fired')
  assert.equal(resumed.kiln,undefined)
  const once=copy(resumed)
  assert.equal(window.ClayFinish.resume(resumed),false)
  assert.equal(m.fire(resumed,8),false)
  assert.deepEqual(copy(resumed),once)
 }
})
test('heat shrinks maker marks, perforations and relief with the piece, preserving prior cracks',()=>{
 const c=pot()
 Object.assign(c,{holes:[[10,-20]],breach:[10,20],bias:Array(32).fill(10),stamp:{x:10,z:-20,size:10,mark:'L'},crack:.59})
 c.kiln={result:1.29,stress:0};assert.ok(window.ClayFinish.resume(c))
 assert.ok(c.crack>=.59)
 assert.equal(c.fire,2)
 assert.ok(c.stamp.x<10)
 assert.equal(c.stamp.x,c.holes[0][0])
 assert.equal(c.stamp.x,c.bias[3])
 assert.equal(c.stamp.z,-c.breach[1])
 assert.equal(c.stamp.mark,'L')
 assert.ok(Math.min(...c.rim)<-2)
})
test('only glazed work can be fired and a loaded piece can resume at the choice',()=>{
 const c=pot()
 c.stage='leather'
 assert.equal(m.fire(c,8),false)
 c.stage='glaze';c.loaded=true
 const loaded=copy(c)
 assert.equal(window.ClayFinish.resume(loaded),false)
 closeKiln(loaded)
})
test('a pierced floor vents the pool, leaving glaze on the support instead of over the rim',()=>{
 const c=pot()
 c.holes=[[0,0]]
 pour(c,2,1.92)
 assert.ok(m.dirtyFoot(c))
 assert.ok(!m.bed(c).slice(0,m.inner.start).some(Boolean))
 assert.ok(m.bed(c).slice(m.inner.start,m.rim).some(Boolean))
 wipe(c)
 assert.ok(!m.dirtyFoot(c))
})
test('a long firing stresses a thin sector even when ring averages agree',()=>{
 const centered=pot(),uneven=pot()
 uneven.bias=[8,-8,...Array(30).fill(0)]
 for(const c of [centered,uneven])closeKiln(c,10)
 assert.equal(uneven.heatwork,centered.heatwork)
 assert.ok(uneven.crack>centered.crack)
})
test('the same cobalt dip develops a different fired colour in an actual throwing groove',()=>{
 const plain=pot(),groove=pot()
 groove.relief[6*32]=-7
 for(const c of [plain,groove]){m.dip(c,.94,0,2,16);closeKiln(c)}
 const offset=(114*768+384)*4
 assert.notDeepEqual(atlas(plain).outer.slice(offset,offset+4),atlas(groove).outer.slice(offset,offset+4))
})
test('a second coloured dip keeps accumulating through tiny doses, saving and wiping',()=>{
 const once=pot(),small=pot()
 for(const c of [once,small])m.dip(c,.8,0,1,16)
 m.dip(once,.8,0,2,16)
 for(let i=0;i<9;i++)m.dip(small,.8,0,2,1)
 m.commit(small)
 const resumed=copy(small)
 for(let i=0;i<7;i++)m.dip(resumed,.8,0,2,1)
 const ix=80*m.outer.x
 assert.equal(m.bed(once)[ix],m.bed(resumed)[ix])
 assert.equal(m.bed(resumed)[ix]>>12,16)
 m.daub(resumed,1,0,80/(m.outer.y-1),0,-8,12)
 assert.equal(m.bed(resumed)[ix]>>12,12)
 assert.deepEqual(m.unpack(m.pack(m.bed(resumed))),m.bed(resumed))
})
test('legacy mixed glaze and repeat runs still load',()=>{
 const saved=String.fromCharCode(256+21+(3<<6)+(5<<9)+(4<<12),0x8100+9)
 const d=m.unpack(saved)
 assert.equal(d[0]&63,21)
 assert.equal(d[0]>>12,12)
 assert.equal(d[9],d[0])
 assert.equal(d[10],0)
 assert.deepEqual(m.unpack(m.pack(d)),d)
})
test('a dot on the floor centre meets every longitude, without spreading up the wall',()=>{
 const c=pot()
 c.floorUV=1
 m.daub(c,4,.45,1,3,9,10)
 const d=m.bed(c)
 assert.ok(d.slice(m.rim-m.inner.x,m.rim).every(k=>k===d[m.rim-1]&&k!==0))
 assert.ok(!d.slice(m.inner.start,m.rim-3*m.inner.x).some(Boolean))
 assert.ok(!d.slice(m.rim).some(Boolean))
})
