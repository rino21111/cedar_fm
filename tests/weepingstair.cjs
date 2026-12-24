// node --test tests/weepingstair.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Drive the room through its normal hold, release and steering controls.
// One route uses the touch pad and the other uses the keyboard.
function visit(saved,touch=false){
 let pad
 const noop=()=>{},held=new Set(),window={Windward:{pad(actions){pad=actions}}},Discover={add(p){Object.assign(this,p)}}
 const s={room:'weepingstair',p:{},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{weepingstair:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],saves=[],api={fx:noop,save(){saves.push(s.discover.weepingstair.home)},toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:touch}),document:{hidden:false}}
 for(const f of ['climb','weepingstair']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8'),world)
  world.Climb=window.Climb
 }
 const room=Discover.rooms.weepingstair,W=window.Weepingstair
 W.enter(s,api,null)
 const a=W.look(),{press,release}=touch?pad:W
 function tick(dir=0,down=false){
  held.clear()
  if(touch)pad.turn(dir)
  else if(dir)held.add(dir<0?'arrowleft':'arrowright')
  if(down)held.add('arrowdown')
  v.t+=1/60;room.traverse(s,v,api,1/60,held)
 }
 const wait=n=>{for(let i=0;i<n;i++)tick()}
 const steer=x=>a.x<x-6?1:a.x>x+6?-1:0
 function move(x){
  for(let i=0;i<135;i++){
   if(Math.abs(a.x-x)<=7&&Math.abs(a.vx)<=38)return
   tick(steer(x))
  }
  assert.fail('Cannot move to '+x+' from '+a.x+' in '+a.mode)
 }
 function jump(x,name){
  const crack=W.seams.find(p=>p.name===name)
  press()
  for(let i=0;i<160;i++){
   tick(steer(x))
   if(i>=9&&(a.mode==='ground'||a.mode==='hang'))break
  }
  // Broad ledge catches automatically pull up on a held button.
  if(!crack&&a.mode==='hang')for(let i=0;i<60&&a.mode!=='ground';i++)tick()
  release()
  wait(16)
  assert.equal(a.falls,0,'fell jumping to '+name)
  assert.equal(a.mode,crack?'hang':'ground',name)
  if(crack)assert.equal(a.pose.l,crack.l,name)
  else assert.equal(a.on?.name,name)
 }
 return {s,W,a,exits,saves,tick,wait,move,jump,press,release}
}
function crossing({move,jump}){
 move(202);jump(366,'first');jump(555,'second');jump(793,'base')
 move(738);jump(707,'quartz')
}
for(const dry of [false,true]){
 test('from the stream to Blue Tarn via the '+(dry?'dry rock with touch controls':'spray with arrow keys'),()=>{
  const g=visit(null,dry),{a,move:m,jump:j,tick}=g
  crossing(g)
  m(634);j(562,'ferns');j(553,'undercling');m(623);j(704,'corner')
  j(575,'rowan');m(397)
  if(dry){
   j(450,'west');j(375,'pine')
  }else{
   m(557);j(656,'chock');j(810,'right');m(741);j(607,'pine')
  }
  m(550);j(717,'notch');j(658,'turn');m(565);j(466,'scree')
  j(440,'rib');j(330,'shelf');m(430);j(546,'slab');m(690)
  if(dry){
   j(747,'dry');j(669,'dry2');j(650,'flowers');j(549,'shale')
  }else{
   j(592,'traverse');m(423);j(350,'lookout');j(360,'mist')
   assert.equal(a.wet,true)
   m(405);j(433,'mist2');j(557,'shale')
  }
  j(418,'spruce');m(424);j(516,'slant');m(636);j(748,'corner2')
  j(719,'lip');j(536,'falls');m(620);j(774,'rim')
  assert.deepEqual(g.saves,[4,8,9])
  assert.equal(g.s.discover.weepingstair.topped,true)
  assert.equal(g.exits.length,0)
  for(let i=0;i<100&&!g.exits.length;i++)tick(1)
  assert.deepEqual(g.exits,['timberline'])
 })
}
test('the climber can pause on a crack, shuffle sideways and drop to the shelf below',()=>{
 const g=visit(),{a,tick,wait}=g
 crossing(g)
 const start=a.pose.x
 wait(120)
 assert.equal(a.pose.x,start)
 g.move(670)
 assert.ok(a.pose.x<start-25)
 assert.equal(a.mode,'hang')
 tick(0,true)
 assert.equal(a.mode,'air')
 wait(80)
 assert.equal(a.on?.name,'base')
 assert.equal(a.falls,0)
})
test('lifting the jump thumb at the apex still catches the high traverse',()=>{
 for(const delay of [0,2,5,8]){
  const g=visit({home:8},true)
  g.press()
  g.wait(delay)
  for(let i=0;i<25&&g.a.x>597;i++)g.tick(-1)
  assert.equal(g.a.mode,'air')
  g.release()
  for(let i=0;i<30&&g.a.mode==='air';i++)g.tick(-1)
  assert.equal(g.a.mode,'hang','staggered touches '+delay)
  assert.equal(g.a.pose.l,g.W.seams.find(p=>p.name==='traverse').l)
 }
 const hop=visit({home:8},true)
 hop.press();hop.tick();hop.release()
 hop.wait(45)
 assert.equal(hop.a.on?.name,'slab')
})

