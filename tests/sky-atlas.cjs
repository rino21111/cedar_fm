const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
function load(discover={},lights=false){
 let station,room
 const game={Path2D:class{rect(){}},Discover:{add(r){room=r}},
  StarFinder:{open(host,s,api,catalogue){station=catalogue}}}
 game.window=game
 for(const file of ['skyatlas','summit'])runInNewContext(
  readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),game,{filename:file+'.js'})
 const s={room:'summit',minute:1270,look:{lights},discover}
 room.use('summitLens',s,{show(label,start){
  assert.equal(label,'Star finder')
  start({})
 }})
 const atlas=game.SkyAtlas,sky=()=>atlas.field(station.charts())
 return {atlas,sky,discover,transcribe:()=>game.Summit.transcribe(s)}
}

test('the eyepiece and charts agree across north, with no ambiguous targets or missing notes',()=>{
 const {atlas,sky}=load({},true),{points,groups}=sky()
 const {delta,width,wrap,nearest}=atlas
 assert.equal(delta(3,width-5),8)
 assert.equal(delta(width-5,3),-8)
 assert.equal(wrap(-2*width-1),width-1)
 assert.equal(Object.keys(groups).length,8)
 for(const c of Object.values(groups)){
  assert.equal(c.stars.length,c.notes.length)
  const linked=new Set([0])
  for(const n of linked)for(const edge of c.lines)if(edge.includes(n))for(const p of edge)linked.add(p)
  assert.equal(linked.size,c.stars.length)
  for(const p of c.stars){
   assert.equal(nearest(points,p.x+width,p.y,22),p)
   assert.ok(Math.abs(delta(p.x,c.x))<145&&p.y>28&&p.y<324)
   for(const q of points)if(q!==p)assert.ok(Math.hypot(delta(p.x,q.x),p.y-q.y)>38,c.id)
  }
 }
})

test('a single mark, a repeated key and a wrong pair give no credit',()=>{
 const {sky,atlas,discover,transcribe}=load(),{groups,points}=sky()
 const c=groups.cass,p=c.stars[3]
 const pin=atlas.mark(discover,c,null,p)
 assert.equal(pin.anchor,p)
 assert.equal(atlas.mark(discover,c,p,p).kind,'clear')
 assert.equal(atlas.mark(discover,c,p,points.find(q=>!q.id)).kind,'miss')
 assert.equal(atlas.mark(discover,c,groups.dipper.stars[0],p).kind,'miss')
 assert.equal(discover.lastChart,undefined)
 assert.equal(discover.skyMarks,undefined)
 assert.equal(transcribe().length,0)
})

test('nonadjacent stars stick through reload, a miss never erases them, the last note unlocks the song once',()=>{
 const {sky,atlas,discover}=load()
 const c=sky().groups.cass
 assert.equal(atlas.mark(discover,c,c.stars[4],c.stars[0]).kind,'matched')
 const restored=load(JSON.parse(JSON.stringify(discover)))
 const {groups}=restored.sky(),card=groups.cass,d=restored.discover
 assert.equal(atlas.mark(d,card,null,groups.dipper.stars[0]).kind,'miss')
 assert.equal(atlas.progress(d,card),17)
 for(const index of [3,1])assert.equal(atlas.mark(d,card,null,card.stars[index]).kind,'matched')
 assert.equal(restored.transcribe().length,0)
 assert.equal(atlas.mark(d,card,null,card.stars[2]).kind,'found')
 assert.equal(d.lastChart,'cass')
 assert.equal(d.skyMarks.cass,undefined)
 assert.equal(restored.transcribe()[0].id,'cass')
 assert.equal(atlas.mark(d,card,null,card.stars[0]).kind,'play')
 assert.equal(restored.transcribe().length,1)
})

test('original sky, home relay and new chart saves all keep the hidden fourth card consistent',()=>{
 const {atlas,discover,sky}=load({skyNotes:{cass:true,lyra:true,orion:true}})
 const before=sky()
 assert.equal(before.groups.northlight,undefined)
 const c=before.groups.dipper
 atlas.mark(discover,c,c.stars[1],c.stars[3])
 for(const i of [6,0,4,2,5])atlas.mark(discover,c,null,c.stars[i])
 const after=sky()
 assert.equal(after.groups.northlight.stars.length,4)
 assert.deepEqual(before.points,after.points.filter(p=>p.id!=='northlight'))
 assert.ok(load({},true).sky().groups.northlight)
 for(const d of [{northlight:true},{skyNotes:{northlight:true}}])assert.ok(load(d).sky().groups.northlight)
 assert.equal(atlas.progress({skyMarks:{cass:255}},after.groups.cass),0)
})
