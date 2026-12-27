/* The oak leans out over Bluebell Meadow. Keep the old root flare, the
   honey stand and the large cut flowers closest to the bicycle. */
(()=>{
 'use strict'
 const {sin,cos,abs,min,max,round,floor}=Math
 function distance(g){
  const {ridge,wash}=RidgeArt(g,340)
  const {dot,noise}=SceneRaster.pens(g)
  g.save()
  // Below the bright cloud line, cool planes open toward the inlet.
  // Stop at the original headlands and retain the ripples at their feet.
  g.clip(new Path2D('M425 252 L554 212 H1280 V300 L1249 292 L1219 297 L1195 308 L1176 305 L1139 308 L1092 313 L1041 308 L1000 311 L974 312 L939 312 L914 309 L888 302 L867 303 L839 299 L810 306 L796 314 L771 311 L766 307 L747 318 L735 312 L709 321 L674 321 L648 314 L613 309 L579 310 L561 296 L531 297 L516 288 L495 285 L483 283 L456 276 L425 283Z'))
  ridge([410,261,578,248,649,265,729,252,802,231,820,234,884,251,913,245,934,245,1009,219,1118,248,1141,244,1189,251,1224,248,1280,234],wash(222,268,'#3589df','#9ed9fb'))
  ridge([410,278,517,262,549,266,593,253,712,278,806,262,867,251,897,253,966,240,1030,266,1156,249,1232,259,1280,256],wash(243,293,'#2c7dc4','#9fd9fb'),3)
  ridge([410,285,555,273,597,280,643,267,767,290,863,268,928,277,991,290,1062,260,1120,278,1243,257,1280,268],wash(265,307,'#226eb3','#8dd1f6'),4)
  ridge([410,276,483,269,571,292,677,278,753,284,860,300,922,293,987,303,1047,288,1120,281,1183,298,1261,276,1280,278],wash(278,315,'#196499','#72bbdb'),6)
  ridge([410,288,514,299,566,288,705,308,778,294,856,305,926,317,986,325,1060,308,1144,291,1233,311,1280,297],wash(292,322,'#195d83','#4aabaf'),6)
  for(let j=0;j<110;j++){
   const u=450+noise(j)*815,v=278+24*noise(71+j)
   dot(u,v,'#d2f8ff40',3+noise(j*6)*29)
  }
  g.restore()
  // Little headland cedars break the boundary where the pasture rises.
  const {box,oval}=SceneRaster.pens(g)
  for(const [left,y,right,v] of [[427,283,456,277],[456,277,521,292],[521,292,581,310],[581,310,647,315],[647,315,710,321],[710,321,779,313],[779,313,831,301],[831,301,891,305],[891,305,941,312],[1162,310,1234,296],[1234,296,1280,301]]){
   for(let x=left;x<right;x+=3){
    const Y=y+(v-y)*(x-left)/(right-left),h=4+noise(x)*12,f=sin(x*.23)
    const c=x<777?'#166780':'#277ba0'
    box(x,Y-h,1,h+9,c);box(x-1,Y-h*.7,3,h*.7+7,c)
    box(x-3,Y-h*.31,7,h*.33+6,c)
    dot(x,Y-h*.55,'#51a183',2)
    oval(x,Y+3,5,4,f>-.58?'#175e74':'#166482')
    if(f>.2)oval(x,Y+5,5,3,'#257e7d')
    if(f<-.4)oval(x,Y+6,5,2,'#276773')
    if(x<941&&noise(x+11)>.45)oval(x+2,Y+8,6,3,'#277274')
    if(x<941&&noise(x+42)>.57)dot(x+4,Y+9,'#529c6a',3)
   }
  }
 }
 // A branchlet has three or four sprays. Each holds separate rounded,
 // lobed leaves, with the last leaf turned up toward the light.
 const foliage=['#0b3138','#125244','#226946','#508936','#94ac2d','#c8cc32','#ffe769']
 function spray(g,x,y,dir,n,tone,scale){
  const {noise,line,dot}=SceneRaster.pens(g),at=SceneRaster.shape(g)
  const z=scale,dx=dir*z
  line(x,y,x+dx*31,y+z*18,'#222027',2)
  for(let j=0;j<n;j++){
   const k=(n-j)*13.41+x*.91+y
   const u=x+dx*(2+noise(k)*37),v=y+z*(noise(k+21)*26-6)
   const w=(j%2?-1:1)*z*(.5+noise(k+7)*.62)
   const a=at(u,v,w,z*(.72+.5*noise(k+23)))
   const c=max(1,min(6,tone+(v>y+z*7?-1:0)+(j%4===1?1:0)))
   a(foliage[c-1],0,1,5,-2,8,-2,9,1,13,0,16,3,15,6,20,7,21,11,17,13,14,12,11,16,7,14,7,11,2,12,0,9,2,6,-2,5)
   a(foliage[c],0,1,5,-2,8,-2,9,2,13,0,16,3,15,6,20,7,20,10,16,10,8,5,4,5)
   if(c>=4)dot(u+6*w,v-1,foliage[min(c+1,6)],3)
  }
 }
 function oak(g){
  const {dot,line,noise,box}=SceneRaster.pens(g),shape=SceneRaster.shape(g)(0,0)
  const dark='#211928',shade='#3d2730',bark='#67402f',old='#8a5330',gold='#cd8042'
  // The long limb has a low crook between the rope eyes. Wrap strips
  // of bark around the two forks instead of drawing grain across them.
  g.save()
  g.clip(new Path2D('M397 235 L425 193 L414 201 L436 166 L425 171 L459 130 L493 125 L551 81 L787 52 V196 L398 271Z'))
  shape(dark,387,178,451,135,511,116,549,95,570,95,604,86,664,94,697,90,731,73,800,54,814,51,757,92,741,124,700,141,634,132,572,138,513,163,467,190,417,246,394,247)
  shape(shade,376,209,435,150,542,111,569,99,642,99,700,93,730,80,782,63,744,89,737,117,700,136,617,125,564,134,466,171,410,237)
  shape(bark,390,200,427,162,497,130,479,146,549,108,602,92,643,100,611,100,685,106,721,91,703,108,627,109,585,103,538,131,487,148,429,193,448,169)
  shape(old,431,164,466,144,493,138,472,150,463,150,436,168)
  shape(old,504,135,548,106,574,100,558,109,593,98,584,106,533,125)
  shape(old,645,104,703,93,746,76,739,85,698,101)
  shape('#291e26',413,212,475,166,542,142,499,150,450,173,404,220)
  shape('#4a2a24',447,184,481,159,523,147,491,163)
  shape('#2b1a23',500,145,525,134,542,131,526,139)
  shape(gold,425,170,467,141,483,140,454,154,455,151)
  g.restore()
  shape('#33232a',394,254,404,227,450,177,429,211,455,186)
  shape('#5e3a2a',387,231,419,201,451,180,429,190)
  shape('#ac5a29',386,225,417,195,432,187)
  for(let j=0;j<110;j++){
   const x=403+noise(345+j)*72,y=223-(x-403)*.8-26*noise(433+j)
   line(x-5,y+5,x+3,y-1,j%2?'#331f238f':'#f6a54456',j%3?1:2)
  }
  for(let j=0;j<74;j++){
   const x=393+noise(j*3)*41,y=254-(x-393)*1.34-12*noise(j+46)
   box(x,y,3+noise(j*11)*4,2+noise(j+71)*3,j%2?'#36422a':'#202622')
   if(j%4===1)dot(x,y,'#64802e',3)
  }
  // A narrow seam of moss on the upper side of the bough.
  for(let j=0;j<185;j++){
   const x=454+noise(j*3)*300
   const y=x<571?136-(x-454)*.35:x<697?95+sin(x*.05)*4:94-(x-697)*.43
   const v=y+noise(j+63)*7
   box(x,v,3+noise(j+6)*8,1+noise(j+34)*4,foliage[j%3+1])
   if(j%3)dot(x,v,foliage[3+j%3],2+j%3)
   if(j%5===0)line(x,v,x+2,v-5,'#6e8f31')
   const h=y+11+noise(j+33)*20
   line(x-6,h+1,x,h-(x<570?1:0),j%3?'#28172b75':'#bd744078')
  }
  // Keep weight over the trunk and let only one thin spray cross the
  // high opening. The free end of the swing bough stays visible.
  for(const [x,y,dir,z,tone] of [
   [-12,110,1,1.56,2],[40,98,1,1.28,2],[17,139,1,1.63,2],[89,146,1,1.58,2],
   [90,170,-1,1.13,3],[2,153,1,1.29,3],[72,131,1,1.46,4],[113,156,1,1.03,4],
   [133,114,1,1.37,2],[166,137,1,1.17,2],[145,127,1,1.27,3],[196,155,-1,1.1,4],
   [206,177,-1,.9,4],[156,166,-1,.89,5],[62,10,-1,1.4,3],[80,9,1,1.29,5],
   [237,15,-1,1.29,3],[270,-5,-1,1,4],[515,141,1,1.35,2],[492,148,1,1.31,2],
   [503,182,1,1.1,3],[534,168,1,1.2,3],[594,175,-1,1.2,4],[539,185,-1,.99,5],
   [738,112,1,1.32,2],[788,105,1,1.6,2],[808,132,-1,1.16,3],[779,125,1,1,4],
   [830,112,1,1.2,5],[1147,64,1,1.2,3],[1188,64,1,1.24,4],[1228,51,1,1.38,5]
  ])spray(g,x,y,dir,21,tone,z)
  // Extra turns over the back of the branch. The live braid in bike.js
  // starts exactly at the eye on the lower end of this whipping.
  for(const [x,y] of [[616,91],[723,81],[459,135]]){
   for(let j=-4;j<=4;j+=4){
    const v=y-j*.3
    line(x+j-3,v,x+j+2,v+22,'#2e1416',4)
    line(x+j-2,v,x+j+3,v+19,'#b66c2f',2)
    line(x+j-1,v,x+j+1,v+6,'#fee48f')
   }
  }
 }
 function path(g){
  const {noise,box,oval,line,dot}=SceneRaster.pens(g),shade=SceneRaster.dapple(noise)
  const earth=['#694443','#945f50','#b77a59','#e8a361','#ffca74','#ffdb87']
  const green=['#223d31','#385125','#63732b','#87952c','#b7bd35','#dad149']
  const boundary=x=>546+7*sin(x*.013+2)+9*sin(x*.004)-.12*max(0,x-1100)+5*shade(x*.044,.2)
  const tint=(x,y)=>{
   const a=x*.014+y*.027,b=y*.056
   return min(5,max(0,floor(1.2+.0026*x+.6*sin(x*.011)+.57*cos(.055*y)+2.9*shade(a,b)+1.3*shade(a*3,b*2)+.6*shade(a*8,b*4))))
  }
  for(let x=0;x<1280;x+=2){
   const top=boundary(x),low=top+43+9*sin(x*.018-1)+6*shade(x*.025,4)
   const falloff=abs(x-644)/644
   const start=min(515,top-15)-14*shade(x*.021,.58)
   const end=max(low+12,621+11*sin(x*.005-2)+15*shade(x*.023,.14)-25*falloff)
   for(let y=round(start);y<end;y+=2){
    const edge=min(y-top,low-y),k=tint(x,y)
    const c=edge>0?earth:green
    g.globalAlpha=min(1,max(.04,(y-start)/19),max(.04,(end-y)/26),max(.02,(1260-x)/180))
    box(x,y,2,2,c[edge>2&&edge<6?max(0,k-1):k])
   }
  }
  g.globalAlpha=1
  // Bands of short grass and scuffs at the two sides of the footpath.
  for(let j=0;j<3700;j++){
   const x=noise(j)*1280,y=boundary(x)+(j%2?48+8*sin(x*.018-1)+noise(j*7)*16:-3-noise(j*7)*15)
   if(x>1100&&noise(j+31)<(x-1100)/160)continue
   const l=tint(x,y),a=noise(j*3+741),v=2+a*8
   line(x,y,x+v*.53,y-v,green[l],j%2+1)
   dot(x+2,y-v,green[min(5,l+1)],2)
   if(j%4)dot(x-2,y,green[max(0,l-1)],4)
   if(j%3===0)dot(x,boundary(x)+7+30*noise(j+13),j%2?'#4c1e3438':'#fff39a4a',4+9*a)
  }
  for(const [x,y] of [[96,559],[208,572],[517,555],[762,569],[1158,540]]){
   for(let j=0;j<7;j++){
    const a=x+noise(j+x)*47,b=y+noise(j+y)*8,w=1+j%4
    oval(a,b,w+1,1,'#451c3057')
    dot(a-w,b-1,'#c68960',w*2);dot(a,b-1,'#ffd18b',w)
   }
  }
  // Under the seat, the grass is pressed flat by pairs of swinging feet.
  for(let j=0;j<180;j++){
   const a=noise(j)*Math.PI*2,b=noise(j+53),x=678+123*cos(a)*b,y=503+sin(a)*b*14
   box(x,y,4+9*noise(j+9),1+j%2,green[tint(x,y)]+(b>.65?'4a':'be'))
  }
 }
 function waymarker(g){
  const {box,dot,line}=SceneRaster.pens(g),sh=SceneRaster.shape(g)(0,0)
  sh('#261925',14,393,41,368,130,368,130,418,42,418)
  sh('#904920',18,393,43,371,127,371,127,414,43,414)
  sh('#63331f',25,393,44,375,124,375,124,411,44,411)
  line(20,393,43,371,'#ffbf6c',2);dot(43,371,'#ffbf6c',84)
  for(const x of [35,120]){
   box(x-2,391,5,5,'#281620');dot(x-1,391,'#fce098',3)
  }
  for(let j=0;j<9;j++)dot(51+sin(j*4.1)*6,377+j*4,'#ef944342',24+41*abs(cos(j)))

  box(836,470,87,7,'#552818');box(837,470,85,4,'#c57832');dot(837,470,'#ffbc5e',85)
  for(const x of [842,917]){
   box(x,469,3,4,'#5d311f');dot(x,469,'#ffeeaf',2)
  }
 }
 function paint(g){
  distance(g);oak(g);path(g);waymarker(g)
 }
 // The bluebells follow the same passing gust as the oats. Keep the heel
 // of each leaf still. The stem, raceme and bells share a single bend.
 const stems=[[201,713,65,-23],[190,715,59,3],[207,716,78,12],[347,662,45,-4],[351,664,53,18],
  [760,707,62,19],[795,716,40,15],[774,715,80,22],[1107,714,51,-8],[1156,655,59,20],[1160,654,45,5],
  [566,484,37,-6],[558,483,41,5],[566,485,32,14],[953,501,48,9],[961,497,42,18],[970,501,56,15]]
 const petals=[['#183b33','#07162a'],['#40742e','#163336'],['#aabe2c','#476078'],['#2b338f','#0d1635'],
  ['#5d58d8','#233871'],['#889bff','#4862a2'],['#edeeff','#94acd5'],['#fff3b9','#bad3e6']]
 function blend(day,dark,k){
  if(k<=0||k>=1)return k>0?dark:day
  const [a,b]=[day,dark].map(c=>parseInt(c.slice(1),16))
  return 'rgb('+[16,8,0].map(n=>Math.round((a>>n&255)*(1-k)+(b>>n&255)*k)).join(' ')+')'
 }
 function animate(g,s,v,t,night){
  const {line,dot,box}=SceneRaster.pens(g)
  // The painting behind them turns from day to night over the evening.
  const late=night?1:WeatherArt.hour(s).night
  const [ink,stem,lit,deep,blue,sky,white,word]=petals.map(([day,dark])=>blend(day,dark,late))
  g.textAlign='center';g.fillStyle=word;PanelType.draw(g,'ROAD',78,401,21)
  const gust=s.calm?0:ValleyDay.at(s).wind+.16
  for(const [x,y,h,lean] of stems){
   const a=t-x/414,w=gust*(.38+.67*sin(a*1.31)+.34*sin(a*2.25+.73)+.2*sin(a*4.31))
   const bend=lean+w*h*.12,r=h>50?2:1
   const u=k=>x+bend*k*k,v=k=>y-h*k
   for(let j=0;j<8;j++){
    line(u(j/8),v(j/8),u((j+1)/8),v((j+1)/8),ink,r+1)
    line(u(j/8),v(j/8),u((j+1)/8),v((j+1)/8),stem,r)
   }
   const leaf=SceneRaster.shape(g)(x,y,(x%3?-1:1)*(.45+abs(sin(x))*.74),.5+h/105)
   leaf(ink,-2,1,-7,-4,-11,-15,-16,-22,-9,-19,-1,-6,6,-16,14,-19,6,-4,2,1)
   leaf(stem,-1,-1,-6,-5,-11,-15,-14,-20,-9,-16)
   leaf(lit,1,-3,8,-16,11,-17)
   for(let j=0;j<5;j++){
    const k=.58+j*.1,dir=j%2?-1:1,X=round(u(k)+dir*(5+r)),Y=round(v(k))
    line(u(k),Y,X,Y-2,lit)
    box(X-r-1,Y-1,2*r+3,4+r,deep)
    box(X-r-2,Y+3,2*r+5,2,deep)
    box(X-r,Y-2,2*r+1,5+r,blue)
    box(X-r,Y-2,r+1,3,sky)
    dot(X-r-1,Y+2,sky,r+1);dot(X,Y-2,white,r+1)
    dot(X-r,Y+4,sky,r);dot(X+2,Y+4,sky,r)
   }
  }
 }
 // Through the lens the bird stands on the old hand-painted arrow.
 RoomArt.add('meadow',{paint,animate,lens:distance,hills:distance,standing:oak})
})()
