/* A glimpse of the lake through the old growth. Draw at 4/3 scale like
   the shore. Inlet handles the camera and the weather between the layers. */
window.TrailView=(()=>{
 'use strict'
 const {sin,cos,round,min,max,abs}=Math
 const seq=s=>s.split(' ').map(c=>'#'+c)
 const mist=seq('175078 1b6384 23798d 378b8d 5b9c88 89ba83 a1ca89')
 const blue=seq('15385b 104c66 125967 21756f 3a8972 6da65d b2c95f')
 const cool=seq('102340 093549 0a5059 0d655e 388251 7ea43c bdcf50')
 const green=seq('0e2034 0c3641 104b47 1d6747 528934 a6bf32 ffe563')
 function sheet(w=2560,h=429){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
 }
 // The dense evergreen planes contain hundreds of thousands of small
 // horizontal spans. Accumulate just their opaque runs in a local buffer
 // and transfer once. The shared polygon brush still controls both edges.
 function runs(g){
  const {width,height}=g.canvas
  const rgba=g.createImageData(width,height)
  const pixels=new Uint32Array(rgba.data.buffer)
  const color=new Uint32Array(1),bytes=new Uint8Array(color.buffer)
  const palette=new Map()
  let ink
  return {
   set fillStyle(css){
    if(!palette.has(css)){
     const c=parseInt(css.slice(1),16)
     bytes.set([c>>16,(c>>8)&255,c&255,255])
     palette.set(css,color[0])
    }
    ink=palette.get(css)
   },
   fillRect(x,y,w){
    const l=max(0,min(x,x+w)),r=min(width,max(x,x+w))
    if(l<r&&y<height)pixels.fill(ink,y*width+l,y*width+r)
   },
   flush(){g.putImageData(rgba,0,0);return pixels}
  }
 }
 // Stamp whole runs, keeping the same stepped edges for a pine on
 // the far bank and the large, low branches that overlap the clearing.
 function brush(g){
  const pen=SceneRaster.shape(g)
  const p=pen(0,0)
  function pine(x,y,w,h,pal){
   const lean=w*.06*sin(x*.59)
   p(pal[0],x,y,x+lean+2,y+h,x+lean-2,y+h)
   for(let j=0;j<9;j++){
    const z=(j+1)/10
    for(const side of [-1,1]){
     const len=side*w*(.13+.87*z)*(.42+.12*sin(j*19+x+side))
     const a=pen(x+z*lean,y+h*z+h*.046*sin(x+39*j+side),len/30,h*(.51+.52*z)/100)
     const k=side<0?1:sin(j*1.92+x)>.15?3:2
     a(pal[0],-1,-4,12,5,19,7,30,11,26,11,28,15,17,11,16,15,9,11,5,17,-1,14)
     a(pal[k],-3,-3,2,-5,8,1,16,4,17,6,29,8,31,7,28,11,21,10,16,8,18,11,8,7,4,11,-3,7)
     a(pal[k],10,3,21,7,27,3,24,10,18,11,16,15,14,11,11,12,6,9,13,9)
     a(pal[k+1],0,-5,6,-2,7,0,16,3,22,6,30,7,20,7,11,3,12,5,4,2,2,4)
    }
   }
  }
  return {pen,p,pine}
 }
 function lake(g){
  const {ink,wash,puff,ridge}=RidgeArt(g,204)
  ink(0,0,2560,204,wash(0,135,'#187bd7','#c1eeff'))
  for(let j=0;j<38;j++){
   const x=283+j*56,y=28+sin(j*19)*18
   ink(x,y,15+sin(j*34)*12,1,'#dbf0ffae')
   if(j%4===0)ink(x-7,y+3,40,1,'#c0e7ffaa')
  }
  for(const [x,y,z] of [[721,28,1.8],[778,46,1.5],[801,56,.9],[1036,39,1.8],[1013,54,1.1],
   [1084,53,1.3],[1120,70,.8],[1468,51,1.3],[1507,22,2],[1552,37,1.9],
   [1583,51,1.35],[1532,58,1.4],[1516,54,.98],[1444,65,1],[1736,49,1.2],
   [1789,24,1.7],[1762,33,2.1],[1815,39,1.68],[1836,53,.9],[1916,68,.7]]){
   puff(x,y,z,x%3===0?1:-1)
  }
  for(let i=0;i<71;i++){
   const x=421+24*i+sin(i*24)*9,y=81+6*sin(i*.33)
   if(sin(i*.47)>.18){
    const z=.28+.14*sin(i*7)+.42*sin(i*.47)
    puff(x,y-27*z,z,x%2<1?1:-1)
    puff(x+12,y-15*z,.6*z,1)
    ink(x,y-3,36,2,'#c2dafa')
   }
   if(i%3)ink(x-8,y+6,13+9*sin(i),1,'#d9eeffad')
  }
  ridge([0,80,604,147,860,85,1020,137,1250,129,1447,103,1557,132,1696,123,1863,98,2086,141,2560,90],wash(108,165,'#4195e2','#a4ddff'))
  ridge([0,119,648,105,890,142,1050,118,1106,119,1156,107,1188,109,1215,96,1252,101,1415,149,1548,123,1690,156,1780,102,1990,140,2560,95],wash(99,166,'#1769bd','#87caff'))
  const {p}=brush(g)
  p('#428ed9',1150,137,1215,96,1252,101,1344,131,1231,113,1245,123,1208,109)
  p('#aad6ff',1176,120,1215,96,1253,102,1287,115,1257,107,1268,114,1222,101,1234,111,1211,102,1194,116,1198,110)
  p('#e9f3ff',1197,108,1214,96,1242,100,1218,99,1223,104,1211,100)
  ridge([0,120,638,137,840,168,1084,132,1273,162,1382,158,1544,167,1660,127,1858,163,1975,121,2560,146],wash(135,182,'#196eb7','#9cdcfa'),4)
  ridge([0,134,770,178,900,143,1150,182,1260,170,1430,188,1583,162,1687,174,1843,133,2125,172,2560,138],wash(148,204,'#185894','#65b2da'),6)
  ridge([0,150,760,183,1000,153,1191,198,1286,190,1440,201,1614,182,1724,192,1835,166,1938,195,2560,131],wash(161,204,'#134b80','#338ac1'),8)
  for(let i=0;i<19;i++)ink(523+i*83,167+17*sin(i*41),45+28*sin(i*3),1,'#d1f4ff73')
  // A distant view shows the upper part of the water column. Continue
  // the outer reaches beyond the panorama for narrow phone screens.
  const water=sheet(1280,390)
  water.fillStyle='#287eba';water.fillRect(0,160,1280,16)
  BeachShore.offshore(water,null)
  // Break the distant ridge into progressively fainter slices. Its
  // silhouette follows the skyline through the full camera travel.
  water.imageSmoothingEnabled=false
  for(let j=0;j<56;j+=2){
   const drift=round(sin(j*3.5)*(4+j*.16))
   water.globalAlpha=(1-j/56)*(.33+.11*cos(j*7.3))
   water.drawImage(g.canvas,640+drift,203-j,1280,1,0,161+j,1280,1+(j%3>0))
  }
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(water.canvas,0,160,1280,225,640,204,1280,225)
  g.scale(-1,1)
  g.drawImage(water.canvas,0,160,640,225,-640,204,640,225)
  g.drawImage(water.canvas,640,160,640,225,-2560,204,640,225)
  g.restore()
  ink(0,204,2560,1,'#8bdcff')
 }
 function promontory(g){
  const orig=sheet(1390,320),coast=runs(orig),{pine,p,pen}=brush(coast)
  p('#155970',386,239,492,179,837,192,1146,231,1220,229,1272,239)
  for(let x=430;x<1232;x+=17){
   const h=(47+61*(1-x/1317)+sin(x*8)*21)*(x>1160?.63:1)
   pine(x,238-h,h*.64,h,blue)
  }
  for(const [x,h] of [[795,79],[858,148],[926,105],[987,62],[1076,94],[1042,77],[1127,53],[1170,68],[1215,42],[1244,26]])pine(x,239-h,h*.58,h,cool)
  for(let i=0;i<52;i++){
   const x=525+15*i+sin(i*3.72)*4
   if(i<48)spray(pen(x,231-4*cos(x),.45,.5),cool,i%3===0?5:4,i%2)
   const a=pen(x,240,.55+.26*sin(34*i),.68+.32*cos(1.7*i))
   a('#283e50',-9,-1,1,-8,12,-9,26,-5,33,0)
   a('#956551',-2,-3,3,-9,11,-9,21,-7,25,-4,28,0,9,-2)
   a('#ffd288',1,-6,5,-10,12,-10,24,-5,18,-5,15,-3,9,-7)
  }
  for(const [x,y,w] of [[905,213,27],[1022,211,47],[1061,197,33],[1075,219,29],[1128,212,31],[1144,222,23],[1164,205,23],[1182,212,25],[1203,222,18]])spray(pen(x,y,w/34,.54),green,5,x%2)
  coast.flush()
  g.drawImage(orig.canvas,0,0)
  // The point is closer than the sun path. Keep the broken reflections
  // of these particular rocks and cedars on the same moving plane.
  for(let j=0;j<80;){
   const h=j<8?1:1+round(1+sin(38*j))
   const shift=round((sin(j*4.8)+.54*cos(j*.53))*(1+j*.21))
   g.globalAlpha=(1-j/80)*(.68+.15*cos(j*11))
   g.drawImage(orig.canvas,0,239-j,1390,1,shift,240+j,1390,h)
   j+=h+(j>12&&cos(j*16)>.32?1:0)
  }
  g.fillStyle='#88defb'
  for(let i=0;i<70;i++){
   const u=round(1076+232*sin(i*6.7)),v=round(243+18*(1+sin(i*4.45)))
   g.globalAlpha=.23+.16*cos(i*3)
   g.fillRect(u,v,8+round(7*sin(i*7)),1)
  }
  g.globalAlpha=1
 }
 // Inlet owns and retires both sets of layers on the climb. Pieces painted
 // ahead wait here until it asks for them.
 let waiting={}
 function plane(key){
  const g=sheet()
  if(key==='sky'){lake(g);return g}
  if(key==='coast'){promontory(g);return g}
  const deep=key==='back',trees=runs(g),{pine}=brush(trees)
  for(let x=290,i=0;x<2290;i++){
   const gap=min(abs(x-1300)/500,1)
   const top=(deep?291:330)-gap*(deep?87:123)+sin(i*6.8)*13+cos(x*.71)*24
   const h=437-top
   pine(x,top,h*(.4+.11*sin(i*3.46)),h,deep?mist:blue)
   x+=round(h*(.16+.041*cos(i*1.9)))
  }
  trees.flush()
  return g
 }
 const planeKeys=['sky','coast','back','near']
 function planes(){
  const layers={}
  for(const key of planeKeys)layers[key]=waiting[key]||plane(key)
  waiting={}
  return layers
 }
 function ahead(){
  const key=planeKeys.find(k=>!waiting[k])
  if(key)waiting[key]=plane(key)
  return !!key
 }
 // Each limb spreads in two ranks. The hanging fans overlap below it
 // and a few shorter sprays catch the sun above the bend.
 function spray(a,pal,k,open){
  const shadow=pal[max(1,k-3)],body=pal[k-1],light=pal[k],tip=pal[k+1]
  if(open){
   a(pal[0],-3,7,5,0,21,2,28,10,34,11,39,19,33,17,34,22,30,21,31,27,27,24,21,16,20,22,17,20,15,30,9,25,7,18,4,21,-1,15,-5,14)
   a(shadow,-6,8,3,2,10,0,13,2,20,0,28,6,35,10,39,16,32,14,32,20,27,15,28,21,24,18,20,12,16,17,16,12,12,16,14,25,9,20,6,12,5,15,1,11,-5,12)
   a(body,-4,5,5,-1,12,1,20,-2,24,1,28,1,34,7,38,12,30,9,32,13,23,8,24,15,19,10,15,10,13,7,10,10,11,17,8,15,6,10,1,12,2,8,-5,9)
   a(light,-4,5,6,-1,14,0,19,-3,24,-1,33,5,35,8,26,4,29,8,23,6,19,3,14,6,11,4,8,8,5,6,-1,8)
   a(tip,7,0,18,-3,23,-2,26,1,19,0,15,3,13,1)
   a(body,17,9,20,13,19,17,17,13)
  }else{
   a(pal[0],-4,10,2,3,15,0,25,6,27,16,33,21,36,30,31,28,31,34,26,31,23,23,20,27,15,20,13,34,9,31,9,26,6,23,6,16,1,19,0,16,-6,21)
   a(shadow,-3,9,1,4,9,0,20,2,26,9,26,15,31,17,34,24,29,22,29,28,23,18,23,23,20,20,16,13,11,14,16,21,12,29,9,23,9,17,5,15,3,13,-3,18)
   a(body,-6,10,-2,5,8,0,19,1,23,5,26,17,21,14,22,19,18,15,16,10,14,15,12,12,11,22,7,16,7,11,2,13,3,9,-4,14)
   a(light,-3,6,6,-2,11,0,15,-2,21,1,24,7,18,5,17,9,13,6,9,12,8,7,1,10,3,6)
   a(tip,2,0,9,-3,14,-1,16,-3,20,0,14,2,10,1,5,4)
   a(body,24,12,30,15,33,23,29,19,27,19)
   a(light,15,8,21,12,21,16,16,12)
  }
 }
 const tips=[]
 function branch(b,x,y,len,drop,pal,light){
  const d=len/187,z=abs(d)
  const spine=b.pen(x,y,d,drop/60)
  spine('#111f2f',-5,-8,25,1,67,29,117,38,183,60,94,45,51,35,21,19,-7,15)
  spine('#532928',6,0,25,6,65,31,108,37,57,34,19,14)
  for(const [u,v,w,h] of [[-5,4,1.45,1.4],[23,15,1.63,1.2],[48,30,1.31,1.59],[88,35,1.34,1.44],[119,40,1.17,1.52],[149,51,1.2,1.3],[179,58,.88,.94]]){
   const py=y+v*drop/60
   spray(b.pen(x+u*d,py,w*d,h*z),pal,light>3?light-2:2,sin(u+y)>.1)
  }
  for(const [u,v,w,h] of [[-4,-3,.94,1.18],[14,1,1.2,1],[43,8,1.55,.95],[76,21,1.05,1.16],[103,22,1.39,1.22],[133,32,1.26,1],[161,44,1,.9]]){
   const py=y+v*drop/60+sin(u*38+y)*5
   const k=u<20?max(2,light-2):sin(x+u*13)>.1?light:max(2,light-1)
   spray(b.pen(x+u*d,py,w*d,h*z),pal,k,u%2)
   if(u===133||u===43&&y>0)tips.push([round(x+(u+21)*d),round(py+13*h*z),d>0?1:-1,k])
  }
 }
 function oldTree(b,x,w,lit){
  const a=b.pen(x,0,w,1)
  const [dark,edge,wood,grain,amber,gold,lemon]=seq('191629 331f2b 512828 76372b ae512d ec8433 ffd267')
  a(dark,-62,-1,53,-1,55,151,61,252,75,326,106,363,116,401,56,412,7,423,-119,398,-112,372,-81,334,-66,271,-55,116)
  a(edge,-51,0,44,0,49,148,56,249,71,329,94,364,113,396,53,405,29,416,-96,389,-83,358,-63,336,-46,257)
  a(wood,-30,0,39,0,35,123,44,191,49,274,63,353,57,389,29,407,3,389,-9,329,-29,344,-17,265,-23,151)
  a(grain,-7,0,33,0,29,83,40,186,37,219,44,247,51,324,31,359,14,312,9,224,-2,242,5,159)
  a(wood,-48,164,-34,123,-38,270,-59,350,-52,297)
  a(wood,48,167,53,276,65,281,70,336,61,319)
  // Torn strips of bark. Exposed pitch falls in warm, broken slivers.
  for(let j=0;j<23;j++){
   const u=-49+j*4.38+sin(21*j)*2,v=sin(j*31)*96+68
   const k=j<8?dark:j%3?edge:wood
   a(k,u,v,u+2,v+8,u+3,v+77,u+5,v+116,u+1,v+101,u+2,v+154,u-3,v+92,u,v+95)
   a(j<10?dark:wood,u,v+172,u+2,v+158,u+2,v+203,u+6,v+188,u,v+231)
  }
  const l=b.pen(x,lit,w,w>0?1:.73)
  if(w>0){
  l(amber,7,55,16,19,15,49,27,16,27,33,35,19,40,48,29,83,23,71,18,94,15,74,4,98,10,72)
  l(amber,31,81,44,56,44,117,48,110,51,143,45,138,42,153,41,122,37,136)
  l(gold,19,46,23,30,27,48,30,40,29,64,23,61,21,77)
  l(gold,30,29,40,7,40,39,37,37,33,51)
  l(gold,38,85,43,74,43,99,40,108)
  l(lemon,34,23,38,14,36,32,34,35)
  l(grain,22,43,25,53,23,77)
  l(amber,-9,104,0,87,-1,107,3,97,3,117,-4,137,-3,116)
  l(gold,-4,103,-2,96,-1,114)
  }else{
   l(amber,12,38,19,6,29,-3,35,-2,29,16,26,36,14,47)
   l(gold,22,5,26,-2,31,1,25,17,25,28,21,21)
   l(amber,-9,95,3,71,11,55,9,67,18,54,19,46,43,28,42,56,37,54,34,76,29,85,24,82,21,104,15,87,9,111,5,94,-5,114,-3,96)
   l(gold,22,51,37,33,34,52,32,44,30,59,24,65,24,75,20,68)
   l(lemon,25,55,29,47,26,65,24,61)
   l(gold,4,77,14,66,11,80,14,87,7,83,5,94)
   l(wood,27,69,27,94,22,98)
   l(amber,32,128,37,113,42,133,43,176,40,178,38,156,32,171)
   l(gold,39,129,42,143,39,155)
   l(grain,-12,107,-3,86,-7,121,-11,148)
   l(amber,13,140,16,109,21,117,21,144,13,188)
  }
  for(let j=0;j<39;j++){
   const u=round(sin(j*3.39+x)*39),v=round(169+sin(j*9.73)*113)
   a(u<0?edge:j%3===0?amber:wood,u,v,u+2,v-6,u+1,v+12,u+3,v+6,u+2,v+16)
  }
  const knot=b.pen(x-(w<0?14:29)*w,w<0?97:242,w,w<0?.83:1.27)
  knot(dark,-2,-36,2,-27,5,-21,12,-14,8,6,2,13,1,27,-5,8,-11,-9,-7,-23)
  knot(wood,-1,-26,5,-17,11,-15,7,2,1,12,-6,5,-3,-1,-1,6,6,-4,7,-14)
  knot(grain,-3,2,5,-5,2,-14,-3,-14,0,-17,6,-15,8,-7,2,4)
  // Broad root knees overlap at different depths.
  for(const [u,v,f,h] of [[-35,227,-1,170],[34,202,1,197],[1,238,-.53,187],[9,264,.43,160]]){
   const q=b.pen(x+u*w,v,w*f,h/180)
   q(dark,0,4,8,32,11,62,26,61,32,88,76,146,105,162,62,170,29,156,8,126,-11,157,-18,129,-11,85)
   q(edge,-2,25,5,55,19,66,31,103,48,127,24,122,7,98,4,123,-8,145)
   q(wood,0,40,13,67,24,71,34,115,51,122,65,150,32,136,28,124,22,119,16,88,10,91,13,108,1,91)
   q(f>0?amber:grain,2,49,14,61,29,77,33,102,24,95,31,115,19,94,17,77,12,80,9,69)
   q('#243927',-2,84,6,109,17,98,40,129,48,124,67,139,94,155,89,160,50,151,15,126,3,143,-9,142)
   q('#64812c',9,112,18,95,28,110,32,106,42,126,50,122,60,131,69,136,80,148,59,140,43,142,31,129,24,132,20,120)
   q(f>0?'#dbbd3e':'#8faa34',14,102,19,94,30,107,32,117,23,106,20,111)
   q('#a0ae34',32,124,45,126,51,122,61,130,67,136,53,131,47,135)
  }
 }
 // White birch at the bend, with dark seams around the old scars.
 function birch(b){
  const {p,pen}=b
  p('#211d28',1342,0,1348,34,1364,55,1378,109,1396,47,1393,19,1396,0,1425,0,1421,25,1419,51,1406,84,1398,138,1424,395,1457,415,1354,414,1382,388,1370,147,1341,75,1328,54,1316,11,1312,0)
  p('#886349',1316,0,1336,0,1380,123,1405,0,1417,0,1392,136,1420,393,1441,413,1369,412,1386,389,1374,129)
  p('#e3b17a',1324,0,1333,0,1345,37,1358,55,1383,128,1404,42,1402,0,1419,0,1413,55,1403,82,1390,139,1416,373,1413,402,1406,370,1404,377,1396,334,1396,303,1387,266,1385,204,1376,133)
  p('#fff2be',1408,0,1416,0,1391,141,1416,373,1407,359,1399,288,1396,292,1397,262,1388,217,1387,179,1383,150,1385,109)
  p('#ece1b8',1317,0,1329,0,1342,30,1338,23,1344,44,1357,56,1364,75,1359,69,1365,93,1352,63,1340,51,1331,27)
  p('#fff8d1',1399,0,1415,0,1417,24,1410,62,1404,73,1407,45,1401,31)
  p('#683c31',1388,100,1397,76,1398,110,1391,122)
  for(let j=0;j<16;j++){
   const y=3+j*7.5,u=round(j%2?1410-y*.16:1327+y*.39)
   const a=pen(u,y,j%3===0?-1:1,.54+.26*sin(j*4))
   a('#9e6442',-11,1,-9,-5,-5,-3,8,-6,4,0,-5,1,-9,7)
   a('#331f24',-10,1,-9,-5,-4,-6,5,-3,9,-4,4,-1,-4,-2,-6,3,-9,4)
   a('#fff4d7',-3,-6,3,-8,8,-6,3,-5)
  }
  for(let j=0;j<29;j++){
   const v=135+j*8.7+sin(j*3.71)*4,u=1385+(v-144)*.089
   const a=pen(u,v,j%3?-1:1,.58+sin(j)*.34)
   a('#482c28',-13,1,-9,-2,-2,-3,3,-1,-6,1,0,4,-10,3,-15,5)
   a('#161827',-12,0,-9,-3,-4,-5,-1,-2,-8,-2,-11,2)
   if(j%5===0){
    a('#211925',1,0,4,-9,10,-13,15,-7,15,4,9,-1,5,5,3,1)
    a('#93643b',5,-4,8,-10,11,-11,13,-8,10,-8)
   }
  }
  p('#322128',1355,64,1270,21,1197,27,1097,57,1190,23,1272,15,1343,49)
  p('#60312a',1343,50,1272,16,1200,25,1255,16,1231,0,1238,0,1270,13,1318,30)
  p('#392331',1357,96,1299,75,1254,104,1299,69,1344,79)
  p('#322534',1401,88,1434,55,1463,39,1410,76)
  p('#263339',1382,359,1393,386,1419,361,1431,394,1456,414,1361,416,1380,393)
  p('#60412e',1378,400,1388,363,1395,393,1405,388,1414,379,1429,394,1433,407,1414,403,1405,400,1384,414)
  p('#667f2f',1372,406,1389,378,1398,403,1406,390,1416,389,1421,371,1432,400,1421,397,1413,391,1403,402,1398,409,1385,402)
  p('#dfcf58',1382,391,1388,376,1392,385,1388,383,1384,395)
  p('#d5d143',1414,389,1420,368,1421,378,1429,393,1420,387,1419,382)
  p('#391f29',1352,79,1296,47,1245,44,1214,54,1246,42,1298,42,1351,74)
  p('#4d2a2c',1287,28,1262,29,1234,36,1267,26,1279,23)
  for(const [u,v,n] of [[1275,14,3],[1255,52,4],[1317,86,3],[1403,22,2],[1365,3,2],[1090,56,3],[1129,23,5],[1168,43,4],[1194,16,5],[1231,6,3],[1274,83,5],[1299,97,3],[1260,118,2],[1445,51,4],[1465,81,4],[1437,118,3]]){
   for(let i=0;i<n;i++){
    const x=u+sin(i*4+v)*19,y=v-13+cos(i*17+u)*17
    const a=pen(x,y,(i%2?-1:1)*(.9+.4*sin(x)),.85+sin(y)*.26)
    a('#183634',-6,5,3,2,4,10,11,5,16,10,12,13,20,17,15,21,9,18,7,27,4,22,5,17,-4,21,-10,14,-5,13)
    a('#59872a',-9,3,1,-1,4,5,11,1,18,7,14,11,8,10,10,14,7,20,1,14,-7,17,-12,10,-4,9)
    a('#bfd130',-9,3,-2,-1,3,3,6,0,11,2,14,6,7,8,3,6,-4,10,-3,6)
    a('#ffe164',-8,3,-2,-3,3,1,0,5)
    if(i===1)tips.push([round(x),round(y+14),-1,5])
   }
  }
 }
 function grove(g){
  const b=brush(g)
  b.p('#124968',0,78,330,124,575,161,680,280,749,405,0,419)
  b.p('#144968',1323,416,1418,202,1677,96,1920,83,1920,417)
  // The far trunks stand in reflected light. Leave gaps between them
  // so the movement of the nearest parallax layer stays visible.
  for(const [x,y,w,h] of [[110,36,89,268],[172,97,118,232],[350,14,188,322],[482,59,92,257],[1945,30,178,286],[1510,53,176,302],[55,-42,216,420],[205,-46,-192,431],[371,30,225,350],[511,-51,228,449],[585,19,211,366],[677,181,140,211],
    [1851,-35,-228,427],[1684,4,-233,394],[1521,-70,238,455],[1462,34,205,356],[1338,147,-149,245],[1276,225,118,174]]){
   b.pine(x,y,w,h,blue)
  }
  for(const [x,w] of [[44,1.07],[103,.73],[336,1.32],[460,1.8],[545,1.14],[672,.83],
    [1451,.83],[1514,1.32],[1601,.79],[1825,1.67],[1907,1.13]]){
   const f=x<900?1:-1
   const a=b.pen(x,0,w*f)
   a('#142231',-17,0,12,0,10,164,16,387,-25,389,-14,308)
   a('#413036',-14,0,7,0,8,228,3,332,-12,347)
   a('#805038',4,21,9,3,6,106,11,178,8,274,4,234,5,142,0,209,3,106)
   a('#251e2e',-10,17,-5,77,-8,131,-5,228,-10,278)
   a('#b0733f',5,78,10,67,8,93,6,128)
   a('#5d3733',-1,214,6,173,0,285,-4,303)
   for(let j=0;j<5;j++){
    const d=j%2?-f:f
    const v=round(j*66+29*sin(x*j+6))
    branch(b,x,v,d*(76+sin(v*31)*23),32+16*sin(x),cool,3+(j%2))
   }
  }
  for(const [x,y,w,h,k] of [[23,262,159,66,4],[33,208,90,29,3],[531,155,97,39,4],[544,206,97,51,3],[591,213,-112,44,4],[676,266,-126,47,4],[1620,211,-162,41,4],[1824,225,100,45,3],[1824,264,-146,66,4],[1809,236,-106,44,3],[1894,206,-126,100,4],[378,200,-167,81,4],[348,110,-70,72,4]])branch(b,x,y,w,h,cool,k)
  for(const [x,y,w,h,k] of [[103,66,-83,61,3],[115,123,79,43,3],[48,117,127,66,3],[335,36,-118,98,3],[1634,-12,-91,108,3],[1612,131,127,64,3],[1894,99,-120,72,3],[1905,150,-120,73,3],[1793,25,129,90,3]])branch(b,x,y,w,h,cool,k)
  oldTree(b,204,1.05,108)
  oldTree(b,1712,-.89,130)
  for(const [x,y,w,h,tone] of [
   [188,-12,-204,68,4],[207,42,-126,61,3],[198,-36,211,125,4],[228,41,107,98,5],
   [349,-16,-173,103,4],[375,36,139,35,5],[423,-16,151,74,4],[548,-47,165,95,5],
   [667,-54,191,76,5],[663,23,115,72,4],[672,107,81,48,5],
   [1507,-31,194,100,4],[1449,-13,95,58,5],[1498,130,-66,60,5],
   [1701,-47,-152,144,3],[1724,-29,209,120,5],[1725,40,136,126,4],[1834,13,-143,70,5],
   [1820,122,108,76,4],[1920,165,-82,90,5],[66,147,-86,65,5]
  ])branch(b,x,y,w,h,green,tone)
  birch(b)
  for(const [x,y,w,h] of [[4,20,78,61],[191,3,93,53],[309,49,75,69],[256,116,49,62],[312,101,59,51],[500,0,71,52],[572,0,100,60],[778,17,70,46],[641,45,71,41],[603,107,62,42],[1418,111,48,63],[1598,53,67,85],[1686,40,69,62],[1762,116,70,100],[1710,17,45,69],[1874,95,65,94]]){
   spray(b.pen(x,y,w/36,h/35),green,4,false)
   spray(b.pen(x+w*.44,y+h*.24,w/60,h/57),green,5,true)
  }
  // Low clumps of salal in the shade between exposed roots.
  for(const [x,y,n] of [[11,325,4],[80,331,4],[98,386,3],[262,350,4],[292,308,3],[451,371,6],[513,320,3],[583,373,5],[1355,383,3],[1415,373,5],[1505,301,6],[1621,325,3],[1657,349,2],[1814,331,4],[1894,307,4],[1763,376,4]]){
   for(let j=0;j<n;j++){
    const u=x+28*sin(x+2*j),v=y+13*cos(x*13+j*1.62)
    spray(b.pen(u,v+19,1.36,1.28),cool,3,j%2)
    spray(b.pen(u,v,.89,1.02),green,j%3===0?5:4,j%2)
   }
  }
 }
 // A nearer trunk or root can cover the spray a pendant hangs from. Keep
 // only those still rooted in needles, so none floats over the bark.
 function prune(pixels){
  const needles=new Set([...cool,...green].map(css=>{
   const c=parseInt(css.slice(1),16)
   return (255<<24|(c&255)<<16|(c>>8&255)<<8|c>>16)>>>0
  }))
  for(let i=tips.length-1;i>=0;i--){
   const [x,y,d]=tips[i]
   if(y<0||y>306)continue
   let held=0
   for(const [u,v] of [[1,0],[3,1],[1,3],[4,4],[2,6]])held+=needles.has(pixels[(y+v)*1920+x+u*d])
   if(held<4)tips.splice(i,1)
  }
 }
 // The same moonlight that woods.js gives the painting behind them.
 const moonlit=[...new Set(green)].reduce((ink,css)=>{
  const c=parseInt(css.slice(1),16),R=c>>16,G=c>>8&255,B=c&255
  const v=.282*(R*.23+G*.58+B*.19)
  ink[css]=[[R,7+.54*v+.04*R],[G,10+.86*v+.056*G],[B,24+1.18*v+.21*B]]
  return ink
 },{})
 let frame
 function stand(){
  if(frame)return false
  const c=sheet(1920,429)
  const trees=runs(c)
  grove(trees)
  prune(trees.flush())
  frame=c.canvas
  return true
 }
 function paint(g){
  stand()
  g.clearRect(0,0,1920,418)
  g.drawImage(frame,0,0)
 }
 // Pendants are anchored by their top three pixels. Only the ends
 // respond to the wind, with a short delay across the canopy.
 function animate(g,s,t,night,dawn){
  const wind=s.calm?0:max(ValleyDay.at(s).wind,s.rain)
  const dusk=night?1:min(1,max(0,(s.minute-1064)/46,(373-s.minute)/48))
  const b=brush(g)
  // Follow the painting from its day colors to its night ones.
  const tone=css=>'rgb('+moonlit[css].map(([day,dark])=>round(day+(dark-day)*dusk)).join(' ')+')'
  const inks=green.map(tone)
  g.save()
  for(const [x,y,d,k] of tips){
   if(y< -22||y>306)continue
   const phase=t*1.9+x*.02-y*.015
   const u=round((1+4*wind)*(.62*sin(phase)+.38*sin(phase*2))*Number(!s.calm))
   const a=b.pen(x,y,d)
   const dx=d*u
   g.globalAlpha=.76
   a(inks[1],0,-2,5,2,8+dx,14,4+dx,12,2+dx,19,-1+dx,12,-2,6)
   a(inks[k-1],-2,1,2,-3,5,4,4+dx,10,1+dx,7,dx,13,-2,8)
  }
  g.restore()
 }
 return {paint,planes,ahead,stand,animate}
})()
