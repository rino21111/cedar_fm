/* Look up from the hay beyond the swing. Keep the headlands and
   the silver break in the lake exactly where they are in Bluebell. */
window.KiteSky=(()=>{
 'use strict'
 const {abs,min,max,floor,round,sin,cos,sqrt,PI}=Math
 const clamp=n=>min(1,max(0,n)),mix=(a,b,t)=>a+(b-a)*t
 const mod=(x,n)=>(x%n+n)%n
 const colors=s=>s.split(' ').map(x=>'#'+x)
 function layer(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
 }
 function wash(g,a,b,colors){
  const p=g.createLinearGradient(0,a,0,b)
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c))
  return p
 }
 function random(i){
  let n=Math.imul(i+0x9329,0x7feb352d)
  n=Math.imul(n^(n>>>16),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
 }
 function noise(x,y){
  const i=floor(x),j=floor(y),k=i+1753*j,f=x-i
  return mix(mix(random(k),random(k+1),f),mix(random(k+1753),random(k+1754),f),y-j)
 }
 function above(w,h,z,light,wet){
  const g=layer(w,h)
  const {dot,oval}=SceneRaster.pens(g)
  const colors={
   day:['#075bcc','#1889eb','#37abfa','#85d9ff','#cdf7ff'],
   dusk:['#253e93','#496cd4','#8d97ed','#ffa588','#ffdf86'],
   night:['#040f30','#0b2053','#1b377b','#3560a9','#659ad2'],
   rain:['#2b3448','#465369','#667990','#8799ab','#a9b7c3']
  }
  g.fillStyle=wash(g,0,h,wet&&light==='night'?['#0b1129','#141d3c','#233253','#3a4f72','#556d8e']:colors[light]);g.fillRect(0,0,w,h)
  const night=light==='night',dusk=light==='dusk'
  const x=round(.78*w),y=round((night?.25:dusk?.85:-.12)*h)
  // Rain cloud covers the sun, and the moon and stars after dark.
  if(!wet){
   const r=round(z*(night?16:19))
   const glow=g.createRadialGradient(x,y,r*.6,x,y,r*(night?5:dusk?13:21))
   glow.addColorStop(0,night?'#bbdcff77':dusk?'#ffe25aec':'#d3ffff8a')
   glow.addColorStop(.31,night?'#afd3ff0f':dusk?'#ffa24568':'#b7f3ff50')
   glow.addColorStop(1,'#f3fcff00')
   g.fillStyle=glow;g.fillRect(0,0,w,h)
   if(night){
    for(let i=1;i<w*h/1380;i++){
     const a=random(i)*w,b=random(i+317)*h
     g.globalAlpha=(1-.6*b/h)*(.38+.62*random(i+631))
     dot(a,b,i%4?'#d9e9ff':'#fff4ca',1)
     if(i%17===0){
      dot(a-1,b,'#a9d6ff',3)
      g.fillRect(round(a),round(b)-1,1,4)
     }
    }
    g.globalAlpha=1
    oval(x,y,r,r,'#adcaff');oval(x+1,y-1,r-1,r-1,'#fff9d6')
    for(let i=1;i<8;i++)oval(x+sin(i*7)*r*.55,y+cos(i*17)*r*.5,1+i%3,i%4,'#87adde41')
   }
   if(dusk){
    oval(x,y,r*1.3,r*1.3,'#fff0a7');oval(x,y,r*1.2,r*1.2,'#ffffcf')
   }
  }
  return g.canvas
 }
 // Several intersecting domes make a tower of cumulus. The bright
 // shoulder faces the upper right. Smaller domes cast short violet
 // shadows on the ones behind. A common vapour field breaks their edges.
 function cloud(radius,seed,light){
  const r=max(8,round(radius)),w=r*4,h=round(r*1.86)
  const g=layer(w,h)
  const paint=colors({
   day:'739ee6 88b2ee a2c8fc b8d8ff cfe7ff e8f4ff fff8ed ffffff',
   night:'132459 14285b 18326a 203d79 294e8a 365b93 426ca3 6393bd',
   dusk:'855fa8 996ba8 b473ab ce89ac fba693 ffc585 ffe491 fff4af',
   storm:'141a2c 182034 1d2840 25324c 2d3c59 384967 465876 576a8b',
   rain:'323c4f 3c485d 4a586e 5a6a81 6c7d93 8192a6 98a8b9 afbdca',
   deck:'232b3b 2a3345 323d51 3c485e 47546b 526078 5f6e86 6d7d95'
  }[light])
  const profile=[[-1.5,.27,.26],[-1.1,.55,.4],[1.37,.41,.34],[.96,.64,.46],
   [.45,.93,.46],[-.35,.77,.58],[-.74,.51,.4],[.25,.54,.49],
   [-1.14,.22,.33],[.88,.22,.39],[-.44,.28,.44],[.18,.25,.34]]
  const depth=new Float32Array(w*h)
  const rim=new Float32Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x*10/r,v=y*10/r
   rim[y*w+x]=r*((noise(u+seed,v)-.5)*.06+(noise(u*3,v*3)-.5)*.017)
  }
  for(let j=0;j<profile.length;j++){
   const [a,b,c]=profile[j],k=seed+51*j
   const x0=r*(2+a+(random(k)-.5)*.29),y0=h-r*(b+random(k+7)*.09+.07)
   const R=r*c*(.82+.36*random(k+12)),height=j===3||j===4?R:R*.85
   for(let y=max(0,floor(y0-height-r*.08));y<min(h,y0+height+r*.08);y++){
    const v=(y-y0)/height
    for(let x=max(0,floor(x0-R-r*.08));x<min(w,x0+R+r*.08);x++){
     const i=y*w+x,u=(x-x0)/R
     const t=1-u*u-v*v+rim[i]*2/R
     if(t>0)depth[i]=max(depth[i],R*sqrt(t)+r*j*.042)
    }
   }
  }
  const tone=(x,y)=>{
   const i=y*w+x,d=depth[i]
   if(!d||y>h-r*.12*(.75+noise(x/r*6,seed)))return -1
   const key=(d-depth[i-w+1])*.85+(d-depth[i-1])*(-.29)
   const shade=clamp(1-y/h)*.45+.33+max(-.6,min(.5,key*.32))
   const value=shade+rim[i]*.72/r-.12*noise(x*4/r,y*6/r)-.38*clamp((y/h-.76)*7)
   return max(0,min(7,floor(value*8)))
  }
  const pixels=g.createImageData(w,h)
  const table=paint.map(hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5),16)])
  for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){
   const p=tone(x,y)
   if(p<0)continue
   const i=(y*w+x)*4
   pixels.data[i]=table[p][0]
   pixels.data[i+1]=table[p][1]
   pixels.data[i+2]=table[p][2]
   pixels.data[i+3]=255
  }
  g.putImageData(pixels,0,0)
  return g.canvas
 }
 function cumulus(w,h,z,light,wet){
  if(wet&&light==='night')light='storm'
  const rows=[],q=min(z,1.05)
  // Cumulus is broad and flat over the passes. Only the near cloud
  // bank casts a shadow from one sunlit crown onto the next.
  for(const [i,banks] of [
   [[.04,.712,31],[.14,.704,36],[.285,.667,28],[.37,.695,23],[.46,.67,19],[.55,.693,28],[.66,.676,43],[.79,.68,61],[.92,.66,41],[1,.69,39]],
   [[-.03,.54,74],[.054,.594,58],[.14,.61,46],[.25,.593,24],[.175,.6,29],
    [.645,.618,18],[.82,.595,88],[.93,.57,50],[.846,.61,41],[1.021,.621,62],
    [.697,.575,36],[.612,.569,18],[.561,.573,9]],
   // In the rain a dark deck comes in overhead. Only its underside shows.
   wet?[[-.02,.16,92],[.13,.1,84],[.27,.17,72],[.41,.08,88],[.55,.14,76],[.7,.09,90],[.84,.19,70],[1,.13,96]]:
   [[.023,.268,17],[.061,.265,12],[.105,.27,6],[.977,.198,25],[.93,.21,17]]
  ].entries()){
   const clouds=banks.map(([x,y,r],j)=>{
    const img=cloud(q*r,51*j+i*291,i===2&&light==='rain'?'deck':light)
    return {img,x:round(x*w-img.width/2),y:round(y*h-img.height)}
   })
   const pad=round(192*q)
   const y0=min(...clouds.map(o=>o.y)),y1=max(...clouds.map(o=>o.y+o.img.height))
   const g=layer(w+pad*2,y1-y0)
   for(const {img,x,y} of clouds)g.drawImage(img,x+pad,y-y0)
   const haze=light==='night'?'#385486':light==='storm'?'#33415d':light==='dusk'?'#ebadb3':light==='rain'?'#829bb3':'#d0e6ff'
   const {dot}=SceneRaster.pens(g)
   for(const {img,x,y} of clouds){
    const b=img.width
    for(let j=0;j<b*.35;j++){
     const p=random(j+23),u=x+pad+b*(p*1.17-.14),v=y-y0+img.height-b*(.044+random(j)*.045)
     g.globalAlpha=sin(p*PI)*.48
     dot(u,v,haze,b*(.03+random(j+441)*.08))
    }
   }
   rows.push({image:g.canvas,pad,top:y0})
  }
  const g=layer(w+248,round(h*.69)),{dot}=SceneRaster.pens(g)
  // Little detached slivers of cirrus along a shared wind shear.
  const edge=light==='rain'?'#94a3b6':light==='night'?'#7593ce':light==='storm'?'#46557a':light==='dusk'?'#ffcf9a':'#eaf8ff'
  for(const [a,b,l] of [[.2,.18,120],[.07,.22,136],[.83,.21,114],[.32,.4,42],[.58,.49,118],[.44,.515,57],[.07,.465,73],[.16,.619,148],[.35,.625,70],[.77,.61,161]]){
   const len=l*q
   for(let i=0;i<len;i++){
    const x=122+a*w+i,t=i/len
    const y=b*h-q*t*t*l*.05-.04*i
    const depth=sin(t*PI)*noise(i*.035,l)
    if(depth<.1)continue
    const u=.6*depth
    g.globalAlpha=u
    dot(x,y,edge,2)
    if(depth>.4)dot(x-11,y+3,edge,2)
    if(depth>.5)dot(x,y-.8,edge,2)
   }
  }
  rows.push({image:g.canvas,pad:124,top:0})
  return rows
 }
 function skyline(img,s){
  const g=layer(1280,720)
  if(img){g.imageSmoothingEnabled=true;g.drawImage(img,0,0,1280,720);g.imageSmoothingEnabled=false}
  // The birding lens and kite share the same cool layers across the inlet.
  RoomArt.get(s)?.lens?.(g)
  return g.canvas
 }
 function bluff(g,side,x0,apex,z,depth){
  g.save()
  g.translate(x0,apex)
  g.scale(side,1)
  const {box,dot,oval}=SceneRaster.pens(g),{ridge,wash}=RidgeArt(g,depth)
  const scale=min(1,z),right=side>0
  // The headlands left and right continue beyond the original oak.
  // Each ridge comes up in front of the last with a little more relief.
  const p=(...a)=>a.map(v=>round(v*scale))
  const blue=(a,b)=>wash(-6*scale,116*scale,a,b)
  if(right){
   ridge(p(-52,218,-42,46,-12,17,49,9,98,-7,146,-28,190,-11,317,-35,540,-22,830,-35),blue('#4188d0','#b1deff'),2)
   ridge(p(-56,218,-46,59,3,36,45,22,67,11,122,23,165,-2,225,15,286,-14,391,3,830,-13),blue('#2878b6','#82c4eb'),5)
  }else{
   ridge(p(-48,218,-41,66,-12,24,60,1,83,-6,132,-19,174,-10,240,-18,320,-6,480,-43,830,-24),blue('#418bce','#b9e4ff'),3)
   ridge(p(-76,218,-69,100,-64,63,-13,42,31,27,78,19,92,6,154,-4,246,12,306,-21,460,-29,830,-9),blue('#2d7bb6','#8dcad9'),6)
  }
  ridge(p(-82,218,-73,118,-71,72,-33,44,3,46,42,39,96,44,162,28,216,44,313,18,466,14,831,14),blue('#176399','#58bbab'),8)
  ridge(p(-110,218,-102,118,-82,73,-15,55,2,61,75,54,117,38,151,38,207,23,242,46,347,25,501,8,831,23),blue('#134975','#499797'),11)
  const tones=colors('0b3850 0d4b5d 125d5b 1f7352 3d883e 7ca934 adcb3e dfdf5d')
  const n=right?g.canvas.width-x0:x0
  // Break the crest into illuminated tops and receding shadow. Their
  // lower branches fade back into the mixed wood below the pasture.
  const edge=x=>{
   const t=clamp((x/scale+139)/149)
   return (190-132*sqrt(t)+4*sin(x*.05+side)+6*cos(x*.067))*scale
  }
  const start=-round(139*scale)
  for(let x=start;x<n+2;x++)box(x,edge(x),1,depth,tones[1])
  for(let k=0;k<5;k++){
   for(let x=start;x<n+18;x+=round(6*scale+2)){
    const seed=1237*k+x+1882*side
    const y=edge(x)+(k*17+15*random(seed))*scale
    const r=(6+random(seed+120)*8)*scale
    const bright=clamp(.65+.45*cos(x*.056+side)+.29*sin(y*.15)-k*.08)
    const base=round(bright*1.72)
    oval(x,y,r*1.3,r*.84,tones[base])
    for(let j=0;j<21;j++){
     const u=x+(random(seed+j*4)-.5)*r*2
     const d=y-r*(.75+random(seed-j)*.5)+abs(u-x)*.65
     const f=r*(.14+.28*random(seed+j+610))
     const m=min(6,base+(j<9?0:d<y-r*.76?round(bright*4):1))
     oval(u,d,f+1,f*.91,tones[m])
     if(j>9)dot(u-1,d-f*.53,tones[m+1],2)
    }
   }
  }
  // A few tall crowns cross the joins with the blue valley. The
  // far-bank renderer uses the same lit boughs as the lake and deck.
  for(const [i,[u,height]] of [
   [-138,37],[-122,42],[-113,54],[-104,37],[-87,59],[-77,44],[-62,52],[-73,64],[-56,55],[-44,48],[-32,37],
   [26,55],[17,37],[79,41],[114,61],[121,52],[160,45],[210,67],[262,59],[294,64]
  ].entries()){
   const x=round(u*scale),y=edge(x)
   if(x>n+16)continue
   const tall=(height+sin(i*7+side)*11)*scale
   const base=y+(u<0?13:23)*scale
   LakePines.distant(g,x,round(base),round(tall),i+side+1,i%3===1)
  }
  g.restore()
 }
 function grade(g,light){
  if(light==='day')return
  g.save();g.globalCompositeOperation='source-atop'
  const dusk=light==='dusk',night=light==='night'
  const hue=night?['#0e2064b2','#091c4fc4','#040e35d1']:dusk?
   ['#ca569d79','#cd625250','#68245253']:['#3339628b','#3854798e','#152c4b88']
  g.fillStyle=wash(g,0,g.canvas.height,hue)
  g.fillRect(0,0,g.canvas.width,g.canvas.height)
  g.restore()
 }
 function meadow(w,h,z,img,s,light){
  const apex=round(h*.83-min(h*.213,175)),offset=apex-round(95*z)
  const g=layer(w,h-offset)
  const dx=min(h*.00156,1.13),dy=(h*.83-apex)/188
  const cx=round(w*.48),base=apex-offset
  const plate=skyline(img,s)
  // Look beyond the swing and honey stand. Stop at the upper pasture.
  const top=RoomArt.refined(s)?[510,258,578,248,649,265,729,252,802,231,820,234,884,251,913,245,934,245,1009,219,1118,248,1141,244,1189,251,1224,248,1280,234]:
   [510,254,559,250,607,260,713,259,769,242,807,235,892,252,944,244,1006,225,1070,235,1105,244,1138,235,1229,251,1280,249]
  g.save()
  g.translate(cx,base);g.scale(dx,dy);g.translate(-940,-222)
  g.beginPath();g.moveTo(510,493)
  for(let j=0;j<top.length;j+=2)g.lineTo(top[j],top[j+1]+1)
  g.lineTo(1280,493);g.closePath();g.clip()
  g.drawImage(plate,0,0)
  g.restore()
  const left=cx-round(430*dx),right=cx+round(340*dx)
  if(left>-135)bluff(g,-1,left,base,z,g.canvas.height)
  if(right<w+135)bluff(g,1,right,base,z,g.canvas.height)
  grass(g,w,h,offset,z)
  grade(g,light)
  return {tile:g.canvas,offset,cx,dx,dy,apex}
 }
 // The ground rises at either side of the silver inlet. Colour follows
 // the rounded slope, from sunlit tips down to the long grass at our feet.
 function grass(g,w,h,offset,z){
  const {line,dot,box,oval}=SceneRaster.pens(g)
  const green=colors('102e35 14412d 285723 427621 629422 8aaa19 b4c41e e5df3b fff78e')
  const bottom=h-offset,close=clamp(1.51-w/h)
  const y0=x=>{
   const outer=clamp((abs(x/w-.47)-.116)*3.6)
   return round(bottom-h*(.105+.039*close)-min(h*.116,65-26*close)*outer*outer*(3-2*outer)+z*(4*sin(x*.018)+4*sin(x*.037)))
  }
  const field=wash(g,bottom-.18*h,bottom,[green[5],green[4],green[3],green[1],green[0]])
  for(let x=0;x<w;x++){
   const y=y0(x)
   box(x,y,1,bottom-y,field)
  }
  const outer=x=>clamp(abs(x/w-.46)*3)
  // Short grasses and flowers near the crest break into taller, sparser
  // stalks at the front. Group related colours along the same contour.
  const tiny=colors('fffbb8 fff6e8 ffc52f f7a3c8 fa6146 9883ff 80b2ff')
  const total=round(w*5/min(1,z))
  for(let j=0;j<total;j++){
   const x=random(j+317)*w,d=j/total
   const y=mix(y0(x),bottom+10,d)
   const f=noise(x/(42*z),y/(22*z))
   const i=max(1,min(7,round(4.1+2*f+random(13*j)*1.3-d*4.7)))
   const size=(3+d*17)*z
   const a=size*(random(j+312)-.34)
   const u=x+a,v=y-size*(.36+random(381+j)*.6)
   line(x,y,u,v,green[i-1],2)
   line(x,y,u,v,green[i])
   dot(u,v,green[i+1],1+d*2)
   if(random(15214+j)>(.04+f*.51)*outer(x)||d>.61+.31*noise(x/80,y/13))continue
   const k=floor(noise(x/51+d*3,y/31)*10)%7
   const q=(.64+d*1.69)*z
   const c=tiny[j%6===0?j%7:k]
   line(x,y,x-a,y-size,green[i-1])
   oval(x-a,y-size+1,q*1.5,q,'#1a271851')
   box(x-a-q,y-size,q*2,q,c)
   if(j%2)dot(x-a,y-size-1,'#fff9b5',q)
  }
 }
 // The wild oats are taller than the poppies. Their awns catch the sun
 // even while the roots stand in shade. Leave clear air over the handles.
 function bouquet(w,h,z,light){
  z=min(z,w/735)
  const pad=round(27*z),H=round(116*z),g=layer(w+pad*2,H)
  const {line,dot,oval}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const leaves=colors('0c3333 153c21 2f561f 538520 82a318 bad132 e5df3b')
  const bells=colors('191d66 272777 4843b9 6652da 7776fe aeb9ff f2fbff')
  const poppy=colors('31122f 921524 b0111c e2280e ff4c0d ff7923 ffc83b')
  const ivory=colors('5c4335 9c7848 bf9a62 efe497 fdf6d9 fff9ef ffffff')
  const oats=colors('59401d 8b4a12 bd7723 eb9a32 ffde77 ffefad fff9ce')
  function blade(x,y,u,v,a,k){
   const s=shape(x,y,u<0?-1:1,1),d=abs(u)
   s(leaves[1],-2,0,d*.36-a,v*.66,d*.68,v*.9,d,v,d*.61+a,v*.78,2,0)
   s(leaves[k],0,0,d*.36-a,v*.66,d*.68,v*.9,d,v,d*.54,v*.64)
   line(x,y,x+u*.6,y+v*.81,leaves[k-1])
   dot(x+u*.7,y+v*.88,leaves[min(k+1,6)],2)
  }
  function spike(x,y,h,lean,kind){
   const long=kind==='oats'
   const u=p=>x+h*lean*(p*.48+p*p*.52)
   const v=p=>y-h*(p-.12*abs(lean)*p*p)
   for(let j=1;j<=6;j++){
    const a=u((j-1)/6),b=v((j-1)/6),i=u(j/6),k=v(j/6)
    line(a-1,b,i-1,k,long?oats[0]:leaves[0],3)
    line(a,b,i,k,long?oats[3]:leaves[4],2)
   }
   const X=u(1),Y=v(1)
   if(long){
    for(let j=0;j<10;j++){
     const p=.65+j*.035,d=(j%2?-1:1),a=u(p),b=v(p)
     const k=shape(a,b,z,z)
     k(oats[1],-d,2,d*3,-1,d*5+lean*8,-9,d*2+lean*7,-7,0,-4)
     k(oats[4],0,0,d*4,-3,d*5+lean*8,-9,d+lean*6,-6)
     line(a,b-1,a+(d*6+lean*11)*z,b-13*z,oats[j%2?3:5])
     dot(a+z*(d*2+lean*4),b-4*z,oats[6],2)
    }
   }else if(kind==='bells'){
    for(let j=0;j<15;j++){
     const p=.48+j*.035,d=j%2?-1:1
     const q=(1.11-.032*j)*z
     const a=u(p)+d*(5+sin(j*4))*q,b=v(p)
     oval(a,b,4*q,6*q,bells[1]);oval(a,b-.3,3*q,5*q,bells[3])
     oval(a+.7*q,b-1,2*q,2*q,bells[4]);dot(a,b-3*q,bells[6],2)
     dot(a-2*q,b+2*q,bells[5],2)
     dot(a-d*3*q,b+4*q,bells[0],2)
    }
   }else{
    const red=kind==='poppy',c=red?poppy:ivory
    const count=red?7:12,s=clamp(h/(54*z))*(red?1.08:.86)*z
    for(let pass=0;pass<2;pass++)for(let j=0;j<count;j++){
     const p=j*PI*2/count+.25,r=9+sin(j*17+X)*1.35
     const a=X+r*cos(p)*s,b=Y+r*sin(p)*s*.65
     const width=(red?8:5)*s,height=(red?5.9:3)*s
     const k=j===0||j===1||j===count-1?4:3
     if(pass){
      oval(a,b,width,height,c[k])
      oval(a+1,b-2,width*.71,height*.61,c[k+1])
      dot(a,b-height*.8,c[6],2)
      line(X,Y,a,b,c[k-1])
     }else oval(a,b+1,width+1,height+1,c[1])
    }
    oval(X,Y,6*s,4*s,red?c[0]:'#aa5917')
    if(!red)oval(X,Y-1,5*s,3*s,'#ffac14')
    for(let j=0;j<5;j++)dot(X+cos(j*2.6)*4*s,Y+sin(j*2.6)*2*s,'#ffdd33',1+j%2)
   }
  }
  for(let i=0;i<w*.46;i++){
   const x=random(i+73)*w
   const scale=clamp((abs(x/w-.5)-.12)*4)
   if(!scale)continue
   const high=(18+random(i*9)*28)*scale*z
   blade(pad+x,H,(random(i*17)-.4)*37*z,-high,2,2+i%4)
  }
  for(const [origin,sign,list] of [[pad,1,[
   [2,76,.08,'bells'],[28,110,-.08,'oats'],[42,68,.23,'oats'],[58,49,.12,'poppy'],
   [27,46,.25,'white'],[92,50,.27,'bells'],[125,42,-.12,'bells'],[76,29,-.28,'poppy'],
   [149,21,.14,'white'],[182,45,.29,'oats'],[201,49,.37,'oats'],[218,41,.02,'bells'],[225,48,.1,'bells'],[249,34,.08,'poppy'],[278,22,-.05,'white'],[315,32,.16,'oats']
  ]],[w+pad,-1,[
   [5,96,.3,'oats'],[20,108,.1,'bells'],[45,76,-.07,'bells'],[65,59,.08,'bells'],
   [96,55,.34,'oats'],[129,74,-.27,'oats'],[54,34,-.17,'poppy'],[88,39,.05,'white'],
   [151,27,.27,'white'],[177,35,-.25,'poppy'],[216,59,-.13,'oats'],[237,46,.35,'oats'],[230,40,-.23,'white'],[279,24,-.08,'bells'],[283,33,.14,'bells'],[338,18,-.03,'white']
  ]]]){
   for(const [x,height,lean,kind] of list){
    const a=origin+sign*x*z
    spike(a,H+5*z,height*z,lean,kind)
    for(let j=0;j<4;j++)blade(a,H,(random(x*7+j)-.42)*52*z,-(j+1)*height*z*.094,2+j%2,2+j)
   }
  }
  grade(g,light)
  return {tile:g.canvas,pad,top:h-H}
 }
 function sway(g,b,w,time,wind,drift){
  const {tile,pad,top}=b
  if(!wind){g.drawImage(tile,-pad,top);return}
  for(const side of [0,1]){
   const x=side?floor(w/2)+pad:0
   const phase=time-side*1.9
   const movement=.43*sin(phase*1.76)+.23*sin(phase*3.01)+.34*sin(phase*.92)
   const d=(drift*20+movement)*wind*tile.height*.081
   let start=0,shift=round(d)
   for(let j=0;j<=tile.height;j++){
    const u=round(d*(1-j/tile.height)**2)
    if(u===shift&&j!==tile.height)continue
    g.drawImage(tile,x,start,floor(tile.width/2),j-start,x-pad+shift,top+start,floor(tile.width/2),j-start)
    start=j;shift=u
   }
  }
 }
 // Silver motes above the lake and seeds from the grasses travel with
 // the same crosswind as the kite. Never move the reflection onto a bank.
 function glints(g,state,w,t,z,scene){
  const {dot}=SceneRaster.pens(g)
  const {cx,dx,dy,apex}=scene.ground
  const night=scene.light==='night'
  const bright=1-.79*(state.rain||0)
  const spark=night?'#ace8ff':scene.light==='dusk'?'#fff6a1':'#f9ffff'
  g.save()
  for(let j=0;j<22;j++){
   const x=cx+dx*(74+sin(j*43)*32),y=apex+dy*(95+random(j+114)*18)
   const level=sin(.86*j+t*3.3)
   if(level<0||level>.96)continue
   g.globalAlpha=bright*level*.86
   dot(x,y,spark,1+dx*random(j)*12)
  }
  if((state.rain||0)<.32){
   for(let i=1;i<=13;i++){
    const q=random(i*39)
    const phase=mod(random(i+456)+t*(.043+.032*q),1)
    const a=sin(phase*PI)
    const x=w*(random(i*531)+.031*cos(i+t*.62))+scene.breeze*(2+q*2)
    const y=g.canvas.height*(.83-phase*(.12+.29*q))+sin(t*1.3+i)*z*5
    g.globalAlpha=(night?.46+.36*sin(t*3+31*i):.74)*a
    dot(x,y,night?'#eaff80':'#ffefb1',1+z*q)
    if(q>.72)dot(x+cos(phase*29),y+1,'#fffbcf',1)
   }
  }
  g.restore()
 }
 function shower(g,s,w,h,t,z,drift){
  const wet=s.rain||0
  if(wet<.025)return
  const {line}=SceneRaster.pens(g)
  g.save();g.globalAlpha=.28*wet
  for(let i=0;i<round(w*h*wet/2410);i++){
   const q=random(7*i+923),speed=.57+.52*q
   const v=mod(random(i+414)+t*speed,1.03)
   const y=round(h*v),x=round(w*mod(random(i+593)+v*(drift+.023),1))
   const l=round(z*(6+9*q))
   line(x,y,x+round((drift*4+.025)*l),y+l,'#d8eeff')
  }
  g.restore()
 }
 let scene
 function draw(g,s,w,h,t,flight={}){
  if(w<32||h<32)return
  const time=s.minute??600
  // The same hours as the meadow the kite is flown from.
  const night=time<325||time>=1110,late=night?0:WeatherArt.hour(s).night
  const wet=s.rain>.42,light=night?'night':wet?'rain':time<440||time>1030?'dusk':'day'
  const img=Discover.art('meadow')
  const key=[w,h,light,s.meadowArt,wet,img?.width].join(':')
  const z=min(w/510,h/540)
  if(!scene||key!==scene.key){
   if(scene?.w===w&&scene.h===h&&scene.light!==light)UI.dissolve(g.canvas,s.calm)
   scene={key,w,h,light,sky:above(w,h,z,light,wet),banks:cumulus(w,h,z,light,wet),
    ground:meadow(w,h,z,img,s,light),stems:bouquet(w,h,z,light),last:t,breeze:0}
  }
  const {sky,banks,ground}=scene
  const wind=flight.wind||.4,drift=flight.drift||0
  const dt=clamp((t-scene.last)*10)*.1
  scene.last=t
  if(!s.calm)scene.breeze+=dt*(87*wind*drift)
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(sky,0,0)
  const pale=ValleyDay.at(s).fog*(light==='night'?.12:.34)
  banks.forEach(({image,pad,top},i)=>{
   const shift=round(sin(scene.breeze*.021)*pad*(.18+.25*i))
   g.drawImage(image,shift-pad,top)
  })
  if(pale>.01){
   // High mist whitens the sky and its clouds, most of all near the hills.
   g.save();g.globalAlpha=pale
   g.fillStyle=wash(g,0,ground.apex,light==='night'?['#6683b466','#6683b4']:time<510?['#e8dcd566','#efdccf']:['#dfe8f066','#e6edf2'])
   g.fillRect(0,0,w,h);g.restore()
  }
  g.drawImage(ground.tile,0,ground.offset)
  if(!s.calm)glints(g,s,w,t,z,scene)
  const {fog}=ValleyDay.at(s),mist=(s.rain||0)*.18
  if(mist>.015){
   const haze=light==='night'?'#6683b4':'#afcae4'
   g.save()
   g.globalAlpha=mist
   g.fillStyle=wash(g,h*.26,h*.89,[haze+'00',haze+'7a',haze,haze+'00'])
   g.fillRect(0,h*.26,w,h*.64)
   g.restore()
  }
  if(fog>.02){
   // The same banks that lie in the valley behind the oak.
   const u=h/540,gold=light!=='night'&&(time<510||time>1020)
   g.save();g.scale(u,u);g.globalAlpha=.8
   WeatherArt.low(g,{fog},s.calm?0:t,light==='night',gold,0,w/u,w/u/2,(ground.apex+46*ground.dy)/u,118*ground.dy/u)
   g.restore()
  }
  sway(g,scene.stems,w,t,s.calm?0:wind,drift)
  if(late>.02){
   // Shade the evening down towards the night's own colours.
   g.save();g.globalCompositeOperation='multiply';g.globalAlpha=late
   g.fillStyle='#4a5c9e';g.fillRect(0,0,w,h);g.restore()
  }
  if(!s.calm)shower(g,s,w,h,t,z,drift)
  g.restore()
 }
 return {draw}
})()
