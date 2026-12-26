// node --test tests/mountain-camera.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

const window={}
runInNewContext(readFileSync(join(__dirname,'../js/climb.js'),'utf8'),{window})
const {camera}=window.Climb
const W=1920,H=6500

test('a tap holds the view still, a sustained run shows the route, and a resize forgets the old lead',()=>{
 for(const width of [300,432,960])for(const fps of [30,60,120])for(const dir of [-1,1]){
  const cam=camera(W,H),p={x:W/2,y:2000},dt=1/fps
  cam.start(p)
  const tick=dx=>{p.x+=dx;cam.follow(dt,p,'ground',0,false);return cam.left(width,dt)}
  const left=tick(0)
  assert.equal(tick(dir*4),left)
  assert.equal(tick(-dir*4),left)
  let view
  for(let i=0;i<fps;i++)view=tick(dir*300*dt)
  assert.ok((view+width/2-p.x)*dir>width*.055)
  assert.equal(cam.left(660,dt,true),p.x-330)
  for(let i=0;i<fps*3;i++){
   p.x=Math.max(14,Math.min(W-14,p.x+dir*300*dt))
   view=tick(0)
   assert.ok(view>=0&&view+width<=W&&p.x>=view&&p.x<=view+width)
  }
 }
})

test('the jump arc stays readable over a level ledge, then landing higher re-frames the climb',()=>{
 for(const calm of [false,true]){
  const cam=camera(W,H),p={x:800,y:2500},dt=1/60
  cam.start(p)
  const start=cam.y
  for(let i=1;i<=40;i++){
   const u=i/40
   p.y=2500-420*u*(1-u)
   cam.follow(dt,p,'air',630*(2*u-1),calm)
   assert.ok(Math.abs(cam.y-start)<=(calm?0:18))
  }
  p.y-=85
  for(let i=0;i<60;i++)cam.follow(dt,p,'ground',0,calm)
  assert.ok(Math.abs(p.y-cam.y-325)<1)
 }
})

test('fast leaps, hard falls and long returns stay in frame, with sky above the last waterfall',()=>{
 const cam=camera(W,H,128),p={x:1700,y:330},width=300,dt=1/30
 cam.start(p);cam.left(width,dt)
 for(const [mode,x,y] of [['ride',1360,45],['air',755,1490],['tug',140,6200]]){
  const u=p.x,v=p.y
  for(let i=1;i<=18;i++){
   p.x=u+(x-u)*i/18;p.y=v+(y-v)*i/18
   cam.follow(dt,p,mode,(y-v)/18/dt,false)
   const left=cam.left(width,dt)
   assert.ok(p.x-left>=70&&p.x-left<=width-70)
   assert.ok(p.y-cam.y>=160&&p.y-cam.y<=410)
  }
 }
 cam.start({x:1710,y:640})
 assert.equal(cam.y,315)
 assert.equal(cam.left(width,dt),1560)
})

test('the view eases into a higher ledge and never runs past it',()=>{
 for(const fps of [30,60,144]){
  const cam=camera(W,H),p={x:800,y:2500},dt=1/fps
  cam.start(p);p.y-=100
  let last=cam.y,speed=0
  for(let i=0;i<fps*1.6;i++){
   cam.follow(dt,p,'ground',0,false)
   const now=(last-cam.y)/dt;last=cam.y
   assert.ok(now>=0&&now-speed<9500*dt,`${fps} fps, ${speed|0} to ${now|0} px/s`)
   assert.ok(p.y-cam.y<=325.001);speed=now
  }
  assert.ok(Math.abs(p.y-cam.y-325)<1)
 }
})
