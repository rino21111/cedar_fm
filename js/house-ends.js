/* The timber ends of the kitchen, music room and bedroom. Each side has a
   lantern post, a sloping rail over the doorway and boards above it. The
   right side is the left one mirrored. Only the footings differ by room. */
window.HouseEnds=(()=>{
 'use strict'
 const {round,sin,abs}=Math
 const noise=i=>abs(sin(i*121.723+68.11)*25712.597)%1
 // Ink, shadow, dark boards, wood, lit wood, edge and rim. By day, then night.
 const palettes={
  kitchen:[['#311921','#66291c','#6f3324','#a64a21','#be5826','#e77c30','#ffb559'],['#1c1121','#40181b','#3f1c1c','#6f2a1a','#84351d','#c4531f','#fc8b36']],
  music:[['#2b1720','#5a2a1c','#4f281e','#904523','#a75426','#cb7137','#f2a452'],['#1e1420','#3a1b1c','#35191d','#5f2a20','#743822','#a34d25','#dc7a36']],
  bed:[['#211322','#5a281f','#4e2822','#8f4627','#a5522a','#cb692b','#ffb951'],['#130f20','#401b1a','#331a1a','#642a18','#793316','#b64c17','#f89b32']]
 }
 // Height of the jamb's foot, then the fall of the skirting and the sill.
 const footing={kitchen:[386,1.53,1.8],music:[382,1.53,1.8],bed:[381,1.72,1.9]}
 function side(g,night,right,room){
  const c=(day,dusk)=>night?dusk:day,music=room==='music',bed=room==='bed'
  const [ink,shade,dark,wood,copper,light,gold]=palettes[room][+night]
  function r(x,y,w,h,col){
   g.fillStyle=col;g.fillRect(right?1284-x-w:x,y,w,h)
  }
  const [foot,run,depth]=right?footing[room]:[392,1.57,1.6]
  const ground=x=>round(foot-1-run*(x-63)),sill=x=>round(foot+1+depth*(44-x))
  // Edges of the sloping rail, measured at each column.
  const brow=x=>round(121+(60-x)*.65),arch=x=>round(143+(56-x)*.82),ledge=x=>round(70+(60-x)*.15)
  // Dark boards, a beam end and the short planks over it.
  r(0,0,61,9,dark);r(0,8,61,2,ink)
  r(0,10,59,22,wood);r(0,10,59,1,light);r(0,11,59,5,copper);r(0,29,59,1,gold);r(0,30,59,2,shade)
  for(const [x,y,w] of [[5,19,17],[28,23,20],[36,15,13],[11,26,9]])r(x,y,w,1,'#51192373')
  r(0,32,61,2,ink);r(0,34,61,45,dark)
  for(const x of [-1,10,20,38,48]){r(x,34,1,45,ink);r(x+1,34,1,45,room==='kitchen'?c('#96472b','#5c2a20'):wood)}
  r(0,34,61,5,'#180d1c65');r(59,10,3,62,ink)
  // The bedroom's other wall has no doorway below these boards.
  if(bed&&!right){
   for(let x=0;x<61;x++)r(x,ledge(x)-2,1,2,ink)
   // The bed hides the foot of this post.
   r(61,0,3,374,ink)
   g.save();g.clip(new Path2D('M63 0H91V304H88L81 323L76 349L63 374Z'))
   post();glow();g.restore()
   lantern(g,night,right,ink,shade)
   return
  }
  // Wall boards between the ledge and the rail, then the rail itself.
  for(let x=0;x<61;x++){
   const top=ledge(x),eave=brow(x),low=x<9?sill(x):x<57?arch(x):foot
   r(x,top-2,1,2,ink);r(x,top,1,1,light)
   r(x,top+1,1,eave-top-1,wood)
   const sun=round(88+(60-x)*.55)
   if(!night)r(x,sun,1,eave-sun,'#f0822d59')
   if([12,27,43].includes(x))r(x,top+1,1,eave-top-1,'#36112280')
   if([13,28,44].includes(x))r(x,top+1,1,eave-top-1,'#ffb35540')
   r(x,eave,1,3,ink);r(x,eave+3,1,1,shade)
   r(x,eave+4,1,low-eave-4,copper);r(x,eave+4,1,1,gold);r(x,eave+5,1,1,light)
   if(x<57)r(x,x<9?low-2:low-3,1,x<9?2:3,x<9?ink:shade)
   if(x>8&&x<57)r(x,low,1,2,ink)
  }
  for(let i=0;i<16;i++){
   const x=round(noise(i)*56),y=ledge(x)+4+round(noise(i+40)*20)
   r(x,y,1,6+round(noise(i+9)*13),i%2?'#5016294e':'#ffca6633')
  }
  // The bay by the desk has a real door of its own in this opening.
  if(!(music&&right))hall()
  // The near jamb at the edge of the room, and the thick one beside the post.
  r(9,arch(9),3,sill(10)+7-arch(9),ink)
  r(0,arch(9)+4,1,sill(0)-arch(9)-5,light);r(7,arch(9)+2,2,sill(8)-arch(9)-3,wood)
  for(let x=42;x<61;x++){
   const y=x<57?arch(x)+2:brow(x)+6
   r(x,y,1,foot-y,x<45?ink:x<57?dark:x<58?light:x<60?gold:light)
   if(x>44&&x<57)r(x,y,1,Math.max(0,164-y),'#1b112266')
  }
  for(const [x,y,h] of [[47,190,40],[51,260,56],[49,335,34],[54,205,30],[53,350,28]])r(x,y,1,h,room==='kitchen'?c('#8b4430','#552622'):shade)
  r(42,foot,20,2,ink)
  post();glow()
  for(let x=0;x<61;x++){r(x,brow(x),1,3,ink);r(x,ledge(x)-2,1,2,ink)}
  lantern(g,night,right,ink,shade)
  // The passage beyond the doorway: a window on the pines, boards and a long
  // woven runner. Everything lies along the slope of the threshold.
  function hall(){
   const edge=x=>round(foot+1.7*(42-x)),wall=309,rug=331
   g.save();g.beginPath()
   for(let x=9;x<43;x++){const y=arch(x),h=edge(x)-y;g.rect(right?1283-x:x,y,1,h)}
   g.clip()
   r(9,140,34,wall-140,'#5b2c20')
   for(const x of [30,38]){r(x,140,1,wall-140,'#2f1519');r(x+1,140,1,wall-140,'#7c412a')}
   for(let i=0;i<9;i++)r(28+round(noise(i+5)*13),170+round(noise(i+25)*110),1,8+round(noise(i+45)*16),i%2?'#451f1a':'#70392a')
   // Sky first, then three depths of forest, each a hedge of small crowns.
   r(9,140,17,92,'#8fd0dd')
   for(const [top,tone,lit,step] of [[166,'#4d9a8d','#6db59a',5],[180,'#2b7258','#4b9a55',6],[197,'#1c4a41','#7fae3c',7]])for(let k=-1;k<4;k++){
    const mid=10+k*step+round(noise(k+top)*3),peak=top+round(noise(k*3+top)*13)
    for(let y=peak;y<232;y++){
     const d=y-peak,w=Math.min(step,1+Math.floor(d/4)+(d%5<2?0:1))
     // Nothing grows past the frame, onto the wall.
     const from=mid-w,to=Math.min(26,mid+w+1)
     if(to<=from)continue
     r(from,y,to-from,1,tone)
     if(d%5===3)r(from,y,Math.min(to-from,Math.max(1,w)),1,lit)
    }
   }
   r(16,140,2,92,'#3a1b1b');r(18,140,1,92,'#a65a30')
   r(9,192,17,2,'#3a1b1b');r(9,194,17,1,'#a65a30')
   r(25,140,4,95,'#311921');r(26,140,2,92,'#a65a30');r(26,140,1,92,'#d98a48')
   r(9,231,21,6,'#311921');r(9,232,20,3,'#b5683a');r(9,232,20,1,'#e7a45c')
   r(9,298,34,11,'#311921');r(9,299,34,8,'#7c412a');r(9,299,34,1,'#b5683a')
   // Boards narrow toward the wall. The runner has two borders.
   for(let y=wall,j=0,next=wall;y<460;y++){
    if(y===next){j++;next+=4+j*2;r(9,y,34,1,'#4e241e')}
    else r(9,y,34,1,['#a35a33','#96502e','#ad623a'][j%3])
    if(y<rug)continue
    for(let x=9;x<43;x++){
     const v=edge(x)-y,far=y-rug,k=Math.min(v-5,far)
     if(v<5)continue
     const across=abs((v+400)%26-13),along=abs((y*1.3+400)%22-11),d=across+along
     r(x,y,1,1,k<1?'#4b1a20':k<4?'#f0d3a0':k<5?'#7d2222':k<8?((x+y)%4<2?'#d98a3c':'#7d2222'):k<9?'#f0d3a0':
      d<4?'#f0d3a0':d<7?'#2f4d63':d<9?'#e0a04c':'#ab3526')
    }
   }
   if(!right)fern()
   if(night){
    g.globalCompositeOperation='multiply';g.fillStyle='#6c6da6';g.fillRect(right?1240:0,130,44,340)
    g.globalCompositeOperation='source-over'
   }
   if(bed)table()
   g.restore()
   for(let x=9;x<43;x++){r(x,edge(x),1,1,ink);r(x,edge(x)+1,1,1,light);r(x,edge(x)+2,1,2,shade)}
  }
  // A potted fig on the hall floor, half behind the jamb.
  function fern(){
   r(20,308,22,3,'#2a141866')
   r(21,270,24,8,'#311921');r(22,271,23,5,'#c8703a');r(22,271,23,1,'#f0a860')
   for(let y=278;y<309;y++){const i=round((y-278)/9);r(23+i,y,22,1,'#311921');if(y<308){r(24+i,y,20,1,'#9c4c2b');r(25+i,y,3,1,'#c8703a')}}
   for(const [x,y,u,v] of [[35,270,33,228],[34,270,24,244],[36,270,43,240]])for(let i=0;i<20;i++)r(round(x+(u-x)*i/20),round(y+(v-y)*i/20),1,3,'#4b4a22')
   for(const [x,y,w,lean] of [[33,226,6,1],[26,238,8,-1],[37,236,8,1],[21,250,8,-1],[31,247,9,-1],[41,250,8,1],[24,262,8,-1],[35,260,9,1]]){
    for(let i=-w;i<=w;i++){
     const h=round((1-(i/w)**2)*w*.5),m=y+round(i*lean*.35)
     r(x+i,m-h-1,1,h*2+3,'#1d2a22')
     if(abs(i)<w){r(x+i,m-h,1,h*2+1,'#3f6b34');r(x+i,m-h,1,h+1,'#86a83c');if(abs(i)<w-2)r(x+i,m,1,1,'#c6cf63')}
    }
   }
  }
  // The hall table by the bedroom, with its little shaded lamp.
  function table(){
   const lamp=night?'#ffb23e':'#f59a35',pale=night?'#ffe08a':'#ffcf75'
   r(9,272,33,3,ink);r(9,273,32,5,wood);r(9,273,32,1,gold);r(9,278,32,2,ink)
   r(9,280,31,16,dark);r(9,280,31,1,shade);r(20,287,5,2,gold);r(37,280,3,29,ink);r(38,280,1,28,wood)
   for(let y=0;y<14;y++){const w=round(3+(y/13)**.7*7);r(19-w,257+y,w*2,1,ink);if(y&&y<13){r(20-w,257+y,w*2-2,1,lamp);r(18-round(w*.5),257+y,round(w*.7),1,pale)}}
   r(18,270,3,2,ink)
  }
  // Lantern post. Its skirting runs back along the floor to the far wall.
  function post(){
   for(let x=61;x<(music?91:102);x++){
    const y=x<89?0:bed?311:328,end=ground(x)
    if(end<=y)continue
    r(x,y,1,end-y,x<64||x>=89&&x<91?ink:x<65?light:x<66?copper:x>85?wood:copper)
    if(x>63){
     r(x,end-1,1,2,ink)
     if(end-22>y&&x<89){r(x,end-23,1,2,light);r(x,end-24,1,1,shade)}
    }
   }
   r(89,9,2,319,ink)
   for(let i=0;i<34;i++){
    const x=66+round(noise(i+3)*20),y=round(noise(i+61)*300)
    r(x,y,1,Math.min(10+round(noise(i+17)*34),ground(x)-26-y),i%3?'#5016293d':'#ffca6638')
   }
  }
  // Warm light from the lantern on the wood around it.
  function glow(){
   const u=right?1208:76,wide=g.createRadialGradient(u,103,8,u,103,night?125:88)
   wide.addColorStop(0,c('#ffa02fb8','#ff9a12e0'));wide.addColorStop(.35,c('#ff8a1c50','#ff780f94'));wide.addColorStop(1,'#ff700000')
   g.fillStyle=wide
   g.save();g.beginPath()
   for(let x=0;x<89;x++){
    const y=x<61?ledge(x):0,h=(x<61?arch(x):ground(x))-y
    if(x<61||x>63)g.rect(right?1283-x:x,y,1,h)
   }
   g.clip();g.fillRect(right?1080:0,0,204,330)
   const near=g.createRadialGradient(u,103,6,u,103,night?58:36)
   near.addColorStop(0,c('#ffc24a90','#ffcb3cf0'));near.addColorStop(.5,c('#ffb03a38','#ffa62478'));near.addColorStop(1,'#ff980000')
   g.fillStyle=near;g.fillRect(right?1080:0,0,204,330);g.restore()
  }
 }
 // Brass lantern with frosted glass.
 function lantern(g,night,right,ink,shade){
  const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(right?1284-x-w:x,y,w,h)}
  const brass=night?'#b9601f':'#d9822b',pale=night?'#ffb34d':'#ffd27a',cream=night?'#ffe3a0':'#fff2bf'
  r(72,77,8,3,ink);r(73,78,6,2,brass)
  r(68,80,16,7,ink);r(69,81,14,5,brass);r(70,82,12,1,cream);r(69,85,14,1,shade)
  r(66,86,20,34,ink);r(67,87,18,32,brass);r(69,88,14,30,ink)
  r(70,89,12,28,'#ffdc7c');r(72,91,8,24,'#fff3c4');r(72,91,8,3,'#ffe59b');r(67,88,1,30,pale)
  r(69,102,14,1,brass)
  r(67,119,18,5,ink);r(68,120,16,3,brass);r(69,120,12,1,cream)
  r(71,124,10,3,ink);r(72,124,8,2,brass);r(74,127,4,2,ink)
 }
 function paint(g,night,room='kitchen'){
  if(room!=='bed'){
   // Rafters disappear into the dark over the main beam.
   const roof={kitchen:['#6f3324','#3f1c1c'],music:['#3a2226','#1e1420']}[room]
   g.fillStyle=roof[+night];g.fillRect(91,0,1102,8)
   g.fillStyle=palettes[room][+night][0];g.fillRect(91,8,1102,1)
  }
  side(g,night,false,room);side(g,night,true,room)
 }
 return {paint}
})()
