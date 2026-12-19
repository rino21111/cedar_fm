// White-tailed ptarmigan, summer coat. The flight feathers, tail and
// snowshoe feet stay white even when the mantle matches the scree.
window.Ptarmigan=function({b,l,o,p,eye,pose}){
 const dip=pose==='dip',call=pose==='song'
 const soot='#332633',umber='#5a3c39',bark='#83543f',clay='#ad7650',
       straw='#dfa467',buff='#f6d091',cream='#fff6d5',snow='#fffef1',
       blue='#b1c3cf',haze='#dee2dc',slate='#727583',bill='#151724'
 // Tarsi and splayed toes, shaded on the far foot.
 for(const x of [7,-6]){
  const fur=x>0?blue:haze
  p(slate,x-4,-13,x+3,-11,x+1,-5,x+3,-2,x+6,-2,x+7,0,x-3,0,x-2,-4)
  p(fur,x-3,-11,x+2,-9,x,-5,x+2,-3,x+5,-2,x+1,-1,x-2,-2)
  l(fur,x-1,-3,x-4,-1);l(fur,x+1,-2,x+3,-1)
  if(x<0){l(cream,x,-6,x+1,-3);b(snow,x+2,-3,3)}
  b(soot,x+6,-1,2);b(soot,x+4,0)
 }
 const t=dip?-27:-19
 p(slate,-16,-27,-36,t-2,-38,t+4,-35,t+7,-18,-12)
 p(haze,-15,-26,-35,t-2,-37,t+3,-34,t+5,-18,-16)
 l(snow,-35,t,-20,-24,2);l(blue,-35,t+3,-21,-19)
 // Deep, round breast with a cool reflected light along the underside.
 o(blue,-1,-24,25,16);b(clay,-4,-40,9);o(haze,2,-25,23,16);o(cream,5,-25,20,15)
 p(snow,2,-16,12,-22,25,-26,23,-19,17,-14,10,-12,6,-14)
 p(haze,-18,-20,-8,-16,6,-18,2,-15,-6,-13,-14,-14)
 l(blue,-13,-13,-8,-12);b(snow,1,-13,4);b(blue,4,-11,3)
 // Neck and breast barring. The bird leans from its shoulders to feed.
 const x=dip?30:call?18:19,y=dip?-15:call?-45:-40
 if(dip){
  p(clay,0,-40,13,-38,22,-34,34,-22,30,-11,20,-14,11,-24)
  p(straw,10,-38,21,-34,33,-22,24,-24)
  l(buff,18,-35,25,-30);l(umber,19,-31,25,-27,2)
  l(straw,18,-24,23,-21,2);l(umber,15,-27,20,-24)
 }else{
  p(clay,-1,-39,9,y-1,x+7,y+2,25,-25,19,-19,18,-22,13,-19,5,-26)
  p(straw,12,y+2,27,y+4,25,-27,21,-21,21,-25,16,-22,17,-27,12,-26)
  p(buff,19,y+7,27,y+3,25,-26,22,-23,23,-28,19,-26)
  l(umber,9,-32,14,-29,2);l(buff,12,-32,16,-30)
  l(umber,17,-28,20,-29);l(bark,11,-25,15,-23);b(umber,18,-24,2)
  b(straw,16,-20,2);b(bark,12,-20,2);b(clay,19,-18);b(straw,15,-17,2)
 }
 // Folded white primaries underneath the overlapping barred coverts.
 p(slate,-32,-16,-23,-27,-5,-32,11,-25,8,-20,-8,-16,-24,-14)
 p(haze,-31,-17,-17,-28,5,-25,1,-20,-19,-16)
 l(snow,-29,-18,-9,-22,2);l(blue,-25,-17,-8,-20)
 p(umber,-31,-19,-23,-30,-13,-37,-4,-40,6,-40,14,-33,14,-26,8,-22,-5,-20,-20,-19)
 p(clay,-28,-21,-22,-30,-11,-38,3,-40,10,-36,13,-30,8,-26,-9,-24)
 p(straw,-22,-30,-12,-37,-2,-40,5,-40,10,-36,2,-37,-9,-34)
 // Broken crescent markings follow the sweep of the wing.
 for(const [u,v,w] of [[-19,-31,5],[-11,-35,6],[-3,-37,5],[4,-36,4],
    [-22,-26,5],[-14,-30,6],[-5,-32,7],[5,-31,5],
    [-18,-23,6],[-9,-26,7],[1,-27,5],[8,-27,3],[-3,-23,6]]){
  l(umber,u,v,u+w-2,v+1,2);l(soot,u+2,v+2,u+w,v+1)
  l(straw,u,v-1,u+2,v);b(buff,u+w-1,v-1,2)
  b(v<-29?cream:buff,u+1,v+2,2)
 }
 l(straw,-27,-21,-21,-25);b(buff,-23,-21,3);l(cream,-13,-37,-6,-39)
 // Cap, cheek stripe and vermilion comb. Place the bill by hand in
 // each pose so its tip stays crisp even as it meets the ground.
 o(bark,x,y,10,10);b(straw,x-2,y-10,5);o(straw,x,y-1,10,9)
 p(clay,x-10,y+1,x-7,y-6,x+3,y-9,x+9,y-5,x+6,y+2,x-5,y+6)
 l(buff,x-6,y-7,x+1,y-9);b(cream,x+2,y-9,3)
 b(umber,x-5,y-5,3);b(umber,x-1,y-7,4);b(bark,x+4,y-6,2)
 const ex=x+(dip?3:4),ey=y+(dip?2:call?-3:-1)
 if(dip){
  p(buff,x-7,y+1,x-1,y+4,x+4,y+9,x-3,y+10,x-8,y+6)
  l(umber,x-6,y-2,x+3,y+4,2);l(cream,x-6,y+2,x,y+6)
  p(bill,x+1,y+8,x+6,y+7,x+7,y+12,x+5,y+15,x+4,y+12)
  l(slate,x+6,y+8,x+6,y+11)
 }else{
  p(buff,x-6,y+4,x+9,y,x+8,y+6,x+4,y+9,x-1,y+7)
  l(cream,x,y+6,x+7,y+4)
  l(umber,x-7,ey+3,ex,ey,2);l(buff,x-8,ey,ex-2,ey-3)
  l(bark,x-6,y+6,x-2,y+7);b(umber,x-4,y+4,3)
  if(call){
   p(bill,x+8,y-6,x+14,y-11,x+16,y-9,x+9,y-4)
   p(bill,x+8,y-2,x+15,y-3,x+12,y,x+8,y+1)
   l(slate,x+9,y-6,x+13,y-10);b('#e36744',x+9,y-3,2)
  }else{
   p(bill,x+8,y-1,x+13,y-1,x+16,y+1,x+15,y+4,x+13,y+3,x+8,y+3)
   b(slate,x+10,y-1,3);b(umber,x+10,y+2,4)
  }
 }
 o(umber,ex,ey,3,3);o('#a52c22',ex,ey-3,4,2)
 l('#e93a21',ex-3,ey-4,ex+2,ey-4,2);b('#ff9660',ex-2,ey-5,3)
 eye(ex,ey)
}
