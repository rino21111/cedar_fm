/* Downstairs the same brick-and-flax runner crosses both paintings.
   Work on the 1280 × 720 room raster. The existing moving train, hands,
   album, lift and film remain registered to their 1671 × 941 source. */
window.HallArt=(()=>{
 'use strict'
 function wash(g,x,y,u,v,...tones){
  const a=g.createLinearGradient(x,y,u,v)
  tones.forEach((c,i)=>a.addColorStop(i/(tones.length-1),c))
  return a
 }
 function pool(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const a=g.createRadialGradient(0,0,0,0,0,1)
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
 }
 function threshold(g,east,night){
  const {box,line,dot,noise}=SceneRaster.pens(g)
  g.save()
  if(east){g.translate(1280,0);g.scale(-1,1)}
  // The near edge is also the actor clip. Line up the knots across the
  // opening, skewing only the end with the fringe towards the viewer.
  const start=east?179:167,end=east?472:465
  const band=['#321624','#d78d51','#93402e','#ce7041','#3a3036','#263043','#394351','#e3ac6b','#283041','#4b222a','#efb970','#682326']
  for(let y=0;y<=65;y++){
   const edge=125-Math.round(.35*y),v=Math.min(y,62-y)
   if(v<0){box(8,y+387,edge-5,1,'#230f2391');continue}
   box(8,y+387,edge-8,1,band[v]||'#ad4328')
   for(let i=0;i<band.length;i++)dot(edge-i,387+y,band[Math.min(i,v)])
   if(y%4===1){
    const n=4+Math.round(noise(y)*4)
    box(edge+1,388+y,n,2,'#632427')
    dot(edge+1,387+y,'#ffd491',n)
    dot(edge+2,388+y,'#cd824a',n-2)
   }
   if(v>=12)for(let x=9;x<=edge-12;x++){
    const a=Math.abs((x-10)%48-24),b=Math.abs(y-31),r=Math.floor(a/2)+Math.floor(b/2)
    const ink=r<2?'#f3bb7b':r<5?'#343749':r<6?'#d27339':r<7?'#f6c381':r<9?'#4e2025':r<10?'#ec8a45':r>15?'#e79a53':null
    if(ink)dot(x,387+y,ink)
   }
   if(y%3===0)dot(8,y+387,'#34112736',edge-7)
  }
  // The shade follows the slanted end of the mat and stays off the floor.
  const shade=wash(g,8,0,137,0,'#210f22cf','#40182850',night?'#160e2851':'#4b181500')
  for(let y=0;y<=62;y++)box(8,387+y,118-Math.round(.35*y),1,shade)
  box(0,start,8,end-start,'#240f17')
  box(1,start,5,end-start-9,wash(g,0,start,0,end,'#36151a','#783116','#481d17'))
  box(5,start+7,1,end-start-18,'#cb6425a3')
  box(0,end-11,10,10,'#3e1917');box(0,end-12,10,2,'#995128')
  // Flush hinge leaves turn on a brass pin above the plinth.
  for(const y of [start+39,start+191]){
   box(1,y,7,15,'#2e1416');box(1,y+1,6,12,'#824123')
   box(6,y-1,2,16,'#ad5824');line(6,y,6,y+11,'#efaf4b')
   for(const b of [1,7,13])dot(6,y+b,'#4c211b',2)
   for(const b of [3,9]){dot(2,y+b,'#ffb950',2);dot(2,y+b+1,'#2b1822',2)}
  }
  g.restore()
 }
 return {threshold,pool,wash}
})()

