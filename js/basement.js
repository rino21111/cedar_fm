/* The hobby room / Cedar FM.
   The record rack swings open upstairs. Below it, the model,
   the Meteor backglass and the television share their close-up artwork. */
(()=>{
 'use strict'
 const {PI,sin,cos,min,max,floor,round}=Math
 const clamp=(x,l=0,h=1)=>min(h,max(l,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const oval=(g,x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fillStyle=c;g.fill()}
 const grad=(g,x,y,z,w,...cols)=>{
  const f=g.createLinearGradient(x,y,z,w)
  cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f
 }
 function soft(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
  px(g,x-r,y-r,2*r,2*r,f)
 }
 function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 function line(g,x,y,X,Y,col,width=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=col;g.stroke()
 }
 let hinge=null,doorCel,armCel
 function hingeView(g,q){
  // Hinge on the right. The leading edge swings out, revealing the steps.
  doorCel??=canvas(104,177)
  armCel??=canvas(144,96)
  const src=doorCel.getContext('2d'),w=g.canvas.width/960
  src.drawImage(g.canvas,818*w,126*w,78*w,133*w,0,0,104,177)
  armCel.getContext('2d').drawImage(g.canvas,807*w,246*w,108*w,72*w,0,0,144,96)
  px(g,818,126,78,133,'#2e1515')
  px(g,820,128,74,128,'#97502c')
  px(g,823,130,68,123,'#140e13')
  px(g,825,131,64,121,grad(g,825,130,825,255,'#1b0d13','#44201c','#ce6d32'))
  for(let x=827;x<=882;x+=6)px(g,x,131,1,88,'#200f1675')
  for(let i=0;i<6;i++){
   const x=826+i*2,y=245-i*7
   px(g,x,y,61-i*4,7,'#572216')
   px(g,x,y,61-i*4,4,'#ac4d20')
   px(g,x,y,61-i*4,1.2,'#ffbe60')
  }
  line(g,885,243,877,203,'#3e1715',2.3)
  line(g,885,180,877,202,'#ffad47',1.5)
  line(g,884,179,878,168,'#ffbf53',1.2)
  px(g,841,174,18,19,'#482318')
  px(g,843,176,14,15,'#f68c35')
  px(g,844,178,12,12,'#ffe784')
  for(let i=1;i<4;i++)px(g,842,175+i*4,16,1.4,'#8d4228')
  soft(g,850,184,33,'#ff9e3ea0')
  soft(g,856,254,41,'#ff943f61')
  px(g,818,126,78,4,'#e0833a')
  px(g,819,125,77,1,'#f2a560')
  g.imageSmoothingEnabled=false
  const angle=q*1.36,span=max(1,round(78*cos(angle))),edge=896-span,dy=34*sin(angle)
  // The side of the cabinet has a solid timber return, stained to match.
  px(g,edge-8*q,126+dy,9*q,133,'#432019')
  px(g,edge-6*q,128+dy,3*q,124,'#823819')
  for(let x=0;x<span;x++){
   const z=1-x/span,y=126+dy*z
   g.drawImage(doorCel,104*x/span,0,104/span,177,edge+x,y,1,133+4*z*q)
   px(g,edge+x,y,1,133,'rgba(39,13,12,'+q*.27+')')
  }
  line(g,edge,126+dy,896,126,'#f59c4b',1.5)
  // The reading light arches through the foreground in front of both doors.
  g.save()
  g.beginPath()
  for(const [x,y] of [[812,268],[820,263],[825,262],[826,257],[831,256],[847,255],[860,257],[873,262],[886,273],[896,288],[902,303],[899,305],[890,286],[882,276],[866,265],[847,260],[834,260],[833,264],[842,272],[815,282]])g.lineTo(x,y)
  g.clip();g.drawImage(armCel,807,246,108,72)
  g.restore()
 }
 // Only the LP spine is visible until a sleeve has actually been lifted.
 function nearPull(s){
  return !s.discover.basement&&s.p.x>765&&s.p.x<904&&s.p.y<336&&!s.p.seat
 }
 function brass(g,s,v,t){
  if(!s.discover.brass){
   px(g,856,137,4,29,'#442320')
   px(g,855,138,3,28,'#ef963a')
   px(g,855,141,3,3,'#ffe9aa')
   px(g,855,160,3,2,'#ffe9aa')
   return
  }
  // The sleeves part, then the ring drops on its fixed bail. Keep the
  // cue local to the shelf so walking away or pulling it dismisses it.
  const first=!s.discover.basement
  v.fx.pullAt??=v.t
  const age=s.calm||!first?6:v.t-v.fx.pullAt
  const gap=round(14*smooth(age/.36))
  const swing=clamp((age-.18)/.64)
  const fall=1-(1-swing)**2*cos(9*swing)
  g.save()
  g.beginPath();g.rect(855-gap,138,2+gap*2,31);g.clip()
  px(g,840,138,32,31,grad(g,841,138,841,169,'#120d16','#48201c','#2a1119'))
  for(let i=0;i<3;i++){
   line(g,840+i*2,138,837+i*2,169,['#884b2c','#ebb375','#454969'][i],2)
   line(g,867+i*2,138,872+i*2,169,['#5d4251','#dc763e','#b9946e'][i],2)
  }
  px(g,846,140,20,27,'#190f16')
  px(g,847,141,18,24,grad(g,849,141,861,164,'#cd7a35','#623022','#ac5922'))
  px(g,848,142,16,22,'#38191a')
  for(const x of [849,862])for(const y of [143,162]){
   px(g,x,y,1.5,2,'#6e331d')
   px(g,x,y,1.5,1,'#f3b75e')
  }
  // The lower edge catches the light from the stairwell.
  px(g,845,167,22,1,first?'#ffb94c':'#914121')
  if(first)soft(g,856,166,20,'#fa811854')
  const h=3+5*fall,cy=148+h
  oval(g,857,cy+1,9,h+2,'#160e16')
  oval(g,856,cy,9,h+1.5,grad(g,848,148,863,163,'#ffeaa0','#e3932b','#a24019','#ffc24a'))
  oval(g,856,cy,6,h-1.5,'#592119')
  oval(g,856,cy+1,5.5,h-2,'#200f18')
  px(g,853,cy+h,6,1,'#fff395')
  px(g,851,144,10,6,'#652516')
  px(g,852,144,8,5,grad(g,852,144,852,149,'#fff192','#d88921','#894214'))
  px(g,849,150,1.5,4,'#fff4ad')
  const glint=first&&!s.calm?max(0,cos((age-.96)*2))**24:0
  if(glint>.04){
   g.globalAlpha*=glint
   soft(g,849,152,10,'#ffbd33be')
   px(g,848,147,1.5,10,'#fffdc9');px(g,845,151,8,1.5,'#fffdc9')
  }
  g.restore()
  if(hinge?.q){hingeView(g,hinge.q);return}
  if(nearPull(s)&&age>.5){
   g.save()
   g.globalAlpha*=smooth((age-.5)/.18)
   g.fillStyle='#1b1115d9'
   g.beginPath();g.roundRect(829,99,54,23,6);g.fill()
   for(let i=0;i<4;i++)g.fillRect(852+i,122+i,8-i*2,1)
   g.fillStyle='#fff1c7';g.textAlign='center';g.textBaseline='middle'
   PanelType.draw(g,'PULL',856,110,14)
   g.restore()
  }
 }
 // Both the shelf and the close view use the transport's own drawing.
 // The two reels pivot on fixed spindles, not on the paper highlights.
 let machine,spool,tabletop,tableFrame
 function control(g,x,y,r,a){
  g.save();g.translate(x,y);g.scale(r/10,r/10)
  oval(g,-1,2,11,11,'#2b121e92')
  oval(g,0,0,11,11,'#30141b')
  oval(g,0,0,10,10,grad(g,-6,-9,6,10,'#fff4c0','#b5753e','#381823','#de8e48'))
  oval(g,0,0,8,8,'#352131')
  for(let j=0;j<13;j++){
   const p=j*PI*2/13
   px(g,round(cos(p)*7),round(sin(p)*7),1,1,'#d8a26d')
  }
  oval(g,0,-.5,6,6,grad(g,0,-6,0,6,'#735643','#261b23','#34232b'))
  line(g,0,0,sin(a)*7,-cos(a)*7,'#ffe7ab',1.55)
  g.restore()
 }
 function disc(){
  const tile=canvas(174,174),g=tile.getContext('2d')
  g.translate(87,87)
  oval(g,0,0,86,86,'#190f1c')
  oval(g,0,0,84,84,grad(g,-30,-83,20,82,'#fff5c8','#d8883e','#6c301e','#f8b966','#8c401f'))
  oval(g,0,0,81,81,'#73331f')
  oval(g,0,0,80,80,grad(g,-66,-66,60,71,'#b77038','#ffd492','#da9550','#f6ba74','#ad5c31'))
  for(let r=30;r<80;r+=2){
   g.beginPath();g.arc(0,0,r,0,2*PI);g.strokeStyle=r%3?'#5123181a':'#fff8c328';g.stroke()
  }
  for(let j=0;j<4;j++){
   g.rotate(PI/2)
   function opening(offset,mode,col){
    g.save()
    g.translate(offset,0);g.globalCompositeOperation=mode
    g.beginPath();g.moveTo(34,-10)
    g.quadraticCurveTo(36,-13,60,-21);g.quadraticCurveTo(68,-22,70,-14)
    g.quadraticCurveTo(73,0,70,14);g.quadraticCurveTo(68,22,60,21)
    g.quadraticCurveTo(36,13,34,10);g.quadraticCurveTo(31,0,34,-10)
    g.fillStyle=col;g.fill();g.restore()
   }
   opening(2,'source-over','#ffe6a5')
   opening(-2,'source-over','#9c4727')
   opening(0,'destination-out','#000')
   oval(g,41,-41,3.5,3.5,'#fff6b5')
   oval(g,41,-42,3.25,3.25,'#6f321e')
   oval(g,41,-42,1.8,1.8,'#3f1a1e')
  }
  for(let j=0;j<11;j++){
   const u=.45+.066*j
   line(g,73*cos(u),73*sin(u),77*cos(u),77*sin(u),'#613121a8')
  }
  return tile
 }
 function recorder(){
  const tile=canvas(416,340),g=tile.getContext('2d')
  // Oiled wood, a recessed chassis and a pale brushed panel.
  px(g,0,0,416,340,grad(g,0,0,0,340,'#552313','#89331a','#441a18','#25101a'))
  for(let j=0;j<150;j++)px(g,j*43%416,j*53%103,1+j%5,65+j*21%236,j%3?'#1c091626':'#ffb14a2f')
  px(g,0,318,416,22,grad(g,0,318,0,340,'#24121a','#d17738','#50231c'))
  px(g,17,49,382,279,'#1a0c14')
  for(const x of [20,382]){
   px(g,x,52,14,270,grad(g,x,0,x+14,0,'#40191c','#c56226','#9c3916','#461316'))
   px(g,x,52,14,3,'#ffb96b')
   px(g,x+4,58,1,254,'#ffb3574a')
  }
  const steel=grad(g,32,0,381,0,'#67433f','#a67560','#d4ab81','#a96f55','#d7ae89','#815247')
  px(g,34,51,348,269,steel)
  for(let j=0;j<500;j++){
   px(g,34+j*119%230,52+j*97%267,18+j*41%95,1,j%3?'#250b1915':'#ffebaf20')
  }
  px(g,34,52,348,3,'#ffe5ad')
  px(g,34,55,348,165,grad(g,0,55,0,220,'#3f171994','#280d1bb6','#5a231923'))
  px(g,34,220,348,5,'#31121b')
  px(g,34,225,348,2,'#ffe6c1')
  px(g,34,313,348,7,'#492523')
  px(g,34,313,348,2,'#fff1bb')
  for(const x of [42,374])for(const y of [233,306]){
   oval(g,x,y,3,3,'#47222a');line(g,x-1,y+1,x+1,y-1,'#e6bb86')
  }
  for(const x of [103,311]){
   oval(g,x-1,106,88,89,'#270c17b7')
   oval(g,x,101,84,84,'#582521')
   oval(g,x,101,78,78,'#21131b')
   for(let r=25;r<78;r+=2){
    g.beginPath();g.arc(x,101,r,0,PI*2);g.strokeStyle=r%3?'#532923':'#392021';g.stroke()
   }
  }
  // Guide posts and capstans, with the tape running into the shield.
  for(const side of [-1,1]){
   const x=208+side*142,u=208+side*97
   line(g,x+side*21,142,x+side*8,203,'#22131a',4)
   line(g,x+side*8,203,208+side*38,188,'#28111b',4)
   line(g,x+side*7,202,208+side*38,187,'#a95e34')
   control(g,x,199,12,side*.51);control(g,u,199,8,-side*.87)
   oval(g,x-side*26,206,6,6,'#401b1c');oval(g,x-side*26,205,4,4,'#ffdf9b')
  }
  px(g,142,177,132,43,'#38161c');px(g,145,179,126,40,'#562c29')
  px(g,147,179,122,2,'#ffe1a4');px(g,153,184,110,31,'#1c0e15')
  px(g,155,186,106,27,grad(g,0,183,0,213,'#3f2023','#0f0d1a','#251318'))
  for(const x of [163,253]){
   px(g,x-42,233,84,49,'#f3d0a5')
   px(g,x-41,232,82,48,'#38151d')
   px(g,x-38,235,76,42,grad(g,0,235,0,277,'#7a2d15','#ff961e','#ffe770','#ffbc38','#bf560f'))
   px(g,x-35,238,70,2,'#ffce5677')
   for(let j=0;j<17;j++){
    const a=-.752+j*.094,l=j%4?37:33
    line(g,x+l*sin(a),284-l*cos(a),x+40*sin(a),284-40*cos(a),j>12?'#c43219':'#612118',j%4?1:1.7)
   }
   g.fillStyle='#6e331a';g.textAlign='center';g.font='bold 10px Cedar, monospace'
   PanelType.draw(g,'VU',x,264,11);PanelType.draw(g,x===163?'L':'R',x+26,268,11)
   px(g,x-33,273,66,2,'#88301b95')
  }
  for(const [x,y,r,a] of [[65,252,12,-.4],[97,252,10,.8],[65,291,16,-1],[97,291,11,.5],
   [317,252,10,-.5],[350,252,12,1.35],[317,291,11,.69],[350,291,16,.5]])control(g,x,y,r,a)
  for(const x of [65,350]){
   for(let i=0;i<11;i++){
    const a=-2.25+i*.45
    line(g,x+18*sin(a),291-18*cos(a),x+20*sin(a),291-20*cos(a),'#4c1e1d')
   }
  }
  px(g,124,288,168,19,'#2b1519')
  for(let i=0;i<7;i++){
   const x=126+i*23
   px(g,x,290,21,15,grad(g,0,290,0,305,'#efe2bf','#ae7659','#65332c','#371c1c'))
   px(g,x+1,291,18,8,i===6?'#a12d13':'#4b3435')
   px(g,x+4,292,11,1,'#ffe5946d')
  }
  return tile
 }
 function transport(g,pos,calm,small=false){
  machine??=recorder();spool??=disc()
  g.drawImage(machine,0,0)
  for(const x of [103,311]){
   g.save();g.translate(x,101)
   // Integral revolutions so the 32 second loop closes without a jump.
   g.rotate((x===103?.18:.99)+(calm?0:pos*(x===103?16:17)*PI/16))
   g.drawImage(spool,-87,-87);g.restore()
   oval(g,x,101,30,30,grad(g,x-14,72,x+16,128,'#fff5ce','#9a5331','#38161e','#fff0a7'))
   oval(g,x,101,26,26,'#29151f')
   control(g,x,101,19,.71)
   oval(g,x,101,6,6,'#29151f');oval(g,x-1,100,4,4,'#ebc28f')
   px(g,x-2,97,3,2,'#fffce0')
   soft(g,x-44,50,66,'#ffe19c40')
  }
  g.textAlign='center';g.font='bold 20px Cedar, monospace';g.fillStyle='#ffbf58'
  if(!small)PanelType.draw(g,'0:'+String(floor(pos)).padStart(2,'0')+'.'+floor(pos*10)%10,208,205,20)
  px(g,195,215,26,3,tape.playing?'#bdf190':'#37191b')
  for(const x of [163,253]){
   const a=tape.playing&&!calm?.4*sin(pos*5+x)+.17*sin(19*pos)+.12:-.67
   line(g,x,275,x+28*sin(a),275-28*cos(a),'#5e1f19',2)
   oval(g,x,275,4,2,'#451a14')
  }
  if(tape.playing)soft(g,210,201,52,'#ec842329')
 }
 // The shelf copy is a fifth of the size. Set its counter in tiny digits
 // that fit the glass, straight on the pixel grid.
 const figures=['75557','26227','71747','71717','55711','74717','74757','71122','75757','75717']
 function counter(c,seconds){
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#ffbf58'
  let x=35
  for(const k of '0:'+String(seconds).padStart(2,'0')){
   if(k===':'){c.fillRect(x,38,1,1);c.fillRect(x,40,1,1);x+=2;continue}
   for(let y=0;y<5;y++)for(let i=0;i<3;i++)if(+figures[k][y]&4>>i)c.fillRect(x+i,37+y,1,1)
   x+=4
  }
  c.restore()
 }
 // Upstairs, the open reel now sits on the low shelf next to the guitar.
 // The same silhouette clips both walking sprites and the wooden cheeks.
 function profile(g){
  g.moveTo(136,408)
  g.lineTo(136,378)
  g.lineTo(138,375)
  g.arc(151.5,374,13.5,-PI,-.37)
  g.lineTo(168,369)
  g.arc(181,374,13.5,-PI+.37,0)
  g.lineTo(198,374)
  g.lineTo(198,402)
  g.lineTo(194,408)
  g.closePath()
 }
 function musicReel(g,s,night,dawn){
  if(!Discover.art('basement'))return
  const pos=tape.time(),frame=floor(pos*16)*4+Number(tape.playing)+2*Number(s.calm)
  if(!tabletop||frame!==tableFrame){
   tableFrame=frame
   tabletop??=canvas(83,67)
   const c=tabletop.getContext('2d')
   c.setTransform(83/416,0,0,67/340,0,0)
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   transport(c,pos,s.calm,true)
   counter(c,floor(pos))
  }
  g.save()
  g.translate(-6.75,0)
  oval(g,166,408,36,4,'#210e1877')
  px(g,138,406,56,4,'#251216')
  g.beginPath();profile(g);g.clip()
  g.imageSmoothingEnabled=false
  g.drawImage(tabletop,136,358,62.25,50.25)
  px(g,136,358,63,52,grad(g,136,358,185,409,
   night?'#d67a4331':dawn?'#ffaf552d':'#ffefcb09',night?'#180d2765':'#1d0f221a'))
  if(tape.playing)soft(g,167,394,10,'#ff9f3561')
  g.restore()
 }
 // Build the return stair and the album table once, in painting pixels.
 // This happens before the room is sampled onto its gameplay grid, so the
 // grain, hard edges and the night lighting match the adjacent furniture.
 function furnish(art){
  const c=canvas(1671,941),g=c.getContext('2d')
  g.drawImage(art,0,0)
  const r=(...a)=>px(g,...a)
  const poly=(pts,col)=>{
   g.beginPath()
   for(const [x,y] of pts)g.lineTo(x,y)
   g.closePath();g.fillStyle=col;g.fill()
  }
  const wood=(x,y,w,h,col,seed)=>{
   r(x,y,w,h,col)
   // Narrow vertical grain in the same direction as the surrounding cedar.
   for(let i=0;i<w*.94;i++){
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
    const a=x+floor(rnd()*w),b=y+floor(rnd()*h*.79)
    r(a,b,1+floor(rnd()*2),floor(rnd()*(y+h-b)),rnd()>.47?'#ffb64b12':'#2d12121e')
   }
  }
  // The stair looks up at the back of the record cabinet. The beam
  // hides the header. Set the foot of the door one tread above the
  // original flight, keeping its handrail and both outside stringers.
  g.save()
  g.beginPath()
  for(const [x,y] of [[78,61],[237,61],[237,182],[225,181],[220,188],[246,270],[244,275],[71,275]])g.lineTo(x,y)
  g.closePath();g.clip()

  // Return walls converge at the sill. Pick up cedar grain from the
  // upright beside the sconce, at the same scale as the stair painting.
  for(const [x,w] of [[71,18],[89,14],[220,23]]){
   g.drawImage(art,248,65,w,117,x,61,w,216)
  }
  r(71,61,33,209,grad(g,71,0,102,0,'#47100836','#ff7d1638','#47110dcb'))
  r(212,61,31,209,grad(g,214,0,244,0,'#280e11','#6c200ca9','#41100721'))
  for(const x of [83,93,229]){
   r(x,61,1,198,'#3d0c0d8c');r(x+1,61,1,199,'#ffaf4149')
  }
  // The dark reveal runs right up behind the beam. Light catches only
  // the thin inner edge of the casing and the lip of the brass pull.
  r(95,61,132,193,'#240e0b')
  for(const x of [97,216]){
   wood(x,61,9,192,grad(g,x,61,x+9,61,'#51210e','#ad4813','#69210a'),x*125)
   r(x+1,62,1,190,'#ffa43c82')
   r(x+6,62,2,190,'#48130c91')
   r(x-1,244,11,10,'#4b1a0f')
   r(x,244,9,1,'#c26a24')
  }
  // The five walnut boards show through the varnish.
  const face=grad(g,108,60,211,254,'#57200e','#8d3610','#ac5019','#7c2a0c','#86330f')
  r(108,60,105,191,face)
  for(let i=0;i<5;i++){
   const x=108+21*i
   g.save();g.globalAlpha=.32
   g.drawImage(art,249+i,68,21,117,x,61,21,190)
   g.restore()
   wood(x,62,21,188,['#cc7e2512','#4410060c','#ffb6270a'][i%3],3202+i*173)
   if(i){
    r(x,61,1,190,'#41150c8a')
    r(x+1,62,1,188,'#ffb14041')
   }
  }
  r(108,61,105,190,grad(g,108,0,213,0,'#310909a4','#51151013','#ff83200a','#26080d52'))
  r(108,61,105,190,grad(g,0,61,0,251,'#1c0b0fd1','#41130f14','#ec6e101c','#7f310d09','#39091163'))
  r(211,62,2,188,'#dc6e225f')
  r(109,61,2,188,'#2708087c')
  r(95,61,132,6,'#2f110d')
  r(98,62,126,2,'#8c3d16')
  r(71,61,173,60,grad(g,0,61,0,121,'#160e10b8','#200f1300'))
  soft(g,88,165,98,'#ff8a1e48')
  soft(g,213,171,85,'#ff741522')
  for(const y of [91,212]){
   r(211,y,5,16,'#2d0d0b')
   r(212,y,3,14,'#94501b');r(213,y,1,12,'#e59032')
   r(212,y+6,3,2,'#381008')
  }
  // Hinge on the right, just like the moving record shelf upstairs.
  oval(g,123,169,10,9,'#41110ab0')
  oval(g,121,165,9,9,'#300d09')
  oval(g,121,164,8,8,'#c66a1e')
  oval(g,121,165,7,7,'#59230c')
  oval(g,120,163,6,6,'#391508')
  oval(g,120,162,6,6,grad(g,120,156,120,168,'#ffdd66','#ed972e','#8b350d','#54200c','#ce6411'))
  oval(g,118,159,2.6,1.8,'#fff5ac')
  r(122,162,2,1,'#ffbe39')
  // Light leaking under the door and falling across a shallow landing.
  r(108,251,105,2,grad(g,108,0,213,0,'#ad3c0c','#ffc459','#ffdc72','#cb5710'))
  poly([[94,253],[227,253],[244,275],[71,275]],'#521b09')
  g.save()
  g.beginPath();g.moveTo(96,254);g.lineTo(225,254)
  g.lineTo(239,275);g.lineTo(73,275);g.closePath();g.clip()
  g.drawImage(art,82,202,139,15,71,254,171,21)
  r(72,254,172,21,grad(g,0,254,0,275,'#2e100ab9','#832a0710','#ffc74d6b'))
  soft(g,157,272,54,'#ff992549')
  g.restore()
  line(g,94,254,72,274,'#fb9428',1.6)
  poly([[226,208],[243,254],[244,274],[240,274],[226,253]],grad(g,226,210,239,271,'#67270c','#853408','#4e1707'))
  line(g,226,253,241,274,'#421508',2.4)
  g.restore()
  Discover.each('hobbyHall',g,art)

  // Extend the empty section of the seat seam and the horizontal grain
  // of the tabletop all the way to the album. Leave the album's shadow.
  g.save()
  g.beginPath();g.moveTo(667,775);g.lineTo(679,756);g.lineTo(737,756)
  g.lineTo(743,784);g.lineTo(750,823);g.lineTo(657,823);g.lineTo(657,787);g.closePath();g.clip()
  // Carry the wood along its grain, sampling inside the rim. Horizontal
  // strips preserve the thickness of the scratches across the entire top.
  g.drawImage(art,622,753,62,28,657,753,88,28)
  g.beginPath();g.moveTo(647,789);g.quadraticCurveTo(678,775,747,774)
  g.lineTo(751,835);g.lineTo(650,835);g.closePath();g.clip()
  g.drawImage(art,646,798,24,22,654,773,96,22)
  g.drawImage(art,644,794,25,30,654,795,49,30)
  g.drawImage(art,999,795,28,30,703,795,48,30)
  r(651,772,104,56,grad(g,651,786,754,786,'#7a2b0f00','#f18c4d11','#68220d0d'))
  r(652,774,100,10,grad(g,0,774,0,784,'#50200e77','#86381a00'))
  g.beginPath();g.moveTo(647,789);g.quadraticCurveTo(678,775,747,774)
  g.strokeStyle='#682811';g.lineWidth=2.4;g.stroke()
  r(734,773,24,59,grad(g,734,0,758,0,'#3b141200','#3b14128e'))
  g.restore()
  return c
 }
 // Both versions go through the room's pixel grid and lighting together.
 // Continue the holes below the tools at their original pitch. The brass
 // lamp's foot and its reflection extend just behind the camera's grip.
 function packedDesk(art){
  const c=furnish(art),g=c.getContext('2d')
  g.save()
  g.beginPath();g.moveTo(343,345);g.lineTo(369,345)
  g.lineTo(404,345)
  g.lineTo(404,358);g.lineTo(407,358);g.lineTo(407,366)
  g.lineTo(405,366);g.lineTo(405,382);g.lineTo(409,390)
  g.lineTo(404,395);g.lineTo(345,395);g.lineTo(345,366)
  g.lineTo(343,366);g.closePath();g.clip()
  g.drawImage(art,343,320,65,25,343,345,65,25)
  px(g,343,345,66,24,grad(g,0,345,0,369,'#af380000','#82260335','#84210363'))
  g.drawImage(art,408,367,15,9,343,367,67,9)
  // The pool of light reaches the front lip of the desk. Pick up the
  // changes in value from the exposed wood just left of the envelopes.
  g.drawImage(art,406,375,10,20,343,375,67,20)
  px(g,343,375,67,20,grad(g,343,379,407,379,'#d04d00ed','#ff911585','#ffbf3918','#ffcc4d00'))
  for(let i=0;i<47;i++){
   px(g,344+(i*47)%63,376+(i*23)%19,1+(i*11)%13,1,i%3?'#ffefa51b':'#992a0010')
  }
  g.beginPath();g.ellipse(333,382,23,11,0,0,2*PI);g.clip()
  g.translate(665,0);g.scale(-1,1)
  g.drawImage(art,309,369,14,21,309,369,14,21)
  g.restore()
  return c
 }
 // The basement painting is 1671 × 941. The only daylight comes from
 // the narrow high window, so the lamp and pinball remain warm at night.
 function highWindow(g,s,v,t,night,dawn){
  const grove=Discover.art('roadgrove'),valley=Discover.art('canopy'),trees=Discover.art('roadtrees')
  const eye=!s.calm&&Number.isFinite(v.viewCenter)?v.viewCenter-480:0
  g.save()
  g.beginPath();g.rect(522,77,441,58);g.rect(976,77,392,58);g.clip()
  if(grove?.naturalWidth&&valley?.naturalWidth){
   // The well is at ground level. Look between actual trunks into a
   // sliver of the valley, never over the rail of the deck upstairs.
   const w=valley.width,h=valley.height
   g.drawImage(valley,.13*w,.53*h,.74*w,.13*h,282+round(eye*.57),42,1328,131)
   px(g,512,70,874,72,'#85bdd32a')
   g.drawImage(grove,328+round(eye*.24),-234,1229,669)
   if(!night)px(g,515,70,866,76,dawn?'#ffd38b36':'#18316120')
   if(trees?.naturalWidth)g.drawImage(trees,426+round(eye*.093),-352,1055,594)
  }
  px(g,515,70,866,76,grad(g,0,75,0,135,'#10091569','#101a3918','#61331c32'))
  if(!night){
   // Evening and first light reach the well too. The blue deepens to
   // the same shade the night uses, so the hour never jumps.
   const u=WeatherArt.hour(s)
   WeatherArt.lowSun(g,519,75,855,63,u.low*.8,u.dawn)
   if(u.night>.01){g.globalAlpha=u.night;px(g,519,75,855,63,'#071247c8');g.globalAlpha=1}
  }
  if(night||s.rain)px(g,519,75,855,63,night?'#071247c8':'#3046666d')
  if(s.rain){
   g.globalAlpha=s.rain*.45
   for(let i=0;i<45;i++){
    const x=540+((i*179)%826),y=62+(i*347+t*(35+i%11))%87
    line(g,x,y,x-2,y+4+i%5,'#abd4df',1.25)
   }
  }else if(night){
   for(let i=0;i<12;i++){
    const x=538+(i*127)%815+7*sin(t*.67+i),y=99+18*sin(i*5+t*.52)
    g.globalAlpha=.42+.35*cos(i*3.24+t*1.5)
    soft(g,x,y,8,'#e1ee557b');px(g,x,y,2,2,'#fff69a')
   }
  }
  g.globalAlpha=1
  // A narrow rebate around each pane and the reflected edge of the
  // work lamp hold the moving grove behind the sill.
  for(const [x,w] of [[522,441],[976,392]]){
   px(g,x,77,w,7,grad(g,0,77,0,84,'#100922ac','#130c2200'))
   px(g,x,77,3,58,'#210f287e')
   px(g,x+w-4,77,4,58,'#1006198c')
   px(g,x+w-5,79,1,54,'#ffc56b4b')
   px(g,x,131,w,2,'#240f184e')
  }
  soft(g,1095+eye*.08,172,111,'#fd954a66')
  px(g,522,134,848,1,'#fdc68150')
  g.restore()
 }
 let roomShade
 function lamplight(g,s,t,night,dawn){
  const d=s.discover,off=d.floorDark,late=night||d.stars&&!d.hideStars
  if(!late&&dawn)soft(g,808,148,488,'#ffd88d1e')
  if(!roomShade){
   roomShade=canvas(1114,627)
   const a=roomShade.getContext('2d')
   a.scale(2/3,2/3)
   px(a,0,0,1671,942,'#10112d')
   a.globalCompositeOperation='destination-out'
   // Tungsten pools overlap at the stairs. The top of the recessed
   // sofa catches quite a bit more light than the carpet in the aisle.
   for(const [x,y,r] of [[26,162,130],[142,212,286],[326,143,133],[398,335,201],[1097,204,165],[815,281,193],[1190,314,192],[1362,345,132],[1554,240,246],[1432,694,273],[813,812,351]])soft(a,x,y,r,'#ffbe76')
  }
  const day=dawn?.21:.08
  g.save();g.globalAlpha=(late?.48:day+(.48-day)*WeatherArt.hour(s).night)+s.rain*.07
  g.drawImage(roomShade,0,0,1671,941);g.restore()
  g.save()
  g.globalCompositeOperation='screen'
  g.globalAlpha=late?.84:.26
  if(s.lamps.album!==false)soft(g,1451,690,72,'#ffa9287a')
  soft(g,1480,812,91,'#e6690f54')
  soft(g,1182,365,67,'#f2b74362')
  soft(g,953,374,111,'#eb873035')
  if(!off)soft(g,1548,236,94,'#ffca6482')
  g.restore()
  if(s.lamps.album===false){
   // Keep the smaller amber votive alight when the reading lamp is off.
   // Only the lit paint comes down, so the carpet around it stays put.
   g.save();g.globalCompositeOperation='darken'
   soft(g,1432,712,late?250:200,late?'#643f2cf0':'#7d543ed8')
   g.globalCompositeOperation='multiply'
   soft(g,1432,712,late?230:190,late?'#9c96b4e0':'#c4bccbc0')
   g.restore()
   g.save();g.translate(1441,691);g.rotate(.45)
   oval(g,0,0,30,8,'#793b1c')
   oval(g,0,0,27,6,'#251923')
   oval(g,-2,-2,9,4,'#996043')
   g.restore()
  }
  if(off){
   soft(g,1546,245,257,'#100e29ea')
   soft(g,1588,489,131,'#10102891')
   g.save();g.translate(1549,239);g.rotate(.22)
   oval(g,0,0,43,9,'#663727')
   oval(g,1,0,40,7,'#251824')
   oval(g,-1,-3,14,6,'#78503a')
   g.restore()
  }else{
   soft(g,1542,253,136,'#ffaf3940')
   g.save();g.translate(1501,517);g.scale(1,.28)
   soft(g,0,0,205,'#ffbc452e');g.restore()
  }
  // The deep shelf casts its own shadow. A shielded red bulb is left
  // on over the film when the work light is switched off.
  if(d.dial){
   // It tints the board and desk rather than hanging over them as a haze.
   g.save();g.globalCompositeOperation='multiply'
   const red=g.createRadialGradient(392,322,0,402,368,190)
   for(const [at,c] of [[0,'#d6513f'],[.3,'#a23d38'],[.62,'#6f3b46c8'],[1,'#5a3a5000']])red.addColorStop(at,c)
   px(g,205,170,390,390,red);g.restore()
   g.save();g.translate(384,301);g.rotate(-.38)
   oval(g,0,0,26,7,'#291324')
   oval(g,0,0,22,5,'#811820')
   oval(g,0,-1,8,4,'#ff6140')
   g.restore()
   soft(g,384,303,34,'#ff3a1c50')
  }else{
   soft(g,395,368,100,'#ffce7237')
   if(!s.calm)for(let i=0;i<9;i++){
    const x=347+(i*149)%132+8*sin(t*.43+i),y=315+(i*39+t*5)%58
    px(g,x,y,1.7,1.7,'#fff4b899')
   }
  }
 }
 // Both cars move after the third delivery. Build the moving piece out
 // of the gondola that is already in the painting. Continue the two
 // dark ridges and paired cables through its old position just once.
 let tram
 function liftPieces(art){
  const patch=canvas(44,57),b=patch.getContext('2d')
  b.translate(-897,-256)
  b.beginPath()
  for(const [x,y] of [[908,264],[928,259],[932,268],[922,272],
   [930,284],[938,286],[938,311],[920,313],[900,311],[900,285],
   [909,284],[915,274],[909,273]])b.lineTo(x,y)
  b.closePath();b.clip()
  b.drawImage(art,857,275,42,48,897,265,44,52)
  b.drawImage(art,936,254,26,23,897,254,44,17)
  // Let the left-hand ridge fall away into the more distant valley.
  const edge=canvas(44,42),a=edge.getContext('2d')
  a.drawImage(art,939,271,23,42,0,0,44,42)
  a.globalCompositeOperation='destination-in'
  px(a,0,0,44,42,grad(a,0,0,42,3,'#ffffff00','#ffffffff'))
  b.drawImage(edge,897,271)
  for(const y of [264,269]){
   line(b,895,y+5,942,y-5,'#1c172b',2.5)
   line(b,895,y+4.6,942,y-5.4,y===264?'#c4ad8d':'#9e8d82',1.1)
  }
  const car=canvas(35,27),c=car.getContext('2d')
  c.translate(-902,-285)
  c.beginPath()
  for(const [x,y] of [[902,288],[907,286],[919,285],[933,286],[936,288],[936,308],[920,311],[903,309]])c.lineTo(x,y)
  c.closePath();c.clip();c.drawImage(art,0,0)
  const mail=canvas(35,27),m=mail.getContext('2d')
  m.drawImage(car,0,0)
  m.globalCompositeOperation='source-atop'
  // Enamel on the two panels. Preserve the timber framing and brass
  // fittings from the red car, with a little light behind the glass.
  px(m,0,15,35,12,grad(m,0,0,35,0,'#278481','#076064','#103944','#11212b'))
  px(m,0,16,17,1,'#f6ce6b');px(m,17,16,17,1,'#b57e43')
  px(m,0,22,17,2,'#155260');px(m,17,23,16,2,'#0f2d3b')
  px(m,6,18,5,3,'#f0ba5e');px(m,7,18,3,1,'#ffeb94')
  px(m,17,4,1,21,'#241422c5')
  for(const x of [2,9,20,27]){
   px(m,x,6,5,9,'#34232a')
   px(m,x+1,7,3,7,x<16?'#ffd96c':'#d38647')
   px(m,x+1,7,2,3,x<16?'#fff5ae':'#ffda74')
  }
  return {patch,car,mail}
 }
 function mailLift(g,s,t){
  if((s.discover.mailBest||0)<3)return
  if(!tram){
   const art=Discover.art('hobby')
   if(!art)return
   tram=liftPieces(art)
  }
  g.drawImage(tram.patch,897,256)
  const q=s.calm?.25:smooth(clamp(.5+cos(t*.43)*.63))
  for(const back of [true,false]){
   const x=round(805+159*(back?1-q:q)),y=(back?264:269)-.218*(x-919)
   g.save();g.translate(x,y)
   if(back)g.scale(.83,.83)
   for(const u of [-4,4]){
    oval(g,u,-u*.218,3,2.6,'#261723')
    oval(g,u,-u*.218-.35,1.75,1.5,'#b68247')
    px(g,u-1,-u*.218-1,1.5,1,'#ffeabd')
   }
   line(g,-5,2,5,0,'#30222b',2.75)
   line(g,-5,1,5,-1,'#e9ad63',1.15)
   g.rotate(s.calm?0:sin(PI*q)*sin(t*1.72)*.024*(back?1:-1))
   for(const dir of [-1,1]){
    line(g,0,1,dir*8,18,'#231628',3.5)
    line(g,-.3,3,dir*8-.3,18,dir<0?'#f0bb58':'#a77648',1.42)
   }
   g.drawImage(back?tram.mail:tram.car,-17,16)
   soft(g,-8,27,14,back?'#ffd77147':'#fc98462c')
   if(!back)px(g,-9,34,2,1,'#ffde78')
   g.restore()
  }
 }
 let albumSource,albumPrint
 function openPage(d){
  const page=d.albumPage
  if(Number.isInteger(page)&&memories[page])return memories[page]
  return d.frames?.find(f=>f.fixed&&f.id===page)||d.frames?.findLast(f=>f.fixed)||memories[0]
 }
 function printsAtHome(g,s){
  const d=s.discover,film=window.CedarFilm
  if(!film)return
  const prints=d.frames||[]
  const mounted=prints.find(f=>f.fixed&&f.id===d.denPrint)
  const picture=film.image(mounted)
  if(picture){
   g.save()
   px(g,388,111,73,67,'#d4a878')
   px(g,390,113,69,63,'#f7dca9')
   g.drawImage(picture,391,120,66,44)
   px(g,391,120,66,44,'#c3532e30');px(g,391,120,66,2,'#30162566')
   px(g,388,111,73,67,grad(g,388,111,460,175,'#ffd16421','#984b2120','#49101e42'))
   g.restore()
  }
  // An old page keeps its original sequence number. A developed print
  // keeps its own ID even when newer photographs are added or removed.
  const page=openPage(d),memory=Array.isArray(page)?page:null
  const source=memory?Discover.art(memory[0]):film.image(page)
  // Two different old pages can come from different crops of the
  // same painting. The frame, not the room, identifies the thumbnail.
  if(source){
   if(albumSource!==(memory||source)){
    albumSource=memory||source
    albumPrint??=canvas(120,80)
    expose(albumPrint.getContext('2d',{willReadFrequently:true}),source,memory||[null,0,0,1,1],!!memory)
   }
   g.save()
   g.transform(1,-.10,.215,.96,764,773)
   px(g,-2,2,89,53,'#5c281fa6')
   px(g,-2,-2,89,54,'#ffedc6')
   g.drawImage(albumPrint,0,0,85,49)
   px(g,0,0,85,49,grad(g,0,0,85,49,'#ffbb6545','#9a452c40','#61282a70'))
   g.restore()
  }
 }
 // The two old machines share a projector. After both games have made
 // their mark, a lunar shutter occasionally passes over the mural's sun.
 let shadowStart=null
 function eclipse(g,t,calm){
  shadowStart??=t
  const age=calm?8:(t-shadowStart)%63
  if(age>18||age<0)return
  const dx=age<7?-66*(1-smooth(age/7)):age<11?0:66*smooth((age-11)/7)
  const cover=1-smooth(Math.abs(dx)/64)
  g.save()
  g.globalAlpha=.48*cover
  px(g,523,156,539,81,grad(g,660,156,660,237,'#19134bdb','#271641c5','#140c3f00'))
  g.globalAlpha=cover
  soft(g,664,203,68,'#ff6d3280')
  oval(g,664,203,31.4,28.4,'#ffbd46')
  oval(g,664,203,29.7,26.8,'#fff4a6')
  g.beginPath();g.ellipse(664,203,29,26,0,0,PI*2);g.clip()
  oval(g,664+dx,203-dx*.08,28.9,25.8,'#130e2f')
  g.restore()
  if(cover>.85){
   g.save()
   g.globalAlpha=(cover-.85)/.15
   const x=664+(dx>0?-22:22),y=dx>0?219:186
   soft(g,x,y,17,'#fff076be')
   px(g,x-6,y,14,2,'#fffdd0')
   px(g,x,y-6,2,14,'#fffdd0')
   g.restore()
  }
 }
 // Finishing the three gold launch lanes lights a comet mechanism
 // behind the miniature sky. Its brass aperture runs on a slow cam.
 let cometStart
 function paintedComet(g,t,still){
  cometStart??=t
  const progress=still?.58:((t-cometStart)%17)/4.7
  if(progress>1||progress<0)return
  const x=round(1042-232*progress),y=round(169+67*progress)
  g.save()
  g.beginPath();g.rect(538,158,520,105);g.clip()
  g.globalAlpha=clamp(min(progress,1-progress)*8)
  for(let i=34;i>=0;i--){
   const u=x+i*3,v=y-round(i*.85+sin(i*.45))
   px(g,u,v-1,4,3,'#ffd470'+(185-i*5).toString(16).padStart(2,'0'))
   if(i%3===0)px(g,u+1,v+6*sin(i),2,2,'#ffbf65')
  }
  soft(g,x,y,28,'#ffd56ba5');soft(g,x,y,12,'#fffabbc9')
  px(g,x-8,y,18,2,'#fbd474');px(g,x,y-7,2,16,'#fff7b0')
  px(g,x-2,y-2,6,6,'#ffffe5')
  g.restore()
 }
 // Fixed, irregular pinholes keep their angular separation as the drum turns.
 const pinholes=Array.from({length:246},(_,i)=>{
  const seed=n=>Math.abs(sin(n*131.73)*4901.07%1)
  return {x:seed(i+37)*1671,y:seed(i+1)*638,phase:seed(i+3)*PI*2}
 })
 function projector(g,s,t){
  if(!s.discover.stars||s.discover.hideStars){
   shadowStart=null
   return
  }
  // Dusty blue spill on the carpet and a slowly drifting pinhole sky.
  g.save()
  px(g,0,0,1671,941,grad(g,0,0,0,760,'#0c103775','#262c5431','#10103052'))
  soft(g,1343,190,125,'#4e9fec7a')
  oval(g,1343,188,7,6,'#cef8ff')
  soft(g,870,565,480,'#7aabed3a')
  if(s.discover.meteorEclipse)eclipse(g,t,s.calm)
  const a=t*.053
  for(let i=0;i<pinholes.length;i++){
   const p=pinholes[i]
   const x=round((p.x+t*6.6)%1671)
   const y=round(p.y+14*sin(a+p.phase))
   // Keep the train, cabinets, window and pictures readable.
   if(y<143&&x>511&&x<1385 || y>245&&y<501 || x>1103&&x<1480&&y>194&&y<411)continue
   const gold=i%7===0,w=gold?5:i%3===0?3:1
   g.globalAlpha=(.5+.33*cos(t*1.24+p.phase))*clamp((655-y)/40)
   if(w===1){px(g,x,y,2,2,'#c6ffff');continue}
   soft(g,x,y,w*3,gold?'#ffde80a0':'#71cfffbe')
   px(g,x-w,y,w*2+2,2,gold?'#ffe4a0':'#c6ffff')
   px(g,x,y-w,2,w*2+2,gold?'#ffe4a0':'#c6ffff')
  }
  g.restore()
 }
 let backglass
 function pinball(g,t){
  const art=Discover.art('meteor')
  if(!art)return
  g.save()
  if(!backglass){
   // Downsample the print in steps so the lettering still reads at room scale.
   backglass=art
   for(const w of [688,344,172,86]){
    const tile=canvas(w,round(w*92/112))
    tile.getContext('2d').drawImage(backglass,0,0,tile.width,tile.height)
    backglass=tile
   }
  }
  g.imageSmoothingEnabled=false
  g.drawImage(backglass,1127,223,112,92)
  px(g,1127,223,112,92,grad(g,1127,223,1239,315,'#fff7d32b','#ffdb9408','#6b2d175b'))
  px(g,1128,224,110,2,'#fffbd854')
  for(let i=0;i<3;i++){
   const q=(t*.5+i/3)%1
   g.globalAlpha=(.5+.5*sin(q*PI*2))**3
   const x=[1159,1187,1204][i],y=[348,360,345][i]
   soft(g,x,y,18,'#feed68f0');oval(g,x,y,3,2,'#fffdb9')
   soft(g,1166+i*16,416,12,'#ff8b37ea')
  }
  g.restore()
 }
 function contactStrip(g,s){
  const roll=s.discover.frames
  if(!roll?.length)return
  // Keep the last strip on the bench for reprints when the roll is done.
  const pending=roll.filter(f=>!f.fixed)
  const strip=pending.length?pending:roll.slice(-6)
  g.save()
  g.translate(346,333)
  g.rotate(-.074)
  px(g,2,3,61,15,'#3e16139f')
  px(g,0,0,61,15,'#321b1c')
  for(let x=1;x<60;x+=3){
   px(g,x,1,2,1.5,'#e89c4c')
   px(g,x,12,2,1.5,'#b77146')
  }
  for(let i=0;i<strip.length;i++){
   const x=2+10*i,img=window.CedarFilm?.image(strip[i])
   if(img)g.drawImage(img,x,4,8,7)
   px(g,x,4,8,7,img?'#bb61374a':'#bb6137')

  }
  for(const x of [4,53]){
   px(g,x,-3,5,8,'#803920')
   px(g,x,-4,4,7,'#ce7c39')
   px(g,x,-4,4,2,'#ffde98')
  }
  g.restore()
 }
 function under(g,s,v,t,night,dawn){
  if(s.room==='music'){
   brass(g,s,v,t)
   musicReel(g,s,night,dawn)
   return
  }
  if(s.room!=='basement')return
  // The room tube is an attract loop. Stop its decorative movement
  // along with the glints and pinball lamps in Less motion.
  if(s.basementArt==='refined'&&s.calm)t=0
  g.save();g.scale(960/1671,540/941)
  highWindow(g,s,v,t,night,dawn)
  printsAtHome(g,s)
  mailLift(g,s,t)
  ModelRail.mini(g,s,t)
  contactStrip(g,s)
  lamplight(g,s,t,night,dawn)
  pinball(g,t)
  g.save();g.translate(1357,344);g.scale(1,75/104)
  g.beginPath();g.roundRect(-52,-52,104,104,23);g.clip()
  g.imageSmoothingEnabled=false
  g.drawImage(preview(t,s),-52,-52,104,104)
  for(let y=-50;y<52;y+=5)px(g,-52,y,104,1,'#0c0a192b')
  soft(g,-29,-28,45,'#ffcb8c3a');g.restore()
  soft(g,1357,350,108,'#8af6f836')
  projector(g,s,t)
  if(s.discover.meteorArc)paintedComet(g,t,s.calm)
  g.restore()
 }
 function clip(g,s,x,y,pet){
  if(s.room==='music'&&x>75&&x<254&&y<418&&Discover.art('basement')){
   g.beginPath();g.rect(0,0,960,540);g.translate(-6.75,0);profile(g);g.translate(6.75,0)
   g.clip('evenodd')
  }
  if(s.room!=='basement')return
  // The pit table and open album sit between the player and the lens.
  if(s.p.seat&&!pet&&y>400){
   g.beginPath();g.rect(0,0,960,540)
   g.moveTo(357,461);g.quadraticCurveTo(369,449,408,446);g.lineTo(430,444)
   g.lineTo(432,437);g.lineTo(548,434);g.lineTo(558,445);g.lineTo(604,460);g.lineTo(604,498);g.lineTo(357,498);g.closePath()
   g.clip('evenodd')
  }else if(x<175||x>790){
   g.beginPath();g.rect(0,0,960,540)
   if(x<175){
    g.moveTo(0,353);g.lineTo(78,344);g.lineTo(134,363);g.lineTo(141,407);g.lineTo(174,464);g.lineTo(165,522);g.lineTo(0,522)
   }else{
    g.moveTo(789,456);g.lineTo(805,416);g.lineTo(840,416);g.lineTo(840,395);g.lineTo(815,383);g.lineTo(834,358);g.lineTo(878,376);g.lineTo(874,429);g.lineTo(960,413);g.lineTo(960,540);g.lineTo(789,540)
   }
   g.closePath();g.clip('evenodd')
  }
 }
 function items(s,A){
  if(s.room==='music'){
   A('master','Open reel deck',126,356,66,62,159,375,'down')
   if(s.discover.brass){
    const top=nearPull(s)?97:121
    A('brass','Pull the brass latch',820,top,78,175-top,819,291,'right')
   }
  }
  if(s.room!=='basement')return
  A('upstairs','Upstairs',19,30,150,248,97,303)
  // The lamp and the postcards share a workbench with the film strip.
  if(s.discover.frames?.some(f=>f.fixed))A('deskPrint','Choose a photograph',214,54,60,58,243,314,'up')
  A('postbag','Read postcards',236,201,53,39,267,320)
  A('planet','Desk lamp',175,140,62,48,180,319)
  A('modelRail','Valley railway',307,89,323,203,467,318)
  A('meteorLake','Play Meteor Lake',634,118,91,174,676,316)
  A('cabinetTV','Play Dusk Line',730,154,166,126,809,306)
  A('floorLight','Floor lamp',857,83,87,78,903,300,'up')
  A('albumLight','Reading lamp',800,352,86,62,862,343,'down')
  A('albumSwitch','Reading lamp',858,414,36,64,862,343,'down')
  A('starlight','Star projector',731,87,78,61,750,300)
  A('pitLeft','Sit by the album',180,377,276,162,325,356,'down')
  A('pitRight','Sit by the blanket',455,377,306,162,629,356,'down')
  A('souvenirs','Photo album',408,425,175,65,484,357,'down')
 }
 function sitInPit(left,api){
  api.sit(left?355:589,475,left?'right':'left')
  api.dog(left?389:572,359)
 }
 function use(id,s,api){
  if(s.room==='music'&&id==='master'){
   if(!Discover.art('basement')){
    Scene.load('basement')
    api.toast('Warming up the reel deck…')
    return true
   }
   api.show('Four-track',host=>Spools.open(host,s,api))
   return true
  }
  if(s.room==='music'&&id==='brass'){
   if(hinge)return true
   api.fx('click');api.hold('reach',.48);api.dog(762,316)
   // Slip the sleeve back into the moving shelf before going downstairs.
   if(s.recordHand)Records.reshelve(s,true)
   s.discover.basement=true;api.save()
   hinge={at:0,q:0}
   return true
  }
  if(s.room!=='basement')return false
  switch(id){
  case 'upstairs':api.fx('door');api.go('music',831,298,'down');break
  case 'pitLeft':case 'pitRight':sitInPit(id==='pitLeft',api);break
  case 'postbag':
   api.fx('page',.65)
   api.show('The mail bundle',host=>openPost(host,s,api))
   break
  case 'modelRail':ModelRail.open(s,api);break
  case 'meteorLake':Meteor.open(s,api);break
  case 'cabinetTV':api.show('Dusk Line',host=>openCRT(host,s,api));break
  case 'deskPrint':api.show('Photo album',host=>openAlbum(host,s,api,true));break
  case 'souvenirs':
   if(!s.p.seat)sitInPit(true,api)
   api.show('Photo album',host=>openAlbum(host,s,api))
   break
  case 'albumLight':case 'albumSwitch':api.fx('click');s.lamps.album=s.lamps.album===false;api.save();break
  case 'planet':api.fx('click');s.discover.dial=!s.discover.dial;api.save();break
  case 'floorLight':api.fx('click');s.discover.floorDark=!s.discover.floorDark;api.save();break
  case 'starlight':
   api.fx('click')
   if(!s.discover.stars)api.toast('Eighteen pinholes. A wire runs down to the TV.')
   else {s.discover.hideStars=!s.discover.hideStars;api.save()}
   break
  default:return false
  }
  return true
 }
 function tick(s,v,api,dt){
  if(hinge&&s.room==='music'){
   hinge.at+=dt
   if(!hinge.q&&hinge.at>.15)api.fx('slider',.84)
   hinge.q=s.calm?1:smooth((hinge.at-.15)/.75)
   if(hinge.at>(s.calm?.28:1.42)){
    hinge=null
    if(s.p.x>740&&s.p.y<337&&(!UI.modal.open||window.RoomMusic?.carrying()))api.go('basement')
   }
  }
 }
 function enter(s,api,from){
  hinge=null
  shadowStart=null;cometStart=null
  if(from==='music')Spools.exit()
  if(s.room==='basement'){
   Scene.load('worktop')
   const page=openPage(s.discover)
   if(Array.isArray(page))Scene.load(page[0])
   // The original couch sat a little higher. Settle a resumed seat on
   // its cushion without changing the side or disturbing the dog.
   if(s.p.seat==='resting'&&s.p.y===458){
    s.p.x=s.p.x<465?355:589
    s.p.y=475
   }
  }
 }
 function edge(s,api,dx,dy){
  if(s.room==='basement'&&dy<-.6&&s.p.y<290&&s.p.x<160){
   api.go('music',831,298,'down');return true
  }
 }

 // The spindles in the room track the live four-track transport.
 const tape={time:()=>Spools.time(),get playing(){return Spools.playing()}}
 function housing(host,s,kind,label){
  const root=document.createElement('div')
  root.className='bas-close bas-'+kind
  const c=canvas(512,434)
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  c.setAttribute('aria-label',label)
  c.tabIndex=0
  root.append(c);host.append(root)
  const room=Scene.backdrop(host,'hobby',1369,343,205,250,'#1c0c129e')
  const unwatch=PanelType.watch(c)
  let last=0,frame
  function loop(paint){
   const run=now=>{
    const dt=clamp((now-last)/1000,0,.05)
    last=now
    frame=requestAnimationFrame(run)
    if(!document.hidden)paint(dt)
   }
   run(performance.now())
  }
  function aim(e){
   const b=c.getBoundingClientRect()
   return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]
  }
  function destroy(){
   if(frame)cancelAnimationFrame(frame)
   unwatch();root.remove();room.remove()
  }
  return {c,g,root,loop,aim,destroy}
 }
 // Cards live both under the lamp and in the railway close-up. Their first
 // six fields also describe the print in the cedar box on older saves.
 const railPhotos={
  shed:['shed',.03,.118,.945,'08 JUN 79','Signal Works',
   'Rails on the handcar. Our signal’s in the shed.',
   'I cycled to the crossing to inspect the line. Brake the yellow handcar at each post to stamp the slip. Set the green cabinet’s dials to those readings and the shed bolt draws back.'],
  fernpool:['fernpool',.13,.023,.86,'21 JUN 79','Fern Falls',
   'I saw our brass bridge in three bowls of water.',
   'On the trail to the lake, the dog slipped through the ferns by the fence. There’s a kettle beyond the falls. I brewed a cup and saved spring water for the three bowls by the window.'],
  lodge:['lodge',.561,.305,.426,'30 AUG 79','Camp Sundown',
   'A timetable on the back of a picture of the last crossing.',
   'I took the boat to camp. The key to the rec hall went missing again. Try the red canoe on One Pine. I pinned the photo to the mountain print above the piano.'],
  summit:['summit',.56,.077,.437,'06 SEP 79','Summit observatory',
   'A platform without a name. We could just see its roof from up here.',
   'From the drive I took the tram to the observatory. I marked three sightings of that roof in the green survey book under the bunk. Look for the gold globe.'],
  station:['station',.42,.15,.55,'NIGHT POST','The return wire',
   'Two cars running again, just like the summer we built it.',
   'Your mail made it up the hill. Check the little lift above the railway. I could hear the return wire singing all the way up to the summit.'],
  halt:['halt',.023,.021,.94,'NIGHT MAIL','Hollow Halt',
   'There’s a whistle in the woods again. We’ll keep a seat for you both.',
   'Take your bike past Signal Works to the end of the forest road. Park at Hollow Halt and step onto the platform. The last carriage has a window for each of you.']
 }
 function postmark(g){
  g.save();g.translate(67,3);g.rotate(.067)
  px(g,0,0,52,61,'#fff0c4')
  for(let i=1;i<61;i+=6){
   for(const x of [0,51])px(g,x-1,i,3,3,'#fff0c4')
   if(i<51)for(const y of [0,60])px(g,i,y-1,3,3,'#fff0c4')
  }
  px(g,4,4,44,53,'#234858')
  oval(g,30,19,9,9,'#f69941')
  for(const x of [10,19,39]){
   const y=x===19?7:x===10?14:16
   px(g,x-1,y,2,40-y,'#ffd587')
   for(let j=1;j<21;j++)px(g,x-floor((j%8)*.71+j*.14),y+j,floor((j%8)*.71+j*.14)*2+1,1,'#ffd587')
  }
  px(g,7,40,38,2,'#ffa843')
  g.font='bold 10px Cedar, monospace'
  g.textAlign='center';g.fillStyle='#ffdda7';PanelType.draw(g,'CEDAR',26,53,10,36)
  g.globalAlpha=.64
  for(let j=0;j<4;j++)for(let i=-53;i<54;i++)px(g,i,round(43+j*5+4*sin(i*.13)),1,2,'#49292b')
  g.strokeStyle='#44222a';g.lineWidth=2
  for(const r of [23,20]){
   g.beginPath();g.arc(-25,45,r,0,PI*2);g.stroke()
  }
  g.restore()
 }
 function souvenir(g,card,img,detail,bridge){
  const [name,u,v,w]=card
  g.save()
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  const photo=(x,y,width,height)=>{
   g.save()
   g.translate(name==='lodge'?118:548,147);g.rotate(name==='lodge'?-.092:.087)
   px(g,-91,-60,196,126,'#260d129c')
   px(g,-95,-65,192,123,'#fff2c4');px(g,-90,-60,182,105,'#542d1e')
   if(detail)g.drawImage(detail,x,y,width,height,-90,-60,182,105)
   if(name==='fernpool'&&bridge){
    // An old snapshot of the three lenses, each catching a different
    // part of the train. The actual bowls never start in this order.
    for(let j=0;j<3;j++){
     g.save();g.beginPath();g.arc(-90+31.4+j*58.9,-8,23,0,PI*2);g.clip()
     g.drawImage(bridge,-89,-58,182,98)
     g.fillStyle='#2c8a9363';g.fill();g.restore()
    }
   }
   px(g,-90,-60,182,105,'#ce853530')
   // Folded corner, and a little red cotton sticking out from the top.
   for(let i=0;i<10;i++)px(g,87+i,57-i,11-i,1,i===9?'#b88451':'#dbab74')
   px(g,-17,-65,34,13,'#3b121c65')
   px(g,-19,-68,34,14,'#93301b');px(g,-19,-68,34,9,'#c1522b');px(g,-18,-67,32,1,'#ffb766')
   g.restore()
  }
  g.drawImage(img,u*img.width,v*img.height,w*img.width,w*img.width*232/672,0,0,672,232)
  px(g,0,0,672,232,grad(g,0,0,672,232,'#ffc76735','#ffdda510','#59432826'))
  for(let i=0;i<720;i++)px(g,round(sin(i*72)*334+336),round(cos(i*34)*115+116),2,1,'#ffffbb28')
  if(name==='shed'){
   // Leave the yellow handcar and the dials visible together.
   g.save();g.scale(672/(960*w),672/(960*w));g.translate(-960*u,-540*v)
   RailPostcards.turnout?.(g,false);g.restore()
  }
  if(name==='halt'){
   // The station name is painted in the scene after the shelter art.
   g.save();g.translate((304/960-u)*672/w,(173/960-v*540/960)*672/w)
   g.rotate(.06);g.textAlign='center';g.fillStyle='#522f20';g.font='bold 9px Cedar, monospace'
   PanelType.draw(g,'HOLLOW HALT',0,3,9,62)
   g.restore()
  }
  if(detail&&name==='lodge')photo(0,0,detail.width,detail.height)
  if(detail&&name==='summit')photo(1450,303,222,128)
  if(detail&&name==='fernpool')photo(0,0,detail.width,detail.height)
  g.restore()
 }
 function openPost(host,s,api,{start,close}={}){
  const d=s.discover
  const cards=['shed','fernpool','lodge','summit']
  if(!close&&d.mailBest>=3)cards.unshift('station')
  if(d.nightLine)cards.unshift('halt')
  const root=document.createElement('section')
  root.className='bas-post'
  root.innerHTML=`<img class="bas-wood" alt=""><article><div class="bas-card">
    <div class="bas-message" aria-live="polite">
     <div class="bas-face"><canvas width="672" height="232" aria-hidden="true"></canvas></div>
     <div class="bas-letter"><h2></h2><time></time><p></p></div>
     <canvas class="bas-mark" width="128" height="80" aria-hidden="true" hidden></canvas>
    </div>
    <nav><button aria-label="Previous postcard">‹</button><small></small><button aria-label="Next postcard">›</button>
     <button class="bas-turn"></button><button class="bas-end"></button></nav>
   </div></article>`
  host.append(root)
  const q=name=>root.querySelector(name),card=q('.bas-card'),g=q('canvas').getContext('2d')
  q('.bas-wood').src=asset('worktop.png')
  postmark(q('.bas-mark').getContext('2d'))
  const [prev,next,flip,done]=root.querySelectorAll('button')
  let index=max(0,cards.indexOf(start)),drag,serial=0,anim,reverse=false,printed
  // Print the photograph at the screen's own size, so none of it is doubled.
  function develop(){
   const c=g.canvas,css=c.clientWidth
   if(css){
    const w=round(min(2016,css*(window.devicePixelRatio||1)))
    if(c.width!==w){c.width=w;c.height=round(w*232/672)}
   }
   g.setTransform(c.width/672,0,0,c.height/232,0,0)
   px(g,0,0,672,232,'#946642')
   if(printed)souvenir(g,...printed)
  }
  function label(){
   if(close){done.textContent='Railway';return}
   const marked=window.Mementos?.postcardOnShelf(s,cards[index])
   done.textContent=marked?'Put back':'Display'
   done.setAttribute('aria-pressed',!!marked)
   done.title=marked?'Return to the stack':'Display on bedroom shelf'
   done.hidden=!window.Mementos
  }
  function turn(step,over=false){
   const id=++serial
   if(step||over)api.fx('page',.79)
   index=(index+step+cards.length)%cards.length
   reverse=over&&!reverse
   const data=railPhotos[cards[index]]
   const [name,,,,date,place,caption,hint]=data
   q('h2').textContent=place
   q('time').textContent=date
   q('p').textContent=reverse?hint:caption
   q('small').textContent=(index+1)+' / '+cards.length
   q('.bas-mark').hidden=!reverse
   q('.bas-face').hidden=reverse
   card.classList.toggle('address',reverse)
   flip.textContent=reverse?'Photo':'Turn over'
   label()
   if(!reverse){
    printed=null;develop()
    const show=([img,detail,bridge])=>{
     if(serial!==id)return
     if(img){printed=[data,img,detail,bridge];develop()}
     else q('p').textContent='This photograph didn’t load. Turn over for the letter.'
    }
    const extra=name==='lodge'?['fernbridge']:name==='fernpool'?['teabowls','fernbridge']:name==='summit'?['summit']:[]
    Promise.all([name,...extra].map(k=>Discover.art(k)||Scene.load(k))).then(show)
   }
   if(!s.calm){
    anim?.cancel()
    const from=over?'scaleX(.08) rotate(2deg)':'translate('+(-(step||1)*5)+'%, -5%) rotate('+(-(step||1)*4)+'deg)'
    anim=card.animate?.([{transform:from,opacity:.73},{transform:'none',opacity:1}],{duration:195,easing:'ease-out'})
   }
  }
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);flip.onclick=()=>turn(0,true)
  done.onclick=()=>{if(close)close();else{Mementos.displayPostcard(s,api,railPhotos[cards[index]]);label()}}
  card.onpointerdown=e=>{
   if(e.button!==0||e.target.closest('nav')||drag)return
   card.setPointerCapture?.(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  card.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag=null
   if(Math.abs(dx)>26)turn(dx>0?-1:1)
   else if(Math.abs(dy)<12)turn(0,true)
  }
  card.onlostpointercapture=card.onpointercancel=()=>drag=null
  turn(0)
  const paper=new ResizeObserver(()=>{if(!reverse)develop()})
  paper.observe(card)
  return {
   key(e){
    if(e.key==='ArrowLeft')turn(-1)
    else if(e.key==='ArrowRight')turn(1)
    else if(e.key==='Escape'&&close)close()
    else if(e.key.toLowerCase()==='e'||e.target?.tagName!=='BUTTON'&&[' ','Enter'].includes(e.key))turn(0,true)
    else return false
    return true
   },
   destroy(){serial++;paper.disconnect();anim?.cancel();root.remove()}
  }
 }
 window.RailPostcards={open:openPost}

 // Family prints, framed using the same hills and
 // window mullions as the walk. All the captions predate the present day.
 const memories=[
  ['deck',.29,.00,.52,.63,'JUNE 1973','Before the roof','We carried every board up from the lake. From here the whole valley looked like a record sleeve.'],
  ['basement',.26,.20,.31,.34,'OCTOBER 1976','First take','The walls hummed in D. We left the hum and played along. Now the reels live upstairs by the guitar.'],
  ['station',.46,.02,.46,.72,'MARCH 1978','Last car up','The lift stopped in a storm. We spent two nights above the clouds, taking requests over the radio.'],
  ['lake',.08,.24,.5,.63,'JULY 1981','The brass spare','A bad knot, a short splash. Somewhere off the dock a key still shines like a little goldfish.'],
  ['trail',.66,.12,.32,.55,'AUGUST 1984','Wet footprints','The trail always ended at the lake. Until the dog came back through the ferns, soaking wet.'],
  ['meteor',0,0,1,1,'SEPTEMBER 1985','A silver eclipse','Only happened once. Three silver tabs fell in order. Moon first, then pine, then wave.'],
  ['hobby',.712,.14,.214,.31,'DECEMBER 1985','Stars indoors','He wired the little sky machine to the TV. Eighteen stars and a safe ride all the way home.'],
  ['hobby',.317,.174,.332,.288,'FEBRUARY 1986','The Night Line','It took all winter to build the valley. I tied the postcards with red string and left them under the lamp.']
 ]
 // Frame the same part of the photograph on the table and in close-up.
 function expose(g,img,[,x,y,w,h],aged){
  const {width:W,height:H}=g.canvas,aspect=460/308
  const width=min(w*img.width,h*img.height*aspect),height=width/aspect
  g.fillStyle='#5f3a23';g.fillRect(0,0,W,H)
  g.drawImage(img,(x+w*.5)*img.width-width/2,(y+h*.5)*img.height-height/2,width,height,0,0,W,H)
  if(!aged)return
  const film=g.getImageData(0,0,W,H),a=film.data
  let seed=47
  for(let k=0;k<a.length;k+=4){
   seed=seed*16807%2147483647
   const l=(a[k]*.28+a[k+1]*.58+a[k+2]*.14)*.62+seed/2147483647*16
   a[k]=l*1.17+a[k]*.19+31
   a[k+1]=l+a[k+1]*.19+17
   a[k+2]=l*.79+a[k+2]*.19+16
  }
  g.putImageData(film,0,0)
 }
 // Keep the old pages in sequence. Every print has a writable back, a
 // matching spot in the book and an actual frame above the workbench.
 function openAlbum(host,s,api,fromWall=false){
  const root=document.createElement('div'),film=window.CedarFilm
  const newer=film?.prints(s)||[],d=s.discover
  root.className='bas-album'
  root.innerHTML='<article><button class="bas-print" aria-label="Next photograph"><canvas width="460" height="308"></canvas><span></span></button><div class="bas-note"><h2></h2><p></p><div class="bas-own" hidden><textarea rows="3" maxlength="80" aria-label="Photograph caption" placeholder="Write on the back…"></textarea><div><button class="bas-hang"></button><a class="bas-copy">Keep a copy</a></div></div><nav><button aria-label="Previous photograph">‹</button><small></small><button aria-label="Next photograph">›</button></nav></div></article><button class="bas-tab">My prints</button>'
  host.append(root)
  const el=q=>root.querySelector(q),c=el('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  if(s.lamps.album===false)el('article').style.filter='brightness(.86) saturate(.88)'
  const card=el('.bas-print'),book=el('.bas-own'),tab=el('.bas-tab'),caption=el('textarea'),hang=el('.bas-hang'),copy=el('.bas-copy')
  const total=memories.length+newer.length
  let index=0,current,closed=false,self,dirty=false
  tab.hidden=!newer.length
  if(fromWall&&newer.length)index=memories.length+max(0,newer.findIndex(f=>f.id===d.denPrint))
  else if(Number.isInteger(d.albumPage)&&memories[d.albumPage])index=d.albumPage
  else if(newer.length)index=memories.length+max(0,newer.findIndex(f=>f.id===d.albumPage))
  function mark(){
   hang.textContent=self?.id===d.denPrint?'Take down':'Hang by desk'
  }
  function save(){if(dirty){dirty=false;api.save()}}
  caption.oninput=()=>{
   if(!self)return
   self.caption=caption.value
   d.frames.find(f=>f.id===self.id).caption=self.caption
   dirty=true
  }
  caption.onblur=save
  hang.onclick=()=>{
   if(!self)return
   api.fx('peg',.47)
   if(d.denPrint===self.id)delete d.denPrint
   else d.denPrint=self.id
   mark();api.save()
  }
  tab.onclick=()=>turn((self?0:memories.length)-index)
  function turn(step){
   save()
   if(step)api.fx('page')
   index=(index+total+step)%total
   self=newer[index-memories.length]
   const frame=self?[self.room,0,0,1,1,'DAY '+self.day+'   /   '+self.time,film.roomName(self),'']:memories[index]
   const [name,,,,,date,title,text]=frame
   book.hidden=!self;el('p').hidden=!!self
   tab.textContent=self?'Old prints':'My prints'
   if(self){
    caption.value=self.caption||''
    caption.placeholder=self.self?'A self-portrait…':self.rain?'I remember the rain…':'Write on the back…'
    copy.href=self.url
    copy.download='Cedar-'+self.room+'-day-'+self.day+'-'+self.id+'.jpg'
    mark()
   }else copy.removeAttribute('href')
   el('h2').textContent=title
   el('span').textContent=date
   el('p').textContent=text
   el('small').textContent=(index+1)+' / '+total
   c.setAttribute('aria-label',title)
   function develop(img){
    if(closed||img!==current)return
    expose(g,img,frame,!self)
    if(!s.calm)card.animate?.([{opacity:.52,transform:'rotate(-3deg) translateY(-6px)'},{opacity:1}],{duration:265})
   }
   current=self?film.image(self):Discover.art(name)
   if(current?.naturalWidth)develop(current)
   else if(self){
    const img=current=new Image()
    g.fillStyle='#613f2d';g.fillRect(0,0,460,308)
    img.onload=()=>develop(img)
    img.src=self.url
   }else{
    const pending=current=Scene.load(name)
    g.fillStyle='#613f2d';g.fillRect(0,0,460,308)
    pending.then(img=>{
     if(!img||current!==pending||closed)return
     current=img;develop(img)
    })
   }
  }
  turn(0)
  const [left,right]=root.querySelectorAll('nav button')
  card.onclick=right.onclick=()=>turn(1)
  left.onclick=()=>turn(-1)
  function key(e){
   if(e.target===caption){
    if(e.key==='Escape'){caption.blur();return true}
    return false
   }
   if(e.key==='ArrowLeft')turn(-1)
   else if(e.key==='ArrowRight')turn(1)
   else if(!['BUTTON','A'].includes(e.target?.tagName)&&[' ','Enter'].includes(e.key))turn(1)
   else return false
   return true
  }
  return {key,destroy(){
   closed=true
   if(!fromWall){d.albumPage=self?.id??index;dirty=true}
   save();root.remove()
  }}
 }
 // DUSK LINE. The miniature television in the room runs the very same
 // attract screen. The car rides a slack cable and leans as it brakes.
 const landscapes=[],twilights=[]
 let poster,tube,lastFrame=-1
 const W=256,H=184
 function ridge(refined,night=false){
  const n=Number(night)
  if(refined)return twilights[n]??=evening(night)
  if(landscapes[n])return landscapes[n]
  const landscape=landscapes[n]=canvas(W,H)
  const g=landscape.getContext('2d')
  px(g,0,0,W,142,grad(g,0,0,0,142,'#100f29','#213267','#ab5b75','#fc9a67'))
  for(let i=0;i<130;i++){
   const x=floor((sin(i*2.7)+1)*128),y=floor((cos(i*7.22)+1)*47)
   px(g,x,y,1,1,i%3?'#8aa2ca':'#ffe7ce')
  }
  if(!night){
   oval(g,186,93,29,29,'#ffbe72')
   for(let k=0;k<6;k++)px(g,154,99+k*4,67,1+k*.25,'#cf7272')
  }
  for(let j=0;j<3;j++)for(let i=0;i<W;i++){
   const y=round(105+14*j+13*sin(i*.047+j*6)+7*cos(i*.11+j*3)+2*sin(i*.53))
   px(g,i,y,1,150-y,['#814870','#543762','#24214b'][j])
  }
  px(g,0,140,W,44,grad(g,0,140,0,H,'#7b4b79','#1d254c'))
  for(let i=0;i<130;i++){
   const y=i%36,d=i%3?0:1
   px(g,d?round(187+cos(i)*25):floor(128+128*cos(i)),141+y,d?7:4,1,d?'#eb9884':'#51456f')
  }
  for(const dir of [-1,1]){
   g.save();if(dir===-1){g.translate(W,0);g.scale(-1,1)}
   for(let x=0;x<100;x++){
    const y=round(133+x*.57+4*sin(x*.26))
    px(g,x,y,1,H-y,'#15162f')
    if(x<77&&x%9===0)for(let j=0;j<29;j++)px(g,x-((j%11)>>1),y+j-27,1+(j%11),1,'#131532')
   }
   g.restore()
  }
  for(const x of [9,246]){
   px(g,x-2,103,4,50,'#211933')
   px(g,x-6,103,12,3,'#f6aa65')
  }
  for(let x=0;x<W;x++)px(g,x,cable(x),1,2,'#25172c')
  return landscape
 }
 // Night Post has a moon where Dusk Line has its sun. It sits below the
 // lettering, and only its lit rows are drawn, so the sky shows beside it.
 function crescent(g){
  for(let i=-12;i<=12;i++){
   const edge=round(Math.sqrt(156-i*i)),bite=i+4,inner=Math.abs(bite)<12?round(Math.sqrt(144-bite*bite))-5:-edge
   const from=max(-edge,inner)
   if(edge>from)px(g,204+from,91+i,edge-from,1,'#fceabb')
  }
 }
 // Both channels and the small room preview share the same 256-pixel
 // cutout. Leave open water between the headlands for the falling icons.
 function evening(night){
  const c=canvas(W,H),g=c.getContext('2d')
  const {box,dot,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  box(0,0,W,141,grad(g,0,9,0,140,'#100f29','#20265e','#8b456f','#ea7766','#ffc872'))
  for(let i=1;i<86;i++){
   const x=round(noise(i)*255),y=round(noise(7+i)*75)
   dot(x,y,i%7?'#758cc2':'#f2d4a8')
  }
  if(!night){
   soft(g,190,99,56,'#ff973790')
   for(let i=-24;i<=24;i++){
    const w=round(Math.sqrt(589-i*i))
    if(i<5||i%4!==0)dot(190-w,99+i,i>11?'#ffb34c':'#ffde89',w*2)
   }
  }
  for(const [x,y,w] of [[16,94,43],[74,88,23],[217,83,37],[146,91,31],[155,105,25]]){
   dot(x,y,'#f99a79',w);dot(x+4,y-1,'#dc7975',w-8);dot(x+7,y+2,'#f5a472',w-13)
  }
  p('#914264',0,98,12,90,42,111,62,104,74,108,112,91,129,101,135,99,150,112,158,107,185,118,210,105,224,108,256,90,256,143,0,143)
  p('#f19472',67,111,112,91,125,98,111,95,101,101,103,97,84,107,88,104)
  p('#623765',0,111,39,98,69,113,77,111,115,125,127,121,157,128,170,121,191,126,223,109,256,104,256,142,0,142)
  p('#38305b',0,102,27,113,64,121,83,131,114,135,131,128,163,134,185,133,222,119,256,116,256,142,0,142)
  box(0,141,W,43,grad(g,0,141,0,H,'#a25878','#373a72','#1f2552'))
  for(let i=0;i<96;i++){
   const y=round(noise(i+25)*42),x=round(noise(958+i)*255)
   dot(x,141+y,i%2?'#ab5d836b':'#3337669b',3+i%16)
   if(i%3)dot(179+x%21-y,141+y,'#ffb969a6',round(2+noise(i)*9))
  }
  // Reflections end where the near bank puts a foot into the water.
  p('#24204a',0,113,47,122,88,142,118,146,118,148,59,146,50,154,0,151)
  p('#24204a',256,110,210,127,196,140,168,145,173,147,208,146,225,151,256,151)
  for(const [x,y,h] of [[7,139,42],[23,143,29],[39,141,33],[51,147,16],[69,150,23],[77,152,10],[194,154,14],[211,146,23],[218,139,21],[230,142,38],[245,141,27],[251,140,42]]){
   const f=SceneRaster.shape(g)(x,y,h/30,h/30)
   f('#141632',-2,0,-1,-11,-8,-9,-4,-16,-7,-14,-2,-23,-4,-22,0,-30,5,-19,3,-20,8,-12,4,-13,10,-7,2,-9,2,0)
   f('#302350',0,-29,3,-22,1,-23,4,-18,0,-21)
  }
  p('#15152e',0,132,30,137,43,144,66,145,86,156,106,159,111,162,86,165,128,173,136,184,0,184)
  p('#15152e',256,128,237,136,211,139,199,148,169,153,165,158,194,158,156,168,136,184,256,184)
  for(const x of [9,246]){
   const y=cable(x)
   for(const dir of [-1,1]){
    line(x,y,x+6*dir,y+43,'#21152d',2)
    line(x,y+9,x+4*dir,y+42,'#75405c')
    for(let i=0;i<3;i++)line(x-dir*(1+i),y+7+i*8,x+dir*(i+2),y+15+i*8,'#291838')
   }
   box(x-7,y-2,15,4,'#27152d');dot(x-7,y-2,'#ffc170',15)
   box(x-1,y-5,3,3,'#ff5d3e');dot(x,y-5,'#ffee87')
  }
  for(let x=0;x<W;x++){
   dot(x,cable(x)-1,'#efa777')
   box(x,cable(x),1,2,'#24132d')
  }
  return c
 }
 const cable=x=>round(124-20*((x-128)/126)**2)
 function glyph(g,rows,c,x,y){
  rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(c[r[i]])px(g,x+i,y+j,1,1,c[r[i]])})
 }
 const star=['    x    ','    x    ','   xwx   ','  xwwwx  ','xxwwwwwxx','  xwwwx  ','   xwx   ','    x    ','    x    ']
 const storm=['     pp','    pp','   pp','  pwwwwp',' pwwwwp','    pp','   pp','  pp',' pp']
 function prize(g,x,y,bad){
  x=round(x);y=round(y)
  soft(g,x,y,11,bad?'#ff4d8e8a':'#ffe07295')
  glyph(g,bad?storm:star,{x:'#ffbe4d',w:bad?'#ffc4f3':'#fffee5',p:'#ff4282'},x-4,y-4)
 }
 function gondola(g,x,a,refined){
  const y=cable(x)
  g.save();g.translate(round(x),y);g.rotate(a)
  line(g,-7,10,0,1,'#1e1631',2);line(g,7,10,0,1,'#1e1631',2)
  px(g,-4,-2,8,4,'#fff2ae')
  px(g,-14,9,28,16,'#1c1631')
  px(g,-13,8,26,15,'#ff632a')
  px(g,-13,8,26,2,'#ffd270')
  px(g,-13,20,26,1,'#fff3af')
  for(const u of [-11,-3,5]){
   px(g,u,11,6,7,'#281634')
   px(g,u+1,12,4,5,'#76cfce')
  }
  if(refined){
   px(g,-5,-2,10,5,'#281732')
   for(const u of [-3,2]){
    px(g,u,-1,2,2,'#ffde7f')
    px(g,u,1,2,1,'#bf5d36')
   }
   for(const u of [-10,-2,6])px(g,u,12,2,2,'#d3fabe')
   px(g,-13,22,26,1,'#b82d30');px(g,-11,19,22,1,'#f7b134')
  }
  g.restore()
 }
 function word(g,str,x,y,n,col='#ffe6a1'){
  g.font='bold '+n+'px Cedar, monospace';g.textAlign='center'
  // Leave a margin on the curved face of the tube.
  const limit=g.canvas.width===W?2*min(x,W-x)-12:Infinity
  g.fillStyle='#160d2e';PanelType.draw(g,str,x+1,y+2,n,limit)
  g.fillStyle=col;PanelType.draw(g,str,x,y,n,limit)
 }
 function mailIcon(g,x,y){
  x=round(x);y=round(y)
  soft(g,x,y,14,'#fdb64d8e')
  px(g,x-7,y-5,15,11,'#28112e');px(g,x-6,y-4,13,9,'#ffce74')
  px(g,x-6,y-4,13,5,'#fff3cb')
  for(let i=-6;i<=6;i++)px(g,x+i,y+1-round(Math.abs(i)*.64),1,1,'#bc5340')
  px(g,x-1,y,3,3,'#d6422f')
 }
 // Words need a plain sky: `words` is the band of rows they stand in, where
 // no star may pass for part of a letter.
 function mailSky(g,t,refined,words){
  g.drawImage(ridge(refined,true),0,0)
  px(g,0,0,W,H,grad(g,0,0,0,H,'#0908229f','#10176aaa','#210934aa'))
  crescent(g)
  for(let i=0;i<41;i++){
   const x=12+i*77%232,y=round(Math.abs(sin(i*12.9898)*43758.5453)%1*80)
   if(words&&x>30&&x<224&&y>=words[0]&&y<words[1])continue
   px(g,x,y,1,1,'#abc4ff')
   if(sin(t*1.54+i)>0)px(g,x+1,y,1,1,'#fff5bd')
  }
  for(const side of [0,1]){
   const x=side?239:15
   px(g,x-16,133,32,15,'#100e2b')
   for(let i=0;i<10;i++)px(g,x-7-i,123+i,14+i*2,1,'#642e47')
   for(let i=-1;i<2;i++)px(g,x+i*8-2,135,5,6,'#fac478')
   px(g,x-15,146,31,2,'#764559')
  }
 }
 function attract(g,t,record,mail=false,unlocked=false,small=false,refined=false){
  if(mail)mailSky(g,t,refined,small?0:[20,88])
  else g.drawImage(ridge(refined),0,0)
  gondola(g,126+sin(t*.8)*85,.09*cos(t*.8),refined)
  word(g,mail?'NIGHT POST':'DUSK LINE',128,46,29,mail?'#b8edf9':'#ffb860')
  if(small){
   if(mail)mailIcon(g,58,76)
   else {prize(g,57,76);prize(g,126,61)}
   return
  }
  if(mail){
   mailIcon(g,37,61);word(g,'Catch three letters',136,65,13)
   word(g,'Stop at the lit depot',128,82,13)
  }else{
   prize(g,41,66);word(g,'Catch stars',94,70,12)
   prize(g,159,66,true);word(g,'Dodge',194,70,12)
  }
  // The set sun would swallow the prompt, so it sits over the dark lake. The
  // water goes quiet under it, or a glint can run through the letters. Both
  // lines keep below the car, which hangs lowest in the middle of its ride.
  for(let y=146;y<H;y++)px(g,0,y,W,1,'rgba(27,27,66,'+min(.8,(y-145)*.16)+')')
  const touch=matchMedia('(pointer:coarse)').matches
  word(g,touch?'Tap to start':'Click or press Space',128,161,15,'#bcffeb')
  word(g,record?'Best   '+record+(mail?' bag':' star')+(record===1?'':'s'):touch?'Drag to steer':'Drag or use arrow keys',128,175,13)
  if(unlocked)word(g,mail?'II':'I',231,24,13,'#ffdf92')
 }
 function preview(t,s){
  poster??=canvas(W,H)
  tube??=canvas(80,57)
  const refined=s.basementArt==='refined'
  const mail=!!s.discover.duskMail,frame=floor(t*8)*4+Number(mail)+2*Number(refined)
  if(lastFrame!==frame){
   lastFrame=frame
   attract(poster.getContext('2d'),t,0,mail,s.discover.stars,true,refined)
   const c=tube.getContext('2d')
   c.imageSmoothingQuality='high';c.drawImage(poster,0,0,80,57)
  }
  return tube
 }
 function openCRT(host,s,api){
  const refined=s.basementArt==='refined'
  const {c,g,root,loop,aim,destroy}=housing(host,s,'crt','Dusk Line. Catch gold stars and avoid lightning. Drag or use left and right to steer. Tap or press Space to begin. P pauses. T changes channel.')
  const screen=canvas(W,H),ctx=screen.getContext('2d')
  c.width=504;c.height=348;g.imageSmoothingEnabled=false
  const trim=canvas(504,348)
  const f=trim.getContext('2d')
  const material=grad(f,0,0,0,348,'#ffcb74','#f47e22','#d45012','#822716')
  function box(x,y,w,h,r,col){
   f.beginPath();f.roundRect(x,y,w,h,r);f.fillStyle=col;f.fill()
  }
  box(37,325,50,23,6,'#26121a')
  box(420,325,50,23,6,'#26121a')
  box(0,0,504,337,48,'#2b131b');box(3,3,498,330,46,material)
  // A moulded orange shell, panel seams and reflected lamp streaks.
  f.save();f.beginPath();f.roundRect(4,4,496,328,45);f.clip()
  px(f,4,4,496,329,grad(f,3,0,502,0,'#45111487','#df56161f','#ffdd7815','#fd532501','#b536101e','#530e1688'))
  for(let j=0;j<460;j++){
   const x=4+(j*1719%491),y=4+(j*317%325)
   px(f,x,y,1+j%4,1,j%3?'#6e1a1136':'#ffe29a4a')
  }
  px(f,19,5,411,2,'#fff5bbb3');px(f,50,8,112,1,'#ffe6a3')
  px(f,25,328,434,3,'#5c161ab6');px(f,28,326,431,1,'#ffc05565')
  px(f,437,23,5,283,'#5713188c')
  px(f,443,47,1,248,'#ffd36e6b')
  px(f,494,43,3,255,'#6d1c1b4b')
  f.restore()
  box(13,11,430,309,42,'#8a3713');box(15,13,426,304,40,'#39151b')
  box(17,15,422,300,38,'#34243a')
  for(const y of [78,146]){
   oval(f,471,y+3,24,24,'#62271a')
   oval(f,471,y,23,23,'#ffdfa1')
   oval(f,471,y,21,21,grad(f,455,y-18,482,y+22,'#fff0b6','#734239','#ad7054','#311b24'))
   oval(f,471,y,16,16,'#301b27')
   for(let i=0;i<19;i++){
    const a=i*PI*2/19
    px(f,471+round(cos(a)*14),y+round(sin(a)*14),1.5,1.5,'#c68a5e')
   }
   oval(f,471,y,11,11,grad(f,466,y-10,474,y+10,'#67493b','#2f1b26','#311c1d'))

  }
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
   oval(f,455+8*j,206+7*i,2.35,2.35,'#ef8133')
   oval(f,455+8*j,205+7*i,2.2,2.2,'#47171b')
  }
  oval(f,470,289,6,6,'#752218');oval(f,470,288,4,4,'#ffcc49')
  soft(f,470,288,15,'#ffad2280')
  let t=0,x=128,speed=0,lean=0,score=0,lives=3,elapsed=0,next=0,combo=0,items=[],dust=[],phase='idle',shield=0,pressed=new Set(),drag,rearm=0,flash=0
  function ping(midi,len=.12,type='triangle'){
   const c=Sound.ctx
   if(!c||s.muted||!s.fx)return
   const osc=c.createOscillator(),amp=c.createGain()
   osc.type=type;osc.frequency.value=440*2**((midi-69)/12)
   osc.connect(amp);amp.connect(Sound.playbackBus)
   const a=c.currentTime
   amp.gain.value=.0001
   amp.gain.linearRampToValueAtTime(.055*s.fx,a+.009)
   amp.gain.exponentialRampToValueAtTime(.0001,a+len)
   osc.onended=()=>{osc.disconnect();amp.disconnect()}
   osc.start(a);osc.stop(a+len)
  }
  let mail=!!(s.discover.duskMail&&s.discover.stars),bag=0,station=1,stop=0
  let tuneTime=0
  function route(){
   if(phase==='run'){pause();return}
   if(!s.discover.stars){tuneTime=t+3;api.fx('peg',.46);return}
   mail=!mail;s.discover.duskMail=mail
   phase='idle';rearm=0;tuneTime=0;items=[];dust=[];drag=null;pressed.clear()
   api.fx('tape',.62);api.save()
  }
  function pause(){
   if(phase==='run'){
    drag=null;pressed.clear();phase='pause';api.fx('click',.62)
   }else if(phase==='pause'){phase='run';api.fx('click',.62)}
   else start()
  }
  function start(){
   if(phase==='run'||t<rearm)return
   if(phase==='pause'){pause();return}
   x=128;elapsed=0;speed=0;score=0;shield=0;lives=3;combo=0;items=[];dust=[];next=.1
   bag=0;station=1;stop=0;lean=0;flash=0;tuneTime=0
   phase='run';ping(72,.26)
  }
  function final(){
   phase='end';rearm=t+.8
   if(mail){
    s.discover.mailBest=max(s.discover.mailBest||0,score)
   }else{
    s.discover.duskBest=max(s.discover.duskBest||0,score)
    if(lives&&score>=18){s.discover.stars=true;s.discover.hideStars=false}
   }
   api.save();ping((mail?score>=3:lives&&score>=18)?81:47,.55)
  }
  function shower(u,y,bad){
   if(!s.calm)for(let j=0;j<12;j++)dust.push({x:u,y,vx:70*cos(j*.52),vy:69*sin(j*.52),life:.38,bad})
  }
  function step(dt){
   elapsed+=dt;shield-=dt;flash=max(0,flash-dt*2)
   const move=Number(pressed.has('right'))-Number(pressed.has('left'))
   const target=drag?clamp((drag.aim-x)*12,-193,193):move*167
   const prev=speed
   speed+=(target-speed)*(1-Math.exp(-dt*17))
   x=clamp(x+speed*dt,18,238)
   lean=s.calm?0:lean*Math.exp(-dt*8)+(speed-prev)*.00135
   if(elapsed>next&&elapsed<(mail?52:39)){
    const bad=elapsed>3&&Math.random()<(mail?.31:.28)
    let u=next<1?128:24+Math.random()*205
    if(bad&&items.some(z=>!z.bad&&Math.abs(u-z.x)<35))u=u<126?213:43
    if(mail&&bad)u=clamp(u,58,198)
    items.push({x:u,y:16,v:49+elapsed*(mail?.82:1.05)+Math.random()*13,bad})
    next+=.91-(mail?.007:.009)*elapsed
   }
   for(const z of items){
    z.y+=z.v*dt
    const cx=x-lean*17,cy=cable(x)+12
    if(Math.abs(z.y-cy)<11&&Math.abs(z.x-cx)<16){
     z.done=true
     if(z.bad){
      if(shield>0)continue
      shield=1.06;lives--;combo=0;ping(43,.31,'sawtooth')
     }else if(mail){
      if(bag===3)continue
      bag++;ping([64,69,76][bag-1],.26)
     }else{
      combo++;score+=combo%5===0?3:1
      if(combo%5===0)flash=1
      ping([62,66,69,73,76][(combo-1)%5],.32)
     }
     shower(z.x,z.y,z.bad)
    }else if(z.y>cy+13&&!z.bad&&!z.fell){combo=0;z.fell=true}
   }
   if(mail&&bag===3){
    // A delivery needs a short dwell inside the lit end of the line.
    // Holding left or right against the buffer also counts as stopped.
    const near=station?x>=217:x<=39
    stop=near&&(Math.abs(speed)<59||x===18||x===238)?stop+dt:0
    if(stop>=.37){
     score++;bag=0;stop=0;station=1-station
     flash=1;ping(score===3?88:81,.47);shower(x,cable(x),false)
    }
   }
   for(const p of dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=135*dt;p.life-=dt}
   items=items.filter(z=>z.y<176&&!z.done)
   dust=dust.filter(p=>p.life>0)
   if(!lives||elapsed>=(mail?54:41))final()
  }
  function draw(){
   if(phase==='idle'){
    attract(ctx,s.calm?0:t,mail?s.discover.mailBest:s.discover.duskBest,mail,s.discover.stars,false,refined)
    if(tuneTime>t){px(ctx,5,156,246,23,'#12112b');word(ctx,'18 stars to tune Night Post',128,171,12)}
    return
   }
   if(mail)mailSky(ctx,s.calm?0:t,refined,phase==='end'&&[8,76])
   else ctx.drawImage(ridge(refined),0,0)
   if(phase==='end'){
    const won=mail?score>=3:score>=18&&lives
    // The car waits where it stopped, unless there is more to say below. Results keep to the sky above the sun
    // and the prompt to the dark water, clear of the cable.
    const next=!mail&&won
    if(!next)gondola(ctx,x,0,refined)
    word(ctx,won?mail?'Mail delivered':'Sky full of stars':lives?'Last stop':'Line down',128,28,21)
    const best=mail?s.discover.mailBest:s.discover.duskBest
    word(ctx,score+(mail?' bag':' star')+(score===1?'':'s')+'   /   Best '+best,128,50,15,'#dbfff0')
    // The goal is only worth repeating until it has been met once.
    const goal=mail?won?'A postcard on the bench':best<3&&'3 bags to run the lift':
     won?'The room glows...':!s.discover.stars&&(score<18?'18 stars to light the room':'Reach the last stop to win')
    if(goal)word(ctx,goal,128,68,15)
    if(next)word(ctx,'Tune II for Night Post',128,150,15,'#c7f2fe')
    word(ctx,(matchMedia('(pointer:coarse)').matches?'Tap':'Click or press Space')+' to ride again',128,169,15)
    return
   }
   if(mail&&bag===3){
    const edge=station?238:18
    soft(ctx,edge,132,s.calm?32:32+sin(6*t)*4,'#ffc776ec')
    px(ctx,edge-14,148,28,3,'#301125');px(ctx,edge-14,148,stop/.37*28,3,'#ffe391')
    word(ctx,station?'Stop right  >':'<  Stop left',128,167,13,'#ffde70')
   }
   for(const z of items){
    if(mail&&!z.bad){if(bag<3)mailIcon(ctx,z.x,z.y)}
    else prize(ctx,z.x,z.y,z.bad)
   }
   for(const p of dust)px(ctx,p.x,p.y,2,2,p.bad?'#ff4778':'#fffac0')
   if(shield<=0||s.calm||floor(t*10)%2===0)gondola(ctx,x,lean,refined)
   if(flash>0)word(ctx,mail?'+1':'+3',x,cable(x)-4,12,'#fffede')
   px(ctx,9,5,238,16,'#100d27ca')
   for(let i=0;i<3;i++)oval(ctx,21+i*10,13,3,3,i<lives?'#ff8154':'#402f42')
   if(mail){
    for(let i=0;i<3;i++){
     ctx.globalAlpha=i<bag?1:.21;mailIcon(ctx,72+i*17,13)
    }
    ctx.globalAlpha=1
    word(ctx,score>=3?score+' bags':score+' / 3 bags',158,17,12,score>=3?'#99f1cb':'#ffe6a1')
   }else{prize(ctx,88,13);word(ctx,score>=18?score+' stars':score+' / 18',134,17,13,score>=18?'#99f1cb':'#ffe6a1')}
   word(ctx,String(Math.ceil((mail?54:41)-elapsed)),224,17,12)
   if(phase==='pause'){
    px(ctx,0,0,W,H,'#0e1126aa')
    word(ctx,'Paused',128,74,24)
    word(ctx,(matchMedia('(pointer:coarse)').matches?'Tap':'Click or press Space')+' to ride',128,101,13,'#bcffeb')
    word(ctx,s.discover.stars?'Tune to switch games':'18 stars to tune Night Post',128,154,12)
   }
  }
  loop(dt=>{
   if(phase!=='pause')t+=dt
   if(phase==='run')step(dt)
   draw()
   g.clearRect(0,0,504,348);g.drawImage(trim,0,0)
   // Working rotary controls, screen and lettering share the scan scale.
   const tuner=mail?1:-1
   line(g,471,78,471+tuner*11,69,'#ffe7ad',3)
   line(g,471,146,471+(phase==='run'?11:-11),137,'#ffe7ad',3)
   word(g,'TUNE',471,45,12)
   word(g,phase==='run'?'HOLD':'RUN',471,185,12)
   word(g,'I',451,58,10);word(g,'II',490,58,10)
   g.save()
   g.beginPath();g.roundRect(23,18,410,294,36);g.clip()
   g.drawImage(screen,23,18,410,294)
   for(let y=20;y<314;y+=3)px(g,23,y,412,1,'#0c0a1925')
   soft(g,78,30,112,'#ffdcb41e')
   g.restore()
  })
  function steer(v){return clamp((v-23)/410)*256}
  c.onpointerdown=e=>{
   if(drag||e.button!==0)return
   const [u,v]=aim(e)
   if(u>435){
    if(v<111)route()
    else if(v<201)pause()
    return
   }
   if(u<20||v<16||v>317)return
   start()
   if(phase!=='run')return
   c.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,aim:steer(u)}
  }
  c.onpointermove=e=>{if(drag?.id===e.pointerId)drag.aim=steer(aim(e)[0])}
  c.onpointercancel=c.onlostpointercapture=c.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null}
  const dir=e=>({arrowleft:'left',a:'left',arrowright:'right',d:'right'})[e.key.toLowerCase()]
  const release=e=>pressed.delete(dir(e)),blur=()=>{pressed.clear();drag=null;if(phase==='run')pause()}
  const hidden=()=>{if(document.hidden)blur()}
  window.addEventListener('keyup',release)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',hidden)
  function key(e){
   const move=dir(e)
   if(['ArrowUp','ArrowDown','t','T'].includes(e.key)){if(!e.repeat)route();return true}
   if(['p','P'].includes(e.key)){if(!e.repeat)pause();return true}
   if(move||e.key===' '||e.key==='Enter'){
    // He is still steering when the line ends. Only the prompt's own keys
    // ride again, or the result is gone before it can be read.
    if(!e.repeat&&!(move&&phase==='end'))start()
    if(move)pressed.add(move)
    return true
   }
   return false
  }
  return {key,destroy(){
   window.removeEventListener('keyup',release);window.removeEventListener('blur',blur)
   document.removeEventListener('visibilitychange',hidden);destroy()
  }}
 }
 Discover.add({
  rooms:{basement:{title:'Hobby room',art:'hobby',furnishFor:s=>s.discover.camera?packedDesk:furnish,outside:false,needs:['meteor','canopy','roadgrove','roadtrees'],
   bounds:[38,285,923,410,[166,0,306,305],[306,0,723,294],[0,343,155,540],[143,374,791,540],[792,352,960,540]],
   arrival:[103,308,'right']}},
  items,use,tick,enter,edge,under,clip
 })
})()
