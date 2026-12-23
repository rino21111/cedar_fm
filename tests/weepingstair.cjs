// node --test tests/weepingstair.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(saved){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'weepingstair',p:{x:170,y:3660},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{weepingstair:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 for(const f of ['climb','weepingstair']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8'),world);world.Climb=window.Climb}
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
 jumpAt(585,1);catchFall(0);top(0,1);onto(W.islands[0],880);log('first fall')
 steer(1140);until(()=>look().tide<0,()=>steer(1140));log('well')
 jumpAt(1236,1);catchFall(1);top(1,1);onto(W.islands[1],1640);log('right ledge')
 jumpAt(1572,-1);catchFall(1);top(1,-1);until(()=>look().tide>0,()=>steer(1255));log('hanging moon');catchFall(2);top(2,-1);onto(W.islands[2],930);log('third island')
 steer(720);until(()=>Math.abs(p.x-720)<30,()=>steer(720));dirs(0);until(()=>W.falls[3].want>0);until(()=>W.falls[3].want<0)
 jumpAt(706,-1);catchFall(3);until(()=>W.falls[4].left<.35||W.falls[4].want<0,()=>steer(W.falls[3].x));catchFall(4);top(4,1);onto(W.islands[3],570);log('great well')
 until(()=>look().flood!=null,()=>dirs(1));jumpAt(888,1);catchFall(5);top(5,1);onto(W.islands[4],1260);log('flood 1')
 jumpAt(1466,1);onto(W.stones[0].surface,1630);log('stone');until(()=>W.stones[0].y<W.stones[0].to+30,()=>steer(1600))
 jumpAt(1584,-1);catchFall(6);top(6,-1);onto(W.islands[5],1140);log('last island')
 jumpAt(906,-1);onto(W.stones[1].surface,775);until(()=>W.stones[1].y<W.stones[1].to+30,()=>steer(800))
 jumpAt(822,1);catchFall(7);top(7,1);onto(W.islands[6],1440);until(()=>look().home===5);log('rim');dirs(0)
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
test('the flood sweeps him back to the last lantern and everything settles again',()=>{
 const g=visit({home:4}),{look,tick,dirs,W}=g
 dirs(1);for(let i=0;i<300&&look().flood==null;i++)tick()
 assert.ok(look().flood);dirs(0)
 for(let i=0;i<1500&&!look().falls;i++)tick()
 assert.equal(look().falls,1);for(let i=0;i<90;i++)tick()
 assert.equal(look().mode,'ground');assert.equal(g.s.p.x,W.camps[4].x)
 assert.equal(look().flood,null);assert.ok(W.falls[5].want>0);assert.ok(W.stones.every(s=>s.y===s.from))
})
test('a well turns the tide once for each time he steps in',()=>{
 const g=visit({home:1}),{look,tick,dirs,s}=g
 dirs(1);for(let i=0;i<300&&s.p.x<1140;i++)tick()
 dirs(0);for(let i=0;i<200;i++)tick()
 assert.equal(look().tide,-1);assert.ok(g.W.falls[1].flow<0);assert.ok(g.W.falls[2].flow>0)
 dirs(-1);for(let i=0;i<30;i++)tick()
 dirs(1);for(let i=0;i<40;i++)tick()
 assert.equal(look().tide,1)
})
test('missing the hanging moon brings him back to the ledge with the tide set right',()=>{
 const g=visit({home:2}),{look,tick,dirs}=g
 dirs(-1);for(let i=0;i<900&&!look().falls;i++)tick()
 dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(look().falls,1);assert.equal(look().home,2);assert.equal(look().tide,-1)
})
test('an unknown saved lantern starts at the bottom',()=>{assert.equal(visit({home:44}).look().home,0)})
test('every painting it asks for is in the folder',{skip:!existsSync(join(__dirname,'../js/weepingstair-scene.js'))},()=>{
 const src=readFileSync(join(__dirname,'../js/weepingstair-scene.js'),'utf8')
 for(const [,f] of src.match(/files=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g))assert.ok(existsSync(join(__dirname,`../assets/weepingstair-${f}.webp`)),f)
})
if(process.argv.includes('--log')){const g=visit();let n=0;const t=g.tick;g.tick=()=>{n++;t()};climb(g,m=>console.log((n/60).toFixed(1),m,g.look().flood&&Math.round(g.look().flood-g.s.p.y)))}
module.exports={visit,climb}
