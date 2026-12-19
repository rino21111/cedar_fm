/* Extend the painted floors to the foreground. Work once per room plate
   in the 1280 × 720 display grid, before people, shadows and weather. */
window.FloorEdge=(()=>{
 'use strict'
 function kitchen(g,tile,night){
  // Continue the two checkerboard rows toward the eye. Their horizontal
  // spacing grows on either side of the central grout line at x=623.
  g.drawImage(tile,391,584,464,36,386,657,474,39)
  g.drawImage(tile,391,620,464,22,386,696,474,24)
  // Complete the two squares directly in front of the last full row.
  g.drawImage(tile,494,623,58,18,493,639,58,18)
  g.drawImage(tile,691,623,61,18,692,639,61,18)
  if(night)shade(g,23,'#200c1c2b')
 }
 function shade(g,start,color){
  g.save()
  g.resetTransform()
  g.globalCompositeOperation='source-atop'
  const shadow=g.createLinearGradient(0,start,0,86)
  shadow.addColorStop(0,'#30112600')
  shadow.addColorStop(1,color)
  g.fillStyle=shadow
  g.fillRect(0,start,458,86-start)
  g.restore()
 }
 function bedroom(g,tile,night){
  // Four plank lengths with the two shafts of light projected on their
  // existing diagonals. At night the lamp reflections fall vertically.
  const rows=[[559,577,634,654],[577,596,654,674],[596,615,674,692],[615,634,692,709],[634,644,709,720]]
  for(const [a,b,y,end] of rows){
   if(night)g.drawImage(tile,386,a,458,b-a,386,y,458,end-y)
   else{
    g.drawImage(tile,470,a,375,b-a,386,y,426,end-y)
    g.drawImage(tile,804,a,38,b-a,812,y,32,end-y)
   }
  }
 }
 function studio(g,tile){
  // Keep joints staggered while following the warm vertical reflection.
  const rows=[[559,577,635,654],[577,596,654,673],[596,615,673,692],[615,635,692,709],[635,644,709,720]]
  for(const [a,b,y,end] of rows){
   g.drawImage(tile,401,a,364,b-a,396,y,376,end-y)
   g.drawImage(tile,722,a,41,b-a,772,y,68,end-y)
  }
  // Keep the shadow and feet of the guitar stand intact.
  g.clearRect(396,635,14,24)
  shade(g,4,'#3c162350')
  // The near corner of the large blue rug sits behind the former plant.
  // Its mate across the table supplies the matching woven border.
  g.save()
  g.beginPath();g.moveTo(772,640);g.lineTo(840,640)
  g.lineTo(840,702);g.lineTo(776,702);g.clip()
  g.transform(-1,0,.37,1,1792,0)
  g.drawImage(tile,1177,640,100,62,1177,640,100,62)
  g.restore()
 }
 function draw(tile,key){
  const room=key?.split('-')[0]
  if(!['bed','kitchen','music'].includes(room))return
  const strip=document.createElement('canvas')
  strip.width=458;strip.height=86
  const g=strip.getContext('2d')
  g.translate(-386,-634)
  g.imageSmoothingEnabled=false
  if(room==='kitchen')kitchen(g,tile,key==='kitchen-night')
  else if(room==='bed')bedroom(g,tile,key==='bed-night')
  else studio(g,tile)
  // Fade the joins within uninterrupted areas of flooring.
  g.resetTransform()
  g.globalCompositeOperation='destination-in'
  const edge=g.createLinearGradient(0,0,458,0)
  edge.addColorStop(room==='bed'?0:.022,'transparent')
  edge.addColorStop(room==='music' ? .063 : .05,'black')
  edge.addColorStop(.962,'black');edge.addColorStop(1,'transparent')
  g.fillStyle=edge;g.fillRect(0,0,458,86)
  const top=g.createLinearGradient(0,0,0,11)
  top.addColorStop(0,'transparent');top.addColorStop(1,'black')
  g.fillStyle=top;g.fillRect(0,0,458,86)
  tile.getContext('2d').drawImage(strip,386,634)
 }
 return {draw}
})()
