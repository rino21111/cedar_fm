/* Cedar siding on the driveway side of the house. The studio door and
   lantern follow the outdoor renderer's fixed openings on a 1280px plate. */
window.YardCabin=(()=>{
 'use strict'
 const {round,min,max,sin}=Math
 const ink='#221427',bark='#55242a',umber='#79332a',cedar='#ac4a27'
 const copper='#d9692c',amber='#f89c40',glint='#ffda87'

 // Angled openings in the canopy. A coarse silhouette carries the pools
 // of light and a second, finer cut breaks them up into sprays of needles.
 const gaps=[
  [15,252,46,57],[4,337,26,33],[83,314,19,26],
  [255,276,22,43],[307,231,30,34],[377,194,33,24],[429,191,46,47],
  [475,238,35,36],[507,307,27,43],[564,201,29,45],[628,203,41,55],
  [691,161,34,47],[751,192,61,50],[852,193,32,39]
 ]
 let canopy
 function sunlight(){
  if(canopy)return canopy
  canopy=document.createElement('canvas')
  canopy.width=889;canopy.height=193
  const g=canopy.getContext('2d'),{noise}=SceneRaster.pens(g)
  const patch=SceneRaster.dapple(noise)
  // Build one matte. Neighbouring sunbeams meet without double lighting.
  const light=new Float32Array(889*193)
  for(const [x,y,w,h] of gaps)for(let j=max(0,y-h-166);j<min(193,y+h-166);j++){
   const dy=j+166-y,u=round(x+.98*dy)
   for(let i=max(0,u-w);i<min(889,u+w);i++){
    const k=j*889+i
    light[k]=max(light[k],1-((i-u)/w)**2-(dy/h)**2)
   }
  }
  const steps=['#fe631319','#fc661038','#ff76136d','#ff8c1fa0','#ffcc49c4']
  for(let y=0;y<193;y++)for(let x=0;x<889;x++){
   const amount=light[889*y+x]
   if(!amount)continue
   const dx=x-y*.84
   const d=amount*.83+patch(dx/18,y/15)*1.13+patch(dx/7,y/8)*.81+patch(dx/3,y/4)*.32
   if(d<.16)continue
   g.fillStyle=steps[d<.36?0:d<.52?1:d<.71?2:d<.96?3:4];g.fillRect(x,y,1,1)
  }
  return canopy
 }
 function wall(g,pen,shaded){
  const {box,dot,line,noise}=pen
  box(0,139,889,250,ink)
  // Poured footing with weather stains, vents and a narrow sill flashing.
  box(0,361,886,27,'#79635f')
  for(let i=0;i<86;i++){
   const x=round(noise(i)*880)
   box(x,363,1+i%7,round(5+noise(x)*19),i%2?'#42304332':'#b1846c31')
   dot(x,382+i%5,'#38233666',2+i%8)
  }
  box(0,360,887,5,'#452630bc');box(0,365,887,3,'#4d31384a')
  for(const x of [237,485]){
   box(x,370,25,10,'#a98a71');box(x+1,371,23,8,'#342334')
   for(let j=0;j<3;j++)dot(x+2,372+j*2,'#745e58',21)
  }
  g.save();g.beginPath();g.rect(0,139,880,221);g.clip()
  const shades=['#933b26','#8c3925','#a34628','#8a3829','#993e27','#a74a28']
  for(let j=0;j<15;j++){
   const y=139+j*15
   for(let x=-round(noise(j)*115);x<881;){
    const n=x+j*57,w=round(186+noise(n)*178)
    box(x,y,w-1,14,shades[Math.abs(n)%shades.length])
    box(x,y,w-1,2,'#45192b69');dot(x,y+12,'#f17c327e',w-1);dot(x,y+13,bark,w-1)
    box(x+1,y+2,1,10,'#ea81474a')
    for(const a of [x+4,x+w-6]){
     box(a,y+6,2,2,'#341621a8');dot(a,y+8,'#f7b3597d',2)
    }
    for(let k=0;k<10;k++){
     const a=x+13+round(noise(n+k)*(w-57)),b=y+3+round(noise(n-k)*8)
     dot(a,b,k%3?'#46122c39':'#ffb05241',round(9+noise(a)*34))
    }
    if(j%2){
     const a=x+round(w*.48),b=y+7
     line(a-21,b-1,a-2,b-3,'#673026');line(a-4,b+2,a+15,b+1,'#5a2525')
     box(a-5,b-1,8,2,'#5f2526');dot(a-2,b-2,'#d669357f',6)
    }
    x+=w
   }
  }
  box(0,139,880,18,'#180f23aa');box(0,157,880,9,'#25122c94')
  box(0,166,880,40,'#3416324a')
  box(0,206,880,20,'#35192c26')
  // Sunlit grain still shows through each shaft of light.
  if(!shaded){
   g.globalCompositeOperation='screen'
   g.drawImage(sunlight(),0,166)
  }
  g.restore()
  box(880,151,8,209,bark);box(882,155,5,202,cedar)
  box(887,177,1,181,copper)
  // The overlapping lip of each board cuts a sharp line through the light.
  for(let y=153;y<359;y+=15)dot(0,y,'#2914238f',880)
 }
 function eaves(g,pen,shaded){
  const {box,dot,line,noise}=pen
  g.save()
  g.clip(new Path2D('M0 76H999V105L888 183V141H0Z'))
  box(0,105,999,79,ink)
  // The soffit planks meet one vanishing point below the wall.
  for(let i=0;i<22;i++){
   const x=46*i
   for(let j=0;j<76;j++){
    const u=round(x+(488-x)*j*.00288)
    box(u+1,106+j,round(46*(1-j*.00288))-1,1,i%3?'#50252a':'#44212a')
   }
   line(x+4,107,x+4+(488-x)*.16,163,'#27152a')
   line(x+16,109,x+16+(488-x)*.12,151,'#d76f2b38')
  }
  box(0,126,888,16,'#120f2378');dot(0,139,ink,888)
  line(886,174,997,101,ink,3);line(886,178,997,105,umber,2)
  // A folded zinc drip edge and standing seams, above the exposed tails.
  box(0,76,999,32,ink);box(0,77,998,28,'#444055')
  dot(0,77,'#b49a88',998);box(0,79,998,8,'#5e5661')
  box(0,88,999,3,'#261e36');dot(0,91,'#a57b62',998)
  box(0,101,999,4,'#32283c')
  for(let i=0;i<27;i++)dot(i*37,81+i%5,'#c1825e3d',15+i*2%38)
  for(const x of [39,194,351,505,659,811,967]){
   box(x,76,4,29,'#271d31');box(x+1,77,2,25,'#75616a')
   dot(x,77,'#ffe3aa',4);dot(x+2,93,'#d7a786')
  }
  // The same canopy catches the front lip of the metal roof.
  if(!shaded){
   g.globalCompositeOperation='screen'
   g.globalAlpha=.78
   g.drawImage(sunlight(),0,7,889,36,0,77,998,28)
  }
  g.restore()
  for(const [x,d] of [[3,39],[281,25],[469,10],[657,-10],[854,-32]]){
   for(let j=0;j<54;j++){
    const u=x+round(d*j/54)
    box(u,108+j,20,1,ink)
    if(j<52){
     box(u+1,108+j,16,1,j<42?'#6c2e26':'#4d2023')
     box(u+1,108+j,d>0?5:12,1,j<42?'#4b2325':'#361822')
    }
   }
   line(x+1,115,x+d+3,159,'#c05b2e')
   line(x+11,125,x+d+8,157,'#39192b')
   box(x,108,19,19,ink);box(x+1,110,16,16,cedar)
   box(x+2,111,13,13,'#8b3827');dot(x+1,124,copper,15)
   box(x+4,112,1,8,'#d57239');box(x+8,115,2,3,bark);dot(x+8,118,copper,2)
  }
 }
 function door(g,pen){
  const {box,dot,line,oval}=pen
  box(120,150,112,228,'#200e2570');box(123,151,104,225,ink)
  box(120,150,108,5,ink);dot(121,151,'#995133',106)
  box(124,153,101,221,cedar);box(127,156,95,217,bark)
  dot(125,153,amber,99);box(125,155,2,217,copper);box(223,157,1,214,copper)
  line(123,152,130,159,umber);line(225,152,219,159,bark)
  // The opening rotates in Woods.eastDoor. Keep both jambs fixed and
  // leave the clear pane exactly over its animated view of the studio.
  box(130,159,88,210,ink);box(132,161,84,206,'#9e4224')
  box(133,162,2,204,copper);box(208,162,7,204,umber)
  box(143,170,65,173,bark);box(145,171,62,171,ink)
  box(147,173,58,167,'#243346')
  for(let i=0;i<4;i++)line(148+i*12,217,155+i*12,194,'#3c5260',2)
  dot(145,342,amber,62);box(205,173,1,167,copper)
  for(const x of [149,202]){
   dot(x,164,bark,2);dot(x,165,copper,2)
  }
  dot(163,166,'#622926',25)
  box(211,179,1,66,'#461d296b');box(134,285,1,44,amber)
  box(144,348,62,15,bark);box(145,349,60,13,cedar)
  dot(146,350,copper,58);dot(154,357,umber,32);dot(166,359,'#db7532',27)
  for(const y of [176,258,335]){
   box(215,y,4,15,ink);box(216,y+1,2,12,'#997460');box(216,y+2,1,10,glint)
  }
  box(134,257,9,30,ink);box(135,258,7,27,'#d8bf8b');box(140,259,2,25,'#9d7962')
  oval(138,280,2,2,ink);box(137,280,2,4,ink)
  box(137,268,16,6,ink);box(138,269,14,3,'#a69987');dot(138,269,'#fff7d5',14)
  dot(137,260,umber,2)
  box(122,374,106,5,ink);box(124,374,102,3,'#826964');dot(125,374,'#cbc3ac',100)
  // Coir mat with a woven edge and diagonal ribs.
  for(let i=0;i<20;i++){
   const x=128-round(i*.64),y=381+i
   box(x-2,y,110,1,'#24162a66');dot(x,y,ink,105)
   if(i>0&&i<17){
    dot(x+1,y,umber,102)
    dot(x+3,y,i===2||i===15?glint:copper,98)
    if(i>2&&i<15)for(let u=x+6;u<x+99;u+=5){
     dot(u,y,amber,2);dot(u+2,y,'#954623')
    }
   }
  }
 }
 function porchLight(g,pen){
  const {box,dot,oval}=pen
  const glow=g.createRadialGradient(89,188,1,89,188,61)
  glow.addColorStop(0,'#ffed62de');glow.addColorStop(.38,'#ff9c19ad');glow.addColorStop(1,'#ff7e0000')
  box(28,127,122,122,glow)
  box(82,168,18,40,'#49202a8c')
  box(74,179,5,14,bark);box(74,181,3,10,amber);dot(74,180,glint,3)
  oval(89,168,6,4,ink);box(87,163,4,3,ink);dot(87,163,amber,3)
  dot(85,166,copper,6);dot(86,165,glint,3)
  box(81,168,16,36,ink);box(78,171,22,32,ink)
  box(80,174,18,26,copper);box(82,175,15,24,'#ffcd43')
  box(85,176,10,22,'#fff7b1');box(87,177,4,19,'#fffddb')
  for(const x of [82,95])box(x,173,1,28,umber)
  for(const y of [171,180,191,201])dot(77,y,ink,24)
  box(79,174,1,22,'#be7c35');box(97,174,1,22,'#ac5d29')
  dot(81,169,copper,16);dot(81,170,amber,8);dot(81,202,amber,13);box(84,204,11,1,ink)
  dot(78,172,amber,7);dot(80,173,glint,2);dot(79,200,copper,3)
  box(86,205,7,2,umber);dot(87,205,glint,4)
 }
 function firewood(g,pen){
  const {box,dot,oval,line}=pen
  oval(86,409,49,6,'#2413266e');oval(88,409,42,4,'#231522ac')
  // The bark lies behind the cut faces, which form a triangular stack.
  // Draw all the stems first so a lower log never clips the row above.
  const stack=[]
  for(let row=0;row<4;row++){
   for(let i=0;i<4-row;i++){
    const x=62+row*9+i*18+(i*7+row)%3-1,y=404-row*14+(i*5+row)%3-1
    stack.push([x,y,row+i])
    for(let j=18;j>0;j--){
     const u=x-j,v=y-round(j*.62)
     if(j===18)oval(u,v,9,8,ink)
     oval(u,v,8,7,i%2?bark:umber)
     dot(u-4,v-6,cedar,6)
    }
    line(x-21,y-16,x-4,y-6,copper)
    line(x-25,y-13,x-7,y-2,bark)
    line(x-24,y-11,x-8,y-1,'#4b2029')
    line(x-25,y-9,x-9,y+1,ink)
   }
  }
  for(const [x,y,n] of stack){
   oval(x,y,9,8,ink);oval(x,y,8,7,umber)
   for(let k=-6;k<=5;k++){
    const w=round(7.5-Math.abs(k-1)*(n%2?.42:.54))
    dot(x-w,y+k,k<-4?glint:n%2?'#e68c3e':'#fca44a',2*w+(k<n?1:0))
   }
   line(x-5,y+1,x-2,y-3,'#c4692c');dot(x-1,y-3,'#c4692c',4)
   line(x+2,y-3,x+5,y+1,'#c4692c')
   dot(x-1,y,'#cb7029',2)
   if(n%3===1)line(x+3,y+5,x,y,umber)
   else if(n%3)line(x-6,y-2,x-2,y,cedar)
   else line(x+6,y-3,x+3,y,umber)
  }
 }
 function paint(g,shaded){
  const pen=SceneRaster.pens(g)
  g.save()
  g.imageSmoothingEnabled=false
  wall(g,pen,shaded)
  eaves(g,pen,shaded)
  door(g,pen)
  porchLight(g,pen)
  firewood(g,pen)
  g.restore()
 }
 const clearWall=new Path2D('M0 166H120V359H0Z M231 166H880V228H550V262H270V359H231Z')
 function animate(g,s,t,night){
  if(night){
   // Preserve the cage in front of the outdoor renderer's glowing glass.
   g.save()
   const {dot,box}=SceneRaster.pens(g)
   for(const y of [180,191])dot(80,y,'#8a3517aa',18)
   box(83,175,1,24,'#8d451b');box(95,175,1,24,'#9c491c')
   dot(82,174,'#ffcf64',11);dot(84,200,'#ffaf36',12)
   g.restore()
   return
  }
  if(s.calm)return
  // The darkest needles move across the small pools of direct light,
  // clear of the moving door, bike, charging cable and roof rack.
  const day=min(1,(s.minute-325)/48,(1110-s.minute)/46)
  const strength=day*(1-s.rain)
  if(strength<=0)return
  g.save()
  g.clip(clearWall)
  g.globalAlpha=strength
  const {line,noise}=SceneRaster.pens(g)
  for(const [x,y] of gaps){
   if(y<175||y>249&&x>270)continue
   const gust=sin(t*1.34+x*.018)+.39*sin(t*2.19)
   for(let j=0;j<5;j++){
    const a=x+13-j*7,b=y-10+j*4+round(6*noise(x+j))
    const tip=a+round(4+noise(y-j)*6+gust*3)
    line(a,b,tip,b+6,'#43192947',2)
    if(j%2)line(a+2,b+4,tip+4,b+6,'#41172845')
    else line(a+2,b+1,tip-3,b+7,'#4117283d')
   }
  }
  g.restore()
 }
 return {paint,animate}
})()
