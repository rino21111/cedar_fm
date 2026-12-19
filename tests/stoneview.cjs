const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const game={}
game.window=game
for(const name of ['skipping','shingle','stoneview']){
 runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),game)
}
const {model,size}=game.StoneView
const palette=[0x221d24,0x473436,0x69616c,0x9a8582,0xc7baa1,0xffdfc3]
const beach=game.Shingle.stretch(4321,0)

test('stones turn edge on at the thickness used by the throw',()=>{
 const stones=[...beach,...game.Shingle.stretch(76,-9),...game.Shingle.stretch(800,4)]
 for(const {stone,turn} of stones){
  const mesh=model(stone,palette)
  const face=mesh.view(0,turn,'Day')
  assert.ok(Math.abs((face.right-face.left)/2-stone.mm)<stone.mm*.15)
  for(const spin of [turn,turn+1.3]){
   const edge=mesh.view(Math.PI/2,spin,'Day')
   assert.ok(Math.abs(edge.bottom-edge.top-2*stone.thickness)<=3)
   const alpha=k=>edge.pixels[k*4+3]
   for(let x=edge.left;x<=edge.right;x++)assert.ok(alpha(size/2*(size+1)+x))
   for(let y=edge.top;y<=edge.bottom;y++)assert.ok(alpha(size/2*(size+1)+y*size))
  }
 }
})

test('the same stone retains its faces and markings through rotation, relighting and re-selection',()=>{
 const {stone,turn}=beach[2]
 const copy={...stone}
 const mesh=model(stone,palette)
 const face=mesh.view(0,turn,'Day').pixels.slice()
 const back=mesh.view(Math.PI,turn,'Day').pixels.slice()
 assert.notDeepEqual(back,face)
 assert.notDeepEqual(mesh.view(0,turn+1,'Day').pixels,face)
 const moonlit=mesh.view(0,turn,'Night').pixels
 assert.notDeepEqual(moonlit,face)
 for(let i=3;i<face.length;i+=4)assert.equal(moonlit[i],face[i])
 assert.deepEqual(mesh.view(0,turn,'Day').pixels,face)
 assert.deepEqual(model(copy,palette).view(Math.PI,turn,'Day').pixels,back)
 assert.deepEqual({...stone},copy)
})
