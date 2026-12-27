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
 // Lake boulders, sunlit from the upper left. A low slab, a round one and a
 // cracked block, so that a run of them never looks stamped.
 function rocks(g,x,y,r,kind=0){
  const p=SceneRaster.shape(g)(x,y,r/50,r/50)
  const {box,noise}=SceneRaster.pens(g),ink='#3b3f5c',shade='#62596a',mid='#8d7371',warm='#be956e',sun='#ffe3a1'
  if(kind===1){
   p(ink,-42,1,-40,-6,-32,-13,-17,-18,4,-17,24,-12,38,-5,43,1)
   p(shade,-41,0,-39,-6,-31,-12,-17,-17,4,-16,23,-11,37,-5,42,0)
   p(mid,-39,-4,-31,-12,-17,-17,-4,-17,-9,-9,-20,-4)
   p(warm,-31,-12,-17,-17,4,-16,23,-11,31,-7,14,-9,-2,-9,-20,-7,-34,-7)
   p(sun,-29,-13,-17,-17,3,-16,17,-13,2,-13,-16,-11)
  }else if(kind===2){
   p(ink,-27,1,-29,-13,-23,-26,-9,-32,6,-31,18,-24,25,-11,27,1)
   p(shade,-26,0,-28,-13,-22,-25,-9,-31,6,-30,17,-23,24,-11,26,0)
   p(mid,-26,0,-28,-13,-22,-25,-9,-31,-5,-20,-9,-9,-7,0)
   p(warm,-26,-9,-22,-25,-9,-31,5,-30,0,-22,-9,-18,-14,-8)
   p(sun,-20,-24,-9,-31,5,-30,12,-26,0,-25,-10,-22,-17,-17)
   p(ink,4,-29,7,-19,3,-10,6,0,3,0,0,-10,4,-19,1,-29)
  }else{
   p(ink,-33,1,-34,-9,-27,-20,-12,-26,5,-25,20,-19,30,-7,32,1)
   p(shade,-32,0,-33,-9,-26,-19,-12,-25,5,-24,19,-18,29,-7,31,0)
   p(mid,-32,-3,-33,-9,-26,-19,-12,-25,2,-24,-6,-13,-17,-6)
   p(warm,-29,-12,-24,-19,-12,-25,5,-24,17,-18,9,-16,-3,-15,-13,-10)
   p(sun,-22,-19,-12,-25,4,-24,11,-21,0,-20,-11,-17)
  }
  // Lichen and small breaks in the face, following the lie of the stone.
  const tall=[21,14,28][kind]*r/50,wide=[27,36,22][kind]*r/50
  for(let i=0;i<r*.8;i++){
   const v=noise(x+i*7),half=wide*(1-v*v*.75),u=(noise(x*3+i)-.5)*2*half
   box(x+u,y-1-v*(tall-2),1+floor(noise(i+x)*4),1,u<half*.1?(i%3?'#d9ae7c':'#a07f72'):i%3?'#544c62':'#80706f')
  }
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
  // Big stones stand at the back. They shrink toward the end of the point,
  // where the last ones sit apart in the shallows.
  const tail=x=>clamp((742-x)/150)
  for(let i=0;i<15;i++){
   const x=round(306+i*28+noise(i+3)*14),size=(38+noise(i+60)*22)*(.34+.66*tail(x))
   rocks(bank,x,213,size,floor(noise(i*5+2)*3))
   if(noise(i+17)<.8*tail(x)+.1)moss(bank,x-size*.42,212-size*(.4+noise(i+8)*.12),size*.8,10)
  }
  for(let i=0;i<20;i++){
   const x=round(300+i*21+noise(i+31)*16)
   if(noise(i+44)>.27)rocks(bank,x,215-floor(noise(i+9)*2),(13+noise(i+34)*17)*(.45+.55*tail(x)),floor(noise(i*7+5)*3))
  }
  rocks(bank,729,214,13,1)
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
 // The rock faces, paths and bridge have no actors in their
 // paint pass. Reuse that exact plane at its native scale. Let the
 // original mountain painting show through all of the skyline holes.
 const shared=new Set(['meadow','ravine','timberline','fork','saddle','crest'])
 let terrain
 // The camp is new from the far shore to the bell. Use all of it.
 let campsite,painting
 function*pitch(img){
  const tile=layer(1280,720)
  tile.drawImage(SceneRaster.prepare(img,1280,720),0,0)
  yield*RoomArt.get({room:'camp',campArt:'refined'}).steps(tile)
  CampSundown.hang(tile)
  campsite=tile.canvas
 }
 // One part for each call, while he stands on the shore.
 function ahead(){
  const img=Scene.art('camp')
  if(campsite||!img)return false
  painting??=pitch(img);painting.next()
  return true
 }
 function camp(g,img){
  painting??=pitch(img)
  while(!campsite)painting.next()
  const {width,height,crop}=CedarHabitat.sites.camp,u=1280/1672,v=720/941
  g.drawImage(campsite,crop[0]*u,crop[1]*v,crop[2]*u,crop[3]*v,0,0,width,height)
 }
 // The corner of the driveway, facing the lake as it does in the room.
 // The inlet and its weather lie behind a gap between the cedars.
 let corner
 function driveway(g,img,sky,t){
  if(!corner){
   corner=layer(1280,720)
   corner.save();corner.translate(1280,0);corner.scale(-1,1)
   corner.drawImage(SceneRaster.prepare(img,1280,720),0,0)
   corner.restore()
   YardView.paint(corner)
   YardCabin.paint(corner)
  }
  const {width,height,crop}=CedarHabitat.sites.yard
  const w=crop[2]*1280/1672,h=crop[3]*720/941,x=1280-w
  g.save()
  g.beginPath();g.rect(0,0,width,height);g.clip()
  g.scale(width/w,height/h);g.translate(-x,0)
  g.save();g.scale(4/3,4/3)
  // The lens has its own evening. It shades this with the trees.
  Inlet.draw(g,{room:'yard',yardArt:'refined',minute:640,rain:sky.rain,air:sky.air,calm:sky.calm,discover:{}},{},t,false)
  g.restore()
  g.drawImage(corner.canvas,0,0)
  g.restore()
 }
 function rooms(g,id,img,sky,t){
  if(!window.RoomArt?.get)return
  if(id==='camp')return camp(g,img)
  if(id==='yard')return driveway(g,img,sky,t)
  if(!shared.has(id))return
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
 }
 return {ahead,horizon,cove,rooms,close}
})()
