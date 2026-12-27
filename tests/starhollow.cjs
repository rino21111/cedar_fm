const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')
const start=(home=0,touch=false,hz=60)=>visit('starhollow',{home},touch,hz)

// Wait for a foot to brace before pushing off, and for a gap in the
// stones. Then commit to the open side at the top.
function chimney(g,dir,name,pause=.09){
 const {a,tick,press,release,rhythm}=g,[l,r,top]=clefts[[].concat(name)[0]]
 let kicks=0,tries=0
 press()
 for(let i=0;i<3000;i++){
  tick(dir)
  if(a.mode==='wall'){
   release()
   const side=a.wall,w=rhythm(top)
   for(const t=a.clock;a.clock<t+Math.max(pause,w??0)&&a.mode==='wall';)tick()
   if(a.mode!=='wall')continue
   dir=-side;press();kicks++
  }else if(a.mode==='ground'){
   if([].concat(name).includes(a.on.name)||a.falls||++tries>9)break
   // Knocked back to the foot of it. Watch another round.
   release();g.move((l+r)/2);g.wait(40);press();dir=1
  }
 }
 release()
 assert.ok([].concat(name).includes(a.on?.name),[name,a.mode,a.x,a.y,kicks].join(' '))
 assert.ok(kicks>=1)
 return tries
}
const clefts={lip:[720,897,3330],recess:[350,509,1930],nub:[1300,1489,1270]}
function reachRope(g){
 const {a,tick,press,release,W,move:m}=g
 m(590)
 const rope=W.ropes[0]
 for(let i=0;i<320&&!(rope.angle<-.28&&rope.speed<0);i++)tick()
 press()
 for(let i=0;i<90&&a.mode!=='swing';i++)tick(1)
 release()
 assert.equal(a.mode,'swing')
}
function upper(g){
 const {move:m,jump:j}=g
 m(432);chimney(g,1,'recess')
 m(716);j(917,'catwalk');m(938);j(1127,'hat');j(1334,'slot')
 m(1389);chimney(g,-1,['nub','notch'])
 if(g.a.on.name==='nub')j(1181,'notch')
}
function cross(g,at=605){
 const {move:m,jump:j,press,tick,release,a}=g
 m(289);j(476,'heel');j(639,'flake');j(790,'boots')
 m(882);chimney(g,1,'lip')
 m(1112);j(1301,'step');j(1471,'corner')
 m(1453);j(1302,'thread');m(1210);j(1059,'col')
 m(977);press()
 for(let i=0;i<100&&a.mode!=='swing';i++)tick(-1)
 release()
 assert.equal(a.mode,'swing')
 for(let i=0;i<105&&a.x>at;i++)tick(-1)
}
function climb(g){
 const {move:m,jump:j}=g
 cross(g);j(512,'ledge')
 m(486);j(377,'wedged');j(229,'rest')
 upper(g)
 m(1091);j(996,'split');m(944);j(768,'rail');m(716);j(560,'wing')
 m(472);j(303,'beak');j(485,'release')
 reachRope(g)
 for(let i=0;i<120&&g.a.x<1014;i++)g.tick(1)
 j(1191,'pocket');m(1248);j(1425,'rim')
 assert.ok(g.a.arrived)
}
for(const hz of [30,60,120])test('three chimneys to High Saddle, '+hz+' Hz',()=>{
 const g=start(0,hz!==60,hz)
 climb(g)
 assert.deepEqual(g.saves,[7,9,11,12])
 for(let i=0;i<80&&!g.exits.length;i++)g.tick(1)
 assert.deepEqual(g.exits,['saddle'])
})
test('a low release across the col lands in the cradle and can rejoin the route',()=>{
 const g=start()
 cross(g,642)
 g.jump(426,'cradle');g.jump(482,'ledge')
 assert.equal(g.a.falls,0)
})
test('leaving a foot too long slides back to safety, kicking in time reaches the recess',()=>{
 const g=start(7,true),{a,tick,move,press,release,wait}=g
 move(432);press()
 for(let i=0;i<50&&a.mode!=='wall';i++)tick(1)
 assert.equal(a.mode,'wall');release();wait(120)
 assert.equal(a.on?.name,'rest')
 assert.equal(a.falls,0)
 move(432);chimney(g,1,'recess',.3)
 assert.equal(a.falls,0)
})
test('coming down on the last pillar slides him off the near side, never out of the picture',()=>{
 for(const x of [1530,1548,1566]){
  const g=start(11),{a,s,tick}=g
  Object.assign(a,{mode:'air',on:null,vx:0,vy:100,air:.5});s.p.x=x;s.p.y=895
  for(let i=0;i<60&&a.mode==='air';i++){tick();assert.ok(a.x<=1571,'out at '+a.x)}
  assert.ok(a.x<1500,x+' ended at '+a.x)
 }
})
test('a short hop off the notch can recover on the lower crack and join the traverse above',()=>{
 const g=start(7,true),{a,move,tick,press,release,wait,jump}=g
 upper(g)
 move(1091)
 for(let i=0;i<25&&a.x>1063;i++)tick(-1)
 press();for(let i=0;i<6;i++)tick(-1)
 release();wait(2);press()
 for(let i=0;i<80&&a.mode==='air';i++)tick(-1)
 release();wait(16)
 assert.equal(a.mode,'hang')
 assert.equal(a.pose.l,g.W.seams.find(c=>c.name==='sill').l)
 jump(983,'split');move(944);jump(768,'rail');move(716);jump(560,'wing')
})
test('the wind gap allows a short release to a finger crack or a big swing straight to the rim',()=>{
 for(const high of [false,true]){
  const g=start(11,high),{a,tick,jump:j,move:m}=g
  reachRope(g)
  for(let i=0;i<100&&a.x<(high?1110:939);i++)tick(1)
  if(!high){
   j(1067,'last');m(1133);j(1193,'pocket');m(1250)
  }
  j(1430,'rim')
  assert.ok(a.arrived);assert.equal(a.falls,0)
 }
})
test('an early kick off the rope falls back to the last launch and the moving rope is reachable again',()=>{
 const g=start(11,true),{a,tick,press,release,wait}=g
 reachRope(g)
 press();tick(1);release()
 for(let i=0;i<80&&!a.falls;i++)tick(1)
 wait(60)
 assert.equal(a.falls,1);assert.equal(a.on?.name,'release')
 assert.equal(a.line,null)
 reachRope(g)
})
module.exports={climb}
