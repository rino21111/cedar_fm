/* Looking across the gorge from the flight deck. The panorama is painted
   straight onto the 4:3 pixel grid. Heights in the landscape are measured
   up from the foot of the forest, independently of the camera pitch. */
window.GlideSky=(()=>{
 'use strict'
 const {round,floor,min,max,sin,cos,abs,sqrt}=Math
 const width=2460,mid=width/2,H=408,treeTop=110
 function build(night,own=()=>{}){
  function layer(bottom,top=0){
   const c=document.createElement('canvas')
   own(c)
   c.width=width;c.height=bottom-top
   const g=c.getContext('2d')
   if(!g)throw new Error('No canvas for the valley sky')
   g.translate(mid,-top)
   return g
  }
  let seed=9173
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Keep the full pan but only allocate visible rows. The peaks move
  // with pitch, while the three wooded layers meet the lake at row 300.
  const sky=layer(H),clouds=layer(196),peaks=layer(336)
  const hills=layer(300,treeTop),bank=layer(300,treeTop),wood=layer(300,treeTop)
  const tint=(a,b)=>night?b:a
  function bar(g,x,y,w,h,c){
   g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function wash(g,y,z,...colors){
   const grad=g.createLinearGradient(0,y,0,z)
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
   return grad
  }
  const blue=night?['#030c2b','#102660','#345490','#886d88']:['#196ad0','#51aae9','#9edbff','#ffedd2']
  bar(sky,-mid,0,width,H,wash(sky,0,214,...blue))
  if(night){
   for(let i=0;i<515;i++){
    const x=floor((rand()-.5)*width),y=floor(165*rand())
    bar(sky,x,y,1,1,i%7?'#9ac9f57f':'#fbf2d7')
    if(i%31===0){
     bar(sky,x-1,y,3,1,'#a5d4f788')
     bar(sky,x,y-1,1,3,'#dbf4ffba')
    }
   }
   sky.save()
   sky.translate(-44,-23)
   const halo=sky.createRadialGradient(74,57,14,74,57,83)
   halo.addColorStop(0,'#85bdff6b');halo.addColorStop(1,'#7ec3ff00')
   bar(sky,-10,-27,168,168,halo)
   for(let i=-14;i<=14;i++){
    const d=round(sqrt(212-i*i))
    bar(sky,74-d,57+i,2*d,1,'#fff6d5')
    bar(sky,74-d,57+i,d*(.51+.16*sin(i*.4)),1,'#c0dcf5')
   }
   for(const [x,y,w] of [[67,48,4],[65,49,8],[66,51,5],[70,55,3],[78,63,5],[78,64,6],[72,61,2]])
    bar(sky,x,y,w,1,'#a1bdda85')
   sky.restore()
  }
  // A few long brush strokes of ice crystal cloud above the cumulus.
  const {puff}=RidgeArt(clouds,H,night)
  for(let i=0;i<40;i++){
   const x=round(58*i+rand()*88-1190),y=round(19+rand()*111)
   const d=round(12+rand()*57)
   bar(clouds,x,y,d,1,tint('#d6f3ff7d','#a4ccff24'))
   bar(clouds,x+d*.32,y-2,d*.41,2,tint('#eef7ff60','#bfdeff18'))
   bar(clouds,x+d+5,y,6,1,tint('#f8fdff77','#b7daff27'))
  }
  const cotton=[[-36,20,.67],[-15,9,.94],[22,13,.79],[0,0,1.14],[-6,15,.98],[31,23,.66],[-24,28,.59],[12,26,.7]]
  const anvil=[[-46,32,.46],[-34,22,.79],[-12,26,.53],[3,28,.61],[9,10,.81],[17,3,.93],[25,15,1.14],
   [39,23,.8],[52,32,.41],[61,34,.28],[15,25,.6]]
  const ribbon=[[-57,26,.53],[-41,29,.5],[-24,22,.79],[3,16,.88],[9,21,.57],[24,30,.5],[46,34,.21]]
  for(const [x,y,z] of [[-1130,29,2],[-913,49,1.25],[-725,11,2.5],[-514,83,.96],[-383,87,.84],
    [-343,53,1.13],[-204,10,2.23],[-68,75,.81],[25,101,.6],[204,21,1.62],[255,72,.97],
    [393,83,1.01],[563,40,1.48],[660,76,1.17],[850,63,1.37],[1021,31,1.77],[1149,53,1.25]]){
   for(const [dx,dy,size] of z<1.2?ribbon:x>0&&x<300||x< -500?anvil:cotton){
    puff(round(x+dx*z),round(y+dy*z),z*size*(.91+rand()*.16),x>345||x< -419?1:-1)
   }
   for(let i=0;i<11;i++){
    bar(clouds,x+z*(rand()*88-50),y+z*(34+rand()*11),z*(6+rand()*19),1+i%2,tint('#cee8ffad','#446ba87d'))
   }
  }
  for(let i=0;i<179;i++){
   // Loose drifts with sky between them. Even spacing looked like a string of beads.
   const h=.34+rand()*.55,drift=sin(i*.23)+sin(i*.61+1.3)
   if(drift<-.3)continue
   const x=i*14-mid+round(18*sin(i*7.1))
   puff(x,round(137+sin(i*.42)*8+cos(i*.19)*11-23*h),h*min(1.25,.72+.4*drift),-1)
  }
  // Successive jagged ridges. Break the upper edge into scree, then
  // let low haze soften the highest contrast toward the saddle.
  const jag=x=>1.8*sin(x*.13)+1.1*sin(x*.37)+.86*sin(x*.79)+.52*cos(x*2.8)
  function profile(points,x){
   for(let i=2;i<points.length;i+=2){
    if(x<=points[i])return points[i-1]+(points[i+1]-points[i-1])*(x-points[i-2])/(points[i]-points[i-2])
   }
   return points[points.length-1]
  }
  // Paint a peak in sections. The hanging snowfields follow the rock
  // below the crest. Gaps between them turn into long shadowed gullies.
  const terrain=peaks.createImageData(width,300)
  const pixels=new Uint32Array(terrain.data.buffer)
  function peak(x,alt,z,flip){
   const ridge=x<0?
    [-213,144,-177,90,-152,95,-111,66,-87,71,-74,62,-51,66,-28,29,-16,33,-4,25,0,25,15,18,34,17,47,5,60,9,71,16,78,28,87,38,114,45,130,43,147,64,176,72,196,84,214,119]:
    x>213?
    [-213,156,-175,117,-146,108,-106,82,-82,72,-67,62,-55,47,-44,40,-37,47,-31,45,-23,30,-11,32,0,17,22,24,38,39,57,47,66,45,77,32,88,41,103,47,118,67,132,64,149,83,170,88,187,93,214,138]:
    [-213,132,-175,121,-153,105,-142,93,-129,90,-118,79,-94,82,-80,69,-65,58,-58,43,-50,46,-37,34,-30,24,-24,27,-11,12,0,0,7,3,15,15,21,14,31,26,39,29,57,48,76,52,87,44,96,46,117,68,139,75,162,95,175,98,214,129]
   const rock=night?['#18305b','#20396a','#29467d','#38558b','#4b6495','#6d83ae','#9ab0d2']:
     ['#4276b6','#558acf','#6b9adb','#84b1e7','#a2c4ef','#d4e4fc','#fff4dd']
   const color=rock.map(hex=>{
    const n=parseInt(hex.slice(1),16)
    return 0xff000000|(n>>16)|(n&0xff00)|((n&255)<<16)
   })
   const bands=[-212,-149,-111,-92,-58,-30,0,21,45,71,90,123,148,189,212]
   const depth=[4,7,2,6,18,24,33,18,16,6,18,12,7,4]
   let n=0
   for(let i=-211;i<=211;i++){
    const X=x+i*flip,Y=300-alt
    const u=i/z
    if(abs(u)>211||X< -mid||X>=mid)continue
    const line=round(profile(ridge,u)*z+jag(X)*.75)
    while(u>=bands[n+1])n++
    const d=u-bands[n]
    const sun=(flip>0?1:-1)*(d-(bands[n+1]-bands[n])*.49)
    const pocket=max(0,depth[n]*(.84+.46*sin(u*.31)+.22*sin(u*.92))-.45*abs(sun))
    const col=mid+X
    for(let j=line;j<round(138*z);j++){
     const v=(j-line)/z
     const q=u+v*(u<0?.74:-.83)+.91*sin(j*.4)
     const flank=sin(q*.24)+.6*sin(q*.61)+.44*sin(q*.94+v*.02)
     const lit=flank*.81+.18*sun+.45*sin(q*.09)
     const snow=line<83*z&&v<pocket+flank*6+rand()*2
     const c=snow?(lit>.51?6:lit>-.9?5:4):lit>1.2?3:lit>.1?2:lit>-1?1:0
     pixels[(Y+j)*width+col]=color[c]
    }
   }
  }
  for(const [x,y,z,f] of [[-1038,230,1.08,-1],[-753,191,.98,1],[-517,196,1.14,-1],[-315,184,.8,1],
   [-36,174,.7,-1],[327,191,1.05,1],[94,226,1.17,1],[671,214,1.2,-1],[825,196,.84,-1],[1080,242,1.23,1]])peak(x,y,z,f)
  peaks.putImageData(terrain,0,0)
  // Paint through the gaps behind the rock. This keeps the scene
  // independent of canvas readback permissions.
  peaks.globalCompositeOperation='destination-over'
  const back=wash(peaks,92,217,tint('#76afe2','#233967'),tint('#a9d7f4','#425987'))
  for(let x=-mid;x<mid;x++){
   const h=164+9*sin(x*.042)+19*sin(x*.016)+1.36*jag(x)
   bar(peaks,x,300-h,1,h+104,back)
  }
  peaks.globalCompositeOperation='source-atop'
  bar(peaks,-mid,96,width,310,wash(peaks,99,185,tint('#cceaff00','#567cbe00'),tint('#afe0ffce','#264372ad')))
  // Spruce ridges run in opposite directions at each new depth. A
  // narrow blade of light sits along the shoulder of the taller stands.
  function ridge(g,shape,size,top,bottom,light){
   const paint=wash(g,300-max(...shape.filter((v,i)=>i%2)),282,top,bottom)
   const edge=g===wood||g===bank
   const shadow=g===wood?tint('#103655','#031533'):tint('#18547d','#091e40')
   for(let x=-mid;x<mid;x++){
    const y=300-round(profile(shape,x)+.86*jag(x+size*3)+1.65*sin(.053*x+size*.23))
    bar(g,x,y,1,H-y,paint)
    if(edge){
     // Break the canopy into overlapping stands. The trailing edge
     // of the nearer stand is darker, with light on its right tips.
     const level=6+round(12*sin(x*.037)+5*sin(x*.34))
     for(let k=0;k<4;k++){
      const z=y+level+11*k+round(18*sin(x*.018+k*2))
      if(z<y||rand()>.37)continue
      const c=sin(.066*x+2*k)+.5*cos(.37*x)>0?light:shadow
      g.globalAlpha=.39
      bar(g,x,z,1,5,c);bar(g,x-1,z+2,3,4,c);bar(g,x-2,z+5,5,2,c)
      g.globalAlpha=1
     }
    }
    if(rand()>.43)continue
    const tree=round(size*(.43+rand()*.62+.16*sin(x*.11)))
    bar(g,x,y-tree,1,tree,paint)
    for(let j=2;j<tree+3;j+=2){
     const w=max(1,round(j*(.11+rand()*.13)))
     bar(g,x-w,y-tree+j,w*2+1,3,paint)
     if(light&&j<tree*.79&&rand()>.3)bar(g,x+1,y-tree+j,w,2,light)
    }
   }
  }
  ridge(hills,[-1240,130,-980,163,-864,134,-620,158,-503,110,-364,145,-211,151,-60,105,75,125,135,132,219,105,375,147,557,108,794,155,950,126,1240,141],
   4,tint('#3f80c1','#182e5a'),tint('#c2e7ff','#446596'))
  ridge(hills,[-1240,99,-939,112,-806,145,-724,114,-478,149,-310,116,-186,111,-78,86,39,108,122,93,263,139,366,102,477,113,591,139,830,114,1053,157,1240,118],
   6,tint('#2a71b0','#102653'),tint('#afdffa','#335689'))
  ridge(hills,[-1240,83,-1070,96,-883,104,-691,75,-542,92,-385,117,-279,101,-190,125,-132,132,-94,112,-45,99,35,72,130,89,216,118,350,111,415,78,520,115,727,86,801,116,1058,93,1240,117],
   7,tint('#22639a','#0f2048'),tint('#96cfe9','#2e5182'),tint('#4884a9','#213760'))
  ridge(bank,[-1240,95,-1033,135,-876,93,-651,137,-539,91,-415,68,-311,98,-263,116,-203,89,-99,74,-45,72,64,41,116,64,173,81,267,109,379,65,531,77,630,115,814,62,935,117,1240,86],
   10,tint('#195381','#0c2144'),tint('#72b2c9','#28436b'),tint('#4591ab','#163865'))
  const rail=tint('#27435e','#07132a'),lit=tint('#ac8c79','#273755')
  // A steel arch under the railway. All masonry continues out of
  // sight below the trees, with a second, darker rib in the shadow.
  bar(bank,-145,209,352,5,rail)
  bar(bank,-145,209,352,1,lit)
  for(let x=-70;x<=110;x++){
   const u=(x-20)/90,y=219+round(51*u*u)
   if((x+70)%12===0){
    bar(bank,x,214,2,y-213,rail);bar(bank,x+1,214,1,y-214,lit)
   }
   bar(bank,x,y,1,6,rail);bar(bank,x,y,1,1,lit)
  }
  for(const x of [-103,-73,110,140]){
   bar(bank,x,214,7,110,rail);bar(bank,x+5,214,2,110,lit)
   bar(bank,x-2,214,11,4,rail)
  }
  ridge(wood,[-1240,64,-1105,87,-1027,94,-925,69,-713,95,-521,45,-396,99,-281,57,-172,96,-138,109,-118,102,-91,77,-73,74,-54,44,-28,33,5,27,39,29,68,34,92,41,110,69,131,85,155,106,214,120,269,94,353,73,467,119,617,60,758,100,870,77,976,114,1240,58],
   16,tint('#103f5e','#091934'),tint('#226572','#143451'),tint('#29756a','#113254'))
  return {sky:sky.canvas,clouds:clouds.canvas,peaks:peaks.canvas,hills:hills.canvas,bank:bank.canvas,wood:wood.canvas}
 }
 function express(g,t,night){
  // The visible track ends under the denser tree crowns at both
  // portals. Mask the approach so no coach shows on the next ridge.
  g.save();g.beginPath();g.rect(-138,195,330,15);g.clip()
  const x=round(((t*14+223)%500)-196)
  const box=(a,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,209+y,w,h)}
  const steel=night?'#0a1933':'#263a51',red=night?'#613749':'#b94635',ivory=night?'#625065':'#ffe1a1'
  const glass=night?'#ffcc76':'#423c4a'
  for(const a of [-95,-70,-45,-20]){
   box(a-2,-2,25,2,steel);box(a,-8,23,6,red)
   box(a+1,-9,21,1,steel);box(a,-7,23,4,ivory)
   for(let i=0;i<5;i++)box(a+2+i*4,-7,3,3,glass)
  }
  box(0,-7,3,7,red);box(-3,-4,6,1,'#ffe69d');box(2,-5,2,2,'#fff9c9')
  g.restore()
 }
 function draw(g,art,{w,base,top=0,drift=0,t=0,rain=0,dusk=false,night=false,calm=false}){
  const b=round(base*4/3),clock=calm?0:t
  const offset=round((b-315)*.52)
  const lane=-round(drift*.88),crest=-round(drift*.49)
  g.save();g.beginPath();g.rect(0,0,w,base+top);g.clip()
  // An upright phone sees higher than the painting goes.
  if(top){g.fillStyle=night?'#030c2b':'#196ad0';g.fillRect(0,0,w,top+1);g.translate(0,top)}
  g.scale(.75,.75);g.translate(round(w*2/3),0);g.imageSmoothingEnabled=false
  g.drawImage(art.sky,-mid,0)
  // Rain cloud covers the moon and the stars.
  if(night&&rain>.1){
   const cloud=g.createLinearGradient(0,0,0,214)
   cloud.addColorStop(0,'#0b1129');cloud.addColorStop(.6,'#233253');cloud.addColorStop(1,'#4a5878')
   g.save();g.globalAlpha=min(1,rain*1.7);g.fillStyle=cloud;g.fillRect(-mid,0,width,H);g.restore()
  }
  g.drawImage(art.clouds,-mid-round(drift*.06)+round(18*sin(clock*.055)),night?round(offset*.77):offset)
  g.drawImage(art.peaks,-mid-round(drift*.18),b-300-round(offset*.68))
  g.drawImage(art.hills,crest-mid,b-300+treeTop)
  // The relay stands on whole pixels behind the firs of its own ridge.
  const mast=crest-132,foot=b-125
  art.ridge??=SceneRaster.slope(g,mast-17,foot-20,22)
  g.save()
  g.translate(mast,b-131);g.scale(.86,.86);g.translate(-624,-68-48*1.11)
  Relay.ridge(g,{room:'deck',minute:780,rain},clock,night,dusk,true)
  g.restore()
  if(art.ridge)SceneRaster.thicket(g,mast,foot,17,19,{...art.ridge,top:foot-20})
  g.translate(lane,b-300)
  g.drawImage(art.bank,-mid,treeTop)
  express(g,clock,night)
  g.drawImage(art.wood,-mid,treeTop)
  g.restore()
 }
 return {build,draw}
})()
