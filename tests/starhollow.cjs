const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')
const start=(home=0,touch=false,hz=60)=>visit('starhollow',{home},touch,hz)

// Wait for a foot to brace before pushing off. Let the player take a
// breath between kicks, then commit to the open side at the top.
function chimney(g,dir,name,pause=5){
 const {a,tick,press,release,wait}=g
 let kicks=0
 press()
 for(let i=0;i<660;i++){
  tick(dir)
  if(a.mode==='wall'){
   dir=-a.wall;release();wait(pause);press();kicks++
  }else if(a.mode==='ground')break
 }
 release()
 assert.equal(a.on?.name,name,[name,a.mode,a.x,a.y].join(' '))
 assert.ok(kicks>=2)
}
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
 m(442);chimney(g,1,'recess')
 m(706);j(905,'catwalk');j(1097,'hat');j(1253,'slot')
 m(1389);chimney(g,-1,'nub');j(1181,'notch')
}
function climb(g){
 const {move:m,jump:j}=g
 m(265);j(466,'heel');j(621,'flake');j(790,'boots')
 m(807);chimney(g,1,'lip')
 m(1108);j(1297,'step');j(1422,'corner')
 m(1388);j(1281,'thread');m(1210);j(1059,'col')
 m(942);j(812,'across');m(688);j(553,'ledge')
 m(486);j(377,'wedged');j(229,'rest')
 upper(g)
 m(1091);j(996,'split');m(756);j(560,'wing')
 m(509);j(351,'beak');j(440,'release')
 reachRope(g)
 for(let i=0;i<120&&g.a.x<983;i++)g.tick(1)
 j(1191,'pocket');m(1248);j(1425,'rim')
 assert.ok(g.a.arrived)
}
for(const hz of [30,60,120])test('three chimneys to High Saddle, '+hz+' Hz',()=>{
 const g=start(0,hz!==60,hz)
 climb(g)
 assert.deepEqual(g.saves,[7,11,12])
 for(let i=0;i<80&&!g.exits.length;i++)g.tick(1)
 assert.deepEqual(g.exits,['saddle'])
})
test('leaving a foot too long slides back to safety, kicking in time reaches the recess',()=>{
 const g=start(7,true),{a,tick,move,press,release,wait}=g
 move(443);press()
 for(let i=0;i<50&&a.mode!=='wall';i++)tick(1)
 assert.equal(a.mode,'wall');release();wait(120)
 assert.equal(a.on?.name,'rest')
 assert.equal(a.falls,0)
 move(443);chimney(g,1,'recess',20)
 assert.equal(a.falls,0)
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
 jump(799,'split');move(756);jump(560,'wing')
})
test('the wind gap allows a short release to a finger crack or a big swing straight to the rim',()=>{
 for(const high of [false,true]){
  const g=start(11,high),{a,tick,jump:j,move:m}=g
  reachRope(g)
  for(let i=0;i<100&&a.x<(high?1053:888);i++)tick(1)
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
