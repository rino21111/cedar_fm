// The Granite Wall. Paint directly in climbing coordinates. Map the top
// of each shelf for boots, and the fissures between them for fingers only.
// Keep the original room key and the original save indices (0,4,8,9).
window.Weepingstair=(()=>{
 'use strict'
 const {abs,max,min,sin,PI}=Math
 const {at,walk,clamp,mix,ease,motion}=Climb
 const WEST=624,W=1584,H=4200,FACE=300,POOL=2750
 const paths=[],seams=[]
 function ledge(name,pts){
  paths.push(walk(pts,{name}))
 }
 const east=(n,y,p)=>ledge(n,p.map(([x,v])=>[WEST+x,y+v]))
 const low=(n,p)=>east(n,POOL,p),high=(n,p)=>east(n,FACE,p)
 // Come straight off the bridge. A running line rises over the bank.
 // Miss a step and the low road continues to the stepping stones.
 ledge('root',[[222,3916],[281,3907],[369,3901]])
 ledge('split',[[416,3814],[472,3805],[545,3797]])
 ledge('launch',[[596,3707],[675,3703],[763,3686]])
 ledge('nose',[[1071,3437],[1135,3433],[1227,3447]])
 ledge('bank',[[-8,4030],[118,4018],[287,4008],[431,3984],[624,3996],[737,3986],[815,3992],[900,3997]])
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
 // Across the lower drop, a quick updraft instead of the chimney. Both
 // ways put the player on the same takeoff at the head of the narrows.
 ledge('spray',[[679,3199],[792,3192],[916,3180]])
 ledge('eddy',[[620,2890],[686,2874],[799,2869]])
 ledge('sill',[[747,2745],[838,2738],[935,2742]])
 ledge('anchor',[[944,2625],[1015,2611],[1130,2594],[1249,2599]])
 // The long swing crosses the open air. A late release buys the upper
 // landing. A short one gets a climbable crack below the same landing.
 ledge('promontory',[[208,2460],[324,2446],[394,2439],[456,2442]])
 ledge('spur',[[90,2314],[188,2309],[266,2316]])
 ledge('approach',[[535,2100],[618,2113],[711,2092]])
 ledge('fin',[[984,1961],[1074,1954],[1137,1961]])
 // Below the upper falls there is an extra traverse west, through spray,
 // to a last long pendulum off the crown of the tree.
 ledge('hollow',[[528,1159],[623,1158],[742,1136]])
 ledge('cairn',[[326,1002],[426,1010],[534,1006]])
 ledge('arches',[[485,881],[581,870],[669,888]])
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
 high('lip',[[706,228],[748,217],[812,219]])
 high('falls',[[321,147],[391,135],[494,137],[616,144]])
 high('rim',[[778,38],[818,30],[855,22],[934,19],[990,21],[1024,19]])
 function crack(name,offset,x,y,r,dy){
  if(offset){x+=WEST;r+=WEST}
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
 crack('turn',0,1122,2738,1343,7)
 crack('rib',FACE,388,1338,534,-19)
 crack('traverse',FACE,385,1011,620,-14)
 crack('dry',FACE,775,981,891,-16)
 crack('dry2',FACE,558,870,634,-13)
 crack('mist',FACE,324,808,417,-7)
 crack('mist2',FACE,358,708,462,7)
 crack('horn',FACE,608,226,675,-9)
 crack('across',0,360,2538,497,-20)
 crack('overhang',0,238,2211,389,-28)
 crack('edge',0,408,2324,488,-15)
 crack('rain',0,760,2002,976,-24)
 crack('arete',0,1069,1860,1192,-9)
 crack('spraylip',0,642,3051,717,-3)
 crack('back',0,681,1236,844,-20)
 crack('hook',0,478,1064,576,-16)
 crack('spire',0,553,760,679,14)
 const camps=[
  [116,4018,1],[1424,3848,-1],[1216,3646,1],
  [1383,3429,-1],[1054,3300,1],[1004,2610,-1],
  [1294,1722,-1],[931,1535,1],[1289,1398,-1],[1468,322,1]
 ]
 // Belay rings on the three projecting horns. Only the last section of
 // the line is knotted. Pass the higher, taut part without catching it.
 const ropes=[
  [858,3283,248,1],[793,2181,330,-1],[807,495,295,1]
 ].map(([x,y,len,dir])=>({x,y,len,dir,angle:0,speed:0,away:0}))
 const spray=[
  {x:836,base:3172,top:2894,r:75,jet:739},
  {x:778,base:2114,top:1774,r:65,jet:857,bend:68}
 ]
 // The upper fall curls around the rock. Follow the upturned leaves
 // right round the bulge and then back left to the crest.
 function current(j,y){
  const h=clamp((j.base-y)/(j.base-j.top))
  return j.bend?j.x+j.bend*sin(h*PI)-22*h:j.x
 }
 let sling=null,draft=null,blown=0,free=0
 const handLines=[...paths,...seams]
 let grip,releaseAge,launch,peak,wet
 const place=Climb.place({
  id:'weepingstair',title:'The Granite Wall',W,H,paths,
  // The opposing walls of the cleft. He can push off either one,
  // or make a clean jump onto the lower shoulder.
  walls:[{l:1198,r:1244,t:POOL+240,b:POOL+366},{l:1355,r:1404,t:POOL+366,b:POOL+408}],camps,lamps:[4,5,8],
  button:'Jump and reach. Move along a crack, then jump again.',
  memory:'He shook the spray out of his ears. When I looked down, the trees by the pool were tiny.',
  on:{scene:()=>window.WeepingstairScene,look,reset,tick,air,after,takeoff:()=>612,
   lift:updraft,modes:{hang,pull,swing},fall:reset,land:()=>{launch=null;free=0},
   // Keep the handhold in the same place through a catch and a pull.
   // On a long rise frame the next outcrop before the climber reaches it.
   eye:()=>331+(draft?22:0),haste:()=>6,viewMode:()=>draft?'ride':a.mode,
   describe:()=>a.arrived?'Blue Tarn, over the rim.':'The granite is warm on the dry side of the falls.'}
 })
 // Load the handholds and footholds with the room, before controls go live.
 Object.assign(Discover.rooms.weepingstair,{art:'timberline',directArt:true,refineForeground:true,
  prepare:s=>window.WeepingstairScene.prepare(s)})
 const {a,emit}=place
 Object.assign(a,{rim:'#ffe2a1',wind:.4})
 // A pendulum with an initial push from the run-up. Keep swinging hands
 // free of the rock. Pump in the direction of travel or wait for a return.
 function ropesTick(dt){
  for(const r of ropes){
   r.away=max(0,r.away-dt)
   if(sling?.a===r)continue
   // Open to the wind above the treeline. The same oscillation drives
   // both the visible knot and the catch test. Let go and it settles
   // back into the wind from whatever position the rider left it.
   if(r===ropes[2]){
    const frequency=2.22,wind=.44*frequency*Math.cos(a.clock*frequency)
    r.speed+=dt*(3*(wind-r.speed)-frequency*frequency*r.angle)
   }else r.speed+=(-1300/r.len*sin(r.angle)-r.speed*4.4)*dt
   r.angle+=r.speed*dt
  }
 }
 function ropeGrab(){
  if(!a.holding||a.vy< -405||a.vy>525)return false
  for(const r of ropes){
   if(r.away)continue
   // Measure along the actual moving strand. A hand reaches the knots
   // near its end, never the higher, unmarked part of the line.
   const dx=a.x-r.x,dy=a.y-55-r.y,ux=sin(r.angle),uy=Math.cos(r.angle)
   const gripDist=clamp(dx*ux+dy*uy,r.len-77,r.len)
   if(Math.hypot(dx-gripDist*ux,dy-gripDist*uy)>35)continue
   const len=clamp(Math.hypot(dx,dy+26)-28,r.len-77,r.len)
   const angle=Math.atan2(dx,a.y-29-r.y)
   const speed=a.vx*Math.cos(angle)-a.vy*sin(angle)+(r===ropes[2]?r.speed*len*.24:0)
   const dir=Math.sign(speed)||r.dir
   r.angle=angle;r.speed=dir*clamp(abs(speed)*1.24,286,430)/len
   a.line=sling={a:r,len,age:0,side:dir,ox:a.x,oy:a.y}
   free=0;a.mode='swing';a.face=dir;a.pressed=9;a.pose=grip=launch=null
   motion.reset(a)
   emit('rope',a.x,a.y-55);place.fx('cloth',.5)
   return true
  }
 }
 function swing(dt,dir,down){
  const {a:r,len}=sling
  sling.age+=dt
  // Ease out near the top of a pumped swing. A natural turning point
  // gives the player time to choose the high line without a hard bounce.
  const arc=abs(r.angle),pump=dir&&r.speed*dir>0?595:235
  const restoring=1460*sin(r.angle)+Math.sign(r.angle)*max(0,arc-.88)**2*14700
  r.speed+=dt*((pump*dir*clamp(1.4-arc)-restoring)/len-.3*r.speed)
  r.angle+=r.speed*dt
  const dx=sin(r.angle),dy=Math.cos(r.angle)
  const take=ease(sling.age/.075)
  a.x=mix(sling.ox,r.x+dx*(len+28),take)
  a.y=mix(sling.oy,r.y+dy*(len+28)+29,take)
  a.vx=dy*r.speed*(len+28);a.vy=-dx*r.speed*(len+28)
  if(abs(a.vx)>65)sling.side=Math.sign(a.vx)
  a.face=sling.side
  if(sling.age<.08||!down&&a.pressed>=motion.buffer)return
  const side=dir||a.face
  r.away=.62;sling=a.line=null
  free=.85
  if(down){a.vx*=.55;place.drop();return}
  // You can cut back on a late release. Banking at the right time
  // carries more horizontal speed and gives a little extra height.
  const impulse=clamp(a.vx*side,0,455)
  // The pool rope teaches letting go. Beyond it, a push under the
  // anchor carries mostly sideways. On the rising arc it carries up.
  const angle=r.angle*side
  const lift=r===ropes[0]?1:clamp((angle-.14)/(r===ropes[1]?.69:.81))*clamp(1+a.vx*side/300)
  const reach=clamp((angle-.54)/.58)
  const returning=r!==ropes[0]&&a.vx*side<0
  a.face=side
  a.vx=returning?a.vx*.8+side*68:side*(230+impulse*.53)*mix(.48,1,lift)
  place.leave((592+clamp(-a.vy*.49+reach*72,-91,178))*mix(.30,1,lift))
  a.cut=a.kicked=true;a.kick=1;a.launch=0
  emit('kick',a.x,a.y-43,{side})
 }
 // The wind at the foot of a fall rolls back up with the spray.
 // Holding jump rides it, steering out of the column ends it early.
 function updraft(dt){
  blown=max(0,blown-dt)
  if(!a.holding||blown)return false
  const j=spray.find(j=>abs(a.x-current(j,a.y))<j.r&&a.y>=j.top&&a.y<j.base+26)
  if(!j)return false
  if(!draft&&a.vy<380){
   a.charge=0;draft=j;emit('spray',a.x,a.y)
  }
  if(draft!==j)return false
  // A glancing pass gives a small lift. Ride the bright core to the
  // crest to convert the whole pitch into one sweeping jump.
  const core=clamp((1-abs(a.x-current(j,a.y))/j.r)*1.8)
  a.charge=clamp(a.charge+dt*core*2.65)
  a.vy+=(-430-110*core-a.vy)*(1-Math.exp(-dt*11))
  a.wet=true
  return true
 }
 function reset(){
  sling=draft=a.line=null;blown=free=a.charge=0
  for(const r of ropes)r.angle=r.speed=r.away=0
  grip=launch=a.pose=null;releaseAge=9;peak=Infinity;wet=0;a.wet=a.rising=false
 }
 function tick(dt){
  free=max(0,free-dt)
  ropesTick(dt)
  if(draft&&(!a.holding||a.mode!=='air'||a.y<=draft.top||abs(a.x-current(draft,a.y))>=draft.r)){
   if(a.mode==='air'&&a.vy<0){
    const crest=a.y<=draft.top
    const power=crest?a.charge:0
    if(crest)a.vy=min(a.vy,-mix(545,draft.jet,power))
    a.cut=true;free=.72;a.launch=power
    a.vx*=1.11
    emit('burst',a.x,a.y,{power})
   }
   a.charge=0
   draft=null;blown=.4
  }
  releaseAge=a.holding?0:releaseAge+dt
  a.pose=null
  wet=max(0,wet-dt)
  const x=a.x-WEST,y=a.y-FACE
  a.wet=!!draft||x>68&&(y>405&&y<1290&&x<367||y>1440&&y<3330&&x<340)
  a.rising=!!draft
  if(a.wet)wet=.6
  if(a.mode==='ground'||a.mode==='hang'||a.mode==='swing'||a.mode==='pull')peak=a.y
  else if(a.mode!=='tug'){
   peak=min(peak,a.y)
   if(a.vy>0&&(a.y>POOL+1281||a.y>peak+352||a.y>a.camp.y+164))place.fall()
  }
 }
 // A lip above the boots within arm's reach. Air steering sets which
 // edge a hand can touch. No homing or steering toward a chosen route.
 function air(){
  if(ropeGrab())return true
  if(draft)return false
  // The boots can pass a flake on the way up. If jump was held
  // through the push, lifting a thumb at the apex should still let the
  // hands take the weight on the way back down. Short hops stay short.
  // The time spent in a column can exceed the entire normal jump.
  // Measure the extra reach from the exit, not from the takeoff below.
  const committed=free||a.air<.65&&(launch||a.air-releaseAge>=.22)
  if(a.vy< -290||releaseAge>.17&&!committed)return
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
  const speed=clamp(a.vx*side/Climb.RUN)
  const vault=p.seam?0:speed*clamp((48-d)/30)
  grip={p,x,y,side,vault,time:0,rest:p.seam?39:min(39,d+6),ox:a.x,oy:a.y,vx:a.vx}
  free=0;a.mode='hang';a.vx=a.vy=0;a.coyote=9;a.kicked=false;a.lock=0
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
  const q=clamp(g.time/(.158-.09*g.vault))
  if(q>.6){
   const prev=g.x,drive=dir*147-a.vx
   g.x=clamp(g.x+(a.vx+clamp(drive,-dt*2130,dt*2130))*dt,p.l+2,p.r-2)
   a.vx=(g.x-prev)/dt;g.y=at(p,g.x)
  }
  const target=g.x-side*11
  a.x=mix(g.ox,target,ease(q))+g.vx*.009*sin(q*PI)
  a.y=mix(g.oy,g.y+g.rest,ease(q))+sin(q*PI)*(3-2*g.vault)
  a.pose=pose('hang',q)
  if(q<.65)return
  if(down){launch=p;place.drop();grip=a.pose=null;releaseAge=9;return}
  const tapped=a.pressed<motion.buffer
  // Keep running over a shallow lip even if the jump button was
  // released on approach. A deep catch still lets the player hang.
  const over=q===1&&(a.holding||launch||dir===side&&g.vault>.35)
  if(!p.seam&&(tapped||over||dir===side&&g.time>.25)){
   g.time=0;g.ox=a.x;g.oy=a.y;g.tx=clamp(g.x+side*(10+10*g.vault),p.l+7,p.r-7)
   a.vx=0;a.pressed=9;a.mode='pull'
   place.fx('cloth',.28)
  }else if(p.seam&&tapped){
   launch=p;grip=null;a.face=dir||side
   // Pushing off a hold commits the legs. A tap gets the same spring
   // as a long press, leaving the other thumb free to steer the catch.
   a.vx=dir*(174+min(74,max(0,a.vx*dir)*.52));place.leave(675);a.cut=true
   emit('kick',g.x,g.y,{side})
  }
 }
 function pull(dt,dir){
  const g=grip
  a.face=g.side
  const q=clamp((g.time+=dt)/(.265-.106*g.vault))
  a.pose=pose('pull',q)
  const flow=dir===g.side?g.vault:0
  a.y=mix(g.oy,at(g.p,g.tx),ease(q*1.2))-3*sin(q*PI)
  a.x=mix(g.ox,g.tx,mix(ease((q-.16)/.84),q*q,flow))
  // A second, deliberate tap during the pull is a push off the lip.
  // Holding the first jump still ends with both boots on the rock.
  if(a.pressed<motion.buffer)g.spring=true
  if(q===1){
   a.vx=dir*mix(144,Climb.RUN,flow);place.land(g.p)
   a.impact=.12;grip=a.pose=null
   if(g.spring){
    place.leave(612);a.cut=!a.holding;emit('jump',a.x,a.y)
   }
  }
 }
 function after(b,dir){
  const dist=abs(a.x-WEST-239)
  Climb.rush(.12+.26*clamp(1-dist/560)+.08*wet,1200+1400*clamp(1-dist/600))
  if(a.on&&['anchor','launch','arches'].includes(a.on.name)&&a.landed>.09)place.hint('line','Hold '+b+' to catch the rope. Jump again to let go.',4400)
  if(a.on?.name==='anchor'&&a.falls&&a.landed>.3)place.hint('arc','Let the rope carry you up before you leap.',3600)
  if(a.mode==='swing'&&sling.age>1.45)place.hint('sling','Steer into the swing. Tap '+b+' to leap off.',3600)
  if(a.on&&a.landed>.1&&(a.on.name==='spray'||a.on.name==='rowan'&&a.x<1050))place.hint('spray','Where the leaves rise, hold '+b+' to ride the spray.',3900)
  if(a.on?.name==='approach'&&a.landed>.65)place.hint('curl','Follow the leaves. The mist curls back to the left.',3800)
  if(a.on?.name==='falls'&&a.landed>2.6)place.hint('run','Take a run at the gap. Jump from the very edge.',3400)
  if(a.on?.name==='base'&&a.landed>.16)place.hint('granite',`Hold ${b} to reach the pale crack above.`,3900)
  if(a.mode==='hang'&&grip.p.seam&&grip.time>.45)place.hint('hands',`Move along the crack. Press ${b} again to spring up.`,4650)
  if(a.mode==='hang'&&!grip.p.seam&&grip.time>.85)place.hint('pull',`Hold ${b} to pull up.`,3300)
  if(a.arrived&&a.on?.name==='rim'&&a.x>1548&&dir>0){place.onward();return true}
  if(a.arrived>4&&a.on?.name==='rim')place.hint('tarn','Blue Tarn is just over the rim.',3900)
 }
 function look(){
  if(a.mode==='wall')a.pose={kind:'brace',side:a.wall,x:a.x+11*a.wall,y:a.y-29,q:clamp(a.wallTime/.14)}
  return a
 }
 return {W,H,WEST,FACE,POOL,paths,ropes,spray,current,seams,camps:place.camps,lamps:place.lamps,surface:place.surface,look,press:place.press,release:place.release,enter:place.enter}
})()
