// The Granite Wall. The two paintings are drawn at world scale. Map the top
// of each shelf for boots, and the fissures between them for fingers only.
// Keep the original room key and all four save indices (0,4,8,9).
window.Weepingstair=(()=>{
 'use strict'
 const {abs,max,min,sin,PI}=Math
 const {at,walk,clamp,mix,ease,motion}=Climb
 const W=960,FACE=300,POOL=FACE+1500,H=POOL+1450
 const paths=[],seams=[]
 function ledge(name,offset,pts){
  const line=walk(pts.map(([x,y])=>[x,y+offset]),{name})
  paths.push(line)
  return line
 }
 const low=(n,p)=>ledge(n,POOL,p),high=(n,p)=>ledge(n,FACE,p)
 // The pool, then the buttress split by a narrow, shaded chimney.
 low('bank',[[0,1246],[113,1236],[191,1242],[276,1247]])
 low('first',[[298,1245],[382,1237],[450,1244]])
 low('second',[[487,1244],[555,1234],[632,1242]])
 low('third',[[670,1239],[748,1231],[787,1232],[818,1212],[869,1209],[910,1182]])
 low('base',[[655,1102],[747,1096],[793,1098],[878,1110],[962,1125],[1024,1111]])
 low('ferns',[[484,916],[560,899],[655,890],[765,881],[797,881]])
 low('corner',[[657,694],[731,681],[803,674],[865,668]])
 low('rowan',[[318,561],[410,552],[502,541],[579,541],[616,545]])
 low('chock',[[616,441],[661,437],[702,423]])
 low('right',[[730,348],[784,336],[877,321],[926,317]])
 low('pine',[[381,270],[453,240],[551,222],[638,210]])
 low('notch',[[687,116],[756,102],[875,87],[956,79]])
 // Above the pines. The exposed line in the spray and the sheltered
 // traverse below the slab meet again at the old wind-bent pine.
 high('scree',[[362,1445],[452,1438],[600,1426],[748,1416],[837,1415],[920,1396]])
 high('shelf',[[118,1220],[183,1228],[323,1237],[392,1250],[448,1256]])
 high('step',[[406,1199],[476,1184],[551,1181]])
 high('slab',[[505,1103],[582,1098],[672,1100],[760,1093],[859,1084]])
 high('lookout',[[282,931],[362,917],[495,917],[582,905]])
 high('flowers',[[560,779],[673,759],[757,741],[902,732],[991,712]])
 high('shale',[[448,630],[509,639],[600,650],[671,657]])
 high('spruce',[[250,535],[334,530],[424,517],[491,508]])
 high('slant',[[461,449],[543,435],[630,421],[738,404]])
 high('corner2',[[689,322],[764,314],[883,301],[969,295]])
 high('lip',[[632,190],[688,199],[784,210]])
 high('falls',[[321,147],[391,135],[494,137],[616,145],[668,146]])
 high('rim',[[706,46],[758,32],[855,22],[934,19],[990,21],[1024,19]])
 function crack(name,offset,x,y,r,dy){
  const mid=mix(x,r,.55)
  seams.push(walk([[x,y+offset],[mid,y+offset+dy*.5-2],[r,y+offset+dy]],{name,seam:true}))
 }
 // Most of the cracks have a deep end and a thin end. On the long cracks
 // you can walk your hands along the break and jump from either end.
 crack('quartz',POOL,614,1001,746,-11)
 crack('flake',POOL,813,988,904,6)
 crack('undercling',POOL,521,794,652,-16)
 crack('cleft',POOL,522,340,604,-13)
 crack('west',POOL,391,413,498,-9)
 crack('west2',POOL,350,312,421,-2)
 crack('turn',FACE,530,1511,719,7)
 crack('rib',FACE,388,1338,534,-19)
 crack('traverse',FACE,385,1011,620,-14)
 crack('dry',FACE,714,977,788,-6)
 crack('dry2',FACE,616,865,719,-13)
 crack('mist',FACE,324,808,417,-7)
 crack('mist2',FACE,358,708,462,7)
 crack('horn',FACE,576,246,639,-9)
 const camps=[
  [109,POOL+1236,1],[800,POOL+1099,-1],[592,POOL+896,1],
  [759,POOL+679,-1],[430,POOL+550,1],[515,POOL+226,1],
  [670,FACE+1422,-1],[307,FACE+1235,1],[665,FACE+1098,-1],[844,FACE+22,1]
 ]
 const handLines=[...paths,...seams]
 let grip,releaseAge,launch,peak,wet
 const place=Climb.place({
  id:'weepingstair',title:'The Granite Wall',W,H,paths,
  // The opposing walls of the cleft. He can push off either one,
  // or make a clean jump onto the lower shoulder.
  walls:[{l:574,r:620,t:POOL+240,b:POOL+366},{l:731,r:780,t:POOL+366,b:POOL+408}],camps,lamps:[4,8],
  button:'Jump and reach. Move along a crack, then jump again.',
  memory:'He shook the spray out of his ears. When I looked down, the trees by the pool were tiny.',
  on:{scene:()=>window.WeepingstairScene,look,reset,tick,air,after,takeoff:()=>612,
   modes:{hang:hang,pull:pull},fall:reset,land:()=>{launch=null},
   eye:()=>a.mode==='hang'?355:315,haste:()=>a.mode==='pull'?7:5,
   describe:()=>a.arrived?'Blue Tarn, over the rim.':'The granite is warm on the dry side of the falls.'}
 })
 // Load the handholds and footholds with the room, before controls go live.
 Object.assign(Discover.rooms.weepingstair,{art:'timberline',directArt:true,refineForeground:true,
  prepare:()=>window.WeepingstairScene.prepare()})
 const {a,emit}=place
 Object.assign(a,{rim:'#ffe2a1',wind:.4})
 function reset(){
  grip=launch=a.pose=null;releaseAge=9;peak=Infinity;wet=0;a.wet=false
 }
 function tick(dt){
  releaseAge=a.holding?0:releaseAge+dt
  a.pose=null
  wet=max(0,wet-dt)
  const x=a.x,y=a.y-FACE
  a.wet=(y>405&&y<1290&&x<367)||(y>2060&&y<2700&&x<329)
  if(a.wet)wet=.6
  if(a.mode==='ground'||a.mode==='hang')peak=a.y
  else if(a.mode!=='tug'){
   peak=min(peak,a.y)
   if(a.vy>0&&(a.y>POOL+1281||a.y>peak+352||a.y>a.camp.y+164))place.fall()
  }
 }
 // A lip above the boots within arm's reach. Air steering sets which
 // edge a hand can touch. No homing or steering toward a chosen route.
 function air(){
  // The boots can pass a flake on the way up. If jump was held
  // through the push, lifting a thumb at the apex should still let the
  // hands take the weight on the way back down. Short hops stay short.
  const committed=launch||a.air-releaseAge>=.22
  if(a.vy< -290||releaseAge>.17&&!(committed&&a.air<.65))return
  const hand=a.x+a.face*11
  let best=null,score=100
  for(const p of handLines){
   if(hand<p.l-11||hand>p.r+11)continue
   const x=clamp(hand,p.l+2,p.r-2),y=at(p,x),d=a.y-y
   if(d>62||d<6)continue
   if(launch===p&&a.air<.48)continue
   // If the feet will clear the break, let the whole body pass it
   // cleanly. Reach once, on the way back down.
   if(a.vy<0&&d-a.vy*a.vy/3300<(p.seam?24:4))continue
   const cost=abs(d-39)+abs(hand-x)*.8
   if(cost<score){score=cost;best={p,x,y,d}}
  }
  if(!best)return
  const {p,x,y,d}=best,side=a.face
  const pose={kind:'reach',side,x,y,l:p.l,r:p.r,q:clamp(1-(d-39)/25)*clamp((d-6)/18)}
  a.pose=pose
  if(a.vy<0||d>45||p.seam&&d<24)return
  grip={p,x,y,side,time:0,rest:p.seam?39:min(39,d+6),ox:a.x,oy:a.y,vx:a.vx}
  a.mode='hang';a.vx=a.vy=0;a.coyote=9;a.kicked=false;a.lock=0
  // If the next press was a fraction early, let the catch absorb the
  // weight before it springs. A continuing hold never chains jumps.
  a.pressed=a.pressed<motion.buffer?0:9
  motion.reset(a)
  emit('grab',x,y,{side});place.fx('cloth',.48)
  a.pose={...pose,kind:'hang',q:0}
  return true
 }
 function pose(kind,q){
  const {x,y,p,side}=grip
  return {kind,q,x,y,side,l:p.l,r:p.r}
 }
 function hang(dt,dir,down){
  const g=grip,{p,side}=g
  a.face=side;g.time+=dt
  const q=clamp(g.time/.18)
  if(q>.6){
   const prev=g.x,drive=dir*116-a.vx
   g.x=clamp(g.x+(a.vx+clamp(drive,-dt*1540,dt*1540))*dt,p.l+2,p.r-2)
   a.vx=(g.x-prev)/dt;g.y=at(p,g.x)
  }
  const target=g.x-side*11
  a.x=mix(g.ox,target,ease(q))+g.vx*.012*sin(q*PI)
  a.y=mix(g.oy,g.y+g.rest,ease(q))+sin(q*PI)*3
  a.pose=pose('hang',q)
  if(q<.65)return
  if(down){launch=p;place.drop();grip=a.pose=null;releaseAge=9;return}
  const tapped=a.pressed<motion.buffer
  if(!p.seam&&(tapped||(a.holding||launch)&&q===1||dir===side&&g.time>.25)){
   g.time=0;g.ox=a.x;g.oy=a.y;g.tx=clamp(g.x+side*10,p.l+7,p.r-7)
   a.vx=0;a.pressed=9;a.mode='pull'
   place.fx('cloth',.28)
  }else if(p.seam&&tapped){
   launch=p;grip=null;a.face=dir||side
   // Pushing off a hold commits the legs. A tap gets the same spring
   // as a long press, leaving the other thumb free to steer the catch.
   a.vx=dir*174;place.leave(675);a.cut=true
   emit('kick',g.x,g.y,{side})
  }
 }
 function pull(dt,dir){
  const g=grip
  a.face=g.side
  const q=clamp((g.time+=dt)/.337)
  a.pose=pose('pull',q)
  a.y=mix(g.oy,at(g.p,g.tx),ease(q*1.2))-3*sin(q*PI)
  a.x=mix(g.ox,g.tx,ease((q-.16)/.84))
  if(q===1){
   a.vx=dir*115;place.land(g.p);a.impact=.12;grip=a.pose=null
  }
 }
 function after(b,dir){
  const h=a.y-FACE,dist=abs(a.x-(h<1500?300:240))
  Climb.rush(.12+.26*clamp(1-dist/560)+.08*wet,1200+1400*clamp(1-dist/600))
  if(a.on?.name==='base'&&a.landed>.16)place.hint('granite',`Hold ${b} to reach the pale crack above.`,3900)
  if(a.mode==='hang'&&grip.p.seam&&grip.time>.45)place.hint('hands',`Move along the crack. Press ${b} again to spring up.`,4650)
  if(a.mode==='hang'&&!grip.p.seam&&grip.time>.85)place.hint('pull',`Hold ${b} to pull up.`,3300)
  if(a.arrived&&a.on?.name==='rim'&&a.x>924&&dir>0){place.onward();return true}
  if(a.arrived>4&&a.on?.name==='rim')place.hint('tarn','Blue Tarn is just over the rim.',3900)
 }
 function look(){
  if(a.mode==='wall')a.pose={kind:'brace',side:a.wall,x:a.x+11*a.wall,y:a.y-29,q:clamp(a.wallTime/.14)}
  return a
 }
 return {W,H,FACE,POOL,paths,seams,camps:place.camps,lamps:place.lamps,surface:place.surface,look,press:place.press,release:place.release,enter:place.enter}
})()
