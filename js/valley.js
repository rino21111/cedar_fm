/* The mountain pass behind the deck. All measurements inside build() are
   in painting pixels. Each stand is sampled at its final size just once. */
window.DeckValley=(()=>{
 'use strict'
 const W=1671,H=486,scale=960/W
 const clamp=x=>Math.min(1,Math.max(0,x))
 const {snap,prepare}=SceneRaster
 function canvas(w,h=H){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:true})
 }
 function layer(x,w){
  const g=canvas(w)
  g.translate(-x,0)
  g.imageSmoothingEnabled=false
  return g
 }
 function bake(g,speed,opaque=false){
  const w=Math.round(g.canvas.width*SceneRaster.width/W)
  const tile=prepare(g.canvas,w,Math.round(279*SceneRaster.scale),null,!opaque)
  return {tile,left:snap(480-g.getTransform().e*scale),width:w/SceneRaster.scale,speed}
 }
 function band(g,x,y,w,h,stops){
  const shade=g.createLinearGradient(x,y,x,y+h)
  for(const [offset,col] of stops)shade.addColorStop(offset,col)
  g.fillStyle=shade;g.fillRect(x,y,w,h)
 }
 // At either side of the pass, carry the cloud bank behind the forest.
 // The central peak, radio tower and the valley floor occur only once.
 function skyline(img,night){
  const g=layer(-836,W*2)
  g.fillStyle=night?'#061535':'#285f77';g.fillRect(-836,0,W*2,H)
  // The roof interrupts the original sky down to row 63. Continue
  // the light just below it across a narrow margin under the eaves.
  const sky=canvas(535,256)
  sky.drawImage(img,635,64,535,192,0,64,535,192)
  sky.save();sky.translate(0,128);sky.scale(1,-1)
  sky.drawImage(img,635,64,535,25,0,64,535,43);sky.restore()
  g.drawImage(sky.canvas,12,28,381,200,-836,25,W*2,238)
  g.save();g.scale(-1,1)
  g.drawImage(sky.canvas,19,26,380,212,-713,26,772,212)
  g.drawImage(sky.canvas,62,26,354,210,-1872,26,761,210)
  g.restore()
  sky.globalCompositeOperation='destination-in'
  const fade=sky.createLinearGradient(0,0,535,0)
  for(const [p,c] of [[0,'transparent'],[.14,'black'],[.9,'black'],[1,'transparent']])fade.addColorStop(p,c)
  sky.fillStyle=fade;sky.fillRect(0,0,535,256)
  g.drawImage(sky.canvas,635,0)
  band(g,-836,200,W*2,286,night?
   [[0,'#00256400'],[.18,'#043177'],[.48,'#011633']]:
   [[0,'#93d3ff00'],[.2,'#559bce'],[.61,'#163e5d']])
  return bake(g,.035,true)
 }
 // Match the rolling ridges below the sky. The train runs in this valley.
 // The more distant tower stays on the peak when the bridge moves past it.
 function crossing(img,night,pine){
  const g=layer(350,1110)
  // Fill the spaces hidden by the old rail using adjacent foliage,
  // then register the crossarm, the wires and the pole on the same plane.
  g.drawImage(img,617,180,611,160,617,180,611,160)
  for(const [t,d] of [[360,382],[398,417],[433,451],[466,481]]){
   g.drawImage(img,617,t,113,d-t,617,t,132,d-t)
   g.drawImage(img,761,t,153,d-t,749,t,197,d-t)
   // Keep the painted pole at x1012 in every gap.
   g.drawImage(img,946,t,149,d-t,946,t,149,d-t)
   g.drawImage(img,1129,t,122,d-t,1095,t,133,d-t)
  }
  for(const [y,b] of [[340,360],[382,398],[417,433],[451,466],[481,486]]){
   g.save();g.translate(0,2*y);g.scale(1,-1)
   g.drawImage(g.canvas,267,y-(b-y),611,b-y,617,y-(b-y),611,b-y)
   g.restore()
  }
  g.globalCompositeOperation='destination-in'
  band(g,450,180,925,H,[[0,'transparent'],[.09,'black'],[1,'black']])
  const fade=g.createLinearGradient(617,0,1228,0)
  for(const [p,c] of [[0,'transparent'],[.075,'black'],[.95,'black'],[1,'transparent']])fade.addColorStop(p,c)
  g.fillStyle=fade;g.fillRect(450,0,925,H)
  g.globalCompositeOperation='source-over'
  for(const [x,y,w,h,k] of [
   [509,153,187,346,1],[596,173,159,322,0],[641,224,136,278,1],[679,262,124,235,0],
   [1154,244,143,254,1],[1204,207,137,286,0],[1266,139,183,364,1],[1352,161,178,338,0]
  ])pine(g,k,x,y,w,h)
  g.globalCompositeOperation='source-atop'
  band(g,350,0,1110,H,night?[[0,'#072c5b38'],[1,'#00163b79']]:
   [[0,'#77c2f400'],[.61,'#77c2f429'],[1,'#0527366b']])
  return bake(g,.097)
 }

 // Use the cool blue sky and the warm foliage as a matte at the tips of
 // the branches. The interior is always solid, including the shaded bark.
 function cut(img,night,x,y,w,h,outline,core){
  const g=canvas(w,h)
  g.save();g.translate(-x,-y)
  g.clip(new Path2D(outline))
  g.drawImage(img,0,0);g.restore()
  try{
   const image=g.getImageData(0,0,w,h),d=image.data
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=4*(j*w+i)
    if(!d[k+3])continue
    const green=d[k+1],b=d[k+2]
    const edge=night?Math.max((green*2.23-b+1)*.09,(48-b)/12):
      Math.max((green-b+15)/28-(b>190?2:0),(117-b)/24)
    d[k+3]*=clamp(Math.max(core(x+i,y+j),edge))
   }
   g.putImageData(image,0,0)
  }catch(e){if(e.name!=='SecurityError')throw e}
  return g.canvas
 }
 function firs(img,night){
  const fir=cut(img,night,492,46,153,294,
   `M570 46L573 53L585 70L601 76L587 93L618 105L598 125L622 140L603 150L634 165L610 183L641 201L620 220
    L630 230L624 232L637 238L633 246L645 252L639 263L628 257L632 270L620 261L634 282L642 285L637 288
    L645 300L633 294L641 314L623 306L642 328L636 326L644 340H492L492 326L505 317L495 317L509 307L499 308
    L523 284L507 295L512 284L495 291L501 282L492 285L507 260L528 246L511 248L521 236L505 241L513 231
    L502 234L512 213L516 207L529 200L530 185L508 155L536 138L526 119L536 96L553 89L547 75L560 69Z`,
   (x,y)=>Math.max((y-240)*.1,((y-70)*.17-Math.abs(x-571))*.23))
  const spruce=cut(img,night,1182,98,154,242,
   `M1265 101L1269 117L1275 119L1272 124L1282 128L1279 135L1275 129L1274 139L1299 158L1290 167L1302 181
    L1289 191L1308 196L1291 204L1300 210L1296 211L1311 220L1307 223L1321 234L1313 243L1305 235L1304 244
    L1293 235L1299 248L1309 252L1304 254L1319 264L1315 265L1332 276L1317 279L1320 285L1304 277L1321 300
    L1316 299L1334 316L1321 313L1336 340H1182L1198 322L1186 325L1193 313L1182 319L1194 292L1185 295
    L1196 280L1208 277L1205 273L1216 265L1236 252L1226 230L1215 222L1237 196L1224 188L1233 181L1243 168
    L1234 151L1259 132L1253 122Z`,
   (x,y)=>Math.max((y-247)*.1,((y-115)*.21-Math.abs(x-1265))*.25))
  // Each entry specifies the tip, visible spread, height and species.
  // A negative spread places the lit face on the other side.
  function pine(g,n,x,y,w,h){
   const b=n?spruce:fir
   g.save();g.translate(x,y)
   g.scale(w/b.width,h/b.height)
   g.drawImage(b,n?-83:-79,0)
   g.restore()
  }
  return pine
 }
 // Slopes falling away either side of the track. Use successively
 // larger trees, deeper shade and less blue air towards the viewer.
 function slopes(pine,night){
  const g=layer(-836,2*W)
  for(const [x,y,w,h,k] of [
   [-654,5,-374,482,1],[-429,75,278,416,0],[-229,12,247,476,0],[-43,79,239,420,1],
   [112,79,-204,422,0],[218,133,181,358,1],[347,99,217,404,0],[446,151,177,343,1],
   [524,84,181,410,1],[602,168,162,327,0],[669,243,150,247,1],[732,290,119,201,0],
   // Firs below the pass hide the reflected slivers of overhead line
   // that filled gaps between the original porch rails.
   [682,209,94,287,1],[705,228,108,270,0],[766,298,127,208,0],[827,324,111,181,1],
   [884,345,94,169,0],[942,341,112,183,1],[1002,330,118,188,0],[1079,292,139,216,1],
   [1112,263,134,228,1],[1219,178,187,316,1],[1325,82,218,414,0],[1383,158,171,337,1],
   [1480,81,204,408,1],[1614,155,-198,358,0],[1732,122,228,366,0],[1913,-22,338,510,1],
   [2114,38,304,454,0],[2361,-33,353,521,0]
  ])pine(g,k,x,y,w,h)
  g.globalCompositeOperation='source-atop'
  band(g,-836,0,2*W,486,night?[[0,'#09468b52'],[1,'#011130ac']]:
   [[0,'#53ade471'],[.57,'#3f94b552'],[1,'#022539ad']])
  return bake(g,.19)
 }
 function stand(pine,night){
  const g=layer(-836,2*W)
  for(const [x,y,w,h,k] of [
   [-657,-52,418,567,1],[-445,44,249,445,0],[-222,-136,341,625,0],
   [-38,19,215,473,1],[111,112,230,386,1],[213,-61,313,556,0],
   [354,136,223,362,1],[458,48,224,444,0],[559,204,203,291,1],
   [1370,192,235,319,1],[1484,6,253,496,0],[1558,154,230,350,1],
   [1690,-89,292,590,1],[1870,13,344,476,0],[2073,-121,362,615,1],
   [2288,-9,339,515,0],[2491,-21,241,539,1]
  ])pine(g,k,x,y,w,h)
  g.globalCompositeOperation='source-atop'
  band(g,-836,0,2*W,486,night?[[0,'#0525540c'],[1,'#00092572']]:
   [[0,'#19395910'],[.4,'#23506614'],[1,'#001b3191']])
  return bake(g,.345)
 }
 // Closest to the porch are two old cedars. Each has one continuous
 // trunk, including the part visible through the slats at the bottom.
 function cedars(img,night){
  const trunk=cut(img,night,203,62,334,278,
   `M218 62H414L438 82L479 97L490 98L515 101L504 129L475 133L434 111L412 105L402 110L405 115L401 121
    L405 131L396 126L399 135L411 142L416 141L420 145L430 145L428 149L439 155L431 151L444 162L456 161
    L452 165L461 166L467 171L456 169L470 177L484 181L477 184L464 180L476 188L465 187L467 193L460 188
    L463 201L455 195L452 191L450 202L444 193L443 208L438 202L433 192L426 197L422 190L421 182L415 178
    L412 198L408 190L404 199L402 185L396 177L395 188L391 181L387 192L382 181L379 173L375 182L370 178
    L365 186L356 175L353 189L347 177L344 184L338 180L338 218L353 227L371 233L381 237L385 241L397 235
    L403 237L404 233L410 231L415 236L409 238L421 239L429 246L439 242L435 248L445 245L452 252L456 251
    L465 262L473 262L468 267L479 266L483 271L494 269L492 274L504 274L509 280L522 282L521 288L511 290
    L520 298L507 296L508 302L494 292L498 308L490 302L489 318L483 310L474 297L475 304L466 298L465 289
    L458 305L453 298L450 290L447 299L438 283L436 295L430 289L426 277L421 286L416 282L414 273L407 284
    L401 275L397 276L390 262L386 255L380 266L378 258L373 265L367 250L362 252L357 244L339 230L338 340H272
    L275 183L259 194L253 183L230 207L223 194L207 191L218 167L252 149L269 145L277 113L279 105L247 125
    L242 109L226 115L217 98Z`,
   (x,y)=>Math.max((380-x)*.1,(y-142)*.15))
  const limb=cut(img,night,1162,62,262,201,
   `M1395 62H1424V137L1393 170L1381 186L1373 176L1367 201L1356 194L1350 211L1328 228L1317 214L1304 240
    L1270 255L1278 237L1328 199L1351 180L1374 153L1381 132L1362 154L1353 137L1340 160L1334 131L1323 139
    L1323 123L1300 134L1291 125L1348 82L1343 71L1294 94L1289 85L1276 92L1253 83L1237 105L1232 91L1205 98
    L1214 83L1172 84L1162 69L1207 62Z`,
   (x,y)=>x>1388?1:0)
  const left=layer(-565,905)
  left.save();left.translate(-108,-15);left.scale(1.28,1.56)
  left.translate(-305,-62)
  left.save();left.translate(275,208);left.rotate(.17);left.scale(-.94,.71)
  left.drawImage(trunk,136,147,198,131,-4,-8,198,131)
  left.restore()
  left.save();left.translate(276,150);left.rotate(-.13);left.scale(-.81,.87)
  left.drawImage(trunk,136,0,198,142,-10,-88,198,142)
  left.restore()
  left.globalCompositeOperation='source-atop'
  left.fillStyle=night?'#0211246e':'#00273b52';left.fillRect(-64,0,460,395)
  left.globalCompositeOperation='source-over'
  left.drawImage(trunk,203,62)
  left.drawImage(trunk,69,217,66,61,272,339,66,57)
  left.restore()
  const right=layer(1326,957)
  right.save();right.translate(1803,7);right.scale(1.14,1.55)
  right.save();right.translate(-305,-62)
  right.drawImage(trunk,136,0,198,278,329,60,198,278)
  right.restore()
  right.save();right.scale(-1,1)
  right.drawImage(trunk,0,0,135,278,-102,0,135,278)
  right.drawImage(trunk,69,217,66,61,-33,277,66,57)
  right.restore()
  right.drawImage(limb,-269,-28)
  // A low shaded spray reaches across the nearer sunlit firs.
  right.save();right.translate(-29,119);right.rotate(-.12);right.scale(-.98,.95)
  right.drawImage(trunk,136,147,198,131,-7,-9,198,131)
  right.restore()
  right.save();right.rotate(.03)
  right.drawImage(limb,-215,-16,218,405)
  right.restore()
  right.restore()
  return [bake(left,.62),bake(right,.565)]
 }
 const cache=new WeakMap(),refinedCache=new WeakMap()
 function build(img,refined){
  if(refined){
   if(!refinedCache.has(img)){
    const night=img.key==='deck-night'
    refinedCache.set(img,{...DeckView.build(night),canopy:DeckTrees.build(night),refined:true})
   }
   return refinedCache.get(img)
  }
  if(cache.has(img))return cache.get(img)
  const night=img.key==='deck-night'
  const pine=firs(img,night)
  const art={sky:skyline(img,night),pass:crossing(img,night,pine),canopy:[slopes(pine,night),stand(pine,night),...cedars(img,night)]}
  cache.set(img,art)
  return art
 }
 // The same view a piece at a time. True when there was something to paint.
 function ahead(img){
  if(refinedCache.has(img))return false
  const night=img.key==='deck-night'
  if(!DeckTrees.ahead(night)&&!DeckView.ahead(night))build(img,true)
  return true
 }
 function draw(c,art,s,v,t,night,dawn,details,flight){
  // Camera travel on screen is 1:1 for the deck. Compensate for the
  // rest of its motion on each more distant plane. Do not use the
  // player’s coordinates here, or the trees move in a stationary shot.
  const camera=(v.viewCenter??960)-960
  function show(layer){
   const dx=snap(camera*(1-layer.speed))
   c.drawImage(layer.tile,layer.left+dx,0,layer.width,279)
   return 480+dx
  }
  c.save();c.imageSmoothingEnabled=false
  const peak=show(art.sky)
  // From the deck and through the binoculars, the towers and the cable keep
  // to whole pixels, among firs of the bare slope's own colours.
  const sharp=v.optics||art.refined&&details&&s.room==='deck'
  const soil=sharp&&((art.soil??={})[c.getTransform().d]??={}),mast=[peak+624,127]
  if(soil)soil.relay??=SceneRaster.slope(c,mast[0]-19,mast[1]-20,22)
  // Normal play sees a single room's width. The wide camera and the
  // transition canvas can also see beyond the moving panorama. Continue
  // only the outer sky behind those trees, never the tower or bridge.
  const l=art.sky.left+peak-480,r=l+art.sky.width
  if(l>0||r<1920){
   c.save()
   const left=l>0,edge=left?l:r
   c.translate(2*edge,0);c.scale(-1,1)
   const w=left?l:1920-r,u=Math.round(w*SceneRaster.scale)
   c.drawImage(art.sky.tile,left?0:art.sky.tile.width-u,0,u,art.sky.tile.height,
    left?l:r-w,0,w,279)
   c.restore()
  }
  if(art.refined)DeckView.shimmer(c,s,t,night,peak-480)
  WeatherArt.deck(c,s,t,night,peak,0,v.air)
  if(Aurora.active(s,night)){
   Aurora.sky(c,peak-710,-32,2410,174,s.calm?0:t,1-s.rain*.5)
  }
  if(details){
   c.save();c.translate(peak,0)
   Relay.ridge(c,s,t,night,dawn,sharp)
   c.restore()
   if(soil)SceneRaster.thicket(c,...mast,19,20,soil.relay)
  }
  // The lamps of anyone who has answered 94.7. The far bank sits behind
  // the cutting in the refined view. The earlier one has a nearer slope.
  const answered=(offset,place)=>{
   if(!details||!s.discover?.answers)return
   c.save();c.translate(offset,0);window.Neighbors?.lamps(c,s,night,place);c.restore()
  }
  if(art.refined)answered(peak,'deck')
  const bridge=show(art.pass)
  const camp=soil&&CedarOverlook.camp(s)
  if(camp)soil.west??=SceneRaster.slope(c,bridge+camp.x-20,camp.y-20,22)
  if(!art.refined)answered(bridge,'grove')
  if(details){
   c.save();c.translate(bridge,0)
   CedarOverlook.west(c,s,t,night,sharp)
   if(camp)SceneRaster.thicket(c,camp.x,camp.y,17,17,soil.west)
   ValleyRail(c,s,v)
   c.restore()
   if(flight)flight(peak)
   if(!v.print)window.ValleyMeteors?.(c,s,t,peak+423,night)
   window.CedarLift?.pass(c,s,v,t,night,dawn,bridge,sharp)
  }
  WeatherArt.deck(c,s,t,night,bridge,1,v.air)
  for(const part of art.canopy){
   const offset=show(part)-480
   if(art.refined)DeckTrees.sway(c,part,offset,s,t)
   if(part===art.canopy[0])WeatherArt.deck(c,s,t,night,bridge,2,v.air)
  }
  c.restore()
 }
 return {build,ahead,draw,firs}
})()
