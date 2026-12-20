/* Counter plants share the two landing points of the watering can.
   The clay pots and their shadows stay put when the deck door opens. */
window.KitchenHerbs=(()=>{
 'use strict'
 const {sin,round,max,abs}=Math
 const ink='#241925',cache=new Map()
 function paint(g,key){
  const night=key==='kitchen-night'
  const {box:r,oval:o}=SceneRaster.pens(g)
  g.save();g.imageSmoothingEnabled=false
  const patch=(x,y,w,h,u,v)=>g.drawImage(g.canvas,x,y,w,h,u,v,w,h)
  // Carry the wood, fridge enamel, sill and tile into the space behind
  // moving leaves. Keep the photo on the door and the leash on the wall.
  for(let i=0;i<7;i++)patch(230,35,20,66,250+i*20,35)
  patch(230,101,20,43,250,101)
  patch(230,101,10,43,270,101)
  patch(270,190,10,36,270,144)
  r(280,103,31,16,ink)
  patch(354,104,25,16,288,104)
  for(let j=0;j<4;j++)patch(280,180,24,15,280,119+j*15)
  patch(316,121,6,9,304,118)
  for(const [x,w] of [[596,60],[813,66]]){
   patch(434,157,w,14,x,157)
   for(let i=0;i<w;i+=29)patch(661,171,Math.min(29,w-i),39,x+i,171)
  }
  function pot(x,y,w,h){
   const sun=night?'#ed8932':'#ffab4c'
   o(x+2,y+h,w+4,4,'#35172e65')
   o(x,y+h-2,w-4,3,ink)
   for(let i=0;i<h;i++){
    const a=w-2-round(i*3/h)
    r(x-a,y+i,2*a+1,1,ink)
    r(x-a+1,y+i,2*a-1,1,'#8a3424')
    r(x-a+3,y+i,a+6,1,night?'#a7471f':'#c95320')
    r(x-a+6,y+i,7,1,night?'#d76420':'#ee7726')
   }
   r(x-w+3,y+6,2*w-5,3,'#551f23')
   r(x-w,y,2*w+1,7,ink);r(x-w+1,y+1,2*w-1,5,'#c24c1b')
   r(x-w+3,y+2,w+5,3,sun);r(x-w+11,y+10,2,h-13,sun)
   o(x,y,w,4,ink);o(x,y,w-1,3,sun);o(x,y,w-3,2,'#492421')
  }
  pot(355,78,21,25)
  pot(624,202,20,23)
  pot(850,204,22,24)
  g.restore()
 }
 function grow(night){
  if(cache.has(night))return cache.get(night)
  const c=document.createElement('canvas')
  c.width=650;c.height=190
  const g=c.getContext('2d')
  g.translate(-244,-27)
  const {box:r,line:l}=SceneRaster.pens(g)
  const p=night?['#1a2123','#353722','#626027','#a3922e','#edbb41','#ffd97c']:
   ['#192c2a','#274531','#4b6b2e','#89a233','#c8cf40','#ffe98c']
  // Two planes of colour and a narrow ridge on each folded leaf.
  function leaf(x,y,dx,dy,w,lit){
   const n=max(abs(dx),abs(dy))
   for(let pass=0;pass<3;pass++)for(let i=0;i<=n;i++){
    const t=i/n,a=round(x+t*dx),b=round(y+t*dy-2*sin(Math.PI*t))
    const half=round(w*sin(Math.PI*t)**.76)
    const u=abs(dx)>abs(dy)?0:1,v=1-u
    if(pass===0)r(a-half*u-1,b-half*v-1,3+2*half*u,3+2*half*v,p[0])
    else if(pass===1){
     r(a-half*u,b-half*v,1+2*half*u,1+2*half*v,p[lit])
     r(a-half*u,b-half*v,1+half*u,1+half*v,p[lit+1])
    }else if(t>.23&&t<.81)r(a-u,b-v,1,1,p[lit+2])
   }
  }
  // Pothos follows the left edge of the freezer.
  for(const [x,y,a,b] of [[350,77,322,59],[322,59,286,88],[286,88,282,166],[293,81,267,118]]){
   l(x-1,y,a-1,b,p[0],4);l(x,y,a,b,p[3],2)
  }
  for(const [x,y,a,b,k] of [
   [344,61,17,-16,2],[356,64,27,5,2],[345,64,19,13,1],[327,62,-14,-16,1],
   [344,63,-5,-25,3],[335,56,20,-10,2],[353,61,10,24,2],[360,62,24,20,3],
   [341,64,-2,21,2],[337,59,-23,7,3],[318,60,-23,-8,2],[319,63,9,20,1],
   [307,63,-21,5,2],[295,76,-17,25,2],[294,75,-30,15,3],[303,72,9,20,2],
   [285,90,17,17,1],[281,96,-22,11,2],[279,107,-12,20,1],[286,103,11,18,2],
   [283,119,-14,16,3],[282,129,10,18,1],[282,140,-9,15,2],[282,151,5,21,2]
  ])leaf(x,y,a,b,7,k)
  // Basil grows in opposite pairs, with larger dark leaves at the foot.
  for(const x of [606,624,644])l(624,203,x,178,p[1],3)
  for(const [x,y,a,b,k] of [
   [625,183,-22,14,1],[625,181,26,11,1],[624,177,12,-16,3],[622,177,-16,-8,2],
   [614,177,-16,10,3],[638,178,14,-9,2],[634,184,18,11,2],[616,188,-12,16,2],
   [624,178,-10,12,3],[626,180,14,11,2],[625,188,3,16,2],[638,188,8,15,1]
  ])leaf(x,y,a,b,7,k)
  // Short paired needles along rosemary stems.
  for(const [x,y] of [[829,176],[844,171],[864,179],[870,188],[837,186],[854,181]]){
   leaf(850+round((x-850)*.45),204,x-850-round((x-850)*.45),y-204,4,1)
  }
  for(const [x,y,dx] of [[835,167,9],[823,177,16],[864,161,-9],[875,175,-13],[849,158,1]]){
   const a=x+dx
   l(a,204,x,y,p[0],3);l(a+1,204,x+1,y,p[3])
   for(let i=0;i<6;i++){
    const u=i*.16,b=round(x+dx*u),h=round(y+(204-y)*u)
    const k=i%2?4:-4
    l(b,h,b+k,h-6,p[0],3);l(b+1,h,b+k+1,h-5,p[i<2?4:i<4?3:2],2)
    r(b+k+1,h-5,1,2,p[i<2?5:3])
   }
  }
  cache.set(night,c)
  return c
 }
 function animate(g,s,v,t,night){
  const art=grow(night),breeze=s.calm?0:s.open.kitchen?2.8:1.2
  function sway(x,y,w,h,phase,down=false){
   const swing=breeze*(.77*sin(t*1.8+phase)+.32*sin(2.83*t+phase*.4))
   let i=0,last=0
   for(let j=0;j<=h;j++){
    const move=round(swing*(down?j/h:1-j/h)**1.6)
    if((move!==last||j===h)&&j>i){
     g.drawImage(art,x-244,y+i-27,w,j-i,x+last,y+i,w,j-i)
     i=j
    }
    last=move
   }
  }
  g.save();g.imageSmoothingEnabled=false
  sway(249,31,145,56,0)
  sway(249,87,145,93,1.4,true)
  sway(593,151,68,59,2.1)
  sway(810,145,76,63,3.4)
  g.restore()
 }
 return {paint,animate}
})()
