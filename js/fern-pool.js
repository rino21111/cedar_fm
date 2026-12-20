/* Still jade at the edges, a broken column of reflected sky, and a
   shallow fan of gravel. Native coordinates also used by the swimmer. */
window.FernPool=(()=>{
 'use strict'
 const {round,sin,cos,abs,min,max,sqrt,floor}=Math
 const noise=i=>abs(sin(i*25.16+3.1)*7113.47)%1
 const bank=[[143,342],[258,337],[410,331],[485,325],[752,325],[930,333]]
 const lip=[[143,354],[166,397],[195,432],[242,455],[259,497],[283,506],[312,514],[382,518],[470,520],[573,521],[649,519],[732,515],[797,514],[834,490],[849,472],[869,444],[893,405],[923,382],[930,338]]
 function trace(points){
  const line=new Int16Array(1280)
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[end,k]=points[i]
   for(let u=x;u<end;u++)line[u]=round(y+(k-y)*(u-x)/(end-x))
  }
  return line
 }
 const rim=trace(bank),beach=trace(lip)
 for(let x=258;x<803;x++)beach[x]+=round(1.25*sin(x*.082)+.6*cos(x*.21))
 function inside(x,y,pad=0){
  return x>=149&&x<927&&y>rim[x]+pad&&y<beach[x]-pad
 }
 // Cache a contour for both the static paint and all the moving detail.
 const bed=new Path2D()
 for(let x=144;x<929;x++){
  const depth=beach[x]-rim[x]+(x>282&&x<790?9:0)
  if(depth>0)bed.rect(x,rim[x],1,depth)
 }
 function wash(g,a,b,stops){
  const c=g.createLinearGradient(0,a,0,b)
  for(const [p,color] of stops)c.addColorStop(p,color)
  return c
 }
 function paint(g,source){
  const {box,dot,oval}=SceneRaster.pens(g)
  const mirror=document.createElement('canvas')
  mirror.width=1280;mirror.height=344
  mirror.getContext('2d').drawImage(g.canvas,0,0)
  g.save();g.clip(bed)
  // Preserve the pool's caustics below the water, as on the lake. Group
  // the high frequency marks into broader pools of light and deep shade.
  const jade=wash(g,324,523,[[0,'#103a63af'],[.15,'#09537895'],[.43,'#057477ad'],
   [.60,'#07a39190'],[.77,'#4cc6a485'],[.86,'#73bc9c54'],[1,'#d99b64c7']])
  box(140,324,791,204,jade)
  // Reflect the actual firs and the wet cliff. Step the reflected
  // columns down from their own bank, breaking them up towards shore.
  for(let x=146;x<929;){
   const w=17+floor(noise(x)*34)
   const sy=rim[x]-1
   for(let j=1;j<104;){
    const sway=round((sin(3.43*j)+.6*cos(x*.08+j))*(2+j*.14))
    const h=1+floor(noise(x+j)*3)
    g.globalAlpha=(1-j/104)*(.19+.25*noise(j+8))
    g.drawImage(mirror,x,sy-round(j*1.14),w,2,x+sway,sy+j,w+2,h)
    j+=h+floor(noise(j+x*4)*(1+j/24))
   }
   x+=w
  }
  g.globalAlpha=1
  // The white water casts a tapered streak. The old blue marks stay
  // visible around the edge, and the greens return in the foreground.
  for(let i=0;i<180;i++){
   const v=noise(i+143)**1.37,h=1+round(v)
   const x=630+(noise(i+541)-.5)*(137-62*v)+sin(i*2)*5
   const y=325+v*117
   g.globalAlpha=(1-v)*(.18+noise(i)*.6)
   const w=5+round(27*noise(i+24))
   box(x-w/2,y,w,h,i%4?'#c5f7ff':'#f9ffff')
   if(i%3)dot(x-w/3,y+2,'#8de9ff',w*.56)
  }
  g.globalAlpha=1
  // Disconnected runs of pigment and small stepped crests leave space
  // for the wake of a swimmer. Darker runs sit below the reflected light.
  for(let i=0;i<535;i++){
   const x=137+noise(i)*780,y=328+noise(i+18)*140
   const h=y>405?2:1,w=4+noise(i+137)*(i%4?24:67)
   const c=i%3===0?'#04274b44':y<408?'#84e9fb50':'#9ffaac54'
   box(x,y,w,h,c)
   if(w>17){
    dot(x-w*.33,y+h,c,w*.4)
    dot(x+w*.86,y-1,c,w*.42)
   }
  }
  // Channels between the pebbles catch a fan of refracted sunlight.
  g.globalAlpha=.37
  g.drawImage(source,166,431,731,75,166,431,731,75)
  g.globalAlpha=1
  for(let i=0;i<92;i++){
   const x=round(258+noise(i+53)*541),y=round(beach[x]-9-noise(i)*44)
   if(!inside(x,y,5))continue
   const w=1+round(noise(i+4)*4)
   dot(x-w,y+2,'#1449594e',w*3)
   oval(x,y,w,1+round(w*.18),i%3?'#1e636493':'#7e673c9e')
   dot(x-w+1,y-1,'#e6eaafbe',w)
  }
  const wet=wash(g,498,530,[[0,'#86c58b00'],[.34,'#e0b57241'],[.9,'#c47b4a'],[1,'#ae643a99']])
  for(let x=265;x<808;x++){
   const b=beach[x]
   box(x,b-12,1,20,wet)
   const drift=round(sin(x*.079)+.6*sin(x*.37))
   box(x,b-2,1,7+drift,'#c88353bb')
   if(cos(x*.11)+sin(x*.39)>.15)dot(x,b+5+drift,'#87443462')
   if(cos(x*.18)>.61)dot(x,b+3+drift,'#efb676')
  }
  g.restore()
 }
 // Very small near-shore run-up. Each point changes phase along its
 // contour. A slower second front breaks up the leading edge.
 function swash(g,t,night,energy){
  const {dot,box}=SceneRaster.pens(g)
  const sand=night?'#426681':'#e2c07a',foam=night?'#76c3ee':'#fff9d2'
  for(let x=270;x<802;){
   const v=sin(x*.022-t*2.24)+.45*sin(x*.061+t*1.45)
   const y=beach[x]+round(2.2*v*energy)
   let end=x+1
   while(end<802&&end<x+4&&beach[end]===beach[x])end++
   const w=end-x,f=sin(x*.25+t*2.2)+.49*sin(x*.79-t)
   g.globalAlpha=.31
   box(x,y-7,w,6,sand)
   g.globalAlpha=.57
   box(x,y-2,w,2,night?'#31658d':'#6fae99')
   g.globalAlpha=.69+.18*v
   if(f>-.86)dot(x,y,foam,w)
   if(f>.11)dot(x,y-1,foam,w)
   if(f>.8)dot(x,y+1,foam,w)
   if(f>1.1)dot(x-3,y-3,foam,2)
   if(f>-.3){
    g.globalAlpha=.32
    dot(x,y-7-round(2*sin(x*.08-t*1.7)),foam,w)
   }
   x=end
  }
  g.globalAlpha=1
 }
 function animate(g,base,t,night,air,rain,windowView){
  const {dot}=SceneRaster.pens(g)
  const energy=1-.78*(air.still||0)
  const light=energy*(1-.9*rain)*(1-.65*(air.fog||0))*(night?.37:1)
  const white=night?'#bcddff':'#fdfff2'
  g.save();g.imageSmoothingEnabled=false
  // Advect the reflected light, sampling only water. The basin and
  // the banks have no independent lateral movement.
  for(let i=0;i<184;i++){
   const x=round(158+noise(i+15)*726),y=round(329+noise(i+96)**1.46*166)
   const w=round(10+noise(i)*46),h=y>389&&i%3?2:1
   if(windowView&&(x<275||x+w>811||y>378)||!inside(x-5,y,3)||!inside(x+w+5,y,3))continue
   const phase=sin(t*(1.64+noise(i+59))+i*2.16)
   g.globalAlpha=.75*abs(phase)*energy
   g.drawImage(base,x,y,w,h,x+round(phase*4),y,w,h)
   if(i%4===1&&phase>.34){
    g.globalAlpha=light*(phase-.34)
    dot(x,y,white,w*.31)
   }
  }
  // Each fall sends out low spreading arcs with gaps in their crests.
  for(const [cx,radius] of [[568,86],[630,129],[685,81]]){
   for(let j=0;j<4;j++){
    const u=(t*.34+cx*.043+j*.25)%1
    const r=(.17+u)*radius
    for(let i=0;i<29;i++){
     const z=i/14-1,crest=cos(i*2.25+t*2.6+j*3)
     if(crest<-.63)continue
     const x=cx+z*r,y=325+sqrt(1-z*z)*r*.23
     g.globalAlpha=(1-u)*(.47+.29*crest)
     dot(x,y,night?'#547897':'#9de9ef',r*.069+2)
     if(crest>.34)dot(x+2,y-1,white,r*.042)
    }
   }
  }
  for(let i=0;i<93;i++){
   const a=sin(t*(1.93+noise(i+43))+i*21)
   if(a<.62)continue
   const x=round(i%3?199+noise(i+122)*659:620+noise(i+95)*93)
   const y=round(327+noise(i+82)*144)
   if(!inside(x,y,6)||windowView&&(y>375||x<276||x>799))continue
   g.globalAlpha=(a-.62)*2.5*light
   dot(x-4,y,white,8)
   if(i%3===0){
    dot(x-1,y+1,white,3)
    g.fillStyle=white;g.fillRect(x,y-3,1,7)
   }
  }
  if(!windowView)swash(g,t,night,energy)
  g.restore()
 }
 return {paint,animate}
})()
