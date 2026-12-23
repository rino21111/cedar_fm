// node --test tests/sleepingstones.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(saved){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'sleepingstones',p:{x:170,y:5150},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{sleepingstones:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 world.window.Windward={pad:()=>null}
 for(const f of ['climb','sleepingstones']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8'),world);world.Climb=window.Climb}
 const room=Discover.rooms.sleepingstones,W=window.Sleepingstones;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button, listening for the beat.
function climb(g,log=()=>{}){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=900)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t)}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const ledge=i=>W.ledges[i],palm=i=>W.palms[i],steer=(x,m=7)=>dirs(p.x<x-m?1:p.x>x+m?-1:0)
 const jumpAt=(x,d,when=()=>true)=>{release();until(()=>Math.abs(p.x-(x-d*46))<9&&when(),()=>steer(x-d*46));dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const land=(q,x)=>{until(onto(q),()=>steer(typeof x==='function'?x():x));release();dirs(0)}
 // Take hold of a rune, and let go of it when the moment comes.
 const hang=(i,x)=>until(()=>look().rune?.i===i,()=>{if(!look().holding&&look().mode==='air')W.press();steer(x??W.runes[i].x)})
 const fling=when=>{until(()=>when(look().rune));release();tick()}
 jumpAt(606,1,()=>palm(0).y>5120);land(palm(0).surface,800);until(()=>palm(0).y<4965);log('first hand')
 dirs(1);until(()=>p.x>872);press();land(ledge(1),1000)
 jumpAt(1218,1,()=>palm(1).x<1372);land(palm(1).surface,()=>palm(1).x);until(()=>palm(1).x>1525,()=>steer(palm(1).x));dirs(1);until(()=>p.x>1598);press();land(ledge(2),1760);log('in time')
 until(()=>look().home===1);jumpAt(1672,-1,()=>W.runes[0].y>4700);hang(0);fling(r=>r.vy<-250&&r.y<4640);land(ledge(3),1290);until(()=>look().home===2,()=>steer(1200));log('thrown')
 jumpAt(1074,-1,()=>W.runes[1].x>900&&W.runes[1].vx>60);hang(1);fling(r=>r.vy<-150&&r.vx<0&&r.x<665);land(ledge(4),360);until(()=>look().home===3,()=>steer(300));log('swung')
 jumpAt(438,1,()=>W.breaths[0].out>.3&&look().beat%4<.5);land(ledge(5),1000);log('out')
 jumpAt(1073,1,()=>W.breaths[1].out<-.05&&look().beat%4>2);land(ledge(6),1560);log('in')
 until(()=>W.breaths[2].out>.2&&look().beat%2<.4,()=>steer(1560));press();until(()=>p.y<3745,()=>steer(1530),200);land(ledge(7),1300);until(()=>look().home===4,()=>steer(1270));log('up')
 jumpAt(1164,-1,()=>palm(2).y>3680);land(palm(2).surface,1010);until(()=>palm(2).y<3595&&palm(3).y>3540);dirs(-1);until(()=>p.x<952);press();land(palm(3).surface,800)
 until(()=>palm(3).y<3475&&palm(4).y>3400);dirs(-1);until(()=>p.x<742);press();land(palm(4).surface,590);until(()=>palm(4).y<3335);dirs(-1);until(()=>p.x<532);press();tick();log('hand over hand');hang(2);fling(r=>r.vy<-250&&r.y<2980);hang(3);fling(r=>r.vx>430&&r.x>930);hang(4);fling(r=>r.vy<-200&&r.y<2760);land(ledge(9),1560);until(()=>look().home===5,()=>steer(1620));log('thrown across')
 jumpAt(1494,-1);land(W.old.surface,1090);log('shoulder')
 // It gets up. Its other hand comes over to see what is there.
 until(()=>W.old.done&&look().mode==='ground',()=>{
  const o=W.old,low=o.hands.find(h=>!h.high&&h.q>-.05&&(h.x-p.x)*-h.side<150&&(h.x-p.x)*-h.side>-20)
  if(look().mode==='ground'){release();if(low){press();dirs(-low.side)}else steer(1090,20)}else{if(look().vy>-60)release();const h=o.hands[0];steer(h&&!h.high?p.x-h.side*40:1090,20)}
 },3000);log('stood up')
 jumpAt(1272,1);land(ledge(10),1500);until(()=>look().home===6,()=>steer(1640));log('ridge');dirs(0)
}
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
 const rising=jumpFrom(()=>p.vy<-300),still=jumpFrom(()=>Math.abs(p.vy)<1&&p.y>5120)
 assert.ok(rising>still+40,rising+' '+still)
})
test('swatted off the shoulder, he starts again and it lies down again',()=>{
 const g=visit({home:5}),{look,tick,s,W}=g,o=W.old
 Object.assign(look(),{mode:'ground',on:o.surface,x:1090,y:o.y,vx:0,vy:0});s.p.x=1090;s.p.y=o.y
 for(let i=0;i<1600&&!look().falls;i++)tick()
 assert.equal(look().falls,1,'standing still is not enough')
 for(let i=0;i<120;i++)tick()
 assert.equal(o.awake,0);assert.equal(o.y,o.from);assert.equal(s.p.x,W.camps[5].x)
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb}
