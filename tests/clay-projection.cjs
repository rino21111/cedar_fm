const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Exercise the real software projection without a browser. Only the final
// canvas upload and aperture path need stand-ins.
const window={}
const document={
 createElement(){
  return {getContext(){return {
   canvas:this,
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData(frame){this.canvas.pixels=frame.data}
  }}}
 }
}
runInNewContext(readFileSync(join(__dirname,'../js/ceramics.js'),'utf8'),
 {window,document,Path2D:class {rect(){}}})
const {model:{blank,surface},still}=window.Ceramics
const ring=f=>Array.from({length:32},(_,i)=>f(i*Math.PI/16))
function piece(overrides={}){
 return {...blank('mug'),thrown:1,stage:'wet',body:1,seed:53748,
  form:Array(12).fill(92),wall:Array(12).fill(14),h:145,open:78,depth:124,
  rim:ring(()=>0),relief:Array(384).fill(0),water:.7,...overrides}
}

test('the first thumbprint opens the solid top without a gap along the shifting rim',()=>{
 const render=surface()
 const c=piece({open:0,depth:0,rim:ring(a=>6*Math.sin(a))})
 const lump=render(c,.30,true,.23)
 assert.equal(lump.face.includes(3),false)
 assert.equal(lump.face.includes(4),false)
 c.open=13;c.depth=16
 const b=render(c,.30,true,.23),w=b.image.width
 assert.ok(b.face.includes(3))
 for(let i=w;i<b.face.length-w;i++){
  if(!b.face[i]&&b.face[i-1]&&b.face[i+1]&&b.face[i-w]&&b.face[i+w]){
   assert.fail('Open pixel on the surface at '+i)
  }
 }
})

test('the opening follows the thick side around the wheel and into the tea service',()=>{
 const c=piece({bias:ring(a=>9*Math.sin(a))})
 const front=still(c).mouth
 const rear=still({...c,angle:Math.PI}).mouth
 const even=still(piece()).mouth
 assert.ok(front.x<even.x-5)
 assert.ok(rear.x>even.x+5)
})

test('puddled slip changes reflections inside the well without changing the contour',()=>{
 const render=surface(),c=piece()
 const a=render(c,.30,true,0),first=a.image.pixels.slice(),face=a.face.slice()
 c.pool=.84
 const b=render(c,.30,true,0)
 assert.deepEqual(b.face,face)
 let wet=0
 for(let i=0;i<face.length;i++){
  if(first[i*4]!==b.image.pixels[i*4]){
   assert.ok(face[i]>=3)
   wet++
  }
 }
 assert.ok(wet>300)
})

test('a pulled handle behind a thin mug cannot show through its wall or inside its lip',()=>{
 const render=surface()
 const c=piece({open:89,wall:Array(12).fill(3),grip:{reach:58,bend:.04,bond:.85}})
 let count=0
 for(const turn of [.36,1.05,Math.PI*.5,2.19,2.81]){
  const {face,image,grip}=render(c,.26,false,turn)
  const w=image.width
  for(let i=0;i<face.length;i++){
   const j=Math.floor(i/w)*grip.image.width+i%w+grip.pad
   if(!grip.image.pixels[j*4+3])continue
   assert.equal(face[i],0)
   count++
  }
 }
 assert.ok(count>100)
})

test('glazing the handle follows the visible arc beyond the body canvas',()=>{
 const render=surface(),c=piece({form:Array(12).fill(124),grip:{reach:78,bend:.01,bond:1}})
 const {image,grip}=render(c,.26,false,0)
 const {hit}=grip
 let upper=1,lower=0,overhang=false
 const w=grip.image.width
 for(let i=0;i<grip.image.pixels.length/4;i++){
  if(!grip.image.pixels[i*4+3])continue
  const x=i%w-grip.pad
  const t=hit(x,Math.floor(i/w))
  assert.ok(Number.isFinite(t)&&t>=0&&t<=1)
  if(x>=image.width)overhang=true
  upper=Math.min(t,upper)
  lower=Math.max(t,lower)
 }
 assert.ok(overhang&&upper<.2&&lower>.8)
 assert.equal(hit(image.width/2,image.height/2),null)
})

test('overhanging bowls and tall shoulders stay inside the raster when tilted',()=>{
 const render=surface()
 const cases=[
  {h:70,depth:61,form:[135,138,141,146,151,150,144,131,113,94,79,62],open:124},
  {h:39,depth:25,form:[150,143,138,134,132,129,120,117,108,99,91,78],open:139,rim:ring(a=>-14*Math.sin(2*a))},
  {h:225,depth:206,form:[106,124,140,127,110,84,71,78,90,108,133,141],open:95,rim:ring(a=>14*Math.sin(2*a)),dx:12,dz:13}
 ]
 for(const profile of cases){
  const c=piece(profile)
  const {image,face,box}=render(c,.59,true,.3)
  // The top 19 rows of the pot texture sit above the studio canvas.
  assert.equal(face.subarray(0,image.width*19).some(Boolean),false)
  assert.equal(face.subarray(-image.width).some(Boolean),false)
  const turned=window.Ceramics.model.dimensions(c,.59,.3+Math.PI)
  assert.equal(turned.angle,box.angle)
  assert.equal(turned.rim,box.rim)
 }
})

test('new tool strokes match a fresh projection after edits, sponging and history rollover',()=>{
 const render=surface()
 const point=(x,y,w)=>x+(y<<10)+(w<<18)
 const c=piece({tracks:[point(340,100,13),point(360,100,13)]})
 const first=render(c,.30,true,0).image.pixels.slice()
 c.tracks.push(point(396,101,11),point(440,104,13))
 const drawn=render(c,.30,true,0).image.pixels.slice()
 assert.notDeepEqual(drawn,first)
 c.tracks.push((1<<22)+point(361,100,0),point(416,100,0))
 const sponged=render(c,.30,true,0).image.pixels.slice()
 assert.notDeepEqual(sponged,drawn)
 const fresh=surface()
 assert.deepEqual(sponged,fresh(c,.30,true,0).image.pixels)
 c.tracks.splice(0,3,point(341,83,14),point(368,83,14),point(388,83,14))
 assert.deepEqual(render(c,.30,true,0).image.pixels,surface()(c,.30,true,0).image.pixels)
 c.tracks.length=0
 assert.deepEqual(render(c,.30,true,0).image.pixels,surface()(c,.30,true,0).image.pixels)
})

test('a brush dab on a new bowl floor has radial position and legacy glaze keeps its mapping',()=>{
 const c=piece({h:44,depth:22,form:Array(12).fill(141),open:127})
 const render=surface()
 const floorRows=b=>{
  const rows=new Set()
  for(let i=0;i<b.face.length;i++)if(b.face[i]===4)rows.add(Math.floor(b.uv[i]/768))
  return rows
 }
 assert.deepEqual(floorRows(render(c,.56,false,0)),new Set([207]))
 c.floorUV=1
 const rows=floorRows(render(c,.56,false,0))
 assert.ok(rows.size>80)
 assert.ok(Math.min(...rows)<50)
 assert.ok(Math.max(...rows)>200)
})
