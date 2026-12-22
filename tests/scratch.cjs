const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')

const world={}
world.window=world
runInNewContext(readFileSync(join(__dirname,'../js/scratch.js'),'utf8'),world)
const {grab,stroke,settled,sweep}=world.Scratch
const rate=48000
const tone=Float32Array.from({length:rate*4},(_,i)=>Math.sin(i*2*Math.PI*220/rate)*.5)
const side={data:[tone],rate}
function run(hand,seconds,each=()=>{}){
 const heard=[]
 for(let t=0;t<seconds;t+=.016){
  each(t)
  const out=[new Float32Array(768)]
  stroke(hand,side,out,rate)
  heard.push(...out[0])
 }
 return heard
}
const peak=a=>a.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
const jump=a=>a.reduce((m,v,i)=>i?Math.max(m,Math.abs(v-a[i-1])):m,0)

test('a record at full speed sounds exactly like the ordinary side, including through the loop',()=>{
 const hand=grab(3.9,0)
 hand.held=false
 const heard=run(hand,.2)
 heard.forEach((v,i)=>assert.ok(Math.abs(v-tone[(Math.round(3.9*rate)+1+i)%tone.length])<1e-3))
 assert.ok(settled(hand))
})

test('holding a record still silences it, and letting go returns to pitch from the same place',()=>{
 const hand=grab(1,0)
 run(hand,.2)
 assert.ok(peak(run(hand,.2))<.001)
 const place=hand.pos
 assert.ok(Math.abs(place-1)<.05)
 assert.equal(settled(hand),false)
 hand.held=false
 const heard=run(hand,.9)
 assert.ok(settled(hand))
 assert.ok(hand.pos>place+.6&&hand.pos<place+.95)
 assert.ok(jump(heard)<.03)
})

test('a scratch follows the hand both ways without clicks',()=>{
 const hand=grab(2,0),start=hand.turn
 run(hand,.2)
 let last=0,back=false
 const heard=run(hand,1,t=>{
  const to=Math.sin(t*2*Math.PI*3)*.2
  hand.want+=to-last;last=to
  if(hand.speed<-1)back=true
 })
 assert.ok(back)
 assert.ok(peak(heard)>.3)
 assert.ok(jump(heard)<.12)
 hand.want=start
 run(hand,.3)
 assert.ok(Math.abs(hand.turn-start)<.001)
})

test('winding back past the start waits in the lead-in instead of wrapping to the end',()=>{
 const hand=grab(.1,0)
 run(hand,.8,()=>{hand.want-=.05})
 assert.ok(hand.pos<0&&hand.pos>-1)
 assert.ok(hand.turn<-1)
 hand.held=false
 run(hand,.3)
 assert.equal(settled(hand),false)
 run(hand,1)
 assert.ok(settled(hand)&&hand.pos>0)
})

test('one turn of the hand is one turn of a 33⅓ record, and the center cannot whip it around',()=>{
 let total=0
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18,b=a+Math.PI/18
  total+=sweep(80*Math.cos(a),80*Math.sin(a),80*Math.cos(b),80*Math.sin(b),109)
 }
 assert.ok(Math.abs(total-1.8)<1e-9)
 assert.ok(Math.abs(sweep(1,0,-1,.1,109))<.05)
})
