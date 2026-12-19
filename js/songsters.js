// Pacific slope. Each plate faces right. The woodpecker braces its tail
// against the same trunk (x=23) as its two pairs of opposed toes.
window.Songster=({id,b,l,o,p,eye,pose,flap=0,blink})=>{
 const tan=id===20,blue=id===21,wood=id===22
 const flight=pose==='flight',dip=pose==='dip',song=pose==='song'
 const ink=blue?'#14213f':'#171625',slate=blue?'#243769':'#252236',
  mid=blue?'#315caf':'#363449',edge=blue?'#287def':'#555669',
  sun=blue?'#51baff':'#a8afbc',ivory='#fff3d4'
 const red='#f52b28',wine='#a9132d',flame='#ff7641'
 const gold='#eeba2a',lemon='#fcd939',cream='#fff99c',amber='#c48a20'
 // The long leading edge of each arm straightens for the power stroke.
 // On recovery the wrist folds toward the shoulder before the tips rise.
 function wing(far){
  const side=far?1:-1
  if(flap===2){
   if(far){
    p(slate,3,-32,21,-38,9,-38,-8,-30)
    l(mid,3,-32,14,-36)
    return
   }
   p(slate,2,-28,-10,-30,-31,-33,-53,-30,-49,-28,-52,-27,-35,-23,-9,-23,1,-24)
   p(mid,-11,-29,-30,-32,-44,-30,-32,-28,-43,-27,-31,-25,-9,-24)
   l(edge,-18,-28,-48,-30)
   l(edge,-29,-26,-45,-27)
   l(ink,-33,-27,-49,-29)
   l(ink,-29,-25,-42,-26)
   p(wood?ivory:tan?lemon:sun,-26,-31,-14,-29,-9,-26,-11,-25,-24,-27)
   if(tan)l(ivory,-24,-26,-14,-25)
   o(mid,-7,-27,8,3)
   l(edge,-11,-29,-4,-29);b(sun,-4,-29,3)
   return
  }
  const [w,h,u,v,span]=[[-3,-23,-11,-45,21],[-7,-16,-22,-31,21],
   null,[-7,20,-15,39,21],[-8,9,-24,21,15],[-3,-9,-17,-23,16]][flap]
  const scale=(far?.78:1)*(wood?1.12:.94)
  const x=side*6,y=-27
  const wx=x+(far?14+w*.32:w)*scale,wy=y+h*scale
  const tx=x+(far?u*.18+9:u)*scale,ty=y+v*scale
  const dy=v<0?1:-1
  const lift=Math.abs(v)>20
  const make=(j)=>{
   const s=j/6
   const a=tx-span*s*(lift?1:.55)-[0,3,4,4,3,2,0][j]
   const c=ty+dy*([2,-2,-3,-2,0,4,9][j]+s*8)*(lift?1:.75)
   return [a,c]
  }
  const [sx,sy]=make(6)
  p(ink,x+7,y,x-7,y+dy*6,wx-15,wy+dy*12,sx,sy,tx,ty,wx,wy)
  for(let j=6;j>=0;j--){
   const [a,c]=make(j)
   const back=wx-j*2.6,backY=wy+dy*j*1.9
   p(far?ink:slate,back+2,backY+dy*2,a+4,c+dy*6,a,c,a-2,c+dy*3,back-3,backY+dy*7)
   l(far?slate:mid,back,backY,a,c+dy*3,2)
   if(!far){
    l(edge,back,backY,a,c+dy*3)
    l(ink,back-1,backY,a-1,c+dy*3)
   }
  }
  const under=dy*(lift?1:.6)
  p(mid,x+7,y,wx+2,wy,wx-18,wy+under*10,x-14,y+under*5)
  p(far?slate:edge,x+7,y,wx+1,wy,wx-10,wy+under*5,x-4,y+under*2)
  if(wood){
   // Pileated woodpeckers flash a white underwing in flight.
   p(far?'#bcc1c7':ivory,x+3,y,wx-1,wy+dy*2,wx-11,wy+under*10,x-12,y+under*5)
   l('#a8afbc',wx-12,wy+under*10,x-13,y+under*5,2)
  }else if(tan){
   l(far?amber:lemon,wx-3,wy+dy*4,x,y+dy,2)
   l(far?'#a8afbc':ivory,wx-10,wy+under*7,x-10,y+under*5,2)
  }else l(far?edge:sun,x+3,y,wx+1,wy,2)
  if(!far){
   o(mid,x+2,y,6,4)
   l(edge,x+5,y,x+2,y-dy*3,2)
   l(sun,x+2,y-dy*3,x,y-dy*3)
   for(let i=0;i<3;i++){
    l(mid,wx-3-i*3,wy+dy*(3+i*2),wx-6-i*3,wy+dy*(2+i*2))
    b(edge,wx-3-i*3,wy+dy*(2+i*2),2)
   }
  }
 }
 if(flight){
  wing(true)
  const t=wood?-44:-40,y=-23+[3,1,-1,-3,0,3][flap]
  p(slate,-8,-33,t,y-5,t+1,y+6,-12,-20)
  l(edge,t+2,y-4,-12,-30,2);l(mid,t+2,y+1,-9,-26,2)
  l(ink,t+1,y+4,-10,-24)
  if(blue)l(sun,t+3,y-4,-10,-31)
  o(wood?ink:tan?amber:'#7ac9f0',1,-25,23,10)
  o(wood?mid:tan?lemon:sun,4,-27,21,10)
  p(wood?slate:tan?cream:'#e5f2ec',-16,-21,2,-21,18,-25,10,-18,1,-15,-10,-17)
  l(ink,-11,-17,-18,-16,2);l(ink,-8,-17,-15,-14)
 }
 if(wood){
  // Neck stretches forward to strike. The white stripe follows it
  // from behind the eye down to the shoulder in all four poses.
  const x=flight?21:dip?-2:song?-9:-7,y=flight?-32:dip?-42:song?-54:-50
  if(!flight){
   p(ink,-15,-17,-6,-15,23,18,20,19,4,13,-9,1)
   p(mid,-9,-14,-6,-13,19,16,6,10)
   l(edge,-5,-7,18,15);l(ink,-5,-3,18,16)
   for(const [k,h] of [[7,-12],[2,0]]){
    p(slate,k,h-9,k+6,h-10,19,h-1,16,h+1,k,h-3)
    l(edge,k+4,h-6,17,h-1,2);l(mid,15,h-1,22,h,2)
    l(edge,18,h-1,21,h-6,2);l(slate,22,h-6,23,h-5)
    l(edge,19,h,21,h+4,2);l(slate,22,h+4,23,h+3)
    b(sun,20,h-3);b(sun,18,h,2)
   }
   o(ink,-2,-23,16,21)
   p(slate,-13,-34,0,-44,8,-35,14,-27,14,-20,11,-15,3,-10)
   p(mid,5,-34,13,-28,14,-23,13,-17,7,-14,10,-26)
   l(edge,11,-27,12,-24)
   p(ink,3,-17,11,-24,14,-12,10,-5,13,-1,7,1,2,-1,-4,-7)
   p(slate,8,-17,11,-21,13,-17,11,-11,8,-8,10,-4,2,-8)
   p(ink,-16,-31,x-11,y-1,x+8,y-2,11,-28,2,-18)
   p(ivory,x-7,y+1,x+5,y+4,-1,-34,5,-28,-4,-30,-11,-37)
   p(mid,x+2,y+7,x+7,y+5,11,-29,4,-34)
   // Folded wing runs down the mantle into the stiff tail.
   p(ink,-17,-34,-9,-37,-3,-34,1,-29,2,-20,-1,-8,5,6,-6,2,-17,-12,-20,-23)
   p(mid,-18,-29,-15,-34,-7,-35,-3,-32,0,-24,-6,-15,-14,-19)
   p(edge,-18,-26,-15,-33,-10,-35,-5,-34,-10,-32,-15,-26)
   l(sun,-14,-33,-11,-34)
   for(let j=0;j<4;j++){
    const a=-16+j*4,h=-21-j
    l(mid,a,h,a+10,-1-j,3)
    l(j===3?slate:edge,a,h+1,a+9,-2-j)
    l(ink,a+2,h,a+10,-3-j)
   }
   l(slate,-14,-24,-10,-21,2);l(edge,-10,-23,-7,-19,2)
   b(edge,-7,-26,3);b(sun,-12,-29,2)
  }else{
   p(ink,0,-34,17,-39,29,-30,14,-20)
   p(ivory,0,-32,15,-34,20,-29,3,-28)
  }
  o(ink,x,y,11,10)
  p(slate,x-10,y+3,x-8,y-7,x+5,y-9,x+10,y-5,x+9,y+3,x,y+7)
  // Long, swept scarlet crest and narrow white face stripes.
  const h=song?5:0
  p(wine,x-10,y,x-18,y-4,x-14,y-5,x-22,y-11-h,x-13,y-10-h,
    x-16,y-15-h,x-5,y-12,x+4,y-10,x+10,y-3,x+2,y-5,x-10,y-2)
  p(red,x-12,y-3,x-19,y-10-h,x-11,y-9-h,x-15,y-14-h,
    x-3,y-11,x+5,y-9,x+9,y-4,x,y-6)
  l(flame,x-13,y-13-h,x+2,y-10);b('#ffbe70',x+1,y-10,3)
  l(wine,x-15,y-8-h,x-8,y-5);l(flame,x-13,y-8-h,x-8,y-7)
  p(ivory,x-10,y,x-5,y-4,x+5,y-6,x+10,y-3,x+5,y-3,x-2,y-2,x-8,y+2)
  p(ivory,x-9,y+3,x+7,y+1,x+10,y+2,x+4,y+4,x-2,y+7)
  l(red,x+1,y+5,x+9,y+3,2);b(flame,x+6,y+4,2)
  p(ivory,x+1,y+7,x+9,y+5,x+6,y+10,x+4,y+11)
  o('#caa555',x+4,y-1,3,3);eye(x+4,y-1)
  const v=song?y-10:dip?y+1:flight?y+3:y-2
  p(slate,x+8,y-2,x+25,v,x+9,y+4)
  l(sun,x+9,y-2,x+24,v-1)
  l(edge,x+10,y,x+23,v)
  l(ink,x+9,y+2,x+25,v)
  if(song){
   p('#d85741',x+9,y+1,x+17,y-1,x+9,y+4)
   p(slate,x+9,y+5,x+23,y,x+10,y+2)
   l(edge,x+10,y+5,x+22,y)
  }
  if(flight)wing(false)
  return
 }
 if(!flight){
  for(const x of [6,-6]){
   l(ink,x-3,-12,x,-3,2);l('#a77162',x-1,-6,x,-2)
   l(ink,x,-3,x+6,0);l(ink,x,-2,x-3,0);l(ink,x,-1,x+4,0)
   b('#d39973',x+1,-2,2)
  }
  const t=dip?-27:blue?-7:-9
  p(slate,-13,-29,-41,t,-40,t+7,-35,t+6,-32,t+7,-8,-15)
  l(mid,-39,t+4,-16,-19,2);l(edge,-40,t+1,-14,-26,2)
  l(blue?sun:'#7a7a7d',-39,t+1,-15,-26)
  l(ink,-36,t+6,-11,-17)
  const a=dip?4:0
  o(tan?amber:'#75a9d6',a,-23,blue?17:19,15)
  o(tan?gold:'#97d3eb',a+3,-25,17,16)
  p(tan?lemon:'#b8e6f6',-10,-17,2,-37,18,-36,19,-20,11,-13,4,-11,-8,-14)
  p(tan?cream:'#e5f2ec',-12,-16,1,-13,10,-16,15,-22,19,-24,16,-17,9,-12,0,-11)
  l(tan?gold:'#76b5da',-4,-12,4,-11);b(ivory,5,-13,4)
  p(tan?lemon:sun,-6,-34,11,-43,19,-37,19,-23,7,-16,-10,-21)
  p(tan?'#fff370':'#86d5ff',8,-34,19,-35,20,-26,17,-22,11,-20,14,-23,6,-22)
  b(tan?cream:'#b1e1ff',15,-25,2);b(tan?gold:'#549cea',9,-25,3)
  // Two curved covert bars for the tanager, electric blue edging on
  // each of the bluebird's longer, slightly steeper flight feathers.
  const d=blue?2:0
  p(slate,-30,-13+d,-23,-28,-13,-36,0,-39,7,-34,7,-23,0,-17,-16,-14+d)
  p(mid,-26,-16+d,-17,-31,-10,-37,2,-38,5,-33,5,-26,-1,-22)
  p(ink,-27,-14+d,-16,-27,0,-28,3,-21,-7,-17,-21,-14+d)
  for(let k=0;k<4;k++){
   l(mid,-27+k*4,-15+d,-13+k*5,-28+k*2,2)
   l(blue?edge:'#646077',-26+k*4,-15+d,-12+k*5,-28+k*2)
  }
  p(tan?ivory:sun,-19,-25,-11,-25,1,-28,5,-27,1,-24,-8,-22,-16,-23)
  p(mid,-18,-27,-12,-34,3,-37,5,-30,-6,-26)
  p(tan?lemon:edge,-16,-31,-9,-34,3,-36,4,-32,-3,-31,-11,-30)
  l(tan?cream:sun,-13,-32,-7,-34);b(tan?cream:'#9cdfff',-6,-34,3)
  l(tan?edge:sun,-12,-36,-3,-38);b(edge,-9,-28,2)
  if(blue){
   l('#215b9c',-8,-25,1,-28,2);l(mid,-15,-23,-6,-24,2)
   p(edge,-2,-35,3,-38,8,-34,7,-27,4,-24,0,-30)
  }
 }
 // Forehead, lores and cheek. Keep the shape of the bill distinctive
 // as the head tips down to inspect a branch or back to sing.
 const x=flight?21:dip?20:song?9:11,y=flight?-30:dip?-24:song?-43:-38
 const brow=tan?flame:'#429bfc',cheek=tan?'#e84923':'#2554a6'
 o(tan?'#d37f22':edge,x,y,11,10)
 o(cheek,x+1,y-1,10,9)
 p(brow,x-11,y+2,x-10,y-5,x-5,y-10,x+4,y-10,x+10,y-6,x+3,y-6,x-6,y-2)
 l(tan?'#ffac3e':sun,x-9,y-6,x-4,y-9,2)
 l(tan?cream:'#a2e5ff',x-5,y-10,x+2,y-10)
 if(tan){
  p(gold,x-10,y-5,x-6,y-7,x-8,y-2,x-6,y+1,x-3,y+7,x-8,y+5)
  l(lemon,x-9,y-3,x-8,y+2)
  p('#f65623',x-6,y-4,x+2,y-8,x+10,y-5,x+8,y+1,x+2,y+6,x-3,y+2)
  l(red,x-4,y-1,x+3,y-2,2);l('#b73821',x-2,y+2,x+3,y+3,2)
  l(flame,x,y+6,x+4,y+5);b('#ffb125',x-3,y-6,3)
 }else{
  p(edge,x-8,y-1,x-1,y-6,x+8,y-6,x+7,y+4,x+2,y+8,x-3,y+6)
  l(sun,x-6,y-4,x+2,y-7);l('#1a3474',x-6,y+2,x+8,y-1,2)
  l('#336ac4',x-5,y+3,x+2,y+5,2)
  b('#2c81e8',x+1,y+7,4)
 }
 const ex=x+(dip?5:4),ey=y+(dip?3:song?-3:-1)
 o(tan?'#8c2c25':'#102447',ex,ey,3,3)
 if(blue)l('#96d8fb',ex-1,ey+3,ex+2,ey+3)
 eye(ex,ey)
 const v=y+(dip?12:song?-10:1),u=x+(dip?14:tan?20:19),h=y+(dip?5:song?-4:0)
 const horn=tan?'#f1bc82':slate
 p(tan?'#8a5747':ink,x+8,h-2,u,v,x+8,h+(tan?5:3))
 p(horn,x+8,h-(tan?3:2),x+12,h-2,u,v,x+9,h+(tan?2:1))
 l(tan?ivory:'#7f97ad',x+9,h-2,u-2,v-1)
 l(tan?'#784839':ink,x+9,h+(tan?2:1),u,v)
 if(song){
  p('#d85741',x+9,h+1,x+14,h-1,x+10,h+4)
  p(horn,x+9,h+5,u-2,h+3,x+10,h+2)
  l(tan?'#8a5747':ink,x+10,h+5,u-2,h+3)
 }
 if(flight)wing(false)
}
