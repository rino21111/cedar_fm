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
 for(const f of ['climb',id]){
  runInNewContext(readFileSync(join(__dirname,'../../js/'+f+'.js'),'utf8'),world)
  world.Climb=window.Climb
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
  for(let i=0;i<160;i++){
   tick(steer(x))
   if(i>=9&&(a.mode==='ground'||a.mode==='hang'))break
  }
  // Broad ledge catches automatically pull up on a held button.
  if(!crack&&a.mode==='hang')for(let i=0;i<60&&a.mode!=='ground';i++)tick()
  release()
  wait(16)
  assert.equal(a.falls,0,'fell jumping to '+name)
  assert.equal(a.mode,crack?'hang':'ground',name)
  if(crack)assert.equal(a.pose.l,crack.l,name)
  else assert.equal(a.on?.name,name)
 }
 return {s,W,a,trace,exits,saves,tick,wait,move,jump,press,release}
}
module.exports={visit}
