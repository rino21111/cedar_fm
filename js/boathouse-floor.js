/* Cedar planks inside the green door. Work from the lip of the open
   bay towards the chart chest. The side sills remain on the room plate. */
window.BoathouseFloor=(()=>{
 'use strict'
 const {round,min,max,sin}=Math
 const courses=[473,482,492,503,515,528,542,558,576,595,616,640,666,695,727]
 const stains=['#965539','#894a32','#995838','#a05c39','#904d34','#9a5131','#a3613e']
 // The transverse boards meet over the same set of receding joists.
 // Stagger the pairs of cut ends, leaving the runs by the door longer.
 const joints=[[-2,1],[-3,0,3],[-1,2],[-2,1],[-4,-1,3],[0],[-3,1],[-2,2],
  [-1],[-3,1],[0],[-2,2],[1],[-1]]
 const joist=(i,y)=>round(709+(i*157-53)*(1+(y-473)/308))
 const opening=new Path2D('M0 505L259 473H1162L1280 494V720H0Z')
 // Short cathedrals around the knots. Keep the hearts darker than the
 // latewood and taper the streak back into the grain at both ends.
 function knot({box:r},x,y,w,h){
  const umber='#4c1b267c',rim='#f8a25b79'
  for(let i=-h;i<=h;i++){
   const a=round(w*(1-(i/(h+.3))**2)),u=x-a+i
   r(u,y+i,a*2+1,1,umber)
   r(u-4,y+i,3,1,rim)
   r(u+a*2+3,y+i,5,1,umber)
  }
  r(x-w*.48,y,w*.91,1,'#341626b3')
  r(x-w-28,y-1,24,1,umber);r(x+w+8,y+1,26,1,rim)
  r(x+w+12,y,15,1,umber);r(x-w-19,y,12,1,rim)
  r(x-w*.72,y+h+1,w*1.51,1,rim)
 }
 function boards(b){
  const {box:r,noise,line}=b
  for(let i=0;i<courses.length-1;i++){
   const y=courses[i],h=courses[i+1]-y
   const tone=i*5+round(noise(i)*4)
   // Project the cut once per row so both adjoining ends share a face.
   for(let v=0;v<h;v++){
    let start=0
    for(let n=0;n<=joints[i].length;n++){
     const j=joints[i][n]
     const end=j===undefined?1280:max(0,min(1280,joist(j,y+v)))
     if(end>start)r(start,y+v,end-start,1,stains[(tone+n*2)%stains.length])
     start=end
    }
   }
   for(let k=0;k<25;k++){
    const key=237*i+k*9,x=round(noise(key)*1284-8)
    const v=y+3+round(noise(key+1)*(h-6)),w=6+round(noise(key+2)**1.7*72)
    r(x,v,w,1,k%3?'#571b222f':'#ffbd642a')
    if(k%3===0){
     r(x-6,v+1,w*.48,1,'#44132637');r(x+w-1,v-1,7,1,'#ffb86e48')
     r(x+w+10,v-1,10,1,'#54232837')
    }
    if(k%7===1&&h>13)line(x-8,v+1,x+13,v-1,'#ffd28b32')
   }
   r(0,y+h-3,1280,3,'#48162421')
  }
  for(const a of [[214,498,3,1],[914,508,4,1],[53,520,4,1],[438,534,6,2],[1063,549,4,1],
    [248,568,7,2],[885,583,5,2],[465,604,7,2],[1130,607,5,2],[162,627,8,2],
    [710,628,6,2],[492,652,9,3],[904,647,6,2],[385,681,8,3],[128,709,7,2],[810,711,10,3]])knot(b,...a)
 }
 // Filtered daylight. The broad gaps between the roof and the mooring
 // posts let in light from the upper right. Keep the center in half tone.
 // An overcast or darkening floor has the half tones and no pools.
 function pools(g,{box:r},sunny){
  const wash=g.createLinearGradient(0,473,0,720)
  for(const [k,c] of [[0,'#ffc97546'],[.21,'#fc8c3029'],[.5,'#d1651712'],[.82,'#5d1f2511'],[1,'#34162b44']])wash.addColorStop(k,c)
  r(0,473,1280,247,wash)
  const side=g.createLinearGradient(0,0,1280,0)
  for(const [k,c] of [[0,'#270e277e'],[.12,'#4b0f2909'],[.33,'#e0802b10'],[.56,'#57182717'],[.81,'#ff7d2017'],[1,'#38102782']])side.addColorStop(k,c)
  r(0,473,1280,247,side)
  if(sunny){
  // Each group is one pool, split by small breaks arriving from the
  // water. The outer band warms the wood. The inner shape catches gold.
  function shaft(x,y,w,h,k,strength){
   const phase=x*.18+y*.16
   for(let j=-h;j<=h;j++){
    const v=y+j
    if(v<473||v>=720)continue
    const f=j/h
    const a=round(x-j*k+8*sin(v*.27+x)+2*sin(v*.93)+3*sin(phase+j*1.83))
    const d=w*min(1,(1-f*f)*1.7)*(.83+.12*sin(x+j*.19)+.12*sin(phase+v*.49))
    const shift=round(3*sin(v*.35)+d*.1*sin(v*.17))
    const gap=sin(phase+j*.126)+.8*sin(phase+j*.37)+.35*sin(j+phase)
    g.globalAlpha=min(1,strength*(1-f*f*.68)*(gap<-.93 ? .39 : gap<-.31 ? .74 : 1.04))
    r(a-d-13,v,d*2+25,1,'#fd882b5b')
    r(a-d,v,d*2,1,'#ff97356a')
    if(d>8)r(a-d*.71+shift,v,d*1.17,1,'#ffb54683')
    if(d>16&&sin(x*.05+v*.16)+.36*sin(v*.77)>-.28){
     r(a-d*.44+shift,v,d*.62,1,'#ffd35d8a')
     if(gap>.89){
      r(a-d*.48,v,d*.53,1,'#ffeb7c8d')
      r(a+d*.25,v,d*.22,1,'#ffbc525d')
     }
     if(v%7===1)r(a-d*.72,v,d*.48,1,'#ffe491a0')
    }
   }
   g.globalAlpha=1
  }
  for(const pool of [
   [297,496,41,37,1.49,.82],[206,550,65,48,1.57,.81],[123,597,38,33,1.79,.75],
   [61,632,59,17,1.7,.52],[32,686,27,19,1.68,.41],[103,582,23,11,1.67,.51],
   [405,504,52,44,1.73,.86],[498,484,61,22,1.83,.63],[333,548,49,32,1.76,.62],[340,616,58,39,1.93,.76],[387,588,25,14,1.88,.54],
   [229,658,52,23,2.03,.53],[128,706,33,16,1.9,.37],
   [648,485,53,25,1.32,.58],[774,503,49,50,1.82,.45],[617,604,50,27,1.92,.28],
   [561,658,52,34,1.84,.66],[446,697,37,28,1.95,.51],[472,675,29,11,1.9,.42],[670,626,19,13,1.73,.43],
   [965,501,55,45,1.68,.82],[880,547,61,38,1.93,.67],[813,579,38,21,1.91,.65],
   [1048,519,47,59,1.34,.91],[1042,563,29,17,1.38,.67],[977,596,70,36,1.51,.82],[857,662,66,44,1.85,.9],[918,651,23,17,1.71,.56],[766,711,42,35,1.81,.56]
  ])shaft(...pool)
  // Isolated flicks of waterlight fade before they reach the path
  // between the launch and the chart. Group them on the polished edge.
  for(const [x,y,w] of [[221,506,17],[196,541,28],[226,532,17],[171,549,18],[47,626,12],
   [386,489,21],[351,519,17],[399,598,23],[328,610,18],[312,633,19],[450,477,11],[492,486,16],
   [630,491,17],[660,481,19],[524,663,22],[580,649,8],[485,679,21],[735,493,20],
   [982,483,27],[944,497,10],[919,513,18],[847,549,14],[819,562,16],[1075,486,17],[1047,505,19],[1020,535,28],
   [1015,579,24],[942,605,18],[987,587,21],[876,653,13],[834,676,24],[859,669,15]]){
   r(x-7,y+1,w+11,2,'#ff9d3790')
   r(x,y,w,2,'#ffbf4887');r(x+4,y,w*.53,1,'#ffe88ab5')
   r(x+w+8,y-3,w*.62,1,'#ffb943c2')
  }
  }
  // The posts ground the opening. Follow the inside edge of the sill
  // and let each cast shadow end on the same course as its neighbor.
  for(let j=0;j<74;j++){
   const y=473+j
   g.globalAlpha=(1-j/74)**.8
   r(237-j*1.57,y,56+j*.2,1,'#41142d68')
   r(1128-j*1.42,y,42+j*.21,1,'#43162a6f')
   if(j<31)r(1170-j*1.42,y,166,1,'#35122f61')
   if(j<35)r(0,y,246-j*1.57,1,'#3d142b53')
  }
  g.globalAlpha=1
  for(let j=0;j<9;j++){
   const c=j===0?'#28111f':j<3?'#42132479':'#39122b30'
   for(let x=0;x<260;x++){
    const y=round(506-32*x/259)
    r(x,y+j,1,1,c)
   }
   for(let x=1164;x<1280;x++)r(x,round(474+(x-1162)*21/118)+j,1,1,c)
  }
 }
 function hardware({box:r,noise}){
  function nail(x,y,near){
   const w=near?3:2
   r(x-1,y-1,w,w,'#461c21');r(x-1,y-1,w-1,w-1,'#856868')
   r(x-1,y-1,1,1,'#ffe6af')
   if(near)r(x,y+2,2,1,'#ffbd6146')
  }
  for(let i=0;i<courses.length-1;i++){
   const y=courses[i],h=courses[i+1]-y
   r(0,y,1280,1,'#341523bc')
   r(0,y+1,1280,1,'#ffbe6881')
   if(i>9)r(0,y-1,1280,1,'#3c152638')
   for(let k=0;k<9;k++){
    const key=i*81+k*4,x=round(noise(key)*1300-32),w=5+round(noise(key+1)*45)
    r(x,y+1,w,1,k%3?'#ffcc7475':'#4f142b53')
    if(k%4===0)r(x+w-7,y+2,13,1,'#ffcb644e')
    if(k%3===1){
     r(x+2,y-1,7,1,'#43122860');r(x+3,y+1,4,1,'#4113276b')
    }
   }
   for(const j of joints[i]){
    for(let v=1;v<h;v++){
     const x=joist(j,y+v)
     r(x,y+v,1,1,'#451d26dd');r(x+1,y+v,1,1,'#ffbc685e')
     if(v===2)r(x-3,y+v,4,1,'#4a182776')
    }
    for(const f of h<15?[.54]:[.32,.76]){
     const v=y+round(h*f),x=joist(j,v),d=h<15?5:8
     nail(x-d,v,h>13);nail(x+d,v,h>13)
    }
   }
   if(i>3)for(const x of [10,1269])nail(x,y+round(h*.53),i>6)
  }
  // Thin crescent scuffs where the door swings inward, then
  // shallow scrapes at the boarding point and in front of the chart.
  for(let i=0;i<=65;i++){
   const a=.32+i*.017
   const x=round(115-97*Math.cos(a)),y=round(488+51*sin(a)+13*Math.cos(a))
   if(i%23>5)r(x,y,3,1,'#41182552')
   if(i%19>8)r(x,y+1,3,1,'#ffac616d')
  }
  for(const [x,y,l] of [[48,513,19],[102,521,9],[148,528,22],[176,510,10],[65,541,17],
   [675,488,17],[736,499,23],[758,514,9],[944,655,17],[932,670,16],[1058,601,10],[1134,592,21]]){
   r(x,y,l,1,'#54212266');r(x+5,y+1,l,1,'#ffbc6d85')
   r(x+13,y+3,l*.48,1,'#65222a55')
  }
  // The rear plank catches the open sky. Scuffed varnish on its lip.
  r(292,473,839,1,'#582c2a')
  r(293,474,836,1,'#fcab48')
  for(const [x,w] of [[312,22],[364,37],[432,8],[448,13],[603,32],[685,43],[892,11],[983,39],[1069,18]])r(x,474,w,1,'#ffe38b')
 }
 function paint(g,sunny=true){
  g.save();g.clip(opening)
  const b=SceneRaster.pens(g)
  boards(b)
  pools(g,b,sunny)
  hardware(b)
  g.restore()
 }
 // Short broken reflections from the ripples at the open end. Each
 // moves along one board. The fasteners and grain remain stationary.
 const glints=[
  [298,480,41],[321,484,9],[279,499,26],[255,502,14],[211,530,28],[177,552,18],
  [435,486,35],[390,498,32],[415,500,11],[383,514,18],[333,537,24],
  [606,479,49],[667,489,17],[623,495,22],[782,485,28],[764,491,14],
  [988,483,25],[953,500,42],[945,506,15],[912,519,25],[875,550,23],
  [1108,486,24],[1072,504,39],[1054,510,13],[1035,523,25],[1010,554,17]
 ]
 function animate(g,s,t,night,dawn){
  if(s.calm)return
  const rain=s.rain||0,still=window.ValleyDay?.at(s).still||0
  const strength=(night ? .13 : dawn ? .21 : .31)*(1-rain*.8)*(1-still*.92)
  const clock=Math.floor(t*12)/12
  g.save()
  g.fillStyle=night?'#aeeaff':'#fff3a4'
  for(const [x,y,w] of glints){
   const z=clock*1.84+x*.031+y*.28,k=sin(z)+.35*sin(z*2.3)
   if(k<.11)continue
   g.globalAlpha=strength*k
   const u=x+round(4*k),a=round(w*k*.74)
   g.fillRect(u,y,a,1)
   g.fillRect(u+round(a*.4),y-1,round(a*.43),1)
   g.fillRect(u+a+4,y-1,5,1)
  }
  g.restore()
 }
 return {paint,animate}
})()
