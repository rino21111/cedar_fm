const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const game={}
game.window=game
for(const name of ['skipping','shingle']){
 runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),game)
}
const {day,stretch,taken,log,release}=game.Shingle

test('reopening a save keeps the same stretch and missing stones until the next day',()=>{
 const s={day:4,skipBest:9,skipSet:24}
 const beach=day(s)
 beach.at=-1.35
 const spot=stretch(beach.seed,-2)[5]
 taken(beach,spot.id)
 taken(beach,spot.id)
 log(s,5)
 const saved=JSON.parse(JSON.stringify(s))
 const again=day(saved)
 assert.strictEqual(again,saved.shingle)
 assert.equal(again.at,beach.at)
 assert.deepEqual(stretch(again.seed,-2)[5],spot)
 assert.deepEqual(again.taken,[spot.id])
 assert.deepEqual(again.last,[5])
 saved.day++
 const fresh=day(saved)
 assert.equal(fresh.day,5)
 assert.equal(fresh.taken.length,0)
 assert.equal(fresh.last.length,0)
 assert.equal(saved.skipBest,9)
 assert.equal(saved.skipSet,24)
})

test('the best three roll forward one throw at a time, including misses, without re-awarding ties',()=>{
 const s={day:1}
 const scores=[3,5,4,6,6,0,6].map(n=>log(s,n))
 assert.deepEqual(scores.map(q=>q.run),[0,0,12,15,16,12,12])
 assert.deepEqual(scores.map(q=>q.best),[true,true,false,true,false,false,false])
 assert.deepEqual(scores.map(q=>q.record),[false,false,true,true,true,false,false])
 assert.deepEqual([...s.shingle.last],[6,0,6])
 assert.equal(s.skipBest,6)
 assert.equal(s.skipSet,16)
 s.day++
 assert.equal(log(s,6).run,0)
 assert.equal(log(s,6).run,0)
 assert.equal(log(s,4).record,false)
 assert.equal(log(s,7).record,true)
})

test('both directions along the shore give stable positions, distinct IDs and room to pick',()=>{
 const seed=2073823,ids=new Set(),spots=[]
 for(const page of [-1,0,1,2,-2]){
  const found=stretch(seed,page)
  assert.equal(found.length,9)
  for(const {id,u,v,turn} of found){
   assert.ok(u>0&&u<1&&v>0&&v<1&&Math.abs(turn)<.25)
   assert.ok(!ids.has(id))
   ids.add(id)
   const x=page+u
   for(const p of spots)assert.ok(Math.hypot(x-p.x,.44*(v-p.v))>.12)
   spots.push({x,v})
  }
  assert.deepEqual(found,stretch(seed,page))
 }
 assert.notDeepEqual(stretch(seed,0),stretch(seed+1,0))
})

test('taps and reverse drags stay in hand, and a right flick keeps its direction at phone scale',()=>{
 const start={x:140,y:240,t:0}
 const end={x:660,y:200,t:.23}
 assert.equal(release([start],1000),null)
 assert.equal(release([start,{...end,x:162}],1000),null)
 assert.equal(release([end,{...start,t:.45}],1000),null)
 const up=release([start,end],1000)
 const down=release([start,{...end,y:280}],1000)
 assert.ok(up.angle>0)
 assert.equal(up.angle,-down.angle)
 const phone=[start,end].map(p=>({x:p.x/2+20,y:p.y/2+17,t:p.t}))
 assert.deepEqual(release(phone,500),up)
})

// Same endpoints and horizontal distance, changing only timing or the path of the wrist.
function stroke(duration,progress=u=>u,bend=0,steps=30){
 const points=Array.from({length:steps+1},(_,i)=>{
  const u=i/steps
  return {x:100+430*progress(u),y:200+bend*Math.sin(Math.PI*u),t:duration*u}
 })
 return release(points,1000)
}

test('a slow swipe does not gain power when a phone delivers fewer pointer samples',()=>{
 const dense=stroke(.75,undefined,0,90)
 for(const samples of [1,3,10,45]){
  const sparse=stroke(.75,undefined,0,samples)
  assert.ok(Math.abs(sparse.power-dense.power)<.001,
   `${samples} movement samples gave ${sparse.power} power, expected ${dense.power}`)
 }
})

test('a repeated pointer sample preserves the stroke and the selected stone keeps its identity',()=>{
 const beach=day({day:2})
 beach.seed=73
 const patch=stretch(beach.seed,-1)
 const chosen=patch.find(p=>patch.some(q=>q.id!==p.id&&q.stone.kind===p.stone.kind))
 const path=[{x:50,y:170,t:0},{x:440,y:151,t:.16},{x:593,y:159,t:.25}]
 const shot=release(path,1000)
 assert.deepEqual(release([...path,path.at(-1)],1000),shot)
 const skim=stone=>game.Skipping.cast(stone,game.Skipping.waves(9,0),0,0,shot.power,shot.pitch,shot)
 const flight=skim(Object.freeze(chosen.stone))
 const revisited=stretch(beach.seed,-1).sort((a,b)=>a.v-b.v)
 assert.deepEqual(skim(revisited.find(p=>p.id===chosen.id).stone),flight)
 assert.equal(beach.taken.length,0)
 taken(beach,chosen.id)
 assert.deepEqual(revisited.filter(p=>beach.taken.includes(p.id)),patch.filter(p=>p.id===chosen.id))
})

test('speed through release and a steady wrist matter on the water',()=>{
 const quick=stroke(.24),slow=stroke(.8),arc=stroke(.24,u=>u,124)
 assert.ok(quick.power>slow.power)
 assert.ok(stroke(.535,u=>u*u).power>stroke(.535,u=>1-(1-u)**2).power)
 assert.equal(quick.power,arc.power)
 assert.ok(arc.pitch>quick.pitch)
 const flat=stretch(6,0).find(q=>q.stone.thickness/q.stone.mm<.155).stone
 const glass=game.Skipping.waves(5,0)
 const skip=f=>game.Skipping.cast(flat,glass,0,0,f.power,f.pitch,f).count
 assert.ok(skip(quick)>skip(slow))
 assert.ok(skip(quick)>skip(arc))
})
