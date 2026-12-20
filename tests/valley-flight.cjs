const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
for(const file of ['paperfold','airframe','flightnotes','valley-flight','plane-awards','glide'])
 runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),{window})
const {plans,fresh,guide,settle,makePlane}=window.PaperFold.model
const {startsInValley,launch,throwPlane,step,frame,distanceFor,bookFlight}=window.Glide.model
const {begin,ground,steer,columns}=window.ValleyFlight
const {list}=window.PlaneAwards
const reload=o=>JSON.parse(JSON.stringify(o))

function fold(design='dart',stock='letter'){
 const d=fresh(design,stock)
 let g
 while((g=guide(d)))d.folds.push(settle(g,g.to))
 return makePlane(d,1)
}

function fly(p,{power=.8,angle=8,bearing=0,hook=0,wind={},pilot,deck=false,basket=0,level=false}={}){
 const air={along:0,across:0,strength:0,...wind}
 const f=level?throwPlane(p,power,air,basket,!deck):launch(p,power,angle,air,basket,{hook})
 if(!deck&&!level)begin(f,bearing)
 for(let i=0;!f.hit&&i<93/frame;i++){
  if(pilot&&i%6===0)pilot(f)
  step(f)
  window.FlightNotes.sample(f)
 }
 assert.ok(f.hit,p.design+' did not land')
 for(const n of [f.t,f.x,f.y,f.z,f.roll,f.theta])assert.ok(Number.isFinite(n),p.design)
 return f
}

const sunny={sun:.9,along:.3,strength:.3}
// Bank toward the next plume and counter lateral drift as it approaches.
function follow(f){
 const c=columns.find(c=>c.x>f.x-1)
 steer(f,c?(c.z-f.z)*.36-f.w*.43:-f.w*.3,0)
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
   if(f.hit!=='trees')assert.equal(f.y,ground(f.x,f.z))
  }
 }
 assert.ok(hits.has('water')&&hits.has('meadow'))
})

test('aiming into a crosswind clears the trees',()=>{
 const p=fold()
 const gust={power:.3,wind:{across:1.4}}
 const strike=fly(p,{...gust,bearing:26}),clear=fly(p,{...gust,bearing:-26})
 assert.equal(strike.hit,'trees')
 assert.ok(strike.y>ground(strike.x,strike.z))
 assert.equal(clear.hit,'meadow')
 assert.ok(clear.x>strike.x&&clear.z>0)
 assert.ok(fly(p,{wind:{across:-.5}}).z<0)
})

test('banking either way turns the plane, folded tips turn faster and broad wings stay up longer',()=>{
 const turn=(id,side)=>fly(fold(id),{pilot:f=>steer(f,f.t<1?.65*side:0,0)})
 const left=turn('stunt',-1),right=turn('stunt',1)
 const wide=turn('float',1),fast=turn('jet',1)
 assert.ok(left.z<0&&right.z>0)
 assert.ok(right.z>fast.z&&fast.z>wide.z)
 assert.ok(wide.t>fast.t)
})

test('steering through rising air extends the glide, especially in sunshine',()=>{
 const p=fold('glider')
 const straight=fly(p,{wind:sunny}),guided=fly(p,{wind:sunny,pilot:follow})
 const cool=fly(p,{wind:{...sunny,sun:0},pilot:follow})
 assert.ok(guided.piloted&&!straight.piloted)
 assert.ok(guided.cores>=3&&guided.cores>straight.cores)
 for(const other of [straight,cool]){
  assert.ok(guided.lifted>other.lifted&&guided.t>other.t&&guided.x>other.x)
 }
})

test('pulling too hard stalls the wing and releasing the nose restores the glide',()=>{
 const p=fold('glider')
 const held=fly(p,{pilot:f=>steer(f,0,1)})
 const eased=fly(p,{pilot:f=>steer(f,0,f.buffet<.3?1:0)})
 assert.ok(held.buffet>eased.buffet&&eased.buffet>0)
 assert.equal(eased.stalling,false)
 assert.ok(eased.x>held.x&&eased.t>held.t)
})

test('Valley is the first flight view and an explicit mode choice survives a reload',()=>{
 assert.equal(startsInValley({}),true)
 assert.equal(startsInValley({best:4}),true)
 assert.equal(startsInValley({valley:true}),true)
 assert.equal(startsInValley({basket:true}),false)
 assert.equal(startsInValley(reload({best:21.16,valley:false})),false)
})

