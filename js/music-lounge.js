/* Music room, foreground. All contours are in the native 1280 x 720
   grid, including the cup, the sock tucked in the arm, and the guitar. */
window.MusicLounge=(()=>{
 'use strict'
 const {sin,cos,round,min,max,abs,sqrt}=Math
 const ink='#201327'
 const palette=hex=>hex.split(' ').map(c=>'#'+c)
 function brushes(g){
  function r(c,x,y,w,h=1){
   g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function oval(c,x,y,w,h){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-(j/(h+.35))**2))
    r(c,x-a,y+j,2*a+1)
   }
  }
  function line(c,x,y,u,v,size=1){
   const n=max(abs(x-u),abs(y-v),1)
   for(let i=0;i<=n;i++)r(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size)
  }
  function p(c,...a){
   const ys=a.filter((_,i)=>i%2)
   for(let y=min(...ys);y<max(...ys);y++){
    const cuts=[]
    for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
     const top=a[j+1],bottom=a[i+1]
     if((top>y)!==(bottom>y))cuts.push(round(a[j]+(a[i]-a[j])*(y+.5-top)/(bottom-top)))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i<cuts.length;i+=2)r(c,cuts[i],y,cuts[i+1]-cuts[i])
   }
  }
  function grad(x,y,w,h,...colors){
   const c=g.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((k,i)=>c.addColorStop(i/(colors.length-1),k))
   return c
  }
  return {r,oval,line,p,grad}
 }
 function carpet({r,p,line,oval},night){
  const [deep,wool,blue,border,gold,pale]=palette(night?'19172b 292538 3c3547 573642 aa5b38 d28a53':'1e213e 333956 485172 824946 e39258 ffd598')
  // Taper the weft, border and fringe as one piece of fabric.
  const xAt=(x,y)=>round(568+(x-568)*(1+(y-505)/2800))
  const band=(c,a,b,y)=>r(c,xAt(a,y),y,xAt(b,y)-xAt(a,y))
  p('#29132576',766,508,1228,514,1274,701,1268,706,777,706)
  for(let y=505;y<699;y++){
   const u=min(y-505,698-y)
   band(ink,762,1226,y)
   band([ink,ink,gold,gold,deep,blue,blue,border][u]||wool,764,1224,y)
   if(y%4===0&&u>6)band('#ffe9b30e',771,1217,y)
   if(u>3){
    for(const side of [-1,1]){
     const a=994+side*229
     band(gold,a-1,a+2,y)
     band(deep,a-1-side*2,a+2-side*2,y)
     if(y%5<2)band(ink,a-2+side*4,a+3+side*4,y)
    }
   }
   if(u>21){
    band(gold,784,1204,y)
    band(deep,786,1202,y)
    if(u>24)band(wool,788,1200,y)
    if(u%7===0)band('#c4d4ed0d',788,1200,y)
   }
  }
  function motif(x,y,k){
   const u=xAt(x,y)
   for(let j=-5;j<=5;j++){
    const h=(5-abs(j))*1.3
    r(k,u-h,y+j,round(h*2)+1)
   }
   r(wool,u-3,y-1,7,3)
   if(k===pale)r(gold,u-1,y-3,3,7)
   else r(pale,u-1,y-2,3,5)
   r(k,u-9,y,2);r(k,u+8,y,2)
  }
  for(let i=0;i<21;i++){
   motif(784+i*21,519,i%2?gold:pale)
   motif(784+i*21,684,i%2?gold:pale)
  }
  for(let i=0;i<10;i++)for(const x of [776,1212])motif(x,530+16*i,gold)
  for(let i=0;i<7;i++)for(let j=0;j<15;j++){
   const y=542+i*20,x=xAt(801+j*27+(i%2)*9,y)
   const light=(i+j)%3===0?'#d79e7859':'#aba6ab40'
   line(light,x-5,y,x,y-3);line(light,x,y-3,x+5,y)
   r(light,x-1,y+1,3)
   if((i+j)%2===0){
    line(light,x-5,y,x,y+3);line(light,x,y+3,x+5,y)
    r(light,x-7,y,2);r(light,x+6,y,2)
   }
  }
  // Ground the upholstery and the two splayed feet of the coffee table.
  p('#0f122994',836,544,1175,545,1184,574,1148,587,865,590,838,580)
  oval('#100e245e',1008,643,144,29)
  for(const x of [862,1163,922,1101])oval('#100d23a8',x,x===862||x===1163?578:671,15,4)
 }
 function furniture({r,p,oval,line,grad},night){
  const [dark,side,fold,face,rim,sun,hot]=palette(night?'542026 802a18 a43c16 c25114 e57119 ff9f21 ffcd56':'672328 913316 b74917 da6017 ef801b ffa928 ffc956')
  // Low legs and hardwood stretcher behind the cushions.
  for(const x of [856,1155]){
   const k=x===856?-3:4
   p(ink,x,551,x+13,551,x+k+11,579,x+k,579)
   p('#834224',x+3,560,x+10,560,x+k+7,577,x+k+2,577)
   line('#c76928',x+4,564,x+k+3,574)
  }
  r(ink,850,488,315,74);r(side,855,547,304,12)
  r(fold,857,546,300,4)
  for(let i=0;i<2;i++){
   const x=873+i*134,end=x+134
   p(ink,x,426,x+5,419,end-4,419,end+2,426,end+2,495,x,495)
   const tone=grad(x,420,0,70,i?rim:face,face,fold,side)
   const welt=i?'#ffbd56':'#ff993e'
   p(tone,x+2,427,x+6,421,end-5,421,end,426,end,487,end-4,491,x+5,491,x+2,486)
   p(i?sun:rim,x+2,430,x+6,421,end-6,421,end-1,427,end-1,431,x+10,431)
   r(i?hot:sun,x+7,421,120,2)
   r(dark,x+5,487,124,3)
   p('#57152942',x+1,435,x+7,477,x+41,489,x+4,489)
   p('#71301b5e',end-14,488,end-4,472,end-6,451,end-1,429,end,490)
   p('#ffc96b47',x+8,422,x+75,422,x+80,431,x+56,431,x+21,428)
   r(welt,x+16,423,53)
   r('#52202b7d',x+5,431,118)
   r('#ffd2677a',x+9,433,93)
   line('#ffbb5e59',x+3,435,x+4,483)
   for(let j=0;j<20;j++){
    const u=x+7+j*6
    r('#60242440',u,432,2,51)
    r('#ffb55a38',u+2,431,1,49)
    line('#a444243d',u,431,u+3,423)
   }
   // Narrow folds where the cushion pulls in around a covered button.
   for(const u of [x+36,x+98]){
    p('#5623294a',u-10,448,u-1,452,u+7,445,u+3,454,u+8,465,u-1,458,u-8,461,u-4,454)
    oval(side,u,454,3,3);r(rim,u-1,453,3,2)
   }
   const a=869+i*141,b=a+141
   p(ink,a,521,x+5,488,end-2,488,b+2,519,b,545,a+1,545)
   p(fold,a+2,521,x+7,490,end-3,490,b,520,b-4,542,a+4,542)
   p(grad(a,490,0,34,fold,face,rim),a+2,522,x+7,491,end-4,491,b-1,521,b-5,524,a+5,524)
   r(dark,a+5,540,131,3);r(sun,a+8,522,120,1)
   r(face,a+7,525,129,3)
   p('#761f1a49',a+2,520,x+8,493,x+36,493,x+11,499,a+8,520)
   p('#ffca6159',a+6,521,a+122,521,a+116,524,a+23,524)
   r(dark,a+3,544,135,3)
   r('#ea7d3c61',a+5,548,134)
   for(let j=0;j<21;j++){
    const u=a+7+j*6
    line('#8c301853',u,523,x+9+j*6,492)
    r('#70242540',u,526,2,14)
   }
  }
  // Broad upholstered arms. The white sock is a separate gameplay prop.
  for(const x of [842,1151]){
   const a=x===842?12:-11
   p(ink,x,488,x+a,452,x+a+23,452,x+30,488,x+30,562,x,562)
   p(side,x+2,488,x+a+2,454,x+a+21,454,x+28,488,x+27,559,x+3,559)
   p(rim,x+2,487,x+a+2,454,x+a+20,454,x+26,486)
   r(sun,x+3,485,23,3)
   r(grad(x+4,0,21,0,side,fold,face,fold,side),x+4,489,20,66)
   r('#f9884377',x+3,492,2,61);r(hot,x+8,486,10)
   line('#ffe1798c',x+a+3,455,x+3,484)
   for(let j=0;j<4;j++)r('#69262457',x+6+j*5,491,1,64)
   for(let v=0;v<6;v++)r('#a247203d',x+a-round(v*a/6)+2,458+v*5,20+v*.7)
  }
 }
 function textiles({r,p,line},night){
  const [deep,indigo,sky,edge]=palette(night?'171329 212039 39324b 715861':'171932 273250 46587e 8290a9')
  // A wool throw turns over the right back, seat and front edge.
  p(ink,1047,519,1070,488,1094,454,1136,442,1155,439,1172,445,1183,475,1163,469,1153,474,1145,506,1120,535,1113,564,1046,544)
  p(indigo,1049,519,1070,489,1096,455,1138,444,1156,441,1171,447,1180,471,1165,466,1152,471,1143,505,1119,534,1111,562,1048,543)
  for(let j=0;j<6;j++){
   const u=1050+j*11+(j%2)*2,y=518+j*2
   p(sky,u,y,u+18,492+j*2,u+42,456,u+48,454,u+23,496+j*2,u+4,y+1,u+1,y+23,u-2,y+22)
   p(deep,u+5,y,u+26,493+j*2,u+10,y+3,u+9,y+24,u+5,y+23)
   line(edge,u,y,u+6,y-7)
  }
  for(let j=0;j<4;j++)p(sky,1133,449+j*6,1156,443+j*6,1168,446+j*5,1175,455+j*4,1163,448+j*5,1154,446+j*6)
  p('#7696bf4a',1049,518,1060,502,1110,513,1125,508,1114,531,1091,525)
  p('#9eb4ce4c',1051,517,1057,512,1081,518,1095,518,1114,526,1112,529)
  for(const y of [530,534])line('#c89363',1049,y,1114,y+16)
  for(let j=0;j<13;j++){
   const x=1049+j*5,y=542+round(j*1.46)
   line(ink,x,y,x-1,y+11,3)
   line('#f4c488',x+1,y+1,x,y+10,1)
  }
  function pillow(x,y,k,colors){
   const [shade,fold,face,rim]=palette(colors)
   const shape=(c,...xy)=>p(c,...xy.map((v,i)=>i%2?round(y+v+k*xy[i-1]*.23):round(x+v-k*xy[i+1]*.23)))
   shape('#180f2477',-4,8,18,-2,66,9,65,57,-6,57)
   shape(ink,-3,-2,11,0,38,-2,56,-3,60,0,62,12,60,38,63,52,59,54,47,53,18,54,-3,54,-1,37,-2,19)
   shape(shade,-1,-1,14,2,38,0,58,-1,60,12,58,38,61,52,47,51,18,52,-1,52,1,37,0,19)
   shape(face,1,1,11,3,55,1,58,16,55,36,58,49,43,45,12,49,4,45,6,31)
   shape(rim,1,1,15,3,55,1,58,8,47,6,22,8,12,7)
   shape(fold,1,1,13,15,22,16,9,18)
   shape(fold,0,29,12,26,28,26,31,16,33,24,44,25,58,19,48,28,34,28,29,43,28,29,13,29)
   shape(rim,16,20,24,22,28,26,24,25)
   shape(rim,34,28,43,28,54,32,40,30)
   shape(shade,60,52,46,45,54,46,56,38)
   shape('#49182944',4,45,24,47,39,43,53,46,48,50,19,51,8,50)
   shape('#fff2ad50',39,6,57,3,55,11,58,19,48,8)
   shape('#6123303a',59,13,56,27,52,31,53,40,58,47)
   for(let i=0;i<9;i++){
    const u=8+5*i
    shape('#fff7a87f',u,4,u+2,4,u+2,5,u,5)
    shape('#ffe39774',u,48,u+3,48,u+3,49,u,49)
   }
  }
  pillow(876,457,-1,night?'884532 c57c4d ebad73 f7c985':'a55f45 d18c68 f9c998 ffeac2')
  pillow(1082,439,1,night?'a74215 e46f13 ff9f13 ffcd37':'ba5819 d97a11 ffae14 ffdf56')
 }
 function table(g,{r,p,line,oval,grad},night,s,original){
  const [base,dim,wood,light,rim]=palette(night?'451827 712d26 9f4622 c1632d f09534':'53201e 8c3d23 b65e31 ce7942 ffab54')
  // Tapered legs and the shadowed apron below the rounded top.
  for(const [x,y,u,v] of [[932,604,908,643],[1081,604,1111,643],[935,611,919,672],[1087,611,1103,672]]){
   p(ink,x-6,y,x+6,y,u+4,v,u-4,v)
   line(dim,x-3,y,u-2,v-6,5)
   line(wood,x-2,y,u-1,v-5,3)
   line(light,x-1,y,u,v-4)
  }
  oval(ink,1010,607,126,38);oval(base,1010,606,124,37)
  oval(dim,1010,605,123,36)
  oval(ink,1010,601,126,34)
  oval(rim,1010,602,124,34)
  oval(grad(1010,568,0,65,light,wood,wood,dim),1010,601,124,33)
  // A quiet run of walnut, with a reflected bar beneath the lamp.
  for(let j=-28;j<31;j+=7){
   const w=round(119*sqrt(1-(j/32)**2))
   const x=1010-w,y=601+j
   r('#5120204d',x,y,w*2)
   r('#ffcf7a45',x+4,y+1,w*1.86)
   r('#69301e5c',x+5,y+4,23+abs(j))
   r('#ffc57138',x+40,y+5,33)
   r(night?'#ff94247d':'#ffce7254',1010+w-61,y+2,40+j*.32,2)
   r('#ffd56b7e',1010+w-28,y+4,19)
  }
  for(const [x,y] of [[977,618],[1032,580],[1075,602]]){
   r(dim,x-13,y,9);r(dim,x-6,y-1,12);r(light,x-5,y+2,8)
   r(dim,x+6,y,13);r('#552328ac',x-2,y+1,5)
  }
  line(light,916,623,949,631)
  line(light,951,631,990,634)
  line('#ffc66c',1053,632,1081,629)
  for(let i=0;i<8;i++)r('#46182752',958+i*13,637,2,3)
  oval('#6f272b80',946,596,14,5);oval(wood,946,596,12,4)
  // The painted mug is absent if held or replaced with a handmade cup.
  if(s?.cup==='music'&&!s.discover?.pottery?.cups?.length&&original){
   oval('#491c22a3',944,598,18,5)
   g.save()
   g.clip(new Path2D('M935 571 Q946 562 959 571 V593 Q954 604 938 598 L935 591 Q924 589 927 577 Q929 572 935 575 Z'))
   g.drawImage(original,924,563,38,40,924,563,38,40)
   g.restore()
  }
 }
 function lamp({r,p,oval,line,grad},night){
  const [edge,mid,pale,light]=palette(night?'402536 674446 b4765f fbb574':'473846 836760 c1aba2 fff5d4')
  // Keep the bent stem from the original room. Burnished chrome echoes
  // the window, the floor, and the bright sliver of the bulb.
  oval('#0c0b1da0',1195,551,35,9)
  oval(ink,1200,544,26,12)
  oval(edge,1200,544,24,10)
  oval(mid,1200,541,23,9)
  oval(grad(1178,540,44,0,edge,pale,light,mid,edge),1200,540,22,8)
  oval(ink,1202,537,7,3)
  r(ink,1197,468,10,69);r(mid,1199,468,6,70)
  r(light,1200,468,2,69);r(edge,1204,468,1,70)
  r(pale,1198,531,8,5);r(light,1199,531,3,5)
  const metal=grad(1064,360,72,0,edge,mid,pale,mid,edge)
  for(const [x,y] of [[1141,346],[1174,365],[1193,392],[1202,439]]){
   r(light,x-2,y-1,5);r(pale,x-3,y,6)
  }
  for(let y=355;y<=391;y++){
   const w=round(35*sqrt(1-((y-391)/37)**2))
   r(metal,1099-w,y,w*2)
   if(y>378)r('#2c192b64',1099-w,y,w*2)
  }
  p(pale,1066,387,1069,378,1076,367,1087,359,1098,356,1092,363,1084,369,1076,384,1074,391)
  p(light,1074,381,1078,370,1085,365,1094,361,1086,370,1082,376)
  p(edge,1103,392,1109,380,1116,372,1125,378,1131,392)
  p(mid,1124,373,1130,381,1134,394,1131,394)
  p('#62423c99',1092,392,1098,378,1109,369,1116,369,1107,380,1103,393)
  line('#ffebbc',1078,378,1084,367,2)
  r('#ffebce',1088,362,4,3)
  p('#ffe0a2',1080,391,1088,380,1090,389,1089,395)
  line('#ffd67e',1065,389,1079,394,2)
  line('#ffba45',1080,394,1104,396,2)
  line('#fff39f',1093,397,1122,397,2)
  r('#fff6b2',1088,397,25,4);r('#ffc049',1092,401,18,2)
 }
 function records({r,p,oval,line,grad},night){
  const [edge,side,wood,glint]=palette(night?'42192a 692622 8e4223 b46635':'54241d 804025 a55327 e8964c')
  const sleeves=palette(night?'695261 8c4135 e89054 2c324a 8c5362 553528 d6752f 402951 dd9e5d':'698597 b74326 ffb874 364968 b46750 945731 ec8237 504052 f5cf90')
  p('#200f2b65',158,579,317,650,321,674,298,685,136,685)
  oval('#180f24a9',243,674,95,6)
  p(ink,319,550,330,550,323,675,318,676)
  p(side,320,552,328,552,322,670,320,671)
  r(ink,161,550,161,126)
  r(wood,163,552,156,121);r(glint,165,552,153,2)
  r(side,165,555,151,116)
  for(let y=0;y<2;y++)for(let u=0;u<2;u++){
   const x=169+u*76,top=560+y*57
   r(ink,x,top,69,52);r(edge,x+2,top+1,64,46)
   r('#170f24',x+3,top+3,62,44)
   // Upright spines at left, a short leaning stack at the right.
   let x0=x+4
   for(let j=0;j<13;j++){
    const n=(u*5+y*7+j*23)%9
    const w=3+(n%3),h=38+(j+u*3+y*7)%6
    const low=top+47,a=low-h,k=j<9?0:5
    p(sleeves[n],x0-k,a,x0-k+w,a,x0+w,low,x0,low)
    line('#21152baa',x0-k,a,x0,low)
    r('#ffe49691',x0-k+1,a+2,w-1)
    if(w>=4){
     r('#442130a1',x0-k+1,a+5,w-1,3)
     r('#ffe3a7bd',x0-k+1,a+11,1,3+n)
     r('#eec08d',x0+1,low-4,w-2)
    }
    x0+=w
   }
   r('#140e2554',x+2,top+2,65,7)
   r('#28163248',x+3,top+44,63,4)
   r(glint,x+1,top+52,69)
  }
  r('#f9ab564f',240,563,1,106)
  r(side,164,669,151,3)
  r('#d49652ac',166,670,138)
  r(wood,239,559,4,108)
  for(const top of [560,617]){
   r('#ffb86974',166,top-3,146)
   for(const x of [169,245]){
    const n=x+53
    p('#d8905e',n-2,top+6,n+3,top+5,n+11,top+46,n+6,top+46)
    p('#643635',n+4,top+7,n+8,top+7,n+13,top+46,n+12,top+46)
    r('#48212a',n+2,top+18,3,7)
    r('#ecbb75',n+6,top+33,2,4)
   }
  }
  // New fabric-bound sleeves under the lathe. Its controls and moving
  // platter are still rendered by the lathe itself.
  r(ink,187,529,63,18);r('#2f4052',189,532,59,11)
  r('#c0ac91',192,534,49,1);r('#151528',199,538,28,2)
  r('#ddae67',192,538,4,2);r('#ddae67',239,538,4,2)
  p(ink,189,526,200,505,250,505,246,530,189,530)
  p('#bd4923',192,524,201,507,248,507,244,524)
  p('#d87340',201,519,206,509,237,509,235,519)
  p('#365063',203,519,213,513,218,515,224,512,235,519)
  r('#f9c865',226,510,4,3)
  r('#bf713f',235,537,5,3)
  r('#ef9742',192,525,52,2);r('#f5d491',198,526,15)
 }
 // Only the small area behind the instrument changes. The new wood can
 // be saved before the guitar goes on. The older paintings need a few
 // courses of flooring restored under the neck, body and long shadow.
 const emptySpots=new WeakMap()
 const left=320,top=486,width=105,height=192
 function restore(g){
  const image=g.getImageData(0,0,width,height),a=image.data
  for(let j=0;j<height;j++){
   const y=top+j
   const start=(y<565?350:y<605?339:334)-left
   const end=(y<565?383:y<605?394:414)-left
   // Interpolate the light across this plank from its two exposed ends,
   // preserving the grain and grooves on that same row.
   for(let ch=0;ch<3;ch++){
    const at=x=>a[(j*width+x)*4+ch]
    const l=(at(start-1)+at(start-2)+at(start-3))/3
    const r=(at(end)+at(end+1)+at(end+2))/3
    for(let x=start;x<end;x++){
     const grain=at(end+abs((x-start)%18-9))-r
     const t=(x-start)/(end-start)
     a[(j*width+x)*4+ch]=l+(r-l)*t+grain*.43
    }
   }
  }
  g.putImageData(image,0,0)
 }
 function remember(plate,night,original=false){
  const tile=document.createElement('canvas')
  tile.width=width;tile.height=height
  const g=tile.getContext('2d')
  g.drawImage(plate,left,top,width,height,0,0,width,height)
  if(original)restore(g)
  g.translate(-left,-top)
  const b=brushes(g)
  const {r,oval,line}=b
  const light=night?'#966357':'#d39063',steel='#44303a',rim='#15101d'
  // A low tripod, two felt-lined cups and the padded neck rest.
  oval('#24112358',366,652,32,6)
  line('#20122b77',340,663,373,651,3)
  line('#20122b77',370,651,406,654,4)
  line(rim,350,632,369,635,4)
  oval(rim,351,634,4,3)
  feet(b)
  r(rim,365,545,7,96);r(steel,367,546,3,91)
  r(light,369,546,1,89)
  for(const y of [574,629]){
   r(rim,363,y,11,7);r(steel,364,y+1,8,4)
   r(light,368,y+1,4);r(light,370,y+2,1,2)
   r(rim,360,y+2,4,3)
  }
  for(const side of [-1,1]){
   const u=368+side*20
   line(rim,366,634,u-2,640,6)
   line(steel,366,635,u-2,641,3)
   line(light,367,635,u-1,641)
   line(rim,u-2,641,u+side*2-2,635,5)
   line(steel,u-1,641,u+side*2-1,635,2)
   r(light,u+side*2,635,2)
  }
  cradle(b,night,true)
  emptySpots.set(plate,tile)
  return tile
 }
 // The two tips of the neck rest remain visible on either side of
 // the strings when the guitar goes back onto the same stand.
 function cradle({line,oval},night,empty){
  const light=night?'#966357':'#d39063',rim='#15101d'
  for(const side of [-1,1]){
   const x=368+side*11
   line(rim,empty?367:366+side*7,544,x-1,541,4)
   line(light,empty?368:367+side*7,544,x,541)
   line(rim,x-2,540,x+2*side-2,549,5)
   line('#44303a',x-1,541,x+2*side-1,550,3)
   line(light,x,541,x+2*side,549)
   oval(rim,x+2*side,551,3,2)
  }
 }
 const neckRests=new Map()
 function stand(g,plate,key){
  const night=key==='music'
  if(window.RoomMusic?.pose()?.kind==='guitar'||window.Acting?.held==='guitar'){
   const tile=emptySpots.get(plate)||remember(plate,night,true)
   SceneRaster.stamp(g,tile,left*.75,top*.75,0,0)
  }else{
   if(!neckRests.has(key)){
    const c=document.createElement('canvas')
    c.width=36;c.height=17
    const a=c.getContext('2d')
    a.translate(-350,-538)
    cradle(brushes(a),night,false)
    neckRests.set(key,c)
   }
   SceneRaster.stamp(g,neckRests.get(key),350*.75,538*.75,0,0)
  }
 }
 function feet({oval,line}){
  for(const [x,y] of [[342,666],[407,654]]){
   oval('#1e122b9e',x,y,11,4)
   line('#191423',367,629,x-2,y-3,5)
   line('#776052',368,628,x,y-2)
   oval('#130f20',x,y-1,4,3)
  }
 }
 function guitar({r,p,oval,line,grad},night){
  const [dark,side,wood,top,light]=palette(night?'4c2021 793022 b05926 d3762e f4ac4a':'783521 b95422 dd8230 f1a545 ffdb78')
  oval('#21122553',358,650,39,9)
  oval('#20122d68',366,658,44,11)
  feet({oval,line})
  // The waist sits just below the sound hole. The binding follows the
  // curve of each bout, including the deeper body at the lower left.
  const widths=[11,16,19,20,19,18,18,22,26,28,29,29,28,26,23,17,10]
  const body=grad(343,590,52,0,wood,top,top,light)
  for(let y=0;y<79;y++){
   const t=y/5,i=Math.floor(t),a=widths[i],w=round(a+(widths[i+1]-a)*(t-i))
   r(ink,369-w,567+y,w*2+1,3)
   r(side,371-w,567+y,w*2-3)
   if(y>1&&y<74){
    const b=min(w,round(29*sqrt(1-(max(0,y-52)/23)**2)))
    r('#ffe1a1',373-b,567+y,b*2-5)
    r(body,374-b,567+y,b*2-7)
   }
  }
  r(dark,361,642,17,2)
  for(const [x,y,h] of [[353,608,17],[357,576,10],[381,586,16],[388,611,14],[380,624,13],[390,614,9]])r('#84411e4d',x,y,1,h)
  oval(dark,370,592,12,12);oval(light,370,592,11,11)
  oval(ink,370,592,10,10);oval(wood,370,592,9,9);oval('#190e17',370,592,8,8)
  p(ink,358,497,365,492,376,496,373,521,375,584,363,584,361,521)
  p(side,359,498,365,494,374,497,372,520,362,520)
  p('#45232a',363,520,371,520,374,582,364,582)
  for(const y of [521,528,534,540,545,550,555,559,563,567,571,574,577,580])r('#cb9a74',363+(y>549),y,9)
  for(const y of [502,509,516]){
   for(const x of [355,375]){
    r(ink,x-1,y-2,5,6);r(light,x,y-1,3,3)
    r('#eac482',x<360?361:370,y,2,2)
   }
  }
  r(ink,358,614,25,7);r(side,360,615,21,4)
  for(let j=0;j<6;j++){
   line(j%2?'#fee3abbd':'#351e2b99',363+j*1.5,500,366+j*1.55,617)
   r(light,365+j*2,617,1,2)
  }
  r('#fff4d7',362,521,10,2)
 }
 function paint(g,key,s,original){
  const night=key==='music',b=brushes(g)
  g.save()
  carpet(b,night)
  lamp(b,night)
  furniture(b,night)
  textiles(b,night)
  table(g,b,night,s,original)
  records(b,night)
  remember(g.canvas,night)
  guitar(b,night)
  g.restore()
 }
 // Carry the plank seams under the monstera all the way to the shelf.
 function corner(g){
  const wood=document.createElement('canvas')
  wood.width=193;wood.height=277
  const c=wood.getContext('2d')
  c.imageSmoothingEnabled=false
  c.drawImage(g.canvas,224,415,193,59,0,0,193,59)
  c.drawImage(g.canvas,430,474,161,218,0,59,193,218)
  c.drawImage(g.canvas,308,474,40,16,125,59,57,16)
  const shade=c.createLinearGradient(22,0,94,252)
  shade.addColorStop(0,'#ac4b0912');shade.addColorStop(.35,'#69220645');shade.addColorStop(1,'#280e216b')
  c.fillStyle=shade;c.fillRect(0,0,193,277)
  c.globalCompositeOperation='destination-in'
  for(const [x,y,l,h,pad] of [[0,0,193,0,.04],[0,0,0,277,.034]]){
   const fade=c.createLinearGradient(x,y,l,h)
   fade.addColorStop(0,'#0000');fade.addColorStop(pad,'#000')
   fade.addColorStop(1-pad,'#000');fade.addColorStop(1,'#0000')
   c.fillStyle=fade;c.fillRect(0,0,193,277)
  }
  g.save()
  g.clip(new Path2D('M12 410H205V480H184L175 490V507L172 509V544H164L161 553V695H12Z'))
  g.drawImage(wood,12,415)
  g.restore()
 }
 return {paint,corner,stand}
})()
