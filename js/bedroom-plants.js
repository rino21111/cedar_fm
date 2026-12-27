/* Pothos over the books, and the corner behind the living fern.
   All measurements are on the same 1280 x 720 grid as the bed linen. */
window.BedroomPlants=(()=>{
 'use strict'
 // Ink, six steps of foliage, then the clay, raised band and sunlit lip.
 const colors={
  'bed-day':'151725 193135 254636 42632c 749329 a4bd31 e4e954 5a2120 933121 b74a27 d86632 f49346 ffc577',
  'bed':'181421 1d2f29 33442c 55672d 878b28 bca635 f8df62 572021 913525 b94b29 d96132 ef8947 ffb866',
  'bed-night':'120f1a 211b20 323323 554820 84651b b6841d efb03c 401622 74211a 982f15 ba461b e26923 ffa346'
 }
 for(const key in colors)colors[key]=colors[key].split(' ').map(hex=>'#'+hex)

 function brushes(g,key){
  const palette=colors[key]
  // Rasterise on whole pixels so even the fine veins have definite edges.
  function patch(k,...xy){
   g.fillStyle=palette[k]||k
   const ys=xy.filter((_,i)=>i%2),end=Math.max(...ys)
   for(let y=Math.min(...ys);y<end;y++){
    const cuts=[]
    for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
     const a=xy[i+1],b=xy[j+1]
     if((a>y)!==(b>y))cuts.push(Math.round(xy[i]+(xy[j]-xy[i])*(y+.5-a)/(b-a)))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],y,cuts[i+1]-cuts[i],1)
   }
  }
  // Curve the central rib from its stalk to the tip. The two halves
  // catch different amounts of light and curl towards the centre vein.
  function leaf(x,y,u,v,w,bow,tone=4,small=false){
   const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),side=dx<0?-1:1
   function strip(color,...points){
    const p=[]
    for(let i=0;i<points.length;i+=2){
     const t=points[i]/100,a=points[i+1]*w/10
     p.push(Math.round(x+dx*t-side*dy*a/len),Math.round(y+dy*t+side*dx*a/len-4*bow*t*(1-t)))
    }
    patch(color,...p)
   }
   strip(0,-6,0,5,-6,25,-10,52,-11,74,-8,102,-1,102,1,78,5,55,10,29,11,8,8)
   strip(tone-2,0,0,14,-5,42,-6,98,0,75,4,54,8,26,9,8,6)
   strip(tone,0,0,7,-4,28,-9,50,-10,72,-7,98,0,63,1,26,0)
   strip(tone-1,0,0,7,-4,24,-7,36,-8,20,-3,46,-1,13,1)
   strip(tone+1,32,-2,54,-6,71,-6,96,0,72,-2,48,0)
   strip(tone-1,35,2,73,0,90,1,56,7,43,7,57,3)
   if(!small){
    strip(tone+1,21,0,59,-2,89,-1,68,0,46,1)
    strip(tone+1,36,0,45,-5,56,-9,49,-4)
    strip(tone,53,0,58,4,60,7,54,5)
    strip(tone,17,0,31,6,33,8,25,6)
    strip(6,69,-7,82,-5,88,-3,75,-4)
   }
  }
  return {patch,leaf}
 }
 function shelf(g,key){
  const {patch,leaf}=brushes(g,key)
  patch(1,148,39,155,42,154,78,158,93,158,118,160,134,156,131,154,110,153,87,148,68)
  for(const [x,y,u,v,w,b,t] of [
   [152,42,164,26,4,4,4],[151,42,127,31,9,5,4],[155,43,181,42,8,5,4],
   [150,44,121,57,10,4,5],[152,43,165,61,9,3,5],[166,49,185,70,8,3,4],
   [150,57,134,85,8,2,4],[152,60,163,78,7,2,3],[164,69,177,90,7,2,4],
   [155,72,147,58,6,2,5],[161,85,154,72,6,2,4],[153,85,142,104,7,1,5],[160,90,174,108,7,2,4],
   [159,101,151,121,6,1,4],[159,113,169,124,5,1,4],[158,121,160,135,4,0,3]
  ])leaf(x,y,u,v,w,b,t,true)
 }
 // Reconstruct the corner behind the fern once, on this light plate.
 function corner(g){
  const patch=(x,y,w,h,u,v,l=w,r=h)=>g.drawImage(g.canvas,x,y,w,h,u,v,l,r)
  // Continue the lower corner of the little landscape, then the boards
  // just above the leaves. Keep the outlet and lamp cable intact.
  patch(1084,137,27,43,1122,137,19)
  patch(1140,81,8,57,1140,137,8,38)
  patch(1136,81,4,30,1136,137)
  patch(1101,168,18,11,1125,168)
  patch(1147,116,46,19,1147,135,46,45)
  for(let i=0;i<3;i++)patch(1073,173,20,8,1093+17*i,173,17)
  patch(1140,146,53,19,1140,146,53,36)
  for(let i=0;i<7;i++)patch(1049,184,16,84,1070+i*16,181)
  patch(1181,125,12,32,1181,177,12,83)
  patch(1193,256,15,32,1193,172,15,78)
  patch(1109,181,67,74,1105,253,74,47)
  patch(1087,300,19,12,1103,300,79)
  for(let i=0;i<4;i++)patch(1085,304,22,31,1106+i*22,304)
  const shade=g.createLinearGradient(1070,175,1186,274)
  shade.addColorStop(0,'#46122003');shade.addColorStop(1,'#180b1b86')
  g.fillStyle=shade;g.fillRect(1070,180,118,88)
  g.fillStyle='#15091c52';g.fillRect(1104,268,77,42)
 }
 return {paint:shelf,corner}
})()
