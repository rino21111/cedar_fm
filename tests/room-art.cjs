const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const path=name=>join(__dirname,'..',name)
const text=name=>readFileSync(path(name),'utf8')

function registry(){
 const world={document:{createElement(){
  const tile={width:0,height:0}
  const context={canvas:tile,drawImage:source=>{tile.pixels=source.pixels.slice()}}
  tile.getContext=()=>context
  return tile
 }}}
 world.window=world
 runInNewContext(text('js/room-art.js'),world)
 return world.RoomArt
}

test('existing save names select the same style in rooms, zooms and travel views',()=>{
 const a=registry()
 for(const [room,key] of [['bed','bedroom'],['lake','beach'],['sauna','sauna'],['haltline','halt'],['crest','crest']]){
  const state={room,[key+'Art']:'refined'}
  assert.ok(a.refined(state))
  assert.ok(!a.refined(state,'camp'))
  for(const alt of ['balanced','clean','hybrid','original',undefined]){
   state[key+'Art']=alt
   assert.ok(!a.refined(state))
  }
 }
})

test('a furnished room keeps its own alpha cutouts and never paints on the source',()=>{
 const a=registry(),s={room:'hall',hallArt:'refined'}
 let count=0
 a.add('hall',{paint(g,state,key){
  count++
  assert.equal(g.imageSmoothingEnabled,false)
  assert.equal(state,s)
  g.canvas.pixels[0]=key
 }})
 const source={width:2160,height:720,pixels:['wood',null]}
 const day=a.plate(source,s,'day')
 assert.equal(day.width,2160);assert.equal(day.height,720)
 assert.deepEqual(day.pixels,['day',null])
 assert.deepEqual(source.pixels,['wood',null])
 s.hallArt='original'
 assert.equal(a.plate(source,s,'day'),source)
 s.hallArt='refined'
 assert.equal(a.plate(source,s,'day'),day)
 assert.equal(count,1)
 const night=a.plate(source,s,'night')
 assert.notEqual(night,day)
 assert.deepEqual(night.pixels,['night',null])
 const taken=a.plate({...source},s,'night')
 assert.notEqual(taken,night)
 assert.equal(count,3)
 assert.throws(()=>a.add('hall',{}),/Duplicate/)
})

test('live drawing starts in room pixels and respects Less motion without losing lamp state',()=>{
 const a=registry(),log=[]
 const s={room:'room',roomArt:'refined',calm:true}
 const g={save:()=>log.push('save'),resetTransform:()=>log.push('native'),restore:()=>log.push('restore')}
 a.add('room',{animate(g,s,v,t,night,dawn){log.push([t,night,dawn,g.imageSmoothingEnabled])}})
 a.animate(g,s,{},27,true,false)
 s.calm=false
 a.animate(g,s,{},12,false,true)
 s.roomArt='original'
 a.animate(g,s,{},20,false,false)
 assert.deepEqual(log,['save','native',[1,true,false,false],'restore','save','native',[12,false,true,false],'restore'])
})

