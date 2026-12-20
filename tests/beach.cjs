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

test('static beach art is reused on H, and both versions follow water level changes',()=>{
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
  BeachShore:{paint:()=>painted.push('water'),wavelets:noop}
 })
 const s={room:'lake',minute:566,low:false,rain:0}
 const paint=art=>{
  s.beachArt=art
  Woods.background(brush,{},s,{fx:{}},1,false,false)
  return painted.splice(0)
 }
 const clean=['base','hills','water','wood','landing'],original=['base','landing']
 assert.deepEqual(paint('clean'),clean)
 assert.deepEqual(paint('original'),original)
 assert.deepEqual(paint('clean'),[])
 s.low=true
 assert.deepEqual(paint('clean'),clean)
 assert.deepEqual(paint('original'),original)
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
