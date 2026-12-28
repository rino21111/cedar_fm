/* The entire room is composed on one grid. Movement and hit areas
   stay in 960 × 540 world coordinates, including on a narrow phone. */
window.SceneRaster=(()=>{
 'use strict'
 const width=1280,height=720
 const scale=width/960
 const snap=x=>Math.round(x*scale)/scale
 // A loaded PNG can be drawn on canvas even on browsers where the
 // optional decode() promise rejects. Listen before assigning src, and
 // retry a dropped transfer once without reusing its cached response.
 // On a slow line, twenty paintings at once all arrive last and none of them
 // in time. Four at a time each come through whole, and the latest one asked
 // for goes next: it's the one somebody is waiting to see.
 const waiting=[],progress={done:0,asked:0,tell:null}
 let loading=0
 function nextImage(){
  // Things for later go two at a time, so they leave room on the line.
  while(waiting.length&&loading<(waiting.at(-1).spare?2:4)){loading++;waiting.pop().start()}
 }
 // Asked for again while it waits in line: somebody needs it now.
 function hurry(image){
  const i=waiting.findIndex(w=>w.image===image)
  if(i<0)return
  const [w]=waiting.splice(i,1)
  w.spare=false;waiting.push(w);nextImage()
 }
 function loadImage(image,file,spare=false){
  progress.asked++
  const src=asset(file)
  return new Promise((resolve,reject)=>{
   let timer,attempt=0
   function finish(ok){
    clearTimeout(timer)
    image.onload=image.onerror=null
    if(!ok&&!attempt++&&!src.startsWith('data:')){start();return}
    loading--;progress.done++
    progress.tell?.(progress.done,progress.asked)
    if(ok)resolve(image)
    else reject(new Error('Could not load '+file))
    nextImage()
   }
   function start(){
    image.onload=()=>finish(image.naturalWidth>0)
    image.onerror=()=>finish(false)
    timer=setTimeout(()=>finish(false),90000)
    image.src=attempt?src+(src.includes('?')?'&':'?')+'retry='+Date.now():src
   }
   waiting[spare?'unshift':'push']({image,start,spare});nextImage()
  })
 }
 // Recover a little contrast on the ink edges after sampling the painting.
 // Cap the correction near highlights and deep shadows to avoid bright rims.
 // Both paintings and animation frames are prepared once on the same grid.
 function prepare(image,width,height,crop,transparent=false){
  const tile=document.createElement('canvas')
  tile.width=width
  tile.height=height
  const g=tile.getContext('2d',{alpha:!!crop||transparent,willReadFrequently:true})
  // Average tiny details on the way down. On the way up, keep the original
  // clusters of painted pixels intact, including the ink on the window frames.
  const enlarge=!crop&&width>=(image.naturalWidth||image.width)
  g.imageSmoothingEnabled=!enlarge
  g.imageSmoothingQuality=(crop||width<1000||transparent)?'high':'low'
  if(crop)g.drawImage(image,...crop,0,0,width,height)
  else g.drawImage(image,0,0,width,height)
  let pixels
  try{pixels=g.getImageData(0,0,width,height)}
  catch(e){
   // Browsers can restrict pixel access when opening the raw source via file:.
   if(e.name==='SecurityError')return tile
   throw e
  }
  const dst=pixels.data,src=dst.slice(),stride=width*4
  const contrast=enlarge?.135:.17
  for(let y=1;y<height-1;y++){
   const end=(y+1)*stride-4
   for(let i=y*stride+4;i<end;i+=4){
    if(crop||transparent){
     // Refine sprite edges, retaining soft foliage on transparent scenery.
     const alpha=src[i+3]
     if(alpha===0)continue
     if(crop)dst[i+3]=128+(alpha-128)*1.26
     if(alpha<240||src[i-1]<200||src[i+7]<200||
        src[i-stride+3]<200||src[i+stride+3]<200)continue
    }
    for(let j=i;j<i+3;j++){
     const v=src[j],sum=src[j-4]+src[j+4]+src[j-stride]+src[j+stride]
     dst[j]=v+Math.max(-16,Math.min(16,(4*v-sum)*contrast))
    }
   }
  }
  g.putImageData(pixels,0,0)
  return tile
 }

 // Register each drawing at the feet. The light buffer can mirror a cel
 // for the other direction while keeping the exact same pixels.
 function cel(image,crop,anchorX,anchorY,scale){
  const [x,y,w,h]=crop
  let tile
  return function draw(ctx){
   const {a,d,e,f}=ctx.getTransform()
   const sx=scale*Math.abs(a),sy=scale*d
   const width=Math.max(1,Math.round(w*sx)),height=Math.max(1,Math.round(h*sy))
   if(!tile||tile.width!==width||tile.height!==height)tile=prepare(image,width,height,crop)
   ctx.save()
   ctx.setTransform(Math.sign(a),0,0,1,Math.round(e),Math.round(f))
   ctx.drawImage(tile,Math.round((x-anchorX)*sx),Math.round((y-anchorY)*sy))
   ctx.restore()
  }
 }

 // The extra walk frames are already inked at scene resolution.
 // Stamp each cell once without sharpening the edges a second time.
 function nativeCel(image,x,y,w,h,cx,cy){
  return ctx=>{
   const {a,e,f}=ctx.getTransform()
   ctx.save()
   ctx.setTransform(Math.sign(a),0,0,1,Math.round(e),Math.round(f))
   ctx.drawImage(image,x,y,w,h,-cx,-cy,w,h)
   ctx.restore()
  }
 }

 // The old music room paintings have two jackets baked into the
 // tabletop. Continue each row of walnut between the sloping edges,
 // picking up the highlight on the right from the current light plate.
 function coffeeTable(tile){
  const g=tile.getContext('2d')
  const patch=g.getImageData(963,576,140,57),data=patch.data
  for(let y=0;y<patch.height;y++){
   const left=Math.max(11,Math.round(67-3.6*y),Math.round(.69*y-3))
   const right=Math.min(120,Math.round(112+.21*y),Math.round(66+(56-y)*5.6))
   const i=y*patch.width
   for(let x=left;x<=right;x++){
    const t=(x-left)/(right-left)
    const a=i+left-1-Math.floor((x-left)*.38)%9
    const b=i+right+1+Math.floor((right-x)*.31)%8
    for(let k=0;k<3;k++)data[4*(i+x)+k]=data[4*a+k]*(1-t)+data[4*b+k]*t
   }
  }
  g.putImageData(patch,963,576)
 }
 // With the cup in hand, only its worn ring remains.
 function bareTable(tile){
  const g=tile.getContext('2d')
  g.save()
  g.imageSmoothingEnabled=false
  for(let k=0;k<5;k++){
   const x=925+k*8
   g.drawImage(tile,964+(3*k)%6,559,8,49,x,561-Math.floor(k/2),8,49)
  }
  g.beginPath();g.ellipse(946,596,14,5,-.04,0,Math.PI*2)
  g.strokeStyle='#ffcd884d';g.lineWidth=1.5;g.stroke()
  g.beginPath();g.ellipse(946,595,13,4,-.04,0,Math.PI*2)
  g.strokeStyle='#54261a50';g.stroke()
  g.restore()
 }
 // Pickup artwork is part of the original room. Continue the grain in
 // painting coordinates, before sampling the three lighting plates. The
 // same cached variant is used under the curtains and during a crossfade.
 function clearBedroom(art,glasses,recorder,jacket){
  const c=document.createElement('canvas')
  c.width=art.naturalWidth;c.height=art.naturalHeight
  const g=c.getContext('2d')
  g.drawImage(art,0,0)
  let ox,oy
  function copy(sx,sy,w,h,x,y,dw=w,dh=h){
   g.drawImage(art,ox+sx,oy+sy,w,h,x,y,dw,dh)
  }
  function area(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function grain(x,y,w,h,n){
   for(let i=0;i<n;i++){
    const a=(i*29+i*i*3)%w,b=(i*37+Math.floor(i*.6))%h
    area(x+a,y+b,Math.min(w-a,1+i*7%15),1,i%3?'#51130213':'#ffe9a72a')
   }
  }
  // Sample one board higher along the angle of the window light.
  // Fade into the untouched ends of the plank outside the silhouette.
  function plank(x,y,w,h,dx,dy){
   for(let i=-10;i<w+10;i++){
    g.globalAlpha=Math.min(1,(i+11)/11,(w+10-i)/11)
    copy(x+i+dx,y+dy,1,h,x+i,y)
   }
   g.globalAlpha=1
  }
  ox=165;oy=661
  g.save();g.translate(ox,oy)
  // Carry the same board, its rear shadow and the bevel across the shelf.
  const light=art.key==='bed-night'?0:19
  plank(157,36,121,5,light,-21)
  if(glasses)plank(71,23,60,18,light,-21)
  // Start just past the strap while the binoculars are here. Once
  // pocketed, use a continuous grain all the way to the opposite end.
  const edge=glasses?51:139
  if(glasses)copy(52,41,15,13,66,41,215)
  else copy(134,41,17,13,139,41,142)
  for(const [x,y,w,h,end] of [[49,54,10,13,280],[47,67,5,13,280],[43,80,8,15,279]]){
   const start=Math.max(edge,x+w)
   copy(x,y,w,h,start,y,end-start)
  }
  const glow=g.createLinearGradient(51,0,280,0)
  glow.addColorStop(0,'#70260f00');glow.addColorStop(.38,'#84300836')
  glow.addColorStop(.59,'#ffaf4b0a');glow.addColorStop(.86,'#ffc4502e')
  glow.addColorStop(1,'#ab44151a')
  area(edge,44,279-edge,51,glow)
  grain(edge,45,277-edge,49,glasses?220:143)
  copy(59,95,34,8,141,95,134)
  if(glasses){
   copy(59,95,34,13,95,95,46)
   // Reconnect the spines behind the leather strap, down to the
   // first intact line of gold leaf on the cream volume.
   copy(128,109,16,7,96,108,33,10)
   copy(95,158,32,17,95,118,32,30)
   copy(93,111,7,12,97,111,14,12)
   copy(104,148,11,36,101,118,15,32)
   copy(127,116,8,16,118,116,9,15)
   const shadow=g.createLinearGradient(0,109,0,148)
   shadow.addColorStop(0,'#0d1019ed');shadow.addColorStop(.4,'#12152196');shadow.addColorStop(1,'#2e142000')
   area(96,108,32,40,shadow)
  }
  g.restore()
  if(recorder){
   ox=1154;oy=603
   g.save();g.translate(ox,oy)
   // Remove the headphones with the deck. Carry the floorboard and
   // rear rim through the gap, then restore the foot of the mirror.
   plank(128,5,70,14,0,-16)
   copy(116,19,8,12,125,19,74)
   copy(201,31,9,13,122,31,79)
   copy(204,44,10,9,112,44,93)
   copy(204,53,11,39,47,53,158)
   copy(43,62,5,25,43,62,12)
   const tone=g.createLinearGradient(46,0,205,0)
   tone.addColorStop(0,'#ee83160a');tone.addColorStop(.18,'#ffbe4930')
   tone.addColorStop(.78,'#ce591300');tone.addColorStop(1,'#5d241300')
   area(47,53,158,39,tone)
   grain(56,54,147,37,118);grain(127,23,70,29,48)
   g.save();g.translate(116,0);g.scale(-1,1)
   copy(11,42,45,11,11,42,54)
   g.restore()
   copy(107,33,12,11,105,42,10,11)
   copy(34,46,14,7,49,46,27,7)
   g.restore()
  }
  if(jacket){
   // Complete the white shirt behind the parka, and keep its empty
   // wooden hanger on the original hook. Sample the lit side of the rack.
   ox=1340;oy=468
   g.save();g.translate(ox,oy)
   g.clip(new Path2D('M183 102L194 79H202L211 71L224 70V68H233V70H244L263 82L269 92L272 118V221H267V250H184V238H181V220H168V196Z'))
   copy(91,62,5,19,168,62,105,20)
   copy(86,252,78,19,168,82,105,168)
   for(const x of [189,227,263]){
    area(x,82,2,168,'#2d0d107a');area(x+2,82,1,168,'#db743322')
    for(let i=0;i<12;i++)area(x-2-i*3,104+i*7%42,1,13+i*11%70,'#31111815')
   }
   const shadow=g.createLinearGradient(0,81,0,250)
   shadow.addColorStop(0,'#2e10195e');shadow.addColorStop(.18,'#35151e42')
   shadow.addColorStop(.64,'#230c1755');shadow.addColorStop(1,'#170e1300')
   area(168,81,105,170,shadow)
   area(266,81,5,169,'#1b08166b')
   const stroke=(color,w,d)=>{
    g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))
   }
   const hanger='M191 106L219 86L224 77H232L237 86L264 103V107H191'
   stroke('#180e1999',7,'M191 114L229 89L266 113H191')
   stroke('#240f11',6,hanger);stroke('#b16432',3,hanger)
   stroke('#f6b366',1,'M191 104L219 84L224 75H232L237 84L264 101M193 106H264')
   copy(221,65,13,15,221,65)
   const sleeve='M178 104L194 81L207 98L217 108L221 131L229 205L206 209L206 241L169 244L169 190Z'
   stroke('#23101b61',10,sleeve)
   stroke('#25121e',3,sleeve)
   g.save();g.clip(new Path2D(sleeve))
   g.translate(361,0);g.scale(-1,1)
   copy(132,81,49,167,132,81)
   g.restore()
   // The two sleeves overlap the cloth down the middle.
   copy(162,120,7,123,169,117,18,125)
   area(172,119,1,115,'#34162252')
   if(art.key==='bed-night')area(162,66,111,184,'#220e2854')
   else if(art.key==='bed')area(162,66,111,184,'#ba48151a')
   g.restore()
  }
  return c
 }
 // Stable identities let the plate cache reuse each inventory state.
 const bedrooms=Array.from({length:8},(_,i)=>art=>clearBedroom(art,i&1,i&2,i&4))
 function bedroom(d,jacket){return bedrooms[(d?.binoculars?1:0)+(d?.recorder?2:0)+(jacket?4:0)]}
 // Dropping a reference can leave the backing store allocated until a
 // later collection on mobile WebKit. Retire only privately owned layers.
 // How much of a painted pixel is open air: blue sky, a hazy far slope,
 // or the pale face of a cloud. Bark, needles and yellow leaves score 0.
 function air(r,g,b){
  const blue=Math.min((b-92)/28,(b-r-42)/24,(b-g-2)/16)
  const cloud=Math.min((Math.min(r,g)-158)/26,(b-r+26)/16)
  return Math.max(0,Math.min(1,Math.max(blue,cloud)))
 }
 // A colour key leaves crumbs of the old view hanging in the gap, and
 // they stay put while the mountains pan. Keep only what is joined to
 // a tree or the ground. Pieces touching the edge of the frame survive.
 function sweep(frame,least,inside=()=>true){
  const {width:w,height:h,data:d}=frame,solid=72
  const seen=new Uint8Array(w*h),keep=new Uint8Array(w*h)
  const stack=[],piece=[]
  for(let k=0;k<w*h;k++){
   if(seen[k]||d[4*k+3]<solid)continue
   let anchored=false
   piece.length=0;stack.push(k);seen[k]=1
   while(stack.length){
    const n=stack.pop(),x=n%w,y=(n-x)/w
    piece.push(n)
    if(!x||!y||x===w-1||y===h-1)anchored=true
    for(let j=Math.max(0,y-1);j<=Math.min(h-1,y+1);j++)
     for(let i=Math.max(0,x-1);i<=Math.min(w-1,x+1);i++){
      const m=j*w+i
      if(!seen[m]&&d[4*m+3]>=solid){seen[m]=1;stack.push(m)}
     }
   }
   if(anchored||piece.length>=least)for(const n of piece)keep[n]=1
  }
  for(let k=0;k<w*h;k++){
   if(keep[k]||!d[4*k+3])continue
   const x=k%w,y=(k-x)/w
   if(!inside(x,y))continue
   // Retain the soft edge next to a branch that stays.
   if(d[4*k+3]<solid&&(x&&keep[k-1]||x<w-1&&keep[k+1]||y&&keep[k-w]||y<h-1&&keep[k+w]))continue
   d[4*k+3]=0
  }
 }
 function release(...layers){
  for(const layer of layers)if(layer?.close)layer.close();else if(layer)layer.width=layer.height=0
 }
 function stageRaster(ctx){
  const cache=[]
  const canvas=ctx.canvas
  canvas.width=width;canvas.height=height
  ctx.setTransform(scale,0,0,scale,0,0)
  function clear(){
   for(const {tile} of cache)release(tile)
   cache.length=0
  }
  function plate(img,music,roomWidth=960,furnish=null,roomHeight=540){
   const clear=music&&(music.cup!=='music'||music.discover?.pottery?.cups?.length>0)
   const decor=music&&JSON.stringify([music.patch.links,music.discover?.modules,clear])
   const hit=cache.find(item=>item.img===img&&item.decor===decor&&item.furnish===furnish)
   if(hit)return hit.tile
   if(cache.length===3)release(cache.shift().tile)
   const image=music?paintMusicDesk(img,music.patch.links,music.discover?.modules):furnish?furnish(img):img
   const tile=prepare(image,Math.round(roomWidth*scale),Math.round(roomHeight*scale))
   FloorEdge.draw(tile,img.key)
   if(img.key==='kitchen'||img.key==='kitchen-night')window.KitchenCounter?.stove?.(tile.getContext('2d'),img.key)
   window.GardenArt?.clearPlate(tile,img.key)
   if(music)coffeeTable(tile)
   if(clear)bareTable(tile)
   cache.push({img,decor,furnish,tile})
   return tile
  }
  return {plate,clear}
 }
 // The cup on the old stump has one handle facing the door. Continue
 // the shaded fern behind its left edge on the original illustration,
 // before any view samples, lights or magnifies that corner.
 function fernPool(img){
  const art=document.createElement('canvas')
  art.width=art.naturalWidth=img.naturalWidth
  art.height=art.naturalHeight=img.naturalHeight
  art.ready=img.ready;art.key=img.key
  const c=art.getContext('2d')
  c.drawImage(img,0,0)
  c.scale(art.width/1672,art.height/941)
  c.imageSmoothingEnabled=false
  c.beginPath()
  c.moveTo(1353,548);c.lineTo(1359,548);c.lineTo(1359,569)
  c.lineTo(1355,570);c.lineTo(1349,563);c.lineTo(1349,552)
  c.closePath();c.clip()
  c.drawImage(img,1337,540,11,23,1349,548,11,23)
  const shade=c.createLinearGradient(1349,0,1359,0)
  shade.addColorStop(0,'#1818044a');shade.addColorStop(.8,'#23130896');shade.addColorStop(1,'#200c09d6')
  c.fillStyle=shade;c.fillRect(1349,548,11,23)
  c.fillStyle='#26120d';c.fillRect(1358,551,1,17)
  return art
 }
 // A prop cel lives at its final size in room pixels. Keep the original
 // artwork for the close-up. Round *both ends* of narrow details here so
 // adjacent boards and metal bands meet without a hairline gap.
 // Shared stepped shadows from the cedar canopy. Interpolate one small
 // repeatable lattice at different scales, then cut the result into tones.
 function dapple(noise){
  const grid=Float32Array.from({length:8192},(_,i)=>noise(i)-.5)
  return (x,y)=>{
   const i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j,k=i+j*127
   return (grid[k&8191]*(1-dx)+grid[(k+1)&8191]*dx)*(1-dy)+
    (grid[(k+127)&8191]*(1-dx)+grid[(k+128)&8191]*dx)*dy
  }
 }
 // A transformed shape is a reusable drawing function. Round both edges
 // of each run on the destination grid, including on mirrored branches.
 function shape(g){
  const {max,min,round}=Math
  return function(x,y,w=1,h=1){
   return (c,...a)=>{
    let lo=Infinity,hi=-Infinity
    for(let i=0;i<a.length;i+=2){
     a[i]=x+w*a[i]
     a[i+1]=y+h*a[i+1]
     lo=min(lo,a[i+1]);hi=max(hi,a[i+1])
    }
    g.fillStyle=c
    for(let j=max(0,round(lo));j<round(hi);j++){
     const cuts=[],v=j+.5
     for(let i=0,k=a.length-2;i<a.length;k=i,i+=2){
      if((a[k+1]>v)!==(a[i+1]>v))
       cuts.push(round(a[k]+(v-a[k+1])*(a[i]-a[k])/(a[i+1]-a[k+1])))
     }
     if(cuts.length===2){
      const a=cuts[0],b=cuts[1]
      g.fillRect(min(a,b),j,Math.abs(b-a),1)
     }else{
      cuts.sort((a,b)=>a-b)
      for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],j,cuts[i+1]-cuts[i],1)
     }
    }
   }
  }
 }
 function pens(g){
  const {round,abs,sqrt}=Math
  const box=(x,y,w,h,k)=>{
   g.fillStyle=k;g.fillRect(round(x),round(y),Math.max(1,round(x+w)-round(x)),Math.max(1,round(y+h)-round(y)))
  }
  const dot=(x,y,k,w=1)=>box(x,y,w,1,k)
  function line(x,y,u,v,k,w=1){
   const steps=Math.max(1,Math.ceil(Math.max(abs(u-x),abs(v-y))))
   g.fillStyle=k
   for(let j=0;j<=steps;j++)g.fillRect(round(x+j*(u-x)/steps),round(y+j*(v-y)/steps),w,w)
  }
  function oval(x,y,w,h,k){
   for(let j=-Math.floor(h);j<=h;j++){
    const d=round(w*sqrt(Math.max(0,1-(j/(h+.21))**2)))
    box(x-d,y+j,2*d+1,1,k)
   }
  }
  const noise=i=>abs(Math.sin(i*121.723+68.11)*25712.597)%1
  return {box,dot,line,oval,noise}
 }
 // A bulb or a pane in a rubbed floor: short broken runs, bright and narrow
 // at the middle, that fray with distance. Joints between boards stay dark.
 // Inks run from the wide outer light to the core, then a glint.
 function shine(g,x,y,end,half,inks,{level=1,skip,rise=26,lean=0}={}){
  const {round,min,sin}=Math,{dot,noise}=pens(g)
  g.save()
  const base=g.globalAlpha*level
  for(let v=y;v<end;v++){
   if(skip?.(v))continue
   const k=(v-y)/(end-y),a=base*min(1,(v-y+1)/rise)*(1-k)**.8
   const f=round(sin(v*.47+x)*3+sin(v*1.86)*2+lean*(v-y)),grain=.72+.28*noise(v*7+x)
   for(const [n,w,on] of [[0,1,.34],[1,.58,.42],[2,.27,.5]]){
    // Pull rows in and out in twos, the size of the painted grain.
    const l=round(half*w*(.62+.5*noise((v>>1)*13+x+w*50)))
    g.globalAlpha=a*on*grain
    dot(x-l+f,v,inks[n],l*2)
   }
   if(noise(v*3+x)<.16){
    g.globalAlpha=a*.62
    dot(x+f-round(half*.7*noise(v)),v,inks[3],round(5+half*.4))
   }
  }
  g.restore()
 }
 // Shrink painted details only once, with the same sampling and local
 // contrast as a room. Width and height are in world units. Always draw
 // the resulting cel at integer pixel coordinates, even on flipped plates.
 function illustration(sheet,area,w,h,paint){
  let src=sheet
  if(paint){
   src=document.createElement('canvas')
   src.width=area[2];src.height=area[3]
   const p=src.getContext('2d')
   p.drawImage(sheet,...area,0,0,src.width,src.height)
   p.save();p.translate(-area[0],-area[1]);paint(p,sheet);p.restore()
   area=[0,0,src.width,src.height]
  }
  const tile=prepare(src,Math.round(w*scale),Math.round(h*scale),area,true)
  // Fine painted strokes converge at this scale. Hold the midtone
  // contrast of adjacent scenery and the broken edges of the leaves.
  const g=tile.getContext('2d'),outdoors=sheet.key==='harvest'
  let frame
  try{frame=g.getImageData(0,0,tile.width,tile.height)}
  catch(e){if(e.name==='SecurityError')return tile;throw e}
  const d=frame.data
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   const leaf=outdoors&&d[i+1]>d[i]*.9&&d[i+1]>d[i+2]
   const contrast=leaf?1.37:outdoors?1.18:1.09
   const y=d[i]*.25+d[i+1]*.62+d[i+2]*.13
   for(let j=i;j<i+3;j++){
    const light=d[j]+(d[j]-y)*(leaf?.12:.05)
    d[j]=(light-76)*contrast+76+(leaf&&j===i+1?4:2)
   }
   if(leaf)d[i+3]=Math.min(255,d[i+3]*1.19)
  }
  g.putImageData(frame,0,0)
  return tile
 }
 // Center or foot anchors are given in world units, offsets in cel pixels.
 function stamp(g,img,x,y,cx,cy){
  const m=g.getTransform()
  g.save()
  if(!m.b&&!m.c&&Math.abs(Math.abs(m.a)-scale)<.001&&Math.abs(m.d-scale)<.001){
   // Round in the direction of the local pixel grid. A reflected
   // driveway must land exactly under its unreversed foreground mask.
   const sign=Math.sign(m.a)
   g.setTransform(sign,0,0,1,0,0)
   g.drawImage(img,Math.round(sign*(m.a*x+m.e)-cx),Math.round(m.d*y+m.f-cy))
  }else{
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(img,x-cx/scale,y-cy/scale,img.width/scale,img.height/scale)
  }
  g.restore()
 }
 // Thin vector work, kept to whole pixels of the canvas under it: anything
 // less than about half covered is left out, the rest is solid. For things
 // that will be enlarged, where a soft edge turns into a blur.
 let sheet
 function hard(c,x,y,w,h,paint,least=105){
  const m=c.getTransform()
  const l=Math.floor(m.a*x+m.e),t=Math.floor(m.d*y+m.f)
  const W=Math.ceil(m.a*w)+2,H=Math.ceil(m.d*h)+2
  if(l>=c.canvas.width||t>=c.canvas.height||l+W<=0||t+H<=0)return
  sheet??=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  if(sheet.canvas.width<W||sheet.canvas.height<H){
   sheet.canvas.width=Math.max(W,sheet.canvas.width);sheet.canvas.height=Math.max(H,sheet.canvas.height)
  }
  sheet.setTransform(1,0,0,1,0,0);sheet.clearRect(0,0,W,H)
  sheet.save();sheet.setTransform(m.a,0,0,m.d,m.e-l,m.f-t);paint(sheet);sheet.restore()
  const image=sheet.getImageData(0,0,W,H),d=image.data
  for(let i=3;i<d.length;i+=4)d[i]=d[i]<least?0:255
  sheet.putImageData(image,0,0)
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false
  c.drawImage(sheet.canvas,0,0,W,H,l,t,W,H);c.restore()
 }
 // The colours of one column of a painted slope, a row at a time, then a
 // line of firs in those same colours. Whatever stands on the slope goes
 // down behind them, and the trees themselves melt into it.
 function slope(c,x,y,h){
  const m=c.getTransform(),n=Math.round(m.d*h),u=Math.round(m.a*x+m.e),v=Math.round(m.d*y+m.f)
  if(u<0||v<0||u>=c.canvas.width||v+n>c.canvas.height)return null
  const d=c.getImageData(u,v,1,n).data
  // The slope begins where the column darkens most from one row to the next.
  const light=i=>d[4*i]+d[4*i+1]+d[4*i+2]
  let crest=0,most=0
  for(let i=1;i<n;i++){
   const drop=light(i-1)-light(i)
   if(drop>most){most=drop;crest=i}
  }
  return {top:y,step:1/m.d,crest,rows:Array.from({length:n},(_,i)=>`rgb(${d[4*i]},${d[4*i+1]},${d[4*i+2]})`)}
 }
 // Tips above the skyline take the colour of its topmost trees.
 function thicket(c,x,foot,half,tall,slope){
  if(!slope)return
  const {top,step,rows,crest}=slope
  const on=v=>Math.round(v/step)*step
  // Close the ground between the trunks, so no scrap of a leg shows through.
  for(let k=Math.max(crest,Math.round((foot-tall*.7-top)/step));k<rows.length&&top+k*step<foot;k++){
   c.fillStyle=rows[k];c.fillRect(on(x-half*.7),on(top+k*step),on(half*1.4),step)
  }
  for(let u=-half,i=0;u<=half;u+=step*(2+i%3),i++){
   const h=tall*(.62+.38*Math.abs(Math.sin(i*2.7+1)))*(1-.4*(u/half)**2)
   for(let v=on(foot-h),k=0;v<=foot;v+=step,k++){
    const w=step*Math.floor(k*.36-(k%4)*.3+.6),color=rows[Math.max(crest,Math.round((v-top)/step))]
    if(!color)continue
    c.fillStyle=color;c.fillRect(on(x+u)-w,v,2*w+step,step)
   }
  }
 }
 // Lay a night color over a cut-out drawing. A flat see-through wash lifts
 // the ink with it and the thing goes pale, so take the wash's strength on
 // white paint and multiply by that. Only painted pixels change.
 let stencil
 function dusk(g,wash,cool=.5,lift=1.1){
  const {canvas}=g,n=parseInt(wash.slice(1),16),a=(n&255)/255
  const ink=[24,16,8].map(s=>Math.min(255,Math.round(lift*(255*(1-a)+a*(n>>>s&255)))))
  stencil??=document.createElement('canvas')
  stencil.width=canvas.width;stencil.height=canvas.height
  stencil.getContext('2d').drawImage(canvas,0,0)
  g.save();g.resetTransform()
  // Moonlight takes the red out of bark and paint before it dims them.
  g.globalCompositeOperation='color';g.globalAlpha=cool
  g.fillStyle='#4f69a3';g.fillRect(0,0,canvas.width,canvas.height)
  g.globalCompositeOperation='multiply';g.globalAlpha=1
  g.fillStyle='rgb('+ink.join(' ')+')';g.fillRect(0,0,canvas.width,canvas.height)
  g.globalCompositeOperation='destination-in';g.drawImage(stencil,0,0)
  g.restore()
 }
 // Strands of steam over anything hot, close up. Each is long, thin at the
 // ends and soft at the sides. Short strokes looked like worms. The foot is
 // how far from the middle a strand may start.
 function vapor(g,x,y,t,strength,size=1,{foot=27,strands=6,color='#e9f5ec'}={}){
  if(strength<=0)return
  g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';g.strokeStyle=color
  const alpha=g.globalAlpha*Math.min(1,strength)
  for(let i=0;i<strands;i++){
   const z=(t*.36+i*.27)%1,lean=i*4.836,start=Math.sin(i*1.71)*foot
   g.beginPath()
   for(let j=0;j<=18;j++){
    const f=j/18
    g.lineTo(start*(1-z*.35)+Math.sin(t*1.1+lean-f*5)*(3+6*f),-58*z-44*f)
   }
   for(const [wide,a] of [[9,.07],[4,.09],[1.4,.2]]){
    g.globalAlpha=alpha*Math.sin(z*Math.PI)*a;g.lineWidth=wide;g.stroke()
   }
  }
  g.restore()
 }
 // A small light in the dark, such as a firefly or a buoy's lamp. Its glow
 // steps down in whole pixels and brightens the paint under it, where a
 // smooth disc would lie over the scene like fog.
 const sparks=new Map()
 function spark(g,x,y,r,ink,core,size=2){
  const m=g.getTransform(),unit=Math.max(1,Math.round(g.canvas.width/width))
  const n=Math.max(2,Math.round(r*Math.abs(m.a)/unit)),name=n+ink
  let tile=sparks.get(name)
  if(!tile){
   if(sparks.size>90)sparks.clear()
   tile=document.createElement('canvas');tile.width=tile.height=n*2+1
   const c=tile.getContext('2d');c.fillStyle=ink
   for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){
    const f=1-Math.hypot(u,v)/(n+.5),odd=(u+v)&1
    // The last of the light breaks up into scattered pixels. A whole
    // outer step would show as the rim of a coin.
    if(f<=0||f<.3&&(odd||f<.16&&(u^v)&2))continue
    c.globalAlpha=f<.3?.07:[.06,.13,.28,.52,.8][Math.min(4,Math.floor(f*f*5+odd*.4))]
    c.fillRect(u+n,v+n,1,1)
   }
   sparks.set(name,tile)
  }
  const px=Math.round(m.a*x+m.c*y+m.e),py=Math.round(m.b*x+m.d*y+m.f),w=tile.width*unit
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false
  g.globalCompositeOperation='screen'
  g.drawImage(tile,px-n*unit,py-n*unit,w,w)
  if(core){
   const k=Math.max(1,Math.round(size*Math.abs(m.a)/unit))*unit,h=Math.floor(k/unit/2)*unit
   g.globalCompositeOperation='source-over';g.fillStyle=core;g.fillRect(px-h,py-h,k,k)
  }
  g.restore()
 }
 return {vapor,spark,dusk,loadImage,hurry,progress,air,sweep,release,stageRaster,bedroom,cel,nativeCel,prepare,fernPool,pens,shine,shape,dapple,stamp,illustration,width,height,snap,hard,slope,thicket,scale}
})()
