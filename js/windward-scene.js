/* What the Alpine Start looks like. Air first: every layer further back is
   bluer and paler, and the sky warms with each metre he climbs. The rock is
   painted ahead of time by tools/windward-art.py. Light, ice, weather and
   everything that falls is drawn here from the state in windward.js. */
window.WindwardScene=(()=>{
 'use strict'
 const {SIGN,edge,grip}=ClimbPaint
 const {abs,min,max,sin,cos,PI,hypot,floor,atan2,exp,sign}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)},TAU=PI*2
 const seed=i=>abs(sin(i*531.7+77.1)*9713.3)%1,F=4/3,W=1920,H=4020
 const art={},files=['peaks','peaks-dawn','grotto','back','rock','shelves','billows']
 const SIZE={peaks:[1350,687],'peaks-dawn':[1350,687],back:[1812,1872],grotto:[1623,726]}
 let bits=[],falling=[],dawn=0,ready=false,lit=0
 function load(){
  if(ready)return
  const visit=ready={}
  for(const f of files){const i=new Image();i.onload=()=>{
   if(ready!==visit)return
   // Every layer is kept at the size it is shown, one painted pixel to one
   // on the grid, so a full screen of depth is only a few plain copies.
   const z=SIZE[f],c=canvas(z?z[0]*F:i.width,z?z[1]*F:i.height),g=c.getContext('2d')
   g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);art[f]=c
  }
   const name=`windward-${f}.webp`,src=window.asset?.(name)??`assets/${name}`
   i.src=(f==='rock'||f==='shelves')&&!src.startsWith('data:')?src+'?ridge=2':src
  }
 }
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // One soft disc per colour, stretched to whatever size is needed
 const discs={}
 function disc(rgb,hard=0){
  const id=rgb+hard;if(discs[id])return discs[id]
  const c=canvas(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=8;i++){const u=i/8;q.addColorStop(u,`rgba(${rgb},${hard?u<hard?1:(1-(u-hard)/(1-hard))**2:(1-u)**2.2})`)}
  g.fillStyle=q;g.fillRect(0,0,128,128);return discs[id]=c
 }
 const shine=(g,x,y,r,rgb,a,ry=r)=>{if(a<=.004)return;g.globalAlpha=min(1,a);g.drawImage(disc(rgb),x-r,y-ry,r*2,ry*2)}
 // Four painted cumulus and a rolling sea, all on one sheet
 const PUFF=[[630,0,270,150],[415,0,205,116],[630,0,270,150],[910,0,150,100]]
 const mesh={}
 // Each shelf keeps its own torn edge, so the pieces fit until they don't.
 function piece(a){
  if(mesh[a.i])return mesh[a.i]
  if(!art.shelves)return null
  // Only cut a fracture where two adjoining pieces actually meet.
  // Let each open end of the broken bridge keep its own blue fringe.
  const joined=x=>Windward.shelves.some(q=>q!==a&&q.t===a.t&&(q.l===x||q.r===x))
  const l=joined(a.l)?a.l:a.l-60,r=joined(a.r)?a.r:a.r+60
  const pad=26,x0=l-pad,y0=a.t-26,w=r-l+pad*2,h=a.b-a.t+170
  const c=canvas(Math.ceil(w*F),Math.ceil(h*F)),g=c.getContext('2d')
  g.scale(F,F);g.translate(-x0,-y0);g.beginPath()
  const tear=(x,s,down)=>{for(let i=0;i<=14;i++){const y=y0+(down?i:14-i)/14*h,k=(down?i:14-i);g.lineTo(x+(seed(floor(x)*3+k)-.5)*(k?30:4),y)}}
  tear(l,0,false);tear(r,1,true);g.closePath();g.clip()
  g.drawImage(art.shelves,0,720,1920,915)
  return mesh[a.i]={c,x0,y0,w,h}
 }

 // A snowshoe hare tests the crossing before the first boot lands.
 // Each bound starts and ends on a real shelf. A final short dive passes
 // behind the snow lip, where the tracks stop. The wind flattens its ears.
 const tracks=[
  [[369,3880],[409,3880,.145,14],[573,3810,.48,82],[661,3810,.26,24],[966,3900,.73,115],[1134,3790,.55,106],[1264,3790,.35,41]],
  [[851,2810],[916,2810,.23,19],[1017,2742,.37,74],[1268,2760,.63,85],[1320,2760,.22,20]]
 ]
 let hare=null
 function listen(dt,s,a){
  if(!hare||a.y<hare.path[0][1]-540||a.y>hare.path[0][1]+540){
   // On a reload at the high lantern the player is already beyond
   // the crossing. Keep the prints, but don't run through their boots.
   const path=tracks.find(p=>abs(p[0][1]-a.y)<530)
   hare=path?{path,x:path[0][0],y:path[0][1],age:0,i:0,arc:0,fall:0,prints:[]}:null
   if(path===tracks[1]&&a.rest>=5){hare.hidden=true;hare.prints=path}
  }
  const h=hare
  if(!h||h.hidden)return
  if(!h.i){
   const [x,y]=h.path[0]
   if(a.x<x-200||a.y>y+105||a.y<y-210)return
   h.age+=dt
   if(h.age<.09)return
  }
  const next=h.path[h.i]
  if(!h.i||next&&h.age>=next[2]){
   if(h.i){h.x=next[0];h.y=next[1]}
   h.prints.push([h.x,h.y])
   if(!s.calm)for(let k=0;k<9;k++)add(h.x-6,h.y,-rnd(3,60),-rnd(10,60),rnd(.2,.42),rnd(1,2.3),'snow','#d0eaff')
   h.i++;h.age=0
  }
  const [px,py]=h.path[h.i-1]
  const [tx,ty,time,high]=h.path[h.i]||[px+43,py+62,.44,35]
  const u=clamp((h.age+=dt)/time)
  h.x=mix(px,tx,u);h.y=mix(py,ty,u)-4*high*u*(1-u)
  h.arc=sin(PI*u);h.fall=u
  h.dive=h.i===h.path.length
  h.hidden=h.dive&&u===1
 }
 let pelt
 function snowshoe(g,a,cam,calm){
  const h=hare
  if(!h||abs(cam+270-h.y)>420)return
  g.save()
  for(const [x,y] of h.prints){
   g.fillStyle='#516e9e99'
   for(const i of [0,1]){g.fillRect(x-10+i*3,y+i-2,5,1.5);g.fillRect(x+6+i*3,y+i-2,3,1.5)}
  }
  if(h.hidden){g.restore();return}
  const {x,y,i,arc,fall,path}=h,t=calm?0:a.clock,wind=!calm&&path===tracks[1]?a.gust:0
  const alert=i?0:ease((275-abs(a.x-x))/104),wait=i?0:1
  const reach=arc*ease((fall-.42)*2.5),kick=arc*(1-ease((fall-.39)*2.5))
  if(h.dive){g.beginPath();g.rect(x-40,path.at(-1)[1]-120,80,120);g.clip()}
  // A stepped shelf has two rock tops at the same x. The upper one
  // receives the shadow, even when the lower slab was painted first.
  let foot
  for(const q of Windward.rock)if(x>=q.l&&x<=q.r&&q.t>=y-3&&q.t<y+96&&(!foot||q.t<foot.t))foot=q
  if(foot&&!h.dive){
   const k=clamp(1-(foot.t-y)/96)
   g.fillStyle='rgba(24,43,94,'+(.61*k)+')'
   g.beginPath();g.ellipse(x,foot.t,11+6*k,2,0,0,TAU);g.fill()
  }
  // Keep the tight curls together on a small sprite grid as he turns.
  pelt??=canvas(64,64)
  const b=pelt.getContext('2d')
  b.clearRect(0,0,64,64);b.save();b.translate(32,47)
  coat(b,t,wind,alert,wait,arc,fall,reach,kick)
  b.restore()
  g.translate(SceneRaster.snap(x),SceneRaster.snap(y));g.scale(i?1:-1,1)
  g.imageSmoothingEnabled=false;g.drawImage(pelt,-32,-47)
  g.restore()
 }
 function coat(g,t,wind,alert,wait,arc,fall,reach,kick){
  const ink='#0b1933',dark='#354d79',cool='#7291bb',mid='#a3bcdf',fur='#c7dff4',lit='#fff6ec'
  function oval(x,y,w,h,c,outline=false,r=0){
   g.beginPath();g.ellipse(x,y,w,h,r,0,TAU)
   if(outline){g.lineWidth=2;g.strokeStyle=ink;g.stroke()}
   g.fillStyle=c;g.fill()
  }
  function tufts(x,y,n,w,h){
   for(let k=0;k<n;k++){
    const dx=floor(x+seed(k)*w),dy=floor(y+seed(k+120)*h)
    g.fillStyle=[mid,fur,lit,lit,cool][k%5]
    g.fillRect(dx,dy,2,1)
    g.fillRect(dx-1,dy+1,1,1)
   }
  }
  const chest=wait*(alert*3+sin(t*4)*.43-wind*2)
  const slope=arc*(fall-.54)*.84
  g.translate(0,-9);g.rotate(slope)
  oval(6+7*reach,5,2.6,4.5,dark,true,-reach)
  oval(-14-5*arc,-3,4,4,cool,true);oval(-15-5*arc,-4,3,2.8,lit)
  oval(-1,0,12.6+4*arc,7.8,cool,true)
  oval(-1,-2,12.2+4*arc,6.7,mid)
  oval(-1,-3,11+3*arc,5.7,fur)
  oval(-1,-6,9+2*arc,2.6,lit)
  tufts(-9,-7,19,16,8)
  oval(-4-11*kick+6*reach,7-kick*3,6,1.8,cool,true,kick*.36)
  oval(-6-4*arc,1.5,6.8,6.7,dark)
  oval(-7-4*arc,.7,6.4,6.5,mid)
  oval(-7-4*arc,-1,6,5,fur)
  oval(-9-4*arc,-3,4,3.4,lit)
  tufts(-11-4*arc,-4,14,7,8)
  oval(8+reach*7,4,2,5,cool,true,-1.22*reach)
  oval(9+reach*8,6-reach*2,3,2,fur)
  oval(7,-3-chest*.5,5.5,7.4+chest*.5,mid)
  oval(9,-3-chest*.5,3.5,6.4+chest*.5,fur)
  tufts(5,-5,8,6,7)
  g.translate(9+arc*6,-8-chest-arc*2)
  for(let k=0;k<2;k++){
   g.save();g.translate(-4+4*k,-3)
   g.rotate(-.68+.61*alert+k*.46-arc*(.82+k*.2)+wind*.53+.27*max(0,cos(t*3+k*.7))**14)
   oval(0,-6,2.6,8,ink,true)
   oval(0,-4.6,2.5,6.5,k?lit:cool)
   oval(0,-5,1.3,4.7,k?'#db9499':dark)
   g.restore()
  }
  oval(0,0,6.5,6,cool,true)
  oval(1,-1,5.7,5,fur)
  oval(1,-3,4,2.7,lit)
  tufts(-4,-4,9,4,6)
  const sniff=sin(t*11)*.5*wait
  oval(5,1.5+sniff,4,3,fur)
  const blink=cos(t*2+.7)>.995
  oval(1.9,-1,1.85,blink?.4:2,ink)
  if(!blink){g.fillStyle=lit;g.fillRect(2,-2.4,1.1,1.1)}
  g.fillStyle=ink;g.fillRect(7.5,sniff,1.8,1.5)
  g.fillStyle=dark;g.fillRect(5,3+sniff,2,1)
 }
 function begin(){hare=null;load();bits=[];falling=[];WindwardClimber.begin();dawn=0}
 const add=(x,y,vx,vy,life,size,kind,color,spin=0)=>{if(bits.length<620)bits.push({x,y,vx,vy,life,q:0,size,kind,color,spin,a:Math.random()*6})}
 const rnd=(a,b)=>a+Math.random()*(b-a)
 function advance(dt,s,a,events){
  if(!ready)load()
  WindwardClimber.advance(dt,s,a)
  listen(dt,s,a)
  const goal=a.arrived?.3+.16*ease(a.arrived/6.5):a.best*.3
  dawn+=(goal-dawn)*(1-exp(-dt*(a.arrived?2.5:.8)))
  lit+=((a.aim?1:0)-lit)*(1-exp(-dt*12))
  for(const e of events){
   if(e.type==='land')for(let i=0;i<8+e.force*24;i++){const d=rnd(-1,1);add(e.x+d*12,e.y-1,d*rnd(40,190)*(.5+e.force),-rnd(8,95)*(.4+e.force),rnd(.3,.8),rnd(1.2,3.4),'snow','#eaf8ff')}
   if(e.type==='step')for(let i=0;i<4;i++)add(e.x-a.face*4,e.y-1,-a.face*rnd(10,90),-rnd(15,85),rnd(.25,.5),rnd(1,2.3),'snow','#eaf8ff')
   if(e.type==='jump')for(let i=0;i<9;i++)add(e.x+rnd(-7,7),e.y-1,rnd(-80,80),-rnd(0,55),rnd(.3,.6),rnd(1.2,3),'snow','#eaf8ff')
   if(e.type==='kick'||e.type==='wall'||e.type==='grab')for(let i=0;i<(e.type==='kick'?20:9);i++)add(e.x,e.y+rnd(-8,8),-e.side*rnd(20,190),rnd(-130,70),rnd(.35,.8),rnd(1.2,3.6),'ice',i%3?'#9ff0ff':'#fff',rnd(-9,9))
   if(e.type==='hook')for(let i=0;i<16;i++)add(e.x,e.y,rnd(-130,130),rnd(-60,150),rnd(.3,.8),rnd(1.2,3.4),'ice',i%3?'#8ff0ff':'#fff',rnd(-9,9))
   if(e.type==='hook'&&!s.calm&&(e.i===Windward.eye.i||e.i===Windward.frost.i)){
    const wire=spans(a,s.calm)
    for(let i=0;i<24;i++){
     const x=e.x+(i%2?1:-1)*rnd(20,124),span=wire.find(q=>x>=q.l&&x<=q.r)
     add(x,heightOnWire(span,x),rnd(-16,16),rnd(-48,22),rnd(.32,.68),rnd(1.4,3.2),'snow','#eaf8ff')
    }
   }
   if(e.type==='rattle')for(let i=0;i<10;i++)add(e.x+rnd(-14,14),e.y+rnd(0,16),rnd(-20,20),rnd(0,60),rnd(.5,1),rnd(1.2,2.8),'ice','#dffaff',rnd(-9,9))
   if(e.type==='shatter')for(let i=0;i<54;i++)add(e.x+rnd(-20,20),e.y+rnd(-14,22),rnd(-190,190),rnd(-170,120),rnd(.6,1.7),rnd(2,8),'ice',i%3?'#7fe6fb':'#e9feff',rnd(-9,9))
   if(e.type==='camp')for(let i=0;i<48;i++)add(e.x+rnd(-5,5),e.y-26,rnd(-40,40),-rnd(20,120),rnd(.5,1.2),rnd(1,2.4),'spark','#ffd27a')
   if(e.type==='crack')for(let i=0;i<70;i++)add(e.x+rnd(-220,420),e.y-rnd(230,400),rnd(-20,20),rnd(0,160),rnd(.8,1.8),rnd(1.5,6),i%3?'snow':'ice','#dff6ff',rnd(-8,8))
   if(e.type==='drop'){
    const p=piece(e.a);falling.push({p,a:e.a,q:0,vy:0,y:0,r:0,w:rnd(-.32,.32)})
    for(let i=0;i<46;i++)add(rnd(e.a.l,e.a.r),e.a.t+rnd(0,120),rnd(-90,90),rnd(-120,90),rnd(.5,1.5),rnd(2,7),i%2?'snow':'ice','#cfeeff',rnd(-8,8))
   }
  }
  if(a.mode==='wall'&&a.vy>30&&Math.random()<dt*46)add(a.x+a.wall*10,a.y-rnd(4,46),-a.wall*rnd(10,70),rnd(-70,20),rnd(.3,.7),rnd(1,2.8),'ice','#b9f6ff',rnd(-8,8))
  if(a.line&&a.line.a.load>.7&&Math.random()<dt*36)add(a.line.a.x+rnd(-12,12),a.line.a.y,rnd(-20,20),rnd(0,60),rnd(.5,1),rnd(1.5,4),'ice','#c8f8ff',rnd(-8,8))
  if(a.awake&&Math.random()<dt*30)add(a.x+rnd(-420,420),a.y-rnd(300,380),rnd(-20,20),rnd(100,300),rnd(1.2,2.2),rnd(1.5,6),Math.random()<.5?'ice':'snow','#dff6ff',rnd(-6,6))
  for(const p of bits){
   p.q+=dt;p.vy+=(p.kind==='spark'?-20:p.kind==='ice'?760:210)*dt;p.vx*=1-dt*(p.kind==='snow'?2.6:.7);p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt
  }
  bits=bits.filter(p=>p.q<p.life)
  for(const f of falling){f.q+=dt;if(f.q>.06)f.vy+=980*dt;f.y+=f.vy*dt;f.r+=f.w*dt*min(1,f.q*2)}
  falling=falling.filter(f=>f.y<1100)
  if(a.mode==='tug'&&!a.awake)falling=[]
 }
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const blend=(a,b,u)=>{a=hex(a);b=hex(b);return `rgb(${a.map((v,i)=>Math.round(mix(v,b[i],u)))})`}
 const SKY=[['#030817','#19235c','#3b66b8'],['#0b1c4a','#5b3f86','#7fb6ec'],['#1f4f86','#e0788a','#ffc79a'],['#3f86a8','#ffc987','#fff0cf']]
 const tone=i=>{const u=dawn*2;return u<1?blend(SKY[i][0],SKY[i][1],u):blend(SKY[i][1],SKY[i][2],u-1)}
 function sky(g,x,w,cam,t){
  const q=g.createLinearGradient(0,0,0,470)
  SKY.forEach((_,i)=>q.addColorStop([0,.36,.74,1][i],tone(i)))
  g.fillStyle=q;g.fillRect(x,0,w,540)
  const dark=clamp(1-dawn*1.6),off=x*.96
  if(dark>.02){
   for(let i=0;i<190;i++){
    const sx=x+((seed(i)*1100-(x-off)*.0)%w),sy=seed(i+300)**1.4*360,b=seed(i+900)
    g.globalAlpha=dark*(.25+.75*b)*(.7+.3*sin(t*(1+b*3)+i));g.fillStyle=i%5?'#dff1ff':'#ffe9c8'
    const z=b>.93?2.25:b>.6?1.5:.75;g.fillRect(sx,sy,z,z)
   }
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=dark
   g.drawImage(aurora(t),x,0,w,400);g.restore()
  }
  g.globalAlpha=1
 }
 // Curtains, combed upright. Drawn small and seldom, since they move slowly.
 let veil,reeds,veiled=-9
 function aurora(t){
  if(!veil){
   veil=canvas(300,120)
   reeds=['70,255,190','70,170,255','150,90,255'].map(c=>{const r=canvas(1,64),q=r.getContext('2d'),l=q.createLinearGradient(0,0,0,64);l.addColorStop(0,`rgba(${c},0)`);l.addColorStop(.45,`rgba(${c},.35)`);l.addColorStop(.86,`rgba(${c},1)`);l.addColorStop(1,`rgba(${c},0)`);q.fillStyle=l;q.fillRect(0,0,1,64);return r})
  }
  if(abs(t-veiled)<.06)return veil
  veiled=t
  const g=veil.getContext('2d');g.clearRect(0,0,300,120);g.globalCompositeOperation='lighter'
  for(let k=0;k<3;k++)for(let i=0;i<300;i++){
   const u=i/300,x=i+sin(u*9+t*.13+k*2)*16,foot=58+k*15+sin(u*6.3+t*.17+k*2.1)*17+sin(u*15-t*.21+k)*6
   const ray=.5+.28*sin(u*71+t*.5+k*3)+.22*sin(u*163-t*.8+k),h=34+26*ray+12*sin(u*8+k),band=max(0,sin(u*4.4+k*1.9+t*.06))
   g.globalAlpha=min(1,band*(.12+.34*ray*ray));g.drawImage(reeds[k],x,foot-h,2,h)
  }
  return veil
 }
 function sun(g,x,w,a,t){
  const u=clamp((dawn-.44)/.56)
  if(u<=0)return
  const sx=x+w*.64,sy=mix(330,228,ease(u))
  g.save();g.globalCompositeOperation='lighter'
  shine(g,sx,sy,460,'255,120,60',u*.42);shine(g,sx,sy,170,'255,190,95',u*.6);shine(g,sx,sy,44,'255,248,220',u)
  g.restore()
 }
 function rays(g,x,w,t,cam){
  const u=clamp((dawn-.5)/.5);if(u<=0)return
  const sx=x+w*.64,sy=228
  g.save();g.globalCompositeOperation='lighter';g.translate(sx,sy)
  for(let i=0;i<9;i++){
   const a=i/9*TAU+sin(t*.07+i)*.12+.2
   g.save();g.rotate(a);g.scale(3.1,.75+.35*sin(i*4.1));g.globalAlpha=u*(.4+.25*sin(t*.3+i*2.1));g.drawImage(beam(),-4,-90,270,180);g.restore()
  }
  g.restore()
 }
 function mist(g,x,w,y,h,color,alpha,t,k){
  g.save()
  for(let i=0;i<7;i++){
   const px=x+((seed(i+k*9)*1500+t*(6+i*1.7)-x*(.2+k*.2))%1500+1500)%1500-270,py=y+(seed(i+k*5+40)-.5)*h
   g.globalAlpha=alpha*(.5+.5*seed(i+k));g.drawImage(disc(color),px-260,py-62,520,124)
  }
  g.restore()
 }
 let left=0,wide=960,swell
 const deep=cam=>cam<900?cam:900+(cam-900)*(1080/2580)
 function landscape(g,s,v,t,a,cam){
  load()
  left=v.viewLeft||0;wide=v.viewCenter?(v.viewCenter-left)*2:960
  if(!s.calm)cam+=sin(a.clock*61)*a.shake*a.shake*7
  const jx=s.calm?0:sin(a.clock*53+1)*a.shake*a.shake*6
  const x=left-12,w=wide+24
  t=a.clock
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip()
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
  sky(g,x,w,cam,t);sun(g,x,w,a,t)
  // ---- the range
  // Everything a long way off moves less while he is still down in the gully
  const here=cam;cam=deep(cam)
  const px=left-60-left*.12,py=52-(cam-440)*.13
  const warm=ease((dawn-.12)/.78),low=cam>1840
  if(!low){
   if(warm<.99)plate(g,'peaks',px,py)
   g.globalAlpha=warm;if(warm>0)plate(g,'peaks-dawn',px,py);g.globalAlpha=1
  }
  // ---- the lit grotto low on the climb
  const gy=-185+(1980-cam)*.72
  if(art.grotto&&gy<540){
   plate(g,'grotto',left-90-left*.24,gy)
   g.globalCompositeOperation='lighter'
   for(let i=0;i<5;i++)shine(g,left+180+i*190-left*.2+sin(t*.3+i)*30,gy+330+sin(t*.4+i*2)*40,190,i%2?'20,110,190':'20,170,180',.13+.07*sin(t*.7+i*1.9))
   g.globalCompositeOperation='source-over'
  }
  mist(g,x,w,mix(470,330,clamp((1900-cam)/900)),150,dawn>.6?'255,190,150':'90,150,215',.3,t,0)
  plate(g,'back',-70+left*.16,285-cam*.82)
  mist(g,x,w,420,260,dawn>.6?'255,176,140':'70,130,200',.22,t,1)
  cam=here
  // The painting behind him is a good deal darker than the ground he is on
  g.globalAlpha=.42*(1-dawn);g.fillStyle='#050d2a';g.fillRect(x,0,w,540);g.globalAlpha=1;snowfall(g,x,w,cam,t,.5,70,.5,s)
  // ---- the rock itself
  g.save();g.translate(jx,-cam)
  if(cam<510)cable(g,a,s.calm)
  slice(g,art.rock,0,cam)
  for(const q of Windward.shelves){
   if(a.fallen[q.i]!=null)continue
   const m=piece(q);if(!m||m.y0>cam+560||m.y0+m.h<cam-20)continue
   const live=a.touched[q.i],k=live!=null?min(1,live/q.delay):0,jolt=s.calm?0:k
   g.drawImage(m.c,m.x0+sin(t*67+q.i)*jolt*2.2,m.y0+abs(sin(t*49+q.i))*jolt*2.4,m.w,m.h)
   if(k>0)cracks(g,q,k)
  }
  for(const f of falling){
   if(!f.p)continue
   g.save();g.translate(f.p.x0+f.p.w/2,f.p.y0+f.p.h/2+f.y);g.rotate(f.r);g.drawImage(f.p.c,-f.p.w/2,-f.p.h/2,f.p.w,f.p.h);g.restore()
  }
  snowshoe(g,a,cam,s.calm)
  // New snow is the bright edge here. It only needs marking where it is about to go.
  for(const q of Windward.shelves)if(a.touched[q.i]!=null&&a.fallen[q.i]==null&&q.t>cam-20&&q.t<cam+560)edge(g,{path:[[q.l,q.t],[q.r,q.t]]},a,{loose:true})
  for(const z of Windward.gaps)for(const post of z.posts)if(post.y>cam-10&&post.y<cam+610)streamer(g,post,a,t,s.calm)
  for(const c of Windward.lamps)if(c.y>cam-60&&c.y<cam+620)camp(g,c,Windward.camps.indexOf(c)<=a.rest,t)
  for(const q of Windward.anchors)if(q.y>cam-90&&q.y<cam+600){crystal(g,q,a,t);grip(g,q.x,q.y+2,42,a,{aim:a.aim===q,held:a.line?.a===q,back:q.gone?1-q.gone/.5:null,loose:q.hold<2})}
  for(const k of Windward.spikes)if(k.mode!=='gone'&&k.y+k.drop>cam-90&&k.y+k.drop<cam+600)spike(g,k,t)
  g.restore()
  g.restore();g.globalAlpha=1
 }
 function plate(g,name,x,y){
  const i=art[name];if(!i)return
  x=SceneRaster.snap(x);y=SceneRaster.snap(y)
  // Only the part in view
  const l=max(0,left-14-x),t=max(0,-y),w=min(i.width/F-l,wide+30),h=min(i.height/F-t,540)
  if(w<=0||h<=0)return
  const a=Math.floor(l*F),b=Math.floor(t*F),c=Math.floor(w*F),d=Math.floor(h*F)
  g.imageSmoothingEnabled=false;g.drawImage(i,a,b,c,d,x+a/F,y+b/F,c/F,d/F);g.imageSmoothingEnabled=true
 }
 function slice(g,image,top,cam){
  if(!image)return
  const y=max(0,floor(cam/3)*3-15),h=min(H-y,573),l=max(0,floor(left/3)*3-15),w=min(W-l,floor(wide/3)*3+36)
  g.imageSmoothingEnabled=false;g.drawImage(image,l*F,(y-top)*F,w*F,h*F,l,y,w,h);g.imageSmoothingEnabled=true
 }
 // Hanging by not very much, and it has heard him
 function spike(g,k,t){
  const shake=k.mode==='shake'?sin(t*83+k.i)*2.4:0,w=11,l=k.len
  if(k.mode==='shake')for(const c of [[-9,3],[2,6],[8,2]]){g.fillStyle='#e9fbff';g.fillRect(k.x+c[0],k.y+c[1]+k.q*k.q*300*(.6+seed(c[1])),1.8,2.6)}
  g.save();g.translate(k.x+shake,k.y+k.drop)
  // The root it hangs from stays on the wall
  if(k.mode!=='fall'){g.fillStyle='#d6f3fb';g.beginPath();g.ellipse(0,1,20,6,0,0,TAU);g.fill();g.fillStyle='#4c8fb4';g.beginPath();g.ellipse(0,4,17,4,0,0,TAU);g.fill()}
  g.lineJoin='round'
  for(const [o,s] of k.mode==='fall'?[[0,1]]:[[-11,.42],[12,.55],[0,1]]){
   const h=l*s,b=w*(.4+.6*s)
   const face=(a,c,q)=>{g.fillStyle=q;g.beginPath();g.moveTo(o+a*b,0);g.lineTo(o,h);g.lineTo(o+c*b,0);g.fill()}
   g.strokeStyle='#04163a';g.lineWidth=2.4;g.beginPath();g.moveTo(o-b,0);g.lineTo(o,h);g.lineTo(o+b,0);g.stroke()
   face(-1,1,'#2d7fae');face(-1,.15,'#8fdcf0');face(-.75,-.3,'#f2ffff')
   // The point of it
   const q=(c,u)=>{const f=g.createLinearGradient(0,h*u,0,h*.95);f.addColorStop(0,c+'00');f.addColorStop(.6,c);return f}
   face(-1,1,q('#a81c30',.12));face(-1,.15,q('#ff4a3c',.2));face(-.75,-.3,q('#ffd6c8',.3))
  }
  g.globalCompositeOperation='lighter';shine(g,0,l*.8,40,SIGN.hot,k.mode==='hang'?.34:.8,44)
  g.restore();g.globalAlpha=1
 }
 // The wind, drawn as what it is carrying. A few flakes hurry past first.
 // A pair of survey streamers make the wind readable from either shore.
 // The loose ends stir a moment before the full weight of a gust arrives.
 function streamer(g,post,a,t,calm){
  const p=post.x,wind=max(a.gust,a.lull>0?.32*clamp(1-a.lull/.55):0)
  const theta=1.3*(1-wind),flutter=calm?0:.8+wind*1.3
  g.save();g.translate(p,post.y)
  g.fillStyle='#130f21';g.fillRect(-2,-50,4,51)
  g.fillStyle='#8f5c46';g.fillRect(-1,-49,2,47)
  g.fillStyle='#f4bd77';g.fillRect(-1.5,-49,1,33)
  g.fillStyle='#eff5ff';g.fillRect(-2,-51,4,2)
  g.translate(-1,-46);g.rotate(-theta)
  const hem=u=>u*flutter*(sin(t*(6+5*wind)-u*6+p)+sin(t*4-u*3)*.6)
  g.beginPath()
  for(let j=0;j<=12;j++)g.lineTo(-j*3,hem(j/12)-4+j*.16)
  for(let j=12;j>=0;j--)g.lineTo(-j*3,hem(j/12)+4-j*.16)
  g.closePath();g.lineWidth=1.6;g.strokeStyle='#291627';g.stroke()
  g.fillStyle='#c64828';g.fill();g.clip()
  for(let j=0;j<12;j++){
   const y=hem(j/12)
   g.fillStyle=j===2||j===3?'#f9cf8e':'#ee7439';g.fillRect(-3*j-3,y-4,3.2,3.7)
   g.fillStyle=j===2||j===3?'#d8a064':'#8e3133';g.fillRect(-3*j-3,y+1.9-j*.12,3.2,4)
  }
  g.restore()
 }
 function gale(g,x,w,cam,t,a,s){
  const near=Windward.gaps.some(z=>a.y>z.t-60&&a.y<z.b+20);if(!near)return
  const p=max(a.gust,a.lull>0&&a.lull<.55?.22*(1-a.lull/.55):0);if(p<.02)return
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<(s.calm?26:84)*(.3+.7*p);i++){
   const v=seed(i+610),k=.6+v,sx=x+w-((seed(i*3+11)*1500+t*(760+v*720))%(w+260)),sy=((seed(i*7+3)*620-cam*k*.8+sin(t*2+i)*8)%560+560)%560,l=(34+v*120)*(.4+.6*p)
   g.globalAlpha=p*(.12+.4*v*v);g.fillStyle=i%4?'#cfeeff':'#ffffff';g.fillRect(sx,sy,l,v>.8?2:1.1)
  }
  g.restore();g.globalAlpha=1
 }
 function snowfall(g,x,w,cam,t,depth,n,alpha,s){
  if(s.calm)n*=.3
  const flake=disc(dawn>.7?'255,241,220':'228,244,255',.4)
  for(let i=0;i<n;i++){
   const v=seed(i+depth*97),k=depth*(.6+v*.8)
   const px=x+(((seed(i*3+depth*31)*1300-t*(46+v*60)*k-x*k+sin(t*.8+i)*14)%w)+w)%w,py=(((seed(i*7+5)*640+t*(30+v*44)*k-cam*k)%580)+580)%580-20
   const z=.9+k*1.5*(v>.8?1.7:1)
   g.globalAlpha=alpha*(.35+.65*v);g.drawImage(flake,px-z,py-z,z*2,z*2)
  }
  g.globalAlpha=1
 }
 // One continuous tram wire. The rime he can hook, the short fringe and
 // the powder shaken loose by a catch all sit on the same moving curve.
 function spans(a,calm){
  const {eye,frost}=Windward
  const pull=q=>{
   if(calm)return 0
   const t=a.line?.a===q?a.line.q:0
   return t?8*ease(t/.12)+sin(33*t)*6*exp(-t*4):4*clamp(q.load*2)
  }
  const l=eye.y-14+pull(eye),r=frost.y-14+pull(frost)
  return [{l:-20,r:eye.x,y:360,end:l,bow:8},
   {l:eye.x,r:frost.x,y:l,end:r,bow:12},
   {l:frost.x,r:W+20,y:r,end:205,bow:35}]
 }
 function heightOnWire(q,x){
  const u=(x-q.l)/(q.r-q.l)
  return mix(q.y,q.end,u)+4*q.bow*u*(1-u)
 }
 function cable(g,a,calm){
  const wire=spans(a,calm)
  for(const q of wire)for(let j=0;j<32;j++){
   const x=q.l+14+j*17+seed(j)*8
   if(x>q.r-15)break
   if(x<left-15||x>left+wide+15||seed(j+q.l)>.87)continue
   const y=heightOnWire(q,x),h=4+seed(j+9)*12
   g.fillStyle='#6baddc';g.beginPath();g.moveTo(x-2,y);g.lineTo(x,y+h);g.lineTo(x+2,y);g.fill()
   g.fillStyle='#d5f6ff';g.beginPath();g.moveTo(x-2,y);g.lineTo(x,y+h);g.lineTo(x,y);g.fill()
  }
  for(const [w,c,o] of [[5,'#081024',0],[2.6,'#5d7fa8',-.4],[1,'#e6f8ff',-1.4]]){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-20,360+o)
   for(const q of wire)g.quadraticCurveTo((q.l+q.r)*.5,(q.y+q.end)*.5+2*q.bow+o,q.r,q.end+o)
   g.stroke()
  }
 }
 function cracks(g,q,k){
  g.save();g.strokeStyle='#d9fbff';g.globalAlpha=.35+.6*k;g.lineWidth=1.2
  for(let j=0;j<4;j++){
   let x=mix(q.l,q.r,(j+.5)/4),y=q.t+4;g.beginPath();g.moveTo(x,y)
   for(let i=0;i<9*k;i++){x+=(seed(j*31+i+q.i)-.5)*30;y+=8+seed(i+j)*10;g.lineTo(x,y)}
   g.stroke()
  }
  g.restore()
 }
 function camp(g,c,here,t){
  const x=c.x-c.face*36,y=c.y
  // A lantern on a wand. It is lit once he has been here.
  g.save();g.translate(x,y)
  g.strokeStyle='#0a1024';g.lineWidth=3.4;g.beginPath();g.moveTo(0,1);g.lineTo(0,-34);g.lineTo(c.face*8,-37);g.stroke()
  g.strokeStyle='#a8754a';g.lineWidth=1.6;g.stroke()
  g.translate(c.face*8,-36);g.rotate(sin(t*1.6+x)*.1)
  g.fillStyle='#0a1024';g.beginPath();g.roundRect(-4.6,1,9.2,12.5,2);g.fill()
  g.fillStyle=here?'#ffcf6b':'#35507c';g.beginPath();g.roundRect(-3.2,3.6,6.4,7.4,1.5);g.fill()
  if(here){g.fillStyle='#fff6d2';g.fillRect(-1.2,5,2.4,4.6)}
  g.fillStyle='#8a5a36';g.fillRect(-4.2,1.2,8.4,1.7);g.fillRect(-4.2,11.4,8.4,1.7)
  g.restore()
  if(!here)return
  const f=.85+.1*sin(t*9)+.05*sin(t*23)
  g.save();g.globalCompositeOperation='color-dodge';shine(g,x+c.face*8,y-26,150,'190,105,40',.62*f);g.restore()
  g.save();g.globalCompositeOperation='lighter';shine(g,x+c.face*8,y-26,46,'255,170,70',.6*f);g.restore()
 }
 // Old blue ice. It hums a little brighter when he could reach it.
 function crystal(g,q,a,t){
  const aimed=a.aim===q,held=a.line?.a===q,grow=q.gone?ease(1-q.gone/.5):1
  if(grow<=0)return
  const near=clamp(1.5-hypot(q.x-a.x,q.y-a.y+50)/420),beat=.5+.5*sin(t*2.2+q.i*2)
  q.glow+=((held?1:aimed?.95:.25+near*.35)-q.glow)*.14
  g.save();g.translate(q.x,q.y)
  g.save();g.globalCompositeOperation='color-dodge';shine(g,0,-6,170,'30,120,150',.75*q.glow+.1*beat);g.restore()
  const shake=q.load>.6?(q.load-.6)*1.4:0;g.translate(sin(t*71)*shake,0);g.scale(grow,grow)
  if(q.hold>8){g.fillStyle='#0a1024';g.beginPath();g.arc(0,-14,11,0,TAU);g.fill();g.strokeStyle='#a56a3e';g.lineWidth=3;g.beginPath();g.arc(0,-14,8,0,TAU);g.stroke();g.fillStyle='#e6b06a';g.fillRect(-1.5,-15.5,3,3)}
  // A burst of old ice, each shard with a lit face, a dark face and a core
  for(let j=0;j<9;j++){
   const k=[0,8,1,7,2,6,3,5,4][j],u=(k-4)/4,l=(46-abs(u)*24)*(.78+.4*seed(k+q.i*13)),w=4.4+3.4*seed(k*3+q.i)*(1-abs(u)*.4)
   g.save();g.translate(u*17,-20+abs(u)*3);g.rotate(-u*.52+(seed(k+q.i)-.5)*.16)
   const face=(a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(a,0);g.lineTo(a*.92,l*.7);g.lineTo(0,l);g.lineTo(b*.92,l*.7);g.lineTo(b,0);g.fill()}
   g.strokeStyle='#031338';g.lineWidth=2.2;g.lineJoin='round';g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.92,l*.7);g.lineTo(0,l);g.lineTo(w*.92,l*.7);g.lineTo(w,0);g.stroke()
   if(q.hold<2){face(-w,w,'#86b9d6');face(-w,w*.1,'#d3f0fa');face(-w*.8,-w*.35,'#ffffff');face(w*.45,w*.75,'#a9d4e8')}
   else{face(-w,w,'#0f6fae');face(-w,w*.1,'#4fd0ee');face(-w*.8,-w*.35,'#e9ffff');face(w*.45,w*.75,'#1c9ad0')}
   g.fillStyle='#bff8ff';g.beginPath();g.moveTo(-w*.92,l*.7);g.lineTo(0,l);g.lineTo(w*.1,l*.7);g.fill();g.restore()
  }
  if(q.load>.3){
   g.strokeStyle='#fff';g.lineWidth=1.1;g.globalAlpha=clamp(q.load/q.hold*1.3);g.beginPath()
   for(let j=0;j<4;j++){g.moveTo(-8+j*5,-18);g.lineTo(-5+j*4+seed(j)*5,-6);g.lineTo(-6+j*4,4*min(1,q.load))}
   g.stroke();g.globalAlpha=1
  }
  g.globalCompositeOperation='lighter';shine(g,0,2,64,'70,215,255',q.glow*(.55+.2*beat))
  if(aimed){
   // A thin ring closes on the ice he would catch
   const r=20+5*sin(t*7);g.globalAlpha=.85*lit;g.strokeStyle='#eaffff';g.lineWidth=1.5
   for(let j=0;j<4;j++){g.beginPath();g.arc(0,-2,r,j*PI/2+t*1.4,j*PI/2+t*1.4+.8);g.stroke()}
  }
  g.restore()
 }
 function rope(g,a,t){
  const hand=WindwardClimber.hand(a)
  let from=a.line?.a
  if(a.mode==='tug')from={x:a.camp.x-a.camp.face*36,y:a.camp.y-30}
  if(!from)return
  const q=a.line?clamp(a.line.q/.09):1,x=mix(hand.x,from.x,q),y=mix(hand.y,from.y-(a.line?4:0),q),slack=a.line?max(0,1-a.line.q*5)*22:6
  for(const [w,c] of [[3.8,'#0a1024'],[2.2,'#e5532d'],[.8,'#ffd9a0']]){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(hand.x,hand.y);g.quadraticCurveTo((hand.x+x)/2+sin(t*40)*slack*.3,(hand.y+y)/2+slack,x,y);g.stroke()
  }
  // His axe, bitten in at the far end
  g.save();g.translate(x,y);g.rotate(atan2(y-hand.y,x-hand.x)+PI/2)
  g.strokeStyle='#0a1024';g.lineWidth=4;g.beginPath();g.moveTo(0,15);g.lineTo(0,-3);g.moveTo(-6,-1);g.quadraticCurveTo(2,-7,10,1);g.stroke()
  g.strokeStyle='#d8efff';g.lineWidth=1.9;g.stroke();g.restore()
 }
 let cone
 function beam(){
  if(cone)return cone
  const c=canvas(270,180),g=c.getContext('2d'),d=g.createImageData(270,180)
  for(let y=0;y<180;y++)for(let x=0;x<270;x++){
   const px=x-4,py=y-90,q=abs(atan2(py,px)),r=hypot(px,py)
   const a=px>0?max(0,1-(q/.34)**2)**1.5*max(0,1-r/262)**1.35*min(1,r/9):0,i=(y*270+x)*4
   d.data[i]=255;d.data[i+1]=228;d.data[i+2]=176;d.data[i+3]=a*92
  }
  g.putImageData(d,0,0);return cone=c
 }
 const trail=[]
 function actors(g,s,v,t,a,cam){
  t=a.clock
  // The room has already moved everything to its own height.
  const night=1-dawn,face=a.face
  const speed=hypot(a.vx,a.vy)
  if(a.mode==='swing'||a.mode==='air'&&speed>430)trail.push({x:a.x,y:a.y-32,q:t})
  while(trail.length&&(t-trail[0].q>.26||t<trail[0].q))trail.shift()
  if(trail.length>2&&!s.calm){
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.strokeStyle='#7fe4ff'
   for(let i=1;i<trail.length;i++){const u=i/trail.length;if(hypot(trail[i].x-trail[i-1].x,trail[i].y-trail[i-1].y)>70)continue;g.globalAlpha=u*u*.16;g.lineWidth=2+u*7;g.lineCap='butt';g.beginPath();g.moveTo(trail[i-1].x,trail[i-1].y);g.lineTo(trail[i].x,trail[i].y);g.stroke()}
   g.restore()
  }
  // His lamp picks the rock out of the dark ahead of him.
  const L=WindwardClimber.lamp(a),power=clamp(1.15-dawn*1.05)
  g.save();g.globalCompositeOperation='color-dodge'
  shine(g,a.x+face*26,a.y-34,150,'150,112,70',.62*power);shine(g,L.x+face*118,L.y+8+L.angle*90,185,'185,140,84',.7*power,125)
  g.restore()
  g.save();g.globalCompositeOperation='lighter'
  g.translate(L.x,L.y);g.rotate((L.angle+.04)*face);g.scale(face,1)
  g.globalAlpha=power*.8;g.drawImage(beam(),-4,-90,270,180);g.restore()
  // contact
  const under=Windward.rock.concat(Windward.shelves.filter(q=>a.fallen[q.i]==null)).filter(q=>a.x>q.l-4&&a.x<q.r+4&&q.t>=a.y-3).sort((p,q)=>p.t-q.t)[0]
  if(under&&under.t-a.y<170){const k=1-(under.t-a.y)/170;g.globalAlpha=.5*k;g.fillStyle='#0a1a48';g.beginPath();g.ellipse(a.x,under.t+1,14*(.5+.5*k),2.7,0,0,TAU);g.fill();g.globalAlpha=1}
  rope(g,a,t)
  WindwardClimber.paint(g,s,a,night)
  g.save();g.globalCompositeOperation='lighter';shine(g,L.x+face*3,L.y,19,'255,226,165',.55*power);shine(g,L.x+face*2,L.y,5,'255,255,240',power);g.restore()
  for(const p of bits){
   const u=1-p.q/p.life;g.globalAlpha=clamp(u*1.6)
   if(p.kind==='ice'){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.color;g.beginPath();g.moveTo(-p.size,-p.size*.4);g.lineTo(p.size*.7,-p.size*.6);g.lineTo(p.size,p.size*.5);g.lineTo(-p.size*.3,p.size*.6);g.fill();g.restore()}
   else if(p.kind==='spark'){g.fillStyle=p.color;g.fillRect(p.x,p.y,p.size*u,p.size*u)}
   else g.drawImage(disc('232,246,255',.35),p.x-p.size,p.y-p.size,p.size*2,p.size*2)
  }
  g.globalAlpha=1
  if(a.awake||a.arrived&&a.arrived<5)avalanche(g,a,t,cam)
  weather(g,s,a,t,cam)
 }
 function avalanche(g,a,t,cam){
  const y=a.plume+(a.arrived?a.arrived*150:0)
  if(y>cam+640)return
  const x=left-140,w=wide+280,b=art.billows
  if(!b)return
  if(!swell){
   // The near edge of the slide dissolves into the billows in front of it
   swell=canvas(1300,270);const c=swell.getContext('2d'),q=c.createLinearGradient(0,0,0,120)
   c.drawImage(b,0,300,1300,270,0,0,1300,270);q.addColorStop(0,'#0000');q.addColorStop(1,'#000')
   c.globalCompositeOperation='destination-in';c.fillStyle=q;c.fillRect(0,0,1300,270)
  }
  const sea=(y0,speed,h,from=b,sy=300)=>{
   const o=((t*speed+left*.1)%975+975)%975
   for(let k=0;k<3;k++){const px=x-o+k*975;if(px<x+w)g.drawImage(from,0,sy,1300,270,px,y0,976,h)}
  }
  if(y+190<cam+560){sea(y+190,-30,230);sea(y+410,22,260)}
  sea(y+4,40,250,swell,0)
  // Each one heaves up out of the slide, topples forward and is swallowed.
  for(let row=0;row<3;row++){
   const n=[6,7,6][row]
   for(let i=0;i<n;i++){
    const k=i+row*17,span=1.5+seed(k)*.9,life=((t+seed(k+5)*9)/span)%1,turn=floor((t+seed(k+5)*9)/span),q=PUFF[(k+turn)%4]
    const size=(250+seed(k+2)*150+row*24)*(.72+.42*ease(life)),h=size*q[3]/q[2]
    const px=x+((i+seed(k+turn*3))/n)*w,up=sin(min(1,life*1.25)*PI*.5)*(66-row*12)-max(0,life-.72)*190
    const py=y+84+row*26-up
    g.globalAlpha=clamp(life*7)*clamp((1-life)*4.5)
    g.drawImage(b,...q,px-size/2,py-h*.62,size,h)
   }
  }
  g.globalAlpha=.5;shine(g,left+wide/2,y+66,wide*.8,'150,205,240',.35,70)
  // Blocks turning over in it
  for(let i=0;i<9;i++){
   const l=(t*.8+seed(i+70))%1,px=x+seed(i+20)*w,py=y+40-sin(l*PI)*110,z=8+seed(i+3)*17
   g.save();g.globalAlpha=1;g.translate(px,py);g.rotate(t*(1+seed(i)*2)+i);g.fillStyle='#1d3e70';g.beginPath();g.moveTo(-z,-z*.5);g.lineTo(z*.6,-z*.8);g.lineTo(z,z*.4);g.lineTo(-z*.3,z*.8);g.fill();g.fillStyle='#a5e4f7';g.beginPath();g.moveTo(-z,-z*.5);g.lineTo(z*.6,-z*.8);g.lineTo(z*.2,-z*.1);g.lineTo(-z*.5,0);g.fill();g.restore()
  }
  g.globalAlpha=1
 }
 function weather(g,s,a,t,cam){
  g.save();g.translate(0,cam)
  const x=left-12,w=wide+24
  snowfall(g,x,w,cam,t,1.15,46,.85,s);gale(g,x,w,cam,t,a,s)
  rays(g,x,w,t,cam)
  // Close the corners a little, so the eye stays with the lamp
  const q=g.createRadialGradient(x+w/2,262,170,x+w/2,270,w*.64);q.addColorStop(0,'rgba(3,8,28,0)');q.addColorStop(1,`rgba(3,8,28,${.62-.38*clamp((dawn-.4)*2)})`)
  g.fillStyle=q;g.fillRect(x,0,w,540)
  if(a.arrived&&a.arrived<1.6){g.globalAlpha=(1-a.arrived/1.6)*.25;g.fillStyle='#ffe2b0';g.fillRect(x,0,w,540)}
  g.restore()
 }
 function drop(){
  ready=false;hare=null
  for(const f of files)delete art[f]
 }
 return {get interest(){return hare&&!hare.hidden?{x:hare.x,y:hare.y-16}:null},begin,drop,advance,landscape,actors,art,get dawn(){return dawn},ready:()=>files.every(f=>art[f])}
})()
