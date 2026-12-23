/* Rattleback Bridge. Positions in a save are in the bridge's unloaded
   coordinates. The timber, both walkers, their shadows and the cables
   flex together, so wind cannot push a boot through a broken board. */
window.Highwire=(()=>{
 'use strict'
 const {abs,sin,PI,max,min,round,sign,floor}=Math
 const W=1620,L=216,R=W-L,N=72,B=(R-L)/N
 const snap=SceneRaster.snap,clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const mix=(a,b,t)=>a+(b-a)*t,deck=x=>x>L&&x<R
 const seed=i=>abs(sin(i*31.712+4.13)*13481.33)%1
 const here=s=>s.room==='highwire'
 // start and end board, surviving side (-1 is the far handrail).
 const gaps=[[13,18,-1],[32,39,1],[52,58,-1]].map(([i,j,side])=>({
  i,j,side,left:L+B*i-16,right:L+B*j+16
 }))
 const at=x=>gaps.find(g=>x>g.left&&x<g.right)
 const span=x=>clamp((x-L)/(R-L))
 function cross(x){
  if(!deck(x))return [226+3*abs(x-clamp(x,L,R))/L,14]
  const u=span(x),q=u*(1-u)*4
  return [226+145*q,14+10*min(1,2*q)]
 }
 function place(x,offset){
  const [y,w]=cross(x)
  return {x,y:y+clamp(offset,-1,1)*w}
 }
 function relative(x,y){
  const [h,w]=cross(x)
  return clamp(((y??h)-h)/w,-1,1)
 }
 function point(x,y){
  x=clamp(x,26,W-26)
  const n=relative(x,y),gap=at(x)
  return place(x,gap?gap.side*max(.51,gap.side*n):n)
 }
 function contains(x,y){
  const p=point(x,y)
  return abs(p.x-x)<.001&&abs(p.y-y)<.01
 }
 function step(p,x,y){
  x=clamp(x,26,W-26)
  const gap=at(x),q=at(p.x),w=cross(x)[1]
  let n=clamp(relative(p.x,p.y)+(y-p.y)/w,-1,1)
  if(gap&&gap.side*n<.51){
   if(q===gap)n=.51*gap.side
   else x=x>p.x?gap.left:gap.right
  }
  Object.assign(p,place(x,n))
 }
 let walker
 // The destination side matters. Selecting a distant exit cannot walk
 // through all three breaks. The dog can pick his own way around them.
 function route(origin,target){
  const dog=origin!==walker,x0=origin.x
  let x1=clamp(target.x,26,W-26)
  // A tap is in screen space. Undo the moving, fanned projection used by
  // clip() so the tapped side lines up with the board underfoot. The dog
  // already moves in the unloaded coordinates used by the save.
  const unroll=x=>target.y==null?undefined:target.y-(dog?0:motion(x))
  if(!dog)for(let i=0;i<7;i++)x1=clamp(target.x-fan(x1,relative(x1,unroll(x1))),26,W-26)
  const dir=sign(x1-x0)
  const result=[]
  let x=x0,n=relative(x,origin.y)
  const goal=relative(x1,unroll(x1))
  function run(end,lane){
   // Split at the rock seams so neither route cuts across the lip
   // where the horizontal approach meets the loaded span.
   for(const seam of dir>0?[L,R]:[R,L]){
    if((seam-x)*dir>0&&(end-seam)*dir>0)
     run(seam,mix(n,lane,(seam-x)/(end-x)))
   }
   const start=x,prev=n,count=max(1,Math.ceil(abs(end-x)/9))
   for(let i=1;i<=count;i++)result.push(place(mix(start,end,i/count),mix(prev,lane,i/count)))
   x=end;n=lane
  }
  if(!dir)return [point(x1,unroll(x1))]
  for(const gap of dir>0?gaps:gaps.slice().reverse()){
   const before=dir>0?gap.left:gap.right,after=dir>0?gap.right:gap.left
   if((after-x)*dir<=0||(x1-before)*dir<=0)continue
   const side=gap.side
   if((before-x)*dir>=0){
    if(!dog&&goal*side<.1&&n*side<.51){
     run(before,n)
     return result
    }
    const good=goal*side>.1?goal:n
    run(before,side*max(.72,good*side))
   }
   if((x1-after)*dir<=0){
    run(x1,max(dog?.51:.6,goal*side)*side)
    return result
   }
   run(after,.81*side)
  }
  run(x1,goal)
  return result
 }
 const pace=x=>deck(x)?.77:1
 function arrive(dir,api){
  const x=dir>0?66:W-66
  api.go('highwire',x,cross(x)[0],dir>0?'right':'left')
 }
 function leave(api,dir){
  const x=dir>0?66:W-66,to=dir>0?'saddle':'timberline'
  api.go(to,x,Alpine.rooms[to].trail.cross(x)[0],dir>0?'right':'left')
  return true
 }
 function items(s,A){
  if(!here(s))return
  A('bridgeTarn','Blue Tarn',0,96,103,223,38,cross(38)[0],'left')
  A('bridgePass','High saddle',W-103,96,103,223,W-38,cross(W-38)[0],'right')
 }
 function use(id,s,api){
  if(!here(s))return
  if(id==='bridgeTarn'||id==='bridgePass'){
   const dir=id==='bridgeTarn'?-1:1
   if((s.p.x-W/2)*dir>W/2-120)leave(api,dir)
   return true
  }
 }
 function edge(s,api,dx){
  if(!here(s))return
  if(s.p.x<=33&&dx<-.6)return leave(api,-1)
  if(s.p.x>=W-33&&dx>.6)return leave(api,1)
 }
 let time=0,wind=0,cue=0,weight=0,velocity=0,phase=-1,lastCreak=-12
 let backdrop
 function enter(s,api,from){
  if(!here(s)){
   if(backdrop)SceneRaster.release(backdrop.lip,backdrop.far,...backdrop.boards,...backdrop.lines,foreground)
   backdrop=foreground=walker=null
   return
  }
  walker=s.p
  weight=velocity=time=wind=cue=0;phase=-1;lastCreak=-12
  Scene.load(from==='saddle'?'timberline':'saddle')
 }
 function tick(s,v,api,dt){
  if(!here(s))return
  if(s.calm){weight=velocity=time=wind=cue=0;return}
  time+=dt
  wind=.21+.4*AlpineAir.sound().wind+.39*max(0,sin(time*1.34+.4*sin(time*.64)))**4
  const x=s.p.x,u=span(x),press=sin(u*PI)
  const foot=v.player.pose==='walk'?floor(v.player.stride*2):-1
  if(foot>=0&&foot!==phase&&deck(x)){
   velocity+=press*4
   if(time-lastCreak>2.9&&press>.18){
    api.fx('dockStep',.24+.23*press,(x/W-.5)*.75)
    lastCreak=time
   }
  }
  phase=foot
  velocity+=dt*(press*160-weight*58-velocity*6)
  weight+=velocity*dt
  cue=sin(time*2.19)+sin(time*4.78)*.41
 }
 function motion(x){
  if(!deck(x))return 0
  const f=span(x)
  return sin(PI*f)*(weight+wind*(3.9*cue+1.9*sin(PI*2*f+time*3.73)))
 }
 function fan(x,n){return skew(x)*n*.76*clamp(1+min(x-L,R-x)/82)}
 function clip(g,s,x,y,pet){
  if(!here(s))return
  // Project the two walking lanes into the fanned boards. Blend out on
  // the approaches, so an off-centre walker never jumps at a threshold.
  g.translate(snap(fan(x,relative(x,y))),snap(motion(x)))
 }
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
 }
 // The ridge tops, waterfalls and river belong to a much deeper plane
 // than the two buttresses. Trace the rock edge first, then lift the silk
 // of blue sky and snow out from between the needles along the tree line.
 const nearL=[[327,207],[332,218],[327,237],[311,258],[309,290],[295,306],[290,324],[273,358],[258,379],[253,412],[260,430],[268,433],[289,471],[288,488],[280,513],[275,540]]
 const nearR=[[1295,209],[1295,246],[1301,267],[1316,286],[1323,329],[1344,349],[1349,373],[1344,387],[1351,411],[1335,444],[1336,457],[1314,467],[1296,497],[1297,540]]
 // Overscan the panorama by the full range of the camera. Only
 // the outermost 72 units, under the firs, need a reflected edge.
 const drift=v=>snap(clamp(((v.viewCenter??810)-810)*.32,-108,108))
 const valley={left:445,width:1269,pixels:2256,height:1020,margin:96}
 function prepare(tile,refined){
  const trunks=new Path2D('M27.5 0H48.7L43.7 40L37.5 82L33.7 107L37.5 135L57 152L80 172L45 164L17 150L8 140L7 110L15 77L22 40Z'+
   'M85 0H100L96 50L87 100L82 125L84 147L94 162L72 160L54 150L60 125L66 100L75 57L81 30Z'+
   'M1573 15L1592 11L1594.7 47L1597 84L1594.7 112L1586 131L1588 150L1579 161L1549 167L1523 163L1547 150L1564 122L1575 105L1574 66Z')
  const lip=canvas(tile.width,tile.height),g=lip.getContext('2d')
  const f=tile.width/W
  g.save();g.scale(f,f)
  g.beginPath();g.moveTo(334,0);g.lineTo(334,204)
  for(const [x,y] of nearL)g.lineTo(x,y)
  for(const [x,y] of nearR.slice().reverse())g.lineTo(x,y)
  g.lineTo(1289,205);g.lineTo(1289,0)
  g.rect(0,0,W,540);g.clip('evenodd')
  g.drawImage(tile,0,0,W,540);g.restore()
  try{
   const data=g.getImageData(0,0,lip.width,round(210*f)),a=data.data
   for(let j=0,i=0;j<data.height;j++)for(let k=0;k<data.width;k++,i+=4){
    if(!a[i+3])continue
    const x=k/f,y=j/f,d=min(x,W-x)
    const line=x<400 ? 91+.344*d+(d>250?(d-250)*-.11:0) :
      d<164?80+.405*d : 147+(d-164)*.35
    const r=a[i],green=a[i+1],b=a[i+2]
    // Behind the crowns at either end, and in the notch over each lip,
    // the painting shows the same far slopes that pan across the gorge.
    if(y<138||x>282&&x<334||x>1289&&x<1303)a[i+3]*=1-SceneRaster.air(r,green,b)
    if(d<74||y>min(201,line+4))continue
    const skyline=x<488 ? (x<256?0:x<268?126:x<297?145:152)
          : x<1332?196:x<1349?164:x<1392?139:x<1424?120:x<1449?77:0
    if(y<skyline){a[i+3]=0;continue}
    const blue=clamp((b-56)/45)*clamp((b-green+27)/34)*clamp((b-r+12)/22)
    const fog=clamp((b-199)/36)
    a[i+3]*=1-max(blue,fog)*clamp((d-74)/21)*clamp((line+4-y)/12)
   }
   SceneRaster.sweep(data,110)
   g.putImageData(data,0,0)
  }catch(e){if(e.name!=='SecurityError')throw e}
  g.save();g.scale(f,f)
  // Half-lost firs and a thread of snow, far below the rim.
  for(const box of [[157,126,9,20],[168,108,19,45],[246,138,18,36],[1334,168,16,22],[1391,119,23,8]])g.clearRect(...box)
  // Cool shade in the bark reads as sky. Set the old trunks back.
  g.clip(trunks);g.drawImage(tile,0,0,W,540);g.restore()
  const {left,width,pixels,height,margin}=valley
  const far=canvas(pixels+2*margin,720),b=far.getContext('2d')
  b.imageSmoothingEnabled=false
  b.drawImage(tile,left,0,width,720,margin,0,pixels,height)
  b.scale(-1,1)
  b.drawImage(far,margin,0,margin,720,-margin,0,margin,720)
  b.drawImage(far,pixels,0,margin,720,-far.width,0,margin,720)
  const boards=Array.from({length:N},(_,i)=>refined?tread(i):plank(Scene.art('roadbridge'),i))
  const lines=[braid(false),braid(true)]
  return {tile,far,lip,boards,lines,refined}
 }
 // Threads of spindrift fall from specific lips on the distant rock.
 const falls=[[473,195,487,280,22],[561,320,576,479,13],[824,218,816,276,3],
  [848,233,832,310,6],[1142,186,1117,302,25],[1092,308,1064,512,35],
  [976,294,965,370,8],[929,406,915,479,3]]
 function gorge(g,tile,s,v,t){
  const refined=s.highwireArt==='refined'
  if(!backdrop||backdrop.tile!==tile||backdrop.refined!==refined)backdrop=prepare(tile,refined)
  const dx=drift(v),left=dx-108
  g.imageSmoothingEnabled=false
  g.drawImage(backdrop.far,left,0,backdrop.far.width*.75,540)
  if(!s.calm){
   g.fillStyle='#e6ffff'
   let k=0
   for(const [x0,y0,x1,y1,w] of falls){
    for(let i=0;i<w*1.25;i++,k++){
     const z=(seed(k)+t*(.39+.21*seed(k+374)))%1
     const x=x0+(x1-x0)*z+(seed(k+184)-.5)*w
     const y=y0+(y1-y0)*z*(.4+.6*z)
     const u=left+.75*valley.margin+(x-.75*valley.left)*valley.pixels/valley.width
     g.globalAlpha=sin(PI*z)*(.29+.56*seed(77+k))
     g.fillRect(snap(u),snap(y*valley.height/720),.75,snap(3+z*9))
    }
   }
   g.globalAlpha=1
  }
  g.drawImage(backdrop.lip,0,0,W,540)
 }
 // One drawing per board. The walking surface ends at row 116. Keep
 // the sawn end grain below that, including on the two swinging stubs.
 function tread(i){
  const c=canvas(22,126),g=c.getContext('2d')
  const {box,dot,oval}=SceneRaster.pens(g)
  const side=gaps.find(q=>i>=q.i&&i<q.j)?.side
  const n=i*117,stains=['#a35a35','#924c34','#a96339','#985134','#a25938']
  box(0,0,22,126,'#321e2b')
  box(1,1,21,115,stains[floor(seed(83+n)*5)])
  // Sun clears the trees in the middle. Marks of traffic wear a pale
  // swath down each lane, fading out toward the raised edges.
  const sun=min(1,min(i,N-1-i)/9)
  g.globalAlpha=.28+.72*sun
  box(2,3,20,110,'#ed84395d')
  for(const y of [18,65]){
   const len=29+seed(n+y)*15
   box(2,y,20,len,'#ffd46738')
   box(3,y+3,12,len-9,'#ffbd4e27')
   box(16,y+6,5,len-7,'#ffe49636')
  }
  g.globalAlpha=1
  box(2,2,1,113,'#ffd071')
  box(3,2,1,110,'#ffbf5d8c')
  box(21,2,1,111,'#74342896')
  for(let j=0;j<14;j++){
   const x=4+floor(16*seed(n+j)),y=5+floor(seed(n+j+19)*91)
   const h=3+floor(seed(n+j+38)*16)
   const ink=j%3?'#6d2e244a':'#ffe79a8a'
   box(x,y,1,h,ink)
   if(j%3===1)box(x-1,y+h,1,4,ink)
  }
  if(seed(n+61)>.62){
   const x=6+floor(11*seed(n+83)),y=22+floor(69*seed(n+69))
   oval(x,y,3,9,'#9e4c2e6b');oval(x,y+2,2,5,'#ffd3839c')
   oval(x,y,1,4,'#7c372d');dot(x,y,'#482131',2)
  }
  box(1,1,21,2,'#ffce78')
  box(1,115,21,2,'#ffce78');box(2,117,20,6,'#763327')
  for(let j=0;j<4;j++)box(3+j*5,117,1+j%3,1+seed(n+72+j)*5,'#b06132')
  const split=4+floor(seed(n+89)*15)
  box(split,116,1,8,'#40202a');box(split+1,108,1,10,'#6e322d')
  for(const y of [9,106]){
   const x=10+round(seed(n+y)*4)
   oval(x,y+1,3,3,'#8e4328');oval(x,y,3,3,'#472832')
   box(x-2,y-2,4,4,'#9d7957');box(x-2,y-2,3,1,'#ffe6a7')
   dot(x-2,y-1,'#fff4c9')
  }
  // A board may lose the near or far half. Cut the fibres in small
  // bundles so a break can be read even against the white waterfalls.
  if(side){
   let x=0
   while(x<22){
    const w=2+floor(4*seed(n+x+44))
    const y=58+round(seed(n+x+23)*12-6)-side*4
    if(side<0){
     g.clearRect(x,y, w,126)
     box(x,y,w,8,'#341f2c');box(x,y,w,5,'#985332')
     box(x,y-1,w,2,'#ffdf88');box(x,y+2,1,3,'#d98439')
    }else{
     g.clearRect(x,0,w,y)
     box(x,y,w,4,'#482331');box(x,y+2,w,3,'#ffd980')
    }
    box(x,y+(side<0?-8:4),1,8,'#53202a9f')
    x+=w
   }
  }
  return c
 }
 // Project the far handrail onto the deck. Sample its neighbours' loaded
 // heights, then undo this plank's pitch in the same frame as its grain.
 function railShade(g,x,depth,i){
  if(gaps.some(q=>q.side===1&&i>=q.i&&i<q.j))return
  const shadow=u=>clamp(rail(max(L,u-18),-1)+86-rim(u,-1),6,depth*.32)
  const a=shadow(x),b=shadow(x+B)
  g.transform(1,(b-a)/B,0,1,0,a)
  box(g,0,0,B+1,3.75,'#351d415e')
  box(g,0,1.5,B+1,1.5,'#33183536')
  if(i%4===0){
   g.translate(a*.86,0)
   g.transform(1,0,.86,1,0,0)
   box(g,0,-a,3,a+1,'#2619356b')
  }
 }
 // Sample the trestle's original boards one at a time and keep a
 // toothy, sunlit edge wherever one has split across the grain.
 function plank(sheet,i){
  const c=canvas(22,126),g=c.getContext('2d')
  const gap=gaps.find(q=>i>=q.i&&i<q.j)
  const side=gap?.side||0
  const plankX=[986,1008,1033,1061,1086,1110,1137,1164][floor(seed(i+419)*8)]
  const trim=side?round(53+6*seed(i+7)-side*5):0
  g.drawImage(sheet,plankX+2,458,19,103,0,0,22,117)
  const {box,dot,oval}=SceneRaster.pens(g)
  const color=seed(i+521)
  box(0,0,22,117,i%7===0?'#46233443':color<.36?'#41192b37':color<.75?'#8a4a2929':'#f8bb5f29')
  box(0,0,1,117,'#ffcb7c')
  box(1,0,1,117,'#ffdc893f');box(20,0,1,117,'#64332283')
  box(21,0,1,117,'#321926')
  box(0,0,22,1,'#542930');box(0,1,21,2,'#ffd68f')
  if(side>=0){
   box(0,115,22,11,'#281a24')
   box(0,118,21,6,'#693526')
   box(0,115,21,2,'#ffdd8e')
   box(0,117,21,3,'#98562e')
   box(1,118,2,6,'#ba6b32')
   for(let j=0;j<7;j++)dot(2+seed(i*19+j)*14,119+seed(i*33+j)*4,'#300e217e',2)
  }
  for(let k=0;k<13;k++){
   const x=2+seed(i*13+k)*17,y=5+seed(i*13+k+72)*91
   box(x,y,1,seed(i*13+k+108)*18,k%2?'#59202f3c':'#ffcf7267')
  }
  for(const y of [8,106]){
   oval(10,y,2,2,'#48252a');oval(10,y-1,1,1,'#b9885e')
   dot(9,y-1,'#ffe393',2)
  }
  if(side)for(let k=0;k<22;k++){
   const tooth=round(7*seed(k+i*93)+4*sin(k*.81+i*23.9)+5*sin(k*.12+i))
   const y=side<0?max(53,trim+tooth):min(64,trim+tooth)
   if(side<0){
    box(k,y,1,6,'#44242a');box(k,y+1,1,3,'#9a4e24')
    box(k,y,1,1,'#ffd87b');g.clearRect(k,y+6,1,126)
    if(seed(i+k*4)>.86)box(k,y-10,1,10,'#47232168')
   }else{
    g.clearRect(k,0,1,y)
    box(k,y,1,2,'#512729');box(k,y+2,1,2,'#ffd176')
    if(seed(i+k*7)>.86)box(k,y+4,1,11,'#47232296')
   }
  }
  return c
 }
 function braid(heavy){
  const c=canvas(2048,heavy?8:5),g=c.getContext('2d')
  const {box,dot}=SceneRaster.pens(g)
  box(0,0,c.width,c.height,'#361f27')
  for(let i=0;i<c.width;i++){
   const stripe=((i+floor(i/43))%6)
   if(heavy){
    box(i,1,1,5,stripe<2?'#955431':'#bf864b')
    box(i,1+stripe*.38,1,2,stripe<2?'#d19155':'#ffdf89')
    dot(i,4+stripe*.34,'#592b23')
   }else{
    box(i,1,1,2,stripe<2?'#6b4140':'#996442')
    dot(i,1+stripe*.19,stripe<2?'#bd7e51':'#f4bc65')
   }
  }
  return c
 }
 function rope(g,x,y,q,r,heavy=false){
  const w=q-x,h=r-y,len=Math.hypot(w,h),sprite=backdrop.lines[+heavy]
  g.save();g.translate(snap(x),snap(y));g.rotate(Math.atan2(h,w))
  g.drawImage(sprite,0,0,round(len*4/3)+2,sprite.height,-.75,-sprite.height*.375,snap(len+1.5),sprite.height*.75)
  g.restore()
 }
 function box(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(snap(x),snap(y),snap(w),snap(h))
 }
 // The walking cable is tucked just under the ends of the boards.
 // The handrail bows in between its stays. Both ends are immovable.
 function skew(x){ return (x-W*.5)*.038 }
 function edgeX(x,side){return x+side*skew(x)}
 function height(x){
  return cross(x)[0]+motion(x)
 }
 function rim(x,side){
  return height(x)+side*(cross(x)[1]+8)
 }
 function rail(x,side){
  return rim(x,side)-71-(side>0?3:0)+3.5*sin((x-L)*PI/(B*4))**2
 }
 function anchor(g,x,side){
  const top=rail(x,side)-18,y=rim(x,side)+3
  x=edgeX(x,side)
  Alpine.contact(g,x,y,94)
  Alpine.blaze(g,x,y,y-top)
  // Iron ferrules and a flared square foot on the rock.
  for(const q of [y-17,top+32]){
   box(g,x-7,q,14,8,'#2c2027')
   box(g,x-6,q+1,10,5,'#6f5650');box(g,x-4,q+1,2,5,'#b7a08a')
   box(g,x-5,q,8,1,'#f8c579')
   box(g,x,q+3,2,2,'#342323')
  }
  box(g,x-9,y-8,18,8,'#39232a');box(g,x-8,y-7,14,4,'#8c5a39')
  box(g,x-7,y-7,8,1.5,'#efba6d')
 }
 function lashing(g,x,y,w){
  box(g,x-w*.5-1.5,y-6,w+3,13,'#35202a')
  for(let i=-2;i<3;i++){
   const a=x-w/2
   box(g,a,y+i*2.25-1,w,1.5,'#926035')
   box(g,a+.75,y+i*2.25-1,w*.62,.75,'#f5c879')
  }
  box(g,x+1.5,y-5,1.5,10,'#471c2566')
 }
 function pennant(g,x,y,k){
  const tension=clamp(.28+.64*wind),size=31+seed(k)*9
  const life=time*7+1.22*k
  for(let i=0;i<size;i++){
   const f=i/size,dx=f*size*tension+sin(life*1.1-f*7)*2*f
   const dy=f*size*(1.04-tension)+sin(life-f*8)*f*3+sin(life*1.73-f*14)*f*1.6
   const w=7-(i>size-5?3:0)
   box(g,x-dx-1,y+dy-2,2,w+3,'#622725')
   box(g,x-dx-1,y+dy-1,2,w+1,sin(life-f*8)>.2?'#f3511f':'#bd2718')
   box(g,x-dx-1,y+dy-2,2,1.5,'#ffac54')
   if(i>=5&&i<=7)box(g,x-dx-1,y+dy,1.5,w-1,'#ffe6b8')
  }
  box(g,x-3,y-4,5,8,'#b82721');box(g,x-3,y-4,3,5,'#ff7935')
 }
 function rails(g,side){
  // Short stays stagger the silhouettes along the two ropes.
  for(let i=0;i<N;i+=2){
   const x=L+B*i,u=x+B*2
   rope(g,edgeX(x,side),rail(x,side),edgeX(u,side),rail(u,side),true)
  }
  for(let i=0;i<=N;i+=4){
   const h=L+i*B,x=edgeX(h,side),y=rail(h,side),base=rim(h,side)
   if(i>0&&i<N){
    rope(g,x,y,x,base)
    lashing(g,x,y,6)
    lashing(g,x,base,6)
   }else lashing(g,x,y,13)
   if(side===-1&&(i===0||i===N||i===12||i===32||i===52||i===60)){
    pennant(g,x,y,i+1)
   }
  }
 }
 function bridge(g,s){
  debris(g)
  for(const x of [L,R])anchor(g,x,-1)
  for(const x of [77,W-74]){
   const y=cross(x)[0]-22
   Alpine.contact(g,x,y,56);Alpine.blaze(g,x,y,56)
  }
  for(const side of [-1,1]){
   for(let i=0;i<N;i+=2){
    const x=L+B*i,u=x+B*2
    rope(g,edgeX(x,side),rim(x,side)+2,edgeX(u,side),rim(u,side)+2,true)
   }
  }
  // Each board follows the local pitch and roll. Splinters at the
  // gaps stay visible even when a moving section overlaps a handrail.
  for(let i=0;i<N;i++){
   const x=L+i*B,top=rim(x,-1),bottom=rim(x,1)
   const dy=rim(x+B,-1)-top
   g.save()
   g.translate(snap(edgeX(x,-1)),snap(top))
   g.transform(1,dy/B,2*skew(x)/(bottom-top),1,0,0)
   g.drawImage(backdrop.boards[i],0,0,B+1.5,(bottom-top)*126/116)
   if(backdrop.refined)railShade(g,x,bottom-top,i)
   g.restore()
  }
  rails(g,-1)
  for(const x of [L,R])lamp(g,x,0)
 }
 // Pressure lanterns on the anchor posts. Near the middle of the
 // span, small brass studs catch a little light on the surviving edge.
 function lamp(g,x,blue){
  const y=rail(x,-1)-22
  x=edgeX(x,-1)
  if(blue>0){
   g.save()
   g.globalCompositeOperation='screen'
   g.globalAlpha=blue
   const bell=g.createRadialGradient(x,y-7,1,x,y-7,60)
   bell.addColorStop(0,'#ffc141e2');bell.addColorStop(.27,'#ff963751');bell.addColorStop(1,'#fe701900')
   g.fillStyle=bell;g.fillRect(x-61,y-69,122,122)
   g.restore()
  }
  if(!blue){
   box(g,x-8,y,16,5,'#36222c')
   box(g,x-6,y+1.5,12,1.5,'#ba8243')
   box(g,x-6,y-14,12,15,'#40252b')
   box(g,x-8,y-15,16,3,'#312333')
   box(g,x-6,y-17,12,2,'#995328')
   box(g,x-4,y-19,8,2,'#f8ab52')
   box(g,x-2.5,y-21,5,2,'#4b2830')
   box(g,x-5,y-12,10,12,'#9c5e35')
   box(g,x-4,y-11,6,9,'#dfad62')
   box(g,x-3,y-11,2,7,'#ffe698')
  }else{
   g.globalAlpha=blue
   box(g,x-4.5,y-12,9,12,'#ffad2c')
   box(g,x-3,y-11,6,10,'#ffed8b')
   box(g,x-1.5,y-9,3,7,'#fffede')
   g.globalAlpha=1
  }
  box(g,x-5,y-7,10,1,'#714421a6')
 }
 function moonlight(g,v,t,blue){
  if(blue<.005)return
  for(const x of [L,R])lamp(g,x,blue)
  const dx=drift(v)
  g.save()
  for(let i=0;i<106;i++){
   const x=165+seed(i)*1270+dx,y=seed(177+i)*60
   if(x<204||x>1440)continue
   g.globalAlpha=blue*(1-y/60)*(.66+.16*sin(t+i))
   box(g,x,y,i%10===0?1.5:.75,.75,'#fff9df')
  }
  for(let i=1;i<N;i+=2){
   const x=L+B*(i+.5)
   const gap=at(x)
   for(const side of [-1,1]){
    if(gap&&gap.side!==side)continue
    const h=rim(x,side)-side*5
    g.globalAlpha=blue*(.36+.17*seed(i+side))*(gap?1:.62)
    box(g,x+skew(x)*side*.86-1,h,2.25,1.5,'#ffe699')
   }
  }
  g.restore()
 }
 // One splintered end at each near break still hangs from its lashing.
 // The shorter radius of the swing gives it a different beat than
 // the span. The remnant is cut from the very same trestle planks.
 function debris(g){
  for(const gap of gaps){
   if(gap.side>0)continue
   const h=gap.j-2
   const x=L+B*(h+.5)
   const q=edgeX(x,1),y=rim(x,1)+2
   g.save()
   g.translate(snap(q),snap(y))
   g.rotate(.19+.24*wind*sin(5*time+h))
   const board=backdrop.boards[h]
   g.drawImage(board,-8,0,16,86)
   g.restore()
  }
 }
 const blueLevel=s=>1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96)
 function landscape(g,tile,s,v,t){
  gorge(g,tile,s,v,t)
  bridge(g,s)
  const blue=blueLevel(s)
  Alpine.light(g,s,blue*.89)
  moonlight(g,v,t,blue)
 }
 let foreground
 function over(g,s){
  if(!here(s)||!backdrop)return
  const nearDog=backdrop.refined&&s.dog.room==='highwire'&&s.dog.x>L-48&&s.dog.x<R+48
  // Grade the near rail and its pillars identically to the spans under
  // foot without re-tinting the walkers or the deep valley behind them.
  if(!nearDog&&blueLevel(s)<.01&&s.rain<.02&&s.minute>500&&s.minute<956){
   g.imageSmoothingEnabled=false;for(const x of [L,R])anchor(g,x,1)
   rails(g,1);return
  }
  if(!foreground)foreground=canvas(2160,720)
  const c=foreground.getContext('2d')
  c.setTransform(4/3,0,0,4/3,0,0)
  c.clearRect(0,0,W,540)
  c.imageSmoothingEnabled=false
  for(const x of [L,R])anchor(c,x,1)
  rails(c,1)
  const blue=blueLevel(s)
  c.globalCompositeOperation='source-atop'
  Alpine.light(c,s,blue*.89)
  if(nearDog){
   // A lashing can line up exactly with the dog's eyes on the far
   // tread. Ease only the foreground ink around that small silhouette.
   const {x,y}=s.dog,u=x+fan(x,relative(x,y)),h=y+motion(x)-24
   const fade=c.createRadialGradient(u,h,11,u,h,37)
   fade.addColorStop(0,'#000a');fade.addColorStop(1,'#0000')
   c.globalCompositeOperation='destination-out'
   c.fillStyle=fade;c.fillRect(u-38,h-38,76,76)
  }
  c.globalCompositeOperation='source-over'
  g.imageSmoothingEnabled=false;g.drawImage(foreground,0,0,W,540)
 }
 const room={portrait:s=>Math.abs(s.p.x-710)<60,title:'Rattleback Bridge',width:W,height:540,outside:true,art:'highwire',postcard:330,landscape,
  bounds:[26,195,W-26,414],arrival:[66,cross(66)[0],'right'],needs:['roadbridge'],arrive,
  scale:(x,y)=>.93+.04*relative(x,y),trail:{step,route,point,contains,cross,pace}}
 Discover.add({rooms:{highwire:room},enter,tick,clip,over,items,use,edge})
 return {deck,arrive}
})()
