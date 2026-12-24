// node --test tests/windward.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every,hz=60){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'windward',p:{x:150,y:3880},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{windward:saved}:{},calm:false}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 runInNewContext(readFileSync(join(__dirname,'../js/climb.js'),'utf8'),{window})
 runInNewContext(readFileSync(join(__dirname,'../js/windward.js'),'utf8').replace('LIT=[0,5,WAKE,SUMMIT]',m=>every?'LIT=camps.map((c,i)=>i)':m),{window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),Alpine:{rooms:{crest:{trail:{cross:()=>[426]}}}},document:{hidden:false}})
 const room=Discover.rooms.windward,W=window.Windward;Discover.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/hz;room.traverse(s,v,api,1/hz,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would: keys and one button, reading the ice he can reach.
function climb(g,log=()=>{},high=false){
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
 // Up between two walls, never under a loose icicle
 const under=q=>W.spikes.some(k=>Math.abs(k.x-q)<40&&(k.mode==='shake'||k.mode==='fall')&&k.y+k.drop<s.p.y+20&&k.y+k.drop>s.p.y-520)
 const flue=(top,l,r)=>until(()=>look().mode==='ground'&&s.p.y<=top+2,()=>{const m=look();if(m.mode==='ground'){dirs(-1);if(s.p.x<290)press();return}if(m.mode!=='wall'){if(m.air>.1)dirs(m.vy>0&&s.p.y>3000?-1:0);return}const x=m.wall>0?r:l;dirs(m.wall);if(m.wallTime>.05&&!under(l+r-x)||under(x))press()},1500)
 jumpAt(405,1);until(on(3810));log('pillar')
 jumpAt(668,1);until(()=>look().mode==='air'&&look().vy>-150);swing(0,1,.62);until(on(3790),()=>dirs(1));log('B1')
 jumpAt(1565,1);until(()=>look().mode==='wall',()=>dirs(1));chimney(3390);log('roof')
 dirs(-1);until(on(3390,900,1490));jumpAt(818,-1);until(()=>look().mode==='air'&&look().vy>-200);swing(1,-1,.7);until(()=>look().mode==='air'&&look().vy>-90);swing(2,-1,.62)
 until(on(3200),()=>dirs(-1));log('lower alcove')
 dirs(1);until(past(296,1));jumpAt(288,-1);until(()=>look().mode==='wall',()=>dirs(-1));flue(2830,201,319);log('chimney')
 // From one stone to the next, in the lulls
 const settle=x=>{until(()=>look().mode==='ground'&&Math.abs(s.p.x-x)<7,()=>dirs(s.p.x<x-5?1:s.p.x>x+5?-1:0));dirs(0);release()}
 const lull=n=>until(()=>look().lull>n)
 settle(562);lull(2);jumpAt(566,1);until(on(2752));release();jumpAt(632,1);until(on(2810));log('first stone')
 settle(910);lull(2);jumpAt(914,1);until(on(2742));release();jumpAt(1036,1);until(on(2760));log('second stone')
 settle(1350);lull(2);jumpAt(1354,1);until(on(2682));release();jumpAt(1424,1);until(()=>look().mode==='wall',()=>dirs(1))
 flue(2180,1451,1589);log('icicles')
 settle(1368);until(()=>look().gust>.5&&look().lull<-.2&&look().lull>-1);jumpAt(1300,-1);until(on(2200),()=>dirs(-1));log('with the wind')
 until(()=>look().lull>.4&&look().lull<2.3,()=>dirs(0));jumpAt(948,1);until(()=>look().mode==='air'&&look().vy>-250);swing(3,1,.7);until(()=>look().mode==='air'&&look().vy>-120);swing(4,1,.7)
 until(on(1700,1400),()=>{dirs(1);if(look().mode==='wall'&&look().wallTime>.1)press()});release();log('up the blue ice')
 // Stay high enough to clear all four without the refuge.
 jumpAt(1506,-1);until(()=>look().mode==='air'&&look().vy>-250);swing(5,-1,.66);for(const i of [6,7,8]){until(()=>look().mode==='air'&&look().vy>-120);swing(i,-1,.66)}
 until(on(1700,-99,340),()=>dirs(-1));log('alcove')
 dirs(1);until(past(296,1));jumpAt(288,-1);until(()=>look().mode==='wall',()=>dirs(-1));chimney(1330);log('wake')
 jumpAt(880,1);until(()=>look().mode==='air'&&look().vy>-250);swing(9,1,.72);until(on(1180),()=>dirs(1));log('N')
 jumpAt(1535,1);until(()=>look().mode==='wall',()=>dirs(1));chimney(800);log('M5')
 dirs(-1);jumpAt(1318,-1)
 if(high){
  until(()=>look().mode==='air'&&look().vy>-250);swing(13,-1,.56);log('wire')
  until(()=>look().mode==='air'&&look().vy>-120)
 }else{
  until(on(760),()=>dirs(-1));log('M4')
  jumpAt(918,-1);until(on(802));release();jumpAt(582,-1);until(()=>look().mode==='air'&&look().vy>-250)
 }
 swing(10,-1,.72);until(on(640),()=>dirs(-1));log('SUMMIT')
 dirs(0);
}

test('the climb can be made in one go, with the ice coming down behind him',()=>{
 const g=visit(),seen=[]
 climb(g,name=>{seen.push(name);if(name==='N')assert.equal(g.look().awake,true)})
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.windward.home,11)
 assert.equal(g.s.discover.windward.topped,true)
 assert.equal(g.look().awake,false)
 for(let i=0;i<120;i++)g.tick()
 g.dirs(-1);for(let i=0;i<240&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['crown'])
})
test('a fall brings him back to the last lantern with the ice whole again',()=>{
 const g=visit({home:9})
 g.dirs(1);for(let i=0;i<900&&!g.look().falls;i++)g.tick()
 assert.equal(g.look().falls,1)
 g.dirs(0);for(let i=0;i<60;i++)g.tick()
 assert.equal(g.look().mode,'ground')
 assert.equal(g.s.p.x,g.W.camps[9].x)
 assert.equal(g.look().awake,false)
 assert.deepEqual(Object.keys(g.look().fallen),[])
})
test('standing still in front of the slide does not last',()=>{
 const g=visit({home:9})
 g.dirs(1);for(let i=0;i<400&&!g.look().awake;i++)g.tick()
 g.dirs(0);for(let i=0;i<900&&!g.look().falls;i++)g.tick()
 assert.equal(g.look().falls,1)
})
test('blue ice gives way under a long hang, then grows back',()=>{
 const g=visit(),{s,W,look,press,release,dirs,tick}=g
 s.p.x=668;s.p.y=3810;dirs(1);press();for(let i=0;i<10;i++)tick()
 release();tick();for(let i=0;i<90&&look().mode!=='swing';i++){if(look().aim&&i%8===0)press();tick()}
 assert.equal(look().mode,'swing');dirs(0)
 const ice=look().line.a;for(let i=0;i<150&&!ice.gone;i++)tick()
 assert.ok(ice.gone>0);assert.equal(look().line,null)
 for(let i=0;i<240;i++)tick()
 assert.equal(ice.gone,0)
})
test('the long gap is only a jump when the wind is behind him',()=>{
 const over=windy=>{
  const g=visit({home:6},true),{s,look,tick,dirs,press}=g
  for(let i=0;i<600&&!(windy?look().gust>.8&&look().lull>-.8:look().lull>1.2&&look().lull<1.4);i++)tick()
  dirs(-1);for(let i=0;i<60&&s.p.x>1300;i++)tick()
  press();tick();for(let i=0;i<120&&look().mode!=='ground'&&!look().falls;i++)tick()
  return look().falls?null:s.p.y
 }
 assert.equal(over(true),2200);assert.equal(over(false),null)
})
test('an icicle lets go once he is under it, and he had better not be',()=>{
 const g=visit({home:5}),{s,look,tick,W}=g,k=W.spikes[1]
 for(let i=0;i<40;i++)tick()
 assert.equal(k.mode,'hang')
 for(let i=0;i<90&&!look().falls;i++){if(look().mode!=='tug')Object.assign(s.p,{x:k.x,y:k.y+190});tick()}
 assert.equal(look().falls,1);assert.equal(look().home,5)
})
test('only two lanterns between the first and the last keep his place, and a fall goes back to one',()=>{
 const g=visit(),{s,W,look}=g,kept=[],t=g.tick
 g.tick=()=>{t();const h=s.discover.windward?.home??0;if(kept.at(-1)!==h)kept.push(h)}
 climb(g);assert.deepEqual(kept,[0,5,9,11]);assert.equal(W.lamps.length,4)
 const f=visit(),u=f.tick;f.tick=()=>{u();if(f.look().home===4)throw 'far enough'}
 assert.throws(()=>climb(f),e=>e==='far enough')
 f.s.p.y=W.H+300;for(let i=0;i<120;i++)u()
 assert.equal(f.look().home,0);assert.ok(Math.abs(f.s.p.x-W.camps[0].x)<2);assert.equal(f.look().falls,1)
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
// A run of actual inputs. Only set the starting perch, never guide a jump
// in flight. The timings are in 60 Hz frames, resampled on slower screens.
function play(g,steps,end,hz=60){
 const times=new Map(steps.map(([i,cmd])=>[Math.round(i*hz/60),cmd]))
 const hooks=[],landings=[]
 let old=''
 for(let i=0;i<end*hz/60;i++){
  for(const k of times.get(i)??''){
   if(k==='J')g.press()
   else if(k==='.')g.release()
   else g.dirs(k==='R'?1:k==='L'?-1:0)
  }
  g.tick()
  const a=g.look()
  if(a.mode==='swing'&&old!=='swing')hooks.push(a.line.a.i)
  if(a.mode==='ground'&&old!=='ground')landings.push(a.y)
  old=a.mode
 }
 return {hooks,landings}
}

test('a short first swing can be rescued on the low tooth',()=>{
 const g=visit()
 Object.assign(g.s.p,{x:665,y:3810})
 const path=play(g,[[0,'RJ'],[12,'.'],[14,'J'],[24,'.'],[41,'S'],[55,'RJ'],[84,'S.']],104)
 assert.deepEqual(path.hooks,[0])
 assert.deepEqual(path.landings,[3900,3790])
 assert.equal(g.look().home,1)
 assert.equal(g.look().falls,0)
})

test('the high pair clears both windbreaks in one lull on a second route',()=>{
 for(const hz of [30,60,120]){
  const g=visit(null,false,hz)
  Object.assign(g.s.p,{x:555,y:2830})
  const path=play(g,[[0,'R'],[2,'J'],[20,'.'],[24,'J'],[37,'.'],[39,'J'],[60,'.'],[70,'J'],[96,'.'],[125,'S']],156,hz)
  assert.deepEqual(path.hooks,[11,12])
  assert.deepEqual(path.landings,[2830,2752,2760])
  assert.equal(g.s.discover.windward.home,5)
  assert.equal(g.look().falls,0)
 }
})

test('a later release can clear the lantern and still light it from the upper lip',()=>{
 const g=visit()
 Object.assign(g.s.p,{x:555,y:2830})
 const path=play(g,[[0,'R'],[2,'J'],[20,'.'],[24,'J'],[37,'.'],[39,'J'],[60,'.'],[70,'J'],[101,'.'],[125,'S']],137)
 assert.equal(path.landings.at(-1),2682)
 assert.equal(g.s.discover.windward.home,5)
 const back=visit(g.s.discover.windward)
 assert.equal(back.s.p.x,1290)
 assert.equal(back.s.p.y,2760)
})

test('the refuge midway through the thin ice leaves the final two hooks in reach',()=>{
 const g=visit({home:7},true)
 Object.assign(g.s.p,{x:918,y:1788})
 const path=play(g,[[0,'LJ'],[12,'.'],[14,'J'],[29,'.'],[44,'J'],[70,'.'],[100,'S']],124)
 assert.deepEqual(path.hooks,[7,8])
 assert.equal(g.look().home,8)
 assert.equal(g.look().falls,0)
})

test('the tram wire clears both shelves while the slide is running',()=>{
 const g=visit(),tick=g.tick,landings=[]
 let last
 g.tick=()=>{
  tick()
  const a=g.look()
  if(a.mode==='ground'&&last!=='ground'&&a.y<=802)landings.push(a.y)
  last=a.mode
 }
 climb(g,name=>{if(name==='wire')assert.equal(g.look().awake,true)},true)
 assert.deepEqual(landings,[800,640])
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.windward.topped,true)
})

test('throw off the frost on the upswing, or recover a short throw on the last shelf',()=>{
 for(const hz of [30,60,120])for(const short of [false,true]){
  const g=visit(null,false,hz)
  Object.assign(g.s.p,{x:1340,y:800})
  const tail=short?[[44,'.'],[93,'J'],[105,'.'],[109,'J'],[143,'.']]:[[52,'.'],[68,'J'],[114,'.']]
  const path=play(g,[[0,'L'],[6,'J'],[16,'.'],[20,'J'],...tail],short?201:160,hz)
  assert.deepEqual(path.hooks,[13,10])
  assert.deepEqual(path.landings,short?[800,802,640]:[800,640])
 }
})

test('an early release leaves him on the final wall, exposed to the slide',()=>{
 const g=visit()
 assert.throws(()=>climb(g,n=>{if(n==='M5')throw 'stop'}),e=>e==='stop')
 const path=play(g,[[0,'L'],[12,'J'],[22,'.'],[26,'J'],[58,'.'],[74,'J'],[104,'.']],180)
 assert.deepEqual(path.hooks,[13,10])
 assert.equal(g.look().mode,'wall')
 for(let i=0;i<24;i++)g.tick()
 assert.equal(g.look().mode,'tug')
 g.dirs(0)
 for(let i=0;i<60;i++)g.tick()
 assert.equal(g.look().falls,1)
 assert.equal(g.look().home,9)
 assert.equal(g.look().mode,'ground')
 assert.equal(g.look().awake,false)
})

module.exports={visit,climb}
