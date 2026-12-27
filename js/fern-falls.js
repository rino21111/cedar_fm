/* Paint one stretch of the ravine. The swimmer, the sliding window and
   the binoculars all see the same shelves, eddies and pool bottom. */
window.FernFalls=(()=>{
 'use strict'
 const {min,max,abs,sin,round,sqrt}=Math
 const seed=n=>abs(sin(n*78.233+9.72)*43758.5453)%1
 function tile(w=1280,h=720){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 function fill(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
 }
 // The second plate is the same bank under cloud.
 const stills=[]
 let windowLight
 function plate(shaded=false){
  for(const _ of steps(shaded));
  return stills[+shaded]
 }
 // Stop between the parts, so that a frame can be drawn when the bank is
 // only being got ready.
 function*steps(shaded){
  if(stills[+shaded])return
  const src=SceneRaster.prepare(Scene.art('fernpool'),1280,720)
  const g=tile()
  g.drawImage(src,0,0)
  for(const layer of [FernPath,FernGrove,FernHouse]){
   g.save()
   if(layer.steps)yield*layer.steps(g,shaded)
   else layer.paint(g,shaded)
   g.restore()
   yield
  }
  paint(g,src)
  stills[+shaded]=g.canvas
 }
 // The two side streams catch on projecting shelves. The middle course
 // drops straight through. Each lip has its own width and initial throw.
 const chutes=[
  [575,174,18,231,-4],[568,230,14,317,-15],[585,231,6,316,2],
  [609,174,48,320,-2],[669,174,15,215,7],[676,215,13,318,15],[666,216,7,315,-6]
 ]
 function ribbon(chute,u,v){
  const [x,,w]=chute
  return x+u*w+chute[4]*sqrt(v)+(u-.5)*(v*v*16-4*sin(v*4))
 }
 function shelf(g,x,y,w,h,green){
  const p=SceneRaster.shape(g)(x,y,w/30,h/26)
  p('#0c293e',-2,10,3,2,14,-2,25,2,30,10,26,20,16,26,6,23)
  p('#23475a',1,10,5,4,17,2,24,5,19,14,15,24,6,20)
  p('#365c70',13,5,24,5,19,14,15,20,16,12,8,14)
  p('#5a8190',1,10,5,4,16,3,13,6,7,8,4,15)
  p('#9abcd1',5,6,11,4,7,7,3,11)
  if(!green)return
  p('#103e3e',-3,8,1,1,13,-4,25,-2,31,4,28,8,23,6,22,12,18,7,13,11,9,7,2,10,2,15)
  p('#35704b',-2,6,2,1,14,-3,26,0,28,5,21,4,17,7,10,5,9,8,4,6,-1,10)
  p('#92b739',0,4,1,1,7,-1,12,-4,24,-1,27,2,18,0,14,3,9,1,6,4)
  p('#ffdf68',6,0,14,-4,19,-3,14,-1)
  if(w>18)FernGrove.moss(g,x+w*.07,y+h*.13,w*.76,min(10,h*.23))
 }
 function cascade(g,src){
  const {box,dot,oval}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0)
  // Deep clefts and the wet faces behind the spray.
  p('#122f48',542,282,564,238,578,176,680,175,711,253,733,324,510,324)
  for(const [x,y,w,h,m] of [
   [516,279,52,48,1],[547,264,31,47],[557,225,27,48],[548,204,28,28,1],
   [582,269,34,43],[588,226,30,51],[587,195,20,29],[594,173,21,28,1],
   [650,267,37,44],[643,234,26,42],[648,200,32,43],[651,171,24,35,1],
   [684,184,26,46],[689,213,41,52,1],[693,261,34,49],[717,286,37,38,1],
   [537,310,33,16],[510,316,38,10],[689,310,44,16],[719,313,29,13]
  ])shelf(g,x,y,w,h,m)
  p('#70c7eb',570,177,579,172,603,174,618,171,645,173,678,170,690,175,684,178,653,176,614,177)
  for(let i=0;i<34;i++){
   const x=575+seed(i+1)*104
   dot(x,172+seed(i)*4,'#d4faff',2+seed(77+i)*8)
  }
  // Project the ledges out of the cliff behind each of the two falls.
  shelf(g,529,223,59,51,true)
  shelf(g,545,230,54,18,true)
  shelf(g,661,212,46,30,false)
  shelf(g,686,197,41,40,true)
  for(const chute of chutes){
   const [x,y,w,end]=chute
   // Colour the folds differently down each course. The outside threads
   // separate into spray near the foot. Keep windows of deep blue rock.
   const bands=['#5ba4d9','#caeeff','#70c3fb','#428ed1','#8fdaff','#d4f6ff','#efffff','#ffffff','#b1e4ff','#77caf5','#e0faff','#b9edff','#7ecbf9','#4486c1','#91d4f9','#daffff','#509bd9']
   for(let j=0;j<end-y;j++){
    const v=j/(end-y)
    const x0=ribbon(chute,0,v),x1=ribbon(chute,1,v)
    box(x0-2,y+j,x1-x0+5,1,'#27689792')
    g.globalAlpha=1-.27*v
    for(let i=0;i<bands.length;i++){
     const a=i/bands.length,b=(i+1)/bands.length
     const side=i<2||i>14
     const dx=side?sin(i*2+v*37)*v*2:sin(i*5+v*10)*.9
     const left=ribbon(chute,a,v)+dx
     const right=ribbon(chute,b,v)+dx
     if(side&&sin(j*.35+i*7)>.76&&v>.28)continue
     if(round(right)>round(left))dot(left,y+j,bands[(i+(w<17?3:0))%bands.length],right-left)
    }
    g.globalAlpha=1
   }
   // Keep a little of the broken light of the painted waterfall.
   g.globalAlpha=.28
   for(let j=0;j<end-y;j+=2){
    const v=j/(end-y),u=round(ribbon(chute,.05,v)),r=round(ribbon(chute,.95,v))
    g.drawImage(src,x+1,y+j,w-2,2,u,y+j,r-u,2)
   }
   g.globalAlpha=1
   // Broken highlights down the middle curtain, where a tongue of
   // water folds in front of the darker stream on its left.
   if(w>32){
    p('#c8f7ff90',x+8,y+2,x+19,y,x+14,y+21,x+8,y+32,x+7,y+47,x+4,y+27)
    p('#bfe5ffae',x+35,y+6,x+44,y+7,x+36,y+27,x+33,y+62,x+30,y+44)
    p('#f4ffff9c',x+9,y+59,x+16,y+31,x+15,y+56,x+12,y+71,x+6,y+86)
   }
   for(let i=0;i<w;i++){
    const u=i/w
    const h=3+round(seed(i+x)*8)
    box(x+i,y-1-seed(i+5)*2,1,h,i%4?'#f7ffff':'#adf5fc')
    for(let k=0;k<3;k++){
     const v=seed(i*6+k+x)
     box(ribbon(chute,u,v),y+v*(end-y),1+seed(i+k),1+5*seed(i+16),'#f0ffffa8')
    }
   }
  }
  for(const [x,y,w,h,m] of [[530,285,28,33,1],[548,253,18,17],[581,248,10,19],[691,238,17,31,1],[675,272,12,13],[694,299,28,22,1],[551,310,19,14]])shelf(g,x,y,w,h,m)
  // On exposed shelves, a few teeth of stone catch the spray.
  for(const [x,y,w] of [[520,294,14],[537,286,11],[552,239,9],[588,277,15],[684,275,8],[704,269,14],[706,301,12],[724,294,9]]){
   const chip=SceneRaster.shape(g)(x,y,w/16,1)
   chip('#23445c',0,4,3,0,9,-2,17,0,13,4,7,3,2,9)
   chip('#56718a',1,5,3,0,8,-2,15,0,6,1)
   chip('#96aaad',4,0,7,-2,11,-1)
  }
  // Drift and reflected blue in the pocket of air behind the whitewater.
  const steam=g.createRadialGradient(627,326,1,627,326,126)
  steam.addColorStop(0,'#b4edffeb');steam.addColorStop(.55,'#aff0ff70');steam.addColorStop(1,'#80d9ff00')
  g.save();g.translate(627,326);g.scale(1,.49);g.translate(-627,-326)
  box(500,198,254,128,steam)
  g.restore()
  for(const [x,y,rx,ry] of [[579,231,17,3],[676,215,14,3],[569,319,39,8],[630,320,48,14],[683,319,35,9]]){
   const perch=y<300
   if(perch){
    const side=x<630?-1:1
    shelf(g,side<0?x-30:x+10,y-5,19,17,true)
    shelf(g,x-3,y-1,10,18,false)
   }
   for(let i=0;i<(perch?17:51);i++){
    const u=seed(x+i)*2-1,k=seed(i+y),w=1+seed(i+22)*(perch?4:7)
    oval(x+u*rx,y-k*ry*(1-u*u),w,w*.43,i%5?'#dbfaff8a':'#faffff')
   }
   if(perch){
    for(let i=0;i<12;i++){
     const dx=round(24*seed(x+78*i)-12)
     box(x+dx,y-1,1,1+5*seed(i+3),'#a9e5ffcd')
    }
   }
  }
 }
 function falling(g,t,night){
  const white=night?'#91dcff':'#f6ffff',blue=night?'#558ccc':'#98dfff'
  // A crest accelerates down its own ribbon. Adjacent runs share the
  // throw but break at different points on their way to the plunge pool.
  for(const chute of chutes){
   const [x,y,w,end]=chute
   for(let i=0;i<w*1.55;i++){
    const u=seed(x+i*42)
    const time=(seed(i*5+x)+t*(.81+seed(i+9)*.46)*sqrt(144/(end-y)))%1
    const v=time*(.2+.8*time),h=round((1+11*seed(i+13))*time)+2
    const sy=round(y+v*(end-y-h)),sx=ribbon(chute,u,v)
    const step=(ribbon(chute,u,min(1,v+h/(end-y)))-sx)/h
    g.globalAlpha=(.26+.61*seed(i+2))*min(1,time*12,(1-time)*12)
    for(let j=0;j<h;j+=3)fill(g,sx+step*j,sy+j,j>h*.56?2:1,min(h-j,3),i%5?white:blue)
   }
   for(let i=0;i<w;i++){
    const u=(seed(i+x)+t*(1.2+seed(i+1)))%1
    const a=seed(i*23+y)*2-1
    const sx=x+chute[4]+w*.5+a*(w*.51+u*23)
    const sy=end-u*(1-u)*(18+seed(i)*57)+2*u
    g.globalAlpha=.83*(1-u*u)
    fill(g,sx,sy,1+i%2,1+round(abs(2*u-1)*2),white)
   }
  }
  // A low boil spreads across the surface. The small off-centre
  // puffs rise and vanish before the next patch of white water arrives.
  const {oval,dot}=SceneRaster.pens(g)
  for(let i=0;i<54;i++){
   const phase=(t*(.52+.37*seed(49+i))+seed(i*38))%1
   const x=631+(seed(i+8)-.5)*177+sin(i)*phase*13
   const y=322-abs(sin(i*.75))*phase*(4+14*seed(i+27))
   const r=3+phase*9
   g.globalAlpha=.37*sin(Math.PI*phase)
   oval(x,y,r,.46*r,white)
   g.globalAlpha=(1-phase)*.76
   dot(x-4,323+phase*6,white,5+phase*9)
  }
  g.globalAlpha=1
 }
 function paint(g,src){
  cascade(g,src)
  FernPool.paint(g,src)
 }
 function animate(g,base,s,t,night,view=false){
  if(s.calm)t=0
  falling(g,t,night)
  FernPool.animate(g,base,t,night,s.air||ValleyDay.at(s),s.rain||0,view)
 }
 function exterior(g,base,s,t,night,dawn){
  g.save();g.resetTransform()
  g.imageSmoothingEnabled=false
  animate(g,base,s,t,night)
  for(const layer of [FernGrove,FernHouse,FernPath]){
   g.save();layer.animate(g,s,t,night,dawn);g.restore()
  }
  g.restore()
 }
 // The house sits a little further along the bank. Continue the cliff
 // beyond the narrow pool view with the two ends of the original vista.
 function windowView(g,s,t,mid){
  const base=plate()
  if(!windowLight){
   const c=tile(672,276)
   c.drawImage(base,-208,-123)
   const mask=c.createLinearGradient(0,0,672,0)
   for(const [x,a] of [[0,0],[.16,1],[.84,1],[1,0]])mask.addColorStop(x,'rgba(0,0,0,'+a+')')
   c.globalCompositeOperation='destination-in'
   fill(c,0,0,672,276,mask)
   windowLight=c.canvas
  }
  g.save();g.translate(mid,203.25);g.scale(.75,.663);g.translate(-630,-324)
  g.drawImage(windowLight,208,123)
  animate(g,base,s,t,false,true)
  g.restore()
 }
 // The field glasses and the photograph use the source image grid.
 function lens(g,sky,t){
  const base=plate(sky.rain>.4)
  g.save();g.scale(1672/1280,941/720)
  g.drawImage(base,0,0)
  animate(g,base,sky,t,false)
  g.restore()
 }
 return {plate,steps,exterior,windowView,lens}
})()
