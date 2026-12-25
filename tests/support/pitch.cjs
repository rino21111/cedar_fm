const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Drive the room through its normal hold, release and steering controls.
// One route uses the touch pad and the other uses the keyboard.
function visit(id,saved,touch=false,hz=60){
 const trace=[]
 let pad
 const noop=()=>{},held=new Set(),window={Windward:{pad(actions){pad=actions}}},Discover={add(p){Object.assign(this,p)}}
 const s={room:id,p:{},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{[id]:saved}:{},calm:false,muted:true}
 const v={t:0},exits=[],saves=[],api={fx:noop,save(){saves.push(s.discover[id].home)},toast:noop,go(i){exits.push(i);s.room=i}}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:touch}),document:{hidden:false}}
 window.MountainPad=window.Windward.pad
 for(const f of ['climb','mountain-ground',id]){
  runInNewContext(readFileSync(join(__dirname,'../../js/'+f+'.js'),'utf8'),world)
  world.Climb=window.Climb;world.MountainGround=window.MountainGround
 }
 const room=Discover.rooms[id],W=window[id[0].toUpperCase()+id.slice(1)]
 W.enter(s,api,null)
 const a=W.look(),controls=touch?pad:W
 let edges=''
 function press(){edges+='p';controls.press()}
 function release(){edges+='r';controls.release()}
 function tick(dir=0,down=false){
  held.clear()
  if(touch)pad.turn(dir)
  else if(dir)held.add(dir<0?'arrowleft':'arrowright')
  if(down)held.add('arrowdown')
  v.t+=1/hz;room.traverse(s,v,api,1/hz,held)
  trace.push([dir,edges,a.x,a.y,a.mode]);edges=''
 }
 const wait=n=>{for(let i=0;i<n;i++)tick()}
 const steer=x=>a.x<x-6?1:a.x>x+6?-1:0
 function move(x){
  for(let i=0;i<195;i++){
   if(Math.abs(a.x-x)<=7&&Math.abs(a.vx)<=38)return
   tick(steer(x))
  }
  assert.fail('Cannot move to '+x+' from '+a.x+' in '+a.mode)
 }
 function jump(x,name){
  const crack=W.seams.find(p=>p.name===name)
  press()
  const bough=W.paths.find(p=>p.name===name)?.kind==='bough'
  for(let i=0;i<160;i++){
   tick(steer(x))
   // Lift the thumb before the boots meet a bough, or it throws him on.
   if(bough&&a.vy>150)release()
   if(i>=9&&(a.mode==='ground'||a.mode==='hang'))break
  }
  // Broad ledge catches automatically pull up on a held button.
  if(bough&&a.mode==='hang')press()
  if(!crack&&a.mode==='hang')for(let i=0;i<60&&a.mode!=='ground';i++)tick()
  release()
  wait(Math.ceil(16*hz/60))
  assert.equal(a.falls,0,'fell jumping to '+name)
  assert.equal(a.mode,crack?'hang':'ground',name)
  if(crack)assert.equal(a.pose.l,crack.l,name)
  else assert.equal(a.on?.name,name)
 }
 // Hop on the spot with the button down until the bough throws him hard
 // enough, then go with it.
 function spring(x,name,power=800){
  const bough=a.on,{l,r}=bough
  assert.equal(bough?.kind,'bough')
  press()
  for(let i=0;i<260&&!(a.mode==='air'&&a.vy<=-power);i++)tick(steer((l+r)/2))
  assert.ok(a.vy<=-power,'no throw off '+bough.name)
  for(let i=0;i<130&&!(a.on?.name===name&&a.mode==='ground');i++)tick(steer(x))
  release()
  assert.equal(a.falls,0,'fell from '+bough.name)
  assert.equal(a.on?.name,name)
  wait(12)
 }
 // Stand on the near end until the slab has settled, then run up it.
 function tip(d,x,name,time=.72,back=12){
  const p=a.on
  assert.equal(p?.kind,'rock')
  move(d>0?p.l+22:p.r-22)
  for(const t=a.clock;a.clock<t+time;)tick()
  for(let i=0;i<90&&(d>0?a.x<p.r-back:a.x>p.l+back);i++)tick(d)
  jump(x,name)
 }
 // Let the clock run until the mountain gives him an opening.
 function until(open,limit=600){
  for(let i=0;i<limit;i++){if(open())return;tick()}
  assert.fail('no opening from '+a.on?.name)
 }
 // Watch a slide until it leaves a gap at this height, some time from now
 // and for long enough. A player learns the same thing by looking.
 function gap(i,y,from,to){
  const z=W.ground.slides[i],{pour,stones}=window.MountainGround
  until(()=>{
   for(let t=from;t<=to;t+=.05){
    const at=a.clock+t*1.12
    if(z.kind==='stone'){
     if(stones(z,at).some(s=>Math.abs(s.y-y)<s.r+34))return false
    }else{
     const f=pour(z,at)
     if(f.front>f.top&&f.top<y+14&&f.front>y-60)return false
    }
   }
   return true
  },900)
 }
 // A gust of the wanted kind, for at least this long from now.
 function gust(i,on,need){
  const z=W.ground.winds[i],{beat}=window.MountainGround
  until(()=>{const now=beat(z,a.clock+.05),end=beat(z,a.clock+need);return now.on===on&&end.on===on&&now.u<=end.u},900)
 }
 // Look a few kicks ahead in a cleft with falling stone, as a player does by
 // watching a round or two. Gives the wait on this wall, or null for none.
 function rhythm(top,depth=3){
  const {stones}=window.MountainGround
  const hit=(x,y,t)=>W.ground.slides.some(z=>z.kind==='stone'&&y>z.t-40&&
   stones(z,a.clock+t).some(s=>Math.abs(s.x-x)<s.r+13&&s.y+s.r>y-50&&s.y-s.r<y))
  // The far face, a little above, where the next foot will go.
  const face=(side,x,y)=>{
   const on=W.walls.filter(w=>w.t<y-70&&w.b>y-130).map(w=>side>0?w.l-11:w.r+11).filter(v=>(v-x)*side>40)
   return on.length?side>0?Math.min(...on):Math.max(...on):x+side*180
  }
  function plan(side,x,y,t,n){
   if(!n||y<top)return 0
   const far=face(-side,x,y),l=Math.min(x,far),r=Math.max(x,far)
   for(let w=.06;w<1.3;w+=.12){
    const at=y+(w>.22?(w-.22)*55:0)
    if(hit(side>0?r:l,at,t+w-.03)||hit(side>0?r:l,at,t+w-.09))return null
    let ok=true
    const T=(r-l)/345
    for(let u=0;u<=T+.05&&ok;u+=.04)ok=!hit(side>0?r-345*Math.min(u,T):l+345*Math.min(u,T),at-585*u+825*u*u,t+w+u)
    if(ok&&plan(-side,far,at-585*T+825*T*T,t+w+T,n-1)!=null)return w
   }
   return null
  }
  return plan(a.wall,a.x,a.y,0,depth)
 }
 return {s,W,a,trace,exits,saves,tick,wait,move,jump,spring,tip,until,gap,gust,rhythm,beat:z=>window.MountainGround.beat(z,a.clock),press,release}
}
module.exports={visit}
