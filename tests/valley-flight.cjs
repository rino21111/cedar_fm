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
const {begin,ground,steer,flick,contact,columns,trees,spots,places,track,water,shore}=window.ValleyFlight
const {list}=window.PlaneAwards
const reload=o=>JSON.parse(JSON.stringify(o))

const still={along:0,across:0,strength:0,geese:false}
function fold(design='dart',stock='letter'){
 const d=fresh(design,stock)
 let g
 while((g=guide(d)))d.folds.push(settle(g,g.to))
 return makePlane(d,1)
}

function fly(p,{power=.8,angle=6,hook=0,wind={},pilot,deck=false,basket=0,level=false,edit}={}){
 const air={along:0,across:0,strength:0,geese:false,...wind}
 const f=level?throwPlane(p,power,air,basket,!deck):launch(p,power,angle,air,basket,{hook})
 if(!deck&&!level)begin(f)
 edit?.(f)
 for(let i=0;!f.hit&&i<130/frame;i++){
  if(pilot&&i%6===0)pilot(f)
  step(f)
  window.FlightNotes.sample(f)
 }
 assert.ok(f.hit,p.design+' did not land')
 for(const n of [f.t,f.x,f.y,f.z,f.roll,f.theta])assert.ok(Number.isFinite(n),p.design)
 return f
}

const sunny={sun:.9,along:.3,strength:.3}
// Raise the nose in a plume and hold a good glide between them.
function soar(f){
 const c=columns.find(c=>Math.abs(c.x-f.x)<c.length*.8),v=f.pilot.cruise
 if(c)steer(f,f.stalling?-.3:f.speed>v*.76?.7:0)
 else steer(f,(f.speed-1.02*v)*.9)
}

test('every folded pattern comes down somewhere with a name even at the limits of the controls',()=>{
 const shots=[
  {},{power:.04,angle:-26,wind:{along:-1}},
  {power:1,angle:40,wind:{sun:1,along:1.7,strength:.6}},
  {pilot:f=>steer(f,1)},{pilot:f=>steer(f,-1)},{wind:{...sunny,geese:true},pilot:soar}
 ]
 const hits=new Set()
 for(const id of Object.keys(plans)){
  const p=fold(id)
  for(const shot of shots){
   const f=fly(p,shot)
   hits.add(f.hit)
   assert.ok(places[f.hit]||f.hit==='porch',id+' '+f.hit)
   assert.equal(f.z,0)
   if(['water','meadow','rock','island'].includes(f.hit))assert.equal(f.y,ground(f.x))
  }
 }
 for(const hit of ['water','trees','island'])assert.ok(hits.has(hit),hit)
})

test('broad wings glide much farther than fast narrow ones',()=>{
 const far=id=>fly(fold(id)).x
 assert.ok(far('glider')>far('stunt')+25)
 assert.ok(far('float')>far('dart')+25)
})

test('raising the nose in warm air climbs, and sunshine makes the columns stronger',()=>{
 const p=fold('glider')
 const straight=fly(p,{wind:sunny}),guided=fly(p,{wind:sunny,pilot:soar})
 const cool=fly(p,{wind:{...sunny,sun:0},pilot:soar})
 assert.ok(guided.piloted&&!straight.piloted)
 assert.ok(guided.cores>=3&&guided.cores>straight.cores)
 for(const other of [straight,cool])assert.ok(guided.lifted>other.lifted&&guided.t>other.t&&guided.x>=other.x)
})

test('pulling too hard stalls the wing and releasing the nose restores the glide',()=>{
 const p=fold('glider')
 const held=fly(p,{pilot:f=>steer(f,1)})
 const eased=fly(p,{pilot:f=>steer(f,f.buffet<.1&&f.t<6?1:0)})
 assert.ok(held.buffet>eased.buffet)
 assert.equal(eased.stalling,false)
 assert.ok(eased.x>held.x)
})

test('a dive stores speed and pulling up trades it back for height',()=>{
 const f=throwPlane(fold('glider'),.7,still,0,true)
 advance(f,.8);const cruise=f.speed
 steer(f,-1);advance(f,1.1)
 const fast=f.speed,low=f.y
 assert.ok(fast>cruise*1.4)
 steer(f,.45);advance(f,1.2)
 assert.ok(f.y>low&&f.speed<fast)
})

