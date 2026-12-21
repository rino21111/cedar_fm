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
