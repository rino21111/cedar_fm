// node --test tests/mountain-motion.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Feed real keyboard and thumb-pad events into both rooms. The short level
// isolates footwork shared by the other five places, without a special move.
function visit(ice=false,{wall=0,end=950,native=false}={}){
 const noop=()=>{},held=new Set(),events=[],listeners={},buttons={}
 const window={addEventListener(type,f){(listeners[type]??=[]).push(f)}}
 if(native)window.ontouchstart=null
 const Discover={add(p){Object.assign(this,p)}}
 const document={body:{append:noop},querySelector:()=>({append:noop}),createElement:()=>({
  addEventListener:window.addEventListener,contains(node){return node===this},
  append(...nodes){for(const b of nodes)buttons[b.className]=b},remove:noop,
  getBoundingClientRect:()=>({left:0,width:120}),classList:{
   toggle(k,on){this[k]=on},remove(k){this[k]=false},add(k){this[k]=true}
  },
  setAttribute:noop,setPointerCapture:noop
 })}
 const scene={advance(dt,s,a,list){events.push(...list)}}
 window.WindwardScene=scene
 const ctx={window,Discover,document,SceneRaster:{snap:x=>x}}
 for(const file of ['climb','mountain-ground','mountain-pad','windward']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),ctx)
  ctx.Climb=window.Climb;ctx.MountainGround=window.MountainGround
 }
 const {Climb,Windward}=window
 const ridge=ice?null:Climb.place({id:'ridge',W:1920,H:1600,camps:[[150,960,1],[1200,640,1]],
  paths:[Climb.walk([[10,960],[end,960]]),Climb.walk([[1130,640],[1300,640]])],
  walls:wall?[{l:wall,r:wall+90,t:620,b:1010}]:[],on:{scene:()=>scene,look:()=>ridge.a}})
 const room=ice?'windward':'ridge',s={room,p:{},dog:{},muted:true,keys:{up:'w',use:'e'},discover:{}}
 const api={fx:noop,save:noop,toast:noop},level=Discover.rooms[room]
 Discover.enter(s,api)
 const state=()=>ice?Windward.look(s):ridge.a
 const key=(k=' ',repeat=false)=>level.key(k,{repeat},s)
 const send=(type,key)=>{for(const f of listeners[type]||[])f({key})}
 const release=(key=' ')=>send('keyup',key)
 const tick=(n=1,dt=1/120/1.12)=>{while(n--)level.traverse(s,{},api,dt,held)}
 const until=(condition,n=240)=>{
  while(n--&&!condition())tick()
  assert.ok(condition(),String(condition)+' at '+[state().mode,s.p.x,s.p.y])
 }
 const dir=d=>{held.clear();if(d)held.add(d>0?'arrowright':'arrowleft')}
 function touch(type,touches,...changedTouches){
  const e={type:'touch'+type,touches,changedTouches,target:changedTouches[0].target,cancelable:true,preventDefault(){this.defaultPrevented=true}}
  for(const f of listeners[e.type]||[])f(e)
  assert.ok(e.defaultPrevented,'touch'+type+' must suppress the browser gesture')
 }
 return {s,state,key,release,tick,until,dir,events,held,buttons,send,touch,reset:level.resetInput}
}

