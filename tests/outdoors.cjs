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
const noop=()=>{}

test('the deck has one set of planes per light plate and the tips follow their own plane',()=>{
 const moves=[]
 const layer=speed=>({tile:{speed},left:0,width:1920,speed})
 const {DeckValley}=load('valley',{
  SceneRaster:{snap:x=>Math.round(x*4/3)*.75},
  DeckView:{build:night=>({night,sky:layer(.035),pass:layer(.097)}),shimmer:noop},
  DeckTrees:{build:()=>[layer(.19),layer(.62)],sway:(g,part,dx)=>moves.push([part.speed,dx])},
  Aurora:{active:()=>false},WeatherArt:{deck:noop}
 })
 const img={key:'deck'},art=DeckValley.build(img,true)
 assert.equal(DeckValley.build(img,true),art)
 assert.equal(art.night,false)
 assert.equal(DeckValley.build({key:'deck-night'},true).night,true)
 const drawn=[]
 const g={save:noop,restore:noop,translate:noop,scale:noop,drawImage:(tile,x)=>drawn.push([tile.speed,x])}
 for(const center of [480,960,1440]){
  moves.length=drawn.length=0
  DeckValley.draw(g,art,{}, {viewCenter:center},0,false,false,false)
  assert.deepEqual(moves,drawn.slice(-2))
  assert.equal(moves[1][1],Math.round((center-960)*.38*4/3)*.75)
 }
})

test('the inlet glints hold still with less motion and stay on the far shore when panning',()=>{
 const {DeckView}=load('deck-view',{})
 function glints(time,calm=false){
  const marks=[]
  const g={save:noop,restore:noop,translate:(x,y)=>assert.deepEqual([x,y],[51,0]),scale:noop,
   fillRect:(x,y,w,h)=>marks.push([x,y,w,h])}
  DeckView.shimmer(g,{calm,rain:0},time,false,51)
  return marks
 }
 assert.ok(glints(0).length)
 assert.notDeepEqual(glints(0),glints(1))
 assert.deepEqual(glints(2,true),glints(9,true))
})

test('yard variants cache separately, update after a harvest and draw the live inlet in both styles',()=>{
 const steps=[]
 const brush=new Proxy({},{get:(_,id)=>id==='createRadialGradient'||id==='createLinearGradient'?()=>({addColorStop:noop}):noop})
 const canvas=()=>({getContext:()=>brush})
 const surface=name=>({paint:()=>steps.push(name),animate:noop})
 const {Woods}=load('woods',{
  SceneRaster:{prepare:canvas,settle:x=>x},Scene:{art:()=>null},PanelType:{legend:noop},
  House:{width:()=>960,yardPath:{sign:[841,293]}},document:{createElement:canvas},
  Inlet:{gap:()=>steps.push('gap'),draw:()=>steps.push('water')},
  YardCabin:surface('cabin'),YardGravel:surface('gravel'),YardView:surface('trees'),YardWheels:surface('wagon'),
  Expansion:{variant:()=>0,landscape:noop},Pantry:{variant:(r,s)=>s.picked,landscape:()=>steps.push('plants')},
  Aurora:{active:()=>false}
 })
 const render=(yardArt,picked)=>{
  Woods.background(brush,{}, {room:'yard',yardArt,picked,minute:566,rain:0,boots:true,battery:20},{fx:{}},1,false,false)
  return steps.splice(0)
 }
 for(const picked of [false,true]){
  assert.deepEqual(render('original',picked),['gap','plants','water'])
  assert.deepEqual(render('refined',picked),['gravel','trees','cabin','wagon','plants','water'])
  assert.deepEqual(render('original',picked),['water'])
  assert.deepEqual(render('refined',picked),['water'])
 }
})
