const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')
const start=(home=0,touch=false,hz=60)=>visit('sleepingstones',{home},touch,hz)

function run(g,dir,steps){
 const {a,tick,press,release}=g
 for(const [x,name] of steps){
  for(let i=0;i<160&&(a.x-x)*dir<0;i++)tick(dir)
  assert.equal(a.on?.name,name,[name,Math.round(a.x),a.mode].join(' '))
  release();press()
 }
}
function onto(g,dir,name){
 const {a,tick,release}=g
 for(let i=0;i<150&&a.on?.name!==name;i++)tick(dir)
 release()
 assert.equal(a.on?.name,name,[name,Math.round(a.x),a.mode].join(' '))
}
function upper(g){
 run(g,1,[[130,'shore'],[310,'erratic'],[540,'brow'],[778,'spur'],[1016,'anvil']])
 onto(g,1,'poolview')
}
function lower(g){
 run(g,1,[[265,'shore'],[511,'wade'],[761,'raft'],[1003,'turtle'],[1240,'skiff']])
 onto(g,1,'buttress')
 const {move,jump}=g
 move(1370);jump(1374,'stripe');jump(1258,'scoop');jump(1221,'poolview')
}
function swing(g,dir,at,x,name){
 const {a,tick,press,release,jump}=g
 press()
 for(let i=0;i<90&&a.mode!=='swing';i++)tick(dir)
 release()
 assert.equal(a.mode,'swing')
 for(let i=0;i<120&&(a.x-at)*dir<0;i++)tick(dir)
 assert.ok(a.vx*dir>0)
 jump(x,name)
}
function skyline(g){
 const {move:m,jump:j}=g
 run(g,1,[[418,'rest'],[607,'paper'],[859,'block']]);onto(g,1,'knife')
 m(1101);j(1215,'shelf');m(1334);j(1415,'fir');j(1297,'shoulder')
 m(1168)
}
function climb(g){
 const {move:m,jump:j,a}=g
 upper(g)
 run(g,-1,[[1155,'poolview'],[931,'blade'],[704,'cat'],[457,'wedge']])
 onto(g,-1,'shield')
 m(306);j(219,'jamb');j(150,'spruce')
 run(g,1,[[282,'spruce'],[443,'coin']])
 onto(g,1,'belay')
 m(692);swing(g,1,1060,1280,'apron')
 j(1444,'pine');m(1393);j(1205,'perch');j(1088,'bridge');m(1034);j(854,'rail');m(818);j(608,'incline')
 m(621);j(491,'heel');j(415,'cap');m(366);j(192,'toe');j(327,'rest')
 skyline(g)
 const rope=g.W.ropes[1]
 for(let i=0;i<480&&!(rope.angle>.28&&rope.speed>0);i++)g.tick()
 swing(g,-1,800,579,'cairn')
 m(651);j(736,'rib');m(872);j(1040,'snag')
 run(g,1,[[1109,'snag'],[1292,'fang']]);onto(g,1,'rim')
 assert.ok(a.arrived)
}
for(const hz of [30,60,120])test('Tarn Boulders to the next trail, '+hz+' Hz',()=>{
 const g=start(0,hz!==60,hz)
 climb(g)
 assert.deepEqual(g.saves,[6,8,9])
 for(let i=0;i<80&&!g.exits.length;i++)g.tick(1)
 assert.deepEqual(g.exits,['starhollow'])
})
test('The shore goes around the erratics',()=>{
 const g=start(0,true,30)
 lower(g)
 assert.equal(g.a.home,3)
 assert.equal(g.a.falls,0)
})
test('a slip off the first block drops to the waterline, where the shorter blocks are still reachable',()=>{
 const g=start(),{tick,a}=g
 run(g,1,[[130,'shore']]);onto(g,1,'erratic')
 for(let i=0;i<80&&a.on?.name!=='wade';i++)tick(1)
 assert.equal(a.on?.name,'wade')
 assert.equal(a.falls,0)
})
test('a short swing finds a seam, a longer one clears the lower ledge, a running launch skips the heel',()=>{
 for(const high of [false,true]){
  const g=start(6,high),{move:m,jump:j,a,tick}=g
  m(692)
  if(high)swing(g,1,1130,1430,'pine')
  else{
   swing(g,1,1000,1199,'rescue')
   j(1262,'apron');j(1430,'pine')
  }
  m(1393);j(1205,'perch');j(1088,'bridge')
  m(1034);j(854,'rail');m(818);j(608,'incline')
  for(let i=0;i<60&&a.x>614;i++)tick(-1)
  j(412,'cap')
  assert.equal(a.falls,0)
 }
})
test('running straight at the wind rope as it blows away misses the knot',()=>{
 const g=start(8,true),{W,tick,press,release,a,wait}=g
 skyline(g)
 const rope=W.ropes[1]
 for(let i=0;i<480&&!(rope.angle<-.3&&rope.speed<0);i++)tick()
 press()
 for(let i=0;i<150&&a.mode!=='swing'&&!a.falls;i++)tick(-1)
 release();wait(65)
 assert.equal(a.falls,1);assert.equal(a.on?.name,'rest')
})
test('letting go under the anchor falls short and resets the rope at the same lantern',()=>{
 const {a,move,tick,press,release,W,wait}=start(6,true)
 move(692);press()
 for(let i=0;i<60&&a.mode!=='swing';i++)tick(1)
 assert.equal(a.mode,'swing')
 release();press();tick(1);release()
 for(let i=0;i<120&&!a.falls;i++)tick(1)
 wait(65)
 assert.equal(a.falls,1);assert.equal(a.on?.name,'belay')
 assert.equal(a.line,null);assert.equal(W.ropes[0].angle,0)
})
module.exports={climb}
