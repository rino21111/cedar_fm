/* Each ingredient goes straight into the kitchen pantry for future pies. */
window.Pantry=(()=>{
 'use strict'
 const {sin,cos,PI,round,max,min}=Math
 const ink='#341b20',sun='#ffe29a',cream='#fff0bf',brass='#d88832'
 const names={
  basil:['Sweet basil','I picked fresh basil from the kitchen window.','Fresh basil from the kitchen window. A little cheese over a leaf keeps it from scorching.'],
  mushroom:['Oyster mushrooms','I picked a cluster of oyster mushrooms from a fallen birch.','Tear the caps into small pieces. Give them room to lose their moisture as the crust rises.'],
  garlic:['Wild garlic','Under the cedars, a patch of wild garlic in bloom.','Thin slices turn nutty in the oven. Tuck them toward the middle for a gentler roast.'],
  chili:['Red chilies','I brought home a packet of dried chilies from the glasshouse.','The little red peppers make hot rings for pizza. A little honey softens the bite.'],
  rosemary:['Rosemary','I picked a few sprigs of rosemary by the spring.','The tips crisp quickly. Leave a little room between the rosemary and the flame.'],
  honey:['Meadow honey','A jar of wildflower honey from the meadow stand.',handWords('Tap the pot after baking and draw the honey over the pie before cutting it.')],
  trout:['Smoked trout','I saved a few flakes of alder-smoked trout for the oven at home.','Moist flakes slow the browning beneath them. Give that side a little longer by the fire.'],
  tomato:['Heirloom tomatoes','I put up a batch of golden tomato sauce.','Choose the gold bowl before spreading the sauce. The extra juice needs more time in the oven.']
 }
 const spots={
  basil:['kitchen','Pick basil',447,102,48,78,465,265,'up'],
  mushroom:['trail','Pick oyster mushrooms',964,285,76,57,1003,368,'up'],
  garlic:['trail','Pick wild garlic',192,247,89,91,239,354,'up'],
  chili:['glasshouse','Take dried chilies',770,230,54,57,817,394,'up'],
  rosemary:['spring','Pick rosemary',661,298,70,94,685,427,'up'],
  honey:['meadow','Take a jar of honey',614,285,94,99,653,398,'up'],
  tomato:['yard','Pick the golden tomatoes',827,409,110,118,807,454,'right']
 }
 // Preserve supplies and their original discovery dates. Only saves from
 // before the garden existed came with basil and mushrooms by default.
 function restore(d){
  if(d.pantryVersion&&!d.garden&&!d.legacyGarden)return
  const harvests=d.garden?.harvests
  const supply=(k,room,day)=>{(d.pantry??={})[k]??={room,day}}
  if(d.legacyGarden||(!d.garden&&!d.pantryVersion)){
   supply('basil','kitchen')
   supply('mushroom','deck')
  }
  for(const k of ['basil','mushroom','chili','rosemary']){
   if(harvests?.[k])supply(k,spots[k][0],harvests[k])
  }
  d.pantryVersion=1
  delete d.garden;delete d.legacyGarden
 }
 const has=(s,k)=>!!s?.discover?.pantry?.[k]
 const id=k=>'pantry-'+k
 function keep(s,k,api){
  if(!s?.discover||!names[k]||has(s,k))return false
  const shelf=s.discover.pantry??={}
  shelf[k]={room:s.room,day:s.day}
  window.Journal?.remember(s,id(k),names[k][1])
  api.save()
  return true
 }
 function items(s,A){
  for(const [key,[room,...args]] of Object.entries(spots)){
   if(room===s.room&&!has(s,key))A(id(key),...args)
  }
 }
 function use(name,s,api){
  const key=Object.keys(spots).find(k=>id(k)===name)
  if(!key||spots[key][0]!==s.room||!keep(s,key,api))return false
  api.hold(key==='tomato'||key==='mushroom'?'pet':'reach',.67)
  api.fx(key==='honey'?'mug':key==='chili'?'page':'cloth',.72)
  api.toast(names[key][1],3700)
  return true
 }
 function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 function oval(g,x,y,w,h,col,a=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill()
 }
 function line(g,k,w,x,y,u,v){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=k;g.stroke()
 }
 function shape(g,k,path){
  g.fillStyle=k;g.fill(new Path2D(path))
 }
 function wash(g,x,y,w,h,...stops){
  const k=g.createLinearGradient(x,y,x+w,y+h)
  stops.forEach((v,j)=>k.addColorStop(j/(stops.length-1),v))
  return k
 }
 function blend(g,k){g.globalCompositeOperation='source-atop';rect(g,-100,-135,200,180,k)}
 // The shade under an ingredient belongs to the shelf, not to his palm.
 // On a journal page it is one soft tone, since two rings read as a target.
 let lifted=false,printed=false
 function shadow(g,r,y=0){
  if(lifted)return
  if(printed){oval(g,1,y-1,r*1.17,r*.19,'#4a30414d');return}
  oval(g,-3,y,r*1.27,r*.25,'#24122351');oval(g,0,y,r,r*.17,'#29112088')
 }
 function knot(g,x,y){
  rect(g,x-1,y,3,2,ink);rect(g,x-1,y,1,1,sun)
 }
 function jar(g,gold){
  const lid=gold?'#d5812b':'#48524f',juice=gold?['#9a3913','#ee7921','#fcb518','#ba480f']:['#702014','#c74d1a','#e26d13','#a6330e']
  shadow(g,10)
  shape(g,ink,'M-10 -2V-19L-7 -23V-28H7V-23L10 -19V-2L7 0H-7Z')
  rect(g,-9,-19,18,17,wash(g,-9,0,18,0,...juice))
  rect(g,-7,-22,14,4,'#ffb748')
  rect(g,-8,-27,16,4,ink);rect(g,-7,-26,14,3,lid)
  rect(g,-6,-26,10,1,sun);rect(g,5,-25,1,2,'#944019')
  for(let k=-5;k<7;k+=3)rect(g,k,-25,1,2,'#39192376')
  rect(g,-9,-17,1,13,'#884733');rect(g,-7,-17,1,12,'#ffefa7bb');rect(g,6,-13,1,9,'#ffcf5b98')
  rect(g,-8,-3,15,1,'#fcb33b');rect(g,-5,-5,4,1,sun)
  rect(g,-6,-16,12,9,'#722718');rect(g,-6,-16,12,8,'#f0c987');rect(g,-4,-16,7,7,'#ffe2a6')
  if(gold){
   oval(g,0,-12,3.5,2,'#462320');rect(g,-1,-13,1,3,'#f0a621')
   oval(g,-1,-15,1.8,1.5,cream);oval(g,2,-14,1.6,1.3,cream)
  }else{
   oval(g,-1,-12,3,2.6,'#e57c17');rect(g,-3,-14,4,1,'#4a662e');rect(g,-2,-12,1,1,cream)
  }
  rect(g,-6,-21,4,1,cream)
  rect(g,-9,-19,17,1,'#ffdb73a4')
  rect(g,-9,-18,1,13,'#ffedc78c');rect(g,7,-18,2,16,'#591b1099')
  rect(g,2,-17,4,11,'#9d542337');rect(g,-7,-17,2,4,'#ffffb9c5')
  rect(g,-8,-9,1,3,'#ffc460');rect(g,-6,-2,12,1,'#652014')
  rect(g,-5,-1,6,1,'#ffd77998');rect(g,4,-21,3,1,'#ffe3b174')
  rect(g,-7,-28,12,1,'#ffe197');rect(g,-6,-27,6,1,'#fffbc6')
 }
 function garlic(g){
  line(g,'#624e2d',3,0,-37,-1,-8)
  for(const [i,x] of [0,-4,4,-6,3,0].entries()){
   const y=-26+4*i
   line(g,'#bb833b',2,0,y-6,x,y)
   oval(g,x,y,4.8,5,'#53291b');oval(g,x,y-1,4.3,4.4,'#cc9567')
   oval(g,x+1,y-1.3,2.8,4,'#fae1ad');oval(g,x,y-2,1.8,3.3,cream)
   rect(g,x-2,y-3,1,4,'#945140');rect(g,x+1,y-4,1,4,'#ded08b')
   rect(g,x-1,y+3,3,1,'#ac6e3e')
  }
  line(g,ink,2,-1,-35,0,-40);rect(g,-5,-33,10,4,ink);rect(g,-4,-33,9,2,'#b83016')
  rect(g,0,-33,4,1,'#ff9a39')
 }
 function pepper(g,x,y,s=1){
  g.save();g.translate(x,y);g.scale(s,1)
  shape(g,'#65171a','M-1 -10Q5 -11 5 -6Q4 1 -6 3Q-1 -1 -2 -6Z')
  shape(g,'#e32b0c','M0 -9Q4 -10 4 -6Q3 -1 -4 1Q1 -2 -1 -6Z')
  line(g,'#ff9834',1.4,2,-7,2,-4);rect(g,1,-7,1,1,cream)
  rect(g,-1,-10,4,2,'#405021');line(g,'#65932e',1,1,-9,3,-13)
  g.restore()
 }
 function paper(g){
  shadow(g,17);g.save();g.transform(1,-.03,.1,1,0,0)
  rect(g,-14,-33,29,34,ink);rect(g,-13,-32,27,31,'#cd853d');rect(g,-11,-31,23,29,'#f7d18b')
  rect(g,-10,-29,21,5,'#354737');rect(g,-7,-28,13,1,cream)
  rect(g,-9,-22,18,16,'#fff1b4')
  for(let i=0;i<13;i++)rect(g,-10+i*1.65,-31,1,1,'#ffe5b6')
  rect(g,10,-29,2,25,'#be682c56');rect(g,-11,-24,2,12,'#ffffc190')
  pepper(g,-2,-12);pepper(g,4,-11,-.78)
  for(let i=0;i<5;i++)rect(g,-8+i*4,-5,2,1,'#81402c')
  g.restore()
 }
 // Low viewing angle over the worktop. The dark heel and the
 // window reflection curve with the glass, as on the utensil crock.
 function preserves(g){
  oval(g,2,.5,14,3.6,'#48172545')
  oval(g,.5,0,10,2.2,'#38202bac')
  shape(g,'#341820','M-10 -4V-17Q-10 -20 -7 -21V-26H7V-21Q10 -20 10 -17V-4C10 2 -10 2 -10 -4')
  shape(g,wash(g,-9,0,18,0,'#8c391b','#ffb232','#e07712','#aa3609','#6f2420'),
   'M-9 -4V-17L-6 -21V-23H6V-21L9 -17V-4C9 0 -9 0 -9 -4')
  oval(g,0,-18,8.3,1.6,'#ffb235')
  oval(g,0,-18,7.1,1,'#ef8419')
  shape(g,wash(g,-9,0,18,0,'#b15b28','#fff4b1','#ffd987','#b25b24','#713024'),
   'M-9 -15Q0 -13 9 -15V-6Q0 -3 -9 -6Z')
  oval(g,0,-10,3.3,3.1,'#bf4f12');oval(g,-1,-10,2.5,2,'#ff9f12')
  line(g,'#405623',1.2,-2,-12,1,-13)
  line(g,'#83310b',1,7,-16,7,-5)
  line(g,'#ffefafcc',1.1,-7,-16,-7,-4)
  line(g,'#fffbd9',1.5,-7,-17,-6,-19)
  line(g,'#ffa226',1,-6,-3,2,-2)
  oval(g,0,-23,8.6,1.8,ink)
  rect(g,-8,-27,16,4,ink)
  rect(g,-7,-26,14,3,wash(g,-7,0,14,0,'#946541','#ffdc82','#a87a48','#594037'))
  oval(g,0,-27,8.1,1.9,ink);oval(g,0,-27,7,1.15,'#d39956')
  line(g,'#ffe5a1',1,-7,-26,3,-26)
 }
 function tin(g){
  if(printed)oval(g,.6,-1.7,15.8,3.6,'#4a30414d')
  else{oval(g,1,0,18,3.7,'#31122350');oval(g,0,-1,15.5,3,'#290e1d92')}
  const brass=wash(g,-15,0,30,0,'#70432c','#ffdd9a','#b07c4b','#e9b76e','#5d301d')
  oval(g,0,-3,15.4,3.6,ink);rect(g,-15,-12,30,10,ink)
  oval(g,0,-3.5,14.4,2.8,brass)
  shape(g,wash(g,-14,0,28,0,'#163737','#78b193','#26655e','#164340','#122129'),
   'M-14 -12H14V-4Q0 -.7 -14 -4Z')
  if(printed){g.save();g.translate(-.2,.75);g.scale(.92,.92)}
  shape(g,'#ffc878','M-8 -9L-4 -7Q2 -11 7 -6Q1 -3 -4 -6L-8 -5Z')
  if(printed){
   // Big enough on the page for the label to be read as a trout.
   shape(g,'#e08a4c','M-3 -5.2Q2 -4 6.4 -6Q2 -2.7 -3 -5.2Z')
   shape(g,'#ffc878','M-1.4 -8.9L1.2 -10.2L2.6 -8.7Z')
   for(const [x,y] of [[-2,-7.1],[-.3,-7.9],[1.1,-7.2],[2.5,-8],[-3.2,-6.6]])oval(g,x,y,.27,.27,'#8e3a22')
   line(g,'#a3522c',.35,4.1,-7.9,3.7,-5.3);oval(g,5.3,-6.9,.42,.42,ink);g.restore()
  }else rect(g,3,-7,1,1,ink)
  oval(g,0,-12,15.5,3.7,ink);oval(g,0,-12,14.5,3,brass)
  oval(g,1,-12,12,2,'#7c4832');oval(g,1,-12,10,1.3,'#b27b4a')
  oval(g,-5,-12,4,1.1,'#ffdf99')
  if(printed){
   oval(g,4.6,-12,3.4,1.15,'#5e3525');oval(g,4.6,-12.2,3.1,.95,'#f2cd8a');oval(g,5.5,-12.2,1.5,.45,'#7c4832')
  }
  if(printed){
   // The light follows the round of the rim on a picture this large.
   for(const [y,r,k] of [[-12,3.45,'#fff2bc'],[-3.5,2.35,'#ffe3a4']]){
    g.beginPath();g.ellipse(0,y,14.6,r,0,PI*.6,PI*.8);g.lineWidth=.45;g.strokeStyle=k;g.stroke()
   }
   return
  }
  line(g,'#fff2bc',1,-12,-10,-4,-9)
  line(g,'#f7d387',.85,-11,-3,0,-2)
 }
 function plantPot(g,w){
  shadow(g,w)
  const k=wash(g,-w,0,w*2,0,'#76301e','#e38339','#b1562c','#552126')
  shape(g,ink,'M-'+w+' -20L-'+(w-3)+' 0H'+(w-3)+'L'+w+' -20Z')
  rect(g,-w+3,-19,w*2-6,17,k);rect(g,-w,-19,w*2,5,ink);rect(g,-w+1,-18,w*2-2,3,k)
  rect(g,-w+3,-18,w*1.5,1,sun);oval(g,0,-19,w-1,2.4,'#441c19')
  rect(g,-w+6,-12,1,7,'#ef9251')
 }
 function blade(g,x,y,length,a,wide,mode=0){
  g.save();g.translate(x,y);g.rotate(a);g.scale(wide/5,length/22)
  shape(g,'#17281e','M0 1C-8 -8 -5 -16 2 -23Q10 -8 0 1Z')
  shape(g,mode?'#296045':'#437525','M0 0C-6 -8 -4 -16 2 -21Q8 -10 0 0Z')
  shape(g,mode?'#65a055':'#95ae32','M0 -4Q-3 -13 2 -21L2 -15L0 -10Z')
  line(g,mode?'#a5c66c':'#e4d74f',.8,0,-8,2,-19);g.restore()
 }
 function rosemary(g,wild,taken){
  if(!wild)plantPot(g,16)
  const y=wild?0:-19
  for(let i=0;i<17;i++){
   const a=sin(i*27)*.94,x=cos(i)*10
   g.save();g.translate(x,y);g.rotate(a)
   const count=taken?6:8+i%5
   line(g,'#412d1d',2,0,0,0,-3*count)
   for(let j=0;j<count;j++)for(let k of [-1,1]){
    const v=-j*3+sin(j*i*843)*1.3,dy=v-5-2*cos(i+j),u=k*(3.5+sin(i*4+j))
    line(g,'#15331e',2.5,0,v,u,dy)
    line(g,(k+i)%3?'#518133':'#b0ac3f',1.58,0,v,u,dy-1)
    if((i+j)%7===1)rect(g,u,dy,1,2,'#e5d965')
    if(j>6&&(i+j)%8===0){
     rect(g,k*4,v-7,3,3,'#67449c');rect(g,k*4,v-8,2,2,'#d3bafa')
    }
   }
   g.restore()
  }
 }
 function chili(g){
  plantPot(g,12)
  for(let i=0;i<8;i++){
   const x=sin(i*21)*15,y=-26-i*3
   line(g,'#375122',1.5,0,-17,x,y)
   for(let j=0;j<3;j++)blade(g,x,y,10+j*2,j-1,3.4,i%2)
   if(i%2===1)pepper(g,x,y+9,i%3?1:-1)
  }
 }
 // Art is placed in the scenery before moonlight and weather. The
 // picking animation changes only the fruit, flowers or jar on that
 // same plant or stall, keeping branches and shadows in place.
 const wild={
  yard:   ['tomato',880,510,99,99,[12,12,591,580]],
  trail:  ['garlic',237,325,88,64,[636,71,598,488]],
  spring: ['rosemary',692,361,74,60,[6,679,615,481]],
  meadow: ['honey',660,382,88,91,[631,617,609,611]]
 }
 const garden=new Map()
 function variant(r,s){
  const stage=wild[r]&&Scene.art('harvest')?(has(s,wild[r][0])?'picked':'full'):''
  return r==='trail'&&stage&&has(s,'mushroom')?stage+'-log':stage
 }
 function harvest(p,k){
  if(k==='honey'){
   // The middle jar leaves a patch of sunlight on the plank.
   p.clearRect(878,888,115,119)
   p.beginPath();p.moveTo(879,1007);p.lineTo(993,1007);p.lineTo(984,1024);p.lineTo(887,1024)
   p.closePath();p.clip();p.clearRect(876,1006,120,18)
   return
  }
  const cut=(points)=>{
   p.beginPath()
   for(const [x,y] of points)p.lineTo(x,y)
   p.closePath();p.fill()
  }
  if(k==='garlic'){
   p.globalCompositeOperation='destination-out'
   p.fillStyle='#000'
   cut([[620,55],[1240,55],[1240,334],[1084,308],[985,269],[963,235],[932,202],
    [876,253],[835,303],[799,251],[753,237],[620,234]])
   return
  }
  // A few small tomatoes still ripening after the gold ones are picked.
  // Keep the highlights and cast shadows, drawing the leaves that were
  // behind the two front trusses only when the fruit has been lifted.
  if(k==='tomato'){
   const leaf=(x,y,u,v,w,h)=>{
    p.save();p.beginPath();p.ellipse(x,y,w*.47,h*.46,-.25,0,2*PI);p.clip()
    p.drawImage(Scene.art('harvest'),u,v,117,117,x-w*.5,y-h*.5,w,h)
    p.restore()
   }
   leaf(406,422,127,382,132,125)
   leaf(497,502,234,268,112,99)
  }
  const c=p.canvas
  let data
  try{data=p.getImageData(0,0,c.width,c.height)}
  catch(e){if(e.name==='SecurityError')return;throw e}
  const d=data.data
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   const x=i/4%c.width+12,y=Math.floor(i/4/c.width)+12
   const red=d[i],green=d[i+1],blue=d[i+2]
   if(k==='tomato'){
    if(y<187||x<94||x<224&&y<254)continue
    const a=min(1,max(0,(red-green-3)/37))
    const light=.52*green+.48*red
    d[i]+=(light*.73+blue*.12-red)*a
    d[i+1]+=(light*.84-green)*a
    d[i+2]+=(light*.24+blue*.59-blue)*a
   }else if(blue>green&&red>green){
    d[i]=green*.84;d[i+1]=green*.96;d[i+2]=green*.47
   }
  }
  p.putImageData(data,0,0)
 }
 // The refined driveway is drawn in flat pixels. Settle the painted
 // bush into the inks of the ferns around it: solid edges, a short ramp
 // of greens for the leaves, one of oranges for the fruit and one for the stake.
 const leafInk=['#14292f','#1f4a40','#32764a','#639e46','#92a54c','#dbce55']
 const fruitInk=['#4a1c26','#8f3320','#cf5120','#f5822b','#ffc65a']
 const woodInk=['#38182b','#6b3a2c','#9a5f3a','#cf9355']
 function flatten(c){
  const g=c.getContext('2d'),w=c.width,h=c.height
  let image
  try{image=g.getImageData(0,0,w,h)}
  catch(e){if(e.name==='SecurityError')return;throw e}
  const d=image.data,rgb=ramp=>ramp.map(k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)))
  const greens=rgb(leafInk),browns=rgb(woodInk),reds=rgb(fruitInk)
  const solid=Uint8Array.from({length:w*h},(_,i)=>d[i*4+3]>118)
  const tone=(v,cuts)=>{let n=0;while(n<cuts.length&&v>cuts[n])n++;return n}
  for(let i=0;i<w*h;i++){
   const j=i*4
   if(!solid[i]){d[j+3]=0;continue}
   const x=i%w,red=d[j],green=d[j+1],light=red*.3+green*.59+d[j+2]*.11
   const wood=red>green*1.2&&red>58&&red-d[j+2]<92
   const warm=!wood&&(red>green*1.34&&red>74||red>176&&red>green*1.07)
   const edge=!x||x===w-1||i<w||i>=w*(h-1)||!solid[i-1]||!solid[i+1]||!solid[i-w]||!solid[i+w]
   let k=wood?browns[tone(light,[52,82,120])]:warm?reds[tone(light,[44,72,108,164])]:greens[tone(light,[34,60,88,122,168])]
   if(edge)k=warm?reds[0]:light>110?greens[2]:greens[0]
   d[j]=k[0];d[j+1]=k[1];d[j+2]=k[2];d[j+3]=255
  }
  g.putImageData(image,0,0)
 }
 function rooted(r,s){
  const flat=r==='yard'&&s.yardArt==='refined'
  const tag=r+variant(r,s)+(flat?'-flat':'')
  if(garden.has(tag))return garden.get(tag)
  const [k,x,y,w,h,area]=wild[r]
  const c=SceneRaster.illustration(Scene.art('harvest'),area,w,h,has(s,k)?p=>harvest(p,k):null)
  const g=c.getContext('2d')
  g.globalCompositeOperation='source-atop'
  // Sun hits the crown. The foliage around the roots is in deep shade.
  const light=g.createLinearGradient(0,0,c.width*.16,c.height)
  const stand=k==='honey'
  light.addColorStop(0,stand?'#ffda693a':'#ffe4290d')
  light.addColorStop(.46,stand?'#94412217':'#1025060e')
  light.addColorStop(1,stand?'#211f383e':'#101b1462')
  rect(g,0,0,c.width,c.height,light)
  if(flat)flatten(c)
  // Let painted leaves and flowers break the silhouette. These masks
  // follow the actual front edges of the fern, log and moss in world space.
  g.globalCompositeOperation='destination-out'
  g.scale(SceneRaster.scale,SceneRaster.scale)
  g.translate(-round(x*SceneRaster.scale-Math.floor(c.width/2))/SceneRaster.scale,
              -round(y*SceneRaster.scale-c.height)/SceneRaster.scale)
  if(r==='yard'){
   shape(g,'#000','M820 510L830 476L842 494L846 483L848 496L856 492L857 500L861 497L866 498L870 496L877 502L878 500L880 497L886 493L893 496L895 504L899 501L898 499L903 500L903 498L906 497L905 494L909 496L912 494L910 492L916 493L914 490L922 491L929 488L945 492V530H820Z')
   shape(g,'#000','M837 482L837 461L839 451L840 466L842 469L841 479L840 495Z')
  }else if(r==='spring'){
   shape(g,'#000','M633 365L655 361L676 354L693 349L701 348L709 341L718 336L724 334L740 337V375H633Z')
  }else if(r==='trail'){
   shape(g,'#000','M182 322L202 320L207 321L214 319L217 323L232 324L235 320L240 320L244 324L271 320L284 315L290 332H182Z')
  }
  garden.set(tag,c)
  return c
 }
 function landscape(g,r,s){
  if(!variant(r,s))return
  if(r==='trail'&&!has(s,'mushroom'))object(g,'mushroom',1002,335,.94,false,false,true)
  const [,x,y,w]=wild[r],cel=rooted(r,s)
  g.save()
  if(r==='meadow'){
   // Shadow cast by the roof, then the feet in the grass.
   oval(g,x+8,y-4,42,9,'#2b222848',-.07)
   oval(g,x+1,y-3,38,5,'#19152c4e')
   for(const dx of [-30,29])oval(g,x+dx,y-4,8,3,'#223118a3')
  }else{
   const shade=g.createRadialGradient(0,0,0,0,0,w*.49)
   shade.addColorStop(0,'#10132397');shade.addColorStop(.58,'#15152656');shade.addColorStop(1,'#11162900')
   g.save();g.translate(x+2,y-(r==='yard'?17:6));g.scale(1,.20)
   rect(g,-w/2,-w/2,w,w,shade);g.restore()
  }
  SceneRaster.stamp(g,cel,x,y,Math.floor(cel.width/2),cel.height)
  g.restore()
 }
 // The driveway bed is close to the viewer. Preserve its fully lit
 // pixels before drawing either walker, then restore only the leaf mask.
 let near,overlap=false
 function foreground(g,s){
  overlap=false
  if(s.room!=='yard'||!variant(s.room,s))return
  if(![s.p,s.dog].some(a=>a&&a.x>766&&a.y>386))return
  const cel=rooted('yard',s)
  if(!near){
   near=document.createElement('canvas')
   near.width=cel.width;near.height=cel.height
  }
  const a=near.getContext('2d'),x=round(880*SceneRaster.scale)-Math.floor(near.width/2),y=round(510*SceneRaster.scale)-near.height
  a.globalCompositeOperation='copy'
  a.drawImage(g.canvas,x,y,near.width,near.height,0,0,near.width,near.height)
  a.globalCompositeOperation='destination-in';a.drawImage(cel,0,0)
  overlap=true
 }
 function over(g,s){
  if(overlap&&s.room==='yard')SceneRaster.stamp(g,near,880,510,Math.floor(near.width/2),near.height)
 }
 // A broken piece of birch at the shaded edge of the path. The fanned
 // shelves run up the bark, away from the red ground mushrooms.
 function birch(g){
  shadow(g,34,-2)
  const bark=wash(g,0,-26,0,26,'#dbad66','#89613b','#4d331f','#281922')
  shape(g,'#211822','M-39 -19L-32 -24L30 -29L38 -23L36 -7L-22 1L-36 -2Z')
  shape(g,bark,'M-38 -18L-32 -23L29 -28L37 -23L35 -8L-22 -1L-35 -3Z')
  for(let j=0;j<24;j++){
   const x=j*37%57-24,y=-21+j%14-x*.105
   rect(g,x,y,2+j%9,1+j%2,j%3?'#321c1e99':'#ffdfa772')
  }
  for(const [w,c] of [[10,'#24191a'],[8.5,'#ba7a45'],[7,'#713d27'],[6,'#e1a05b'],[4,'#a0592b'],[3,'#df9554']])oval(g,-29,-12,w*.9,w,c)
  line(g,'#5c331e',1.2,-32,-3,-30,-12)
  for(let j=0;j<35;j++){
   const x=round(sin(j*5)*31),y=j%3?-5+sin(j)*3:-22
   oval(g,x,y,1+j%4,1+j%3,['#27301c','#635d1f','#495017','#999431'][j%4])
  }
  caps(g)
  for(let j=0;j<6;j++){
   const x=30+j*2
   line(g,j%2?'#424814':'#94a331',1.7,x,-1,x+sin(j)*6,-5-j%3*4)
  }
 }
 // The page is large enough to show how oyster mushrooms really grow: wavy
 // fans on short stems, one above another, along a length of birch.
 function oysters(g){
  shadow(g,34,-1)
  // Pale bark, darker as it turns under, with the breaks birch always has.
  const log='M-37 -17Q-37 -21 -31 -21L33 -24Q38 -24 38 -13Q38 -3 33 -2L-31 1Q-37 1 -37 -9Z'
  g.save();g.lineWidth=1.3;g.strokeStyle=ink;g.lineJoin='round';g.stroke(new Path2D(log))
  shape(g,wash(g,0,-24,0,25,'#fff3d6','#e6d3b4','#b59b86','#6d5452'),log)
  g.clip(new Path2D(log))
  for(let j=0;j<40;j++){
   const x=-24+j*23%61,y=-22+j*37%101*.2
   oval(g,x,y,1+j%4*.8,.42,j%3?'#5a4340b8':'#fffaea9c')
  }
  for(const [x,y] of [[-17,-14],[29,-8],[8,-4]]){
   shape(g,'#3a2628',`M${x-4} ${y+1}Q${x} ${y-3} ${x+4} ${y+1}Q${x} ${y} ${x-4} ${y+1}Z`)
  }
  g.restore()
  oval(g,-32,-10,5.9,11.4,ink);oval(g,-32,-10,5.2,10.6,'#e2cfae')
  for(const [r,k] of [[.86,'#c98f56'],[.7,'#e8b578'],[.52,'#c98f56'],[.36,'#dda668'],[.17,'#9c623a']])oval(g,-32,-10,5.2*r,10.6*r,k)
  oysterCaps(g)
  for(const [x,n] of [[-24,5],[-4,4],[17,5],[32,6]])for(let j=0;j<n;j++){
   oval(g,x+j*2.4-4,-.6-j%2*1.1,1.9,1.25,['#3c4a1c','#6d7d28','#98a43a'][j%3])
  }
 }
 function oysterCaps(g){
  const pt=(cx,cy,a,x,y)=>[cx+x*cos(a)-y*sin(a),cy+x*sin(a)+y*cos(a)]
  const fill=(points,col)=>{
   g.beginPath();points.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=col;g.fill()
  }
  const cap=(x,y,r,a,seed,tone)=>{
   const [bx,by]=pt(x,y,a,0,r*1.02),edge=[],under=[]
   for(let i=0;i<48;i++){
    const u=i/48*PI*2,w=1+.045*sin(u*5+seed)+.03*sin(u*9+seed*2)
    edge.push(pt(x,y,a,cos(u)*r*w,sin(u)*r*.42*w))
   }
   for(let i=0;i<=24;i++)under.push(edge[i])
   under.push([bx-1.9,by],[bx+1.9,by])
   // Outline, gills running into the stem, then the cap itself.
   for(const p of [under,edge]){
    g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.lineWidth=1.25;g.lineJoin='round';g.strokeStyle='#3b2226';g.stroke()
   }
   fill(under,wash(g,x,y,0,r,'#a4765b','#f0d6ae','#fbe8c6'))
   for(let i=1;i<24;i+=1.6){
    const q=edge[round(i)];line(g,'#9b6d5478',.42,q[0],q[1],bx+(q[0]-bx)*.12,by-1.6)
   }
   const [top,mid,low]=tone
   fill(edge,wash(g,x-r*.5,y-r*.42,r*.7,r*.95,top,mid,low))
   // A dimple where the stem meets it, and the thin rim catching light.
   const [dx,dy]=pt(x,y,a,r*.06,r*.1)
   oval(g,dx,dy,r*.45,r*.13,'#4d2e2f33',a);oval(g,dx,dy+r*.03,r*.27,r*.07,'#4d2e2f40',a)
   for(let i=27;i<40;i++)line(g,'#fff4d8c4',.5,...pt(...edge[i],0,0,.5),...pt(...edge[i+1],0,0,.5))
   for(let i=4;i<21;i++)line(g,'#fdebc8',.55,...edge[i],...edge[i+1])
  }
  const pale=['#f6e3c3','#d2b190','#94705f'],warm=['#e9cda4','#b98d6d','#7c5548'],deep=['#cfac89','#9a725d','#664343']
  for(const c of [[3,-41,14,-.05,1,deep],[-12,-34,11.5,-.3,3,warm],[19,-35,12.5,.24,5,warm],
   [5,-30,12.5,.03,2,pale],[-17,-24,9,-.32,6,deep],[24,-24,9.5,.28,4,pale],[-5,-20.5,9.5,-.12,7,warm],[11,-18.5,9.5,.12,8,pale]])cap(...c)
 }
 function caps(g){
  for(const [x,y,r,k] of [[6,-24,15,-.1],[-7,-21,11,-.6],[21,-22,13,.4],[8,-18,13,.09],[25,-15,9,.4],[-7,-14,9,-.53],[9,-9,10,-.18]]){
   g.save();g.translate(x,y);g.rotate(k)
   oval(g,1,1,r,r*.39,'#331d20aa')
   oval(g,0,-3,r*.88,r*.43,'#4f2d21')
   oval(g,0,-4,r*.79,r*.44,'#eba960')
   for(let j=-3;j<=3;j++)line(g,'#93552e',.88,j*.13*r,1,j*r*.245,-r*.5)
   oval(g,0,-r*.55,r,r*.4,'#633b29')
   oval(g,0,-r*.57,r-.5,r*.36,wash(g,0,-r,0,r*.68,'#ffe8af','#fdd189','#b17449'))
   oval(g,-1,-r*.65,r*.77,r*.22,'#be8452')
   oval(g,-2,-r*.7,r*.47,r*.14,'#946445')
   rect(g,-r*.68,-r*.83,r*.5,1,'#ffefb9')
   g.restore()
  }
 }
 function handful(g,k){
  lifted=true
  try{inHand(g,k)}finally{lifted=false}
 }
 // What he holds up is cut from the same painting he picked it from:
 // [sheet,area,width,height,outline]. Basil is lifted off its bowl by color.
 const jarEdge='M15 10H95V36H92V41Q103 45 103 57V116Q102 128 90 129H18Q7 128 6 116V57Q6 45 17 41V36H15Z'
 const held={
  basil:['peel',[1300,590,212,212],21,21],
  garlic:['harvest',[640,82,590,470],27,23],
  rosemary:['planters',[860,20,140,300],13,28,
   'M45 6H96L93 42L114 48L111 63L90 90L123 99L99 129L135 150L102 174L120 198L90 252L87 300H75L72 252L30 210L57 180L18 144L54 132L12 93L54 96L30 51L63 54Z'],
  honey:['harvest',[883,895,108,131],14.5,17.6,jarEdge],
  tomato:['harvest',[210,170,120,120],23,23,
   'M16 46L25 32L43 39L44 20L52 13L56 18L74 12L68 25L70 35L86 29L78 40Q104 47 104 71Q103 104 62 105Q18 104 17 74Q17 56 28 48Z']
 }
 // The light on him is soft enough to keep his face readable. Bright fruit
 // needs a little more shade than that, or it glows in the dark.
 const grips={}
 let dark=false
 function grip(k){
  const tag=k+(dark?'-night':'')
  if(grips[tag])return grips[tag]
  const [sheet,area,w,h,edge]=held[k],art=Scene.art(sheet)
  if(!art)return
  const c=SceneRaster.illustration(art,area,w,h),a=c.getContext('2d')
  if(edge){
   a.save();a.scale(c.width/area[2],c.height/area[3])
   a.globalCompositeOperation='destination-in';shape(a,'#000',edge);a.restore()
  }
  const frame=a.getImageData(0,0,c.width,c.height),d=frame.data
  for(let i=0;i<d.length;i+=4){
   const leaf=k!=='basil'||d[i+1]>d[i]*1.02&&d[i+1]>d[i+2]*1.3
   d[i+3]=leaf&&d[i+3]>120?255:0
  }
  a.putImageData(frame,0,0)
  if(dark){
   a.globalCompositeOperation='source-atop'
   a.fillStyle='#1a1a4080';a.fillRect(0,0,c.width,c.height)
  }
  return grips[tag]=c
 }
 function inHand(g,k){
  if(k==='mushroom'){g.scale(.46,.46);g.translate(-3,14);oysterCaps(g);return}
  if(k==='chili'){g.scale(.67,.67);paper(g);return}
  const c=held[k]&&grip(k)
  if(!c){if(held[k])Scene.load(held[k][0]);return}
  const [,,w,h]=held[k]
  g.save();g.imageSmoothingEnabled=false
  if(k==='rosemary'){
   for(const lean of [-.24,.27]){
    g.save();g.rotate(lean);g.drawImage(c,-w/2,-h+5,w,h);g.restore()
   }
  }else g.drawImage(c,-w/2,-h+(k==='basil'?6:3),w,h)
  g.restore()
 }
 function basilLeaves(g){
  shadow(g,18)
  for(const [x,y,a] of [[-11,-13,-.9],[8,-15,.86],[0,-22,.16],[-7,-11,-1.22],[5,-11,1.07]]){
   g.save();g.translate(x,y);g.rotate(a)
   oval(g,0,-1,8.5,13,'#243119')
   oval(g,0,-1,8,12.5,wash(g,-8,1,16,0,'#54791c','#97c13e','#447518','#2b4516'))
   line(g,'#d0de60',.83,0,-12,0,15)
   for(let i=0;i<3;i++)for(const side of [-1,1])line(g,'#e2e97a8a',.75,0,i*4-2,side*6,i*4-6)
   g.restore()
  }
 }
 const cache=new Map()
 // A narrow grounded shadow follows the same plane as the windowsill,
 // deck and counter. The garlic hangs in front of the window stile.
 function object(g,k,x,y,scale,night=false,taken=false,scene=false,journal=0){
  const tag=[k,scale,+night,+scene,journal].join('/')
  if(!cache.has(tag)){
   const crops={
    chili:['planters',[77,13,482,596],38,51],
    rosemary:['planters',[635,13,558,594],57,61],
    garlic:['planters',[779,628,291,568],20,42],
    honey:['harvest',[883,895,108,131],17,22]
   }
   const spec=!scene&&!journal&&crops[k]
   if(spec){
    const [asset,area,w,h]=spec
    const el=SceneRaster.illustration(Scene.art(asset),area,w,h)
    const c=el.getContext('2d')
    c.globalCompositeOperation='source-atop'
    const light=wash(c,0,0,el.width*.42,el.height,night?'#1b1c392a':'#ffce600d','#58231608','#31121f57')
    rect(c,0,0,el.width,el.height,light)
    if(night)rect(c,0,0,el.width,el.height,k==='chili'||k==='garlic'?'#42223a52':'#15173792')
    cache.set(tag,{el,ax:round(el.width/2),ay:el.height-1})
   }else{
    const el=document.createElement('canvas'),unit=scale*(journal||SceneRaster.scale)
    el.width=round(124*unit);el.height=round(122*unit)
    const c=el.getContext('2d')
    c.scale(unit,unit);c.translate(62,108)
    printed=!!journal
    switch(k){
     case 'basil':basilLeaves(c);break
     case 'mushroom':journal?oysters(c):birch(c);break
     case 'garlic':garlic(c);break
     case 'chili':scene?paper(c):chili(c);break
     case 'honey':jar(c,true);break
     case 'tomato':journal?jar(c,false):preserves(c);break
     case 'rosemary':rosemary(c,scene,taken);break
     case 'trout':tin(c);break
    }
    printed=false
    if(night)blend(c,scene?'#131c3c59':'#26113352')
    cache.set(tag,{el,ax:round(62*unit),ay:round(108*unit)})
   }
  }
  const {el,ax,ay}=cache.get(tag)
  if(!journal){
   if(['chili','rosemary','honey'].includes(k)&&!scene){
    const w=k==='chili'?10:k==='rosemary'?17:8
    oval(g,x+2,y,w*1.37,2.7,'#48202462');oval(g,x,y,w,1.35,'#32121cbd')
   }
   SceneRaster.stamp(g,el,x,y,ax,ay)
  }else g.drawImage(el,x-ax/journal,y-ay/journal,el.width/journal,el.height/journal)
 }
 function under(g,s,v,t,night){
  dark=!!night&&!['kitchen','glasshouse'].includes(s.room)
  foreground(g,s)
  const owned=k=>has(s,k)
  if(s.room==='meadow'&&!night&&!s.calm&&s.rain<.31)for(let i=1;i<=4;i++){
   // Bees visit the flowers at either side of the stall.
   const x=660+(i%2?1:-1)*(60+sin(t*1.1+i)*13)
   const y=319+cos(t*2+i*6.7)*25+sin(i*47+t*8)*2
   rect(g,x,y,2.5,1.4,'#341510');rect(g,x+1,y,1,1.3,'#f8b61d')
   rect(g,x,y-1,1.5,.6+.72*sin(t*18)**2,'#fff0b798')
  }
  if(s.room==='glasshouse'&&!owned('chili'))object(g,'chili',797,288,.83,false,false,true)
 }
 function furnishings(g,s,v,t,night){
  const owned=k=>has(s,k)
  if(s.room==='kitchen'){
   if(owned('garlic')){
    line(g,ink,2.2,311,30,311,65);line(g,'#db9954',.82,311,32,311,65)
    rect(g,309,30,5,4,'#44211d');rect(g,310,30,2,2,sun)
    object(g,'garlic',311,102,1.12,night)
   }
   if(owned('tomato'))object(g,'tomato',724,70,.82,night)
   if(owned('trout'))object(g,'trout',755,104,.75,night)
  }
  if(s.room==='deck'){
   if(owned('honey'))object(g,'honey',871,240,.78,night)
  }
 }
 // These four have a proper painting elsewhere in the game. The journal
 // samples it at the page's own size: [sheet,area,width,height,foot].
 const portraits={
  basil:['peel',[1284,574,244,244],74,74,81],
  garlic:['planters',[779,628,291,568],43,83,85],
  chili:['planters',[77,13,482,596],64,79,83],
  rosemary:['planters',[635,13,558,594],74,79,83],
  honey:['harvest',[883,895,108,131],54,65.5,77],
  tomato:['harvest',[883,895,108,131],54,65.5,77]
 }
 // The preserves go in the same jar as the honey, with a darker lid,
 // a redder filling and a tomato in place of the bee.
 function relabel(a,z){
  a.save();a.scale(z,z);a.globalCompositeOperation='source-atop'
  rect(a,0,35,108,96,'#b0200f5c')
  rect(a,0,0,108,35,'#1b4a4599')
  // Paper over the bee, but keep the torn edge of the printed label.
  a.beginPath();a.roundRect(30,67,54,34,5);a.fillStyle='#efd5a0';a.fill()
  rect(a,33,68,46,1,'#f9e8bd');rect(a,33,99,46,1,'#cfa86c')
  oval(a,57,86,13,11,'#7d1e10');oval(a,57,85,12,10,'#d63d1a');oval(a,54,83,7,6,'#f0662a')
  rect(a,50,79,4,3,'#ffd49a')
  shape(a,'#40601f','M57 72L60 76L67 75L62 79L63 83L57 79L51 83L52 79L47 75L54 76Z')
  a.restore()
 }
 function portrait(g,k){
  const [sheet,area,w,h,foot]=portraits[k],art=Scene.art(sheet)
  if(!art)return
  const fine=g.getTransform().a,unit=fine/SceneRaster.scale
  const c=SceneRaster.illustration(art,area,w*unit,h*unit),a=c.getContext('2d')
  if(k==='basil'){
   // Lift the enamel bowl off the baker's table.
   a.globalCompositeOperation='destination-in'
   oval(a,c.width/2,c.height/2,c.width*.485,c.height*.485,'#000')
  }
  if(sheet==='harvest'){
   // Cut the jar away from the garden behind the stall.
   const z=c.width/area[2]
   a.save();a.scale(z,z);a.globalCompositeOperation='destination-in'
   shape(a,'#000',jarEdge)
   a.restore()
  }
  const frame=a.getImageData(0,0,c.width,c.height),d=frame.data
  for(let i=3;i<d.length;i+=4)d[i]=d[i]>140?255:0
  a.putImageData(frame,0,0)
  if(k==='tomato')relabel(a,c.width/108)
  if(k==='basil')oval(g,58,foot-34,37,36,'#4a304147')
  else if(k!=='garlic')oval(g,57,foot-1.5,w*.33,3.6,'#4a30414d')
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(c,round((56-w/2)*fine)/fine,foot-h,c.width/fine,c.height/fine);g.restore()
 }
 function keepsakes(s){
  const layout={basil:[2.1,84],mushroom:[1.3,79],garlic:[1.76,79],chili:[1.21,81],rosemary:[1.14,81],honey:[2.34,75],tomato:[2.34,75],trout:[2.92,64]}
  return Object.keys(names).filter(key=>has(s,key)).map(k=>{
   const {room,day}=s.discover.pantry[k]
   const note=names[k][2]
   return {id:id(k),title:names[k][0],kind:'Pantry',room,day,note,
    fine:2,...(portraits[k]&&{sheet:portraits[k][0]}),paint(g){
    if(portraits[k]){portrait(g,k);return}
    const [scale,y]=layout[k];object(g,k,56,y,scale,false,false,false,g.getTransform().a)
   }}
  })
 }
 Discover.add({items,use,under,over,furnishings,keepsakes})
 return {handful,has,keep,restore,variant,landscape,get ids(){return Object.keys(names)}}
})()
