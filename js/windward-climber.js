/* The climber: the same man as everywhere else in the game, drawn small
   enough to read at a glance. His head, jacket and hands and the pup in his
   pack are cut from the game's own paintings by tools/climber-art.py.
   There is a handful of poses and he snaps from one to the next. Weight is
   carried by the jacket and hood, always a moment behind him, and by how he
   squashes when he lands and stretches when he leaves the ground. */
window.WindwardClimber=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,hypot,atan2,exp,sign,ceil}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const TAU=PI*2,INK='#160d10'
 // y lifts all of him, lean tips him from the feet, hx hy move the head.
 // a and b are the boots, near and far, c and d the hands.
 const REST={y:0,lean:0,hx:0,hy:0,nod:0,ax:3.4,ay:0,bx:-3.4,by:0,cx:-.4,cy:-9.6,dx:5.4,dy:-10,wide:0,turn:0}
 let now={...REST},turn=1,still=0,hit=false,blink=0
 // Springs: how squashed he is, where the hem has got to, the pup's ears
 const springs={dip:[0,0,420,26],hem:[0,0,150,13],rise:[0,0,170,13],ears:[0,0,210,12]}
 const at=n=>springs[n][0]
 function begin(){now={...REST};for(const n in springs)springs[n][0]=springs[n][1]=0;hit=false;piece()}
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
   o.lean=-.1;o.hx=2.4;o.nod=-.22;o.cx=11.5;o.cy=-22+clamp(a.vy/90)*3;o.dx=11.5;o.dy=-28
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
 const headAt=()=>({x:.6+now.hx+sin(now.lean)*15,y:-23+now.hy+max(0,at('dip'))*16})
 const neck=a=>{const h=headAt();return world(a,h.x-2,h.y)}
 const lamp=a=>{const h=headAt();return {...world(a,h.x+9.6,h.y-12.4),angle:now.nod+now.lean*.4}}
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
  b.globalAlpha=.4;b.globalCompositeOperation='source-atop';b.drawImage(rim,0,0)
  b.globalCompositeOperation='source-over';b.globalAlpha=1
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(sheet,a.x-BOX/2,a.y-BOX/2+PIVOT+now.y,BOX,BOX);g.restore()
 }
 // ---- the pieces: where each is on the sheet, and where its joint is
 const PART={head:[2,2,154,145,80.3,114.8],torso:[160,2,92,100,47.0,86.5],fist:[256,2,108,74,27,37],open:[368,2,120,74,27,37],boot:[492,2,86,76,30.6,62.4],pup:[582,2,131,124,71.4,96.6]}
 let art=null
 function piece(){
  if(!art&&typeof Image!=='undefined'){art=new Image();art.src=window.asset?.('climber.webp')??'assets/climber.webp'}
  return art?.complete&&art.naturalWidth?art:null
 }
 const put=(b,n,sx,sy=sx)=>{const [x,y,w,h,jx,jy]=PART[n];b.drawImage(art,x,y,w,h,-jx*sx,-jy*sy,w*sx,h*sy)}
 const line=(b,w,c,...p)=>{b.lineCap=b.lineJoin='round';b.strokeStyle=c;b.lineWidth=w;b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.stroke()}
 function leg(b,x,y,hip,far){
  const k=[mix(hip,x,.5)+1.2,mix(-11,y-5,.45)],top=[hip,-11],foot=[x-.6,y-6]
  line(b,6.6,INK,top,k,foot);line(b,4.6,far?'#c5825a':'#f5b27c',k,foot)
  line(b,8.6,INK,top,k);line(b,6.6,far?'#6d5732':'#9a7e4b',top,k)
  if(!far)line(b,1.6,'#b89a62',[hip+1,-10.5],[k[0]+1.2,k[1]])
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
 // Sleeve and hand keep their shape, and the forearm between them stretches.
 function arm(b,x,y,far){
  const sx=far?3.6:-1.2,sy=-17.6+max(0,at('dip'))*12,len=hypot(x-sx,y-sy),open=y<-14||x>10||now.wide>.4
  const n=open?'open':'fist',[X,Y,W,H,jx,jy]=PART[n],k=.19,hand0=open?W-50:W-54,cuff=open?52:50
  const reach=len-(W-31-jx)*k,mid=max(.6,(hand0-cuff)*k+reach)
  b.save();b.translate(sx,sy);b.rotate(atan2(y-sy,x-sx))
  const go=im=>{
   const from=-jx*k,cy=-jy*k,h=H*k
   b.drawImage(im,X+cuff,Y,hand0-cuff,H,from+cuff*k-.1,cy,mid+.2,h)
   b.drawImage(im,X+hand0,Y,W-hand0,H,from+cuff*k+mid,cy,(W-hand0)*k,h)
   b.drawImage(im,X,Y,cuff,H,from,cy,cuff*k,h)
  }
  go(art);if(far){if(!shade)dim(b,n,0);b.globalAlpha=.32;go(shade);b.globalAlpha=1}
  b.restore()
 }
 // The jacket hangs from his shoulders. Below them it follows late.
 function jacket(b){
  const [X,Y,W,H,jx,jy]=PART.torso,sq=clamp(1-at('dip')*.9,.6,1.16),hem=at('hem'),rise=max(-3,at('rise'))
  const kx=.2,ky=.172*sq,N=12,spread=now.wide*.2+max(0,rise)*.014
  b.save();b.translate(0,-9.6);b.transform(1,0,-now.lean,1,0,0)
  for(let i=0;i<N;i++){
   const u=(i+.5)/N,d=clamp((u-.3)/.7)**1.6,w=kx*(1+spread*d),y0=i*H/N,lift=1-max(0,rise)*.018
   b.drawImage(art,X,Y+y0,W,min(H/N+1,H-y0),-jx*w+hem*.5*d,(y0-jy)*ky*lift-(1-lift)*8,W*w,(H/N+1)*ky*lift)
  }
  b.restore()
 }
 function figure(b,a,night){
  if(!piece())return
  b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high'
  const h=headAt(),high=now.cy<-32
  b.save();b.scale(clamp(1+at('dip')*.7,.86,1.3),1)
  arm(b,now.dx,now.dy,true);leg(b,now.bx,now.by,-1.9,true);leg(b,now.ax,now.ay,2,false)
  pup(b,h,a)
  if(high)arm(b,now.cx,now.cy,false)
  jacket(b);head(b,h,night)
  if(!high)arm(b,now.cx,now.cy,false)
  b.restore()
 }
 // The pup rides in the pack, watching where they have been.
 function pup(b,h,a){
  const low=a.mode==='ground'?max(0,at('dip'))*4:0,f=at('ears')
  b.save();b.translate(h.x-12.4,h.y+9.4+low);b.rotate(now.lean*.7)
  b.beginPath();b.roundRect(-4.6,-4,10,10.4,3.2);b.lineWidth=2.2;b.strokeStyle=INK;b.stroke();b.fillStyle='#7c4a2b';b.fill()
  b.fillStyle='#a2673a';b.fillRect(-4,-3.4,9,3);line(b,1.1,'#4b2a1c',[-4,2.4],[5,2.4])
  b.translate(-2.4,-1.4-f*.8);b.rotate(f*.1);b.scale(-1,1);if(!a.pup?.out)put(b,'pup',.142);b.restore()
 }
 function head(b,h,night){
  const k=.214,[,,,,jx,jy]=PART.head
  b.save();b.translate(h.x,h.y);b.rotate(now.nod+now.lean*.25)
  // His hair gives a little with the wind.
  b.transform(1,0,-at('hem')*.008,1+at('rise')*.003,0,0)
  put(b,'head',k)
  if(blink<.12){const x=27*k,y=-30*k;b.fillStyle='#f5b27c';b.fillRect(x-7*k,y-9*k,14*k,18*k);line(b,.9,INK,[x-5*k,y+3*k],[x+5*k,y+3*k])}
  // The lamp only comes out for the dark on the ice.
  if(night>.35){b.globalAlpha=clamp((night-.35)*4);line(b,2.4,INK,[-13,-11],[-2,-13.6],[9.2,-12.4]);line(b,1.1,'#d6493a',[-13,-11],[-2,-13.6],[9.2,-12.4]);for(const [r,c] of [[3.4,INK],[2.2,'#fff3c0']]){b.fillStyle=c;b.beginPath();b.arc(9.6,-12.4,r,0,TAU);b.fill()}}
  b.restore()
 }
 return {begin,advance,paint,lamp,hand,neck,get now(){return now}}
})()
