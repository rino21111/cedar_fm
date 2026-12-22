const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const world={};world.window=world
runInNewContext(readFileSync(join(__dirname,'../js/junction.js'),'utf8'),world)
const J=world.Junction
const {EAST,WEST,GO,BACK,CROSS,MILL,QUAY}=J
const plain=x=>JSON.parse(JSON.stringify(x))

const settings={east:{[CROSS]:0},platform:{[CROSS]:1,[MILL]:0},mill:{[CROSS]:1,[MILL]:1},west:{[QUAY]:0},quay:{[QUAY]:1}}
// Someone at the levers who sets each road for the train at the front.
function work(q,reaction){
 const order=q.trains.filter(t=>!t.road).sort((a,b)=>b.at-a.at)
 for(const train of order){
  if(train!==J.first(q,train.dir)||q.time<(q.hand||0))continue
  const signal=J.signalOf(train.dir)
  if(q.levers[signal])continue
  const road=J.kinds[train.kind].home[train.dir]
  for(const [i,on] of Object.entries(settings[road]))if(q.levers[i]!==on){
   if(!J.pullLever(q,+i,on))q.hand=q.time+reaction
   return
  }
  if(!J.pullLever(q,signal,1))q.hand=q.time+reaction
  return
 }
}
function bodies(q){
 return q.trains.filter(t=>t.road).flatMap(t=>Array.from({length:J.kinds[t.kind].cars+1},(_,i)=>{
  const x=J.xAt(t.dir,t.at-(i+.5)*J.pitch)
  return {id:t.id,x,y:J.height(t.road,x)}
 }))
}
function play(turn,seed,hand,limit=400){
 const q=J.begin(turn,seed),events=[]
 while(!q.done&&q.time<limit){
  hand(q)
  J.step(q,1/30,(name,train)=>events.push([name,train?.kind,train?.road]))
  const all=bodies(q)
  for(const a of all)for(const b of all)if(a.id<b.id&&Math.abs(a.y-b.y)<12)
   assert.ok(Math.abs(a.x-b.x)>=J.pitch*.9,'trains touched at '+q.time.toFixed(1)+' on turn '+turn+'/'+seed)
 }
 return {q,events}
}

test('a quick hand can bring in every train without a stop',()=>{
 for(let turn=0;turn<8;turn++)for(let seed=1;seed<25;seed++){
  const {q}=play(turn,seed,q=>work(q,.45))
  assert.ok(q.done)
  assert.equal(q.served,q.total)
  assert.equal(q.clean,q.total,'turn '+turn+' seed '+seed)
 }
})

test('a slow hand serves every train but leaves some standing on a busy turn',()=>{
 let held=0
 for(let seed=1;seed<20;seed++){
  const {q}=play(5,seed,q=>work(q,3.2),900)
  assert.ok(q.done);assert.equal(q.served,q.total)
  held+=q.total-q.clean
 }
 assert.ok(held>19)
})

test('levers thrown at random never bring two trains together',()=>{
 for(let seed=1;seed<60;seed++){
  let n=seed
  const {q}=play(6,seed,q=>{
   n=(n*1103515245+12345)%2147483648
   if(n%11===0)J.pullLever(q,Math.floor(n/64)%5)
  },1500)
  assert.ok(q.served<=q.total)
 }
})

test('nobody at the levers leaves the trains waiting at the signals',()=>{
 const {q}=play(0,1,()=>{},120)
 assert.equal(q.done,false);assert.equal(q.served,0)
 assert.ok(q.trains.every(t=>!t.road&&t.at<J.signalAt))
})

test('a clear signal locks its points and drops behind the train',()=>{
 const q=J.begin(0,1)
 while(!q.trains.length)J.step(q,1/30)
 assert.equal(J.pullLever(q,GO),null)
 assert.deepEqual(plain(J.pullLever(q,CROSS)),{lever:GO})
 while(!q.trains[0].road)J.step(q,1/30)
 assert.equal(q.levers[GO],0)
 assert.equal(q.trains[0].held,0)
 assert.ok(J.pullLever(q,CROSS).train)
})

test('roads that cross wait for one another and the two sidings do not',()=>{
 const q=J.begin(0,1)
 J.pullLever(q,BACK);J.pullLever(q,CROSS)
 assert.deepEqual(plain(J.pullLever(q,GO)),{lever:BACK})
 J.pullLever(q,BACK);J.pullLever(q,QUAY)
 assert.equal(J.pullLever(q,BACK),null)
 assert.equal(J.pullLever(q,GO),null)
})

test('a train sent down the wrong road comes round again',()=>{
 let once=false
 const {q,events}=play(0,1,q=>{
  const t=J.first(q,WEST)
  if(t?.kind==='boat'&&!once){if(!J.pullLever(q,BACK,1))once=true;return}
  work(q,.5)
 })
 assert.ok(q.done)
 assert.equal(events.filter(e=>e[0]==='stray').length,1)
 assert.equal(q.served,q.total)
 assert.ok(q.clean<q.total)
})

test('a turn left halfway survives a save, and a broken one is refused',()=>{
 let q=J.begin(3,4)
 for(let i=0;i<900;i++){work(q,.5);J.step(q,1/30)}
 q=plain(q)
 assert.ok(J.sound(q))
 while(!q.done){work(q,.5);J.step(q,1/30)}
 assert.equal(q.clean,q.total)
 assert.equal(J.sound(q),false)
 assert.equal(J.sound({levers:[0,0]}),false)
 assert.equal(J.sound(undefined),false)
})
