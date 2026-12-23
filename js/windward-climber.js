/* The climber: the same man as everywhere else in the game, drawn small
   enough to read at a glance. Tousled brown hair, a green jacket with a
   mustard hood, khaki shorts and brown boots, and the pup in his pack.
   There is a handful of poses and he snaps from one to the next. Weight is
   carried by the jacket and hood, always a moment behind him, and by how he
   squashes when he lands and stretches when he leaves the ground. */
window.WindwardClimber=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,sign,ceil}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const TAU=PI*2,INK='#0b0d1e'
 // y lifts all of him, lean tips him from the feet, hx hy move the head.
 // a and b are the boots, near and far, c and d the hands.
 const REST={y:0,lean:0,hx:0,hy:0,nod:0,ax:3.4,ay:0,bx:-3.4,by:0,cx:-.4,cy:-9.6,dx:5.4,dy:-10,wide:0,turn:0}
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
    o.cx=-.4-s*8*run;o.cy=-10.4-abs(s)*2.2*run;o.dx=4+s*7*run;o.dy=-10.8-abs(s)*2.2*run
   }else{
    o.hy=sin(t*2.3)*.55
    if(still>3.5){o.nod=-.2;o.hx=-.6}
   }
  }else if(a.mode==='swing'||a.mode==='drift'){
   // Hanging, he is all hands and dangling boots.
   const hang=a.mode==='swing',l=hang?a.line.a:a,ang=hang?atan2(a.x-l.x,a.y-60-l.y):0
   const v=hang?clamp((a.vx*cos(ang)-a.vy*sin(ang))*a.face/520,-1,1):clamp(a.vx/215,-1,1)*a.face
   o.y=-17;o.turn=hang?-ang*.92*a.face:-v*.2;o.nod=-.16
   o.cx=4;o.cy=-45;o.dx=-1;o.dy=-43
   o.ax=2+v*(hang?7:-5)+sin(t*3)*.8;o.ay=1-abs(v)*3;o.bx=-3+v*(hang?5:-6)-sin(t*3)*.8;o.by=2.4-abs(v)*2
  }else if(a.mode==='ride'){
   // The water has the parka, and he is standing on it.
   const up=(a.fall?.flow??-1)<0?1:-1,v=clamp(a.vx/235,-1,1)*a.face,s=sin(t*9)
   o.turn=v*.26*a.face;o.wide=1;o.nod=-.24*up;o.hy=-1*up;o.lean=.05
   o.cx=-10;o.cy=-17-up*2+s*.8;o.dx=12;o.dy=-17-up*2-s*.8
   o.ax=5+s*.7;o.ay=-3;o.bx=-4;o.by=-1-s*.7
  }else if(a.mode==='wall'){
   o.lean=-.1;o.hx=2.4;o.nod=-.22;o.cx=11;o.cy=-27+clamp(a.vy/90)*3;o.dx=11;o.dy=-19
   o.ax=8.6;o.ay=-7;o.bx=7.4;o.by=-1
  }else if(a.mode==='mantle'){
   const q=a.mantle.q;o.cx=11;o.cy=-26+q*30;o.dx=12;o.dy=-24+q*28
   o.lean=mix(-.05,.42,q);o.ax=mix(4,8,q);o.ay=mix(-2,-6,q);o.bx=-3;o.by=q*2
  }else if(a.mode==='tug'){o.turn=-.3;o.wide=.7;o.nod=.2;o.ax=5;o.ay=-4;o.bx=1;o.by=-2;o.cx=8;o.cy=-19;o.dx=9;o.dy=-15}
  else if(a.spin){o.turn=ease(a.spin)*TAU;o.hy=7;o.hx=1;o.nod=.3;o.ax=5;o.ay=-10;o.bx=-1;o.by=-11;o.cx=6;o.cy=-10;o.dx=7;o.dy=-11}
  else{
   const up=clamp(-a.vy/420),down=clamp(a.vy/420),go=clamp(abs(a.vx)/285)
   o.lean=mix(.16*up,-.04*down,down)*go;o.nod=-.2*up+.16*down;o.hy=-1.4*up;o.wide=down*.55
   o.ax=mix(5,6,down);o.ay=mix(-7,-2.5,down);o.bx=mix(-5,-4,down);o.by=mix(1.5,-5.5,down)
   o.cx=mix(-7,-10,down);o.cy=mix(-11-4*up,-21,down);o.dx=mix(9,11,down);o.dy=mix(-13-7*up,-20,down)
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
 const headAt=()=>({x:1.5+now.hx+sin(now.lean)*27,y:-30+now.hy+max(0,at('dip'))*22})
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
  figure(b,a,night)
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
 function leg(b,x,y,hip,far){
  const kx=mix(hip,x,.42)+1.3,ky=mix(-10,y-3,.42)
  b.lineCap='round';b.lineJoin='round'
  const run=(w,c,all)=>{b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.moveTo(hip,-10.5);b.lineTo(kx,ky);if(all)b.lineTo(x,y-4.4);b.stroke()}
  run(5.8,INK,true);run(3.4,far?'#29293a':'#3b3b4c',true)
  run(8,INK);run(5.6,far?'#6d5c34':'#94804a')
  // A turned-down sock and a big brown boot
  shape(b,()=>{b.beginPath();b.moveTo(x-3,y-4.8);b.lineTo(x+2,y-4.8);b.quadraticCurveTo(x+6,y-3.8,x+5.8,y-.6);b.lineTo(x-3.2,y-.6);b.closePath()},far?'#74381f':'#b05c2a',2.2)
  b.strokeStyle=far?'#a89c80':'#f3e3bd';b.lineWidth=1.7;b.beginPath();b.moveTo(x-2.4,y-5);b.lineTo(x+1.6,y-5);b.stroke()
  if(!far){b.strokeStyle='#ec5b3a';b.lineWidth=1.1;b.beginPath();b.moveTo(x+1.2,y-3.4);b.lineTo(x+2.9,y-2.5);b.stroke()}
 }
 function arm(b,x,y,far){
  const sx=far?4.6:-.6,sy=-18.4+max(0,at('dip'))*14,mx=mix(sx,x,.56),my=mix(sy,y,.56)
  b.lineCap='round'
  const l=(x0,y0,x1,y1,w,c)=>{b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.moveTo(x0,y0);b.lineTo(x1,y1);b.stroke()}
  l(sx,sy,x,y,5.4,INK);dot(b,x,y,3.5,INK);l(sx,sy,mx,my,7.6,INK)
  l(mx,my,x,y,2.9,far?'#c57f52':'#f0ad78');dot(b,x,y,2.3,far?'#c57f52':'#f0ad78')
  l(sx,sy,mx,my,5,far?'#3d5a30':'#62864a');
  const q=atan2(my-sy,mx-sx),ux=-sin(q)*2.5,uy=cos(q)*2.5;l(mx-ux,my-uy,mx+ux,my+uy,2.2,far?'#4b6c39':'#8fb166')
 }
 function figure(b,a,night){
  const dip=at('dip'),sq=1-dip*.9,fat=1+dip*.7,hem=at('hem'),rise=at('rise'),h=headAt()
  b.save();b.scale(clamp(fat,.86,1.3),1)
  arm(b,now.dx,now.dy,true);leg(b,now.bx,now.by,-1.8,true);leg(b,now.ax,now.ay,2,false)
  pack(b,h,a)
  // ---- the jacket, open over a navy shirt. The hem swings after him.
  b.save();b.transform(1,0,-now.lean,clamp(sq,.6,1.16),0,0)
  const spread=now.wide*3+max(0,rise)*.2
  const B={x:-7.6+hem*.6-spread,y:-10.4-max(-3.5,rise)*.5},E={x:7.6+hem*.16+spread*.6,y:-10.4-max(-3.5,rise)*.24}
  const coat=()=>{b.beginPath();b.moveTo(4.6,-22);b.bezierCurveTo(8.4,-19.6,E.x+1,-13,E.x,E.y);b.quadraticCurveTo((B.x+E.x)/2,(B.y+E.y)/2+2.2,B.x,B.y);b.bezierCurveTo(B.x-1,-13,-7.8,-19.6,-4.6,-22);b.closePath()}
  shape(b,coat,'#587a40',2.8);b.save();coat();b.clip()
  b.fillStyle='#3d5830';b.beginPath();b.moveTo(-3.6,-24);b.quadraticCurveTo(-3.4,-14,B.x*.42,0);b.lineTo(-40,2);b.lineTo(-40,-26);b.closePath();b.fill()
  b.fillStyle='#3a3d5c';b.beginPath();b.moveTo(4.4,-23);b.quadraticCurveTo(5.6,-15,E.x-2.2,0);b.lineTo(20,0);b.lineTo(14,-24);b.closePath();b.fill()
  b.strokeStyle='#e0a63c';b.lineWidth=1.2;b.beginPath();b.moveTo(4.2,-22);b.quadraticCurveTo(5.2,-15,E.x-2.6,E.y+2);b.stroke()
  b.restore()
  b.restore()
  const high=now.cy<-32
  if(high)arm(b,now.cx,now.cy,false)
  pup(b,h,a);hood(b,h,hem,rise);head(b,h,night)
  if(!high)arm(b,now.cx,now.cy,false)
  b.restore()
 }
 // The hood, down between his shoulders
 function hood(b,h,hem,rise){
  const lag=hem*.3,lift=rise*.3
  b.save();b.translate(h.x-1.5,h.y+30)
  shape(b,()=>{b.beginPath();b.moveTo(7,-22);b.quadraticCurveTo(4,-17.6,-3+lag*.4,-16.6);b.quadraticCurveTo(-11.6+lag,-14.6-lift,-12+lag,-19.4-lift);b.quadraticCurveTo(-11,-23.6-lift*.5,-6,-24);b.lineTo(5,-25);b.closePath()},'#e3a63a',2.4)
  b.strokeStyle='#ffd077';b.lineWidth=1.5;b.lineCap='round';b.beginPath();b.moveTo(3.4,-20.2);b.quadraticCurveTo(-1,-18.4,-8+lag*.8,-18.8-lift*.8);b.stroke();b.restore()
 }
 const settle=a=>a.mode==='ground'?max(0,at('dip'))*4:0
 function pack(b,h,a){
  b.save();b.translate(h.x-13.2,h.y+13+settle(a));b.rotate(now.lean*.7)
  shape(b,()=>{b.beginPath();b.roundRect(-5,-7,10,12,3.2)},'#8d5731',2.6)
  b.fillStyle='#5f3724';b.fillRect(-5,.2,10,1.6);b.restore()
 }
 // A round apricot poodle in a green bandana, watching where they have been
 function pup(b,h,a){
  const f=at('ears')
  b.save();b.translate(h.x-15.2,h.y+2.6+settle(a));b.rotate(now.lean*.4);b.scale(-1,1)
  shape(b,()=>{b.beginPath();b.moveTo(-4,3.6);b.lineTo(5,3.6);b.lineTo(1.6,9);b.closePath()},'#4d7440',2.2);dot(b,1.4,5.6,1.1,'#f2852f')
  const FUR='#d9703a',fluff=[[-2.6,-3.6,3.6],[1.6,-4.6,3.5],[-3.4,.6,3.7],[2,.2,4.4]]
  b.fillStyle=INK;for(const [x,y,r] of fluff){b.beginPath();b.arc(x,y,r+1.3,0,TAU);b.fill()}
  for(const [x,y,r] of fluff)dot(b,x,y,r,FUR)
  b.strokeStyle='#f79a5c';b.lineWidth=1.2;b.lineCap='round';for(const [x,y] of [[-1.8,-4.6],[2.2,-5.6]]){b.beginPath();b.arc(x,y,1.7,-2.6,-.6);b.stroke()}
  dot(b,4.6,1.9,2.9,'#ee9358',2.3);dot(b,6.6,.9,1.35,INK,1.1)
  if(blink>.12)dot(b,3.1,-1.3,1.05,INK,1.3);else{b.fillStyle=INK;b.fillRect(2,-1.3,2.2,.8)}
  b.save();b.translate(-2.4,-3);b.rotate(.12-f*.9);shape(b,()=>{b.beginPath();b.ellipse(-.4,4.2,2.7,4.8,.1,0,TAU)},'#b95428',2);b.restore()
  b.restore()
 }
 // Hair that has never once lain flat: roots and tips by turns, from the nape
 const TUFTS=[[-6.4,5.8],[-9.8,6.6],[-9.4,3.2],[-12.6,2.2],[-10.8,-.8],[-13.2,-4.4],[-10.4,-5.4],[-10.8,-9.6],[-7,-9],[-4.6,-13],[-2.2,-11],[2.2,-13.4],[3.8,-11],[8.2,-11.8],[8.2,-8.8],[12,-7.2],[9.8,-5.4],[11.4,-3]]
 function head(b,h,night){
  const blow=at('hem')*.16,puff=at('rise')*.1
  b.save();b.translate(h.x,h.y);b.rotate(now.nod+now.lean*.25)
  const hair=()=>{
   b.beginPath();b.moveTo(-3,6.4)
   // The outer points move with the wind, the roots do not.
   TUFTS.forEach(([x,y],i)=>{const k=i%2?1:0;const X=x+k*blow*(y<0?1.3:.8),Y=y-k*puff,o=TUFTS[i-1]??[-3,6.4];k?b.quadraticCurveTo((o[0]+X)/2+(o[0]<-8?-1.6:.2),(o[1]+Y)/2-(o[0]<-8?0:1.6),X,Y):b.lineTo(X,Y)})
   b.lineTo(8,-2);b.lineTo(2,4);b.closePath()
  }
  const face=()=>{b.beginPath();b.moveTo(-2.4,-5);b.lineTo(9.4,-5.4);b.quadraticCurveTo(10.4,-2.4,10.2,-.4);b.quadraticCurveTo(12.8,1.4,10.6,2.6);b.quadraticCurveTo(11,8.6,5.4,9);b.quadraticCurveTo(-.4,9.2,-3,5.6);b.closePath()}
  shape(b,face,'#f0ad78',2.6)
  shape(b,hair,'#6e3c26',2.6);face();b.fillStyle='#f0ad78';b.fill()
  // A shadow along the jaw, no more than that
  b.save();face();b.clip();b.fillStyle='#d98f60';b.beginPath();b.moveTo(-4,4.8);b.quadraticCurveTo(3,8.4,12,6.4);b.lineTo(12,12);b.lineTo(-4,12);b.closePath();b.fill();b.restore()
  // Fringe and sideburn over the face
  b.fillStyle='#6e3c26';b.beginPath();b.moveTo(-5,-9);b.lineTo(10.6,-8);b.lineTo(11.4,-3.8);b.lineTo(8.4,-5.4);b.lineTo(6.8,-3.4);b.lineTo(4,-5.4);b.lineTo(1.6,-3.2);b.lineTo(.6,1.2);b.lineTo(-.8,3.6);b.lineTo(-4.6,5);b.closePath();b.fill()
  b.strokeStyle='#a9623a';b.lineWidth=1.5;b.lineCap='round'
  for(const [x,y,u,v] of [[-9,-2.6,-6.4,-5.4],[-6.4,-8,-3,-9.4],[-.8,-10.2,2,-8.6],[4.6,-9.6,7,-7.6],[-7.6,2.6,-5.6,.4]]){b.beginPath();b.moveTo(x,y);b.quadraticCurveTo((x+u)/2-.6,(y+v)/2-.8,u,v);b.stroke()}
  shape(b,()=>{b.beginPath();b.ellipse(-1.6,2.6,1.9,2.5,-.15,0,TAU)},'#e59d69',1.5)
  // Eyes and good strong brows
  if(blink>.12){dot(b,4.2,.6,1.35,INK,1.9);dot(b,8.8,.6,1.15,INK,1.8)}
  else{b.fillStyle=INK;b.fillRect(2.9,.6,2.7,1);b.fillRect(7.7,.6,2.2,1)}
  b.strokeStyle='#4c2618';b.lineWidth=1.5;b.beginPath();b.moveTo(2.5,-2);b.quadraticCurveTo(4,-3,5.7,-2.5);b.moveTo(7.7,-2.6);b.quadraticCurveTo(9,-2.9,10,-2);b.stroke()
  // The lamp only comes out for the dark on the ice.
  if(night>.35){b.globalAlpha=clamp((night-.35)*4);b.strokeStyle=INK;b.lineWidth=1.8;b.beginPath();b.moveTo(-10,-4.4);b.quadraticCurveTo(0,-8.4,8,-7);b.stroke();dot(b,8,-7.2,3.2,INK);dot(b,8.4,-7.2,2,'#fff3c0')}
  b.restore()
 }
 return {begin,advance,paint,lamp,hand,neck,get now(){return now}}
})()
