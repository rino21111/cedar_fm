/* Four panes, one uninterrupted terrace. The view still moves behind
   the fixed jambs. The night/day plate owns its own sill and floor. */
;(()=>{
 'use strict'
 const {pool,wash}=HallArt
 const {round,min,sin,cos}=Math
 const bays=[[348,455],[468,619],[632,808],[823,949]]
 // Sill, cabinet feet, stool, and the strip of cedar beyond the hall.
 const floor=new Path2D(`
 M0 439L62 354H100V355H105V362H115L118 355H316L318 362H329V351H335V342H969V345H974V365H986V344H1046L1044 362H1055L1058 338H1062L1058 374H1068L1071 345H1091L1093 359H1102L1101 343H1105L1108 372H1118L1114 343H1181V365H1194V355L1225 383H1270L1280 475V720H0Z`)
 const project=(x,y)=>round(640+(x-640)*(1+(y-341)/1030))
 const row=z=>round(341+z/(1-z/1030))
 // A bulb in rubbed satin: short broken runs, bright and narrow at the
 // middle, that fray with distance and stop at the seams of the boards.
 function shine(g,x,y,end,half,night){
  const {dot,noise}=SceneRaster.pens(g)
  const seams=new Set();for(let j=0;row(j*16)<720;j++)seams.add(row(j*16))
  g.save()
  for(let v=y;v<end;v++){
   if(seams.has(v))continue
   const k=(v-y)/(end-y),rise=min(1,(v-y)/26),a=rise*(1-k)**.8
   const f=round(sin(v*.47+x)*3+sin(v*1.86)*2),grain=.72+.28*noise(v*7+x)
   for(const [c,w,on] of [['#e06a24',1,.34],['#f58a30',.58,.42],['#ffb75c',.27,.5]]){
    // Pull rows in and out in twos, the size of the painted grain.
    const l=round(half*w*(.62+.5*noise((v>>1)*13+x+w*50)))
    g.globalAlpha=a*on*grain*(night?1:.3)
    dot(x-l+f,v,c,l*2)
   }
   if(noise(v*3+x)<.16){
    g.globalAlpha=a*(night?.62:.3)
    dot(x+f-round(half*.7*noise(v)),v,'#ffd98f',round(5+half*.4))
   }
  }
  g.restore()
 }
 function boards(g,night){
  const {box,dot,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  g.save();g.clip(floor)
  const tones=night?['#241529','#421a1c','#492023','#2c1318']:['#814122','#c26836','#b75f30','#8c4026']
  box(0,330,1280,390,wash(g,0,336,0,720,...tones))
  const seams=[-30,71,169,30,131,220,106,16,104,196,78,146,31,117,207,42,181,104,33]
  for(let j=0;row(j*16)<720;j++){
   const y=row(16*j),b=row(16*j+16)
   for(let i=-2;i<7;i++){
    const k=i+j*11,a=i*241+seams[j],x=project(a,y),u=project(a+241,y)
    if(u<0||x>=1280)continue
    const ink=['#43172421','#f7844410','#f28f380e','#65152122','#d0834e25'][round(4*noise(k))]
    p(ink,x,y,u,y,project(a+241,b),b,project(a,b),b)
    // A bevel turned to the glass catches the pale sky. Butt joints
    // and streaks of figure climb the same plane as the edge of a rug.
    for(let h=y+1;h<b;h++){
     const joint=project(a,h)
     dot(joint,h,'#351425ab');dot(joint+1,h,'#ff9f4954')
    }
    for(let n=0;n<8;n++){
     const seed=11*k+n,r=y+3+round((b-y-6)*noise(19+seed)),t=x+28+round(noise(71+seed)*(u-x-115))
     const col=n%3?'#39152732':'#ffce8030',w=round(9+noise(seed)*40)
     dot(t,r,col,w);dot(t-12,r+(n%2?1:-1),col,15)
     if(n%3===1)dot(t+w,r-1,col,round(noise(seed+9)*25))
    }
    if(noise(k+33)<.21){
     const cx=x+73+round(noise(k)*86),cy=round((y+b)*.5)
     dot(cx-25,cy,'#3e172557',35);dot(cx-7,cy+1,'#32142266',13)
     for(const d of [-1,1]){
      dot(cx-9,cy+d*3,'#4a1b2852',20)
      dot(cx+9,cy+d*2,'#4a1b2852',16)
      dot(cx-14,cy+d*2,'#ffb26844',18)
     }
    }
   }
   box(0,y,1280,1,night?'#190f20d3':'#4c1725a9')
   box(0,y+1,1280,1,night?'#f076352b':'#ffb5657d')
  }
  pool(g,648,357,533,207,night?'#1d4a9a98':'#b5c3ef37')
  // The floor is rubbed satin, with a broader, darker return from
  // the trunks between the windows than from the open sky.
  for(const [i,[x,u]] of bays.entries()){
   const w=u-x
   for(const [n,r] of [.14,.42,.71,.9].entries()){
    const c=night?['#113586','#1462bb','#2057c1','#4799ff']:['#5d8280','#a4b877','#7fa993','#83ceef']
    const length=round(88+51*noise(31*i+n))
    for(let d=0;d<length;d++){
     const y=341+d,f=round(sin(y*.47+i)*3+sin(y*1.86)*3+sin(y*.13+n)*5)
     g.globalAlpha=(night?.65:.62)*(1-d/length)*(.83+.17*cos(y*.7))
     dot(project(x+w*r-w*.106,y)+f,y,c[n],round(w*(n===3?.135:.23)+3*cos(y+n)))
     if(y%11===0)dot(project(x+w*r-w*.061,y)+f,y,c[3],15+n*2)
    }
    g.globalAlpha=1
   }
  }
  // Wall sconces and the warm return from the stool. Keep the far
  // contact lines well inside the area occupied by each support.
  for(const x of [73,1203]){
   pool(g,x,474,148,292,night?'#fa7625b4':'#ff90394b')
   shine(g,x,x<640?372:420,x<640?684:704,27,night)
   for(let j=1;j<=15;j++){
    const y=row(j*16),dx=(j*81+x)%19-10
    dot(x+dx-16,y+4,'#ffb5634c',24+dx);dot(x-2-dx,y+6,'#ff993d4d',18)
   }
  }
  box(0,339,1280,23,wash(g,0,340,0,362,'#251126ae','#240f1a00'))
  p('#210f2548',96,349,327,349,310,380,70,380)
  p('#21132954',970,341,1199,341,1174,373,956,373)
  for(const [x,y,w] of [[90,355,47],[110,362,19],[323,362,16],[979,365,20],[1186,365,16],[1049,360,15],[1062,373,15],[1097,358,13],[1114,371,16],[1228,384,48]]){
   pool(g,x-4,y,w*1.7,8,'#1b1226b0')
   p('#2613204e',x-5,y-2,x+6,y-1,x+1,y+11,x-14,y+11)
  }
  g.restore()
 }
 function rug(g,night){
  const {dot,box,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  const y0=429,y1=659
  const ink=night?'#15162c':'#1a2838',edge=night?'#4a4a63':'#79a1ad'
  const field=night?['#344057','#34374d','#2a3149','#24273c']:['#427081','#37596e','#416373','#38566a']
  const flax=night?'#a98066':'#edce94',rust=night?'#8b4238':'#ca6533',gold=night?'#b87740':'#ffa453'
  p('#2d1024ad',304,y0+5,970,y0+4,1044,y1+5,224,y1+6)
  p(wash(g,0,y0,0,y1,...field),309,y0,971,y0,1040,y1,240,y1)
  // Turn the paired stripes around the corners. On each long binding
  // the same small diamond marks a hand's width of the border.
  for(let y=y0;y<y1;y++){
   const j=y-y0,a=Math.min(j,y1-y-1)
   const w=640-project(335,y),scale=w/331
   for(const dir of [-1,1]){
    const x=640+dir*w
    if(j%5===1){
     const end=x+dir*round(10+noise(j)*7),v=y+round(3*noise(y*dir)-1)
     line(x,y+2,end,v+2,'#25112582',2)
     line(x,y,end,v,flax,2);dot(end,v+1,rust,2)
    }
    const stroke=(offset,l,c)=>{
     const start=round(offset*scale),end=round((offset+l)*scale)
     dot(x-dir*(dir===1?end:start),y,c,end-start)
    }
    stroke(0,3,ink);stroke(3,2,edge);stroke(5,1,ink)
    stroke(14,4,flax);stroke(18,1,ink)
    stroke(19,23,ink);stroke(23,1,edge);stroke(37,1,edge)
    stroke(43,5,flax);stroke(48,2,ink);stroke(55,2,edge)
    const r=Math.floor(Math.abs((j+19)%38-19)/2)
    if(r<8){
     stroke(23+r,15-2*r,r<7?rust:gold)
     if(r<=5)stroke(25+r,11-2*r,flax)
     if(r<=3)stroke(27+r,7-2*r,ink)
    }
   }
   if(a<3||a===6||a===10||a===12||a===15||a===20||a===21||a===23){
    const margin=a<4?0:round((a<12?5:a<18?19:48)*scale)
    dot(640-w+margin,y,a===15?rust:a===12||a===20?flax:a===6?edge:ink,2*w-2*margin)
   }
   if(y%3===0)dot(640-w,y,'#0e1c3230',2*w)
   for(let i=0;i<27;i++){
    const x=round(640-w+(2*w-17)*noise(j*33+i))
    dot(x,y,i%3?'#1a19302b':'#f3c8952b',round(4+noise(89*i+j)*11))
   }
  }
  pool(g,644,562,338,91,'#161425ba')
  p('#180f2656',456,531,818,531,807,612,435,612)
  pool(g,638,611,275,34,'#1511256a')
  for(const x of [464,816,375,435,844,906]){
   const y=x===464||x===816?617:611
   p('#22142c5c',x+7,y,x-5,y,x-25,y+17,x-9,y+17)
   pool(g,x-5,y,30,8,'#1712298e')
  }
 }
 // Cut the sun at the rebate of each post. A second, smaller gap in
 // the light comes from the cedar standing beyond the patio. Keep
 // rain and the evening change independent of the furniture cache.
 let sun
 function daylight(g,s,t,night,dawn){
  if(night)return
  if(!sun){
   sun=document.createElement('canvas');sun.width=974;sun.height=377
   const h=sun.getContext('2d')
   h.translate(0,-341);h.clip(floor)
   // Match Daylight's sight lines at the feet. Light passes the feet
   // of the chair on the left but vanishes under the tabletop.
   const edge=(x,y)=>round(x+(-1.08+(x*.75-350)*.00108)*(y-341))
   const {dot,noise}=SceneRaster.pens(h)
   for(const [x,u,b] of [[353,376,591],[392,449,691],[474,585,645],[593,613,538],[636,703,531],[710,794,511],[829,851,553],[870,945,507]]){
    for(let y=341;y<b;y++){
     const l=edge(x,y),r=edge(u,y),k=1-(y-341)/(b-341)
     h.globalAlpha=k
     dot(l-7,y,'#ff9a221c',r-l+13)
     dot(l-3,y,'#ffd0402a',r-l+6)
     dot(l,y,'#ffc05a63',r-l)
     dot(l,y,'#ffdc7b69',2);dot(r-4,y,'#ffae3f80',4)
     if(noise(y*31+u)<.13)dot(l+5,y,'#ffeb9369',round((r-l)*.68))
    }
   }
  }
  g.save()
  g.globalAlpha=(1-s.rain)*(1-WeatherArt.hour(s).night)*(dawn?.76:1)
  g.drawImage(sun,0,341)
  if(!s.calm){
   const {dot}=SceneRaster.pens(g)
   for(let i=0;i<21;i++){
    const y=323+(t*(4+i%3)+i*71)%109
    const x=round(411+i*97%510-1.08*(y-330)+6*sin(t+i))
    dot(x,round(y),'#ffefa486',i%3?1:2)
   }
  }
  g.restore()
 }
 function joinery(g,night){
  const {box,dot}=SceneRaster.pens(g)
  for(const [x,w] of [[341,7],[455,13],[619,13],[808,15],[949,9]]){
   const wood=night?['#221421','#532732','#361c23']:['#5a281e','#a55329','#70301c']
   box(x,31,w,303,'#1a1221')
   box(x+2,31,w-4,301,wash(g,x,80,x,306,...wood))
   box(x+w-3,34,1,294,night?'#874635':'#ef9844')
   box(x+3,33,1,295,night?'#3e3452':'#fdbc6363')
   for(const y of [45,310]){
    box(x+2,y,w-4,5,night?'#3b2224':'#6e3121')
    dot(x+round(w/2)-1,y+1,night?'#895044':'#deb15e',2)
    dot(x+round(w/2)-1,y+2,'#301424',2)
   }
  }
  box(342,331,614,8,night?'#3b1d1e':'#73331e')
  box(343,333,612,2,night?'#6c3932':'#b96934')
  for(const [x,u] of bays){
   box(x,331,u-x,2,night?'#77504a':'#d08139')
   dot(x+4,331,night?'#a78172':'#ffde84',u-x-9)
  }
  HallArt.threshold(g,true,night)
 }
 function supplies(g,night){
  const {box,line,dot,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  const cream=night?'#da9454':'#ffd78a'
  // A little knife laid flat on the cutting grid. Pigment on the
  // ceramic dish follows the same three pots at the back of the desk.
  const ink='#4b2321'
  p(ink,1021,238,1126,238,1133,256,1029,256)
  p(night?'#89852b':'#527736',1023,239,1125,239,1130,254,1030,254)
  for(let i=0;i<13;i++)line(1027+i*8,239,1033+i*8,253,'#f1d2594d')
  for(let i=0;i<4;i++)dot(1027+i*2,240+i*4,'#c5d48855',98)
  line(1036,251,1071,245,'#2e2922',3);line(1036,250,1064,245,cream,2)
  p('#c4d6d3',1065,245,1081,242,1073,247,1065,248);dot(1066,245,'#fff8bd',6)
  oval(1107,249,16,6,'#34191a');oval(1107,247,15,6,cream)
  oval(1107,247,12,4,'#fff2b0')
  for(const [x,c] of [[1099,'#d73d18'],[1106,'#ffa31e'],[1113,'#315784']]){
   oval(x,246,3,2,c);dot(x-1,245,'#fff49e',2)
  }
  for(const x of [1042,1062,1082]){
   box(x+1,219,11,2,cream);box(x+2,225,2,6,'#fff7aeaa')
   dot(x+3,233,'#41152889',8)
  }
  dot(979,259,cream,207)
  for(const x of [986,1175]){dot(x,262,ink,3);dot(x,263,cream,2)}
 }
 function paint(g,s,key){
  const night=key==='game-room-night'
  boards(g,night)
  rug(g,night)
  joinery(g,night)
  supplies(g,night)
 }
 // The stool's share goes out with the painting lamp, so it's kept apart.
 const stool={}
 function animate(g,s,v,t,night,dawn){
  daylight(g,s,t,night,dawn)
  if(s.lamps.paint!==false){
   pool(g,1097,412,100,72,night?'#ff922062':'#ffb4411b')
   const c=stool[night]??=document.createElement('canvas')
   if(!c.done){
    c.width=80;c.height=108;c.done=true
    const h=c.getContext('2d');h.translate(-1052,-378);shine(h,1092,378,486,17,night)
   }
   g.drawImage(c,1052,378)
   if(night&&!s.calm){
    // A moth visits the painting light, then settles on the shade.
    const {dot}=SceneRaster.pens(g),phase=t%20
    const k=phase>12?0:Math.sin(phase*Math.PI/12)**2
    const x=round(1128+k*(42*sin(phase*2.6)-40)),y=round(172+k*(18*cos(phase*3)+25))
    const wing=round(1+k*(sin(phase*31)+1))
    dot(x-wing,y,'#80401f',2*wing+1)
    dot(x-wing,y-1,'#ffebb6',wing);dot(x+1,y-2,'#ffd571',wing)
   }
  }
 }
 RoomArt.add('gameroom',{paint,animate})
})()
