/* Permanent room foliage. Each plant has one canopy for each light
   plate, with its stem rooted at the soil even when a breeze passes. */
window.GardenArt=(()=>{
 'use strict'
 const {round,sin,cos,min,max,PI,hypot,abs}=Math
 const mix=(a,b,f)=>a+(b-a)*f
 const clamp=x=>min(1,max(0,x))
 const foliage=new Map()
 function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
 }
 function pens(g,W,H){
  const X=W/200,Y=H/200
  const p=SceneRaster.pens(g)
  return {
   oval:(x,y,w,h,c)=>p.oval(round(X*x),round(Y*y),X*w,Y*h,c),
   r:(x,y,w,h,c)=>p.box(x*X,y*Y,w*X,h*Y,c),
   l:(x,y,u,v,c,w=1)=>p.line(X*x,Y*y,X*u,Y*v,c,max(1,round(w*X))),
   poly:SceneRaster.shape(g)(0,0,X,Y)
  }
 }
 const colors=(hex)=>hex.split(' ').map(e=>'#'+e)
 function palette(night){
  return colors(night?'151625 20231e 313420 494b22 716222 967a24 c59832 eeb94b ffd87d':'19162a 152926 1c422d 355c2e 527c2e 83a130 b4ca34 dde562 fff596')
 }
 function leaves({poly,l},P,W=200){
  // Polygonal halves share a midrib. Incisions in an older monstera
  // reach almost to the main vein. Smaller leaves stay whole.
  function leaf(x,y,dx,dy,width,tone=5,split=false){
   const len=max(1,hypot(dx,dy)),half=width*.5
   const side=dx<0?1:-1
   function at(u,z){
    return [x+dx*u+side*dy*z*half/len,y+dy*u-side*dx*z*half/len-sin(PI*u)*width*.18]
   }
   function mark(c,points){poly(P[c],...points.flatMap(([u,z])=>at(u,z)))}
   function vein(c,u,z,a,b){l(...at(u,z),...at(a,b),P[c])}
   const edge=split?[
    [-.08,.14],[-.06,.46],[.08,.96],[.21,1],[.13,.39],[.29,.96],[.49,.9],[.36,.3],
    [.58,.84],[.73,.69],[.59,.27],[.79,.56],[.91,.35],[1,0]]:
    [[.02,.28],[.1,.49],[.22,.8],[.41,1],[.63,.87],[.87,.44],[1,0]]
   for(let pass=0;pass<2;pass++)for(const h of [-1,1]){
    const k=tone-(h===1?2:0)
    mark(pass?k:0,[[0,0],...edge.map(([a,b])=>[a*(pass?1:1.05),h*b*(pass?1:1.1)]),[.55,0]])
    if(!pass||width<10)continue
    mark(k-1,[[.05,0],[.16,h*.46],[.36,h*.32],[.23,0]])
    mark(k+1,[[.26,h*.57],[.39,h*.87],[.47,h*.81],[.41,h*.67]])
    mark(k-1,[[.63,h*.12],[.85,h*.35],[.98,0],[.78,h*.18]])
    if(width>14&&W>118){
     for(const u of [.16,.39,.62]){
      vein(k+1,u,0,u+.22,h*(u>.59?.31:.72))
      vein(k-1,u+.06,0,u+.23,h*.36)
     }
     if(split)mark(1,[[.32,h*.2],[.39,h*.54],[.38,h*.33]])
    }
   }
   if(width>7&&W>72)vein(tone+1,.04,0,.93,0)
   if(width>14&&W>110)vein(tone+2,.31,0,.63,0)
  }
  return leaf
 }
 function make(kind,W,H,night){
  const sill=kind==='pothos'
  const tile=canvas(round(W*1.4),round(H*(sill?2.4:1.25)))
  const g=tile.getContext('2d')
  const ox=round(W*.2),oy=round(H*.1)
  g.translate(ox,oy)
  const {l,r,oval,poly}=pens(g,W,H),P=palette(night)
  function stem(x,y,u,v,w=3){
   const j=w*.5
   l(x-j,y-j,u-j,v-j,P[0],w+1)
   l(x-j+.5,y-j,u-j+.5,v-j,P[3],w)
   if(w>2)l(x-j+1,y-j,u-j+1,v-j,P[5])
  }
  const leaf=leaves({poly,l},P,W)
  function bloom(x,y,k){
   const ink='#552027',dark='#a72824'
   const mid=night?'#d9391d':'#ef4722',sun=night?'#f77b23':'#ff863a'
   for(let pass=0;pass<2;pass++)for(let a=0;a<8;a++){
    const v=a*PI/4+.15
    const u=x+cos(v)*k,b=y+sin(v)*k*.83
    if(!pass){oval(u,b,k*.64,k*.63,ink);continue}
    oval(u,b,k*.52,k*.49,dark)
    oval(u,b-.95,k*.46,k*.38,mid)
    r(u-k*.28,b-k*.42,k*.42,k*.22,sun)
   }
   oval(x,y,k*.59,k*.53,'#7b3616');oval(x,y-.6,k*.43,k*.35,'#ffb81d')
   r(x-k*.28,y-k*.34,k*.42,k*.2,'#ffff9a')
  }
  if(kind==='monstera'||kind==='fern'){
   const split=kind==='monstera'
   const branches=split?[
    [113,20,42,21,39],[88,20,-51,24,35],[86,51,-67,30,39],[119,52,59,19,39],
    [90,74,-59,41,33],[123,79,49,37,42],[86,103,-42,46,33],[102,81,32,25,29]]:
    [[95,52,-61,-24,25],[112,43,49,-21,28],[104,62,-13,-55,30],[95,74,-63,-7,31],
     [117,81,65,-17,31],[89,104,-66,13,31],[112,103,54,13,29],[105,101,-22,-31,21]]
   branches.forEach(([ax,ay,dx,dy,w],i)=>{
    const x=100+(ax-100)*.88,y=140-(140-ay)*.84
    const u=100+(x-100)*.33,v=mix(y,140,.55)
    stem(100+(ax-100)*.25,140,u,v,4);stem(u,v,x,y,3)
    leaf(x,y,dx*.84,dy*.84,w*.84,i>4?4:i%3===1?6:5,split)
   })
  }else if(sill){
   // The long vine falls beside the freezer, clear of the photograph.
   const trailing=(d,i,n)=>{
    let x=100,y=140
    for(let j=1;j<=n;j++){
     const a=min(1,j/5)
     const u=100+d*(106*sin(a*1.57)+sin(j*1.27)*4),v=140-sin(a*PI)*36+max(0,j-5)*14
     stem(x,y,u,v)
     const f=.86+.12*cos(j)-.2*j/n
     leaf(u,v,((j%2?1:-1)*24+d*3)*f,(j<4?-12:21)*f,24*f,(j+i)%3+4)
     x=u;y=v
    }
   }
   trailing(-1,0,16);trailing(1,1,3)
   for(let i=0;i<6;i++){
    const dir=i%2?1:-1
    const x=100+dir*(5+i*3),y=140-(87-i*12)*.84
    stem(100,140,x,y)
    leaf(x,y,dir*(32+i*2)*.88,(i*6-20)*.88,26,6-i%3)
   }
  }else{
   const needles=kind!=='basil'
   const branches=needles?[[49,41],[79,23],[135,25],[155,60],[105,13],[66,81],[120,78]]:[[54,52],[137,44],[94,32],[77,91],[126,96]]
   const size=kind==='rosemary'?.62:needles?.84:.95
   branches.forEach(([ax,ay],i)=>{
    const h=(140-ay)*size,x=100+(ax-100)*size*.8
    const y=140-h,u=100+(ax-100)*.3
    stem(u,140,x,y,needles?2.7:4.5)
    const n=needles?(W>125?8:5):2
    for(let j=n;j>=0;j--){
     const v=j/(n+1),r=mix(x,u,v),b=y+h*v
     for(const side of [-1,1]){
      const z=size*(.95+.2*sin(j*3+i*13+side))
      const a=(needles?16:36)*side*z
      leaf(r,b,a,z*((needles?-21:-14)+j*(needles?1.35:10)+side*4),z*(needles?6:24),(j>=n?3:4)+(i+j+(side===1?1:0))%3)
     }
    }
    if(kind==='flowers')bloom(x,y,6)
   })
  }
  return {tile,ox,oy}
 }
 function pottery(W,H,night,glaze){
  const tile=canvas(W,H+round(H*.05))
  const g=tile.getContext('2d'),{r,oval}=pens(g,W,H)
  const clay=colors(night?'241522 4d1f20 752b1a 9b3d1c b7501d d47925 f69031 fbb755':'251522 58201d 842d1b a34724 c95726 e77c30 f9a542 ffde7c')
  const soil='#28141b'
  oval(104,198,57,8,'#2b0e2053');oval(101,196,45,6,'#160c19a1')
  const base=glaze?colors(night?'1c1624 46252a 6f362e 8d4f31 a36239 b57442 d59346 fbc679':'1d1626 52292b 8d4940 ad654f c4825e dca176 ecb689 fde4aa'):clay
  oval(100,191,41,10,base[0]);oval(100,190,39,9,base[2])
  for(let i=-55;i<=55;i++){
   const x=100+i,rim=140+round(9*cos(i/35.3)),h=50-round(i*i/285)
   const light=i< -48?1:i< -39?4:i< -31?6:i< -14?5:i<9?4:i<23?3:i<37?2:i<46?1:0
   const z=abs(i),body=clamp((49-z)/8)
   const k=140+10*body+round(h*body)
   if(z<50){
    r(x,rim,1,k-rim,base[0])
    if(z<48)r(x,rim,1,k-rim-3,base[light])
    if(glaze&&z<46){
     const y=rim+27
     r(x,y-2,1,17,base[1]);r(x,y,1,13,'#29435a')
     const c=round(6-abs((i+50)%16-8))
     if(c>0)r(x,y+6-c,1,1+2*c,base[6])
    }
   }
   r(x,rim-1,1,17,base[0]);r(x,rim+15,1,4,'#3216229a')
   if(z<54){
    r(x,rim+1,1,12,base[light])
    r(x,rim+1,1,2,base[min(7,light+1)])
   }
  }
  oval(100,140,55,12,base[0]);oval(100,140,53,10,base[6])
  oval(100,140,48,8,base[1]);oval(100,141,46,7,soil)
  r(62,155,3,6,base[7]);r(65,156,8,3,base[6])
  for(let j=0;j<14;j++)r(62+(j*13)%78,140+4*cos(j*7),3,2,'#4f2820')
  return tile
 }
 function draw(g,s,kind,x,y,w,h,night,t,wind=1){
  const grid=SceneRaster.scale,W=round(w*grid),H=round(h*grid)
  const key=kind+(night?'-night':'-day')
  if(!foliage.has(key)){
   const art=make(kind,W,H,night)
   if(kind!=='flowers'){
    const pw=round(W*(kind==='pothos'?.73:kind==='monstera'?.68:1))
    art.pot=pottery(pw,H,night,kind==='monstera')
   }
   foliage.set(key,art)
  }
  const {tile,ox,oy,pot}=foliage.get(key)
  g.save();g.imageSmoothingEnabled=false
  // A fired planter lives under the kitchen basil. Its opening can be
  // off-centre, so seat the stems in the actual mouth of the vessel.
  const custom=kind==='basil'&&window.Ceramics?.home(g,s,'planter',x,y,w*.62,h*.33,{color:'#311718',level:1})
  g.scale(1/grid,1/grid)
  const left=round((custom?custom.x:x)*grid-W/2),top=round(y*grid-H)
  if(pot&&!custom)g.drawImage(pot,left+round((W-pot.width)/2),top)
  const breeze=s.calm?0:wind*min(1,W/96)*(sin(t*1.9)+sin(t*2.7)*.47)
  const y0=custom?round(custom.y*grid-H*.7):top
  let begin=0,shift=0
  for(let j=0;j<=tile.height;j++){
   const dx=round(breeze*clamp(abs((j-oy)/H-.7)*1.48)**2)
   if(j===0)shift=dx
   if(dx===shift&&j!==tile.height)continue
   g.drawImage(tile,0,begin,tile.width,j-begin,left-ox+shift,y0-oy+begin,tile.width,j-begin)
   begin=j;shift=dx
  }
  g.restore()
 }
 function clearPlate(tile,key){
  if(!/^(bed|kitchen|music)(-day|-night)?$/.test(key)||tile.width!==SceneRaster.width)return
  const g=tile.getContext('2d')
  g.save()
  g.imageSmoothingEnabled=false
  if(key.startsWith('kitchen'))KitchenHerbs.paint(g,key)
  else if(key.startsWith('music'))MusicLounge.corner(g)
  else BedroomPlants.corner(g)
  g.restore()
 }
 const lounge=[84.75,495,143,177]
 function room(g,s,v,t,night){
  switch(s.room){
   case 'bed':
    if(!BedroomStyle.hybrid(s))draw(g,s,'fern',854.25,246.75,111,155,night,t,.38+(v.fx.rotor.speed||0)*1.82)
    break
   case 'music':
    draw(g,s,'monstera',...lounge,night,t,.56)
    break
   case 'kitchen':
    draw(g,s,'pothos',266.25,77,77,59,night,t)
    draw(g,s,'basil',468,169.5,59,64,night,t)
    draw(g,s,'rosemary',638,171.75,56,65,night,t)
    break
   case 'deck':
    draw(g,s,'flowers',1822,281,138,127,night,t,1.9+(s.rain||0))
    break
  }
 }
 // Lift the monstera, leaves and light together, from the finished floor.
 // Lay it back over anyone who walks between its pot and the desk.
 const near=document.createElement('canvas'),[nx,ny,nw,nh]=[0,300,184,212]
 function lift(g,s,t,night){
  const k=SceneRaster.scale,w=round(nw*k),h=round(nh*k)
  if(near.width!==w||near.height!==h){near.width=w;near.height=h}
  const c=near.getContext('2d')
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
  c.setTransform(k,0,0,k,-nx*k,-ny*k)
  draw(c,s,'monstera',...lounge,night,t,.56)
  c.setTransform(1,0,0,1,0,0)
  c.globalCompositeOperation='source-in'
  c.drawImage(g.canvas,round(nx*k),round(ny*k),w,h,0,0,w,h)
  c.globalCompositeOperation='source-over'
  return ()=>{
   g.save();g.imageSmoothingEnabled=false
   g.drawImage(near,nx,ny,w/k,h/k);g.restore()
  }
 }
 return {room,lift,clearPlate}
})()
