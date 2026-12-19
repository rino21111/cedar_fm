const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function visit(room,x,playing=true){
 const window={}
 runInNewContext(readFileSync(join(__dirname,'../js/deer.js'),'utf8'),{window})
 const deer=window.CedarDeer,s={room,p:{x,y:393},dog:{room,x,y:403}}
 deer.enter(s,playing)
 const targets=()=>{
  const found=[]
  deer.items(s,(id,label,l,t,w,h,x,y,dir)=>found.push({id,l,t,w,h,x,y,dir}))
  return found
 }
 return {deer,s,targets}
}

test('Orchard attracts the family outdoors, with no bedroom or off-record target',()=>{
 assert.deepEqual(visit('bed',425).targets(),[])
 assert.deepEqual(visit('trail',54,false).targets(),[])
 assert.ok(visit('trail',54).targets().length)
})

test('watching from either approach leaves room to forage and the dog can startle both deer',()=>{
 for(const from of [54,1386]){
  const {deer,s,targets}=visit('trail',from)
  const {x,y,dir}=targets()[0]
  assert.equal(dir,from<800?'right':'left')
  Object.assign(s.p,{x,y})
  for(let i=0;i<200;i++)deer.update(s,.04)
  const patches=targets()
  assert.ok(patches.length)
  assert.ok(patches.every(a=>a.l>934||a.l+a.w<934||a.t>285||a.t+a.h<285))
  Object.assign(s.dog,{x:920,y:375})
  deer.update(s,.06)
  assert.deepEqual(targets(),[])
  s.dog.x=from
  deer.update(s,30)
  assert.deepEqual(targets(),[])
 }
})

test('a close approach clears moving targets and a quiet return starts a fresh visit',()=>{
 const {deer,s,targets}=visit('trail',54)
 deer.update(s,2)
 s.p.x=826
 deer.update(s,.05)
 assert.deepEqual(targets(),[])
 s.p.x=54
 deer.enter(s,true)
 assert.ok(targets().length)
})
