/* What the Sleeping Stones look like. Every shelf up here is a knee or a
   brow, cut from the painted rock by js/climb-paint.js. Arms, faces, breath
   and the old one getting to its feet are drawn from sleepingstones.js. */
window.SleepingstonesScene=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,exp}=Math
 const {shine,glow,seed,rnd,clamp,mix,ease,TAU,SIGN,edge,grip}=ClimbPaint
 const P=ClimbPaint.kit({files:{peaks:'windward-peaks.webp',billows:'windward-billows.webp',bits:'lanternwood-bits.webp',moon:'weepingstair-bits.webp'},ink:'#120d24',spark:'255,206,140',
  ramp:[[0,'#17112c'],[.25,'#3a3052'],[.46,'#67597c'],[.62,'#9a8799'],[.8,'#d8b8a2'],[1,'#fff0cf']],moss:['#2f4d4a','#3f6a55','#587f57','#86a163'],dust:['214,196,200','170,150,180']})
 const BITS={fern:[1290,640,170,87],daisy:[1480,640,177,83],turf:[1680,640,176,104]}
 let pulse=0,resting=0
 // A pocket of hay on the first shoulder. The pika listens for boots,
 // ducks into its burrow and only ventures back after the ground is still.
 let interest=null,alert=0,hide=0,ears=0
 const lids=new Map()
 const pikaX=434
 function listen(dt,s,a,events){
  const near=abs(a.y-6850)<185&&abs(a.x-pikaX)<134
  alert=max(0,alert-dt)
  if(near)alert=1.6
  ears+=((near?1:0)-ears)*(1-exp(-dt*16))
  hide=clamp(hide+dt*(alert?1.36:-.9))
  interest=abs(a.y-6850)<215&&a.x<560&&hide<.88?{x:pikaX+101*hide,y:6838}:null
  for(const [i,time] of lids)if(a.clock-time>3.5)lids.delete(i)
  for(const e of events){
   if(e.type!=='land'&&e.type!=='step'&&e.type!=='jump'||s.calm&&e.type!=='land')continue
   for(const [i] of brows){
    const l=Sleepingstones.ledges[i]
    // The moving hand can pass directly above the brow. Wait for
    // boots on the rock itself before spending its one wake-up.
    if(!lids.has(i)&&e.x>=l.l-12&&e.x<=l.r+12&&abs(e.y-l.y)<8){
     lids.set(i,a.clock);Climb.encounter(s,(l.l+l.r)/2)
    }
   }
  }
  for(const [i,time] of lids){
   if(a.clock-time>1.8)continue
   const q=Sleepingstones.ledges[i]
   if(abs(a.x-(q.l+q.r)*.5)<250&&abs(a.y-q.y)<225)interest={x:(q.l+q.r)*.5,y:q.y+62}
  }
  const o=a.old
  if(o.awake&&!o.done&&a.x-o.l<270)interest={x:o.l-110,y:o.y-12}
 }
 // Hand-shaded fur, round ears and short hindquarters. The head stays
 // high as the hind legs fold up underneath between the two bounds.
 const body=[
  '   ddddddd',' ddllllllld','dltlmmmmlmmd','dlmmnmnnmmmmd','dmnmnmnnnnmmd',
  'dmnnnnhhnnnnd','dnnhnhhhhmnnd','dhnnhhmmmnnnd',' dnnhhmmlnnhd','  dhhhdhhdhd'
 ]
 const head=[
  '   ddd   ddd','  dlttdddlltd','  dlrllltlrld','  dmltlmlmlld','  dlmlmmmnnnd',' dllmmmnnnhhd',
  'dlmtddmmlmnnd','dtllwdmmnmhhd','ddltttlmmnnd','dhltttllnnd',' dhltttnhd','  dhhhddd'
 ]
 const fur={d:'#271c31',l:'#d89f67',t:'#ffe2a8',r:'#a95749',w:'#ffffef',h:'#5d3745',n:'#915647',m:'#b27655'}
 function pelt(g,grid,x,y){
  for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
   const c=fur[grid[j][i]]
   if(c){g.fillStyle=c;g.fillRect(x+i,y+j,1,1)}
  }
 }
 function pika(g,t,calm){
  const u=ease((hide-.14)/.71),jump=calm?0:abs(sin(u*2*PI)),x=pikaX+100*u,y=Climb.at(Sleepingstones.ledges[0],x)
  if(hide<1){
   g.save();g.translate(SceneRaster.snap(x),SceneRaster.snap(y))
   g.fillStyle='#180e25aa';g.beginPath();g.ellipse(0,0,13-jump*5,2,0,0,TAU);g.fill()
   g.beginPath();g.rect(-24,-70,48,72);g.clip()
   // 2 physical pixels to a stitch
   g.translate(0,SceneRaster.snap(-jump*21+ease((hide-.85)/.15)*23));g.scale(alert&&hide>.11?-1.5:1.5,1.5)
   const reach=Math.round(jump*3),nose=calm?0:Math.round(ears*2+(sin(t*4)>.85?1:0))
   g.fillStyle=fur.d;g.fillRect(-6-reach,-2,4,2);g.fillRect(3+reach,-2,4,2)
   pelt(g,body,-4,-11);pelt(g,head,-11,-14-nose)
   if((t%3.1)<.13){g.fillStyle=fur.n;g.fillRect(-7,-7-nose,2,1)}
   g.restore()
  }
  plant(g,'fern',548,6853,.52,false)
  plant(g,'turf',521,6853,.35,true)
 }
 const brows=[[4,.95,-20,66],[6,.95,14,66],[1,.8,0,64],[3,.8,10,60],[9,.9,0,70]]
 function underfoot(g,q,[i,z,dx,dy],a,t,calm){
  const b=Sleepingstones.breaths.find(b=>b.from[0]>q.l&&b.from[0]<q.r&&abs(b.from[1]-q.y)<80)
  const x=(q.l+q.r)/2+dx,age=t-(lids.get(i)??-10)
  const rouse=ease((age-.05)/.3)*ease((2.5-age)/.93)
  const slowBlink=calm?1:.62+.32*(1-ease(1-abs(age-.84)/.15))
  const mouth=b?max(0,b.out):clamp(sin(t*.9+i)*.3)*(1-rouse)
  face(g,x,q.y+dy+(calm?0:sin(t*1.1+i)*1.5-2*rouse),z,mouth,t,rouse*slowBlink,clamp((a.x-x)/23,-6,6),i)
 }

 function advance(dt,s,a,events){
  // The climb latches done at the end of the ride. A saved visit
  // to the top begins with the giant already asleep.
  resting=a.old.done>1?5:a.old.done?resting+dt:0
  listen(dt,s,a,events)
  P.advance(dt,s,a);pulse=max(0,pulse-dt*2.6)
  for(const e of events){
   P.common(e,a)
   if(e.type==='beat'){pulse=1;if(a.arrived||!a.old.awake)P.ring(a.x,a.y-30,46,'#ffdca0',.55,1.6)}
   if(e.type==='catch'){P.burst(e.x,e.y,22,.9);P.ring(e.x,e.y,54)}
   if(e.type==='fling'){P.burst(e.x,e.y,e.power>300?34:12,1.1);if(e.power>300)P.ring(e.x,e.y,110)}
   if(e.type==='drum'){P.ring(e.x,e.y,90,'#ffd9a0',.45,2);for(let i=0;i<9;i++)P.add(e.x+rnd(-50,50),e.y-3,rnd(-150,150),-rnd(10,90),rnd(.3,.7),rnd(1.6,3.4),'214,196,200','mote',200)}
   if(e.type==='clap'){
    P.ring(e.x,e.y,80,'#ffdb97',.32,2)
    if(!s.calm)for(let i=0;i<16;i++)P.add(e.x+rnd(-5,5),e.y,rnd(-124,124),rnd(-330,-110),rnd(.28,.6),rnd(1.5,3),'255,204,124','mote',460)
   }
   if(e.type==='toss'){P.burst(e.x,e.y,26,1.2);P.ring(e.x,e.y,90,'#ffdca0',.5,3)}
   if(e.type==='wake'){P.flash=.7;P.ring(e.x,e.y,900,'#ffe2ae',1.6,6);for(let i=0;i<60;i++)P.add(e.x+rnd(-260,260),e.y+rnd(-10,40),rnd(-60,60),-rnd(20,190),rnd(.8,2),rnd(1.6,4),i%2?'214,196,200':'255,206,140','mote',90)}
   if(e.type==='swat'){P.burst(e.x,e.y,26,1.4,'255,230,200');P.flash=max(P.flash,.3)}
   if(e.type==='stood'){P.flash=.8;P.ring(e.x,e.y-60,700,'#ffe2ae',1.8,6);P.burst(e.x,e.y-40,60,2)}
  }
  for(const b of Sleepingstones.breaths){
   if(b.b<a.y-600||b.t>a.y+600)continue
   for(let i=0;i<4;i++)if(Math.random()<dt*46*abs(b.out)){
    if(b.way){const v=b.way*b.out;P.add(rnd(b.l,b.r),rnd(b.t+30,b.b-20),v*rnd(300,640),rnd(-20,20),rnd(.5,1),rnd(1.4,2.8),'226,214,255','streak',0)}
    else P.add(rnd(b.l+10,b.r-10),rnd(b.t+120,b.b),rnd(-16,16),-rnd(240,560)*b.out,rnd(.5,1.1),rnd(1.4,2.8),'255,226,190','streak',0)
   }
  }
  // Loose gold flecks leave a rising palm at the same moment the boots
  // can borrow its speed. Keep the cue local to the hand even when muted.
  if(!s.calm)for(const q of Sleepingstones.palms){
   if(q.toss||q.vy>-280||abs(a.y-q.y)>440||abs(a.x-q.x)>610)continue
   for(let i=0;i<3;i++)if(Math.random()<dt*34)P.add(rnd(q.x-q.w*.47,q.x+q.w*.47),q.y,rnd(-24,24)+q.vx*.5,q.vy*.55,rnd(.28,.55),rnd(1.5,2.7),'255,211,119','streak',210)
  }
  const o=a.old
  if(o.awake&&!o.done&&o.v<-40)for(let i=0;i<3;i++)if(Math.random()<dt*50)P.add(rnd(o.l-90,o.r+90),o.y+rnd(20,240),rnd(-50,50),rnd(20,90),rnd(.6,1.5),rnd(1.8,4),'190,170,190','mote',300)
 }
 function sky(g,x,w,cam,t){
  const u=clamp(1-cam/6560),q=g.createLinearGradient(0,0,0,540)
  for(const [k,c] of [[0,'#120e36'],[.34,'#2c2160'],[.62,'#6d4283'],[.84,'#c97a88'],[1,'#f3b98c']])q.addColorStop(k,c)
  g.fillStyle=q;g.fillRect(x,0,w,540);P.stars(g,x,w,170,400,t)
  // A moon with nothing left to do
  g.save();g.globalCompositeOperation='lighter';shine(g,x+w*.3-P.left*.03,mix(150,104,u),260,'150,130,220',.45);shine(g,x+w*.3-P.left*.03,mix(150,104,u),60,'255,240,220',.7);g.restore()
  g.globalAlpha=1;if(P.art.moon){g.imageSmoothingQuality='high';g.drawImage(P.art.moon,240,0,400,400,x+w*.3-P.left*.03-31,mix(150,104,u)-31,62,62)}
  P.plate(g,P.art.peaks,P.left-60-P.left*.12,mix(60,190,u))
  g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=.75;const e=g.createLinearGradient(0,140,0,540);e.addColorStop(0,'#5a3f9000');e.addColorStop(.3,'#5a3f90');e.addColorStop(1,'#ffb08a');g.fillStyle=e;g.fillRect(x,120,w,420);g.restore()
 }
 const ROW=1140
 let heap
 function bank(){
  if(!P.art.billows)return heap=null
  if(heap)return heap
  // What runs off the right-hand end fades in over the left, so the row has no seam.
  const over=ClimbPaint.canvas(160,265),o=over.getContext('2d'),f=o.createLinearGradient(0,0,160,0);f.addColorStop(0,'#000');f.addColorStop(1,'#0000')
  o.drawImage(P.art.billows,ROW,305,160,265,0,0,160,265);o.globalCompositeOperation='destination-in';o.fillStyle=f;o.fillRect(0,0,160,265)
  heap=ClimbPaint.canvas(ROW,265);const g=heap.getContext('2d');g.drawImage(P.art.billows,0,305,ROW,265,0,0,ROW,265);g.drawImage(over,0,0)
  // Late light on it, and a top edge that is heaped, not cut
  g.globalCompositeOperation='soft-light';let q=g.createLinearGradient(0,0,0,265);q.addColorStop(0,'#ffb49a');q.addColorStop(1,'#5c3c9c');g.fillStyle=q;g.fillRect(0,0,ROW,265)
  g.globalCompositeOperation='source-atop';g.globalAlpha=.3;g.fillStyle='#8a5aa8';g.fillRect(0,0,ROW,265);g.globalAlpha=1
  g.globalCompositeOperation='destination-out'
  for(let x=0;x<=ROW;x+=30){const y=8+15*sin(x/ROW*TAU*3)+16*seed(x%ROW+3);q=g.createRadialGradient(x,-24,10,x,-24,54+y);q.addColorStop(0,'#000');q.addColorStop(.7,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-100,0,200,90)}
  return heap
 }
 // The sea of cloud they sit in. The farther rows move less.
 function cloud(g,y,k,al,t){
  const i=bank();if(!i)return
  const w=ROW*.75,off=((t*(6+k*10)+P.left*(k-1))%w+w)%w
  g.save();g.globalAlpha=al;for(let n=-1;n<3;n++)g.drawImage(i,0,0,ROW,265,SceneRaster.snap(P.left-12-off+n*w),y,w+1,199);g.restore()
 }
 // Long lichens trail from the brow to one side of the face. Tiny
 // saxifrage roots in the cracks, swaying on the old one's first breath.
 function lichen(g,t,i,awake){
  for(const d of [-1,1]){
   for(let j=0;j<8;j++){
    const k=seed(i*12+j+d*7),x=d*(46+j*5),y=-48+floor(.77*j*j),h=7+floor(k*k*39)
    for(let n=0;n<h;n+=3){
     const u=n/h,bx=x+d*floor(2*sin(n*.16+j)+u*4*sin(t*1.3+j*.32)*awake)
     g.fillStyle=n<5?'#81955d':n<h*.55?'#536948':'#30413e'
     g.fillRect(bx,y+n,3,4)
     if((j+n)%5<2){g.fillStyle=k>.4?'#a3aa63':'#70805c';g.fillRect(bx-1,y+n,2,2)}
    }
   }
   for(let j=0;j<(d===1?4:2);j++){
    const x=d*(42+j*8),y=-46+j*4-floor(seed(i+j*7)*8)
    g.fillStyle='#253935';g.fillRect(x-3,y,7,5)
    g.fillStyle=j%2?'#e69f77':'#fff3c9';g.fillRect(x-4,y-1,8,3);g.fillRect(x-1,y-4,3,9)
    g.fillStyle='#bb583a';g.fillRect(x-1,y-1,3,3)
   }
  }
 }
 const eyes=(g,x,y,z,open,t,glare=0)=>{
  for(const d of [-1,1]){
   g.save();g.translate(x+d*31*z,y);g.scale(d*z,z)
   g.fillStyle='#120d24';g.beginPath();g.ellipse(0,0,16,3+9*open,.06,0,TAU);g.fill()
   if(open>.05){g.fillStyle='#ffcf7a';g.beginPath();g.ellipse(-2+glare*d,-2*open,8,8*open,0,0,TAU);g.fill();g.fillStyle='#fff6d8';g.beginPath();g.ellipse(-2+glare*d,-2*open,3.6,4.4*open,0,0,TAU);g.fill()}
   else{g.strokeStyle='#120d24';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(-15,-1);g.quadraticCurveTo(0,8,15,-3);g.stroke()}
   if(open>.01){
    g.save();g.translate(-2,-9-open*8);g.rotate(.04+open*.21)
    g.fillStyle='#21152f';g.fillRect(-18,0,32,5)
    g.fillStyle='#574051';g.fillRect(-17,-3,32,6)
    g.fillStyle='#c7a894';g.fillRect(-16,-4,24,2)
    g.restore()
   }
   g.strokeStyle='#d8b8a288';g.lineWidth=2;g.beginPath();g.moveTo(-17,-6-4*open);g.quadraticCurveTo(0,-13-5*open,18,-6-3*open);g.stroke();g.restore()
   if(open>.05){g.save();g.globalCompositeOperation='lighter';shine(g,x+d*31*z,y,46*z,'255,196,110',.75*open);g.restore()}
  }
 }
 // A head under a mossy brow, fast asleep
 function face(g,x,y,z,mouth,t,open=0,look=0,id=null){
  const h=P.cut('head',190,210,{round:.42,taper:.3,k:3,top:0,deep:.55})
  if(!h)return
  g.save();g.translate(x,y);g.scale(z,z);g.drawImage(h,-95-h.M,-60-h.M,h.width*.75,h.height*.75)
  const n=P.cut('nose',46,62,{round:.45,taper:-.5,k:8,top:0,deep:.5,grass:null});if(n)g.drawImage(n,-23-n.M,12-n.M,n.width*.75,n.height*.75)
  g.fillStyle='#0c0819';g.strokeStyle='#120d24';g.lineWidth=4;g.lineCap='round'
  g.beginPath();if(mouth>.04)g.ellipse(0,104,10+12*mouth,3+17*mouth,0,0,TAU),g.fill();else{g.moveTo(-26,103);g.quadraticCurveTo(0,97+open*18,27,102);g.stroke()}
  if(id!=null)lichen(g,t,id,open)
  g.restore();eyes(g,x,y+8*z,z,open,t,look)
 }
 // One of the others. Far enough off that the evening has got into the stone,
 // and what it sits on is under the cloud.
 let others=[]
 function sleeper(i){
  if(others[i])return others[i]
  const w=250+i*44,h=230,b=P.cut('farbody'+i,w,h,{round:.47,taper:-.14,k:90+i,top:0,deep:.8}),mist=bank();if(!b||!mist)return null
  const c=ClimbPaint.canvas((w+80)*4/3,390*4/3),g=c.getContext('2d'),x=w/2+40;g.scale(4/3,4/3)
  g.drawImage(b,40-b.M,140-b.M,b.width*.75,b.height*.75);face(g,x+(i-1)*14,86,.86,.05,0)
  g.globalCompositeOperation='source-atop';let q=g.createLinearGradient(0,20,0,360);q.addColorStop(0,'#3b3474a6');q.addColorStop(.6,'#5d4a8cc0');q.addColorStop(1,'#8f6aa4e0');g.fillStyle=q;g.fillRect(0,0,w+80,390)
  g.globalCompositeOperation='destination-out';q=g.createLinearGradient(0,190,0,345);q.addColorStop(0,'#0000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w+80,390)
  // Each has its own bit of cloud to sit in
  const W=c.width,puff=ClimbPaint.canvas(W,230),p=puff.getContext('2d');p.drawImage(mist,(i*310+40)%(ROW-W),0,W,230,0,0,W,230)
  p.globalCompositeOperation='destination-in';p.save();p.scale(W/200,230/200);q=p.createRadialGradient(100,86,20,100,86,100);q.addColorStop(0,'#000');q.addColorStop(.55,'#000c');q.addColorStop(1,'#0000');p.fillStyle=q;p.fillRect(0,0,200,200);p.restore()
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.9;g.drawImage(puff,0,c.height-232)
  return others[i]=c
 }
 function rune(g,q,a,t){
  const asleep=q.till<=a.home,aim=a.aim===q||a.rune===q,on=asleep?.12:.55+.45*pulse+(aim?.4:0)
  P.limb(g,q.root[0],q.root[1]+(q.hub?0:20),q.x,q.y+(q.hub?0:16),q.hub?44:52,q.hub?0:q.x<q.root[0]?-1:1)
  if(q.hub){const s=P.cut('hub',96,96,{round:.5,taper:0,k:12,top:0,grass:null});if(s)P.lay(g,s,q.hub[0]-48,q.hub[1]-48)}
  const f=P.cut('fist',84,80,{round:.46,taper:.1,k:5,top:0,grass:null});if(f)P.lay(g,f,q.x-42,q.y-40)
  g.save();g.translate(q.x,q.y);g.strokeStyle='#120d24';g.lineWidth=3;for(const u of [-20,0,20]){g.beginPath();g.moveTo(u,-34);g.quadraticCurveTo(u+3,-24,u,-15);g.stroke()}
  g.lineCap='round';g.lineJoin='round'
  // The same mark on all of them: a wave, and something over it
  for(const [w,c,al] of [[8,'#120d24',.8],[4,'#ffb65c',on],[1.6,'#fff3d0',on]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-15,8);g.quadraticCurveTo(-7,-3,0,7);g.quadraticCurveTo(7,17,15,5);g.moveTo(5,-7);g.arc(0,-7,5,0,TAU);g.stroke()}
  g.globalCompositeOperation='lighter';shine(g,0,2,56+22*pulse,'255,170,80',.6*on)
  g.restore();g.globalAlpha=1
  if(!asleep)grip(g,q.x,q.y,50,a,{aim:a.aim===q,held:a.rune===q})
 }
 function palm(g,q,t){
  P.limb(g,q.root[0],q.root[1],q.x,q.y+34,46,q.x<q.root[0]?-1:1)
  const c=P.cut('palm'+q.w,q.w,40,{round:.4,taper:.34,k:20+q.w})
  if(!c)return
  // Fingers, curled up a little at the edge
  for(let i=0;i<4;i++){const f=P.cut('finger'+i%2,26,34,{round:.5,taper:.1,k:30+i%2,top:0,grass:null});if(f)P.lay(g,f,q.x-q.w/2+q.w*(.1+i*.22),q.y+18)}
  P.lay(g,c,q.x-q.w/2,q.y)
  const lift=clamp(-q.vy/530)
  g.save();g.globalCompositeOperation='lighter'
  shine(g,q.x,q.y+6,q.w*.6,'255,180,96',.1+.17*pulse+.45*lift,16+22*lift)
  g.restore();g.globalAlpha=1
 }
 // Somebody with their eyes shut and a stone to drum on
 const DRUMMERS=[[735,5400,1],[380,5400,.92],[1095,4330,.94],[1514,4330,.94]]
 function drummer(g,[x,y,z],i,t){
  const b=P.cut('drummer',300,240,{round:.46,taper:-.12,k:60,top:0,deep:.8}),nod=pulse*5
  g.save();g.translate(x,y);g.scale(z,z);if(b)P.lay(g,b,-150,-196);g.restore()
  face(g,x,y-262*z+nod,.8*z,clamp(sin(t*.9+i*2)*.35),t)
 }
 function fist(g,f,t){
  const x=f.x,y=f.y,c=P.cut('drumfist',100,82,{round:.44,taper:.06,k:62,top:0,grass:null}),out=f.i<2?f.i?-1:1:f.i>2&&f.i%2?-1:1
  // Where it is going to land
  g.save();g.globalCompositeOperation='lighter';shine(g,x,f.to+4,92,SIGN.hot,.5+.5*(f.warn||0),24);g.restore()
  edge(g,{path:[[x-54,f.to+1],[x,f.to],[x+54,f.to+1]]},{x,y:f.to},{tone:SIGN.harm,al:.75+.25*(f.warn||0)})
  g.save();g.globalAlpha=.55;g.fillStyle='#120d24';g.beginPath();g.ellipse(x,f.to+5,52,5,0,0,TAU);g.fill();g.restore()
  P.limb(g,f.root[0]-out*34,f.root[1],x,y-52,44,1,[x+out*62,min(y-104,f.to-160)])
  if(c)P.lay(g,c,x-50,y-82)
  // The side of it that comes down
  g.save();g.globalCompositeOperation='lighter';shine(g,x,y-4,66,SIGN.hot,.5+.5*(f.warn||0),30);g.restore()
  g.save();g.translate(x,y);g.lineCap='round';for(const [w,c] of [[4.6,'#120d24'],[2,SIGN.harm]])for(const u of [-24,0,24]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(u,-4);g.quadraticCurveTo(u+3,-15,u,-26);g.stroke()}g.restore();g.globalAlpha=1
 }
 function plant(g,n,x,y,z,flip){const i=P.art.bits,[u,v,w,h]=BITS[n];if(!i)return;g.save();g.translate(x,y);g.scale(flip?-z:z,z);g.drawImage(i,u,v,w,h,-w*.375,-h*.72,w*.75,h*.75);g.restore()}
 // How deep each shelf goes, and whose it is
 const DEEP=[260,150,120,150,130,120,150,140,130,170,150,140,170,190,190,118]
 function ledge(g,q,i,a,t){
  const c=P.cut('ledge'+i,q.r-q.l,DEEP[i],{round:.4,taper:i===0||i===2||i===10?.04:.34,k:40+i})
  P.lay(g,c,q.l,q.y+1)
  for(let k=0;k<(q.r-q.l)/70;k++){const n=['fern','turf','daisy'][floor(seed(k+i*9)*3)];plant(g,n,mix(q.l+16,q.r-16,seed(k*3+i*17)),q.y+3,.3+.2*seed(k+i),k%2)}
 }
 function giant(g,a,t){
  const o=a.old,x=(o.l+o.r)/2,w=o.r-o.l,open=ease((o.awake-.4)/.8)*(1-.93*ease(1-abs(o.awake%4.87-3.12)/.17))*ease((4-resting)/1.4)
  // Its back, its shoulders, and a head that turns to see what is on them
  const body=P.cut('body',560,640,{round:.34,taper:-.1,k:70,top:0,deep:.8});if(body)P.lay(g,body,x-280+30,o.y+26)
  const far=P.cut('shoulder',210,190,{round:.5,taper:.1,k:71,top:0});if(far)P.lay(g,far,o.l-120,o.y+58)
  const c=P.cut('old',w,150,{round:.42,taper:.2,k:72});P.lay(g,c,o.l,o.y+1)
  const turn=clamp((a.x-x)/200,-1,1)
  face(g,o.l-118+turn*8,o.y-20+(o.awake?sin(t*1.4)*2:0),1.28,0,t,open,clamp((a.x-o.l+92)/43,-6,6),0)
  for(let k=0;k<5;k++)plant(g,['fern','turf','daisy'][k%3],mix(o.l+30,o.r-30,seed(k*3+5)),o.y+3,.34+.2*seed(k),k%2)
 }
 function hand(g,h,a){
  const c=P.cut('hand',102,60,{round:.46,taper:.12,k:80,top:0,grass:null});if(!c)return
  const {x,y,side,q,live}=h,w=live?1:q<0?h.wind:0
  // A line of embers precedes each sweep at fingertip height. On a
  // narrow screen they tell which side is coming before it enters.
  const mid=(a.old.l+a.old.r)/2
  if(q<0&&h.wind>.7){
   g.save()
   for(let i=0;i<7;i++){
    const u=(i/7+q+2)%1,d=268-224*u,dx=mid-side*d
    if((dx-x)*side<72)continue
    const dy=y+sin(i*2+u*PI)*4
    g.globalAlpha=sin(u*PI)*ease((h.wind-.7)/.3)
    g.fillStyle=SIGN.harm;g.fillRect(dx-6,dy-2,12,4)
    g.fillStyle='#ffe3b3';g.fillRect(dx+side*4-2,dy-1,4,2)
   }
   g.restore()
  }
  P.limb(g,x-side*330,y+230,x-side*30,y+10,58,side)
  P.lay(g,c,x-51,y-30)
  g.save();g.translate(x,y);g.scale(side,1)
  for(let i=0;i<4;i++){
   const f=P.cut('tip'+i%2,28,16,{round:.46,taper:.06,k:30+i%2,top:0,grass:null})
   if(f)P.lay(g,f,i===0||i===3?33:37,-29+i*14)
  }
  g.globalCompositeOperation='lighter'
  shine(g,50,0,82,SIGN.hot,.67*w,52)
  if(w){
   g.fillStyle='#ffb475';g.globalAlpha=w
   for(let i=0;i<4;i++)g.fillRect(i===0||i===3?58:62,-25+i*14,2,8)
  }
  g.restore()
 }
 function landscape(g,s,v,a,cam){
  P.load()
  const [x,w]=P.view(v),t=a.clock,S=Sleepingstones,deep=clamp(cam/6560)
  g.save();g.beginPath();g.rect(x,0,w,540);g.clip();g.imageSmoothingEnabled=true
  sky(g,x,w,cam,t)
  cloud(g,mix(470,330,deep),.12,.75,t);P.mist(g,x,w,mix(500,400,deep),160,'226,160,190',.22,t,0)
  // Others, a long way off, and just as fast asleep
  g.save();g.translate(0,-cam*.45)
  for(let i=0;i<12;i++){const px=seed(i+4)*2100-80+P.left*.55,py=420+i*270;if(py-cam*.45<-260||py-cam*.45>700)continue;const c=sleeper(i%3);if(c)g.drawImage(c,SceneRaster.snap(px),SceneRaster.snap(py-70+sin(t*.5+i*2)*2),c.width*.75,c.height*.75)}
  g.restore();g.globalAlpha=.14;const q=g.createLinearGradient(0,0,0,540);q.addColorStop(0,'#3b2a68');q.addColorStop(1,'#a9668a');g.fillStyle=q;g.fillRect(x,0,w,540);g.globalAlpha=1
  cloud(g,mix(560,390,deep),.4,.8,t*1.4)
  g.save();g.translate(0,-cam)
  P.cliff(g,40,-1,cam,1);P.cliff(g,1880,1,cam,2)
  const on=(y,h=320)=>y>cam-h&&y<cam+640
  if(on(a.old.y,760)){giant(g,a,t);edge(g,a.old.surface,a)}
  // Its arm grows from the far shoulder, behind the face.
  const high=S.palms[9]
  if(on(high.y,420)){palm(g,high,t);edge(g,high.surface,a)}
  DRUMMERS.forEach((d,i)=>{if(on(d[1],420))drummer(g,d,i,t)})
  S.ledges.forEach((q,i)=>{if(on(q.y)){ledge(g,q,i,a,t);edge(g,q,a);const brow=brows.find(b=>b[0]===i);if(brow)underfoot(g,q,brow,a,t,s.calm)}})
  if(on(6850))pika(g,t,s.calm)
  for(const q of S.palms)if(q!==high&&on(q.y,420)){palm(g,q,t);edge(g,q.surface,a)}
  for(const f of S.fists)if(on(f.to,420))fist(g,f,t)
  for(const q of S.runes)if(on(q.y,460))rune(g,q,a,t)
  for(const c of S.lamps)if(on(c.y,60))P.camp(g,c,S.camps.indexOf(c)<=a.rest,t,S.surface)
  g.restore();g.restore();g.globalAlpha=1
 }
 function actors(g,s,v,a,cam){
  const S=Sleepingstones,t=a.clock
  if(a.old.awake&&!a.old.done)for(const h of a.old.hands)hand(g,h,a)
  P.climber(g,s,a,S.surface,{streak:'#ffd3a0',light:'104,88,80'})
  P.loose(g)
  g.save();g.translate(0,cam);const [x,w]=P.view(v)
  const low=clamp((cam-6000)/560);if(low)cloud(g,mix(560,430,low),1.2,.92,t*2)
  P.mist(g,x,w,500,90,'214,160,200',.14,t*1.6,2);P.glass(g,x,w,'14,8,32',.5);g.restore()
 }
 return {get interest(){return interest},begin(){P.begin();pulse=resting=alert=hide=ears=0;lids.clear();interest=null},advance,landscape,actors,drop(){others=[];heap=null;P.drop()},ready:P.ready}
})()
