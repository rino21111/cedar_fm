/* Paper seen from the side, the hand and overhead. Folded panel edges
   stay attached to the sheet while the plane pitches, banks and rolls. */
window.PlaneArt=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,round,floor,ceil,PI}=Math
 const clamp=(v,a=0,b=1)=>min(b,max(a,v))
 const deg=PI/180
 const dye={letter:[255,237,194],graph:[212,226,199],news:[213,189,150]}
 // Tiny depth buffer at the same pixel pitch as the walkers. Sorting
 // the whole left/right wings by centre would make them pop as they
 // cross the keel along different diagonals in a rolling turn.
 let buffer,backing
 function surface(w,h){
  if(!buffer||buffer.w!==w||buffer.h!==h){
   const c=buffer?.c||document.createElement('canvas')
   c.width=w;c.height=h
   const ctx=c.getContext('2d')
   buffer={ctx,w,h,c,depth:new Float32Array(w*h),face:new Uint8Array(w*h),img:ctx.createImageData(w,h)}
  }
  const {depth,face,img}=buffer
  depth.fill(-Infinity);face.fill(0);img.data.fill(0)
  return buffer
 }
 function render(p,pitch,roll,night,zoom,yaw,chart=false,down=null,wet=0,flex=0,tips=null){
  const shape=window.Airframe.profile(p)
  const {length:L,span,keel,fins=0}=shape
  const rear=down!==null
  const scale=rear?zoom*SceneRaster.scale/span:(1.25+17/L)*zoom
  const sd=sin(down),cd=cos(down)
  const sy=sin(yaw),cy=cos(yaw),sr=sin(roll),cr=cos(roll),sa=sin(pitch),ca=cos(pitch)
  // Leave room for a dart to pitch fully vertical. Grow in steps so
  // changing camera distance doesn't allocate a new canvas every tick.
  const w=chart?252:rear?48*ceil((scale*Math.hypot(.57*L,.68*span)+4)/24):2*ceil(49*zoom),h=chart?92:w
  const {depth,face,img,c,ctx}=surface(w,h),rgb=img.data
  const stock=p.stock,[red,green,blue]=dye[stock]||dye.letter
  const dihedral=(5+15*(p.dihedral||0)+flex)*deg,di=sin(dihedral),spread=cos(dihedral)
  const elev=p.flap||0,bank=p.trim||0
  const [R,G,B]=night?[25,16,34]:[66,34,33]
  // u along the spine from nose to tail, v outboard, z vertical, in cm.
  const noseTuck=(31-L)-keel
  function project(u,v,z){
   if(chart)return [126+v*186/span,6+u/L*55-(z-abs(v)*di/spread)*3,z+u*.08,u,v]
   const x=L*.54-u,y=z*cr-v*sr,b=v*cr+z*sr
   const sky=x*sa+y*ca,forward=x*ca-y*sa,side=forward*sy+b*cy
   const dx=forward*cy-b*sy
   if(rear){
    // Bank about the fuselage first, then look along the valley. A
    // modest perspective taper brings the trailing edges toward us.
    const near=sky*sd-dx*cd,mag=scale*.93/(1-near/(6*L))
    return [w/2+side*mag,h/2-(sky*cd+dx*sd)*mag,near,u,v]
   }
   return [w/2+(dx+side*.17)*scale,h/2+(.47*side-sky)*scale,side+.47*sky-.17*dx,u,v]
  }
  function tri(a,b,d,id,shade){
   const l=max(1,floor(min(a[0],b[0],d[0]))),r=min(w-2,ceil(max(a[0],b[0],d[0])))
   const t=max(1,floor(min(a[1],b[1],d[1]))),bottom=min(h-2,ceil(max(a[1],b[1],d[1])))
   const bx=b[0]-a[0],by=b[1]-a[1],cx=d[0]-a[0],cy=d[1]-a[1],det=bx*cy-by*cx
   if(abs(det)<.001)return
   for(let y=t;y<=bottom;y++)for(let x=l;x<=r;x++){
    const dx=x+.5-a[0],dy=y+.5-a[1]
    const m=(dx*cy-dy*cx)/det,n=(dy*bx-dx*by)/det,k=1-m-n
    if(min(k,m,n)<-1e-5)continue
    const j=y*w+x,z=k*a[2]+m*b[2]+n*d[2]
    if(z<depth[j])continue
    depth[j]=z;face[j]=id
    const u=a[3]*k+b[3]*m+d[3]*n,v=abs(a[4]*k+b[4]*m+d[4]*n)
    const tail=L-u,tab=tail<L*.16&&v>.7
    // Ink is fixed in sheet space, so it turns with the real wing.
    let light=shade+.09*(1-u/L),color
    if(id===1){
     light+=.1*u/L
     if(rear){
      // The keel is shaded by the wings except for its folded edge
      // and the overlap of the two layers near the trailing corner.
      light+=.21*v-.12
      if(abs(v-.75*u/L)<.052||tail<.063*L)light+=.19
     }
    }
    else if(id<4){
     if(v<.42)light*=.56
     else if(v<.91)light+=.15
     else if(v<1.23)light*=.89
     // An overlapping triangle is still visible after tucking a blunt nose.
     const diagonal=noseTuck-v-u
     if(diagonal>0)light*=.91
     if(abs(diagonal)<.19)light*=.72
     if(diagonal>-.51&&diagonal<-.19)light+=.12
     if(tab)light+=(elev+(id===2?-bank:bank))*.14
     if(chart&&abs(tail/L-.16)<.017&&floor(v*2)%2===0)light*=.42
     if(stock==='graph'){
      if(u%2.8<.45||v%2.8<.39)light*=.86
      if(id===2&&abs(v-(8.5-keel))<.23)color=[177,88,70]
     }else if(stock==='news'){
      if(u%1.66<.61&&v%4.5>.87&&tail>1.3)light*=.8
      if(v>1.1&&v<4.2&&u>L*.32&&u<L*.45)light*=.69
     }else if(tail<1.12&&tail>.2&&v>.7&&(v+u*.24)%1.68<1.23){
      color=floor((v+u*.24)/1.68)%2?[42,97,83]:[191,74,40]
     }
    }
    const i=j*4
    const shadow=clamp(1-light)
    rgb[i]=(color?color[0]:red)*light*(night?.78:1)
    rgb[i+1]=(color?color[1]:green)*light*(night?.81:1)-(night?0:shadow*37)
    rgb[i+2]=(color?color[2]:blue)*light*(night?.96:1)+(night?14:-shadow*35)
    // Paper wicks water along the spine first. The keel, below
    // the waterline, disappears while the wing tips still float.
    const damp=wet*clamp(1.24-v*1.7/span)
    rgb[i]*=1-.39*damp;rgb[i+1]*=1-.22*damp
    rgb[i+2]+=damp*(night?5:14)
    rgb[i+3]=255*(id===1?1-wet*.94:1-.12*damp)
   }
  }
  function strip(a,b,d,e,id,shade){
   tri(a,b,d,id,shade);tri(d,e,a,id,shade)
  }
  // A real cut edge catches light even when the sheet is exactly
  // edge-on. Only bridge sub-pixel gaps outside the visible surfaces.
  function rim(a,b,id){
   const dx=b[0]-a[0],dy=b[1]-a[1],steps=max(1,ceil(max(abs(dx),abs(dy))))
   for(let i=0;i<=steps;i++){
    const x=floor(a[0]+dx*i/steps),y=floor(a[1]+dy*i/steps)
    if(x<1||y<1||x>=w-1||y>=h-1)continue
    const j=y*w+x
    if(face[j])continue
    face[j]=id
    const k=j*4,light=id===1?.59:night?.81:.95
    rgb[k]=red*light;rgb[k+1]=green*light;rgb[k+2]=blue*light
    rgb[k+3]=255
   }
  }
  // Accent the folded grip by a pixel so that even high banks show a rim.
  const depthKeel=chart?keel:(keel+1)*(1-wet)
  const grip=project(L*.97,0,-depthKeel),tuck=project(L*.32,0,-depthKeel*.65)
  // v on this vertical panel measures descent from the centre seam.
  if(rear){grip[4]=1;tuck[4]=.65}
  strip(project(0,0,0),project(L,0,0),grip,tuck,1,.55)
  if(rear)rim(project(L,0,0),grip,1)
  for(const side of [-1,1]){
   const id=side<0?2:3
   const profile=side<0?shape.outline.left:shape.outline.right
   const light=chart?.91+side*.05:(rear?.85:.78)+.1*cr+.11*side*cr+.09*sr*ca
   const tab=(elev+bank*side)*.91
   let last,corner,width=0
   for(const [q,u] of profile){
    const out=abs(q),v=side*out*spread
    const z=di*out+clamp((u/L-.84)/.16)*tab*min(1,out/2)
    const tip=project(u,v,z),root=project(u,0,0)
    const fin=project(u,v+side*.16*fins,z+fins*clamp((out/span-.25)*5))
    if(tips&&out>=width){corner=fin;width=out}
    if(last){
     strip(last.root,last.tip,tip,root,id,light)
     if(fins>.01)strip(last.tip,last.fin,fin,tip,id+2,light*.78)
     if(rear)rim(last.tip,tip,id)
    }
    last={root,tip,fin}
   }
   if(tips)tips.push([corner[0]-w/2,corner[1]-h/2])
   if(rear)rim(last.root,last.tip,id)
  }
  // One-pixel silhouette; the sun edge falls along the top of a fold.
  for(let j=w+1;j<w*(h-1)-1;j++){
   const i=j*4,id=face[j]
   if(!id){
    if(!(face[j-1]||face[j+1]||face[j-w]||face[j+w]))continue
    rgb[i]=R;rgb[i+1]=G;rgb[i+2]=B;rgb[i+3]=240
   }else if(face[j-w]!==id){
    if(!face[j-w]||id===1||face[j-w]===1){
     rgb[i]+=45;rgb[i+1]+=44;rgb[i+2]+=42
    }else{rgb[i]*=.65;rgb[i+1]*=.58;rgb[i+2]*=.62}
   }
  }
  ctx.putImageData(img,0,0)
  return c
 }
 // Same side projection as render(), at the fold between thumb and
 // forefinger. Different keels and wrist angles change this contact.
 function pinch(p,pitch,roll){
  const {length,keel}=window.Airframe.profile(p)
  const k=(1.25+17/length)/SceneRaster.scale
  const x=-length*.105,y=-(keel+1)*.64*cos(roll),z=-(keel+1)*.64*sin(roll)
  return {x:k*(x*cos(pitch)-y*sin(pitch)+.17*z),y:k*(.47*z-x*sin(pitch)-y*cos(pitch))}
 }
 // A brief pair of highlights in the air coming off the folded tips.
 // Project the tips with the wing itself, including its bank and flex.
 // Their length follows the actual surge and never crosses the release.
 function wake(g,x,y,tips,f,night,rear){
  const k=f.kick*f.drive.load
  const length=min(f.x*68,k*(rear?95:126))
  if(length<6)return
  const a=Math.atan2(f.v,f.u)
  g.save();g.scale(.75,.75)
  g.fillStyle=night?'#b8d9ff':rear?'#efffff':'#ffefca'
  for(let i=0;i<2;i++){
   const [tx,ty]=tips[i],side=i?1:-1
   const size=length*(i?1:.84)
   const dx=rear?side*.52: -cos(a)
   const dy=rear?1:sin(a)
   for(let j=2;j<size;j++){
    const u=j/size
    const curl=side*u*u*(rear?14:4)
    const sx=round(x*4/3+tx+j*dx+(rear?curl:0))
    const sy=round(y*4/3+ty+j*dy+(rear?0:curl))
    g.globalAlpha=k*(1-u)*.82
    const width=u<.38&&k>.6?2:1
    g.fillRect(sx,sy,rear?width:1,rear?1:width)
   }
  }
  g.restore()
 }
 function paper(g,p,x,y,pitch,roll,night,zoom=1,yaw=0,flex=0,f=null){
  const tips=f?.drive?[]:null
  const img=render(p,pitch,roll,night,zoom,yaw,false,null,0,flex,tips)
  if(tips)wake(g,x,y,tips,f,night,false)
  SceneRaster.stamp(g,img,x,y,img.width/2,img.height/2)
 }
 function chase(g,p,x,y,pitch,roll,night,span,yaw=0,down=.25,wet=0,flex=0,f=null){
  // Keep the nose on the centreline until wind or steering changes its heading.
  const tips=f?.drive?[]:null
  const img=render(p,pitch,roll,night,span,yaw,false,down,wet,flex,tips)
  if(tips)wake(g,x,y,tips,f,night,true)
  SceneRaster.stamp(g,img,x,y,img.width/2,img.height/2)
 }
 function rail(g,p,x,y,night){
  const key=[p.id,p.stock,p.design,p.trim,p.flap,p.dihedral,night].join('/')
  if(backing?.key!==key||backing.p!==p){
   const img=render(p,.055,0,night,1,0)
   const c=document.createElement('canvas')
   c.width=img.width;c.height=img.height
   const ctx=c.getContext('2d')
   const {keel,length}=window.Airframe.profile(p)
   const h=round(img.height/2+(keel+1+length*.025)*(1.25+17/length))
   SceneRaster.pens(ctx).oval(c.width/2,h+2,23,3,'#2a101d98')
   ctx.drawImage(img,0,0)
   backing={key,p,c,h}
  }
  SceneRaster.stamp(g,backing.c,x,y,backing.c.width/2,backing.h)
 }
 function plan(g,p){
  g.clearRect(0,0,252,92)
  g.drawImage(render(p,0,0,false,1,0,true),0,0)
  const {line}=SceneRaster.pens(g)
  const {fins,keel}=window.Airframe.profile(p)
  const up=round(28*sin((5+15*(p.dihedral||0))*deg))
  for(const side of [-1,1]){
   const x=126+side*42,y=80-up
   line(126,80,x,y,'#552c23',3);line(126,80,x,y,'#fff4d6')
   if(fins>.1)line(x,y,x,y-round(fins*2.4),'#552c23',2)
   // Show the actual two tab deflections, including cancellation when
   // the bank and elevator bends work against one another.
   const tab=(p.flap||0)+side*(p.trim||0),sign=Math.sign(tab)
   if(abs(tab)<.05)continue
   const ink=sign>0?'#28584e':'#9d4024',tx=126+side*110,ty=52-round(tab*8+4*sign)
   line(tx,52,tx,ty,ink,2)
   for(const d of [-1,1])line(tx,ty,tx+4*d,ty+4*sign,ink,2)
  }
  line(126,81,126,82+round(keel*2),'#552c23',2)
 }
 return {paper,plan,rail,chase,pinch}
})()
