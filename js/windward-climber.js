/* The climber: the same man as everywhere else in the game, drawn small
   enough to read at a glance. His head, jacket and hands and the pup in his
   pack are cut from the game's own paintings by tools/climber-art.py.
   A common skeleton keeps boots, rope, pack and lamp in one frame. */
window.WindwardClimber=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,sign,ceil}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const TAU=PI*2,INK='#160d10'
 // Keep boots in contact with the terrain. The pelvis moves inside the
 // stride and takes the impact, without scaling the face or the pack.
 const REST={y:0,hip:0,lean:0,hx:0,hy:0,nod:0,ax:3.4,ay:0,bx:-3.4,by:0,cx:-.4,cy:-9.6,dx:5.4,dy:-10,wide:0,turn:0}
 let now={...REST},turn=1,still=0,blink=0,braking=false,grit=[],airborneBits=[]
 const springs={hem:[0,0,150,13],rise:[0,0,170,13],ears:[0,0,210,12]}
 const at=n=>springs[n][0]
 function begin(){
  now={...REST};turn=1;still=0;blink=1;grit=[];airborneBits=[];braking=false
  for(const n in springs)springs[n][0]=springs[n][1]=0
  window.ClimberPup?.begin();piece()
 }
 function grounded(o,a,t){
  const run=clamp(abs(a.vx)/275),brake=a.skid||0
  const give=a.heavy?.44:.24,hit=(a.impact||0)*clamp(1-a.landed/give),dip=hit*(.58+.8*sin(PI*clamp(a.landed/give/.63)))
  if(run>.06){
   // Touch down at the forward limit, follow through under the hip,
   // then kick the heel up before bringing the knee through.
   const p=a.stride*TAU*1.25,s=sin(p),c=cos(p),reach=8.6*run
   o.ax=mix(3.4,s*8.6,run);o.bx=-o.ax
   o.ay=-max(0,c)*(5.2-2*s)*run;o.by=-max(0,-c)*(5.2+2*s)*run
   o.hip=(1.4-2.7*c*c)*run
   o.lean=.21*run;o.hy=-.5*run;o.nod=.03*run
   o.cx=1.4-s*reach;o.cy=-12.5-run*(1+s*s*4-s*2)
   o.dx=5+s*reach;o.dy=-12.8-run*(1+s*s*4+s*2)
  }else{
   o.hy=sin(t*2.3)*.52
   if(still>3.5){const look=ease((still-3.5)*2);o.nod=-.21*look;o.hx=-.6*look}
  }
  if(brake){
   const dir=a.skidDir*a.face
   o.lean=mix(o.lean,-.31*dir,brake);o.hip+=brake*2.55;o.nod-=.12*brake
   o.ax=mix(o.ax,dir*9.8,brake);o.bx=mix(o.bx,-dir*6,brake)
   o.ay*=1-brake;o.by*=1-brake
   o.cx=mix(o.cx,dir*10,brake);o.cy=mix(o.cy,-16,brake)
   o.dx=mix(o.dx,-dir*8,brake);o.dy=mix(o.dy,-19,brake)
  }
  o.hip+=3.45*dip;o.lean+=.21*dip;o.nod+=.28*dip;o.hy+=1.2*dip
  o.cx=mix(o.cx,-6,dip);o.cy=mix(o.cy,-10,dip)
  o.dx=mix(o.dx,11,dip);o.dy=mix(o.dy,-10,dip)
  o.ax=mix(o.ax,6.3,dip);o.bx=mix(o.bx,-5.8,dip)
  o.ay*=1-dip;o.by*=1-dip
 }
 function airborne(o,a,t,calm){
  const up=clamp(-a.vy/475),down=clamp(a.vy/475),fall=ease((a.vy-355)/325)
  const launch=a.launch||0,kick=a.kick||0,drive=max(launch,kick)
  const reach=clamp(abs(a.vx)/285),float=1-up-down,scramble=calm?0:sin(t*19)*fall
  // The first few frames push off the planted boot. Release the trailing
  // foot, hang at the apex, reach for the ground, then windmill on a drop.
  o.lean=(.2*up+.1*float-.13*down)*reach+.18*kick
  o.nod=-.32*up-.08*float+.22*down+.08*scramble;o.hy=-up+.8*down
  o.hip=drive*(drive*4-1.6)
  o.ax=4.4+3.5*up+3*down;o.ay=-6.6-2.5*up+5.8*down-2*scramble
  o.bx=-5.8-3*up-2*kick+1.7*fall;o.by=-4.4+5.8*launch-4.6*kick-2*down+2*scramble
  o.cx=-9-3*float-3*kick;o.cy=-14+2*up-6*down+5*scramble
  o.dx=12+3*up;o.dy=-20-4*up-2*down-5*scramble
  o.wide=.3*float+.7*down
  if(a.mode==='aim'){o.nod=-.42;o.cx=6;o.cy=-28;o.ax=6;o.ay=-10}
  if(a.mode==='leap'){o.lean=.34;o.cx=16;o.cy=-23;o.ax=-4;o.bx=-9}
 }
 function target(a,t,calm){
  const o={...REST}
  if(a.mode==='ground')grounded(o,a,t)
  else if(a.mode==='swing'||a.mode==='drift'){
   // Hanging, he is all hands and dangling boots.
   const hang=a.mode==='swing',l=hang?a.line.a:a,ang=hang?atan2(a.x-l.x,a.y-60-l.y):0
   const v=hang?clamp((a.vx*cos(ang)-a.vy*sin(ang))*a.face/520,-1,1):clamp(a.vx/215,-1,1)*a.face
   o.y=-13;o.turn=hang?-ang*.92*a.face:-v*.2;o.nod=-.16
   o.cx=4;o.cy=-48;o.dx=-1;o.dy=-46
   o.ax=2+v*(hang?7:-5)+sin(t*3)*.8;o.ay=1-abs(v)*3;o.bx=-3+v*(hang?5:-6)-sin(t*3)*.8;o.by=2.4-abs(v)*2
  }else if(a.mode==='ride'){
   // The water has the parka, and he is standing on it.
   const up=(a.fall?.flow??-1)<0?1:-1,v=clamp(a.vx/235,-1,1)*a.face,s=sin(t*9)
   o.turn=v*.26*a.face;o.wide=1;o.nod=-.24*up;o.hy=-1*up;o.lean=.05
   o.cx=-10;o.cy=-17-up*2+s*.8;o.dx=12;o.dy=-17-up*2-s*.8
   o.ax=5+s*.7;o.ay=-3;o.bx=-4;o.by=-1-s*.7
  }else if(a.mode==='wall'){
   // Face the rock, catch with two hands and sink into bent knees.
   const sink=ease((a.wallTime||0)/.18),slide=clamp(a.vy/90)
   o.lean=-.23+.06*sink;o.hx=-.35;o.nod=-.31;o.hip=sink*1.4
   o.cx=7;o.cy=-20-3*sink;o.dx=9;o.dy=-28-2*slide
   o.ax=5;o.ay=-6-4*sink;o.bx=4.4;o.by=-1.3-2*slide
  }else if(a.mode==='mantle'){
   const m=a.mantle,q=m.q,pull=sin(q*PI)
   // Plant on the lip as it passes the chest, then step onto it.
   const lip=clamp(m.a.t-a.y,-32,-5)
   o.cx=clamp((m.x-a.x)*m.side+12,0,12);o.cy=lip;o.dx=o.cx+2;o.dy=lip+1
   o.lean=.34*pull;o.nod=.16*pull;o.ax=5+4*pull;o.ay=-10*pull;o.bx=-5;o.by=-2*pull
  }else if(a.mode==='tug'){o.turn=-.3;o.wide=.7;o.nod=.2;o.ax=5;o.ay=-4;o.bx=1;o.by=-2;o.cx=8;o.cy=-19;o.dx=9;o.dy=-15}
  else if(a.spin){o.turn=ease(a.spin)*TAU;o.hy=7;o.hx=1;o.nod=.3;o.ax=5;o.ay=-10;o.bx=-1;o.by=-11;o.cx=6;o.cy=-10;o.dx=7;o.dy=-11}
  else airborne(o,a,t,calm)
  return o
 }
 // Kick up a few motes of the local rim colour on a hard stop. Their
 // origin stays on the ground when he changes direction or leaves it.
 function scuff(dt,s,a){
  if(s.calm){grit=[];return}
  for(const p of grit){p.t+=dt;p.x+=p.v*dt;p.y+=p.u*dt;p.u+=dt*390}
  if(grit.length&&grit[0].t>.22)grit=grit.filter(p=>p.t<.22)
  if(a.skid&&!braking&&a.mode==='ground'){
   for(let i=0;i<5;i++)grit.push({x:a.x+a.skidDir*(4+i),y:a.y-1,v:a.skidDir*(30+i*13),u:-25-((i*13)%31),t:0})
  }
  braking=!!a.skid
 }
 function advance(dt,s,a){
  const t=a.clock
  still=a.mode==='ground'&&abs(a.vx)<10?still+dt:0
  const o=target(a,t,s.calm)
  // Flip the whole silhouette together. A hard turn is expressed by the
  // planted heel and the head following through, never by changing width.
  turn=a.face
  scuff(dt,s,a)
  const pup=window.ClimberPup?.advance(dt,s,a)
  if(pup&&a.mode==='ground'){
   const {rub,watch,look}=pup
   // He follows the pup's gaze, then leans back for a scratch under
   // the chin. Leave the supporting feet and the steering alone.
   o.nod=mix(o.nod,.38*look,watch*.85)
   if(rub){
    o.lean-=.09*rub;o.nod+=.24*rub;o.hy+=1.1*rub
    o.cx=mix(o.cx,-12+sin(t*15)*1.2,rub)
    o.cy=mix(o.cy,-18+sin(t*16)*.75,rub)
   }
  }
  const gust=s.calm?0:a.crosswind||0
  if(gust&&a.mode==='ground'){
   // Keep both boots planted and lean toward the oncoming gust.
   o.lean+=turn*gust*.16;o.hip+=gust*1.7;o.nod+=gust*.22
  }
  const k=1-exp(-dt*(a.mode==='ground'?46:a.mode==='swing'||a.mode==='drift'?16:32))
  for(const n in o)if(n!=='turn')now[n]+=(o[n]-now[n])*k
  // Pose interpolation must never pull the last grounded sole off the rock.
  if(a.mode==='ground'){
   const slip=max(now.ay,now.by);now.ay-=slip;now.by-=slip
  }
  if(a.spin)now.turn=o.turn
  else{if(abs(now.turn)>PI)now.turn-=sign(now.turn)*TAU;now.turn+=(o.turn-now.turn)*(1-exp(-dt*16))}
  const air=a.mode==='air'||a.mode==='tug',fast=clamp(a.vx*a.face/285,-1.2,1.4)
  const want={hem:clamp(-fast*(a.mode==='ground'?8.5:7)+(s.calm?0:sin(t*2.1)*.7)-gust*turn*(6+sin(t*24)),-12,12),
   rise:a.mode==='ride'?(a.fall?.flow??-1)<0?-9:7:air?clamp(a.vy/420,-.55,1)*11:a.mode==='wall'?clamp(a.vy/90)*5:-abs(fast)*2.4,
   ears:clamp(a.vy/420,-1,1)-abs(fast)*.25}
  // Small steps, so a slow frame cannot wind the springs up
  const all=min(dt,.1),n0=max(1,ceil(all*120)),h=all/n0
  for(const n in springs){const q=springs[n];for(let i=0;i<n0;i++){q[1]+=((want[n]-q[0])*q[2]-q[1]*q[3])*h;q[0]+=q[1]*h}}
  blink=(blink+dt)%3.7
  weather(dt,s,a,pup)
 }
 // Leave wet fur and breath behind in world space. The gust that moves
 // the climber also draws the breath away, except in the lee of a rock.
 function weather(dt,s,a,pup){
  const ice=s.room==='windward',gust=a.crosswind||0
  if(s.calm||a.mode==='tug'){airborneBits.length=0;return}
  for(let i=airborneBits.length-1;i>=0;i--){
   const p=airborneBits[i]
   p.age+=dt
   if(p.age>=p.life){airborneBits.splice(i,1);continue}
   if(p.drop)p.vy+=540*dt
   else p.vx+=(-gust*162-p.vx)*dt*2.2
   p.x+=p.vx*dt;p.y+=p.vy*dt
  }
  if(pup?.flick){
   const at=world(a,-15,-22)
   for(let i=0;i<4;i++)airborneBits.push({...at,drop:true,age:0,life:.26+.03*i,
    vx:pup.flick*turn*(40+i*22)+a.vx*.72,vy:-112+i*27})
  }
  if(!ice||a.mode!=='ground'||abs(a.vx)>24)return
  for(const dog of [false,true]){
   const period=dog?1.82:2.8,age=(a.clock+(dog?.96:.1))%period
   if(age>=dt||dog&&pup?.forward)continue
   const h=headAt(),at=dog?world(a,-18,-20):world(a,h.x+9,h.y-4)
   for(let i=0;i<4;i++)airborneBits.push({...at,age:0,life:.54+i*.07,small:dog,
    vx:turn*(dog?-1:1)*(22+13*i),vy:-11-(i*5%9)})
  }
 }
 function traces(g){
  for(const p of airborneBits){
   const q=p.age/p.life
   if(p.drop){
    g.globalAlpha=.9*(1-q*q);g.fillStyle='#c6f9ff'
    g.fillRect(p.x,p.y,1.7,2.1)
   }else{
    const r=(1+q*9)*(p.small?.64:1)
    g.globalAlpha=.24*clamp(q*10)*(1-q)**1.4;g.fillStyle='#e2fbff'
    g.beginPath();g.ellipse(p.x,p.y,r*1.4,r,0,0,TAU);g.fill()
   }
  }
  g.globalAlpha=1
 }
 // ---- from his own frame out to the room. He turns about his middle.
 const PIVOT=-21
 function world(a,x,y){
  x*=turn;y+=now.y
  const r=now.turn*(turn<0?-1:1),dy=y-PIVOT-now.y
  return {x:a.x+x*cos(r)-dy*sin(r),y:a.y+PIVOT+now.y+x*sin(r)+dy*cos(r)}
 }
 const headAt=()=>({x:.6+now.hx+sin(now.lean)*15,y:-23+now.hy+now.hip})
 const neck=a=>{const h=headAt();return world(a,h.x-2,h.y)}
 const headAngle=()=>now.nod+now.lean*.25
 const lamp=a=>{
  const h=headAt(),r=headAngle()
  return {...world(a,h.x+9.6*cos(r)+12.4*sin(r),h.y+9.6*sin(r)-12.4*cos(r)),angle:r+now.turn}
 }
 const hand=a=>world(a,now.cx,now.cy)
 let sheet,pen,rim,rimPen
 const R=8/3,BOX=132
 function paint(g,s,a,night){
  if(!sheet){
   sheet=document.createElement('canvas');sheet.width=sheet.height=BOX*R;pen=sheet.getContext('2d')
   rim=document.createElement('canvas');rim.width=rim.height=BOX*R;rimPen=rim.getContext('2d')
  }
  const b=pen
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,sheet.width,sheet.height)
  b.setTransform(R,0,0,R,BOX/2*R,BOX/2*R)
  b.rotate(now.turn*(turn<0?-1:1));b.scale(turn,1);b.translate(0,-PIVOT)
  figure(b,a,night)
  // A line of light along his back, whatever way he is turned
  const e=rimPen
  e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='copy';e.drawImage(sheet,0,0)
  e.globalCompositeOperation='destination-out';e.drawImage(sheet,2.4,3)
  e.globalCompositeOperation='source-in';e.fillStyle=a.rim??(night>.5?'#a9e6ff':'#ffd9a0');e.fillRect(0,0,rim.width,rim.height)
  b.setTransform(1,0,0,1,0,0)
  b.globalAlpha=.4;b.globalCompositeOperation='source-atop';b.drawImage(rim,0,0)
  b.globalCompositeOperation='source-over';b.globalAlpha=1
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  for(const p of grit){
   g.save();g.globalAlpha*=.82*clamp(1-p.t/.22);g.fillStyle=a.rim??'#ffe0ae'
   g.fillRect(p.x,p.y,2.6,1.5);g.restore()
  }
  if(airborneBits.length)traces(g)
  g.drawImage(sheet,a.x-BOX/2,a.y-BOX/2+PIVOT+now.y,BOX,BOX);g.restore()
 }
 // ---- the pieces: where each is on the sheet, and where its joint is
 const PART={head:[2,2,154,145,80.3,114.8],torso:[160,2,92,100,47.0,86.5],fist:[256,2,108,74,27,37],open:[368,2,120,74,27,37],boot:[492,2,86,76,30.6,62.4]}
 let art=null
 function piece(){
  if(!art&&typeof Image!=='undefined'){art=new Image();art.src=window.asset?.('climber.webp')??'assets/climber.webp'}
  return art?.complete&&art.naturalWidth?art:null
 }
 const put=(b,n,sx,sy=sx)=>{const [x,y,w,h,jx,jy]=PART[n];b.drawImage(art,x,y,w,h,-jx*sx,-jy*sy,w*sx,h*sy)}
 const line=(b,w,c,...p)=>{b.lineCap=b.lineJoin='round';b.strokeStyle=c;b.lineWidth=w;b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.stroke()}
 function leg(b,x,y,hip,far){
  const base=now.hip-11,bend=clamp((now.hip-y+1.1)/6)
  const k=[mix(hip,x,.5)+1.25+bend*3.2,mix(base,y-5,.45)-bend*1.6],top=[hip,base],foot=[x-.6,y-6]
  line(b,6.6,INK,top,k,foot);line(b,4.6,far?'#c5825a':'#f5b27c',k,foot)
  line(b,8.6,INK,top,k);line(b,6.6,far?'#6d5732':'#9a7e4b',top,k)
  if(!far)line(b,1.6,'#b89a62',[hip+1,base+.5],[k[0]+1.2,k[1]])
  // The heel comes up behind him and the toe comes up in front
  b.save();b.translate(x,y);b.rotate(clamp(-(x-hip)*.055,-.4,.55)*clamp(-y/3+.15))
  put(b,'boot',.15);if(far){b.globalAlpha=.32;dim(b,'boot',.15);b.globalAlpha=1}
  b.restore()
 }
 // The far arm and boot are in his shade.
 let shade
 function dim(b,n,sx,sy){
  if(!shade){shade=document.createElement('canvas');shade.width=art.naturalWidth;shade.height=art.naturalHeight;const q=shade.getContext('2d');q.drawImage(art,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#1b1230';q.fillRect(0,0,shade.width,shade.height)}
  const keep=art;art=shade;put(b,n,sx,sy);art=keep
 }
 // Keep the painted sleeves and hands at fixed size. Bend the elbow
 // underneath the arm on the forward swing, behind it on the backswing.
 function arm(b,x,y,far){
  const sx=(far?3.6:-1.2)+now.lean*8,sy=-17.6+now.hip
  const dx=x-sx,dy=y-sy,len=hypot(dx,dy),angle=atan2(dy,dx)
  const open=y<-14||x>10||now.wide>.4,n=open?'open':'fist'
  const [X,Y,W,H,jx,jy]=PART[n],k=.18,joint=open?52:50,hand=open?70:54
  // Fold the upper arm on the drive forward. In an overhead reach both
  // segments straighten and the grip stays on the swinging line.
  const fold=clamp((13-len)/5)*clamp((dy+9)/6)
  const upper=angle+fold*clamp((dx+5)/7)*.98
  const radius=(joint-jx)*k,ex=cos(upper)*radius,ey=sin(upper)*radius
  const lower=atan2(dy-ey,dx-ex),fore=max(.55,hypot(dx-ex,dy-ey)-(W-31-hand)*k)
  b.save();b.translate(sx,sy)
  const go=im=>{
   const cy=-jy*k,h=H*k
   b.save();b.translate(ex,ey);b.rotate(lower)
   b.drawImage(im,X+joint,Y,hand-joint,H,-1,cy,fore+1.15,h)
   b.drawImage(im,X+hand,Y,W-hand,H,fore,cy,(W-hand)*k,h)
   b.restore()
   b.save();b.rotate(upper);b.drawImage(im,X,Y,joint,H,-jx*k,cy,joint*k,h);b.restore()
  }
  go(art);if(far){if(!shade)dim(b,n,0);b.globalAlpha=.32;go(shade)}
  b.restore()
 }
 // The jacket hangs from his shoulders. Below them it follows late.
 function jacket(b){
  const [X,Y,W,H,jx,jy]=PART.torso,hem=at('hem'),rise=max(-3,at('rise'))
  const kx=.2,ky=.172,N=12,spread=now.wide*.2+max(0,rise)*.014
  b.save();b.translate(0,-9.6+now.hip);b.transform(1,0,-now.lean,1,0,0)
  for(let i=0;i<N;i++){
   const u=(i+.5)/N,d=clamp((u-.3)/.7)**1.6,w=kx*(1+spread*d),y0=i*H/N,lift=1-max(0,rise)*.018
   b.drawImage(art,X,Y+y0,W,min(H/N+1,H-y0),-jx*w+hem*.5*d,(y0-jy)*ky*lift-(1-lift)*8,W*w,(H/N+1)*ky*lift)
  }
  b.restore()
 }
 function figure(b,a,night){
  if(!piece())return
  b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high'
  const h=headAt(),high=now.cy<-32&&!now.overhead
  b.save()
  arm(b,now.dx,now.dy,true);leg(b,now.bx,now.by,-1.9,true);leg(b,now.ax,now.ay,2,false)
  window.ClimberPup?.paint(b,h,a,art,at('ears'),now.lean)
  if(high)arm(b,now.cx,now.cy,false)
  jacket(b)
  // A reaching sleeve crosses the chest, with the cheek in front of it.
  if(now.overhead)arm(b,now.cx,now.cy,false)
  head(b,h,night)
  if(!high&&!now.overhead)arm(b,now.cx,now.cy,false)
  b.restore()
 }
 function head(b,h,night){
  const k=.214
  b.save();b.translate(h.x,h.y);b.rotate(headAngle())
  put(b,'head',k)
  if(blink<.12){const x=27*k,y=-30*k;b.fillStyle='#f5b27c';b.fillRect(x-7*k,y-9*k,14*k,18*k);line(b,.9,INK,[x-5*k,y+3*k],[x+5*k,y+3*k])}
  // The lamp only comes out for the dark on the ice.
  if(night>.35){b.globalAlpha=clamp((night-.35)*4);line(b,2.4,INK,[-13,-11],[-2,-13.6],[9.2,-12.4]);line(b,1.1,'#d6493a',[-13,-11],[-2,-13.6],[9.2,-12.4]);for(const [r,c] of [[3.4,INK],[2.2,'#fff3c0']]){b.fillStyle=c;b.beginPath();b.arc(9.6,-12.4,r,0,TAU);b.fill()}}
  b.restore()
 }
 // A fixed handhold sets the joints for this draw only. Keep the walking
 // and jumping springs running underneath it so release is immediate.
 function paintPose(g,a,pose){
  const saved=now
  now=pose
  try{paint(g,null,a,0)}finally{now=saved}
 }
 return {begin,advance,paint,paintPose,lamp,hand,neck,get now(){return now}}
})()
