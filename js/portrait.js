/* The photo travels with the upper door. Both doors and the leaves
   overlapping them are registered to the original kitchen painting. */
window.SpringPortrait=(()=>{
 'use strict'
 const x=449,y=212
 function hang(g,photo,night){
  g.save()
  g.translate(x,y)
  g.rotate(-.034)
  function rect(a,b,w,h,color){
   g.fillStyle=color
   g.fillRect(a,b,w,h)
  }
  function dot(a,b,r,color){
   g.fillStyle=color
   g.beginPath();g.arc(a,b,r,0,2*Math.PI);g.fill()
  }
  // The bottom of the paper curls just clear of the enamel.
  rect(-51,-35,105,76,'#46221953')
  rect(-49,-33,102,75,'#49211725')
  rect(-52.5,-37.5,105,77,night?'#704128':'#987549')
  rect(-52,-37,104,75.5,night?'#f3cc95':'#fff2d0')
  rect(-52,-37,104,.7,night?'#ffe4aa':'#fffae7')
  rect(-48.5,-33.5,97,65,night?'#ae7852':'#cda672')
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='high'
  g.drawImage(photo,-48,-33,96,64)
  const wash=g.createLinearGradient(-44,30,46,-28)
  wash.addColorStop(0,night?'#d463162b':'#ea98261a')
  wash.addColorStop(1,night?'#521e2336':'#ffc99514')
  rect(-48,-33,96,64,wash)
  if(night)rect(-48,-33,96,64,'#3d1a2020')
  // Place the magnet over the blossoms, clear of both faces.
  g.translate(-23,-36)
  dot(1.6,2.6,6.8,'#53211252')
  dot(.2,.4,6.5,'#492016')
  dot(0,-.5,5.9,'#9c330e')
  dot(-.1,-1.1,5.4,night?'#d14e0b':'#f3650a')
  dot(-.2,-1.6,4.6,'#ff8a11')
  dot(-.4,-2,3.6,'#ffb122')
  dot(-1.3,-2.7,2.3,'#ffdc61')
  dot(-1.7,-3.1,1.5,'#fffadc')
  dot(2.8,-1.3,.7,'#ffd479')
  rect(-1.1,3.5,2.5,.65,'#ffba3e')
  rect(2,3,.8,.6,'#ffd479')
  g.restore()
 }
 // The same photo at room scale for the repainted door. It hangs square,
 // so the white border and both faces land on whole pixels.
 function print(g,night){
  const photo=Scene.art('spring-portrait')
  if(!photo)return
  const W=80,H=59,c=document.createElement('canvas'),p=c.getContext('2d')
  c.width=W;c.height=H
  const {box}=SceneRaster.pens(p)
  box(0,0,W,H,night?'#f3cc95':'#fff2d0');box(0,0,W,1,night?'#ffe4aa':'#fffae7')
  box(0,H-1,W,1,night?'#cf9c6b':'#e0c9a2');box(W-1,1,1,H-1,night?'#cf9c6b':'#e0c9a2')
  box(3,3,74,50,night?'#ae7852':'#cda672')
  // Shrink in two steps, which keeps the two smiles easy to read.
  const half=document.createElement('canvas'),q=half.getContext('2d')
  half.width=96;half.height=64;q.imageSmoothingQuality='high';q.drawImage(photo,0,0,96,64)
  p.drawImage(SceneRaster.prepare(half,73,49),3,3)
  const wash=p.createLinearGradient(6,51,75,7)
  wash.addColorStop(0,night?'#d463162b':'#ea98261a');wash.addColorStop(1,night?'#521e2336':'#ffc99514')
  box(3,3,73,49,wash);if(night)box(3,3,73,49,'#3d1a2020')
  g.fillStyle=night?'#2a141c80':'#46221966'
  g.fillRect(305,136,W,H);g.drawImage(c,304,134)
  // The magnet sits over the blossoms, clear of both faces.
  const {oval,dot}=SceneRaster.pens(g)
  oval(326,137,5,4,'#53211280')
  oval(325,135,5,5,'#492016');oval(325,135,4,4,night?'#d14e0b':'#f3650a');oval(325,134,3,3,'#ff9d1b')
  oval(324,133,1,1,'#ffdc61');dot(323,133,'#fffadc',2)
 }
 function lowerDoor(g,art){
  g.drawImage(art,364,315,141,52,364,315,141,108)
  // The left radius repeats the rolled lip from the opposite corner.
  g.save();g.translate(884,0);g.scale(-1,1)
  g.drawImage(art,452,423,68,19,432,423,86,19)
  g.restore()
 }
 function nook(g,art,ownDish=false){
  const night=art.key==='kitchen-night'
  // Extend the wood behind the pot and the three rows of tiles it hid.
  // Sample the same courses to preserve both sets of window reflections.
  g.drawImage(art,290,344,75,17,290,361,75,68)
  g.fillStyle=night?'#371613':'#773619';g.fillRect(290,427,74,3)
  g.fillStyle='#301819';g.fillRect(290,430,74,2)
  g.drawImage(art,180,432,73,41,290,432,74,41)
  g.drawImage(art,523,442,28,31,364,442,29,31)
  g.drawImage(art,461,442,36,31,393,442,58,31)
  g.drawImage(art,495,473,11,74,329,473,60,74)
  g.drawImage(art,513,473,36,74,389,473,59,74)
  g.drawImage(art,495,473,11,74,448,473,59,74)
  // Blend the last row back into the glow of the pendant.
  g.save()
  if(night){
   const light=g.createRadialGradient(317,542,0,317,542,75)
   light.addColorStop(0,'#ff70128a');light.addColorStop(1,'#ff721800')
   g.fillStyle=light;g.fillRect(329,473,75,74)
  }else{
   // A soft diagonal continuation of the band of sunlight on the tiles.
   const light=g.createLinearGradient(324,520,358,486)
   light.addColorStop(0,'#fff0a000');light.addColorStop(.2,'#fff0a045')
   light.addColorStop(.45,'#ffef97d5');light.addColorStop(.77,'#fff9bd88')
   light.addColorStop(1,'#fff5be00')
   g.fillStyle=light;g.fillRect(329,473,88,74)
  }
  for(let i=0;i<21;i++){
   g.globalAlpha=i/21
   g.drawImage(art,329,526+i,178,1,329,526+i,178,1)
  }
  g.restore()
  lowerDoor(g,art)
  if(ownDish)return
  // Reuse the painted steel (including the night reflections), set
  // below the leash and clear of both the door and the pendant cord.
  g.save()
  g.translate(Math.round(House.bowl.x*art.width/960)-455,Math.round(House.bowl.y*art.height/540)-488)
  const shade=g.createRadialGradient(0,0,26,0,0,42)
  shade.addColorStop(0,'#301022a6');shade.addColorStop(1,'#32172900')
  g.save();g.translate(456,507);g.scale(1,.37)
  g.fillStyle=shade;g.fillRect(-42,-42,84,84);g.restore()
  g.clip(new Path2D('M422 506L428 487Q431 475 454 475Q478 475 481 487L488 506Q488 518 455 518Q422 518 422 506Z'))
  g.drawImage(art,0,0)
  g.restore()
 }
 function mount(g,art,photo){
  if(!photo)return
  // Continue the door enamel through both of the old painted snapshots.
  g.drawImage(art,417,166,22,4,417,170,22,11)
  g.drawImage(art,454,259,48,5,454,244,48,15)
  hang(g,photo,art.key==='kitchen-night')
 }
 const cache=new WeakMap()
 const clamp=u=>Math.max(0,Math.min(1,u))
 const ease=u=>(u=clamp(u),u*u*(3-2*u))
 // The enamel below the hanging vine has to move with the door.
 function cabinet(art,ice,refined){
  let pair=cache.get(art)
  if(!pair){pair={};cache.set(art,pair)}
  const slot=(ice?'ice':'fruit')+refined
  if(pair[slot])return pair[slot]
  const night=art.key==='kitchen-night'
  const X=371,Y=ice?141:283,W=145,H=ice?138:146
  const x=Math.round(X*1280/art.width),y=Math.round(Y*720/art.height)
  const w=Math.round(W*1280/art.width),h=Math.round(H*720/art.height)
  const c=document.createElement('canvas'),p=c.getContext('2d')
  if(refined){
   // The same drawing as the closed door, photo and all.
   c.width=w;c.height=h
   p.translate(-x,-y);KitchenCounter.fridge(p,art.key)
  }else{
   c.width=W;c.height=H
   p.translate(-X,-Y)
   p.drawImage(art,0,0)
  }
  if(refined);else if(ice){
   p.drawImage(art,410,161,19,9,371,155,36,78)
   p.drawImage(art,462,141,32,15,371,141,89,15)
   p.drawImage(art,371,234,17,15,371,156,17,78)
   mount(p,art,Scene.art('spring-portrait'))
  }else lowerDoor(p,art)
  const door=SceneRaster.prepare(c,w,h)
  c.width=w;c.height=h
  const {box,oval,line,noise}=SceneRaster.pens(p)
  const ink='#2a1d28',cream='#fff6cd'
  const shade=(x,w,...stops)=>{
   const grad=p.createLinearGradient(x,0,x+w,0)
   stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color))
   return grad
  }
  box(0,0,w,h,'#38222a')
  box(1,1,w-2,h-2,'#ac8a59')
  box(3,3,w-6,h-6,shade(3,w-6,'#b9aaa0','#fff2c5','#f4d295','#c4a267'))
  box(6,6,w-12,h-12,'#624956')
  box(7,7,w-14,h-14,ice?shade(7,w-14,'#767b8d','#dcebe0','#c7d7dd','#615569'):shade(7,w-14,'#986343','#ffe19b','#f5c77d','#753e32'))
  box(7,7,w-14,5,'#4020334f')
  for(let i=0;i<8;i++){
   box(7+i,7+i,w-14-i*2,2,'#532b3430')
   box(7+i,7+i,1,h-16-i*2,'#46283b44')
   box(8+i,8+i,1,h-20-i*2,'#fff5dc26')
  }
  for(let i=0;i<230;i++)box(8+noise(i)*82,8+noise(i+133)*(h-19),1,1,i%3?'#591a1422':'#fff7cb64')
  function shelf(y){
   box(7,y,w-14,9,'#45273758')
   box(6,y-1,w-12,5,'#614644')
   box(6,y,w-12,2,'#ecd6b0')
   box(7,y,w-14,1,cream)
  }
  function jar(a,b,width,height,paint,lid){
   const y=b-height
   box(a,y+3,width,height-3,ink);box(a+2,y,width-4,height,ink)
   box(a+1,y+4,width-2,height-5,shade(a,width,paint[0],paint[1],paint[0],paint[2]))
   box(a+2,y+5,1,height-9,'#fff9ad9c')
   box(a+4,y+6,1,2,cream)
   box(a+1,y,width-2,3,ink);box(a+2,y+1,width-4,1,lid)
   box(a+4,b-10,width-8,6,'#ffe7ae')
   box(a+6,b-8,width-12,1,paint[2])
   box(a+5,b-7,width-10,1,paint[1])
   box(a+3,b-3,width-6,1,paint[2])
   box(a+2,y+3,width-4,1,'#36152a8f')
   box(a+4,y+4,3,1,cream)
   box(a+4,y+1,3,1,cream)
  }
  const red=['#ae2e1d','#ff8b46','#681c21'],green=['#4f681e','#a9b537','#34331c']
  if(ice){
   shelf(46)
   // Ice tray, paper cartons and little vanilla tubs.
   jar(11,45,22,20,['#3c7b96','#6dc9e7','#1d414f'],cream)
   jar(34,45,19,17,red,'#ff784c')
   jar(57,45,24,22,['#ba834d',cream,'#945124'],'#ffb76b')
   for(let j=0;j<3;j++){
    box(14+j*2,82-j*8,26,8,'#3a4b69')
    box(15+j*2,82-j*8,24,6,'#65a2bb')
    box(14+j*2,82-j*8,26,2,'#d4f2fa')
   }
   for(let j=0;j<4;j++){
    const u=48+j*9,v=62+(j%3)*4
    box(u,v,9,90-v,ink);box(u+1,v+1,7,88-v,'#bb512b')
    box(u+1,v+3,7,7,cream);box(u+1,v+4,7,1,'#edb265')
    box(u+2,v+12,3,10,'#783128')
    box(u+1,v+14,5,1,cream);box(u+1,v+16,5,1,'#e8ba7a')
   }
  }else{
   shelf(48);shelf(82)
   jar(14,47,16,27,green,'#f1cb77')
   jar(35,47,20,21,red,'#ffbe61')
   jar(55,47,17,30,['#cdb783',cream,'#34699d'],cream)
   for(const [a,b,k] of [[20,66,red],[33,62,green],[52,64,green],[66,68,red],[26,73,red],[44,72,red],[57,74,green]]){
    oval(a,b,8,7,ink);oval(a,b-1,7,6,k[0]);oval(a-2,b-3,4,3,k[1])
    box(a-4,b-4,2,1,cream);line(a,b-6,a+1,b-10,ink)
   }
   box(11,88,66,14,'#ac8c60');box(11,88,66,2,cream);box(31,90,23,4,'#76503f')
  }
  const glow=shade(5,w-10,'#34213636','#ffa12d09','#1e133580')
  box(7,7,w-14,h-14,glow)
  for(let i=0;i<250;i++)box(8+noise(i)*82,20+noise(i+133)*(h-40),1,1,i%3?'#591a1422':'#fff7cb64')
  const bulb=p.createRadialGradient(39,11,2,39,11,40)
  bulb.addColorStop(0,ice?'#fffbeac9':'#fff1a9c9');bulb.addColorStop(1,'#fff1b600')
  box(7,7,w-14,h-14,bulb);box(30,8,20,3,cream)
  if(night)box(0,0,w,h,'#75200424')
  // The vine and the monstera hang in front of the painted doors only.
  const clip=new Path2D(refined?`M${X} ${Y}h${W}v${H}h-${W}Z`:ice?
   'M371 233L377 225L378 206L384 214L397 209L398 196L394 193L394 187L400 187L401 163L409 161L412 154L421 155L422 151L436 155L438 149L463 149L464 141H502Q516 141 516 156V279H371Z':
   'M371 283H516V417Q516 429 504 429H379Q371 429 371 418Z')
  return pair[slot]={x,y,w,h,door,inside:c,clip}
 }
 function furnishings(g,s,v,t,night){
  const item=v.fx.snack
  if(!item||item.fruit||s.room!=='kitchen')return
  const age=v.t-item.at
  if(age>=1.52)return
  const q=s.calm?1:ease(age/.4)*ease((1.52-age)/.47)
  if(!q)return
  const art=Scene.art(night?'kitchen-night':'kitchen')
  if(!art)return
  const {x,y,w,h,door,inside,clip}=cabinet(art,item.ice,s.kitchenArt==='refined')
  g.scale(960/art.width,540/art.height);g.clip(clip)
  g.resetTransform();g.imageSmoothingEnabled=false
  g.drawImage(inside,x,y)
  const angle=q*1.32,edge=Math.round(w*(1-Math.cos(angle))),rim=Math.round(8*Math.sin(angle))
  const left=x+edge
  const dark=g.createLinearGradient(left-28,0,left,0)
  dark.addColorStop(0,'#36172600');dark.addColorStop(1,'#361726a3')
  g.fillStyle=dark;g.fillRect(left-28,y,28,h)
  g.fillStyle=night?'#512919':'#714122';g.fillRect(left-rim,y,rim,h)
  if(rim>2){
   g.fillStyle=night?'#925530':'#ba9255';g.fillRect(left-rim+1,y,rim-2,h)
   g.fillStyle='#f4be7f';g.fillRect(left-2,y,1,h)
  }
  g.drawImage(door,left,y,w-edge,h)
  g.fillStyle='rgba(59,26,29,'+q*.26+')';g.fillRect(left,y,w-edge,h)
 }
 function tick(s,v,api){
  const snack=v.fx.snack
  if(!snack)return
  if(s.room!=='kitchen'||v.player.pose!=='snack'){delete v.fx.snack;return}
  const age=v.t-snack.at
  v.player.pose=age<1.04?'reach':'eat'
  v.player.snack=snack.ice?'cream':'apple'
  // The apple reaches the fingers at the same instant it leaves the bowl.
  // An interrupted approach keeps every piece on the counter.
  const handle=snack.fruit?0:snack.ice ? .87 : .65
  const shelf=snack.fruit?.81:snack.ice ? .92 : 0
  const swing=s.calm?1:ease((age-.32)/.29)
  v.player.liftSnack=(handle+(shelf-handle)*swing)*(s.calm?1:ease(age/.21))
  v.player.inHand=age>=.76
  if(age>=1.34&&!snack.tasted){
   snack.tasted=true;api.fx(snack.ice?'iceBite':'appleBite',.83)
  }
  if(!snack.fruit&&age>=1.49&&!snack.closed){
   snack.closed=true;api.fx('fridgeClose',.83)
  }
 }
 Discover.add({furnishings,tick})
 return {mount,nook,print}
})()
