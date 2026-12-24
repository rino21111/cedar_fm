/* The Hollow of Stars. The inside of the mountain, at midnight. Nothing in
   here is solid until something shines on it, and he has a headlamp. The
   crystal it touches can be stood on, and for a breath or two after.
   One button again: press it a second time in the air and the lamp comes up.
   Let go, and he leaps along his own light, round every corner it takes.
   StarhollowScene draws all of it and never changes anything here. */
window.Starhollow=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,hypot,floor,exp,atan2,PI}=Math
 const {walk,chime,clamp,mix,ease,RUN}=Climb
 const W=1920,H=8000,MID=27,REACH=345,FAR=290,SPEED=1180,SEE=350,KEEP=2.1,HOLD=1.5,RAD=PI/180
 const wavy=(l,r,y,dip=4)=>[[l,y+5],[mix(l,r,.2),y-1],[mix(l,r,.45),y+dip*.4],[mix(l,r,.72),y-2],[r,y+5]]
 // Rock. It is there in the dark as well.
 const ledges=[[-60,520,7750],[1330,1600,7560],[1650,1990,7250],[850,1120,6340],[-60,450,4400],[930,1200,4020],[1560,1990,3620],[760,1080,2760],[960,1240,1990],[760,1020,1260],[1600,1990,650],[1440,1580,1500],
  [-60,450,5700],[1530,1990,5540],[1640,1990,5190]]
  .map(([l,r,y],i)=>walk(wavy(l,r,y),{ledge:i,y,ground:i===0}))
 const walls=[{l:-60,r:40,t:-400,b:H,slick:true},{l:1880,r:1990,t:-400,b:H,slick:true}]
 // Crystal, asleep until it is lit. The last seven only listen to the dog.
 const crystals=[
  [596,770,7712],[850,978,7638],[1100,1228,7590],
  [1340,1460,7000],[1030,1150,6790],[1270,1390,6540],
  [1270,1390,3420],[1520,1640,3200],[1210,1330,2980],
  // Two short bounds back on himself, out over the void and up again.
  [542,682,1188,1],[358,480,1102,1],[526,658,1018,1],[790,922,966,1],
  [970,1088,880,1],[1138,1264,796,1],[1400,1516,736,1],
  [1040,1150,5405],[1450,1550,5280]
 ].map(([l,r,y,dog],i)=>({i,l,r,y,x:(l+r)/2,dog:!!dog,light:0,on:0,surface:walk([[l,y+2],[(l+r)/2,y-1],[r,y+2]],{crystal:i})}))
 // Black stones, which are the other way about. Look at one and it is gone.
 const shades=[[555,704,5640],[848,968,5688],[1080,1180,5620],[1290,1420,5566],[1260,1370,5472],[1250,1350,5362]].map(([l,r,y],i)=>({i,l,r,y,x:(l+r)/2,shut:0,on:1,surface:walk([[l,y+2],[(l+r)/2,y-1],[r,y+2]],{shade:i})}))
 // Little stars. One of them stops a leap, and gives him another.
 const motes=[[640,6160],[420,5965],[620,5840],[1430,1810,64,3.2],[1620,1610,74,-3.8],[1400,5010,64,3.4],[1130,4890,76,-3.9],[860,4765,60,3.1],[620,4625],
  // A constellation above the first bridge. Missing a link drops him
  // back onto the line of gems where the lamp can catch him again.
  [816,7496],[1080,7384],[1352,7306]
 ].map(([x,y,orbit=0,time=1],i)=>({i,x,y,hx:x,hy:y,orbit,time,gone:0}))
 // Prisms. The light goes in anywhere and comes out one way.
 const prisms=[{x:660,y:4200,to:35,len:420},{x:1420,y:3850,to:90,swing:50,time:5.4,len:430},
  {x:560,y:2600,to:122,len:360},{x:369,y:2295,to:38,len:420},{x:700,y:2036,to:22,len:310},{x:1240,y:1290,to:128,swing:40,time:4.6,len:330},
  // A brief alignment of the swinging prism with this one reaches the
  // high violet step directly. On either side of it there is solid rock.
  {x:1515,y:3576,to:81,len:411,aperture:32}].map((p,i)=>({...p,i,out:p.to*RAD}))
 // Bats. They do not mind him. They mind the lamp.
 const bats=[[1478,3216],[1392,3000],[1596,1524]].map(([x,y],i)=>({i,hx:x,hy:y,x,y,stir:0,fly:0}))
 const camps=[[170,7750,1],[1500,7560,1],[1800,7250,-1],[1000,6340,-1],[230,5700,1],[1700,5540,-1],[1790,5190,-1],[230,4400,1],[1720,3620,-1],[980,2760,-1],[1100,1990,1],[940,1260,-1],[1740,650,1]]
 const SUMMIT=12,DARK=11
 // The dog, when it is his turn. `at` is which of his stones he is on.
 const pup={out:0,at:-1,x:0,y:0,face:-1,q:0,from:null,wait:0,bark:0}
 const stones=[...crystals.filter(c=>c.dog),{x:1690,y:650,last:true}]
 const lamp={x:0,y:0,angle:0,power:1,dead:0,path:[],aim:null}
 let run=null,held=0,charge=1
 const NOTES=[293.66,349.23,440,523.25,587.33,698.46,880,1046.5,1174.66]
 const note=(i,power,long,late)=>chime(NOTES[clamp(floor(i),0,NOTES.length-1)],power,long,late)
 const place=Climb.place({id:'starhollow',title:'The Hollow of Stars',W,H,paths:ledges,walls,camps,lamps:[7,11],deep:430,button:'Jump, and again in the air to raise the lamp',
  memory:'The lamp gave out in the middle of the mountain. The dog went first, and every time he barked the dark had a floor in it. Then somebody turned the stars on.',
  on:{scene:()=>window.StarhollowScene,look,reset,tick,air,modes:{aim,leap},after,fall:()=>{run=null;lamp.path=[]},land:()=>{charge=1},
   walks:()=>[...crystals.filter(c=>c.light>0),...shades.filter(c=>!c.shut)].map(c=>c.surface),
   // Give the top facet room to come into view during the run-up.
   eye:()=>pup.out?350:325+82*ease((a.x-820)/400)*ease((4150-a.y)/170)*ease((a.y-3630)/180),
   describe:()=>a.home===SUMMIT?'All of them, all at once.':pup.out?'Follow him.':'It is only there while you look at it.'}})
 const {a,surface,emit}=place
 Object.assign(a,{rim:'#a9dcff',wind:.15})
 function reset(){
  run=null;held=0;charge=1;Object.assign(lamp,{power:a.home===SUMMIT?1:1,dead:0,path:[],aim:null,angle:a.face<0?PI:0})
  Object.assign(pup,{out:0,at:-1,q:0,from:null,wait:0,bark:0})
  for(const c of crystals)c.light=c.on=0
  for(const c of shades){c.shut=0;c.on=1}
  for(const m of motes)m.gone=0
  for(const b of bats)Object.assign(b,{x:b.hx,y:b.hy,stir:0,fly:0})
 }
 const blocked=(x,y,k=14)=>walls.some(w=>x>w.l-k&&x<w.r+k&&y>w.t&&y<w.b)
 // The faint shafts and the headlamp meet exactly the same glass.
 function target(x,y,c,s,len,last){
  let hit=null,near=len+20
  for(const p of prisms){
   if(p===last)continue
   const dx=p.x-x,dy=p.y-y,u=dx*c+dy*s
   if(u>16&&u<near&&abs(dx*s-dy*c)<(p.aperture||22)){near=u;hit=p}
  }
  return hit
 }
 // Where the light goes, corner by corner
 function trace(x,y,angle,len=FAR){
  const path=[[x,y]];let last=null
  for(let n=0;n<5;n++){
   const c=cos(angle),s=-sin(angle),hit=target(x,y,c,s,len,last)
   const near=hit?(hit.x-x)*c+(hit.y-y)*s:len
   let go=0;while(go<near&&!blocked(x+c*go,y+s*go))go+=6
   if(hit&&go>=near){x=hit.x;y=hit.y;path.push([x,y]);angle=hit.out;len=hit.len;last=hit;continue}
   path.push([x+c*min(go,near),y+s*min(go,near)]);break
  }
  return path
 }
 // Something worth pointing at, near the way he is leaning. It holds on to
 // what it has found until he leans another way.
 function aimAt(want){
  let pick=null,best=.8;const kept=lamp.want===want&&lamp.aim;lamp.want=want
  const x=a.x,y=a.y-MID,look=(o,ox,oy,ease)=>{
   const d=hypot(ox-x,oy-y);if(d>REACH||d<46)return
   const off=abs(atan2(y-oy,ox-x)-want)*((o.ledge??o)===kept?.5:1);if(off*ease+d/4000<best){best=off*ease+d/4000;pick={o,x:ox,y:oy,d,angle:atan2(y-oy,ox-x)}}
  }
  for(const m of motes)if(!m.gone)look(m,m.x,m.y,.8)
  for(const p of prisms)look(p,p.x,p.y,.8)
  for(const c of crystals)if(!c.dog&&a.on!==c.surface)look(c,c.x,c.y-MID-13,1)
  for(const q of ledges)if(a.on!==q)look({surface:q,ledge:q},clamp(x,q.l+36,min(q.r-36,W-70)),q.y-MID-13,1.15)
  return pick
 }
 const reaches=(x,y,angle,len,wide,px,py)=>{const dx=px-x,dy=y-py,d=hypot(dx,dy);if(d>len)return false;let k=atan2(dy,dx)-angle;k-=Math.round(k/(PI*2))*PI*2;return abs(k)<wide+10/max(d,20)}
 const beside=(px,py,[x0,y0],[x1,y1],r)=>{const dx=x1-x0,dy=y1-y0,u=clamp(((px-x0)*dx+(py-y0)*dy)/(dx*dx+dy*dy||1));return hypot(px-x0-dx*u,py-y0-dy*u)<r}
 // Is any of this in the light
 function lit(points,r=36){
  if(lamp.power<.4)return false
  const up=a.mode==='aim'||a.mode==='leap'
  return points.some(([x,y])=>up?lamp.path.some((p,i)=>i&&beside(x,y,lamp.path[i-1],p,r)):reaches(lamp.x,lamp.y,lamp.angle,SEE,.2,x,y))
 }
 // A black stone minds only what is pointed straight at it, from a way off
 function glare(c){
  if(lamp.power<.4)return false
  if(a.mode==='aim'||a.mode==='leap')return lit([[c.x,c.y]],24)
  return hypot(c.x-lamp.x,c.y-lamp.y)>84&&reaches(lamp.x,lamp.y,lamp.angle,SEE,.17,c.x,c.y)
 }
 function tick(dt){
  lamp.dead=max(0,lamp.dead-dt)
  const dark=pup.out&&!a.arrived,want=dark||lamp.dead?0:1
  lamp.power+=(want-lamp.power)*(1-exp(-dt*(want?5:14)))
  lamp.x=a.x+a.face*8;lamp.y=a.y-38
  for(const p of prisms)if(p.swing){
   p.out=(p.to+p.swing*sin(a.clock/p.time*PI*2))*RAD
   p.next=target(p.x,p.y,cos(p.out),-sin(p.out),p.len,p)
  }
  if(a.mode!=='aim'&&a.mode!=='leap'){
   const tilt=a.mode==='ground'?.06:clamp(-a.vy/900,-.35,.5),goal=a.face>0?tilt:PI-tilt
   lamp.angle+=(goal-lamp.angle)*(1-exp(-dt*16));lamp.path=[];lamp.aim=null
  }
  for(const c of crystals){
   const was=c.light
   // Keep the last pawprint under his boots as the dog goes ahead.
   // Taking time to see where he landed is safe. Leaving starts the fade.
   if(c.dog&&pup.out&&a.on===c.surface)c.light=KEEP
   else if(!c.dog&&lit([[c.l+8,c.y],[c.x,c.y],[c.r-8,c.y]]))c.light=KEEP
   else c.light=max(0,c.light-dt)
   if(!was&&c.light){note(c.i%5+2,.34,1.4);emit('lit',c.x,c.y,{i:c.i})}
   if(was&&!c.light)emit('out',c.x,c.y,{i:c.i})
   c.on+=((c.light>0)-c.on)*(1-exp(-dt*(c.light?16:7)))
   if(!c.light&&a.mode==='ground'&&a.on===c.surface){place.drop();a.air=.05}
  }
  for(const c of shades){
   const was=c.shut
   if(glare(c))c.shut=.08
   else c.shut=max(0,c.shut-dt)
   if(!was&&c.shut)emit('hush',c.x,c.y,{i:c.i})
   if(was&&!c.shut){note(c.i%3,.4,1.1);emit('back',c.x,c.y,{i:c.i})}
   c.on+=((c.shut?0:1)-c.on)*(1-exp(-dt*(c.shut?20:26)))
   if(c.shut&&a.mode==='ground'&&a.on===c.surface){place.drop();a.air=.05}
  }
  for(const m of motes){m.gone=max(0,m.gone-dt);if(m.orbit){const q=a.clock/m.time*PI*2;m.x=m.hx+cos(q)*m.orbit;m.y=m.hy+sin(q)*m.orbit}}
  for(const b of bats)swarm(b,dt)
  if(a.home===DARK&&!a.arrived&&(a.mode==='ground'?a.x<890:a.mode==='air')&&!pup.out&&a.clock>.3){
   pup.out=.001;Object.assign(pup,{x:a.x-a.face*8,y:a.y-20,at:-1,wait:1.5,face:-1});lamp.path=[];if(a.mode==='aim')a.mode='air';emit('dark',a.x,a.y);place.fx('peg',.5);note(0,.5,3)
  }
  if(pup.out)lead(dt)
 }
 function swarm(b,dt){
  if(b.fly){
   b.fly+=dt
   const dx=a.x-b.x,dy=a.y-MID-b.y,d=hypot(dx,dy)||1,v=b.fly<2.6?min(360,120+b.fly*260):420
   if(b.fly<2.6){b.x+=dx/d*v*dt;b.y+=dy/d*v*dt}else{b.x+=(b.hx-b.x)*(1-exp(-dt*3));b.y+=(b.hy-b.y)*(1-exp(-dt*3));if(b.fly>4.6)Object.assign(b,{fly:0,stir:0,x:b.hx,y:b.hy})}
   if(b.fly<2.6&&d<30&&a.mode!=='tug'&&!lamp.dead){
    lamp.dead=1.5;lamp.power=0;run=null;lamp.path=[];Object.assign(a,{mode:'air',on:null,vx:clamp(dx,-1,1)*260,vy:-120,cut:true,air:.2,lock:.3,shake:.4})
    for(const c of crystals)if(!c.dog)c.light=min(c.light,.45)
    emit('swat',a.x,a.y-MID);place.fx('step',.8);b.fly=2.6
   }
   return
  }
  const seen=a.mode==='aim'&&lit([[b.hx,b.hy]],30)
  b.stir=clamp(b.stir+(seen?dt/.6:-dt))
  if(b.stir>=1){b.fly=.001;emit('bats',b.x,b.y);place.fx('cloth',.8)}
 }
 // He is off, and he knows where the floor is.
 function lead(dt){
  pup.out+=dt;pup.bark=max(0,pup.bark-dt)
  if(pup.from){
   pup.q+=dt/.5;const s=stones[pup.at],u=min(1,pup.q);pup.x=mix(pup.from[0],s.x,u);pup.y=mix(pup.from[1],s.y,u)-sin(u*PI)*62
   if(u>=1){pup.from=null;pup.y=s.y;pup.wait=0;speak()}
   return
  }
  const here=pup.at<0?null:stones[pup.at]
  if(!here){pup.x=a.x-a.face*8;pup.y=a.y-20}
  pup.wait-=dt
  if(here&&!here.last){here.light=max(here.light,1.9);if(pup.wait<=0)speak()}
  const caught=pup.at<0?pup.wait<=0&&a.mode==='ground':here.last?false:a.mode==='ground'&&a.on===here.surface
  if(caught){const s=stones[pup.at+1];pup.from=[pup.x,pup.y];pup.at++;pup.q=0;pup.face=s.x<pup.x?-1:1;emit('hop',pup.x,pup.y)}
  else if(here)pup.face=a.x<pup.x?-1:1
 }
 function speak(){
  pup.wait=1.7;pup.bark=.32;const s=stones[pup.at];if(!s.last)s.light=max(s.light,KEEP)
  emit('bark',pup.x,pup.y-16);place.fx('yip',.5);note(3+pup.at%5,.5,2.2,.05)
 }
 function air(dt,dir){
  if(!charge||pup.out||lamp.dead||a.pressed>.1||a.air<.1||!a.holding)return false
  // Nearly down: that press was for the next jump.
  if(a.vy>0&&surface(a.x,a.y,a.y+44)!=null)return false
  charge=0;held=0;a.pressed=9;a.mode='aim';a.spin=0;lamp.lean=dir;lamp.angle=a.face>0?.5:PI-.5
  lamp.want=lamp.aim=null;emit('raise',a.x,a.y);place.fx('cloth',.3);note(1,.3,1.6)
  return true
 }
 const far=to=>!to?FAR:to.o.surface?to.d:max(FAR,to.d+26)
 // The lamp is up and the world waits. Leaning turns it, and it likes to point at things.
 function aim(dt,dir){
  // Release on the last glint and keep the line that was actually shown.
  // The swinging face may have turned past it by the next physics step.
  if(!a.holding&&held>=.07&&lamp.aim?.swing&&lamp.path[1]?.[0]===lamp.aim.x&&lamp.path[1][1]===lamp.aim.y)return fire(false)
  held+=dt;a.air+=dt
  a.vx*=exp(-dt*9);a.vy+=(26-a.vy)*(1-exp(-dt*13));a.x=clamp(a.x+a.vx*dt,54,W-54);a.y+=a.vy*dt
  const want=dir?dir>0?.56:PI-.56:a.face>0?1.08:PI-1.08,to=aimAt(want)
  lamp.aim=to?to.o.ledge??to.o:null;lamp.angle+=((to?.angle??want)-lamp.angle)*(1-exp(-dt*22))
  const x=a.x,y=a.y-MID
  lamp.path=trace(x,y,lamp.angle,far(to))
  if(a.holding&&held<HOLD||held<.07)return
  // Off he goes, all the way along it
  if(to){lamp.angle=to.angle;lamp.path=trace(x,y,to.angle,far(to))}
  fire(!!to?.o.surface)
 }
 function fire(soft){
  const path=lamp.path,[[x,y]]=path,parts=path.slice(1).map((p,i)=>hypot(p[0]-path[i][0],p[1]-path[i][1]))
  // A refracted landing on crystal takes the same short step down as
  // a direct one, even if the player keeps holding the original direction.
  const [endX,endY]=path[path.length-1]
  const glass=path.length>2&&crystals.some(c=>!c.dog&&endX>=c.l&&endX<=c.r&&c.y-endY>=MID&&c.y-endY<36)
  run={path,parts,all:parts.reduce((n,m)=>n+m,0),q:0,seg:0,soft:glass||soft};a.mode='leap'
  emit('leap',x,y,{path});place.fx('cloth',.7);note(4,.6,1.6);note(6,.35,1.8,.07)
 }
 function leap(dt){
  const r=run;r.q+=SPEED*dt;a.air+=dt
  let q=min(r.q,r.all),i=0;while(i<r.parts.length-1&&q>r.parts[i]){q-=r.parts[i];i++}
  const [x0,y0]=r.path[i],[x1,y1]=r.path[i+1],u=q/(r.parts[i]||1),cx=(x1-x0)/(r.parts[i]||1),cy=(y1-y0)/(r.parts[i]||1)
  if(i!==r.seg){r.seg=i;emit('bend',x0,y0);note(7,.5,1.8);a.shake=max(a.shake,.15)}
  a.x=x0+(x1-x0)*u;a.y=y0+(y1-y0)*u+MID;a.vx=cx*SPEED;a.vy=cy*SPEED;if(abs(cx)>.1)a.face=cx>0?1:-1
  for(const m of motes)if(!m.gone&&hypot(m.x-a.x,m.y-a.y+MID)<(m.orbit?50:28)){
   m.gone=3;charge=1;Object.assign(a,{mode:'air',x:m.x,y:m.y+MID,vx:cx*110,vy:-330,cut:true,air:.2,pressed:9});run=null;emit('mote',m.x,m.y);note(5+m.i%3,.7,2);return
  }
  if(r.q<r.all)return
  const k=r.soft?.1:.36
  Object.assign(a,{mode:'air',vx:cx*SPEED*k,vy:r.soft?-60:min(cy*SPEED*k,120),cut:true,air:.2,pressed:9});run=null
 }
 function after(b){
  const {hint}=place
  if(a.home===0&&a.clock>1)hint('lamp','There is crystal in here, but only while the light is on it.',6500)
  if(a.home===1)hint('leap',`Press ${b} again in the air and hold it: the lamp comes up. Let go, and you go with the light.`,7500)
  if(a.home===2)hint('keep','They stay for a moment after you look away. Not much longer.',5600)
  if(a.home===3)hint('mote','The little stars catch you, and you can leap again from there.',6000)
  if(a.home===4)hint('shade','Black stones. They are only there when the light is not on them. Jump anyway.',7000)
  if(a.home===5)hint('both','One kind wants the lamp and the other cannot bear it.',6000)
  if(a.home===6)hint('wheel','These stars go round. Take them as they come.',5600)
  if(a.home===7)hint('prism','That one bends the light. You bend with it.',5600)
  if(a.home===8)hint('bats','Bats. Do not keep the light on them.',5200)
  if(a.home===9)hint('ride','Three of them, one after another. Somebody has been playing in here.',5600)
  if(pup.out>.4&&!a.arrived)hint('dark','The lamp is out.',2400)
  if(pup.out>2.6&&!a.arrived)hint('pup','He has jumped out of the pack. He can hear where the floor is. Go where he goes.',6500)
  if(a.arrived>6)hint('on','Cold air from the saddle. A little snow on his nose.',6000)
  if(a.arrived>2.5&&a.mode==='ground'&&a.x>=1862){place.onward();return true}
 }
 function look(){return Object.assign(a,{lamp,pup,held,charge})}
 return {W,H,REACH,ledges,walls,crystals,shades,motes,prisms,bats,camps:place.camps,lamps:place.lamps,paths:ledges,stones,surface,look,press:place.press,release:place.release,enter:place.enter}
})()
