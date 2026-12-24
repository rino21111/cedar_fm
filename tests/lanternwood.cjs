// node --test tests/lanternwood.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every,hz=60){
 let pad
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'lanternwood',p:{x:170,y:7067},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{lanternwood:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Windward:{pad:p=>{pad=p;return null}},Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 world.window.Windward=world.Windward
 for(const f of ['climb','lanternwood']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8').replace(/lamps:\[[\d,]+\]/,m=>every?'lamps:camps.map((c,i)=>i)':m),world);world.Climb=window.Climb}
 const room=Discover.rooms.lanternwood,W=window.Lanternwood;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/hz;room.traverse(s,v,api,1/hz,held)}
 return {s,W,dirs,tick,pad,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button.
function climb(g,log=()=>{},gold=false){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=700)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t)}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const bough=i=>W.paths.find(q=>q.bough?.i===i),grown=i=>W.grown[i].surface
 const jumpAt=(x,d)=>{release();dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const steer=x=>dirs(p.x<x-7?1:p.x>x+7?-1:0)
 const lit=i=>until(()=>W.seeds[i].q>=0&&!W.seeds[i].out,()=>dirs(0))
 // Take hold of seed i, follow the bends, and let go at the last of them.
 const ride=(i,...bends)=>{
  until(()=>look().seed?.i===i,()=>{if(!look().holding&&!look().seed)press();steer(W.seeds[i].x)})
  for(const [x,y] of bends)until(()=>look().seed?.i!==i||p.y<y,()=>steer(x))
  release()
 }
 const land=(q,x)=>until(onto(q),()=>steer(x)),asleep=i=>W.sleepers[i].surface,log1=i=>W.logs[i].top
 // The high line. Ease off in midair as the third cap comes into view.
 jumpAt(316,1);until(()=>W.caps[5].hit<.05);until(()=>W.caps[6].hit<.05);log('pool')
 until(()=>p.x>917);dirs(0);for(let i=0;i<10;i++)tick()
 dirs(1);until(()=>W.caps[7].hit<.05);release();land(bough(0),1440);log('bough')
 dirs(1);until(()=>look().home===1);jumpAt(1385,-1);ride(0,[1100,6520]);land(bough(1),1110);log('great tree')
 jumpAt(1052,-1);until(onto(bough(2)),()=>dirs(-1));release()
 jumpAt(494,-1);ride(1,[262,0]);ride(2,[262,6000]);land(bough(3),262);log('left tree')
 // Light
 jumpAt(536,1);ride(3,[780,5750]);land(asleep(0),780);log('first sleeper')
 jumpAt(850,1);ride(4,[1130,5480]);land(asleep(1),1150);jumpAt(1212,1);land(asleep(2),1390);jumpAt(1452,1);land(bough(4),1600);until(()=>look().home===4,()=>steer(1650));log('light')
 // Thorns
 jumpAt(1546,-1);ride(5,[1350,5190],[1350,5080],[1420,4960]);land(bough(5),1480);log('thorns')
 until(()=>p.x>1560,()=>dirs(1));release();dirs(0);press();ride(6,[1560,4830]);land(bough(5),1480);jumpAt(1378,-1);ride(7,[1200,4600]);land(bough(6),1200);log('pale gate')
 // Bark
 until(()=>look().home===5,()=>steer(1100));jumpAt(1052,-1);until(onto(bough(7)),()=>dirs(-1));release()
 const spring=i=>{
  const c=W.caps[i]
  until(()=>p.x<c.x+85&&look().vy>-60)
  release();until(()=>look().vy>0&&p.y>=c.y-18)
  press();until(()=>c.hit<.05);assert.ok(c.struck);log('spring '+i)
 }
 const kicks=(top,over,when=()=>true)=>until(()=>look().mode==='ground'&&p.y<top,()=>{const a=look();if(a.mode==='wall'){dirs(0);if(a.wallTime>.05&&when(a)){release();press()}}else if(p.y<top+40)dirs(over)},1500)
 if(gold){
  jumpAt(811,-1);spring(8);land(log1(0),390);release()
 }else{
  jumpAt(490,-1);until(onto(bough(8)),()=>steer(300));release();log('under the log')
  until(()=>Math.abs(p.x-250)<16,()=>steer(250));dirs(-1);press();tick();until(()=>look().mode==='wall',()=>dirs(-1))
  kicks(4114,1)
 }
 log('log one')
 jumpAt(436,1);until(()=>look().mode==='wall',()=>dirs(1));kicks(3703,1,a=>a.wall<0||a.y<3800||a.y>3945);until(()=>look().home===6,()=>steer(700));log('bark')
 // Toadstools
 jumpAt(746,1);until(()=>look().vy<-600,()=>steer(880))
 if(gold){
  dirs(1);spring(2);until(()=>look().seed?.i===8)
 }else{
  for(const c of [2,3]){tick();until(()=>look().vy<-600,()=>steer(W.caps[c].x))}
  tick();land(bough(9),1640);log('toadstools')
  until(()=>p.x>1600,()=>dirs(1));lit(8);jumpAt(1546,-1)
 }
 ride(8,[1250,2985]);until(()=>look().vy<-600,()=>steer(1190));land(bough(10),1150);until(()=>look().home===7,()=>steer(1130));log('high toadstool')
 // All of it
 jumpAt(1052,-1);until(onto(bough(11)),()=>dirs(-1));release()
 jumpAt(490,-1);ride(9,[420,2560],[420,2400]);ride(10,[360,2240],[440,2150]);land(asleep(3),500);jumpAt(575,1);land(asleep(4),790);jumpAt(864,1);land(bough(12),1120);until(()=>look().home===8,()=>steer(1130));log('relay')
 jumpAt(1325,1);ride(11,[1480,1810],[1500,1690]);land(bough(13),1520);until(()=>look().home===9,()=>steer(1600));log('hart')
 const hop=(i,x)=>{const q=W.grown[i],d=Math.sign((q.l+q.r)/2-p.x);until(()=>q.on>.6,()=>{const h=look().on;steer(d<0?Math.max(h.l+22,1360*(i===0||i===5)):h.r-22)});jumpAt(x,d);land(q.surface,(q.l+q.r)/2);release();log('grown '+i)}
 hop(0,1372);hop(1,1338);hop(2,1469);hop(3,1248);hop(4,1154)
 jumpAt(1335,1);ride(12,[1480,1080]);land(bough(14),1480);dirs(1);until(()=>look().home===10);log('second run')
 hop(5,1360);hop(6,1090);hop(7,796);hop(8,576);hop(9,464);hop(10,622);hop(11,858)
 until(()=>look().home===11,()=>steer(p.y>330?1230:1500),1500);log('top');dirs(0)
}
test('the wood can be climbed in one go, after the hart',()=>{
 const g=visit(),seen=[]
 climb(g,n=>seen.push(n))
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.lanternwood.topped,true)
 for(let i=0;i<360;i++)g.tick()
 g.dirs(1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['ravine'])
})
test('time both gold caps to clear the log and fly straight to the seed',()=>{
 const g=visit(),seen=[]
 climb(g,n=>seen.push(n),true)
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.lanternwood.topped,true)
 assert.ok(seen.includes('spring 8')&&seen.includes('spring 2'))
 assert.ok(!seen.includes('toadstools')&&!seen.includes('under the log'))
})
test('a gold cap accepts a fresh jump either side of contact, never hold or a stale tap',()=>{
 for(const hz of [30,60,120])for(const timing of ['early','late','hold','stale']){
  const {s,pad,W,tick,look}=visit({home:5},true,hz)
  const until=f=>{for(let i=0;i<hz*2&&!f();i++)tick();assert.ok(f(),timing+' at '+hz)}
  pad.turn(-1);until(()=>s.p.x<1052);pad.press()
  until(()=>look().on?.bough?.i===7);pad.release()
  until(()=>s.p.x<811);pad.press()
  const c=W.caps[8]
  if(timing!=='hold'){
   until(()=>look().vy>=-65&&s.p.x<790);pad.release()
   if(timing==='stale')pad.press()
   if(timing==='early'){until(()=>look().vy>0&&s.p.y>=c.y-18);pad.press()}
  }
  until(()=>c.hit<.05)
  if(timing==='late'){tick();pad.press()}
  until(()=>c.hit>.12)
  assert.equal(c.struck,timing==='early'||timing==='late')
  if(c.struck)until(()=>look().on===W.logs[0].top)
  else assert.ok(s.p.y>4410)
 }
})
test('step down to the exposed root or jump cleanly over it, then bounce from the far bank',()=>{
 for(const hop of [false,true]){
  const {W,s,dirs,tick,look,press,release}=visit()
  const until=test=>{for(let i=0;i<160;i++){if(test())return;tick()}assert.fail('lost the low route')}
  dirs(1)
  if(hop)until(()=>s.p.x>=612)
  else{until(()=>look().on?.root===W.root);until(()=>s.p.x>723)}
  press();until(()=>look().mode==='air')
  until(()=>look().mode==='ground'&&s.p.x>830)
  release();until(()=>s.p.x>1150)
  press();until(()=>W.caps[0].hit<.05)
  release();until(()=>s.p.x>1450);dirs(0)
  until(()=>look().home===1)
  assert.equal(look().falls,0)
 }
})
test('steering into the high pair of caps skips the lower bark tunnel',()=>{
 const {W,look,tick,dirs,s,press,release}=visit({home:5},true)
 const until=test=>{for(let i=0;i<140;i++){if(test())return;tick()}assert.fail('lost the high line')}
 dirs(-1);until(()=>s.p.x<1052);press()
 until(()=>look().mode==='ground'&&look().on.bough?.i===7)
 release();until(()=>s.p.x<811);press()
 until(()=>W.caps[8].hit<.05);release()
 until(()=>s.p.x<527);dirs(0);until(()=>W.caps[9].hit<.05)
 dirs(-1);until(()=>look().mode==='ground'&&look().on===W.logs[0].top)
 assert.equal(look().falls,0)
})
test('a fall brings him gently back to the last lantern, and the hart waits',()=>{
 const g=visit({home:10},true),{look,tick,dirs}=g
 dirs(-1);for(let i=0;i<900&&!look().falls;i++)tick()
 assert.equal(look().falls,1);dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(look().mode,'ground');assert.equal(g.s.p.x,g.W.camps[10].x)
 assert.ok(g.W.grown.filter(q=>q.i>6).every(q=>!q.on))
})
test('a seed goes out, then lights again where it hung',()=>{
 const g=visit({home:1},true),{look,tick,dirs,press,s,W}=g
 dirs(-1);for(let i=0;i<300&&s.p.x>1385;i++)tick()
 press();for(let i=0;i<90&&look().mode!=='drift';i++)tick()
 assert.equal(look().mode,'drift');dirs(0)
 for(let i=0;i<110;i++)tick()
 assert.notEqual(look().mode,'drift');assert.ok(W.seeds[0].out>0)
 for(let i=0;i<120;i++)tick()
 assert.equal(W.seeds[0].out,0)
})
test('the light of a seed wakes a bough, and it goes back to sleep',()=>{
 const g=visit({home:3},true),{look,tick,dirs,press,release,s,W}=g,z=W.sleepers[0]
 assert.equal(z.on,0)
 dirs(1);for(let i=0;i<300&&s.p.x<536;i++)tick()
 press();for(let i=0;i<90&&look().mode!=='drift';i++)tick()
 assert.equal(look().seed.i,3);for(let i=0;i<90&&s.p.y>5750;i++)tick()
 assert.equal(z.on,0);release();for(let i=0;i<30;i++)tick()
 assert.equal(z.on,1);assert.equal(W.sleepers[3].on,0,'only the ones nearby')
 dirs(0);for(let i=0;i<300;i++)tick();assert.equal(z.on,0)
})
test('thorns send him back, and only the pale ones mind the light',()=>{
 const g=visit({home:4},true),{look,tick,s,W}=g,[hard,pale]=[W.brambles.find(b=>!b.shy),W.brambles.find(b=>b.shy)]
 const into=b=>{const p=b.pts[1];Object.assign(look(),{mode:'air',on:null,x:p[0],y:p[1]+28,vx:0,vy:0,falls:0});s.p.x=p[0];s.p.y=p[1]+28;tick();const n=look().falls;for(let i=0;i<90;i++)tick();return n}
 assert.equal(into(hard),1);assert.equal(into(pale),1)
 pale.open=1;pale.lit=1;assert.equal(into(pale),0)
})
test('if he drops out of the branches the hart comes back for him',()=>{
 const g=visit({home:9},true),{look,tick,dirs,W}=g
 dirs(-1);for(let i=0;i<400&&g.s.p.x>1370;i++)tick()
 dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(W.grown[0].on,1)
 W.grown[0].touched=0;for(let i=0;i<240;i++)tick()
 assert.equal(W.grown[0].on,0)
 for(let i=0;i<400&&W.grown[0].on<1;i++){dirs(g.s.p.x>1372?-1:0);tick()}
 assert.equal(W.grown[0].on,1,'and the way up grows again')
})
test('an unknown saved lantern starts at the bottom',()=>{assert.equal(visit({home:44}).look().home,0)})
test('every painting it asks for is in the folder',{skip:!existsSync(join(__dirname,'../js/lanternwood-scene.js'))},()=>{
 const src=readFileSync(join(__dirname,'../js/lanternwood-scene.js'),'utf8')
 for(const [,f] of src.match(/files=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g))assert.ok(existsSync(join(__dirname,`../assets/lanternwood-${f}.webp`)),f)
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb}
