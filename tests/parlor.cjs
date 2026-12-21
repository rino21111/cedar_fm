const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const script=readFileSync(join(__dirname,'../js/parlor.js'),'utf8')

function play(){
 const state={},relay={},window={},notes=[],takes=[]
 const context={fillRect(){}}
 const document={createElement:()=>({getContext:()=>context})}
 const Sound={strum(group){notes.push(...group)},palm(){notes.push('mute')}}
 runInNewContext(script,{window,document,SceneRaster:{width:1280,height:720},Image:class{},
  Sound,AbortController,CedarBeat:{running:()=>true},
  CedarLoops:{input:(...args)=>takes.push(args)},setTimeout,clearTimeout})
 const guitar=window.ParlorGuitar.create(state,{relay,save(){},toast(){}},{loops:true})
 const strings=new EventTarget()
 strings.setPointerCapture=()=>{}
 strings.getBoundingClientRect=()=>({width:100,height:600,left:0,top:0})
 const pointer=(name,y,x=50,time=0,samples=[])=>{
  const event=new Event('pointer'+name)
  Object.defineProperty(event,'timeStamp',{value:time})
  strings.dispatchEvent(Object.assign(event,{clientX:x,clientY:y,button:0,pointerId:1,getCoalescedEvents:()=>samples}))
 }
 guitar.brush(strings)
 return {guitar,notes,takes,state,relay,pointer}
}

test('fingerings start on the bass of the chord and leave it ringing on the return',()=>{
 const {guitar,notes,relay,state,takes}=play()
 for(const [i,bass] of [[0,50],[3,47],[1,43],[2,45]]){
  guitar.choose(i)
  assert.equal(notes[0][0],bass)
  assert.equal(notes[0][3],0)
  assert.ok(notes.slice(1).every((n,i)=>n[3]>notes[i][3]))
  notes.length=0
 }
 assert.equal(state.chord,2)
 assert.equal(relay.echo,true)
 guitar.strum(true)
 assert.deepEqual(notes.map(n=>n[2]),[5,4,3,2])
 guitar.mute()
 assert.equal(notes.at(-1),'mute')
 assert.deepEqual([...takes.at(-1)[1]],[0,0,-1])
 guitar.destroy()
})

test('one quick swipe, including coalesced samples, gives six attacks in order',()=>{
 const {pointer,notes,takes,guitar}=play()
 pointer('down',-1)
 pointer('move',603,50,18,[99,299,603].map((y,i)=>({clientX:50,clientY:y,pointerId:1,timeStamp:(i+1)*6})))
 assert.deepEqual(notes.map(n=>n[2]),[0,1,2,3,4,5])
 assert.ok(notes.slice(1).every((n,i)=>n[3]>notes[i][3]))
 assert.deepEqual(notes.map(n=>n[3]),takes.map(n=>n[3]))
 const strength=notes[0][1]
 notes.length=0
 for(let j=5;j>=0;j--)pointer('move',j*100+42,50,500-j*80)
 assert.deepEqual(notes.map(n=>n[2]),[5,4,3,2,1,0])
 assert.ok(notes.every(n=>n[1]<strength))
 guitar.destroy()
})

test('a near-edge touch gives one note, a reversal can rearticulate it, and a cancel stops the hand',()=>{
 const {pointer,notes,takes,guitar}=play()
 pointer('down',198,12)
 pointer('move',142,12,10)
 pointer('move',155,12,13)
 assert.equal(notes.length,1)
 assert.equal(notes[0][4],.88)
 pointer('move',79,84,51)
 pointer('move',160,84,107)
 assert.equal(notes.length,2)
 assert.equal(takes[1][1][3],.16)
 pointer('cancel',160)
 pointer('move',569)
 assert.equal(notes.length,2)
 guitar.destroy()
 pointer('down',43)
 assert.equal(notes.length,2)
})
