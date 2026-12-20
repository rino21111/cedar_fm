/* One set of interactive furnishings, lit on the same grid as the room.
   The original light plates still drive the window and the time crossfade. */
window.BedroomStyle=(()=>{
 'use strict'
 const {width,height}=SceneRaster
 const lights=new Map()
 let art,inventory,day,summer
 async function load(){
  if(art)return
  const [room,actors]=await Promise.all([Scene.load('bedroom-hybrid'),Scene.load('bedroom-portraits')])
  if(room&&actors)art=room
 }
 const available=()=>!!art
 const hybrid=s=>s.room==='bed'&&s.bedroomArt==='hybrid'&&available()
 const labels={original:'Original',clean:'Clean',refined:'Refined',hybrid:'Hybrid'}
 const cycle=['original','clean','refined']
 function select(s,style){
  const comparison=style==='original'?s.bedroomCompare:style
  s.bedroomCompare=comparison==='hybrid'&&available()?'hybrid':comparison==='refined'?'refined':'clean'
  s.bedroomArt=style==='original'?'original':s.bedroomCompare
 }
 function toggle(s,reverse=false){
  // Hybrid has its own portraits and keeps its two-way comparison.
  if(s.bedroomCompare==='hybrid'){
   select(s,s.bedroomArt==='original'?'hybrid':'original')
   return
  }
  select(s,cycle[(cycle.indexOf(s.bedroomArt)+(reverse?-1:1)+cycle.length)%cycle.length])
 }

 function furnish(s){
  const d=s.discover
  const items=(d.binoculars?1:0)+(d.recorder?2:0)+(s.jacket?4:0)
  if(items===inventory)return
  const room=document.createElement('canvas')
  room.width=art.naturalWidth;room.height=art.naturalHeight
  const g=room.getContext('2d')
  g.drawImage(art,0,0)
  bedroomProps(g,art,d,s.jacket)
  day=SceneRaster.prepare(room,width,height)
  inventory=items
  // Retain only the light variants of the current inventory.
  lights.clear()
  lights.set('bed-day',day)
 }

 function pool(g,x,y,w,h,color){
  g.save()
  g.translate(x,y);g.scale(w,h)
  const light=g.createRadialGradient(0,0,0,0,0,1)
  light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=light;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 function dawn(g){
  g.globalCompositeOperation='multiply'
  const wash=g.createLinearGradient(0,0,0,height)
  wash.addColorStop(0,'#f5c3c8');wash.addColorStop(.5,'#ffcf9e');wash.addColorStop(1,'#eda49c')
  g.fillStyle=wash;g.fillRect(0,0,width,height)
  g.globalCompositeOperation='screen'
  pool(g,896,117,172,219,'#ffad58af')
  pool(g,607,322,371,166,'#ff8a2442')
  pool(g,161,200,124,130,'#ffab394a')
  pool(g,67,106,26,51,'#ffdf96c9')
  pool(g,1206,106,26,51,'#ffdf96c9')
  pool(g,150,184,29,24,'#ffdf96a9')
 }
 // Keep the floor shade behind the furniture. The same unlit boards
 // serve the moving curtain and the room after sundown.
 const floor=new Path2D(`
  M331 318 H433 V312 H988 Q981 330 1017 331 Q1045 331 1045 323 H1110
  L1119 329 H1165 L1173 316 H1194 L1232 387 H1057 V473 H1030
  Q1009 454 988 473 H971 V448 H967 V410 Q967 398 953 398 H903
  Q890 398 890 410 V448 H886 V473 H850 V610 L863 646 H873 V666 H886 V646
  H1031 V665 H1044 V646 H1058 V660 H1069 V643 H1233 V660 H1245 V500
  L1280 536 V720 H141 V664 H345 V532 H223 V520 H181 L171 532 H97
  L85 496 L56 503 V458 H311 V444 H317 L318 427 L323 395 Z
  M330 441 Q328 429 347 418 Q355 414 365 419 L367 425 Q379 423 385 434
  Q373 462 348 456 L347 444 Q333 448 330 441 Z`)
 const rug=new Path2D('M418 385 H785 L811 520 H397 Z')
 function noSun(g){
  g.save()
  g.clip(floor,'evenodd')
  g.globalCompositeOperation='darken'
  g.fillStyle='#7b515a';g.fillRect(0,300,width,420)
  // Carry the seams across patches of direct light.
  g.globalCompositeOperation='source-over'
  g.fillStyle='#331f3828'
  for(const y of [329,345,361,377,395,412,432,451,473,496,515,536,557,581,604,628,652,679,705]){
   g.fillRect(0,y,width,1)
  }
  g.clip(rug)
  g.drawImage(day,0,0)
  g.globalCompositeOperation='darken'
  g.fillStyle='#888050'
  g.fill(new Path2D('M480 385 H724 L738 519 H469 Z'))
  g.fill(new Path2D('M435 385 H455 L441 519 H422 Z'))
  g.restore()
 }
 function night(g){
  noSun(g)
  g.globalCompositeOperation='multiply'
  g.fillStyle='#61558b';g.fillRect(0,0,width,height)
  // Return warm light to surfaces close to the three fixtures.
  g.globalCompositeOperation='screen'
  pool(g,641,307,316,136,'#3063cd9f')
  pool(g,645,405,290,318,'#213e8f4f')
  for(const [x,y,w,h] of [[69,107,165,182],[147,184,251,221],[1206,104,208,283],[384,240,74,65]]){
   pool(g,x,y,w,h,'#ff7c2291')
  }
  g.save()
  const furnishings=new Path2D(floor)
  furnishings.rect(0,0,width,height)
  g.clip(furnishings,'evenodd')
  g.globalCompositeOperation='overlay'
  g.globalAlpha=.82
  g.drawImage(day,0,0)
  g.restore()
  g.save()
  g.clip(floor,'evenodd')
  for(const x of [514,658,763,877])pool(g,x,320,62,87,'#468df657')
  pool(g,265,473,250,130,'#ff702446')
  pool(g,395,365,58,96,'#ff832464')
  pool(g,1084,389,222,195,'#ff812433')
  pool(g,1040,685,300,96,'#e6713237')
  pool(g,326,685,175,130,'#e6713231')
  g.restore()
  pool(g,69,110,40,68,'#ffbf53ec')
  pool(g,1206,110,40,68,'#ffbf53ec')
  pool(g,151,188,68,61,'#ffbb52dd')
  pool(g,303,343,58,64,'#ff781863')
  pool(g,1029,342,66,83,'#fd88234a')
 }
 function shade(g,s,q,dawn){
  const tile=plate(dawn?'shade-dawn':'shade',s)
  g.save()
  g.setTransform(1,0,0,1,0,0)
  g.clip(floor,'evenodd')
  const x=962-666*q
  g.beginPath()
  g.moveTo(x,311);g.lineTo(width,311);g.lineTo(width,height);g.lineTo(x-422,height)
  g.closePath();g.clip()
  g.globalAlpha=Math.min(1,q*5)
  g.drawImage(tile,0,0)
  g.restore()
 }
 function plate(key,s){
  furnish(s)
  if(!lights.has(key)){
   const tile=document.createElement('canvas')
   tile.width=width;tile.height=height
   const g=tile.getContext('2d')
   g.drawImage(day,0,0)
   if(key==='bed')dawn(g)
   else if(key==='bed-night')night(g)
   else{
    noSun(g)
    if(key==='shade-dawn')dawn(g)
    g.globalCompositeOperation='source-over'
    g.fillStyle='#17133647';g.fillRect(0,0,width,height)
   }
   lights.set(key,tile)
  }
  return lights.get(key)
 }

 // Keep the moving cedar, train and cable car planes. The cloud bank
 // uses only open sky from the study, above the painted wires and tower.
 function panorama(layers,offset){
  if(summer)return summer
  function summerLight(layer){
   const tile=document.createElement('canvas')
   tile.width=layer.width;tile.height=layer.height
   const g=tile.getContext('2d')
   g.filter='saturate(1.23) contrast(1.06)'
   g.drawImage(layer,0,0)
   g.filter='none'
   g.globalCompositeOperation='source-atop'
   const haze=g.createLinearGradient(0,24,0,210)
   haze.addColorStop(0,layer===layers.sky?'#0054dbb8':'#0054db49')
   haze.addColorStop(.46,'#0067e725')
   haze.addColorStop(1,'#0e40b814')
   g.fillStyle=haze;g.fillRect(0,0,tile.width,tile.height)
   return tile
  }
  const sky=summerLight(layers.sky)
  const clouds=document.createElement('canvas')
  clouds.width=284;clouds.height=100
  const g=clouds.getContext('2d')
  g.drawImage(art,714,40,260,102,0,0,284,100)
  g.globalCompositeOperation='destination-in'
  const ends=g.createLinearGradient(0,0,284,0)
  for(const [x,c] of [[0,'#0000'],[.17,'#000'],[.78,'#000'],[1,'#0000']])ends.addColorStop(x,c)
  g.fillStyle=ends;g.fillRect(0,0,284,100)
  const base=g.createLinearGradient(0,68,0,100)
  base.addColorStop(0,'#000');base.addColorStop(1,'#0000')
  g.fillStyle=base;g.fillRect(0,0,284,100)
  sky.getContext('2d').drawImage(clouds,484-offset,26)
  summer={sky,trees:summerLight(layers.trees)}
  return summer
 }
 return {load,available,hybrid,labels,select,toggle,plate,shade,panorama}
})()
