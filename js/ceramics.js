/* Fern Falls wheel. Contours are stored as radii in clay coordinates.
   Each painted point is a longitude and height on the pot, so a drawing
   travels with the wheel, survives re-shaping and wraps round the back. */
window.Ceramics=(()=>{
 'use strict'
 const {sin,cos,sqrt,asin,abs,hypot,PI,floor,ceil,round,min,max,exp}=Math
 const tau=PI*2,limit=(n,l=0,h=1)=>max(l,min(n,h)),mod=(n,w)=>n-floor(n/w)*w
 const assets=['claywheel','clayshelf','claykiln']
 const colors=['#5faaa0','#d45b31','#365b92','#ede0c0','#534744','#a74360']
 const pigments=['#191d2c','#ffefbd','#ebaf48','#99412e']
 const glazes=['Celadon','Persimmon','Indigo','Snow','Ash','Plum']
 const kilns=['Low fire','High fire','Smoke']
 const inks=['Ink','Chalk','Ochre','Iron']
 const selected=s=>{const p=s.discover?.pottery;return p?.cups?.[p.pick]||null}
 // Brews at the hideaway always use the cup from the shelf. Back
 // home, putting the handmade cup away restores the white coffee mug.
 const held=s=>s.discover?.serving||s.discover?.keeps?.coffeeCup!==false?selected(s):null
 const name=c=>glazes[c.glaze]+' · '+kilns[c.fire]
 // The old cup rack remains exclusively drinkware. A second plank keeps
 // household pieces. A fitted piece always points at a shelf slot, never a
 // second copy of its strokes. Replacing that slot removes the old fitting.
 const patterns={
  mug:{title:'Mug',use:'Tea and coffee',form:[91,92,93,94,95,95,94,93,91,87,81,72],height:165,glaze:0},
  planter:{title:'Planter',use:'Plant a cutting',form:[131,132,127,121,116,112,108,104,100,95,91,86],height:144,glaze:1},
  vase:{title:'Vase',use:'Meadow flowers',form:[58,52,53,61,76,94,109,117,117,110,95,78],height:211,glaze:2},
  dog:{title:'Water bowl',use:'Water for the pup',form:[128,131,133,135,137,139,141,143,145,145,144,140],height:70,glaze:4},
  fruit:{title:'Fruit bowl',use:'Fruit at home',form:[151,150,147,143,138,133,126,118,109,98,85,72],height:92,glaze:5},
  dripper:{title:'Dripper',use:'Pour-over coffee',form:[148,140,132,124,116,108,98,88,76,64,54,46],height:137,glaze:3}
 }
 const kinds=Object.keys(patterns)
 const title=c=>c.kind?patterns[c.kind].title:'Cup'
 const drink=c=>!!c&&(!c.kind||c.kind==='mug')
 const hasDrain=c=>c.kind==='dripper'||c.kind==='planter'
 function fitted(s,kind){
  if(kind==='mug')return s.discover?.keeps?.coffeeCup===false?null:selected(s)
  const p=s.discover?.pottery,c=p?.home?.[p.using?.[kind]]
  return c?.kind===kind?c:null
 }
 function seat(p,i,c){
  if(drink(c)){
   p.cups[i]=c;p.pick=i
  }else{
   const old=p.home[i]
   if(old&&p.using[old.kind]===i)delete p.using[old.kind]
   p.home[i]=c;p.using[c.kind]=i
  }
 }
 function blank(kind){
  const model=patterns[kind]
  return {kind,glaze:model.glaze,fire:1,lip:kind==='planter'?1:0,foot:kind==='dog'?2:0,
   seed:1+floor(Math.random()*99999),angle:0,form:[...model.form],marks:[]}
 }
 const average=a=>a.reduce((x,y)=>x+y)/a.length
 function fit(c){
  const a=c.form,r=a[0],base=a.at(-1)
  switch(c.kind){
   case 'dog':
    if(base<r*.78||base<106)return 'The bowl tips forward. Widen the base.'
    if(r<108)return 'Open the lip a little wider for his muzzle.'
    break
   case 'fruit':
    if(r<124||r<max(...a)-6)return 'Flare the rim so your hand can reach the fruit.'
    if(base<r*.35)return 'Widen the foot to support the fruit.'
    break
   case 'vase':
    if(min(...a)<36)return 'The stems need more room. Open the neck.'
    if(base<max(...a)*.45)return 'Widen the foot to balance a tall bouquet.'
    break
   case 'planter':
    if(r<104||r<max(...a)-10)return 'Open out the lip so a root ball can slip free.'
    break
   case 'dripper':
    if(r-base<67||r<115)return 'Flare the cone to hold a paper filter.'
    if(a.some((v,i)=>i&&v>a[i-1]+2))return 'Smooth out the bulge so the paper sits flush.'
    break
  }
  return ''
 }
 const square=(a)=>a*a
 const C=186,B=374,W=C*2,H=B+4,U=768,V=208
 function tile(w,h,read=false){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:read})
  g.imageSmoothingEnabled=false
  return g
 }
 function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function oval(g,x,y,r,h,color,width=0){
  g.beginPath();g.ellipse(x,y,r,h,0,0,tau)
  if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function gradient(g,y,h,...cs){
  const k=g.createLinearGradient(0,y,0,y+h)
  cs.forEach((c,i)=>k.addColorStop(i/(cs.length-1),c))
  return k
 }
 function glow(g,x,y,r,c){
  const k=g.createRadialGradient(x,y,1,x,y,r)
  k.addColorStop(0,c);k.addColorStop(1,c.slice(0,7)+'00')
  rect(g,x-r,y-r,r*2,r*2,k)
 }
 function seedRand(n){
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 }
 function label(g,v,x,y,size,ink){
  g.textAlign='center';g.font='bold '+size+'px Cedar,monospace';g.fillStyle=ink;g.fillText(v,x,y)
 }
 function shadow(g,x,y,w,d=.21){
  g.save();g.translate(x,y);g.scale(1,d)
  const k=g.createRadialGradient(0,0,w*.34,0,0,w)
  k.addColorStop(0,'#21101ae0');k.addColorStop(.71,'#200f136e');k.addColorStop(1,'#18061700')
  rect(g,-w,-w,2*w,2*w,k);g.restore()
 }
 // The usable wall area stays approximately constant as the wall is pulled.
 // A cubic profile keeps a finger stroke continuous across adjacent rings.
 function dimensions(c,angle){
  const a=c.form,R=a[0],r=a[a.length-1],foot=[12,20,7][c.foot],width=max(...a)+5
  const model=patterns[c.kind]
  const h=model?round(limit(model.height*average(model.form)/average(a),model.height*.75,min(228,model.height*1.32)))
    :limit(165*102/average(a),116,209)
  // Keep a tall, flared rim inside the raster even in a steep overhead view.
  angle=min(angle,(B-h-foot-5)/(r+R))
  const base=B-r*angle-foot
  const top=base-h
  const rim=top-R*angle
  return {a,R,r,foot,h,base,top,rim,width,angle}
 }
 function radius(a,t){
  const n=a.length-1,f=t*n,i=min(floor(f),n-1),v=f-i,p=a[i],q=a[i+1]
  const d=(q-a[max(0,i-1)])*.5,e=(a[min(n,i+2)]-p)*.5
  return p+v*(d+v*(3*(q-p)-2*d-e+v*(2*(p-q)+d+e)))
 }
 // A small cylindrical texture atlas. Grain, pooled glaze, kiln freckles
 // and brushed slip all rotate together. Only the highlights face the light.
 function enamel(c,wet){
  const level=c.fire
  const g=tile(U,V,true),rand=seedRand(c.seed*5173)
  rect(g,0,0,U,V,wet?'#c18361':colors[c.glaze])
  const z=wet?'#4d1c1c06':level===0?'#ffe5af33':level===1?'#0f212318':'#37232155'
  rect(g,0,0,U,V,z)
  for(let j=0;j<V;j++){
   const p=sin(j*.8+1.9*sin(j*.1))*.55+rand()*.94
   g.globalAlpha=(wet?.096:.034)*abs(p)
   rect(g,0,j,U,1,p<.3?'#2a1c16':'#ffe29d')
  }
  g.globalAlpha=1
  for(let j=0;j<(wet?65:270);j++){
   const x=rand()*U,y=rand()*V
   const r=5+24*rand()
   const col=wet?'#69231109':j%3?(level===2?'#140c223d':'#23163314'):(level===0?'#ffebbc19':'#fda7451c')
   for(const x0 of [x,x+(x<U/2?U:-U)])if(x0>=-r&&x0<U+r)glow(g,x0,y,r,col)
  }
  if(!wet){
   // Angular crazing develops as the high fired glaze cools.
   if(level!==0){
    const cols=level===1?48:34,step=U/cols
    const rows=ceil(V/step)+4
    const centers=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>[
     (i+.04+.92*rand())*step,(j-1.96+.92*rand())*step
    ]))
    // Voronoi cells meet cleanly on the seam of the spinning glaze.
    for(let j=1;j<rows-1;j++)for(let i=-1;i<=cols;i++){
     const [cx,y]=centers[j][mod(i,cols)],x=cx+U*floor(i/cols)
     let poly=[[x-step,y-step],[x+step,y-step],[x+step,y+step],[x-step,y+step]]
     for(let v=max(0,j-2);v<=min(rows-1,j+2);v++)for(let u=i-2;u<=i+2;u++){
      if(v===j&&u===i)continue
      const neighbor=centers[v][mod(u,cols)],dx=neighbor[0]+U*floor(u/cols)-x,dy=neighbor[1]-y
      const k=x*dx+y*dy+(dx*dx+dy*dy)*.5
      const inside=[]
      let a=poly.at(-1),pa=a[0]*dx+a[1]*dy-k
      for(const b of poly){
       const pb=b[0]*dx+b[1]*dy-k
       if((pa>0)!==(pb>0)){
        const f=pa/(pa-pb)
        inside.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])])
       }
       if(pb<=0)inside.push(b)
       a=b;pa=pb
      }
      poly=inside
     }
     g.beginPath();g.moveTo(...poly[0])
     for(let k=1;k<poly.length;k++)g.lineTo(...poly[k])
     g.closePath();g.lineWidth=.82
     g.strokeStyle=level===1?'#39131963':'#2b10165a';g.stroke()
     g.fillStyle=rand()<.4?'#ffd99811':'#2c081206';g.fill()
    }
   }
   if(level===2){
    for(let i=0;i<240;i++){
     const x=rand()*U,y=rand()*V*.66+V*(.17+.18*sin(tau*3*x/U))
     const r=6+rand()*18
     glow(g,x,y,r,'#17173753')
     if(x<r||x>U-r)glow(g,x+(x<r?U:-U),y,r,'#17173753')
    }
   }
   // An iron-rich glaze breaks gold at the high points and runs in the heat.
   const deep=level===1
   for(let i=0;i<U;i++){
    const q=.6*sin(i*.14)+.4*sin(i*.71)+.75*sin(i*.081)
    const length=6+(deep?6:2)*square(1+q*.67)+rand()*3
    rect(g,i,0,1,length,'#ffc45439')
    rect(g,i,0,1,2+rand()*2,'#e38f35b0')
    rect(g,i,V-length*.55,1,length,'#1f0e2344')
   }
   for(let i=0;i<240;i++){
    const x=rand()*U,y=rand()*V
    oval(g,x,y,rand()*1.7+.42,rand()+.6,'#180e2587')
    rect(g,x,y+1,1,1,'#ffcc687a')
   }
  }
  const frame=g.getImageData(0,0,U,V),d=frame.data
  for(let i=0;i<d.length;i+=4){
   const a=round((rand()+rand()-1)*(wet?14:15))
   d[i]+=a;d[i+1]+=a;d[i+2]+=a
  }
  g.putImageData(frame,0,0)
  return g.canvas
 }
 function trace(g,m){
  const a=m.d
  if(!a.length)return
  g.fillStyle=g.strokeStyle=pigments[m.ink]
  g.lineCap='round';g.lineJoin='round';g.lineWidth=m.w
  for(const offset of [-U,0,U]){
   if(a.length===2){oval(g,a[0]+offset,a[1],m.w*.5,m.w*.5,pigments[m.ink]);continue}
   g.beginPath()
   g.moveTo(a[0]+offset,a[1])
   let wrap=0
   for(let j=2;j<a.length;j+=2){
    const jump=a[j]-a[j-2]
    if(abs(jump)>U*.5)wrap+=jump<0?U:-U
    g.lineTo(a[j]+offset+wrap,a[j+1])
   }
   g.stroke()
  }
 }
 // Each horizontal clay ring projects to an ellipse. On a screen row the
 // solid always extends from the axis out, even when a vertical column
 // passes through several separate lobes with open air between them.
 // Sweep from the lip down, keeping only the first hit on each camera ray.
 function geometry(c,aspect,wet){
  const box=dimensions(c,aspect)
  const {a,R,top,h,angle}=box
  const uv=new Int32Array(W*H).fill(-1),light=new Float32Array(W*H),glint=new Float32Array(W*H)
  const rough=wet?.76:c.fire===1?1:c.fire===0?.54:.69
  const reach=new Int16Array(H).fill(-1),dy=h/(V-1),dz=dy/angle
  let lo=W*H,hi=0,prior=R,priorSlope=0
  function shade(i,u,dx,z,norm,n,t){
   const diffuse=limit((-.61*dx+.68*z)*norm+n*.41)
   const rim=limit((dx-.71)*4)
   const spec=1/(1+square((dx+.421)*17)+square((n-.22)*3.1))
   uv[i]=u
   light[i]=.39+.81*diffuse+.16*rim+.13*(1-t)+n*.11-.23*t*t
   glint[i]=(spec*165+1/(1+square((dx+.53)*8))*24+rim*72)*rough
  }
  for(let v=0;v<V;v++){
   const t=v/(V-1),r=radius(a,t),y=top+h*t
   const slope=(radius(a,min(t+.012,1))-radius(a,max(0,t-.012)))/(.024*h)
   const dr=r-prior,q=dz*dz-dr*dr
   const first=max(0,ceil(min(y-angle*r,y-dy-angle*prior)))
   const last=min(H-1,floor(max(y+angle*r,y-dy+angle*prior)))
   for(let row=first;row<=last;row++){
    // Along the short taper back to the previous ring, the squared
    // half-width is (r-s*dr)^2 - (z+s*dz)^2. Include its turning point
    // so a curved silhouette and a straight wall both stay continuous.
    const z=(row-y)/angle,span=r*r-z*z,b=r*dr+z*dz
    const width2=span+(v&&b<0&&b+q>0?b*b/q:0)
    const start=reach[row]+1
    if(width2+1e-7<start*start)continue
    const edge=reach[row]=floor(sqrt(width2+1e-7)),center=row*W+C
    lo=min(lo,center-edge);hi=max(hi,center+edge)
    for(let x=start;x<=edge;x++){
     // Solve for the visible intersection. The signed depth also
     // exposes the back of a shoulder where it flares past the waist.
     const gap=span-x*x,root=sqrt(max(0,b*b+q*gap))
     const s=v?limit(b>0?gap/(b+root):q>0?(root-b)/q:0):0
     const distance=r-dr*s,depth=z+dz*s
     const tilt=slope+(priorSlope-slope)*s,norm=1/sqrt(1+tilt*tilt),n=norm*tilt
     const dx=x/distance,nz=depth/distance,height=(v-s)/(V-1)
     const offset=round(Math.atan2(x,depth)*U/tau),band=round(v-s)*U
     shade(center+x,band+(U/2+offset)%U,dx,nz,norm,n,height)
     if(x)shade(center-x,band+U/2-offset,-dx,nz,norm,n,height)
    }
   }
   prior=r;priorSlope=slope
  }
  return {uv,light,glint,lo,hi,box}
 }
 function surface(){
  const out=tile(W,H),layer=tile(U,V,true)
  const frame=out.createImageData(W,H)
  let baseTex,shapeKey='',map,matKey='',mat,rev=-1,tex
  function bake(c,angle,wet,turn,dirty){
   const formKey=c.kind+'-'+c.form.join(',')+'-'+angle+'-'+c.foot+'-'+wet+'-'+c.fire
   if(formKey!==shapeKey){shapeKey=formKey;map=geometry(c,angle,wet)}
   const key=[c.seed,c.glaze,c.fire,wet].join('.')
   if(key!==matKey){matKey=key;mat=enamel(c,wet);baseTex=mat.getContext('2d').getImageData(0,0,U,V).data;rev=-1}
   if(rev!==c.marks.length||dirty){
    layer.drawImage(mat,0,0)
    if(!wet)for(const mark of c.marks)trace(layer,mark)
    tex=layer.getImageData(0,0,U,V).data;rev=c.marks.length
   }
   const {uv,light,glint,lo,hi,box}=map
   const d=frame.data,du=mod(round(turn*U/tau),U)
   d.fill(0)
   for(let i=lo;i<=hi;i++){
    const q=uv[i];if(q===-1)continue
    const p=(q-du+(q%U<du?U:0))*4,k=i*4
    const l=light[i],b=glint[i]
    const warmth=limit((abs(i%W-C)/box.width-.85)*7)
    d[k]=tex[p]*l+b+10+65*warmth;d[k+1]=tex[p+1]*l+b*.91+16*warmth;d[k+2]=tex[p+2]*l+b*.7+(1-l)*12
    if(b>89&&((p>>2)&3)>0){d[k]+=11;d[k+1]+=10;d[k+2]+=8}
    d[k+3]=255
    if(uv[i-1]===-1||uv[i+1]===-1||uv[i+W]===-1){d[k]=54;d[k+1]=28;d[k+2]=30}
   }
   const g=out,{angle:ratio,r,base,top,foot,R}=box
   const tone=wet?'#bb7551':colors[c.glaze]
   const baseR=r*[.84,.73,.94][c.foot]
   // The trimmed foot sits behind the belly, with a dark contact ring,
   // raw throwing clay, and a narrow groove cut by the trimming tool.
   for(let x=ceil(-baseR);x<=baseR;x++){
    const dx=x/baseR
    const q=round(B-baseR*ratio*(1-sqrt(max(0,1-dx*dx))))
    const lit=.53-max(-.5,dx)*.21+.23/(1+square((dx+.51)*5))
    for(let y=q;y>=floor(base-4);y--){
     const k=(y*W+C+x)*4
     if(d[k+3])break
     const depth=q-y
     const n=depth<2||abs(x)>baseR-1?.13:
      depth===3||depth===7?.94:depth===6?.29:.67
     const l=n*lit*(depth<foot-2?1:.48)+.08*sin(y*72.37+x*14.12)
     d[k]=244*l+21;d[k+1]=122*l+10;d[k+2]=67*l+18;d[k+3]=255
    }
   }
   // Continue the glaze down the opposing wall. The inside stays clean
   // when the outer body is brushed, but shares the same kiln freckles.
   const lip=[7,11,5][c.lip],rr=R-lip
   for(let x=-rr;x<=rr;x++){
    const dx=x/rr,z=sqrt(max(0,1-dx*dx))
    const rise=rr*ratio*z
    const u=mod(round(-asin(dx)*U/tau)-du,U)
    for(let y=ceil(top-rise);y<=top+rise;y++){
     const depth=limit((y-top+rise)/(2*rr*ratio))
     const p=(floor(depth*130)*U+u)*4,k=(y*W+C+x)*4
     const l=(.24+.56*limit(.65+dx))*(.82-.51*depth)
     const hot=(1-depth)*limit(.85+dx)*.91
     d[k]=baseTex[p]*l+26+hot*40;d[k+1]=baseTex[p+1]*l+hot*16;d[k+2]=baseTex[p+2]*l+8;d[k+3]=255
    }
   }
   out.putImageData(frame,0,0)
   function band(rho,color,line=1){
    oval(g,C,top,rho,rho*ratio,color,line)
   }
   band(R+1,'#3d1924',2)
   for(let r=rr;r<=R;r++)band(r,r===rr?'#652318':r<rr+2?'#ef9749':r===R?'#84361c':tone,1.65)
   band(rr+1,'#ffe69e',1.7)
   band(R-1,'#ffce73',1.25)
   if(c.lip===1){
    g.beginPath();g.ellipse(C,top+3,R+1,R*ratio,0,0,PI)
    g.lineWidth=1.6;g.strokeStyle='#924a24';g.stroke()
   }
   const rand=seedRand(c.seed)
   for(let i=0;i<220;i++){
    const a=rand()*tau+turn,rho=rr+rand()*lip
    rect(g,round(C+rho*sin(a)),round(top+rho*cos(a)*ratio),2,1,i%2?'#521a1280':'#ffefb394')
   }
   g.save();g.lineWidth=3.1;g.strokeStyle='#fff9de'
   for(const p of [-.61,2.02,2.41,-2.28,-1.45]){
    g.beginPath();g.ellipse(C,top,R-2,R*ratio,0,p,p+.36);g.stroke()
   }
   g.restore()
   return {image:g.canvas,box,uv,du,rr,mat}
  }
  return bake
 }
 function tea(g,b,fill){
  if(!fill)return
  const col=typeof fill==='string'?fill:fill.color
  const level=limit(fill.level??1)
  if(!col||!level)return
  const {rr,box:{top,angle}}=b,r=rr-1,e=r*angle,y=top+e*(1.78*(1-level)+.1)
  g.save()
  g.beginPath();g.ellipse(C,top,r,e,0,0,tau);g.clip()
  oval(g,C,y,r,e,col)
  oval(g,C,y,r,e,gradient(g,y-e,e*2,'#280d166b','#31141003','#ffd05153'))
  oval(g,C,y,r-.7,e-.7,'#f8ebafa0',1.65)
  g.beginPath();g.ellipse(C,y,r*.89,e*.82,0,.22,1.22);g.lineWidth=1.85;g.strokeStyle='#fff4b9b3';g.stroke()
  g.restore()
 }
 // Throwing and additions share one coordinate system. Project the bail
 // along a meridian; when the wheel turns, it passes behind the far wall.
 function finishParts(g,c,{box,mat},turn,wet){
  const {R,r,base,angle,a,h,top,width}=box
  const color=wet?'#bc7351':colors[c.glaze]
  const shade=(n)=>{
   if(!wet&&c.fire===2)n*=.77
   const v=parseInt(color.slice(1),16)
   const mix=(k,t)=>round(limit(((v>>k)&255)*n+t,0,255))
   return 'rgb('+mix(16,12)+','+mix(8,1)+','+mix(0,7)+')'
  }
  if(c.kind==='mug'&&c.grip){
   const {reach,bend}=c.grip
   const path=new Path2D()
   const x=v=>radius(a,v)-3
   const start=.16,end=.81
   const len=max(...a)+reach*1.34
   const curve=(r,v)=>[C+r*cos(turn),top+h*v-r*sin(turn)*angle]
   path.moveTo(...curve(x(start),start))
   path.bezierCurveTo(...curve(len,.015+bend),...curve(len,.71+bend),...curve(x(end),end))
   const glow=gradient(g,top,h,shade(.76),shade(1.12),shade(.93),shade(.56),shade(.31))
   g.save();g.lineCap='round';g.lineJoin='round'
   for(const [w,y,col] of [[22,1,'#3e1f25'],[19,1,shade(.48)],[16,-1,glow],[7,-4,'#ffebbb39'],[2,-8,'#ffe2a89a']]){
    g.save();g.translate(0,y);g.strokeStyle=col;g.lineWidth=w;g.stroke(path);g.restore()
   }
   // The pulled strip was dipped in the same glaze as the walls.
   if(!wet){
    g.lineWidth=15;g.strokeStyle=g.createPattern(mat,'repeat')
    g.globalAlpha=.41;g.stroke(path)
   }
   g.restore()
   return {width:max(width,(len*.75+width*.25)*abs(cos(turn))+13),depth:0}
  }
  if(!hasDrain(c))return {width,depth:0}
  const pot=c.kind==='planter',plate=pot?r+29:max(98,r+35)
  const depth=pot?19:11,mid=B+depth-plate*angle
  const front=plate*angle
  // The lip of the saucer runs in front of its matching pot.
  for(let k=0;k<depth;k++){
   const t=k/depth,rad=plate-(pot?11:2)*t
   oval(g,C,mid-k,rad,rad*angle,k===0?'#31151b':shade(.37+.31*(1-t)))
  }
  oval(g,C,mid-depth+1,plate,(plate)*angle,shade(.88))
  oval(g,C,mid-depth,plate,front,'#3a1a19',2)
  oval(g,C,mid-depth,plate-1,front-1,shade(1.36),2)
  oval(g,C,mid-depth,plate-4,front-3,shade(.52))
  oval(g,C,mid-depth+2,plate-8,front-5,shade(.74))
  if(!wet){
   g.save();g.globalAlpha=.33
   oval(g,C,mid-depth+2,plate-7,front-5,g.createPattern(mat,'repeat'))
   g.restore()
  }
  oval(g,C,mid-depth+2,r+4,r*angle,shade(.32))
  return {width:max(width,plate+2),depth,plate,mid}
 }
 function clayFloor(g,c,b,turn,wet){
  const {rr,box:{angle,top}}=b
  const cone=c.kind==='dripper'
  const r=rr-6
  g.save()
  g.beginPath();g.ellipse(C,top,rr-1,(rr-1)*angle,0,0,tau);g.clip()
  if(!cone){
   const floorR=min(r,c.form.at(-1)*.88),rise=floorR*angle
   // The darker recess makes the hole read as cut through the floor.
   oval(g,C,top,floorR,rise,gradient(g,top-rise,rise*2,'#28121a88','#692f2d4a','#f8bd8133'))
   oval(g,C,top,floorR,rise,'#ffcd8e45',1.5)
  }
  if(cone){
   // Spiral ribs keep a channel for air under the paper.
   g.save()
   g.lineWidth=2
   for(let i=0;i<18;i++){
    const a=turn+i*tau/18
    for(const [shift,ink] of [[0,'#0e0a1966'],[-.028,'#ffe7b644']]){
     g.strokeStyle=ink;g.beginPath()
     for(let step=0;step<=16;step++){
      const t=step/16,d=a+t*.65+shift,h=16+(r-16)*t
      g.lineTo(C+h*sin(d),top+h*angle*cos(d))
     }
     g.stroke()
    }
   }
   g.restore()
  }
  for(const hole of c.holes||[]){
   const [x,z]=hole,X=C+x*cos(turn)+z*sin(turn),Y=top+angle*(z*cos(turn)-x*sin(turn))
   const rho=cone?16:8
   oval(g,X,Y+2,rho+1,(rho+2)*angle,wet?'#e9a173':'#f8d581')
   oval(g,X,Y,rho+1,rho*angle,'#150d14')
   oval(g,X,Y+1,rho-2,(rho-3)*angle,'#421b16')
  }
  g.restore()
 }
 function assemble(g,c,b,turn,wet){
  const fore=c.grip&&sin(turn)<0
  if(fore)g.drawImage(b.image,0,0)
  const part=finishParts(g,c,b,turn,wet)
  if(!fore)g.drawImage(b.image,0,0)
  if(hasDrain(c))clayFloor(g,c,b,turn,wet)
  if(c.kind==='planter'){
   for(let i=0;i<5;i++){
    g.beginPath();g.ellipse(C,part.mid-13+i,part.plate-i,(part.plate-i)*b.box.angle,0,.09,PI-.09)
    g.strokeStyle=i===0?'#fcd694':i===4?'#40201d':wet?'#b16b40':colors[c.glaze];g.lineWidth=2;g.stroke()
   }
  }
  return part
 }
 function place(g,b,x,bottom,w,h,fill){
  const {rim,top,angle}=b.box
  const scale=min(w/(b.width*2),h/(B-rim+3+b.depth))
  const y=bottom-(B+b.depth)*scale
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.scale(scale,scale)
  g.drawImage(b.image,-C-b.pad,0);g.translate(-C,0)
  tea(g,b,fill)
  g.restore()
  const width=b.width*2*scale,footRadius=(b.plate||b.box.r)*scale
  return {x,y:y+top*scale,rx:b.rr*scale,ry:b.rr*angle*scale,
   footRadius,footY:bottom-b.depth*scale-footRadius*angle,
   left:x-width/2,right:x+width/2,width,height:bottom-y-rim*scale}
 }
 const finished=new WeakMap()
 function still(c,angle=.26){
  let cache=finished.get(c)
  if(!cache)finished.set(c,cache={})
  if(cache[angle])return cache[angle]
  const b=surface()(c,angle,false,c.angle)
  const spec={image:b.image,box:b.box,rr:b.rr,pad:0,depth:0,width:b.box.width}
  if(c.grip||hasDrain(c)){
   const pad=c.grip?92:0,l=tile(W+pad*2,H+24)
   l.translate(pad,0)
   const part=assemble(l,c,b,c.angle,false)
   Object.assign(spec,{image:l.canvas,pad,width:part.width,depth:part.depth,plate:part.plate})
  }
  if(Object.keys(cache).length>=4)delete cache[Object.keys(cache)[0]]
  return cache[angle]=spec
 }
 function home(g,s,kind,x,bottom,w,h,fill){
  const c=fitted(s,kind);if(!c)return false
  const angle=round(limit(fill?.angle??.26,.16,.63)*100)/100
  return place(g,still(c,angle),x,bottom,w,h,fill)
 }
 function draw(g,s,x,bottom,w,h,fill){
  const c=fill?.angle?selected(s):held(s);if(!c)return false
  place(g,still(c,limit(fill?.angle??.26,.16,.63)),x,bottom,w,h,fill)
  return true
 }
 function drawAt(g,s,index,x,bottom,w,h,fill){
  const c=s.discover?.pottery?.cups?.[index];if(!c)return false
  place(g,still(c,limit(fill?.angle??.26,.16,.63)),x,bottom,w,h,fill)
  return true
 }
 function open(s,api,entry='wheel'){
  api.show('Pottery wheel',host=>{
   if(assets.every(id=>api.art(id)))return studio(host,s,api,entry)
   let closed=false,table
   host.innerHTML='<p class="clay-wait">Opening the workshop…</p>'
   Promise.all(assets.map(Scene.load)).then(images=>{
    if(closed)return
    if(!images.every(Boolean)){host.firstChild.textContent='The workbench didn’t load. Try again in a moment.';return}
    table=studio(host,s,api,entry)
   })
   return {key(e){return table?.key(e)},destroy(){closed=true;table?.destroy()}}
  })
 }
 function studio(host,s,api,entry){
  const state=s.discover.pottery??={pick:-1,cups:[]}
  state.home??=[]
  state.using??={}
  const sample=entry==='kiln'&&!state.work
  let cup=state.work||blank('mug'),page=entry==='shelf'?'shelf':entry==='kiln'?'kiln':state.phase||(state.work?'shape':'forms')
  let showTest=sample,saved=false,returnFromForms=null
  let homeShelf=state.lastShelf==='home',template=0
  const patternsOnShelf=kinds.map((k,i)=>{
   const c=blank(k)
   c.seed=97+i*563
   if(k==='mug')c.grip={reach:54,bend:0}
   if(hasDrain(c))c.holes=[[0,0]]
   return c
  })
  const rack=()=>homeShelf?state.home:state.cups
  const initialSlot=()=>homeShelf?limit(state.lastHome||0,0,max(0,state.home.length-1)):max(0,state.pick)
  const canvasBox='<canvas width="1280" height="720" tabindex="0" aria-label="Potter’s wheel"></canvas>'
  host.innerHTML='<section class="clay-bench">'+canvasBox+'<div class="clay-link"></div><div class="clay-swatches"></div><footer><p role="status"></p><div class="clay-tools"></div></footer></section>'
  const $=q=>host.querySelector(q),root=$('.clay-bench'),canvas=$('canvas'),g=canvas.getContext('2d')
  const tray=$('.clay-tools'),swatches=$('.clay-swatches'),link=$('.clay-link'),caption=$('p')
  const painter=surface(),undo=[],plates={}
  const art=id=>plates[id]??=SceneRaster.prepare(api.art(id),1280,720)
  const calm=!!api.reduced,refined=s.saunaArt==='refined'
  const fx=(name,gain=.65)=>api.fx(name,gain)
  let raf=0,stopped=false,last=-1,t=0,u=0,twirl=page==='shape'&&!calm?1:0
  let cursor=false,ring=5,pen={x:480,y:231},drawing=false,drag=null,pigment=0,fine=false
  let hint='',hide=0,dirty=true,redraw=true,range,b,menuWidth=0,menuHeight=0
  let firing=0,highlight=initialSlot(),overwrite=-1,stage=0,phase=0,rub=-1
  const onShelf=()=>page==='shelf'||page==='replace'||page==='forms'
  const wet=()=>page==='shape'||page==='trim'
  const snapshot=()=>JSON.parse(JSON.stringify(cup))
  const currentSlot=()=>rack()[highlight]
  function store(){
   if(!saved&&!showTest&&page!=='shelf'&&page!=='forms'){
    state.work=cup
    state.phase=page==='firing'||page==='replace'?'kiln':page
   }
   api.save()
  }
  function remember(){if(undo.length>=36)undo.shift();undo.push(snapshot())}
  function back(){
   const previous=undo.pop()
   if(!previous)return say('No more changes to undo.')
   cup=previous;dirty=redraw=true;fx('cloth');store();tools()
  }
  function prompt(){
   if(t<hide)return hint
   if(page==='forms')return 'Choose a form to throw on the wheel.'
   if(page==='shape'&&drag?.kind==='wall')return drag.band<2?'Lift to narrow the walls. Press down to widen.':'Pulling the wall by hand.'
   if(page==='shape')return cursor?'Up or down picks a row. Left and right shape it.':({
    planter:'Shape the wall. Leave an open lip for roots.',
    dog:'Pull out the foot for a steady bowl.',
    vase:'Pinch a neck for stems. Leave weight at the foot.',
    fruit:'Draw out a generous rim to reach the fruit.',
    dripper:'Draw an even taper from rim to foot.',
   })[cup.kind]||'Drag the sides in or out. Lift the rim to pull it tall.'
   if(page==='trim'){
    if(cup.kind==='mug')return cup.grip?'Pull the handle to adjust its curve.':'Pull from the right wall to make a handle.'
    if(cup.kind==='planter')return cup.holes?.length?'A matching saucer will catch the drips.':'Tap inside the pot to pierce a drainage hole.'
    return cup.holes?.length?'The ribs leave air behind the paper.':'Pierce the centre of the cone for the coffee.'
   }
   if(page==='paint'&&twirl&&!calm)return 'Hold the brush still for a band. Tap the wheel to stop.'
   if(page==='paint')return cursor?'Use arrows to move the brush. Hold Space to paint.':glazes[cup.glaze]+' · Paint on the clay. Drag the wheel to turn it or tap to spin.'
   if(page==='kiln')return showTest?'Test piece · Try each firing. Choose Brush to keep it.':[
    'Low fire leaves a soft, satin finish.',
    'High fire brings out a web of fine cracks.',
    'Smoke darkens the clay under the glaze.'
   ][cup.fire]
   if(page==='firing')return phase<.2?'Warming the stone…':phase<.57?'The glaze is melting.':phase<.81?'Cooling…':''
   if(page==='done')return title(cup)+' · Turn to choose the front.'
   if(page==='replace')return overwrite<0?'Shelf full. Select a piece to replace.':'Replace the '+glazes[rack()[overwrite].glaze]+' '+title(rack()[overwrite]).toLowerCase()+'?'
   if(!rack().length)return homeShelf?'Planters, bowls, vases and drippers go here.':'A shelf for mugs and teacups.'
   const c=currentSlot()
   if(!c)return 'Choose a piece.'
   return title(c)+' · '+name(c)+(fitted(s,c.kind||'mug')===c?' · In use':'')
  }
  function say(message,duration=2.3){hint=message;hide=t+duration;messageNow()}
  function messageNow(){const v=prompt();if(caption.textContent!==v)caption.textContent=v}
  function button(where,label,action,cls='',enabled=true){
   const b=document.createElement('button')
   b.type='button';b.textContent=label;b.className=cls;b.disabled=!enabled
   b.onclick=()=>{
    if(drag)return
    cursor=drawing=false
    action();messageNow()
    if(root.isConnected)canvas.focus({preventScroll:true})
   }
   where.append(b)
   return b
  }
  function chooseGlaze(id){
   if(!showTest&&id!==cup.glaze)remember()
   cup.glaze=id;redraw=true;fx('mug',.58)
   say(glazes[id]+' glaze',1.4);store();palette()
  }
  function palette(){
   swatches.replaceChildren()
   if(page!=='paint'&&!(page==='kiln'&&showTest))return
   colors.forEach((col,i)=>{
    const b=button(swatches,'',()=>chooseGlaze(i))
    b.title=glazes[i];b.setAttribute('aria-label',glazes[i]+' glaze')
    b.style.setProperty('--coat',col)
    b.setAttribute('aria-pressed',String(cup.glaze===i))
   })
  }
  function tools(){
   tray.replaceChildren();link.replaceChildren();palette()
   root.dataset.page=page
   const item=(text,f,style)=>button(tray,text,f,style)
   if(!['shelf','replace','done','firing'].includes(page))button(link,'Shelf',()=>go('shelf'))
   if(page==='forms'){
    if(returnFromForms)item('Back',()=>go('shape'))
   }else if(page==='shape'){
    button(link,title(cup)+' ▾',()=>{returnFromForms=cup;go('forms')})
    item('Undo',back);item('Smooth',smooth);item('Foot',foot);item('Rim',lip)
    item(cup.kind==='mug'?'Handle':hasDrain(cup)?'Pierce':'Glaze',advance,'fire')
   }else if(page==='trim'){
    item('Shape',()=>go('shape'))
    item('Undo',back)
    if(cup.kind==='mug')item(cup.grip?'Remove':'Handle',toggleGrip)
    else item('Centre',()=>pierce(0,0))
    item('Glaze',advance,'fire')
   }else if(page==='paint'){
    item('Shape',()=>go('shape'))
    item('Undo',back)
    const brush=item(inks[pigment],cycleInk,'pigment')
    brush.style.setProperty('--ink',pigments[pigment])
    item(fine?'Fine':'Bold',size)
    item('Kiln',()=>go('kiln'),'fire')
   }else if(page==='kiln'){
    item('Brush',()=>go('paint'))
    kilns.forEach((k,i)=>{const bt=item(k,()=>heat(i));bt.setAttribute('aria-pressed',String(cup.fire===i))})
    item(showTest?'Test':'Fire',start,'fire')
   }else if(page==='done'||page==='shelf'){
    const c=page==='done'?cup:currentSlot()
    if(page==='done')item('Shelf',()=>go('shelf'))
    else for(const [i,n] of ['Cups','Home'].entries()){
     const bt=button(link,n,()=>changeRack(!!i))
     bt.setAttribute('aria-pressed',String(!!i===homeShelf))
    }
    item(state.work?'Resume':'New piece',resume,c?'':'fire')
    if(c){
     if(page==='shelf')item('Turn',inspect)
     if(drink(c))item(s.room==='sauna'?'Brew tea':'Use cup',brew,'fire')
     else item(fitted(s,c.kind)===c?'Use at home':'Take home',brew,'fire')
    }
   }else if(page==='replace'){
    item('Cancel',()=>go('kiln'))
    if(overwrite>=0)item('Replace',()=>keep(overwrite),'fire')
   }
   canvas.setAttribute('aria-label',({
    forms:'Choose a form. 1 mug, 2 planter, 3 vase, 4 water bowl, 5 fruit bowl, 6 dripper. Arrows select, Enter begins.',
    shape:'Wet clay. Drag the sides or use arrow keys to shape. Z undoes, F trims the foot, R turns the rim, S smooths. N changes the form. Enter continues.',
    trim:cup.kind==='mug'?'Pull a handle with the arrow keys. Space adds or removes it. Enter to glaze.':'Use Space to pierce the centre, then Enter to glaze.',
    paint:'Paint the glaze. 1 to 6 for colors, I changes ink and B changes brush size. Use arrows while holding Space to draw. Shift with left or right turns the clay. Z undoes. Enter for the kiln.',
    kiln:'The kiln. 1 to 3 for the firing. Enter to begin.',
    shelf:'Tap a piece or use a number from 1 to 6. C changes shelves, I turns a piece, N throws or resumes, Enter puts a piece to use.',
    replace:'Choose which piece to replace. Enter to confirm.',
    done:'Turn the piece to choose the front. Enter to use it.',
    firing:'Kiln firing.'
   })[page])
   messageNow()
  }
  function go(to){
   if(page==='firing')return
   if(!saved&&!showTest&&!onShelf()&&(to==='forms'||to==='shelf'))store()
   page=to;hide=0;cursor=drawing=false;drag=null;overwrite=-1
   twirl=page==='shape'&&!calm?1:0
   if(page==='shape'||page==='paint'||page==='trim'){
    saved=false;showTest=false
    if(state.work)cup=state.work
   }
   if(page==='shelf'||page==='replace')highlight=initialSlot()
   if(!onShelf())store()
   dirty=redraw=true;fx('cloth',.53);tools();layout()
  }
  function advance(){
   if(page==='shape'){
    const problem=fit(cup)
    if(problem){fx('peg',.35);say(problem,3.1);return}
    if(hasDrain(cup)||cup.kind==='mug'){
     cup.angle=0;go('trim');return
    }
   }
   if(page==='trim'&&hasDrain(cup)&&!cup.holes?.length){
    say('Pierce a hole in the bottom first.');return
   }
   go(page==='paint'?'kiln':'paint')
  }
  function changeRack(home){
   homeShelf=home;state.lastShelf=home?'home':'cups'
   highlight=initialSlot();hide=0;fx('cloth');tools()
  }
  function choosePattern(i){
   const kind=kinds[i]
   if(!kind)return
   template=i
   if(!returnFromForms||returnFromForms.kind!==kind){
    cup=blank(kind);undo.length=0
    // Preserve actual paint strokes when a reshaped piece changes purpose.
    if(returnFromForms?.marks.length){
     cup.marks=returnFromForms.marks
     cup.glaze=returnFromForms.glaze;cup.fire=returnFromForms.fire
    }
   }
   state.work=cup;returnFromForms=null
   pigment=0;fine=false;go('shape')
  }
  function resume(){
   if(!state.work){returnFromForms=null;go('forms');return}
   saved=showTest=false;cup=state.work;go(state.phase||'shape')
  }
  function inspect(){
   if(!currentSlot())return
   cup=currentSlot();saved=true;showTest=false;go('done')
  }
  function heat(i){
   cup.fire=i;hide=0;redraw=true;fx('peg');store();tools()
  }
  function start(){
   if(page!=='kiln')return
   if(!showTest){
    // Also guard direct entry through the stove when a draft is still wet.
    if(fit(cup)){go('shape');say(fit(cup));return}
    if(hasDrain(cup)&&!cup.holes?.length){cup.angle=0;go('trim');return}
    homeShelf=!drink(cup)
    if(rack().length>=6){go('replace');return}
   }
   light()
  }
  function light(){
   s.discover.fireEnd=s.elapsed+240
   page='firing';phase=stage=0;firing=t;hide=0;twirl=0
   layout();tools();fx('oven');fx('slide',.5)
  }
  function keep(i){
   if(i<0||i>5)return
   if(page==='replace'){overwrite=i;light();return}
   seat(state,i,snapshot())
   state.lastShelf=homeShelf?'home':'cups'
   if(homeShelf)state.lastHome=i
   highlight=i;state.work=null;delete state.phase
   cup=rack()[i];saved=true;undo.length=0
   if(drink(cup))window.Mementos?.fired(s,api)
   else window.Journal?.remember(s,'ceramic-'+cup.kind,'I fired a '+glazes[cup.glaze].toLowerCase()+' '+title(cup).toLowerCase()+' at Fern Falls.')
   api.save()
  }
  function finish(){
   if(showTest){
    page='kiln';say('A test piece. Use the brush to make it yours.',3.1)
   }else{
    keep(overwrite>=0?overwrite:rack().length)
    page='done';twirl=0;overwrite=-1
    say(name(cup)+' · '+(patterns[cup.kind]?.use||'Tea and coffee'),2.9)
   }
   fx('chime',.55);fx('mug',.41)
   tools();redraw=true;layout()
  }
  function pickSlot(n){
   if(!rack()[n])return
   highlight=n;hide=0;fx('mug',.59)
   if(page==='replace')overwrite=n
   else if(homeShelf)state.lastHome=n
   else{state.pick=n;window.Mementos?.fired(s,api)}
   store();tools()
  }
  function brew(){
   const c=page==='done'?cup:currentSlot()
   if(!c)return
   const atHome=!drink(c)
   if(atHome){
    state.using[c.kind]=highlight
    state.lastHome=highlight;state.lastShelf='home'
    api.save()
   }
   api.close()
   if(atHome)api.toast(({
    planter:'Choose a plant at home to repot.',
    dog:'A water bowl for the pup in the kitchen.',
    fruit:'The fruit bowl is in the kitchen.',
    dripper:'Ready for the next pour-over.',
    vase:'A vase for flowers from the meadow.'
   })[c.kind])
   else if(s.room==='sauna')api.act('teaKettle')
  }
  function cycleInk(){
   pigment=(pigment+1)%pigments.length;fx('peg');tools()
   say(inks[pigment]+' slip',1.5)
  }
  function size(){fine=!fine;fx('click');tools();say(fine?'Fine brush':'Broad brush',1.5)}
  function lip(){
   remember();cup.lip=(cup.lip+1)%3;redraw=true;store();fx('peg')
   say(['Round rim','Rolled rim','Thin rim'][cup.lip],1.4)
  }
  function foot(){
   remember();cup.foot=(cup.foot+1)%3;redraw=true;store();fx('peg')
   say(['Ring foot','Raised foot','Low foot'][cup.foot],1.4)
  }
  function smooth(){
   remember();const a=cup.form
   cup.form=a.map((v,i)=>round((a[max(0,i-2)]+v*2+a[min(a.length-1,i+2)])/4))
   redraw=true;fx('water',.39);say('The wet sponge smooths the ridges.',1.6);store()
  }
  function toggleGrip(){
   remember()
   if(cup.grip)delete cup.grip
   else cup.grip={reach:54,bend:0}
   fx('peg',.4);store();tools()
  }
  function handle(length,bend){
   cup.grip={reach:limit(round(length),29,83),bend:limit(bend,-.125,.21)}
   if(t-rub>.37){fx('cloth',.31);rub=t}
  }
  function pierce(x,z){
   const cone=cup.kind==='dripper',r=cone?35:min(cup.form[0]-29,cup.form.at(-1)*.78)
   if(hypot(x,z)>r){
    say(cone?'Aim right in the centre.':'Make a hole nearer the centre.');return
   }
   const holes=cup.holes||[]
   if(cone&&holes.length||holes.length>=5){say('The bottom is already pierced.');return}
   if(holes.some(([a,b])=>hypot(x-a,z-b)<18)){say('Leave clay between the holes.');return}
   remember()
   cup.holes=[...holes,cone?[0,0]:[round(x),round(z)]]
   fx('peg',.43);hide=0;store()
  }
  function boundary(i){
   if(cup.kind==='vase')return [32,i===11?100:137]
   if(cup.kind==='dog')return [90,154]
   if(cup.kind==='dripper')return [max(35,80-i*6),min(154,72+10*(11-i))]
   if(cup.kind==='mug')return [i===11?50:61,i===11?100:123]
   return [i===0?72:i===11?48:59,i===11?(cup.kind==='planter'?122:98):154]
  }
  function shape(form,y,amount,stretch=0){
   const end=form.length-1
   y=limit(y,0,end)
   const a=form.map((r,i)=>{
    const [lo,hi]=boundary(i)
    return limit(r+amount*exp(-square(i-y)/6.8)+stretch*(1-i*.035),lo,hi)
   })
   // Keep adjacent bands from folding through one another.
   for(let k=0;k<3;k++){
    for(let i=1;i<a.length;i++){
     const d=a[i]-a[i-1]
     if(abs(d)>14){
      const e=(d-14*Math.sign(d))*.5
      a[i]-=e;a[i-1]+=e
     }
    }
   }
   cup.form=a.map((v,i)=>round(limit(v,...boundary(i))))
   redraw=true
   if(t-rub>.37){fx('cloth',.29);rub=t}
  }
  function turn(amount){
   cup.angle=mod(cup.angle+amount,tau);redraw=true
   if(page==='done')finished.delete(cup)
  }
  function markAt(p,first){
   if(!b)return
   const x=round(p.x-480+C),y=round(p.y-355+B)
   if(x<0||x>=W||y<0||y>=H)return
   const q=b.uv[y*W+x]
   // The first ring covers the opening behind the separately painted
   // inner wall and lip. A drag there turns the cup, as in open air.
   if(q<U)return
   const a=mod(q%U-b.du,U),v=floor(q/U)
   if(first){
    if(cup.marks.length>=96){say('The clay is covered. Undo a stroke to free the brush.');return}
    remember();cup.marks.push({d:[],w:fine?4:10,ink:pigment})
    fx('cloth',.36)
   }
   const m=cup.marks.at(-1)
   if(!m)return
   const d=m.d
   if(d.length>=900||a===d.at(-2)&&v===d.at(-1))return true
   // Merge adjacent straight segments. Preserve corners and seam crossings.
   if(d.length>=4){
    const ax=d.at(-4),ay=d.at(-3),bx=d.at(-2),by=d.at(-1)
    if(abs(a-ax)<54&&abs(bx-ax)<54&&(bx-ax)*(a-bx)+(by-ay)*(v-by)>=0&&
       abs((a-ax)*(by-ay)-(v-ay)*(bx-ax))<=.52*hypot(a-ax,v-ay))d.length-=2
   }
   d.push(a,v)
   dirty=redraw=true
   return true
  }
  function register(q){
   const ix=round(q.x-480+C),iy=round(q.y-355+B)
   const u=ix>=0&&ix<W&&iy>=0&&iy<H?b.uv[ix+W*iy]:-1
   return u<0?limit((iy-b.box.top)/b.box.h)*11:floor(u/U)/(V-1)*11
  }
  function layout(){
   const a=menuWidth=root.clientWidth||innerWidth,h=menuHeight=root.clientHeight||innerHeight
   const narrow=a/h<1.12
   const tall=onShelf()&&narrow
   const width=tall?630:narrow&&!onShelf()?min(880,max(421,round(a/h*670))):960
   const height=tall?720:540
   const sc=min(h/height,a/width)
   canvas.width=round(width*4/3);canvas.height=round(height*4/3)
   canvas.style.width=round(width*sc)+'px';canvas.style.height=round(height*sc)+'px'
   range={width,height,x:(960-width)/2,tall,sc}
   g.setTransform(canvas.width/width,0,0,canvas.height/height,-range.x*canvas.width/width,0)
   g.imageSmoothingEnabled=false
  }
  function point(ev){
   const r=canvas.getBoundingClientRect()
   return {x:(ev.clientX-r.left)/r.width*range.width+range.x,y:(ev.clientY-r.top)/r.height*range.height}
  }
  function slots(){
   return Array.from({length:6},(_,i)=>range.tall?[342+i%2*276,214+floor(i/2)*180]:[207+i%3*273,214+floor(i/3)*180])
  }
  function down(e){
   if(drag||e.button||!b&&!onShelf()||page==='firing')return
   e.preventDefault();cursor=drawing=false
   const p=point(e)
   if(onShelf()){
    // Include the printed labels. Touching the next row must never select it.
    const end=page==='forms'?42:20
    const i=slots().findIndex(([x,y])=>abs(x-p.x)<119&&p.y>y-180+end&&p.y<=y+end)
    if(i!==-1){
     if(page==='forms')choosePattern(i)
     else if(rack()[i])pickSlot(i)
     else say('An empty place for new work.')
    }
    return
   }
   if(page==='trim'){
    if(hasDrain(cup)){
     pierce(p.x-480,(p.y-355+B-b.box.top)/b.box.angle)
     return
    }
    if(p.x<480+b.box.width*.35||p.y<355+b.box.rim-B-22||p.y>367){
     say('Pull outwards from the right wall.');return
    }
    canvas.setPointerCapture(e.pointerId)
    drag={...p,id:e.pointerId,kind:'grip',reach:cup.grip?.reach??30,bend:cup.grip?.bend??0}
    remember();handle(drag.reach,drag.bend);hide=0
    return
   }
   const side=p.x<480?-1:1
   if(wet()&&p.x<168&&p.y>323&&p.y<427){smooth();return}
   if(wet()&&p.x>766&&p.y<360){advance();return}
   if(page==='paint'&&p.x>760&&p.y<370){go('kiln');return}
   if(page==='paint'&&p.x<172&&p.y>228&&p.y<337){
    chooseGlaze(p.x<42?0:p.x<102?1:2);return
   }
   if(page==='paint'&&p.x>120&&p.x<208&&p.y>144&&p.y<245){
    cycleInk();return
   }
   canvas.setPointerCapture(e.pointerId)
   drag={...p,id:e.pointerId,a:cup.angle,kind:'turn',spin:twirl}
   const form=cup.form
   if(wet()&&abs(p.x-480)<b.box.width+36&&p.y>355+b.box.rim-B-18&&p.y<=355){
    drag.band=register(p);drag.side=side;drag.kind='wall';drag.form=[...form]
    if(!twirl&&!calm)twirl=1
    remember()
   }else if(page==='paint'&&markAt(p,true)){drag.kind='paint';drag.brush=p}
   else twirl=0
  }
  function move(e){
   if(!drag||drag.id!==e.pointerId)return
   const p=point(e),x=p.x-drag.x,y=p.y-drag.y
   if(drag.kind==='grip')handle(drag.reach+x,drag.bend+y/b.box.h)
   else if(drag.kind==='wall'){
    shape(drag.form,drag.band,x*drag.side*.83,drag.band<2?y*.39:0)
   }else if(drag.kind==='paint'){drag.brush=p;markAt(p,false)}
   else turn(drag.a+x*.009-cup.angle)
  }
  function up(e){
   if(!drag||drag.id!==e.pointerId)return
   if(drag.kind==='turn'){
    const p=point(e)
    if(hypot(p.x-drag.x,p.y-drag.y)<6)toggleWheel(drag.spin)
   }
   if(drag.kind==='grip')tools()
   drag=null;store()
  }
  function toggleWheel(before=twirl){
   twirl=before?0:wet()?1:page==='paint'?1.6:.25
   fx('click',.55)
   if(!calm)say(twirl?'Wheel turning':'Wheel still',1.25)
   else say('Drag the wheel to turn it.',1.3)
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='tab'||k==='escape'||e.target?.tagName==='BUTTON'&&[' ','enter'].includes(k))return false
   if(page==='firing'||drag)return true
   if(e.repeat&&!k.startsWith('arrow'))return true
   if(k==='h'){go('shelf');return true}
   if(page==='forms'){
    if('123456'.includes(k))choosePattern(+k-1)
    else if(k==='enter')choosePattern(template)
    else if(k==='backspace'&&returnFromForms)go('shape')
    else if(k.startsWith('arrow')){
     const dy=range.tall?2:3
     template=mod(template+({arrowup:-dy,arrowdown:dy,arrowleft:-1,arrowright:1}[k]||0),6)
     say(patterns[kinds[template]].use,1.4)
    }else return false
    return true
   }
   if(page==='trim'){
    if(k==='enter'||k==='g')advance()
    else if(k==='z')back()
    else if(k==='backspace')go('shape')
    else if(k===' ')cup.kind==='mug'?toggleGrip():pierce(0,0)
    else if(cup.kind==='mug'&&k.startsWith('arrow')){
     const dx=Number(k==='arrowright')-Number(k==='arrowleft'),dy=Number(k==='arrowdown')-Number(k==='arrowup')
     if(!e.repeat)remember()
     handle((cup.grip?.reach??47)+dx*4,(cup.grip?.bend??0)+dy*.034)
     store();tools()
    }else return false
    return true
   }
   if(onShelf()){
    if('123456'.includes(k))pickSlot(+k-1)
    else if(k==='n'&&page==='shelf')resume()
    else if(k==='c'&&page==='shelf')changeRack(!homeShelf)
    else if(k==='i'&&page==='shelf')inspect()
    else if(k.startsWith('arrow')&&rack().length){
     const dy=range.tall?2:3
     pickSlot(mod(highlight+({arrowup:-dy,arrowdown:dy,arrowleft:-1,arrowright:1}[k]||0),rack().length))
    }else if(k==='enter'){
     if(page==='replace'){if(overwrite>=0)light();else pickSlot(highlight)}
     else if(rack().length)brew()
     else resume()
    }else if(k==='backspace'&&page==='replace')go('kiln')
    else return false
    return true
   }
   if(page==='done'){
    if(k==='enter')brew()
    else if(k==='n')resume()
    else if(k==='arrowleft'||k==='arrowright')turn(k==='arrowleft'?-.15:.15)
    else return false
    return true
   }
   if(page==='kiln'){
    if(k==='enter')start()
    else if('123'.includes(k))heat(+k-1)
    else if(k==='arrowleft'||k==='arrowright')heat(mod(cup.fire+(k==='arrowleft'?-1:1),3))
    else if(k==='backspace'||k==='b')go('paint')
    else return false
    return true
   }
   if(k==='z')back()
   else if(k==='p')toggleWheel()
   else if(k==='enter'||k==='g'&&wet())advance()
   else if(k==='n'&&wet()){returnFromForms=cup;go('forms')}
   else if(k.startsWith('arrow')){
    const dx=Number(k==='arrowright')-Number(k==='arrowleft'),dy=Number(k==='arrowdown')-Number(k==='arrowup')
    cursor=true;hide=0
    if(e.shiftKey&&dx){twirl=0;turn(.088*dx)}
    else if(wet()){
     if(dx){if(!e.repeat)remember();shape(cup.form,ring,dx*6);store()}
     else ring=limit(ring+dy,0,11)
    }else{
     pen.x=limit(pen.x+dx*5,306,654);pen.y=limit(pen.y+dy*5,75,354)
     if(drawing)markAt(pen,false)
    }
   }else if(wet()){
    if(k==='s')smooth();else if(k==='f')foot();else if(k==='r')lip()
    else if(k===' ')toggleWheel()
    else return false
   }else{
    if('123456'.includes(k))chooseGlaze(+k-1)
    else if(k==='i')cycleInk()
    else if(k==='b')size()
    else if(k==='backspace')go('shape')
    else if(k===' '){cursor=true;drawing=!!markAt(pen,true)}
    else return false
   }
   return true
  }
  // Rag strip under the selected cup. Every occupied place has a small
  // enamel sample keyed to the pot, with one punch per firing setting.
  function runner(x,y,ink){
   const {line,box,dot}=SceneRaster.pens(g)
   box(x-94,y-5,190,18,'#1d101590')
   box(x-92,y-8,184,18,ink)
   for(let i=0;i<18;i+=3)dot(x-92,y-8+i,'#f7f0e32c',184)
   for(let i=-89;i<89;i+=6)dot(x+i,y+8,'#f0b773',3)
   for(const k of [-1,1]){
    for(let i=0;i<6;i++)line(x+92*k,y-7+3*i,x+(96+i%2*3)*k,y-6+3*i,'#e7b163')
    for(let i=0;i<3;i++)box(x+(69+i*8)*k,y-7,1,16,'#e3b372')
    const u=x+77*k
    for(let j=-5;j<=5;j++)dot(u-4+abs(j),y+j,'#ffdb8b',9-abs(j)*2)
    box(u-1,y-2,3,5,ink)
   }
   glow(g,x,y-45,126,'#ffd46935')
  }
  function switchPlate(){
   const {line,dot,oval:disc}=SceneRaster.pens(g)
   const running=twirl&&!calm,d=running?-1:1
   const x=685,y=461
   // Copper stops at both ends of the toggle's travel.
   for(const k of [-1,1]){
    const v=y+k*12
    disc(x+16,v+1,13,13,'#290e0a');disc(x+16,v,12,12,'#8b4716')
    disc(x+16,v-1,11,11,'#d9953b');disc(x+16,v-1,10,10,'#462018')
    disc(x+20,v,4,4,'#ad4e18');dot(x+19,v-3,'#ffe79d',3)
   }
   disc(x,y+2,25,23,'#140e13');disc(x,y,25,22,'#a14b23')
   disc(x-1,y-1,23,21,'#ffce72');disc(x,y,22,20,'#62301a')
   disc(x,y,21,18,'#2a1919')
   for(let i=-3;i<=3;i++){
    const a=i*.29
    line(x+12*cos(a),y+11*sin(a),x+17*cos(a),y+15*sin(a),'#e3b363')
   }
   disc(x-14,y,4,4,'#954b28');disc(x-14,y,3,3,running?'#ffc13a':'#761912')
   if(running){glow(g,x-14,y,21,'#ff762677');dot(x-15,y-1,'#fffbb0',2)}
   disc(x,y,10,10,'#0f0910');disc(x,y-1,9,9,'#af5023');disc(x-1,y-2,8,7,'#f2a53d')
   disc(x,y,7,7,'#6e2916')
   for(let i=0;i<=20;i++){
    const u=x+i,v=y+round(i*.68)*d
    disc(u,v,5,5,'#39090d');disc(u,v,4,4,'#a7170a');dot(u-1,v-3,'#f8501b',3)
    if(i===20){
     disc(u,v,7,7,'#43090b');disc(u,v-1,6,6,'#ba1409');disc(u-2,v-3,3,2,'#f86026')
     dot(u-3,v-4,'#fff4ba',3)
    }
   }
  }
  function wheelClay(){
   const {oval:disc,dot}=SceneRaster.pens(g)
   for(let j=0;j<13;j++){
    const a=cup.angle+j*2.39,r=199+(j*17)%76
    const x=480+r*cos(a),y=343+r*.209*sin(a),w=3+(j*7)%9
    disc(x+2,y+1,w+2,2,'#41190873')
    disc(x,y,w,2,'#8a4423')
    disc(x,y-1,w-1,2,'#cf8250')
    dot(x-w*.7,y-2,'#ffe9a6',w)
   }
   switchPlate()
  }
  function brush({x,y}){
   const p=SceneRaster.shape(g)(round(x),round(y))
   p('#3b1413',14,-11,88,-73,93,-72,94,-67,21,-1)
   p('#8d2815',19,-12,89,-72,93,-70,92,-67,23,-6)
   p('#ef8e42',23,-14,89,-72,91,-71,23,-11)
   p('#5c1e0d',12,-8,32,-26,40,-17,17,0)
   p('#d48b35',12,-9,31,-24,38,-18,18,-1)
   p('#fff6b7',14,-9,33,-24,34,-22,15,-6)
   p('#512114',0,0,8,-10,14,-12,21,-3,15,0)
   p('#e1a969',1,0,9,-10,14,-11,18,-4)
   p(pigments[pigment],0,1,5,-7,10,-2,13,-5,14,-1)
  }
  // The two flues stay behind the pot. Smoke runs up the cool sides,
  // high fire climbs the brick, low fire hugs the bed.
  function flues(){
   const {oval:disc,line,dot,noise}=SceneRaster.pens(g),fire=cup.fire
   const heat=page==='firing'?sin(PI*phase)**2:0
   for(const k of [-1,1]){
    const x=480+k*248
    glow(g,x,357,136,fire===2?'#93190a56':'#ff651245')
    // Paired iron grates fit flush with the floor.
    const grate=SceneRaster.shape(g)(x,363,k,1)
    grate('#6b250e',-65,-10,53,-10,70,6,-57,6)
    grate('#2d1212',-60,-9,52,-9,66,4,-54,4)
    line(x-56*k,370,x+69*k,370,'#ffd075')
    for(let i=0;i<15;i++){
     const j=i+k*26
     const a=j*5.2,b=sin(a+5*u)
     const h=(fire===1?36:18)*(1+heat*1.65)*(1+.34*b)*(.38+noise(j)*1.26)
     const v=x+k*(i*7.6-55)
     disc(v,361,6,3,'#94200d')
     disc(v,360,4,2,'#ff6812')
     dot(v,360,'#ffe078',3)
     line(v-3*k,354,v+4*k,366,'#49201b',2)
     line(v-2*k,354,v+5*k,366,'#bf4712')
     if(fire===2&&i%2){
      for(let j=0;j<8;j++){
       const r=(u*.41+j*.125+i*.31)%1
       disc(v+16*sin(a+5*r),365-r*203,9+r*18,8+r*16,'#33181b19')
      }
     }
     const tip=9*sin(a+u*4),p=SceneRaster.shape(g)(v,360,1,h/50)
     p('#fc510b62',-12,0,-8,-14,-10,-20,tip-3,-40,tip,-50,tip+3,-30,5,-19,6,-11,9,-17,10,-5,8,0)
     p('#ffa414ac',-9,0,-6,-9,tip,-34,tip+1,-17,6,-4,8,0)
     p('#ffe365bd',-6,0,tip/2,-18,1,-8,5,0)
     dot(v-3,360,'#fff5b9',4)
    }
   }
  }
  function cabinet(){
   const shelf=art('clayshelf')
   if(range.tall){
    g.drawImage(shelf,0,0,960,540)
    g.drawImage(shelf,0,240*4/3,1280,300*4/3,0,420,960,300)
   }else g.drawImage(shelf,0,0,960,540)
   slots().forEach(([x,y],i)=>{
    const forms=page==='forms',c=forms?patternsOnShelf[i]:rack()[i]
    if(!c)return
    const chosen=i===(forms?template:page==='replace'?overwrite:highlight)
    const ink=page==='replace'?'#9a3523':'#16404b'
    if(chosen&&refined)runner(x,y,ink)
    else if(chosen){
     rect(g,x-90,y-8,180,18,ink)
     rect(g,x-90,y+10,180,2,'#120e21a9')
     for(let i=0;i<3;i++){
      rect(g,x-89,y-5+i*5,178,1,'#e2ffe716')
      for(const k of [-1,1])rect(g,x+(78-3*i)*k,y-7,1,15,'#ffce77')
     }
     glow(g,x,y-45,126,'#ffd46935')
    }
    const h=forms?129:155,w=190,b=still(c)
    shadow(g,x+18,y-5,w*.53,.12)
    place(g,b,x,y,w,h)
    if(forms){
     const text=title(c),width=max(111,text.length*15+24)
     g.save();g.beginPath();g.roundRect(x-width/2,y+5,width,34,3)
     g.fillStyle=chosen?'#ffcf82':'#321819';g.fill()
     g.lineWidth=1.5;g.strokeStyle='#d08946';g.stroke()
     label(g,text,x,y+29,24,chosen?'#48251a':'#ffeab5')
     g.restore()
    }else if(refined){
     rect(g,x-18,y+11,36,14,'#351513')
     rect(g,x-17,y+12,34,12,chosen?'#f3b950':'#af6938')
     rect(g,x-15,y+13,30,9,'#502b1c')
     rect(g,x-14,y+14,11,7,colors[c.glaze])
     rect(g,x-13,y+15,6,1,'#fffacf')
     for(let j=0;j<=c.fire;j++)rect(g,x+1+5*j,y+15,2,5,'#ffe4a4')
    }else if(chosen){
     rect(g,x-11,y+12,22,13,ink);rect(g,x-11,y+23,22,1,'#f6d18b')
     rect(g,x-2,y+15,5,5,'#ffbf68')
    }
   })
  }
  function wheel(){
   g.drawImage(art('claywheel'),0,0,960,540)
   glow(g,833,271,91,'#ff72144e')
   glow(g,826,278,42,'#ffc31d5c')
   const a=u*.19
   // A little wet slip on the turning wheel makes its actual rotation visible.
   for(let j=0;j<32;j++){
    const theta=cup.angle+j*7.63,r=125+j%8*19
    g.beginPath();g.ellipse(480,343,r,r*.209,0,theta,theta+.026+j%9*.013)
    g.strokeStyle=j%3===0?'#fff6ba6e':'#311b2544'
    g.lineWidth=j%3===0?1.3:.8;g.stroke()
   }
   for(let i=0;i<12;i++){
    const v=(i*.712+u*.7)%1
    g.globalAlpha=sin(v*PI)*.66
    rect(g,round(812+4*(i%7)+4*sin(3*i+a)),round(282-v*(i*3+13)),1.5,2.4,'#ffe281')
   }
   g.globalAlpha=1
   if(refined)wheelClay()
   else if(twirl&&!calm){glow(g,697,478,23,'#ff462576');rect(g,692,473,3,4,'#ffbb62')}
  }
  function chamber(){
   g.drawImage(art('claykiln'),0,0,960,540)
   if(refined)flues()
   glow(g,480,407,345,'#ffa52a27')
   for(let i=0;i<7;i++){
    const n=sin(i*10.5+u*7)
    glow(g,280+i*67,468+n*3,30+9*n,'#ff8e2966')
   }
  }
  function bake(){
   phase=limit((t-firing)/(calm?.62:4.85))
   if(phase>=.3&&!stage){stage=1;fx('oven',.92)}
   if(phase>=.76&&stage===1){stage=2;fx('peg',.5)}
   if(phase===1){finish();return}
   g.save()
   const heat=sin(phase*PI)**2
   g.globalCompositeOperation='screen'
   g.globalAlpha=heat
   const col=cup.fire===2?'#ea4517bc':cup.fire===1?'#ff8e35ee':'#ff5d18cd'
   glow(g,480,290,349,col);glow(g,480,318,260,col)
   if(!calm){
    for(let i=0;i<80;i++){
     const y=(i*.813+u*(1.1+.2*sin(i)))%1
     rect(g,round(346+(i*46.4)%276+sin(i+y*5)*12),round(372-y*265),1+(i%3),3+i%4,'#ffe898d1')
    }
   }
   g.restore()
  }
  function pointer(){
   const {top,h,angle,a}=b.box
   if(wet()&&drag?.kind==='wall'){
    const v=drag.band/11,y=355-B+top+h*v,rad=radius(a,v)
    // A wet bead follows the finger around the pot.
    for(const dy of [0,2]){
     g.beginPath();g.ellipse(480,y+dy,rad-1,rad*angle,0,.1,PI-.1)
     g.lineWidth=dy?1.8:1.3;g.strokeStyle=dy?'#fff4b384':'#73341284';g.stroke()
    }
   }
   if(page==='shape'&&cursor){
    const y=355-B+top+h*ring/11,radiusNow=a[ring]
    for(const k of [-1,1]){
     const x=480+k*(radiusNow+8)
     oval(g,x,y,5,5,'#391620');oval(g,x,y,3.5,3.5,'#fff4aa')
    }
   }
   if(refined&&page==='paint'&&(drag?.kind==='paint'||drawing))brush(drawing?pen:drag.brush)
   if(page==='paint'&&cursor){
    oval(g,pen.x,pen.y,7,7,'#171225',2.5)
    oval(g,pen.x,pen.y,7,7,'#ffea92',1.2)
    oval(g,pen.x,pen.y,fine?1.7:3.7,fine?1.7:3.7,pigments[pigment])
   }
  }
  function paint(){
   if(menuWidth!==(root.clientWidth||innerWidth)||menuHeight!==(root.clientHeight||innerHeight))layout()
   if(onShelf()){cabinet();return}
   if(page==='kiln'||page==='firing')chamber()
   else wheel()
   if(!calm&&twirl){
    turn(twirl*dt*(page==='shape'?1.42:1))
    if(page==='paint'&&(drag?.kind==='paint'||drawing)){
     if(b)b.du=mod(round(cup.angle*U/tau),U)
     markAt(drawing?pen:drag.brush,false)
    }
   }
   if(!b||redraw||dirty){
    b=painter(cup,page==='trim'&&hasDrain(cup)?.5:.226,wet(),cup.angle,dirty)
    redraw=dirty=false
   }
   const r=b.box.r
   shadow(g,500,341,r*1.84,.23)
   shadow(g,480,349,r*1.09,.19)
   g.save()
   g.translate(480-C,355-B)
   assemble(g,cup,b,cup.angle,wet())
   g.restore()
   pointer()
   if(page==='firing')bake()
  }
  let dt=0
  function frame(now){
   if(stopped)return
   raf=requestAnimationFrame(frame)
   if(document.hidden){last=now;return}
   if(last!==-1&&now-last<1000/48)return
   dt=last===-1?0:limit((now-last)/1000,0,.09)
   last=now;t+=dt;if(!calm)u+=dt
   paint();messageNow()
  }
  function release(e){if(e.key===' '&&drawing){drawing=false;store()}}
  function cancel(){drag=null;drawing=false;store()}
  canvas.onpointerdown=down;canvas.onpointermove=move
  canvas.onpointerup=up;canvas.onpointercancel=cancel
  canvas.onwheel=e=>{
   if(onShelf()||page==='firing'||page==='trim')return
   e.preventDefault();twirl=0
   turn(limit(e.deltaY*.004,-.34,.34))
  }
  window.addEventListener('blur',cancel)
  document.addEventListener('keyup',release)
  tools();layout();paint();canvas.focus({preventScroll:true});raf=requestAnimationFrame(frame)
  return {key,destroy(){
   stopped=true;cancelAnimationFrame(raf);store()
   window.removeEventListener('blur',cancel);document.removeEventListener('keyup',release)
  }}
 }
 return {assets,draw,drawAt,open,selected,held,name,home,fitted,model:{blank,fit,seat,dimensions}}
})()
