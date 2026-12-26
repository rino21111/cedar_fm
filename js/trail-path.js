/* The trail is a single 1920-wide surface. Keep the light patches tied
   to the path while the outlet and the large trunks pass at other speeds. */
window.TrailPath=(()=>{
 'use strict'
 const {round,min,max,sin,cos,abs}=Math
 const lights=[]
 const earth=['#422537','#582b35','#713537','#904436','#a75235','#b86135','#c87038','#d87d3e','#e88c42','#f89d4c','#ffb756','#ffd773','#ffeea3']
 const ink='#251a29'
 function soil(g,rand,even){
  const {box,line}=SceneRaster.pens(g)
  const light=SceneRaster.dapple(rand)
  const rows=[]
  if(!even)lights.length=0
  // A gentle bend in the high, packed strip. The overhanging trees on
  // both sides cast long shadows across it toward the lower left.
  for(let y=416;y<676;y+=2){
   const row=new Uint8Array(960)
   rows.push(row)
   let first=0
   for(let x=0;x<1920;x+=2){
    const bend=y-533+12*sin(x*.0084-1)+7*sin(x*.0041)
    const u=x+(y-512)*1.88
    const crown=light(u/111+8,y/65-3)*.8+light(u/57,y/37)*.4
    const leaves=light((x+y*.6)/28,y/8)*.79+light(u/16,y/6)*.52+light(x/7,y/4)*.17
    // Unequal openings in the canopy. A branch crosses the broadest
    // opening just to the right of the seat.
    const gap=.06*cos(x*.042)+.09*sin(u*.018)-.13+
     .33*max(0,1-abs(u-123)/130)+.32*max(0,1-abs(u-662)/123)+
     .07*max(0,1-abs(u-918)/65)+.45*max(0,1-abs(u-1197)/208)-
     .17*max(0,1-abs(u-1016)/121)+
     .4*max(0,1-abs(u-1844)/116)-.25*max(0,1-abs(u-1163+(y-527)*1.4)/36)
    const center=max(0,1-abs(bend)/111)
    const edge=max(0,abs(bend)-62)/45
    const sun=crown+gap+leaves-.26-.24*edge
    const level=4.1+center*1.75-edge*2.4+1.8*crown+leaves*.51+
     (sun>.14?5.5:sun>.015?4.5:sun>-.055?2.7:sun>-.24?1:0)
    // Under cloud the packed strip is only a little paler than its edges.
    const tone=even?round(max(0,3.4+center*.9-edge*1.9+.5*crown+leaves*.3)):min(12,max(0,round(level)))
    if(!even&&tone>=8&&tone<12&&y>=464&&y<=585&&(x*17+y*37)%258===0)lights.push([x,y])
    row[x/2]=tone
    if(x&&tone!==row[x/2-1]){
     box(first,y,x-first,2,earth[row[x/2-1]]);first=x
    }
   }
   box(first,y,1920-first,2,earth[row[959]])
  }
  // Narrow foot scuffs in the middle. Gravel collects at the two edges.
  for(let i=0;i<4740;i++){
   const x=round(rand()*1918),y=round(427+rand()*224)
   const z=rows[(y-416)>>1][x>>1]
   const edge=abs(y-537+12*sin(x*.0084-1))>71
   if(!edge&&rand()<.59)continue
   const w=round(3+rand()*(edge?7:16))
   if(edge&&rand()<.24){
    box(x-1,y+1,w+3,2,'#2a172a87')
    box(x,y-1,w,3,earth[max(0,z-2)])
    box(x+1,y-2,w-2,2,earth[min(12,z+1)])
    box(x+1,y-2,w*.42,1,'#ffda8c88')
   }else{
    const a=earth[max(0,min(12,z+(i%2?1:-1)))]
    box(x,y,w,i%4?1:2,a)
    if(i%3===0)box(x+w+2,y-1,w*.5,1,a)
   }
  }
  // Stray pairs of pine needles, with a few flat grey stones under
  // small washes of light. Leave the clearing free for the deer.
  for(let i=0;i<147;i++){
   const x=rand()*1920,y=(i%2?443:613)+rand()*34
   const dx=5+round(rand()*12),dy=round(6*rand()-3)
   line(x,y,x+dx,y+dy,'#572835')
   line(x+1,y-1,x+dx,y+dy-1,i%3?'#e09a46':'#93533b')
   line(x,y,x+dx*.76,y+dy+3,'#8e482a')
  }
  for(const [x,y,w] of [[84,515,10],[289,464,13],[588,605,8],[684,612,16],[697,613,6],[781,454,11],[1058,594,10],[1073,596,6],[1207,459,7],[1352,601,13],[1637,487,11],[1840,550,8]]){
   box(x-4,y,w+9,2,'#4a23328f')
   box(x,y-3,w,4,'#623d43');box(x+1,y-4,w-4,4,'#a2705a')
   box(x+3,y-5,w-6,1,'#d2a26e');box(x+1,y-4,w-5,1,'#efbc83')
  }
 }
 function rail(g,rand){
  const {box:r,line,oval}=SceneRaster.pens(g)
  // A missing pair of rails at the outlook. End the other spans where
  // they run into the big cedars, and let the birch stand in the gap.
  for(const [a,b,posts] of [[0,102,[58]],[299,840,[364,540,749]],[1102,1380,[1132,1266]],[1428,1641,[1482,1614]],[1768,1920,[1866]]]){
   for(const j of [0,1]){
    let y=j?374:341
    for(let x=a;x<b;x++){
     const v=y+round(1.4*sin(x*.025+j)+.7*cos(x*.053))
     const shade=sin(x*.038)+cos(x*.053)<-.24
     r(x,v-5,1,11,ink)
     r(x,v-4,1,8,shade?'#4e2b31':'#804334')
     r(x,v-4,1,3,shade?'#996644':'#df9550')
     r(x,v-4,1,1,shade?'#bb8757':'#ffe396')
     if(x%47<24)r(x,v+2,1,1,'#321e2a88')
    }
   }
   for(const x of posts){
    const top=319+round(6*rand())
    r(x-10,top,20,99,ink);r(x-8,top+1,16,97,'#50302f')
    r(x+1,top+2,6,90,'#965335');r(x+5,top+4,2,68,'#b47140')
    r(x-6,top+4,2,51,'#6c3f34')
    r(x-9,top,18,5,'#c68044');r(x-8,top-1,15,3,'#f4c06a')
    r(x-5,top,11,1,'#a4502b');r(x-10,top+3,7,1,'#fff19c')
    for(const y of [342,375]){
     oval(x,y,3,3,ink);r(x-1,y-1,3,2,'#8f7158');r(x-1,y-2,2,1,'#eed693')
    }
    line(x-2,top+7,x-4,top+15,ink);line(x-4,top+15,x-3,top+22,ink)
   }
  }
 }
 function verge(g,rand){
  const {box:r,line,oval}=SceneRaster.pens(g)
  // Moss on the bank, broken by the clearing at the seat.
  for(let x=0;x<1920;x+=3){
   const wood=x>90&&x<308||x>1375&&x<1430||x>1630&&x<1780
   const y=round(405+4*sin(x*.067)+4*cos(x*.014)+rand()*3+(wood?5:0))
   const edge=round(441+4*sin(x*.014)+5*cos(x*.025)+rand()*5)
   if(!wood)r(x,y,3,421-y,'#173932')
   r(x,415,3,edge-415,'#35302a')
   r(x,y+5,3,edge-y-13,'#304929')
   r(x,y+3,3,4,'#616d30')
   if(x%4)r(x,y,3,5,'#91a338')
   r(x,edge-6,4,6,'#472a29')
  }
  for(let i=0;i<212;i++){
   const x=round(rand()*1920),sun=cos(x*.047)+sin(x*.013)
   const y=round(412+4*sin(x*.067)+rand()*13)
   const w=round(10+rand()*17),h=round(4+rand()*7)
   oval(x,y,w,h,'#143332')
   oval(x-1,y-4,w-3,h-1,sun<-.35?'#20432a':'#46601f')
   oval(x+2,y-6,w-8,h-3,sun<-.35?'#335830':'#809328')
   r(x+2,y-h-3,w*.53,2,sun<-.35?'#709332':'#ccca4a')
   if(i%3===0)r(x+2,y-h-4,4,1,'#ffdb64')
  }
  for(let i=0;i<293;i++){
   const x=round(rand()*1920)
   const y=round(422+13*rand()+3*sin(x*.014))
   const shade=sin(x*.033)+cos(x*.015)<.21
   const c=shade?['#172d2d','#264524','#41651a','#7a8d2b']:['#20342a','#576e1b','#95aa21','#e9d443']
   const mound=rand()>.68
   if(mound){
    oval(x,y,13,5,c[0]);oval(x+2,y-2,9,4,c[1])
    r(x+3,y-6,6,2,c[2]);r(x+5,y-7,4,1,c[3])
   }else{
    const v=y+round(rand()*11-4)
    r(x,v,4+rand()*13,3,c[0]);r(x+4,v-1,4+rand()*5,1,c[2])
   }
   for(let j=-1;j<=1;j++){
    const dx=j*(3+5*rand()),dy=4+rand()*9
    line(x,y,x+dx,y-dy,c[1],2)
    line(x+1,y-2,x+1+dx,y-dy,c[2])
    r(x+dx,y-dy,2,2,c[3])
   }
  }
 }
 function bench(g){
  const {box:r,line,oval}=SceneRaster.pens(g)
  // The sampler rests on the left shoulder at (876,372). The player's
  // hips are at y422 with their boots on y457, below the back rail.
  oval(946,447,151,9,'#3415296b')
  oval(969,442,120,8,'#281c3091')
  for(const x of [866,1065]){
   oval(x,451,26,4,'#251521a8')
   r(x-12,371,27,81,ink)
   r(x-10,372,17,77,'#61312c');r(x+7,372,6,76,'#8c5035')
   r(x+9,385,3,51,'#c37641');r(x-7,391,3,57,'#734032')
   r(x-10,427,23,12,'#301d29');r(x-12,449,28,3,'#291622')
   line(x+3,440,x+2,446,'#231622')
   r(x+15,449,7,3,'#67332a');r(x+17,448,4,2,'#bc8256')
  }
  function plank(y,depth,face,top){
   r(840,y+1,252,face,ink)
   for(let j=0;j<depth;j++){
    const k=round((depth-j)*1.31)
    r(840+k,y-depth+j,252-2*k,1,ink)
    if(j>0)r(842+k,y-depth+j,248-2*k,1,top?'#db9045':'#b56832')
   }
   r(842,y,248,face-1,'#733227')
   r(842,y,248,3,'#b46531')
   r(842,y+face-4,248,3,'#532928')
   r(843,y-1,246,2,'#ffc874')
   for(const [x,w] of [[848,44],[909,71],[1004,11],[1041,27]])r(x,y-1,w,1,'#ffe49d')
   r(859,y-4,212,1,'#6e372e');r(912,y-3,64,1,'#eea451')
   r(961,y-3,83,2,'#ffc065')
   if(!top)r(880,y-7,171,2,'#5d2a23')
   r(873,y+5,76,1,'#4f2427')
   r(1004,y+4,55,1,'#9b4c29')
   r(926,y+6,37,1,'#ad552a')
   r(982,y+face-5,46,1,'#542426')
   for(const x of [867,1065]){
    oval(x,y+6,4,4,'#341e23');oval(x,y+5,3,3,'#42383e')
    r(x-1,y+3,3,2,'#bba990');r(x-1,y+3,2,1,'#fff5b2')
   }
   line(1086,y+4,1078,y+7,'#47232a')
   line(1078,y+7,1074,y+7,'#47232a')
  }
  plank(373,9,16,true)
  plank(423,13,12,false)
  // A little tree carved by an earlier hiker, between the knots.
  for(let j=0;j<3;j++){
   const y=377+j*2,w=2+j
   r(1017-w,y+1,2*w+1,1,'#bf7440')
   r(1017-w,y,2*w+1,1,'#431b21')
  }
  r(1017,375,1,10,'#462121');r(1018,383,1,2,'#d28c4b')
  for(const [x,y] of [[880,382],[965,379],[994,427],[1048,381]]){
   oval(x,y+1,5,1,'#995334');oval(x,y,4,1,'#552226')
   r(x-14,y-1,11,1,'#652322');r(x+4,y-1,8,1,'#612927')
  }
 }
 // A small bank of decomposed needles and granite at the walking edge.
 // Leave bare earth in the dips where the fly agarics come up after rain.
 function bank(g,rand){
  const {box,line,oval}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const lip=x=>round(653+sin(x*.011)*6+sin(x*.041)*4+sin(x*.13)*1.6+sin(x*.38)-max(0,197-min(x,1920-x))*.17)
  for(let x=0;x<1920;x++){
   const y=lip(x),d=round(8+sin(x*.046)*6)
   box(x,y,1,720-y,'#3b2531')
   box(x,y+3+d,1,60,'#2f222c')
   box(x,y+12+d*1.25,1,80,'#201c2c')
  }
  for(let i=0;i<640;i++){
   const x=rand()*1920,y=lip(x)+rand()*31-4
   const l=4+rand()*12,k=y+rand()*6-3
   line(x,y+2,x+l,k+2,'#201625')
   line(x,y,x+l,k,i%4?'#653032':'#904531')
   if(i%6===1)line(x+2,y+1,x+l-6,k+3,'#c17a3f')
  }
  // Chipped faces and a folded rim of moss on the upper edge.
  for(const [x,y,w,h] of [[-23,660,130,50],[90,655,99,39],[185,690,144,45],[291,667,91,28],[475,678,104,40],
   [602,716,80,45],[655,696,94,47],[727,716,83,33],[827,686,108,23],[992,691,53,21],[1019,703,116,40],
   [1178,693,122,37],[1266,669,73,22],[1331,702,108,32],[1494,672,65,34],[1633,674,99,29],[1712,701,124,56],[1824,677,116,55]]){
   const a=shape(x,y,w/88,h/42)
   a('#111926',-10,8,4,-22,21,-25,33,-38,72,-37,98,-15,93,-11,107,5,55,24,0,19)
   a('#3f3541',-4,8,7,-19,43,-28,58,-32,90,-16,76,-9,69,7,30,9)
   a('#685354',0,4,16,-15,32,-14,47,-24,35,-5,23,-2,13,8)
   a('#554447',43,-6,68,-27,80,-24,69,-17,66,-10,54,-11)
   a('#b38559',7,-8,20,-21,40,-25,31,-17,16,-14)
   a('#212533',7,-23,20,-32,34,-42,67,-40,98,-22,87,-20,96,-13,75,-15,73,-22,53,-17,39,-20,21,-16)
   a('#46532f',7,-22,19,-32,35,-41,68,-38,95,-23,84,-23,93,-18,78,-18,69,-27,56,-21,37,-25,26,-21)
   a('#788537',9,-25,23,-34,40,-41,64,-37,84,-26,69,-29,61,-26,41,-30,25,-26)
   if(rand()>.4)a('#abac39',16,-29,33,-39,47,-39,40,-35,51,-33,28,-31)
   for(let i=0;i<17;i++){
    const u=rand()*.83+.04
    box(x+w*u,y-h*(.67+.31*sin(u*3))+rand()*6,rand()*6+1,rand()*4+1,i%3?'#495d36':'#93a146')
   }
  }
  for(let i=0;i<146;i++){
   const x=rand()*1920,y=lip(x)+rand()*77+5
   const wind=rand()*17-9
   for(let j=-2;j<=2;j++){
    const u=x+j*6+rand()*8-4+wind,k=y-3-rand()*15
    line(x,y,u,k,'#142c34',4)
    line(x,y,u,k,j>0?'#2a553c':'#3c683b',2)
    line((x+u)/2,(y+k)/2,u,k,i%3?'#5c8738':'#9fae37')
   }
  }
  // A few yellow woodland violets, brighter at the two trailheads.
  for(const [x,y] of [[198,644],[220,635],[234,657],[277,638],[587,674],[773,697],[1129,695],[1680,660],[1714,630],[1749,642],[1760,625]]){
   line(x-2,y+41,x,y,'#102c30',3)
   line(x-1,y+41,x,y,'#7b9b32')
   for(const dir of [-1,1]){
    oval(x+dir*5,y-2,5,4,'#d48420')
    oval(x+dir*6,y-3,4,3,'#ffd644')
    box(x+dir*6-2,y-5,4,1,'#fffba3')
    oval(x+dir*3,y+3,3,3,'#ffbd27')
    oval(x+dir*6,y+16+dir*3,7,4,'#4e8432')
    line(x,y+19,x+dir*11,y+15+dir*3,'#b3bb34')
   }
   oval(x,y,3,2,'#c25021');box(x-1,y-2,2,1,'#ffe85a')
  }
 }
 function paint(g,even){
  let seed=30214
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  g.save();g.imageSmoothingEnabled=false
  soil(g,rand,even)
  rail(g,rand)
  verge(g,rand)
  bench(g)
  bank(g,rand)
  g.restore()
 }
 function animate(g,s,t,night,dawn){
  if(night||s.calm||s.rain>.85)return
  const strength=(1-(s.rain||0))*(dawn ? .38 : .68)
  g.save();g.fillStyle='#ffe58d'
  for(const [x,y] of lights){
   const a=sin(t*.93+x*.017+y*.014)+.37*sin(t*1.8-x*.044)
   if(a<.25)continue
   g.globalAlpha=strength*(a-.25)*.45
   const u=x+round(a*4)
   g.fillRect(u,y,12,2);g.fillRect(u-5,y+2,9,2)
   g.fillRect(u+5,y-1,6,1)
  }
  g.restore()
 }
 return {paint,animate}
})()
