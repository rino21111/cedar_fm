/* Registration on the 1254px enamel oven is shared by the patio, photos
   and baking view. The fire sits along the left wall of the stone. */
window.Hearth=(()=>{
 'use strict'
 const pictures=new Map()
 const side=156,base=309
 function plate(size,night){
  const id=size+(night?'n':'d')
  if(pictures.has(id))return pictures.get(id)
  const img=Scene.art('oven')
  if(!img)return null
  const tile=SceneRaster.prepare(img,size,size,null,true)
  const c=tile.getContext('2d')
  c.save();c.scale(size/1254,size/1254)
  c.globalCompositeOperation='source-atop'
  const shade=c.createRadialGradient(498,555,0,498,555,658)
  shade.addColorStop(0,'#190d2300')
  shade.addColorStop(.24,night?'#37172115':'#2e10200a')
  shade.addColorStop(.58,night?'#17132c91':'#22122b13')
  shade.addColorStop(1,night?'#0d1030b9':'#24163142')
  c.fillStyle=shade;c.fillRect(0,0,1254,1254)
  c.restore();pictures.set(id,tile)
  return tile
 }
 function glow(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function flame(c,t,close){
  c.save()
  const flicker=.71+.14*Math.cos(t*14)+.14*Math.sin(t*23)
  c.globalCompositeOperation='screen'
  c.globalAlpha=flicker
  glow(c,475,523,219,159,'#ff5d12ad')
  glow(c,474,589,180,46,'#ff911086')
  if(close){
   for(let j=0;j<8;j++){
    const x=410+j*18,f=t*6+j*38
    const y=530-12*Math.cos(f*.7),h=(74+Math.sin(f)*24)*(1-Math.abs(j-4)*.092)
    c.fillStyle=j%2?'#ff9d1980':'#ff62029a'
    c.beginPath();c.moveTo(x-17,y)
    c.quadraticCurveTo(x+13*Math.cos(f),y-h*.44,x+11*Math.sin(f),y-h)
    c.bezierCurveTo(x-5,y-h*.57,x+28,y-28,x+11,y+3);c.fill()
   }
   for(let j=0;j<23;j++){
    const u=(t*(.46+.03*(j%7))+j*.38)%1
    c.globalAlpha=(1-u)*.9
    c.fillStyle='#ffb538'
    c.fillRect(465+j*6+u*28+6*Math.sin(j+u*7),543-u*113,1+j%3,2+j%4)
   }
  }
  c.restore()
 }
 // The oven painting includes a lit fire. Rebuild the unlit bed from
 // the masonry on its right, preserving the artist's brick courses and
 // the highlights on the iron and lip of the stone. Do this once per
 // lighting plate, never by reading pixels during the animation loop.
 const {sin,cos,PI,max,min,round,floor,abs}=Math
 const cold=new Map(),dials=new Map(),tau=PI*2
 const clamp=x=>max(0,min(1,x))
 const surface=(w,h=w)=>{
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  return tile.getContext('2d')
 }
 function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 }
 function rect(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function disk(g,x,y,r,color,v=r){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,v,0,0,tau);g.fill()
 }
 function band(g,x,y,w,h,...inks){
  const paint=g.createLinearGradient(x,y,x+w,y+h)
  inks.forEach((ink,j)=>paint.addColorStop(j/(inks.length-1),ink))
  return paint
 }
 function arch(g){
  g.beginPath()
  g.moveTo(370,632);g.lineTo(370,573)
  g.bezierCurveTo(370,471,477,414,604,414)
  g.lineTo(646,414)
  g.bezierCurveTo(778,414,879,473,879,573)
  g.lineTo(879,632)
  g.closePath()
 }
 function bed(g){
  const rand=random(793)
  // Sifted ash gathers along the left-hand rake marks. Leave room for
  // the peel in the middle and keep the foreground lip entirely clear.
  glow(g,435,575,101,18,'#160d1ba6')
  for(let i=0;i<624;i++){
   const x=363+rand()*193
   const y=580-.118*(x-366)+(rand()-.5)*(28-abs(425-x)*.16)
   rect(g,x,y,1+rand()*6,1+rand()*2,['#a28d7b55','#25172298','#281a25bb','#63474d96','#d5b6944b'][i%5])
  }
  for(let i=0;i<35;i++){
   const x=378+rand()*154,y=577-.112*(x-366)+(rand()-.5)*14
   rect(g,x-2,y,8,3,'#1f131a');rect(g,x,y-1,5,3,'#3d2b30')
   if(i%2)rect(g,x,y-1,4,1,'#8e776599')
  }
 }
 // Follow the two curves of the casting up from the slab. The narrow
 // copper bead and the dark channel behind it are continuous at the top.
 function surround(g,night){
  const {box,line,dot,oval,noise}=SceneRaster.pens(g)
  const sh=SceneRaster.shape(g)(0,0)
  g.save()
  if(night)g.globalAlpha=.62
  for(const side of [-1,1]){
   const left=side<0
   const base=left?370:879,top=left?604:646,control=left?477:778
   for(const [offset,w,c] of [[6,6,'#211623'],[7,3,'#73332b'],[9,2,'#b86433'],[10,1,'#eba554'],[31,2,'#2d1e27'],[33,1,'#8a5c4b']]){
    const dx=side*offset
    box(base+dx-floor(w/2),573,w,58,c)
    box(left?top:625,414-offset-floor(w/2),22,w,c)
    for(let i=0;i<=396;i++){
     const u=i/396,v=1-u
     const x=(base+dx)*v*v*(1+2*u)+3*(control+dx*.47)*v*u*u+top*u*u*u
     const y=573*v*v*v+3*(left?471:473)*u*v*v-1.5*offset*u*v*v+(414-offset)*u*u*(1+2*v)
     box(x-floor(w/2),y-floor(w/2),w,w,c)
     if(offset===10&&((i>72&&i<98)||(i>111&&i<119)||(i>258&&i<346)))dot(x,y,left?'#ffca75':'#db8540',2)
    }
   }
  }
  // Cast ridges between the hot bead and cold iron. The slots in the
  // brass shoulder bolts alternate the way they do on the little grill.
  for(const [x,y,dx,dy] of [[349,583,0,1],[370,510,1,2],[449,423,5,3],[514,397,7,2],[733,397,7,-2],[801,423,5,-3],[879,510,1,-2],[900,583,0,-1]]){
   for(let i=-2;i<=2;i++){
    const length=i===0?8:abs(i)===1?6:3
    const norm=Math.hypot(dx,dy),u=dx/norm,v=dy/norm,a=x+i*u*5,b=y+i*v*5
    line(a-v*length,b+u*length,a+v*length,b-u*length,'#281c2792',2)
    line(a-v*length-1,b+u*length-1,a+v*length-1,b-u*length-1,'#b07856ae')
   }
  }
  for(const [x,y,k] of [[342,622,-1],[410,447,1],[629,392,-1],[841,447,1],[909,622,-1]]){
   oval(x-1,y+3,13,12,'#1c111abe')
   oval(x,y,12,12,'#97624a');oval(x,y-1,12,12,'#281925')
   oval(x,y-1,10,10,'#733922');oval(x,y-2,10,9,'#d58032')
   oval(x,y-4,9,7,'#ffc25d')
   dot(x-4,y-9,'#ffe9a5',9);box(x-5,y-7,3,3,'#fff8bf')
   line(x-6,y-3*k+1,x+5,y+3*k+1,'#ffe5a2',2)
   line(x-6,y-3*k-1,x+5,y+3*k-1,'#5d291d',2)
  }
  // A chipped firebrick nose. The deep scratches run *into* the oven
  // from the launch edge. Leave the flour-test area in the middle clear.
  box(369,658,515,6,'#612b2e88');dot(369,658,'#d67845',515)
  for(const x of [508,737]){
   sh('#5f2d2caa',x-2,664,x-2,636,x+3,629,x+4,630,x+1,636,x+1,664)
   line(x+1,638,x+1,655,'#ffac72')
   dot(x-1,634,'#6a3023',4)
  }
  for(let i=0;i<56;i++){
   const x=372+noise(i)*503
   dot(x,634+noise(i*8)*3,'#ffe5a396',1+i%5)
   if(i%4===0){
    const y=637+noise(i*29)*2
    dot(x,y,'#7f3531a2',i%8+1)
    line(x+1,y-2,x+1+(625-x)*.033,627-noise(i+87)*14,'#71222a43')
   }
  }
  for(const [x,w,h] of [[395,9,3],[438,3,4],[528,17,4],[536,5,7],[566,4,2],[698,5,4],[778,13,2],[862,4,3]]){
   sh('#873e2d',x,637,x+2,636,x+w,636,x+w*.8,638,x+w*.4,637+h)
   line(x,637,x+w*.4,637+h,'#ffb06f')
   dot(x+w*.4,637+h,'#ffc57d',1+w*.15)
  }
  g.restore()
 }
 function glints(g,t,fire){
  const f=clamp(fire.flame),hot=clamp((fire.stone-20)/500)
  if(!f&&!hot)return
  g.save()
  g.globalAlpha=min(.91,f*(.65+.09*sin(t*9)+.08*cos(t*13))+.25*hot)
  for(const [y,w,c] of [[634,2,'#ffe494'],[638,1,'#ff9440'],[663,2,'#e14719'],[714,2,'#ffc566']]){
   rect(g,380,y,120+70*sin(y+t*.6),w,c)
   rect(g,600,y,16+28*hot,w,c)
  }
  rect(g,364,531,1,90,'#ff9d32')
  rect(g,359,550,2,46,'#ffd475')
  for(let i=0;i<4;i++){
   const u=(t*.38+i*.67)%1
   rect(g,366+round(u*3),582-round(u*39),1,6,'#ffab4a')
  }
  g.restore()
 }
 function kiln(night,small,refined){
  const key=(night?'n':'d')+(small?'s':'l')+(refined?'r':'')
  if(cold.has(key))return cold.get(key)
  const painted=plate(1254,night)
  if(!painted)return
  if(small){
   const size=round(side*SceneRaster.scale)
   const tile=SceneRaster.prepare(kiln(night,false,refined),size,size,null,true)
   cold.set(key,tile)
   return tile
  }
  const g=surface(1254)
  g.drawImage(painted,0,0)
  g.save()
  g.beginPath()
  g.moveTo(626,407);g.lineTo(626,635);g.lineTo(356,635);g.lineTo(356,557)
  g.bezierCurveTo(361,460,470,402,626,407);g.closePath();g.clip()
  g.translate(1252,0);g.scale(-1,1);g.drawImage(painted,0,0)
  g.restore()
  // Amber reflections in the original stone should vanish with the
  // flame. Rebalance just its interior to charcoal and clay, retaining
  // mortar shadows and small flecks in the slab.
  g.save();arch(g);g.clip()
  const slab=surface(520,231)
  slab.drawImage(g.canvas,-365,-407)
  try{
   const image=slab.getImageData(0,0,520,231),a=image.data
   for(let y=0;y<231;y++){
    for(let x=0;x<520;x++){
     const k=(y*520+x)*4,r=a[k],v=a[k+1],b=a[k+2]
     const u=(x-260)/252
     const floorY=145+u*u*(28+u*u*23)
     const floorLight=clamp((y-floorY+2)/8)
     const mid=clamp(1-u*u)
     const ambient=(.71+mid*.21)*(.63+.37*clamp((y-5)/135))*(night?.7:1)
     const l=(.43*r+.42*v+.15*b)*ambient
     a[k]=12+l*(1.23-floorLight*.19)
     a[k+1]=10+l*(.75+floorLight*.139)
     a[k+2]=16+l*(.70+floorLight*.08)+(night?9:0)
    }
   }
   slab.putImageData(image,0,0)
   // Stagger the joint nearest the middle. The oven was laid with
   // an alternating bond, not two matching slivers at the keystone.
   g.drawImage(slab.canvas,365,407)
   g.drawImage(slab.canvas,219,117,31,27,621,524,29,27)
  }catch(e){
   // Raw file previews may disallow pixel reads. The mirrored image
   // still has no fire, so a cool glaze is sufficient in that case.
   if(e.name!=='SecurityError')throw e
   rect(g,365,407,520,231,night?'#151222b0':'#1c1b287c')
  }
  bed(g)
  g.restore()
  // Fill the old static dial with nearby enamel. The real instrument
  // sits on this mount in portrait and on the right flange in landscape.
  g.save()
  g.beginPath();g.ellipse(627,315,61,55,0,0,tau);g.clip()
  g.drawImage(painted,450,258,121,111,566,259,122,111)
  g.restore()
  if(refined)surround(g,night)
  cold.set(key,g.canvas)
  return g.canvas
 }
 const logs=new Map()
 function split(g,j,x,y,angle,char){
  let cut=logs.get(j)
  if(!cut){
   const c=surface(135,48),rand=random(101+j*983)
   const length=[100,97,101,82][j],r=[12,14,12,11][j]
   c.translate(14,24)
   disk(c,length/2-3,5,length*.6,'#1e111a70',r)
   disk(c,0,0,8,'#221620',r)
   rect(c,0,-r,length,r*2,'#28171a')
   rect(c,-2,-r+1,length,r*2-2,band(c,0,-r,0,r*2,'#e69346','#9f5628','#602c20','#49211e','#27151d'))
   rect(c,0,-r+5,length,3,'#7f331c')
   for(let k=0;k<148;k++){
    const u=rand()*(length-8),v=rand()*r*1.9-r*.95
    rect(c,u,v,2+rand()*9,rand()*1.7+.5,k%3?'#28131854':v<0?'#ffb54a5c':'#aa5d2f42')
   }
   for(let i=0;i<6;i++){
    const a=4+rand()*(length-8),b=rand()*3
    for(let k=0;k<b+3;k++)rect(c,a+k-3,-r+3+k*2,1+k%2,2,'#28151b')
   }
   const end=length-2
   disk(c,end,0,10,'#34191a',r+1)
   disk(c,end,-1,8.5,'#c87536',r-1)
   for(let n=3;n>=1;n--){
    disk(c,end-1,-1,n*2.5,'#884221',n*3)
    disk(c,end-2,-2,n*2.3-.5,n===1?'#954724':'#eb9b49',n*2.7)
   }
   rect(c,end-4,-r+3,1,6,'#5f2e21');rect(c,end-3,-r+7,2,5,'#613020')
   rect(c,end-2,-r+1,4,2,'#ffc470')
   cut=c.canvas;logs.set(j,cut)
  }
  g.save();g.translate(round(x),round(y));g.rotate(angle)
  g.drawImage(cut,-14,-24)
  g.globalAlpha=.23+char*.46
  rect(g,0,-10,86,20,band(g,0,-10,0,20,'#32111a66','#2c0f0b','#23141b'))
  if(j===1||j===2){
   disk(g,96,-.5,8,'#462026',10)
   g.globalAlpha=char*.88
   for(let k=0;k<10;k++){
    rect(g,4+k*9,-10+sin(k*2)*3,6,1.4,k%3?'#ff7516':'#ffbb27')
    rect(g,2+k*9,-8+sin(k*2)*3,2.2,4,'#4f1c0a')
   }
  }
  g.restore()
 }
 // The first match takes under a loose crib of dry splints. Cache it
 // at the fire's pixel pitch so a cold stove costs one small blit.
 let dryStack
 function layFire(c,opacity){
  if(!dryStack){
   const g=surface(100,64),rand=random(7283)
   g.scale(.5,.5);g.translate(-360,-468)
   arch(g);g.clip()
   disk(g,438,568,99,'#21131bb7',12)
   glow(g,441,575,111,16,'#150d17cc')
   split(g,0,424,542,.06,0)
   split(g,3,451,529,.19,0)
   split(g,1,392,526,.32,0)
   split(g,2,371,569,-.28,0)
   function stick(x,y,l,a,w,pale){
    g.save();g.translate(x,y);g.rotate(a)
    rect(g,-2,-2,l+4,w+5,'#291219')
    rect(g,0,0,l,w,pale?'#b5622e':'#73331e')
    rect(g,0,0,l,w*.47,pale?'#e9a252':'#bd7135')
    rect(g,2,0,l*.61,2,pale?'#ffd382':'#f6b05f')
    for(let k=0;k<9;k++){
     rect(g,rand()*(l-10),rand()*w,rand()*7+2,1,k%2?'#6d321997':'#ffe49487')
    }
    rect(g,l-5,0,6,w,'#753519')
    rect(g,l-4,0,6,w-2,pale?'#ffe09e':'#efa650')
    rect(g,l-3,w*.5,2,w*.4,'#b86d31')
    g.restore()
   }
   stick(426,503,99,.29,10,false)
   stick(415,525,81,-.41,9,true)
   stick(445,499,86,.48,8,true)
   stick(426,536,84,-.36,7,false)
   stick(408,514,87,.21,8,true)
   stick(463,541,67,-.34,7,true)
   // Thin curled shavings between the lower billets.
   for(let i=0;i<35;i++){
    const x=411+rand()*41,y=551+rand()*19
    rect(g,x,y,rand()*7+2,2,i%2?'#e0984b':'#a6512b')
    if(i%3===1)rect(g,x,y-3,2,4,'#f4ba6b')
   }
   dryStack=g.canvas
  }
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=opacity
  c.drawImage(dryStack,360,468,200,128);c.restore()
 }
 // Use a local pixel grid for the moving fire, close to the size of the
 // baked-in brick flecks. Vary each tongue independently in height,
 // width, curl and cooling. Embers persist when the last log runs out.
 const stove=surface(276,135)
 // Render a small field of heat instead of overlapping translucent
 // shapes. Adjacent tongues merge at the base but peel away in separate
 // curls. The eddies travel up the column at different speeds.
 const tongues=surface(117,82),ink=tongues.createImageData(117,82)
 const energy=new Float32Array(117*82)
 const colors=[
  [160,30,2,0],[191,43,2,82],[217,53,2,139],[239,69,4,189],
  [251,87,2,232],[255,112,3,250],[255,142,8,255],[255,170,21,255],
  [255,191,23,255],[255,211,36,255],[255,227,83,255],[255,247,130,255],
  [255,255,183,255],[255,255,224,255]]
 function burn(g,t,fire){
  const lift=fire**.67
  energy.fill(0)
  for(let i=0;i<13;i++){
   const a=2.3*t+i*14.17,b=3.7*t+i*31.77
   const root=11+i*6.4+sin(a)*2
   const height=6+lift*(.95-.067*abs(i-6))*(54+16*sin(i*907)+12*sin(a)+9*cos(b)+4*sin(a*5))
   const power=(.93+.25*cos(i*8.31))*(.55+.45*lift)
   const radius=(4.2+i%3*2.8+sin(b))*(.44+.56*lift)
   for(let y=0;y<height;y++){
    const q=y/height,r=1-q
    const w=radius*(r**.56)*(.93+.24*sin(18*q-b)+.08*cos(23*q-3*a))+.56
    const center=root+q*(9+5*cos(q*7-a)+3.7*sin(q*13-b)+1.5*sin(q*17-a*3))
    const heat=(.49+.51*r**.8)*power
    const line=(80-y-floor((i+1)*.44))*117
    if(line<0)break
    for(let j=floor(center-w);j<=center+w;j++){
     const x=abs(j-center)/w
     if(j<0||j>116||x>=1)continue
     const count=heat*(1-x**1.4),idx=line+j
     energy[idx]=max(count,energy[idx])+.12*min(count,energy[idx])
    }
   }
  }
  const data=ink.data
  for(let i=0;i<energy.length;i++){
   const k=4*i,v=energy[i]
   if(v<.04){data[k+3]=0;continue}
   const index=min(13,round(v*11+((i*271%61)/61-.5)*1.3))
   const color=colors[index]
   data[k]=color[0];data[k+1]=color[1];data[k+2]=color[2];data[k+3]=color[3]
  }
  tongues.putImageData(ink,0,0)
  g.drawImage(tongues.canvas,366,398,234,164)
 }
 function fireBed(g,t,flame,fuel,heat){
  const f=flame,kindling=max(f,fuel),coal=max(f,heat*heat*.88)
  let i
  const ember=(front)=>{
   if(coal<.02)return
   const n=front?97:201
   for(i=0;i<n;i++){
    const x=366+i*71%162,y=(front?575:564)-(x-390)*.098+sin(i*79)*(front?6:10)
    const k=.51+.4*sin(t*(1+i%5*.33)+i*4.37)
    g.globalAlpha=clamp(coal*(k+.38))
    rect(g,x,y,2+i%8,2+i%3,i%3?'#fd420a':'#d82400')
    if((i*23%17)/17<coal*k)rect(g,x-1,y-1,1+i%4,2,i%4?'#ffa926':'#ffe381')
   }
   g.globalAlpha=1
  }
  ember(false)
  if(kindling>.025){
   const coalChar=clamp(1-fuel+.12)
   split(g,0,424,542,.06,coalChar)
   if(kindling>.36)split(g,3,451,529,.19,coalChar)
  }
  if(f>.015)burn(g,t,f)
  if(kindling>.025){
   split(g,1,392,526,.32,clamp(1.12-fuel*.62))
   if(kindling>.62)split(g,2,371,569,-.28,clamp(1.12-fuel*.62))
  }
  ember(true)
  if(f>.025){
   for(i=0;i<31;i++){
    const u=(t*(.41+.035*(i%6))+i*.327)%1
    const x=391+i*37%147+u*43+u*sin(i*3+u*11)*8
    const y=565-u*(125+i%6*6)
    g.globalAlpha=f*(1-u*.86)
    rect(g,x,y,1+i%3,2+i%4,i%2?'#ff6b09':'#fff382')
   }
   g.globalAlpha=1
  }
 }
 function smoke(g,t,amount,x,y,reach,wind){
  if(amount<.025)return
  g.save()
  for(let j=0;j<3;j++){
   for(let i=0;i<10;i++){
    const v=(i*.1+t*(.21+.034*j)+j*.371)%1
    const u=x+j*11+v*wind+sin(8*v-t*2+j)*v*16
    const z=y-v*reach
    g.globalAlpha=.11*amount*sin(v*PI)
    disk(g,round(u),round(z),6+v*17,'#d9d0c7',8+v*14)
   }
  }
  g.restore()
 }
 function firelight(c,t,fire,small=false){
  const f=clamp(fire.flame),fuel=clamp(fire.fuel),heat=clamp((fire.stone-20)/500)
  if(!f&&!fuel&&fire.stone<=22){
   layFire(c,1)
   return
  }
  if(fuel&&f<.4&&fire.stone<55)layFire(c,(1-f/.4)*clamp((55-fire.stone)/18))
  const pulse=.88+.062*cos(t*15)+.045*sin(t*21)+.039*sin(3*t)
  const intensity=clamp(f**.7*pulse+.25*heat)
  const embers=clamp(f**.86*pulse+.32*heat**2)
  c.save()
  arch(c);c.clip()
  // As the stone takes heat its gray face reflects deeper reds,
  // especially right beside the fire, without losing the tool marks.
  c.globalCompositeOperation='multiply'
  c.globalAlpha=clamp(.71*heat+.43*intensity)
  rect(c,368,412,514,226,band(c,367,550,513,0,'#ff682f','#fc805a','#f08459','#fbbea6'))
  c.globalCompositeOperation='screen'
  c.globalAlpha=clamp(.39*heat+.44*intensity)
  glow(c,536,564,473,190,'#ed3502bd')
  glow(c,651,638,542,130,'#ef570cab')
  c.globalAlpha=intensity
  glow(c,450,503,278,184,'#fa4704cc')
  glow(c,459,579,139,24,'#ff6909db')
  c.globalAlpha=embers
  glow(c,470,569,73,114,'#ff9813ba')
  c.globalCompositeOperation='source-over'
  c.globalAlpha=1
  // The artist's short tool marks on the slab catch the light individually.
  for(let i=0;i<58;i++){
   c.globalAlpha=(.08+.12*sin(i*51)**2)*intensity
   rect(c,449+i*89%66,571+i,8+i*29%39,1.2,'#ffdc6b')
  }
  c.restore()
  const g=stove
  g.clearRect(0,0,276,135)
  g.save();g.scale(.5,.5);g.translate(-352,-398)
  arch(g);g.clip()
  smoke(g,t,clamp((.2*heat+fuel*.83)*(1-f*.75)+.07*f),430,543,147,62)
  fireBed(g,t,f,fuel,heat)
  g.restore()
  c.save();c.imageSmoothingEnabled=false
  c.drawImage(g.canvas,352,398,552,270)
  c.globalCompositeOperation='screen'
  c.globalAlpha=embers*.83
  glow(c,443,547,135,76,'#ff4104ac')
  glow(c,490,509,100,103,'#ff720a93')
  glow(c,369,549,84,143,'#ee521b66')
  c.globalAlpha=clamp(.44*heat+.4*intensity)
  glow(c,544,638,512,38,'#fd9342aa')
  if(!small)glow(c,546,396,251,49,'#ff67224b')
  c.restore()
  // In portrait and from the deck the chimney actually clears the frame.
  const plume=clamp((.34+.53*fuel)*f**.45+heat**3*.21)
  smoke(c,t,plume,655,97,183,104)
  smoke(c,t+.32,plume*.61,593,91,226,154)
 }
 // Enamel bimetal thermometer. The scale is fired into the faceplate.
 // Only the hand and the changing reflection from the mouth move.
 const digits={
  '0':['111','101','101','101','101','111'],
  '1':['010','110','010','010','010','111'],
  '2':['111','001','001','111','100','111'],
  '3':['111','001','011','001','001','111'],
  '4':['101','101','101','111','001','001'],
  '5':['111','100','111','001','001','111'],
  '°':['111','101','111','000','000','000'],
  C:['111','100','100','100','100','111']
 }
 function stamp(g,label,x,y,ink){
  const str=String(label),left=round(x-(str.length*8-2)/2),top=round(y-6)
  for(let j=0;j<str.length;j++){
   const letter=digits[str[j]]
   for(let i=0;i<6;i++)for(let k=0;k<3;k++){
    if(letter[i][k]==='1')rect(g,left+j*8+k*2,top+i*2,2,2,ink)
   }
  }
 }
 const dialAngle=n=>PI*(.75+1.5*n/550)
 function bezel(night,refined){
  const id=(night?2:0)+(refined?1:0)
  if(dials.has(id))return dials.get(id)
  const g=surface(172),rand=random(1246),ink='#301e21'
  g.translate(86,86)
  disk(g,-4,7,69,'#220f154f')
  disk(g,-2,5,68,'#321017ba')
  disk(g,0,1,67,'#2a1419')
  disk(g,0,0,65,band(g,-48,-47,94,102,'#ffc362','#ffdd8a','#bc6428','#4c1920','#7c3922'))
  disk(g,0,0,63,band(g,0,-66,10,135,'#ec922c','#89361d','#be6224','#eead4c','#56251a'))
  disk(g,0,0,60,band(g,10,-59,-12,116,'#50251c','#411d1a','#a14b19','#ffcf69'))
  disk(g,0,0,58,'#381b1a')
  disk(g,0,0,56,band(g,-29,-56,51,96,'#c0804b','#edbc82','#ffe7b5','#ffedc6','#edc796'))
  for(let i=0;i<275;i++){
   const a=i*7.84,r=rand()*54
   rect(g,r*cos(a),r*sin(a),1+(i%2),1,i%3?'#86502a15':'#ffe89a66')
  }
  if(refined){
   // The launch mark starts where the pale-base warning ends.
   for(const [a,b,color] of [[0,360,'#b87b4b'],[365,425,'#3f856c'],[430,455,'#dc772b'],[460,550,'#ba3521']]){
    g.beginPath();g.arc(0,0,53,dialAngle(a),dialAngle(b))
    g.strokeStyle=color;g.lineWidth=4;g.stroke()
   }
  }
  for(let v=0;v<=550;v+=25){
   const a=dialAngle(v),dx=cos(a),dy=sin(a)
   const major=!(v%100)
   g.strokeStyle=ink;g.lineWidth=major?2.6:1.35;g.beginPath()
   const r=major?48:v%50?51:49
   g.moveTo(dx*r,dy*r);g.lineTo(dx*53,dy*53);g.stroke()
   if(major)stamp(g,v,dx*33,dy*33,ink)
  }
  stamp(g,'°C',0,32,'#683524')
  for(const s of [-1,1]){
   disk(g,17*s,35,2.6,'#c5884c')
   disk(g,17*s,34,2.3,'#573523')
   rect(g,17*s-1,33,2,1,'#ffe3a6')
  }
  // Narrow specular chips from daylight along the top of the brass lip.
  for(const [a,b,w,col] of [[-1.34,-.55,3.2,'#fff0ab'],[-1.54,-1.38,2,'#f8cd85'],[-2.44,-2.15,2,'#fcab4f'],[.65,.96,2,'#f8b746']]){
   g.beginPath();g.arc(0,0,63,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()
  }
  if(night)disk(g,0,0,67,'#291a3d38')
  dials.set(id,g.canvas)
  return g.canvas
 }
 function gauge(c,night,fire,small,refined){
  // The wide camera looks below the chimney, so mount the probe on
  // the rivet at the right shoulder. Use the top mount for a full view.
  const m=c.getTransform(),wide=!small&&-m.f/m.d>246
  const x=wide?866:628,y=wide?432:312
  c.save();c.translate(x,y)
  if(small)c.scale(.84,.84)
  c.imageSmoothingEnabled=false
  c.drawImage(bezel(night,refined),-86,-86)
  c.save()
  c.rotate(dialAngle(fire.stone))
  c.fillStyle='#1b071a42'
  c.beginPath();c.moveTo(-12,-2);c.lineTo(32,1);c.lineTo(-12,6);c.closePath();c.fill()
  c.fillStyle='#5d1519'
  c.beginPath();c.moveTo(-13,-4);c.lineTo(29,0);c.lineTo(-13,4);c.closePath();c.fill()
  c.fillStyle='#c43517'
  c.beginPath();c.moveTo(-10,-2.5);c.lineTo(25,0);c.lineTo(-10,2);c.closePath();c.fill()
  c.fillStyle='#ab2710'
  c.beginPath();c.moveTo(43,-3.5);c.lineTo(55,0);c.lineTo(43,3.5);c.closePath();c.fill()
  c.globalAlpha=.5;rect(c,23,-.5,21,1,'#a72c13');c.globalAlpha=1
  c.restore()
  disk(c,0,0,7,'#3c2120')
  disk(c,0,0,5,'#ad5b24');disk(c,0,-1,3,'#f4a13d')
  rect(c,-2,-3,3,2,'#fff4c3')
  c.globalCompositeOperation='screen'
  c.globalAlpha=clamp(fire.flame*.78)
  glow(c,-32,49,43,28,'#ff711273')
  c.restore()
 }
 // `late` brings the night's oven in over the day's as the evening goes.
function paint(c,t,night,fire,still,refined=false,late=0){
  const image=kiln(night,false,refined)
  if(!image)return
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(image,0,0)
  if(late>.01&&!night){c.globalAlpha=late;c.drawImage(kiln(true,false,refined),0,0);c.globalAlpha=1}
  firelight(c,still?1:t,fire)
  if(refined)glints(c,still?1:t,fire)
  gauge(c,night,fire,false,refined)
  c.restore()
 }
 // There are only 19 visible pixels across the porch thermometer.
 // Resolve the tick marks once at that scale, then animate the needle.
 const porchDials=new Map()
 let splitWood
 function porchGauge(c,fire,night,refined){
  const id=(night?2:0)+(refined?1:0)
  if(!porchDials.has(id)){
   const tile=SceneRaster.prepare(bezel(night,refined),24,24,null,true)
   porchDials.set(id,tile)
  }
  const angle=dialAngle(fire.stone)
  c.save()
  c.imageSmoothingEnabled=false
  c.translate(78,39)
  c.drawImage(porchDials.get(id),-9,-9,18,18)
  c.strokeStyle='#76191b';c.lineWidth=1.1;c.beginPath()
  c.moveTo(0,0);c.lineTo(cos(angle)*4.55,sin(angle)*4.55);c.stroke()
  disk(c,0,0,.96,'#41201c');rect(c,-.5,-.7,.75,.75,'#ffe892')
  c.restore()
 }
 function dryWood(c,night){
  if(!splitWood){
   const tray=surface(100,64)
   tray.scale(.5,.5);tray.translate(-360,-468)
   layFire(tray,1)
   splitWood=SceneRaster.prepare(tray.canvas,33,21,null,true)
  }
  c.save();c.globalAlpha=night?.56:.83
  c.drawImage(splitWood,45,58.5,24.75,15.75)
  c.restore()
 }
 // With the fire out there is only the moon on the enamel, the bench and
 // the basil. One flat silhouette takes the whole stand down together.
 const shadows=new Map()
 function moonlight(c,image,fire){
  const cold=1-clamp(1.1*fire.flame+fire.stone/700)
  if(cold<=0)return
  if(!shadows.has(image)){
   const tile=surface(image.width,image.height)
   tile.drawImage(image,0,0)
   tile.globalCompositeOperation='source-in'
   tile.fillStyle='#747fb6';tile.fillRect(0,0,image.width,image.height)
   shadows.set(image,tile.canvas)
  }
  c.save();c.globalAlpha=cold;c.globalCompositeOperation='multiply'
  c.drawImage(shadows.get(image),0,0,side,side);c.restore()
 }
 function patio(c,t,night,fire,refined=false){
  const size=Math.round(side*SceneRaster.scale),image=fire?kiln(night,true,refined):plate(size,night)
  if(!image)return
  c.save();c.translate(831,base)
  // Each leg meets a contact shadow. DeckBoards takes the sun off the
  // boards behind the oven, so the two never overlap.
  glow(c,0,-3,101,18,'#140819ea')
  for(const x of [-53,45])glow(c,x,-1,16,4,'#0a0618ef')
  if(night){
   c.save()
   if(fire)c.globalAlpha=clamp(.83*fire.flame+.2*fire.stone/520)
   glow(c,0,9,140,59,'#ff731445')
   glow(c,-9,17,105,40,'#ff9e3224')
   c.restore()
  }
  c.translate(-side/2,-side)
  c.imageSmoothingEnabled=false
  c.drawImage(image,0,0,side,side)
  if(fire&&!fire.flame&&!fire.fuel&&fire.stone<=22)dryWood(c,night)
  else{
   c.save();c.scale(side/1254,side/1254)
   if(fire)firelight(c,t,fire,true)
   else flame(c,t,false)
   c.restore()
  }
  if(fire)porchGauge(c,fire,night,refined)
  if(fire&&night)moonlight(c,image,fire)
  c.restore()
 }
 return {patio,plate,paint,glow,flame}
})()
