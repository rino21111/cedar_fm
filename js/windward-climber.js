/* The climber, small enough to read at a glance: a head of curls, a beard,
   a big red parka and a long scarf, with the pup riding in his pack.
   There is a handful of poses and he snaps from one to the next. Weight is
   carried by the parka and scarf, always a moment behind him, and by how he
   squashes when he lands and stretches when he leaves the ground. */
window.WindwardClimber=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,sign,ceil}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const TAU=PI*2,INK='#0b0d1e'
 // y lifts all of him, lean tips him from the feet, hx hy move the head.
 // a and b are the boots, near and far. c and d are hands, drawn only when
 // he is using them: `grip` is how much of them there is to see.
 const REST={y:0,lean:0,hx:0,hy:0,nod:0,ax:3.4,ay:0,bx:-3.4,by:0,cx:8,cy:-16,dx:8,dy:-16,grip:0,wide:0,turn:0}
 let now={...REST},turn=1,still=0,hit=false,blink=0
 // Springs: how squashed he is, where the hem has got to, the pup's ears
 const springs={dip:[0,0,420,26],hem:[0,0,150,13],rise:[0,0,170,13],ears:[0,0,210,12]}
 const at=n=>springs[n][0]
 function begin(){now={...REST};for(const n in springs)springs[n][0]=springs[n][1]=0;hit=false}
 function target(a,t){
  const o={...REST},run=clamp(abs(a.vx)/250)
  if(a.mode==='ground'){
   if(run>.12){
    // Short legs, quick feet
    const p=a.stride*TAU*1.25,s=sin(p),c=cos(p)
    o.ax=s*7.4*run;o.ay=-max(0,c)*6*run;o.bx=-s*7.4*run;o.by=-max(0,-c)*6*run
    o.y=-abs(c)*2.6*run;o.lean=.2*run;o.hx=1.6*run;o.hy=abs(s)*.9;o.nod=.04
   }else{
    o.hy=sin(t*2.3)*.55
    if(still>3.5){o.nod=-.2;o.hx=-.6}
   }
  }else if(a.mode==='swing'||a.mode==='drift'){
   // Hanging, he is all hands and dangling boots.
   const hang=a.mode==='swing',l=hang?a.line.a:a,ang=hang?atan2(a.x-l.x,a.y-60-l.y):0
   const v=hang?clamp((a.vx*cos(ang)-a.vy*sin(ang))*a.face/520,-1,1):clamp(a.vx/215,-1,1)*a.face
   o.y=-17;o.turn=hang?-ang*.92*a.face:-v*.2;o.nod=-.16;o.grip=1
   o.cx=4;o.cy=-45;o.dx=-1;o.dy=-43
   o.ax=2+v*(hang?7:-5)+sin(t*3)*.8;o.ay=1-abs(v)*3;o.bx=-3+v*(hang?5:-6)-sin(t*3)*.8;o.by=2.4-abs(v)*2
  }else if(a.mode==='ride'){
   // The water has the parka, and he is standing on it.
   const up=(a.fall?.flow??-1)<0?1:-1,v=clamp(a.vx/235,-1,1)*a.face,s=sin(t*9)
   o.turn=v*.26*a.face;o.wide=1;o.nod=-.24*up;o.hy=-1*up;o.lean=.05
   o.ax=5+s*.7;o.ay=-3;o.bx=-4;o.by=-1-s*.7
  }else if(a.mode==='wall'){
   o.lean=-.1;o.hx=2.4;o.nod=-.22;o.grip=1;o.cx=11;o.cy=-27+clamp(a.vy/90)*3;o.dx=11;o.dy=-19
   o.ax=8.6;o.ay=-7;o.bx=7.4;o.by=-1
  }else if(a.mode==='mantle'){
   const q=a.mantle.q;o.grip=1-ease(q*1.4-.3);o.cx=11;o.cy=-26+q*30;o.dx=12;o.dy=-24+q*28
   o.lean=mix(-.05,.42,q);o.ax=mix(4,8,q);o.ay=mix(-2,-6,q);o.bx=-3;o.by=q*2
  }else if(a.mode==='tug'){o.turn=-.3;o.wide=.7;o.nod=.2;o.ax=5;o.ay=-4;o.bx=1;o.by=-2}
  else if(a.spin){o.turn=ease(a.spin)*TAU;o.hy=7;o.hx=1;o.nod=.3;o.ax=5;o.ay=-10;o.bx=-1;o.by=-11}
  else{
   const up=clamp(-a.vy/420),down=clamp(a.vy/420),go=clamp(abs(a.vx)/285)
   o.lean=mix(.16*up,-.04*down,down)*go;o.nod=-.2*up+.16*down;o.hy=-1.4*up;o.wide=down*.55
   o.ax=mix(5,6,down);o.ay=mix(-7,-2.5,down);o.bx=mix(-5,-4,down);o.by=mix(1.5,-5.5,down)
  }
  return o
 }
 function advance(dt,s,a){
  const t=a.clock,o=target(a,t)
  still=a.mode==='ground'&&abs(a.vx)<10?still+dt:0
  // He turns round in a frame or two. The scarf takes longer.
  turn+=(a.face-turn)*(1-exp(-dt*44))
  const k=1-exp(-dt*(a.mode==='ground'?46:a.mode==='swing'||a.mode==='drift'?16:32))
  for(const n in o)if(n!=='turn')now[n]+=(o[n]-now[n])*k
  if(a.spin)now.turn=o.turn
  else{if(abs(now.turn)>PI)now.turn-=sign(now.turn)*TAU;now.turn+=(o.turn-now.turn)*(1-exp(-dt*16))}
  const down=a.mode==='ground'&&a.landed<.2
  if(down&&!hit)springs.dip[1]+=3+a.impact*5.5
  hit=down
  const air=a.mode==='air'||a.mode==='tug',fast=clamp(a.vx*a.face/285,-1.2,1.4)
  const want={dip:air&&!a.spin?-clamp(abs(a.vy)/760)*.13:0,
   hem:-fast*(a.mode==='ground'?8.5:7)+(s.calm?0:sin(t*2.1)*.7*(a.wind??1)),
   rise:a.mode==='ride'?(a.fall?.flow??-1)<0?-9:7:air?clamp(a.vy/420,-.55,1)*11:a.mode==='wall'?clamp(a.vy/90)*5:-abs(fast)*2.4,
   ears:clamp(a.vy/420,-1,1)-abs(fast)*.25}
  // Small steps, so a slow frame cannot wind the springs up
  const all=min(dt,.1),n0=max(1,ceil(all*120)),h=all/n0
  for(const n in springs){const q=springs[n];for(let i=0;i<n0;i++){q[1]+=((want[n]-q[0])*q[2]-q[1]*q[3])*h;q[0]+=q[1]*h}}
  blink=(blink+dt)%3.7
 }
 // ---- from his own frame out to the room. He turns about his middle.
 const PIVOT=-21
 function world(a,x,y){
  x*=turn;y+=now.y
  const r=now.turn*(turn<0?-1:1),dy=y-PIVOT-now.y
  return {x:a.x+x*cos(r)-dy*sin(r),y:a.y+PIVOT+now.y+x*sin(r)+dy*cos(r)}
 }
 const headAt=()=>({x:1.5+now.hx+sin(now.lean)*27,y:-28.5+now.hy+max(0,at('dip'))*22})
 const neck=a=>{const h=headAt();return world(a,h.x-3,h.y+8)}
 const lamp=a=>{const h=headAt();return {...world(a,h.x+8.6,h.y-7.4),angle:now.nod+now.lean*.4}}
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
  b.rotate(now.turn*(turn<0?-1:1));b.scale(abs(turn)<.3?.3*(sign(turn)||1):turn,1);b.translate(0,-PIVOT)
  figure(b,a)
  // A line of light along his back, whatever way he is turned
  const e=rimPen
  e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='copy';e.drawImage(sheet,0,0)
  e.globalCompositeOperation='destination-out';e.drawImage(sheet,2.4,3)
  e.globalCompositeOperation='source-in';e.fillStyle=a.rim??(night>.5?'#a9e6ff':'#ffd9a0');e.fillRect(0,0,rim.width,rim.height)
  b.setTransform(1,0,0,1,0,0)
  b.globalAlpha=.55;b.globalCompositeOperation='source-atop';b.drawImage(rim,0,0)
  b.globalCompositeOperation='source-over';b.globalAlpha=1
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(sheet,a.x-BOX/2,a.y-BOX/2+PIVOT+now.y,BOX,BOX);g.restore()
 }
 const shape=(b,path,fill,w=2.6)=>{path();b.lineJoin='round';b.strokeStyle=INK;b.lineWidth=w;b.stroke();b.fillStyle=fill;b.fill()}
 const dot=(b,x,y,r,fill,ry=r,q=0)=>{b.fillStyle=fill;b.beginPath();b.ellipse(x,y,r,ry,q,0,TAU);b.fill()}
 function boot(b,x,y,hip,far){
  b.strokeStyle=INK;b.lineCap='round';b.lineWidth=5.4;b.beginPath();b.moveTo(hip,-10);b.quadraticCurveTo((x+hip)/2+1.4,(y-10)/2-1,x,y-3);b.stroke()
  shape(b,()=>{b.beginPath();b.moveTo(x-2.7,y-5);b.lineTo(x+1.8,y-5);b.quadraticCurveTo(x+5.4,y-3.8,x+5.2,y-.6);b.lineTo(x-2.9,y-.6);b.closePath()},far?'#4a2a34':'#7a4436',2.2)
 }
 function arm(b,x,y,far){
  if(now.grip<.08)return
  b.save();b.globalAlpha=clamp(now.grip*1.6);b.lineCap='round'
  const sx=far?4:1,sy=-19+max(0,at('dip'))*14
  for(const [w,c] of [[6,INK],[3.4,far?'#8a2a35':'#d8482f']]){b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.moveTo(sx,sy);b.lineTo(x,y);b.stroke()}
  dot(b,x,y,3.4,INK);dot(b,x,y,2.2,'#ffe9c4');b.restore()
 }
 function figure(b,a){
  const dip=at('dip'),sq=1-dip*.9,fat=1+dip*.7,hem=at('hem'),rise=at('rise'),wide=now.wide,h=headAt()
  b.save();b.scale(clamp(fat,.86,1.3),1)
  arm(b,now.dx,now.dy,true);boot(b,now.bx,now.by,-2,true)
  boot(b,now.ax,now.ay,2,false)
  scarf(b,h,hem,rise)
  // ---- the parka. Shoulders stay with him, the hem swings after.
  b.save();b.transform(1,0,-now.lean,clamp(sq,.6,1.16),0,0)
  const spread=wide*3.5+max(0,rise)*.22,B={x:-9.4+hem*.85-spread,y:min(-6,-7.4-rise*.62)},E={x:9.4+hem*.24+spread*.7,y:min(-6,-7.4-rise*.36)}
  const mx=(B.x+E.x)/2,my=(B.y+E.y)/2
  const coat=()=>{b.beginPath();b.moveTo(4.8,-22);b.bezierCurveTo(9.4,-19,E.x+1.6,-12,E.x,E.y);b.quadraticCurveTo(mx,my+3.4,B.x,B.y);b.bezierCurveTo(B.x-1.6,-12,-9,-19,-4.8,-22);b.closePath()}
  shape(b,coat,'#d8482f',2.8);b.save();coat();b.clip()
  // One shadow, one light
  b.fillStyle='#a22f38';b.beginPath();b.moveTo(-3,-24);b.quadraticCurveTo(-4+hem*.1,-14,mx-4,2);b.lineTo(-40,2);b.lineTo(-40,-26);b.closePath();b.fill()
  b.strokeStyle='#ff8d52';b.lineWidth=1.7;b.beginPath();b.moveTo(5,-21);b.bezierCurveTo(8,-18,E.x-.4,-12,E.x-1.6,E.y);b.stroke()
  b.restore()
  // One bright band round the hem
  b.lineCap='round';for(const [w,c] of [[5,INK],[2.5,'#f2a93f']]){b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.moveTo(E.x-.6,E.y);b.quadraticCurveTo(mx,my+3.4,B.x+.6,B.y);b.stroke()}
  b.restore()
  const high=now.cy<-32
  if(high)arm(b,now.cx,now.cy,false)
  pup(b,h,a)
  head(b,h)
  if(!high)arm(b,now.cx,now.cy,false)
  b.restore()
 }
 // Two ears and a nose, keeping an eye on where they have been
 function pup(b,h,a){
  const f=at('ears')
  b.save();b.translate(h.x-13.4,h.y+12+max(0,at('dip'))*4);b.rotate(now.lean*.7)
  shape(b,()=>{b.beginPath();b.roundRect(-4.6,-6,9.6,10.6,3.2)},'#3f7a5a',2.6)
  b.fillStyle='#2b5747';b.fillRect(-4.6,.4,9.6,1.5);b.restore()
  b.save();b.translate(h.x-14,h.y+2.6+(a.mode==='ground'?max(0,at('dip'))*4:0));b.rotate(now.lean*.4);b.scale(-1,1)
  const ear=(x,far)=>{b.save();b.translate(x,-4.4);b.rotate((far?-.25:.2)-f*.8);shape(b,()=>{b.beginPath();b.ellipse(far?1:-1,3.4,2.3,4.4,far?-.2:.25,0,TAU)},far?'#a8622f':'#8a4a27',2);b.restore()}
  shape(b,()=>{b.beginPath();b.ellipse(0,0,6.2,5.7,0,0,TAU)},'#f0b56a',2.4)
  dot(b,2.8,2,3.5,'#fff0d2',2.6)
  ear(-1.4,false);dot(b,5.4,.9,1.25,INK,1)
  if(blink>.12)dot(b,1.7,-1.3,1,INK,1.35);else{b.fillStyle=INK;b.fillRect(.7,-1.2,2,.8)}
  b.restore()
 }
 // The loose end of it, streaming out behind
 function scarf(b,h,hem,rise){
  const x=h.x-2,y=h.y+8.4,ex=x-14+hem*2,ey=y+11-rise*1.9-abs(hem)*.75,ripple=sin((blink+3.7)*9)*1.5
  const cx=mix(x,ex,.5),cy=mix(y,ey,.3)-3
  shape(b,()=>{b.beginPath();b.moveTo(x,y-2.4);b.quadraticCurveTo(cx,cy-2.4+ripple,ex,ey-3.4);b.lineTo(ex+3,ey);b.lineTo(ex+.6,ey+3.2);b.quadraticCurveTo(cx,cy+3.6+ripple,x,y+2.4);b.closePath()},'#f2a93f',2.4)
 }
 const CURLS=[[-8.2,2.2,4],[-9.2,-3.4,4.2],[-6.4,-8.2,4.3],[-1,-10.4,4.5],[4.4,-9.2,4]]
 function head(b,h){
  b.save();b.translate(h.x,h.y);b.rotate(now.nod+now.lean*.25)
  // The scarf, twice round
  shape(b,()=>{b.beginPath();b.ellipse(-1.2,8.4,7.4,3,-.05,0,TAU)},'#f2a93f',2.4)
  b.fillStyle=INK;for(const [x,y,r] of CURLS){b.beginPath();b.arc(x,y,r+1.3,0,TAU);b.fill()}
  shape(b,()=>{b.beginPath();b.ellipse(0,-.6,10.6,9.8,0,0,TAU)},'#5f2f22',2.6)
  for(const [x,y,r] of CURLS)dot(b,x,y,r,'#5f2f22')
  b.strokeStyle='#a45c35';b.lineWidth=1.5;b.lineCap='round'
  for(const [x,y,r] of CURLS.slice(1)){b.beginPath();b.arc(x,y,r*.6,-2.5,-.9);b.stroke()}
  // A round warm face with a nose, and a beard as curly as the rest of him
  const face=()=>{b.beginPath();b.ellipse(4.6,.4,6.6,6.6,0,0,TAU)}
  face();b.fillStyle='#f3b27d';b.fill()
  b.fillStyle='#8c4a2c'
  for(const [x,y,q] of [[-1.4,4.6,2.7],[1.8,7,3],[5.6,7.4,3],[9,5.4,2.4]]){b.beginPath();b.arc(x,y,q,0,TAU);b.fill()}
  if(blink>.12){dot(b,3.4,-1.1,1.55,INK,1.9);dot(b,8.5,-1.1,1.4,INK,1.8)}
  else{b.fillStyle=INK;b.fillRect(1.9,-1.2,3,1.1);b.fillRect(7.2,-1.2,2.6,1.1)}
  shape(b,()=>{b.beginPath();b.ellipse(10.8,2.1,1.9,1.6,0,0,TAU)},'#f7bd88',1.3);dot(b,9.6,2,2.4,'#f3b27d',1.5)
  // Lamp
  b.strokeStyle=INK;b.lineWidth=1.8;b.beginPath();b.moveTo(-9.6,-4.4);b.quadraticCurveTo(0,-8.4,8,-7);b.stroke()
  dot(b,7.6,-7.4,3.3,INK);dot(b,8,-7.4,2.1,'#fff3c0')
  b.restore()
 }
 return {begin,advance,paint,lamp,hand,neck,get now(){return now}}
})()
