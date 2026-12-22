/* No. 8. A lacquer cutter in the home studio.
   The lead screw moves the sapphire one groove inward per revolution. */
window.CedarLathe=(()=>{
 'use strict'
 const {PI,round,sin,cos,min,max,floor,abs}=Math,turn=2*PI
 const clamp=n=>min(1,max(0,n)),ease=n=>clamp(n)**2*(3-2*clamp(n))
 const black='#120f17',cream='#ffdfaa',mint='#9edaba'
 const width=468,height=410,cx=166,cy=165,radius=124
 const sheet=(w,h)=>{
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function r(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function gradient(g,x,y,u,v,...stops){
  const q=g.createLinearGradient(x,y,u,v)
  stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c))
  return q
 }
 function strip(g,x,y,w,h,colors,vertical=true){
  r(g,x,y,w,h,gradient(g,x,y,x+(vertical?0:w),y+(vertical?h:0),...colors))
 }
 function glow(g,x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w,h)
  const q=g.createRadialGradient(0,0,0,0,0,1)
  q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
 }
 function oval(g,x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,turn);g.fill()
 }
 function disc(g,x,y,w,c){oval(g,x,y,w,w,c)}
 function line(g,x,y,u,v,c,d=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
  g.lineWidth=d;g.strokeStyle=c;g.stroke()
 }
 function ring(g,x,y,w,c,d=1){
  g.beginPath();g.arc(x,y,w,0,turn);g.lineWidth=d;g.strokeStyle=c;g.stroke()
 }
 function txt(g,s,x,y,size,color=cream,limit=160){
  g.fillStyle=color;g.font='bold '+size+'px Cedar,monospace'
  g.textAlign='center';g.textBaseline='middle'
  PanelType.draw(g,s,x,y,size,limit)
 }
 function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 }
 function grain(g,x,y,w,h,n,seed){
  const rand=random(seed)
  for(let i=0;i<n;i++)r(g,x+rand()*(w-1),y+rand()*(h-1),1,1,rand()<.57?'#ffeaaf13':'#11071329')
 }
 // The two machines share the low cabinet's edge. Draw the cutter in
 // scene pixels, with the same green bed and brass feed as the close-up.
 let cabinet,opened=false
 const x=192,y=373.5,w=51,h=37.5
 function profile(g){
  g.moveTo(x,y+29)
  g.lineTo(x+2.25,y+3)
  g.lineTo(x+5.25,y)
  g.lineTo(x+w,y)
  g.lineTo(x+w,y+25.5)
  g.lineTo(x+w-3,y+h)
  g.lineTo(x,y+h)
  g.closePath()
 }
 // The station's printed invitation stands behind the cutter. Repeat the
 // striped sunset, tower and lake on the card pulled out of a blank sleeve.
 function stationArt(){
  const g=sheet(112,78)
  const blue='#213d40'
  strip(g,0,0,112,78,['#ffefbe','#efca89'])
  for(let j=0;j<=49;j++){
   const d=round(Math.sqrt(25**2-(j-25)**2))
   if(j<24||j%5!==4)r(g,52-d,j+3,2*d,1,['#ffc75a','#ff9840','#e46230','#c94522'][floor(j/13)])
  }
  for(let j=0;j<112;j++){
   const high=round(30+12*cos(j*.101+1.72)+4*sin(j*.31))
   r(g,j,high,1,52-high,'#a45131')
   const low=round(38+12*sin(j*.071-1.48)+2*sin(j*.5))
   r(g,j,low,1,55-low,blue)
   if((j<39||j>76)&&j%3===1){
    const t=4+floor(5*sin(j*2.5)**2)
    for(let k=0;k<t;k++){
     const u=floor(k/4)
     r(g,max(0,j-u),low-t+1+k,2*u+1,1,blue)
    }
   }
   if(j<35||j>=89){
    const y=floor(j<35?60-j*.15:55+(j-89)*.34)
    r(g,j,55,1,y-55,blue)
   }
  }
  // Trestle and small beacon on the far ridge.
  const tower=80
  r(g,tower,6,1,10,blue)
  for(let j=0;j<31;j++){
   const w=1+floor(j/6)
   r(g,tower-w,13+j,2,1,blue);r(g,tower+w-1,13+j,2,1,blue)
   if(!(j%6))r(g,tower-w-1,13+j,2*w+3,1,blue)
   if(j>=12){
    const l=round((j%6-3)*w/3)
    r(g,tower-l,13+j,1,1,blue)
    r(g,tower+l,13+j,1,1,blue)
   }
  }
  r(g,tower-2,9,5,2,blue)
  r(g,tower-1,4,3,3,'#cb3c22')
  for(const d of [-1,1])for(let j=0;j<12;j++){
   r(g,tower+d*(8-floor(((j-6)/3)**2)),j,1,1,blue)
  }
  for(let j=0;j<7;j++){
   const w=25-3*j
   r(g,55-w+j%3*2,56+3*j,2*w,2,j<3?'#c9532b':'#d87e35')
   r(g,j*4,62+2*j,17,1,blue)
   r(g,97-j*2,63+2*j,13,1,blue)
  }
  grain(g,0,0,112,78,1400,134)
  return g.canvas
 }
 let stampArt,postcard
 const invite=s=>!s.discover.latestCut
 function stationCard(){
  const g=sheet(48,24)
  strip(g,0,0,48,24,['#ffdfa1','#f5c976','#ba804b'])
  g.imageSmoothingEnabled=true
  g.drawImage(stampArt??=stationArt(),2,2,22,18)
  for(const [y,w,c] of [[3,18,'#973f22'],[5,17,'#b35428'],[11,17,'#5e4334'],[13,19,'#6f4936'],[15,11,'#754736']])r(g,26,y,w,1,c)
  r(g,27,7,18,1,'#c99554')
  r(g,42,17,3,2,'#b0552a')
  grain(g,0,0,48,24,180,244)
  return g.canvas
 }
 function notice(g){
  g.moveTo(202.5,374.25)
  g.lineTo(200.25,357)
  g.lineTo(236.25,355.5)
  g.lineTo(238.5,374.25)
  g.closePath()
 }
 const tucked=s=>invite(s)||s.discover.cutDraft?.print
 function tuck(g,night,dawn,s){
  g.save()
  g.translate(200.25,357)
  g.transform(1,-1.5/36,.125,1,0,0)
  r(g,.3,-.7,36.5,19,'#371319ca')
  r(g,2,0,36,19,'#653523')
  g.imageSmoothingEnabled=false
  const photoId=s.discover.cutDraft?.print
  const print=photoId&&CedarFilm.image(s.discover.frames?.find(f=>f.id===photoId&&f.fixed))
  if(print){
   r(g,0,0,36,18,(Records.stocks[s.discover.cutDraft.jacket?.stock]||Records.stocks[0]).paper)
   g.imageSmoothingEnabled=true
   g.drawImage(print,1,1,24,16)
   r(g,26,3,8,2,'#a53f23')
   for(const i of [7,9,11])r(g,26,i,8,1,'#785535')
  }else g.drawImage(postcard??=stationCard(),0,0,36,18)
  strip(g,0,0,36,18,[night?'#ff923a1d':dawn?'#ffbf6e2b':'#ffeeac23',night?'#16142a72':'#a85a2125','#210e16ae'])
  g.restore()
 }
 function tabletop(){
  const g=sheet(68,50)
  strip(g,0,0,68,50,['#ce8244','#452221','#29131b','#1a1119'])
  for(let j=0;j<=34;j++){
   const inset=3-floor(j/11)
   r(g,inset,j,68-inset,1,j<2?'#de9352':j<4?'#603423':'#6f361e')
   if(j>=4)r(g,inset+4,j,59,1,j===4?'#dcbb7a':j===5?'#1c1a20':j===34?'#bb8548':'#3e4440')
   r(g,inset,j,1,1,'#d49050');r(g,inset+1,j,2,1,'#98502d')
   r(g,inset+63,j,1,1,'#54271a');r(g,inset+64,j,2,1,'#bd6939')
  }
  strip(g,6,6,56,28,['#8b8060','#474d41','#252930'])
  oval(g,25,21,18,12,'#1b131b')
  oval(g,25,19,18,12,'#cb9d61')
  oval(g,25,19,16.5,11,'#603824')
  oval(g,25,18,16,10.5,'#181520')
  oval(g,25,18,15,9,gradient(g,13,12,39,24,'#5c493e','#201b26','#171525','#5a4843'))
  oval(g,25,18,7,4.5,'#a14a29');oval(g,25,17,5,3,'#df7540')
  r(g,24,15,2,3,'#ffdfa3');r(g,13,13,3,1,'#fff1bc99')
  r(g,46,7,15,11,'#251824')
  strip(g,47,8,13,8,['#cd7b35','#ffde89','#fdb75d'])
  for(let j=48;j<=58;j+=3)r(g,j,9,1,2,'#934829')
  line(g,54,16,51,10,'#592918')
  for(const j of [20,24]){
   r(g,32,j,29,3,'#1b141a')
   strip(g,32,j-1,28,2,['#ffdc9a','#ae7649','#614027'])
  }
  r(g,33,15,10,10,'#180f19')
  strip(g,34,14,8,9,['#764324','#ffe092','#cb8339','#56322c'],false)
  r(g,35,23,5,3,'#a76731');r(g,36,24,2,3,'#ffe7ab')
  for(const j of [47,53,59]){
   disc(g,j,30,2.6,'#1c1318');disc(g,j,29,1.7,'#ac7543');r(g,j-1,27,2,1,'#edc887')
  }
  strip(g,0,35,68,14,['#f2a960','#61301e','#47231b','#21151c','#411b14'])
  strip(g,4,37,59,9,['#181320','#414034','#232027','#140e16'])
  r(g,7,38,54,1,'#97623a')
  r(g,8,40,14,1,'#cf9958');r(g,8,42,9,1,'#915f44')
  for(const j of [36,48]){
   r(g,j,40,10,4,'#120d15');r(g,j+1,39,8,4,j===36?'#b8793c':'#9c3721')
   r(g,j+1,39,8,1,j===36?'#f6d486':'#ff9361')
  }
  grain(g,1,2,66,46,580,460)
  return g.canvas
 }
 function under(g,s,v,t,night,dawn){
  if(s.room!=='music')return
  cabinet??=tabletop()
  g.save()
  if(tucked(s))tuck(g,night,dawn,s)
  glow(g,218,409,31,5,'#210d17dd')
  g.beginPath();profile(g);g.clip()
  g.imageSmoothingEnabled=false;g.drawImage(cabinet,x,y,w,h)
  g.fillStyle=gradient(g,x,y,x+w*.6,y+h,night?'#d67a4331':dawn?'#ffaf552d':'#ffefcb09',night?'#180d2765':'#1d0f221a')
  g.fillRect(x,y,w,h)
  if(Pressing.master()||s.discover.cutDraft)glow(g,x+40,y+9,9,7,'#ffae355e')
  g.restore()
 }
 function clip(g,s,px,py){
  if(s.room!=='music'||px<133||px>302||py>=418)return
  g.beginPath();g.rect(0,0,960,540);profile(g);if(tucked(s))notice(g);g.clip('evenodd')
 }

 const brass=['#6a4127','#c7873b','#ffe68a','#d1924e','#8c5830','#4a271f']
 const steel=['#766052','#ead7a5','#fff6cc','#b9aa82','#635251','#312931','#a68255']
 function screw(g,x,y,r=5){
  disc(g,x,y+1,r+1,'#160e16')
  disc(g,x,y,r,gradient(g,x-r,y-r,x+r,y+r,...brass))
  line(g,x-r*.57,y+r*.57,x+r*.57,y-r*.57,'#40251e',1.6)
 }
 function marking(g,x,y){
  g.save();g.translate(x,y)
  for(let j=0;j<7;j++){
   const h=[11,15,17,18,19,20,20][j]
   r(g,-h,-21+j*4,2*h,3,['#ffefae','#f6d075','#f5b255','#f59445','#f3823a','#d56830','#bb4823'][j])
  }
  for(let j=-19;j<=19;j++){
   const h=max(2,16-abs(j+6),12-abs(j-7))
   r(g,j,8-h,1,h,'#23352f')
  }
  r(g,-20,7,40,2,'#e1ab62')
  for(let j=0;j<3;j++)r(g,-18+j*13,1,10,4,'#ffde98')
  r(g,12,-2,3,4,'#ffde98')
  for(let j=0;j<3;j++)r(g,-17+j*4,11+j*3,31-j*6,2,'#ce8044')
  g.restore()
 }
 function machine(){
  const g=sheet(width,height),rand=random(71)
  r(g,3,3,462,404,black)
  strip(g,5,5,458,400,['#e4a04b','#743414','#4e1f10','#1b0e11'])
  strip(g,18,4,431,392,['#d0803e','#4e2215','#a64917','#512011','#cc7830'],false)
  r(g,13,10,441,386,'#250e0c')
  strip(g,13,396,442,8,['#6f3218','#3a1811','#1a0e0c'])
  for(const x of [2,448]){
   strip(g,x,2,18,397,['#492415','#a35325','#d8853d','#9e4c1d','#793519','#3f140b'],false)
   for(let i=0;i<50;i++){
    const a=x+3+rand()*11,b=rand()*360+3
    for(let j=b;j<min(396,b+rand()*110+23);j++)
     r(g,a+sin(j*.06+i)*1.5,j,1,1,i%2?'#27080735':'#ffde731e')
   }
   r(g,x+1,3,16,2,'#ecaf57')
   for(const y of [16,382])screw(g,x+9,y,4)
  }
  r(g,21,11,426,383,'#1a0d13')
  strip(g,22,12,424,376,['#dca765','#625342','#1d2326','#54422f','#b9854c'])
  r(g,24,14,420,372,gradient(g,29,4,361,393,'#5b6250','#38483f','#263532','#202b2c','#1a2023'))
  for(let i=0;i<1193;i++)r(g,25+rand()*355,19+rand()*364,3+rand()*57,1,i%2?'#ffcf6d05':'#1009210a')
  grain(g,24,15,418,371,13900,142)
  for(const x of [32,436])for(const y of [23,376])screw(g,x,y,4)
  for(const x of [38,43]){
   r(g,x,311+x-38,429-2*(x-38)-38,1,'#debe8774')
  }
  marking(g,66,350)
  txt(g,'CEDAR FM',151,338,17,'#ffe9aa',110)
  txt(g,'CUTTING LATHE',151,354,11,'#fab262',111)
  txt(g,'N° 08',150,369,11,'#d6b479')
  for(const x of [97,179])r(g,x,369,26,1,'#c5915b')
  // Platter, recessed pedestal and stroboscope.
  disc(g,cx+2,cy+4,140,'#101014cf')
  disc(g,cx,cy,140,gradient(g,42,48,309,264,...brass))
  disc(g,cx,cy,138,'#291c1b')
  disc(g,cx,cy,136,gradient(g,26,160,300,195,...steel))
  ring(g,cx,cy,135,'#694330')
  disc(g,cx,cy,134,'#231c20')
  ring(g,cx,cy,128,'#9c7d58')
  // Illuminated VU bridge. The lift is taken from the tape.
  r(g,317,33,112,81,'#121017')
  strip(g,318,33,110,78,['#d5984e','#7a522d','#271d1c','#8c6341'])
  r(g,320,35,106,73,'#251717')
  strip(g,324,39,98,65,['#572b19','#e69533','#ffda7b','#fff097','#f8bc52','#773218'])
  for(let i=0;i<=20;i++){
   const a=(i-10)*.069,q=i%5?58:53
   line(g,373+q*sin(a),111-q*cos(a),373+62*sin(a),111-62*cos(a),i>=15?'#af180e':'#522317',i%5?1:1.6)
  }
  txt(g,'VU',373,73,13,'#6f3415')
  txt(g,'-20',342,81,10,'#703417');txt(g,'+3',408,80,10,'#a22a12')
  r(g,325,42,96,2,'#fff0a24c')
  r(g,324,100,98,4,'#411a13')
  glow(g,372,71,68,59,'#ff91132e')
  // Counter and motor plate.
  r(g,319,196,108,64,'#b3926344')
  r(g,318,195,108,64,'#151519')
  r(g,320,197,104,60,'#5d513e')
  strip(g,321,198,102,57,['#110d12','#261d1b','#110e10'])
  txt(g,'33 1/3  RPM',372,275,12,'#f3cc8a')
  for(let i=0;i<11;i++){
   const x=321+i*10
   r(g,x,287,4,11,'#5c5440')
   r(g,x,286,4,11,'#110f11')
  }
  glow(g,71,77,140,120,'#fdb2401a')
  return g.canvas
 }
 function lamp(g,x,y,on){
  disc(g,x,y,7,'#180f13')
  disc(g,x,y,5,on?'#ff5a23':'#782719')
  disc(g,x-1,y-1,3,on?'#ffeb85':'#ac5322')
  if(on)glow(g,x,y,17,17,'#ff7c1bb8')
 }
 function button(g,x,title,red,pushed,enabled){
  r(g,x,326,98,48,'#655740');r(g,x,325,98,47,'#120e14')
  const y=pushed?333:329
  strip(g,x+4,y,90,40-(y-329),red?['#ffaf69','#cf4924','#aa321b','#6d1b0e','#2d1211']:['#fff3cd','#e9bd7b','#c79e6c','#91624a','#391b12'])
  r(g,x+5,y+1,88,2,red?'#ffb47b':'#fff6ce')
  r(g,x+5,y+29,88,1,'#5f261d')
  for(let j=0;j<3;j++)r(g,x+11,y+31+j*2,76,1,'#35171866')
  txt(g,title,x+49,y+16,17,red?'#fff1bc':'#2d1714',83)
  if(!enabled)r(g,x+3,y,92,39,'#120f1684')
 }
 function blank(){
  const g=sheet(252,252)
  const data=g.createImageData(252,252)
  // Blue-black uncut lacquer reflects the brass task lamp.
  for(let y=0;y<252;y++)for(let x=0;x<252;x++){
   const dx=x-126,dy=y-126,z=Math.hypot(dx,dy)
   if(z>radius)continue
   const a=Math.atan2(dy,dx),amber=(.5+.5*cos(2*(a+.74)))**16,blue=(.5+.5*cos(2*(a-1.06)))**7
   const k=(y*252+x)*4,v=.36+z/212
   data.data[k]=18+amber*76*v+blue*21*v
   data.data[k+1]=15+amber*58*v+blue*33*v
   data.data[k+2]=24+amber*43*v+blue*51*v
   data.data[k+3]=255
  }
  g.putImageData(data,0,0)
  ring(g,126,126,122,'#d9a65d73')
  ring(g,126,126,120,'#77634b7c')
  return g.canvas
 }
 function head(g,x,down,t,cut){
  // Motor, horizontal feed screw and support.
  const y=cy-44
  r(g,199,y+10,218,13,'#100c1082')
  for(const u of [197,397]){
   r(g,u,y-5,14,26,'#2b1414')
   strip(g,u+1,y-4,12,24,brass,false)
   screw(g,u+7,y+8,4)
  }
  strip(g,205,y,207,9,steel)
  strip(g,205,y+12,207,6,brass)
  for(let i=205;i<408;i+=5){
   const a=i+floor((t*15)%5)
   line(g,a,y,a+2,y+9,'#21161794',1)
  }
  disc(g,419,y+8,15,'#21171b')
  disc(g,419,y+8,13,gradient(g,418,y-5,418,y+20,...brass))
  disc(g,419,y+8,8,'#4c3128')
  screw(g,419,y+8,5)
  // Curled signal lead follows the pivot.
  for(const [color,w] of [[black,6],['#b27338',2]]){
   g.beginPath();g.moveTo(405,149)
   g.bezierCurveTo(423,191,x+22,196,x+19,y+10)
   g.lineWidth=w;g.strokeStyle=color;g.stroke()
  }
  const dy=round(7*down)
  r(g,x-23,y+2,46,34,'#0a050975')
  r(g,x-21,y-6,42,31,'#1c0e11')
  strip(g,x-20,y-5,40,28,['#64401d','#e5ab56','#ffe5a1','#ba7430','#985326','#532e1f'],false)
  for(const u of [x-13,x+13]){
   screw(g,u,y+1,3)
   screw(g,u,y+16,3)
  }
  r(g,x-12,y+11+dy,25,19,'#160c0b')
  strip(g,x-10,y+12+dy,21,16,['#332a29','#766153','#533f3a','#221926'],false)
  r(g,x-10,y+12+dy,21,1,'#f0c989')
  strip(g,x-5,y+28+dy,10,4,steel)
  line(g,x,y+31+dy,x,y+36+dy,'#ffcf74',2)
  lamp(g,x,y+20+dy,cut&&down>.8)
  if(cut&&down>.94){
   const tip=cy+1
   line(g,x,tip,x+3,tip+5,'#e9cb79',1.4)
   line(g,x+3,tip+5,x+7,tip+4,'#e9cb79',1)
   line(g,x+7,tip+4,x+9+2*sin(5*t),tip+7,'#e9cb79',1)
   glow(g,x,tip,8,7,'#ffab3a94')
   disc(g,x,tip,1.2,'#ffefbd')
  }
 }

 function label(){
  const g=sheet(88,88)
  disc(g,44,44,44,'#241412')
  disc(g,44,44,43,'#dd7e39')
  disc(g,44,44,42,'#ac3824')
  ring(g,44,44,38,'#e7a362')
  g.save();g.translate(44,30);g.scale(.75,.75)
  marking(g,0,0);g.restore()
  txt(g,'CEDAR FM',44,60,11,'#ffe4ac',55);txt(g,'A',44,71,10,'#ffb674')
  return g.canvas
 }
 function levels(buffer){
  const peaks=new Float32Array(1024)
  if(!buffer)return peaks
  const L=buffer.getChannelData(0),R=buffer.getChannelData(buffer.numberOfChannels-1)
  const chunk=max(1,floor(L.length/peaks.length))
  for(let j=0;j<peaks.length;j++){
   let a=0
   for(let i=j*chunk;i<min(L.length,(j+1)*chunk);i+=12)
    a=max(a,abs(L[i]),abs(R[i]))
   peaks[j]=Math.sqrt(min(1,a*1.6))
  }
  return peaks
 }
 // The lacquer contains a single spiral, grown incrementally in
 // coordinates fixed to the spinning disc. Each turn follows the music.
 function spiral(buffer){
  const g=sheet(252,252),values=levels(buffer)
  const count=round(620*(buffer?.duration||1)/1.8)
  let last=0
  function sample(q){return values[round(1023*clamp(q))]}
  function trace(q){
   const end=round(q*count)
   if(end<last){g.clearRect(0,0,252,252);last=0}
   for(let j=last;j<end;j++){
    const a=j*turn/620,u=j/count,v=sample(u)
    const d=119-71*u+sin(67*a)*v*.40,x=126+d*cos(a),y=126-d*sin(a)
    const i=round(x),k=round(y)
    g.fillStyle='#d6b588';g.globalAlpha=.18+v*.39;g.fillRect(i,k,1,1)
    g.fillStyle='#120d16';g.globalAlpha=.71;g.fillRect(round(x+cos(a)),round(y-sin(a)),1,1)
   }
   last=end
  }
  return {sample,trace,canvas:g.canvas}
 }
 const time=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')
 let frame,vinyl,seal
 function syncArt(g,deck){
  frame??=machine();vinyl??=blank();seal??=label()
  const {phase,t,buffer,grooves,canCut,skip,calm,loading,queued}=deck
  const cutting=phase==='cut',audition=phase==='listen'
  const pressed=phase==='save',duration=buffer?.duration||0
  const q=pressed?1:clamp(t/(duration||1)),move=cutting||pressed
  const z=cutting?(1-ease((t-duration-.1)*1.18))*ease((t+1.25)/.9):0
  const down=cutting?(1-ease((t-duration)*5))*ease((t+.4)/.36):0
  const elapsed=max(0,min(t,duration)),last=max(0,t-duration)
  // Integrate the motor speed through spin-up, 33 1/3 and coast.
  const lead=min(0,t)
  const spin=move&&!calm?(elapsed+lead*(1+lead/2.56)+last*(1-last/2))*turn/1.8:0
  g.drawImage(frame,0,0)
  // Brass engravings stay still while the index marks revolve.
  for(let i=0;i<108;i++){
   const a=i*turn/108+spin
   line(g,cx+130*cos(a),cy+130*sin(a),cx+133*cos(a),cy+133*sin(a),i%3?'#958268':'#f8dfa4',1.5)
  }
  g.drawImage(vinyl,cx-126,cy-126)
  if(move){
   const w=119-71*q
   grooves.trace(q)
   if(w<119)ring(g,cx,cy,(119+w)*.5,'#9da2d624',119-w)
  }
  g.save()
  g.translate(cx,cy);g.rotate(spin)
  if(move)g.drawImage(grooves.canvas,-126,-126)
  g.drawImage(seal,-44,-44)
  g.restore()
  ring(g,cx,cy,45,'#edb67760')
  screw(g,cx,cy,7)
  disc(g,cx,cy,3,'#ffe6bb')
  glow(g,118,118,79,68,'#ffd57411')
  head(g,round(352+(cx+119-71*q-352)*z),down,calm?0:elapsed,cutting)
  const level=(cutting||audition)&&t>=0&&t<duration?grooves.sample(q):0
  const a=-.72+level*1.43
  line(g,374,98,374+44*sin(a),98-44*cos(a),'#6e2b1861',3)
  line(g,373,98,373+44*sin(a),98-44*cos(a),'#25151b',1.5)
  disc(g,373,97,5,'#351c15')
  txt(g,move?(pressed?'LABEL':t<0?'CUE':last?'LIFT':'CUT'):audition?'PLAY':loading?'LOAD':buffer?'READY':'NO TAPE',372,211,12,move?'#ff9965':mint,84)
  txt(g,buffer?time(move||audition?elapsed:Math.max(1,Math.round(duration))):'-:--',372,238,23,'#ffb45f',82)
  lamp(g,220,348,move)
  button(g,230,cutting?(skip?'FINISH':'LIFT'):audition||queued?'STOP':'LISTEN',false,audition||queued,(!!buffer||loading)&&!pressed&&!deck.lifting)
  button(g,332,move?'CUTTING':g.canvas.clientWidth<335?'CUT':'CUT DISC',true,move,canCut||move)
 }
 // A larger proof of the actual pressing. Drag the print under a fixed mat.
 // Only commit on Done. Escape returns to the sleeve as it was.
 function proof(root,api,record,photo,commit){
  const board=document.createElement('section')
  const jacket={...record.jacket}
  board.className='nl-proof'
  board.innerHTML=`<div class="nl-mat" tabindex="0" role="group" aria-label="Sleeve proof. Plus and minus to zoom, arrow keys to move the print."></div>
   <div class="nl-stock">
    <strong>Sleeve paper</strong>
    <div class="nl-swatches"></div>
    <output></output>
    <div class="nl-scale"><button aria-label="Zoom out">−</button><button title="Reset framing" aria-label="Reset framing"></button><button aria-label="Zoom in">+</button></div>
    <small>Enlarge to crop the photo.</small>
    <div class="nl-confirm"><button>Cancel</button><button>Done</button></div>
   </div>`
  const bench=root.querySelector('.nl-bench')
  bench.inert=true
  root.append(board)
  const mat=board.firstElementChild
  const [minus,reset,plus,cancel,done]=board.querySelectorAll('button')
  const hint=board.querySelector('small')
  const swatches=Records.stocks.map(({name,paper,ink,accent},stock)=>{
   const chip=document.createElement('button')
   chip.setAttribute('aria-label',name);chip.title=name
   chip.style.background='linear-gradient(118deg,'+paper+' 61%,'+accent+' 62% 76%,'+ink+' 77%)'
   chip.onclick=()=>{jacket.stock=stock;api.fx('cloth',.62);paint()}
   board.querySelector('.nl-swatches').append(chip)
   return chip
  })
  function paint(){
   const proof=Records.sleeve({...record,jacket},photo,mat.firstChild||undefined)
   if(!mat.firstChild)mat.append(proof)
   swatches.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===jacket.stock)))
   board.querySelector('output').textContent=Records.stocks[jacket.stock].name
   minus.disabled=jacket.zoom<=1;plus.disabled=jacket.zoom>=2
   reset.textContent=round(jacket.zoom*100)+'%'
   hint.textContent=minus.disabled?'Enlarge to crop the photo.':'Drag the print to frame it.'
   mat.classList.toggle('zoomed',!minus.disabled)
  }
  let drag
  function zoom(step){
   const old=jacket.zoom,z=jacket.zoom=min(2,max(1,round((old+step)*10)/10))
   // Preserve the subject at the center when changing magnification.
   for(const k of ['x','y'])jacket[k]=z===1?.5:clamp(.5+(jacket[k]-.5)*(1-1/old)/(1-1/z))
   api.fx('peg',.43);paint()
  }
  mat.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.1:-.1)}
  mat.onpointerdown=e=>{
   if(drag||jacket.zoom<=1)return
   mat.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:jacket.x,v:jacket.y}
  }
  mat.onlostpointercapture=mat.onpointerup=mat.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null}
  mat.onpointermove=e=>{
   if(e.pointerId!==drag?.id||jacket.zoom<=1)return
   const shift=mat.clientWidth*(jacket.zoom-1)/160
   jacket.x=clamp(drag.u+(drag.x-e.clientX)/(148*shift))
   jacket.y=clamp(drag.v+(drag.y-e.clientY)/(99*shift))
   paint()
  }
  minus.onclick=()=>zoom(-.1);plus.onclick=()=>zoom(.1);reset.onclick=()=>zoom(-1)
  function leave(save){
   board.remove();bench.inert=false;api.fx('page',.61)
   commit(save?jacket:null)
  }
  cancel.onclick=()=>leave(false);done.onclick=()=>leave(true)
  paint();mat.focus({preventScroll:true})
  return e=>{
   if(e.key==='Escape')leave(false)
   else if(e.key==='-'||e.key==='+'||e.key==='=')zoom(e.key==='-'?-.1:.1)
   else if(e.key.startsWith('Arrow')){
    jacket.x=clamp(jacket.x+.05*((e.key==='ArrowLeft')-(e.key==='ArrowRight')))
    jacket.y=clamp(jacket.y+.05*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
    paint()
   }else if(e.key==='Enter'&&e.target===mat)leave(true)
   else return false
   return true
  }
 }
 function open(host,s,api){
  opened=true
  Tape.silence()
  Sound.update({})
  let listening=false
  const root=document.createElement('div')
  root.className='nl-lathe'
  root.innerHTML=`<section class="nl-bench">
   <div class="nl-console">
    <div class="nl-source">
     <button type="button" data-job="earlier" aria-label="Listen to previous tape" aria-keyshortcuts="ArrowUp">${UI.icon('left')}</button>
     <button type="button" data-job="tapes" aria-expanded="false" aria-controls="nl-tray" aria-keyshortcuts="T">
      <span class="nl-family"><b>Choose tape</b><small></small></span>
      <span class="nl-source-name"><b>Opening the tape box…</b><small></small></span>
      <span class="nl-open">${UI.icon('down')}</span>
     </button>
     <button type="button" data-job="later" aria-label="Listen to next tape" aria-keyshortcuts="ArrowDown">${UI.icon('right')}</button>
    </div>
    <div class="nl-machine"><canvas width="468" height="410" tabindex="-1" aria-label="Home studio record-cutting lathe"></canvas>
     <button type="button" data-job="listen" aria-label="Listen to the tape" aria-keyshortcuts="Space"></button>
     <button type="button" data-job="cut" aria-label="Cut disc" aria-keyshortcuts="C"></button>
    </div>
    <div id="nl-tray" hidden>
     <div class="nl-stack" role="group" aria-label="Choose a tape to listen to"></div>
    </div>
   </div>
   <div class="nl-paper">
    <section class="nl-invite">
     <div></div>
     <p><b>94.7 FM</b>Cut your own record. Air it from the summit transmitter.</p>
    </section>
    <div class="nl-jacket">
     <div class="nl-order"><span>CEDAR FM</span><b></b><i></i></div>
     <div class="nl-print">
      <img alt="Selected sleeve photograph" draggable="false" hidden>
      <p hidden>${UI.icon('camera')}<span></span></p>
      <button type="button" data-job="prev" aria-label="Previous print" aria-keyshortcuts="ArrowLeft">‹</button>
      <button type="button" data-job="next" aria-label="Next print" aria-keyshortcuts="ArrowRight">›</button>
     </div>
     <div class="nl-index"><button type="button" data-job="design">Style sleeve</button><span></span><small></small></div>
     <div class="nl-title"><input type="text" placeholder="Album title" aria-label="Album title" maxlength="34" autocomplete="off" autocapitalize="words"></div>
     <textarea placeholder="Liner note (optional)" aria-label="Liner note" maxlength="240" rows="3" spellcheck="false"></textarea>
    </div>
   </div>
   <div class="nl-caption" role="status" aria-live="polite"></div>
  </section>`
  root.style.setProperty('--table','url("'+asset('worktop.png')+'")')
  host.append(root)
  const el=q=>root.querySelector(q),job=k=>el('[data-job='+k+']')
  const art=el('.nl-machine canvas'),g=art.getContext('2d'),title=el('input'),note=el('textarea')
  const caption=el('.nl-caption'),photo=el('.nl-print img')
  const fit=PanelType.watch(art)
  const d=s.discover,draft=d.cutDraft||{}
  const prints=CedarFilm.prints(s)
  const tray=el('#nl-tray'),stack=el('.nl-stack'),box=el('.nl-source'),picker=job('tapes')
  const names=el('.nl-source-name'),family=el('.nl-family')
  const card=el('.nl-invite')
  if(!invite(s))card.hidden=true
  else{
   const stamp=sheet(112,78)
   stamp.drawImage(stampArt??=stationArt(),0,0)
   el('.nl-invite div').append(stamp.canvas)
  }
  let index=draft.print===undefined?0:prints.findIndex(f=>f.id===draft.print),source,bus,zero=0,raf,stamp=0,closed=false,metadata
  let loading=true,items=[],tape=-1,loadSerial=0,side,error='',saveTimer
  const state={phase:'idle',t:0,buffer:null,grooves:null,skip:false,lifting:false,canCut:false,calm:s.calm}
  const now=()=>Sound.ctx?.currentTime??performance.now()/1000
  const busy=()=>state.phase==='cut'||state.phase==='save'
  function message(text){
   if(caption.textContent!==text)caption.textContent=text
  }
  // The shelf retains an immutable take, or a PCM copy of a mutable
  // source. A choice is committed only when the new tape is ready.
  let sourceId=draft.source,proofKey
  const plain=()=>({x:.5,y:.5,zoom:1,stock:0})
  let jacket={...plain(),...draft.jacket}
  const framings=new Map()
  let wantsDraft=!!(draft.source||draft.title||draft.note)
  function remember(){
   if(closed||busy()||state.phase==='done')return
   wantsDraft=true
   const old=sourceId
   sourceId=side?.id||old
   d.cutDraft={source:sourceId,print:prints[index]?.id??(index===-1?null:undefined),title:title.value,note:note.value,jacket:{...jacket}}
   clearTimeout(saveTimer)
   if(old!==sourceId){
    saveTimer=null
    if(api.save()!==false)Pressing.releaseSide(old)
   }else saveTimer=setTimeout(()=>{saveTimer=null;api.save()},340)
  }
  function stock(){
   const {ink,paper,accent}=Records.stocks[jacket.stock]||Records.stocks[0]
   const sheet=el('.nl-jacket')
   sheet.style.setProperty('--paper',paper)
   sheet.style.setProperty('--ink',ink)
   sheet.style.setProperty('--accent',accent)
   Object.assign(photo.style,{width:jacket.zoom*100+'%',height:jacket.zoom*100+'%',
    left:(1-jacket.zoom)*jacket.x*100+'%',top:(1-jacket.zoom)*jacket.y*100+'%'})
  }
  function select(dir=0){
   if(busy()||closed)return
   if(dir&&prints.length){
    const next=index<0?0:(index+prints.length+dir)%prints.length
    if(next===index)return
    if(index>=0)framings.set(index,jacket)
    index=next
    jacket={...(framings.get(index)||plain()),stock:jacket.stock}
    api.fx('page',.71);remember()
   }
   stock()
   const f=prints[index],many=prints.length>1
   el('.nl-index small').textContent=f&&many?(index+1)+' / '+prints.length:''
   job('prev').hidden=job('next').hidden=!many||!f
   const p=el('.nl-print p')
   p.hidden=!!f
   photo.hidden=!f
   job('design').hidden=!prints.length
   job('design').textContent=f?'Style sleeve':'Choose print'
   if(!f){
    const negatives=d.frames?.some(f=>!f.fixed)
    el('.nl-print span').textContent=prints.length?'This print was removed. Choose another for the sleeve.':negatives?'Develop a photo on the basement workbench.':d.camera?'Take a photo and develop it on the basement workbench.':'The camera’s on the workbench downstairs. Develop a photo there for the sleeve.'
    el('.nl-index span').textContent='Cover photograph'
    ready()
    return
   }
   photo.src=f.url
   const where=CedarFilm.roomName(f)
   photo.alt='Print from '+where
   el('.nl-index span').textContent=where
   ready()
  }
  function design(){
   if(closed||busy()||proofKey)return
   if(!prints[index])return select(1)
   if(!photo.complete||!photo.naturalWidth){message('Waiting for the print…');return}
   if(!tray.hidden)showTray(false)
   api.fx('page',.62)
   proofKey=proof(root,api,{day:s.day,title:title.value,jacket},photo,result=>{
    proofKey=null
    if(result){jacket=result;stock();remember()}
    job('design').focus({preventScroll:true})
   })
  }
  photo.onclick=job('design').onclick=design
  // Consecutive boxes share a colour printed on the tape label. The
  // strip at the front opens the whole case or steps through it by ear.
  const ink=group=>({'My loops':'#264e56','Patterns':'#67542d','Field tapes':'#335438',
   'Bird calls':'#82512d','My takes':'#7a3541','Mixes':'#3c3a46'}[group]||'#3a4448')
  function arrange(list){
   const groups=[...new Set(list.map(item=>item.group))]
   items=groups.flatMap(group=>list.filter(item=>item.group===group))
   trayButtons()
  }
  function trayButtons(){
   let last
   const rows=new DocumentFragment()
   items.forEach((item,i)=>{
    if(!last||item.group!==last){
     const label=document.createElement('h3')
     label.textContent=last=item.group
     rows.append(label)
    }
    const btn=document.createElement('button')
    btn.type='button'
    btn.dataset.take=item.id
    btn.style.setProperty('--tab',ink(item.group))
    btn.innerHTML='<span>'+UI.icon('tape')+'</span><b></b><small></small>'
    btn.querySelector('b').textContent=item.name
    btn.querySelector('small').textContent=item.detail||''
    btn.title=[item.name,item.detail].filter(Boolean).join(' · ')
    btn.setAttribute('aria-label','Listen to '+btn.title)
    btn.onclick=()=>{showTray(false);art.focus({preventScroll:true});choose(i)}
    rows.append(btn)
   })
   stack.replaceChildren(rows)
  }
  function showTray(show){
   if(show&&picker.disabled)return
   if(show){
    state.queued=false
    if(state.phase==='listen')pause()
   }
   tray.hidden=!show
   picker.setAttribute('aria-expanded',String(show))
   family.firstElementChild.textContent=show?'Close box':'Choose tape'
   el('.nl-machine').inert=show
   api.fx('cloth',.69)
   ready()
   if(show){
    const current=stack.querySelector('[aria-pressed=true]')||stack.querySelector('button')
    current?.focus({preventScroll:true})
    current?.scrollIntoView({block:'nearest'})
   }else picker.focus({preventScroll:true})
  }
  function identify(){
   const item=items[tape]
   if(!item)return
   box.style.setProperty('--tab',ink(item.group))
   family.lastElementChild.textContent=item.group
   names.firstElementChild.textContent=item.name
   names.lastElementChild.textContent=(item.detail||'').replace(/ · [0-9.]+ BPM$/,'')
   picker.title=item.name+' · '+(item.detail||item.group)
   for(const row of stack.querySelectorAll('button'))row.setAttribute('aria-pressed',String(row.dataset.take===item.id))
  }
  async function choose(i,audition=true){
   if(closed||busy()||!items.length)return
   const ticket=++loadSerial
   i=(i+items.length)%items.length
   if(state.phase==='listen')pause()
   if(side&&tape!==i&&side.id!==sourceId)Pressing.releaseSide(side.id)
   if(audition)api.fx('tape',.54)
   if(side&&tape===i){
    if(audition)listen()
    return
   }
   tape=i
   if(audition)wantsDraft=true
   state.queued=audition||state.queued
   loading=true;error=''
   side=null;state.buffer=null;state.grooves=null
   identify();ready()
   try{
    const take=await Pressing.prepare(items[i].id,s)
    if(closed||ticket!==loadSerial)return
    if(!take?.buffer)throw Error('Tape unreadable. Try another recording.')
    const item=items[i]
    const grooves=spiral(take.buffer)
    const pinned=await Pressing.pinSide(take,item,s)
    if(closed||ticket!==loadSerial){
     if(pinned.id!==item.id)Pressing.releaseSide(pinned.id)
     return
    }
    state.grooves=grooves
    side={...take,id:pinned.id,originalId:pinned.originalId};state.buffer=side.buffer
    if(wantsDraft)remember()
    // Retire an old snapshot in this open tray as well as on disk.
    if(items[0].group==='On the sleeve'&&items[0].id!==sourceId){
     const current=items[tape],previous=items.shift()
    if(previous.alternative)items.push(previous.alternative)
    arrange(items)
    tape=items.indexOf(current)
    identify()
    }
   }catch(e){
    if(closed||ticket!==loadSerial)return
    error=e.message||'I couldn’t play that tape. Try another.'
   }
   const play=state.queued&&tray.hidden&&side
   state.queued=false
   loading=false
   if(play)listen()
   else ready()
  }
  function ready(){
   if(closed||state.phase==='done')return
   const cut=state.phase==='cut',save=state.phase==='save',monitor=state.phase==='listen'
   listening=cut||monitor
   state.loading=loading
   const can=!!(side&&prints[index]&&title.value.trim()&&!busy()&&tray.hidden)
   state.canCut=can
   job('cut').disabled=!can
   job('listen').disabled=(!loading&&!state.buffer)||save||state.lifting||!tray.hidden
   job('listen').setAttribute('aria-label',cut?state.skip?'Finish cutting':'Lift cutter and cancel':monitor||state.queued?'Stop listening':'Listen to tape')
   job('listen').title=job('listen').getAttribute('aria-label')
   job('cut').title='Lower the needle and cut this record'
   // A single tape is already threaded. No drawer, arrows or extra choice.
   const fixed=!items.length||items.length===1&&tape===0&&!error
   box.classList.toggle('nl-single',fixed)
   if(tray.hidden)family.firstElementChild.textContent=!items.length?'Tape box':fixed?'Loaded':'Choose tape'
   picker.disabled=fixed||busy()
   job('earlier').disabled=job('later').disabled=items.length<2||busy()
   title.readOnly=note.readOnly=busy()
   job('prev').disabled=job('next').disabled=job('design').disabled=busy()
   if(save)message('Stamping the label…')
   else if(state.lifting)message('Lifting the cutter…')
   else if(cut)message(state.skip?'Finish keeps the full recording.':'Cutting side A. Lift to cancel.')
   else if(!tray.hidden)message('Pick a tape to hear it and keep it with this sleeve.')
   else if(loading)message(state.queued?'Cueing for playback…':'Cueing the tape…')
   else if(error)message(error)
   else if(!items.length)message('Play an instrument and choose Keep take.')
   else if(!prints.length)message(!d.camera&&!d.basement?d.brass?'Pull the brass latch on the record shelf.':'Pull a record from the shelf by the turntable.':'Develop a photo in the basement for the cover. Your sleeve waits here.')
   else if(!prints[index])message('Choose a new photograph for the sleeve.')
   else if(!title.value.trim())message('Write a title on the sleeve.')
   else if(Pressing.persistent===false)message('Storage is off. This cut lasts until you reload.')
   else message('Press Cut disc when you’re ready.')
   syncArt(g,state)
  }
  function stop(){
   if(source){
    const prev=bus,t=Sound.ctx.currentTime
    prev.gain.cancelScheduledValues(t);prev.gain.setTargetAtTime(0,t,.008)
    source.stop(t+.05);source=null
   }
   listening=false
  }
  function play(lead,offset=0){
   stop();listening=true
   if(!raf)raf=requestAnimationFrame(update)
   const c=Sound.ctx
   zero=now()+lead-offset
   if(!c||!Sound.playbackBus)return
   if(c.state==='suspended')c.resume().catch(()=>{})
   const b=bus=c.createGain(),node=source=c.createBufferSource()
   node.buffer=state.buffer
   node.connect(b);b.connect(Sound.playbackBus)
   const at=zero+offset
   b.gain.setValueAtTime(0,at);b.gain.linearRampToValueAtTime(.94*s.music,at+.022)
   b.gain.setTargetAtTime(0,max(at+.02,zero+state.buffer.duration-.052),.011)
   node.onended=()=>{node.disconnect();b.disconnect();if(source===node)source=null}
   node.start(at,offset)
  }
  function pause(){
   stop();state.phase='idle';state.t=0;state.skip=false;state.lifting=false;ready()
  }
  function listen(){
   if(closed||state.lifting||!tray.hidden)return
   if(loading){state.queued=!state.queued;ready();return}
   if(!state.buffer)return
   if(state.phase==='cut'&&state.skip){
    // Advance only the transport. The saved lacquer still gets the entire recording.
    api.fx('click')
    state.lifting=true
    play(0,max(0,state.buffer.duration-.35))
    ready()
    return
   }
   if(state.phase==='listen'||state.phase==='cut'){api.fx('click');pause();return}
   if(state.phase!=='idle')return
   if(!wantsDraft)remember()
   api.fx('click')
   state.phase='listen';play(.034);ready()
  }
  function cut(){
   if(closed||!state.canCut||busy())return
   remember()
   const f=prints[index]
   metadata={title:title.value.trim(),note:note.value.trim(),photo:f.url,jacket:{...jacket},
    takeName:items[tape].name,place:f.room,photoTime:f.time,photoDay:f.day}
   state.phase='cut';state.skip=false;state.t=-1.28
   document.activeElement?.blur()
   api.fx('tape',.82)
   play(1.28);ready()
  }

  function reveal(record){
   if(closed)return
   api.fx('page',.86)
   root.classList.add('finished')
   const display=document.createElement('div')
   display.className='nl-release'
   display.innerHTML=`<div class="nl-package">
      <div class="nl-disc"></div><button type="button" data-job="flip"></button>
     </div><div class="nl-runout"><b></b>
      <button type="button" data-job="liner">Read liner note</button>
      <span></span>
      <button type="button" data-job="play">Play on turntable</button>
      <button type="button" data-job="take">Back to studio</button></div>`
   root.append(display)
   const face=job('flip'),product=Records.sleeve(record,photo.naturalWidth?photo:null)
   const paper=document.createElement('div')
   paper.className='nl-liner'
   const title=document.createElement('b'),copy=document.createElement('span')
   title.textContent=record.title
   copy.textContent=[record.note,Records.credits(record),'Cut at home · Day '+record.day].filter(Boolean).join('\n\n')
   paper.append(title,copy);paper.hidden=true
   face.append(product,paper)
   face.title='Read the liner note'
   face.setAttribute('aria-label',record.title+' · Read the liner note')
   const flip=job('liner')
   face.onclick=flip.onclick=()=>{
    api.fx('page',.7)
    paper.hidden=!paper.hidden;product.hidden=!paper.hidden
    flip.textContent=face.title=paper.hidden?'Read liner note':'See the cover'
    face.setAttribute('aria-label',(paper.hidden?record.title:copy.textContent)+' · '+face.title)
   }
   el('.nl-runout b').textContent='No. '+String(record.number).padStart(2,'0')+'   ·   '+time(Math.max(1,Math.round(record.duration)))
   el('.nl-runout span').textContent=Pressing.persistent===false?'Storage is off. Play this copy before you reload.':'Filed beside the turntable. Choose this sleeve at the summit to play it on 94.7 FM.'
   job('play').onclick=()=>{
    if(Records.full(s,api))return
    s.recordHand=record.id
    api.fx('cloth');api.save();api.close()
    api.turntable('pressing')
   }
   job('take').onclick=()=>{api.fx('cloth');api.close()}
   job('play').focus({preventScroll:true})
  }
  async function finish(){
   state.phase='save';stop();ready();api.fx('disc',.64)
   let record
   const submitted=d.cutDraft
   try{record=await Pressing.cut(metadata,s,side)}
   catch(err){
    if(closed)return
    pause()
    message(err.message||'The cut failed. Your tape is still safe.')
    return
   }
   if(d.cutDraft===submitted)delete d.cutDraft
   Journal.remember(s,'sleeve-'+record.id,'I cut “'+record.title+'” at home.')
   if(api.save()!==false&&submitted?.source&&submitted.source!==d.cutDraft?.source)Pressing.releaseSide(submitted.source)
   state.phase='done'
   reveal(record)
  }
  function update(ts){
   raf=null
   if(closed||!listening)return
   raf=requestAnimationFrame(update)
   if(ts-stamp<1000/36)return
   stamp=ts
   const prior=state.t,t=state.t=now()-zero,duration=state.buffer.duration
   if(state.phase==='listen'&&t>=duration){pause();return}
   if(state.phase==='cut'){
    if(prior<0&&t>=0&&t<.25)api.fx('peg',.18)
    if(t>duration+.98){finish();return}
    if(!state.lifting&&t>=duration){state.lifting=true;ready()}
    else if(!state.skip&&t>1.8&&t<duration-1){state.skip=true;ready()}
   }
   syncArt(g,state)
  }
  const prev=()=>select(-1),next=()=>select(1)
  function step(dir){
   if(picker.disabled)return
   if(!tray.hidden)showTray(false)
   choose(tape<0?(dir>0?0:-1):tape+dir)
  }
  const actions={prev,next,listen,cut,tapes:()=>showTray(tray.hidden),earlier:()=>step(-1),later:()=>step(1)}
  for(const [id,fn] of Object.entries(actions))api.bindTap(job(id),fn)
  function fitTitle(){
   g.save()
   g.font='700 100px '+getComputedStyle(title).fontFamily
   const width=max(1,g.measureText(title.value).width)
   g.restore()
   title.style.setProperty('--nl-fit',(9600/width)+'cqi')
  }
  title.addEventListener('input',()=>{fitTitle();remember();ready()})
  note.addEventListener('input',remember)
  note.addEventListener('blur',()=>{note.scrollTop=0})
  title.addEventListener('blur',()=>{title.scrollLeft=0})
  title.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();note.focus()}
  })
  el('.nl-order b').textContent='DAY '+s.day
  title.value=draft.title||'';note.value=draft.note||''
  fitTitle();select()
  Pressing.sources(s).then(list=>{
   if(closed)return
   if(!list.length){
    loading=false;state.queued=false
    names.firstElementChild.textContent='No recordings yet'
    ready()
    return
   }
   arrange(list)
   const i=draft.source?items.findIndex(item=>item.id===draft.source):0
   if(i>=0)choose(i,false)
   else{
    loading=false;state.queued=false
    names.firstElementChild.textContent='Missing take'
    error='Your sleeve is here. Choose a new recording for it.'
    ready()
   }
  }).catch(e=>{
   if(closed)return
   loading=false;state.queued=false
   names.firstElementChild.textContent='No tapes available'
   error=e.message||'The tapes could not be read. Reopen the lathe to try again.'
   ready()
  })
  function key(e){
   if(proofKey)return proofKey(e)
   const k=e.key.toLowerCase()
   if(e.target===title||e.target===note){
    if(k==='escape'){e.target.blur();return true}
    return false
   }
   if(!tray.hidden){
    if(k==='escape'||k==='t'){if(!e.repeat)showTray(false);return true}
    if(k==='arrowdown'||k==='arrowup'){
     const rows=Array.from(stack.querySelectorAll('button'))
     const i=rows.indexOf(document.activeElement)
     rows[(i+rows.length+(k==='arrowdown'?1:-1))%rows.length]?.focus()
     return true
    }
    return false
   }
   if(k==='escape')return false
   if(e.target instanceof HTMLButtonElement&&e.target.id!=='back'&&(k==='enter'||k===' '))return false
   if(state.phase==='done'){
    if(k==='enter'||k===' '){job('take').click();return true}
    return false
   }
   const action={arrowleft:prev,arrowright:next,arrowup:actions.earlier,arrowdown:actions.later,t:actions.tapes,' ':listen,c:cut,enter:cut}[k]
   if(!action)return false
   if(!e.repeat)action()
   return true
  }
  return {key,destroy(){
   opened=false;closed=true;fit();cancelAnimationFrame(raf);stop()
   if(side&&side.id!==sourceId)Pressing.releaseSide(side.id)
   if(saveTimer){clearTimeout(saveTimer);api.save()}
  }}
 }
 Discover.add({
  under,clip,items(s,A){
   if(s.room==='music')A('lathe','Cut a record',192,tucked(s)?355:366,51,tucked(s)?63:52,218,375,'down')
  },
  use(id,s,api){
   if(id!=='lathe'||s.room!=='music')return false
   api.fx('disc',.58)
   api.show('Record-cutting lathe',host=>open(host,s,api))
   return true
  }
 })
 return {get opened(){return opened}}
})()
