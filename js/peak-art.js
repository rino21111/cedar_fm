/* Snow above the cloud line and the cedar refuge on Bellweather Peak. */
(()=>{
 'use strict'
 const {sin,round,PI}=Math

 // An overhanging lip of wind-packed snow. The longest, palest
 // striations run back from the rim, with a cold broken face below.
 function drift(g,x,y,w,h,lean=0){
  const shape=SceneRaster.shape(g)(x,y,w/200,h/20)
  // Shear along the slope, keeping the overhang and fallen fragments
  // registered on the same grid. Each shelf has its own low points.
  const {noise}=SceneRaster.pens(g)
  const p=(ink,...corners)=>{
   for(let i=0;i<corners.length;i+=2){
    const u=corners[i]
    corners[i+1]+=u/200*lean*20/h+sin(u*.042+x)*2+sin(u*.15+y)
   }
   shape(ink,...corners)
  }
  g.save();g.globalAlpha=.7
  p('#568de693',-6,3,49,5,75,2,127,1,190,-3,206,1,183,4,131,6,96,10,81,8,53,9,36,6)
  p('#84b8fb',8,3,72,4,109,1,196,-4,175,2,126,3,113,6,102,6,96,9,75,6,67,7,40,6)
  p('#cfe3ff',-10,3,20,2,67,-2,105,-4,155,-5,204,-4,174,0,121,2,96,5,71,3,56,4,29,3)
  p('#fff8ed',-16,2,41,1,57,-1,82,-2,112,-5,133,-6,150,-8,185,-5,211,-3,172,-3,140,-1,105,-1,89,2,62,0,44,3)
  for(let j=0;j<19;j++){
   const u=3+round(noise(j+x)*178),v=round(10*noise(j+y))-5
   p(j%5?'#effaff':'#67a6f1',u-8,v+1,u,v-1,u+10,v-1,u+1,v+1,u-3,v+2)
  }
  g.restore()
 }
 function saddle(g){
  const {box,dot,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  g.globalCompositeOperation='source-atop'
  // Follow the actual tread over the convex stretch of the pass.
  // Leave the five descending stones at the initial stair unobstructed.
  const path=x=>Alpine.rooms.saddle.trail.cross(.75*x)[0]/.75
  p('#6254666b',174,623,246,578,351,568,487,552,675,523,851,497,962,492,
    1099,480,1247,462,1378,441,1430,461,1342,481,1238,484,1156,507,
    1034,525,944,547,787,567,672,574,609,591,389,618,296,624,256,644)
  p('#a76e537e',242,604,349,575,490,561,634,535,710,536,858,515,995,507,
    1068,490,1275,460,1323,465,1184,493,949,526,889,542,641,563,
    522,591,380,607,304,604)
  p('#f0a65f95',213,621,297,590,431,572,548,564,490,573,438,574,
    397,588,338,592,296,604,259,604)
  p('#ffc6729e',284,629,360,608,451,591,485,591,522,581,549,582,
    520,588,492,600,434,600,367,610)
  p('#fcbe7691',529,562,671,533,691,535,775,524,731,537,704,537,652,552,603,553)
  p('#eaa66282',563,581,655,562,820,529,870,532,912,518,928,520,867,539,
    714,559,690,566,626,569)
  p('#fbc87cb3',832,513,918,498,1014,491,1029,484,1061,487,979,503,930,503,887,512)
  p('#ffc77d9c',932,533,1058,499,1086,500,1140,483,1196,484,1137,496,
    1129,501,1046,514,992,527)
  p('#ffe3adc4',1098,480,1233,467,1229,469,1291,457,1228,471,1202,466)
  // Angular scree piles beside the trail. The fine grit stays close
  // to its parent stone instead of spreading over the walking lanes.
  for(let i=0;i<73;i++){
   const x=249+noise(i+17)*1108,y=path(x)+(i%2?-1:1)*(12+noise(i+311)*15)
   const scale=.43+noise(i+18)
   const q=SceneRaster.shape(g)(x,y,scale,scale)
   q('#49334e85',-7,1,3,-2,13,0,6,2,-2,3)
   q('#786073',-6,0,-4,-4,3,-5,7,-1,5,1,-4,2)
   q('#b4896b',-6,0,-4,-4,3,-5,5,-3,0,-3,-3,0)
   q('#ffcf83',-5,-3,1,-6,4,-5,-2,-3)
   dot(x+13,y-2,'#ffd986b5',4)
   box(x+11,y-1,7,2,'#705063ba')
   box(x-14,y+6,6,2,'#61404a92')
  }
  // A thin, worn seam gives way to snow beyond the last fragments of
  // grit. The transition matches Alpine.snow and the live boot marks.
  p('#a7c4f8b9',1230,492,1416,432,1538,422,1627,408,1774,383,1878,384,
   1987,349,2100,354,2160,342,2160,365,2089,381,1934,394,1853,413,1751,423,
   1622,453,1498,466,1395,468,1349,480)
  p('#f7f7ffda',1302,482,1438,448,1551,435,1596,426,1720,414,1841,393,
   1892,395,1801,413,1771,410,1736,419,1656,435,1613,435,1514,449,1442,451,1396,467)
  p('#fff7dbbf',1398,434,1491,428,1616,411,1774,382,1820,387,1723,403,
   1667,404,1634,414,1584,414,1513,430,1486,429)
  p('#f7ffffd9',1831,396,1934,366,2005,365,2074,350,2160,336,2160,342,
   2090,355,2067,354,2011,376,1970,370,1926,383)
  p('#fff4dbcf',1856,404,1930,390,2031,378,2116,353,2160,351,2113,362,2103,369,2002,387,1983,385)
  for(let i=0;i<45;i++){
   const x=1370+noise(i+89)*760,y=path(x)+noise(i+8)*30-17
   const q=SceneRaster.shape(g)(x,y,noise(i+34)+.34,.9)
   q(i%4?'#fffef0d6':'#76a1ee9c',-46,3,4,-3,30,-4,13,-1,-9,0,-2,1)
  }
  drift(g,1029,561,184,21,-17)
  drift(g,1189,519,254,26,-10)
  drift(g,1517,478,236,28,-18)
  drift(g,1798,431,206,25,-16)
  drift(g,1906,414,273,32,-31)
  drift(g,1665,342,114,23,-27)
  drift(g,1737,302,169,36,-26)
  drift(g,1528,532,106,18,-14)
  drift(g,1838,544,136,29,-38)
  // The bell post cuts a short hollow in the wind-packed shoulder.
  p('#4163aa99',1470,425,1524,418,1570,420,1546,424,1511,430)
  p('#ebfeff',1454,431,1499,421,1514,425,1531,426,1501,430,1491,427)
  p('#fff8e8',2049,374,2061,366,2066,369,2084,365,2079,373)
 }
 // A gust moves the crowded heads more than the lower flower whorls.
 function blossoms(g,s,v,t){
  const {box,line}=SceneRaster.pens(g)
  const wind=s.calm?0:AlpineAir.sound().wind
  for(const [x,y,h] of [[939,626,46],[966,615,53],[911,632,40],[1718,604,43],[1754,589,62],[1784,595,43]]){
   const sway=wind*(3+sin(t*2.9+x)*2.7+sin(t*1.4)*2)
   const a=x-round(sway)
   line(x,y,a,y-h,'#152b51',3);line(x,y,a,y-h,'#71a85a')
   for(let j=0;j<9;j++){
    const u=j/10,m=round(x-sway*(1-u)),lo=y-h+round(u*h)
    const width=1+round(4*u)
    box(m-width,lo,width*2+1,5,'#302578')
    box(m-width-1,lo-1,width+2,3,'#7447db')
    box(m,lo-2,width+1,2,j<4?'#e6aefb':'#b890ff')
   }
  }
 }
 RoomArt.add('saddle',{paint:saddle,animate:blossoms})
 // The porch step meets the foot of the jamb and extends toward the
 // trail. Hinges turn on the right, as seen from outside the shelter.
 function entry(g){
  const {box,dot,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  box(559,357,80,165,'#421d25')
  for(let i=0;i<6;i++){
   const x=562+i*12
   box(x,360,12,158,['#a51d18','#bd2b19','#c33217'][i%3])
   box(x,360,1,158,'#7e241c')
   box(x+1,370,1,148,'#f06223')
   for(let j=0;j<5;j++){
    box(x+3+noise(j+i*8)*7,362+j*26,1,noise(i+j*5)*21+6,j%2?'#79132377':'#ffb64f5b')
   }
  }
  box(562,360,72,28,'#400e2269')
  box(562,360,72,7,'#40102675')
  box(564,488,68,27,'#7c17232a')
  for(const y of [365,424,504]){
   box(560,y,77,13,'#64161c')
   box(561,y,75,10,'#bd2b17');box(561,y,75,2,'#fa7030')
   box(564,y+5,26,1,'#ee4924')
   box(604,y+7,19,1,'#9a1816')
  }
  // Keep the entry glazing inside the aperture used by the relit panes.
  box(575,376,47,5,'#49191e');box(575,413,47,6,'#601d18')
  for(const x of [575,617])box(x,376,5,42,'#792119')
  box(576,415,45,2,'#ff8730')
  box(579,379,38,2,'#d67437')
  box(579,381,38,32,'#292337')
  for(const x of [581,599])for(const y of [383,398]){
   box(x,y,16,13,'#164684');box(x,y+3,16,10,'#4284c5')
   p('#9fddff',x,y+13,x+9,y+3,x+13,y+3,x+8,y+9,x+11,y+9,x+5,y+13)
   dot(x+13,y+6,'#f6ffff',2)
  }
  for(const y of [366,505]){
   box(606,y+2,38,8,'#4c1826');box(614,y,27,9,'#292131')
   box(619,y+2,21,4,'#634950');box(613,y+1,22,1,'#e58d52')
   for(const x of [616,630]){box(x,y+2,3,4,'#2f2027');dot(x,y+2,'#ffd37d',2)}
   box(636,y-2,6,13,'#2d202b');box(637,y-1,2,10,'#b88c6a')
   box(636,y,6,2,'#edb879')
  }
  p('#ed3d224c',562,416,575,406,575,415,582,420,590,422,636,410,636,423,
    614,437,588,434,562,449)
  p('#ff613682',564,408,575,391,575,408,568,418,564,418)
  p('#ff822663',568,486,585,447,605,445,589,459,584,478)
  for(let i=0;i<20;i++){
   const x=564+noise(i+81)*65,y=441+noise(i+337)*54
   box(x,y,1,3+i%7,i%3?'#801d1677':'#f9ab4979')
   box(x+1,y+4,1,3,'#8a0d1654')
  }
  box(568,433,10,26,'#74211b');box(567,431,9,25,'#32202c')
  box(568,432,7,22,'#b15d21');box(568,432,2,16,'#ffb146')
  box(569,437,21,6,'#4f2a28');box(570,437,19,3,'#e29138')
  box(570,436,17,2,'#ffd884');box(571,446,2,5,'#46211f')
  p('#3e40638f',488,525,580,522,657,521,684,542,644,549,497,544,519,537)
  p('#302132',550,521,649,521,665,533,664,540,532,540,532,534)
  p('#a45c33',552,521,646,521,663,533,534,533)
  p('#e79743',560,522,627,522,637,525,552,525)
  box(536,533,126,2,'#ffc168');box(536,535,126,3,'#633529')
  box(552,526,94,1,'#613329');box(584,529,29,1,'#de8e38')
  for(const x of [552,646]){box(x,529,4,2,'#472231');dot(x,529,'#ffd476',2)}
  p('#8db8ff',462,537,521,529,533,534,552,540,562,546,493,543)
  p('#fff9eb',469,534,508,525,521,527,533,532,543,532,553,541,514,535,506,536)
  p('#9ac2ff',635,543,658,538,672,529,701,528,734,540,691,542)
  p('#fffcf6',642,541,658,535,669,527,695,525,714,528,730,536,706,532,695,536,676,535,666,539)
 }
 function roof(g){
  const {box,line}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  // Weathered copper folded over cedar battens. Fit the snow line
  // carefully so the eave and the icicles below it stay uninterrupted.
  g.save()
  g.clip(new Path2D('M240 312L277 298 294 299 307 288 314 267 334 265 344 252 362 260 384 257 408 252 428 262 462 253 487 257 515 246 540 244 565 253 574 244 595 245 600 228 685 229 726 310 685 291 646 283 608 287 570 303 551 303 521 315 463 312 437 318 368 314 345 319 300 313 273 317Z'))
  g.globalAlpha=.7
  box(231,222,502,100,'#713b31')
  for(let i=0;i<29;i++){
   const x=252+i*15,d=round((x-448)*.21)
   const q=SceneRaster.shape(g)(0,0)
   q(['#99502d','#8e442d','#95482e','#83402c'][i%4],x,224,x+15,224,x+d+18,324,x+d,324)
   line(x,224,x+d,324,'#542735',3)
   line(x+3,224,x+d+3,324,'#ffac54',2)
   line(x+6,224,x+d+6,324,'#cb6834')
   const bolt=289+(i%2?0:3),peg=x+round(.65*d)
   box(peg+1,bolt,4,4,'#501a23');box(peg,bolt,3,2,'#ffe899')
   line(x+round(.7*d)+8,294,x+round(.82*d)+8,308,'#ff9047',2)
   if(i%3)line(x+round(.54*d)+9,278,x+round(.67*d)+9,291,'#5f362d7f')
  }
  p('#3718366c',232,311,321,240,597,213,697,222,695,238,605,237,
    590,254,538,255,506,267,438,269,388,262,325,276,313,298,290,305)
  g.restore()
  // Snow and the flashing meet in a dark seam at the chimney base.
  p('#39467680',206,240,236,222,236,241,269,245,252,253,201,260)
  p('#718ee199',194,261,220,237,232,234,236,242,269,246,239,249,224,254)
  p('#adcaff9d',196,261,229,245,235,246,214,255,264,247,241,254)
  p('#fff5ee',218,256,246,249,260,248,264,244,280,247,299,235,283,249,251,252)
  box(256,149,34,4,'#281727');box(258,149,24,1,'#df9754')
  box(283,139,3,8,'#ffc963')
 }
 function cairn(g){
  const {box,line,oval}=SceneRaster.pens(g)
  // The dark leeward faces hold the silhouette against moving clouds.
  const p=SceneRaster.shape(g)(0,0)
  p('#192844bf',1631,515,1634,503,1648,495,1647,486,1661,475,1664,463,1668,458,1663,454,
    1666,442,1690,429,1693,417,1701,412,1709,404,1728,409,1711,419,1711,433,1698,438,1696,460,
    1682,479,1688,486,1668,494,1663,506)
  p('#576182',1651,485,1668,469,1681,465,1667,479,1667,489,1657,490)
  p('#303554',1676,459,1691,452,1757,454,1725,464)
  p('#dde9ff',1660,447,1678,433,1696,428,1725,431,1698,435,1686,445,1685,440,1672,442)
  p('#fff7da',1664,443,1681,431,1694,430,1711,431,1689,435,1684,439,1681,436)
  p('#ffd895',1758,467,1770,462,1784,463,1786,471,1777,471,1774,467)
  p('#182342b5',1690,491,1724,484,1774,485,1790,489,1772,489,1744,495,1736,493)
  // Recessed brass with fine radial cuts, matching the viewfinder.
  oval(1725,470,21,20,'#242031');oval(1726,468,19,19,'#703b1f')
  oval(1726,468,18,18,'#f79e2e');oval(1726,468,16,16,'#9c501d')
  oval(1726,468,15,15,'#d17a24')
  p('#ffc64b',1712,469,1716,458,1726,453,1732,456,1726,468,1740,473,1736,479,1727,483,1726,468)
  p('#ffe588',1714,464,1720,455,1725,454,1726,468)
  for(let i=0;i<16;i++){
   const x=sin(i*PI/8),y=Math.cos(i*PI/8),d=i%4?13:10
   line(1726+x*d,468+y*d,1726+x*16,468+y*16,'#5f3621')
  }
  oval(1726,468,5,5,'#fcb84d');oval(1726,468,4,4,'#673722');oval(1726,469,3,3,'#242335')
  box(1724,467,2,1,'#ffe99b')
 }
 // Looking in from the snow, past the writing table to the back wall.
 // The bunks fall on the left and the stove on the right, reversed from
 // inside. Paint only the six panes and leave the joinery in the picture.
 const panes=[332,375,417].flatMap(x=>[361,400].map(y=>[x,y,36,34]))
 const glazed={}
 function indoors(g,mode){
  const fire=mode!=='day',burning=mode==='fire'
  const {box,dot,line,oval,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  const tone=(day,glow)=>fire?glow:day
  // Cedar boards in shade by day, warm after dark or beside a fire.
  box(330,359,126,78,tone('#3a2028','#8c4220'))
  for(let i=0;i<13;i++){
   const x=330+i*10,near=i/12
   box(x,359,9,78,fire?['#7d391f','#96481f','#b25a20','#cf7424'][Math.floor(near*3.9)]:i%3?'#432530':'#4a2a2f')
   box(x+9,359,1,78,tone('#271621','#552619'))
   for(let j=0;j<3;j++)box(x+2+noise(i*7+j)*5,372+noise(i+j*19)*44,1,5+noise(i+j)*8,tone('#5a3431','#e08a3266'))
  }
  // One tie beam and the ends of the rafters under the roof.
  box(330,359,126,8,tone('#22131f','#4d2219'))
  box(330,366,126,1,tone('#6b3f34','#dc8432'))
  for(const x of [345,384,427])p(tone('#2c1925','#5f2b1b'),x,359,x+8,359,x+5,372,x+1,372)
  // Two bunks with the same striped wool as the room.
  for(const y of [385,415]){
   oval(334,y-3,6,3,tone('#8f8494','#ffd79a'))
   box(330,y,28,7,tone('#6d2230','#c33a24'))
   box(330,y,28,1,tone('#96404a','#ff7a3c'))
   for(const x of [338,346,353])box(x,y+1,2,6,tone('#a3767a','#ffc169'))
   box(330,y+7,30,4,tone('#5b3529','#a8581f'));box(330,y+7,30,1,tone('#8d5a3b','#f7a340'))
  }
  box(359,374,4,62,tone('#6d4230','#bd6822'));box(362,374,1,62,tone('#93603f','#ffb74c'))
  // Iron stove, its pipe and the copper kettle.
  box(436,359,7,48,tone('#17141e','#2b1a1f'));box(437,359,1,48,tone('#4e4c62','#8d5138'))
  box(435,378,9,2,tone('#393748','#6b3c2e'))
  p(tone('#8c4a2c','#d96a22'),426,416,425,412,427,408,430,406,434,406,437,408,439,412,438,416)
  p(tone('#5c3026','#8f3d1d'),426,416,426,414,438,414,438,416)
  line(422,409,425,413,tone('#8c4a2c','#d96a22'),2);box(427,409,4,2,tone('#d18a55','#ffd382'))
  box(429,403,6,1,tone('#7d4630','#c4602a'));box(428,404,1,3,tone('#7d4630','#c4602a'));box(435,404,1,3,tone('#7d4630','#c4602a'))
  box(423,416,30,3,tone('#33313f','#59352c'));box(423,416,30,1,tone('#66647a','#e39149'))
  box(426,419,25,18,tone('#1b1822','#2d1a1e'))
  box(431,423,15,11,burning?'#ff8a1e':'#0e0c14')
  if(burning){
   p('#ffc53d',431,434,434,426,436,430,439,424,442,430,445,427,446,434)
   p('#fff3a8',435,434,438,428,441,434)
  }
  for(const x of [435,441])box(x,423,1,11,tone('#2f2c39','#4a2119'))
  // The table meets the glass. Its book, mug and tin stand against it.
  box(364,428,54,2,tone('#8a5a39','#ffb551'));box(364,430,54,8,tone('#4b2a26','#7a3a1d'))
  p(tone('#a89a94','#ffe3a6'),376,427,378,424,385,425,392,423,394,427)
  box(385,424,1,4,tone('#5e474a','#a4602c'))
  box(399,421,6,7,tone('#28508c','#2f4c7c'));box(399,421,6,1,tone('#a9c8ec','#ffe0a4'))
  box(397,423,2,3,tone('#28508c','#2f4c7c'))
  box(407,418,4,10,tone('#77717c','#b98a5c'));box(407,418,4,1,tone('#bdb9c6','#ffe2a6'))
  // Open sky catches on the outside of the panes. Keep it plain, so
  // the reflection never reads as a view through the other wall.
  const ink=fire?'#a9d3ff1c':'#7fb9f036'
  for(const [x,y,w,h] of panes){
   p(ink,x,y,x+w*.62,y,x+w*.2,y+h,x,y+h)
   p(ink,x+w*.74,y,x+w*.86,y,x+w*.44,y+h,x+w*.32,y+h)
   box(x,y,w,1,'#160d1a70');box(x,y,1,h,'#160d1a55')
   dot(x+2,y+2,fire?'#ffe7b0':'#d8efff',4)
  }
 }
 // The stove only burns in 'fire'. 'dusk' is the same room with it cold.
 function windowpane(mode){
  if(glazed[mode])return glazed[mode]
  const c=document.createElement('canvas')
  c.width=126;c.height=78
  const g=c.getContext('2d')
  g.translate(-330,-359)
  g.beginPath()
  for(const pane of panes)g.rect(...pane)
  g.clip()
  indoors(g,mode)
  return glazed[mode]=c
 }
 // After dark both openings carry the room light. The frames stay
 // in silhouette. Coordinates here are the 960 by 540 world.
 function lamplight(g,burning){
  g.save()
  g.scale(.75,.75);g.imageSmoothingEnabled=false
  g.drawImage(windowpane(burning?'fire':'dusk'),330,359)
  const {box}=SceneRaster.pens(g)
  for(const x of [581,599])for(const y of [383,398]){
   box(x,y,16,13,'#c56a22');box(x,y+5,16,8,'#e88c2c')
   box(x+9,y+1,6,11,'#f7ab43');box(x,y,16,1,'#6b2f1d')
  }
  g.restore()
 }
 function crest(g){
  const p=SceneRaster.shape(g)(0,0),{noise}=SceneRaster.pens(g)
  // Snow shelves crossing the walking path. Broad connected colors
  // leave the much smaller live prints readable across the full pan.
  p('#d0dffebf',0,548,205,537,345,544,643,540,775,523,956,542,1346,534,
    1562,523,1714,539,1874,529,2160,540,2160,586,1972,594,1771,635,
    1580,637,1201,665,837,653,533,677,326,664,118,602,0,608)
  p('#a4bdf58a',0,577,263,539,421,547,491,542,632,555,614,567,497,585,
   325,592,349,577,207,580,112,592,50,590)
  p('#fff6eec9',117,616,363,574,572,562,746,534,836,533,981,544,1295,540,
    1544,543,1431,559,1453,561,1258,576,1023,579,917,593,734,591,
    691,600,559,601,452,612,239,608)
  p('#ffe8cf83',144,612,267,593,370,590,498,569,625,570,780,544,
    845,541,914,547,807,552,737,566,636,572,481,595,391,593)
  p('#a3bcf990',334,640,543,607,749,596,1172,574,1369,581,1254,599,1050,610,
    1025,626,743,635,613,659)
  p('#faf7f1ac',550,636,807,605,917,609,1043,592,1214,581,1452,575,
    1566,551,1687,565,1905,540,2047,544,2160,538,2160,555,1976,561,
    1858,586,1731,582,1639,597,1538,595,1470,610,1214,609,1091,624,1044,621,882,636)
  p('#728ed786',1374,588,1510,559,1559,542,1625,522,1731,520,1702,540,1630,553,
    1593,554,1514,570,1473,570)
  p('#ffefcb9c',896,646,1180,609,1328,610,1519,586,1746,580,1867,567,1690,589,1640,587,
    1502,593,1421,612,1308,615,1160,636,1113,633)
  for(const a of [[24,568,241,17,-12],[255,562,205,18,-5],[368,690,372,44,-35],[699,551,284,16,8],
   [789,683,342,35,-31],[1113,647,300,21,-16],[1449,554,208,13,-12],
   [1683,543,197,24,-6],[1481,657,389,51,-38],[1890,581,301,35,-25]])drift(g,...a)
  for(let i=0;i<131;i++){
   const x=noise(i+104)*2160,y=538+noise(i+197)*113
   const q=SceneRaster.shape(g)(x,y,.15+noise(9+i),1)
   q(i%3?'#ffffffba':'#839ed967',-62,5,4,-2,31,-2,10,0,-21,2,-11,3)
  }
  roof(g);entry(g);cairn(g)
  g.drawImage(windowpane('day'),330,359)
 }
 function glint(g,s,v,t,night){
  if(night||s.rain>.32||s.calm)return
  const flash=sin(.98*t+.42)
  if(flash<.93)return
  const {box}=SceneRaster.pens(g),u=(flash-.93)/.07
  g.globalAlpha=u
  box(1714-6*u,457,2+12*u,2,'#fff9c3')
  box(1714,457-5*u,2,2+10*u,'#ffffff')
 }
 RoomArt.add('crest',{paint:crest,animate:glint,lamplight})

 // Horizontal cedar courses widen below the desk. The old varnish
 // catches broken fragments of the window along the bevel of a board.
 const seams=[449,461,474,488,503,519,536,554,573,593,615,639,665,693,722]
 function boards(g){
  const {box,line,noise,dot}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  const stains=['#995035','#85402c','#83402e','#8d442c','#98472c','#9a4d2f','#8f452d']
  for(let i=1;i<seams.length;i++){
   const y=seams[i-1],h=seams[i]-y
   const width=255+13*i,start=-round(width*(.29+noise(i+49)*.66))
   for(let x=start,j=0;x<1280;x+=width,j++){
    const n=i*811+j*127,color=stains[Math.floor(noise(n+44)*stains.length)]
    box(x,y,width,h,color)
    box(x,y,width,h*.29,'#38152820')
    box(x,y+h-5,width,4,'#ffb75e16')
    // Grain bends around the eyes near two well-travelled seams.
    const u=x+35+noise(n+2)*(width-78),v=y+h*.5
    if(noise(n+3)>.55){
     const q=SceneRaster.shape(g)(u,v,1+noise(n+15),1)
     q('#48142482',-29,0,-8,-2,-5,-4,8,-4,19,-2,12,-2,6,-3,-7,-2,-9,0)
     q('#4416227d',-12,1,-4,2,6,2,12,1,29,2,13,2,5,4,-6,4)
     q('#4919259c',-7,0,-1,-2,5,-1,8,1,-3,2)
     dot(u-8,v+3,'#f8a64088',10)
    }
    for(let l=0;l<round(width*h/220);l++){
     const w=round(5+noise(n+l*3+61)*63)
     const a=x+3+noise(n+l*3+13)*(width-w-6),b=y+3+noise(n+l*3+19)*(h-6)
     const ink=l%3?'#3916273b':'#ffaf4a49'
     dot(a,b,ink,w*.66)
     dot(a+w*.63,b+(l%2?1:-1),ink,w*.37)
     if(l%5===0)dot(a+3,b-1,'#ffac5840',w*.3)
    }
    const slant=round((x-646)*h/(y+83))
    line(x,y,x+slant,y+h-1,'#401a24',2)
    line(x+2,y,x+slant+2,y+h-1,'#e09350')
    for(const d of [-8,9]){
     const k=x+d+slant*.5
     box(k,v,3,2,'#48202a');dot(k,v-1,'#ffa449',2)
    }
   }
   box(0,y,1280,2,'#3b1823');box(0,y+2,1280,1,'#e08440')
   box(0,y+3,1280,1,'#7a3a29')
  }
  // Only the polished strip near the writing table reflects the blue
  // ridge. The rougher traffic lane in front keeps the red of the cedar.
  for(let i=0;i<6;i++){
   const y=seams[i]
   for(let j=0;j<12;j++){
    const x=365+noise(i*21+j+21)*542-i*13
    if(x>462&&x<522||x>758&&x<840)continue
    g.globalAlpha=.36-i*.05
    box(x,y+3+noise(i*49+j)*6,16+noise(i+j)*41,j%3===0?3:1,'#88beff')
    box(x-17,y+6,22,1,'#9bd9ff')
   }
  }
  g.globalAlpha=1
  // Cut the sunlight where it passes each support, keeping a long
  // interruption behind the stone footing. Glints follow the bevels.
  p('#30132679',0,432,1010,438,1004,449,929,460,370,464,220,458,163,451,0,453)
  p('#34142598',0,485,204,437,338,440,259,467,204,468,104,502,24,507)
  p('#210e21ae',138,466,201,443,341,443,302,456,202,455)
  p('#35132796',469,444,508,444,373,489,336,488)
  p('#341a268e',794,443,827,443,707,475,674,474)
  p('#37172771',1008,443,1280,444,1280,503,1141,508,1075,485,887,485)
  p('#2d1522ba',1008,441,1262,444,1218,458,948,458)
  for(const x of [469,793,1033,1054,1100,1266]){
   p('#31132596',x,445,x+28,445,x-4,461,x-50,462)
  }
 }
 // Prepaint the sun alone so a storm or night can withdraw it
 // without reworking the joins or moving the feet of the furniture.
 let windowLight
 function sunlight(){
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=236
  const g=sheet.getContext('2d')
  g.translate(0,-449)
  const {box,dot,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  p('#5a6448',341,450,440,450,194,533,108,544,0,589,0,563)
  p('#667050',358,451,392,451,221,514,183,521,53,569,122,533)
  p('#4a5240',437,450,494,452,206,585,154,590,17,661,0,635)
  p('#667050',533,451,703,451,505,509,412,524,344,562,214,574,326,532)
  p('#707a56',641,451,678,451,474,510,447,507,342,556,285,556)
  p('#4a5240',726,451,883,449,739,490,720,488,441,601,302,604)
  p('#586046',864,450,949,449,793,513,732,514,674,542,610,536)
  for(let i=0;i<139;i++){
   const y=seams[i%9+1],x=386+noise(i)*516-(y-443)*2.62
   if(x<91||x>1010)continue
   const w=round((4+noise(i+2)*24)*(i%3===0?2:1))
   if(i%4)box(x,y+2,w,i%3?1:2,'#7a6c4c')
   else dot(x,y+6+noise(i+14)*7,'#70664a',w)
  }
  return sheet
 }
 function reflected(g,s){
  const day=ValleyDay.at(s).daylight
  if(day<.01)return
  g.globalAlpha=day*(1-.84*s.rain)
  // Dodged on, so the sun warms the boards and their seams stay dark.
  g.globalCompositeOperation='color-dodge'
  g.drawImage(windowLight??=sunlight(),0,449)
  g.globalCompositeOperation='source-over'
 }
 function mat(g){
  // A low runner in front of the bunks. A double-point weave crosses
  // the floor seams. The fibres stop short of the ladder feet.
  const {box,dot,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  p('#311320bc',923,464,1200,464,1259,538,950,538)
  p('#1b2526',924,461,1203,461,1259,534,952,534)
  p('#265356',927,462,1200,462,1254,530,954,530)
  p('#397773',944,468,1188,468,1233,522,965,522)
  for(let y=462;y<531;y++){
   const x=927+(y-462)*.4,r=1201+(y-462)*.76
   if(y%2===0)box(x,y,r-x,1,'#142b3c50')
   for(const [a,d] of [[x,1],[r,-1]]){
    box(a-1,y,3,1,'#1d3543')
    box(a+6*d,y,3,1,'#d89b52');box(a+11*d,y,1,1,'#ffc56d')
    if(y%2===1)box(a+(d===1?-8:2),y,4+noise(y)*5,1,'#d7aa69')
   }
  }
  for(const y of [466,470,521,526])box(935+(y-466)*.37,y,257+(y-466)*.39,1,'#ffcd766f')
  for(let i=0;i<5;i++){
   const q=SceneRaster.shape(g)(984+i*51,496,1,1)
   q('#1d4243',-25,0,-8,-21,25,0,8,21)
   q('#d58e4f',-22,0,-7,-18,21,0,7,18)
   q('#f9cd74',-18,0,-6,-15,17,0,6,15)
   q('#224649',-14,0,-4,-12,13,0,4,12)
   q('#b74832',-8,0,-3,-6,7,0,2,6)
   dot(980+i*51,496,'#fdd783',7)
  }
  p('#1a142945',923,461,1202,461,1226,491,1043,488,972,475,929,473)
 }
 function bedding(g){
  const {line,box,dot,noise,oval}=SceneRaster.pens(g)
  for(const upper of [false,true]){
   const y=upper?219:403,h=upper?38:27
   const p=SceneRaster.shape(g)(1045,y)
   // Fold both stripes with the blanket, turning down at the mattress.
   g.save()
   g.clip(new Path2D(upper?'M1047 216 Q1074 216 1124 219 L1177 217 Q1225 225 1258 224 V257 H1047 Z':
    'M1047 402 L1111 401 Q1142 398 1173 402 L1201 407 1231 411 1257 413 V430 H1047 Z'))
   box(1047,y-5,212,h+8,upper?'#941f22':'#7a1e25')
   p('#db4931',0,2,31,-5,156,-2,199,6,204,13,118,10,86,13,54,11,18,14)
   p('#c3382b',0,6,29,4,79,9,107,6,186,9,210,7,211,13,114,16,34,15,13,13)
   for(const x of [1065,1083,1146,1155,1182,1220,1235,1255]){
    const k=x-1045
    p('#65182991',k-6,h,k-9,h-9,k-5,14,k-15,4,k-6,7,k,12,k+4,h)
    p('#f87c4549',k-11,h,k-11,9,k-18,3,k-9,7,k-7,14)
   }
   for(const x of upper?[1090,1118,1204,1233]:[1103,1133,1200,1224]){
    for(let j=-5;j<h;j++){
     const u=x+round(Math.min(10,j+3)*.72+sin(j*.2+x))
     const light=j<10
     box(u-7,y+j,12,1,light?'#35484a':'#202a37')
     box(u-6,y+j,2,1,light?'#ffd378':'#bf6538')
     box(u-2,y+j,4,1,light?'#fff7bf':'#e9a658')
     dot(u+4,y+j,'#ffca7a')
    }
   }
   for(let i=0;i<140;i++){
    const x=1049+noise(i+71)*211,lo=y+noise(i+12)*h
    dot(x,lo,i%2?'#f48e5454':'#461a2a7e',2)
   }
   box(1047,y+h-4,213,4,'#2f132451')
   g.restore()
  }
  // Tenons run into both stiles. Rounded varnished noses catch the
  // light on their left edges. Anchor the rails to the bed with bolts.
  const p=SceneRaster.shape(g)(0,0)
  p('#33132177',1051,251,1105,251,1128,284,1120,439,1059,437)
  for(let i=0;i<6;i++){
   const x=1053+i,y=266+32*i
   box(x,y,54,11,'#371d25');box(x,y,54,8,'#965130')
   box(x,y+1,54,3,'#df8236');box(x+2,y,50,1,'#ffe192')
   box(x+4,y+3,25,1,'#fba944');box(x+28,y+5,19,1,'#633426')
   box(x+6,y+2,3,6,'#723820')
  }
  for(const x of [1048,1096]){
   for(let y=244;y<451;y++){
    const u=x+round((y-244)*.026)
    box(u,y,12,1,'#341322');box(u+1,y,8,1,'#984525')
    box(u+2,y,4,1,'#cd712d');dot(u+2,y,'#ffbf4c');dot(u+7,y,'#6e3020')
    if(y%29<13)dot(u+4,y,'#ed9236')
   }
   box(x+1,244,9,2,'#ffde94')
   for(const y of [250,271,304,336,368,401,434]){
    const u=x+round((y-244)*.026)+5
    oval(u,y,2,2,'#531f1f');box(u-1,y-1,2,2,'#a8754d');dot(u-1,y-1,'#f7bb72',2)
   }
   box(x+5,447,12,4,'#462029');box(x+7,446,7,1,'#dfa042')
  }
 }
 function hearth(g){
  const {box,line,oval,dot}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  // Carry the shadow of both iron feet over the uneven stone slab.
  for(const x of [230,309]){
   oval(x-6,428,15,3,'#272035a5')
   box(x-6,426,13,4,'#221727');box(x-4,426,7,2,'#605062')
   dot(x-4,425,'#ffb75f',4)
  }
  p('#18102183',199,430,233,430,211,439,200,439)
  p('#36252b98',258,431,298,431,286,437,248,435)
  for(const x of [202,222,244,263,280,306,324]){
   box(x,431,x===324?14:17,1,'#f3c583')
   box(x,442,14,2,'#351d20a8')
  }
  // Bright rubbed latch, grate and copper lid. Stay off the cutout
  // where the living flame and the three firebars are painted later.
  box(298,326,7,27,'#180f1e');box(300,327,3,21,'#b86435')
  box(298,337,13,5,'#38181f');box(299,337,10,3,'#dc843d')
  dot(299,337,'#ffdb8f',8)
  box(239,374,3,22,'#32262b');box(239,375,2,16,'#e19147')
  box(230,291,75,2,'#ffc68072');box(240,294,26,1,'#ffe7a7')
  box(253,257,32,2,'#693023');box(255,257,24,1,'#ffdf85')
  box(253,271,3,9,'#ffbc35');box(254,269,1,8,'#fffac4')
  line(277,261,286,267,'#ff9a2d',2)
  // A thin gold edge follows the worktop around, stopping at the
  // register spine and enamel cup. Let new signatures land as before.
  box(451,367,381,2,'#693023');box(453,367,376,1,'#ffbe66')
  box(455,370,103,1,'#ed9938');box(656,370,169,1,'#e7893b')
  for(const [x,w] of [[536,22],[601,18],[694,47],[797,23]])oval(x,365,w,2,'#5523238c')
  box(595,341,11,1,'#ffefcc');box(591,345,1,12,'#9ee5ff')
  box(520,333,33,1,'#ffdb83');box(529,341,4,8,'#372033')
  box(530,343,2,4,'#ffd076')
  box(644,364,101,2,'#72281f');box(651,363,32,1,'#ffe397')
  box(688,350,1,11,'#6a3922');box(689,353,1,7,'#e5b778')
  box(475,379,2,58,'#ffb858');box(793,379,2,59,'#ffb85a')
  for(const [x,y] of [[481,372],[801,372],[482,414],[801,414]]){
   oval(x,y,4,4,'#461f21');oval(x,y-1,3,3,'#8b694d');dot(x-2,y-3,'#ffe8a1',3)
  }
 }
 function refuge(g){
  boards(g);mat(g);bedding(g);hearth(g)
 }
 RoomArt.add('refuge',{paint:refuge,animate:reflected})
})()
