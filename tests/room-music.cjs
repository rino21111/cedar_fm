// Drive actual room handlers with independent fingers and a keyboard.
// No audio hardware required. The rack and looper both report their input.
const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const script=readFileSync(join(__dirname,'../js/room-music.js'),'utf8')

class Element extends EventTarget{
 children=[]
 dataset={}
 style={setProperty(){}}
 classList={add(){},toggle(){}}
 attrs={}
 append(n){this.children.push(n)}
 get firstChild(){return this.children[0]}
 contains(n){return this.children.includes(n)}
 closest(q){return q==='[data-key]'&&this.dataset.key!=null?this:null}
 focus(){}
 remove(){}
 setPointerCapture(){}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 getBoundingClientRect(){return {left:0,top:250,width:this.dataset.key==null?480:60,height:60}}
}
function session(kind='keys'){
 const window=new EventTarget(),document=new EventTarget(),host=new Element()
 const actions=[],notes=[],loop=[],fingers=new Set()
 const s={room:'music',patch:{octave:0},discover:{instruments:{sax:{day:1}}}}
 const Sound={rack:{on(id,i,v){notes.push([id,i,v]);fingers.add(id)},off(id){fingers.delete(id)}}}
 let recording=false,redraw
 const CedarLoops={
  mount:()=>({key(){},destroy(){}}),onFinish:()=>()=>{},notes:()=>[],
  status:()=>({recording}),input:(part,data)=>loop.push([...data])
 }
 const CedarPerformance={room:()=>({
  state:{notes:'DEFGABCD'.split(''),active:-1,pressure:0},
  press(id){fingers.add(id)},release(id){fingers.delete(id)},
  slide(id,i,d){notes.push([id,i,d])},destroy(){}
 })}
 document.createElement=()=>new Element()
 document.getElementById=()=>null
 document.elementFromPoint=()=>document.point
 const UI={modal:{open:true}}
 runInNewContext(script,{window,document,Sound,CedarLoops,CedarPerformance,UI,
  requestAnimationFrame:fn=>{redraw=fn;return 1},cancelAnimationFrame(){},performance,innerHeight:320,AbortController})
 const api={save(){},react(){},instrumentAt:()=>({kind:'beat',id:'found-beat'}),
  walkPlaying:(e,drag)=>actions.push([e.clientX,e.clientY,drag]),act:id=>actions.push(id),close:()=>actions.push('close')}
 const music=window.RoomMusic
 const view=music.open(host,kind,s,api)
 const root=host.firstChild
 const face=root.children.find(n=>n.className==='rm-hands').firstChild
 const touch=(type,id,i,x,y)=>{
  document.point=face.children[i]
  face['onpointer'+type]({button:0,preventDefault(){},pointerId:id,clientX:x,clientY:y})
 }
 return {view,music,window,root,actions,notes,touch,fingers,loop,frame:()=>redraw(),record:()=>recording=true}
}

test('the bass hand stays on a held key through a change in the melody',()=>{
 const a=session()
 const hands=()=>{a.frame();return Array.from(a.music.pose().manual)}
 a.touch('down',1,0,20,280)
 a.touch('down',2,14,411,302)
 assert.deepEqual(hands(),[0,14])
 a.touch('move',2,12,349,302)
 assert.deepEqual(hands(),[0,12])
 a.touch('up',2)
 assert.deepEqual(hands(),[0,-1])
 a.touch('cancel',1)
 assert.deepEqual(hands(),[-1,-1])
 a.view.destroy()
})

