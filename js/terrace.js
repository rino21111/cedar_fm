/* Two bays of the same porch. The fascia, handrail, timbers and rugs
   stay on the floor grid. The moving forest is visible through every gap. */
window.Terrace=(()=>{
 'use strict'
 const cache=new WeakMap(),refinedCache=new WeakMap()
 const W=1671,H=941,grid=SceneRaster.width
 const gaps=[[360,382],[398,417],[433,451],[466,481]]
 function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function strip(g,img,x,y,w,h,u,v,l=w,r=h,flip=false){
  g.save()
  if(flip){g.translate(2*u+l,0);g.scale(-1,1)}
  g.drawImage(img,x,y,w,h,u,v,l,r)
  g.restore()
 }
 // Overlap adjoining strips along the grain so daylight and shadow
 // travel continuously across each board. Cut before resampling.
 function splice(g,img,x,y,w,h,u,v,fade,flip=false,right=0){
  const tile=surface(w,h)
  strip(tile,img,x,y,w,h,0,0,w,h,flip)
  const alpha=tile.createLinearGradient(0,0,w,0)
  if(fade)alpha.addColorStop(0,'transparent')
  alpha.addColorStop(fade/w,'black')
  alpha.addColorStop(1-right/w,'black')
  if(right)alpha.addColorStop(1,'transparent')
  tile.globalCompositeOperation='destination-in'
  tile.fillStyle=alpha;tile.fillRect(0,0,w,h)
  g.drawImage(tile.canvas,u,v)
 }
 // Remove the painted forest from the porch. Keep only the silhouettes
 // that hang from the beam and the plants in front of the rails.
 function openings(g,src,night){
  const cut=(l,t,r,b)=>g.clearRect(l,t,r-l,b-t)
  function outline(p){
   g.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.closePath()
  }
  const restore=(p,dx=0)=>{
   g.save();g.translate(dx,0);g.beginPath();outline(p)
   g.clip();g.drawImage(src,0,0);g.restore()
  }
  cut(88,44,W+1591,341)
  // Open each gap before the bench, table and cup are placed.
  const bays=[[108,350],[378,553],[W+1126,W+1292],[W+1318,W+1547]]
  for(let j=0;j<=3;j++){
   const x=j*557+566,m=j<3?557/547:1
   for(const [l,r] of [[579,733],[758,918],[944,1100]]){
    bays.push([x+Math.round((l-566)*m),x+Math.round((r-566)*m)])
   }
  }
  for(const [l,r] of bays)for(const [y,b] of gaps)cut(l,y,r,b)
  // At the sides the rails physically turn away from the viewer.
  g.save();g.translate(W,0);g.beginPath()
  outline([1575,368,1591,373,1591,401,1575,394])
  outline([1571,411,1591,419,1591,439,1571,430])
  outline([1573,449,1591,458,1591,474,1573,466])
  g.clip();cut(1568,359,1591,480);g.restore()
  // Only a sliver of the landscape is visible past the corner posts.
  cut(0,46,15,363);cut(2*W-14,46,2*W,364)
  g.save();g.beginPath()
  outline([0,397,11,391,11,422,0,428])
  outline([0,446,11,441,11,482,0,482])
  outline([3332,395,3342,398,3342,431,3332,428])
  outline([3332,442,3342,446,3342,482,3332,482])
  g.clip();cut(0,390,2*W,483);g.restore()
  strip(g,src,11,482,7,53,0,482,12,59)
  strip(g,src,1656,482,5,53,2*W-11,482,11,59)
  // The fern fronds overlap four separate bars. Trace the tips in
  // image coordinates so the landscape can pass between them.
  restore([
   107,391,110,363,128,354,120,378,139,373,151,368,159,370,144,374,132,390,158,389,
   128,402,156,399,178,404,184,416,169,407,155,409,138,417,154,422,170,434,177,454,
   154,431,152,436,158,453,159,482,155,486,147,460,147,489,102,489
  ])
  restore([
   1379,481,1375,455,1364,465,1358,482,1356,477,1358,453,1342,459,1350,445,1375,431,1390,428,
   1371,415,1350,417,1338,427,1343,413,1361,404,1387,411,1377,398,1367,383,1353,383,1365,376,
   1381,385,1402,405,1403,382,1416,365,1418,387,1415,406,1432,390,1448,382,1435,399,1429,416,1429,405,1473,414,1525,409,1547,414,1547,484,1418,484
  ],W)
  // The tall daisy heads now live in GardenArt. Keep the fern, the
  // fired pot and the can. Reuse a clean bay to expose the rails above.
  g.save();g.translate(W,0);g.beginPath()
  outline([1423,340,1562,340,1564,370,1564,408,1554,414,1453,417,1435,405,1449,383,1434,380,1436,361])
  g.clip()
  cut(1422,340,1563,418)
  strip(g,g.canvas,2052,340,137,79,1422,340,128,79)
  strip(g,src,1569,349,8,70,1547,343,18,77)
  g.restore()
  // Rafter ends protrude below the fascia.
  function tail(l,r,b,a,dx=0){restore([l,43,r,43,b,62,a,62],dx)}
  tail(134,172,174,149);tail(295,326,325,303);tail(451,482,482,458);tail(613,641,641,618)
  for(let i=0;i<11;i++)tail(774,801,802,776,Math.round(i*W/11))
  tail(938,963,960,937,W);tail(1097,1126,1120,1096,W);tail(1254,1285,1277,1254,W)
  tail(1405,1439,1429,1406,W);tail(1548,1587,1575,1549,W)
  // Brass rods, fine suspension wires and the clapper.
  restore([170,42,176,44,175,63,198,85,205,87,205,94,142,94,142,86,148,85,171,63])
  for(const x of [68,2*W-68]){
   const glow=g.createRadialGradient(x,140,12,x,140,night?143:88)
   glow.addColorStop(0,night?'#ff8d2880':'#ffc14059');glow.addColorStop(1,'#ff660000')
   g.save();g.globalCompositeOperation='destination-over';g.fillStyle=glow
   g.fillRect(x-150,0,300,300);g.restore()
  }
 }
 // Preserve the open chain links and the gaps between the posts. Hang
 // the whole assembly from the hook so the valley shows through as it rocks.
 function feeder(src){
  const g=surface(110,203)
  g.translate(-1395,-42)
  for(const [y,b] of [[43,62],[76,81],[88,95],[102,105],[120,126]])
   strip(g,src,1449,y,3,b-y,1449,y)
  for(const [y,r,h] of [[69,4,8],[85,3,4],[99,3,4],[112,6,8],[131,4,6]]){
   g.save();g.beginPath()
   for(const d of [0,2]){g.moveTo(1450+r-d,y);g.ellipse(1450,y,r-d,h-d,0,0,Math.PI*2)}
   g.clip('evenodd');g.drawImage(src,0,0);g.restore()
  }
  for(const [x,w] of [[1414,10],[1435,8],[1453,10],[1476,10]])strip(g,src,x,172,w,45,x,172)
  g.beginPath()
  for(const p of [
   [1447,135,1454,135,1467,143,1467,147,1502,166,1502,173,1398,173,1398,166,1435,146,1435,143],
   [1405,216,1423,215,1426,210,1437,202,1446,197,1454,198,1466,200,1472,202,1479,214,1480,216,
    1494,216,1494,226,1460,228,1450,244,1440,229,1405,226]
  ]){
   g.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.closePath()
  }
  g.clip();g.drawImage(src,0,0)
  return SceneRaster.prepare(g.canvas,84,155,null,true)
 }
 function frame(img,coffee){
  const src=img,g=surface(W*2,H)
  const night=img.key==='deck-night'
  g.drawImage(src,0,0);g.drawImage(src,W,0)
  DeckSeat.repair(g,img)
  // Nine extra railing bays with every join hidden on a post.
  for(let k=0;k<3;k++)strip(g,src,566,341,547,149,566+k*557,341,557)
  // Five shafts of daylight spread over the extra length of floor.
  // The offset is one spacing of the light bands on the original boards.
  for(let k=0;k<5;k++){
   const x=Math.round(754+k*W/5)
   const next=Math.round(754+(k+1)*W/5)
   splice(g,src,754-208,490,next-x+208,380,x-208,490,208)
  }
  splice(g,src,754-208,490,212,380,W+754-208,490,208)
  const shade=g.createLinearGradient(735,0,2460,0)
  shade.addColorStop(0,'#14133500');shade.addColorStop(.43,night?'#0b08251a':'#28173644')
  shade.addColorStop(.78,'#22234c15');shade.addColorStop(1,'#14133500')
  g.fillStyle=shade;g.fillRect(735,341,1725,529)
  // Clear the old three thresholds. One rust mat is opposite the
  // kitchen door, the blue mat opposite the open half of the slider.
  for(let k=0;k<18;k++)strip(g,src,444,870,190,71,k*190,870,190,71,k%2===1)
  for(const [id,worldX] of House.exits.deck){
   const x=Math.round(worldX*W/960)
   if(id==='kitchen')strip(g,src,641,870,389,71,x-194,870)
   else strip(g,src,1225,870,378,71,x-189,870)
  }
  // Add the extra rafters and then open the entire view under the beam.
  for(let i=0;i<11;i++)strip(g,src,715,0,152,64,710+Math.round(i*W/11),0,Math.round((i+1)*W/11)-Math.round(i*W/11))
  openings(g,src,night)
  DeckSeat.bench(g,img);DeckSeat.table(g,img,coffee)
  // The common post bears the roof between the kitchen and music room.
  // The bottom straddles a rail upright, behind the walking surface.
  g.fillStyle='#180e1cd4';g.fillRect(W-24,15,48,476)
  strip(g,src,48,191,37,150,W-21,17,42,468)
  g.fillStyle=night?'#21122955':'#581c1338';g.fillRect(W-21,16,42,469)
  g.fillStyle='#200f1e75';g.fillRect(W+10,17,11,469)
  g.fillStyle=night?'#513434':'#e58034';g.fillRect(W-21,52,3,432)
  for(const y of [18,458]){
   g.fillStyle='#200e17';g.fillRect(W-25,y,50,28)
   strip(g,src,49,206,35,21,W-23,y+2,46,23)
   g.fillStyle='#180d1788';g.fillRect(W-23,y+2,46,23)
   for(const x of [W-16,W+12]){
    g.fillStyle='#29131a';g.fillRect(x,y+10,6,7)
    g.fillStyle='#cc864d';g.fillRect(x,y+10,4,2)
   }
  }
  const shadow=g.createLinearGradient(W,490,W-167,716)
  shadow.addColorStop(0,'#12081a92');shadow.addColorStop(1,'#1e0b2100')
  g.fillStyle=shadow;g.beginPath();g.moveTo(W-24,490);g.lineTo(W+24,490)
  g.lineTo(W-151,727);g.lineTo(W-202,727);g.fill()
  return SceneRaster.prepare(g.canvas,grid*2,SceneRaster.height,null,true)
 }
 function refinedFrame(img){
  const g=surface(grid*2,SceneRaster.height),night=img.key==='deck-night'
  g.imageSmoothingEnabled=false
  DeckRail.paint(g,night)
  DeckFurnishings.paint(g,night)
  return g.canvas
 }
 function layers(img,coffee,refined){
  const store=refined?refinedCache:cache
  let art=store.get(img)
  if(!art){
   art={view:DeckValley.build(img,refined)}
   if(refined)art.floor=DeckBoards.layer(img.key==='deck-night')
   store.set(img,art)
  }
  if(!art.front||!refined&&coffee!=null&&art.coffee!==coffee){
   art.front=refined?refinedFrame(img):frame(img,coffee)
   art.coffee=!!coffee
  }
  return art
 }
 function panes(art,img,night){
  if(art.glass)return
  const sky=surface(376,480),rail=surface(376,480)
  for(const g of [sky,rail]){
   g.scale(SceneRaster.scale,SceneRaster.scale)
   g.translate(20,-43)
  }
  DeckValley.draw(sky,art.view,{minute:night?1230:635,rain:0,room:'deck'},{viewCenter:480},0,night,false,false)
  if(art.floor)DeckBoards.draw(rail,art.floor,{minute:720,rain:0,calm:true},0,night)
  rail.drawImage(art.front,0,0,1920,540)
  window.Perch?.tubes(rail,{calm:true},null,1,img)
  art.glass=[sky,rail].map(g=>SceneRaster.prepare(g.canvas,188,240,null,true))
 }
 // The kitchen and the porch share this view, and it is the longest job in
 // the house. Paint one piece of it at a time before he gets to the door.
 function ahead(img){
  const night=img.key==='deck-night',art=refinedCache.get(img)
  if(art?.front){
   if(art.glass)return false
   panes(art,img,night)
  }else if(art)layers(img,null,true)
  else if(!DeckValley.ahead(img)){
   refinedCache.set(img,{view:DeckValley.build(img,true),floor:DeckBoards.layer(night)})
  }
  return true
 }
 // Look out from the kitchen at the west bay, with its actual bench
 // and chimes. Keep the valley and porch separate so moving the camera
 // changes the sight line, including through the four small panes.
 function through(ctx,img,s,eye,night,rain){
  const art=layers(img,null,s.deckArt==='refined'),open=s.open.kitchen
  panes(art,img,night)
  ctx.save();ctx.imageSmoothingEnabled=false
  if(open){ctx.beginPath();ctx.rect(84,70,73,176);ctx.clip()}
  else{
   ctx.beginPath()
   for(const x of [98,124])for(const y of [82,109])ctx.rect(x,y,x===98?21:20,y===82?22:26)
   ctx.clip()
  }
  const shift=eye.offset
  ctx.drawImage(art.glass[0],SceneRaster.snap(50+shift*.062),69,141,180)
  ctx.save();ctx.translate(64,49);ctx.scale(.5,.5)
  WeatherArt.deck(ctx,s,s.calm?1:s.elapsed,night,0,0)
  WeatherArt.deck(ctx,s,s.calm?1:s.elapsed,night,0,1)
  ctx.restore()
  if(rain)rain()
  ctx.drawImage(art.glass[1],SceneRaster.snap(50+shift*.028),69,141,180)
  if(open&&window.PaperFold?.latest(s)){
   ctx.save();ctx.translate(SceneRaster.snap(60+shift*.028),47.5);ctx.scale(.5,.5)
   window.Pastimes?.rail(ctx,s,night)
   ctx.restore()
  }
  if(!open){
   ctx.fillStyle=night?'#2733772d':'#b4dacc22'
   ctx.fillRect(95,80,55,60)
   ctx.fillStyle=night?'#bac1de17':'#ffffe32e'
   ctx.beginPath();ctx.moveTo(110,80);ctx.lineTo(114,80);ctx.lineTo(103,135);ctx.lineTo(99,135);ctx.fill()
  }
  ctx.restore()
 }
 // The long window over the sink frames the valley between the cedars.
 // Keep it at its own size, so its pixels match the frame around it.
 function outlook(ctx,img,s,eye,t,night,dawn){
  const x=400,y=62
  ctx.save()
  ctx.translate(308-x,46-y)
  DeckValley.draw(ctx,layers(img,null,true).view,s,{viewCenter:x+181+eye.offset*.15},t,night,dawn,false)
  ctx.restore()
 }
 // The music room's glass doors open on the middle of the valley. The far
 // rail is the deck's own, drawn at the size it has from in here.
 let bay
 const rails=new Map(),{round}=Math
 function balustrade(night){
  if(rails.has(night))return rails.get(night)
  const g=surface(840,80),{box:r,noise}=SceneRaster.pens(g)
  const [ink,deep,dark,base,face,edge,honey,sun]=night?
   ['#080d1c','#111022','#1c1a2b','#282336','#352c3a','#414159','#55618a','#6e85b8']:
   ['#20111e','#361a25','#54252a','#72352a','#924424','#b4612c','#d77b36','#ffad46']
  for(const y of [20,37,54]){
   r(0,y,840,8,ink);r(0,y+1,840,5,base);r(0,y+1,840,1,honey);r(0,y+2,840,1,edge);r(0,y+5,840,1,dark)
   for(let x=0;x<840;x+=37)r(x+round(noise(x+y)*20),y+3,7+round(noise(x+y+1)*19),1,dark)
  }
  r(0,69,840,5,ink);r(0,70,840,2,base);r(0,70,840,1,edge)
  for(let x=48;x<840;x+=92){
   r(x-7,10,14,62,ink);r(x-6,12,12,59,base);r(x-5,12,3,59,face);r(x-5,12,1,57,edge);r(x+4,12,2,59,dark)
   r(x-6,11,12,3,deep)
   for(const y of [23,40,57]){r(x-1,y,3,3,ink);r(x-1,y,2,2,night?'#79665b':'#aa7345')}
  }
  r(0,0,840,11,ink);r(0,1,840,8,face);r(0,1,840,3,honey);r(0,1,840,1,sun);r(0,7,840,2,dark)
  for(let x=0;x<840;x+=31){
   const a=x+round(noise(x)*15),w=9+round(noise(x+3)*17)
   r(a,2,w,1,night?'#a7c8db7d':'#ffe39bb4');r(a+5,5,w,1,'#210f235b')
  }
  rails.set(night,g.canvas)
  return g.canvas
 }
 // A flight of paving under the deck, with ferns along its far edge.
 const slabs=new Map()
 function paving(night){
  if(slabs.has(night))return slabs.get(night)
  const W=700,H=76,top=14,g=surface(W,H),{box:r,line,noise}=SceneRaster.pens(g),shade=SceneRaster.dapple(noise)
  const [joint,edge,...stone]=night?
   ['#141a37','#4f6296','#323e6c','#3a4778','#2c3662','#424f82']:
   ['#5b4348','#fbe3c0','#c4a68c','#d3b699','#b3988a','#dcc3a2']
  // Broad flags in uneven courses. Their joints fan out toward the glass.
  const fan=(x,y)=>round(W/2+(x-W/2)*(1+(y-top)*.0062))
  r(0,top,W,H-top,joint)
  for(let y=top+1,j=0;y<H;j++){
   const h=8+j*4
   for(let x=-70-round(noise(j*7)*60),i=0;x<W+70;i++){
    const w=34+round(noise(i*5+j*31)*66),n=i*3+j*17,c=stone[round(noise(n)*3)]
    for(let d=0;d<h-1&&y+d<H;d++){
     const nick=d===0||d===h-2?1:0,u=fan(x,y+d)+nick,q=fan(x+w,y+d)-1-nick
     r(u,y+d,q-u,1,d===0?edge:c)
    }
    for(let m=0;m<4;m++){
     const v=y+2+round(noise(n+m*5)*(h-5)),u=fan(x+6+noise(n+m*23)*(w-22),v)
     r(u,v,3+m*2,1,m%2?edge+'70':joint+'48')
    }
    if(noise(n+41)>.7){const v=y+3,u=fan(x+w*.4,v);line(u,v,u+5,v+h-6,joint+'66')}
    x+=w
   }
   y+=h
  }
  // Sun or moon through the boughs, in the same steps as on the deck.
  for(let y=top+1;y<H;y+=2)for(let x=0;x<W;x+=4){
   const u=x+(y-top)*1.6,k=shade(u/64,y/21)+.6*shade(u/23,y/9)
   if(k<-.12)r(x,y,4,2,night?'#0a0f2a70':'#4a2b5670')
   else if(k>.3)r(x,y,4,2,night?'#6f8cd02a':'#ffcf7a55')
  }
  const greens=night?['#0a1830','#12304a','#1d4a5e']:['#12333a','#1f5145','#4f8044']
  r(0,top-1,W,3,greens[0])
  for(let x=0;x<W;x+=3){
   const h=4+round(noise(x)*9),d=round((noise(x+5)-.5)*8)
   line(x,top+1,x+d,top+1-h,greens[0])
   if(noise(x+9)>.35)line(x+1,top,x+1+d,top+2-h,greens[1])
   if(noise(x+2)>.72)r(x+d,top+1-h,2,1,greens[2])
  }
  slabs.set(night,g.canvas)
  return g.canvas
 }
 // Paint what a big window sees on a sheet of its own. The view matches
 // trees to the slope it has just painted, and the frames would be in the way.
 function outside(art,s,v,eye,t,night,dawn,details,flight,rain,{left,w,h,x,lift,nudge=0}){
  const k=SceneRaster.scale
  bay??=surface(1,1)
  const c=bay
  if(c.canvas.width!==w*k||c.canvas.height!==h*k){c.canvas.width=w*k;c.canvas.height=h*k}
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=false
  c.clearRect(0,0,w*k,h*k);c.setTransform(k,0,0,k,-left*k,0)
  c.save();c.translate(left-x+nudge,-lift)
  // The towers, the bridge and the cable cars keep the places they have
  // from the deck.
  DeckValley.draw(c,art.view,Object.create(s,{room:{value:'deck'}}),{...v,viewCenter:x+w/2+eye.offset*.15},t,night,dawn,details,flight)
  c.restore()
  if(rain)rain(c)
  return c
 }
 function weathered(c,s,night,x,y,w,h){
  if(night)return
  const u=WeatherArt.hour(s)
  WeatherArt.overcast(c,x,y,w,h,u.rain);WeatherArt.moonlight(c,x,y,w,h,u.night*.7)
 }
 // The ground slides with its far edge, and not at the sill.
 function slope(c,left,w,y,h,shift,draw){
  c.save();c.beginPath();c.rect(left,y-12,w,h-y+12);c.clip()
  c.translate(0,h);c.transform(1,0,-shift/(h-y),1,0,0);c.translate(0,-h)
  draw();c.restore()
 }
 function doors(ctx,img,s,v,eye,t,night,dawn,details,flight,rain){
  const left=213,w=540,h=222,x=345,y=190,dark=img.key==='deck-night',art=layers(img,null,true)
  const c=outside(art,s,v,eye,t,night,dawn,details,flight,rain,{left,w,h,x,lift:9})
  slope(c,left,w,y,h,eye.rail,()=>{
   c.beginPath();c.rect(left-60,y,w+120,h-y);c.clip()
   c.translate(left-x,y-280.5);DeckBoards.draw(c,art.floor,s,t,dark)
  })
  weathered(c,s,night,left,y,w,h-y)
  c.drawImage(balustrade(dark),SceneRaster.snap(left-45+eye.rail),136.5,630,60)
  ctx.drawImage(c.canvas,left,0,w,h)
 }
 // The rec room is a floor below, close under the cedars of the east bay.
 function lower(ctx,img,s,v,eye,t,night,dawn,details,flight,rain){
  const left=261,w=453,h=246,y=199,dark=img.key==='deck-night'
  const c=outside(layers(img,null,true),s,v,eye,t,night,dawn,details,flight,rain,{left,w,h,x:1240,lift:36,nudge:21})
  slope(c,left,w,y,h,eye.rail,()=>c.drawImage(paving(dark),left-36,y-10.5,525,57))
  weathered(c,s,night,left,y,w,h-y)
  ctx.drawImage(c.canvas,left,0,w,h)
 }
 function paint(ctx,img,coffee,s,v,t,night,dawn,details=true,flight,rain){
  const refined=s.deckArt==='refined',art=layers(img,coffee,refined)
  DeckValley.draw(ctx,art.view,s,v,t,night,dawn,details,flight)
  if(rain)rain()
  porch(ctx,img,art,s,v,t,night)
 }
 // Everything on the near side of the view, for the room and for the
 // paper planes that leave from its far end.
 function porch(ctx,img,art,s,v,t,night){
  const refined=s.deckArt==='refined'
  WeatherArt.eaves(ctx,s,t,night)
  if(refined)DeckBoards.draw(ctx,art.floor,s,t,img.key==='deck-night')
  ctx.drawImage(art.front,0,0,1920,540)
  if(refined)DeckFurnishings.animate(ctx,s,v,t,img.key==='deck-night')
  ctx.save();ctx.imageSmoothingEnabled=false
  ctx.translate(1793.25,24);ctx.rotate(Perch.sway(s,t))
  ctx.drawImage(art.feeder??=feeder(img),-31.5,0,63,116.25)
  ctx.restore()
  window.Perch?.tubes(ctx,s,v,t,img)
  Hearth.patio(ctx,t,night,s.pizza?.fire||PizzaFire.cold(),s.deckArt==='refined')
 }
 const front=(ctx,img,s,v,t,night)=>porch(ctx,img,layers(img,null,s.deckArt==='refined'),s,v,t,night)
 const floor=img=>layers(img,null,true).floor
 return {paint,front,floor,through,outlook,doors,lower,ahead}
})()
