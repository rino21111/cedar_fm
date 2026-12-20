const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Follow the actual renderer through both layers of each sprite. Record the
// selected artwork before lighting, clipping and equipment are applied.
async function sprites(){
 const world={Image:class{naturalWidth=1},Path2D:class{},SceneRaster:{
  scale:4/3,
  loadImage:async(image,file)=>{image.file=file},
  cel:(image,crop)=>ctx=>ctx.layers.push([image.file,...crop]),
  nativeCel:(image,x,y,w,h)=>ctx=>ctx.layers.push([image.file,x,y,w,h])
 }}
 world.window=world
 for(const file of ['sprites','poodle'])runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),world)
 await Promise.all([world.Sprites.ready,world.poodleReady])
 return (actor,options,stride,gait)=>{
  const ctx={layers:[],save(){},restore(){},beginPath(){},rect(){},moveTo(){},lineTo(){},closePath(){},clip(){},scale(){},translate(){}}
  world.Sprites[actor](ctx,0,0,{pose:'walk',...options,stride,gait})
  return ctx.layers
 }
}

test('each original walk and trot pose holds for half its usual time before one extra drawing',async()=>{
 const draw=await sprites()
 const profile=[0,.105,.255,.5,.65,.82,1],depth=[0,.245,.5,.745,1],trot=[0,.25,.5,.75,1]
 for(const dir of ['right','left','down','up']){
  const side=dir==='left'||dir==='right'
  for(const actor of ['person','dog']){
   const pup=actor==='dog',times=pup?trot:side?profile:depth
   for(const variant of pup?[{},{duck:true}]:[{},{jacket:true},{mug:true},{mug:true,jacket:true}]){
    const extra=new Set()
    for(let i=0;i<times.length-1;i++){
     const pose=(fraction,gait)=>draw(actor,{dir,...variant},times[i]+fraction*(times[i+1]-times[i]),gait)
     const original=pose(.01,1)
     assert.equal(original.length,2)
     assert.deepEqual(pose(.49,2),original)
     assert.deepEqual(pose(.99,1),original)
     const next=pose(.51,2)
     assert.deepEqual(pose(.99,2),next)
     assert.equal(next[0][0],pup?'pup-steps.png':'walk-steps.png')
     assert.deepEqual(next[1],original[1])
     extra.add(next[0].join())
    }
    assert.equal(extra.size,times.length-1)
   }
  }
 }
})
