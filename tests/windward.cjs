// node --test tests/windward.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(saved,late=0){
 const noop=()=>{},held=new Set(),window={}
 const Discover={add(plugin){Object.assign(this,plugin)}}
 const s={room:'windward',p:{x:235,y:1860},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{windward:saved}:{},calm:false}
 const v={t:0},exits=[]
 const api={fx:noop,save:noop,toast:noop,go(id){exits.push(id);s.room=id}}
 runInNewContext(readFileSync(join(__dirname,'../js/windward.js'),'utf8'),{
  window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),
  Alpine:{rooms:{crest:{trail:{cross:()=>[426]}}}},document:{hidden:false}
 })
 const room=Discover.rooms.windward,W=window.Windward
 Discover.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 function tick(){v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 function until(test,plan=()=>{},limit=60*12){
  for(let i=0;i<limit&&!s.exit;i++){if(test())return true;plan();if(look().mode==='hang'&&i%12===0)press();tick()}
  return test()
 }
 const press=()=>room.key(' ',{},s,v,api)
 const look=()=>W.look()
 const at=i=>()=>look().mode==='ground'&&look().on===i
 // Run off an edge the way a person would: hold the direction, jump near
 // the lip, keep holding until the feet are down.
 function leap(to,dir){
  const from=look().on,edge=dir>0?W.ledges[from].r:W.ledges[from].l
  dirs(dir)
  until(()=>dir>0?s.p.x>edge-22+late:s.p.x<edge+22-late)
  press()
  const ok=until(()=>look().mode==='ground'&&look().air!==0&&look().on!==from||look().falls>0,()=>{
   const a=W.ledges[to];dirs(s.p.x<a.l+18?1:s.p.x>a.r-18?-1:0)
  },60*6)
  dirs(0);W.release()
  return ok&&look().on===to
 }
 function swing(dir,off){
  until(()=>{const r=look().rope;return !r||r.a*dir>off&&r.w*dir>.6},()=>{const r=look().rope;if(r)dirs(Math.sign(r.w)||dir)})
  dirs(dir);press();tick()
 }
 const onto=i=>()=>{const a=W.ledges[i];dirs(s.p.x<a.l+18?1:s.p.x>a.r-18?-1:0)}
 return {s,W,tick,until,press,look,at,leap,swing,dirs,onto,exits,held,api,room,v,Discover}
}
function climb(g){
 const {W,s,until,look,at,leap,swing,dirs,press,onto,tick}=g
 assert.ok(leap(1,1),'first step');assert.ok(leap(2,1),'second step');assert.ok(leap(3,1),'caught the high edge');assert.ok(leap(4,1),'cairn')
 // Out over the drop, from rope to rope.
 dirs(-1);until(()=>s.p.x<1255);press()
 assert.ok(until(()=>look().rope?.i===0,()=>dirs(-1),120),'first rope')
 swing(-1,.75);assert.ok(until(()=>look().rope?.i===1,()=>dirs(-1),120),'second rope')
 swing(-1,.7);assert.ok(until(at(5),onto(5),240),'flower ledge')
 // Wait for the air to rise, then out into it.
 const [a,b]=W.gusts
 dirs(-1);until(()=>s.p.x<462);dirs(0)
 until(()=>W.strength(a)>.8&&W.strength(a,look().clock-.3)<.8);press();dirs(-1)
 assert.ok(until(at(6),()=>dirs(s.p.x>200?s.p.y<1010?-1:s.p.x>320?-1:0:0),400),'out of the first gust')
 dirs(1);until(()=>s.p.x>165);dirs(0)
 until(()=>W.strength(a)>.8&&W.strength(a,look().clock-.3)<.8);press();dirs(1)
 assert.ok(until(at(7),()=>dirs(s.p.y<860?1:s.p.x<330?1:0),400),'onto the upper ledge')
 dirs(1);until(()=>s.p.x>715);press()
 assert.ok(until(()=>look().rope?.i===2,()=>dirs(1),120),'third rope')
 const good=()=>{const q=look().clock+.35;return W.strength(b,q)>.7&&W.strength(b,q+.5)>.7}
 until(()=>{const r=look().rope;return r&&r.a>.6&&r.w>.6&&good()},()=>{const r=look().rope;dirs(Math.sign(r.w)||1)},60*20)
 press();dirs(1);tick()
 assert.ok(until(at(8),()=>dirs(s.p.y<540?(s.p.x<1190?1:s.p.x>1230?-1:0):s.p.x<1125?1:s.p.x>1155?-1:0),400),'last ledge')
 assert.ok(leap(9,1),'top')
}

test('the whole ridge can be climbed without a fall, and leads on to the peak',()=>{
 const g=visit();climb(g)
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.windward.home,9)
 g.dirs(1);g.until(()=>g.exits.length)
 assert.deepEqual(g.exits,['crest'])
})
test('a slip costs only the last few moves',()=>{
 const g=visit({home:5})
 assert.equal(g.look().on,5)
 g.dirs(1);g.until(()=>g.look().falls===1,()=>g.dirs(1),600)
 assert.equal(g.look().falls,1)
 g.dirs(0);g.until(g.at(5))
 assert.equal(g.s.p.y,g.W.ledges[5].y)
 assert.equal(g.s.discover.windward.home,5)
})
test('the dog is on the same ledge soon after every landing',()=>{
 const g=visit()
 assert.ok(g.leap(1,1))
 for(let i=0;i<90;i++)g.tick()
 assert.equal(g.s.dog.y,g.W.ledges[1].y)
 assert.ok(Math.abs(g.s.dog.x-g.s.p.x)<80)
})
test('jumping straight off the first ledges without a run does not skip the route',()=>{
 const g=visit()
 // The third ledge is out of reach from the ground.
 g.dirs(1);g.until(()=>g.s.p.x>400);g.press()
 g.until(()=>g.look().mode==='ground'&&g.look().on!==0||g.look().falls,()=>g.dirs(1),200)
 assert.ok(g.look().on<=1)
})
