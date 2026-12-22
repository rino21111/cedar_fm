// node --test tests/clockwork.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/clockwork.js'),'utf8'),{window})
const {model,going}=window.Clockwork
const {wheels,fits,reaches,driven,state,rate,follow,minutes,begin,halt,setHands,settle,moveBob,check}=model
const save=(discover={})=>({day:2,minute:600,discover})
const mended=(true_=2,bob=2)=>{
 const s=save()
 Object.assign(state(s,()=>true_/5),{slots:[0,1,2],wound:1,bob})
 begin(s);setHands(s,s.minute-minutes(s))
 return s
}

test('Each post takes one size of wheel, and the damaged twin looks right',()=>{
 for(let slot=0;slot<3;slot++){
  const good=wheels.map((_,id)=>id).filter(id=>reaches(slot,id))
  assert.deepEqual([...good],[[0],[1,3],[2]][slot])
  // Anything bigger rides up. Anything smaller sits short of the next post.
  for(const [id,w] of wheels.entries())assert.equal(fits(slot,id),w.n<=wheels[slot].n)
 }
})

test('The mainspring only turns wheels up to the first gap',()=>{
 assert.equal(driven([null,null,null]),0)
 assert.equal(driven([0,null,2]),1)
 assert.equal(driven([4,1,2]),1,'a small wheel turns, but the next one stands still')
 assert.equal(driven([0,4,2]),2)
 assert.equal(driven([0,1,null]),2)
 assert.equal(driven([0,1,2]),4)
})

test('A new clock stands at half past eight until it is mended',()=>{
 const s=save()
 assert.equal(minutes(s),510);assert.equal(going(s),false)
 s.day=9;s.minute=200;follow(s)
 assert.equal(minutes(s),510)
 state(s);begin(s)
 assert.ok(Math.abs(minutes(s)-510)<1e-6,'it carries on from where the hands were')
 s.minute+=25;follow(s)
 assert.ok(Math.abs(minutes(s)-535)<1)
})

test('An older save keeps a half-solved time and a mended clock',()=>{
 assert.equal(minutes(save({cuckooTime:585})),585)
 const s=save({cuckoo:true})
 assert.equal(going(s),true)
 assert.equal(minutes(s),600)
 assert.equal(rate(state(s)),0)
 s.day+=30;follow(s)
 assert.equal(minutes(s),600)
 assert.deepEqual([...state(s).slots],[0,1,2])
})

test('A low bob loses time, a high one gains, and the right one keeps it',()=>{
 for(const [bob,drift] of [[-2,-12],[4,6],[2,0]]){
  const s=mended(2,bob)
  for(let i=0;i<48;i++){s.minute+=30;if(s.minute>=1440){s.minute-=1440;s.day++}follow(s)}
  assert.ok(Math.abs(state(s).off-drift)<1e-6,bob+': '+state(s).off)
 }
})

test('Sleeping a day is the same as living it, and going back an hour is free',()=>{
 const a=mended(2,-3),b=mended(2,-3)
 a.day++;follow(a)
 for(let i=0;i<24;i++){b.minute+=60;if(b.minute>=1440){b.minute-=1440;b.day++}follow(b)}
 assert.ok(Math.abs(state(a).off-state(b).off)<1e-6)
 const off=state(a).off
 a.minute-=300;follow(a)
 assert.equal(state(a).off,off)
})

test('The scale is marked only after several hours at one height',()=>{
 const s=mended(2,-1)
 s.minute+=120
 assert.equal(check(s),undefined)
 s.minute+=300
 const first=check(s)
 assert.equal(first.rate,-9);assert.equal(first.fresh,true)
 assert.equal(state(s).marks[-1],-9)
 assert.equal(moveBob(s,2),true)
 assert.equal(check(s),undefined,'moving the bob starts the wait again')
 s.day++
 const second=check(s)
 assert.equal(second.rate,0);assert.equal(state(s).kept,1)
 assert.equal(moveBob(s,40),true);assert.equal(state(s).bob,6)
})

test('Hands snap to the right time when set by eye, and stop with the clock',()=>{
 const s=mended()
 setHands(s,3);settle(s);assert.equal(state(s).off,0)
 setHands(s,40);settle(s);assert.equal(state(s).off,40)
 halt(s);s.minute+=90;follow(s)
 assert.equal(minutes(s),640);assert.equal(going(s),false)
})
