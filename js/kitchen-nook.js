/* The two breakfast tables live on the kitchen's native grid. The breakfast
   animation and the live crokinole surface are placed on top of this woodwork. */
window.KitchenNook=(()=>{
 'use strict'
 const {round,sin,max,min}=Math
 const ink='#261723',wood='#663026',rim='#fdad4e',light='#ffdf84'
 const shadow='#28142675'
 // Round the two edges of each row independently for pixel-stepped joinery.
 function panel(g,top,bottom,l,r,a,b,c){
  g.fillStyle=c
  for(let y=top;y<=bottom;y++){
   const t=(y-top)/(bottom-top||1),x=round(l+(a-l)*t)
   g.fillRect(x,y,round(r+(b-r)*t)-x+1,1)
  }
 }
 const bench=new WeakMap()
 function bare(g,plate){
  const seat=bench.get(plate)
  if(seat)g.drawImage(seat,210,353.25,36.75,37.5)
 }
 function paint(g,key){
  const night=key==='kitchen-night'
  const {box:r,line:l,oval:o}=SceneRaster.pens(g)
  const slab=(...p)=>panel(g,...p)
  const pin=(x,y)=>{r(x-1,y-1,3,3,ink);r(x-1,y-1,2,2,'#c37540');r(x-1,y-1,1,1,light)}
  const honey=night?'#bc6023':'#da7930',red=night?'#772325':'#ab3524'
  function cut(x,y,w,h,c,k=3){
   r(x+k,y,w-2*k,h,c);r(x,y+k,w,h-2*k,c)
   if(k>1)r(x+1,y+1,w-2,h-2,c)
  }
  function pool(x,y,w,h,color){
   g.save();g.translate(x,y);g.scale(w,h)
   const a=g.createRadialGradient(0,0,0,0,0,1)
   a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00')
   r(-1,-1,2,2,a);g.restore()
  }
  function leg(x,y,h,w){
   cut(x,y,w,h,ink)
   r(x+2,y+1,w-4,h-4,'#673128');r(x+2,y+2,w-8,h-6,'#9a4925')
   r(x+3,y+5,2,h-12,'#bd672f');r(x+1,y+h-7,w-2,2,'#542426')
   r(x+1,y,w-2,9,'#230e219e')
   pin(x+5,y+14)
   o(x+w/2,y+h,round(w*.84),3,'#1a102679')
  }
  function chair(x,y,w){
   for(const u of [x+4,x+w-14])leg(u,y+6,100,11)
   cut(x,y,w,34,ink,5);cut(x+2,y+2,w-4,30,'#863820')
   cut(x+3,y+2,w-6,26,honey)
   r(x+5,y+2,w-10,2,rim);r(x+8,y+2,24,1,light)
   for(let i=0;i<12;i++)r(x+6+i*7,y+5+i%6,1,10+i%4*3,i%3?'#72272036':'#ffbe5655')
   cut(x+w/2-20,y+10,40,10,'#ffb458')
   cut(x+w/2-20,y+9,40,10,'#482125')
   cut(x+w/2-18,y+10,36,5,'#231828')
   for(const u of [x+8,x+w-10]){pin(u,y+9);pin(u,y+23)}
   r(x+14,y+31,w-28,1,'#d36525')
  }
  g.save()
  g.imageSmoothingEnabled=false
  // Chair legs sit in the larger pool of reflected light under the table.
  pool(1011,647,178,77,'#210f29c7')
  slab(531,664,882,1100,912,1159,'#3215264d')
  slab(652,705,963,1059,983,1060,'#27142858')
  chair(944,400,89)
  for(const x of [901,1080])leg(x,480,138,18)
  for(const x of [895,1100])leg(x,586,77,20)
  r(901,600,211,17,ink);r(903,602,207,12,'#80341f')
  r(903,610,207,2,'#a55228');r(905,602,205,4,'#41212b')
  // Only the bevel and fascia are permanent. roomBoard paints the top.
  slab(437,603,886,1106,889,1127,ink)
  slab(439,599,888,1104,891,1125,'#9b4926')
  r(890,439,214,2,rim);l(888,440,891,591,'#efa04b',2)
  l(1105,441,1124,593,'#613027',2)
  r(891,592,234,2,rim);r(891,595,234,4,'#8d3f21')
  r(894,595,26,1,'#df7432');r(1076,594,40,1,'#cf682c')
  for(const x of [905,1107])pin(x,597)
  // Woven rush seat inside the front chair's rails.
  cut(963,608,91,57,ink);cut(965,609,87,52,'#80381f')
  cut(972,612,73,43,'#dd8239')
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
   r(973+i*6,635+j*5,5,4,(i+j)%2?'#f8af49':'#be652a')
   if((i+j)%2)r(973+i*6,635+j*5,4,1,light)
  }
  r(978,661,62,2,'#f8a849');r(978,669,65,6,ink);r(978,670,65,2,'#bc5a24')
  chair(962,597,92)
  if(night)pool(1015,672,135,88,'#21152b64')

  // Booth plinth, corner seat and panelling.
  pool(193,643,207,79,'#261228a3')
  slab(574,680,87,364,41,346,'#37192d5a')
  o(89,693,81,7,shadow)
  cut(84,446,273,163,ink)
  r(86,449,268,155,'#79301f');r(89,449,264,11,honey)
  r(89,449,264,2,rim);r(115,450,180,1,'#ffce63')
  for(let i=0;i<12;i++)r(97+i*21,453+i%4,10+i%8,1,'#60231366')
  cut(88,463,262,116,'#441524')
  for(let x=90;x<349;x+=26){
   cut(x,465,25,70,red)
   r(x+2,466,21,2,'#e35929');r(x+1,468,1,46,'#c24a2b')
   r(x+22,470,2,50,'#672022')
   r(x+10,489,5,6,'#852324');r(x+11,490,3,3,'#581f27')
   r(x+11,494,3,1,'#da512d')
  }
  cut(90,523,260,56,'#531727')
  cut(93,526,253,48,'#bb3b20')
  r(105,570,237,2,'#f9873e');r(104,578,241,3,'#c7672d')
  slab(581,695,47,184,26,142,ink)
  slab(584,694,50,182,29,140,'#572721')
  r(47,662,95,32,'#893e25');r(46,662,98,5,honey)
  for(let x=55;x<142;x+=15){
   r(x,668,2,26,'#472026');r(x+2,669,1,19,'#b35627')
   r(x+9,679,1,12,'#6b2a20');pin(x+8,674)
  }
  // A projecting upholstered return follows the seated player's silhouette.
  slab(520,649,103,194,53,141,ink)
  slab(523,643,105,193,56,139,'#ad3220')
  slab(527,641,109,184,61,134,'#c74723')
  for(let y=539;y<640;y+=21){
   const x=108-(y-526)*.41
   r(x,y,62,1,'#aa331c');r(x+2,y+1,47,1,'#e05a255e')
   for(let i=1;i<9;i++)r(x+i*6,y+3,3,1,'#ee7b3650')
  }
  cut(54,640,89,20,'#491624');cut(56,642,85,15,'#a72d1d')
  r(60,642,78,2,'#ef6432');r(58,656,79,1,'#652025')
  slab(446,583,88,108,25,70,ink)
  slab(449,580,89,106,28,68,'#a44c24')
  slab(455,578,93,98,31,47,honey)
  l(90,451,29,575,rim,2)
  cut(25,568,30,128,ink);r(28,576,23,117,'#873a22')
  r(28,576,17,116,'#ac5124');r(29,578,2,110,'#e38035');pin(37,585);pin(37,683)
  slab(464,579,102,113,49,79,ink)
  slab(468,578,103,114,52,77,red)
  slab(578,643,49,80,54,69,ink)
  slab(578,638,51,78,56,67,red)
  l(55,580,60,638,'#d34a29')
  for(let i=0;i<5;i++)l(99-i*10,474+i*21,104-i*9,487+i*22,'#702326',2)
  // Woven lumbar pillow with two bands of stepped diamonds.
  for(let i=0;i<58;i++){
   const x=90+i,y=493-round(i*.22),k=max(0,4-min(i,57-i))
   l(x,y+k,x+13,y+57-k,ink,2)
   if(i<2||i>55)continue
   for(let j=k+2;j<=55-k;j++){
    const z=x+round(j*.22),band=j>=17&&j<=21||j>=31&&j<=35
    const mark=j>22&&j<30&&Math.abs(i%10-5)+Math.abs(j-26)<4
    r(z,y+j,2,1,mark?'#923028':band?'#cc4b28':j<6?'#fff2bd':j>49?'#bf7647':'#f1bc7c')
   }
  }
  // Brushed steel pedestal.
  o(241,674,42,11,'#29162799')
  for(const [y,w,h,c] of [[670,39,14,ink],[669,37,12,'#4e4041'],[667,37,11,'#96756a'],[666,34,9,'#685150']])o(241,y,w,h,c)
  r(232,675,16,2,'#dfad7d')
  cut(231,608,20,60,ink);r(233,610,16,55,'#433544')
  r(235,611,10,54,'#775a54');r(241,616,3,47,'#d7965f')
  r(233,617,16,12,shadow)
  slab(515,611,156,337,135,329,ink)
  cut(136,588,193,33,ink,6)
  cut(138,590,189,28,'#90371e');r(150,613,164,3,'#722721')
  slab(517,609,158,335,137,327,'#b05225')
  for(let j=0;j<6;j++){
   const y=518+15*j,x=158-round(j*3.5),b=334-j
   slab(y,y+13,x,b,x-3,b-1,['#cc6a28','#d77b30','#c96626'][j%3])
   for(let i=0;i<6;i++)r(x+8+26*i,y+2+(i*3+j*5)%11,8+(j+i)%11,1,i%2?'#fbaf5359':'#79232647')
  }
  r(141,607,181,2,rim);r(151,609,162,1,'#f89639')
  l(157,518,136,602,'#ffad48',2)
  pool(218,532,124,85,night?'#ffad04c4':'#ffc94f59')

  // Keep the padding behind the postcard for when someone sits in front of it.
  const seat=document.createElement('canvas');seat.width=49;seat.height=50
  const m=g.getTransform()
  seat.getContext('2d').drawImage(g.canvas,280*m.a+m.e,471*m.d+m.f,49*m.a,50*m.d,0,0,49,50)
  bench.set(g.canvas,seat)
  // Small postcard tucked behind the dish. Leave the vase and mug spots clear.
  cut(282,473,45,47,wood);r(285,475,40,41,'#ebac61')
  r(288,478,34,27,'#9edbcc');o(314,485,5,5,'#fff1a3')
  slab(484,502,300,300,288,316,'#497881');r(288,498,34,6,'#287b85')
  for(const x of [292,296,318])slab(489,501,x,x,x-3,x+3,'#234536')
  r(293,501,12,1,'#c9efc8');r(293,509,20,1,wood);r(312,511,7,1,wood)
  breakfast(g,night)
  // Hanging spun copper shade and enamel pull. The switch and bulb in
  // scenes.js use the centre of the cord and the open bottom of the shade.
  r(211,329,4,93,ink);r(212,331,1,84,'#b47640')
  cut(207,337,12,20,ink);r(209,339,8,16,'#b56121');r(211,340,4,7,light)
  o(213,466,47,11,ink);o(213,466,45,9,'#df6720')
  for(let y=0;y<=41;y++){
   const w=round(46*Math.sqrt(1-((y-40)/41)**2))
   r(213-w,425+y,2*w,1,ink)
   for(const [u,v,c] of [[-.96,-.72,'#bc420e'],[-.72,-.34,'#f4740b'],[-.34,.38,'#fd941d'],[.38,.74,'#df5e0c'],[.74,.96,'#ad3213']]){
    r(213+w*u,425+y,round(w*v)-round(w*u),1,c)
   }
  }
  o(213,469,44,6,'#f57713');o(213,471,39,4,'#ffb82d')
  r(186,451,52,1,'#ffb641');l(196,435,182,447,'#ffe696',3)
  cut(202,412,21,21,ink);r(204,415,17,15,'#a94016');r(206,416,9,14,'#ef8118')
  r(208,416,3,12,light);r(203,429,19,2,'#6d210f');r(207,411,11,6,ink)
  o(213,475,15,5,'#fff078');o(213,475,11,4,'#fffbc2')
  pool(213,474,84,74,night?'#ff9516a4':'#ffc53652')
  if(night)pool(213,492,71,45,'#ffca3555')
  o(213,475,9,3,'#fffbc2')
  // The planter sits on the ledge. Its foliage is a separate moving cel.
  cut(61,423,116,33,ink);cut(63,425,112,29,'#92381e')
  r(66,436,107,14,'#c75e26');r(65,438,108,3,'#f29236')
  r(79,443,94,3,'#70221b');r(78,447,94,2,'#ed8a39')
  r(79,452,94,2,'#6c231c')
  for(const x of [88,116,144,168])pin(x,449)
  g.restore()
 }
 function breakfast(g,night){
  const {box:r,line:l,oval:o}=SceneRaster.pens(g)
  // Keep the toast within the rim of the plate used by the empty state.
  o(262,542,28,15,shadow)
  for(const [y,w,h,c] of [[538,27,16,ink],[538,25,15,'#c58958'],[536,25,14,'#ffedbb'],[536,21,11,'#ad6435'],[537,20,10,'#ffd49a']])o(260,y,w,h,c)
  for(let i=0;i<3;i++){
   const y=534-i*2,x=244+i*2
   panel(g,y-5,y+10,x+3,x+27,x-2,x+22,['#672216','#b24713','#faab35'][i])
   o(x+15,y-5,13,4,['#672216','#b24713','#faab35'][i])
  }
  r(258,530,10,6,'#e17818');r(258,529,10,5,'#ffdc56');r(258,529,9,2,'#fff2ad')
  // Pressed glass. Its outline matches the moving juice cutout.
  o(213,542,13,4,shadow)
  r(201,507,23,33,ink);o(212,539,11,4,ink)
  r(202,508,21,31,'#b9622e');o(212,539,10,3,'#f5ac58')
  r(204,516,17,22,'#ec780e');r(210,516,8,21,'#ffa510')
  o(212,516,9,3,'#ffd736');o(212,516,7,2,'#ffaf10')
  o(212,507,11,5,'#ffebc9');o(212,507,9,4,'#92361e')
  r(203,508,2,30,'#ffedc4');r(206,513,1,12,'#fff3cd');r(220,510,2,29,'#ffe891')
  r(207,540,10,1,'#fff1c0')
  // The Dispatch lies open in two columns with a puzzle on the right.
  for(const side of [0,1]){
   const x=190+side*44
   for(let i=0;i<46;i++){
    const u=x+i,y=555+side*2+round((i-22)**2*.005)+round(i*(side?.075:-.075))
    const edge=u-15
    l(u+3,y+4,edge+3,y+44,shadow,3)
    l(u,y+1,edge,y+43,ink,2)
    l(u,y+1,edge,y+41,'#ac6844',2)
    l(u,y,edge,y+38,i<3||i>42?'#d89665':night?'#ffe199':'#ffdfaf',2)
   }
   const print=(u,v,w,h,c)=>r(x+u-round(v*.39),556+v+side*3,w,h,c)
   print(4,3,36,1,wood);print(4,11,35,1,wood)
   if(!side){
    const title=[[7,4,4,4,7],[7,4,6,4,7],[6,5,5,5,6],[2,5,7,5,5],[6,5,6,5,5]]
    title.forEach((letter,i)=>letter.forEach((row,j)=>{
     for(let k=0;k<3;k++)if(row&(4>>k))print(6+7*i+2*k,5+j,2,1,'#54252a')
    }))
   }else{
    print(5,5,14,4,'#874027')
    for(let i=0;i<3;i++)print(21,5+2*i,15-2*i,1,'#9b5c42')
   }
   for(let i=0;i<8;i++)for(const u of [5,23]){
    if(i<5&&u===5)continue
    print(u,13+i*3,10+(3*i+u)%6,1,'#9b5c42')
   }
   if(side){
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)print(5+i*4,13+j*4,3,3,(i+3*j)%5<2?'#65342b':'#c19268')
   }else{
    for(let j=0;j<13;j++)print(5,13+j,15,1,j<7?'#dda968':'#664333')
    for(let j=0;j<8;j++)print(12-(j>>1),15+j,1+2*(j>>1),1,'#734a37')
   }
  }
  l(300,565,282,596,'#72321d',4);l(300,565,282,596,'#ffbf33',2)
  r(299,564,4,4,'#a83125');r(282,598,2,2,ink)
 }

 const vines=new Map()
 function foliage(night){
  if(vines.has(night))return vines.get(night)
  const art=document.createElement('canvas')
  art.width=190;art.height=180
  const g=art.getContext('2d')
  g.translate(-10,-399)
  const {box:r,line:l}=SceneRaster.pens(g)
  const colors=night?['#1c3029','#394327','#657324','#bc9930','#ffd255']:['#163838','#36633c','#66842b','#adbe36','#ffe666']
  function leaf(x,y,d,k,light){
   const rows=[4,7,8,9,9,9,9,8,8,7,6,5,4,3,2,1]
   for(let j=0;j<rows.length;j++){
    const u=round(x+d*j*k*.64),v=y+round(j*k),w=round(rows[j]*k)
    r(u-w-1,v,2*w+3,2,ink)
    r(u-w,v,2*w+1,1,colors[light])
    r(u-w,v,w,1,colors[light+1])
    if(j>2&&j<11)r(u,v,1,1,colors[light+2])
    if(j===3||j===4)r(u-w+1,v,3,1,colors[light+2])
   }
  }
  for(let i=0;i<9;i++){
   const x=58+i*14,y=410+round(5*sin(i*2.2))
   leaf(x+4,y+12,1,1,0);leaf(x,y+16,-1,1,0)
  }
  for(let i=0;i<10;i++){
   const x=54+i*13,y=409+round(6*sin(i*2.2))
   leaf(x,y,i%2?1:-1,i%3?.98:.77,i%3?1:2)
   leaf(x-1,y+10,i%3?-.8:1,.84,i%4?1:0)
   if(i%2)leaf(x+3,y+21,i%3?1:-1,.9,1)
  }
  for(let x=86;x<170;x+=23)l(x,428,x-2,437,colors[0],3)
  l(71,427,50,472,ink,5);l(50,471,31,559,ink,5)
  for(let i=0;i<10;i++){
   const x=round(60-3.1*i+sin(i*1.7)*3),y=435+12*i
   leaf(x,y,-1,i%2?.85:1,i%3?1:0)
   leaf(x+4,y+4+round(4*sin(i)),i%4?1:-.15,.9,i%2?0:1)
   if(i%3===2)leaf(x-3,y+8,-.5,.82,2)
  }
  leaf(32,554,-1,.92,1)
  vines.set(night,art)
  return art
 }
 function animate(g,s,v,t,night){
  const art=foliage(night)
  const swing=s.calm?0:(s.open.kitchen?3.6:1.25)*(.73*sin(t*1.83)+.32*sin(t*3.07))
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  let top=0,prev=0
  for(let i=49;i<=180;i++){
   const next=round(swing*((i-49)/131)**1.6)
   if(i===180||next!==prev){
    g.drawImage(art,0,top,190,i-top,10+prev,399+top,190,i-top)
    top=i;prev=next
   }
  }
  g.restore()
 }
 return {paint,bare,animate}
})()
