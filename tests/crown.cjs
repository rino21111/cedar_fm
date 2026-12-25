// node --test tests/crown.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')

function run(g,d,x){
 for(let i=0;i<75&&(g.a.x-x)*d<0;i++)g.tick(d)
 assert.ok((g.a.x-x)*d>=0,'did not reach '+x)
}
// When making the transfer, the same press leaves the first swing and
// reaches for the moving end of the next one. No time or position skips.
function swing(g,index,x,airborne=false){
 const {W,a,tick,press,release}=g,r=W.ropes[index],d=r.dir
 if(r.style==='wind'){
  for(let i=0;i<170&&!(r.angle>.23&&r.speed>0);i++)tick()
 }
 if(!airborne)press()
 for(let n=0;n<60&&a.line?.a!==r;n++)tick(d)
 assert.equal(a.line?.a,r)
 release();run(g,d,x)
 assert.ok(a.vx*d>0)
}
function pass(g){
 // Only a gust at his back carries him over the first gap.
 g.move(1420);g.gust(0,true,1.2)
 g.move(1380);g.jump(1096,'block');g.move(1064);g.jump(960,'prow')
 run(g,-1,884);g.press()
 swing(g,0,549,true)
 g.jump(298,'step')
}
function crest(g){
 const {move:m,jump:j}=g
 m(1148);j(1038,'highTraverse');m(880);j(770,'toe')
 m(720);g.gust(2,false,1.3);m(690);j(456,'cap')
 m(430);g.gust(2,true,1.4);m(505);j(838,'ridge')
 m(886);j(1060,'balance');m(1168);j(1340,'summitBlock')
 m(1300);g.gust(3,true,1.05);j(1060,'launch');m(963)
}
function climb(g){
 const {move:m,jump:j}=g
 pass(g)
 m(385);j(512,'traverse');m(615);j(748,'saddle');m(820);g.gust(1,false,1.55);m(856);j(1036,'gendarme');m(1072);j(1200,'nose')
 m(1290);j(1310,'spur');j(1265,'tower');m(1189)
 swing(g,1,814);j(582,'loft');m(447);j(294,'stair');m(184);j(137,'slot');j(256,'belay')
 m(407);swing(g,2,754);swing(g,3,1225)
 j(1420,'shelf');m(1302);j(1268,'beak');g.gap(0,1700,0,1.3);m(1424);j(1450,'box');m(1390);j(1260,'shoulder')
 crest(g)
 swing(g,4,578);j(406,'point');run(g,-1,350);j(121,'rim')
 assert.ok(g.a.arrived)
}
for(const touch of [false,true])test('from the pass to the peak on '+(touch?'touch':'keys')+' without touching down at the notch',()=>{
 const g=visit('crown',null,touch)
 climb(g)
 assert.equal(g.a.falls,0)
 assert.deepEqual(g.saves,[5,7,9])
 assert.ok(g.s.discover.crown.topped)
 const summit=visit('crown',g.s.discover.crown)
 assert.equal(summit.a.on.name,'rim')
 for(let i=0;i<90&&!summit.exits.length;i++)summit.tick(-1)
 assert.deepEqual(summit.exits,['crest'])
})
test('the inside route climbs the broken flake instead of crossing to the tower',()=>{
 const g=visit('crown'),{jump:j,move:m}=g
 pass(g)
 j(284,'flake');m(318);j(451,'knuckle');j(589,'quartz');m(623);j(719,'split')
 j(815,'undercling');j(781,'bridge');m(743);j(586,'loft')
 assert.equal(g.a.home,4)
 assert.deepEqual(g.saves,[])
})
test('an early launch lands on the needle and the second rope is still reachable',()=>{
 const g=visit('crown',{home:5}),{jump:j,move:m}=g
 m(407);swing(g,2,674);j(857,'needle');m(912)
 swing(g,3,1225);j(1420,'shelf');m(1302);j(1268,'beak')
 assert.equal(g.a.falls,0)
})
test('a short final swing can be saved on the crack under the point',()=>{
 const g=visit('crown',{home:7})
 crest(g)
 swing(g,4,664);g.jump(403,'last');g.move(414);g.jump(392,'point')
 run(g,-1,350);g.jump(121,'rim')
 assert.deepEqual(g.saves,[9])
})
test('jumping straight off the first rope drops below the needle and resets both lines',()=>{
 const {a,tick,W,press,release,wait}=visit('crown',{home:5})
 press()
 for(let n=0;n<60&&a.mode!=='swing';n++)tick(1)
 assert.equal(a.line?.a,W.ropes[2])
 release();press()
 for(let n=0;n<130&&!a.falls;n++)tick(1)
 release();wait(60)
 assert.equal(a.falls,1)
 assert.equal(a.on?.name,'belay')
 assert.equal(a.line,null)
 assert.equal(W.ropes[2].angle,0)
 assert.equal(W.ropes[3].angle,0)
})
module.exports={climb}
