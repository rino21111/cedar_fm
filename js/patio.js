/* The summer table sits against the rail between the two doors. It shares
   the oven's actual cuts and the fish's actual seasoning and sear. */
(()=>{
 'use strict'
 const {round,sin,PI}=Math, cache=new Map()
 const random=i=>Math.abs(Math.sin(i*28+2)*5635)%1
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 function poly(g,c,...points){
  g.fillStyle=c;g.beginPath()
  for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1])
  g.closePath();g.fill()
 }
 function oval(g,x,y,w,h,col){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()
 }
 function copper(g,x,y,w,h){
  const grad=g.createLinearGradient(x,0,x+w,0)
  for(const [t,c] of [[0,'#502920'],[.13,'#ae5331'],[.23,'#e5994d'],[.3,'#fdd788'],[.38,'#cd7940'],[.59,'#974526'],[.92,'#502122'],[1,'#994326']])grad.addColorStop(t,c)
  rect(g,x,y,w,h,grad)
 }
 // Draw the cedar table at stage density. All edges, the rim of the
 // enamelware and its contents line up with the rail behind the table.
 function prop(night,light){
  const key=+night*2+ +light
  if(cache.has(key))return cache.get(key)
  const tile=document.createElement('canvas')
  tile.width=336;tile.height=180
  const g=tile.getContext('2d')
  const ink='#2b131c',line='#4d221b'
  const bar=(x,y,w,h,c)=>rect(g,round(x),round(y),round(w),round(h),c)
  const dot=(x,y,c)=>bar(x,y,1,1,c)
  function ell(x,y,w,h,c){
   for(let j=-h;j<=h;j++){
    const r=round(w*Math.sqrt(1-j*j/((h+.4)*(h+.4))))
    bar(x-r,y+j,r*2+1,1,c)
   }
  }
  function nail(x,y){
   bar(x,y,3,3,line);bar(x+1,y+1,2,1,'#cc8959');dot(x,y,'#ffe4af')
  }
  // Chipped highlights and short rings follow each individual board.
  function rings(x,y,w,h,n,vertical=false){
   const k=x+51*y
   for(let j=0;j<n;j++){
    const a=random(k+j),b=random(k+j+431)
    const len=round(1+random(k+j+51)**2*11)
    const dx=vertical?1:len,dy=vertical?len:1
    const c=['#43192864','#46111a40','#ffc16c58','#f99d615e'][j%4]
    bar(x+a*(w-dx),y+b*(h-dy),dx,dy,c)
   }
  }
  function apron(x,y,w,h){
   bar(x,y,w,h,ink)
   bar(x+1,y+1,w-2,h-2,'#6a291b')
   bar(x+1,y+3,w-2,h-5,'#8d3b20')
   bar(x+1,y+h-3,w-3,1,'#a24b26')
   bar(x+2,y+h-2,w-5,1,'#50251f')
   rings(x+1,y+2,w-3,h-4,w*.43)
   bar(x+2,y+1,w-4,1,'#be6734')
  }
  function leg(x,y,h,back=false){
   const w=back?11:13
   bar(x,y,w,h,ink)
   for(const [u,b,c] of [[1,3,'#53231e'],[3,1,'#70321e'],[4,w-5,'#8d3e21'],[5,2,'#b95827'],[w-2,1,'#652e1f']])
    bar(x+u,y+1,b,h-3,c)
   rings(x+2,y+3,w-4,h-5,h*.53,true)
   bar(x+1,y+1,w-2,back?h-2:h*.41,back?'#150f2281':'#310f1b64')
   bar(x+1,y+1,w-2,8,'#140e1794')
   bar(x+1,y+h-6,w-2,4,'#3a151c60')
   bar(x+2,y+h-3,w-4,2,'#32131aac')
   if(!back){
    nail(x+6,y+8)
    bar(x+3,y+h*.53,1,h*.25,'#e4894499')
   }
  }
  function top(x,y,w,n){
   const h=7
   apron(x-n-1,y+n*h-1,w+n*2+2,12)
   for(let i=0;i<n;i++){
    const l=x-i,r=x+w+i,b=y+h*i
    bar(l,b,r-l,h,ink)
    bar(l+1,b+1,r-l-2,h-2,['#9c4522','#b75a2e','#d97535','#bb582b'][i])
    bar(l+2,b+1,r-l-4,1,'#ffa244')
    bar(l+2,b+2,r-l-4,1,'#ffbb6064')
    bar(l+1,b+5,r-l-2,1,'#7b2d22')
    rings(l+1,b+2,r-l-3,4,w*.42)
    for(const j of [l+5,r-8]){
     bar(j,b+3,2,2,'#47231c')
     dot(j,b+3,'#fdcf7e')
    }
    const offset=i*9
    for(let j=0;j<4;j++)bar(l+round(random(i*12+j)*(w-19)),b+1,5+offset%11,1,'#ffe9a2bb')
    // Light across the joints follows the diagonal strips on the deck.
    for(const start of [13,42,118,161]){
     if(start+16>=w)continue
     for(let j=1;j<=5;j++)bar(x+start-4*i-round(.55*j),b+j,8+(start%7),1,'#ffce663a')
    }
   }
   bar(x-n+1,y+n*h-1,w+n*2-2,1,'#ffa33e')
   bar(x+2,y+n*h,w-3,1,'#8a3924')
   for(const i of [x+8,x+w-11])nail(i,y+n*h+4)
  }
  // Mortise and tenon joints, with the far legs behind the stretchers.
  for(const x of [40,79])leg(x,120,32,true)
  apron(39,143,53,7)
  for(const x of [33,83])leg(x,129,37)
  top(36,108,56,3)
  for(const x of [140,282])leg(x,91,56,true)
  apron(139,131,155,8)
  for(const x of [125,293])leg(x,103,63)
  top(120,71,192,4)
  // The folded napkin follows the perspective of the slats up to the
  // lip, where its stripes straighten and fall vertically on the apron.
  g.save();g.translate(14,0)
  poly(g,'#3013227d',143,73,220,73,217,100,216,118,134,118,136,104)
  for(let j=0;j<44;j++){
   const front=j>24,x=143-round(Math.min(j,25)*.14),y=74+j
   const edge=front?(j>37?1:0):0
   bar(x-1,y,78,1,ink)
   bar(x,y,76-edge,1,front?'#284051':'#4b7082')
   for(let i=0;i<22;i++)bar(x+2+round(random(j*31+i)*68),y,i%4+1,1,i%2?'#89afab50':'#0e1a2d45')
   for(const u of [1,6,9,65,68,73])bar(x+u,y,u===9||u===65?3:1,1,u===9||u===65?'#bf542b':'#f1c792')
   if(front){
    bar(x+14,y,2,1,'#110b1c75')
    bar(x+16,y,6,1,'#b9cabe25')
    bar(x+49+edge,y,4,1,'#11102b62')
    bar(x+53+edge,y,2,1,'#b9cabe30')
   }
   if(j===24||j===40)bar(x+1,y,74,1,'#d3d4b5ac')
   if(j>24&&j<28)bar(x,y,76,1,'#1a183550')
  }
  for(let i=0;i<25;i++)bar(141+i*3,117,1+i%2,1+round(3*random(i*23)),i%3?'#e8ad74':'#ffe1af')
  // A deep blue, chipped enamel rim. The center of the plate must agree
  // with the position of the slice or fish drawn separately at supper.
  ell(177,89,36,9,'#230f27a0')
  for(const [y,w,h,c] of [[87,32,11,ink],[87,31,10,'#8c644b'],[86,32,10,'#c79e72'],[84,34,11,ink],
   [83,34,11,'#23445a'],[83,33,10,'#527486'],[83,31,9,'#fff0cf'],[83,28,7,'#d7b995'],
   [83,25,6,'#b8906e'],[84,24,6,'#e7c69a'],[85,22,5,'#f1d6a9']])ell(181,y,w,h,c)
  for(let i=0;i<55;i++){
   const a=i*2.4,r=Math.sqrt(random(i+8))
   dot(181+22*r*Math.cos(a),84+6*r*sin(a),i%3?'#773f3c30':'#fff1c840')
  }
  bar(163,90,7,1,'#fff8e3');bar(189,91,5,1,'#fff8da');bar(202,76,4,1,'#fff2c4')
  g.restore()
  // Burnished flask. Vertical cool and warm reflections are interrupted
  // by rolled seams, an enamel cup for the cap and its wire handle.
  poly(g,'#301120a0',236,81,257,82,237,96,212,96)
  ell(244,85,14,4,'#211423b8')
  ell(244,83,10,4,ink)
  bar(234,48,21,36,ink);copper(g,235,48,19,35)
  ell(244,49,10,3,ink);ell(244,49,9,2,'#ae5c29')
  for(const y of [53,78]){
   bar(235,y,19,4,'#551d20')
   copper(g,235,y,19,2)
   bar(238,y,5,1,'#ffe3a3')
   bar(237,y+3,7,1,'#873722')
  }
  for(let i=0;i<15;i++)dot(238+random(i)*12,56+random(3*i)*18,'#f9c07a7a')
  bar(248,39,7,8,ink);bar(249,40,5,6,'#cb8655');bar(249,41,4,4,'#422736')
  bar(236,40,16,10,ink)
  for(const [x,w,c] of [[237,13,'#26484a'],[238,7,'#628379'],[239,2,'#b2c5a1'],[242,3,'#809f90'],[248,2,'#43645c']])bar(x,40,w,9,c)
  ell(244,40,8,2,ink);ell(244,40,7,1,'#b8b18e');bar(239,39,6,1,'#fff3c7')
  bar(237,48,14,1,'#986332')
  // A hurricane lamp with an arched bail and crossed safety wires.
  poly(g,'#210e1c9e',275,75,304,83,274,96,250,96)
  ell(290,86,20,5,'#321727b8')
  g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.ellipse(290,45,15,22,0,0,PI*2);g.stroke()
  g.strokeStyle='#c8955f';g.lineWidth=1;g.beginPath();g.ellipse(290,45,15,22,0,-2.9,-1.35);g.stroke()
  for(const x of [276,301]){
   bar(x-1,49,6,33,ink);copper(g,x,51,4,27)
   bar(x+1,55,1,18,'#e3905a')
  }
  ell(290,64,11,17,ink)
  ell(290,64,10,16,light?'#f89820':'#885037')
  ell(290,61,9,14,light?'#ffc73b':'#ad8160')
  if(light){ell(290,66,5,10,'#fff09a');ell(290,67,3,6,'#ffffde')}
  else{
   ell(290,62,7,12,'#8d6b52')
   bar(284,61,13,2,'#623524');bar(282,54,1,10,'#ffe0a0')
  }
  bar(283,58,1,9,'#ffdfa7');bar(285,55,1,6,'#fff8d9');bar(297,66,1,4,'#ffe083')
  bar(289,71,3,5,ink);bar(286,74,9,3,'#762b14')
  for(let i=0;i<26;i++){
   const w=round(i*.69)
   dot(281+w,53+i,light?'#8d41247d':'#401e1baf')
   dot(299-w,53+i,light?'#8d41247d':'#401e1baf')
  }
  for(const [x,y,w,h] of [[275,77,31,10],[279,43,23,8],[274,49,33,4],[283,38,15,5]]){
   bar(x-1,y,w+2,h+1,ink);copper(g,x,y+1,w,h-1)
   bar(x+3,y+1,round(w*.42),1,'#ffcc6c')
   bar(x+1,y+h-1,w-2,1,'#6d2b21')
  }
  for(let i=0;i<5;i++)bar(281+4*i,46,2,2,ink)
  bar(276,84,28,1,'#662720');bar(280,84,7,1,'#ffd776')
  g.globalCompositeOperation='source-atop'
  if(night){
   const shade=g.createRadialGradient(290,63,6,290,63,249)
   shade.addColorStop(0,light?'#ea7c0000':'#061e4b99')
   shade.addColorStop(.28,light?'#3d183e40':'#071640ac')
   shade.addColorStop(.67,light?'#130b3995':'#041942b8')
   shade.addColorStop(1,'#05153eae')
   bar(0,0,336,180,shade)
  }else{
   const shade=g.createLinearGradient(0,70,0,165)
   shade.addColorStop(0,'#a4450d00');shade.addColorStop(.35,'#8d3a1318')
   shade.addColorStop(.4,'#27112b2c');shade.addColorStop(1,'#27112b08')
   bar(0,0,336,180,shade)
  }
  cache.set(key,tile);return tile
 }
 const pizza=s=>s.pizza?.phase==='result'&&s.pizza.eaten!==63&&s.pizza.cuts?.length===3
 const fish=s=>s.discover.takeHome
 const meal=s=>fish(s)||pizza(s)
 const light=s=>s.lamps.porch??(s.minute>=1050||s.minute<348)
 const hot=s=>s.discover.flask>s.elapsed&&s.discover.flaskDay===s.day
 let pie,key
 let lampOut=-Infinity
 // Leave room for both dishes. The near end holds a round maple board
 // and the enamel plate on the folded cloth holds the catch.
 function supper(g,s,n,slice){
  const f=fish(s)
  if(f){
   g.save();g.translate(1205,247)
   g.save()
   if(f.bites){
    // Reveal the plate a forkful at a time, with a flaked edge.
    const edge=f.bites===1?-7:6
    g.beginPath();g.moveTo(24,-9)
    for(let j=-9;j<=9;j++)g.lineTo(edge+round(3*random(j)),j)
    g.lineTo(24,9);g.clip()
   }
   g.scale(1,.86)
   CookFish.draw(g,f,0,-2,44)
   g.restore()
   oval(g,11,1,3,1.6,f.cook.toast?'#dd6a40':'#fbd253')
   if(n)oval(g,0,1,25,8,light(s)?'#3e193a4c':'#0c1c4d91')
   g.restore()
  }
  if(pizza(s)){
   g.save();g.translate(1163,249)
   oval(g,-1,4,21,8,'#260f20bf')
   oval(g,0,2,20,8,'#391720')
   oval(g,0,2,19,7,'#a9552c')
   oval(g,0,0,20,8,'#381621')
   oval(g,0,0,19,7,'#ffd595')
   oval(g,0,0,18,6,'#bc6c38')
   for(let i=0;i<22;i++)rect(g,-12+round(19*random(42+i)),round(9*random(i))-5,2+round(5*random(31+i)),.75,i%3?'#ffbe6778':'#61271560')
   const next=s.pizza.result,eaten=s.pizza.eaten|(slice==null?0:1<<slice)
   if(!pie||key?.result!==next||key.eaten!==eaten){
    const pan=document.createElement('canvas');pan.width=pan.height=226
    const c=pan.getContext('2d');c.translate(113,113)
    PizzaPeel.slices(c,{...s.pizza,eaten})
    pie=SceneRaster.prepare(pan,64,24,null,true);key={result:next,eaten}
   }
   g.imageSmoothingEnabled=false;g.drawImage(pie,-19,-10,38,16)
   if(n)oval(g,0,1,20,9,light(s)?'#3e193a70':'#0c1c4daf')
   g.restore()
  }
 }
 function under(g,s,v,t,night){
  if(s.room!=='deck')return
  const lit=light(s)
  // Low late-afternoon shadows stretch down the planks, away from the sun.
  const k=night?.23:.42-s.rain*.2
  g.save()
  // The sun and the little lamp fall in from opposite directions.
  // Make a single umbra so crossing the bench doesn't stack opacities.
  if(!night){
   g.save();g.globalAlpha=k
   const umbra=g.createLinearGradient(0,304,0,365)
   umbra.addColorStop(0,'#160d26');umbra.addColorStop(.56,'#1b102cc9');umbra.addColorStop(1,'#28102464')
   g.fillStyle=umbra;g.beginPath()
   const cast=(x,y,w,h,reach)=>{
    const dx=reach*1.27
    g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w-dx,y+reach+h);g.lineTo(x-dx,y+reach+h);g.closePath()
   }
   for(const [x,w,lift] of [[1084,49,22],[1147,146,36]]){
    for(const foot of [x+9,x+w-8]){
     cast(foot-5,310,10,0,lift)
     cast(foot-4,296,9,0,lift)
    }
    // The lower stretcher throws a thin bar. Light remains visible
    // between the two pairs of legs and between the upper planks.
    cast(x+7,309,w-14,0,lift*.29)
    const u=x-lift*1.27,y=295+lift
    cast(u,y,w,0,17)
    cast(u+3,y+17,w-4,0,5)
   }
   cast(1182,339,19,0,19)
   cast(1152,342,14,0,14)
   g.fill()
   g.restore()
  }
  Hearth.glow(g,1217,305,104,18,'#200e25a2')
  Hearth.glow(g,1108,305,42,12,'#22112b98')
  for(const x of [1088,1125,1158,1283]){
   Hearth.glow(g,x,310,15,4,'#170a1bcd')
   oval(g,x,310,6,1.5,'#110921aa')
  }
  g.restore()
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(prop(night,lit),1059,186,252,135)
  supper(g,s,night,v.player?.supper==='pizza'?v.fx.slice:null)
  if(lit){
   const x=1277,y=232
   const flicker=s.calm?0:sin(t*11)+.52*sin(t*17)
   // The flame starts at the wick. Only its tip bends in the draft
   // behind the glass. A warm sliver catches the side of the flask.
   rect(g,x-.75+.75*round(flicker),y+1-round(flicker),1.5,4.5+round(flicker),'#fffcd0')
   rect(g,1248.75,229,.75,14,'#ffb74290')
   rect(g,1247.25,228,2.25,.75,'#ffdc7aaa')
   const glow=g.createRadialGradient(x,y,1,x,y,night?105:29)
   glow.addColorStop(0,night?'#fff598e0':'#ffdf7547');glow.addColorStop(.19,'#ff842545');glow.addColorStop(1,'#ff7d0b00')
   g.globalAlpha=.93+.045*flicker;rect(g,x-112,y-112,224,224,glow)
   if(night){
    Hearth.glow(g,1276,309,79,22,'#ff82152b')
    for(let j=0;j<9;j++){
     const dx=round(random(3*j)*43)-26
     rect(g,1274+dx,315+(j*5)%17,3+9*random(j),.75,'#ffa04322')
    }
   }
  }else if(!s.calm&&s.elapsed>=lampOut&&s.elapsed-lampOut<1.7){
   // A short wisp escapes through the vents after blowing out the lamp.
   for(let i=0;i<11;i++){
    const p=s.elapsed-lampOut-i*.064
    if(p<=0||p>1)continue
    g.globalAlpha=.36*(1-p)
    rect(g,1277+round(p*6+sin(p*9-i*.15)*3),220-round(p*33),1.5+round(p*3),3,night?'#d4ddff':'#e7ddd3')
   }
  }
  if(hot(s))for(let i=0;i<3;i++){
   const p=(t*.44+i*.32)%1
   g.globalAlpha=.53*(1-p);rect(g,1242+round(sin(p*9+i)*2),215-20*p,1.5,3,'#fffee3')
  }
  g.restore()
 }
 const items=(s,A)=>{
  if(s.room!=='deck')return
  A('summerTable','Sit at the summer table',1072,227,226,94,1103,321,'right')
  // Reach in from the outside so the wick and the flask remain visible.
  A('stormLight',light(s)?'Blow out lantern':'Light lantern',1255,195,49,75,1315,311,'left')
  A('flask',hot(s)?'Pour coffee':'Coffee flask',1224,206,32,56,1205,318,'right')
  if(fish(s))A('supper','Eat the '+fish(s).name.toLowerCase(),pizza(s)?1182:1138,226,pizza(s)?42:86,50,1103,321,'right')
  if(pizza(s))A('pizzaSlice','Take a slice',1138,226,fish(s)?44:86,50,1103,321,'right')
 }
 function use(id,s,api,o){
  if(id==='stormLight'){
   s.lamps.porch=!light(s);api.fx('click');api.hold()
   lampOut=s.lamps.porch?-Infinity:s.elapsed
  }else if(id==='flask'){
   if(s.cup==='hand')api.sip()
   else if(!hot(s))api.toast('I can fill the flask at the pour-over stand.')
   else if(s.cup||s.recordHand||s.duck.room==='hand')api.toast(s.cup?'My mug is in the '+House.names[s.cup].toLowerCase()+'.':'My hands are full.')
   else{s.discover.flask=0;s.discover.brewName=s.discover.flaskName;delete s.discover.flaskName;s.cup='hand';s.sips=0;PotteryHome.pour(s);api.fx('mug');api.hold()}
  }else if(id==='summerTable'||id==='supper'||id==='pizzaSlice'){
   if(!s.p.seat){
    api.sit(1109,309,'right');api.dog(1101,356)
   }else if(id==='summerTable'){
    if(meal(s))return use(pizza(s)?'pizzaSlice':'supper',s,api)
    if(s.cup==='hand')api.sip()
    else api.stand()
   }
   const dish=fish(s)
   if(id==='supper'&&dish)api.tableBite('fish',()=>{
    if(fish(s)!==dish)return
    dish.bites=(dish.bites||0)+1
    if(dish.bites===3){delete s.discover.takeHome;globalThis.Supper?.done(s,dish,'ate')}
   })
   if(id==='pizzaSlice'&&pizza(s)){
    const pie=s.pizza
    let i=o?.slice
    if(!Number.isInteger(i)||i<0||i>=6){
     i=0
     while(i<6&&(pie.eaten&(1<<i)))i++
    }
    if(i<6&&!(pie.eaten&(1<<i)))api.tableBite('pizza',()=>{
     if(s.pizza===pie)pie.eaten|=1<<i
    },i)
   }
  }else return false
  api.save();return true
 }
 Discover.add({items,use,under})
})()
