/* Two stops after sundown. The near edge of the window travels with the
   coach, the tunnel lights with the track. The garden is always moonlit. */
window.RailGlass=(()=>{
 'use strict'
 const {round,sin,cos,max,min,abs,PI}=Math
 const ink='#230e1b',honey='#e2983c',lamp='#ffde8b'
 const clamp=x=>max(0,min(1,x))
 const pendants=[251,455,646,846,1047]
 function floor(g){
  const {noise,box,dot,line}=SceneRaster.pens(g)
  const colors=['#72311d','#7d3821','#77331b','#873d20','#813820']
  const ends=[430,441,453,465,478,492,506,521,537,554,571,589,608,628,649,671,694,720]
  g.save()
  // Keep the woven rug, but break the pools of varnish on either side.
  g.clip(new Path2D('M0 430H1280V720H0Z M53 487H1228L1266 541H13Z'),'evenodd')
  for(let j=0;j<ends.length-1;j++){
   const y=ends[j],h=ends[j+1]-y
   box(0,y,1280,h,colors[(j*3)%5]);box(0,y+h-3,1280,3,'#32112455')
   dot(0,y,'#320f14',1280);dot(0,y+1,'#c45d27',1280)
   for(let n=0;n<147;n++){
    const k=193*j+n,x=1280*noise(k),v=y+3+noise(k+291)*(h-5),w=5+36*noise(819+k)
    dot(x,v,k%3?'#40151e3b':'#dc772f47',w)
    if(!(k%16)){
     dot(x+9,v+1,'#ea8f3d33',17);dot(x+8,v-1,'#43121a4e',12)
     dot(x+18,v,'#27111966',4)
    }
   }
   for(let n=0;n<3;n++){
    const x=round((n+.16+noise(181*j+n)*.77)*449),dx=round(h*(x-640)/1050)
    line(x,y,x+dx,y+h-1,'#30111b');line(x+1,y+1,x+1+dx,y+h-2,'#b35429')
    for(const k of [-4,5]){dot(x+dx*.42+k,y+h*.5,'#4e191a',2);dot(x+dx*.42+k,y+h*.5-1,'#d57937')}
   }
  }
  // Sconces reach the narrow strip behind the runner. The five
  // pendants reach the aisle, picking out grain along each board.
  function pool(x,y,w,h,ink){
   g.save()
   g.translate(x,y);g.scale(w,h)
   const light=g.createRadialGradient(0,0,0,0,0,1)
   light.addColorStop(0,ink);light.addColorStop(1,ink.slice(0,7)+'00')
   g.fillStyle=light;g.fillRect(-1,-1,2,2)
   g.restore()
  }
  box(0,430,1280,290,'#20071c38')
  for(const x of [161,366,555,745,930,1126]){
   pool(x,470,70,88,'#f776166d')
   SceneRaster.shine(g,x,436,496,23,['#e0701f','#f59330','#ffbd55','#ffe28c'],{level:.8,rise:20})
  }
  for(const x of pendants){
   const u=x+(x-640)*.05
   pool(x,493,103,183,'#fb812558')
   pool(u,572,93,148,'#ffa22b7a')
   pool(u,568,x===646?46:35,123,'#ffb24762')
   for(let j=0;j<157;j++){
    const k=x*17+j,v=431+round(noise(k)*271)
    const hot=1-abs(v-534)/168
    const w=(10+49*noise(k+93))*hot
    const center=x+(x-640)*(v-430)*.00038+(noise(k+67)-.5)*30
    if(hot>.27)dot(center-w*.5,v,'#ffab434d',w)
    if(hot>.5&&noise(j*199)<.5)dot(center-w*.2,v,'#ffe07655',w*.4)
   }
  }
  const edge=g.createLinearGradient(0,430,0,720)
  edge.addColorStop(0,'#23091f92');edge.addColorStop(.14,'#260b2000')
  edge.addColorStop(.52,'#21092000');edge.addColorStop(1,'#1d092169')
  box(0,430,1280,290,edge)
  for(const [x,w] of [[337,166],[646,340],[971,173]]){
   for(let j=0;j<28;j++){
    const d=w*.5+(.62-sin(PI*j/56))*j
    box(x-d,430+j,2*d,1,'rgba(30,6,21,'+(.49*(1-j/28)**2)+')')
   }
  }
  g.restore()
  // A little tuft of unbleached warp beyond each bound edge.
  for(let j=0;j<51;j+=2){
   const x=round(49-j*.71),w=4+round(noise(61+j)*6)
   for(const u of [x-w+3,1279-x-3]){
    dot(u,490+j,'#2c131a',w)
    dot(u+1,489+j,j%8?'#c38141':'#ecac55',w-1)
   }
  }
 }
 function coach(g){
  floor(g)
  const {box,dot,line,oval,noise}=SceneRaster.pens(g)
  // A brass collar bolted to the beam takes the stem of each shade.
  for(const x of pendants){
   oval(x,74,21,5,'#30121a');oval(x,73,19,4,'#703219')
   oval(x,73,16,3,honey);oval(x,74,14,2,'#34151a')
   for(const u of [x-13,x+12])box(u,72,2,2,lamp)
   box(x-5,75,11,20,ink);box(x-4,76,9,18,'#8c4119');box(x-2,76,2,18,honey)
   for(const v of [76,87,92]){
    box(x-7,v,15,4,'#4b2113');box(x-6,v,13,2,'#c58431');dot(x-4,v,lamp,3)
   }
   box(x-25,116,51,10,ink);box(x-24,117,49,7,'#7e3518')
   dot(x-24,117,honey,48);dot(x-25,124,honey,50)
   for(let i=-3;i<=3;i++){
    const u=x+7*i
    box(u-2,119,5,4,'#461919');dot(u-1,119,'#fdad38',3)
    box(u-1,120,3,2,'#ffe798')
   }
   line(x-18,126,x-13,142,'#9f4518',2);line(x+17,126,x+12,142,'#8b421e',2)
   box(x-9,144,19,3,'#5f2415');dot(x-8,144,honey,16);dot(x-5,144,lamp,7)
   box(x-3,147,7,5,'#713111');dot(x-2,147,honey,5)
  }
  // Brass latches low on both doors, clear of the enamel destinations.
  for(const [x,k] of [[103,-1],[1177,1]]){
   box(x-5,304,11,26,ink);box(x-4,305,9,23,'#96421b')
   box(x-2,305,3,16,'#c67229')
   oval(x,313,5,5,ink);oval(x,313,4,4,honey)
   box(x+(k<0?-21:0),311,22,6,ink)
   box(x+(k<0?-20:0),312,21,4,'#c46828')
   dot(x+(k<0?-19:1),312,lamp,17)
   box(x-1,323,3,4,ink);dot(x-2,322,lamp,4)
  }
  // Two cups of coffee and the fine dark rim of the enamel. Register
  // the left cup to the steam in line.js.
  for(const x of [305,325]){
   oval(x,355,12,3,ink);oval(x,355,11,2,'#ecc788')
   oval(x+8,348,5,5,ink);oval(x+8,348,4,4,'#f5d399');oval(x+9,348,2,2,'#4a2019')
   box(x-7,343,15,10,ink);box(x-5,348,11,7,ink)
   box(x-6,344,13,8,'#c88857');box(x-5,345,9,8,'#fff0b6')
   dot(x-5,350,'#7f4524',11);dot(x-5,351,'#b37a47',11)
   oval(x,344,8,3,ink);oval(x,344,7,2,'#fff0c3');oval(x,345,5,1,'#60231a')
   dot(x-2,345,'#f09744',3)
  }
  // The throw and newspaper retain their own edges. Outside them the
  // welting bends around the cushions and meets a row of brass tacks.
  for(const [a,b,y] of [[498,640,396],[650,729,396],[779,797,396],[889,1055,388]]){
   dot(a,y,'#430f20',b-a);dot(a,y+1,'#b34035',b-a)
   for(let x=a;x<b-4;x+=11)dot(x,y+1,'#e78551',4+noise(x)*6)
  }
  for(const [a,b,y] of [[494,795,410],[895,1049,399]]){
   box(a,y-2,b-a,6,'#491c17')
   dot(a,y+4,'#8f411a',b-a)
   for(let x=a+4;x<b-3;x+=10){
    box(x,y,3,3,'#1c101c');box(x,y,2,2,'#b85b1b');dot(x,y,lamp)
   }
  }
 }
 // Inside the seven clip paths in line.js. The windows are different
 // widths, so round each side separately, on the final raster.
 function glazing(g,panes,z){
  const {box,dot,line}=SceneRaster.pens(g)
  for(const [x,y,w,h] of panes){
   const a=round(x*4/3),b=round((x+w)*4/3),t=round(y*4/3),l=round((y+h)*4/3),c=round((a+b)*.5)
   const dark=clamp(min(x+w*.5+z-3990,5400-x-w*.5-z)/78)
   box(a,t,b-a,6,'#0b102782');box(a,t,b-a,2,'#111022')
   box(a,t,3,l-t,'#0a112aa3');box(b-2,t,2,l-t,'#12112a8c')
   for(let i=0;i<(w>90?2:1);i++){
    const u=a+(w>90?24+round(5*sin(a))+i*11:8)
    line(u,t+7,u-12,t+round(36+3*cos(a)),'#e1edff1c',i?1:2)
    line(u+1,t+7,u+4,t+7,'#ffe6b548')
   }
   dot(a,l-2,'#161327',b-a);dot(a+3,l-3,'#a1e6ee7b',b-a-6)
   if(w>90){
    box(c-14,l-7,28,6,ink);box(c-13,l-6,26,4,'#95481b')
    dot(c-13,l-6,'#edb563',26);dot(c-11,l-5,lamp,2);dot(c+9,l-5,lamp,2)
    box(c-6,l-10,12,7,ink);box(c-5,l-9,10,5,honey);dot(c-3,l-9,lamp,6)
    g.save();g.globalAlpha=dark*.66
    for(const k of [-1,1]){
     box(c+k*39-9,t+3,18,8,'#ffad6833')
     box(c+k*39-4,t+9,8,8,'#ffc77d48')
     dot(c+k*39-2,t+17,'#ffe6ad4a',4)
    }
    g.restore()
   }
  }
 }
 // The six service lamps already passing the portals. The same position
 // drives each brief reflection on the brasswork and the floor.
 function passing(g,z){
  if(z<2980||z>5470)return
  const {box,dot}=SceneRaster.pens(g)
  for(let i=0;i<6;i++){
   const x=round((4095+i*240-z)*4/3)
   // The light slides in and out past the ends of the coach.
   if(x<-120||x>1400)continue
   for(const [a,b,y] of [[483,809,417],[891,1054,406],[260,412,358],[180,1113,191]]){
    const start=max(a,x-28),end=min(b,x+28)
    if(end<=start)continue
    dot(start,y,'#ffa243c7',end-start)
    if(x>a+8&&x<b-8)dot(x-8,y-1,'#fff0b6e1',16)
   }
   const s=g.createRadialGradient(x,468,1,x,468,118)
   s.addColorStop(0,'#ff8c2160');s.addColorStop(1,'#ff9a1c00')
   box(x-118,430,236,156,s)
   for(let j=0;j<5;j++)dot(x-23+j*3,[444,458,470,475,482][j],'#ffd28762',47-j*7)
  }
 }
 // One clear fanlight over the cascade. The moon glances off the outer
 // ribs and the copper fastening between the two halves of the arch.
 function fanlight(g){
  const {noise,box,line,dot,oval}=SceneRaster.pens(g),cut=SceneRaster.shape(g)(0,0)
  const cold='#081629',band='#214753',silver='#66c9cb'
  const sky=g.createLinearGradient(0,54,0,144)
  sky.addColorStop(0,'#10275b');sky.addColorStop(1,'#3646a1')
  const arc=x=>140-87*Math.sqrt(max(0,1-((x-858)/126)**2))
  for(let x=732;x<985;x++){
   const y=round(arc(x))
   box(x,y,1,144-y,sky)
  }
  for(let j=0;j<142;j++){
   const x=747+noise(j)*215,y=56+noise(91+j)*86
   if(y>arc(x)+6)dot(x,y,j%4?'#92cbf8':'#fff5e8')
  }
  for(const [x,y] of [[849,76],[797,119],[946,114]]){
   box(x,y-2,1,5,'#d1feff');dot(x-2,y,'#d1feff',5)
  }
  const aura=g.createRadialGradient(900,98,18,900,98,46)
  aura.addColorStop(0,'#9bb9ffb7');aura.addColorStop(1,'#869fff00')
  for(let x=855;x<947;x++){
   const y=round(arc(x))
   box(x,y,1,144-y,aura)
  }
  oval(900,98,24,24,'#acdbff');oval(900,97,23,23,'#ecffff')
  oval(896,94,18,19,'#fffdf2')
  // The mare follows the shadow side. A bright shelf of thin cloud
  // crosses the lower edge, leaving the upper limb free.
  for(const [x,y,w,h] of [[912,88,4,3],[918,93,3,6],[905,96,5,4],[910,102,6,4],[899,112,4,2],[893,81,4,2],[884,98,3,5]]){
   oval(x,y,w,h,'#bfdeffa5');dot(x-1,y+h,'#f5ffff',w)
  }
  for(const [x,y,w] of [[893,115,40],[876,120,36],[914,117,16],[868,123,18],[920,114,13]]){
   box(x,y,w,2,'#98c8ffbd');dot(x+5,y,'#f0faffcb',w*.58)
  }
  // Cast ribs stop against the curve. The central pane is deliberately
  // wider, to clear the moon, and has no bar across its middle.
  for(const x of [772,812,855,940]){
   const y=round(arc(x))
   box(x-2,y,5,144-y,cold);box(x-1,y,2,144-y,band)
   box(x+1,y+7,1,125-y,x===855?'#78c0d3':'#498899')
   for(const v of [y+7,137]){
    box(x-4,v,9,5,cold);dot(x-3,v,'#9ba587',7);dot(x-3,v+1,'#21506a',7)
   }
  }
  for(let x=732;x<=984;x++){
   const y=round(arc(x))
   box(x,y-5,1,11,cold);box(x,y-3,1,6,band)
   box(x,y-1,1,2,'#347887');dot(x,y+2,silver)
   if(x<846&&x%12<10)dot(x,y-3,'#51898e')
  }
  for(const [x,y] of [[760,85],[799,63],[857,53],[917,63],[958,87]]){
   oval(x,y,6,6,cold);oval(x,y,4,4,'#765141');oval(x,y,3,3,'#bd8b54')
   dot(x-1,y-1,'#fbdd98',3);dot(x-1,y+1,'#493028',3)
  }
  box(733,142,251,10,cold);box(735,143,246,6,band)
  dot(744,144,'#67989e',226);dot(854,144,'#b3f3fd',66)
  dot(754,150,'#407282',212)
  for(const x of [468,732,984]){
   // Joint collars, channels and the cool edge of the nearest upright.
   const y=x===732?302:241
   box(x-9,174,19,y-174,cold);box(x-7,174,14,y-174,'#1c3944')
   box(x-6,174,3,y-174,'#24565c');box(x+3,174,2,y-174,'#377c80')
   box(x-3,174,3,y-174,'#0d2938')
   box(x+6,174,1,y-174,'#6ea9a2')
   for(const v of [169,y-4]){
    box(x-12,v,25,10,cold);box(x-10,v+1,21,7,band);dot(x-10,v+1,'#c28e52',21)
    for(const u of [x-7,x+7]){
     box(u-1,v+3,4,4,'#0b1625');box(u,v+3,2,2,'#de9b50')
    }
   }
  }
  // Upper hook on the three hanging saucers, pinned into the ridge.
  for(const x of [304,634,1056]){
   box(x-10,40,21,8,cold);box(x-8,41,17,5,'#815336')
   dot(x-7,41,honey,14);dot(x-3,42,lamp,5)
   for(let j=0;j<5;j++){
    const v=50+j*9,w=j%2?3:5
    oval(x,v,w,6,cold);oval(x,v,w-1,5,'#b06b34');oval(x,v,w-2,3,cold)
    dot(x-2,v-4,'#f5bd6e',3)
   }
   cut('#331a23',x-10,101,x-7,96,x-5,93,x+6,93,x+7,97,x+10,101)
   box(x-3,93,6,7,'#915038');dot(x-2,94,lamp,3);dot(x-7,98,honey,12)
   box(x-39,137,78,4,'#371323');dot(x-38,137,'#bb6531',76);dot(x-35,140,'#ffd36f',70)
  }
 }
 function facing(g){
  const {box,line,dot,oval,noise}=SceneRaster.pens(g)
  // Clear a patch of battered enamel around the working wheel, below
  // the supply line. Retain the painted intake, vent and bolted feet.
  box(247,323,94,150,'#172431');box(250,324,89,149,'#213740')
  box(255,327,87,105,'#1a3139');box(280,356,75,76,'#1a3139')
  box(256,434,83,35,'#26383d')
  // Flanged return elbow against the small dark backplate.
  box(339,354,20,20,'#160e1c')
  box(341,354,16,17,'#713316');box(343,355,8,16,'#bd6d25')
  box(345,354,3,16,'#ffcc62');box(346,355,1,15,'#fff8ca')
  for(const y of [355,368]){
   box(338,y,22,5,'#2d141b');box(339,y+1,20,2,'#99511c')
   dot(342,y+1,'#ffbd56',9)
  }
  box(347,373,5,9,'#0d1925');dot(347,373,'#e49740',4)
  for(const y of [381,398,415]){
   box(341,y,16,16,'#121d29');box(342,y+1,14,12,'#47706b')
   box(344,y+2,10,11,'#204746');dot(342,y+1,'#836a47',13)
   dot(343,y+10,'#112f34',10)
  }
  box(337,432,3,41,'#142432');box(336,433,1,39,'#896948')
  dot(250,471,'#815840',88)
  box(249,332,3,128,'#36555a');dot(251,323,'#527169',90)
  for(let j=0;j<109;j++){
   const x=251+noise(j)*88,y=noise(j+17)*135+327
   dot(x,y,j%3?'#1725387b':'#5777754d',2+j%6)
  }
  for(const x of [261,332])for(const y of [333,462]){
   oval(x,y,4,4,'#0d1728');oval(x,y,3,3,'#8b5838')
   dot(x-1,y-2,lamp,3);dot(x-1,y,'#341f27',4)
  }
  // Bourdon gauge with a safe band and a small overpressure sector.
  for(const [r,c] of [[19,'#0b1422'],[17,'#976035'],[16,'#f6ba69'],[14,ink],[13,'#ffe8ae']])oval(277,339,r,r,c)
  for(let j=0;j<=14;j++){
   const a=PI*(j/9.3-.75)
   line(277+9*sin(a),339-9*cos(a),277+11*sin(a),339-11*cos(a),j>11?'#bb3122':j>7?'#147567':ink,j%2?1:2)
  }
  dot(271,333,'#fffde8',8)
  box(290,435,40,24,'#111827');box(291,436,38,22,'#905539')
  for(let j=0;j<4;j++){
   const y=438+j*5
   box(293,y,34,4,'#0a1724');dot(294,y+3,'#386069',36)
   dot(295,y-1,'#e9ab65',22)
  }
  for(const y of [370,419]){
   box(253,y,20,9,'#251825');box(254,y,18,6,'#905031')
   dot(255,y,'#ffd278',16);box(257,y+1,4,5,'#da7e33')
  }
  box(256,379,14,40,'#0a1728');box(258,379,10,39,'#205573')
  box(259,379,2,39,'#6095ac')
  oval(306,387,34,33,'#081721')
  oval(306,385,31,31,'#102832')
  oval(306,383,29,29,'#321521');oval(306,383,27,27,'#9f221e')
  oval(306,382,26,26,'#f64a23');oval(306,384,24,24,'#741924')
  oval(306,383,22,22,'#0b202c')
  dot(296,358,'#ffc266',17);dot(292,360,'#fff8ab',5)
  box(282,371,2,8,'#f8a44c')
 }
 function pressure(g,flow,age,calm){
  const {line,box,dot,oval}=SceneRaster.pens(g)
  const t=flow&&!calm?clamp(age*1.25):1
  const on=flow?t*(2-t):0
  const a=flow?.77-(1-on)*1.45:-2.1,fill=round(4+on*30)
  line(276,338,276+9*sin(a),338-9*cos(a),'#b53420',2)
  oval(277,339,2,2,ink)
  box(258,419-fill,10,fill,'#0bb4c4');box(259,419-fill,3,fill,'#83f1d7')
  dot(258,419-fill,'#fffdea',10)
  for(let j=0;j<6;j++)dot(266,382+j*6,'#ffe8a7',3)
  dot(259,383,'#e1feff',3)
  for(let i=0;i<6;i++){
   const angle=i*PI/3+on*PI*.84,dx=sin(angle),dy=cos(angle)
   const x=305+23*dx,y=382+23*dy
   line(304,381,x-1,y-1,'#711827',5);line(305,382,x,y,'#df361d',3)
   line(305,382,x,y,'#ff9854')
  }
  oval(306,383,9,9,ink);oval(306,383,7,7,'#a2451e')
  oval(306,382,6,6,'#d68334');dot(303,378,'#ffe392',6)
  box(303,380,7,7,'#381b26');box(304,381,5,4,'#996941');dot(305,381,'#fff191',3)
 }
 function stillWater(g){
  const {dot,noise,box,oval}=SceneRaster.pens(g),shape=SceneRaster.shape(g)(0,0)
  // The keys need quiet water at this scale. Keep the white lilies
  // visible behind them and the entire swimming lane below the bench.
  shape('#093258ed',766,460,773,446,791,445,808,450,833,445,846,439,851,458,880,457,877,482,855,486,793,483,765,477)
  shape('#032943dc',766,456,789,448,811,453,831,448,844,451,855,461,879,460,878,477,843,479,819,476,796,482,777,476)
  for(let j=0;j<75;j++){
   const x=767+noise(j)*101,y=458+noise(71+j)*22
   dot(x,y,j%3?'#0e64835c':'#1d879949',3+noise(j*51)*8)
  }
  // Fans of waxy folded leaves mark the three beds.
  for(const [x,y,z] of [[421,404,.79],[449,405,.84],[658,354,.72],[713,349,.63],[801,399,1],[842,402,.9],[869,386,.57],[576,375,.66]]){
   oval(x,y,26*z,5*z,'#031627a8')
   for(let j=0;j<5;j++){
    const dx=((j-2)*12+9*sin(x+j)+6*sin(x))*z,dy=z*(14+25*noise(x*8+j)-abs(dx)*.33)
    const blade=SceneRaster.shape(g)(x,y,z,z)
    const u=dx/z,v=dy/z
    blade('#06212b',0,0,u*.4-6,-v*.47,u*.7-5,-v*.91,u,-v,u*.7+6,-v*.73,u*.6+5,-v*.47)
    blade(j%2?'#115049':'#115a5a',0,0,u*.4-5,-v*.48,u*.7-4,-v*.87,u,-v)
    blade('#0c3e3f',0,0,u,-v,u*.7+5,-v*.72,u*.6+4,-v*.47)
    blade('#487951',u*.46-5,-v*.51,u*.7-4,-v*.91,u,-v,u*.67-2,-v*.76)
    dot(x+dx-1,y-dy,j%2?'#b6dc9c':'#78b67a',3)
    dot(x+dx-2,y-dy+2,'#c0e8ae',2)
    if(j%2)dot(x+dx-1,y-dy+3,'#fffddf')
   }
  }
  // Reflections of the glass canopy puddle on the paving. Scalloped
  // edges leave the joints and little green seams in the stone intact.
  for(const [x,y,w,h] of [[258,528,83,9],[660,563,108,13],[532,530,61,7],[1068,606,104,11],[1176,679,74,8],[108,633,96,12]]){
   for(let j=0;j<61;j++){
    const dx=noise(x+j)*1.7-1,v=y+h*(noise(j*8+y)*2-1)*(1-dx*dx)
    box(x+dx*w,v,noise(j+53)*.44*w,1+j%2,'#06254863')
   }
   for(let j=0;j<45;j++){
    const dx=noise(x+j*3)*1.77-.84,v=y+h*(noise(j*7+y)*2-1)*(1-dx*dx)
    dot(x+dx*w,v,j%4?'#4fcde33a':'#aee6ed67',3+noise(j*3+42)*14)
   }
   for(let j=0;j<11;j++)dot(x+noise(j+y)*11,y+h*sin(j),x===1068?'#ffb66d65':'#ffe4b336',5+j)
  }
 }
 function garden(g){
  fanlight(g);facing(g);stillWater(g)
 }
 RoomArt.add('glasshouse',{paint:garden})
 RoomArt.add('carriage',{paint:coach})
 return {glazing,passing,pressure}
})()
