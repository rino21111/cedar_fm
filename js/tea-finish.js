/* A long cedar room at Fern Falls. Work on the furnished copy, in
   2160 × 720 display pixels. Leave the three bowls, the pump stroke
   and both states of the book on the cushion to their owners. */
window.TeaFinish=(()=>{
 'use strict'
 const {sin,round,min,max}=Math
 const ink='#241520',umber='#4e241e',cedar='#924823',rust='#bf6631',sun='#ee9443',honey='#ffc36b',flax='#ffebad'
 const bronze='#714126',brass='#c17b35'
 // The boards run on behind the daisies, which are drawn again in front.
 // Light on the floor stops at their leaves.
 const outline=bouquet=>new Path2D(`M0 474L31 459L71 465L102 458H1094L1135 466L1143 459H2082L2087 470Q2106 480 2125 470L2133 462L2160 475
 V720H0V701H644L604 546H413L415 521L374 519L342 515L276 514L225 516
 ${bouquet}L162 521L129 519L123 524L108 546H62L0 672Z`)
 const floor=outline('L214 533L214 505L223 508L221 500L232 500L228 491L223 486L220 466L212 457H174L173 466L159 465L163 478L153 484L147 495L164 492L161 502L179 502L173 511L174 526'),boards=outline('L214 533V507H173V526')
 function wash(g,x,y,w,h,tones){
  const grad=g.createLinearGradient(x,y,x+w,y+h)
  tones.forEach((c,i)=>grad.addColorStop(i/(tones.length-1),c))
  return grad
 }
 function halo(g,x,y,w,h,light){
  g.save();g.translate(x,y);g.scale(w,h)
  const band=g.createRadialGradient(0,0,0,0,0,1)
  band.addColorStop(0,light);band.addColorStop(1,light.slice(0,7)+'00')
  g.fillStyle=band;g.fillRect(-1,-1,2,2);g.restore()
 }
 // Each end is supported by a joist. The same joist diverges by a
 // few pixels as it approaches the camera beneath the next board.
 const joist=(i,y)=>round(1080+(i*113-33)*(1+(y-458)/1030))
 const courses=[458,469,481,494,508,523,539,556,575,595,617,641,667,695,726]
 function planks(g,b){
  const {box,dot,oval,noise}=b
  g.save();g.clip(boards)
  const stain=['#97542f','#8f492b','#984f2a','#a3572a','#8a4226','#a1542b','#954728']
  for(let j=0;j<courses.length-1;j++){
   const y=courses[j],h=courses[j+1]-y
   for(let n=-12+j*3%4;n<12;n+=4){
    const id=9*j+n+123,base=stain[round(noise(id)*6)]
    for(let v=y;v<y+h;v++){
     const x=joist(n,v),end=joist(n+4,v)
     box(x,v,end-x,1,base)
     dot(x,v,'#35182c96',2);dot(x+2,v,'#ffbd6348')
    }
    for(const v of [y+3,y+h-3]){
     for(const d of [-7,8]){
      const x=joist(n,v)+d
      dot(x,v,'#3d1c239e',2);dot(x+1,v+1,'#ffe69a5c')
     }
    }
    // Grain follows the length of each board, interrupted by a
    // flattened knot and darker where an end has taken the stain.
    for(let k=0;k<8;k++){
     const seed=id*152+k*71,v=y+2+round(noise(seed)*(h-5))
     const x=joist(n,v)+11+round(noise(seed+1)*282),w=21+noise(seed+18)*109
     dot(x,v,k%3?'#4f1e2927':'#ffb76d31',w)
     if(k%3===0)dot(x-7,v+1,'#45172638',w*.48)
    }
    if(noise(id+1)<.28){
     const u=joist(n,y)+76+round(noise(id+3)*247),v=y+round(h*.55)
     oval(u,v,12,2,'#59212488');dot(u-6,v,'#3c19248e',13)
     dot(u-41,v-1,'#41152062',32);dot(u-23,v-2,'#f6a96e62',16)
     dot(u+9,v+1,'#3f16253d',42);dot(u-9,v+3,'#ffbf7c6e',18)
    }
   }
   dot(0,y,'#361625b5',2160);dot(0,y+1,'#ffb66357',2160)
   dot(0,y+h-1,'#45172652',2160)
  }
  box(0,458,2160,262,wash(g,0,458,0,262,['#2e11243b','#f080211c','#eb942919','#54223641']))
  box(0,458,2160,262,wash(g,0,458,2160,0,['#2d102656','#de80361e','#f594431c','#4a172447','#1b142247']))
  box(0,456,2160,37,wash(g,0,457,0,36,['#190d1aae','#3412253f','#31102200']))
  for(const [x,y,w,h] of [[56,463,83,15],[159,457,140,14],[364,460,90,26],[441,470,73,15],[193,530,60,16],[993,458,314,27],[1123,465,70,14],[1841,457,310,29],[2098,471,61,17]]){
   halo(g,x,y,w,h,'#200f19d7')
  }
  for(const x of [411,472])oval(x,475,11,2,'#1a111b97')
  box(0,700,636,5,'#230f1b85')
  b.line(606,547,642,701,'#25131e72',3)
  g.restore()
 }
 // The door and the four window panels cast light from upper right.
 // Work in the same coordinates as Daylight so paws, shoes and shadows
 // cross each beam together. Only the door has a horizontal crosspiece.
 const aperture=[344,-.84,.00027,[[384,450],[543.75,1176.75]]]
 const project=(u,y)=>round(u*4/3+(aperture[1]+(u-350)*aperture[2])*(y-aperture[0]*4/3))
 function openings(bars){
  const gaps=[[384,450]]
  let start=543.75
  for(const u of bars.sort((a,b)=>a-b)){
   if(u-4>start+3)gaps.push([start,u-4])
   start=max(start,u+4)
  }
  if(start<1173.75)gaps.push([start,1176.75])
  return gaps
 }
 // Cache the amber light between the boughs. This is a pattern of
 // sun and shade on dry wood, independent of the view or the camera.
 let light
 function canopyLight(){
  const c=document.createElement('canvas')
  c.width=1280;c.height=262
  const g=c.getContext('2d'),{dot,noise}=SceneRaster.pens(g)
  const patch=SceneRaster.dapple(noise)
  g.translate(-300,-458)
  for(let y=483;y<719;y++){
   const door=y<545
   const lip=courses.includes(y)?.32:courses.includes(y+1)?.64:courses.includes(y-1)?1.3:1
   const rake=project(0,y),span=(project(1200,y)-rake)/1200
   // Light through the door ends at the edge of the rug. A band
   // of shade just under the bench comes from the deep seat.
   for(let x=door?375:520;x<1568;x+=2){
    const u=(x-rake)/span,side=u<470
    if(side&&(!door||u<380||u>455||y>=516&&y<523))continue
    if(!side&&(u<540||u>1180))continue
    const near=side?483:506,far=side?551:705
    const fade=min(1,(y-near)/16,(far-y)/(side?15:66))
    if(fade<=0)continue
    // Two openings in the cedar boughs, with smaller breaks in
    // the outer foliage. All of them run down the same sun angle.
    const gap=(center,width)=>max(0,1-Math.abs(u-center)/width)
    const beam=side?.63:max(gap(645,142)*.68,gap(771,98),gap(939,111)*.96,gap(1051,66)*.48)
    const d=patch(u/42,y/21)+.51*patch(u/18,y/11)+.21*patch(u/9,y/5)
    const v=d+.54*beam+.06*sin(y*.046+u*.03)
    const tone=v<-.18?0:v<.02?1:v<.2?2:v<.42?3:v<.66?4:5
    g.globalAlpha=lip*fade*(.42+.58*beam)*[.035,.11,.20,.335,.44,.54][tone]
    dot(x,y,tone<3?'#ff9027':tone===3?'#ffb72e':'#ffce5f',2)
   }
  }
  return c
 }
 // The moonlit glade shines straight back off the varnish. Like the
 // canopy light, the ripples are painted once and cut to the open panes.
 let sheen
 function moonSheen(){
  const c=document.createElement('canvas')
  c.width=860;c.height=200
  const g=c.getContext('2d'),{dot,noise}=SceneRaster.pens(g)
  const patch=SceneRaster.dapple(noise)
  for(let y=0;y<200;y+=2){
   // The seat shades the first boards. The far end dies away slowly.
   const fade=min(1,(y+4)/22)*(1-y/200)**1.3
   for(let x=0;x<860;x+=2){
    const v=patch(x/27,y/58)+.62*patch(x/15,y/5)+.24*patch(x/6,y/3)
    const tone=v<-.45?0:v<-.12?1:v<.2?2:v<.55?3:4
    g.globalAlpha=fade*[.1,.2,.31,.43,.56][tone]
    dot(x,y,tone<3?'#2f55ad':'#4a7bd6',2)
   }
  }
  return c
 }
 function moonlight(g,s,dusk){
  sheen??=moonSheen()
  g.save()
  g.resetTransform();g.clip(floor)
  g.globalCompositeOperation='lighter'
  // Two cuts, one inside the other, keep the edge of each pane soft.
  g.globalAlpha=.5*dusk*(1-.45*s.rain)
  for(const inset of [2,12]){
   g.save();g.beginPath()
   for(const [a,b] of aperture[3]){
    const x=round(a*4/3)+inset,w=round(b*4/3)-inset-x
    if(a>500&&w>0)g.rect(x,458,w,200)
   }
   g.clip();g.drawImage(sheen,718,458);g.restore()
  }
  g.restore()
 }
 function sunlight(g,s,night,bars){
  const gaps=aperture[3]=openings(bars)
  if(night)return
  const power=min(1,(s.minute-325)/95,(1110-s.minute)/100)*max(0,1-1.55*s.rain)*(1-.86*ValleyDay.at(s).fog)
  if(power<=0)return
  light??=canopyLight()
  g.save()
  g.resetTransform();g.clip(floor)
  g.globalAlpha=power
  halo(g,969,586,532,145,'#ff961933')
  // Clip the same light to the actual fixed and sliding rails. Two
  // coincident meeting rails leave just one shadow in the middle.
  g.beginPath()
  for(const [a,b] of gaps){
   g.moveTo(project(a,458),458);g.lineTo(project(b,458),458)
   g.lineTo(project(b,720),720);g.lineTo(project(a,720),720)
   g.closePath()
  }
  g.clip()
  g.globalCompositeOperation='lighter'
  g.drawImage(light,300,458)
  g.restore()
 }
 // Wide tongue-and-groove boards run behind the potting shelves and
 // the sink. Cut around the pots, clock, apron, pipes and leafy runners.
 function lining(g,b){
  const {box,line,oval,dot,noise}=b
  // The boards run on behind the ivy, brushes and shelf finds, which are
  // all drawn again in front. Only the lantern keeps its first painting.
  const wall=new Path2D(`M0 83H130V240L93 251L67 281L57 330V400H36L24 412L20 428L0 443Z
   M166 83H459V149H472V338H212L199 285L185 254L166 241Z M464 338H472V386H464Z
   M280 99L286 96H298L304 99V110L308 115L314 149L307 156L310 166H274L277 156L270 149L276 115L280 110Z
   M222 357H464V386H472V410H476V458H222Z
   M459 84H698V458H489V410H472V149H461Z
   M1598 83H2160V443L2136 428V455H2074V331H1598Z M1617 331L1627 326H1701L1707 331Z`)
  const clock=new Path2D()
  clock.rect(0,0,2160,460);clock.moveTo(2036,168);clock.arc(1997,168,39,0,Math.PI*2)
  g.save()
  g.clip(wall,'evenodd');g.clip(clock,'evenodd')
  for(const [left,right] of [[0,700],[1597,2160]]){
   for(let x=left;x<right;x+=28){
    const tone=['#733c20','#854624','#70321d','#76351d','#783a21'][round(noise(x)*4)]
    box(x,82,28,370,wash(g,x,0,28,0,[umber,tone,tone,'#5b2a1c']))
    box(x,82,2,368,'#37191b')
    box(x+2,82,1,368,'#ba6629')
    for(let j=0;j<11;j++){
     const u=x+5+round(19*noise(x+j)),v=89+305*noise(x+j+71)
     box(u,v,1,8+noise(u+j)*52,j%3?'#33142248':'#ffbf6444')
    }
    const y=135+round(noise(x+18)*180)
    oval(x+12,y,4,9,'#34161d59');oval(x+12,y,2,5,'#39181a8a')
    line(x+7,y-16,x+8,y-4,'#e19b4c5e')
   }
   box(left,81,right-left,375,wash(g,0,82,0,362,['#180e1bb5','#6e351c12','#2e122423','#1b0f1c9c']))
   for(const [u,v] of left?[[1603,183],[1604,257]]:[[237,171],[235,250],[231,353]]){
    box(u,v,230,34,wash(g,0,v,0,34,['#1f101bd4','#32172100']))
   }
  }
  halo(g,628,171,127,250,'#ffba4c55')
  halo(g,329,280,129,187,'#ff962135')
  halo(g,1872,239,220,164,'#eb872935')
  halo(g,8,230,75,286,'#231125ad')
  halo(g,2154,231,104,255,'#200e1abb')
  g.restore()
  // Forest just outside the half-glazed door, behind the transom.
  g.save()
  g.beginPath();g.rect(512,156,88,169);g.clip()
  box(512,156,88,169,wash(g,0,156,0,169,['#1e4e46','#ffdd63','#428777','#155652']))
  for(let j=0;j<9;j++){
   const u=510+j*11
   line(u,330,u+round(16*noise(j)),149,j%2?'#21604a87':'#35502d7e',4)
   line(u+2,245,u-16,219,'#2b5b36a6',2)
  }
  const p=SceneRaster.shape(g)(0,0)
  p('#2e3729',519,326,541,155,552,155,535,329)
  p('#7d6630',530,324,548,155,550,155,535,324)
  line(539,209,566,183,'#37442a',4);line(579,260,595,145,'#293723',6)
  for(let j=0;j<89;j++){
   const u=503+round(101*noise(j)),v=j<52?155+round(49*noise(j+81)):327-round(39*noise(j+37))
   const a=SceneRaster.shape(g)(u,v,j%2?-1:1,1)
   a(j%3?'#164936':'#2c693c',-10,2,-5,-4,1,-3,3,-6,11,-4,16,2,5,1,2,4,-3,1)
   a(j%4?'#83a329':'#ffdf55',-7,0,-4,-5,3,-4,9,-1,2,-2,-1,1)
   if(j%5===2)dot(u,v-5,flax,4)
  }
  for(let i=0;i<13;i++)line(587+i,156,509+i,290,'#fffbc425')
  g.restore()
 }
 // Under the potting bench, a skirting board, the bench's own legs
 // and the housing of the wheel, behind its two front legs.
 function underbench(g,b){
  const {box,dot,noise}=b
  box(222,357,254,101,wash(g,0,357,0,101,['#1b0e1a99','#1b0e1a4d','#1b0e1a70']))
  box(222,423,254,31,ink)
  box(222,424,254,28,wash(g,0,424,0,28,['#6b3420','#5a2b1d','#3f1e1b']))
  dot(222,424,'#96522b',254)
  for(let i=0;i<9;i++)dot(236+round(noise(i+61)*200),429+round(noise(i+83)*19),i%2?'#2f151c88':'#a4592e66',12+round(noise(i)*26))
  box(222,454,254,4,'#1c0f1a')
  for(const x of [221,446]){
   box(x,357,15,100,ink)
   box(x+1,357,13,99,wash(g,x,0,15,0,[umber,cedar,'#7a3c22',umber]))
   box(x+3,366,1,86,rust)
   for(let i=0;i<4;i++)box(x+5+i*2,372+round(noise(x+i)*42),1,12+round(noise(x+i+9)*24),'#45192288')
   box(x+1,357,13,9,'#241520a0')
  }
  // The deep sill below the glass. The seat's padded roll, the throw
  // and the pillows are drawn over it by TeaBench.
  box(711,108,15,226,ink);box(713,110,10,219,wash(g,713,0,10,0,[umber,'#6c341f','#43201c']))
  box(1568,108,14,226,ink);box(1571,110,9,219,wash(g,1571,0,9,0,['#43201c','#6c341f',umber]))
  box(711,326,872,22,ink)
  box(712,327,870,7,wash(g,0,327,0,7,[sun,rust,'#7d3b22']));dot(712,327,honey,870)
  box(712,336,870,11,wash(g,0,336,0,11,['#7a3a21','#8d4727','#5a291d']))
  for(let i=0;i<22;i++){
   const x=722+i*39,n=round(noise(i+301)*20)
   dot(x+n,330,'#8a42249c',9+round(noise(i+44)*19))
   dot(x+n-6,339+i%4*2,i%3?'#4a1e1a96':'#d88a4666',11+round(noise(i+17)*21))
  }
  // The seat's front rail, and the frame its drawers are set into.
  box(684,419,580,8,ink);box(684,421,580,4,cedar);dot(684,421,rust,580)
  box(684,427,581,31,ink)
  box(684,428,581,28,wash(g,0,428,0,28,['#38191b','#4a231d','#2e151a']))
  box(1252,427,13,30,ink);box(1253,427,11,29,wash(g,1253,0,11,0,[umber,cedar,'#6c341f']));box(1255,431,1,20,rust)
  // Shaded wall at each end of the table with the three bowls.
  box(1265,347,336,111,'#22121c')
  box(1587,389,14,34,'#4a231e');box(1587,424,14,28,'#5a2b1d');dot(1587,424,'#96522b',14)
  box(1587,389,14,63,wash(g,1587,0,14,0,['#1b0e1ab0','#1b0e1a50','#1b0e1ac0']))
  // Skirting turns the two corners of the room.
  for(const s of [-1,1]){
   const q=SceneRaster.shape(g)(s<0?0:2160,0,-s,1)
   q(ink,0,442,25,426,25,458,0,475)
   q('#5a2b1d',0,446,25,430,25,454,0,470)
   q('#96522b',0,444,25,428,25,430,0,446)
   q('#3f1e1b',0,460,25,446,25,454,0,470)
  }
  // The same skirting past the door, and the end of the window seat.
  box(616,423,68,31,ink)
  box(616,424,68,28,wash(g,0,424,0,28,['#73391f','#5f2d1d','#421f1b']))
  dot(616,424,'#9c572c',51);box(476,454,208,4,'#1c0f1a')
  dot(624,436,'#a4592e66',22);dot(638,444,'#2f151c88',25)
  box(665,419,20,8,ink);box(666,421,19,4,cedar);dot(666,421,rust,19)
  box(667,427,18,30,ink)
  box(669,427,14,29,wash(g,669,0,14,0,[umber,cedar,'#7a3c22',umber]))
  dot(676,436,'#45192288',2);box(673,431,1,19,rust)
  box(322,424,64,31,ink)
  box(324,426,60,27,wash(g,0,426,0,27,['#5d5a34','#47482c','#30301f']))
  dot(324,426,'#8d8246',60);dot(324,451,'#6a6238',60)
  box(353,427,1,24,'#2b2a1f')
  for(const [x,y] of [[338,432],[370,435]]){dot(x,y,'#8a4a2688',3);dot(x+1,y+1,'#8a4a2688',2)}
 }
 // Beams terminate at a post. Light catches only the lower arris of
 // the ceiling timbers and the upper arris of the shelves.
 function millwork(g,b){
  const {box,dot,oval,line,noise}=b
  const p=SceneRaster.shape(g)(0,0)
  function peg(x,y,size=3){
   oval(x+1,y+1,size+1,size+1,'#1c101c99')
   oval(x,y,size,size,ink);oval(x,y,size-1,size-1,bronze)
   dot(x-1,y-1,brass,3);dot(x-1,y-1,honey,2)
  }
  function rail(x,y,w,h,lit=false){
   box(x,y,w,h,ink)
   box(x+1,y+1,w-2,h-3,wash(g,x,y,0,h,lit?[sun,rust,cedar,umber]:['#542820','#8f4723','#75341c','#40191b']))
   dot(x+2,y+(lit?1:h-3),lit?honey:'#e080354f',w-4)
   for(let i=0;i<w/29;i++){
    const k=x+31*i,r=x+noise(k)*(w-46)+6,v=y+3+round(noise(k+6)*(h-7))
    dot(r,v,i%2?'#52221e84':'#ffbb5e48',9+29*noise(k+9))
   }
  }
  function post(x,y,w,h){
   box(x,y,w,h,ink);box(x+2,y,w-4,h-1,wash(g,x,0,w,0,[umber,cedar,'#703420',umber]))
   box(x+2,y+4,1,h-6,rust);box(x+w-4,y,1,h-6,'#32151e')
   box(x+4,y+11,2,round(h*.73),'#fbb64e34')
   box(x+10,y+22,1,round(h*.43),'#50181e95')
   peg(x+w*.5,y+8,2);peg(x+w*.5,y+h-11,2)
  }
  function bracket(x,y,d){
   const s=SceneRaster.shape(g)(x,y,d,1)
   s(ink,-1,0,28,0,27,5,23,6,7,19,6,24,-1,24)
   s(cedar,0,1,26,1,26,4,22,5,5,18,5,22,0,22)
   s(umber,4,4,18,4,4,15)
   line(x+d*6,y+17,x+22*d,y+4,sun)
   peg(x+2*d,y+15,2)
  }
  // Bolted steel shoes under the projecting rafters.
  g.save()
  g.clip(new Path2D(`M90 53H2100V83H173V66H127V83H90Z`),'evenodd')
  rail(90,53,2010,30)
  g.restore()
  for(const x of [267,465,656,847,1044,1244,1441,1644,1840,2034]){
   const lean=round((x-1110)*.018)
   p('#391b19dd',x-14,54,x-15+lean,0,x+14+lean,0,x+14,54)
   line(x+11,52,x+11+lean,0,'#d9823e92',2)
   line(x-7,51,x-6+lean,9,'#ff993238',2)
   box(x-15,53,31,29,'#28121b')
   box(x-13,55,27,25,'#54312c')
   box(x-12,55,25,2,'#955b39')
   box(x-10,76,21,2,'#361923')
   for(const u of [-6,6])peg(x+u,67,4)
  }
  // A solid cedar lintel carries the sliding sash. The bottom rail
  // disappears behind the throw, pillow and stack of cushions.
  rail(703,83,883,26)
  for(const x of [714,1575])peg(x,95,3)
  for(const [x,y,w,h] of [[693,105,25,213],[1580,106,18,283]])post(x,y,w,h)
  box(718,108,861,4,'#150f1b')
  box(721,109,854,1,'#e7a447')
  box(721,111,853,1,umber)
  for(const [x,y,w,h] of [[690,84,37,24],[1568,84,40,24]]){
   box(x,y,w,h,'#2e1825')
   box(x+1,y+1,w-2,h-2,'#62342b')
   for(const u of [x+7,x+w-8])peg(u,y+10,3)
  }
  // Shelf brackets cast a small triangular shadow on the planks.
  for(const [x,y,w] of [[242,166,203],[224,239,237],[216,346,251],[1603,179,261],[1599,248,267]]){
   rail(x,y,w,11,true)
   box(x,y+11,w,5,'#33101d4f')
   for(const u of [x+8,x+w-8])peg(u,y+5,2)
  }
  for(const [x,y,d] of [[238,250,1],[425,250,-1],[230,357,1],[457,357,-1],[1848,259,-1],[1609,259,1]])bracket(x,y,d)
  // The door slides into a shallow channel behind the apron.
  rail(473,118,167,21)
  for(const x of [481,627])peg(x,127,3)
  post(476,139,14,316)
  // Two stiles and a head hold the glass above the painted boards.
  for(const [x,w] of [[490,18],[603,14]]){
   box(x,139,w,316,ink)
   box(x+1,140,w-2,314,wash(g,x,0,w,0,['#4a231d','#7b3d22','#6c341f','#43201c']))
   box(x+2,142,1,308,'#a25a2d')
   for(let i=0;i<13;i++){
    const u=x+4+round(noise(x+i)*(w-8)),v=148+round(noise(x+i*7)*262)
    box(u,v,1,12+round(noise(u+i)*31),i%3?'#3a171f8c':'#c8743c5c')
   }
  }
  box(508,139,95,16,ink)
  box(508,140,95,13,wash(g,0,140,0,13,['#3e1d1b','#6c341f','#7b3d22']))
  for(const [x,y,w] of [[516,145,31],[553,149,24],[574,143,19]])dot(x,y,'#3a171f8c',w)
  dot(509,152,'#a25a2d',93)
  for(const x of [509,600]){
   box(x,153,3,172,'#31191cb0');box(x+1,154,1,169,'#d78937')
  }
  rail(508,224,97,7)
  rail(509,325,95,22)
  const blues=['#38615b','#345750','#3c665d','#45665c','#43635c']
  for(let i=0;i<5;i++){
   const x=508+19*i
   box(x,347,19,86,ink);box(x+1,347,18,86,blues[i])
   box(x+2,348,1,83,'#6d8668')
   for(let j=0;j<4;j++){
    const u=round(x+2+13*noise(i*4+j)),v=round(352+49*noise(i*9+j))
    box(u,v,1,11+noise(u)*17,j%2?'#18233155':'#a6a46635')
   }
   p('#b46730',x+1,433,x+2,422+(i*3)%8,x+5,429,x+7,425,x+10,431,x+16,429,x+18,433)
   box(x+1,347,18,8,'#251a235d')
  }
  rail(507,433,98,17)
  box(492,307,15,41,ink);box(494,308,11,38,bronze)
  box(495,309,9,36,brass);box(496,312,7,30,umber)
  box(497,314,5,26,'#251524');dot(496,309,flax,7)
  box(502,315,1,22,rust)
  rail(488,450,130,7)
  dot(494,450,'#ffcf849c',53)
  // Drawer fronts follow the two sections of the bench, leaving a
  // clear gap between the feet and the raised plank floor.
  for(const [x,w] of [[684,210],[988,70],[1154,97]]){
   box(x,426,w,29,umber)
   box(x+2,427,w-4,26,wash(g,0,426,0,27,['#43201d',cedar,'#6e301e']))
   dot(x+3,451,rust,w-7)
   for(let i=0;i<6;i++)dot(x+13+noise(x+i)*(w-60),433+noise(i)*15,'#f6a95742',19+noise(x-i)*25)
   for(const u of [x+10,x+w-11])peg(u,441,2)
  }
  // The drawer pull is a puzzle part. Keep its whole casting intact.
  rail(1269,393,318,11,true)
  for(const x of [1270,1569])post(x,403,17,55)
  box(1286,406,280,43,umber)
  box(1288,408,276,39,wash(g,1288,407,0,40,['#762f1a','#b05e27','#8c421e']))
  dot(1289,408,sun,273);dot(1290,445,rust,273)
  for(let j=0;j<19;j++){
   const x=1298+noise(j*13)*185
   dot(x,410+noise(j)*30,j%2?'#55231c73':'#e896374d',19+noise(x)*45)
  }
  for(const x of [1301,1553])peg(x,428,3)
 }
 // The firebox draws air through the lower grate. Wedge-shaped bricks
 // leave a blackened throat just outside the live fire and ash.
 function kiln(g,b){
  const {dot,box,line,oval,noise}=b
  const p=SceneRaster.shape(g)(0,0)
  const soot='#231722',iron='#493239',edge='#a26647'
  // Steel flue above three brass-edged collars.
  const steel=wash(g,130,0,36,0,[ink,'#694235','#ac7450','#604034','#352733',ink])
  box(130,83,36,153,steel)
  box(143,88,3,136,'#ffc78670')
  box(145,114,1,67,'#ffe1a8a1')
  box(137,116,2,83,'#481d1e58')
  for(const [y,w,h] of [[99,40,7],[215,41,8],[234,45,8]]){
   box(148-w/2,y,w,h,ink)
   box(149-w/2,y+1,w-2,h-3,iron)
   dot(151-w/2,y+1,edge,w-7);dot(139,y+1,honey,10)
   box(141,y+2,4,h-4,'#ebb06894')
   for(const x of [133,162])dot(x,y+3,brass,2)
  }
  // Thin soot fan above the arch, and a refractory brick ring.
  halo(g,160,319,62,47,'#2d1019d3')
  const ring=(r,h,j)=>[160+r*sin(j),349-h*Math.cos(j)]
  for(let i=0;i<11;i++){
   const a=(i/11-.5)*Math.PI,c=((i+1)/11-.5)*Math.PI
   const high=36+round(noise(i)*2)+(i===5?3:0)
   p(ink,...ring(48,high,a),...ring(48,high,c),...ring(29,21,c),...ring(29,21,a))
   p([cedar,'#9d5026','#b6612c','#a35125'][i%4],
    ...ring(47,high-1,a+.015),...ring(47,high-1,c-.015),...ring(30,22,c-.02),...ring(30,22,a+.02))
   line(...ring(46,high-1,a+.015),...ring(46,high-1,c-.015),i<5?rust:sun)
   line(...ring(31,23,a+.02),...ring(31,23,c-.01),'#532123',2)
  }
  // Dressed jambs inside the firing door and the ash slot.
  for(const [x,y,h] of [[127,349,33],[187,349,33],[131,414,26],[184,414,8+18]]){
   box(x,y,7,h,'#4c231f');box(x+(x<160?6:0),y,1,h,'#8a4a2b')
  }
  for(const end of [-1,1]){
   const x=160+end*33,d=160+end*46
   p(soot,x,347,d,339,d,391,x,382)
   p(iron,x+end,349,d-end,343,d-end,388,x+end,381)
   line(d-end,344,d-end,387,edge)
   for(const y of [353,376]){
    box(x-2,y,6,8,soot);box(x-1,y+1,4,6,bronze);dot(x-1,y+1,brass,4)
    dot(x,y+2,honey,2);dot(x-1,y+5,umber,4)
   }
  }
  box(129,381,63,7,soot);dot(129,382,edge,62)
  for(let i=0;i<8;i++){
   box(133+i*7,378,3,5,ink);dot(133+i*7,378,rust,2)
  }
  box(128,439,63,5,ink);dot(129,440,edge,60)
  for(let i=0;i<6;i++)box(135+i*9,429,2,10,soot)
  // Wear on the wheel rim and the lower treadle. A splash of slip
  // clings below the face of the wheel, above the pedal linkage.
  oval(356,384,54,14,ink);oval(356,382,53,14,'#83603d')
  oval(356,382,50,12,'#443831')
  oval(356,377,44,10,'#231b1c')
  oval(356,376,43,9,'#ad7e4e')
  oval(356,375,41,8,'#5b3626')
  oval(356,373,39,7,'#ce9763')
  oval(356,372,39,7,'#e0ac79')
  oval(356,372,32,5,'#aa7044')
  oval(356,372,30,4,'#d19860')
  oval(356,372,13,2,'#eec18a')
  dot(330,369,flax,20)
  for(const [x,y] of [[325,390],[374,392],[382,391],[344,394]]){
   box(x,y,3,2,'#eab774')
   box(x,y+2,1,4,'#eab7749f')
  }
  p(ink,347,441,370,441,359,466,334,466)
  p(iron,348,443,368,443,358,464,336,464)
  for(let i=0;i<5;i++){
   dot(349-i*2,445+4*i,edge,16)
   dot(349-i*2,446+4*i,bronze,16)
  }
  line(336,464,347,443,sun)
 }
 function counter(g,b){
  const {box,dot,line,oval,noise}=b,p=SceneRaster.shape(g)(0,0)
  // Washed green paint. The higher rails stay dark under the counter.
  const green='#31514a',shadow='#1b2b2e',teal='#477261',shine='#74905e'
  const face=wash(g,1620,350,0,98,['#1e3234','#386052','#37534b'])
  function door(x,y,w,h,handle){
   box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,face)
   box(x+11,y+9,w-22,h-18,shadow);box(x+13,y+13,w-26,h-24,wash(g,x,y,0,h,['#1d3333','#31524a','#34554c','#27423e']))
   dot(x+13,y+13,'#1f322d',w-26);dot(x+13,y+h-12,'#618169',w-26)
   box(x+w-13,y+10,2,h-19,'#1a3131');box(x+w-11,y+10,1,h-19,'#618169')
   dot(x+3,y+4,'#6c8664',w-7)
   dot(x+2,y+h-4,shadow,w-4)
   box(x+11,y+11,1,h-19,teal);dot(x+10,y+h-9,teal,w-20)
   box(x+2,y+4,1,h-9,teal);box(x+w-3,y+2,1,h-3,shadow)
   for(let j=0;j<6;j++){
    const a=x+16+noise(j+x)*(w-34),v=y+20+noise(j+x+5)*(h-57)
    box(a,v,1,9+noise(j+a)*16,j%2?'#152b346b':'#7a966633')
   }
   for(const i of [0,1,2]){
    const u=x+5+noise(x+i*5)*(w-14),v=y+h-5
    dot(u,v,'#c78043',3);dot(u+2,v-1,'#94623f',4)
   }
   if(!handle)return
   const a=handle>0?x+w-8:x+6
   for(const v of [y+15,y+36])oval(a,v,4,3,ink)
   box(a-2,y+14,5,24,umber);box(a-1,y+14,3,23,brass)
   box(a-1,y+15,1,19,honey);dot(a-1,y+14,flax,3);dot(a-1,y+32,honey,3);dot(a-1,y+36,rust,3)
   for(const v of [y+14,y+h-24]){
    const u=handle>0?x+1:x+w-5
    box(u,v,5,11,ink);box(u+1,v+1,3,9,bronze);dot(u+1,v+1,sun,3);dot(u+1,v+5,ink,3)
   }
  }
  box(1601,349,475,108,ink)
  for(const [x,y,w,h,d] of [[1610,353,73,96,1],[1683,353,72,96,-1],[1858,362,70,87,1],[1928,362,70,87,-1],[1998,353,74,96,-1]])door(x,y,w,h,d)
  for(let j=0;j<3;j++){
   const y=353+32*j
   box(1755,y,103,32,ink);box(1756,y+1,101,29,green)
   dot(1759,y+2,teal,95);dot(1759,y+29,shadow,95)
   dot(1772,y+3,shine,30);dot(1810,y+26,'#415f50',37)
   for(const x of [1791,1822])oval(x,y+16,6,5,ink)
   box(1789,y+13,35,6,umber);box(1789,y+13,35,4,brass)
   dot(1790,y+13,honey,33);dot(1794,y+13,flax,8)
   for(const x of [1789,1821])box(x,y+14,3,4,sun)
  }
  for(const [x,y,l] of [[1618,384,23],[1620,412,16],[1644,413,12],[1663,423,11],[1711,404,18],[1743,387,11],[1767,365,8],[1863,410,14],[1913,434,9],[2005,416,17]]){
   p('#a56836',x,y,x+1,y+3,x+3,y+2,x+2,y+7,x+4,y+9,x+1,y+l,x+1,y+10,x-1,y+8)
   box(x+4,y+l-2,1,6,'#c28246')
   box(x-2,y+6,1,5,'#1b2b31')
  }
  box(1603,351,255,10,'#11142373')
  box(1857,364,140,8,'#11142364')
  dot(1602,450,'#88552e',472)
  // A solid slab rests on both side stiles. The cutout around the
  // pump spout stays free for the actual moving handle and water.
  box(2058,332,46,10,wash(g,0,332,0,10,['#8d5930','#c08048']))
  for(const [x,w] of [[1597,268],[1994,111]]){
   box(x,342,w,11,'#603425');box(x,343,w,8,'#c98c54')
   dot(x,343,'#ffe0a3',w);dot(x,351,'#885333',w)
   for(let j=0;j<w/17;j++)dot(x+noise(j)*(w-10),345+noise(j+3)*5,'#89472e6e',3+noise(j+6)*8)
  }
  box(1867,343,126,23,ink)
  box(1869,344,122,19,wash(g,0,344,0,19,['#ecc991','#c39669','#af7950']))
  dot(1869,344,flax,121);dot(1869,362,'#805031',122)
  p('#8751329a',1988,345,1991,345,1991,362,1972,362,1986,359)
  p('#674536',1862,333,1977,333,1990,342,1873,342)
  p('#403335',1865,334,1976,334,1988,341,1874,341)
  p('#538687',1872,337,1974,337,1984,341,1874,341)
  dot(1898,339,'#a6bd9d',27);dot(1938,340,'#a4c9b4',22)
  dot(1880,338,'#fff9bc',11);dot(1908,337,teal,19)
  for(let j=0;j<19;j++)dot(1874+noise(j)*107,348+noise(j+11)*11,'#6b49313d',noise(j+5)*7)
  // Hand-painted leaf marks correspond to the three canisters.
  for(const x of [1731,1780,1829]){
   const a=SceneRaster.shape(g)(x,234)
   a('#45232185',-14,-10,11,-10,13,-5,13,7,11,9,-14,9)
   dot(x-12,226,'#e6a95b',23);dot(x-12,241,'#d68d40',23)
   if(x===1731){
    a(honey,-6,4,-5,-1,-3,-4,4,-5,7,-7,6,-2,3,2,-2,4)
    line(x-6,239,x+4,230,'#816331')
   }else if(x===1780){
    for(let j=0;j<5;j++)oval(x+round(4*sin(j*1.257)),233-round(4*Math.cos(j*1.257)),2,2,honey)
    oval(x,233,2,2,'#894328');dot(x,232,flax,2)
   }else{
    oval(x,233,6,6,honey);oval(x+3,231,5,5,'#2b4156')
    dot(x+6,229,flax,3);box(x+7,228,1,3,flax)
   }
  }
 }
 // Leaf fans over the clerestory. Light comes through small gaps above
 // the bench. The thick upper branches stop behind each rafter.
 function canopy(g,b){
  const {line,box,noise}=b,pen=SceneRaster.shape(g)
  g.save()
  g.clip(new Path2D('M71 15H2096L2085 43L2068 53H108L74 46Z'))
  box(65,13,2040,44,wash(g,0,13,0,44,['#0f3435e0','#21605e8d','#553710a1']))
  for(let j=0;j<25;j++){
   const x=round(72+81*j+noise(j)*24)
   const lean=j%3?-1:1,y=19+round(noise(j+26)*25)
   line(x,60,x+37*lean,7,'#182627',4)
   line(x+3,61,x+40*lean,7,'#705527',1)
   line(x,y,x-24*lean,y-11,'#272627',2)
   for(let i=0;i<7;i++){
    const k=i+j*11,u=x+round(91*noise(k)-33)
    const v=round(19+36*noise(k+13)),d=i%2?-1:1
    const a=pen(u,v,d*(.48+.42*noise(k+15)),.48+.42*noise(k+41))
    const lit=(k+3*j)%5<2
    a('#103934',0,0,13,-7,25,-5,34,1,40,9,25,5,20,9,9,4,2,10,-7,8)
    a(lit?'#73973a':'#1d5944',-6,5,1,-2,12,-6,21,-4,31,-1,37,6,25,2,20,5,9,1,3,6)
    a(lit?'#d3d844':'#498039',1,-2,9,-7,20,-6,25,-3,15,-4,11,0,9,-3,3,1)
    if(lit)a('#ffeb75',7,-4,12,-8,20,-6,13,-6,11,-3,12,-5)
   }
  }
  for(const x of [316,683,1090,1540,1824])halo(g,x,50,107,54,'#fff49169')
  box(70,14,2030,8,wash(g,0,14,0,8,['#2c1b19a5','#3a261700']))
  box(70,51,2030,2,'#241d21ba')
  g.restore()
 }
 // The leaves outside, in the roof glass and the garden door, keep a sunlit
 // green under the room's dark. Pick them out of the painting and lay them
 // back in the moon's blue. The rafters cross the roof glass,
 // so there the brown and the black are left alone.
 const outside=[[65,13,2040,44],[512,156,88,68],[512,231,88,94]]
 let blue=null
 function pickLeaves(g){
  blue=outside.map(([x,y,w,h],n)=>{
   const c=document.createElement('canvas'),q=c.getContext('2d')
   c.width=w;c.height=h
   const pic=g.getImageData(x,y,w,h),d=pic.data
   for(let i=0;i<d.length;i+=4){
    const R=d[i],G=d[i+1],B=d[i+2],l=(.3*R+.59*G+.11*B)/(n?340:255)
    if(!n&&(G<R*.9||G<24)){d[i+3]=0;continue}
    d[i]=5+38*l;d[i+1]=13+88*l;d[i+2]=30+116*l
   }
   q.putImageData(pic,0,0)
   return {c,x,y}
  })
 }
 function moonleaf(g,dusk){
  if(!blue||!dusk)return
  g.save();g.resetTransform();g.globalAlpha=dusk
  for(const {c,x,y} of blue)g.drawImage(c,x,y)
  g.restore()
 }
 // White petals hang in front of the dark bricks and the sun patch by
 // the cup. The glazed foot of the vase casts a short shadow on the oak.
 function daisies(b){
  const {oval,dot,line,box}=b
  // Long leaves arch out of the neck, dark underneath and lit along the rib.
  const leaf=(x,y,u,v,w)=>{
   const n=Math.max(Math.abs(u-x),1),lift=(x+u)/2<193?-1:1
   for(let i=0;i<=n;i++){
    const k=i/n,q=x+(u-x)*k,m=y+(v-y)*k-9*sin(k*Math.PI),h=w*sin(Math.PI*min(1,.14+k*.86))
    box(round(q),round(m-h/2-1),1,round(h)+3,'#2b2a16')
    if(h>=1){
     box(round(q),round(m-h/2),1,round(h)+1,'#66752a')
     box(round(q),round(m-h/2),1,max(1,round(h/2)),lift<0?'#a9a63a':'#879033')
     if(i%5&&k<.8)dot(round(q),round(m),'#c9bd55')
    }
   }
  }
  // Upright blades fill the middle, with the dark between them.
  for(const [u,v,k] of [[173,469,0],[214,467,0],[188,463,0],[199,465,0],[168,484,1],[218,480,1],[182,471,1],[194,470,1],[206,474,1],[177,487,2],[190,481,2],[202,486,2]]){
   const x=193+(u-193)*.25
   line(x,504,u,v,'#2b2a16',4);line(x,504,u,v+2,['#4d5a24','#66752a','#879033'][k],2)
  }
  for(const l of [[189,504,151,491,6],[197,504,233,491,6],[189,506,162,502,5],[197,506,224,504,5]])leaf(...l)
  const flowers=[[181,451],[164,471],[176,481],[205,458],[211,484],[226,470]]
  for(const [x,y] of flowers){
   line(x,y,193,505,'#39432b',2);line(x,y,192,505,'#8e9539')
  }
  for(const [x,y] of flowers){
   for(let j=0;j<9;j++){
    const u=round(8*sin(j*.698)),v=round(8*Math.cos(j*.698))
    line(x+1,y+1,x+u+1,y+v+1,'#5b361c',3)
    line(x,y,x+u,y+v,j%3?'#fff3bd':'#ffd885',3)
    dot(x+u,y+v,'#fff7d5',2)
   }
   oval(x+1,y+1,4,4,'#a64f1f');oval(x+1,y,3,3,'#f99728');dot(x,y-2,honey,3)
  }
  dot(175,504,honey,10);dot(178,506,flax,5)
  dot(184,539,'#20162791',22);dot(181,540,'#3f232687',25)
 }
 // Every painted pixel of the bouquet, in room units, so whoever walks
 // behind it shows between the blades.
 let stems
 function bouquet(){
  if(stems)return stems
  const c=document.createElement('canvas'),X=140,Y=430,W=110,H=78
  c.width=W;c.height=H
  const g=c.getContext('2d',{willReadFrequently:true})
  g.translate(-X,-Y);daisies(SceneRaster.pens(g))
  const {data}=g.getImageData(0,0,W,H)
  stems=new Path2D()
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let n=x
   while(n<W&&data[(y*W+n)*4+3]>127)n++
   if(n>x){stems.rect((X+x)*.75,(Y+y)*.75,(n-x)*.75,.75);x=n}
  }
  return stems
 }
 function paint(g){
  g.save();g.imageSmoothingEnabled=false
  const b=SceneRaster.pens(g)
  planks(g,b)
  lining(g,b)
  underbench(g,b)
  canopy(g,b)
  millwork(g,b)
  kiln(g,b)
  counter(g,b)
  pickLeaves(g)
  g.restore()
 }
 // Warm pools of lamplight fall off across the grain.
 function lamplight(g,s,t,night){
  const lamps=s.lamps
  g.save();g.clip(floor)
  g.globalAlpha=.95+.035*sin(t*5)+.016*sin(t*13)
  if(lamps.fern&&night)halo(g,283,466,84,72,'#ff922758')
  if(lamps.fernBar){
   g.save();g.globalAlpha=night?1:.55
   halo(g,1651,491,158,148,'#ff99266b')
   halo(g,1904,486,137,125,'#ff99265d')
   g.restore()
  }
  if(lamps.pottery)halo(g,133,468,126,116,'#ff772777')
  if(lamps.coals)halo(g,1658,466,96,83,'#ff6e235b')
  g.restore()
 }
 // Wisps start at the painted spout, below the existing kettle haze.
 // The draft comes through the open sash, pulling the plume right.
 function steam(g,s,t){
  const hot=min(1,((s.discover.stoveEnd||0)-s.elapsed)/43)
  if(!(hot>0))return
  const {dot}=SceneRaster.pens(g)
  const draft=s.discover.fernOpen?9:3
  for(let k=0;k<3;k++){
   for(let i=0;i<22;i++){
    const v=(t*.41+k*.333+i*.009)%1
    const x=1626+round((draft+6*sin(t*1.8+v*8))*v-4*v)
    const y=287-round(v*58)
    g.globalAlpha=hot*.27*(1-v)*sin(i/7)
    dot(x,y,'#fff9d1',2+v*5)
    if(i<15)dot(x+1,y-1,'#c7e8ff',1+v*2)
   }
  }
 }
 function animate(g,s,v,t,night,dawn){
  g.save()
  if(s.calm)t=1
  lamplight(g,s,t,night)
  steam(g,s,t)
  g.restore()
 }
 const ahead=()=>{light??=canopyLight();sheen??=moonSheen()}
 return {paint,moonleaf,daisies,bouquet,animate,sunlight,moonlight,aperture,ahead}
})()