test('a dive followed by a held climb goes all the way round, and a level glide never does',()=>{
 const p=fold('float'),book={}
 let pull=false
 const f=fly(p,{pilot:f=>{
  pull||=f.t>.8&&f.speed>f.pilot.cruise*1.7
  steer(f,f.loops||f.t<.8?0:pull?1:-1)
 }})
 assert.equal(f.loops,1)
 bookFlight(book,p,f)
 assert.equal(reload(book).valleyLoops,1)
 assert.equal(p.valleyLog[0].loops,1)
 assert.equal(fly(p,{}).loops,0)
 // A loop with a roll is not a roll in both directions.
 assert.ok(!list(reload({flight:{valleyRolls:1},planes:[{valleyLog:[{side:true,hit:'water',loops:1,rolls:1,rollSides:1}]}]})).includes('swift'))
})

test('the air behind the geese carries a plane that keeps up with them',()=>{
 const p=fold('glider'),wind={...sunny,geese:true}
 const draft=f=>{
  const q=f.flock
  if(!q?.led)return soar(f)
  steer(f,(q.y-f.y)*.5+(4-(q.x-f.x))*.18-f.v*.35)
 }
 const alone=fly(p,{wind:sunny,pilot:soar}),led=fly(p,{wind,pilot:draft})
 assert.ok(led.geese>8)
 assert.ok(led.x>alone.x+100)
 assert.equal(led.hit,'farshore')
 assert.equal(alone.geese,0)
})

test('every place to land can be reached from above and remembers where the plane sat',()=>{
 const drop=(x,y,clock=0)=>{
  const f=throwPlane(fold(),.7,{...still,clock},0,true)
  Object.assign(f,{x,y,u:3,v:-1.5,drive:null})
  for(let i=0;!f.hit&&i<900;i++)step(f)
  return f
 }
 for(const spot of spots){
  let clock=0
  if(spot.at)while(!(spot.at(clock+.3)>track.l+40)&&spot.id==='train')clock++
  const at=spot.at?spot.at(clock+.3):0
  const f=drop(at+(spot.l+spot.r)/2-.6,spot.top()+.5,clock)
  assert.equal(f.hit,spot.id)
  assert.equal(f.y,spot.top())
  assert.ok(f.seat>=spot.l&&f.seat<=spot.r)
 }
 const landings=[[62,'meadow'],[130,'rock'],[190.5,'island'],[150,'water'],[338,'farshore'],[trees[3].x-.4,'trees']]
 for(const [x,hit] of landings)assert.equal(drop(x,hit==='trees'?trees[3].top+.3:ground(x)+.5).hit,hit)
 // From underneath, a pier is not somewhere to land.
 assert.equal(drop(99,water+.6).hit,'water')
})

test('the journal counts each kind of landing once and an aborted throw not at all',()=>{
 const p=fold(),book={},land=hit=>{
  const f=throwPlane(p,.7,still,0,true)
  Object.assign(f,{x:60,y:ground(60),t:9,hit})
  bookFlight(book,p,f);return f
 }
 assert.ok(land('pier').found)
 assert.equal(land('pier').found,undefined)
 assert.ok(land('boat').found)
 land('porch');land('stall')
 assert.deepEqual(reload(book).spots,['pier','boat'])
 assert.equal(book.valleyBest,60)
})

test('Valley is the first flight view and an explicit mode choice survives a reload',()=>{
 assert.equal(startsInValley({}),true)
 assert.equal(startsInValley({best:4}),true)
 assert.equal(startsInValley({valley:true}),true)
 assert.equal(startsInValley({basket:true}),false)
 assert.equal(startsInValley(reload({best:21.16,valley:false})),false)
})

