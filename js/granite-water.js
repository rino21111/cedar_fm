// Cedar Falls. Streams follow faults in the two cliff paintings. Depth and
// speed are in world units, so a camera pan doesn't move the water uphill.
window.GraniteWater=(()=>{
 'use strict'
 const {sin,PI,min,max,floor}=Math
 const pool=1500
 const loop=t=>t-floor(t)
 let seed=673
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 // From one lip of rock to the next: top, bottom, center at each end,
 // spread, strength. Branches behind the shelves stop at their silhouettes.
 const channels=[
  [0,219,321,296,39,25,1],[196,340,309,304,34,31,1],
  [213,391,356,353,9,13,.65],[329,509,354,349,14,16,.76],
  [301,554,298,244,25,36,1],[492,790,249,224,29,40,1],
  [616,784,305,309,11,19,.64],[688,910,332,331,8,13,.6],
  [755,994,245,213,32,44,1],[761,939,316,313,17,20,.77],
  [924,1110,270,277,12,14,.74],[923,1221,217,181,58,67,1],
  [1074,1192,293,296,13,10,.65],[1211,1489,105,130,5,16,.62],
  [1287,1500,144,136,15,26,.8],[1337,1499,210,209,23,31,.96],
  [1468,1755,249,240,26,16,.92],[1643,1836,295,296,4,6,.5],
  [1700,1960,246,241,21,26,1],[1867,1931,286,288,6,5,.51],
  [1920,2160,232,235,24,21,1],[2038,2214,273,274,8,7,.56],
  [2121,2415,238,233,17,24,1],[2290,2540,239,248,30,41,1],
  [2436,2646,251,294,48,68,1],[2494,2578,75,141,21,29,.67],
  [2550,2655,152,184,18,28,.82],
  // Water cutting between the three stepping stones
  [2746,2802,289,287,3,13,.94],[2749,2805,469,468,8,18,.98],
  [2745,2801,651,656,7,18,.95],[2906,2960,452,468,35,18,.76],
  [2900,2972,521,554,21,46,.84],[2901,2957,611,569,27,37,.73]
 ].map(([y,b,x,end,w,r,strength])=>{
  const length=b-y
  const runs=Array.from({length:Math.ceil(length*(w+r+15)*.0035)},(_,i)=>{
   const narrow=i%5===0,shade=!narrow&&i%3===0
   const streak=min(length*.42,(narrow?7:43)+rnd()*(narrow?20:46))
   return {u:rnd(),d:(rnd()*2-1)*(narrow?.94:.86),speed:(226+rnd()*167)*(length<132?.61:1)/length,
    h:streak,width:(narrow?1.8:shade?10:6)+rnd()*(narrow?2:9),
    alpha:strength*(shade?.27:narrow?.84:.66)*(.52+rnd()*.48),
    sprite:(shade?4:0)+floor(rnd()*4)}
  })
  return {y,b,x,end,w,r,length,runs}
 })
 // A bright torn edge over a colder tongue of water. The small sprites are
 // drawn once at the scene's pixel scale and shared across every channel.
 let atlas
 function brushes(){
  const c=document.createElement('canvas')
  c.width=128;c.height=128
  const g=c.getContext('2d')
  for(let i=0;i<8;i++){
   const x=i*16+7
   for(let j=0;j<64;j++){
    const u=j/64,al=sin(u*PI)**.7,v=sin(u*11+i)*1.4+sin(u*34+i)*.75
    const w=floor((3+rnd()*1.6+1.7*sin(u*19+i))*al)
    g.globalAlpha=al*.56
    g.fillStyle=i<4?'#dfffff':'#448fae'
    g.fillRect(x+floor(v)-w,j,2*w+1,1)
    g.globalAlpha=al
    g.fillStyle=i<4?'#ffffff':'#60afc8'
    g.fillRect(x+floor(v)-w,j,max(1,w+rnd()*1.5),1)
    if(rnd()>.6)g.fillRect(x+floor(v)+w+1,j,1,1)
   }
  }
  // A moving cloud of fine spray, slightly denser along the leading edge.
  for(let i=0;i<47;i++){
   const x=64+(rnd()-.5)*75,y=96+(rnd()-.5)*23,r=8+rnd()*12
   const q=g.createRadialGradient(x,y,0,x,y,r)
   q.addColorStop(0,'#faffff');q.addColorStop(1,'rgba(198,239,255,0)')
   g.fillStyle=q;g.globalAlpha=.1+rnd()*.3;g.fillRect(x-r,y-r,2*r,2*r)
  }
  return c
 }
 function pour(g,cam,t,amount){
  for(const c of channels){
   if(c.b<cam||c.y>cam+540)continue
   // Shear each stream along the chute rather than drawing vertical lines
   // across a sloped spillway.
   g.save();g.translate(c.x,c.y);g.transform(1,0,(c.end-c.x)/c.length,1,0,0)
   for(const r of c.runs){
    const p=loop(r.u+t*r.speed),u=p*(.61+.39*p)
    const y=c.y+c.length*u
    if(y<cam-r.h*.5||y>cam+540+r.h*.5)continue
    const lateral=r.d*(c.w+(c.r-c.w)*u)+sin(r.u*53+u*5)*2
    const x=c.x+(c.end-c.x)*u+lateral
    // A spruce crosses the upper ribbon, and a shelf occludes the fork.
    if(y>390&&y<540&&x<316||y>1188&&y<1360&&x>119&&y<1265+(x-119)*.72)continue
    const len=min(r.h*(.76+u*.44),2*(y-c.y),2*(c.b-y))
    g.globalAlpha=amount*r.alpha*min(1,p*6,(1-p)*5)
    g.drawImage(atlas,r.sprite*16,0,16,64,lateral-r.width*.5,y-c.y-len*.5,r.width,len)
   }
   g.restore()
  }
 }
 // Water striking a shelf throws droplets in a shallow arc. The plume
 // outlives the drops and drifts farther than they do.
 const strikes=[
  [299,176,-92,34],[282,337,-96,37],[311,341,58,28],
  [250,573,-81,50],[235,718,-125,42],[271,767,77,31],
  [204,923,-113,55],[272,1032,151,52],[218,1024,-123,52],
  [176,1169,-88,30],[175,1386,-78,45],[211,1459,62,36],
  [250,1613,-52,30],[231,1729,-87,33],[249,1927,53,30],
  [227,2010,-72,25],[234,2157,-66,30],[260,2147,63,33],
  [259,2410,76,44],[233,2444,-104,46],[275,2540,139,55],
  [297,2639,-141,88],[306,2640,183,112],[363,2640,104,39],
  [284,2800,-28,14],[466,2807,35,16],[651,2803,31,14]
 ].map(([x,y,dx,h])=>({x,y,dx,h,spray:Array.from({length:Math.ceil(h*.48)},()=>({
  age:rnd(),speed:1+rnd()*.72,w:.4+rnd()*.74,h:.2+rnd()*.85,size:.8+rnd()*1.52
 }))}))
 function spray(g,cam,t,amount){
  for(const f of strikes){
   if(f.y+f.h<cam||f.y-f.h>cam+540)continue
   const wide=Math.abs(f.dx)
   g.fillStyle='#edffff'
   for(const d of f.spray){
    const u=loop(d.age+t*d.speed)
    const x=f.x+f.dx*u*d.w,y=f.y-f.h*d.h*u*(3.3-4*u)
    g.globalAlpha=amount*min(1,u*7,(1-u)*4)*(.72+.24*sin(t*14+d.age*73))
    g.fillRect(x,y,d.size,d.size*(.65+2*u*u))
   }
   for(let i=0;i<3;i++){
    const u=loop(f.x*.34+i/3+t*.53)
    const w=wide*(.6+u*.88),h=f.h*(.7+u),x=f.x+f.dx*u*.82,y=f.y-f.h*u*.32
    g.globalAlpha=sin(u*PI)*amount*.42
    g.drawImage(atlas,0,64,128,64,x-w*.5,y-h*.5,w,h)
   }
  }
  // Air carried by the fall billows back towards the sun. Most apparent
  // against shaded granite above the pool and on the high traverse.
  for(const [x,y,width] of [[335,1062,185],[260,1518,175],[300,2620,291]]){
   if(y<cam-48||y>cam+750)continue
   for(let i=0;i<6;i++){
    const u=loop(t*.25+i/6),a=i%2?1:-1,w=width*(.5+.75*u)
    const px=x+a*width*u*.68,py=y-width*.42*u+sin(t+i*11)*11
    g.globalAlpha=sin(u*PI)*amount*.23
    g.drawImage(atlas,0,64,128,64,px-w*.5,py-w*.22,w,w*.45)
   }
  }
 }
 // Broad water is broken into separate windows by the crossing.
 const patches=[
  [173,532,1151,1179],[226,581,1179,1213],[286,647,1213,1219],
  [275,804,1299,1335],[322,866,1335,1372],[432,661,1372,1402]
 ].flatMap(([l,r,y,b])=>Array.from({length:Math.floor((r-l)*(b-y)/175)},()=>({
  x:l+(r-l)*rnd(),y:pool+y+(b-y)*rnd(),u:rnd(),speed:.5+.76*rnd(),
  bright:rnd()>.39,span:3+rnd()**2*25,lit:rnd()
 })))
 function sparkle(g,t,amount){
  for(const a of patches){
   const v=a.u+t*a.speed,u=loop(v),al=sin(PI*u)
   const x=a.x+sin(v*3+a.y)*6,y=a.y+u*5
   const w=a.span*al
   g.fillStyle=a.bright?'#e8ffff':'#0a5771'
   g.globalAlpha=amount*al*(.21+a.lit*.6)
   g.fillRect(x,y,w,.85+a.lit*.8)
   if(a.span>12)g.fillRect(x+w*.76,y-1.25,w*.45,1.25)
   if(a.bright&&a.lit>.87&&al>.9){
    g.globalAlpha=amount*((al-.9)*10)**3
    g.fillRect(x+w*.24,y-2,1.1,5)
   }
  }
 }
 function paint(g,cam,t,calm){
  atlas??=brushes()
  const amount=calm?.34:1
  g.save()
  g.imageSmoothingEnabled=false
  pour(g,cam,t,amount)
  if(!calm&&cam+540>pool+1145)sparkle(g,t,amount)
  spray(g,cam,t,amount)
  g.restore()
 }
 return {paint}
})()
