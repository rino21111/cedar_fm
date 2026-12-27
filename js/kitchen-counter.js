/* Cedar kitchen. The porch doorway, opening fridge leaves and the
   working coffee corner share the native coordinates of the painting. */
window.KitchenCounter=(()=>{
 'use strict'
 const {round,sin}=Math
 function paint(g,key,s,topOnly=false){
  const night=key==='kitchen-night'
  const c=(day,dusk)=>night?dusk:day
  const ink=c('#311921','#1c1121'),shade=c('#66291c','#40181b'),wood=c('#a64a21','#81301c')
  const light=c('#e77c30','#ce5520'),gold=c('#ffb559','#fc8b36'),cream=c('#fff2bf','#ffcf8a')
  const copper=c('#be5826','#7e3124')
  const metal=c('#ad8064','#855247'),steel=c('#e4c6a5','#e5a267')
  function r(x,y,w,h,col){
   g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
  }
  function line(x,y,a,b,col,n=1){
   const count=Math.max(Math.abs(x-a),Math.abs(y-b))
   for(let j=0;j<=count;j++)r(x+(a-x)*j/count,y+(b-y)*j/count,n,n,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const a=round(w*Math.sqrt(1-j*j/(h+.25)**2))
    r(x-a,y+j,2*a+1,1,col)
   }
  }
  function edge(x,y,w,h,a,b){
   r(x,y,w,1,a);r(x,y,1,h,a);r(x,y+h-1,w,1,b);r(x+w-1,y,1,h,b)
  }
  function bands(x,y,w,h,...colors){
   const gradient=g.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
   return gradient
  }
  function pull(x,y,len,vertical=false){
   g.save();g.translate(x,y)
   if(vertical)g.rotate(Math.PI/2)
   r(0,0,len,6,'#32101cab')
   for(const u of [0,len-5]){
    r(u,0,5,6,ink);r(u+1,1,3,4,metal);r(u+1,1,1,2,cream)
   }
   r(1,-1,len-2,5,ink);r(2,0,len-4,3,metal);r(3,0,len-6,2,steel)
   r(4,0,len-12,1,cream);r(len-6,0,2,1,cream)
   g.restore()
  }
  // One run of glazed tile behind everything on the worktop.
  function backsplash(){
   for(let j=0;j<3;j++){
    for(let x=387+j%2*14;x<1194;x+=29){
     const y=171+14*j
     r(x,y,29,14,c('#b58b6b','#673a38'))
     r(x+1,y+1,28,13,c('#e2c69f','#916658'))
     edge(x+1,y+1,28,13,c('#ffe9c3','#c68e61'),c('#cba681','#70443f'))
     if(j===1&&[517,575,662,894,1126,1184].includes(x)){
      const leaf=c('#4d7459','#493433')
      line(x+10,y+5,x+14,y+9,leaf,2);line(x+17,y+4,x+15,y+7,leaf,2)
      r(x+14,y+2,2,3,wood)
     }
    }
   }
   r(398,171,796,6,'#43141e3f');r(398,207,796,4,'#6b2b285c')
   if(night){
    // Moonlight thins out towards the lamp over the pans.
    const moon=bands(0,170,0,40,'#15336a75','#3163b026')
    r(402,170,430,40,moon)
    for(let i=0;i<24;i++){
     g.globalAlpha=1-(i+1)/25;r(832+i*4,170,4,40,moon)
    }
    g.globalAlpha=1
   }
  }
  // One slab carries on behind the coffee things, toaster, taps and soap.
  function slab(){
   for(const [x,w] of [[1077,117],[401,577]]){
    r(x,211,w,25,bands(x,0,w,0,c('#c28c6c','#83504c'),c('#e8b38d','#b0714e'),c('#f8c798','#895043')))
    r(x,211,w,1,metal)
    r(x,210,w,1,c('#6b5049','#150d16'))
   }
  }
  // Two enamel doors in a rounded shell. SpringPortrait swings a copy of
  // either one, so the closed and open doors are the same drawing.
  function fridge(){
   const [low,mid,high,rim]=c(['#7d7549','#b9a666','#d7c889','#fff0b4'],['#4f382a','#70502e','#8a643d','#c49d6a'])
   for(let y=101;y<337;y++){
    const a=y<103?290:y<106?287:y<109?284:y<114?282:281,w=2*(340-a)+1
    r(a,y,w,1,ink)
    if(y>101&&y<336)r(a+1,y,w-2,1,y<105?mid:low)
   }
   r(399,171,2,166,ink)
   r(290,102,100,1,high);r(338,104,36,1,'#2b161c70')
   r(283,114,1,212,mid);r(397,114,1,212,mid)
   for(const [y,h] of [[105,107],[214,112]]){
    for(let j=0;j<h;j++){
     const e=Math.min(j,h-1-j),d=e===0?4:e===1?2:e<4?1:0
     r(285+d,y+j,111-2*d,1,ink)
     if(e===0)continue
     const q=e===1?4:e<4?2:1
     r(285+q,y+j,111-2*q,1,bands(286,0,109,0,mid,high,c('#ccbe80','#805b36')))
    }
    // Light rolls over the top edge and down the hinge side.
    r(290,y+1,101,1,rim);r(289,y+2,103,2,high)
    r(286,y+5,3,h-10,low);r(289,y+5,1,h-10,steel)
    r(393,y+5,2,h-10,mid);r(391,y+5,1,h-10,c('#fce5a0',y<200?'#c49d6a':'#80869f'))
    r(289,y+h-3,103,2,mid);r(289,y+h-2,103,1,low)
   }
   for(const y of [203,217]){r(394,y,4,7,ink);r(395,y+1,2,5,metal);r(395,y+1,1,2,cream)}
   pull(298,201,32);pull(298,227,32)
   SpringPortrait.print(g,night)
   r(284,327,113,9,shade);r(290,329,100,6,ink);r(292,329,96,1,metal)
   for(let x=299;x<384;x+=5)r(x,331,2,2,c('#82623d','#60412d'))
   // Floor beside the left foot, and the shadow under the plinth.
   c(['#7e381a','#1e0916','#73452c','#b26d47','#b26d47','#b26d47','#a76343','#915038','#6d4d4b','#734b44'],
    ['#331415','#271419','#522725','#4b2838','#4b2838','#4b2838','#4a2737','#3d2234','#422333','#3f2030'])
    .forEach((color,i)=>r(279,328+i,2,1,color))
   r(281,337,121,1,c('#4c2624','#1d0f1d'))
  }
  if(topOnly==='fridge')return fridge()
  if(topOnly)return stove()
  window.HouseEnds?.paint(g,night)
  // Narrow cedar boards continue through from the bedroom. The round
  // pools of light belong to the sconces, not to individual boards.
  g.save()
  g.clip(new Path2D(`M90 34H1194V172H903V54H402V171H400V114H398V109H396V106H393V103H390V101H290V103H287V106H284V109H282V114H281V328H222V78H101V328H90Z`),'evenodd')
  const wall=bands(0,34,0,228,c('#592629','#341925'),c('#90462b','#612319'),c('#803720','#612118'))
  r(90,34,1104,295,wall)
  for(const x of [74,1207]){
   const halo=g.createRadialGradient(x,108,2,x,108,137)
   halo.addColorStop(0,c('#ff8508b8','#ff6b0fd6'));halo.addColorStop(1,'#ff800000')
   r(x-136,34,272,225,halo)
  }
  for(let x=90;x<1194;x+=20){
   r(x,34,20,295,['#36112217','#ee842218','#41152621','#ffb5500a'][(x-90)/20%4])
   r(x,34,1,295,'#24101cab');r(x+1,34,1,295,'#ffce7140')
   const y=38+x%67
   r(x+5,y,1,23,'#5016294e');r(x+14,y+27,1,40,'#ffca6627')
   if(x%80===30){
    r(x+9,y,2,9,'#3110266e');r(x+8,y+2,4,5,'#31102653')
    r(x+7,y+3,1,6,'#ffb55036')
   }
  }
  r(90,34,1104,5,'#180d1c65')
  for(const y of [106,151])r(913,y,165,6,'#230b214c')
  g.restore()
  // The lead rack: a short cedar board with three brass pegs.
  r(224,163,46,3,'#2b101c70')
  r(222,144,49,19,ink);r(223,145,47,17,wood)
  r(223,145,47,1,gold);r(223,146,47,1,light);r(223,160,47,2,shade)
  r(227,155,13,1,'#51192373');r(251,151,11,1,'#51192373')
  const peg=x=>{
   r(x-3,149,7,8,'#4a171f8c');r(x-3,148,6,7,ink)
   r(x-2,149,4,5,metal);r(x-2,149,3,2,steel);r(x-2,149,1,1,cream)
  }
  // The lead hangs folded in a loop, its clip below.
  const web=SceneRaster.shape(g)(247,162),red=c('#c93a24','#942a1c'),dim=c('#8c2222','#5c1719')
  web('#2b101c5c',-4,2,6,2,11,7,11,62,8,68,2,69,-5,64)
  r(253,224,6,33,'#2b101c5c')
  web(ink,-3,0,5,0,10,7,10,60,5,68,-3,68,-9,60,-9,7)
  web(red,-2,1,4,1,9,8,9,59,4,67,-2,67,-8,59,-8,8)
  web(dim,3,1,4,1,9,8,9,59,4,67,-2,67,3,64,6,59,6,8)
  r(239,173,1,46,c('#ed6a42','#b5402a'))
  web(ink,-1,6,2,6,5,10,5,57,2,62,-1,62,-4,57,-4,10)
  // The wall shows through the loop.
  r(244,173,7,45,wall);r(245,218,5,2,wall);r(246,220,3,2,wall)
  for(let y=176;y<218;y+=6)r(254,y,1,3,c('#6d1a1f','#45121a'))
  peg(230);peg(247);peg(263)
  // A brass hook on the middle peg goes through the loop.
  r(245,155,5,15,ink);r(246,154,3,15,metal);r(246,154,1,14,steel)
  // Swivel, spring clip and its open hook.
  r(251,226,7,8,ink);r(252,227,5,6,metal);r(252,227,2,5,steel)
  r(252,234,5,6,ink);r(253,234,3,5,metal);r(253,234,1,5,steel)
  r(251,239,7,2,ink);r(249,241,11,12,ink);r(251,253,7,2,ink)
  r(251,240,7,13,steel);r(250,242,9,9,steel);r(252,242,5,9,ink)
  r(253,243,3,7,wall);r(250,243,1,6,cream);r(257,243,2,7,metal)
  // A single timber spans the room. Scarf joints over the partitions
  // and paired pegs at the ends hold the beam above the windows.
  r(92,9,1102,25,ink);r(93,10,1100,21,bands(0,10,0,21,shade,wood,wood,copper))
  r(93,29,1100,1,light);r(93,31,1100,2,shade)
  for(const x of [110,232,386,568,720,882,1003,1148]){
   const w=25+x%29
   r(x,16,w,1,'#51192373');r(x+w-1,17,Math.min(22,1192-x-w),1,'#51192373')
   r(x-7,26,w+6,1,'#f6a33632')
  }
  for(const x of [105,1175]){
   for(const u of [x,x+9]){
    r(u,18,4,5,ink);r(u,18,3,3,metal);r(u,18,2,1,steel)
   }
  }
  for(const x of [207,1041]){
   line(x,11,x+12,28,shade);line(x+1,11,x+13,28,light)
  }
  for(const y of [97,141]){
   r(911,y,166,10,ink);r(912,y,164,7,wood)
   r(913,y,163,1,gold);r(915,y+5,19,1,shade)
  }
  for(const x of [915,1064]){
   r(x,151,6,14,ink);r(x+1,151,3,12,wood)
   line(x+1,161,x+7,152,shade,3);line(x+1,161,x+7,152,copper)
  }
  // Cream stoneware with a fine green rim and a foot ring underneath.
  for(const [x,y] of [[940,96],[1040,140]]){
   for(let i=0;i<4;i++){
    const v=y-2-i*5
    r(x-16,v-2,32,5,ink);r(x-21,v-4,42,5,ink)
    r(x-22,v-4,44,3,ink);r(x-21,v-3,42,2,steel)
    r(x-18,v-1,36,1,metal);r(x-15,v,30,1,steel)
    r(x-20,v-3,28,1,cream);r(x+10,v-3,9,1,c('#77905e','#ad7142'))
   }
   oval(x,y-22,21,3,ink);oval(x,y-22,20,2,cream);oval(x,y-22,16,1,metal)
  }
  for(const [x,col] of [[922,c('#becd9b','#bd894d')],[948,steel],[974,c('#df8854','#bf5927')]]){
   r(x+13,123,11,13,ink);r(x+15,125,7,9,col);r(x+16,126,5,6,shade)
   r(x-1,119,19,20,ink);r(x+1,138,15,3,ink)
   r(x,121,17,16,col);r(x+1,137,15,2,metal);r(x+2,122,2,13,cream)
   oval(x+8,120,9,2,ink);r(x+1,120,15,1,metal);r(x,127,17,2,'#52312e59')
  }
  // Two green mixing bowls, the small one sitting inside the large.
  const green=c(['#5b6137','#8a9058','#a9ad6d','#cfcf8d'],['#3f3527','#644f32','#85673c','#b98a4e'])
  for(const [y,h,w,foot] of [[76,20,20,8],[66,11,19,14]]){
   for(let j=0;j<h;j++){
    const a=foot+round((w-foot)*Math.sqrt(1-(j/h)**2)),v=y+j
    r(992-a-1,v,2*a+3,1,ink)
    r(992-a,v,2*a+1,1,green[1]);r(992-a+2,v,round(a*1.25),1,green[2])
    r(992+round(a*.62),v,round(a*.38),1,green[0])
    if(j>2&&j<h*.6)r(992-a+4,v,2,1,green[3])
   }
   if(y===76)r(984,95,17,1,ink)
  }
  r(971,75,43,3,ink);r(972,75,41,2,green[2]);r(974,75,22,1,green[3])
  oval(992,65,20,3,ink);oval(992,65,19,2,green[3]);oval(992,65,17,2,green[0]);r(978,66,27,1,green[1])
  // Rice and red lentils under turned copper lids.
  for(const [x,tones] of [[1030,c(['#b9793b','#e0a55b','#ffd58b'],['#7c4629','#ae6a38','#e39b52'])],[1058,c(['#a3331a','#d9561f','#ff9147'],['#6e2119','#a23b1d','#de6d2e'])]]){
   r(x-12,65,25,31,ink);r(x-11,64,23,1,ink)
   r(x-11,66,23,29,c('#8d7469','#5b4244'));r(x-10,67,21,27,c('#6b5252','#432f38'))
   r(x-10,74,21,20,tones[1]);r(x-8,72,17,2,tones[1]);r(x-5,71,11,1,tones[1])
   r(x+5,74,6,20,tones[0]);r(x-8,72,12,1,tones[2])
   for(let i=0;i<17;i++)r(x-7+i*7%17,75+i*11%18,2,1,i%2?tones[0]:tones[2])
   r(x-9,67,2,26,steel);r(x-9,67,1,19,cream);r(x+10,68,1,24,metal)
   r(x-9,60,19,5,ink);r(x-8,61,17,3,copper);r(x-6,61,5,3,light)
   r(x-11,54,23,6,ink);r(x-10,55,21,4,copper);r(x-9,55,18,1,light);r(x-7,55,7,2,gold);r(x-5,55,3,1,cream)
   r(x-9,53,19,1,ink)
  }
  // A turned rail on two brackets, with a hook for each pan.
  r(1083,81,93,11,ink);r(1081,83,97,7,ink)
  r(1084,83,91,7,wood);r(1084,83,91,3,copper);r(1085,83,88,1,light);r(1084,88,91,2,shade)
  for(const x of [1084,1172])r(x,83,3,7,metal)
  for(const x of [1096,1121,1133,1161])r(x,86,7,1,shade)
  for(const x of [1108,1154]){
   r(x-4,81,9,11,ink);r(x-2,81,5,11,metal);r(x-2,82,2,8,steel);r(x-2,82,1,3,cream)
  }
  // Copper pans hang clear of the splashback. The inner circles
  // pick up a warmer edge from the wall light after sunset.
  for(const [x,y,d] of [[1108,152,23],[1154,137,17]]){
   r(x-3,92,7,y-92,ink);r(x-1,93,3,y-94,copper);r(x,94,1,y-98,gold)
   oval(x,y,d,d,ink);oval(x,y,d-2,d-2,copper);oval(x,y,d-4,d-4,shade)
   oval(x,y,d-5,d-5,bands(x-d,y-d,2*d,2*d,light,wood,copper,wood))
   r(x-d+2,y-5,1,9,gold);r(x-5,y-d+2,10,1,cream)
   line(x-d+6,y+1,x-1,y-d+6,'#ffbd5566',2)
   line(x+6,y+d-6,x+d-6,y+6,gold)
   r(x-2,y-d+6,1,2,steel);r(x+2,y-d+6,1,2,steel)
  }
  // Porch door. The deck and chimes still show through the four
  // small panes and take over the whole opening when the door swings.
  const olive=c('#939451','#6c532c'),sage=c('#b9b069','#98743e')
  r(101,77,121,254,ink);r(103,79,117,250,wood)
  edge(104,79,116,249,light,shade)
  r(108,86,107,243,shade);r(110,88,103,241,ink)
  r(113,92,96,234,bands(113,0,97,0,sage,olive,olive,c('#797245','#543627')))
  r(114,93,94,3,'#2b1b283b');r(114,96,1,227,sage)
  for(const y of [108,301]){
   r(111,y,6,12,ink);r(112,y+1,3,10,metal);r(112,y+1,1,7,cream)
   r(114,y+5,3,1,ink)
  }
  edge(121,100,81,92,sage,shade);edge(122,101,79,90,cream,olive)
  r(126,104,70,81,ink);r(128,106,66,77,sage)
  for(const x of [130,165])for(const y of [109,145]){
   const h=y===109?30:35
   r(x-1,y-1,30,h+2,'#4b4027');r(x,y,28,h,c('#41656b','#172138'))
   r(x,y+h,28,1,cream)
  }
  r(160,108,1,74,cream);r(129,140,64,1,cream)
  r(121,202,81,112,sage);edge(121,202,81,112,olive,c('#dbbf74','#a67339'))
  r(124,205,75,106,c('#686638','#4c3221'))
  r(129,210,65,96,olive);edge(129,210,65,96,sage,shade)
  r(132,213,59,90,c('#9d9956','#7f5b30'))
  edge(132,213,59,90,c('#c9b169','#996637'),olive)
  for(let i=0;i<38;i++){
   const x=114+round(i*1.3)
   r(x,326-i,30,1,c('#ffe28e24','#ff93212b'))
  }
  r(194,208,14,23,ink);r(195,209,12,21,'#814423')
  edge(195,209,12,21,steel,shade)
  oval(201,218,7,7,ink);oval(201,218,6,6,'#a84d1c');oval(201,216,5,4,gold)
  r(198,214,4,2,cream);r(200,226,2,3,ink)
  r(111,326,100,3,ink);r(114,327,92,1,metal)
  fridge()
  // The window frame sits behind the two herb pots. Each rail lands
  // precisely on a cutout in Windows.paint.
  g.save()
  g.clip(new Path2D(`M401 52H905V172H401Z`))
  r(402,54,501,112,ink);r(404,56,497,105,wood)
  edge(404,56,497,105,light,shade);r(407,58,491,100,ink)
  for(const [x,w] of [[409,139],[558,195],[761,134]]){
   r(x,60,w,94,c('#497481','#0c1539'))
   r(x,154,w,2,c('#a06934','#365a88'));r(x,154,w-18,1,c('#ffda8b','#6288b7'))
  }
  for(const x of [549,753]){
   r(x,59,8,96,shade);r(x+1,59,5,96,c('#915133','#3a2830'))
   r(x+2,63,1,87,c('#d99152','#61607e'))
   r(x+1,146,5,5,ink);r(x+2,147,3,2,steel)
  }
  r(401,159,504,12,ink);r(402,160,502,9,copper)
  r(403,160,500,3,bands(403,0,500,0,c(gold,'#aa6846'),c(cream,'#5777af'),c(gold,'#423a54')))
  for(const [x,w] of [[415,48],[505,61],[680,31],[771,43]])r(x,161,w,1,c('#fff4b6','#8bbdff'))
  r(404,166,498,3,shade)
  g.restore()
  g.save();g.beginPath();g.rect(401,171,793,39);g.clip()
  backsplash();g.restore()
  // Continuous stone nosing and the exposed section of worktop.
  for(const [x,w] of [[400,574],[1085,110]]){
   r(x,236,w,10,ink);r(x,237,w,6,bands(0,237,0,6,c('#fbdbb4','#cc9883'),c('#efbd82','#b46740'),c('#bf8154','#91472f')))
   r(x+1,237,w-2,1,c(cream,'#efa355'))
  }
  r(1194,171,2,166,ink)
  g.save()
  g.beginPath();g.rect(401,210,793,27);g.clip()
  slab()
  // The window glances off the stone wherever it is clear.
  for(const [x,w] of [[1086,105],[819,108],[597,62]]){
   for(let i=0;i<22;i++){
    r(x+6+i,214+i,10,1,c('#fff3b78f','#ffb3514a'))
    if(w>60)r(x+32+i,214+i,3,1,c('#fff3b78f','#ffb3514a'))
   }
   r(x+5,233,18,1,'#783e353b');r(x+28,217,12,1,'#78403b44')
  }
  oval(946,225,20,3,'#4f1e2766');oval(566,231,33,3,'#4f1e2766')
  g.restore()
  coffee(!!s&&!!window.Ceramics?.fitted?.(s,'dripper'))
  // Hand mill, copper kettle, glass server and the red cone. The server's
  // inside matches BrewStation.fill, which pours the coffee into it.
  function coffee(ownCone){
   for(const [x,y,w,h] of [[454,217,13,2],[429,228,21,3],[477,229,20,3]])oval(x,y,w,h,'#4f1e2766')
   // The mill stands at the back, with its folding crank to the left.
   const brass=bands(446,0,14,0,c('#7e3a1b','#682a1a'),c('#ffc46a','#ec9345'),c('#b45d29','#91401f'),c('#7e3a1b','#682a1a'))
   const iron=bands(446,0,14,0,c('#352a35','#2a1c28'),c('#776a75','#5b434b'),c('#43363f','#35232c'),c('#2a1f2a','#20151f'))
   r(445,188,16,29,ink);r(446,189,14,16,iron);r(446,205,14,10,brass)
   r(446,194,14,1,gold);r(446,204,14,1,shade);r(447,214,12,1,shade)
   oval(453,187,8,2,ink);oval(453,187,7,1,iron);r(448,186,5,1,metal)
   r(452,182,4,5,ink);r(453,183,2,4,metal)
   line(441,179,453,182,ink,3);line(441,180,453,183,steel)
   oval(438,180,4,3,ink);oval(438,180,3,2,copper);r(436,179,3,1,gold)
   // Kettle: gooseneck, loop handle, then the ribbed body over both.
   g.save();g.beginPath();g.rect(401,171,60,60);g.clip()
   for(const [col,n,d] of [[ink,5,0],[copper,3,1],[gold,1,1]]){
    line(396+d,202+d,404+d,202+d,col,n);line(404+d,202+d,407+d,206+d,col,n);line(407+d,206+d,412+d,217+d,col,n)
   }
   g.restore()
   for(const [col,n,d] of [[ink,4,0],[c('#8a5f52','#6b403d'),1,1]]){
    for(const [x,y,a,b] of [[435,197,444,194],[444,194,449,197],[449,197,449,203],[449,203,439,217]])line(x+d,y+d,a+d,b+d,col,n)
   }
   const polished=bands(415,0,26,0,c('#8f3f1f','#76301d'),c('#d9733a','#b9532a'),c('#ffdfae','#f0a869'),c('#dd7636','#bd5628'),c('#a54a22','#86381f'),c('#7c3020','#63231d'))
   for(let y=199;y<229;y++){
    const a=y<200?6:y<201?8:y<220?9+round((y-201)*.2):y<227?13:y<228?12:11
    r(428-a-1,y,2*a+3,1,ink)
    if(y>199&&y<228)r(428-a,y,2*a+1,1,polished)
    if([202,208,215,222].includes(y)){r(428-a,y,2*a+1,1,shade);r(428-a+1,y+1,2*a-2,1,'#ffd27a7a')}
   }
   r(424,197,9,3,ink);r(425,192,7,6,ink);r(426,191,5,7,ink);r(426,192,5,4,c('#5c434c','#432c35'));r(426,192,2,1,steel)
   // Glass server, handle on the left like the one in the close-up.
   for(const [col,n,d] of [[ink,4,0],[c('#8a5f52','#6b403d'),1,1]]){
    for(const [x,y,a,b] of [[464,204,457,203],[457,203,454,206],[454,206,455,212],[455,212,461,218]])line(x+d,y+d,a+d,b+d,col,n)
   }
   const glass=bands(461,0,28,0,c('#a8684a','#8f4a35'),c('#f0c58c','#dd9a5e'),c('#ffe7b4','#f7bd7c'),c('#d2a274','#b9744a'),c('#a06a4c','#874733'),c('#c99770','#ab6843'))
   for(let y=204;y<231;y++){
    const a=y<207?8:y<229?Math.min(13,8+round((y-206)*.32)):y<230?12:10
    r(475-a-1,y,2*a+3,1,ink)
    if(y<230)r(475-a,y,2*a+1,1,glass)
    if(y>223&&y<229)r(475-a,y,2*a+1,1,'#5a201c70')
    if(y>208&&y<224)r(475-a+2,y,2,1,cream)
    if(y>212&&y<221)r(475+a-2,y,1,1,c('#ffe6b3','#f2b273'))
   }
   r(466,228,17,1,gold);oval(475,204,10,2,ink);r(468,204,14,1,c('#5d3a35','#4a2a2b'))
   if(ownCone)return
   const [blood,red,hot]=c(['#8a1a16','#dc3a14','#ff7a35'],['#741514','#c22f12','#f1642a'])
   for(const [col,n,d] of [[ink,5,0],[red,3,1],[hot,1,1]]){
    for(const [x,y,a,b] of [[488,179,494,179],[494,179,496,182],[496,182,496,187],[496,187,493,191],[493,191,485,194]])line(x+d,y+d,a+d,b+d,col,n)
   }
   oval(475,201,13,2,ink);oval(475,201,12,1,red);r(465,200,14,1,hot)
   const glaze=bands(461,0,29,0,blood,red,hot,red,red,blood)
   for(let y=182;y<200;y++){
    const a=14-round((y-182)*.47)
    r(475-a-1,y,2*a+3,1,ink);r(475-a,y,2*a+1,1,glaze)
    for(const k of [-.62,-.22,.18,.56]){
     const x=475+round(k*a+(199-y)*k*.12)
     if(y>184){r(x,y,1,1,blood);r(x+1,y,1,1,hot)}
    }
    if(y>185&&y<193)r(475-a+2,y,2,1,cream)
   }
   oval(475,181,17,3,ink);oval(475,181,16,2,red);oval(475,181,14,1,c('#6d1212','#571011'))
   r(464,179,9,1,cream);r(473,179,8,1,hot);r(466,183,20,1,hot)
  }
  // The cream mug, unless a cup from the pottery stands in its place.
  if(!s?.discover||Mementos.kitchenCup(s)==='white'){
   oval(514,229,14,2,'#4f1e2766')
   r(521,210,7,13,ink);r(522,209,5,15,ink)
   r(521,211,5,11,steel);r(522,211,4,1,cream);r(521,213,3,7,ink);r(526,212,1,9,metal)
   r(501,206,21,23,ink);r(502,205,19,25,ink);r(504,230,15,1,ink)
   r(502,207,19,21,bands(502,0,19,0,c('#dfa678','#c2713f'),c('#ffdca2','#ffb265'),c('#efbd88','#db8a4c'),c('#b97a56','#93502f')))
   r(503,228,17,1,metal);r(503,206,17,1,cream)
   r(504,207,15,2,shade);r(505,209,13,1,cream);r(503,211,2,14,c('#fff0c4','#ffd391'))
  }
  // A long-slot toaster in brushed steel. Scene.toastSlice rises from it.
  r(591,212,6,11,ink);r(591,214,4,7,metal);r(591,214,4,1,steel)
  r(530,214,4,8,ink);r(531,215,3,5,metal)
  const brushed=bands(535,0,55,0,c('#8d6354','#5c2f2c'),c('#b98e78','#8a4a35'),c('#a57a68','#74392f'),c('#d3ab8c','#b1623b'),c('#8d6354','#5c2f2c'))
  for(let i=0;i<37;i++){
   const d=[8,6,5,4,3,3,2,2,1,1,1][i]||(i>34?i-34:0)
   r(534+d,190+i,57-2*d,1,ink)
   if(i)r(535+d,190+i,55-2*d,1,brushed)
  }
  r(543,191,39,8,steel);r(543,191,39,1,cream);r(542,199,41,1,c('#fff2bf','#ffc07c'))
  r(545,193,35,4,ink);r(546,196,33,1,shade)
  r(539,202,1,22,steel);r(585,202,1,22,steel);r(540,200,2,2,steel);r(583,200,2,2,steel)
  r(539,224,47,1,c('#ffe1a6','#f0a15a'))
  for(let i=0;i<23;i++){
   r(576-round(i*.42),201+i,4,1,c('#ffe5b440','#ffb06238'));r(569-round(i*.42),201+i,1,1,c('#ffe5b440','#ffb06238'))
  }
  r(537,226,51,5,ink);r(539,227,47,1,shade)
  for(const x of [538,580])r(x,231,7,2,ink)
  oval(547,218,4,4,ink);oval(547,218,3,3,metal);r(546,215,1,4,cream)
  r(576,216,7,6,ink);r(577,217,5,4,steel);r(577,217,4,1,cream)
  // Three wooden spoons in a stoneware crock.
  const beech=c('#d9702a','#b34d22'),pale=c('#ffab45','#f08636')
  for(const [x,y,a,h,foot] of [[929,178,7,9,937],[956,178,6,9,948],[943,174,6,9,943]]){
   line(x-2,y+h-2,foot-2,196,ink,5);line(x-1,y+h-2,foot-1,196,beech,3);line(x-1,y+h-2,foot-1,196,pale)
   oval(x,y,a,h,ink);oval(x,y,a-1,h-1,pale);oval(x+.5,y,a-2,h-2,beech)
   oval(x,y-1,a-3,h-4,wood);r(x-a+3,y-3,1,5,gold)
  }
  r(930,193,27,30,ink);r(929,195,29,26,ink);r(932,223,23,2,ink)
  r(931,198,25,24,bands(931,0,25,0,c('#d9a27a','#a5613f'),c('#ffdba6','#eda262'),c('#e9b487','#c1754a'),c('#ad7758','#7a4232')))
  r(933,222,21,1,metal);r(930,196,27,3,steel);r(931,194,25,2,ink);r(930,196,27,1,cream)
  r(931,199,25,1,metal);r(936,201,2,18,cream);r(939,201,1,12,c('#ffeec7','#ffc88b'))
  // Moss-green band pressed into the clay.
  r(931,212,25,1,c('#7e8a54','#75512f'))
  // Framed cedar doors and three graduated drawers. Light grazes
  // the rails below the worktop and the recessed toe space stays dark.
  function cabinet(x,y,w,h,side){
   const k=(x+3*y)%7
   const field=c(['#a9451e','#b95224','#b45320','#ae481f'][k%4],['#82301b','#96381c','#923921','#882c19'][k%4])
   r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,field)
   edge(x+1,y+1,w-2,h-2,light,shade);edge(x+3,y+3,w-6,h-6,wood,shade)
   r(x+6,y+5,w-12,h-10,shade)
   r(x+8,y+7,w-16,h-14,bands(x+8,0,w-16,0,wood,field,field,copper))
   edge(x+7,y+6,w-14,h-12,shade,light)
   r(x+3,y+h-4,w-6,1,light);r(x+w-6,y+6,1,h-14,'#49182272')
   if(side){
    for(let i=0;i<3;i++){
     const u=x+13+i*11+k
     r(u,y+10+i*8,1,12+k,'#671d1766')
     r(u+3,y+h-23-i*3,1,7+k,'#ffae532e')
    }
    pull(side===1?x+w-7:x+10,y+12,21,true)
   }else{
    r(x+11,y+9,14+k,1,'#6a211a5e');r(x+w-29,y+h-8,15,1,'#ffbb6748')
    pull(x+round(w/2)-12,y+round(h/2)-2,25)
   }
   r(x+2,y+1,w-4,3,'#4212263f')
  }
  for(const [x,w] of [[401,573],[1086,108]]){
   r(x,245,w,92,ink);r(x+2,324,w-4,9,shade)
   r(x+4,325,w-8,2,copper);r(x+3,330,w-6,5,'#3f181a')
  }
  for(const [x,w] of [[405,129],[630,142],[773,120],[1090,101]]){
   const half=round(w/2)
   cabinet(x,246,half,78,1);cabinet(x+half,246,w-half,78,-1)
  }
  for(const [y,h] of [[246,24],[270,26],[296,28]])cabinet(535,y,94,h,0)
  cabinet(894,246,77,24,0);cabinet(894,270,77,54,1)
  for(const x of [403,532,629,771,892,970,1088,1190]){
   r(x,246,3,84,wood);r(x+1,248,1,79,light)
  }
  // Echo the window and the two wall lamps along the front faces.
  for(const [x,w] of [[405,568],[1088,105]]){
   r(x,246,w,8,'#38112632')
   r(x,283,w,42,bands(0,283,0,42,'#2d103000','#48102736'))
  }
  if(night){
   for(const x of [479,580,941,1140])r(x-45,247,90,76,bands(x-45,0,90,0,'#fa740000','#ff710055','#ff810000'))
  }else{
   for(const x of [435,579,666,804,1127]){
    for(let y=0;y<76;y++){
     r(x-18+round(y*.47),247+y,14,1,'#ffab4521')
     r(x+round(y*.47),247+y,5,1,'#ffcc5b25')
    }
   }
  }
  // Porcelain sink with rolled lip. The stream and ripples are
  // drawn by the game at x736, beneath the neck of the mixer.
  r(661,215,121,26,ink);r(662,216,119,24,steel)
  edge(663,216,117,23,cream,metal)
  r(668,218,107,17,shade);r(670,219,103,15,bands(0,219,0,15,ink,metal,steel))
  r(672,221,1,10,steel);r(674,233,98,1,cream)
  r(679,230,86,2,c('#ab8068','#6e3e38'));oval(736,229,6,2,shade)
  oval(736,228,4,1,metal)
  function chrome(x,y,w,h){
   r(x,y,w,h,ink)
   r(x+1,y+1,w-2,h-2,bands(x+1,0,w-2,0,metal,cream,steel,shade,metal))
  }
  for(const x of [699,744]){
   chrome(x-6,208,13,9);chrome(x-3,201,7,12)
   r(x-8,200,17,5,ink);r(x-7,201,15,2,steel);r(x-7,201,12,1,cream)
   r(x-2,201,4,2,x===699?'#b54324':'#5993b0')
  }
  chrome(715,204,13,13);chrome(717,181,9,29)
  for(const [n,col] of [[8,ink],[6,metal],[3,cream]]){
   const d=round((8-n)/2)
   line(717+d,181+d,723+d,174+d,col,n)
   line(723+d,174+d,728+d,174+d,col,n)
   line(728+d,174+d,732+d,181+d,col,n)
  }
  chrome(732,183,8,9)
  // Translucent olive soap bottle and black pump next to the mixer.
  oval(796,226,11,2,'#3211207f')
  r(786,198,20,27,ink);r(787,199,18,24,c('#6c7c35','#504121'))
  r(789,201,2,19,c('#a8b657','#c28b37'));r(792,202,10,1,steel)
  r(790,207,13,10,shade);r(790,207,12,9,steel);r(792,209,8,1,wood)
  r(794,211,4,3,'#496141');r(792,192,8,8,ink)
  r(793,193,6,3,metal);r(793,193,2,3,cream);r(795,185,3,8,ink)
  r(788,184,15,4,ink);r(789,185,12,1,cream);r(788,188,3,3,ink)
  // Both paintings have the same four burners. Restore the backplate
  // and grates on the source kitchen before setting down the skillet.
  const enamel=c('#d0bd82','#b77b48'),glint=c('#fff3bd','#ffbf72')
  stove()
  function stove(){
   const glint=c('#fff3bd','#ffbf72')
   r(978,161,99,54,ink);r(980,163,95,50,bands(980,0,95,0,metal,steel,metal))
   edge(981,164,93,48,glint,shade)
   for(let y=0;y<44;y++){
    r(999+round(y*.42),165+y,9,1,'#ffe59a4e')
    r(1011+round(y*.42),165+y,3,1,'#ffe59a4e')
   }
   r(985,170,10,2,c('#ffefc8','#e59948'))
   for(let row=0;row<21;row++){
    const a=round(row*.24)
    r(979-a,210+row,98+2*a,1,ink);r(981-a,210+row,94+2*a,1,steel)
   }
   for(const x of [1003,1052])for(const y of [214,224]){
    oval(x,y,21,5,ink);oval(x,y,17,4,metal);oval(x,y,12,3,shade)
    oval(x,y,8,2,ink);r(x-17,y-1,34,2,ink);r(x-1,y-5,3,10,ink)
    for(const dir of [-1,1]){
     line(x+dir*14,y-4,x-dir*14,y+4,ink,2)
     r(x+dir*15,y,3,1,metal);r(x+dir*9,y-3,2,1,steel)
    }
    r(x-7,y-1,4,1,metal);r(x+1,y+2,1,3,metal)
   }
  }
  r(974,230,112,107,ink);r(976,232,108,99,enamel)
  edge(976,232,108,99,glint,shade)
  r(976,231,108,24,bands(0,231,0,24,glint,enamel,enamel,metal))
  r(979,256,102,1,ink);r(979,257,102,1,cream)
  for(const x of [990,1010,1030,1050,1070]){
   oval(x,247,7,7,shade);oval(x,246,6,6,ink);oval(x,245,5,5,metal)
   oval(x,244,4,4,steel);r(x-3,241,2,2,glint);r(x,240,1,6,shade)
  }
  pull(989,264,82)
  r(990,274,80,39,shade);r(991,275,78,36,ink)
  r(993,277,74,32,c('#624030','#3c2430'));r(995,279,70,28,'#30232b')
  r(996,294,68,1,metal);r(996,296,68,1,shade);r(998,304,63,1,'#96572d')
  for(let i=0;i<26;i++){
   r(1020-i,280+i,8,1,c('#ffc36255','#a5653d48'))
   r(1031-i,280+i,3,1,c('#ffc36240','#ad583d31'))
  }
  r(976,317,108,3,shade);r(977,320,106,1,glint)
  r(976,329,108,3,ink)
  for(let x=1006;x<1057;x+=5)r(x,323,3,3,shade)
  if(s&&window.Ceramics?.fitted?.(s,'dog'))return
  // Polished dog bowl. The water surface stays live above the steel.
  oval(254,363,28,8,'#26122461');oval(255,361,25,8,ink)
  const steelSide=bands(231,0,48,0,shade,steel,shade,cream,shade,metal,metal,shade,steel,shade,metal)
  for(let y=0;y<21;y++){
   const w=y<=14?20+round(y*.35):round(25*Math.sqrt(1-((y-14)/7)**2))
   r(255-w,347+y,2*w,1,ink);r(257-w,347+y,2*w-4,1,steelSide)
  }
  r(241,366,26,1,steel)
  oval(255,347,20,9,ink);oval(255,347,18,8,steel);oval(255,347,17,7,shade)
  r(243,342,5,1,cream)
 }
 const towels=new Map()
 function towel(night){
  if(towels.has(night))return towels.get(night)
  const tile=document.createElement('canvas')
  tile.width=44;tile.height=58
  const g=tile.getContext('2d')
  const c=(day,dusk)=>night?dusk:day
  const ink=c('#311921','#1c1121'),cream=c('#fff2bf','#ffcf8a'),steel=c('#e4c6a5','#e5a267')
  const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x-730,y-230,w,h)}
  // The check tea towel folds over the lip with a small return.
  r(730,237,44,51,'#31102164')
  r(730,230,37,5,ink);r(733,234,36,49,ink)
  r(731,232,35,5,cream);r(734,235,34,46,c('#f4d8aa','#d69867'))
  for(const x of [736,741,760,764]){
   r(x,235,2,46,'#b23a23');r(x-2,232,2,3,'#bb4629')
  }
  for(const y of [266,271])r(734,y,34,2,'#a92c20')
  r(746,235,3,46,'#7a3b2f44');r(749,235,3,46,'#fff5c15a')
  r(735,236,31,4,'#681b1225');r(735,240,31,1,'#fff3ae38')
  for(const x of [735,739,743,751,756,760,765])r(x,280,2,3,steel)
  r(757,235,1,46,'#8b492f56');r(767,238,1,39,'#72211f85')
  towels.set(night,tile)
  return tile
 }
 function animate(g,s,v,t,night){
  // Air from the open door reaches the loose hem first. The folded
  // edge stays tucked over the sink while the lower checks ripple.
  const cloth=towel(night),air=s.calm?0:v.eye.slide
  if(!air)g.drawImage(cloth,730,230)
  else{
   let start=0,shift=0
   for(let y=0;y<=58;y++){
    const next=round(air*(y/58)**2*(2.1+2*sin(2.7*t-y*.05)+sin(4.1*t-y*.075)))
    if(next===shift&&y<58)continue
    g.drawImage(cloth,0,start,44,y-start,730+shift,230+start,44,y-start)
    start=y;shift=next
   }
  }
  // A final bead catches on the lip after the stream shuts off.
  const age=v.t-v.fx.water
  if(v.fx.waterObject==='sink'&&v.fx.waterRoom==='kitchen'&&!s.calm&&age>=0&&age<.83){
   const drop=Math.max(0,(age-.39)/.22)
   if(drop<1){
    const y=192+round(drop*drop*32)
    g.fillStyle='#88bfd4';g.fillRect(734,y,4,round(2+Math.min(1,age/.4)*3))
    g.fillStyle='#fffee0';g.fillRect(735,y+1,1,2)
   }else{
    const w=round(4+(age-.61)*26)
    g.fillStyle='#d2edffb5';g.fillRect(736-w,227,w-2,1);g.fillRect(738,227,w-2,1)
    g.fillRect(735-w/2,228,w,1)
   }
  }

  if(s.toasting){
   g.fillStyle='#fe5722';g.fillRect(577,217,5,4)
   g.fillStyle='#ffb34e';g.fillRect(578,217,3,1)
  }
 }
 return {paint,animate,stove:(g,key)=>paint(g,key,null,true),fridge:(g,key)=>paint(g,key,null,'fridge')}
})()
