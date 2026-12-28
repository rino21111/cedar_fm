/* The house, furniture and touch targets share a 960 by 540 logical stage. */
(() => {
 const canvas=document.querySelector('#stage canvas')
 // Sun on the painted day bed, in the painting's own pixels.
 const cushionSun=new Path2D('M39 608L52 601L70 599L59 611L52 612L48 637L38 631Z M72 616L89 601L111 612L124 617L135 628L118 631L102 627L72 645L59 647Z')
 const ctx=canvas.getContext('2d',{alpha:false})
 const raster=SceneRaster.stageRaster(ctx)
 // Keep the room's actual furnished plate intact for in-place comparisons.
 const furnished=new WeakMap()
 function furnish(original,s){
  let plate=furnished.get(original)
  if(!plate){
   plate=document.createElement('canvas')
   plate.width=original.width;plate.height=original.height
   const g=plate.getContext('2d',{alpha:false})
   g.imageSmoothingEnabled=false
   g.drawImage(original,0,0)
   if(s.room==='sauna'){
    TeaFinish.paint(g)
    TeaCraft.paint(g)
    TeaBench.paint(g,s)
   }else if(s.room==='passage'){
    IntakeRoom.paint(g)
    IntakeStone.paint(g)
    IntakeFinish.paint(g)
    IntakeStone.ivy(g)
   }else{
    // The same boards without the sun on them, for rain and nightfall.
    const dull=document.createElement('canvas')
    dull.width=plate.width;dull.height=plate.height
    BoathouseFloor.paint(dull.getContext('2d'),false)
    BoathouseFrame.paint(dull.getContext('2d'),false)
    plate.dull=dull
    BoathouseFloor.paint(g)
    BoathouseFrame.paint(g)
   }
   furnished.set(original,plate)
  }
  return plate
 }
 function refinedInterior(original,s,v,t,night,dawn){
  const plate=furnish(original,s)
  ctx.save();ctx.resetTransform();ctx.imageSmoothingEnabled=false
  ctx.drawImage(plate,0,0)
  if(plate.dull){
   const u=WeatherArt.hour(s),shade=Math.max(night?1:u.night,Math.min(1,(s.rain||0)*1.2))
   if(shade>.01){ctx.globalAlpha=shade;ctx.drawImage(plate.dull,0,0);ctx.globalAlpha=1}
  }
  if(s.room==='sauna')TeaFinish.animate(ctx,s,v,t,night,dawn)
  else if(s.room==='passage'){
   IntakeRoom.animate(ctx,s,t,night)
   IntakeFinish.animate(ctx,s,v,t,night,dawn)
  }
  else BoathouseFloor.animate(ctx,s,t,night,dawn)
  ctx.restore()
 }
 const transition=document.createElement('canvas').getContext('2d')
 const art={},lights={
  yard:['yard','yard','yard'],trail:['trail','trail','trail'],lake:['lake','lake','lake'],bed:['bed','bed-day','bed-night'],kitchen:['kitchen','kitchen','kitchen-night'],music:['music-day','music-day','music'],deck:['deck','deck','deck-night']}
 for(const [id,place] of Object.entries(window.Discover?.rooms||{})){
  lights[id]=place.lights||Array(3).fill(place.art)
 }
 // Something for later on. It gives way to whatever is needed first.
 const warm=name=>load(name,true)
 function load(name,spare){
  // As a callback for a list, the second argument is a place in it.
  spare=spare===true
  if(art[name]){if(!spare&&!art[name].ok)SceneRaster.hurry(art[name]);return art[name].ready}
  const a=art[name]=new Image()
  a.key=name
  a.ready=SceneRaster.loadImage(a,name.includes('.')?name:name+'.png',spare).then(()=>{
   // The pool is also seen through the glasses, on film and while swimming.
   const view=name==='fernpool'?SceneRaster.fernPool(a):a
   view.ok=true;view.ready=a.ready;art[name]=view
   return view
  }).catch(error=>{
   console.warn('Cedar FM room art',error)
   delete art[name]
   return null
  })
  return a.ready
 }
 // The room behind a close-up, in shade, centred on the thing being used.
 // At least `wide` by `tall` of the painting fits, so the painted copy of a
 // cabinet stays hidden behind the real one on an upright phone too.
 // Whole screen pixels per painted pixel keep it as sharp as the equipment.
 function backdrop(root,name,x,y,wide,tall,shade){
  const c=document.createElement('canvas')
  c.className='room-behind';c.setAttribute('aria-hidden','true');root.prepend(c)
  load(name).then(a=>{
   if(!a||!root.isConnected)return
   const paint=()=>{
    if(!c.isConnected){observer.disconnect();return}
    const w=Math.round(root.clientWidth*devicePixelRatio),h=Math.round(root.clientHeight*devicePixelRatio)
    if(!w||!h)return
    const k=Math.max(1,Math.min(Math.round(h/tall),Math.floor(w/wide)),Math.ceil(h/a.height),Math.ceil(w/a.width)),sw=w/k,sh=h/k
    const left=Math.round(Math.max(0,Math.min(a.width-sw,x-sw/2)))
    const top=Math.round(Math.max(0,Math.min(a.height-sh,y-sh/2)))
    c.width=w;c.height=h
    const g=c.getContext('2d');g.imageSmoothingEnabled=false
    g.drawImage(a,left,top,sw,sh,0,0,w,h)
    if(typeof shade==='function')shade(g,w,h)
    else{g.fillStyle=shade;g.fillRect(0,0,w,h)}
   }
   const observer=new ResizeObserver(paint)
   observer.observe(root)
  })
  return c
 }
 // A painted close-up keeps its own shape, so a taller or wider window has room
 // to spare. Carry the paint on into it on the same pixel grid, folded at the
 // edge and falling into shade. `band` and `side` are how much of the edges is
 // bare, in 540ths of the picture, so nothing on them turns up twice. A picture
 // with less room under it in one of its views can say so in `data-foot`.
 // A picture with more than plain boards at its top and bottom can `carry` its
 // own paint on instead. It draws away from y=0 and returns
 // how far to let that show, 1 being the usual depth, or 0 if it drew nothing.
 // A picture lying on boards can name a `table` to lie on. Its edges fade into
 // that instead of into the dark.
 function beyond(root,picture,band,side=band,carry,table){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  if(!g)return
  c.className='room-behind';c.setAttribute('aria-hidden','true');root.prepend(c)
  if(table)load(table)
  const slip=table&&document.createElement('canvas'),laid=slip?.getContext('2d')
  // Bare wood from the middle of the bench, clear of the tools along its sides.
  function boards(img,w,h){
   const W=img.width*.58,H=img.height*.84,k=Math.max(w/W,h/H),sw=w/k,sh=h/k
   g.drawImage(img,img.width*.29+(W-sw)/2,img.height*.06+(H-sh)/2,sw,sh,0,0,w,h)
   g.fillStyle='#1a0f1370';g.fillRect(0,0,w,h)
  }
  // One turn of the picture's edge, thinning out over the boards.
  function lay(end,gap,w,h,left,top){
   const n=Math.min(gap,Math.round(h*(left?side:band)/540))
   slip.width=left?n:w;slip.height=left?h:n
   laid.save()
   if(left){laid.translate(n,0);laid.scale(-1,1);laid.drawImage(picture,end?w-n:0,0,n,h,0,0,n,h)}
   else{laid.translate(0,n);laid.scale(1,-1);laid.drawImage(picture,0,end?h-n:0,w,n,0,0,w,n)}
   laid.restore()
   const near=end?0:n,far=n-near,fade=left?laid.createLinearGradient(near,0,far,0):laid.createLinearGradient(0,near,0,far)
   fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
   laid.globalCompositeOperation='destination-in';laid.fillStyle=fade;laid.fillRect(0,0,slip.width,slip.height)
   if(left)g.drawImage(slip,end?left+w:left-n,0);else g.drawImage(slip,0,end?top+h:top-n)
  }
  // Fold back and forth along one edge. In here the picture's near edge is x=0
  // and the margin runs away from it to the left.
  function fold(gap,deep,far,wide,from,dark,strip){
   for(let i=0;i*deep<gap;i++){
    const n=Math.min(deep,gap-i*deep),flip=i%2===0
    g.save();g.translate(-i*deep,0)
    if(flip)g.scale(-1,1);else g.translate(-n,0)
    strip(flip?0:deep-n,n)
    g.restore()
   }
   const shade=g.createLinearGradient(0,0,-far,0)
   shade.addColorStop(0,from);shade.addColorStop(1,dark)
   g.fillStyle=shade;g.fillRect(-gap,0,gap,wide)
  }
  const paint=()=>{
   if(!c.isConnected){clearInterval(timer);observer.disconnect();return}
   const a=root.getBoundingClientRect(),b=picture.getBoundingClientRect(),k=b.height/picture.height
   const w=picture.width,h=picture.height
   let left=Math.ceil((b.left-a.left)/k),top=Math.max(0,Math.ceil((b.top-a.top)/k)),foot=Math.max(0,Math.ceil((a.bottom-b.bottom)/k))
   if(left>Math.max(top,foot))top=foot=0;else left=0
   c.hidden=top+foot+left<1||document.hidden
   if(c.hidden)return
   const wide=w+left*2,tall=h+top+foot
   if(c.width!==wide||c.height!==tall){c.width=wide;c.height=tall}
   Object.assign(c.style,{inset:'auto',left:b.left-a.left-left*k+'px',top:b.top-a.top-top*k+'px',width:wide*k+'px',height:tall*k+'px'})
   g.imageSmoothingEnabled=false
   const size=left?w:h
   // Whatever stands at the sides turns up again in the margin, so that goes dark
   // sooner than bare boards do. An open view has no frame, so it starts unshaded.
   const open=picture.dataset.open!=null,wood=table&&art[table]?.ok&&art[table]
   if(wood)boards(wood,wide,tall)
   for(const end of [0,1]){
    const gap=left||(end?foot:top)
    if(!gap)continue
    if(wood){lay(end,gap,w,h,left,top);continue}
    const bare=left?side:end?picture.dataset.foot??band:band,edge=Math.max(4,Math.round(h*bare/540))
    const far=left?size*(edge>h*.05?.105:edge>h*.02?.05:.022):Math.min(Math.max(gap,size*.09),Math.max(size*.17,edge*2.2))
    // At the sides one turn reaches the dark. Shorter turns made a paper chain.
    const deep=left?Math.max(edge,Math.ceil(far)):edge
    if(!left&&carry){
     g.save();g.translate(0,end?top+h:top)
     g.beginPath();g.rect(0,end?0:-gap,w,gap);g.clip()
     const seen=carry(g,!!end,gap,w)
     if(seen){
      const shade=g.createLinearGradient(0,0,0,(end?far:-far)*seen)
      shade.addColorStop(0,'#1a0f1300');shade.addColorStop(1,'#1a0f13e8')
      g.fillStyle=shade;g.fillRect(0,end?0:-gap,w,gap)
     }
     g.restore()
     if(seen)continue
    }
    g.save()
    if(left){g.translate(end?left+w:left,0);if(end)g.scale(-1,1)}
    else{g.transform(0,1,1,0,0,end?top+h:top);if(end)g.scale(-1,1)}
    fold(gap,deep,far,left?h:w,left||open?'#1a0f1300':'#1a0f1340',left?'#1a0f13':'#1a0f13e8',(near,n)=>{
     const from=end?size-near-n:near
     // Turn the far edge round, so both ends read outward from the picture.
     if(end){g.translate(n,0);g.scale(-1,1)}
     if(left)g.drawImage(picture,from,0,n,h,0,0,n,h)
     else{g.transform(0,1,1,0,0,0);g.drawImage(picture,0,from,w,n,0,0,w,n)}
    })
    g.restore()
   }
  }
  // Steam, light and leaves move slowly. A few frames a second is enough.
  const timer=setInterval(paint,200),observer=new ResizeObserver(paint)
  observer.observe(root);observer.observe(picture);paint()
 }
 const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(x,h))
 const seed=n=>Math.abs(Math.sin(n*478.11+73.27)*24131.51)%1
 const sin=Math.sin, pi=Math.PI
 function tint(col){ctx.fillStyle=col}
 function rect(x,y,w,h,col){tint(col);ctx.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col){tint(col);ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,pi*2);ctx.fill()}
 function glow(x,y,r,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  rect(x-r,y-r,2*r,2*r,g)
 }
 function block(x,y,pat,palette,sz=2){
  const {a,d,e,f}=ctx.getTransform()
  ctx.save()
  ctx.resetTransform()
  const x0=Math.round(x*a+e),y0=Math.round(y*d+f)
  for(let r=0;r<pat.length;r++)for(let j=0;j<pat[r].length;j++){
   const color=palette[pat[r][j]]
   if(!color)continue
   const l=Math.round(sz*j*a),t=Math.round(sz*r*d)
   rect(x0+l,y0+t,Math.round(sz*(j+1)*a)-l,Math.round(sz*(r+1)*d)-t,color)
  }
  ctx.restore()
 }
 // The toy leaves the floor during a throw. Its ink and shading stay
 // registered to the same 52 × 29 cel in the air and on the rug.
 const duckCels=[]
 function squeaker(night){
  const key=+night
  if(duckCels[key])return duckCels[key]
  const el=document.createElement('canvas');el.width=52;el.height=29
  const g=el.getContext('2d'),ink=night?'#211225':'#4b231d'
  function body(path,fill,edge=ink,width=1.25){
   g.fillStyle=fill;const p=new Path2D(path);g.fill(p)
   if(edge){g.lineJoin='round';g.lineWidth=width;g.strokeStyle=edge;g.stroke(p)}
  }
  function fleck(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  const amber=g.createLinearGradient(0,1,0,27)
  for(const [n,c] of [[0,'#ffef98'],[.4,'#ffd158'],[.61,'#ffde79'],[.86,'#e29932'],[1,'#a44320']])amber.addColorStop(n,c)
  body('M10 17Q7 15 7 10Q7 2 16 1Q25 1 26 9L25 14Q31 11 40 13Q46 14 50 9Q51 19 46 23Q42 28 30 28Q15 29 11 21Z',amber)
  body('M16 20Q28 25 41 20Q46 19 49 14Q47 25 37 26L23 26Q17 25 16 20','#cc632178',null)
  body('M13 17Q23 19 25 11Q25 17 20 19L16 20Z','#c7611e81',null)
  body('M24 17Q28 13 36 16Q40 17 44 15Q42 19 39 19L41 19Q39 22 33 23Q26 24 24 20Z','#f6b840','#b05624')
  body('M25 18Q28 15 35 17L41 17Q36 19 32 18L28 20Z','#ffe585',null)
  body('M9 11Q7 13 3 13L1 15Q3 19 10 17L14 15Z','#f87420','#7a2b1d')
  fleck(3,15,7,1,'#b13817');fleck(5,13,4,1,'#ffb752')
  fleck(12,7,3,5,ink);fleck(11,8,5,3,ink);fleck(13,8,1,1,'#fff4ca')
  for(const [x,y,w] of [[11,4,3],[14,3,5],[19,4,2],[22,6,1],[29,13,6],[36,14,3],[43,14,2],[44,21,1]])
   fleck(x,y,w,1,'#fff3b2')
  fleck(16,12,3,1,'#ffac45')
  if(night){g.globalCompositeOperation='source-atop';fleck(0,0,52,29,'#3b1d367d')}
  return duckCels[key]=el
 }
 function duck(x,y,night,s){
  if(window.Mementos?.drawToy(ctx,s,x,y,night))return
  if(s.duck.room!=='air'){
   oval(x-1,y,21,3.7,'#35162752')
   oval(x+1,y-.5,14,2.25,'#2611268a')
  }
  ctx.save();ctx.imageSmoothingEnabled=false
  ctx.drawImage(squeaker(night),SceneRaster.snap(x-19.5),SceneRaster.snap(y-21),39,21.75)
  ctx.restore()
 }
 // The same barn swallows seen through the glasses. Each bird folds its
 // wings only at touchdown and clears the sill before leaving the pane.
 function swallows(g,s,v,night){
  const until=v.fx.swallows
  if(!until||night||v.t>=until)return
  const sky=CedarBirds.skyAt(s.minute,s.rain)
  for(const side of [1,-1]){
   const perch=side>0?481:525
   const age=v.t-until+9-(side>0?0:.36)
   const left=until-v.t-(side>0?.44:0)
   if(age<0||left<=0)continue
   const start=age<1.23,end=left<1.07
   const u=s.calm?0:start?1-age/1.23:end?1-left/1.07:0
   const x=perch-side*(177*u+22*sin(pi*u))
   const y=222-112*u*u-(end?35:10)*sin(pi*u)
   const glance=age>3.2&&age<5.8
   const f={x,y,face:(end||glance?-1:1)*side,size:.48,
    air:u>0,flap:Math.floor(age*19)%6,blink:age%3.7<.1,
    pose:u>0?'flight':!s.calm&&age%2.7>2.17?'dip':'rest'}
   CedarBirds.paintBird(g,6,f,sky)
  }
 }
 const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111']
 function display(m,t,x=291,y=178.5){
  rect(x-15,y-4.5,30,9,'#25151b');glow(x,y-.5,20,'#ff7e1b32')
  const time=UI.clock(m)
  const rows=Array.from({length:5},(_,r)=>[...time].map(ch=>ch===':'?
   (t%2<1.3&&r%2?'1':'0'):digits[ch].slice(r*3,r*3+3)).join('0'))
  const step=Math.max(1.4,960/canvas.width)
  block(x-8.5*step,y-2.5*step,rows,{'1':'#ffaf35'},step)
 }
 function steam(x,y,t){
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
   const a=(t*.36+i*.25+j*.019)%1
   rect(x+Math.round(sin(a*10+i*3)*3+a*4),y-Math.round(a*33),2.6,2.6,'rgba(255,248,222,'+(1-a)*.34+')')
  }
 }
 function edgeOfDoor(night){
  // The door opens away from the kitchen. The exposed jamb retains
  // its latch plate and hinges, with the deck below the worn threshold.
  const frame=night?'#341e29':'#6a2b1a',ink='#200f16'
  rect(84,70,10,176,ink);rect(85,71,8,174,frame)
  rect(85,71,1.5,174,night?'#835132':'#c57237')
  rect(88,71,4.5,174,night?'#2d2631':'#77603d')
  rect(91.5,71,1,174,night?'#71563b':'#c3af6d')
  for(const y of [81,226]){
   rect(85,y,4,8,ink);rect(85.5,y+.75,3,6.5,night?'#855435':'#c69553')
   rect(86,y+1,1,6,'#ffdda1')
  }
  rect(89.5,158,8,4,ink);oval(96,160,3.6,4,ink)
  oval(96,159.5,2.7,3,night?'#b06a27':'#d58123')
  rect(95,157.5,1.5,1.5,'#ffe881')
  rect(84,244,73,3,ink);rect(85,244,71,2,night?'#9b6040':'#d7914d')
  rect(94,244,35,1,'#ffdc8b');rect(141,244,8,1,'#eebb78')
  rect(155,70,2,174,'#26111d93')
 }
 function toastSlice(rise,night){
  ctx.save();ctx.scale(.75,.75);ctx.translate(560,196-Math.round(rise*4/3))
  const {box,dot}=SceneRaster.pens(ctx),k=(day,dusk)=>night?dusk:day
  for(let y=-21;y<1;y++){
   const a=[7,10,11,12,13,13,13,12,12][y+21]||10
   dot(-a,y,k('#602817','#461c20'),2*a+1)
   if(y===-21)continue
   dot(1-a,y,k('#b5531c','#9a4319'),2*a-1)
   if(y<-19)continue
   dot(3-a,y,k('#f0a43e','#d68226'),2*a-5)
   if(y>-18)dot(5-a,y,k('#ffcd70','#ed9234'),2*a-9)
  }
  box(-7,-19,7,1,k('#ffe39a','#ffb75c'))
  for(let i=0;i<26;i++)dot(-5+Math.round(seed(i+7)*10),-16+Math.round(seed(i)*14),k(i%3?'#d99238':'#fff0b4',i%3?'#b8641f':'#ffbf6c'),i%4?1:2)
  box(-9,-3,19,3,'#71342171')
  ctx.restore()
  if(rise<1.5){
   // The near lip of the slot.
   rect(408.75,147,26.25,.75,night?'#1c1121':'#311921')
   rect(408.75,147.75,26.25,.75,night?'#e5a267':'#e4c6a5')
  }
 }
 // Cast iron on the front burner. The short handle clears the crock
 // and a paused batch stays visible when you leave the stove.
 function skillet(q,t,night){
  const cake=q?.phase==='pan'&&q.pan[0]
  ctx.save()
  ctx.scale(.75,.75);ctx.translate(1001,214)
  const {box,line,oval}=SceneRaster.pens(ctx)
  const k=(day,dusk)=>night?dusk:day
  const ink=k('#2f1822','#1c1121'),iron=k('#4b3841','#33232f'),rim=k('#c1845e','#95583c')
  oval(-1,9,22,3,'#36182575')
  line(-40,-9,-18,-2,ink,6);line(-39,-8,-18,-1,iron,4)
  line(-39,-8,-20,-2,k('#a06d56','#6f4539'));box(-37,-6,4,2,ink)
  for(let y=0;y<9;y++){
   const a=y<4?21:y<6?20:y<8?18:15
   box(-a,y,2*a+1,1,ink);if(y<8)box(1-a,y,2*a-1,1,y<5?iron:k('#3d2a34','#281a26'))
  }
  box(-12,6,8,1,rim);box(9,5,5,1,k('#825243','#633636'))
  oval(0,0,21,6,ink);oval(0,0,20,5,rim);oval(0,0,18,4,ink);oval(0,1,16,3,iron)
  box(-13,-4,7,1,k('#ffe1ab','#d88950'));box(-4,-5,10,1,k('#e8af7a','#b37b56'))
  box(5,2,8,1,k('#7a5148','#5b3437'))
  if(cake){
   oval(0,1,13,3,'#9f4d24');oval(0,0,13,3,cake.turned?'#cf742c':'#efbe6f')
   box(-7,-2,7,1,'#ffdfa0');box(5,-1,2,1,'#a45225')
   ctx.scale(4/3,4/3)
   if(q.temp>112)steam(0,-3,t)
  }
  ctx.restore()
 }
 function waterBowl(t,night,level){
  ctx.save();ctx.translate(House.bowl.x,House.bowl.y)
  oval(0,0,12.5,4.9,night?'#211426':'#37232c')
  // The original painting showed kibble. Keep the steel interior
  // visible as the stream fills it and the dog laps the water away.
  oval(0,.8,11,3.6,night?'#392330':'#684639')
  oval(0,1.7,8.5,2.2,night?'#52313a':'#977155')
  if(!level){ctx.restore();return}
  ctx.translate(0,1.7*(1-level));ctx.scale(.7+.3*level,.43+.57*level)
  oval(0,.6,11.6,3.9,night?'#3e3647':'#516977')
  oval(.5,1.1,11,3.1,night?'#4a4459':'#93a7a7')
  oval(-.1,1.4,9.2,2.4,night?'#3c3145':'#6b8794')
  rect(-7,1.3,1,1,'#f3deba')
  rect(-5,1.3,4,1,night?'#b39275':'#f2f7ea')
  rect(3+Math.round(sin(t*2)),-.7,5,.75,night?'#9f7a69':'#bdd2ce')
  rect(3,1.8,2,1,'#fff0af')
  ctx.restore()
 }
 function switchAt(x,y,lit){
  rect(x-4.5,y-6.5,9,13,'#1e1218')
  rect(x-3.5,y-5.5,7,11,'#855332')
  rect(x-2.5,y-4,5,8,'#422322')
  rect(x-2,y+(lit?-4:0),4,4,lit?'#ffc45d':'#97735a')
  rect(x-2,y+(lit?-4:0),4,1,'#ffe2a0')
  if(lit)glow(x,y,13,'#ffc14d40')
 }
 let labelAlbum,labelPrint
 function platter(s){
  const loaded=s.recordLoaded,spin=loaded&&s.source==='vinyl'
  const album=window.Records?.albums[loaded]
  const head=loaded&&Sound.platterHead(loaded)
  if(album!==labelAlbum){
   labelAlbum=album
   labelPrint=album?Records.disc(loaded):null
  }
  ctx.save()
  oval(732,179.6,22.4,4.7,'#29171a')
  oval(732,179,22.2,4.4,loaded?'#120f1b':'#413a39')
  for(const k of [.47,.61,.71,.83,.96]){
   ctx.beginPath();ctx.ellipse(732,178.9,22*k,4.3*k,0,0,2*pi)
   ctx.strokeStyle=loaded?'#95879059':'#161119bc';ctx.lineWidth=.68;ctx.stroke()
  }
  // Foreshorten the same center print as the close-up. Light on the
  // grooves and spindle stays fixed as the paper turns below them.
  if(labelPrint){
   oval(732,178.8,6.9,2.4,album.color)
   ctx.save()
   ctx.translate(732,178.8);ctx.scale(1,.32);ctx.rotate(s.calm?0:head.angle)
   ctx.imageSmoothingEnabled=true
   ctx.beginPath();ctx.arc(0,0,6.25,0,2*pi);ctx.clip()
   ctx.drawImage(labelPrint,76,76,68,68,-6.5,-6.5,13,13)
   ctx.restore()
  }
  rect(731.3,177,1.6,2,'#f9e3bc')
  if(spin){
   const side=s.calm?.15:head.side,x=751-8*side,y=180.35-.85*side-.8*side*side
   for(const offset of [1,0]){
    ctx.beginPath();ctx.moveTo(759,173+offset);ctx.lineTo(x+3,y-.7+offset);ctx.lineTo(x,y+offset)
    ctx.strokeStyle=offset?'#150f1bb0':'#eac9aa';ctx.lineWidth=1.25;ctx.stroke()
   }
   rect(x-2,y-.75,4,1.8,'#b34928')
   rect(x-1.5,y-.75,3,.75,'#f59b56')
  }
  ctx.restore()
 }
 // The breakfast booth, for the evening painting with its beam of haze.
 const COLD_BOOTH=[[202,411],[224,411],[224,430],[236,435],[247,443],[255,454],[259,463],[326,463],[326,516],[155,516],[146,482],[141,482],[141,463],[168,463],[172,454],[180,443],[191,435],[202,430]]
 // Match the creamware and pressed glass already painted in the booth.
 function breakfast(s,night,player){
  const served=s.pancakes?.phase==='served'
  if(served)Pancakes.plate(ctx,s,196,401,43)
  const toast=s.breakfastDay===s.day||player.breakfast==='toast'
  if(!toast&&s.juiceDay!==s.day)return
  if(!served&&toast){
   const x=195.3,y=403.1
   oval(x,y,19.6,11.4,'#482526')
   oval(x,y-.6,19,11,night?'#edb666':'#dac09a')
   oval(x,y-.5,17.8,10.2,night?'#ffde83':'#fff2d0')
   oval(x,y,15.1,8.7,night?'#b46226':'#a96943')
   oval(x,y+.55,14.5,8.1,night?'#ffbe63':'#edbe92')
   oval(x+.1,y+1,14,7.5,night?'#ffd985':'#f8d9ae')
   rect(x-12,y-6,4.5,.75,'#fff6c8');rect(x-8,y-7.5,3,.75,'#fff5d5')
   rect(x+5,y+9,5.25,.75,'#ffebbb')
   for(const [u,w,r] of [[-10,0,1],[-9,1.5,.5],[-4,1.5,1.4],[5,4,.9],[8,-3,.6],[3,-4,1],[-6,-2,1],[.5,1,.5],[5,-3,.5]]){
    oval(x+u,y+w+.35,r*1.36,r,'#9c4a20');rect(x+u-r*.6,y+w-.3,r,.76,'#f49f40')
   }
  }
  if(s.juiceDay===s.day&&player.breakfast!=='juice'){
   const gold=night?'#efa533':'#c97834'
   rect(152.7,388.3,13.6,15.8,'#78341f')
   oval(159.5,388,6.8,3,'#753326')
   rect(153.6,388.2,11.8,15.5,night?'#b8611f':'#ab5427')
   rect(156,386,4,18,gold)
   oval(159.5,404,6.3,2.2,'#452332')
   oval(159.5,403,5.4,1.7,gold)
   rect(153,384,1.3,19,'#fff2d2');rect(163.5,386,1,17,'#ffe3bd')
   rect(155,386,1,6,'#ffcd7e');rect(156,400,3,1,'#ffe3bd')
   oval(159.3,401.7,5.5,1.7,'#eda447')
   oval(159.3,400.95,5.1,1.2,'#f4bc63')
   rect(161,395.25,.75,6,'#fff7c681');rect(157,390,1.5,7,'#ffe5a24e')
   rect(152.25,385,1,10,'#ffffffaf');rect(164,393,1,8,'#ffd7808f')
  }
 }
 function mug(x,y,t,s,held=false){
  const night=s.minute>=1110||s.minute<325
  if(!held){
   oval(x-.4,y+.2,9.6,2.4,'#28161d78')
   oval(x,y-.4,6.2,1.4,'#1b101a90')
  }
  if(!TeaLife.cup(ctx,s,x,y,18,15)){
   // Plain cream stoneware, lit from the window. Let the wood show
   // through the handle, and retain the dark glazed foot at the base.
   const rim=night?'#221522':'#49231f'
   ctx.save()
   ctx.translate(SceneRaster.snap(x),SceneRaster.snap(y))
   for(const [w,c] of [[3.4,rim],[1.8,night?'#c08660':'#f3d3a2']]){
    ctx.beginPath();ctx.moveTo(5,-11);ctx.bezierCurveTo(13,-13,11,-3,5,-4)
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
   }
   oval(0,-1.5,6.7,2,rim)
   rect(-7.5,-13,15,11.75,rim)
   rect(-6.25,-12,12.5,10.5,night?'#965a44':'#be815d')
   rect(-5.25,-12,9,10.5,night?'#c58657':'#f0c58d')
   rect(-3.75,-12,6,10.5,night?'#ebb16d':'#ffebba')
   rect(-3,-9,.9,5,night?'#f7d793':'#fffbe6')
   rect(-6,-2.5,10,1,night?'#d08745':'#ffd688')
   oval(0,-13,7.5,2.65,rim)
   oval(0,-13,6.5,1.98,'#ffe3ad')
   oval(0,-12.85,5.55,1.35,s.discover?.serving?.color||'#542316')
   rect(-4.2,-13.3,2.5,.75,'#b66b3a');rect(-1.2,-12.75,1,.75,'#c68752')
   ctx.restore()
  }
  if(!held&&window.PotteryHome?.drink(s)?.hot!==false)steam(x,y-14,t)
 }
 // Keep the wire guard, hub and outer chrome from the painting. Only
 // the spaces behind the wires receive the motion of the blades.
 const rotor=document.createElement('canvas')
 rotor.width=rotor.height=68
 const spin=rotor.getContext('2d'),blades=spin.createImageData(68,68)
 const guard=[]
 for(let j=0;j<68;j++)for(let i=0;i<68;i++){
  const dx=(i-33.5)*1.065,dy=j-33.5,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx)
  if(r>31||r<8.7)continue
  const bars=Math.min(Math.abs(dx),Math.abs(dy),Math.abs(dx+dy)*.75,Math.abs(dx-dy)*.75)
  const wire=Math.abs(r-5.13*Math.round(r/5.13))
  const opacity=clamp((bars-.52)*1.32)*clamp((wire-.2)*1.85)*clamp((31-r)/2)
  if(opacity)guard.push([4*(i+j*68),opacity,a*3+.034*r,dx*.41-dy*.34])
 }
 let bladeFrame
 // Keep the rotor phase across switch changes. The grille stays fixed.
 function motor(s,v){
  const desired=+!!s.fan
  let rotor=v.fx.rotor
  if(!rotor||v.t-rotor.at>.3)rotor=v.fx.rotor={at:v.t,angle:0,speed:desired}
  const dt=v.t-rotor.at
  rotor.at=v.t
  rotor.speed=s.calm?desired:rotor.speed+(desired-rotor.speed)*(1-Math.exp(-dt*(desired?3.7:1.75)))
  if(!s.calm)rotor.angle+=dt*rotor.speed*17.4
 }
 function fan(motorState,night){
  const tick=Math.round(motorState.angle*5),key=tick*2+ +night
  if(key!==bladeFrame){
   const d=blades.data
   for(const [i,coverage,angle,light] of guard){
    const blade=clamp(.51+.54*sin(angle+tick*.2))
    const v=(25+light+100*blade)*(night?.7:1)
    d[i]=v+17;d[i+1]=v-2;d[i+2]=v-6
    d[i+3]=(170+19*blade)*coverage
   }
   spin.putImageData(blades,0,0)
   bladeFrame=key
  }
  ctx.drawImage(rotor,730.5,154.5,51,51)
 }
 // The far arm passes behind the torso. Leave the near hand planted
 // on the stool, and arc the food over the knee into the seated profile.
 function seatedBite(x,y,pose,night){
  const left=pose.sipLeft,bit=left<.84
  const t=clamp(Math.min(1.45-left,left)*2.5)
  const q=t*t*(3-2*t),reach=sin(pi*q)
  const wrist=24+Math.round(12*reach),height=-40-Math.round(33*q+6*reach)
  const elbow=16+Math.round(14*q+4*reach),bend=-38-Math.round(9*q)
  const ink=night?'#16152a':'#371c1c',shadow=night?'#403346':'#915039'
  const skin=night?'#61484c':'#cf8050',lit=night?'#775d59':'#e69e68'
  ctx.save();ctx.translate(x,y)
  if(pose.dir==='left')ctx.scale(-1,1)
  for(const [width,col,dx,dy] of [[10,ink,0,0],[8,shadow,0,0],[6,skin,0,-1],[3,lit,-1,-2]]){
   ctx.beginPath()
   ctx.moveTo(8,-55+dy)
   ctx.quadraticCurveTo(elbow-7,bend+dy,elbow+dx,bend+dy)
   ctx.quadraticCurveTo(elbow+dx+1,bend-8,wrist+dx,height+dy)
   ctx.lineWidth=width;ctx.lineJoin='round';ctx.strokeStyle=col;ctx.stroke()
  }
  const jacket=pose.jacket
  block(5,-60,[
   ' aaaa',' abbbba',' bbbbbba',' bbbcbbba',' bbbccbbba',' bbbbbbaa',
   ' bbbbaabb',' bbaabbba','  abbbaa','   aaa'
  ],{a:ink,b:night?'#24263c':jacket?'#484529':'#353447',c:night?'#31314a':jacket?'#595435':'#464456'},1.5)
  ctx.translate(wrist,height)
  if(pose.supper==='pizza'){
   block(-10,-7,[
    '       aaa','    aafffba',bit?'    cfedcba':' aaccfedcba',
    bit?'    eccdba':'afeeccedba',bit?'    bbbaa':' abbbbbaa','       a'
   ],night?{a:ink,b:'#693935',c:'#996043',d:'#743023',e:'#af8962',f:'#875532'}:
    {a:'#56251f',b:'#c06827',c:'#f9cf61',d:'#bd471d',e:'#ffedb0',f:'#ef9940'},1.5)
  }else{
   rect(-8,-4,14,2,ink);rect(-8,-4,14,1,night?'#8e8085':'#fff1d3')
   if(!bit)block(-10,-7,['  aaaa',' abccba','abbbcba',' aaaaa'],{a:ink,b:night?'#8b5041':'#df884a',c:night?'#ab7f65':'#ffcd94'},1.5)
  }
  block(-6,-4,['    aa',' aaaca','accdcba','accccba',' abcccc','  bbbcc'],{a:ink,b:shadow,c:skin,d:lit},1.5)
  ctx.restore()
 }
 function seatedCoffee(x,y,pose,t,night,s){
  const q=clamp(Math.min(1.45-pose.sipLeft,pose.sipLeft)*2.58)
  // Passing one over is a flick of the fork toward the far bench.
  const share=pose.breakfast==='share'
  const lift=Math.round((share?11:24)*q*q*(3-2*q))
  const a=night?'#372236':'#391d22',b=night?'#7c5244':'#af6340',c=night?'#ab7661':'#eba96b'
  ctx.save()
  ctx.translate(x,y);if(pose.dir==='left')ctx.scale(-1,1)
  let cx=23+Math.round(q*(share?13:-2)),cy=-42-lift
  if(pose.handoff){
   const [u,v]=House.mugSpots[s.room],part=pose.handoff.reach
   // Reach toward the table only as far as the seated arm permits.
   cx+=Math.round((clamp((u-x)*(pose.dir==='left'?-1:1),21,43)-cx)*part)
   cy+=Math.round((clamp(v-y,-48,-27)-cy)*part)
  }
  // The back arm reaches over the knee while the nearer hand braces on the seat.
  const elbow=17+Math.round(q*5),ey=-40-Math.round(q*7)
  ctx.lineCap='round'
  for(const [width,col,dy] of [[10,a,0],[8,b,0],[4,c,-1]]){
   ctx.beginPath();ctx.moveTo(9,-54+dy);ctx.lineTo(elbow,ey+dy);ctx.lineTo(cx-2,cy-4+dy)
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke()
  }
  const cuff=s.jacket?(night?'#302e32':'#535135'):(night?'#2c2833':'#383548')
  rect(7,-57,7,9,cuff);rect(9,-52,8,5,cuff)
  rect(9,-48,8,1.5,night?'#171621':'#292135')
  ctx.translate(cx,cy)
  if(pose.handoff&&!pose.handoff.holding){
   oval(-2,-4,5,4,a);oval(-2,-5,4,3,c);ctx.restore();return
  }
  ctx.rotate(q*(share?.7:-.21))
  if(pose.breakfast==='pancake'||share){
   // The fork goes back to the plate empty.
   rect(-3,-12,2,14,'#41211f');rect(-3,-11,.9,13,'#f5dfb2')
   for(let i=0;i<3;i++)rect(-5+i*2,-15,1,5,'#ecd4b5')
   if(pose.sipLeft>.69&&!share){
    oval(-3,-14,6,3.8,'#51241a');oval(-3,-14,5,3,'#ffc374')
    oval(-3,-15.5,5,2,'#be561f');rect(-5,-16,3,1.5,'#ffde7c')
   }
  }else if(pose.breakfast==='toast'){
   const bit=pose.sipLeft<.69
   block(-7,-13,[bit?'     aaaa':'  aaaaaaa',bit?'    abbba':' abbbbbba',bit?'  abcccba':'abccccccba','abccddccba','abccddccba','abccccccba',' abbbbbba','  aaaaaa'],{a:'#63291c',b:'#d0752f',c:'#ffd478',d:'#fff2ad'},1.5)
  }else if(pose.breakfast==='juice'){
   rect(-5,-14,10,14,a);rect(-4,-13,8,12,'#efa035')
   rect(-3,-13,6,pose.sipLeft<.7?9:4,'#9a654c');rect(-3,-13,1,11,'#ffe7c5')
   rect(-1,-14,5,1,'#fddb9b')
  }else{
   ctx.save();ctx.scale(-.88,.88);mug(0,0,t,pose.cupState||s,true);ctx.restore()
  }
  rect(-9,-8,6,6,a);rect(-9,-7,5,4,c);rect(-8,-5,5,1,b)
  if(!pose.breakfast&&lift<15)steam(0,-11,t)
  ctx.restore()
 }
 // Small panes painted into the rooms: the mirror and the window by the day
 // bed, and the windows seen through the doorways at each end. They show a
 // fine day, so give them the same hour and weather as the big windows.
 const sidePanes={
  bed:[[678,306,720,306,723,309,723,358,720,361,678,361,675,358,675,309],[6,385,31,348,31,429,6,471],[940.5,127,952.5,135.5,952.5,170.5,940.5,170.5]],
  kitchen:[[8.5,135.5,20.5,127,20.5,170,8.5,170],[941,125.5,952.5,135.5,952.5,173.5,941,173.5]],
  music:[[8.5,135.5,17.5,129,17.5,168,8.5,168]]
 }
 function sideLight(g,s,key){
  const u=WeatherArt.hour(s),painted=key==='bed'
  const low=painted?0:u.low,late=painted?0:u.night
  if(low<.01&&late<.01&&s.rain<.01)return
  for(const shape of sidePanes[s.room]){
   const xs=shape.filter((_,i)=>i%2===0),ys=shape.filter((_,i)=>i%2)
   const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
   g.save();g.beginPath();g.moveTo(shape[0],shape[1])
   for(let i=2;i<shape.length;i+=2)g.lineTo(shape[i],shape[i+1])
   g.closePath();g.clip()
   WeatherArt.lowSun(g,x,y,w,h,low,u.dawn)
   WeatherArt.moonlight(g,x,y,w,h,late*.7)
   WeatherArt.overcast(g,x,y,w,h,s.rain)
   g.restore()
  }
 }
 function rainfall(g,s,t,night){
  const deck=s.room==='deck',width=House.width(s.room),h=deck?279:230
  // The bedroom has its own painted sunrise. Every other window borrows
  // the low light that is falling on the lake and the trail.
  const sky=WeatherArt.hour(s)
  if(!night&&!(s.room==='bed'&&sky.dawn)){
   WeatherArt.lowSun(g,0,0,width,deck?h:260,sky.low,sky.dawn)
   // Darken toward the night painting, so the switch at dusk is a small one.
   WeatherArt.moonlight(g,0,0,width,deck?h:260,sky.night*.7)
  }
  if(s.rain<=.01)return
  g.save()
  if(night){
   g.fillStyle='rgba(21,48,76,'+.11*s.rain+')'
   g.fillRect(0,0,width,deck?h:260)
  }else WeatherArt.overcast(g,0,0,width,deck?h:260,s.rain)
  const w=ValleyDay.at(s),slant=.015+w.wind*.11+w.storm*.19
  for(let i=0;i<Math.round((deck?760:245)*s.rain);i++){
   const z=seed(i*3+27),speed=(132+z*180)*(1+w.storm*.3)
   const y=(seed(i)*h+t*speed)%h
   const x=seed(i+2)*(width+h*slant)-y*slant
   g.fillStyle='rgba(214,231,255,'+(.24+.26*z)+')'
   if(slant<.1)g.fillRect(Math.round(x),Math.round(y),1+z,3+z*6)
   else for(let j=0;j<3;j++){
    const offset=j*(1.5+z*1.5)
    g.fillRect(SceneRaster.snap(x-offset*slant),SceneRaster.snap(y+offset),z<.63?.75:1.5,SceneRaster.snap(1.5+z*1.5))
   }
  }
  g.restore()
 }
 let crossing=null
 function highSky(s,t,night,origin=0){
  const deck=s.room==='deck'
  const width=deck?1200:House.width(s.room)
  const x=deck?origin-120:0
  const sky=ValleyDay.at(s)
  ctx.save();ctx.globalAlpha*=1-.7*sky.fog
  // A swallow comes in from past the edge of the view and always finishes
  // its crossing, however short the visit.
  const gone=crossing&&(crossing.room!==s.room||t<crossing.from||(t-crossing.from)*34>width+100)
  if(night||gone)crossing=null
  if(!night&&!crossing&&s.rain<.6&&BirdVisits.now('home',s)?.visit.i===6)crossing={room:s.room,from:t}
  if(crossing)CedarBirds.paintBird(ctx,6,{x:x+width+40-(t-crossing.from)*34,y:68+sin(t*.7)*9,face:-1,size:.26,air:true,pose:'flight',flap:Math.floor(t*18)%6},CedarBirds.skyAt(s.minute,s.rain))
  if(deck&&night&&s.rain<.34){
   for(let j=0;j<44;j++)rect(x+60+seed(j)*(width-120),29+seed(j+60)*58,1.45,1.45,'rgba(255,245,199,'+(.4+.4*sin(j+t))+')')
  }
  ctx.restore()
 }
 function sinkWater(remain,t,night,calm){
  // Keep a continuous stream attached to the chrome lip, ending just
  // inside the basin. The falling tail drains after the valve closes.
  const start=calm?0:clamp(1-remain/.16),y=143.25+27*start
  rect(550.5,y,3,170.25-y,night?'#9bb5db91':'#a5dbf2b3')
  rect(551.25,y,.75,170.25-y,'#fffee7da')
  oval(552,170.25,6,1.5,'#a9e2f490')
  if(calm)return
  for(let j=0;j<8;j++){
   const u=(t*3+j*.137)%1
   if(u>=start)rect(552.75,143.25+u*26,.75,1.5,'#fff8d9b1')
   rect(552+(j%2?1:-1)*u*8,169.5-sin(u*pi)*seed(j+7)*5,1,1,'#fffee9c9')
  }
 }
 function pour(s,t,fx,player,night){
  const remain=fx.water-t
  if(s.room!==fx.waterRoom||remain<=0)return
  if(fx.waterObject==='sink')return sinkWater(remain,t,night,s.calm)
  if(fx.waterObject!=='bowl'||player.pose!=='reach'||!player.pouring)return
  const {x,y}=House.bowl
  // Tilt the enamel water jug into the player's outstretched fingers.
  ctx.save();ctx.scale(.75,.75)
  const px=Math.round(x/.75),py=Math.round(y/.75)
  const {box,oval:ring}=SceneRaster.pens(ctx),jug=SceneRaster.shape(ctx)(px,py)
  const c=(day,dusk)=>night?dusk:day,ink=c('#37212a','#21131f'),blue=c('#4c7890','#4e5f78')
  jug(ink,-33,-83,-12,-94,-6,-94,3,-75,3,-70,-2,-70,-6,-73,-26,-63,-31,-66,-36,-78)
  jug(c('#f4dcae','#b58d6c'),-32,-82,-11,-92,-4,-76,-26,-65,-34,-78)
  jug(c('#fff3cf','#d2a67d'),-31,-82,-11,-92,-9,-88,-30,-77)
  jug(c('#c99e78','#84604f'),-28,-69,-5,-79,-4,-76,-26,-65)
  jug(blue,-11,-93,-7,-93,2,-74,2,-71,-2,-72)
  jug(c('#7fb0bd','#7f8a99'),-9,-93,-7,-93,-2,-82,-4,-82)
  jug(blue,-32,-82,-30,-83,-24,-66,-26,-65,-34,-78)
  // One stream leaves the lip, thins as it falls and stops at the
  // water. The last of it drops away when the jug is raised.
  const start=s.calm?0:clamp(1-remain/.18),top=Math.round(-71+72*start)
  const deep=c('#7fc3dd','#6f98bb'),pale=c('#dcf7f8','#b9d3e2')
  for(let v=top;v<1;v++){
   const dx=v<-62?0:1,wide=v<-40?4:3
   box(px+dx,py+v,wide,1,deep);box(px+dx+1,py+v,1,1,pale)
  }
  ring(px+3,py+2,9,2,c('#c9eef2a8','#a5c3d892'));ring(px+3,py+2,4,1,pale)
  if(!s.calm&&start<1){
   for(let i=0;i<3;i++){
    const v=Math.round((t*2.2+i/3)%1*72)-71
    if(v>=top&&v<-2)box(px+(v<-62?2:3),py+v,1,4,'#ffffffb0')
   }
   for(let i=0;i<6;i++){
    const u=(t*2.6+i*.171)%1
    box(Math.round(px+3+(i%2?1:-1)*(2+u*(5+i))),Math.round(py+1-sin(u*pi)*(3+seed(i+4)*5)),1,1,pale)
   }
  }
  ctx.restore()
 }
 // Cut the foreground silhouettes out of the character layer. This keeps
 // paws and shoes behind the furniture while crossing a narrow doorway.
 function behind(r,x,y,seated,inventory){
  function cut(points){
   ctx.beginPath();ctx.rect(0,0,960,540);ctx.moveTo(points[0],points[1])
   for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1])
   ctx.closePath();ctx.clip('evenodd')
  }
  if(House.outdoors(r)){
   if(r==='lake'&&y<391&&y>344&&x>185&&x<380){
    for(const u of [228,334])cut([u-10,352,u-6,348,u+6,348,u+10,352,u+9,386,u+6,390,u-7,390,u-10,386])
   }
   return
  }
  // The near jamb is in front of anyone in the threshold. Keep the
  // far post in front until the walker's feet clear its base.
  if(r!=='deck'&&r!=='bed'&&x<118){
   cut([0,0,48,0,48,111,9,139,9,358,0,358])
   if(y<295)cut([31,91,48,91,48,294,31,294])
  }
  if(r!=='deck'&&x>842){
   cut([911,0,960,0,960,358,952,358,952,139,911,110])
   if(y<291)cut([916,91,931,91,931,291,916,291])
  }
  if(r==='bed'){
   // Keep the cabinet in front until the walker's feet clear its plinth.
   if(x>568&&y<=501){
    cut([640,357,667,357,667,339,669,339,669,309,672,303,678,300,719,300,725,304,728,310,728,357,...(inventory.recorder?[]:[741,357,748,352,756,350,767,353,772,357]),786,357,792,401,792,485,778,485,778,501,771,501,771,485,661,485,661,501,654,501,654,485,646,485,638.25,459,638.25,365,640,365])
    cut([793,292,801,292,801,296,927,296,927,292,935,292,935,497,927,497,927,483,801,483,801,497,793,497])
   }
   if(x<325&&y<480){
    if(inventory.keeps?.mailBookmark)cut([176,410,176,385,216,384,217,410])
    cut([117,435,123,403,...(inventory.binoculars?[]:[135,403,143,395,163,395,171,403]),259,403,261,493,256,495,256,485,117,485])
    if(!seated)cut([0,395,54,375,64,379,76,405,118,405,118,514,0,514])
   }
  }
  if(r==='kitchen'){
   if(y<404&&x<246)cut([159,0,161,0,161,309,166,313,166,320,184,325,192,336,194,350,171,357,149,357,126,350,129,335,137,326,153,320,153,313,159,309])
   if(y<358&&x>625){
    cut([709,306,713,301,769,301,774,305,774,323,769,328,830,328,847,450,667,450,665,328,715,328,709,323])
   }
   if(x<345&&y<360)cut([18,338,50,308,105,302,137,310,137,335,266,335,267,451,16,451])
   if(seated)cut([120,385,250,385,246,463,103,463,102,448,115,391])
  }
  if(r==='music'){
   if(x<362&&y<416){
    cut([264,415,266,405,270,405,276,408,282,405,286,405,288,415,284,415,282,409,278,411,278,416,274,416,274,411,270,409,268,415])
    if(window.RoomMusic?.pose()?.kind!=='guitar')cut([266,377,274,369,282,375,282,391,280,391,280,425,292,429,292,448,300,470,292,482,255,482,255,459,262,447,259,431,272,425,272,392,267,390])
    cut([119,393,145,392,146,379,188,379,192,392,204,392,210,387,227,387,232,393,246,393,240,506,120,506])
   }
   if(!seated&&x>563&&y<351){
    cut([631,369,641,340,655,340,655,320,659,315,852,315,858,320,858,331,873,336,884,360,884,419,632,419])
    cut([899,409,898,315,890,290,872,272,846,262,832,262,832,266,844,270,852,282,853,294,837,301,818,301,798,294,800,279,810,270,824,264,824,258,843,255,869,263,891,281,903,313,905,409])
   }
   if(!seated&&y<449&&x>597)cut([663,451,685,435,701,433,701,426,719,426,719,430,773,427,833,433,853,450,846,471,761,485,681,473])
  }
 }
 function musicPlate(img,s){
  const original=raster.plate(img,s)
  return InteriorArt.active(s,'music')?InteriorArt.plate(original,img.key,s):original
 }
 // Build the still picture of a room next door, one part for each call.
 // True when there was something to paint.
 const begun=new Set()
 function ahead(r,s,night){
  const there={...s,room:r},place=window.Discover?.rooms[r]
  const img=art[lights[r][night?2:1]]
  const parts=r==='music'?[()=>musicPlate(img,there)]:[
   ()=>furnish(raster.plate(img,null,House.width(r),place.furnish),there),
   ...r==='summit'?Summit.ahead(there,night):r==='sauna'?[TeaFinish.ahead,TeaLife.ahead]:[BoathouseBay.ahead]
  ]
  for(const [i,part] of parts.entries()){
   const key=img.key+i
   if(begun.has(key))continue
   begun.add(key);part()
   return true
  }
  return false
 }
 // Nightfall, sunrise and the end of dawn arrive on an exact minute.
 // Dissolve from the last finished view of the room, not from a second
 // painting of it: the evening tint has already gone from that one.
 const turns=[325,510,1110]
 let settled=null,kept
 function keepScene(g){
  kept=seen
  const c=transition.canvas
  if(c.width!==canvas.width||c.height!==canvas.height){c.width=canvas.width;c.height=canvas.height}
  g.setTransform(1,0,0,1,0,0)
  g.globalAlpha=1;g.globalCompositeOperation='copy'
  g.drawImage(canvas,0,0)
  g.globalCompositeOperation='source-over'
  g.setTransform(SceneRaster.scale,0,0,SceneRaster.scale,0,0)
 }
 function lightTurn(s,v,light){
  const last=settled
  settled={room:s.room,light,minute:s.minute,kept:false}
  if(last?.room!==s.room){v.turn=null;return}
  if(last.light===light)return
  const skipped=Math.abs(s.minute-last.minute)>1
  if(s.calm||!last.kept&&!skipped){v.turn=null;return}
  // After a rest the previous frame is still on the canvas. Everyone was
  // standing still for it, so they can dissolve with the furniture.
  if(!last.kept)keepScene(transition)
  v.turn={fade:1,from:last.light}
  v.fade=0;v.under=null
 }
 // The dusk dims a painting made for the day. The things standing in it are
 // painted again as they look after dark, lamps lit, and come up over the dim
 // ones while the light goes. Otherwise they would all jump on at nightfall.
 const lampSheet=document.createElement('canvas').getContext('2d')
 function lampsUp(s,v,t,from,to){
  const u=WeatherArt.hour(s).night,c=lampSheet.canvas
  if(u<.02){if(c.width>1)SceneRaster.release(c);return}
  const m=ctx.getTransform(),x=Math.max(0,Math.floor(from*m.a+m.e)),w=Math.min(canvas.width,Math.ceil(to*m.a+m.e))-x,h=canvas.height
  if(w<=0)return
  if(c.width<w||c.height!==h){c.width=Math.max(c.width,w);c.height=h}
  const g=lampSheet
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,h)
  g.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f);g.imageSmoothingEnabled=ctx.imageSmoothingEnabled
  window.Discover?.paint('under',g,s,{...v,dt:0},t,true,false)
  g.restore()
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=u;ctx.drawImage(c,0,0,w,h,x,0,w,h);ctx.restore()
 }
 // Called with the whole room painted, just before anyone walks onto it.
 function dissolve(s,v,width){
  if(v.turn){
   // A cut is better than a seam, if the last view stopped short of this one.
   if(!covers(v,kept)){v.turn=null;return}
   ctx.globalAlpha=v.turn.fade
   ctx.drawImage(transition.canvas,0,0,width,canvas.height/SceneRaster.scale)
   ctx.globalAlpha=1
   v.turn.fade-=v.dt*1.1
   if(v.turn.fade<=0)v.turn=null
  }else if(!(v.fade>0)&&turns.some(m=>s.minute<m&&m-s.minute<.4)){
   keepScene(transition);settled.kept=true
  }
 }
 // A trail or an upright phone shows only part of a room. Paint that part
 // and a little to either side, so the camera can drift between frames.
 // Photographs, journal pictures and dissolves still need all of it.
 const margin=48
 let seen=[0,Infinity],all=false
 function span(s,v,width){
  if(all||v.viewCenter==null||v.turn||turns.some(m=>Math.abs(s.minute-m)<1)||
    window.CedarFilm?.framing||window.Journal?.framing(s))return [0,width]
  const left=v.viewLeft||0,right=v.viewCenter*2-left
  return [Math.max(0,left-margin),Math.min(width,right+margin)]
 }
 function covers(v,part=seen){
  return v.viewCenter==null||(v.viewLeft||0)>=part[0]&&v.viewCenter*2-(v.viewLeft||0)<=part[1]+.01
 }
 // The camera can move in on something at the very edge of the screen.
 function unfold(s,v){
  if(!seen[0]&&seen[1]>=House.width(s.room))return
  all=true
  try{render(s,v)}finally{all=false}
 }
 let lastScene
 function render(s,v) {
  const {fx,p,dog,player,pet}=v
  const t=s.calm?1:v.t
  const r=s.room, keys=lights[r],width=House.width(r)
  const pixels=Math.round(width*SceneRaster.scale)
  if(canvas.width!==pixels)canvas.width=pixels
  // A restored canvas has an identity transform even if its size didn't
  // change. Establish the scene coordinates before drawing a single layer.
  ctx.setTransform(SceneRaster.scale,0,0,SceneRaster.scale,0,0)
  ctx.globalCompositeOperation='source-over'
  ctx.beginPath()
  const images=keys.map(k=>art[k])
  const first=images.find(a=>a?.ok)
  if(!first||ctx.isContextLost?.())throw new DOMException('Scene unavailable','InvalidStateError')
  const night=s.minute>=1110||s.minute<325
  const dawn=!night&&s.minute<510&&s.rain<.32
  const i=night?2:dawn?0:1
  const a=images[i]?.ok?images[i]:first
  lightTurn(s,v,i)
  ctx.globalAlpha=1
  const [from,to]=seen=span(s,v,width),whole=!from&&to===width
  ctx.save()
  if(!whole){
   const l=Math.floor(from*SceneRaster.scale),q=Math.ceil(to*SceneRaster.scale)
   ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(l,0,q-l,canvas.height);ctx.clip()
   ctx.setTransform(SceneRaster.scale,0,0,SceneRaster.scale,0,0);ctx.beginPath()
  }
  const openAir=House.outdoors(r),place=window.Discover?.rooms[r]
  if(lastScene!==r){
   // The large trail paintings are never part of a home light crossfade.
   if(place?.landscape||window.Discover?.rooms[lastScene]?.landscape)raster.clear()
   if(place?.landscape&&transition.canvas.width)SceneRaster.release(transition.canvas)
   if(place?.trail)Woods.release()
   lastScene=r
  }
  if(place?.landscape){
   ctx.save()
   const source=place.directArt?a:raster.plate(a,null,width,null,place.height)
   // Alpine cuts its sky out before passing the foreground to RoomArt.
   const terrain=place.refineForeground?source:RoomArt.plate(source,s,a.key)
   place.landscape(ctx,terrain,s,v,t,night,dawn)
   ctx.restore()
  }else if(openAir){
   // With its train in, the halt is a second whole painting, laid over
   // this one with the platform. Don't paint both.
   if(!(r==='halt'&&s.discover?.nightLine&&window.Discover?.art('haltline'))){
    Woods.background(ctx,a,s,v,t,night,dawn)
    if(r!=='island')WeatherArt.overlook(ctx,a,s,t,night)
    WeatherArt.wetGround(ctx,s,t,night)
   }
   if(r==='lake'||r==='island'&&s.islandArt==='refined')v.shore.ground(ctx,night)
  }else if(place&&!place.houseWindows){
   const original=raster.plate(a,null,width,place.furnishFor?.(s)??place.furnish)
   if(r==='boathouse'&&s.boathouseArt==='refined'||r==='sauna'&&s.saunaArt==='refined'||r==='passage'&&s.passageArt==='refined')refinedInterior(original,s,v,t,night,dawn)
   else{
    ctx.drawImage(RoomArt.plate(original,s,a.key),0,0,width,540)
    // Sun lies across the observatory floor until the windows go dark.
    // Ease toward the lamplit painting as the view outside dims.
    const late=r==='summit'&&!night&&images[2]?.ok?WeatherArt.hour(s).night:0
    if(late>.01){
     const plate=raster.plate(images[2],null,width,place.furnishFor?.(s)??place.furnish)
     ctx.globalAlpha=late*.8
     ctx.drawImage(RoomArt.plate(plate,s,images[2].key),0,0,width,540)
     ctx.globalAlpha=1
    }
    RoomArt.animate(ctx,s,v,t,night,dawn)
   }
  }else{
  const eye=Windows.view(s,v)
  const hybrid=BedroomStyle.hybrid(s)
  const refined=s.bedroomArt==='refined'
  const finished=refined||s.bedroomArt==='clean'
  // The night plate has the booth lamp's beam painted in the air. With
  // the lamp off, take the shade and the bench behind it from the day plate.
  function coldBooth(g,s){
   const day=art.kitchen
   if(!day?.ok){load('kitchen');return}
   let plate=raster.plate(day,null,960,BrewStation.select(s))
   if(InteriorArt.active(s))plate=InteriorArt.plate(plate,day.key,s)
   g.save();g.beginPath()
   for(const [x,y] of COLD_BOOTH)g.lineTo(x*.75,y*.75)
   g.closePath();g.clip()
   g.drawImage(plate,0,0,960,540)
   g.globalCompositeOperation='multiply';g.fillStyle='#c8b8d8'
   g.fillRect(105,300,120,105);g.restore()
  }
  function bedroomPlate(img){
   if(hybrid)return BedroomStyle.plate(img.key,s)
   const original=raster.plate(img,null,960,SceneRaster.bedroom(s.discover,s.jacket))
   return finished?BedroomFinish.plate(original,img.key,s.discover,refined,s.jacket):original
  }
  if(r==='bed')motor(s,v)
  function roomArt(g,img,details=true){
   // Paint precipitation into each exterior before compositing the room.
   // The old light plate in a crossfade has its own rendering context.
   const rain=(to=g)=>rainfall(to,s,t,night)
   const flight=details?x=>highSky(s,t,night,x):null
   if(r==='deck'){
    // Distant birds cross the pass behind the canopy. Rain falls in
    // front of the trees but behind the entire covered porch.
    Terrace.paint(g,img,s.cup==='deck'&&!s.discover?.pottery?.cups?.length,s,v,t,night,dawn,details,flight,rain)
   }else{
    let plate=r==='bed'?bedroomPlate(img):r==='music'?musicPlate(img,s):
     raster.plate(img,null,960,r==='kitchen'?BrewStation.select(s):place?.furnish)
    if(place?.houseWindows)plate=RoomArt.plate(plate,s,img.key)
    if(r==='kitchen'&&InteriorArt.active(s))plate=InteriorArt.plate(plate,img.key,s)
    g.drawImage(plate,0,0,960,540)
    if(img.key==='kitchen-night'&&s.lamps.kitchen===false)coldBooth(g,s)
    if(r==='music')MusicLounge.stand(g,plate,img.key)
    if(r==='bed'&&refined&&img.key!=='bed-night'){
     // Rain and nightfall both take the sun off the boards. Its sunrise
     // is painted in, and stays.
     const u=WeatherArt.hour(s),dull=Math.max(s.rain,u.dawn?0:u.night)
     if(Linen.shade()||dull)BedroomFinish.shade(g,img.key,Linen.shade(),s.discover,true,dull)
     // The same goes for the sun on the day bed. Its seams stay.
     if(dull){
      g.save();g.scale(.75,.75);g.globalAlpha=Math.min(1,dull*1.2);g.globalCompositeOperation='darken'
      g.fillStyle=img.key==='bed-day'?'#617ba7':'#62668d';g.fill(cushionSun);g.restore()
     }
    }
    if(sidePanes[r]&&(r==='bed'?refined:InteriorArt.active(s))&&img.key!==lights[r][2])sideLight(g,s,img.key)
    if(r==='kitchen'&&window.Breakfast?.settled(s))KitchenNook.bare(g,plate)
    if(r==='kitchen'&&player.breakfast==='juice'){
     // The glass is in his hand. Continue the wood grain and seat seam
     // from beside it on this light plate, including during a crossfade.
     g.drawImage(plate,183,498,15,18,150.75,373.5,21,13.5)
     g.drawImage(plate,187,516,9,36,147,387,24,27)
     g.save()
     g.beginPath();g.ellipse(159.5,405,8.5,3,0,.3,5.9)
     g.strokeStyle='#93432369';g.lineWidth=1.2;g.stroke()
     g.strokeStyle='#fff7ca99';g.lineWidth=.65
     g.beginPath();g.ellipse(159.5,404.25,8.5,3,0,.8,2.55);g.stroke()
     g.restore()
    }
    Windows.paint(g,img,s,v,eye,t,night,dawn,details,flight,rain)
    if(r==='bed')Linen.draw(g,plate,img.key,s,t,fx.rotor.speed)
   }
   // Each side of the crossfade owns its furnishings. The room-wide
   // light tint then falls on props and surfaces together.
   if(r==='deck'||r==='kitchen'||r==='gameroom')Discover.paint('furnishings',g,s,v,t,img.key===keys[2],dawn)
  }
  roomArt(ctx,a)
  if(v.old&&v.old!==a&&!v.turn){v.fade=s.calm?0:1;v.under=v.old}
  v.old=a
  if(v.fade>0&&v.under){
   // Composite the old sky, trees and house before fading. Otherwise
   // details under the replacement window can show through at dusk.
   if(transition.canvas.width!==pixels||transition.canvas.height!==canvas.height){
    transition.canvas.width=pixels;transition.canvas.height=canvas.height
    transition.scale(SceneRaster.scale,SceneRaster.scale)
   }
   roomArt(transition,v.under,false)
   ctx.globalAlpha=v.fade
   ctx.drawImage(transition.canvas,0,0,width,540)
   ctx.globalAlpha=1;v.fade-=v.dt*1.45
  }
  if(place?.houseWindows)RoomArt.animate(ctx,s,v,t,night,dawn)
  if(InteriorArt.active(s))InteriorArt.animate(ctx,s,v,eye,t,night,dawn)
  if(['bed','kitchen','music','deck'].includes(r))window.GardenArt?.room?.(ctx,s,v,t,night,dawn)
  if(!hybrid)endWall(ctx,r,night,dawn)
  if(r==='music')Woods.door(ctx,s,v,night)
  if(!night){
   // Multiplied, so the evening darkens the paint and black stays black.
   // Laid over the top, the same colors turn the whole room milky. Outside
   // there is no lamplight to come, and the red boards go blue sooner.
   const late=WeatherArt.hour(s)
   const tint=(ink,a)=>{ctx.globalAlpha=Math.min(1,a);rect(0,0,width,540,ink)}
   ctx.save();ctx.globalCompositeOperation='multiply'
   if((dawn&&r!=='bed')||s.minute>=1020)tint('#ffe2cc',1)
   if(s.rain)tint('#c6cfe0',s.rain)
   if(late.night&&!(late.dawn&&r==='bed'))tint(r==='deck'?'#8ea6d0':'#a59fc6',late.night)
   ctx.restore()
  }
  if(r==='bed'){
   if(!refined&&!night&&Linen.shade()){
    if(hybrid)BedroomStyle.shade(ctx,s,Linen.shade(),dawn)
    else if(finished)BedroomFinish.shade(ctx,a.key,Linen.shade(),s.discover)
    else if(art['bed-night']?.ok)Linen.floor(ctx,bedroomPlate(art['bed-night']),s,night)
   }
   if(hybrid)display(s.minute,t,282.75,177)
   else{Relay.print(ctx,night,s.lamps.bed);display(s.minute,t)}
   fan(fx.rotor,night)
   ColdLamp[s.lamps.bed===false?'draw':'ready'](ctx,hybrid?'hybrid':'bed',night?'night':a.key==='bed'?'dawn':'day')
   if(s.lamps.bed!==false)glow(117,145,90,'#ffc33622')
   switchAt(hybrid?239:249,179,s.lamps.bed)

  }
  if(r==='kitchen'){
   const deckArt=art[night?'deck-night':'deck']
   if(deckArt?.ok){
    Terrace.through(ctx,deckArt,s,eye,night,()=>rainfall(ctx,s,t,night))
    if(s.open.kitchen)edgeOfDoor(night)
   }
   const steaming=window.BrewStation?.fill(ctx,s,night)
   if(steaming)steam(steaming.x??355,steaming.y??132,t)
   skillet(s.pancakes,t,night)
   const heating=s.kettleUntil-s.elapsed
   if((heating>0&&heating<2.8)||fx.boil>v.t)steam(302,152,t)
   let level=s.bowl?1:0
   if(level&&!s.calm){
    if(fx.waterObject==='bowl'&&fx.water>v.t)level=clamp((1.56-fx.water+v.t)/1.25)
    else if(fx.laps)level=clamp((fx.laps-v.t)/((fx.lapTime||2.13)-.19))
   }
   if(s.bowlLeak)level*=clamp((s.bowlLeak-s.elapsed)/9)
   if(!BrewStation.dog?.(ctx,s,night,level,t,(fx.slop||0)-v.t,fx.lapTime))waterBowl(t,night,level)
   BrewStation.fruit?.(ctx,s,night,!!(fx.snack?.fruit&&player.inHand&&!fx.snack.picked))
   if(s.toastReady&&!(player.snack==='toast'&&player.inHand)){
    const rise=s.calm?0:Math.sin(pi*clamp((v.t-(fx.pop||-1))/.42))*17
    toastSlice(rise,night)
   }else if(s.toasting){rect(409,145,26,2,'#ff6226');glow(422,145,20,'#fe662d55')}
   breakfast(s,night,player)
   ColdLamp[s.lamps.kitchen===false?'draw':'ready'](ctx,'kitchen',night?'night':'day')
   switchAt(160,260,s.lamps.kitchen)
   roomBoard(ctx,s.board.table,{night,dawn,rain:s.rain})
  }
  if(r==='music'){
   const on=s.source!=='off'
   if(!on){
    // Hide both illuminated ends, retaining the silk-screened dial and
    // two faint reflections in the dark receiver glass.
    const glass=ctx.createLinearGradient(716,214,722,226)
    glass.addColorStop(0,'#27191d');glass.addColorStop(.54,'#322025');glass.addColorStop(1,'#17121a')
    if(InteriorArt.active(s)){
     rect(714.75,213,59.25,9.75,'#221118')
     rect(715.5,213.75,57.75,8.25,glass)
    }else{
     rect(715.5,213,57.75,13.5,'#221118')
     rect(716.25,213.75,56.25,12,glass)
    }
    rect(717,220.5,54,.75,'#78504385')
    for(let j=0;j<17;j++)rect(718.5+j*3,218,.75,j%4?1.5:3,'#794d3266')
    rect(741,214,.75,InteriorArt.active(s)?8:11,'#94624c77')
    rect(719,214.5,11.25,.75,'#b482573f')
    rect(733,214.5,3,.75,'#be894b46')
   }
   else glow(740,217,48,'#ff8a2033')
   paintDesk(ctx,s)
   platter(s)
   switchAt(828,258,s.lamps.music)
   ColdLamp[s.lamps.music===false?'draw':'ready'](ctx,'music',night?'night':'day')
  }
  if(r==='deck'){
   window.Perch?.paint(ctx,s,v,t)
   const air=ValleyDay.at(s),fireflies=air.heat?24:10
   if(!s.calm&&s.rain<.2&&!air.cold&&s.minute>=(air.heat?1020:1090))
   for(let j=1;j<=fireflies;j++) {
    const x=120+seed(j)*1705+sin(t*.72+j*3)*23,y=157+seed(j+19)*124+sin(t*.98+j)*11
    if(sin(j*3+t*1.1)>.32){SceneRaster.spark(ctx,x,y,8,'#d9c648','#feffae',2.25)}
   }
  }
  pour(s,v.t,fx,player,night)
  Windows.slider(ctx,r,eye,night)
  if(r!=='deck'&&!s.calm)for(let j=0;j<38;j++){
   let x=89+seed(j)*764+sin(t*.7+j)*20, y=386-((seed(j+45)*296+t*(2+seed(j+20)*4))%296)
   const a=(.4+.38*sin(t+j))*(night?.37:.78)
   rect(Math.floor(x),Math.floor(y),1.65,1.65,'rgba(255,227,149,'+a+')')
  }
  Daylight.floor(ctx,s,night,dawn)
  }
  const props=g=>window.Discover?.paint('under',g,s,v,t,night,dawn)
  if(openAir&&!place?.landscape&&r!=='halt')WeatherArt.settle(ctx,s,night,props,whole?null:[from,0,to-from,540])
  else props(ctx)
  // The halt sees to its own lamps, and nothing here stands in the yard.
  if(openAir&&!place?.landscape&&!['halt','yard'].includes(r)&&!night)lampsUp(s,v,t,from,to)
  // Lit glass goes on after the dusk, but behind whoever stands in front.
  if(openAir&&!place?.landscape)window.Discover?.paint('lit',ctx,s,v,t,night,dawn)
  // On the island the panning panorama is laid in just above the beach.
  if(r==='island'&&s.islandArt!=='refined')WeatherArt.overlook(ctx,a,s,t,night)
  if(!place?.landscape){WeatherArt.airlight(ctx,s,t,night);dissolve(s,v,width)}
  ctx.save()
  if(place?.viewY)ctx.translate(0,-place.viewY(s,v))
  const plant=r==='music'&&[p.x,pet.x??dog.x].some(x=>x<230)?window.GardenArt?.lift(ctx,s,t,night):null
  // Occlusion follows floor depth. The high point of the arc changes
  // the toy's screen height without bringing it in front of furniture.
  function drawToy(x,y,depth){
   ctx.save()
   if(!place)behind(r,x,depth,false,s.discover)
   window.Discover?.each('clip',ctx,s,x,depth,true)
   duck(x,y,night,s)
   ctx.restore()
  }
  if(s.duck.room===r)drawToy(s.duck.x,s.duck.y,s.duck.y)
  if(s.cup===r&&House.mugSpots[r]){
   const [x,y]=House.mugSpots[r]
   if((r==='music'||r==='deck')&&!s.discover?.pottery?.cups?.length)steam(x,y-(r==='music'?20:13),t)
   else mug(x,y,t,s)
  }
  const char=()=>{
   let {x,y}=p,pose=player
   if(r==='meadow'&&p.seat&&v.swing){x+=v.swing.x;y+=v.swing.y}
   ctx.save()
   const path=v.crossing
   if(path){
    const q=clamp((performance.now()-path.at)/path.duration)
    x=path.from[0]+(path.to[0]-path.from[0])*q
    y=path.from[1]+(path.to[1]-path.from[1])*q
    pose={...player,dir:path.dir,stride:(path.stride+(path.beach?1.1:.8)*q)%1,pose:'walk'}
    if(path.driveway)pose.distanceScale=1-.24*(path.enter?1-q:q)
    if(path.door){
     // Beyond the sill, sleeves, arms and shadows stay inside the aperture.
     const kitchen=r==='kitchen',l=kitchen?94:489,b=kitchen?157:604,h=kitchen?246:224
     ctx.beginPath();ctx.rect(l,42,b-l,h-42);ctx.rect(0,h,960,540-h);ctx.clip()
    }
    if(path.enter&&q===1)v.crossing=null
   }
   let seat=p.seat
   const move=!path&&v.settle?.room===r&&v.settle
   if(move){
    const q=(v.t-move.at)/move.lasts
    if(q>=1||q<0)v.settle=null
    else{
     const u=q*q*(3-2*q)
     x=move.x+(x-move.x)*u;y=move.y+(y-move.y)*u-sin(pi*u)*5
     // Slide along the booth, behind its table. Anywhere else, take a step.
     const booth=move.seat==='kitchen'
     if(booth&&x<249){pose={...pose,pose:'sit'};seat='kitchen'}
     else if(booth||!p.seat||q<.55){
      pose={...pose,pose:'walk',stride:(player.stride+q*.7)%1,dir:Math.abs(p.x-move.x)<9?pose.dir:p.x>move.x?'right':'left'}
      seat=null
     }
    }
   }
   if(!place)behind(r,x,y,seat,s.discover)
   window.Discover?.each('clip',ctx,s,x,y,false)
   if(pose.supper&&pose.pose==='sit')seatedBite(x,y,pose,night)
   if(pose.playing?.machine){
    // The shins disappear behind the curved back rim of the table.
    ctx.beginPath();ctx.moveTo(644,165);ctx.lineTo(769,165);ctx.lineTo(769,426)
    ctx.quadraticCurveTo(682,426,644,450);ctx.closePath();ctx.clip()
    y+=12
   }
   Daylight.actor(ctx,s,x,y,pose,false,seat,v)
   if(!place?.landscape&&(openAir||r==='deck')&&!path)WeatherArt.breath(ctx,s,pose,x,y,t)
   if(r==='lake')v.shore.hand(ctx,night)
   if(pose.plate&&pose.pose==='sit'){
    ShoreMeal.draw(ctx,pose.plate,x-20,y-44,night)
    if(!pose.supper&&pose.sipLeft>0)seatedCoffee(x,y,pose,t,night,s)
   }else if(pose.breakfast&&pose.pose==='sit')seatedCoffee(x,y,pose,t,night,s)
   else if(p.seat&&!pose.playing&&!pose.supper&&(openAir||r==='deck'||r==='sauna'||p.seat==='window'||p.seat==='music'||p.seat==='kitchen')&&(s.cup==='hand'||pose.handoff||pose.sipLeft>.43)&&pose.pose==='sit')seatedCoffee(x,y,pose,t,night,s)
   ctx.restore()
  }
  const pup=()=>{
   if(dog.room!==r)return
   if(r==='lake'&&v.shore.dog(ctx,night))return
   const x=pet.x??dog.x,y=pet.y??dog.y
   ctx.save();if(!place)behind(r,x,y,false,s.discover)
   window.Discover?.each('clip',ctx,s,x,y,true)
   Daylight.actor(ctx,s,x,y,{...pet,t:s.calm&&pet.pose!=='walk'?0:pet.t},true,null,v)
   if(!place?.landscape&&(openAir||r==='deck'))WeatherArt.breath(ctx,s,pet,x,y,t,true)
   ctx.restore()
   if(fx.heart>v.t)block(x-7,y-57-Math.floor((1.6-(fx.heart-v.t))*14),[' aa aa ','aaaaaaa','abaaaaa',' aaaaa ','  aaa  ','   a   '],{a:'#ff785d',b:'#ffda9f'},2)
   if(pet.pose==='sleep'&&!s.calm&&t%8<3){
    const z=t%8
    ctx.fillStyle='#ffeed9';ctx.font='15px Cedar';ctx.fillText('z',x+14,y-29-z*4)
    if(z>1.2)ctx.fillText('z',x+21,y-39-z*4)
   }
  }
  if(place?.actors?.(ctx,s,v,t,night,dawn)){
   // Traversals can attach the walkers directly to the scenery.
  }else if(r==='lake'){
   if(s.fishing?.shore&&p.seat!=='lake'){
    const seat=House.beachChair
    ShoreMeal.draw(ctx,s.fishing.shore,seat.x-10,seat.y-33,night)
   }
   const grill=()=>WeatherArt.settle(ctx,s,night,g=>Coals.world(g,825,437,t,night,!!s.fishing?.keeper,s.beachArt==='refined'),[740,340,170,130])
   const layers=[[p.y,char],[pet.y??dog.y,pup],[432,grill]]
   layers.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw())
  }else if(p.y>(pet.y??dog.y)){pup();char()}else{char();pup()}
  plant?.()
  if(fx.flying){
   const {x0,y0,x1,y1,ground,begin}=fx.flying,part=clamp((v.t-begin)/.7)
   drawToy(x0+(x1-x0)*part,y0+(y1-y0)*part-90*Math.sin(pi*part),ground+(y1-ground)*part)
  }
  ctx.restore()
  window.Discover?.paint('over',ctx,s,v,t,night,dawn)
  if(openAir&&!place?.landscape)Woods.foreground(ctx,s,v,t,night,dawn)
  if(!place?.landscape)WeatherArt.flash(ctx,s,v,night)
  ctx.restore()
  window.Journal?.frame(s,v,canvas,whole)
 }
 window.Scene={load,warm,backdrop,beyond,lights,render,covers,unfold,swallows,musicPlate,ahead,art:name=>art[name]?.ok?art[name]:null}
})()
