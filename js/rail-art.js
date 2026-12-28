/* Two stops on the forest road. The track and the shelter stay put while
   the line changes state. Only the controls, clock and hangers travel. */
window.RailStops=(()=>{
 'use strict'
 const {round,floor,abs,min,max,sin,cos,PI}=Math
 const tau=2*PI
 const ink='#241625',brass='#ce813d',glint='#ffe896'
 function peg(p,x,y){
  p.box(x-1,y-1,3,3,'#291923')
  p.dot(x-1,y-1,'#ffd88c',2);p.dot(x,y,'#86634a')
 }
 // A shallow cut through the gravel. The high, rough shoulder at the
 // sleepers runs out into fine dust where the handcar is wheeled away.
 function ballast(g,shaded){
  const {box,oval,dot,line,noise}=SceneRaster.pens(g),shade=SceneRaster.dapple(noise)
  const tones=['#51425b','#6a515c','#96635b','#bf805d','#dd9862','#f4b269','#ffcb78']
  const sun=(x,y)=>{
   const a=x*.012+y*.032,b=y*.046-x*.003
   const light=.29+.19*sin(.0068*x-2.3)+.12*cos(.011*x+.018*y)
    +.11*cos(x*.013+y*.049)+.10*sin(x*.002-y*.048)
    +.85*shade(a,b)+.37*shade(a*3.4,b*2.6)+.17*shade(a*11,b*6)
   // Under cloud the dust is nearly one colour.
   return shaded?.25+.1*light:light
  }
  for(let x=0;x<1280;x+=2){
   const top=529+floor(noise(x)*6)
   for(let y=top;y<720;y+=2){
    const light=sun(x,y)+.15*(1-abs(x-470)/630)
    const j=light<.013?0:light<.2?1:light<.27?2:light<.34?3:light<.57?4:light<.82?5:6
    box(x,y,2,2,tones[j])
   }
  }
  for(let i=0;i<2460;i++){
   const x=1280*noise(i),y=536+noise(i*7+312)*184,w=3+noise(i+22)*14
   dot(x,y,i%3?'#53253624':'#ffdf923d',w)
   if(i%9===2)dot(x-5,y+1,'#401b321f',w*.7)
  }
  for(let i=0;i<85;i++){
   const x=noise(i+864)*1280,y=528+noise(i*5)*12
   oval(x,y,12,3,'#49203758')
   for(let j=0;j<27;j++){
    const n=i*31+j,u=x+noise(n)*34,v=y+noise(n+7)*8
    const r=noise(n*5)*2.6
    oval(u-1,v+1,r+1,2,'#372131')
    oval(u,v,r,2,j%3?'#75616a':'#bf8967')
    dot(u-r*.56,v-1,j%3?'#a99a8e':'#f8cd8f',r+1)
   }
  }
  for(const [x,y,r] of [[21,582,11],[93,552,7],[214,552,4],[390,661,7],[1130,635,4],[793,675,10],[1186,687,8],[936,567,6],[544,556,5],[574,559,3],[692,616,4],[202,717,7]]){
   for(let j=0;j<6;j++){
    const u=x+round(53*noise(x+j)),v=y+round(13*noise(y+j)),a=r*(1-j/7),h=a*.45,lit=sun(u,v)>.33
    oval(u-2,v+1,a+2,h,'#30193280');oval(u,v,a,h,lit?'#905449':'#433144')
    oval(u+1,v-1,a*.83,h*.71,lit?'#cf8863':'#79545b')
    dot(u,v-round(h),lit?'#ffdfa0':'#c1876c',a*.7)
   }
  }
  for(const [x,y,h] of [[0,652,24],[49,649,18],[127,549,9],[263,667,12],[973,546,9],[1190,618,14],[1249,617,23],[1197,707,31]]){
   for(let j=0;j<42;j++){
    const u=x+noise(j+x)*76,v=y+noise(j+y)*10,a=h*noise(j+x*4)
    const dx=(noise(j+177)-.45)*a
    oval(u,v,4,1,'#37233570')
    line(u,v,u+dx,v-a,'#374235',2)
    line(u+1,v-1,u+dx+1,v-a,j%4?'#778038':'#c2b849')
    if(j%3===1)dot(u+dx,v-a,'#ffda73',2)
   }
  }
 }
 function works(g,s,key,shaded,night){
  ballast(g,shaded)
  const p=SceneRaster.pens(g),{box,oval,dot,noise,line}=p,shape=SceneRaster.shape(g)(0,0)
  // Radiused signal hood, riveted to the bracket behind the glass.
  const x=1077,y=151
  oval(x,y,24,24,'#201624')
  oval(x,y-1,22,22,'#6b4534');oval(x,y,20,21,'#303036')
  oval(x,y,17,17,'#121728');oval(x,y,15,15,brass)
  oval(x,y,14,14,ink)
  shape('#211820',1052,140,1057,131,1066,126,1087,126,1096,132,1100,140,1094,143,1085,137,1068,137,1059,143)
  shape('#525051',1053,138,1062,129,1086,128,1096,134,1081,131,1065,132)
  dot(1064,127,'#f2b460',20)
  for(const u of [x-18,x+18])peg(p,u,152)
  // Enamel steelwork. Leave the three gauges and the paper clip clear.
  box(314,264,137,145,'#162221')
  box(315,265,135,142,'#648061')
  box(317,267,131,138,'#183d34');box(319,269,127,134,'#345c45')
  box(319,269,127,3,'#244132')
  box(318,301,129,19,'#254837');box(322,304,121,16,'#192a26')
  box(324,305,117,14,'#a46731');box(325,305,115,1,'#ffdc86')
  for(const u of [322,442])for(const v of [273,324,400])peg(p,u,v)
  for(const u of [344,382,420]){
   oval(u,288,15,15,'#182123');oval(u,287,14,14,'#ad6432')
   oval(u,286,13,13,'#efb461');oval(u,287,12,12,'#241723')
   oval(u,287,11,11,'#fdd795')
   for(let j=-4;j<5;j++){
    const a=j*PI*.1875
    line(u+sin(a)*8,287-cos(a)*8,u+sin(a)*10,287-cos(a)*10,'#683923')
   }
   dot(u-6,280,'#fff8ce',7)
   g.textAlign='center';g.fillStyle='#301923'
   PanelType.draw(g,'ABC'[[344,382,420].indexOf(u)],u,316,11)
   peg(p,u-11,312);peg(p,u+10,312)
  }
  for(const u of [336,358,380,402,424]){
   box(u-9,326,19,65,'#111d1f');box(u-8,327,17,63,'#806038')
   box(u-7,328,15,60,'#524333');box(u-5,329,10,55,'#241720')
   box(u-3,330,6,53,'#0c1520');box(u-4,335,1,46,'#855240')
   dot(u-8,327,'#d2a46a',17);dot(u-6,388,'#ba945a',12)
   for(let j=0;j<3;j++){box(u+5,339+14*j,4,2,'#130f1a');dot(u+5,341+14*j,'#e8aa61',3)}
   box(u-8,393,17,7,'#1f1b1d');box(u-7,393,15,6,brass);dot(u-5,394,'#ffe298',8)
   dot(u-4,396,'#68371e',3);dot(u+1,396,'#68371e',4)
  }
  for(let i=0;i<165;i++){
   const x=noise(i)*128+318,y=noise(i*23)*136+268
   dot(x,y,i%3?'#14202d5c':'#ffe68345',1+i%3)
  }
  for(const x of [324,360,399,436]){
   dot(x,268,'#92af6d',7);dot(x,406,'#5f8453',6)
   box(x-2,270,1,4,'#77a653')
  }
  // Sawn lintel with a steel channel for the two sliding leaves.
  box(487,234,229,15,'#36191a');box(489,235,225,10,'#85431f')
  dot(489,235,'#d08c46',225);box(491,239,221,9,'#251521')
  box(493,240,217,2,'#4e4a49');dot(493,240,'#c3ac89',217)
  dot(493,246,'#8e8078',217)
  for(const u of [490,709]){
   box(u,236,5,13,ink);box(u+1,236,3,11,'#59504a');peg(p,u+2,242)
  }
  const dapples=!shaded&&!night?sunOnDoors(g):[]
  box(493,249,216,223,'#27151a')
  for(let j=0;j<12;j++){
   const x=495+j*18
   box(x,250,16,219,['#904620','#aa5929','#9c4e25','#854224','#b36028'][j%5])
   box(x,250,2,219,'#d68741');box(x+14,250,2,219,'#68351f')
   for(let n=0;n<42;n++){
    const h=3+floor(noise(j+n*13)*41)
    box(x+1+noise(j*51+n)*12,251+noise(n*4+j)*(217-h),1,h,n%3?'#39142539':'#ffd0614a')
   }
   for(const y of [265,449])peg(p,x+7,y)
  }
  if(!shaded&&!night){
   // The leaf shade the painting has on these doors. Dodge brightens the
   // face of each board and leaves the gaps between them dark.
   g.save();g.globalCompositeOperation='color-dodge'
   for(const [x,y,w,level] of dapples)box(x,y,w,1,level?'#5a7a5a':'#334a36')
   g.restore()
  }
  box(493,249,216,12,'#1a0c257a');box(493,249,216,4,'#26112493')
  box(599,249,5,222,ink);box(603,253,2,214,'#ffac52')
  for(const x of [500,702])for(const y of [277,436]){
   const k=x<600?1:-1,plate=SceneRaster.shape(g)(x,y,k)
   plate('#191721',-2,-9,15,-9,15,-6,65,-4,72,0,65,5,15,7,15,10,-2,10)
   plate('#45404a',0,-7,13,-7,13,-4,65,-2,69,0,63,3,12,5,12,7,0,7)
   line(x+15*k,y-5,x+61*k,y-3,'#9f7852')
   for(const u of [6,20,41,61])peg(p,x+k*u,y)
  }
  // The sill continues under the moving doors and through the workshop.
  box(485,476,233,8,ink);box(488,477,226,5,'#935133')
  dot(488,477,'#e39d56',226);dot(511,480,'#56251d',69);dot(650,479,'#cd8b49',43)
  for(const x of [495,572,629,708])peg(p,x,480)
 }
 // Runs of sun in the painted doors, read before the new boards cover them:
 // [x, y, width, how bright].
 function sunOnDoors(g){
  const X=493,Y=249,W=216,H=223,runs=[]
  let d
  try{d=g.getImageData(X,Y,W,H).data}catch(e){
   if(e.name!=='SecurityError')throw e
   return runs
  }
  // Warm bright pixels, not the moss along the foot of the boards.
  const lit=(x,y,least)=>{
   let n=0
   for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
    const u=x+i,v=y+j,k=(v*W+u)*4
    if(u>=0&&v>=0&&u<W&&v<H&&d[k]>200&&d[k+1]>least&&d[k]-d[k+1]>55)n++
   }
   return n>3
  }
  for(let y=0;y<H;y++)for(let x=0,start=0,was=0;x<=W;x++){
   const now=x<W&&lit(x,y,104)?lit(x,y,132)?2:1:0
   if(now===was)continue
   if(was)runs.push([X+start,Y+y,x-start,was-1])
   start=x;was=now
  }
  return runs
 }
 // The top roller runs out along its channel as each leaf folds back.
 // Sample the lit door face before the open workshop covers its centre.
 function fold(g,opening){
  const w=round(108*(1-opening))
  if(!w)return
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  for(const x of [493,601]){
   g.drawImage(g.canvas,x,249,108,225,x===493?x:709-w,249,w,225)
  }
  g.restore()
 }
 // After the reveal, both trolley wheels stay visible at the outer stops.
 function signals(g,d,night,opening,needles,leverInk){
  const p=SceneRaster.pens(g),{box,dot,oval,line}=p
  const edge=night?'#0d1122':ink,metal=night?'#565268':'#695547',warm=night?'#b8855b':glint
  for(const sign of [-1,1]){
   const x=601+sign*round(25+opening*68)
   box(x-5,242,11,25,edge);box(x-4,244,8,21,metal)
   box(x-3,245,2,19,night?'#786766':'#b27c4f')
   oval(x,244,7,7,edge);oval(x,244,5,5,metal);oval(x,244,3,3,edge)
   peg(p,x,244);peg(p,x,260)
  }
  if(opening===0){
   box(569,352,66,10,edge);box(571,353,62,7,metal)
   dot(571,353,warm,62);box(593,350,15,14,edge);box(595,351,11,11,metal)
   for(const x of [575,590,615,628])peg(p,x,357)
   // The open padlock is canted on a single hook.
   const dx=d.worksOpen?8:0
   box(596,356,10,15,edge);box(598,357,6,14,warm)
   box(599,359,4,d.worksOpen?15:10,edge)
   box(591+dx,366,20,16,edge);box(593+dx,367,16,13,night?'#91512e':'#cf8330')
   box(593+dx,367,16,3,warm);box(600+dx,373,2,6,edge);box(599+dx,372,4,4,edge)
  }
  const col=d.worksOpen?['#134c33','#1c9c64','#53ff93']:['#5d161e','#ca2616','#ff4626']
  oval(1077,151,13,13,col[0]);oval(1077,151,11,11,col[1]);oval(1077,150,9,9,col[2])
  for(let j=-6;j<9;j+=3)box(1077+j,145,1,12,'#fff59157')
  box(1073,144,6,3,'#fff6b8')
  for(const [i,x] of [344,382,420].entries()){
   const a=needles[i]
   line(x,287,x+sin(a)*8,287-cos(a)*8,night?'#eba574':'#99291d',2);oval(x,287,2,2,edge)
  }
  for(const [i,x] of [336,358,380,402,424].entries()){
   const y=368-(d.pointLevers?.[i]||0)*14,[shade,fill,shine]=leverInk[i]
   box(x-2,y+7,5,379-y,metal);box(x,y+7,1,379-y,warm)
   box(x-6,y-8,13,18,edge);box(x-4,y-10,9,22,edge)
   box(x-4,y-8,9,17,shade);box(x-4,y-8,7,14,fill)
   box(x-3,y-7,2,11,shine);dot(x-2,y-8,warm,5);dot(x-2,y+8,fill,6)
   if(night)box(x-5,y-9,11,19,'#06143961')
  }
 }
 // Perspective increases the width of the courses toward the camera.
 // A narrow stripe of old paint stops at each bolt and broken corner.
 function platform(g,shaded){
  const p=SceneRaster.pens(g),{noise,box,dot,line,oval}=p,sh=SceneRaster.shape(g)(0,0)
  const stains=['#944f33','#a65b39','#985435','#aa6140','#a45a34','#9d5332']
  const seams=[491,505,520,536,553,571,590,610,631,653,676,700,725]
  // The stopped and arriving trains have the same tree overhead. Read
  // its cast shadow once, before replacing the plank faces. Keep the
  // grouped patches of shade, without the old seams or stippled grain.
  let canopy
  try{canopy=g.getImageData(0,491,1280,229).data}
  catch(e){if(e.name!=='SecurityError')throw e}
  const shade=SceneRaster.dapple(noise)
  for(let j=0;j<seams.length-1;j++){
   const y=seams[j],h=seams[j+1]-y
   box(0,y,1280,h,stains[j%6]);box(0,y+h-3,1280,3,'#4224334f')
   if(j===1)box(0,y+6,1280,9,'#ffe8b6')
   for(let n=0;n<113;n++){
    const k=n+119*j,x=noise(k)*1280,v=y+2+noise(k+3113)*(h-4)
    dot(x,v,k%3?'#4c1e2638':'#ffbe664d',noise(k+94)*50+3)
    if(n%11===3){
     dot(x-7,v-1,'#4f1f234d',13)
     dot(x-7,v+1,'#ffc16650',14)
     dot(x-22,v,'#4f212851',9)
    }
   }
   if(j===1)for(let k=0;k<121;k++){
    const x=noise(k)*1280,y=511+k%9
    dot(x,y,'#8c4734a3',1+6*noise(k+318))
    if(k%5===0)box(x+3,y-1,3,2,'#916244')
   }
   dot(0,y,'#351929',1280);dot(0,y+1,'#f5b061b5',1280)
   for(const axis of [180,420,643,870,1110]){
    const a=axis+round((axis-640)*(y-491)*.0011)
    if((axis+j)%4===0){
     const dx=round((axis-640)*h*.0011)
     line(a,y,a+dx,y+h-1,'#3b1922')
     line(a+1,y+2,a+dx+1,y+h-1,'#cf7844')
     peg(p,a+dx+6,y+h-5);peg(p,a+dx-7,y+h-5)
    }else peg(p,a,y+h*.5)
   }
  }
  for(let y=491;y<720;y+=2)for(let x=0;x<1280;x+=3){
   // Trace across the painted safety line and keep its chipped edge.
   const sy=y>=506&&y<523?y+17:min(y,716)
   let light
   if(canopy){
    const i=((sy-491)*1280+min(x,1275))*4,stride=1280*4
    // Sample a little way along the board and two rows below it so the
    // shadow follows the leaves, not the seams of the painted platform.
    const red=(canopy[i]+canopy[i+16]+canopy[i+2*stride+4]+canopy[i+3*stride+12])*.25
    const green=(canopy[i+1]+canopy[i+17]+canopy[i+2*stride+5]+canopy[i+3*stride+13])*.25
    light=green>red*.82&&y>590&&(x<210||x>1060)?96:red
   }else{
    const u=x*.009+y*.018,v=y*.031
    light=151-129*(.77-(x+.73*(y-520))/720+shade(u,v)+.32*shade(4*u,3*v))
   }
   // With the sun behind cloud the boards keep a trace of the leaf shade.
   const wash=shaded?(light<116?'#30203c52':'#421e3340'):light<94?'#191d45b3':light<116?'#30203c84':light<135?'#421e303b':
    light>237?'#ffb258d0':light>216?'#ff984669':light>194?'#ffb96026':null
   if(wash)box(x,y,3,2,wash)
  }
  // Moss settles in the joints beside the ferns and along the sheltered
  // edge. Shoes keep the route between the stairs and the bench clear.
  for(const [x,row,w] of [[81,4,61],[160,9,99],[323,10,69],[236,11,158],[550,11,113],
   [761,6,42],[671,8,104],[886,8,44],[981,5,30],[1133,10,86],[1210,3,40]]){
   const y=seams[row],deep=x<540
   const moss=deep?'#475225':'#8d7920',tip=deep?'#7b8326':'#d9b830'
   dot(x,y+1,'#231633bf',w)
   for(let j=0;j<w;j+=2){
    const h=round(noise(x+j)*8*sin(PI*j/w))
    box(x+j,y-h*.5,2+noise(65+j)*5,h+1,moss)
    if(h>2)dot(x+j,y-round(h*.5),tip,3)
    if(h>5)line(x+j,y-1,x+j-2,y-h,tip)
   }
  }
  if(!shaded)sh('#1f15264f',1233,491,1261,493,1031,720,994,720)
  sh('#281c354f',1270,492,1280,492,1214,537,1190,531)
  oval(1233,505,42,6,'#251021b3')
  for(const [x,y] of [[506,475],[1233,496]]){
   box(x-24,y-3,48,12,ink);box(x-22,y-3,44,8,'#474335')
   box(x-16,y-6,32,6,'#1b322e');dot(x-15,y-1,'#966235',31)
   dot(x-22,y+3,'#dda049',44)
   for(const k of [-19,19])peg(p,x+k,y+1)
  }
 }
 function shelter(g,s,key,shaded){
  const p=SceneRaster.pens(g),{box,line,dot,oval}=p,shape=SceneRaster.shape(g)(0,0)
  // Boards are shared in the two paintings, including nail positions.
  platform(g,shaded)
  // Bring the deep green of the wood into the six window lights behind
  // the bench. A sliver of sky glances across the upper panes.
  for(const u of [281,304,329,357,389,408]){
   const w=u===329||u===357?24:u>388?14:18
   for(const v of [269,296,323]){
    const h=v===323?21:22
    box(u,v,w,h,v===269?'#082537be':'#062f39a4')
    dot(u,v+1,'#152536',w)
    if(u===329||u===357){
     line(u+6,v+h-1,u+20,v+2,'#86d4db59')
     line(u+2,v+h-1,u+16,v+2,'#86d4db47',2)
    }
   }
  }
  // The name hangs from two short links under the eave. The clock
  // bracket enters the same beam and bears on the post at the left.
  for(const x of [355,454]){
   const top=x===355?186:193
   box(x-3,top,7,26,ink);box(x-1,top,2,26,brass)
   for(let j=top;j<=211;j+=8){
    oval(x,j,4,5,ink);oval(x,j,3,4,brass);oval(x,j,2,3,'#472321');dot(x-1,j-4,glint,3)
   }
  }
  for(const [u,c] of [[0,ink],[2,'#b17234'],[4,'#fff1b6'],[6,'#4b2823'],[8,'#18362e']]){
   const r=329+u,b=260-u,t=203+u
   shape(c,r,t+9,r+10,t,468-u,t,478-u,t+10,478-u,b-9,468-u,b,r+10,b,r,b-9)
  }
  box(337,217,133,28,'#214338');dot(343,249,'#427054',121)
  for(const x of [336,470])peg(p,x,231)
  box(219,184,75,7,ink);dot(219,184,'#df9952',75)
  box(219,187,71,2,'#72422f')
  box(267,188,8,17,ink);box(269,189,3,15,brass)
  line(220,216,249,188,ink,4);line(220,214,248,186,brass)
  for(const x of [223,271,289])peg(p,x,187)
  for(const [r,c] of [[36,ink],[34,'#874627'],[32,'#d6954e'],[31,'#332022'],[28,'#f3be70']])oval(273,235,r,r,c)
  for(const [x,y] of [[244,235],[302,235],[273,206],[273,264]])peg(p,x,y)
 }
 // The stopped and running clock share one face and mounting.
 function clock(g,minute,night,open){
  const {box,line,oval,dot}=SceneRaster.pens(g)
  const face=night?'#d7b574':'#ffdfa0',ink='#2d1921'
  g.textAlign='center'
  g.fillStyle=night?'#fbe7b7':'#ffebb9'
  PanelType.draw(g,'HOLLOW HALT',404,238,19,119)
  oval(273,235,27,27,ink);oval(273,235,26,26,night?'#875e45':'#d89951')
  oval(273,237,24,24,face)
  for(let i=0;i<60;i++){
   const a=i*tau/60,r=i%5?24:21
   line(273+sin(a)*r,235-cos(a)*r,273+sin(a)*24,235-cos(a)*24,ink,i%5?1:2)
  }
  g.fillStyle=ink
  for(const [x,y,n] of [[273,222,12],[289,238,3],[273,255,6],[257,238,9]])PanelType.draw(g,n,x,y,10)
  if(!open)minute=608
  for(const [scale,r] of [[720,11],[60,19]]){
   const a=tau*minute/scale
   line(272-sin(a)*3,234+cos(a)*3,272+sin(a)*r,234-cos(a)*r,ink,scale===720?3:2)
  }
  oval(273,235,3,3,ink);dot(272,234,brass,2)
  if(open){
   // The bridging plate meets the same platform edge in both light states.
   const sh=SceneRaster.shape(g)(0,0)
   sh(ink,841,472,954,472,968,493,826,493)
   sh(night?'#835139':'#876454',843,473,952,473,964,491,831,491)
   sh(night?'#b97835':'#c29666',865,474,922,474,934,490,854,490)
   for(const x of [847,860,873,886,899,912,925,938]){
    line(x,476,x+round((x-893)*.22),488,'#392132')
    line(x+1,476,x+round((x-893)*.22)+1,488,'#f9bc68')
   }
   box(836,489,124,2,glint)
   dot(844,474,night?'#ffb651':'#f5c57c',107)
   for(const x of [842,954]){box(x,486,3,3,ink);dot(x,486,glint,2)}
   if(night){
    for(const [y,w] of [[497,144],[507,124],[523,102],[539,83],[556,49],[579,32]]){
     dot(906-w*.5,y,'#ffd86566',w)
     dot(904-w*.21,y+1,'#fff1a346',w*.4)
    }
   }
  }
 }
 function ferns(g,s,v,t,night,dawn){LakeFerns.draw(g,s,t,night,dawn)}
 RoomArt.add('shed',{paint:works})
 RoomArt.add('halt',{paint:shelter,animate:ferns})
 RoomArt.add('haltline',{paint:shelter,animate:ferns})
 return {signals,clock,fold}
})()
