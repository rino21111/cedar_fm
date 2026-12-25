const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')
const start=(home=0,touch=false,hz=60)=>visit('lanternwood',{home},touch,hz)

function approach(g,low){
 const {jump,move,spring,until,W}=g
 if(low){
  const [raft,float]=['raft','float'].map(n=>W.paths.find(p=>p.name===n))
  move(440);until(()=>raft.l<520);jump(raft.l+50,'raft')
  until(()=>float.l-raft.r<150);jump(float.l+40,'float')
  until(()=>float.r>940);move(float.r-14);jump(1160,'shore');move(1122);jump(1102,'stone')
 }else{
  move(290);jump(264,'sapling');spring(590,'log')
  move(850);jump(1098,'stone')
 }
 move(1150);jump(1342,'fork');move(1317);jump(1124,'bluff')
 move(1152);jump(1400,'limb')
 if(low){spring(1510,'fir');move(1476);jump(1440,'limb')}
 spring(1190,'bench')
 move(1144);jump(960,'belay')
}
function swing(g,index,releaseX){
 const {a,W,tick,press,release,move}=g,rope=W.ropes[index],d=rope.dir
 move(index?610:872)
 if(index)for(let i=0;i<175&&!(rope.angle>.22&&rope.speed<0);i++)tick()
 press()
 for(let i=0;i<95&&a.mode!=='swing';i++)tick(d)
 assert.equal(a.line?.a,rope);release()
 for(let i=0;i<85&&(a.x-releaseX)*d<0;i++)tick(d)
 assert.ok(a.vx*d>0)
}
function cross(g,low){
 if(low){
  swing(g,0,597);g.jump(423,'catch');g.move(391)
 }else swing(g,0,468)
 g.jump(186,'buttress')
}
function cascade(g,dry){
 const {a,tick,press,release,move,jump,spring}=g
 move(248);jump(462,'fern');move(433);jump(190,'low')
 spring(dry?70:450,dry?'flint':'mid')
 if(dry){move(100);jump(165,'low');spring(450,'mid')}
 spring(790,'brink')
 if(dry){
  move(831);jump(1071,'lower');move(1110);jump(1256,'rib')
  move(1307);jump(1495,'alder');move(1446);jump(1206,'spur')
  move(1170);jump(997,'head')
 }else{
  move(832);press()
  for(let i=0;i<130&&a.y>1020;i++)tick(a.x<(a.y>1330?855:923)?1:0)
  for(let i=0;i<65&&a.mode!=='ground';i++)tick()
  assert.equal(a.on?.name,'head');release()
 }
}
function crest(g,low){
 const {move,jump,spring}=g
 move(834);jump(595,'spruce');move(548);jump(315,'crow')
 if(low){move(347);jump(367,'break');move(445);jump(500,'ledge')}
 else{move(280);jump(200,'high');spring(520,'ledge')}
 swing(g,1,1015);jump(1160,'last');spring(1400,'rim')
}
function climb(g,low=false){
 approach(g,low);cross(g,low);cascade(g,low);crest(g,low)
 assert.equal(g.a.falls,0);assert.ok(g.s.discover.lanternwood.topped)
 assert.deepEqual(g.saves,[5,9,11])
}
for(const low of [true,false])test(low?'stepping stones, short catches and the dry bluff on touch':'cross the deadfall and ride the spray to Cedar Falls',()=>{
 const g=start(0,low)
 climb(g,low)
 for(let i=0;i<80&&!g.exits.length;i++)g.tick(1)
 assert.deepEqual(g.exits,['ravine'])
})
module.exports={climb}

test('an early leap from the log drops short of the next ledge',()=>{
 const g=start()
 g.move(290);g.jump(264,'sapling');g.spring(590,'log')
 g.move(745);g.press()
 for(let i=0;i<90&&!g.a.falls;i++)g.tick(1)
 g.release();g.wait(60)
 assert.equal(g.a.falls,1);assert.equal(g.a.on?.name,'bank')
})
test('leaping under the first pin loses height and returns to the belay',()=>{
 const g=start(5,true)
 swing(g,0,645);g.press()
 for(let i=0;i<120&&!g.a.falls;i++)g.tick(-1)
 g.release();g.wait(60)
 assert.equal(g.a.falls,1);assert.equal(g.a.on?.name,'belay')
})
test('the moving rope needs an upswing even after a clean catch',()=>{
 const g=start(9)
 g.move(834);g.jump(595,'spruce');g.move(548);g.jump(315,'crow')
 g.move(347);g.jump(367,'break');g.move(445);g.jump(500,'ledge')
 swing(g,1,860);g.press()
 for(let i=0;i<120&&!g.a.falls;i++)g.tick(1)
 g.release();g.wait(60)
 assert.equal(g.a.falls,1);assert.equal(g.a.on?.name,'head')
})
