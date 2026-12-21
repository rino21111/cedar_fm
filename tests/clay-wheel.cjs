const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
const noop=()=>{}
const document={createElement(){
 return {dataset:{},style:{setProperty:noop},append:noop,replaceChildren:noop,setAttribute:noop,
  getContext(){return {canvas:this,putImageData:noop,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}}}
}}
for(const file of ['clay-wheel','pottery-home','ceramics']){
 runInNewContext(readFileSync(join(__dirname,'../js',file+'.js'),'utf8'),{window,document})
}
const {start,adopt,model:{material,press,advance,offset,addWater}}=window.ClayWheel
const {blank,seat}=window.Ceramics.model
const lump=(body=1,kind='mug')=>start({...blank(kind),seed:7142},body)
function hand(c,kind,x,y,w,h,t,speed=.58,fps=50){
 const a=press(c,kind,{x,y},x<480?-1:1)
 const n=Math.round(fps*t)
 const box=()=>{
  const base=355-c.form[11]*.3
  return {cx:480+c.dx*Math.cos(c.angle)+c.dz*Math.sin(c.angle),base,top:base-c.h}
 }
 for(let i=1;i<=n;i++)advance(c,a,{x:x+w*i/n,y:y+h*i/n},t/n,speed,box)
 assert.ok(Math.abs(material(c)-c.mass)<.01,'a hand cannot create or discard clay')
 assert.ok(c.depth>=0&&c.depth<c.h&&c.wall.every(v=>v>0))
 return c
}
function open(c,center=true){
 if(center)hand(c,'center',480,320,0,-23,1.85)
 hand(c,'open',480,255,0,56,1)
 hand(c,'open',480,255,56,0,.91)
 return c
}
const spread=a=>Math.max(...a)-Math.min(...a)
test('all uses share the same fresh lump and amount of clay',()=>{
 const free=start({seed:7142,angle:0})
 assert.equal(free.kind,undefined)
 for(const k of ['mug','dog','planter','fruit','dripper','vase']){
  const c=lump(1,k)
  assert.equal(c.open,0)
  assert.equal(c.depth,0)
  assert.notDeepEqual(c.form,blank(k).form)
  assert.equal(c.mass,free.mass)
  assert.deepEqual(c.form,free.form)
  assert.ok(offset(c)>10)
  assert.deepEqual(c.form,c.wall)
  assert.equal(c.relief.length,384)
 }
})
test('the off-center well is still uneven after the wire frees it',()=>{
 const lopsided=open(lump(),false),even=open(lump())
 assert.ok(offset(even)<1.6)
 assert.ok(spread(even.bias)<spread(lopsided.bias)/4)
 lopsided.dx=lopsided.dz=0
 assert.ok(spread(lopsided.bias)>12)
 const before=JSON.stringify(lopsided.relief)
 advance(lopsided,null,null,4,.87)
 assert.equal(JSON.stringify(lopsided.relief),before)
})
test('widening the well does not dig deeper. Forcing a thumb through leaves a drain',()=>{
 const c=open(lump())
 assert.equal(c.h-c.depth,15)
 const r=c.open
 hand(c,'open',480,256,32,0,.89)
 assert.equal(c.h-c.depth,15)
 assert.ok(c.open>r)
 hand(c,'open',480,256,0,92,.74)
 assert.equal(c.pierced,true)
 addWater(c);addWater(c)
 assert.equal(c.pool,0,'water drains through a punctured floor')
 const s={discover:{pottery:{cups:[],home:[],using:{},pick:-1}}}
 c.stage='fired'
 seat(s.discover.pottery,0,c)
 assert.equal(window.Ceramics.fitted(s,'pencil'),c)
 assert.equal(window.Ceramics.selected(s),null)
 seat(s.discover.pottery,0,blank('fruit'))
 assert.equal(s.discover.pottery.using.pencil,undefined)
})
test('a steady pass makes height and a fast yank leaves a local high point',()=>{
 const steady=open(lump()),fast=JSON.parse(JSON.stringify(steady))
 const before=steady.wall[4]
 hand(steady,'wall',554,320,3,-92,1.4)
 hand(fast,'wall',554,320,3,-92,.18)
 assert.ok(steady.h>fast.h+15)
 assert.ok(steady.wall[4]<before)
 assert.ok(spread(steady.rim)<spread(fast.rim))
 const raised=spread(fast.rim)
 hand(fast,'sponge',506,253,0,0,2)
 assert.ok(spread(fast.rim)<raised)
})
test('porcelain yields faster, but lifting a waterlogged wall can fold the shoulder',()=>{
 const red=open(lump(0)),white=open(lump(2))
 hand(white,'wall',555,319,0,-79,1.2)
 hand(red,'wall',555,319,0,-79,1.2)
 assert.ok(white.h>red.h)
 for(let i=0;i<4;i++)addWater(white)
 hand(white,'wall',560,322,14,-90,1,1)
 assert.ok(white.slumped)
 const pool=white.pool
 hand(white,'sponge',510,145,0,0,1)
 assert.ok(white.pool<pool)
})
test('dry drag can tear the clay. Wetting fingers afterwards cannot undo it',()=>{
 const pot=open(lump())
 pot.water=0
 hand(pot,'wall',567,318,0,-22,4.3,.8)
 assert.ok(pot.crack>=.55)
 assert.ok(Number.isFinite(pot.tearTurn))
 addWater(pot)
 assert.ok(pot.crack>=.55)
})
test('real elapsed time governs pulls and a reload can resume the next pass',()=>{
 const a=open(lump()),b=JSON.parse(JSON.stringify(a))
 hand(a,'wall',563,315,-7,-85,1,.55,30)
 hand(b,'wall',563,315,-7,-85,1,.55,90)
 assert.ok(Math.abs(a.h-b.h)<1)
 assert.ok(Math.abs(a.open-b.open)<1)
 assert.ok(Math.abs(a.water-b.water)<.01)
})
test('legacy work adopts the existing shape, holes, handle and painted marks',()=>{
 const pot=blank('mug')
 pot.grip={reach:45,bend:.11}
 pot.marks=[{ink:1,w:6,d:[86,100,95,55]}]
 const shape=pot.form.slice()
 adopt(pot,156)
 assert.deepEqual(pot.form,shape)
 assert.equal(pot.grip.reach,45)
 assert.equal(pot.marks[0].d[1],100)
 assert.equal(pot.h,156)
 hand(pot,'wall',546,314,25,-13,1)
})

