// node --test tests/bikestand.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/bikestand.js'),'utf8'),{window})
const {bonus,model:{fresh,rides,service,pump,bleed,pedal,link,film,runout,trim,gap,grade,check}}=window.BikeStand
let seed=25
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const bench=()=>fresh(0,false,-1,random)
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
const turn=2*Math.PI,lap=turn*76/36
function pass(q,tool,rps=.6,n=160){
 q.tool=tool
 for(let i=0;i<n;i++)pedal(q,lap/n,lap/(turn*n*rps))
}
function straighten(q){
 for(let k=0;k<35;k++){
  const peak=q.rim.reduce((a,b)=>Math.abs(a)>Math.abs(b)?a:b)
  if(Math.abs(peak)<.23)return
  q.rotation=q.rim.indexOf(peak)
  trim(q,-Math.sign(peak))
 }
 assert.fail('The rim could not be trued')
}

test('Pump compresses before delivery, independent of pointer sample count',()=>{
 const q=bench(),r=structuredClone(q)
 const [front,rear]=q.pressure
 assert.equal(pump(q,.55),0)
 for(let i=0;i<10;i++){
  pump(q,0);pump(q,1)
  pump(r,0)
  for(let j=1;j<=64;j++)pump(r,j/64)
 }
 near(q.pressure[0],r.pressure[0])
 assert.ok(q.pressure[0]>front+17)
 assert.equal(q.pressure[1],rear)
 const before=q.pressure[0]
 q.tyre=1
 for(let j=0;j<30;j++){pump(q,0);pump(q,1)}
 assert.equal(q.pressure[1],65)
 bleed(q,.2)
 assert.ok(q.pressure[1]<65)
 bleed(q,60)
 assert.equal(q.pressure[1],15)
 assert.equal(q.pressure[0],before)
})

test('Chain maintains roller pitch through both sprockets and over repeated laps',()=>{
 for(const crank of [0,.5,turn,turn*18.97]){
  for(let j=0;j<76;j++){
   const p=link(j,crank),n=link(j+1,crank),again=link(j,crank+lap)
   near(Math.hypot(n.x-p.x,n.y-p.y),11.17,.14)
   near(p.x,again.x);near(p.y,again.y)
  }
 }
 near(link(0,0).x,179)
 const q=bench()
 pass(q,'free');assert.ok(!q.touched)
 for(let i=0;i<8;i++)pass(q,'free')
 near(Math.cos(q.crank),1)
})

test('Clean and oil the whole chain at a steady speed. Wiping removes excess',()=>{
 const q=bench(),r=structuredClone(q),fast=structuredClone(q)
 const spin=(tool,speed)=>{pass(q,tool,speed,1);pass(r,tool,speed,280)}
 spin('rag',.6)
 assert.ok(film(q).grit<.1)
 assert.ok(film(q).dry>.55)
 spin('oil',.56)
 assert.ok(film(q).drive>.85)
 for(let i=0;i<76;i++){
  near(q.oil[i],r.oil[i]);near(q.dirt[i],r.dirt[i])
 }
 pass(fast,'rag',.6);pass(fast,'oil',1.9)
 assert.ok(film(fast).drive<film(q).drive-.24)
 spin('oil',.5)
 assert.ok(film(q).excess>.8)
 spin('rag',.6)
 assert.ok(film(q).drive>.97)
 for(let i=0;i<76;i++)near(q.oil[i],r.oil[i])
})

test('Spoke tension propagates sideways across the index seam',()=>{
 const q=bench()
 q.rim.fill(0)
 trim(q,1)
 near(runout(q),.45);near(runout(q,1),.25)
 near(runout(q,-1),.25);near(runout(q,-2),.07);near(runout(q,-3),0)
 near(runout(q,19.5),.35)
 trim(q,-1)
 near(gap(q).brake,1)
})

test('Generated jobs vary and each can be made excellent using the tools',()=>{
 let prior=-1
 for(let i=0;i<56;i++){
  const q=fresh(i,false,prior,random)
  assert.notEqual(q.ride,prior)
  prior=q.ride
  assert.ok(grade(q).score<4)
  for(q.tyre=0;q.tyre<=1;q.tyre++){
   const goal=rides[q.ride][q.tyre+1]
   for(let j=0;q.pressure[q.tyre]<goal&&j<9;j++){
    pump(q,0);pump(q,1)
   }
   while(q.pressure[q.tyre]>goal)bleed(q,.03)
  }
  q.tyre=0
  pass(q,'rag');pass(q,'oil',.5);pass(q,'rag')
  straighten(q)
  assert.ok(grade(q).score>=9.5)
 }
})

test('Signing off once per job saves a personal best and an optional riding benefit',()=>{
 const s={discover:{},rain:1}
 const log=service(s),q=log.bench
 assert.equal(q.ride,3)
 assert.equal(check(log,1),undefined)
 pass(q,'rag');pass(q,'oil')
 q.pressure=rides[q.ride].slice(1)
 assert.equal(bonus(s).coast,0)
 const a=check(log,1)
 assert.equal(log.jobs,1)
 assert.equal(log.best,a.score)
 assert.equal(bonus(s).coast,1)
 q.result=false
 straighten(q)
 assert.ok(check(log,1).score>a.score)
 assert.equal(log.jobs,1)
 const restored=JSON.parse(JSON.stringify(s))
 assert.equal(service(restored).bench.result,true)
 assert.equal(bonus(restored).brake,1)
 const best=log.best
 log.bench=bench()
 pump(log.bench,1)
 check(log,2)
 assert.equal(log.jobs,2);assert.equal(log.best,best)
 for(const n of Object.values(bonus(s)))assert.ok(n>=0&&n<=1)
})

test('The chain note names the biggest drag on the rollers',()=>{
 const note=(dirt,oil)=>{
  const q=bench()
  q.dirt.fill(dirt);q.oil.fill(oil);q.rim.fill(0)
  q.pressure=rides[q.ride].slice(1,3)
  return grade(q).note
 }
 assert.match(note(.4,.45),/Dirt/)
 assert.match(note(.13,.45),/Dirt/)
 assert.match(note(.15,1),/Wipe off the excess/)
 assert.match(note(.15,0),/under the oiler/)
})
