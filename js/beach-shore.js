/* Beach art. Work on the native grid before low water exposes the steps,
   and before weather, wildlife and the two walkers go into the scene. */
window.BeachShore=(()=>{
 'use strict'
 const {sin,cos,round,floor,abs,max,min}=Math
 const seed=n=>abs(sin(n*78.233+2.31)*43758.5453)%1
 // Match the little bays in the wet sand. LowWater moves the entire
 // painted contour, including the foam, when the water level changes.
 const edge=[[0,497],[64,494],[110,499],[177,501],[245,515],[307,514],[455,515],[537,504],
  [603,498],[698,508],[775,502],[859,515],[913,514],[990,497],[1011,497],[1074,482],
  [1125,480],[1185,473],[1235,470],[1280,473]]
 const coast=new Int16Array(1280)
 for(let i=1;i<edge.length;i++){
  const [x,y]=edge[i-1],[end,h]=edge[i]
  for(let a=x;a<end;a++)coast[a]=round(y+(h-y)*(a-x)/(end-x)+sin(a/13)+.6*sin(a/5))
 }
 function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function wash(g,top,bottom,colors){
  const ink=g.createLinearGradient(0,top,0,bottom)
  for(const [stop,c] of colors)ink.addColorStop(stop,c)
  return ink
 }
 // Each ripple is a small stepped highlight with a dark break at one end.
 function ripple(g,x,y,w,c,h=1){
  rect(g,x,y,w,h,c)
  if(w>10){
   rect(g,x-w*.22,y+1,w*.29,1,c)
   if(y%3)rect(g,x+w+3,y-1,w*.22,1,c)
  }
 }
 function reflections(g,sky,inset){
  // Mirror slivers of the actual treeline with uneven intervals between
  // crests. The reflections get shorter toward the middle of the inlet.
  if(sky)for(const side of [-1,1]){
   for(let row=0;row<155;){
    const i=row+side*32,h=1+floor(seed(i)*4),jitter=round((seed(i+9)-.5)*(7+row*.26))
    const w=round(298+inset-row*1.45+13*sin(row*.16)+jitter)
    const x=side<0?0:1280-w
    const y=171+row
    g.globalAlpha=(.82-row*.003)*(.72+.25*seed(i+87))
    g.drawImage(sky,x,round(159-row*.92),w,2,x+jitter,y,w,h)
    g.globalAlpha=1
    row+=h+floor(seed(i+88)*(1+row/38))
   }
  }
  // Broken luminous shapes from the cloud banks and the red beacon.
  for(const [cx,cy,rx,ry] of [[293,220,33,34],[337,209,42,27],[515,211,42,24],[623,225,51,44],[664,214,34,21],[862,202,48,19],[1043,225,31,21],[1091,247,26,42]]){
   for(let y=cy-ry;y<cy+ry;y+=3){
    const t=abs(y-cy)/ry,w=round(rx*(1-t*t)*(.5+seed(y+cx)*.6))
    const x=round(cx+18*seed(y)-9)
    rect(g,x-w,y,w*2,2,'#b7e1ff33')
    if(y%5<2)ripple(g,x-w/2,y,w*.65,'#e9f9ff61')
   }
  }
  if(sky)for(let i=0;i<13;i++)rect(g,921+4*sin(i*4)-i%4,195+i*4,1+i%5,2,i%3?'#ed87935e':'#e4f4ff76')
 }
 function openWater(g,sky,inset=0){
  const lake=wash(g,163,509,[[0,'#206dbe'],[.14,'#378fce'],[.32,'#107ebc'],[.52,'#066c95'],
   [.66,'#078d9c'],[.76,'#25ab9e'],[.87,'#6bc0a5'],[.94,'#b8c092'],[1,'#edbe88']])
  for(let x=0;x<1280;x++){
   const y=round(164+max(0,289+inset-x,x-970+inset)*.026)
   rect(g,x,y,1,coast[x]-y+1,lake)
  }
  const glow=g.createLinearGradient(0,0,1280,0)
  for(const [p,c] of [[0,'#002d4375'],[.28,'#073b6e22'],[.49,'#308df500'],[.6,'#90ceff50'],[.8,'#056dbc0c'],[1,'#002f4899']])glow.addColorStop(p,c)
  rect(g,0,172,1280,190,glow)
  for(let y=362;y<462;y+=2){
   g.globalAlpha=(462-y)/100
   rect(g,0,y,1280,2,glow)
  }
  g.globalAlpha=1
  reflections(g,sky,inset)
  // Long runs of colour define the current. Leave pools of open blue
  // between the small ripples so the fish rings and live glints read.
  for(let i=0;i<280;i++){
   const x=seed(i)*1320-50,y=173+seed(i+422)*265
   const w=16+seed(i+8)*68,h=1+floor((y-170)/98)
   const c=i%3===0?'#043c762b':y>337?'#88f4bf33':'#92dfff38'
   ripple(g,x,y,w,c,h)
   if(i%4===0)ripple(g,x+w*.35,y+4,w*.55,c)
  }
  for(let i=0;i<218;i++){
   const x=seed(i+33)*1270,y=168+seed(i+71)*214
   ripple(g,x,y,4+seed(i)*18,i%5?'#a7efff68':'#fffee5c9')
  }
  // A narrow column of reflected sun, thinning toward the near shore.
  for(let i=0;i<132;i++){
   const z=seed(i)**2,y=165+z*223,x=773+(seed(i+51)-.5)*(93+z*312)
   ripple(g,x,y,(4+seed(i+101)*17)*(1-z*.54),i%3?'#ffffdadd':'#abf6ff9e',i%5?1:2)
   if(i%8===0){
    rect(g,x+3,y-2,1,5,'#ffffff')
    rect(g,x+2,y-1,3,3,'#fff9e1')
   }
  }
  // Small crests catch the sun just above the rippled lake bed.
  for(let i=0;i<97;i++){
   const y=round(369+seed(i+41)*114),x=round(1275*seed(i+1))
   const w=round(3+15*seed(i+91))
   const ink=y<413?'#b0f6b48d':y<450?'#daffafbb':'#fff2b3b9'
   ripple(g,x,y,w,ink)
   rect(g,x-5,y+1,5,1,ink)
   if(i%3===0)rect(g,x-1,y-1,2,3,'#fffad9ff')
  }
 }
 // Both overlooks see the same sun path and the same broken cloud light
 // as the beach. Cut a clean section of open water from the source art.
 // Below the fishing rod, fold clear water over the pier and lily pads.
 let lakeLight
 function light(){
  if(lakeLight)return lakeLight
  const base=SceneRaster.prepare(Scene.art('lake'),1280,720)
  const c=document.createElement('canvas')
  c.width=1280;c.height=284
  const g=c.getContext('2d')
  g.drawImage(base,0,-160)
  g.save();g.translate(940,0);g.scale(-1,1)
  for(let j=48;j<64;j++){
   g.globalAlpha=(j-48)/16
   g.drawImage(base,470,160+j,470,1,470,j,470,1)
  }
  g.globalAlpha=1
  g.drawImage(base,470,224,470,220,470,64,470,220)
  g.restore()
  g.globalCompositeOperation='destination-in'
  rect(g,0,0,1280,284,wash(g,0,284,[[0,'#0000'],[.02,'#000d'],[.69,'#0009'],[.93,'#000f'],[1,'#000f']]))
  return lakeLight=c
 }
 // Draw once per camera. In the slip the two pine banks come farther
 // into the opening. On the trail the nearer headland has its own plane.
 function offshore(g,sky,inset=0){
  g.save()
  g.imageSmoothingEnabled=false
  openWater(g,sky,inset)
  const tile=light()
  g.globalAlpha=.48
  if(sky)g.drawImage(tile,0,160)
  else{
   // Continue open sky reflections past the two banks of the beach.
   // Crossfade inside the clear stretch before the first rocks.
   const band=(from,to,w)=>g.drawImage(tile,from,0,w,tile.height,to,160,w,tile.height)
   const left=276,right=912,fade=80
   band(left+fade,left+fade,right-left-2*fade)
   for(const [start,end,source] of [[0,left,391],[right,1280,294]]){
    const shift=source-start
    g.globalAlpha=.31
    band(source,start,end-start)
    for(let i=0;i<fade;i+=2){
     const x=start?start-2-i:end+i
     g.globalAlpha=.48*i/fade
     band(x,x,2)
     g.globalAlpha=.31*(1-i/fade)
     band(x+shift,x,2)
    }
   }
  }
  g.restore()
 }
 // Sample the cached water before adding the launch, lines or boughs.
 // The trail sees only the upper part of the water between the trees.
 function shimmer(g,base,x,y,s,t,night,far=false){
  if(s.calm)return
  const air=ValleyDay.at(s),rain=s.rain||0
  const strength=1-.93*(air.still||0)
  const sun=strength*(1-.91*rain)*(1-(air.fog||0))*(night?.18:1)
  g.save()
  g.imageSmoothingEnabled=false
  for(let i=0;i<119;i++){
   const u=x+round(seed(i+5)*884)+203
   const d=seed(i+11),v=y+round(13+d*(far?104:197))
   const w=round(11+seed(i+3)*49),h=d>.64?2:1
   const f=sin(t*(1.65+d)+i*8.42)
   g.globalAlpha=strength*abs(f)*.64
   g.drawImage(base,u,v,w,h,u+round(f*(2+d*3)),v,w,h)
   if(f>.54&&i%3===0){
    g.globalAlpha=(f-.54)*sun
    rect(g,u,v,w*.23,1,'#d9ffff')
   }
  }
  for(let i=0;i<53;i++){
   const flash=max(0,4*sin(t*(2.1+seed(i))+i*12)-3.08)
   if(!flash)continue
   const z=seed(203+i)**1.6
   const u=x+773+round((seed(i+84)-.5)*(138+z*255))
   const v=y+7+round(z*(far?105:162))
   g.globalAlpha=sun*flash
   rect(g,u-4,v,9,1,'#efffff')
   rect(g,u,v-2,1,5,'#fff9d1')
  }
  g.restore()
 }
 function water(g,sky,refined){
  openWater(g,sky)
  for(let x=0;x<1280;x++){
   const y=coast[x]
   if(refined){
    // Leave a continuous bed of wet sand under the moving swash.
    rect(g,x,y-12,1,8,'#cd895781')
    rect(g,x,y-6,1,17,'#cb8856')
    rect(g,x,y+4,1,7,'#e3a46677')
    continue
   }
   rect(g,x,y-12,1,8,'#b0784b38')
   rect(g,x,y-4,1,4,'#fff5c38a')
   rect(g,x,y-1,1,2,'#fffade')
   if(sin(.079*x)+sin(.34*x)>.35)rect(g,x,y-2,1,1,'#fff7df')
   if(sin(.064*x)<-.2)rect(g,x,y-6-round(2*cos(x*.056)),1,1,'#fff9c99a')
  }
  // Cool post shadows, with little steps where the light catches them.
  for(const [x,y,h] of [[333,298,93],[439,299,91],[315,385,91],[437,378,109]]){
   for(let j=0;j<h;j++){
    const w=round(17+5*sin(j*.77)+2*sin(j*.2))
    rect(g,x-w+3,y+j,w+10,1,j%8?'#08325257':'#024f704b')
    if(j%13===0)rect(g,x-w-4,y+j,10,1,'#92ffe390')
   }
  }
 }
 // Extract only the silhouettes of fishing gear, lily pads and fronds
 // that overlap the newly drawn water and sand.
 function foreground(g,x,y,w,h,keep){
  const source=g.getImageData(x,y,w,h).data
  return ()=>{
   const tile=g.getImageData(x,y,w,h),a=tile.data
   for(let i=0;i<a.length;i+=4){
    if(keep(source[i],source[i+1],source[i+2],x+i/4%w,y+floor(i/4/w))){
     a[i]=source[i];a[i+1]=source[i+1];a[i+2]=source[i+2]
    }
   }
   g.putImageData(tile,x,y)
  }
 }
 // 80/20 keeps the original pattern of sunlight. Bring the grains closer
 // to two warm tones without moving any shadow edges or sampling neighbours.
 function sandTones(g){
  const frame=g.getImageData(0,524,1280,196),a=frame.data
  const shade=[183,121,91],sun=[255,187,101]
  for(let i=0;i<a.length;i+=4){
   const r=a[i],green=a[i+1],b=a[i+2]
   // Leave the ferns, deep ink and bright flecks alone. Ease in from
   // the wet strip over the first sixteen rows of sand.
   if(r-green<32||green-b<10||green<=60||green>=248)continue
   const tone=green<147?shade:sun
   const amount=.42*min(1,floor(i/(1280*4))/16,(green-60)/42,(248-green)/38)
   for(let j=0;j<3;j++)a[i+j]+=(tone[j]-a[i+j])*amount
  }
  g.putImageData(frame,0,524)
 }
 // The pattern of sun and shade runs from the high right bank down to
 // the left. A few broken edges suggest the shadows of hanging boughs.
 function patch(g,c,cx,cy,w,h,slant){
  g.fillStyle=c
  for(let j=-h;j<=h;j++){
   const a=cy+j,v=j/h,x=cx-j*slant
   const edge=w*(1-v*v)*(.79+.12*sin(a*.36+cx)+.09*sin(a*.73))
   const offset=min(11,w*.24)*sin(a*.54+cx)
   const left=round(x-edge+offset),right=round(x+edge+offset)
   g.fillRect(left,a,right-left,1)
  }
 }
 // `shaded` is the same sand under cloud, all in one even light.
 function sand(g,refined,shaded){
  const base=wash(g,468,720,shaded?[[0,'#cd8466'],[.34,'#d18c6b'],[.63,'#c27d62'],[1,'#94564b']]:[[0,'#f2aa66'],[.34,'#ffc777'],[.63,'#ffb862'],[1,'#c87949']])
  rect(g,0,465,1280,255,base)
  // A wet band of sand follows the same contour as the wave.
  for(let x=0;x<1280;x++){
   const y=coast[x]
   rect(g,x,y,1,13+4*cos(x/35),'#bd7154a8')
   rect(g,x,y,1,4,'#aa544498')
   if(sin(x*.065)>0)rect(g,x,y+5,1,1,'#ffcf81')
  }
  const shade=wash(g,500,720,[[0,'#cc8365'],[.53,'#b26e58'],[1,'#8a544c']])
  const penumbra=wash(g,490,720,[[0,'#ee9654'],[.6,'#da8250'],[1,'#a45943']])
  const branches=shaded?[]:[
   [31,530,115,34,1.9],[105,575,147,38,2.1],[96,630,164,99,1.74],
   [244,568,98,30,2.2],[198,670,97,46,1.8],[319,688,68,53,1.7],
   [743,550,104,36,1.82],[639,598,99,49,2.1],[513,645,168,41,1.9],
   [465,696,112,49,2.1],[658,652,60,39,1.6],
   [1173,553,125,47,1.91],[1258,584,118,47,1.95],[1016,618,115,55,2.16],
   [893,672,149,59,1.72],[1160,685,142,63,1.6],[1156,629,64,32,2.2],
   [737,722,88,62,2.4],[1301,637,137,55,1.9]
  ]
  for(const [x,y,w,h,k] of branches)patch(g,penumbra,x,y,w+19,h+5,k)
  for(const [x,y,w,h,k] of branches)patch(g,shade,x,y,w,h,k)
  for(const [x,y,w,h,k] of branches){
   for(let j=0;j<12;j++){
    const i=x+j*31,v=round((seed(i)-.5)*h*1.7)
    const u=round(x-v*k+(seed(i+5)-.5)*w*1.65)
    patch(g,j%3?'#542b4133':penumbra,u,y+v,8+round(seed(i+12)*31),3+round(seed(i+8)*11),k)
    if(j%2){
     patch(g,base,u-11,y+v-4,8+round(seed(i+29)*16),2+round(seed(i+21)*5),k)
     rect(g,u-8,y+v-6,7,1,'#ffda84')
    }
   }
  }
  // Small breaks in the canopy carry the light down to the fern beds.
  if(refined&&!shaded)for(const [x,y,w,h] of [[15,604,15,5],[75,630,35,8],[120,614,17,3],
    [186,674,18,6],[45,661,19,4],[1132,695,14,4],[1233,621,29,6],[1184,651,26,5]]){
   patch(g,'#67344749',x+15,y+3,w+9,h+3,1.85)
   patch(g,'#ef9a5170',x,y,w,h,1.85)
   patch(g,'#ffc36b9e',x-6,y-1,round(w*.57),round(h*.6),1.85)
   rect(g,x+4,y-3,7,1,'#ffcd849e')
  }
  // A short shadow under each piling continues the diagonal of the trees.
  g.fillStyle=shaded?'#57284248':'#57284291'
  g.fill(new Path2D('M301 507H454L441 522H298L275 531L277 523Z M445 512H457V524L428 534H412Z'))
  // Lines of drift and a few shells leave most of the walk clear.
  for(let i=0;i<159;i++){
   const x=round(seed(i+16)*1280),y=round(524+seed(i+673)*199),w=round(3+seed(i)*17)
   rect(g,x,y,w,1,'#732d303b')
   rect(g,x+3,y-1,w*.53,1,'#ffeb994d')
   if(i%3===0)rect(g,x+w+3,y-2,3,1,'#6624394d')
  }
  for(const [x,y] of [[49,576],[137,530],[187,606],[286,584],[411,551],[460,678],[602,611],[696,579],[817,628],[878,544],[999,565],[1095,665],[1217,593]]){
   rect(g,x-4,y+2,10,2,'#67253487');rect(g,x-2,y,7,3,'#b25e44')
   rect(g,x-1,y-1,5,2,'#ffc986');rect(g,x-1,y-1,3,1,'#fff2bd')
   rect(g,x+7,y+4,4,1,'#8e433a');rect(g,x+8,y+3,3,1,'#ffda87')
   rect(g,x+14,y+2,2,1,'#713436')
  }
 }
 const pier=new Path2D(`
  M0 0H1280V720H0Z
  M321 257Q330 248 342 256L343 276H430V256Q439 247 450 255L449 322
  L439 323L444 461Q462 461 457 477V522Q446 530 431 523L430 517H317
  V522Q303 529 291 521V471Q291 463 307 462L318 356L324 321H321Z`)
 function paint(g,refined=false,shaded=false){
  const under=document.createElement('canvas')
  under.width=1280;under.height=720
  under.getContext('2d').drawImage(g.canvas,0,0)
  const frond=(r,green)=>green>r*.88||r<92
  const details=[
   foreground(g,0,249,155,81,(r,green,b)=>green>b*.96||r>170),
   foreground(g,305,225,82,144,(r,green,b,x,y)=>r>green||green<79||abs(x-(387-(y-224)*.55))<3),
   foreground(g,242,286,18,10,(r,green)=>r>green||green<88)
  ]
  if(!refined)details.push(foreground(g,0,610,213,110,frond),foreground(g,1080,610,200,110,frond))
  g.save()
  g.imageSmoothingEnabled=false
  g.clip(pier,'evenodd')
  sand(g,refined,shaded)
  water(g,under,refined)
  // Keep the original underpainting visible through the open water.
  // Let more of the light pattern on the lake bed through in the shallows.
  if(refined){
   // Keep the caustics right up to the moving edge. Mask out the old
   // foam and the former fern silhouettes, including their highlights.
   const layer=under.getContext('2d')
   layer.globalCompositeOperation='destination-in'
   const tone=wash(layer,0,720,[[0,'#0000'],[.226,'#0000'],[.232,'#000e'],[.5,'#0009'],[.59,'#000f'],[.73,'#000e'],[.77,'#000a'],[1,'#000b']])
   rect(layer,0,0,1280,720,tone)
   layer.globalCompositeOperation="destination-out"
   for(let x=0;x<1280;x++){
    const y=coast[x]
    layer.clearRect(x,y-11,1,26)
    rect(layer,x,y-19,1,8,'#0006')
    rect(layer,x,y+15,1,14,'#000a')
   }
   const fade=wash(layer,589,613,[[0,'#0000'],[1,'#000']])
   for(let x=0;x<333;x++){
    layer.globalAlpha=min(1,(333-x)/120)
    rect(layer,x,589,1,131,fade)
    rect(layer,1279-x,589,1,131,fade)
   }
   g.globalAlpha=.41
   g.drawImage(under,0,0)
  }else{
   for(const [y,h,opacity] of [[164,191,.30],[355,135,.38],[490,230,.17]]){
    g.globalAlpha=opacity
    g.drawImage(under,0,y,1280,h,0,y,1280,h)
   }
  }
  g.restore()
  for(const restore of details)restore()
 }
 // Short fronts roll in independently around the pier. They disappear
 // as they reach the edge, leaving the darker wet strip behind.
 function wavelets(g,s,t,night,strength){
  if(s.calm||strength<.1)return
  const dry=LowWater.dry(s)
  g.save()
  g.resetTransform()
  for(let i=0;i<32;i++){
   const x=round(seed(i+374)*1120+21)
   if(x<489&&x>263||dry&&x<330)continue
   const phase=(t*(.24+.16*seed(i))+x/177+i*.56)%1
   const crest=sin(phase*Math.PI)
   const y=coast[x]-round(LowWater.recede(x*.75,s)*4/3+11*(1-phase))
   g.globalAlpha=crest*strength*(1-.5*s.rain)*.87
   const w=round((4+23*seed(i+4))*crest)
   rect(g,x-w/2,y,w,1,night?'#86b6ec':'#fffce0')
   if(crest>.8)rect(g,x+w/2+2,y-1,4,1,night?'#7197d6':'#fff8b4')
  }
  g.restore()
 }
 // Ripples arrive at an angle, run up the bank and drain more slowly.
 // The dog and the water renderer use the same wet/dry boundary.
 function edgeAt(x,t,wave){
  const phase=t*1.73+x*.016+sin(x*.039)*.75
  return coast[x]+round(wave*(4.8*sin(phase)+1.1*sin(phase*2)+1.6*sin(x*.042-t*2.23)))
 }
 function shoreHeight(x,s,t){
  const u=max(0,min(1279,round(x*4/3)))
  const strength=s.calm?0:1-.93*(ValleyDay.at(s).still||0)
  return edgeAt(u,t,strength)*.75-LowWater.recede(x,s)
 }
 const tide=new Int16Array(1160)
 let waterLevel
 const washArea=new Path2D(`M0 384H1160V536H0Z
  M6 496L21 479H44V473H59V479H91V512H59V531H44V512H21Z
  M947 486L980 488L968 524H936Z`)
 // Paint a narrow strip of translucent water with a broken line of foam.
 // The high-water mark stays behind on the sand as each front retreats.
 function surf(g,s,t,dusk,wave){
  const low=LowWater.variant(s)
  if(low!==waterLevel){
   waterLevel=low
   for(let x=0;x<tide.length;x++)tide[x]=round(LowWater.recede(x*.75,s)*4/3)
  }
  const dry=LowWater.dry(s)
  if(s.calm){t=0;wave=0}
  const ink=(day,night)=>'rgb('+day.map((c,i)=>round(c+(night[i]-c)*dusk)).join(',')+')'
  const wash=ink([255,234,172],[74,113,164]),foam=ink([255,254,223],[127,173,222])
  const teal=ink([105,187,177],[32,63,104])
  g.save();g.resetTransform();g.clip(washArea,'evenodd')
  // Group runs on the same scanline. Leave masonry and pilings fixed.
  for(let x=0;x<tide.length;){
   if(x===290){x=458;continue}
   if(dry&&x<290){x=290;continue}
   const u=x,y=edgeAt(x,t,wave)-tide[x]
   const top=coast[x]-tide[x]-15
   while(++x<tide.length&&x!==290&&x-u<7&&coast[x]-tide[x]===top+15&&edgeAt(x,t,wave)-tide[x]===y){}
   const width=x-u,crest=sin(u*.085+t*2.6)+.7*sin(u*.37-t)
   g.globalAlpha=.29;rect(g,u,top,width,y-top,teal)
   g.globalAlpha=.39;rect(g,u,y-5,width,5,wash)
   g.globalAlpha=.62;rect(g,u,y-2,width,2,wash)
   g.globalAlpha=.79+.12*crest;rect(g,u,y-1,width,crest>.43?2:1,foam)
   if(crest>.72)rect(g,u,y-3,width,1,foam)
   if(crest>-.2){
    g.globalAlpha=.55
    rect(g,u,y-9+round(sin(u*.063+t*3)*2),width,1,wash)
    if(crest>.48)rect(g,u,top-8+round(3*sin(u*.074+t*2.1)),width,1,foam)
   }
  }
  g.restore()
 }
 return {paint,sandTones,wavelets,surf,shoreHeight,offshore,shimmer}
})()
