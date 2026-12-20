/* The west settle, garden corner and woven thresholds. Keep the deck's
   native pixel grid for the chair struts, textile patterns and fern cels. */
window.DeckFurnishings=(()=>{
 'use strict'
 const {round,abs,sin,min,max,hypot}=Math
 const ink='#1c1221',shade='#190e2385'
 function settle(g,night){
  const {box:r,oval:o,line:l}=SceneRaster.pens(g)
  const [deep,dark,oak,cedar,honey,sun]=night?
   ['#251527','#4b282a','#713621','#a94923','#df802b','#ffb952']:
   ['#45202a','#773326','#aa5028','#d87833','#f79e47','#ffdd86']
  const [navy,blue,blueHi,tan,cream,light]=night?
   ['#161529','#302539','#684855','#944e33','#cb8c5b','#ffd985']:
   ['#1c1d34','#35415a','#677a8a','#b77c51','#f0c182','#fff0ba']
  // The paired fans lean back. Cut each plank on its own rake and
  // follow the grain down to the low horizontal rail behind the pads.
  o(198,399,103,12,shade);o(175,407,48,6,shade)
  for(const start of [117,180]){
   for(let i=0;i<5;i++){
    const x=start+13*i,y=294+[11,4,0,2,7][i],lean=24-2*i-(start===117?0:5)
    for(let j=0;j<66;j++){
     const u=x+round(lean*j/66),b=j<3?(3-j):0
     r(u+b,y+j,14-b*2,1,ink)
     if(j===0)continue
     r(u+b+1,y+j,11-b*2,1,j<3?sun:i%2?oak:cedar)
     r(u+b+1,y+j,2,1,j>13?honey:sun)
     r(u+11-b,y+j,1,1,dark)
     if(j>4&&j<27&&j%18!==6)r(u+6+sin(j*.3+i),y+j,1,1,i%2?cedar:oak)
     if(j>6&&j<11+i)r(u+5,y+j,1,1,honey)
    }
    r(x+9,y+20,2,2,deep);r(x+9,y+20,1,1,sun)
   }
  }
  function leg(x,y,end,w){
   o(x+w/2,end,w*.93,2,'#120a1dc9')
   r(x,y,w,end-y,ink);r(x+1,y,w-2,end-y-2,deep)
   r(x+4,y,w-5,end-y-3,oak);r(x+w-3,y,2,end-y-3,dark)
   r(x+4,y,1,end-y-6,honey);if(w>8)r(x+7,end-14,1,8,dark)
   r(x+w/2,y+6,3,3,deep);r(x+w/2,y+6,2,1,sun)
  }
  leg(125,369,399,11);leg(242,359,391,10)
  // Front apron. A broad stripe wraps around the edge of the pad.
  for(let j=0;j<145;j++){
   const x=137+j,y=369-round(.079*j),inset=max(0,4-min(j,144-j))
   r(x,y-2,1,28,ink);r(x,y+15,1,9,oak)
   r(x,y+15,1,3,dark);r(x,y+18,1,1,cedar)
   if((j+7)%53<28)r(x,y+21,1,1,dark)
   r(x,y-6+inset,1,21-inset*2,ink)
   const a=((j+round(j/21))%22)<11
   for(const [z,h,c] of [[-4,4,a?blueHi:cream],[0,4,a?blue:light],[4,1,a?blueHi:cream],[5,5,a?blue:cream],[10,3,a?navy:tan]]){
    r(x,y+z,1,h,c)
   }
  }
  // Two gingham pillows, with a piped edge, pinched corners and dimples.
  function pillow(x,y,tilt){
   for(let col=0;col<72;col++){
    for(let row=-7;row<37;row++){
     const j=row+round(col*.082-.65*sin(col*.12)),d=min(j,35-j)
     const i=col-round(tilt*j+1.2*sin(j*.23))
     const pad=d<3?0:d<6?1:d>11?0:2
     const a=i-pad,b=54-pad-i,edge=min(a,b,d)
     if(edge<0)continue
     const pattern=round(i/10)%2+round((j+.032*i)/8)%2
     const low=j>27||a<4||b<3||edge<2
     let c=(low?[tan,blue,navy]:[light,blueHi,blue])[pattern]
     if(edge===0)c=ink
     else if(edge===1)c=(j<22&&a<b)?light:deep
     else if(j===4||a===5)c=pattern===2?blueHi:light
     else if((a<11||b<8)&&(j===7||j===26))c=pattern===2?navy:tan
     r(x+col,y+row,1,1,c)
    }
   }
  }
  pillow(132,332,.37);pillow(205,326,.13)
  leg(276,346,400,12);leg(147,358,412,15)
  for(const [x,y] of [[118,347],[256,334]]){
   for(let j=0;j<39;j++){
    const v=y+round(j*.17),k=min(j,38-j)
    r(x+j,v,1,10,ink);r(x+j,v+1,1,5,honey)
    r(x+j,v+6,1,3,oak);r(x+j,v+5,1,1,sun)
    if(k>2&&k<15)r(x+j,v+2,1,1,cedar)
   }
  }
  // A fringed throw hangs over the near arm, following its bevel.
  for(let i=0;i<29;i++){
   const end=48+round(1.4*sin(i*.5)),x=116+i,y=343+round(i*.22)
   for(let j=0;j<=end;j++){
    const u=x-min(5,round(.15*j)),low=i%7<2
    const c=j===0||j===end||!i||i===28?deep:
     j===28||j===30||j>=38&&j<=41?(low?navy:blue):
     j<=5?light:low||i<3?tan:cream
    r(u,y+j,1,1,c)
   }
   if(i%3===1)l(x-5,y+end+1,x-6,y+end+4+i%4,i%2?cream:tan,2)
  }
  // Coffee stand, including the rear stretcher visible between its feet.
  o(319,405,28,5,shade)
  for(const [x,end] of [[300,402],[319,400],[333,407],[311,411]])leg(x,371,end,8)
  for(const [y,c] of [[0,ink],[1,cedar],[2,oak],[3,dark]])l(318,396+y,334,393+y,c)
  for(let i=0;i<46;i++){
   const x=298+i,y=360+round(abs(i-19)*.19),h=13-round(abs(i-16)*.32)
   r(x,y,1,h+6,ink);r(x,y+1,1,h,honey);r(x,y+h+1,1,3,oak)
   r(x,y+h,1,1,sun);r(x,y+1,1,1,sun)
   if(i%10===5)r(x,y+2,1,h-1,cedar)
   if(i%10===4)r(x,y+1,1,h,sun)
   if(i%9<6)r(x,y+h+2,1,1,dark)
  }
 }
 function mat(g,x,blue,night){
  const {line:l,box:r}=SceneRaster.pens(g)
  const [edge,base,mid,hi,wool,light]=blue?
   night?['#15132c','#19274c','#243965','#39557f','#946651','#db9465']:
         ['#282138','#34445a','#425f7b','#638499','#e5a561','#ffdaa0']:
   night?['#231029','#5e211d','#863220','#a94925','#ac6140','#d48760']:
         ['#421d23','#a0381c','#c55320','#e57229','#eba452','#ffdfa0']
  // Woven bands flare out towards the viewer. Mirror the stepped
  // diamonds across the centre so the motif stays under the threshold.
  for(let i=0;i<52;i++){
   const w=111+round(i/6),y=670+i
   r(x-w-13,y+2,w*2+27,3,shade)
   r(x-w-1,y,2*w+3,1,i?edge:ink)
   if(!i)continue
   for(let j=-w;j<=w;j++){
    const a=w-abs(j),u=round(abs(j)*111/w)
    const d=abs(u%34-17)+abs(22-i)*1.55
    let c=i%4===0?base:(i+2*j)%11===0?hi:mid
    if(a===0||a===2||i===1)c=edge
    else if(a===1||i===2)c=light
    else if(a===16||a===17||a>=22&&a<=26)c=i%3?light:wool
    else if(a===10||a===30||i===5||i===39)c=base
    else if(a>31&&(d<4||d>=11&&d<=14))c=d<4?wool:hi
    r(x+j,y,1,1,c)
   }
   if(i%5===1)for(const s of [-1,1]){
    const u=x+w*s,v=u+(10+i%4)*s
    l(u,y+1,v,y+3,edge,2);l(u,y,v,y+2,wool,2)
    l(u,y+2,v-2*s,y,light);r(v,y,2,4,wool)
   }
  }
 }
 function garden(g,night,img){
  const {box:r,oval:o}=SceneRaster.pens(g)
  // Keepsakes draws the rain barrel, frog and ripples as a single unit.
  // Throw the whole clay pot, right down to the foot ring behind the
  // watering can. Only the can moves when the player lifts it.
  HousePlants.enamel(g.canvas,img)
  const clay=night?['#301421','#612221','#96391f','#cb4f20','#f17a2d','#ffad47']:
   ['#371a24','#6f2722','#9d3c26','#c95729','#eb7330','#ffa84e']
  o(2429,404,45,7,shade)
  o(2429,399,31,10,ink);o(2429,398,29,9,clay[1])
  for(let j=-40;j<=40;j++){
   const x=2429+j,arc=round(8*Math.sqrt(1-(j/40)**2))
   const tone=j< -32?1:j< -24?3:j< -11?4:j<5?3:j<17?2:j<27?1:0
   const y=333+arc
   if(abs(j)<34){
    const h=min(61,(34-abs(j))*10)
    r(x,y,1,h+2,ink);r(x,y+1,1,h,clay[tone])
    r(x,y+1,1,4,clay[max(0,tone-1)])
    if(h>39){
     r(x,y+28,1,1,clay[max(0,tone-2)])
     r(x,y+29,1,1,clay[min(5,tone+1)])
     r(x,y+31,1,h-31,clay[max(0,tone-1)])
    }
    if(h>56)r(x,y+56,1,1,clay[tone])
   }
   r(x,y-12,1,15,ink)
   if(abs(j)<39)r(x,y-11,1,12,clay[tone])
   if(j> -33&&j<22)r(x,y-11,1,1,clay[tone+1])
  }
  o(2429,321,40,8,ink);o(2429,321,38,7,clay[5]);o(2429,322,36,5,clay[0])
  r(2408,331,5,2,clay[5]);r(2415,331,2,1,clay[5])
  for(const [cx,cy,h] of [[81,350,64],[2365,351,54]]){
   const colors=night?['#47252a','#904129','#cf6a2b','#ffc358']:['#613335','#ad6240','#d7894c','#ffcd78']
   o(cx,cy+h,31,5,shade);o(cx,cy+h-4,21,5,ink)
   o(cx,cy+h-5,19,4,colors[1])
   for(let j=1;j<h-6;j++){
    const w=round(27+4*sin(j*.077)-j*.085)
    r(cx-w-2,cy+j,2*w+5,1,ink)
    for(let i=-w;i<=w;i++){
     const u=cx+i,v=cy+j,a=round(i*i*.009)+j
     let b=i< -22||i>16?0:i< -13||i>7?1:i< -5?3:2
     if(a<19||a>h-11)b=max(0,b-1)
     else if(a===22||a===38||abs(i%12)+abs(a-30)===5)b=b===0?1:b-1
     else if(abs(i%12)+abs(a-30)<3)b=min(3,b+1)
     r(u,v,1,1,colors[b])
     if(a===39||a===h-10||a===23)r(u,v,1,1,colors[min(3,b+1)])
     if(i===-12&&(j<21||j===24||j===25||j===36))r(u,v,2,1,'#ffdf9e')
    }
   }
   o(cx,cy+5,31,10,ink);o(cx,cy+5,29,9,colors[1])
   o(cx,cy,31,8,colors[3]);o(cx,cy,29,7,ink)
   r(cx-14,cy+9,9,1,colors[2]);r(cx-12,cy+10,4,2,colors[3])
   r(cx+8,cy+9,9,1,colors[0])
  }
 }
 // Fold each leaflet around a bright central vein. The two back ranks
 // of fronds stay on the frame so they also show through the door.
 function foliage(g,x,y,flowers,night,front){
  const {box:r,oval:o,line:l}=SceneRaster.pens(g)
  const [deep,dark,mid,sage,lime]=night?
   ['#171d23','#303722','#667021','#b79320','#ffdd47']:
   ['#132932','#174033','#4f842c','#8fad28','#efda58']
  function blade(a,b,u,v,c){
   l(a-1,b-1,u-1,v-1,front?deep:dark,4)
   l(a,b,(a+u)/2,(b+v)/2,dark,3)
   l(a,b,u,v,c,2)
   if(front&&c!==dark)l((a+u)/2,(b+v)/2,u,v,c===sage?lime:sage)
  }
  if(flowers){
   for(const d of (front?[-28,-7,14,33]:[-46,-26,-5,21,42])){
    const h=(front?37:65)+round(16*sin(d*.2-1.2))
    const a=x+d,b=y-h
    l(x+d*.53,y,a,b,dark,3);l(x+d*.53,y,a,b,sage)
    for(let i=1;i<=8;i++){
     const u=x+d*(.53+.047*i),v=y-h*.095*i
     for(const sign of [-1,1])blade(u,v,u+sign*(10+4*sin(i+d)),v-6+4*sin(i+sign),i%3===0?sage:mid)
    }
    for(let j=0;j<8;j++){
     const u=a+(j%2===0?-1:1)*min(4,(8-j)*.7)-d*j*.022,v=b+13-j*3
     o(u,v,4,4,'#601828');o(u,v-1,3,3,j%2?'#d63722':'#af2f24')
     r(u-2,v-3,3,3,'#ff7424');r(u-1,v-3,2,1,'#ffda68')
     if(j%3===0)r(u+2,v-4,3,2,'#ff4e1f')
    }
   }
   return
  }
  if(!front)o(x,y-7,23,12,deep)
  const arcs=front?[[-50,6,66],[-24,-50,60],[15,-72,71],[45,-32,69],[33,11,57],[-8,22,34]]:
   [[-58,-26,52],[-45,-52,54],[-6,-54,53],[30,-53,54],[50,-12,52],[-39,17,50],[10,14,40]]
  for(const [dx,dy,h] of arcs){
   const tx=x+(x<100?dx:min(41,-dx)),ty=y+dy
   const px=t=>x+(tx-x)*t,py=t=>y-2*h*t*(1-t)+dy*t*t
   let u=x,v=y
   for(let j=1;j<=9;j++){
    const t=j*.1,a=px(t),b=py(t),len=hypot(a-u,b-v)
    const m=(a-u)/len,n=(b-v)/len,k=9-4*t
    for(const side of [-1,1]){
     blade(a,b,a+k*(m-n*side),b+k*(n+m*side),front&&side<0&&j>2?sage:j<4?dark:mid)
    }
    l(u,v,a,b,front?(j<3?mid:j<6?sage:lime):mid);u=a;v=b
   }
   blade(u,v,tx,ty,front?sage:mid)
  }
 }
 const plants=[[2429,323,true],[81,350,false],[2365,351,false]]
 const leaves=new Map()
 function paint(g,night,img){
  settle(g,night);mat(g,161,false,night);mat(g,2008,true,night)
  garden(g,night,img)
  for(const [x,y,flowers] of plants)foliage(g,x,y,flowers,night,false)
 }
 function animate(g,s,v,t,night){
  g.save();g.scale(.75,.75);g.imageSmoothingEnabled=false
  if(!leaves.has(night))leaves.set(night,plants.map(([x,y,flowers])=>{
   const art=document.createElement('canvas')
   art.width=144;art.height=144
   const p=art.getContext('2d')
   p.translate(72-x,112-y)
   foliage(p,x,y,flowers,night,true)
   return art
  }))
  plants.forEach(([x,y],i)=>{
   const cel=leaves.get(night)[i]
   const sway=s.calm?0:(1.4+(s.rain||0)*1.7)*(sin(t*1.8+i)+.55*sin(t*3.1+i*9))
   let top=0,dx=round(sway)
   for(let j=1;j<=144;j++){
    const shift=round(sway*min(1,max(0,108-j)/65))
    if(shift===dx&&j<144)continue
    g.drawImage(cel,0,top,144,j-top,x-72+dx,y-112+top,144,j-top)
    top=j;dx=shift
   }
  })
  if(s.cup==='deck'&&!s.discover?.pottery?.cups?.length){
   const {box:r,oval:o}=SceneRaster.pens(g)
   o(319,365,12,3,ink);o(319,364,11,3,'#ffefbf')
   o(327,356,5,5,ink);o(327,356,4,4,'#f5d297');o(327,356,2,2,'#572f26')
   r(311,352,15,11,ink);r(312,352,13,10,'#cc9460');r(313,352,9,10,'#ffecbb')
   o(318,352,7,2,'#fff1bf');o(318,352,6,1,'#593025')
  }
  g.restore()
 }
 return {paint,animate}
})()
