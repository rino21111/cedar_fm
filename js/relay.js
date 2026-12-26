/* The ridge relay and a screen print of it hanging over the bed.
   Coordinates in the landscape refer to the top aviation lamp. */
(()=>{
 'use strict'
 const view={bed:[574,53,.84],music:[574,49,.82],deck:[624,68,1.11]}
 // `lens` is the close view through binoculars: a solid tower on whole pixels.
 // DeckValley plants the firs at its feet.
 function mast(c,night,amber,t,rain,room,lens){
  if(lens)SceneRaster.hard(c,-13,-23,26,70,g=>{
   truss(g,night,amber,0,'music',true)
   g.globalCompositeOperation='source-atop';g.globalAlpha=(night?.2:.3)+rain*.25
   g.fillStyle=night?'#12306c':amber?'#8c7f9c':'#6ba6dc';g.fillRect(-13,-23,26,70)
  })
  else truss(c,night,amber,rain,room)
  lamps(c,night,t)
 }
 function truss(c,night,amber,rain,room,solid){
  const rust=night?'#37234a':amber?'#a4433c':'#ae4142'
  const white=night?'#58629a':amber?'#ffdb9a':'#ffefcb'
  const iron=night?'#071437':amber?'#56354c':'#27385b'
  const cable=(x,y,X,Y,col,w=1)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath()
   c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  const bar=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  c.save()
  const clarity=solid?1:(night?.82:amber?.61:.58)*(1-rain*.42)
  c.globalAlpha=clarity
  cable(0,-21,0,1,iron,1.3)
  cable(0,-15,0,-8,white,1.6)
  bar(-2,-8,4,2,iron);bar(-1.2,-7,2.4,9,rust)
  for(let i=0;i<6;i++){
   c.globalAlpha=solid?1:clarity*(1-i*.081)
   const a=3+i*i*.20,b=3+(i+1)**2*.20
   const y=i*8,col=i%2?white:rust
   cable(-a,y,b,y+8,iron,.95);cable(a,y,-b,y+8,iron,.95)
   for(const k of [-1,1]){
    cable(k*a,y,k*b,y+8,iron,2.15)
    cable(k*a+.4,y,k*b+.4,y+8,col,1.16)
   }
   cable(-b,y+8,b,y+8,iron,1.1)
  }
  c.globalAlpha=solid?1:clarity*.87
  for(const [w,y] of [[6.5,1],[9,17],[12,33]]){
   bar(-w,y,w*2,2.3,iron)
   bar(-w,y,w*2,.83,white)
   for(const x of [-w+1,w-1])bar(x,y-3,.95,3,iron)
  }
  for(const [x,y] of [[6,8],[-7,24]]){
   const l=Math.sign(x)
   cable(x-l*3,y,x,y,iron,1.4)
   c.fillStyle=iron;c.beginPath();c.ellipse(x,y,2.4,3.6,l*.45,0,Math.PI*2);c.fill()
   cable(x+l*1.5,y-3,x-l*1.5,y+2.5,white,1.7)
  }
  // The music window already has the lower truss in the trees.
  // In other views the base disappears behind the nearer spruce ridge.
  if(room!=='music'){
   const deck=room==='deck'
   const base=deck?48:54
   const far=night?'#0c2450':amber&&!deck?'#726984':'#46729a'
   const near=night?'#071d41':amber&&!deck?'#61647e':'#355d84'
   if(!deck)for(const d of [-1,1])cable(d*10,48,d*11,54,iron,1.55)
   for(let i=-16;i<=16;i++){
    const h=3.5+3*Math.sin(15*i+1)+Math.abs(2*Math.cos(i*7.73))
    const z=base+1-i*.12+Math.sin(9*i)*1.3
    c.globalAlpha=(1-rain*.35)*(.48-Math.abs(i)*.028)
    bar(i,z-h,1.2,h,far)
    bar(i-1,z-h*.68,3,h*.68,near)
    bar(i-2,z-h*.3,5,h*.36,near)
   }
  }
  c.restore()
 }
 function lamps(c,night,t){
  const bar=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const q=t%4.1
  const glow=(q<.3?1:q<.55?1-(q-.3)*4:.11)
  for(const [x,y,scale] of [[0,-21,.67],[-5,0,1],[5,0,1],[0,32,.5]]){
   const radius=(night?16:10)*scale
   const g=c.createRadialGradient(x,y,0,x,y,radius)
   g.addColorStop(0,'#ff411bf5');g.addColorStop(.34,'#ff210071');g.addColorStop(1,'#ff260000')
   c.globalAlpha=glow;c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)
   c.globalAlpha=.58+.42*glow
   bar(x-1.35,y-1.35,2.7,2.7,'#ed2e16')
   if(glow>.4)bar(x-.85,y-.9,1.7,1.7,'#ffe098')
  }
 }
 function ridge(c,s,t,night,dawn,lens){
  const v=view[s.room]
  if(!v)return
  c.save()
  c.translate(v[0],v[1])
  c.scale(v[2],v[2])
  mast(c,night,dawn||!night&&s.minute>=1020,t,s.rain,s.room,lens)
  c.restore()
 }
 // Two inks on warm paper, with the same truss and service number.
 function print(c,night,lamp){
  c.save()
  c.translate(199,47)
  c.beginPath();c.rect(0,0,49,70);c.clip()
  const paper=night&&!lamp?'#a18b87':'#efce98'
  const red=night?'#a92b22':'#d44724'
  const ink=night?'#131127':'#241f36'
  const b=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  b(0,0,49,70,ink)
  b(1,1,47,52,paper)
  c.fillStyle=red;c.beginPath();c.arc(35,28,21,0,Math.PI*2);c.fill()
  c.strokeStyle=ink
  function line(x,y,X,Y,w){
   c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  line(18,-1,3,55,2.6);line(20,-1,31,55,3.2)
  for(let i=0;i<4;i++){
   const y=i*13+1
   line(17-i*3.6,y,22+i*2.8,y+13,1.5)
   line(20+i*2.8,y,13-i*3.6,y+13,1.5)
   line(14-i*3.6,y+13,23+i*2.8,y+13,.9)
  }
  b(3,22,33,2,ink);b(0,37,42,3,ink)
  for(const i of [0,1,2])b(36,9+i*2,10,1,paper)
  c.fillStyle=paper;c.font='900 15px serif'
  c.fillText('04',3,66)
  for(let j=0;j<4;j++)b(23,56+j*2,j===1?15:21,1.05,j===3?red:paper)
  b(23,65,22,1.6,red)
  b(0,0,49,70,night?'#6024313a':'#8825271f')
  c.restore()
 }
 window.Relay={ridge,print}
})()
