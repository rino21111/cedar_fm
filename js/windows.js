/* The wall stays in room coordinates. The viewer's sight line through a
   pane intersects the railing, cedars and ridge at different distances. */
window.Windows=(()=>{
 'use strict'
 const cache=new WeakMap()
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const specs={
  gameroom:{
   left:262,right:711,top:25,rail:199,sill:244,patio:true,
   posts:[[340,352],[463,475],[605,618]],
   openings:[[261,24,341,24,341,244,261,244],[351,24,464,24,464,244,351,244],
    [474,24,606,24,606,244,474,244],[617,24,712,24,712,244,617,244]],
   forest:[393,654]
  },
  bed:{
   // The original painted sky ends at the former rail height.
   left:290,right:692,top:26,rail:144,
   posts:[[342,353],[463,474],[604,614]],
   openings:[[290,25,342,25,342,160,290,160],[325,160,342,160,342,165,325,165],
    [353,24,604,24,604,222,353,222],
    [613,25,695,25,691,63,683,99,674,130,658,171,642,209,655,209,675,219,685,220,691,216,691,224,613,224]],
   forest:[402,736]
  },
  music:{
   left:213,right:753,top:26,rail:136,deck:190,sill:222,
   posts:[[337,351],[463,474],[606,618]],
   openings:[[212,24,338,24,338,135,212,135],[350,24,464,24,464,222,350,222],
    [473,24,607,24,607,222,473,222],[617,24,754,24,754,147,705,147,705,177,695,177,694,149,667,149,666,189,656,176,642,168,630,171,620,182,617,191]],
   uprights:[371,417,494,539,586,633],bars:[[136,145],[162,164],[171,173],[181,190]],
   forest:[382,684],railEnd:660
  },
  kitchen:{
   left:310,right:670,top:47,rail:115,
   posts:[[410,420],[563,572]],
   openings:[[308,46,411,46,411,115,308,115],[419,46,564,46,564,115,419,115],
    [571,46,670,46,670,115,571,115]],
   forest:[451,623]
  }
 }
 function shape(polys){
  const path=new Path2D()
  for(const points of polys){
   path.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)path.lineTo(points[i],points[i+1])
   path.closePath()
  }
  return path
 }
 for(const def of Object.values(specs))def.mask=shape(def.openings)
 // The additional row of modules sits in front of the music-room
 // pane. Keep rain, the forest and dawn light behind its cabinet.
 const expanded=shape([[212,24,338,24,338,135,280.5,135,280.5,111,212,111],...specs.music.openings.slice(1)])
 // The trial painting has narrower mullions and a slightly higher hem.
 const bedroomGlass=shape([
  [279,24,334,24,334,167,315,167,315,162,312,160,279,160],
  [341,22.5,602,22.5,602,223.5,341,223.5],
  [609,24,691,24,685,83,678,128,668,149,646,177,634,199,650,205,678,217,684,211,692,211,692,223.5,609,223.5],
  [699,214,711,219,727,220,735,224,699,224]
 ])
 function glass(s){
  if(BedroomStyle.hybrid(s))return bedroomGlass
  return s.room==='music'&&window.Expansion?.installed(s.discover).length?expanded:specs[s.room].mask
 }
 const pane=new Path2D()
 for(const x of [98,124])for(const y of [82,109])pane.rect(x,y,x===98?21:20,y===82?22:26)
 const doorway=new Path2D()
 doorway.rect(87,70,71,175)
 // Leave room behind the window frames for the panning layers. Keep
 // both edges on the house grid when reducing the completed planes.
 const X=99,W=762,H=249,px=2
 const {snap,scale}=SceneRaster
 function plane(pixels=false,x=X,y=0,w=W,h=H){
  const el=document.createElement('canvas')
  el.width=px*w;el.height=px*h
  const g=el.getContext('2d',{willReadFrequently:pixels})
  g.setTransform(px,0,0,px,-x*px,-y*px)
  return g
 }
 function draw(c,layer){c.drawImage(layer,X,0,W,H)}
 function piece(g,layer,x,y,w,h,u=x,v=y,d=w,b=h){
  g.drawImage(layer,(x-X)*px,y*px,w*px,h*px,u,v,d,b)
 }
 // Narrow gaps behind wood are filled once, at native detail, from both
 // neighbours. Match rail lines and the uninterrupted bands of sky.
 function join(g,source,left,right,top,bottom){
  const w=right-left,h=bottom-top
  const temp=plane(false,left-1,top-1,w+2,h+2)
  const canopy=top<60
  temp.save();temp.translate(2*right,0);temp.scale(-1,1)
  if(canopy)piece(temp,source,right,top+5,w*.77,h-11,right,top,w,h)
  else piece(temp,source,right,top,w,h)
  temp.restore()
  temp.globalCompositeOperation='destination-in'
  const fade=temp.createLinearGradient(left,0,right,0)
  fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
  temp.fillStyle=fade;temp.fillRect(left,top,w,h)
  g.save();g.translate(2*left,0);g.scale(-1,1)
  if(canopy)piece(g,source,left-w*.76,top+1,w*.76,h-4,left-w,top,w,h)
  else piece(g,source,left-w,top,w,h)
  g.restore();g.drawImage(temp.canvas,left-1,top-1,w+2,h+2)
 }
 function extend(g,source,left,right,y,end){
  const w=Math.min(128,right-left),h=end-y
  g.save();g.translate(2*left,0);g.scale(-1,1);piece(g,source,left,y,w,h);g.restore()
  g.save();g.translate(2*right,0);g.scale(-1,1);piece(g,source,right-w,y,w,h);g.restore()
 }
 // Continue the boughs at a different height on the other side of
 // each trunk. Use a single resampling pass to keep the needles intact.
 function overhang(g,l,r,top,rail){
  const h=rail-top
  for(const sign of [-1,1]){
   const left=sign<0,x=left?l:r,u=left?x-95:x
   const edge=plane(false,u,top,95,h)
   edge.save();edge.translate(2*x,0);edge.scale(-1,1)
   piece(edge,g.canvas,left?x+5:x-87,top+(left?13:3),82,h-21,left?x:x-95,top,95,h)
   edge.restore()
   const seam=edge.createLinearGradient(x,0,x+sign*8,0)
   seam.addColorStop(0,'#0000');seam.addColorStop(1,'#000')
   edge.globalCompositeOperation='destination-in'
   edge.fillStyle=seam;edge.fillRect(u,top,95,h)
   g.drawImage(edge.canvas,u,top,95,h)
  }
 }
 function forest(sky,trees,key){
  const view=plane(false,211,124,566,106),near=plane(false,211,124,566,106)
  const night=key==='bed-night',gold=key==='bed'
  const ridge=night?['#0c2d70','#092258','#05173c','#050f26']:
   gold?['#9daabc','#697795','#485667','#343844']:
   ['#559ace','#2e71a2','#164a64','#0d373f']
  const needles=night?['#020a1c','#031026','#04162f','#09233c','#152d46','#344348']:
   gold?['#28303c','#343e46','#4f5050','#6a634e','#ae813f','#fac555']:
   ['#002131','#073638','#22542e','#4f7326','#aabe29','#eaf75a']
  let state=813
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  // Carry the valley between the upper crowns past the train viaduct.
  const hazy=sky.createLinearGradient(0,103,0,143)
  const mist=night?'#082c71':gold?'#a0b1c9':'#68b2f0'
  hazy.addColorStop(0,mist+'00');hazy.addColorStop(.24,ridge[0]);hazy.addColorStop(.66,mist);hazy.addColorStop(1,ridge[0])
  sky.save()
  sky.clip(shape([[454,112,487,102,577,102,594,111,586,133,577,144,468,144]]))
  rect(sky,454,102,140,42,hazy)
  // The ridge is a silhouette, with individual pointed spires along its
  // crest. Dissolve its lower slopes in the blue haze in front of it.
  function slope(c,left,right,base,size,col){
   c.beginPath();c.moveTo(left,231)
   for(let x=left;x<right;){
    const y=base(x),w=size*(.64+rnd()*.68),h=size*(.7+1.57*rnd())
    c.lineTo(x,y);c.lineTo(x+w*.4,y-h);c.lineTo(x+w,y-rnd())
    x+=w
   }
   c.lineTo(right,231);c.fillStyle=col;c.fill()
  }
  sky.globalAlpha=.29
  slope(sky,450,600,x=>126+Math.sin(.047*x)*6+Math.sin(.12*x)*3,1.7,ridge[1])
  sky.globalAlpha=.17
  slope(sky,450,600,x=>129+Math.sin(.033*x)*7+Math.cos(.072*x)*3,1.25,ridge[1])
  sky.globalAlpha=.13
  for(let j=0;j<67;j++)rect(sky,467+rnd()*98,121+rnd()*14,2+rnd()*13,.6,j%3?ridge[0]:mist)
  sky.restore()
  piece(sky,sky.canvas,609,111,10,6,609,117,10,10)
  piece(sky,sky.canvas,628,111,12,6,628,117,12,10)
  const fog=view.createLinearGradient(0,130,0,211)
  ridge.forEach((col,i)=>fog.addColorStop(i/3,col))
  rect(view,211,130,566,105,fog)
  const edge=view.createLinearGradient(386,0,649,0)
  edge.addColorStop(0,ridge[3]);edge.addColorStop(.28,ridge[3]+'00')
  edge.addColorStop(.75,ridge[3]+'00');edge.addColorStop(1,ridge[3])
  rect(view,211,130,566,105,edge)
  for(let k=1;k<=3;k++){
   view.globalAlpha=.30+.12*k
   slope(view,250,731,x=>135+14*k+Math.sin(x*.038+k*1.8)*9+Math.sin(x*.082+k)*3,1.6+k,ridge[k])
  }
  view.globalAlpha=1

  // A bough sweeps down from the trunk, with shorter sprays turning
  // upward at its tip. Three passes leave gaps of shade between sprays.
  const sprays=Array.from({length:9},()=>{
   const arc=1.26+rnd()*.80
   const shape=q=>q*(2.56-q*arc)
   const layers=[]
   for(let k=0;k<3;k++){
    const p=new Path2D()
    const lo=k===2?.19+rnd()*.59:0
    const start=shape(lo)-k*.047
    p.moveTo(lo,start)
    for(let x=lo;x<1;x+=.06+rnd()*.07){
     p.lineTo(x,shape(x)-.13+rnd()*.29-k*.06)
     if(rnd()<.45)p.lineTo(x+.055,shape(x)-.07-rnd()*.29)
    }
    p.lineTo(1.04,shape(1)-.19-rnd()*.16)
    for(let x=1;x>lo+.04;x-=.058+rnd()*.12){
     const y=shape(x),h=(1.02-k*.39)*(.43+rnd()*.87)
     p.lineTo(x,y+.03);p.bezierCurveTo(x+.025,y+h*.93,x-.017,y+h*1.16,x-.052,y+h*.72)
     p.lineTo(x-.073,y+.04)
    }
    p.closePath();layers.push(p)
   }
   return layers
  })
  function fir(c,x,tip,w,h,light){
   const trunk=night?'#080f24':gold?'#563937':'#452c25'
   const bark=night?'#10243c':gold?'#a85d38':'#995433'
   const foot=tip+h
   c.fillStyle=trunk;c.beginPath()
   c.moveTo(x,tip);c.lineTo(x-w*.064,foot);c.lineTo(x+w*.065,foot);c.fill()
   c.fillStyle=bark;c.beginPath()
   c.moveTo(x,tip);c.lineTo(x+w*.01,foot);c.lineTo(x+w*.048,foot);c.fill()
   for(let y=Math.max(tip+1,121)+rnd()*2;y<Math.min(226,foot);){
    const span=w*Math.min(1,(y-tip)/h*1.35+.07)
    for(const s of [-1,1]){
     const len=span*(.67+rnd()*.63)
     const lit=rnd()<light*(s===1?1:.37)
     const b=sprays[Math.floor(rnd()*sprays.length)]
     c.save()
     c.translate(x,y+len*rnd()*.15)
     c.scale(s*len,Math.min(14,1.3+len*(.20+rnd()*.16)))
     c.fillStyle=needles[0];c.fill(b[0])
     c.fillStyle=needles[lit?rnd()<.25?3:2:1];c.fill(b[1])
     c.fillStyle=needles[lit?rnd()<.19?5:4:rnd()<.15?3:2];c.fill(b[2])
     if(lit&&len>12){
      c.translate(.04,-.18);c.scale(.94,.48)
      c.fillStyle=needles[4];c.globalAlpha*=.52;c.fill(b[1])
      c.translate(.25,.17);c.scale(.63,.88)
      c.fillStyle=needles[5];c.globalAlpha*=1.33;c.fill(b[2])
     }
     c.restore()
    }
    y+=Math.min(14,1.9+span*(.135+rnd()*.153))
   }
  }
  view.globalAlpha=.39
  for(let x=353;x<667;x+=9+rnd()*10)fir(view,x,137+rnd()*27,14+rnd()*13,90,.12)
  view.globalAlpha=.93
  for(const [x,y,w] of [[451,102,35],[474,136,19],[499,153,25],[532,162,35],[578,125,32],[598,103,35],[624,116,26]])
   fir(view,x,y,w,240-y,.64)
  view.globalAlpha=1
  const haze=view.createLinearGradient(0,138,0,207)
  haze.addColorStop(0,ridge[0]+'60');haze.addColorStop(.53,ridge[1]+'3d');haze.addColorStop(1,ridge[2]+'09')
  rect(view,211,130,566,105,haze)
  for(const [x,y,w] of [[312,64,59],[352,24,56],[401,24,53],[650,97,41],[680,76,54],[731,62,56],[435,172,43],[616,143,40],[575,168,54],[491,151,42],[345,153,49],[537,192,32]])
   fir(near,x,y,w,238-y,.65)
  fir(near,267,27,62,211,.46)
  for(const layer of [view,near]){
   layer.clearRect(190,0,600,129)
   layer.globalCompositeOperation='destination-in'
   const join=layer.createLinearGradient(0,130,0,144)
   join.addColorStop(0,'#0000');join.addColorStop(1,'#000')
   rect(layer,190,128,600,100,join)
   layer.globalCompositeOperation='source-over'
  }
  sky.clearRect(190,144,600,100)
  const wash=near.createLinearGradient(0,135,0,219)
  wash.addColorStop(0,ridge[3]+'24');wash.addColorStop(1,ridge[3]+'10')
  near.globalCompositeOperation='source-atop'
  rect(near,211,130,566,105,wash)
  sky.drawImage(view.canvas,211,124,566,106)
  trees.drawImage(near.canvas,211,124,566,106)
  if(gold){
   const sun=trees.createRadialGradient(656,77,22,656,77,144)
   sun.addColorStop(0,'#ffca5a3b');sun.addColorStop(1,'#fc864000')
   rect(trees,510,16,259,207,sun)
  }
 }
 function build(img,room){
  if(cache.has(img))return cache.get(img)
  const def=specs[room],{left,right,top,rail,deck,sill}=def
  const source=plane()
  source.drawImage(img,0,0,960,540)
  const sky=plane(true)
  piece(sky,source.canvas,left,top,right-left,(sill||rail)-top)
  for(const [a,b] of def.posts){
   if(room==='bed'&&a===463){
    // Interpolate between the painted ridges behind the former stile.
    // Mirroring here would repeat an entire treetop above the bridge.
    for(let x=460;x<478;x++){
     const f=(x-460)/18
     piece(sky,source.canvas,458+f*3,top,1,rail-top,x,top)
     sky.globalAlpha=f
     piece(sky,source.canvas,476+f*3,top,1,rail-top,x,top)
     sky.globalAlpha=1
    }
   }else{
    join(sky,source.canvas,a-1,b+1,top,rail)
    if(sill)join(sky,source.canvas,a-1,b+1,rail,sill)
   }
  }
  // Keep the bedroom curtain on its rod while the sun and treetops pass
  // behind its edge. The diagonal is intentionally different on each row.
  if(room==='bed')for(let y=top;y<rail;y++){
   const edge=Math.floor(693-(y-24)*.072-Math.max(y-61,0)*.10-Math.max(0,y-93)*.15)
   piece(sky,source.canvas,edge-8,y,8,1,edge,y,695-edge,1)
  }
  // Extend from a trunk so the edge falls inside its shadow.
  const [lTrunk,rTrunk]={bed:[303,689],music:[241,732],kitchen:[362,652],gameroom:[262,711]}[room]
  extend(sky,sky.canvas,lTrunk,rTrunk,top,rail)
  overhang(sky,lTrunk,rTrunk,top,rail)
  if(room==='bed'){
   // Beyond the curtain the sky continues, without another sun.
   piece(sky,sky.canvas,626,top,12,rail-top,686,top,93,rail-top)
  }
  piece(sky,sky.canvas,left-85,top,right-left+170,5,left-85,0,right-left+170,top)
  const fence=deck&&plane(),floor=(deck||def.patio)&&plane()
  if(def.patio){
   // A low paved terrace. Its back edge is free of rails.
   piece(floor,sky.canvas,left,rail,right-left,sill-rail,left,rail)
   extend(floor,floor.canvas,left,right,rail,sill)
   sky.clearRect(X,rail,W,sill-rail)
  }
  if(deck){
   // Glass and open slits in the balustrade look through to the forest.
   // Keep the posts in a separate plane so they can cross the trunks.
   const edge=def.railEnd
   for(const [y,b] of def.bars)piece(fence,sky.canvas,354,y,edge-354,b-y)
   for(const x of def.uprights)piece(fence,sky.canvas,x-1,rail,10,deck-rail)
   extend(fence,fence.canvas,354,edge,rail,deck)
   if(room==='music')piece(fence,fence.canvas,510,rail,100,deck-rail,720,rail)
   piece(floor,sky.canvas,354,deck-1,edge-354,sill-deck+1)
   extend(floor,floor.canvas,354,edge,deck-1,sill)
   // Copy foliage visible between the rails into the hidden strips. The
   // original silhouettes are retained between the wood and wire.
   const lower=plane()
   piece(lower,sky.canvas,354,rail,edge-354,deck-rail)
   for(const x of def.uprights)piece(lower,sky.canvas,x-12,rail,11,deck-rail,x-1,rail)
   for(const [y,b] of def.bars){
    const sample=y===rail?b:y-(b-y)
    piece(lower,lower.canvas,354,sample,edge-354,b-y,354,y)
   }
   extend(lower,lower.canvas,354,edge,rail,deck)
   sky.clearRect(180,rail,635,100)
   draw(sky,lower.canvas)
   piece(sky,lower.canvas,297,deck-15,419,15,297,deck,419,24)
  }else if(room==='kitchen')piece(sky,sky.canvas,240,rail-7,500,7,240,rail,500,24)
  // Extract the two closest stands of conifers. The silhouette follows
  // the actual painted needles, including the little holes between them.
  const trees=plane(),[a,b]=def.forest
  const width=W*px,height=rail*px
  try{
   const data=sky.getImageData(0,0,width,height),dst=data.data
   const night=img.key?.includes('night')||img.key==='music'
   for(let y=0;y<height;y++){
    for(let i=0;i<width;i++){
     const x=X+i/px,k=(y*width+i)*4
     if(x<a+2||x>b-2)continue
     const inset=Math.min(x-a,b-x)
     if(inset>48){dst[k+3]=0;continue}
     const r=dst[k],g=dst[k+1],bl=dst[k+2]
     const leaf=night?(bl<68&&g<39):(g>bl*1.14||r<83&&g<90&&bl<100||r>bl*1.18&&g<r*1.18&&r<192)
     dst[k+3]*=clamp((leaf?49-inset:8-inset)/6)
    }
   }
   trees.putImageData(data,0,0)
   if(room==='bed'){
    // Another spruce enters from behind the curtain. Reuse the needle
    // silhouette so the sky and first light show through the branches.
    const extra=plane(false,660,0,128,rail)
    extra.save();extra.translate(1110,0);extra.scale(-1,1)
    piece(extra,trees.canvas,322,top,128,rail-top,322,-8,128,rail+8)
    extra.restore()
    trees.drawImage(extra.canvas,660,0,128,rail)
   }
   // Backfill the now-hidden sky from the inner edge of each stand.
   // Sample only in the small wedge which the nearer branches can unveil.
   for(const [x,u] of [[a+34,a-25],[b-50,b-34]]){
    if(room==='bed'&&x>b-75)continue
    const strip=plane(false,u-1,0,61,rail+1)
    piece(strip,sky.canvas,x,0,16,rail,u,0,59,rail)
    strip.globalCompositeOperation='destination-in'
    const f=strip.createLinearGradient(u,0,u+59,0)
    f.addColorStop(0,'#0000');f.addColorStop(.31,'#000')
    f.addColorStop(.76,'#000');f.addColorStop(1,'#0000')
    strip.fillStyle=f;strip.fillRect(u,0,59,rail)
    sky.drawImage(strip.canvas,u-1,0,61,rail+1)
   }
  }catch(err){if(err.name!=='SecurityError')throw err}
  if(room==='bed')forest(sky,trees,img.key)
  const bake=g=>SceneRaster.prepare(g.canvas,W*scale,H*scale,null,true)
  const result={sky:bake(sky),trees:bake(trees)}
  if(deck)result.fence=bake(fence)
  if(floor)result.floor=bake(floor)
  cache.set(img,result)
  return result
 }
 function clip(c,r,open,s){
  const mask=s?glass(s):specs[r].mask
  if(r!=='kitchen'){
   c.clip(mask)
   if(r==='bed')Linen.clipView(c)
   return
  }
  const both=new Path2D(mask)
  both.addPath(open?doorway:pane);c.clip(both)
 }
 // The observer is the camera. A full-room shot has a fixed optical
 // center. In the portrait crop, the panorama tracks the same pixels as
 // the viewport, without a second smoothing pass or changes in eye height.
 function view(s,v){
  const room=s.room,open=Number(!!s.open[room])
  const dt=v.dt||0,slide=v.eye?.room===room&&dt&&!s.calm?v.eye.slide:open
  const pan=!s.calm&&Number.isFinite(v.viewCenter)
  const offset=pan?v.viewCenter-480:0
  return v.eye={room,pan,offset,rail:snap(offset*.035),slide:slide+clamp(open-slide,-dt*2.4,dt*2.4)}
 }
 function paint(c,img,s,v,eye,t,night,dawn,details=true,flight,rain){
  const r=s.room,d=specs[r]
  if(!d)return
  const lights=details&&Aurora.active(s,night)
  // The refined kitchen looks out on the same cut-out hills and cedars as
  // the deck. The strip in the painting is too soft beside its new frame.
  if(r==='kitchen'&&window.InteriorArt?.active(s)){
   const porch=Scene.art(img.key==='kitchen-night'?'deck-night':'deck')
   if(porch){
    c.save();c.imageSmoothingEnabled=false;c.clip(d.mask)
    Terrace.outlook(c,porch,s,eye,t,night,dawn)
    if(rain)rain()
    WeatherArt.glass(c,s,t,night,0)
    c.restore()
    return
   }
  }
  // Separate the trees from the ridge even with a still camera when the sky is lit.
  // Always rebuild the bedroom glass, even when the camera is still.
  if(!eye.pan&&r!=='bed'&&!lights&&!s.discover){
   if(details&&d.deck){
    c.save();c.clip(glass(s))
    Relay.ridge(c,s,t,night,dawn);ValleyRail(c,s,v)
    c.restore()
   }
   return
  }
  // The same goes for the glass doors onto the deck, and the rec room.
  const below=r==='gameroom'&&s.gameroomArt==='refined'
  if(s.deckArt==='refined'&&(below||r==='music'&&window.InteriorArt?.active(s))){
   const porch=Scene.art(img.key==='music'||img.key==='game-room-night'?'deck-night':'deck')
   if(porch){
    c.save();c.imageSmoothingEnabled=false;c.clip(glass(s))
    Terrace[below?'lower':'doors'](c,porch,s,v,eye,t,night,dawn,details,flight,rain)
    WeatherArt.glass(c,s,t,night,eye.slide||0)
    c.restore()
    // The old view leaves a row of its boards along the threshold.
    if(!below){c.fillStyle='#20111e';c.fillRect(350.25,222,113.25,.75);c.fillRect(473.25,222,133.5,.75)}
    return
   }
  }
  const original=build(img,r)
  const layers=img.key==='bed-day'&&BedroomStyle.hybrid(s)?BedroomStyle.panorama(original,X*scale):original
  c.save()
  c.imageSmoothingEnabled=false
  c.clip(glass(s))
  c.save()
  c.translate(snap(eye.offset*.152),0)
  draw(c,layers.sky)
  WeatherArt.inside(c,s,t,night,0)
  if(lights){
   const kitchen=r==='kitchen'
   Aurora.sky(c,kitchen?330:286,kitchen?31:12,kitchen?325:418,kitchen?48:61,s.calm?0:t,.83-.42*s.rain)
  }
  if(details&&r!=='kitchen'){
   Relay.ridge(c,s,t,night,dawn)
   CedarOverlook.west(c,s,t,night)
   ValleyRail(c,s,v)
   CedarOverlook.phoneLine(c,s,night)
  }
  if(details&&(r==='bed'||r==='music'))CedarLift.pass(c,s,v,t,night,dawn,0,true)
  WeatherArt.inside(c,s,t,night,1)
  c.restore()
  if(flight)flight()
  c.save()
  c.translate(snap(eye.offset*.112),0)
  draw(c,layers.trees)
  c.restore()
  WeatherArt.inside(c,s,t,night,2)
  if(r==='bed')Scene.swallows(c,s,v,night)
  // The covered porch, glass, sill and bedroom linen all sit between
  // the viewer and the rain. Never lay streaks over the finished room.
  if(rain)rain()
  if(d.deck||d.patio){
   const shift=eye.rail
   // The floor is sheared from zero movement at the inner threshold to
   // the displacement of the balustrade at the far edge of the porch.
   const h=d.sill-(d.deck||d.rail)
   c.save();c.translate(0,d.sill)
   c.transform(1,0,-shift/h,1,0,0);c.translate(0,-d.sill)
   draw(c,layers.floor);c.restore()
   // The boards outside keep the weather of the trees behind them.
   if(!night){
    const u=WeatherArt.hour(s),y=d.deck||d.rail
    WeatherArt.overcast(c,0,y,960,h,u.rain)
    WeatherArt.moonlight(c,0,y,960,h,u.night*.7)
   }
   if(d.deck){c.save();c.translate(shift,0);draw(c,layers.fence);c.restore()}
  }
  WeatherArt.glass(c,s,t,night,eye.slide||0)
  c.restore()
  if(r==='bed'&&!BedroomStyle.hybrid(s)){
   // One uninterrupted timber sill spans the middle picture pane.
   c.save()
   c.fillStyle=night?'#0f1023':'#311618';c.fillRect(352.5,222,252,4.5)
   c.fillStyle=night?'#342134':'#733520';c.fillRect(352.5,223.5,252,3)
   c.fillStyle=night?'#483745':'#bb6433';c.fillRect(354,223.5,249,1.5)
   c.fillStyle=night?'#786269':'#ffc074'
   for(const [x,w] of [[355.5,43.5],[429,24],[532.5,58.5]])c.fillRect(x,223.5,w,1.5)
   c.restore()
  }
  if(r==='kitchen'&&!s.open.kitchen){
   c.save();c.clip(pane);c.imageSmoothingEnabled=false;c.translate(snap(-275+eye.offset*.102),snap(31))
   draw(c,layers.sky);draw(c,layers.trees);c.restore()
  }
 }
 function slider(c,r,eye,night){
  if(!specs[r]?.deck)return
  const slide=eye.slide**2*(3-2*eye.slide)
  const x=snap(604-118*slide)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  c.save();c.clip(specs[r].mask)
  rect(x-124,25,124,197,night?'#6096e20c':'#bde8ff0c')
  rect(x-4,25,6,197,'#1d1119')
  rect(x-3,25,3.5,197,night?'#55302a':'#804526')
  rect(x-2,26,1,196,night?'#a47553':'#e49954')
  rect(x-9,127,6,27,'#25151c')
  rect(x-10,129,2,23,night?'#be8053':'#ffc877')
  rect(x-9,128,4,2,'#f9dfa1');rect(x-9,151,4,2,'#a36239')
  // One reflection moves with the glass, past the stationary center stile.
  c.fillStyle=night?'#cee9ff0a':'#f9ffec12'
  c.fill(shape([[x-40,25,x-32,25,x-113,217,x-121,217],[x-27,25,x-25,25,x-107,217,x-109,217]]))
  c.restore()
  rect(474,224,130,2,night?'#a1705266':'#efdc9c9c')
 }
 return {view,clip,paint,slider}
})()
