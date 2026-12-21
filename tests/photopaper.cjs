const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
for(const name of ['photopaper','darkroom'])runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),{window})
const P=window.PhotoPaper,D=window.Darkroom.model
const W=768,H=512
const sheet=(tone=128)=>new Uint8ClampedArray(W*H*4).fill(tone)
const center=(W*256+384)*4
function run(b,time,aim=()=>0,temp=20,stage='developer',load=Array(384).fill(.6),fps=30){
 for(let t=0;t<time*fps;t++)P.bathe(b,1/fps,aim(t/fps),stage,temp,load)
 return b
}
const rock=t=>.69*Math.sin(t*3.15)
function see(b,temp=20,tone=70){
 const print=sheet()
 P.emerge(sheet(tone),print,{...b,fix:1},temp)
 return print[center]
}

test('The same dose is accumulated at rest, on repeated strokes and at different pointer rates',()=>{
 const a=P.fresh(),here=192+128*384
 for(let i=0;i<120;i++)P.pass(a,1/30,-82,384,256,384,256)
 assert(Math.abs(8+P.replay(a)[here]-4.1)<.001)
 assert.equal(a.path.length,1)
 P.pass(a,4,82,384,256,384,256)
 assert(Math.abs(8+P.replay(a)[here]-8.1)<.001)
 assert(Math.abs(P.replay(a)[here]-.1)<.001)
 function sweep(fps){
  const m=P.dose()
  for(let i=0;i<fps;i++)P.move(m,1/fps,38,264+240*i/fps,256,264+240*(i+1)/fps,256)
  return m
 }
 const lo=sweep(30),hi=sweep(120)
 for(let i=0;i<lo.length;i++)assert(Math.abs(lo[i]-hi[i])<.002)
 assert(hi[here]>.23&&hi[here]<.32)
 assert.equal(hi[0],0)
})
test('A still card leaves a much harder edge than a moving one',()=>{
 const fixed=P.dose(),feather=P.dose(),i=128*384+192
 P.move(fixed,2,-82,384,256,384,256)
 for(let n=0;n<60;n++)P.move(feather,1/30,-82,334+n*100/60,256,334+(n+1)*100/60,256)
 assert(fixed[i]<-1.9&&feather[i]<-1.9)
 assert(fixed[i+33]<-1.9&&fixed[i+41]===0)
 assert(feather[i+35]>-1.4&&feather[i+41]<-.75)
})
test('Each wedge exposes the selected crop at exactly the time and illumination of its full sheet',()=>{
 const r={...P.fresh(),stock:1,grade:2,x:691},src=sheet(),map=P.dose(),times=D.bands(r.time)
 for(let i=0;i<src.length;i++)src[i]=(i%197)+28
 const bands=P.coat(src,r,map,times,'Daylight 100')
 for(const [k,time] of times.entries()){
  const full=P.coat(src,{...r,time},map,null,'Daylight 100')
  for(const y of [0,90,256,511])for(let x=Math.ceil(k*W/5);x<Math.ceil((k+1)*W/5);x++){
   const sample=4*(W*y+x),pixel=4*(W*y+r.x-77+x-Math.ceil(k*W/5))
   assert.equal(bands[sample],full[pixel])
   assert.equal(bands[sample+2],full[pixel+2])
  }
 }
})
test('Paper speed, film base and contrast filter matter. Printing cannot add detail to a flat negative',()=>{
 const r=P.fresh(),src=sheet(),map=P.dose()
 const value=(change,stock)=>P.coat(src,{...r,...change},map,null,stock)[center]
 assert(value({time:3})<value({time:0}))
 assert(value({stock:1})>value({stock:0}))
 assert(value({stock:2})<value({stock:0}))
 assert(value({},'Silver 1600')>value({},'Daylight 100'))
 src.fill(244)
 assert(value({grade:2})>value({grade:1}))
 src.fill(255)
 const out=P.coat(src,{...r,time:6},map)
 assert.equal(out[center-4],out[center+4])
})
test('Developer responds to agitation, time and temperature, with a plateau before fog',()=>{
 const brew=(t,temp=20,aim=rock)=>see(run(P.bath(),t,aim,temp),temp)
 assert(brew(4)>brew(10)+10)
 assert(brew(4,18)>brew(4,24))
 assert(brew(10,20,()=>0)>brew(10)+14)
 assert.equal(brew(11),brew(14))
 assert(see(run(P.bath(),28,rock),20,230)+40<see(run(P.bath(),13,rock),20,230))
 const still=run(P.bath(),11,()=>1),balanced=run(P.bath(),11,rock)
 assert(still.dev[0]*3<still.dev[23])
 assert(Math.abs(balanced.dev[0]-balanced.dev[23])<1.2)
 assert(Math.abs(see(run(P.bath(),5,rock,20,'developer',undefined,120))-brew(5))<4)
})
test('Stopping halts the reaction and fixer clears the veil without further blackening',()=>{
 const b=run(P.bath(),5,rock)
 run(b,2,rock,20,'stop')
 const prior=JSON.stringify(b.dev),age=b.age
 assert.equal(b.stop,1)
 run(b,1,rock,20,'stop')
 const latent=sheet(52),out=sheet()
 P.emerge(latent,out,b,20)
 const before=out[center]
 run(b,4,rock,20,'fixer')
 P.emerge(latent,out,b,20)
 assert.equal(b.fix,1);assert.equal(b.age,age)
 assert.equal(JSON.stringify(b.dev),prior)
 assert(out[center]<before)
})
test('A wet sheet can pause, reload and finish in the same condition. Malformed sheets fall back safely',()=>{
 const r=P.fresh()
 r.stage='developer'
 r.bath=run(P.bath(),4,rock)
 P.pass(r,3,-38,88,78,100,128)
 const copy=P.read(JSON.stringify(r))
 assert.deepEqual(P.replay(copy),P.replay(r))
 run(copy.bath,5,rock);run(r.bath,5,rock)
 assert.deepEqual(copy.bath.dev,r.bath.dev)
 for(const bad of [{stock:3},{temp:-6},{bath:{}},{path:[[1,145,0,0,768,512]]},{stage:'shutter'},{time:8},{x:-30}]){
  assert.equal(P.read(JSON.stringify({...r,...bad})),undefined)
 }
})
test('Keeping an eight-second hand print always saves the rendered paper. A failed write cannot change the prior edition',()=>{
 const r=P.fresh(),f={id:'new',fixed:true,edition:'Silver'}
 const storage={'new':'negative','new.paper':'silver','new.bench':'in progress'}
 const lab={stash:()=>false,erase:k=>delete storage[k]}
 assert(D.printSheet(lab,f,r,()=>'data:image/jpeg;base64,AAA'))
 assert.equal(storage['new.paper'],'silver')
 assert.equal(storage['new.bench'],'in progress')
 assert.equal(f.edition,'Silver')
 lab.stash=(k,v)=>{storage[k]=v;return true}
 assert.equal(D.printSheet(lab,f,r,()=>'data:image/jpeg;base64,BBB'),undefined)
 assert.equal(storage.new,'negative')
 assert.equal(storage['new.paper'],'data:image/jpeg;base64,BBB')
 assert.equal(storage['new.bench'],undefined)
 assert.equal(f.edition,'Color')
})
