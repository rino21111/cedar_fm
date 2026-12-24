// The three drops, from the lip above the gorge to the trout pool. One
// set of curves for the blue folds, the travelling crests and the foam.
window.GraniteStream=(()=>{
 'use strict'
 const {min,max,sin,cos,round,sqrt}=Math
 const curtains=[
  // left, lip, width, foot, throw, spread
  [191,428,25,714,-43,7],[235,427,62,1102,-22,15],[310,430,10,651,-3,6],
  [134,711,22,1094,21,11],[296,648,17,1104,36,9],
  [184,1098,42,1544,-61,12],[254,1097,16,1544,-47,7],[274,1098,55,1544,-59,14],
  [89,1534,32,1842,29,13],[147,1534,52,1842,41,19],[218,1534,13,1842,51,7],
  [104,2093,8,2366,13,6],[124,1837,11,2098,-21,7],[145,1834,78,2368,33,18],[251,1841,20,2368,21,11],
  [193,2365,26,2553,-25,8],[227,2364,61,2677,8,15],[300,2365,11,2679,20,6],
  [149,2550,37,2681,25,8],
  [162,2672,26,2789,-16,8],[142,2786,16,2918,-17,7],[164,2788,8,2918,5,7],
  [214,2670,67,2918,1,11],[307,2671,17,2763,5,6],[315,2760,21,2918,24,10],
  [302,2762,8,2918,-5,4]
 ]
 const folds=['#3981b7','#69bae9','#aceaff','#ddfcff','#8bcbf6','#5ab3ef','#bef7ff',
  '#efffff','#ceefff','#99daff','#63bced','#d6faff','#b9ecfe','#82cfff','#4288c8']
 function ribbon(c,u,v){
  const arc=(c[0]%2?-1:1)*min(13,c[2]*.29)*sqrt(v)*(1-v)*2.35
  return c[0]+c[4]*sqrt(v)+arc+u*c[2]+(u-.5)*(c[5]*v*v-4*sin(v*4)+2*sin(v*6))
 }
 // Beds of rock connect the side streams to the wall. At the bends
 // the stones are wet, including the ones just behind the falling sheet.
 function beds(g){
  const pen=SceneRaster.shape(g),p=pen(0,0)
  const {dot,noise}=SceneRaster.pens(g)
  const {boulder,shrub,moss}=FernGrove
  // The summit pond spills over one low, irregular sill.
  const lake=g.createLinearGradient(0,357,0,433)
  lake.addColorStop(0,'#75bce1');lake.addColorStop(.6,'#469aca');lake.addColorStop(1,'#52ced6')
  p(lake,115,371,715,351,669,430,389,442,171,435,138,455,121,427)
  for(let i=0;i<190;i++){
   const x=144+noise(i+195)*564,y=373+noise(i)*50
   dot(x,y,i%3?'#a2e5f9aa':'#e5f6ffaa',4+noise(i+7)*26)
  }
  // The two headlands enclose the pool. The near left ledge turns
  // downward into a wet face along the outside of the first chute.
  p('#0f334d',-1,366,83,391,127,419,163,417,198,434,176,519,118,641,29,716,-1,653)
  p('#285271',31,419,122,402,167,424,157,470,129,531,105,550,86,596,45,620)
  p('#497993',87,438,144,424,163,440,127,448,108,496,93,507,101,479,76,495)
  p('#132d47',122,432,137,433,104,533,122,503,119,546,100,584,59,604)
  p('#295575',318,425,401,417,482,423,526,415,547,409,559,411,605,399,675,406,762,431,580,458,299,446)
  p('#29658a',285,428,322,421,364,427,332,442,290,444)
  for(const [x,y,h] of [[63,423,140],[123,422,73],[6,457,193],[41,457,158],[18,652,225],[69,725,151]]){
   FernGrove.pine(pen,x,y-h,h*.46,h,y<425?FernGrove.valley:FernGrove.cedar,y>430,5)
  }
  shrub(pen,-8,479,125,87,4)
  shrub(pen,88,432,59,42,4)
  shrub(pen,1,668,96,66,4)
  shrub(pen,62,633,58,52)
  for(const [x,y,w] of [[316,417,121],[542,371,100],[145,420,59],[463,419,100]]){
   for(let i=0;i<22;i++){
    dot(x+w*noise(x+i),y+noise(i+24)*12,i%2?'#327c98aa':'#73bfcef0',3+18*noise(i))
   }
  }
  for(const [x,y,w,h] of [[89,441,48,41],[118,431,60,32],[157,440,34,23],[331,431,78,29],[387,428,60,34],[430,426,38,15],[515,418,97,32],[556,417,116,72],[627,410,144,93],[682,376,73,50],[643,438,117,55]]){
   boulder(pen,x,y,w,h,y%2)
   if(h>35)shrub(pen,x+3,y-h*.63,w,h*.45,4)
  }
  // The two forest edges turn out over the stream. Break up the
  // underside of each clump with a few trailing branches.
  for(const [x,y,w] of [[56,470,62],[24,480,51],[102,433,60],[63,658,40],[0,665,79],[65,627,46],[532,379,67],[627,369,72]]){
   const a=pen(x,y,w/66,.84)
   a('#0b2c41',-9,-15,32,-19,63,-13,51,3,49,18,35,11,28,17,20,10,3,21,1,4)
   FernGrove.spray(pen(x,y-4,w/50,.65),FernGrove.cedar,3,true)
   FernGrove.spray(pen(x+w*.29,y-8,w/51,.78),FernGrove.shade,3,false)
  }
  // Give each impact a shelf deeper than its pool. The side jets
  // divide around the raised parts and rejoin on the next step.
  for(const [x,y,r,h,side] of [
   [306,647,51,119,1],[155,709,70,147,-1],[234,1095,124,147,1],
   [158,1530,101,157,-1],[194,1833,110,191,1],[106,2097,43,98,-1],
   [222,2362,133,180,-1],[170,2548,62,92,-1],[247,2667,133,176,1],
   [315,2759,50,96,1],[158,2785,53,122,-1]
  ]){
   const a=pen(x,y,r*side/100,h/100)
   a('#102d45',-98,0,-68,-6,30,-4,81,-17,115,-31,149,-13,139,54,124,71,113,87,70,89,49,98,5,78,-67,65,-92,42)
   a('#204665',-86,5,-40,1,86,-6,109,-19,115,53,97,70,46,48,17,68,-42,51,-72,52)
   a('#385977',-91,3,-63,-2,-7,1,-22,32,-52,56,-48,37,-63,47,-69,17,-80,23)
   a('#19364e',58,3,97,-4,72,29,87,80,44,61,67,37,53,23)
   a('#51768a',-86,4,-37,0,-61,10,-72,20,-71,10,-78,14,-85,22)
   a('#80bdd0',-81,0,-62,-5,43,-9,66,-2,25,4,-39,3)
   const px=x+side*r*.89,w=r*.57
   boulder(pen,round(px-w/2),y+7,w,w*.74,false)
   moss(g,px-w*.38,y-w*.42,w*.68,6+.11*r)
   if(r>85){
    boulder(pen,round(x-r*.5),y+15,r*.32,r*.31,false)
    boulder(pen,round(x+r*.36),y+9,r*.27,r*.22,false)
   }
  }
 }
 function water(g){
  const {box,noise,dot,oval}=SceneRaster.pens(g)
  beds(g)
  for(const c of curtains){
   const [x,y,w,end]=c,h=end-y,n=w>30?15:w>12?7:4
   for(let j=0;j<h;j++){
    const v=j/h,l=ribbon(c,0,v),r=ribbon(c,1,v)
    box(l-2,y+j,r-l+4,1,'#316e9d')
    let prev=l
    for(let i=0;i<n;i++){
     const dx=sin(i*7+v*9)*1.6+sin(v*28+i*4)*.61+sin(j*.42+i)*v*.77
     const edge=i===n-1?r:ribbon(c,(i+1)/n,v)+dx
     g.globalAlpha=.91-.22*v+.08*sin(i*2+v*13)
     if(edge>prev)box(prev,y+j,edge-prev+.1,1,folds[round(14*i/(n-1))])
     prev=edge
    }
   }
   g.globalAlpha=1
   for(let i=0;i<w;i++){
    box(x+i,y-1-noise(i+18)*2,1,3+8*noise(i+x),i%5?'#f5ffff':'#b1e8ff')
    for(let j=0;j<4;j++){
     const v=noise(i*21+j)
     box(ribbon(c,i/w,v),y+v*(h-9),1,1+noise(i+j)*9,'#efffff90')
    }
   }
  }
  for(const c of curtains){
   const x=ribbon(c,.5,1),y=c[3],r=c[2]*.53+8
   const haze=g.createRadialGradient(x,y,1,x,y,r*1.7)
   haze.addColorStop(0,'#d7fbfff0');haze.addColorStop(.48,'#a6ecff77');haze.addColorStop(1,'#80deff00')
   box(x-r*2,y-r*2,r*4,r*4,haze)
   for(let i=0;i<r*.79;i++){
    const u=noise(i*14)*2-1,k=noise(i*7+2),w=1+noise(i+22)*8
    oval(x+u*r,y-k*min(14,r*.28)*(1-u*u),w,w*.45,i%4?'#e0faff92':'#fbffffde')
   }
  }
 }
 // The first landing is far enough from the waterfall for the pool to
 // settle. The shade below the headland turns jade towards the near bank.
 const level=2918
 function pool(g){
  const {box,noise,dot,oval}=SceneRaster.pens(g)
  const wash=g.createLinearGradient(0,level,0,3250)
  for(const [p,c] of [[0,'#103a63'],[.18,'#095378'],[.39,'#077581'],[.67,'#069f92'],[.91,'#4bc4a4'],[1,'#77c3a2']])wash.addColorStop(p,c)
  box(0,level,960,332,wash)
  // Reflections come from the cliff we just laid in. Shorter runs
  // break away as the water moves out of the gorge.
  const mirror=document.createElement('canvas')
  mirror.width=960;mirror.height=126
  mirror.getContext('2d').drawImage(g.canvas,0,level-126,960,126,0,0,960,126)
  for(let x=0;x<960;){
   const w=14+round(noise(x+42)*28)
   for(let j=1;j<124;){
    const h=1+round(noise(x+j)*1.7),sway=round((sin(3.4*j)+cos(.08*x+j))*(2+j*.13))
    g.globalAlpha=(1-j/124)*(.22+.32*noise(j+8))
    g.drawImage(mirror,x,124-j,w,2,x+sway,level+j,w+2,h)
    j+=h+round(noise(j+x*4)*(1+j/20))
   }
   x+=w
  }
  g.globalAlpha=1
  for(let i=0;i<1550;i++){
   const x=noise(i)*960,y=level+noise(i+18)*332
   const h=y<2990?1:2,w=3+noise(i+132)*(i%5?23:59)
   const c=i%3===0?'#05284b31':y<3070?'#74d7fc45':'#a8fac043'
   box(x,y,w,h,c)
   if(w>16){dot(x-w*.35,y+h,c,w*.4);dot(x+w*.87,y-1,c,w*.42)}
  }
  for(let i=0;i<230;i++){
   const v=noise(143+i)**1.7,x=240+(noise(i+541)-.5)*(301-190*v)
   const y=level+v*119,w=4+noise(i+24)*27
   g.globalAlpha=(1-v)*(.15+noise(i)*.62)
   box(x-w*.5,y,w,1+v,i%5?'#b9efff':'#ffffff')
   if(i%3)dot(x-w/3,y+2,'#94ecff',w*.66)
  }
  g.globalAlpha=1
  for(let i=0;i<62;i++){
   const x=117+noise(i+43)*670,y=3168+noise(i)*82,w=1+noise(i+6)*6
   oval(x,y+2,w+1,2,'#07646555');oval(x,y,w,1+w*.24,'#22716b88')
   dot(x-w+1,y-1,'#f9efae8a',w)
  }
 }
 function animate(g,t,cam){
  const {box,dot,noise}=SceneRaster.pens(g)
  for(const c of curtains){
   const [x,y,w,end]=c
   if(cam>end+14||cam+540<y)continue
   const speed=sqrt(170/(end-y))
   for(let i=0;i<w*1.4;i++){
    const u=noise(i*42+x),k=(noise(i*5+x)+t*(.8+noise(i+9)*.48)*speed)%1
    const v=k*(.21+.79*k),h=round((1+13*noise(i+13))*k)+2
    const sy=round(y+v*(end-y-h)),sx=ribbon(c,u,v)
    const step=(ribbon(c,u,min(1,v+h/(end-y)))-sx)/h
    g.globalAlpha=(.26+.6*noise(i+2))*min(1,k*12,(1-k)*12)
    for(let j=0;j<h;j+=3)box(sx+step*j,sy+j,j>h*.56?2:1,min(h-j,3),i%6?'#f6ffff':'#98dfff')
   }
   if(end>cam+570)continue
   for(let i=0;i<23;i++){
    const k=(noise(i+x)+t*(1.6+noise(i*27)))%1
    const dx=noise(30+i)*2-1
    g.globalAlpha=.85*(1-k)
    box(ribbon(c,.5,1)+dx*(w*.66+23*k),end-k*(1-k)*(24+noise(i+21)*44),2,1+noise(i)*2,'#edffff')
   }
  }
  if(cam<435){
   for(let i=0;i<32;i++){
    const u=(noise(i+33)+t*(.24+noise(i)*.33))%1
    g.globalAlpha=sin(u*3.14159)*.68
    dot(153+u*17+noise(i+41)*357,368+noise(i)*49,'#e5fbff',3+noise(i+48)*17)
   }
  }
  if(cam>level-540){
   for(let i=0;i<145;i++){
    const k=(noise(i+12)+t*(.32+noise(i)*.58))%1,y=level+noise(i+442)*327
    const x=noise(122+i)*960+7*k
    g.globalAlpha=sin(3.14159*k)*.6
    dot(x,y,'#c8ffff',1+noise(i*7)*14)
    if(i%12===0&&k>.34&&k<.66)box(x+1,y-2,1,5,'#fbffff')
   }
  }
  g.globalAlpha=1
 }
 return {water,pool,animate}
})()
