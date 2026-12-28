/* One Pine's high-water mark and the upturned camp canoe. The wash and
   the hull share these same integer contours, in 1280 x 720 room pixels. */
window.IslandSand=(()=>{
 'use strict'
 const {round,abs,min,max,sin,cos,sqrt}=Math
 const shore=x=>{
  const u=2*Math.floor(x/2)
  return round(500+4*min(1,u/600)+2*sin(u*.031)+sin(u*.071))
 }
 const bow=198,stern=508
 function contour(...points){
  const edge=new Int16Array(stern-bow+1)
  for(let i=0;i<points.length-2;i+=2){
   const x=points[i],y=points[i+1],dx=points[i+2]-x,dy=points[i+3]-y
   for(let u=0;u<=dx;u++)edge[x+u-bow]=round(y+dy*u/dx)
  }
  return x=>x<bow||x>stern?720:edge[round(x)-bow]
 }
 const top=contour(198,542,199,535,202,524,206,512,212,500,219,490,
  226,483,235,476,245,470,259,464,278,458,299,453,328,448,359,444,
  395,441,418,440,445,440,465,442,480,446,490,451,497,458,502,467,
  505,476,507,485,508,496)
 const rim=contour(198,543,221,539,278,523,322,512,366,503,407,496,
  442,492,465,491,480,492,495,495,508,501)
 const spots=[],aperture=[375,-.84,0,[[0,960]]]
 let cloud
 // Project the hooked crown onto the sand. Keep a bright lane all the
 // way from the camp badge to the door key and the five stones.
 function shade(x,z){
  const u=x+1.7*z,h=z+x*.025,l=x+.61*z
  const mass=max(.53-abs(u-86)/176,.64-abs(u-355)/241,
   .64-abs(u-804)/236,.57-abs(u-968)/148,.5-abs(u-1245)/179,
   .7-abs(u-1448)/275)
  const gaps=.55*cloud(l/98,h/37)+.59*cloud(l/48,h/16)+
   .41*cloud(l/21,h/8)+.21*cloud(x/9,h/4)
  return mass+gaps-.22+max(0,(z-107)/254)-max(0,(26-z)/211)
 }
 // Actors use world coordinates. Sample across the shoulders so a
 // single tiny gap in the canopy never lights the entire character.
 function sunAt(x,y){
  if(!cloud)return 1
  const u=x*4/3,z=y*4/3-500
  let light=0
  for(let j=-3;j<=3;j++){
   const value=max(0,min(1,.5-shade(u+j*7,z)*2.2))
   light+=value*(4-abs(j))
  }
  return light/16
 }
 // `shaded` is the same beach under cloud, with no light between the needles.
 function bank(g,shaded){
  const {box,dot,noise,oval}=SceneRaster.pens(g)
  cloud??=SceneRaster.dapple(noise)
  const tones=['#8a534b','#a16052','#b87058','#c47758','#d6895b','#e99858',
   '#f1a562','#ffb85f','#ffbf70','#ffc778','#ffd581']
  if(!shaded)spots.length=0
  for(let y=494;y<720;y++){
   const z=y-500
   let start=0,last=-1
   for(let x=0;x<=1280;x+=2){
    let k=-1
    if(x<1280&&y>=shore(x)){
     const light=shaded?.045:shade(x,z)
     const depth=abs(z-82)/123
     const warmth=1.32*cloud(x/45,y/14)+.85*cloud(x/12,y/5)
     k=max(0,min(10,round(6.09-2.71*depth+warmth-2.95*max(-1,min(1,light*13)))))
     if(!shaded&&k===4&&y>546&&(x*17+y*67)%113===0)spots.push([x,y])
    }
    if(k===last)continue
    if(last>=0)box(start,y,x-start,1,tones[last])
    start=x;last=k
   }
  }
  // Wet sand at the last reach of the wave. A cool bounce beneath
  // the stones separates the granite from the warm broken ground.
  for(let x=0;x<1280;x++){
   const y=shore(x),h=round(11+2*cos(x*.039)+2*sin(x*.074))
   if(x<742){
    box(x,y,1,h,'#aa554373');box(x,y,1,5,'#773c4044')
    if(cos(x*.065)>.42)dot(x,y+h,'#ffdd8e69')
   }else{
    box(x,y,1,h+3,'#50213852')
    box(x,y,1,h+7+4*sin(x*.051),'#63324430')
   }
  }
  // Slivers of sky between the needles let in a few small pools of
  // warm sunlight. These stay tied to the large shadow underneath.
  if(!shaded)for(const [x,y,w] of [[105,649,32],[134,625,18],[144,612,34],[215,595,21],
   [252,568,32],[479,691,25],[393,705,21],[568,629,28],[646,616,23],[623,661,36],
   [751,561,32],[785,539,25],[808,552,17],[891,689,35],[958,646,28],[990,683,26],
   [1042,635,18],[1107,620,22],[1124,581,28],[1186,556,20],[1181,647,41]]){
   const p=SceneRaster.shape(g)(x,y,w/32,w/31)
   p('#52263c4d',-32,6,-10,0,27,-5,15,0,25,1,6,6,-8,5,-19,7)
   p('#e88a52b8',-27,3,-13,-2,17,-6,30,-6,20,-3,2,2,-9,4)
   p('#ffc774be',-18,1,-8,-2,13,-4,9,-3,14,-3,4,0,-5,1)
   dot(x,y-3,'#ffdd8d9a',8)
  }
  // Lines of drift accumulate at either end of the beach. Individual
  // shell fragments are concentrated near the rocks and waterline.
  for(let i=1;i<=189;i++){
   const x=round(noise(i+4)*1280),y=round(519+noise(i+72)*202)
   const w=3+round(noise(i+99)*13)
   dot(x,y,'#812e2d3b',w);dot(x+2,y-1,'#ffe19765',round(w*.61))
   if(i%4===0)dot(x+w+3,y+2,'#62213349',3)
  }
  for(const [x,y] of [[35,549],[89,603],[162,535],[224,632],[310,577],[402,560],
   [469,647],[564,536],[597,616],[725,544],[826,655],[903,529],[968,565],[1037,524],
   [1081,604],[1152,536],[1177,580],[1248,522]]){
   box(x-6,y+1,12,2,'#57243368');box(x-3,y,9,2,'#994e40')
   box(x-2,y-1,6,2,'#dc8b55');dot(x-1,y-2,'#ffedb1',4)
   dot(x+11,y+3,'#8e443a',4);dot(x+12,y+2,'#ffdd91',2)
   dot(x+16,y+1,'#793341',2)
  }
  // A shallow dent at the stern cuts the bright sand behind the key.
  oval(499,521,13,3,'#93413455');oval(500,521,9,2,'#8a393669')
  dot(490,523,'#f29450',9);dot(495,524,'#ffda83',12)
  dot(513,522,'#934333',3);dot(514,521,'#ffe69a',2)
 }
 // The red hull carries the same faded sunset as the rec hall gable.
 // Turn the mark with the boat. Its twin peaks point down on the sand.
 function badge(g){
  const {dot}=SceneRaster.pens(g)
  const c='#f7b459',blue='#36515a',cream='#ffdda0'
  for(let x=-23;x<=23;x++){
   const y=473-round(.2*x),tip=max(0,round(max(10-abs(x-9)*.84,12-abs(x+8)*.94)))
   for(let i=0;i<=tip;i++)dot(348+x,y+i,i>6+abs(x%3)?cream:blue)
   const r=round(sqrt(max(0,324-x*x)))
   for(let i=tip+1;i<=r;i++)if(i*i+x*x>105)dot(348+x,y+i,c)
  }
 }
 function canoe(g){
  const {box,line,dot,oval,noise}=SceneRaster.pens(g)
  const shape=SceneRaster.shape(g)(0,0)
  const ink='#351e28'
  // The ends bear on two separate patches of sand. Look into the
  // hollow under the thwart between them, where the reeds grow.
  shape('#78303862',164,544,238,520,403,498,506,502,495,510,463,512,
   383,527,328,533,276,545,216,552,175,550)
  shape('#623137ac',178,541,263,499,506,496,499,504,450,510,363,525,253,545,188,547)
  shape('#3c2025',196,542,274,484,485,481,508,502,472,499,430,505,
   373,518,310,527,227,542)
  shape('#201a24',206,540,291,501,452,464,507,500,461,495,418,501,311,521)
  for(const [x,y,w] of [[203,543,18],[501,501,12],[235,540,10],[440,505,12]]){
   oval(x,y,w,2,'#311c2c9d')
  }
  // The keel climbs at either end. Bend each plank and paint stripe
  // between that edge and the ash rubbing strip on the near gunwale.
  for(let x=bow;x<=stern;x++){
   const y=top(x),h=rim(x)-y+1
   const draw=(a,b,c)=>box(x,y+a,1,b-a,c)
   draw(0,h,ink)
   if(h<9)continue
   const cap=min(8,h*.2),side=h-cap
   const red=x<224||x>492
   draw(2,h-2,red?'#722737':'#9b332d')
   draw(3,side*.85,red?'#a63832':'#cb4430')
   draw(4,side*.57,red?'#c24c31':'#ec5a32')
   draw(5,side*.35,red?'#df6037':'#ff8840')
   draw(5,side*.15,'#ffd076')
   // Raised keel with its narrow dark bronze cap.
   draw(1,3,'#744039');draw(1,2,'#c1834c')
   if(x<431)draw(1,2,'#ffdc89')
   draw(3,4,'#99382b')
   if(h<17)continue
   for(const k of [.35,.58,.84]){
    const row=round(side*k)
    draw(row,row+1,'#751b2949')
    if(k<.8)draw(row+1,row+2,'#ffb55347')
   }
   draw(side-1,side+1,'#741e2a')
   draw(side+1,h-1,'#844130')
   draw(side+1,side+4,'#bf6e3d')
   draw(side+1,side+2,x<420?'#ffda83':'#edae63')
   draw(h-2,h-1,'#55252a')
  }
  badge(g)
  // Light through the overhead branch crosses the curved hull, thinning
  // into fine slices along the painted planks.
  shape('#60213666',208,513,219,495,244,477,251,479,248,486,260,484,
   285,497,274,501,262,500,278,512,267,516,246,512,239,518,222,517,213,527)
  shape('#571f3766',385,446,400,445,405,449,431,445,453,449,437,458,422,456,
   415,461,387,463,394,456,378,454)
  shape('#4a1a3655',434,483,448,476,436,475,449,466,463,468,471,461,485,455,
   495,464,498,481,489,480,477,483,468,478,459,481)
  shape('#ffc854ad',280,466,303,460,315,461,303,465,324,462,304,470,282,474,291,467)
  shape('#ffeb964d',308,457,354,449,367,450,339,456,349,458,311,462)
  shape('#ffb853aa',293,480,307,474,326,471,320,474,326,475,308,481,310,478)
  shape('#ffdfa591',291,466,302,463,313,463,298,467)
  shape('#ffad3b73',444,451,454,450,463,450,448,454,453,454,438,458,442,455)
  shape('#7d233639',244,479,263,468,277,465,271,472,283,472,278,476,267,477,261,481)
  shape('#88243957',367,463,386,457,406,459,391,466,379,464,368,469)
  for(const [x,w] of [[274,9],[319,18],[345,14],[370,11],[388,23],[414,6]]){
   for(let i=x;i<x+w;i++){
    dot(i,top(i)+5,'#fff4b2');dot(i,top(i)+6,'#ffe584')
   }
   dot(x-2,top(x)+9,'#ffdc6c',w*.7)
  }
  // Long worn edges and a few scratches in the red lead. Chip the
  // rubbing strip at each landing point, down to bare golden wood.
  for(const [x,n,level] of [[241,23,.63],[265,18,.69],[271,6,.58],[287,14,.74],
   [307,22,.31],[316,7,.80],[355,4,.66],[368,24,.85],[397,11,.67],[420,35,.40],
   [446,13,.92],[454,7,.43],[470,19,.72],[480,15,.87]]){
   for(let i=x;i<x+n;i++){
    const y=top(i)+round((rim(i)-top(i))*level)
    dot(i,y+1,'#752829');dot(i,y,'#e99c59')
    if(i<x+n*.53)dot(i,y-1,'#ffc276')
   }
  }
  for(let i=0;i<49;i++){
   const x=round(226+267*noise(i+126)),y=rim(x)-round(8+noise(i+48)*7)
   dot(x,y,'#682233',2+round(noise(i)*6))
   if(i%3)dot(x+2,y-1,'#ffac64',3)
  }
  for(let x=238;x<492;x+=21){
   const y=rim(x)-5
   box(x-1,y-1,3,3,'#54312c');dot(x,y-1,'#ffe298',2);dot(x+1,y,'#c48948')
  }
  // Stem bands run past the ends of the keel, returning under the rim.
  for(const [x,k] of [[199,1],[507,-1]]){
   for(let i=0;i<=24;i++){
    const u=x+k*i,y=top(u),w=min(5,rim(u)-y)
    box(u,y+1,1,w,'#46212a')
    box(u,y+1,1,w-2,'#975341')
    if(i>1)dot(u,y+1,i<18?'#ffce73':'#e5a957')
   }
   for(const i of [6,14,22]){
    const u=x+k*i
    dot(u,top(u)+2,'#311927',2);dot(u,top(u)+1,'#fff3ad')
   }
  }
  // A faded ivory stripe curls off the hull at both stems.
  for(let x=219;x<=493;x++){
   if(x>321&&x<377||x>429&&x<437||x>259&&x<263)continue
   const y=rim(x)-15
   dot(x,y,'#de8b50');dot(x,y-1,'#efbf7c')
  }
  // Wet sedge blades grow at either end and collect under the thwarts.
  for(const [x,y,h] of [[189,540,13],[202,544,11],[218,544,10],[226,545,6],[249,540,5],
   [289,535,8],[298,533,12],[376,517,6],[385,517,9],[428,512,12],[442,510,9],
   [454,505,4],[487,504,7]]){
   oval(x-3,y,10,2,'#39202ba0')
   for(let i=0;i<9;i++){
    const n=x+i*19,a=x+round(noise(n)*16)-8
    const u=a+round(noise(n+3)*h*2-h),v=y-round(h*(.28+.7*noise(n+41)))
    line(a,y,u,v,'#414329',2)
    line(a,y-2,u,v-1,i%3?'#868328':'#646428')
    if(i%2===0)line((a+u)*.5,(y+v)*.5-1,u,v-1,'#d6c644')
   }
  }
 }
 function paint(g,shaded){
  bank(g,shaded)
  canoe(g)
 }
 // Once the key is out, three little claw marks remain where the dog
 // has scraped the damp ground. Leave the key and its lift to FarShore.
 function scrape(g){
  const {oval,dot,line}=SceneRaster.pens(g)
  const dark='#331323a8',light='#ffecb362'
  oval(502,522,13,4,'#53213459')
  oval(500,521,10,3,dark)
  for(const x of [494,499,504]){
   line(x,523,x+4,526,dark,2)
   line(x+1,523,x+5,526,light)
   dot(x+4,528,dark,4);dot(x+5,527,light,3)
  }
 }
 function animate(g,s,t,night,dawn){
  g.save()
  const {dot,line}=SceneRaster.pens(g)
  const air=ValleyDay.at(s),rain=s.rain||0
  const blue=night?1:min(1,max(0,(s.minute-1064)/46,(373-s.minute)/48))
  if(s.discover?.sunKey){
   g.globalAlpha=1-.64*blue
   scrape(g)
  }
  // The long seedheads bend above the shorter, sheltered growth.
  g.globalAlpha=1-blue
  for(const [x,y,dx,h] of [[191,537,-10,12],[197,538,-3,19],[219,543,9,12],
   [291,531,-8,12],[294,531,3,15],[429,510,8,14],[440,508,6,16]]){
   const sway=s.calm?0:round((air.wind*3+rain)*sin(t*1.7+x*.06))
   const u=x+dx+sway
   line(x,y,u,y-h,'#3f3924',2)
   line(x,y-2,u,y-h,'#94a02e')
   line(u,y-h,u+round(dx*.36),y-h-2,'#eac846')
  }
  if(s.calm||blue===1||rain>=.8){g.restore();return}
  for(const [x,y] of spots){
   const a=t*(.8+air.wind*.4)+x*.017+y*.089,b=.66*sin(a)+.34*cos(a*2.7)
   if(b<=0)continue
   g.globalAlpha=b*(1-rain)*(1-blue)*.57
   dot(x,y,'#ffbc69',14);dot(x-3,y+1,'#ffc576',15)
   dot(x+2,y-1,'#ffda8a',8);dot(x-5,y+2,'#ffa558',9)
  }
  g.restore()
 }
 return {paint,animate,top,shore,aperture,sunAt}
})()
