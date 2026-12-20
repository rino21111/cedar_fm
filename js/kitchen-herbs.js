/* Recover the wall and worktop behind the three living plants. */
window.KitchenHerbs=(()=>{
 'use strict'
 function paint(g){
  g.save();g.imageSmoothingEnabled=false
  const patch=(x,y,w,h,u,v)=>g.drawImage(g.canvas,x,y,w,h,u,v,w,h)
  // Carry the wood, fridge enamel, sill and tile into the space behind
  // moving leaves. Keep the photo on the door and the leash on the wall.
  for(let i=0;i<7;i++)patch(230,35,20,66,250+i*20,35)
  patch(230,101,20,43,250,101)
  patch(230,101,10,43,270,101)
  patch(270,190,10,36,270,144)
  // Continue the freezer's steel edge around the upper left radius.
  patch(230,101,19,39,277,101)
  g.save();g.translate(679,0);g.scale(-1,1)
  g.drawImage(g.canvas,369,101,30,23,369,101,30,23)
  g.restore()
  for(let j=0;j<4;j++)patch(280,180,24,15,280,121+j*15)
  patch(315,117,8,13,303,117)
  for(const [x,w] of [[596,60],[813,66]]){
   patch(434,157,w,14,x,157)
   for(let i=0;i<w;i+=29)patch(660,171,Math.min(29,w-i),39,x+i,171)
  }
  // Drop the old painted pots too, in case of a differently shaped
  // hand-thrown pot. Continue the marble in its original direction.
  for(const [x,w] of [[602,52],[819,63]]){
   for(let i=0;i<w;i+=16)patch(886,210,Math.min(16,w-i),19,x+i,210)
  }
  g.restore()
 }
 return {paint}
})()
