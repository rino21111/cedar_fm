/* A clear sightline from each perch. The bird and its perch use the
   original source grid. Only the more distant bank moves as we pan. */
window.OpticsLand=(()=>{
 'use strict'
 const {min,max,round,abs,sin,cos,floor}=Math
 const clamp=n=>max(0,min(1,n))
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 // A short stand of cedars. The last trees have a clear strip of sky
 // above them and each broken branch rests over the darker one below.
 function pine(g,x,y,h,width,sun){
  const {line,noise}=SceneRaster.pens(g)
  const draw=SceneRaster.shape(g),lean=sin(x*7)*width*.22
  const ink=sun?'#103555':'#134773',dark=sun?'#094857':'#115b72'
  const leaf=sun?'#116e61':'#1e787b',moss=sun?'#59903d':'#449980'
  const tip=sun?'#c4ca44':'#85b56a'
  line(x,y,x+lean,y-h,ink,max(1,round(h/41)))
  line(x+1,y,x+1+lean*.49,y-h*.49,sun?'#985135':'#386372')
  for(let i=9;i>=1;i--){
   const u=i*.1,root=x+lean*(1-u)
   for(const d of [-1,1]){
    const n=noise(x+i*3+d),w=(.59+n*.68)*(.14+u)*width
    const p=draw(root,y-h*(1-u)+d*(2*n-1)*h*.05,d*w/29,h*(.43+u*.7)/92)
    p(ink,-2,-7,8,-1,12,-3,14,0,22,2,26,6,30,7,34,13,27,10,25,12,19,7,20,13,13,9,12,15,6,9,-1,14)
    p(dark,-4,-5,6,-3,14,-3,16,0,23,2,30,9,23,7,23,9,15,5,12,10,6,5,-2,9)
    p(d>0?moss:leaf,-2,-5,7,-4,12,-7,12,-3,19,-3,19,0,24,0,28,6,22,3,16,3,12,1,10,4,3,0)
    if(n>.29&&d>0)p(tip,9,-4,13,-6,17,-4,21,-5,25,2,20,-1,14,-1)
   }
  }
  const top=draw(x+lean,y-h,width/20,h/80)
  top(dark,-4,18,-9,13,-4,14,-6,9,-2,10,0,-1,3,4,3,9,7,6,6,13,10,15)
  top(moss,0,-1,3,4,2,9,7,6,6,13,10,15,2,13,-2,9)
 }
 function rocks(g,x,y,r){
  const p=SceneRaster.shape(g)(x,y,r/50,r/50)
  p('#20304b',-31,1,-25,-11,-19,-13,-6,-24,7,-22,11,-18,21,-15,30,-1,15,2)
  p('#62596a',-27,-1,-17,-10,-11,-18,-4,-21,10,-19,20,-14,28,-1,17,-4,14,0,4,-5,-1,0)
  p('#be956e',-21,-8,-10,-20,2,-23,11,-17,17,-14,22,-7,9,-12,5,-6,-4,-11,-8,-7)
  p('#ffe3a1',-13,-16,-4,-23,8,-22,18,-13,6,-17,1,-14,-4,-18)
 }
 // Carry the exact profile down into the water. Rows form small steps
 // along the shore and lengthen toward the near edge of the reflection.
 function reflect(g,bank,x,y,w,h){
  const {dot,noise}=SceneRaster.pens(g)
  g.save()
  for(let j=0;j<h;){
   const rise=j/h,k=1+floor(noise(j+7)*(1.7+rise*4))
   const dx=round((noise(j)-.5)*(3+rise*36))
   g.globalAlpha=(1-rise)*(.84-.27*noise(j+71))
   g.drawImage(bank,x,y-j-3,w,2,x+dx,y+j,w,k)
   g.globalAlpha=1
   if(j%2)dot(x+noise(j+53)*w,y+j,'#a4efff90',13+31*noise(j+91))
   j+=k+floor(rise*noise(j+144)*4)
  }
  g.restore()
 }
 // In the glass the trail opening is wider than at walking scale. The
 // little point runs out below the third bare limb, facing the inlet.
 function point(){
  const g=layer(1280,392),{box,noise,dot}=SceneRaster.pens(g)
  const {wash,puff,ridge}=RidgeArt(g,169)
  box(0,0,1280,172,wash(0,102,'#1472cd','#a3e4ff'))
  for(const [x,y,z] of [[398,21,1.5],[434,8,1.8],[464,17,1.6],[486,36,1.1],[674,66,.5],[747,29,1.5],[770,21,1.65],[792,14,2],[818,37,1.56],[850,53,.86],[869,56,.62],[954,25,1.9]])puff(x,y,z,x<600?-1:1)
  for(let i=0;i<29;i++){
   const x=round(202+i*29+12*noise(i)),y=round(56+noise(i+26)*20)
   puff(x,y,.39+noise(i+57)*.64,i%2?1:-1)
   dot(x-13,y+13,'#e4f4ff85',34+noise(i+85)*37)
  }
  ridge([0,101,365,114,517,82,583,97,640,75,694,80,732,95,836,75,924,98,1280,78],wash(69,117,'#2d7dd0','#9bdafa'))
  ridge([0,96,429,92,517,119,596,94,635,102,679,97,796,118,852,89,970,107,1280,123],wash(86,137,'#2167b8','#91d1f6'),3)
  ridge([0,128,367,102,417,114,489,99,551,125,614,108,676,133,726,122,782,99,889,132,1280,111],wash(107,151,'#1b63a2','#89cfe3'),4)
  ridge([0,157,429,111,569,140,622,131,670,143,717,152,842,116,943,145,1280,156],wash(118,163,'#175984','#5ca7cd'),7)
  ridge([0,117,402,135,532,158,591,142,636,158,678,155,725,169,793,147,874,121,1280,163],wash(135,187,'#104272','#368ab7'),8)
  for(let j=0;j<14;j++)dot(358+j*37,118+noise(j+9)*36,'#b8e3ff70',24+noise(j+15)*73)
  BeachShore.offshore(g,null)
  const bank=layer(1280,223)
  for(let i=0;i<18;i++){
   const x=308+i*19,h=68+noise(i)*48-(x-336)*.11
   pine(bank,x,205,h,18+noise(i+11)*8,false)
  }
  for(let i=0;i<13;i++){
   const x=308+i*30
   pine(bank,x,210,(117-(x-321)*.22)*(.74+noise(i)*.6),27-i*.8,true)
  }
  for(let i=0;i<31;i++){
   const x=318+i*13+noise(i)*7
   rocks(bank,x,211+round(sin(i)*2),17+noise(i+60)*24)
   if(i%4<2)moss(bank,x-9,199+sin(i)*4,22+noise(i+8)*19,10)
   if(i%2)rocks(bank,x+9,214,6+noise(i+34)*14)
  }
  g.drawImage(bank.canvas,0,0)
  reflect(g,bank.canvas,302,214,437,128)
  return g.canvas
 }
 function inlet(){
  const g=layer(1280,454),{box}=SceneRaster.pens(g)
  const {wash}=RidgeArt(g,160)
  box(0,0,1280,161,wash(0,84,'#1c7cd9','#8cd4ff'))
  beachHills(g)
  box(0,160,1280,15,'#267bbb')
  box(302,160,652,1,'#8ad8fa')
  LakePines.paint(g)
  const sky=layer(1280,172)
  sky.drawImage(g.canvas,0,0)
  BeachShore.offshore(g,sky.canvas)
  return g.canvas
 }
 // The water is sampled before drawing the foreground. The last few
 // strips of cloud light are broken by the same gust as the reflection.
 function move(g,src,x,y,w,h,cx,sky,t){
  if(sky.calm)return
  const {noise,dot,box}=SceneRaster.pens(g)
  const wind=(1-.92*(sky.air?.still||0)),shine=(1-sky.rain*.96)*(1-(sky.air?.fog||0))
  g.save()
  for(let i=0;i<125;i++){
   const k=noise(i+35),u=round(x+noise(i)*w),v=round(y+5+k*h)
   const phase=sin(t*(1.51+noise(i+223))+.071*v+i)
   const run=round(13+32*noise(i+86))
   g.globalAlpha=abs(phase)*wind*.7
   g.drawImage(src,u,v,run,2,u+round(phase*(3+3*k)),v,run,2)
   if(i%2===0&&phase>.61){
    g.globalAlpha=(phase-.61)*wind*shine*1.7
    const a=cx+(noise(i+84)-.5)*(80+217*k)
    dot(a-4,v,'#fffeda',9)
    if(i%4===0)box(a,v-2,1,5,'#ffffff')
   }
  }
  g.restore()
 }
 let coveArt,water
 function cove(g,a,sky,t){
  const src=coveArt??=point()
  g.save()
  g.translate(-364+a.dx,76+a.dy);g.scale(1.85,1.88)
  g.fillStyle='#1472cd';g.fillRect(0,-68,1280,69)
  g.drawImage(src,0,0)
  move(g,src,461,218,505,151,773,sky,t)
  WeatherArt.high(g,sky.air,t,false,false,0,1280,649,144,-43)
  WeatherArt.low(g,sky.air,t,false,false,0,1280,657,165,117)
  g.restore()
 }
 function horizon(g,id,img,cam,t,sky){
  if(!Scene.art('lake'))return false
  if(id==='lake'){
   const src=water??=inlet()
   // More than a field's width of overrun, even at either pan limit.
   g.drawImage(img,0,0)
   g.save()
   g.translate(round(-220+cam.x*.116),round(-31+cam.y*.038))
   g.scale(1.5,1.75)
   g.drawImage(src,0,0,1280,323,0,0,1280,323)
   for(let i=323;i<451;i+=2){
    g.globalAlpha=(451-i)/128
    g.drawImage(src,0,i,1280,2,0,i,1280,2)
   }
   g.globalAlpha=1
   move(g,src,102,177,1084,190,773,sky,t)
   WeatherArt.high(g,sky.air,t,false,false,0,1280,707,115,-8)
   WeatherArt.low(g,sky.air,t,false,false,0,1280,720,155,129)
   g.restore()
   return true
  }
  if(id!=='offshore'&&id!=='island')return false
  const shore=Scene.art('offshore')
  if(!shore)return false
  const bank=LakeSports.fishing(shore,true),island=id==='island'
  g.save()
  if(island){
   g.translate(round(-616+cam.x*.125),round(-81+cam.y*.035))
   g.scale(2168/1280,1221/720)
  }else g.scale(1900/1280,1069/720)
  g.drawImage(bank,0,0)
  move(g,bank,9,214,1224,487,890,sky,t)
  WeatherArt.high(g,sky.air,t,false,false,0,1280,570,145,-20)
  WeatherArt.low(g,sky.air,t,false,false,0,1280,570,204,121)
  g.restore()
  if(island){
   g.save()
   g.scale(1672/1280,941/720)
   IslandPine.paint(g)
   g.restore()
  }
  return true
 }
 // A strip of warm cambium runs along each split. Follow the measured
 // upper contour, including the bare spots where a foot can land.
 function limb(g,path){
  const {box,dot,noise}=SceneRaster.pens(g)
  for(let i=1;i<path.length;i++){
   const [x,y,h]=path[i-1],[u,v,k]=path[i]
   for(let a=x;a<u;a++){
    const f=(a-x)/(u-x),b=round(y+f*(v-y)),r=round(h+f*(k-h))
    const knot=sin(a*.064)+sin(a*.148)*.55
    box(a,b,1,r,'#201b2a')
    if(r<5)continue
    box(a,b+1,1,r*.85,'#52262b')
    box(a,b+1,1,r*(.66+.065*knot),'#87412e')
    box(a,b+1,1,r*(.31+.081*knot),'#bd5f31')
    box(a,b+1,1,r*(.18+.043*knot),'#ef9948')
    if(knot>-.68)dot(a,b+1,'#ffdc8b')
    if(r>10){
     dot(a,b+r*.5+1.2*knot,'#582429')
     if(knot>0)dot(a,b+r*.47+.95*knot,'#dc7339')
     if(knot<.17)dot(a,b+r*.81+.66*knot,'#342031')
     if(noise(a)<.06)box(a,b+2,1,min(9,r*.22),'#985034')
    }
   }
  }
 }
 function moss(g,x,y,w,h){
  const {box,dot,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(x,y,w/41,h/19)
  p('#123b3c',0,6,3,-1,11,-4,18,0,26,-5,34,-3,41,4,37,8,34,5,29,12,27,6,18,10,17,16,14,7,9,11,5,5)
  p('#4f732b',0,4,5,-2,9,-4,17,-3,23,-5,28,-4,33,-6,42,2,33,1,29,8,27,2,18,5,15,11,14,3,8,6,6,2)
  for(let i=0;i<w*.54;i++){
   const a=x+noise(i+21)*w,b=y+h*(noise(x+9*i)*.46-.27)
   const k=2+3*noise(17*i)
   box(a,b,k,3,i%2?'#8aaf32':'#497531')
   dot(a+1,b-1,i%4?'#c6d547':'#ffe56a',k)
   if(i%5===0){
    const n=h*(.37+noise(14*i)*1.43)
    box(a,b,2,n,'#526623')
    box(a+2,b+n*.72,1,n*.42,'#95a53a')
    box(a+1,b+n,1,4,'#dfc74c')
   }
  }
 }
 // A drowned cedar. The kingfisher's toes fall on the upper splinter,
 // well forward of the damp moss and the waterline below it.
 function snag(g){
  const {line,box,noise,dot}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  p('#08253a8f',1431,496,1602,521,1673,552,1673,604,1555,570,1511,560,1442,522)
  for(let i=0;i<111;i++){
   const x=1440+noise(i+42)*232,y=518+(x-1440)*.32+noise(i)*57
   dot(x,y,i%3?'#257491ab':'#97634491',5+noise(i+2)*34)
  }
  limb(g,[[1431,487,9],[1457,496,19],[1502,497,31],[1547,503,39],[1596,510,48],[1643,512,57],[1674,517,68]])
  p('#38202a',1483,456,1489,459,1492,465,1498,461,1506,470,1512,469,1534,489,1582,514,1609,529,1551,519,1507,500,1475,461,1484,468)
  limb(g,[[1479,462,6],[1490,472,11],[1506,472,26],[1529,493,17],[1552,503,15],[1585,514,5]])
  for(const [x,y,u,v] of [[1444,493,1483,508],[1508,485,1548,510],[1479,509,1534,522],[1511,519,1589,537],[1601,544,1662,558]]){
   line(x-2,y+2,u,v+2,'#512729',3);line(x,y,u,v,'#ec964e',2)
   line(x+1,y,round((x+u)/2),round((y+v)/2),'#ffd678')
  }
  for(const a of [[1575,510,42,12],[1611,513,49,21],[1650,514,34,20]])moss(g,...a)
  for(let i=0;i<16;i++){
   const x=1400+i*19,y=508+max(0,x-1436)*.31
   dot(x,y+7*sin(i*9),'#8ddcebc3',6+19*noise(i))
   if(i%2)dot(x+5,y+3,'#fff6d5d0',7)
  }
  for(let i=0;i<3;i++)box(1397+i*11,521+i*4,19,1,'#72bfdc9f')
 }
 function pad(g,x,y,r){
  const {oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(x,y,r/38,r/38)
  oval(x,y+5,round(r),round(r*.39),'#074753dc')
  p('#394a23',-37,1,-34,-6,-26,-10,-13,-14,7,-15,26,-12,36,-6,38,2,34,10,15,15,4,16,-8,3,-5,15,-20,13,-33,8)
  p('#849826',-37,0,-33,-7,-18,-13,5,-16,22,-13,36,-8,37,1,32,7,17,12,7,13,-8,0,-6,13,-23,10,-34,6)
  p('#aebe31',-33,-5,-19,-12,4,-16,22,-12,35,-7,29,-4,19,-7,21,-3,5,-4,7,-2,-8,-2,-17,-6,-18,-3)
  p('#e6e75a',-20,-10,-11,-14,10,-15,21,-12,5,-13,-6,-11)
  p('#53612a',-8,0,25,-8,6,-2,25,4,4,2,12,10)
  p('#bfd340',-33,6,-9,0,-12,4,-25,8)
  p('#f0d350',-8,0,2,0,-3,2,3,10)
  p('#c8f5ad',-31,11,-22,11,-11,14,-20,15)
 }
 function lotus(g,x,y,z){
  const {oval,noise,dot}=SceneRaster.pens(g)
  for(let j=0;j<2;j++)for(const d of [-1,1])for(let i=0;i<4;i++){
   const p=SceneRaster.shape(g)(x,y+j*z*2,d*z*(1-.12*j),z*(1-.43*j))
   const a=3+i*7,b=-24+i*4
   p('#976274',0,2,a-6,b+8,a,b,a+3,b+9,a+2,b+16,7,4)
   p(i<2?'#ffc690':'#ffe0a6',1,1,a-4,b+6,a,b,a+2,b+8,a,b+15,8,3)
   p('#fff9de',4,1,a,b,a+2,b+8,a,b+14)
  }
  oval(x,y-4,round(6*z),round(4*z),'#ed8e25')
  for(let i=0;i<11;i++)dot(x+(noise(i)-.5)*13*z,y-4-noise(i+12)*5*z,'#ffec66',2)
 }
 function reeds(g){
  const {dot,noise}=SceneRaster.pens(g)
  for(let k=0;k<21;k++){
   const x=6+k*5,y=576+noise(k)*42,h=89+noise(k+34)*123,d=sin(k*11)*43
   const a=SceneRaster.shape(g)(x,y,d/24,h/129)
   a('#203a36',-3,0,-2,-29,3,-81,12,-112,25,-129,16,-105,10,-73,4,-21,4,0)
   a('#739133',-3,0,-2,-29,3,-81,12,-112,25,-129,14,-105,7,-70,3,-24)
   a('#dfcf43',-2,-29,3,-81,12,-112,25,-129,14,-108,5,-76)
   dot(x-9,y+4,'#bceaddcb',16)
  }
  for(const a of [[141,483,19],[157,520,26],[191,519,13],[227,560,23],[172,578,37],[45,623,29],[108,624,36],[33,657,39],[119,650,38]])pad(g,...a)
  lotus(g,168,517,.75);lotus(g,77,632,1.05)
 }

 const stamps=new Map()
 // Store the little pieces of foreground, not an extra full copy of
 // twenty landscapes. Their supports stay on a fixed source pixel.
 function patches(id,build){
  if(stamps.has(id))return stamps.get(id)
  const out=[]
  function patch(x,y,w,h,draw){
   const g=layer(w,h)
   g.translate(-x,-y)
   draw(g)
   out.push({tile:g.canvas,x,y})
  }
  build(patch)
  stamps.set(id,out)
  return out
 }
 // The dark undersides and the paired needles of a fresh shoot
 // are best seen in profile. Leave some sky between the tip and its fork.
 function fan(g,x,y,w,h,light=true){
  const draw=SceneRaster.shape(g)
  const p=draw(x,y,w/80,h/52)
  p('#112333',-2,-2,24,3,36,12,57,16,80,34,50,22,28,16,-3,5)
  p('#854831',0,-1,24,4,40,15,24,8)
  const {line,noise}=SceneRaster.pens(g)
  for(const [u,v,dx,dy] of [[7,2,36,-19],[12,9,24,31],[21,7,35,-15],[25,12,26,37],[37,15,32,25],[43,17,33,-11],[54,20,31,15]]){
   const X=x+u*w/80,Y=y+v*h/52
   const a=draw(X,Y,dx*w/2400,dy*h/1460)
   for(let i=0;i<11;i++){
    const f=noise(i+u)*.66+.12
    const z=X+dx*w*f/80,b=Y+dy*h*f/63
    const k=4+noise(i+dx)*6
    line(z,b,z+Math.sign(w)*k,b+Math.sign(dy)*k,i%3?'#10344a':light?'#afc637':'#4a9143',2)
   }
   a('#102a3e',0,-3,12,0,23,8,32,20,33,26,27,22,24,26,19,16,20,24,12,21,9,15,6,18,-1,9)
   a('#065053',1,-3,9,-6,20,3,23,2,30,8,31,16,25,12,27,20,18,11,16,14,9,8,12,14,7,14,2,9)
   a(light?'#62932d':'#237558',1,-1,10,-5,17,1,23,-2,30,4,25,5,15,3,17,8,11,7)
   a(light?'#b2c538':'#74a63c',9,-4,16,-5,20,-1,26,-5,30,1,23,0,24,4,16,2)
   if(light&&dy<0)a('#ffe268',21,-2,26,-6,31,1,26,-2)
  }
 }
 function chisels(g,x,y){
  // A pocket in old bark, rough edges above the entrance and fresh
  // orange chips still caught in the vertical seams beneath it.
  const p=SceneRaster.shape(g)(x,y)
  p('#40212a',-52,-83,-29,-35,-24,-58,-17,-44,-6,-80,4,-72,1,-32,5,-13,-1,16,6,52,-7,88,-18,30,-33,52,-29,22,-40,8,-35,-18)
  p('#66372d',-47,-68,-30,-32,-17,-42,-4,-64,-3,-45,-8,-34,2,-19,-6,19,-1,48,-11,26,-18,4,-27,16,-32,-11)
  p('#a15631',-32,-33,-14,-31,-7,-44,-8,-22,-13,-21,-6,0,-15,15,-19,5,-24,9,-27,-9)
  p('#ec9d4e',-24,-28,-18,-27,-11,-35,-15,-20,-11,-8,-19,1,-20,10,-25,-1)
  p('#291822',-27,-23,-20,-26,-14,-23,-13,-7,-17,2,-27,-3,-29,-16)
  p('#151325',-25,-21,-18,-24,-15,-19,-17,-5,-22,-9,-27,-6)
  p('#e68b42',-11,11,-6,8,-8,32)
  p('#ffca76',-26,-1,-20,1,-18,6,-27,2)
  p('#9b502a',-13,-53,-8,-89,-4,-93,-4,-67)
  p('#bf6e39',-23,16,-19,9,-22,42,-28,51)
 }
 function poppies(g,x,y,z=1){
  const draw=SceneRaster.shape(g),{line,dot}=SceneRaster.pens(g)
  for(const [u,v,h,k] of [[22,-29,77,.82],[68,-7,62,.57],[45,-44,117,1],[-65,12,55,.57]]){
   const a=x+u*z,b=y+v*z
   line(a,b,a-12,b+h*z,'#274629',4)
   line(a+1,b,a-11,b+h*z,'#a4ba35',2)
   const p=draw(a,b,k*z,k*z)
   p('#466534',-7,53,-18,49,-18,42,-27,30,-14,34,-11,41,-4,42,5,35,12,31,10,41,3,48)
   p('#adc534',-5,48,3,37,13,31,4,43)
   p('#972028',-18,-7,-10,-10,-3,-7,4,-12,13,-12,20,-6,18,2,9,10,-6,10,-13,6)
   p('#e5371d',-19,-8,-10,-13,-5,-9,1,-18,11,-19,21,-11,17,-1,14,5,10,8,4,6,0,10,-8,7,-13,4)
   p('#ff7832',-20,-6,-17,-11,-10,-14,-3,-8,4,-18,13,-18,17,-11,8,-16,2,-9,11,-8,2,-3,-1,2,-11,-7)
   p('#491830',-6,0,-6,-5,0,-7,3,-4,8,-6,6,-1,1,2)
   p('#ffe17a',-8,-5,-1,-9,4,-7,0,-4)
   dot(a+6,b-7,'#ffe06b',2)
  }
 }
 function peg(g,x,y,r=5){
  const {oval,dot}=SceneRaster.pens(g)
  oval(x,y+1,r+1,r+1,'#251926');oval(x,y,r,r,'#714039')
  oval(x,y-1,r-1,r-1,'#b07548');dot(x-2,y-r+1,'#ffde8a',r)
  dot(x-r+1,y,'#40252a',2*r-2)
 }
 function timber(g,x,y,w,h,dy=0){
  const p=SceneRaster.shape(g)(x,y)
  const {line,dot,noise}=SceneRaster.pens(g)
  p('#20192a',-2,0,w,dy,w,dy+h,-2,h)
  p('#8c482a',1,1,w-2,dy+1,w-2,dy+h-4,1,h-4)
  p('#c47a43',1,2,w-2,dy+2,w-2,dy+7,w*.4,8+dy*.4,2,6)
  for(let i=0;i<w/4;i++){
   const u=noise(i)*w,b=noise(i+37)*(h-4),r=min(4+noise(3*i)*22,w-u)
   line(x+u,y+b+dy*u/w,x+u+r,y+b+dy*(u+r)/w,i%4?'#4a252646':'#eeb76878')
  }
  line(x+3,y+1,x+w-4,y+1+dy,'#ffdb8b')
  for(const u of [9,w-10])peg(g,x+u,y+dy*u/w+h*.43,4)
 }
 function spool(g,x,y){
  const {box,dot,oval}=SceneRaster.pens(g)
  box(x-4,y,8,31,'#1a2232')
  box(x+1,y+3,2,28,'#bca174')
  for(const v of [0,10]){
   oval(x,y+v+9,11,6,'#182138')
   oval(x,y+v+7,9,5,'#5c7592')
   box(x-7,y+v+1,15,6,'#8999a7')
   box(x-5,y+v+1,6,6,'#bed9d9')
   dot(x-5,y+v+1,'#fff5c8',7);dot(x-7,y+v+6,'#efe7cc',10)
  }
 }
 function copper(g,x,y,w,dy=0,steel=false){
  const {line,dot,noise}=SceneRaster.pens(g)
  const colors=steel?['#172339','#536470','#8a8c7a','#394451']:['#3c1927','#9e422d','#d46d3c','#7b2924']
  for(let i=0;i<w;i++){
   const n=i/w,b=y+dy*n,h=i%87
   line(x+i,b,x+i,b+22,colors[0])
   line(x+i,b+2,x+i,b+17,h<4?colors[1]:colors[2])
   line(x+i,b+7,x+i,b+17,h<3?colors[0]:colors[1])
   line(x+i,b+13,x+i,b+17,h<8?colors[1]:colors[3])
   if(h===3)line(x+i,b+2,x+i,b+19,'#dc9c6d')
   if(sin(i*.049)+sin(i*.21)>-.33)dot(x+i,b+2,'#ffdc91')
   if(noise(i)>.94)dot(x+i,b+9,'#542d30',4)
   if(h===73)peg(g,x+i-5,b+11,3)
  }
 }
 // The high light on a snow cap falls away into lilac along its lip.
 function crag(g,x,y,w,h,snow=false){
  const p=SceneRaster.shape(g)(x,y,w/94,h/44)
  p('#22233e',-51,31,-37,12,-19,3,-5,0,13,0,38,10,50,25,45,36,23,40,-4,45,-36,39)
  p('#44405c',-48,30,-31,12,-5,2,10,1,35,11,47,27,35,33,17,26,13,35,-5,40,-19,33,-33,35)
  p('#82707a',-37,21,-20,6,2,1,27,8,41,20,28,16,20,22,11,16,3,26,-7,20,-12,29,-25,23,-40,30)
  p(snow?'#728cca':'#bc986b',-36,19,-20,5,-9,2,7,1,23,7,34,17,12,12,-1,21,-6,15,-19,22,-13,14)
  p(snow?'#cadcff':'#f2c67c',-34,18,-24,6,-4,0,10,0,30,6,39,15,24,11,20,17,1,12,-7,17,-13,11)
  p(snow?'#fffceb':'#ffeca3',-31,12,-16,2,1,0,12,0,22,5,10,6,-2,4,-8,9,-15,8)
  p('#332b43',-16,38,-6,32,-3,22,8,18,5,24,-2,26,-1,34)
  p('#68687a',30,21,23,29,29,38,29,30,37,27)
 }
 function shorePatch(g){
  // Mirror Lake at Camp Sundown. Cool the blown highlights over the
  // swimming lane. Keep the pads, shore foam and bell on the near bank.
  const {box,dot,noise}=SceneRaster.pens(g)
  const {wash}=RidgeArt(g,0)
  const gradient=wash(328,775,'#206f9e','#30a8a1')
  for(let y=324;y<785;y++){
   const a=clamp((y-324)/70)*clamp((780-y)/160)
   const end=round(705-max(0,y-411)*.32+7*sin(y*.11))
   const start=round(88+175*clamp((y-459)/114)+4*sin(y*.14))
   for(let i=start;i<end;i+=8){
    g.globalAlpha=.87*a*clamp((i-start)/88)*clamp((end-i)/80)
    box(i,y,8,1,gradient)
   }
  }
  g.globalAlpha=1
  for(let i=0;i<170;i++){
   const x=108+noise(i)*467,y=347+noise(i+120)*278
   if(x<286&&y>542)continue
   const w=4+noise(i+93)*46
   box(x,y,w,1+i%3,i%4?'#74d8e550':'#10375c38')
   dot(x+w*.55,y-1,i%7?'#8cdff295':'#fffac9',w*.35)
  }
  for(const a of [[77,581,32],[134,596,24],[54,686,44],[153,664,47],[205,673,30],[238,691,17]])pad(g,...a)
  lotus(g,147,661,1.26)
 }
 function foreground(id,patch){
  if(id==='lake'){
   patch(1388,415,284,231,snag)
   patch(0,329,260,379,reeds)
  }else if(id==='trail'){
   // The old six limbs register to 24 distinct landing spots.
   patch(325,81,1060,773,g=>{
    limb(g,[[402,227,39],[472,211,34],[519,209,33],[560,213,32],[612,224,36],[656,225,28],[695,218,28],[762,202,29],[803,212,23],[852,223,17],[889,220,11],[944,207,5]])
    limb(g,[[1016,155,4],[1107,168,11],[1145,170,11],[1203,159,9],[1284,170,18]])
    limb(g,[[962,379,4],[990,384,9],[1046,387,8],[1082,394,13],[1157,375,15],[1194,371,16],[1231,366,22],[1281,377,21]])
    limb(g,[[397,475,33],[457,459,28],[517,451,23],[579,467,19],[629,466,21],[714,457,13],[753,462,11],[793,457,7]])
    limb(g,[[396,654,23],[468,648,15],[545,657,11],[620,665,3]])
    limb(g,[[794,603,4],[827,608,9],[881,618,14],[930,626,21],[970,624,24],[1017,630,22],[1086,627,30],[1157,608,26],[1205,602,33],[1256,593,40],[1316,595,54]])
    limb(g,[[410,797,32],[466,787,31],[532,789,28],[603,795,27],[652,798,23],[687,800,20],[723,799,11],[762,777,11],[814,771,5]])
    for(const a of [[396,222,53,23],[593,228,38,22],[1200,373,26,11],[433,461,25,18],[1025,632,54,24],[1216,599,43,24],[506,789,29,13]])moss(g,...a)
    for(const a of [[391,253,87,68],[413,259,137,84],[447,262,104,113],[1244,385,-81,75],[1260,393,-116,48],[425,490,102,79],[1242,622,-128,82],[1220,624,-64,112],[1170,635,-142,66],[1216,141,118,-53]])fan(g,...a)
   })
  }else if(id==='falls'){
   patch(243,31,417,167,g=>{
    for(const a of [[324,63,51,28],[419,80,37,20],[499,100,26,19],[566,84,21,15]])moss(g,...a)
    fan(g,296,89,110,117,false);fan(g,289,97,63,79)
   })
   patch(322,345,120,80,g=>{crag(g,379,367,96,47);moss(g,348,375,24,12)})
  }else if(id==='island'){
   patch(1011,105,241,127,g=>{
    limb(g,[[1027,151,6],[1072,158,11],[1103,152,14],[1121,148,15],[1184,129,12],[1232,121,7]])
    fan(g,1086,161,-65,53)
   })
  }else if(id==='camp'){
   patch(0,319,736,505,shorePatch)
   patch(1117,329,323,145,g=>{
    timber(g,1180,356,35,81);timber(g,1389,356,36,81)
    timber(g,1157,374,281,33)
    for(const x of [1280,1295]){
     copper(g,x,368,12,0,true);peg(g,x+6,392)
    }
   })
  }else if(id==='yard'){
   patch(529,107,246,145,g=>{
    timber(g,631,124,46,84);timber(g,570,156,178,22)
    for(const x of [583,612,716,734])spool(g,x,128)
    peg(g,655,166,6);peg(g,652,188,4)
   })
   patch(470,277,141,273,g=>chisels(g,547,423))
  }else if(id==='meadow'){
   patch(92,567,100,55,g=>timber(g,119,578,41,34))
   patch(617,331,147,236,g=>chisels(g,692,439))
   patch(1662,605,288,258,g=>poppies(g,1758,724,1.49))
  }else if(id==='shed'){
   patch(315,152,885,192,g=>{
    copper(g,533,250,669,1)
    moss(g,545,250,52,22)
    fan(g,703,189,112,76)
   })
   patch(331,612,123,109,g=>timber(g,366,617,46,89))
  }else if(id==='halt'||id==='haltline'){
   patch(1340,161,301,238,g=>{
    const {box,dot,noise}=SceneRaster.pens(g)
    for(let u=-65;u<=66;u++){
     const x=1478+u,y=203+round(71-Math.sqrt(71*71-u*u))
     box(x,y,1,16,'#182131')
     box(x,y+2,1,11,'#1e504b');box(x,y+3,1,3,'#408068')
     if(noise(u)>.18)dot(x,y+2,u<32?'#fff297':'#a79651')
    }
    for(const x of [1436,1521]){
     copper(g,x-5,210,10,3,true)
     peg(g,x-1,222)
    }
   })
   patch(120,129,262,142,g=>{
    timber(g,148,208,179,21,1)
    for(const x of [176,212,278,312])spool(g,x,179)
   })
   patch(0,299,439,250,g=>{
    copper(g,-15,327,426,108)
    moss(g,246,388,36,17)
   })
  }else if(id==='station'){
   patch(0,310,370,103,g=>copper(g,0,342,364,-1,true))
   patch(919,107,621,152,g=>{
    copper(g,919,143,608,0,true)
    for(const x of [1083,1402])peg(g,x,174,9)
   })
   patch(1551,550,276,127,g=>{copper(g,1580,577,235,0,true);peg(g,1608,610,12)})
  }else if(id==='summit'){
   patch(0,835,324,206,g=>{
    limb(g,[[0,881,53],[46,872,43],[100,876,27],[159,891,18],[221,875,9],[269,874,4]])
    fan(g,19,901,121,87,false);fan(g,104,903,101,97);fan(g,196,905,86,51)
   })
  }else if(id==='ravine'){
   patch(1015,276,130,219,g=>chisels(g,1100,376))
   patch(1342,841,243,126,g=>{
    crag(g,1457,879,151,72)
    moss(g,1394,901,46,28);moss(g,1489,894,34,18)
   })
  }else if(id==='fork'){
   patch(1596,405,250,211,g=>{
    crag(g,1709,480,129,55)
    crag(g,1692,450,82,35)
    crag(g,1695,427,53,28)
   })
   patch(1032,767,215,263,g=>poppies(g,1112,890))
   patch(1112,682,283,178,g=>{crag(g,1217,719,186,85);moss(g,1241,738,52,31)})
   patch(626,611,201,173,g=>{crag(g,706,668,108,64);moss(g,671,677,31,28)})
  }else if(id==='timberline'){
   patch(86,178,407,221,g=>{
    limb(g,[[107,305,19],[191,279,23],[243,271,21],[318,293,17],[372,287,11],[405,277,5]])
    fan(g,222,279,84,-91);fan(g,275,292,-96,57);fan(g,351,295,97,58)
   })
   patch(2420,818,275,177,g=>crag(g,2545,843,183,96))
  }else if(id==='highwire'){
   patch(2701,451,400,247,g=>{
    const p=SceneRaster.shape(g)(2924,548)
    p('#232e4b',-86,132,-64,28,-18,11,46,17,88,41,73,70,62,55,48,69,52,125,34,154,19,115,-21,95,-26,121,-35,96)
    p('#385680',-78,114,-56,28,17,23,43,56,31,106,19,86,-10,77,-14,54,-44,72,-53,86,-53,50)
    p('#749bae',-74,102,-51,34,-21,23,-36,76,-34,39,-59,57)
    crag(g,2924,548,139,57)
    moss(g,2863,560,41,22);moss(g,2938,554,69,52)
    poppies(g,2975,552,.61)
   })
  }else if(id==='crest'){
   patch(2450,564,274,182,g=>{
    crag(g,2583,636,175,99,true)
    crag(g,2605,592,125,68,true)
   })
   patch(846,299,389,143,g=>{
    copper(g,884,334,164,-1)
    const p=SceneRaster.shape(g)(969,334,.81,1)
    p('#aebeff',-116,16,-109,-8,-85,-16,-15,-9,35,-17,96,-5,103,22,89,10,82,15,66,4,5,1,-29,8,-77,2,-80,9)
    p('#fff5d5',-108,5,-95,-11,-25,-9,39,-17,76,-9,93,0,38,-5,3,1,-63,-4)
   })
   patch(1257,775,402,175,g=>{
    const p=SceneRaster.shape(g)(1427,848)
    p('#9db5eb',-139,43,-53,21,-14,4,34,-2,86,1,54,8,92,11,-38,25,-19,28)
    p('#fff8dc',-122,25,-36,4,15,4,-3,11,-42,13)
    crag(g,1535,814,97,48,true)
   })
  }else if(id==='saddle'){
   patch(1311,634,526,223,g=>{
    crag(g,1418,699,129,57,true)
    crag(g,1641,708,168,62,true)
    crag(g,1731,740,97,54)
   })
  }
 }
 // The rock faces, paths and bridge have no actors in their
 // paint pass. Reuse that exact plane at its native scale. Let the
 // original mountain painting show through all of the skyline holes.
 const shared=new Set(['meadow','ravine','timberline','fork','saddle','crest'])
 let terrain
 function rooms(g,id){
  if(!shared.has(id)||!window.RoomArt?.get)return
  const state={room:id,[id+'Art']:'refined'}
  const pass=RoomArt.get(state)
  if(!pass?.paint)return
  const {width,height,crop}=CedarHabitat.sites[id]
  if(terrain?.id!==id){
   const ground=layer(id==='meadow'?1280:2160,id==='fork'?1440:720)
   pass.paint(ground,state,id)
   terrain={id,tile:ground.canvas}
  }
  const tile=terrain.tile
  if(crop)g.drawImage(tile,0,0,tile.width,round(tile.height*crop[3]/941),0,0,width,height)
  else g.drawImage(tile,0,0,width,height)
 }
 // The high valley carries a long, thin bank of cloud below a circling
 // bird. Pin each opening to a saddle and let only the free end travel.
 const heights={
  crag:[104,110,2620,269],crest:[1270,108,1510,324],saddle:[230,133,1918,143],
  highwire:[737,230,1810,334],timberline:[500,87,1911,184],summit:[380,79,1460,213]
 }
 function wisps(g,id,t,sky){
  const [x,y,w,h]=heights[id],{dot,noise}=SceneRaster.pens(g)
  const wind=sky.calm?0:t*.52
  g.save()
  for(let i=0;i<14;i++){
   const k=i*23+x,u=x+w*noise(k),v=y+h*noise(k+47)
   const z=.51+noise(k+86),end=round(u+z*145+24*sin(wind*.23+i))
   g.globalAlpha=(.27+.52*sky.rain)*(.68+.32*cos(.26*wind+i))
   for(let a=round(u);a<end;a+=4){
    const d=(a-u)/(end-u),q=sin(d*Math.PI)
    const b=round(v+7*q+2*sin(10*d))
    const j=round(q*(3+z*3+3*sin(.11*a)))
    if(j<1)continue
    g.fillStyle='#96d9fb';g.fillRect(a,b-j,4,j)
    dot(a,b-j,'#fff5df',4);dot(a,b+1,'#cdeaff',4)
   }
   dot(u+32,v+11,'#ffeac2',z*48)
   dot(end-21,v+4,'#b6e0ff',z*60)
  }
  g.restore()
 }
 function close(g,id,sky,t){
  if(heights[id])wisps(g,id,t,sky)
  const tiles=patches(id,patch=>foreground(id,patch))
  for(const {tile,x,y} of tiles)g.drawImage(tile,x,y)
 }
 return {horizon,cove,rooms,close}
})()
