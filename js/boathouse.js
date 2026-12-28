/* A slip a short walk east of the fishing pier. The green door seen on
   the water and the one in the shed are cut from the same painting. */
;(()=>{
 'use strict'
 const {sin,round,max,min}=Math
 const noise=i=>Math.abs(sin(845.13*i+12)*2731.453)%1
 function rect(g,x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h)}
 function poly(g,k,...p){
  g.fillStyle=k;g.beginPath();g.moveTo(p[0],p[1])
  for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
  g.closePath();g.fill()
 }
 function glow(g,x,y,r,color,k=1){
  g.save()
  g.globalAlpha*=k
  const q=g.createRadialGradient(x,y,0,x,y,r)
  q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00')
  rect(g,x-r,y-r,r*2,r*2,q)
  g.restore()
 }
 function flash(g,x,y,t,r){
  const a=.35+.65*max(0,sin(t*3.2))**3
  const d=round(a*r)
  glow(g,x,y,r*2,'#ffb323c7',a)
  rect(g,x-d,y-1,2*d,2,'#ffec7b')
  rect(g,x-1,y-d,2,2*d,'#fffebb')
  rect(g,x-2,y-2,4,4,'#ffffff')
 }
 // Receding steps stay above the tide. The shed and roof continue
 // past the right edge, clear of the red grill on the dry sand.
 // Native scene pixels. Reuse the door from inside the boathouse and
 // catch the opposite shore in its little pane of rolled glass.
 function entranceTile(a){
  const c=document.createElement('canvas');c.width=120;c.height=274
  const g=c.getContext('2d'),ink='#301729',sun='#ffcb72'
  const px=(x,y,w,h,k)=>rect(g,round(x),round(y),round(w),round(h),k)
  g.imageSmoothingEnabled=false
  const leaf=SceneRaster.prepare(a,107,212,[0,124,220,516])
  g.drawImage(leaf,14,59)
  // Split shingles overlap the lower row. Lift a few corners and put
  // the grain along the slope of the roof, not along the ground.
  poly(g,ink,1,45,59,2,120,2,120,48,3,48)
  for(let j=0;j<6;j++){
   const x=58-j*10,y=3+j*7
   let u=x,n=j+2
   while(u<120){
    const width=16+round(noise(n*19+j)*11),k=n*23+j
    const edge=y+6+(noise(k+9)<.4?1:0)
    poly(g,ink,u,y+1,u+width+1,y+1,u+width-5,edge+2,u-6,edge+2)
    poly(g,['#622626','#522024','#6c3326','#713324'][k%4],u,y+1,u+width-1,y+1,u+width-7,edge,u-5,edge)
    for(let i=0;i<8;i++){
     const v=u+2+noise(k*93+i)*(width-6),t=y+1+noise(k*117+i)*3
     line(g,i%3?'#3719269c':'#c366336b',.8,v,t,v-3,t+2)
    }
    px(u-4,edge-1,width-2,1,n%3?'#a64b2f':'#c46732')
    px(u-1,edge-1,3+noise(k)*7,1,n%2?'#e98b46':'#793224')
    px(u-4,edge,3,1,'#41181d')
    if(u===x){
     px(u-6,edge-2,3,1,sun);px(u-5,edge-1,4,1,'#e28434')
    }
    u+=width;n++
   }
  }
  // Recessed eave, rafter tails and vertical jamb at the water's edge.
  px(4,44,116,24,ink)
  px(5,45,115,13,tint(g,0,45,0,58,'#ab4f25','#672019','#9a4122','#371721'))
  px(5,45,115,2,'#d9712c');px(7,45,93,1,sun)
  for(const x of [9,57,105]){
   px(x,56,12,12,ink);px(x+1,57,9,7,'#632523');px(x+1,57,9,2,'#ae5526')
  }
  px(13,66,107,27,tint(g,0,66,0,93,'#1b081cad','#1b0a2208'))
  px(13,66,9,207,ink)
  px(14,67,6,205,tint(g,14,0,20,0,'#ca662c','#73321e','#954c2a','#602220'))
  px(15,91,1,169,'#f49c42')
  for(let i=0;i<90;i++){
   const x=i%2?8+noise(i)*110:14+noise(i)*5,y=i%2?45+noise(i+3)*11:69+noise(i+3)*193
   px(x,y,i%2?1+i%7:1,i%2?1:1+i%9,i%3?'#32131983':'#f297447d')
  }
  // Chipped enamel boathouse sign and its two screws.
  px(31,48,79,23,'#1a0e1ae0');px(32,48,77,20,'#693825')
  px(33,49,75,18,'#e0a052');px(34,50,73,16,'#113c3c')
  px(35,51,70,1,'#236561');px(33,49,61,1,'#ffcf7b')
  for(let i=0;i<21;i++)px(34+noise(i)*70,i%3===0?66:50+i%3,1+i%3,1,i%2?'#b57632':'#222e32')
  for(const x of [37,103]){
   px(x-1,57,3,4,ink);px(x-1,57,3,2,'#b47a39');px(x,57,2,1,sun)
  }
  g.font='bold 13px Cedar';g.textAlign='center';g.fillStyle='#081523';PanelType.draw(g,'BOATS',71,64,13)
  g.fillStyle='#ffe7a2';PanelType.draw(g,'BOATS',70,63,13)
  // Recessed brass rim, individual screws, inner shadow and two glints.
  const metal=tint(g,-19,-16,19,19,'#874320','#fda93b','#914721','#e6962e','#85401e')
  const lake=Scene.art('lake')
  if(lake?.naturalWidth){
   g.save();g.translate(54,129)
   for(const [x,y,w,h,col] of [[-2,2,21,25,'#1d1018cb'],[0,0,20,24,ink],[0,0,19,23,metal],[0,1,14,18,ink],[0,1,13,17,'#412320']])oval(g,x,y,w,h,col)
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5,u=round(16*sin(a)),v=round(20*Math.cos(a))
    px(u-1,v-1,3,3,'#612e1d');px(u-1,v,2,2,'#bd7227');px(u,v-1,2,1,'#ffdb74')
   }
   g.beginPath();g.ellipse(0,0,12,16,0,0,Math.PI*2);g.clip()
   g.drawImage(SceneRaster.prepare(lake,26,34,[176,26,259,325]),-13,-17)
   px(-12,-16,24,32,tint(g,0,-16,0,16,'#175659af','#d5fbff15','#0e3b5790'))
   line(g,'#e7fcff97',1,-10,2,-7,-7,-3,-10)
   px(-7,-8,2,2,'#e0fcff');px(5,6,6,1,'#94dfed')
   g.restore()
  }
  for(const [x,y,w] of [[49,106,8],[40,113,2],[60,108,3],[57,151,4],[42,145,3]])px(x,y,w,1,'#ffe690')
  return c
 }
 let door,board
 function paintedEntrance(g,s,t,night,dawn){
  const a=Discover.art('boathouse')
  if(!door&&a?.naturalWidth){
   door=entranceTile(a)
   board=SceneRaster.prepare(a,129,84,[290,742,373,104])
  }
  poly(g,'#40203270',861,391,885,346,960,350,960,397,909,407)
  for(let i=0;i<13;i++){
   const y=340+i*4,dx=round(sin(i*.9+t*2.2)*3)
   rect(g,877+dx,y,80,2,'#38243354')
  }
  for(const x of [886,951]){
   rect(g,x,323,11,50,'#2c1621');rect(g,x+2,325,5,46,'#874929')
  }
  for(let i=0;i<4;i++){
   const x=883-i*2,y=342+i*12
   rect(g,x,y,960-x,14,'#3b2024')
   if(board)g.drawImage(board,2,i*18+1,97,17,x+1,y+1,959-x,11)
   else rect(g,x+1,y+1,959-x,10,'#87472c')
   rect(g,x+1,y+5,959-x,7,'#320d0d77');rect(g,x+2,y+4,958-x,1,'#ffbe66')
   rect(g,x+1,y+1,1,10,'#d4753b')
   for(const u of [x+5,949]){
    rect(g,u,y+2,2,2,'#49282a');rect(g,u,y+2,1,1,'#d6c9b6')
   }
  }
  if(door)g.drawImage(door,870,138,90,205.5)
  else rect(g,883,190,42,151,'#274338')
  if(s.beachArt==='clean')beachWood.facade(g)
  if(night||dawn||s.rain>.1){
   const k=night?'#0c1d44a9':dawn?'#f5812948':'#18386445'
   poly(g,k,871,171,916,140,960,140,960,395,877,395,877,381,884,344,880,344,880,190,874,190)
  }
 }
 function facade(g,s,t,night,dawn){
  if(s.beachArt==='refined')BoathouseExterior.paint(g,s,t,night,dawn)
  else paintedEntrance(g,s,t,night,dawn)
  // The lantern, slip number and working lock share their positions.
  g.save();g.translate(951,207);g.scale(.75,.75)
  const brass=night?'#936039':'#ad642a',lit=night?'#fff1b6':'#ffcf89'
  rect(g,-7,-13,14,26,'#2d1520')
  rect(g,-6,-11,12,22,brass)
  rect(g,-5,-9,10,18,tint(g,-5,0,5,0,brass,lit,night?'#f99b24':'#cc8546'))
  poly(g,'#2f1624',-10,-10,-4,-16,4,-16,10,-10,10,-8,-10,-8)
  poly(g,brass,-8,-10,-4,-14,3,-14,6,-10)
  rect(g,-5,-14,7,1,'#ffcd6e');rect(g,-4,-13,3,1,'#e5923c')
  rect(g,-6,-2,12,1,'#532321');rect(g,2,-8,1,17,'#602418')
  rect(g,-8,9,16,4,'#351420');rect(g,-6,10,13,1,brass);rect(g,-6,10,5,1,'#fbaf44')
  if(night)glow(g,0,1,54,'#ff9f4892')
  g.restore()
  // Slip number below the porthole. Its chipped red enamel and ivory
  // numerals match the paint on the cork once it comes out of the lake.
  rect(g,902,254,16,10,'#24191a')
  rect(g,903,254,14,9,night?'#80523a':'#b5804a')
  rect(g,904,255,12,7,night?'#652628':'#9d3720')
  for(const [x,y,w,h] of [[906,256,3,1],[906,260,3,1],[906,257,1,3],[908,257,1,3],
    [911,256,3,1],[913,257,1,1],[912,258,1,1],[911,259,1,2]]){
   rect(g,x,y,w,h,night?'#b8a387':'#ffe7ab')
  }
  if(!s.discover.boatOpen){
   g.save();g.translate(932.25,285);g.scale(.75,.75)
   const metal=night?'#785650':'#bf6220'
   oval(g,-1,4,8,7,'#21101bae')
   rect(g,-5,-5,10,8,'#321525');rect(g,-4,-6,8,2,'#5c3424')
   rect(g,-4,-5,8,7,night?'#837797':'#dd9b52');rect(g,-2,-3,4,6,'#392321')
   rect(g,-3,-5,6,1,night?'#b3b8cd':'#ffdd9c')
   rect(g,-6,0,12,9,'#351626');rect(g,-5,1,10,7,metal)
   rect(g,-4,1,6,6,night?'#997452':'#f09d31');rect(g,-5,1,9,1,s.discover.boatKey?'#fff5bf':night?'#d4ad6c':'#ffcf69')
   rect(g,-1,3,3,2,'#411a24');rect(g,0,5,1,2,'#411a24')
   g.restore()
  }
 }
 const opening=new Path2D('M220 99L255 65H814L847 99V218H220Z')
 function bay(g){g.clip(opening)}
 // Native pixels in the painted slip, from (294,272) to the first plank.
 // Separate one rigid launch, including the motor, wheel and windshield,
 // from the original water. Keep the chrome and curved seat tops intact.
 let slip
 function cutLaunch(screen,img){
  function layer(){
   const c=document.createElement('canvas')
   c.width=836;c.height=200
   return c.getContext('2d')
  }
  const outline=new Path2D(
   'M105 185 L101 155L99 153L100 146L97 142L96 150L91 151L92 160L90 162L90 180'+
   ' L56 180L51 184L50 180L43 179L41 174L45 171L52 171L49 165L53 162L58 171L63 171L63 161L40 158L46 154L58 153Q65 152 63 138'+
   ' L60 120L44 111L40 104L43 101L44 80Q45 62 64 58Q85 53 113 56L118 62L128 68L131 98L140 103'+
   ' Q159 86 176 78L182 81L197 80Q227 75 277 74L335 73Q338 59 355 59Q369 60 378 71L421 69'+
   ' L445 44Q464 26 490 24Q501 22 506 29L543 68L653 69L653 68L643 67L644 65L678 68L679 70L667 70L671 73'+
   ' L733 82L737 79L733 78L733 75L754 77L754 80L748 80L750 84L764 88L768 92L762 95'+
   ' L741 115L729 130L716 146Q697 170 682 177Q615 180 451 182Q276 184 105 185Z'+
   ' M90 141L92 122Q93 116 105 114L108 109L101 110L95 114L91 121L89 137Z'+
   ' M123 114L137 104L131 102L123 108L115 110L115 114Z')
  const water=layer(),cover=layer(),back=layer()
  water.drawImage(screen,-294,-272)
  // Borrow horizontal runs of unobstructed lake at the same depth.
  // This fills the strips exposed as the hull lifts, without dragging
  // pixels of the shore, forest or wooden floor along with the boat.
  for(let x=0;x<836;x+=207)back.drawImage(water.canvas,560,20,207,47,x,20,207,47)
  for(let x=0;x<836;x+=203)back.drawImage(water.canvas,563,47,203,20,x,67,203,20)
  for(let x=0;x<836;x+=36)back.drawImage(water.canvas,777,86,36,112,x,86,36,112)
  for(let x=17;x<136;x+=26)back.drawImage(water.canvas,8,72,26,124,x,72,26,124)
  cover.fill(outline,'evenodd')
  cover.lineJoin='round';cover.lineWidth=5;cover.stroke(outline)
  back.globalCompositeOperation='destination-in';back.drawImage(cover.canvas,0,0)
  water.drawImage(back.canvas,0,0)
  const sx=img.naturalWidth/1280,sy=img.naturalHeight/720
  const hull=SceneRaster.prepare(img,round(836*sx),round(200*sy),[294*sx,272*sy,836*sx,200*sy],true)
  const c=hull.getContext('2d')
  c.scale(hull.width/836,hull.height/200)
  c.globalCompositeOperation='destination-in';c.fill(outline,'evenodd')
  // Retain a little of the transmitted lake through the blue glass.
  c.globalCompositeOperation='destination-out';c.globalAlpha=.37
  c.fill(new Path2D('M428 67L447 46Q468 29 492 28Q511 25 487 65L473 65Q475 37 448 67Z M494 65L508 38L533 67Z'))
  // Mirror the actual chine, compressed by the low viewing angle.
  const mirror=layer()
  mirror.transform(1,-.021,0,-.64,0,305)
  mirror.drawImage(hull,0,0,836,200)
  return {hull,water:water.canvas,mirror:mirror.canvas}
 }
 function mooringLine(g,x,y,side,bx,by){
  // A loose bow or stern line between the moving cleat and a fixed post.
  const sag=side>0?16:20
  const p=new Path2D()
  p.moveTo(x,y);p.quadraticCurveTo((x+bx)/2,(y+by)/2+sag,bx,by)
  g.lineCap='round'
  for(const [col,w] of [['#38212a',3.6],['#bc7734',2.1],['#efbf73',1]]){
   g.strokeStyle=col;g.lineWidth=w;g.stroke(p)
  }
  g.setLineDash([1.6,4.4]);g.lineCap='butt';g.strokeStyle='#77402888';g.lineWidth=2;g.stroke(p);g.setLineDash([])
  g.save();g.translate(x,y);g.scale(side,1)
  oval(g,0,5,9,4,'#1d1022a1')
  rect(g,-4,-4,9,10,'#221a21');rect(g,-2,-5,6,8,'#58403a')
  rect(g,-7,-5,16,3,'#31282a');rect(g,-6,-5,14,1,'#d4ab78')
  line(g,'#e3a854',2.3,-5,0,1,2,5,1,5,-1,-4,-2)
  g.restore()
 }
 // Each opening has a different waterline. In the shallows, stop at
 // the rocks, canoe, cairn and branches. The hull is drawn afterwards.
 const waterViews={
  boathouse:[219,182,627,36,'M221 182H846V218H221Z'],
  camp:[0,229,261,168,'M0 229H257L250 251L223 263L209 288L185 301L162 309L174 326L204 332L175 364L131 384L87 388H0Z'],
  island:[0,151,834,240,'M0 151H831L827 181L751 197L664 219L629 271L591 310L584 331L549 355L538 373L529 372L521 349L507 307H484L472 346L456 380H382L376 344L356 331L319 329L217 337L177 352L151 385H0Z']
 }
 for(const view of Object.values(waterViews))view[4]=new Path2D(view[4])
 let ripple
 function lakeLight(g,s,t){
  if(s.calm)return
  const [x,y,w,h,edge]=waterViews[s.room]
  const z=SceneRaster.scale,l=round(x*z),top=round(y*z),W=round(w*z),H=round(h*z)
  if(!ripple){
   const c=document.createElement('canvas')
   c.width=1120;c.height=336
   ripple=c.getContext('2d')
  }
  // Sample this frame at native resolution to preserve the reflections
  // of the surrounding woods, time of day and current weather.
  ripple.drawImage(g.canvas,l,top,W,H,0,0,W,H)
  const air=ValleyDay.at(s),wave=.38+.94*air.wind
  g.save();g.clip(edge)
  g.setTransform(1,0,0,1,0,0)
  g.imageSmoothingEnabled=false
  for(let j=1;j<H-4;j+=2){
   const depth=Math.min(1,j/174+.21)
   const q=sin(j*.37-t*2.6)+.53*sin(j*.19-t*1.41)+.4*sin(j*2.04+t*.67)
   const drift=round((2.4+depth*3)*wave*q)
   const roll=round(wave*depth*sin(j*.48-t*1.83))
   g.globalAlpha=(.29+.28*depth)*Math.min(1,wave*1.6)
   if(drift||roll)g.drawImage(ripple.canvas,0,j,W,2,l+drift,top+j+roll,W,2)
  }
  // The last few inches of wash advance along the sand and drain
  // back. Keep the post, the beached canoe and its shadow stationary.
  if(s.room!=='boathouse'){
   const lengths=s.room==='camp'?[[0,179]]:[[0,147],[388,459]]
   for(const [start,end] of lengths){
    for(let i=round(start*z);i<end*z;i+=4){
     const dy=round(wave*(2.3*sin(t*2.1-i*.024)+sin(t*1.28+i*.03)))
     if(!dy)continue
     for(let k=0;k<3;k++){
      g.globalAlpha=k===1?.82:.34
      const j=H-36+k*12
      g.drawImage(ripple.canvas,i,j,4,12,i,top+j+dy,4,12)
     }
    }
   }
  }
  g.restore()
 }
 // Where the lanterns reach, the night never lands on the paint, so wood,
 // rope and brass keep their own colors with no haze laid over them. The
 // lake outside is too far off to catch any of it.
 const nights=[]
 // At dusk and dawn the lake has its own light, and `dusk` says how much of
 // the night has reached the walls.
 // The porthole in the door looks out on the same evening. The lantern beside
 // it doesn't reach the water, so this goes over the room's own dark.
 function porthole(g,hour){
  g.save();g.beginPath();g.ellipse(48.7,160.3,17.5,26.5,0,0,Math.PI*2);g.clip()
  WeatherArt.lowSun(g,30,133,38,54,hour.low,hour.dawn)
  WeatherArt.moonlight(g,30,133,38,54,hour.night)
  if(hour.rain)WeatherArt.overcast(g,30,133,38,54,hour.rain)
  g.restore()
 }
 function nightfall(g,lamp,refined,dusk=0){
  const [tint,veil]=nights[+lamp]??=['#435486','#0a194950'].map((color,veil)=>{
   const c=document.createElement('canvas'),q=c.getContext('2d')
   c.width=240;c.height=135
   q.scale(.25,.25)
   rect(q,0,0,960,540,color)
   q.globalCompositeOperation=veil?'destination-out':'lighten'
   function pool(x,y,r,flat,k){
    q.save();q.translate(x,y);q.scale(1,flat)
    const fall=q.createRadialGradient(0,0,0,0,0,r)
    for(const [at,a] of [[0,1],[.25,.82],[.5,.46],[.75,.15],[1,0]])
     fall.addColorStop(at,veil?`rgba(0,0,0,${a*k})`:`rgb(${[[67,255],[84,205],[134,142]].map(([n,l])=>round(n+(l-n)*a*k))})`)
    rect(q,-r,-r,2*r,2*r,fall)
    q.restore()
   }
   if(lamp){pool(194,148,265,1,1);pool(150,402,215,.4,.62)}
   pool(898,114,175,1,.95)
   return c
  })
  function lay(tint,veil){
   g.globalCompositeOperation='multiply';tint()
   g.globalCompositeOperation='source-over';veil()
  }
  const flat=color=>()=>rect(g,0,0,960,540,color)
  const lit=map=>()=>g.drawImage(map,0,0,960,540)
  g.save();g.imageSmoothingEnabled=true
  g.save()
  if(refined){g.resetTransform();g.clip(BoathouseBay.aperture);g.scale(4/3,4/3)}else bay(g)
  if(dusk)rect(g,0,0,960,540,'rgba(18,18,52,'+dusk*.42+')')
  else lay(flat('#435486'),flat('#0a194950'))
  g.restore()
  const walls=new Path2D('M0 0H960V540H0Z')
  walls.addPath(refined?BoathouseBay.aperture:opening,refined?new DOMMatrix([.75,0,0,.75,0,0]):undefined)
  g.clip(walls,'evenodd')
  g.globalAlpha=dusk?.78*dusk:1
  lay(lit(tint),lit(veil))
  g.restore()
 }
 // Re-light the painted lanterns through their actual wire cages.
 // Both crops are taken before the room receives its evening tint.
 const lampTiles=[]
 function lanterns(g,lamp,t,lamps){
  const pulse=.93+.045*sin(t*3.17)+.025*sin(t*6.1)
  g.save();g.imageSmoothingEnabled=false
  if(lamp){
   glow(g,194,148,43,'#ff9a2484',pulse)
   g.save()
   g.clip(new Path2D('M176 137L186 126H202L212 137L205 162L200 166H187L182 160Z'))
   g.drawImage(lamps[0],174,120,42,51)
   glow(g,194,148,14,'#ffde77a0',pulse)
   g.restore()
  }
  glow(g,898,114,31,'#ff8a4270',pulse)
  g.clip(new Path2D('M886 97L899 91L912 97L914 125L909 132L888 132L883 123Z'))
  g.drawImage(lamps[1],879,87,39,48)
  glow(g,899,116,11,'#ffcf6699',pulse)
  g.restore()
 }
 function launchAtRest(g,s,t,night){
  const img=Discover.art('boathouse')
  if(!img?.naturalWidth)return
  const {water,hull,mirror}=slip??=cutLaunch(g.canvas,img)
  if(s.calm)t=1
  lakeLight(g,s,t)
  // The bow rises a little ahead of the heavier outboard. A second,
  // shorter wave keeps the two ends out of lockstep on the moorings.
  const swell=s.calm?0:.61+.85*ValleyDay.at(s).wind
  const drift=swell*(2.6*sin(t*1.08)+1.1*sin(t*1.85+.4))
  const lift=swell*(3.15*sin(t*1.62)+1.1*sin(t*2.43+.6))
  const pitch=swell*(.0048*sin(t*1.62+1.6)+.0022*sin(t*2.43+1.2))
  const yAt=(x,y)=>y+lift+pitch*(x-405)
  g.save()
  g.translate(220.5,204);g.scale(.75,.75)
  g.imageSmoothingEnabled=false
  g.drawImage(water,0,20,836,147,0,20,836,147)
  // The narrow wash in front catches a broken reflection. Let the
  // ripples run on past both ends, but stop at the lip of the pier.
  for(let j=167;j<200;j+=2){
   const wave=round(2.5*sin(j*1.2+t*1.9)+sin(j*.7-t*2.6))
   g.drawImage(water,6+wave,j,823,2,6,j,823,2)
  }
  mooringLine(g,-4,147,-1,143+drift,yAt(143,112))
  g.save()
  g.beginPath();g.rect(0,14,836,186);g.clip()
  g.translate(405+drift,183+lift);g.rotate(pitch);g.translate(-405,-183)
  for(let y=174;y<200;y+=2){
   g.globalAlpha=.36*(200-y)/26
   const shift=(y-171)*.34*sin(3*t+y*2.3)
   g.drawImage(mirror,0,y,836,2,shift,y,836,2)
  }
  g.globalAlpha=1
  oval(g,70,181,33,4,'#081a2a7c')
  g.save();g.translate(396,182);g.rotate(-.013)
  oval(g,0,0,304,6,'#071c287d')
  g.restore()
  for(const [x,y] of [[68,180],[682,177]]){
   for(let j=0;j<3;j++){
    const f=(t*.42+j/3+(x===68?.19:0))%1
    g.globalAlpha=.51*(1-f)
    g.beginPath();g.ellipse(x,y,16+f*47,2+f*8,0,.1,Math.PI*1.94)
    g.strokeStyle='#aaf7ff';g.lineWidth=1.1;g.stroke()
   }
  }
  g.globalAlpha=1
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='low'
  g.drawImage(hull,0,0,836,200)
  // The painted boot stripe rises with the boat. The finer water edge
  // travels along it, letting individual wavelets lap over the paint.
  const waterline=x=>184.8-7.5*((x-100)/574)**2+.63*sin(x*.10+t*1.9)+.38*sin(x*.27-t*3.1)
  g.beginPath()
  for(let x=106;x<682;x+=4)g.lineTo(x,waterline(x))
  g.strokeStyle='#092f38aa';g.lineWidth=2.2;g.stroke()
  g.strokeStyle='#86e4cc71';g.lineWidth=.9;g.stroke()
  for(let j=0;j<37;j++){
   const x=111+noise(j)*556
   const y=waterline(x)
   const k=max(0,sin(t*2.3+j*3.6))
   g.globalAlpha=.61*k*k
   rect(g,x+4*sin(t*1.3+j),y,3+noise(j+.2)*16,1.1,'#bffffd')
  }
  g.globalAlpha=1
  if(!night)flash(g,517,47,t*.54,5)
  g.restore()
  mooringLine(g,841,170,1,744+drift+102*pitch,yAt(744,81))
  g.restore()
 }
 let ridge,lastPull=-100,now=0
 function dock(g,s,v,t,night,dawn){
  now=v.t
  const lamp=!s.discover.shedDark
  // The roof braces stay fixed. Only camera movement
  // exposes a different part of the ridge through the open bay.
  const pan=!s.calm&&Number.isFinite(v.viewCenter)
  const shift=pan?round((v.viewCenter-480)*.063):0
  const refined=s.boathouseArt==='refined'
  let mast=689
  if(refined)mast=BoathouseBay.paint(g,s,v,t,night)
  else if(pan){
   const img=Discover.art('boathouse')
   if(!ridge&&img?.naturalWidth)ridge=SceneRaster.prepare(img,910,205,[385,114,1085,266])
   if(ridge){
    g.save();bay(g)
    g.imageSmoothingEnabled=false
    g.drawImage(ridge,192+shift,65,682,154)
    g.restore()
    mast=192+round(682*(1199-385)/1085)+shift
   }
  }
  if(!refined)launchAtRest(g,s,t,night)
  if(night){
   const lamps=lampTiles[+refined]??=[[232,160,56,68],[1172,116,52,64]].map(([x,y,w,h])=>{
    const tile=document.createElement('canvas')
    tile.width=w;tile.height=h
    tile.getContext('2d').drawImage(g.canvas,x,y,w,h,0,0,w,h)
    return tile
   })
   ColdLamp[lamp?'ready':'draw'](g,'boat')
   nightfall(g,lamp,refined)
   porthole(g,{low:0,night:1})
   g.save();bay(g);g.translate(shift,0)
   // No stars through rain cloud.
   g.globalAlpha=max(0,1-3*(s.rain||0))
   for(let j=0;j<60;j++)rect(g,232+noise(j)*567,67+noise(j+52)*43,1.2,1.2,'#cfeeff99')
   g.globalAlpha=1
   if(Aurora.active(s,true)){
    Aurora.sky(g,244,59,580,65,t,1-.5*s.rain)
    Aurora.water(g,252,179,555,46,t,1-.5*s.rain)
   }
   g.restore()
   if(refined)BoathouseBay.lights(g,s,v,t)
   lanterns(g,lamp,t,lamps)
  }else{
   ColdLamp[lamp?'ready':'draw'](g,'boat')
   const hour=WeatherArt.hour(s)
   if(s.rain&&!hour.low&&!hour.night)porthole(g,hour)
   if(hour.low||hour.night){
    g.save()
    if(refined){g.resetTransform();g.clip(BoathouseBay.aperture)}else bay(g)
    WeatherArt.lowSun(g,0,0,g.canvas.width,g.canvas.height*.85,hour.low,hour.dawn)
    WeatherArt.moonlight(g,0,0,g.canvas.width,g.canvas.height,hour.night*.7)
    g.restore()
    if(hour.night)nightfall(g,lamp,refined,hour.night)
    porthole(g,hour)
    g.save();g.globalAlpha=hour.low;rect(g,0,0,960,540,'#f06a1a22');g.restore()
   }
   if(s.rain){
    // The whole slip goes grey. The boards indoors only lose the sun,
    // and by dusk the lanterns are all that lights them.
    g.save()
    if(refined){g.resetTransform();g.clip(BoathouseBay.aperture)}else bay(g)
    WeatherArt.overcast(g,0,0,g.canvas.width,g.canvas.height,s.rain*.8)
    g.restore()
    WeatherArt.overcast(g,0,0,960,540,s.rain*.5*(1-hour.night))
   }
  }
  if(refined){
   g.save();g.resetTransform()
   BoathouseFrame.animate(g,s,t,night,dawn,v.t-lastPull)
   g.restore()
  }else{
   // The switch is at hand height. Glints on the ball chain disappear
   // with the lamp and the little wooden toggle rocks after a pull.
   const age=v.t-lastPull,wiggle=s.calm?0:3*sin(age*14)*Math.exp(-max(0,age)*3)
   const toggle=198+wiggle
   const drop=247+(s.calm?0:6*max(0,1-Math.abs(age-.13)*6))
   line(g,'#211528bc',1.7,194,168,toggle,drop)
   for(let i=0;i<16;i++)rect(g,round(194+(toggle-194)*i/16),round(169+(drop-169)*i/16),1.5,1.7,lamp?'#efb957':'#815b35')
   oval(g,toggle,drop+4,3.8,7,'#3d1e1d');oval(g,toggle,drop+3,2.5,5,lamp?'#db8839':'#865130')
  }
  const light=.4+.6*max(0,sin(t*1.98-.9))
  glow(g,mast,105,6,'#ff6152',light)
  rect(g,mast-1,104,2,2,'#f57b5c')
  // The choppy reflections and hull glints run on separate clocks.
  if(!refined)for(let i=0;i<112;i++){
   const x=224+noise(i)*607,y=181+noise(i+41)*156
   if(y>=219&&(x>233&&x<807))continue
   const b=sin(t*2+i*41)
   g.globalAlpha=(.08+.55*max(0,b)**2)*(1-.85*s.rain)
   rect(g,x+round(b*3),y,4+noise(i+1)*10,1.5,night?'#a9ddff':'#f2f6d7')
  }
  if(!refined&&!s.calm)for(let j=0;j<52;j++){
   const x=noise(2*j)*885,y=365+noise(4*j+1)*156
   g.globalAlpha=.12*max(0,sin(t*2.6+noise(j+23)*42))**2
   rect(g,x+2*sin(j+t),y,8+noise(3*j+41)*33,1.5,night?'#a4e0e8':'#ffefad')
  }
  g.globalAlpha=1
  if(!s.calm&&s.rain>.16)for(let j=0;j<round(s.rain*89);j++){
   const x=260+noise(j)*545,y=67+(noise(j+18)*150+t*316)%144
   rect(g,x,y,1,6,'#c7ecff80')
  }
  // Each finished course leaves its own cloth burgee on the crossbeam.
  // The stitches and sail stripe match the boat at One Pine.
  for(let i=0;i<3;i++){
   if(!s.discover.regatta?.[i])continue
   const x=290+i*42,y=52
   const tip=x+(s.calm?0:2.7*sin(1.9*t+i))
   const stripe=Voyage.runs[i].stripe
   poly(g,'#24112386',x-13,y,x+17,y,tip+4,y+45)
   poly(g,stripe,x-15,y,x+15,y,tip,y+41)
   line(g,'#613122',1,x-15,y,tip,y+41,x+15,y)
   line(g,'#ffcb82',1.3,x-14,y+2,x+14,y+2)
   poly(g,'#ffe3a2',x-9,y+15,x,y+20,x+9,y+15,x+7,y+19,x,y+24,x-7,y+19)
   for(const xx of [x-12,x+11]){rect(g,xx-1,y,3,3,'#53231e');rect(g,xx,y,1,1,'#ffdb96')}
   if(night)poly(g,'#040e2f65',x-15,y,x+15,y,tip,y+41)
  }
 }
 function line(g,k,w,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.strokeStyle=k;g.lineWidth=w;g.stroke()
 }
 function oval(g,x,y,w,h,k){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=k;g.fill()
 }
 function tint(g,x,y,u,v,...colors){
  const f=g.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>f.addColorStop(i/(colors.length-1),color))
  return f
 }
 function type(g,ink,body,size,x,y,align='center'){
  g.fillStyle=ink;g.font='bold '+size+'px Cedar';g.textAlign=align
  PanelType.legend(g,body,x,y,size)
 }
 // The same survey is folded on the lid and opened at the chart table.
 // Coordinates are fractions of the chart, in the same west-to-east order
 // as the three landings on the lake. The arrow of the compass points up.
 function lakeChart(g,s,mobile,selection){
  const f=mobile?510:914,h=mobile?680:510
  const w=f-56,H=mobile?360:286
  const pigment='#3b4241',ink='#1c474b',brown='#794331',red='#a34029'
  g.save()
  poly(g,'#30182291',5,7,f+5,4,f+7,h+6,9,h+11)
  const paper=tint(g,0,0,f,h,'#e7bb72','#ffe7ac','#f6d99b','#ecc384','#dbac65')
  poly(g,paper,-2,0,f,2,f+1,h-2,f-75,h,f-80,h-2,f-102,h,0,h)
  g.strokeStyle='#7340228f';g.lineWidth=1;g.strokeRect(8.5,8.5,f-17,h-17)
  type(g,ink,'CEDAR  LAKE',mobile?31:33,f*.5,48)
  if(!mobile){
   type(g,brown,'W E S T',15,40,45,'left')
   type(g,brown,'E A S T',15,f-40,45,'right')
  }
  g.translate(28,69)
  rect(g,-3,-3,w+6,H+6,pigment)
  rect(g,-2,-2,w+4,H+4,'#ffe9bb')
  rect(g,-1,-1,w+2,H+2,pigment)
  g.save();g.beginPath();g.rect(0,0,w,H);g.clip()
  rect(g,0,0,w,H,tint(g,0,0,w*.7,H,'#a4c4ae','#c8dabc','#aed1bd','#88b9ac'))
  g.save();g.translate(w*.64,H*.78);g.scale(w/H,1)
  glow(g,0,0,H*.32,'#27778544')
  for(let n=1;n<=3;n++){
   g.beginPath()
   for(let i=0;i<=72;i++){
    const a=Math.PI*i/36,k=H*(.062*n+.023*sin(a*3)+.014*sin(a*5+1))
    g.lineTo(k*Math.cos(a),k*sin(a)*.94)
   }
   g.closePath();g.strokeStyle='#216a772b';g.lineWidth=.75;g.stroke()
  }
  g.restore()
  for(let i=0;i<160;i++){
   const x=w*noise(i+.27),y=H*noise(i+.46)
   rect(g,x,y,1+noise(i)*12,1,'#426b722d')
  }
  const coast=[
   [[-.1,-.1],[.36,-.1],[.235,.055],[.196,.22],[.143,.24],[.147,.36],[.118,.44],[.1,.72],[.011,.86],[-.1,1.4]],
   [[.391,.386],[.433,.307],[.465,.243],[.508,.269],[.534,.373],[.563,.4],[.616,.456],[.525,.464],[.437,.433]],
   [[.689,-.1],[1.06,-.1],[1.12,.91],[.953,.771],[.925,.587],[.851,.392],[.76,.311],[.798,.196],[.759,.075]]
  ]
  for(const pts of coast){
   let path=[]
   for(let j=0;j<pts.length;j++){
    const [x,y]=pts[j],[u,v]=pts[(j+1)%pts.length]
    for(let q=0;q<1;q+=.08)path.push((x+(u-x)*q)*w+noise(j+q)*6-3,(y+(v-y)*q)*H+noise(j-q)*7-3)
   }
   path.push(path[0],path[1])
   g.lineJoin='round'
   line(g,'#44869185',41,...path);line(g,'#c0d6b5',39,...path)
   line(g,'#7caa9e',25,...path);line(g,'#dae1b9',23,...path)
   line(g,'#456762',3,...path);poly(g,'#ead299',...path)
   g.save();g.clip();line(g,'#c69f67',7,...path);line(g,'#f3db9b',21,...path)
   for(let i=0;i<560;i++){
    const x=round(w*noise(i+19)),y=round(H*noise(3*i+43))
    line(g,'#6b784757',1,x,y+3,x+3,y-3)
   }
   g.restore()
  }
  for(let i=0;i<w;i+=w/10)rect(g,round(i),0,1,H,'#515e571e')
  for(let i=0;i<H;i+=H/6)rect(g,0,round(i),w,1,'#515e571e')
  for(let i=0;i<60;i++){
   rect(g,round(i*w/60),0,1,i%5?4:8,'#36535b9c')
   rect(g,round(i*w/60),H-(i%5?4:8),1,8,'#36535b9c')
  }
  for(const [x,y,n] of [[.23,.27,9],[.43,.11,7],[.39,.74,14],[.28,.91,9],[.67,.2,6],[.8,.775,21],[.78,.927,25],[.62,.64,33],[.3,.42,11],[.71,.44,15]]){
   type(g,'#29575ba0',String(n),14,x*w,y*H)
  }
  function pine(x,y,z){
   line(g,ink,1.2,x,y,x,y-z)
   for(let i=0;i<4;i++){
    const v=y-z*(.55-i*.14),a=z*(.19+i*.047)
    poly(g,i===3?'#365c4b':'#477159',x-a,v,x,v-z*.39,x+a,v,x,v-2)
   }
  }
  for(let i=0;i<9;i++){
   pine(w*(.012+i*.013),H*(.15+noise(i)*.16),12+noise(i+1)*24)
   pine(w*(.85+i*.022),H*(.12+noise(i+15)*.18),13+noise(i+14)*22)
  }
  // The leaning pine, the green slip and the raised watchtower.
  const ix=.479*w,iy=.363*H
  line(g,'#5b4129',4,ix+4,iy,ix+1,iy-12,ix-11,iy-31)
  line(g,'#5b4129',2,ix-2,iy-17,ix-17,iy-19,ix-23,iy-23)
  for(let i=0;i<11;i++)oval(g,ix+noise(i)*45-36,iy-22-noise(i+41)*16,9,4+noise(i)*3,i%2?'#315846':'#587749')
  rect(g,.101*w,.33*H,17,14,brown);rect(g,.101*w+4,.33*H+3,9,11,ink)
  poly(g,red,.101*w-4,.33*H,.101*w+8,.33*H-11,.101*w+20,.33*H)
  const u=.844*w,v=.296*H
  line(g,brown,2,u-10,v,u-6,v-23,u+7,v-23,u+10,v)
  line(g,brown,1,u+9,v,u-6,v-22,u+7,v-22,u-10,v)
  rect(g,u-10,v-34,21,10,brown);rect(g,u-8,v-32,17,4,ink)
  poly(g,red,u-15,v-34,u,v-41,u+15,v-34)
  const points=[[.155,.47],[.507,.478],[.831,.397],[.647,.748]]
  g.save()
  g.beginPath();g.rect(0,0,w,H)
  for(const [a,b] of points)g.rect(a*w-55,b*H+10,110,23)
  g.clip('evenodd');g.setLineDash([6,6])
  line(g,'#ac4b35a8',2,.155*w,.47*H,.33*w,.64*H,.507*w,.478*H,.647*w,.748*H,.831*w,.397*H)
  g.restore()
  // Compass rose and a pressed cup ring, clear of the soundings.
  g.save();g.translate(.093*w,.811*H)
  const r=mobile?23:27
  for(const k of [r,r-4]){
   g.beginPath();g.arc(0,0,k,0,Math.PI*2);g.strokeStyle='#705031ba';g.lineWidth=1;g.stroke()
  }
  for(let i=0;i<8;i++){
   let len=r*(i%2?.63:1.2)
   poly(g,i===0?red:ink,0,0,-5,0,0,-len,5,0)
   poly(g,'#ffda8a',0,0,0,-len+3,4,0)
   g.rotate(Math.PI/4)
  }
  type(g,brown,'N',14,0,-r-10)
  g.restore()
  const labels=['Boathouse','One Pine',s.discover.visits?.includes('camp')?'Sundown':'East pier','Bell buoy']
  const targets=[]
  for(let i=0;i<4;i++){
   const [a,b]=points[i],x=round(a*w),y=round(b*H)
   const active=selection===i
   if(active)oval(g,x,y,15,15,'#b1492b44')
   oval(g,x,y,8,8,'#f9eac1');oval(g,x,y,6,6,red);oval(g,x,y,2,2,'#fff4c2')
   const label=labels[i],size=mobile?19:22
   const ly=y+29
   type(g,'#f2e2ac',label,size,x+1,ly+1)
   type(g,active?red:ink,label,size,x,ly)
   if(active)line(g,red,1.8,x-35,ly+6,x+36,ly+6)
   targets.push({x:x+28,y:y+69})
  }
  g.restore()
  g.translate(-28,-69)
  const foot=69+H
  type(g,brown,'POND YACHT   /   ONE PINE',mobile?20:21,f/2,foot+37)
  type(g,ink,'Red buoy first. Tack across headwinds.',mobile?17:18,f/2,foot+66)
  for(let i=0;i<3;i++){
   const x=(i+.5)*f/3,y=foot+(mobile?117:108)
   const run=Voyage.runs[i]
   line(g,brown,2,x-47,y-19,x-47,y+4)
   poly(g,run.stripe,x-46,y-18,x-21,y-12,x-46,y-5)
   type(g,ink,run.name,mobile?21:22,x+(run.name.length>5?22:15),y)
   const n=Voyage.times(s.discover)[i]
   if(n)type(g,red,Voyage.stamp(n),20,x,y+29)
   else line(g,'#87412370',1,x-37,y+24,x+38,y+24)
  }
  if(mobile){
   line(g,'#85522990',1,37,h-65,f-37,h-65)
   type(g,brown,'W E S T      •      E A S T',15,f/2,h-32)
  }
  for(const x of [f/3,2*f/3]){
   rect(g,x-8,2,16,h-5,tint(g,x-8,0,x+8,0,'#85451d00','#6b36192f','#fff4bb50','#fff4bb00'))
  }
  for(let i=0;i<2900;i++)rect(g,noise(i)*f,noise(3*i+1)*h,noise(i+.1)*2+1,1,i%2?'#71391211':'#fffbc125')
  g.restore()
  return targets
 }
 // Close foreground chart chest. Work on the 1280-wide scene grid, with
 // different cuts of cedar for the worn lid and the panels in its shade.
 function chest(a,s){
  const c=document.createElement('canvas')
  c.width=300;c.height=103
  const q=c.getContext('2d'),ink='#32141e',light='#ffe49e'
  const wood=SceneRaster.prepare(a,317,148,[477,727,414,193])
  const lid=new Path2D('M1 47L36 1H279L299 47Z')
  q.imageSmoothingEnabled=false
  q.fillStyle=ink;q.fill(lid);q.lineWidth=3;q.strokeStyle=ink;q.stroke(lid)
  q.save();q.clip(lid)
  q.drawImage(wood,0,56,300,58,0,0,300,48)
  rect(q,0,0,300,48,tint(q,23,11,258,48,'#491224ae','#530e1965','#4317246b'))
  line(q,'#e99445',1.5,2,47,36,1,279,1)
  for(let i=0;i<42;i++){
   const x=38+Math.floor(noise(i*71)*235)
   rect(q,x,2+Math.floor(noise(i+2)*40),2+i%5,1,i%3?'#39111e91':'#ee803197')
  }
  q.restore()
  rect(q,0,46,300,58,ink)
  q.drawImage(wood,12,3,298,54,2,47,298,56)
  rect(q,2,47,298,56,tint(q,0,47,0,105,'#8241245d','#5911207a','#300917c5','#5c15227c','#52222198'))
  rect(q,2,47,298,2,'#db692b');rect(q,2,47,298,1,'#ffb756')
  rect(q,1,60,299,7,'#260d18b0');rect(q,1,60,299,2,ink)
  rect(q,3,63,297,1,'#873522')
  rect(q,2,49,1,53,'#ce6e33')
  for(let i=0;i<92;i++){
   const x=3+Math.floor(noise(i)*288),y=i%2?47:62+Math.floor(noise(i*7)*34)
   rect(q,x,y,1+i%6,1,i%3?'#50211f63':'#ffde8777')
  }
  // Rivets and brass-bound leather corners.
  function rivet(x,y){
   rect(q,x-2,y-1,5,4,ink);rect(q,x-1,y-2,3,4,'#b66525')
   rect(q,x-1,y-1,3,2,'#ed953a');rect(q,x,y-1,2,1,light);rect(q,x-1,y+1,3,1,'#6a3123')
  }
  for(const x of [18,255]){
   const dx=x<50?29:4
   poly(q,'#29131aaf',x-2,48,x+dx,1,x+dx+13,1,x+18,48)
   for(const [b,e,k] of [[1,14,'#9d512b'],[2,13,'#5e2721'],[2,3,'#e19f62'],[12,13,'#b97643']]){
    poly(q,k,x+b,47,x+dx+b,1,x+dx+e,1,x+e,47)
   }
   rect(q,x-2,46,21,60,'#230e199c');rect(q,x,45,17,59,ink)
   rect(q,x+1,46,15,58,tint(q,x,0,x+17,0,'#5e241b','#b55727','#843321','#8d3b1f','#461613'))
   for(const n of [2,14]){
    rect(q,x+n,47,1,55,'#4d201c')
    for(let y=48;y<105;y+=5)rect(q,x+n,y,1,2,'#e0964e')
   }
   for(const y of [46,68]){
    rect(q,x-1,y-1,19,13,ink)
    rect(q,x,y,17,11,tint(q,x,0,x+17,0,'#804427','#d78a36','#8f4823','#ac6827','#64321f'))
    rect(q,x,y,16,1,'#ffc465');rect(q,x+1,y+1,7,1,light)
    rect(q,x+1,y+1,1,9,'#ed9039');rect(q,x,y+10,17,1,'#592923')
    rivet(x+8,y+5)
   }
   rivet(x+8,95)
  }
  // Recessed keyhole and hinged catch. Keep a dark lip just beneath.
  rect(q,132,58,33,27,'#280d19aa')
  const brass=tint(q,136,64,160,83,'#a05f28','#ffd16e','#ae5b1f','#8c421d','#d38534')
  for(const [x,y,w,h] of [[135,59,26,21],[139,50,18,11],[138,62,20,20]]){
   rect(q,x-1,y-1,w+2,h+2,ink)
   rect(q,x,y,w,h,brass);rect(q,x,y,w,1,light);rect(q,x,y+1,1,h-2,'#f9ac48')
   rect(q,x,y+h-1,w,1,'#713520')
  }
  for(let x=137;x<159;x+=7){
   rect(q,x,58,6,5,ink);rect(q,x,58,5,4,'#844321');rect(q,x,59,5,1,light)
  }
  for(const x of [141,154])rivet(x,68)
  rect(q,145,69,6,5,ink);rect(q,146,68,4,10,ink);rect(q,146,78,4,1,light)
  // Sun on the right edge of the folded chart. Preserve the same islands
  // and ink as in the chart itself, with the folds foreshortened.
  const survey=document.createElement('canvas')
  survey.width=930;survey.height=530
  const ctx=survey.getContext('2d');ctx.translate(6,6);lakeChart(ctx,s,false,-1)
  const sheet=SceneRaster.prepare(survey,178,37,null,true)
  poly(q,'#290e1c8e',37,42,60,4,236,5,228,46,155,45,93,47)
  for(let y=0;y<37;y++){
   const x=64-round(y*.45),w=171+round(y*.37)
   rect(q,x-1,y+6,w+1,2,'#98502c')
   q.drawImage(sheet,0,y,178,1,x,y+5,w,1)
   if(y%3)rect(q,x,y+5,1,1,light)
   for(const i of [1,2]){
    const edge=x+round(w*i/3)
    rect(q,edge-1,y+5,1,1,'#8b42193d');rect(q,edge,y+5,1,1,'#fffdd392')
   }
  }
  rect(q,47,41,176,1,'#fff2b0')
  // Sharpened pencil and its contact shadow.
  line(q,'#51221d69',4,163,39,204,21)
  line(q,'#601620',4,169,35,206,19);line(q,'#cb3921',2,170,34,204,19)
  line(q,'#ff9255',1,169,33,203,18);line(q,light,3,201,18,202,21)
  poly(q,'#e3954f',169,33,170,36,161,37);rect(q,161,36,3,1,ink)
  // A gimballed compass. The glass is recessed below a worn brass rim.
  q.translate(239,24)
  oval(q,-6,9,26,10,'#250b1b7d');oval(q,-2,7,22,11,'#2d111ad4')
  const rim=tint(q,-20,0,22,0,'#5e2c22','#f4973e','#8d421e','#64251b','#bc6c28','#58301d')
  for(let i=5;i>=0;i--)oval(q,0,i,21,11,i===5?ink:rim)
  oval(q,0,0,20,10,'#ffbe62');oval(q,0,-1,19,10,rim)
  oval(q,0,-1,17,9,'#472521');oval(q,0,0,16,8,tint(q,0,-8,0,7,'#11222c','#194450','#537b73'))
  for(let i=0;i<24;i++){
   const u=sin(i*Math.PI/12),v=Math.cos(i*Math.PI/12)
   line(q,'#ffda8c',1,u*15,v*7,u*(i%3?14:10),v*(i%3?6:4.5))
  }
  poly(q,'#330c1a',-11,7,-4,0,11,-5,4,3)
  poly(q,'#ffedb0',-11,6,-3,-1,3,1)
  poly(q,'#ee4021',-3,-1,11,-6,3,1)
  line(q,'#ff925e',1,-3,-1,11,-6);rivet(0,0)
  line(q,'#bcffff7a',1,-12,-1,-8,-4,-3,-5)
  rect(q,-10,-10,7,1,'#fff1ab');rect(q,8,8,4,1,light)
  return c
 }
 let fold
 function chartTable(g,s,night,dawn){
  const a=Discover.art('boathouse')
  const times=Voyage.times(s.discover).join('/')+!!s.discover.visits?.includes('camp')
  if((!fold||fold.times!==times)&&a?.naturalWidth)fold={table:chest(a,s),times}
  if(!fold)return
  g.save();g.translate(741.75,462.75)
  poly(g,night?tint(g,-46,48,27,70,'#0a0a1c00','#0a0a1c80','#080818b0'):tint(g,-46,48,27,70,'#270b1800','#2b101889','#180d21b5'),-66,77,23,16,210,26,235,77)
  g.drawImage(fold.table,0,0,225,77.25)
  if(night||dawn||s.rain>.1)poly(g,night?'#0a16408b':dawn?'#e5812548':'#19264634',0,35,27,0,210,0,225,35,225,78,0,78)
  const dusk=night?0:WeatherArt.hour(s).night
  if(dusk)poly(g,`rgba(10,22,64,${.4*dusk})`,0,35,27,0,210,0,225,35,225,78,0,78)
  if(night)glow(g,190,26,81,'#ff9b3433')
  g.restore()
 }
 function chart(s,api){
  api.fx('cloth',.63)
  api.show('Cedar Lake chart',host=>{
   const c=document.createElement('canvas')
   c.tabIndex=0;c.style.cssText='width:100%;height:100%;display:block;outline:none;touch-action:none;image-rendering:pixelated'
   c.setAttribute('aria-label','Set a course by tapping the chart. Keys 1 through 4 for boathouse, One Pine, east pier or bell buoy.')
   host.append(c);c.focus({preventScroll:true})
   let targets=[],selected=-1,W,H,scale,ox,oy,mobile
   function paint(){
    const g=c.getContext('2d',{alpha:false})
    g.drawImage(Discover.art('boathouse'),239,643,1195,296,0,0,W,H)
    rect(g,0,0,W,H,s.minute<325||s.minute>=1110?'#130b24a6':'#1b0c267d')
    g.save();g.translate(ox,oy);g.scale(scale,scale)
    targets=lakeChart(g,s,mobile,selected)
    g.restore()
   }
   function resize(){
    const r=host.getBoundingClientRect(),ratio=max(.33,min(3.5,r.width/max(1,r.height)))
    mobile=ratio<1.22
    const a=mobile?510:914,b=mobile?680:510
    W=c.width=round(max(a+56,(b+60)*ratio));H=c.height=round(W/ratio)
    scale=min((W-56)/a,(H-60)/b)
    ox=round((W-a*scale)*.5);oy=round((H-b*scale)*.5)
    paint()
   }
   const observer=new ResizeObserver(resize);observer.observe(host);resize()
   const hit=e=>{
    const r=c.getBoundingClientRect()
    const x=((e.clientX-r.left)*W/r.width-ox)/scale,y=((e.clientY-r.top)*H/r.height-oy)/scale
    return targets.findIndex((p,i)=>Math.hypot((x-p.x)/(mobile?67:98),(y-p.y-9)/62)<1||
     i<3&&Math.abs(x-p.x)<(mobile?56:76)&&y>p.y-104&&y<p.y)
   }
   function start(i){
    if(i<0)return
    api.fx('click',.8)
    Voyage.open(s,api,'boathouse',['boathouse','island','camp','deep'][i])
   }
   c.onpointermove=e=>{
    const n=hit(e)
    if(selected===n)return
    selected=n;c.style.cursor=n<0?'default':'pointer';paint()
   }
   c.onpointerdown=e=>{if(e.button===0)start(hit(e))}
   function key(e){
    if(e.key==='Escape'||e.key==='Tab'||e.target?.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return false
    if(e.repeat)return true
    if(/^[1-4]$/.test(e.key))start(Number(e.key)-1)
    else if(e.key==='Enter'||e.key===' ')start(selected<0?1:selected)
    else if(e.key.startsWith('Arrow')){
     selected=(max(selected,0)+(/Left|Up/.test(e.key)?3:1))%4
     paint()
    }
    return true
   }
   return {key,destroy(){observer.disconnect()}}
  })
 }
 // On a narrow screen the camera can pan through the pine's branches.
 // The needles, left headland and rock stay anchored to the beach.
 // A soft edge below the far bank gives way to the existing shallows.
 let panorama
 function islandView(g,s,v,night){
  if(s.calm||!Number.isFinite(v.viewCenter)||panorama===false)return
  const original=Discover.art('island'),mountains=Discover.art('inlet-sky')
  if(!original||!mountains?.naturalWidth)return
  if(!panorama){
   const mask=SceneRaster.prepare(original,1280,259,[0,0,1672,338],true)
   const q=mask.getContext('2d')
   let pix
   try{pix=q.getImageData(0,0,mask.width,mask.height)}
   catch(err){if(err.name==='SecurityError'){panorama=false;return}throw err}
   const p=pix.data
   const clamp=x=>max(0,min(1,x))
   for(let j=0;j<mask.height;j++){
    const y=j*.75
    for(let i=0;i<mask.width;i++){
     const x=i*.75,k=(i+j*mask.width)*4,r=p[k],v=p[k+1],b=p[k+2]
     const pine=x>335&&(y<112||x<625&&y<152)
     const bank=x<158&&y>54
     const ink=clamp(max((v-b+8)/19,(119-b)/33,(r-b+5)/32))*clamp((219-b)/44)
     const close=max(clamp((x-730+y*.3)/67),clamp((x-590)/42)*clamp((y-97)/25))
     const haze=clamp((193-y)/53)
     // Above the far bank, sky shows through the boughs on both sides.
     const shore=close*clamp((y-(x>850?84:102))/9)
     p[k+3]=round(255*haze*(1-max(shore,pine||bank?ink*(1-SceneRaster.air(r,v,b)):0)))
    }
   }
   q.putImageData(pix,0,0)
   const noon=SceneRaster.prepare(mountains,1752,259,[0,80,2172,598])
   const dusk=document.createElement('canvas')
   dusk.width=noon.width;dusk.height=noon.height
   const c=dusk.getContext('2d')
   const fog=noon.getContext('2d').getImageData(0,0,noon.width,noon.height)
   const rgb=fog.data
   for(let k=0;k<rgb.length;k+=4){
    const y=Math.floor(k/4/noon.width)*.75
    const r=rgb[k],v=rgb[k+1],b=rgb[k+2]
    const moon=(r*.23+v*.58+b*.19)*(.282+.156*clamp((y-105)/70))
    rgb[k]=7+.54*moon+.04*r;rgb[k+1]=10+.86*moon+.056*v
    rgb[k+2]=24+1.18*moon+.21*b+14*clamp((161-y)/88)
   }
   c.putImageData(fog,0,0)
   const back=document.createElement('canvas')
   back.width=mask.width;back.height=mask.height
   panorama={back,mask,noon,dusk}
  }
  const {back,mask,noon,dusk}=panorama
  const q=back.getContext('2d')
  const m=s.minute,k=night?1:max(0,(m-1064)/46,(373-m)/48)
  const light=max(0,min(1,max((505-m)/132,(m-971)/112)))
  const x=round(-236+(v.viewCenter-480)*.55)
  const key=[x,round(k*96),round(light*96),round(s.rain*64),night].join('/')
  if(panorama.key===key){g.drawImage(back,0,0,960,259*.75);return}
  panorama.key=key
  q.save()
  q.drawImage(noon,x,0)
  if(k){q.globalAlpha=k;q.drawImage(dusk,x,0)}
  q.globalAlpha=light*(1-k)*(1-s.rain*.7)
  if(!night&&light)rect(q,0,0,1280,259,tint(q,0,0,0,325,'#ff9c5a4f','#e5721c32'))
  q.globalAlpha=s.rain
  if(s.rain)rect(q,0,0,1280,259,night?'#2f3e563d':'#20335a58')
  q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0)
  q.restore()
  g.drawImage(back,0,0,960,259*.75)
 }
 function entrance(s,api){
  if(s.discover.boatKey||s.discover.boatOpen){
   if(!s.discover.boatOpen){api.fx('chargeIn');s.discover.boatOpen=true}
   else api.fx('door')
   api.save();api.go('boathouse',133,421,'right')
  }else{
   api.fx('tag');api.hold('reach',.5)
   if(s.discover.boatLock){
    // Leave the walker at the lock. On a second look the dog wanders
    // back to the last place we had it.
    api.dog(301,394)
    if(!s.discover.corkMemory){
     s.discover.corkMemory=true;api.save()
     api.toast('Good thing I tied a cork to it.',3100)
    }
   }else{
    s.discover.boatLock=true;api.save()
    api.toast('Locked. I had it when I was untangling the line.',3800)
   }
  }
 }
 Discover.add({
  rooms:{boathouse:{title:'Boathouse',outside:false,art:'boathouse',needs:['offshore'],bounds:[42,372,918,513,[0,0,134,386],[860,0,960,386],[729,484,960,540]],arrival:[537,413,'down']}},
  items(s,A){
   if(s.room==='lake'){
    A('boatpath',s.discover.boatOpen?'Enter boathouse':s.discover.boatKey?'Unlock boathouse':'Try the boathouse door',876,143,84,272,921,398,'up')
    if(!s.discover.boatKey&&!s.discover.boatOpen)A('pierglint','Fish beside the pier',163,192,49,52,291,249,'left')
   }
   if(s.room==='island')A('pondYacht','Sail the model yacht',812,287,114,105,820,403,'right')
   if(s.room!=='boathouse')return
   A('pilotChart','Open the lake chart',731,458,229,82,823,461,'down')
   A('backshore','Back to the beach',0,80,99,307,81,405,'left')
   A('castoff','Take the boat out',244,211,560,146,559,379,'up')
   A('lantern','Turn the lamp '+(s.discover.shedDark?'on':'off'),158,86,61,176,198,383,'up')
   A('lifevest','Check the whistle',887,211,73,130,879,397,'up')
  },
  use(id,s,api){
   switch(id){
    case 'pilotChart':chart(s,api);break
    case 'pondYacht':api.fx('water',.51);Voyage.race(s,api);break
    case 'pierglint':api.device('fishing','pier');break
    case 'boatpath':entrance(s,api);break
    case 'backshore':api.fx('door');api.go('lake',913,454,'left');break
    case 'castoff':api.fx('splash',.33);Voyage.open(s,api,'boathouse');break
    case 'lantern':lastPull=now;s.discover.shedDark=!s.discover.shedDark;api.fx('click');api.hold('reach',.42);api.save();break
    case 'lifevest':api.hold('reach',.55);api.fx('whistle');api.dog(823,422);break
    default:return false
   }
   return true
  },
  edge(s,api,dx,dy){
   if(s.room==='lake'&&dx>.6&&s.p.x>923){
    api.act('boatpath')
    return true
   }
   if(s.room==='boathouse'&&dx<-.6&&s.p.x<57){api.fx('door');api.go('lake',913,454,'left');return true}
  },
  over(g,s,v,t,night,dawn){
   if(s.room==='boathouse')chartTable(g,s,night,dawn)
  },
  under(g,s,v,t,night,dawn){
   if(s.room==='island'){
    if(s.islandArt!=='refined'){
     islandView(g,s,v,night)
     lakeLight(g,s,t)
    }
    Voyage.cradle(g,s,s.calm?0:t,night)
   }else if(s.room==='camp'){
    // The newer painting has waves of its own. Sliding these strips over
    // them only tore the edge of the rocks.
    if(s.campArt!=='refined')lakeLight(g,s,t)
   }
   else if(s.room==='boathouse')dock(g,s,v,t,night,dawn)
   else if(s.room==='lake'){
    facade(g,s,t,night,dawn)
    if(!s.discover.boatKey&&!s.discover.boatOpen){
     // Only the painted end clears the surface. Keep it small enough
     // to belong to this view, with its reflection broken by the chop.
     const clock=s.calm?0:t
     const x=188+round(sin(clock*.84)),y=219+round(sin(clock*2.14))
     rect(g,x-4,y,9,1,'#04234aa8')
     rect(g,x-3,y-2,6,2,night?'#773e39':'#b2442a')
     rect(g,x-2,y-3,3,2,night?'#a7654c':'#de6e3e')
     rect(g,x,y-2,1,2,night?'#cca98a':'#ffe1ac')
     rect(g,x-2,y+1,3,1,night?'#80414555':'#ce644368')
     rect(g,x-5,y,3,1,night?'#809ec69a':'#b7ecffb8')
     if(sin(clock*2.14)>.48)rect(g,x+2,y,5,1,night?'#668ac38a':'#e1faffa1')
    }
   }
  }
 })
})()
