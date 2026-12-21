// Drive the real swung clock with fake Web Audio time. Check both
// the gates scheduled ahead of the cursor and the audible playhead.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const noop=()=>{}

function studio(kind,parts={}){
 const events={guitar:[],keys:[],sax:[]},edges=[],controls=[],timeouts=new Map()
 let tick,saved
 const s={source:'desk',patch:{tempo:109,notes:[]},discover:{parts,instruments:{beat:true}}}
 const ctx={currentTime:0}
 const Sound={ctx,musicBus:{},endPlucks:noop,
  loopPluck:(note,v,i,t)=>events.guitar.push([t,note,i]),
  rack:{endLoop:noop,loopNote:(note,v,t,duration,end)=>events.keys.push([t,note,end])}}
 const voice=()=>({destroy:noop,event:(args,t)=>events.sax.push([t,...args])})
 // Only the controls, not the layout, are needed for these tests.
 function node(tag){
  const n={dataset:{},classList:{toggle:noop},setAttribute:noop,getAttribute:noop,style:{},
   append:noop,remove:noop,focus:noop,firstChild:{},getClientRects:()=>[],
   set innerHTML(html){
    this.children=[node(),node()]
    this.children[1].hidden=true
    if(html.includes('duet-lights'))this.lastChild={children:Array.from({length:8},()=>node())}
   }}
  if(tag==='select'||tag==='button')controls.push(n)
  return n
 }
 const game={Sound,CedarPerformance:{voice},document:{createElement:node,addEventListener:noop,removeEventListener:noop},
  requestAnimationFrame:noop,cancelAnimationFrame:noop,performance:{now:()=>ctx.currentTime*1000},
  setInterval(fn){tick=fn;return 1},clearInterval(){tick=null},
  setTimeout(fn,ms){timeouts.set(fn,ctx.currentTime+ms/1000);return fn},
  clearTimeout(fn){timeouts.delete(fn)}}
 game.window=game
 for(const file of ['beat','loops'])runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),game)
 const {CedarBeat:B,CedarLoops:L}=game
 const kit=B.data(s).patterns[0]
 kit.mute.fill(true)
 B.onStep((n,at,i,span)=>{edges[i]={at,span}})
 const save=()=>{saved=JSON.stringify(s.discover.parts)}
 L.bind(s,save,noop)
 L.mount(node(),kind,s,{save,bindTap(b,fn){b.click=fn}})
 const button=id=>controls.find(b=>b.dataset.control===id)
 function bars(n){
  const b=button('bars')
  b.value=String(n)
  b.onchange()
 }
 function advance(time){
  ctx.currentTime=time
  tick()
  for(const [fn,at] of timeouts)if(at<=time+1e-9){timeouts.delete(fn);fn()}
 }
 function go(q){
  const index=Math.floor(q)
  while(!edges[index]){
   assert.ok(ctx.currentTime<120,"Timed out waiting for the next step")
   assert.ok(tick,'Clock must be running')
   advance(ctx.currentTime+.01)
  }
  const {at,span}=edges[index]
  advance(at+span*(q-index))
 }
 return {B,L,events,kit,parts,bars,go,button,edges,saved:()=>JSON.parse(saved)}
}

test('the first strum starts a two-bar loop on its own, including when the 808 is upstairs',()=>{
 const {L,B,parts,button,go,edges,events}=studio('guitar')
 assert.equal(L.status('guitar').bars,2)
 button('arm').click()
 assert.equal(B.running(),false)
 L.input('guitar',[62,.8,1])
 assert.equal(B.running(),true)
 assert.equal(B.playing(),false)
 go(31.95)
 assert.equal(L.status('guitar').recording,true)
 assert.equal(parts.guitar,undefined)
 go(32.1)
 assert.equal(parts.guitar.bars,2)
 assert.equal(L.status('guitar').step,0)
 assert.equal(events.guitar[0][0],edges[32].at)
 button('transport').click()
 assert.equal(B.running(),false)
 button('transport').click()
 assert.equal(B.playing(),false)
 assert.equal(L.status('guitar').looping,true)
})

