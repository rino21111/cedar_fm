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
function closeKiln(c,work=1){
 assert.ok(m.light(c))
 c.kiln.work=work
 assert.ok(m.shut(c,0))
 assert.ok(m.fire(c,15000))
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
test('the damper changes the rate of heatwork and the brick carries more heat at high flame',()=>{
 const low=pot(),high=pot()
 for(const [power,c] of [[0,low],[2,high]]){
  m.light(c);c.kiln.power=power
  for(let j=0;j<110;j++)m.stoke(c,.1,100*j)
 }
 assert.ok(high.kiln.work>low.kiln.work*2)
 for(const c of [low,high]){c.kiln.work=.89;m.shut(c,5000)}
 assert.ok(high.kiln.result>low.kiln.result+.08)
 assert.ok(m.bend(.84,0)>m.bend(.84,1))
 assert.equal(m.bend(.84,2),0)
})
test('leaving the kiln preserves one final heat, cooling deadline and irreversible outcome',()=>{
 const c=pot()
 m.dip(c,.55,.06,0,12)
 wipe(c)
 m.commit(c)
 m.light(c)
 for(let i=0;i<200;i++)m.stoke(c,.1,i*100)
 const saved=copy(c)
 m.shut(saved,21000)
 const result=saved.kiln.result
 const resumed=copy(saved)
 assert.equal(m.light(resumed),false)
 assert.equal(m.shut(resumed,21010),false)
 m.stoke(resumed,.1,22000)
 assert.equal(resumed.kiln.result,result)
 assert.equal(m.fire(resumed,21900),false)
 assert.ok(m.fire(resumed,35000))
 assert.ok(m.fire(saved,35000))
 assert.deepEqual(copy(resumed),copy(saved))
 assert.equal(resumed.fire,1)
 const once=copy(resumed)
 assert.equal(m.fire(resumed,60000),false)
 assert.equal(m.light(resumed),false)
 assert.deepEqual(copy(resumed),once)
})
test('heat shrinks maker marks, perforations and relief with the piece, preserving prior cracks',()=>{
 const c=pot()
 Object.assign(c,{holes:[[10,-20]],breach:[10,20],bias:Array(32).fill(10),stamp:{x:10,z:-20,size:10,mark:'L'},crack:.59})
 closeKiln(c,1.29)
 assert.ok(c.crack>=.59)
 assert.equal(c.fire,2)
 assert.ok(c.stamp.x<10)
 assert.equal(c.stamp.x,c.holes[0][0])
 assert.equal(c.stamp.x,c.bias[3])
 assert.equal(c.stamp.z,-c.breach[1])
 assert.equal(c.stamp.mark,'L')
 assert.ok(Math.min(...c.rim)<-2)
})
test('a kiln left on cuts out with consequences and cannot be restarted',()=>{
 const c=pot()
 m.light(c);c.kiln.power=2
 for(let i=0;i<600;i++)m.stoke(c,.1,i*100)
 assert.ok(m.fire(c,65000))
 assert.equal(c.fire,2)
 assert.equal(m.light(c),false)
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
test('a hot fast climb stresses a thin sector even when ring averages agree',()=>{
 const centered=pot(),uneven=pot()
 uneven.bias=[8,-8,...Array(30).fill(0)]
 for(const c of [centered,uneven]){
  m.light(c);c.kiln.power=2
  while(c.kiln.work<.88)m.stoke(c,.05,0)
  m.shut(c,0);m.fire(c,20000)
 }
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