for(const ice of [false,true]){
 const where=ice?'Windward':'Climb'
 test(where+' • first step, reversal, braking and one skid per turn',()=>{
  const {s,dir,tick,state,events}=visit(ice)
  dir(1);tick()
  assert.ok(state().vx>0&&state().vx<285)
  tick(30);assert.equal(state().vx,285)
  assert.equal(events.filter(e=>e.type==='step').length,1)
  const turn=s.p.x
  dir(-1);tick()
  assert.equal(state().face,-1);assert.equal(state().skidDir,1)
  assert.ok(state().vx>0&&state().skid>0)
  tick(5);assert.ok(state().vx<0&&s.p.x-turn<6)
  tick(15);assert.equal(state().vx,-285)
  assert.equal(events.filter(e=>e.type==='skid').length,1)
  const stop=s.p.x
  dir(0);tick(20)
  assert.equal(state().vx,0);assert.ok(stop-s.p.x>0&&stop-s.p.x<10)
  assert.equal(events.filter(e=>e.type==='skid').length,2)
  assert.equal(state().skid,0)
 })
 test(where+' • short, half and held jumps have distinct arcs, with full reach intact',()=>{
  const heights=[1,12,48].map(held=>{
   const {s,state,key,tick,release,until,events}=visit(ice)
   const y=s.p.y
   key();tick();assert.ok(state().launch>0)
   tick(held-1);release()
   until(()=>state().vy>=0)
   const height=y-s.p.y
   until(()=>state().mode==='ground')
   assert.equal(s.p.y,y);assert.ok(state().impact>0)
   assert.deepEqual(events.map(e=>e.type),['jump','land'])
   return height
  })
  const [low,medium,high]=heights
  const peak=ice?113:105 // granite launches at 612, plain trails at 590
  assert.ok(low>18&&low<28&&medium>53&&medium<78&&Math.abs(high-peak)<3,String(heights))
 })
 test(where+' • a buffered jump lands first, key repeat never auto-jumps',()=>{
  const {s,key,release,tick,until,state,events}=visit(ice)
  const y=s.p.y
  key();tick(12);release()
  until(()=>state().vy>0&&s.p.y>y-24)
  key();until(()=>events.filter(e=>e.type==='jump').length===2)
  assert.deepEqual(events.map(e=>e.type),['jump','land','jump'])
  for(let i=0;i<20;i++){key(' ',true);tick(8)}
  assert.equal(state().mode,'ground')
  assert.equal(events.filter(e=>e.type==='jump').length,2)
 })
 test(where+' • two thumbs steer and jump independently, even across lost capture and key release',()=>{
  const {buttons,tick,state,release,key}=visit(ice)
  const pointer=(id,x=96)=>({clientX:x,pointerId:id,preventDefault(){}})
  buttons.walk.onpointerdown(pointer(1));buttons.up.onpointerdown(pointer(2));tick(2)
  buttons.walk.onpointerup(pointer(3));buttons.up.onpointercancel(pointer(3))
  release('w');tick(5)
  assert.ok(state().vx>0&&state().vy<-420)
  buttons.walk.onpointermove(pointer(1,12));buttons.up.onlostpointercapture(pointer(2));tick(13)
  assert.ok(state().vx<0&&state().vy>-220)
  buttons.walk.onpointercancel(pointer(1));tick(100)
  assert.equal(state().vx,0)
  key();key('w');tick(2);release('w');tick(5)
  assert.ok(state().vy<-420)
 })
 test(where+' • native thumbs slide across directions and release independently',()=>{
  const {buttons,tick,state,touch}=visit(ice,{native:true})
  const right={identifier:0,target:buttons.walk,clientX:96},left={...right,clientX:12}
  const jump={identifier:1,target:buttons.up,clientX:220}
  touch('start',[right],right)
  touch('start',[right,jump],jump);tick(5)
  assert.ok(state().vx>0&&state().vy<-420)
  touch('move',[left,jump],left)
  touch('cancel',[left],jump);tick(14)
  assert.ok(state().vx<0&&state().vy>-220)
  assert.ok(buttons.left.classList.on&&!buttons.up.classList.on)
  touch('end',[],left);tick(100)
  assert.ok(!buttons.left.classList.on);assert.equal(state().vx,0)
 })
 test(where+' • overlapping direction taps follow the newest thumb and hand back cleanly',()=>{
  const {buttons,touch,reset}=visit(ice,{native:true})
  const right={identifier:0,target:buttons.walk,clientX:96},left={...right,identifier:1,clientX:12}
  const jump={identifier:2,target:buttons.up,clientX:220}
  touch('start',[right],right)
  touch('start',[right,jump],jump)
  touch('start',[right,left,jump],left)
  assert.ok(buttons.left.classList.on&&!buttons.right.classList.on&&buttons.up.classList.on)
  touch('end',[right,jump],left)
  assert.ok(buttons.right.classList.on&&!buttons.left.classList.on)
  touch('start',[right,left,jump],left)
  touch('end',[left,jump],right)
  assert.ok(buttons.left.classList.on&&buttons.up.classList.on)
  reset()
  touch('move',[left,jump],left)
  assert.ok(!buttons.left.classList.on&&!buttons.right.classList.on&&!buttons.up.classList.on)
 })
 test(where+' • releasing one of two jump contacts does not interrupt the other',()=>{
  const {buttons,state,touch,tick,events}=visit(ice,{native:true})
  const a={identifier:0,target:buttons.up},b={...a,identifier:1}
  touch('start',[a],a);tick(2)
  touch('start',[a,b],b);tick(2)
  touch('end',[b],a);tick(2)
  assert.ok(buttons.up.classList.on&&state().vy<-420)
  touch('end',[],b);tick(10)
  assert.ok(!buttons.up.classList.on&&state().vy>-220)
  assert.equal(events.filter(e=>e.type==='jump').length,1)
 })
 test(where+' • stale touches cannot latch a direction after missing an end or switching apps',()=>{
  const {buttons,tick,state,touch,reset}=visit(ice,{native:true})
  const left={identifier:0,target:buttons.walk,clientX:12},right={...left,identifier:1,clientX:96}
  const jump={identifier:2,target:buttons.up,clientX:220}
  touch('start',[left],left)
  touch('start',[right],right) // No touchend for the first finger.
  assert.ok(!buttons.left.classList.on&&buttons.right.classList.on)
  touch('start',[right,jump],jump)
  reset()
  touch('move',[right,jump],right);tick(5)
  assert.equal(state().vx,0);assert.equal(state().mode,'ground')
  assert.ok(!buttons.right.classList.on&&!buttons.up.classList.on)
  touch('start',[left,right,jump],left)
  touch('end',[left],right,jump);tick(2)
  assert.ok(state().vx<0)
 })
 test(where+' • a reused touch identifier on jump cannot keep the direction held',()=>{
  const {buttons,tick,state,touch}=visit(ice,{native:true})
  const left={identifier:0,target:buttons.walk,clientX:12}
  const jump={identifier:0,target:buttons.up,clientX:220}
  touch('start',[left],left)
  touch('start',[jump],jump);tick(2)
  assert.ok(!buttons.left.classList.on&&buttons.up.classList.on)
  assert.equal(state().vx,0);assert.ok(state().vy<0)
 })
 test(where+' • losing a pointer before capture leaves the pad available',()=>{
  const {buttons,tick,state}=visit(ice),walk=buttons.walk
  const pointer={clientX:90,pointerId:1,pointerType:'mouse',preventDefault(){}}
  walk.setPointerCapture=()=>{throw new Error('pointer gone')}
  walk.onpointerdown(pointer);tick(3)
  assert.equal(state().vx,0)
  walk.setPointerCapture=()=>{}
  walk.onpointerdown({...pointer,pointerId:2});tick(2)
  assert.ok(state().vx>0)
 })
 test(where+' • an interrupted gesture clears both thumbs and queued jumps',()=>{
  const {buttons,tick,state,send}=visit(ice)
  const pointer={clientX:90,pointerId:1,preventDefault(){}}
  buttons.walk.onpointerdown(pointer)
  buttons.up.onpointerdown({...pointer,pointerId:2})
  send('blur');tick(4)
  assert.equal(state().vx,0);assert.equal(state().mode,'ground')
  buttons.walk.onpointerdown({...pointer,pointerId:3})
  buttons.up.onpointerdown({...pointer,pointerId:4});tick(2)
  assert.ok(state().vx>0&&state().vy<0)
 })
 test(where+' • balancing on the lip does not loop the landing animation',()=>{
  const {s,tick,state,events}=visit(ice,{end:430})
  s.p.x=(ice?state().on.r:430)+6
  tick(60)
  assert.equal(state().mode,'ground')
  assert.equal(events.filter(e=>e.type==='land').length,0)
 })
 test(where+' • a fall clears old input and returns to the lamp ready to move',()=>{
  const {dir,key,release,s,state,tick,until,events}=visit(ice,{end:430})
  const start=[s.p.x,s.p.y]
  dir(1);until(()=>state().mode==='air');dir(0);until(()=>state().mode==='tug')
  key();tick(90);release()
  assert.deepEqual([s.p.x,s.p.y],start);assert.equal(state().mode,'ground')
  assert.equal(state().falls,1);assert.equal(state().skid,0)
  assert.equal(events.filter(e=>e.type==='fall').length,1)
  key();tick();assert.ok(state().launch>0)
 })
}