test('the far post still records a distance throw without awarding an unlock',()=>{
 const p=fold('jet'),book={}
 const shoot=basket=>{
  const f=fly(p,{deck:true,power:1,angle:0,basket})
  assert.equal(f.hit,'end')
  bookFlight(book,p,f)
  return f
 }
 shoot(distanceFor(1,0))
 assert.equal(book.farPost,undefined)
 const first=shoot()
 assert.equal(first.opened,undefined)
 assert.equal(book.farPost,true)
 assert.equal(book.best,21.16)
 assert.equal(reload(book).farPost,true)
 // This throw crosses the post and touches the floor on the same step.
 const low=fly({...p,flap:.3},{deck:true,power:.92,angle:-1})
 assert.equal(low.hit,'end')
 assert.equal(low.x,first.x)
})

test('the valley has separate flight notes and records without losing saved deck progress',()=>{
 const old={p:fold(),book:{best:21.16}}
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

test('level throws ignore stale settings and trim in every plan',()=>{
 for(const id of Object.keys(plans))for(const valley of [false,true]){
  const p={...fold(id),pitch:27,angle:-18,bearing:19,hook:.91,dihedral:-1,trim:.65}
  const wind={along:.12,across:.31,strength:.46}
  const f=throwPlane(p,.91,wind,0,valley)
  assert.equal(f.angle,0)
  assert.equal(f.u,f.speed0)
  for(const key of ['w','v','spin','roll'])assert.equal(f[key],0,key)
  assert.ok(f.u>throwPlane(p,.24,wind,0,valley).u)
 }
})

test('lowered tips on the Tumbler induce a roll after release on distance throws',()=>{
 const p=fold('stunt')
 const shot={level:true,deck:true,power:.96}
 assert.equal(fly(p,shot).rolls,0)
 p.dihedral=-1
 assert.ok(fly(p,shot).rolls>0)
 assert.equal(fly(p,{...shot,power:.25}).rolls,0)
 assert.equal(fly(p,{...shot,basket:distanceFor(1,0)}).rolls,0)
})

test('the ten field and expert patterns can be earned with straight throws and starter sheets across reloads',()=>{
 let save={flight:{}}
 function earn(id,shot,...expected){
  const before=list(save)
  const p=fold(id)
  if(id==='stunt')p.dihedral=-1
  bookFlight(save.flight,p,fly(p,{...shot,level:true}))
  save=reload(save)
  const gained=Array.from(list(save)).filter(key=>!before.includes(key))
  assert.deepEqual(gained.sort(),expected.sort(),id)
 }
 assert.equal(list(save).length,0)
 earn('dart',{deck:true,power:.22},'wren')
 earn('jet',{deck:true,power:.98},'spruce','comet')
 earn('dart',{deck:true,power:.38,basket:distanceFor(1,0)},'skiff')
 earn('dart',{deck:true,power:.48,basket:distanceFor(1,1)},'osprey')
 earn('stunt',{deck:true,power:.94},'kestrel')
 earn('custom',{wind:{sun:.18},pilot:follow},'loon','manta')
 earn('glider',{wind:{sun:.18},pilot:follow},'heron')
 earn('glider',{wind:sunny,pilot:follow},'aurora')
 assert.ok(save.flight.valleyBest>=180)
 assert.equal(list(save).length,10)
})

const still={along:0,across:0,strength:0}
test('deck and basket take the release angle while valley ignores aim and wrist',()=>{
 const p=fold('stunt')
 p.angle=9
 for(const angle of [-26,0,16,40]){
  const release={angle,hook:1}
  for(const goal of [0,4.6]){
   const f=throwPlane(p,.95,still,goal,false,release)
   assert.equal(f.bucket,goal)
   assert.ok(Math.abs(Math.atan2(f.v,f.u)*180/Math.PI-angle)<1e-6)
   assert.ok(f.spin>0)
  }
  const v=throwPlane(p,1,still,0,true,release)
  for(const k of ['angle','bearing','spin','v','w'])assert.equal(v[k],0,k)
  assert.equal(p.angle,9)
 }
})

test('a firm release accelerates into the glide, then unloads in both views',()=>{
 for(const valley of [false,true]){
  const p=fold('jet')
  const f=throwPlane(p,1,still,0,valley,{angle:3})
  const speed=()=>Math.hypot(f.u,f.v)
  for(let i=0;i<8;i++){
   const prior=speed()
   step(f)
   assert.ok(speed()>prior)
  }
  const peak=speed()
  assert.ok(peak>1.65*f.speed0)
  for(let i=8;i<24;i++)step(f)
  assert.ok(f.x>3.8&&speed()<peak)
  for(let i=24;i<44;i++)step(f)
  assert.equal(f.drive,null)
  assert.ok(speed()<f.speed0)
  while(!f.hit)step(f)
  bookFlight({},p,f)
  const [log]=valley?p.valleyLog:p.log
  assert.equal(log.angle,valley?0:3)
  assert.equal(log.speed,Math.round(peak*10))
 }
})

test('gentle basket tosses keep their range and early impacts end the burst',()=>{
 const p=fold('jet')
 const soft=throwPlane(p,.46,still,5,false,{angle:6})
 const reference=launch(p,.46,6,still,5)
 while(!soft.hit){step(soft);step(reference)}
 for(const key of ['hit','x','y','z','t'])assert.equal(soft[key],reference[key])
 for(const angle of [-26,40]){
  const f=throwPlane(p,1,still,0,false,{angle})
  while(!f.hit&&!f.landing)step(f)
  assert.ok(f.t<.35)
  assert.equal(f.drive,null)
 }
})

test('both Tumbler curls roll, even a rail strike counts, and trim cannot double the wrist impulse',()=>{
 for(const hook of [-1,1]){
  const p=fold('stunt')
  for(const angle of [10,20]){
   const f=throwPlane(p,1,still,0,false,{angle,hook})
   while(!f.hit)step(f)
   assert.equal(Math.sign(f.roll),hook)
   assert.ok(f.rolls>=1)
   const book={}
   bookFlight(book,p,f)
   assert.equal(book.rolls,f.rolls)
   assert.ok(list({flight:book}).includes('kestrel'))
   if(hook===1&&angle===20){
    assert.equal(f.hit,'edge')
    assert.equal(book.best,undefined)
   }
  }
  p.dihedral=-1
  const f=throwPlane(p,1,still,0,false,{angle:10,hook})
  assert.equal(Math.sign(f.spin),hook)
  assert.equal(f.twist,undefined)
 }
})

const {flick}=window.ValleyFlight
function advance(f,seconds){
 for(let n=0;n<Math.round(seconds/frame)&&!f.hit;n++)step(f)
}

test('a flick can roll either way, lose height and return to normal steering',()=>{
 for(const side of [-1,1]){
  const f=throwPlane(fold('stunt'),1,still,0,true)
  advance(f,.5)
  const before=f.y
  assert.ok(flick(f,side))
  assert.equal(flick(f,-side),false)
  assert.equal(f.roll,0)
  advance(f,.25)
  assert.ok(f.roll*side>Math.PI/2&&f.roll*side<3*Math.PI/2)
  assert.equal(f.rolls,0)
  advance(f,.85)
  assert.equal(f.rolls,1)
  assert.ok(Math.abs(f.roll-2*Math.PI*side)<.2)
  assert.ok(f.y<before)
  steer(f,-side,0)
  advance(f,.72)
  assert.ok(Math.sin(f.roll)*side<-.35)
 }
})

test('a wide wing banks on the same flick that rolls a Tumbler, and speed or tip trim matters',()=>{
 function attempt(id,strength,speed,tips=0,stock='letter'){
  const f=throwPlane({...fold(id,stock),dihedral:tips},.7,still,0,true)
  f.u=speed*f.pilot.cruise
  flick(f,strength)
  advance(f,.36)
  const bank=f.roll
  advance(f,1)
  return {rolls:f.rolls,bank}
 }
 const glider=attempt('glider',.7,1)
 assert.equal(glider.rolls,0)
 assert.ok(glider.bank>.5&&glider.bank<Math.PI/2)
 assert.equal(attempt('stunt',.7,1).rolls,1)
 assert.equal(attempt('stunt',1,.55).rolls,0)
 assert.equal(attempt('glider',1,1.15).rolls,1)
 assert.equal(attempt('dart',.65,1,-.8).rolls,1)
 assert.equal(attempt('dart',.65,1,.8).rolls,0)
 assert.equal(attempt('dart',.67,1,0,'news').rolls,1)
 assert.equal(attempt('dart',.67,1,0,'graph').rolls,0)
})

test('successive rolls count independently of direction in the flight log and journal',()=>{
 for(const second of [1,-1]){
  const p=fold('stunt'),f=throwPlane(p,1,still,0,true)
  const book={time:5,best:21.16}
  advance(f,.42)
  for(const side of [1,second]){
   assert.ok(flick(f,side))
   advance(f,1.1)
  }
  assert.equal(f.rolls,2)
  assert.ok(Math.abs(f.roll-2*Math.PI*(1+second))<.23)
  advance(f,93)
  assert.ok(f.hit)
  assert.equal(flick(f,-1),false)
  bookFlight(book,p,f)
  assert.equal(reload(p).valleyLog[0].rolls,2)
  assert.equal(book.valleyRolls,2)
  assert.equal(book.rolls,2)
  assert.ok(list(reload({flight:book})).includes('kestrel'))
  assert.equal(book.time,5)
  assert.equal(book.best,21.16)
 }
})

test('normal banks, taps after a crash and incomplete rotations never earn a roll',()=>{
 const f=throwPlane(fold('stunt'),1,still,0,true)
 assert.equal(flick(f,0),false)
 steer(f,1,0);advance(f,1.15)
 assert.ok(f.roll>.6&&f.roll<Math.PI/2)
 assert.equal(f.rolls,0)
 f.x=144;f.z=0;f.y=ground(f.x)+.6;f.v=-3
 assert.ok(flick(f,-1))
 advance(f,1.5)
 assert.equal(f.hit,'water')
 assert.equal(f.rolls,0)
 assert.equal(flick(f,1),false)
 assert.equal(flick(throwPlane(fold('stunt'),1,still,0,false),1),false)
})

test('raised tips and a held countersteer do not swallow an airborne roll',()=>{
 for(const id of ['stunt','osprey','kestrel']){
  const f=throwPlane({...fold(id),dihedral:1},1,still,0,true)
  advance(f,.25)
  steer(f,1,0)
  advance(f,.22)
  flick(f,1)
  steer(f,-1,0)
  advance(f,1.65)
  assert.equal(f.rolls,1,id)
  assert.ok(Math.sin(f.roll)<0,id)
 }
})

function dive(id='stunt',seconds=2.65){
 const f=throwPlane(fold(id),1,still,0,true)
 advance(f,.5)
 steer(f,0,-1)
 advance(f,seconds)
 return f
}

test('a dive and pull flies a vertical circle, slowing at the crest and returning to level',()=>{
 const f=dive(),p=fold('stunt'),book={valleyRolls:3}
 const entry=f.pilot.dive.speed
 // A quick swipe can return to neutral before the next frame.
 steer(f,0,0)
 window.ValleyFlight.pull(f,1)
 step(f)
 assert.ok(f.pilot.loop)
 assert.equal(flick(f,1),false)
 let high=f.y,far=f.x,reverse=0,slow=entry
 for(let i=0;i<3/frame&&f.pilot.loop;i++){
  assert.equal(f.loops,0)
  high=Math.max(high,f.y)
  far=Math.max(far,f.x)
  reverse=Math.max(reverse,far-f.x)
  slow=Math.min(slow,f.pilot.loop.speed)
  step(f)
  window.FlightNotes.sample(f)
 }
 assert.ok(high>f.y+2&&reverse>2)
 assert.ok(slow<entry*.75&&f.u>slow+1&&f.u<entry)
 assert.ok(Math.abs(f.v-f.flow.up)<.01)
 assert.equal(f.loops,1)
 assert.equal(f.rolls,0)
 assert.ok(flick(f,-1))
 advance(f,93)
 assert.ok(f.hit)
 assert.equal(f.rolls,1)
 bookFlight(book,p,f)
 const log=reload(p).valleyLog[0]
 assert.equal(log.loops,1)
 assert.equal(book.loops,1)
 assert.equal(book.valleyRolls,3)
 assert.ok(log.path.length<=99&&log.path.some((x,i)=>i>0&&i%3===0&&x<log.path[i-3]))
})

test('the loop picks up the dive rate and eases back to level across wing shapes',()=>{
 for(const id of ['stunt','glider','jet','lark']){
  const f=dive(id,2.9)
  const before=f.theta,rate=f.omega
  steer(f,0,1);step(f)
  assert.ok(f.pilot.loop,id)
  assert.ok(Math.abs((f.theta-before)/frame-rate)<.35,id)
  steer(f,0,0)
  let last=0,peak=0
  for(let i=0;i<3/frame&&f.pilot.loop;i++){
   const theta=f.theta
   step(f)
   const d=f.theta-theta
   last=Math.atan2(Math.sin(d),Math.cos(d))/frame
   peak=Math.max(peak,last)
  }
  assert.equal(f.loops,1,id)
  assert.ok(peak>3&&last<.65&&last>=0,id+' '+peak+' '+last)
  assert.equal(f.omega,0)
 }
})

test('different wings need different dives, and holding the climb input only earns one loop',()=>{
 for(const [id,expected] of [['stunt',1],['glider',0]]){
  const f=dive(id,2)
  steer(f,0,1)
  advance(f,3)
  assert.equal(f.loops,expected,id)
 }
 for(const id of Object.keys(plans)){
  const f=dive(id,3)
  steer(f,0,1)
  advance(f,3)
  assert.equal(f.loops,1,id)
  assert.equal(f.rolls,0,id)
 }
})

test('a climb alone, shallow dive, weak or late pull, and steep bank do not loop',()=>{
 for(const [seconds,force,wait,bank] of [[0,1,0,0],[.8,1,0,0],[2.6,.55,0,0],[2.6,1,.5,0],[2.6,1,0,1]]){
  const f=dive('stunt',seconds)
  steer(f,0,0)
  advance(f,wait)
  f.roll=bank
  steer(f,0,force)
  advance(f,3)
  assert.equal(f.loops,0)
  assert.ok(!f.pilot.loop)
 }
})

test('the water can interrupt a loop before the nose comes back up',()=>{
 const f=dive()
 f.x=150;f.z=0;f.y=ground(f.x)+.12
 steer(f,0,1);step(f)
 assert.ok(f.pilot.loop)
 advance(f,3)
 assert.equal(f.hit,'water')
 assert.equal(f.loops,0)
})

test('the Stunt page gives no credit for combining different flights or Deck rolls',()=>{
 const {status}=window.PlaneAwards
 const save={flight:{loops:2,valleyRolls:3,rolls:4},planes:[{valleyLog:[
  {loops:2,rolls:0},{loops:0,rolls:3}
 ]}]}
 assert.equal(status(save,'swift').progress,'1 / 2 tricks')
 assert.equal(status(save,'lark').progress,'2 / 3 loops')
 assert.ok(!status(save,'swift').unlocked&&!status(save,'lark').unlocked)
 assert.equal(status({flight:{rolls:3}},'swift').progress,'0 / 2 tricks')
 save.planes[0].valleyLog[0].rolls=1
 assert.ok(status(reload(save),'swift').unlocked)
 assert.ok(!status(save,'lark').unlocked)
 save.planes[0].valleyLog[0].hit='stall'
 assert.ok(!status(save,'swift').unlocked)
})

test('Valley tricks earn permanent Stunt plans with a starter sheet in either order',()=>{
 for(const first of ['loop','roll','triple']){
  const p=fold('stunt'),book={}
  const f=throwPlane(p,1,still,0,true)
  advance(f,.5)
  function roll(){
   assert.ok(flick(f,1))
   advance(f,1)
   assert.equal(f.rolls,1)
  }
  if(first==='roll')roll()
  for(let i=1;i<=(first==='triple'?3:1);i++){
   steer(f,0,-1)
   for(let n=0;n<4/frame&&!(f.pilot.dive?.speed>f.pilot.loopSpeed+.15);n++)step(f)
   steer(f,0,1);step(f);steer(f,0,0)
   for(let n=0;n<3/frame&&f.pilot.loop;n++)step(f)
   assert.equal(f.loops,i,first)
   advance(f,.55)
  }
  if(first==='loop')roll()
  advance(f,93)
  assert.ok(f.hit)
  bookFlight(book,p,f)
  const plans=list(reload({flight:book}))
  assert.equal(plans.includes('swift'),first!=='triple')
  assert.equal(plans.includes('lark'),first==='triple')
  assert.equal(window.PlaneAwards.total,12)
 }
})

test('the Swift gains speed quickly and the Lark loops at lower airspeed',()=>{
 const swift=dive('swift',1.55),lark=dive('lark',1.55)
 assert.ok(swift.pilot.dive.speed>lark.pilot.dive.speed+1)
 assert.ok(lark.pilot.loopSpeed+1<swift.pilot.loopSpeed)
 assert.ok(swift.wing.span<lark.wing.span)
})

test('touching water on the last step cannot finish a roll or a loop',()=>{
 for(const trick of ['roll','loop']){
  const f=throwPlane(fold('stunt'),1,still,0,true)
  f.x=150;f.z=0;f.y=ground(150)
  if(trick==='roll'){
   assert.ok(flick(f,1))
   f.roll=Math.PI*2
  }else f.pilot.loop={angle:Math.PI*2}
  window.ValleyFlight.contact(f,frame)
  assert.equal(f.hit,'water')
  assert.equal(f.rolls+f.loops,0)
  assert.match(window.Glide.model.feedback(f),new RegExp(trick+' higher'))
 }
})

test('the slope stops at the curved shoreline even in a shallow bay',()=>{
 const {coast,water,contact}=window.ValleyFlight
 const f=throwPlane(fold('dart'),.7,still,0,true)
 f.z=0
 f.x=coast(f.z)+.1
 f.y=water+.02
 contact(f,frame)
 assert.equal(f.hit,null)
 f.y=water-.01
 contact(f,frame)
 assert.equal(f.hit,'water')
 assert.equal(f.y,water)
})
