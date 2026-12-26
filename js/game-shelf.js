/* The low cabinet under the trailing plant. One drawing supplies the
   room and its close-up. Four columns, two rows, 12 units per opening. */
;(()=>{
 'use strict'
 const {round,max,min,floor}=Math, W=592,H=308,count=8
 const make=(w,h)=>{
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
 }
 // The room's own painting is soft this close. It falls into shade behind the
 // shelf, which gets feet and a side in the same fine maple as its front.
 function carcase(g,night,left,top,w,h){
  const {box:b,noise}=SceneRaster.pens(g),polygon=SceneRaster.shape(g)(0,0)
  g.fillStyle=night?'#140a1299':'#1c0d1080';g.fillRect(-left,-top,w,h)
  const dark=night?'#8a5231':'#a8693c',mid=night?'#b87b47':'#dd9f61',light=night?'#d9a269':'#ffd896'
  // The scanline fill starts at zero, so the top is measured from its back edge.
  g.save();g.translate(0,-34)
  polygon('#381923',W-2,33,W+13,2,W+13,H+10,W-2,H+34)
  polygon(mid,W-2,36,W+11,9,W+11,H+9,W-2,H+30)
  polygon(light,W+9,13,W+11,9,W+11,H+9,W+9,H+12)
  polygon('#381923',-2,35,13,0,W+13,0,W-1,35)
  polygon(mid,1,34,15,2,W+10,2,W-3,34)
  polygon(light,14,2,W+10,2,W+9,4,13,4)
  g.restore()
  for(let i=0;i<170;i++){
   const y=-29+floor(noise(i+3)*28),x=16+noise(i+61)*(W-60)
   b(x,y,3+noise(i+17)*26,1,i%3?'#7732182e':'#ffebb54a')
  }
  for(let i=0;i<90;i++){
   const x=W+floor(noise(i+5)*9),y=6+noise(i+31)*(H-50)
   b(x,y,1,3+noise(i+12)*15,i%3?'#7732183d':'#ffebb552')
  }
  const shade=g.createLinearGradient(0,H,0,H+38)
  shade.addColorStop(0,'#12070ce0');shade.addColorStop(1,'#12070c00')
  g.fillStyle=shade;g.fillRect(8,H,W-10,38)
  g.fillStyle='#4a211894';g.beginPath();g.ellipse(148,-7,40,6,0,0,7);g.fill()
  for(const x of [10,W-34]){
   b(x,H-2,24,36,'#381923')
   b(x+2,H,20,32,mid);b(x+2,H,4,32,light);b(x+18,H,4,32,dark)
   b(x+2,H,20,6,'#4a2118a8');b(x+2,H+30,20,2,dark)
   for(let i=0;i<16;i++)b(x+5+floor(noise(i+x)*13),H+7+noise(i+x+9)*18,1,2+noise(i)*7,i%3?'#7732183d':'#ffebb552')
  }
 }
 const fronts=new Map()
 function joinery(night){
  if(fronts.has(night))return fronts.get(night)
  const el=make(W,H),g=el.getContext('2d')
  const {box:b,noise}=SceneRaster.pens(g),polygon=SceneRaster.shape(g)(0,0)
  function wash(x,y,u,v,...colors){
   const grad=g.createLinearGradient(x,y,u,v)
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
   return grad
  }
  function maple(x,y,w,h){
   b(x,y,w,h,'#381923')
   b(x+2,y+1,w-4,h-3,wash(x,y,x+w,y+h,'#b97946','#efbc7b','#cb8751','#ebb574'))
   for(let i=0;i<w*h/24;i++){
    const length=1+noise(i+4)*22
    b(x+2+noise(i+23)*(w-5),y+2+noise(i+77)*(h-4),w>h?length:1,w>h?1:length,i%3?'#77321836':'#ffebb560')
   }
   b(x+1,y+1,w-2,2,'#ffda97')
   b(x+w-3,y+2,2,h-5,'#f5be7d')
   b(x+1,y+h-4,w-2,2,'#9c542b')
  }
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
  b(0,0,W,H,'#532519')
  maple(0,0,18,H);maple(W-18,0,18,H)
  maple(0,0,W,18);maple(0,H-18,W,18)
  for(let i=1;i<4;i++)maple(6+i*142,16,12,H-32)
  maple(15,148,W-30,12)
  for(let i=0;i<count;i++){
   const x=17+i%4*142,y=17+floor(i/4)*142
   g.save();g.translate(x,y)
   b(0,0,132,132,wash(0,0,0,122,'#1d1119','#54291d','#874322'))
   for(let u=0;u<132;u+=39){
    b(u,0,2,131,'#280f1680');b(u+2,0,1,131,'#fca04833')
    for(let j=0;j<27;j++)b(u+noise(j*12)*35,noise(j*22)*100,1,noise(j)*13,'#e8844321')
   }
   polygon(wash(0,4,0,132,'#29121a','#905029'),0,0,12,11,12,115,0,132)
   polygon(wash(0,4,0,132,'#180f19','#56241a'),132,0,120,11,120,115,132,132)
   polygon('#180d16c7',0,0,132,0,120,12,12,12)
   polygon(wash(0,115,0,132,'#62321e','#b16c38','#e3a35e'),0,132,12,115,120,115,132,132)
   b(0,0,132,132,wash(0,0,132,0,'#260e156a','#22081700','#1e091566'))
   b(0,130,132,2,'#733517')
   g.restore()
  }
  g.restore()
  b(0,0,W,H,night?wash(0,0,W,H,'#ef772311','#280e1366','#1b0b2191'):
    wash(0,0,W,H,'#200b195e','#7f2d1718','#ffb33712'))
  fronts.set(night,el)
  return el
 }
 function bounds(p,game){
  return {x:17+p.cell%4*142+p.x*11,y:17+floor(p.cell/4)*142+p.y*11,
    w:(p.turned?game.h:game.w)*11,h:(p.turned?game.w:game.h)*11}
 }
 function paint(g,night,games,rows,highlight){
  g.drawImage(joinery(night),0,0)
  for(const [i,p] of rows.entries()){
   if(p.cell<0||!games[i].art())continue
   const game=games[i],{x,y,w,h}=bounds(p,game)
   g.save()
   g.fillStyle='#180b16a3';g.fillRect(x+2,y-4,w,h+4)
   g.translate(x,y)
   if(p.turned){g.translate(0,h);g.rotate(-Math.PI/2)}
   g.drawImage(game.art().spine(),0,0,game.w*11,game.h*11)
   if(night){g.fillStyle='#47162238';g.fillRect(0,0,game.w*11,game.h*11)}
   g.restore()
   if(highlight===p.id){
    g.strokeStyle='#ffe792';g.lineWidth=2;g.strokeRect(x-1,y-1,w+2,h+2)
   }
  }
 }
 // Continue the same cedar boards and top surface across the two
 // painted storage bins. The plant and feet belong to the original art.
 function clearTop(g,img){
  g.drawImage(img,325,225,102,26,325,225,102,63)
  g.drawImage(img,275,286,48,17,325,286,48,17)
  g.drawImage(img,275,286,48,17,373,286,48,17)
  g.drawImage(img,303,286,20,17,408,286,20,17)
 }
 function layout(s,games){
  if(!s.discover.gameShelf&&games[0]?.id==='bannerfolk')
   return BoxPacking.read({discover:{gameShelf:[{id:'bannerfolk',cell:1,x:1}]}},games,count)
  return BoxPacking.read(s,games,count)
 }
 // Keep the original trailing leaves in front of the new wood.
 const vines=new WeakMap()
 function ivy(img){
  if(!vines.has(img)){
   const leaf=make(64,122),g=leaf.getContext('2d')
   g.drawImage(img,134,303,64,122,0,0,64,122)
   const patch=g.getImageData(0,0,64,122),a=patch.data
   for(let i=0;i<a.length;i+=4){
    if(a[i+1]<24||a[i+1]<a[i]*.81||a[i+1]<a[i+2]*1.7)a[i+3]=0
   }
   g.putImageData(patch,0,0)
   // The thin stems fall in the shadow of the front edge.
   g.globalCompositeOperation='destination-over'
   const {line}=SceneRaster.pens(g)
   for(const [x,y,u,v] of [[32,0,36,31],[36,31,36,58],[36,58,28,68],[36,54,43,63],[36,53,40,82],[40,82,42,103],[42,103,41,111],[24,2,13,17],[13,17,9,57],[9,57,1,83],[9,52,14,43]]){
    line(x,y,u,v,'#2b1b13',2);line(x,y,u,v,'#77731b')
   }
   vines.set(img,leaf)
  }
  return vines.get(img)
 }
 // The rest of the plant and its pot, lifted off the wall for the close-up.
 const pots=new WeakMap()
 function plant(img){
  if(!pots.has(img)){
   const el=make(230,250),g=el.getContext('2d'),mask=make(230,250),m=mask.getContext('2d')
   g.drawImage(img,60,180,230,250,0,0,230,250)
   const patch=g.getImageData(0,0,230,250),a=patch.data
   for(let i=0;i<a.length;i+=4){
    const x=i/4%230+60,y=floor(i/920)+180
    const leaf=a[i+1]>=24&&a[i+1]>=a[i]*.81&&a[i+1]>=a[i+2]*1.7
    const pot=x>190&&x<240&&y>205&&y<303&&a[i]>78&&a[i+2]>a[i]*.56
    if(!leaf&&!pot||y>302&&x>=134)a[i+3]=0
   }
   g.putImageData(patch,0,0)
   m.drawImage(el,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#24130f';m.fillRect(0,0,230,250)
   g.globalCompositeOperation='destination-over'
   for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(mask,x,y)
   pots.set(img,el)
  }
  return pots.get(img)
 }
 let cache
 function furnishings(g,s,v,t,night){
  if(s.room!=='gameroom'||!window.BoxPacking)return
  const img=Scene.art(night?'game-room-night':'game-room')
  if(!img)return
  if(!cache||cache.img!==img||cache.rows!==s.discover.gameShelf){
   const c=make(W,H),games=BoardGames.boxes(s)
   paint(c.getContext('2d'),night,games,layout(s,games))
   cache={img,rows:s.discover.gameShelf,c}
  }
  g.save();g.scale(960/img.naturalWidth,540/img.naturalHeight)
  clearTop(g,img)
  g.imageSmoothingEnabled=true
  g.drawImage(cache.c,134,303,296,154)
  g.drawImage(ivy(img),134,303)
  g.restore()
 }
 function open(s,api){
  api.show('Game shelf',host=>{
   const games=BoardGames.boxes(s)
   let rows=layout(s,games),index=0,hand=null,inspect=false,scale=1,left=0,top=0
   const root=document.createElement('section')
   root.className='game-shelf'
   root.innerHTML='<canvas tabindex="0" aria-label="Game shelf. Arrow keys move the box, R turns it and Enter opens the lid."></canvas>'+
    '<div><small aria-live="polite"></small><nav><button data-turn></button><button data-play></button></nav></div>'
   host.append(root)
   const cv=root.querySelector('canvas'),g=cv.getContext('2d')
   const turn=root.querySelector('[data-turn]'),play=root.querySelector('[data-play]'),hint=root.querySelector('small')
   const night=s.minute<325||s.minute>=1110,img=Scene.art(night?'game-room-night':'game-room')||cache.img
   function draw(){
    const w=cv.width,h=cv.height
    g.save();g.translate(left,top)
    g.imageSmoothingEnabled=false
    g.fillStyle='#261417';g.fillRect(-left,-top,w,h)
    g.save();g.scale(2,2);g.translate(-134,-303)
    g.drawImage(img,0,0);clearTop(g,img)
    g.restore()
    carcase(g,night,left,top,w,h)
    const display=hand?.next||rows
    paint(g,night,games,display,hand?.move?rows[index].id:null)
    g.drawImage(plant(img),-148,-246,460,500)
    g.drawImage(ivy(img),0,0,128,244)
    if(inspect){
     g.fillStyle='#190e15c7';g.fillRect(-left,-top,w,h)
     g.fillStyle='#130b15';g.fillRect(142,2,320,320)
     g.drawImage(games[index].art().cover(),136,-6,320,320)
    }
    g.restore()
    turn.textContent=inspect?'Put back':'Turn box'
    play.textContent='Play '+games[index].title
    hint.textContent=inspect?'':hand?.move?hand.next?'Release to place':'No room here':'Drag to move · Tap the spine to inspect'
   }
   function resize(){
    const w=root.clientWidth,h=root.clientHeight
    const panel=root.lastElementChild,below=max(68,panel.offsetHeight)
    scale=min(w/640,(h-below-8)/370)
    if(scale<=0)return
    cv.width=round(w/scale);cv.height=round(h/scale)
    cv.style.imageRendering=scale>=1?'pixelated':'auto'
    panel.style.bottom=max(9,(h-below-H*scale)/2-below-16)+'px'
    left=round((cv.width-W)/2);top=round((cv.height-H-below/scale)/2)
    draw()
   }
   function commit(next){
    if(next){
     rows=next;BoxPacking.save(s,rows);api.fx('drop',.36);api.save()
    }
    draw()
   }
   const point=e=>{
    const b=cv.getBoundingClientRect()
    return [(e.clientX-b.left)*cv.width/b.width-left,(e.clientY-b.top)*cv.height/b.height-top]
   }
   function hit(x,y){
    let best=-1,near=16/scale
    rows.forEach((p,i)=>{
     if(p.cell<0)return
     const b=bounds(p,games[i])
     const d=Math.hypot(max(0,b.x-x,x-b.x-b.w),max(0,b.y-y,y-b.y-b.h))
     if(d<near){near=d;best=i}
    })
    return best
   }
   function move(cell,x,turn=rows[index].turned){
    return BoxPacking.preview(rows,games,count,rows[index].id,cell,x,turn)
   }
   function target(x,y){
    if(x<0||y<0||x>=W||y>=H)return null
    const col=max(0,min(3,floor((x-12)/142))),cell=col+(y>=H/2?4:0)
    const b=bounds(rows[index],games[index])
    return move(cell,(x-17-col*142-b.w/2)/11)
   }
   function rotate(){
    if(inspect){inspect=false;draw();return}
    const p=rows[index],b=bounds(p,games[index])
    commit(move(p.cell,p.x+(b.w-b.h)/22,!p.turned))
   }
   function launch(){
    const id=games[index].id
    api.close();api.act(id)
   }
   cv.onpointerdown=e=>{
    if(hand||e.button!==0)return
    const [x,y]=point(e),i=hit(x,y)
    if(i>=0&&!inspect)index=i
    cv.setPointerCapture(e.pointerId)
    hand={id:e.pointerId,x,y,i};cv.focus({preventScroll:true})
   }
   cv.onpointermove=e=>{
    const [x,y]=point(e)
    if(!hand){cv.style.cursor=inspect?'pointer':hit(x,y)>=0?'grab':'default';return}
    if(inspect||hand.id!==e.pointerId||hand.i<0)return
    if(!hand.move&&Math.hypot(x-hand.x,y-hand.y)*scale<5)return
    hand.move=true;hand.next=target(x,y);cv.style.cursor='grabbing';draw()
   }
   cv.onpointerup=e=>{
    if(hand?.id!==e.pointerId)return
    const old=hand;hand=null
    const [x,y]=point(e)
    if(old.move)commit(target(x,y))
    else if(inspect||old.i>=0){inspect=!inspect;api.fx('page',.46);draw()}
    else if(Math.hypot(x-old.x,y-old.y)*scale<7)commit(target(x,y))
   }
   cv.onpointercancel=cv.onlostpointercapture=e=>{if(hand?.id===e.pointerId){hand=null;draw()}}
   api.bindTap(turn,rotate);api.bindTap(play,launch)
   const ro=new ResizeObserver(resize);ro.observe(root);resize()
   cv.focus({preventScroll:true})
   return {key(e){
    const k=e.key.toLowerCase()
    if(k==='escape'&&inspect){inspect=false;draw();return true}
    if(k==='tab'||k==='escape'||e.target instanceof HTMLButtonElement)return false
    if(hand)return true
    if(k==='r')rotate()
    else if(k==='enter'||k===' '){if(inspect)launch();else{inspect=true;draw()}}
    else if(k==='p')launch()
    else if(k.startsWith('arrow')&&!inspect){
     const dir={arrowleft:-1,arrowright:1,arrowup:-4,arrowdown:4}[k]
     const p=rows[index],cell=p.cell+dir
     if(cell>=0&&cell<count)commit(move(cell,p.x))
    }else return false
    return true
   },destroy(){ro.disconnect()}}
  })
 }
 Discover.add({furnishings,items(s,A){
  if(s.room==='gameroom'&&window.BoxPacking&&window.BannerLid)A('gameShelf','Game shelf',76,162,172,108,159,311,'up')
 },use(id,s,api){
  if(id!=='gameShelf')return false
  open(s,api);return true
 }})
})()
