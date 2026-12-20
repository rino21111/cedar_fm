/* The launch from inside the slip. Everything beyond the moorings is
   painted in display pixels. Keep the lake on the far side of the boat
   and let the near boards and the framing posts cut off its reflection. */
window.BoathouseBay=(()=>{
 'use strict'
 const {sin,cos,round,floor,min,max,abs}=Math
 const aperture=new Path2D('M294 132L340 86H1085L1130 132V473H294Z')
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 // The same notch and relay mast seen from the end of the pier. This
 // sightline runs between the two points of land, just inside the bay.
 function lake(){
  const g=layer(1280,400)
  const {box,dot,noise}=SceneRaster.pens(g)
  const {wash}=RidgeArt(g,160)
  box(0,0,1280,165,wash(0,84,'#1c7cd9','#8cd4ff'))
  beachHills(g)
  const water=g.createLinearGradient(0,160,0,395)
  for(const [p,k] of [[0,'#206dbe'],[.17,'#378fce'],[.49,'#107ebc'],[.73,'#066c95'],[.96,'#078d9c'],[1,'#075773']])water.addColorStop(p,k)
  box(0,160,1280,240,water)
  // Bring a few more crowns into view through the narrow opening.
  LakePines.paint(g)
  for(const side of [1,-1]){
   g.save()
   g.beginPath();g.rect(side>0?0:870,0,410,176);g.clip()
   g.translate(79*side,0)
   LakePines.paint(g)
   g.restore()
  }
  const sun=g.createLinearGradient(200,0,1090,0)
  for(const [p,k] of [[0,'#00204068'],[.35,'#08326918'],[.61,'#83cfff68'],[.82,'#08609911'],[1,'#03254063']])sun.addColorStop(p,k)
  box(0,167,1280,236,sun)
  // Invert the two actual headlands and the brighter cloud runs, in
  // longer broken strips at the waterline, then shorter ones below.
  const shore=layer(1280,167)
  shore.drawImage(g.canvas,0,0)
  for(let i=0;i<132;i++){
   const y=166+i
   const dx=round((noise(i)-.5)*(4+.26*i))
   g.globalAlpha=(.21+.58*noise(117+i))*(1-i/132)
   for(const x of [60,901]){
    const w=round(315+noise(9+i)*24-i*.24)
    g.drawImage(shore.canvas,x,165-i,w,1,x+dx,y,w,1)
   }
   g.globalAlpha*=.35
   g.drawImage(shore.canvas,395,161-i,485,1,395-dx,y,485,1)
  }
  g.globalAlpha=1
  for(let i=0;i<940;i++){
   const y=167+228*noise(i)**1.7,x=155+noise(1356+i)*920
   const w=(5+noise(i+91)*40)*(y/310)
   const k=i%3?'#c3f4ff38':'#05366d36'
   box(x,y,w,i%5||y<227?1:2,k)
   if(i%3===0)dot(x+w*.4,y-2,k,w*.32)
  }
  for(let i=0;i<143;i++){
   const z=noise(i+133)**2,x=730+(noise(i)-.5)*(110+230*z),y=161+z*176
   dot(x,y,i%4?'#fffde5c4':'#ebfaff80',4+noise(i+42)*16)
   if(i%6===0)dot(x+8,y-2,'#e3ffffc0',10)
  }
  return g.canvas
 }

 // Build a broadside of the varnished launch, including the transparent
 // glass, at its final size. Hull sections follow a common sheer line.
 function boat(){
  const g=layer(772,175)
  g.translate(-315,-290)
  const {box,dot,line,oval,noise}=SceneRaster.pens(g)
  const ink='#281924',shadow='#481d1c',trim='#ffe9af',chrome='#b8d9e0',steel='#496677'
  const shape=SceneRaster.shape(g)(0,0)
  function rod(x,y,u,v){
   line(x,y+2,u,v+2,ink,2);line(x,y,u,v,steel,2);line(x,y,u,v,trim)
  }
  // Far gunwale, shaded cockpit and transom.
  shape(ink,405,399,462,352,811,343,946,347,1056,363,1064,370,456,427)
  shape('#8f3f23',413,396,463,354,814,344,953,350,1055,365,881,375,545,402)
  rod(463,352,812,343)
  shape(shadow,438,390,476,357,816,349,863,374,466,399)
  line(469,365,834,355,'#ad5229',3)
  for(let x=598;x<739;x+=33){
   oval(x,361,4,4,trim);oval(x,361,3,3,steel);dot(x-1,359,chrome,2)
  }
  shape('#251820',397,422,410,390,448,367,467,354,477,355,414,426)
  shape('#a34724',401,418,409,396,467,355,477,355,412,420)
  rod(407,396,463,352)
  for(let i=0;i<4;i++)line(411+i*7,399,464+i*5,358,'#f28b3f')
  // Ribbed cream leather, with welt piping around the rolled top.
  function seat(x,y,width,tilt){
   for(let i=0;i<width;i++){
    const r=min(i,width-i-1,14)
    const top=y+round(14-Math.sqrt(196-(14-r)**2)+tilt*(1-i/width))
    const n=(i+3)%15
    box(x+i,top,1,39,ink)
    box(x+i,top+1,1,35,n===1?'#90411e':r<4||!n?'#c67732':n<4?'#ffda84':'#edaa55')
    box(x+i,top+1,1,3,trim)
    if(n>1&&r>6)box(x+i,top+4,1,5,n>4?'#ffd67a':'#fff4c2')
    box(x+i,top+18,1,5,'#e893322a')
    box(x+i,top+23,1,13,'#803a1e70')
    if(n===3)box(x+i,top+4,1,18,'#ffe49a')
    // Round each pleat toward the light, then fall away into the seam.
    if(n===12||n===13||n===14)box(x+i,top+4,1,27,n===14?'#8a381f6b':'#a44c1f3c')
    if(n>=3&&n<=7){
     box(x+i,top+3,1,8-round(abs(n-5)*.8),'#fff9c2ac')
     box(x+i,top+10,1,15,'#ffdf874d')
    }
    if(n>1)box(x+i,top+21,1,13,'#84321f38')
    if(n>=3&&n<=7)dot(x+i,top+23,'#ffd676a8')
    if(i>width-13)box(x+i,top+2,1,34,'#90451d63')
   }
  }
  seat(476,349,134,6);seat(631,335,51,3)
  // Three spokes and a laminated wood steering wheel seen on edge.
  function wheel(a){
   return [round(752+14*cos(a)-12*sin(a)),round(349+21*sin(a))]
  }
  for(const a of [.3,2.3,4.55])rod(752,349,...wheel(a))
  for(let i=0;i<126;i++){
   const [x,y]=wheel(i*.05)
   box(x-2,y-2,5,5,ink)
  }
  for(let i=0;i<126;i++){
   const [x,y]=wheel(i*.05)
   box(x-1,y-1,3,3,i<64?'#9e471c':'#fa942d')
   if(i>70)dot(x,y-1,'#ffe68e')
  }
  oval(752,349,4,4,ink);oval(752,348,3,3,chrome)
  shape('#d97726',780,370,842,345,940,349,1055,365,805,382)
  for(let i=0;i<7;i++)rod(830+6*i,346+4*i,930+18*i,349+3*i)
  shape('#ee8b30',839,369,859,347,940,350,1032,363)
  for(let i=0;i<6;i++)line(847+i*7,352+3*i,938+i*14,352+2*i,i%2?'#ffca5a':'#af5122')
  // Two angled panes. The chrome stanchions share the same rake above
  // and below the horizon, and the wheel remains visible through them.
  shape('#4a91bc72',719,345,757,309,783,300,796,300,845,353,814,369,759,370,789,314,751,327)
  shape('#a0e9fb49',791,313,799,309,841,354,828,361,787,337)
  shape('#eefaff87',779,344,784,337,804,368,795,368)
  shape('#fff9c085',808,322,821,338,824,350,809,332)
  for(const v of [[717,346,754,310],[754,310,774,302],[774,302,793,299],[793,299,800,304],[800,304,846,353],[800,304,798,315],[798,315,760,369],[766,364,787,370],[844,354,815,367],[815,367,778,370]])rod(...v)
  shape('#e3faf949',722,344,754,310,789,301,793,306,753,322)
  rod(718,347,764,368)
  rod(765,366,778,330)
  // Inlaid strakes, copper-fastened rub rail and cream boot top.
  for(let x=400;x<=1060;x++){
   const z=(x-400)/660
   const top=round(395-23*z-15*z*z+max(0,424-x)*1.27+max(0,x-1022)*.27)
   const bottom=round(min(458-6*z*z,452-(x-975)*.96))
   const h=bottom-top
   const slant=x+top*.91
   if(h<1)continue
   box(x,top,1,h,ink)
   if(h<5)continue
   const toppaint=round(h*.69)
   const gleam=(a,b)=>slant>=a&&slant<b
   for(let j=0;j<5;j++){
    const y=round(top+toppaint*j/5),end=round(top+toppaint*(j+1)/5)
    const s=x+y*1.31+sin(.47*y)*3
    const lit=s>993&&s<1048||s>1072&&s<1096||s>1428&&s<1489
    box(x,y,1,end-y,['#64211b','#72291a','#933b1b','#853216','#a6481c'][j])
    if(lit)box(x,y,1,end-y,j>1?'#ff8e2966':'#e9792b51')
    dot(x,y,'#461919d9')
    if(noise(floor(x/33)+j*53)>.47)dot(x,y+1,'#f6a04966')
    if(lit&&j>0&&sin(y*.77+x*.063)+sin(.163*x+.46*y)>1.11)dot(x,y+3,'#ffd972a8')
    if(lit&&s>1440&&s<1469&&j>0)box(x,y+2,1,end-y-3,'#ffb43051')
    // Long patches of sky cross several planks. Small breaks follow
    // the grain, with a cool reflected stripe at the turn of the hull.
    const q=x+y*1.5+3*sin(.58*y)
    if(x<464||x>983)box(x,y+1,1,end-y-1,'#3219303b')
    if(j===0)box(x,y+1,1,end-y-1,'#2c172b65')
    if(j===4)box(x,y+1,1,end-y-2,'#fa752034')
    if((q>1088&&q<1142)||(q>1470&&q<1532)){
     const shine=sin(q*.17+y*.65)
     box(x,y+1,1,end-y-1,'#ff8a244f')
     if(shine>.37)box(x,y+2,1,2,'#ffb42b9b')
     if(shine>.76)dot(x,y+2,'#ffe482c2')
    }else if(q>1270&&q<1336)box(x,y+1,1,end-y-2,'#4a11232f')
    if(j>1&&sin(x*.084+y*1.23)+sin(.3*x+.4*y)>1.63)dot(x,y+4,'#ffae4455')
    if(j===4&&x%69===17)dot(x,y+3,'#ffbd6797',2)
    if(noise(floor(x/18)+j*61)>.67)dot(x,y+5,lit?'#ffd15c9a':'#4e201953')
   }
   const b=top+toppaint
   box(x,b,1,h-toppaint,'#d2aa73')
   box(x,b,1,round(h*.11),'#a11d16')
   dot(x,b,trim);dot(x,b+round(h*.11),'#ffedb1')
   box(x,bottom-4,1,4,'#734836')
   box(x,bottom-2,1,2,ink)
   if(x>771&&x<886)dot(x,bottom-6,'#fed283')
   box(x,bottom-7,1,3,'#41253443')
   if(x>518&&x<549||x>885&&x<949)box(x,b+round(h*.11)+1,1,round(h*.075),'#ffe299')
   dot(x,b+round(h*.11)+1,'#f9d9a1')
   if(x>680&&x<793||x>955)box(x,b+round(h*.11)+1,1,round(h*.078),'#59423c4c')
   box(x,top,1,7,ink);box(x,top+1,1,3,gleam(895,946)||gleam(1285,1330)?'#fffae6':chrome)
   if(x%27===0)dot(x,top+1,steel,2)
   dot(x,top+4,steel)
   if(x%27<2)dot(x,top+3,'#294049')
   else dot(x,top+1,trim)
   if(x>891&&x<948)dot(x,top+6,'#ff9f32')
  }
  rod(402,416,421,395);rod(975,450,1057,369)
  // Outboard, mounting bracket, lower leg and blue enamel cowling.
  shape(ink,350,373,409,372,397,404,388,412,385,449,390,454,347,454,356,441,359,402)
  shape(steel,357,381,394,382,383,407,381,450,356,451,364,434,364,410)
  box(372,403,8,47,'#243040');box(362,408,3,27,chrome)
  for(const y of [403,424,442,449]){
   box(353,y,34,5,ink);box(356,y+1,23,2,steel);dot(356,y+1,chrome,9)
  }
  shape(ink,337,379,340,347,346,337,358,331,375,329,403,330,418,335,425,344,428,374,420,383,345,386)
  shape('#243754',340,375,343,347,349,338,365,332,401,332,416,336,422,345,425,373,417,381,345,382)
  shape('#345883',345,364,347,346,356,337,384,335,410,337,419,346,419,360)
  shape('#abcdd2',346,342,352,336,369,331,400,332,417,337,421,345,408,340,392,338,361,338)
  line(354,336,394,332,trim,2)
  // The stamped cowl tapers to a polished front corner. Sky on the
  // top rolls into blue enamel, with brass reflected on the lower lip.
  shape('#18253e',407,337,418,338,424,351,424,372,418,379,405,382,411,359)
  shape('#5384a1',345,347,354,338,393,338,410,341,407,345,372,344,356,348)
  shape('#26425e',372,358,403,349,409,351,407,364,343,364,344,358)
  shape('#9bb9c3',346,344,352,340,366,339,359,342,350,345,347,357,343,367)
  shape('#dff0ec',353,338,362,334,394,333,404,336,371,336)
  dot(369,334,'#fffbea',28);dot(398,335,'#ffebb0',9)
  line(411,339,417,340,chrome);line(419,343,422,356,steel,2)
  box(343,347,23,14,'#18202f')
  for(let y=348;y<361;y+=3){
   box(344,y,21,1,'#547b98');dot(344,y,chrome,6)
   box(345,y+1,19,1,'#0c1728')
  }
  box(366,348,1,12,'#90b3c3')
  line(375,342,393,342,'#83b9cb');dot(371,342,'#d5eae2',4)
  box(340,364,84,8,ink);box(341,365,82,4,'#df9d43');box(341,365,82,1,trim)
  box(341,375,82,3,steel);box(342,375,28,1,chrome)
  box(341,366,8,3,'#ffe7ac');box(351,366,6,3,'#fff9de')
  box(403,365,19,4,'#713f2b70');box(414,364,4,5,'#1c243d')
  box(344,370,62,2,'#0b182e');dot(385,374,'#accddb',17)
  line(403,376,420,373,'#e9baa1');line(421,354,422,371,steel)
  box(353,380,51,1,'#6d8994');box(357,382,33,2,'#132337')
  box(344,372,5,5,'#e4ceb86b');dot(346,374,'#fff9b0',6)
  shape('#152435',356,386,392,385,384,404,377,427,372,447,366,447,372,402)
  shape('#7395a4',358,387,368,386,373,395,368,420,363,421,366,404)
  dot(358,386,trim,8);box(365,394,2,9,chrome)
  for(const y of [405,426,443,450]){
   dot(356,y-1,trim,5);dot(365,y-1,chrome,7);dot(379,y-1,steel,5)
  }
  for(let i=0;i<3;i++)line(384+i*6,353,389+i*6,347,trim,2)
  shape(ink,378,419,385,391,395,385,411,385,405,421,392,424)
  rod(390,392,402,387);rod(406,386,405,412)
  box(392,399,9,19,steel)
  oval(396,405,4,4,ink);oval(395,404,2,2,trim)
  box(404,394,9,11,ink);dot(405,394,chrome,7)
  rod(387,397,403,388);rod(387,400,387,422)
  box(395,394,7,30,ink);box(397,393,2,24,chrome)
  for(const x of [445,1040,955]){
   const y=x===445?387:x===1040?358:348
   box(x-4,y,8,6,steel);box(x-9,y-2,18,4,ink);dot(x-8,y-2,trim,15)
  }
  return g.canvas
 }

 // The lamp reaches the closest end of the slip. Streaks in the
 // moon path end before the windshield, below the distant source.
 function lights(g,s,v,t){
  const {dot,box,oval,noise}=SceneRaster.pens(g)
  g.save();g.resetTransform();g.clip(aperture)
  for(const x of [312,1105]){
   if(x<400&&s.discover.shedDark)continue
   const r=g.createRadialGradient(x,344,0,x,344,178)
   r.addColorStop(0,'#ff933833');r.addColorStop(1,'#ff853300')
   box(x-178,172,356,302,r)
   for(let i=0;i<19;i++){
    const f=sin(i*1.71+t*2)
    dot(x+3*f+noise(i)*18-9,425+i*2,'#ffad4b67',7+6*f)
   }
  }
  if(s.rain<.6){
   const x=806+round((s.calm?0:((v.viewCenter??480)-480)*.084))
   oval(x,117,9,9,'#ffeebc');oval(x-3,114,8,8,'#172a5f')
   for(let i=0;i<57;i++){
    const y=244+noise(i)*49
    g.globalAlpha=.28+.22*sin(t*2.3+i)
    dot(x+(noise(i+84)-.5)*(38+(y-243)*1.21),y,'#d3eaff',4+12*noise(i+395))
   }
   g.globalAlpha=1
  }
  g.restore()
 }
 // A turn of hemp around the post fitting, a slack span, then a turn
 // on the cleat. Only the boat end of the span follows the swell.
 function warp(g,x,y,bx,by){
  const {box,dot,oval}=SceneRaster.pens(g)
  const side=bx>x?1:-1,d=abs(bx-x)
  const sag=side<0?12:17
  for(let i=0;i<=d;i++){
   const u=i/d
   const a=x+side*i,b=y+u*(by-y)+4*sag*u*(1-u)
   box(a,b-2,1,5,'#35212a')
   box(a,b-1,1,3,i%7<5?'#bf7c3a':'#86522c')
   if(i%7<5)dot(a,b-1,'#ffe08e')
  }
  box(x-6,y-12,12,25,'#26191f')
  box(x-5,y-11,10,23,'#584038')
  box(x-5,y-11,10,1,'#ad7750')
  for(const b of [-8,9]){
   oval(x,y+b,2,2,'#221926');dot(x-1,y+b-1,'#ffd88e',2)
  }
  for(const [a,b] of [[x,y],[bx,by+1]]){
   box(a-4,b-4,9,9,'#241823')
   box(a-8,b-6,17,4,'#372229')
   dot(a-7,b-6,'#f7d696',15)
   for(const j of [-2,1]){
    box(a-6,b+j,13,3,'#7f4122')
    dot(a-5,b+j,'#ffcb65',11)
   }
  }
 }
 let view,hull
 function paint(g,s,v,t,night){
  view??=lake()
  hull??=boat()
  const a=ValleyDay.at(s)
  const {dot,box,oval,noise}=SceneRaster.pens(g)
  const pan=s.calm?0:round(((v.viewCenter??480)-480)*.084)
  const x0=65+pan
  const rain=s.rain||0
  const swell=s.calm?0:(.62+.82*a.wind)*(1-.83*a.still)
  if(s.calm)t=1
  g.save();g.resetTransform()
  g.imageSmoothingEnabled=false
  g.save();g.clip(aperture)
  g.drawImage(view,x0,80)
  if(a.fog){
   const mist=g.createLinearGradient(0,147,0,285)
   mist.addColorStop(0,'#b0e2ff00');mist.addColorStop(.6,'#c4e4fd');mist.addColorStop(1,'#abe7ff00')
   g.globalAlpha=.6*a.fog;box(288,147,848,138,mist);g.globalAlpha=1
  }
  // Broken highlights travel in short runs, with less light under the
  // canopy. The bright water beyond the glass is never painted over it.
  for(let i=0;i<130;i++){
   const x=i<41?x0+680+noise(i)*101:287+noise(i)*843
   const y=246+noise(i+132)*(i<41?57:188)
   const f=max(0,sin(i*1.41+t*(1.5+noise(i+3))))
   g.globalAlpha=f*f*(1-.88*rain)*(1-.66*a.still)
   dot(x+3*sin(t+i),y,'#ecffff',3+noise(i+74)*14)
   if(i%5===0&&f>.71)box(x+4,y-2,1,5,'#fffddb')
  }
  g.globalAlpha=1
  if(rain>.08){
   for(let i=0;i<96*rain;i++){
    const x=292+noise(i)*867,y=252+noise(i+117)*98
    const p=(noise(i+203)+t*1.75)%1
    g.globalAlpha=.53*rain*(1-p)
    dot(x-8*p,y,'#d5f8fc',16*p)
    dot(x-2*p,y-2,'#d5f8fc',6*p)
   }
   g.globalAlpha=1
  }
  const drift=round(swell*(2.6*sin(t*1.08)+1.1*sin(t*1.85+.4)))
  const lift=round(swell*(2.6*sin(t*1.62)+sin(t*2.43+.6)))
  const pitch=swell*(.0048*sin(t*1.62+1.6)+.0022*sin(t*2.43+1.2))
  const heave=x=>lift+round((x-720)*pitch)
  // Sudden darkening where the roof blocks the sky. The still patches
  // on either side of the launch carry the two upright reflections.
  const shade=g.createLinearGradient(0,402,0,473)
  shade.addColorStop(0,'#06203c00');shade.addColorStop(1,'#07162b8f')
  box(288,402,848,72,shade)
  for(const side of [-1,1]){
   const post=side<0?294:1129
   for(let j=0;j<41;j++){
    const u=sin(j*1.83+t*2.8)+.6*cos(j*.34+t*1.9)
    const w=round((.48+u*.24)*j+1)
    box(post-(side>0?w:0),392+j*2,w+1,2,'#1d2236b6')
    dot(post-side*(w-3),393+j*2,j%5?'#c4895260':'#ffd593a1',6)
   }
  }
  // The varnish and boot stripe are compressed into separate fragments
  // beneath the chine. Gaps widen and slide with the passing swells.
  for(let x=342;x<980;x+=38){
   const origin=x<390?455:458-6*((x-400)/660)**2
   const y=round(origin+heave(x))
   for(let j=0;j<473-y;j++){
    const f=sin(j*.86+t*2.1+x*.006)+.63*sin(j*2.8-t*2+x*.022)
    const h=round(9*f*(.24+j*.07))
    const sy=round(origin-291-j*2.36-abs(3*f))
    g.globalAlpha=(.78-.021*j)*(.8+.2*f)
    g.drawImage(hull,x-315,sy,38,1,x+h+drift,y+j,38,1)
    if(j%4===2)dot(x+h+drift,y+j,'#43d7df',19)
   }
  }
  g.globalAlpha=1
  for(const x of [373,650,902]){
   const w=x<400?42:x<800?275:86
   oval(x+drift,(x<400?454:x<800?458:454)+heave(x),w,3,'#032c3f8c')
  }
  // Step the pitch one display pixel at a time to keep chrome, lettering
  // and grain crisp, even while the bow rises ahead of the outboard.
  for(let x=315;x<1087;){
   const y=heave(x)
   let end=x+1
   while(end<1087&&heave(end)===y)end++
   g.drawImage(hull,x-315,0,end-x,175,x+drift,290+y,end-x,175)
   x=end
  }
  // The lower paint disappears beneath short tongues of dark water.
  // Set a few pale crests just below the hull and around the outboard.
  for(let x=343;x<982;x+=5){
   if(x>386&&x<400)continue
   const y=(x<400?454:458-6*((x-400)/660)**2)+heave(x)
   const swell=sin(x*.051+t*1.93)+.72*sin(x*.189-2.3*t)
   const edge=round(y+.78*swell)
   const u=x+drift
   box(u,edge-2,5,3,'#072435ca')
   box(u,edge+1,5,1,'#126976c9')
   if(swell<.4)dot(u,edge,'#4ec8b9a0',5)
   if(swell<-.72)dot(u,edge+1,'#ace3cebe',5)
   if(swell>1)dot(u,edge+3,'#31c1c4af',6)
  }
  for(let j=0;j<54;j++){
   const x=404+noise(j)*548
   const y=458-6*((x-400)/660)**2+heave(x)
   g.globalAlpha=.42+.29*sin(t*2.5+j)
   dot(x+drift+4*sin(t+j),y+sin(x+t*2),'#94e6dc',3+noise(j+173)*13)
  }
  for(const [x,y] of [[373,454],[978,451]]){
   for(let i=0;i<4;i++){
    const phase=(t*.35+i*.25)%1
    g.globalAlpha=(1-phase)*.61
    for(const k of [-1,1]){
     const u=x+drift+k*(12+phase*39)
     dot(u-8,y+heave(x)+phase*10-1,'#83e8f7',11+phase*7)
     dot(u-5,y+heave(x)+phase*10,'#d3fff9',9)
    }
   }
  }
  if(!night){
   g.globalAlpha=max(0,sin(t*1.34))**12*(1-rain)
   const x=798+drift,y=305+heave(798)
   box(x-6,y,13,1,'#fffecd');box(x,y-6,1,13,'#fffecd')
   box(x-1,y-1,3,3,'#fff')
  }
  g.restore()
  warp(g,285,414,445+drift,387+heave(445))
  warp(g,1138,438,1040+drift,358+heave(1040))
  g.restore()
  return (x0+921)*.75
 }
 return {paint,lights}
})()
