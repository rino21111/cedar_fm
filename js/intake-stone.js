/* Intake No. 4 · from the water steps to the crown of the arch.
   Cut the exterior once, on the exact grid the gameplay uses for
   the rain, water echoes and sky. Only the cached masonry uses 4/3. */
window.IntakeStone=(()=>{
 'use strict'
 const {round,cos,sin,PI}=Math
 const views=new Path2D('M48 354L50 254Q52 221 88 220Q123 222 125 256L125 352Z')
 for(const [x,w] of [[221,27],[251,28],[283,28],[314,28],[346,19]]){
  for(const [y,h] of [[122,29],[155,34],[193,33],[229,31],[264,31]])views.rect(x,y,w,h)
 }
 const mortar='#171925',steel='#21303e',wet='#86a3a0',sand='#efad52',sun='#ffe58c'
 const granite=['#434454','#3e4551','#47454d','#3e3c47','#50464b','#4b5057']
 function courses(g){
  const {box,dot,line,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g),p=shape(0,0)
  function block(x,y,w,h,seed){
   const a=round(3+5*noise(seed+51)),b=round(5+7*noise(seed))
   const p=shape(x,y)
   p('#2c2934',1,a,5,2,w-a,0,w,6,w-1,h-4,w-6,h,6,h,1,h-5)
   p(granite[seed%6],2,a,a,2,w-b,1,w-3,6,w-2,h-b,w-9,h-3,8,h-3,2,h-8)
   p('#aca6844d',2,a,a,2,w-b,1,w-11,4,b+4,4,4,a+7)
   p('#181d2d66',w-b,1,w-2,6,w-2,h-6,w-8,h-3,b,h-3,b+5,h-6,w-17,h-8,w-b,h-11,w-6,b)
   p('#20263644',3,h-8,10,h-14,18,h-15,28,h-20,26,h-15,w-29,h-14,w-13,h-19,w-8,h-7,13,h-5)
   const u=x+round(12+noise(seed+17)*(w-38)),v=y+round(8+noise(seed+18)*(h-18))
   dot(u,v,'#6c737a',9);dot(u+4,v-1,'#65636a',10)
   dot(u+9,v+1,'#363540',6);dot(u+13,v-4,'#686e6a',3)
   if(seed%3===1){
    p('#8b918347',b,7,b+26,5,b+14,9,b+9,10,b+2,17)
    line(x+b+18,y+1,x+b+11,y+8,'#292533')
    line(x+b+11,y+8,x+b+13,y+15,'#292533')
   }
   if(seed%4===0){
    p('#19293770',16,2,36,1,30,6,22,5,17,16)
    box(x+18,y+9,2,11,'#212732')
    dot(x+17,y+15,wet);dot(x+19,y+21,'#557279',2)
   }
  }
  box(0,0,1280,490,mortar)
  const levels=[-13,28,74,113,157,201,248,291,334,377,420,456,490]
  for(let i=1;i<levels.length;i++){
   let x=-round(64*noise(i)),j=0
   while(x<1280){
    const seed=i*31+j++,width=68+round(46*noise(seed))
    block(x,levels[i-1],width,levels[i]-levels[i-1],seed)
    x+=width
   }
  }
  // A portion of the outcrop still shows above the arch. The wet
  // cleavage planes meet the spring course; the right face sees sky.
  p('#161b26',0,4,75,6,123,39,141,90,188,113,202,159,188,210,180,232,102,225,44,252,0,311)
  p('#353643',0,11,69,6,124,57,135,92,82,144,0,198)
  p('#4a4953',0,68,74,28,43,59,2,103)
  p('#54515a',0,123,102,37,115,75,77,103,34,116)
  p('#343844',0,202,47,151,119,110,106,149,54,177,34,216,0,249)
  p('#383542',0,247,35,194,92,167,132,92,178,117,146,160,91,187,60,217,0,293)
  p('#4b484e',9,249,23,213,79,181,92,187,57,220)
  p('#55535b',95,175,146,112,182,126,154,133,153,149,121,164)
  p('#393c47',85,212,123,178,169,151,189,133,194,176,155,223)
  p('#62554b',133,191,167,177,185,152,186,178,171,197,158,193)
  p('#666773',0,177,17,159,31,158,57,152,36,170,12,174)
  p('#50535c',113,80,118,58,132,84,118,104,89,110)
  p('#827a66',138,119,147,113,164,124,145,117,120,142)
  p('#4a4448',72,227,131,179,127,193,97,215)
  p('#746453',127,208,143,194,166,202,171,222,148,214)
  for(const [x,y] of [[5,128],[81,105],[125,140],[155,178],[47,205]]){
   line(x,y,x+17,y-12,'#80867e',2);line(x+11,y-10,x+24,y-17,'#8ea5a2')
   dot(x+9,y-6,'#d1e6ce',3);dot(x+14,y-4,'#b3af8d',3)
   box(x+22,y-9,1,11,'#57707a')
   line(x+19,y-10,x+24,y-16,'#8d8e83')
   line(x+3,y-8,x+15,y-18,'#605f62',2)
   dot(x+22,y+1,'#a2b69e')
  }
  // Cool damp passage behind the headers. Under the center light the
  // same granite picks up a small pool of amber.
  box(0,0,1280,490,'#0b162438')
  box(800,0,480,462,'#0610228a')
  const lamp=g.createRadialGradient(654,153,14,654,153,162)
  lamp.addColorStop(0,'#f58c1cbf');lamp.addColorStop(.54,'#e572164f');lamp.addColorStop(1,'#ff770000')
  box(500,0,320,324,lamp)
  box(0,51,1280,14,'#16132355')
  box(0,0,1280,72,'#0d152238')
  p('#e4913521',190,84,210,85,148,222,116,223)
  p('#e4913533',220,122,220,188,194,245,166,227)
  for(const x of [222,493,758,1246]){
   box(x-9,62,40,366,'#1b132255')
   box(x-3,78,7,314,'#14131f5c')
  }
 }
 function portal(g){
  const {box,dot,line,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g),p=shape(0,0)
  // Draw the voussoirs along one radius. The deeply recessed inner
  // arch ends at the water, the facing stones bear on two jambs.
  const n=15
  for(let i=0;i<n;i++){
   const at=(t,r)=>[116-round(cos((i+t)*PI/n)*r),344-round(sin((i+t)*PI/n)*(r+3))]
   const key=i===7,spring=i===0||i===14,outer=key?130:spring?120:117
   const inner=key?76:81
   p(mortar,...at(0,43),...at(0,outer),...at(.5,outer+1),...at(1,outer),...at(1,43))
   p(i<5?'#714531':'#372832',...at(.034,43),...at(.04,81),...at(.95,81),...at(.95,43))
   p(i<3?'#ad6534':'#4c3834',...at(.04,52),...at(.04,62),...at(.95,62),...at(.95,52))
   p('#190e1e99',...at(0,62),...at(0,66),...at(1,66),...at(1,62))
   p('#1d1621',...at(0,72),...at(0,83),...at(1,83),...at(1,72))
   const lit=i>7&&i<14
   p(lit?'#916343':'#544344',...at(.03,inner+4),...at(.03,outer-3),...at(.18,outer),...at(.89,outer),...at(.98,outer-4),
    ...at(.95,inner+3),...at(.78,inner),...at(.21,inner))
   p(lit?['#ad7649','#d39145','#b27641'][i%3]:['#685652','#735c4e','#725d55'][i%3],
    ...at(.09,inner+6),...at(.09,outer-6),...at(.2,outer-2),...at(.83,outer-2),...at(.93,outer-6),...at(.88,inner+9),...at(.63,inner+7))
   p(lit?'#f6b64d':'#b38a5e',...at(.04,outer-10),...at(.1,outer-2),...at(.83,outer-1),...at(.6,outer-4),...at(.23,outer-5))
   line(...at(.2,inner),...at(.64,inner),lit?sand:'#875941')
   if(lit){
    p('#f8aa44',...at(.16,inner+7),...at(.55,outer-5),...at(.82,outer-7),...at(.45,inner+12))
    line(...at(.12,outer-6),...at(.42,outer-3),sun,2)
    line(...at(.14,inner+10),...at(.19,outer-9),'#ffdc79')
   }
   if(i%4===1){
    line(...at(.37,outer-1),...at(.49,outer-8),'#523339')
    line(...at(.49,outer-8),...at(.34,outer-14),'#523339')
   }
   if(i<5)line(...at(.1,52),...at(.7,52),i<3?sun:'#c78038',2)
  }
  for(const sign of [-1,1]){
   const side=shape(116,344,sign,1)
   const lit=sign===-1
   side(mortar,46,-1,120,-1,120,146,71,146,46,124)
   side(lit?'#a16437':'#38303a',49,0,76,0,77,144,49,125)
   for(let j=0;j<4;j++){
    const h=j*31
    side(lit?'#ffbf54':'#534037',50,h,56,h+2,54,h+25,49,h+29)
    side(lit?'#734229':'#23202d',66,h+2,76,h+4,76,h+34,67,h+28)
    side(mortar,50,h+28,78,h+34,78,h+37,50,h+30)
    if(lit)line(64,h+348,64,h+365,sun,2)
   }
   for(let j=0;j<4;j++){
    const h=j*36,w=j===0||j===3?121:117
    side('#4d3b3b',80,h+4,84,h,w-4,h,w,h+3,w,h+31,w-5,h+35,84,h+35,80,h+31)
    side(j%2?'#605152':'#765951',82,h+5,87,h+2,w-6,h+2,w-2,h+5,w-3,h+25,w-7,h+31,84,h+28)
    side(lit?'#b68051':'#94583e',81,h+5,86,h+1,w-5,h+1,w-7,h+4,89,h+4,82,h+17)
    if(lit&&j>0){
     side('#eb973f',80,h+15,87,h+9,94,h+12,86,h+20,80,h+28)
     side('#ffde7a',80,h+14,83,h+11,80,h+26)
    }
    if(j===2||j===0){
     side('#281a245e',94,h+3,96,h+5,92,h+15,90,h+18,91,h+12)
     side('#c595534a',w-15,h+8,w-7,h+8,w-8,h+12,w-21,h+16)
    }
    if(lit&&j>0)side('#e584364a',80,h+15,97,h,104,h,88,h+25,80,h+33)
    if(j===0)side('#ebb54f88',80,0,w,0,w,6,106,3,80,5)
   }
  }
  // The inner return at the foot of the arch is streaked ochre
  // where light and rain get in through the opening.
  p('#d56c3157',4,472,33,398,40,397,40,490,0,490)
  box(30,411,2,38,'#de793199')
  line(19,465,10,474,'#dd9251')
  dot(4,484,sand,12)
  // Three threshold courses widen into the floor and meet the sunny
  // return on the left jamb. A few chipped fronts expose the dark riser.
  for(let k=0;k<3;k++){
   const x=57-k*6,y=466+k*8,w=117+12*k
   p('#412e2d',x,y,x+w,y,x+w+7,y+8,x-6,y+8)
   p('#8c6d58',x,y,x+w,y,x+w+4,y+6,x-4,y+6)
   p('#f6b555',x+11,y,x+73-k*7,y,x+63-k*7,y+6,x+11,y+6)
   dot(x,y+5,'#ffd481',w-15)
   dot(x+17,y+4,sun,20+noise(k)*17)
   for(let j=0;j<3;j++){
    const a=x+14+35*j+(k%2)*15
    line(a,y,a-4,y+5,'#513839')
   }
  }
 }
 function windowFrame(g){
  const {box,dot,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  // The lintel runs past the jamb under the upright. Morning light
  // falls on the reveal, catching mostly the sill and bottom straps.
  box(249,116,251,43,mortar)
  box(249,118,251,22,'#494b4b')
  box(249,140,251,7,'#29252c')
  box(261,144,239,6,'#755443')
  dot(291,117,wet,170)
  for(const x of [307,387,459]){
   line(x,119,x-5,141,mortar,2);line(x+2,120,x-3,135,'#626860')
  }
  box(259,151,236,244,mortar)
  for(let i=0;i<6;i++){
   const y=153+i*40
   p(i%2?'#655454':'#4d464b',262,y+2,278,y,287,y+3,287,y+34,275,y+39,264,y+36)
   p(i>1?'#b1713c':'#775443',277,y+2,287,y+3,287,y+33,276,y+35)
   line(278,y+3,277,y+31,i>1?sand:'#a96732')
   if(i>1){
    p('#f5a042',277,y+18,288,y+4,288,y+23,278,y+29)
    line(284,y+10,278,y+21,sun,2)
   }
  }
  box(287,151,206,246,'#412d26')
  box(288,155,201,241,steel)
  dot(290,155,'#90683f',197)
  dot(290,159,'#151722',197)
  box(290,157,2,233,'#bd7540')
  box(293,163,2,230,'#ffbe5a')
  const posts=[331,372,415,456],bars=[201,252,301,347]
  for(const x of posts){
   box(x,161,6,234,'#181823')
   box(x+1,161,2,232,'#444954')
   box(x,166,1,226,'#bd783b')
   for(let j=0;j<4;j++)box(x,185+54*j,1,9+12*noise(j+x),j%2?sand:'#fdd98f')
  }
  for(const y of bars){
   box(294,y,194,6,'#151621')
   box(294,y+1,194,2,'#4a4750')
   dot(294,y,'#f9ae49',193)
   for(const x of posts){
    box(x-1,y-1,7,7,'#191b24')
    box(x,y,5,5,'#6e4836');dot(x,y,sand,5)
    box(x+1,y+1,2,2,'#b28253');dot(x+1,y+1,sun)
    dot(x+6,y,sun,5+noise(x+y)*14)
   }
  }
  box(257,394,243,39,mortar)
  box(265,395,231,8,'#fcb54e')
  for(let j=0;j<5;j++){
   const x=266+j*46
   p('#625354',x,405,x+3,402,x+43,402,x+45,406,x+45,423,x+38,428,x+3,428,x,425)
   p('#a37a56',x,405,x+3,402,x+43,402,x+45,406,x+42,408,x+26,407,x+19,410,x+7,408,x,418)
   dot(x+2,401,sun,41)
   line(x+1,402,x+6,395,'#94522f')
   dot(x+4,399,'#fff6b0',17+18*noise(j))
  }
  box(262,429,230,11,'#0b122658')
 }
 function paint(g){
  const wall=new Path2D()
  wall.rect(0,0,960,400)
  wall.addPath(views)
  g.save()
  g.scale(4/3,4/3)
  g.clip(wall,'evenodd')
  g.resetTransform()
  courses(g)
  portal(g)
  windowFrame(g)
  g.restore()
 }
 function ivy(g){
  const {dot,line,oval,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const green=['#142627','#23432d','#486129','#8e9d28','#deca41','#fff58d']
  function leaf(x,y,w,h,lit){
   const p=shape(x,y,w/10,h/16)
   p(green[0],0,-2,6,0,11,5,12,10,8,9,5,18,-1,12,-5,13,-5,5)
   p(green[lit],0,-1,4,0,9,4,11,8,6,6,5,15,0,10,-3,11,-3,5)
   p(green[lit+1],0,-1,4,0,8,4,3,2,4,8,1,4,-3,8,-2,3)
   p(green[lit+2],0,0,3,2,7,3,4,1)
   line(x,y+1,x+w*.4,y+h*.77,lit===3?green[5]:green[lit+1])
  }
  function trail(x,y,n,lean,light,size=1){
   for(let i=0;i<n;i++){
    const seed=x+2*i,k=size*(1.36-i/n*.46),w=k*(7+noise(seed)*7),h=k*(11+noise(seed+88)*8)
    const a=x+round(lean+4*noise(seed)-2),b=y+round(size*10)
    line(x,y,a,b,green[0],3)
    line(x+1,y,a,b,'#8d7924')
    if(i%5!==3)leaf(x-1,y+3,i%2?-w*.82:w*.82,h*.98,light?2:1)
    leaf(x,y,i%2?w:-w,h,light&&i%4!==3?3:i%3===0?1:2)
    x=a;y=b
   }
  }
  // First lay in the shaded mass of intertwined stems. A few fans
  // catch reflected light and carry the silhouette over the beams.
  for(const [x,y,w,h] of [[46,0,72,33],[74,39,18,22],[166,0,35,15],[392,0,35,16],
    [907,0,94,18],[1021,0,50,12],[1107,0,41,11],[1236,179,51,16],
    [317,119,46,10],[559,119,32,9],[157,215,21,5],[199,480,22,6]]){
   oval(x,y,w,h,green[0])
   for(let i=-w;i<w;i+=10){
    const u=x+i,v=y+round((h-4)*(noise(u)-.12))
    const d=i<0?-1:1
    leaf(u,v,d*11,13,1)
    leaf(u,v-6,d*15,13,i%4?2:1)
   }
  }
  // Low, irregular ledges above the arch carry pockets of moss.
  const p=shape(0,0)
  p(green[0],0,176,28,170,38,169,59,151,83,146,71,158,39,178,12,185,0,201)
  p(green[0],112,173,134,157,153,150,161,140,178,135,168,147,151,159,143,176,128,167)
  for(const [x,y,w,fall] of [[1,180,33,5],[44,165,25,10],[115,167,38,14],[156,150,21,12],[13,237,19,9],[85,116,22,9]]){
   for(let j=0;j<w;j+=4){
    const u=x+j,v=y-round(j/w*fall+6*noise(u)),h=round(2+5*noise(u+3))
    oval(u,v,6,h+2,green[0])
    oval(u,v-h,5,h,green[1])
    if(h>4){
     line(u,v-h,u-2,v+12,green[2])
     dot(u-3,v+8,green[3],2)
    }
    oval(u-1,v-h,4,3,green[2])
    dot(u,v-h-3,green[3],2)
    if(j%3)dot(u+3,v-h-4,'#d9bc46',3)
   }
  }
  // Root the long creepers on the upper ledge, short ones in joints.
  for(const a of [[2,171,4,1,0,.7],[135,152,3,2,0,.58],[14,-6,9,-1,0],[43,-5,6,0,0],[69,-5,10,1,1],[90,-7,15,-1,1],[112,-7,4,-4,0],
   [139,-6,3,5,0],[169,-9,7,-1,0],[191,-7,2,3,0],[369,-6,4,1,0],[393,-9,12,1,1],[410,-5,5,-1,1],
   [841,-6,4,2,1],[867,-6,6,2,0],[883,-7,10,2,1],[910,-6,4,-1,1],[930,-6,3,1,0],[957,-9,3,1,0],
   [976,-7,4,2,0],[1008,-7,4,-3,0],[1026,-8,3,-1,0],[1055,-6,4,1,0],[1092,-9,3,3,0],[1120,-7,6,2,0],
   [281,132,9,-1,0],[300,121,5,-4,1],[321,107,5,-1,1],[344,107,3,2,0],[368,106,2,-2,0],
   [542,130,12,-2,1],[560,114,5,-2,1],[579,108,3,-2,1],
   [1208,171,5,2,0],[1227,169,6,2,0],[1247,179,11,2,1],[1274,179,7,-2,0]])trail(...a)
  // Moisture collects along the stones, with a few hanging roots
  // trailing below the much brighter sill.
  for(const [x,y,w] of [[32,262,24],[93,216,32],[136,217,21],[167,229,14],[0,426,32],
   [199,405,14],[280,401,38],[371,402,41],[458,399,31],[431,460,41],[179,472,49],[287,476,77]]){
   for(let j=0;j<w;j+=5){
    const h=round(3+5*noise(j+x)),dy=y+round(6*noise(j+y))
    oval(x+j,dy,6,h,'#313d1c')
    oval(x+j,dy-2,5,h-2,green[2]);dot(x+j-3,dy-h+1,green[3],5)
    dot(x+j,dy-h,green[4],2)
    if(h>5)line(x+j,dy+3,x+j-1,dy+2*h,'#42471a',2)
   }
  }
  for(const a of [[381,406,3,1,1,.8],[405,405,2,-1,1,.7],[462,403,3,2,1,.65],[104,216,3,-1,1,.68],[154,226,2,-1,1,.6]])trail(...a)
  // The lakeside fern's curved vanes, planted here in two narrow
  // mortar joints and lit by the same diffuse light as the wall.
  const plant=LakeFerns.stand([
   [110,87,64,53,63,8,10,0],[111,146,43,159,54,8,10,1],
   [110,102,63,119,43,9,11,2],[110,103,81,69,77,9,10,1],
   [109,84,81,47,100,7,10,3],[111,137,72,168,84,7,11,2],
   [108,101,69,74,61,7,11,2],[110,130,78,145,72,8,10,3],
   [107,91,86,83,99,6,10,2],[111,134,88,154,103,6,9,1]
  ])
  const leafage=LakeFerns.render(plant,{minute:650,calm:true},0,false)
  function fern(x,y,size){
   oval(x,y-3,round(41*size),4,'#10142280')
   for(let i=-15;i<=15;i+=6)leaf(x+i,y-14,i*.6,12,1)
   g.drawImage(leafage,x-round(110*size),y-round(120*size),round(220*size),round(120*size))
  }
  for(const a of [[254,488,.49],[301,490,1.09],[474,489,.7],[782,460,.72]])fern(...a)
 }
 return {paint,ivy,views}
})()
