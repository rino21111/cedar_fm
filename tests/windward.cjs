// node --test tests/windward.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')

// Keep the same thumb down over a series of shelves, with one fresh
// jump per step. Never set positions, velocities or the phase of the wind.
function run(g,d,x){
 for(let i=0;i<90&&(g.a.x-x)*d<0;i++)g.tick(d)
 assert.ok((g.a.x-x)*d>=0,'missed takeoff at '+x)
}
function steps(g,d,marks){
 for(const [x,name] of marks){
  run(g,d,x)
  assert.equal(g.a.on?.name,name)
  g.release();g.press()
 }
}
function arc(g,i,d,x,flying=false){
 const {a,W,press,release,tick}=g,r=W.ropes[i]
 if(!flying){
  if(r.style==='wind')for(let n=0;n<170&&!(r.angle<-.14&&r.speed<.5);n++)tick()
  press()
 }
 for(let n=0;n<60&&a.mode!=='swing';n++)tick(d)
 assert.equal(a.line?.a,r)
 release();run(g,d,x)
 assert.ok(a.vx*d>0)
}
function moraine(g){
 steps(g,1,[[219,'moraine'],[380,'tooth'],[578,'hollow'],[780,'bridge']])
 arc(g,0,1,1112,true)
 g.jump(1320,'blueVein');g.jump(1226,'tongue');g.jump(1084,'serac')
}
function climb(g){
 const {move:m,jump:j,wait,release,a}=g
 moraine(g)
 steps(g,-1,[[1016,'serac'],[796,'cornice'],[557,'knife']])
 for(let i=0;i<40&&a.x>257;i++)g.tick(-1)
 release();wait(10)
 j(144,'lip');m(181);j(352,'saddle');m(411)
 arc(g,1,1,770);j(1007,'blade');j(1150,'upperHorn')
 m(1288);j(1351,'axe');j(1280,'spur')
 steps(g,-1,[[1200,'spur'],[998,'crest'],[789,'shard']])
 run(g,-1,580);release();wait(11)
 j(426,'fold');j(285,'buttress');m(197);j(148,'shelf');j(118,'col')
 steps(g,1,[[196,'col'],[387,'strata'],[565,'drift']])
 run(g,1,757);release();wait(15)
 arc(g,2,1,1125);j(1246,'icefall');j(1385,'fin');m(1350);j(1245,'flake')
 j(1094,'headwall');m(946);arc(g,3,-1,562);j(259,'rim')
 assert.ok(a.arrived)
}
for(const touch of [false,true])test('over the glacier on '+(touch?'touch':'keys')+' and on to the summit ridge',()=>{
 const g=visit('windward',null,touch)
 climb(g)
 assert.deepEqual(g.saves,[5,9,11])
 assert.ok(g.s.discover.windward.topped)
 assert.equal(g.a.falls,0)
 for(let i=0;i<100&&!g.exits.length;i++)g.tick(-1)
 assert.deepEqual(g.exits,['crown'])
})
test('the first snow bridge breaks, leaving the solid lower route to the horn',()=>{
 const g=visit('windward'),{move:m,jump:j,wait,a}=g
 m(219);j(330,'tooth');m(397);j(543,'hollow')
 const bridge=a.on
 assert.ok(bridge.age>0)
 wait(78)
 assert.ok(bridge.age<0)
 assert.equal(a.on.name,'runout')
 m(743);j(809,'floe');j(929,'heel');m(979);j(1114,'catch');m(1152);j(1231,'lowerHorn')
 assert.equal(bridge.age,0)
})
test('a lost cornice can be recovered via the crack above the cleft',()=>{
 const g=visit('windward'),{move:m,jump:j,wait,a}=g
 moraine(g)
 m(985);j(818,'cornice');wait(68);assert.equal(a.on.name,'blue')
 m(709);j(523,'cleft');m(466);j(398,'cold');j(318,'elbow')
 assert.equal(a.falls,0)
})
test('the top of the rising arc bypasses the lower landing',()=>{
 const g=visit('windward',{home:5})
 g.move(412);arc(g,1,1,830);g.jump(1075,'upperHorn')
 assert.equal(g.a.home,6)
})
test('a slip from the ridge returns to the last saved lantern',()=>{
 const g=visit('windward',{home:10})
 assert.equal(g.a.home,9)
 for(let i=0;i<100&&!g.a.falls;i++)g.tick(1)
 g.wait(55)
 assert.equal(g.a.falls,1)
 assert.equal(g.a.on.name,'col')
 assert.equal(g.a.line,null)
 assert.equal(g.a.x,g.W.camps[9].x)
})
module.exports={climb}
