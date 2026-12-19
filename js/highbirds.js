/* Above the last firs. All distances are in the same pen grid as the
   rest of the field guide. A pivot at the nape leaves the eye and bill
   in register when the bird tips its head or calls. */
window.HighBird=({id,b,l,o,p,eye,pose,flap=0,blink})=>{
 const osprey=id===11,finch=id===16,raven=id===17,nut=id===15
 const air=pose==='flight',dip=pose==='dip',call=pose==='song'
 const ink='#100f1f',tar='#17182b',slate='#25253d',indigo='#323556',blue='#4f5d7e',frost='#8ca7be'
 const gray='#868692',ash='#acacb1',dove='#cccdc8',pearl='#e7e4d6',ivory='#fff3d5'
 const bark='#40232d',sepia='#633631',chestnut='#925b45',tan='#cd9068',honey='#f8c485'
 const berry='#9f3651',rose='#d25a69',pink='#f99293',sun='#ffc39f'
 const {round,sin,cos}=Math
 function head(x,y,a){
  const dx=cos(a),dy=sin(a)
  const at=(u,v)=>[round(x+u*dx-v*dy),round(y+u*dy+v*dx)]
  const line=(c,i,j,k,m,w=1)=>l(c,...at(i,j),...at(k,m),w)
  const patch=(c,...q)=>{
   const vertices=[]
   for(let i=0;i<q.length;i+=2)vertices.push(...at(q[i],q[i+1]))
   p(c,...vertices)
  }
  const X=raven?4:3,Y=-1
  if(raven){
   // A low forehead and the heavy arched culmen flow into one another.
   o(slate,x,y,11,10)
   patch(indigo,-12,2,-10,-7,-4,-11,4,-11,10,-7,15,-4,9,1,1,-4,-4,-4)
   patch(blue,-11,-4,-6,-10,0,-11,6,-10,12,-6,4,-7,-4,-7)
   line(frost,-6,-9,-1,-10);line('#b4c1c9',0,-10,4,-10)
   line('#677e9a',-9,-4,-5,-6);line(slate,-6,-3,0,-5)
   patch(tar,-10,9,-8,1,0,-3,11,-4,14,1,11,7,5,9,0,8,-6,10)
   patch(ink,-3,3,3,-3,12,-4,20,-2,26,1,23,5,20,7,9,7,3,8)
   patch(slate,8,-4,17,-4,24,-1,27,2,26,6,24,7,24,4,20,3,11,2)
   line(blue,14,-4,21,-2);line(frost,17,-3,20,-3)
   line(ink,11,-2,15,-1);line(indigo,10,0,19,1)
   if(call){
    patch('#d78c7a',9,4,20,4,12,9,5,8)
    patch(ink,6,5,12,7,23,11,19,12,10,10,6,8)
    line(blue,9,8,17,11)
   }else line(indigo,11,5,21,4)
   line('#473c60',-6,5,-3,2);line(indigo,-4,6,0,4)
   line(blue,-7,0,-4,-2);line('#5b6590',-3,-2,2,-4)
   o(blue,...at(X,Y),3,3)
  }else if(finch){
   // Interior form. Gray curls behind the black crown, warm cheeks
   // show under the eye and the summer seed bill is almost black.
   o(sepia,x,y,11,11)
   patch(gray,-11,3,-12,-4,-7,-10,-1,-11,5,-10,10,-6,4,-5,-3,-3,-7,4)
   patch(dove,-12,-2,-8,-9,-2,-11,6,-10,10,-5,3,-5,-4,-4,-7,2,-10,4)
   line(ivory,-7,-8,-2,-10);line(pearl,-4,-6,-9,0,2)
   patch(tar,-4,-8,0,-10,6,-10,11,-6,10,-1,6,-1,4,-4,-1,-6)
   line(blue,0,-10,5,-9);line(indigo,-2,-8,6,-6)
   patch(chestnut,-10,5,-5,-3,-1,-6,5,-4,10,-2,7,6,-1,9)
   patch(bark,-7,4,-1,-1,3,-4,10,-2,10,6,1,9,-4,7,2,5)
   line(tan,-5,3,0,-3);line(honey,-2,-3,2,-4);line(chestnut,-2,4,3,2,2)
   line(tan,-6,6,0,7);line(tan,2,4,6,4)
   patch(ink,10,-4,14,-3,19,1,12,2,8,1)
   patch(tar,9,1,call?17:18,call?7:1,11,6,7,6)
   line(blue,11,-3,15,-2);line('#976e6a',10,3,14,call?5:2)
   if(call)line(rose,10,2,13,3)
   o(bark,...at(X,Y),3,3)
  }else{
   o(ash,x,y,10,10)
   patch(dove,-11,3,-10,-6,-4,-10,4,-10,10,-5,10,5,2,10,-5,6)
   patch(pearl,-10,-3,-6,-9,-1,-11,5,-10,10,-5,5,-5,0,-7,-5,-4)
   line(ivory,-6,-8,0,-10);line(ivory,1,-10,5,-9)
   patch(gray,-7,3,-3,-2,5,-3,12,-2,7,3,-1,4)
   line(pearl,-6,5,2,6,2);line(ivory,2,6,8,5)
   line(ash,-8,-1,-4,-3);line(ivory,-3,-4,5,-5)
   // The narrow chisel bill can lever an entire pine seed loose.
   patch(ink,8,-3,15,-3,28,0,10,2,7,1)
   patch(tar,8,1,call?26:28,call?5:0,15,4,8,4)
   line(blue,12,-3,24,-1);line(indigo,13,2,22,call?4:1)
   if(call)line('#d67e68',10,1,15,2)
   line(gray,-4,2,1,1);line('#6b6771',4,-3,10,-1)
  }
  eye(...at(X,Y))
 }
 function legs(){
  for(const x of [6,-6]){
   const lit=x<0
   const dark=finch?bark:tar,color=finch?'#b77669':blue
   l(dark,x+2,-14,x-1,-5,2);l(dark,x-1,-5,x+2,-2,2)
   l(dark,x,-1,x-4,0);l(dark,x+1,-1,x+6,-1);b(dark,x+7,0)
   if(lit){
    l(color,x+2,-10,x,-5);l(color,x,-5,x+2,-2)
    l(color,x+2,-2,x+5,-2);l(dark,x+2,-1,x+4,0)
    b(finch?sun:frost,x+1,-4)
   }
  }
 }
 // Separate tail profiles are legible in silhouette on the snow.
 function tail(x,y,t){
  const c=finch?bark:tar
  const a=x-t
  if(raven){
   p(ink,x+7,y-6,a+7,y-4,a,y+1,a+9,y+5,x+6,y+7)
   p(slate,x,y-5,a+6,y-4,a+2,y+1,x,y+3)
   l(indigo,a+4,y,x-3,y+1);l(blue,a+6,y-3,x-4,y-3)
   l(tar,a+9,y+4,x-5,y+4)
  }else if(nut){
   p(gray,x+7,y-7,a+3,y-5,a+1,y+2,a+2,y+6,x+7,y+4)
   p(pearl,x,y-5,a+3,y-5,a+1,y+3,a+2,y+5,x,y+3)
   l(ivory,a+1,y+3,x-4,y+1,2);l(gray,a+5,y+4,x-3,y+3)
   p(ink,x+9,y-7,a+5,y-5,a+4,y-1,a+7,y+2,x+5,y+1)
   l(indigo,a+6,y-4,x-5,y-5);l(blue,a+5,y-3,x-4,y-4)
  }else{
   p(c,x+5,y-6,a,y-4,a+4,y,a+1,y+5,x+7,y+4)
   l(chestnut,a+3,y+3,x-1,y+1);l(rose,a+2,y-4,x-3,y-5)
   l(pink,a+4,y-4,a+11,y-5);l(berry,a+4,y-2,a+15,y-2)
  }
 }
 function folded(){
  if(finch){
   p(bark,-28,-19,-18,-30,-3,-36,4,-34,8,-28,3,-23,-6,-20,-18,-19)
   for(let j=0;j<4;j++){
    const x=-26+j*4
    l(tan,x,-20,x+13,-26);l(rose,x+1,-21,x+8,-24)
    l(pink,x+9,-25,x+13,-27)
   }
   p(sepia,-20,-29,-10,-35,-1,-36,7,-34,8,-28,1,-26,-14,-25)
   l(pink,-13,-26,3,-28,2);l(rose,-14,-28,-4,-30,2)
   l(chestnut,-14,-31,-6,-34,2);l(tan,-11,-32,-4,-35)
   l(honey,-5,-35,0,-35);l(rose,-6,-32,3,-33)
   l(sun,-1,-27,4,-29)
   return
  }
  const x=raven?-37:-32
  p(ink,x,-17,x+10,-29,-9,-37,0,-36,6,-32,7,-26,1,-22,-18,-18)
  p(slate,x+2,-18,x+13,-31,1,-34,2,-26,-8,-22)
  for(let i=0;i<5;i++){
   const a=x+3+i*4
   l(ink,a,-18-i,a+11,-26-i,2)
   l(indigo,a,-19-i,a+12,-27-i)
  }
  if(nut){
   p(dove,-30,-20,-23,-29,-12,-32,-11,-29,-17,-23)
   l(ivory,-28,-22,-16,-28,2);l(ivory,-22,-26,-17,-29)
   l(gray,-22,-23,-16,-26);b(pearl,-30,-21,2)
  }
  p(tar,-19,-30,-10,-37,2,-38,9,-34,10,-28,5,-24,-3,-23,-15,-24)
  p(indigo,-15,-32,-7,-37,1,-38,8,-34,7,-29,2,-31,-6,-30)
  l(blue,-15,-32,-6,-36);l(raven?frost:ash,-6,-36,-2,-37)
  for(let j=0;j<4;j++){
   const x=-14+j*5
   l(ink,x,-25,x+6,-29);l(raven?'#555886':indigo,x+1,-26,x+5,-28)
   l(raven?'#454d79':slate,x+2,-31,x+6,-34)
  }
 }
 function perch(){
  legs()
  tail(-12,dip?-30:-19,finch?24:raven?34:29)
  if(nut){
   o(gray,0,-24,23,14);o(ash,1,-25,22,14)
   p(dove,-9,-14,10,-29,21,-35,23,-25,19,-19,12,-14,2,-12)
   l(pearl,10,-15,17,-19,2);l(ivory,17,-20,20,-24)
   if(dip){
    p(ash,-9,-37,5,-37,16,-33,30,-23,24,-12,12,-17)
    p(dove,0,-36,11,-35,26,-26,18,-26)
    l(pearl,6,-36,18,-31)
   }else{
    p(ash,-6,-36,11,call?-47:-41,23,-39,21,-23,11,-20)
    p(dove,10,-39,23,call?-47:-40,24,-30,21,-24,17,-23,18,-28,14,-25)
    l(pearl,22,-34,21,-26,2);l(pearl,17,-26,15,-24)
    l(gray,7,-34,10,-32);l(ash,15,-32,18,-28)
   }
   folded()
   if(dip)head(25,-21,.88)
   else if(call)head(15,-45,-.46)
   else head(16,-39,-.04)
  }else if(finch){
   o(sepia,1,-23,21,14);o(chestnut,3,-25,19,14)
   p(berry,-19,-20,-10,-26,1,-25,11,-18,14,-15,6,-10,-2,-10,-10,-13)
   p(rose,-17,-20,-7,-24,4,-20,9,-16,6,-14,-4,-13,-11,-15)
   l(pink,-9,-18,1,-17,2);l(sun,-3,-16,1,-15)
   l(pink,4,-13,8,-14);l(tan,8,-12,12,-14)
   for(let j=0;j<4;j++)l(berry,-14+j*5,-19,-13+j*5,-17)
   if(dip){
    p(chestnut,0,-39,15,-35,29,-26,24,-15,12,-17)
    l(tan,4,-38,17,-33)
   }else{
    p(chestnut,-6,-34,11,call?-45:-39,22,-35,21,-24,14,-17,9,-18)
    p(tan,13,-31,22,-34,22,-26,19,-21,18,-23,15,-20,16,-25,12,-24)
    l(honey,21,-29,20,-24);l(sepia,10,-25,11,-22)
    l(rose,4,-22,8,-18,2);b(pink,13,-17,2)
   }
   folded()
   if(dip)head(24,-17,1.13)
   else if(call)head(11,-42,-.47)
   else head(12,-37,.03)
  }else{
   o(ink,-2,-26,25,15);o(tar,0,-28,24,16)
   p(slate,-19,-16,4,-26,23,-29,18,-19,7,-14,3,-17,-4,-13,-7,-15)
   l(indigo,10,-17,16,-21);l('#534363',-3,-15,5,-18)
   if(dip){
    p(tar,-12,-41,3,-42,15,-39,31,-29,25,-15,8,-18)
    p(indigo,-6,-41,4,-43,13,-40,24,-32,12,-36)
    l(blue,2,-42,13,-39);l(slate,13,-22,22,-16,2)
   }else{
    const high=call?-51:-45
    p(slate,-12,-39,10,high,24,high,24,-31,18,-22,5,-29)
    p(tar,9,high,22,high,25,-31,22,-25,21,-28,18,-23,15,-27,9,-23)
    for(let j=0;j<4;j++){
     const x=10+j*4,y=-34-j
     p(j%2?ink:'#28243e',x,y-6,x+5,y,x+3,y+(call?10:7),x-1,y+3)
     l(indigo,x,y-3,x+2,y+3)
    }
    l(blue,-9,-40,4,high);l(indigo,-2,-39,5,-42,2)
   }
   folded()
   if(dip)head(26,-23,.81)
   else if(call)head(13,-49,-.34)
   else head(16,-44,.05)
  }
 }
 // The inner wing leads on the upstroke. Longer outer fingers fold at
 // the wrist on recovery. The far wing drops behind the breast.
 function wing(far){
  const n=flap%6,side=n>1&&n<5?1:-1
  const ang=osprey&&n===2?(far?-.75:.84):(far?[-.42,-.68,-.95,-.78,-.34,-.57]:[.04,.53,1.12,.56,.09,1.1])[n]
  const up=far&&n===2?-1:side
  const spread=[1,1,.98,1,.91,.71][n]*(far?.83:1)*(raven?1:finch?.82:.97)
  const chord=(finch?.73:nut?.91:1)*(n===5?.7:1)
  const fold=[.4,.18,.09,.25,.44,.68][n]
  const at=(u,v)=>{
   const bend=osprey?-Math.min(u,23)*.44+Math.max(0,u-23)*.72:0
   const sweep=Math.max(0,u-23)*fold+bend
   const x=(far?6:2)-u*spread*sin(ang)-(v+sweep)*chord*cos(ang)
   const y=-28+up*(u*spread*cos(ang)-(v+sweep)*chord*sin(ang))
   return [round(x),round(y)]
  }
  const stroke=(c,i,j,k,m,w=1)=>l(c,...at(i,j),...at(k,m),w)
  const patch=(c,...q)=>{
   const points=[]
   for(let i=0;i<q.length;i+=2)points.push(...at(q[i],q[i+1]))
   p(c,...points)
  }
  if(osprey){
   // Five long primary fingers sweep back from the hooked wrist.
   // A pale, barred underwing shows between dark tips and carpal bars.
   const brown='#342e35',coffee='#5a443d',bar='#9b7861'
   const pale=far?'#cbb9a5':'#fff9dc',shade=far?'#897774':'#e3d2b4'
   patch(brown,-3,-4,14,-7,22,-9,37,-7,39,0,32,10,21,13,6,10,-2,6)
   for(let j=6;j>=0;j--){
    const end=[43,49,51,48,45,40,35][j],base=j*2.75-8,tip=j*4-14
    patch(brown,23,base-1,36,base-1,end-5,tip-1,end,tip,end-3,tip+2,34,base+4,23,base+3)
    stroke(coffee,32,base,end-3,tip)
    stroke(bar,30,base,39,tip)
    patch(shade,22,base-1,31,base-2,end-10,tip,end-13,tip+3,24,base+3)
    stroke(pale,26,base,Math.max(29,end-12),tip)
   }
   for(let j=0;j<5;j++){
    const a=1+j*4
    patch(brown,a,0,a+5,-2,a+8,11,a+6,14,a+1,13)
    patch(shade,a,0,a+5,-2,a+7,9,a+6,11,a+1,10)
    stroke(pale,a+2,0,a+4,9)
   }
   stroke(bar,6,8,22,7);stroke(coffee,5,10,22,10)
   patch(pale,-2,-4,7,-5,21,-9,31,-8,35,-4,29,1,13,5,3,5,0,3)
   patch(brown,15,-5,22,-9,29,-8,28,-5,31,-3,25,-1,20,1,22,-3)
   stroke(coffee,23,-7,27,-6)
   stroke(bar,13,-2,16,-1);stroke(bar,8,-1,11,1)
   stroke(shade,4,-4,15,-7)
   stroke(pale,18,-8,23,-9)
   return
  }
  const base=finch?bark:ink,coat=finch?sepia:slate
  const light=finch?rose:far?slate:indigo,edge=finch?pink:far?indigo:blue
  // Flight fingers are broad and separated on the raven, conjoined and
  // tapered on the smaller birds. The nutcracker flashes a white window.
  const span=raven?[43,49,51,50,46,41,36]:finch?[45,48,46,42,39,35,31]:[41,46,47,45,41,37,33]
  patch(base,-2,-5,12,-5,22,-10,34,-9,39,-5,32,13,23,17,9,13,-1,6)
  for(let i=6;i>=0;i--){
   const t=span[i],a=-9+i*3,v=(i-2)*(raven?5.2:4.1)-4
   const m=round((21+t)/2)
   patch(base,20,a-1,m,a-2,t-7,v-1,t,v,t-2,v+1,t-8,v+3,m,a+4,20,a+4)
   stroke(coat,23,a,m,a+1,2);stroke(light,m,a,t-5,v)
   if(!far){stroke(edge,25,a,m-2,a);stroke(finch?sepia:slate,m,a+1,t-3,v+1)}
  }
  for(let i=0;i<5;i++){
   const a=3+i*4,v=11+i
   patch(base,a,-1,a+6,-3,a+9,v,a+5,v+2,a+2,v+1)
   stroke(light,a+2,3,a+5,v)
   if(!far)stroke(edge,a+3,6,a+5,v-2)
  }
  if(nut){
   patch(far?gray:dove,18,4,29,1,33,9,28,16,20,15)
   stroke(far?ash:ivory,19,5,23,14,2);stroke(far?ash:ivory,26,4,29,10,2)
   stroke(far?ash:ivory,24,5,26,13)
  }
  patch(coat,-2,1,2,-6,11,-7,22,-11,31,-9,25,-4,23,2,14,5,8,7)
  patch(far?base:light,1,-4,11,-8,22,-11,30,-9,22,-7,19,-4,8,-1)
  for(let i=0;i<4;i++){
   const a=i*5+2
   stroke(far?base:light,a,-1,a+3,4-i)
   stroke(far?light:edge,a+1,-2,a+4,1-i)
  }
  if(!far){
   stroke(edge,5,-6,20,-10);stroke(finch?sun:frost,18,-10,24,-10)
   if(finch){stroke(pink,8,6,22,1,2);stroke(sun,9,5,14,4)}
  }
 }
 function fishHawk(){
  const brown='#342e35',coffee='#6d5240',bar='#ac8260',milk='#fff9dc',sand='#e3d2b4'
  wing(true)
  // Barred fan, with curled feet tucked up to the belly.
  p(brown,-13,-31,-41,-33,-43,-21,-16,-21)
  p(sand,-13,-30,-40,-32,-40,-22,-16,-22)
  l(milk,-39,-25,-21,-24,2)
  for(let j=0;j<4;j++)l(coffee,-38+j*5,-31,-39+j*5,-23,2)
  p(coffee,-28,-30,-10,-36,6,-36,20,-33,17,-23,-19,-21)
  l(bar,-23,-32,-8,-35);l(brown,-15,-32,-1,-33,2)
  p('#aab8bf',-9,-25,-20,-21,-24,-22,-20,-18,-12,-19,-5,-21)
  l(ink,-20,-18,-22,-20);l(blue,-17,-19,-13,-19)
  p(sand,-17,-24,-5,-30,13,-29,24,-24,13,-17,1,-17,-9,-20)
  p(milk,-13,-24,0,-30,19,-29,21,-24,14,-19,4,-18,-6,-21)
  for(let j=0;j<4;j++)l(bar,11+j*3,-25,10+j*3,-22-j)
  // White crown, long dark eye stripe and a downturned hook.
  p(milk,9,-32,18,-38,26,-38,32,-35,33,-28,30,-23,17,-21,8,-25)
  l(sand,9,-32,15,-35,2);l(sand,20,-22,29,-25)
  l(coffee,15,-33,21,-37);l(coffee,21,-34,25,-36)
  p(brown,7,-26,17,-30,24,-33,33,-33,32,-29,25,-29,13,-24)
  l(ink,11,-26,23,-31,2)
  o('#fddb46',27,-31,3,3);eye(27,-31)
  p(ink,31,-32,36,-31,40,-28,40,-25,37,-22,37,-26,32,-27)
  l(blue,33,-31,38,-29);b('#8ca7be',33,-30,2)
  wing(false)
 }
 function fly(){
  wing(true)
  tail(-14,-24,raven?33:nut?28:21)
  o(finch?sepia:nut?gray:ink,0,-26,finch?22:26,11)
  o(finch?chestnut:nut?ash:slate,2,-28,finch?21:25,11)
  if(raven){
   p(tar,-12,-18,4,-24,23,-27,29,-23,22,-22,18,-19,17,-21,10,-17,5,-19)
   l(indigo,-12,-18,0,-16);l('#473c60',4,-16,15,-20)
   l(indigo,-17,-33,-12,-36);l(indigo,-11,-36,3,-37)
   l(blue,-16,-34,-9,-37);l(frost,-9,-37,-6,-38)
   l(tar,-12,-32,-5,-34);l(tar,-18,-30,-14,-31)
  }else if(nut){
   p(dove,-13,-18,6,-25,23,-29,27,-22,16,-18,3,-16)
   l(ivory,4,-17,15,-19);l(pearl,18,-20,25,-23,2)
   l(dove,-19,-31,-10,-36);l(ivory,-12,-35,-6,-37)
   l(gray,4,-19,8,-20);l(dove,-12,-20,-8,-18)
   l(pearl,-5,-16,0,-16);l(ash,10,-21,14,-23)
  }else{
   p(rose,-19,-24,-9,-26,1,-24,12,-19,4,-16,-6,-16,-14,-19)
   l(pink,-11,-19,2,-17,2);l(sun,-8,-18,-3,-17);l(tan,10,-18,16,-21)
   l(sepia,-17,-30,-10,-32);l(tan,-14,-34,-6,-37)
   l(rose,-16,-28,-13,-27,2);l(honey,-10,-36,-3,-38)
   l(berry,-15,-21,-12,-22);l(berry,-9,-21,-5,-20)
  }
  head(finch?19:24,-30,-.03)
  wing(false)
 }
 if(osprey)fishHawk()
 else if(air)fly()
 else perch()
}