test('the far post records a distance throw with the basket out, without awarding an unlock',()=>{
 const p=fold('jet'),book={}
 const shoot=basket=>{
  const f=fly(p,{deck:true,power:1,angle:0,basket})
  assert.equal(f.hit,'end')
  bookFlight(book,p,f)
  return f
 }
 const first=shoot(distanceFor(1,0))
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
 const shot=fly(p)
 bookFlight(book,p,shot)
 assert.ok(shot.personal&&shot.record)
 assert.equal(book.valleyBest,Math.round(shot.x*100)/100)
 assert.equal(book.valleyTime,Math.round(shot.t*100)/100)
 assert.equal(book.outings,1)
 assert.equal(book.count,3)
 assert.equal(p.flights,3)
 assert.equal(p.valleyBest,book.valleyBest)
 assert.equal(p.valleyTime,book.valleyTime)
 assert.equal(p.valleyLog[0].side,true)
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

test('throws ignore stale settings and trim in every plan',()=>{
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
 // The basket is always out and doesn't change the throw.
 assert.ok(fly(p,{...shot,basket:distanceFor(1,0)}).rolls>0)
})

test('eleven patterns can be earned with starter sheets across reloads',()=>{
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
 earn('custom',{wind:sunny,pilot:soar},'loon','heron','manta','lark')
 earn('glider',{wind:{...sunny,geese:true},pilot:f=>{
  const q=f.flock
  if(q?.led)steer(f,(q.y-f.y)*.5+(4-(q.x-f.x))*.18-f.v*.35)
  else soar(f)
 }},'aurora')
 assert.ok(save.flight.valleyBest>=180)
 assert.equal(list(save).length,11)
})

test('both throws take the release angle and only the deck takes the wrist',()=>{
 const p=fold('stunt')
 p.angle=9
 for(const angle of [-26,0,16,40]){
  const release={angle,hook:1}
  for(const valley of [false,true]){
   const f=throwPlane(p,.95,still,4.6,valley,release)
   assert.equal(f.bucket,valley?0:4.6)
   assert.ok(Math.abs(Math.atan2(f.v,f.u)*180/Math.PI-angle)<1e-6)
   assert.equal(f.spin>0,!valley)
  }
  assert.equal(p.angle,9)
 }
})

test('a firm release accelerates into the glide, then unloads',()=>{
 const p=fold('jet'),f=throwPlane(p,1,still,0,false,{angle:3})
 const speed=()=>Math.hypot(f.u,f.v)
 for(let i=0;i<8;i++){
  const prior=speed()
  step(f)
  assert.ok(speed()>prior)
 }
 const peak=speed()
 assert.ok(peak>1.65*f.speed0)
 for(let i=8;i<44;i++)step(f)
 assert.equal(f.drive,null)
 assert.ok(f.x>3.8&&speed()<f.speed0)
 while(!f.hit)step(f)
 bookFlight({},p,f)
 assert.equal(p.log[0].angle,3)
 assert.equal(p.log[0].speed,Math.round(peak*10))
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

function advance(f,seconds){
 for(let n=0;n<Math.round(seconds/frame)&&!f.hit;n++)step(f)
}

test('a flick rolls either way, loses height and comes back level',()=>{
 for(const side of [-1,1]){
  const f=throwPlane(fold('stunt'),.8,still,0,true)
  advance(f,.5)
  const free=reload({...f,wind:null,drive:null})
  assert.ok(flick(f,side))
  assert.equal(flick(f,-side),false)
  assert.ok(Math.abs(f.roll)<.1)
  advance(f,.24)
  assert.ok(f.roll*side>Math.PI/2&&f.roll*side<3*Math.PI/2)
  assert.equal(f.rolls,0)
  advance(f,.8)
  assert.equal(f.rolls,1)
  assert.ok(Math.abs(f.roll)<.1)
  const plain=throwPlane(fold('stunt'),.8,still,0,true)
  advance(plain,free.t+1.04)
  assert.ok(f.y<plain.y)
 }
})

test('a wide wing only wobbles on the flick that rolls a Tumbler, and speed or tip trim matters',()=>{
 function attempt(id,speed,tips=0,stock='letter'){
  const f=throwPlane({...fold(id,stock),dihedral:tips},.7,still,0,true)
  f.speed=speed*f.pilot.cruise
  flick(f,1)
  let bank=0
  for(let i=0;i<120;i++){step(f);bank=Math.max(bank,f.roll)}
  return {rolls:f.rolls,bank}
 }
 const glider=attempt('glider',.72)
 assert.equal(glider.rolls,0)
 assert.ok(glider.bank>.3&&glider.bank<2.3)
 assert.equal(attempt('stunt',1).rolls,1)
 assert.equal(attempt('stunt',.5).rolls,0)
 assert.equal(attempt('glider',1.4).rolls,1)
 const least=(...a)=>{for(let v=.35;v<2;v+=.01)if(attempt(a[0],v,...a.slice(1)).rolls)return v}
 assert.ok(least('dart',-.8)<least('dart',.8))
 assert.ok(least('dart',0,'news')<least('dart',0,'graph'))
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
  advance(f,130)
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

test('taps after a crash and rolls that never finish do not count',()=>{
 const f=throwPlane(fold('stunt'),1,still,0,true)
 assert.equal(flick(f,0),false)
 advance(f,.4)
 f.x=150;f.y=water+.5;f.v=-3
 assert.ok(flick(f,-1))
 advance(f,1.5)
 assert.equal(f.hit,'water')
 assert.equal(f.rolls,0)
 assert.equal(flick(f,1),false)
 assert.equal(flick(throwPlane(fold('stunt'),1,still,0,false),1),false)
})

test('the last guide page preserves legacy awards and updraft records across drawer swaps',()=>{
 const {status,restore}=window.PlaneAwards
 const save={flight:{loops:2,valleyRolls:3,rolls:4},planes:[{valleyLog:[
  {loops:2,rolls:0,cores:1},{rolls:3,cores:1}
 ]}]}
 assert.equal(status(save,'swift').progress,'1 / 2 directions')
 assert.equal(status(save,'lark').progress,'1 / 2 updrafts')
 assert.ok(!status(save,'swift').unlocked&&!status(save,'lark').unlocked)
 assert.ok(status({flight:{valleyCombo:true}},'swift').unlocked)
 assert.ok(status({flight:{loops:3}},'lark').unlocked)
 save.planes[0].valleyLog.unshift({hit:'stall',loops:1,rolls:1,cores:3})
 assert.ok(!status(save,'swift').unlocked&&!status(save,'lark').unlocked)
 save.planes[0].valleyLog[0].hit='meadow'
 restore(save)
 save.planes=[]
 assert.ok(list(reload(save)).includes('swift')&&list(reload(save)).includes('lark'))
})

test('both roll directions must be completed in one Valley flight to earn the Swift',()=>{
 const p=fold('stunt'),book={}
 for(const sides of [[1],[-1],[-1,-1],[1,1],[1,-1],[-1,1]]){
  const f=throwPlane(p,1,still,0,true)
  advance(f,.5)
  for(const side of sides){
   assert.ok(flick(f,side))
   advance(f,1)
  }
  advance(f,130)
  assert.equal(f.rolls,sides.length)
  const both=sides[0]===-sides[1]
  assert.equal(f.rollSides===3,both)
  bookFlight(book,p,f)
  assert.equal(list(reload({flight:book})).includes('swift'),both)
  assert.equal(p.valleyLog[0].rollSides,f.rollSides)
 }
 assert.equal(window.PlaneAwards.total,12)
})

test('the Lark rewards distinct columns of rising air in one flight',()=>{
 const p=fold('glider'),book={}
 const f=fly(p,{level:true,power:1,wind:sunny,pilot:soar})
 assert.ok(f.cores>=2)
 bookFlight(book,p,f)
 assert.equal(book.updrafts,f.cores)
 assert.ok(list(reload({flight:book})).includes('lark'))
})

test('merely passing through rising air is not catching it',()=>{
 const p=fold('dart')
 const f=fly(p,{power:.6,wind:sunny})
 assert.ok(f.x>columns[0].x)
 assert.equal(f.cores,0)
})

test('touching water on the final step does not finish a roll',()=>{
 const f=throwPlane(fold('stunt'),1,still,0,true)
 f.x=150;f.y=water-.01
 assert.ok(flick(f,1))
 f.roll=Math.PI*2
 contact(f,150,water+.1)
 assert.equal(f.hit,'water')
 assert.equal(f.rolls,0)
 assert.equal(f.rollSides,0)
 assert.match(window.Glide.model.feedback(f),/roll higher/)
})

test('the slope stops at the shoreline',()=>{
 const f=throwPlane(fold('dart'),.7,still,0,true)
 f.x=shore+.1
 assert.equal(ground(f.x),water)
 f.y=water+.02
 contact(f)
 assert.equal(f.hit,null)
 f.y=water-.01
 contact(f)
 assert.equal(f.hit,'water')
 assert.equal(f.y,water)
})
