const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
for(const file of ['paperfold','airframe','flightnotes','valley-flight','plane-awards','glide'])
 runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),{window})
const {plans,fresh,guide,settle,makePlane}=window.PaperFold.model
const {launch,step,frame,distanceFor,bookFlight}=window.Glide.model
const {begin,ground}=window.ValleyFlight
const {list}=window.PlaneAwards
const reload=o=>JSON.parse(JSON.stringify(o))

function fold(design='dart',stock='letter'){
 const d=fresh(design,stock)
 let g
 while((g=guide(d)))d.folds.push(settle(g,g.to))
 return makePlane(d,1)
}

function fly(p,{power=.8,angle=8,bearing=0,hook=0,wind={},deck=false,basket=0}={}){
 const f=launch(p,power,angle,{along:0,across:0,strength:0,...wind},basket,{hook})
 if(!deck)begin(f,bearing)
 for(let i=0;!f.hit&&i<56/frame;i++){
  step(f)
  window.FlightNotes.sample(f)
 }
 assert.ok(f.hit,p.design+' did not land')
 for(const n of [f.t,f.x,f.y,f.z,f.roll,f.theta])assert.ok(Number.isFinite(n),p.design)
 return f
}

test('every folded pattern lands on the valley terrain even at the limits of the controls',()=>{
 const shots=[
  {},
  {power:.04,angle:-26,bearing:-26,wind:{along:-1,across:.22}},
  {power:1,angle:40,bearing:26,hook:1,wind:{sun:1,along:1.7,across:-.8,strength:.6}}
 ]
 const hits=new Set()
 for(const id of Object.keys(plans)){
  const p=fold(id)
  for(const shot of shots){
   const f=fly(p,shot)
   hits.add(f.hit)
   assert.ok(['meadow','trees','water'].includes(f.hit),id+' '+f.hit)
   if(f.hit!=='trees')assert.equal(f.y,ground(f.x))
  }
 }
 assert.ok(hits.has('water')&&hits.has('meadow'))
})

test('sunlit air adds hang time and aiming into a crosswind can clear the trees',()=>{
 const p=fold(),cool=fly(p),warm=fly(p,{wind:{sun:1}})
 assert.ok(warm.lifted>cool.lifted&&warm.t>cool.t&&warm.x>cool.x)
 const gust={power:.3,wind:{across:1.4}}
 const strike=fly(p,{...gust,bearing:26}),clear=fly(p,{...gust,bearing:-26})
 assert.equal(strike.hit,'trees')
 assert.ok(strike.y>ground(strike.x))
 assert.equal(clear.hit,'water')
 assert.ok(clear.x>strike.x&&clear.z>0)
 assert.ok(fly(p,{wind:{across:-.5}}).z<0)
})

test('the valley has separate flight notes and records without losing saved deck progress',()=>{
 const old={p:fold(),book:{}}
 bookFlight(old.book,old.p,fly(old.p,{deck:true}))
 bookFlight(old.book,old.p,fly(old.p,{deck:true,power:.3,basket:distanceFor(1,0)}))
 const {p,book}=reload(old)
 const shot=fly(p,{bearing:-8})
 bookFlight(book,p,shot)
 assert.ok(shot.personal&&shot.record)
 assert.equal(book.valleyBest,Math.round(shot.x*100)/100)
 assert.equal(book.valleyTime,Math.round(shot.t*100)/100)
 assert.equal(book.outings,1)
 assert.equal(book.count,3)
 assert.equal(p.flights,3)
 assert.equal(p.valleyBest,book.valleyBest)
 assert.equal(p.valleyTime,book.valleyTime)
 assert.equal(p.valleyLog[0].bearing,-8)
 assert.deepEqual(reload(p.valleyLog[0].path.slice(-3)),reload(p.valleyLog[0].contact))
 assert.deepEqual(p.log,reload(old.p.log))
 assert.equal(p.best,old.p.best)
 for(const key of ['best','time','run','streak','landings'])assert.equal(book[key],old.book[key])
 const saved=reload(p.valleyLog)
 bookFlight(book,p,fly(p,{deck:true,power:.4,basket:distanceFor(1,book.landings)}))
 assert.equal(book.streak,2)
 assert.deepEqual(reload(p.valleyLog),saved)
 assert.equal(book.valleyBest,p.valleyBest)
})

test('all ten patterns can be earned from starter sheets, including old deck saves',()=>{
 let save={flight:{}}
 function earn(id,shot,...expected){
  const before=list(save)
  const p=fold(id)
  bookFlight(save.flight,p,fly(p,shot))
  save=reload(save)
  const gained=Array.from(list(save)).filter(key=>!before.includes(key))
  assert.deepEqual(gained.sort(),expected.sort(),id)
 }
 assert.equal(list(save).length,0)
 earn('dart',{deck:true,power:.22},'wren')
 earn('jet',{deck:true,power:.98,angle:3},'spruce','comet')
 earn('dart',{deck:true,power:.3,basket:distanceFor(1,0)},'skiff')
 earn('dart',{deck:true,power:.4,basket:distanceFor(1,1)},'osprey')
 earn('stunt',{power:.86,angle:10,hook:1},'loon','kestrel')
 earn('custom',{wind:{sun:1}},'manta')
 earn('float',{wind:{sun:1,along:.4}},'heron')
 earn('float',{wind:{sun:.8,along:1.6}},'aurora')
 assert.ok(save.flight.valleyBest>=180)
 assert.equal(list(save).length,10)
})
