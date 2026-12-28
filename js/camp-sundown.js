/* The landing at Sundown. Native coordinates throughout. Five points
   on the far bank line up with the answering lamps in farshore.js. */
window.CampSundown=(()=>{
 'use strict'
 const {round,sin,cos,abs,min,max,floor}=Math
 const clamp=x=>min(1,max(0,x))
 const ink='#221722',pine='#103246',cream='#ffda89'
 const {pens,shape}=SceneRaster
 const {noise}=pens(null)
 function sheet(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 // A fan of needles radiating from a twig. Use larger, darker fans
 // in the two high branches framing the gap around the fire lookout.
 function spray(g,x,y,w,h,side,bright){
  const p=shape(g)(x,y,w*side/40,h/22)
  p('#0b3041',-2,2,7,-1,19,5,24,4,30,9,38,7,44,18,38,14,37,20,32,16,26,19,16,13,14,16,7,10)
  p(bright?'#146857':'#064857',1,1,9,1,19,4,22,1,29,7,38,5,36,9,42,15,33,12,31,16,27,11,24,14,14,9,11,10)
  p(bright?'#5a903d':'#116a62',4,2,13,1,19,4,23,1,27,6,35,6,39,3,37,9,31,8,29,11,23,8,17,9,14,5)
  p(bright?'#a9bf39':'#23805e',15,0,19,2,25,-1,27,4,33,5,38,2,36,7,31,6,30,9,25,6,23,3,19,6)
  if(bright)p('#ffda68',19,3,24,-2,25,1,31,2,26,4,24,2)
 }
 function ridges(g){
  const {puff,ridge,wash}=RidgeArt(g,300)
  const {box,dot,line}=pens(g)
  box(0,0,1280,300,wash(0,112,'#146acc','#a4e4ff'))
  for(const [x,y,z] of [[65,55,.78],[93,41,1],[120,52,.7],[191,53,.62],[288,52,.88],[321,26,1.49],[358,15,1.96],[387,36,1.24],[454,48,.68],[525,30,1.44],[558,12,1.88],[586,31,1.51],[624,43,1.2],[643,36,1.3],[668,46,1.21],[731,52,.7],[810,32,1.3],[844,25,1.6],[918,38,1.1],[1067,45,1.2]])
   puff(x,y,z,x>490?1:-1)
  for(let i=0;i<71;i++){
   const x=round(18.4*i),z=.27+noise(i)*.71
   puff(x,round(78-22*z+4*sin(i)),z,i<27?-1:1)
   if(i%3)dot(x-12,67+noise(i)*9,'#fff8edb3',37+noise(i)*35)
   if(!(i%9))dot(x,14+noise(i)*22,'#c8eaffbf',51+noise(x)*34)
  }
  ridge([0,82,85,90,152,72,211,92,316,77,415,100,530,74,635,96,720,75,817,92,922,73,1130,105,1280,87],wash(77,114,'#2c8add','#abe3ff'))
  ridge([0,114,124,94,201,113,294,86,356,91,468,120,542,107,614,114,676,89,718,99,799,85,856,107,899,84,1014,113,1280,83],wash(84,155,'#176abc','#91d3f9'),3)
  ridge([0,93,108,119,189,103,295,138,358,117,477,133,585,103,656,131,701,115,832,140,923,104,1054,127,1200,97,1280,128],wash(104,164,'#185c9f','#95cff2'),6)
  ridge([0,118,93,143,200,121,364,157,453,138,580,154,645,129,721,147,847,111,933,158,1095,136,1280,149],wash(124,187,'#176399','#90cfde'),7)
  for(let i=0;i<25;i++)dot(31*i,118+noise(i+2)*41,'#e8fbff57',23+noise(i)*63)
  ridge([0,131,112,171,191,154,304,174,407,143,519,180,685,125,761,159,935,135,1125,180,1280,146],wash(146,212,'#0e4d75','#3986a3'),14)
  ridge([0,179,118,193,206,202,325,170,441,188,629,149,720,175,903,162,1050,193,1280,154],wash(165,246,'#164a66','#187477'),17)
  // The mast up above the lodge is the same red-and-white beacon
  // visible over the trees from the near shore.
  for(let j=0;j<48;j++){
   const w=round(j*.16)
   dot(893-w,48+j,j%12<6?'#cb5860':'#cfe3ff')
   dot(893+w,48+j,j%12<6?'#96485c':'#aecce0')
   dot(893-w+(j%11)*w*.2,48+j,'#657aa6')
  }
 }
 function pines(g){
  const {box,dot,line}=pens(g)
  for(const [x,y,w] of [[1,137,28],[46,174,19],[77,167,21],[109,109,33],[135,148,23],[164,128,21],[208,221,24],[253,173,29],[278,151,22],[314,122,27],[344,146,25],[373,198,21],[393,133,24],[438,99,35],[476,149,28],[513,122,23],[548,90,28],[586,119,34],[625,86,31],[666,120,33],[704,109,32],[749,74,29],[1111,88,27],[1242,116,28]]){
   const p=shape(g)(x-2,y,w/31,(281-y)/151)
   p('#0f3b51',0,0,6,23,4,21,12,47,9,42,21,83,14,78,25,118,17,115,26,144,-27,146,-14,117,-24,119,-13,78,-20,83,-9,50,-12,51,-5,22,-8,24)
   line(x-3,y,x,285,pine,2)
   for(let j=0;j<14;j++){
    const u=j/14
    for(const d of [-1,1]){
     const k=noise(x+j*11+d)
     spray(g,x-3+u*3,y+3+(264-y)*(u+k*.05),w*(u+.17+k*.22),(9+k*11)*(.64+u),d,d>0&&k>.28)
    }
   }
  }
  for(const [x,y] of [[0,0],[1280,0],[1142,-20]]){
   const d=x?-1:1
   line(x,y,x+137*d,y+20,'#382334',6)
   for(let j=11;j>=0;j--){
    const u=j*13,k=15+noise(j+x)*22
    line(x+u*d,y+u*.14,x+(u+19)*d,y+k*.72,'#512e27',4)
    spray(g,x+u*d,y+u*.16-23,41,k,d,noise(j+x)>.49)
    spray(g,x+u*d,y+u*.16-7,33,k,d,j%4===1)
    if(j<6)spray(g,x+u*d,y+u*.21+10,36-j,k+3,d,j%4===2)
   }
   line(x,y+4,x+86*d,y+21,'#2b1929',6)
   line(x+85*d,y+21,x+148*d,y+14,'#2b1929',4)
   line(x,y+5,x+86*d,y+21,'#9e462a',2)
   line(x+85*d,y+22,x+148*d,y+14,'#a95b2c')
   for(let i=0;i<5;i++){
    const u=x+d*(i*31+6),v=y+15+20*noise(x+i)
    line(u-7*d,y+16,u+14*d,v+5,'#291c2a',3)
    spray(g,u,v,30,18,d,i%3===0)
   }
   for(const u of [x+37*d,x+86*d]){
    const v=y+29+11*sin(x+u)
    line(u,y+22,u,v+9,'#44231f',3)
    for(let j=0;j<5;j++){
     box(u-5+j*.4,v+j*4,11-j,7,'#182231')
     for(let h=0;h<2;h++)box(u-4+h*5+j%2,v+j*4,3,3,h?'#bf7226':'#6c3c24')
     dot(u+1,v+j*4,'#ffbb4b',2)
    }
   }
  }
 }
 function lookout(g){
  const {box,dot,line}=pens(g),p=shape(g)(0,0)
  // Feet spread toward the rocks. Keep the truss open behind each
  // diagonal instead of filling the lookout with a single timber.
  for(const d of [-1,1]){
   for(let j=0;j<3;j++){
    const y=204+j*25,k=21+j*2
    line(210+d*k,y,210-d*(k+1),y+25,'#352c3a',4)
    line(210+d*k,y,210-d*(k+1),y+25,d<0?'#d09b6a':'#975c46',2)
    line(210-k,y,210+k,y,'#9e6b50',2)
   }
   const x=210+d*20
   line(x,203,x+d*6,279,'#332a36',5)
   line(x+1,203,x+1+d*6,279,'#b2734d',3)
   line(x+3,203,x+3+d*6,279,'#edbd76')
  }
  box(183,176,55,29,pine);box(186,177,50,23,'#913f34')
  box(197,179,30,14,'#302f44');box(185,193,52,8,'#c78449')
  for(let x=198;x<228;x+=7){
   box(x,183,5,9,'#112f41');box(x,183,5,2,'#417082')
   box(x-2,180,1,13,'#f3c178')
  }
  line(211,143,211,167,'#4d3936',2)
  p('#302539',177,176,211,159,244,176,244,181,177,181)
  p('#c34a2b',177,176,211,159,244,176)
  p('#ff9454',202,176,211,159,244,176)
  dot(177,176,'#ffdb75',67)
  box(180,201,62,6,'#362734')
  for(let x=181;x<244;x+=6)box(x,192,2,10,'#edb06c')
  dot(180,192,'#ffcb78',63);dot(180,202,'#f2ab62',62)
  for(const [x,y,w] of [[25,268,49],[63,264,54],[161,265,51],[300,265,51],[429,259,84]]){
   const X=x-w/2
   box(X,y-8,w,21,'#b5432e');box(X,y-7,6,19,'#752938')
   box(X+6,y-6,w-9,12,'#ffb964');box(X+7,y-5,w-11,10,pine)
   for(let a=X+11;a<x+w/2-3;a+=7)box(a,y-6,1,11,'#fbc676')
   p('#26273d',X-6,y-8,x,y-21,X+w+6,y-8,X+w+6,y-6,X-6,y-6)
   const peak=y-(x===429?31:x===63?22:18)
   const pitch=x===161?-5:x===429?11:2
   p('#754a45',X-6,y-8,x+pitch,peak,X+w+6,y-8)
   p('#c37242',X-6,y-8,x+pitch,peak,x+pitch-11,y-8)
   line(x+pitch,peak,X+w+6,y-8,cream)
   line(x+pitch,peak,X-6,y-8,'#de8f51')
   box(x+pitch-3,peak+5,7,4,'#542f31')
   dot(X-5,y-8,'#f4aa52',w+8)
   box(X+1,y-6,2,17,'#e3ae6a');box(X+w-5,y-6,2,17,'#f7bd72')
   dot(X+6,y+5,'#ffe382',w-12)
   if(x!==25&&x!==63){
    box(X+7,y,4,10,'#a5462a')
    box(X+w-10,y,5,11,'#a5462a')
   }
  }
  box(0,277,560,20,'#174550')
  for(let j=0;j<28;j++){
   const x=round(j*16+noise(j)*12)
   box(x,277,17,5,'#587231');dot(x+5,276,'#bdd345',13)
  }
  for(let i=0;i<57;i++){
   const x=round(i*10),h=round(noise(x)*9)
   spray(g,x-9,278-h,16,13,1,h>2)
   granite(g,x-5,295+noise(x+51)*2,11+17*noise(i),6+noise(i+33)*9)
  }
 }
 let inlet
 function water(g){
  const {dot,line}=pens(g)
  const b=sheet(1280,520)
  BeachShore.offshore(b,null)
  // Shorter reach than at the beach. Sample a strip around the
  // reflected sun and let the same bank ripple into the new depth.
  inlet=sheet(438,231)
  const a=inlet
  a.drawImage(b.canvas,629,165,438,345,0,0,438,227)
  for(let j=1;j<112;j+=1+(j%3===0?1:0)){
   a.globalAlpha=(1-j/115)*(.42+noise(j)*.51)
   a.drawImage(g.canvas,0,294-j,437,2,round((noise(j)-.5)*(7+j*.3)),j,437,1+(j%4===1?1:0))
  }
  a.globalAlpha=1
  for(let j=0;j<90;j++){
   const x=round(430*noise(j)),y=round(noise(j+61)**2*68)
   a.fillStyle=j%4===0?'#f3fff2b9':'#83d1eaaa'
   a.fillRect(x,y,round(5+17*noise(j+77)),1)
  }
  g.drawImage(a.canvas,0,296)
  for(let j=0;j<5;j++){
   for(let i=0;i<15;i++){
    const x=i*21-9+round(8*noise(i*5+j)),y=451+9*j+round(4*sin(i+j))
    line(x,y,x+10,y-2,'#fcffad64');line(x+10,y-2,x+16,y+7,'#fffcd15e')
    if(i%3)line(x,y,x-5,y+6,'#ffffca5a')
    if(j===2)dot(x,y,'#fffee1c2',3)
   }
  }
 }
 const edge=x=>round(510-26*(x/251)**2+2.4*sin(.028*x)+1.2*cos(.071*x))
 function landing(g,shaded){
  const {box,dot}=pens(g),cloud=SceneRaster.dapple(noise)
  const colors=['#8e5651','#a86455','#b4715a','#c47a5e','#d88a60','#ee9d5d','#faad63','#ffbc6b','#ffc475','#ffcf7d']
  // Carry the four light openings in lighting.js down the path, breaking
  // their edges with the shadows of the overhanging branches.
  for(let y=472;y<720;y++){
   let start=0,last=-1
   for(let x=0;x<=1280;x+=2){
    let k=-1
    if(x<1280&&y>=max(472,edge(x))){
     const z=y-470,u=x+.5*z
     const light=min(1-abs(u-199)/163,1.3)
     const mass=max(light,1-abs(u-487)/90,1-abs(u-754)/90,1-abs(u-1084)/110)
     const speckle=cloud((x+1.8*z)/63,z/23)+.52*cloud(x/30,z/10)+.31*cloud(x/10,z/5)
     const tone=cloud(x/53,z/16)+.78*cloud(x/14,z/7)
     const depth=abs(z-96)/62+max(0,50-z)/22
     k=round(max(0,min(9,5.4-depth+1.8*tone+5.7*(clamp(.22+1.41*mass+speckle*1.6)-.5))))
     // In rain the packed earth is one even colour, darker toward the edge.
     if(shaded)k=round(max(0,1.9-.6*depth+.7*tone))
    }
    if(k!==last){
     if(last>=0)box(start,y,x-start,1,colors[last])
     last=k;start=x
    }
   }
  }
  for(let x=0;x<251;x++){
   const y=edge(x)
   box(x,y,1,10+sin(x*.12)*1.4,'#8a454c75');box(x,y,1,5,'#6c344659')
   if(cos(x*.095)>.3)dot(x,y+9,'#ffe68674')
  }
  for(let i=1;i<216;i++){
   const x=noise(13*i)*1280,y=527+194*noise(i)
   const w=4+noise(i+200)*14
   dot(x,y,'#77353542',w);dot(x+2,y-1,'#ffd78771',w*.7)
   if(i%12===4){
    box(x-7,y,14,2,'#60283b72');box(x-5,y-2,10,3,'#884543')
    dot(x-4,y-2,'#d78b55',7);dot(x-2,y-3,'#ffe39b',5)
    dot(x+7,y+3,'#874547',4);dot(x+8,y+2,cream,2)
   }
  }
 }
 function granite(g,x,y,w,h){
  const p=shape(g)(x,y,w/53,h/39)
  p('#232337',-6,-1,7,-22,26,-39,43,-32,55,-12,53,-3,34,1)
  p('#685459',-4,-3,7,-22,26,-37,42,-31,49,-13,38,-7,11,-4)
  p('#af8066',5,-8,11,-23,25,-37,42,-31,45,-21,30,-10,36,-21,14,-21)
  p('#e4ae73',8,-22,25,-37,42,-31,32,-30,25,-22,20,-26)
  p('#ffda91',12,-24,25,-37,38,-32,28,-32,25,-28,23,-31)
  p('#473949',33,-26,35,-19,29,-12,26,-4,27,-15)
 }
 // Weathered shingle courses follow the two pitches of the roof.
 // Lichen lies in low stripes. Thicker moss collects at the valleys.
 function roof(g){
  const {box,dot,line,oval}=pens(g),p=shape(g)(0,0)
  for(let j=0;j<11;j++){
   const y=121+j*10
   const x=782-j*22
   box(x,y,1280-x,11,ink)
   for(let a=x;a<1280;){
    const w=round(17+noise(a+j)*16)
    const color=['#775146','#91634b','#71504a','#624645','#80574b'][floor(noise(a)*5)]
    p(color,a+1,y+1,a+w,y+1,a+w-5,y+9,a-4,y+9)
    line(a-3,y+8,a+2,y+1,'#c58b5c')
    dot(a-4,y+8,'#e69b5c93',w-1)
    for(let k=0;k<3;k++){
     const u=a+round(noise(k*17+a+7)*(w-3))
     line(u,y+7,u+3,y+1,k%2?'#42293e94':'#eeb27053')
    }
    a+=w
   }
  }
  p('#3c232d',519,233,782,119,814,119,552,233)
  line(521,233,781,120,'#ab643d',4);line(521,233,781,120,cream)
  // The chimney meets the shingles below a small lead apron.
  box(1105,79,65,90,ink)
  for(let j=0;j<7;j++)for(let i=0;i<3;i++){
   const x=1107+i*21,y=80+j*12
   box(x,y,19,11,'#685054');box(x+1,y,17,9,'#a67c62')
   dot(x+2,y,'#f2bc77',14);box(x+1,y+1,3,5,'#c69970')
  }
  box(1103,72,69,12,ink);box(1105,73,65,6,'#cb9764')
  dot(1104,73,cream,67);box(1102,158,71,8,'#48373b');dot(1102,158,'#ab8877',71)
  p('#572831',761,219,977,64,1194,219)
  for(let j=0;j<11;j++){
   const y=81+13*j,w=round(1.33*(y-71))
   box(977-w,y,w*2,12,j%3?'#983531':'#ac3c2b')
   dot(977-w,y,w%3?'#da6432':'#e77238',w*2)
   for(let i=0;i<j*2;i++){
    const x=978-w+noise(i+j*7)*(w*2-14)
    dot(x,y+2+8*noise(i*3+j),i%2?'#41143261':'#f9844049',5+noise(i)*17)
   }
  }
  // A painted sun rolling below two granite peaks. Leave the seams of
  // the lap siding visible through the old paint.
  oval(977,184,55,47,'#ffb234');oval(977,184,19,19,'#e2451d')
  p('#254452',886,218,945,182,973,199,1018,175,1084,218)
  p('#52716e',990,218,1018,175,1084,218,1044,203,1038,207,1014,191,1011,207)
  p('#fee3ac',916,200,945,181,982,204,951,192,949,196,944,190,930,202,935,192)
  p('#ffead0',965,204,1018,174,1060,202,1034,190,1037,197,1019,185,1014,196,1011,186,994,199,996,194)
  p('#813026',881,217,1098,217,1118,231,859,231)
  dot(886,217,'#d6783c',198)
  for(let y=145;y<=210;y+=13){
   dot(916,y,'#50243499',126);dot(916,y+1,'#ffeda148',126)
  }
  for(const d of [-1,1]){
   const end=977+d*212
   for(const [y,c,w] of [[67,'#291b27',14],[66,'#823628',9],[64,'#e18f48',6],[64,'#ffeb93',2],[68,'#76432a',2]])
    line(977,y,end,y+151,c,w)
  }
  box(520,230,760,25,ink)
  box(521,233,759,16,'#9e3928');box(520,232,760,3,'#f39c46')
  dot(521,232,cream,759);dot(521,246,'#521e22',759)
  for(const [x,y,w] of [[522,231,205],[768,122,105],[644,191,91],[732,221,37],[809,226,82],[1045,223,97],[1096,181,74],[1180,122,99],[1226,231,65],[1112,70,55]]){
   for(let j=0;j<w;j+=3){
    const h=round((3+noise(x+j)*9)*(1+.43*sin(j*.17)))
    const v=y-h*.61+sin(j*.3)*2
    box(x+j,v,7,h,'#44572d');box(x+j,v,6,h*.57,'#a3a52c')
    dot(x+j,v,noise(x+j*2)>.45?'#ffe26b':'#dbd640',4)
   }
  }
 }
 function board(g,x,y,end,v,w){
  const {line,dot}=pens(g)
  for(const [u,c] of [[2,'#1a121b'],[1,'#271721'],[-1,'#66372c'],[-3,'#9d573a']])
   line(x,y+u,end,v+u,c,w)
  line(x,y-4,end,v-4,'#f3b263',2)
  line(x,y-1,end,v-1,'#cd8249')
  for(const [a,b] of [[x+4,y],[end+w-6,v]]){
   dot(a,b+1,ink,2);dot(a,b-1,'#fbc485',2)
  }
 }
 function shutters(g,x){
  const {box,dot}=pens(g)
  box(x-5,269,69,87,ink);box(x-1,274,61,78,'#92664c')
  box(x+2,277,55,69,'#111927')
  box(x+27,277,5,69,'#734334')
  dot(x-7,269,'#db935a',73);box(x-7,270,73,4,'#83523c')
  box(x-6,350,71,5,'#562731');box(x-6,350,71,2,'#ef9955')
  for(const a of [x-31,x+65]){
   box(a-1,271,25,82,'#150f20');box(a,273,22,78,'#14443c')
   box(a+3,276,16,71,'#121b29')
   for(let j=0;j<10;j++){
    const y=278+j*7
    box(a+4,y,14,5,'#20554a');dot(a+4,y+4,'#44845c',14)
   }
   box(a+1,275,1,73,'#39725a')
   for(const y of [282,335]){
    box(a+12,y,12,4,ink);dot(a+14,y,'#b6784b',9)
   }
  }
  board(g,x,286,x+51,302,8);board(g,x,331,x+51,343,8)
  board(g,x-1,304,x+52,284,9);board(g,x-1,331,x+52,312,10)
 }
 function siding(g){
  const {box,dot,line}=pens(g)
  box(560,249,720,225,ink)
  for(let j=0;j<13;j++){
   const y=253+j*13
   box(563,y,717,12,['#823128','#98372b','#8d312a'][j%3])
   dot(563,y,'#cf6040',717)
   for(let k=0;k<27;k++)dot(568+noise(j*45+k)*720,y+2+9*noise(k+j),k%3?'#491e245b':'#ff854839',6+18*noise(k+7))
  }
  const shade=g.createLinearGradient(0,248,0,404)
  shade.addColorStop(0,'#231129cc');shade.addColorStop(.55,'#300f244a');shade.addColorStop(1,'#43162708')
  box(560,249,720,157,shade)
  shutters(g,791);shutters(g,1137)
  // Deep green latch door. The key removes the padlock only.
  box(924,260,102,155,'#180f1a')
  box(927,264,96,146,'#194038');box(929,267,92,142,'#14252b')
  for(let i=0;i<8;i++){
   const x=938+i*10
   box(x,279,9,125,['#194538','#1e5343','#194f41'][i%3])
   box(x,279,1,124,'#39735b')
   for(let j=0;j<6;j++)box(x+2+noise(j+i*11)*6,279+noise(i+j*21)*114,1,3+noise(j+i)*10,j%2?'#101e2860':'#69a45b45')
  }
  box(926,260,99,4,'#13252a');dot(930,260,'#815540',91)
  box(931,268,2,141,'#295d47');box(1020,264,2,142,'#244b3a')
  box(1014,269,2,138,'#458257')
  for(const y of [271,391]){
   box(935,y,84,12,ink);box(936,y,82,9,'#205042');dot(936,y,'#568058',81)
  }
  box(935,328,84,9,ink);box(936,329,82,6,'#6a4b34');dot(936,329,'#d58d47',82)
  box(977,328,7,14,ink);box(978,330,4,8,'#ba733a');dot(978,330,cream,4)
  for(let i=0;i<24;i++){
   const a=round(938+noise(i)*76),b=i%3?393+noise(i+36)*8:327+noise(i+8)*7
   dot(a,b,'#87472e',2+noise(i)*4);dot(a+1,b-1,'#d48841',2)
  }
  for(const y of [286,377]){
   box(931,y,25,6,ink);box(932,y-2,4,10,ink);dot(932,y,'#d3914d',19);dot(932,y-2,cream,4)
   dot(941,y+2,'#dd9855',2);dot(950,y+2,'#dd9855',2)
  }
  // Four enamel lockers with inset vents. The duty card lives in
  // the same third bay as the open door in the original.
  box(605,286,132,127,ink)
  for(let i=0;i<4;i++){
   const x=608+i*31
   box(x,289,30,120,'#203536');box(x+1,290,28,116,['#3c5940','#486345','#415c43','#374d38'][i])
   dot(x+1,290,'#819563',28);box(x+1,291,1,115,'#6e8050')
   for(let y=299;y<318;y+=5){
    box(x+7,y,16,2,ink);dot(x+7,y-1,'#97a066',16)
   }
   box(x+9,324,12,6,'#243635');box(x+10,325,10,4,'#ad9b68')
   dot(x+12,326,'#695539',6)
   for(let j=0;j<12;j++){
    const a=x+3+noise(i*21+j)*20,b=332+noise(i*8+j)*24
    dot(a,b,'#724334',2);dot(a,b-1,'#da8a4b')
   }
   box(x+5,343,7,12,ink);box(x+7,343,4,9,'#957452');dot(x+7,343,cream,4)
  }
  box(601,285,134,4,'#32433d');dot(602,285,'#c3965f',132)
  for(const [x,end] of [[573,738],[738,881],[1067,1240],[1240,1350]]){
   for(let a=x;a<end;a+=(end-x)/2){
    const u=a+(end-x)/2
    board(g,a,371,u-7,412,5);board(g,a,411,u-7,370,5)
   }
   board(g,x,365,end-2,365,7)
  }
  for(let i=0;i<23;i++){
   const x=562+i*32
   box(x,426,31,22,'#493442');box(x+3,429,27,9,'#704b43');dot(x+4,430,'#ae6e4d',22)
  }
  box(562,412,718,16,'#713732');box(562,413,718,7,'#cb7750');dot(562,413,cream,718)
  for(const x of [574,738,879,1067,1240]){
   for(const d of [-1,1]){
    line(x,288,x+35*d,253,'#2c1922',9);line(x+1,286,x+35*d,253,'#9a382a',6)
    line(x+1,286,x+35*d,253,'#f58241')
   }
   box(x-9,252,18,170,ink);box(x-7,253,13,165,'#8e3029')
   box(x,255,5,163,'#ca5131');box(x+4,265,2,146,'#ef9852')
   for(let j=0;j<9;j++)box(x+noise(x+j)*12-6,272+noise(j*3+x)*111,1,8+noise(j)*11,j%3?'#732523':'#fb8d46')
   box(x-10,411,20,11,'#472636');box(x-9,411,17,8,'#855047');dot(x-9,411,'#d1a474',17)
   box(x-1,415,3,3,ink);dot(x,415,cream,2)
  }
 }
 function stairs(g){
  const {box,dot}=pens(g),p=shape(g)(0,0)
  for(let j=0;j<4;j++){
   const y=420+j*21,x=859-j*11,w=213+j*22
   box(x-6,y+3,w+12,20,ink)
   p('#d48a48',x,y,x+w,y,x+w+6,y+8,x-6,y+8)
   p('#ffbe67',x+43-j*7,y,x+142,y,x+131,y+8,x+25-j*6,y+8)
   box(x-5,y+12,w+10,8,'#71392e');dot(x-7,y+8,cream,w+14);dot(x-5,y+9,'#be713e',w+10)
   for(let i=0;i<24;i++){
    const a=x+noise(j*17+i)*(w-24)
    dot(a,y+1+noise(i+j)*6,i%3?'#7d412e60':'#fff09d95',4+17*noise(i))
    dot(a,y+13+noise(i*7+j)*6,i%3?'#ea9c523d':'#2917274a',10+12*noise(i))
   }
   dot(x-4,y+11,'#391923',w+8)
   dot(x+7,y+7,'#f9a350',w-14)
   for(const a of [x+6,x+w-8]){dot(a,y+6,ink,3);dot(a,y+5,'#ffeaa1',2)}
  }
  box(817,504,300,3,'#6b3443a8');box(823,506,280,3,'#662e3859')
 }
 function bank(g){
  const {box,dot,line}=pens(g),p=shape(g)(0,0)
  p('#103840',209,490,310,382,392,317,482,275,545,243,590,260,591,473,850,467,837,493)
  for(let i=0;i<48;i++){
   const x=270+i*6,y=485-210*(i/48)
   spray(g,x+34,y-24-noise(i)*52,36,40,-1,noise(i+33)>.37)
  }
  for(const [x,y,w,h] of [[427,320,49,34],[380,335,48,35],[333,370,30,34],[318,394,37,32],[285,430,23,29]]){
   spray(g,x,y,w,h,-1,true);spray(g,x+9,y+12,w+6,h,-1,false)
  }
  for(let j=0;j<15;j++){
   for(let i=0;i<9;i++){
    const x=275+j*22+round(noise(i*j)*10),y=450-i*22
    if(y>496-.72*(x-212)+noise(x)*28||x>559&&y>238)
     spray(g,x,y,23+20*noise(j*7+i),16+11*noise(i+j*3),j%2?-1:1,noise(i+j*21)>.74)
   }
  }
 }
 function undergrowth(g){
  const {box,dot,line}=pens(g)
  for(const [x,y,w,h] of [[212,483,46,20],[231,485,72,39],[265,471,81,64],[293,450,84,51],[316,423,55,47],[572,469,54,28],[698,488,79,62],[768,473,68,51],[1098,475,71,55],[1158,472,70,57],[1220,474,82,63]])
   granite(g,x,y,w,h)
  for(const [x,y] of [[581,422],[593,473],[647,448],[755,462],[804,472],[1115,448],[1182,462],[1242,452],[1284,483],[422,406],[351,401],[432,447]]){
   for(let i=0;i<7;i++)spray(g,x+6*sin(i),y+i*5-21,37+noise(i)*41,29,i%2?-1:1,i<2)
  }
  for(const [x,y,w,h] of [[273,495,56,25],[326,490,58,46],[380,491,75,32],[448,493,63,29],[520,494,64,39],[574,495,52,27],[658,494,73,38],[738,498,45,31],[776,498,46,47],[804,502,24,27],[1101,499,63,32],[1164,500,75,40],[1231,496,67,36]])granite(g,x,y,w,h)
  for(let i=0;i<210;i++){
   const x=269+round(1017*noise(i))
   if(x>819&&x<1114)continue
   const y=495+4*sin(x*.037)+5*noise(i*3)
   for(let k=0;k<5;k++){
    const a=x+k*4,b=y-6-16*noise(i+k)
    line(x+7,y,a,b,'#285033',2);line(x+8,y,a,b,k%2?'#65862a':'#9eb83b')
    if(k===3&&i%2===0){
     dot(x+2,y,'#693b31',11);dot(x+3,y-1,'#e49648',7)
    }
    if(k===4&&noise(i*9)>.79){
     box(a-4,b-8,9,6,'#be4319');box(a-2,b-12,5,9,'#ff8918');dot(a-2,b-12,'#fff497',4);box(a,b-8,2,6,'#feed64');line(a,b-5,a+1,b,'#94ad38')
    }
   }
  }
 }
 function ivy(g){
  const {line}=pens(g)
  for(const [x,y,n] of [[557,235,13],[616,232,8],[695,232,5],[830,219,7],[878,216,25],[1063,226,14],[1227,231,17],[1246,224,10],[1128,225,6]]){
   for(let j=0;j<n;j++){
    const a=x+sin(j*.71+x)*9+sin(x+j*.2)*7,b=y+j*7
    line(a,b,x+sin((j+1)*.71+x)*9+sin(x+(j+1)*.2)*7,b+8,'#5c5f22',2)
    const p=shape(g)(a,b,(j%2?-1:1)*(.54+noise(x+j)*.64),.7+noise(j*3+x)*.45)
    p('#19382d',-2,3,5,-2,10,-2,15,3,14,9,18,14,5,11,-1,7)
    p(j%4?'#629033':'#30643e',0,3,7,-1,12,2,12,6,16,12,4,9)
    p(j%4?'#c6c836':'#7fa535',1,3,8,-1,12,3,9,3,14,10,5,4)
    p('#efd653',4,2,8,-1,13,4,8,2,7,4)
   }
  }
 }
 let bell
 function fittings(g){
  const {box,dot,line,oval}=pens(g)
  // Flagstaff and cleat. The return line goes over a bronze pulley.
  box(351,67,14,402,ink);box(353,67,10,402,'#576274')
  box(356,67,6,402,'#bbb39f');box(360,67,2,402,'#ffffc1')
  for(let i=1;i<=14;i++)box(354+i%5,135+noise(i)*298,2,noise(i)*7,'#bd5934')
  box(364,78,10,6,ink)
  oval(371,84,8,10,ink);oval(371,84,6,8,'#965331');oval(372,83,3,4,'#d9a85e')
  for(const x of [368,375]){
   box(x-1,84,4,338,ink);box(x,84,2,338,'#d69249')
   for(let j=0;j<334;j+=5)dot(x,87+j,'#ffe095',2)
  }
  line(369,421,359,442,ink,3);line(376,421,360,445,ink,3)
  line(370,421,359,442,cream);line(377,421,360,445,cream)
  box(353,435,13,5,ink);dot(355,435,'#f39e48',10)
  oval(358,66,10,7,ink);oval(358,65,9,5,'#667581');oval(361,63,4,2,'#fff0c1')
  granite(g,335,492,44,30)
  // The weight of the bell sits on two pegged uprights.
  for(const x of [454,520]){
   box(x,314,14,161,ink);box(x+2,314,10,157,'#ab572a')
   box(x+7,314,4,155,'#dd8236');box(x+10,316,1,153,cream)
   for(let j=0;j<11;j++)box(x+2+noise(j+x)*7,347+noise(j)*103,1,6+j,'#78332978')
   const d=x<480?1:-1
   line(x+3,351,x+d*21,326,ink,7);line(x+4,352,x+d*21,326,'#da8542',5)
   granite(g,x-5,487,21,18)
  }
  board(g,444,323,529,323,11)
  for(const x of [460,526]){
   oval(x,326,4,4,ink);oval(x,325,2,2,'#c58554');dot(x,324,cream,2)
  }
  box(487,317,10,18,ink);box(490,318,4,16,'#a6632c');box(493,320,1,13,cream)
  bell=sheet(58,108)
  const p=shape(bell)(29,0),b=pens(bell)
  b.box(26,39,6,64,ink);b.box(27,40,3,62,'#d38c53')
  for(let j=42;j<102;j+=5)b.line(27,j+2,30,j,'#ffe5a2')
  b.oval(29,99,5,5,'#653429');b.oval(28,98,4,4,'#e78940');b.dot(27,96,cream,3)
  p(ink,-5,0,5,0,5,5,13,9,16,26,24,38,25,43,17,46,-17,46,-25,43,-24,38,-16,26,-13,9,-5,5)
  p('#af5420',-3,3,3,3,4,6,12,10,14,26,22,38,23,41,-23,41,-22,38,-15,27,-11,10,-4,6)
  p('#ffab21',-5,8,5,8,11,11,13,27,20,38,-10,38,-5,28,-2,17,-9,13)
  p('#ffec77',3,9,8,10,10,25,16,38,8,38,5,29)
  p('#813722',-11,12,-5,14,-6,26,-15,37,-19,37,-13,26)
  for(const [w,y] of [[12,12],[16,29],[23,39]]){
   b.dot(29-w,y,'#65311e',2*w);b.dot(29-w,y-1,'#ffe08c',2*w)
  }
  b.oval(29,43,22,2,'#62251c');b.oval(29,44,5,4,'#d77f34');b.dot(29,43,cream,3)
 }
 // The cove takes a while to paint. Stop between the parts, so that a
 // frame can be drawn when it is only being got ready.
 function*steps(g,s,key,shaded){
  ridges(g);yield
  pines(g);yield
  lookout(g);water(g);yield
  landing(g,shaded);yield
  bank(g);yield
  siding(g);roof(g);yield
  ivy(g);undergrowth(g);yield
  stairs(g);fittings(g)
 }
 // All that stands between the shore and the hills, for the fog.
 function*standing(g){
  g.globalAlpha=.86;pines(g);g.globalAlpha=1;yield
  lookout(g);bank(g);yield
  siding(g);roof(g);yield
  ivy(g);undergrowth(g);yield
  stairs(g);fittings(g)
 }
 function paint(g,...rest){for(const _ of steps(g,...rest));}
 let bracken
 function animate(g,s,v,t,night,dawn){
  const {box,dot,line}=pens(g)
  const wind=s.calm?0:1-.93*ValleyDay.at(s).still
  if(wind){
   for(const [x,y,d] of [[165,17,1],[144,31,1],[55,39,1],[1125,21,-1],[1152,24,-1],[1243,36,-1]]){
    const phase=t*1.7+x*.33
    const h=round(wind*(sin(phase)+cos(phase*2)*.4)*(1.5+2*s.rain))
    line(x-4*d,y-4,x+5*d,y-2+h,night?'#17233b':'#075456',2)
    line(x+4*d,y-3+h,x+9*d,y-5+h,night?'#23314e':'#8cb546')
   }
   for(let i=0;i<49;i++){
    const y=round(noise(i)*128+1),x=round(noise(i+71)*246),k=sin(1.8*t+i*2.73)
    if(x>237&&y>58)continue
    g.globalAlpha=wind*abs(k)*(night?.1:.55)
    g.drawImage(inlet.canvas,x,y,24,1,x+round(k*3),y+296,24,1)
    if(k>.58){
     g.globalAlpha=wind*(k-.58)*2*(1-.92*s.rain)
     dot(x+3,y+297,night?'#9ad5ff':'#fffbdc',8)
     if(i%3===0)box(x+7,y+295,1,5,night?'#cce7ff':'#fffbdc')
    }
   }
   g.globalAlpha=1
  }
  for(let x=0;x<217;x+=2){
   const y=edge(x),wave=sin(t*1.51+x*.023)+cos(t*2.2+x*.077)*.37
   const toe=y+round(2+wind*3.8*wave)
   box(x,y-8,2,toe-y+8,night?'#5071975c':'#f7dda973')
   dot(x,toe,night?'#85b7e2':'#fffde7',2)
   if(wave>.46)dot(x,toe-3,night?'#80aedb':'#ffeda8',2)
  }
  const d=s.discover
  if(!d.hallOpen){
   const {oval}=pens(g)
   oval(981,333,9,11,ink);oval(981,333,7,9,night?'#96613f':'#e99a32')
   oval(981,333,5,7,ink);box(970,334,22,17,ink)
   box(972,335,18,14,night?'#9e582e':'#e08919');dot(972,335,night?'#f19e42':'#fff1a3',18)
   oval(981,340,3,3,ink);box(980,340,3,7,ink)
   if(d.sunKey&&(s.calm||sin(t*3)>.66)){dot(983,336,'#fffacd',9);box(987,332,1,9,'#fffacd')}
  }else if(night){
   for(const x of [791,1137]){
    for(const [u,y,w] of [[4,279,14],[35,279,20],[7,310,11],[35,304,14],[12,338,11],[42,345,11]]){
     dot(x+u,y,'#ff9831',w);dot(x+u,y+1,'#ffdf80',w-3)
    }
   }
  }
  bracken??=LakeFerns.stand([[103,57,33,4,79,10,11,1],[100,128,19,177,72,10,13,3],[99,67,18,47,55,9,12,2],[111,118,54,189,100,8,10,1],[110,117,50,88,35,10,14,2]])
  g.drawImage(LakeFerns.render(bracken,s,t,night),511,369)
  LakeFerns.draw(g,s,t,night,dawn)
 }
 // Both lines run over the same pulley. Lift at the free end first,
 // with no displacement at either knot. The lower flag is hoistable.
 function cloth(g,x,y,t,wind,night,raise,old){
  if(!raise)return
  const {box,dot}=pens(g)
  const width=round(86*(.28+.72*raise)),height=round(45*(.64+.36*raise))
  const tones=night?old?['#1b2138','#3c4a68','#4c5b78','#6d7f9c','#33405d','#7f92ae']:
   ['#1b2138','#3a3350','#544660','#6b6a80','#141d38','#8492ac']:
   old?['#7d4025','#f4a72a','#ffbe2d','#ffdd54','#e69926','#ffda62']:
   ['#632c28','#ab2d21','#eb4921','#ffa12a','#142848','#ffcb6a']
  for(let j=0;j<width;j++){
   const u=j/width,k=height*(1-u)
   const center=round(y+height*.5+u*((old?10:-3)+wind*(6*sin(t*3.5-5*u)+3*cos(t*5.1-7*u))))
   const top=round(center-k/2),h=max(1,round(k))
   const tear=old&&u>.36?max(0,round(24*sin(u*27)**7*(1-u))):0
   box(x+j,top-1,1,h+2-tear,ink)
   if(!old){
    for(const [start,col] of [[0,5],[.06,4],[.22,1],[.32,2],[.44,3],[.6,2],[.73,1],[.82,4],[.94,5]])
     box(x+j,top+round(h*start),1,h-round(h*start),tones[col])
   }else{
    box(x+j,top,1,h-tear,tones[2])
    dot(x+j,top,tones[5]);dot(x+j,top+h-tear-1,tones[1])
    if(j===7||j===8)box(x+j,top+2,1,h-4,night?'#33405d':'#d28518')
    if(j>13&&j<36){
     const mountain=round(max(0,11-abs(j-22),9-abs(j-30)))
     if(mountain)box(x+j,center+3-mountain,1,mountain,night?'#2c3854':'#c98026')
    }
   }
   const f=cos(t*3.5-j*.09)
   if(f>.35||f<-.45)box(x+j,top,1,h-tear,f>.35?night?'#b9cdf02b':'#fff09041':'#20102335')
  }
  box(x,y,4,height,night?'#534047':'#ce772f')
  for(const b of [y+3,y+height-5]){box(x-5,b,11,3,ink);dot(x-5,b,night?'#7d7078':cream,11)}
 }
 function actions(g,s,t,night,air,age,hoist,locker){
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  const wind=s.calm?0:air.wind+.4
  cloth(g,378,94,t,wind,night,1,true)
  cloth(g,378,round(398-247*hoist),t,wind,night,hoist,false)
  if(locker>0){
   const {box,dot}=pens(g)
   box(670,290,30,69,'#15151c');box(673,295,25,63,'#49251d')
   box(674,315,23,3,'#915531');box(676,300,13,12,'#b64924')
   box(676,325,18,23,'#ffda91');box(682,324,5,4,'#c33619')
   for(let i=0;i<4;i++)dot(679,331+4*i,'#944733',i===3?6:12)
   const w=round(28*cos(locker*2.51)),x=min(670,670+w)
   box(x,290,abs(w),69,ink);box(x+1,291,abs(w)-2,67,'#416046')
   for(let y=299;y<318;y+=5)dot(x+3,y,'#193134',abs(w)-6)
   box(670+w,290,2,69,'#989159')
   if(night)box(min(x,670),290,700-min(x,670),69,'#12183892')
  }
  g.translate(492,331)
  if(!s.calm&&age<2.7)g.rotate(sin(age*12.8)*.265*(1-age/2.7)**2)
  g.drawImage(bell.canvas,-29,0)
  if(night){
   const dark=bellNight??=shadeBell()
   g.drawImage(dark,-29,0)
  }
  g.restore()
 }
 let bellNight
 function shadeBell(){
  const g=sheet(58,108)
  g.drawImage(bell.canvas,0,0)
  g.globalCompositeOperation='source-in'
  g.fillStyle='#101d4bbc';g.fillRect(0,0,58,108)
  return g.canvas
 }
 RoomArt.add('camp',{paint,steps,animate,standing})
 // The bell at rest, for a picture with nobody there to ring it.
 const hang=g=>g.drawImage(bell.canvas,463,331)
 return {actions,hang}
})()
