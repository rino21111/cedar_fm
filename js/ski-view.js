/* The mountain ahead of the skis, painted a column at a time from the front of
   the picture to the back. Each step out looks up how high the snow is and
   which of sixteen tones it has caught, so a roll in the ground hides what is
   behind it and the light breaks where the slope does. Trees, stones and old
   tracks go into the same picture and are tested against the same distances.
   Near rows are kept half a metre apart and laid as he comes to them. A
   coarse copy of the whole mountain fills in the rest. */
window.SkiView=(()=>{
 'use strict'
 const {abs,min,max,floor,ceil,round,sin,cos,PI,hypot,exp,sqrt}=Math
 const M=window.SkiMountain,{clamp,mix,ease,noise,rand}=M
 const H=720,FAR=1900,NEAR=1.5
 const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]
 const ink=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0
 // ---- sixteen tones for each thing underfoot, from shade to sun
 const TONES={
  snow:['#33509f','#3c5db2','#486cc6','#567cd8','#658ce6','#769cf0','#88aaf6','#9ab8fa','#adc4fb','#bfcffb','#d0d8fa','#e0e0f8','#ede7f4','#f7edf0','#fdf4ec','#fffbf0'],
  ice:['#123c80','#17498f','#1d589f','#2468b0','#2d79c0','#3a8bce','#4b9eda','#60b0e4','#78c1ec','#90d0f2','#a7ddf6','#bee8f9','#d3f1fb','#e4f8fc','#f2fcfd','#ffffff'],
  rock:['#141a33','#1a2240','#212b4d','#29355a','#334066','#3e4c71','#4a597d','#576688','#657492','#76829b','#8a90a2','#a09fa8','#b8b0ab','#d0c3b0','#e6d7bb','#f7eacb'],
  tarn:['#0f3f7c','#134b8b','#18589a','#1f66a8','#2875b5','#3384c1','#4193cc','#52a2d6','#66b1df','#7cbfe6','#93cdec','#aad9f1','#c1e5f5','#d6eff8','#e9f7fb','#fbffff'],
  bare:['#2a2130','#36282f','#44302e','#54392e','#65442e','#74502f','#7f5e30','#836d32','#7f7a33','#838a37','#8f9a3d','#a3a945','#b9b750','#cfc460','#e2d176','#f3e092'],
  crack:['#071436','#091b43','#0b2351','#0e2c60','#11366f','#15427f','#1a4f90','#205da0','#286cb0','#337cbf','#418dcd','#549fda','#6cb1e4','#88c3ec','#a8d5f3','#cce8f9'],
  brook:['#0c3553','#0f4061','#134c70','#17597f','#1d678e','#24769c','#2e86aa','#3b96b6','#4ca6c1','#60b5cb','#78c4d5','#93d2de','#afdfe7','#caebf0','#e3f6f7','#fbffff']
 }
 const KINDS=['snow','ice','rock','tarn','bare','crack','brook'].map(k=>TONES[k].map(hex))
 // Firs too far off to draw one by one
 KINDS.push(['#0d2440','#102c47','#13354c','#173f50','#1c4a54','#235657','#2b6258','#366e58','#457b58','#5a8a60','#7a9f7c','#9fb7a5','#c2cfcc','#dfe4ea','#f1f2f6','#fffdf6'].map(hex))
 const WOOD=7

 // ---- the near ground
 const NX=256,NZ=1024,CELL=.5
 let hi,sh,kd,left,made=-1,least=0
 let farH,farS,farK
 const FX=256,FZ=832,FC=4
 // The sun is ahead and to the left. Shadows come back toward the skis.
 function lit(gx,gz,p){return 150+330*((gx*.55-gz*.42)-p.slope*.42)}
 function tone(kind,gx,gz,x,z,h,p,rough=1){
  let v=lit(gx,gz,p)
  if(kind===2)v=98+58*clamp(gx*.55-gz*.1,-1.4,1.6)+(noise(x/9+3,h/4)-.5)*46
  else if(kind===3)v=118+(noise(x/21,z/9)-.5)*110+(abs(noise(x/6.2,z/5.1)-.5)<.022?88:0)
  else if(kind===4)v=122+(noise(x/2.1,z/2.4)-.5)*150+(noise(x/.7,z/.6)-.5)*70
  else if(kind===5)v=70
  else if(kind===6)v=105+(noise(x/1.4,z/.5)-.5)*210
  else if(kind===1)v=v*.8+22+(noise(x/3.4,z/14)-.5)*120
  // Wind has laid the snow in long shallow strokes.
  else v+=(noise(x/16+z*.012,z/5.5)-.5)*52*(.3+.7*rough)+(noise(x/5.2,z/2.1)-.5)*24*rough+(noise(x/52+5,z/38+9)-.5)*66
  return clamp(v,0,255)
 }
 function layRow(i){
  const z=i*CELL,p=M.row(z),q=(i&NZ-1)*NX,x0=round(p.cx/CELL)-NX/2
  left[i&NZ-1]=x0
  const e=1.1,pz=M.row(z+e)
  for(let j=0;j<NX;j++){
   const xi=x0+j,x=xi*CELL,k=q+(xi&NX-1)
   const h=M.height(x,z,p);hi[k]=h
   const gx=(M.height(x+e,z,p)-h)/e,gz=(M.height(x,z+e,pz)-h)/e,s=hypot(gx,gz)
   const g=M.ground(x,z,s,p);kd[k]=g
   sh[k]=tone(g,gx,gz,x,z,h,p)
  }
 }
 // The shadow of a trunk and its boughs, thrown back up the hill
 function shadow(o){
  const wide=o.kind==='rock'?o.r*1.1:o.kind==='pole'?.1:o.kind==='bell'?.3:o.kind==='tower'||o.kind==='station'?0:o.kind==='fern'?.6:o.tall*(o.kind==='cedar'?.2:.24)
  if(!wide)return
  const long=o.kind==='pole'?4:o.kind==='rock'?o.tall*1.3:o.tall*1.25
  for(let i=ceil(o.z/CELL);i>=ceil((o.z-long*.8)/CELL);i--){
   if(i<least||i>made)continue
   const back=o.z-i*CELL,u=back/(long*.8),mid=o.x+back*.62
   const half=o.kind==='rock'?wide*(1-u*.7):o.kind==='pole'?.26:max(.22,wide*(1-u)*(.72+.5*abs(sin(back*2.4+o.z)))*clamp(u*5)+.2)
   const x0=left[i&NZ-1]
   for(let xi=max(x0,floor((mid-half)/CELL));xi<=min(x0+NX-1,floor((mid+half)/CELL));xi++){
    const k=(i&NZ-1)*NX+(xi&NX-1)
    sh[k]=max(0,sh[k]-(kd[k]===0||kd[k]===1||kd[k]===3?74:34))
   }
  }
 }
 let laid=-1
 function lay(z,budget=1e9){
  const to=floor(min(M.LENGTH+390,z+470)/CELL)
  if(made<0||z/CELL<least+4||z/CELL>made){made=max(0,floor((z-26)/CELL))-1;least=made+1;laid=floor(max(0,z-30)/M.CELL)-1}
  while(made<to&&budget-->0)layRow(++made)
  least=max(least,made-NZ+2)
  while((laid+2)*M.CELL<made*CELL){laid++;for(const o of M.things(laid))shadow(o)}
 }
 function survey(){
  farH=new Float32Array(FX*FZ);farS=new Uint8Array(FX*FZ);farK=new Uint8Array(FX*FZ)
  for(let i=0;i<FZ;i++){
   const z=i*FC,p=M.row(z)
   for(let j=0;j<FX;j++){
    const x=(j-FX/2)*FC,k=i*FX+j,u=abs(x-p.cx)
    let h=M.height(x,z,p),kind=0
    const wood=clamp((u-p.w-38)/16)*p.flank
    farH[k]=h
    if(wood>.12&&noise(x/19,z/23)<wood+.18){farH[k]+=6+9*rand(k,3);kind=WOOD}
    // Too far for single trees, the lower woods close in on the run.
    else if(z>2200&&abs(x-p.cx-M.lane(z))>9&&noise(x/9,z/11)<.35+p.trees*2)kind=WOOD
    farK[k]=kind
   }
  }
  for(let i=0;i<FZ;i++){
   const p=M.row(i*FC)
   for(let j=0;j<FX;j++){
    const k=i*FX+j,r=farH[k+(j<FX-1?1:0)],d=farH[k+(i<FZ-1?FX:0)],h=farH[k]
    const gx=(r-h)/FC,gz=(d-h)/FC,s=hypot(gx,gz),x=(j-FX/2)*FC,z=i*FC
    if(farK[k]===WOOD){farS[k]=clamp(96+(gx*.5-gz*.3)*62+(rand(k,8)-.5)*50+(1-clamp((z-1500)/900))*46,0,255);continue}
    farK[k]=M.ground(x,z,s,p);if(farK[k]===5)farK[k]=0
    farS[k]=tone(farK[k],gx,gz,x,z,h,p,0)
   }
  }
 }
 // ---- the picture
 let W=0,image,buf,depth,top,canvas,pen,grain
 function size(w){
  if(w===W)return
  W=w;canvas??=document.createElement('canvas');canvas.width=W;canvas.height=H
  pen=canvas.getContext('2d',{willReadFrequently:true});image=pen.createImageData(W,H)
  buf=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H);top=new Int32Array(W)
 }
 function begin(z){
  if(!rock){
   rock=new Image();rock.src=window.asset?.('climb-rock.webp')??'assets/climb-rock.webp'
   // The stone can turn up late. Cut the pieces again with it.
   rock.onload=()=>{if(!stoneTile)sprites=null}
  }
  if(!hi){hi=new Float32Array(NX*NZ);sh=new Uint8Array(NX*NZ);kd=new Uint8Array(NX*NZ);left=new Int32Array(NZ);left.fill(1e9)}
  if(!farH)survey()
  if(!grain){
   grain=new Int8Array(65536)
   for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    // Repeats without a seam, and lies across the hill.
    const f=(x,y)=>noise(x,y),u=i/256,v=j/256
    const a=f(i/21,j/5),b=f(i/21-256/21,j/5),c=f(i/21,j/5-256/5),d=f(i/21-256/21,j/5-256/5)
    const n=(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v
    grain[j<<8|i]=round((n-.5)*74+(rand(i+j*256,5)-.5)*13)
   }
  }
  made=-1;lay(z)
 }
 function drop(){
  hi=sh=kd=left=farH=farS=farK=image=buf=depth=top=grain=null;W=0;made=-1
  if(canvas)canvas.width=0
  for(const list of Object.values(sprites??{}))for(const s of list)s.levels=null
  sprites=stoneTile=null
 }
 // Where the eye is. It hangs behind him, looks where he is going and keeps
 // his boots at about the same height in the picture on any slope.
 const cam={x:0,y:0,z:0,yaw:0,cy:100,f:620,cx:0,s:0,c:1,back:6.4,shake:0}
 function follow(dt,a,s,wide,snap){
  const k=r=>snap?1:1-exp(-dt*r),calm=s.calm
  const want=clamp(a.speed>2?Math.atan2(a.vx,max(1,a.vz))*.62:a.yaw*.25,-.6,.6)
  cam.yaw+=(want-cam.yaw)*k(a.mode==='tumble'?1:3.1)
  const rush=calm?0:clamp((a.speed-9)/17)
  cam.f+=((wide<760?560:636)*(1-.13*rush)-cam.f)*k(2.5)
  cam.back+=(6.3+.5*rush+(a.air?.7:0)-cam.back)*k(3)
  cam.s=sin(cam.yaw);cam.c=cos(cam.yaw)
  cam.x=a.x-cam.s*cam.back;cam.z=max(-7,a.z-cam.c*cam.back)
  const under=max(M.height(cam.x,max(0,cam.z)),M.height(cam.x+cam.s*2,max(0,cam.z+cam.c*2))),feet=a.air?min(a.y,M.height(a.x,a.z)+6):a.y
  const y=max(under+2.15,feet+2.6)+(a.air?.35:0)
  // Level out over the rolls. Only a real change of slope moves the eye.
  if(snap)cam.y=y
  else{cam.y+=(a.vy0??0)*dt;cam.y+=(y-cam.y)*k(9)}
  const slope=(M.height(a.x,a.z)-M.height(a.x+cam.s*34,a.z+cam.c*34))/34
  const boots=mix(498,566,clamp(slope/.5))
  const aim=clamp(boots-cam.f*(cam.y-feet)/cam.back,-46,262)
  cam.cy+=(aim-cam.cy)*k(4.2)
 }
 function project(x,y,z){
  const dx=x-cam.x,dz=z-cam.z,d=dx*cam.s+dz*cam.c
  return [cam.cx+cam.f*(dx*cam.c-dz*cam.s)/d,cam.cy+cam.f*(cam.y-y)/d,d]
 }
 // ---- haze, laid over the tones once a frame
 const BANDS=28,ramp=KINDS.map(()=>new Uint32Array(BANDS*16)),haze={c:[190,212,248],thin:1}
 const fade=d=>1-exp(-d/haze.reach)
 function tint(p,mist){
  const c=haze.c,cloud=[222,232,250],air=[172,203,246]
  for(let i=0;i<3;i++)c[i]=mix(air[i],cloud[i],clamp(mist*1.6))
  haze.reach=1/(1/1150+mist*mist/62)
  for(let k=0;k<KINDS.length;k++)for(let b=0;b<BANDS;b++){
   const f=b/(BANDS-1)*.985
   for(let t=0;t<16;t++){const q=KINDS[k][t];ramp[k][b*16+t]=ink(q[0]+(c[0]-q[0])*f,q[1]+(c[1]-q[1])*f,q[2]+(c[2]-q[2])*f)}
  }
 }
 function terrain(cw){
  const {f,s,c,cx,cy}=cam,camX=cam.x,camY=cam.y,camZ=cam.z
  const cols=ceil(W/cw)
  top.fill(H)
  let open=cols
  for(let d=NEAR;d<FAR&&open>0;d+=max(.1,d*(d>160?.015:.0105))){
   const inv=f/d,step=cw/inv,sheer=max(.5,1.7*max(.1,d*(d>160?.015:.0105)))*inv
   let x=camX+d*s-cx/inv*c,z=camZ+d*c+cx/inv*s
   const dx=step*c,dz=-step*s
   const band=min(BANDS-1,round(fade(d)*(BANDS-1)))*16
   const fine=d<44?clamp(1.25-d/36):0,close=d<470
   const lowest=cy+inv*(camY+1400)
   if(lowest<0)continue
   for(let i=0;i<cols;i++,x+=dx,z+=dz){
    const t=top[i]
    if(t<=0||z<0)continue
    let h,v,kind,u=x*2,w=z*2,xi=floor(u),zi=floor(w),r=zi&NZ-1
    if(close&&zi>=least&&zi<made&&xi-left[r]>=0&&xi-left[r]<NX-6&&xi-left[r+1&NZ-1]>=0&&xi-left[r+1&NZ-1]<NX-6){
     const q=r*NX,q2=(r+1&NZ-1)*NX,a=xi&NX-1,b=xi+1&NX-1
     u-=xi;w-=zi
     h=(hi[q+a]*(1-u)+hi[q+b]*u)*(1-w)+(hi[q2+a]*(1-u)+hi[q2+b]*u)*w
     const y=cy+(camY-h)*inv
     if(y>=t)continue
     v=(sh[q+a]*(1-u)+sh[q+b]*u)*(1-w)+(sh[q2+a]*(1-u)+sh[q2+b]*u)*w
     kind=u<.5?w<.5?kd[q+a]:kd[q2+a]:w<.5?kd[q+b]:kd[q2+b]
     // The edge of a rock face runs between the squares, not round them.
     const ra=kd[q+a]===2,rb=kd[q+b]===2,rc=kd[q2+a]===2,rd=kd[q2+b]===2
     if(ra!==rb||rc!==rd||ra!==rc){
      if((ra*(1-u)+rb*u)*(1-w)+(rc*(1-u)+rd*u)*w>.5)kind=2
      else if(kind===2)kind=ra?rb?rc?kd[q2+b]:kd[q2+a]:kd[q+b]:kd[q+a]
     }
     if(fine){v+=grain[(floor(z*13)&255)<<8|floor(x*9)&255]*fine;if(d<17)v+=grain[(floor(z*47)&255)<<8|floor(x*29)&255]*.7}
    }else{
     u=x/FC+FX/2;w=z/FC;xi=floor(u);zi=floor(w)
     if(xi<0||xi>=FX-1||zi>=FZ-1)continue
     const k=zi*FX+xi;u-=xi;w-=zi
     h=(farH[k]*(1-u)+farH[k+1]*u)*(1-w)+(farH[k+FX]*(1-u)+farH[k+FX+1]*u)*w
     if(cy+(camY-h)*inv>=t)continue
     v=(farS[k]*(1-u)+farS[k+1]*u)*(1-w)+(farS[k+FX]*(1-u)+farS[k+FX+1]*u)*w
     kind=farK[k+(u>.5?1:0)+(w>.5?FX:0)]
    }
    const y=max(0,ceil(cy+(camY-h)*inv))
    if(y>=t)continue
    // One step out that climbs this far went up a wall.
    if(!kind&&z>1170&&z<1520&&t-y>sheer&&t<H)kind=2
    if(kind===2&&stoneTile){
     // Stone is steep, so its grain is read up the face and not across it.
     const set=ramp[2],side=floor((x+z)*9)&255,up=d*13/f
     for(let py=y,o=y*W+i*cw,q=(camY-(y-cy)*d/f)*13;py<t;py++,o+=W,q-=up){
      const n=v+stoneTile[(q&255)<<8|side],c=set[band+(n<0?0:n>255?15:n>>4)]
      buf[o]=c;depth[o]=d;if(cw===2&&i*2+1<W){buf[o+1]=c;depth[o+1]=d}
     }
     top[i]=y;if(!y)open--
     continue
    }
    const paint=ramp[kind][band+(v<0?0:v>255?15:v>>4)]
    for(let py=y,o=y*W+i*cw;py<t;py++,o+=W){buf[o]=paint;depth[o]=d;if(cw===2&&i*2+1<W){buf[o+1]=paint;depth[o+1]=d}}
    top[i]=y
    if(!y)open--
   }
  }
 }
 // ---- trees and the rest, cut from the game's own paintings
 let sprites=null,stoneTile=null
 const NEED=['roadtrees','roadgrove','roadflora','station','bluepeaks','valley','jacket','pup-fetch']
 function levels(c,foot=1){
  const out=[]
  let w=c.width,h=c.height,cur=c
  while(h>=3){
   const g=cur.getContext('2d',{willReadFrequently:true})
   out.push({w,h,px:new Uint32Array(g.getImageData(0,0,w,h).data.buffer.slice(0))})
   const n=document.createElement('canvas');n.width=max(1,round(w*.62));n.height=max(1,round(h*.62))
   const b=n.getContext('2d',{willReadFrequently:true});b.imageSmoothingQuality='high';b.drawImage(cur,0,0,n.width,n.height)
   if(cur!==c)cur.width=0
   cur=n;if(n.width<2)break
   w=n.width;h=n.height
  }
  return {levels:out,ratio:c.width/c.height,foot}
 }
 function cut(img,[x,y,w,h],high,work,shape){
  const c=document.createElement('canvas');c.height=high;c.width=round(high*w/h)
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';if(shape){g.beginPath();for(let i=0;i<shape.length;i+=2)g.lineTo(shape[i]*c.width,shape[i+1]*high);g.clip()}
  g.drawImage(img,x,y,w,h,0,0,c.width,c.height)
  work?.(g,c.width,c.height)
  return levels(c)
 }
 // Snow settles where the sun was: on the upper side of every bough.
 function frost(amount,seed){
  return (g,w,h)=>{
   const im=g.getImageData(0,0,w,h),d=im.data,src=d.slice()
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4
    if(src[i+3]<90)continue
    const r=src[i],gr=src[i+1],b=src[i+2],l=(r*.3+gr*.59+b*.11)/255
    const up=y>2?src[i-w*8+3]<90?1:clamp((l*255-(src[i-w*8]*.3+src[i-w*8+1]*.59+src[i-w*8+2]*.11))/70):1
    const wood=r>gr*1.08?.45:0
    let k=clamp((l-.27+up*.24-wood+(noise(x/9+seed,y/7)-.5)*.34)*3.4-(1-amount)*2.6)
    k=k>.62?1:k>.34?.55:0
    const s=l+up*.22>.6?[250,247,250]:l>.4?[196,212,250]:[128,158,228]
    // Cooler and deeper where no snow lies, so the boughs still read.
    const q=[r*.62+8,gr*.7+12,b*.72+34]
    for(let j=0;j<3;j++)d[i+j]=mix(mix([r,gr,b][j],q[j],amount*.75),s[j],k)
   }
   g.putImageData(im,0,0)
  }
 }
 function draw2(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:true});paint(g,w,h);return levels(c)
 }
 function stone(seed){
  return draw2(200,140,(g,w,h)=>{
   const pts=[[4,138],[10,84],[34,42],[70,18+seed*9],[112,10],[150,30-seed*5],[182,72],[197,138]]
   const p=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()}
   p('#141830',...pts.flat())
   p('#2a3458',10,136,16,86,38,48,72,24+seed*9,96,66,70,104,64,136)
   p('#46557e',40,52,72,24+seed*9,112,16,130,44,96,66,66,62)
   p('#6c7ba0',74,30+seed*9,112,16,128,38,98,52)
   p('#1d2546',96,66,130,44,150,36,178,76,190,136,64,136,70,104)
   p('#33406a',130,44,150,36,176,76,152,84)
   p('#93a0bd',20,84,40,54,52,58,34,90);p('#e8c9a0',18,82,38,52,43,53,24,84);p('#dfe6fb',0,140,14,126,46,132,88,124,120,133,160,125,199,140);p('#fbf7f6',10,140,24,131,50,136,92,129,128,137,164,130,190,140)
   for(let i=0;i<70;i++){const x=20+rand(i,seed+20)*160,y=40+rand(i,seed+30)*92;g.fillStyle=i%3?'#10142a66':'#a9b6d255';g.fillRect(x,y,3+rand(i,4)*15,2)}
   // A cap of snow, thicker in the lee
   p('#a9c0fb',28,54,36,36,70,8+seed*9,112,0,154,20,170,50,150,44,132,52,112,42,92,60,72,44,54,62,42,54)
   p('#eef0fc',34,46,40,34,70,8+seed*9,112,0,150,18,160,36,132,42,112,32,90,48,72,36,52,50)
   p('#fffaf2',44,34,72,11+seed*9,110,3,130,10,96,20,70,26)
   g.globalCompositeOperation='destination-in';p('#000',0,140,3,128,8,82,30,38,68,6+seed*8,112,0,156,18,188,66,196,128,199,140)
  })
 }
 function pole(){
  return draw2(26,180,(g,w,h)=>{
   const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   b(9,10,9,170,'#1f1626');b(10,12,7,168,'#8a4a2c');b(10,12,3,168,'#d08a4c');b(15,12,2,168,'#532a26')
   b(8,30,11,34,'#1f1626');b(9,31,9,32,'#e4471f');b(9,31,4,32,'#ff8040')
   b(9,46,9,5,'#ffe9b8')
   b(6,4,15,10,'#8fa8ea');b(7,2,12,9,'#f6f4fa');b(6,170,16,10,'#e4e6f8')
  })
 }
 function post(){
  return draw2(120,240,(g,w,h)=>{
   const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   b(78,8,20,232,'#24161f');b(81,10,14,230,'#8e4d2b');b(81,10,6,230,'#d18a48')
   b(4,24,104,18,'#24161f');b(6,26,100,13,'#a35c31');b(6,26,100,4,'#f0b060')
   b(28,42,4,16,'#24161f')
   for(let i=0;i<44;i++){const q=8+13*(i/44)**1.6+(i>38?5:0);b(30-q-2,56+i,q*2+4,1,'#24161f');b(30-q,56+i,q*2,1,'#c47a30');b(30-q,56+i,q*.7,1,'#ffd678');b(30+q*.4,56+i,q*.6,1,'#7c4123')}
   b(26,100,8,8,'#24161f');b(28,108,3,26,'#e4471f')
   b(52,136,62,30,'#24161f');b(54,138,58,26,'#b56d3a');b(54,138,58,4,'#f0b060')
   b(70,2,38,10,'#f3f2fb');b(2,18,104,8,'#f3f2fb');b(68,230,40,10,'#dfe4fa')
  })
 }
 function tower(){
  return draw2(200,460,(g,w,h)=>{
   const l=(w,c,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
   for(const [q,c] of [[13,'#1a1826'],[7,'#775344']]){l(q,c,62,460,88,40);l(q,c,138,460,112,40);l(q+3,c,20,40,180,40)}
   for(let i=0;i<6;i++){const y=450-i*66,u=(460-y)/420*26;for(const [q,c] of [[8,'#1a1826'],[3.5,'#9a6b4c']]){l(q,c,62+u,y,138-u-5,y-62);l(q,c,138-u,y,62+u+5,y-62)}}
   l(2.5,'#f3b670',60,456,86,42);l(3,'#ffcf8a',22,36,178,36)
   for(const x of [26,174]){g.fillStyle='#1a1826';g.beginPath();g.arc(x,46,15,0,7);g.fill();g.fillStyle='#c48742';g.beginPath();g.arc(x,46,10,0,7);g.fill()}
   g.fillStyle='#f3f2fb';g.fillRect(16,24,168,9);g.fillRect(48,450,104,10)
  })
 }
 // The lower station, cut out of its own picture: hut, mast, beam and car
 const DEPOT=[
  [104,130,124,86,395,87,399,132,390,140,390,333,138,333,138,140],
  [403,36,428,36,429,284,442,288,442,334,393,334,393,286,403,280],
  [291,31,690,36,690,90,640,93,500,99,431,166,428,140,480,98,306,86,291,86],
  [512,185,524,168,566,166,566,145,600,140,612,88,634,88,650,140,680,146,680,166,722,170,738,186,742,318,730,326,518,326,508,316]
 ]
 function depot(img){
  return draw2(1000,480,(g,w,h)=>{
   const k=img.naturalWidth/836,z=1.4
   // Platform boards and the posts that carry them
   g.fillStyle='#2a1720';g.fillRect(0,425,w,55)
   for(let i=0;i<4;i++){g.fillStyle=['#c26438','#a4502f','#8f4329','#6f3424'][i];g.fillRect(3,427+i*9,w-6,8)}
   g.fillStyle='#ffb765';g.fillRect(3,427,w-6,2)
   for(let x=16;x<w;x+=88){g.fillStyle='#1c1220';g.fillRect(x,462,16,18)}
   for(const [i,q] of DEPOT.entries()){
    const c=document.createElement('canvas');c.width=w;c.height=h
    const b=c.getContext('2d',{willReadFrequently:true});b.imageSmoothingQuality='high'
    b.beginPath();for(let j=0;j<q.length;j+=2)b.lineTo((q[j]-84)*z,(q[j+1]-30)*z);b.clip()
    b.drawImage(img,84*k,30*k,w/z*k,h/z*k,0,0,w,h)
    if(i===2){
     // Daylight through the truss belongs to whatever is behind it now.
     const im=b.getImageData(0,0,w,200),d=im.data
     for(let j=0;j<d.length;j+=4)if(d[j+2]>d[j]*1.05&&d[j+2]>70||d[j+1]>d[j]*1.04||d[j]>205&&d[j+2]>205)d[j+3]=0
     b.putImageData(im,0,0)
    }
    g.drawImage(c,0,0);c.width=0
   }
   // The last of the snow on the roofs
   g.fillStyle='#dfe6fb';for(let i=0;i<60;i++){const x=58+i*6.6,n=4+rand(i,3)*9;g.fillRect(x,74,7,n)}
   g.fillStyle='#fffaf2';g.fillRect(58,72,376,5);g.fillRect(618,190,272,6)
  })
 }
 let rock=null
 function load(){
  if(sprites)return true
  const art=n=>Discover.art(n)
  const need=['roadtrees','roadgrove','roadflora','station'].map(art)
  if(need.some(a=>!a))return false
  const [trees,grove,flora,base]=need
  if(rock?.naturalWidth){
   const c=document.createElement('canvas');c.width=c.height=256
   const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(rock,0,0,256,256)
   const d=g.getImageData(0,0,256,256).data;let sum=0
   for(let i=0;i<d.length;i+=4)sum+=d[i]
   stoneTile=new Int16Array(65536)
   for(let i=0;i<65536;i++)stoneTile[i]=(d[i*4]-sum/65536)*1.5
  }
  const fir=[1252,46,384,918],cedar=[4,0,690,960],birch=[720,46,490,918]
  const each=(im,box,h,shape)=>[1,.62,.16].map((n,i)=>cut(im,box,h,frost(n,i*31),shape))
  sprites={
   fir:each(trees,fir,520),fir2:each(trees,[1240,46,408,918],430,[.5,0,.62,.2,.72,.42,.8,.62,.9,.76,.72,.86,.6,.9,.62,1,.38,1,.4,.88,.2,.8,.1,.7,.24,.5,.32,.28]),fir3:each(trees,[1275,300,338,664],360,[.5,.02,.6,.12,1,.34,1,1,0,1,0,.34,.4,.12]),
   cedar:each(trees,cedar,620),birch:each(trees,birch,480),rock:[0,1,2].map(stone),
   pole:[pole()],bell:[post()],tower:[tower()],station:[depot(base)],
   fern:[[20,60,480,320],[1080,60,480,320],[20,430,480,320],[560,430,480,320]].map(b=>cut(flora,b,90))
  }
  return true
 }
 function choose(o){
  const set=o.kind==='fir'?[sprites.fir,sprites.fir2,sprites.fir3][o.v]:sprites[o.kind]
  if(o.kind==='fir'||o.kind==='cedar'||o.kind==='birch'){
   const bare=clamp((o.z-2160)/620)+(rand(floor(o.x*7+o.z),2)-.5)*.7
   return set[bare<.3?0:bare<.95?1:2]
  }
  return set[o.kind==='fern'||o.kind==='rock'?o.v%set.length:0]
 }
 const shown=[]
 function stand(a){
  shown.length=0
  const from=floor((a.z-12)/M.CELL),to=floor(min(M.LENGTH+180,a.z+ (haze.reach<200?haze.reach*4.6:430))/M.CELL)
  for(let i=from;i<=to;i++)for(const o of M.things(i)){
   const dx=o.x-cam.x,dz=o.z-cam.z,d=dx*cam.s+dz*cam.c
   if(d<1.7||o.kind==='fern'&&d>90)continue
   const sx=cam.cx+cam.f*(dx*cam.c-dz*cam.s)/d,tall=o.tall*cam.f/d
   if(sx<-tall||sx>W+tall)continue
   // Nothing may stand between the eye and the skis.
   if(d<cam.back-.4&&abs(sx-a.sx)<tall*.42+80&&o.kind!=='fern')continue
   blit(choose(o),sx,cam.cy+cam.f*(cam.y-M.height(o.x,o.z)+.12)/d,tall,d,o.flip,o.kind==='pole'&&o.hit!=null?o.bent??0:0)
   if(o.kind==='pole')shown.push([sx,cam.cy+cam.f*(cam.y-M.height(o.x,o.z)-o.tall*.93)/d,d,o])
  }
 }
 function blit(sp,x,foot,tall,d,flip,bent){
  let l=0
  while(l<sp.levels.length-1&&sp.levels[l+1].h>=tall)l++
  const {w,h,px}=sp.levels[l],high=max(2,round(tall)),wide=max(1,round(tall*sp.ratio))
  const y0=round(foot)-high,x0=round(x-wide/2),kx=w/wide,ky=h/high
  const f=fade(d)*.985,g=1-f,hr=haze.c[0]*f,hg=haze.c[1]*f,hb=haze.c[2]*f
  const ya=max(0,y0),yb=min(H,y0+high),near=d-.35
  for(let y=ya;y<yb;y++){
   const row=min(h-1,floor((y-y0+.5)*ky))*w,lean=bent?round((1-(y-y0)/high)**2*bent*tall):0
   const xa=max(0,x0+lean),xb=min(W,x0+lean+wide)
   for(let i=xa,o=y*W+xa;i<xb;i++,o++){
    if(depth[o]<near&&depth[o])continue
    const u=min(w-1,floor((i-x0-lean+.5)*kx)),c=px[row+(flip?w-1-u:u)]
    if(c>>>24<128)continue
    buf[o]=(255<<24|((c>>16&255)*g+hb)<<16|((c>>8&255)*g+hg)<<8|(c&255)*g+hr)>>>0
    depth[o]=d
   }
  }
 }
 // ---- lines in the snow, his own and the ones he left on other runs
 function groove(list,old,from,to){
  const f=cam.f
  for(const side of [-1,1]){
   let last=null
   for(let i=from;i<to;i++){
    const t=list[i]
    if(!t||t.gap){last=null;continue}
    const ax=t.x+side*.2*cos(t.yaw),az=t.z-side*.2*sin(t.yaw)
    if(az<cam.z-1||az>cam.z+170){last=null;continue}
    const p=project(ax,M.height(ax,az),az)
    if(p[2]<NEAR+.1){last=null;continue}
    if(last){
     const [x0,y0,d0]=last,[x1,y1,d1]=p,n=min(700,ceil(max(abs(x1-x0),abs(y1-y0))))
     for(let k=0;k<=n;k++){
      const u=k/(n||1),d=1/mix(1/d0,1/d1,u),x=round(mix(x0,x1,u)),y=round(mix(y0,y1,u))
      if(y<0||y>=H)continue
      const w=max(1,round((.075+.34*t.slip)*f/d))
      for(let j=-(w>>1);j<w-(w>>1);j++){
       const q=x+j
       if(q<0||q>=W)continue
       const o=y*W+q,z=depth[o]
       if(!z||abs(z-d)>.5+d*.035)continue
       const c=buf[o],m=old?.86:.72,edge=w>2&&j===w-(w>>1)-1
       buf[o]=edge?(255<<24|min(255,(c>>16&255)*1.04+8)<<16|min(255,(c>>8&255)*1.05+10)<<8|min(255,(c&255)*1.08+14))>>>0
        :(255<<24|(c>>16&255)*mix(m,1,.45)<<16|(c>>8&255)*m<<8|(c&255)*(m-.05))>>>0
      }
     }
    }
    last=p
   }
  }
 }
 // ---- everything behind the mountain
 function beyond(g,a,s,mist){
  const low=ease((a.z-1300)/260),hz=cam.cy
  const plate=(name,line,scale,alpha)=>{
   const im=Discover.art(name)
   if(!im||alpha<=0)return
   scale=max(scale,hz/(line*im.naturalHeight)+.002)
   const w=im.naturalWidth*scale,h=im.naturalHeight*scale,x=W/2-w/2-cam.yaw*cam.f*.92,y=hz-h*line
   g.globalAlpha=alpha
   g.drawImage(im,x,y,w,h)
   if(x>0||x+w<W){g.save();g.translate(x>0?x:x+w,0);g.scale(-1,1);g.drawImage(im,x>0?0:-w,y,w,h);g.restore()}
   if(y>0){g.fillStyle='#0b58c8';g.fillRect(0,0,W,y+1)}
   g.globalAlpha=1
  }
  g.imageSmoothingEnabled=true
  plate('bluepeaks',.345,1.12,low<1?1:0)
  plate('valley',.235,1.2,low)
  if(mist>.02){g.globalAlpha=clamp(mist*1.5);g.fillStyle='rgb('+haze.c.map(round)+')';g.fillRect(0,0,W,H);g.globalAlpha=1}
 }
 function render(g,a,s,width,cw,tracks,line){
  size(width);cam.cx=W/2
  const p=M.row(a.z+cam.back),mist=p.mist*(1-.25*s.calm)
  tint(p,mist)
  const feet=project(a.x,a.y,a.z);a.sx=feet[0]
  buf.fill(0);depth.fill(0)
  terrain(cw)
  if(line)groove(line,true,line.from??0,line.to??line.length)
  groove(tracks,false,max(0,tracks.length-90),tracks.length)
  if(load())stand(a)
  beyond(g,a,s,mist)
  pen.putImageData(image,0,0)
  return canvas
 }
 // Anything hidden by the hill at this point in the picture?
 const seen=(x,y,d)=>{x=round(x);y=round(y);if(x<0||y<0||x>=W||y>=H)return true;const q=depth[y*W+x];return !q||q>d-.6}
 return {NEED,begin,drop,lay,follow,render,project,seen,cam,shown,load,haze,H,get width(){return W}}
})()
