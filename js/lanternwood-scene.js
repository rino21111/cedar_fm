/* What Lantern Wood looks like. The painted layers come from
   tools/lanternwood-art.py: a far valley, a middle row of cedars and the wood
   he climbs. Everything that glows, grows or drifts is drawn here from the
   state in lanternwood.js: dusk, seeds, toadstools, the hart and its boughs. */
window.LanternwoodScene=(()=>{
 'use strict'
 const {SIGN,edge,grip}=ClimbPaint
 const {abs,min,max,sin,cos,PI,hypot,floor,exp,sign}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,TAU=PI*2
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const spring=u=>u>=1?1:1-exp(-6*u)*cos(u*11)*(1-u)
 const seed=i=>abs(sin(i*531.7+77.1)*9713.3)%1,rnd=(a,b)=>a+Math.random()*(b-a)
 const F=4/3,W=1920,H=7300,FLOOR=4050
 const art={},files=['far','mid','wood','boughs','bits']
 const BITS={n0:[0,0,602,357],n1:[680,0,614,328],n2:[1300,0,509,370],n3:[0,420,682,567],n4:[700,420,539,260],limb:[0,1010,438,99],leafy:[1290,470,242,111],fern:[1290,640,170,87],daisy:[1480,640,177,83],turf:[1680,640,176,104],sprig:[1290,760,233,131]}
 // Each kind of bough in the painting, its trunk end at 80, 150. Then the logs.
 const LIMBS={long:[0,0],moss:[720,0],mid:[0,378],low:[720,378],thin:[0,756]},LOGS=[[1450,0,200,543],[1656,0,200,743],[1450,560,200,597]]
 let bits=[],trail=[],rings=[],ready=false,high=0,flash=0
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function load(){
  if(ready)return
  // Late images from a previous visit must not rebuild discarded canvases.
  const visit=ready={}
  const get=(id,file,w,h)=>{const i=new Image();i.onload=()=>{
   if(ready!==visit)return
   const c=canvas(w?w*F:i.width,h?h*F:i.height),g=c.getContext('2d')
   g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);art[id]=c
  };i.src=window.asset?.(file)??'assets/'+file}
  for(const f of files)get(f,`lanternwood-${f}.webp`)
  get('peaks','windward-peaks-dawn.webp',1350,687)
  get('hart','whitehart.png')
 }
 const discs={}
 function disc(rgb,hard=0){
  const id=rgb+hard;if(discs[id])return discs[id]
  const c=canvas(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=8;i++){const u=i/8;q.addColorStop(u,`rgba(${rgb},${hard?u<hard?1:(1-(u-hard)/(1-hard))**2:(1-u)**2.2})`)}
  g.fillStyle=q;g.fillRect(0,0,128,128);return discs[id]=c
 }
 const shine=(g,x,y,r,rgb,a,ry=r)=>{if(a<=.004)return;g.globalAlpha=min(1,a);g.drawImage(disc(rgb),x-r,y-ry,r*2,ry*2)}
 // Light that wakes the paint under it, then a little that hangs in the air
 function glow(g,x,y,r,warm,power){
  power*=1-high*.72
  g.save();g.globalCompositeOperation='color-dodge';shine(g,x,y,r,warm,power);g.restore()
 }
 const add=(x,y,vx,vy,life,size,kind,color,spin=0)=>{if(bits.length<560)bits.push({x,y,vx,vy,life,q:0,size,kind,color,spin,a:Math.random()*6})}
 function begin(){load();window.WeepingstairScene?.drop();bits=[];trail=[];rings=[];high=0;flash=0;roost();WindwardClimber.begin()}
 const LEAFY=['#4fae5a','#2c7f58','#a7cf62','#e6c763']
 function advance(dt,s,a,events){
  load();WindwardClimber.advance(dt,s,a);flush(a,s,dt)
  high+=((a.arrived||a.bloom>1?1:0)-high)*(1-exp(-dt*1.4));flash=max(0,flash-dt*1.1)
  for(const e of events){
   if(e.type==='land')for(let i=0;i<5+e.force*16;i++)add(e.x+rnd(-12,12),e.y-1,rnd(-90,90)*(.5+e.force),-rnd(10,95)*(.4+e.force),rnd(.5,1.1),rnd(1.4,3),'leaf',LEAFY[i%4],rnd(-7,7))
   if(e.type==='step'&&Math.random()<.5)add(e.x-a.face*4,e.y-1,-a.face*rnd(10,60),-rnd(15,60),rnd(.4,.8),rnd(1.2,2.2),'leaf',LEAFY[floor(rnd(0,4))],rnd(-7,7))
   if(e.type==='jump')for(let i=0;i<6;i++)add(e.x+rnd(-8,8),e.y-1,rnd(-60,60),-rnd(5,55),rnd(.5,.9),rnd(1.2,2.6),'leaf',LEAFY[i%4],rnd(-7,7))
   if(e.type==='kick'||e.type==='wall'||e.type==='grab')for(let i=0;i<(e.type==='kick'?12:5);i++)add(e.x,e.y+rnd(-8,8),-e.side*rnd(20,130),rnd(-90,60),rnd(.4,.8),rnd(1.2,3),'leaf',i%2?'#8b5a42':'#d99a62',rnd(-9,9))
   if(e.type==='catch')for(let i=0;i<18;i++){const q=i/18*TAU;add(e.x,e.y,cos(q)*rnd(30,120),sin(q)*rnd(30,120),rnd(.5,1),rnd(1.6,3),'spark','255,214,120')}
   if(e.type==='pop')for(let i=0;i<26;i++)add(e.x+rnd(-7,7),e.y+rnd(-10,8),rnd(-70,70),rnd(-90,30),rnd(.7,1.8),rnd(1.4,3),'spark',i%3?'255,190,95':'255,240,190')
   if(e.type==='burst'){rings.push({x:e.x,y:e.y,q:0,woke:e.woke});if(e.woke)flash=max(flash,.3)}
   if(e.type==='wake')for(let i=0;i<20;i++)add(rnd(e.g.l,e.g.r),e.y+rnd(-4,12),rnd(-40,40),-rnd(10,100),rnd(.6,1.5),rnd(1.4,3.2),i%3?'spark':'leaf',i%3?'200,255,190':LEAFY[i%4],rnd(-7,7))
   if(e.type==='part')for(let i=0;i<20;i++){const p=e.b.pts[floor(rnd(0,e.b.pts.length))];add(p[0]+rnd(-60,60),p[1]+rnd(-12,12),rnd(-60,60),rnd(-60,60),rnd(.5,1.2),rnd(1.4,3),'spark','214,190,255')}
   if(e.type==='prick')for(let i=0;i<16;i++)add(e.x+rnd(-8,8),e.y+rnd(-16,16),rnd(-120,120),rnd(-120,40),rnd(.4,.9),rnd(1.4,3),'spark','255,120,130')
   if(e.type==='spring'&&!s.calm)for(let i=0;i<24;i++)add(e.x+rnd(-24,24),e.y,rnd(-80,80),-rnd(120,380),rnd(.4,.72),rnd(1.4,2.8),'spark',i%2?'255,231,132':'255,176,60')
   if(e.type==='bounce')for(let i=0;i<26;i++)add(e.x+rnd(-30,30),e.y+rnd(0,8),rnd(-110,110),-rnd(10,170),rnd(.6,1.5),rnd(1.4,3.2),'spark',i%2?'120,255,225':'255,215,150')
   if(e.type==='hoof'||e.type==='leap')for(let i=0;i<14;i++)add(e.x+rnd(-26,26),e.y-2,rnd(-60,60),-rnd(10,90),rnd(.6,1.5),rnd(1.4,3),'spark','214,236,255')
   if(e.type==='grow'){flash=max(flash,.35);for(let i=0;i<34;i++)add(rnd(e.g.l,e.g.r),e.y+rnd(-4,10),rnd(-60,60),-rnd(10,130),rnd(.6,1.7),rnd(1.4,3.4),i%3?'spark':'leaf',i%3?'190,255,190':LEAFY[i%4],rnd(-7,7))}
   if(e.type==='wither')for(let i=0;i<26;i++)add(e.x+rnd(-80,80),e.y+rnd(-6,14),rnd(-40,40),rnd(-20,50),rnd(.8,1.8),rnd(1.8,3.6),'leaf',LEAFY[i%4],rnd(-7,7))
   if(e.type==='camp')for(let i=0;i<48;i++)add(e.x+rnd(-5,5),e.y-26,rnd(-40,40),-rnd(20,120),rnd(.5,1.2),rnd(1.2,2.6),'spark','255,210,122')
   if(e.type==='fall')for(let i=0;i<30;i++)add(e.x+rnd(-14,14),e.y-rnd(0,54),rnd(-90,90),-rnd(0,90),rnd(.7,1.4),rnd(1.4,3),'spark','255,214,120')
  }
  for(const q of rings)q.q+=dt/.7
  rings=rings.filter(q=>q.q<1)
  const h=a.hart
  if(h.from&&Math.random()<dt*70)add(h.x+rnd(-34,34),h.y-rnd(0,60),rnd(-20,20),rnd(-20,40),rnd(.7,1.5),rnd(1.2,3),'spark','214,236,255')
  if(h.gone&&h.gone<1)for(let i=0;i<4;i++)if(Math.random()<dt*50)add(h.x+rnd(-40,40),h.y-rnd(0,105),rnd(-14,30),-rnd(40,130),rnd(1.6,3.4),rnd(1.6,3.4),'spark','226,240,255')
  if(a.mode==='tug'&&Math.random()<dt*60)add(a.x+rnd(-14,14),a.y-rnd(0,54),rnd(-20,20),rnd(-10,30),rnd(.5,1.1),rnd(1.4,3),'spark','255,214,120')
  if(a.mode==='drift'&&Math.random()<dt*26)add(a.seed.x+rnd(-5,5),a.seed.y+rnd(-4,8),rnd(-14,14),rnd(20,60),rnd(.5,1.2),rnd(1.2,2.4),'spark','255,214,120')
  if(a.bloom>.4&&Math.random()<dt*46){const leaf=Math.random()<.4;add(rnd(1030,1390),rnd(560,760),rnd(-16,16),-rnd(120,330),rnd(1.4,2.6),rnd(1.8,4),leaf?'leaf':'spark',leaf?LEAFY[floor(rnd(0,4))]:'255,214,120',rnd(-7,7))}
  for(const p of bits){
   p.q+=dt
   if(p.kind==='leaf'){p.vy+=(70-p.vy)*dt*2.4;p.vx+=sin(p.q*5+p.a)*70*dt;p.vx*=1-dt*1.6}
   else{p.vy-=22*dt;p.vx*=1-dt*1.7;p.vy*=1-dt*1.2}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt
  }
  bits=bits.filter(p=>p.q<p.life)
 }
 let left=0,wide=960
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
 let ray
 function shaft(){
  if(ray)return ray
  ray=canvas(256,64);const g=ray.getContext('2d'),q=g.createLinearGradient(0,0,256,0)
  q.addColorStop(0,'rgba(255,214,150,.95)');q.addColorStop(.5,'rgba(255,196,130,.4)');q.addColorStop(1,'rgba(255,190,130,0)')
  g.fillStyle=q;g.fillRect(0,0,256,64);const e=g.createLinearGradient(0,0,0,64);e.addColorStop(0,'#0000');e.addColorStop(.5,'#000');e.addColorStop(1,'#0000')
  g.globalCompositeOperation='destination-in';g.fillStyle=e;g.fillRect(0,0,256,64);return ray
 }
 function shafts(g,x,w,cam,t,power,k){
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<4-k;i++){
   const px=x+((seed(i+k)*1400-left*(.3+k*.1))%1400+1400)%1400-160
   g.save();g.translate(px,-60-(i%3)*30);g.rotate(1.02+seed(i+k+9)*.14)
   g.globalAlpha=power*(.12+.1*sin(t*.23+i*2.3)+.06*seed(i+3));g.drawImage(shaft(),0,-34-seed(i)*46,820,68+seed(i)*92);g.restore()
  }
  g.restore()
 }
 function sky(g,x,w,cam,t){
  const q=g.createLinearGradient(0,0,0,540),lift=clamp(1-cam/1500)
  for(const [u,c] of [[0,'#1c1c50'],[.3,'#4a3277'],[.55,'#b0567f'],[.75,'#f0946f'],[1,'#ffd89a']])q.addColorStop(u,c)
  g.fillStyle=q;g.fillRect(x,0,w,540)
  if(!lift)return
  for(let i=0;i<120;i++){
   const b=seed(i+900),z=b>.92?2.25:b>.6?1.5:.75
   g.globalAlpha=lift*(.2+.8*b)*(.65+.35*sin(t*(1+b*2)+i))*clamp(1-seed(i+300)*1.1);g.fillStyle=i%4?'#e6ecff':'#ffe7c0'
   g.fillRect(x+(seed(i)*1100)%w,seed(i+300)**1.3*300,z,z)
  }
  g.globalAlpha=1
  // First sight of the mountain
  plate(g,art.peaks,left-90-left*.1,34-cam*.1)
  g.save();g.globalCompositeOperation='lighter'
  shine(g,x+w*.7,400-cam*.1,430,'255,120,80',.4*lift);shine(g,x+w*.7,410-cam*.1,150,'255,200,120',.45*lift);g.restore()
 }
 function landscape(g,s,v,a,cam){
  load()
  left=v.viewLeft||0;wide=v.viewCenter?(v.viewCenter-left)*2:960
  const x=left-12,w=wide+24,t=a.clock,deep=clamp(cam/(H-540))
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip()
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
  sky(g,x,w,cam,t)
  plate(g,art.far,left*.5,-cam*.14)
  mist(g,x,w,mix(410,330,deep),220,'92,190,180',.2,t,0)
  shafts(g,x,w,cam,t,.9,0)
  // Seeds nobody will ever reach
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<26;i++){
   const k=.4+seed(i)*.35,px=x+(((seed(i+60)*1300+sin(t*.4+i)*26-left*k)%1200)+1200)%1200-100,py=(((seed(i+20)*700-t*(7+seed(i)*9)-cam*k)%680)+680)%680-60,b=.6+.4*sin(t*1.3+i*2)
   shine(g,px,py,13+k*14,'255,176,84',.5*b);shine(g,px,py,3.4,'255,236,190',.9*b)
  }
  g.restore()
  plate(g,art.mid,left*.38,-cam*.248)
  mist(g,x,w,mix(470,400,deep),200,'60,150,150',.2,t,1)
  shafts(g,x,w,cam,t,.55,1)
  g.save();g.translate(0,-cam)
  if(cam>FLOOR+2400)water(g,a,t)
  wood(g,cam)
  for(const b of Lanternwood.boughs)if(b.kind!=='elder'&&b.y<FLOOR+2700&&b.y>cam-200&&b.y<cam+700)bough(g,b)
  Lanternwood.logs.forEach((l,i)=>{if(l.b>cam-40&&l.t<cam+940)log(g,l,i,t)})
  if(cam+560>Lanternwood.root.y)limb(g,Lanternwood.root,t)
  for(const q of Lanternwood.sleepers)if(q.y>cam-120&&q.y<cam+660)sleeper(g,q,a,t)
  for(const q of Lanternwood.brambles)if(q.pts.some(p=>p[1]>cam-80&&p[1]<cam+620))bramble(g,q,a,t)
  for(const q of Lanternwood.grown)if(q.on&&q.y>cam-120&&q.y<cam+660)limb(g,q,t)
  for(const c of Lanternwood.caps)if(c.y>cam-60&&c.y<cam+620)cap(g,c,t,a)
  understory(g,t,cam,s.calm)
  for(const q of Lanternwood.paths)if(q.path[0][1]>cam-200&&q.path[0][1]<cam+760)edge(g,q,a)
  for(const q of Lanternwood.sleepers)if(q.y>cam-60&&q.y<cam+620)edge(g,q.surface,a,{al:q.on>.35?1:.5,loose:q.on<=.35||q.lit<1.2})
  for(const q of Lanternwood.grown)if(q.y>cam-60&&q.y<cam+620&&q.on>.35&&!q.gone)edge(g,q.surface,a,{loose:q.touched!=null})
  for(const c of Lanternwood.caps)if(c.y>cam-60&&c.y<cam+620)edge(g,{path:[[c.x-c.r,c.y+4],[c.x-c.r*.5,c.y],[c.x+c.r*.5,c.y],[c.x+c.r,c.y+4]]},a)
  for(const c of Lanternwood.lamps)if(c.y>cam-60&&c.y<cam+620)camp(g,c,Lanternwood.camps.indexOf(c)<=a.rest,t)
  if(a.bloom)canopy(g,a,t)
  for(const q of Lanternwood.seeds)if(q!==a.seed&&!q.out&&q.y>cam-90&&q.y<cam+620){lantern(g,q,t,1+min(0,q.q)*2,a.aim===q);grip(g,q.x,q.y,38,a,{aim:a.aim===q,al:clamp(1+q.q*2)})}
  hart(g,a,s)
  for(const q of rings)ring(g,q)
  g.restore();g.restore();g.globalAlpha=1
 }
 // Small flocks between the trail and the hart's last resting place.
 // The first bird hears the boots, the others watch the first bird.
 let flocks=[],interest=null
 function roost(){
  interest=null
  blooms=[[265,7070],[305,7070],[468,7060],[914,7050],[995,7050],[1160,6570],[1260,6570],[351,6090],[524,6090],[1613,5000],[1190,4670],[526,4604],[690,4604],[1200,2800],[1287,2800],[1170,2075],[1512,1750]].map(([x,y])=>({x,y:Lanternwood.surface(x,y-55,y+55)??y,lean:0,velocity:0}))
  flocks=[
   [1,[[371,7070],[422,7060],[490,7015,true]]],
   [-1,[[1225,6570],[1175,6570]]],
   [1,[[571,4610],[610,4610],[657,4610]]],
   [-1,[[1240,2800],[1283,2800]]]
  ].map(([dir,points])=>({dir,stamp:null,elapsed:0,birds:points.map(([x,v,cap],i)=>{
   const y=cap?v:Lanternwood.surface(x,v-35,v+35)??v
   return {x,y,x0:x,y0:y,i,flight:0,beat:i*.29}
  })}))
 }
 function flush(a,s,delta){
  const calm=s.calm
  interest=null
  let nearest=230
  // Keep stems anchored and release the tips with diminishing recoil.
  for(const bed of blooms){
   const {x,y}=bed,dt=clamp(delta,0,.055)
   const push=calm?0:clamp(1-hypot(a.x-x,a.y-y)/40)*a.face*.58
   bed.velocity+=((push-bed.lean)*375-23*bed.velocity)*dt
   bed.lean+=bed.velocity*dt
  }
  for(const group of flocks){
   const d=group.dir,t=a.clock
   if(group.stamp==null&&a.mode!=='tug'&&group.birds.some(b=>hypot(a.x-b.x,a.y-24-b.y)<132)){
    group.stamp=t;Climb.encounter(s,group.birds[0].x)
   }
   // Changing Less motion in flight adjusts speed without rewinding the flock.
   if(group.stamp!=null){
    group.elapsed+=(t-group.stamp)*(calm?.64:1)
    group.stamp=t
   }
   for(const b of group.birds){
    const u=max(0,group.elapsed-b.i*.095)
    if(u>2.3){b.flight=u;continue}
    b.beat+=(u-b.flight)*((calm?3:5.25)+b.i*.38)
    b.flight=u
    if(u){
     const k=1-exp(-u*4)
     b.x=b.x0+d*((270+b.i*24)*u-29*k)
     b.y=b.y0-104*k-u*(166-29*b.i)+k*17*sin(u*(7+b.i)+b.i)
    }
    const r=hypot(a.x-b.x,a.y-22-b.y)
    if(r<nearest){interest=b;nearest=r}
   }
  }
 }
 // A waxwing's crest, black mask, drops of red wax and yellow tail band.
 // Each piece stays on a one-pixel grid. The wing has a separate upstroke.
 const ink=['#161627','#453741','#906047','#cb854f','#eda55c','#ffe6a1','#414766','#78869c','#adc6cc','#ffe458','#fe6743','#fff6da']
 function cel(rows){
  const c=canvas(max(...rows.map(s=>s.length)),rows.length),g=c.getContext('2d')
  rows.forEach((s,y)=>{for(let x=0;x<s.length;x++)if(s[x]!=='.'){g.fillStyle=ink[parseInt(s[x],16)];g.fillRect(x,y,1,1)}})
  return c
 }
 let wax
 function plumage(){
  if(wax)return wax
  const body=cel(['......00000000','....007733433300','..00778874333440','.0677787333334440','06777772223334440','06667611223334440','.0666112223455540','..012222345555540','....023345555540','......029995440','........00000'])
  const head=cel(['0000','.023000000','..023455540','...034444430','...033335bb50','...03250000000','...022000b00110','...0234110000','....02343b00','.....023440'])
  const tail=cel(['0000000000','0997777660','0996666610','066666610','09966610','0991110','000000'])
  const fold=cel(['........00000','.....000788770','...00787777760','..06776776660','.06767666660','067668aa660','0666a66600','00000000'])
  const high=cel(['000','0800.00','.0870080','.0787080','..0777780','..0876670','...0776760','...0866670','....066a770','....06aa7780','.....0677870','......0777770','......0677770','.......066660','........0000'])
  const mid=cel(['000000','..08880000','000777787800','0866666777880','.006a76677770','...06aa6777770','....006666770','......000000'])
  return {body,head,tail,fold,high,mid}
 }
 function waxwing(g,b,d,t,calm){
  const {body,head,tail,fold,high,mid}=plumage()
  const u=b.flight,i=b.i,idle=t*(calm?.4:1)+i*1.57
  const peck=u?0:clamp((sin(idle*3)-.84)*6)*clamp(sin(idle*1.5))
  // Short burst of flaps, then an outstretched coast into the trees.
  const beat=b.beat%1
  const open=sin(beat*TAU)*(1-clamp(sin(u*7+i*.8-.7)*2-1))
  const fly=clamp(u*10)
  g.save();g.imageSmoothingEnabled=false
  g.translate(SceneRaster.snap(b.x),SceneRaster.snap(b.y))
  if(!u){
   g.fillStyle='#111427aa';g.fillRect(-8,-1,15,2)
   g.fillStyle='#201c2d';g.fillRect(-3,-5,1.5,5);g.fillRect(2,-5,1.5,5)
  }
  g.scale(d*(i===1&&!u?-1:1),1)
  g.translate(0,-9+peck*2+(u?open*1.3:sin(idle*3)*.45))
  g.rotate(u?-.56+.38*fly:-.36+peck*.78)
  g.save();g.translate(-5,0);g.rotate(u?open*.12:sin(idle*4)*.12)
  g.drawImage(tail,-11,-1,13,6);g.restore()
  const wing=far=>{
   g.save();g.translate(2,far?-3:-1)
   if(far){g.scale(.82,.83);g.rotate(.44*sign(open))}
   if(open<0)g.scale(1,-1)
   if(abs(open)>.55)g.drawImage(high,-11,-15)
   else if(abs(open)>.22)g.drawImage(mid,-13,-7)
   else g.drawImage(fold,-12,-4,13,5)
   g.restore()
  }
  if(u)wing(true)
  g.drawImage(body,-9,-5)
  g.save();g.translate(5,-3);g.rotate(peck*.45+(!u?.18:0));g.drawImage(head,-7,-7);g.restore()
  if(!u)g.drawImage(fold,-11,-5)
  else wing(false)
  g.restore()
 }
 function understory(g,t,cam,calm){
  // Flowers nod down the branch in order as the boots push through.
  for(const {x,y,lean} of blooms){
   if(y<cam-8||y>cam+605||x<left-55||x>left+wide+55)continue
   const sway=calm?0:.08*sin(t*1.6+x)+lean
   g.save();g.translate(x,y);g.transform(1,0,-sway,1-abs(sway)*.3,0,0);g.imageSmoothingEnabled=false
   piece(g,'daisy',0,4,.36+seed(x)*.21,seed(y)>.5)
   g.restore()
  }
  for(const group of flocks)for(const b of group.birds){
   if(b.flight>2.3||b.y<cam-30||b.y>cam+590||b.x<left-36||b.x>left+wide+36)continue
   g.save();g.globalAlpha=clamp((2.3-b.flight)*2.1)
   waxwing(g,b,group.dir,t,calm);g.restore()
  }
 }
 let blooms=[]
 // The trees are one painting, and the middle of it comes round again.
 const LOOP=[675,2700],SEAM=60
 function wood(g,cam){
  const i=art.wood;if(!i)return
  const l=max(0,floor(left/3)*3-15),w=min(W-l,floor(wide/3)*3+36),y0=max(0,floor(cam/3)*3-15),y1=min(H,y0+573),n=LOOP[1]-LOOP[0]
  // from: room height, to: the row of the painting that belongs there
  const strip=(y,h,row)=>{const a=max(y,y0),b=min(y+h,y1);if(b>a)g.drawImage(i,l*F,(row+a-y)*F,w*F,(b-a)*F,l,a,w,b-a)}
  g.imageSmoothingEnabled=false
  strip(0,LOOP[1],0)
  for(let y=LOOP[1];y<H-550;y+=n){strip(y,n,LOOP[0]);strip(y-SEAM,SEAM,3250)}
  strip(H-550,550,LOOP[1])
  g.imageSmoothingEnabled=true
 }
 function bough(g,b){
  const c=LIMBS[b.kind];if(!art.boughs)return
  g.save();g.translate(SceneRaster.snap(b.x),SceneRaster.snap(b.y));g.scale(b.dir,1);g.imageSmoothingEnabled=false
  g.drawImage(art.boughs,c[0],c[1],700,370,-80,-150,525,277.5);g.restore()
 }
 function log(g,l,i,t){
  const [x,y,w,h]=LOGS[i],m=(l.l+l.r)/2;if(!art.boughs)return
  // Old vines have it, from somewhere up in the leaves
  const up=l.t-(i===2?300:210)
  g.save();g.lineCap='round'
  for(const [wd,c] of [[4.4,'#0a1020'],[2.6,'#3a3040'],[.8,'#8a6250']])for(const [u,v,k] of [[-42,-70,0],[-16,14,1],[20,-10,2],[44,64,3]]){
   const q=g.createLinearGradient(0,up,0,up+150);q.addColorStop(0,c+'00');q.addColorStop(1,c);g.strokeStyle=q;g.lineWidth=wd*(k%2?.7:1)
   g.beginPath();g.moveTo(m+u,l.t+6);g.bezierCurveTo(m+u-8,l.t-60,m+v+14,up+90,m+v,up);g.stroke()
  }
  g.imageSmoothingEnabled=false;g.drawImage(art.boughs,x,y,w,h,SceneRaster.snap(l.l-15),SceneRaster.snap(l.t-37.5),w/F,h/F);g.restore()
 }
 // How near the seed he is holding is to something the light would change
 const near=(a,x,y)=>a.seed?clamp(1.4-hypot(a.seed.x-x,a.seed.y-y)/Lanternwood.REACH*1.1):0
 // Asleep it is only the thought of a bough. The light makes it one.
 function sleeper(g,z,a,t){
  const m=(z.l+z.r)/2,k=near(a,clamp(a.seed?.x??0,z.l,z.r),z.y)
  if(z.on<1){
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
   const root=z.root<m?z.l-4:z.r+4,far=z.root<m?z.r:z.l,b=(1-z.on)*(.34+.1*sin(t*1.6+z.i)+.5*k)
   for(const [w,al] of [[9,.16],[3,.4],[1.1,.9]]){
    g.lineWidth=w;g.strokeStyle='#8fd8d2';g.globalAlpha=al*b;g.beginPath();g.moveTo(mix(z.root,root,.35),z.y+22);g.quadraticCurveTo(root,z.y+10,root,z.y+7)
    g.quadraticCurveTo(m,z.y-9,far,z.y+7);g.stroke()
   }
   // Buds along it, shut tight
   for(let i=0;i<5;i++){const u=(i+.6)/5,x=mix(z.l,z.r,u),y=z.y+7-9*sin(u*PI);shine(g,x,y,9+5*k,'160,240,225',(.5+.3*sin(t*2+i*2))*b);shine(g,x,y,2.4,'235,255,245',b*1.4)}
   g.restore()
  }
  if(z.on)limb(g,z,t)
 }
 const HARD=['#14050c','#4a1220','#8f2430','#ff5a46'],PALE=['#14122a','#6c5f9c','#b7a5e6','#f4eaff']
 function bramble(g,b,a,t){
  if(!b.path){
   // Walk along it once, and remember where the thorns are.
   b.path=[];let d=0
   for(let i=1;i<b.pts.length;i++){
    const [x,y]=b.pts[i-1],[u,v]=b.pts[i],l=hypot(u-x,v-y)
    for(let q=0;q<l;q+=4)b.path.push([mix(x,u,q/l),mix(y,v,q/l),-(v-y)/l,(u-x)/l,d+q]);d+=l
   }
   b.len=d
  }
  const col=b.shy?PALE:HARD,k=b.shy?near(a,clamp(a.seed?.x??0,min(...b.pts.map(p=>p[0])),max(...b.pts.map(p=>p[0]))),b.pts[0][1]):0
  // It lets go in the middle and draws back to where it is rooted.
  const both=b.shy,open=ease(b.open)*.94,shown=p=>both?abs(p[4]/b.len-.5)*2>open:true,shake=b.shy?k*1.6+(b.open?1:0):0
  const at=(p,o)=>{const w=sin(p[4]*.055+o*2.1)*b.r*.62+sin(p[4]*.013+t*.7+o)*1.4+sin(t*31+p[4])*shake;return [p[0]+p[2]*w,p[1]+p[3]*w]}
  g.save();g.lineCap='round';g.lineJoin='round'
  const run=(o,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();let pen=false;for(const p of b.path){if(!shown(p)){pen=false;continue}const q=at(p,o);pen?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);pen=true}g.stroke()}
  for(let o=0;o<3;o++)run(o,8-o,col[0])
  const thorn=(grow,c,from=0)=>{
   g.fillStyle=c;g.beginPath()
   for(let i=3;i<b.path.length;i+=4){
    const p=b.path[i];if(!shown(p))continue
    const o=(i>>2)%3,s=(i>>2)%2?1:-1,m=at(p,o),l=(b.r*.72+5*seed(i))*s,h=(2.6+grow)*(1-from),lean=(seed(i+9)-.5)*7,tip=l+max(0,grow)*s*2,q=[m[0]+p[2]*tip*from-p[3]*lean*from,m[1]+p[3]*tip*from+p[2]*lean*from]
    const tx=-p[3],ty=p[2]
    g.moveTo(q[0]+tx*h,q[1]+ty*h);g.lineTo(m[0]+p[2]*tip+tx*lean,m[1]+p[3]*tip+ty*lean);g.lineTo(q[0]-tx*h,q[1]-ty*h)
   }
   g.fill()
  }
  thorn(1.3,col[0]);for(let o=0;o<3;o++)run(o,5-o*.7,o===1?col[2]:col[1]);thorn(-.4,col[2]);thorn(-1.6,col[3],.62)
  // Bark: it is ridged across, and lit along the top of the nearest strand
  g.globalAlpha=.5;g.strokeStyle=col[0];g.lineWidth=.9;g.beginPath();for(let i=1;i<b.path.length;i+=2){const p=b.path[i];if(!shown(p))continue;const q=at(p,i%3),e=1.2+seed(i)*1.3;g.moveTo(q[0]+p[2]*e-p[3]*.8,q[1]+p[3]*e+p[2]*.8);g.lineTo(q[0]-p[2]*e*.5,q[1]-p[3]*e*.5)}g.stroke()
  g.globalAlpha=.55;g.save();g.translate(0,-1.3);run(1,.8,col[3]);g.restore();g.globalAlpha=1
  if(b.shy){
   g.globalCompositeOperation='lighter'
   for(let i=9;i<b.path.length;i+=19){const p=b.path[i];if(!shown(p))continue;const q=at(p,i%3),f=.55+.3*sin(t*2+i)+k*.6;shine(g,q[0],q[1],15,'190,160,255',f*.6);shine(g,q[0],q[1],3.4,'255,250,255',f)}
  }
  g.restore()
 }
 function ring(g,q){
  const u=1-(1-q.q)**3,al=(1-q.q)**1.5*(q.woke?1:.55),R=Lanternwood.REACH*u
  g.save();g.globalCompositeOperation='lighter';shine(g,q.x,q.y,R*1.1,'255,196,110',.42*al)
  g.globalAlpha=.75*al;g.strokeStyle='#ffe9b4';g.lineWidth=1+4*(1-u);g.beginPath();g.arc(q.x,q.y,R,0,TAU);g.stroke();g.restore()
 }
 function water(g,a,t){
  g.save();g.translate(0,FLOOR)
  const q=g.createLinearGradient(0,3074,0,3250);q.addColorStop(0,'#2d7f86');q.addColorStop(.2,'#145060');q.addColorStop(1,'#04141f')
  g.fillStyle=q;g.fillRect(600,3074,290,180)
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<30;i++){
   const y=3077+(i/30)**1.6*150,x=740+sin(i*7.3+t*.5)*76,l=(10+seed(i)*34)*(.6+.4*sin(t*1.4+i*3))
   g.globalAlpha=.34*(1-i/34);g.fillStyle=i%3?'#79e0cf':'#ffd08a';g.fillRect(x-l/2,y,l,1.1)
  }
  shine(g,740,3084,110,'120,230,210',.35,24);g.restore();g.restore();g.globalAlpha=1
 }
 function piece(g,name,x,y,z,flip,lift=1){
  const [u,v,w,h]=BITS[name]
  if(!art.bits)return
  g.save();g.translate(x,y);g.scale(flip?-z:z,z);g.drawImage(art.bits,u,v,w,h,-w*.375,-h*.75*lift,w*.75,h*.75);g.restore()
 }
 const LOW=[[0,27],[60,25],[132,30],[200,35],[248,26],[297,13],[328,11]]
 const top=u=>{for(let i=1;i<LOW.length;i++)if(u<=LOW[i][0])return mix(LOW[i-1][1],LOW[i][1],(u-LOW[i-1][0])/(LOW[i][0]-LOW[i-1][0]));return 11}
 // A bough that was not there a moment ago
 function limb(g,q,t){
  const c=(q.l+q.r)/2,d=sign(c-q.root),end=d>0?q.r+10:q.l-10,L=abs(end-q.root),z=L/326,grow=ease(q.on)*(1-ease(q.gone))
  const near=d>0?q.l:q.r,flatY=x=>{const u=clamp((x-q.l)/(q.r-q.l));return q.y+7-9*sin(u*PI)+(d>0?max(0,near-x):max(0,x-near))**1.15*.2}
  const [sx,sy,sw,sh]=BITS.limb,n=34,tip=grow*n
  if(!art.bits)return
  const live=q.touched==null?1:clamp(1-(q.touched-1.6)/1.5),fat=clamp(z,.72,1.1)
  g.save()
  for(let i=0;i<n&&i<tip;i++){
   const u=i/n*326,x=q.root+d*u*z,y=flatY(x)
   g.save();g.translate(x,y);g.transform(d,flatY(x+d)-y,0,1,0,0)
   const f=fat*mix(.3,1,clamp((tip-i)/7))
   g.drawImage(art.bits,sx+i/n*sw,sy,sw/n+1,sh,0,-top(u)*f,L/n+.8,sh*.75*f);g.restore()
  }
  const pop=u=>spring(clamp((grow-u)/(1-u)*1.1))
  for(const [u,name,zz,dy] of [[.3,'leafy',.62,30],[.72,'sprig',.6,30],[.5,'fern',.5,3],[.86,'daisy',.42,3],[.64,'turf',.34,3]]){
   const p=grow>u?pop(u):0,x=mix(q.root,end,u);if(p)piece(g,name,x,flatY(x)+dy,zz*p,d>0!==(name==='sprig'))
  }
  // It holds as long as the light does
  g.globalCompositeOperation='lighter';g.lineCap='round'
  for(const [wd,al] of [[7,.12],[2,.7]]){
   g.lineWidth=wd;g.strokeStyle='#c9ffbf';g.globalAlpha=al*live*grow*(.8+.2*sin(t*6+q.i));g.beginPath()
   for(let i=0;i<=12;i++){const x=mix(q.l+4,q.r-4,i/12);g.lineTo(x,flatY(x)+.5)}g.stroke()
  }
  g.restore();glow(g,c,q.y+4,130,'70,130,80',.6*live*grow)
 }
 const fungi={}
 function toadstool(r,shelf){
  const key=shelf?'shelf'+r:r
  if(fungi[key])return fungi[key]
  const c=canvas(r*8,r*8),g=c.getContext('2d');g.scale(3,3);g.translate(r*1.33,r*.62)
  if(!shelf){
   const q=g.createLinearGradient(-9,0,10,0);q.addColorStop(0,'#5a3550');q.addColorStop(.4,'#e8c9a4');q.addColorStop(1,'#7a4a58')
   g.fillStyle='#0b1020';g.beginPath();g.moveTo(-9,6);g.quadraticCurveTo(-7,24,-14,44);g.lineTo(14,44);g.quadraticCurveTo(7,24,9,6);g.fill()
   g.fillStyle=q;g.beginPath();g.moveTo(-7.6,6);g.quadraticCurveTo(-5.6,24,-12,44);g.lineTo(12,44);g.quadraticCurveTo(5.6,24,7.6,6);g.fill()
  }
  // gills, lit from inside
  g.fillStyle='#0b1020';g.beginPath();g.ellipse(0,10,r+3,11.8,0,0,TAU);g.fill()
  const u=g.createRadialGradient(0,10,2,0,10,r);u.addColorStop(0,'#fff0b4');u.addColorStop(.5,'#ffb35e');u.addColorStop(1,'#a2434f');g.fillStyle=u;g.beginPath();g.ellipse(0,10,r+1.2,10.4,0,0,TAU);g.fill()
  g.strokeStyle='#8a354a';g.globalAlpha=.55;g.lineWidth=.8;for(let i=-12;i<=12;i++){g.beginPath();g.moveTo(i*.5,8);g.lineTo(i/12*(r+.5),12+7*cos(i/12*1.5));g.stroke()}g.globalAlpha=1
  const dome=k=>{g.beginPath();g.moveTo(-r-k,9+k*.4);g.bezierCurveTo(-r-k,-r*.34-k,-r*.5,-2-k,0,-2-k);g.bezierCurveTo(r*.5,-2-k,r+k,-r*.34-k,r+k,9+k*.4);g.quadraticCurveTo(0,17+k*.3,-r-k,9+k*.4);g.closePath()}
  dome(1.7);g.fillStyle='#0b1020';g.fill();dome(0)
  const q=g.createLinearGradient(-r*.4,-3,r*.4,15);q.addColorStop(0,'#ff9d6c');q.addColorStop(.35,'#d8493f');q.addColorStop(.75,'#8d2348');q.addColorStop(1,'#47153f');g.fillStyle=q;g.fill()
  g.save();dome(0);g.clip()
  for(const [x,y,z] of [[-.62,4.5,.15],[-.24,2,.2],[.2,4.8,.13],[.52,3.2,.17],[.82,8.5,.1],[-.88,8.5,.09],[-.42,9.5,.1],[.34,10.4,.1]]){g.fillStyle='#fff0cf';g.beginPath();g.ellipse(x*r,y,z*r,z*r*.52,x*.5,0,TAU);g.fill();g.fillStyle='#e2a07c66';g.beginPath();g.ellipse(x*r+1,y+1.2,z*r*.8,z*r*.32,x*.5,0,TAU);g.fill()}
  g.strokeStyle='#ffd9a4';g.lineWidth=1.6;g.globalAlpha=.8;g.beginPath();g.moveTo(-r*.96,6);g.bezierCurveTo(-r*.9,-r*.24,-r*.45,-.9,r*.2,-.9);g.stroke();g.restore()
  return fungi[key]=c
 }
 // The stipe thickens where it emerges through the bark. The gills
 // shade its neck and the moss cups the foot against the host tree.
 function stipe(g,c){
  const {root,x,y,depth}=c,d=sign(x-root),base=y+depth
  g.save();g.translate(x,base);g.scale(d,1)
  const h=depth-13,l=abs(x-root)
  g.fillStyle='#0d1218b0';g.beginPath();g.ellipse(-l+2,5,22,15,-.1,0,TAU);g.fill()
  g.beginPath();g.moveTo(-l-4,-14)
  g.bezierCurveTo(-l*.69,-2,-13,-4,-13,-h)
  g.lineTo(12,-h);g.bezierCurveTo(9,-3,-l*.47,9,-l,14);g.closePath()
  const q=g.createLinearGradient(0,-h,0,14)
  for(const [n,c] of [[0,'#321b31'],[.18,'#8e4a47'],[.33,'#f7b26f'],[.62,'#bc7552'],[.86,'#7e4941'],[1,'#392037']])q.addColorStop(n,c)
  g.strokeStyle='#10121f';g.lineWidth=4;g.stroke();g.fillStyle=q;g.fill();g.clip()
  for(let i=0;i<8;i++){
   const t=i/7
   g.lineWidth=i===1?2.6:1.3;g.strokeStyle=i===1?'#ffd499b0':i%3?'#853d3b77':'#ffb76599'
   g.beginPath();g.moveTo(-l,26*t-12);g.bezierCurveTo(-l*.6,-2+t*9,-12+21*t,-3,-12+24*t,-h);g.stroke()
  }
  g.restore()
  piece(g,'turf',root,base+13,.37,d<0)
  piece(g,'sprig',root-d*10,base+15,.31,d>0)
 }
 function cap(g,c,t,a){
  const u=c.hit,k=u<1.1?exp(-u*5)*cos(u*24):0,b=.75+.25*sin(t*1.7+c.i)
  glow(g,c.x,c.y+18,120,'150,80,50',.6*b)
  const shelf=c.root!==0
  if(shelf)stipe(g,c)
  g.save();g.translate(c.x,c.y+(shelf?14:40));g.scale(1+k*.16,1-k*.3);g.translate(-c.x,-c.y-(shelf?14:40))
  const m=toadstool(c.r,shelf);g.drawImage(m,c.x-c.r*1.33,c.y-c.r*.62+2,m.width/3,m.height/3)
  if(c.gold){
   const near=a.mode==='air'&&a.vy>0&&abs(c.x-a.x)<108?clamp(1-(c.y-a.y)/155):0
   const lit=max(near,c.struck?clamp(1-u*2):0)
   // A band of honey along the mushroom rim, brightening under his boots.
   g.translate(c.x,c.y);g.globalCompositeOperation='lighter'
   shine(g,0,5,c.r*1.6,'255,161,23',.58+.35*lit,19+18*lit)
   g.strokeStyle='#ffb033';g.lineWidth=2.2;g.beginPath();g.moveTo(-c.r,5)
   g.quadraticCurveTo(0,-5,c.r,5);g.stroke()
   for(let j=-2;j<=2;j++){
    const x=j*11,y=-3-abs(2-j*j)*1.8-(1+sin(t*3+j))*(2+lit*4)
    g.fillStyle='#ffdb82';g.fillRect(x-1,y,2,3+lit*4)
   }
  }
  g.restore()
  if(!shelf){piece(g,'turf',c.x-7,c.y+46,.42,false);piece(g,'sprig',c.x+16,c.y+45,.29,true)}
  g.save();g.globalCompositeOperation='lighter';shine(g,c.x,c.y+13,c.r*1.5,'255,170,90',.4*b+max(0,1-u)*.5,20);g.restore()
 }
 // A paper lantern on a stalk, with a head of down to fly by
 let husk
 function shell(){
  if(husk)return husk
  husk=canvas(120,150);const g=husk.getContext('2d');g.scale(4,4);g.translate(15,16)
  const body=k=>{g.beginPath();g.moveTo(0,-10-k);g.bezierCurveTo(9+k,-8-k,11+k,3,0,13+k*1.4);g.bezierCurveTo(-11-k,3,-9-k,-8-k,0,-10-k);g.closePath()}
  body(1);g.fillStyle='#5a1e22';g.fill();body(0)
  const q=g.createRadialGradient(0,1,1,0,1,13);q.addColorStop(0,'#fffbe0');q.addColorStop(.35,'#ffd76e');q.addColorStop(.75,'#ff8b3a');q.addColorStop(1,'#cf4a30');g.fillStyle=q;g.fill()
  g.strokeStyle='#b5472f';g.lineWidth=.7;g.globalAlpha=.75
  for(const k of [-6.4,-2.6,2.6,6.4]){g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(k*1.5,1,0,13);g.stroke()}
  return husk
 }
 function lantern(g,q,t,life,aimed,carried){
  if(life<=0)return
  const b=(.86+.14*sin(t*2.4+q.i*2))*life,tilt=carried?clamp(q.tilt??0,-.4,.4):sin(t*.9+q.i)*.12
  glow(g,q.x,q.y,carried?210:165,'170,100,45',.78*b)
  g.save();g.translate(q.x,q.y);g.rotate(tilt);g.scale(1.3,1.3)
  g.strokeStyle='#ffe9c0';g.lineCap='round'
  for(let i=0;i<15;i++){
   const u=(i/14-.5)*2.3+sin(t*1.6+i+q.i)*.05,l=15+4*seed(i+q.i),x=sin(u)*l,y=-12-cos(u)*l*.8
   g.globalAlpha=(.4+.35*seed(i))*life;g.lineWidth=.7;g.beginPath();g.moveTo(0,-11);g.quadraticCurveTo(x*.3,y*.9-1,x,y);g.stroke()
   g.fillStyle='#fff6da';g.globalAlpha=.9*life;g.fillRect(x-.9,y-.9,1.8,1.8)
  }
  g.globalAlpha=clamp(life*1.6);g.strokeStyle='#3c5a35';g.lineWidth=1.3;g.beginPath();g.moveTo(0,12);g.quadraticCurveTo(1,18,0,24);g.stroke()
  const h=shell();g.drawImage(h,-15,-16,30,37.5)
  g.globalCompositeOperation='lighter';shine(g,0,1,30+(aimed?7:0),'255,176,80',.75*b);shine(g,0,1,9,'255,250,220',.85*b)
  g.restore()
 }
 function camp(g,c,here,t){
  const x=c.x-c.face*36,y=Lanternwood.surface(c.x-c.face*36,c.y-40,c.y+40)??c.y
  g.save();g.translate(x,y);g.strokeStyle='#0a1024';g.lineWidth=3.4;g.beginPath();g.moveTo(0,3);g.lineTo(0,-34);g.quadraticCurveTo(0,-40,c.face*8,-38);g.stroke()
  g.strokeStyle='#a8754a';g.lineWidth=1.6;g.stroke();g.translate(c.face*8,-37);g.rotate(sin(t*1.3+x)*.08)
  g.fillStyle='#0a1024';g.beginPath();g.roundRect(-4.6,1,9.2,12.5,2);g.fill();g.fillStyle=here?'#ffcf6b':'#36596a';g.beginPath();g.roundRect(-3.2,3.6,6.4,7.4,1.5);g.fill()
  if(here){g.fillStyle='#fff6d2';g.fillRect(-1.2,5,2.4,4.6)}
  g.fillStyle='#8a5a36';g.fillRect(-4.2,1.2,8.4,1.7);g.fillRect(-4.2,11.4,8.4,1.7);g.restore()
  if(!here)return
  const f=.85+.1*sin(t*9)+.05*sin(t*23);glow(g,x+c.face*8,y-26,150,'190,105,40',.62*f)
  g.save();g.globalCompositeOperation='lighter';shine(g,x+c.face*8,y-26,46,'255,170,70',.6*f);g.restore()
 }
 // The whole wood lets go of its seeds at once.
 function canopy(g,a,t){
  const u=ease((a.bloom-.3)/1.2)*(a.arrived?clamp(1-(a.arrived-5)/6,.35):1);if(!u)return
  g.save();g.globalCompositeOperation='lighter'
  // A soft column, no edge to it anywhere
  shine(g,1200,430,230,'255,206,120',u*.5,480);shine(g,1200,480,120,'255,226,160',u*.42,420)
  g.restore()
  for(let i=0;i<34;i++){
   const v=(t*(.12+seed(i)*.1)+seed(i+9))%1,y=780-v*900,x=1200+(seed(i+40)-.5)*mix(210,430,v)+sin(t*1.3+i)*14
   if(seed(i+2)>u*1.2)continue
   const z=.42+seed(i+5)*.5
   g.save();g.translate(x,y);g.scale(z,z);g.translate(-x,-y);lantern(g,{x,y,i},t,.95*clamp(v*8)*clamp((1-v)*5));g.restore()
  }
 }
 // ---- the hart. The drawing from the lake, cut at the joints.
 const LEGS=[
  {p:[480,735,536,735,538,860,530,1010,505,1074,450,1074,498,960,488,860],at:[512,742],knee:[512,856],far:true,fore:true},
  {p:[728,694,835,700,846,800,880,850,842,970,800,1070,722,1070,790,980,812,850,765,790],at:[785,712],knee:[846,842],far:true},
  {p:[520,690,606,690,598,770,582,860,562,1000,545,1082,478,1082,518,1010,524,860],at:[556,722],knee:[550,856],fore:true},
  {p:[796,640,930,640,926,740,990,810,984,950,1012,1010,990,1080,920,1080,958,1000,950,900,898,826,822,770],at:[868,690],knee:[962,822]}
 ]
 let sheet,pen,cut
 function limbs(){
  const i=art.hart
  const lift=(p,y0,y1)=>{const c=canvas(i.width,i.height),g=c.getContext('2d');g.beginPath();g.rect(0,y0,i.width,y1-y0);g.clip();g.beginPath();for(let k=0;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.clip();g.drawImage(i,0,0);return c}
  cut=LEGS.map(l=>({...l,hi:lift(l.p,0,l.knee[1]+9),lo:lift(l.p,l.knee[1]-9,2000)}))
  const b=canvas(i.width,i.height),g=b.getContext('2d');g.drawImage(i,0,0);g.clearRect(440,752,600,400);g.clearRect(728,726,70,40);cut.body=b
 }
 function hart(g,a,s){
  const h=a.hart;if(!art.hart||h.gone>=1)return
  if(!cut)limbs()
  if(!sheet){sheet=canvas(560,560);pen=sheet.getContext('2d')}
  const t=a.clock,z=.104,u=h.from?clamp(h.q):0,b=pen,k=.38
  // Gather, reach, and come down on the forelegs
  const go=h.from?sin(clamp(u*1.15)*PI)**.7:0,fold=h.from?clamp(1-u*2.6):0,reach=h.from?ease((u-.12)/.4)*(1-ease((u-.86)/.14)*.7):0
  const dx=h.from?Lanternwood.spots[h.k].x-h.from.x:0,dy=h.from?Lanternwood.spots[h.k].y-h.from.y-cos(u*PI)*PI*h.arc:0
  const pitch=h.from?clamp(Math.atan2(dy,abs(dx)+60)*.5,-.62,.5):0
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,560,560);b.setTransform(k,0,0,k,-12,60)
  b.translate(690,640);b.rotate(-pitch);b.translate(-690,-640)
  const leg=l=>{
   const w=h.from?l.fore?reach*1.15-fold*.2:-reach*1.0+fold*.55:0,q=h.from?l.fore?-(1-reach)*go*1.5-.12:reach*.35-fold*.5:0,o=l.far&&h.from?.16:0
   b.save();b.translate(...l.at);b.rotate(w+(l.fore?-o:o));b.translate(-l.at[0],-l.at[1]);b.drawImage(l.hi,0,0)
   b.translate(...l.knee);b.rotate(q);b.translate(-l.knee[0],-l.knee[1]);b.drawImage(l.lo,0,0);b.restore()
  }
  leg(cut[0]);leg(cut[1]);const breath=sin(t*1.9)*2.4
  b.save();b.translate(0,h.from?0:breath);b.drawImage(cut.body,0,0);b.restore();leg(cut[2]);leg(cut[3])
  const y=h.y,x=h.x,al=1-ease(h.gone),d=h.dir
  glow(g,x,y-52,190,'120,140,160',.72*al*clamp((y-260)/900,.3,1))
  g.save();g.globalCompositeOperation='lighter';shine(g,x,y-54,104,'150,190,255',.42*al);g.restore()
  g.save();g.translate(x,y);g.scale(-d,1);g.globalAlpha=al;g.imageSmoothingQuality='high'
  // The hooves in the drawing stand at 1075, its middle at 740.
  const f=z/k;g.drawImage(sheet,-(740*k-12)*f,-(1072*k+60)*f,560*f,560*f);g.restore()
  g.save();g.globalCompositeOperation='lighter';shine(g,x-d*-26,y-100,34,'235,240,255',.34*al);g.restore()
 }
 function actors(g,s,v,a,cam){
  const t=a.clock,speed=hypot(a.vx,a.vy)
  if(a.mode==='drift'||a.mode==='air'&&speed>470)trail.push({x:a.x,y:a.y-32,q:t})
  while(trail.length&&(t-trail[0].q>.3||t<trail[0].q))trail.shift()
  if(trail.length>2&&!s.calm){
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#ffd088'
   for(let i=1;i<trail.length;i++){const u=i/trail.length;if(hypot(trail[i].x-trail[i-1].x,trail[i].y-trail[i-1].y)>70)continue;g.globalAlpha=u*u*.15;g.lineWidth=2+u*7;g.beginPath();g.moveTo(trail[i-1].x,trail[i-1].y);g.lineTo(trail[i].x,trail[i].y);g.stroke()}
   g.restore()
  }
  const under=a.mode==='ground'?null:Lanternwood.surface(a.x,a.y-2,a.y+170)
  if(under!=null){const k=1-(under-a.y)/170;g.globalAlpha=.45*k;g.fillStyle='#04121a';g.beginPath();g.ellipse(a.x,under+1,14*(.5+.5*k),2.7,0,0,TAU);g.fill();g.globalAlpha=1}
  glow(g,a.x,a.y-32,120,'96,84,70',.55)
  if(a.mode==='tug'){g.save();g.globalCompositeOperation='lighter';shine(g,a.x,a.y-30,70,'255,200,110',.6);g.restore()}
  WindwardClimber.paint(g,s,a,0)
  if(a.seed){const q=a.seed;q.tilt=a.vx/700;lantern(g,q,t,clamp(1.12-a.ride/Lanternwood.GLOW*.8),false,true)}
  for(const p of bits){
   const u=1-p.q/p.life
   if(p.kind==='leaf'){g.save();g.globalAlpha=clamp(u*2);g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,.45+.55*abs(sin(p.a*1.7)));g.fillStyle=p.color;g.beginPath();g.moveTo(-p.size*1.5,0);g.quadraticCurveTo(0,-p.size*1.1,p.size*1.5,0);g.quadraticCurveTo(0,p.size*1.1,-p.size*1.5,0);g.fill();g.restore()}
   else{g.save();g.globalCompositeOperation='lighter';shine(g,p.x,p.y,p.size*3.2,p.color,.6*clamp(u*1.8));g.globalAlpha=clamp(u*2);g.fillStyle='#fff8e0';const z=p.size*.55;g.fillRect(p.x-z/2,p.y-z/2,z,z);g.restore()}
  }
  g.globalAlpha=1
  air(g,s,a,t,cam)
 }
 // Leaves right up against the lens: which piece, x, y, size, flipped
 const NEAR=[['n3',120,7380,1,0],['n1',700,7395,1,1],['n3',1330,7400,1.1,1],['n1',1980,7380,1.2,0],['n1',2420,7390,1,0],...[['n4',-60,2700,1,0],['n0',1010,2380,1,0],['n2',2380,2560,1,1],['n4',2360,1960,1,1],['n0',-20,2050,1,0],['n2',-90,1560,1,0],['n0',2180,1420,1,1],['n4',-60,960,1,0],['n2',2420,900,1,1],['n0',1500,900,.9,0],['n4',2380,330,1,1],['n0',-40,440,1,0]].flatMap(q=>[q,[q[0],q[1],q[2]+1950,q[3],q[4]],[q[0],q[1],q[2]+3950,q[3],q[4]]])]
 function air(g,s,a,t,cam){
  g.save();g.translate(0,cam)
  const x=left-12,w=wide+24,k=1.24
  for(const [n,px,py,z,f] of NEAR){
   const [u,v,bw,bh]=BITS[n]
   const sy=(py-cam)+(py-cam-270)*(k-1);if(sy<-bh||sy>540+bh*.8||!art.bits)continue
   // Never in front of him
   const nx=px-(left+wide/2-px)*(k-1)*.6,off=py>7200?1:clamp((hypot(nx-a.x,(sy-(a.y-cam-30))*1.3)-bw*z*.3)/110)
   if(!off)continue
   g.save();g.globalAlpha=off;g.translate(nx,sy);g.rotate(s.calm?0:sin(t*.6+px)*.02);g.scale(f?-z:z,z);g.drawImage(art.bits,u,v,bw,bh,-bw*.375,-bh*(py>7200?.75:.375),bw*.75,bh*.75);g.restore()
  }
  // Fireflies, close and in no hurry
  g.globalCompositeOperation='lighter'
  for(let i=0;i<(s.calm?8:22);i++){
   const d=.9+seed(i)*.5,px=x+(((seed(i+11)*1300+sin(t*.5+i*3)*46+sin(t*1.3+i)*12-left*d)%1160)+1160)%1160-90,py=(((seed(i+31)*640+cos(t*.6+i*2)*32-cam*d)%640)+640)%640-40,b=max(0,sin(t*(1+seed(i)*.8)+i*4))**2
   shine(g,px,py,12*d,'220,255,130',.5*b);shine(g,px,py,2.6,'250,255,210',b)
  }
  if(flash){g.globalAlpha=flash*.16;g.fillStyle='#d8ffc8';g.fillRect(x,0,w,540)}
  if(high>.01){shine(g,x+w*.68,330,620,'255,150,90',.16*high)}
  g.globalCompositeOperation='source-over'
  const q=g.createLinearGradient(0,0,0,540);q.addColorStop(0,`rgba(4,8,22,${.42*(1-high)})`);q.addColorStop(.22,'rgba(4,8,22,0)');q.addColorStop(.74,'rgba(3,10,18,0)');q.addColorStop(1,'rgba(3,10,18,.6)')
  g.globalAlpha=1;g.fillStyle=q;g.fillRect(x,0,w,540)
  const e=g.createLinearGradient(x,0,x+w,0);e.addColorStop(0,'rgba(3,8,18,.5)');e.addColorStop(.17,'rgba(3,8,18,0)');e.addColorStop(.83,'rgba(3,8,18,0)');e.addColorStop(1,'rgba(3,8,18,.5)')
  g.fillStyle=e;g.fillRect(x,0,w,540);g.restore()
 }
 return {begin,advance,landscape,actors,get interest(){return interest},drop(){ready=false;for(const n in art)delete art[n]},ready:()=>files.every(f=>art[f])&&!!art.hart&&!!art.peaks}
})()
