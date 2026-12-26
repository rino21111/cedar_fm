/* Trees below the deck and two old cedars just beyond the rail.
   Work in native pixels. Each parallax plane has one indexed drawing
   shared between daylight and the blue hour. */
window.DeckTrees=(()=>{
 'use strict'
 const {round,min,max,sin,cos}=Math
 const height=372
 // Nine needle colours, then six steps from shaded to sunlit bark.
 const palettes=[
  ['143956','174765','1a5872','206c81','307f8c','469488','67aa87','8abd85','b3d084',
   '173d59','1e4860','315164','536768','7d8068','9f9f77'],
  ['0c2b43','0e3c50','0b4c57','125f61','247a59','549b47','99bd34','d6d834','fff076',
   '192738','362a36','573330','82452d','ba713b','df9953'],
  ['0a2037','0c2d41','0b404c','0a5553','18664c','518c3d','9ebc28','d7d436','ffe960',
   '161726','2e1d29','512c2b','80402c','b0612d','ed9748']
 ]
 const moon=[
  ['071b3c','082349','082a53','0a335e','0e406c','124c77','185784','256794','3477a1',
   '071c3f','092043','0b274e','0e3156','19416b','2c5683'],
  ['04112b','051633','071e3c','072747','082e54','0b385e','11486a','175b7b','286f86',
   '050f25','0b1730','101d37','122641','223656','364e67'],
  ['040e20','031329','061a34','082441','09344f','0e425f','125878','1d7890','3e969f',
   '060e1d','0c1528','151c30','22263a','473347','8b5444']
 ]
 // Rasterise the original silhouettes once. Since each row is a span
 // of one colour there is no subpixel fringe between adjoining facets.
 function drawing(left,width,h=height){
  const cells=new Uint8Array(width*h),tips=[]
  function stamp(x,y,w=1,z=1,shear=0){
   return (k,...p)=>{
    let low=h,high=0
    for(let i=0;i<p.length;i+=2){
     const u=p[i],v=p[i+1]
     p[i]=x-left+u*w+v*shear
     p[i+1]=y+v*z
     low=min(low,p[i+1]);high=max(high,p[i+1])
    }
    const row=[]
    for(let j=max(0,round(low)),end=min(h,round(high));j<end;j++){
     const py=j+.5
     row.length=0
     for(let i=0,b=p.length-2;i<p.length;b=i,i+=2){
      const a=p[i+1],c=p[b+1]
      if((a>py)!==(c>py))row.push(round(p[i]+(py-a)*(p[b]-p[i])/(c-a)))
     }
     if(row.length===2){
      const start=max(0,min(row[0],row[1])),stop=min(width,max(row[0],row[1]))
      if(stop>start)cells.fill(k,j*width+start,j*width+stop)
      continue
     }
     row.sort((a,b)=>a-b)
     for(let i=0;i<row.length;i+=2){
      const start=max(0,row[i]),stop=min(width,row[i+1])
      if(stop>start)cells.fill(k,j*width+start,j*width+stop)
     }
    }
   }
  }
  function tile(palette){
   const el=document.createElement('canvas')
   el.width=width;el.height=h
   const g=el.getContext('2d')
   const frame=g.createImageData(width,h),rgba=frame.data
   const colors=[0,...palette.map(col=>parseInt(col,16))]
   for(let i=0;i<cells.length;i++){
    if(!cells[i])continue
    const c=colors[cells[i]],j=i*4
    rgba[j]=c>>16;rgba[j+1]=(c>>8)&255;rgba[j+2]=c&255;rgba[j+3]=255
   }
   g.putImageData(frame,0,0)
   return el
  }
  return {stamp,tips,tile,left,width}
 }
 // Three distinct kinds of growth. Short upswept sprays near the
 // crown, broad level shelves, and the old pendant fans below them.
 function bough(a,type,tone){
  const lit=tone+1,shade=max(2,tone-2)
  if(type===0){
   a(1,-2,2,5,0,13,3,20,8,29,7,35,3,40,0,37,9,32,11,34,14,26,13,24,17,18,13,16,16,12,11,11,14,4,10)
   a(shade,-2,1,5,0,12,2,15,5,18,4,23,7,29,7,34,4,40,0,37,6,31,8,31,11,28,10,26,13,21,10,18,12,14,8,10,9,8,6,3,7)
   a(tone,3,0,7,-1,12,0,15,3,17,1,24,5,30,5,35,2,39,2,34,6,29,7,26,9,22,7,20,9,17,5,14,6,10,3,7,4)
   a(lit,12,1,17,1,19,3,26,3,31,1,29,5,25,6,22,5,19,6,18,4)
  }else if(type===1){
   a(1,-1,4,8,0,16,3,22,8,30,9,36,14,39,21,34,18,35,23,30,20,27,13,25,20,19,16,17,12,16,17,9,12,5,12,4,8)
   a(shade,-3,1,4,0,10,-1,14,2,18,1,28,8,34,9,43,17,37,15,38,20,33,16,30,12,29,15,24,12,20,14,16,10,15,13,12,8,8,11,4,7)
   a(tone,3,2,10,0,16,3,20,2,26,5,29,4,33,8,38,10,41,14,33,11,31,12,28,8,23,9,22,7,19,10,16,6,13,7,8,4)
   a(lit,17,3,24,1,30,4,36,9,29,6,25,6,24,4,20,6)
   a(lit,6,0,10,-2,15,0,12,2,9,1)
  }else{
   a(1,0,0,9,5,16,5,26,12,31,12,34,17,43,24,35,23,36,28,32,25,27,20,26,26,20,22,15,14,11,18,7,12,2,11)
   a(shade,-2,1,8,3,12,1,23,9,27,8,33,14,37,15,40,20,34,18,31,16,31,20,28,16,23,15,23,20,19,17,16,11,11,13,9,9,6,9)
   a(tone,0,0,7,-2,13,2,18,1,25,7,31,9,38,16,33,14,30,15,25,11,22,12,17,7,15,10,11,6,6,6)
   a(lit,10,1,16,0,21,3,22,6,29,8,31,11,26,10,23,8,19,9,16,4,12,4)
  }
 }
 // The spires are different in both profile and lean. The sparse
 // leeward limbs let light and the next ridge show between the trees.
 const tiers=[
  [[10,7,10],[16,12,7],[26,13,15],[35,19,18],[47,14,22],[56,23,18],[68,28,24],[77,26,33],[91,35,26],[102,32,39]],
  [[7,8,4],[16,6,12],[23,13,10],[32,14,17],[44,20,14],[52,17,22],[64,21,25],[78,28,21],[88,20,31],[97,32,29],[112,35,37]],
  [[10,10,7],[17,7,12],[23,15,16],[31,17,10],[38,9,13],[45,18,21],[58,26,23],[68,22,26],[84,26,33],[101,32,29],[110,29,38]],
  [[6,6,4],[13,7,11],[23,6,14],[28,12,12],[36,15,7],[49,13,19],[53,18,15],[64,16,25],[76,27,18],[91,21,32],[105,33,27]],
  [[8,8,3],[14,9,6],[21,13,5],[28,10,11],[43,21,13],[51,15,24],[59,21,12],[72,30,19],[89,24,28],[95,27,21],[109,31,33]]
 ]
 function pine(layer,x,y,width,h,tilt,style){
  const dir=Math.sign(width),w=width/64,step=h/114
  const a=layer.stamp(x,y,w,step,tilt/114)
  a(10,-.4,0,1,4,2,62,3,134,-3,134,-1,47)
  a(12,0,40,1,67,1,119,-1,113)
  a(2,0,0,2,11,1,12,4,24,2,23,7,40,4,39,9,61,6,55,11,85,6,78,9,104,4,91,2,111,-3,92,-4,103,-5,85,-10,92,-6,65,-9,68,-5,42,-6,45,-2,26,-4,28,-1,16,-2,16)
  a(4,0,1,4,11,2,10,5,19,-1,14,-5,17,-2,11,-3,12)
  a(7,0,2,3,7,1,7,3,10,0,8)
  const profile=tiers[style]
  for(const [k,l,r] of profile){
   for(const side of [-1,1]){
    const span=side>0?r:l
    const v=k+side*sin(x+k)*2.4
    const px=x+tilt*v/114,py=y+step*v
    const sx=side*span*w/40,sy=step*(.21+span/104)
    const kind=Math.abs(k+x+span)%3
    const tone=side<0?(k%3===1?4:3):((k+x)%4?6:5)+(x%5===0?1:0)
    if(k>12){
     // Fill the space between limbs with a shorter, shaded fan.
     const lower=layer.stamp(px,py+step*(4+sin(k)*3),sx*.64,sy*1.28)
     bough(lower,kind===2?1:2,side<0?3:4)
    }
    bough(layer.stamp(px,py,sx,sy),kind,tone)
    if(side===1&&k>22){
     spray(layer.stamp(px+sx*9,py+sy*4,sx*.39,sy*.58),tone,k%2)
     if(k%3===0)spray(layer.stamp(px+sx*26,py+sy*5,sx*.34,sy*.47),tone+1,true)
    }
    if(side===1&&span>18&&k<90&&Math.abs(width)>120&&k%3===2){
     layer.tips.push([round(px+25*sx),round(py+(kind?8:4)*sy),dir])
    }
   }
   if(Math.abs(width)>122&&k>12&&k<98){
    const u=x+tilt*k/114,v=y+step*k
    spray(layer.stamp(u-w*3,v,w*.34,step*.37),k%3===1?5:4,k%2)
   }
  }
 }
 // A damaged leader has split into two unequal crowns. The pale stub
 // between them is just visible through the lower sprays.
 function fork(layer,x,y,scale){
  const at=(u,v,w=1,h=1)=>layer.stamp(x+u*scale,y+v,w*scale,h)
  const a=at(0,0)
  a(10,-4,138,-7,86,-14,59,-29,32,-32,11,-26,30,-13,48,-14,37,-9,54,-4,67,
    3,45,2,29,9,7,10,25,6,24,7,44,4,59,23,35,34,29,23,40,16,54,2,71,4,144)
  a(12,-3,119,-5,80,-8,62,-4,71,0,62,1,90)
  a(13,6,20,9,7,9,21,6,19,5,28,4,24)
  a(14,-4,77,0,67,-2,82,-1,89)
  a(2,-31,3,-23,26,-15,44,-20,42,-7,62,0,70,12,46,11,52,20,40,10,72,17,99,-25,109,-28,70,-17,67,-31,36)
  for(const [u,v,w,h,k,tone] of [
    [-28,18,-.54,.79,1,4],[-30,5,.46,.87,2,6],[-32,9,-.26,.44,2,5],
    [-25,30,.65,.73,0,5],[-21,41,-.85,.94,0,3],[-13,55,-.75,.91,1,5],
    [22,35,.39,.71,1,6],[23,35,-.46,.59,2,4],[13,52,.77,.75,0,6],
    [1,72,.85,1.1,2,6],[-6,71,-1.12,1.15,1,3],[-2,87,-1.18,1.25,0,5],
    [-2,104,.91,1.23,1,4],[2,110,-1.28,1.06,2,3]
  ])bough(at(u,v,w,h),k,tone)
  spray(at(-31,6,.5,.74),5,false)
  spray(at(-39,57,-.38,.65),4,true)
  spray(at(19,51,.44,.65),6,true)
  spray(at(8,80,.59,.86),5,false)
  layer.tips.push([round(x+26*scale),y+87,Math.sign(scale)])
 }
 function slopes(){
  // Continue the outer valley for panoramic displays and room previews.
  const layer=drawing(-630,3820)
  const a=layer.stamp(0,0)
  a(2,-150,162,413,195,622,141,868,226,1031,173,1247,283,1380,302,1546,207,
    1634,235,1727,279,1856,268,2073,137,2283,182,2491,97,2710,165,2710,373,-150,373)
  for(const [x,y,w] of [
   [-553,120,110],[-480,105,-117],[-415,141,87],[-368,94,-135],[-291,87,133],
   [-213,119,-92],[-159,76,94],[-120,134,143],[2677,131,-107],[2737,99,116],
   [2804,128,119],[2852,88,-127],[2918,139,108],[2988,142,144],[3051,115,-126],[3110,81,140],
   [884,117,90],[955,109,74],[1020,146,88],[1075,161,64],[1132,193,55],
   [1160,204,51],[1237,238,51],[1301,261,42],[1368,269,52],[1403,255,56],[1470,233,55],
   [1500,202,60],[1548,185,69],[1577,194,74],[1647,224,64],[1705,260,54],[1779,256,55],[1840,231,67],[1890,170,84]]){
   pine(layer,x,y,w,420-y,3,Math.abs(x)%3)
  }
  for(const [x,y,w,h,lean] of [
   [-58,-38,180,411,6],[48,68,160,308,18],[181,17,189,350,-6],[336,54,-171,320,11],
   [463,104,136,282,4],[570,32,176,357,5],[711,111,160,280,1],[800,16,189,376,-12],
   [892,89,151,317,14],[989,51,150,348,-28],[1020,89,125,313,-7],[1112,142,133,266,-29],
   [1177,186,91,207,-1],[1205,212,100,189,1],[1263,241,81,152,-5],[1312,255,83,160,-2],
   [1366,281,-77,123,3],[1404,262,-96,160,3],[1457,229,-85,165,4],[1517,205,-99,191,-4],
   [1546,159,-117,254,-2],[1607,201,-86,214,9],[1640,234,-66,185,1],[1680,252,-88,146,1],
   [1740,267,94,136,4],[1810,241,91,169,5],[1877,214,109,203,-8],[1915,171,-117,237,-2],
   [1976,124,147,275,14],[2055,71,-140,331,-24],[2091,94,-133,318,-6],[2188,50,-178,349,37],
   [2330,63,-179,340,4],[2436,7,-191,388,-6],[2520,62,-179,356,10],[2646,27,-179,376,0]
  ])pine(layer,x,y,w,h,lean,Math.abs(x+y)%5)
  return layer
 }
 function stand(){
  const layer=drawing(-188,2936)
  for(const item of [
   [-64,-42,196,480,15,0],[42,29,-167,390,23,1],[146,51,181,382,5,1],[218,-37,222,479,7,0],
   [377,46,156,390,13,1],[467,-59,234,490,-8,2],[596,46,162,400,26,3],[640,84,183,346,14,0],
   [763,-35,204,447,-6,1],[835,147,108,298,-6,2],[904,122,196,327,2,2],
   [974,148,147,290,-31,4],[1031,203,91,218,3,0],[1071,185,122,240,2,2],
   [1119,242,111,196,7,1],[1190,290,106,153,-6,0],[1303,336,-83,101,6,1],[1459,262,-94,179,0,1],
   [1537,253,-97,189,2,1],[1577,221,-117,205,3,2],[1619,281,-99,162,2,1],[1727,303,-92,130,2,0],[1794,294,-99,137,3,0],
   [1880,254,-120,174,-10,0],[1972,187,-135,252,-26,4],[2041,103,-165,321,23,3],
   [2156,-38,-219,459,8,0],[2248,61,169,371,22,4],[2317,109,-177,334,-14,3],
   [2417,-53,-226,476,-10,2],[2540,30,-158,390,-9,0],[2640,-89,-231,528,15,2]
  ])pine(layer,...item)
  fork(layer,904,47,1)
  return layer
 }
 // A spray of western red cedar hangs off a secondary stem. Vary the
 // length and pitch of each finger across the fan as the limb turns.
 function spray(a,level,fork){
  const dark=max(1,level-4),mid=max(2,level-2),tip=min(9,level+1)
  if(fork){
   a(1,0,2,10,3,14,6,23,5,30,10,32,14,39,17,45,27,38,23,36,30,32,25,33,34,28,29,23,20,19,24,19,32,12,26,10,22,6,24,1,16,-4,16,-6,11)
   a(dark,-3,4,6,1,10,4,14,2,23,2,31,9,37,11,44,20,34,16,39,25,34,22,31,18,31,24,27,20,24,22,21,15,17,19,16,26,12,22,14,12,9,17,8,14,5,19,0,12,-6,13)
   a(mid,-4,5,5,0,13,2,16,-1,23,2,25,5,32,7,41,15,35,14,27,10,30,16,24,13,25,17,21,15,18,11,14,14,13,9,7,11,6,16,3,11,-6,9)
   a(level,0,3,9,-1,13,1,18,-2,24,0,30,4,37,7,41,12,32,9,29,7,26,9,21,4,15,7,10,5,8,9,5,6,-2,7)
   a(tip,11,1,19,-3,22,-1,27,-1,33,4,22,1,18,4,17,1)
   a(level,21,11,28,15,31,21,26,17,24,18)
  }else{
   a(1,0,3,7,0,15,5,23,10,25,17,33,24,37,33,31,30,28,25,26,38,20,32,18,25,15,24,11,33,9,25,8,16,4,19,2,13,-6,21,-3,12)
   a(dark,-4,5,6,0,15,3,22,8,26,16,31,18,33,26,28,22,24,19,25,26,23,32,19,26,17,18,13,20,11,28,8,20,10,13,5,17,3,12,0,14,-2,10,-7,14)
   a(mid,-6,8,-4,3,4,0,11,1,14,3,19,3,26,11,22,10,25,16,22,17,20,23,17,14,13,10,15,16,12,22,12,17,6,12,6,7,-3,12)
   a(level,-3,4,2,-1,9,1,13,-1,20,3,22,10,19,9,17,7,18,12,15,8,9,5,5,9,3,5,-6,8)
   a(tip,1,0,6,-2,13,0,19,4,10,2,6,4)
   a(level,16,10,22,16,22,21,19,17)
   a(mid,24,15,30,18,34,26,29,22,27,23)
  }
 }
 function oldCedar(x,east){
  const layer=drawing(x-354,708),facing=east?-1:1
  const at=(u,v,w=1,h=1)=>layer.stamp(x+facing*u,v,w*facing,h)
  const a=at(0,0)
  // Deep bark furrows grow wider toward the foot. Light follows only
  // the exposed ridge of the trunk between two boughs.
  a(10,-23,-3,24,-3,24,65,28,135,29,227,34,373,-36,373,-29,255,-28,152)
  a(11,-21,-1,20,0,21,76,27,147,25,189,31,373,-23,373,-19,271,-22,199)
  a(12,3,-2,20,5,18,93,25,151,21,208,26,237,24,299,30,373,2,373,8,329,3,253,9,166)
  a(13,22,112,23,180,19,195,23,226,18,255,14,231,16,207,12,223,14,160)
  a(13,6,198,4,244,1,260,-3,254,1,220)
  a(14,23,128,25,171,22,162,20,187,20,135)
  a(14,18,203,17,234,15,227)
  a(12,-9,82,-6,144,-12,202,-8,231,-17,273,-13,214,-17,184)
  a(10,-13,96,-14,145,-20,176,-16,136)
  a(10,0,78,4,167,-4,212,0,172)
  a(10,-31,296,-23,262,-27,338,-25,364,-33,373)
  a(10,17,270,23,305,23,358,18,321)
  a(11,16,132,15,182,11,203,13,168)
  a(13,-16,178,-18,211,-19,217,-21,192)
  a(15,20,175,22,191,20,196,18,188)
  a(14,11,226,12,239,8,257)
  const beam=at(0,east?13:0)
  beam(14,12,149,15,143,17,146,16,152,14,150,12,157)
  beam(15,18,149,22,139,23,147,20,151,18,158)
  beam(13,-7,125,-4,129,-7,135,-11,138,-10,134,-8,132)
  beam(14,1,219,6,213,5,221,2,224,0,231)
  beam(15,14,218,20,210,18,219,15,227)
  for(const [u,y,h] of [[-24,54,41],[-18,222,16],[-8,232,37],[-7,104,14],[5,149,22],[6,263,40],[17,144,23],[24,280,56],[-3,281,53]]){
   a(u<0?12:13,u,y,u+2,y+3,u+1,y+h)
  }
  function limb(y,length,drop,light,open){
   const d=Math.sign(length),z=length/190
   const branch=at(0,y,z,drop/54)
   branch(10,7,-7,31,-2,58,18,102,23,148,37,184,44,164,48,106,33,55,28,29,12,13,10)
   branch(12,17,-2,52,18,91,23,84,27,54,24)
   const fringe=open?
    [[26,7,1.15,1.27,0],[48,19,1.04,1.32,0],[68,24,1.27,1.4,1],[96,27,1.06,1.64,0],[120,34,1.33,1.3,0],[143,41,1.21,1.32,1],[175,48,.93,1.21,0]]:
    [[9,2,1.51,1.4,1],[39,17,1.37,1.46,0],[62,24,1.6,1.21,0],[91,25,1.42,1.61,1],[124,38,1.31,1.11,0],[151,42,1.12,1.35,1],[179,49,.86,1.18,1]]
   for(const [u,v,w,h,k] of fringe){
    const py=y+v*drop/54
    spray(at(u*z,py,w*z,h*Math.abs(z)),light-1,k)
   }
   // The upper twigs are shorter, with a few long needles exposed
   // to the wind on each outside edge.
   for(const [u,v,w,h,k] of [[2,-7,1.15,.86,1],[37,0,1,.98,0],[61,8,1.27,.92,1],
    [92,13,1.31,.95,0],[120,24,1.1,1.21,1],[148,30,.9,1.06,0],[171,41,.8,.9,1]]){
    if(open&&u===2||!open&&u===92)continue
    const py=y+v*drop/54+6*sin(u*.33+y)
    const tone=light-(u<45?2:u===120?0:1)
    spray(at(u*z,py,w*z,h*Math.abs(z)),tone,k)
    if(u===148||u===61||u===171)layer.tips.push([round(x+facing*(u+20)*z),round(py+16*Math.abs(z)),d*facing])
   }
  }
  if(east){
   limb(-30,-240,46,5,false)
   limb(56,-183,47,6,false)
   limb(182,-237,74,5,true)
   limb(-17,254,45,7,false)
   limb(56,184,54,8,true)
   spray(at(35,95,1.26,1.3),7,false)
   spray(at(64,103,1.1,1.4),6,true)
   limb(192,122,51,7,true)
   limb(255,226,66,6,true)
  }else{
   limb(6,-210,67,5,true)
   limb(122,-168,56,6,true)
   limb(223,-253,54,6,false)
   limb(-32,241,51,7,false)
   limb(67,177,39,8,true)
   spray(at(-19,54,.97,1.4),4,true)
   spray(at(12,61,.84,1.17),6,false)
   spray(at(66,98,1.2,1.39),7,false)
   limb(162,158,57,7,true)
   limb(246,245,44,6,false)
  }
  return layer
 }
 // Nine cels share an attachment point. Only the ends of the pendant
 // sprays bend into the gust. Use a separate row for branches facing west.
 const cell=48
 function twigs(index,colors){
  const atlas=drawing(0,cell*9,cell*2)
  const z=[.26,.37,.59][index]
  for(let n=-4;n<=4;n++){
   for(let side=0;side<2;side++){
    const pen=atlas.stamp((n+4)*cell+16+(side?16:0),side*cell+3,
     side?-z:z,z*(1-.004*n*n),n*.045)
    spray(pen,index===2?6:5,false)
   }
  }
  return atlas.tile(colors)
 }
 const plant=[slopes,stand,()=>oldCedar(558,false),()=>oldCedar(2186,true)]
 let planes=[]
 const caches=[]
 function build(night){
  if(caches[+night])return caches[+night]
  plant.forEach((grow,i)=>planes[i]??=grow())
  const colors=night?moon:palettes
  const ends=colors.map((colors,i)=>twigs(i,colors))
  const parts=planes.map((p,i)=>({
   tile:p.tile(colors[min(i,2)]),left:p.left*.75,width:p.width*.75,
   speed:[.19,.34,.62,.58][i],tips:p.tips,ends:ends[min(i,2)]
  }))
  caches[+night]=parts
  if(caches[+!night])planes=[]
  return parts
 }
 // One stand of trees at a time, before the view is needed.
 function ahead(night){
  if(caches[+night])return false
  const next=plant.findIndex((_,i)=>!planes[i])
  if(next<0)build(night)
  else planes[next]=plant[next]()
  return true
 }
 function sway(g,part,dx,s,t){
  const wind=s.calm?0:max(s.rain||0,window.ValleyDay?.at(s).wind??.42)
  const force=min(4,.3+wind*3.9),time=t*1.52
  g.save()
  // Preserve the translation of the kitchen's preview through the panes.
  g.translate(dx,0)
  g.scale(.75,.75)
  for(const [x,y,side] of part.tips){
   if(y<-cell||y>=height-cell*.45)continue
   const phase=time-x*.013+y*.014
   const bend=wind?round(force*(.69*sin(phase)+.31*cos(phase*2.15))):0
   const west=side<0
   g.drawImage(part.ends,(bend+4)*cell,west?cell:0,cell,cell,x-(west?32:16),y-3,cell,cell)
  }
  g.restore()
 }
 // The same boughs seen individually on the slope below the porch.
 function crown(night,i){
  const tree=drawing(0,162,258)
  pine(tree,81,1,i%2?-119:119,209,(i%3-1)*8,i%5)
  return tree.tile((night?moon:palettes)[1+(i%3===1?0:1)])
 }
 return {build,ahead,sway,crown}
})()
