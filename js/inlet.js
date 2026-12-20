/* On the east slope the trail runs downhill to the right. The view faces
   across the inlet. Everything below is registered to the camera, not the
   position of a walker or their dog. The fence and bench stay on the path. */
window.Inlet=(()=>{
 'use strict'
 const {snap,scale}=SceneRaster
 const clamp=x=>Math.min(1,Math.max(0,x))
 let scenery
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
    if(x>618&&x<652&&y>46&&y<94)ink=0
    if(y>236){
     const wood=clamp((R-G+9)/14)*clamp((R-B-6)/22)
     ink=Math.max(ink,wood,clamp((y-268)/34))
    }
    p[k+3]=Math.round(255*(1-edge*(1-ink)))
   }
  }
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
  return [[far,.035],[coast,.145],[farPines,.42],[closePines,.69]]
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
   const ink=clamp(Math.max((G-B+6)/22,(97-B)/24,(R-B)/15))
   p[k+3]=Math.round(255*(1-opening*(1-ink)))
  }
  g.putImageData(frame,0,0)
 }
 function planes(){
  return scenery??=build()
 }
 function draw(g,s,v,t,night){
  const yard=s.room==='yard'
  const camera=yard?((v.viewCenter??771)-771)*.86:(v.viewCenter??720)-720
  const m=s.minute,dusk=night?1:clamp(Math.max((m-1064)/46,(373-m)/48))
  const lights=Aurora.active(s,night)
  const glowX=snap(460+camera*.965)
  g.save();g.imageSmoothingEnabled=false
  if(yard){
   g.beginPath();g.rect(774,101,166,156);g.clip()
   g.translate(233,37);g.scale(.81,.81)
  }
  const refined=!yard&&s.trailArt==='refined'
  const layers=refined?TrailView.planes():planes()
  for(const [layer,speed] of layers){
   const start=snap(-240+camera*(1-speed))
   g.drawImage(layer.canvas,start,0,1920,322)
   if(refined&&speed===.035){
    g.save();g.translate(start,0);g.scale(.75,.75)
    BeachShore.shimmer(g,layer.canvas,640,204,s,t,night,true)
    g.restore()
   }
   WeatherArt.inlet(g,s,t,night,camera,speed)
   if(lights&&speed===.035)Aurora.water(g,glowX,149,560,89,s.calm?0:t,1-.45*s.rain)
   if(!refined&&speed===.145&&!s.calm&&s.rain<.65){
    const water=ValleyDay.at(s)
    // Points of sunlight follow the reflection, behind the near pines.
    g.fillStyle=night?'#7fbcff':'#fffddd'
    for(let i=0;i<30;i++){
     const a=clamp(4*Math.sin(i*93+t*(1.8+i%5*.31))-3.35)
     if(!a)continue
     const x=snap(869+camera*.965+Math.sin(i*9.11)*86)
     const y=snap(157+(i*17.7)%51)
     g.globalAlpha=a*(1-s.rain)*(1-.9*water.still)*(1-water.fog);g.fillRect(x-2.25,y,5.25,.75)
     if(i%4===0)g.fillRect(x,y-1.5,.75,3.75)
    }
    g.globalAlpha=1
   }
  }
  if(dusk){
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
    g.fillRect(snap(720+camera*.965+Math.sin(i*17)*560),Math.round(35+Math.sin(i*97)*33),1.5,1.5)
   }
  }
  g.restore()
 }
 return {draw,clearSky,gap}
})()
