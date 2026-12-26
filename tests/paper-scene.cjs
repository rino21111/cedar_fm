const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const source=name=>readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8')

test('the throwing arm stays jointed and every stroke meets the same release pose',()=>{
 const window={},document={createElement:()=>({getContext:()=>({})})}
 runInNewContext(source('skimthrow'),{window,document})
 const {paperPose}=window.SkimThrow
 const length=([x,y],[u,v])=>Math.hypot(x-u,y-v)
 for(const boots of [false,true])for(const angle of [-.45,0,.65]){
  const pose=(x,y,follow)=>paperPose({x,y},follow,angle,2.1,false,boots)
  const release=pose(0,0,0)
  const back=pose(-129,-54,null),forward=pose(163,-54,null)
  assert.ok(back.grip[0]<back.shoulder[0]&&forward.grip[0]>forward.shoulder[0])
  assert.ok(release.grip[0]>55)
  assert.ok(pose(32,-64,null).grip[1]<pose(32,64,null).grip[1])
  for(const x of [-144,-40,0,61,184])for(const y of [-93,0,75]){
   assert.ok(length(pose(x,y,0).grip,release.grip)<1e-6)
   assert.deepEqual(pose(x,y,-1).grip,pose(x,y,null).grip)
   for(let n=-20;n<=20;n++){
    const p=pose(x,y,n/20)
    assert.ok(Math.abs(length(p.shoulder,p.elbow)-25.5)<1e-6)
    assert.ok(Math.abs(length(p.elbow,p.palm)-24)<1e-6)
    assert.ok(Math.abs(length(p.palm,p.grip)-8)<1e-6)
    assert.ok(Math.abs(p.grip[0])<96&&p.grip[1]>-194)
   }
  }
 }
})

test('the Valley sky paints without newer array methods or canvas readback',()=>{
 const window={},layers=[]
 const gradient=()=>({addColorStop(){}})
 const document={createElement(){
  const canvas={getContext:()=>({
   canvas,translate(){},save(){},restore(){},fillRect(){},
   createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData(img){assert.ok(img.data.some(v=>v!==0))}
  })}
  return canvas
 }}
 runInNewContext('Array.prototype.findLastIndex=undefined; Array.prototype.at=undefined;\n'+source('glide-sky'),
  {window,document,RidgeArt:()=>({puff(){}})})
 for(const dark of [false,true]){
  layers.length=0
  const sky=window.GlideSky.build(dark,c=>layers.push(c))
  assert.equal(layers.length,6)
  assert.ok(Object.values(sky).every(c=>layers.includes(c)))
  assert.ok(layers.reduce((s,c)=>s+c.width*c.height*4,0)<16*1024*1024)
 }
})

test('when scenery runs out of memory the same flight paints and the cache can recover',()=>{
 const gradient=()=>({addColorStop(){}})
 const screen={canvas:{width:1280},createLinearGradient:gradient,createRadialGradient:gradient}
 for(const k of ['scale','save','restore','translate','fillRect','rotate','beginPath','closePath','arc','ellipse','rect','clip','fill','moveTo','lineTo','stroke'])screen[k]=()=>{}
 const c={window:null,console:{warn(){}},SceneRaster:{pens:()=>({line(){},box(){}}),release(...tiles){for(const t of tiles)t.width=0}}}
 c.window=c
 let builds=0,paper=0,floors=0
 const tile={width:500}
 c.Glade={paint(dark,own){builds++;own(tile);throw new Error('canvas limit')}}
 c.PlaneArt={paper(g,p,x,y){paper++;assert.ok(Number.isFinite(x+y))}}
 for(const file of ['weatherart','valley-flight','valley-side'])runInNewContext(source(file),c)
 const V=c.ValleySide
 const scene={floor(){floors++},front(){},people(){}},grip={x:0,y:0}
 const flights=[1,30,96,130,186,260,330].map(x=>({x,y:-2,z:0,theta:.1,roll:.01,u:6,v:0,hit:null}))
 for(const flight of flights){
  V.rewind()
  for(let i=0;i<60;i++)V.follow(flight,.05,960,540)
  V.draw(screen,{minute:630,rain:.4},{},{w:960,H:540,t:1,time:4,flight,grip,dark:false,scene})
 }
 assert.equal(builds,1)
 assert.equal(tile.width,0)
 assert.equal(paper,flights.length)
 assert.ok(floors>0&&floors<flights.length)
 V.clear()
 V.draw(screen,{minute:630,rain:0},{},{w:960,H:540,t:1,time:4,flight:flights[0],grip,dark:false,scene})
 assert.equal(builds,2)
})

test('the painted valley and the flight model agree about where things are',()=>{
 const c={document:{}};c.window=c
 for(const file of ['valley-flight','valley-side'])runInNewContext(source(file),c)
 const {X,Y,edge,boards,level}=c.ValleySide.model,F=c.ValleyFlight
 // The boards run out where the porch does, and nothing doubles back.
 assert.ok(Math.abs(edge(boards)-X(F.porch))<18)
 for(let x=-2;x<370;x+=.25)assert.ok(X(x+.25)>X(x))
 for(const x of [1,6,40,200])for(let y=-20;y<6;y+=.5)assert.ok(Y(x,y+.5)<Y(x,y))
 assert.ok(Math.abs(Y(0,0)-boards)<1e-9)
 assert.equal(level,Y(200,F.water))
})
