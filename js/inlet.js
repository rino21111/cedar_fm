/* On the east slope the trail runs downhill to the right. The view faces
   across the inlet. Everything below is registered to the camera, not the
   position of a walker or their dog. The fence and bench stay on the path. */
window.Inlet=(()=>{
 'use strict'
 const {snap,scale}=SceneRaster
 const clamp=x=>Math.min(1,Math.max(0,x))
 const scenery=new Map()
 function sheet(w,h){
  const el=document.createElement('canvas')
  el.width=Math.round(w*scale);el.height=Math.round(h*scale)
  const g=el.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  g.imageSmoothingEnabled=false
  return g
 }
 // Keep the tips of the canopy. The open center stops just above the
 // timber seat and the rail on either side.
 function clearSky(g){
  const frame=g.getImageData(0,0,g.canvas.width,Math.ceil(304*scale)),p=frame.data
  for(let j=0;j<frame.height;j++){
   const y=j/scale
   for(let i=0;i<frame.width;i++){
    const x=i/scale-240
    if(x<195||x>798)continue
    if(y>302||y>272&&x>387&&x<582)continue
    const k=(j*frame.width+i)*4,R=p[k],G=p[k+1],B=p[k+2]
    const edge=clamp(Math.min((x-195)/31,(795-x)/42))
    let ink=clamp(Math.max((G-B-4)/19,(89-B)/31,(R-B-12)/22))
    if(y<240&&x>274&&x<731){
     // Branches at the top and the two edge trunks are part of the
     // frame. The old far stand and ridge have no part in this angle.
     if(y>115&&x>327&&x<686)ink*=clamp((y-222)/20)
     else if(x>433&&x<550||x>332&&x<688&&y>98||x>365&&x<678&&y>76)ink=0
     if(x>542&&x<689&&y>66&&y<179)ink=0
    }
    if(x>618&&x<652&&y>46&&y<94||x>640&&x<728&&y>130&&y<236)ink=0
    if(y>236){
     const wood=clamp((R-G+9)/14)*clamp((R-B-6)/22)
     ink=Math.max(ink,wood,clamp((y-268)/34))
    }
    p[k+3]=Math.round(255*(1-edge*(1-ink)))
   }
  }
  SceneRaster.sweep(frame,60,(i,j)=>i/scale>435&&i/scale<1038&&j/scale<272)
  SceneRaster.sweep(frame,170,(i,j)=>i/scale>690&&i/scale<880&&j/scale>225&&j/scale<276)
  g.putImageData(frame,0,0)
 }
 // Extend the skyline to either side of the headland. Shore and reflected
 // trees share one plane. The distant clouds and crags drift behind them.
 function build(){
  const img=Scene.art('cove')
  const far=sheet(1920,322)
  const skyline=SceneRaster.prepare(Scene.art('inlet-sky'),1412,418)
  // Place the point to the right of the headland. Outer strips are only
  // visible deep through the near forest at narrow portrait widths.
  far.fillStyle='#167eaa';far.fillRect(0,0,1920,322)
  for(const n of [-1,0,1]){
   far.save()
   far.translate(426+(n===1?2118:0),-76.5)
   if(n)far.scale(-1,1)
   far.drawImage(skyline,0,0,1059,313.5)
   far.drawImage(skyline,0,390,1412,28,0,313.5,1059,86)
   far.restore()
  }
  const coast=sheet(1920,322)
  // This plate is masked below. An opaque backing store discards the
  // mask on putImageData and exposes the whole rectangle over the sky.
  const a=SceneRaster.prepare(img,1072,487,null,true)
  const c=a.getContext('2d'),f=c.getImageData(0,0,a.width,a.height),p=f.data
  for(let j=0;j<f.height;j++){
   const y=j*941/f.height
   for(let i=0;i<f.width;i++){
    const k=4*(j*f.width+i),x=i*1672/f.width
    const R=p[k],G=p[k+1],B=p[k+2]
    const base=Math.min(417,76+x*.248)
    const foliage=clamp(Math.max((G-B-2)/32,(128-B)/34,(R-B-7)/24))
    const alpha=clamp((1460-x)/85)*clamp((x-4)/85)*
     (y<base-154?0:Math.max(y<390&&x>1360?0:foliage,clamp((y-base-7)/37)))
    p[k+3]=Math.round(255*alpha)
   }
  }
  c.putImageData(f,0,0)
  // The wooded headland stops short of the right-hand bank. Fade the
  // overlapping open water instead of repeating its sun glints.
  coast.imageSmoothingEnabled=true
  coast.drawImage(a,363,0,804,365.25)
  const farPines=sheet(1920,322),closePines=sheet(1920,322)
  const pine=DeckValley.firs(Scene.art('deck'),false)
  for(const [g,level] of [[farPines,0],[closePines,1]]){
   let x=150,i=0
   while(x<1720){
    const edge=Math.min(1,Math.abs((x-965)/337))
    const z=Math.sin(i*1.417+level)
    const y=level?266-137*edge*edge+z*28:231-edge*112+z*16
    const h=326-y,w=h*(.43+.06*Math.sin(i*11))
    pine(g,i%3===0,x,Math.round(y),i%5===1?-w:w,h)
    x+=w*(.43+.16*Math.sin(i*29));i++
   }
   g.globalCompositeOperation='source-atop'
   g.fillStyle=level?'#032c4540':'#6098ab70';g.fillRect(0,0,1920,322)
  }
  return {sky:far,coast,back:farPines,near:closePines}
 }
 // At the top of the walk only a sliver of the cove is visible. Cut
 // around the pole, wires and individual needles of the driveway trees.
 function gap(g){
  const frame=g.getImageData(0,0,258,342),p=frame.data
  for(let j=139;j<342;j++)for(let i=38;i<238;i++){
   const x=i/scale,y=j/scale,k=(j*258+i)*4
   const R=p[k],G=p[k+1],B=p[k+2]
   if(x>=152&&x<=164)continue
   const opening=clamp((y-105)/20)*clamp((248-y)/18)*clamp((x-29)/14)*clamp((177-x)/9)
   const ink=clamp(Math.max((G-B+6)/22,(97-B)/24,(R-B)/15))*(y<150?1-SceneRaster.air(R,G,B):1)
   p[k+3]=Math.round(255*(1-opening*(1-ink)))
  }
  SceneRaster.sweep(frame,90,(i,j)=>j/scale>100&&j/scale<205)
  g.putImageData(frame,0,0)
 }
 function planes(refined){
  if(!scenery.has(refined))scenery.set(refined,refined?TrailView.planes():build())
  return scenery.get(refined)
 }
 const ahead=()=>!scenery.has(true)&&TrailView.ahead()
 // The same inlet, seen past the driveway.
 const beside=()=>{
  if(scenery.has(false))return false
  planes(false);return true
 }
 // Snap the viewport once, then move each stand of trees in screen
 // pixels. Rounding the whole translation separately for each plane
 // makes slow scenery rock back and forth at fractional display scales.
 function trailOffsets(camera,left){
  const origin=snap(left)-snap(left-camera)
  const lake=origin-snap(camera*.025)
  // Paint the island after the ripples, but give it exactly the same
  // anchor. The trees down the slope pass in front of the open water.
  return {sky:lake,coast:lake,back:origin-snap(camera*.19),near:origin-snap(camera*.44)}
 }
 const order=['sky','coast','back','near']
 function draw(g,s,v,t,night){
  const yard=s.room==='yard'
  // The redrawn driveway paints its hills on the plate. Hold the lake
  // still against them, so it can't slide out from under its own shore.
  const camera=yard?(s.yardArt==='refined'?0:((v.viewCenter??771)-771)*.86):(v.viewCenter??720)-720
  const m=s.minute,dusk=night?1:clamp(Math.max((m-1064)/46,(373-m)/48))
  const lights=Aurora.active(s,night)
  const refined=!yard&&s.trailArt==='refined'
  const offsets=refined?trailOffsets(camera,v.viewLeft??0):
   {sky:camera*.965,coast:camera*.855,back:camera*.58,near:camera*.31}
  const glowX=snap(460+offsets.sky)
  g.save();g.imageSmoothingEnabled=false
  if(yard){
   g.beginPath();g.rect(774,101,166,156);g.clip()
   g.translate(233,37);g.scale(.81,.81)
  }
  const layers=planes(refined)
  for(const key of order){
   const layer=layers[key]
   const start=snap(-240+offsets[key])
   g.drawImage(layer.canvas,start,0,1920,322)
   if(refined&&key==='sky'){
    g.save();g.translate(start,0);g.scale(.75,.75)
    BeachShore.shimmer(g,layer.canvas,640,204,s,t,night,true)
    g.restore()
   }
   WeatherArt.inlet(g,s,t,night,key,offsets[key])
   if(lights&&key==='sky')Aurora.water(g,glowX,149,560,89,s.calm?0:t,1-.45*s.rain)
   if(!refined&&key==='coast'&&!s.calm&&s.rain<.65){
    const water=s.air||ValleyDay.at(s)
    // Points of sunlight follow the reflection, behind the near pines.
    g.fillStyle=night?'#7fbcff':'#fffddd'
    for(let i=0;i<30;i++){
     const a=clamp(4*Math.sin(i*93+t*(1.8+i%5*.31))-3.35)
     if(!a)continue
     const x=snap(869+offsets.sky+Math.sin(i*9.11)*86)
     const y=snap(157+(i*17.7)%51)
     g.globalAlpha=a*(1-s.rain)*(1-.9*water.still)*(1-water.fog);g.fillRect(x-2.25,y,5.25,.75)
     if(i%4===0)g.fillRect(x,y-1.5,.75,3.75)
    }
    g.globalAlpha=1
   }
  }
  // The driveway around it takes the moonlight pass. One blue multiply
  // here would leave the island olive and the water bright.
  if(dusk&&yard)WeatherArt.moonlight(g,0,-120,1440,560,dusk)
  else if(dusk){
   g.globalAlpha=dusk
   g.globalCompositeOperation='multiply'
   g.fillStyle='#354a87';g.fillRect(0,0,1440,320)
   g.globalCompositeOperation='source-over'
   g.fillStyle='#060e342f';g.fillRect(0,0,1440,320)
  }
  if(lights&&!yard)Aurora.sky(g,glowX,-8,560,79,s.calm?0:t,1-.45*s.rain)
  if(night&&s.rain<.25){
   g.fillStyle='#f9efcd'
   for(let i=0;i<76;i++){
    g.globalAlpha=.55+.31*Math.sin(t+i)
    g.fillRect(snap(720+offsets.sky+Math.sin(i*17)*560),Math.round(35+Math.sin(i*97)*33),1.5,1.5)
   }
  }
  g.restore()
 }
 function release(){
  for(const layers of scenery.values())for(const key of order)SceneRaster.release(layers[key].canvas)
  scenery.clear()
 }
 return {draw,clearSky,gap,release,ahead,beside}
})()
