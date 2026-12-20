const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function water(){
 const still={animate(){}}
 const world={Path2D:class {rect(){}},ValleyDay:{at:s=>s},FernGrove:still,FernHouse:still,FernPath:still}
 world.window=world
 for(const name of ['raster','fern-pool','fern-falls']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),world,{filename:name+'.js'})
 }
 return world
}

test('the cascade, reflected light and waterline move independently and freeze with Less motion',()=>{
 const {FernFalls}=water()
 const base={}
 function marks(t,calm=false){
  const spray=[],wash=[],ripples=[]
  const g={save(){},restore(){},resetTransform(){},
   fillRect(x,y,w,h){
    if(y<324)spray.push([x,y,w,h])
    if(y>490)wash.push([x,y,w,h])
   },
   drawImage(src,x,y,w,h,u,v){
    assert.equal(src,base)
    assert.ok(y>325&&y<506)
    assert.ok(Math.abs(x-u)<=4)
    assert.equal(y,v)
    ripples.push([x,y,w,h,u])
   }}
  FernFalls.exterior(g,base,{calm,rain:0},t,false,false)
  return {spray,wash,ripples}
 }
 const a=marks(.5),b=marks(1.5)
 for(const key of Object.keys(a)){
  assert.ok(a[key].length)
  assert.notDeepEqual(a[key],b[key])
 }
 assert.deepEqual(marks(.5,true),marks(1.5,true))
})

test('the tea house only moves water inside the shared window crop',()=>{
 const {FernPool}=water()
 function frame(rain){
  let strokes=0,glints=0
  const g={save(){},restore(){},
   drawImage(tile,x,y,w,h){
    assert.ok(x>=275&&x+w<=811&&y>325&&y+h<=380)
    strokes++
   },
   fillRect(x,y,w,h){
    assert.ok(y>=324&&y+h<=380)
    if(this.fillStyle==='#fdfff2')glints+=this.globalAlpha
   }}
  FernPool.animate(g,{},1,false,{},rain,true)
  return {strokes,glints}
 }
 const sun=frame(0),rain=frame(1)
 assert.ok(sun.strokes>0)
 assert.equal(sun.strokes,rain.strokes)
 assert.ok(sun.glints>rain.glints)
})