test('old two-bar guitar, four-bar sax and eight-bar keys stay together across swing and tempo changes',()=>{
 const {B,L,button,kit,events,edges,go}=studio('guitar',{
  guitar:{offset:0,events:[[0,62,.8,2]]},
  sax:{offset:5,bars:4,events:[[1,70,.8,.12,1],[2,0]]},
  keys:{offset:7,bars:8,events:[[70,61,.6,12]]}
 })
 button('transport').click()
 assert.equal(B.playing(),false)
 go(32.5)
 B.tempo(146)
 kit.swing=69
 go(78.1)
 assert.deepEqual([...L.notes('keys')],[61])
 assert.equal(L.status('keys').step,71)
 assert.equal(L.status('sax').step,9)
 assert.equal(L.status('guitar').step,14)
 go(190)
 B.tempo(65)
 go(250)
 assert.deepEqual(events.guitar.map(e=>e[0]),[0,32,64,96,128,160,192,224].map(i=>edges[i].at))
 assert.deepEqual(events.sax.filter(e=>e[1]).map(e=>e[0]),[6,70,134,198].map(i=>edges[i].at))
 assert.deepEqual(events.keys,[[edges[77].at,61,89],[edges[205].at,61,217]])
})

test('joining an existing beat keeps the offset, sustained final key and late notes after reload',()=>{
 const {L,B,parts,bars,button,go,saved}=studio('keys')
 bars(8)
 button('beat').click()
 assert.equal(B.playing(),true)
 go(68.85)
 L.arm('keys')
 L.input('keys',[64,.7,1])
 bars(2)
 go(71.4)
 L.input('keys',[64,0,1])
 go(184.1)
 L.input('keys',[57,.8,4])
 go(196.9)
 assert.equal(L.status('keys').step,127)
 go(197.1)
 assert.equal(parts.keys.bars,8)
 assert.equal(parts.keys.offset,69)
 assert.deepEqual([...parts.keys.events.at(-1)],[115,57,.8,13])
 const reload=studio('keys',saved())
 assert.equal(reload.button('bars').value,'8')
 reload.L.toggle('keys')
 reload.go(56.25)
 assert.deepEqual(reload.events.keys,[[reload.edges[56].at,57,69]])
 assert.deepEqual([...reload.L.notes('keys')],[57])
})

test('changing the next length and cancelling at the last moment leave the previous loop intact',()=>{
 const old={events:[[0,62,.8,3]],offset:0}
 const {L,B,parts,bars,button,go,saved}=studio('guitar',{guitar:old})
 L.toggle('guitar')
 bars(4)
 assert.equal(L.status('guitar').bars,2)
 assert.equal(saved().lengths.guitar,4)
 L.arm('guitar')
 L.input('guitar',[61,.55,2])
 go(63.95)
 L.cancel('guitar')
 assert.equal(parts.guitar,old)
 assert.equal(L.status('guitar').looping,true)
 assert.equal(B.playing(),false)
 go(65.1)
 L.arm('guitar')
 L.input('guitar',[61,.55,2])
 go(128.9)
 L.input('guitar',[67,.8,1],0)
 L.input('guitar',[69,.6,2],.32)
 go(129.1)
 assert.equal(parts.guitar.bars,4)
 assert.deepEqual(Array.from(parts.guitar.events,e=>e[1]),[61,67])
 button('undo').click()
 assert.equal(parts.guitar,old)
 button('undo').click()
 assert.equal(parts.guitar.bars,4)
})

test('a loose sax phrase preserves a bend and release at the fourth bar',()=>{
 const {L,parts,bars,go}=studio('sax',{snap:false})
 L.arm('sax')
 bars(4)
 L.input('sax',[0])
 assert.equal(L.status('sax').armed,true)
 L.input('sax',[63,.6,0,1])
 go(58.25)
 L.input('sax',[63,.72,-.35,0])
 go(63.98)
 L.input('sax',[0])
 go(64.1)
 assert.equal(parts.sax.bars,4)
 assert.deepEqual([...parts.sax.events[1]],[58.25,63,.72,-.35,0])
 assert.equal(parts.sax.events.at(-1)[1],0)
 assert.ok(parts.sax.events.every(([q])=>q>=0&&q<64))
})

test('Stop during the first unaccompanied recording does not start a beat',()=>{
 const {L,B,button,bars,go}=studio('sax')
 bars(8)
 L.arm('sax')
 L.input('sax',[63,.6,0,1])
 go(68)
 button('transport').click()
 assert.equal(L.status('sax').saved,false)
 assert.equal(B.playing(),false)
 assert.equal(B.running(),false)
})

test('undoing a stopped take cannot leave a stale part waiting to resume',()=>{
 const {L,B,button,go}=studio('keys')
 L.arm('keys')
 L.input('keys',[64,.7,1])
 go(32.3)
 button('transport').click()
 button('undo').click()
 assert.equal(L.status('keys').saved,false)
 button('transport').click()
 assert.equal(B.playing(),false)
 assert.equal(B.running(),false)
})
