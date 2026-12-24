/* What the Weeping Stair looks like. The painted layers come from
   tools/weepingstair-art.py: far towers, a middle row, the rock he climbs and
   a sheet of small things. The water, the moon, the river that comes up and
   everything that shines are drawn here from the state in weepingstair.js. */
window.WeepingstairScene=(()=>{
 'use strict'
 const {SIGN,edge,grip,lane}=ClimbPaint
 const {abs,min,max,sin,cos,PI,hypot,floor,exp,sign}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,TAU=PI*2
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const seed=i=>abs(sin(i*531.7+77.1)*9713.3)%1,rnd=(a,b)=>a+Math.random()*(b-a)
 const F=4/3,W=1920,H=6500,SLICE=1500,FAR=1020/(H-540),MID=2090/(H-540)
 const art={},files=['far','mid','rock','bits']
 const BITS={water:[0,0,220,640],moon:[240,0,400,400],back0:[240,420,216,84],front0:[470,420,216,84],back1:[240,510,132,68],front1:[470,510,132,68],back2:[240,600,200,90],front2:[470,600,200,90],stone0:[700,0,220,250],stone1:[930,0,220,250],near0:[0,720,472,243],near1:[520,720,501,266],near2:[0,980,490,268],near3:[520,1000,488,290]}
 let bits=[],rings=[],trail=[],ready=false,flash=0,full=0,run=0,back=1,left=0,wide=960
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function load(){
  if(ready)return
  // Late images from a previous visit must not rebuild discarded canvases.
  const visit=ready={}
  for(const f of files){const i=new Image();i.onload=()=>{
   if(ready!==visit)return
   if(f==='rock'){const h=SLICE*F;art.rock=Array.from({length:Math.ceil(i.height/h)},(_,k)=>{const c=canvas(i.width,min(h,i.height-k*h));c.getContext('2d').drawImage(i,0,-k*h);return c});return}const c=canvas(i.width,i.height),q=c.getContext('2d');q.drawImage(i,0,0)
   // More air in front of what is behind, so nobody jumps for it
   if(f==='mid'||f==='far'){q.globalCompositeOperation='source-atop';q.fillStyle=f==='mid'?'rgba(62,90,168,.4)':'rgba(84,112,188,.34)';q.fillRect(0,0,c.width,c.height)}
   art[f]=c};i.src=(n=>window.asset?.(n)??'assets/'+n)(`weepingstair-${f}.webp`)}
 }
 const discs={}
 function disc(rgb){
  if(discs[rgb])return discs[rgb]
  const c=canvas(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=8;i++)q.addColorStop(i/8,`rgba(${rgb},${(1-i/8)**2.2})`)
  g.fillStyle=q;g.fillRect(0,0,128,128);return discs[rgb]=c
 }
 const shine=(g,x,y,r,rgb,a,ry=r)=>{if(a<=.004)return;g.globalAlpha=min(1,a);g.drawImage(disc(rgb),x-r,y-ry,r*2,ry*2)}
 // Light that wakes the paint under it
 function glow(g,x,y,r,rgb,power,ry=r){g.save();g.globalCompositeOperation='color-dodge';shine(g,x,y,r,rgb,power,ry);g.restore()}
 const add=(x,y,vx,vy,life,size,kind,color)=>{if(bits.length<640)bits.push({x,y,vx,vy,life,q:0,size,kind,color})}
 function begin(){load();window.LanternwoodScene?.drop();bits=[];rings=[];trail=[];flash=0;full=0;spawn();WindwardClimber.begin()}
 const FOAM=['205,240,255','150,214,255','255,255,255']
 function splash(x,y,n,power,up=1){for(let i=0;i<n;i++)add(x+rnd(-14,14),y+rnd(-6,6),rnd(-150,150)*power,-up*rnd(20,260)*power,rnd(.4,1),rnd(1.2,3.2),'drop',FOAM[i%3])}
 function advance(dt,s,a,events){
  load();WindwardClimber.advance(dt,s,a);swim(dt,s,a)
  const f0=Weepingstair.falls,r0=Weepingstair.rivers
  run+=dt;flash=max(0,flash-dt*.8);full+=((a.flood!=null?1:0)-full)*(1-exp(-dt*1.6))
  back+=((a.flood!=null?-1:a.tide)-back)*(1-exp(-dt*3.4))
  for(const f of r0)f.scroll=(f.scroll??seed(f.i+20)*600)+f.flow*400*dt
  for(const f of f0)f.scroll=(f.scroll??seed(f.i)*600)+f.flow*(f.flow<0?430:360)*dt
  shift+=back*dt
  for(const e of events){
   const wet=e.type!=='fall'&&e.y>6290&&e.x>540&&e.x<1450
   if(wet&&(e.type==='land'||e.type==='step'||e.type==='jump'))ripple(e.x,6303,e.type==='step'?23:39)
   if(e.type==='land'||e.type==='step'&&wet)wet?splash(e.x,e.y,e.type==='land'?16:4,.6):e.type==='land'&&dust(e.x,e.y,5+e.force*14)
   if(e.type==='jump')wet?splash(e.x,e.y,10,.6):dust(e.x,e.y,5)
   if(e.type==='kick'||e.type==='wall'||e.type==='grab')for(let i=0;i<8;i++)add(e.x,e.y+rnd(-8,8),-e.side*rnd(20,120),rnd(-80,60),rnd(.4,.8),rnd(1.2,2.4),'drop','130,170,210')
   if(e.type==='catch'){splash(e.x,e.y,26,.9);rings.push({x:e.x,y:e.y,q:0,r:46})}
   if(e.type==='burst'){splash(e.x,e.y,e.power>500?46:24,e.power>500?1.5:1);rings.push({x:e.x,y:e.y,q:0,r:e.power>500?90:56})}
   if(e.type==='knock'){splash(e.x,e.y,30,1.2);for(let i=0;i<12;i++)add(e.x,e.y,rnd(-160,160),rnd(-160,80),rnd(.4,.9),rnd(1.6,3),'mote','190,210,240')}
   if(e.type==='turn')for(let i=0;i<14;i++)add(rnd(e.f.l,e.f.r),e.y,rnd(-60,60),e.f.want*rnd(60,260),rnd(.5,1.1),rnd(1.4,3),'drop',FOAM[i%3])
   if(e.type==='tide'){flash=max(flash,e.great?1:.5);rings.push({x:e.x,y:e.y-10,q:0,r:e.great?1500:760,slow:true});for(let i=0;i<40;i++){const q=i/40*TAU;add(e.x,e.y-8,cos(q)*rnd(60,260),sin(q)*rnd(40,200)-60,rnd(.7,1.6),rnd(1.4,3.4),'mote','190,235,255')}}
   if(e.type==='lift')for(let i=0;i<24;i++)add(e.x+rnd(-60,60),e.y+rnd(20,110),rnd(-20,20),rnd(20,120),rnd(.6,1.4),rnd(1.4,3),'mote','170,225,255')
   if(e.type==='camp')for(let i=0;i<48;i++)add(e.x+rnd(-5,5),e.y-26,rnd(-40,40),-rnd(20,120),rnd(.5,1.2),rnd(1.2,2.6),'mote','255,210,122')
   if(e.type==='fall'||e.type==='swept')splash(e.x,e.y-24,e.type==='swept'?50:20,1.3)
  }
  const cam=a.y-300
  for(const f of f0){
   if(f.b<cam-80||f.t>cam+640)continue
   // Loose drops at whichever end the water is arriving
   if(Math.random()<dt*46*abs(f.flow)){const up=f.flow<0,y=up?f.t+rnd(-8,20):f.b-rnd(0,20);add(rnd(f.l-4,f.r+4),y,rnd(-90,90),up?-rnd(60,330):-rnd(20,150),rnd(.5,1.2),rnd(1.2,3.2),'drop',FOAM[floor(rnd(0,3))])}
   if(Math.random()<dt*16)add(Math.random()<.5?f.l:f.r,rnd(max(f.t,cam),min(f.b,cam+560)),rnd(-26,26),f.flow*rnd(120,300),rnd(.4,.9),rnd(1,2.2),'drop',FOAM[0])
  }
  for(const f of r0){
   if(f.b<cam-80||f.t>cam+640)continue
   if(Math.random()<dt*46*abs(f.flow))add(f.flow>0?f.r+rnd(-14,10):f.l+rnd(-10,14),f.y+rnd(-44,44),f.flow*rnd(80,300),rnd(-90,40),rnd(.5,1.2),rnd(1.2,3.2),'drop',FOAM[floor(rnd(0,3))])
   // It drips, having nothing under it
   if(Math.random()<dt*14)add(rnd(f.l,f.r),f.b-4,f.flow*60,rnd(0,40),rnd(.5,1),rnd(1,2),'drop',FOAM[0])
  }
  if(a.mode==='drift')for(let i=0;i<3;i++)if(Math.random()<dt*50)add(a.x-sign(a.vx)*rnd(0,40),a.y-rnd(10,50),-a.vx*.2+rnd(-40,40),rnd(-140,60),rnd(.3,.8),rnd(1.4,3),'drop',FOAM[i])
  if(a.mode==='ride')for(let i=0;i<3;i++)if(Math.random()<dt*50)add(a.x+rnd(-14,14),a.y-rnd(0,50),rnd(-120,120),-(a.fall?.flow??0)*rnd(20,160),rnd(.3,.8),rnd(1.4,3),'drop',FOAM[i])
  // Rain, and which way it is going
  if(full>.3&&Math.random()<dt*90*(a.arrived?clamp(1-(a.arrived-4)/5,.12):1))add(rnd(left-40,left+wide+40),cam+rnd(200,680),rnd(-6,6),-rnd(300,700),rnd(.9,1.7),rnd(1,2),'rain','190,230,255')
  if(a.flood!=null)for(let i=0;i<3;i++)if(Math.random()<dt*40&&!a.arrived)add(rnd(left,left+wide),a.flood+rnd(-4,8),rnd(-80,80),-rnd(40,260),rnd(.4,1),rnd(1.4,3.4),'drop',FOAM[i])
  if(a.mode==='tug'&&Math.random()<dt*60)add(a.x+rnd(-14,14),a.y-rnd(0,54),rnd(-20,20),rnd(-10,30),rnd(.5,1.1),rnd(1.4,3),'mote','190,230,255')
  for(const p of bits){
   p.q+=dt
   if(p.kind==='drop')p.vy+=(full>.5?120:640)*dt
   else if(p.kind==='mote'){p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.vy-=14*dt}
   p.x+=p.vx*dt;p.y+=p.vy*dt
  }
  bits=bits.filter(p=>p.q<p.life)
  for(const r of rings)r.q+=dt/(r.slow?1.5:.5)
  rings=rings.filter(r=>r.q<1)
 }
 let shift=0
 const dust=(x,y,n)=>{for(let i=0;i<n;i++)add(x+rnd(-12,12),y-1,rnd(-90,90),-rnd(10,80),rnd(.4,.9),rnd(1.2,2.4),'mote',i%2?'150,220,200':'120,170,190')}
 // One layer, one painted pixel to one on the grid
 function plate(g,i,x,y){
  if(!i)return
  x=SceneRaster.snap(x);y=SceneRaster.snap(y)
  const l=max(0,left-14-x),t=max(0,-y),w=min(i.width/F-l,wide+30),h=min(i.height/F-t,540)
  if(w<=0||h<=0)return
  const a=floor(l*F),b=floor(t*F),c=floor(w*F),d=floor(h*F)
  g.imageSmoothingEnabled=false;g.drawImage(i,a,b,c,d,x+a/F,y+b/F,c/F,d/F);g.imageSmoothingEnabled=true
 }
 function mist(g,x,w,y,h,rgb,alpha,t,k){
  for(let i=0;i<6;i++){
   const px=x+((seed(i+k*9)*1500+t*(5+i*1.6)-x*(.2+k*.2))%1500+1500)%1500-270,py=y+(seed(i+k*5+40)-.5)*h
   g.globalAlpha=alpha*(.5+.5*seed(i+k));g.drawImage(disc(rgb),px-290,py-74,580,148)
  }
  g.globalAlpha=1
 }
 const lift=cam=>clamp(1-cam/(H-540))
 function sky(g,x,w,cam,t){
  const u=lift(cam),q=g.createLinearGradient(0,0,0,540)
  for(const [k,c] of [[0,'#070b28'],[.35,'#142258'],[.68,'#35509a'],[1,'#7a9ad2']])q.addColorStop(k,c)
  g.fillStyle=q;g.fillRect(x,0,w,540)
  // The river of stars, over the river
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<9;i++)shine(g,x+w*(i/8),90+sin(i*1.7)*36+i*18-cam*.02,170,i%2?'96,92,190':'70,120,200',.17,80)
  g.restore()
  for(let i=0;i<190;i++){
   const b=seed(i+900),z=b>.94?2.25:b>.66?1.5:.75,y=seed(i+300)**1.2*430
   g.globalAlpha=(.25+.75*b)*(.65+.35*sin(t*(1+b*2)+i))*clamp(1.15-y/430);g.fillStyle=i%5?'#e2ecff':'#ffe9c8';g.fillRect(x+(seed(i)*1100+1100-left*.03)%w,y,z,z)
  }
  // The moon he is climbing toward. It swells when it has the water.
  const mx=x+w*.62-left*.03,my=mix(118,196,u),r=mix(74,118,u)*(1+full*.12)
  g.globalAlpha=1;g.save();g.globalCompositeOperation='lighter'
  shine(g,mx,my,r*4.6,'90,130,220',.55+.2*full);shine(g,mx,my,r*2.1,'190,214,255',.5+.3*full);g.restore()
  g.globalAlpha=1
  if(art.bits){const [a,b,c,d]=BITS.moon;g.imageSmoothingQuality='high';g.drawImage(art.bits,a,b,c,d,mx-r,my-r,r*2,r*2)}
  if(full>.02){
   // Rings round it, the way there are before weather
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#bcd8ff'
   for(let i=0;i<3;i++){const k=((t*.16+i/3)%1);g.globalAlpha=.28*full*sin(k*PI);g.lineWidth=2.4;g.beginPath();g.arc(mx,my,r*(1.15+k*1.7),0,TAU);g.stroke()}
   g.restore()
  }
 }
 // ---- water. One tile that joins itself, sent whichever way it is going.
 let sheet,pen
 function pour(g,x,y0,y1,w,scroll,cam,power,tint,soft=70){
  if(!art.bits)return
  const top=max(y0,cam-20),end=min(y1,cam+560);if(end<=top)return
  if(!sheet){sheet=canvas(240,800);pen=sheet.getContext('2d')}
  const [,,tw,th]=BITS.water,b=pen,h=Math.ceil((end-top)*F),pw=Math.ceil(w*F),z=max(1,w*F/tw)
  b.globalCompositeOperation='source-over';b.globalAlpha=1;b.clearRect(0,0,240,h+4)
  const lay=(off,al,sx,sw)=>{
   b.globalAlpha=al
   let v=((((top-off)*F)%th)+th)%th,y=0
   while(y<h){const n=min(th-v,h-y+1);b.drawImage(art.bits,sx,floor(v),sw,Math.ceil(n),0,floor(y),pw,Math.ceil(n));y+=n;v=0}
  }
  // A veil behind, and the threads in front of it going faster
  const thin=w<60,part=thin?70:tw
  lay(scroll*.62+211,.8,thin?60:0,part);b.globalCompositeOperation='lighter';lay(scroll,.5,thin?96:0,part)
  b.globalCompositeOperation='source-atop';b.globalAlpha=.32;b.fillStyle=tint;b.fillRect(0,0,pw,h+4)
  // It comes from nowhere and goes back there
  b.globalCompositeOperation='destination-in';b.globalAlpha=1
  const q=b.createLinearGradient(0,(y0-top)*F,0,(y1-top)*F),e=min(.45,soft/(y1-y0))
  q.addColorStop(0,'rgba(0,0,0,.1)');q.addColorStop(e*.3,'#000');q.addColorStop(1-e,'#000');q.addColorStop(1,'#0000');b.fillStyle=q;b.fillRect(0,0,pw,h+4)
  if(thin){const z=b.createLinearGradient(0,0,pw,0);z.addColorStop(0,'#0000');z.addColorStop(.4,'#000');z.addColorStop(.6,'#000');z.addColorStop(1,'#0000');b.fillStyle=z;b.fillRect(0,0,pw,h+4)}
  g.globalAlpha=power;g.imageSmoothingEnabled=false;g.drawImage(sheet,0,0,pw,h,SceneRaster.snap(x-w/2),SceneRaster.snap(top),pw/F,h/F);g.imageSmoothingEnabled=true;g.globalAlpha=1
 }
 function piece(g,name,x,y,al=1){
  if(!art.bits)return
  const [u,v,w,h]=BITS[name];g.globalAlpha=al;g.drawImage(art.bits,u,v,w,h,SceneRaster.snap(x),SceneRaster.snap(y),w/F,h/F);g.globalAlpha=1
 }
 function hoop(g,f,front){
  if(f.half)return
  const n=f.r-f.l>105?0:1,broad=f.r-f.l>200,w=BITS[`back${n}`][2]/F*(broad?2:1),y=f.t-(n?13:20)+sin(run*1.1+f.i)*1.5,name=(front?'front':'back')+n
  // The broad fall has a broad hoop: two ends, and the middle of the ring four times over
  if(broad){if(art.bits){const [u,v,,h]=BITS[name];for(let i=0;i<6;i++)g.drawImage(art.bits,u+(i?i<5?72:144:0),v,72,h,SceneRaster.snap(f.x-w/2)+i*54,SceneRaster.snap(y),54,h/F)}}
  else piece(g,name,f.x-w/2,y)
  if(!front)return
  // The moons on it are lit while the water rises
  const up=clamp(-f.flow),soon=f.left<.55?.5+.5*sin(f.left*34):0
  g.save();g.globalCompositeOperation='lighter';shine(g,f.x,y+(n?30:36),w*.62,'150,225,255',.16+.5*up+.4*soon,20);g.restore()
 }
 function fall(g,f,cam,t,front){
  if(f.b<cam-60||f.t>cam+620)return
  const w=f.r-f.l
  // The broad one is two falls standing shoulder to shoulder
  if(w>200){
   const half=[-1,1].map((d,i)=>({...f,half:true,x:f.x+d*w*.24,l:f.x+d*w*.24-w*.29,r:f.x+d*w*.24+w*.29,i:f.i+i*3,scroll:f.scroll+i*260}))
   if(!front)glow(g,f.x,clamp(cam+270,f.t,f.b),w,'60,100,130',.5,300)
   if(!front)hoop(g,f,false)
   for(const h of half)fall(g,h,cam,t,front)
   if(front)for(const b of Weepingstair.boulders)tumble(g,b,t,true)
   return
  }
  const up=clamp(-f.flow),power=.45+.55*abs(f.flow)
  if(!front){
   hoop(g,f,false)
   glow(g,f.x,clamp(cam+270,f.t,f.b),w*1.5,'60,100,130',.5*power,300)
   pour(g,f.x,f.t+4,f.b,w,f.scroll,cam,.9*power,up?'#9feaff':'#3568c8',f.b>6290?26:110)
   if(up>.05){
    // It stands up out of the hoop, then comes apart
    g.save();g.globalCompositeOperation='lighter'
    for(let i=0;i<9;i++){const k=(t*1.5+i/9)%1,q=(i-4)/4;g.globalAlpha=up*(1-k)*.5;shine(g,f.x+q*w*(.3+k*.32),f.t-8-(1-(1-k)**2)*(52-abs(q)*22),6+k*13,'200,240,255',up*(1-k)*.62)}
    g.restore()
   }
  }
  const end=f.flow<0?f.t+8:f.b-6
  g.save();g.globalCompositeOperation='lighter'
  if(!front)for(let i=0;i<5;i++){const k=(t*.5+i*.2+f.i*.13)%1;shine(g,f.x+(seed(i+f.i*7)-.5)*w*1.5,end-10-k*26,24+k*34,'150,205,245',.34*sin(k*PI)*power,16+k*18)}
  // A few bright strands pass in front of him
  if(front){for(let i=0;i<9;i++){const q=seed(i+f.i*11),y=((q*900+f.scroll*(1.1+q*.4))%(f.b-f.t)+(f.b-f.t))%(f.b-f.t)+f.t;g.globalAlpha=.42*power*clamp((y-f.t)/30)*clamp((f.b-y)/70);g.fillStyle='#e8faff';g.fillRect(f.l+8+seed(i+f.i*3+5)*(w-16),y-22,1.4,44)}}
  g.restore();g.globalAlpha=1
 }
 // Water that lies on its side: the same water, with the page turned
 function brook(g,r,cam,t,front){
  if(r.b<cam-60||r.t>cam+620||r.r<left-60||r.l>left+wide+60)return
  const h=r.b-r.t,power=.45+.55*abs(r.flow),on=clamp(-r.flow)
  g.save();g.transform(0,1,1,0,0,0)
  if(!front){
   for(let y=r.l;y<r.r;y+=580)pour(g,r.y,r.l,r.r,h,r.scroll,y+20,.92*power,on?'#9feaff':'#5b8fe6',60)
   for(const [x,d] of [[r.l,1],[r.r,-1]]){piece(g,'back1',r.y-BITS.back1[2]/F/2,x-(d>0?18:32))}
  }else{
   for(const [x,d] of [[r.l,1],[r.r,-1]])piece(g,'front1',r.y-BITS.front1[2]/F/2,x-(d>0?18:32))
   g.globalCompositeOperation='lighter'
   for(let i=0;i<12;i++){const q=seed(i+r.i*11+40),L=r.r-r.l,x=((q*900+r.scroll*(1.1+q*.4))%L+L)%L+r.l;g.globalAlpha=.42*power*clamp((x-r.l)/40)*clamp((r.r-x)/50);g.fillStyle='#e8faff';g.fillRect(r.t+8+seed(i+r.i*3+5)*(h-16),x-24,1.4,48)}
  }
  g.restore();g.globalAlpha=1
  if(front){
   g.save();g.globalCompositeOperation='lighter'
   // Which end it is making for, and how long it means to keep at it
   const soon=r.left<.6?.5+.5*sin(r.left*34):0,x=r.flow>0?r.r:r.l
   shine(g,x,r.y,60,'150,225,255',(.34+.4*soon)*abs(r.flow),54);shine(g,r.flow>0?r.l:r.r,r.y,46,'150,225,255',.4*soon)
   g.restore();g.globalAlpha=1
   for(const b of Weepingstair.rocks)if(b.y>r.t&&b.y<r.b)tumble(g,b,t,false)
  }
 }
 const lumps={}
 // A stone with the moon on it. `down` and it is on its way somewhere.
 function tumble(g,b,t,down){
  if(b.power<.03)return
  const n=b.i+(down?10:0)
  if(!lumps[n]){
   if(!art.bits)return
   // Out of the same stone as the islands, rounded by the water
   const c=canvas(120,120),q=c.getContext('2d'),R=b.r*F,pts=Array.from({length:16},(_,i)=>{const a=i/16*TAU,d=R*(.93+seed(i+n*13)*.14);return[60+cos(a)*d,60+sin(a)*d*.94]})
   q.beginPath();pts.forEach((p,i)=>{const z=pts[(i+1)%16],m=[(p[0]+z[0])/2,(p[1]+z[1])/2];i?q.quadraticCurveTo(...p,...m):q.moveTo(...m)});q.quadraticCurveTo(...pts[0],(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2);q.closePath()
   q.save();q.clip();const [sx,sy]=BITS[`stone${n%2}`];q.fillStyle='#1b2c56';q.fillRect(0,0,120,120);q.drawImage(art.bits,sx+44+seed(n)*22,sy+49+seed(n+4)*6,68,68,60-R*1.05,60-R*1.05,R*2.1,R*2.1)
   let l=q.createRadialGradient(60-R*.42,60-R*.5,R*.1,60-R*.1,60-R*.1,R*1.15);l.addColorStop(0,'#cfe6ff66');l.addColorStop(.4,'#6f94d022');l.addColorStop(.75,'#0a143c66');l.addColorStop(1,'#050b22dd');q.fillStyle=l;q.fillRect(0,0,120,120);q.restore()
   q.strokeStyle='#050b22';q.lineWidth=2.6;q.stroke()
   lumps[n]=c
  }
  g.save();g.globalAlpha=b.power;g.translate(b.x,b.y);g.rotate(down?t*(b.i%2?.7:-.6)+b.i:sin(t*1.3+b.i)*.05);g.drawImage(lumps[n],-45,-45,90,90);g.restore()
  // Red all the way round: it will knock him out of the water
  g.save();g.globalAlpha=b.power*.95;g.strokeStyle=SIGN.ink;g.lineWidth=5.5;g.beginPath();g.arc(b.x,b.y,b.r+2,0,TAU);g.stroke();g.strokeStyle=SIGN.harm;g.lineWidth=2.6;g.stroke();g.restore()
  // The water breaks on it
  g.save();g.globalCompositeOperation='lighter';shine(g,b.x,b.y,b.r*2.1,SIGN.hot,.5*b.power);g.strokeStyle='#dff6ff';g.lineCap='round'
  for(let i=0;i<4;i++){const k=(t*1.9+i*.25)%1;g.globalAlpha=b.power*.6*sin(k*PI);g.lineWidth=2.2-k;g.beginPath()
   if(down){g.arc(b.x,b.y,b.r+4+k*9,.25+k*.3,PI-.25-k*.3)}else g.arc(b.x,b.y,b.r+4+k*9,PI*.62+k*.2,PI*1.38-k*.2)
   g.stroke()}
  shine(g,b.x-(down?0:b.r),b.y+(down?b.r:0),24,'200,240,255',.45*b.power);g.restore();g.globalAlpha=1
 }
 function well(g,w,a,t){
  const n=w.great?0:2,bw=BITS[`back${n}`][2]/F,ry=n?15:16.5,on=clamp(1-w.hit/1.4),lit=w.great?(a.flood!=null?1:.55+.2*sin(t*2)):.55+.15*sin(t*1.7)
  // Set into the ground: only its lip is above the moss.
  const y=w.y-7
  g.save();g.beginPath();g.rect(w.x-90,y-40,180,62);g.clip()
  piece(g,`back${n}`,w.x-bw/2,y-ry-3)
  g.fillStyle='#0b2350';g.beginPath();g.ellipse(w.x,y,bw/2-8,ry-4,0,0,TAU);g.fill()
  g.save();g.beginPath();g.ellipse(w.x,y,bw/2-8,ry-4,0,0,TAU);g.clip();g.globalCompositeOperation='lighter'
  shine(g,w.x,y,bw*.6,'110,190,255',.8*lit,ry*1.4);g.fillStyle='#eaf8ff';g.globalAlpha=.6+.4*lit
  // The moon, lying in it in pieces
  for(let i=-5;i<=5;i++){const l=(1-(i/5.6)**2)**.5*20*(.85+.15*sin(t*3+i*1.7));g.fillRect(w.x-l+sin(t*2.2+i)*2.4,y+i*1.9-.6,l*2,1.3)}
  g.restore();piece(g,`front${n}`,w.x-bw/2,y-ry-3);g.restore()
  glow(g,w.x,y-6,130+90*on,'70,120,150',.55*lit+.4*on)
  g.save();g.globalCompositeOperation='lighter';shine(g,w.x,y-4,70+60*on,'130,205,255',.34*lit+.5*on,26+50*on)
  // A thin light stands on it, so it can be seen from below
  g.globalAlpha=.12*lit+.3*on;for(const k of [16,7]){const q=g.createLinearGradient(0,y-190,0,y);q.addColorStop(0,'rgba(170,225,255,0)');q.addColorStop(1,'rgba(170,225,255,1)');g.fillStyle=q;g.fillRect(w.x-k,y-190,k*2,190)}
  g.restore();g.globalAlpha=1
 }
 // A moon of beaten silver on a long chain
 function bell(g,m,a,t){
  const u=m.hit,sw=sin(t*1.1+m.i)*.05+(u<3?exp(-u*1.3)*sin(u*9)*.6:0),b=u<1?1-u:0,L=230
  glow(g,m.x,m.y,170+80*b,'80,120,150',.7+.3*b)
  g.save();g.translate(m.x,m.y-L);g.rotate(sw);g.strokeStyle='#0a1230';g.lineWidth=3;g.beginPath();g.moveTo(0,-400);g.lineTo(0,L-30);g.stroke()
  g.strokeStyle='#8fb2dc';g.lineWidth=1.1;g.setLineDash([4,2.4]);g.stroke();g.setLineDash([])
  g.translate(0,L)
  const moon=(r,o)=>{g.beginPath();g.arc(0,0,r,.6-o,TAU-.6+o);const c=cos(.6-o)*r,q=sin(.6-o)*r,m=r*.36;g.arc(m,0,hypot(c-m,q),-Math.atan2(q,c-m),Math.atan2(q,c-m),true);g.closePath()}
  g.rotate(-.75);moon(33,.05);g.fillStyle='#0a1230';g.fill()
  const q=g.createLinearGradient(-26,-26,22,26);q.addColorStop(0,'#ffffff');q.addColorStop(.4,'#b8dcff');q.addColorStop(1,'#4a78c0');moon(30,0);g.fillStyle=q;g.fill();g.rotate(.75)
  g.fillStyle='#0a1230';g.beginPath();g.arc(0,-3,7.4,0,TAU);g.fill();g.fillStyle='#fff3c8';g.beginPath();g.arc(0,-3,5.6,0,TAU);g.fill()
  g.globalCompositeOperation='lighter';shine(g,0,0,58+30*b,'150,210,255',.55+.45*b);shine(g,0,-3,17,'255,244,200',.8)
  for(let i=0;i<2;i++){const k=(t*.45+i*.5)%1;g.globalAlpha=.3*(1-k);g.strokeStyle='#cfeaff';g.lineWidth=1.3;g.beginPath();g.arc(0,0,34+k*24,0,TAU);g.stroke()}
  g.restore();g.globalAlpha=1;grip(g,m.x-sin(sw)*L,m.y-L+cos(sw)*L,42,a)
 }
 function camp(g,c,here,t){
  const x=c.x-c.face*36,y=Weepingstair.surface(x,c.y-40,c.y+40)??c.y
  g.save();g.translate(x,y);g.strokeStyle='#060b20';g.lineWidth=3.4;g.beginPath();g.moveTo(0,3);g.lineTo(0,-34);g.quadraticCurveTo(0,-40,c.face*8,-38);g.stroke()
  g.strokeStyle='#8496b8';g.lineWidth=1.5;g.stroke();g.translate(c.face*8,-37);g.rotate(sin(t*1.3+x)*.08)
  g.fillStyle='#060b20';g.beginPath();g.roundRect(-4.6,1,9.2,12.5,2);g.fill();g.fillStyle=here?'#ffcf6b':'#31507e';g.beginPath();g.roundRect(-3.2,3.6,6.4,7.4,1.5);g.fill()
  if(here){g.fillStyle='#fff6d2';g.fillRect(-1.2,5,2.4,4.6)}
  g.fillStyle='#71522f';g.fillRect(-4.2,1.2,8.4,1.7);g.fillRect(-4.2,11.4,8.4,1.7);g.restore()
  if(!here)return
  const f=.85+.1*sin(t*9)+.05*sin(t*23);glow(g,x+c.face*8,y-26,150,'190,115,50',.62*f)
  g.save();g.globalCompositeOperation='lighter';shine(g,x+c.face*8,y-26,46,'255,170,70',.6*f);g.restore()
 }
 function landscape(g,s,v,a,cam){
  load()
  left=v.viewLeft||0;wide=v.viewCenter?(v.viewCenter-left)*2:960
  const x=left-12,w=wide+24,t=a.clock,deep=1-lift(cam)
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip()
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
  sky(g,x,w,cam,t)
  // Threads of water a long way off, and they mind the moon as well
  const threads=(k,n,o,lo,hi,wd,al)=>{for(let i=0;i<n;i++){const px=seed(i+o)*(960+960*k)+left*(1-k),y0=mix(lo,hi,seed(i+o+30)),l=mix(420,900,seed(i+o+60));if(px<x-30||px>x+w+30)continue
   g.save();g.translate(0,-cam*k);pour(g,px,y0,y0+l,wd*(.7+seed(i+o+3)*.7),shift*150+seed(i)*500,cam*k,al,'#5f86d8',160);g.restore()}}
  plate(g,art.far,left*.5,-cam*FAR);threads(FAR,7,5,300,1150,15,.5)
  mist(g,x,w,mix(440,320,deep),240,'110,140,215',.26,t,0)
  threads(MID,7,50,300,2300,26,.62);plate(g,art.mid,left*.38,-cam*MID)
  mist(g,x,w,mix(480,410,deep),200,'80,120,200',.22,t,1)
  g.save();g.translate(0,-cam)
  for(const f of Weepingstair.falls)fall(g,f,cam,t,false)
  for(const r of Weepingstair.rivers)brook(g,r,cam,t,false)
  for(const m of Weepingstair.moons)if(m.y>cam-120&&m.y<cam+900)bell(g,m,a,t)
  if(cam>H-900)stream(g,t)
  rock(g,cam)
  for(const q of Weepingstair.stones)boulder(g,q,t,cam)
  for(const w of Weepingstair.wells)if(w.y>cam-60&&w.y<cam+700)well(g,w,a,t)
  for(const q of Weepingstair.paths)if(q.path[0][1]>cam-60&&q.path[0][1]<cam+620)edge(g,q,a)
  for(const q of Weepingstair.stones)if(q.y>cam-60&&q.y<cam+620)edge(g,q.surface,a)
  fish(g,cam,false)
  // Which water is going his way
  for(const f of Weepingstair.falls)if(f.flow<-.2&&f.t<cam+600&&f.b>cam-60){
   const l=max(f.t+16,cam-150),b=min(f.b-14,cam+690),w=f.r-f.l
   for(const o of w>200?[-.25,.25]:[0]){g.save();g.beginPath();g.rect(f.l,cam-60,w,660);g.clip();lane(g,f.x+o*w,f.b-14,f.x+o*w,f.t+16,a,{speed:150,al:clamp(-f.flow*1.4-.2)});g.restore()}
  }
  for(const r of Weepingstair.rivers)if(r.t<cam+600&&r.b>cam-60&&abs(r.flow)>.2){const e=r.flow>0;lane(g,e?r.l+20:r.r-20,r.y,e?r.r-20:r.l+20,r.y,a,{speed:150,al:clamp(abs(r.flow)*1.4-.2)})}
  for(const c of Weepingstair.lamps)if(c.y>cam-60&&c.y<cam+620)camp(g,c,Weepingstair.camps.indexOf(c)<=a.rest,t)
  g.restore();g.restore();g.globalAlpha=1
 }
 function rock(g,cam){
  const i=art.rock;if(!i)return
  const y=max(0,floor(cam/3)*3-15),h=min(H-y,573),l=max(0,floor(left/3)*3-15),w=min(W-l,floor(wide/3)*3+36)
  g.imageSmoothingEnabled=false
  for(let k=floor(y/SLICE);k*SLICE<y+h&&k<i.length;k++){const t=max(y,k*SLICE),d=min(y+h,(k+1)*SLICE)-t;if(d>0)g.drawImage(i[k],l*F,(t-k*SLICE)*F,w*F,d*F,l,t,w,d)}
  g.imageSmoothingEnabled=true
 }
 function boulder(g,q,t,cam){
  if(q.y<cam-60||q.y>cam+640)return
  const y=q.y-25.5+(q.held?0:sin(t*1.2+q.i*2)*1.5)
  piece(g,`stone${q.i%2}`,q.l-15,y)
  g.save();g.globalCompositeOperation='lighter';const b=q.held?clamp(q.v/120+.25):.22+.1*sin(t*2)
  shine(g,(q.l+q.r)/2,q.y+92,62,'140,215,255',.7*b,38);shine(g,(q.l+q.r)/2,q.y+3,74,'150,225,255',.34*b,9);g.restore()
 }
 // Moon trout feed in the bottom pool. As the boots draw near they
 // break the surface, dive into the returning current and run up the gorge.
 let school=[],interest=null,wakes=[]
 function spawn(){
  interest=null;wakes=[]
  school=[]
  for(const i of [0,1,2,5,8,10,12]){
   const f=Weepingstair.falls[i]
   for(let j=0;j<(i===0?3:2);j++)school.push({f,j,x:0,y:0,angle:0,light:0,start:null,tail:j*2})
  }
 }
 function ripple(x,y,r){wakes.push({x,y,r,q:0})}
 function swim(dt,s,a){
  interest=null
  let nearest=270
  const t=a.clock
  for(const b of school){
   const {f,j}=b,pool=f.i===0,w=f.r-f.l
   const length=pool?f.b-f.t:min(330,f.b-f.t-16)
   if(b.start==null&&f.flow<-.3&&f.left>1.5&&a.mode!=='tug'){
    // Long falls can span two screens. Leave this run of trout for
    // when the climber reaches the stretch they actually swim through.
    const near=pool?a.x>275&&a.x<1100&&a.y>6000:abs(a.x-f.x)<292&&a.y>f.t-35&&a.y<f.t+length+155
    if(near)b.start=t+j*.16
   }
   b.light=0;b.facing=-1
   const u=b.start==null?-1:t-b.start
   const bank=f.x+w*(j===1?-.27:.25),leap=pool?.78:0
   const crest=leap+length/465,from=805+56*j
   if(u>crest+.9)continue
   if(u<0){
    if(!pool)continue
    b.x=from+sin(t*1.55+j)*14;b.y=6335+8*sin(t*2+j)+j*12
    b.angle=PI+sin(t*1.8+j)*.12;b.light=.83
   }else if(u<leap){
    const p=u/leap,end=bank-6,v=clamp(p/.16)
    const x=mix(from,end,p),r=66+j*16
    b.x=x+sin(b.start*1.55+j)*14*(1-v)
    b.y=6301+((1-v)*(34+8*sin(b.start*2+j)+j*12))-4*r*p*(1-p)
    b.angle=Math.atan2(4*r*(2*p-1),end-from)
    b.light=1
    if(p>.07&&!b.broke){
     b.broke=true;ripple(x,6302,34)
     if(!j)Climb.encounter(s,x)
     if(!s.calm)splash(x,6302,7,.53)
    }
   }else if(u<crest){
    // Briefly disappear in the white foam, then turn nose-up.
    const p=(u-leap)/(crest-leap),turn=pool?ease(p*9):1
    b.x=bank+sin(t*8+j)*6;b.y=f.t+length*(1-p)+(1-turn)*76*p*10
    b.angle=mix(-PI*1.34,-PI*.5+cos(t*8+j)*.15,turn)
    b.facing=j===1?1:-1
    b.light=clamp(-f.flow)*.84*(pool?.3+.7*turn:clamp(p*7))
    if(pool&&!b.entered){
     b.entered=true;ripple(bank,6302,42)
     if(!s.calm)splash(bank,6302,10,.65)
    }
   }else{
    // Sail back through the same silver hoop, folding into the spray.
    // Commit to one arc even if Less motion changes mid-leap.
    const p=(u-crest)/(.8-j*.07),d=j===1?1:-1,r=b.arc??=(116-j*37)*(s.calm?.5:1)
    b.x=bank+d*w*.33*p;b.y=f.t+20*p-4*r*p*(1-p)
    b.angle=Math.atan2(20+4*r*(2*p-1),d*w*.33)
    b.facing=d
    b.light=clamp((1.05-p)*6)*clamp(-f.flow*2)
    if(p>.945&&!b.dived&&b.light>.25){
     b.dived=true
     if(!j&&!pool)Climb.encounter(s,b.x)
     if(!s.calm)splash(b.x,f.t,7,.55)
    }
   }
   b.tail+=dt*(s.calm?10:u<0?13:29)
   const r=hypot(a.x-b.x,a.y-26-b.y)
   if(b.light>.4&&r<nearest){interest=b;nearest=r}
  }
  for(const w of wakes)w.q+=dt/.78
  wakes=wakes.filter(w=>w.q<1)
 }
 // Paint one blue-backed fish on the scene grid. The flank stays silver
 // while the dark caudal fin folds in and out of the light.
 let trout
 function scales(){
  if(trout)return trout
  const rows=[
   '.................00',
   '................0130',
   '00.............01230',
   '01300.........01223400000000',
   '012310.....0001223444555654300',
   '.0123300001345345656655666644300',
   '..0123344445123454342455676566530',
   '..0134454345456454454356789006650',
   '..01233455566576567667656890665530',
   '.012330001456777887888756988777660',
   '013310...012233556677887998776510',
   '01300.......01230122334aa431100',
   '00...........010...0133a100',
   '...................00']
  const colors=['#0e1c48','#143769','#1d5a8e','#208cc4','#36b7d7','#71e5f0','#bef8ff','#fff4c1','#ffe297','#e59063','#cf6552']
  const c=canvas(35,14),g=c.getContext('2d')
  rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!=='.'){g.fillStyle=colors[parseInt(row[x],16)];g.fillRect(x,y,1,1)}})
  return trout=c
 }
 function fish(g,cam,pool){
  for(const b of school){
   if(!b.light||b.x<left-35||b.x>left+wide+35||b.y<cam-30||b.y>cam+574||(b.y>6300)!==pool)continue
   g.save();g.translate(SceneRaster.snap(b.x),SceneRaster.snap(b.y))
   const al=b.light*(pool?.74:1)
   g.save();g.globalCompositeOperation='lighter';shine(g,0,0,32,'80,209,255',al*.57);g.restore()
   g.rotate(b.angle)
   const z=1.22-b.j*.18
   g.scale(z,b.facing*z)
   g.imageSmoothingEnabled=false;g.globalAlpha=al
   const image=scales()
   g.drawImage(image,14,0,21,14,-4,-8,21,14)
   for(let x=0;x<14;x+=2){
    const bend=(1-x/14)**2*4.5*sin(b.tail+x*.13)
    g.drawImage(image,x,0,2,14,x-18,Math.round(bend)-8,2,14)
   }
   g.restore()
  }
 }
 function ripples(g){
  g.save()
  for(const w of wakes){
   const r=w.r*(1-(1-w.q)**2)
   g.globalAlpha=(1-w.q)*.85
   g.strokeStyle='#c5f2ff';g.lineWidth=1.4;g.beginPath();g.ellipse(w.x,w.y,r,r*.13,0,0,TAU);g.stroke()
  }
  g.restore()
 }
 // Ankle deep over the floor of the gorge
 function stream(g,t){
  g.save();const q=g.createLinearGradient(0,6290,0,6360);q.addColorStop(0,'#2a62a8');q.addColorStop(1,'#0b1c48');g.fillStyle=q;g.fillRect(548,6297,900,40);g.restore()
 }
 function shallows(g,t,cam){
  g.save();g.beginPath();g.moveTo(540,6280);g.quadraticCurveTo(566,6340,690,6500);g.lineTo(1310,6500);g.quadraticCurveTo(1434,6340,1460,6280);g.closePath();g.clip()
  const q=g.createLinearGradient(0,6296,0,6430);q.addColorStop(0,'rgba(92,160,226,.62)');q.addColorStop(.2,'rgba(36,84,160,.8)');q.addColorStop(1,'rgba(7,17,52,.94)')
  g.fillStyle=q;g.beginPath();g.moveTo(530,6500);for(let x=530;x<=1470;x+=14)g.lineTo(x,6301+sin(x*.03+t*2)*1.1+sin(x*.011-t*1.3)*1.4);g.lineTo(1470,6500);g.fill()
  g.globalCompositeOperation='lighter'
  for(let i=0;i<70;i++){const y=6303+(i/70)**1.5*80,x=546+((seed(i)*908+t*(10+seed(i+9)*26))%908),l=(12+seed(i+4)*46)*(.6+.4*sin(t*1.6+i*3));g.globalAlpha=.42*(1-i/80);g.fillStyle=i%3?'#8fd0ff':'#e8f6ff';g.fillRect(x-l/2,y,l,1.2)}
  g.restore();g.globalAlpha=1
  fish(g,cam,true);ripples(g)
  // Its banks
  if(art.bits)for(const [n,x,y,z,f] of [[1,626,6466,.8,0],[0,548,6406,.74,1],[1,1372,6468,.8,1],[3,1440,6450,.7,0]]){const [u,v,w,h]=BITS['near'+n];g.save();g.translate(x,y);g.scale(f?-z:z,z);g.drawImage(art.bits,u,v,w,h,-w*.375,-h*.75,w*.75,h*.75);g.restore()}
 }
 // The river, on its way up with everything it has picked up
 function river(g,a,t,cam){
  const y=a.flood;if(y==null||y>cam+640)return
  const x=left-12,w=wide+24,still=a.arrived?clamp((a.arrived-1)/3):0,swell=mix(1,.12,still)
  const top=(q,k)=>y+(sin(q*.012+t*3.1+k)*9+sin(q*.031-t*4.3+k*2)*5+sin(q*.07+t*6)*2)*swell
  const path=(k,o)=>{g.beginPath();g.moveTo(x,cam+580);for(let q=x;q<=x+w+12;q+=12)g.lineTo(q,top(q,k)+o);g.lineTo(x+w+12,cam+580)}
  const q=g.createLinearGradient(0,y-10,0,y+330);q.addColorStop(0,'rgba(120,196,246,.8)');q.addColorStop(.12,'rgba(48,112,196,.84)');q.addColorStop(.5,'rgba(18,48,116,.93)');q.addColorStop(1,'rgba(6,14,48,.98)')
  g.globalAlpha=.5;g.fillStyle='#6fb4ee';path(2,-9);g.fill();g.globalAlpha=1;g.fillStyle=q;path(0,0);g.fill()
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
  for(const [wd,al,o] of [[9,.2,1],[2.6,.9,0]]){g.lineWidth=wd;g.globalAlpha=al*mix(.25,.45,still);g.strokeStyle='#dff5ff';g.beginPath();for(let q=x;q<=x+w+12;q+=12)g.lineTo(q,top(q,0)+o);g.stroke()}
  // Until it settles, the edge of it is as red as anything else that would take him
  if(still<1){g.globalCompositeOperation='source-over';g.globalAlpha=.95*(1-still);g.strokeStyle=SIGN.harm;g.lineWidth=3.4;g.beginPath();for(let q=x;q<=x+w+12;q+=12)g.lineTo(q,top(q,0)-1);g.stroke();g.globalAlpha=.28*(1-still);g.lineWidth=14;g.stroke();g.globalCompositeOperation='lighter'}
  for(let i=0;i<90;i++){
   const d=(i/90)**1.4*250,px=x+((seed(i)*w*1.2+t*(20+seed(i+2)*60)*(1-still*.8))%(w*1.1)),l=(16+seed(i+4)*70)*(.6+.4*sin(t*2+i))
   g.globalAlpha=.34*(1-d/270);g.fillStyle=i%4?'#7fc4ff':'#ffffff';g.fillRect(px-l/2,top(px,0)+7+d,l,1.4)
  }
  // When it settles, the moon is in it
  if(still){const mx=x+w*.62-left*.03;for(let i=0;i<34;i++){const d=8+i*5.2,l=(64-i*.8)*(.55+.45*sin(t*1.7+i*2.3));g.globalAlpha=still*.7*(1-i/40);g.fillStyle='#f4f8ff';g.fillRect(mx-l+sin(t+i)*7,y+d,l*2,2)}shine(g,mx,y+70,190,'170,205,255',still*.5,120)}
  g.restore();g.globalAlpha=1
 }
 function actors(g,s,v,a,cam){
  const t=a.clock,speed=hypot(a.vx,a.vy)
  if(a.mode==='ride'||a.mode==='drift'||a.mode==='air'&&speed>470)trail.push({x:a.x,y:a.y-32,q:t})
  while(trail.length&&(t-trail[0].q>.32||t<trail[0].q))trail.shift()
  if(trail.length>2&&!s.calm){
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#9fdcff'
   for(let i=1;i<trail.length;i++){const u=i/trail.length;if(hypot(trail[i].x-trail[i-1].x,trail[i].y-trail[i-1].y)>70)continue;g.globalAlpha=u*u*.2;g.lineWidth=2+u*9;g.beginPath();g.moveTo(trail[i-1].x,trail[i-1].y);g.lineTo(trail[i].x,trail[i].y);g.stroke()}
   g.restore()
  }
  const under=a.mode==='ground'?null:Weepingstair.surface(a.x,a.y-2,a.y+170)
  if(under!=null){const k=1-(under-a.y)/170;g.globalAlpha=.45*k;g.fillStyle='#030818';g.beginPath();g.ellipse(a.x,under+1,14*(.5+.5*k),2.7,0,0,TAU);g.fill();g.globalAlpha=1}
  glow(g,a.x,a.y-32,130,'92,92,96',.6)
  if(a.mode==='tug'){g.save();g.globalCompositeOperation='lighter';shine(g,a.x,a.y-30,70,'150,210,255',.6);g.restore()}
  WindwardClimber.paint(g,s,a,0)
  if(a.fall){
   // He breaks the water. It closes again behind him.
   const d=sign(a.fall.flow)||-1;g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#e6faff';g.lineCap='round'
   for(let i=0;i<5;i++){const k=(t*2.4+i*.2)%1;g.globalAlpha=.5*sin(k*PI);g.lineWidth=2.4-k;g.beginPath();const y=a.y-30+d*(34-k*78),r=9+k*17;g.moveTo(a.x-r,y-d*9);g.quadraticCurveTo(a.x,y+d*11,a.x+r,y-d*9);g.stroke()}
   shine(g,a.x,a.y-30+d*30,30,'225,248,255',.5,18);g.restore();g.globalAlpha=1
  }
  for(const f of Weepingstair.falls)if(f.b>cam&&f.t<cam+560)fall(g,f,cam,t,true),hoop(g,f,true)
  for(const r of Weepingstair.rivers)brook(g,r,cam,t,true)
  if(cam>H-900)shallows(g,t,cam)
  river(g,a,t,cam)
  g.save();g.globalCompositeOperation='lighter'
  for(const p of bits){
   const u=1-p.q/p.life
   if(p.kind==='rain'){g.globalAlpha=.4*clamp(u*3)*clamp(p.q*4);g.fillStyle='#d6efff';g.fillRect(p.x,p.y,1.2,abs(p.vy)*.05);continue}
   shine(g,p.x,p.y,p.size*(p.kind==='mote'?3.4:2.3),p.color,.55*clamp(u*1.8))
   g.globalAlpha=clamp(u*2);g.fillStyle='#f6fdff';const z=p.size*(p.kind==='mote'?.5:.72);g.fillRect(p.x-z/2,p.y-z/2,z,z*(p.kind==='drop'?1.5:1))
  }
  for(const r of rings){const k=1-(1-r.q)**3;g.globalAlpha=(1-r.q)**1.5*(r.slow?.7:.6);g.strokeStyle='#d8f2ff';g.lineWidth=r.slow?1+4.5*(1-r.q):1+4*(1-r.q);g.beginPath();g.ellipse(r.x,r.y,r.r*k,r.r*k*(r.slow?.8:.5),0,0,TAU);g.stroke()}
  g.restore();g.globalAlpha=1
  air(g,s,a,t,cam)
 }
 // Right up against the lens: which piece, x, y, size, flipped
 const NEAR=[[0,90,6590,1.1,0],[2,560,6610,1,1],[1,1420,6600,1.1,0],[3,1960,6585,1.1,1],[0,2360,6590,1,0]]
 function air(g,s,a,t,cam){
  g.save();g.translate(0,cam)
  const x=left-12,w=wide+24,k=1.24
  if(art.bits)for(const [n,px,py,z,f] of NEAR){
   const [u,v,bw,bh]=BITS['near'+n],sy=(py-cam)+(py-cam-270)*(k-1);if(sy>540+bh*z*.75)continue
   g.save();g.translate(px-(left+wide/2-px)*(k-1)*.6,sy);g.scale(f?-z:z,z);g.drawImage(art.bits,u,v,bw,bh,-bw*.375,-bh*.75,bw*.75,bh*.75);g.restore()
  }
  g.globalCompositeOperation='lighter'
  mist(g,x,w,470,120,'90,130,210',.13,t*1.6,2)
  // Moonlight comes down in bars where the spray is
  for(let i=0;i<4;i++){const px=x+((seed(i+70)*1300-left*.5)%1300+1300)%1300-120;g.save();g.translate(px,-60);g.rotate(1.86+seed(i)*.12);g.globalAlpha=.07+.05*sin(t*.3+i*2);const q=g.createLinearGradient(0,0,760,0);q.addColorStop(0,'rgba(170,205,255,1)');q.addColorStop(1,'rgba(170,205,255,0)');g.fillStyle=q;g.fillRect(0,-14-seed(i)*20,760,28+seed(i)*40);g.restore()}
  if(flash){g.globalAlpha=flash*.3;g.fillStyle='#cfeaff';g.fillRect(x,0,w,540)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1
  const q=g.createLinearGradient(0,0,0,540);q.addColorStop(0,'rgba(4,6,26,.3)');q.addColorStop(.2,'rgba(4,6,26,0)');q.addColorStop(.76,'rgba(3,6,22,0)');q.addColorStop(1,'rgba(3,6,22,.5)')
  g.fillStyle=q;g.fillRect(x,0,w,540)
  const e=g.createLinearGradient(x,0,x+w,0);e.addColorStop(0,'rgba(3,5,20,.5)');e.addColorStop(.17,'rgba(3,5,20,0)');e.addColorStop(.83,'rgba(3,5,20,0)');e.addColorStop(1,'rgba(3,5,20,.5)')
  g.fillStyle=e;g.fillRect(x,0,w,540);g.restore()
 }
 return {begin,advance,landscape,actors,get interest(){return interest},drop(){ready=false;for(const f of files)delete art[f]},ready:()=>files.every(f=>art[f])}
})()
