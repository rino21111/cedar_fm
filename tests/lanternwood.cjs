const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')
const start=(home=0,touch=false,hz=60)=>visit('lanternwood',{home},touch,hz)

function approach(g,low){
 const {jump,move}=g
 if(low){
  move(435);jump(640,'toe');move(698);jump(898,'flat')
  move(980);jump(1140,'shore');move(1106);jump(1098,'stone')
 }else{
  move(220);jump(343,'stump');move(414);jump(605,'log')
  move(849);jump(1054,'stone')
 }
 move(1174);jump(1320,'fork');move(1281);jump(1127,'bluff')
 move(1186);jump(1220,'first');move(1284);jump(1385,'fir')
 move(1278);jump(1157,'bench');move(1120);jump(943,'belay')
}
function cross(g){
 const {a,tick,press,release,move,jump}=g
 move(842);press()
 for(let i=0;i<75&&a.mode!=='swing';i++)tick(-1)
 assert.equal(a.mode,'swing');release()
 for(let i=0;i<80&&a.x>536;i++)tick(-1)
 jump(172,'buttress')
}
function cascade(g,dry){
 const {a,tick,press,release,move,jump}=g
 move(298);jump(445,'fern');move(428);jump(409,'shelter')
 move(374);jump(282,'flint');move(353);jump(494,'path')
 move(624);jump(786,'brink')
 if(dry){
  move(859);jump(1053,'lower');move(1143);jump(1249,'rib')
  move(1349);jump(1430,'alder');move(1394);jump(1253,'spur')
  move(1156);jump(1014,'head')
 }else{
  move(866);press()
  for(let i=0;i<130&&a.y>1020;i++)tick(a.x<916?1:0)
  for(let i=0;i<65&&a.mode!=='ground';i++)tick()
  assert.equal(a.on?.name,'head');release()
 }
}
function crest({move,jump}){
 move(841);jump(678,'spruce');move(579);jump(423,'crow')
 move(401);jump(445,'break');move(526);jump(571,'ledge')
 move(687);jump(850,'ridge');move(936);jump(1128,'turn')
 move(1235);jump(1443,'rim')
}
function climb(g,low=false){
 approach(g,low);cross(g);cascade(g,low);crest(g)
 assert.equal(g.a.falls,0);assert.ok(g.s.discover.lanternwood.topped)
}
for(const low of [true,false])test(low?'stepping stones and the dry bluff on touch':'cross the deadfall and ride the spray to Cedar Falls',()=>{
 const g=start(0,low)
 climb(g,low)
 for(let i=0;i<80&&!g.exits.length;i++)g.tick(1)
 assert.deepEqual(g.exits,['ravine'])
})
module.exports={climb}
