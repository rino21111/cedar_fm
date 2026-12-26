/* Bluebell Meadow. The two handles move independently. A difference in
   line length turns the wing, while a matched pull feeds the whole sail.
   x and y are fractions of the flying window seen from the handles. */
window.SportKite=(()=>{
 'use strict'
 const {abs,atan2,cos,exp,floor,hypot,max,min,PI,round,sin}=Math
 const tau=2*PI
 const clamp=(x,l=0,h=1)=>max(l,min(h,x))
 const wrap=a=>atan2(sin(a),cos(a))
 const approach=(a,b,k,dt)=>a+(b-a)*(1-exp(-dt*k))
 const seed=x=>{const q=sin(x*125.49+32.516)*6757.71;return q-floor(q)}
 const trickNames={loop:'Loop',eight:'Figure eight',low:'Low pass',land:'Soft landing'}
 const letters=Object.keys(trickNames)
 // A different run every valley day. The same five gates stay in place
 // across retries. The first lets the sail rise before any turn.
 function course(day){
  const side=seed(day*8)<.5?-1:1
  const r=i=>seed(day*8+i)
  return [[0,.41],[side*(.32+.24*r(1)),.66+.12*r(2)],
   [side*(.28+.27*r(3)),.18+.16*r(4)],
   [-side*(.29+.19*r(5)),.31+.22*r(6)],[-side*(.06+.18*r(7)),.77]]
 }
 function fresh(day,race=false){
  return {day,gates:race?course(day):null,gate:0,started:false,done:false,
   t:0,passed:-1,x:0,y:0,heading:0,spin:0,dx:0,dy:0,speed:0,left:0,right:0,
   wind:.55,drift:0,tension:0,moves:[],loop:null,low:null,tricks:{},turn:null,high:0}
 }
 function launch(f){
  f.started=true;f.y=.006;f.dy=.52;f.speed=.52;f.tension=.8
 }
 // Compute weather at the wing, high above the swinging branch. Even on a
 // still morning, a small upslope breeze runs along the ridge.
 function breeze(f,wind){
  const t=f.t,phase=f.day*1.991
  f.wind=clamp(.36+.57*wind+.063*sin(phase+t*1.16)+.038*sin(.9*t-f.x*2.8)+.038*sin(2.3*t+phase),.22,1.05)
  f.drift=.043*sin(phase+.26*t)+.013*sin(phase+.62*t)
 }
 function trick(f,id){
  if(f.gates)return
  f.moves.push({id,t:f.t})
  f.tricks[id]=(f.tricks[id]||0)+1
 }
 function figures(f){
  // A turn must sweep a real arc. A pivot at the edge or a wobble
  // through north doesn't count. Allow small corrections on an arc.
  const sign=Math.sign(f.spin)
  let a=f.turn
  if(!a||sign!==a.sign&&abs(f.spin)>.42){
   a=f.turn={sign,start:f.heading,x0:f.x,x1:f.x,y0:f.y,y1:f.y,t:f.t}
  }
  a.x0=min(a.x0,f.x);a.x1=max(a.x1,f.x)
  a.y0=min(a.y0,f.y);a.y1=max(a.y1,f.y)
  if(f.t-a.t>5.5)f.turn=null
  else if((f.heading-a.start)*a.sign>=tau-.18){
   const w=a.x1-a.x0,h=a.y1-a.y0
   if(w>.139&&h>.139){
    const b={sign,x:(a.x0+a.x1)/2,y:(a.y0+a.y1)/2,r:(w+h)/4,t:f.t}
    const p=f.loop
    // Opposite lobes with neighbouring centres and one crossover.
    if(p&&p.sign!==sign&&f.t-p.t<4.65&&abs(p.y-b.y)<.22&&
       abs(p.x-b.x)>.52*(p.r+b.r)&&hypot(p.x-b.x,p.y-b.y)<(p.r+b.r)*1.78){
     trick(f,'eight');f.loop=null
    }else{trick(f,'loop');f.loop=b}
   }
   f.turn=null
  }
  if(f.high>.36&&f.y<.215&&abs(f.dx)>.15&&abs(f.dy)<.245){
   if(f.low===null)f.low=f.x
   if(f.low!==true&&abs(f.x-f.low)>.37){trick(f,'low');f.low=true}
  }else if(f.y>.25)f.low=null
 }
 // Small fixed substeps keep the gate crossings and flight path consistent
 // on 60 Hz phones, high refresh displays and during the weather transitions.
 function step(f,left,right,wind,dt){
  if(f.done)return
  f.left=approach(f.left,left,17,dt)
  f.right=approach(f.right,right,17,dt)
  breeze(f,wind)
  if(!f.started){
   if(min(f.left,f.right)<.33)return
   launch(f)
  }
  f.t+=dt
  const steer=clamp(f.right-f.left,-1,1)
  const push=clamp(-min(f.left,f.right)-abs(steer)*.5)
  const pull=clamp(min(f.left,f.right))
  const edge=clamp(hypot(f.x,f.y)-.42,0,.58)/.58
  const envelope=1-edge**3
  const air=(.45+.68*f.wind)*(.21+.79*envelope)
  f.tension=approach(f.tension,clamp(air*(1-.86*push)+pull*.23+.09*abs(steer)),5,dt)
  // Turn toward the shorter line. At the lip the wing loses pressure,
  // drifting back toward the centre. A released line lets it straighten.
  const lip=clamp((abs(f.x)-.66)*3.3)
  const brake=1-.66*push
  const turn=steer*(2.31+1.19*f.tension)*brake
  const weathercock=-sin(f.heading)*(.31+1.65*push+.54*edge**2)*(1-.88*abs(steer))
  f.spin=approach(f.spin,turn+weathercock-1.25*f.x*lip,10,dt)
  f.heading+=f.spin*dt
  const nose=cos(f.heading)
  const drag=1-.19*abs(steer)
  const target=(.375+.267*f.wind+.17*pull)*drag*(1-.91*push)
  f.speed=approach(f.speed,target,4.3,dt)
  const lift=f.speed*nose
  const rim=clamp(1-2.8*(f.y-.64)-f.x*f.x*.67,.04,1)
  const fade=clamp(1-2.88*(abs(f.x)-.64)-f.y*f.y*.7,0,1)
  const cross=f.speed*sin(f.heading)
  const vx=cross*(cross*f.x>0?fade:1)-.098*f.x*edge+f.drift
  const vy=lift*(lift>0?rim:1)-.028-.048*edge-.22*push
  f.dx=approach(f.dx,vx,12,dt)
  f.dy=approach(f.dy,vy,12,dt)
  f.x=clamp(f.x+f.dx*dt,-.985,.985)
  f.y=clamp(f.y+f.dy*dt,0,.986)
  f.high=max(f.high,f.y)
  if(f.gates){
   const [x,y]=f.gates[f.gate]
   if(hypot(f.x-x,f.y-y)<.133){
    f.passed=f.t
    if(++f.gate===f.gates.length)f.done='finish'
   }
  }else figures(f)
  if(f.y<=0){
   const gentle=f.high>.32&&abs(wrap(f.heading))<.78&&f.dy>-.283&&abs(f.dx)<.21
   f.done=gentle?'land':'bump'
   if(gentle)trick(f,'land')
  }
 }
 // Stop the stopwatch at the last hoop, ease the handles and let the
 // wing finish its climb. Its heading follows the remaining momentum.
 function settle(f,t,dt){
  f.left=approach(f.left,0,7,dt)
  f.right=approach(f.right,0,7,dt)
  if(f.done!=='finish')return
  f.dx=approach(f.dx,-.97*f.x+f.drift+.043*sin(1.15*t),4.1,dt)
  f.dy=approach(f.dy,1.62*(.89-f.y)+.025*cos(t*1.9),3.6,dt)
  f.x+=f.dx*dt;f.y+=f.dy*dt
  const head=atan2(f.dx,max(.21,f.dy))
  f.heading+=wrap(head-f.heading)*(1-exp(-5.2*dt))
  f.tension=approach(f.tension,.54+sin(t*1.8)*.13,4,dt)
 }
 // ART. The same ripstop, seams and reinforcements can be drawn on the
 // grass or at the end of the lines. The nose points up at zero radians.
 const navy='#1b2034',ivory='#ffedaf'
 function path(g,color,d,w){
  if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))}
  else{g.fillStyle=color;g.fill(new Path2D(d))}
 }
 function fill(g,x,y,u,v,...stops){
  const gr=g.createLinearGradient(x,y,u,v)
  stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c))
  return gr
 }
 function line(g,color,w,...pairs){
  g.beginPath();g.moveTo(pairs[0],pairs[1])
  for(let j=2;j<pairs.length;j+=2)g.lineTo(pairs[j],pairs[j+1])
  g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 function disc(g,x,y,w,h,c){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=c;g.fill()
 }
 function sail(g,x,y,w,angle=0,night=false,load=.53,lean=0){
  const cut='M0 -46Q55 -19 100 48Q55 16 20 20L0 29Z'
  g.save();g.translate(x,y);g.rotate(angle);g.scale(w/200,w/200)
  g.lineJoin='round'
  for(const i of [-1,1]){
   g.save();g.scale(i*(1-i*lean*.1),1)
   const belly=.84+.25*load
   g.transform(1,lean*.065*i,0,belly,0,0)
   const c=(d,v)=>path(g,v,d)
   c(cut,navy)
   g.save();g.clip(new Path2D(cut))
   c('M0 -44L92 12L104 51L0 43Z',fill(g,0,-34,61,20,'#cf3f22','#fb6025','#ffb230','#e84a1e','#b02b26'))
   c('M0 -25L55 -4L74 15Q30 1 0 -15Z',fill(g,0,-17,60,1,'#f8cb83','#fff8c4','#ffe497','#ffd384'))
   c('M0 -14Q39 -1 64 11L71 15L52 13Q29 -1 0 -5Z','#ae3025')
   c('M0 10L26 5L11 25L0 32Z','#d13521')
   c('M18 22L37 6L43 7L30 23Z',ivory)
   c('M25 24L43 8L75 14L109 52Z',navy)
   c('M31 21L44 10L64 13L98 45L50 24Z',fill(g,32,10,71,31,'#006984','#1dc2aa','#00a7a9','#00627f'))
   c('M66 19L78 21L96 44L77 33Z','#ffe391')
   c('M61 0L106 43L98 48L79 24Z','#ef5426')
   c('M4 -38L53 0L39 -6Z','#ffd1859a')
   c('M10 25L29 7L23 19Z','#ffcb647f')
   c('M12 -13L6 30L-1 34L0 -12Z','#81142b4a')
   c('M42 -31L39 24L64 15L63 -14Z',i<0?'#ffecab28':'#30204c17')
   path(g,'#541a2a8c','M15 -43L31 20M45 -28L52 23M60 -10L69 33',.98)
   c('M5 -49L28 24L31 25L41 -24L5 -48Z','#fffba71c')
   if(night)c(cut,'#36316747')
   if(i===1)c(cut,'#2f1d4327')
   g.restore()
   path(g,navy,'M0 -46Q55 -19 100 48Q55 16 20 20L0 29',4)
   path(g,'#41708c','M8 -40Q52 -15 92 37',1.45)
   path(g,'#5e2428','M2 -17L36 -19M0 5L69 12',2.7)
   path(g,'#fee4ad','M2 6L67 13',.92)
   c('M62 8L69 9L73 17L66 14ZM80 31L98 43L101 50L89 42Z',navy)
   c('M0 -47L12 -40L0 -33Z',navy)
   g.restore()
  }
  line(g,navy,4.5,0,-46,0,30)
  line(g,'#526379',1.7,-1,-41,-1,25)
  disc(g,0,6,4,3,navy);disc(g,-1,5,1.6,1.2,ivory)
  g.restore()
 }
 // Handle as seen from inside the loop. The lark's head pulls on the
 // stitched webbing between thumb and index finger, not on the wrist.
 function handle(g,side){
  const red=side<0
  const dark='#301925',light='#ffe1a1',seam='#733327'
  const shadow=red?'#772129':'#084356',cloth=red?'#cc3f1f':'#008681'
  const rim=red?'#ff9a4b':'#6de6c2',stitch=red?'#ffc685':'#d3f4ce'
  function p(d,v,w=0){path(g,v,d,w)}
  function block(d,v,z=2){p(d,v);p(d,dark,z)}
  const warm=(x,y,u,v)=>fill(g,x,y,u,v,'#ffe5a5','#f4b46c','#d47740','#9d4331','#682327')
  // Wrist, flannel jacket and two raised rows of moss-green ribbing.
  block('M-10 44Q2 78 -12 98L-61 151L-115 89L-69 56Z',warm(-69,55,-32,122),3)
  block('M-69 62Q-21 61 -6 113L-62 202L-194 127Z',fill(g,-109,88,-47,151,'#979447','#666b35','#4d512f','#33332a','#252634'),3)
  block('M-71 62L-86 73Q-38 86 -26 131L-10 108Q-21 62 -71 62Z','#69622e')
  p('M-82 73Q-46 82 -29 109Q-52 90 -82 78Z','#565127')
  p('M-74 65Q-26 71 -14 107L-17 112Q-34 72 -77 70Z','#a7a155')
  for(let j=0;j<13;j++){
   const t=j/13
   const x=-70+83*t-24*t*t,y=69+7*t+34*t*t
   line(g,j%3?'#443522':'#9e8842',2,x,y,x-9+t*2,y+6+t*7)
  }
  block('M-83 95Q-44 121 -51 148L-70 147Q-57 122 -83 95Z','#37362b')
  p('M-92 88Q-65 99 -59 115L-79 97L-131 122Z','#8b873f')
  // Rear palm and the far end of the padded strap.
  block('M-69 62Q-72 46 -56 31Q-31 12 -2 19Q21 27 19 50Q12 80 -2 95L-12 101Q-36 80 -69 62Z',warm(-66,25,8,85),3.3)
  block('M-7 11Q14 21 25 41Q37 90 3 94L-3 76Q21 67 11 42L-14 18Z',shadow,2)
  p('M-8 10Q17 22 21 37L19 67L9 77Q23 41 -10 16Z',cloth)
  // Finger pads curve around the handle. The exposed tips pick up sky.
  for(let j=0;j<4;j++){
   g.save();g.translate([9,14,14,9][j],30+j*16);g.rotate([-.06,-.19,-.33,-.42][j])
   const d='M-13 -5L7 -9Q18 -9 18 0Q18 7 7 10L-11 11Q-16 4 -13 -5Z'
   block(d,warm(15,-8,12,15))
   p('M10 -7Q15 -7 16 -3L15 0L9 -3L4 -3Z',light)
   p('M-6 -5Q-1 -1 -3 5L-9 7Z','#9d3c2b87')
   g.restore()
  }
  // Inside loop with a bright woven edge.
  block('M-8 7L-32 46Q-31 81 5 96L14 76Q-11 71 -14 47L1 10Z',cloth,2.5)
  p('M-5 13L-21 48Q-22 75 8 87L5 93Q-25 80 -29 45Z',shadow)
  p('M-8 9L-27 45L-24 58L-22 43L-5 10Z',rim)
  p('M-16 62Q-6 76 12 78L9 83Q-10 77 -16 62Z',rim)
  for(let i=0;i<7;i++)line(g,stitch,1.3,-21+i*3.7,71+i*2.9,-19+i*3.7,72+i*2.9)
  // Knuckle planes and the thumb crossing the upper wrap.
  const thumb='M-62 56Q-67 41 -56 31L-39 16Q-33 11 -20 13L-4 16Q7 20 7 27Q8 40 -6 42L-24 38Q-23 51 -38 54'
  p(thumb,warm(-31,9,-39,64));p(thumb,dark,2.55)
  p('M-59 39L-43 23L-33 16L-22 16L-22 19Q-38 18 -59 39Z',light)
  p('M-39 26L-24 18L-13 19L-7 32L-16 35L-26 32Z','#ffba77')
  p('M-50 42Q-35 31 -21 34L-15 38L-27 38L-36 46L-28 43L-39 53L-52 55Z','#ce6639')
  p('M-39 54Q-29 51 -27 42M-26 36Q-32 34 -38 35',seam,1.5)
  p('M-17 20Q-21 25 -19 30M-21 21L-23 26',seam,1.2)
  block('M-12 22Q-6 18 0 22Q5 25 3 32Q-5 35 -12 29Z','#fbc48c',1.3)
  p('M-9 21Q0 18 2 25L-1 24L-7 24Z','#ffe3b7')
  p('M-19 60Q-10 70 3 72M-23 62L-20 72',seam,1.4)
  // Connector, double stitching and keeper.
  block('M-3 -4L5 2L-2 16L-14 11Z',shadow)
  p('M-5 -1L1 3L-2 11L-10 7Z',rim)
  block('M-13 7L-1 12L-3 16L-15 12Z',navy,1.2)
  p('M-11 8L-5 11','#c7ebde',1.3)
  disc(g,1,-1,3,3,navy);disc(g,1,-1,1.5,1.5,ivory)
 }
 function palm(side,tint){
  const c=document.createElement('canvas')
  c.width=236;c.height=212
  const g=c.getContext('2d')
  g.translate(196,7);g.lineJoin='round'
  handle(g,side)
  if(tint){
   g.globalCompositeOperation='source-atop'
   g.fillStyle=tint;g.fillRect(-196,-7,236,212)
  }
  return c
 }
 // A tapered cotton windsock. The mouth stays fixed as each panel rotates
 // behind the swivel and sags between gusts.
 function sock(g,x,y,h,f,t,night){
  const a=clamp(f.drift*28,-1,1)
  g.save();g.translate(x,y);g.scale(h/100,h/100)
  line(g,'#2714209e',5,-15,0,12,1)
  line(g,'#5c3223',5,0,0,0,-96);line(g,'#deb376',2,-1,0,-1,-95)
  g.translate(0,-93);disc(g,0,-2,3.5,4,navy);disc(g,0,-3,2.6,2.7,'#f1ac4c')
  const lean=a*(.33+f.wind)*.86
  const u=j=>[j*10*lean,-6+j*(2.9-2*f.wind)+j*j*.34*(1-f.wind)+sin(t*5-j*.77)*j*.44]
  for(let i=0;i<6;i++){
   const [x0,y0]=u(i),[x1,y1]=u(i+1)
   const r=9-i*.8
   if(!i){
    line(g,navy,1.6,0,0,x1,y1-r,0,0,x1,y1+r)
    continue
   }
   g.beginPath();g.moveTo(x0,y0-r);g.lineTo(x1,y1-r+1);g.lineTo(x1,y1+r-1);g.lineTo(x0,y0+r)
   g.closePath();g.fillStyle=night?(i%2?'#9b4d4c':'#c4bda8'):(i%2?'#e0592d':'#ffefaf');g.fill()
   line(g,'#4720329c',1.7,x0,y0+r,x1,y1+r-1)
   line(g,'#fffac78c',1.2,x0,y0-r,x1,y1-r+1)
  }
  // As the breeze swings directly away, look straight into the mouth.
  const [mx,my]=u(1),mr=9-min(1,abs(lean))*6
  disc(g,mx,my,mr,9,night?'#bb8663':'#f8be65')
  disc(g,mx,my,mr*.81,7.3,'#732b34')
  disc(g,mx,my,mr*.62,6,navy)
  g.restore()
 }
 // Light polyline ribbons follow the recent wingtip path. Their leading
 // edges are fixed to the stitching even when one wing is banked away.
 // After a crash they hang from the wing and trail along the grass.
 function stream(g,side,tail,x,y,w,t,f,dt,floor){
  const flutter=.4+f.wind
  const len=w*.042
  let u=x,v=y
  for(let i=0;i<tail.length;i++){
   const knot=tail[i],tilt=side+sin(t*16-i*.8)*flutter*.9
   const limp=f.done==='bump',flat=limp&&v>floor-1
   const still=!f.started||f.done==='land'
   const X=limp?u+len*(flat?side:side*.3+f.drift*5+.22*sin(t*2.3+i*.5)):still?u+len*(tilt+f.drift*9):knot.x+dt*len*(tilt*2+f.drift*20)
   const Y=limp?v+(flat?0:len):still?v+len*.23*sin(t*9+i):knot.y+dt*len*2
   const d=max(.001,hypot(X-u,Y-v))
   knot.x=u+(X-u)*len/d;knot.y=v+(Y-v)*len/d
   if(still)knot.y=min(knot.y,y+len*.25)
   if(limp)knot.y=min(knot.y,floor+len*.2*(i%3))
   const h=clamp(w*.026,1.1,4)*(1-i*.038)
   line(g,'#502a3069',h+1.8,u,v+.74,knot.x,knot.y+.74)
   line(g,i%5===4?'#ec592c':i%5<2?ivory:'#ffb434',h,u,v,knot.x,knot.y)
   u=knot.x;v=knot.y
  }
 }
 function ring(g,x,y,r,ry,time,ghost=false){
  g.save();g.translate(round(x),round(y))
  if(ghost)g.globalAlpha=.43
  for(let i=0;i<16;i++){
   const a=i*tau/16,b=a+tau/22
   const pts=[r*cos(a),ry*sin(a),r*cos(b),ry*sin(b)]
   const w=max(1.5,r*.09)
   line(g,'#1b183b94',w+2,...pts)
   line(g,i%4<2?'#ffe28a':'#ffffe4',w,...pts)
  }
  if(!ghost){
   const phase=.5+.5*sin(time*4)
   disc(g,0,0,3,3,'#30234070');disc(g,0,0,1.6,1.6,'#fff8cc')
   g.translate(0,-ry)
   for(const i of [-1,1]){
    g.save();g.scale(i*r/42,r/42)
    path(g,'#772a29','M0 1L11 -4L28 -2L22 3L25 8L12 5Z')
    path(g,'#ec5426','M1 1L12 -3L24 -1L20 3L23 6L12 4Z')
    line(g,'#ffcd72',2,2,1,11,-2,23,-1+phase)
    g.restore()
   }
   disc(g,0,1,4,4,'#802527');disc(g,0,0,3,3,'#f6a541')
  }
  g.restore()
 }
 // How far the lowest part of the wing hangs below its middle, as a share
 // of the span. Follows the nose, the curve of the leading edge and the tips.
 const rim=Array.from({length:9},(_,i)=>{const t=i/8,u=1-t;return [110*u*t+100*t*t,-46*u*u-38*u*t+48*t*t]})
 const reach=angle=>max(...rim.flatMap(([u,v])=>[u,-u].map(u=>u*sin(angle)+v*.99*cos(angle))))/200
 function renderer(canvas,s){
  let rest=0
  const g=canvas.getContext('2d',{alpha:false})
  let tint,hands
  let w,h,ground,sx,sy,tails,W,previous
  function resize(){
   const b=canvas.getBoundingClientRect()
   const scale=min(1120/b.width,1024/b.height,max(1,540/b.height))
   w=canvas.width=max(1,round(b.width*scale))
   h=canvas.height=max(1,round(b.height*scale))
   g.imageSmoothingEnabled=false
   ground=.83*h
   W=min(w*.255,h*.275)
   sy=min(h*.69,w*.95)
   sx=min(w*.395,h*.74)
   tails=[-1,1].map(side=>Array.from({length:11},()=>({x:w/2+side*W/2,y:ground})))
   if(previous)draw(...previous,0)
  }
  const observer=new ResizeObserver(resize)
  resize();observer.observe(canvas)
  const pos=(x,y)=>[w*.5+x*sx,ground-W*.24-y*sy]
  function draw(f,t,dt){
   previous=[f,t]
   const night=s.minute<325||s.minute>=1110
   // The hands cool in a few steps as the evening does.
   const dim=WeatherArt.late(s)
   const sky=night?'#0b206691':dim?'#0b2066'+(24*dim).toString(16).padStart(2,'0'):s.rain>.42?'#303f793b':s.minute<440||s.minute>1030?'#7e294623':''
   if(tint!==sky){
    tint=sky;hands=[palm(-1,tint),palm(1,tint)]
   }
   const lapse=s.calm?0:t
   KiteSky.draw(g,s,w,h,lapse,f)
   g.lineCap='round'
   sock(g,.92*w,ground-3,min(.132*h,.17*w),f,lapse,night)
   if(f.gates&&!f.done){
    const r=sx*.133,ry=sy*.133
    if(f.started&&f.gates[f.gate+1])ring(g,...pos(...f.gates[f.gate+1]),r,ry,t,true)
    ring(g,...pos(...f.gates[f.gate]),r,ry,lapse)
    if(!s.calm&&f.gate>0&&f.t-f.passed<.36){
     const a=(f.t-f.passed)/.36,[px,py]=pos(...f.gates[f.gate-1])
     g.save();g.globalAlpha=1-a
     for(let j=0;j<16;j++){
      const d=tau*j/16
      const dx=cos(d)*r,dy=sin(d)*ry
      line(g,j%3?'#fff8cd':'#ffae45',2,px+dx*(1+a*.3),py+dy*(1+a*.3),px+dx*(1.15+a*.3),py+dy*(1.15+a*.3))
     }
     g.restore()
    }
   }
   let [x,y]=pos(f.x,f.y)
   const crash=f.done==='bump'
   const down=!f.started||crash||f.done==='land'
   const width=W*(1-.21*f.y-.08*f.x*f.x)
   const flying=atan2(sin(f.heading)*sx,cos(f.heading)*sy)
   // It tumbles onto the side that hit and lies along that leading edge.
   if(crash)rest+=wrap((sin(f.heading)<0?-2.36:2.36)-rest)*(1-exp(-11*dt))
   else rest=flying
   const angle=crash?rest:down?0:flying
   const load=down?.6:f.tension,lean=(f.right-f.left)*.8
   const c=cos(angle),a=sin(angle)
   if(crash)y=ground-(reach(angle)-.012)*width
   if(f.y<.38){
    g.save();g.globalAlpha=.59*clamp(1-f.y/.38)
    disc(g,x+6,ground+3,width*.48,width*.038,'#211c32a0')
    disc(g,x+6,ground+2,width*.36,width*.019,'#17122494')
    g.restore()
   }
   const z=clamp(min(h/420,w/570),.56,2.0)
   const wrists=[]
   for(const i of [-1,1]){
    const hnd=i===-1?0:1,input=hnd?f.right:f.left
    const pull=down?input*.32:input
    const arm=clamp(w*.16,70*z,145*z)
    const ux=(i<0?arm:w-arm)+i*(pull*21*z-2*z*sin(lapse*1.2+i))
    const uy=h-z*(106-42*pull+sin(lapse*1.75+i))
    // The Y-bridle spans the upper spar. Pull either side and its catenary
    // straightens first, with the other side staying attached but sagging.
    const wing=(u,v)=>{
     const dx=u*i*width/200*(1-i*lean*.1)
     const dy=width*(u*i*lean*.065+v*(.84+.25*load))/200
     return [x+c*dx-a*dy,y+a*dx+c*dy]
    }
    const [p,q]=wing(40,19)
    const sag=(.024+(1-f.tension)*.19-.069*pull)*clamp((uy-q)/h,.16,1)*h
    const mx=(ux+p)*.5+f.drift*sag*3,my=(uy+q)*.5+max(0,sag)
    const lead=(color,n)=>{
     g.beginPath();g.moveTo(ux,uy)
     g.quadraticCurveTo(mx,my,p,q);g.strokeStyle=color;g.lineWidth=n;g.stroke()
    }
    lead('#1b1f4071',2.3*z)
    lead(night?'#ffcc7fba':'#fffbdfed',max(.94,1.12*z))
    stream(g,i,tails[hnd],...wing(100,48),width,lapse,f,s.calm&&!crash?0:dt,ground)
    wrists.push({ux,uy,pull,i,hnd,wing})
   }
   sail(g,x,y,width,angle,night,load,lean)
   for(const {wing} of wrists){
    line(g,'#53332ccc',width*.0095,...wing(26,-18),...wing(40,19),...wing(63,12))
    line(g,'#fff2c579',width*.0055,...wing(26,-19),...wing(40,18),...wing(63,11))
    disc(g,...wing(40,18),width*.01,width*.01,navy)
   }
   for(const {ux,uy,pull,i,hnd} of wrists){
    g.save();g.translate(round(ux),round(uy));g.scale(-i*z,z)
    g.rotate(-.04+pull*.1)
    g.drawImage(hands[hnd],-196,-7)
    g.restore()
   }
  }
  return {draw,destroy(){observer.disconnect()}}
 }
 // The hollow rush follows airspeed. A little whine appears only when
 // the lines come tight. Both feed the game's existing ambience control.
 function voice(){
  const a=window.Sound?.ctx,out=window.Sound?.fieldBus
  if(!a||!out)return null
  const src=a.createBufferSource(),buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate)
  const samples=buf.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  src.buffer=buf;src.loop=true
  const rush=a.createBiquadFilter(),sail=a.createGain(),cord=a.createOscillator(),hum=a.createGain()
  rush.type='bandpass';rush.Q.value=.63
  sail.gain.value=hum.gain.value=0
  const pan=a.createStereoPanner?.()||a.createGain()
  pan.connect(out)
  src.connect(rush).connect(sail).connect(pan)
  cord.connect(hum).connect(pan)
  cord.start();src.start()
  let last=-1
  return {update(f,quiet){
   if(a.currentTime-last<.04&&!quiet)return
   last=a.currentTime
   const speed=hypot(f.dx,f.dy),fast=clamp((speed-.19)*2.8)
   const taut=f.tension*clamp(speed*2)
   const vol=quiet||!f.started||f.done?0:1
   pan.pan?.setTargetAtTime(f.x*.65,last,.1)
   rush.frequency.setTargetAtTime(360+fast*1540,last,.065)
   sail.gain.setTargetAtTime(vol*(.004+.041*fast+.047*taut),last,.078)
   cord.frequency.setTargetAtTime(153+131*taut+45*fast,last,.12)
   hum.gain.setTargetAtTime(vol*.005*(taut**3),last,.085)
  },stop(){
   const now=a.currentTime
   for(const ctrl of [hum,sail])ctrl.gain.setTargetAtTime(0,now,.019)
   src.stop(now+.12);cord.stop(now+.12)
   src.onended=()=>pan.disconnect()
  }}
 }
 const seconds=t=>t.toFixed(1)+' s'
 function open(host,s,api){
  const log=s.discover.kite??={flights:0,best:0,landings:0,tricks:{}}
  const root=document.createElement('section')
  root.className='sk-meadow'
  root.innerHTML='<canvas tabindex="0" role="application" aria-label="Two-line stunt kite. Space launches, left and right turn, down lands. M for the flight card."></canvas>'+
   '<div class="sk-mode"><button data-kite="menu" aria-expanded="false"></button><button data-kite="again" aria-label="Reset kite" title="Reset kite (R)">↻</button><span></span></div>'+
   '<div class="sk-caption" role="status"><strong></strong><span></span></div>'+
   '<div class="sk-book" hidden><div><small>Bluebell Meadow</small><h2>Two-line kite</h2>'+
    '<p class="sk-help"></p>'+
    '<nav><button data-kite="free"><b>Free flight</b><span></span></button>'+
    '<button data-kite="gates"><b>Ribbon run</b><span></span></button></nav>'+
    '<p class="sk-records"></p>'+
    '<button data-kite="resume">Back to kite</button></div></div>'
  host.appendChild(root)
  const find=k=>root.querySelector(k)
  const btn=k=>find('[data-kite="'+k+'"]')
  const canvas=find('canvas'),menu=find('.sk-book'),hud=find('.sk-mode span')
  const render=renderer(canvas,s),pointers=new Map(),held=new Set()
  let f=fresh(s.day,log.race),t=0,last=0,raf=0,remain=0
  let audio,keyboard=false,nudge=0,ended=0,tipStart=-10,message='',newBest=false
  const focus=()=>canvas.focus({preventScroll:true})
  function clear(){
   held.clear();pointers.clear();nudge=0;last=0;remain=0
   audio?.update(f,true)
  }
  function reset(race=!!f.gates){
   clear()
   f=fresh(s.day,race)
   log.race=race
   newBest=false;tipStart=-10;message=''
   focus();refresh()
  }
  function show(open){
   clear();menu.hidden=!open
   btn('menu').setAttribute('aria-expanded',String(open))
   if(!open){focus();return}
   const result=log.courseDay===s.day?seconds(log.courseBest):'Five hoops'
   find('.sk-help').textContent=keyboard?
    'Space pulls both lines. Steer with A and D or the arrows. Ease both lines with ↓ to land nose up. R resets.':
    matchMedia('(pointer:coarse)').matches?
     'Hold one side to turn, both for speed. Slide both up to land nose up. With one finger, drag from the middle.':
     'Drag left or right to steer, down for speed and up to land nose up. Or press Space to launch and use the arrow keys.'
   find('[data-kite=free] span').textContent='Loop one way, then the other to trace an eight.'
   find('[data-kite=gates] span').textContent='Fly through the bright hoops in order. '+(result==='Five hoops'?'New route each day.':'Today’s best · '+result)
   find('.sk-records').textContent=letters.map(k=>trickNames[k].replace(' ','\u00a0')+'\u00a0'+(log.tricks[k]||0)).join(', ')+
    (log.best?'\nMost tricks in one flight   '+log.best+' of 4':'')
   for(const [id,mode] of [['free',false],['gates',true]])btn(id).setAttribute('aria-pressed',String(mode===!!f.gates))
   btn('resume').focus({preventScroll:true})
  }
  function choose(id){
   api.fx('cloth',.36)
   if(id==='menu'||id==='resume'){show(menu.hidden);return}
   if(!menu.hidden)show(false)
   if(id==='again')reset()
   else if(!!f.gates!==(id==='gates')){reset(id==='gates');api.save()}
  }
  root.addEventListener('click',e=>{
   if(e.detail)keyboard=false
   const el=e.target.closest('[data-kite]')
   if(el)choose(el.dataset.kite)
   else if(e.target===menu)show(false)
  })
  function put(node,line){if(node.textContent!==line)node.textContent=line}
  const label=find('.sk-caption strong'),hint=find('.sk-caption span')
  function refresh(){
   const race=f.gates,touch=matchMedia('(pointer:coarse)').matches&&!keyboard
   put(btn('menu'),race?'Ribbon run':'Free flight')
   put(hud,race?(f.gate+' / '+race.length+'  ·  '+seconds(f.t)):'')
   btn('again').hidden=!f.started
   let title='',help=''
   if(f.done){
    const scores=Object.keys(f.tricks).map(k=>trickNames[k]+(f.tricks[k]>1?' × '+f.tricks[k]:''))
    if(f.done==='finish'){
     title=(newBest?'Best run today':'Five hoops')+' · '+seconds(f.t)
     help=touch?'Tap the sky to fly again':'Space to fly again'
    }else{
     title=f.done==='land'?'Soft landing':'Back in the grass'
     help=race?f.gate+' of 5 hoops':scores.filter(s=>s!=='Soft landing').join(' · ')
     if(help)help+='   ·   '
     help+=touch?'Tap to relaunch':'Space to relaunch'
    }
   }else if(!f.started){
    if(nudge>0)return
    if(pointers.size||held.size){
     title='Pull the other line too'
     help=touch?'Or tap the kite':'Or press Space'
    }else{
     title=race?'Thread the bright hoops':'Pull both lines to launch'
     help=touch?'Two thumbs or tap the kite':'A + D   ·   Space   ·   or drag the kite'
    }
   }else if(t-tipStart<1.26)title=message
   else if(!race&&f.t>1.6&&f.t<5&&log.flights===1&&!f.moves.length){
    help=touch?'Hold one side to turn':keyboard?'Hold ← or → to turn':'Drag left or right to turn'
   }
   put(label,title);put(hint,help)
   root.classList.toggle('sk-flying',f.started&&!f.done)
   root.classList.toggle('sk-hoops',!!race&&!f.started)
   root.classList.toggle('sk-finish',f.done==='finish')
  }
  // A hand still steering at the last hoop leaves the time on show.
  const settling=()=>f.done&&t-ended<(f.done==='finish'?1.3:.5)
  const prepare=()=>{
   if(!audio)audio=voice()
   if(f.done)reset()
   focus()
  }
  function down(e){
   if(e.button!==0||!menu.hidden)return
   e.preventDefault()
   if(settling())return
   const restart=!!f.done
   keyboard=false;prepare()
   const r=canvas.getBoundingClientRect(),u=(e.clientX-r.x)/r.width
   if(pointers.size>=2)return
   const side=e.pointerType==='mouse'?0:pointers.size||u<.32||u>.68?(u<.5?-1:1):0
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,side,half:u<.5?-1:1,delta:0,pull:0})
   canvas.setPointerCapture(e.pointerId)
   const both=pointers.size===2&&pointers.values().next().value.half!==side
   if(!f.started&&(!side||restart||both))nudge=.16
   refresh()
  }
  function move(e){
   const p=pointers.get(e.pointerId)
   if(!p)return
   const scale=clamp(min(canvas.clientWidth,canvas.clientHeight)*.18,51,112)
   p.delta=clamp((e.clientX-p.x)/scale,-1,1)
   p.pull=clamp((e.clientY-p.y)/scale,-1,1)
  }
  const up=e=>pointers.delete(e.pointerId)
  canvas.onpointerdown=down;canvas.onpointermove=move
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
  const controlKeys=['a','d','s','w',' ','enter','arrowleft','arrowright','arrowup','arrowdown']
  function key(e){
   const k=e.key.toLowerCase()
   if(e.metaKey||e.ctrlKey||e.altKey||k==='tab')return false
   if(k==='escape'){if(!menu.hidden){show(false);return true}return false}
   if(e.repeat)return controlKeys.includes(k)||k==='m'||k==='r'
   keyboard=true
   if(k==='m'){show(menu.hidden);return true}
   if(!menu.hidden)return false
   if(e.target?.tagName==='BUTTON'&&(k===' '||k==='enter'))return false
   if(k==='r'){reset();return true}
   if(!controlKeys.includes(k))return false
   if(settling())return true
   prepare();held.add(k)
   if(!f.started&&['w',' ','enter','arrowup'].includes(k))nudge=.17
   return true
  }
  const release=e=>held.delete(e.key.toLowerCase())
  function controls(){
   if(nudge>0)return [.95,.95]
   const push=held.has('s')||held.has('arrowdown')
   const pull=held.has(' ')||held.has('w')||held.has('enter')||held.has('arrowup')
   let l=held.has('a')||held.has('arrowleft')?1:push?-1:pull?.61:0
   let r=held.has('d')||held.has('arrowright')?1:push?-1:pull?.61:0
   for(const p of pointers.values()){
    if(p.side===0&&pointers.size===1){
     l=clamp(p.pull+max(0,-p.delta),-1,1)
     r=clamp(p.pull+max(0,p.delta),-1,1)
    }else{
     const power=clamp(.86+(p.pull<0?p.pull*2:p.pull*.7),-1,1)
     if(p.half<0)l=power
     else r=power
    }
   }
   return [l,r]
  }
  function mark(id){
   const first=!log.tricks[id]
   log.tricks[id]=(log.tricks[id]||0)+1
   if(id==='eight'&&first)window.Journal?.remember(s,'skyEight','Two loops, one crossover. My first figure eight above Bluebell Meadow.')
   if(id==='land')log.landings++
   log.best=max(log.best,Object.keys(f.tricks).length)
   tipStart=t;message=trickNames[id]
   if(f.tricks[id]>1)message+=' × '+f.tricks[id]
   api.fx(id==='land'?'cloth':'chime',.4)
  }
  function tick(dt){
   if(document.hidden||!menu.hidden)return
   t+=dt
   const [l,r]=controls(),wind=ValleyDay.at(s).wind
   const was=f.started,old=f.moves.length,gate=f.gate,done=f.done
   remain+=dt
   while(remain>=1/120){
    step(f,l,r,wind,1/120)
    remain-=1/120
   }
   nudge=max(0,nudge-dt)
   if(!was&&f.started){log.flights++;api.fx('toss',.49)}
   if(gate!==f.gate)api.fx('chime',.45)
   for(let i=old;i<f.moves.length;i++)mark(f.moves[i].id)
   if(!done&&f.done){
    ended=t
    if(f.done==='finish'){
     if(!log.courseBest)window.Journal?.remember(s,'kiteGates','I threaded all five hoops in the meadow in '+seconds(f.t)+'.')
     if(log.courseDay!==f.day||f.t<log.courseBest){
      log.courseDay=f.day;log.courseBest=f.t;newBest=true
     }
    }else if(f.done==='bump'){
     api.fx('cloth',.71);api.fx('drop',.43)
    }
   }
   if(f.done)settle(f,t,dt)
   if(old!==f.moves.length||done!==f.done||was!==f.started)api.save()
   audio?.update(f,false)
   render.draw(f,t,dt);refresh()
  }
  function frame(now){
   const dt=last?clamp((now-last)*.001,0,.09):0;last=now
   tick(dt);raf=requestAnimationFrame(frame)
  }
  window.addEventListener('keyup',release)
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  focus();tick(0);raf=requestAnimationFrame(frame)
  return {key,destroy(){
   cancelAnimationFrame(raf);render.destroy();audio?.stop()
   window.removeEventListener('keyup',release)
   window.removeEventListener('blur',clear)
   document.removeEventListener('visibilitychange',clear)
   api.save()
  }}
 }
 return {open,sail,model:{fresh,launch,step,course}}
})()
