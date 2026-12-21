const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

function visit(room){
 const s={room,discover:{}},pipes=[]
 let ms=0,frame=0
 const frames=new Map()
 const noop=()=>{}
 const w={Path2D:class{rect(){}},
  performance:{now:()=>ms},Sound:{},document:{},RoomMusic:{},UI:{modal:{}},
  requestAnimationFrame:fn=>{frames.set(++frame,fn);return frame},
  cancelAnimationFrame:i=>frames.delete(i),
  WaterOrgan:{note(n){
   const valve={n,shut:false}
   pipes.push(valve)
   return ()=>valve.shut=true
  }}
 }
 const api={fx:noop,save:noop}
 w.window=w
 for(const file of ['discover','intake-stone','passage','farshore']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),w,{filename:file+'.js'})
 }
 function wait(dt){
  ms+=dt
  for(const [id,fn] of [...frames]){
   frames.delete(id)
   fn(ms)
  }
 }
 return {s,w,wait,api,pipes}
}

test('room and close-up share one piano take, the sustain pedal and the closing melody',()=>{
 const {s,w,wait,api}=visit('lodge')
 const piano=w.CampPiano.room(s,api)
 piano.key({key:'r'})
 piano.pedal(true)
 piano.press(1,0,.1)
 piano.press(2,0,.2)
 piano.release(1)
 assert(piano.active(0))
 wait(100)
 piano.release(2)
 assert(!piano.active(0))
 piano.press(1,4,.9)
 wait(230)
 piano.pedal(false)
 w.RoomMusic.switching='piano'
 piano.destroy()
 assert.equal(s.discover.hallTake,undefined)
 w.RoomMusic.switching=null
 const other=w.CampPiano.room(s,api)
 assert(other.recording())
 assert.equal(other.label(),'Keep')
 for(const key of 'ghg'){
  other.key({key})
  wait(170)
  other.keyup({key})
 }
 other.toggle()
 assert.equal(s.discover.campLights,true)
 const take=s.discover.hallTake
 assert.deepEqual(Array.from(take.score,e=>e[1]),[60,64,67,69,67])
 assert.equal(take.score[0][2],33)
 assert(take.score[1][3]>take.score[0][3])
 assert.equal(take.score[2][2],17)
 other.toggle();other.toggle()
 assert.equal(s.discover.hallTake,take)
 other.destroy()
})

test('the upright begins on the first note, stops at 30 seconds and releases sustain on interruption',()=>{
 const {s,w,wait,api}=visit('lodge')
 const piano=w.CampPiano.room(s,api)
 piano.toggle();wait(31000)
 assert(piano.recording())
 piano.key({key:' '});piano.key({key:'d'})
 wait(170)
 piano.cancel()
 assert(!piano.active(4)&&!piano.pedaling())
 wait(30001)
 assert(!piano.recording())
 assert.equal(s.discover.hallTake.score[0][2],17)
 piano.toggle();piano.press(1,9);wait(201)
 piano.destroy()
 assert.equal(s.discover.previousTake.score[0][1],64)
 assert.equal(s.discover.hallTake.score[0][1],69)
})

test('both organ views and the moving drum recover a missing roll without replacing a custom one',()=>{
 const {s,w,api,pipes}=visit('passage')
 const d=s.discover
 const roll=[1,0,4,0,16,0,8,0,2,0,4,0]
 d.sluiceOpen=true
 w.WaterOrgan.room(s,api).destroy()
 assert.deepEqual(Array.from(d.pipePins),roll)
 api.show=title=>assert.equal(title,'Water organ')
 for(const broken of [undefined,[3,1],Array(12).fill(256),Array(12).fill(null),Array(12)]){
  d.pipePins=broken
  w.WaterOrgan.inspect(s,api)
  assert.deepEqual(Array.from(d.pipePins),roll)
 }
 Object.assign(d,{pipePins:null,pipeRoll:true,pipeSpeed:-2})
 w.Discover.each('tick',s,{t:2},api,.01)
 assert.equal(pipes[0].n,50)
 assert.equal(d.pipeSpeed,undefined)
 const silent=d.pipePins=Array(12).fill(0)
 w.WaterOrgan.inspect(s,api)
 w.WaterOrgan.room(s,api).destroy()
 assert.equal(d.pipePins,silent)
})

test('the organ stays locked until the gates open, then fingers and drum pins share each pallet',()=>{
 const {s,w,api,pipes}=visit('passage')
 const log=[]
 api.show=t=>log.push(t)
 api.playHere=k=>log.push(k)
 assert.equal(w.WaterOrgan.room(s,api),null)
 w.WaterOrgan.inspect(s,api)
 w.Discover.handle('use','flowWheel',s,api)
 assert.deepEqual(log,['West gates'])
 Object.assign(s.discover,{sluiceOpen:true,pipePins:[3,1,0,0,0,0,0,0,0,0,0,0]})
 w.Discover.handle('use','flowWheel',s,api)
 assert.deepEqual(log,['West gates','organ'])
 const organ=w.WaterOrgan.room(s,api)
 organ.press(9,0);organ.key({key:'1'})
 organ.toggle()
 w.Discover.each('tick',s,{t:1},api,.01)
 assert.deepEqual(pipes.map(p=>p.n),[50,57])
 organ.release(9)
 assert(!pipes[0].shut)
 organ.keyup({key:'1'})
 assert(pipes[0].shut)
 w.Discover.each('tick',s,{t:1.4},api,.01)
 assert.equal(pipes.length,3)
 organ.key({key:' '})
 assert(pipes.every(p=>p.shut))
 organ.press(3,6);organ.press(3,7)
 assert(!organ.active(6)&&organ.active(7))
 organ.destroy()
 assert(pipes.every(p=>p.shut))
})
