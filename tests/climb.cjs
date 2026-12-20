// node --test tests/climb.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function visit(name,x,y,calm=false){
 const noop=()=>{},held=new Set(),sounds=[]
 const Discover={add(plugin){Object.assign(this,plugin)}}
 const nearby={trail:{cross:()=>[0]}}
 const s={room:name,gait:3,p:{x,y},dog:{},keys:{use:'e'},discover:{},calm}
 const v={t:0}
 const api={fx:id=>sounds.push(id),go:id=>s.exit=id,save:noop,caption:noop,toast:noop}
 runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),{
  Footwork:runInNewContext(readFileSync(join(__dirname,'../js/footwork.js'),'utf8')+'\nwindow.Footwork',{window:{}}),
  window:{},Discover,Alpine:{rooms:{crest:nearby,saddle:nearby}},
  Journal:{remember:noop},Sound:{},SceneRaster:{snap:n=>Math.round(n/.75)*.75},
  Path2D:class{lineTo(){} closePath(){}},
  document:{createElement:()=>({getContext:()=>({scale:noop})})}
 })
 const room=Discover.rooms[name]
 Discover.enter(s,api,'trail')
 function tick(frames=1){
  for(let i=0;i<frames&&!s.exit;i++){
   v.t+=1/60
   room.traverse(s,v,api,1/60,held)
  }
 }
 function key(dir){room.key('arrow'+dir,{},s,v,api)}
 // Camera travel changes the world point even for a stationary finger.
 function tap(x,y,pan=0){room.touch({x,y:y+pan},{x,y},s,v,api,{dx:0,dy:0})}
 function swipe(x,y,dx,dy){room.touch({x,y},{x,y},s,v,api,{dx,dy})}
 return {s,tick,key,tap,swipe,sounds}
}

test('the crystal tip targets its own floe and the dog keeps a separate landing spot',()=>{
 const {s,tick,key,tap,swipe,sounds}=visit('icefall',302,370)
 tap(425,384,72);tick(45)
 assert.equal(s.discover.iceStop.on,1)
 // Conversely, a swipe can end at the same world point after a pan.
 swipe(425,384,0,68);tick(45)
 assert.equal(s.discover.iceStop.on,14)
 tap(440,534);tick(45)
 assert.ok(s.discover.grottoEcho)
 assert.ok(s.dog.x<s.p.x-20)
 key('up');tick(45)
 key('up');tick(45)
 sounds.length=0
 key('left');tick(45)
 assert.equal(s.discover.iceStop.on,0)
 assert.deepEqual(sounds.filter(id=>id==='step'||id==='paw'),['paw','step'])
 key('up');tick(30)
 assert.equal(s.exit,'saddle')
 assert.ok(s.dog.x<s.p.x-20)
})

test('a moving camera does not turn the next grip or the summit blaze into a descent',()=>{
 const {s,tick,key,tap}=visit('crag',67,1342)
 tap(400,1284);tick(330)
 assert.deepEqual(Array.from(s.discover.prow.line),[0])
 tap(623,1090,-70);tick(70)
 assert.equal(s.discover.prow.line.at(-1),19)
 for(const dir of 'right up left left right left left left left up up right right right right up'.split(' ')){
  key(dir);tick(70)
 }
 assert.ok(s.discover.prow.top)
 tap(856,320,-70);tick(135)
 assert.equal(s.exit,'crest')
})

test('the return rope lands without a sideways snap in both motion settings',()=>{
 for(const calm of [false,true]){
  const {s,tick,tap}=visit('crag',867,73,calm)
  tap(710,133)
  for(let i=0;i<500&&s.discover.prow.top;i++){
   const before=s.p.x
   tick()
   assert.ok(Math.abs(s.p.x-before)<5)
  }
  assert.equal(s.discover.prow.top,false)
  assert.equal(s.p.y,1342)
 }
})

test('both approaches lead to the visible, surviving boards as the bridge swings',()=>{
 let bridge
 const snap=n=>Math.round(n*4/3)*.75
 runInNewContext(readFileSync(join(__dirname,'../js/highwire.js'),'utf8'),{
  window:{},Discover:{add(p){bridge=p}},Scene:{load(){}},SceneRaster:{snap},
  AlpineAir:{sound:()=>({wind:.83})}
 })
 const trail=bridge.rooms.highwire.trail
 for(const dir of [1,-1]){
  const p=trail.point(dir===1?66:1554),s={room:'highwire',p}
  bridge.enter(s,{},dir===1?'timberline':'saddle')
  for(const x of dir===1?[470,802,1118]:[1118,802,470]){
   const side=x===802?1:-1
   const [h,w]=trail.cross(x),y=h+side*w*.87
   for(let frame=0;frame<90;frame++){
    bridge.tick(s,{player:{pose:'stand'}},{},1/60)
    let target
    bridge.clip({translate(dx,dy){target={x:x+dx,y:y+dy}}},s,x,y)
    const path=trail.route(p,target)
    assert.ok(path.every(step=>trail.contains(step.x,step.y)))
    const end=path.at(-1)
    assert.ok(Math.abs(end.x-x)<1.2&&Math.abs(end.y-y)<1.2)
   }
   Object.assign(p,{x,y})
  }
 }
})

test('Glasswater restores a moving floe and keeps every reflected strip within the source image',()=>{
 for(const wide of [true,false]){
  const noop=()=>{},gradient=()=>({addColorStop:noop})
  let crossing,samples=0
  function canvas(width,height){
   const tile={width,height}
   const ctx=new Proxy({canvas:tile,createLinearGradient:gradient,createRadialGradient:gradient,
    drawImage(img,...args){
     if(args.length!==8)return
     const [x,y,w,h]=args
     assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=img.width&&y+h<=img.height,
      'crop '+[x,y,w,h]+' on '+[img.width,img.height])
     samples++
    }
   },{get:(target,key)=>target[key]??noop})
   tile.getContext=()=>wide||tile.width<=2048||tile.stage?ctx:null
   return tile
  }
  const tile=canvas(2172,724),floes=canvas(1536,1024)
  const SceneRaster={snap:x=>Math.round(x/.75)*.75,prepare:(_,w,h)=>canvas(w,h),
   release(...layers){for(const c of layers)if(c)c.width=c.height=0}}
  runInNewContext(readFileSync(join(__dirname,'../js/icefall.js'),'utf8'),{
   window:{},Discover:{add(p){crossing=p}},SceneRaster,
   Scene:{art:key=>key==='icefall'?tile:floes},
   Path2D:class{lineTo(){} moveTo(){} rect(){} closePath(){}},
   document:{createElement:()=>canvas(0,0)}
  })
  const room=crossing.rooms.icefall
  const s={room:'icefall',p:{},dog:{},minute:568,rain:0,discover:{iceStop:{on:9,t:83.8}}}
  crossing.enter(s,{},null)
  assert.ok(Math.abs(s.p.x-1191)<5)
  assert.equal(s.dog.room,'icefall')
  const stage=Object.assign(canvas(2160,720),{stage:true}).getContext()
  room.landscape(stage,tile,s,{viewCenter:1191},0,false)
  assert.ok(samples>1000)
  crossing.enter({room:'saddle'})
  assert.equal(tile.width,2172)
  assert.equal(floes.width,1536)
 }
})
