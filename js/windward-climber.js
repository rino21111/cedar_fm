/* The climber for the Alpine Start. One figure, solved from the hips out.
   Every pose is a handful of numbers, and the figure is always on its way
   from one pose to the next, so weight carries through a landing or a swing.
   The scarf, the line and the pup's ears are real strings of points. */
window.WindwardClimber=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,sqrt,atan2,exp,sign}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const TAU=PI*2,THIGH=12.6,SHIN=13.2,UPPER=10.6,FORE=10.4,TORSO=16.5
 const INK='#0a0f22'
 // hx hy lean head | near foot x y tilt | far foot | near hand x y | far hand
 // Hands are measured from the shoulders, feet from the ground under him.
 const REST={hx:0,hy:-24.6,lean:.03,head:0,ax:4,ay:0,at:0,bx:-4,by:0,bt:0,cx:3,cy:15,dx:-3,dy:15,turn:0,crouch:0}
 let now={...REST},turn=1,scarf=[],ears=[0,0],still=0,dip=0,dipV=0,hit=false,blink=0
 function begin(){now={...REST};scarf=[];dip=dipV=0}
 const foot=(phase)=>{
  // One boot of the run. A short, hard stance, then heel up and through.
  const u=((phase%1)+1)%1,stand=.34
  if(u<stand){const q=u/stand;return {x:mix(15,-16,q),y:0,t:mix(-.22,.5,q*q)}}
  const q=(u-stand)/(1-stand)
  return {x:mix(-16,15,ease(q))-sin(q*PI)*3,y:-(max(0,sin(q*PI))**.8)*13-sin(q*TAU)*3.5*(q<.5?1:.2),t:mix(1.25,-.22,ease(q*1.25))}
 }
 function target(a,t){
  const o={...REST},speed=clamp(abs(a.vx)/285,0,1.4)
  if(a.mode==='ground'){
   if(speed>.12){
    const p=a.stride,n=foot(p),f=foot(p+.5),s=sin(p*TAU),run=clamp(speed*1.2)
    o.ax=n.x*mix(.6,1,run);o.ay=n.y*run;o.at=n.t;o.bx=f.x*mix(.6,1,run);o.by=f.y*run;o.bt=f.t
    o.hy=-23.4-cos(p*2*TAU-.9)*1.7*run;o.hx=1.5;o.lean=.1+.17*run+cos(p*2*TAU)*.03
    const c=cos(p*TAU-.4)
    o.cx=1-c*11*run;o.cy=9.5-max(0,-c)*7;o.dx=1+c*11*run;o.dy=9.5-max(0,c)*7;o.head=-.1
   }else{
    const b=sin(t*2.1)
    o.hy+=b*.35;o.cy+=b*.5;o.dy+=b*.5;o.head=sin(t*.43)*.06-.05
    if(still>3.5){o.head-=.22;o.lean=-.02}
   }
  }else if(a.mode==='swing'){
   const l=a.line.a,ang=atan2(a.x-l.x,a.y-60-l.y)
   const v=clamp((a.vx*cos(ang)-a.vy*sin(ang))*a.face/520,-1,1)
   o.turn=-ang*.92*a.face
   o.hy=-27;o.hx=-v*4;o.lean=-.06-v*.16;o.head=-.42
   o.cx=4.5;o.cy=-20.5;o.dx=1;o.dy=-17.5
   // Legs lead into the swing and trail out of it.
   o.ax=-3+v*13;o.ay=-7-max(0,v)*8;o.at=.5-v*.5;o.bx=-7+v*6;o.by=-2-max(0,v)*3;o.bt=.8-v*.3
  }else if(a.mode==='drift'){
   // Both hands on the stem, and the rest of him forgets it weighs anything.
   const lean=clamp(a.vx/215,-1,1)*a.face,sway=sin(t*3.1)
   o.turn=-lean*.2*a.face
   o.hy=-26.5;o.hx=-lean*3;o.lean=-.05-lean*.1;o.head=-.38
   o.cx=3.6;o.cy=-20.6;o.dx=.4;o.dy=-19
   o.ax=3-lean*7+sway*1.6;o.ay=-4-abs(lean)*4;o.at=.35+lean*.3;o.bx=-3-lean*10-sway*1.8;o.by=-1-lean*6;o.bt=.7+lean*.25
  }else if(a.mode==='ride'){
   // Stood up in the water with his arms out, leaning on it.
   const lean=clamp(a.vx/235,-1,1)*a.face,sway=sin(t*5.2),up=(a.fall?.flow??-1)<0?1:-.5
   o.turn=lean*.26*a.face
   o.hy=-24;o.hx=-1-lean*2;o.lean=.06+lean*.12;o.head=-.42*up
   o.cx=13;o.cy=-7*up+sway*1.8;o.dx=-12;o.dy=-5*up-sway*1.8
   o.ax=8+sway;o.ay=-5-up*2;o.at=.42;o.bx=-8;o.by=-1+sway;o.bt=.72
  }else if(a.mode==='wall'){
   o.hx=-5.5;o.hy=-25;o.lean=.13;o.head=-.35
   const slide=clamp(a.vy/90)
   o.cx=9.5;o.cy=-17.5+slide*3;o.dx=12;o.dy=-6
   o.ax=8.5;o.ay=-15;o.at=-1.15;o.bx=6.5;o.by=-3;o.bt=-.85
  }else if(a.mode==='mantle'){
   const q=a.mantle.q,over=a.mantle.a.t-a.y
   if(q<.45){o.hx=-3;o.hy=-25;o.lean=.16;o.head=-.3;o.cx=11;o.cy=-17+q*26;o.dx=12;o.dy=-14+q*24;o.ax=5;o.ay=-12*q*2;o.at=.4;o.bx=-3;o.by=0;o.bt=.9}
   else{o.hx=-1;o.hy=-17;o.lean=.62;o.head=-.5;o.cx=9;o.cy=15;o.dx=4;o.dy=16;o.ax=8;o.ay=-3;o.at=0;o.bx=-12;o.by=1;o.bt=1.1}
  }else if(a.mode==='tug'){
   o.hy=-24;o.lean=-.35;o.head=.3;o.cx=9;o.cy=-9;o.dx=8;o.dy=-3;o.ax=8;o.ay=-7;o.at=-.4;o.bx=2;o.by=-2;o.bt=.2
   o.turn=-.35
  }else{
   const up=clamp(-a.vy/480),down=clamp(a.vy/430),drift=clamp(abs(a.vx)/300)
   if(a.spin){
    // Knees in, chin down, all the way round.
    o.hy=-24;o.lean=.75;o.head=.35;o.cx=8;o.cy=11;o.dx=7;o.dy=12;o.ax=8;o.ay=-15;o.at=.2;o.bx=5;o.by=-13;o.bt=.5
    o.turn=ease(a.spin)*TAU
   }else{
    o.hy=-25.5;o.lean=mix(.16,-.04,down)*mix(.4,1,drift);o.head=-.25*up+.12*down
    o.ax=mix(mix(9,7,up),11,down);o.ay=mix(-10-7*up,-4,down);o.at=mix(.25,-.12,down)
    o.bx=mix(mix(-8,-9,up),-9,down);o.by=mix(-7+6*up,-7,down);o.bt=mix(.9+.25*up,.55,down)
    o.cx=mix(11,15,down)-up*4;o.cy=mix(2-20*up,-9,down);o.dx=mix(-9,-12,down);o.dy=mix(7,-4,down)
   }
  }
  return o
 }
 function advance(dt,s,a){
  const t=a.clock,o=target(a,t)
  still=a.mode==='ground'&&abs(a.vx)<10?still+dt:0
  turn+=(a.face-turn)*(1-exp(-dt*(a.mode==='ground'?20:26)))
  const rate=a.mode==='ground'?(abs(a.vx)>40?34:15):a.mode==='swing'||a.mode==='drift'||a.mode==='ride'?11:a.mode==='mantle'?24:a.spin?24:15
  const k=1-exp(-dt*rate)
  for(const n in o)if(n!=='turn')now[n]+=(o[n]-now[n])*k
  if(a.spin)now.turn=o.turn
  else{
   if(abs(now.turn)>PI)now.turn-=sign(now.turn)*TAU
   now.turn+=(o.turn-now.turn)*(1-exp(-dt*14))
  }
  // Knees take the landing, then give it back.
  const down=a.mode==='ground'&&a.landed<.2
  if(down&&!hit)dipV+=34+a.impact*92
  hit=down
  // Small steps, so a slow frame cannot wind the springs up
  const n0=max(1,Math.ceil(min(dt,.1)*120)),h=min(dt,.1)/n0
  for(let i=0;i<n0;i++){
   dipV+=(-dip*330-dipV*24)*h;dip+=dipV*h
   ears[1]+=(-ears[0]*190-ears[1]*9+clamp(a.vy*2.1+abs(a.vx)*.25,-900,1500)*.05)*h*3;ears[0]=clamp(ears[0]+ears[1]*h*3,-1.5,1)
  }
  // The scarf, from the back of the neck
  const n=neck(a),wind=s.calm?0:(-46-34*sin(t*1.9)-22*sin(t*5.3))*(a.wind??1)
  if(!scarf.length)for(let i=0;i<13;i++)scarf.push({x:n.x-i*2*a.face,y:n.y+i*2,px:n.x-i*2*a.face,py:n.y+i*2})
  if(hypot(scarf[1].x-n.x,scarf[1].y-n.y)>90){scarf=[];return}
  scarf[0].x=n.x;scarf[0].y=n.y
  for(let i=1;i<scarf.length;i++){
   const q=scarf[i],vx=(q.x-q.px)*.9,vy=(q.y-q.py)*.9
   q.px=q.x;q.py=q.y
   q.x+=vx+(wind*2.4+sin(t*6.3-i*.8)*130)*dt*dt*3
   q.y+=vy+(150+sin(t*8.6-i*.85)*1500*(a.wind??1))*dt*dt*1.5
  }
  for(let r=0;r<4;r++)for(let i=1;i<scarf.length;i++){
   const p=scarf[i-1],q=scarf[i],dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy)||1,e=(d-3.3)/d
   if(i===1){q.x-=dx*e;q.y-=dy*e}else{p.x+=dx*e*.5;p.y+=dy*e*.5;q.x-=dx*e*.5;q.y-=dy*e*.5}
  }
  blink=(blink+dt)%3.7
 }
 // From his own frame out to the room
 const PIVOT=-32,LIFT=3.6
 function world(a,x,y){
  x*=turn;y+=dip*.0
  const r=now.turn*(turn<0?-1:1),dy=y-PIVOT
  return {x:a.x+x*cos(r)-dy*sin(r),y:a.y+PIVOT+x*sin(r)+dy*cos(r)}
 }
 function frame(){
  const hip={x:now.hx,y:now.hy-LIFT+dip},q=now.lean
  const chest={x:hip.x+sin(q)*TORSO,y:hip.y-cos(q)*TORSO}
  return {hip,chest,q}
 }
 function neck(a){const f=frame();return world(a,f.chest.x-3.5,f.chest.y-1.5)}
 const lamp=a=>{const f=frame(),h=now.head+now.lean*.4;return {...world(a,f.chest.x+3+cos(h)*8.5,f.chest.y-11+sin(h)*6),angle:h}}
 // The knee goes forward, the elbow goes back.
 function joint(a,b,l1,l2,side){
  let dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.01
  const m=(l1+l2)*.997
  if(d>m){b={x:a.x+dx/d*m,y:a.y+dy/d*m};dx=b.x-a.x;dy=b.y-a.y;d=m}
  d=max(d,abs(l1-l2)+.2)
  const u=(l1*l1-l2*l2+d*d)/(2*d),h=sqrt(max(0,l1*l1-u*u))
  return {k:{x:a.x+dx/d*u-dy/d*h*side,y:a.y+dy/d*u+dx/d*h*side},b}
 }
 function taper(g,a,b,w0,w1,fill){
  const dx=b.x-a.x,dy=b.y-a.y,q=atan2(dy,dx)
  g.beginPath();g.arc(a.x,a.y,w0,q+PI/2,q-PI/2);g.arc(b.x,b.y,w1,q-PI/2,q+PI/2);g.closePath()
  g.fillStyle=fill;g.fill()
 }
 function limb(g,a,k,b,w,c,ink=1){
  if(ink){taper(g,a,k,w[0]+.9,w[1]+.9,INK);taper(g,k,b,w[1]+.9,w[2]+.9,INK)}
  taper(g,a,k,w[0],w[1],c[0]);taper(g,k,b,w[1],w[2],c[1])
 }
 function boot(g,p,tilt,far){
  g.save();g.translate(p.x,p.y);g.rotate(tilt)
  const shape=()=>{g.beginPath();g.moveTo(-3.6,-6.2);g.lineTo(2.2,-6.2);g.quadraticCurveTo(2.7,-3.4,6,-2.7);g.quadraticCurveTo(7.6,-2,7.3,0);g.lineTo(-3.9,0);g.closePath()}
  shape();g.strokeStyle=INK;g.lineWidth=1.8;g.lineJoin='round';g.stroke()
  g.fillStyle=far?'#5a2b1c':'#a04c25';g.fill()
  g.fillStyle=far?'#1a1220':'#2b1a20';g.fillRect(-4,-1.1,11.4,1.5)
  // Crampon points
  for(const x of [-2.6,.6,3.8,6.6])g.fillRect(x,.2,.9,1.2)
  if(!far){g.fillStyle='#e5894a';g.fillRect(-2.6,-5.7,1,3);g.fillStyle='#f3d9ae';g.fillRect(-3.7,-7.3,6,1.5)}
  g.restore()
 }
 let sheet,pen,rim,rimPen,pup
 const R=8/3,BOX=132
 function puppy(){
  // His own face, off the same drawing as everywhere else in the game.
  const c=document.createElement('canvas');c.width=300;c.height=300
  const g=c.getContext('2d');g.scale(5,5);g.imageSmoothingEnabled=false
  Sprites.dog(g,30,52,{dir:'right',pose:'sit',t:0})
  return c
 }
 function paint(g,s,a,night){
  if(!sheet){
   sheet=document.createElement('canvas');sheet.width=sheet.height=BOX*R;pen=sheet.getContext('2d')
   rim=document.createElement('canvas');rim.width=rim.height=BOX*R;rimPen=rim.getContext('2d')
   pup=puppy()
  }
  ribbon(g,a)
  const b=pen
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,sheet.width,sheet.height)
  b.setTransform(R,0,0,R,BOX/2*R,(BOX/2-PIVOT)*R)
  b.translate(0,PIVOT);b.rotate(now.turn*(turn<0?-1:1));b.translate(0,-PIVOT)
  b.scale(abs(turn)<.25?.25*(sign(turn)||1):turn,1)
  body(b,a)
  // Cold light along his back, whatever way he is turned
  const e=rimPen
  e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='copy';e.drawImage(sheet,0,0)
  e.globalCompositeOperation='destination-out';e.drawImage(sheet,2.6,3.2)
  e.globalCompositeOperation='source-in';e.fillStyle=a.rim??(night>.5?'#a9e6ff':'#ffd9a0');e.fillRect(0,0,rim.width,rim.height)
  b.setTransform(1,0,0,1,0,0)
  b.globalAlpha=.8;b.globalCompositeOperation='source-atop';b.drawImage(rim,0,0)
  b.globalCompositeOperation='source-over';b.globalAlpha=1
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(sheet,a.x-BOX/2,a.y-BOX/2+PIVOT,BOX,BOX)
  g.restore()
 }
 function body(b,a){
  const {hip,chest,q}=frame()
  const sh={x:chest.x-.6,y:chest.y+3},hp={x:hip.x-.4,y:hip.y}
  const A=joint(hp,{x:now.ax,y:now.ay-5},THIGH,SHIN,-1),B=joint({x:hp.x-1,y:hp.y},{x:now.bx,y:now.by-5},THIGH,SHIN,-1)
  const reach=(x,y,side)=>joint({x:sh.x+side,y:sh.y},{x:sh.x+side+x,y:sh.y+y},UPPER,FORE,1)
  const C=reach(now.cx,now.cy,-.5),D=reach(now.dx,now.dy,1.6)
  // Far side first
  limb(b,{x:sh.x+1.6,y:sh.y},D.k,D.b,[3,2.6,2],['#1c3130','#1c3130'])
  b.fillStyle=INK;b.beginPath();b.arc(D.b.x,D.b.y,2.9,0,TAU);b.fill();b.fillStyle='#7b2a20';b.beginPath();b.arc(D.b.x,D.b.y,2.1,0,TAU);b.fill()
  limb(b,{x:hp.x-1,y:hp.y},B.k,B.b,[4,3,2.3],['#272338','#1f1c30']);boot(b,{x:B.b.x,y:B.b.y+5},now.bt,true)
  // ---- pack, with a passenger
  b.save();b.translate(chest.x-2,chest.y);b.rotate(q)
  const pack=(x,c)=>{b.beginPath();b.roundRect(-14.6-x,.6-x,11.6+x*2,16.6+x*2,3.6+x);b.fillStyle=c;b.fill()}
  pack(.9,INK);pack(0,'#a8512a')
  b.fillStyle='#d67d3d';b.beginPath();b.roundRect(-14.6,.6,11.6,5.4,2.6);b.fill()
  b.fillStyle='#6f2f1f';b.fillRect(-14.6,12.6,11.6,1.4);b.fillStyle='#f0c375';b.fillRect(-10.4,5,2.4,2)
  // A coil of the line
  b.strokeStyle='#ffe3b0';b.lineWidth=1.1;for(const r of [2.5,3.7]){b.beginPath();b.ellipse(-12.6,10,r*.62,r,.1,0,TAU);b.stroke()}
  b.restore()
  // ---- near leg, jacket, head, near arm
  limb(b,hp,A.k,A.b,[4.5,3.4,2.6],['#3f3a55','#343049']);boot(b,{x:A.b.x,y:A.b.y+5},now.at,false)
  b.save();b.translate(hip.x,hip.y);b.rotate(q)
  const coat=()=>{b.beginPath();b.moveTo(-5.8,3.4);b.quadraticCurveTo(-7,-6,-5.8,-15.2);b.quadraticCurveTo(-1,-19.2,4.2,-16);b.quadraticCurveTo(6.8,-8,5.6,3.6);b.quadraticCurveTo(0,5.4,-5.8,3.4);b.closePath()}
  coat();b.strokeStyle=INK;b.lineWidth=1.8;b.stroke();b.fillStyle='#2f6a50';b.fill()
  b.save();coat();b.clip()
  b.fillStyle='#234f42';b.fillRect(-8,-20,6,26);b.fillStyle='#4d9569';b.fillRect(2.6,-16,1.5,18)
  b.fillStyle='#1c3b34';b.fillRect(-8,.6,18,1.2)
  b.fillStyle='#8e4424';b.beginPath();b.moveTo(-4.6,-18);b.lineTo(-1.8,-18);b.lineTo(1.4,-6);b.lineTo(-6,-2.6);b.lineTo(-6,-5);b.lineTo(-1.3,-7.4);b.closePath();b.fill()
  b.restore();b.restore()
  head(b,chest,a)
  // Over his shoulder, chin on the lid, one eye on the way up
  b.save();b.translate(chest.x,chest.y);b.rotate(q);b.translate(-14,-1-ears[0]*1.4);b.rotate(-.1+ears[0]*.12)
  b.beginPath();b.rect(-16,-24,32,26.5);b.clip();b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high'
  b.drawImage(pup,-15.5,-15.5,31,31);b.restore()
  limb(b,{x:sh.x-.5,y:sh.y},C.k,C.b,[3.5,3,2.4],['#3b7d5a','#357253'])
  b.fillStyle=INK;b.beginPath();b.arc(C.b.x,C.b.y,3.3,0,TAU);b.fill();b.fillStyle='#d8482a';b.beginPath();b.arc(C.b.x,C.b.y,2.4,0,TAU);b.fill()
 }
 // Hood, curls, beard, lamp
 const CURLS=[[-5.6,-5,3.6],[-6.6,-9.4,3.6],[-5,-13.4,3.8],[-1,-16,4],[3.4,-15.6,3.6],[6.6,-13,2.9],[-3,-9.6,5],[1,-12,4.6]]
 function head(b,chest,a){
  b.save();b.translate(chest.x+.4,chest.y);b.rotate(now.head+now.lean*.4)
  b.fillStyle=INK;b.beginPath();b.ellipse(-2,-1,7.3,4.5,.15,0,TAU);b.fill()
  b.fillStyle='#e2a63e';b.beginPath();b.ellipse(-2,-1,6.4,3.6,.15,0,TAU);b.fill()
  b.fillStyle='#ffd47a';b.beginPath();b.ellipse(-1.6,-2.2,5,1.5,.15,0,TAU);b.fill()
  const face=()=>{b.beginPath();b.moveTo(-3,-13);b.quadraticCurveTo(5.6,-14.4,6.8,-10.4);b.lineTo(8.5,-7.4);b.quadraticCurveTo(8.2,-6.3,7,-6.3);b.quadraticCurveTo(7.2,-2.2,3,-1.5);b.quadraticCurveTo(-2.4,-1.4,-4,-5);b.closePath()}
  b.fillStyle=INK;for(const [x,y,r] of CURLS){b.beginPath();b.arc(x,y,r+.95,0,TAU);b.fill()}
  face();b.strokeStyle=INK;b.lineWidth=1.8;b.stroke();b.fillStyle='#eda673';b.fill()
  b.save();face();b.clip()
  b.fillStyle='#8a4a2c';b.beginPath();b.moveTo(-4,-7.5);b.quadraticCurveTo(-1,-5.2,2.4,-5);b.quadraticCurveTo(5.4,-5.2,8,-5.4);b.lineTo(8,0);b.lineTo(-5,0);b.closePath();b.fill()
  b.fillStyle='#ffc793';b.fillRect(4.6,-9.2,3,1.8);b.restore()
  b.fillStyle='#1a1020';if(blink>.12)b.fillRect(4.1,-9.4,1.5,2.3);else b.fillRect(3.9,-8.2,1.9,.7)
  b.fillRect(3.4,-11,3,.9)
  for(const [i,[x,y,r]] of CURLS.entries()){b.fillStyle=i>5?'#7a3d24':'#5e2c1d';b.beginPath();b.arc(x,y,r,0,TAU);b.fill()}
  b.strokeStyle='#a65c33';b.lineWidth=1
  for(const [x,y,r] of CURLS){b.beginPath();b.arc(x,y,r*.6,-2.6,-.9);b.stroke()}
  // Lamp on its band
  b.strokeStyle='#1b2036';b.lineWidth=2;b.beginPath();b.moveTo(-9,-9.6);b.quadraticCurveTo(-1,-12.4,7,-12);b.stroke()
  b.fillStyle=INK;b.beginPath();b.roundRect(5.4,-14.4,4.6,4.6,1.3);b.fill();b.fillStyle='#fff3c4';b.beginPath();b.roundRect(7.4,-13.7,2.1,3.2,.8);b.fill()
  b.restore()
 }
 function ribbon(g,a){
  if(scarf.length<3)return
  for(const [w,c] of [[6.8,INK],[5,'#c5301f'],[1.7,'#ff7a45']]){
   g.strokeStyle=c;g.lineCap='round';g.lineJoin='round'
   for(let i=1;i<scarf.length;i++){
    const p=scarf[i-1],q=scarf[i];g.lineWidth=w*(1-.045*i)
    g.beginPath();g.moveTo(p.x,p.y-(w<2?1.1:0));g.lineTo(q.x,q.y-(w<2?1.1:0));g.stroke()
   }
  }
 }
 const hand=a=>{const f=frame(),x=f.chest.x-1.1+now.cx,y=f.chest.y+3+now.cy;return world(a,x,y)}
 return {begin,advance,paint,lamp,hand,neck,get now(){return now}}
})()
