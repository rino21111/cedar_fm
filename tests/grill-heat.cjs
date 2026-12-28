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

// Drive the actual input handlers against a portrait canvas. No artwork
// is needed to distinguish a tap, a drag and an interrupted gesture.
function grill(plated=false){
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 const pen=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]||noop})
 const view=()=>({width:390,height:844,left:0,top:0})
 const tag=()=>({getContext:()=>pen,getBoundingClientRect:view,setPointerCapture:noop,focus:noop,setAttribute:noop})
 const nodes={},el=key=>nodes[key]??=tag()
 const listeners={addEventListener:noop,removeEventListener:noop}
 const ctx={window:{...listeners},handWords:t=>t,document:{...listeners,createElement:tag},GrillHeat:window.GrillHeat,
  Coals:{closeup:noop},WeatherArt:{grade:noop,hour:()=>({night:0}),settle:(g,s,night,draw)=>draw(g)},Scene:{art:()=>({width:960,height:540})},SceneRaster:{prepare:noop},
  CookFish:{cut:()=>'',span:()=>200,deep:()=>false,draw:noop},
  ResizeObserver:class{observe(){} disconnect(){}},requestAnimationFrame:noop,cancelAnimationFrame:noop}
 runInNewContext(readFileSync(join(__dirname,'../js/grill.js'),'utf8'),ctx)
 const fish=rainbow(),book={keeper:fish,best:{rainbow:{}}},state={discover:{}}
 prepare(fish).started=true
 if(plated){finish(fish.cook);fish.plated=true}
 const walks=[]
 const api={toChair:f=>walks.push(f),state,reduced:true,sky:()=>({minute:600}),save:noop,fx:noop,toast:noop,close:noop,
  react:noop,bindTap:(btn,act)=>{btn.tap=act}}
 const tool=ctx.window.openGrill({querySelector:el},book,api)
 const pointer=(event,x=195,y=388)=>el('canvas')['onpointer'+event]({
  clientX:x,clientY:y,pointerType:'touch',pointerId:1,button:0,isPrimary:true})
 return {fish,book,state,pointer,el,tool,meal:ctx.window.ShoreMeal,walks}
}

test('Eat by the water sends the actual plate to the chair without spending it on the walk',()=>{
 const {fish,book,el,tool,meal,walks}=grill(true)
 assert.equal(el('.gr-main').textContent,'Eat by the water')
 el('.gr-main').tap()
 assert.equal(walks.length,1)
 assert.equal(walks[0],fish)
 tool.destroy()
 // Stopping before the chair leaves the meal at the grill.
 assert.equal(book.keeper,fish)
 assert.equal(book.shore,undefined)
 assert.equal(meal.seat(book,fish),true)
 assert.equal(book.keeper,null)
 assert.equal(book.shore,fish)
 assert.equal(fish.bites,undefined)
 meal.bite(book,fish)
 const saved=JSON.parse(JSON.stringify(book))
 meal.bite(saved,fish)
 assert.equal(saved.shore.bites,1,'a stale animation cannot take another bite')
 meal.bite(saved,saved.shore)
 assert.equal(saved.shore.bites,2)
 assert.deepEqual(saved.shore.cook,JSON.parse(JSON.stringify(fish.cook)))
 meal.bite(saved,saved.shore)
 assert.equal(saved.shore,undefined)
})

test('a second fish cannot overwrite leftovers by the water and can still go home',()=>{
 const {fish,book,state,pointer,el,tool,meal,walks}=grill(true)
 const first=book.shore={...fish,bites:1}
 pointer('down');pointer('up')
 assert.equal(walks.length,0)
 assert.match(el('p').textContent,/beach chair/)
 assert.equal(meal.seat(book,fish),false)
 tool.key({key:'p'})
 assert.equal(book.shore,first)
 assert.equal(book.keeper,null)
 assert.equal(state.discover.takeHome.cook,fish.cook)
 tool.destroy()
})

test('a swipe cannot resume the grill, eat a plate or choose a second action',()=>{
 const {book,state,pointer,el,tool}=grill()
 pointer('down');pointer('move',280);pointer('up')
 assert.equal(el('.gr-main').textContent,'Resume')
 pointer('down');pointer('up')
 assert.equal(el('.gr-main').textContent,'Flip')
 el('.gr-serve').tap();el('.gr-serve').tap()
 assert.equal(book.best.rainbow.grilled,1)
 assert.ok(book.keeper?.plated)
 pointer('down');pointer('up',294)
 assert.ok(book.keeper?.plated)
 tool.key({key:'p'})
 assert.ok(state.discover.takeHome)
 assert.equal(book.keeper,null)
 tool.destroy()
})
test('a canceled drag cannot turn a fish and a quick swipe uses its last point',()=>{
 const {fish,pointer,tool}=grill()
 tool.key({key:' '})
 pointer('down');pointer('cancel');pointer('up')
 assert.equal(fish.cook.side,0)
 pointer('down');pointer('up',350,429)
 assert.equal(fish.cook.side,0)
 assert.ok(fish.cook.x>.9)
 assert.ok(fish.cook.y>.15&&fish.cook.y<.43)
 assert.ok(Math.abs(Math.hypot(fish.cook.x,fish.cook.y)-1)<.001)
 tool.destroy()
})