test('the trial index includes both frames for every location in the art bible',()=>{
 const guide=[...text('docs/art-bible.md').matchAll(/^#### .+ `(\w+)`/gm)].map(m=>({bed:'bedroom',lake:'beach',sauna:'teahouse'})[m[1]]||m[1])
 const page=text('art-trials.html')
 const routes=runInNewContext(page.slice(page.indexOf('const routes='),page.indexOf('const $='))+';routes')
 const ids=Array.from(routes.flatMap(route=>route[2].map(item=>item[0])))
 assert.equal(guide.length,28)
 for(const id of ['fork','crag','highwire','icefall'])assert.ok(!ids.includes(id))
 assert.deepEqual(ids.filter(x=>!x.includes('-')).sort(),guide.sort())
 const game=text('js/game.js')
 const activities=runInNewContext('('+game.match(/const closeups=(\{[^}]+\})/)[1]+')')
 const keys=Object.entries(activities).flatMap(([room,items])=>items.map(item=>(({lake:'beach',sauna:'teahouse'})[room]||room)+'-'+item))
 assert.deepEqual(ids.filter(x=>x.includes('-')).sort(),keys.sort())
 for(const id of ids)for(const variant of ['','-orig']){
  const photo=readFileSync(path('docs/trials/'+id+variant+'.webp'))
  assert.equal(photo.toString('ascii',8,12),'WEBP')
 }
 const scripts=[...text('index.html').matchAll(/<script src="([^"?]+)(?:\?[^"]+)?">/g)].map(m=>m[1])
 assert.equal(new Set(scripts).size,scripts.length)
 for(const script of scripts)assert.ok(existsSync(path(script)),script)
 assert.ok(scripts.indexOf('js/room-art.js')>=0)
 assert.ok(scripts.indexOf('js/peak-art.js')>scripts.indexOf('js/room-art.js'))
})

test('the peak window shows a fire only while the stove is burning',()=>{
 const flame='#ffc53d',inks=[]
 const context=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{if(k==='fillStyle')inks.push(v);o[k]=v;return true}})
 const world={document:{createElement:()=>({getContext:context})},Math}
 world.window=world
 for(const file of ['raster','room-art','peak-art'])runInNewContext(text('js/'+file+'.js'),world)
 const pass=world.RoomArt.get({room:'crest',crestArt:'refined'})
 pass.lamplight(context(),false)
 assert.ok(inks.length>100)
 assert.ok(!inks.includes(flame))
 pass.lamplight(context(),true)
 assert.ok(inks.includes(flame))
 // The frame loop reuses both pictures and paints only the door.
 inks.length=0
 pass.lamplight(context(),true);pass.lamplight(context(),false)
 assert.ok(inks.length<50)
})

test('the refuge close-up is painted at three times the scale of the picture in the room',()=>{
 const size=name=>{const b=readFileSync(path('assets/'+name));return [b.readUInt32BE(16),b.readUInt32BE(20)]}
 const [w,h]=size('refugeview.png')
 assert.deepEqual(size('refuge.png'),[1672,941])
 // The pane it covers has to stay inside the window frame, above the table.
 const source=text('js/refuge.js')
 const [,x,y]=source.match(/pane=near\?\{x:(\d+)\*3\*unit,y:(\d+)\*3\*unit/).map(Number)
 assert.ok(x>=449&&x+w/3<=1270&&y>=171&&y+h/3<=426)
 assert.match(source,/needs:\['refugeview'[,\]]/)
})

test('a room always gets its own canvas proportions on load, entry and return from a climb',()=>{
 const rooms={lanternwood:{climb:true,width:1920,traverse(){}},sauna:{width:1620},camp:{}}
 const classes=new Set()
 const classList={toggle(name,force){
  // With no force, even an explicit undefined toggles the current state.
  if(force===undefined)force=!classes.has(name)
  if(force)classes.add(name)
  else classes.delete(name)
 }}
 const world={Discover:{rooms},s:{},stage:{classList,clientWidth:0,style:{}},game:{classList},
  narrow:{matches:true},climbSurface(){},v:{}}
 world.window=world
 runInNewContext(text('js/home.js'),world)
 world.roomWidth=()=>world.House.width(world.s.room)
 const game=text('js/game.js')
 runInNewContext(game.slice(game.indexOf('let lastInput='),game.indexOf('function toggleMenu(')),world)
 for(const room of ['kitchen','music','bed','deck','kitchen','trail','lake','sauna','camp','lanternwood','bed','kitchen']){
  world.s.room=room
  world.camera(1,true)
  const expected={panorama:['deck','lanternwood'].includes(room),trail:room==='trail',teastudio:room==='sauna'}
  for(const [name,on] of Object.entries(expected))assert.equal(classes.has(name),on,room+' '+name)
 }
})
