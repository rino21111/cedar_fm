const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function load(name,world){
 world.window=world
 runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),world)
 return world
}

test('H reuses each beach style and all four follow water level changes',()=>{
 const painted=[]
 const noop=()=>{}
 const brush=new Proxy({},{get:(_,id)=>id==='createRadialGradient'||id==='createLinearGradient'?()=>({addColorStop:noop}):noop})
 const canvas=()=>({getContext:()=>brush})
 const terrain={variant:()=>0,landscape:noop}
 const {Woods}=load('woods',{
  Scene:{art:()=>null},SceneRaster:{settle:x=>x,prepare:()=>{painted.push('base');return canvas()}},
  PanelType:{legend:noop},House:{width:()=>960,beachChair:{x:700,y:445}},document:{createElement:canvas},
  Pantry:terrain,Expansion:terrain,Aurora:{active:()=>false},
  LowWater:{dry:()=>false,variant:s=>s.low,landing:()=>painted.push('landing')},
  beachHills:()=>painted.push('hills'),beachWood:()=>painted.push('wood'),
  LakePines:{paint:()=>painted.push('pines'),sway:noop},
  BeachShore:{paint:(_,refined)=>painted.push(refined?'tide':'water'),sandTones:()=>painted.push('sand'),wavelets:noop,surf:noop}
 })
 const s={room:'lake',minute:566,low:false,rain:0}
 const paint=art=>{
  s.beachArt=art
  Woods.background(brush,{},s,{fx:{}},1,false,false)
  return painted.splice(0)
 }
 const layers={
  original:['base','landing'],
  balanced:['base','hills','sand','wood','landing'],
  clean:['base','hills','water','wood','landing'],
  refined:['base','hills','pines','tide','wood','landing']
 }
 for(const low of [false,true]){
  s.low=low
  for(const [style,expected] of Object.entries(layers))assert.deepEqual(paint(style),expected)
  for(const style of Object.keys(layers))assert.deepEqual(paint(style),[])
 }
})

test('the Refined fetch boundary follows the surge, water level and motion setting',()=>{
 const {BeachShore}=load('beach-shore',{
  Path2D:class {},LowWater:{recede:(x,s)=>s.low?12:0},ValleyDay:{at:()=>({still:0})}
 })
 const at=(t,s={})=>BeachShore.shoreHeight(470,s,t)
 const samples=Array.from({length:60},(_,i)=>at(i/10))
 assert.ok(Math.max(...samples)-Math.min(...samples)>5)
 assert.equal(at(0,{calm:true}),at(3,{calm:true}))
 assert.equal(at(2,{low:true}),at(2)-12)
})

test('sand holds brief tracks on the Refined beach, never on the pier or across visits',()=>{
 const {Shore}=load('shore',{CedarFish:{surface(){}},Swimmer:{ball(){}}})
 const s={beachArt:'refined',p:{x:400,y:460},dog:{x:311,y:343}}
 const shore=Shore.setup(s,{},{}),contacts=[]
 const g=new Proxy({translate:(x,y)=>contacts.push(x)},{get:(o,k)=>o[k]||(()=>{})})
 const render=()=>{shore.ground(g,false);return contacts.splice(0)}
 shore.print(s.p,2,0)
 shore.print(s.dog,2,0)
 assert.deepEqual(render(),[400])
 s.dog.y=450
 shore.print(s.dog,2,0)
 assert.deepEqual(render(),[400,311])
 s.beachArt='clean'
 assert.deepEqual(render(),[])
 shore.tick(3)
 s.beachArt='refined'
 assert.deepEqual(render(),[])
 shore.print(s.p,2,0)
 shore.leave()
 assert.deepEqual(render(),[])
})

test('the hand-keyed walkers stamp the sand at a boot and its two supporting paw lanes',()=>{
 const world={SceneRaster:{scale:4/3},CedarFish:{surface(){}},Swimmer:{ball(){}}}
 const {BeachWalk}=load('beach-walk',world)
 const {BeachTrot}=load('beach-trot',world)
 const {Shore}=load('shore',world)
 const s={room:'lake',beachArt:'refined',boots:true,p:{x:448,y:440},dog:{x:400,y:456}}
 const shore=Shore.setup(s,{},{}),marks=[]
 const g=new Proxy({translate:(x,y)=>marks.push([x,y])},{get:(o,k)=>o[k]||(()=>{})})
 for(const side of [0,1])for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue
  const facing={x,y},landing={x:412,y:430,side,facing}
  shore.print(s.p,x,y,landing)
  shore.print(s.dog,x,y,landing)
  shore.ground(g,false)
  const p=BeachWalk.lane(facing,side,{})
  const f=BeachTrot.lane(facing,false,!!side,{}),h=BeachTrot.lane(facing,true,!side,{})
  const place=(lane,toe=0)=>[412+(lane.x+toe)*.75,430+lane.y*.75]
  assert.deepEqual(marks.splice(0),[place(p,x*(y?4:6)),place(f),place(h)])
  shore.leave()
 }
})

test('80/20 keeps bright flecks, foliage and the original boundary between sun and shade',()=>{
 const {BeachShore}=load('beach-shore',{Path2D:class {}})
 const pixels=new Uint8ClampedArray(1280*4*17)
 const sample=[168,110,80,255,246,174,94,255,45,78,37,255,255,251,224,255]
 pixels.set(sample)
 pixels.set(sample,16*1280*4)
 const g={
  getImageData(x,y){assert.equal(y,524);return {data:pixels}},
  putImageData(frame,x,y){assert.equal(y,524);assert.equal(frame.data,pixels)}
 }
 BeachShore.sandTones(g)
 assert.deepEqual([...pixels.slice(0,sample.length)],sample)
 const row=pixels.subarray(16*1280*4)
 assert.deepEqual([...row.slice(0,8)],[174,115,85,255,250,179,97,255])
 assert.deepEqual([...row.slice(8,16)],sample.slice(8))
})

test('wavelets respect reduced motion, still water and exposed steps',()=>{
 const {BeachShore}=load('beach-shore',{Path2D:class {},LowWater:{dry:s=>s.low,recede:()=>0}})
 function wavelets(state,strength=1){
  const strokes=[]
  const g={save(){},restore(){},resetTransform(){},fillRect(x,y){strokes.push([x,y])}}
  BeachShore.wavelets(g,{rain:0,...state},1,false,strength)
  return strokes
 }
 assert.deepEqual(wavelets({calm:true}),[])
 assert.deepEqual(wavelets({},.07),[])
 assert.ok(wavelets({}).some(([x])=>x<300))
 const low=wavelets({low:true})
 assert.ok(low.length>0)
 assert.ok(low.every(([x,y])=>x>455&&y>450&&y<520))
})
