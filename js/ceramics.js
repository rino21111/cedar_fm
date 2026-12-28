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
 const selected=s=>{const p=s.discover?.pottery;return p?.cups?.[p.pick]||null}
 // Brews at the hideaway always use the cup from the shelf. Back
 // home, putting the handmade cup away restores the white coffee mug.
 // A filled cup stays the same shape and size until the last sip, even
 // if the player changes the selection for tomorrow's coffee.
 const held=s=>s.cup&&Number.isInteger(s.cupSlot)?s.discover?.pottery?.cups?.[s.cupSlot]||null:
  s.discover?.serving||s.discover?.keeps?.coffeeCup!==false?selected(s):null
 const inUse=(s,i)=>!!s.cup&&s.discover?.pottery?.cups?.[i]===held(s)
 const name=c=>c.name||c.coatNames||glazes[c.glaze]+' · '+kilns[c.fire]
 // The old cup rack remains exclusively drinkware. A second plank keeps
 // household pieces. A fitted piece always points at a shelf slot, never a
 // second copy of its strokes. Replacing that slot removes the old fitting.
 const patterns={
  mug:{title:'Mug',use:'Tea and coffee',form:[91,92,93,94,95,95,94,93,91,87,81,72],height:165,glaze:0},
  planter:{title:'Planter',use:'Basil on the kitchen sill',form:[131,132,127,121,116,112,108,104,100,95,91,86],height:144,glaze:1},
  vase:{title:'Vase',use:'Meadow flowers',form:[58,52,53,61,76,94,109,117,117,110,95,78],height:211,glaze:2},
  dog:{title:'Water bowl',use:'Water for the pup',form:[128,131,133,135,137,139,141,143,145,145,144,140],height:70,glaze:4},
  fruit:{title:'Fruit bowl',use:'Fruit at home',form:[151,150,147,143,138,133,126,118,109,98,85,72],height:92,glaze:5},
  dripper:{title:'Dripper',use:'Pour-over coffee',form:[148,140,132,124,116,108,98,88,76,64,54,46],height:137,glaze:3},
  studio:{title:'Display',use:'On the pottery shelf'}
 }
 const kinds=Object.keys(patterns)
 const slot=c=>window.PotteryHome?.slot(c)||c?.kind||'mug'
 const title=c=>slot(c)==='pencil'?'Pencil cup':c.kind==='studio'?'Studio piece':c.kind?patterns[c.kind].title:'Cup'
 const drink=c=>!!c&&slot(c)==='mug'
 const hasDrain=c=>c.kind==='dripper'||c.kind==='planter'
 function fitted(s,kind){
  if(kind==='mug')return s.discover?.keeps?.coffeeCup===false?null:selected(s)
  const p=s.discover?.pottery,c=p?.home?.[p.using?.[kind]]
  return c&&slot(c)===kind?c:null
 }
 function seat(p,i,c){
  if(drink(c)){
   p.cups[i]=c;p.pick=i
  }else{
   const old=p.home[i]
   if(old&&p.using[slot(old)]===i)delete p.using[slot(old)]
   p.home[i]=c
   if(c.kind!=='studio')p.using[slot(c)]=i
  }
 }
 function freshClay(){
  return {seed:1+floor(Math.random()*99999),angle:0,marks:[],glaze:0,fire:1}
 }
 // Original forms are retained for pre-wheel ceramics in older saves.
 function blank(kind){
  const model=patterns[kind]
  return {...freshClay(),kind,glaze:model.glaze,lip:kind==='planter'?1:0,foot:kind==='dog'?2:0,form:[...model.form]}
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
 function shadow(g,x,y,w,d=.21){
  g.save();g.translate(x,y);g.scale(1,d)
  const k=g.createRadialGradient(0,0,w*.34,0,0,w)
  k.addColorStop(0,'#21101ae0');k.addColorStop(.71,'#200f136e');k.addColorStop(1,'#18061700')
  rect(g,-w,-w,2*w,2*w,k);g.restore()
 }
 // The usable wall area stays approximately constant as the wall is pulled.
 // A cubic profile keeps a finger stroke continuous across adjacent rings.
 function dimensions(c,angle,turn=c.angle||0){
  if(c.thrown)return thrownBox(c,angle,turn)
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
 // Keep old pieces on their original surface of revolution. A fresh lump
 // has a different radius at every longitude. Its high spots, tool tracks
 // and a torn rim must move with the clay, while light stays by the window.
 function thrownBox(c,angle,turn){
  const a=c.form,R=a[0],r=a[a.length-1],h=c.h
  const dx=c.dx||0,dz=c.dz||0,off=hypot(dx,dz)
  const foot=limit(c.footH??c.cutDepth??0,0,22)
  const bump=max(0,...c.relief),rise=max(0,...c.rim),sag=max(0,-min(...c.rim))
  const roll=4+9*limit(1-c.open/(R*.72))
  const cx=C+dx*cos(turn)+dz*sin(turn)
  // An overhanging shoulder can project lower than a narrow foot, or
  // higher than the neck of a vase. Measure the same 33 sections that
  // the renderer draws, with some room for the cubic between contacts.
  // This envelope stays fixed through a revolution. Only the real wobble
  // moves the clay and the wheel uses the same projection for picking.
  const margin=bump+.2*(bump-min(0,...c.relief))
  // Wet pots sit at y=355 on the wheel. The workshop trims the top
  // of this raster, so reserve room for the rear lip in that view too.
  const room=c.stage==='wet'?338:B-4
  let upper,lower,width=0
  for(let pass=0;pass<5;pass++){
   upper=(R+margin+off)*angle+rise+roll
   lower=(r+off)*angle+foot
   for(let i=0;i<=33;i++){
    const t=i/33,rho=radius(a,t)+margin+off
    width=max(width,rho)
    upper=max(upper,rho*angle+rise*(1-t)-h*t)
    lower=max(lower,rho*angle-(h-sag)*(1-t))
   }
   if(lower+upper+h<=room)break
   angle*=max(.5,(room-2-h-rise-roll)/(upper+lower-rise-roll))
  }
  width=min(C-1,width+2)
  const base=B-lower+(dz*cos(turn)-dx*sin(turn))*angle
  const top=base-h,rim=B-lower-h-upper
  return {a,R,r,foot,h,base,top,rim,width,angle,cx}
 }
 function clayBase(c){
  const rgb=c.stage==='wet'?[[175,95,63],[181,135,99],[207,183,158]]:
   c.stage==='leather'?[[188,113,79],[196,151,113],[223,195,169]]:
   c.stage==='fired'?[[198,104,67],[222,178,136],[239,215,181]]:
   [[215,137,100],[224,187,148],[240,218,188]]
  return rgb[c.body]||rgb[0]
 }
 // Mineral flecks follow the throw marks around the piece. The grooves
 // break up the reflected light, most clearly on the wet spinning wall.
 function clayGrain(seed){
  const a=new Int8Array(U*V),rand=seedRand(seed*1139)
  for(let v=0;v<V;v++){
   const track=sin(v*.84+sin(v*.17)*1.45)*(.66+.34*sin(v*.37))
   const line=track*6+(rand()-.5)*5+sin(v*.31)*2
   for(let u=0;u<U;u++)a[v*U+u]=round(line+(rand()+rand()-1)*11)
  }
  for(let i=0;i<840;i++){
   const q=floor(rand()*(a.length-U-2))
   a[q]-=12; a[q+1]-=9
   if(i%3===0){a[q]-=15;a[q+U]+=13}
  }
  return a
 }
 // Faint cooling lines form where two patches of enamel meet. Build
 // them once and wrap on the seam, then let bare clay show through.
 let crazing
 function network(){
  if(crazing)return crazing
  const rand=seedRand(2749),step=20,across=38,rows=14
  const n=rows*across,X=new Float32Array(n),Y=new Float32Array(n)
  for(let i=0;i<n;i++){
   X[i]=(i%across+.06+rand()*.88)*U/across
   Y[i]=(floor(i/across)-.94+rand()*.88)*step
  }
  const out=new Int8Array(U*V)
  for(let y=0;y<V;y++)for(let x=0;x<U;x++){
   const ix=floor(x*across/U),iy=floor(y/step)+1
   let d=Infinity,e=Infinity
   for(let v=iy-1;v<=iy+1;v++)for(let u=ix-1;u<=ix+1;u++){
    const k=v*across+(u<0?across-1:u===across?0:u)
    const q=square(X[k]-x+(u<0?-U:u===across?U:0))+square(Y[k]-y)
    if(q<d){e=d;d=q}
    else if(q<e)e=q
   }
   if(e-d<36)out[x+y*U]=-21*(1-(e-d)/36)
  }
  return crazing=out
 }
 function clayFissure(c){
  const mark=new Int8Array(U*V),rand=seedRand(c.seed+3987)
  const tear=Number.isFinite(c.tearTurn)
  let x=tear?round(U*(.5+c.tearTurn/tau)):floor(rand()*U)
  const length=round(16+V*c.crack*(tear?.52:.87))
  const start=tear?round(limit(c.tearLevel*V-length*.5,0,V-1-length)):0
  for(let y=0;y<=length;y++){
   if(y%3===0)x+=rand()<.5?-2:2
   const w=1+floor(c.crack*3.4*(start?sin(y*PI/length):1-y/length))
   for(let dx=-1;dx<=w;dx++)mark[(y+start)*U+mod(x+dx,U)]=dx<0?1:dx===w?-1:-2
  }
  return mark
 }
 function thrownSurface(out,frame){
  const size=W*H,uv=new Int32Array(size),face=new Uint8Array(size)
  const depth=new Float32Array(size),light=new Float32Array(size),shine=new Float32Array(size)
  // Four longitudinal samples per hand contact. Only two successive rows
  // of projected vertices are needed at any one time, even for a tall vase.
  const N=128,S=7,stride=(N+1)*S,P=new Float32Array(2*stride)
  const sx=new Float32Array(N),sz=new Float32Array(N),lip=new Float32Array(N)
  const radii=new Float32Array(12*N),section=new Float32Array(N),bias=new Float32Array(N)
  const outerLight=new Float32Array(N),outerShine=new Float32Array(N)
  let seed,grain,fissure,split,tracks,priorPoints=[],trackCount=0
  // Convert the compressed contact path to a soft raised edge and a small
  // recess. It stays attached to the clay when the piece turns or shrinks.
  function trackField(points){
   // An additional finger sample only changes the newest segment.
   // A trimmed history, a fresh piece or an edited path needs a replay.
   let start=trackCount
   if(start>points.length)start=0
   for(let i=0;i<start;i++)if(priorPoints[i]!==points[i]){start=0;break}
   if(start===points.length){trackCount=start;return}
   if(!tracks)tracks=new Int8Array(U*V)
   else if(!start)tracks.fill(0)
   trackCount=points.length
   const last=start?points[start-1]:0
   let x=last&1023,y=(last>>10)&255
   for(let m=start;m<trackCount;m++){
    const p=priorPoints[m]=points[m]
    const u=p&1023,v=(p>>10)&255,w=(p>>18)&15
    if(p&(1<<22)||!x&&!y){x=u;y=v;continue}
    const dx=mod(u-x+U/2,U)-U/2,dy=v-y
    const n=max(1,ceil(hypot(dx/5,dy/1.6)))
    const dir=dy/n
    for(let i=0;i<n;i++){
     const xx=round(x+i*dx/n),yy=y+i*dir
     for(let j=-10;j<=10;j++){
      const pressure=1-j*j*.01
      const u=mod(xx+j,U),k=round(yy)
      if(w){
       for(let row=max(0,k-4);row<=min(V-1,k+4);row++){
        const h=row-yy
        const ink=round(w*pressure*h*(1-abs(h)*.22))
        const at=row*U+u
        if(abs(ink)>abs(tracks[at]))tracks[at]=ink
       }
      }else{
       for(let row=max(0,k-13);row<=min(V-1,k+13);row++)tracks[row*U+u]*=1-pressure*.55
      }
     }
    }
    x=u;y=v
   }
  }
  // A depth test is important at an uneven rim. A ray can pass through
  // the near shoulder, catch a turned-in lip and still see the far wall.
  function triangle(a,b,c,part){
   const ax=P[a],ay=P[a+1],bx=P[b],by=P[b+1],cx=P[c],cy=P[c+1]
   const x1=bx-ax,y1=by-ay,x2=cx-ax,y2=cy-ay
   const det=x1*y2-x2*y1
   if(det<=1e-6)return
   const x0=max(0,ceil(min(ax,bx,cx))),y0=max(0,ceil(min(ay,by,cy)))
   const x3=min(W-1,floor(max(ax,bx,cx))),y3=min(H-1,floor(max(ay,by,cy)))
   if(x3<x0||y3<y0)return
   const inv=1/det,az=P[a+2],dz1=P[b+2]-az,dz2=P[c+2]-az
   const au=P[a+3],du1=P[b+3]-au,du2=P[c+3]-au
   const av=P[a+4],dv1=P[b+4]-av,dv2=P[c+4]-av
   const al=P[a+5],dl1=P[b+5]-al,dl2=P[c+5]-al
   const as=P[a+6],ds1=P[b+6]-as,ds2=P[c+6]-as
   for(let y=y0;y<=y3;y++){
    let e=(x0-ax)*y2-(y-ay)*x2,f=(y-ay)*x1-(x0-ax)*y1
    for(let i=y*W+x0,last=y*W+x3;i<=last;i++,e+=y2,f-=y1){
     if(e<-.00001||f<-.00001||e+f>det+.00001)continue
     const u=e*inv,v=f*inv,z=az+dz1*u+dz2*v
     if(z<depth[i])continue
     depth[i]=z;face[i]=part
     const longitude=round(au+du1*u+du2*v),row=round(av+dv1*u+dv2*v)
     uv[i]=row*U+(longitude>=U?longitude-U:longitude)
     light[i]=al+dl1*u+dl2*v
     shine[i]=as+ds1*u+ds2*v
    }
   }
  }
  function stitch(k,part){
   const j=stride-k
   if(part===3){for(let i=0;i<N*S;i+=S){
    triangle(j+i,k+i,j+i+S,part);triangle(k+i,k+i+S,j+i+S,part)
   }}else for(let i=0;i<N*S;i+=S){
    triangle(j+i,j+i+S,k+i,part);triangle(k+i,j+i+S,k+i+S,part)
   }
  }
  function cubic(a,b,c,d,x){
   return b+.5*x*(c-a+x*(2*a-5*b+4*c-d+x*(3*(b-c)+d-a)))
  }
  function sample(a,i,j){
   const k=j>>2
   return cubic(a[i+((k+31)&31)],a[i+k],a[i+((k+1)&31)],a[i+((k+2)&31)],(j&3)*.25)
  }
  function mesh(c,box,turn,rr){
   const {cx,top,h,R,angle}=box,cut=limit(c.depth/h)
   const wet=c.stage==='wet',pool=wet?c.pool||0:0
   for(let j=0;j<N;j++){
    const a=turn+j*tau/N
    sx[j]=sin(a);sz[j]=cos(a);lip[j]=sample(c.rim,0,j)
    bias[j]=c.bias?sample(c.bias,0,j):0
    for(let i=0;i<12;i++)radii[i*N+j]=max(1,c.form[i]+sample(c.relief,i*32,j))
   }
   function vertex(k,j,r,y,v,l,s){
    const i=k+j*S,q=j&(N-1)
    P[i]=cx+sx[q]*r;P[i+1]=y+sz[q]*r*angle;P[i+2]=sz[q]*r
    P[i+3]=U*.5+j*U/N;P[i+4]=v*(V-1);P[i+5]=l;P[i+6]=s
   }
   const roundness=min(1,rr/18),dome=9*limit(1-rr/(R*.72))
   // On new pots, reserve a portion of the inner atlas for the walk
   // from wall to centre. Older pieces used one row for the whole floor.
   const floorR=max(1,c.form[11]-c.wall[11])
   const wallEnd=c.floorUV?c.depth/(c.depth+floorR):1
   const cavity=j=>rr?limit(rr+(radii[j]-R-bias[j])*roundness,1,max(1,radii[j]-1)):0
   let k=0
   for(let inside=0;inside<=(rr>0?1:0);inside++){
    const steps=inside?max(5,ceil(cut*33)):33
    for(let i=0;i<=steps;i++){
     const t=i/steps*(inside?cut:1),f=t*11,b=min(floor(f),10)
     const row=b*N,x=f-b,delta=inside?radius(c.wall,t):0
     // Away from the lip the bore follows the actual wall thickness.
     for(let j=0;j<N;j++){
      const r=cubic(radii[max(0,row-N)+j],radii[row+j],radii[row+N+j],radii[min(11*N,row+2*N)+j],x)
      section[j]=inside?limit(cavity(j)+(r-delta-bias[j]-cavity(j))*min(1,t*8),1,r-1):r
     }
     for(let j=0;j<=N;j++){
      const q=j&(N-1),r=section[q]
      const y=inside?top+t*h-(dome+lip[q]*roundness)*(1-i/steps):top+t*h-lip[q]*(1-t)
      const a=(q+N-1)&(N-1),d=(q+1)&(N-1)
      const low=max(0,b-1),high=min(11,b+2)
      const p0=radii[N*low+q]-(inside?c.wall[low]:0),p1=radii[row+q]-(inside?c.wall[b]:0)
      const p2=radii[row+N+q]-(inside?c.wall[b+1]:0),p3=radii[N*high+q]-(inside?c.wall[high]:0)
      const slope=(cubic(p0,p1,p2,p3,x+.02)-cubic(p0,p1,p2,p3,x-.02))*275/max(10,h+lip[q])
      const tangent=(section[d]-section[a]+(lip[d]-lip[a])*(1-t)*slope)*N/(2*tau*r)
      const n=(inside?-1:1)/sqrt(1+tangent*tangent+slope*slope)
      const nx=(sx[q]-tangent*sz[q])*n,nz=(sz[q]+tangent*sx[q])*n,up=slope*n
      const key=limit(-nx*.58+nz*.63+up*.51)
      const rim=limit((nx-.74)*4.5)
      const spec=1/(1+square((nx+.39)*15)+square((up-.23)*4.1))*max(0,nz)
      let l=.42+.74*key+.12*rim+.085*(1-t)+up*.14-.20*t*t
      let s=spec*165+rim*57+20/(1+square((nx+.55)*8))
      if(inside){
       const ao=1/(1+t*h/max(9,rr*.55))
       l=(.35+.57*key+.13*up)*ao+.08
       s*=.45*ao
      }
      if(!inside&&!i){outerLight[q]=l;outerShine[q]=s}
      vertex(k,j,r,y,i/steps*(inside?wallEnd:1),l,s)
     }
     if(i)stitch(k,inside?3:1)
     k=stride-k
     // The near rim entirely hides the lower courses of a deep pot.
     if(inside&&t*h>angle*(R+box.width)+22)break
     if(inside&&i===steps){
      const floorY=top+cut*h
      for(let j=0;j<=N;j++){
       const q=j&(N-1),shade=.47-.16*sz[q]+.13*sx[q]
       vertex(k,j,0,floorY,1,.53,12*pool)
       vertex(stride-k,j,section[q],floorY,wallEnd,shade,(17+38*shade)*pool)
      }
      stitch(stride-k,4)
     }
    }
   }
   // Roll the inner and outer edges of the lip round one another. A
   // solid lump still has its shallow dome until the thumb goes through.
   const divisions=9
   for(let i=0;i<=divisions;i++){
    const f=i/divisions,bulge=sin(PI*f)
    for(let j=0;j<=N;j++){
     const q=j&(N-1),a=cavity(q),r=a+f*(radii[q]-a)
     const lift=bulge*min(3,(radii[q]-a)*.25)*(1-dome/9)+dome*(1-f*f)
     const y=top-lip[q]*(roundness+(1-roundness)*f)-lift
     const front=sz[q]-.65*sx[q],side=2*f-1
     const weight=min(1,r/25)
     const l=.99+weight*((.065+.18*front)*bulge+.24*front*side-(1-bulge)*.21)
     const s=13+weight*(78*max(0,front*side)+48*bulge*limit(.5-sx[q]))
     const join=(dome/9)*f*f
     vertex(k,j,r,y,0,l+(outerLight[q]-l)*join,s+(outerShine[q]-s)*join)
    }
    if(i)stitch(k,2)
    k=stride-k
   }
  }
  function support(c,box,turn,raw,ring,data){
   const {foot,cx,r,base,angle}=box
   if(!foot)return
   const radius=limit(c.footR||r*.84,2,r)
   const y0=base+foot+(r-radius)*angle
   for(let x=max(0,ceil(cx-radius));x<=min(W-1,cx+radius);x++){
    const dx=(x-cx)/radius
    const j=ring?mod(round(((asin(limit(dx,-1,1))-turn)/tau+.5)*64),64)*4:0
    const bottom=min(H-1,floor(y0+radius*angle*sqrt(max(0,1-dx*dx))))
    const col=ring||raw
    const light=.47-.24*dx+.31/(1+square((dx+.48)*6))
    for(let y=bottom;y>=max(base-1,bottom-foot-(r-radius)*angle-3);y--){
     const k=(y*W+x)*4
     if(data[k+3])break
     const q=bottom-y
     const v=light*(q===0||q===4?.32:q===2?1.15:q>foot-1?.44:.79)
     data[k]=col[j]*v+18;data[k+1]=col[j+1]*v+6;data[k+2]=col[j+2]*v+13;data[k+3]=255
    }
   }
  }
  // A hand-pulled loop sits at a fixed longitude. Sweep a round coil
  // along its curve in the same depth buffer as the wall. The welds grow
  // out of that wall and the back of the loop vanishes behind the mouth.
  let handle
  function pullHandle(c,box,turn,tone,body,coat){
   const pad=92,w=W+2*pad,h=H+24,n=240
   if(!handle){
    const ctx=tile(w,h)
    handle={ctx,image:ctx.createImageData(w,h),curve:new Float32Array((n+1)*4),
     front:new Float32Array(w*h),who:new Int16Array(w*h)}
   }
   const {ctx,image,curve,front,who}=handle,d=image.data
   const {reach,bend,bond}=c.grip,{a,cx,top,angle}=box
   const start=.16,end=.81,extent=max(...a)+reach*1.34
   const joint=v=>radius(a,v)+c.relief[32*round(v*11)+8]-4
   const r0=joint(start),r1=joint(end),sa=sin(turn),ca=cos(turn)
   const thick=limit(box.h*.093,6,9.5)
   let width=box.width,l=w,r=0,t=h,b=0
   d.fill(0);front.fill(-Infinity);who.fill(-1)
   for(let k=0;k<=n;k++){
    const f=k/n,g=1-f
    const radial=r0*g*g*g+extent*3*f*g+r1*f*f*f
    const pos=start*g*g*g+3*(.015+bend)*f*g*g+3*(.71+bend)*g*f*f+end*f*f*f
    const z=-radial*sa,x=pad+cx+radial*ca
    const size=thick*(1+.31*exp(-min(f,g)*21)-.065*sin(f*PI)+.019*sin(17*f))
    const y=min(B-1-size,top+box.h*pos+z*angle-c.rim[8]*(1-pos))
    width=max(width,abs(x-pad-C)+size+1)
    const j=k*4
    curve[j]=x;curve[j+1]=y;curve[j+2]=z;curve[j+3]=size
    l=min(l,floor(x-size));r=max(r,ceil(x+size));t=min(t,floor(y-size));b=max(b,ceil(y+size))
    for(let row=max(0,ceil(y-size));row<=min(h-1,y+size);row++){
     const q=size*size-square(y-row),span=sqrt(max(0,q))
     for(let col=max(0,ceil(x-span));col<=min(w-1,x+span);col++){
      const i=row*w+col,a=z+sqrt(max(0,q-square(x-col)))
      if(a<=front[i])continue
      front[i]=a;who[i]=j
     }
    }
   }
   for(let y=max(0,t);y<=min(h-1,b);y++)for(let x=max(0,l);x<=min(w-1,r);x++){
    const i=y*w+x,j=who[i]
    if(j<0)continue
    const bodyIndex=x>=pad&&x<pad+W&&y<H?y*W+x-pad:-1
    // A compressed join must never bulge through a thin wall into the
    // drink. Behind the axis even the nearest part belongs behind the pot.
    if(bodyIndex>=0&&body[bodyIndex*4+3]&&(sa>=0||face[bodyIndex]>=3))continue
    const gap=bodyIndex<0?Infinity:front[i]-depth[bodyIndex]
    if(gap<=0)continue
    const size=curve[j+3],nx=(x-curve[j])/size,up=(curve[j+1]-y)/size,nz=(front[i]-curve[j+2])/size
    const f=j/(4*n),key=limit(-nx*.58+nz*.63+up*.51)
    const edge=who[i-1]<0||who[i+1]<0||who[i+w]<0
    const split=bond<.35&&f<.18&&abs(gap-3+sin(y*.84))<1.4
    const v=grain[(round(f*(V-1))*U+round((nx+1)*71))]
    const luma=split?.25:edge?.17:.47+.74*key+.08*up-.19*f
    const p=min(62,floor(f*63)),u=p*4,blend=f*63-p
    const sample=h=>coat?coat[u+h]+blend*(coat[u+h+4]-coat[u+h]):tone[h]
    const gloss=.12+(sample(3)||0)/255
    const hot=gloss*119/(1+square((nx+.39)*8)+square((up-.23)*4))
    const a=i*4
    d[a]=(sample(0)+v)*luma+hot+10
    d[a+1]=(sample(1)+v)*luma+hot*.89+2
    d[a+2]=(sample(2)+v)*luma+hot*.62+(1-luma)*19
    d[a+3]=255
    if(gap<5&&!split){
     for(let k=0;k<3;k++)d[a+k]+=((body[bodyIndex*4+k]-d[a+k])*(1-gap*.2))
    }
   }
   ctx.putImageData(image,0,0)
   function hit(x,y){
    const col=round(x)+pad,row=round(y),i=row*w+col
    if(col<0||col>=w||row<0||row>=h||!d[i*4+3])return null
    return who[i]/(4*n)
   }
   return {image:ctx.canvas,pad,width,hit}
  }
  function bake(c,angle,wet,turn=c.angle||0){
   const box=thrownBox(c,angle,turn),rr=limit(c.open||0,0,box.R-1)
   if(c.seed!==seed||!grain){seed=c.seed;grain=clayGrain(seed);split=null;trackCount=0}
   if(c.tracks?.length)trackField(c.tracks)
   else trackCount=0
   if(c.crack&&split!==c.crack){split=c.crack;fissure=clayFissure(c)}
   const raw=clayBase(c),atlas=(c.stage==='glaze'||c.stage==='fired')&&window.ClayFinish?.atlas?.(c)
   const du=mod(round(turn*U/tau),U),data=frame.data
   const water=c.stage==='wet'?limit(c.water||0):0
   const gloss=c.stage==='wet'?.16+water*.84:c.stage==='leather'?.11:.055
   depth.fill(-Infinity);face.fill(0);uv.fill(-1);data.fill(0)
   mesh(c,box,turn,rr)
   const pool=c.stage==='wet'?limit(c.pool||0):0
   const waterLine=box.top+min(c.depth,box.angle*rr*1.54)*(1-pool*.68)
   const poolX=box.cx-rr*.33
   const holes=c.pierced?[c.breach||[0,0],...(c.holes||[])]:c.holes
   const ca=cos(turn),sa=sin(turn)
   const craze=atlas&&c.stage==='fired'&&network()
   for(let i=0;i<size;i++){
    const part=face[i]
    if(!part)continue
    const p=uv[i],col=p%U,k=i*4
    uv[i]=p+du-(col+du>=U?U:0)
    const tex=atlas&&(part===1?atlas.outer:part===2?atlas.rim:atlas.inner)
    const ptr=(part===2?col:p)*4
    const s=tex?tex[ptr+3]/255:0
    const l=light[i],spec=shine[i]*(gloss+s*(1-gloss))
    // The mouth and floor lie across the wheel. Sampling a single row
    // along every ray used to stretch a fleck into a spoke of a wheel.
    const radial=part===2||part===4
    const grainPoint=radial?min(V-1,round(sqrt(square(i%W-box.cx)+square(depth[i]))))*U+col:p
    const track=part===1&&trackCount?tracks[p]*(1-.70*s):0
    const dust=grain[grainPoint]+track
    const b=spec*(.97+.009*dust)+max(0,spec-59)*.43
    const v=dust*(part===1?1-.42*s:.82)+(craze?craze[grainPoint]*s:0)
    const red=tex?tex[ptr]:raw[0],green=tex?tex[ptr+1]:raw[1],blue=tex?tex[ptr+2]:raw[2]
    data[k]=(red+v)*l+b+9
    data[k+1]=(green+v)*l+b*.89+1
    data[k+2]=(blue+v)*l+b*.62+max(0,1-l)*23
    data[k+3]=255
    // Drainage holes are in the actual floor. A tall wall hides them.
    if(part===4&&holes?.length){
     const x=i%W-box.cx,z=depth[i],rho=c.kind==='dripper'?16:8
     for(const [hx,hz] of holes){
      const r2=square(x*ca-z*sa-hx)+square(x*sa+z*ca-hz)
      if(r2<rho*rho){data[k]=48;data[k+1]=19;data[k+2]=21}
      else if(r2<square(rho+1)){data[k]+=58;data[k+1]+=34;data[k+2]+=17}
     }
    }
    // Excess throwing water collects horizontally inside the uneven rim.
    if(pool>0&&part>=3){
     const y=floor(i/W),gap=y-depth[i]*box.angle-waterLine
     if(gap>0){
      const x=i%W-poolX
      const glint=1/(1+square((x+sin(y*.83+turn)*4)*.13))
      const gleam=gap<1.15?107:16+glint*(68+(y%4===0?55:0))
      const k0=limit(pool*4)
      data[k]+=k0*(gleam-.16*data[k]);data[k+1]+=k0*(gleam*.93+11);data[k+2]+=k0*(gleam*.77+29)
     }
    }
    if(c.crack&&fissure[p]){
     const n=fissure[p]
     if(n===1){data[k]+=36;data[k+1]+=28;data[k+2]+=21}
     else{data[k]*=n===-2?.26:.63;data[k+1]*=.42;data[k+2]=data[k+2]*.31+12}
    }
    if(part===1&&p>U*(V-10)){
     const shade=1-.44*limit((p/U-(V-9))/8)
     data[k]*=shade;data[k+1]*=shade;data[k+2]*=shade
    }
    if(!face[i-1]||!face[i+1]||!face[i+W]){
     data[k]=55;data[k+1]=26;data[k+2]=28
    }else if(!face[i-W]){
     data[k]=103;data[k+1]=49;data[k+2]=37
    }
   }
   support(c,box,turn,raw,atlas?.ring,data)
   out.putImageData(frame,0,0)
   const grip=c.kind==='mug'&&c.grip?pullHandle(c,box,turn,atlas?.grip||raw,data,atlas?.handle):null
   return {image:out.canvas,box,rr,uv,du,face,atlas,raw,grip}
  }
  bake.destroy=()=>SceneRaster.release(handle?.ctx.canvas)
  return bake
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
  const out=tile(W,H)
  const frame=out.createImageData(W,H)
  let layer
  let baseTex,shapeKey='',map,matKey='',mat,rev=-1,tex
  let handmade
  function bake(c,angle,wet,turn,dirty){
   if(c.thrown)return (handmade??=thrownSurface(out,frame))(c,angle,wet,turn)
   const formKey=c.kind+'-'+c.form.join(',')+'-'+angle+'-'+c.foot+'-'+wet+'-'+c.fire
   if(formKey!==shapeKey){shapeKey=formKey;map=geometry(c,angle,wet)}
   const key=[c.seed,c.glaze,c.fire,wet].join('.')
   if(key!==matKey){matKey=key;mat=enamel(c,wet);baseTex=mat.getContext('2d').getImageData(0,0,U,V).data;rev=-1}
   if(rev!==c.marks.length||dirty){
    layer??=tile(U,V,true)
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
  bake.destroy=()=>{handmade?.destroy();SceneRaster.release(out.canvas,layer?.canvas,mat)}
  return bake
 }
 // Cache the opening once per shelf view. It can lean, turn oval or
 // have a thumbprint in it. Tea must stop at the inside of that same lip.
 function aperture(b){
  const clip=new Path2D()
  let l=W,r=0,t=H,d=0
  for(let y=0;y<H;y++){
   const line=y*W
   for(let x=0;x<W;x++){
    if(b.face[line+x]<3)continue
    const start=x
    while(x<W&&b.face[line+x]>=3)x++
    clip.rect(start,y,x-start,1)
    l=min(l,start);r=max(r,x);t=min(t,y);d=y+1
   }
  }
  return l<r?{clip,x:(l+r)/2,y:(t+d)/2,rx:(r-l)/2,ry:(d-t)/2}:null
 }
 function tea(g,b,fill){
  if(!fill||b.rr<7)return
  const col=typeof fill==='string'?fill:fill.color
  const level=limit(fill.level??1)
  if(!col||!level)return
  const {rr,box:{top,angle},mouth}=b
  const r=mouth?mouth.rx*1.04:rr-1,e=mouth?mouth.ry:r*angle
  if(r<=1||e<=1||b.box.cx&&!mouth)return
  const y=(mouth?.y??top)+e*(1.78*(1-level)+.1)
  g.save()
  if(mouth){g.clip(mouth.clip);g.translate(mouth.x-C,0)}
  else{g.beginPath();g.ellipse(C,top,r,e,0,0,tau);g.clip()}
  oval(g,C,y,r,e,col)
  oval(g,C,y,r,e,gradient(g,y-e,e*2,'#280d166b','#31141003','#ffd05153'))
  oval(g,C,y,r-.7,e-.7,'#f8ebafa0',1.65)
  g.beginPath();g.ellipse(C,y,r*.89,e*.82,0,.22,1.22);g.lineWidth=1.85;g.strokeStyle='#fff4b9b3';g.stroke()
  g.restore()
 }
 // Throwing and additions share one coordinate system. Project the bail
 // along a meridian; when the wheel turns, it passes behind the far wall.
 function finishParts(g,c,{box,mat,atlas,raw},turn,wet){
  const {R,r,base,angle,a,h,top,width}=box
  const baseTone=(c.grip?atlas?.grip:atlas?.foot)||raw
  const color=baseTone?'#'+baseTone.slice(0,3).reduce((n,v)=>n*256+round(v),0).toString(16).padStart(6,'0'):wet?'#bc7351':colors[c.glaze]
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
   if(mat&&!wet){
    g.lineWidth=15;g.strokeStyle=g.createPattern(mat,'repeat')
    g.globalAlpha=.41;g.stroke(path)
   }
   g.restore()
   return {width:max(width,(len*.75+width*.25)*abs(cos(turn))+13),depth:0}
  }
  if(!hasDrain(c)||(c.thrown&&c.stage!=='fired'))return {width,depth:0}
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
  if(mat&&!wet){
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
  if(b.grip){
   g.drawImage(b.image,0,0);g.drawImage(b.grip.image,-b.grip.pad,0)
   return {width:b.grip.width,depth:0}
  }
  const fore=c.grip&&sin(turn)<0
  if(fore)g.drawImage(b.image,0,0)
  const part=finishParts(g,c,b,turn,wet)
  if(!fore)g.drawImage(b.image,0,0)
  if(hasDrain(c)&&!c.thrown)clayFloor(g,c,b,turn,wet)
  if(c.kind==='planter'&&part.plate){
   for(let i=0;i<5;i++){
    g.beginPath();g.ellipse(C,part.mid-13+i,part.plate-i,(part.plate-i)*b.box.angle,0,.09,PI-.09)
    g.strokeStyle=i===0?'#fcd694':i===4?'#40201d':c.thrown?'#a85d32':wet?'#b16b40':colors[c.glaze];g.lineWidth=2;g.stroke()
   }
  }
  return part
 }
 // A pot on a shelf is a small copy of the one on the wheel. Its thin ink
 // would break into dots there, so sample the clay and ink the edge again
 // at the size it is seen.
 function reduced(b,ratio){
  const w=max(1,round(b.image.width*ratio)),h=max(1,round(b.image.height*ratio))
  const sizes=b.sizes??=new Map()
  let small=sizes.get(w)
  if(small)return small
  small=document.createElement('canvas');small.width=w;small.height=h
  const g=small.getContext('2d',{willReadFrequently:true})
  // Below a third the crackle is finer than a pixel. Average it.
  g.imageSmoothingEnabled=ratio<.34
  g.imageSmoothingQuality='high'
  g.drawImage(b.image,0,0,w,h)
  const image=g.getImageData(0,0,w,h),{data}=image
  const solid=new Uint8Array(w*h)
  for(let i=0;i<w*h;i++){solid[i]=data[4*i+3]>127?1:0;data[4*i+3]=255*solid[i]}
  // A few pixels left standing on a nearly straight wall read as a thorn.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x,left=solid[i-1],right=solid[i+1]
   if(!solid[i]||solid[i-w]||left&&right)continue
   let tall=1
   while(tall<6&&solid[i+tall*w])tall++
   const inward=left?-1:1,inner=i+inward
   if(!solid[inner]||!solid[inner+inward]||!solid[inner+2*inward])continue
   const straight=solid[inner-4*w]&&solid[inner+(tall+3)*w]
   if(tall>(straight?5:2))continue
   for(let j=0;j<tall;j++)solid[i+j*w]=data[4*(i+j*w)+3]=0
  }
  const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&solid[y*w+x]
  const within=(x,y)=>at(x,y)&&at(x-1,y)&&at(x+1,y)&&at(x,y-1)&&at(x,y+1)
  const ink=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&data.set([49,20,25,255],4*(y*w+x))
  const around=[[-1,0],[1,0],[0,-1],[0,1]]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!at(x,y)||within(x,y))continue
   let wall=false
   for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)wall||=within(x+i,y+j)
   // A handle this thin would be all ink. Line it from the outside.
   if(wall)ink(x,y)
   else for(const [i,j] of around)if(!at(x+i,y+j))ink(x+i,y+j)
  }
  g.putImageData(image,0,0)
  if(sizes.size>=4)sizes.delete(sizes.keys().next().value)
  sizes.set(w,small)
  return small
 }
 function place(g,b,x,bottom,w,h,fill){
  const {rim,top,angle}=b.box
  const scale=min(w/(b.width*2),h/(B-rim+3+b.depth))
  const y=bottom-(B+b.depth)*scale
  const m=g.getTransform?.(),zoom=m?hypot(m.a,m.b):0,ratio=zoom*scale
  const small=ratio>0&&ratio<.8&&reduced(b,ratio)
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.scale(scale,scale)
  if(small){
   const left=-C-b.pad
   let dx=0,dy=0
   if(!m.b&&!m.c){
    // Meet the pixel grid, and carry the tea along with the cup.
    const t=g.getTransform(),X=t.a*left+t.e
    dx=(round(X)-X)/t.a;dy=(round(t.f)-t.f)/t.d
   }
   g.translate(dx,dy)
   g.drawImage(small,left,0,small.width/ratio,small.height/ratio)
  }else g.drawImage(b.image,-C-b.pad,0)
  g.translate(-C,0)
  tea(g,b,fill)
  g.restore()
  const width=b.width*2*scale,footRadius=(b.plate||b.box.r)*scale
  const opening=b.mouth
  return {x:x+((opening?.x??C)-C)*scale,y:y+(opening?.y??top)*scale,
   rx:(opening?.rx??b.rr)*scale,ry:(opening?.ry??b.rr*angle)*scale,
   footRadius,footY:bottom-b.depth*scale-footRadius*angle,
   left:x-width/2,right:x+width/2,width,height:bottom-y-rim*scale}
 }
 const finished=new WeakMap()
 function drawingCopy(c){
  if(c.form?.length&&c.angle!=null&&c.marks)return c
  return {form:patterns.mug.form,seed:1,angle:0,foot:0,lip:0,marks:[],glaze:0,fire:1,...c}
 }
 function still(c,angle=.26){
  let cache=finished.get(c)
  if(!cache)finished.set(c,cache={})
  if(cache[angle])return cache[angle]
  c=drawingCopy(c)
  const b=surface()(c,angle,false,c.angle)
  const spec={image:b.image,box:b.box,rr:b.rr,pad:0,depth:0,width:b.box.width}
  if(c.thrown)spec.mouth=aperture(b)
  if(c.grip||hasDrain(c)){
   const pad=c.grip?92:c.thrown?24:0,l=tile(W+pad*2,H+24)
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
  state.cups??=[]
  state.home??=[]
  state.using??={}
  // Unfinished work from the old wheel keeps its profile, attachments and slip.
  // The old kiln page was a preview. Those pieces still need a real firing.
  if(state.work&&!state.work.thrown){
   const c=state.work=drawingCopy(state.work)
   c.kind??='mug'
   const decorated=['paint','kiln'].includes(state.phase)
   ClayWheel.adopt(c,dimensions(c,.25).h)
   if(decorated){c.stage='bisque';c.water=0;c.legacyCoat=true}
   state.phase=decorated?'glaze':state.phase==='trim'?'trim':'shape'
  }
  // Old saves can be between the first firing and the glaze bench, or
  // have a real glaze load already burning or cooling. Never fire twice.
  if(state.phase==='trim'&&state.work?.trim?.phase==='bisque'){
   state.work.stage='bisque';delete state.work.trim;state.phase='glaze'
  }
  if(state.work?.kiln&&ClayFinish.resume(state.work))state.phase='done'
  let cup=state.work,page='',homeShelf=state.lastShelf==='home'
  const rack=()=>homeShelf?state.home:state.cups
  const initialSlot=()=>limit(homeShelf?state.lastHome||0:state.pick||0,0,max(0,rack().length-1))
  let highlight=initialSlot(),overwrite=-1,inspect=false
  host.innerHTML='<section class="clay-bench"><canvas tabindex="0" aria-label="Potter’s wheel"></canvas><div class="clay-link"></div><div class="clay-swatches"></div><footer><p role="status"></p><div class="clay-tools"></div></footer></section>'
  const $=q=>host.querySelector(q),root=$('.clay-bench'),canvas=$('canvas'),g=canvas.getContext('2d')
  const tray=$('.clay-tools'),swatches=$('.clay-swatches'),link=$('.clay-link'),caption=$('p')
  const painter=surface(),plates={}
  const art=id=>plates[id]??=LeafLight.plate(id,api.art(id),s)
  const calm=!!api.reduced,refined=s.saunaArt==='refined'
  const fx=(name,gain=.65)=>api.fx(name,gain)
  let raf=0,stopped=false,last=-1,t=0,u=0,twirl=false,scene='',topped=false
  let hint='',hide=0,range,menuWidth=0,menuHeight=0,mode,active=null
  const onShelf=()=>page==='shelf'||page==='replace'
  const currentSlot=()=>rack()[highlight]
  const away=i=>!homeShelf&&inUse(s,i)
  const save=()=>api.save()
  const notes=c=>window.PotteryHome?.profile(c)?.note||patterns[c.kind]?.use||'Tea and coffee'
  const nickname=c=>c.name||title(c)
  function say(message,duration=2.3){hint=message;hide=t+duration;messageNow()}
  function messageNow(){
   const v=(t<hide?hint:mode?.prompt?.())||''
   if(caption.textContent!==v)caption.textContent=v
  }
  function button(where,label,action,cls='',enabled=true){
   const b=document.createElement('button')
   b.type='button';b.textContent=label;b.className=cls;b.disabled=!enabled
   b.onclick=()=>{
    if(active!=null)return
    hide=0;action();messageNow()
    if(root.isConnected&&!root.querySelector('input:focus'))canvas.focus({preventScroll:true})
   }
   where.append(b)
   return b
  }
  function mount(page){
   const env={s,api,c:cup,state,root,canvas,g,tray,swatches,link,caption,button,say,save,fx,wheel,chamber,art,
    get range(){return range},calm,refined,painter,surface,dimensions,assemble,shadow,tile,oval,rect,glow,gradient,
    C,B,W,H,U,V,limit,mod,tau,glazes,colors,pigments,patterns,kinds,title,
    spin(on){twirl=on},
    reshape(){
     if(page==='trim'&&cup.trim?.phase==='wire'&&!cup.trim.travel){
      delete cup.trim;delete cup.floor;go('shape')
     }
    },
    shelf:()=>go('shelf'),reclaim:fresh,
    next(){go(({shape:'trim',trim:'glaze',glaze:'done'})[page])}}
   if(page==='shape')return ClayWheel.mount(env)
   if(page==='trim')return ClayTrim.mount(env)
   if(page==='glaze')return ClayFinish.mount(env)
   if(page==='done')return reveal()
   return shelf()
  }
  function go(dest){
   mode?.destroy?.();mode=null;hide=0;active=null;twirl=false
   if(dest==='shelf')inspect=false
   page=dest;root.dataset.page=page
   canvas.setAttribute('aria-label',({shelf:'Pottery shelf',replace:'Select a piece to retire to the journal.',done:'Turn the fired piece by dragging or using the arrow keys.'})[page]||'Potter’s wheel')
   for(const box of [tray,link,swatches])box.replaceChildren()
   if(!onShelf()&&!inspect)state.phase=dest
   layout()
   mode=mount(page)
   messageNow()
   if(root.isConnected)canvas.focus({preventScroll:true})
   save()
  }
  // Looking at the wheel alone shouldn't leave an unfinished pot at the kiln.
  const untouched=()=>state.phase==='shape'&&ClayWheel.untouched(state.work)
  function fresh(){
   inspect=false
   cup=state.work=ClayWheel.start(freshClay(),state.clayBody??1)
   fx('drop',.5)
   go('shape')
  }
  function resume(){
   if(!state.work)return fresh()
   inspect=false;cup=state.work
   go(state.phase||'shape')
  }
  function storePiece(i){
   const old=rack()[i]
   if(old)window.PotteryBook?.record(s,old,true)
   cup.name=cup.name?.trim()||title(cup)
   seat(state,i,cup)
   state.lastShelf=homeShelf?'home':'cups'
   if(homeShelf)state.lastHome=i
   highlight=i;state.work=null;delete state.phase
   if(!homeShelf)window.Mementos?.fired(s,api)
   window.PotteryBook?.record(s,cup)
   fx('mug',.61);go('shelf')
   say(nickname(cup)+' · '+notes(cup),4)
  }
  function install(c){
   if(drink(c)){
    state.pick=highlight
    window.Mementos?.fired(s,api)
   }else{
    state.using[slot(c)]=highlight
    state.lastHome=highlight
   }
   state.lastShelf=homeShelf?'home':'cups'
   save()
  }
  function use(c){
   if(c.kind==='studio'){
    if(inspect)go('shelf')
    else{inspect=true;cup=c;go('done')}
    return
   }
   const brew=drink(c)&&s.room==='sauna'
   if(brew&&!TeaLife.canBrew(s,{toast:message=>say(message,2.5)}))return
   install(c);api.close()
   if(brew)api.act('teaKettle',{carryingTea:true})
   else api.toast(notes(c))
  }
  function reveal(){
   if(inspect)cup=drawingCopy(cup)
   const original=cup.angle||0
   const underside=cup.footprint&&ClayTrim.underside?.({c:cup,g,tile,art,glow,oval,rect,gradient,shadow})
   let p=null,spin=0,display,turn,foot=false
   function keep(){
    if(inspect){use(cup);return}
    homeShelf=!drink(cup)
    if(rack().length>=6){overwrite=-1;go('replace')}
    else storePiece(rack().length)
   }
   if(inspect)button(link,'‹ Shelf',()=>go('shelf'))
   else{
    const field=document.createElement('input')
    field.type='text';field.className='clay-name';field.maxLength=26;field.value=cup.name||''
    field.placeholder='Name this '+title(cup).toLowerCase()
    field.setAttribute('aria-label',field.placeholder)
    field.oninput=()=>{cup.name=field.value}
    field.onchange=save
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)field.blur()}
    swatches.append(field)
   }
   const hints=[inspect&&cup.name,cup.coatNames||glazes[cup.glaze],cup.firing||kilns[cup.fire]].filter(Boolean)
   const details=[hints.join(' · '),...new Set(cup.notes||[]),notes(cup)]
   let info=0
   if(!inspect){fx('chime',.45);fx('mug',.38);say('Turn the piece to choose the front.',2.5)}
   const label=button(tray,'Firing notes',()=>{
    info=(info+1)%details.length
    label.textContent=!info?'Firing notes':info===details.length-1?'Glaze':'Next note'
   })
   if(underside)button(tray,'Flip',()=>{
    fx('cloth',.47);foot=!foot;spin=0
    canvas.setAttribute('aria-label',foot?'Underside. Turn to read the seal.':'Fired piece. Drag to turn it.')
   })
   const there=inspect&&!drink(cup)&&fitted(s,slot(cup))===cup
   if(!inspect||cup.kind!=='studio'&&!there)button(tray,inspect?(drink(cup)?'Brew tea':'Use at home'):'Keep on shelf',keep,'fire')
   const rotate=d=>{cup.angle=mod(cup.angle+d,tau)}
   return {
    prompt:()=>details[info],
    down(q){p=q;spin=0},
    move(q){if(p){spin=limit((q.x-p.x)*.011,-.4,.4);rotate(spin);p=q}},
    up(){p=null},cancel(){p=null;spin=0},
    key(e){
     if(e.key==='Enter'){keep();return true}
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){rotate(e.key==='ArrowLeft'?-.16:.16);return true}
    },
    paint(dt){
     if(!p&&abs(spin)>.001){rotate(spin*dt*25);spin*=exp(-dt*7)}
     ClayTrim.fromAbove(canvas,!!foot)
     if(foot){show('');underside();return}
     wheel()
     if(!display||turn!==cup.angle){
      display=painter(cup,.26,false,cup.angle,true)
      turn=cup.angle
     }
     const b=display
     const k=min(1,(range.width-24)/(b.box.width*2+(cup.grip?144:0)))
     const r=(cup.footR||b.box.r)*k
     shadow(g,485,355-r*.26+3,r*1.38,.27)
     g.save();g.translate(480,355);g.scale(k,k);g.translate(-C,-B)
     assemble(g,cup,b,cup.angle,false);g.restore()
    },
    destroy(){ClayTrim.fromAbove(canvas,false);underside?.destroy?.();if(inspect)cup.angle=original}
   }
  }
  function shelf(){
   const replacing=page==='replace'
   let press
   function prompt(){
    if(currentSlot()&&away(highlight))return nickname(currentSlot())+' · In use'
    if(replacing)return overwrite<0?'Choose a piece to retire to the journal.':'Retire '+nickname(currentSlot())+' to the journal?'
    if(!rack().length)return homeShelf?'A shelf for pieces you bring home.':'A shelf for tea and coffee cups.'
    const c=currentSlot()
    return nickname(c)+' · '+notes(c)+(fitted(s,slot(c))===c?(homeShelf?' · In use':' · Selected'):'')
   }
   function choose(i){
    if(!rack()[i])return
    highlight=i;hide=0;fx('mug',.5)
    if(replacing)overwrite=away(i)?-1:i
    else if(homeShelf)state.lastHome=i
    else if(!away(i))install(currentSlot())
    controls()
   }
   function controls(){
    link.replaceChildren();tray.replaceChildren()
    if(replacing){
     button(link,'‹ Piece',()=>go('done'))
     button(tray,'Retire & keep',()=>storePiece(overwrite),'fire',overwrite>=0)
     return
    }
    button(link,state.work&&!untouched()?'Continue':'Wheel',resume)
    for(const home of [false,true]){
     const b=button(tray,home?'Home':'Cups',()=>{
      homeShelf=home;state.lastShelf=home?'home':'cups'
      highlight=initialSlot();controls();save()
     })
     b.setAttribute('aria-pressed',String(homeShelf===home))
    }
    if(currentSlot()&&!away(highlight)){
     button(tray,'Look',()=>{inspect=true;cup=currentSlot();go('done')})
     const there=!drink(currentSlot())&&fitted(s,slot(currentSlot()))===currentSlot()
     if(currentSlot().kind!=='studio'&&!there)button(tray,homeShelf?'Use at home':'Brew tea',()=>use(currentSlot()),'fire')
    }
   }
   controls()
   return {prompt,paint:cabinet,
    down(q){press=q},
    up(q){
     if(!press||hypot(q.x-press.x,q.y-press.y)>22)return
     const i=slots().findIndex(([x,y])=>abs(x-q.x)<117&&q.y>y-148&&q.y<y+42)
     if(i!==-1)choose(i)
    },
    key(e){
     const k=e.key.toLowerCase()
     if('123456'.includes(k))choose(+k-1)
     else if(k==='n'&&!replacing)resume()
     else if(k==='enter'&&!e.repeat){
      if(replacing){if(overwrite>=0)storePiece(overwrite);else choose(highlight)}
      else if(away(highlight))return true
      else if(currentSlot())use(currentSlot())
      else resume()
     }else if(k.startsWith('arrow')){
      const dy=range.tall?2:3
      const step={arrowup:-dy,arrowdown:dy,arrowleft:-1,arrowright:1}[k]||0
      if(rack().length)choose(mod(highlight+step,rack().length))
     }else return false
     return true
    }}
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
   // The fern, ivy and flue hang from the top of the picture, so keep it at
   // the top of the window until there's too much bench left over below.
   topped=height*sc>h*.7
   canvas.style.alignSelf=topped||scene==='claykiln'?'start':''
   range={width,height,x:(960-width)/2,tall,sc}
   g.setTransform(canvas.width/width,0,0,canvas.height/height,-range.x*canvas.width/width,0)
   g.imageSmoothingEnabled=false
  }
  function point(ev){
   const r=canvas.getBoundingClientRect()
   return {x:(ev.clientX-r.left)/r.width*range.width+range.x,y:(ev.clientY-r.top)/r.height*range.height}
  }
  // The painting on show. The kiln's arch runs off its top edge, so a tall
  // window keeps it at the top and builds more brick underneath.
  function show(id){
   if(scene===id)return
   scene=id
   canvas.style.alignSelf=topped||id==='claykiln'?'start':''
  }
  // A tall window sees more of the wall above and below. Carry on whole boards
  // or courses of brick from an unlit stretch of the same painting, given here
  // as x, y, width and height in it.
  const timbers={
   claywheel:[[430,244,565,68]],
   clayshelf:[[492,431,786,75]],
   claykiln:[[318,299,639,74],[318,224,639,73]]
  }
  function carryOn(g,below,gap,w){
   const rows=timbers[scene]
   if(!rows)return 0
   const plate=art(scene),ox=round(range.x*4/3),brick=scene==='claykiln'
   if(!plate)return 0
   function course(y,k){
    const [x,top,wide,high]=rows[k%rows.length],from=brick?0:-(k*173%wide)
    for(let at=from,i=0;at<w;at+=wide,i++){
     g.save();g.translate(i%2?at+wide:at,y);if(i%2)g.scale(-1,1)
     g.drawImage(plate,x,top,wide,high,0,0,wide,high);g.restore()
    }
    return high
   }
   // Finish the bricks, or the patches of sun, that the edge cuts through.
   // The front of the wheel's bench is plain there already.
   const bit=brick?22:below&&scene==='claywheel'?0:26
   if(below){
    for(let y=brick?bit:0,k=0;y<gap;k++)y+=course(y,k)
   }else for(let y=0,k=0;y<gap;k++){y+=rows[k%rows.length][3];course(-y,k)}
   if(!bit)return 1
   g.save();g.beginPath()
   for(let x=0;x<w;x+=2){
    const d=brick?bit:bit-10+2*round(3*sin(x*.043)+2*sin(x*.117+2)+sin(x*.31))
    g.rect(x,below?0:-d,2,d)
   }
   g.clip();g.scale(1,-1)
   g.drawImage(plate,ox,below?720-bit:0,w,bit,0,below?-bit:0,w,bit)
   g.restore()
   if(brick&&below)rect(g,0,bit-2,w,5,'#1b0a0cd0')
   return brick?2:1
  }
  function slots(){
   return Array.from({length:6},(_,i)=>range.tall?[342+i%2*276,214+floor(i/2)*180]:[207+i%3*273,214+floor(i/3)*180])
  }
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
  function flues(){
   const {oval:disc,line,dot,noise}=SceneRaster.pens(g),fire=cup.fire
   const heat=0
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
   show('clayshelf')
   const shelf=art('clayshelf')
   if(range.tall){
    g.drawImage(shelf,0,0,960,540)
    g.drawImage(shelf,0,240*4/3,1280,300*4/3,0,420,960,300)
    // The painted ends and their brackets are out past the edges. Bring them
    // in, both from the shaded end, so the boards still rest on something.
    const l=range.x,r=l+range.width,end=[[-93,2.6],[-93,13.6],[-112.5,13.6],[-112.5,27.4],[-101.1,27.4],[-101.1,46.9],[-119.4,51],[-105.6,57.3],[-96.5,68.8],[-92.4,83.7],[-92.4,125],[10.3,125],[10.3,2.6]]
    for(const [from,y] of [[262,196.5],[506,379.5],[506,559.5]])for(const q of [1,-1]){
     g.save();g.translate(q>0?r:l,y);g.scale(q,1)
     g.beginPath();for(const at of end)g.lineTo(...at);g.clip()
     g.drawImage(shelf,1116,from,164,166,-123,0,123,124.5);g.restore()
    }
   }else g.drawImage(shelf,0,0,960,540)
   slots().forEach(([x,y],i)=>{
    const c=rack()[i]
    if(!c)return
    const chosen=i===(page==='replace'?overwrite:highlight)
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
    if(!away(i)){
     // Low enough to stand clear of the shelf above.
     const h=137,w=190,b=still(c)
     shadow(g,x+18,y-5,w*.53,.12)
     place(g,b,x,y,w,h)
    }
    if(refined){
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
   show('claywheel')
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
   show('claykiln')
   g.drawImage(art('claykiln'),0,0,960,540)
   if(refined)flues()
   glow(g,480,407,345,'#ffa52a27')
   for(let i=0;i<7;i++){
    const n=sin(i*10.5+u*7)
    glow(g,280+i*67,468+n*3,30+9*n,'#ff8e2966')
   }
  }
  function key(e){
   if(e.key==='Tab'||e.target?.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return false
   if(active!=null||e.repeat&&!e.key.startsWith('Arrow'))return e.key!=='Escape'
   return mode?.key?.(e)
  }
  function release(e){mode?.keyup?.(e)}
  function cancel(){
   active=null;mode?.cancel?.();last=-1;save()
  }
  canvas.onpointerdown=e=>{
   if(active!==null||e.button!==0)return
   e.preventDefault();canvas.focus({preventScroll:true});hide=0;active=e.pointerId
   canvas.setPointerCapture(active)
   mode?.down?.(point(e),e)
  }
  canvas.onpointermove=e=>{
   if(active===e.pointerId||active===null&&!e.buttons)mode?.move?.(point(e),e)
  }
  canvas.onpointerup=e=>{
   if(active!==e.pointerId)return
   active=null;mode?.up?.(point(e),e)
  }
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(active===e.pointerId)cancel()}
  function visibility(){if(document.hidden)cancel()}
  function frame(now){
   if(stopped)return
   raf=requestAnimationFrame(frame)
   if(document.hidden){last=-1;return}
   if(now-last<1000/65&&last!==-1)return
   const dt=last===-1?0:limit((now-last)/1000,0,.12)
   last=now;t+=dt;if(!calm)u+=dt
   if(menuWidth!==(root.clientWidth||innerWidth)||menuHeight!==(root.clientHeight||innerHeight)){
    // A rotation or browser bar resize changes the coordinate system.
    // Never feed the next position into the old drag as a huge pull.
    if(active!=null)cancel()
    layout()
   }
   mode?.paint?.(dt,t);messageNow()
  }
  if(entry==='shelf'||entry==='kiln'&&!state.work)go('shelf')
  else resume()
  window.Scene?.beyond?.(root,canvas,14,6,carryOn)
  if(entry==='kiln'&&!state.work)say('The kiln is cold. Start a piece at the wheel.',3)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',visibility)
  document.addEventListener('keyup',release)
  frame(performance.now())
  return {key,destroy(){
   stopped=true;cancelAnimationFrame(raf);mode?.cancel?.();mode?.destroy?.()
   if(untouched()){state.work=null;delete state.phase}
   save()
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',visibility)
   document.removeEventListener('keyup',release)
   painter.destroy();SceneRaster.release(...Object.values(plates),canvas)
  }}
 }
 return {assets,draw,drawAt,open,selected,held,inUse,name,home,fitted,slot,place,still,model:{blank,fit,seat,dimensions,surface,assemble}}
})()
