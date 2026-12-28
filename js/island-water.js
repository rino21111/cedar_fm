/* Across the strait. The intake and One Pine share this direction of
   the lake. Build the empty view first, before either foreground. */
window.IslandWater=(()=>{
 'use strict'
 const {round,sin,cos,min,max}=Math
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 let lake,mask,air
 function view(){
  if(lake)return lake
  const g=layer(1280,520)
  const {puff,ridge,wash}=RidgeArt(g,165)
  const {box,dot,noise}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  box(0,0,1280,176,wash(0,112,'#1873d8','#ace8ff'))
  // Looking across the channel at the saddle, with snow left only
  // in the shaded creases of the upper ridge.
  for(const [x,y,z] of [[2,39,1.51],[28,29,1.65],[51,17,1.81],[54,34,1.38],[86,44,1.05],[157,33,1.15],[182,25,1.62],
   [217,11,1.6],[238,22,1.44],[261,39,1.19],[303,46,.57],[397,44,.71],[420,37,.89],[510,32,.9],
   [572,19,1.16],[612,33,.98],[837,34,1.37],[960,47,.65],[1134,13,1.81],[1206,4,1.64],[1243,23,1.38],[1267,44,1.37]])puff(x,y,z,x<300?-1:1)
  for(let i=0;i<84;i++){
   const x=round(15.6*i),z=.34+.62*noise(i)
   puff(x,round(74-z*22+6*sin(i*.37)),z,i%2?1:-1)
   if(i%3===0)dot(x-16,round(46+19*cos(i*1.7)),'#fef3df9c',18+noise(i)*48)
  }
  ridge([0,89,96,76,210,96,263,75,313,94,444,71,561,94,613,78,695,107,812,72,1100,95,1280,71],wash(76,119,'#3695dd','#a1d9ff'))
  ridge([0,94,159,116,238,94,329,73,353,78,387,60,411,65,451,86,465,84,530,109,638,87,757,111,845,89,1062,115,1280,97],wash(61,141,'#1954af','#8ed3fc'))
  p('#83c4ff',290,87,330,72,352,78,387,60,412,65,453,87,417,78,396,71,417,87,381,72,360,78,330,82)
  p('#f8f3e4',354,77,387,59,412,65,426,74,398,66,402,70,386,64,375,72,378,67)
  p('#d4edff',315,78,330,72,347,76,333,77,334,79,325,77)
  ridge([0,120,162,96,272,122,348,102,438,124,556,106,672,134,814,110,960,134,1210,87,1280,102],wash(101,150,'#1c65b1','#90cef0'),4)
  ridge([0,122,97,143,213,126,311,140,380,121,450,128,568,151,772,110,883,143,975,120,1135,144,1280,94],wash(115,157,'#175b99','#62b1d6'),6)
  for(let i=0;i<18;i++){
   const x=round(i*77),y=round(105+noise(i)*33)
   dot(x,y,'#dcf8ffa8',63*noise(x));dot(x-19,y+2,'#c0ecff7d',82*noise(x+4))
  }
  ridge([0,111,138,136,211,128,274,139,354,160,454,140,564,160,648,164,785,144,838,154,970,124,1045,142,1181,127,1280,96],wash(123,168,'#0f5076','#388fba'),9)
  box(0,165,1280,355,wash(165,509,'#237dbf','#e2bb82'))
  dot(0,165,'#99e8ff',1280)
  // The closer point of land and the reflection of its own trees.
  // Leave the distance still, even when the camera follows the player.
  const bank=layer(1280,189)
  bank.save();bank.beginPath();bank.rect(0,0,256,189);bank.clip()
  bank.translate(-99,15);LakePines.paint(bank);bank.restore()
  bank.save();bank.beginPath();bank.rect(900,0,380,189);bank.clip()
  bank.translate(28,10);LakePines.paint(bank);bank.restore()
  BeachShore.offshore(g,null)
  for(const side of [0,1]){
   const edge=side?181:186
   for(let j=0;j<119;j+=2){
    const w=round((side?309:204)-j*.94+8*sin(j*2)),dx=round((noise(j)-.5)*(9+j*.24))
    const x=side?1280-w:0
    g.globalAlpha=(1-j/119)*(.87-.43*noise(j+5))
    g.drawImage(bank.canvas,x,edge-4-j,w,2,x+dx,edge+j,w,1+(j%5!==0))
   }
   g.globalAlpha=1
   for(let j=0;j<41;j++){
    const x=side?1280-noise(j)*285:noise(j)*207
    dot(x,edge+.43*(43-j)+sin(j*5)*3,j%4?'#73ccff9a':'#c0f3ffba',6+13*noise(j+72))
   }
  }
  g.drawImage(bank.canvas,0,0)
  return lake=g.canvas
 }
 function paint(g){
  g.save()
  g.imageSmoothingEnabled=false
  // Save just the submerged pattern of sandy light, removing the old
  // boat silhouette and wet edge. Finish the shallows behind the cairn.
  const bed=layer(615,120)
  bed.drawImage(g.canvas,0,-370)
  bed.globalCompositeOperation='destination-in'
  const grad=bed.createLinearGradient(0,0,0,120)
  for(const [t,c] of [[0,'#0000'],[.38,'#000a'],[.89,'#000d'],[1,'#0000']])grad.addColorStop(t,c)
  bed.fillStyle=grad;bed.fillRect(0,0,615,120)
  // Continue the light past the old hull using a second clear reach
  // of water. Blend in from both sides as well as from below.
  bed.fillStyle='#000'
  bed.globalCompositeOperation='destination-out'
  for(let x=0;x<615;x++){
   const h=round(85-.14*(x-168)+max(0,210-x,x-479)*2)
   bed.clearRect(x,h,1,120)
   for(let j=0;j<24;j+=2){
    bed.globalAlpha=1-j/24
    bed.fillRect(x,h-j-2,1,2)
   }
  }
  bed.globalAlpha=1
  const edge=bed.createLinearGradient(558,0,615,0)
  edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000')
  bed.fillStyle=edge;bed.fillRect(558,0,57,120)
  g.drawImage(view(),0,0)
  g.globalAlpha=.36
  for(let x=0;x<805;x+=143){
   g.save();g.translate(x,370)
   if(x%2){g.translate(143,0);g.scale(-1,1)}
   g.drawImage(bed.canvas,0,0,143,120,0,0,143,120)
   g.restore()
  }
  g.globalAlpha=.31
  g.drawImage(bed.canvas,0,370)
  g.globalAlpha=1
  // Sunlight refracts around small stones in the shelf. A few linked
  // patches catch the light as the sand tends to gold at the waterline.
  const {line,dot,noise}=SceneRaster.pens(g)
  for(let j=0;j<7;j++){
   for(let i=0;i<40;i++){
    const x=i*23+11*(j%2)-19,y=419+13*j+3*sin(i+j*.76)
    const a=round(x+noise(i*3+j)*8),b=round(y+noise(i+j)*6)
    const c=j<3?'#dbffab47':j<5?'#faffb262':'#fff6b577'
    if(noise(i*47+j*23)>.35){
     line(a,b,a+8,b+1,c);line(a+8,b+1,x+14,y+11,c)
     if(i%3)line(a,b,x-9,y+10,c)
     if(j%2)dot(a+8,b,'#fffee1ba',3)
    }
   }
  }
  g.restore()
 }
 // Reuse this cutout for all transient light, including aurora and
 // weather. No spark can land on the hull, pine or stacked stones.
 function cutout(){
  if(mask)return mask
  const m=layer(1280,520)
  m.fillStyle='#000'
  for(let x=0;x<1280;x++)m.fillRect(x,0,1,min(520,IslandSand.top(x)))
  m.globalCompositeOperation='destination-out'
  IslandPine.occlude(m)
  return mask=m.canvas
 }
 function wash(g,s,t,night,wind){
  const {box,dot}=SceneRaster.pens(g)
  const cream=night?'#89bee7':'#fffada',amber=night?'#5485bb':'#ffedb4',teal=night?'#2f598d':'#79cbb1'
  const strength=wind*(1-.38*s.rain)
  for(let x=0;x<824;x+=2){
   const phase=t*1.62+x*.014+sin(x*.04)*.52
   const crest=sin(x*.071+t*2.21)+cos(x*.23-t)*.52
   const y=IslandSand.shore(x),toe=y+round(2+wind*(5.7*sin(phase)+sin(phase*2)*1.5+1.4*cos(x*.037-t*1.63)))
   g.globalAlpha=.33;box(x,y-14,2,toe-y+14,teal)
   g.globalAlpha=.41;box(x,toe-5,2,5,amber)
   g.globalAlpha=.69+.14*crest;box(x,toe-1,2,crest>.25?2:1,cream)
   if(crest>0)dot(x,toe-2,amber,2)
   if(crest>.51){
    g.globalAlpha=.52+.27*strength
    dot(x,toe-3,cream,2)
    dot(x,toe-10+round(sin(phase*3)),amber,2)
   }
  }
  for(let i=0;i<23;i++){
   const x=(31+139*i)%783,k=(t*(.22+.04*(i%3))+i*.373)%1
   const y=IslandSand.shore(x)-round(34*(1-k))
   g.globalAlpha=sin(k*Math.PI)*strength*.79
   dot(x,y,cream,8+10*sin(i*46))
   dot(x+6,y+1,amber,8)
  }
 }
 function animate(g,s,t,night,dawn){
  air??=layer(1280,520)
  const a=air,w=ValleyDay.at(s)
  const wind=s.calm?0:1-.93*w.still
  a.clearRect(0,0,1280,520)
  a.save()
  a.save()
  a.beginPath();a.rect(0,190,1280,230);a.rect(225,165,732,25);a.clip()
  const light=min(1,max(0,(1110-s.minute)/46),max(0,(s.minute-325)/48))
  if(light>.25)BeachShore.shimmer(a,view(),0,160,s,t,night)
  // The moon path runs across the western channel, the sun path east.
  const {dot,noise}=SceneRaster.pens(a)
  for(let i=0;i<88;i++){
   const v=noise(i*7+4),y=round(199+v*244)
   const x=round((1-light)*454+light*772+(noise(i*53)-.5)*(221+v*720))
   const flash=max(0,sin(t*(1.3+noise(i+27))+i*2.37)-.54)
   if(!flash)continue
   a.globalAlpha=min(1,flash*wind*(night?1.4*WeatherArt.moonshine(s):1.4-s.rain))
   dot(x,y,night?'#a8ddff':'#fffdd2',4+noise(i)*23)
   if(i%3===0)dot(x+11,y-2,night?'#72b2f0':'#c9ffff',4)
  }
  a.restore()
  a.scale(4/3,4/3)
  if(Aurora.active(s,night)){
   Aurora.sky(a,0,-11,554,75,t,.76)
   Aurora.water(a,29,150,519,178,t,.58)
  }
  if(w.fog||w.heat||w.storm||w.cold||w.dew){
   const gold=dawn||(!night&&s.minute>1020)
   WeatherArt.high(a,w,t,night,gold,0,960,277,119,-15)
   a.globalAlpha=.68
   WeatherArt.low(a,w,t,night,gold,0,960,277,119,148)
  }
  a.restore()
  a.save()
  wash(a,s,t,night,wind)
  a.restore()
  a.globalCompositeOperation='destination-in'
  a.drawImage(cutout(),0,0)
  a.globalCompositeOperation='source-over'
  g.drawImage(a.canvas,0,0)
 }
 return {view,paint,animate}
})()
