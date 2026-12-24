// node --test tests/weepingstair.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Drive the room through its normal hold, release and steering controls.
// One route uses the touch pad and the other uses the keyboard.
function visit(saved,touch=false,hz=60){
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
  v.t+=1/hz;room.traverse(s,v,api,1/hz,held)
 }
 const wait=n=>{for(let i=0;i<n;i++)tick()}
 const steer=x=>a.x<x-6?1:a.x>x+6?-1:0
 function move(x){
  for(let i=0;i<195;i++){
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
 move(826);jump(990,'first');jump(1179,'second');jump(1417,'base')
 move(1362);jump(1331,'quartz')
}
function pendulum(g,dir,launch,target,name){
 const {a,press,release,tick,jump}=g
 press()
 for(let i=0;i<60&&a.mode!=='swing';i++)tick(dir)
 assert.equal(a.mode,'swing')
 release()
 for(let i=0;i<55&&(a.x-launch)*dir<0;i++)tick(dir)
 assert.ok(a.vx*dir>0)
 jump(target,name)
 assert.equal(a.line,null)
}
test('releasing at the top of the long updraft still lets the hands catch the high shelf',()=>{
 const g=visit({home:5},true),{a,move,jump,press,release,tick,wait}=g
 move(961);pendulum(g,-1,643,370,'promontory')
 move(235);jump(183,'spur');jump(335,'overhang');move(368);jump(575,'approach')
 for(let i=0;i<45&&a.x<695;i++)tick(1)
 press()
 for(let i=0;i<45&&a.x<816;i++)tick(1)
 for(let i=0;i<30&&a.x>805;i++)tick(-1)
 for(let i=0;i<45&&a.y>1795;i++)tick()
 assert.ok(a.rising)
 for(let i=0;i<16&&a.rising;i++)tick(1)
 assert.ok(a.vy< -700)
 release()
 for(let i=0;i<35&&a.x<918;i++)tick(1)
 for(let i=0;i<16&&a.mode==='air';i++)tick()
 assert.equal(a.mode,'hang')
 assert.equal(a.pose.l,g.W.paths.find(p=>p.name==='shelf').l)
 press();wait(40);release()
 assert.equal(a.on?.name,'shelf')
 assert.equal(a.falls,0)
})
test('a short running jump vaults the lip and accepts one new press during the pull',()=>{
 for(const again of [false,true]){
  const {a,move,press,release,tick}=visit(null,true)
  move(200);press()
  for(let i=0;i<9;i++)tick(1)
  release()
  for(let i=0;i<20&&a.mode!=='pull';i++)tick(1)
  assert.equal(a.mode,'pull')
  if(again)press()
  for(let i=0;i<13&&a.mode==='pull';i++)tick(1)
  assert.ok(a.vx>225)
  if(again){
   assert.equal(a.mode,'air')
   assert.ok(a.vy < -560)
   for(let i=0;i<40&&a.mode==='air';i++)tick(1)
   assert.equal(a.on?.name,'split')
  }else assert.equal(a.on?.name,'root')
 }
})
test('the opening links four running jumps to the first swing on one continuous right input',()=>{
 for(const hz of [30,60,120])for(const offset of [-12,0,12])for(const touch of [false,true]){
  const {a,tick,press,release,W}=visit(null,touch,hz)
  assert.equal(a.face,1)
  for(const [x,step] of [[156,'bank'],[335,'root'],[521,'split'],[735,'launch']]){
   for(let i=0;i<hz&&a.x<x+offset;i++)tick(1)
   assert.equal(a.on?.name,step,[hz,offset,step,a.mode,a.x].join(' '))
   release();press()
  }
  for(let i=0;i<hz&&a.mode!=='swing';i++)tick(1)
  assert.equal(a.line?.a,W.ropes[0])
  assert.ok(a.vx>250)
  assert.equal(a.falls,0)
 }
})
test('lifting a thumb below the crest coasts up to the eddy, riding through clears the sill',()=>{
 for(const ride of [false,true]){
  const {a,press,release,move,tick,wait}=visit({home:4},true)
  move(978);press()
  for(let i=0;i<44&&a.x>806;i++)tick(-1)
  for(let i=0;i<67&&a.y>2930;i++)tick()
  assert.ok(a.rising)
  if(!ride)release()
  tick()
  assert.ok(a.vy < -400)
  wait(72)
  assert.equal(a.on?.name,ride?'sill':'eddy')
  assert.equal(a.falls,0)
 }
})
for(const dry of [false,true]){
 test('from the pool to Blue Tarn via the '+(dry?'chimney with touch controls':'three swings and rising spray with arrow keys'),()=>{
  const g=visit(null,dry),{a,move:m,jump:j,tick,press,release,wait}=g
  if(dry){
   crossing(g)
   m(1258);j(1186,'ferns');j(1177,'undercling');m(1247);j(1328,'corner')
   j(1199,'rowan');j(1280,'chock');j(1434,'right');m(1365);j(1231,'pine')
   m(1174);j(1341,'notch');j(1282,'turn');m(1189);j(1100,'anchor')
  }else{
   m(170);j(295,'root');j(483,'split');j(684,'launch');m(736)
   pendulum(g,1,1062,1149,'rowan')
   m(978);press()
   for(let i=0;i<48&&a.x>864;i++)tick(-1)
   for(let i=0;i<90&&a.mode==='air';i++)tick()
   release();assert.equal(a.on?.name,'sill')
   j(1035,'anchor')
  }
  m(961)
  pendulum(g,-1,643,370,'promontory')
  m(235);j(183,'spur');j(335,'overhang');m(368);j(575,'approach');m(701)
  press()
  for(let i=0;i<100&&a.x<1071;i++)tick(1)
  wait(48);release()
  assert.equal(a.on?.name,'scree')
  m(1080);j(1064,'rib')
  assert.equal(a.pose?.l,g.W.seams.find(l=>l.name==='rib').l)
  m(1064);j(954,'shelf');m(1054);j(1170,'slab');m(1314)
  if(dry){
   j(1422,'dry');m(1413);j(1220,'dry2');j(1235,'flowers');j(1173,'shale')
   j(1042,'spruce');m(1048);j(1140,'slant')
  }else{
   j(1216,'traverse');m(1047);j(974,'lookout');m(924)
   j(710,'hollow');m(556);j(495,'cairn');j(618,'arches');m(651)
   const rope=g.W.ropes[2]
   for(let i=0;i<180&&!(rope.angle<-.25&&rope.speed<0);i++)tick()
   pendulum(g,1,977,1170,'slant')
  }
  m(1260);j(1372,'corner2');j(1343,'lip');j(1160,'falls')
  for(let i=0;i<60&&a.x<1214;i++)tick(1)
  j(1450,'rim')
  assert.deepEqual(g.saves,[4,5,8,9])
  assert.equal(g.s.discover.weepingstair.topped,true)
  assert.equal(g.exits.length,0)
  for(let i=0;i<100&&!g.exits.length;i++)tick(1)
  assert.deepEqual(g.exits,['timberline'])
 })
}
test('the gorge swing gives a usable takeoff window and survives losing touch',()=>{
 for(const frames of [20,22,27,30,41]){
  const {press,release,a,tick,wait}=visit({home:5},true)
  press()
  for(let i=0;i<60&&a.mode!=='swing';i++)tick(-1)
  assert.equal(a.mode,'swing')
  release()
  for(let i=0;i<frames;i++)tick(-1)
  assert.equal(a.mode,'swing')
  press();tick(-1);release()
  assert.equal(a.mode,'air')
  assert.equal(a.line,null)
  for(let i=0;i<80&&a.mode==='air';i++)tick(a.x>365?-1:0)
  if(a.mode==='hang'&&a.pose.l===408){assert.ok(frames>=20);continue}
  if(a.mode==='hang'){press();wait(42);release()}
  assert.equal(a.on?.name,'promontory','release at frame '+frames)
 }
})
test('the climber can pause on a crack, shuffle sideways and drop to the shelf below',()=>{
 const g=visit(),{a,tick,wait}=g
 crossing(g)
 const start=a.pose.x
 wait(120)
 assert.equal(a.pose.x,start)
 g.move(1294)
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
  for(let i=0;i<25&&g.a.x>1221;i++)g.tick(-1)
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
 g.move(1314)
 g.press()
 for(let i=0;i<50;i++){
  g.tick(g.a.x>1216?-1:0)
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
  g.move(1314);g.jump(1216,'traverse');g.move(1047)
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
 for(let i=0;i<180&&a.x<902;i++)tick(1)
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
  GraniteArt:{make(){loads.push('gorge');return {draw:(g,t,cam,original)=>original(g,t,cam),drop:()=>released.push('gorge')}}},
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
 Object.assign(world.Weepingstair,{POOL:1800,H:3250,spray:[],ropes:[],seams:[],lamps:[],camps:[]})
 world.GraniteWater={paint(g,y,t,calm){calls.push([y,t,calm])}}
 const g={save(){},restore(){},translate(){},drawImage(){}}
 scene.landscape(g,{room:'weepingstair',weepingstairArt:'original',calm:true},{},{clock:4},2510)
 assert.deepEqual(calls,[[2210,0,true]])
})

test('the crack saves a short swing, then a second drop returns to the rope lantern',()=>{
 const {a,press,release,tick,wait,W}=visit({home:5})
 press()
 for(let i=0;i<60&&a.mode!=='swing';i++)tick(-1)
 release()
 for(let i=0;i<16;i++)tick(-1)
 assert.equal(a.mode,'swing')
 press();tick(-1);release()
 assert.equal(a.mode,'air')
 assert.equal(a.line,null)
 for(let i=0;i<90&&!a.falls;i++)tick(-1)
 wait(60)
 assert.equal(a.mode,'hang')
 assert.equal(a.pose.l,W.seams.find(p=>p.name==='across').l)
 tick(0,true)
 wait(98)
 assert.equal(a.falls,1)
 assert.equal(a.on?.name,'anchor')
 assert.equal(a.x,W.camps[5].x)
 assert.equal(W.ropes[1].angle,0)
 press()
 for(let i=0;i<60&&a.mode!=='swing';i++)tick(-1)
 assert.equal(a.mode,'swing')
})
test('tapping straight off the second rope falls short and retries at the same lantern',()=>{
 for(const hz of [30,60,120]){
  const {a,tick,press,release,W,s}=visit({home:5},true,hz)
  press()
  for(let i=0;i<hz&&a.mode!=='swing';i++)tick(-1)
  assert.equal(a.mode,'swing')
  release();press()
  for(let i=0;i<hz&&!a.falls;i++)tick(-1)
  release()
  for(let i=0;i<hz&&a.mode==='tug';i++)tick()
  assert.equal(a.falls,1)
  assert.equal(a.on?.name,'anchor')
  assert.equal(a.x,W.camps[5].x)
  assert.equal(s.discover.weepingstair.home,5)
  assert.equal(a.line,null)
 }
})
test('a well-timed gorge release skips the lower landing and lets the player climb across the flake',()=>{
 const g=visit({home:5}),{a,move,jump}=g
 move(961);pendulum(g,-1,571,185,'spur')
 jump(335,'overhang')
 assert.equal(a.mode,'hang')
 move(368);jump(575,'approach')
})
test('the high rope can swing out of reach and return for the next attempt',()=>{
 const g=visit({home:8},true),{W,tick,wait,a,press,release,move,jump}=g
 const rope=W.ropes[2]
 move(1220);jump(1194,'traverse');move(1047);jump(974,'lookout')
 move(924);jump(710,'hollow');move(556);jump(495,'cairn');jump(618,'arches');move(651)
 for(let i=0;i<170&&!(rope.angle>0&&rope.speed>0);i++)tick()
 assert.ok(rope.angle>0)
 assert.ok(rope.speed>0)
 press()
 for(let i=0;i<60&&a.x<743;i++)tick(1)
 assert.equal(a.mode,'air')
 assert.ok(rope.x+Math.sin(rope.angle)*rope.len>a.x+60)
 for(let i=0;i<60&&a.mode==='air';i++)tick(-1)
 release();wait(20)
 assert.equal(a.on?.name,'arches')
 move(651)
 for(let i=0;i<180&&!(rope.angle<-.25&&rope.speed<0);i++)tick()
 pendulum(g,1,977,1170,'slant')
 assert.equal(a.falls,0)
})
test('a short jump at the headwaters lands below the rim with a way back up',()=>{
 const {a,move,jump,tick,saves}=visit({home:8},true)
 move(1314);jump(1422,'dry');move(1413);jump(1220,'dry2');jump(1235,'flowers')
 jump(1173,'shale');jump(1042,'spruce');move(1048);jump(1140,'slant')
 move(1260);jump(1372,'corner2');jump(1343,'lip');jump(1160,'falls')
 jump(1358,'lip')
 assert.equal(a.arrived,0)
 assert.deepEqual(saves,[])
 jump(1160,'falls')
 for(let i=0;i<50&&a.x<1225;i++)tick(1)
 jump(1440,'rim')
 assert.deepEqual(saves,[9])
})