test('a late jump gets a short grace window after walking off a ledge',()=>{
 for(const delay of [10,16]){
  const {dir,state,until,tick,key}=visit(false,{end:225})
  dir(1);until(()=>state().mode==='air')
  tick(delay);key();tick()
  assert.equal(state().vy<0,delay===10)
 }
})

test('wall pressure does not make footsteps, contact persists and a late kick leaves the wall',()=>{
 const {dir,key,release,events,state,tick,until}=visit(false,{wall:226})
 dir(1);until(()=>state().vx===0&&state().x>150)
 const n=events.length
 tick(30);assert.equal(events.length,n)
 key();tick(2);dir(0)
 until(()=>state().mode==='wall');release()
 dir(-1);until(()=>state().mode==='air')
 tick(3);key();tick()
 assert.ok(state().kick>0&&state().vx<0&&state().vy<0)
 assert.equal(events.filter(e=>e.type==='kick').length,1)
})

test('holding down lets go without reattaching or offering another kick',()=>{
 const {dir,key,release,state,tick,until,held}=visit(false,{wall:226})
 dir(1);key();until(()=>state().mode==='wall');release()
 held.add('arrowdown');tick(3);key();tick(4)
 assert.equal(state().mode,'air');assert.equal(state().kick,0)
 until(()=>state().mode==='ground')
})

test('late resize notifications after a turn leave the new grip intact',()=>{
 const game=readFileSync(join(__dirname,'../js/game.js'),'utf8')
 const section=game.slice(game.indexOf('const climbViewport='),game.indexOf('let lastInput='))
 const surface=()=>({addEventListener(name,f){this[name]=f},removeEventListener(name){delete this[name]}})
 const window=surface(),document=surface(),v=window.visualViewport=surface()
 Object.assign(v,{width:852,height:392,scale:1})
 let resets=0
 const ctx={window,document,innerWidth:852,innerHeight:392,modal:{open:false},
  game:{style:{removeProperty(){}}},Discover:{rooms:{ridge:{climb:true}}},s:{room:'ridge'},
  resetInput(){resets++}}
 runInNewContext(section+';climbSurface(true)',ctx)
 window.orientationchange({type:'orientationchange'})
 assert.equal(resets,1)
 v.width=ctx.innerWidth=392;v.height=ctx.innerHeight=852
 document.touchstart({type:'touchstart',touches:[{}]})
 const placed=resets
 window.resize({type:'resize'});v.resize({type:'resize'})
 assert.equal(resets,placed)
 v.width=393
 v.resize({type:'resize'})
 assert.equal(resets,placed+1)
 window.pageshow({type:'pageshow'})
 assert.equal(resets,placed+2)
})
