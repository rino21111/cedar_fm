/* Lake field drawings, all registered at the fish's midline. The dorsal,
   anal, pelvic and pectoral rays, jaw and markings are species-specific. */
window.FishArt=(()=>{
 'use strict'
 const ink='#21182a', pearl='#fff9d5', black='#150e20'
 const W=224,H=160,cache={},extents={},profiles={}
 const {sin,cos,PI,round,abs,min,max}=Math
 const ice=['364266','7b98b9','bcebf8','fffde7']
 const flame=['6d2731','d84825','ff9c35','ffdd87']
 const moss=['25343d','526336','afa95d','ffe690']
 const bronze=['482529','9b5330','e38f33','ffe289']
 const lake=['1f273b','345872','76a7b0','f3edcc']
 const cyan=['1f1e52','404ca9','4ad2eb','c3ffff']
 const violet=['402349','8b559e','df9bc4','fff2cb']
 const blush=['433243','a86465','e3a688','fff3b3']
 // Longitudinal stations [x, upper contour, lower contour]. Fin arrays give the
 // base and tip positions of a fan. All distances are native cel pixels.
 const species={
  brook:{
   body:[[2,-1,3],[9,-7,10],[26,-13,17],[52,-21,23],[84,-25,25],[115,-22,20],[151,-14,14],[173,-11,10],[183,-10,10]],
   coat:'122233 173939 245953 427860 699155 b99e44 eb772a ffb450 9e453a',
   head:[23,-6,5,46,21,32,6],fins:moss,low:flame,
   sails:[[71,-19,113,-16,86,-42,93,-42,99,-39,105,-35,111,-32,118,-30,121,-30],
    [149,-12,166,-9,160,-22,165,-22,168,-20,164,-16]],
   lower:[[124,15,153,10,134,36,141,35,147,31,154,26,159,23,162,22],[87,20,104,18,102,36,110,35,115,31,117,26,117,23]],
   arm:[45,8,47,14,57,10,67,15,75,23,70,24,61,22,54,20],
   tail:[177,-9,177,9,218,-28,222,-24,221,-17,219,-10,218,-4,218,3,219,11,221,18,222,25,218,29]},
  pumpkinseed:{
   body:[[2,0,4],[9,-6,11],[24,-21,26],[52,-39,41],[84,-47,46],[111,-43,42],[136,-33,32],[159,-19,20],[179,-12,12]],
   coat:'243041 20514b 2c796d 66a375 c0b653 f4ab34 ff801b ffd05e bd5f27',
   head:[29,-9,7.5,59,35,20,7],fins:lake,low:flame,
   sails:[[49,-34,120,-33,53,-47,60,-58,69,-65,78,-68,86,-67,94,-64,101,-61,108,-57,114,-54,120,-51],
    [110,-34,159,-16,128,-57,136,-58,145,-55,152,-49,158,-42,162,-36,163,-31,162,-25,159,-21]],
   lower:[[105,36,156,18,111,52,124,58,134,58,145,54,154,49,160,42,161,35,159,30,159,25],[53,31,70,30,77,56,88,55,93,49,94,44]],
   arm:[58,10,64,20,76,6,92,4,112,3,100,10,89,18,77,22,67,22],
   tail:[176,-11,176,11,217,-34,222,-30,222,-24,218,-15,214,-8,212,-2,213,7,218,18,222,26,222,31,218,33]},
  kokanee:{
   body:[[2,-2,3],[11,-5,10],[29,-12,16],[45,-19,20],[59,-30,24],[82,-35,26],[113,-27,22],[151,-14,13],[177,-9,9],[185,-10,10]],
   coat:'341c38 79183b c12337 e83927 f86b37 e84227 d0231f b03a32 5f2630',
   head:[26,-6,5,49,22,37,6],face:['#243132','#5b723a','#a4a34a','#f2bf73'],fins:bronze,low:blush,
   sails:[[73,-26,113,-21,85,-55,91,-54,97,-49,102,-44,107,-39,114,-35,120,-33,124,-33],
    [146,-11,160,-9,155,-22,160,-22,163,-20,162,-17]],
   lower:[[126,14,152,10,140,36,146,32,151,28,156,24,161,20],[87,19,105,18,104,37,112,36,117,31,120,26]],
   arm:[47,7,50,15,62,10,74,15,82,22,74,23,65,22,56,19],
   tail:[179,-8,179,8,218,-31,222,-29,219,-21,212,-10,205,-3,205,2,214,13,220,22,222,30,217,31]},
  tiger:{
   body:[[2,-1,3],[10,-8,11],[27,-14,17],[55,-22,24],[87,-26,25],[123,-21,21],[149,-15,14],[174,-10,10],[184,-10,11]],
   coat:'211a2b 513929 907036 c4994b efb659 fed382 fbe79d fff7cb c59867',
   head:[24,-6,5,46,22,34,6],fins:bronze,low:flame,
   sails:[[73,-19,114,-16,87,-43,94,-42,101,-38,107,-34,114,-31,119,-30,122,-30],
    [148,-12,164,-9,158,-22,165,-21,164,-17]],
   lower:[[125,14,153,10,138,34,144,32,151,27,155,23,159,21],[87,19,103,18,103,37,112,36,118,30,119,26]],
   arm:[44,8,48,14,55,9,65,12,74,18,77,24,70,25,61,22,54,20],
   tail:[179,-9,179,9,218,-29,222,-25,220,-15,216,-7,215,0,217,10,221,18,222,24,219,28]},
  mirror:{
   body:[[2,5,9],[9,-1,13],[26,-11,21],[42,-23,28],[62,-36,35],[84,-40,38],[117,-34,33],[147,-21,22],[171,-13,12],[184,-13,12]],
   coat:'291e2a 573322 864921 b16a2e d6943f ecb753 fde69a ffecc0 bc7252',
   head:[27,-5,5,50,24,21,10],fins:bronze,low:bronze,
   sails:[[64,-32,152,-13,74,-59,80,-59,85,-52,90,-48,97,-46,105,-44,113,-41,122,-38,130,-35,138,-31,144,-28,149,-25,154,-23]],
   lower:[[123,22,154,13,134,44,141,42,148,35,155,30,159,28,160,26],[79,30,99,28,91,47,99,47,106,44,112,38]],
   arm:[48,10,52,18,61,14,73,20,84,26,81,31,73,32,65,29,56,25],
   tail:[178,-11,178,11,218,-37,222,-34,221,-28,216,-18,209,-9,204,-3,204,3,210,11,219,22,222,31,220,37]},
  ghost:{
   body:[[2,0,4],[9,-3,8],[20,-3,10],[32,-10,11],[43,-12,13],[69,-15,16],[109,-17,17],[144,-15,14],[170,-8,8],[187,-7,7]],
   coat:'384768 6a89a2 97c9d7 cdeae3 fffff0 f3ecf2 bdd8dc fefdf8 9b9cbb',
   head:[35,-4,4,55,13,39,4],fins:ice,low:ice,
   sails:[[135,-11,173,-6,149,-33,155,-33,163,-29,170,-24,175,-19,178,-14,179,-10]],
   lower:[[141,11,173,5,154,30,161,29,167,24,175,18,179,14,180,11],[95,14,106,12,106,26,113,26,119,21,121,18]],
   arm:[55,5,58,10,66,7,76,11,81,16,77,18,71,17,63,14],
   tail:[183,-6,183,6,219,-26,222,-24,220,-18,213,-10,204,-2,204,2,215,12,220,19,222,23,219,25]},
  perch:{
   body:[[2,0,3],[6,-4,7],[13,-10,14],[33,-21,22],[64,-31,30],[92,-31,29],[123,-26,24],[151,-16,16],[172,-10,10],[185,-10,10]],
   coat:'21273b 26543d 778739 b4ab3b f9bf36 ffd452 fff8b5 e6984f 764239',
   head:[24,-6,6,48,23,24,7],fins:moss,low:flame,
   sails:[[52,-25,103,-26,55,-41,60,-51,67,-55,74,-55,81,-53,87,-50,93,-46,98,-42,102,-39,106,-39,107,-33],
    [107,-23,147,-13,122,-46,128,-45,134,-43,140,-40,145,-36,149,-31,151,-26,151,-23]],
   lower:[[119,21,146,14,136,38,143,35,148,30,151,25,153,20],[53,25,69,24,70,42,77,41,83,37,84,34]],
   arm:[47,8,55,15,59,9,71,11,80,14,85,18,78,20,70,21,64,20],tail:[178,-9,178,9,221,-29,221,-24,218,-17,214,-10,210,-4,209,0,210,4,214,10,218,17,221,24,221,29]},
  bass:{
   body:[[2,-4,1],[6,-6,11],[12,-12,17],[31,-20,27],[59,-32,33],[85,-35,33],[110,-31,30],[138,-23,22],[161,-14,15],[182,-12,12]],
   coat:'241e31 424233 827332 b38b39 cf9c47 ebbb67 ffe0a0 f4cc91 966041',
   head:[27,-9,6,58,29,34,8],fins:bronze,low:bronze,
   sails:[[48,-23,114,-23,55,-40,64,-49,71,-53,78,-51,85,-49,93,-46,101,-42,107,-39,111,-35,116,-34],
    [106,-24,153,-16,120,-43,128,-47,136,-48,144,-46,151,-42,156,-37,158,-31,158,-25,156,-22]],
   lower:[[112,22,148,15,122,37,132,43,142,41,149,38,154,32,155,26,153,22],[62,25,76,24,78,42,88,43,93,39,94,34]],
   arm:[57,9,61,18,71,7,83,8,91,12,96,17,92,21,83,23,72,22],tail:[178,-11,178,11,216,-34,222,-31,221,-23,218,-15,213,-6,213,0,215,8,220,19,222,27,220,33,214,34]},
  bluegill:{
   body:[[2,0,4],[7,-4,9],[18,-15,21],[42,-35,37],[72,-49,49],[95,-50,50],[121,-44,43],[145,-31,30],[164,-17,18],[181,-12,12]],
   coat:'171e36 164550 347369 7c9747 cbad43 ec9b25 fd7921 ffe79f ad5e38',
   head:[29,-9,8,56,35,19,7],fins:lake,low:bronze,
   sails:[[45,-29,123,-37,51,-51,59,-63,68,-70,79,-73,90,-71,100,-67,109,-63,117,-58,124,-55],
    [113,-38,160,-17,130,-62,138,-62,146,-59,153,-54,158,-48,163,-41,165,-33,164,-27,161,-23]],
   lower:[[102,38,157,19,112,55,124,61,135,61,145,58,154,52,160,45,163,38,163,31,159,25],[53,28,73,31,82,59,94,61,101,58,99,55]],
   arm:[56,9,63,21,70,7,86,7,104,10,119,14,99,22,83,26,69,24],tail:[176,-10,176,10,217,-35,222,-31,222,-25,218,-17,213,-10,210,0,213,10,218,17,222,25,222,31,217,35]},
  rainbow:{
   body:[[2,-1,4],[9,-6,10],[17,-10,14],[33,-15,18],[63,-23,24],[98,-24,22],[125,-20,18],[156,-13,13],[182,-9,9]],
   coat:'14203a 205453 4a8b7b 8cb297 d1c7a8 eed0b2 fdf8df e2dbcd 90787e',
   head:[21,-5,5,40,18,27,6],fins:lake,low:blush,
   sails:[[73,-18,113,-15,86,-39,91,-40,97,-39,103,-36,108,-32,113,-29,117,-27,120,-26],
    [148,-12,164,-9,157,-21,163,-20,166,-17,162,-15]],
   lower:[[126,15,151,9,139,32,144,31,149,27,154,23,158,21],[91,19,105,18,112,33,116,30,118,26,117,23]],
   arm:[41,7,45,14,51,7,60,10,70,16,73,20,66,20,58,20,50,17],tail:[175,-8,175,8,220,-28,222,-23,220,-15,215,-8,211,-3,211,3,215,8,220,15,222,22,220,27]},
  lantern:{
   body:[[2,-1,3],[10,-7,10],[29,-14,17],[53,-21,22],[86,-26,24],[121,-21,20],[150,-13,13],[171,-8,8],[182,-9,8]],
   coat:'151638 202963 294c9c 227bb6 4ac5dd aba3d5 d9d9fd d5ffff 678bb7',
   head:[22,-6,5.5,43,19,29,6],fins:cyan,low:violet,
   sails:[[70,-17,115,-15,84,-41,88,-45,96,-43,103,-38,109,-34,115,-31,121,-29,125,-29],
    [144,-12,163,-8,154,-23,161,-21,165,-18,165,-16]],
   lower:[[125,16,149,8,140,33,145,32,152,26,158,23,161,22],[84,19,100,19,106,34,114,34,119,29,120,25]],
   arm:[44,6,47,14,53,7,62,11,72,16,76,22,68,21,59,19,52,17],
   tail:[176,-8,176,8,218,-34,222,-30,220,-22,213,-13,206,-4,206,3,213,12,220,22,222,30,217,33]},
  lake:{
   body:[[2,-2,4],[16,-11,15],[38,-19,22],[72,-26,27],[112,-24,24],[150,-15,16],[181,-10,10]],
   coat:'10182e 1a3939 29525d 3c666a 538276 839683 c2c6a0 e4e3bc 837558',
   head:[25,-7,6,49,22,35,6],fins:lake,low:blush,
   sails:[[75,-19,116,-17,89,-43,97,-43,105,-40,111,-36,117,-32,123,-30,126,-29],
    [152,-11,167,-8,160,-21,166,-20,169,-17,166,-15]],
   lower:[[130,15,155,10,145,37,151,35,156,29,159,24,161,20],[87,21,102,20,105,38,113,35,119,29,118,24]],
   arm:[47,9,49,15,57,10,69,13,77,20,81,25,72,24,61,22,54,19],tail:[178,-8,178,8,220,-30,222,-26,217,-17,209,-9,204,-3,204,3,209,9,217,17,222,26,220,30]},
  pike:{
   body:[[2,0,3],[7,-3,6],[19,-3,9],[31,-10,11],[39,-11,12],[68,-14,15],[94,-16,16],[125,-16,14],[148,-13,13],[171,-7,7],[187,-6,6]],
   coat:'182638 1f3a38 375943 607438 718244 949854 e1c97b f8e4af 987847',
   head:[35,-4,4,53,12,37,4],fins:bronze,low:flame,
   sails:[[137,-10,172,-5,151,-30,158,-30,165,-27,171,-22,175,-17,177,-13,178,-11]],
   lower:[[142,10,173,5,157,26,163,26,170,21,174,17,178,12,178,10],[94,12,107,11,108,26,115,25,120,22,121,19,120,16]],
   arm:[54,5,56,10,65,6,75,10,80,15,78,20,71,17,62,14],tail:[183,-5,183,5,219,-26,222,-23,220,-17,214,-9,207,-2,207,2,214,10,220,16,222,23,219,26]},
  walleye:{
   body:[[2,-1,3],[16,-12,14],[35,-18,23],[75,-27,26],[109,-24,23],[140,-17,17],[168,-10,10],[184,-9,9]],
   coat:'232438 304337 5e7037 90973f c7a545 e6c05f ffdc80 fff1c5 c49660',
   head:[26,-6,6.2,51,20,33,6],fins:moss,low:bronze,
   sails:[[51,-19,100,-18,56,-42,62,-49,69,-54,75,-55,80,-53,86,-50,91,-46,96,-43,101,-41,105,-37,105,-33],
    [109,-19,148,-10,119,-39,125,-38,131,-34,137,-30,143,-28,149,-24,154,-22,157,-21]],
   lower:[[119,17,149,11,136,32,143,31,149,27,155,21,157,18],[55,20,73,19,77,37,83,36,89,31,89,27]],
   arm:[51,7,54,14,67,8,80,11,91,16,85,19,73,20,62,18],tail:[181,-8,181,8,220,-30,222,-26,218,-19,212,-10,205,-3,205,3,212,10,218,19,222,26,219,30]},
  catfish:{
   body:[[2,-2,3],[10,-10,11],[31,-16,19],[63,-23,24],[95,-22,24],[128,-15,17],[160,-11,12],[182,-9,9]],
   coat:'172139 2c4059 425f73 587989 789797 97b2a9 e2dbc1 fff3d5 a6897e',
   head:[22,-5,4,44,19,28,7],fins:lake,low:lake,
   sails:[[48,-18,81,-16,60,-45,64,-45,69,-40,74,-33,79,-29,85,-26,89,-26],[134,-11,163,-8,148,-22,154,-23,160,-22,166,-19,165,-16]],
   lower:[[101,18,162,8,121,35,131,34,141,32,151,28,159,22,165,18,168,15],[74,19,89,18,92,32,102,30,106,26,106,23]],
   arm:[41,8,45,13,50,9,59,13,69,20,77,27,78,31,66,30,55,24],tail:[179,-8,179,8,221,-32,222,-28,217,-21,209,-11,202,-4,202,4,209,10,217,20,222,28,220,32]},
  sturgeon:{
   body:[[2,1,3],[17,-3,6],[26,-9,12],[52,-16,17],[78,-18,17],[111,-16,15],[146,-11,11],[175,-7,6],[190,-11,1],[203,-19,-9]],
   coat:'22233c 375077 6888ac abccd2 d7e6dc fff5cb fffbdf f3dfb8 8c7b80',
   head:[30,-5,3.6,46,14,33,6],fins:lake,low:lake,
   sails:[[133,-9,168,-6,147,-26,154,-28,161,-27,167,-24,172,-20,175,-15,176,-13]],
   lower:[[150,8,170,4,161,20,166,20,171,16,174,13,174,10],[108,12,125,9,123,23,129,23,138,19,140,16]],
   arm:[44,7,48,12,56,7,67,11,85,23,90,27,78,27,64,23,54,18],tail:[176,-6,177,6,222,-37,220,-29,215,-21,207,-11,201,-4,200,2,209,10,215,17,212,18]}
 }
 const known=id=>Object.prototype.hasOwnProperty.call(species,id)
 const mix=(a,b,k)=>a+k*(b-a)
 // Join the profile stations with a cubic along the back and belly.
 function bounds(s,x){
  const sections=s.body
  let j=0
  while(j<sections.length-2&&sections[j+1][0]<x)j++
  const a=sections[j],b=sections[j+1],d=b[0]-a[0],t=max(0,min(1,(x-a[0])/d))
  function at(h){
   const p=sections[j-1]||a,n=sections[j+2]||b
   const l=(b[h]-p[h])/(b[0]-p[0]),r=(n[h]-a[h])/(n[0]-a[0])
   return mix(a[h],b[h],t*t*(3-2*t))+d*t*(1-t)*mix(l,-r,t)
  }
  return [at(1),at(2)]
 }
 function spread(id){
  if(extents[id])return extents[id]
  const s=species[id]
  const ys=[...s.sails,...s.lower,s.arm].flatMap(a=>a.filter((_,i)=>i%2))
  const tail=s.tail.filter((_,i)=>i%2)
  // Include the outermost tips across all poses, including the barbels.
  const top=min(...ys,min(...tail)-6)
  const bottom=max(...ys,max(...tail)+6,id==='catfish'?34:0)
  return extents[id]=[top-2,bottom+2]
 }
 function ratio(id){
  const [a,b]=spread(known(id)?id:'perch')
  return (b-a)/W
 }
 function paint(id){
  const s=species[id],tile=document.createElement('canvas')
  tile.width=W;tile.height=H
  const c=tile.getContext('2d')
  c.translate(0,H/2)
  c.lineJoin='round';c.lineCap='round'
  let seed=912
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const dot=(x,y,r,h,color)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);c.fill()
  }
  function shape(points,color,edge,w=1){
   const p=typeof points==='string'?new Path2D(points):points
   if(color){c.fillStyle=color;c.fill(p)}
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
  }
  function line(x,y,u,v,color,w=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  const spot=(x,y,color,w=1,h=1)=>{
   c.fillStyle=color;c.fillRect(round(x),round(y),w,h)
  }
  const coat=s.coat.split(' ').map(h=>'#'+h)
  const [ex,ey,r,g,h,jaw,jy]=s.head
  const [first,last]=[s.body[0][0],s.body[s.body.length-1][0]]
  function fin(a,palette,spines=false){
   const [x,y,X,Y,...tips]=a,n=tips.length/2
   const [lo,mid,hi,rim]=palette.map(h=>'#'+h)
   const x0=(x+X)/2,y0=(y+Y)/2
   const grad=c.createLinearGradient(x0,y0,tips[2*(n>>1)],tips[2*(n>>1)+1])
   for(const [f,color] of [[0,lo],[.25,mid],[.6,hi],[.88,mid],[1,lo]])grad.addColorStop(f,color)
   const p=new Path2D()
   p.moveTo(x,y)
   for(let i=0;i<n;i++){
    const u=tips[i*2],v=tips[i*2+1]
    if(i){
     const px=(u+tips[2*i-2])/2,py=(v+tips[2*i-1])/2
     if(spines)p.lineTo(px-1,py+4)
     else p.quadraticCurveTo(mix(px,x0,.075),mix(py,y0,.075),u,v)
    }
    p.lineTo(u,v)
   }
   p.lineTo(X,Y);p.closePath()
   shape(p,grad,ink,1.9)
   c.save();c.clip(p)
   for(let i=0;i<n;i++){
    const t=i/(n-1),u=tips[i*2],v=tips[i*2+1]
    const ax=mix(x,X,t),ay=mix(y,Y,t),side=a===s.tail?0:.55
    line(ax,ay,u,v,lo+'dd',2)
    line(ax+side,ay+.6,u+side,v+.6,rim+'da',1)
    if(a===s.tail&&i){
     line(ax,ay,(u+tips[2*i-2])/2,(v+tips[2*i-1])/2,lo+'99')
    }
   }
   if((id==='rainbow'||id==='pike'||id==='walleye')&&a!==s.arm&&a.length>13){
    for(let i=0;i<67;i++){
     const t=random(),u=tips[2*(i%n)],v=tips[2*(i%n)+1]
     dot(mix(mix(x,X,t),u,random()),mix(mix(y,Y,t),v,random()),1.1,.94,ink+'a2')
    }
   }
   if((id==='brook'||id==='tiger')&&a!==s.tail&&(a===s.arm||s.lower.includes(a))){
    line(x+3,y,tips[0]+3,tips[1],ink,3.4)
    line(x+1,y,tips[0]+1,tips[1],'#fffbe8',2.7)
   }
   if((id==='perch'||id==='walleye')&&spines)dot(X-2,Y-10,6,6,ink+'cc')
   if(id==='bluegill'&&a===s.sails[1])dot(151,-39,8,7,ink)
   if(id==='walleye'&&a===s.tail)dot(218,29,11,7,pearl)
   c.restore()
   line(x,y,tips[0],tips[1],rim,1)
  }
  fin(s.tail,s.fins)
  s.sails.forEach((a,i)=>fin(a,s.fins,i===0&&['bass','bluegill','pumpkinseed','perch','walleye'].includes(id)))
  s.lower.forEach(a=>fin(a,s.low))
  if(id==='sturgeon'){
   for(let x=53;x<175;x+=11){
    const y=round(bounds(s,x)[0])
    shape('M'+x+' '+(y+2)+'l9 -6 -1 6Z','#daedec',ink,1.2)
   }
  }
  const body=new Path2D()
  for(let x=first;x<=last;x++)body.lineTo(x,bounds(s,x)[0])
  for(let x=last;x>=first;x--)body.lineTo(x,bounds(s,x)[1])
  body.closePath()
  shape(body,coat[1],ink,2.8)
  c.save();c.clip(body)
  for(let x=first;x<=last;x++){
   const [a,b]=bounds(s,x),d=b-a
   const v=c.createLinearGradient(0,a,0,b)
   ;[0,.09,.25,.38,.5,.66,.79,.93,1].forEach((k,i)=>v.addColorStop(k,coat[i]))
   c.fillStyle=v;c.fillRect(x,Math.floor(a)-1,1,Math.ceil(d)+3)
   if(x>g*.82){
    if(id==='rainbow'){
     const v=c.createLinearGradient(0,-d*.15,0,d*.25)
     for(const [y,color] of [[0,'#e0266200'],[.32,'#dc2559bd'],[.57,'#fd5771e0'],[.72,'#ff8c88b3'],[1,'#ffa99a00']])v.addColorStop(y,color)
     c.fillStyle=v;c.fillRect(x,-d*.16,1,d*.45)
    }
    if(['perch','bass','bluegill','walleye'].includes(id)){
     const stripe=id==='perch',n=stripe?6:id==='bluegill'?6:10
     const k=(x-g+3)/(last-g)*n
     const l=k+.08*sin(4*k),bottom=mix(.54,.84,abs(sin(13*round(l))))
     for(let y=round(a);y<b;y++){
      const z=(y-a)/d
      const depth=bottom-z
      let bnd=abs((l+.05*sin(9*z)+.03*sin(16*z+6*k))%1-.5)
      if(id!=='perch')bnd+=.15*sin(18*k+30*z)+.16*random()
      let alpha=min(1,max(0,depth*8))*min(1,max(0,(.35-.25*z-bnd)*11))
      if(stripe)alpha*=.86
      else alpha*=(id==='bluegill'?.48:.56)
      c.globalAlpha=alpha
      spot(x,y,stripe?'#123331':'#37213a')
     }
     c.globalAlpha=1
    }
   }
  }
  if(id==='pumpkinseed'){
   // Alternating mosaics of turquoise and vermilion between the ribs.
   for(let x=57;x<180;x+=6){
    const [a,b]=bounds(s,x)
    for(let row=0;row<7;row++){
     const v=(row+.5)/7,u=x+(row%2)*3+random()*3
     const y=mix(a,b,.1+.67*v)+sin(x*.21+row*.37)*3+random()*2.2
     const r=(b-a)*(.017+random()*.014)
     dot(u,y,2.65,r,'#933939c4')
     dot(u,y-.5,2.3,r*.83,row<3?'#ff9944':'#ee4f12')
     spot(u-1,y-1,'#ffde79',2)
     if(row<5&&random()>.16)dot(u+3,y-r-1,1.5,1.1,'#80eadb')
    }
   }
  }
  if(id==='brook'||id==='tiger'){
   // Warped bands fork into worm tracks. Brook trout have a pale web
   // confined to the crown, tiger trout carry dark bands down the flank.
   const tiger=id==='tiger'
   for(let x=g-4;x<last;x++){
    const [a,b]=bounds(s,x)
    for(let y=round(a);y<round(mix(a,b,tiger?.74:.32));y++){
     const v=(y-a)/(b-a),u=x*.24+v*4+sin(v*9+x*.15)
     const w=sin(u*2+1.3*sin(x*.29-y*.57))+sin(y*.65+sin(x*.19)*2)+.75*cos(x*.68+y*.34)
     if(abs(w)<.59)continue
     const fade=(tiger?.74:.32)-v
     c.globalAlpha=min(1,fade*8)*(abs(w)>1?.93:.68)
     spot(x,y,tiger?'#291f25':'#efcd67')
    }
   }
   c.globalAlpha=1
   if(!tiger){
    for(let i=0;i<36;i++){
     const x=49+random()*130,[a,b]=bounds(s,x),y=mix(a,b,.28+.42*random())
     dot(x,y,1.9,1.55,'#ffd660d9')
    }
    for(const [x,y] of [[51,2],[61,-5],[74,5],[84,-8],[94,-2],[90,11],[109,6],[117,-6],[128,0],[137,6],[149,-4],[164,3]]){
     dot(x,y,3.55,3.3,'#2451a1');dot(x,y,2.95,2.85,'#70c7f1')
     dot(x,y,2.05,1.95,'#ea301f');spot(x-1,y-1,'#ffc679')
    }
   }
  }
  if(id==='mirror'){
   // The leather between a mirror carp's oversized scales is bare.
   // Group them under the spine, at the shoulder and near the tail.
   const scales=[[52,-9,6],[58,-17,7],[65,-23,8],[76,-27,8],[88,-30,6],[98,-29,7],
    [109,-27,6],[118,-24,7],[126,-20,6],[137,-17,5],[147,-12,5],[157,-9,5],
    [58,-1,7],[69,-10,9],[78,-17,7],[84,-6,9],[95,-12,6],[135,2,9],
    [143,-6,6],[149,6,7],[156,0,7],[165,-4,6],[166,5,6],[176,0,5],
    [83,12,6],[92,18,8],[105,19,5],[112,4,8],[126,17,5]]
   for(const [x,y,r] of scales.reverse()){
    c.save();c.translate(x,y);c.scale(r/8,r/8)
    c.rotate(.62*sin(x*.97)*cos(y*.39))
    c.globalAlpha=.66+.08*sin(x+y*.48)
    const v=c.createLinearGradient(0,-8,2,6)
    v.addColorStop(0,'#4e2d23');v.addColorStop(.3,'#95501d')
    v.addColorStop(.72,'#fdb139');v.addColorStop(1,'#ffe99f')
    shape('M-6 -3 Q3 -10 8 -3 Q12 7 0 7 Q-7 7 -6 -3',v,'#5a301f',1.5)
    shape('M-4 -1Q0 -5 6 -3M-3 4Q6 6 6 0',null,pearl,1.15)
    line(-3,-4,-1,3,'#914d238b')
    line(-1,-5,2,2,'#feea9486')
    if(x%2)spot(1,2,'#fffbd3',3,1)
    c.restore()
   }
  }
  if(id==='ghost'){
   for(let i=0;i<13;i++){
    const x=60+i*9.7,[a,b]=bounds(s,x),h=(b-a)*(.39+.42*random())
    const v=c.createLinearGradient(0,a,0,a+h)
    v.addColorStop(0,'#465b96c9');v.addColorStop(.7,'#4479a682');v.addColorStop(1,'#54519727')
    shape('M'+(x-4)+' '+a+'l7 0 -1 '+h+' -2 -5Z',v)
    line(x+3,a+4,x+2,a+h,pearl+'c0',1)
    dot(x+1,a+h,1.6,1.35,'#75699788')
   }
   for(let i=0;i<38;i++){
    const x=55+random()*123,y=sin(x*1.58)*6
    line(x,y,x+2,y,i%3?'#7ee1f7':'#f2bdeb')
   }
  }
  if(id==='lantern'){
   // Paired constellations of luminous spots above a pale lateral line.
   for(let x=49;x<179;x+=5){
    const [top,bottom]=bounds(s,x)
    const y=top+(bottom-top)*(.4+.063*sin(x*.17))
    const r=.65+1.08*random()
    dot(x,y,r*2.8,r*2.6,'#16fbff52')
    dot(x,y,r+.45,r+.33,'#8bfeff')
    dot(x,y,r*.56,r*.5,'#efffff')
    dot(x+3,y*.61+top*.39,r*.8,r*.7,'#abffffce')
    if(x%3===0)dot(x+2,y-7,r*.75,r*.62,'#fff5d9')
    if(x%2)dot(x+2,3+2*sin(x),1.4,1.8,'#6a378873')
   }
  }
  if(['rainbow','pike','lake','catfish'].includes(id)){
   const dark=id==='rainbow'||id==='catfish',pale=id==='lake'
   for(let i=0;i<(dark?185:pale?128:76);i++){
    const x=g-5+random()*(last-g+3),[a,b]=bounds(s,x)
    const y=mix(a,b,.08+random()*(dark?.6:.7))
    const d=random()*(dark?1.2:1.48)+.62
    if(id==='catfish'&&i%5)continue
    if(id==='rainbow'&&y>-3&&i%4)continue
    const col=dark?'#0c1832df':pale?'#fff3aabc':'#ffe282cc'
    dot(x,y,d*(id==='pike'?1.5:1),d*.85,col)
   }
  }
  if(id==='sturgeon'){
   // A few cool streaks across the upper plate between the scutes.
   shape('M39 -8Q86 -16 127 -8Q97 -10 70 -6L53 -4Z','#d6f9f961')
  }
  if(!['catfish','sturgeon','mirror'].includes(id)){
   // Interrupted glints at the top edge of each overlapping scale.
   for(let x=g-3,i=0;x<last;x+=3,i++){
    const [a,b]=bounds(s,x)
    for(let y=-9+(i%2)*1.5;y<25;y+=3){
     const v=y*(b-a)/32
     if(v>b-3||v<a+3||random()<.32)continue
     const yy=round(v+1.6*sin(.05*x)+random()*.75)
     spot(x,yy,'#2713262a',2);spot(x+1,yy-1,'#3119342c',1)
     spot(x+1,yy+1,random()<.27?'#fffbc986':'#fffec147',2)
    }
   }
   for(let x=g+10;x<last;x+=2){
    const y=round(-2*sin((x-g)/138*PI))
    spot(x,y,'#311d274d',1);spot(x,y+1,'#ffe8ab8a')
   }
  }
  // Broken highlights catch the shoulder, never the dark dorsal ridge.
  if(id!=='sturgeon'&&id!=='catfish')for(let i=0;i<72;i++){
   const x=g+5+random()*66
   const [a,b]=bounds(s,x)
   const y=mix(a,b,.3+random()*.25)
   spot(x,y,'#fffac777',1+round(random()),1)
  }
  // Narrow specular stripe turns away from the sun at the wrist.
  for(let x=10;x<last-3;x++){
   const [a,b]=bounds(s,x)
   if(sin(x*.21)+random()>.01)spot(x,a+2+sin(.09*x),'#abedff81',1,random()>.75?2:1)
   if(sin(x*.32)+random()>.4)spot(x,b-3,pearl+'ae',1)
  }
  // Operculum, a translucent lower jaw and a recessed eye.
  const cheek=new Path2D('M'+(g*.76)+' '+(-h*.91)+' Q'+(g*1.16)+' '+(-h*.2)+' '+g+' '+(.53*h)+' Q'+(.97*g)+' '+h+' '+(.61*g)+' '+h+' L0 10V-14Z')
  const face=c.createLinearGradient(0,-h*.85,0,h)
  const tones=s.face||[coat[1],coat[3],id==='rainbow'?'#ee5772':coat[5],coat[7]]
  tones.forEach((t,i)=>face.addColorStop([0,.44,.68,1][i],t))
  shape(cheek,face,'#291e2dcc',1.8)
  c.save();c.translate(g,h*.2);c.scale(g/48,h/23)
  shape('M-12 -19Q-1 -10 -3 5Q-10 14 -22 13L-9 5Z','#fff7a64b')
  shape('M-12 -20Q3 -3 -6 8Q-11 13 -23 14',null,'#ffeca2cc',1.4)
  shape('M-15 -14Q-5 -2 -13 6L-22 11',null,'#3d2b3da1',1.5)
  shape('M-8 -16L-3 -11L-1 -2',null,pearl,1)
  c.restore()
  if(id==='pumpkinseed'){
   dot(56,-6,11,8,'#ffda73');dot(57,-6,10,7,ink);dot(63,-6,4,5,'#ff461f')
   for(const p of ['M15 -1Q24 8 44 0','M19 7Q31 16 54 6','M23 15Q39 24 53 15','M29 24Q37 29 45 26','M37 -11L49 -19']){
    shape(p,null,'#213b50',4.4);shape(p,null,'#66eced',2.7)
   }
  }
  if(id==='bluegill'){
   dot(55,-4,12,8,'#50cec7');dot(57,-5,11,8,'#141c31')
   shape('M17 -1Q26 15 51 7Q29 24 17 -1M23 12Q33 18 45 14Q35 23 23 12','#2dbfc7')
   shape('M18 6Q33 19 45 11',null,'#c2ffe9',2)
  }
  if(id==='bass'){
   shape('M30 -4Q51 -3 54 -6L48 -2ZM31 -3L55 6L51 9ZM32 -2L49 17L43 17Z','#633526ce')
  }
  if(id==='perch'||id==='bluegill'||id==='walleye')for(let i=0;i<24;i++){
   const x=g*(.64+random()*.21),y=h*(random()*.8-.3)
   if(Math.hypot(x-ex,y-ey)>r+1)spot(x,y,'#ffeca681',1)
  }
  if(id==='sturgeon'){
   for(let j=0;j<3;j++){
    for(let x=48;x<189;x+=j===0?10:7){
     const [a,b]=bounds(s,x),y=round(j===0?a+3:j===1?-1:b-4)
     shape('M'+x+' '+y+'l5 -3 3 3 -5 3Z','#e4dfb4','#384659')
     line(x+3,y+1,x+7,y,'#70899d',1.7)
    }
   }
   shape('M17 9 Q29 3 38 12L29 13Z','#652d36',ink)
  }else{
   const snout=id==='mirror'?'M1 7Q8 6 10 8':id==='kokanee'?'M1 -1Q7 3 10 1Q15 -2 18 2':id==='pike'||id==='ghost'?'M1 1 Q14 4 25 2':id==='bass'?'M1 -3 Q6 -4 9 2':id==='bluegill'?'M1 2L5 1':'M1 0 Q4 -1 7 2'
   const mouth=snout+'Q'+(jaw-5)+' '+(jy+1)+' '+jaw+' '+jy
   shape(mouth+'q3 1 1 3Q'+(jaw*.62)+' '+(jy+7)+' 1 4Z',id==='kokanee'?'#c2b255':id==='bluegill'?coat[7]:coat[6],ink,1.15)
   shape(mouth,null,black,1.35)
   line(5,4,jaw*.58,jy+1,pearl,1.6)
   spot(ex-r-5,ey+1,ink,2)
  }
  dot(ex,ey,r+2.9,r+2.9,'#34132e67')
  dot(ex,ey+1,r+1,r+1,pearl)
  dot(ex,ey,r+.55,r+.55,ink)
  dot(ex,ey,r-.65,r-.65,id==='ghost'?'#95f8fc':id==='walleye'?'#d2fbc7':id==='lantern'?'#94ffff':id==='bass'?'#ef7039':'#ffc340')
  shape('M'+(ex-r-1)+' '+(ey-1)+'q'+r+' '+(-r*2.2)+' '+(r*2+1)+' 0',null,coat[4],1.35)
  dot(ex-.5,ey-.2,.69*r,.69*r,id==='walleye'?'#375d60':black)
  dot(ex-r*.33,ey-r*.4,r*.26,r*.24,'#ffffff')
  spot(ex+1,ey+1,pearl+'bc')
  line(ex-1,ey+r-1,ex+2,ey+r-1,pearl)
  c.restore()
  // Smaller overlapping scales soften the seam at the caudal peduncle.
  const [top,bottom]=bounds(s,last)
  for(let i=1;i<bottom-top-1;i++){
   const y=top+i
   const n=(id==='sturgeon'?0:2)+round(3*random())
   const offset=id==='sturgeon'?-n:.15*(y-(bottom+top)/2)
   line(last-3,y,last+n,y+offset,coat[Math.floor(i*8/(bottom-top))]+'b5')
  }
  fin(s.arm,s.low)
  dot(g+2,s.arm[1]+2,3,2,'#32132553')
  for(let i=1;i<4;i++)spot(g+i+1,s.arm[1]+i,pearl+'dd')
  if(id==='mirror'){
   for(const p of ['M4 7Q1 13 5 16','M8 8Q8 18 20 20']){
    shape(p,null,ink,2.5);shape(p,null,'#efb957',1.1)
   }
  }
  if(id==='catfish'||id==='sturgeon'){
   const whiskers=id==='catfish'?['M7 3Q8 16 1 23','M12 5Q6 19 18 32','M12 4C46 7 32 30 78 30','M9 -3Q16 -20 39 -15']:
     ['M16 5l-2 13','M19 5l1 11','M22 7l1 11','M24 8l3 7']
   for(const p of whiskers){
    shape(p,null,ink,2.2);shape(p,null,'#ecd09b',.94)
   }
  }
  // Keep the pixel silhouette clean on the sunlit water.
  const px=c.getImageData(0,0,W,H),v=px.data
  for(let i=3;i<v.length;i+=4)v[i]=v[i]>104?255:0
  c.resetTransform()
  c.putImageData(px,0,0)
  return tile
 }
 // Discrete tail flicks are cached so the journal and release can draw
 // whole cels at any angle without seams between columns.
 const frames={}
 // Center (x,y) and width are in caller units. Time is in seconds.
 function draw(c,id,x,y,width,t=0,flip=false){
  if(!known(id))id='perch'
  const tile=cache[id]||(cache[id]=paint(id)),[a,b]=spread(id)
  const scale=width/W
  const bend=round(6*sin(t*4.8)*(.7+.3*cos(t*1.7)))
  const key=id+bend
  if(bend&&!frames[key]){
   const cel=frames[key]=document.createElement('canvas')
   cel.width=W;cel.height=H
   const g=cel.getContext('2d')
   g.drawImage(tile,0,0,105,H,0,0,105,H)
   for(let u=105;u<W;u++){
    const dy=round(bend*((u-105)/119)**2)
    g.drawImage(tile,u,0,1,H,u,dy,1,H)
   }
  }
  c.save();c.imageSmoothingEnabled=false;c.translate(x,y);c.scale(flip?-scale:scale,scale)
  c.drawImage(bend?frames[key]:tile,-W/2,-(a+b+H)/2)
  c.restore()
 }
 // A dorsal view for submerged fish. The caller supplies the water tint
 // through fillStyle and opacity. The snout points left unless flipped.
 function shadow(c,id,x,y,width,t=0,flip=false){
  if(!known(id))id='perch'
  const s=species[id]
  const radii=profiles[id]||(profiles[id]=Array.from({length:37},(_,n)=>{
   const [a,b]=bounds(s,2+n*5)
   return (b-a)*(id==='bluegill'||id==='pumpkinseed'?.17:id==='mirror'?.21:.265)
  }))
  c.save();c.translate(x,y);c.scale((flip?-1:1)*width/W,width/W)
  c.beginPath()
  const wave=u=>sin(t*5-u/44)*u*u/3100
  const point=(u,v)=>c.lineTo(u-W/2,wave(u)+v)
  for(const side of [1,-1]){
   if(side===-1)point(221,side*14)
   const f=round((s.arm[0]+6)/5)
   for(let j=0;j<=36;j++){
    const n=side===1?j:36-j, u=2+n*5
    const half=radii[n]
    if(n!==f)point(u,half*side)
    else {
     if(side===1)point(u,half)
     point(u+18,side*(half+8+2*side));point(u+17,side*(half+8-2*side))
     if(side===-1)point(u,-half)
    }
   }
   if(side===1){point(221,side*14);point(211,0)}
  }
  c.closePath();c.fill();c.restore()
 }
 return {draw,ratio,shadow}
})()
