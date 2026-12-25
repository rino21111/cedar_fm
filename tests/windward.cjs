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
 steps(g,1,[[219,'moraine'],[380,'tooth'],[571,'hollow'],[795,'bridge']])
 arc(g,0,1,1166,true)
 g.jump(1320,'blueVein');g.move(1175);g.jump(1022,'tongue');g.jump(995,'serac')
}
function saddle(g){
 steps(g,-1,[[973,'serac'],[742,'cornice'],[508,'knife']])
 run(g,-1,264);g.release();g.wait(11)
 g.jump(104,'lip');g.move(126);g.jump(337,'saddle');g.move(392)
}
function horn(g){
 arc(g,1,1,815);g.jump(987,'blade');g.gap(0,2430,.1,.95);g.move(1008);g.jump(1218,'upperHorn')
 g.move(1348);g.jump(1401,'axe');g.jump(1320,'spur');g.move(1211)
 g.gap(0,2090,.1,1.05)
}
function fold(g){
 steps(g,-1,[[1195,'spur'],[963,'crest'],[722,'shard']])
 run(g,-1,506);g.release();g.wait(11)
 g.jump(603,'fold');g.move(517);g.jump(322,'buttress')
 g.move(276);g.jump(110,'shelf');g.jump(117,'col')
}
// Everything behind him is falling. Only a run without a pause gets across.
function bound(g,marks){
 const {a}=g
 for(const [x,name] of marks){
  for(let i=0;i<110&&!(a.on?.name===name&&a.x>=x);i++)g.tick(a.on?.name===name||a.x<x+20?1:0)
  assert.equal(a.on?.name,name)
  g.release();g.press()
 }
}
function cornice(g){
 bound(g,[[200,'col'],[374,'strata'],[566,'drift'],[766,'wave'],[976,'curl'],[1190,'brow'],[1390,'icefall']])
 for(let i=0;i<90&&g.a.on?.name!=='fin';i++)g.tick(g.a.x<1470?1:0)
 g.release();assert.equal(g.a.on?.name,'fin')
}
function headwall(g){
 cornice(g)
 g.move(1447);g.jump(1250,'flake');g.move(1100);g.jump(974,'headwall');g.move(943)
}
function climb(g){
 moraine(g);saddle(g);horn(g);fold(g);headwall(g)
 arc(g,2,-1,488);g.jump(148,'rim')
 assert.ok(g.a.arrived)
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
 m(219);j(330,'tooth');m(383);j(545,'hollow')
 const bridge=a.on
 assert.ok(bridge.age>0)
 wait(78)
 assert.ok(bridge.age<0)
 assert.equal(a.on.name,'runout')
 m(741);j(758,'floe');m(777);j(940,'heel');m(978);j(1161,'catch');m(1238);j(1388,'lowerHorn')
 j(1255,'blueVein');m(1175);j(1022,'tongue');j(995,'serac')
 assert.equal(bridge.age,0)
})
test('a lost cornice can be recovered via the crack above the cleft',()=>{
 const g=visit('windward'),{move:m,jump:j,wait,a}=g
 moraine(g)
 m(980);j(793,'cornice');wait(77);assert.equal(a.on.name,'blue')
 m(710);j(538,'cleft');m(492);j(359,'cold');j(305,'elbow')
 assert.equal(a.falls,0)
})
test('the top of the rising arc bypasses the lower landing',()=>{
 const g=visit('windward',{home:5})
 g.move(392);g.gap(0,2380,1.7,3);arc(g,1,1,851);g.jump(1218,'upperHorn')
 assert.equal(g.a.home,6)
})
test('jumping early on the snow bridge misses the rope',()=>{
 const g=visit('windward')
 steps(g,1,[[219,'moraine'],[380,'tooth'],[571,'hollow'],[755,'bridge']])
 for(let i=0;i<54;i++)g.tick(1)
 g.release();g.wait(72)
 assert.equal(g.a.falls,1)
 assert.equal(g.a.on.name,'moraine')
})
test('releasing just past the bottom of the saddle swing loses the crossing',()=>{
 const g=visit('windward',{home:5})
 g.move(392);arc(g,1,1,650);g.press()
 for(let i=0;i<150&&!g.a.falls;i++)g.tick(1)
 g.release();g.wait(60)
 assert.equal(g.a.falls,1)
 assert.equal(g.a.on.name,'saddle')
})
test('a shallow swing can still be saved by climbing the seam',()=>{
 const g=visit('windward',{home:5})
 g.move(392);arc(g,1,1,691);g.jump(890,'seam')
 g.jump(993,'blade');g.gap(0,2430,.1,.95);g.move(1008);g.jump(1218,'upperHorn')
 assert.equal(g.a.home,6)
})
test('a pause on the cornice is one too many, and the run starts over whole',()=>{
 const g=visit('windward',{home:9}),{a,W}=g
 bound(g,[[200,'col'],[374,'strata'],[566,'drift']])
 for(let i=0;i<60&&a.on?.name!=='wave';i++)g.tick(1)
 g.release();assert.equal(a.on?.name,'wave')
 for(let i=0;i<200&&!a.falls;i++)g.tick()
 g.wait(60)
 assert.equal(a.falls,1);assert.equal(a.on?.name,'col')
 assert.ok(W.paths.filter(p=>p.kind==='snow').every(p=>p.age===0))
 cornice(g)
})
test('the bridges go in turn even if he never touches them',()=>{
 const g=visit('windward',{home:9}),{a,W}=g
 steps(g,1,[[197,'col']])
 const brow=W.paths.find(p=>p.name==='brow')
 for(let i=0;i<60&&a.on?.name!=='strata';i++)g.tick(1)
 g.release();const start=a.clock
 while(!(brow.age<0)&&a.clock<start+9)g.tick(a.on?.name==='strata'&&a.x>330?-1:0)
 assert.ok(brow.age<0||a.falls)
})
test('a shorter final swing needs the last hand traverse',()=>{
 const g=visit('windward',{home:9})
 headwall(g);arc(g,2,-1,560);g.jump(148,'last')
 g.move(236);g.jump(146,'rim')
 assert.ok(g.a.arrived)
})
test('a slip from the ridge returns to the last saved lantern',()=>{
 const g=visit('windward',{home:10})
 assert.equal(g.a.home,9)
 for(let i=0;i<240&&!g.a.falls;i++)g.tick(1)
 g.wait(55)
 assert.equal(g.a.falls,1)
 assert.equal(g.a.on.name,'col')
 assert.equal(g.a.line,null)
 assert.equal(g.a.x,g.W.camps[9].x)
})
module.exports={climb}
