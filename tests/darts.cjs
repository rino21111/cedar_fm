const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const {score,fresh,side,land,dogAim,sweep,sight}=runInNewContext(
 readFileSync(join(__dirname,'../js/darts.js'),'utf8'),{window:{}})
const bull={x:0,y:0},treble={x:0,y:-103},miss={x:171,y:0}

test('clockwise sectors, both multiplier bands, bulls and misses',()=>{
 const sectors=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
 for(const [i,n] of sectors.entries()){
  const a=i*Math.PI/10
  for(const [r,k] of [[17,1],[98,1],[100,3],[106,3],[108,1],[161,1],[163,2],[169,2],[171,0]]){
   assert.equal(score({x:r*Math.sin(a),y:-r*Math.cos(a)}).points,k*n)
  }
 }
 for(const [y,n] of [[0,50],[6.35,50],[6.36,25],[15.9,25],[16,3],[170,6]]){
  assert.equal(score({x:0,y}).points,n)
 }
})

test('both players finish nine darts, including a saved partial turn',()=>{
 let m=fresh()
 for(let i=0;i<18;i++){
  assert.equal(side(m),Number(i%6>=3))
  assert.equal(m.round,1+Math.floor(i/6))
  assert.equal(m.winner,null)
  land(m,side(m)?bull:treble)
  if(i===9)m=JSON.parse(JSON.stringify(m))
 }
 assert.equal(m.winner,0)
 land(m,treble)
 assert.deepEqual(m.scores,[540,450])
})

test('each playoff gives both players one dart and repeats on a tie',()=>{
 const m=fresh()
 for(let i=0;i<18;i++)land(m,miss)
 assert.equal(m.round,4)
 land(m,bull)
 assert.equal(m.winner,null)
 assert.equal(side(m),1)
 land(m,bull)
 assert.equal(m.round,5)
 assert.equal(side(m),0)
 land(m,bull)
 assert.equal(score(dogAim(m,()=>0)).points,60)
 land(m,treble)
 assert.equal(m.winner,1)
})

test('each sweep has its own timing and passes cleanly through the aim point',()=>{
 for(const calm of [false,true]){
  const samples=[.45,.9,.05,.7]
  const arcs=[sweep(calm,()=>0),sweep(calm,()=>samples.shift())]
  const crossing=arc=>(Math.PI/2-arc.phase)/arc.pace
  assert.notEqual(crossing(arcs[0]),crossing(arcs[1]))
  for(const arc of arcs){
   assert.equal(arc.turn===0,calm)
   const t=crossing(arc)
   assert.equal(score(sight(bull,t,arc)).points,50)
   assert.equal(score(sight(treble,t,arc)).points,60)
   const before=sight(bull,t-.05,arc),after=sight(bull,t+.05,arc)
   assert.ok(before.x*after.x+before.y*after.y<0)
  }
  assert.notEqual(score(sight(bull,crossing(arcs[0]),arcs[1])).points,50)
 }
})

test('the dog takes a safe finish when possible and chases bigger scores when necessary',()=>{
 for(const [gap,points] of [[19,20],[20,50],[24,50],[25,60],[50,60]]){
  const m=fresh()
  m.round=3
  m.scores=[230+gap,230]
  m.darts[1]=[bull,bull]
  assert.equal(score(dogAim(m,()=>0)).points,points)
 }
})

test('the stair door stays clear and the stand is reachable without blocking the hall',()=>{
 const world={}
 world.window=world
 for(const file of ['discover','warroom','basement','gameroom','home']){
  runInNewContext(readFileSync(join(__dirname,'../js',file+'.js'),'utf8'),world)
 }
 const {House}=world
 const s={room:'basement',discover:{},p:{},dog:{},duck:{},open:{},lamps:{}}
 const hit=(x,y)=>House.items(s).reverse().find(o=>x>=o.l&&x<=o.l+o.w&&y>=o.t&&y<=o.t+o.h)
 assert.equal(hit(94,90).id,'upstairs')
 assert.equal(hit(47,312).id,'westRug')
 s.room='gameroom'
 const board=hit(870,411)
 assert.equal(board.id,'darts')
 assert.equal(hit(925,305).id,'eastHall')
 assert.equal(hit(844,125).id,'paintLight')
 assert.equal(hit(796,210).id,'bannerDesk')
 assert.ok(!House.coords(s.room,870,492))
 assert.ok(House.coords(s.room,board.x,board.y))
 for(const origin of [{x:892,y:315},{x:257,y:402}]){
  const goal=House.route(s.room,origin,board).at(-1)
  assert.equal(goal.x,board.x)
  assert.equal(goal.y,board.y)
 }
})
