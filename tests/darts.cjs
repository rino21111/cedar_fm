const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const {score,fresh,side,land,dogAim,sight}=runInNewContext(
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

test('timing the sight works at any aim and in Less motion',()=>{
 for(const calm of [false,true]){
  assert.notEqual(score(sight(bull,0,0,calm)).points,50)
  assert.equal(score(sight(bull,Math.PI/4.6,0,calm)).points,50)
  assert.equal(score(sight(treble,Math.PI/4.6,1,calm)).points,60)
 }
})