test('a second press just before contact springs once, after both hands take the weight',()=>{
 const g=visit({home:8},true)
 g.move(690)
 g.press()
 for(let i=0;i<50;i++){
  g.tick(g.a.x>592?-1:0)
  if(g.a.vy>0&&g.a.pose?.kind==='reach')break
 }
 assert.equal(g.a.mode,'air')
 assert.equal(g.a.pose?.kind,'reach')
 g.release();g.press();g.release()
 let hung=false,pushed=false
 for(let i=0;i<42;i++){
  g.tick(-1)
  if(g.a.mode==='hang')hung=true
  if(hung&&g.a.vy< -450)pushed=true
 }
 assert.equal(hung,true)
 assert.equal(pushed,true)
})
test('a tap kicks off a crack as strongly as holding the button',()=>{
 const heights=[]
 for(const tap of [true,false]){
  const g=visit({home:8},true)
  g.move(690);g.jump(592,'traverse');g.move(423)
  const y=g.a.y
  g.press();g.tick(-1)
  if(tap)g.release()
  for(let i=0;i<20;i++)g.tick(-1)
  heights.push(y-g.a.y)
  assert.equal(g.a.mode,'air')
  for(let i=0;i<50;i++)g.tick()
  assert.equal(g.a.on?.name,'lookout')
 }
 assert.ok(heights.every(h=>h>130))
 assert.ok(Math.abs(heights[0]-heights[1])<3)
})
test('missing a stepping stone puts both travellers back on the bank',()=>{
 const {a,tick,wait,s,W}=visit()
 for(let i=0;i<60&&a.x<278;i++)tick(1)
 wait(90)
 assert.equal(a.falls,1)
 assert.equal(a.mode,'ground')
 assert.equal(a.on?.name,'bank')
 assert.equal(a.x,W.camps[0].x)
 assert.equal(s.dog.x,a.x-8)
 assert.equal(a.pose,null)
})
test('returning to the saved lantern after a slip clears the grip and allows another try',()=>{
 const {a,tick,wait,s,W,press}=visit({home:4})
 for(let i=0;i<90&&!a.falls;i++)tick(-1)
 wait(90)
 assert.equal(a.falls,1)
 assert.equal(a.mode,'ground')
 assert.equal(a.x,W.camps[4].x)
 assert.equal(s.discover.weepingstair.home,4)
 assert.equal(a.pose,null)
 assert.equal(a.holding,false)
 press();tick();assert.equal(a.mode,'air');assert.ok(a.vy<0)
})
test('an unknown saved lantern starts at the bottom',()=>{assert.equal(visit({home:44}).a.home,0)})
test('the granite paintings are shipped with the room',()=>{
 for(const f of ['face','pool'])assert.ok(existsSync(join(__dirname,'../assets/granite-'+f+'.webp')),f)
})

test('the refined gorge is ready without downloading Original plates and releases its layers on exit',async()=>{
 const window={},loads=[],released=[]
 const world={window,Climb:{},ClimbPaint:{},WindwardClimber:{begin(){}},
  RoomArt:{refined:(s,id)=>s[id+'Art']==='refined'},Weepingstair:{FACE:300},
  GraniteArt:{make(){loads.push('gorge');return {drop:()=>released.push('gorge')}}},
  Image:class{},SceneRaster:{loadImage(image,file){loads.push(file);return Promise.resolve(image)}}}
 runInNewContext(readFileSync(join(__dirname,'../js/weepingstair-scene.js'),'utf8'),world)
 const scene=window.WeepingstairScene
 // The previous room is still current when we start loading the next.
 const s={room:'ravine',ravineArt:'original',weepingstairArt:'refined'}
 assert.ok(await scene.prepare(s))
 scene.begin()
 await scene.prepare(s)
 assert.equal(scene.ready(),true)
 assert.deepEqual(loads,['gorge'])
 scene.drop()
 assert.deepEqual(released,['gorge'])
 assert.equal(scene.ready(),false)
 assert.ok(await scene.prepare({...s,weepingstairArt:'original'}))
 assert.deepEqual(loads.slice(1),['granite-face.webp','granite-pool.webp','windward-billows.webp'])
 // Opening Original directly must render a frame, including the
 // reduced-motion setting, before a player can switch back to Refined.
 const calls=[]
 Object.assign(world.Weepingstair,{POOL:1800,seams:[],lamps:[],camps:[]})
 world.GraniteWater={paint(g,y,t,calm){calls.push([y,t,calm])}}
 const g={save(){},restore(){},translate(){},drawImage(){}}
 scene.landscape(g,{room:'weepingstair',weepingstairArt:'original',calm:true},{},{clock:4},2710)
 assert.deepEqual(calls,[[2410,0,true]])
})
