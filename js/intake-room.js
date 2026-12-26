/* Intake No. 4. A single lake horizon behind the arched opening and
   gridded window. A broken reflection in the damp courses below. */
window.IntakeRoom=(()=>{
 'use strict'
 const {sin,cos,round,min,max}=Math
 function sheet(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 const levels=[490,501,513,527,543,561,580,601,624,650,679,711,747]
 const grates=[64,392,709,1181]
 let wet,light,mirror
 function pool(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const glow=g.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
 }
 // The arch opens onto the last three steps of the west shore.
 // Long cedar boughs and a sunlit maple hang over the intake.
 function channel(g){
  const {box,dot,line,noise}=SceneRaster.pens(g)
  const shape=SceneRaster.shape(g),p=shape(0,0)
  g.drawImage(IslandWater.view(),-351,154)
  // The water is deeper at the gate than under the window ledge.
  const blue=g.createLinearGradient(0,322,0,444)
  blue.addColorStop(0,'#00729900');blue.addColorStop(.48,'#00899757');blue.addColorStop(1,'#34edd6a2')
  box(0,322,500,126,blue)
  for(let i=0;i<41;i++){
   const x=round(54+noise(i)*115),y=round(349+noise(i+87)*94)
   dot(x,y,i%4?'#73ffdb8f':'#fffecfa6',3+noise(x)*17)
  }
  for(let j=0;j<4;j++){
   const x=85-j*7,y=439+j*7,w=58+j*16
   p('#4b3843',x,y,x+w,y,x+w+9,y+8,x-7,y+8)
   p('#eea452',x+1,y,x+w,y,x+w+5,y+5,x-4,y+5)
   p('#ffea96',x+17-j,y,x+w-7,y,x+w-2,y+4,x+28-j*4,y+4)
   dot(x-4,y+5,'#fff6c1',w-16);line(x+24+j*3,y,x+19+j*3,y+5,'#904828')
  }
  for(const [x,y,w,h] of [[54,445,39,34],[73,457,23,28],[161,441,28,16],[173,451,34,23],[155,461,18,19],[310,399,26,35],[343,398,16,17]]){
   const a=shape(x,y,w/24,h/24)
   a('#253645',-20,2,-13,-15,-4,-21,13,-20,20,-9,24,-4,24,3)
   a('#527071',-13,-14,0,-21,14,-18,17,-5,7,-8,0,-11,-10,-4)
   a('#d89f5d',-8,-20,-3,-23,13,-21,16,-16,20,-12,13,-13,1,-17)
   a('#ffee99',-5,-21,-3,-23,12,-22,16,-18,6,-20,4,-18)
  }
  p('#253443',395,121,411,120,453,201,514,273,506,319,484,286,455,232,398,182)
  line(506,289,422,192,'#85542e',4);line(479,260,443,216,'#dead45',2)
  line(471,236,391,247,'#253443',6);line(321,114,284,244,'#352e30',5)
  for(const [x,y,w,h] of [[326,156,70,82],[453,161,108,67],[464,235,61,54],[65,308,45,67],[122,286,31,27],[56,390,22,52],[91,456,18,12],[173,429,19,28],[318,388,34,16]]){
   for(let j=0;j<27;j++){
    const k=x+31*j,u=x+round((noise(k)-.5)*w*1.7)
    const v=y+round((noise(k+9)-.5)*h*1.66)-round((u-x)*.21)
    const a=shape(u,v,(j%2?-1:1)*(.38+.48*noise(k+1)),.52+.41*noise(k-13))
    a('#164638',-22,5,-13,-7,-8,-6,-3,-11,7,-9,14,-4,21,-4,28,7,17,3,9,7,1,3,-7,8,-14,3)
    a(j%5?'#4d812d':'#206252',-19,0,-10,-9,-6,-6,0,-11,8,-9,13,-4,20,-5,25,2,13,1,5,5,-2,0,-7,3,-13,1)
    a(j%3?'#b2bd26':'#80a133',-14,-5,-10,-10,-5,-8,-1,-13,6,-11,10,-6,18,-6,13,-3,2,-5,-2,-2,-7,-6)
    if(j%3)a('#ffed65',-10,-8,-6,-11,-2,-9,2,-14,6,-9,1,-10,-2,-6,-5,-8)
    if(j%4===0)dot(u+9,v+3,'#e5e43c',4)
   }
  }
  pool(g,345,206,133,141,'#ffdb694d')
  for(const x of [311,387,451])for(let j=0;j<14;j++)line(x+j,157,x-82+j,349,j<4?'#d6fffe28':'#c7ecff11')
 }
 function paving(g){
  const {dot,box,line,noise}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  const shade=['#3d3e4b','#51494b','#494248','#40414b','#393b48','#444451']
  wet=sheet(1280,230)
  wet.translate(0,-490)
  const m=SceneRaster.shape(wet)(0,0)
  const stone=(u,y)=>round(640+u*(1+(y-490)/526))
  box(0,490,1280,230,'#1b1c2b')
  for(let i=0;i<levels.length-1;i++){
   const y=levels[i],end=levels[i+1],h=end-y
   for(let u=-860+(i%3)*33;u<670;u+=104){
    const x=stone(u,y),r=stone(u+104,y),a=stone(u,end),b=stone(u+104,end)
    const key=13*x+i,chip=round(noise(key+7)*6)
    const slab=[x+3,y+1,r-2-chip,y+1,r-1,y+3,b-3,end-3,b-7,end-1,a+4+chip,end-1,a+1,end-4,x,y+3]
    p(shade[round(noise(key)*5)],...slab)
    p('#71717977',x,y+3,x+3,y+1,r-2-chip,y+1,r-8-chip,y+2,x+9,y+2)
    line(x,y+3,a,end-2,'#63657577')
    dot(a+6,end-2,'#21182c72',b-a-13)
    if(chip>3){
     p('#252438',r-28,y,r-17,y+2,r-26,y+5,r-35,y+6,r-24,y+3)
     dot(r-36,y+6,'#a7957966',9)
    }
    for(let j=0;j<6;j++){
     const k=key+j,v=y+round(3+noise(k)*(h-6)),l=stone(u+12+noise(k+20)*61,v)
     dot(l,v,j%3?'#12182963':'#af9d8d55',3+noise(k+134)*16)
     if(j%2)dot(l+4,v+1,'#3121354a',11)
    }
    // Water collects in the low spots. Keep dry joints between them.
    wet.globalAlpha=.49+.46*noise(key*3)
    m('#ffffff',...slab)
   }
  }
  wet.globalAlpha=1
  const patch=SceneRaster.dapple(noise)
  wet.globalCompositeOperation='destination-out'
  for(let y=490;y<720;y+=2){
   for(let x=0;x<1280;x+=4){
    const dry=.54+patch(x*.013,y*.051)+.38*patch(x*.059,y*.18)
    if(dry<.27)continue
    wet.globalAlpha=min(.94,dry-.22)
    wet.fillRect(x,y,4,2)
   }
  }
  wet.globalAlpha=1
  // Long bronze drains sit flush with a course. Their teeth aim at
  // the same vanishing point as the vertical joints of the stone.
  for(const x of grates){
   const shift=round((x-640)*.022)
   wet.clearRect(x-73,563,146,17)
   box(x-64,562,130,18,'#242232')
   p('#ad6933',x-60,563,x+60,563,x+60+shift,578,x-60+shift,578)
   for(let i=-54;i<=53;i+=6){
    const u=x+i
    p('#181725',u,565,u+4,565,u+4+shift,575,u+shift,575)
    line(u+4,565,u+4+shift,575,'#efad54')
   }
   dot(x-59,563,'#ffd579',119)
   dot(x-59+shift,576,'#d59449',118)
   for(const side of [-1,1])dot(x+side*57+shift*.5,569,'#362326',2)
  }
  const shadeWall=g.createLinearGradient(0,490,0,540)
  shadeWall.addColorStop(0,'#130f22a6');shadeWall.addColorStop(1,'#120f2500')
  box(170,490,1110,50,shadeWall)
  pool(g,660,632,94,243,'#f77e2061')
  pool(g,88,537,132,220,'#f6a03044')
  pool(g,364,576,181,159,'#22657071')
  pool(g,1035,495,242,234,'#0b222e75')
 }
 function paint(g){
  g.save()
  channel(g)
  paving(g)
  g.restore()
 }
 function animate(g,s,t,night){
  if(s.calm)return
  g.save()
  g.scale(4/3,4/3);g.clip(IntakeStone.views);g.resetTransform()
  const {dot,noise}=SceneRaster.pens(g)
  // Move only what is visible on the water beyond the jambs.
  const w=ValleyDay.at(s),sun=(1-.81*s.rain)*(1-.93*w.still)
  for(let j=0;j<70;j++){
   const x=round(j%3?296+192*noise(j):65+100*noise(j))
   const y=round(325+noise(j+76)*(j%3?56:85))
   if(y>360&&x<83||x>285&&x<344&&y>355)continue
   const glint=sin(t*(1.64+noise(j+42))+j*2.71)
   if(glint<.11)continue
   g.globalAlpha=glint*sun
   dot(x+glint*4,y,night?'#a7f1ff':'#fffccc',3+noise(j+24)*13)
   if(j%5===0)dot(x+5,y+2,'#b5f5ee',4)
  }
  g.restore()
 }
 function reflect(g,s,night,dawn){
  // Read the finished valve faces after the real wheel angles and
  // pressure needle have been drawn. Only one reduced copy per frame.
  mirror??=sheet(640,196)
  light??=sheet(1280,230)
  mirror.drawImage(g.canvas,0,72,1280,418,0,0,640,196)
  light.clearRect(0,0,1280,230)
  light.imageSmoothingEnabled=false
  const {noise,dot}=SceneRaster.pens(light)
  const late=night?1:WeatherArt.hour(s).night
  const sky=.15*late+(1-late)*(dawn?.78:1)*(1-s.rain*.57)
  for(let y=0;y<230;y+=2){
   const k=y/230,w=round(1280+153*k)
   const x=round((1280-w)*.5+sin(y*.34)*4+noise(y)*9-4)
   const row=195-round(195*k)
   light.globalAlpha=.58+.33*noise(y+34)
   light.drawImage(mirror.canvas,0,row,640,1,x,y,w,2)
   const gleam=sin(y*.21)*13+noise(y+2)*27
   dot(647-gleam,y+1,'#ffb33797',9+gleam*1.43)
   if(y%6)dot(651-gleam*.45,y,'#ffe47665',23)
   // A few chipped upper edges catch the cage lamp and the warm
   // threshold. Their highlights stay fixed to the stone courses.
   if(y%4===2){
    const u=round(noise(y+86)*42)
    dot(629+u,y,'#ffb730ba',11+noise(y-33)*15)
    dot(631+u,y+1,'#ffe290d1',6+noise(y+77)*9)
    dot(69-k*43+u*1.3,y,'#ffd674e0',8+noise(y)*31)
   }
  }
  // Sky dims with rain, while the service cage and brass stay lit.
  light.globalAlpha=1
  light.globalCompositeOperation='destination-in'
  const fade=light.createLinearGradient(0,0,1280,0)
  for(const [x,a] of [[0,sky],[.37,sky],[.443,.63],[.51,1],[.61,.65],[1,.74]])fade.addColorStop(x,'rgba(0,0,0,'+a+')')
  light.fillStyle=fade;light.fillRect(0,0,1280,230)
  light.drawImage(wet.canvas,0,0)
  light.globalCompositeOperation='source-over'
  g.save();g.resetTransform()
  g.globalAlpha=.56;g.drawImage(light.canvas,0,490)
  g.globalCompositeOperation='screen'
  g.globalAlpha=.68;g.drawImage(light.canvas,0,490)
  g.restore()
 }
 return {paint,animate,reflect}
})()
