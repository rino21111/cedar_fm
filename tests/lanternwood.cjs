// node --test tests/lanternwood.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(saved){
 const noop=()=>{},held=new Set(),window={},Discover={add(p){Object.assign(this,p)}}
 const s={room:'lanternwood',p:{x:170,y:3017},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{lanternwood:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],api={fx:noop,save:noop,toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Windward:{pad:()=>null},Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 world.window.Windward=world.Windward
 for(const f of ['climb','lanternwood']){runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8'),world);world.Climb=window.Climb}
 const room=Discover.rooms.lanternwood,W=window.Lanternwood;W.enter(s,api,null)
 const dirs=d=>{held.delete('arrowleft');held.delete('arrowright');if(d)held.add(d<0?'arrowleft':'arrowright')}
 const tick=()=>{v.t+=1/60;room.traverse(s,v,api,1/60,held)}
 return {s,W,dirs,tick,exits,look:()=>W.look(s),press:W.press,release:W.release}
}
// Plays the way a person would, with the arrows and one button.
function climb(g,log=()=>{}){
 const {s,W,dirs,tick,look,press,release}=g,p=s.p
 const until=(t,f=()=>{},n=700)=>{for(let i=0;i<n;i++){if(t())return true;if(look().mode==='tug')throw Error('fell home '+look().home+' '+Math.round(p.x)+','+Math.round(p.y));f();tick()}throw Error('stuck home '+look().home+' '+look().mode+' '+Math.round(p.x)+','+Math.round(p.y)+' '+t)}
 const onto=q=>()=>look().mode==='ground'&&look().on===q
 const bough=i=>W.paths.find(q=>q.bough?.i===i),grown=i=>W.grown[i].surface
 const jumpAt=(x,d)=>{release();dirs(d);until(()=>look().mode==='ground'&&(d>0?p.x>x:p.x<x));press()}
 const steer=x=>dirs(p.x<x-7?1:p.x>x+7?-1:0)
 const ride=(i,x,top)=>{until(()=>look().seed?.i===i,()=>steer(W.seeds[i].x));until(()=>look().seed?.i!==i||p.y<top,()=>steer(x))}
 jumpAt(612,1);until(()=>look().mode==='ground');log('pool')
 dirs(1);until(()=>p.x>1150);press();until(()=>p.y<2790,()=>steer(1440));release();until(onto(bough(0)),()=>steer(1440));log('bough')
 dirs(1);until(()=>look().home===1);jumpAt(1385,-1);ride(0,1100,2470);release();until(onto(bough(1)),()=>steer(1110));log('great tree')
 jumpAt(1052,-1);until(onto(bough(2)),()=>dirs(-1));release()
 jumpAt(494,-1);ride(1,262,0);ride(2,262,1950);release();until(onto(bough(3)),()=>steer(262));log('left tree')
 steer(240);until(()=>Math.abs(p.x-240)<20,()=>steer(240));dirs(-1);press();tick()
 until(()=>look().mode==='wall',()=>dirs(-1));until(()=>look().mode==='ground'&&p.y<1720,()=>{if(look().mode==='wall'){dirs(0);if(look().wallTime>.05){release();press()}}else dirs(p.y<1690?(p.x<390?1:-1):0)},900);log('snag')
 jumpAt(436,1);ride(3,860,1350);release();until(()=>look().vy<-600,()=>steer(856));until(onto(bough(4)),()=>steer(1110));log('high bough')
 jumpAt(1190,1);ride(4,1400,1060);release();until(onto(bough(5)),()=>steer(1450));log('hart')
 dirs(1);until(()=>look().home===5);dirs(-1)
 const hop=(i,x)=>{const q=W.grown[i],d=Math.sign((q.l+q.r)/2-p.x);until(()=>q.on>.6,()=>{const h=look().on;steer(d<0?Math.max(h.l+22,1360*(i===0)):h.r-22)});jumpAt(x,d);until(onto(q.surface),()=>steer((q.l+q.r)/2));release();log('grown '+i)}
 hop(0,1360);hop(1,1090);hop(2,796);hop(3,576);hop(4,464);hop(5,622);hop(6,858)
 until(()=>look().home===6,()=>steer(p.y>330?1230:1500),1500);log('top');dirs(0)
}
test('the wood can be climbed in one go, after the hart',()=>{
 const g=visit(),seen=[]
 climb(g,n=>seen.push(n))
 assert.equal(g.look().falls,0)
 assert.equal(g.s.discover.lanternwood.topped,true)
 for(let i=0;i<360;i++)g.tick()
 g.dirs(1);for(let i=0;i<400&&!g.exits.length;i++)g.tick()
 assert.deepEqual(g.exits,['weepingstair'])
})
test('a fall brings him gently back to the last lantern, and the hart waits',()=>{
 const g=visit({home:5}),{look,tick,dirs}=g
 dirs(-1);for(let i=0;i<900&&!look().falls;i++)tick()
 assert.equal(look().falls,1);dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(look().mode,'ground');assert.equal(g.s.p.x,g.W.camps[5].x)
 assert.ok(g.W.grown.slice(2).every(q=>!q.on))
})
test('a seed goes out, then lights again where it hung',()=>{
 const g=visit({home:1}),{look,tick,dirs,press,s,W}=g
 dirs(-1);for(let i=0;i<300&&s.p.x>1385;i++)tick()
 press();for(let i=0;i<90&&look().mode!=='drift';i++)tick()
 assert.equal(look().mode,'drift');dirs(0)
 for(let i=0;i<130;i++)tick()
 assert.notEqual(look().mode,'drift');assert.ok(W.seeds[0].out>0)
 for(let i=0;i<120;i++)tick()
 assert.equal(W.seeds[0].out,0)
})
test('what grows under the hart does not stay',()=>{
 const g=visit({home:5}),{look,tick,W}=g
 g.dirs(-1);for(let i=0;i<400&&g.s.p.x>1370;i++)tick()
 g.dirs(0);for(let i=0;i<90;i++)tick()
 assert.equal(W.grown[0].on,1)
 W.grown[0].touched=0;for(let i=0;i<240;i++)tick()
 assert.equal(W.grown[0].on,0)
})
test('an unknown saved lantern starts at the bottom',()=>{assert.equal(visit({home:44}).look().home,0)})
test('every painting it asks for is in the folder',{skip:!existsSync(join(__dirname,'../js/lanternwood-scene.js'))},()=>{
 const src=readFileSync(join(__dirname,'../js/lanternwood-scene.js'),'utf8')
 for(const [,f] of src.match(/files=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g))assert.ok(existsSync(join(__dirname,`../assets/lanternwood-${f}.webp`)),f)
})
if(process.argv.includes('--log'))climb(visit(),console.log)
module.exports={visit,climb}
