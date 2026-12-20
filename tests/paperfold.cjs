// node --test tests/paperfold.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/paperfold.js'),'utf8'),{window})
const {latest,model:{fresh,build,guide,settle,order,area,performanceOf,makePlane,keep}}=window.PaperFold
const reload=v=>JSON.parse(JSON.stringify(v))
function press(d,[dx=0,dy=0,rough=0]=[]){
 const g=guide(d)
 const f=settle(g,[g.to[0]+dx,g.to[1]+dy],rough)
 assert.ok(f)
 d.folds.push(f)
 return f
}
function folded(design,offsets={},stock){
 const d=fresh(design,stock)
 for(const id of order(design))press(d,offsets[id])
 return d
}
for(const design of ['dart','glider']){
 test(design+' folds one sheet without losing any layers or printed corners',()=>{
  const d=fresh(design)
  assert.equal(order(design).length,design==='dart'?7:6)
  for(const id of order(design)){
   const g=guide(d)
   assert.equal(g.id,id)
   press(d)
   const {faces,under}=build(d)
   const all=faces.concat(under||[])
   const size=all.reduce((sum,f)=>sum+area(f.poly),0)
   assert.ok(Math.abs(size-220*310)<.05)
   if(id==='cornerL'){
    assert.ok(faces[1].back)
    assert.ok(faces[1].poly.some(([x,y])=>Math.hypot(x,y-110)<.001))
   }
   if(id==='spine')assert.ok(under.length&&faces.length)
   if(id==='wingR')assert.ok(faces.some(f=>f.poly.some(([x])=>x>100)))
  }
  assert.equal(guide(d),null)
  assert.deepEqual(reload(performanceOf(d)),{accuracy:1,alignment:0,lift:0})
 })
 test(design+' preserves a crooked crease through save and undo',()=>{
  const d=fresh(design)
  const ideal=press(fresh(design))
  assert.notDeepEqual(press(d,[14,-2]).line,ideal.line)
  press(d,[-7,-3])
  const again=reload(d)
  press(again,[4,5])
  again.folds.pop()
  assert.deepEqual(build(again),build(d))
  assert.deepEqual(guide(again),guide(d))
  while(guide(again))press(again)
  assert.ok(performanceOf(again).accuracy<.9)
 })
}

test('a click, a short drag or a partial press down the spine cannot fold the paper',()=>{
 const d=fresh()
 const corner=guide(d)
 assert.equal(settle(corner,corner.from),null)
 assert.equal(settle(corner,[0,73]),null)
 while(guide(d).id!=='spine')press(d)
 const spine=guide(d)
 assert.equal(settle(spine,[0,160]),null)
 assert.equal(settle(spine,[36,310]),null)
 assert.ok(settle(spine,[8,300]))
})

test('symmetric wing changes affect lift, uneven wings bank, a wobbly press costs accuracy',()=>{
 const flight=offsets=>performanceOf(folded('dart',offsets))
 const wide=flight({wingR:[7,13],wingL:[-7,13]})
 assert.equal(wide.alignment,0)
 assert.ok(wide.lift>.5)
 const right=flight({wingR:[18,6]}),left=flight({wingL:[-18,6]})
 assert.ok(right.alignment>.4)
 assert.equal(right.alignment,-left.alignment)
 const wobble=flight({spine:[0,0,25]})
 assert.ok(wobble.accuracy<.8)
 assert.equal(wobble.alignment,0)
})

test('paper weight is separate from folding accuracy and trim',()=>{
 const plane=stock=>makePlane(folded('glider',{},stock),1)
 const graph=plane('graph'),letter=plane('letter'),news=plane('news')
 assert.ok(news.weight<letter.weight&&letter.weight<graph.weight)
 assert.equal(graph.accuracy,news.accuracy)
 assert.equal(letter.trim,0)
 assert.equal(letter.flap,0)
})

test('the drawer keeps records, a pending draft and the selected plane across reloads',()=>{
 const s={discover:{}}
 assert.equal(latest(s),null)
 const book=s.discover.paperPlanes={planes:[],next:1,draft:fresh()}
 assert.equal(keep(book),null)
 for(let i=1;i<=4;i++){
  book.draft=folded(i%2?'dart':'glider')
  assert.equal(keep(book).id,i)
  assert.equal(latest(s).id,i)
  assert.equal(book.draft,undefined)
 }
 book.select=1
 const first=latest(s)
 Object.assign(first,{flights:3,best:12.9,trim:.25,landings:2})
 book.draft=folded('dart',{},'graph')
 const again=reload(s)
 const db=again.discover.paperPlanes
 assert.deepEqual(latest(again),reload(first))
 assert.equal(keep(db),null)
 assert.ok(db.draft)
 assert.equal(keep(db,2).id,5)
 assert.deepEqual(db.planes.map(p=>p.id),[1,2,5,4])
 assert.equal(db.planes[0].best,12.9)
 assert.equal(latest(again).stock,'graph')
})
