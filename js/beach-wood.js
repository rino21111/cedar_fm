/* Boardwalk and boathouse, on the same 1280 × 720 grid as the lake.
   The pier is part of the background. The boathouse comes in later
   with the working door, before its lantern and the weather tint. */
window.beachWood=(()=>{
 'use strict'
 const {round}=Math
 const ends=[280,290,300,311,321,331,341,351,362,373,386,401,417,432,451,463,479,495,511]
 const stain=['#965539','#894a32','#995838','#a05c39','#904d34']
 // Sun between the branches. Each span narrows to steps at the ends,
 // following the same diagonal across adjacent boards.
 const light=[
  [409,421,282,369,398,297],[376,389,295,356,366,306],
  [411,425,307,386,402,322],[406,435,331,374,409,353],
  [377,396,335,337,373,369],[357,385,367,330,347,380],
  [422,442,382,404,418,394],[394,417,397,353,368,418],
  [412,432,414,375,396,449],[396,412,423,350,369,445],
  [378,397,450,356,370,461],[430,451,465,412,425,477],
  [408,424,478,365,402,512],[383,395,481,348,363,506]
 ]
 // `cloudy` is the same pier with no sun on it, for a rainy day.
 function pier(g,cloudy=false){
  g.save()
  // Leave room for the rod and reel, tackle box and four pilings.
  g.clip(new Path2D(`M353 280 H430 L436 462 L431 468 V511 H317 V467
    L314 462 L329 347 L331 350 H361 L365 342 V328 L361 324 H353
    V322 H357 V306 L350 303 H343 Z`))
  for(let i=0;i<ends.length-1;i++){
   const top=ends[i],bottom=ends[i+1]
   g.fillStyle=stain[i%5]
   g.fillRect(313,top,124,bottom-top)
   g.fillStyle='#37213244'
   g.fillRect(313,bottom-3,124,3)
  }
  if(!cloudy)for(const [a,b,start,c,d,end] of light){
   for(let y=start;y<end;y++){
    const t=(y-start)/(end-start)
    const x=round(a+(c-a)*t)+[0,1,-2,0,3,-1,0][Math.floor(y/4)%7]
    const w=round(b+(d-b)*t)-x
    const clip=Math.min(8,y-start,end-y)
    g.fillStyle='#f5832b80';g.fillRect(x-clip,y,w+2*clip,1)
    g.fillStyle='#ffac3ec9';g.fillRect(x+6-clip,y,Math.max(0,w+2*clip-12),1)
    if(clip>=4){
     g.fillStyle='#ffdf77ac';g.fillRect(x+round(w*.3),y,round(w*.4),1)
    }
   }
  }
  // Detached leaves and the glint on the lip of a sunlit plank.
  if(!cloudy)for(const [x,y,w] of [[385,292,9],[373,300,7],[391,310,6],[418,329,9],
   [379,342,11],[370,352,14],[354,362,16],[382,375,8],[337,378,11],
   [409,390,6],[385,402,10],[372,406,11],[399,418,16],[416,429,7],
   [359,437,8],[389,443,16],[363,456,8],[398,466,5],[387,475,8],
   [403,482,11],[368,492,9],[383,497,13],[342,506,8],[398,508,12]]){
   g.fillStyle='#ff982a83';g.fillRect(x,y,w,3)
   g.fillStyle='#ffda7fa6';g.fillRect(x+2,y,w-2,1)
  }
  g.fillStyle='#2b13264d'
  g.fill(new Path2D('M310 435 L331 457 L350 506 L344 512 H310 Z M444 454 L423 473 L418 496 L408 512 H440 Z M329 324 L378 343 L361 354 H336 L321 346 Z'))
  for(let i=0;i<ends.length-1;i++){
   const y=ends[i],h=ends[i+1]-y
   const left=round(343-(y-280)*.089),right=round(425+(y-280)*.019)
   const u=(i*11)%21
   g.fillStyle='#341523ad';g.fillRect(313,y,124,1)
   g.fillStyle='#ffca7187';g.fillRect(313,y+1,124,1)
   g.fillStyle='#40182758'
   g.fillRect(left+3,y+4,6+u,1)
   g.fillRect(373+u,y+h-3,28-u,1)
   g.fillStyle='#ffc66b7c'
   g.fillRect(left+12+u,y+3,16,1)
   g.fillRect(right-14-u,y+h-5,9+u,1)
   if(i%4===2){
    const k=369+u
    g.fillStyle='#501f2496'
    g.fillRect(k-10,y+6,9,1);g.fillRect(k-1,y+5,7,1)
    g.fillRect(k+1,y+7,3,1);g.fillRect(k+6,y+6,10,1)
   }
   for(const x of [left,right]){
    const q=y+round(h*.5)
    g.fillStyle='#461c21';g.fillRect(x-1,q-1,3,3)
    g.fillStyle='#856868';g.fillRect(x-1,q-1,2,2)
    g.fillStyle='#ffe6af';g.fillRect(x-1,q-1,1,1)
   }
  }
  g.restore()
 }
 // Paired grooves on the painted door. Preserve the brass porthole,
 // slip number, lock, hand lettering and the hanging life ring.
 function door(g){
  g.save()
  g.clip(new Path2D(`M1183 260 L1249 267 V370 H1228 V392 H1249 V448 L1183 455 Z
   M1214 286 C1186 286 1184 322 1202 336 V353 H1226 V336 C1244 322 1242 286 1214 286 Z`),'evenodd')
  for(let i=0;i<7;i++){
   const x=1183+i*10
   g.fillStyle=['#254336','#244a38','#1e4136'][i%3];g.fillRect(x,254,10,205)
   g.fillStyle='#132f2a';g.fillRect(x,254,1,205)
   g.fillStyle='#547041';g.fillRect(x+1,254,1,205)
   g.fillStyle='#10252070';g.fillRect(x+6,281+i*7,1,15+i)
  }
  g.fillStyle='#13192377';g.fillRect(1183,252,67,31)
  for(let x=1193;x<1237;x++){
   const rise=round((x-1193)*.09)
   g.fillStyle='#284537';g.fillRect(x,254,1,22+rise);g.fillRect(x,434-rise,1,23)
   g.fillStyle='#0f2020';g.fillRect(x,276+rise,1,2);g.fillRect(x,433-rise,1,2)
   g.fillStyle='#758344';g.fillRect(x,435-rise,1,1)
  }
  g.fillStyle='#18271f';g.fillRect(1192,279,2,82);g.fillRect(1192,383,2,55)
  g.fillStyle='#708242';g.fillRect(1236,280,1,78);g.fillRect(1236,394,1,36)
  g.fillStyle='#4a6239';g.fillRect(1198,441,18,1);g.fillRect(1224,438,10,1)
  g.fillStyle='#132526';g.fillRect(1183,361,66,22)
  g.fillStyle='#33523a';g.fillRect(1183,362,66,18)
  g.fillStyle='#708242';g.fillRect(1183,362,66,1)
  g.fillStyle='#d8a24c';g.fillRect(1192,362,8,1);g.fillRect(1217,362,9,1)
  g.fillStyle='#193928';g.fillRect(1185,368,21,1);g.fillRect(1199,374,10,1)
  for(let y=401;y<456;y++){
   const x=round(1265-(y-401)*1.2)
   g.fillStyle='#f3b43838';g.fillRect(x,y,23,1)
   g.fillStyle='#ffd94c38';g.fillRect(x+5,y,6,1)
  }
  g.restore()
 }
 function facade(){
  const tile=document.createElement('canvas')
  tile.width=120;tile.height=336
  const g=tile.getContext('2d')
  g.translate(-1160,-184)
  // The tops are shaded by the row above. Catch only a few edges.
  for(let j=0;j<6;j++){
   const x=1218-j*10,y=188+j*7
   for(let left=x,n=j;left<1280;left+=21,n++){
    const color=['#743427','#813c29','#68252a','#6a2e28'][n%4]
    for(let r=0;r<5;r++){
     g.fillStyle=color;g.fillRect(left-r,y+r,19,1)
    }
    g.fillStyle='#ad512c';g.fillRect(left-4,y+4,19,1)
    g.fillStyle=n%2?'#ea8838':'#cc6834';g.fillRect(left-4,y+4,5+n%6,1)
    g.fillStyle='#562024';g.fillRect(left-5,y+5,21,1)
   }
  }
  door(g)
  // Replace the interiors of the four stair treads, retaining the
  // ink edge and corner hardware of the lower structure.
  for(let i=0;i<4;i++){
   const left=round((883-i*2)*4/3)+3,y=458+i*16
   g.fillStyle='#a94f22';g.fillRect(left,y,1280-left,12)
   g.fillStyle='#d9782e';g.fillRect(left,y,1280-left,5)
   g.fillStyle='#713122';g.fillRect(left,y+6,1280-left,6)
   for(let row=0;row<5;row++){
    const x=1234-i*9-row
    g.fillStyle='#ffb644';g.fillRect(x,y+row,28,1)
    g.fillStyle='#fece5a';g.fillRect(x+4,y+row,4,1)
   }
   g.fillStyle='#ffda85';g.fillRect(left,y+4,1280-left,1)
   g.fillStyle='#f7913e';g.fillRect(left+7,y+2,18-i*2,1)
   g.fillStyle='#462021';g.fillRect(left+12+i*4,y+9,27,1)
   for(const x of [left+4,1265]){
    g.fillStyle='#392024';g.fillRect(x,y+1,3,3)
    g.fillStyle='#ffdb92';g.fillRect(x,y+1,2,1)
   }
  }
  return tile
 }
 let still
 pier.cloudy=(g,amount)=>{
  if(!still){
   still=document.createElement('canvas');still.width=164;still.height=232
   const c=still.getContext('2d');c.translate(-310,-280);pier(c,true)
  }
  g.save();g.globalAlpha*=amount;g.imageSmoothingEnabled=false
  g.drawImage(still,232.5,210,123,174);g.restore()
 }
 let trim
 pier.facade=g=>{
  trim??=facade()
  g.save();g.resetTransform()
  g.drawImage(trim,1160,184)
  g.restore()
 }
 return pier
})()
