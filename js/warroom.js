/* The Bannerfolk set in the west game room. Game coordinates use
   960 × 540. The furniture and shelves use the 1672 × 941 painting. */
window.BannerTable=(()=>{
 'use strict'
 const {PI,sin,cos,round,min,max,abs}=Math
 const canvas=(w,h)=>{
  const c=document.createElement('canvas')
  c.width=w;c.height=h;return c
 }
 function ink(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(g,x,y,r,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,2*PI);g.fill()
 }
 function line(g,x,y,u,v,c,w=1){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function shape(g,c,...points){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.closePath()
  if(c){g.fillStyle=c;g.fill()}
 }
 function grad(g,x,y,u,v,...colors){
  const f=g.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c))
  return f
 }
 function pool(g,x,y,w,h,col){
  g.save();g.translate(x,y);g.scale(1,h/w)
  const f=g.createRadialGradient(0,0,0,0,0,w)
  f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00')
  ink(g,-w,-w,2*w,2*w,f);g.restore()
 }
 // Stable grain. No per-frame speckle in the carpet, grass or wood.
 function noise(i){
  i=Math.imul(i^i>>>16,0x45d9f3b)
  i=Math.imul(i^i>>>16,0x45d9f3b)
  return ((i^i>>>16)>>>0)/4294967296
 }
 function walnut(g,x,y,w,h){
  ink(g,x,y,w,h,grad(g,x,y,x+w,y,'#66270f','#ad5320','#b1531f','#813217','#c46a2f','#732c14'))
  for(let i=0;i<w*h*.021;i++){
   const l=noise(i+77)
   ink(g,x+round(noise(i+21)*w),y+round(noise(i+78)*h),2+round(3*l*l*w/h),l<.8?1:2,l<.45?'#42161949':'#ffab5947')
  }
 }
 function mill(g,x,y,k){
  g.save();g.translate(x,y);g.scale(k,k)
  oval(g,-5,0,17,4,'#21121d6e')
  shape(g,'#382021',-12,0,-8,-27,8,-27,13,0)
  shape(g,'#a96b40',-10,-2,-7,-26,7,-26,11,-2,5,0)
  shape(g,'#ffe29c',-1,-24,7,-25,10,-3,4,-2,0,-3)
  ink(g,0,-9,5,8,'#5f2e1e');oval(g,2.5,-9,2.5,1.6,'#57281b')
  ink(g,4,-17,2,4,'#633020')
  shape(g,'#4a1820',-12,-23,-4,-34,3,-35,13,-23,3,-22)
  shape(g,'#d6471d',-8,-25,-3,-33,1,-34,10,-25)
  shape(g,'#ff9942',0,-33,3,-33,9,-25,5,-25)
  g.translate(0,-23);g.rotate(.51)
  for(let i=0;i<4;i++){
   ink(g,-1,-21,3,21,'#34131b')
   ink(g,-1,-21,6,14,'#492225')
   ink(g,.1,-20,4,12,'#fff0b5')
   ink(g,.5,-11,4,2,'#d9934f')
   ink(g,-.5,-20,1.5,20,'#763d1d')
   g.rotate(PI/2)
  }
  oval(g,0,0,3.2,3.2,'#3d151a');oval(g,.5,-1,1.8,1.8,'#ffd687')
  g.restore()
 }
 function fir(g,x,y,h,dark=false){
  const colors=dark?['#172024','#183636','#495b27','#928d33']:['#26241a','#365522','#80832a','#c4ad42']
  g.save();g.translate(x,y);g.scale(h/30,h/30)
  oval(g,-5,0,11,2.7,'#281a206a')
  ink(g,-1,-10,3,10,'#582a1c')
  for(let i=0;i<3;i++){
   const y=-4-i*6,w=10-i*2
   shape(g,colors[0],-w,y,0,y-16,w,y,w*.2,y+1,-1,y+2)
   shape(g,colors[1],-w*.8,y-2,0,y-16,w*.86,y-1,3,y-2,.5,y)
   shape(g,colors[2],0,y-14,w*.8,y-2,w*.36,y-4,w*.35,y-2,0,y-5,-2,y-6)
   shape(g,colors[3],0,y-14,w*.4,y-8,w*.2,y-10,w*.15,y-8)
  }
  g.restore()
 }
 function die(g,x,y,k){
  g.save();g.translate(x,y);g.rotate(k===3?.13:-.2)
  oval(g,-2,2,13,5,'#310f1594')
  ink(g,-9,-12,18,16,'#3b1517');ink(g,-8,-9,16,12,'#a66532')
  ink(g,-8,-12,16,8,'#ffdf9c');ink(g,-6,-12,13,1,'#fffbd9')
  for(const a of [[-4,-9],[4,-6],...(k===3?[[0,-8]]:[[-4,-6],[4,-9]])])oval(g,...a,1.3,1,'#4f2315')
  for(const i of [-4,4])oval(g,i,0,1.4,1.7,'#4c211a')
  g.restore()
 }
 function furnish(g){
  // Narrow planks, a rounded front edge and warm end grain, as on the
  // kitchen board table.
  shape(g,'#28131a',630,748,1043,748,1070,851,1069,866,1065,870,610,870,605,866,604,850)
  ink(g,608,851,458,16,grad(g,608,851,608,867,'#7b3620','#974422','#6d321f'))
  for(let i=0;i<100;i++){
   const x=610+round(noise(i+405)*419),y=855+round(noise(i+322)*10)
   ink(g,x,y,4+noise(i+142)*29,1,i%2?'#30101a3c':'#e7873628')
  }
  line(g,611,867,1062,867,'#542720',1)
  g.save()
  shape(g,null,632,748,1043,748,1067,849,1063,854,611,854,607,849)
  g.clip()
  ink(g,606,748,462,108,grad(g,614,750,1015,819,'#dc762b','#c76021','#b45d2b','#c06428','#bc5924'))
  for(let i=0;i<1000;i++){
   const x=round(606+noise(i+684)*461),y=round(749+noise(i+213)*108)
   ink(g,x,y,3+noise(i+180)*19,1+noise(i+75)*2,i%3?'#601f1b25':'#ffba4c37')
  }
  for(let i=1;i<4;i++){
   const y=748+i*26
   line(g,610,y,1065,y,'#62281a95',1.5)
   line(g,610,y+1,1065,y+1,'#ffb34086',1)
  }
  ink(g,609,851,454,3,'#ed8731')
  ink(g,608,851,447,1,'#ffd870')
  ink(g,615,749,441,2,'#ffbc5d')
  line(g,633,750,609,848,'#ffb94d',2)
  line(g,1040,750,1064,849,'#e7943b',2)
  g.restore()
  for(const [i,c] of ['#47100a','#bd7027','#fab85a','#402019','#542819'].entries()){
   shape(g,c,661+i,752+i,1013-i,752+i,1036-i,848-i,638+i,848-i)
  }
  die(g,1035,809,3);die(g,1048,833,4)
  // The folded rules are always on the near side.
  g.save();g.translate(625,831);g.transform(1,.12,-.18,.6,0,0)
  ink(g,-14,-20,30,37,'#421c1a');ink(g,-13,-19,27,34,'#d99745')
  ink(g,-11,-17,24,30,'#ffe1a6');ink(g,-9,-15,20,5,'#9b4929')
  for(let i=0;i<4;i++)ink(g,-8,-7+i*4,i===3?10:17,2,'#ad7941')
  g.restore()
 }

 const teams=[
  ['#641b1a','#ac2b1b','#e64919','#ff9c48'],
  ['#191e33','#183a62','#2972b1','#79cbe5'],
  ['#10372a','#145438','#28a761','#8ff1a1'],
  ['#653016','#a05c11','#eda825','#ffe582']
 ]
 function banner(g,x,y,team,k){
  const [black,fold,cloth,light]=teams[team]
  g.save();g.translate(x,y);g.scale(team%2?-k:k,k)
  line(g,0,-36,0,1,'#311719',3.6);line(g,0,-35,0,-1,'#de9448',1.3)
  shape(g,black,1,-32,-21,-34,-17,-27,-21,-19,1,-17)
  shape(g,cloth,0,-31,-19,-32,-15,-27,-18,-21,0,-19)
  shape(g,fold,-13,-32,-8,-31,-9,-20,-14,-21)
  line(g,0,-30,-18,-31,light,1.5)
  shape(g,'#ffe790',-10,-29,-7,-26,-10,-22,-13,-25)
  oval(g,0,-35,2.5,2.5,'#8b381c');oval(g,0,-36,2,2,'#ffdf7b')
  g.restore()
 }
 function pawn(g,x,y,team,id){
  // Turn the shields in toward the other player.
  const [,deep,mid,light]=teams[team]
  g.save();g.translate(x,y)
  if(team%2)g.scale(-1,1)
  oval(g,0,0,6.6,2.9,'#23111e')
  oval(g,0,-1.6,6.1,2.2,mid)
  oval(g,0,-2.6,5.7,1.9,deep)
  ink(g,-3,-7,6,4,'#37161a')
  ink(g,-5,-11,9,5,'#3b211d')
  ink(g,-4,-11,5,5,'#9c5027')
  ink(g,-5,-10,3,3,'#ffcf88')
  if(id%3===1){
   line(g,3,-2,6,-17,'#421b0f',2.5)
   line(g,3,-2,6,-17,'#e8bc75',1)
   shape(g,'#fff5c7',4,-16,7,-21,8,-15)
  }
  oval(g,-1,-13,4.7,4.9,'#2d1920')
  oval(g,-1,-13,3.8,3.6,'#ffb45a')
  ink(g,-1,-13,5,2,'#231821')
  if(id%5===0){
   shape(g,'#452546',-7,-13,-2,-22,4,-13)
   shape(g,'#a66a94',-5,-14,-2,-21,1,-13)
   ink(g,-6,-15,11,2,'#b892bb')
  }else{
   oval(g,-1,-16,4.6,2.9,'#543322')
   ink(g,-4,-18,7,4,'#88735a')
   ink(g,-2,-18,5,4,'#ffe2aa')
   ink(g,1,-17,2,5,'#d6925a')
   ink(g,-5,-16,9,2,'#e3b778')
   ink(g,-4,-18,5,1,'#fffad5')
   ink(g,-4,-20,4,3,mid)
   ink(g,-5,-20,4,1,light)
  }
  oval(g,1,-7,4.8,5.7,'#371418')
  oval(g,1,-7,3.9,4.7,'#ffc869')
  oval(g,1,-7,3.2,3.9,deep)
  oval(g,1.6,-7.7,2.7,3.3,mid)
  ink(g,0,-9,2,4,light)
  ink(g,0,-10,2,1,'#fff4b2')
  g.restore()
 }
 function copse(g,x,y,k){
  g.save();g.translate(x,y);g.scale(k,k)
  oval(g,-8,0,17,4,'#29142264')
  shape(g,'#3c1f18',-7,1,-3,-6,-3,-19,3,-17,3,-4,5,-1)
  line(g,1,-13,1,-3,'#99521c',2)
  for(let i=0;i<15;i++){
   const x=round(sin(i*4.8)*(i<11?10:5)), y=round(-14+cos(i*4.8)*(i<11?5:4)-i*.8)
   const col=i>10?'#bdba36':i>6?'#657920':'#28481d'
   oval(g,x-1,y+2,8,6,'#152e21')
   oval(g,x,y,7.5,5,col)
   oval(g,x+4,y-2,3.5,2.6,i>10?'#e9c946':i>6?'#98a631':'#4c7218')
  }
  g.restore()
 }
 function terrain(g){
  g.save()
  shape(g,null,667,757,1007,757,1029,843,645,843);g.clip()
  const grass=grad(g,700,790,996,807,'#36552a','#77813c','#8e852e','#81903c','#495e23')
  ink(g,644,757,385,87,grass)
  for(let i=0;i<143;i++){
   const x=644+round(noise(i+48)*386),y=758+round(noise(i+21)*87)
   oval(g,x,y,4+noise(i+472)*20,2+noise(i+171)*6,i%2?'#c5c74e33':'#392e233f')
  }
  for(let j=0;j<86;j++){
   const x=836+20*sin(j*.083)
   ink(g,x-11,757+j,23+3*sin(j*.45),1,'#d7ae5459')
   if(j%3===0)ink(g,x-7+noise(j+12)*11,757+j,5,1,'#ebc77976')
  }
  for(let i=0;i<2200;i++){
   const x=644+round(noise(i+123)*386),y=758+round(noise(i+421)*87)
   ink(g,x,y,i%3+1,1,i%11===0?'#ffde67b4':i%3?'#312e1d52':'#fff68555')
  }
  ink(g,644,757,385,87,grad(g,0,757,0,843,'#201d2099','#5c450c00','#48211d00','#3c251532','#131f188d'))
  g.restore()
  for(let i=0;i<16;i++){
   const x=667+23*i
   if(i<2||i>13)continue
   if(i%3===1)fir(g,x,764,13+6*noise(i),true)
   else copse(g,x,764,.43+noise(i)*.19)
  }
  for(let i=0;i<7;i++){
   const y=762+i*12
   for(const side of [-1,1]){
    const x=837+side*round(152+3*i+sin(i*11)*8)
    if(i%3===0)fir(g,x,y,32+noise(i)*7,true)
    else copse(g,x,y,.64+noise(i)*.34)
    if(i%2===1)fir(g,x+side*10,y+3,13+noise(39+i)*10)
   }
  }
  mill(g,705,776,.88)
 }
 const opening=[]
 for(const side of [0,1])for(let i=0;i<12;i++){
  const col=i%3,x=.21+.077*col
  opening.push([side?1-x:x,.24+.195*Math.floor(i/3)+col*.024,side])
 }
 function paintField(g,pieces){
  terrain(g)
  const troops=pieces.map(([u,v,side],i)=>({
   x:round(837+(u-.5)*(321+36*v)),y:round(769+65*v),side:side%teams.length,id:i
  })).sort((a,b)=>a.y-b.y)
  for(const {x,y} of troops)oval(g,x-4,y,10,3,'#32141c9b')
  for(const {x,y,side,id} of troops)pawn(g,x,y,side,id)
  for(const team of teams.keys()){
   const squad=troops.filter(a=>a.side===team)
   if(!squad.length)continue
   const d=team%2?1:-1
   const x=max(684,min(991,squad[0].x+d*14))
   const y=squad[0].y-5
   oval(g,x-5,y,13,3,'#26161976')
   banner(g,x,y,team,1.1)
   oval(g,x,y,4.2,1.6,teams[team][0])
  }
  for(const x of [665,686,707,764,793,819,880,922,967,998,1015]){
   if(x%2===1)fir(g,x,841,10+noise(x)*10,true)
   else copse(g,x,841,.37+noise(x)*.23)
  }
 }
 let stateId,board,backRank
 // The flags move with the saved position. Build the silhouette above
 // the far lip from the actual pieces, once per board, including gaps.
 function backdrop(c){
  const path=new Path2D()
  path.rect(0,0,960,540)
  const w=c.width,h=Math.ceil(c.height*34/146)
  const pixels=c.getContext('2d').getImageData(0,0,w,h).data
  const left=tx*(bx-209*1.09),top=ty*(by-34*1.23)
  const dx=418*1.09*tx/w,dy=146*1.23*ty/c.height
  for(let row=0;row<h;row++){
   let start=-1
   for(let i=0;i<=w;i++){
    if(i<w&&pixels[4*(row*w+i)+3]>104){
     if(start<0)start=i
    }else if(start>=0){
     path.rect(left+dx*start,top+row*dy,(i-start)*dx,dy)
     start=-1
    }
   }
  }
  return path
 }
 function stamp(x,y,w,h,paint){
  const c=canvas(w,h),a=c.getContext('2d')
  a.translate(-x,-y);paint(a)
  return SceneRaster.prepare(c,round(w*1280/1671),round(h*720/941),null,true)
 }
 function paint(g,d){
  const pieces=d?.pieces||opening
  const key=JSON.stringify(pieces)
  if(key!==stateId){
   board=stamp(628,714,418,146,q=>paintField(q,pieces))
   backRank=backdrop(board)
   stateId=key
  }
  g.drawImage(board,628,714,418,146)
 }

 // Collectible castings. The same miniature is set into the velvet tray
 // at arm's length and onto the narrow shelf above the brushes.
 const names={
  colors:'Standards',cup:'March cup',babydragon:'Baby dragon',hydra:'Hydra',minotaur:'Minotaur',wizard:'Wizard',valkyrie:'Valkyrie'
 }
 const casts=new Map()
 function casting(id){
  if(casts.has(id))return casts.get(id)
  const size=86,c=canvas(size,size),g=c.getContext('2d')
  g.translate(43,73)
  const outline='#270f1a',pale='#fff6bb',bronze='#b3592c'
  const gold=grad(g,-23,0,22,0,'#8b3719','#ffbd43','#fff9ac','#c76421','#963415','#ffc865')
  const steel=grad(g,-19,0,19,0,'#434154','#f7eed2','#b9ada0','#645962','#35314c','#fff7da')
  function facet(color,...points){
   shape(g,color,...points)
   const xs=points.filter((_,i)=>i%2===0),ys=points.filter((_,i)=>i%2===1)
   g.fillStyle=grad(g,min(...xs),min(...ys),max(...xs),max(...ys),'#fff5a88c','#ffeaa215','#34152a26','#130f2977')
   g.fill()
   g.strokeStyle=outline;g.lineWidth=1.5;g.lineJoin='round';g.stroke()
  }
  function ball(x,y,w,h,color){
   oval(g,x,y,w+1.3,h+1.3,outline);oval(g,x,y,w,h,color)
   if(w<4)return
   oval(g,x,y,w,h,grad(g,x-w*.52,y-h,x+w*.43,y+h,'#ffeebf82','#eed79911','#1e102439','#130f2388'))
   oval(g,x-w*.38,y-h*.6,w*.22,h*.12,'#ffecaf86')
  }
  function mirror(render){
   for(const sign of [-1,1]){
    g.save();g.scale(sign,1);render(sign);g.restore()
   }
  }
  function neck(x,y,u,v,w,c){
   line(g,x,y,u,v,outline,w+2.5);line(g,x,y,u,v,c,w)
  }
  g.lineCap='round'
  // Ebonized plinth and a pair of turned brass rings.
  ball(0,4,32,7,'#30121b')
  ink(g,-31,1,62,5,grad(g,-31,1,31,1,'#41171a','#98502c','#4b1f1a','#2b0e19'))
  oval(g,0,3.5,31.5,5.5,gold)
  ball(0,1.5,30.5,5.5,'#512417')
  oval(g,0,-1,30.5,5.5,gold)
  oval(g,0,-2,29.5,5,'#72331c')
  oval(g,2,-1,25,4,'#2f141a')
  if(id==='colors'){
   banner(g,-5,-4,0,1.78);banner(g,5,-4,1,1.78)
  }else if(id==='cup'){
   ball(0,-5,21,5,gold)
   facet(gold,-17,-5,-7,-13,-3,-27,3,-27,7,-13,17,-5,4,-3,-9,-3)
   ball(0,-16,7,4,gold)
   mirror(()=>{
    facet(gold,16,-57,30,-59,36,-55,36,-44,31,-35,15,-30,12,-35,25,-39,30,-46,30,-52,15,-50)
    facet('#e35120',24,-52,32,-54,35,-28,31,-33,26,-28)
   })
   facet(gold,-23,-59,23,-59,20,-39,14,-30,6,-26,-6,-26,-16,-33,-21,-41)
   ball(0,-59,24,6,gold);oval(g,0,-59,20,3.3,'#782f20')
   line(g,-16,-53,-13,-39,pale,2)
   ball(0,-42,8,8,'#a83719')
   shape(g,pale,0,-49,2,-44,7,-42,2,-40,0,-35,-2,-40,-7,-42,-2,-44)
   ball(0,-26,10,2.3,gold)
  }else if(id==='babydragon'){
   facet('#18625a',-5,-21,-25,-51,-36,-56,-30,-41,-36,-28,-26,-33,-24,-23,-15,-27,-15,-15)
   shape(g,'#ffa139',-28,-43,-32,-34,-25,-37,-23,-29,-16,-32)
   neck(-5,-8,-28,-8,7,'#27806a');neck(-27,-8,-34,-17,6,'#42a675')
   facet('#87c556',-34,-13,-40,-19,-34,-25,-32,-19)
   ball(-4,-17,16,15,'#1c765a');ball(1,-16,10,14,'#e99336')
   for(let i=0;i<4;i++)line(g,-4,-8-i*5,8,-9-i*5,'#ffd36a',2)
   mirror(()=>ball(13,-7,8,5,'#6bb257'))
   ball(-14,-21,6,9,'#426e47')
   for(const x of [-18,-14,-10,9,13,17])shape(g,'#ffde94',x,-8,x+3,-8,x,-4)
   facet('#f4b340',-10,-41,-26,-56,-11,-54,-17,-65,0,-52,13,-67,13,-45)
   ball(0,-41,19,16,'#247860')
   oval(g,3,-45,15,11,'#71b94d')
   line(g,-7,-51,5,-54,'#d2e960',2)
   for(const x of [-5,12]){
    ball(x,-44,4,5,'#190e18')
    oval(g,x-1,-46,1.6,2,pale)
   }
   ball(13,-35,15,8,'#6aba67')
   for(const x of [10,22])oval(g,x,-37,2,1.5,'#201422')
   line(g,9,-30,21,-31,'#7f291c',1.4)
   shape(g,pale,9,-31,13,-31,11,-25)
   for(let i=0;i<7;i++)oval(g,-6+2.5*i,-51+sin(i)*2,1.2,1,'#47331976')
   oval(g,-4,-49,3,1.5,'#ffe15e9a')
   line(g,-23,-44,-13,-30,'#b4d065',1.8)
   oval(g,9,-39,3,1,'#e1ee75')
  }else if(id==='hydra'){
   const green='#5ab983'
   ball(0,-11,24,9,'#1c684e')
   for(const j of [-1,1,0]){
    g.save();g.translate(4*j,0)
    if(j===-1)g.scale(-1,1)
    const h=j?-38:-59,x=j?17:0
    g.lineJoin='round'
    for(const [color,w] of [[outline,16],['#126054',13],[green,8],['#e3bd54',4]]){
     const a=w===4?3:0
     g.beginPath();g.moveTo(a,-12)
     g.bezierCurveTo(x+17+a,-15,x-12+a,h+9,x+a,h)
     g.lineWidth=w;g.strokeStyle=color;g.stroke()
    }
    for(let i=0;i<6;i++){
     const t=.24+i*.11,o=1-t
     const X=3*t*o*o*(x+17)+3*t*t*o*(x-12)+t*t*t*x
     const Y=-12*o**3-45*t*o*o+3*t*t*o*(h+9)+h*t**3
     line(g,X+2,Y,X+4,Y,'#96491f',1)
     oval(g,X-3,Y,1.6,.88,i%2?'#e7e27d':'#247654')
    }
    g.translate(x,h)
    facet('#b35928',-6,-2,-13,-10,-5,-8,-2,-14,2,-7,9,-10,6,-3)
    ball(1,0,10,7,'#469254')
    oval(g,6,2,8,5,'#6acb70')
    line(g,3,4,13,4,'#3c1314',3.5);line(g,9,4,10,7,pale,1.6)
    ball(1,-3,2.1,1.5,'#ffd13c')
    g.restore()
   }
   for(let j=-2;j<=2;j++)oval(g,9*j,-7+sin(j*3)*2,6,2,'#4d9771')
  }else if(id==='wizard'){
   const purple=grad(g,-20,0,20,0,'#352350','#9770bb','#63549e','#45366a','#917bb2')
   facet(purple,-7,-40,-24,-31,-21,-19,-11,-25,-24,-5,-12,-1,3,-4,17,-1,24,-6,13,-27,21,-24,22,-34,8,-40)
   shape(g,'#372353',-6,-18,-15,-5,-5,-9,0,-4,8,-9,17,-3,12,-23)
   line(g,-19,-6,-3,-9,'#ebb64e',2)
   ball(0,-42,13,11,'#cb6b30')
   facet('#f1d69f',-12,-40,-4,-36,8,-38,13,-40,11,-25,6,-29,3,-17,-5,-24,-14,-25)
   shape(g,'#fff6ce',-10,-35,-1,-35,6,-36,4,-25,0,-30,-6,-28)
   for(const x of [-6,6])oval(g,x,-41,1.6,2.6,outline)
   facet(purple,-22,-44,-14,-51,-4,-70,9,-67,16,-59,6,-61,15,-50,20,-45,6,-45,-5,-46)
   shape(g,'#a488e9',-12,-52,-4,-68,7,-65,3,-65,-2,-62,-5,-54)
   line(g,-12,-51,13,-51,'#ffae39',3.8)
   ball(0,-51,3,3,'#ffdf94')
   neck(-26,-4,-27,-52,4,'#b7701f')
   ball(-27,-53,7,7,'#3e918f')
   oval(g,-29,-55,4,3,'#d0ffda')
   ball(-24,-31,5,5,'#fdac67')
   ball(23,-30,5,5,'#d27c3d')
   facet('#74401f',12,-28,9,-40,16,-37,20,-40,25,-29,19,-26)
   line(g,14,-36,18,-29,pale,3)
   for(const [x,y] of [[-6,-57],[-8,-13],[10,-10]]){
    line(g,x-2,y,x+2,y,pale);line(g,x,y-2,x,y+2,pale)
   }
   line(g,-28,-25,-28,-17,'#f1ba52',1.6)
  }else if(id==='valkyrie'){
   mirror(()=>{
    facet(steel,9,-25,13,-43,37,-65,32,-47,22,-40,28,-40,18,-29,23,-30,13,-20)
    line(g,12,-36,31,-56,pale,2)
    line(g,17,-35,29,-46,'#baac9c',2)
    neck(7,-7,6,-18,7,gold)
    ball(10,-6,6,3,gold)
   })
   facet('#a82423',-10,-41,-20,-12,-1,-17,16,-11,10,-39)
   facet(gold,-13,-35,13,-35,8,-26,13,-15,-13,-15,-8,-26)
   shape(g,'#923123',-6,-27,7,-27,3,-18,-4,-18)
   ball(0,-43,14,12,'#f0a468')
   mirror(()=>{
    ball(5,-42,1,2,outline)
    facet(gold,8,-49,14,-50,16,-38,20,-34,14,-26,9,-34)
   })
   facet(steel,-15,-45,-14,-53,-2,-60,7,-59,14,-52,14,-45,4,-46,0,-41,-4,-46)
   line(g,-13,-47,12,-47,pale,1.6)
   facet(gold,-5,-53,0,-63,5,-53,0,-48)
   neck(-23,-5,-24,-58,3.5,'#a56a31')
   facet(steel,-30,-55,-24,-71,-18,-55,-24,-50)
   ball(-21,-34,5,4,gold)
   ball(17,-24,12,13,gold);oval(g,17,-24,10,11,'#317a85')
   oval(g,17,-24,5,5,gold)
   for(let i=0;i<8;i++)oval(g,17+8*cos(i*PI/4),-24+8*sin(i*PI/4),1,1,pale)
   shape(g,'#177786',17,-27,19,-24,17,-21,15,-24)
   line(g,-5,-37,0,-35,'#ffc28c')
  }else{
   mirror(()=>{
    neck(11,-4,8,-21,9,'#944324')
    ball(12,-5,7,4,'#382320')
   })
   ball(0,-27,19,17,'#8a371f')
   ball(0,-20,14,9,'#b83e20')
   line(g,-13,-22,13,-23,'#351724',5);ink(g,-4,-25,9,6,'#ed9331')
   mirror(()=>{
    ball(18,-32,9,9,'#d87432')
    ball(23,-23,7,7,'#763322')
    facet('#ffe1a2',10,-56,19,-53,26,-55,31,-67,32,-55,27,-46,17,-44,12,-46)
    line(g,18,-48,24,-48,'#dd8742',2)
   })
   ball(0,-46,17,15,'#672b21')
   oval(g,-3,-49,13,10,'#a84820')
   facet('#482323',-15,-56,-20,-61,-7,-60,-8,-66,3,-61,8,-64,14,-59,10,-51,0,-48,-7,-54)
   mirror(()=>{
    ball(8,-45,2,1.5,'#ffcb37')
    line(g,3,-47,13,-51,outline,2)
   })
   ball(0,-35,12,7,'#c77948')
   for(const x of [-6,6])oval(g,x,-36,2.3,1.7,outline)
   ball(0,-31,3.7,3.7,gold);oval(g,0,-31,2,2,'#913529')
   neck(-25,-7,-31,-47,3,'#e18527')
   facet(steel,-27,-40,-38,-49,-41,-37,-38,-31)
   ball(-26,-22,6,6,'#ab4e23')
   line(g,-38,-46,-39,-39,pale,1.5)
   for(let i=-1;i<2;i++)line(g,-29+i*3,-22,-29+i*3,-20,'#61231c')
   mirror(()=>{
    line(g,21,-39,25,-35,'#ffc26f',1.7)
    line(g,21,-29,26,-31,'#763a22',1.7)
    line(g,16,-52,23,-49,pale)
   })
  }
  casts.set(id,c)
  return c
 }
 function tray(s,api){
  const d=s.discover.bannerfolk||{}
  const pieces=Array.from(new Set([d.won&&'cup',...d.figures||[],d.special].filter(id=>Object.hasOwn(names,id))))
  const figures=pieces.filter(id=>id!=='cup')
  if(!pieces.length)pieces.push('colors')
  api.fx('click',.56)
  api.show('Painted miniatures',host=>{
   const root=document.createElement('div'),box=document.createElement('div'),c=canvas(1,1)
   root.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at 60% 36%,#783a21aa,#100919e6),url("'+asset('worktop.png')+'") center/cover'
   box.style.cssText='position:relative;max-width:100%;filter:drop-shadow(0 18px 12px #10040bc2)'
   c.style.cssText='width:100%;height:100%;display:block;image-rendering:pixelated'
   if(s.lamps.paint===false)c.style.filter='brightness(.84) saturate(.86)'
   host.append(root);root.append(box);box.append(c)
   box.setAttribute('role','group');box.setAttribute('aria-label','Bannerfolk miniatures')
   const choices=new Map()
   function pick(id){
    if(!figures.includes(id)||id===d.figure)return
    d.figure=id;api.fx('peg',.7);api.save();draw()
   }
   for(const id of pieces){
    const el=document.createElement(figures.length>1&&id!=='cup'?'button':'span')
    el.style.cssText='position:absolute;background:transparent;padding:0;box-shadow:none;border:none;outline-offset:-2px'
    if(el.tagName==='BUTTON'){
     el.type='button';el.setAttribute('aria-label','Display '+names[id])
     el.onclick=()=>pick(id)
     el.onfocus=()=>{el.style.outline=el.matches(':focus-visible')?'2px solid #ffe2a6':'none'}
     el.onblur=()=>{el.style.outline='none'}
    }else{
     el.setAttribute('role','img');el.setAttribute('aria-label',names[id])
    }
    box.append(el);choices.set(id,el)
   }
   function draw(){
    const width=root.clientWidth,height=root.clientHeight
    const upright=width<height
    const cols=min(pieces.length,upright?2:width>height*1.48?6:3)
    const rows=Math.ceil(pieces.length/cols),count=pieces.length
    const cw=c.width=max(268,34+cols*108),ch=c.height=89+127*rows
    const k=min((width-36)/cw,(height-98)/ch,2.15)
    PanelType.fit(c,cw*k)
    box.style.width=cw*k+'px';box.style.height=ch*k+'px'
    const g=c.getContext('2d')
    g.textAlign='center'
    function label(msg,x,y,h,col,limit=cw-50){
     g.fillStyle=col;PanelType.draw(g,msg,x,y,h,limit)
    }
    ink(g,2,7,cw-4,ch-7,'#1e0c15')
    ink(g,3,9,cw-6,ch-11,grad(g,0,ch-14,0,ch,'#41191c','#89411f','#30121b'))
    ink(g,0,0,cw,ch-7,'#150912')
    walnut(g,2,2,cw-4,ch-11)
    ink(g,3,2,cw-6,2,'#ffc363')
    ink(g,14,12,cw-28,ch-33,'#e5a348')
    ink(g,15,13,cw-30,ch-35,'#2f0d16')
    ink(g,17,17,cw-34,ch-40,grad(g,30,15,cw*.82,ch,'#271422','#71222a','#3a1928','#631824'))
    for(let i=0;i<cw*ch*.11;i++){
     const x=round(17+noise(371+i)*(cw-36)),y=round(18+noise(82+i)*(ch-43))
     ink(g,x,y,1,1,i%2?'#fff6bd19':'#13081633')
    }
    for(const x of [7,cw-8])for(const y of [7,ch-15]){
     oval(g,x,y,4,4,'#2e1010')
     oval(g,x,y-1,3,3,grad(g,x,y-4,x,y+3,'#ffe48e','#ee9323','#60281b'))
     line(g,x-1,y-2,x+1,y,'#571d17')
    }
    label('BANNERFOLK',cw/2,40,18,'#ffe59b')
    for(const dir of [-1,1]){
     const x=cw/2
     line(g,x+dir*75,33,x+dir*101,33,'#de9c4d')
     shape(g,'#ffd182',x+dir*80,33,x+dir*85,30,x+dir*90,33,x+dir*85,36)
    }
    for(const [i,id] of pieces.entries()){
     const row=Math.floor(i/cols),length=min(count-row*cols,cols)
     const x=round(cw/2+108*((i%cols)-(length-1)/2)),y=round(92+127*row)
     const shown=id===d.figure||!d.figure&&id===d.special
     const b=choices.get(id)
     Object.assign(b.style,{left:(x-51)/cw*100+'%',top:(y-42)/ch*100+'%',width:102/cw*100+'%',height:116/ch*100+'%'})
     if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(shown))
     pool(g,x,y,53,54,shown?'#ffbc506e':'#f9805139')
     oval(g,x,y+35,40,10,'#c1573a')
     oval(g,x,y+33,41,11,'#32101a')
     oval(g,x,y+32,38,8,'#120710')
     if(shown&&figures.length>1)oval(g,x,y+33,34,7,'#ffc44e')
     g.drawImage(casting(id),x-43,y-43)
     const hot=shown&&figures.length>1
     ink(g,x-47,y+49,94,19,'#240c19')
     ink(g,x-46,y+50,92,16,grad(g,x-40,y+50,x+45,y+66,...(hot?['#f5bc64','#fff2a7','#eeb04a']:['#a66537','#f3c888','#ae6232'])))
     for(const dx of [-41,41])oval(g,x+dx,y+58,1,1,'#5b2821')
     label(names[id],x,y+63,14,'#301624',77)
    }
    label(figures.length>1?'Choose a figure for the shelf':d.won?'First victory on the March':figures.length?'On the shelf':'A cup for a win on the March',cw/2,ch-33,15,'#ffdaa2')
   }
   const observer=new ResizeObserver(draw)
   observer.observe(root);draw()
   return {destroy(){observer.disconnect()},key(e){
    const k=e.key
    if(figures.length<2||!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(k))return false
    const step=k==='ArrowRight'||k==='ArrowDown'?1:-1
    const id=figures[(figures.indexOf(d.figure||d.special)+step+figures.length)%figures.length]
    pick(id);choices.get(id).focus({preventScroll:true})
    return true
   }}
  })
 }
 // Match the bedroom's flat-weave rug and the kitchen's bentwood
 // chairs. The floor, furniture and board share the room's pixel grid.
 const tx=960/1672,ty=540/941
 const bx=836,by=583
 function tabletop(g){
  g.translate(bx,by);g.scale(1.09,1.23);g.translate(-837,-748)
 }
 function carpet(g){
  const top=566,bottom=862
  shape(g,'#411b1896',400,top+1,1272,top+1,1367,bottom+6,301,bottom+6)
  // Woven bands and two cream stripes near each edge of the rug.
  for(let y=top;y<bottom;y++){
   const t=(y-top)/(bottom-top),half=round(437+91*t)
   const x=bx-half
   for(const side of [-1,1]){
    const edge=bx+side*half
    if((y-top)%8===0){
     const length=round(11+5*t+noise(y+side)*9)
     const end=edge+side*length,yy=round(y+noise(y+78)*4-2)
     line(g,edge,y+3,end,yy+3,'#31161a98',4)
     line(g,edge,y,end,yy,'#e9b989',4)
     line(g,edge,y-1,end,yy-1,'#ffe8b6',1.8)
     line(g,end-side*2,yy,end-side*2,yy+2,'#ffcb8c',3)
    }
   }
   ink(g,x,y,half*2,1,['#587280','#566d80','#516b79','#526b7a','#456074','#405b6d'][Math.floor(y/4)%6])
   for(const side of [-1,1]){
    const edge=bx+side*half
    ink(g,edge,y,-side*3,1,'#132539b0')
    for(const p of [.15,.235]){
     const start=edge-side*round(half*p+noise(y+83))
     ink(g,start,y,-side*round(half*.046),1,y%5?'#eed1a6':'#f9dfb7')
    }
   }
  }
  for(let i=0;i<16500;i++){
   const y=round(top+noise(i+52)*(bottom-top)),half=round(434+90*(y-top)/(bottom-top))
   const x=round(bx-half+noise(i+36)*half*2)
   const w=min(2+round(8*noise(i+34)),bx+half-x)
   ink(g,x,y,w,1+i%3,i%4?'#2030472a':'#fff1c226')
  }
  line(g,400,top,1270,top,'#c7d8b070',2)
  line(g,309,bottom,1364,bottom,'#1a2338bb',3)
  // Cast the table's shadow toward the camera. Keep blue visible under
  // the seats and soften the falloff near the corners.
  shape(g,'#23182b3e',590,690,1050,690,1083,799,560,799)
  pool(g,825,750,372,121,'#211124b0')
 }
 function timber(g,x,y,u,v,w,foot=w,shade=false){
  const a=w/2,b=foot/2
  shape(g,'#27141a',x-a-2,y,x+a+2,y,u+b+2,v-1,u+b-1,v+2,u-b+1,v+2,u-b-2,v-1)
  shape(g,grad(g,x,y,u,v,shade?'#54261d':'#813b23',shade?'#834124':'#c56125',shade?'#743121':'#9c491e'),x-a,y,x+a,y,u+b,v,u-b,v)
  shape(g,'#51211f93',x+a*.33,y,x+a,y,u+b,v,u+b*.33,v)
  line(g,x-a*.56,y,u-b*.56,v-1,shade?'#a85728':'#f58f39',1.5)
  line(g,x-a*.1,y,u-b*.14,v*.8+y*.2,'#61251960',1)
 }
 function leg(g,x,y,u,v,w,shade=false){
  shape(g,'#2c142c70',u-w*.4,v-3,u+w*.4,v-3,u-5,v+18,u-10-w*.6,v+18)
  pool(g,u-5,v+2,w*2.6,9,'#1c152dbb')
  oval(g,u,v,w*.72,3,'#180f1f8c')
  timber(g,x,y,u,v,w,w*.74,shade)
 }
 function chair(g,side){
  g.save()
  g.translate(bx+side*306,696);g.scale(-side,1)
  pool(g,side*7,81,103,51,'#170e25a6')
  shape(g,'#2214274a',-41,63,39,63,48+side*16,110,-50+side*16,110)
  // Splayed walnut legs beneath a gently curved plywood seat.
  for(const x of [-29,28])leg(g,x,-14,x*1.23,60,10,true)
  for(const x of [-33,30])leg(g,x,12,x*1.25,102,12)
  line(g,-38,62,37,62,'#32131a',8)
  line(g,-38,61,37,61,'#ab4b21',5)
  line(g,-38,59,37,59,'#ee8c33',1.5)
  line(g,34,57,55,57,'#32131a',9)
  line(g,34,56,55,56,'#b45624',6)
  line(g,33,54,55,54,'#eba04a',1.6)
  oval(g,55,57,2.5,4,'#70341e')
  timber(g,-44,-96,-30,1,8)
  // The backrest curves slightly toward the sitter on both sides.
  shape(g,'#25121a',-62,-98,-57,-106,-44,-111,-33,-109,-28,-105,-23,-67,-27,-61,-38,-58,-56,-61,-61,-67)
  shape(g,grad(g,-61,-84,-26,-84,'#70331a','#9d4418','#da6520','#f38725'),-60,-97,-56,-103,-44,-108,-33,-106,-31,-103,-26,-68,-30,-64,-38,-61,-54,-64,-58,-68)
  for(let i=0;i<14;i++){
   const x=-57+round(noise(i)*24)
   line(g,x,-99+noise(i+10)*10,x+3,-84+noise(i+16)*16,i%2?'#64281955':'#fbc84056',1.5)
  }
  line(g,-57,-101,-44,-107,'#f89939',2)
  line(g,-44,-107,-34,-105,'#ffde74',3)
  line(g,-34,-105,-29,-73,'#ffa63e',2)
  shape(g,'#28121a',-52,-12,-45,-19,37,-19,47,-17,55,6,53,20,45,25,-43,25,-51,21,-54,13)
  shape(g,grad(g,-50,0,52,0,'#843018','#bd521c','#ce5f1a','#8a3a1d'),-51,9,52,9,51,19,44,22,-44,22,-50,18)
  shape(g,grad(g,-38,-21,22,18,'#ac431b','#d0631f','#ea7c22','#e88425'),-49,-11,-44,-16,36,-16,45,-14,52,8,45,14,-42,14,-50,10)
  for(let i=0;i<80;i++){
   const x=-45+round(noise(i+55)*85),y=-13+round(noise(i+8)*25)
   ink(g,x,y,2+noise(i+30)*6,i%3,i%2?'#67292037':'#ffc95c6e')
  }
  line(g,-43,13,44,13,'#ffb33d',2)
  line(g,45,12,51,8,'#ffe894',2)
  line(g,-45,-15,35,-15,'#ffe78f99',1)
  timber(g,-54,-91,-39,26,10,11)
  line(g,-58,-90,-50,-90,'#ffc855',2)
  g.restore()
 }
 function furniture(g,refined=false){
  // In Refined the rug and floor share a projection and window light.
  // Leave that rug on the room plate behind the independently saved game.
  if(!refined)carpet(g)
  for(const side of [-1,1]){
   chair(g,side)
   const back=bx+side*188,front=bx+side*219
   leg(g,back,690,back+side*3,760,17,true)
   leg(g,front,709,front+side*10,805,23)
   shape(g,'#421b1c88',front-12,731,front+12,731,front+12,743,front-12,741)
  }
  g.save();tabletop(g);furnish(g);g.restore()
 }
 let trim,refinedTrim,shelf,shelfKey,settling=0
 function medals(g,d={},night){
  const unit=names[d.figure]?d.figure:d.special
  const key=String(d.won)+unit+night
  if(shelfKey!==key){
   shelfKey=key
   shelf=stamp(1264,42,279,108,a=>{
    // Keep the shelf clear between the two standards for earned pieces.
    for(const team of [0,1]){
     const x=1316+team*173
     oval(a,x,142,19,3,'#260c18a0')
     oval(a,x,140,12,4,'#2d1514')
     oval(a,x,139,11,3,'#e59639')
     oval(a,x,137,9,3,'#7b2815')
     banner(a,x,137,team,1.35)
    }
    const ids=[d.won&&'cup',unit].filter(k=>k&&names[k])
    for(const [i,id] of ids.entries()){
     const size=ids.length===2?62:69,x=1403+(i-(ids.length-1)/2)*68
     oval(a,x,142,27,3,'#2f0e1985')
     a.drawImage(casting(id),x-size/2,143-size,size,size)
    }
    if(night){
     a.globalCompositeOperation='source-atop'
     ink(a,1264,42,279,108,grad(a,1264,52,1543,141,'#240d282e','#5d19200d','#f488222a'))
    }
   })
  }
  g.drawImage(shelf,1264,42,279,108)
 }
 // Cache one composite per board and light change. Shafts from the
 // high panes fall across the far rug and fade into the table shadow.
 let tableKey,setting
 function under(g,s,v,t,night,dawn){
  if(s.room!=='gameroom')return
  const d=s.discover.bannerfolk
  const wet=round(s.rain*8),low=dawn||s.minute>=1020
  const refined=s.gameroomArt==='refined'
  const key=JSON.stringify([d?.pieces,night,low,wet,refined])
  if(tableKey!==key){
   const base=refined?(refinedTrim??=stamp(220,457,1232,430,a=>furniture(a,true))):
    (trim??=stamp(220,457,1232,430,furniture))
   const c=canvas(base.width,base.height),q=c.getContext('2d')
   q.imageSmoothingEnabled=false
   q.drawImage(base,0,0)
   q.scale(base.width/1232,base.height/430);q.translate(-220,-457)
   q.save();tabletop(q);paint(q,d);q.restore()
   q.globalCompositeOperation='source-atop'
   if(night){
    ink(q,220,457,1232,430,refined?grad(q,0,556,0,789,'#1117363f','#17133350','#131939a4'):
     grad(q,253,690,1350,690,'#27103437','#0810389c','#1012348f','#40162a44'))
    if(refined)pool(q,989,578,241,122,'#ffd7821c')
    pool(q,1164,611,507,305,'#ed713b2f')
   }else{
    ink(q,220,457,1232,430,low?'#7634221d':'#14164314')
    if(!refined)for(const x of [637,843,1070,1291]){
     shape(q,grad(q,0,552,0,716,'#ffdc8240','#ffdc8200'),x,530,x+95,530,x-96,745,x-198,745)
    }
    else{
     ink(q,220,457,1232,430,grad(q,0,560,0,780,'#ffe39423','#ffbc5100','#1c143b55'))
     pool(q,710,580,229,155,'#ffe79924')
    }
    if(wet){q.globalAlpha=wet*.037;ink(q,220,457,1232,430,'#122650')}
   }
   setting=c;tableKey=key
  }
  g.save();g.scale(tx,ty)
  g.drawImage(setting,220,457,1232,430)
  medals(g,d,night)
  if(s.lamps.paint===false){
   // Take down what the lamp was lighting, and leave the darker wall.
   g.save();g.globalCompositeOperation='darken'
   const tone=night?'#74452f':'#9a6b52'
   pool(g,1425,270,240,180,tone+(night?'f0':'c0'))
   // The beam on the boards goes back to the bare wall's colour.
   pool(g,1415,255,135,95,night?'#4a2010ff':'#7a4630e0')
   g.globalCompositeOperation='multiply'
   pool(g,1425,270,220,170,night?'#9c96b4e0':'#c4bccbb0')
   g.restore()
   g.save();g.translate(1450,230);g.rotate(.43)
   oval(g,0,0,23,6,'#7e4327')
   oval(g,0,0,20,4,'#291d29')
   oval(g,-1,-1,7,3,'#a17155')
   g.restore()
  }
  g.restore()
 }
 // Hide only the portion crossing the near edge of the table. The seated
 // player's wrist stays above the chair cushion. The dog can pass behind.
 function clip(g,s,x,y,pet){
  if(s.room!=='gameroom'||x<225||x>735)return
  const seated=s.p.seat==='resting'&&!pet
  if(!seated&&y>=443)return
  if(!seated&&backRank&&y<374)g.clip(backRank,'evenodd')
  g.beginPath();g.rect(0,0,960,540)
  g.moveTo(349,334)
  g.lineTo(609,334);g.lineTo(625,406);g.lineTo(625,424)
  g.lineTo(335,424);g.lineTo(335,405);g.closePath()
  if(!seated&&y<374){
   g.moveTo(272,387);g.lineTo(270,342);g.lineTo(276,334);g.lineTo(284,342);g.lineTo(286,387);g.closePath()
   g.moveTo(688,387);g.lineTo(690,342);g.lineTo(684,334);g.lineTo(676,342);g.lineTo(674,387);g.closePath()
  }
  g.clip('evenodd')
 }
 function items(s,A){
  if(s.room!=='gameroom')return
  const right=s.p.x>480
  const approach=right?708:252
  A('bannerFigures','Painted miniatures',734,42,143,45,796,311,'up')
  A('bannerDesk','Painted miniatures',725,109,165,163,796,311,'up')
  A('paintLight','Painting lamp',809,100,75,49,866,305,'up')
  A('paintSwitch','Painting lamp',851,149,37,39,866,305,'up')
  A('benchLeft','Sit by the board',265,335,69,115,252,446,'right')
  A('benchRight','Sit by the board',626,335,69,115,708,446,'left')
  A('bannerfolk','Play Bannerfolk',334,326,292,109,approach,423,right?'left':'right')
 }
 function sit(s,api,right){
  api.sit(right?657:303,432,right?'left':'right')
  api.dog(right?716:244,451)
 }
 function use(id,s,api){
  if(s.room!=='gameroom')return false
  if(id==='paintLight'||id==='paintSwitch'){
   api.fx('click');s.lamps.paint=s.lamps.paint===false;api.save()
  }else if(id==='bannerFigures'||id==='bannerDesk')tray(s,api)
  else if(id==='benchLeft'||id==='benchRight'){
   settling=0
   sit(s,api,id==='benchRight')
  }else if(id==='bannerfolk'){
   if(s.p.seat==='resting'){
    settling=0
    BoardGames.open('bannerfolk',s,api)
   }else{
    sit(s,api,s.p.x>480)
    settling=s.calm?.12:.62
   }
  }else return false
  return true
 }
 function tick(s,v,api,dt){
  if(!settling)return
  if(s.room!=='gameroom'||s.p.seat!=='resting'||UI.modal.open)settling=0
  else if((settling-=dt)<=0){
   settling=0
   BoardGames.open('bannerfolk',s,api)
  }
 }
 Discover.add({under,clip,items,use,tick})
 // Show the same opposing pieces while the live board loads.
 function setup(c){
  const g=c.getContext('2d')
  for(const i of [0,1]){
   const x=36+i*56
   banner(g,x,50,i,1.1)
   oval(g,x,50,6,2,teams[i][1])
   pawn(g,x+(i?-11:11),53,i,1)
  }
 }
 return {tray,setup}
})()
