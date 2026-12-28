// A fingertip rolls a little during a tap, and Safari reports all of it.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const source=readFileSync(join(__dirname,'../js/game.js'),'utf8')
const from=source.indexOf('const tapSlop='),to=source.indexOf("document.addEventListener('keydown'",from)

function bedroom(narrow){
 assert.ok(from>0&&to>from)
 const canvas={setPointerCapture(){},getBoundingClientRect:()=>({height:540})}
 const out={requests:[],walks:[],pans:[]}
 runInNewContext('let tap=null,looking=false,hovering=null,byKeys=false,cameraX=600;'+source.slice(from,to),{
  canvas,narrow:{matches:narrow},ready:true,busy:false,modal:{open:false},performance,
  s:{room:'bed',discover:{}},v:{t:1},p:{x:768,y:302},Discover:{rooms:{}},Alpine:{watchAt:()=>false},
  shore:{aiming:()=>false,dogBusy:()=>false},roomWidth:()=>960,stage:{clientWidth:960},
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),at:e=>({x:e.clientX,y:e.clientY}),hit:()=>null,
  exitAt:()=>({id:'go'}),request:o=>out.requests.push(o.id),walkTo:pt=>out.walks.push(pt),panTo:x=>out.pans.push(x)
 })
 out.slide=(dx,pointerType='touch')=>{
  const e=x=>({pointerId:1,pointerType,button:0,buttons:1,clientX:x,clientY:250})
  canvas.onpointerdown(e(930));canvas.onpointermove(e(930+dx/2));canvas.onpointermove(e(930+dx));canvas.onpointerup(e(930+dx))
  return out
 }
 return out
}

test('A tap that rolls a few pixels still goes through the door',()=>{
 for(const narrow of [true,false])for(const dx of [0,8,-8,12,-12]){
  const {requests,walks,pans}=bedroom(narrow).slide(dx)
  assert.deepEqual([requests,walks.length,pans.length],[['go'],0,0],narrow+' '+dx)
 }
})

test('A real swipe still pans, starting from where the view was',()=>{
 const {requests,pans}=bedroom(true).slide(-60)
 assert.equal(requests.length,0)
 assert.deepEqual(pans,[600,630])
})

test('A mouse still drags after a short move',()=>{
 const {requests,walks}=bedroom(false).slide(20,'mouse')
 assert.equal(requests.length,0)
 assert.ok(walks.length)
})
