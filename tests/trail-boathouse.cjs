const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const noop=()=>{}

function load(world,...files){
 world.window=world
 for(const file of files)runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),world,{filename:file+'.js'})
 return world
}

// Boot the actual comparisons, navigation, settings and save code up to the
// first frame. No timer or browser is needed to press H or tap a style.
async function boot(store,search=''){
 const events={},location={search,hash:''}
 const el={style:{},hidden:true,classList:{toggle:noop},getAttribute:noop,setAttribute:noop,
  getBoundingClientRect:()=>({height:720}),addEventListener:noop,querySelector:()=>el}
 let state,panel
 const world={
  Path2D:class {rect(){}},URLSearchParams,location,history:{replaceState:(_,title,url)=>{location.search=url}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
  matchMedia:()=>({matches:false}),performance,requestAnimationFrame:noop,addEventListener:noop,
  document:{body:el,querySelectorAll:()=>[],addEventListener:(name,f)=>events[name]=f,
   createElement:()=>({querySelector:noop,addEventListener:noop})},
  UI:{$:()=>el,toast:noop,indicator:noop,modal:{},show:(_,kind,draw)=>draw({append:n=>panel=n})},
  Sound:{start:noop,update:noop,fx:noop},CedarBeat:{bind:noop,buffer:noop},CedarLoops:{bind:noop},
  RackPatches:{restore:()=>({})},Tape:{init:async()=>{}},Blends:{assets:[]},AlpineAir:{here:noop},
  Pressing:{restore:async()=>{},ready:Promise.resolve(),list:()=>[]},Records:{refresh:noop,reshelve:noop},
  FieldCollections:{sync:noop},FieldNotices:{arrive:noop},QuickTools:{refresh:noop},Sprites:{},
  CedarRoad:{assets:[]},Expansion:{installed:()=>[]},CedarLibrary:{hasBooks:noop},
  Scene:{load:()=>true,render:s=>state=s,lights:new Proxy({},{get:(_,room)=>[room,room,room]})}
 }
 await new Promise((finish,reject)=>{
  world.CedarStart={stage:noop,finish,fail:(msg,err)=>reject(err||Error(msg))}
  load(world,'discover','boathouse','tealife','spring','lowwater','waterorgan','intake-stone','passage','farshore',
   'home','deck','valleyday','raster','footwork','bedroom-style','houseplants','shore','game')
 })
 const key=(key,extra)=>events.keydown({key,target:{},preventDefault:noop,...extra})
 function select(id){
  key('Escape')
  assert.match(panel.innerHTML,new RegExp('data-do="'+id+'" aria-pressed="false"'))
  const button={dataset:{do:id},setAttribute:noop}
  button.parentNode={children:[button]}
  panel.onclick({target:{closest:()=>button}})
  return panel.innerHTML
 }
 return {s:state,location,key,select,world}
}

const regular='cedarFM.house.1'

test('trail and boathouse links remember style changes without overwriting the regular house',async()=>{
 const store=new Map([[regular,JSON.stringify({room:'bed',p:{x:286,y:305},dog:{room:'bed',x:354,y:350},day:42})]])
 const original=store.get(regular)
 for(const room of ['trail','boathouse']){
  const {s,key,location,select,world}=await boot(store,'?'+room+'=refined')
  assert.equal(s.room,room)
  assert.equal(s.dog.room,room)
  for(const walker of [s.p,s.dog])assert.ok(world.House.coords(room,walker.x,walker.y))
  assert.equal(!!s.discover.boatOpen,room==='boathouse')
  assert.equal(s.hold,true)
  assert.equal(s.minute,566)
  assert.equal(s.weather,'clear')
  assert.equal(location.search,'?'+room)
  const own=room+'Art',other=room==='trail'?'boathouseArt':'trailArt'
  assert.equal(s[own],'refined')
  key('h')
  assert.equal(s[own],'original')
  key('h',{repeat:true})
  assert.equal(s[own],'original')
  key('H',{shiftKey:true})
  assert.equal(s[own],'refined')
  select('original')
  assert.equal(s[own],'original')
  assert.equal(s[other],'refined')
  assert.equal(store.get(regular),original)
 }
 for(const room of ['trail','boathouse']){
  const {s}=await boot(store,'?'+room)
  assert.equal(s.room,room)
  assert.equal(s[room+'Art'],'original')
 }
 const {s}=await boot(store)
 assert.equal(s.day,42)
 assert.equal(s.room,'bed')
 assert.ok(!s.discover.boatOpen)
})

test('Fern Falls and tea house trials remember their own styles and keep the house save separate',async()=>{
 const store=new Map([[regular,JSON.stringify({room:'bed',p:{x:286,y:305},dog:{room:'bed',x:354,y:350},day:42})]])
 const previous=store.get(regular)
 for(const [link,room,title] of [['spring','spring','Fern Falls'],['teahouse','sauna','Tea house']]){
  const {s,key,location,select,world}=await boot(store,'?'+link+'=refined&sound=off')
  assert.equal(location.search,'?'+link+'&sound=off')
  assert.equal(s.room,room)
  assert.equal(s.dog.room,room)
  assert.equal(s.discover.spring,true)
  assert.equal(s.minute,566)
  assert.equal(s.hold,true)
  assert.equal(s.weather,'clear')
  for(const who of [s.p,s.dog])assert.ok(world.House.coords(room,who.x,who.y))
  assert.equal(s.springArt,'refined')
  assert.equal(s.saunaArt,'refined')
  const field=room+'Art'
  key('h')
  assert.equal(s[field],'original')
  key('H',{shiftKey:true})
  assert.equal(s[field],'refined')
  assert.ok(select('original').includes(title+' art'))
  assert.equal(JSON.parse(store.get('cedarFM.'+link+'.1'))[field],'original')
  assert.equal(s[room==='spring'?'saunaArt':'springArt'],'refined')
  assert.equal((await boot(store,'?'+link)).s[field],'original')
  assert.equal((await boot(store,'?'+link+'=refined')).s[field],'refined')
 }
 assert.equal(store.get(regular),previous)
 assert.equal((await boot(store)).s.discover.spring,undefined)
})

test('Intake and One Pine comparisons leave their puzzles intact and the return route open',async()=>{
 const store=new Map()
 for(const [room,title] of [['passage','Intake No. 4'],['island','One Pine Island']]){
  const {s,key,location,select,world}=await boot(store,'?'+room+'=original')
  assert.equal(location.search,'?'+room)
  assert.equal(s.room,room)
  assert.equal(s.dog.room,room)
  for(const who of [s.p,s.dog])assert.ok(world.House.coords(room,who.x,who.y))
  const art=room+'Art'
  assert.equal(s[art],'original')
  key('h')
  assert.equal(s[art],'refined')
  key('H',{shiftKey:true})
  assert.equal(s[art],'original')
  assert.ok(select('refined').includes(title+' art'))
  assert.equal(s[art],'refined')
  const item=id=>world.House.items(s).find(i=>i.id===id)
  if(room==='passage'){
   assert.equal(world.LowWater.dry(s),true)
   assert.equal(s.discover.westOpen,true)
   assert.equal(item('flowWheel').label,'Balance the pipes')
   assert.ok(item('westStep'))
   assert.equal(s.discover.boatOpen,undefined)
  }else{
   assert.equal(s.discover.boatOpen,true)
   assert.ok(item('boardAgain')&&item('pondYacht'))
   assert.equal(s.discover.westOpen,undefined)
   const {x,y,dir}=item('islandDig')
   Object.assign(s.p,{x,y,dir})
   key('e')
   assert.equal(s.discover.sunKey,true)
  }
  key('h')
  const {s:resumed}=await boot(store,'?'+room)
  assert.equal(resumed[art],'original')
  assert.equal(resumed.discover.sunKey,room==='island'?true:undefined)
 }
 assert.equal(store.has(regular),false)
 const {s}=await boot(store)
 assert.equal(s.passageArt,'refined')
 assert.equal(s.islandArt,'refined')
 assert.equal(s.discover.westOpen,undefined)
 assert.equal(s.discover.boatOpen,undefined)
})

test('One Pine keeps brief paw and boot tracks separate from the mainland and its fetch game',()=>{
 const {Shore}=load({CedarFish:{surface:noop},Swimmer:{ball:noop}},'shore')
 const s={room:'island',islandArt:'refined',beachArt:'original',boots:true,p:{x:380,y:458},dog:{x:442,y:439}}
 const marks=[],shore=Shore.setup(s,{},{})
 const g=new Proxy({translate:x=>marks.push(x)},{get:(o,k)=>o[k]||noop})
 const render=()=>{shore.ground(g,false);return marks.splice(0)}
 shore.print(s.p,1,0)
 shore.print(s.dog,1,0)
 shore.print({x:218,y:411},1,0) // overturned canoe
 shore.print({x:913,y:501},1,0) // near ferns
 assert.deepEqual(render(),[380,442])
 s.islandArt='original'
 s.beachArt='refined'
 shore.print({x:500,y:450},1,0)
 assert.deepEqual(render(),[])
 s.islandArt='refined'
 assert.deepEqual(render(),[380,442])
 s.room='lake'
 assert.deepEqual(render(),[])
 shore.leave()
 s.room='island'
 assert.deepEqual(render(),[])
 shore.print(s.p,1,0)
 shore.tick(3)
 assert.deepEqual(render(),[])
})

test('the tea house keeps the historical room and the window state across art changes',async()=>{
 const store=new Map()
 const {s,world,key,location}=await boot(store,'?sauna=original')
 assert.equal(location.search,'?teahouse')
 assert.equal(s.saunaArt,'original')
 const {x,y,dir}=world.House.items(s).find(item=>item.id==='teaWindow')
 Object.assign(s.p,{x,y,dir})
 key('e')
 assert.equal(s.discover.fernOpen,true)
 key('h')
 const {s:resumed}=await boot(store,'?teahouse')
 assert.equal(resumed.room,'sauna')
 assert.equal(resumed.saunaArt,'refined')
 assert.equal(resumed.discover.fernOpen,true)
 assert.equal(resumed.p.x,x)
 assert.equal(resumed.p.y,y)
})

test('a regular save upgrades missing or stale styles, retains both choices and respects a rebound H',async()=>{
 const data={room:'trail',p:{x:612,y:419},dog:{room:'trail',x:508,y:421},boathouseArt:'retired',yardArt:'original'}
 const store=new Map([[regular,JSON.stringify(data)]])
 const {s,key}=await boot(store)
 assert.equal(s.trailArt,'refined')
 assert.equal(s.boathouseArt,'refined')
 key('h')
 assert.equal(s.trailArt,'original')
 assert.equal(s.boathouseArt,'refined')
 const resumed=await boot(store)
 assert.equal(resumed.s.trailArt,'original')
 resumed.s.room='boathouse'
 resumed.key('h')
 assert.equal(resumed.s.boathouseArt,'original')
 assert.ok(!resumed.s.discover.boatOpen)
 resumed.s.keys.left='h'
 resumed.select('refined')
 const again=await boot(store)
 assert.equal(again.s.room,'boathouse')
 again.key('h')
 assert.equal(again.s.boathouseArt,'refined')
 assert.equal(again.s.trailArt,'original')
 assert.equal(again.s.yardArt,'original')
})

test('the lantern and launch remain reachable by keyboard across boathouse comparisons',async()=>{
 const store=new Map()
 const game=await boot(store,'?boathouse=original')
 assert.equal(game.s.boathouseArt,'original')
 const use=({world,s,key},id)=>{
  const {x,y,dir}=world.House.items(s).find(item=>item.id===id)
  assert.ok(world.House.coords('boathouse',x,y))
  Object.assign(s.p,{x,y,dir})
  key('e')
 }
 use(game,'lantern')
 assert.equal(game.s.discover.shedDark,true)
 game.key('h')
 const resumed=await boot(store,'?boathouse')
 assert.equal(resumed.s.boathouseArt,'refined')
 assert.equal(resumed.s.discover.shedDark,true)
 let port
 resumed.world.Voyage={open:(_,api,from)=>port=from}
 use(resumed,'castoff')
 assert.equal(port,'boathouse')
})

test('the trail caches each style while its inlet and moving foliage keep drawing',()=>{
 const steps=[]
 const brush=new Proxy({},{get:(_,id)=>id==='createRadialGradient'||id==='createLinearGradient'?()=>({addColorStop:noop}):noop})
 const canvas=()=>({getContext:()=>brush})
 const layer=name=>({paint:()=>steps.push(name),animate:()=>steps.push(name+' motion')})
 const {Woods}=load({
  document:{createElement:canvas},Scene:{art:()=>null},SceneRaster:{prepare:canvas,settle:x=>x},PanelType:{legend:noop},
  House:{width:()=>1440},ValleyDay:{at:s=>({kind:s.weather})},
  Pantry:{variant:()=>0,landscape:()=>steps.push('plants')},Expansion:{variant:()=>0,landscape:noop},
  Discover:{paint:name=>steps.push(name)},Inlet:{draw:()=>steps.push('inlet'),clearSky:()=>steps.push('sky')},
  TrailView:layer('trees'),TrailPath:layer('path')
 },'woods')
 const render=(trailArt,weather='clear')=>{
  Woods.background(brush,{}, {room:'trail',trailArt,weather,minute:566,rain:0},{fx:{}},1,false,false)
  return steps.splice(0)
 }
 const motion=['inlet','trees motion','path motion']
 assert.deepEqual(render('original'),['sky','terrain','plants','inlet'])
 assert.deepEqual(render('refined'),['trees','path','terrain','plants',...motion])
 assert.deepEqual(render('original'),['inlet'])
 assert.deepEqual(render('refined'),motion)
 assert.deepEqual(render('refined','dew'),['trees','path','terrain','plants',...motion])
})

test('the island stays on the lake while the two stands of pines cross the view',()=>{
 const planes={}
 for(const key of ['sky','coast','back','near'])planes[key]={canvas:key}
 const {Inlet,SceneRaster}=load({
  TrailView:{planes:()=>planes},Aurora:{active:()=>false},BeachShore:{shimmer:noop},
  WeatherArt:{inlet(g,s,t,night,key,offset){assert.equal(g.pos[key],offset-240)}}
 },'raster','inlet')
 function view(left,width){
  const g={save:noop,restore:noop,translate:noop,scale:noop,pos:{},
   drawImage(key,x){this.pos[key]=x}}
  Inlet.draw(g,{room:'trail',trailArt:'refined',minute:566},{viewLeft:left,viewCenter:left+width/2},1,false)
  assert.equal(g.pos.sky,g.pos.coast)
  return Object.values(g.pos).map(x=>(x-SceneRaster.snap(left))*SceneRaster.scale)
 }
 // Walk from stop to stop at desktop and portrait widths, including
 // translations that fall between native pixels after browser scaling.
 for(const width of [960,249.6]){
  const west=view(0,width)
  let previous=west
  for(let i=1;i<=720;i++){
   const current=view(i*(1440-width)/720,width)
   for(let j=0;j<4;j++)assert.ok(current[j]<=previous[j])
   previous=current
  }
  const [lake,island,back,near]=west.map((x,i)=>(x-previous[i])/((1440-width)*SceneRaster.scale))
  assert.equal(lake,island)
  assert.ok(lake>0&&lake<.04&&back>lake&&back<.25&&near>back&&near<.55)
  assert.deepEqual(view(0,width),west)
 }
})

test('leaving the inlet for the mountains retires both sets of scenery and permits a return',()=>{
 const sheets=[]
 function sheet(){
  const canvas={width:1,height:1,getContext:()=>ctx}
  const ctx={canvas,save:noop,restore:noop,scale:noop,translate:noop,fillRect:noop,drawImage:noop}
  sheets.push(canvas)
  return canvas
 }
 const {Inlet,SceneRaster}=load({
  document:{createElement:sheet},Scene:{art:noop},DeckValley:{firs:()=>noop},
  TrailView:{planes:()=>Object.fromEntries(['sky','coast','back','near'].map(k=>[k,{canvas:sheet()}]))},
  Aurora:{active:()=>false},WeatherArt:{inlet:noop},BeachShore:{shimmer:noop}
 },'raster','inlet')
 SceneRaster.prepare=()=>({getContext:()=>({getImageData:()=>({data:[],height:0}),putImageData:noop})})
 const g={save:noop,restore:noop,translate:noop,scale:noop,drawImage:img=>assert.ok(img.width)}
 const draw=trailArt=>Inlet.draw(g,{room:'trail',minute:566,calm:true,trailArt},{},0,false)
 for(const style of ['original','refined','original'])draw(style)
 assert.equal(sheets.length,8)
 Inlet.release()
 assert.ok(sheets.every(c=>!c.width&&!c.height))
 draw('refined')
 assert.equal(sheets.length,12)
})

test('near cedars pan with the trail, cutting around each walker before the ground cover',()=>{
 const trunks=[],cuts=[]
 const layer={save:noop,restore:noop,clearRect:noop,scale:noop,translate:noop,
  fillRect(){cuts.push(this.globalCompositeOperation)},
  createRadialGradient:()=>({addColorStop:noop})}
 const stage={save:noop,restore:noop,drawImage:noop}
 const {Woods}=load({
  document:{createElement:()=>({getContext:()=>layer})},House:{width:()=>1440},
  TrailCedars:{draw:(g,x)=>trunks.push([x,g===layer]),floor:()=>trunks.push('ferns')}
 },'raster','woods')
 const s={room:'trail',trailArt:'refined',calm:true,minute:566,p:{x:303,y:418},dog:{room:'trail',x:1150,y:409}}
 const draw=viewCenter=>{
  Woods.foreground(stage,s,{fx:{},viewCenter},1,false,false)
  return trunks.splice(0)
 }
 assert.deepEqual(draw(720),[[288,true],[1150,true],'ferns'])
 assert.deepEqual(cuts,['destination-out','destination-out'])
 s.p.x=680;s.dog.x=580
 const west=draw(480),east=draw(960)
 for(const i of [0,1]){
  const shift=west[i][0]-east[i][0]
  assert.ok(shift>0&&shift<480*.12)
  assert.equal(shift%.75,0)
  assert.equal(west[i][1],false)
  assert.equal(east[i][1],false)
 }
 assert.deepEqual(cuts,['destination-out','destination-out'])
})

test('boathouse reflections respond to the water and light and stop with Less motion',()=>{
 const {BoathouseFloor}=load({Path2D:class {},ValleyDay:{at:s=>s}},'boathouse-floor')
 function glints(t,s={},night=false){
  const marks=[]
  const g={save:noop,restore:noop,fillRect(...p){marks.push([...p,this.globalAlpha])}}
  BoathouseFloor.animate(g,s,t,night,false)
  return marks
 }
 const day=glints(1)
 assert.ok(day.length)
 assert.notDeepEqual(glints(2),day)
 assert.deepEqual(glints(1,{calm:true}),glints(2,{calm:true}))
 const strength=points=>points.reduce((sum,p)=>sum+p.at(-1),0)
 for(const dim of [glints(1,{rain:1}),glints(1,{still:1}),glints(1,{},true)])assert.ok(strength(dim)<strength(day))
})

test('the launch moves with the water, while the relay light follows the far shore through a pan',()=>{
 const context=()=>({
  save:noop,restore:noop,resetTransform:noop,beginPath:noop,rect:noop,clip:noop,translate:noop,
  fillRect:noop,drawImage:noop,scale:noop,createLinearGradient:()=>({addColorStop:noop})
 })
 const document={createElement(){
  const g=context()
  g.canvas={getContext:()=>g}
  return g.canvas
 }}
 const sources=[]
 const {BoathouseBay,SceneRaster}=load({
  Scene:{art:id=>{sources.push(id);return {}}},
  document,Path2D:class {},ValleyDay:{at:()=>({wind:.6,still:0})},
  RidgeArt:()=>({wash:noop}),beachHills:noop,LakePines:{paint:noop}
 },'raster','beach-shore','boathouse-bay')
 SceneRaster.prepare=()=>({})
 function view(t,viewCenter,calm=false){
  const g=context(),hull=[]
  let shore
  g.drawImage=(tile,...r)=>{
   if(r.length===2)shore=r[0]
   // Keep all full-height hull strips, excluding the broken reflection.
   else if(r[3]===tile.height)hull.push(r)
  }
  const light=BoathouseBay.paint(g,{calm},{viewCenter},t,false)
  return {shore,light,hull}
 }
 const a=view(1,300),b=view(1,660)
 assert.ok(b.shore>a.shore)
 assert.equal(b.light-a.light,(b.shore-a.shore)*.75)
 assert.ok(a.hull.length)
 assert.deepEqual(a.hull,b.hull)
 assert.notDeepEqual(a.hull,view(3,300).hull)
 assert.deepEqual(view(1,300,true),view(3,660,true))
 assert.deepEqual(sources,['lake'])
})

test('the lake shimmers in the two sightlines without shifting the banks or foreground',()=>{
 const {BeachShore}=load({Path2D:class {},ValleyDay:{at:s=>s}},'beach-shore')
 for(const [x,y,far] of [[640,204,true],[0,160,false]]){
  const base={}
  function water(t,s={},night=false){
   const strips=[],flashes=[]
   const g={save:noop,restore:noop,
    drawImage(tile,u,v,w,h,dx,dy){
     assert.equal(tile,base)
     assert.ok(u>=x&&u+w<=x+1280&&v>y&&v+h<=y+(far?120:214))
     assert.equal(v,dy)
     assert.ok(Math.abs(dx-u)<=5)
     strips.push([u,v,dx])
    },
    fillRect(){flashes.push(this.globalAlpha)}
   }
   BeachShore.shimmer(g,base,x,y,s,t,night,far)
   return {strips,light:flashes.reduce((a,b)=>a+b,0)}
  }
  const sun=water(1)
  assert.ok(sun.light>0)
  assert.notDeepEqual(sun.strips,water(2).strips)
  for(const dim of [water(1,{rain:1}),water(1,{fog:1}),water(1,{still:1}),water(1,{},true)])assert.ok(dim.light<sun.light)
  assert.deepEqual(water(1,{calm:true}),{strips:[],light:0})
 }
})

test('tea house sunlight follows sliding bars without sampling the scene or lighting wet weather',()=>{
 const masks=[],shots=[]
 const tile={getContext:()=>({translate:noop,fillRect:noop})}
 const {TeaFinish}=load({Path2D:class{},ValleyDay:{at:()=>({fog:0})},
  document:{createElement:()=>tile}},'raster','tea-finish')
 const g={save:noop,restore:noop,resetTransform:noop,clip:noop,translate:noop,scale:noop,
  createRadialGradient:()=>({addColorStop:noop}),fillRect:noop,beginPath:noop,closePath:noop,
  moveTo:(x,y)=>masks.push(x),lineTo:noop,drawImage:source=>shots.push(source)}
 const frame=(opening,rain=0,night=false)=>{
  masks.length=0
  const shift=opening*153
  const bars=[702,1018,860-shift,860+shift]
  if(opening)bars.push(703-shift,1017+shift)
  TeaFinish.sunlight(g,{minute:night?1200:630,rain},night,bars)
  return TeaFinish.aperture[3].some(([a,b])=>a<860&&b>860)
 }
 assert.equal(frame(0),false)
 assert.equal(masks.length,5) // door and four panes
 assert.equal(frame(.5),true)
 assert.equal(frame(1),true)
 assert.equal(masks.length,4) // door, outer panes and center opening
 assert.deepEqual(shots,[tile,tile,tile])
 frame(1,1)
 frame(1,0,true)
 assert.equal(shots.length,3)
})

test('One Pine paints the lake behind its shoreline once per plate and runs motion only in Refined',()=>{
 const steps=[]
 const brush=new Proxy({},{get:()=>noop})
 const layer=name=>({paint:()=>steps.push(name),animate:()=>steps.push(name+' motion')})
 const props={variant:()=>0,landscape:noop}
 const {Woods}=load({
  Scene:{art:()=>null},SceneRaster:{prepare:()=>({getContext:()=>brush})},
  House:{width:()=>960},Pantry:props,Expansion:props,
  IslandWater:layer('water'),IslandSand:layer('sand'),IslandPine:layer('pine')
 },'woods')
 const render=islandArt=>{
  Woods.background(brush,{}, {room:'island',islandArt,minute:566,rain:0},{fx:{}},1,false,false)
  return steps.splice(0)
 }
 const motion=['water motion','sand motion','pine motion']
 assert.deepEqual(render('original'),[])
 assert.deepEqual(render('refined'),['water','sand','pine',...motion])
 assert.deepEqual(render('original'),[])
 assert.deepEqual(render('refined'),motion)
})

test('far shore comparisons open in their own rooms with a return route and separate saves',async()=>{
 const store=new Map()
 for(const room of ['camp','lodge']){
  const {s,key,select,world}=await boot(store,'?'+room+'=refined')
  assert.equal(s.room,room)
  assert.equal(s.dog.room,room)
  for(const actor of [s.p,s.dog])assert.ok(world.House.coords(room,actor.x,actor.y))
  assert.equal(s.discover.boatOpen,true)
  assert.equal(s.discover.sunKey,true)
  assert.equal(!!s.discover.hallOpen,room==='lodge')
  assert.equal(s.discover.binoculars,true)
  key('h')
  assert.equal(s[room+'Art'],'original')
  key('H',{shiftKey:true})
  assert.equal(s[room+'Art'],'refined')
  select('original')
  assert.equal((await boot(store,'?'+room)).s[room+'Art'],'original')
  assert.equal(store.has(regular),false)
 }
 const {s}=await boot(store)
 assert.ok(!s.discover.binoculars&&!s.discover.sunKey&&!s.discover.hallOpen)
 assert.equal(s.campArt,'refined')
 assert.equal(s.lodgeArt,'refined')
})

test('an index destination returns both walkers, while a refresh resumes the previous walk',async()=>{
 const original={room:'lodge',p:{x:328,y:394},dog:{room:'lodge',x:262,y:410},
  day:6,alarm:true,campArt:'original',discover:{sunKey:true,binoculars:true,hallOpen:true}}
 const store=new Map([['cedarFM.camp.1',JSON.stringify(original)]])
 const resumed=await boot(store,'?camp')
 assert.equal(resumed.s.room,'lodge')
 assert.equal(resumed.s.campArt,'original')
 const {s,key,location}=await boot(store,'?camp=refined&activity=unknown&sound=off')
 assert.equal(s.room,'camp')
 assert.equal(s.dog.room,'camp')
 assert.equal(s.campArt,'refined')
 assert.equal(s.day,6)
 assert.equal(s.alarm,false)
 assert.ok(s.discover.hallOpen&&s.discover.sunKey)
 assert.equal(location.search,'?camp&sound=off')
 key('h')
 assert.equal((await boot(store,'?camp')).s.campArt,'original')
 assert.ok(!store.has(regular))
})

test('walk cycles have a separate, rebind-safe comparison and trial save',async()=>{
 const store=new Map()
 const trial=await boot(store,'?trail=refined&gait=2')
 assert.equal(trial.location.search,'?trail')
 assert.equal(trial.s.gait,2)
 trial.key('g')
 trial.key('g',{repeat:true})
 assert.equal(trial.s.gait,3)
 const {s,key,select}=await boot(store,'?trail')
 assert.equal(s.gait,3)
 key('h')
 assert.equal(s.trailArt,'original')
 assert.equal(s.gait,3)
 key('g')
 assert.equal(s.gait,1)
 select('gait2')
 assert.equal(s.gait,2)
 s.keys.left='g'
 key('g')
 assert.equal(s.gait,2)
 assert.equal(store.has(regular),false)
})

test('the hand-keyed comparison stays on the beach and remembers the regular gait elsewhere',async()=>{
 const store=new Map()
 const {s,key,location,select}=await boot(store,'?beach=refined&gait=4')
 assert.equal(location.search,'?beach')
 assert.equal(s.beachWalk,true)
 assert.equal(s.gait,3)
 key('G',{shiftKey:true})
 assert.equal(s.beachWalk,false)
 assert.equal(s.gait,3)
 key('g')
 key('g',{repeat:true})
 assert.equal(s.beachWalk,true)
 key('h')
 assert.equal(s.beachArt,'original')
 assert.equal((await boot(store,'?beach')).s.beachWalk,true)
 const html=select('gait2')
 assert.match(html,/data-do="gait4" aria-pressed="true"/)
 assert.equal(s.beachWalk,false)
 select('gait4')
 assert.equal(s.beachWalk,true)
 assert.equal(s.gait,2)
 const saved=await boot(store,'?beach')
 assert.equal(saved.s.gait,2)
 assert.equal(saved.s.beachWalk,true)
 const old=await boot(store,'?beach=refined&gait=3')
 assert.equal(old.s.beachWalk,false)
 assert.equal(old.s.gait,3)
 s.room='trail'
 key('g')
 assert.equal(s.gait,3)
 key('g')
 assert.equal(s.gait,1)
 assert.equal(s.beachWalk,true)
 assert.doesNotMatch(select('gait2'),/data-do="gait4"/)
 assert.equal(store.has(regular),false)
})

test('Stroll compares directly with Hand-keyed, without replacing the regular walk or room art',async()=>{
 const store=new Map()
 const {s,location,key,select}=await boot(store,'?beach=refined&gait=5')
 assert.equal(location.search,'?beach')
 assert.equal(s.beachGait,5)
 assert.equal(s.beachWalk,true)
 assert.equal(s.gait,3)
 key('G',{shiftKey:true})
 assert.equal(s.beachGait,4)
 assert.equal(s.beachWalk,true)
 key('g')
 assert.equal(s.beachGait,5)
 assert.equal(s.beachArt,'refined')
 const resume=await boot(store,'?beach')
 assert.match(resume.select('gait4'),/data-do="gait5" aria-pressed="true"/)
 key('g')
 assert.equal(s.gait,1)
 assert.equal(s.beachWalk,false)
 select('gait5')
 assert.equal(s.beachWalk,true)
 assert.equal(s.gait,1)
 s.room='trail'
 assert.doesNotMatch(select('gait2'),/data-do="gait[45]"/)
 assert.equal(s.gait,2)
 s.room='lake'
 assert.match(select('gait4'),/data-do="gait5" aria-pressed="true"/)
 assert.equal(s.gait,2)
 const bedroom=await boot(store,'?bedroom=refined&gait=5')
 assert.equal(bedroom.s.gait,3)
 assert.ok(!bedroom.s.beachWalk)
 assert.equal(store.has(regular),false)
})
