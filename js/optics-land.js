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
 let coveArt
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
   // Share the painted ridge with the angler. Keep the kingfisher's
   // log and the reeds on the original, full resolution photo grid.
   const src=LakeSports.fishing(img,false)
   g.drawImage(img,0,0)
   g.save()
   g.scale(1672/1280,941/720)
   g.drawImage(src,0,0,1280,256,0,0,1280,256)
   for(let i=256;i<296;i+=2){
    g.globalAlpha=(296-i)/40
    g.drawImage(src,0,i,1280,2,0,i,1280,2)
   }
   g.globalAlpha=1
   move(g,src,180,214,834,318,773,sky,t)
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
 function peg(g,x,y,r=5){
  const {oval,dot}=SceneRaster.pens(g)
  oval(x,y+1,r+1,r+1,'#251926');oval(x,y,r,r,'#714039')
  oval(x,y-1,r-1,r-1,'#b07548');dot(x-2,y-r+1,'#ffde8a',r)
  dot(x-r+1,y,'#40252a',2*r-2)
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
  // Branches, signs and cut wood in the source are registered to
  // each bird's feet. Leave their weathered edges visible through
  // the lens. Add support only where a new layer changes the perch.
  if(id==='island'){
   patch(1011,105,241,127,g=>{
    limb(g,[[1027,151,6],[1072,158,11],[1103,152,14],[1121,148,15],[1184,129,12],[1232,121,7]])
    fan(g,1086,161,-65,53)
   })
  }else if(id==='camp'){
   patch(0,319,736,505,shorePatch)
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
  }else if(id==='station'){
   patch(0,310,370,103,g=>copper(g,0,342,364,-1,true))
   patch(919,107,621,152,g=>{
    copper(g,919,143,608,0,true)
    for(const x of [1083,1402])peg(g,x,174,9)
   })
   patch(1551,550,276,127,g=>{copper(g,1580,577,235,0,true);peg(g,1608,610,12)})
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
   const paint=pass.lens||pass.paint
   paint(ground,state,id)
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
