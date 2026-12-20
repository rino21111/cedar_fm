/* Same stepped cloud shapes and forest edges from the shore and porch.
   Draw into each view's own native grid without resampling. */
window.RidgeArt=(g,base,night)=>{
 'use strict'
 const {round,sin}=Math
 const ink=(x,y,w,h,c)=>{
  g.fillStyle=c
  g.fillRect(round(x),round(y),round(w),round(h))
 }
 const wash=(a,b,top,bottom)=>{
  const c=g.createLinearGradient(0,a,0,b)
  c.addColorStop(0,top);c.addColorStop(1,bottom)
  return c
 }
 // Each puff has a scalloped, sunlit crown and flat cool underside.
 // Index both sides by height so even tiny clouds have clean steps.
 const puffs=[
  [0,0,6,1,12,4,14,8,13,10,17,12,20,18,17,21,19,23,13,25,-14,25,-20,23,-22,18,-19,14,-15,13,-13,9,-11,7,-12,5,-8,1],
  [-8,1,0,0,6,1,9,3,4,3,2,5,7,6,5,9,1,10,4,12,1,13,-1,15,-1,12,-6,11,-7,13,-11,14,-13,18,-17,17,-21,20,-22,18,-19,14,-15,13,-13,9,-11,7,-12,5],
  [-10,4,-6,1,0,0,5,1,0,2,-2,4,-4,4,-3,7,-6,8,-11,7]
 ]
 function puff(x,y,z,dir){
  const colors=night?['#183266','#28477b','#386198']:[y>40?'#a3c3f1':'#88b2ed','#dae2f8','#fff1db']
  const width=z*dir*(1+.24*sin(x*.37))
  for(let i=0;i<puffs.length;i++){
   const points=puffs[i]
   for(let row=0;row<round(z*25);row++){
    const h=(row+.5)/z,cuts=[]
    const shift=sin(x)*h*.22+sin(x*.43+h)*.72
    for(let a=0,b=points.length-2;a<points.length;b=a,a+=2){
     const u=points[a+1],v=points[b+1]
     if((h<u)!==(h<v))cuts.push(round(x+width*(shift+points[a]+(points[b]-points[a])*(h-u)/(v-u))))
    }
    cuts.sort((a,b)=>a-b)
    for(let j=0;j<cuts.length;j+=2)ink(cuts[j],y+row,cuts[j+1]-cuts[j],1,colors[i])
   }
  }
 }
 // A ridge is a run of stepped silhouettes with little groups of
 // spruce sharing a shadow, picking up more haze toward the valley.
 function ridge(points,paint,size=0){
  g.fillStyle=paint
  for(let j=2;j<points.length;j+=2){
   const x0=points[j-2],y0=points[j-1],x1=points[j],y1=points[j+1]
   for(let x=x0;x<x1;x++){
    const y=round(y0+(y1-y0)*(x-x0)/(x1-x0)+.45*sin(x*.37)+.66*sin(x*.12))
    g.fillRect(x,y,1,base-y)
    if(!size||sin(x*1.23+size)+sin(x*.67)<.25)continue
    const h=round(size*(.54+.28*sin(x*2.71)+.16*sin(x*.54)+.21*sin(x*.085)))
    g.fillRect(x,y-h,1,h)
    if(h>1)g.fillRect(x-1,y-h+2,3,h)
    if(h>4)g.fillRect(x-2,y-h+5,5,h-3)
   }
  }
 }
 return {ink,wash,puff,ridge}
}

/* View up the inlet. The close cedars and both rocky spits frame three
   planes of distant forest. Work at painting size, before the dusk wash. */
