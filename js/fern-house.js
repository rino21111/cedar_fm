/* The little sliding door at the end of the pool. Work on the shore's
   1280 x 720 grid so the roof, threshold and stone footings meet. */
window.FernHouse=(()=>{
 'use strict'
 const {sin,round,abs,min,max}=Math
 const ink='#231925',dark='#401f1e',end='#693324',wood='#925032',honey='#cc7539',amber='#f6a64c',sun='#ffda83'
 const wall=x=>round(208-.102*(x-980))
 const base=x=>round(465+.078*(x-980))
 const eave=x=>round(231-.151*(x-869))
 const green=['#102831','#103b39','#22503a','#44632f','#78932e','#b3be3a','#ffdf66']
 function frame(g,shaded){
  const pen=SceneRaster.shape(g)
  const {box,dot,line,noise,oval}=SceneRaster.pens(g)
  const p=pen(0,0)
  function bolt(x,y){
   oval(x,y,2,2,ink);box(x-1,y-1,3,3,'#836550')
   dot(x-1,y-1,sun,2);dot(x,y+1,'#423339',2)
  }
  // Each length of trim has a sun edge, a return and two short
  // checks following the grain. The boards behind it show wider grain.
  function upright(x,y,w,h){
   box(x,y,w,h,ink);box(x+1,y+1,w-3,h-2,end)
   box(x+2,y+3,w-6,h-7,wood);box(x+2,y+3,2,h-5,honey)
   box(x+3,y+h*.26,1,h*.19,amber)
   box(x+w-5,y+h*.16,1,h*.29,'#5a261d')
   box(x+5,y+h*.58,1,h*.18,dark)
   box(x+6,y+h*.52,1,h*.16,honey)
   for(const v of [y+10,y+h-12])bolt(x+w*.49,v)
  }
  // A few unequal fans of paired leaves grow out of each shaded bed.
  function spray(x,y,w,h,k){
   const f=pen(x,y,w/25,h/23)
   f(green[0],-23,-6,-18,-7,-20,-14,-7,-8,-9,-21,0,-13,6,-23,9,-11,18,-16,17,-9,24,-8,16,-3,20,1,10,4,4,1,-2,6,-13,4)
   f(green[k-2],-22,-6,-12,-4,-18,-13,-5,-6,-7,-18,0,-10,5,-20,7,-7,16,-14,13,-5,22,-7,13,0,6,-2,11,2,1,0,-8,3,-6,0,-12,3)
   f(green[k-1],-20,-6,-11,-5,-6,-2,-12,-2,-16,-4)
   f(green[k],-19,-12,-10,-10,-3,-4,-12,-8)
   f(green[k],-8,-20,-1,-14,1,-7,-5,-13)
   f(green[k-1],1,-5,4,-17,6,-20,6,-11)
   f(green[k],8,-7,12,-13,17,-15,11,-9)
   f(green[k-1],10,-4,17,-7,23,-6,17,-5)
  }
  // Dark floor under the eaves with a slice of the long reading bench.
  function room(){
   box(1090,192,190,310,ink)
   for(let i=0;i<7;i++){
    const x=1096+17*i
    box(x,221,16,227,i%3?'#301d20':'#382120')
    box(x+2,232,1,218,'#442226')
   }
   box(1097,222,114,84,'#130f1e66')
   box(1097,306,114,13,'#130f1e44')
   box(1097,359,116,6,'#201423')
   dot(1101,360,'#6c3830',85)
   // A view of the lamp shelf inside the tea room. Its metal bail
   // and wire cage stay in silhouette when the lamp is burning.
   box(1108,311,49,8,'#1b1420');box(1108,311,48,3,end)
   dot(1109,311,'#8a4328',47)
   p(dark,1110,319,1121,319,1110,331)
   p(end,1144,318,1153,318,1144,326)
   oval(1126,287,7,8,'#140f1b');oval(1126,287,6,7,'#362121')
   oval(1126,300,10,11,ink)
   box(1118,290,17,20,'#744127')
   box(1120,290,13,15,'#211523')
   box(1121,292,11,13,'#ae7536')
   box(1123,292,4,8,'#cda15d')
   box(1119,306,15,5,dark);dot(1120,307,'#9e653b',13)
   box(1119,286,15,6,'#241924')
   box(1121,284,10,4,end);dot(1120,289,honey,12)
   box(1117,293,1,9,honey)
   for(let i=0;i<3;i++){
    const h=[22,25,20][i],x=1139+5*i
    box(x,311-h,4,h,['#4d4734','#804128','#2a4440'][i])
    dot(x,315-h,'#bb7d46',4);dot(x,308,'#b1753b',4)
   }
   // Seat box, plinth and cushion seam.
   p('#160f1b',1101,352,1196,373,1196,458,1101,450)
   p('#623024',1103,390,1195,397,1195,445,1103,441)
   for(let i=0;i<4;i++){
    const y=404+10*i
    line(1103,y,1198,y+6,'#3e1c20',2)
    line(1103,y+2,1198,y+8,'#8a4224')
   }
   p('#8a552c',1102,362,1190,370,1191,394,1101,385)
   p('#44472c',1102,366,1190,375,1192,399,1103,391)
   line(1102,369,1195,378,'#8a7c36',2)
   line(1102,391,1196,399,dark,2)
   // Blue cushion nestled into the corner and a blanket over the seat.
   p('#141d25',1145,366,1150,340,1147,331,1177,334,1199,327,1199,373)
   p('#164144',1150,363,1154,341,1150,334,1167,338,1196,333,1198,370)
   p('#33625a',1153,335,1165,339,1192,334,1183,339,1169,341,1161,340,1168,355)
   p('#7a2922',1131,368,1147,359,1168,356,1176,362,1191,373,1187,418,1172,416,1169,429,1147,424,1146,387)
   p('#ab3c22',1136,368,1156,362,1169,359,1187,375,1177,412,1176,378,1165,404,1167,425,1148,422,1150,385)
   p('#eb7029',1137,368,1151,366,1167,360,1157,366,1175,374,1157,372,1161,385,1147,375)
   for(let i=0;i<5;i++){
    const x=1150+i*7
    line(x,379,x-1,417-i,'#782722',2)
    line(x+2,386,x+1,409-i,'#d45720')
    line(x,424-i*2,x+1,431-i*2,'#cd5c29',2)
   }
   // Worn books. The back edge recedes towards the window.
   for(let i=0;i<2;i++){
    const x=1111+i*3,y=377-i*10
    box(x,y,38,11,'#18131e');box(x+1,y+2,35,7,'#79513a')
    box(x+2,y+2,27,5,'#c99a64');dot(x+3,y+5,'#816847',23)
    box(x+28,y+1,9,8,i?'#925130':'#22524f')
    box(x+31,y+1,1,7,amber)
    p(i?'#af5b31':'#396055',x,y,x+8,y-4,x+41,y-4,x+37,y+1)
   }
   p('#854125',1095,446,1204,453,1204,504,1090,471)
   for(let i=0;i<4;i++)line(1100,446+i*10,1196,452+i*11,dark)
   p('#f497404c',1101,456,1132,455,1176,469,1198,482,1102,475)
   box(1100,226,102,245,'#1c101e36')
  }
  function shutter(){
   room()
   // The track and sliding panel follow the rake of the wall. The
   // recessed pull clears the fixed leaf when the door opens.
   line(1089,base(1089)-3,1279,base(1279)-3,dark,9)
   line(1094,base(1094),1279,base(1279),amber,3)
   line(1094,base(1094)+3,1279,base(1279)+3,ink,2)
   upright(1089,wall(1089),14,base(1089)-wall(1089))
   box(1103,218,6,254,'#381d1b');box(1104,218,1,254,'#884023')
   box(1109,222,3,248,'#150e1eaa')
   const x0=1185
   // Reflection in the glass, in cool shade.
   g.save()
   g.beginPath();g.rect(1197,215,86,213);g.clip()
   box(1195,214,86,214,'#152837')
   for(let i=0;i<7;i++){
    const x=1185+i*17
    line(x,216,x+24,391,i%3?'#213f3e':'#35524c',7)
    line(x,263,x-12,227,'#162832',3)
   }
   for(let i=0;i<29;i++)spray(1198+noise(i)*97,203+noise(i+12)*223,15+noise(i)*18,17+noise(i+6)*14,3+(i%5===0))
   box(1195,208,86,224,'#0b1e3497')
   p('#a4efef2b',1183,273,1232,219,1260,215,1197,289)
   p('#b7e7ff24',1204,328,1279,238,1282,248,1217,317)
   p('#acc3c918',1247,416,1268,382,1282,428,1219,426)
   g.restore()
   for(let x=x0;x<1280;x++){
    const y=base(x),top=wall(x)
    box(x,top,1,25,ink);box(x,top+5,1,17,wood)
    box(x,top+22,1,1,honey)
    box(x,y-62,1,62,ink)
    box(x,y-59,1,56,'#36615a')
    box(x,y-58,1,3,'#64917a')
    box(x,y-50,1,37,x%17===0?'#19353a':x%17<4?'#376d64':'#265655')
    box(x,y-12,1,1,'#143539')
    box(x,y-11,1,2,'#638c73')
    if(x%21<3)box(x,y-31+round(sin(x/5)*11),1,2+round(4*noise(x)),'#986340')
    if(x%22<6)dot(x,y-13,'#9b8052')
    box(x,y-4,1,3,'#26363a')
   }
   box(1200,212,4,208,'#183238');box(1203,215,1,202,'#698478')
   upright(x0,wall(x0)+7,16,base(x0)-wall(x0)-8)
   box(1186,225,12,251,'#31594e')
   box(1187,266,2,208,'#58816a')
   box(1197,242,1,229,'#183e40')
   for(let y=300;y<460;y+=30)box(1188,y,1,12,'#d47b3e')
   box(1187,332,10,35,ink);box(1188,333,8,33,'#ae7a42')
   box(1189,336,6,27,ink);box(1190,339,2,20,'#4c3640')
   dot(1189,334,sun,5);dot(1191,364,sun,2)
   for(let x=1082;x<1280;x++){
    const y=wall(x)
    box(x,y-5,1,22,ink);box(x,y-3,1,13,end)
    box(x,y+9,1,1,honey);box(x,y+12,1,3,'#7c5a41')
   }
  }
  function wallBoards(){
   const tones=['#80412a','#904c2d','#9a4f2e','#87452a','#aa5528']
   box(979,201,119,269,ink)
   const light=SceneRaster.dapple(noise)
   for(let i=0;i<7;i++){
    const x=980+16*i
    box(x,202,15,267,tones[(i*7)%5]);box(x+2,204,1,255,'#ba662d')
    box(x+13,204,2,263,end)
    for(let j=0;j<12;j++){
     const a=x+2+12*noise(i*71+j),b=224+213*noise(j*36+i)
     box(a,b,1,7+15*noise(j*11+i),j%2?'#49202386':'#e69e544c')
    }
    for(const y of [246,379,434])dot(x+7,y,dark,2)
   }
   if(!shaded)for(let y=239;y<462;y++){
    for(let x=980;x<1090;x++){
     if(x%16===3)continue
     const a=x-980+(y-350)*.51
     const f=light((a+11)/19,y/16)+.24*light(a/4,y/4)
     const t=f-max(0,abs(a-50)-46)*.009-max(0,abs(y-337)-42)*.005
     if(t>.03)dot(x,y,t>.23?'#ffbd54b3':t>.13?'#ff962aa8':'#e5813177')
    }
   }
   upright(977,207,18,253)
   shutter()
   box(978,base(978)-8,111,14,end)
   line(979,454,1089,464,honey,2)
   for(let x=979;x<1280;x++){
    const h=eave(x)
    box(x,h+9,1,33,'#23101ac6');box(x,h+42,1,11,'#33152079')
    box(x,h+53,1,7,'#3315204c')
   }
   upright(927,236,20,208)
   p(ink,924,243,926,233,985,223,986,237,945,293,937,292,939,254)
   p(end,937,281,972,232,981,233,943,289)
   line(941,282,975,235,honey,2);line(944,287,978,238,dark,2)
   bolt(945,282);bolt(968,247)
   box(928,239,18,22,'#25132799');box(929,262,1,71,amber)
   box(931,316,2,7,sun);box(933,334,2,14,amber)
  }
  function roof(){
   // Joist tails under the overhang. The end grain faces forward
   // behind the drip edge. Shorter struts repeat towards the lake.
   for(let x=876;x<1280;x++){
    const y=eave(x)
    box(x,y,1,round(17+(x-876)*.031),ink)
    box(x,y+8,1,5,'#331922')
   }
   for(let i=0;i<10;i++){
    const x=884+32*i+round(i*i*1.1),y=eave(x)+10,w=11+i*.58
    p('#231722',x,y,x+69,y-10,x+73,y+1,x+w,y+14+i,x,y+15+i)
    p('#582a22',x+5,y+2,x+45,y-5,x+47,y-1,x+w,y+11+i)
    box(x+1,y,w-2,13+i,end)
    box(x+3,y+1,w-6,10+i,'#8b4d2b');bolt(x+6,y+7)
    line(x+2,y+12+i,x+w-2,y+11+i,honey)
   }
   // Split shingles in overlapping courses. Align each break with
   // the slope, then cover the courses at the back with a moss cap.
   const top=x=>round(228-.307*(x-869))
   for(let x=869;x<1280;x++){
    const y=eave(x),h=y-top(x)
    box(x,top(x),1,h+14,ink)
    box(x,y+4,1,8,end);box(x,y+5,1,3,wood)
    box(x,y+3,1,1,amber);box(x,y+1,1,1,honey)
    for(let j=1;j<=h;j++){
     const row=Math.floor((j-1)/12),v=(j-1)%12
     const u=x-j*1.17+row*18
     const i=Math.floor(u/42),k=(5*i+row*2)%7
     const c=['#a3552c','#944628','#c16c35','#a65c35','#b2562c','#90462a','#be642b'][k]
     const grain=(u+i*7)%29
     dot(x,y-j,v===0?dark:v===1?amber:v===2?honey:u%42<2?end:grain<2?'#82432a':grain<4&&v<9?honey:c)
    }
    if(x%43<2)box(x,y+6,1,5,dark)
    if(x%81<21)dot(x,y+9,'#6b3728')
   }
   // A scalloped moss edge under the taller plants. Sun catches
   // irregular ridges of the cushions and a few hanging tendrils.
   const pad=SceneRaster.dapple(noise)
   for(let x=870;x<1280;x++){
    const y=top(x),h=eave(x)-y
    const crown=round(h*(.4+.19*sin(.049*x)+.15*sin(.093*x))+pad(x/8,2)*14)
    const edge=min(h+1,crown)
    for(let i=-5;i<edge;i++){
     const a=x+i*.7
     const n=pad(a/12,i/7)+.32*pad(a/3,i/2.8)
     if(i<0&&n-i*.09>.38)continue
     const tone=round(3.4+4*n-i*.02)
     const k=i>=edge-2?2:i<0?5:max(2,min(5,tone))
     dot(x,y+i,green[k])
    }
   }
   for(let i=0;i<40;i++){
    const x=886+10*i+round(6*sin(i)),y=top(x)
    const h=round(3+noise(38+i)*5)
    spray(x,y+3,11+6*noise(i*17),h,i%3?4:5)
    if(i%5===3)spray(x-3,y+4,14,h+6,i%2?6:5)
   }
   for(const [x,w,d] of [[910,35,6],[977,30,12],[1033,24,22],[1082,21,9],[1151,57,14],[1263,42,8]]){
    for(let j=-w;j<=w;j++){
     const u=x+j,y=eave(u)
     const h=round((1-abs(j)/w)*d*noise(j+143)+sin(j*.55))
     box(u,y-9,1,h+9,green[2])
     box(u,y-7,1,6+h*.74,green[3])
     box(u,y-6,1,5+h*.52,green[4])
     box(u,y-6,1,3+h*.25,green[j%9>5?6:5])
    }
   }
   for(const [x,y,k] of [[990,196,6],[1005,193,5],[1136,157,4],[1161,145,5],[1148,154,6],[1182,139,4]]){
    spray(x,y,24,14,k);spray(x+6,y-7,17,22,k-1)
   }
  }
  // The boards in each tread share the sill's rake. The exposed
  // edge widens slightly toward the path, with legs below both ends.
  function stairs(){
   oval(1077,550,120,19,'#36162684')
   // Separate tapered strokes along the ends of both stringers.
   p('#281a2789',944,536,978,526,1104,540,1012,555,990,551)
   p('#362027ac',969,557,1098,561,1136,555,1142,564,1091,576,1038,572)
   oval(1132,561,71,13,'#32132182')
   p('#261923',976,495,1087,469,1279,484,1279,522,1158,535,1120,558,980,548)
   upright(978,476,16,53)
   p('#372024',977,511,1011,504,1043,513,1153,516,1153,548,979,539)
   upright(1000,497,21,54)
   upright(1135,501,19,62)
   upright(1078,489,18,44)
   upright(986,536,17,24)
   upright(1091,550,21,21)
   // Left of the top step the base supports the little stump table.
   function step(x0,y0,width,len,depth,n){
    const dx=round(len*.4)
    for(let i=0;i<=depth;i++){
     const f=i/depth,x=x0-round(f*len),y=y0+i,w=width+round(f*dx)
     const a=round(y+.086*w),row=Math.floor(i*n/(depth+1))
     const joint=i>0&&row!==Math.floor((i-1)*n/(depth+1))
     const board=['#94532f','#a95d33','#985d3b','#ac683d'][row]
     line(x,y,x+w,a,joint?dark:board,2)
     if(joint)line(x,y+1,x+w,a+1,honey)
     if(i%3===0){
      const u=13+noise(i)*59
      line(x+u,y+u*.086,x+u+38,y+(u+38)*.086,i%2?'#733328':'#c37440')
     }
     for(const [u,size] of [[47-57*f,27],[107-43*f,32],[154-58*f,11]]){
      const b=max(0,u+3*sin(i*.64+size))
      if(u+size<0||u>w)continue
      const end=min(w,u+size+4*sin(i+size))
      line(x+b,y+b*.086,x+end,y+end*.086,joint?'#82351d':i%7===0?sun:amber)
      if(!joint&&i%3>0)dot(x+b+4,y+(b+4)*.086,sun,4+noise(i)*5)
     }
     dot(x,y,dark)
     dot(x+w,a,dark)
    }
    const x=x0-len,y=y0+depth,w=width+dx
    for(let u=0;u<=w;u++){
     const v=y+u*.086
     box(x+u,v,1,14,ink);box(x+u,v+1,1,10,wood)
     dot(x+u,v+1,honey)
     if(u%49<31)dot(x+u,v+2,amber)
     if(u%37<14)dot(x+u,v+7,end)
     if(u%26<17)dot(x+u,v+10,end)
     if(u>96&&u<121||u<15)box(x+u,v+1,1,9,'#feb4527f')
    }
    p(dark,x+w+1,y+.086*w,x0+width,y0+.086*width,x0+width,y0+10+.086*width,x+w+1,y+14+.086*w)
    line(x+w,y+.086*w,x0+width,y0+.086*width,honey)
    for(const u of [7,w-8])bolt(x+u,y+u*.086+6)
    for(const u of [17,w-18])for(let i=0;i<n;i++){
     const a=x0-len*(i+.45)/n+u
     const b=y0+depth*(i+.45)/n+u*.086
     dot(a,b,dark,3);dot(a,b+1,sun,2)
    }
   }
   // The landing continues beneath the table on the left.
   p(ink,985,469,1011,462,1089,469,1118,502,995,497,982,482)
   p(wood,983,477,1012,465,1083,470,1071,493,990,493)
   p(end,983,477,1041,482,1014,497,983,493)
   line(983,477,1041,482,amber)
   line(985,481,1011,483,honey,2)
   bolt(989,485)
   line(996,471,1035,476,honey,2)
   step(1072,469,196,77,24,3)
   step(1012,521,135,42,18,2)
   // The side stringer catches the tread under the overhang.
   p(dark,1119,550,1141,542,1141,554,1118,565)
   line(1119,551,1140,542,wood,2)
   bolt(1132,550)
   // Parallel rail and the polished crown of the threshold.
   line(1090,472,1279,487,ink,2)
   line(1091,474,1279,489,'#ce9053')
   line(1108,475,1175,480,'#ffde8a')
  }
  function logs(){
   function log(x,y,w,h,r){
    const a=pen(x,y,r/18,r/18)
    p(ink,x-8,y-r,x+w,y-h-r,x+w+14,y-h+r,x+6,y+r)
    for(let i=1;i<2*r;i++){
     const v=i-r
     const k=i%11
     line(x,y+v,x+w,y+v-h,i<5?amber:i<r?k===0?end:k<5?honey:wood:k<4?dark:end)
    }
    for(let i=0;i<23;i++){
     const t=.78*noise(i+9),dy=(r-3)*(2*noise(i+2)-1)-h*t
     const len=.04+.18*noise(i+21)
     line(x+w*t,y+dy,x+w*(t+len),y+dy-h*len,i%3?dark:honey)
     if(i%3===1)line(x+w*t+1,y+dy+2,x+w*(t+len)+2,y+dy+1-h*len,honey)
    }
    for(let i=0;i<11;i++){
     const u=round(x+22+noise(i+29)*48)
     const top=round(y-r-h*(u-x)/w)
     oval(u,top,7,4,green[2])
     oval(u+1,top-1,6,3,green[3])
     dot(u,top-4,green[i%3===0?5:4],3+i%5)
    }
    for(const [u,v] of [[29,2],[62,7],[81,-5]]){
     const z=round(y+v-u*h/w)
     line(x+u-9,z+5,x+u+4,z-5,dark,3)
     line(x+u-17,z+10,x+u-2,z+5,honey)
     line(x+u+2,z-4,x+u+14,z-8,honey)
     dot(x+u,z,amber,4)
    }
    for(const [d,r0,k] of [[-1,18,ink],[0,17,'#9c552d'],[-2,15,'#e9a14d'],[-2,10,'#c57533'],[-2,8,'#e49141'],[-1,4,'#c37235']]){
     oval(x+d,y,r*r0/23,r*r0/18,k)
    }
    a('#6d3428',-12,-9,-3,-7,3,-2,-2,-4,-5,-4)
    a('#99502c',-12,6,-7,4,-6,2,-2,3,-9,7)
    a('#ffba61',4,-13,8,-9,10,-2,8,-4)
    a('#b96d40',-7,12,-9,8,-4,10,2,10)
    a('#6d3428',6,5,8,12,6,16)
    a(sun,-12,-8,-10,-15,2,-17,5,-14,-3,-14)
   }
   oval(900,513,67,15,'#41172782')
   log(854,508,128,51,19)
   oval(1238,593,71,19,'#4515278e')
   log(1209,591,98,43,22)
  }
  function table(){
   oval(1059,486,43,9,'#210f1eb3')
   oval(1053,487,31,6,ink)
   for(let x=-26;x<=26;x++){
    const z=x+1053
    const h=round(5+sin(x*.58)*3)
    const k=sin(x*.73)+.4*sin(x*.41)
    box(z,443,1,40+h,k<-.72?dark:k<.07?end:k<.62?wood:honey)
    if(x%11===0)box(z,444,1,33,dark)
    if(k>.86)box(z,454,1,17,amber)
   }
   for(let i=0;i<14;i++){
    const x=1029+round(44*noise(i+1)),y=448+round(noise(i+40)*23)
    const r=2+round(4*noise(i+2))
    p(i%3?end:honey,x,y,x+r,y+5,x+r,y+16,x+r-1,y+12,x,y+18,x+1,y+4)
    box(x,y,1,8,i%3?dark:amber)
   }
   p(dark,1028,461,1033,477,1033,486,1022,488,1026,477)
   p(end,1074,469,1079,456,1080,478,1086,489,1076,487)
   oval(1053,442,27,6,dark);oval(1053,441,25,5,amber)
   oval(1053,441,20,4,'#d2803c')
   oval(1055,441,14,3,'#77422b')
   // Enamel mug with a finger loop, dark lip and a little tea.
   oval(1067,427,8,8,ink);oval(1067,427,7,7,'#fbdeae')
   oval(1067,427,4,5,end)
   oval(1052,438,12,4,ink)
   box(1039,418,26,20,ink);box(1040,419,24,18,'#897670')
   oval(1052,437,11,3,'#d6baa0');box(1041,419,20,18,'#e8cfa6')
   box(1041,421,11,15,'#fff0c5')
   box(1044,422,3,13,'#fffdea')
   oval(1052,418,13,3,ink);oval(1052,418,11,2,'#efa757')
   oval(1053,419,10,1,'#653421');dot(1046,419,'#fff4bf',5)
   dot(1043,415,'#fff9e2',10)
   box(1056,424,1,10,'#3b6555')
   for(let j=0;j<3;j++)dot(1055-j,426+j*2,'#3b6555',j*2+3)
  }
  function boot(x,y,lit){
   const a=pen(x,y)
   const rim=lit?'#95a365':'#75825b',face=lit?'#466251':'#31473c'
   oval(x+14,y+60,31,8,'#34122380')
   a(ink,5,2,33,-2,34,4,30,9,25,41,27,59,10,63,6,61,-5,65,-24,61,-25,53,-20,48,-6,45,4,36,7,16)
   a('#1c3434',8,3,32,3,26,29,23,40,25,55,6,59,-4,62,-23,57,-21,52,-4,46,6,37)
   a(face,10,4,29,4,23,11,19,35,21,39,14,49,9,57,-7,60,-22,56,-17,51,-2,45,8,35)
   a(rim,9,7,16,8,12,17,11,33,16,36,9,38,8,31)
   a(rim,-21,55,-16,50,-7,49,-4,51,-13,51,-19,56)
   a('#233738',-3,48,6,42,18,40,9,44,6,48)
   a('#74412e',-23,56,-9,58,-1,57,9,58,23,52,24,57,10,61,4,59,-6,63,-22,59)
   a('#de8947',-22,56,-14,58,-4,59,-10,60,-19,59)
   oval(x+19,y+1,15,5,ink);oval(x+19,y+1,14,4,rim)
   oval(x+19,y,12,3,'#201822');dot(x+9,y-2,sun,7)
   line(x+28,y+8,x+25,y+30,'#152928')
   box(x+23,y+12,6,4,'#b47143');dot(x+23,y+12,amber,4)
   dot(x-17,y+51,sun,4)
   for(let i=0;i<6;i++)dot(x-21+noise(i*14)*14,y+55+noise(i*7)*3,wood,2)
  }
  function garden(){
   // A dark continuous bed behind the ferns. Broken facets show where
   // wet stones catch the light at the edge of the path.
   p(green[0],870,496,900,451,925,427,937,414,945,386,964,391,978,368,1007,384,1012,403,1025,412,1027,459,1011,471,991,494,979,538,886,530)
   p(green[1],1206,501,1244,489,1280,482,1280,572,1214,582,1188,565,1169,523)
   for(let i=0;i<33;i++){
    const x=round(i>21?1174+101*noise(i+4):884+noise(i+4)*112)
    const y=round(i>21?526+42*noise(i+11):511+22*noise(i+11))
    const a=pen(x,y,.5+.47*noise(i+1),.58+.4*noise(i))
    a('#282431',-22,0,-15,-14,-3,-18,11,-17,19,-11,24,0,13,4,-4,5)
    a('#5e5144',-19,-2,-13,-13,-3,-16,11,-15,18,-10,21,0,-3,3)
    a('#907456',-18,-2,-12,-12,-2,-15,9,-14,4,-5,-4,-7,-8,-3)
    a(i%3===0?'#e5b161':green[4],-14,-8,-9,-14,5,-15,4,-13,-6,-11)
   }
   for(let i=0;i<39;i++){
    const x=round(902+102*noise(i+61))
    const y=round(406+98*noise(i+16)+max(0,951-x)*.8)
    spray(x,y,25,21,i%3===0?5:3)
   }
   for(const [x,y,w,h,k] of [[965,404,25,18,4],[982,395,22,32,4],[991,402,26,19,5],[1009,413,16,18,3],[935,432,25,18,4],[918,439,19,27,5],[955,478,18,17,4],[956,505,31,26,5],[928,522,22,20,4],[903,525,17,12,5],[1183,513,30,16,3],[1245,539,42,32,5]])spray(x,y,w,h,k)
   for(let i=0;i<15;i++)spray(1191+90*noise(i+13),500+noise(i)*50,27,19,i%3?4:5)
  }
  wallBoards()
  roof()
  garden()
  logs()
  for(const [x,y,w,h] of [[1009,445,19,22],[1004,457,20,19],[977,472,26,36],[995,468,25,38],[969,463,21,26],[958,479,18,16],[982,456,26,19],[959,516,19,17],[896,528,21,19],[1237,563,31,15]])spray(x,y,w,h,x%2===0?4:5)
  stairs()
  table()
  boot(1144,515,false)
  boot(1163,521,true)
 }
 // A fan on the sod roof and two clumps at the foot of the steps.
 // Only the fronds flex in a breeze. The mug stays on its stump.
 const herbs=[
  [94,67,30,12,65,9,14,1],[97,94,59,70,19,9,14,3],[97,90,26,153,23,9,15,2],
  [92,33,39,28,108,9,15,3],[103,118,47,202,75,10,14,1],
  [90,78,22,48,47,9,13,2],[97,123,78,145,105,7,12,0]
 ]
 let bed,roofBed
 function animate(g,s,t,night){
  g.save();g.imageSmoothingEnabled=false
  bed??=LakeFerns.stand(herbs)
  const leaves=LakeFerns.render(bed,s,t,night)
  g.drawImage(leaves,884,369,157,88)
  g.drawImage(leaves,1196,453,155,82)
  roofBed??=LakeFerns.stand(herbs.slice(0,5),3.7)
  const tips=LakeFerns.render(roofBed,s,t,night)
  g.save();g.scale(-1,1)
  g.drawImage(tips,-1003,443,153,83)
  g.drawImage(tips,-1205,95,105,58)
  g.restore()
  const {dot,box,oval}=SceneRaster.pens(g)
  const u=s.calm?0:t
  if(s.lamps?.fern!==false){
   const glow=g.createRadialGradient(1126,298,0,1126,298,67)
   const a=night?.68:.26
   glow.addColorStop(0,'#ffab35');glow.addColorStop(.4,'#ff892150');glow.addColorStop(1,'#ff772900')
   g.globalAlpha=a*(.95+.045*sin(u*5)+.03*sin(u*8))
   box(1058,230,136,136,glow)
   g.globalAlpha=1
   oval(1126,299,4,6,'#fa9329')
   oval(1126,300,3,4,'#ffd455')
   box(1125,298+round(sin(u*6)),3,5,'#fff4bb')
   dot(1121,305,'#fd9b33',11)
  }
  // Steam thins as the air above the cup carries it into the shade.
  for(let j=0;j<2;j++){
   for(let i=0;i<22;i++){
    const x=1048+8*j+round((1+.14*i)*sin(i*.38-u*2+j*3))
    g.globalAlpha=(1-i/22)*(.24+.13*sin(i*.18-u*2+j*3))
    dot(x,414-i,'#fff6c7',2)
   }
  }
  if(s.rain>.14&&!s.calm){
   for(const x of [911,976,1033,1144,1262]){
    const f=(t*(.6+x%7*.04)+x*.81)%1,y=eave(x)+14
    g.globalAlpha=s.rain*(1-f)
    box(x,y+round(230*f*f),1,3+7*f,'#cdf5ff')
   }
  }
  g.restore()
 }
 return {paint:frame,animate}
})()
