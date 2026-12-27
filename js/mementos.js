/* The things in the cedar box have places in the house. The journal and
   the physical objects share one state. Keep references to prints and cups,
   never a second copy of the camera roll or the glaze strokes. */
window.Mementos=(()=>{
 'use strict'
 const {floor,round,sin,cos,min,max,hypot,PI}=Math
 // Keep the saved postcard ID so earlier selections stay on display.
 const all=['shoreAgate','mailBookmark','railMini','homePhoto','campDuck','coffeeCup']
 const titles=['Lake agate','Postcard','No. 8 in miniature','Bedroom frame','Camp mallard','Coffee cup']
 const positions=['Kitchen sill','Bedroom shelf','Music room shelf','Bedroom wall','Favorite toy','By the coffee pot']
 const places=['lake','basement','carriage','basement','camp','sauna']
 const caption=[
  'Wet or dry, that line of quartz looks like a curl of foam.',
  'A postcard on the shelf by the window.',
  'A tiny brass switch under the coach turns on the reading lights.',
  'I can change the print without touching the negative.',
  'He found this in the ferns. One squeak and he’s ready for fetch.',
  'The day starts with a cup I made at Fern Falls.'
 ]
 const key=id=>all.indexOf(id)
 const saved=s=>s.discover.keeps??={}
 const fixed=s=>s.discover.frames?.filter(f=>f.fixed)||[]
 const cups=s=>s.discover.pottery?.cups||[]
 const active=(s,id)=>saved(s)[id]===true
 const toy=s=>s.discover?.keeps?.campDuck===true
 const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(g,x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
 }
 function sprite(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h
  return a.getContext('2d')
 }
 const tiles={}
 // One set of minerals for the low shingle, the agate on the sill
 // and the specimen on the felt. Sample each at its actual destination
 // resolution. Shrinking the journal image with nearest-neighbour sampling
 // used to break up its fine quartz seams into bright, isolated dots.
 const rockColors=[
  '754032 965e4a bf8c6d dcb28a f4d2af fff4d8', // pale quartz
  '50323a 6e4c46 96715b ba9678 dec197 fae3b8', // sandstone
  '452d35 614449 77605a 91847a bfb6a1 e9dbb7', // shale
  '3a2b34 50404a 675865 777d83 a2adb0 f0ecdb', // blue grey rind
  '51252a 793c30 a45231 c7733d e79a56 ffe09e'  // iron
 ].map(row=>row.split(' ').map(code=>parseInt(code,16)))
 // The shoreline can be explored indefinitely. Bound its generated
 // sprites separately from keepsakes that live for the entire session.
 const beachCache=new Map()
 function stone(w,h,kind,seed,night=false,lifted=false,rough=0){
  const ag=kind>2,back=kind===4
  const name=['rock',w,h,kind,seed,+night,+lifted,rough].join('/')
  if(beachCache.has(name)){
   const sprite=beachCache.get(name)
   beachCache.delete(name);beachCache.set(name,sprite)
   return sprite
  }
  const pad=Math.ceil(w*.22),W=w+pad*2,H=h+Math.ceil(h*.32)
  const c=sprite(W*2,H*2),data=c.createImageData(W*2,H*2)
  let grain=seed|0
  // Light comes over the lake. A rock cuts a wedge of light out of the
  // sand on its near side, darkest and sharpest just under its foot.
  for(let j=0;j<H*2;j++)for(let i=0;i<W*2;i++){
   const k=4*(i+j*W*2),pixels=data.data
   const x=(i+.5-2*pad)/w-1,y=(j+.5)/h-1
   const u=x*(1-.074*y),v=y+.08*sin(3*x+seed)+.055*x*cos(seed)
   const a=Math.atan2(v,u)
   const edge=Shingle.rimAt(a,seed,rough)
   const r=hypot(u,v*(1-.058*x*x))/edge
   // Seeded mineral specks stay put while the stone turns. Periodic
   // detail would alias into diagonal bands at different phone scales.
   const fleck=rough?(grain=Math.imul(grain,1664525)+1013904223|0)/2147483648:sin(i*37+j*25)*cos(i*1.5-j*2)
   if(r>1){
    if(lifted)continue
    const shade=hypot((x-.16)*.97,(y-.84)*2.29)
    const foot=hypot(x*1.13,(y-.74)*2.95)
    const alpha=max(0,min(.42,(1-shade)*.83),min(.86,(1-foot)*1.92))
    if(alpha>0){
     pixels[k]=night?13:90;pixels[k+1]=night?17:39;pixels[k+2]=night?41:31
     pixels[k+3]=round(255*alpha*(1+fleck*.18))
    }
    continue
   }
   const height=Math.sqrt(1-r*r),ridge=.037*sin(9*x+seed)+.031*cos(7*x-2*v)
   const facet=v-ridge+.13*u
   let light=.14+.52*height-.45*v-.10*u+fleck*(.046+rough*.18)
   if(facet>.21)light-=.15
   if(facet>.48)light-=.065
   if(r>.91&&v>-.33)light-=.095
   if(r>.82&&v<-.43)light+=.12
   let color=kind
   if(ag){
    // A translucent scallop of quartz, turning back into the warm face.
    // Keep the broad vein legible even on the 24-pixel beach sprite.
    const seam=back?hypot(x*.95-.29,v+.51+.08*sin(x*4))+.025*sin(11*x-3*v):
      hypot(x+.39,v-.67+.15*x+.053*sin(5*x))-.036*sin(7*x+3*v)
    const d=back?1.07:.98
    color=(seam<d)!==back?4:3
    if(Math.abs(seam-d)<.074)color=0
    if(Math.abs(seam-d)<.034)light+=.14
    if(Math.abs(seam-d+.24)<.036)light+=.19
    if(Math.abs(seam-d-.2)<.027)light+=.15
    light+=.042*cos(seam*39)+.02*sin(62*seam)
    if(hypot(x+.38,(v+.53)*1.3)<.128)light=1
   }else{
    if(rough){
     // Natural differences within a mineral, with bedding lines on
     // the chipped edges of shale and a few milky seams in quartz.
     light+=.078*sin(seed*1.7)-.06*kind
     if(kind===2&&facet>.15)light+=.095*sin(facet*31+u*2)
     if(kind===0&&Math.abs(.24*cos(u*3+seed)+v-.18)<.066)light+=.14
    }
    if(sin(x*7+seed)+cos(2*v+seed)>.97)light+=.088
    if(seed%2&&Math.abs(v+.36+u*.42+ridge)<.08)light+=.16
   }
   const palette=rockColors[color],z=min(5,max(0,5*light)),base=floor(z)
   const dark=palette[base],bright=palette[min(5,base+1)]
   const channel=shift=>(dark>>shift&255)*(1-z+base)+(bright>>shift&255)*(z-base)
   let R=channel(16),G=channel(8),B=channel(0)
   if(night){
    // Same compressed moonlight response as the sand beneath the agate.
    const moon=.282*(R*.23+G*.58+B*.19)
    R=7+.54*moon+.04*R;G=10+.86*moon+.056*G;B=24+1.18*moon+.21*B
   }
   pixels[k]=R;pixels[k+1]=G;pixels[k+2]=B;pixels[k+3]=255
  }
  c.putImageData(data,0,0)
  const rockTile=SceneRaster.prepare(c.canvas,W,H,null,true)
  if(beachCache.size>=104)beachCache.delete(beachCache.keys().next().value)
  beachCache.set(name,rockTile)
  return rockTile
 }
 function rock(g,x,y,w,h,kind,seed,night){
  const scale=SceneRaster.scale,tile=stone(w,h,kind,seed,night)
  const u=round(x*scale-tile.width/2),v=round(y*scale)-h
  g.drawImage(tile,u/scale,v/scale,tile.width/scale,tile.height/scale)
 }
 let scatter
 function terrain(g,s){
  if(s.room!=='lake')return
  const beach=Shingle.day(s)
  if(scatter?.seed!==beach.seed){
   const places=Shingle.stretch(beach.seed,0).sort((a,b)=>a.v-b.v)
   scatter={seed:beach.seed,places}
  }
  g.imageSmoothingEnabled=false
  const {x,y}=House.skippingStones
  const dusk=min(1,max(0,(s.minute-1064)/46,(373-s.minute)/48))
  function pebbles(night){
   // The small fragments at the edge mark the shingle when this patch
   // has been picked clean. The player can still search farther along.
   for(const [u,v,w,h,kind] of [[-31,7,9,5,0],[-25,-6,7,4,2],[29,11,9,5,0],[33,7,7,4,1],[27,-7,7,4,2]])
    rock(g,x+u,y+v,w,h,kind,w+u,night)
   for(const p of scatter.places){
    if(beach.taken.includes(p.id))continue
    const a=p.stone,w=round(a.w*(.146+.026*p.v))
    rock(g,x+(p.u-.5)*59,y-10+p.v*29,w,round(w*a.h/a.w),a.kind,a.seed,night)
   }
  }
  if(dusk<1)pebbles(false)
  if(dusk>0){g.globalAlpha=dusk;pebbles(true)}
 }
 function specimen(g,back){
  const tile=stone(93,50,back?4:3,3)
  g.drawImage(tile,round(56-tile.width/2),18)
 }
 function shoreAgate(g,s,t,night){
  const twilight=night?1:max(0,(s.minute-1064)/46,(373-s.minute)/48)
  if(twilight<1)rock(g,598,392,24,13,3,3,false)
  if(twilight>0){
   g.globalAlpha=twilight
   rock(g,598,392,24,13,3,3,true)
   g.globalAlpha=1
  }
  // A broken reflection along the wet facet, in time with the shallows.
  if(s.calm||s.rain>.4)return
  const shine=max(0,sin(t*1.67)*.7+cos(t*2.6)*.3)
  if(shine>0){
   const p=1/SceneRaster.scale
   g.globalAlpha=shine*shine*(night?.48:.88)
   px(g,792*p,512*p,2*p,p,night?'#b6dcff':'#ffffeb')
   px(g,794*p,513*p,p,p,night?'#8ab2df':'#fffcd9')
   g.globalAlpha=1
  }
 }

 function coach(on){
  const g=sprite(100,36)
  const b=(x,y,w,h,c)=>px(g,x,y,w,h,c)
  const dark='#291922',gold='#d28736',light='#ffde84',red='#953626'
  b(2,26,96,3,dark);b(6,5,88,20,dark);b(5,4,90,4,dark);b(7,2,86,3,dark);b(11,1,78,3,dark)
  b(0,24,100,4,dark);b(6,6,88,17,red);b(7,7,86,2,gold);b(7,19,86,1,light)
  b(7,21,86,2,'#672321');b(7,24,86,1,gold)
  for(let x=7;x<94;x+=79){
   b(x,8,7,18,'#562221');b(x+1,10,5,7,'#172435')
   b(x+1,10,1,5,'#a6a179');b(x+2,20,2,1,light)
   b(x+1,25,5,1,gold)
  }
  for(let x=16;x<86;x+=10){
   b(x,9,9,10,dark);b(x,10,8,8,on?'#d5722c':'#2e444a')
   b(x+1,11,6,6,on?'#ffcb5c':'#586c6e');b(x,10,8,2,on?'#ffeb9e':'#8d9987')
   b(x+1,11,2,5,on?'#fff19e':'#9fb6ae');b(x+4,11,1,7,'#572b26ab')
   b(x,17,8,1,'#421a1f8a')
   b(x+1,21,6,1,gold)
  }
  for(let x=12;x<92;x+=13)b(x,2,5,2,'#4f4c46')
  b(7,4,86,1,'#76674f');b(6,5,88,1,'#514439')
  for(let x=8;x<91;x+=7)b(x,4,3,1,'#bc9065')
  b(5,6,90,1,'#2d2026');b(8,7,84,1,light)
  for(const x of [12,26,73,87]){
   for(const [r,c] of [[5,dark],[4,'#564145'],[3,'#282332'],[1,gold]]){
    for(let j=-r;j<=r;j++){
     const z=round(Math.sqrt(r*r-j*j));b(x-z,30+j,z*2+1,1,c)
    }
   }
  }
  for(const x of [10,71]){
   b(x,28,19,3,'#211b20');b(x+1,29,17,1,'#926636')
   b(x+2,28,2,3,gold);b(x+16,28,2,3,gold)
  }
  b(44,19,12,6,dark);b(45,19,10,5,gold);b(46,20,8,3,'#582120')
  b(49,19,3,5,light);b(50,20,1,1,red);b(50,22,1,1,red)
  return g.canvas
 }
 // The coach again, drawn for a shelf. Its pillars, wheels and gold line
 // each keep a whole room pixel, which no reduction of the big one does.
 function shelfCoach(on,w,h){
  const g=sprite(w,h),b=(...p)=>px(g,...p)
  const ink='#24141d',gold='#d28736',light='#ffde84',red='#9c3626',deep='#672321'
  const pitch=floor((w-16)/7),run=pitch*7-1,x0=floor((w-run)/2),end=w-3
  // Roof, eaves and body.
  b(7,0,w-14,1,ink);b(4,1,w-8,3,ink);b(3,4,w-6,h-9,ink);b(0,h-6,w,2,ink)
  b(7,1,w-14,1,'#76674f');b(5,2,w-10,1,'#514439')
  for(let x=11;x<w-11;x+=9)b(x,1,3,1,'#a78a68')
  b(4,5,w-8,h-12,red);b(4,5,w-8,1,gold)
  b(4,h-9,w-8,1,light);b(4,h-8,w-8,1,deep)
  // A dark vestibule at both ends.
  for(const x of [4,end-4]){b(x,6,3,h-15,'#172435');b(x,6,1,h-17,'#8b8a78')}
  for(let i=0;i<7;i++){
   const x=x0+i*pitch,W=pitch-1,H=h-18
   b(x-1,6,W+2,H+1,ink);b(x,6,W,H,on?'#f3a13f':'#2e444a')
   b(x,6,W,1,on?'#ffeb9e':'#8d9987')
   b(x,7,floor(W/2),H-2,on?'#ffd873':'#586c6e')
  }
  const m=floor(w/2);b(m-3,h-10,6,3,ink);b(m-2,h-9,4,1,gold)
  // Trucks and spoked wheels.
  for(const c of [round(w*.19),round(w*.8)]){
   b(c-7,h-5,14,2,ink);b(c-4,h-4,8,1,'#926636')
   for(const x of [c-7,c+3]){
    b(x+1,h-5,3,5,ink);b(x,h-4,5,3,ink)
    b(x+1,h-4,3,3,'#67483b');b(x+2,h-3,1,1,light)
   }
  }
  return g.canvas
 }
 // Plush in the ferns, on the rug and in flight. The same emerald head,
 // cream collar and russet wing are registered to the carried cels below.
 function mallard(){
  const g=sprite(40,23)
  const ink={a:'#251622',b:'#0f343a',c:'#115459',d:'#207570',e:'#36a18b',f:'#76cab1',g:'#e3faf0',
   n:'#171526',o:'#e57526',p:'#ffbc48',q:'#ffdf7b',r:'#a74723',s:'#713024',t:'#ce6a31',
   v:'#e79244',w:'#ffe5af',x:'#dfa970',z:'#2e485b',y:'#a77957',l:'#47201c'}
  const rows=[
   '         aaaaaa',
   '       aadeeeeda',
   '      adefffeeedaa',
   '     adefeeeeddddda',
   '     adeeegneddddda',
   '     acdennndddccca',
   '    aaccdenedddccca',
   '  aappqacdddcccccba',
   ' apppppoabcdcccbbba                 aaa',
   ' aooooorabbccbbba                aaxxaa',
   '  aaaaallwbbbbwxa  aaaaaaaaaaaaaaaxwaa',
   '       alwwwxxwwaxwvvtttttttttvxxwyaa',
   '       alrxxwwwtvtvvttttttttttxxxyaa',
   '      alrtvtttttvtttwxxxttrrrryyzza',
   '      alrtvvttrrtrtttttwwwwxzzzzza',
   '      alrrtttttrrrssrrrryzzzzzzza',
   '       alrrrtttrrrssssssrrrrssla',
   '        alsrrsrrrrrrssrrrrsslla',
   '         alllrrrsssssssrrslla',
   '           aalllsssssslllaa',
   '             aaaaooaaaaooaa',
   '              aaoooraaoooora',
   '               aaaaaaaaaaaa'
  ]
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!==' ')px(g,x,y,1,1,ink[c]||ink.v)}))
  // Little upholstery stitches and a pip of white in the glass eye.
  for(const [x,y] of [[9,4],[20,13],[24,14],[28,14],[32,13]])px(g,x,y,1,1,ink.w)
  return g.canvas
 }
 const tile=id=>tiles[id]??=(id==='toy'?mallard():coach(id==='lit'))
 function place(g,id,x,y,w,night,dawn,shadow=true){
  const src=tile(id),h=round(w*src.height/src.width)
  if(shadow&&w>60)oval(g,x+1,y-1,w*.4,max(1.9,h*.09),'#2a122066')
  else if(shadow){
   oval(g,x+2,y-1,w*.46,max(1.9,h*.13),'#240c1979')
   oval(g,x,y-1,w*.31,max(1,h*.073),'#240d1bb8')
  }
  let img=src
  if(night||dawn){
   const name=id+(night?'n':'d')
   if(!tiles[name]){
    const c=sprite(src.width,src.height)
    c.drawImage(src,0,0);c.globalCompositeOperation='source-atop'
    px(c,0,0,src.width,src.height,night?(id==='lit'?'#2117392b':'#16173571'):'#71351a32')
    tiles[name]=c.canvas
   }
   img=tiles[name]
  }
  if(w>60){
   // Journal specimens can show each original stitch at large scale.
   g.save();g.imageSmoothingEnabled=false;g.drawImage(img,round(x-w/2),round(y-h),w,h);g.restore()
   return
  }
  const key=[id,w,+!!night,+!!dawn].join('/')
  if(!tiles[key]){
   const pw=round(w*SceneRaster.scale),ph=round(pw*img.height/img.width)
   const toy=id==='toy'
   const cel=toy?SceneRaster.prepare(img,pw,ph,[0,0,img.width,img.height],true):shelfCoach(id==='lit',pw,ph)
   const ctx=cel.getContext('2d')
   ctx.globalCompositeOperation='source-atop'
   const light=ctx.createLinearGradient(0,0,pw*.39,ph)
   light.addColorStop(0,night?'#5e325b50':'#ffc25626')
   light.addColorStop(.55,'#89242300')
   light.addColorStop(1,night?'#13162f69':'#3e102246')
   if(toy)px(ctx,0,0,pw,ph,light)
   // Lit from inside, it keeps its own color after dark.
   if(id==='dark'&&(night||dawn)){
    ctx.globalCompositeOperation='multiply';px(ctx,0,0,pw,ph,night?'#a094b4':'#f0c8a8')
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(shelfCoach(false,pw,ph),0,0)
   }
   tiles[key]=cel
  }
  const cel=tiles[key]
  SceneRaster.stamp(g,cel,x,y,round(cel.width/2),cel.height)
 }
 function drawToy(g,s,x,y,night){
  if(!toy(s))return false
  place(g,'toy',x,y,38,night,false,s.duck.room!=='air')
  return true
 }
 // Color the stuffed toy inside the original grip before rasterization.
 // Work only on the tiny active crop, then cache it just like any other cel.
 function duckCel(img,[x,y,w,h],ax,ay,k,kind){
  let draw
  return function(ctx){
   if(!draw){
    const g=sprite(w,h)
    g.drawImage(img,x,y,w,h,0,0,w,h)
    try{
     const p=g.getImageData(0,0,w,h),a=p.data
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=(x+i-ax)*k,v=(y+j-ay)*k,z=4*(j*w+i)
      const r=a[z],g=a[z+1],b=a[z+2]
      if(a[z+3]<25||r<98||g<r*.665||g-b<35)continue
      const side=kind===0,front=kind===1,profile=kind===2,head=kind===3
      if(side?(u<5.6||u>19||v< -66.6||v> -45):
         front?(u< -7.5||u>7.5||v< -66.8||v> -45):
         profile?(u<16.8||u>29||v< -26.7||v> -13):
         head?(u< -9||u>11||v< -26.8||v> -18.2):Math.abs(u)<8.7||v< -26||v> -19)continue
      if(side&&v< -55&&hypot(u-12.4,v+59.8)>6.25)continue
      if(front&&v< -55&&hypot(u,v+59.3)>6.25)continue
      const edge=side||front?-54.7-v:profile?u-(22+Math.min(0,v+20)*.5):head?u-3:Math.sign(u)*5
      const light=max(0,(g-153)/89)
      const col=edge>0?[8+34*light,45+122*light,47+104*light]:
       edge> -1.55?[127+131*light,94+147*light,63+119*light]:[143+99*light,63+75*light,38+42*light]
      const m=min(1,(g-b-35)/24)*min(1,(g-.665*r)/17)
      for(let q=0;q<3;q++)a[z+q]+=m*(col[q]-a[z+q])
     }
     g.putImageData(p,0,0)
    }catch(e){if(e.name!=='SecurityError')throw e}
    draw=SceneRaster.cel(g.canvas,[0,0,w,h],ax-x,ay-y,k)
   }
   draw(ctx)
  }
 }
 function available(s,id){
  if(id==='homePhoto')return fixed(s).length>0
  if(id==='coffeeCup')return !!cups(s).length
  return saved(s)[id]!=null
 }
 function showing(s,id){
  if(id==='coffeeCup')return available(s,id)&&saved(s)[id]!==false
  if(id==='homePhoto')return !!mounted(s)
  return active(s,id)
 }
 function note(s,id,api,message){
  window.Journal?.remember(s,id,message)
  api.save()
 }
 function printed(s,api,f){
  const k=saved(s)
  if(!k.frameId)k.frameId=f.id
  if(k.homePhoto!=null)return
  k.homePhoto=false
  note(s,'homePhoto',api,'I made a print for the frame by my window.')
 }
 function fired(s,api){
  const k=saved(s),first=k.coffeeCup==null
  k.coffeeCup=true
  if(first)note(s,'coffeeCup',api,'My own glaze on my morning cup.')
 }
 function mounted(s){
  const k=saved(s)
  return k.homePhoto&&s.discover.frames?.find(f=>f.fixed&&f.id===k.frameId)
 }
 function framed(s,f){return !!f&&mounted(s)?.id===f.id}
 function frame(s,api,f){
  f=s.discover.frames?.find(v=>v.fixed&&v.id===f?.id)
  if(!f)return false
  const k=saved(s)
  const on=!framed(s,f)
  k.frameId=f.id;k.homePhoto=on
  if(on)CedarFilm.image(f)
  api.fx('peg',.6);api.save()
  return on
 }
 function discarded(s,f){
  const k=saved(s)
  if(k.frameId!==f.id)return
  k.homePhoto=false;delete k.frameId
 }
 function displayPostcard(s,api,card){
  const [name,u,v,w,date,place]=card,k=saved(s)
  const first=k.mailBookmark==null
  const on=!(k.mailBookmark&&k.mail===name)
  k.mail=name;k.mailBookmark=on
  ;(k.cards??={})[name]={name,u,v,w,date,place}
  api.fx('page',.73)
  if(first)note(s,'mailBookmark',api,'I set a postcard by the window.')
  else api.save()
 }
 const postcardOnShelf=(s,id)=>active(s,'mailBookmark')&&saved(s).mail===id
 function display(s,id){
  const k=saved(s)
  if(id==='homePhoto'){
   const list=fixed(s)
   return list.find(f=>f.id===k.frameId)||list.at(-1)
  }
  if(id==='mailBookmark')return k.cards?.[k.mail]
  if(id==='coffeeCup')return Ceramics.selected(s)||cups(s)[0]
 }
 function detail(s,id){
  const f=display(s,id)
  if(f){
   if(id==='homePhoto')return (f.caption?.trim()||CedarFilm.roomName(f))+' · '+f.time
   if(id==='coffeeCup')return Ceramics.name(f)
   if(id==='mailBookmark')return f.place+' · '+f.date
  }
  return titles[key(id)]
 }
 // Only put a toy away when it is on the ground. A catch in midair
 // or in a mouth must finish as the same toy that was thrown.
 function change(s,api,id){
  if(!available(s,id))return
  if(id==='homePhoto'){frame(s,api,display(s,id));return}
  const k=saved(s),on=!showing(s,id)
  if(id==='campDuck'){
   if(['dog','air','hand'].includes(s.duck.room)){
    api.toast('Let’s put the duck down first.');return
   }
   if(!['music','bed','kitchen'].includes(s.duck.room)||!House.coords(s.duck.room,s.duck.x,s.duck.y)){
    Object.assign(s.duck,{room:'bed',x:492,y:354})
   }
  }
  if(id==='coffeeCup'&&on&&s.discover.pottery.pick<0)s.discover.pottery.pick=0
  k[id]=on
  api.fx(['peg','page','click','page','duck','mug'][key(id)],.62)
  api.save()
 }
 function option(s,id){
  if(id==='shoreAgate')return 'Turn over'
  if(id==='homePhoto'&&fixed(s).length>1)return 'Next print'
  if(id==='mailBookmark'&&Object.keys(saved(s).cards||{}).length>1)return 'Next card'
  if(id==='coffeeCup'&&cups(s).length>1)return 'Next cup'
  if(id==='railMini'&&active(s,id))return saved(s).lights===false?'Light coach':'Lights off'
 }
 function next(s,api,id){
  const k=saved(s)
  if(id==='shoreAgate')k.back=!k.back
  if(id==='railMini')k.lights=k.lights===false
  if(id==='coffeeCup'){
   const p=s.discover.pottery
   p.pick=(p.pick+1)%p.cups.length
  }
  if(id==='mailBookmark'){
   const cards=Object.keys(k.cards)
   k.mail=cards[(cards.indexOf(k.mail)+1)%cards.length]
  }
  if(id==='homePhoto'){
   const f=fixed(s),ix=f.findIndex(p=>p.id===display(s,id)?.id)
   k.frameId=f[(ix+1)%f.length].id
   CedarFilm.image(display(s,id))
  }
  api.fx(id==='shoreAgate'?'peg':id==='railMini'?'click':id==='coffeeCup'?'mug':'page',.67);api.save()
 }
 function action(s,id){
  const i=key(id)
  return showing(s,id)?['Put away','Put away','Put away','Restore landscape','Use rubber duck','Use white mug'][i]:
   ['Set on sill','Mark my place','Set on shelf','Frame print','Use mallard','Use for coffee'][i]
 }
 function sentence(s,id){
  const i=key(id)
  const where=showing(s,id)?positions[i]:id==='coffeeCup'?'In the cupboard':'In the cedar box'
  const choice=display(s,id)?detail(s,id)+' · ':''
  return choice+where+'. '+caption[i]
 }
 // Frame an actual developed print, never a room placeholder. The same
 // mat surrounds it at the dresser and on the journal page.
 function mat(g,photo){
  px(g,0,0,108,80,'#301920')
  px(g,1,1,106,78,'#734022');px(g,1,1,106,2,'#d69446')
  px(g,2,3,104,72,'#a95b30');px(g,4,4,100,72,'#54241d')
  px(g,5,5,98,70,'#ffe3a4');px(g,6,6,96,68,'#edcd98')
  px(g,10,10,88,59,'#76523c')
  if(photo?.naturalWidth){
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(photo,11,11,86,57)
   g.restore()
  }
  px(g,12,12,84,1,'#fff5c05e')
  for(let j=0;j<56;j++)px(g,61-floor(j*.45),12+j,9,1,'#fff6d413')
 }
 function cardArt(g,C){
  if(!C)return
  const {name,u,v,w}=C,pic=Discover.art(name)
  px(g,0,0,100,60,'#7c3d26');px(g,1,1,98,58,'#efd299')
  px(g,3,3,94,48,'#a48d60')
  if(pic?.naturalWidth){
   const source=w*pic.naturalWidth
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(pic,u*pic.naturalWidth,v*pic.naturalHeight,source,source*.51,3,3,94,48)
   g.restore()
   px(g,3,3,94,48,'#ef9c4240')
  }
  for(let j=0;j<48;j+=3)px(g,3,3+j,94,1,'#43162221')
  for(let i=0;i<15;i++)px(g,4+6*i,54,4,2,i%2?'#a33f23':'#276361')
  px(g,79,5,15,18,'#ffecc4');px(g,80,6,13,16,'#2c605a')
  px(g,87,8,4,4,'#f69a4d')
  for(let j=0;j<10;j++){
   const a=floor(j*.34)
   px(g,85-a,9+j,2*a+1,1,'#ffcf7e')
  }
  px(g,81,19,11,1,'#ffe6a8')
  for(let i=0;i<28;i++)for(let j=0;j<3;j++)px(g,68+i,14+j*2+round(sin(i*.28)),1,1,'#481a19aa')
 }
 function token(g,s,id){
  const f=display(s,id)
  g.save()
  g.imageSmoothingEnabled=false
  if(id==='homePhoto'){
   g.translate(2,4);mat(g,CedarFilm.image(f))
  }else if(id==='coffeeCup'){
   if(f){
    oval(g,56,77,28,6,'#542a213f')
    Ceramics.drawAt(g,s,cups(s).indexOf(f),56,79,94,72)
   }
  }else if(id==='mailBookmark'){
   g.translate(3,19);g.rotate(-.086);cardArt(g,f)
  }else if(id==='shoreAgate')specimen(g,saved(s).back)
  else if(id==='railMini')place(g,saved(s).lights===false?'dark':'lit',56,65,102)
  else if(id==='campDuck')place(g,'toy',56,72,105)
  g.restore()
 }
 function keepsakes(s){
  return all.filter(id=>available(s,id)).map(id=>{
   const i=key(id)
   const controls=[{label:action(s,id),run(s,api){change(s,api,id)}}]
   const label=option(s,id)
   if(label)controls.push({label,run(s,api){next(s,api,id)}})
   return {id,title:titles[i],kind:'Souvenir',note:sentence(s,id),room:places[i],controls,
    fine:['homePhoto','coffeeCup','mailBookmark'].includes(id)?4:1,
    paint(g){
     token(g,s,id)
     // Journal canvases paint only once. After a cold load a newly
     // selected print or postcard can still be decoding.
     const choice=display(s,id)
     const draw=()=>{
      if(g.canvas.isConnected===false||display(s,id)!==choice)return
      g.clearRect(0,0,112,88)
      token(g,s,id)
     }
     if(id==='homePhoto')CedarFilm.image(choice,draw)
     if(id==='mailBookmark'&&choice&&!Discover.art(choice.name))Scene.load(choice.name).then(draw)
    }
   }
  })
 }

 // The cedar box opens in the bedroom. Only objects he actually found
 // are on the felt. A choice made here has the same effect in the journal.
 function open(s,api,start){
  const list=all.filter(id=>available(s,id))
  if(!list.length)return
  api.fx('cloth',.67)
  api.show('Cedar box',host=>{
   const panel=document.createElement('section')
   panel.className='mm-box'
   panel.style.setProperty('--mm-wood','url("'+asset('worktop.png')+'")')
   panel.innerHTML='<article><div class="mm-tray"><button type="button"><canvas width="448" height="352"></canvas></button></div><div class="mm-tag"><div aria-live="polite"><h2></h2><small></small><p></p></div><footer><button class="mm-switch"></button><button class="mm-extra"></button></footer></div><nav hidden></nav></article>'
   host.append(panel)
   const el=q=>panel.querySelector(q)
   const c=el('canvas'),g=c.getContext('2d'),tray=el('.mm-tray button')
   const nav=el('nav'),act=el('.mm-switch'),more=el('.mm-extra')
   let index=max(0,list.indexOf(start)),id,drag,moved,raf,closed=false,wave
   const thumbs=list.map((v,i)=>{
    const button=document.createElement('button'),icon=document.createElement('canvas')
    button.setAttribute('aria-label',titles[key(v)])
    icon.width=112;icon.height=88;button.append(icon)
    button.onclick=()=>turn(i)
    nav.append(button)
    return [button,icon.getContext('2d')]
   })
   nav.hidden=list.length<2
   function lift(effect='turn'){
    if(s.calm)return
    wave?.cancel()
    const place=showing(s,id)
    const move=effect==='lift'?['translateY(0) scale(1)',place?'translateY(-9%) scale(1.07)':'translateY(-12%) scale(.93)','none']:
     effect==='flip'?['scaleX(.06)','none']:effect==='press'?['none','scale(1.08,.8) rotate(-7deg)','none']:['rotate(-4deg) translateX(-3%)','none']
    wave=c.animate?.(move.map(transform=>({transform})),{duration:effect==='turn'?190:350,easing:'ease-out'})
   }
   function art(){
    if(closed)return
    let loading=false
    for(const [i,[button,icon]] of thumbs.entries()){
     const type=list[i],choice=display(s,type)
     if(type==='homePhoto'&&!CedarFilm.image(choice))loading=true
     if(type==='mailBookmark'&&choice&&!Discover.art(choice.name)){Scene.load(choice.name);loading=true}
     button.setAttribute('aria-pressed',String(i===index))
     icon.clearRect(0,0,112,88);token(icon,s,type)
    }
    g.setTransform(4,0,0,4,0,0);g.clearRect(0,0,112,88);token(g,s,id)
    if(loading&&wait++<180)raf=requestAnimationFrame(art)
   }
   let wait=0
   function update(){
    id=list[index]
    const i=key(id)
    el('h2').textContent=titles[i]
    el('small').textContent=showing(s,id)?positions[i]:id==='coffeeCup'?'In the cupboard':'In the cedar box'
    el('p').textContent=display(s,id)?detail(s,id):caption[i]
    panel.classList.toggle('mm-on',showing(s,id))
    act.textContent=action(s,id)
    const label=option(s,id)
    more.hidden=!label;more.textContent=label||''
    tray.setAttribute('aria-label',id==='campDuck'?'Squeeze mallard':label||act.textContent)
    wait=0;cancelAnimationFrame(raf);art()
   }
   function turn(i){
    index=(list.length+i)%list.length
    api.fx('cloth',.69);update();lift()
   }
   act.onclick=()=>{change(s,api,id);update();lift('lift')}
   more.onclick=()=>{next(s,api,id);update();lift(id==='shoreAgate'?'flip':'turn')}
   tray.onclick=e=>{
    if(e.detail&&moved)return
    if(id==='campDuck'){api.fx('duck',.65);lift('press')}
    else if(!more.hidden)more.click()
    else act.click()
   }
   tray.onpointerdown=e=>{
    if(e.button!==0)return
    tray.setPointerCapture?.(e.pointerId);drag=e.clientX;moved=false
   }
   tray.onpointerup=e=>{
    if(drag!=null&&Math.abs(e.clientX-drag)>38&&list.length>1){
     moved=true;turn(index+(e.clientX>drag?-1:1))
    }
    drag=null
   }
   tray.onpointercancel=()=>{drag=null}
   update()
   return {key(e){
    if(e.key==='ArrowLeft')turn(index-1)
    else if(e.key==='ArrowRight')turn(index+1)
    else if(e.key==='ArrowDown'&&!more.hidden)more.click()
    else if(e.key.toLowerCase()==='e'||e.key===' '&&e.target?.tagName!=='BUTTON'){
     if(!e.repeat)act.click()
    }else return false
    return true
   },destroy(){closed=true;wave?.cancel();cancelAnimationFrame(raf)}}
  })
 }
 const hasBox=s=>all.some(id=>available(s,id))
 function items(s,A){
  switch(s.room){
   case 'lake':
    if(!available(s,'shoreAgate'))A('shoreAgate','Pick up the banded stone',573,368,52,45,597,421,'up')
    break
   case 'carriage':
    if(!available(s,'railMini'))A('railMini','Take the model coach',445,94,72,51,486,349,'up')
    break
   case 'camp':
    if(!available(s,'campDuck'))A('campDuck','See what he found',428,338,73,77,432,411,'right')
    break
   case 'bed':
    if(hasBox(s))A('cedarBox','Open cedar box',646,364,45,37,614,379,'right')
    if(available(s,'homePhoto'))A('wallFrame','Change print',790,43,73,91,806,278,'up')
    break
   case 'kitchen':
    if(active(s,'shoreAgate'))A('sillStone','Look at the agate',502,82,41,44,513,281,'up')
    if(cups(s).length&&!s.cup&&s.coffee==='idle')A('homeCup','Choose a cup',374,148,24,29,385,284,'up')
    break
   case 'music':
    if(active(s,'railMini'))A('musicCoach','Look at the coach',842,91,57,37,874,289,'up')
  }
 }
 // The duck starts among bracken. Only the dog will sniff it out.
 let sniff=false,revealed=-1,now=0
 function enter(s,api){
  const k=saved(s)
  sniff=false;revealed=-1
  if(s.room==='bed'&&k.campDuck&&s.duck.room==='camp'){
   Object.assign(s.duck,{room:'bed',x:492,y:354})
  }
  if(k.cards?.[k.mail])Scene.load(k.mail)
  if(cups(s).length&&!Ceramics.selected(s))s.discover.pottery.pick=0
  if(mounted(s))CedarFilm.image(mounted(s))
 }
 function tick(s,v,api){
  now=v.t
  if(s.room!=='camp'||available(s,'campDuck')||revealed>=0||!api.dog)return
  if(!sniff&&Math.abs(s.p.x-451)<132){
   sniff=true;api.dog(458,394)
  }
  if(sniff&&s.dog.room==='camp'&&hypot(s.dog.x-458,s.dog.y-394)<35){
   api.fx('yip',.48);revealed=now
  }
 }
 function use(id,s,api){
  const k=saved(s)
  switch(id){
   case 'cedarBox':open(s,api);return true
   case 'wallFrame':open(s,api,'homePhoto');return true
   case 'sillStone':open(s,api,'shoreAgate');return true
   case 'musicCoach':open(s,api,'railMini');return true
   case 'homeCup':open(s,api,'coffeeCup');return true
   case 'shoreAgate':
    if(available(s,id))return true
    api.hold('pet',.85);api.fx('water',.42);k[id]=true
    note(s,id,api,'A banded agate from the waterline.')
    api.toast('An agate. I’ll put it on the kitchen sill.')
    return true
   case 'railMini':
    if(available(s,id))return true
    api.hold('reach',.6);api.fx('train',.35);k[id]=true
    note(s,id,api,'A little tin copy of the car we rode in.')
    api.toast('A tiny No. 8 for the record shelf.')
    return true
   case 'campDuck':
    if(available(s,id))return true
    if(['air','dog'].includes(s.duck.room)){api.toast('He’s bringing the duck back.');return true}
    api.hold('pet',1.2);api.dog(455,408);api.fx('duck',.57)
    k[id]=true
    if(s.duck.room!=='hand')Object.assign(s.duck,{room:'camp',x:484,y:412})
    note(s,id,api,'He nosed a stuffed mallard out of the ferns at camp.')
    api.toast('He found a squeaker. I’ll bring it home for him.')
    return true
   default:return false
  }
 }
 // Lay the mat inside the existing wooden frame. The landscape is
 // still on the back. Leave the rails and the plant in front of it.
 const wall=new WeakMap()
 function bedroom(g,s,night,dawn){
  if(hasBox(s)){
   // A fitted brass clasp, with a glint from the window.
   px(g,666,386,11,7,'#4d241d')
   px(g,667,386,9,5,'#ac651e');px(g,667,386,9,1,'#ffe598')
   px(g,670,389,3,1,'#452323');px(g,669,388,1,2,'#eaaa46')
  }
  const f=mounted(s)
  if(f){
   const pic=CedarFilm.image(f)
   if(pic?.naturalWidth){
    if(!wall.has(pic))wall.set(pic,SceneRaster.prepare(pic,67,45,null,true))
    // Preserve the point of the live leaf against the lower right rail.
    g.save();g.beginPath()
    for(const [x,y] of [[801,54],[853,54],[853,105],[850,105],[848,106],[848,109],[846,110],[846,118],[844,118],[844,124],[845,126],[801,126]])g.lineTo(x,y)
    g.closePath();g.clip()
    px(g,801,54,52,72,'#301b1b');px(g,802,55,50,70,'#edd3aa')
    px(g,802,55,50,1,'#baa37a');px(g,802,55,1,69,'#dabe94')
    px(g,804,64,46,35,'#653d2c');px(g,804,65,46,34,'#fbe0b3')
    g.drawImage(wall.get(pic),804,65,46,32)
    for(let j=0;j<27;j++)px(g,831-floor(j*.48),67+j,5,1,'#fffce30f')
    px(g,813,104,27,1,'#9b6245')
    for(let i=0;i<10;i++)px(g,813+i*2,106+(i%3),1+i%2,1,'#9b6245')
    px(g,802,55,50,70,night?'#140e2782':dawn?'#9d41213a':'#77311a22')
    g.restore()
   }
  }
  if(active(s,'mailBookmark')){
   const card=display(s,'mailBookmark')
   if(card){
    // The postcard stands in a grooved block at the back of the
    // writing shelf. Leave the front free for the paper and pencil.
    g.save();g.translate(177,385)
    px(g,-2,20,44,5,'#3d1d20')
    px(g,-1,21,42,2,night?'#93573a':'#dc9350')
    g.transform(.39,-.012,.008,.35,0,0)
    px(g,2,4,100,60,'#35141475')
    cardArt(g,card)
    px(g,0,0,100,60,night?'#40152b66':dawn?'#ac501132':'#91350913')
    g.restore()
   }
  }
 }
 function kitchenCup(s){
  if(s.cup&&!s.discover.serving||s.discover.savedMug)return 'away'
  return showing(s,'coffeeCup')?'pottery':'white'
 }
 function kitchen(g,s,night,dawn){
  if(active(s,'shoreAgate')){
   // The wall lights reach the sill, whether or not the table lamp is on.
   // The exposed cedar board runs below the dark raised window track.
   // Set the foot in the middle of the board, two pixels above its lip.
   oval(g,523,121.75,10,1.42,night?'#24152c8e':'#893a2487')
   oval(g,522,121.85,7.7,.96,'#391c21b5')
   rock(g,522,122.25,24,13,saved(s).back?4:3,3)
  }
  const mug=kitchenCup(s)
  if(mug==='white')return
  if(mug==='away'){
   oval(g,384,172,8,2.2,'#6b382360');oval(g,384,172,7,1.4,'#f9cd8860')
  }else{
   oval(g,386,172,11,3,'#41191a9a')
   Ceramics.drawAt(g,s,s.discover.pottery.pick,385,173,21,20,s.coffee==='ready'?{color:'#502316',level:1}:null)
  }
 }
 function under(g,s,v,t,night,dawn){
  const k=saved(s)
  g.imageSmoothingEnabled=false
  if(s.room==='bed')bedroom(g,s,night,dawn)
  if(s.room==='kitchen')kitchen(g,s,night,dawn)
  if(s.room==='music'&&k.railMini){
   const lit=k.lights!==false
   if(lit){
    const glow=g.createRadialGradient(866,118,1,866,118,31)
    glow.addColorStop(0,'#ffb23392');glow.addColorStop(1,'#ff9b2800')
    px(g,835,87,62,62,glow)
   }
   place(g,lit?'lit':'dark',867,127,49,night,dawn)
  }
  if(s.room==='carriage'&&k.railMini==null){
   // Leave the guard rail in front of the wheels.
   place(g,'lit',481,136,54,false,true)
   px(g,453,135,57,1,'#e19e49');px(g,453,136,57,1,'#713517')
  }
  if(s.room==='lake'&&k.shoreAgate==null)shoreAgate(g,s,t,night)
  if(s.room==='camp'&&k.campDuck==null){
   const a=revealed<0?0:s.calm?1:min(1,max(0,(now-revealed)*2.21))
   place(g,'toy',455+30*a,371+38*a-sin(a*PI)*14,38,night,dawn)
   if(a===0){
    const p=SceneRaster.pens(g)
    g.save();g.translate(455,372);g.scale(.75,.75)
    for(let i=0;i<25;i++){
     const x=round(p.noise(i)*45-19),u=x+round(12*(p.noise(i*13)-.5))
     const h=round(3+p.noise(5*i)*10),y=round(p.noise(7*i)*5)
     p.line(x,y,u,y-h,night?'#142139':'#323917',2)
     p.line(x,y,u,y-h,night?'#394454':['#6d8124','#6f5d24','#ad9627'][i%3])
     if(i%3)p.dot(u,y-h,night?'#4f5360':'#d3ba44')
    }
    g.restore()
   }
  }
 }
 Discover.add({items,use,tick,enter,under,terrain,keepsakes})
 return {stone,coachTile:()=>tile('lit'),rockColors,kitchenCup,drawToy,toy,duckCel,printed,fired,frame,framed,discarded,displayPostcard,postcardOnShelf,keepsakes,open}
})()
