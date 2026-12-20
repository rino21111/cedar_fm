/* The top of the lake trail. Native 1280 × 720 coordinates, looking
   past the eaves. Leave the water open to the moving Inlet underneath. */
window.YardView=(()=>{
 'use strict'
 const {sin,round,min,max,abs}=Math
 const colors=s=>s.split(' ').map(c=>'#'+c)
 const ink='#122235',tips=[]
 const near=colors('102438 0a3844 0e534e 26744f 78a33b bdd444 ffe26e')
 const cool=colors('10293c 0c4050 135957 226b64 388255 80ad45 d6ce59')
 const far=colors('124065 165475 206878 2d8081 55926f 8bae5e c3c96f')
 function brush(g){
  function r(c,x,y,w,h=1){
   g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(c,x,y,u,v,w=1){
   const n=max(1,round(abs(x-u)),round(abs(y-v)))
   for(let i=0;i<=n;i++)r(c,x+(u-x)*i/n,y+(v-y)*i/n,w,w)
  }
  // Whole-pixel scanlines keep both edges of a folded spray on the
  // same grid when drawn on opposite sides of a trunk.
  function shape(x,y,w=1,h=1){
   return (c,...a)=>{
    let lo=500,hi=0
    for(let i=0;i<a.length;i+=2){
     a[i]=x+w*a[i]
     a[i+1]=y+h*a[i+1]
     lo=min(lo,a[i+1]);hi=max(hi,a[i+1])
    }
    g.fillStyle=c
    for(let j=max(0,round(lo));j<round(hi);j++){
     const cuts=[],v=j+.5
     for(let i=0,k=a.length-2;i<a.length;k=i,i+=2){
      if((a[k+1]>v)!==(a[i+1]>v))
       cuts.push(round(a[k]+(v-a[k+1])*(a[i]-a[k])/(a[i+1]-a[k+1])))
     }
     cuts.sort((a,b)=>a-b)
     for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],j,cuts[i+1]-cuts[i],1)
    }
   }
  }
  function grad(y,v,...a){
   const b=g.createLinearGradient(0,y,0,v)
   a.forEach((c,i)=>b.addColorStop(i/(a.length-1),c))
   return b
  }
  return {r,shape,p:shape(0,0),line,grad}
 }
 function horizon({r,p,shape,grad}){
  r(grad(0,170,'#217edc','#70c3ff','#bbe4ff'),0,0,1280,389)
  for(const [x,y,w] of [[184,31,25],[235,20,37],[203,43,9],[296,14,42],[1008,78,70],[1117,59,73],[1144,63,22],[1108,83,91],[1201,80,19]]){
   r('#daf1ffb8',x,y,w);r('#f8fcffbd',x+w*.24,y-1,w*.31);r('#c9edff',x+w+6,y,5)
  }
  // Build cloud banks from occluding lobes, with level lower edges.
  function puff(x,y,w,h){
   const a=shape(x,y,w/50,h/30)
   a('#83b6f0',-2,29,1,20,5,19,4,14,8,11,12,10,14,4,21,0,28,0,34,4,35,9,42,11,43,15,47,16,51,23,50,28,39,30)
   a('#b1d3fa',0,25,1,20,5,19,4,14,8,11,12,10,14,4,21,0,28,0,34,4,35,9,42,11,43,15,47,16,50,21,47,22,43,19,41,23,37,22,35,19,30,21,29,17,24,15,22,12,17,12,12,17,16,17,19,22,12,20,8,23,5,22)
   a('#dfebff',4,17,5,13,9,10,12,10,14,4,21,0,28,0,34,4,35,9,39,10,34,11,31,9,32,13,29,16,24,13,26,9,23,7,19,8,16,13,11,13,7,17)
   a('#fff1dd',8,12,12,10,14,4,21,0,28,0,31,2,23,2,20,5,17,5,17,9,13,11)
   a('#deeaff',35,17,40,14,44,15,47,19,43,18,39,20)
  }
  for(const [x,y,w,h] of [[174,48,52,24],[213,45,47,21],[240,29,66,38],[279,-3,78,68],[333,12,65,52],[379,29,44,36],[303,34,45,31],[265,42,48,25],[358,47,37,19],[196,57,86,14],[233,53,137,16],[309,58,91,11],
   [1154,43,54,27],[1179,23,74,47],[1130,87,37,20],[1152,73,57,35],[1020,119,81,49],[1072,108,62,55],[1114,127,39,34],[1140,141,54,21],[1050,137,44,29]]){
   puff(x,y,w,h)
  }
  p('#90b9f2',900,160,1089,158,1164,160,1245,150,1280,150,1280,200,900,200)
  r('#c5e2ff',1120,164,61);r('#c5e2ff',1110,165,41)
  function ridge(c,x,y,slope,depth){
   for(let i=x;i<1280;i++){
    const z=i-x,v=y+z*slope+sin(i*.07)*2+sin(i*.11)
    const h=depth*(.61+sin(i*.69)*.21+sin(i*2.2)*.37)
    r(c,i,v-h,1,220-round(v-h))
    if(h>3)r(c,i-1,v-h+2,3,h-1)
   }
  }
  ridge(grad(163,194,'#3188cc','#a6d3fe'),1006,187,-.073,3)
  ridge(grad(170,211,'#2e74bd','#84c9f9'),1006,165,.11,5)
  r('#a5cef7',1142,178,37);r('#b1d7f7',1148,179,13)
  ridge(grad(184,211,'#155d9b','#67c3f3'),1002,174,.12,6)
  ridge(grad(190,212,'#135792','#3b96d2'),1037,207,-.093,5)
  ridge(grad(198,214,'#18598c','#4ca3d5'),1018,183,.19,8)
  r('#78c9e8',1066,214,178);r('#98cde2',1093,211,31);r('#87c9ed',1143,212,27)
  r('#173646',879,181,128,164)
 }
 // A spray may face either way. Keep the warmest edge on top and
 // carry a little reflected sky on the underside of the low boughs.
 function spray({shape},x,y,w,h,palette,light,move=false){
  const [edge,dark,teal,green,leaf,sun,gold]=palette
  const a=shape(x,y,w/36,h/22)
  if(sin(x*.458+y*.283)>.36){
   a(edge,0,1,8,4,15,6,18,10,28,10,36,16,38,22,31,18,29,23,24,15,21,18,15,14,12,20,8,14,4,14)
   a(dark,1,0,10,4,17,4,22,9,29,9,34,13,36,19,31,15,29,19,24,12,21,15,15,11,12,16,8,9,4,12)
   a(light?green:teal,0,1,8,0,13,3,18,4,25,9,30,8,36,13,36,17,32,13,28,14,24,10,19,11,13,8,10,12,7,7,3,8)
   a(light?leaf:green,2,1,6,-1,13,2,17,1,24,6,29,6,35,12,28,9,24,11,19,8,18,6,14,8,12,5,7,6)
   if(light){
    a(sun,1,0,7,-1,13,2,16,1,21,3,25,6,30,7,34,12,28,9,25,9,20,5,16,5,15,7,10,3,6,3)
    a(gold,11,2,16,0,21,3,16,2,15,4)
   }
  }else{
   a(edge,-2,7,0,0,6,3,12,3,14,6,23,6,27,10,32,9,37,13,34,14,37,20,31,18,28,15,27,21,23,18,21,14,19,19,15,15,13,22,10,18,9,12,5,15,4,11,0,13)
   a(dark,0,3,5,3,8,5,15,4,21,8,28,8,33,11,36,17,30,14,28,12,26,17,21,12,19,16,14,11,12,19,10,11,6,12,6,9,1,10)
   a(light?green:teal,-2,5,1,1,6,0,11,2,13,1,18,5,22,4,27,8,34,8,38,13,31,11,27,12,23,10,21,13,18,9,14,8,12,12,9,8,6,10,6,6,2,8)
   a(light?leaf:green,1,2,5,0,12,2,17,1,21,4,26,5,31,8,34,6,37,9,30,10,24,8,20,9,17,6,14,6,13,9,10,5,7,5,4,3)
   if(light){
    a(sun,3,2,7,-1,12,1,17,0,21,3,26,4,31,7,36,6,34,9,28,8,23,6,21,8,18,4,12,3,9,5,8,2)
    a(gold,13,1,17,-1,22,3,18,2,16,3)
    a(leaf,25,10,30,10,34,14,29,12,28,15)
   }
  }
  if(move)tips.push([round(x+.80*w),round(y+.36*h),Math.sign(w),light?sun:green,light?gold:leaf])
 }
 function fir(b,x,y,h,w,palette,lean){
  const {p}=b
  const z=y+h,u=x+lean
  p(palette[0],x,y,u+w*.11,z,u-w*.12,z,x-1,y+h*.1)
  p(palette[1],x,y,x+w*.13,y+h*.25,u+w*.64,z-h*.16,u,z-h*.22,u-w*.62,z-h*.11,x-w*.11,y+h*.35)
  p(palette[4],x,y,x+3,y+h*.1,x+1,y+h*.07,x,y+h*.1)
  for(let i=0;i<9;i++){
   const f=.095+i*.091
   if(x<785&&y+h*(f-.05)>76)break
   for(const dir of [-1,1]){
    if(y+h*(f+.32)<0)continue
    const span=.24+f*.95+sin(x+i*18+dir)*.13
    const warm=dir<0?sin(x+i*.79)>.14:sin(x*.35+i*3)>.71
    spray(b,x+f*lean,y+h*(f+dir*sin(x+i)*.024),w*dir*span,h*(.093+span*.088),palette,warm)
   }
  }
 }
 // Vertical scales of cedar bark catch long, broken shafts of sunlight.
 function bole({shape},x,width,lean){
  const a=shape(x,0,width/70,1)
  a(ink,1,-4,64,-4,70+lean,387,-9+lean,387)
  a('#342636',3,0,61,0,65+lean,367,-6+lean,367)
  a('#62403f',3,0,50,0,38,133,50+lean,292,-5+lean,356)
  a('#a85a32',3,0,32,0,33,51,40,69,29,86,25,147,37,177,29,227,39,260,8+lean,285,-3+lean,350)
  a('#e98236',4,0,16,0,24,33,20,45,36,77,29,89,12,65,8,32,5,41)
  a('#f1913e',3,114,16,130,41,192,38,212,15,166,4,157)
  a('#392337',38,0,45,26,41,39,46,100,39,124,42,162,46,154,44,140,48,89,50,138,48,177,51,180,54,127,48,43,51,0)
  for(let i=0;i<16;i++){
   const u=4*i+2,base=u+lean
   const shade=u<19?'#84372b':u<38?'#50272d':u<51?'#472c31':'#241e31'
   a(shade,u,0,u+4,0,u+4,33,u+1,49,u+4,91,u+5,144,base+1,199,base+3,326,base,321,base,286,base-4,261,base-1,196,u+1,146,u-2,72,u,46)
   for(let j=0;j<11;j++){
    const y=round(17+31*j+sin(i*7+j*3)*13)
    const v=u+round(lean*y/365+2*sin(y))
    const lit=u<34&&sin(y*.076-u*.15)+.4*sin(y*.23)>.04
    const c=lit?u<18?'#ffce5f':'#ed8f39':u<32?'#ca7138':u<43?'#99543a':u<54?'#62404a':'#433345'
    a(c,v,y-15,v+2,y-10,v+2,y+2,v+4,y+7,v+1,y+5,v,y+11,v-1,y+2)
    if(lit)a('#ffec91',v+1,y-9,v+2,y,v,y+5)
   }
  }
 }
 function branch(b,x,y,dx,dy,scale,lit,motion){
  const {line,shape}=b
  const n=round(abs(dx)/(19*scale)),dir=Math.sign(dx)
  const Y=f=>y+dy*f+sin(f*3.14)*(9+9*sin(dx))*scale
  for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n,w=round(1+(1-u)*5*scale)
   line(ink,x+dx*u,Y(u),x+dx*v,Y(v),w)
   if(w>2)line('#784132',x+dx*u+1,Y(u),x+dx*v+1,Y(v),2)
  }
  for(let i=0;i<=n;i++){
   const u=i/n,k=sin(i*7.7+y),h=(34-u*15+k*6)*scale
   const light=lit&&k>-.66
   spray(b,x+dx*u,Y(u)-3,(38-11*u)*dir*scale,h,light?near:cool,light,motion&&i>n*.4&&i%2===0)
   if(k>.48&&i<n-1){
    const a=shape(x+dx*u,Y(u)+h*.35,dir*scale,scale)
    a(ink,-1,1,6,4,10,11,11,18,7,16,8,25,2,20,-2,28,-4,21,-3,9)
    a(cool[1],1,1,6,6,8,14,5,11,6,21,1,17,-1,23,-3,18,-2,9)
    a(light?near[3]:cool[2],0,2,5,6,6,11,3,9,2,18,0,12,-2,17,-3,12)
    a(light?near[5]:cool[3],-1,3,3,5,4,8,2,7,2,12,0,8,-1,12)
   }
   if(i<n&&k<.55)spray(b,x+dx*u+dir*6,Y(u)-13*scale,dir*29*scale,h*.88,near,lit&&i%3!==1)
  }
 }
 function wires({r,line,p}){
  const steel='#a4998c',brown='#864523',lit='#f7a749'
  // The service drops sag under their own weight on either side.
  for(const [x,y,u,v,sag] of [[1046,64,965,134,21],[1100,63,1282,136,29],[1070,62,1281,173,19],[1068,61,1032,95,13]]){
   const z=max(x,u)-min(x,u)
   for(let i=0;i<=z;i++){
    const f=i/z
    r(ink,x+(u-x)*f,y+(v-y)*f+4*sag*f*(1-f),1,2)
   }
  }
  p(ink,1063,48,1066,46,1073,46,1076,48,1078,332,1060,332)
  r('#4f2d2b',1064,48,10,262);r(brown,1064,48,7,264)
  r(lit,1064,48,3,249);r('#ffdd8c',1065,48,7,1)
  r('#552624',1068,84,1,142)
  for(let j=0;j<11;j++){
   const y=96+j*16
   r('#64342d',1065+j%3,y,2,6+j%5)
   r('#e78839',1070,y+4,1,5)
   r('#462c2f',1064,y+2,3)
  }
  line(ink,1049,64,1068,85,3);line(ink,1089,64,1067,85,3)
  line(steel,1050,64,1068,84);line(steel,1089,65,1068,84)
  r(ink,1038,59,69,8);r(brown,1039,60,67,5)
  r(lit,1040,60,64);r('#cc7132',1039,61,39)
  for(const x of [1047,1070,1099]){
   if(x!==1070){
    r(ink,x-1,53,3,7);r(ink,x-4,52,9,5);r(ink,x-3,50,7,3)
    r(steel,x-2,51,4,5);r('#fff7cb',x-3,53,6);r('#554246',x-3,54,7)
   }
   r(ink,x-1,62,3,3);r('#ffdd99',x-1,62,2)
  }
  // Transformer can, porcelain bushings, hoops and service loop.
  for(const y of [95,119,139,169,230]){
   r(ink,1063,y,13,4);r(steel,1064,y+1,9);r('#fff1b9',1064,y+1,3)
  }
  line(ink,1049,91,1040,119,2);line(ink,1040,119,1048,137,2)
  line(ink,1048,137,1058,141,2);line(ink,1058,141,1068,130,2)
  for(const x of [1049,1057]){
   r(ink,x-2,86,5,12)
   for(const y of [87,90,93])r('#f4d6aa',x-1,y,3)
  }
  r(ink,1044,95,18,34);r(ink,1046,94,13,36)
  r('#575060',1045,97,15,30);r(steel,1046,97,10,30);r('#ffdea1',1046,97,6,29)
  r('#fff4bc',1048,102,2,21);r('#776770',1054,105,1,13)
  for(const y of [96,100,124]){
   r(ink,1043,y,19,2);r('#dbc69d',1044,y,12);r('#fff7da',1046,y,6)
  }
  r('#5f4d46',1051,110,6,5);r('#f7d673',1052,111,4,2)
 }
 // Each bank has a darker bed of broad leaves under the new shoots.
 function bramble({shape},x,y,w,h,lit){
  const a=shape(x,y,w/50,h/34)
  const [edge,dark,teal,green,leaf,sun,gold]=lit?near:cool
  a(edge,0,0,2,-13,7,-12,5,-19,13,-20,14,-28,19,-24,24,-32,29,-29,37,-31,42,-25,41,-17,49,-18,47,-11,51,-7,47,1)
  a(dark,2,-3,3,-10,10,-7,6,-16,16,-18,16,-24,26,-23,28,-28,34,-24,39,-24,37,-17,46,-14,42,-11,46,-6,40,-8,38,-5,28,-9,24,-6,16,-11,12,-5,7,-8)
  for(const [u,v,dir] of [[8,-10,1],[39,-13,-1],[22,-11,1],[13,-17,1],[30,-18,-1],[24,-25,1]]){
   const k=sin(u+x*.38+(lit ? .83 : 0)),c=k>.27?leaf:green,b=k>.27?sun:leaf
   const tuft=shape(x+u*w/50,y+v*h/34,w/50*dir,h/34)
   tuft(teal,-6,0,0,1,-3,-4,2,-3,3,-9,7,-5,6,-2,12,-5,11,-1,8,1,9,4,6,3,2,7,1,3,-3,4)
   tuft(c,-7,-4,-3,-4,1,0,1,-5,4,-9,7,-6,5,-2,10,-5,13,-4,8,-1,4,-1,2,3,-1,1,-4,1)
   tuft(b,-6,-5,-2,-5,0,-2,-4,-3,2,-6,5,-10,6,-6,3,-5,4,-2,9,-6,11,-5,7,-2,4,-2,3,0,2,-2)
   if(k>.27&&lit){
    tuft(gold,3,-8,5,-11,7,-10,5,-7)
    if(v===-25||v===-17)tips.push([round(x+u*w/50),round(y+(v-3)*h/34),dir,sun,gold])
   }
  }
 }
 function stone({shape},x,y,w,h){
  const a=shape(x,y,w/42,h/25)
  a(ink,0,-1,5,-14,16,-24,26,-25,31,-21,42,-6,42,-1,31,1,16,-1,9,1)
  a('#474051',2,-2,7,-13,17,-23,24,-22,38,-8,40,-3,29,-6,24,-2,15,-6,10,-2)
  a('#75616a',3,-5,7,-14,18,-23,26,-24,32,-18,35,-10,27,-15,21,-7,18,-11,12,-11,8,-6)
  a('#bd8658',5,-9,10,-18,16,-23,25,-24,29,-20,20,-19,17,-14,14,-16,11,-11)
  a('#ffd589',8,-14,14,-22,24,-24,20,-21,16,-21,14,-18,12,-18)
  a('#1c2439',29,-13,32,-6,37,-3,29,-5)
 }
 function verge(b){
  const {r,p,shape}=b
  // Three bends in the footpath. The last turns through the gap
  // between the signpost and the granite, onto the wider drive.
  r('#203837',880,334,400,55)
  p('#485836',1050,364,1135,337,1240,337,1248,360,1280,355,1280,389,1060,389)
  p('#ad7857',1169,342,1201,342,1194,349,1165,357,1171,362,1213,369,1237,378,1280,384,1280,389,1143,389,1130,371,1137,353)
  p('#6f5154',1175,342,1194,342,1172,347,1161,355,1171,361,1213,369,1195,370,1164,364,1141,366,1167,372,1140,371,1174,380,1192,384,1145,388,1128,370,1139,350)
  p('#e3a462',1142,356,1161,352,1178,352,1159,357,1167,361,1186,365,1170,364,1151,359,1142,360)
  p('#efae65',1132,370,1164,373,1176,370,1206,371,1218,376,1181,376,1197,379,1167,381,1154,375)
  p('#ffdd8d',1145,372,1171,374,1188,372,1204,374,1172,376)
  p('#ffdf8d',1154,353,1176,352,1168,355,1152,356)
  p('#926358',1170,381,1200,379,1226,381,1216,384,1191,383,1195,386)
  for(let i=0;i<42;i++){
   const x=1176+sin(i*1.3)*32,y=364+sin(i*13.33)*17+i%6
   r(i%2?'#ffdd825a':'#47293966',x,y,2+i%4)
   if(i%3===1)r('#ffde944d',x-3,y+1,5)
  }
  // The last pebbles and needle shadows overlap the top of the
  // packed gravel, breaking the edge where the two planes meet.
  p('#966459',1150,379,1163,385,1196,385,1189,389,1202,392,1175,390,1160,393,1144,387)
  p('#79575a',1144,384,1162,391,1171,395,1154,393,1161,398,1144,396)
  p('#966459',1225,382,1254,377,1280,381,1280,390,1260,391,1268,388,1244,389,1245,386)
  p('#bc8059',1192,380,1210,378,1218,382,1241,388,1221,386,1225,389,1208,387,1214,384)
  p('#ce905a',1196,381,1209,379,1216,382,1210,383)
  for(let i=0;i<73;i++){
   const x=1159+i*1.7,y=386+sin(i*21)*5+sin(i)*2
   r(i%2?'#70445272':'#d28b578a',x,y,2+i%4)
   if(i%7===0){
    r('#57394d',x-2,y+1,6);r('#996656',x-1,y,4);r('#fcbc75',x,y-1,2)
   }
  }
  for(const spec of [
   [894,350,87,77,0],[937,357,66,90,0],[985,376,62,88,0],
   [874,307,68,97,0],[902,292,55,70,0],[940,283,73,48,1],[972,300,47,41,1],[984,327,73,86,0],
   [1017,339,54,75,1],[1038,360,60,66,0],[1065,370,44,64,1],[1100,363,39,41,0],
   [1117,353,49,25,0],[1163,348,23,14,0],[1188,350,26,26,1],[1207,367,36,47,0],[1242,361,46,65,1],
   [1182,363,25,20,1],[1204,371,27,17,1],[1056,391,82,37,0],[1080,389,58,39,0]
  ])bramble(b,...spec)
  stone(b,1231,379,64,45);stone(b,1214,378,24,18)
  stone(b,1063,396,44,29);stone(b,1094,396,26,15)
  // Oxeye daisies along the sunny opening.
  for(const [x,y] of [[1079,320],[1087,314],[1094,324],[1104,321],[1211,354],[1223,349],[1232,352],[1207,361]]){
   r('#79a042',x,y,1,13)
   const f=shape(x,y)
   f('#a1b136',-5,3,-2,3,0,7,3,4,5,4,1,9,0,10)
   r('#ffe5b6',x-3,y-1,7,2);r('#fff1cc',x-1,y-3,3,5)
   r('#ff9d39',x-1,y-1,3,2)
  }
  p('#343436',986,380,1094,385,1137,378,1153,391,1167,401,1148,404,1077,397,982,389)
  for(const [u,v,n] of [[1033,389,26],[1109,396,15],[1081,399,25],[1239,383,15],[1200,374,7],[1170,354,6]]){
   for(let i=0;i<n;i++){
    const x=u+i*3,y=v+round(i*.22+sin(i*2.6)*2),h=6+sin(i*5+u)*5
    const a=shape(x,y,i%2?-1:1,1)
    a(ink,-6,-h,-1,-3,0,-h-4,2,-5,5,-h,3,0,-3,1)
    a(i%3===0?'#609236':'#356b41',-6,-h,-1,-3,0,-h-4,2,-5,5,-h,2,-2,-2,-1)
    a(i%3===2?'#e9ca41':'#8aae3f',0,-h-5,2,-h,0,-3)
   }
  }
 }
 function build(g){
  const b=brush(g)
  tips.length=0
  horizon(b)
  // Preserve the live parallax and glints on the inlet below.
  g.clearRect(1039,215,207,119)
  for(const spec of [
   [32,-87,211,41,cool,-7],[100,-103,199,38,near,6],[351,21,101,23,far,5],[446,-22,145,37,cool,-4],[600,-56,184,46,cool,6],
   [674,-25,132,37,cool,3],[776,-71,220,56,cool,9],[870,-38,337,82,cool,12],[928,-60,387,76,near,-4],
   [1007,58,274,55,cool,5],[1022,155,204,58,far,13],[1082,200,162,32,cool,1],[1121,274,100,24,far,2],
   [1155,288,67,17,cool,-5],[1170,269,90,16,far,0],[1195,246,129,28,far,7],[1223,180,182,37,cool,0]
  ])fir(b,...spec)
  bole(b,962,71,7)
  bole(b,1234,44,3)
  bole(b,88,31,-5)
  for(const spec of [
   [92,41,-45,24,.72,false,false],[96,46,25,16,.58,false,false],
   [106,-9,-91,17,1.02,true,true],[79,-43,-43,59,.92,true,true],
   [913,123,48,43,.84,false,false],[899,195,29,32,.74,true,false],[968,-21,-57,42,1,true,true],
   [99,-14,74,56,.94,false,true],[93,-1,-97,39,1,true,true],[114,-5,54,10,.82,true,true],
   [535,-25,-60,69,.81,true,true],[543,5,72,49,1.05,false,true],[568,-11,-54,38,1.08,true,true],
   [697,-37,88,81,1,false,false],[709,-20,-66,71,.94,true,true],[905,-18,-115,60,1.15,false,true],
   [932,-24,-174,65,1.21,true,true],[808,-25,-108,46,.94,true,true],[982,-61,67,80,1,false,false],
   [1247,210,-27,51,.79,false,true],[1259,200,42,44,.89,true,false],[1250,157,-64,53,.89,true,true],
   [1251,99,-67,63,.88,false,true],[1258,64,-84,50,.93,true,true],[1255,97,28,44,.88,true,false],
   [1266,12,-101,42,.92,true,true],[1257,-62,-118,72,1.15,false,true],[1110,-58,-39,55,.82,false,true]
  ])branch(b,...spec)
  wires(b)
  verge(b)
 }
 // Distinct day, moonlight and harvest plates all use one canopy.
 let canopy
 function paint(g){
  if(!canopy){
   canopy=document.createElement('canvas')
   canopy.width=1280;canopy.height=410
   build(canopy.getContext('2d'))
  }
  g.clearRect(0,0,1280,389)
  g.drawImage(canopy,0,0)
 }
 function animate(g,s,t,night){
  if(s.calm||night)return
  const day=max(0,min(1,(s.minute-325)/48,(1110-s.minute)/46))
  const rain=s.rain||0,wind=(1+rain)*(1-.68*(window.ValleyDay?.at(s).still||0))
  g.save()
  const {r}=brush(g)
  for(const [x,y,d,c,lit] of tips){
   const a=t*(1.75+rain)-x*.019+y*.046
   const shift=round((sin(a)+.4*sin(a*2.7))*wind*1.4)
   g.globalAlpha=day*(1-.5*rain)*(.75+.19*sin(a+.7))
   r(c,x,y,4*d,2);r(c,x+3*d,y+round(shift*.5),4*d,2)
   r(c,x+6*d,y+shift-1,4*d,2);r(lit,x+8*d,y+shift-2,3*d)
  }
  g.restore()
 }
 return {paint,animate}
})()
