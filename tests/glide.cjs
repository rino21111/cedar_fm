const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
for(const file of ['paperfold','glide'])
 runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),{window})

const {fresh,guide,settle,makePlane}=window.PaperFold.model
const {air,launch,step,frame,distanceFor,bookFlight,feedback}=window.Glide.model
const reload=o=>JSON.parse(JSON.stringify(o))

// Use the same physical folds as the desk. No special test-only flying stats.
function fold(design='dart',stock='letter',offset=0){
 const d=fresh(design,stock)
 let g
 while((g=guide(d))){
  const [x,y]=g.to
  d.folds.push(settle(g,[x+(g.id==='spine'?offset:0),y]))
 }
 return makePlane(d,1)
}
function fly(p,power=.66,angle=2,wind,basket){
 const f=launch(p,power,angle,wind,basket)
 for(let i=0;!f.hit&&i<8/frame;i++)step(f)
 assert.ok(f.hit&&f.t<=7+frame)
 for(const n of [f.x,f.y,f.z,f.roll,f.theta])assert.ok(Number.isFinite(n))
 return f
}

test('design, stock, crease quality and a raised tail change the glide',()=>{
 const dart=fold(),glider=fold('glider')
 assert.ok(fly(glider).t>fly(dart).t)
 assert.ok(fly(dart,1,0).x>fly(glider,1,0).x)
 assert.ok(fly(fold('dart','news')).t>fly(fold('dart','graph')).t)
 assert.ok(fly({...dart,accuracy:.4}).x<fly(dart).x-2)
 assert.ok(fly({...dart,flap:.4}).top>fly({...dart,flap:-.4}).top)
})

test('an off-centre spine banks the plane and a persistent opposing tab corrects it',()=>{
 for(const dir of [-1,1]){
  const p=fold('dart','letter',dir*15),banked=fly(p,.8)
  assert.ok(dir*banked.z>1)
  assert.match(feedback(banked),dir>0?/left trim/:/right trim/)
  p.trim=-dir*.7
  const corrected=fly(reload(p),.8)
  assert.ok(Math.abs(corrected.z)<.14)
  assert.ok(corrected.x>banked.x)
 }
})

test('a steep throw reaches the beam and losing the lane cannot set a personal best',()=>{
 const p=fold(),book={}
 const beam=fly(p,1,33),drift=fly({...p,trim:1},.98,0)
 assert.equal(beam.hit,'beam')
 assert.equal(drift.hit,'edge')
 for(const f of [beam,drift])bookFlight(book,p,f)
 assert.equal(p.best,0)
 assert.equal(p.flights,2)
 const longest=fly(p,.83,3)
 bookFlight(book,p,longest)
 assert.equal(longest.record,true)
 bookFlight(book,p,fly(p,.25))
 assert.equal(book.best,Math.round(longest.x*100)/100)
 assert.equal(p.best,book.best)
 assert.equal(book.count,4)
})

test('each basket is within reach in keyboard power increments with both designs',()=>{
 for(const design of ['dart','glider']){
  const p=fold(design)
  for(let n=0;n<6;n++){
   const goal=distanceFor(1,n)
   const attempts=[]
   for(let i=7;i<=30;i++)attempts.push(fly(p,i*.02,8,undefined,goal))
   assert.ok(attempts.some(f=>f.hit==='basket'),design+' at '+goal+' m')
   assert.ok(attempts.some(f=>f.hit==='lip'))
   assert.ok(attempts.filter(f=>f.hit==='basket').length<7)
  }
 }
})

test('a rim strike or flyover cannot count as a catch and streaks survive a reload',()=>{
 let book={},p=fold()
 const toss=power=>{
  const f=fly(p,power,8,undefined,distanceFor(1,book.landings||0))
  bookFlight(book,p,f)
  return f
 }
 assert.equal(toss(.24).hit,'lip')
 assert.equal(toss(.3).hit,'basket')
 ;({p,book}=reload({p,book}))
 assert.equal(toss(.4).hit,'basket')
 assert.equal(book.run,2)
 assert.equal(toss(.74).hit,'floor')
 assert.equal(book.run,0)
 assert.equal(book.streak,2)
 assert.equal(p.landings,2)
 assert.equal(p.best,0)
 assert.equal(book.best,undefined)
})

test('a throw uses its launch gust and reaches a stable, finite resting state',()=>{
 const p=fold('glider','news')
 for(const gust of [air(16,1,.9),air(25,12,.7)]){
  for(const u of [0,.42,1])for(const deg of [-26,4,40]){
   const f=fly(p,u,deg,gust),other=fly(reload(p),u,deg,gust)
   step(f)
   assert.deepEqual(reload(f),reload(other))
  }
 }
 assert.notEqual(fly(p,.4,5,air(2,4,.8)).x,fly(p,.4,5,air(9,4,.8)).x)
})
