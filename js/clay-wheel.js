/* Fern Falls. Distances are in the same clay coordinates as Ceramics.surface.
   The twelve rings describe the mean section. Each has 32 material samples,
   so a short pinch comes back around under the same finger next revolution. */
window.ClayWheel=(()=>{
 'use strict'
 const {max,min,hypot,sin,cos,PI,round,exp,sqrt,abs}=Math
 const tau=2*PI,clamp=(n,a=0,b=1)=>max(a,min(b,n)),sq=n=>n*n
 const ring=(i,f)=>Array.from({length:i},(_,k)=>f(k))
 const bodyNames=['Terracotta','Stoneware','Porcelain']
 const feel=['Gritty clay. It holds a wide curve.','A little give. Good for pulling tall.','Silky and soft. Easy to push too far.']
 const yielding=[.88,1,1.17]
 const mean2=a=>a.reduce((sum,r)=>sum+r*r,0)/a.length
 const material=c=>mean2(c.form)*c.h-mean2(c.form.map((r,i)=>r-c.wall[i]))*c.depth
 const offset=c=>hypot(c.dx,c.dz)
 const thinnest=c=>min(...c.wall)+min(...c.bias)
 // The thumb bores around the spindle. If the lump still orbits it, the
 // wall is heavier on one side. Once opened the thin spot travels with it,
 // even after the wire frees the piece from the bat.
 function eccentric(c){
  const maxBias=min(...c.wall)*.74
  for(let j=0;j<32;j++){
   const phase=tau*j/32
   const radial=c.dx*sin(phase)+c.dz*cos(phase)
   c.bias[j]=clamp(radial*.84*clamp(c.open/25),-maxBias,maxBias)
  }
 }
 function thin(c){
  const edge=min(...c.wall)*.74
  for(let j=0;j<32;j++)c.bias[j]=clamp(c.bias[j],-edge,edge)
 }
 function common(c,body){
  Object.assign(c,{body,thrown:1,stage:'wet',water:.61,pool:0,crack:0,dx:0,dz:0,open:0,
   depth:0,bias:Array(32).fill(0),relief:Array(384).fill(0),rim:Array(32).fill(0),lip:0,foot:0})
  return c
 }
 function start(c,body=1){
  common(c,body)
  // Intention changes the weight of the lump, never its finished profile.
  const size=({mug:1,dripper:1.015,vase:1.095,dog:1.073,planter:1.12,fruit:1.08})[c.kind]||1
  const seed=c.seed*.711
  c.h=74*size
  c.dx=14*cos(seed);c.dz=14*sin(seed)
  c.form=ring(12,i=>size*(79-21*exp(-i*.73)-5*exp((i-11)*.76)+1.2*sin(seed+i*.65)))
  c.wall=c.form.slice()
  c.relief=ring(384,n=>4.7*sin(n*tau/16+seed+Math.floor(n/32)*.3)+1.6*cos(n*tau/8+seed))
  c.rim=ring(32,i=>3.7*sin(i*tau/32+seed)+1.4*cos(i*tau/16))
  c.mass=material(c)
  return c
 }
 function adopt(c,height){
  common(c,1)
  c.h=height;c.depth=height-16;c.open=c.form[0]-10;c.wall=Array(12).fill(10)
  c.mass=material(c);c.pulled=true;c.started=true
 }
 // Opening displaces a plug of clay outward. As the hole widens the shoulder
 // softens into a cylinder. Account for the clay left below the inside floor.
 function bore(c,depth,opening,amount){
  const d=clamp(depth,0,c.h-3)
  const inside=ring(12,i=>opening*(1-.08*sq(i/11)))
  const goal=(c.mass+d*mean2(inside))/c.h
  const sh=c.form.map(r=>r+(sqrt(goal)-r)*amount)
  const k=sqrt(goal/mean2(sh))
  const shape=sh.map(r=>r*k)
  if(shape.some((r,i)=>r>153||r<inside[i]+3))return false
  c.form=shape;c.depth=d;c.open=opening;c.wall=shape.map((r,i)=>r-inside[i]);eccentric(c)
  return true
 }
 // A pull redistributes a fixed cross section. Solve for the inside surface
 // with a single shared thickness correction. Stop at the available clay.
 function reshape(c,h,form,wall=c.wall){
  const depth=h-(c.h-c.depth)
  if(depth<8||h>225||h<30)return false
  const target=(mean2(form)*h-c.mass)/depth
  const inside=form.map((r,i)=>max(1,r-wall[i]))
  const m=inside.reduce((a,b)=>a+b)/12
  const d=m*m+target-mean2(inside)
  if(d<=0)return false
  const delta=sqrt(d)-m
  const w=inside.map((r,i)=>form[i]-r-delta)
  if(w.some((v,i)=>v<2.1||v>form[i]-3))return false
  c.h=h;c.depth=depth;c.form=form;c.wall=w;c.open=form[0]-w[0];thin(c)
  return true
 }
 // Contact follows the speed of the bat. Local defects are stored relative
 // to each ring's mean so spinning alone never edits a motionless pot.
 function touch(c,angle,band,radius,effect,smooth,rise){
  const center=angle-c.angle
  for(let j=0;j<32;j++){
   const d=cos(j*tau/32-center)
   if(d<.5)continue
   const w=sq(2*d-1)
   for(let i=max(0,Math.floor(band-radius*2));i<=min(11,band+radius*2);i++){
    const f=w*exp(-sq((band-i)/radius))
    const k=i*32+j
    c.relief[k]=clamp(c.relief[k]*(1-f*smooth)+f*effect,-11,11)
   }
   c.rim[j]=clamp(c.rim[j]*(1-w*smooth*clamp(1-band/4))+w*rise,-15,15)
  }
 }
 // Small compressed samples of the actual contact path. A still hand
 // leaves a band. A lifting hand makes a helix of changing pitch. The
 // oldest impressions eventually disappear under the next round of work.
 function trail(c,a,angle,band,weight){
  if(band<.12||band>10.9)return
  const phase=angle-c.angle
  const x=round(768*(.5+phase/tau)+1536)%768
  const y=round(207*band/11)
  const old=a.track,dx=old?abs(old.x-x):0
  const distance=old?hypot(min(dx,768-dx)/4,y-old.y):0
  if(old&&distance<2.9)return
  const strength=clamp(round(weight),0,15)
  const points=c.tracks??=[]
  if(points.length===448)points.splice(0,64)
  points.push(x+(y<<10)+(strength<<18)+(!old||distance>14?1<<22:0))
  a.track={x,y}
 }
 function easeRings(c,band,amount){
  const form=c.form.map((r,i,a)=>{
   const mix=amount*exp(-sq((band-i)/2.4))
   return r+((a[max(i-1,0)]+a[min(i+1,11)])*.5-r)*mix
  })
  reshape(c,c.h,form)
 }
 function addWater(c){
  c.pool=c.pierced?0:clamp(c.pool+max(0,c.water-.46)*.56)
  c.water=clamp(c.water+.32)
 }
 function press(c,kind,p,side=1,force=.5){
  return {kind,x:p.x,y:p.y,x0:p.x,y0:p.y,side,force,time:0,
   atStart:c.h,startDepth:c.depth,startOpening:c.open,stress:0}
 }
 function slump(c,k){
  const drop=min(c.h-34,c.depth-9,k)
  if(drop<=0)return
  const bulge=c.form.map((r,i)=>min(152,r+drop*(.19+.28*sin(i*.47))))
  if(reshape(c,c.h-drop,bulge)||reshape(c,c.h-drop,c.form)){
   c.slumped=true
   c.rim=c.rim.map((v,j)=>clamp(v-drop*.67*exp(-5*(1-cos(j*tau/32+c.angle))),-16,15))
  }
 }
 function work(c,a,q,dt,speed,geometry){
  const {cx,top,base}=geometry
  const dx=(q.x-a.x)*a.side,dy=a.y-q.y
  a.x=q.x;a.y=q.y;a.time+=dt
  const raw=hypot(dx,dy)/dt
  const rapid=clamp((raw-85)/340)
  const rate=clamp(speed*2.7)
  const dry=clamp((.28-c.water)*4.3),soft=clamp((c.water-.71)*2.7+c.pool*.85)
  const pressure=clamp(.51+(.5-a.force)*-.57+raw*.0006)
  a.pressure=pressure
  const slip=yielding[c.body]*(.8+.38*pressure)*(1-.31*dry)
  const level=clamp((q.y-top-10)/max(1,base-top-6))*11
  const f=Math.floor(level)
  const radiusHere=c.form[f]+(level-f)*(c.form[min(f+1,11)]-c.form[f])
  const span=clamp((q.x-cx)/max(12,radiusHere),-.98,.98)
  const angle=Math.asin(span)
  a.band=level
  if(a.kind==='sponge'){
   const onLip=level<1.2
   c.pool=max(0,c.pool-dt*(onLip?.68:.24))
   c.water=max(.09,c.water-dt*(c.water>.45?.17:.036))
   touch(c,angle,level,2.7,0,dt*9,0)
   if(c.tracks?.length)trail(c,a,angle,level,0)
   if(c.pulled)easeRings(c,level,dt*rate*1.9)
   return
  }
  c.started=true
  c.water=clamp(c.water-dt*pressure*(.038+.048*speed)-hypot(dx,dy)*.00017)
  if(a.kind==='center'){
   const inward=clamp((abs(a.x0-480)-abs(q.x-480))/38,-.9,1)
   const brace=(.63+inward*1.37)*slip*rate*(1-.42*dry)
   // The bat runs true under a steady palm. Pushing outwards or snapping
   // across the axis carries the high shoulder with the moving hand.
   const k=exp(-dt*max(.01,brace)*(1.25+.68*speed))
   c.dx*=k;c.dz*=k
   // Heel of the hand against the bat, knuckle across the crown.
   for(let j=0;j<2;j++)touch(c,angle+j*PI,4,11,0,dt*max(0,brace)*7.5,0)
   c.rim=c.rim.map(r=>r*sqrt(k))
   const h=clamp(c.h+dy*.37*rate,57,115)
   const mean=sqrt(c.mass/h),form=c.form.map((r,i)=>r+(mean*(.985+.036*sin(i*.28))-r)*dt*max(0,brace)*.85)
   const scale=mean/sqrt(mean2(form))
   c.form=form.map(r=>r*scale);c.h=h;c.wall=c.form.slice()
   const push=(dx-clamp(dx,-dt*174,dt*115))*.12+dt*max(0,-inward)*2
   c.dx=clamp(c.dx+push*cos(c.angle)*a.side,-14,14)
   c.dz=clamp(c.dz+push*sin(c.angle)*a.side,-14,14)

   return
  }
  if(a.kind==='floor'){
   const floor=c.h-a.startDepth
   const push=max(0,q.y-a.y0)
   const d=min(c.h-3,c.depth+dt*46*slip,max(c.depth,a.startDepth+
    min(max(0,floor-12),push*.7)+.4*max(0,push-max(0,floor-12)/.7-22)))
   if(d<=c.depth)return
   const previous=c.depth
   c.depth=d
   if(!reshape(c,c.h,c.form))c.depth=previous
   if(c.h-c.depth<4&&!c.pierced){c.pierced=true;c.pool=0;c.breach=[0,0];return 'hole'}
   return
  }
  if(a.kind==='open'){
   // A thumb held at the centre seats itself, then follows downward travel.
   // The soft resistance of the floor can be pushed through deliberately.
   const push=max(0,q.y-a.y0)
   const bottom=c.h-15
   const request=min(bottom,a.startDepth+min(max(0,15-a.startDepth),a.time*29)+push*.86)+
    max(0,push-(max(0,bottom-max(15,a.startDepth))/.86+24))*.35
   const d=min(max(request,c.depth),c.depth+dt*(22+speed*99)*slip)
   const reach=max(0,abs(q.x-480)-abs(a.x0-480)-3)
   const r=min(133,max(c.open,min(d*.91,16),a.startOpening+reach*.92))
   const width=min(c.open+dt*(rate*94+6)*slip,r)
   if(!bore(c,d,width,dt*rate*(.34+width*.019)))bore(c,d,c.open,dt*rate*.7)
   touch(c,angle,0,2,.1*rapid,dt*rate*4,(dry+.3)*rapid*dt)
   if(c.h-c.depth<4&&!c.pierced){c.pierced=true;c.pool=0;c.breach=[0,0];return 'hole'}
   return
  }
  // Up from the foot to draw a wall. A high start only works the lip.
  const l=clamp((a.y0-top-14)/max(1,a.atStart-16),0,1)
  const move=clamp(speed*3.4,.045,1)
  const drag=clamp(dx,-dt*330,dt*330)*slip*(.05+.66*rate)
  const lift=clamp(dy,-dt*250,dt*250)*slip*move*(dy>0?.665*(.33+.67*l):.57)
  const dh=lift*(1-.53*rapid)
  const radius=2.3+rate*1.4
  const rush=clamp((speed-.58)*2.4)
  const strength=rapid+dry*.47+soft*.23+offset(c)*.024+.16*rush
  const arc=1+clamp((.37-speed)*2)*2
  // Previous neighbouring radii resist an abrupt crease. Persist a narrow
  // throwing line just below the travelling fingers.
  const shape=c.form.map((r,i,f)=>{
   const w=exp(-sq((i-level)/radius))
   const resistance=.14*dt*rate*(f[max(0,i-1)]+f[min(11,i+1)]-2*r)
   const track=abs(dy)*.021*(exp(-sq((i-level-1)*1.2))-exp(-sq((i-level)*1.3)))
   const flare=dt*rush*rush*sq(r/76)*(.7+soft)*clamp(1-i/8)*3.6
   const pull=drag*(.15+.85*w)-max(0,dh)*(.065+.06*w)+track+flare
   return clamp(r+pull+resistance,21,151)
  })
  const pinch=c.wall.map((v,i)=>v-abs(dh)*.029*exp(-sq((i-level)/1.85)))
  const changed=reshape(c,c.h+dh,shape,pinch)||reshape(c,c.h,shape)
  if(hypot(dx,dy)>.01)c.pulled=true
  const thin=clamp((10-thinnest(c))/8)
  const mark=(.53*drag-.065*abs(dy))*(.11+strength)*arc+
   dx*sq(1-rate)*.32
  const rise=dy*(.065+.29*strength)*arc*(1-.53*level/11)
  touch(c,angle,level,1.65,mark,dt*rate*3.7,rise)
  if(a.time>.05)trail(c,a,angle,level,3.3+5*pressure+dry*6+rapid*2)
  const digging=dt*(dry+thin*.57)*pressure*(.22+speed)
  a.stress+=digging*(1+rapid)+(!changed?abs(dh)*.012:0)
  if(dry>.25)touch(c,angle,level,.88,-13*digging,0,0)
  if(a.stress>1.4&&!c.crack&&dry+thin>.78){
   c.crack=.59;c.tearTurn=angle-c.angle;c.tearLevel=level/11
   touch(c,angle,level,1,-7,0,-5)
   return 'tear'
  }
  // Unsupported, wet walls move under their own weight. A quick release
  // and sponging the inside can still save a lip which has just started to sag.
  const load=(c.h/173+max(0,(c.form[0]-c.form[9])/93))*
    (.31+thin*.58+soft*.86+sq(rush)*.48)*yielding[c.body]
  if(load>1.2||!changed&&dh>.05&&thin>.86){
   slump(c,dt*(16+max(0,load-1)*48))
   return 'sag'
  }
 }
 // Tiny increments bound both the swept angle and how much of a stroke a
 // single press samples. A 30 Hz phone and a desktop leave the same track.
 function advance(c,a,q,seconds,speed,geometry){
  const n=max(1,Math.ceil(seconds*100))
  const dt=seconds/n
  const x=a?.x,y=a?.y
  let event
  for(let i=1;i<=n;i++){
   c.angle=(c.angle+dt*speed*tau*1.46)%tau
   if(a&&dt>0)event=work(c,a,{x:x+(q.x-x)*i/n,y:y+(q.y-y)*i/n},dt,speed,geometry())||event
  }
  return event
 }
 function finish(c){
   // Store the actual section, without hundreds of long decimal strings.
   for(const k of ['form','relief','wall','rim','bias'])if(c[k])c[k]=c[k].map(v=>round(v*100)/100)
   for(const k of ['pedal','mass','started','pulled'])delete c[k]
   c.floor=c.h-c.depth
   if(offset(c)>6)(c.notes??=[]).push('The well sits to one side. One wall is heavier.')
   if(c.slumped)(c.notes??=[]).push('The wet wall folded on the wheel.')
   if(c.pierced)(c.notes??=[]).push('My thumb went through the floor.')
   if(c.tearTurn!=null)(c.notes??=[]).push('A dry pull split the wall.')
 }
 function mount(env){
  const {s,state,c,root,g,canvas,button,link,swatches,tray,next,save,fx,say,patterns,kinds,
   C,B,painter,assemble,dimensions,shadow,oval,rect,calm}=env
  const audio=window.ClaySound?.start(s)
  let speed=0,goal=c.pedal??(calm?0:.61),lastSpeed=goal||.56
  let a=null,q=null,sponge=false,view=.295,targetView=.295,twist=null,b,dirty=true
  let keyPoint=null,held=new Set(),panel='',clock=0,wetTime=-2,shapeAt=0
  let alarm='',lastHint=-1
  const xy=()=>{const box=dimensions(c,view,c.angle);return {cx:480+box.cx-C,base:355+box.base-B,top:355+box.top-B}}
  const name=()=>patterns[c.kind].title
  const pace=document.createElement('label')
  pace.className='clay-pedal'
  pace.innerHTML='<span>Pedal</span><input type="range" min="0" max="100" aria-label="Wheel speed" step="1">'
  const slider=pace.querySelector('input')
  function pedal(n){
   goal=clamp(n);c.pedal=goal
   slider.value=round(goal*100)
   slider.setAttribute('aria-valuetext',goal?round(88*goal)+' rpm':'Stopped')
   pace.style.setProperty('--spin',slider.value+'%')
   if(goal>.08)lastSpeed=goal
  }
  pedal(goal)
  slider.oninput=()=>{pedal(+slider.value/100);if(panel)menu('')}
  slider.onchange=()=>{fx('peg',.29);save()}
  function toggle(){
   pedal(goal>.03?0:lastSpeed);fx('peg',.45)
  }
  function wet(){
   sponge=false;addWater(c);wetTime=clock
   fx('water',.38);controls();save()
   if(c.pool>.27)say('Water is collecting inside.')
   else say('Fresh slip on my fingers.',1.3)
  }
  function tool(){
   sponge=!sponge
   fx('cloth',.44);controls()
  }
  function changeKind(){
   menu(panel==='piece'?'':'piece')
  }
  function setBody(d){
   if(c.started)return
   c.body=state.clayBody=d
   dirty=true;menu('');fx('drop',.45);say(feel[d],3.2);save()
  }
  function menu(value){
   panel=value;controls()
  }
  function controls(){
   link.replaceChildren();swatches.replaceChildren();tray.replaceChildren()
   root.dataset.wheel=panel||'work'
   button(link,'Shelf',env.shelf)
   button(link,name()+' ▾',changeKind).setAttribute('aria-expanded',String(panel==='piece'))
   if(!c.started)button(link,bodyNames[c.body]+' ▾',()=>menu(panel==='body'?'':'body'),'clay-body body-'+c.body)
   if(panel==='body'){
    for(let i=0;i<3;i++){
     const btn=button(tray,bodyNames[i],()=>setBody(i),'clay-body body-'+i)
     btn.setAttribute('aria-pressed',String(i===c.body))
    }
   }else if(panel==='piece'){
    for(const k of kinds){
     const btn=button(tray,patterns[k].title,()=>{
      c.kind=k;c.glaze=patterns[k].glaze;menu('');save();say(advice(),3)
     })
     btn.setAttribute('aria-pressed',String(k===c.kind))
    }
    button(tray,'Reclaim',()=>menu('reclaim'))
   }else if(panel==='reclaim'){
    button(tray,'Keep working',()=>menu(''))
    button(tray,'Reclaim clay',()=>{fx('drop');env.reclaim()})
   }else{
    tray.append(pace)
    button(tray,'Wet fingers',wet,'clay-wet')
    button(tray,'Sponge',tool).setAttribute('aria-pressed',String(sponge))
    const wire=button(tray,'Wire',cut,'fire',ready())
    wire.title='Cut the pot off the wheel with wire'
   }
  }
  const ready=()=>c.open>=11&&c.depth>=10
  function cut(){
   if(!ready())return
   c.floor=c.h-c.depth
   next()
  }
  function advice(){
   return ({
    mug:'Lift from the foot. Leave a rounded lip to drink from.',
    vase:'Pull up in stages, then collar the neck inwards.',
    fruit:'Press the rim down and out for a shallow curve.',
    dripper:'Draw the rim out and keep the foot narrow.',
    dog:'Spread the foot and keep the lip low.',
    planter:'Pull the sides up and leave room for the roots.'
   })[c.kind]
  }
  function prompt(){
   if(panel==='body')return 'Gritty terracotta, forgiving stoneware or soft porcelain.'
   if(panel==='piece')return 'Give this same piece a different purpose.'
   if(panel==='reclaim')return 'Wedge this clay back into the pile? This shape will be lost.'
   if(twist)return 'Turn the bat to inspect the wall.'
   if(sponge)return 'Hold over the lip to soak up water, or ease a ridge as it turns.'
   if(c.water<.23)return 'The clay is dragging on my fingers.'
   if(c.pool>.35)return 'A puddle inside. The wall is soft.'
   if(goal<.02&&speed<.08&&!a)return 'Drag the wheel to turn it. Slide the pedal to spin.'
   if(a?.kind==='center')return offset(c)<2?'The clay runs true.':'Ease the high side in toward the center.'
   if(!c.open)return offset(c)<2?'Press the middle down with your thumb.':'Hold the side and press gently inward to center it.'
   if(!c.pulled&&(a?.kind==='open'||c.depth<c.h*.47||c.open<39)){
    if(c.h-c.depth<9)return c.pierced?'My thumb went through. It could still drain a plant.':'The floor feels paper thin.'
    if(c.depth<c.h*.47)return 'Drag down from the center to deepen the well.'
    if(c.open<39)return 'Draw out from the middle to widen the opening.'
   }
   if(a?.kind==='floor')return c.h-c.depth<8?'The floor is almost gone.':'The pad of my thumb is on the floor.'
   if(a?.kind==='wall'&&speed>.74&&c.h>131)return 'At this speed the lip is pulling outwards.'
   if(a?.kind==='wall'&&thinnest(c)<6)return 'The wall has very little clay left.'
   if(c.pulled&&c.pierced&&!a&&!['planter','dripper'].includes(c.kind))return 'This one drains. Change its use from the top left.'
   if(!c.pulled)return 'Pull up slowly from the foot. Move sideways to shape the wall.'
   if(!a&&clock-shapeAt>4.5)return 'Drag the metal wheel to turn or tilt. Tap to stop.'
   return advice()
  }
  function down(p,e={}){
   if(panel){menu('');return}
   q=p
   if(keyPoint!==p){keyPoint=null;held.clear()}
   const {cx,top,base}=xy()
   const ux=abs(p.x-cx),v=p.y-top,r=max(...c.form)
   if(p.x<138&&p.y>330&&p.y<407){tool();return}
   if(p.x>649&&p.x<723&&p.y>423&&p.y<498){toggle();return}
   const inside=ux<max(24,c.open*.86,c.form[0]*.46)&&abs(v)<max(20,c.form[0]*view*.9+6)
   if(p.y>base+c.form[11]*view+10||ux>r+23||v< -view*c.form[0]-20){
    if(p.y<273||p.y>440||abs(p.x-480)>304)return
    twist={x:p.x,y:p.y,goal,moved:false,angle:c.angle,view}
    return
   }
   const floor=c.pulled&&inside&&ux<c.open*.54&&v<c.open*view*.58
   const kind=sponge?'sponge':floor?'floor':!c.pulled&&inside?'open':c.open<3?'center':c.depth<9?'open':'wall'
   a=press(c,kind,p,p.x<cx?-1:1,e.pointerType==='pen'?e.pressure:.5)
   if(!c.started&&kind!=='sponge'){
    c.started=true;controls()
   }
   if(!goal&&kind==='center')say('Use the pedal to spin the clay.',2)
  }
  function move(p,e={}){
   if(twist){
    if(hypot(p.x-twist.x,p.y-twist.y)>5)twist.moved=true
    if(twist.moved){
     goal=speed=0;pedal(0)
     c.angle=(twist.angle+(p.x-twist.x)*.014+tau)%tau
     targetView=clamp(twist.view+(twist.y-p.y)*.002,.19,.59)
     dirty=true
    }
   }else if(a){
    if(e.pointerType==='pen'&&e.pressure)a.force=e.pressure
    q=p
   }
  }
  function up(p){
   const prev=a?.kind
   if(twist&&!twist.moved)toggle()
   if(a&&p&&hypot(a.x-p.x,a.y-p.y)>1){
    q=p;step(.023)
   }
   if(a){
    shapeAt=clock
    if(!a.time&&prev==='sponge')step(.042)
    const wire=tray.querySelector('button.fire')
    if(wire)wire.disabled=!ready()
   }
   a=twist=q=null;save()
  }
  function step(dt){
   const prev=speed
   const load=a?.pressure||0
   const target=goal*(1-load*(.07+.15*(1-c.water)+.09*offset(c)/14))
   speed+=(target-speed)*(1-exp(-dt*(speed<target?4.1:2.9)))
   if(speed<.002&&goal===0)speed=0
   if(held.size&&keyPoint){
    const axis=(pos,neg)=>Number(held.has(pos))-Number(held.has(neg))
    const v=dt*(a?87:210)
    keyPoint.x=clamp(keyPoint.x+axis('arrowright','arrowleft')*v,288,672)
    keyPoint.y=clamp(keyPoint.y+axis('arrowdown','arrowup')*v,35,405)
    move(keyPoint)
   }
   // Dampen pointer sampling jitter without detaching the clay from a
   // fingertip. Finger pads travel a little before the mass follows them.
   const mix=1-exp(-dt/.032)
   const pad=a?{x:a.x+(q.x-a.x)*mix,y:a.y+(q.y-a.y)*mix}:null
   const event=advance(c,a,pad,dt,(prev+speed)*.5,xy)
   if(event&&event!==alarm&&clock-lastHint>.55){
    if(event!=='sag')fx('tearDough',.27)
    say(({sag:'The shoulder is starting to buckle.',tear:'The clay caught and tore.',hole:'My thumb went through the floor.'})[event])
    alarm=event;lastHint=clock
   }
   audio?.update(speed,a?.pressure||0,c.water,offset(c)/15,c.angle)
   if(abs(targetView-view)>.0002){view+=(targetView-view)*(1-exp(-dt*12));dirty=true}
   dirty=dirty||speed>0||!!a||prev!==speed
  }
  function cancel(){
   held.clear();keyPoint=a=twist=q=null;audio?.update(0,0,0,0,0)
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'&&panel){menu('');return true}
   if(panel||k==='escape')return false
   if(k==='p')toggle()
   else if(k==='w')wet()
   else if(k==='s')tool()
   else if(k==='['||k===']')pedal(goal+(k==='['?-.1:.1))
   else if(k==='enter')cut()
   else if(k===' '||k.startsWith('arrow')){
    const {cx,base}=xy()
    keyPoint??={x:cx+c.form.at(-1)*.8,y:base-11}
    if(k===' '){if(!a)down(keyPoint)}
    else{held.add(k);keyPoint.x+=(k==='arrowright'?4:k==='arrowleft'?-4:0);keyPoint.y+=k==='arrowup'?-4:k==='arrowdown'?4:0}
   }else return false
   return true
  }
  function keyup(e){
   held.delete(e.key.toLowerCase())
   if(e.key===' '&&keyPoint&&a)up(keyPoint)
  }
  // Highlights lift out of the slip at the point of contact. The reflection
  // on the wheel stays put as splashes on the bat pass through the light.
  function contact(){
   const {cx,top,base}=xy()
   if(clock-wetTime<.68){
    for(let i=0;i<6;i++){
     const v=(clock-wetTime)*1.7-i*.047
     if(v<0||v>1)continue
     const x=cx+(i-2.5)*c.form[0]*.19,y=top-86*(1-v*v)
     if(v<.93){
      rect(g,round(x)-1,round(y)-4,3,6,'#7dc7da')
      rect(g,round(x),round(y)-3,1,4,'#fff7d9')
     }else oval(g,x,top,(v-.92)*102,(v-.92)*21,'#fff3bbab',1)
    }
   }
   if(!a&&!keyPoint)return
   const p=a||keyPoint
   if(!a){
    oval(g,p.x,p.y,9,9,'#201519',3);oval(g,p.x,p.y,9,9,'#fff6bb',1.5)
    return
   }
   const y=clamp(p.y,top,base)
   const r=c.form[round(a.band||0)]
   const x=clamp(p.x,cx-r+4,cx+r-4)
   if(a.kind==='sponge'){
    g.save();g.translate(x,y);g.rotate(-.28)
    for(let i=0;i<4;i++)oval(g,0,2-i*3,19,10,['#3c2018','#874221','#ca7022','#f6b749'][i])
    for(let i=0;i<15;i++){
     const sx=round(sin(i*4)*14),sy=round(7*cos(i*11)-6)
     rect(g,sx,sy,3,3,'#ffe578');rect(g,sx,sy,3,2,'#a34b1e')
    }
    g.restore();return
   }
   const color=c.water<.23?'#45232199':'#ffeac4bf'
   if(a.kind==='open'||a.kind==='floor'){
    oval(g,cx,top,min(c.form[0]-3,c.open+3),max(2,(c.open+3)*view),color,1.3)
   }else{
    const v=min(.96,abs(x-cx)/r)
    g.save();g.translate(x,y);g.rotate(-view*(x-cx)/r*1.24)
    const w=14-7*v
    oval(g,0,1,w,3,'#5121174a');oval(g,-1,-1,w,1.2,color)
    if(c.water>.38)rect(g,-2,-3,4,2,'#fff2c8')
    g.restore()
   }
  }
  function paint(dt){
   clock+=dt
   step(dt)
   env.spin(speed>.04)
   env.wheel()
   if(!b||dirty)b=painter(c,view,true,c.angle,false)
   dirty=false
   const {cx,base}=xy()
   shadow(g,cx+15,base+4,c.form[11]*1.54,view*.85)
   shadow(g,cx,base,c.form[11]*1.13,view)
   g.save();g.translate(480-C,355-B);assemble(g,c,b,c.angle,true);g.restore()
   contact()
  }
  canvas.setAttribute('aria-label','Throw clay. Move with the arrows, hold Space to press. Brackets control speed, P stops the wheel, W wets your fingers, S toggles the sponge. Enter starts cutting.')
  controls()
  return {paint,prompt,down,move,up,cancel,key,keyup,destroy(){
   audio?.destroy();delete root.dataset.wheel
  }}
 }
 return {mount,start,adopt,finish,model:{material,press,advance,addWater,reshape,offset}}
})()
