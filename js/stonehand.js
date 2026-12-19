/* A flat stone rests across the pads of the fingers. The thumb is a
   separate cel, so the rock can turn freely between the two drawings. */
window.StoneHand=(()=>{
 'use strict'
 const {round,min,max,cos,sin,ceil,abs}=Math
 const colours={
  // Ink, reflected shadow, skin, fingertip blush, nail and canvas jacket.
  Day:'341d27 6d3030 99442e b75633 d27140 e98b50 f6a661 fbc17d ffd598 ffe7b4 ed885c ffa075 f7b187 ffc99d ffdeb3 fff0cf 202329 353824 4d5130 646740 838150 aba165 e6b75d',
  Dawn:'3b1e2c 773332 9c402f bb5132 d76839 ec8246 f99c55 ffb966 ffd784 ffecab e67855 ff9468 f4a17b ffc090 ffdeaa fff1c4 25202b 3e392d 595134 77633f 97894f c3a767 edb157',
  Dusk:'31192c 59273a 823435 a84336 c65a39 e47943 f49651 ffb463 ffd382 ffe5a2 ce5d52 f07e62 f29570 ffb587 ffd79e ffeaba 171829 332b29 484333 635437 887345 ab8951 eba94d',
  Night:'171429 302039 46283d 5d344a 774459 925265 a36372 b57980 d29491 f3bdab 974c62 ae6271 be7b84 d09092 e1a8a3 f5d4c5 15172a 23253a 32374a 414a5d 596676 808892 b88765'
 }
 const palettes={}
 for(const name in colours){
  palettes[name]=colours[name].split(' ').map(hex=>{
   const rgb=hex.match(/../g).map(c=>parseInt(c,16))
   return new Uint32Array(new Uint8Array([...rgb,255]).buffer)[0]
  })
 }
 // Hand-inked contours, rasterized directly onto a one-unit pixel grid.
 // The scanline pen accepts corners and quadratic curves [cx,cy,x,y].
 function layer(x,y,w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d'),image=g.createImageData(w,h)
  const pix=new Uint32Array(image.data.buffer)
  return {x,y,w,h,pix,rgba:image.data,commit:()=>g.putImageData(image,0,0),paint:ctx=>ctx.drawImage(c,x,y)}
 }
 const back=layer(-112,-100,376,554),front=layer(-8,-74,142,247)
 let tile,pal,transform,last,lastPixels
 const local=(x=0,y=0)=>{transform=(u,v)=>[u+x,v+y]}
 function path(src){
  const pts=[]
  let x,y
  for(let i=0;i<src.length;){
   const a=src[i++]
   if(typeof a==='number'){
    x=a;y=src[i++];pts.push(transform(x,y))
   }else{
    const [cx,cy,u,v]=a,n=ceil((abs(x-cx)+abs(y-cy)+abs(cx-u)+abs(cy-v))/4)+1
    for(let j=1;j<=n;j++){
     const k=j/n,b=1-k
     pts.push(transform(b*b*x+2*b*k*cx+k*k*u,b*b*y+2*b*k*cy+k*k*v))
    }
    x=u;y=v
   }
  }
  return pts
 }
 function fill(col,...src){
  const p=path(src),{pix,x,y,w,h}=tile
  let top=y+h,bottom=y
  for(const q of p){top=min(q[1],top);bottom=max(q[1],bottom)}
  const value=pal[col],hits=[]
  for(let v=max(y,ceil(top));v<min(y+h,bottom);v++){
   hits.length=0
   let a=p.at(-1)
   for(const b of p){
    if((a[1]>v)!==(b[1]>v)){
     const f=(v-a[1])/(b[1]-a[1])
     hits.push(ceil(a[0]+(b[0]-a[0])*f))
    }
    a=b
   }
   if(hits.length===2&&hits[1]<hits[0]){
    const temp=hits[0];hits[0]=hits[1];hits[1]=temp
   }else if(hits.length>2)hits.sort((a,b)=>a-b)
   const row=(v-y)*w-x
   for(let i=0;i<hits.length;i+=2){
    const l=max(x,hits[i]),r=min(x+w,hits[i+1])
    if(l<r)pix.fill(value,row+l,row+r)
   }
  }
 }
 function line(col,size,...src){
  const p=path(src),{pix,x,y,w,h}=tile,value=pal[col]
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],n=ceil(max(abs(dx),abs(dy)))||1
   for(let j=0;j<=n;j++){
    const u=round(a[0]-x+j*dx/n),v=round(a[1]-y+j*dy/n)
    if(u<0||v<0||u+size>w||v+size>h)continue
    const start=v*w+u
    pix[start]=value
    if(size===2)pix[start+1]=pix[start+w]=pix[start+w+1]=value
   }
  }
 }
 const ink=(...p)=>line(0,2,...p)
 function digit(tx,ty,bx,by,width,bend,index){
  // Flexion shortens the distal section in projection. The first pad
  // rolls back as the two joints below it continue to support the load.
  const len=by-ty,dx=bx-tx
  transform=(u,v)=>{
   const k=v/68
   return [tx+u*width/28+dx*(.48+.52*k)*k-bend*k*(1-k),ty+v*len/68-u*.1]
  }
  const edge=[-11,68,-12,56,-14,48,-13,34,-14,27,-14,14,[-13,-1,0,0],[13,0,14,13],14,22,13,29,15,42,14,55,13,68]
  fill(4,...edge)
  fill(2,8,3,[15,16,9,28],12,40,8,50,7,66,12,67,15,47,13,29,14,10)
  fill(5,-11,49,-12,35,-10,26,[-16,8,-5,3],4,2,[11,3,10,16],7,26,10,33,9,45,4,47)
  fill(10,-11,14,[-11,1,2,2],[10,3,10,11],7,18,1,22,-8,21)
  fill(6,-12,15,-10,6,-6,2,1,2,7,4,8,8,3,6,-5,8,-8,14,-9,23,-12,25)
  fill(7,-11,13,-10,7,-5,3,1,3,5,5,-2,5,-7,9,-9,16)
  line(8,1,-10,11,-8,6,-4,4,1,4)
  line(3,1,-9,26,-3,24,5,24,9,26)
  line(7,1,-9,27,-3,26,3,26)
  line(3,1,-3,29,4,28,7,29)
  fill(6,-11,31,-7,29,-8,39,-5,43,-8,46,-11,42)
  line(2,1,-11,49,-6,47,2,48,8,47)
  line(3,1,-7,51,0,50,3,51)
  line(4,1,4,6,7,8,8,12)
  line(11,1,-5,17,-3,15,1,14,4,15)
  if(index!==0){
   line(7,1,-10,36,-10,42)
   line(4,1,-2,43,4,44,8,42)
   line(11,1,-7,33,-5,31,-3,31)
  }
  ink(...edge)
 }
 function palm(R,y,jacket){
  local(0,y)
  const l=round(.26*R)-1,r=R+31
  const left=[-38,16,[-36,38,-21,48],[-7,61,l,76],[l+19,105,l+27,152],l+110,420]
  const right=[R+4,-16,[R+26,-9,r,19],[r+9,41,r,66],[r-4,83,r+10,116],r+143,420]
  fill(5,...left,r+143,420,r+10,116,[r-4,83,r,66],[r+9,41,r,19],[R+26,-9,R+4,-16],34,-11,23,-2,17,-6,4,3,-6,2,-21,15)
  // Warm reflected light along the heel of the hand and tendons.
  fill(4,-35,21,-18,20,-2,27,[l+9,41,l+21,67],l+17,77,l+34,126,l+68,214,l+121,418,l+110,418,l+27,152,[l+19,105,l,76],-23,45)
  fill(3,l+2,77,l+13,81,l+17,89,[l+28,120,l+33,162],l+60,239,l+117,419,l+110,419,l+27,152,[l+19,105,l+2,77])
  fill(6,l+27,74,[l+48,66,r-5,58],r+8,108,r+30,163,r+132,413,r+89,413,l+47,170,[l+43,109,l+27,74])
  fill(7,r-20,70,r-5,59,r-5,78,r+10,119,r+121,392,r+74,313,r+9,152,r-8,109)
  fill(4,r-2,62,r+3,56,r+1,82,r+15,126,r+58,224,r+27,167,r,96)
  // Palmar folds. The shadow between pads stays in the hand when the
  // stone is turned edge on.
  fill(3,-34,17,-27,15,-15,12,-8,7,-1,3,9,2,17,-5,28,-6,37,-11,R+4,-14,R+8,8,[R-7,19,29,13],[6,8,-27,29])
  fill(2,14,-4,26,-6,33,-10,R+5,-15,R+8,-4,[R-13,-9,26,3])
  fill(2,-18,15,-12,10,-7,9,-5,10,0,7,-7,13)
  line(4,1,7,10,13,9,18,7,26,9)
  fill(4,-34,20,-23,22,[3,12,18,15],34,9,25,24,8,20,-12,27,-29,26)
  fill(6,-30,31,-20,32,-10,36,0,46,11,48,16,57,24,60,29,72,17,70,2,59,-18,45)
  fill(7,-28,35,-19,39,-13,40,-4,49,8,54,13,62,1,57,-11,48,-21,43)
  line(3,1,-28,27,-18,27,[-6,20,11,21],22,18)
  line(6,1,-15,27,-3,24,7,24)
  line(3,1,-16,31,[-3,31,9,37],16,36)
  line(4,1,0,38,10,42,15,47)
  fill(6,1,29,10,25,22,24,17,32,19,36,12,34)
  fill(4,10,21,21,18,34,8,39,3,33,17,25,22,24,30,[20,46,30,54],22,46,19,39,19,28,24,20)
  line(3,1,33,15,26,22,24,29,24,36)
  line(6,1,27,28,26,37,29,43)
  line(4,1,7,49,20,52,25,56)
  line(7,1,-16,39,-10,41,-7,44)
  line(4,1,-3,49,3,52,8,58)
  line(6,1,12,56,18,59,23,60)
  line(4,1,13,64,21,69,31,70)
  line(6,1,18,64,27,67,33,67)
  line(3,1,l+6,74,[l+23,79,r-16,69])
  line(6,1,l+13,78,l+23,78,l+33,76)
  line(4,1,l+14,83,l+20,84,l+28,83)
  line(7,1,r-22,83,r-14,79,r-8,77)
  line(4,1,r-35,94,r-30,105,r-26,108)
  fill(5,l+37,83,l+43,87,l+53,122,l+59,133,l+72,171,l+63,151,l+48,124,l+42,94)
  fill(7,r-29,89,r-22,103,r-16,108,r+6,163,r-5,149,r-25,107)
  line(4,1,l+11,78,l+17,84,l+17,87)
  line(7,1,l+35,86,l+37,92,l+37,97)
  line(3,1,l+17,99,l+19,102)
  line(4,1,l+22,107,l+25,111)
  line(4,1,l+23,119,l+26,123)
  line(4,1,l+30,125,l+32,130)
  line(4,1,l+47,140,l+48,143)
  line(4,1,l+56,162,l+58,165)
  line(5,1,r-15,122,r-11,124)
  ink(...left);ink(...right)
  if(jacket){
   // Rolled olive canvas cuff with a double seam and a brass snap.
   const hem=[l+7,101,l+23,102,[r-21,99,r+2,80],r+8,79]
   fill(17,...hem,r+20,89,r+26,110,r+25,118,r+38,147,r+82,245,r+155,416,l+94,416,l+17,155,l+11,134,l+5,130,l+2,108)
   fill(18,l+9,110,r+11,89,r+24,115,r+26,133,r+136,415,l+112,415,l+20,151)
   fill(19,l+40,138,r+19,116,r+29,131,r+77,250,r+108,372,r+32,220,r-16,148)
   fill(16,l+8,128,l+36,133,r+18,111,r+24,117,r+7,125,l+33,140,l+16,139)
   fill(17,l+19,142,l+46,137,r+21,118,r+7,132,r+13,134,r-22,150,r-36,161,l+24,153)
   fill(19,l+34,143,r+6,129,r-13,143,l+44,151,l+22,156)
   fill(20,r+13,125,r+22,120,r+28,136,r+30,150,r+23,140,r+18,144,r+13,138,r+5,141)
   line(16,2,l+25,138,l+32,161,l+37,168,l+49,202,l+73,272)
   line(19,1,l+29,141,l+36,160,l+40,166,l+52,201)
   line(17,1,r+22,151,r+35,177,r+57,239)
   line(20,1,r+29,156,r+40,180,r+55,208)
   fill(19,...hem,r+18,88,r+23,108,[r-3,126,l+11,130],l+6,126)
   fill(20,l+24,103,r-1,84,r+9,84,r+13,91,[r-20,107,l+24,110])
   line(17,2,l+10,124,[l+47,124,r+18,106])
   for(let i=0;i<8;i++){
    const x=i/8,u=round(l+16+x*(r-l-9)),v=round(118-x*x*17)
    line(21,1,u,v,u+4,v-round(x*2))
   }
   fill(16,r-5,97,r,93,r+6,94,r+9,100,r+6,106,r+1,107,r-5,104)
   fill(21,r-3,98,r+1,95,r+5,96,r+7,100,r+4,104,r,104,r-3,101)
   line(22,2,r-2,99,r+1,96,r+4,97)
   ink(...hem,r+20,89,r+26,110,r+25,118,r+38,147,r+82,245,r+155,416)
   ink(l+7,101,l+2,108,l+5,130,l+11,134,l+17,155,l+94,416)
  }
 }
 function thumb(R,tip,palmY,lift){
  const h=palmY-tip
  // Relax the pinch on a thin stone. Keep the heel of the thumb fixed.
  transform=(x,y)=>[R+x+lift*max(0,1-max(0,y-12)/(h+15)),tip+y]
  // Closing edge of the pad, interphalangeal joint and thenar mound.
  const inner=[-5,-9,[-14,-9,-15,-2],[-17,7,-8,14],0,21,[6,25,4,h+11],[-7,h+20,-8,h+34]]
  const outer=[-5,-9,[5,-10,15,1],23,9,[29,12,32,24],[40,h+16,37,h+35],[36,h+48,32,h+60]]
  fill(2,-16,0,-17,8,-13,14,-4,22,2,27,7,31,3,17,-12,-1)
  fill(5,...inner,[-7,h+51,12,h+61],23,h+64,32,h+60,[40,h+35,38,h+24],32,24,[29,12,23,9],15,1,[5,-10,-5,-9])
  fill(4,-14,6,-9,10,2,15,[10,21,10,h+4],1,h+21,[-6,h+38,12,h+55],21,h+61,12,h+61,[-9,h+52,-8,h+32],[-7,h+19,4,h+11],3,25,-9,14)
  fill(3,-11,11,2,18,[8,24,6,h+9],0,h+20,-6,h+28,-2,h+17,4,h+10,2,22)
  fill(6,-10,-6,[-1,-11,10,-2],18,5,25,12,[32,19,32,h+4],35,h+20,33,h+41,26,h+53,16,h+54,[0,h+47,1,h+31],8,h+13,11,h+4,10,25,7,18)
  fill(7,2,-6,10,-3,22,9,28,14,31,26,[27,h+1,32,h+17],32,h+34,26,h+43,20,h+45,14,h+43,12,h+37,16,h+21,18,h+8,16,21,13,12)
  fill(8,12,1,24,11,28,16,25,18,21,15,18,10)
  fill(8,25,h+4,30,h+12,30,h+28,25,h+34,22,h+25)
  line(4,1,-8,h+34,-7,h+42,[-3,h+54,12,h+60])
  line(7,1,3,h+37,7,h+47,14,h+52)
  fill(6,14,h+26,16,h+18,20,h+13,24,h+18,19,h+28,22,h+39,15,h+36)
  line(8,1,24,h+4,23,h+10,24,h+15)
  line(6,1,21,h+32,24,h+37,27,h+37)
  line(4,1,4,h+42,9,h+49,14,h+50)
  line(3,1,7,25,11,22,18,20)
  line(4,1,10,27,14,24,22,22)
  line(8,1,17,23,22,22,25,22)
  line(4,1,26,18,28,20)
  // Nail plate, pale free edge and a short crescent at the cuticle.
  fill(3,-10,-4,-7,-7,2,-6,11,0,15,8,13,13,9,15,3,14,-6,6)
  fill(12,-9,-4,-6,-6,2,-5,10,1,13,8,12,12,8,13,3,12,-5,5)
  fill(13,-8,-4,-4,-6,3,-4,10,2,11,6,7,8,3,7,-3,3)
  fill(14,-9,-4,-6,-6,1,-5,-2,-3,-5,3)
  line(15,1,-7,-5,-4,-5,-6,-2)
  line(14,1,0,-3,4,-2,8,2)
  fill(13,7,12,11,7,12,9,10,12)
  line(11,1,-10,4,-6,8,-2,10)
  ink(...outer);ink(-5,-9,[-14,-9,-15,-2],[-17,7,-8,14],0,21,[6,25,4,h+11])
  line(2,1,4,h+11,[-7,h+20,-8,h+34])
 }
 // A small repeat of clustered, hand-stable grain. Its coordinates stay
 // attached to the wrist and thumb rather than following the mineral.
 const grain=new Int8Array(128*128)
 const random=(u,v)=>{
  let i=Math.imul(u,981151)+Math.imul(v,3241619)
  i=Math.imul(i^(i>>>13),290709923)
  return ((i^(i>>>16))&255)/255-.5
 }
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  grain[y*128+x]=round(13*random(x,y)+11*random(x>>1,y>>1)+7*random(x>>2,y>>2)+6*random(x>>3,y>>3))
 }
 function finish(canvas,ox,oy,light){
  const {pix,rgba,w,h}=canvas,scale=light==='Night'?.67:1
  for(let y=0,k=0;y<h;y++){
   const row=((y-oy)&127)*128
   for(let x=0;x<w;x++,k++){
    if(!pix[k])continue
    const n=grain[row+((x-ox)&127)]*scale,i=k*4
    rgba[i]+=n;rgba[i+1]+=n*.83;rgba[i+2]+=n*.65
   }
  }
 }
 // Trace the lower rim of the actual mesh onto the hand, then place
 // a second, smaller shadow underneath the thumb on the rock itself.
 function contact(pixels){
  const width=Math.sqrt(pixels.length/4),half=width/2
  const skin=back.rgba,over=front.rgba
  for(let x=-half;x<half;x++){
   let y=half-1
   while(y>=-half&&!pixels[((y+half)*width+x+half)*4+3])y--
   if(y===-half-1)continue
   for(let n=1;n<=12;n++){
    const tx=x,ty=y+n
    const i=((ty-back.y)*back.w+tx-back.x)*4
    if(!skin[i+3])continue
    const f=.36*(1-n/13)
    skin[i]*=1-.74*f;skin[i+1]*=1-f;skin[i+2]*=1-.76*f
   }
  }
  for(let y=-42;y<=36;y++)for(let x=3;x<half;x++){
   const i=((y-front.y)*front.w+x-front.x)*4
   if(over[i+3]||!pixels[((y+half)*width+x+half)*4+3])continue
   const a=over[i+3-8*front.w+4]===255?104:over[i+3-16*front.w+8]===255?63:over[i+3-24*front.w+12]===255?26:0
   if(a){over[i]=36;over[i+1]=13;over[i+2]=24;over[i+3]=a}
  }
 }
 function draw(g,{left,right,top,bottom,tilt=0,roll=0,light='Day',jacket=false,pixels},paintStone){
  const L=round(left),R=round(right),T=round(top),B=round(bottom)
  const rock=round(sin(roll)*1.8+sin(tilt)*1.4),turn=round(cos(tilt)*2)
  const key=[L,R,T,B,rock,turn,light,jacket,pixels&&tilt,pixels&&roll].join(',')
  if(key!==last||pixels!==lastPixels){
   pal=palettes[light]||palettes.Day
   tile=back;tile.pix.fill(0)
   const pad=round(.58*B+9),edge=max(0,min(1,(32+T)/28))
   const mid=round((L+R)*.23-10),spread=(R-L)/2
   digit(mid-42-.35*(spread-36),T*.27-4*edge+2,-16,pad+40,20,18,0)
   digit(mid-26-.07*(spread-38),T*.74-7-7*edge,-16,pad+24,24,14,1)
   digit(mid+rock,T-12-9*edge,6,pad+11,27,13,2)
   digit(mid+31+rock,T-7-15*edge+turn,31,pad+6,28,12,3)
   palm(R,pad,jacket)
   tile=front;tile.pix.fill(0)
   thumb(R,round(T*.27-1+turn),pad,round(3*edge+max(0,53-spread)*.16))
   finish(back,0,pad,light);finish(front,R,pad,light)
   if(pixels)contact(pixels)
   back.commit();front.commit();last=key;lastPixels=pixels
  }
  g.save();g.imageSmoothingEnabled=false;back.paint(g);g.restore()
  paintStone()
  g.save();g.imageSmoothingEnabled=false;front.paint(g);g.restore()
 }
 return {draw}
})()
