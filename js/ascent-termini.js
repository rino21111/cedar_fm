/* The two ends of Line 04. Paint into the original plates, leaving the
   travelling doors, pilot lights and view through the glass for live use. */
(()=>{
 'use strict'
 const {sin,cos,round}=Math
 function bolt(g,x,y,dark=false){
  const {box,oval}=SceneRaster.pens(g)
  oval(x,y+1,3,3,'#171423')
  oval(x,y,2,2,dark?'#76503d':'#ae8458')
  box(x-1,y-1,3,1,dark?'#ffb459':'#ffeaaf')
  box(x-1,y+1,2,1,'#67402e')
 }
 function track(g){
  const {line,box,noise,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  // The outside leg lands just behind the protective handrail. Tie
  // it to the lower chord and gusset both ends of the knee brace.
  const steel='#211c28'
  box(1035,129,121,22,steel);box(1133,143,23,342,steel)
  p(steel,1044,146,1075,150,1139,214,1136,236)
  box(1136,139,15,348,'#725046')
  box(1136,174,7,301,'#a5774d')
  box(1135,213,2,219,'#f7ba63');box(1148,196,3,270,'#45323a')
  p('#745648',1050,141,1064,141,1141,216,1138,232)
  p('#e7b163',1053,142,1059,142,1140,222,1139,226)
  box(1038,132,114,16,'#66483e');box(1044,132,108,3,'#f4c17c')
  box(1050,136,93,5,'#a6774b');box(1107,140,26,2,'#ffbd64')
  for(const [x,y,w,h] of [[1126,126,33,32],[1129,210,30,32],[1130,400,27,33],[1131,467,30,28]]){
   box(x,y,w,h,steel);box(x+2,y+2,w-5,h-5,'#79513f')
   box(x+3,y+2,w-7,2,'#ffc56d');box(x+2,y+5,2,h-11,'#c08a56')
   for(const a of [x+7,x+w-8])for(const b of [y+7,y+h-9])bolt(g,a,b)
  }
  for(let i=0;i<37;i++){
   const x=1138+9*noise(i),y=246+145*noise(i+12)
   box(x,y,2,2+noise(i+2)*9,i%2?'#33222d60':'#ffd47c6e')
  }
  box(1128,490,33,19,steel);box(1131,492,26,13,'#695044');box(1133,493,24,2,'#d4a471')
  // Distinguish the upper track cable seated on the sheaves from the
  // lower haul rope. Follow the same slope as the ride past the tower.
  const cable=[[665,66],[886,66],[1019,66],[1041,62],[1190,-1]]
  for(let j=1;j<cable.length;j++){
   const [x,y]=cable[j-1],[u,v]=cable[j]
   for(let a=x;a<u;a++){
    const b=round(y+(v-y)*(a-x)/(u-x))
    box(a,b-2,1,6,'#151725');box(a,b-1,1,3,'#654537')
    box(a,b-1,1,1,a%8<6?'#bb814d':'#efc982')
    if((a+2)%8<2)box(a,b,1,2,'#966137')
   }
  }
  for(const x of [677,710,806]){
   box(x,56,10,24,steel);box(x+2,57,5,18,'#956643')
   bolt(g,x+4,61);bolt(g,x+4,73)
  }
  // Paired keeper plates hold the hanger clear of both wheels.
  for(const x of [889,1018]){
   oval(x,102,10,10,steel);oval(x,102,8,8,'#b87832');oval(x,102,6,6,'#7c4527')
   line(x-6,99,x-1,96,'#ffe69b',2);bolt(g,x,102)
  }
 }
 function cabin(g){
  const {box,dot,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  // The only moving leaves are between x902 and x1015. The stops and
  // the stationary windows stay outside that clipping rectangle.
  p('#1c1323ba',683,511,1131,511,1102,525,1050,529,912,529,899,526,766,529,713,523)
  p('#37203467',755,518,1076,518,1015,547,972,547,982,541,875,539,869,542,727,542)
  for(const [x,side] of [[803,-1],[1110,1]]){
   const a=SceneRaster.shape(g)(x,0,-side,1)
   a('#ffa147',-10,287,-5,280,8,278,91,278,89,284,3,284)
   a('#ffe794',-4,280,0,278,67,278,61,280)
   a('#821f1c',-18,408,94,408,94,418,2,418,-18,415)
   a('#f75b14',0,418,93,418,93,425,1,425)
   a('#ee5816',0,444,93,444,93,461,6,461,6,481,-1,477)
   a('#9e291d',-1,453,3,444,8,444,8,493,1,485)
   a('#ffc348',7,444,11,443,11,455,8,451)
   a('#ffad56',-6,286,-4,283,5,282,5,378,3,388,3,288)
   a('#fcebc4',12,427,92,427,88,429,10,429)
   for(const [u,y] of [[2,407],[2,424],[15,414],[16,450],[88,449],[88,415],[90,486]])bolt(g,x-side*u,y)
   const left=side<0?811:1026
   // A broken band of reflected sky across the thick station glass.
   const b=SceneRaster.shape(g)(left,292)
   b('#79beee36',4,10,13,2,67,2,74,6,33,22,3,70)
   b('#f2fdff42',8,10,17,5,31,4,16,8,8,29)
   b('#b0dcf935',74,12,78,9,78,30,61,59)
   box(left+5,308,2,58,'#c5e5ff3f')
   box(left+3,373,74,3,'#271929');dot(left+5,373,'#ffc56a',68)
   for(let j=0;j<44;j++){
    const u=x-side*(7+noise(j)*80),v=445+noise(j+1)*12
    dot(u,v,j%3?'#ffa93277':'#851d1977',1+j%3)
   }
  }
  for(const x of [896,1015]){
   box(x,282,6,214,'#491b21');box(x,283,2,211,'#f08837')
   box(x+3,313,2,180,'#190f1e')
   for(const y of [292,399,452,483])dot(x,y,'#ffd17c',3)
  }
  box(924,262,65,6,'#ffecb9')
  box(918,267,30,2,'#bea38a')
  for(const x of [811,1038]){
   box(x,489,58,4,'#e95413')
   line(x,493,x+52,493,'#8b301b',2)
  }
  // Two fixed runners let the lower edge slide clear of the ramp.
  box(894,497,130,6,'#291723');box(897,499,124,2,'#976d52')
  for(const x of [898,940,975,1016])dot(x,499,'#f2bf7a',5)
  for(let i=0;i<3;i++){
   const y=515+i*13
   box(680-i*9,y,471,2,'#371729b3')
   for(let j=0;j<12;j++)dot(685+noise(i*33+j)*439,y+2,'#f6ac5380',8+noise(j)*31)
  }
 }
 function platform(g){
  const {box,dot,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  // Retain the sun patterns and quiet the worn planks at the doors.
  const rows=[516,527,539,551,564,578,592,606,622,639,657,676,696,719]
  for(let i=1;i<rows.length;i++){
   const y=rows[i-1],h=rows[i]-y
   box(0,y,1280,h,i%3?'#903e3326':'#d7853821')
   dot(0,y,'#4e2026a8',1280)
   const x=round((.1+noise(i)*.7)*1280)
   box(x,y,2,h,'#401822b8');box(x+2,y+1,1,h-1,'#ffb75f77')
   for(const a of [-6,7])for(const b of [3,h-4]){
    box(x+a,y+b,3,2,'#441d20');dot(x+a,y+b,'#d39355',2)
   }
   for(let j=0;j<34;j++){
    const u=noise(i*74+j)*1280,w=10+noise(i+j)*50
    dot(u,y+1,'#ffac564d',w)
    dot(u+4,y+2+noise(i*j)*.66*h,j%3?'#5e192023':'#ffbf5235',w*.75)
   }
  }
  shape(0,0)('#36223552',608,510,674,510,643,526,553,541,553,533)
  shape(0,0)('#31142756',1140,509,1165,510,1125,535,1101,533)
 }
 function relay(g,s,night){
  const {box,dot}=SceneRaster.pens(g)
  const dark='#171923',brass=night?'#96603f':'#db9c52'
  box(376,354,69,49,dark);box(378,356,65,45,brass)
  box(380,358,61,41,'#383333');box(381,361,59,36,dark)
  for(const x of [381,440])for(const y of [359,396])bolt(g,x,y,night)
  for(let i=0;i<4;i++){
   const on=((s.discover.liftTaps??2)>>i)&1,x=387+i*13,y=on?374:382
   box(x-1,363,10,9,'#654e48');box(x,363,8,8,'#121216')
   box(x+1,364,6,5,on?'#5cff9b':'#ec4721')
   dot(x+2,364,on?'#edffb5':'#ffab41',4)
   box(x-1,373,10,19,'#5b4433');box(x,374,8,17,'#10111c')
   box(x,y,8,9,'#87715d');box(x+1,y+2,6,7,'#503d39')
   dot(x,y,brass,8);dot(x+1,y+2,'#f9dcab',6)
   for(const j of [4,6])dot(x+1,y+j,'#282229',6)
  }
 }
 RoomArt.add('station',{paint(g){track(g);platform(g);cabin(g)},relay,standing:track})
 // The surveyor's azimuth ring is let into the boards, under the
 // three leveling screws. The raised front feet break its reflection.
 function survey(g,dark){
  const {box,line,oval,dot,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const copper=dark?'#ab723f':'#e7a351',bright=dark?'#ffce82':'#ffe991',ink='#1e1422'
  const tick=dark?'#d6985d96':'#ffe385b3'
  const ring=(a,r)=>[918+106*cos(a)*r,381+17*sin(a)*r]
  const behindLeg=a=>sin(a)<0&&[862,918,973].some(x=>Math.abs(x-ring(a,1)[0])<10)
  const turn=2*Math.PI
  for(let j=0;j<220;j++){
   const a=j*turn/220,b=(j+1)*turn/220
   if(behindLeg(a))continue
   for(const [r,c] of [[1.01,'#220d1f59'],[1,bright+'a7'],[.85,'#44222d91'],[.84,copper+'b3']]){
    line(...ring(a,r),...ring(b,r),c)
   }
  }
  for(let j=0;j<96;j++){
   const a=j*turn/96
   if(behindLeg(a))continue
   line(...ring(a,.99),...ring(a,j%4?.94:.86),tick)
  }
  const rose=shape(918,397)
  rose('#411f2b',0,13,-6,2,-15,0,-5,-2,0,-11,5,-2,15,0,6,2)
  rose(copper,0,11,-5,2,-14,0,-4,-1,0,-9,5,0,13,0,5,2)
  rose(bright,0,9,-4,0,0,-6,0,0,11,0,0,2)
  rose('#5a342d',0,-5,0,1,-10,0,-1,0)
  for(const [x,y,d] of [[859,379,-1],[919,370,0],[974,379,1]]){
   const p=shape(x,y)
   p(dark?'#060a2098':'#30182f77',-9,0,3,-2,-36+d*9,25,-57+d*14,31,-42+d*5,21)
   oval(x-4,y+2,17,4,'#1d101c66');oval(x,y,11,3,'#110e1ec9')
   oval(x,y,8,2,ink);box(x-6,y-4,13,4,'#483238')
   box(x-5,y-4,8,3,copper);dot(x-4,y-4,bright,5)
   box(x-3,y-10,7,6,ink);box(x-2,y-10,2,5,'#b3875e')
   for(let j=0;j<3;j++)dot(x-2,y-9+j*2,'#705149',5)
   box(x-6,y-14,12,6,ink);box(x-5,y-13,10,4,copper);box(x-3,y-13,3,3,bright)
   for(let j=0;j<21;j++){
    const v=y+6+noise(x+j)*25
    dot(x-3+d*(y-v)*.25,v,j%2?'#2b132856':tick,2+5*noise(j))
   }
  }
  // Light falls on the upper face of the ivory tube and catches each
  // retaining ring. Keep the reflection inside the existing cutouts.
  line(856,144,878,157,dark?'#f5ba79':'#fffcdc',2)
  line(886,161,911,175,dark?'#f9c78e':'#fff4ce',2)
  for(const [x,y] of [[877,166],[911,184],[945,202]]){
   line(x-5,y+9,x+5,y-9,ink,3)
   line(x-5,y+9,x+5,y-9,copper)
   line(x+3,y-5,x+5,y-9,bright,2)
  }
  for(const [x,y] of [[879,319],[918,319],[958,319],[918,226]])bolt(g,x,y,dark)
 }
 function rack(g,dark){
  const {box,oval,dot,line}=SceneRaster.pens(g)
  const ink='#130f19',edge=dark?'#7c5d46':'#d39155'
  // Both instruments in the room read the same analyser as the large
  // transmitter. Draw recessed glass and the resting scales only once.
  for(const x of [218,254]){
   box(x-17,182,34,20,ink);box(x-15,183,30,17,'#ab5c29')
   box(x-14,184,28,15,dark?'#eb8330':'#f7b455')
   box(x-13,185,26,9,dark?'#ffbd4d':'#ffda7a')
   dot(x-11,185,'#fff2ac',17)
   for(let i=-4;i<=4;i++){
    const c=i<3?'#693626':'#c5331c'
    line(x+2.5*i,187+i*i*.13,x+2.35*i,188+i*i*.14+(i%2===0),c)
   }
  }
  box(293,177,82,73,ink)
  box(296,180,76,67,'#453c3b')
  box(298,181,72,65,'#0e1720')
  box(301,183,66,61,'#041b15')
  const glow=g.createRadialGradient(332,213,4,332,213,39)
  glow.addColorStop(0,'#28af368a');glow.addColorStop(1,'#13422917')
  box(301,183,65,61,glow)
  for(let i=-3;i<=3;i++){
   box(332+9*i,184,1,58,'#43a8466f');box(302,213+9*i,62,1,'#43a84673')
  }
  for(let i=0;i<168;i++){
   const a=i*2*Math.PI/168
   for(const k of [10,20,28])dot(332+k*cos(a),213+k*sin(a),i%7?'#41b861b3':'#71f973')
  }
  box(302,213,62,1,'#58c961');box(332,184,1,58,'#58c961')
  for(const [x,y] of [[300,184],[367,184],[300,243],[367,243]])bolt(g,x,y,dark)
  const p=SceneRaster.shape(g)(0,0)
  p('#b8fcff19',302,190,311,184,336,184,302,216)
  p('#daffdb36',304,189,311,184,322,184,307,192,304,198)
  box(296,151,59,20,ink);box(297,152,57,16,'#703128');box(298,153,55,13,'#361722')
  dot(299,152,edge,52)
  for(const x of [300,350])bolt(g,x,159,dark)
  // Switch wired down to the lit rack, clear of the field recorder and
  // removable chart under the pocket on the left.
  box(306,170,4,7,ink);box(307,169,1,6,edge)
  box(343,170,4,7,ink);box(344,169,1,6,edge)
  box(175,226,31,15,ink);box(177,228,27,10,'#103823')
  for(let j=0;j<6;j++)box(179+4*j,230,1,5-j%2,'#58945b')
  oval(270,298,39,4,'#48141e44')
 }
 function loft(g,dark){
  const {box,dot,line,oval,noise}=SceneRaster.pens(g)
  const ink='#281621',lit=dark?'#ed923f':'#ffd582'
  // Worn brass ferrules, rung ends and the tiny shadow of a ladder
  // standing just forward of the sleeping shelf.
  for(const x of [1057,1115]){
   oval(x,391,19,3,'#0e102574')
   line(x,392,x+14,415,dark?'#1e0e1f61':'#76353252',4)
   box(x-6,382,13,9,ink);box(x-5,383,10,6,'#93542d')
   dot(x-4,383,lit,8);dot(x-4,385,lit,2)
   for(let i=0;i<5;i++)bolt(g,x+round((5-i)*1.36),225+27*i,dark)
  }
  blanket(g,dark)
  // A hem folded over the rail. Its wool takes the warm lamp color
  // while the outer frame and the star atlas pick up the cold glass.
  const p=SceneRaster.shape(g)(0,0)
  p(ink,1135,211,1193,208,1200,218,1198,251,1186,249,1177,253,1168,249,1150,255,1137,252)
  p('#7a2926',1137,212,1191,210,1198,218,1196,249,1184,246,1176,251,1167,246,1152,253,1139,250)
  p('#ad3724',1140,213,1189,211,1195,218,1193,245,1184,242,1177,246,1167,242,1152,250,1141,246)
  p('#ec5229',1144,215,1181,212,1192,218,1161,218,1151,223,1140,220)
  for(let i=0;i<57;i++){
   const x=1139+i,y=247+round(2*sin(i*.24)+1.7*cos(i*.09))
   if(i%11<3)box(x,214,1,y-214,'#3f142496')
   if(i%11===4)box(x,214,1,y-214,'#ffac51a3')
   for(const j of [0,14,25]){
    dot(x,y-j,'#491723b3');dot(x,y-j-1,'#ffb56594')
   }
   if(!(i%3))box(x,y+1,1,3+noise(x)*4,'#e3a059')
  }
  // One length of wool from the mattress to the fringe, with a shallow
  // fold where it goes over the edge of the shelf.
  p('#ad3724',1139,204,1192,204,1194,214,1139,215)
  p('#ec5229',1140,208,1192,207,1193,212,1140,213)
  box(1138,204,1,10,ink);box(1193,204,1,6,ink)
  for(let i=2;i<54;i++){
   if(i%11<3)box(1139+i,204,1,11,'#6b1d22')
   if(i%11===4)box(1139+i,204,1,11,'#e08a48')
  }
  for(const x of [452,543,569,779,806,997]){
   box(x,338,6,5,'#291622');dot(x+1,338,lit,4)
  }
 }
 // Yesterday's storm on the weather chart above the receivers. Pressure lines
// ring the low over the water, and a front trails off it toward the coast.
function chart(g,dark){
  const {box,line}=SceneRaster.pens(g)
  const [paper,land,low,sea,deep,coast,bars,red,blue]=dark?
   ['#5d4a4e','#6b5250','#594549','#3f4a68','#374160','#2a2238','#1f2746','#a23f35','#27356b']:
   ['#efc79c','#e9c08c','#d8a878','#8dabb6','#7a9baa','#7a4f45','#3f618c','#cf4030','#2b4b86']
  const L=241,T=98,R=325,B=153
  const west=x=>126-(x-L)*.68+2.4*sin(x*.31)+1.3*sin(x*.83)
  const east=x=>153-(x-287)*.86+2.2*sin(x*.37+1)+1.2*sin(x*.91)
  const bay=(x,y)=>((x-257)/5)**2+((y-103)/6)**2<1
  const ground=(x,y)=>(y<west(x)&&!bay(x,y))||y>east(x)
  const ring=(x,y)=>Math.floor((Math.hypot((x-286)/1.35,y-118+(x-286)*.16)+1.5)/6)
  for(let y=T;y<=B;y++)for(let x=L;x<=R;x++){
   const on=ground(x,y)
   let k=on?land:sea
   if(on&&(y<west(x)-13||y>east(x)+11))k=low
   if(!on&&ring(x,y)<2)k=deep
   if(on!==ground(x+1,y)||on!==ground(x,y+1))k=coast
   else if(ring(x,y)!==ring(x+1,y)||ring(x,y)!==ring(x,y+1))k=bars
   box(x,y,1,1,k)
  }
  // The front, with its teeth on the side it is moving toward.
  let last
  for(let i=0;i<=20;i++){
   const q=i/20,x=round(290+24*q-11*q*q),y=round(122+27*q)
   if(last)line(...last,x,y,blue,1)
   if(i%5===3){box(x+1,y-1,1,3,blue);box(x+2,y,1,1,blue)}
   last=[x,y]
  }
  last=null
  for(let i=0;i<=14;i++){
   const q=i/14,x=round(291+30*q),y=round(116-5*q-5*q*q)
   if(last)line(...last,x,y,red,1)
   if(i%5===3)box(x-1,y-2,3,2,red)
   last=[x,y]
  }
  // L for low, on a scrap of clear paper.
  box(282,113,7,9,paper);box(284,115,1,5,red);box(284,119,3,1,red)
}
// The rest of the blanket, seen between the tubes of the guard rail. The
 // stripes line up with the hem, then lean back over the mattress.
 function blanket(g,dark){
  const {box,dot,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  g.save();g.beginPath()
  for(const a of [[1046,166,68,16],[1046,188,68,20],[1119,150,106,58]])g.rect(...a)
  g.clip()
  const ink='#281621',edge=[1060,206,1058,199,1058,190,1060,181,1065,173,1074,167,1088,164,1112,163,1148,163,1156,159,1202,159,1213,163,1221,169,1224,178,1224,205,1196,207,1090,207]
  p(ink,...edge.map((v,i)=>i%2?v+(v<185?-1:1):v+(v<1100?-1:v>1200?1:0)))
  g.beginPath()
  for(let i=0;i<edge.length;i+=2)g.lineTo(edge[i],edge[i+1])
  g.clip()
  box(1057,157,169,52,'#ad3724')
  p('#d4482b',1057,157,1226,157,1226,176,1204,173,1180,177,1150,174,1121,177,1090,174,1057,181)
  p('#ec5229',1070,170,1086,166,1112,165,1146,166,1160,168,1140,171,1114,169,1094,172)
  // The side drops away from the light, with two shallow creases.
  p('#8b2825',1057,193,1090,190,1118,193,1152,190,1184,194,1226,189,1226,209,1057,209)
  p('#7a2324',1128,178,1132,177,1129,192,1123,206,1118,206,1124,193)
  p('#7a2324',1206,166,1211,168,1210,184,1214,206,1208,206,1205,186)
  for(let x=1057;x<1226;x++)for(let y=158;y<208;y++){
   const lean=y<181?round((181-y)**1.5*.085):0
   const i=((x-1139-lean)%11+11)%11
   if(i<3)box(x,y,1,1,'#3f142478')
   if(i===4)box(x,y,1,1,y<181?'#ffbe6cc4':'#e39a5796')
  }
  for(let x=1057;x<1226;x++){
   const sag=round(1.5*sin(x*.07))
   for(const [y,h] of [[168,2],[178,4],[192,4]])box(x,y+sag,1,h,'#3f142466')
   for(const y of [173,186,200])box(x,y+sag,1,1,'#ffb565a8')
  }
  box(1057,203,169,5,'#2a102285')
  // After dark the lamp only reaches the pillow end.
  if(dark)for(let x=1057;x<1168;x+=8)box(x,150,8,58,'#0f1238'+Math.round(118*(1168-x)/111).toString(16).padStart(2,'0'))
  g.restore()
 }
 // The tripod sits on a dry floor. Keep the cupboard feet, sill and
 // ladder, then lay the new boards underneath the survey ring.
 function boards(g,dark){
  const {box,dot,line,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  g.save()
  g.beginPath()
  for(const [x,y] of [[0,385],[157,385],[157,387],[434,387],[434,365],[1015,365],[1015,384],[1280,384],[1280,720],[0,720]])g.lineTo(x,y)
  g.closePath();g.clip()
  const tones=dark?['#372135','#392337','#382538','#372336','#352136']:['#a25231','#995033','#ab5d39','#9b4c2e','#a35432']
  const seam=dark?'#190f21':'#532630',edge=dark?'#814938':'#ed9d56'
  box(0,365,1280,355,seam)
  let y=365
  for(let row=0;y<720;row++){
   // Widen each course toward the viewer. Stagger the scarf joints and
   // pick out only a few nicks where the ladder and brass feet rub.
   const h=round(12+.77*row)
   let x=-round(75+noise(row)*218)
   for(let i=0;x<1280;i++){
    const n=i+71*row,w=round((201+noise(n+8)*115)*(1+row*.029))
    const dx=round((x-635)*h/(1170+y-365))
    const end=x+w,dx2=round((end-635)*h/(1170+y-365))
    p(tones[Math.floor(noise(830+n)*5)],x,y,end-1,y,end+dx2-1,y+h-1,x+dx,y+h-1)
    dot(x,y,edge+'ad',w-2);dot(x+dx,y+h-2,seam+'94',w)
    line(x,y,x+dx,y+h-2,seam)
    for(let j=0;j<11;j++){
     const u=n*17+j,left=x+6+noise(u)*w*.67,v=y+2+noise(u+30)*(h-5)
     dot(left,v,j%3?'#28112630':'#ffe3832b',4+noise(u+12)*w*.24)
     if(!j)dot(left-3,v+1,'#4e192638',7+noise(u)*26)
    }
    for(const s of [-1,1]){
     const u=x+5*s+round(dx*.46),v=round(y+h*.46)
     box(u,v,2,2,seam);dot(u,v+2,edge,2)
    }
    x=end
   }
   y+=h
  }
  // The wall occludes the top few boards. Pool a little lamplight at
  // either end, leaving the window end of the floor cool after dusk.
  const shade=g.createLinearGradient(0,365,0,651)
  shade.addColorStop(0,'#281325b8');shade.addColorStop(.23,'#28132511')
  shade.addColorStop(.55,'#190c1d00');shade.addColorStop(1,'#240e2224')
  box(0,365,1280,355,shade)
  for(const x of [45,1200]){
   const lamp=g.createRadialGradient(x,413,1,x,413,216)
   lamp.addColorStop(0,dark?'#ff872d7a':'#ffb33b4d')
   lamp.addColorStop(1,'#ff873100')
   box(x-220,360,440,290,lamp)
  }
  p('#1c0d20a3',150,383,433,383,399,404,166,404)
  p('#1c0d207a',1127,383,1280,383,1280,410,1091,410)
  for(const x of [1057,1115]){
   box(x-6,380,12,11,seam);box(x-4,381,8,8,tones[2])
  }
  g.restore()
 }
 const aperture=[274,-.61,.00031,[[337,411],[422,589],[600,753]]]
 let sun
 function light(g,s,v,t,night,dawn){
  if(night||s.rain>=.86)return
  if(!sun){
   sun=document.createElement('canvas')
   sun.width=1280;sun.height=720
   const c=sun.getContext('2d')
   const {dot}=SceneRaster.pens(c)
   const [base,slope,spread,bays]=aperture
   for(let y=366;y<653;y++){
    const d=y-base*4/3,left=x=>round(x*4/3+d*(slope+(x-350)*spread))
    const fade=Math.min(1,d/18,(653-y)/156)
    for(const [a,b] of bays){
     const x=left(a),end=left(b)
     c.globalAlpha=fade*.4;dot(x,y,'#55634c',end-x)
     c.globalAlpha=fade*.5;dot(x+3,y,'#55634c',end-x-7)
     c.globalAlpha=fade;dot(x+8,y,'#55634c',end-x-17)
    }
   }
   // All three bronze feet touch the floor inside the brass circle.
   // Shadows fan very slightly in the same direction as the projected rails.
   const p=SceneRaster.shape(c)(0,0)
   c.globalCompositeOperation='destination-out';c.globalAlpha=1
   for(const [x,y] of [[859,379],[919,370],[974,379]]){
    const foot=SceneRaster.shape(c)(x,y)
    foot('#000',-12,-4,13,-4,10,5,-16,7)
    // Each leg terminates at the same projected tripod collar.
    p('#000',x-6,y-1,x+5,y,827,507,817,507)
   }
   p('#000',806,502,841,502,836,513,829,513,821,531,804,528,814,511,805,511)
   // The eyepiece, barrel and finder cast one continuous shadow.
   p('#000',752,518,766,512,769,507,782,508,787,510,835,521,840,517,876,525,873,529,892,533,889,542,876,540,872,548,781,524,776,525,763,523,761,521,753,522)
   p('#000',788,527,791,522,830,532,826,538)
   p('#000',425,371,439,371,421,406,306,478,271,465)
  }
  // Fog stays in the valley below, so it never dims them.
  // The shafts are off the boards well before the windows go dark.
  const last=1-1.6*WeatherArt.hour(s).night
  if(last<=0)return
  // Dodged on, so the boards warm up and their seams and nails stay dark.
  g.save()
  g.globalCompositeOperation='color-dodge'
  g.globalAlpha=(dawn?.8:.95)*Math.max(0,1-1.14*s.rain)*last
  g.drawImage(sun,0,0)
  g.restore()
 }
 function observatory(g,s,key){
  const dark=key==='summit-night'
  boards(g,dark);chart(g,dark);survey(g,dark);rack(g,dark);loft(g,dark)
 }
 const samples=new Float32Array(512)
 function receive(g,s,monitor,dark){
  const {box,line,oval,dot,noise}=SceneRaster.pens(g)
  const live=!!s.discover.broadcast
  const audio=monitor&&live&&!s.muted&&!s.calm&&s.volume>0
  if(audio)monitor.getFloatTimeDomainData(samples)
  for(const [x,side] of [[218,0],[254,1]]){
   let level=0
   if(audio)for(let i=0;i<256;i++)level+=samples[i+side*256]**2
   const a=Math.min(1,Math.sqrt(level/256)*6.1)
   line(x,198,x-10+20*a,188,'#72211b',1)
   oval(x,198,2,1,'#291626')
  }
  for(const [i,k] of ['cass','dipper','lyra','northlight'].entries()){
   const on=s.discover.skyNotes?.[k]
   if(on){
    const x=[340,315,327,348][i],y=[208,204,225,226][i]
    box(x-2,y,5,1,'#80ff91');box(x,y-2,1,5,'#c2fc95')
   }
  }
  if(!live)return
  for(let j=0;j<24;j++){
   const y=audio?round(samples[j*17]*8):0
   box(178+j,233+y,1,1,'#9dfd79')
  }
  if(dark)for(let j=0;j<16;j++)dot(291+noise(j)*48,387+j*3,'#ff683536',6+noise(j+46)*31)
 }
 RoomArt.add('summit',{paint:observatory,animate:light,aperture,receive})
})()
