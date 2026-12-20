/* The lower Bellweather trail. Paint on the masked near plane at 2160
   pixels across. The switchbacks use the same pitch up the whole hill. */
(()=>{
 'use strict'
 const {round,min,max,sin,cos,abs,floor,ceil}=Math
 const clamp=x=>min(1,max(0,x))
 const amber=['#763d3e','#8a4841','#a55a46','#b96848','#c97649','#d18550','#de8f4e','#ee9d54','#ffa955','#ffbc67','#ffce76','#ffdd8e']
 const seed=i=>abs(sin(i*121.723+68.11)*25712.597)%1
 // The same strip of worn clay bends around each turn. Accumulate
 // distances before painting so no end caps show through at a fork.
 function trail(g,room){
  const fork=room==='fork',tarn=room==='timberline',w=1080,h=g.canvas.height/2
  const coverage=new Uint8Array(w*h)
  function span(x,y,u,v,r,b){
   const dx=u-x,dy=v-y,len=dx*dx+dy*dy,reach=max(r,b)
   const left=max(0,floor((min(x,u)-reach)/2)),right=min(w,ceil((max(x,u)+reach)/2))
   const top=max(0,floor((min(y,v)-reach)/2)),bottom=min(h,ceil((max(y,v)+reach)/2))
   for(let j=top;j<bottom;j++)for(let i=left,k=j*w+left;i<right;i++,k++){
    const a=2*i-x,q=2*j-y,t=clamp((a*dx+q*dy)/len)
    const d=((a-t*dx)**2+(q-t*dy)**2)/(r+t*(b-r))**2
    if(d<1)coverage[k]=max(coverage[k],round(255*(1-d)))
   }
  }
  if(fork){
   const radius=y=>17+y*.023
   Fork.eachLane(({pts,steps})=>{
    if(steps)return
    for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i]
     span(a.x*4/3,a.y*4/3,b.x*4/3,b.y*4/3,radius(a.y),radius(b.y))
    }
   })
  }else{
   const {cross}=Alpine.rooms[room].trail
   // The path narrows into board ends on each abutment.
   for(let x=0;x<1620;x+=18){
    if(!tarn&&x>603&&x<972)continue
    const [y,r]=cross(x),[v,b]=cross(x+18)
    span(x*4/3,y*4/3,(x+18)*4/3,v*4/3,r*1.48+4,b*1.48+4)
   }
  }
  const {box,dot}=SceneRaster.pens(g)
  const dapple=SceneRaster.dapple(seed)
  for(let y=0;y<h;y++){
   let start=0,prev=-1
   for(let x=0;x<=w;x++){
    const k=y*w+x
    let n=-1
    if(x<w&&coverage[k]){
     const u=x+y*1.75
     const edge=coverage[k]/255+.3*dapple(x/9,y/2.7)
     // Basalt and pine on either side break the long cast shadows.
     const gap=dapple(u/74,y/25)+.6*dapple(u/28,y/13)+.56*dapple(x/8,y/3)
     const light=clamp(.44+gap*1.7+.22*sin(.035*u))
     const color=round(2+edge*3+light*(fork?5:4)+dapple(x/12,y/6)+Number(tarn))
     if(edge>.05)n=(edge<.33?0:edge<.62?12:24)+min(11,color)
    }
    if(n!==prev){
     if(prev>=0){
      g.globalAlpha=prev<12?.19:prev<24?.46:.81
      box(start*2,y*2,2*(x-start),2,amber[prev%12])
     }
     prev=n;start=x
    }
   }
  }
  g.globalAlpha=1
  // Little rakes of gravel at the verge. Keep the packed middle quiet.
  for(let j=0;j<h;j++)for(let i=0,k=j*w;i<w;i++,k++){
   const c=coverage[k]
   if(c<27||seed(k)>(c<135?.048:.016))continue
   const x=2*i,y=2*j,b=seed(k+31)*9+3
   if(c<121&&seed(k+42)<.19){
    box(x-2,y+1,b,2,'#7031397f')
    box(x,y-1,b*.6,3,'#805049')
    dot(x+1,y-1,'#ffc77b',b*.52)
   }else{
    dot(x,y,k%3?'#ffdb9f65':'#893c3647',b)
    if(!(j%3))dot(x+b+2,y-1,'#ffdc8791',b*.4)
   }
  }
 }

 // Short and long shoots in one fan, the dark stem left visible through
 // the forks. The larches at the tarn turn sideways in the high wind.
 const spruce=['#10233b','#083c49','#085854','#35743d','#86a633','#d2ce3e']
 const gold=['#242438','#184242','#4a6b31','#92a32e','#d0c83d','#ffe66e']
 function bough(g,x,y,length,height,colors){
  const p=SceneRaster.shape(g)(x,y,length/86,height/41)
  const [ink,dark,leaf,green,sun,rim]=colors
  p(ink,-2,-2,11,-5,23,7,39,7,62,18,79,21,89,35,81,31,76,34,74,29,64,29,64,37,56,32,51,24,46,31,36,25,31,32,23,25,20,18,16,22,12,14,0,9)
  p(dark,0,-1,11,-4,21,4,38,4,55,12,64,12,79,19,88,30,74,22,78,29,70,23,64,22,58,29,50,22,46,25,34,18,31,27,24,21,21,11,18,17,13,9,2,7)
  p(leaf,4,-3,15,-7,27,2,39,1,50,7,61,7,67,11,78,13,86,20,76,18,80,22,67,17,63,21,57,16,53,19,48,13,37,11,32,16,25,10,18,12,15,7,10,2)
  p(green,11,-6,21,-5,27,0,32,-2,47,3,55,2,62,6,70,5,80,12,90,15,82,16,66,12,63,16,53,10,42,11,38,7,29,8,26,5)
  p(sun,19,-6,31,-4,36,-6,47,1,52,0,59,5,47,4,40,2,41,5,28,1)
  p(sun,60,6,74,3,79,8,87,8,91,14,78,12,74,9,70,12)
  p(rim,66,4,74,2,80,7,74,6,71,8)
  p(rim,38,-5,44,-4,48,1,42,-2)
 }
 function spray(g,x,y,width,depth,colors){
  const {line,noise,box}=SceneRaster.pens(g)
  const sign=Math.sign(width),span=abs(width)
  const mid=f=>y+depth*(f*.67+.083*sin(f*6))
  for(let i=1;i<=8;i++){
   const a=(i-1)/8,b=i/8,u=x+a*width,v=x+b*width
   line(u,mid(a),v,mid(b),'#121c2a',i<5?6:3)
   line(u,mid(a)-1,v,mid(b)-1,i<6?'#6f3831':'#4e5a31',i<5?3:1)
  }
  const twigs=ceil(span/14)
  for(let i=twigs;i>0;i--){
   const f=i/(twigs+1),u=x+width*f,v=mid(f)
   const a=seed(i+x+2),b=seed(i+y+117),z=sign*(1-.43*f)
   const w=min(79,span*.5)*(a*.55+.58)*z,h=(27+27*b)*(colors===gold?.58:1)
   line(u,v,u+w*.63,v+h*.42,colors[0],3)
   bough(g,u,v,w,h,colors)
   bough(g,u+w*.36,v+h*.24,w*.65,h*.57,colors)
   if(i%3)bough(g,u+w*.5,v+h*.33,w*.54,-h*.42,colors)
   for(let j=0;j<8;j++){
    const r=noise(i*19+j),dx=u+w*(.35+r*.6),dy=v+h*(.3+r*.35)
    if(colors===gold){
     const u=dx+6*sign*noise(i+j),v=dy-4+4*sin(j*3)
     line(dx,dy,u,v,colors[3+j%2],2)
     box(u,v-1,3,2,colors[4+j%2])
    }else{
     line(dx,dy,dx+sign*5,dy+4+8*noise(i-j),colors[j%3],2)
     line(dx+2,dy,dx+sign*6,dy+4,colors[3+j%2])
    }
   }
  }
 }
 function firs(g){
  // Clear the open gap between the two stands so that stray flecks of
  // sunlit cloud don't hang still while the inlet pans behind them.
  g.save();g.globalCompositeOperation='destination-out'
  SceneRaster.shape(g)(0,0)('#000',318,138,416,126,450,93,486,95,506,125,512,189,495,209,427,265,303,244,284,179)
  g.restore()
  for(const [x,y,side,w,h] of [[130,96,1,158,87],[138,160,1,118,68],[143,196,1,64,33],[663,69,-1,101,56],[650,127,-1,134,61],[682,192,-1,85,39],[718,50,1,190,88],[731,131,1,126,73],[1695,0,1,191,109],[1610,67,-1,108,41]]){
   spray(g,x,y,side*w,h,spruce)
  }
 }
 // The timber bridge seats on two banks. Faces go down first, with
 // the end grain of the decking and both rows of spikes over them.
 function crossing(g){
  const {box,line,oval,dot,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const ink='#1b1826'
  const gap=g.createLinearGradient(0,527,0,592)
  gap.addColorStop(0,'#001329fc');gap.addColorStop(.48,'#012046b2');gap.addColorStop(1,'#04345600')
  shape(0,0)(gap,883,519,1255,519,1250,563,1222,582,1191,576,1173,586,977,573,899,589)
  for(const [x,dir] of [[875,1],[1259,-1]]){
   const p=shape(x,519,dir,1)
   p(ink,-20,-2,24,-2,27,65,17,77,-20,71)
   p('#432736',14,0,22,2,24,64,13,74)
   box(x-16,520,31,71,'#64352a');box(x-14,525,16,60,'#975737')
   box(x-14,526,5,45,'#cc7a48');box(x-15,529,2,38,'#e7a154')
   for(let j=0;j<22;j++)box(x-12+noise(x+j)*24,523+noise(187+j)*37,1,5+19*noise(j),j%2?'#3d1a235e':'#ffbc5f69')
   p(ink,6,31,43,3,83,4,17,52,9,51)
   p('#744031',11,33,44,6,73,6,14,48)
   p('#462536',16,43,72,3,78,4,16,49)
   p('#d48243',9,32,41,7,47,7,10,36)
   p('#462b35',23,30,36,19,48,14,31,26)
   for(const y of [527,562]){
    box(x-19,y,37,9,ink);box(x-17,y+1,33,5,'#4c4244')
    dot(x-16,y+1,'#c79053',20);dot(x-16,y+2,'#fbc271',7)
    for(const u of [x-11,x+10]){
     oval(u,y+4,3,3,ink);oval(u,y+3,2,2,'#81625b');dot(u-1,y+2,'#ffe28f',2)
    }
   }
   p('#103739',-29,73,-12,60,2,66,8,60,21,70,13,77,-10,78)
   p('#406334',-24,70,-13,60,-3,62,2,67,9,60,18,70,11,69,5,73,-7,69)
   p('#aab630',-22,68,-12,59,-5,61,-10,64,-11,66)
   for(let j=0;j<72;j++){
    const u=x-21+41*noise(j+x),v=582+noise(27+j)*13-2*sin(u*.35)
    const c=j%3?'#164328':'#122e32'
    box(u,v,3+noise(117+j)*6,3,c)
    box(u+2,v-1,4,2,j%3?'#596f2e':'#9aa731')
    if(j%4===0)dot(u+2,v-2,'#dac734',2)
   }
  }
  box(812,506,512,30,ink);box(815,515,505,18,'#542734');box(817,519,503,9,'#824332')
  box(817,517,504,3,'#281b26');box(819,529,501,2,'#b05e34')
  for(let i=0;i<126;i++){
   const x=818+round(noise(i)*474),y=518+floor(noise(i+1)*13)
   dot(x,y,i%3?'#331c25a8':'#db823a95',2+noise(i+23)*26)
  }
  for(const x of [833,875,919,1215,1259,1300]){
   oval(x,525,5,5,ink);oval(x,524,3,3,'#66545a')
   dot(x-2,522,'#ffca76',4);dot(x-2,523,'#ffe099',2)
  }
  const end=[810,835,854,879,900,923,940,961,985,1003,1022,1043,1067,1087,1110,1129,1153,1175,1193,1215,1238,1262,1281,1305,1325]
  const face=['#935337','#95503e','#a55c3d','#824436']
  const wood=['#d88b48','#dfa25e','#eeaa56','#efb15e','#d38849']
  for(let i=0;i<end.length-1;i++){
   const x=end[i],w=end[i+1]-x,u=(1067-x)*.1,y=506+round(noise(i)*2)
   const a=shape(x,y)
   a(ink,-1,10,-1,0,u-1,-18,u+w+2,-18,w+1,0,w+1,10)
   a(wood[i%5],0,-1,u,-16,u+w-3,-16,w-2,-1)
   a('#ffcb73',1,-2,u+1,-16,u+5,-16,6,-2)
   a('#aa522e',w-5,-2,u+w-6,-16,u+w-3,-16,w-3,-2)
   for(let j=0;j<9;j++){
    const z=round(noise(50+i*9+j)*(w-7))+3,v=round(noise(23*i+j)*10+2)
    line(x+z+u*v/16,y-v,x+z+u*(v+4)/16,y-v-4,j%2?'#ffe292aa':'#995331bb')
   }
   box(x,y-1,w-2,9,face[i%4]);box(x,y-2,w-2,2,'#ffca69')
   dot(x+1,y-2,'#ffe698',w*.48)
   for(const z of [4,w-6]){
    box(x+z,y+2,1,4,'#5d3231');dot(x+z+1,y+3,'#c27745',3)
    const a=x+z+u*.31
    box(a,y-6,3,2,'#452730');dot(a,y-7,'#ffecb9',2)
   }
   if(!(i%3))line(x+6,y+7,x+8,y+3,'#46202b')
  }
 }
 function cascade(g,s,v,t){
  // Two lips turn the flow white. Foam settles in the shadow of the
  // span before the faster threads of AlpineAir carry it downstream.
  const {box,noise}=SceneRaster.pens(g)
  for(const [x,y,w,h] of [[1178,279,46,13],[1073,408,23,8],[1130,483,68,17],[1092,554,77,8],[1100,646,60,8]]){
   for(let i=0;i<36;i++){
    const u=noise(i+x)*2-1,a=(t*(.78+noise(i)) +noise(i+57))%1
    const b=(1-u*u)*sin(Math.PI*a)
    const k=x+u*(w+12*a)-6*a,q=y-h*b*noise(i+69)-2*a
    box(k,q,2+9*b,i%4?2:3,y===554?'#8cd4ff6e':i%3?'#dbffff9c':'#eeffffd6')
    if(i%3===1)box(k+2,q-3-5*b,2,2,'#ebfffccb')
   }
  }
 }
 RoomArt.add('ravine',{paint(g){firs(g);trail(g,'ravine');crossing(g)},animate:cascade})
 // Blue Tarn. The still reflection sits above a submerged shelf. Keep
 // the lichen and the lower stones visible through the lighter water.
 const shoreline=[[809,426],[884,421],[920,417],[969,408],[1048,403],[1141,407],[1229,410],[1286,425],[1324,431],[1297,445],[1290,460],[1255,462],[1240,473],[1195,476],[1154,486],[1122,490],[1031,489],[972,487],[933,480],[885,475],[822,455]]
 function water(g){
  const {box,noise,oval,line}=SceneRaster.pens(g)
  g.save()
  g.beginPath()
  for(const pt of shoreline)g.lineTo(...pt)
  g.closePath();g.clip()
  const dye=g.createLinearGradient(0,402,0,496)
  for(const [p,c] of [[0,'#132e5666'],[.28,'#115b959c'],[.51,'#118fc3cc'],[.75,'#0ec2c7ee'],[.93,'#6be2cfdc'],[1,'#bdf8d49c']])dye.addColorStop(p,c)
  box(808,400,548,98,dye)
  const p=SceneRaster.shape(g)(0,0)
  p('#12335589',1186,401,1361,418,1290,472,1258,453,1242,454,1222,438,1233,433,1207,425)
  p('#2043627a',812,421,928,398,1050,403,991,415,966,433,948,431,918,454,919,467,861,469)
  p('#0e57858b',974,404,1126,405,1107,413,1118,421,1089,432,1076,451,1062,446,1056,451,1042,443,1029,446)
  // Narrow glacial tributaries across the reflection of the cirque.
  for(const [x,y,w,h] of [[964,424,57,35],[1143,439,62,41],[1184,433,38,37],[1223,426,34,18],[1033,447,17,22]]){
   for(let j=0;j<h;j++){
    const f=j/h,b=round((.35+noise(y+j))*(1-f)*w*.6)
    const u=x-13*f+18*noise(x+j*2)
    box(u-b,y+j,b*2,1,j%5?'#affbff4a':'#e4fcff88')
    if(j%2)box(u-b*.7,y+j,b*.37,1,'#dbffff68')
   }
  }
  for(let i=0;i<300;i++){
   const x=803+noise(i)*549,y=404+noise(i+8)*87
   const c=i%3?'#0c466439':y>439?'#c3fff997':'#61dce960'
   const w=4+noise(i+45)*31
   box(x,y,w,1,c);if(i%3===0)box(x-3,y+1,w*.44,1,c)
  }
  for(let i=0;i<93;i++){
   const x=903+noise(i+137)*380,y=474+noise(i)*18+5*sin(x*.018)
   const k=1+4*noise(i+5)
   oval(x,y,k,1+i%2,'#14616492');box(x-1,y-2,k,1,'#bef2ca')
  }
  for(let i=1;i<shoreline.length;i++){
   const [x,y]=shoreline[i-1],[u,v]=shoreline[i]
   const s=i<=9?1:-1
   line(x,y+s,u,v+s,'#153c614a',2)
   for(let j=0;j<8;j++){
    const z=noise(i*23+j),a=x+z*(u-x),b=y+z*(v-y)+s*(3+noise(j)*5)
    box(a,b,4+13*noise(j),1,s>0?'#92bfb956':'#e7fff2b9')
   }
  }
  g.restore()
  for(const [x,y,d] of [[971,483,8],[1002,491,5],[1027,492,6],[1068,491,4],[1134,488,6],[1234,474,10],[1243,471,7],[1286,461,12],[1275,425,8],[1253,421,5],[1042,403,6],[1004,405,5],[928,416,6]]){
   oval(x,y+2,d+3,1,'#1954698c')
   oval(x,y,d,2,'#364860')
   box(x-d*.71,y-3,d,2,'#9f9788');box(x-d*.61,y-4,d*.73,1,'#f8e5ac')
   box(x-3,y+3,d,1,'#a6ece1')
  }
 }
 // The player's near hand is at (833,459), the heels at (878,490).
 // A natural split opens on the shaded face just left of the hand.
 function seat(g){
  const {box,line,noise,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  oval(837,495,115,11,'#1226379a')
  p('#192c41',733,475,764,451,809,442,887,442,913,454,924,477,916,493,864,502,767,500)
  p('#4c5462',737,473,770,451,826,449,911,458,920,478,915,490,904,490,896,495,829,498,762,492)
  p('#737b83',770,469,791,455,809,458,802,488,793,494,758,490)
  p('#353b52',801,493,813,457,857,456,853,479,844,484,843,496)
  p('#82888c',816,464,872,455,864,484,854,490,852,497,841,496,845,486,824,488)
  p('#a4947e',858,496,884,459,911,457,918,475,914,490,902,490,898,480,885,481,878,496)
  p('#dfb37e',881,468,891,454,907,455,916,472,904,462,899,461,892,466,890,478)
  p('#aa9d8c',729,464,754,437,776,433,832,437,852,434,903,442,913,456,872,462,817,463,797,471)
  p('#f6d599',747,456,762,437,782,436,799,439,819,438,860,435,901,443,909,454,856,459,843,455,818,460,810,457,798,464,784,461,765,465)
  p('#fff1bc',775,438,790,437,830,440,853,435,879,440,867,444,847,442,831,445,827,443,796,449)
  p('#fff4d1',864,452,892,443,902,444,910,453,893,450,871,455)
  p('#836f6a',747,452,777,440,795,447,780,446,775,452,765,450,759,454)
  p('#4b4e56',783,471,791,456,787,451,805,442,796,451,800,455,794,458,794,466)
  p('#272f42',797,493,805,478,802,473,809,461,806,476,809,475,805,486)
  p('#474659',878,492,887,484,890,475,897,471,895,468,902,459,892,467,893,471,884,477)
  for(let i=0;i<178;i++){
   const x=765+noise(52+i)*137,y=441+noise(163+i)*43
   box(x,y,1+noise(i)*5,1,i%2?'#ffe3aa6b':'#43394850')
   if(i%4===1&&x<816)line(x,y,x-3,y+4,i%3?'#aba279':'#817c67',2)
  }
  for(const [x,y] of [[737,474],[752,471],[752,479],[768,485],[781,494],[810,499],[746,489],[905,495],[918,489],[924,491],[933,495]]){
   oval(x,y,15,5,'#123336');oval(x+1,y-2,12,5,'#4c722d')
   for(let i=0;i<9;i++){
    const a=x-10+noise(i+y)*20,b=y-2+noise(i+x)*6
    line(a,b,a-5+noise(i)*9,b-4-i%5,'#1f5037',3)
    line(a+1,b,a-3+noise(i)*9,b-5-i%5,i%2?'#83a52a':'#c3ca3c',2)
    if(i===2||i===6)box(a+2,b-10,3,3,'#ffe64f')
   }
  }
 }
 const trees=[[507,465,.59],[417,466,.96],[1714,356,.51],[1821,344,.75]],shoots=[]
 function larches(g){
  const {box,line}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  g.save();g.globalCompositeOperation='destination-out'
  shape(0,0)('#000',264,307,505,288,500,414,445,455,303,430,283,411)
  g.restore()
  shoots.length=0
  for(const [x,y,z] of trees){
   const p=shape(x,y,z,z)
   p('#182239',-43,8,-19,-8,-23,-36,-41,-79,-52,-109,-47,-145,-28,-178,-37,-144,-37,-110,-27,-71,-9,-50,2,-21,7,-6,27,8,-3,1)
   p('#764334',-31,4,-15,-6,-20,-38,-39,-78,-49,-109,-43,-146,-35,-157,-42,-112,-31,-75,-15,-51,-5,-21,1,-6,11,2,-8,-2)
   p('#d28847',-11,-5,-13,-24,-26,-57,-10,-36,-2,-16,-6,-13,1,-5)
   p('#ebb75d',-34,-71,-45,-98,-44,-124,-38,-96,-34,-88)
   for(const [x0,y0,w,h] of [[-41,-141,103,-36],[-44,-121,141,-18],[-33,-86,90,-26],[-17,-44,49,-15],[-36,-139,-45,-12],[-31,-167,65,-38],[-39,-98,-36,11]]){
    if(x===1714&&(w>100||w<0)||x===508&&w>120||x===424&&w===49)continue
    const u=x+z*x0,v=y+z*y0,q=z*(.85+.45*seed(x+w))
    line(u,v,u+w*z*.4,v+h*z*.7,'#272136',4)
    spray(g,u+z*w*.18,v+z*h*.32,w*q,h*z,gold)
    if(w>44)shoots.push([u+z*w*.18+w*q*.9,v+z*h*.89])
   }
   p('#1a3336',-55,6,-49,-13,-21,-21,-10,-8,6,-13,37,-11,69,4,59,17,4,14,-13,22,-39,20)
   p('#535d51',-54,6,-46,-12,-23,-17,-15,-7,-20,4,-5,14,-29,15)
   p('#bfb994',-54,1,-43,-13,-22,-18,-16,-8,-35,-9)
   p('#f7dda5',-44,-12,-29,-17,-21,-17,-25,-12)
   for(let j=0;j<114;j++){
    const a=x+z*(-67+seed(j)*140),b=y+z*(abs(a-x)*.12-4+seed(j+23)*19)
    box(a,b,4+seed(j+8)*8,4,'#16402b7d')
    line(a,b,a-5+seed(j+x)*10,b-8*seed(j+12),j%2?'#709427':'#acb435',2)
    if(j%5===0)box(a-3,b-6,3,2,j%2?'#fcd650':'#ffe8aa')
   }
  }
 }
 function breeze(g,s,v,t){
  if(s.calm)return
  const wind=AlpineAir.sound().wind||0
  const {box,line}=SceneRaster.pens(g)
  for(const [a,q] of shoots){
    const tip=q+round((2+wind*5)*sin(t*1.7+a*.04))
    line(a,q,a+9,tip,'#65832b',2)
    box(a+6,tip-1,8,2,'#e7cd3e');box(a+13,tip-2,3,1,'#ffe87e')
  }
  // One shimmer against each lit shoulder. The existing tarn sprites
  // handle moving drops and wavelets in the middle of the pool.
  for(let i=0;i<42;i++){
   const d=max(0,sin(i+1.8*t))
   if(d<.36)continue
   const x=(i%2?1159:964)+seed(i)*65-7*d,y=435+seed(i+2)*37
   box(x,y,d*11,1,'#d8fffac9')
   if(d>.94)box(x+5,y-1,2,3,'#f7fff8')
  }
 }
 RoomArt.add('timberline',{paint(g){trail(g,'timberline');water(g);seat(g);larches(g)},animate:breeze})
 // Lupines grow in banks just to the side of a turn. The palmate
 // leaves stay on the near plane. Each spire sways around a fixed stem.
 const heads=[],purple=[
  ['#302762','#52359a','#864fd1','#b58af5','#ffd8fc'],
  ['#242459','#3738a2','#6d6deb','#acafff','#f4eeff'],
  ['#4d295e','#733196','#a255ce','#de8ce9','#ffe4ef']
 ]
 function flower(hue,h){
  const c=document.createElement('canvas')
  c.width=21;c.height=h+5
  const {box,dot}=SceneRaster.pens(c.getContext('2d'))
  const a=purple[hue]
  box(9,2,3,h,a[0]);box(10,1,1,h,a[2])
  for(let y=h-1;y>0;y-=6)for(const dir of [1,-1]){
   const n=round(2+3*sin(2*y/h)+seed(y+dir)*2),u=dir>0?10:10-n,v=y+(dir===1?2:0)
   box(u-1,v-3,n+2,5,a[0]);box(u,v-4,n,4,a[dir>0?2:1])
   box(u,v-4,n-1,3,a[dir>0?3:2])
   box(u+1,v-5,n-2,2,a[dir>0||y<h*.4?4:3])
   dot(u+1,v-4,a[4],1)
  }
  box(9,1,3,4,a[3]);box(10,0,2,2,a[4])
  return c
 }
 function lupines(g,cx,cy,n,r,h,hue){
  const {noise,box,line,oval}=SceneRaster.pens(g)
  for(let j=0;j<n;j++){
   const a=(2*j+1)/n-1
   const x=round(cx+r*a+noise(j+cx)*11),y=round(cy+noise(j+cy)*15)
   const height=round(h*(1-.35*abs(a))*(.74+.42*noise(x+y)))
   const top=flower(j%4?hue:(hue+1)%3,round(height*.55))
   const lean=round(9*a-4+noise(x)*10)
   heads.push({x,y,height,top,lean})
   oval(x,y,12,3,'#1034348c')
   for(let i=-3;i<4;i++){
    const u=x+i*6+noise(i+x)*9-3,v=y-8-13*noise(j+i+30)
    line(x,y,u,v,'#0e3736',4)
    line(x,y-2,u,v,'#507e2d',3)
    line(x+i*3,y-6,u,v-3,i%2?'#85ab3a':'#bbc634')
    box(u-1,v-3,4,2,'#ede65b')
   }
   for(let i=0;i<16;i++){
    const u=x+noise(i+x)*42-21,v=y+noise(i+y)*8
    line(u,v,u+3*sin(i),v-4-noise(i)*6,i%3?'#406024':'#71962f',3)
    box(u-1,v-4,4,2,i%3?'#9aad25':'#e4dc4b')
   }
  }
 }
 function blossoms(g,s,v,t){
  const {line}=SceneRaster.pens(g),wind=s.calm?0:AlpineAir.sound().wind||0
  for(const {x,y,height,top,lean} of heads){
   const bend=wind*height*.09*(.58+sin(t*1.48+x*.029)+.34*cos(t*3.7+y))
   const u=round(x+lean-bend),q=y-height
   const a=round(x+(u-x)*.39)
   line(x,y-6,a,q+top.height-7,'#173136',3)
   line(x+1,y-6,a+1,q+top.height-7,'#8eaf40')
   line(a,q+top.height-7,u,q+top.height-11,'#6e9c3c',2)
   g.drawImage(top,u-10,q)
  }
 }
 // Three flights, each with a different rise and a worn center. Keep
 // the bronze of the path showing between the upper and lower runs.
 function stairs(g,x,y,w,index){
  const {box,line,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const split=round(w*(.29+.31*noise(y)))
  for(const [offset,b] of [[0,split],[split,w-split]]){
   const a=x+offset,d=y-round(noise(b)*3)
   const p=shape(a,d,b/48,1)
   p('#352737',-1,-8,4,-15,46,-16,49,-4,48,8,4,8,-1,5)
   p('#514652',0,-4,48,-4,47,6,3,7,0,5)
   p('#77605b',1,-4,43,-4,36,4,26,3,21,6,1,4)
   p('#b5865f',0,-6,18,-3,13,2,8,2,5,4,0,2)
   p('#dfa164',-1,-6,6,-14,46,-14,48,-7,31,-4,16,-6,4,-4)
   p(index%3?'#eec081':'#f5cc85',1,-8,6,-13,44,-13,46,-7,31,-6,22,-8,16,-7)
   p('#ffecb3',-1,-6,8,-10,19,-10,22,-8,40,-8,44,-6,26,-5,18,-7,2,-4)
   if(index%3!==1)line(a+b-8,d-7,a+b-13,d+3,'#644547')
   for(let j=0;j<13;j++){
    const u=a+noise(j+d)*b*.77,v=d+3-noise(j+a)*14
    box(u,v,1+5*noise(j),1,j%2?'#6042415f':'#ffe7a98c')
   }
   for(let i=0;i<12;i++){
    const u=offset?x+w-4:x+1,v=d-10+noise(i+x)*16
    const k=u+(offset?1:-1)*noise(i+y)*11
    line(k,v,k-4+noise(i)*8,v-6,noise(i+d)>.5?'#273634':'#72772b',2)
    if(i%3===0)box(k-2,v-5,4,2,'#b7be42')
   }
  }
 }
 // The old lower spur is a pocket in a wall of granite. A split slab
 // leans over the end of the tread, with no sunlit continuation behind it.
 function bluff(g){
  g.save()
  g.translate(22,0)
  const p=SceneRaster.shape(g)(1858,1062),{box,line,noise}=SceneRaster.pens(g)
  p('#172637',-10,25,12,-22,51,-45,90,-57,137,-94,181,-105,213,-96,233,-76,281,-58,318,-74,318,55,254,71,206,66,153,74,90,50,46,53)
  p('#444b5c',-5,23,17,-19,60,-46,81,-45,77,18,39,44)
  p('#72818a',-5,23,13,-14,41,-24,68,-47,91,-48,37,-2,25,29)
  p('#c49a6c',6,7,25,-24,47,-34,67,-43,65,-39,49,-31,23,-16)
  p('#314056',45,40,71,-31,94,-53,141,-94,167,-87,129,4,111,47)
  p('#596375',53,35,70,-17,82,-18,94,-46,120,-58,108,-32,90,-19,91,14,71,24,65,39)
  p('#89919a',73,-18,108,-71,159,-103,181,-94,155,-67,131,-69,113,-48,99,-46)
  p('#e1b67b',102,-59,142,-94,161,-101,174,-95,161,-91,147,-89,144,-80,122,-80)
  p('#ffdc9a',135,-90,166,-106,197,-99,183,-97,169,-100,153,-94)
  p('#5e626b',108,39,128,-20,178,-90,195,-99,217,-91,228,-52,217,30,166,50)
  p('#c5986b',117,31,138,-32,184,-91,207,-89,179,-65,164,-30,157,-32,136,14)
  p('#e6c28d',159,-32,182,-84,201,-93,215,-86,194,-80,185,-62)
  p('#3b4153',165,35,181,-10,202,-16,207,-33,211,3,200,41)
  p('#74615d',212,35,229,-60,248,-68,278,-49,318,-73,318,51,261,61)
  p('#3d4956',225,45,245,-43,267,-41,275,-24,301,-42,318,27,259,54)
  for(let i=0;i<283;i++){
   const x=1893+noise(i)*239,y=1009+noise(i+33)*87
   if(x+y<2947)continue
   const d=noise(i+57)*7
   line(x,y,x-d,y+1.6*d,i%4?'#081c3a55':'#ffeea578',1+i%2)
  }
  for(const [cx,cy,w] of [[1874,1086,29],[1926,1105,53],[2025,1112,72],[2138,1101,58],[1989,974,24],[1923,1021,33]]){
   for(let i=0;i<w;i++){
    const x=cx+noise(i+cy)*2*w-w,y=cy+noise(i+cx)*17
    box(x,y,8,6,'#193330')
    line(x,y,x+6,y-5,'#48612a',5)
    line(x,y-2,x+7,y-9,i%3?'#7f962e':'#c2c637',2)
   }
  }
  g.restore()
 }
 function bends(g){
  trail(g,'fork')
  for(const flight of [
   [[911,642,85],[882,665,82],[851,689,85],[824,712,81],[791,737,90],[756,764,94],[713,792,99],[676,819,94]],
   [[1493,934,92],[1479,957,87],[1469,981,88],[1418,1023,90],[1425,1046,92],[1464,1068,89]],
   [[1676,414,130],[1711,438,116],[1741,463,103],[1756,487,112],[1780,513,110],[1806,541,104],[1820,569,105]]
  ])flight.forEach(([x,y,w],i)=>stairs(g,x,y,w,i))
  bluff(g)
  heads.length=0
  for(const bank of [
   [219,716,5,47,60,1],[358,968,5,54,66,0],[539,790,4,33,54,2],
   [711,613,7,74,72,0],[839,791,3,27,43,1],[1143,829,6,63,81,2],
   [1411,807,8,81,89,1],[1640,981,4,45,59,0],[1884,1015,7,54,99,2],
   [1937,1129,5,46,62,0],[2097,1114,6,72,78,1],[1191,537,6,65,72,0],
   [1996,630,5,43,52,2],[2100,318,6,60,91,1],[1211,236,5,51,51,2],
   [1547,125,8,86,66,1],[708,1427,9,121,92,0],[1708,1436,8,109,111,2]
  ])lupines(g,...bank)
 }
 RoomArt.add('fork',{paint:bends,animate:blossoms})
})()
