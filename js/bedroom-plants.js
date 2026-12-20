/* Pothos over the books, and the broad leaves beside the fan.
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
 function pot(g,key){
  const {patch,leaf}=brushes(g,key)
  patch('#22142e55',1108,321,1126,316,1183,317,1191,329,1177,334,1146,336,1116,332,1109,327)
  // Fired clay, the foot's contact shadow and a band of slip.
  patch(7,1110,289,1169,288,1163,323,1153,330,1125,330,1116,325)
  patch(9,1111,291,1167,291,1163,321,1158,326,1147,328,1129,328,1117,324)
  patch(10,1111,292,1138,296,1135,327,1121,325,1117,321)
  patch(8,1155,296,1168,291,1163,321,1156,325,1151,326)
  patch(7,1110,289,1169,287,1167,296,1154,300,1135,301,1111,296)
  for(let i=-2;i<3;i++){
   const x=1139+i*10,y=314-Math.abs(i*i)
   patch(i<=0?11:10,x-5,y,x,y-4,x+5,y,x,y+5)
   patch(i<0?10:i?8:9,x-2,y,x,y-2,x+2,y,x,y+2)
  }
  patch(9,1106,265,1117,271,1151,273,1174,264,1172,289,1166,293,1143,297,1122,295,1107,290)
  patch(10,1106,265,1138,272,1134,295,1124,295,1107,289)
  patch(11,1107,267,1113,270,1114,289,1108,287)
  patch(8,1157,271,1174,265,1172,288,1164,293,1154,295)
  patch(11,1106,264,1116,268,1131,271,1152,271,1167,268,1174,263,1173,268,1163,272,1146,275,1121,273,1106,268)
  patch(12,1106,263,1116,269,1135,272,1159,271,1146,273,1124,273,1110,269)
  patch(12,1108,269,1110,270,1110,284,1109,283)
  patch(10,1137,293,1148,294,1164,291,1155,294,1144,295)
  patch(8,1162,268,1171,265,1169,268)
  // Fresh tips around the soil and the window-facing edges of the stems.
  patch(8,1115,265,1120,262,1124,265,1120,267)
  patch(9,1154,267,1158,264,1162,266)
  patch(3,1138,269,1140,183,1143,184,1141,268)
  patch(4,1141,254,1145,222,1154,199,1149,220)
  leaf(1144,191,1132,140,13,3,4)
  leaf(1145,191,1177,145,10,5,4)
  leaf(1136,198,1095,177,11,3,4)
  leaf(1156,204,1206,190,13,9,4)
  leaf(1151,221,1198,245,14,8,4)
  leaf(1144,224,1127,204,10,4,3)
 }
 // Continue the wood behind the two leaves closest to the fan. The
 // moving leaf cels each include their shadow, with no still leaf below.
 function paint(g,key){
  g.save()
  g.imageSmoothingEnabled=false
  g.save()
  g.clip(new Path2D('M1069 191H1118L1125 197L1129 219L1132 230L1128 239L1109 245L1081 256L1075 248L1070 219Z'))
  g.drawImage(g.canvas,1062,181,8,80,1069,181,65,80)
  const wall=g.createLinearGradient(1069,0,1134,0)
  wall.addColorStop(0,'#ad481000');wall.addColorStop(1,'#190e1add')
  g.fillStyle=wall;g.fillRect(1069,181,65,80)
  g.fillStyle='#1a0c193d';g.fillRect(1077,189,1,68);g.fillRect(1105,189,1,68)
  g.restore()
  const {patch}=brushes(g,key)
  patch(2,1137,269,1131,231,1120,209,1124,209,1134,231,1139,269)
  patch(3,1136,268,1130,242,1123,226,1129,229)
  shelf(g,key)
  pot(g,key)
  g.restore()
 }
 const frames=new Map()
 function cel(key,i,dy){
  const id=key+i+':'+dy
  if(frames.has(id))return frames.get(id)
  const tile=document.createElement('canvas')
  tile.width=72;tile.height=50
  const g=tile.getContext('2d')
  if(!dy){
   const {leaf}=brushes(g,key)
   if(i)leaf(62,14,15,37,12,9,5)
   else leaf(57,25,5,26,10,10,4)
   const shadow=document.createElement('canvas')
   shadow.width=72;shadow.height=50
   const h=shadow.getContext('2d')
   h.drawImage(tile,3,4)
   h.globalCompositeOperation='source-in'
   h.fillStyle='#190e2359';h.fillRect(0,0,72,50)
   g.globalCompositeOperation='destination-over';g.drawImage(shadow,0,0)
  }else{
   // Keep each blade fixed at its stem. Increasing the bend towards the
   // free end carries all of the fine veins along with the same pixels.
   const rest=cel(key,i,0),base=i?62:57
   for(let x=0;x<72;x++){
    const flex=Math.max(0,Math.min(1,(base-x)/(i?47:52)))
    g.drawImage(rest,x,0,1,50,x,Math.round(dy*flex*flex),1,50)
   }
  }
  frames.set(id,tile)
  return tile
 }
 function breeze(g,s,v,t,night,dawn){
  const key=v.old?.key||(night?'bed-night':dawn?'bed':'bed-day')
  const wind=s.calm?0:v.fx.rotor.speed
  g.save()
  g.resetTransform()
  g.imageSmoothingEnabled=false
  for(let i=0;i<2;i++){
   const a=t*2.37+i*1.19
   const dy=Math.round(wind*((2.3+i*.5)*Math.sin(a)+.85*Math.sin(t*4.77-i)))
   const y=i?214:188
   g.drawImage(cel(key,i,dy),1067,y)
   if(v.fade>0&&colors[v.under?.key]){
    g.globalAlpha=v.fade
    g.drawImage(cel(v.under.key,i,dy),1067,y)
    g.globalAlpha=1
   }
  }
  g.restore()
 }
 return {paint,breeze}
})()