test('a quiet chord can overlap a stronger stroke, slide and release fingers independently',()=>{
 const a=session()
 a.touch('down',1,2,20,260)
 a.touch('down',2,6,80,303)
 assert.equal(a.fingers.size,2)
 assert.ok(a.notes[1][2]>a.notes[0][2])
 a.touch('move',2,7,110,300)
 a.touch('cancel',1)
 a.touch('up',2)
 assert.deepEqual(a.loop.map(([pitch,v])=>v?pitch:-pitch),[62,66,-66,67,-62,-67])
 assert.equal(a.fingers.size,0)
 a.view.destroy()
 assert.equal(a.music.pose(),null)
})
test('blur and octave changes lift keys even without a keyup, with one release per attack',()=>{
 const a=session()
 for(const key of ['a','a','s','='])a.view.key({key,code:key})
 a.view.key({key:'a',code:'a'})
 a.window.dispatchEvent(new Event('blur'))
 a.view.destroy()
 assert.equal(a.fingers.size,0)
 assert.deepEqual(a.loop.map(([pitch,v])=>v?pitch:-pitch),[60,62,-60,-62,72,-72])
})
test('tenor holds its pearl at an edge and can reach a full fall on a short phone',()=>{
 const a=session('sax')
 a.touch('down',1,0,29,280)
 a.touch('move',1,1,62,281)
 a.touch('move',1,1,87,316)
 assert.equal(a.notes[0][1],0)
 assert.equal(a.notes[1][1],1)
 assert.ok(a.notes[1][2]<=-2)
 a.touch('up',1)
 assert.equal(a.fingers.size,0)
 a.view.destroy()
})
test('only an intentional tap switches instruments and a recording stays under the hands',()=>{
 const a=session()
 const e={target:a.root,button:0,isPrimary:true}
 a.root.onpointerdown(e);a.root.onclick(e)
 assert.deepEqual(a.actions,['close','found-beat'])
 a.record()
 a.root.onpointerdown(e);a.root.onclick(e)
 assert.equal(a.actions.length,2)
 a.music.swap('keys',()=>assert.equal(a.music.switching,'keys'))
 assert.equal(a.music.switching,null)
 a.view.destroy()
})

test('another finger can walk while the first holds a sax note during a take',()=>{
 const a=session('sax')
 assert.equal(a.music.carrying(),true)
 a.record()
 a.touch('down',1,1,86,280)
 const e={target:a.root,button:0,pointerId:2,isPrimary:false,clientX:175,clientY:309}
 a.root.onpointerdown(e)
 a.root.onpointerup({...e,pointerId:1})
 assert.deepEqual(a.actions,[])
 a.root.onpointerup(e)
 assert.deepEqual(a.actions,[[175,309,false]])
 assert.equal(a.fingers.size,1)
 a.touch('up',1)
 assert.equal(a.fingers.size,0)
 a.view.destroy()
 assert.equal(a.music.carrying(),false)
})
test('a cancelled walk, an instrument gesture or a fixed keyboard never starts a trip',()=>{
 for(const kind of ['sax','keys']){
  const a=session(kind)
  const e={target:a.root,button:0,pointerId:3,clientX:232,clientY:85}
  a.root.onpointerdown(e);a.root.onpointercancel(e);a.root.onpointerup(e)
  a.root.onpointerdown({...e,target:a.root.firstChild});a.root.onpointerup(e)
  if(kind==='keys'){a.root.onpointerdown(e);a.root.onpointerup(e)}
  assert.deepEqual(a.actions,[])
  a.view.destroy()
 }
})
test('room controls travel with the owned instruments throughout the house and onto the deck',()=>{
 const a=session('keys')
 const owned={instruments:{sax:{day:3}}}
 for(const room of ['music','bed','kitchen','deck','gameroom','basement']){
  const s={room,discover:owned}
  for(const kind of ['guitar','sax'])assert.equal(a.music.portable(s,kind),true)
  for(const kind of ['keys','beat','piano','organ'])assert.equal(a.music.portable(s,kind),false)
 }
 assert.equal(a.music.portable({room:'music',discover:{}},'sax'),false)
 for(const room of ['yard','lodge','lake']){
  for(const kind of ['guitar','sax'])assert.equal(a.music.portable({room,discover:owned},kind),false)
 }
 a.view.destroy()
})
