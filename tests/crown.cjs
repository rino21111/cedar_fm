// node --test tests/crown.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// `every` lights a lantern on every ledge, so a test can begin at any of them.
function visit(saved,every,hz=60){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'crown',p:{x:170,y:6650},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{crown:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 world.window.Windward={pad:()=>null}
 for(const f of ['climb','crown']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8').replace(/lamps:\[[\d,]+\]/,m=>every?'lamps:camps.map((c,i)=>i)':m),world);world.Climb=window.Climb}
 const room=Discover.rooms.crown,W=window.Crown;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/hz;room.traverse(s,v,api,1/hz,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button.
function climb(g,log=()=>{},chain=false){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=900)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y))}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const ledge=i=>W.ledges[i],ribbon=i=>W.ribbons[i].surface,T=i=>W.things[i],steer=(x,m=7)=>dirs(p.x<x-m?1:p.x>x+m?-1:0)
 const jumpAt=(x,d,when=()=>true)=>{release();until(()=>d>0?p.x>=x-60:p.x<=x+60,()=>dirs(d));until(when,()=>steer(x-d*60));dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const land=(q,x)=>{until(onto(q),()=>steer(typeof x==='function'?x():x));release();dirs(0)}
 const up=q=>()=>{const r=W.ribbons[q],u=(look().clock+r.at)%(r.on+r.off);return u>.1&&u<r.on-1.4}
 // Hold near it until he has it
 const hang=(i,x)=>until(()=>look().hold===T(i)||look().line?.a===T(i),()=>{if(!look().holding&&look().mode!=='ground')W.press();steer(x??T(i).x)},240)
 const let_=(when=()=>true,f=()=>{})=>{until(when,f);release();tick()}
  jumpAt(428,1);land(ribbon(0),620);jumpAt(865,1);land(ledge(1),1230);until(()=>look().home===1);log('curl')
 jumpAt(1104,-1);hang(0);let_(()=>look().held>1.1,()=>dirs(-1));hang(1);let_(()=>look().held>.5,()=>steer(600));land(ribbon(3),600);log('seeds')
 jumpAt(446,-1);until(()=>look().mode==='ride',()=>{if(!look().holding&&look().mode==='air')press();steer(220)});until(()=>look().mode==='air',()=>dirs(p.y<5460?1:0));release();land(ledge(2),510);until(()=>look().home===2);log('curtain')
 const swingUp=(i,when)=>{hang(i);let_(()=>when(T(i)))}
 jumpAt(626,1,()=>T(2).x<700&&T(2).vx<40);swingUp(2,q=>q.vy<-150&&q.vx>0&&q.x>960);land(ribbon(4),1160);jumpAt(1284,1,()=>T(3).y>5000);swingUp(3,q=>q.vy<-400&&q.y<4900);land(ledge(3),1380);until(()=>look().home===3);log('hands')
 const star=(i,d,to)=>{hang(i);dirs(d);for(let k=0;k<10;k++)tick();until(()=>look().beam?.aim===to||to===undefined);release();tick()}
 jumpAt(1264,-1);star(4,-1,T(5));star(5,1,T(6));star(6,-1);land(ribbon(5),860);jumpAt(774,-1);land(ledge(4),600);until(()=>look().home===4);log('stars')
 jumpAt(444,-1);hang(7,290);let_(()=>look().vx>120&&look().vy<-330&&look().x>290,()=>dirs(look().vx<0?-1:1));hang(8,480);let_(()=>look().vx<-120&&look().vy<-300&&look().x<480,()=>dirs(look().vx<0?-1:1));hang(9,290);let_(()=>look().vx<-100&&look().vy<-300&&look().x<290,()=>dirs(look().vx<0?-1:1));land(ledge(8),120);until(()=>look().home===5);log('ice')
 // Off the tops of the swells
 const crest=(q,x)=>W.surface(x,W.ribbons[q].y-90,W.ribbons[q].y+90)
 const top=(q,to,n,d=1)=>{const r=W.ribbons[q];until(()=>look().mode==='ground'&&p.x>r.r-50&&p.y<r.y-r.amp*.6&&(to==null||crest(to,W.ribbons[to].l+30)>p.y-70),()=>steer(r.r-34));dirs(d);press()}
 jumpAt(226,1,()=>crest(11,360)>3510);land(ribbon(11),500);top(11,12);land(ribbon(12),1100);top(12);land(ledge(9),1700);until(()=>look().home===6);log('swells')
 // From one curtain to the next, when they lean together
 const into=i=>until(()=>look().curtain===W.curtains[i],()=>{if(!look().holding&&look().mode==='air')press();steer(W.curtains[i].x,20)})
 const over=(i,d)=>{until(()=>look().mode==='air',()=>steer(W.curtains[i].x+d*30,12));release()}
 jumpAt(1656,-1,()=>W.curtains[2].x<1610&&W.curtains[2].x>1585&&W.curtains[2].vx<0);into(2);over(2,-1);into(3);over(3,-1);into(4);over(4,-1)
 land(ribbon(13),680);jumpAt(580,-1,up(14));land(ribbon(14),420);jumpAt(346,-1);land(ledge(5),120);until(()=>look().home===7);log('swinging curtains')
 jumpAt(226,1);hang(10);let_(()=>look().held>.95,()=>dirs(1));until(()=>look().mode==='ride',()=>{if(!look().holding&&look().mode==='air')press();steer(660)});until(()=>look().mode==='air',()=>dirs(p.y<1385?1:0));release()
 // The hand may be at the far end of its swing. There is a ribbon to wait on.
 until(()=>look().hold===T(11),()=>{const m=look();if(m.mode==='ground'){release();steer(930,20);if(Math.abs(T(11).x-930)<70&&Math.abs(p.x-930)<30)press()}else{if(!m.holding)press();steer(m.vy>200&&Math.abs(T(11).x-p.x)>120?930:T(11).x)}});let_(()=>T(11).vy<-150&&T(11).vx>0&&T(11).x>1030);star(12,1);hang(13,1500);let_(()=>look().vx>200&&look().vy<-100,()=>dirs(look().vx>0?1:-1));land(ledge(6),1740);until(()=>look().home===8);log('all of them')
 jumpAt(1654,-1);for(const i of [6,7,9,10]){
  const q=W.ribbons[i]
  if(i===9&&chain){
   until(onto(q.surface));assert.ok(look().returning)
   release();dirs(-1);press();tick();assert.ok(look().vx< -450)
   break
  }
  land(q.surface,(q.l+q.r)/2);jumpAt(q.l+(i===7?27:12),-1)
 }
 land(ledge(7),250);until(()=>look().home===9,()=>steer(215));log('peak');dirs(0)
}
test('the crown can be climbed in one go',()=>{
 const g=visit();climb(g)
 assert.equal(g.look().falls,0);assert.equal(g.s.discover.crown.topped,true)
 for(let i=0;i<300;i++)g.tick()
 g.dirs(-1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['crest'])
})
test('the high finish connects to the rest of the climb on a fresh save',()=>{
 const g=visit()
 climb(g,undefined,true)
 assert.equal(g.look().falls,0)
 assert.ok(g.s.discover.crown.topped)
})
test('the sun puts out the last ribbons, and standing about is a fall',()=>{
 const g=visit({home:8},true),{look,tick,s,W}=g,q=W.ribbons[6]
 Object.assign(look(),{mode:'ground',on:q.surface,x:1450,y:q.y,vx:0,vy:0});s.p.x=1450;s.p.y=q.y
 let n=0;while(!look().falls&&n<400){tick();n++}
 assert.ok(n>60&&n<240,n+' frames');for(let i=0;i<90;i++)tick()
 assert.equal(look().sun,0);assert.equal(W.ribbons[6].live,1);assert.equal(s.p.x,W.camps[8].x)
})
test('the station and tram restore an unfinished lantern, climbing from below starts at the first',()=>{
 for(const [from,home] of [['station',2],['summit',2],['crest',2],['windward',0]]){const g=visit({home:2},true);g.W.enter(g.s,{fx(){},save(){},toast(){},go(){}},from);assert.equal(g.look().home,home)}
})

// Walk the curl in real time, with controls read once per frame. Vary
// the approach and the takeoff point, including a run straight off the tip.
function cross({sunrise=false,launch,hz=60,delay=0,chain}){
 const g=visit(sunrise?{home:8}:undefined,true,hz),{look,press,release,tick,dirs}=g
 const route=[]
 for(let i=0;i<delay;i++)tick()
 for(let i=0;i<hz*7;i++){
  const a=look(),q=a.on?.ribbon
  if(a.falls)return route.concat('fall')
  dirs(sunrise||route.includes(2)?-1:1)
  if(a.mode==='ground'){
   const on=q??'rock'+a.home
   if(route.at(-1)!==on)route.push(on)
   if(!sunrise&&a.home===1||sunrise&&a.home===9)return route
   if(q!==9||chain!=='buffer')release()
   if(!sunrise&&a.home===0&&q==null&&a.x>420||
      q===0&&a.x>=launch||q===1&&a.x>=1220||q===2&&a.x<1390&&a.vx<-220||
      sunrise&&q==null&&a.x<1660||q===6&&a.x<1365||
      q===7&&a.x<=launch||q===8&&a.x<956||q===9&&a.x<697||q===10&&a.x<475)press()
  }
  // A buffered jump can land and launch within the same display frame.
  if(chain&&a.vx< -450&&route.at(-1)!=='spring')route.push('spring')
  if(chain&&route.at(-1)===7&&a.mode==='air'&&a.vy>0){
   if(a.holding&&a.y<693)release()
   if(chain==='buffer'&&!a.holding&&a.y>=698)press()
  }
  if(chain&&q===9&&a.returning&&a.landed<.14){
   if(chain==='landing'||chain==='late'&&a.landed>.07)press()
  }
  tick()
 }
 return route.concat('timeout')
}
test('the first curl can clear the ravine, and the lower current carries an unassisted run-off',()=>{
 for(const hz of [30,60,120]){
  for(const launch of [858,890,907])assert.deepEqual(cross({launch,hz,delay:hz/2}),['rock0',0,'rock1'])
  assert.deepEqual(cross({launch:Infinity,hz}),['rock0',0,1,2,'rock1'])
 }
})
test('at dawn, ride the reverse curl or take the short step before the light reaches it',()=>{
 for(const hz of [30,60,120]){
  for(const launch of [1096,1115,1128])assert.deepEqual(cross({sunrise:true,launch,hz}),['rock8',6,7,9,10,'rock9'])
  assert.deepEqual(cross({sunrise:true,launch:1190,hz}),['rock8',6,7,8,9,10,'rock9'])
 }
})

test('carry the gold curl straight to the summit on a buffered or fresh jump',()=>{
 for(const hz of [30,60,120])for(const chain of ['landing','buffer','late']){
  const route=cross({sunrise:true,launch:1115,hz,chain})
  assert.deepEqual(route.filter(q=>q!==9),['rock8',6,7,'spring','rock9'],chain+' at '+hz)
 }
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb}
