// Two diving ducks. The bottom row is the water surface shared with
// their ripples and reflection. Only the tip of each bill breaks it.
window.WaterBird=({id,b,l,o,p,eye,pose})=>{
 const pied=id===18,dip=pose==='dip',call=pose==='song',up=pose==='catch'
 const black='#131829',ink='#222338',navy='#263454',slate='#3d5576',
       blue='#527799',sky='#85aaca',mist='#b7cede',ice='#e5eced',
       milk='#fffbe6',wine='#642e32',rust='#a1432d',copper='#d56733',
       amber='#fd9f54',plum='#452c59',iris='#71426c',jade='#1f5259',
       teal='#328481'
 // A steep push from both feet tips the shoulders under first. The
 // folded primaries follow the back into the water, then the tail.
 if(pose==='strike'){
  p(black,-12,-20,-21,-38,-12,-35,-6,-24)
  l(slate,-19,-37,-13,-24);l(blue,-16,-35,-13,-30)
  p(ink,-22,0,-22,-9,-20,-16,-15,-23,-9,-26,-3,-26,4,-23,16,-12,20,-6,22,0)
  p(navy,-14,-21,-8,-25,1,-22,9,-15,17,-8,21,0,-6,0)
  p(pied?wine:sky,-21,0,-21,-11,-18,-17,-14,-20,-6,-13,4,0)
  p(pied?rust:mist,-19,0,-19,-12,-14,-18,-9,-17,-3,-9,5,0)
  p(pied?copper:milk,-16,-1,-17,-11,-13,-15,-10,-15,-4,-8,0,-1)
  p(slate,-8,-23,-4,-24,1,-21,10,-13,17,-3,14,-4,5,-10)
  p(ink,-10,-21,-5,-21,9,-10,13,0,0,0,-7,-13)
  l(blue,-3,-23,4,-17);l(sky,4,-18,12,-10)
  p(pied?blue:mist,-5,-16,0,-13,7,-6,8,-2,4,-4)
  l(pied?ice:milk,1,-11,5,-6,2)
  if(pied){
   l(milk,-16,-19,-14,-21,2);l(ice,6,-1,10,-2)
   l(amber,-15,-10,-10,-6);l(rust,-10,-9,-7,-5);b(amber,-13,-6,2)
  }else{
   l(milk,-10,-10,-4,-1,2);l(ice,-15,-14,-9,-14,2)
   l(ice,-18,-10,-12,-6)
  }
  l(blue,5,-19,13,-12);l(slate,13,-12,17,-6)
  l(mist,-17,-3,-15,-3);b('#bdeeff',15,-6);b(milk,16,-2,2)
  b(ice,-14,-3,2);b('#bdeeff',-18,-5);b(sky,12,-2,3)
  return
 }
 // Sculpt the back and flank separately so the white side of a
 // bufflehead stays continuous from shoulder to undertail.
 const rear=dip?-5:up?2:0
 if(pied){
  p(black,-28,-8,-40,-18+rear,-25,-15+rear,-9,-17,-19,-4)
  l(slate,-37,-17+rear,-22,-13+rear);l(navy,-34,-14+rear,-23,-10)
  p(ink,-32,-12+rear,-21,-17+rear,-7,-22,5,-22,20,-19,29,-13,31,-8,29,-3,23,0,-20,0,-27,-3,-30,-7)
  p(navy,-23,-14,-7,-21,5,-21,22,-17,29,-12,30,-7,24,-1,-17,-1)
  p(slate,3,-20,19,-19,26,-15,29,-10,26,-6,14,-4)
  p(blue,14,-18,24,-17,27,-14,29,-9,24,-11,22,-9)
  b(sky,26,-11,2);l(blue,25,-6,28,-8)
  // White badge at the black rump and a copper side panel.
  p(mist,-27,-9,-24,-12,-20,-10,-21,-7,-25,-7)
  b(milk,-25,-11,4,2);b(ice,-26,-9,3)
  p(wine,-20,-2,-21,-9,-16,-13,5,-16,11,-9,13,-1)
  p(rust,-18,-3,-19,-9,-8,-13,6,-15,11,-5,8,-3)
  p(copper,-17,-7,-13,-12,-1,-13,6,-12,9,-7,4,-8,-1,-6,1,-8,-5,-6,-5,-8,-13,-5)
  l(amber,-16,-9,-11,-11);l(amber,-6,-10,2,-12);b(copper,-10,-5,4)
  l(rust,-11,-9,-8,-8);l(copper,-8,-5,-4,-7);l(amber,3,-11,7,-10)
  l(wine,-14,-3,-6,-4);b(copper,4,-6,3)
  // Indigo speculum and two narrow, black-edged shoulder bars.
  p(black,-27,-12,-19,-18+rear,-6,-22,6,-22,14,-18,11,-11,2,-10,-4,-12)
  p(slate,-24,-14,-18,-18+rear,-7,-21,2,-22,9,-19,2,-16,-12,-16)
  l(blue,-19,-18+rear,-6,-21);b(sky,-5,-22,7)
  p('#343f78',-22,-13,-10,-16,-2,-16,1,-13,-12,-12)
  l('#5d72a6',-17,-14,-7,-15);l(mist,-20,-12,-8,-13);b(milk,-14,-13,5)
  l(black,-8,-17,0,-18,2);l(milk,-8,-18,0,-19)
  p(ice,2,-21,6,-21,8,-19,5,-13,1,-13,4,-18)
  l(milk,6,-20,4,-15,2)
 }else{
  p(ink,-21,-5,-35,-14+rear,-30,-15+rear,-16,-14+rear,-7,-8)
  l(slate,-32,-14+rear,-17,-12+rear);l(black,-29,-10+rear,-22,-8)
  p(sky,-27,-8,-22,-14+rear,-7,-18,14,-19,24,-15,28,-11,29,-7,26,-3,19,0,-17,0,-23,-3,-26,-6)
  p(mist,-23,-9,-13,-15,13,-18,24,-15,28,-10,26,-4,18,-2,-12,-2,-21,-5)
  p(ice,-19,-10,-13,-14,18,-17,25,-14,28,-9,23,-5,11,-6,12,-4,-8,-4,-17,-6)
  l(mist,-20,-8,-14,-5);b(sky,-19,-5,2);l(ice,-8,-4,0,-5,2)
  p(milk,-16,-10,-12,-14,17,-17,24,-14,27,-10,25,-9,21,-10,18,-8,10,-8,5,-6,-4,-8,-9,-7)
  l(mist,-17,-5,-8,-4);b(sky,-10,-2,8);b(mist,2,-6,6);l(milk,13,-6,21,-7)
  // The near wing is mostly folded out of sight behind the white flank.
  p(black,-27,-9,-23,-15+rear,-10,-18,2,-19,10,-17,7,-14,-8,-12,-19,-9)
  p(navy,-28,-12+rear,-19,-16+rear,-10,-18,5,-18,-1,-16,-16,-14)
  l(slate,-22,-16+rear,-11,-18);b(blue,-10,-18,5)
  l(slate,-21,-12,-10,-14);l(blue,-20,-12,-15,-13)
  p(mist,-16,-12,-10,-15,-3,-15,-8,-12)
  l(milk,-12,-14,-7,-15,2)
 }
 // Rotate the bill, eye, cheek patch and cap together about the ear.
 // Snap the ends of each run to the feather grid before rasterizing.
 const x=dip?31:call?17:up?19:pied?18:15
 const y=dip?-17:call?-33:up?-31:pied?-28:-26
 const a=dip?.61:call?-.42:up?-.17:0,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+Math.round(c*u-s*v),y+Math.round(s*u+c*v)]
 const patch=(color,...points)=>{
  const xy=[]
  for(let i=0;i<points.length;i+=2)xy.push(...at(points[i],points[i+1]))
  p(color,...xy)
 }
 const line=(color,u,v,r,t,w)=>l(color,...at(u,v),...at(r,t),w)
 const dot=(color,u,v,w,h)=>b(color,...at(u,v),w,h)
 if(pied){
  // White collar set off by two bands of blue-black velvet.
  const neck=dip?19:11
  p(black,neck-6,-19,x-10,y-1,x+8,y+1,x+8,dip?-8:-16,neck+7,-11)
  p(slate,neck-4,-19,x-9,y,x+6,y+1,x+6,dip?-10:-17,neck+7,-13)
  p(ink,neck-4,-21,neck+5,-19,neck+15,-19,neck+14,-14,neck+7,-11,neck+1,-14)
  p(ice,neck-3,-20,neck+7,-17,neck+14,-18,neck+12,-15,neck+7,-13,neck+2,-15)
  l(milk,neck+4,-16,neck+9,-15,2)
  o(navy,x,y,11,11)
  patch(slate,-10,2,-8,-5,-2,-9,6,-8,10,-4,11,0,6,8,-1,10,-5,7)
  patch(blue,-3,4,6,0,9,3,5,7,-2,8)
  line(black,-10,2,-5,-9,2)
  patch(ink,-7,-6,-4,-10,1,-11,6,-9,9,-4,3,-5,-4,-5)
  patch(rust,-11,0,-9,-7,-4,-10,2,-11,-2,-9,-7,-4,-9,1)
  line(copper,-9,-5,-4,-9,2);line(amber,-7,-7,-4,-9)
  // The field marks are separate, with dark borders around each.
  patch(black,0,-10,5,-10,10,-6,12,2,8,5,4,1,4,-5)
  patch(mist,1,-10,5,-9,10,-5,11,1,9,4,6,1,5,-5)
  patch(milk,1,-10,6,-8,9,-5,10,0,8,2,7,1,6,-4)
  o(ink,...at(-5,0),4,4);o(ice,...at(-5,0),3,3)
  o(milk,...at(-5,-1),2,2)
  line(black,-6,5,-4,10,3);line(ice,-6,5,-4,10,2)
  dot(milk,-6,6,2,3)
 }else{
  p(mist,3,-15,x-8,y,x+10,y+4,26,-12,15,-10)
  p(milk,6,-15,x-7,y,x+8,y+3,26,-13,15,-11)
  o(ink,x,y,14,14);o(black,x+1,y,13,13)
  patch(navy,-7,-10,0,-14,7,-12,12,-7,14,-2,11,5,5,9,-5,5)
  patch(jade,0,-11,6,-11,11,-7,14,-2,12,2,9,1,7,-3,2,-5)
  line(teal,3,-11,8,-9,2);line(teal,10,-7,12,-4)
  dot('#75b693',5,-11,3)
  patch(plum,-8,4,1,1,6,4,12,3,9,8,2,12,-5,10)
  line(iris,-4,5,1,7,2);line(iris,2,8,6,7);dot('#965278',1,6,3)
  // A bufflehead's white fan reaches from the nape up over the crown.
  patch(mist,-14,-4,-10,-11,-5,-14,1,-14,4,-13,0,-6,-2,0,-2,3,-10,7,-14,5,-15,1)
  patch(ice,-14,-3,-10,-10,-5,-13,2,-14,1,-9,-3,-1,-4,3,-12,5,-14,2)
  patch(milk,-14,-4,-10,-10,-4,-14,2,-14,-1,-9,-3,-6,-4,-2,-9,0,-13,1)
  line(milk,-13,-6,-9,-11);dot(milk,-6,-13,4)
  line(plum,7,7,10,4,2)
 }
 // Short bills taper to a dark nail. A narrow gap opens for the call.
 const base=pied?9:11,tip=pied?21:22
 patch(black,base,0,tip-5,2,tip+1,3,tip+1,4,tip-1,6,tip-6,6,base,5)
 patch(pied?slate:blue,base,-1,tip-4,2,tip,3,tip-1,5,base+1,4)
 line(pied?sky:mist,base+1,0,tip-2,3)
 dot(ink,base+3,2,2)
 if(call){
  line('#ee8858',base+2,5,base+6,6)
  line(black,base,5,tip-2,9,2);line(slate,base+3,6,tip-3,9)
 }
 const ex=pied?2:6
 o(pied?blue:jade,...at(ex,-2),3,3)
 dot(pied?sky:teal,ex-1,-5,3)
 eye(...at(ex,-2))
 if(up){
  // Catch the light on the wet feathers just after surfacing.
  for(const [u,v] of [[-17,-15],[-2,-17],[11,-9],[25,-6],at(tip,9),at(tip-1,15)]){
   b('#5dacc3',u,v,2,2);b('#e4ffff',u,v)
  }
 }
}
