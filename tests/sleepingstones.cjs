// node --test tests/sleepingstones.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'sleepingstones',p:{x:170,y:6850},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{sleepingstones:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 let touch
 world.window.Windward={pad:controls=>{touch=controls;return null}}
 for(const f of ['climb','sleepingstones']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8').replace(/lamps:\[[\d,]+\]/,m=>every?'lamps:camps.map((c,i)=>i)':m),world);world.Climb=window.Climb}
 const room=Discover.rooms.sleepingstones,W=window.Sleepingstones;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=(dt=1/60)=>{v.t+=dt;room.traverse(s,v,api,dt,held)}
 return {s,W,dirs,tick,touch,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button, listening for the beat.
function climb(g,log=()=>{},high=false){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=900)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t)}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const ledge=i=>W.ledges[i],palm=i=>W.palms[i],steer=(x,m=7)=>dirs(p.x<x-m?1:p.x>x+m?-1:0)
 const jumpAt=(x,d,when=()=>true)=>{release();until(()=>Math.abs(p.x-(x-d*46))<9&&when(),()=>steer(x-d*46));dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const land=(q,x)=>{until(onto(q),()=>steer(typeof x==='function'?x():x));release();dirs(0)}
 // Take hold of a rune, and let go of it when the moment comes.
 const hang=(i,x)=>until(()=>look().rune?.i===i,()=>{if(!look().holding&&look().mode==='air')W.press();steer(x??W.runes[i].x)})
 const fling=when=>{until(()=>when(look().rune));release();tick()}
 if(high){
  // Jump from the first palm as it rises. The upper palm sails out
  // above the brow, putting the rune within reach before the ferry.
  dirs(1);until(()=>p.x>606);press();land(palm(0).surface,790)
  until(()=>palm(0).y<6728);dirs(1);press();land(palm(9).surface,1130);log('vault')
  until(()=>palm(9).x>1255);dirs(1);until(()=>p.x>1325);press();hang(0);log('caught')
  fling(r=>r.vy<-250&&r.y<6340);land(ledge(3),1290);log('thrown')
  return
 }
 jumpAt(606,1,()=>palm(0).y>6820);land(palm(0).surface,760);until(()=>palm(0).y<6665);log('first hand')
 dirs(1);until(()=>p.x>935);press();land(ledge(1),1000)
 jumpAt(1218,1,()=>palm(1).x<1372);land(palm(1).surface,()=>palm(1).x);until(()=>palm(1).x>1525,()=>steer(palm(1).x));dirs(1);until(()=>p.x>1598);press();land(ledge(2),1760);log('in time')
 until(()=>look().home===1);jumpAt(1672,-1,()=>W.runes[0].y>6400);hang(0);fling(r=>r.vy<-250&&r.y<6340);land(ledge(3),1290);until(()=>look().home===2,()=>steer(1200));log('thrown')
 jumpAt(1074,-1,()=>W.runes[1].x>900&&W.runes[1].vx>60);hang(1);fling(r=>r.vy<-150&&r.vx<0&&r.x<665);land(ledge(4),360);until(()=>look().home===3,()=>steer(300));log('swung')
 jumpAt(438,1,()=>W.breaths[0].out>.3&&look().beat%4<.5);land(ledge(5),1000);log('out')
 jumpAt(1073,1,()=>W.breaths[1].out<-.05&&look().beat%4>2);land(ledge(6),1560);log('in')
 until(()=>W.breaths[2].out>.2&&look().beat%2<.4,()=>steer(1560));press();until(()=>p.y<5445,()=>steer(1530),200);land(ledge(11),1300);until(()=>look().home===4,()=>steer(1270));log('up')
 // Under the fists behind the wave, and up from hand to hand
 const bar=(on,n=4)=>((look().beat-on)%n+n)%n
 jumpAt(1164,-1);land(ledge(12),940);until(()=>bar(0)>1&&bar(0)<1.2,()=>steer(920));dirs(-1);until(()=>look().home===5);until(()=>p.x<300);log('behind the wave')
 const caught=(i,x,n)=>{until(()=>look().mode==='ground'&&look().on===palm(i).surface,()=>steer(palm(i).x));until(()=>look().mode==='air',()=>steer(palm(i).x))}
 jumpAt(246,-1,()=>bar(0)>1&&bar(0)<2);caught(5);caught(6);caught(7);land(ledge(13),905);until(()=>look().home===6,()=>steer(905));log('caught')
 for(const f of W.fists.slice(3)){
   if(f===W.fists[5]){
    until(onto(ledge(15)),()=>steer(1310))
    until(()=>bar(0,2)>.37&&bar(0,2)<.7,()=>steer(1320))
    dirs(1);press();land(ledge(14),1500)
   }else{until(()=>bar(f.on,2)>.75&&bar(f.on,2)<1.1,()=>steer(f.x-84,3));dirs(1);until(()=>p.x>f.x+70)}
 }
 jumpAt(1666,1,()=>bar(0)>1&&bar(0)<2.6);caught(8);log('drummed out')
 hang(5);fling(r=>r.vx<0&&r.x<1500&&r.vy<-200);land(ledge(7),1300);until(()=>look().home===7,()=>steer(1270));log('over')
 jumpAt(1164,-1,()=>palm(2).y>3695&&bar(0,2)>.5&&bar(0,2)<1.2);land(palm(2).surface,()=>palm(2).x);until(()=>palm(2).y<3595&&palm(3).y>3560&&bar(0,1)>.5);dirs(-1);until(()=>p.x<952);press();land(palm(3).surface,()=>palm(3).x)
 until(()=>palm(3).y<3470&&palm(4).y>3420&&bar(0,1)>.5);dirs(-1);until(()=>p.x<742);press();land(palm(4).surface,()=>palm(4).x);until(()=>palm(4).y<3335&&W.runes[2].y>3060&&bar(0,1)>.5);dirs(-1);until(()=>p.x<532);press();tick();log('hand over hand');hang(2);fling(r=>r.vy<-250&&r.y<2980);hang(3);fling(r=>r.vx>430&&r.x>930);hang(4);fling(r=>r.vy<-200&&r.y<2760);land(ledge(9),1560);until(()=>look().home===8,()=>steer(1620));log('thrown across')
 jumpAt(1494,-1);land(W.old.surface,1090);log('shoulder')
 // Jump into a single sweep, stay low for the high ones and jump
 // straight up when the two hands come together.
 until(()=>W.old.done&&look().mode==='ground',()=>{
  const low=W.old.hands.find(h=>!h.high&&h.live&&(h.x-p.x)*-h.side<(h.clap?205:198)&&(h.x-p.x)*-h.side>0)
  if(look().mode==='ground'){release();if(low){press();dirs(low.clap?0:-low.side)}else steer(1090,12)}
  else if(look().vy>-60){release();steer(1090,12)}
 },3000);log('stood up')
 jumpAt(1272,1);land(ledge(10),1500);until(()=>look().home===9,()=>steer(1640));log('ridge');dirs(0)
}
const highRoad=(g,log)=>climb(g,log,true)
test('a running vault from the rising hand goes straight to the rune',()=>{
 const g=visit(),line=[]
 highRoad(g,()=>line.push(g.look().home))
 assert.deepEqual(line,[0,0,2]);assert.equal(g.look().falls,0)
})
test('the giants can be climbed in one go',()=>{
 const g=visit();climb(g)
 assert.equal(g.look().falls,0);assert.equal(g.s.discover.sleepingstones.topped,true)
 for(let i=0;i<300;i++)g.tick()
 g.dirs(1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['starhollow'])
})
test('a palm carries him, and lends him its speed when he jumps',()=>{
 const g=visit(),{look,tick,press,s,W}=g,p=W.palms[0]
 const jumpFrom=when=>{for(let i=0;i<600&&!when();i++)tick();Object.assign(look(),{mode:'ground',on:p.surface,x:p.x,y:p.y,vx:0,vy:0});s.p.x=p.x;s.p.y=p.y;tick();press();let top=p.y,from=s.p.y;for(let i=0;i<50;i++){tick();top=Math.min(top,s.p.y)}return from-top}
 const rising=jumpFrom(()=>p.vy<-300),still=jumpFrom(()=>Math.abs(p.vy)<1&&p.y>6820)
 assert.ok(rising>still+40,rising+' '+still)
})
test('swatted off the shoulder, he starts again and it lies down again',()=>{
 const g=visit({home:8},true),{look,tick,s,W}=g,o=W.old
 Object.assign(look(),{mode:'ground',on:o.surface,x:1090,y:o.y,vx:0,vy:0});s.p.x=1090;s.p.y=o.y
 for(let i=0;i<1600&&!look().falls;i++)tick()
 assert.equal(look().falls,1,'standing still is not enough')
 for(let i=0;i<120;i++)tick()
 assert.equal(o.awake,0);assert.equal(o.y,o.from);assert.equal(s.p.x,W.camps[8].x)
})
// Use the actual touch-pad callbacks at 30 fps. Stop near the middle and
// use only jump on the ride, taking the visible hand position as the cue.
function ride(g,mistake){
 const {touch,tick,look,W}=g,o=W.old,falls=look().falls
 let jumps=0,pairs=0
 touch.turn(-1)
 for(let i=0;i<900;i++){
  const a=look()
  if(a.falls>falls||o.done)break
  if(!o.awake){
   if(a.x<1494&&a.mode==='ground')touch.press()
  }else{
   if(a.x<1110)touch.turn(0)
   if(a.mode==='ground'){
    touch.release()
    const h=o.hands.find(h=>h.live&&h.q<0&&Math.abs(h.x-a.x)<194)
    if(h&&(!h.high||mistake==='high')&&(!h.clap||mistake!=='late')){
     if(h.clap)pairs++
     jumps++;touch.press()
    }
   }
  }
  tick(1/30)
 }
 return {jumps,pairs}
}
test('the high sweep catches a jump and a missed clap allows another try from the lantern',()=>{
 for(const [mistake,count] of [['high',3],['late',2]]){
  const g=visit({home:8}),result=ride(g,mistake)
  assert.equal(result.jumps,count);assert.equal(g.look().falls,1)
  for(let i=0;i<60;i++)g.tick()
  assert.equal(g.W.old.awake,0);assert.equal(g.look().home,8)
  assert.deepEqual(ride(g),{jumps:7,pairs:3})
  assert.equal(g.look().falls,1);assert.ok(g.W.old.done)
 }
})
test('a fist knocks him back the way he came, and between beats he can walk under it',()=>{
 const g=visit({home:6},true),{look,tick,s,W}=g,f=W.fists[3]
 const wait=(lo,hi)=>{for(let i=0;i<400;i++){const q=look().beat%2;if(q>lo&&q<hi)return;tick()}}
 const stand=()=>{Object.assign(look(),{mode:'ground',on:W.ledges[13],x:f.x,y:4330,vx:0,vy:0});s.p.x=f.x;s.p.y=4330}
 wait(1,1.2);stand();tick();assert.equal(look().mode,'ground')
 for(let i=0;i<80&&look().mode==='ground';i++)tick()
 assert.equal(look().mode,'air');assert.ok(look().vx<-300)
})
test('the split drum has a clean high jump as well as the lower pocket',()=>{
 const g=visit({home:6},true),{look,dirs,press,tick,W}=g
 dirs(1)
 for(let i=0;i<120&&look().x<1232;i++)tick()
 assert.equal(look().on,W.ledges[13])
 press();tick()
 for(let i=0;i<80&&look().mode==='air';i++)tick()
 assert.equal(look().on,W.ledges[14])
 assert.ok(!look().hurt)
})
test('a hand throws him on its beat, and again if he jumps just as it moves',()=>{
 for(const early of [false,true]){
  const g=visit({home:5},true),{look,tick,press,s,W}=g,p=W.palms[5]
  Object.assign(look(),{mode:'ground',on:p.surface,x:p.x,y:p.y,vx:0,vy:0});s.p.x=p.x;s.p.y=p.y
  let top=p.y
  for(let i=0;i<400;i++){if(early&&look().mode==='ground'&&look().beat%4<.1&&look().beat>1)press();tick();top=Math.min(top,s.p.y);if(top<5100&&look().vy>0)break}
  assert.ok(top<4990,early+' '+top)
 }
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb,highRoad}
