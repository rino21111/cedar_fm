// Paint the wall in the coordinates of the climb. The long granite joints
// turn inwards under load. Only a broken edge can take a boot or a hand.
window.GraniteArt=(()=>{
 'use strict'
 const {sin,cos,min,max,abs,round}=Math
 const {at,clamp}=Climb
 const colors=s=>s.split(' ').map(c=>'#'+c)
 const wet=colors('09243e 0e334e 143e5a 194964 255a70 306885 5086a0 80aac0 a9d9db')
 const stone=colors('162841 1c344e 28425e 334f69 44627d 5b7790 748da2 94a7b4 b9c1bb')
 const high=colors('262940 313953 414b66 535e79 657590 8491a5 9ea9b1 bac1bf dfcfb0')
 const warm=colors('362b3a 504053 755668 94685d b27c60 d89463 f2a867 ffc576 ffda94')
 const quartz=colors('202235 40364a 655161 916e68 b6886a cca37c e9c18d ffdb98 fff0c1')
 const grass=colors('11383b 165047 256042 447837 759436 99ad3b bdc843 e4d966 ffed99')
 const stacks=[
  // At the foot, granite pillars run into the pool. Higher up, two
  // opposing flakes shelter the chimney and the exposed line opens west.
  [815,267,314,610,0],[625,362,265,420,1],[405,385,338,370,-1],
  [794,622,285,605,1],[568,582,333,413,1],[352,635,313,444,0],
  [391,966,283,441,0],[620,869,348,494,1],[871,963,287,583,1],
  [321,1282,271,565,1],[542,1257,287,399,0],[772,1244,308,464,1],
  [720,1541,362,552,0],[535,1549,270,439,-1],[345,1672,313,507,0],
  [765,1823,324,574,1],[533,1823,321,563,1],[336,1914,281,530,0],
  [855,2228,245,570,0],[633,2139,288,569,1],[382,2251,321,532,0],
  [720,2575,356,458,1],[545,2510,300,449,0],[387,2568,200,403,-1]
 ]
 // A cold plane, a tapering fracture, light on the outward turn.
 function joint(pen,x,y,w,h,tone,palette){
  const p=pen(x,y,w/160,h/245),c=palette,k=tone+2
  p(c[0],-10,212,2,130,20,84,13,72,41,15,59,-3,76,-6,91,-23,122,-29,130,-46,154,-58,158,53,176,241,22,264)
  p(c[k],-4,202,8,119,24,87,22,69,39,19,58,-1,78,-4,96,-21,119,-27,127,-29,147,-49,153,-54,157,64,158,230,115,233,63,260,12,246)
  p(c[k+1],-2,186,8,125,27,83,25,63,46,13,78,0,62,27,59,58,39,91,45,119,29,156,26,184,12,220,13,168)
  p(c[k+2],11,132,27,84,26,66,35,45,40,48,43,55,34,70,33,88,16,121)
  p(c[k+2],42,39,48,17,75,1,68,10,59,14,53,31,51,20)
  p(c[k-1],31,234,50,171,72,150,63,134,76,94,92,79,90,58,110,16,106,59,98,82,113,85,82,101,86,127,73,156,66,179,60,173,58,198)
  p(c[0],84,65,90,54,95,30,86,50,87,37,100,18,112,0,107,19,98,31,93,54,78,82,68,118,67,107)
  p(c[k+1],72,131,82,96,99,68,126,44,119,58,104,88,92,90)
  p(c[k+2],84,98,97,72,109,62,101,82,94,79)
  p(c[k-1],105,241,114,190,112,177,127,146,125,112,146,79,151,62,148,94,137,113,145,140,137,186,151,154,168,129,161,239)
  p(c[k+2],64,193,69,172,80,160,73,182)
  p(c[k+1],18,227,29,212,33,198,36,208,30,220)
  for(let i=0;i<7;i++){
   const u=.31+.16*cos(x+i*134)+i*.066,v=.23+sin(i*567+x)*.25+i*.078
   weather(pen,x+w*u,y+h*v,16+sin(x*7+i)*9,22+sin(y*2+i*41)*15,i,c,k)
  }
 }
  // Broken laminae follow the fall of the granite. Group the brightest
 // chips at a turn in the joint, leaving a stretch of quiet rock beyond.
 function weather(pen,x,y,w,h,n,c,k){
  const p=pen(x,y,w/41,h/72)
  p(c[k],1,56,5,26,12,21,14,11,21,7,20,14,27,9,32,-1,28,17,10,34)
  p(c[k+1],3,37,11,20,10,25,15,23,8,33,7,42,2,48)
  p(c[k+1],18,19,23,13,22,17,27,15,23,21,17,22)
  p(c[k+2],5,31,6,26,13,18,11,24)
  if(n%2)p(c[k],18,52,21,39,37,25,30,36,23,41)
  if(n%3)p(c[k+1],12,41,19,34,15,41,12,49)
  if(n%5===0)p(c[k+2],18,14,20,6,27,3,24,10)
 }
 function floe(g,x,y,w,h){
  const {dot,box,noise}=SceneRaster.pens(g)
  for(let j=0;j<24;j++){
   const i=j*17+x,a=x+w*noise(i+13),b=y+h*noise(i)
   dot(a,b,'#abf1f1bb',2+noise(i+2)*11)
   if(j%4===0)box(a+2,b+2,4,1,'#dcffff')
  }
 }
 function finish(g){
  const pen=SceneRaster.shape(g)
  const {shrub,cedar,boulder,shade}=FernGrove
  // Outcrops undercut by moving water. Their skirts meet the pool
  // on a broken blue line. The two footholds are dry on top.
  for(const [x,y,w,h] of [[680,3012,79,46],[706,3021,61,57],[753,3013,82,66],[802,3002,69,56],[891,2989,100,60]]){
   boulder(pen,x,y,w,h,x===802)
   if(x===706||x===891)shrub(pen,x+3,y-h*.6,w*.94,h*.62,4)
  }
  for(const [x,y,w,h] of [[227,3126,62,45],[255,3135,47,28],[172,3165,58,39],[209,3159,24,17],[160,3175,36,21],[98,3201,51,30],[876,3116,83,51],[919,3134,55,45],[925,3248,61,55]]){
   boulder(pen,x,y,w,h,x%4===0)
   floe(g,x,y-1,w,7)
  }
  // Ferns tucked into the wet corner. A single warm bush marks the
  // shoulder where the player turns to climb the wall.
  for(const [x,y,w,h] of [[-28,3157,123,82],[34,3164,117,62],[86,3175,82,52],[2,3214,147,89],[148,3148,71,38],[921,3248,88,42],[802,2129,49,23],[597,2692,69,36],[831,2915,64,41]]){
   shrub(pen,x,y,w,h,4,x%2?shade:cedar)
  }
 }
 function sedge(g){
  const pen=SceneRaster.shape(g)
  const {dot,box,oval,noise}=SceneRaster.pens(g)
  // A run of low alpine sedge catches the light on the exposed edges.
  for(const [name,u,v,h] of [['launch',.14,.34,16],['root',.13,.30,11],['split',.64,.82,7],['promontory',.01,.33,12],['arches',.07,.32,9],['cairn',.06,.29,12],['bank',.01,.058,17],['bank',.26,.34,8],['bank',.70,.77,14],['bank',.94,.99,8],['base',.59,.86,12],['base',.05,.16,6],['ferns',.73,.98,19],['corner',.82,.99,10],['rowan',.53,.85,12],['pine',.04,.21,12],['notch',.63,.95,10],['scree',.58,.89,14],['shelf',.04,.28,9],['slab',.72,.97,12],['lookout',.71,.98,12],['flowers',.32,.54,18],['spruce',.31,.53,13],['rim',.61,.88,9],['falls',.73,.81,10]]){
   const l=Weepingstair.paths.find(l=>l.name===name),w=l.r-l.l
   for(let x=l.l+u*w;x<l.l+v*w;x+=2){
    const y=at(l,x)-6,k=(x-l.l-u*w)/((v-u)*w),s=sin(k*3.14)
    const len=1+s*h*(.23+noise(x))
    const q=pen(x,y,noise(x+14)>.5?1:-1,len/19)
    q(grass[1],-4,6,-5,-10,0,-4,3,-18,6,-6,4,4)
    q(grass[3],-1,5,2,-7,8,-14,4,0)
    q(grass[5],1,-2,3,-10,8,-14,5,-9)
    if(len>h*.73)dot(x+1,y-len*.76,grass[8],2)
   }
  }
  for(const [x,y,len] of [[47,4003,26],[56,4006,23],[233,3911,18],[238,3910,28],[245,3910,22],[614,3701,24],[620,3701,19],
    [660,3985,39],[673,3984,27],[1050,3294,21],[1061,3296,28],[1071,3294,19],[1341,1049,30],[1352,1043,20],[1371,1041,37],[1389,1036,27]]){
   box(x,y-len,1,len,'#467a3e')
   for(let j=0;j<len*.62;j+=3){
    const u=j/len
    oval(x+sin(j*7)*1.4,y-len+j,1+u*3,1.4,'#635096')
    dot(x-2,y-len+j-1,'#e3ccff',2+u*3)
   }
  }
 }
 // A few fractures weather into broad oblique fans of warm granite.
 // Cool, quieter stretches separate the successive groups of ledges.
 function facets(g){
  const pen=SceneRaster.shape(g)
  const {noise}=SceneRaster.pens(g)
  const {shrub,moss,shade}=FernGrove
  for(const [x,y,w,h] of [[891,374,106,202],[568,485,92,146],[336,642,128,179],[819,722,188,210],[490,850,79,127],[845,1114,110,171],[656,1199,91,159],[383,1393,99,161],[730,1460,205,183],[901,1621,90,126],[456,1779,78,206],[779,1898,141,215],[451,2095,84,111],[899,2141,137,222],[747,2308,185,225],[368,2413,94,274],[628,2538,101,140],[499,2716,75,150],[879,2702,79,173]]){
   const q=pen(x,y,w/92,h/157)
   q('#14264268',-6,126,4,103,29,72,31,48,42,28,46,11,81,-4,76,17,56,35,47,72,28,88,19,124,3,149,27,77)
   q('#75a2b64d',-18,143,1,113,7,87,32,50,26,74,15,80,6,109,21,91,-9,142)
   q('#aeb1aa53',27,52,32,32,49,11,46,25,40,27,36,47,17,68)
   q('#e5c7957b',42,28,51,11,68,4,60,12,54,12,54,20)
   for(let i=0;i<9;i++){
    const k=noise(y+i*3),sx=x+w*(.74-k*.53+noise(i*y)*.25),sy=y+h*(.06+k*.68)
    const a=pen(sx,sy,.6+.76*noise(x-i),.5+noise(x*i+1))
    a(i%4?'#a8c7c635':'#f2c19553',0,0,11,-15,8,-4,4,-2,-3,10)
    a('#cbe0e540',4,-6,6,-12,16,-17,12,-13)
   }
  }
  // Sheltered ledges on the cold side of the gorge.
  for(const [x,y,w,h] of [[657,635,68,26],[764,837,104,49],[415,975,67,38],[818,1354,98,67],[888,1667,65,32],[615,1978,55,29],[914,2384,112,74],[321,2570,85,57],[432,2692,76,34],[407,2846,127,105]]){
   const a=pen(x,y,w/76,h/59)
   a('#172c41',1,-1,8,-18,19,-29,41,-27,63,-48,79,-37,81,-7,57,-1,41,15,29,11,13,28,12,9)
   a('#386172',1,-3,15,-19,38,-25,57,-29,33,-12,21,10,16,3)
   a('#6c8fa0',4,-5,12,-14,32,-20,24,-11,19,-11,11,-5)
   shrub(pen,x+3,y-h*.33,w*.83,h*.6,3,shade)
   if(h>38)moss(g,x+4,y-h*.25,w*.55,h*.29)
  }
 }
 function*gorge(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {pine,boulder,shrub,cedar,valley,shade,mist,moss}=FernGrove
  const {box}=SceneRaster.pens(g)
  box(0,0,960,3250,'#174865')
  GraniteVista(g)
  const {wash}=RidgeArt(g)
  box(0,1200,960,1800,wash(1200,2780,'#174865','#2a7891'))
  for(const [x,y,h] of [[39,955,279],[112,1088,206],[4,1331,365],[81,1619,238],[72,1967,229],[11,2182,379],[77,2312,285],[45,2700,350],[100,2778,277],[0,2841,386]]){
   pine(pen,x,y-h,h*.37,h,mist,false,-3)
  }
  yield
  // The far wall catches the head of the stream.
  p('#193958',158,441,198,401,355,387,542,369,766,338,966,320,960,2930,145,2930,90,2608,122,2103,64,1716,100,1375,94,1194,145,945,104,684)
  g.save();g.beginPath();g.rect(0,419,960,2600);g.clip()
  for(const bank of [[136,433,278,476],[93,695,345,619],[87,993,305,635],[34,1314,305,551],[64,1755,273,555],[82,2178,325,591],[110,2501,345,489]]){
   joint(pen,...bank,1,wet)
  }
  for(const [x,y,w,h] of [[0,1010,135,277],[-82,1218,186,481],[-85,1639,190,391],[1,2021,148,409],[-35,2380,244,476],[4,2561,163,365]]){
   joint(pen,x,y,w,h,1,wet)
  }
  g.restore()
  // The forest moves from the skyline to the shaded bank.
  for(const [x,y,h,c,lit] of [[21,988,349,valley],[76,1050,279,shade],[24,1262,451,cedar,1],[10,1616,341,shade],[49,1777,221,shade],[55,2235,303,valley],[4,2371,407,shade],[59,2574,398,valley],[119,2715,287,shade],[41,2778,419,cedar,1],[3,2898,345,shade],[75,2916,255,cedar,1]]){
   pine(pen,x,y-h,h*.4,h,c,lit,4*sin(x))
  }
  yield
  // The open face is cut to the sloping skyline and the waterline.
  g.save()
  g.beginPath()
  for(const [x,y] of [[297,443],[328,417],[477,413],[517,425],[632,430],[700,348],[773,318],[931,305],[961,306],[961,2920],[377,2920],[325,2518],[300,2465],[326,2014],[284,1739],[296,1250],[255,1181],[306,884],[363,714]])g.lineTo(x,y)
  g.closePath();g.clip()
  g.fillStyle=wash(300,2880,'#414964','#123a56');g.fillRect(265,300,700,2620)
  for(const [x,y,w,h,k] of stacks)joint(pen,x,y,w,h,k,y<1000?high:stone)
  facets(g)
  g.restore()
  yield
  for(const [x,y,w,h] of [[112,702,63,41],[158,708,54,31],[275,646,62,36],[104,1086,80,62],[132,1084,66,41],[291,1098,65,68],[328,1087,47,92],[71,1813,82,52],[109,1821,46,39],[218,1832,85,47],[112,2359,82,63],[262,2354,55,52],[137,2548,59,67],[147,2666,63,74],[286,2669,51,77],[109,2784,61,36],[185,2786,36,85],[262,2761,61,63],[338,2769,53,77]]){
   boulder(pen,x,y+14,w,h+12,false)
   if(x%4!==2)moss(g,x+2,y-h*.63,w*.83,8+h*.16)
  }
  for(const [x,y,w,h] of [[-20,1103,136,77],[47,1094,74,62],[9,1798,91,71],[37,2371,83,57],[84,2398,55,59],[-44,2654,175,128],[-29,2823,146,85],[46,2853,80,68],[76,2898,96,41],[359,2853,115,61],[392,2833,126,79],[482,2819,79,48],[505,2834,147,77]]){
   shrub(pen,x,y,w,h,4,x%2?shade:cedar)
  }
  GraniteStream.water(g)
  yield
  // The branches continue below the breaks in the cascade. Keep
  // the stems on the same side of the rock at every camera height.
  for(const [x,y,w,h] of [[-16,903,129,168],[9,1101,138,139],[7,1670,96,145],[12,1902,116,160],[2,2140,124,139],[8,2427,124,241],[19,2660,168,252],[45,2852,120,241]]){
   pine(pen,x,y-h,w,h,cedar,false,4)
   shrub(pen,x-w*.3,y+8,w*.87,h*.46,4,x%2?shade:cedar)
  }
  for(const [x,y,w,h] of [[-14,2918,96,131],[37,2919,85,72],[99,2919,54,43],[136,2919,42,28],[345,2919,72,46],[400,2918,80,84],[453,2918,104,65],[542,2918,97,129],[606,2918,123,88]]){
   boulder(pen,x,y,w,h,x%3===0)
   if(h>60)shrub(pen,x-7,y-h*.57,w*.93,h*.54,4,x%2?shade:cedar)
  }
  GraniteStream.pool(g)
  floe(g,90,2918,282,12)
 }
 // Give the slabs a broken exposed side. The crown follows the actual
 // path. The corners hang down farther where a flake has stayed attached.
 const depths={nose:122,spray:71,eddy:81,sill:76,anchor:129,
  promontory:190,spur:94,approach:115,fin:110,hollow:143,cairn:157,arches:103,bank:191,first:45,second:51,third:57,base:67,ferns:63,corner:53,
  rowan:82,chock:68,right:101,pine:100,notch:114,scree:86,shelf:156,step:57,
  slab:106,lookout:59,flowers:127,shale:38,spruce:99,slant:63,corner2:109,lip:46,falls:185,rim:109}
 const gardens=['promontory','root','launch','anchor','sill','approach','cairn','bank','base','ferns','rowan','pine','shelf','flowers','spruce','rim']
 function slab(g,l,field,opt={}){
  const {name,l:x,r:end,path}=l,w=end-x,y=at(l,x),depth=opt.depth??depths[name]
  const shallow=opt.shallow??['first','second','third'].includes(name),sand=opt.sand??name==='bank'
  const highWall=y<1260
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {box,noise,dot}=SceneRaster.pens(g)
  const c=opt.palette??(highWall?high:stone)
  if(!opt.depth&&(name==='root'||name==='split'||name==='launch'))return slabSurface(g,l,field,c,sand,shallow)
  // A block that stands in the water wears the same broken reflection.
  const wet=opt.stand&&opt.water&&abs(opt.stand+8-opt.water)<9
  const cut=shallow?(opt.water||4043):0,line=cut||(wet?opt.water:0)
  const front=path.flat(),toe=cut||y+depth
  // The water at the foot of each boulder reflects its dark, wet skirt.
  if(line){
   for(let j=0;j<51;j++){
    const dx=sin(j*2.48)*7+noise(j)*7
    box(x+4+dx,line+j,w-17-j*.46,1,j%4?'#092c4d4a':'#1a506959')
    if(j%4===0)box(x+w*.25+cos(j)*8,line+j,w*.5,1,'#347584a8')
   }
  }
  const lower=sand?[end+1,4050,end-56,4071,end-216,4120,582,4200,x,4200]:shallow?[end-4,cut-12,end-16,cut-1,x+w*.28,cut+1,x+9,cut-7,x,cut-18]:
   opt.stand?[end+4,y+depth*.51,end+9,opt.stand+9,x-10,opt.stand+9,x-5,y+depth*.35]:
   [end+4,y+depth*.51,end-w*.08,at(l,end)+depth*.67,x+w*.51,toe-depth*.02,x+.24*w,toe+depth*.12,x+w*.09,toe-6,x-3,y+depth*.35]
  if(!shallow&&!sand&&!(opt.water&&opt.stand>opt.water-9)){
   // Up on the mountain there is only sky behind most of them.
   g.save();g.translate(11,13);if(opt.palette)g.globalCompositeOperation='source-atop'
   p('#0b1f3b65',...front,...lower);g.restore()
  }
  p(c[0],...front,...lower)
  if(opt.palette&&!shallow&&!opt.stand&&depth>60){
   // The underside of it is broken rock too, out of the light.
   g.save();g.beginPath()
   for(let i=0,a=[...front,...lower];i<a.length;i+=2)g.lineTo(round(a[i]),round(a[i+1]))
   g.closePath();g.clip()
   for(let i=x-9,j=0;i<end;i+=w/max(1,round(w/88)),j++)joint(pen,i,y+depth*.34-13*(j%2),min(w*1.1,106),depth*.92,-1,c)
   const f=g.createLinearGradient(0,y+depth*.35,0,y+depth*1.1);f.addColorStop(0,c[0]+'00');f.addColorStop(1,c[0]+'b0')
   g.fillStyle=f;g.fillRect(x-9,y,w+20,depth*1.3);g.restore()
  }
  const foot=u=>opt.stand?opt.stand+7:sand?at(l,x+w*u)+53+167*(1-u*u):cut?cut-4-14*Math.pow(abs(2*u-1),5):
   at(l,x+w*u)+depth*(.74+.18*sin(y+6*u)+.14*cos(19*u+x))*(1-.35*Math.pow(abs(2*u-1),4))
  for(let i=x+1,j=0;i<end-3;j++){
   const z=min(end-3,i+(23+noise(y+j*19)*64)*(shallow?.67:1)),span=z-i
   const top=round(at(l,i)),a=round(foot((i-x)/w)),b=round(foot((z-x)/w))
   const k=2+round(noise(24+y+j*37)*2),q=pen(i,top,span/50,(a-top)/90)
   p(c[k-1],i,top,z,at(l,z),z-2,b-7,i+span*.6,a-3,i+4,a)
   q(c[k],0,1,37,-1,34,26,22,39,10,63,3,81,-1,54)
   q(c[k+1],1,6,28,3,18,20,15,33,6,42,2,60)
   q(c[k+2],2,10,10,8,5,24,3,38,0,39)
   if(j%2)q(c[k],36,25,44,9,47,24,37,59,21,76,24,59,34,49)
   if(span>28)q(c[1],49,9,48,27,42,38,36,63,37,53,46,23)
   if(span>15&&a-top>26)weather(pen,i+2,top+10,span*.47,(a-top)*.59,j,c,k-1)
   i=z
  }
  if(line){
   for(let i=0;i<max(44,w*.3);i++){
    const u=noise(i+21),sy=line+noise(i+12)*8-10*Math.pow(abs(2*u-1),5)
    dot(x+w*u-6,sy,i%4?'#a7eee183':'#d6ffff',2+noise(i+41)*16)
   }
  }
  slabSurface(g,l,field,c,sand,shallow)
 }
 function slabSurface(g,l,field,c,sand,shallow){
  const {name,l:x,r:end}=l,w=end-x,y=at(l,x),lawn=c.lawn??grass,green=l.green??gardens.includes(name)
  const {box,noise,oval,dot}=SceneRaster.pens(g)
  // A crossing of sun and shade like the path at Fern Falls. Keep the
  // thin broken band of pale granite free of roots and hanging moss.
  const bed=sand?warm:shallow?colors('2c3145 3d455c 555d70 7e777a a78a74 c49d78 dfb582 f7ce94 ffe2ab'):quartz
  const thick=sand?53:shallow?24:green?18:12
  for(let i=x;i<end;i+=2){
   const u=(i-x)/w,v=at(l,i),roundEnd=clamp((sand?end-i:min(i-x,end-i))/17)
   const width=thick*(.38+.62*roundEnd)
   const lip=round(v+.42*width+.8*sin(i*.11)+.5*sin(i*.41))
   const canopy=field(i/49,v/31)+.45*field(i/15,v/8)
   const shade=clamp((canopy+.4)*1.1)
   const band=green&&((u<.18&&x>5)||u>.76||sand&&u<.13)
   const moss=band&&shade>.28+.32*sin(i*.042)+.12*cos(i*.22)
   const cap=moss?lawn:bed
   const d=round(4+field(i/9,v/26)*4+(moss?7+7*sin(i*.17):0))
   box(i,lip-2,2,d+4,moss?lawn[0]:c[1])
   box(i,lip-2,2,d+1,moss?lawn[3]:bed[3])
   box(i,lip-2,2,3,cap[5])
   for(let j=0;j<width-1;j+=2){
    const light=shade+.63*field((i+j)/19,j/7)+.23*field(i/5,j/4)
    const n=round(clamp(4.55+(moss||sand?3.6:2.75)*light-(j>width*.82?1:0)+.52*cos(i*.058)-.46*sin(i*.11+j*.68),3,8))
    const turf=sand&&(j<2+5*field(i/29,j/18)||j>width-7+6*field(i/17,j/9)||
     u>.84&&shade+field(i/14,j/12)>.98||u<.54&&field(i/31,j/11)>.42)
    box(i,lip-j-1,2,2,sand?turf?grass[n]:bed[n]:cap[n])
   }
   if(sin(i*.075)+sin(i*.41)>.32)dot(i,lip-1,cap[8],2)
  }
  for(let i=0;i<w/11;i++){
   const sx=x+6+noise(i+y+2)*(w-13),sy=at(l,sx)+thick*(.49-noise(i*28)*.88)
   const size=1+noise(i+7)*3
   oval(sx,sy,size,1,bed[4]);dot(sx-size,sy-1,bed[8],size)
  }
 }
 // A pale seam under a dark lip. At an end, a thin continuation into
 // the fault helps the hand read the depth of the crack.
 function fissure(g,line,c){
  const {l,r}=line,w=r-l,y=at(line,l),pen=SceneRaster.shape(g),p=pen(0,0)
  const [deep,recess,chip,lit,fold]=c?[c[0],c[1],c[2],c[3],c[2]]:['#152b45','#1d3042','#405978','#5a758b','#2a415e']
  g.save();if(c)g.globalCompositeOperation='source-atop'
  // Wedge each fracture into the parent slab. The light strip ends
  // where the stone turns inwards. Continue only the shadow beyond it.
  const side=sin(y)<0?1:-1,o=pen(side>0?l:r,y,side*w/120,1)
  o(c?c[0]+'a1':'#172d45a1',-12,26,4,-1,109,-9,136,-24,127,-8,114,4,94,8,58,37,30,37,19,66,14,33)
  o(chip,0,7,68,2,95,-3,73,17,51,33,37,25,17,40,15,24,-2,22)
  o(lit,4,10,42,8,25,18,16,32,17,17,3,22)
  o(fold,45,32,58,14,73,9,69,17)
  const a=at(line,l),b=at(line,r)
  p(recess,l-22,a+25,l-9,a+12,l,a,l+26,a-3,r-4,b,r+14,b-23,r+10,b-5,r-15,b+8,l+49,a+5,l+10,a+9)
  const {box}=SceneRaster.pens(g),z=at(line,r)
  p(deep,l-12,y-14,l+4,y+2,r-3,z-1,r+19,z-19,r+4,z+4,r-27,z+13,r-53,z+11,l+24,y+15,l+11,y+30,l+17,y+12,l,y+6)
  p(c?c[2]:'#304960',l+4,y+5,l+w*.6,z+4,r-8,z+5,r-27,z+11,l+50,y+9,l+22,y+12)
  g.restore()
  for(let x=l;x<r;x++){
   const t=clamp(min(x-l,r-x)/7),v=round(at(line,x)+sin(x*.21)*.64)
   const h=round(1+t*(3.8+1.3*sin(x*.2)+.6*cos(x*.56)))
   box(x,v-2,1,h+2,'#7f584a')
   box(x,v-2,1,h,x%8?'#e1ab75':'#c4875e')
   box(x,v-2,1,1+t+(sin(x*.44)>.5?1:0),'#ffe8b0')
  }
 }
 function brink(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {pine,shrub,boulder,cedar,shade}=FernGrove
  // Cliff to the right of the pool. A dry shoulder reaches out of the
  // water under the last step. Pale granite continues up its left edge.
  p('#132f49',650,2904,870,2876,963,2882,965,3113,875,3103,790,3115,768,3063,681,3042)
  p('#315574',661,2907,805,2902,930,2880,963,2883,964,3045,876,3006,824,3053,748,3013,688,3001)
  for(const [x,y,w,h] of [[642,2972,112,70],[720,2977,82,74],[819,3086,156,153],[871,3110,151,123],[769,3107,108,85],[925,3061,117,91],[822,3000,146,75]]){
   boulder(pen,x,y,w,h,true)
  }
  // A pair of tapering walls either side of the short chimney.
  p('#102742',602,2020,732,1953,749,2136,704,2235,615,2246)
  p('#405976',619,2044,672,1994,704,1988,658,2051,649,2111,623,2198)
  p('#263b54',732,2133,770,2138,803,2252,729,2302)
  p('#678197',732,2140,751,2138,764,2173,742,2208,732,2203)
  // The trail starts at the edge of a cedar grove. Leave a gap behind
  // the first lamp so both the player and the dog's ears have a silhouette.
  p('#103549',-1,2895,39,2915,77,2965,124,2997,217,3029,224,3082,0,3186)
  pine(pen,4,2690,168,352,cedar,true,-3)
  for(const [x,y,w,h] of [[-30,3013,123,87],[40,3015,83,56],[94,3023,94,53],[143,3027,54,32],[795,2932,110,58],[871,2921,133,104]]){
   boulder(pen,x,y,w,h,false)
   shrub(pen,x-7,y-h*.49,w,h*.78,4,x===94?shade:cedar)
  }
  p('#172e40',0,3052,251,3057,241,3113,216,3132,173,3153,132,3171,76,3226,0,3255)
 }
 // The little pine on the exposed shelf has grown downwind around
 // the granite. Clusters of needles sit at the tips of the bent forks.
 function windPine(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {spray,cedar,shade,sun}=FernGrove
  p('#1e2434',388,827,411,807,403,782,410,762,445,743,452,725,481,709,459,728,449,752,421,769,421,786,430,805,452,816,427,817,418,809)
  p('#634047',395,822,413,806,406,779,413,764,447,744,451,728,450,746,415,772,413,785,424,810,440,816,421,809,413,815)
  p('#d88b59',400,818,413,805,406,778,413,765,445,746,420,764,412,778,416,805)
  p('#352f40',411,795,400,778,379,770,372,753,384,767,410,777,437,776,454,765,499,758,457,770,437,783,415,782)
  p('#46333b',429,759,431,746,416,718,433,734,440,751,458,753,480,740,471,755)
  for(const [x,y,z] of [[379,754,.74],[397,761,.65],[441,735,.94],[459,720,.87],[474,706,.6],[486,758,.77],[512,749,.52]]){
   spray(pen(x,y,z,z),shade,3,true)
   spray(pen(x,y,-z*.64,z*.81),cedar,4,false)
   spray(pen(x+2,y-4,z*1.23,z*.72),cedar,4,false)
   spray(pen(x+4,y-10,z*.83,z*.7),sun,3,false)
  }
 }
 function canopy(g){
  const {pine,cedar,boulder,shrub,shade,moss}=FernGrove
  const pen=SceneRaster.shape(g)
  brink(g)
  windPine(g)
  for(const [x,y,h,w] of [[808,2899,273,118],[896,2905,341,157],[928,2120,220,104],[471,2353,192,89],[593,2029,216,116],[400,1542,256,145],[508,1220,177,79]]){
   pine(pen,x,y-h,w,h,cedar,true,6)
  }
  for(const [x,y,w,h] of [[904,2925,94,68],[815,2911,66,41],[644,2690,103,67],[721,2686,86,33],[795,2479,105,55],[390,2356,85,35],[531,2348,88,50],[382,2076,90,53],[866,1887,105,34],[747,1723,120,54],[306,1542,146,51],[703,1400,131,44],[446,1218,84,31],[793,1046,129,43],[365,825,60,18],[901,328,86,54]]){
   shrub(pen,x,y-4,w,h,4,x%2?cedar:shade)
   moss(g,x-7,y-7,w*.55,h*.49)
  }
  finish(g)
 }
 // The first three steps are the broken edge of a single granite fin.
 // Keep a cool face behind each landing and a clear path at its foot.
 function trailhead(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {pine,shrub,boulder,moss,shade,cedar,sun,spray}=FernGrove
  const {noise}=SceneRaster.pens(g)
  // A cedar frames the entrance from the trail. The light breaks over
  // the high branch, leaving shadow around the first lantern.
  const a=pen(0,3998)
  a('#132337',-6,7,83,3,54,-18,28,-92,16,-156,26,-208,61,-244,105,-260,152,-303,125,-286,74,-259,39,-251,39,-329,21,-413,-11,-452)
  a('#53333a',-7,0,64,-2,29,-20,18,-64,14,-117,6,-167,22,-215,55,-249,107,-264,47,-250,26,-231,32,-280,27,-339,0,-388)
  a('#8b4b37',3,-22,13,-9,26,-10,14,-36,8,-100,3,-79,-5,-148)
  a('#9b5538',13,-144,6,-157,14,-185,12,-199,33,-241,30,-286,21,-269,17,-235,0,-189,14,-215,5,-163)
  a('#e69951',19,-214,31,-244,48,-253,30,-233,29,-224)
  a('#ffc368',10,-120,13,-96,20,-81,24,-53,16,-71)
  for(const [x,y,s] of [[16,3581,2.8],[47,3631,1.9],[24,3662,2.4],[82,3672,1.7],[126,3683,1.38],[61,3713,1.55],[96,3732,1.07],[7,3746,1.4]]){
   for(let j=0;j<5;j++)spray(pen(x,y-j*6,j%2?-s:s,s*(1-j*.09)),j===4?sun:cedar,j<3?3:4,j<4)
  }
  for(const [x,y,h] of [[373,3878,142],[535,3789,187],[574,3778,121],[613,3744,135]])pine(pen,x,y-h,h*.49,h,cedar,x===535,-5)
  shrub(pen,16,3863,117,53,4,shade)
  shrub(pen,245,3910,113,54,4,shade)
  shrub(pen,304,3894,59,41,4,cedar)
  // The river has hollowed out the right face. Two long planes of sun
  // slope down towards the grove, separated by a shaded band of stone.
  p('#102239',129,4004,185,3957,211,3919,285,3911,363,3863,400,3830,476,3809,539,3754,578,3741,610,3707,758,3688,742,3752,677,3780,666,3849,615,3923,603,3998,425,4004,216,4032)
  p('#1e384e',220,3996,286,3929,408,3828,559,3776,673,3703,727,3718,681,3764,656,3834,613,3888,567,3950,532,3958,494,4005)
  p('#29485e',397,3985,571,3801,626,3784,683,3735,653,3801,617,3822,603,3866,513,3953,519,3923,481,3963)
  p('#4e677b',499,3896,545,3836,627,3774,579,3820,593,3818,554,3856,557,3843)
  p('#132a40',376,3951,464,3874,498,3866,580,3791,503,3870,483,3905,485,3892,419,3924)
  p('#34506a',273,3978,372,3860,429,3833,411,3876,391,3880,363,3907,366,3894,331,3957)
  p('#47647a',560,3931,618,3849,658,3821,643,3844,627,3851,612,3885,610,3871)
  p('#182e44',474,3981,545,3927,545,3906,649,3798,605,3865,601,3852,572,3898,566,3926)
  // A thick root, split capstone and long launch shelf. The broken
  // quartz surfaces themselves are painted from the collision paths.
  p('#193348',521,3809,580,3745,596,3707,675,3703,763,3686,756,3731,703,3755,682,3778,625,3784,591,3803,557,3808)
  p('#33516a',539,3781,576,3754,596,3707,675,3703,763,3686,746,3714,715,3723,700,3715,658,3763,598,3771,555,3793)
  p('#4f6e82',563,3764,601,3711,656,3708,623,3727,624,3736,610,3733,586,3763,587,3748)
  p('#788d99',589,3737,601,3712,641,3708,609,3723,606,3718)
  p('#162c43',609,3767,676,3718,689,3716,717,3699,706,3719,681,3726,650,3760,650,3745)
  p('#718497',687,3748,731,3701,757,3691,746,3708,723,3715,722,3725)
  p('#253e57',357,3909,410,3844,416,3814,472,3805,545,3797,532,3845,487,3855,459,3887,418,3878)
  p('#415f75',365,3886,403,3849,417,3814,469,3805,448,3836,434,3834,414,3871,400,3860)
  p('#617a89',401,3858,421,3817,449,3817,421,3839,423,3830)
  p('#152c42',414,3873,470,3815,468,3828,498,3816,453,3847,451,3865,439,3882,440,3851)
  p('#4f6a7f',453,3867,480,3830,543,3799,519,3824,521,3814,499,3842,486,3841)
  p('#8396a2',434,3847,456,3816,478,3813,470,3822,464,3820,459,3834,458,3828)
  p('#8b999b',480,3842,498,3818,516,3819,511,3828,504,3825,498,3836,498,3830)
  p('#bdae90',481,3836,497,3816,504,3816,499,3821,495,3821)
  p('#253d56',148,3999,201,3952,222,3916,281,3907,369,3901,357,3938,311,3969,305,3990)
  p('#476278',167,3992,208,3950,225,3916,271,3910,239,3938,226,3964,220,3957)
  p('#6f8593',201,3960,222,3922,258,3915,235,3931,221,3954,227,3932)
  p('#10273d',224,3981,255,3934,285,3919,276,3936,300,3924,247,3972,258,3945)
  p('#385572',269,3971,312,3920,360,3907,339,3938,314,3943,298,3965,304,3949)
  p('#678194',298,3947,318,3917,354,3909,322,3925,323,3932)
  for(const [x,y,w,h] of [[224,3928,17,30],[316,3918,21,28],[414,3826,21,32],[491,3818,28,21],[599,3719,26,33],[666,3711,26,22],[731,3703,17,26],[554,3836,28,46],[504,3890,22,39],[599,3863,24,49],[369,3880,20,24]]){
   weather(pen,x-9,y,w,h,x,stone,3)
  }
  for(const [x,y,w,h] of [[-26,4002,91,68],[63,4008,72,36],[122,3996,69,43],[299,3989,102,45],[393,3982,89,62],[436,3990,58,41],[499,3996,123,63],[604,3988,96,47],[678,3998,57,32],[592,3906,64,51],[627,3879,46,36]]){
   boulder(pen,x,y,w,h,x%3===0)
   if(w>70)shrub(pen,x-5,y-h*.57,w*.85,h*.58,4,shade)
  }
  for(const [x,y,w,h] of [[-13,3992,102,65],[137,3988,61,34],[184,3938,70,42],[320,3897,96,46],[371,3865,73,37],[441,3964,87,41],[506,3898,48,29],[557,3957,109,57],[525,3787,67,52],[547,3734,78,45],[586,3804,97,43],[638,3964,63,46],[677,3957,89,29]]){
   shrub(pen,x,y,w,h,4,x%2?cedar:shade)
   if(h>33)moss(g,x+5,y-h*.56,w*.68,h*.42)
  }
  // Short skirts of lichen turn down over the exposed corners.
  for(const [x,y,w] of [[205,3925,41],[342,3915,23],[397,3839,31],[497,3815,29],[579,3722,47],[676,3715,22]]){
   for(let i=0;i<w;i+=3){
    const h=5+noise(x+i)*19,a=pen(x+i,y+sin(i)*2,1,h/19)
    a(grass[1],-4,-1,4,-3,3,10,1,7,-1,19,-2,6)
    a(grass[3],-3,-2,4,-2,0,10,-1,7)
    a(grass[5],-3,-2,3,-3,0,3)
   }
  }
 }
 function ridge(g){
  const {cedar,shade,shrub,boulder,pine,moss}=FernGrove
  const pen=SceneRaster.shape(g),{noise}=SceneRaster.pens(g),field=SceneRaster.dapple(noise)
  // Open stone ribs descend from the sunny shelves. Tie each shelf
  // back into the rock instead of leaving a flat bottom in open air.
  function rib(x,y,w,h,lean){
   const p=pen(x,y,w/160,h/240)
   g.save();g.transform(1,0,lean/h,1,-y*lean/h,0)
   p('#112337',6,0,152,0,161,35,147,72,140,128,111,198,57,243,38,212,24,154,3,130,-4,65)
   p('#20354c',8,4,147,19,139,88,110,146,106,184,67,204,74,157,55,169,41,205,28,131,4,126,1,67)
   p('#304e67',10,18,87,22,69,59,54,93,47,153,35,192,26,114,5,124,16,67)
   p('#44637a',17,63,67,35,49,78,40,128,30,118,16,113)
   p('#647d8d',20,88,26,66,48,56,28,106)
   p('#122c45',107,43,79,117,76,100,68,154,87,133,63,177,62,127)
   p('#38546c',115,81,128,66,120,125,99,145)
   p('#1b314a',37,71,61,69,73,51,56,82,43,78,17,100)
   g.restore()
  }
  for(const r of [[206,2450,246,310,46],[93,2314,173,283,86],[238,2207,152,276,71],[544,2111,159,362,-87],
    [319,1008,221,288,-22],[493,881,155,235,-26],[544,1157,187,230,-70],
    [750,2744,176,195,178],[627,2886,163,191,-80],[680,3195,187,159,-152],
    [692,1998,184,190,-152],[421,2319,62,172,-53],[373,2530,126,109,-83]]){
   rib(...r)
  }
  // The wet handhold over the upper chute is the underside of the
  // right bank. Keep the fracture continuous to the next foothold.
  const sill=pen(760,2002)
  sill('#102946',0,0,109,-15,183,-30,233,-37,268,5,208,37,147,51,126,39,68,25,25,21)
  sill('#274760',7,3,91,-11,143,0,219,-23,193,15,172,35,77,13,30,18)
  sill('#416180',98,-1,162,-14,146,9,125,8,119,22,116,8)
  sill('#5c8397',33,8,81,-5,65,8,56,8,38,14)
  // A pocket of scrub in the notch lines up with the deep edge.
  for(const [x,y,w,h] of [[678,2048,87,44],[412,2399,66,35],[313,2268,67,53],[412,1164,67,45],[420,2523,63,27],[588,3071,91,49],[655,2990,78,24],[519,3214,171,56],[575,2190,77,25],[1027,2803,78,39]]){
   boulder(pen,x,y,w,h,false)
   shrub(pen,x+9,y-h*.48,w*.88,h*.77,4,shade)
  }
  // Three anchor horns. The iron rings sit on the stone at the very
  // end of the outcrop. Keep the long stretch underneath the line open.
  for(const {x,y,dir:side} of Weepingstair.ropes){
   const p=pen(x,y,side,1)
   p('#13283d',-11,4,-5,-28,29,-57,77,-62,123,-87,173,-89,186,57,101,36,68,9,24,22)
   p('#29445b',-8,2,-2,-21,47,-46,103,-63,135,-82,161,-76,125,-21,76,0,11,15)
   p('#48617a',-2,-19,38,-51,82,-50,122,-76,111,-39,47,-14,18,6)
   p('#678398',12,-26,38,-48,70,-49,43,-33,31,-31,13,-16)
   p('#22394e',61,-26,100,-53,91,-22,126,-34,96,-7,85,-14,65,-3)
   p('#13283d',39,-11,52,-28,76,-42,56,-17)
   p('#8c9fa9',4,-26,31,-57,72,-59,44,-53,32,-48)
   shrub(pen,x+(side>0?86:-168),y-48,95,37,5,cedar)
   moss(g,x+(side>0?62:-126),y-52,59,13)
  }
  trailhead(g)
  for(const [x,y,h] of [[304,2458,142],[244,2460,217],[571,2117,84],[408,1010,149],[555,883,75],[603,1152,107]]){
   pine(pen,x,y-h,h*.47,h,cedar,true,-9)
  }
  for(const [x,y,w,h] of [[327,2259,48,27],[277,2432,98,55],[324,2310,116,36],[1120,3437,74,28],[279,2457,133,63],[544,2106,90,40],[410,1010,106,37],[581,1154,77,42],[1210,2605,93,37]]){
   shrub(pen,x,y,w,h,4,shade);moss(g,x-8,y-2,w*.64,14)
  }
  for(const l of [...Weepingstair.paths].reverse())slab(g,l,field)
  for(const l of Weepingstair.seams)fissure(g,l)
  // A hiker's cairn at the outlook and one at the last belay.
  for(const [x,y] of [[560,2103],[380,1006]]){
   for(const [dx,dy,w,h] of [[-15,2,29,10],[-8,-6,18,10],[-11,-14,19,6],[-5,-18,9,7]]){
    boulder(pen,x+dx,y+dy,w,h,true)
   }
  }
  g.save();g.translate(Weepingstair.WEST,950)
  for(const [x,y,w,h] of [[157,3140,108,69],[212,3130,85,48],[194,3150,54,37],[145,3167,65,48],[-63,3234,173,161],[35,3197,105,91],[114,3174,57,49],[9,3135,98,52],[123,3220,107,45],[938,3228,56,48],[858,3256,116,73],[801,3255,83,38]]){
   boulder(pen,x,y,w,h,false)
   if(x%2===1)shrub(pen,x-7,y-h*.43,w,h*.69,4,cedar)
  }
  g.restore()
  // The trail widens into a jumble of mossy boulders above the beach.
  for(const [x,y,w,h] of [[-35,4136,121,71],[65,4144,148,70],[176,4124,114,61],[275,4132,134,89],[395,4114,120,48],[519,4125,150,71],[652,4096,102,43],[18,4202,173,75],[386,4137,164,89],[583,4160,151,114],[193,4207,182,124],[396,4211,183,103],[64,4212,130,89],[531,4216,104,51],[642,4213,108,75],[-32,4095,88,45],[164,4106,99,42],[553,4056,81,26],[398,4049,54,16]]){
   boulder(pen,x,y,w,h,false)
   shrub(pen,x-12,y-h*.51,w*1.04,h*.64,5,x%2?cedar:shade)
   moss(g,x-9,y-h*.76,w*.46,h*.18)
  }
  sedge(g)
 }
 // Split the climb at a basin. Reuse the two ends of the old painting
 // in their own coordinates and extend the watercourse through the gap.
 const breakY=1835,extra=950
 function spray(g,t,cam,a){
  const x=a.x-Weepingstair.WEST,mid=a.y>=breakY&&a.y<breakY+extra
  if(x<0||x>440)return
  const offset=mid?breakY:a.y<breakY?0:extra
  g.save();g.translate(Weepingstair.WEST,offset)
  GraniteStream.veil(g,t,cam-offset,x,a.y-offset,mid?GraniteThroat.drops:undefined)
  g.restore()
 }
 // One layer at a time, with a pause after each for whoever is still walking.
 function*layers(){
  const {W,H,WEST}=Weepingstair
  const makeLayer=(w,h,paint)=>{
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   const g=c.getContext('2d',{willReadFrequently:true})
   g.imageSmoothingEnabled=false
   paint(g)
   return c
  }
  const back=makeLayer(960,H-extra,()=>{}),b=back.getContext('2d',{willReadFrequently:true})
  yield*gorge(b);yield
  canopy(b);yield
  const middle=makeLayer(960,extra,g=>GraniteThroat(g,back));yield
  const west=makeLayer(720,4096,()=>{}),w=west.getContext('2d',{willReadFrequently:true})
  {
   const g=w
   g.save();g.translate(WEST,0);g.scale(-1,1)
   // Extend the distant mountains only. The river belongs on the east wall.
   g.save();g.translate(-96,0);g.scale(1.72,1);GraniteVista(g);g.restore()
   g.drawImage(back,0,2870,WEST,380,0,3820,WEST,380)
   g.restore()
   yield;yield*GraniteWest(g);yield
   const fade=g.createLinearGradient(WEST,0,719,0)
   fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
   g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(WEST,0,96,H)
  }
  yield
  // Shorter surfaces keep every texture within 4096 on phones.
  const fronts=[]
  for(const y of [0,H/2]){fronts.push(makeLayer(W,H/2,g=>{g.translate(0,-y);ridge(g)}));yield}
  return [back,middle,west,...fronts]
 }
 function hang([back,middle,west,...fronts]){
  const {W,H,WEST}=Weepingstair
  function draw(g,t,cam,legacy){
   const slab=(y,h,offset)=>{
    if(cam>y+h||cam+555<y)return
    g.save();g.beginPath();g.rect(WEST,y,960,h);g.clip()
    g.translate(WEST,offset)
    if(legacy)legacy(g,t,cam-offset)
    else{
     g.drawImage(back,0,0)
     GraniteStream.animate(g,t,cam-offset)
    }
    g.restore()
   }
   slab(0,breakY,0)
   if(cam+555>breakY&&cam<breakY+extra){
    g.save();g.translate(WEST,breakY)
    g.drawImage(middle,0,0)
    GraniteStream.motion(g,t,cam-breakY,GraniteThroat.drops)
    g.restore()
   }
   slab(breakY+extra,H-breakY-extra,extra)
   if(cam+555>4095){
    g.save();g.translate(WEST,extra);g.scale(-1,1)
    g.drawImage(back,0,3146,WEST,104,0,3146,WEST,104)
    g.restore()
   }
   g.drawImage(west,0,0)
   if(cam<H/2)g.drawImage(fronts[0],0,0)
   if(cam+555>=H/2)g.drawImage(fronts[1],0,H/2)
  }
  return {draw,drop(){for(const c of [back,middle,west,...fronts])c.close?c.close():c.width=0}}
 }
 function*build(){return hang(yield*layers())}
 function make(work=build()){
  let step
  while(!(step=work.next()).done);
  return step.value
 }
 return {make,build,layers,hang,spray,slab,slabSurface,fissure,joint,stone,high,wet}
})()
