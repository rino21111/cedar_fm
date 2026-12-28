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
 // The wall and shelf top without the plant. The boards are upright, so a
 // clean course above or below it runs straight on behind.
 const walls=new WeakMap()
 function bareWall(img,night){
  if(walls.has(img))return walls.get(img)
  const w=img.naturalWidth,h=img.naturalHeight,c=make(w,h),g=c.getContext('2d')
  g.drawImage(img,0,0)
  g.drawImage(img,104,164,128,12,104,176,128,112)
  g.drawImage(img,276,224,24,8,232,224,44,64)
  // Lamplight falls away down the wall.
  const fall=g.createLinearGradient(0,176,0,288)
  fall.addColorStop(0,'#1a0a0f00');fall.addColorStop(1,night?'#1a0a0fb8':'#1a0a0f38')
  g.fillStyle=fall;g.fillRect(104,176,128,112)
  // The corner of the picture that a leaf lay across.
  g.drawImage(img,226,184,28,12,226,196,28,18)
  g.drawImage(img,262,212,20,12,240,212,16,12)
  g.save();g.translate(2*306,0);g.scale(-1,1);g.drawImage(img,370,211,14,13,370,211,14,13);g.restore()
  g.drawImage(img,104,398,30,10,104,288,30,112)
  // Ease one course into the other beside the shelf.
  for(let y=0;y<40;y++){g.globalAlpha=1-y/40;g.drawImage(c,104,286,30,1,104,288+y,30,1)}
  g.globalAlpha=1
  g.drawImage(img,275,286,48,17,134,286,48,17)
  for(let x=182;x<275;x+=48)g.drawImage(img,275,286,min(48,275-x),17,x,286,min(48,275-x),17)
  clearTop(g,img)
  walls.set(img,c)
  return c
 }
 // The same plant for the close-up, grown leaf by leaf on this view's own
 // pixels. Enlarged from the room it was a blur, with stems going nowhere.
 // Each leaf is [stalk x, y, tip x, y, width, light], back to front.
 const leaves=[
  [388,330,340,226,60,0],[400,320,432,214,58,0],[360,330,268,262,62,0],[430,320,530,262,60,0],[340,350,236,322,60,0],[440,340,548,330,54,0],
  [330,380,262,440,60,0],[352,372,310,470,64,0],[440,360,470,420,56,0],[250,420,140,440,54,0],
  [355,222,270,138,54,1],[370,222,460,140,50,1],[292,250,162,214,66,2],[438,240,562,192,60,3],
  [186,288,104,332,48,1],[522,276,610,334,54,2],[592,308,628,378,28,1],[246,356,164,390,42,1],
  [470,278,524,356,58,2],[268,284,192,370,72,3],[334,262,298,392,74,2],[394,226,414,338,80,4],
  [162,390,72,464,62,3],[256,392,184,482,62,2],[532,356,548,424,30,2],[560,384,600,436,38,3],[544,462,632,504,48,3],
  [392,362,398,464,78,4],[166,476,98,592,54,3],[254,470,214,592,70,3],[356,440,378,524,78,2],[340,520,350,604,80,4]
 ]
 const hanging=[
  [206,586,216,622,24,1],[182,612,116,668,28,3],[176,590,178,652,20,2],[196,664,212,704,24,2],[166,718,106,790,40,3],
  [174,738,186,784,20,2],[170,790,176,830,14,2],[180,792,218,812,16,3],
  [306,612,354,686,46,2],[292,608,282,712,62,4],[284,722,250,774,26,2],[298,722,350,764,38,3],
  [296,786,334,840,42,2],[292,786,246,838,42,3],[294,790,286,874,40,4],[302,880,308,918,15,2]
 ]
 const stems=[[[336,470],[312,560],[290,612],[296,722],[292,790],[302,884],[306,902]],[[244,520],[206,590],[186,664],[170,720],[172,792],[174,816]],
  [[206,590],[182,614],[176,632]],[[290,610],[306,614]],[[500,330],[532,358],[560,386],[546,464]],[[170,440],[162,480]],[[186,664],[197,666]],[[172,792],[182,793]]]
 const greens=['1a2414','25361a','374f1d','51701f','718f25','97ab2b','bfc83c','e4e06c'].map(c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)))
 const pots={}
 function plant(night){
  if(pots[night])return pots[night]
  const w=500,h=580,ox=156,oy=316,el=make(w,h),g=el.getContext('2d')
  const X=x=>x*.5807-93.8+ox,Y=y=>y*.5807-309.8+oy
  const {line,box}=SceneRaster.pens(g)
  const hash=(x,y)=>Math.abs(Math.sin(x*127.1+y*311.7)*43758.55)%1
  // Glazed stoneware, round at the shoulder and lit from the window side.
  const glaze=['#7a6664','#957f7a','#b39b91','#cdb8a9','#e2d1be','#f3e6d2']
  for(let y=0;y<92;y++){
   const q=y/91,lip=y<9,r=lip?63:min(61,46+16*Math.sin(min(1,(1-q)*1.5+.06)*Math.PI/2)),cx=round(X(402))
   for(let x=-round(r);x<=round(r);x++){
    const e=x/r,edge=Math.abs(x)>=round(r)-1||y===0||y===91||y===9
    let n=4.2-3.6*Math.abs(e-.28)**1.4*1.2-q*1.1+(lip?.5:0)+(hash(x>>2,y>>2)>.9?-.5:0)
    if(e>.36&&e<.47&&q>.16&&q<.7)n=5
    box(cx+x,round(Y(370))+y,1,1,edge?'#2a1718':glaze[max(0,min(5,round(n)))])
   }
  }
  const data=()=>g.getImageData(0,0,w,h)
  function grow(list){
   const im=data(),d=im.data
   list.forEach(([a,b,c,e,wide,tone],k)=>{
    const x0=X(a),y0=Y(b),dx=X(c)-x0,dy=Y(e)-y0,len=Math.hypot(dx,dy),cos=dx/len,sin=dy/len,half=wide*.5807/2,bend=(hash(k,tone)-.5)*half*.55
    const shape=u=>u<=0||u>=1?0:Math.sin(Math.PI*u**.62)**.82
    const at=(x,y)=>{
     const px=x-x0,py=y-y0,u=(px*cos+py*sin)/len,v=-px*sin+py*cos-bend*Math.sin(Math.PI*u)
     return [u,v,half*shape(u)-Math.abs(v)]
    }
    for(let y=max(0,floor(min(y0,y0+dy)-half-3));y<min(h,max(y0,y0+dy)+half+3);y++)
     for(let x=max(0,floor(min(x0,x0+dx)-half-3));x<min(w,max(x0,x0+dx)+half+3);x++){
      const [u,v,inside]=at(x,y);if(inside<=0)continue
      const rim=[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>at(x+i,y+j)[2]<=0)
      let n=1.7+tone*.55
      if(rim)n=0
      else{
       // One half turns to the light. Veins run forward from the midrib.
       const up=v*(cos>=0?1:-1)<0,across=Math.abs(v)/(half*shape(u))
       n+=up?.95:-.35
       n-=across*.55+max(0,.22-u)*4
       const vein=((u*5.2-across*.9)%1+1)%1
       if(len>24&&vein<.15&&across>.12)n-=.8
       if(len>24&&vein>.45&&vein<.7&&across>.25&&across<.8&&up)n+=.7
       if(half>9&&hash(floor(x/2)+k*7,floor(y/2))>.93)n+=1.2
       if(Math.abs(v)<(half>14?1:.6)&&u>.04&&u<.93)n=min(7,n+1.9)
      }
      const col=greens[max(0,min(7,round(n)))],i=(y*w+x)*4
      d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255
     }
   })
   g.putImageData(im,0,0)
  }
  function vine(){
   for(const path of stems)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,e]=path[i]
    line(X(a),Y(b),X(c),Y(e),'#1f1c10',4);line(X(a),Y(b),X(c),Y(e),'#6d7a24',2)
   }
  }
  for(const [a,b] of leaves.slice(10)){
   // Leaf stalks spring from the soil and arch over the rim.
   const from=X(402)+(X(a)-X(402))*.3,mid=(from+X(a))/2+(X(a)-from)*.12,top=min(Y(b),Y(368))-7
   if(b<400)for(const [c,k] of [['#1f1c10',4],['#5c6b22',2]]){line(from,Y(372),mid,(Y(372)+top)/2-5,c,k);line(mid,(Y(372)+top)/2-5,X(a),Y(b),c,k)}
  }
  vine();grow(hanging);grow(leaves)
  if(night){g.globalCompositeOperation='source-atop';g.fillStyle='#2a173a70';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
  // What it shades on the wood behind it.
  const out=make(w,h),o=out.getContext('2d')
  o.drawImage(el,3,5);o.globalCompositeOperation='source-in';o.fillStyle='#180b1659';o.fillRect(0,0,w,h)
  o.globalCompositeOperation='source-over';o.drawImage(el,0,0)
  return pots[night]=Object.assign(out,{ox,oy})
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
    g.drawImage(bareWall(img,night),0,0)
    g.restore()
    carcase(g,night,left,top,w,h)
    const display=hand?.next||rows
    paint(g,night,games,display,hand?.move||!inspect&&handWords.keys?rows[index].id:null)
    const pot=plant(night);g.drawImage(pot,-pot.ox,-pot.oy)
    if(inspect){
     g.fillStyle='#190e15c7';g.fillRect(-left,-top,w,h)
     g.fillStyle='#130b15';g.fillRect(142,2,320,320)
     g.drawImage(games[index].art().cover(),136,-6,320,320)
    }
    g.restore()
    turn.textContent=inspect?'Put back':'Turn box'
    play.textContent='Play '+games[index].title
    hint.textContent=inspect?'':hand?.move?hand.next?'Release to place':'No room here':handWords('Drag to move · Tap the spine to inspect','Arrows move it · Enter to inspect')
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
