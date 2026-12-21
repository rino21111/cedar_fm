// node --test tests/grill-heat.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/grillheat.js'),'utf8'),{window})
const {prepare,advance,finish,thickness,taste}=window.GrillHeat

function heat(fish,seconds,fps=30){
 const c=prepare(fish)
 for(let i=0;i<seconds*fps;i++)advance(c,thickness(fish),1/fps)
 return c
}
function both(fish,seconds,radius=0,seasoning=null,fps=30){
 const c=prepare(fish)
 c.x=radius
 if(seasoning)c[seasoning]=[0,0]
 heat(fish,seconds,fps)
 c.side=1
 advance(c,thickness(fish),.44,true)
 heat(fish,seconds,fps)
 return c
}
const rainbow=()=>({id:'rainbow',cm:44})

test('The same fire can crisp a small fish and leave a thick steak cold',()=>{
 const thin=both({id:'bluegill',cm:16},6)
 const thick=both({id:'pike',cm:105},6)
 assert.ok(thin.skin[0]>.78&&thick.skin[0]>.78)
 assert.ok(thin.core>thick.core+.4)
 finish(thin);finish(thick)
 assert.equal(thin.covered,false)
 assert.equal(thick.covered,true)
})
test('Turning stops the sear while residual heat continues to move inward',()=>{
 const fish=rainbow(),c=heat(fish,7)
 const before=structuredClone(c)
 c.side=1
 advance(c,thickness(fish),.44,true)
 assert.ok(c.core>before.core)
 assert.equal(c.skin[0],before.skin[0])
 assert.equal(c.skin[1],0)
 heat(fish,1)
 assert.equal(c.skin[0],before.skin[0])
 assert.ok(c.skin[1]>0)
})
test('Miso can scorch before the center cooks. The cooler rim protects the glaze',()=>{
 const a=rainbow(),b=rainbow()
 const hot=both(a,7,0,'toast')
 const gentle=both(b,10,.69,'toast')
 finish(hot);finish(gentle)
 assert.equal(hot.covered,false)
 assert.equal(gentle.covered,false)
 assert.match(taste(a),/scorch/)
 assert.match(taste(b),/Glossy/)
})
test('Alder needs both sides, enough time away from direct heat, and a moist finish',()=>{
 for(const [sec,radius,success] of [[7,0,false],[5,1,false],[10,.69,true],[15,1,true],[25,1,false]]){
  const c=both(rainbow(),sec,radius,'alder')
  finish(c)
  assert.equal(c.savedSmoke,success)
 }
 const c=both(rainbow(),10,.69,'alder')
 c.alder[1]=.1
 finish(c)
 assert.equal(c.savedSmoke,false)
})
test('An early plate gets a covered finish once. It cannot be probed or smoked again',()=>{
 const fish=rainbow(),c=both(fish,1,1,'alder')
 finish(c)
 assert.equal(c.covered,true)
 assert.match(taste(fish),/under cover/)
 assert.equal(c.savedSmoke,false)
 const plate=JSON.stringify(c)
 heat(fish,30);finish(c)
 assert.equal(JSON.stringify(c),plate)
})
test('A legacy paused grill preserves both faces, glaze, position and later resume',()=>{
 const legacy={...rainbow(),cook:{side:1,started:true,skin:[.89,.37],x:.44,y:0,toast:[.8,.3]}}
 const c=prepare(legacy)
 assert.deepEqual(c.dose,[.89,.37])
 assert.notEqual(c.dose,c.skin)
 heat(legacy,1)
 assert.equal(c.skin[0],.89)
 assert.ok(c.skin[1]>.37)
 assert.ok(c.toast[1]>.3)
 const save=JSON.parse(JSON.stringify(legacy))
 heat(save,4);heat(legacy,4)
 assert.equal(JSON.stringify(save),JSON.stringify(legacy))
 const plate={...rainbow(),plated:true,cook:{skin:[.8,.8],side:1}}
 assert.ok(prepare(plate).core>=1)
})
test('Resting uses the remaining heat consistently across frame rates',()=>{
 const a=both(rainbow(),9,.69,null,30),b=both(rainbow(),9,.69,null,60)
 const early=a.core
 finish(a);finish(b)
 assert.ok(a.core>early&&a.core>=.95&&!a.covered)
 assert.ok(Math.abs(a.core-b.core)<1e-9)
})

test('Small sunfish cook quickly. Brook trout take smoke and kokanee can hold a glaze',()=>{
 const small={id:'pumpkinseed',cm:18},brook={id:'brook',cm:33},kokanee={id:'kokanee',cm:42}
 assert.ok(thickness(small)<thickness(brook)&&thickness(brook)<thickness(kokanee))
 const smoked=both(brook,11.5,.92,'alder'),glazed=both(kokanee,10,.69,'toast')
 finish(smoked);finish(glazed)
 assert.ok(smoked.savedSmoke)
 assert.match(taste(kokanee),/Glossy/)
})