test('a thumb dimple can still be centred, and water only pools in an open well',()=>{
 const c=lump()
 addWater(c);addWater(c)
 assert.equal(c.pool,0)
 hand(c,'open',480,254,0,0,.23)
 const d=c.depth,o=c.open
 assert.ok(d>0&&d<10)
 hand(c,'center',480,315,0,-18,1.8)
 assert.ok(offset(c)<2)
 assert.equal(c.depth,d)
 assert.equal(c.open,o)
 assert.ok(Math.abs(c.form[0]-c.wall[0]-o)<1e-6)
})
test('a shallow, hurried first well survives a downward pass on the wall',()=>{
 const c=lump()
 hand(c,'center',480,315,0,-28,.5)
 hand(c,'open',480,252,1,57,.3)
 hand(c,'open',480,259,49,0,.29)
 hand(c,'wall',532,312,4,-105,.34)
 const radius=c.open,h=c.h
 hand(c,'wall',480,248,0,77,1.25)
 assert.ok(c.h<h)
 assert.ok(c.open>radius*.74)
 hand(c,'wall',480,233,-50,0,.65)
 assert.ok(c.open>radius)
})
test('a thin rim still lets the potter shape another ring, even after reloading',()=>{
 const c=open(lump())
 hand(c,'wall',552,317,-3,-100,1)
 const shape=JSON.parse(JSON.stringify(c))
 const w=shape.wall.slice()
 w[0]=2.1
 const solve=window.ClayWheel.model.reshape
 assert.ok(solve(shape,shape.h,shape.form,w))
 const height=shape.h
 hand(shape,'wall',550,318,4,-53,.9)
 assert.ok(shape.h>height+18)
 assert.ok(shape.wall.every(n=>n>=2.1-1e-6))
})
test('repeated wide, low, high, and reversing pulls preserve finite sections',()=>{
 for(const [i,kind] of ['mug','planter','vase','fruit','dog','dripper'].entries()){
  const c=open(lump(i%3,kind))
  for(const [dx,dy] of [[0,-90],[-38,-80],[65,-72],[-84,65],[53,107],[112,-56],[-36,-51]]){
   const lip=355-c.form.at(-1)*.3-c.h
   hand(c,'wall',480+c.form[0]*.84,lip+8,dx,dy,.62)
   assert.ok(c.form.every((r,j)=>isFinite(r)&&r>=c.wall[j]+2.99))
   assert.ok(c.open>0&&c.depth<c.h&&c.form.length===12)
  }
 }
})


