/* The folding charcoal stove uses two projections. On the beach the eye
   is lower and the legs show. At the grate the long bars run away from us.
   The center of the cooking surface is the local origin in both views. */
window.Coals=(()=>{
 'use strict'
 const {round,floor,sin,sqrt,PI,abs}=Math
 const tau=2*PI
 const plates=new Map()
 const random=i=>Math.abs(sin(i*71.73+67)*1347.251)%1
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function path(g,p){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 }
 function line(g,p,c,w=1){
  path(g,p);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function poly(g,p,c){path(g,p);g.closePath();g.fillStyle=c;g.fill()}
 function oval(g,x,y,w,h,c){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau)
  g.fillStyle=c;g.fill()
 }
 function halo(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const light=g.createRadialGradient(0,0,0,0,0,1)
  light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore()
 }
 function stripe(g,x0,x1,...colors){
  const col=g.createLinearGradient(x0,0,x1,0)
  colors.forEach((s,i)=>col.addColorStop(i/(colors.length-1),s))
  return col
 }
 function pin(g,x,y,r){
  oval(g,x,y+1,r+1,r+1,'#220f18')
  oval(g,x,y,r,r,'#827378')
  oval(g,x-1,y-1,r*.77,r*.72,'#ffdfa8')
  box(g,x-r*.54,y-r*.5,r,1,'#fffeed')
  line(g,[x-r/2,y+r/3,x+r/2,y-r/3],'#492d32',1.5)
 }
 function supports(g,small){
  for(const k of [-1,1]){
   g.save();g.scale(k,1)
   // The outer hoop folds against the inner one at the shoulder bolts.
   const end=small?239:131,back=small?187:106
   for(const [a,b,x,y] of [[48,80,91,back],[95,70,119,end]]){
    const tube=[a,b,x-6,y-5,x+2,y,x+16,y]
    g.lineJoin='round';g.lineCap='round'
    for(const [dy,c,w] of [[2,'#201625',11],[0,'#453541',10],[-1,'#9a8882',7],[-3,'#ffe0a6',3]]){
     g.save();g.translate(0,dy);line(g,tube,c,w);g.restore()
    }
    line(g,[x+6,y+1,x+18,y+1],'#201620',10)
    line(g,[x+6,y-2,x+18,y-2],'#514049',3)
    if(small)line(g,[x+10,y-3,x+15,y-3],'#937374',1)
   }
   if(small){
    line(g,[72,187,115,140],'#22131b',7)
    line(g,[72,185,115,138],'#bb9975',3)
    line(g,[72,185,95,160],'#f6d696',1)
    pin(g,98,157,4)
   }
   g.restore()
  }
 }
 function grip(g,k,squash){
  const length=54*squash
  g.save();g.scale(k,1)
  for(const v of [-1,1]){
   const y=13+length*v
   line(g,[150,y+6,189,y+5,195,y],'#221726',13)
   line(g,[150,y+4,189,y+3,195,y-1],'#89706a',9)
   line(g,[150,y+1,189,y,195,y-3],'#ffd897',3)
   oval(g,194,y,10,8,'#351b1e')
   oval(g,194,y-2,8,6,'#ddb16e')
  }
  const y=8-length,h=2*length+5
  const oak=stripe(g,184,204,'#69311d','#db8131','#ffbf68','#c06c31','#76432c','#5f2e22')
  box(g,182,y,24,h,'#2c161c')
  oval(g,194,y+h,12,6,'#2c161c')
  oval(g,194,y+h-2,10,6,'#824422')
  box(g,184,y,20,h,oak)
  for(let i=0;i<20;i++){
   const x=186+floor(random(i)*16),v=y+random(i+81)*h*.74
   line(g,[x,v,x-1,v+5,x,v+random(i+21)*h*.23],i%3?'#67302375':'#ffe6a171')
  }
  for(const yy of [y+5,y+h-6])box(g,184,yy,20,2,'#62371f')
  oval(g,194,y,12,5,'#341a1e')
  oval(g,194,y,10,4,'#f3a74e')
  oval(g,194,y,6,2,'#b75c24')
  box(g,188,y-3,8,1,'#ffedb0')
  g.restore()
 }
 function body(g,small,ry){
  const base=small?147:109
  const enamel=stripe(g,-169,169,'#662029','#bb3825','#e95227','#f86d32','#ce3620','#af271d','#97221f','#6a1920','#3b1820','#873227')
  const rim=stripe(g,-168,168,'#6c5151','#d6a86d','#fff1bb','#a77e60','#fff4d4','#c1b6a4','#fff5cd','#756569','#3e3949','#b9a298','#ffdfaa')
  supports(g,small)
  grip(g,-1,ry/155);grip(g,1,ry/155)
  const bowl=()=>{
   g.beginPath();g.moveTo(-168,1)
   g.bezierCurveTo(-165,base*.74,-90,base,0,base)
   g.bezierCurveTo(90,base,165,base*.74,168,1)
   g.closePath()
  }
  bowl();g.lineWidth=5;g.strokeStyle='#230f1c';g.stroke()
  g.save();g.clip()
  box(g,-170,-1,340,base+3,enamel)
  // The rolled edge casts a narrow dark stripe. Below it a glint follows
  // the contour of the enamel, with a warmer reflection from the sand.
  for(const [dy,color] of [[9,'#3e1421ad'],[5,'#351422de']])oval(g,0,dy,168,ry+5,color)
  for(let x=-165;x<166;x++){
   const y=sqrt(1-(x/168)**2)*(ry+5)+11
   const half=(x+100)/34
   const h=(small?11:3)*Math.max(0,1-half*half)
   if(h>0)box(g,x,y,1,h+random(x)*3,'#ffbc618c')
   if(x<-44)box(g,x,y-1,1,1,'#ffe79678')
   if(small)box(g,x,y+9,1,3,'#ffa55682')
   for(let i=0;i<3;i++){
    box(g,x,y+random(x+i*10)*39,1+random(i-x),1,i%2?'#270f1b26':'#ff985544')
   }
  }
  bowl();g.strokeStyle='#32132263';g.lineWidth=23;g.stroke()
  bowl();g.strokeStyle='#341122a8';g.lineWidth=12;g.stroke()
  bowl();g.strokeStyle='#ffa65160';g.lineWidth=5;g.stroke()
  g.restore()
  // An enamel badge with a twin ridge motif. Air slots sit on either side.
  const y=small?104:97
  const size=small?1:.63
  g.save();g.translate(0,y);g.scale(size,size)
  oval(g,0,1,25,12,'#43151e')
  oval(g,0,0,24,11,'#ffb15a')
  oval(g,0,0,22,9,'#392938')
  poly(g,[-14,4,-5,-6,1,-1,6,-5,15,4],'#ffd485')
  poly(g,[-7,4,-2,-1,5,4],'#e7642b')
  for(const x of [-18,18])box(g,x-1,-1,2,2,'#ffe2a0')
  g.restore()
  for(const k of [-1,1]){
   g.save();g.scale(k,1)
   for(let j=0;j<4;j++){
    const x=36+j*10,z=y-(small?.0027:.00175)*x*x
    const h=small?10:3
    line(g,[x,z-h+2,x-1,z+h+2],'#e76032',6)
    line(g,[x,z-h,x-1,z+h],'#321423',6)
    line(g,[x,z-h+1,x-1,z+h-1],'#1a111a',4)
   }
   pin(g,102,small?80:75,small?5:3)
   pin(g,136,small?60:54,3)
   g.restore()
  }
  oval(g,0,2,171,ry+9,'#2a1320')
  oval(g,0,1,170,ry+8,'#8d3628')
  oval(g,0,-1,170,ry+8,rim)
  oval(g,0,0,168,ry+6,'#70221e')
  oval(g,0,0,165,ry+4,'#42181b')
  oval(g,0,0,162,ry+2,'#24151b')
 }
 // Irregular chips on the front edge of each lump catch the furnace
 // light first. Both states use the same facets as the coals warm up.
 function bed(g,ry,hot){
  g.save()
  g.beginPath();g.ellipse(0,0,155,ry,0,0,tau);g.clip()
  box(g,-156,-ry,312,2*ry,hot?'#ff6220':'#241e28')
  if(hot)halo(g,-27,-3,152,ry,'#ffd24c')
  const ratio=ry/155
  g.scale(1,ratio)
  for(let j=-5;j<=6;j++)for(let i=-5;i<=5;i++){
   const n=1000+j*45+i
   const x=i*32+(j%2)*14+random(n)*7,y=j*29+random(n+345)*9
   if(x*x+y*y>188**2)continue
   const a=random(n+331),b=random(n+734)
   const burnt=hot&&a>.21
   g.save();g.translate(x,y);g.rotate((a-.5)*1.63);g.scale(.85+.36*b,.85+.29*random(n+84))
   poly(g,[-18,4,-13,-12,1,-18,15,-12,19,4,9,18,-11,16],hot?a>.44?'#ff7620':'#8e281a':'#161423')
   poly(g,[-17,-1,-12,-12,2,-17,14,-12,17,6,10,14,-9,13],burnt?'#a22e1b':'#342635')
   poly(g,[0,-14,16,-9,17,4,10,11,6,0],burnt?'#ff691a':'#443541')
   poly(g,[-14,-4,-10,-11,2,-15,12,-10,14,1,5,9,-9,6],hot?b>.38?'#492128':'#662025':'#4b3d43')
   poly(g,[-14,-4,-9,-10,2,-14,-3,-6,-8,-6],hot?b>.45?'#92716b':'#c06442':'#847676')
   poly(g,[-12,-1,-4,-8,6,-10,11,-6,6,4,-4,6],hot?'#2d1923':'#352f3c')
   line(g,[-12,8,-6,11,-5,7,4,6,8,0],burnt?'#ff7822':'#807069',1.4)
   for(let z=0;z<9;z++){
    const px=random(n+z*20)*23-12,py=random(n+z*39)*24-14
    box(g,px,py,1+random(z+n)*3,2,z%5?'#c8ada24c':burnt?'#ffa234':'#abadb2a6')
   }
   if(burnt&&b>.35)line(g,[9,12,13,7,12,3,10,4],'#ffe377',2.5)
   g.restore()
  }
  const shade=g.createRadialGradient(0,0,ry<60?76:36,0,0,155)
  shade.addColorStop(0,'#190f1800');shade.addColorStop(.72,'#15091842');shade.addColorStop(1,'#16101ccb')
  box(g,-156,-156,312,312,shade)
  g.restore()
 }
 function grate(g,ry,small){
  const edge=stripe(g,-155,155,'#67565b','#ffe0a6','#b9a592','#63575c','#988889','#ffdb98','#877072')
  g.save()
  g.beginPath();g.ellipse(0,0,155,ry,0,0,tau);g.clip()
  for(const y of [-ry*.54,ry*.54]){
   box(g,-138,y-1,276,6,'#1c1018')
   box(g,-138,y,276,2,'#756062')
   box(g,-138,y,276,1,edge)
  }
  // The rods have a warm lower reflection and ash along the top.
  for(let i=-11;i<=11;i++){
   const x=i*13,h=sqrt(1-(x/155)**2)*ry
   box(g,x+1,-h+4,5,2*h,'#160c145d')
   box(g,x-3,-h,6,2*h+1,'#211821')
   box(g,x-2,-h,4,2*h+1,'#57454b')
   box(g,x-2,-h,small?2:1,2*h,small?'#9b7d6a':'#b69578')
   box(g,x+1,-h,1,2*h,'#41383d')
   for(let j=0;j<13;j++){
    const y=(random(i*27+j+15)-.5)*h*2
    box(g,x-2,y,2,j%4?2:8,j%5?'#2c21269a':'#ffe8ae9a')
   }
   for(const y of [-h,h-3])box(g,x-2,y,4,3,edge)
  }
  g.restore()
  for(const [n,c] of [[6,'#231620'],[4,'#745756'],[2,edge]]){
   g.beginPath();g.ellipse(0,-1,156,ry+1,0,0,tau);g.lineWidth=n;g.strokeStyle=c;g.stroke()
  }
 }
 function layer(small){
  const c=document.createElement('canvas')
  c.width=420;c.height=small?336:265
  const g=c.getContext('2d')
  g.translate(210,small?81:126)
  return g
 }
 // The oak grips sit between brass collars. The split wire rings hook
 // under the rolled lip so the grate can still lift out from the back.
 function fittings(g,ry,small){
  const {line,box,dot}=SceneRaster.pens(g)
  const colors=['#5d2722','#ce7135','#ffe3a0','#fff6c5','#eba354','#874427','#5e3027','#d28043']
  const width=[2,3,2,2,5,3,4,2]
  const half=54*ry/155
  for(const side of [-1,1]){
   const x=side*194
   for(const y of [11-half,7+half]){
    box(x-12,y-1,24,9,'#351926')
    let at=x-11
    for(let i=0;i<8;i++){
     box(at,y,width[i],5,colors[i])
     box(at,y+5,width[i],1,'#8c482d')
     at+=width[i]
    }
    dot(x-10,y,'#ffcf77',18)
    dot(x-4,y+3,'#fffccc',5)
   }
   for(let j=-1;j<=1;j++){
    const y=12+j*4
    dot(x-10,y,'#753019',20)
    dot(x-9,y+1,'#ffdd81ab',15)
   }
   const a=side*124,b=ry*.604
   for(const dy of [0,2]){
    line(a,b-4+dy,a+side*11,b+4+dy,'#261727',6)
    line(a,b-4+dy,a+side*11,b+4+dy,'#96746b',4)
    line(a,b-5+dy,a+side*11,b+3+dy,'#ffdb92',2)
   }
   pin(g,a,b-4,3)
   pin(g,a+side*11,b+4,3)
  }
  for(let i=-11;i<=11;i++){
   const x=i*13,h=sqrt(1-(x/155)**2)*ry
   for(const k of [-1,1]){
    const y=k*round(h-5)
    box(x-2,y-2,5,5,'#372632')
    box(x-2,y-2,4,3,'#b9835d')
    dot(x-2,y-2,'#ffe4a1',3)
   }
  }
  if(!small){
   line(-114,120,114,120,'#271828',7)
   line(-114,119,114,119,'#675058',5)
   line(-114,118,114,118,'#cf9767',2)
   line(-101,118,-19,118,'#ffdc91')
   for(const x of [-114,114])pin(g,x,119,4)
  }
 }
 function reflection(g,ry,t,heat){
  // Hot light catches the underside of each bar between the two ties.
  for(let i=-9;i<=9;i++){
   const x=13*i,k=sin(3.16*t+i*54.8)
   g.globalAlpha=heat*(.6-.3*abs(i/10))*(.81+.19*k)
   box(g,x+2,-ry*.44,1,round(.78*ry),'#ff8227')
   box(g,x+1,ry*.54-2,2,3,'#ffbd4d')
   box(g,x-2,-ry*.33+k*4,1,8,'#ffe391')
  }
 }
 function build(small,night,refined){
  const ry=small?49:82,b=layer(small),f=layer(small),h=layer(small)
  body(b,small,ry);bed(b,ry,false);grate(f,ry,small);bed(h,ry,true)
  if(refined)fittings(f,ry,small)
  if(night)for(const c of [b,f]){
   c.globalCompositeOperation='source-atop'
   box(c,-210,small?-81:-126,420,336,small?'#0c193ec2':'#0c193e72')
  }
  for(const k of [-1,1])for(let j=0;j<4;j++){
   const x=36+j*10,y=(small?104:97)-(small?.0027:.00175)*x*x
   box(h,k*x-1,y,2,small?8:3,'#ff8324')
   halo(h,x*k,y+2,9,6,'#ff4f152e')
  }
  // Store an exact 140-pixel-wide impression for the beach. Resampling
  // these narrow bars during a camera pan would make them shimmer.
  function imprint(c){
   if(!small)return c.canvas
   const el=document.createElement('canvas')
   el.width=140;el.height=112
   const ctx=el.getContext('2d')
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(c.canvas,0,0,140,112)
   return el
  }
  return {base:imprint(b),fire:imprint(h),grid:imprint(f),ry}
 }
 function paint(g,small,night,t,heat,lit,refined){
  const id=Number(small)+2*Number(night)+4*Number(refined)
  if(!plates.has(id))plates.set(id,build(small,night,refined))
  const {base,fire,grid,ry}=plates.get(id)
  const a=g.globalAlpha
  const height=small?-81:-126
  const fullH=small?336:265
  g.drawImage(base,-210,height,420,fullH)
  if(lit){
   const pulse=.045*sin(t*4.1)+.026*sin(t*9.5)
   g.globalAlpha=a*Math.min(1,.27+heat*.79+pulse)
   g.drawImage(fire,-210,height,420,fullH)
   for(let i=0;i<6;i++){
    const x=i*44-110,y=ry*.42*sin(i*4)
    g.globalAlpha=a*(.10+.9*heat)*(.58+.42*sin(t*(2+i*.18)+2*i))
    halo(g,x,y,51,ry*.65,'#ff9226c0')
   }
   // The fire stays put as the catch moves. Dim the outer coals and
   // keep the glowing centre legible through the bars.
   if(!small){
    g.globalAlpha=a
    g.save();g.scale(1,ry/155)
    const edge=g.createRadialGradient(0,0,38,0,0,155)
    edge.addColorStop(0,'#28112300');edge.addColorStop(.65,'#2011244d');edge.addColorStop(1,'#1a122594')
    oval(g,0,0,155,155,edge)
    halo(g,0,0,91,91,'#ff842d69')
    g.restore()
   }
   g.globalAlpha=a
  }
  g.drawImage(grid,-210,height,420,fullH)
  if(!lit)return
  if(refined&&!small)reflection(g,ry,t,heat)
  g.globalAlpha=a*(.1+.9*heat)
  halo(g,0,0,164,ry*1.3,'#ff530e55')
  if(night)halo(g,0,53,155,79,'#ff510434')
  for(let i=0;i<8;i++){
   const u=(t*(.43+random(i)*.47)+random(i+1))%1
   if(u>.71||heat<random(i+71)*.8)continue
   const x=(random(i+77)-.5)*247+sin(i+u*6)*6
   const y=ry*(i%3-1)*.38-u*(small?78:110)
   g.globalAlpha=a*(1-u*1.35)
   box(g,x,y,small?4:1,small?5:2,i%2?'#fff285':'#ff9d23')
  }
 }
 function closeup(g,t,heat,lit,refined=false,night=false){
  g.save();g.imageSmoothingEnabled=false
  paint(g,false,night,t,heat,lit,refined)
  g.restore()
 }
 function world(g,x,y,t,night,lit,refined=false){
  g.save();g.translate(x,y)
  halo(g,0,-6,49,13,night?'#080d28ba':'#331126ba')
  if(!night){
   oval(g,12,-1,36,8,'#3a1c3545')
   halo(g,23,1,38,10,'#3e153645')
  }
  for(const k of [-1,1]){
   halo(g,k*33,0,9,2.5,night?'#080d22e9':'#1e1020e9')
   halo(g,k*25,-13,7,2,night?'#080d22d2':'#1e1020d2')
  }
  if(lit&&night)halo(g,0,-8,82,43,'#ff7a284c')
  g.translate(0,-61)
  g.scale(.25,.25)
  g.imageSmoothingEnabled=false
  paint(g,true,night,t,.72,lit,refined)
  g.restore()
 }
 return {world,closeup}
})()
