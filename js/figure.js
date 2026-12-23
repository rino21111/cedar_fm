/* A jointed player for everything the walk sheets don't cover. The head,
   torso and feet are the existing drawings. Sleeves, forearms and bent legs
   are inked straight onto the room's pixel grid, so a moving arm keeps the
   same hard edge and line weight as the cels on either side of it.

   All distances are stage pixels, measured from the soles. Profile poses
   face right and are mirrored on the way out. */
window.Figure=(()=>{
 'use strict'
 const {round,floor,ceil,max,min,hypot,sqrt,abs}=Math
 const grid=SceneRaster.scale
 const W=300,H=270,OX=150,OY=235
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))

 // Four inks for each material. The outline is always a full pixel and a half.
 const pals={
  skin:['#1d130f','#c4733f','#eea467','#fbbb80'],
  skinCoat:['#1d130f','#c97c4e','#efab7b','#fbc296'],
  tee:['#17131a','#2e2d44','#47465b','#57556b'],
  coat:['#15140f','#2b321f','#434b2b','#5a6438'],
  cuff:['#15140f','#39431f','#5b6639','#707b48'],
  legging:['#17131a','#2b2730','#403c49','#565056'],
  shorts:['#1a120d','#493516','#6c5128','#806236'],
  sock:['#1f1712','#a99a76','#ded1a7','#f3eac7'],
  steel:['#15131a','#4b4c5b','#8a8c98','#cfd3d4'],
  iron:['#100e14','#22212b','#3a3a45','#5c5d69'],
  brass:['#26140d','#8f4c1c','#d18a35','#ffd37b'],
  copper:['#25100d','#87351c','#c9652f','#f7a765'],
  wood:['#22110d','#6e3217','#a9582a','#d98c4a'],
  cream:['#2a1a16','#c8ab7c','#f3e2b8','#fff6dc'],
  red:['#260d10','#7f1f1c','#c23b29','#ee7450'],
  green:['#101712','#2c4a35','#4c7650','#86a873'],
  blue:['#0f1320','#263f63','#3f6f9c','#86b7d2'],
  batter:['#4b2712','#b0692a','#e2a24d','#ffd58a'],
  black:['#0d0b10','#1b1920','#2c2a33','#4d4a55']
 }
 const packed=new Map()
 function ink(c){
  let n=packed.get(c)
  if(n==null){
   const v=parseInt(c.slice(1,7),16),a=c.length>7?parseInt(c.slice(7),16):255
   n=(a<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0
   packed.set(c,n)
  }
  return n
 }

 // A transparent sheet that only ever holds whole pixels.
 class Sheet{
  constructor(){
   this.canvas=document.createElement('canvas')
   this.canvas.width=W;this.canvas.height=H
   this.g=this.canvas.getContext('2d')
   this.image=this.g.createImageData(W,H)
   this.px=new Uint32Array(this.image.data.buffer)
   this.used=false
  }
  clear(){if(this.used){this.px.fill(0);this.used=false}}
  dot(x,y,c){
   x=round(x)+OX;y=round(y)+OY
   if(x>=0&&x<W&&y>=0&&y<H){this.px[y*W+x]=ink(c);this.used=true}
  }
  box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.dot(x+i,y+j,c)}
  line(x,y,u,v,c,w=1){
   const n=max(abs(u-x),abs(v-y),1)
   for(let i=0;i<=n;i++){
    const a=round(x+(u-x)*i/n),b=round(y+(v-y)*i/n)
    if(w<2)this.dot(a,b,c)
    else this.box(a-floor(w/2),b-floor(w/2),w,w,c)
   }
  }
  // A tapering run of rounded joints with one shared outline. `cut` squares
  // off the last joint, for a hem or the end of a cuff.
  limb(joints,pal,{cut=false,edge=1.55,seam=null}={}){
   const p=pals[pal]||pal,[line,lo,mid,hi]=p.map(ink)
   let l=1e9,t=1e9,r=-1e9,b=-1e9
   for(const [x,y,w] of joints){l=min(l,x-w);r=max(r,x+w);t=min(t,y-w);b=max(b,y+w)}
   l=max(-OX,floor(l)-1);t=max(-OY,floor(t)-1);r=min(W-OX-1,ceil(r)+1);b=min(H-OY-1,ceil(b)+1)
   const last=joints.length-2
   for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    let best=1e9,nx=0,ny=0,ending=9
    for(let i=0;i<=last;i++){
     const [ax,ay,aw]=joints[i],[bx,by,bw]=joints[i+1]
     const dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy||1
     const raw=((x-ax)*dx+(y-ay)*dy)/len,k=clamp(raw)
     const ux=x-ax-dx*k,uy=y-ay-dy*k,d=hypot(ux,uy)
     if(cut&&i===last&&raw>1)continue
     const s=d-(aw+(bw-aw)*k)
     if(s<best){best=s;nx=d?ux/d:0;ny=d?uy/d:0;ending=cut&&i===last?(1-raw)*sqrt(len):9}
    }
    if(best>0)continue
    let c
    if((best>-edge||ending<1.5)&&!seam?.(x,y))c=line
    else{
     const side=nx*.5+ny*.72
     c=best>-edge-1.9&&side>.3?lo:best>-edge-1.7&&side<-.52?hi:mid
    }
    this.px[(y+OY)*W+x+OX]=c
   }
   this.used=true
  }
  // Filled corners with an outline, for rigid props.
  shape(points,fill,line,shade){
   const n=points.length/2
   let l=1e9,t=1e9,r=-1e9,b=-1e9
   for(let i=0;i<n;i++){l=min(l,points[2*i]);r=max(r,points[2*i]);t=min(t,points[2*i+1]);b=max(b,points[2*i+1])}
   for(let y=ceil(t);y<=b;y++)for(let x=ceil(l);x<=r;x++){
    let inside=false
    for(let i=0,j=n-1;i<n;j=i++){
     const xi=points[2*i],yi=points[2*i+1],xj=points[2*j],yj=points[2*j+1]
     if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside
    }
    if(inside)this.dot(x,y,shade&&y>(t+b)*.5?shade:fill)
   }
   if(line)for(let i=0,j=n-1;i<n;j=i++)this.line(points[2*j],points[2*j+1],points[2*i],points[2*i+1],line)
  }
  oval(x,y,w,h,pal){
   const p=pals[pal]||pal
   for(let j=-ceil(h);j<=h;j++)for(let i=-ceil(w);i<=w;i++){
    const d=hypot(i/w,j/h)
    if(d>1)continue
    const rim=(1-d)*min(w,h)
    this.dot(x+i,y+j,rim<1.35?p[0]:j<-h*.25&&rim<3.4?p[3]:j>h*.2&&rim<3.4?p[1]:p[2])
   }
  }
  stamp(g,x,y){
   if(!this.used)return
   this.g.putImageData(this.image,0,0)
   g.drawImage(this.canvas,x-OX,y-OY)
  }
 }
 const behind=new Sheet(),front=new Sheet(),legs=new Sheet()

 // ------------------------------------------------------------ the drawings
 const bodies=new Map()
 const CX=100,CY=200
 function canvas(){
  const c=document.createElement('canvas')
  c.width=200;c.height=214
  return c
 }
 function cel(o,dir,pose='stand'){
  const c=canvas(),g=c.getContext('2d')
  g.scale(grid,grid)
  Sprites.person(g,CX/grid,CY/grid,{pose,dir,jacket:o.jacket,boots:o.boots,alpine:o.alpine,t:.14,calm:true})
  return c
 }
 // Lift the relaxed arms off the standing cels. The cloth and the hems
 // continue under them, copied from the same row of the same drawing.
 function profile(o){
  const src=cel(o,'right'),c=canvas(),g=c.getContext('2d')
  g.drawImage(src,0,0)
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(CX+x,CY+y,w,h)}
  function trousers(y,h){
   fill(-11,y,20,h,'#6c5128');fill(-11,y,2,h,'#5a431f')
   fill(-11,y,20,2,'#4a3718')
   for(let j=3;j<h;j++)if((j*5)%7<3)fill(-8+(j*11)%14,y+j,2,1,'#795d31')
  }
  if(o.jacket){
   // The coat is a quieter surface: a back panel, a pocket and a placket.
   for(let y=-105;y<-62;y++){
    const wide=y>-66?-15:-17
    fill(wide+1,y,20-wide+(y>-84?0:-1)-12,1,'#434b2b')
    fill(wide+1,y,3,1,'#363e25')
    if((y*7+300)%11<2)fill(-10+(y*5+500)%13,y,2,1,'#4d5632')
   }
   for(let y=-112;y<-104;y++)fill(-13,y,18,1,'#434b2b')
   fill(-14,-80,13,1,'#23291a');fill(-14,-79,1,12,'#23291a');fill(-2,-79,1,12,'#23291a');fill(-13,-68,11,1,'#23291a')
   fill(-13,-78,11,2,'#525c35');fill(-8,-76,2,2,'#c98a35')
   fill(-17,-63,25,2,'#17150f')
   trousers(-61,9)
  }else{
   for(let y=-112;y<-69;y++){
    const l=y<-106?-12:-14
    fill(l,y,21,1,'#454459')
    fill(l,y,y<-106?1:3,1,'#33324a')
    // A few threads and one soft fold, no more than the original shirt.
    if((y*13+1700)%9<2)fill(-9+(y*7+1400)%13,y,2,1,y%2?'#4e4d63':'#3f3e54')
   }
   fill(-8,-79,9,1,'#393850');fill(-4,-78,8,1,'#393850')
   fill(-13,-70,20,1,'#2a2937');fill(-13,-69,20,1,'#17131a')
   trousers(-68,16)
  }
  return c
 }
 // Clip along the seams under each sleeve, then ink the exposed side.
 function facing(o,dir){
  const src=cel(o,dir),c=canvas(),g=c.getContext('2d')
  const coat=!!o.jacket,l=coat?-17:-16,r=coat?20:18
  g.save();g.translate(CX,CY)
  g.beginPath()
  g.rect(-60,-200,120,200-121)
  g.moveTo(-15,-121);g.lineTo(18,-121);g.lineTo(r,-108);g.lineTo(r,-54);g.lineTo(l,-54);g.lineTo(l,-108);g.closePath()
  g.rect(-60,-54,120,70)
  g.clip()
  g.drawImage(src,-CX,-CY)
  g.restore()
  g.fillStyle=coat?pals.coat[0]:pals.tee[0]
  g.fillRect(CX+l,CY-106,1,38);g.fillRect(CX+r-1,CY-106,1,38)
  g.fillStyle=pals.shorts[0]
  g.fillRect(CX+l,CY-70,1,18);g.fillRect(CX+r-1,CY-70,1,18)
  g.fillStyle=pals.shorts[2]
  g.fillRect(CX+l+1,CY-(coat?64:68),2,12);g.fillRect(CX+r-4,CY-(coat?64:68),2,12)
  return c
 }
 function body(o,view){
  const key=[view,!!o.jacket,!!o.boots,!!o.alpine].join()
  if(!bodies.has(key))bodies.set(key,view==='side'?profile(o):facing(o,view==='back'?'up':'down'))
  return bodies.get(key)
 }

 // ------------------------------------------------------------------ joints
 // Two bones between a shoulder and a hand. A hand held close to the chest
 // folds the elbow only as far as an elbow would show from this side.
 function bend(ax,ay,bx,by,a,b,side,cap=99){
  const dx=bx-ax,dy=by-ay,d=hypot(dx,dy)||1
  const reach=min(d,a+b-.5),k=clamp((a*a-b*b+reach*reach)/(2*reach),0,a)
  const out=min(sqrt(max(0,a*a-k*k)),cap)*side
  return [ax+dx/d*k-dy/d*out,ay+dy/d*k+dx/d*out]
 }
 const upper=27,lower=26
 // The furthest a hand can go before the shoulder would have to follow.
 function limit(sx,sy,x,y,far=upper+lower-1){
  const d=hypot(x-sx,y-sy)
  return d<=far?[x,y]:[sx+(x-sx)*far/d,sy+(y-sy)*far/d]
 }
 function hand(sheet,x,y,ex,ey,grip,skin){
  const d=hypot(x-ex,y-ey)||1,ux=(x-ex)/d,uy=(y-ey)/d
  const [line,lo]=pals[skin]
  const at=(f,s)=>[x+ux*f-uy*s,y+uy*f+ux*s]
  if(grip==='open'||grip==='flat'){
   const [a,b]=at(7,1),[c,e]=at(3,-5)
   sheet.limb([[x,y,3],[c,e,2.4]],skin,{edge:1.3})
   sheet.limb([[x,y,5.2],[a,b,3.6]],skin)
   sheet.line(...at(5,1.4),...at(8,1.6),lo)
  }else if(grip==='point'){
   sheet.limb([[x,y,5.2],[...at(1,0),5.2]],skin)
   sheet.limb([[...at(2,-1),2.7],[...at(9,-1),2.3]],skin,{edge:1.2})
   sheet.line(...at(1,2),...at(4,2),lo)
  }else{
   for(const s of [-2,.6,3])sheet.line(...at(2,s),...at(4,s),lo)
   if(grip==='fist')sheet.line(...at(-1,-3),...at(2,-3.4),line)
  }
 }
 function arm(sheet,sx,sy,pose,side,o,cap){
  const skin=o.jacket?'skinCoat':'skin'
  let [x,y]=limit(sx,sy,pose.x,pose.y)
  const [ex,ey]=pose.elbow||bend(sx,sy,x,y,upper,lower,pose.bend??side,pose.cap??cap)
  const d=hypot(x-ex,y-ey)||1,wx=x-(x-ex)*min(1,6/d),wy=y-(y-ey)*min(1,6/d)
  sheet.limb([[sx,sy,5.6],[ex,ey,5.7],[wx,wy,4.6],[x,y,5.7]],skin)
  hand(sheet,x,y,ex,ey,pose.grip,skin)
  return {x,y,ex,ey,angle:Math.atan2(y-ey,x-ex)}
 }
 // The shoulder runs into the shirt. Only the underside of a sleeve is inked.
 function sleeve(sheet,sx,sy,joint,o,view){
  const inward=view==='side'?0:sx>0?-1:1
  const seam=(x,y)=>hypot(x-sx,y-sy)<10&&(inward?(x-sx)*inward>-3&&y<sy+5:y<sy-1)
  const {ex,ey,x,y}=joint,d=hypot(ex-sx,ey-sy)||1
  if(o.jacket){
   const k=hypot(x-ex,y-ey)||1,cx=ex+(x-ex)*min(1,6/k),cy=ey+(y-ey)*min(1,6/k)
   sheet.limb([[sx,sy,8],[ex,ey,7.4]],'coat',{seam})
   sheet.limb([[ex-(ex-sx)*.12,ey-(ey-sy)*.12,8],[cx,cy,7.4]],'cuff',{cut:true})
  }else{
   const f=min(1,18/d)
   sheet.limb([[sx,sy,8.2],[sx+(ex-sx)*f,sy+(ey-sy)*f,7.7]],'tee',{cut:true,seam})
  }
 }

 // ------------------------------------------------------------- composition
 // Lean by sliding whole rows. A rotated cel would lose its crisp eyes.
 function torso(g,img,x,y,top,bottom,lean,from,head){
  let start=top,shift=null
  const at=row=>round(lean*clamp((from-row)/70,0,1.25))
  for(let row=top;row<=bottom;row++){
   const s=row<bottom?at(row):null
   if(shift==null)shift=s
   if(s!==shift||row===bottom||row===-121){
    const above=start<-121
    g.drawImage(img,0,CY+start,200,row-start,x-CX+shift+(above?head[0]:0),y+start+(above?head[1]:0),200,row-start)
    start=row;shift=s
   }
  }
 }
 const rest={x:1,y:-57,grip:'fist'}
 const shoulders={side:{near:[-3,-107],far:[8,-107]},back:{near:[20,-109],far:[-17,-109]},front:{near:[-17,-109],far:[20,-109]}}
 // Work out where both hands land before drawing, so a prop can bridge them.
 function draw(g,X,Y,o,act){
  const {view='side',lean=0,head=[0,0],near,far}=act
  const drop=round(act.drop||0),foot=act.foot||[0,0]
  const side=view==='side',img=body(o,view)
  behind.clear();front.clear();legs.clear()
  g.save()
  g.translate(X,Y);g.scale(1/grid,1/grid)
  if(side&&o.dir==='left')g.scale(-1,1)
  g.imageSmoothingEnabled=false
  const slide=round(lean*.72)
  const S=shoulders[view]
  const place=([x,y])=>[x+slide,y+drop]
  const N=place(S.near),F=place(S.far)
  const nearPose={...rest,...(side?{}:{x:view==='back'?22:-21,y:-60,cap:3}),...near}
  const farPose={...rest,...(side?{x:4}:{x:view==='back'?-20:22,y:-60,cap:3}),...far}
  if(!near){nearPose.x+=round(slide*.6);nearPose.y+=drop}
  if(!far){farPose.x+=round(slide*.6);farPose.y+=drop}
  // Elbows fall behind the body in profile and outwards from the back.
  const cap=side?99:15
  const nearLayer=view==='back'?behind:front,farLayer=side||view==='back'?behind:front
  const fj=arm(farLayer,...F,farPose,view==='front'?-1:1,o,cap)
  const props={near:null,far:fj,behind,front,pals,drop,slide}
  if(side)sleeve(behind,...F,fj,o,view)
  if(view==='back'){
   props.near=arm(behind,...N,nearPose,-1,o,cap)
   act.under?.(behind,props)
  }else{
   if(!side){sleeve(front,...F,fj,o,view)}
   act.under?.(behind,props)
   const [nx,ny]=limit(...N,nearPose.x,nearPose.y)
   props.near={x:nx,y:ny}
   act.between?.(front,props)
   props.near=arm(front,...N,nearPose,1,o,cap)
  }
  if(view==='back'){
   sleeve(front,...N,props.near,o,view);sleeve(front,...F,fj,o,view)
  }else sleeve(front,...N,props.near,o,view)
  act.over?.(front,props)

  behind.stamp(g,0,0)
  if(side&&(drop>1||foot[0]||foot[1]||act.knees)){
   // Bent knees. Both feet stay where they were planted.
   const top=o.boots?-28:-15
   const hx=round(slide*.12)-1,hy=-62+drop
   const feet=act.feet||[[foot[0],foot[1]],[foot[0]+4,foot[1]]]
   for(const i of [1,0]){
    const [fx,fy]=feet[i],ax=fx-1,ay=fy-12
    const [kx,ky]=bend(hx+(i?4:0),hy,ax+(i?2:0),ay,27,27,-1)
    const skin=o.alpine?'legging':o.jacket?'skinCoat':'skin'
    legs.limb([[kx,ky,6.6],[ax+(i?2:0),ay,5]],skin)
    legs.limb([[hx+(i?4:0),hy,9.5],[hx+(i?4:0)+(kx-hx-(i?4:0))*.8,hy+(ky-hy)*.8,8.6]],'shorts',{cut:true})
   }
   legs.stamp(g,0,0)
   for(const i of [1,0]){
    const [fx,fy]=feet[i]
    g.drawImage(img,CX-13,CY+top,36,-top+8,fx-13+(i?2:0),fy+top,36,-top+8)
   }
   torso(g,img,0,drop,-200,-58,lean,-60,head)
  }else if(drop>0){
   // Facing the counter, a bent knee only shortens the shin.
   g.drawImage(img,0,CY-34+drop,200,48-drop,-CX,-34+drop,200,48-drop)
   torso(g,img,0,drop,-200,-34,lean,-60,head)
  }else if(act.step){
   // One knee at a time up a ladder. The raised shin tucks under its hem.
   for(const i of [0,1]){
    const lift=round(act.step[i]),x=i?0:-CX
    g.drawImage(img,x+CX,CY-34+lift,100,48-lift,x,-34,100,48-lift)
   }
   g.drawImage(img,0,CY-60,200,26,-CX,-60,200,26)
   torso(g,img,0,0,-200,-60,lean,-60,head)
  }else{
   g.drawImage(img,0,CY-60,200,74,-CX,-60,200,74)
   torso(g,img,0,0,-200,-60,lean,-60,head)
  }
  act.art?.(g)
  front.stamp(g,0,0)
  g.restore()
 }
 // ---------------------------------------------------- sitting and playing
 // The painted seated and playing drawings stay as they are. Whole bands of
 // rows shift by a pixel or two, so they breathe, nod and keep time.
 const spare=document.createElement('canvas').getContext('2d')
 const groove={who:null,energy:0,time:0}
 const faces=new Map()
 function face(o){
  const key=!!o.jacket
  if(!faces.has(key))faces.set(key,cel(o,'down'))
  return faces.get(key)
 }
 function alive(g,X,Y,o){
  const m=o.playing,t=o.t||0,sit=o.pose==='sit'&&!m
  if(o.calm||o.act||o.dance||!sit&&!(m&&o.pose==='stand'))return
  const {width,height}=g.canvas,ox=round(X*grid),oy=round(Y*grid)
  // [from, to, dx, dy], in rows measured up from the soles.
  let neck,hip,rise=0,nod=0,turn=0,sway=0,tap=0,look=false,shin=0
  if(sit){
   neck=-94;hip=-49
   const eating=o.mug||o.plate||o.handoff||o.breakfast||o.supper||o.sipLeft>0
   if(!eating){
    rise=+(t%3.8>1.9)
    look=!o.bed&&t%21>14&&t%21<16.6
    if(!look&&t%21>5&&t%21<6.2)nod=1
   }
   // An idle foot swings a little, then rests.
   if(!o.bed&&t%13<5.2)shin=Math.sin(t%13*Math.PI/1.3)*2.2
  }else{
   const now=performance.now(),dt=clamp((now-groove.time)/1000,0,1)
   if(groove.who!==m)Object.assign(groove,{who:m,energy:0})
   groove.time=now
   groove.energy=m.attack>.6?1:groove.energy*Math.exp(-dt/1.8)
   const e=groove.energy,seated=m.kind==='piano',lap=!!m.machine
   neck=lap?-105:seated?-139:-121;hip=-62
   nod=m.attack>.42&&m.kind!=='sax'?2:0
   const wave=Math.sin(t*2.4)*e
   if(m.kind==='guitar'||m.kind==='sax')sway=wave*3
   else turn=round(wave*2)
   rise=m.kind==='sax'?round(clamp(m.breath||0)*1.4):+(e<.25&&t%3.6>1.8&&!seated&&!lap&&m.kind==='guitar')
   if(!lap&&!m.box)tap=m.attack>.42?2:0
  }
  if(!(rise||nod||turn||round(sway)||tap||look||round(shin)))return
  if(spare.canvas.width!==width||spare.canvas.height!==height){spare.canvas.width=width;spare.canvas.height=height}
  spare.clearRect(0,0,width,height)
  spare.drawImage(g.canvas,0,0)
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false
  const flip=o.dir==='left'?-1:1
  const band=(from,to,dx,dy)=>{
   if(to>from)g.drawImage(spare.canvas,0,oy+from,width,to-from,dx,oy+from+dy,width,to-from)
  }
  g.clearRect(0,0,width,oy+hip)
  // Torso rows slide a little further the higher they are.
  if(round(sway)){
   for(let row=neck;row<hip;row+=6)band(row,min(hip,row+6),round(sway*(hip-row)/(hip-neck)*.8),-rise)
  }else band(neck,hip,0,-rise)
  if(rise)band(hip-rise,hip,0,0)
  if(look){
   // He looks out of the picture for a moment, then back.
   // Stop above the hood when he has the coat on.
   const img=face(o),x=ox+flip*3,rows=CY-(o.jacket?124:121)
   g.drawImage(img,0,0,200,rows,x-CX,oy+neck-rows-rise,200,rows)
  }else band(-oy,neck,turn+round(sway),nod-rise)
  if(round(shin)){
   g.clearRect(0,oy-50,width,height)
   band(-50,-38,0,0)
   // Only what hangs in front of the seat swings.
   for(let row=-38;row<8;row+=5){
    const dx=round(shin*(row+38)/38),x=ox+flip*9
    const [l,r]=flip>0?[x,width]:[0,x]
    const [a,b]=flip>0?[0,x]:[x,width]
    g.drawImage(spare.canvas,a,oy+row,b-a,5,a,oy+row,b-a,5)
    g.drawImage(spare.canvas,l,oy+row,r-l,5,l+dx,oy+row,r-l,5)
   }
  }
  if(tap){
   const x=ox+(o.dir==='left'?-34:4)
   g.clearRect(x,oy-9,32,14)
   g.drawImage(spare.canvas,x,oy-9,32,12,x,oy-9-tap,32,12)
  }
  g.restore()
 }
 return {draw,alive,pals,clamp,shoulders,limit}
})()