// Play the controller, including the mesh hit test. Only the first frame
// of each gesture needs the real raster. Skip the intervening uploads.
function workshop(c){
 const elem=document.createElement,buttons=new Map()
 const render=window.Ceramics.model.surface()
 const tray=elem()
 tray.querySelector=()=>buttons.get('Wire')
 const wheel=window.ClayWheel.mount({
  c,state:{},root:elem(),canvas:elem(),link:elem(),swatches:elem(),tray,
  button(el,name,action,cls,enabled=true){
   const b=elem();b.click=action;b.disabled=!enabled;buttons.set(name,b);return b
  },
  C:186,B:374,W:372,U:768,V:208,patterns:{mug:{title:'Mug'},studio:{title:'Display'}},
  kinds:['mug','studio'],next:noop,
  dimensions:window.Ceramics.model.dimensions,
  g:{save:noop,restore:noop,translate:noop,rotate:noop},spin:noop,wheel:noop,
  oval:noop,rect:noop,shadow:noop,assemble:noop,save:noop,fx:noop,say:noop,
  painter(p,v,wet,angle){
   if(redraw){redraw=false;frame=render(p,v,wet,angle)}
   return frame
  }
 })
 let frame,redraw=true
 for(let i=0;i<8;i++)wheel.paint(.1)
 function stroke(x,y,dx,dy,n,interrupt=false){
  redraw=true;wheel.paint(.02)
  const touch={pointerType:'touch',pointerId:7}
  wheel.down({x,y},touch)
  for(let i=1;i<=n;i++){
   wheel.move({x:x+dx*i/n,y:y+dy*i/n},touch)
   wheel.paint(.05)
  }
  if(interrupt)wheel.cancel()
  else wheel.up({x:x+dx,y:y+dy},touch)
 }
 return {wheel,stroke,buttons}
}
test('small taps do not commit clay, and dragging a stopped piece only turns it',()=>{
 const c=lump(),{stroke,wheel,buttons}=workshop(c)
 stroke(480,250,2,2,2)
 assert.ok(!c.started&&!c.open)
 buttons.get('Stop').click()
 const before=JSON.stringify(c.form)
 stroke(526,309,-55,-58,11)
 assert.equal(c.pedal,0)
 assert.equal(JSON.stringify(c.form),before)
 assert.ok(c.view>.36)
 assert.equal(c.depth,0)
 wheel.destroy()
})
test('a cancelled thumb stroke releases the wheel, then the left hand can lift and reopen the lip',()=>{
 const c=lump(),{stroke,wheel,buttons}=workshop(c)
 stroke(480,315,0,-20,30)
 assert.ok(offset(c)<2.5)
 stroke(480,255,0,60,19,true)
 assert.equal(buttons.get('Wire').disabled,false)
 const depth=c.depth
 wheel.move({x:20,y:390},{pointerId:7})
 wheel.paint(.12)
 assert.equal(c.depth,depth)
 stroke(480,255,-53,0,18)
 assert.ok(c.open>45)
 stroke(410,320,2,-100,24)
 assert.ok(c.h>110)
 const {h,open,depth:d}=c
 stroke(480,Math.round(355-c.form.at(-1)*.295-h),-32,0,12)
 assert.ok(c.open>open+8)
 assert.equal(c.depth,d)
 assert.ok(Math.abs(c.mass-material(c))<.01)
 wheel.destroy()
})
test('bracing the front, dragging the spinning disc and tapping it all leave the motor alone',()=>{
 const c=lump(),other=lump()
 const a=workshop(c),b=workshop(other)
 a.stroke(480,318,0,-23,31)
 b.stroke(626,347,-40,-75,31)
 assert.ok(offset(c)<1.5)
 assert.equal(c.depth,0)
 assert.equal(c.pedal,.61)
 assert.equal(other.pedal,c.pedal)
 assert.equal(other.angle,c.angle)
 assert.ok(!other.started)
 b.stroke(612,350,0,0,2)
 assert.equal(other.pedal,.61)
 b.stroke(691,461,0,0,2)
 assert.equal(other.pedal,0,'the brass switch still stops the motor')
 a.wheel.destroy();b.wheel.destroy()
})
test('steady pulls share the stretch, and collaring the lip leaves the lower profile untouched',()=>{
 const c=open(lump())
 const lumpProfile=c.form.slice()
 hand(c,'open',480,255,0,0,1)
 assert.deepEqual(c.form,lumpProfile)
 hand(c,'wall',556,318,0,-92,1.1)
 hand(c,'wall',406,318,0,-90,1.2)
 assert.deepEqual(c.form,lumpProfile)
 assert.ok(c.h>145&&Math.min(...c.wall)>5)
 const top=355-c.form.at(-1)*.3-c.h,h=c.h
 hand(c,'wall',552,top+12,-27,0,.75)
 assert.ok(c.form[0]<lumpProfile[0]-15)
 assert.equal(c.h,h)
 assert.deepEqual(c.form.slice(5),lumpProfile.slice(5))
 const neck=c.form.slice()
 hand(c,'wall',524,top+14,0,0,.8)
 assert.deepEqual(c.form,neck,'holding still must not round the silhouette')
})
test('a freehand piece has no assigned use until wire-off and can stay on the shelf',()=>{
 const c=start({seed:7142,angle:0,marks:[]})
 assert.ok(window.ClayWheel.untouched(c))
 open(c)
 assert.ok(!window.ClayWheel.untouched(c))
 const {buttons,wheel}=workshop(c)
 const form=c.form.slice(),wall=c.wall.slice()
 buttons.get('Wire').click()
 assert.equal(c.kind,undefined)
 buttons.get('‹ Wheel').click()
 assert.equal(c.kind,undefined)
 buttons.get('Wire').click()
 buttons.get('Display').click()
 assert.equal(c.kind,'studio')
 assert.deepEqual(c.form,form)
 assert.deepEqual(c.wall,wall)
 wheel.destroy()
 const p={home:[],using:{},cups:[],pick:-1}
 seat(p,0,c)
 assert.equal(p.home[0],c)
 assert.deepEqual(p.using,{})
 assert.equal(p.pick,-1)
})