window.beachHills=g=>{
 'use strict'
 const {round,sin}=Math
 const {ink,wash,puff,ridge}=RidgeArt(g,160)
 g.save()
 // Keep the banks and the crowns that break the skyline. This opening
 // follows the tree line used by the live mist and weather layers.
 g.clip(new Path2D(`M98 0 H1200 V17 L1191 21 L1182 41 L1174 39 L1164 50 L1154 31 L1141 55
  L1128 69 L1123 80 L1103 92 L1085 68 L1072 97 L1062 88 L1051 103
  L1042 96 L1032 106 L1022 82 L1008 108 L994 111 L981 122 L971 118
  L980 143 L968 145 L963 160 H294
  L285 149 L276 141 L276 122 L272 112 L266 117 L254 101 L241 81
  L232 103 L219 85 L211 76 L201 52 L188 71 L173 55 L157 20
  L140 46 L126 37 L112 40 Z`))
 ink(0,0,1280,160,wash(0,84,'#1c7cd9','#8cd4ff'))
 // Small breaks of cirrus between the higher summer cloud banks.
 for(const [x,y,w] of [[179,31,53],[203,35,55],[384,41,61],[466,29,39],[702,46,67],[811,29,43],[939,40,46],[1028,25,26]]){
  ink(x,y,w,1,'#c5e9ffb0')
  ink(x+w*.32,y-2,w*.39,2,'#eef8fdb5')
  ink(x+w+5,y,6,1,'#c5e9ffb0')
 }
 for(const [x,y,z] of [
  [220,50,.81],[236,43,.63],[279,27,.9],[309,13,1.12],[329,20,1.48],[353,8,1.45],[373,28,1.05],
  [338,34,1.35],[299,42,.95],[268,51,.7],[392,47,.86],[359,53,.8],
  [459,46,.74],[505,27,1.08],[543,43,1.08],[486,47,.98],[514,45,1],
  [622,6,1.64],[596,24,1.42],[654,28,1.23],[631,40,1.09],[580,51,.76],
  [686,48,.74],[708,42,.86],[837,52,.6],[1012,35,1],[1091,8,1.53],
  [1114,20,1.45],[1130,31,1.18],[1062,32,1.23],[1091,43,1.03],[1028,46,.83],
  [1052,51,.8],[670,52,.8],[317,53,.62],[443,53,.9],[582,41,1.19],
  [649,22,.63],[614,36,.56],[570,52,.74],[333,25,.65],[366,18,.52],
  [323,47,.82],[1079,23,.53],[1125,40,.7],[506,42,.59],[1020,51,.69]
 ])puff(x,y,z,x<575?-1:1)
 for(let i=0;i<62;i++){
  const x=202+15*i+6*sin(4*i),z=.51+.23*sin(5*i)+.1*sin(i*.24)
  puff(x,71-13*z+4*sin(i*.71),z,x<575?-1:1)
 }
 for(let i=0;i<41;i++){
  const x=184+23*i,y=72+round(1.6*sin(i*.66))
  ink(x,y,41+round(5*sin(i)),3,'#adcdf4')
  if(i%4)ink(x+6,y-1,13+round(9*sin(i)),1,'#eef1fc')
  ink(x+4,y+5,24,2,'#b8d8f9')
 }
 ridge([180,89,272,85,347,94,418,85,469,83,515,87,594,91,671,80,745,89,793,86,840,78,947,96,1112,66,1160,72],wash(80,121,'#3388d8','#88cbf5'))
 ridge([180,82,246,86,309,91,383,111,452,89,504,96,594,103,673,88,715,94,781,110,939,86,1081,103],wash(88,131,'#2778c7','#87c6f8'))
 ridge([181,93,293,109,366,99,456,110,530,118,590,103,641,107,683,119,726,126,803,107,861,113,953,128],wash(100,144,'#2369ab','#abd9fa'),3)
 ridge([198,88,299,106,419,129,518,109,578,121,650,135,748,124,815,133,901,113,1086,138],wash(102,145,'#267ac4','#b4dbfa'),3)
 for(const [x,y,w] of [[302,119,79],[565,131,112],[626,139,136],[680,133,85],[842,121,52],[403,126,91]]){
  ink(x,y,w,1,'#d8f5ff7a')
  ink(x+w*.18,y-2,w*.5,2,'#daedff67')
 }
 ridge([215,115,306,131,387,105,450,115,503,124,590,145,651,155,739,132,823,115,861,117,922,97,992,109,1060,102],wash(103,159,'#085398','#559acd'),7)
 ridge([208,120,291,143,394,113,443,131,480,126,551,151,590,152,648,160,708,150,762,135,797,134,820,122,904,128,937,104,1024,127],wash(111,157,'#377d88','#66b3c8'),5)
 ridge([245,141,316,136,370,125,399,119,469,147,503,141,567,155,612,157,652,162,768,147,796,141,833,128,873,130,937,112,956,122,1032,99],wash(111,158,'#105993','#51a0cd'),6)
 ridge([174,119,241,114,291,122,350,142,421,137,478,155,567,154,624,160,683,160,757,152,803,144,841,153,931,126,990,126,1070,115],wash(123,162,'#13457f','#277fb4'),10)
 for(const [x,y,w] of [[314,139,39],[422,149,64],[492,150,13],[756,143,53],[835,131,14],[916,138,55],[382,121,17]]){
  for(let i=0;i<w;i+=4){
   const top=y-4*sin(i/w*3)+2*sin(i)
   ink(x+i,top,5,4,'#5ba59c')
   ink(x+i+1,top-2,3,2,'#83b697')
   ink(x+i,top+5,3,3,'#4d93a8')
  }
 }
 ridge([202,133,286,125,340,151,409,143,466,159,590,159,705,160,825,151,887,155,958,130,981,137,1069,128],wash(129,161,'#14567a','#3787b3'),8)
 ridge([211,138,274,126,323,150,391,159,491,164,610,162,728,164,819,161,916,149,962,141,1003,130],wash(124,160,'#163d6d','#155880'),9)
 ink(257,148,759,12,wash(148,160,'#88c8ff00','#92caff51'))
 for(const [x,y,w] of [[289,155,76],[486,158,79],[536,149,48],[651,153,94],[781,157,42],[895,152,88]]){
  ink(x,y,w,1,'#abdbff59')
  ink(x+21,y-1,w*.34,1,'#b7dcf366')
 }
 // The antenna cap sits under the in-game blinking beacon.
 for(let i=0;i<38;i++){
  const w=round(i*.15)
  for(const side of [-1,1]){
   ink(921+side*w,58+i,1,1,i%14<7?'#a34d61':'#c3e4f8')
   if(i>10)ink(921+side*w*(i%10-5)/5,58+i,1,1,'#456a99')
  }
 }
 ink(919,67,5,2,'#d86b70');ink(917,81,9,2,'#be6176')
 g.restore()
 // Tapered sprays overlap the edge of the opening in the nearer trees.
 for(const [x,y,h] of [[155,27,34],[202,57,34],[241,85,33],[288,128,29],[280,123,34],[271,112,43],[962,125,32],[975,115,42],[982,112,41],[995,107,29],[1022,89,32],[1085,72,28],[1154,34,42],[1191,20,34]]){
  const dir=x<400?1:-1
  ink(x,y,1,h,'#203f50')
  for(let j=4;j<h;j+=4){
   const w=j*.25+sin(j+x)*1.3
   for(const side of [-1,1]){
    for(let i=0;i<w;i++){
     const u=x+dir*side*i,v=y+j+round(i*.5+sin(x+i+j))
     ink(u,v,1,4,'#0a4061')
     ink(u,v,1,2,side>0?(j%3===0?'#9db65b':'#4b8c55'):'#185466')
    }
   }
  }
 }
}
