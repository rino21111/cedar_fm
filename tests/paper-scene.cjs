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
 const screen={canvas:{width:1280},scale(){},save(){},restore(){},translate(){},
  fillRect(){},rotate(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){}}
 const c={window:null,console:{warn(){}},SceneRaster:{release(...tiles){for(const t of tiles)t.width=0}}}
 c.window=c
 let builds=0,frames=0,paper=0
 const tile={width:500}
 c.GlideSky={build(dark,own){builds++;own(tile);throw new Error('canvas limit')}}
 c.ValleyCompact={landscape(g,v){frames++;assert.ok(v.cx>90)},foliage(){}}
 c.PlaneArt={chase(g,p,x,y){paper++;assert.ok(Number.isFinite(x+y))}}
 for(const file of ['valley-flight','valley-chase'])runInNewContext(source(file),c)
 const flight={x:130,y:-9,z:0,theta:.1,roll:.01,u:10,w:0,pilot:{trim:0}}
 const frame=()=>c.ValleyChase.draw(screen,{minute:630,rain:0},{},
  {w:960,t:1,flight,hand:{x:0,y:0,roll:0},dark:false})
 frame();frame()
 assert.equal(builds,1)
 assert.equal(tile.width,0)
 assert.equal(paper,2)
 assert.equal(frames,2)
 c.ValleyChase.clear();frame()
 assert.equal(builds,2)
})
