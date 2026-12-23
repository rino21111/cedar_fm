// node --test tests/windward.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(saved){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'windward',p:{x:150,y:2380},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{windward:saved}:{},calm:false}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 runInNewContext(readFileSync(join(__dirname,'../js/windward.js'),'utf8'),{window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),Alpine:{rooms:{crest:{trail:{cross:()=>[426]}}}},document:{hidden:false}})
 const room=Discover.rooms.windward,W=window.Windward;Discover.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would: keys and one button, reading the ice he can reach.
function climb(g,log=()=>{}){
 const {s,W,dirs,tick,look,press,release}=g
 const until=(t,f=()=>{},n=600)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell '+Math.round(s.p.x)+','+Math.round(s.p.y)+' home '+look().home);f();tick()}throw Error('stuck '+look().mode+' '+Math.round(s.p.x)+','+Math.round(s.p.y)+' home '+look().home+' '+t)}
 const on=(y,l=-99,r=9999)=>()=>look().mode==='ground'&&Math.abs(s.p.y-y)<2&&s.p.x>l&&s.p.x<r
 const past=(x,d)=>()=>d>0?s.p.x>x:s.p.x<x
 const jumpAt=(x,d)=>{dirs(d);until(past(x,d));press()}
 const swing=(i,d,ang)=>{ // rethrow until hooked, let go at angle
  let n=0;release();tick()
  until(()=>look().mode==='swing',()=>{dirs(d);if(look().aim?.i===i){if(n++%8===0)press()}},200)
  until(()=>{const L=look().line;return !L||(s.p.x-L.a.x)*d>L.length*ang&&look().vx*d>0},()=>dirs(d),400);release();tick()
 }
 const chimney=(top,first)=>{let n=0;until(()=>look().mode==='ground'&&s.p.y<=top+2,()=>{if(look().mode==='wall'){dirs(0);if(look().wallTime>.05)press()}else if(look().mode==='air')dirs(0)},900)}
 jumpAt(405,1);until(on(2310));log('pillar')
 jumpAt(668,1);until(()=>look().mode==='air'&&look().vy>-150);swing(0,1,.62);until(on(2290),()=>dirs(1));log('B1')
 jumpAt(1565,1);until(()=>look().mode==='wall',()=>dirs(1));chimney(1890);log('roof')
 dirs(-1);until(on(1890,900,1490));jumpAt(818,-1);until(()=>look().mode==='air'&&look().vy>-200);swing(1,-1,.7);until(()=>look().mode==='air'&&look().vy>-90);swing(2,-1,.62)
 until(on(1700),()=>dirs(-1));log('alcove')
 dirs(1);until(past(296,1));jumpAt(288,-1);until(()=>look().mode==='wall',()=>dirs(-1));chimney(1330);log('wake')
 jumpAt(880,1);until(()=>look().mode==='air'&&look().vy>-250);swing(3,1,.72);until(on(1180),()=>dirs(1));log('N')
 jumpAt(1535,1);until(()=>look().mode==='wall',()=>dirs(1));chimney(800);log('M5')
 dirs(-1);jumpAt(1318,-1);until(on(760),()=>dirs(-1));log('M4')
 jumpAt(582,-1);until(()=>look().mode==='air'&&look().vy>-250);swing(4,-1,.72);until(on(640),()=>dirs(-1));log('SUMMIT')
 dirs(0);
}

test('the climb can be made in one go, with the ice coming down behind him',()=>{
 const g=visit(),seen=[]
 climb(g,name=>{seen.push(name);if(name==='N')assert.equal(g.look().awake,true)})
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.windward.home,6)
 assert.equal(g.s.discover.windward.topped,true)
 assert.equal(g.look().awake,false)
 for(let i=0;i<120;i++)g.tick()
 g.dirs(-1);for(let i=0;i<240&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['crown'])
})
test('a fall brings him back to the last lantern with the ice whole again',()=>{
 const g=visit({home:4})
 g.dirs(1);for(let i=0;i<900&&!g.look().falls;i++)g.tick()
 assert.equal(g.look().falls,1)
 g.dirs(0);for(let i=0;i<60;i++)g.tick()
 assert.equal(g.look().mode,'ground')
 assert.equal(g.s.p.x,g.W.camps[4].x)
 assert.equal(g.look().awake,false)
 assert.deepEqual(Object.keys(g.look().fallen),[])
})
test('standing still in front of the slide does not last',()=>{
 const g=visit({home:4})
 g.dirs(1);for(let i=0;i<400&&!g.look().awake;i++)g.tick()
 g.dirs(0);for(let i=0;i<900&&!g.look().falls;i++)g.tick()
 assert.equal(g.look().falls,1)
})
test('blue ice gives way under a long hang, then grows back',()=>{
 const g=visit(),{s,W,look,press,release,dirs,tick}=g
 s.p.x=668;s.p.y=2310;dirs(1);press();for(let i=0;i<10;i++)tick()
 release();tick();for(let i=0;i<90&&look().mode!=='swing';i++){if(look().aim&&i%8===0)press();tick()}
 assert.equal(look().mode,'swing');dirs(0)
 const ice=look().line.a;for(let i=0;i<150&&!ice.gone;i++)tick()
 assert.ok(ice.gone>0);assert.equal(look().line,null)
 for(let i=0;i<240;i++)tick()
 assert.equal(ice.gone,0)
})
test('an old saved spot from another build is not trusted',()=>{
 const g=visit({home:99});assert.equal(g.look().home,0);assert.equal(g.s.p.x,150)
})
test('every painting it asks for is in the folder',()=>{
 const src=readFileSync(join(__dirname,'../js/windward-scene.js'),'utf8')
 for(const [,f] of src.match(/files=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g))assert.ok(existsSync(join(__dirname,`../assets/windward-${f}.webp`)),f)
})
test('he stays on his feet when the frames come slowly',()=>{
 const window={};runInNewContext(readFileSync(join(__dirname,'../js/windward-climber.js'),'utf8'),{window,document:{}})
 const C=window.WindwardClimber,a={mode:'air',x:0,y:0,vx:0,vy:790,face:1,clock:0,stride:0,landed:9,impact:1,spin:0}
 for(const dt of [1/60,.05,.1,.25]){
  C.begin();Object.assign(a,{mode:'air',landed:9});C.advance(dt,{},a)
  for(let i=0;i<40;i++){a.clock+=dt;a.mode='ground';a.vy=0;a.landed=i*dt;C.advance(dt,{},a);const y=C.neck(a).y;assert.ok(y<-15&&y>-60,`${dt} ${y}`)}
 }
})
