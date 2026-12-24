// node --test tests/weepingstair.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'weepingstair',p:{x:170,y:6260},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{weepingstair:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 for(const f of ['climb','weepingstair']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8').replace(/lamps:\[[\d,]+\]/,m=>every?'lamps:camps.map((c,i)=>i)':m),world);world.Climb=window.Climb}
 const room=Discover.rooms.weepingstair,W=window.Weepingstair;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button.
function climb(g,log=()=>{}){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=900)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t);f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t)}
 const steer=(x,m=7)=>dirs(p.x<x-m?1:p.x>x+m?-1:0)
 const on=q=>()=>look().mode==='ground'&&look().on===q
 const jumpAt=(x,d)=>{release();dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const catchFall=i=>until(()=>look().fall?.i===i,()=>steer(W.falls[i].x,30))
 // Up to the ring at the top, then out to one side
 const top=(i,d)=>until(()=>look().fall?.i!==i,()=>{const f=W.falls[i];steer(d>0?f.r-26:f.l+26)})
 const onto=(q,x)=>{until(on(q),()=>steer(x));release()}
 jumpAt(307,1);catchFall(14);top(14,1);catchFall(0);top(0,1);onto(W.islands[0],880);log('first fall')
 steer(1140);until(()=>look().tide<0,()=>steer(1140));log('well')
 jumpAt(1236,1);catchFall(1);top(1,1);onto(W.islands[1],1640);log('right ledge')
 jumpAt(1572,-1);catchFall(1);top(1,-1);until(()=>look().tide>0,()=>steer(1255));log('hanging moon');catchFall(2);top(2,-1);onto(W.islands[2],930);log('third island')
 steer(720);until(()=>Math.abs(p.x-720)<30,()=>steer(720));dirs(0);until(()=>W.falls[3].want>0);until(()=>W.falls[3].want<0)
 jumpAt(706,-1);catchFall(3);until(()=>W.falls[4].left<.35||W.falls[4].want<0,()=>steer(W.falls[3].x));catchFall(4);top(4,1);onto(W.islands[3],570);log('rivers')
 // Along a river that lies on its side, over whatever is in it
 const board=i=>until(()=>look().river?.i===i,()=>steer(W.rivers[i].x,30))
 const hop=(x,d,i)=>{until(()=>d>0?p.x>x-92:p.x<x+92);release();until(()=>d>0?p.x>x+42:p.x<x-42);press();until(()=>look().river?.i===i)}
 const off=(q,x)=>{until(()=>!look().river);onto(q,x)}
 jumpAt(884,1);board(0);dirs(0);hop(W.rocks[0].x,1,0);off(W.islands[4],1690);log('sideways river')
 until(()=>look().tide<0,()=>steer(1690));log('second well')
 jumpAt(1592,-1);catchFall(5);top(5,-1);board(1);dirs(0);hop(W.moons[1].x,-1,1);off(W.islands[5],640);log('over the moon')
 // Up the broad fall, round the stones by whichever side has more room. A knock only costs him height.
 const f=W.falls[6]
 until(on(W.islands[6]),()=>{
  const a=look()
  if(a.mode==='ground'){release();if(p.x<486)press();dirs(-1);return}
  if(a.air>.1&&!a.fall&&!a.holding)press()
  if(p.y<f.t+130||a.vy<-400){steer(590);return}
  const b=W.boulders.filter(b=>b.power>0&&b.y<p.y+10&&b.y>p.y-330&&Math.abs(b.x-p.x)<b.r+34).sort((a,b)=>b.y-a.y)[0]
  if(!b)return steer(f.x,70)
  dirs(p.x<b.x?(b.x-b.r-34>f.l+4?-1:1):(b.x+b.r+34<f.r-4?1:-1))
 });release();log('broad fall')
 steer(730);until(()=>p.x>722,()=>steer(735));dirs(0);until(()=>W.rivers[2].want<0);until(()=>W.rivers[2].want>0)
 jumpAt(746,1);board(2);dirs(0);hop(W.rocks[1].x,1,2);off(W.islands[7],1400);log('river that changes its mind')
 jumpAt(1274,-1);for(const i of [7,8,9])catchFall(i),top(i,-1);catchFall(10);top(10,1);onto(W.islands[8],570);log('peal of moons')
 until(()=>look().flood!=null,()=>dirs(1));jumpAt(888,1);catchFall(11);top(11,1);onto(W.islands[9],1260);log('flood 1')
 jumpAt(1466,1);onto(W.stones[0].surface,1630);log('stone');until(()=>W.stones[0].y<W.stones[0].to+30,()=>steer(1600))
 jumpAt(1584,-1);catchFall(12);top(12,-1);onto(W.islands[10],1140);log('last island')
 jumpAt(906,-1);onto(W.stones[1].surface,775);until(()=>W.stones[1].y<W.stones[1].to+30,()=>steer(800))
 jumpAt(822,1);catchFall(13);top(13,1);onto(W.islands[11],1440);until(()=>look().home===9);log('rim');dirs(0)
}
test('the stair can be climbed in one go, by the falls',()=>{
 const g=visit(),seen=[]
 climb(g,n=>seen.push(n))
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.weepingstair.topped,true)
 for(let i=0;i<360;i++)g.tick()
 assert.equal(g.look().flood,g.W.LAKE)
 g.dirs(1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['sleepingstones'])
})
test('the lower pool can still be crossed by waiting for the tall fall',()=>{
 const {W,look,dirs,tick,s,press}=visit()
 dirs(1)
 for(let i=0;i<110&&s.p.x<585;i++)tick()
 assert.equal(look().mode,'ground')
 press();let rode=false
 for(let i=0;i<250&&look().home!==1;i++){
  const a=look()
  if(a.fall){
   assert.equal(a.fall,W.falls[0]);rode=true
   dirs(a.x<688?1:a.x>701?-1:0)
  }else dirs(1)
  tick()
 }
 assert.ok(rode)
 assert.equal(look().home,1)
 assert.equal(look().falls,0)
})
test('peel off the broad fall and ride the first rising stone to the upper shelf',()=>{
 const {W,look,dirs,tick,s,press,release}=visit({home:5},true)
 const aim=x=>dirs(s.p.x<x-8?1:s.p.x>x+8?-1:0)
 const until=(test,x)=>{for(let i=0;i<200;i++){if(test())return;aim(x);tick()}assert.fail('missed a transfer '+x)}
 until(()=>s.p.x<486,400);press()
 until(()=>look().fall===W.falls[6],400)
 until(()=>s.p.y<3380,398)
 until(()=>look().fall===W.falls[15],596)
 until(()=>s.p.y<3050,606)
 until(()=>look().mode==='ground'&&look().on===W.stones[2].surface,817)
 release();until(()=>s.p.y<2722,805);press()
 until(()=>look().home===6,675)
 assert.equal(look().falls,0)
})
test('the flood sweeps him back to the last lantern and everything settles again',()=>{
 const g=visit({home:8},true),{look,tick,dirs,W}=g
 dirs(1);for(let i=0;i<300&&look().flood==null;i++)tick()
 assert.ok(look().flood);dirs(0)
 for(let i=0;i<1500&&!look().falls;i++)tick()
 assert.equal(look().falls,1);for(let i=0;i<90;i++)tick()
 assert.equal(look().mode,'ground');assert.equal(g.s.p.x,W.camps[8].x)
 assert.equal(look().flood,null);assert.ok(W.falls[11].want>0);assert.ok(W.stones.every(s=>s.y===s.from))
})
test('a well turns the tide once for each time he steps in',()=>{
 const g=visit({home:1},true),{look,tick,dirs,s}=g
 dirs(1);for(let i=0;i<300&&s.p.x<1140;i++)tick()
 dirs(0);for(let i=0;i<200;i++)tick()
 assert.equal(look().tide,-1);assert.ok(g.W.falls[1].flow<0);assert.ok(g.W.falls[2].flow>0)
 dirs(-1);for(let i=0;i<30;i++)tick()
 dirs(1);for(let i=0;i<40;i++)tick()
 assert.equal(look().tide,1)
})
test('missing the hanging moon brings him back to the ledge with the tide set right',()=>{
 const g=visit({home:2},true),{look,tick,dirs}=g
 dirs(-1);for(let i=0;i<900&&!look().falls;i++)tick()
 dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(look().falls,1);assert.equal(look().home,2);assert.equal(look().tide,-1)
})
test('a stone in the broad fall costs him height and not the climb',()=>{
 const g=visit({home:5},true),{look,tick,W}=g,b=W.boulders[1]
 Object.assign(look(),{mode:'air',on:null,air:.3,vy:0,cut:true});g.press()
 for(let i=0;i<400&&!(b.power>.9&&b.y>2900&&b.y<3000);i++)tick()
 Object.assign(g.s.p,{x:b.x,y:b.y+80});Object.assign(look(),{x:b.x,y:b.y+80,mode:'air',on:null,air:.3,vy:0,vx:0,cut:true});g.press()
 let hit=false;for(let i=0;i<40&&!hit;i++){tick();hit=look().stun>0}
 assert.ok(hit);assert.equal(look().fall,null)
 for(let i=0;i<60;i++)tick()
 assert.equal(look().falls,0)
})
test('the moon hung in the river turns it round under him',()=>{
 const g=visit({home:4},true),{look,tick,dirs}=g,m=g.W.moons[1]
 const ring=()=>{Object.assign(g.s.p,{x:m.x,y:m.y+30});Object.assign(look(),{mode:'air',on:null,vy:0,air:0});tick()}
 assert.ok(g.W.rivers[1].flow>0);ring();assert.equal(look().tide,-1)
 for(let i=0;i<30;i++)tick()
 assert.ok(g.W.rivers[1].flow<0)
})
test('an unknown saved lantern starts at the bottom',()=>{assert.equal(visit({home:44}).look().home,0)})
test('every painting it asks for is in the folder',{skip:!existsSync(join(__dirname,'../js/weepingstair-scene.js'))},()=>{
 const src=readFileSync(join(__dirname,'../js/weepingstair-scene.js'),'utf8')
 for(const [,f] of src.match(/files=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g))assert.ok(existsSync(join(__dirname,`../assets/weepingstair-${f}.webp`)),f)
})
if(process.argv.includes('--log')){const g=visit();let n=0;const t=g.tick;g.tick=()=>{n++;t()};climb(g,m=>console.log((n/60).toFixed(1),m,g.look().flood&&Math.round(g.look().flood-g.s.p.y)))}
module.exports={visit,climb}
