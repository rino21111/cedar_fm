/* Printed directly on the box. Share the two heraldic colours, the
   foil stars and the type between the lid and the narrow edge. */
window.BannerLid=(()=>{
 'use strict'
 const ink='#161728',pine='#173336',cream='#ffefb2',gold='#ebab45',rust='#9b4a2a'
 const red=['#701e29','#bf3220','#f65228','#ff9d46'],blue=['#133261','#1a5293','#2985c6','#79d4f2']
 const glyphs={
  B:[30,17,17,30,17,17,30],A:[14,17,17,31,17,17,17],N:[17,25,25,21,19,19,17],
  E:[31,16,16,30,16,16,31],R:[30,17,17,30,20,18,17],F:[31,16,16,30,16,16,16],
  O:[14,17,17,17,17,17,14],L:[16,16,16,16,16,16,31],K:[17,18,20,24,20,18,17]
 }
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
 }
 const {round,sin,cos,abs}=Math
 function pens(g){
  function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
  function dot(x,y,c,n=1){b(x,y,n,n,c)}
  function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++){
    const r=round(w*Math.sqrt(1-(j/(h+.3))**2))
    b(x-r,y+j,2*r+1,1,c)
   }
  }
  function diamond(x,y,w,h,c){
   for(let j=-h;j<=h;j++){
    const r=round(w*(1-abs(j/h)))
    b(x-r,y+j,2*r+1,1,c)
   }
  }
  function star(x,y,n){
   diamond(x,y,n*.5,n,gold);diamond(x,y,n,round(n*.4),cream);dot(x,y,'#fff')
  }
  function title(cx,y,k){
   const big=k===4
   for(const [dx,dy,c] of [[0,k+1,ink],[0,k,rust],[0,k/2,gold],[0,0,cream]]){
    let x=cx-(big?132:38)
    for(const ch of 'BANNERFOLK'){
     const z=big&&(ch==='B'||ch==='F')?5:k
     glyphs[ch].forEach((row,j)=>{
      for(let i=0;i<5;i++)if(row&(16>>i))
       b(x+dx+i*z,y+dy+(j-7)*z,z+(big?1:0),z,c)
     })
     x+=5*z+(big?6:2)+(ch==='R'&&!big?2:0)
    }
   }
  }
  function edge(w,h){
   b(0,0,w,1,cream);b(0,1,1,h,gold);b(1,h-1,w-1,1,ink);b(w-1,1,1,h-1,ink)
   for(const y of [2,h-4])b(2,y,w-5,1,'#b87e40')
   for(const x of [2,w-4])b(x,2,1,h-5,'#a8673a')
  }
  return {b,dot,oval,diamond,star,title,edge}
 }
 function face(){
  const c=canvas(320,320),g=c.getContext('2d')
  const {b,dot,oval,diamond,star,title,edge}=pens(g)
  let seed=842
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  b(0,0,320,320,ink)
  g.save();g.beginPath();g.rect(10,10,300,300);g.clip()
  const sky=g.createLinearGradient(0,64,0,177)
  ;['#287892','#75b6bb','#ffdd83','#ff9241'].forEach((color,i)=>sky.addColorStop(i/3,color))
  b(0,0,320,320,sky)
  for(let i=0;i<42;i++){
   const x=rand()*320,y=92+rand()*43
   b(x,y,rand()*36+2,2,rand()>.5?'#ffebb55a':'#ffdd8772')
  }
  oval(160,128,30,30,'#fff48149');oval(160,128,24,24,'#fff4ad')
  for(let i=0;i<3;i++)for(let x=0;x<320;x++){
   const y=146+25*i-abs(160-x)*.31+sin(x/17+i*4)*9+sin(x*.19+i)*4+rand()*3
   b(x,y,1,230,['#81768c','#456482','#234c62'][i])
   if(!i)b(x,y,1,3+rand()*3,'#ffda9e')
  }
  function tree(x,y,h,base,tip,hit){
   b(x-1,y-h,2,h,base)
   for(let j=0;j<h-3;j++){
    const w=(j*.24+2)*(1-j%9*.043)*(.8+rand()*.24)
    b(x-w,y-h+j,2*w,2,base)
    b(x+(x>160?-w:w*.05),y-h+j,w*.85,1,tip)
    if(rand()<.33)b(x+(x>160?-w:w*.68),y-h+j,w*.3+1,1,hit)
   }
  }
  for(let i=0;i<75;i++){
   const x=rand()*320
   tree(x,188,round(4+rand()*11+abs(x-160)*.4),'#1c4149','#37736a','#90a554')
  }
  for(let y=184;y<320;y++){
   const curve=sin(y*.126)*13
   b(0,y,320,1,y<220?'#98a249':y<267?'#647f37':'#48612d')
   for(let j=0;j<19;j++)b(rand()*320,y,2+rand()*14,1,rand()>.4?'#edcb563e':'#28402756')
   if(y<270){
    const w=1+(y-184)*.23+rand()*5
    b(160+curve-w,y,2*w,1,y<212?'#ffe694':'#d2af5b')
   }
  }
  for(const side of [1,-1]){
   g.save()
   if(side<0){g.translate(320,0);g.scale(-1,1)}
   const [dark,deep,cloth,lit]=side===1?red:blue
   for(let i=0;i<16;i++){
    const x=rand()*125
    tree(x,round(221-rand()*23),round((141-x)*(.6+rand()*.45)),pine,'#245044','#65904a')
   }
   for(let j=0;j<8;j++)tree(j*8,round(239-rand()*20),round(159-j*12+rand()*16),ink,pine,'#46724a')
   // The standard streams back from the advance.
   b(104,109,7,145,ink);b(106,106,3,122,gold);b(108,110,1,120,cream)
   diamond(107,104,6,10,rust);diamond(107,103,5,8,gold);diamond(109,101,2,4,cream)
   for(let j=0;j<62;j++){
    const x=104-j,y=round(115-4*sin(j*.135)-j*.085)
    const h=j<46?48:round(24-(j-46)*1.06)
    b(x,y-2,1,h+4,dark)
    b(x,y,1,h,j<14||j>47?deep:j<23?lit:cloth)
    b(x,y+2,1,2,gold);b(x,y+h-4,1,2,gold)
    if(j>=46){
     b(x,y+46-h,1,h+4,dark);b(x,y+48-h,1,h,cloth)
     b(x,y+44,1,2,gold)
    }
   }
   diamond(80,137,11,15,gold);diamond(80,136,8,12,cream);diamond(80,136,4,7,cloth)
   // Plumed sallet, shield, and steel-tipped spear.
   oval(83,281,56,9,'#132530ad')
   for(const x of [63,90]){
    b(x,249,16,27,ink);b(x+3,256,8,14,'#7e5861')
    b(x-2,270,23,10,ink);b(x,270,17,4,'#c68748')
   }
   oval(81,233,30,32,ink);oval(81,232,26,30,deep)
   b(108,219,17,14,ink);b(109,220,16,9,'#a56434')
   b(121,184,6,98,ink);b(122,184,3,95,'#c87938');b(124,184,1,95,gold)
   diamond(124,182,8,20,ink);diamond(124,182,6,16,'#87a8bb')
   for(let i=0;i<5;i++)b(124+i,169+i*3,1,27-i*6,cream)
   oval(123,224,8,9,ink);oval(123,223,6,7,'#a86643');oval(125,220,4,3,'#ffd083')
   for(let i=0;i<39;i++){
    const x=77-i,y=round(179-sin(i*.089)*12)
    oval(x,y,7,8,dark);oval(x,y-2,6,6,cloth);oval(x,y-5,4,2,lit)
   }
   oval(84,203,33,29,ink);oval(84,202,30,26,'#635066')
   oval(90,198,24,22,'#bb8160');oval(94,195,18,18,'#ffa960')
   oval(93,189,14,9,'#ffd477');oval(99,187,7,4,cream)
   b(83,199,32,16,ink);b(90,207,24,9,'#b77a43')
   b(95,204,18,7,'#fff095')
   for(const x of [97,103,109])b(x,207,2,8,'#6c3c37')
   b(51,194,68,7,ink);b(53,195,64,4,gold);b(78,195,38,2,cream)
   b(78,178,7,28,'#885034');b(80,178,4,25,gold);b(82,178,2,21,cream)
   for(const x of [59,69,82,93,102])dot(x,196,cream,2)
   oval(71,241,28,30,ink);oval(71,240,25,28,rust)
   oval(73,239,24,27,gold);oval(73,239,21,24,dark)
   oval(76,236,18,20,cloth);oval(80,229,12,10,lit)
   diamond(74,239,10,17,deep);diamond(74,237,9,16,cream);diamond(74,237,4,9,gold)
   for(let i=0;i<8;i++)dot(72+22*cos(i*Math.PI/4),238+25*sin(i*Math.PI/4),cream,2)
   g.restore()
  }
  for(let i=0;i<240;i++){
   const x=rand()*320,y=284+rand()*26,h=rand()*11
   b(x,y,2,h,rand()>.52?'#314632':'#77832e')
   if(i%4===0)dot(x,y,rand()>.5?gold:cream,2)
  }
  b(8,8,304,64,pine)
  for(let x=8;x<312;x++){
   const y=round(77+10*cos((x-160)/55))
   b(x,10,1,y-10,ink);b(x,13,1,y-18,pine);b(x,y-3,1,1,gold)
  }
  title(160,61,4)
  star(160,21,8);star(160,82,7)
  for(const x of [60,260])star(x,22,3)
  for(let j=0;j<3200;j++)dot(rand()*320,rand()*320,rand()>.5?'#ffe89d16':'#2113291f')
  g.restore()
  edge(320,320)
  for(const i of [7,311]){
   b(7,i,305,2,gold);b(i,7,2,305,gold)
   for(const j of [7,311]){diamond(i,j,6,6,rust);diamond(i,j,4,4,gold);dot(i,j,cream,2)}
  }
  return c
 }
 function side(){
  const c=canvas(33,121),g=c.getContext('2d')
  g.translate(33,0);g.rotate(Math.PI/2)
  const {b,diamond,title,edge}=pens(g)
  b(0,0,121,33,ink);b(3,3,115,27,pine)
  for(const [x,p] of [[4,red],[101,blue]]){
   b(x,3,15,26,p[1]);b(x+3,4,10,25,p[2])
   diamond(x+7,16,6,10,gold);diamond(x+7,16,4,7,cream);diamond(x+7,16,2,4,p[0])
  }
  title(60,19,1)
  b(25,7,70,1,gold);b(25,24,70,1,gold)
  edge(121,33)
  return c
 }
 let lid,spine
 return {cover:()=>lid??=face(),spine:()=>spine??=side()}
})()
