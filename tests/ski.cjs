// node --test tests/ski.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const root=path.join(__dirname,'..')

function hill(){
 const window={},c=vm.createContext({window,Math,Float32Array,Float64Array,Map,Number,Array})
 for(const f of ['ski-mountain','ski-ride'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),c)
 return {M:window.SkiMountain,make:window.SkiRide.make}
}
// Aims for the open lane a little way ahead, the way a careful player would.
function lane(M,a,look=18){
 const z=a.z+look,x=M.centre(z)+(z>1165&&z<1512?21:z<1590?0:M.lane(z)),d=Math.atan2(x-a.x,look)-a.yaw
 return Math.abs(d)<.06?0:Math.sign(d)
}
function ski(policy,{from=4,seconds=420,fps=60}={}){
 const {M,make}=hill(),ride=make(),a=ride.a,events=[];ride.place(from)
 let t=0,top=0
 while(t<seconds&&!a.done){
  const [dir,crouch=false]=policy(a,t,M)
  if(crouch&&!a.held)ride.press()
  if(!crouch&&a.held)ride.release()
  events.push(...ride.advance(1/fps,dir,false));t+=1/fps;top=Math.max(top,a.speed)
  assert.ok([a.x,a.y,a.z,a.vx,a.vy,a.vz,a.yaw].every(Number.isFinite))
 }
 return {a,events,t,top,M,ride,falls:events.filter(e=>e.type==='tumble')}
}

test('the hill always goes down and never tears',()=>{
 const {M}=hill()
 let last=M.row(0).d
 for(let z=1;z<=M.LENGTH;z++){const d=M.row(z).d;assert.ok(d>=last);last=d}
 for(let z=1;z<M.LENGTH;z+=3)for(let u=-20;u<=20;u+=10){
  if(M.FEATURES.some(f=>z>f.z-16&&z<(f.end||f.z)+12))continue
  const x=M.centre(z)+u
  assert.ok(Math.abs(M.height(x,z+.1)-M.height(x,z))<.25,'torn at '+z)
 }
 assert.ok(M.altitude(0)>M.altitude(M.LENGTH)+1500)
})
test('every crack can be crossed on snow',()=>{
 const {M}=hill()
 for(const f of M.FEATURES.filter(f=>f.k==='gap')){
  const open=[]
  for(let u=-30;u<=30;u+=.5){let clear=true;for(let z=f.z-9;z<f.z+9;z+=.25)if(M.chasm(u,z))clear=false;if(clear)open.push(u)}
  assert.ok(open.length>=6,'no way over the crack at '+f.z)
 }
})
test('nothing stands in the lane',()=>{
 const {M}=hill()
 for(let i=0;i<M.LENGTH/M.CELL;i++)for(const o of M.things(i))if(o.r>.35&&(o.z<1165||o.z>1512)&&o.z<2850)
  assert.ok(Math.abs(o.x-M.centre(o.z)-M.lane(o.z))>4,o.kind+' in the lane at '+o.z)
})
for(const crouch of [false,true])test('following the lane '+(crouch?'in a crouch':'standing')+' reaches the station without a fall',()=>{
 const r=ski((a,t,M)=>[lane(M,a,crouch?22:16),crouch?!a.air:a.z<5])
 assert.ok(r.a.done);assert.deepEqual(r.falls.map(e=>Math.round(e.z)),[])
})
test('a crouch is worth having',()=>{
 const time=c=>ski((a,t,M)=>[lane(M,a,20),c?!a.air:a.z<5]).t
 assert.ok(time(true)<time(false)*.85)
})
test('the ride is the same at 30 and 120 frames',()=>{
 const at=fps=>{
  const {make}=hill(),r=make();r.place(200)
  for(let i=0;i<9*fps;i++)r.advance(1/fps,Math.floor(i/fps)%2?-.5:.5,false)
  return r.a
 }
 const a=at(30),b=at(120)
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
})
test('skis across the hill stop and stay stopped',()=>{
 const r=ski((a,t)=>[t>3?1:0,t<2],{from:220,seconds:12})
 assert.equal(r.falls.length,0);assert.ok(r.a.speed<.6)
})
test('a player who does nothing after the first push still gets down',()=>{
 const r=ski((a,t)=>[0,t<.3])
 assert.ok(r.a.done);assert.ok(r.falls.length<9)
})
test('hopeless steering is slow but never stuck',()=>{
 for(const n of [1.1,1.9,2.7,3.6]){
  let since=0,mark=4
  ski((a,t)=>{
   if(a.z>mark+4){mark=a.z;since=t}
   assert.ok(t-since<45,'stuck at '+Math.round(a.z)+' with '+n)
   return [Math.sin(t*n)>0?1:-1,Math.sin(t*n*.37)>0]
  },{seconds:500})
 }
})
test('a fall costs under three seconds and none of the hill',()=>{
 const r=ski(()=>[0],{from:622,seconds:.02}),{a,ride,M}=r
 const g=M.FEATURES.find(f=>f.k==='gap'&&f.z===622)
 ride.place(612,M.centre(612)-8);a.vz=3;a.go=true
 let down=0,far=0
 for(let i=0;i<900;i++){ride.advance(1/60,0,false);if(a.mode==='tumble'){down++;assert.ok(a.z>=far-3)}far=Math.max(far,a.z)}
 assert.ok(g&&down>0,'the slow line should drop in');assert.ok(down/60<3);assert.ok(a.z>640)
})
test('letting go at a lip carries farther than rolling over it',()=>{
 const air=jump=>{
  const {M,make}=hill(),r=make(),a=r.a,f=M.FEATURES.find(f=>f.k==='lip');r.place(f.z-26,M.centre(f.z)+f.u);a.vz=15;a.go=true;r.press()
  let best=0
  for(let i=0;i<300;i++){if(jump&&a.held&&a.z>f.z-1.6)r.release();for(const e of r.advance(1/60,0,false))if(e.type==='land')best=Math.max(best,e.time)}
  return best
 }
 assert.ok(air(true)>air(false)+.15);assert.ok(air(true)>.8)
})
test('the bells ring once each on a line that passes them',()=>{
 const {M,make}=hill()
 for(const b of M.MARKS.filter(m=>m.kind==='bell')){
  const r=make(),a=r.a;r.place(b.z-25,b.x-2.5);a.vz=11;a.go=true
  const got=[];for(let i=0;i<260;i++)got.push(...r.advance(1/60,a.z>b.z-4?0:Math.max(-1,Math.min(1,(Math.atan2(b.x-2.5-a.x,b.z+4-a.z)-a.yaw)*4)),false).filter(e=>e.type==='bell'))
  assert.equal(got.length,1);assert.equal(got[0].n,b.n)
 }
})
test('the pages load in order and the climb keeps its place',()=>{
 const page=fs.readFileSync(path.join(root,'index.html'),'utf8'),order=['upperline','ski-mountain','ski-ride','ski-view','ski-runner','ski-air','ski-card','ski'].map(n=>page.indexOf('js/'+n+'.js?'))
 assert.ok(order.every((n,i)=>n>0&&(!i||n>order[i-1])))
 assert.match(fs.readFileSync(path.join(root,'js/upperline.js'),'utf8'),/s\.room!=='ski'&&/)
})
