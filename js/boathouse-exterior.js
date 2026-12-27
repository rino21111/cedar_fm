/* The boathouse faces the beach. Only the gable end recedes toward
   the lake. Work in the native scene grid and cache the joinery. */
window.BoathouseExterior=(()=>{
 'use strict'
 const {round,sin,cos,PI}=Math
 const ink='#251723',copper='#c7682f',gold='#ef9c46',sun='#ffda81'
 const moonlight='#0c1d44a9'
 const left=1072,top=168
 const tiles=new Map()
 function build(tint){
  const tile=document.createElement('canvas')
  tile.width=1280-left;tile.height=544-top
  const g=tile.getContext('2d')
  g.translate(-left,-top)
  function r(x,y,w,h,color){
   g.fillStyle=color;g.fillRect(round(x),round(y),w,h)
  }
  // Thin stepped lines for roof flashing, siding and cordage.
  function line(x,y,u,v,color,size=1){
   const count=Math.max(Math.abs(u-x),Math.abs(v-y))
   for(let i=0;i<=count;i++)r(x+(u-x)*i/count,y+(v-y)*i/count,size,size,color)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const a=round(w*Math.sqrt(1-j*j/(h+.25)**2))
    r(x-a,y+j,2*a+1,1,col)
   }
  }
  function pin(x,y){
   r(x-1,y-1,3,3,ink);r(x-1,y-1,2,2,'#ab7142');r(x-1,y-1,1,1,sun)
  }
  function post(x,y,h){
   r(x,y,11,h,ink);r(x+1,y,8,h-1,'#683229');r(x+1,y,4,h-2,'#954523')
   r(x+1,y+3,1,h-6,copper);r(x+3,y+19,1,26,'#57202b')
   r(x+6,y+8,1,18,'#af532b');r(x+3,y+h-37,1,21,gold)
  }
  // Exposed joists and barnacled pile ends just above the waterline.
  for(const [x,y] of [[1116,455],[1145,475],[1264,479]]){
   post(x,416,y-416)
   r(x,y-13,11,11,'#142d37bd');r(x+2,y-10,2,5,'#505633')
   r(x-2,y-4,14,1,'#77c7b3');r(x+3,y,10,1,'#17394c')
  }
  line(1117,428,1143,464,ink,6);line(1117,428,1143,464,'#80422e',3)
  line(1148,439,1125,452,ink,5);line(1148,439,1125,452,'#81432a',2)

  // Each course of cedar siding shares the distant vanishing point
  // of the return wall. The front boards run level to the door jamb.
  g.save()
  g.clip(new Path2D('M1110 229H1280V447H1154L1110 426Z'))
  r(1110,229,170,218,ink)
  for(let i=0;i<16;i++){
   const y=240+i*13
   const near=round(154+(y-154)*.92)
   for(let j=0;j<11;j++)line(1111,near+j,1155,y+j,j?j>8?'#492025':'#69302a':'#924630')
   line(1115,near+5,1124,near+5+round((y-near)*.2),'#431f29')
   const c=['#ad4c28','#b75929','#984025'][i%3]
   r(1152,y,128,12,c);r(1152,y,128,2,'#df7932')
   r(1152,y+10,128,2,'#763328');r(1264,y+4,9+i%7,1,'#873824')
   r(1268+i%6,y+8,11,1,'#d27532')
  }
  g.restore()
  line(1110,421,1154,445,ink,7);line(1111,422,1154,446,'#643128',4)
  line(1111,422,1154,446,'#a8532b')
  post(1108,224,205);post(1149,231,220)
  for(let i=0;i<170;i++)r(1110+i,225,1,round(59-i*.15),'#1c102875')
  // Gable with a projecting rake, a deep eave and a supported verge.
  for(let i=0;i<58;i++){
   const y=round(i<17?227-3*i:176+(i-17)*1.48)
   r(1099+i,y,1,round(236+i*.18)-y,'#301b28')
   r(1099+i,y+4,1,round(229+i*.18)-y,i%7?'#613027':'#431f25')
  }
  // Louvered gable vent and knee brace under the projecting eave.
  for(let i=0;i<12;i++){
   const y=round(205+i*.17)
   r(1112+i,y,1,19,ink)
   if(i>0&&i<11)for(let j=0;j<4;j++)r(1112+i,y+2+j*4,1,1,copper)
  }
  line(1105,236,1110,253,ink,4);line(1105,236,1110,253,'#ac5027',2)
  line(1098,229,1115,177,ink,4);line(1099,229,1116,178,copper,2)
  line(1103,232,1145,240,ink,6);line(1104,233,1145,241,'#a44b27',2)
  for(let i=0;i<8;i++)line(1109+i*5,236+i,1109+i*5,241+i,'#482127',2)
  // Interlock the cedar shakes in offset rows, finishing the ridge
  // with a cap and the water edge with a narrow copper drip strip.
  r(1115,174,165,7,ink);r(1117,175,163,3,'#c36733');r(1117,175,163,1,sun)
  for(let j=0;j<7;j++){
   const y=180+j*8,x=1115+j*5
   for(let h=0;h<8;h++){
    const a=x+round(h*.625)
    r(a,y+h,1280-a,1,ink)
    for(let u=a,n=j;u<1280;n++){
     const w=n===j&&j%2?11:20+(n*7+j)%9
     const c=['#95412a','#7d3329','#9c442b','#853729','#ae542c'][(n+2*j)%5]
     if(h<6)r(u+1,y+h,w-1,1,h===5?'#cb692e':c)
     if(h===2||h===3)r(u+4,y+h,1,1,'#60202b')
     if(h===5)r(u+2,y+h,4+n%6,1,gold)
     if(h===6)r(u+2,y+h,w-4,1,'#52202a')
     u+=w
    }
   }
  }
  line(1114,176,1149,235,ink,6);line(1115,177,1150,236,'#b9562b',4)
  line(1116,177,1151,236,'#f69d4a',2)
  r(1148,235,132,15,ink);r(1150,236,130,10,'#914129')
  r(1150,236,130,2,gold);r(1150,238,130,1,copper);r(1154,243,21,1,'#5d2728')
  for(const x of [1153,1263]){
   r(x,249,10,10,ink);r(x+1,249,8,7,'#763327');r(x+1,249,3,7,'#ac512c');pin(x+4,253)
  }
  // Rope hung on two iron pegs. The life ring is viewed side-on.
  line(1121,276,1128,304,ink,3);line(1121,276,1128,304,'#e3aa66')
  line(1144,280,1136,304,ink,3);line(1144,280,1136,304,'#e3aa66')
  pin(1121,276);pin(1144,280)
  oval(1132,333,16,34,'#210f238a')
  const red=['#65212b','#aa271e','#d4451e','#fc7630']
  const ivory=['#945533','#bf9358','#f3c781','#ffedbb']
  for(let y=-36;y<=36;y++)for(let x=-17;x<=17;x++){
   const dx=x*2.16,dy=y-x*.22
   const d=Math.hypot(dx,dy)
   if(d<21||d>36)continue
   const band=Math.min(Math.abs(dx),Math.abs(dy))<6
   const shade=round(2-Math.abs(d-28)/4+(dx-dy)*(d-28)/160)
   const color=(band?ivory:red)[Math.min(3,Math.max(0,shade))]
   r(1133+x,329+y,1,1,d<22||d>35?ink:color)
  }
  for(const [x,y,u,v] of [[1121,308,1124,301],[1141,307,1146,315],[1122,342,1124,348],[1141,352,1145,347]]){
   line(x,y,u,v,'#572525',2);line(x,y,u,v,'#ffc981')
  }
  line(1128,364,1132,379,'#39202b',2);line(1129,364,1133,379,'#d29550')

  // Mortised front frame and inset leaf. Both jambs are vertical and
  // both rails parallel the landing. Each hinge pin bears on the jamb.
  r(1160,250,105,200,'#2d1821')
  post(1161,255,193);post(1253,255,193)
  r(1163,260,2,182,'#ec8536');r(1254,261,1,180,'#e28836')
  r(1159,253,107,14,ink);r(1161,255,103,8,'#a4502b');r(1161,256,103,1,gold)
  r(1173,267,79,179,'#102427')
  r(1175,269,76,175,'#275042')
  for(const y of [280,388]){
   const h=y===280?78:45
   r(1184,y,57,h,'#152529')
   for(let i=0;i<6;i++){
    const x=1186+i*9
    r(x,y+3,8,h-5,i%2?'#194338':'#20503e')
    r(x,y+3,1,h-5,'#416844')
    r(x+4,y+8+i*2,1,6+i,'#103731')
   }
   r(1184,y+h-1,57,1,'#699058');r(1183,y+h,58,1,'#142f2d')
   r(1182,y,1,h,'#527549')
  }
  r(1175,269,76,7,'#121d2a90');r(1176,276,1,163,'#588054')
  r(1249,277,1,165,'#162e29');r(1181,362,63,1,'#62834d')
  r(1191,374,29,1,'#19392d');r(1213,382,13,1,'#4a713d')
  r(1180,438,15,1,'#477146');r(1225,440,17,1,'#163a2d')
  for(let i=0;i<47;i++){
   const w=Math.min(1250-(1198+i),15)
   r(1198+i,441-i,w,1,'#f6bc4333')
   if(i<41)r(1207+i,441-i,3,1,'#fac8432b')
  }
  for(const y of [288,418]){
   r(1169,y-7,6,14,ink);r(1171,y-6,2,12,'#786259');r(1170,y-5,1,10,gold)
   r(1174,y-4,11,9,ink);r(1175,y-2,18,5,ink);r(1192,y-1,3,3,ink)
   r(1175,y-3,8,1,'#9e7850');r(1183,y-2,8,1,'#896053')
   pin(1179,y);pin(1188,y)
  }
  // Cast brass escutcheon. The separate padlock still follows the save.
  r(1237,367,12,21,ink);r(1238,368,10,18,'#955423');r(1238,368,9,1,sun)
  r(1239,369,1,16,'#d4842b');r(1242,379,2,5,ink);r(1241,379,4,3,ink)
  oval(1243,373,5,5,ink);oval(1243,373,4,4,'#be6829')
  r(1226,372,18,5,ink);r(1227,372,17,3,gold);r(1228,372,13,1,sun)
  // Rolled brass and a glimpse of the opposite shore in the glass.
  const cx=1213,cy=311
  oval(cx-1,cy+2,24,24,'#101527bf');oval(cx,cy,23,23,ink)
  oval(cx,cy,22,22,'#8d4728');oval(cx,cy-1,21,20,'#c2732f')
  oval(cx,cy-2,20,19,'#eda13b');oval(cx,cy,18,18,'#693824')
  for(let i=0;i<10;i++){
   const a=i*PI/5
   pin(cx+20*sin(a),cy+20*cos(a))
  }
  oval(cx,cy,17,17,ink)
  for(let j=-15;j<=15;j++){
   const w=round(Math.sqrt(15.3**2-j*j))
   r(cx-w,cy+j,2*w+1,1,j<-7?'#4887a5':j<-2?'#a6dce4':j<4?'#367590':j<9?'#4e9ab1':'#256280')
  }
  for(let i=-14;i<=14;i++){
   const h=round(3+2*cos(i*.56)+sin(i*3))
   r(cx+i,cy+3-h,1,h,'#174250');r(cx+i,cy+3,1,1,'#99ccbc')
  }
  r(1203,317,9,1,'#92e0dc');r(1216,320,8,1,'#84cfd0')
  line(1200,312,1210,299,'#f5fff972',2);line(1203,315,1215,299,'#efffff78')
  r(1206,305,4,1,'#f4feff');r(1207,304,1,3,'#f4feff')
  r(1199,295,5,1,sun);r(1222,293,4,1,sun);r(1219,330,2,1,sun)

  // Enamel nameplate and two brass fasteners, centred over the door.
  r(1169,236,89,27,'#211623');r(1170,237,87,23,'#8d4727')
  r(1171,238,85,21,'#f2b34e');r(1172,239,83,19,'#12383b')
  r(1172,239,83,1,'#347266');r(1172,238,64,1,'#ffdc80')
  for(const x of [1177,1249])pin(x,248)
  const letters=[[30,17,17,30,17,17,30],[14,17,17,17,17,17,14],
   [14,17,17,31,17,17,17],[31,4,4,4,4,4,4],[15,16,16,14,1,1,30]]
  letters.forEach((letter,i)=>letter.forEach((bits,j)=>{
   for(let k=0;k<5;k++)if(bits&(16>>k)){
    const x=1184+i*12+k*2,y=242+j*2
    r(x+1,y+1,2,2,ink);r(x,y,2,2,j<5?'#ffe4a3':'#f9bf6b')
   }
  }))

  // The threshold and four risers move slightly toward screen right
  // as they descend to the sand, in line with the end wall.
  r(1148,446,132,14,ink);r(1150,447,130,6,'#b8602d')
  r(1150,448,122,1,gold);r(1172,445,82,4,'#eb9842')
  r(1172,445,82,1,sun);r(1151,454,129,4,'#663127')
  for(let i=0;i<4;i++){
   const y=458+16*i,x=1156+5*i
   r(x-3,y,5,16,ink);r(x-2,y,3,14,'#7e3924')
   r(x,y,1280-x,16,ink);r(x,y+1,1280-x,7,copper)
   r(x+1,y+7,1280-x,7,'#884024')
   for(let j=0;j<6;j++){
    const u=1223-11*i-j
    r(u,y+j+1,30,1,'#ee8f3b');r(u+6,y+j+1,13,1,'#ffb744')
   }
   r(x+1,y+6,1280-x,1,'#ffbc57');r(x+5,y+3,15+i*2,1,'#9e4824')
   r(x+11,y+10,17+i*3,1,'#5b2823');r(x+19,y+11,19,1,'#602726')
   r(x+1,y+7,2,7,'#c5682c');r(1247-i*9,y+11,22,1,'#aa5527')
   pin(x+4,y+10);pin(1267,y+10)
  }
  if(tint){
   g.globalCompositeOperation='source-atop'
   if(tint===moonlight)SceneRaster.dusk(g,tint,.25)
   else r(left,top,tile.width,tile.height,tint)
   // At night the neighbouring lantern catches in the curved pane.
   if(tint===moonlight){
    r(1221,301,4,8,'#e6903757');r(1222,302,2,5,'#ffbc70a2')
    r(1222,303,1,3,'#ffe2a3');r(1224,310,2,1,'#ffa15987')
    r(1226,296,3,1,'#ffbd6bad');r(1232,305,1,4,'#f47d4782')
   }
  }
  return tile
 }
 function paint(g,s,t,night,dawn){
  const tint=night?moonlight:dawn?'#f5812948':s.rain>.1?'#18386445':''
  if(!tiles.has(tint))tiles.set(tint,build(tint))
  g.save();g.resetTransform()
  // The reflection belongs to the moving water, not the wall.
  g.fillStyle=night?'#0b153a70':'#34224070'
  const edge=BeachShore.shoreHeight(852,s,t)*4/3
  for(let i=0;i<15;i++){
   const y=450+i*3
   if(y+3>=edge)break
   const x=round(1111+2.5*i+3*sin(i*1.8+2*t))
   g.fillRect(x,y,1154-x,2)
  }
  // The last riser meets the sand. Keep its shadow fixed as the
  // reflection retreats behind the bracing in low water.
  g.fillStyle=night?'#0a122f73':'#34192a73'
  g.fill(new Path2D('M1149 470L1280 513V530H1153L1139 519L1134 495Z'))
  g.fillStyle=night?'#080d2695':'#24132695'
  g.fill(new Path2D('M1151 471L1176 509H1280V525H1162L1152 513L1144 491Z'))
  g.drawImage(tiles.get(tint),left,top)
  g.restore()
 }
 return {paint}
})()