;(()=>{
 'use strict'
 const {pool,wash}=HallArt
 const {round,sin,cos}=Math
 // Quiet pile around the feet. Keep the shadow under each support,
 // including the splayed stool feet and the two pinball adjusters.
 const aisle=new Path2D(`
 M8 371H230V382H236L235 394H243L246 382H271L273 394H281V373H292L287 399H296L300 385H305L302 408H309L312 390H330V394H337V390H342L346 406H353L347 374H357V382H360V394H367L370 382H396L398 394H406V382H411V370H432V395H449V380H463V388H559V372H563V395H579V370H672V395H689V370H801V395H818V370H848L845 395H859V370H954L958 395H971L964 364H986L983 374H991L996 364H1169L1172 374H1181L1178 364H1211V375L1223 378H1256L1266 375V364H1280V567L1250 550L1217 540L1187 564L1178 531L1147 492L1142 481L1121 481L1105 500L1091 509L1078 532L1105 550L1070 551V597H1049V624L983 507L920 504L887 507H294L226 600L218 588L199 570L181 572L196 523L161 475L113 460L83 451L70 468L59 454L16 463L8 492Z`)
 function pile(g){
  const {box,dot,line,noise}=SceneRaster.pens(g)
  g.save();g.clip(aisle)
  box(0,362,1280,285,wash(g,0,363,0,598,'#352226f5','#68561ac9','#726324c8','#595421ac','#47382178'))
  pool(g,415,432,370,106,'#e6ab364f')
  pool(g,1088,401,177,73,'#ffc23b80')
  pool(g,112,394,125,62,'#ffb02c54')
  pool(g,640,511,438,26,'#30142171')
  // Short broken rows of yarn, clumped where the pile changes direction.
  for(let i=0;i<2250;i++){
   const x=round(noise(37*i)*1279),y=round(375+noise(i+911)*150)
   const ink=i%3?'#35162425':'#ffd35e2e',l=round(1+noise(173+i)*3)
   dot(x,y,ink,l)
   dot(x-1,y+1,ink,2);if(i%5)dot(x+l,y+i%3-1,ink,2)
  }
  for(const [x,y,w] of [[164,373,119],[326,397,111],[437,395,21],[576,395,22],[678,395,21],[809,395,22],[849,395,17],[964,395,17],[1241,380,51],[503,390,63]]){
   pool(g,x-2,y,w*1.5,10,'#201322ac')
   if(w<24)line(x-w*.55,y,x+w*.5,y,'#1b12234a',2)
  }
  g.restore()
  for(const x of [239,276,291,306,348,364,402]){
   const y=x===306?406:x===348?404:x===291?397:392
   pool(g,x,y,14,5,'#241324cb')
   dot(x-3,y,'#170f1f',6)
  }
  HallArt.threshold(g,false,false)
  // End caps on the nosings and small nicks in the worn centre.
  for(const [j,y] of [211,236,262,289,317,347].entries()){
   const x=55-j*2,u=178+j*6
   box(x,y,u-x,1,'#fab7509c');box(x,y+5,u-x,1,'#351223a8')
   dot(92+round(noise(j)*19),y,'#ffdf8a',23+j%3*7)
   for(const dx of [x+2,u-5]){box(dx,y+1,2,2,'#5a2716');dot(dx,y+1,'#e3a555')}
  }
 }
 // The lower row of hooks clears the contact strip. Heavy pliers hang
 // on twin pins, files and the little hammer share a separate rack.
 function bench(g,packed){
  const {box,dot,line,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  const ink='#321a21',brass='#ffbb43',steel='#a6b4ba'
  g.save()
  // The board runs right up to the lamp, and shows through its loop.
  g.clip(new Path2D('M254 197H398V270H379V280H258L253 245L275 215L277 216Q272 225 276 239Q291 243 315 225L311 218L305 212L298 209L293 208L290 204L284 203L281 200L276 198L271 199L267 203L266 213L262 217L254 228Z M270 205L273 203H279L281 206L278 210L276 212L270 213Z'))
  box(253,194,148,97,wash(g,283,271,380,211,'#df8331','#a95220','#803c21'))
  for(let x=259;x<399;x+=7)for(let y=201;y<284;y+=7){
   box(x,y+1,2,2,'#ffba5661');box(x,y,2,2,'#492026')
  }
  box(253,197,148,8,wash(g,0,196,0,205,'#251424d5','#35192800'))
  pool(g,287,252,80,65,'#ffdf7795')
  g.restore()
  for(const [x,y,m] of [[327,209,0],[347,209,1]]){
   for(const side of [-1,1]){
    const f=SceneRaster.shape(g)(x,y,side,1)
    f('#2f1320ae',0,9,7,15,9,33,5,35,2,18,-2,15)
    f(ink,0,8,6,15,8,32,4,34,2,19,-3,14,-4,1,-1,-1)
    f(m?'#27788a':'#da4322',2,14,5,17,7,31,5,31,3,17)
    f(steel,-3,1,-1,2,0,9,4,15,2,16,-3,10)
    box(x+side*5,y,2,6,'#4e2925');line(x+side*5,y+4,x+side*2,y+4,'#cf8242',2)
    dot(x+side*5,y,brass,2)
   }
   oval(x,y+11,3,3,'#455160');dot(x-1,y+10,'#fff1bb',2)
  }
  box(360,211,30,3,ink);box(361,211,28,1,brass)
  for(const x of [363,371,379]){
   const y=x===379?241:x===371?235:239
   box(x,208,4,y-208,'#4b211b');box(x+1,209,2,y-210,steel)
   box(x-1,214,6,13,ink);box(x,214,4,11,x===371?'#da4723':'#e99735')
   box(x,215,1,8,'#ffdb68');dot(x-1,213,'#ffeb94',5)
  }
  line(389,211,389,245,ink,4);line(390,212,390,244,'#db8439',2)
  p(ink,382,210,386,206,398,206,398,214,387,214)
  box(385,208,12,4,'#63545b');box(385,207,12,1,'#ffde98');box(395,208,2,5,steel)
  for(const [x,y,c] of [[373,248,'#df5229'],[377,253,'#46849a'],[383,245,'#ffda83'],[391,249,'#ee6926'],[396,252,'#efdd73']]){
   line(385,270,x,y,ink,2);line(385,269,x,y+1,c);box(x,y-2,2,4,ink);dot(x,y+1,steel,2)
  }
  box(379,270,18,2,ink);dot(380,270,'#eba453',15)
  // The same exposed strip of beech is visible after pocketing the
  // camera. Leave the lamp's foot, the envelopes and the film intact.
  p('#973c0c',259,280,329,280,327,283,326,286,259,286)
  box(259,280,71,1,'#c25a17');box(259,285,67,1,'#5e220e')
  p(wash(g,262,0,312,0,'#e67610','#f99a20','#fdb838','#fccb52'),263,286,312,286,312,301,259,301,259,297,264,294)
  for(let y=288;y<301;y++)dot(312,y,y<296?'#fccb52':'#fdd563',1+y*5%4)
  p(wash(g,0,293,0,301,'#fde07300','#fde073a0'),292,293,312,293,312,301,284,301)
  box(263,286,49,1,wash(g,262,0,312,0,'#c65c0c','#ef9820'))
  p('#7a2c0c78',262,288,267,290,268,293,262,296)
  for(const [x,y,w] of [[271,290,14],[284,297,19],[294,289,11]]){
   dot(x,y,'#ffdc7078',w);dot(x+4,y+1,'#b8561c4a',w-4)
  }
  // The tip of an old brush on the timber beside the board.
  box(398,249,4,14,'#2d1b14');box(401,249,1,14,'#3b2218')
  line(233,304,403,304,'#351321')
  if(packed)return
  pool(g,289,296,30,5,'#210e17ea')
  p(ink,263,273,279,273,282,265,296,265,299,271,309,271,309,297,265,297)
  p('#f1c37d',265,274,280,274,283,267,295,267,298,273,307,273,307,278,265,278)
  box(266,279,41,15,'#37262b');box(266,294,41,2,'#8a7563')
  for(const x of [266,300]){
   box(x,269,7,4,ink);dot(x,269,'#ffe096',6);dot(x+1,271,'#ae815d',4)
   box(x,279,5,14,'#211926');box(x+1,282,1,9,'#734438')
  }
  box(285,269,8,3,ink);dot(286,269,'#4d898e',4)
  box(269,275,7,2,'#684039');dot(274,275,'#ffef9d',2)
  for(const [r,c] of [[11,ink],[10,'#ffc25e'],[9,'#75645f'],[8,'#161421'],[6,'#335474'],[5,'#172944']])oval(289,286,r,r,c)
  box(285,282,4,2,'#84d2d7');box(285,282,2,3,'#fff8d3');dot(291,290,'#7094b5',2)
 }
 // The painting wraps around a shallow timber stage. Two small
 // reflectors under the sill throw light down onto the track bed.
 function diorama(g){
  const {box,dot,line,oval}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  box(404,118,412,183,wash(g,404,0,816,0,'#1e162976','#18123605','#41204909','#1516327b'))
  box(404,119,412,76,wash(g,0,119,0,195,'#1b1324b2','#26204338','#253a5900'))
  pool(g,509,157,86,41,'#ff92265e')
  box(400,115,421,4,'#2c131a')
  box(402,115,416,1,'#9f4623')
  for(const x of [421,741]){
   p('#281725',x,117,x+56,117,x+59,123,x-2,123)
   box(x+1,118,53,3,'#8d492a');dot(x+2,118,'#d37b38',48)
   box(x+2,121,51,2,'#ef962b');dot(x+4,122,'#ffec90',47)
   p(wash(g,0,123,0,207,'#ffa94f38','#ffbd4700'),x+2,123,x+53,123,x+83,207,x-18,207)
   pool(g,x+27,123,54,24,'#ff982155')
  }
  // House lights gather in the centre. A narrow break between the
  // timber apron and the ballast leaves room for the locomotive.
  pool(g,597,264,113,55,'#ffa32427')
  pool(g,615,313,208,17,'#ffb52c4d')
  for(const [x,y] of [[541,275],[552,275],[588,254],[604,245],[604,254],[615,254],[589,267],[603,268],[617,267],[778,243]]){
   box(x-1,y-2,3,4,'#ffb22d');dot(x-1,y-1,'#fffbd0',2);dot(x-1,y,'#ffe97b',2)
  }
  // Old fittings. A bolted tab on each leg, carriage bolts through
  // apron and supports, and a brass number on the engine's cabinet.
  box(411,321,426,2,'#a85625');dot(412,321,'#ef9e41',423)
  dot(412,334,'#421620',426)
  for(const x of [440,571,680,810]){
   box(x-8,335,17,8,wash(g,0,335,0,343,'#231423dc','#32132100'))
   box(x-8,382,17,3,'#402523')
   box(x-8,382,16,1,'#bf7234')
   dot(x-8,383,'#ebac4c',6)
   for(const y of [329,377,388]){
    oval(x,y,3,2,'#301722');oval(x,y,2,2,'#9a572a')
    dot(x-1,y-1,'#ffd670',2);dot(x,y,'#512021',2)
   }
  }
  p('#251522',600,324,604,321,643,321,647,324,647,332,643,335,604,335,600,332)
  box(602,323,43,10,'#d88b3a');box(603,324,41,8,'#4a2622')
  // A tiny enamel number plate. Cut the figure eight into the face.
  for(const dx of [0,32])dot(607+dx,327,'#ffe293',2)
  for(const x of [611,631]){
   dot(x,327,'#da7e31',6);dot(x+1,329,'#f29e39',4)
  }
  box(621,325,6,6,'#ffdc74')
  for(const y of [326,329])dot(623,y,'#42201c',2)
  // Pinball and record cabinet feet share the warm reflected light.
  for(const x of [852,964]){
   box(x-6,390,12,4,'#211421')
   dot(x-5,390,'#e5b17b',9);dot(x-3,391,'#8e5d4a',5)
  }
  for(const x of [984,1157]){
   dot(x,315,'#f39136',28);dot(x+4,343,'#6b2722',18)
  }
 }
 // The back channels are shallow, with a high crown of warm corduroy
 // and a plum crease at the base. Leave the cushions and throw intact.
 function upholstery(g){
  const {box,dot,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  const channels=[401,436,469,504,536,570,607,644,677,711,746,782,816,850,887]
  g.save()
  g.clip(new Path2D('M412 522H883L853 589H737L731 582L676 579L659 582L643 579L577 586L572 589H433Z'))
  box(410,523,478,68,'#462024')
  const light=wash(g,0,524,0,591,'#fa7d2a','#cd4b1a','#a83915','#852818','#571f20')
  for(let i=1;i<channels.length;i++){
   const x=channels[i-1],u=channels[i]-1,y=524+(i%4===3?1:0)
   p(light,x,y+4,x+3,y,u-3,y,u,y+3,u,582,u-2,588,x+3,588,x,583)
   p(i%3===0?'#ff89151c':'#7d283418',x+1,y+4,u-5,y+2,u-3,545,u-7,569,u-2,584,x+2,585)
   p('#ffba504d',x+2,y+3,x+8,y+1,u-8,y+2,x+11,y+4,x+4,y+6+i%6)
   if(i%3!==1){
    p('#af392364',u-4,y+2,u-2,y+5,u-6,y+15,u-5,y+9,u-13,y+13)
    p('#ffad4547',u-7,y+3,u-15,y+13,u-11,y+4)
   }
   if(i%4<2)p('#e569324a',x+5,551,x+4,571,x+9,577,x+6,561,x+10,566)
   p('#610f1c38',u-3,y+9,u,533,u,582,u-4,584,u-6,562,u-4,573)
   p('#5a172046',x,568,x+2,579,x+7,584,x+11,587,x+2,587)
   dot(x+5,y,'#ffbf6887',7+(i*7)%16)
   for(let j=0;j<19;j++){
    const a=x+3+round(noise(53*i+7*j)*(u-x-7)),b=y+6+round(noise(i+71*j)*52)
    box(a,b,1,2+j%3,j%3?'#5610261f':'#ff9b522a')
   }
   for(let b=y+7;b<581;b+=6)box(x+1,b,1,3,'#ff9f5252')
  }
  pool(g,781,540,160,70,'#f284251e')
  pool(g,445,561,81,75,'#42102840')
  pool(g,875,553,67,78,'#340e1b9f')
  g.restore()
  // Contour the seat on either side of the table. Keep the open album
  // in front and the fringe free. Follow the piping around the pit.
  for(const side of [-1,1]){
   g.save()
   if(side===1)g.clip(new Path2D('M934 619L960 635L990 705H880L867 665L882 666L895 644L919 637Z'))
   else g.clip(new Path2D('M348 625L423 613L415 659L402 706H304Z'))
   for(const [i,y] of [614,646,676].entries()){
    const x=side===1?864:302
    box(x,y,126,30,wash(g,x,y,x,y+30,'#7a24228c','#e35c1cc9','#be4119c9','#a1351ebf'))
    dot(x,y,'#582027bd',126)
    dot(x+6,y+1,'#ffc36b68',109)
    for(let j=0;j<14;j++){
     const a=x+round(noise(j+i*37)*104),b=y+4+round(noise(91+j*3+i)*24)
     dot(a,b,j%3?'#73202847':'#ffb25758',5)
    }
   }
   g.restore()
   const f=SceneRaster.shape(g)(side===1?1282:0,0,side===1?-1:1,1)
   f('#ac381a5b',234,706,318,531,323,549,343,601,308,706)
   f('#52142258',295,706,331,607,330,574,344,602,306,706)
   f('#ff933a47',240,700,316,536,321,540,287,607,286,616)
  }
  line(322,518,882,518,'#e5783591')
  line(213,707,301,510,'#ffaf5b61')
  line(1060,707,976,510,'#ffb05261')
  for(const [x,n] of [[227,114],[473,45],[590,73],[809,94],[941,48]])dot(x,709,'#ff974357',n)
  // Brass page corners and the carved lip of the oval table.
  line(583,641,664,636,'#e08e35');line(679,637,758,633,'#ea9d43')
  for(let x=488;x<795;x++){
   const u=(x-643)/159
   dot(x,round(620+33*Math.sqrt(1-u*u)),x%73<46?'#ffbd6476':'#ee8e3648')
  }
 }
 function paint(g,s){
  pile(g)
  bench(g,s.discover.camera)
  diorama(g)
  upholstery(g)
 }
 function animate(g,s,v,t,night){
  const {dot,box}=SceneRaster.pens(g)
  const late=night||s.discover.stars&&!s.discover.hideStars
  for(const [x,y] of [[546,275],[603,262],[778,242]])pool(g,x,y,late?49:27,late?32:18,late?'#ff962758':'#ffbf2723')
  if(late)pool(g,623,309,158,16,'#ffb33632')
  // The sky and the sunset on the model are painted. Only the disturbed
  // line of gold below the bridge and the votive on the side table move.
  for(let j=0;j<7;j++){
   const a=sin(t*1.5+3*j)
   dot(700+round(4*a)-j%3,280+j*3,'#ffdc828e',round(4+2*cos(j+1.75*t)))
  }
  const wick=round(1.7+sin(3*t)+.45*cos(9*t))
  pool(g,1136,614,23+wick,23,'#ffbd354e')
  box(1136,614-wick,2,wick+1,'#fff68d')
 }
 RoomArt.add('basement',{paint,animate})
})()
