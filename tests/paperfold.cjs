// node --test tests/paperfold.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/paperfold.js'),'utf8'),{window})
const {latest,model:{plans,pages,status,dragPoint,shape,panels,ideal,fresh,build,guide,settle,order,area,performanceOf,makePlane,keep}}=window.PaperFold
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
 for(let i=1;i<=18;i++){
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
 assert.equal(keep(db,2).id,19)
 assert.deepEqual(db.planes.map(p=>p.id),[1,2,19,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18])
 assert.equal(db.planes[0].best,12.9)
 assert.equal(latest(again).stock,'graph')
})

test('each plan produces a different wing using the same amount of paper',()=>{
 const dimensions=new Set()
 for(const design of Object.keys(plans)){
  const d=ideal(design)
  assert.equal(guide(d),null)
  const {left,right,body}=panels(d)
  const areaOf=polys=>polys.reduce((n,p)=>n+area(p),0)
  assert.ok(Math.abs(areaOf(left)-areaOf(right))<.01)
  assert.ok(Math.abs(areaOf([...left,...right,...body])-68200)<.05)
  assert.equal(performanceOf(d).accuracy,1)
  const width=Math.round(Math.max(...right.flat().map(p=>p[0]))*10)
  dimensions.add([width,shape(d).nose].join('/'))
 }
 assert.equal(dimensions.size,Object.keys(plans).length)
})

test('custom geometry changes the steps, survives reload, and can recreate old designs exactly',()=>{
 for(const id of ['dart','glider','stunt']){
  const original=ideal(id)
  const d=fresh('custom','news',shape(id))
  assert.deepEqual(order(d),order(original))
  for(const step of order(d)){
   assert.equal(guide(d).id,step)
   assert.equal(settle(guide(d),guide(d).from),null)
   press(d)
  }
  assert.deepEqual(panels(d),panels(original))
  const p=reload(makePlane(d,4))
  assert.deepEqual(shape(p),shape(id))
  assert.deepEqual(reload(panels(p)),reload(panels(original)))
 }
})

test('extreme custom creases remain reachable and leave paper for both wings',()=>{
 for(const nose of [0,42,130])for(const sweep of [0,.35,1])for(const keel of [11,39])for(const fins of [0,12,20]){
  const d=fresh('custom','letter',{nose,sweep,keel,fins})
  for(const step of order(d)){
   const {from,to}=guide(d)
   assert.ok(Math.hypot(from[0]-to[0],from[1]-to[1])>=23.99,step)
   assert.ok(Math.abs(to[0])<165&&to[1]<=345,step)
   press(d)
  }
  const {left,right}=panels(d)
  assert.ok(left.length&&right.length)
 }
})

test('a crooked wing changes the actual planform before flight',()=>{
 const perfect=ideal('jet')
 const altered=folded('jet',{wingL:[-9,4]})
 const before=panels(perfect),after=panels(altered)
 assert.deepEqual(after.right,before.right)
 assert.notDeepEqual(after.left,before.left)
 assert.ok(Math.abs([...after.body,...after.left,...after.right].reduce((sum,p)=>sum+area(p),0)-68200)<.05)
})

test('the guide preserves starter availability and exposes progress for each new plan',()=>{
 assert.deepEqual(reload(pages[0]),['dart','glider','jet','float','stunt','custom'])
 assert.deepEqual(reload(pages.flat()),Object.keys(plans))
 assert.equal(status({},'wren').unlocked,true)
 const value={unlocked:false,goal:'Finish a flight.',progress:'0 / 1'}
 window.PlaneAwards={status:(book,id)=>id==='wren'&&!book.won?value:{unlocked:true}}
 assert.equal(status({},'wren'),value)
 assert.equal(status({won:true},'wren').unlocked,true)
 delete window.PlaneAwards
})

test('all twelve earned patterns have distinct folding steps and survive mid-fold reloads',()=>{
 const paths=new Set()
 for(const design of pages.slice(1).flat()){
  const steps=order(design)
  paths.add(steps.join(','))
  let d=fresh(design,'graph')
  for(const [i,id] of steps.entries()){
   if(i===Math.floor(steps.length/2))d=reload(d)
   const {from,to}=guide(d)
   assert.ok(Math.hypot(from[0]-to[0],from[1]-to[1])>=24,design+' '+id)
   assert.ok(Math.abs(to[0])<165&&to[1]<=345&&to[1]>=-19,design+' '+id)
   press(d)
   const {faces,under}=build(d)
   const mm=faces.concat(under||[]).reduce((n,f)=>n+area(f.poly),0)
   assert.ok(Math.abs(mm-68200)<.05,design+' '+id)
  }
  assert.deepEqual(reload(panels(d)),reload(panels(ideal(design))))
 }
 assert.equal(paths.size,12)
})

test('a crooked shoulder leaves room to press both tucks forward',()=>{
 for(const error of [10,11]){
  const d=fresh('lark')
  for(let i=0;i<4;i++)press(d,[error,error])
  for(const step of ['pinch','nose']){
   const g=guide(d)
   assert.equal(g.id,step)
   assert.ok(g.to[1]-g.from[1]>=23.99)
   press(d)
  }
  while(guide(d))press(d)
  const {left,right}=panels(d)
  for(const wing of [left,right])assert.ok(wing.reduce((n,p)=>n+area(p),0)>10000)
 }
})

test('a touch covering both marks on a short fold cannot crease the paper by wobbling',()=>{
 const d=fresh('custom')
 while(guide(d).id!=='finL')press(d)
 const g=guide(d)
 const [x,y]=g.to
 for(const delta of [-2,-1,0,1,2]){
  const point=dragPoint(g,g.to,[x+delta,y])
  assert.equal(settle(g,point),null)
 }
})

test('grabbing just off centre preserves precise and imperfect folds on every plan',()=>{
 for(const id of Object.keys(plans)){
  const d=fresh(id)
  let g
  while((g=guide(d))){
   const grab=[g.from[0]+4,g.from[1]-5]
   assert.deepEqual(reload(dragPoint(g,grab,g.to)),reload(g.to))
   const miss=[g.to[0]+3,g.to[1]+1]
   assert.deepEqual(reload(dragPoint(g,grab,miss)),reload(miss))
   press(d)
  }
 }
})
