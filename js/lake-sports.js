/* Two bearings across Cedar Lake. The same shallows continue under the
   skipping stones. Open water looks back at the cabin and its jetty.
   Paint before weather, the live float, splashes and the angler's hands. */
window.LakeSports=(()=>{
 'use strict'
 const {round,sin,max}=Math
 const cache=new WeakMap()
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 function valley(g,base,deep){
  const {box,dot,noise,line}=SceneRaster.pens(g)
  const {wash,puff,ridge}=RidgeArt(g,base)
  box(0,0,1280,base,wash(0,116,'#1976d9','#abe8ff'))
  for(const [x,y,z] of (deep?
   [[3,25,1.8],[38,19,1.35],[98,24,1.5],[256,28,1.9],[287,14,2.4],[345,44,1.26],[451,37,1.1],
    [623,25,1.7],[659,6,2.3],[693,25,1.9],[747,27,1.8],[961,45,.92],[1128,31,1.7],[1169,15,2.2],[1207,23,1.4]]:
   [[37,33,1.6],[146,36,1.5],[178,17,2.1],[220,7,2.5],[262,32,1.7],[387,32,1.5],[417,10,2.6],[455,30,1.7],
    [599,27,1.34],[627,14,2],[667,28,1.81],[742,44,1.25],[941,32,1.35],[980,37,1.44],[1180,20,1.6],[1232,14,2.1]]))
   puff(x,y,z,x<500?-1:1)
  for(let i=0;i<73;i++){
   const x=round(18*i),z=.3+.8*noise(i)
   puff(x,round(77-z*24+6*sin(i)),z,i%2?1:-1)
   if(i%2)dot(x-19,20+49*noise(i+31),'#f6f8fca8',7+noise(i)*34)
  }
  ridge([0,72,94,90,175,68,312,103,418,75,518,95,669,71,805,97,968,73,1090,108,1241,74,1280,91],wash(76,127,'#398fd6','#b1deff'))
  ridge(deep?[0,72,83,82,175,121,315,81,437,106,615,91,782,127,903,86,1028,117,1212,77,1280,91]:
   [0,80,174,113,334,79,488,105,628,79,804,123,964,91,1036,77,1076,81,1206,114,1280,86],wash(77,155,'#205eb2','#92d6ff'),3)
  if(!deep){
   // The pulsing lamp in lakeView is at (.809,.03) in the uncropped frame.
   for(const side of [-1,1]){
    line(1035,22,1035+side*8,76,'#482f46',2)
    line(1035,22,1035+side*26,84,'#44567588')
    for(let j=0;j<5;j++){
     const y=31+9*j
     line(1035-side*(j+1),y,1035+side*(j+2),y+9,'#754253')
     box(1035-j-2,y,5+j*2,1,'#60384f')
    }
   }
   box(1035,22,2,52,'#ed7658');box(1034,21,4,4,'#ff6142')
   for(const x of [1029,1038]){box(x,32,5,10,'#ac3f42');box(x,32,2,6,'#ffe4c2')}
  }
  ridge([0,101,193,131,328,99,423,129,538,108,706,144,914,104,1071,127,1280,85],wash(92,166,'#1963aa','#85cced'),6)
  ridge(deep?[0,143,194,116,405,163,556,110,721,103,946,160,1122,109,1280,124]:
   [0,99,115,154,324,129,487,158,621,132,775,165,856,150,942,152,1129,110,1280,127],wash(112,184,'#17528f','#71b2ce'),9)
  for(let j=0;j<25;j++)dot(61*j,126+noise(j)*38,'#e1f9ff86',noise(j+31)*77)
  ridge([0,115,204,166,312,137,434,157,544,134,708,171,782,183,936,142,1073,159,1280,108],wash(133,base,'#164f78','#389bbe'),11)
 }
 function headlands(g,base,deep){
  const {box,dot,noise,line}=SceneRaster.pens(g)
  const at=SceneRaster.shape(g)
  // Work from the farthest trees forward. Keep the centre of the inlet open.
  for(let j=0;j<2;j++)for(let i=0;i<142;i++){
   const x=round(i*9.35+noise(i+12)*6)-16
   const d=deep?max(0,1-Math.abs(x-654)/491):max(0,1-Math.abs(x-749)/303)
   const strength=deep?.83+.36*d:1-d
   if(!deep&&d>.92-j*.09)continue
   const h=(.41+noise(i+231*j)*.66)*(j?85:117)*strength
   LakePines.distant(g,x,base-2,round(h),i,j===0)
  }
  for(let i=0;i<171;i++){
   const x=round(i*8+noise(i+12)*5)
   const f=deep?1:Math.min(1,Math.abs(x-749)/190)
   if(f<.18)continue
   const h=round((5+noise(i+102)*9)*f)
   const a=at(x,base,1,h/18)
   a('#105456',-8,-1,-8,-10,-2,-18,5,-16,10,-5,11,0)
   a(i%3?'#669836':'#96be4c',-4,-16,1,-18,6,-17,9,-12,6,-13,2,-11)
   dot(x,base-h,'#f2cd6b',4);dot(x,base-1,'#c0b087',8+noise(i)*7)
  }
  if(deep){
   // The seven bays line up with the lights lit by the night pass.
   const a=at(0,0)
   a('#113c40',489,212,518,190,565,171,675,169,739,198,760,212)
   a('#537337',497,212,560,181,679,181,751,211)
   for(let i=0;i<54;i++){
    const x=514+i*4,y=178+noise(i)*25+max(0,558-x,x-682)*.37
    const b=at(x,y)
    b(i%2?'#246048':'#164842',-11,4,-9,-2,-4,-5,1,-3,4,-7,9,-5,12,3)
    b(i%3?'#81a130':'#38834b',-9,-1,-3,-6,2,-4,5,-8,9,-3,3,-4,0,0)
    dot(x,y-5,'#dacb51',4)
   }
   a('#d8ab5e',518,214,582,199,658,196,724,203,748,214)
   a('#ffdb94',552,214,640,206,692,211,719,214)
   box(560,147,122,26,'#322739');box(566,152,110,17,'#773c29')
   for(const x of [576,609,617,634,644,657,664]){
    box(x-1,155,8,13,'#342132');box(x,156,6,11,'#529ab4');box(x,159,6,6,'#ffd78d')
    line(x,161,x+5,157,'#fff1c8')
   }
   box(585,135,9,14,'#693b37');box(583,134,13,3,'#412936')
   a('#273340',547,152,565,142,679,142,696,152)
   dot(564,142,'#ecb274',115);box(551,152,140,2,'#d38641')
   for(let x=558;x<690;x+=14)box(x,168,3,15,'#362137')
   box(554,170,136,4,'#4d2921');dot(554,170,'#ffbd61',136)
   for(const y of [162,166])dot(555,y,'#f8ae5a',134)
   for(let i=0;i<9;i++){box(637-i*3,175+i*3,13,3,'#925533');dot(637-i*3,175+i*3,'#fbd579',12)}
   for(const x of [622,633,646,659])box(x,208,3,7,'#3c2930')
   box(619,207,47,4,'#813c26');dot(619,207,'#ffe7a2',47)
   a('#6a3927',656,212,656,197,681,190,699,197,699,214)
   for(let i=0;i<4;i++)dot(656,199+i*3,'#b15d2f',21)
   box(677,197,21,16,'#c3773e');box(681,201,13,12,'#153f3e')
   a('#3a2937',649,199,660,190,686,187,704,197,698,199,685,191,670,199)
   line(670,197,686,188,'#ffbe61',2);line(686,188,701,197,'#e9a254',2)
   dot(683,203,'#7cbc8d',8);dot(682,212,'#e7a659',12)
  }
  g.save();g.translate(0,base-171);LakePines.paint(g);g.restore()
 }
 function fishing(src,deep){
  if(cache.has(src))return cache.get(src)
  const g=SceneRaster.prepare(src,1280,720)
  const c=g.getContext('2d'),base=deep?214:208
  c.imageSmoothingEnabled=false
  valley(c,base,deep)
  // Keep the original mirrored pines, column of sunlight and submerged
  // stones. Only the contact line needs the new bank reflected in it.
  headlands(c,base,deep)
  const {dot,noise}=SceneRaster.pens(c)
  for(let j=0;j<64;j+=2){
   const dx=round((noise(j)-.5)*(4+.32*j))
   c.globalAlpha=j<6?.92:(1-j/64)**2*(.44+.32*noise(j*17))
   c.drawImage(g,0,base-2-j,1280,2,dx,base+j,1280,2)
  }
  c.globalAlpha=1
  for(let j=0;j<82;j++){
   dot(noise(j)*1280,base+2+noise(27+j)**2*46,j%3?'#86d7ff86':'#c8ffffac',4+noise(31+j)*16)
  }
  cache.set(src,g)
  return g
 }
 // Trace the foam east of the pier in the original 960 × 540 painting.
 // The grill and the two stone cameras crop different portions of the
 // same shallows. Project the edge once, with the same crop as the sand.
 const lip=[385,385,383,380,377,376,376,378,380,381,380,379,377,
  375,376,377,380,383,385,386,386,385,382,377,373,371,369,363,361,
  358,358,359,359,356,355,353,351,353,354]
 function strand(sky,width,height,x,y,w,h){
  const shore=new Int16Array(width)
  for(let i=0;i<width;i++){
   const u=(x+w*i/width-352)/16,j=Math.floor(u)
   const z=lip[j]+(lip[j+1]-lip[j])*(u-j)
   shore[i]=round((z-y)*height/h)
  }
  const strength=(1-.82*ValleyDay.at(sky).still)*(1-.28*sky.rain)
  return {shore,scale:Math.min(3,height/h),strength}
 }
 // Let short tongues of water run out over the sand in succession.
 // The foam breaks into thinning wisps as the water draws back.
 function swash(g,{shore,scale,strength},t,night,dx=0,dy=0,seam=0){
  // The stone strip repeats with a crossfade. Stop short of either
  // side of that overlap so it keeps one waterline while panning.
  const right=shore.length-seam
  const start=max(seam,-dx),end=Math.min(right,g.canvas.width-dx)
  const teal=night?'#19395c':'#4c9e92',foam=night?'#92b0d9':'#fffbd9'
  g.save()
  for(let x=start-start%3;x<end;x+=3){
   const phase=1.78*t+x*.013+.48*sin(.041*x-t)
   const swell=strength*(.55+.45*sin(phase))
   const crest=sin(.084*x+2.7*t)+.6*sin(x*.31-t)
   const alpha=swell*Math.min(1,(x-seam)/32,(right-x)/32)
   if(alpha<.08)continue
   const z=shore[x]+dy,u=x+dx
   const reach=round((swell*3+.45*crest)*scale)
   g.fillStyle=teal;g.globalAlpha=.21*alpha
   g.fillRect(u,z-round(2*scale),3,reach+round(2*scale))
   if(crest<-.71)continue
   g.fillStyle=foam;g.globalAlpha=alpha*(.56+.17*crest)
   g.fillRect(u,z+reach,3,crest>.85?2:1)
   if(crest>.5)g.fillRect(u,z+reach-round(3*scale),2,1)
  }
  g.restore()
 }
 // Yacht coordinates are surveyed in the original 1672 × 941 plate.
 let cove
 function course(src){
  if(cove)return cove
  const tile=SceneRaster.prepare(src,1280,720)
  const g=tile.getContext('2d')
  g.imageSmoothingEnabled=false
  // The course looks straight down the sun path. Keep the light
  // falling through the water near the hull, with a quieter middle
  // reach behind the sail. Stop above the old canoe and cairn.
  const sun=layer(808,224)
  sun.drawImage(tile,0,-192)
  sun.globalCompositeOperation='destination-in'
  const depth=sun.createLinearGradient(0,0,0,224)
  for(const [t,c] of [[0,'#0000'],[.12,'#000c'],[.45,'#0007'],[.66,'#0006'],[.88,'#000c'],[1,'#0000']])depth.addColorStop(t,c)
  sun.fillStyle=depth;sun.fillRect(0,0,808,224)
  const point=sun.createLinearGradient(743,0,808,0)
  point.addColorStop(0,'#000');point.addColorStop(1,'#0000')
  sun.fillStyle=point;sun.fillRect(0,0,808,224)
  IslandWater.paint(g)
  g.drawImage(sun.canvas,0,192)
  // The western rocks recede from row 184 to 179. Place the shadow
  // under each ledge before its first broken reflection at row 186.
  const {box,dot,noise}=SceneRaster.pens(g)
  for(let x=0;x<202;x+=3){
   const y=184-round(x/39)
   box(x,y,3,187-y,'#04274894')
   if(noise(x)>.6)dot(x,y+1,'#d5b78098',3+5*noise(x+1))
  }
  IslandSand.paint(g);IslandPine.paint(g)
  // The course flags stand where the cairn is. Carry the open shallows
  // beside it across, with a broken edge so the ripples meet.
  const shallows=layer(96,100)
  shallows.drawImage(tile,-514,-414)
  for(let y=0;y<100;y++){
   const ragged=y<64?5:0
   const left=round(ragged*noise(y)),right=round(ragged*noise(y+200))
   g.drawImage(shallows.canvas,left,y,96-left-right,1,610+left,414+y,96-left-right,1)
  }
  return cove=tile
 }
 // The valley slides behind a single fixed shoreline on the launch.
 // Give the lookout open braces, keep the halyards and porch bulbs on
 // their original pins, and carry the painted sunrise up into the gable.
 let sky
 function panorama(){
  if(sky)return sky
  const g=layer(2172,536)
  const {wash,puff,ridge}=RidgeArt(g,536)
  const {box,dot,noise}=SceneRaster.pens(g)
  box(0,0,2172,536,wash(0,307,'#1264cc','#9adfff'))
  for(const [x,y,z] of [[186,147,3.5],[257,69,6],[354,87,4.8],[399,140,3.8],[470,156,2.8],[868,195,1.9],[965,136,3.3],
    [1014,166,2.9],[1166,158,3.2],[1221,105,4.4],[1273,82,5.6],[1342,111,4.7],[1429,150,3.1],[1710,159,3.3],[1840,113,4.6],[1892,149,3.8],[2121,156,3.5]])
   puff(x,y,z,x<1132?-1:1)
  for(let i=0;i<88;i++){
   const z=.45+1.47*noise(i)
   puff(i*26,round(271-38*z+9*sin(i)),z,i%2?1:-1)
   if(i%3)dot(i*26,112+noise(87+i)*124,'#fff9f0ab',18+noise(i)*63)
  }
  ridge([0,302,350,340,690,268,859,316,1014,255,1153,298,1324,248,1411,278,1510,249,1740,328,1998,284,2172,340],wash(258,390,'#4f9cd9','#ceeaff'))
  ridge([0,290,201,339,417,290,568,263,635,272,760,332,932,311,1150,370,1256,323,1455,283,1593,334,1781,306,1947,368,2172,290],wash(272,424,'#2466af','#a1d8fc'),4)
  const p=SceneRaster.shape(g)(0,0)
  p('#a6d9ff',462,292,569,262,635,272,738,321,642,293,664,311,586,278,552,277)
  p('#f7f5ee',531,272,569,262,634,272,668,289,614,275,622,282,585,270,566,275,565,269)
  ridge([0,301,179,357,302,336,542,394,713,311,1051,407,1188,372,1448,419,1680,348,1920,408,2172,331],wash(322,453,'#145ba2','#76c1e3'),8)
  ridge([0,348,244,398,493,356,645,425,734,408,831,381,1087,459,1277,387,1575,442,1690,397,1869,350,1981,413,2172,355],wash(365,497,'#225993','#69b4d8'),13)
  for(let i=0;i<55;i++)dot(i*44,351+noise(i)*106,'#cef1ff73',14+noise(i+1)*117)
  ridge([0,322,338,385,513,473,832,414,1074,473,1254,438,1459,498,1718,430,1865,480,2172,362],wash(396,529,'#104471','#328cba'),15)
  box(0,528,2172,8,'#76ceef')
  return sky=g.canvas
 }
 // The light on the water, as it is painted from the beach.
 let water
 function offing(){
  if(water)return water
  const g=layer(1280,520)
  BeachShore.offshore(g,null)
  return water=g.canvas
 }
 function ahead(){
  if(sky&&water)return false
  sky?offing():panorama()
  return true
 }
 function*crossing(g,s){
  const {box,dot,line,oval,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  const ink='#362433',gold='#f5ad62'
  for(const side of [-1,1]){
   line(1811+side*17,310,1811+side*24,379,ink,4)
   line(1811+side*17,310,1811+side*24,379,gold)
   for(let j=0;j<3;j++){
    const y=313+j*21,w=15+2*j
    line(1811+side*w,y,1811-side*(w+2),y+21,ink,3)
    line(1811+side*w,y,1811-side*(w+2),y+21,'#cc8555')
    dot(1811-w,y+1,'#ffc27b',2*w)
   }
  }
  box(1790,290,43,22,ink);box(1792,294,39,16,'#934734')
  for(const x of [1794,1799,1804,1809,1814,1819,1824]){
   box(x,296,4,9,'#13314b');dot(x,298,'#77a5a5',4);dot(x,306,gold,5)
  }
  p('#442735',1786,293,1810,278,1835,292,1835,295,1786,295)
  p('#c36135',1788,292,1810,280,1831,292)
  dot(1787,292,gold,48);box(1789,310,45,3,'#61332c');dot(1790,310,gold,43)
  // A shallow side return and long eaves carry the porch roof.
  p('#3f2430',1854,377,1925,307,1987,349,2006,412,1856,417)
  box(1881,349,112,62,'#8c3827')
  for(let y=350;y<=408;y+=5)dot(1882,y,y<389?'#bc5430':'#622729',109)
  p('#562833',1992,344,2075,335,2082,399,1992,411)
  for(let i=0;i<10;i++)line(1993,352+i*6,2079,342+i*6,'#894038')
  p(ink,1867,347,1923,303,2015,315,2058,321,2093,350,2001,364,1954,350)
  p('#795045',1923,305,2057,322,2085,348,1998,359)
  for(let i=0;i<6;i++)line(1931+i*12,310+i*8,2056+i*5,324+i*4,i%2?'#bb7352':'#472936',2)
  p('#8c2b24',1868,350,1925,308,1983,350)
  for(let i=0;i<6;i++)dot(1925-i*8,315+i*6,'#c0512b',i*16+1)
  oval(1925,347,16,16,'#ffc15d');oval(1925,347,8,8,'#ea4921')
  p('#282338',1897,351,1915,340,1924,346,1936,335,1955,351)
  line(1911,343,1915,340,'#ffefbd');line(1927,343,1936,335,'#ffefbd',2)
  for(const d of [-1,1]){
   line(1925,305,1925+d*63,350,ink,6)
   line(1925,305,1925+d*63,350,gold,2)
  }
  box(1885,351,79,16,'#8e3026')
  for(let j=0;j<4;j++)dot(1887,351+4*j,'#d0542c',76)
  for(const x of [1872,1937,1978,2001,2026,2054]){
   const h=x<2000?384:367
   box(x,h,13,18,ink);box(x+2,h+2,9,13,'#193847')
   line(x+3,h+8,x+10,h+3,'#487b82',2);box(x+6,h+2,1,14,'#9d694f')
   dot(x,h+16,gold,13)
  }
  p('#8f4a31',1849,376,1881,367,1982,367,2021,378,1850,378)
  for(let i=0;i<4;i++)dot(1852+8*i,377-3*i,'#b86535',163-15*i)
  box(1850,376,172,5,ink);dot(1849,376,'#ffbf67',172)
  for(const x of [1859,1893,1924,1965,2009]){
   box(x-2,378,5,40,ink);box(x-1,383,2,32,'#d28049')
   line(x,389,x+9,380,'#85432b',2)
   line(x,389,x-9,380,'#e49446',2)
  }
  for(const x of [1859,1924,1965]){
   const w=x===1859?33:40
   box(x,401,w,3,ink);dot(x,401,gold,w)
   line(x,402,x+w,414,'#a96036',2);line(x,414,x+w,402,'#cf7041',2)
  }
  box(1898,383,20,30,'#36202a');box(1900,385,16,26,'#133f36')
  dot(1901,387,'#977442',14);dot(1901,406,'#c47142',14)
  for(const x of [1862,1880,1930,1959,1999]){
   for(let i=0;i<9;i++){
    const a=x+round(2*sin(x+i)),y=378+i*2
    box(a,y,4,4,'#354529');dot(a+1,y,'#8e9d38',3)
   }
  }
  if(!s.discover.hallOpen)box(1911,396,4,4,'#ffbe49')
  for(let i=0;i<6;i++){
   const x=1890-i*3,y=412+4*i
   box(x,y,33+i,5,'#653125');dot(x,y,'#ffb15b',33+i)
  }
  for(let j=0;j<14;j++){box(1742+8*j,437,8,5,j%3?'#87462d':'#70352b');dot(1742+8*j,437,'#ffc776',7)}
  yield
  // Weight of the upturned canoe is on the rim on the sand.
  oval(1062,445,51,4,'#703929')
  p('#401e2f',1011,441,1017,425,1034,419,1052,418,1090,423,1106,430,1111,447)
  p('#b63e25',1014,438,1021,425,1034,421,1056,421,1094,427,1104,432,1108,444)
  p('#f78036',1019,428,1034,421,1053,421,1094,427,1101,431,1036,424)
  line(1015,438,1108,445,'#ffb35a',2)
  const lake=offing()
  // The source has a longer reach than the beach. Align the two sun
  // paths but let the narrow painted highlights carry through.
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.13
  g.drawImage(lake,0,174,1280,245,118,456,2242,268)
  g.drawImage(lake,389,174,118,245,0,456,118,268)
  g.restore()
  yield
  // A canvas drawn onto itself is copied whole for every row.
  const shore=layer(2172,114)
  shore.drawImage(g.canvas,0,-337)
  g.save();g.imageSmoothingEnabled=false
  for(const [x,w] of [[0,550],[804,363],[1636,536]]){
   for(let j=0;j<114;j+=2){
    g.globalAlpha=(1-j/114)*(.31+noise(j)*.46)
    g.drawImage(shore.canvas,x,112-j,w,2,x+round((noise(13+j)-.5)*(8+j*.41)),453+j,w,2)
   }
  }
  g.restore()
 }
 return {fishing,strand,swash,course,panorama,crossing,ahead}
})()
