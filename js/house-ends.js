/* The timber ends of the kitchen and the music room. Each side has a lantern post, a sloping
   rail over the doorway and boards above it. The right side is the left one
   mirrored, except that its doorway stands a little shallower on the floor. */
window.HouseEnds=(()=>{
 'use strict'
 const {round,sin,abs}=Math
 const noise=i=>abs(sin(i*121.723+68.11)*25712.597)%1
 function side(g,night,right,music){
  const c=(day,dusk)=>night?dusk:day
  // Music has browner cedar under the same lanterns.
  const [ink,shade,dark,wood,copper,light,gold]=music?
   c(['#2b1720','#5a2a1c','#4f281e','#904523','#a75426','#cb7137','#f2a452'],['#1e1420','#3a1b1c','#35191d','#5f2a20','#743822','#a34d25','#dc7a36']):
   c(['#311921','#66291c','#6f3324','#a64a21','#be5826','#e77c30','#ffb559'],['#1c1121','#40181b','#3f1c1c','#6f2a1a','#84351d','#c4531f','#fc8b36'])
  const cream=c('#fff2bf','#ffe3a0')
  function r(x,y,w,h,col){
   g.fillStyle=col;g.fillRect(right?1284-x-w:x,y,w,h)
  }
  const foot=right?music?382:386:392,run=right?1.53:1.57,depth=right?1.8:1.6
  const ground=x=>round(foot-1-run*(x-63)),sill=x=>round(foot+1+depth*(44-x))
  // Edges of the sloping rail, measured at each column.
  const brow=x=>round(121+(60-x)*.65),arch=x=>round(143+(56-x)*.82),ledge=x=>round(70+(60-x)*.15)
  // Dark boards, a beam end and the short planks over it.
  r(0,0,61,9,dark);r(0,8,61,2,ink)
  r(0,10,59,22,wood);r(0,10,59,1,light);r(0,11,59,5,copper);r(0,29,59,1,gold);r(0,30,59,2,shade)
  for(const [x,y,w] of [[5,19,17],[28,23,20],[36,15,13],[11,26,9]])r(x,y,w,1,'#51192373')
  r(0,32,61,2,ink);r(0,34,61,45,dark)
  for(const x of [-1,10,20,38,48]){r(x,34,1,45,ink);r(x+1,34,1,45,music?wood:c('#96472b','#5c2a20'))}
  r(0,34,61,5,'#180d1c65');r(59,10,3,62,ink)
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
  // The near jamb at the edge of the room, and the thick one beside the post.
  r(9,arch(9),3,sill(10)+7-arch(9),ink)
  r(0,arch(9)+4,1,sill(0)-arch(9)-5,light);r(7,arch(9)+2,2,sill(8)-arch(9)-3,wood)
  for(let x=42;x<61;x++){
   const y=x<57?arch(x)+2:brow(x)+6
   r(x,y,1,foot-y,x<45?ink:x<57?dark:x<58?light:x<60?gold:light)
   if(x>44&&x<57)r(x,y,1,Math.max(0,164-y),'#1b112266')
  }
  for(const [x,y,h] of [[47,190,40],[51,260,56],[49,335,34],[54,205,30],[53,350,28]])r(x,y,1,h,music?shade:c('#8b4430','#552622'))
  r(42,foot,20,2,ink)
  // Lantern post. Its skirting runs back along the floor to the far wall.
  for(let x=61;x<(music?91:102);x++){
   const y=x<89?0:328,end=ground(x)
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
  // Warm light from the lantern on the wood around it.
  const u=right?1208:76,glow=g.createRadialGradient(u,103,8,u,103,night?125:88)
  glow.addColorStop(0,c('#ffa02fb8','#ff9a12e0'));glow.addColorStop(.35,c('#ff8a1c50','#ff780f94'));glow.addColorStop(1,'#ff700000')
  g.fillStyle=glow
  g.save();g.beginPath()
  for(let x=0;x<89;x++){
   const y=x<61?ledge(x):0,h=(x<61?arch(x):ground(x))-y
   if(x<61||x>63)g.rect(right?1283-x:x,y,1,h)
  }
  g.clip();g.fillRect(right?1080:0,0,204,330)
  const near=g.createRadialGradient(u,103,6,u,103,night?58:36)
  near.addColorStop(0,c('#ffc24a90','#ffcb3cf0'));near.addColorStop(.5,c('#ffb03a38','#ffa62478'));near.addColorStop(1,'#ff980000')
  g.fillStyle=near;g.fillRect(right?1080:0,0,204,330);g.restore()
  for(let x=0;x<61;x++){r(x,brow(x),1,3,ink);r(x,ledge(x)-2,1,2,ink)}
  // Brass lantern with frosted glass.
  const brass=c('#d9822b','#b9601f'),pale=c('#ffd27a','#ffb34d')
  r(72,77,8,3,ink);r(73,78,6,2,brass)
  r(68,80,16,7,ink);r(69,81,14,5,brass);r(70,82,12,1,cream);r(69,85,14,1,shade)
  r(66,86,20,34,ink);r(67,87,18,32,brass);r(69,88,14,30,ink)
  r(70,89,12,28,'#ffdc7c');r(72,91,8,24,'#fff3c4');r(72,91,8,3,'#ffe59b');r(67,88,1,30,pale)
  r(69,102,14,1,brass)
  r(67,119,18,5,ink);r(68,120,16,3,brass);r(69,120,12,1,cream)
  r(71,124,10,3,ink);r(72,124,8,2,brass);r(74,127,4,2,ink)
 }
 function paint(g,night,music=false){
  // Rafters disappear into the dark over the main beam.
  g.fillStyle=music?night?'#1e1420':'#3a2226':night?'#3f1c1c':'#6f3324';g.fillRect(91,0,1102,8)
  g.fillStyle=night?'#1c1121':'#311921';g.fillRect(91,8,1102,1)
  side(g,night,false,music);side(g,night,true,music)
 }
 return {paint}
})()
