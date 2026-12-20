/* A plant has a fixed fork order, from rear to front. The same stems
   are drawn on the ledge and in the hand. Only a few native-size cels
   are kept. Leaf growth never stretches a finished image. */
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
 function palette(night,yellow){
  const fresh=colors(night?'151625 20231e 313420 494b22 716222 967a24 c59832 eeb94b ffd87d':'19162a 152926 1c422d 355c2e 527c2e 83a130 b4ca34 dde562 fff596')
  if(!yellow)return fresh
  const autumn=colors(night?'1c1321 2f211f 49301d 6b3619 97501a b6661c d88821 f1982c ffc272':'1d1823 39271b 684029 885425 b67b23 d79c1e edbd27 fddd42 ffeb75')
  return fresh.map((c,i)=>{
   const n=v=>v.match(/../g).map(a=>parseInt(a,16))
   const old=n(autumn[i].slice(1))
   return 'rgb('+n(c.slice(1)).map((a,j)=>round(mix(a,old[j],yellow))).join(',')+')'
  })
 }
 function leaf(g,x,y,...args){
  g.save();g.translate(0,-512)
  leaves(pens(g,200,200),palette(false,0))(x,y+512,...args)
  g.restore()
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
 function make(p,W,H,night,sill){
  const {kind,wilt,yellow,ripe,bush,growth}=p
  const lean=p.flipped?-p.lean:p.lean
  const tile=canvas(round(W*1.4),round(H*(sill?2.4:1.25)))
  const g=tile.getContext('2d')
  const ox=round(W*.2),oy=round(H*.1)
  g.translate(ox,oy)
  const {l,r,oval,poly}=pens(g,W,H),P=palette(night,yellow)
  const tips=[],size=.48+.52*growth,full=.6+.4*growth
  function stem(x,y,u,v,w=3){
   const j=w*.5
   l(x-j,y-j,u-j,v-j,P[0],w+1)
   l(x-j+.5,y-j,u-j+.5,v-j,P[3],w)
   if(w>2)l(x-j+1,y-j,u-j+1,v-j,P[5])
  }
  const leaf=leaves({poly,l},P,W)
  function clip(i){return 1-(p.pruned?.[i]||0)*.62}
  function tip(x,y){tips.push({x,y})}
  function bloom(x,y,k){
   const red=kind==='flowers'
   const ink=red?'#552027':'#765a32'
   const dark=red?'#a72824':night?'#b98248':'#d09859'
   const mid=red?night?'#d9391d':'#ef4722':night?'#ffd087':'#fff1ba'
   const sun=red?night?'#f77b23':'#ff863a':night?'#ffe8a8':'#fffdeb'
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
  function pepper(x,y,d){
   const color=ripe>.82?['#7b1b21','#cb1d15','#fc4d19','#ffb436']:ripe>.54?
    ['#7c3120','#ae5619','#f69425','#ffda62']:[P[2],P[3],P[5],P[7]]
   const shape=(c,...points)=>poly(c,...points.map((v,j)=>j%2?v+y:x+v*d))
   shape(color[0],-8,1,-4,-3,2,-3,8,0,8,17,6,24,-3,34,-14,37,-5,25,-6,15)
   shape(color[1],-6,2,0,-1,6,2,6,18,1,29,-10,35,-3,26)
   shape(color[2],-5,4,1,1,2,16,-4,28)
   r(x-4,y+6,2,7,color[3]);r(x-1,y+4,3,2,color[3])
   shape(P[3],-9,3,-2,-4,3,-3,8,3,1,1,-2,4,-6,1)
  }
  if(kind==='monstera'||kind==='fern'){
   const split=kind==='monstera'
   const branches=split?[
    [113,20,42,21,39],[88,20,-51,24,35],[86,51,-67,30,39],[119,52,59,19,39],
    [90,74,-59,41,33],[123,79,49,37,42],[86,103,-42,46,33],[102,81,32,25,29]]:
    [[95,52,-61,-24,25],[112,43,49,-21,28],[104,62,-13,-55,30],[95,74,-63,-7,31],
     [117,81,65,-17,31],[89,104,-66,13,31],[112,103,54,13,29],[105,101,-22,-31,21]]
   branches.forEach(([ax,ay,dx,dy,w],i)=>{
    const q=clip(i)
    const x=100+(ax-100)*full+lean*12*size,y=140-(140-ay)*size*q*(1-.27*wilt)
    const u=100+(x-100)*.33,v=mix(y,140,.55)
    stem(100+(ax-100)*.25,140,u,v,4);stem(u,v,x,y,3)
    const l=full*(.95+.12*bush)*q
    const a=dx*l*(1-wilt*.27),b=(dy+wilt*31)*l
    leaf(x,y,a,b,w*l,i>4?4:i%3===1?6:5,split&&growth>.38)
    if(i<4)tip(x+a*.62,y+b*.56)
   })
  }else if(kind==='pothos'){
   // The ledge plant spills down the left of the freezer. In hand the
   // vine hangs beside the pot without obscuring its soil or rim.
   const trailing=(d,i,len)=>{
    const h=clip(i),n=round(len*h*(.32+.68*growth)),bend=sill?1.44:d<0?1:.82
    let x=100,y=140
    const point=j=>{
     const a=min(1,j/5)
     return [100+d*(74*bend*sin(a*1.57)+sin(j*1.27)*4),140-sin(a*PI)*36+max(0,j-5)*14+j*wilt*1.35]
    }
    for(let j=1;j<=n;j++){
     const [u,v]=point(j);stem(x,y,u,v)
     const f=.86+.12*cos(j)-.2*j/n
     leaf(u,v,((j%2?1:-1)*24+d*3)*f,(j<4?-12:21+wilt*12)*f,24*f,(j+i)%3+4)
     x=u;y=v
    }
    tip(x,y)
   }
   trailing(sill&&p.flipped?1:-1,0,sill?20:8);trailing(sill&&p.flipped?-1:1,1,sill?3:7)
   for(let i=0;i<6;i++){
    const dir=i%2?1:-1
    const k=i<2?clip(i+2):1
    const x=100+dir*(5+i*3),y=140-(87-i*12)*size*k*(1-wilt*.32)
    stem(100,140,x,y)
    const a=dir*(32+i*2)*full*k,b=(i*6-20+wilt*24)*full*k
    leaf(x,y,a,b,29*full*k,6-i%3)
    if(i<2)tip(x+a*.54,y+b*.46)
   }
  }else if(kind==='mushroom'){
   // Harvesting a rosette leaves bare birch at its attachment point.
   // Every cap wraps around the top of a fluted stem. Gills emerge
   // from that stem, following the rolled lip of the tilted fan.
   const b=colors(night?'26111a 4c231d 6f3622 995723 c07c36 ebab4d fac774 ffda91 ffe4b0':'2b181d 502719 795337 9f6c47 b77f4e e5a665 ffcc82 ffdd9a fff0c1')
   const log=(c,...xs)=>poly(b[c],...xs)
   log(0,42,139,45,111,51,106,143,98,153,104,158,135)
   log(3,44,138,46,113,56,106,144,100,151,106,156,134)
   log(6,53,110,142,100,151,105,144,121,53,128)
   for(let i=0;i<34;i++){
    const x=58+i*13%82,y=115+i*5%21-.13*(x-60)
    r(x,y,3+i%7,1+i%3,b[i%4+2])
   }
   for(let i=0;i<6;i++)oval(54,123,13-2*i,16-2*i,b[[0,6,3,2,5,3][i]])
   l(54,123,49,136,b[1],2)
   for(let i=0;i<24;i++)oval(38+i*5,138+sin(i)*2,3+i%4,2+i%3,P[i%4+1])
   const fans=[[95,39,-.1,39],[59,69,-.51,30],[142,77,.53,35],[86,92,-.23,27],[119,106,.14,31]]
   fans.forEach(([ax,ay,tilt,w],i)=>{
    const f=(.14+.86*ripe)*clip(i)
    const x=100+(ax-100)*f,y=133-(133-ay)*f
    const a=100+(x-100)*.64
    l(a-7,128,x-7,y,b[0],14);l(a-6,129,x-6,y,b[3],12)
    l(a-5,130,x-5,y,b[6],6)
    const point=(u,v)=>[x+(u*cos(tilt)-v*sin(tilt))*w*f,y+(v*cos(tilt)+u*sin(tilt))*w*f]
    const path=(k,...v)=>poly(b[k],...v.flatMap(([u,z])=>point(u,z)))
    const rim=[[-.98,-.18],[-.78,-.07],[-.37,.01],[.06,-.03],[.55,.03],[.88,-.07],[1,-.19]]
    path(0,...rim,[.78,.09],[.18,.53],[.08,.65],[-.16,.62],[-.22,.49],[-.75,.1])
    path(6,...rim,[.69,.09],[.17,.47],[.02,.67],[-.13,.54],[-.49,.21])
    for(let j=-5;j<=5;j++){
     const x=j*.16
     l(...point(x,-.12),...point(x*.19,.49-.17*abs(x)),b[j%2?3:4])
    }
    const edge=[[-1,-.24],[-.83,-.44],[-.44,-.57],[-.08,-.58],[.14,-.65],[.45,-.61],[.77,-.5],[1,-.29]]
    path(1,...edge,...rim.slice().reverse())
    path(7,...edge.map(([u,v])=>[u*.96,v+.04]),...rim.slice().reverse().map(([u,v])=>[u*.96,v-.05]))
    path(5,...edge.map(([u,v])=>[u*.86,v+.08]),[.7,-.21],[.36,-.12],[.08,-.16],[-.32,-.1],[-.7,-.17])
    path(i%2?4:3,[-.63,-.29],[-.4,-.38],[-.21,-.35],[.15,-.48],[.46,-.42],[.61,-.31],[.27,-.21],[-.23,-.23])
    l(...point(-.77,-.39),...point(-.43,-.5),b[8],2)
    if(W>92)for(let j=0;j<10;j++)r(...point(sin(j*7+i)*.52,-.3+.08*cos(j)),2,1,b[j%3+3])
    tip(x,y-10*f)
   })
  }else{
   const needles=kind==='rosemary'||kind==='flowers',chili=kind==='chili'
   const branches=needles?[[49,41],[79,23],[135,25],[155,60],[105,13],[66,81],[120,78]]:[[54,52],[137,44],[94,32],[77,91],[126,96]]
   branches.forEach(([ax,ay],i)=>{
    if(growth<.28&&i>2)return
    const f=clip(i),d=ax<100?-1:1
    const h=(140-ay)*size*(1-wilt*.3)*f*(.8+.2*clamp((growth-.16)/.23))
    const x=100+(ax-100)*full*(.76+.27*bush)+lean*(h/10)+wilt*d*7
    const y=140-h,u=100+(ax-100)*.3
    stem(u,140,x,y,needles?2.7:4.5)
    const n=needles?(W>125?8:5):W>115?3:2
    for(let j=n;j>=0;j--){
     const v=j/(n+1),r=mix(x,u,v),b=y+h*v
     for(const side of [-1,1]){
      const k=.95+.2*sin(j*3+i*13+side)
      const z=full*(.6+.4*f)*k*(.91+.1*bush)
      const a=(needles?16:chili?29:36)*side*z
      const delta=needles?-21:chili?6:-14
      leaf(r,b,a,z*(delta+j*(needles?1.35:10)+side*4+wilt*22),z*(needles?6:chili?14:24),(j>=n?3:4)+(i+j+(side===1?1:0))%3)
     }
    }
    if(kind==='flowers'&&growth>.24)bloom(x,y,7*full)
    if(chili&&i<3){
     const a=x+d*8,b=y+h*.24
     if(ripe>.34){stem(mix(x,u,.21),b-3,a,b+8);pepper(a,b+8,d)}
     else if(growth>.25)bloom(a,b,5*full)
     tip(ripe>.34?a:x,ripe>.34?b+21:y)
    }else if(!chili&&i<3)tip(x,y)
   })
  }
  return {tile,ox,oy,tips}
 }
 const pots=new Map()
 function pottery(W,H,night,kind,wet){
  const wood=kind==='mushroom',glaze=kind==='monstera'
  const id=[W,H,night,wood,glaze,wet].join(':')
  if(pots.has(id))return pots.get(id)
  const tile=canvas(W,H+round(H*.05))
  const g=tile.getContext('2d'),{r,oval,l,poly}=pens(g,W,H)
  const clay=colors(night?'241522 4d1f20 752b1a 9b3d1c b7501d d47925 f69031 fbb755':'251522 58201d 842d1b a34724 c95726 e77c30 f9a542 ffde7c')
  const soil=wet?'#28141b':'#633325'
  oval(104,198,57,8,'#2b0e2053');oval(101,196,45,6,'#160c19a1')
  if(wood){
   const b=colors(night?'1a1420 542218 834125 9d5523 b47636 e9a043':'20161e 743021 aa6230 d78943 e6a85f ffe2a2')
   poly(b[0],40,128,160,128,171,141,171,197,29,197,29,141)
   poly(soil,42,131,158,131,167,142,33,142)
   for(const y of [142,169]){
    r(31,y,138,25,b[1]);r(32,y,136,18,b[2]);r(32,y,136,2,b[4])
    for(let i=0;i<8;i++)r(45+12*i,y+6+6*sin(i*3),18+i,2,i%2?b[1]:b[3])
   }
   for(const x of [36,150]){
    r(x,140,15,56,b[0]);r(x+1,141,12,51,b[3]);r(x+1,141,11,4,b[4])
    for(const y of [151,182])oval(x+7,y,2,2,b[1])
   }
  }else{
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
  }
  for(let j=0;j<14;j++)r(62+(j*13)%78,140+4*cos(j*7),3,2,wet?'#4f2820':'#96522c')
  if(pots.size>=48)pots.clear()
  pots.set(id,tile)
  return tile
 }
 function draw(g,s,id,x,y,w,h,opts={}){
  const p=Garden.get(s,id)
  if(!p)return []
  const grid=opts.inRoom?SceneRaster.scale:1
  const W=round(w*grid),H=round(h*grid)
  const {night=false,sill=false}=opts
  const t=s.calm?0:opts.t||0
  const key=[id,p.kind,W,H,night,sill,p.flipped,...[p.growth,p.wilt,p.yellow,p.ripe,p.lean,p.bush,...Object.values(p.pruned||{})].map(k=>round(k*28)),Object.keys(p.pruned||{}).join('-')].join(':')
  if(!foliage.has(key)){
   if(foliage.size>=24)foliage.delete(foliage.keys().next().value)
   foliage.set(key,make(p,W,H,night,sill))
  }
  const {tile,tips,ox,oy}=foliage.get(key)
  const left=round(x*grid-W/2),top=round(y*grid-H)
  const wet=Garden.damp(p)
  g.save();g.imageSmoothingEnabled=false
  const custom=p.custom&&window.Ceramics?.home(g,s,'planter',x,y,w*.62,h*.33,{color:wet?'#311718':'#613423',level:1})
  g.scale(1/grid,1/grid)
  if(!custom&&!opts.fitted){
   const pw=opts.inRoom&&(id==='music'||id==='pothos')?round(W*(sill?.73:.68)):W
   g.drawImage(pottery(pw,H,night,p.kind,wet),left+round((W-pw)/2),top)
  }
  // A soft rustling bend stops at the soil, so a changing breeze never
  // shifts the stem or the pot. The clay is always on a separate layer.
  const breeze=s.calm?0:(opts.wind??1)*min(1,W/96)*(sin(t*1.9)+sin(t*2.7)*.47)
  const y0=custom?round(custom.y*grid-H*.7):top
  if(p.flipped){g.translate(2*left+W,0);g.scale(-1,1)}
  let begin=0,shift=0
  for(let j=0;j<=tile.height;j++){
   const dx=round(breeze*clamp(abs((j-oy)/H-.7)*1.48)**2)
   if(j===0)shift=dx
   if(dx===shift&&j!==tile.height)continue
   g.drawImage(tile,0,begin,tile.width,j-begin,left-ox+shift,y0-oy+begin,tile.width,j-begin)
   begin=j;shift=dx
  }
  g.restore()
  return tips.map(pt=>({x:(left+(p.flipped?200-pt.x:pt.x)*W/200)/grid,y:(y0+pt.y*H/200)/grid}))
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
 const benches=new Map()
 function bench(night){
  if(benches.has(night))return benches.get(night)
  const tile=canvas(234,124),g=tile.getContext('2d')
  const {box:r,line:l,oval:o}=SceneRaster.pens(g)
  const p=SceneRaster.shape(g)(0,0,1,1)
  const c=colors(night?'140f20 281521 432020 582619 7d351c a34a1b cb621b f49332 ffca65':'201324 482029 6c3022 8d4123 a85b2e c87938 e99c49 ffbe62 ffe397')
  o(117,108,112,9,'#1a0c215f')
  o(117,108,98,5,'#170e2264')
  for(const x of [21,193]){
   r(x+3,62,12,39,c[0]);r(x+5,62,8,36,c[2])
  }
  r(28,87,176,13,c[0]);r(29,88,174,9,c[2])
  r(30,88,173,2,c[4]);r(31,90,173,1,c[3])
  for(let i=0;i<27;i++)r(32+(i*71)%138,91+i%5,13+i%18,1,i%3?c[3]:c[1])
  for(const x of [17,197]){
   o(x+7,110,14,3,'#170d2494')
   r(x,64,15,47,c[0]);r(x+1,65,12,44,c[2])
   r(x+2,66,8,42,c[4]);r(x+3,65,2,41,c[5])
   r(x+7,80,1,16,c[3]);r(x+1,68,13,8,c[1])
   r(x+4,91,4,4,c[1]);r(x+5,91,2,2,c[6])
  }
  p(c[0],13,49,217,49,224,62,224,71,6,71,6,62)
  p(c[6],15,50,215,50,221,61,9,61)
  r(12,54,206,2,c[4]);r(12,56,208,1,c[7])
  r(8,62,214,7,c[3]);r(8,62,214,2,c[5]);r(9,62,212,1,c[7])
  for(let i=0;i<22;i++)r(11+(i*71)%183,52+i*3%9,8+i%16,1,i%2?c[5]:c[7])
  for(let i=0;i<32;i++)r(11+(i*23)%172,64+i%5,12+i%24,1,i%3?c[2]:c[4])
  // A blue steel transplanting trowel with an ash grip.
  o(114,59,23,2,'#30122165')
  p(c[0],95,57,105,51,117,52,121,54,139,54,139,59,120,58,116,60,100,60)
  p(night?'#7f7774':'#84a0ab',98,57,106,52,116,53,121,56,116,58,101,59)
  l(100,57,117,55,night?'#ffb262':'#fff0b3')
  r(119,55,6,2,'#515168');r(124,55,13,3,c[4]);r(125,55,11,1,c[7])
  benches.set(night,tile)
  return tile
 }
 function room(g,s,v,t,night,dawn){
  if(!window.Garden)return
  const opts={inRoom:true,night,t}
  switch(s.room){
   case 'bed':
    if(!BedroomStyle.hybrid(s))draw(g,s,'bed',854.25,246.75,111,155,{...opts,wind:.38+(v.fx.rotor.speed||0)*1.82})
    break
   case 'music':
    draw(g,s,'music',84.75,495,143,177,{...opts,wind:.56})
    break
   case 'kitchen':
    draw(g,s,'pothos',266.25,77,77,59,{...opts,sill:true})
    draw(g,s,'basil',468,169.5,59,64,opts)
    draw(g,s,'rosemary',638,171.75,56,65,opts)
    draw(g,s,'chili',427.5,116,46,56,opts)
    break
   case 'deck':{
    draw(g,s,'deck',1822,281,138,127,{...opts,fitted:true,wind:1.9+(s.rain||0)})
    g.save();g.scale(.75,.75);g.imageSmoothingEnabled=false
    g.drawImage(bench(night),502,264)
    const a=s.discover.garden
    if(!a.jar&&!a.beds.cutting){
     g.drawImage(pottery(57,60,night,'basil',false),544,247)
     g.drawImage(pottery(62,66,night,'basil',false),542,254)
    }
    if(!a.beds.mushroom)g.drawImage(pottery(84,68,night,'mushroom',true),631,252)
    g.restore()
    if(a.jar)Garden.jar(g,s,429,240,24,54)
    else draw(g,s,'cutting',429,240,65,74,opts)
    draw(g,s,'mushroom',505,240,60,67,opts)
    break
   }
  }
 }
 return {draw,room,clearPlate,leaf}
})()
