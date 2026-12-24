// node --test tests/starhollow.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'starhollow',p:{x:170,y:7750},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{starhollow:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 let pad
 world.window.Windward={pad:controls=>{pad=controls;return null}}
 for(const f of ['climb','starhollow']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8').replace(/lamps:\[[\d,]+\]/,m=>every?'lamps:camps.map((c,i)=>i)':m),world);world.Climb=window.Climb}
 const room=Discover.rooms.starhollow,W=window.Starhollow;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 return {s,W,dirs,tick,exits,pad,viewY:room.viewY,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button.
function climb(g,log=()=>{},high=false,relay=false){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=900)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y))}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const ledge=i=>W.ledges[i],stone=i=>W.crystals[i].surface,steer=(x,m=7)=>dirs(p.x<x-m?1:p.x>x+m?-1:0)
 const jumpAt=(x,d,when=()=>true)=>{release();until(()=>d>0?p.x>=x-60:p.x<=x+60,()=>dirs(d));until(when,()=>dirs(0));dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const land=(q,x)=>{until(onto(q),()=>steer(x));release();dirs(0)}
 // Up at the top of the jump, the lamp comes up. Let go when it points at the right thing.
 const beam=(d,want=()=>true)=>{until(()=>look().mode==='air'&&look().vy>-90);release();tick();press();until(()=>look().mode==='aim');dirs(d);for(let i=0;i<10;i++)tick();until(()=>want(look().lamp));release();tick()}
 const at=q=>l=>l.aim===q
 if(high){
  jumpAt(504,1)
  for(const m of W.motes.slice(9)){
   beam(1,at(m));until(()=>look().charge&&look().mode==='air');log('caught')
  }
  beam(1,at(ledge(2)));land(ledge(2),1790);log('light bridge')
  return
 }
 jumpAt(506,1);land(stone(0),690);jumpAt(750,1);land(stone(1),910);jumpAt(962,1);land(stone(2),1150);jumpAt(1210,1);land(ledge(1),1400);until(()=>look().home===1);log('lit')
 jumpAt(1530,1);beam(0);land(ledge(2),1800);until(()=>look().home===2);log('leapt')
 jumpAt(1668,-1);beam(-1,at(W.crystals[3]));land(stone(3),1400)
 jumpAt(1354,-1);beam(-1,at(W.crystals[4]));land(stone(4),1090)
 jumpAt(1136,1);beam(0,at(W.crystals[5]));land(stone(5),1330)
 jumpAt(1284,-1);beam(-1);land(ledge(3),1000);until(()=>look().home===3);log('there and back')
 jumpAt(866,-1);beam(-1,at(W.motes[0]));until(()=>look().charge&&look().mode==='air');beam(-1,at(W.motes[1]));until(()=>look().charge&&look().mode==='air')
 beam(1,at(W.motes[2]));until(()=>look().charge&&look().mode==='air');beam(-1);land(ledge(12),250);until(()=>look().home===4);log('star to star')
 // Off the edge at nothing. It is there by the time he comes down.
 const shade=i=>W.shades[i].surface
 jumpAt(436,1);land(shade(0),630);jumpAt(690,1);land(shade(1),899);jumpAt(954,1);land(shade(2),1120);jumpAt(1166,1);land(shade(3),1355);jumpAt(1416,1);land(ledge(13),1700);until(()=>look().home===5);log('black stones')
 jumpAt(1546,-1);land(shade(4),1325);jumpAt(1284,-1);land(stone(16),1095);jumpAt(1136,1);land(shade(5),1300);jumpAt(1336,1);land(stone(17),1500);jumpAt(1536,1);land(ledge(14),1780);until(()=>look().home===6);log('both kinds')
 jumpAt(1654,-1,()=>Math.cos(look().clock/3.4*Math.PI*2)>.3);for(const i of [5,6,7]){beam(-1,at(W.motes[i]));until(()=>look().charge&&look().mode==='air')}
 beam(-1,at(W.motes[8]));until(()=>look().charge&&look().mode==='air');beam(-1);land(ledge(4),250);until(()=>look().home===7);log('wheels')
 jumpAt(434,1);beam(1,at(W.prisms[0]));land(ledge(5),1060);log('bent')
 if(relay){
  jumpAt(1186,1,()=>{const q=W.prisms[1];return q.out<2.2&&q.out>2.1&&Math.cos(look().clock/5.4*Math.PI*2)<0})
  beam(1,l=>l.aim===W.prisms[1]&&l.path.length===4&&W.prisms[1].out<1.24)
  land(stone(7),1580);log('double refraction')
 }else{
  jumpAt(1186,1,()=>{const q=W.prisms[1];return q.out<1.35&&q.out>1.2&&Math.cos(look().clock/5.4*Math.PI*2)<0});beam(1,l=>l.aim===W.prisms[1]&&W.prisms[1].out<.86);land(ledge(6),1700);until(()=>look().home===8);log('bent on purpose')
  jumpAt(1576,-1);beam(-1,at(W.crystals[6]));land(stone(6),1330)
  jumpAt(1376,1);beam(1,at(W.crystals[7]));land(stone(7),1580)
 }
 jumpAt(1534,-1);beam(-1,at(W.crystals[8]));land(stone(8),1270)
 jumpAt(1224,-1);beam(-1);land(ledge(7),980);until(()=>look().home===9);log('past the bats')
 jumpAt(776,-1);beam(-1,at(W.prisms[2]));land(ledge(8),1100);until(()=>look().home===10);log('round three corners')
 jumpAt(1226,1);beam(1,at(W.motes[3]));until(()=>look().charge&&look().mode==='air');beam(0,at(W.motes[4]));until(()=>look().charge&&look().mode==='air');beam(p.x>1590?-1:0,at(ledge(11)));land(ledge(11),1510)
 jumpAt(1464,-1,()=>{const q=W.prisms[5];return q.out>2.25&&q.out<2.45&&Math.cos(look().clock/4.6*Math.PI*2)>0});beam(-1,l=>l.aim===W.prisms[5]&&W.prisms[5].out>2.6);land(ledge(9),930);until(()=>look().home===11);log('moving stars')
 until(()=>look().pup.out,()=>steer(860));dirs(0);log('dark')
 for(let i=0;i<8;i++){
  const q=W.stones[i],on=look().on;until(()=>look().pup.at===i&&!look().pup.from);const d=q.x>p.x?1:-1
  jumpAt(d>0?on.r-10:on.l+10,d);land(q.last?ledge(10):q.surface,q.x)
 }
 until(()=>look().home===12,()=>steer(1740));log('stars');dirs(0)
}
const highRoad=(g,log)=>climb(g,log,true)
test('three linked leaps take the high road above the crystal bridge',()=>{
 const g=visit(),line=[]
 highRoad(g,()=>line.push(g.look().home))
 assert.deepEqual(line,[0,0,0,2]);assert.equal(g.look().falls,0)
})
test('a timed double bend skips the lower bat ledge and rejoins the climb',()=>{
 const g=visit()
 climb(g,undefined,false,true)
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.starhollow.topped,true)
})
test('timing the glint on the touch pad earns the high step and the release follows the preview',()=>{
 const trial=delay=>{
  const {tick,pad,look,W,viewY}=visit({home:7}),p=W.prisms[1]
  const until=f=>{for(let i=0;i<400&&!f();i++)tick();assert.ok(f())}
  const aim=()=>{
   pad.press();tick();until(()=>look().vy>-90)
   pad.release();tick();pad.press();until(()=>look().mode==='aim')
  }
  pad.turn(1);until(()=>look().x>=434);aim()
  until(()=>look().lamp.aim===W.prisms[0]);pad.release()
  until(()=>look().on===W.ledges[5])
  pad.turn(0);until(()=>p.out>2.1&&p.out<2.2&&Math.cos(look().clock/p.time*Math.PI*2)<0)
  pad.turn(1);until(()=>look().x>=1186);aim()
  until(()=>look().lamp.aim===p&&p.out<1.4)
  for(let i=0;i<delay;i++)tick()
  const expected=look().lamp.path.length,top=viewY()
  assert.ok(W.prisms[6].y-top>32,'the upper facet should be in view before release')
  assert.equal(!!p.next,expected===4)
  pad.release();tick();assert.equal(look().lamp.path.length,expected)
  until(()=>!!look().on||look().falls)
  assert.equal(look().falls,0)
  assert.equal(look().on,expected===4?W.crystals[7].surface:W.ledges[6])
  return expected
 }
 // Same run-up, holding right the whole way. Both sides of the brief
 // alignment land on the shelf, including a one-frame miss.
 const shots=Array.from({length:20},(_,i)=>trial(i))
 const start=shots.indexOf(4),end=shots.lastIndexOf(4)
 assert.ok(start>0&&end<shots.length-1&&end-start>=9)
 assert.ok(shots.slice(start,end+1).every(n=>n===4))
})
test('the hollow can be crossed in one go',()=>{
 const g=visit();climb(g)
 assert.equal(g.look().falls,0);assert.equal(g.s.discover.starhollow.topped,true)
 for(let i=0;i<300;i++)g.tick()
 g.dirs(1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['saddle'])
})
test('crystal holds him while it is lit, and not much longer',()=>{
 const g=visit(),{look,tick,s,W}=g,c=W.crystals[1]
 assert.equal(W.surface(c.x,c.y-20,c.y+20),null,'nothing there in the dark')
 c.light=2;Object.assign(look(),{mode:'ground',on:c.surface,x:c.r-6,y:c.y,face:1});s.p.x=c.r-6;s.p.y=c.y
 let n=0;while(look().mode==='ground'&&n<400){tick();n++}
 assert.ok(n>90&&n<130,n+' frames');assert.equal(look().falls,0)
})
test('light that rests on bats brings them out, and they take the lamp with them',()=>{
 const g=visit({home:8},true),{look,tick,s,W}=g,b=W.bats[0]
 const hold=()=>{Object.assign(look(),{mode:'aim',x:b.hx-160,y:b.hy+127,face:1,vx:0,vy:0,charge:0});s.p.x=b.hx-160;s.p.y=b.hy+127}
 hold();W.press();for(let i=0;i<60&&!b.fly;i++)tick();assert.ok(b.fly>0)
 let out=false;for(let i=0;i<240&&!out;i++){tick();out=look().lamp.dead>0}
 assert.ok(out)
})
test('he can pause in the dark while the dog bounds ahead, then the old step fades',()=>{
 const {W,look,dirs,tick,press,release}=visit({home:11})
 const until=cond=>{for(let i=0;i<220&&!cond();i++)tick();assert.ok(cond())}
 const wait=()=>{for(let i=0;i<175;i++)tick()}
 const [a,b]=W.stones
 dirs(-1);until(()=>look().x<860);dirs(0)
 until(()=>look().pup.at===0&&!look().pup.from)
 dirs(-1);until(()=>look().x<770);press();until(()=>look().x<a.x+17)
 dirs(0);until(()=>look().on===a.surface);release();wait()
 assert.equal(look().pup.at,1)
 assert.equal(look().on,a.surface)
 assert.ok(a.light>0&&b.light>0)
 dirs(-1);until(()=>look().x<a.l+12);press();until(()=>look().x<b.x+17)
 dirs(0);until(()=>look().on===b.surface);release();wait()
 assert.equal(a.light,0)
 assert.equal(look().on,b.surface)
 assert.equal(look().falls,0)
})
test('a black stone is gone while he looks at it, and back by the time he lands',()=>{
 const g=visit({home:4},true),{look,tick,s,W}=g,c=W.shades[0]
 const face=(x,d)=>{Object.assign(s.p,{x,y:5700});Object.assign(look(),{x,y:5700,mode:'ground',on:W.ledges[12],face:d,vx:0,vy:0});for(let i=0;i<40;i++)tick()}
 face(430,1);assert.ok(c.shut>0);assert.equal(W.surface(c.x,c.y-20,c.y+20),null)
 face(430,-1);assert.equal(c.shut,0);assert.ok(W.surface(c.x,c.y-20,c.y+20)!=null)
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb,highRoad}
