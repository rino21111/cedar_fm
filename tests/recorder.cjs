const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

// Drive the pocket recorder against the script-processor fallback. Only
// the clock, a stereo packet and the controls touched by the player matter.
async function recorder(){
 const noop=()=>{},step=()=>new Promise(resolve=>setImmediate(resolve))
 const nodes=new Map()
 function control(key){
  if(!nodes.has(key))nodes.set(key,{
   dataset:{action:key.match(/data-action="(.*?)"/)?.[1]},style:{setProperty:noop},
   setAttribute:noop,removeAttribute:noop,classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
   lastElementChild:{},addEventListener(type,fn){this[type]=fn},
   closest(){return this},hasAttribute:()=>false,focus:noop,remove:noop,querySelector:control,
   querySelectorAll:k=>Array.from({length:k==='[data-slot]'?3:2},(_,i)=>control(k+i))
  })
  return nodes.get(key)
 }
 const root=control('root'),key=id=>control('[data-action="'+id+'"]')
 const packet={connect:noop,disconnect:noop},ctx={sampleRate:8000,currentTime:1,createScriptProcessor:()=>packet}
 const w={addEventListener:noop,setInterval:noop,clearInterval:noop,setTimeout:noop,
  document:{createElement:()=>root},matchMedia:()=>({matches:true}),AbortController,
  Sound:{ctx,start:noop,fieldBus:packet},localStorage:{setItem:noop,getItem:noop},btoa}
 w.window=w
 for(const name of ['sampler','tape'])runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),w)
 const state={drafts:{0:'Wood'}},hooks={state:{},sky:()=>({room:'deck',minute:540}),save:noop,close:noop,fx:noop}
 const tape=w.Tape
 await tape.init(state,hooks)
 tape.open({replaceChildren:noop},state,hooks)
 const click=async id=>{assert.ok(!key(id).disabled);root.click({target:key(id)});await step()}
 const finish=async()=>{
  const samples=new Float32Array(8000).fill(.3)
  packet.onaudioprocess({inputBuffer:{getChannelData:()=>samples}})
  await tape.stop()
 }
 return {w,key,click,finish,tape,hooks}
}

test('a cassette name applies to one recording and a spare can take the next sound',async()=>{
 const {click,finish,tape,key,hooks}=await recorder()
 await click('record');await finish()
 assert.equal(tape.reel(0).name,'Wood')
 await click('record')
 assert.equal(tape.status().recording,false)
 assert.equal(key('blank').textContent,'Use blank tape 2')
 await click('blank');await finish()
 assert.equal(tape.reel(0).name,'Wood')
 assert.equal(tape.reel(1).name,'Morning on the deck')
 await click('record');await click('blank');await finish()
 assert.equal(tape.reel(2).name,'Morning on the deck 2')
 await click('record')
 assert.equal(key('blank').hidden,true)
 hooks.sky=()=>({room:'lake',minute:540})
 await click('replace');await finish()
 assert.equal(tape.reel(2).name,'Morning on the lake')
})

test('silencing the game never starts a silent replacement',async()=>{
 const {click,tape,hooks}=await recorder()
 hooks.state.muted=true
 await click('record')
 assert.equal(tape.status().recording,false)
 assert.equal(tape.reel(0),null)
})

test('a sample needs a cut, and clearing its marks prevents another full copy',async()=>{
 const {w,click,finish,key}=await recorder()
 w.Sound.ctx.createBuffer=(n,frames,rate)=>({duration:frames/rate,getChannelData:()=>new Float32Array(frames)})
 await click('record');await finish()
 await click('sample')
 assert.equal(key('file').disabled,true)
 await click('right')
 assert.equal(key('file').disabled,false)
 await click('whole')
 assert.equal(key('file').disabled,true)
})

test('a place with a long name fits the label without losing letters',async()=>{
 for(const [room,name] of [['fork','Morning on switchbacks'],['carriage','Morning on night train'],['music','Morning in the studio']]){
  const {click,finish,tape,hooks}=await recorder()
  await click('record');await finish()
  hooks.sky=()=>({room,minute:540})
  await click('record');await click('blank');await finish()
  assert.equal(tape.reel(1).name,name)
 }
})
