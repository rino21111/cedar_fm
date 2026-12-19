/* Golden eagle. The wrist leads a stroke, the long outer primaries
   follow it. The view is just below the crossing bird, into the sun. */
window.GoldenEagle=({b,l,o,p,pose,flap,blink})=>{
 const deep='#231c29',ink='#37232a',quill='#4b2d2c',sepia='#684032'
 const chest='#58352d',russet='#875137',oak='#98603f',amber='#be743b'
 const nape='#d99451',sun='#ffdb87',slate='#45404b',grey='#968781'
 const {round}=Math
 if(pose==='flight'){
  const frame=flap%6
  const wrist=[0,-6,-12,-2,9,6][frame],tips=[0,-6,-16,-6,18,12][frame]
  const belly=[0,1,2,0,-2,-1][frame]
  const root=-25+belly
  const X=(x)=>x>0?x*.91:x
  const Y=(x,y)=>root+y+(.055*x)
  // Six barred tail feathers behind the folded feet.
  p(deep,-5,root+1,4,root+3,3,root+16,-2,root+19,-15,root+15)
  for(let i=0;i<6;i++){
   const x=-14+i*3,y=root+[14,15,16,17,17,15][i]
   l('#584346',-6+i,root+8,x,y-1,2)
   l(i%2?sepia:quill,-6+i,root+7,x,y-3)
   b('#957363',x,y,2)
  }
  p(ink,-9,root+6,4,root+7,-1,root+14,-11,root+12)
  for(const s of [-1,1]){
   // Shoulder, wrist and finger tips have independent elevations.
   const L=x=>round(X(x*s))
   const H=(x,y)=>{
    const u=Math.min(x/33,1),v=Math.max(0,(x-33)/29)
    return round(Y(x*s,y+(u-v)*wrist+v*tips))
   }
   const patch=(color,...a)=>p(color,...a.map((v,i)=>i%2?H(a[i-1],v):L(v)))
   const line=(color,x,y,u,v,w)=>l(color,L(x),H(x,y),L(u),H(u,v),w)
   patch(ink,3,-5,17,-8,30,-9,38,-8,46,-9,46,2,34,5,24,7,11,6,4,4)
   patch(sepia,4,-4,28,-9,39,-7,37,2,23,5,4,4)
   // Shallow scallops in the trailing edge of the secondaries.
   for(let i=0;i<9;i++){
    const x=7+i*3,tip=x+3+(i>5?3:0),y=[5,6,7,7,7,6,6,5,4][i]
    patch(deep,x-1,-1,x+4,-4,tip+2,y-1,tip+1,y+1,tip-2,y+1)
    line(i<2?quill:'#594046',x+1,0,tip-1,y-2,2)
    line('#76544a',x+1,1,tip,y-1)
    b('#987360',L(tip),H(tip,y-1))
   }
   // Eight splayed fingers. The outermost hooks sit just ahead of the wrist.
   patch(deep,37,-7,45,-14,48,-11,51,-5,47,2,40,1)
   const fingers=[[47,-16],[54,-19],[60,-18],[62,-12],[62,-6],[59,-1],[53,2],[48,3]]
   for(let i=fingers.length-1;i>=0;i--){
    const [x,y]=fingers[i],start=37-i*.47,z=-8+i*1.4
    const mid=round((x+start)*.5)
    patch(deep,start-3,z,start+4,z-3,mid,z-2,x-5,y+2,x,y,x-5,y+5,mid,z+2,start,z+2)
    line(i%2?'#68494a':'#735253',start,z+1,mid,z,2)
    line('#49353b',mid,z,x-4,y+2)
    if(i<4)line('#a1715a',start,z-1,mid,z-1)
   }
   patch(quill,2,-5,19,-9,33,-9,46,-10,36,-3,30,-1,20,0,8,2)
   patch(sepia,4,-5,21,-9,35,-8,41,-9,33,-5,19,-3,9,0)
   patch(russet,5,-6,21,-9,34,-9,31,-6,16,-6,12,-4)
   for(let i=0;i<8;i++){
    const x=9+4*i,y=i<4?-1:3-Math.floor(i*.9)
    line(i%3?sepia:russet,x-2,y-3,x+2,y)
    line('#b07851',x,y-2,x+2,y-1)
    line(ink,x+2,y,x+3,y)
   }
   line(amber,5,-6,20,-9);line('#c7824e',20,-9,34,-9)
   line(nape,6,-6,10,-7)
   line(russet,30,-7,40,-9)
   for(let j=0;j<5;j++)line(j===0?quill:chest,7+j*2,-3,10+j*2,2-j*.4)
  }
  // Breast, tucked legs and a compact forward-facing head.
  o(ink,-1,root+1,9,9)
  p(quill,-10,root-3,1,root-9,8,root-5,6,root+5,0,root+10,-8,root+6)
  o(chest,2,root,6,7)
  p(sepia,-8,root-6,-1,root-9,6,root-6,5,root+3,-2,root+6,-5,root)
  for(let i=0;i<4;i++){
   l(i%2?oak:russet,-7+i*3,root-2,-4+i*3,root+2)
   b('#ad724d',-4+i*3,root+3)
  }
  l(ink,-8,root+4,-6,root+8,2);b('#bd8140',-5,root+8,2)
  l(ink,1,root+6,0,root+10,2);b(amber,1,root+9,2)
  const x=5,y=root-6
  o(quill,x-1,y+1,7,6);o(oak,x-1,y,6,5)
  p(amber,x-9,y+1,x-6,y-4,x+1,y-6,x+6,y-3,x+1,y-2,x-4,y+3)
  l(nape,x-7,y-2,x-2,y-5,2);l(sun,x-3,y-5,x+3,y-5)
  b(nape,x-7,y,2);b('#ffe497',x-5,y-3,3)
  p(chest,x-3,y+1,x-1,y-3,x+5,y-3,x+7,y,x+3,y+5,x-1,y+4)
  b(deep,x,y-2,6,3);b('#e7aa39',x+2,y-1,2,2)
  if(!blink){b(deep,x+3,y-1);b('#ffefbd',x+2,y-2)}
  l(nape,x-1,y-3,x+5,y-2)
  b('#e59c34',x+5,y,3,3);b('#ffdc63',x+6,y,2)
  p(slate,x+7,y,x+11,y+2,x+10,y+5,x+8,y+6,x+8,y+3,x+6,y+3)
  l('#c5b2a0',x+8,y+1,x+10,y+2);l(deep,x+8,y+4,x+7,y+6)
  return
 }
 // Perched portrait for the index. The tail hangs behind the talons.
 p(deep,-16,-34,-3,-19,-19,11,-37,8)
 for(let i=0;i<4;i++){
  l(quill,-13+i*2,-14,-34+i*5,6+i,4)
  l('#826054',-18+i*3,1,-30+4*i,5+i)
 }
 for(const x of [-5,11]){
  o(quill,x-2,-16,7,11)
  l('#c28333',x-1,-9,x-1,-3,4)
  for(let i=0;i<3;i++){
   l(i===1?'#fed261':'#ca8a33',x-2,-4,x+6-i*6,-2+i,2)
   b(slate,x+6-i*6,i-1,2,3)
   b(deep,x+5-i*6,i+2,2)
  }
 }
 o(ink,-1,-34,23,28)
 o(chest,2,-35,21,24)
 p(sepia,0,-52,17,-52,22,-40,20,-24,13,-12,9,-26,0,-36)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=6+4*j+(i%2)*2,y=-34+5*i
  l(i===0?oak:russet,x,y,x+1,y+3)
  b(ink,x+2,y+2)
 }
 p(deep,1,-53,-14,-54,-25,-42,-32,-18,-34,1,-12,-9,4,-26)
 for(let i=0;i<7;i++){
  const x=-32+4*i,y=-2-i*2
  p(i%2?quill:ink,-19+i*2,-31,x+4,y,x-1,y+1)
  l('#865f50',-21+i*3,-28,x,y)
 }
 o(quill,-10,-38,15,16);o(sepia,-9,-44,14,11)
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const x=-18+i*6-j,y=-43+6*j
  p(j?chest:russet,x,y,x+4,y+1,x+1,y+6,x-3,y+7)
  l(j===0?nape:j===1?oak:'#855348',x+3,y+2,x-2,y+6)
  l(ink,x-2,y+7,x+1,y+7)
 }
 o(sepia,7,-57,17,15)
 p(oak,-12,-47,-7,-61,2,-70,16,-71,25,-64,23,-52,13,-41,7,-38,8,-47,1,-41,1,-46,-7,-41,-5,-48)
 o(amber,8,-62,15,9)
 p(nape,-10,-53,-6,-64,5,-72,14,-72,22,-67,6,-64,-4,-55)
 l(sun,-3,-66,6,-71,2);l(sun,6,-72,14,-72)
 for(let i=0;i<7;i++){
  const x=-9+i*3,y=-53-(i%3)*2
  l(i%2?nape:amber,x,y,x+4,y-9,2)
  l(russet,x-1,y+6,x+3,y-2)
 }
 p(chest,4,-54,11,-62,23,-64,26,-56,20,-44,12,-41,15,-48,8,-45)
 l(ink,8,-56,21,-61,3)
 o(deep,17,-60,5,4)
 if(!blink){
  o('#da8625',17,-60,3,3);o('#ffc85a',18,-59,3,2)
  o(deep,18,-60,2,2);b('#fff6bd',16,-61,2,2)
 }
 l(amber,9,-65,22,-62,2);l('#ffd371',12,-65,21,-63)
 p('#e99924',21,-60,29,-61,31,-55,27,-51,19,-54)
 l('#ffe273',23,-60,29,-59,2)
 p(slate,28,-60,36,-57,38,-53,36,-48,32,-45,33,-51,25,-54)
 l(grey,29,-59,35,-56,2)
 l(deep,18,-53,33,-51,2);l(deep,36,-51,32,-45)
}
