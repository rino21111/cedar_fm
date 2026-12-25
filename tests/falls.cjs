// node --test tests/falls.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {visit}=require('./support/pitch.cjs')

const level=(p,x)=>{
 const c=p.path,i=Math.max(1,c.findIndex(q=>q[0]>=x)),[ax,ay]=c[i-1],[bx,by]=c[i]
 return ay+(by-ay)*(x-ax)/(bx-ax)
}
// Stand him on a ledge with only the last lantern lit behind him.
function stand(id,name,x,rest){
 const g=visit(id,{home:rest}),{W,a,s}=g,p=W.paths.find(q=>q.name===name),y=level(p,x)
 const home=W.camps.findLastIndex(c=>c.y>=y-5)
 Object.assign(s.p,{x,y});Object.assign(a,{mode:'ground',on:p,x,y,home:Math.max(rest,home)})
 assert.equal(a.rest,rest);return g
}
const land=(g,dir=()=>0,limit=400)=>{
 const {a}=g;let air=false,low=0
 for(let i=0;i<limit;i++){
  g.tick(dir(i));low=Math.max(low,a.mode==='tug'?0:a.y)
  if(a.mode==='air')air=true
  if(air&&a.mode==='ground')return low
 }
 assert.fail('still '+a.mode)
}

test('a long drop on to a ledge ends on the ledge',()=>{
 // More than two screens down, from under the summit to the lantern ledge
 const g=stand('crown','balance',1180,7)
 land(g,i=>g.a.mode==='ground'?1:0)
 assert.equal(g.a.falls,0);assert.equal(g.a.on.name,'shoulder')
})
test('he can steer to a ledge he would have missed, and is taken back only once he has passed it',()=>{
 // Off the short end of the middle bough. The one below is a little to the left.
 let g=stand('lanternwood','mid',374,5);const low=land(g,i=>g.a.on?-1:0)
 assert.equal(g.a.falls,1);assert.equal(g.a.on.name,'belay');assert.ok(low-1634>=352)
 const h=stand('lanternwood','mid',374,5);land(h,()=>-1)
 assert.equal(h.a.falls,0);assert.equal(h.a.on.name,'low')
})
test('with nothing below, he falls out of reach and goes back to the lantern',()=>{
 const g=stand('crown','rim',186,7),low=land(g,i=>g.a.on?1:0)
 assert.equal(g.a.falls,1);assert.equal(g.a.home,7);assert.ok(low-325>=352)
})
test('a missed jump from a lantern never leaves him far below it',()=>{
 for(const [id,rests] of Object.entries({lanternwood:[5,9],weepingstair:[5,8],sleepingstones:[6,8],starhollow:[7,9,11],windward:[5,9],crown:[5,7]}))
  for(const rest of rests)for(const dir of [-1,1])for(const hold of [0,8,30]){
   const g=visit(id,{home:rest}),{a,W}=g,y=W.camps[rest].y
   if(hold)g.press()
   for(let i=0,air=0;i<500;i++){
    if(i===hold)g.release()
    g.tick(air?0:dir);air||=a.mode==='air'
    if(air&&a.mode!=='air'&&a.mode!=='tug')break
   }
   assert.ok(a.y<=y+360,`${id} ${rest}: ${Math.round(a.y-y)} below at ${a.on?.name}`)
   assert.equal(a.rest,rest)
  }
})
test('standing below a lantern, he can jump without being whisked away',()=>{
 const g=stand('lanternwood','bench',1186,5),{a}=g
 for(let n=0;n<4;n++){
  g.press();for(let i=0;i<90&&(i<9||a.mode!=='ground');i++)g.tick()
  g.release();g.wait(20)
  assert.equal(a.on.name,'bench')
 }
 assert.equal(a.falls,0)
})
test('a long drop winds him for a moment, an ordinary one does not',()=>{
 let g=stand('crown','balance',1180,7);land(g,()=>g.a.mode==='ground'?1:0)
 const x=g.a.x;for(let i=0;i<12;i++)g.tick(1)
 assert.ok(Math.abs(g.a.x-x)<24&&g.a.heavy);for(let i=0;i<30;i++)g.tick(1)
 assert.ok(g.a.x-x>40)
 g=visit('crown',{home:7});g.press();g.tick();land(g)
 assert.ok(!g.a.heavy);assert.equal(g.a.winded,0)
})
