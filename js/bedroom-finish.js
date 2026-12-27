/* The trial uses the original three paintings as is, replacing just the
   busiest surfaces with hand-placed shapes on the game's pixel grid. */
window.BedroomFinish=(()=>{
 'use strict'
 const cleanPlates=new WeakMap(),refinedPlates=new WeakMap()
 // Follow the bed, clock legs, fan, flowerpot, mirror and both shelves.
 // The rug and slippers stay in front, including their ink outlines.
 function floor(d){
  // Removing the binoculars or headphones exposes a little more floor.
  return new Path2D(`
  M346 312 H360 V322 H371 V312 H426 V322 H437 V312 H988
  Q984 333 1015 333 Q1046 333 1046 321 H1078 V312 H1108
  Q1112 334 1141 333 Q1172 334 1172 312 H1182 L1221 381 H1243
  L1270 431 V455 L1280 477 V720 H149 V674 L160 663 H346 L349 652 L351 632 V537
  ${d.binoculars?'':'H225 V525 H187 L180 537'}
  H101 L83 498 L63 504 V451 H74 V459 H86 V449 H304 V460 H319
  L320 449 H327 V405 Z
  M430 385 H788 L815 521 H408 Z
  M339 441 L356 418 Q371 411 379 426 Q395 424 396 436
  L380 455 Q366 468 354 453 V450 Q340 451 339 441 Z
  M852 477 H889 V451 H893 V414 Q893 399 907 399 H958
  Q970 400 970 413 V451 H974 V477 ${d.recorder?'':'H985 Q1005 456 1030 477'}
  H1048 L1057 535 V648 H1041 V668 H1028 V648 H885 V668
  H873 V648 H864 L852 612 Z
  M1057 389 H1246 V664 H1235 V646 H1069 V665 H1057 Z`)
 }
 const rows=[312,330,348,361,379,396,414,434,453,471,489,506,523,541,560,579,598,616,636,656,676,693,711,720]
 // Set the edges where each shaft first falls on a plank and where
 // it leaves the floor. The fifth beam continues across the woven rug.
 const beams=[
  [312,462,495,547,202,256],[312,513,604,547,277,337],
  [312,634,671,396,553,593],[312,688,742,396,607,662],
  [312,765,799,387,706,736],[516,559,626,720,365,455],
  [312,820,867,386,752,788],[312,882,918,720,584,645],
  [312,942,960,401,903,917]
 ]
 function sunlight(g,dawn){
  const light=dawn?['#ffc06b','#ffab49','#ff9c37','#ff9336','#ff8d2e']:
   ['#ffcf94','#ffc887','#ffbf7d','#ffb570','#ffa86b']
  for(const [start,left,right,end,l,r] of beams){
   for(let y=start;y<end;y++){
    const t=(y-start)/(end-start)
    const x=Math.round(left+(l-left)*t),w=Math.round(right+(r-right)*t)-x
    const band=Math.floor((y-312)/85)
    // Two steps of reflected amber outside the lit edge.
    g.fillStyle='#ff962221';g.fillRect(x-10,y,w+20,1)
    g.fillStyle='#ff9e343e';g.fillRect(x-4,y,w+9,1)
    g.fillStyle=light[band]
    g.fillRect(x,y,w,1)
    g.fillStyle='#ffdd945c';g.fillRect(x,y,2,1)
    g.fillStyle='#b74c2740';g.fillRect(x+w-3,y,3,1)
   }
   for(const y of rows){
    if(y<start||y+8>=end)continue
    const t=(y+5-start)/(end-start)
    const x=Math.round(left+(l-left)*t),w=Math.round(right+(r-right)*t)-x
    const edge=Math.round(w*(.2+(y+left)%5*.07))
    g.fillStyle='#ffefa468';g.fillRect(x+edge-5,y+2,Math.round(w*.53),2)
    g.fillStyle='#fff8c6a1';g.fillRect(x+edge,y+4,Math.round(w*.23),1)
    if(y%3)g.fillRect(x+edge-3,y+7,Math.round(w*.15),1)
   }
  }
 }
 // Interrupt the reflected lights at the same joints as the wood grain.
 function reflection(g,x,y,w,h,color){
  const glow=g.createLinearGradient(x-w,0,x+w,0)
  for(const [p,a] of [[0,'00'],[.3,'58'],[.46,'bb'],[.5,'d9'],[.58,'a4'],[.72,'49'],[1,'00']])
   glow.addColorStop(p,color+a)
  g.save()
  g.globalCompositeOperation='screen'
  for(let i=1;i<rows.length;i++){
   const top=rows[i-1],bottom=rows[i]
   const glowY=Math.max(0,1-Math.abs((top+bottom)/2-y)/h)
   if(!glowY)continue
   const offset=(i*13+x)%23-11
   g.globalAlpha=glowY*.8
   g.fillStyle=glow
   g.fillRect(x-w,top,w*2,bottom-top)
   g.fillStyle=color+'91'
   g.fillRect(x+offset-13,top+2,24+offset,1)
   if(i%3)g.fillRect(x-offset-4,bottom-4,13,1)
  }
  g.restore()
 }
 function boards(g,key,d,shade=false){
  const night=key==='bed-night',dawn=key==='bed'
  g.save()
  g.clip(floor(d),'evenodd')
  g.fillStyle=night?'#422027':dawn?'#853d2a':'#975035'
  g.fillRect(0,312,1280,408)
  if(night){
   for(const x of [534,666,755,838])reflection(g,x,313,x===755?136:90,280,'#1161ef')
   for(const [x,y,w,h] of [[393,365,96,199],[164,462,117,100],[1008,313,60,115],[1118,351,112,125],[832,592,71,184],[1172,719,106,168]])
    reflection(g,x,y,w,h,'#fa7710')
  }else if(!shade){
   reflection(g,646,355,368,490,dawn?'#f56425':'#f69653')
   reflection(g,1137,674,126,160,'#a63e0b')
   sunlight(g,dawn)
  }
  // Short contact shadows, cast onto the first visible board.
  g.fillStyle=night?'#100c1f98':'#36192b80'
  g.fill(new Path2D(`M53 440 H330 L305 464 H53 Z M408 516 H814 L800 528 H400 Z
   M342 534 H365 L355 653 L332 673 H139 V625 H342 Z
   M852 512 L861 645 H1249 V665 L1232 671 H847 L840 635 Z
   M366 302 H449 V319 L422 327 H345 Z M962 332 L1002 311 H1193 L1175 335 Z
   M342 439 L389 436 L374 461 H332 L328 452 Z`))
  g.fillStyle='#190f29a3'
  g.fill(new Path2D(`M58 433 H318 V451 L298 456 H61 Z M406 517 H813 L807 524 H404 Z
   M148 654 H351 L342 668 H148 Z M854 633 H1246 L1235 659 H867 Z
   M356 301 H438 L428 322 H355 Z M988 323 H1171 L1164 332 H983 Z`))
  // Stagger the butt joints. Keep a few long, clean grain strokes on
  // each board, with the bevel lit only along the near edge.
  for(let i=1;i<rows.length;i++){
   const y=rows[i-1],h=rows[i]-y
   const start=(i*173+47)%296-296
   for(let x=start;x<1280;x+=296){
    const k=(x+29*i+312)%13
    g.fillStyle=['#ffb65b13','#4e13311a','#fd8d2121','#170f2a10'][k%4]
    g.fillRect(x,y,296,h)
    g.fillStyle='#30142966';g.fillRect(x,y,1,h)
    g.fillStyle='#ffcb801f';g.fillRect(x+1,y,1,h)
    g.fillStyle='#24152933';g.fillRect(x+22+5*k,y+4,41+2*k,1)
    g.fillRect(x+165,y+h-4,20+k,1)
    g.fillStyle=night?'#ffd89415':'#ffd89432';g.fillRect(x+119-k,y+6,35+2*k,1)
    g.fillRect(x+99-k,y+7,17,1)
    // A few flattened knots and hooked grain ends, away from the seam.
    const knot=x+221-3*k
    if(k%3===1){
     g.fillStyle='#36172e49'
     g.fillRect(knot-14,y+9,10,1);g.fillRect(knot-5,y+8,15,1)
     g.fillRect(knot,y+10,7,2);g.fillRect(knot+9,y+9,11,1)
     g.fillRect(knot+20,y+10,21,1)
     g.fillStyle='#ffa65055';g.fillRect(knot-3,y+12,11,1)
    }
    g.fillStyle='#41163131';g.fillRect(x+10,y+h-5,36-k,1)
    g.fillRect(x+44-k,y+h-6,27+k,1)
    g.fillStyle='#ffbf6c47';g.fillRect(x+218+k,y+3,32-k,1)
   }
   g.fillStyle=night?'#140c235e':'#52202a70';g.fillRect(0,y,1280,1)
   g.fillStyle=night?'#db906119':'#ffcf8738';g.fillRect(0,y+1,1280,1)
  }
  g.restore()
 }
 const shadeTiles=new Map()
 function shade(g,key,q,d,refined=false,rain=0){
  const id=refined?key+'-refined':key
  const inventory=(d.binoculars?1:0)+(d.recorder?2:0)
  if(shadeTiles.get(id)?.inventory!==inventory){
   const tile=document.createElement('canvas')
   tile.width=1280;tile.height=720
   const c=tile.getContext('2d')
   if(refined)BedroomFloor.paint(c,key,floor(d),true)
   else{
    boards(c,key,d,true)
    bedroomRug(c,key,true)
   }
   c.globalCompositeOperation='source-atop'
   c.fillStyle='#1d183853';c.fillRect(0,312,1280,408)
   shadeTiles.set(id,{inventory,tile})
  }
  const tile=shadeTiles.get(id).tile
  g.save()
  g.resetTransform()
  if(refined&&rain){
   g.globalAlpha=rain*.92
   g.drawImage(tile,0,0)
  }
  if(q){
   const x=refined?928-q*551:962-q*660
   const end=refined?BedroomFloor.project(x,720):x-444
   g.beginPath();g.moveTo(x,312);g.lineTo(1280,312);g.lineTo(1280,720);g.lineTo(end,720);g.clip()
   g.globalAlpha=Math.min(1,q*6)
   g.drawImage(tile,0,0)
  }
  g.restore()
 }
 function plate(original,key,d,refined=false,jacket=false){
  const plates=refined?refinedPlates:cleanPlates
  if(plates.has(original))return plates.get(original)
  const tile=document.createElement('canvas')
  tile.width=original.width;tile.height=original.height
  const g=tile.getContext('2d',{alpha:false})
  g.imageSmoothingEnabled=false
  g.drawImage(original,0,0)
  if(refined)BedroomJoinery.paint(g,key,d,jacket)
  if(refined)BedroomFloor.paint(g,key,floor(d),false)
  else{
   boards(g,key,d)
   bedroomRug(g,key)
  }
  bedLinen(g,original,key,refined)
  if(refined)BedroomPlants.paint(g,key)
  plates.set(original,tile)
  return tile
 }
 return {plate,shade}
})()
