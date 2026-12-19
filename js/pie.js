/* A hand-shaped round on a 1-unit pixel grid. The surface is registered to
   the crust, so blisters, cheese and toasted patches turn with the peel. */
window.PizzaPie=(()=>{
 'use strict'
 const R=106,W=R*2,N=W*W,TAU=Math.PI*2
 const clamp=x=>x<0?0:x>1?1:x
 const lerp=(a,b,t)=>a+(b-a)*t
 const smooth=t=>t*t*(3-2*t)
 const curve=t=>smooth(clamp(t))
 const surface=w=>{
  const c=document.createElement('canvas')
  c.width=c.height=w
  return c.getContext('2d')
 }
 function generator(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 }

 // Every temperature row has the same ink, shadow, midtone, light and
 // specular stops. Palettes are precomputed so a turn can be painted live.
 function ramp(...rows){
  const stops=rows.map(r=>r.split(' ').map(v=>parseInt(v,16)))
  const table=new Uint32Array(65*16)
  for(let k=0;k<=64;k++){
   const h=k/40,i=h<.5?0:h<1?1:h<1.28?2:3
   const t=clamp(i<2?h*2-i:i===2?(h-1)/.28:(h-1.28)/.32)
   for(let j=0;j<16;j++){
    const u=Math.min(3,Math.floor(j/3.75))
    const blend=(rgb,n)=>lerp(rgb[u]>>n&255,rgb[u+1]>>n&255,j/3.75-u)
    const channel=n=>Math.round(lerp(blend(stops[i],n),blend(stops[i+1],n),t))
    table[k*16+j]=(255<<24)|(channel(0)<<16)|(channel(8)<<8)|channel(16)
   }
  }
  return table
 }
 const dough=ramp(
  '753e30 b77545 eac089 ffe0aa fff5d6',
  '662825 ac502a e99544 ffc460 ffe9a4',
  '461620 8e301c da6121 f6a038 ffdb7a',
  '281220 641f19 a23719 d36c26 ffac40',
  '140d19 27121b 461a19 612417 973a17')
 const tomato=ramp(
  '681626 a4231b d53919 f65b22 ffaf4d',
  '611123 99151a cf2c14 f55718 ffbd45',
  '4e1124 871d16 c12a13 e94816 ffab37',
  '370f21 60131b 962215 cd3411 f8831c',
  '180d19 31101a 571516 8e2711 c93e10')
 const heirloom=ramp(
  '742513 bc5515 ed8818 ffbb29 ffed85',
  '681818 ad4010 e27511 ffae1c ffe275',
  '53171a 9e2f0b d45a0e ff8b12 ffd45c',
  '40131a 802510 b3410c db6d15 fca934',
  '21131a 411320 733221 a74010 dc751a')
 const milk=ramp(
  'a84e2c d99553 f9d994 fff2c4 ffffe5',
  '983621 de7325 ffbd4b ffe98a fffbbc',
  '8d2919 cb4d10 fe9920 ffd751 fff4a1',
  '641b16 a3360e e96a12 fbb62c ffe273',
  '29121b 501b15 812b11 c85210 f69d26')

 function flour(R=106,W=R*2,N=W*W){
  const random=generator(481)
  const grid=Float32Array.from({length:4096},()=>random()-.5)
  const at=(x,y)=>grid[((x&63)<<6)+(y&63)]
  function noise(x,y,z){
   x/=z;y/=z
   const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j)
   return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
  // Each curd has a rounded high point. The pool grows as it heats up.
  const curd=new Float32Array(N).fill(-2),foamy=new Float32Array(N)
  const freckles=new Float32Array(N)
  function dab(x,y,r,w,angle,fn){
   const co=Math.cos(angle),si=Math.sin(angle)
   for(let v=Math.max(0,Math.floor(y+R-r-2));v<=Math.min(W-1,y+R+r+2);v++)
    for(let u=Math.max(0,Math.floor(x+R-r-2));u<=Math.min(W-1,x+R+r+2);u++){
     const dx=u-R+.5-x,dy=v-R+.5-y
     const a=(dx*co+dy*si)/r,b=(dy*co-dx*si)/w
     const d=a*a+b*b
     if(d<=1)fn(v*W+u,Math.sqrt(d),dx,dy)
    }
  }
  for(const [n,rad,offset] of [[1,0,0],[7,33,.22],[12,62,0]]){
   for(let j=0;j<n;j++){
    const a=j/n*TAU+offset+random()*.19,d=rad+random()*9-4
    const r=29+random()*9
    dab(d*Math.cos(a),d*Math.sin(a),r,r*(.68+random()*.29),random()*TAU,
     (k,t,dx,dy)=>{curd[k]=Math.max(curd[k],1-t*2);if(t<.55)foamy[k]=Math.max(foamy[k],(dx-dy)/r)})
   }
  }
  // Small air pockets swell in the cornicione. The thin tops char first.
  for(let i=0;i<620;i++){
   const rim=i<240,a=random()*TAU,d=rim?83+random()*14:Math.sqrt(random())*79
   const r=.75+random()**3*(rim?3.8:5.4),amount=.34+.85*random()
   dab(Math.cos(a)*d,Math.sin(a)*d,r,.57*r+random()*r*.42,random()*TAU,
    (k,t,dx,dy)=>{
     freckles[k]=Math.max(freckles[k],(1-t*t)*amount)
     foamy[k]+=(dx-dy)/r*.63
    })
  }
  const radius=new Float32Array(N),rim=new Float32Array(N),grain=new Float32Array(N)
  const light=new Float32Array(N),wash=new Float32Array(N),swirl=new Float32Array(N)
  const sector=new Uint8Array(N),blend=new Float32Array(N),exposure=new Float32Array(N)
  for(let k=0;k<N;k++){
   const x=k%W-R+.5,y=(k/W|0)-R+.5,r=Math.sqrt(x*x+y*y),a=Math.atan2(y,x)
   const rough=noise(x,y,4.4),soft=noise(x,y,12),fine=noise(x,y,2.2)
   const irr=1.03*Math.sin(a*3-1)+1.22*Math.sin(a*5+.3)+.58*Math.sin(a*12+1)
   radius[k]=r-irr-1.5*rough-1.1*soft-.45*fine
   rim[k]=r-82-irr-1.6*Math.sin(a*8)-2.3*noise(x+43,y,8)-1.8*fine
   light[k]=(x-y)/Math.max(1,r)*.7
   wash[k]=1.4*soft+1.1*rough+.72*fine
   grain[k]=random()-.5
   curd[k]+=.42*rough+.22*fine+grain[k]*.11
   swirl[k]=Math.sin(r*.54-a*2+.83*soft)
   // Heat travels inwards from the side facing the fire. Interpolate
   // across the diagonal seams and average all four readings at the core.
   const q=(a/TAU*4+6)%4
   sector[k]=q|0
   blend[k]=curve((q-sector[k]-.2)/.6)
   exposure[k]=curve(r/58)
  }
  return {radius,rim,grain,light,wash,swirl,sector,blend,exposure,foamy,freckles,curd}
 }

 let maps,tile,bitmap,pixels,side,sideMap,edgePixels,key=''
 const ink=0xff211424
 function bake(h,sauce,cheese,profile,gold){
  const stamp=(gold?'g':'')+(sauce?'s':'')+(cheese?'c':'')+(profile?'p':'')+h.join(',')
  if(key===stamp)return
  if(!maps){
   maps=flour()
   tile=surface(W)
   bitmap=tile.createImageData(W,W)
   pixels=new Uint32Array(bitmap.data.buffer)
  }
  if(profile&&!side){
   side=surface(W)
   sideMap=side.createImageData(W,W)
   edgePixels=new Uint32Array(sideMap.data.buffer)
  }
  const {radius,rim,grain,light,wash,swirl,sector,blend,exposure,foamy,freckles,curd}=maps
  const mean=(h[0]+h[1]+h[2]+h[3])*.25
  for(let k=0;k<N;k++){
   const r=radius[k]
   if(r>101)continue
   if(r>99.5){
    pixels[k]=ink
    if(profile)edgePixels[k]=ink
    continue
   }
   const q=sector[k],n=grain[k],m=wash[k],b=foamy[k],f=freckles[k],sun=light[k]
   const near=lerp(h[q],h[(q+1)%4],blend[k])
   const heat=clamp((lerp(mean,near,exposure[k])+m*.053*mean)/1.6)*1.6
   // From the oven door the front lip rises above the stone. Continue
   // the irregular edge, freckles and browning around to the underside.
   if(profile&&r>62){
    const lightness=6.8-6.4*curve((r-88)/11)+1.95*m+2.8*n-9*f*curve(heat)
    edgePixels[k]=dough[(Math.round(heat*40)<<4)+Math.round(clamp(lightness/15)*15)]
   }
   let mat=dough,v
   const edge=rim[k]
   if(edge>=0){
    const u=clamp(edge/(edge+100-r)),p=2*u-1
    v=11.2-8.4*p*p+sun*p*4.6+sun*1.4+(m+n*.5)*2.6+b*2
    if(r>97)v-=2.7
    const spots=curve((heat-.56)/.44)*f
    v-=spots*9+Math.max(0,heat-1)*5
    if(spots+.69*(heat-1)+n*.18>.72){pixels[k]=spots>.91?0xff191124:0xff1b163d;continue}
   }else{
    v=9+sun*.6+1.55*m+n*.84+Math.min(0,-edge-9)*.5
    if(sauce){
     mat=gold?heirloom:tomato
     v=8+3.5*m+n*2+1.85*swirl[k]+1.6*b
     if(edge>-3)v-=4
     if(n>.46&&m>.25)v+=4
    }
    if(cheese){
     const melt=curve((heat-.05)/.67)
     const thick=curd[k]+melt*.48+Math.min(0,-edge-6)*.17
     if(thick>0){
      mat=milk
      v=9.5+m*2.6+n*.84+b*3+Math.min(1,thick)*2.92
      if(thick<.13)v-=4.4
      else if(thick<.2)v+=1
      v-=f*(2+9*curve((heat-.43)/.53))+Math.max(0,heat-1)*8
      if(n>.42&&m>.22)v+=3
     }else if(thick>-.105)v-=3
    }
   }
   pixels[k]=mat[(Math.round(heat*40)<<4)+Math.round(clamp(v/15)*15)]
  }
  tile.putImageData(bitmap,0,0)
  if(profile)side.putImageData(sideMap,0,0)
  key=stamp
 }

 // The stretched skin lives on a slightly larger board than the old
 // round. Leave room for a long pull, the ink line and the contact shadow.
 const D=112,B=D*2,L=B*B,steps=512
 let food
 function field(){
  const a=flour(D,B,L)
  const floats=()=>new Float32Array(L)
  const arc=floats(),dist=floats(),fold=floats(),margin=floats(),border=floats()
  const thin=floats(),hole=floats(),light=floats()
  const sauce=floats(),drag=floats(),pulp=floats(),shred=floats(),face=floats(),milkPool=floats()
  const top=surface(B),lip=surface(B),cast=surface(B)
  const frame=top.createImageData(B,B),edge=lip.createImageData(B,B),shade=cast.createImageData(B,B)
  for(let i=0;i<L;i++){
   const x=i%B-D+.5,y=(i/B|0)-D+.5,r=Math.sqrt(x*x+y*y),angle=Math.atan2(y,x)
   dist[i]=r
   arc[i]=(angle/TAU+1)%1*steps
   // Stretched gluten runs out to the edge in wavering strands.
   // A few finer folds cross the large, uneven ridges left by fingers.
   const lo=angle*29+.6*Math.sin(angle*12+1)
   fold[i]=Math.sin(angle*46+a.wash[i]*.67+r*.035+.7*Math.sin(lo))+
    .61*Math.sin(lo-r*.093)+.49*Math.sin(angle*81+r*.115)
  }
  shred.fill(-3);sauce.fill(-2);hole.fill(20)
  return {...a,dist,arc,fold,margin,border,thin,hole,sun:light,
   sauce,drag,pulp,shred,face,milkPool,sauced:[],grated:[],melting:new Uint8Array(L),
   contour:new Float32Array(steps),top,lip,cast,frame,edge,shade,
   pixels:new Uint32Array(frame.data.buffer),side:new Uint32Array(edge.data.buffer),
   shadow:new Uint32Array(shade.data.buffer),dirty:true,full:true,
   x0:B,y0:B,x1:0,y1:0}
 }
 // A point on the skin remembers the last spoonful and the shavings
 // above and below it. The small linked lists grow with the handfuls,
 // so we don't need a full-size texture for every gesture.
 function layers(){
  return {sauce:new Uint32Array(L),gold:new Uint8Array(L),lip:new Float32Array(L),top:new Uint32Array(L),
   head:new Uint32Array(L),count:0,capacity:0,high:0}
 }
 function reserve(o,size){
  if(o.capacity>=size)return
  o.capacity=Math.max(size,2*o.capacity,4096)
  for(const key of ['next','z','distance','weight']){
   const Type=key==='next'||key==='z'?Uint32Array:Float32Array
   const buffer=new Type(o.capacity)
   if(o[key])buffer.set(o[key])
   o[key]=buffer
  }
 }
 // Work backwards from the most recent sprinkle. Stop as soon as the
 // cheese at or above this layer is thick enough to cover the pixel.
 // A lone stray shred can't pull a buried pool up through red sauce.
 function cheeseLayer(o,k,melt,noise){
  let width=-1.1,pool=0,last=0
  for(let j=o.head[k];j;j=o.next[j]){
   last=o.z[j]
   width=Math.max(width,o.distance[j]*.53)
   pool+=o.weight[j]
   if(lerp(width,Math.min(1.5,pool*.83)-.53+noise,melt)>0)return last
  }
  return last
 }
 function resetStroke(a,cheese){
  if(cheese){
   a.shred.fill(-3);a.milkPool.fill(0);a.face.fill(0)
   if(a.order){a.order.head.fill(0);a.order.count=0}
   a.grated.length=0
  }else{
   a.sauce.fill(-2);a.drag.fill(0);a.pulp.fill(0)
   if(a.order){a.order.sauce.fill(0);a.order.gold.fill(0)}
   a.sauced.length=0
  }
  a.full=a.dirty=true
 }
 // Compare the old prefix, including coordinates. Appending a new portion
 // only touches the receiving pixels. Undo, replacement and loaded saves
 // use the same path and cannot inherit the previous pie's strokes.
 function add(a,list,old,cheese){
  const stride=a.order?(cheese?5:4):(cheese?4:2),n=list?.length||0
  let prior=old.length/stride
  for(let j=0;j<prior;j++){
   const p=list?.[j],i=j*stride
   if(!p||p.x!==old[i]||p.y!==old[i+1]||cheese&&(p.a!==old[i+2]||p.l!==old[i+3])||
      a.order&&(old[i+stride-1]!==p.z||!cheese&&old[i+2]!==p.gold)){
    prior=0;resetStroke(a,cheese);break
   }
  }
  if(prior===n)return
  for(let j=prior;j<n;j++){
   const p=list[j]
   old.push(p.x,p.y)
   if(cheese){old.push(p.a,p.l);grate(a,p,j)}
   else spread(a,p,list[j-1])
   if(a.order){if(!cheese)old.push(p.gold);old.push(p.z)}
  }
  a.dirty=true
 }
 // A dab or a pinch is typically much smaller than the pie. Retain
 // the painted surface everywhere outside its bounds while preparing.
 function touch(a,x0,y0,x1,y1){
  a.x0=Math.min(a.x0,x0);a.y0=Math.min(a.y0,y0)
  a.x1=Math.max(a.x1,x1+1);a.y1=Math.max(a.y1,y1+1)
 }
 function spread(a,p,b){
  const cx=p.x+D-.5,cy=p.y+D-.5
  const dx=p.x-(b?.x??p.x),dy=p.y-(b?.y??p.y),len=Math.sqrt(dx*dx+dy*dy)
  const moving=len>.1&&len<=15&&(!a.order||p.z===b?.z&&p.gold===b?.gold)
  const co=moving?dx/len:1,si=moving?dy/len:0
  const u0=Math.max(0,Math.floor(cx)-26),u1=Math.min(B-1,Math.ceil(cx)+26)
  const v0=Math.max(0,Math.floor(cy)-26),v1=Math.min(B-1,Math.ceil(cy)+26)
  touch(a,u0,v0,u1,v1)
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){
   const k=v*B+u,x=u-cx,y=v-cy,along=x*co+y*si,across=y*co-x*si
   // Coalesce neighboring dabs without connecting separate lifts.
   const r2=moving&&along<0&&along> -len?across*across:x*x+y*y
   if(r2>676)continue
   const depth=1-r2/529
   a.sauce[k]=Math.max(a.sauce[k],depth)
   if(a.order&&depth+.061*a.wash[k]+.027*a.grain[k]>0){
    const o=a.order,color=p.gold==null?0:p.gold?2:1
    // A second color leaves a shiny lip where it crosses the first.
    const edge=depth+.061*a.wash[k]+.027*a.grain[k]
    o.lip[k]=!o.sauce[k]?2:o.gold[k]!==color?edge:Math.max(edge,o.lip[k])
    o.sauce[k]=p.z||1
    o.gold[k]=color
   }
   // Tomato flecks and tiny glints sit on the track of the spoon.
   // Overlapping passes comb the previous streaks in a new direction.
   if(depth>0){
    // Repeated passes leave a heavier, glossier patch of crushed fruit.
    a.pulp[k]+=Math.min(1,depth*6)
    const path=moving?across+.012*along*along:Math.sqrt(r2)
    const ridge=Math.sin(path*.64+a.wash[k]*.76)+.43*Math.sin(path*.98+a.grain[k])
    a.drag[k]=lerp(a.drag[k],ridge,Math.min(1,depth*1.43))
   }
  }
 }
 function grate(a,p,j){
  const cx=p.x+D-.5,cy=p.y+D-.5,angle=p.a||0
  const co=Math.cos(angle),si=Math.sin(angle),half=Math.max(1,(p.l||8)*.5-1)
  const reach=Math.ceil(half+8),tint=Math.sin(j*75.81)*1.24
  const u0=Math.max(0,Math.floor(cx)-reach),u1=Math.min(B-1,Math.ceil(cx)+reach)
  const v0=Math.max(0,Math.floor(cy)-reach),v1=Math.min(B-1,Math.ceil(cy)+reach)
  const o=a.order
  if(o)reserve(o,o.count+1+(u1-u0+1)*(v1-v0+1))
  touch(a,u0,v0,u1,v1)
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){
   const k=v*B+u,x=u-cx,y=v-cy,along=x*co+y*si
   const across=y*co-x*si+.22*along*along/half*Math.sin(j*2.7)
   const end=Math.max(0,Math.abs(along)-half),r2=end*end+across*across
   if(r2>49)continue
   const r=Math.sqrt(r2),d=1.32-r+.21*a.grain[k]
   // The last intact shaving lies on top. Melted fat, in contrast, adds
   // across neighbors. A narrow channel will close, a bare patch stays bare.
   if(d>0){
    a.face[k]=10.9+tint-across*(co+si*.53)*2.7-end*2.1+a.grain[k]-(d<.25?2.2:0)
   }
   a.shred[k]=Math.max(a.shred[k],d)
   const u2=1-r2/49
   a.milkPool[k]+=u2*u2*u2
   if(o){
    const i=++o.count
    o.distance[i]=d;o.weight[i]=u2*u2*u2;o.z[i]=p.z||2
    o.next[i]=o.head[k];o.head[k]=i
   }
  }
 }
 function tear(a,mark,open){
  const {x,y,r}=mark
  if(!(r>0))return
  const cx=x+D-.5,cy=y+D-.5
  const length=Math.hypot(x,y)||1,co=x/length,si=y/length
  const u0=Math.max(0,Math.floor(cx-r-6)),u1=Math.min(B-1,Math.ceil(cx+r+6))
  const v0=Math.max(0,Math.floor(cy-r-6)),v1=Math.min(B-1,Math.ceil(cy+r+6))
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){
   const k=v*B+u,dx=u-cx,dy=v-cy
   // Tears are stretched along the pull. Keep the opening itself close
   // to the physical radius, so pinching either lip always repairs it.
   const along=dx*co+dy*si,across=dy*co-dx*si
   const gap=Math.sqrt((open?.86:.67)*along*along+(open?1.19:1.27)*across*across)-r+1.12*a.wash[k]+.4*a.grain[k]
   if(open)a.hole[k]=Math.min(a.hole[k],gap)
   else{
    const pull=curve(-gap/r*1.47),strain=Math.sqrt(mark.strength??1)
    a.thin[k]=Math.max(a.thin[k],pull*strain*(.91+.09*Math.sin(across*2.7+.042*along)))
   }
  }
 }
 function form(p){
  const a=food??=field()
  const d=p.dough
  if(a.ready&&a.d===d&&(!d||d.rev!=null&&a.rev===d.rev))return a
  const {contour,arc,dist,radius,margin,border,light,sun,grain,wash,hole,thin,shadow}=a
  let mean=0
  for(let i=0;i<steps;i++){
   contour[i]=d&&window.PizzaDough?PizzaDough.radius(p,i/steps*TAU):100
   mean+=contour[i]
  }
  mean/=steps
  a.flat=curve((mean-46)/40)
  hole.fill(20);thin.fill(0)
  for(const mark of d?.thin||[])tear(a,mark,false)
  for(const mark of d?.holes||[])tear(a,mark,true)
  const width=12.9+7*(1-a.flat)
  for(let k=0;k<L;k++){
   const z=arc[k],i=z|0,r=dist[k]
   const outer=lerp(contour[i],contour[(i+1)%steps],z-i)
   const fuzz=.28*(r-radius[k])+.39*wash[k]+.33*grain[k]
   const gap=outer-r+fuzz
   margin[k]=gap
   border[k]=gap-width+.96*wash[k]+.64*a.fold[k]
   // Cast the contact shadow through the same torn silhouette.
   shadow[k]=gap>0&&hole[k]>0?0xff142754:0
  }
  for(let k=B+1;k<L-B-1;k++){
   const normal=(margin[k-1]-margin[k+1]+margin[k+B]-margin[k-B])*.32
   sun[k]=lerp(light[k],Math.max(-1.17,Math.min(1.17,normal)),curve((width+7-margin[k])/10))
  }
  a.cast.putImageData(a.shade,0,0)
  a.ready=true;a.d=d;a.rev=d?.rev;a.full=a.dirty=true
  return a
 }
 function shadow(ctx,p){
  const a=form(p)
  ctx.save();ctx.imageSmoothingEnabled=false
  ctx.globalAlpha*=.31;ctx.drawImage(a.cast.canvas,-D-1,4-D)
  ctx.globalAlpha*=1.42;ctx.drawImage(a.cast.canvas,-D,2-D)
  ctx.restore()
 }
 // As it melts, the cheese drapes over thick toppings. The raised edge
 // catches the light without showing the face of a buried ingredient.
 function relief(a,o,p){
  const last=p.shreds?.at(-1)?.z
  const pieces=last&&p.toppings?.filter(t=>t.z<last&&
   (t.kind==='salami'||t.kind==='mushroom'||t.kind==='trout'))
  const stamp=pieces?.length?JSON.stringify(pieces):''
  if(o.support===stamp)return
  o.support=stamp
  if(!stamp&&!o.rise)return
  a.dirty=a.full=true
  if(!o.rise){o.rise=new Float32Array(L);o.supportZ=new Uint32Array(L)}
  o.rise.fill(0);o.supportZ.fill(0)
  if(!stamp)return
  for(const t of pieces){
   const x=t.x+D-.5,y=t.y+D-.5,r=t.kind==='salami'?11:9
   const left=Math.max(0,Math.floor(x-r-4)),right=Math.min(B-1,x+r+4)
   for(let j=Math.max(0,Math.floor(y-r-4));j<=Math.min(B-1,y+r+4);j++)
    for(let i=left;i<=right;i++){
     const k=j*B+i,u=i-x,v=j-y
     const dist=Math.sqrt(u*u+v*v)+.8*a.wash[k]
     if(dist>r+4)continue
     const bank=curve(1-Math.abs(dist-r)/4)
     o.rise[k]=bank*((u-v)*.20-.25)-.53*curve((r-dist)/6)
     o.supportZ[k]=t.z
    }
  }
 }
 function live(p,h){
  const a=form(p)
  if((p.layerSeq>0)!==!!a.order){
   a.order=p.layerSeq>0?layers():null
   resetStroke(a,true);resetStroke(a,false)
  }
  const o=a.order
  add(a,p.spoon,a.sauced,false)
  add(a,p.shreds,a.grated,true)
  if(o&&h.some(v=>v>.07))relief(a,o,p)
  const wet=Array.isArray(p.spoon),grated=Array.isArray(p.shreds),profile=!!p.profile
  const sauce=wet?p.spoon.length>0:!!p.sauce,cheese=grated?p.shreds.length>0:!!p.cheese
  const sole=profile&&Number.isFinite(p.sole)?Math.round(clamp(p.sole/1.6)*160)*.01:null
  const key=[sole,+!!p.heirloom,+sauce,+cheese,+wet,+grated,+profile,...h].join('/')
  if(!a.dirty&&key===a.key)return a
  const {margin,border,grain,sun,wash,swirl,sector,blend,exposure,foamy,freckles,fold,dist,
   shred,face,milkPool,flat,hole,thin,pixels,side,melting}=a
  const mean=(h[0]+h[1]+h[2]+h[3])*.25
  const sauceColor=p.heirloom?heirloom:tomato
  const patch=!a.full&&key===a.key&&!profile&&!mean&&a.x1>a.x0&&a.y1>a.y0
  const x0=patch?a.x0:0,y0=patch?a.y0:0,x1=patch?a.x1:B,y1=patch?a.y1:B
  if(profile)side.fill(0)
  if(!patch)melting.fill(0)
  if(o){
   o.stamp=null
   if(!patch){o.top.fill(0);o.high=0}
  }
  for(let y=y0;y<y1;y++)for(let k=y*B+x0;k<y*B+x1;k++){
   const gap=margin[k],rip=hole[k]
   let z=0
   if(o){o.top[k]=0;melting[k]=0}
   if(gap<=0||rip<=0){pixels[k]=0;continue}
   if(gap<1.32||rip<.95){
    if(profile&&gap<1.32)side[k]=ink
    pixels[k]=ink;continue
   }
   const q=sector[k],n=grain[k],m=wash[k],b=foamy[k],f=freckles[k],light=sun[k]
   const near=lerp(h[q],h[(q+1)%4],blend[k])
   const heat=clamp((lerp(mean,near,exposure[k])+m*.053*mean)/1.6)*1.6
   const row=Math.round(heat*40)<<4
   if(profile&&gap<40){
    // At the stone the bottom browns independently of the flame. Blend
    // up through the sidewall to meet the quadrant facing the fire.
    const base=sole==null?heat:lerp(heat,sole,curve((21-gap)/16))
    const v=2+5*curve(gap/13)+m*2+n*3-9*f*curve(base)-4*curve((base-1)/.41)
    side[k]=dough[(Math.round(base*40)<<4)+Math.round(clamp(v/15)*15)]
   }
   const inner=border[k],thinness=thin[k]
   let mat=dough,v
   if(inner<0){
    const u=clamp(1-gap/(gap-inner)),w=2*u-1
    const hump=11.37-7.35*w*w+light*w*4+light*1.37
    const ball=5.3+6.3*curve(gap/21)+light*(1.3+3.5*u)
    const stretch=fold[k]*curve(flat+.18)*.56
    v=lerp(ball,hump,flat)+stretch+(m+n*.52)*2.26+2.24*b
    if(gap<3.1)v-=2.28
    const char=curve((heat-.53)/.44)*f
    v-=char*9.6+Math.max(0,heat-1)*5
    if(char+.69*(heat-1)+n*.18>.74)v=.2
   }else{
    const fiber=fold[k]*curve((dist[k]-21)/60)
    v=11.3-2.15*flat+light*.87+1.65*m+1.24*n+fiber*.72+b
    v-=curve(1-inner/8)*2.77*flat
    if(n>.43&&m>.03)v+=1.8
    v-=f*curve((heat-.4)/.7)*6.5
   }
   if(sauce&&inner>-.1){
    const amount=wet?a.sauce[k]+.061*m+.027*n:1
    if(amount>0){
     if(o)z=o.sauce[k]||1
     mat=o&&o.gold[k]?(o.gold[k]===2?heirloom:tomato):sauceColor
     v=8.06+m*3.21+2.32*n+.59*swirl[k]+1.34*b+1.78*a.drag[k]
     if(a.pulp[k]>9){
      const pool=curve((a.pulp[k]-9)*.10)
      v-=pool*(3.17-.8*m)
      if(a.drag[k]>.69||n>.46)v+=pool*3.35
     }
     const edge=o&&wet?Math.min(amount,o.lip[k]):amount
     if(inner<1.95||edge<.064)v-=3.6
     else if(edge<.16)v+=edge===amount?.71:1.68
     if(n>.46&&m>.13)v+=4.3
     if(f>.45)v-=f*3
    }else if(amount>-.12)v-=2
   }
   if(cheese&&gap>9.45){
    const melt=curve((heat-.07)/.68)
    // Use distances for cold edges and weighted coverage for hot pools.
    // Both are evaluated at the same coordinates throughout the bake.
    const liquid=milkPool[k],width=grated?Math.max(-1.1,shred[k]*.53):a.curd[k]
    const depth=grated?lerp(width,Math.min(1.5,liquid*.83)-.53+m*.17+n*.13,melt):width+.48*melt
    const level=o&&grated&&depth>0?cheeseLayer(o,k,melt,m*.17+n*.13):2
    if(depth>0&&(!o||level>=z)){
     z=level
     mat=milk;melting[k]=1
     const hot=9.5+2.33*m+1.13*n+b*2.9+Math.min(1,depth)*2.82
     const raw=width>0?face[k]:9.66+m*1.5
     v=grated?lerp(raw,hot,melt):hot
     if(depth<.138)v-=2.6+1.7*melt
     else if(depth<.23)v+=1
     v-=f*(1+10*curve((heat-.43)/.53))+Math.max(0,heat-1)*8
     if(n>.42&&m>.22)v+=3
     if(o?.support&&melt>0&&o.supportZ[k]<level)v+=o.rise[k]*melt
    }else if(depth<=0&&depth>-.43+.26*melt&&(!o||!z||o.z?.[o.head[k]]>z))v-=2.6
   }
   if(rip<3.8){
    mat=dough
    v=7.8+3.12*m+n+fold[k]*.82+(rip>2.24?3.32:-3)
    melting[k]=0
   }
   if(o&&mat!==dough){o.top[k]=z;if(z>o.high)o.high=z}
   if(thinness>0&&mat===dough){
    v-=thinness*(5.2+fold[k]*1.29+m)
    pixels[k]=((255-Math.round(109*thinness*(1-curve(heat/.65))))<<24)|(dough[row+Math.round(clamp(v/15)*15)]&0xffffff)
   }else pixels[k]=mat[row+Math.round(clamp(v/15)*15)]
  }
  a.top.putImageData(a.frame,0,0,x0,y0,x1-x0,y1-y0)
  if(profile)a.lip.putImageData(a.edge,0,0)
  a.x0=a.y0=B;a.x1=a.y1=0
  a.key=key;a.full=a.dirty=false
  return a
 }

 // Tiny reusable topping cels. Each ingredient has an unheated and a
 // seared face, with the same geometry as its counterpart in the dish.
 const cels=Object.create(null)
 function sprite(kind,hot){
  const g=surface(32)
  g.translate(16,16)
  function oval(x,y,w,h,color,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,TAU)
   g.fillStyle=color;g.fill()
  }
  function fill(path,color){
   g.fillStyle=color;g.fill(new Path2D(path))
  }
  function line(path,color,width=1){
   g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(path))
  }
  if(kind==='salami'){
   oval(-.3,1.5,12.6,12,'#69211d93')
   oval(0,0,12.3,12.2,hot?'#44141b':'#7b1920')
   oval(.4,-.45,11.4,11.2,hot?'#de4a13':'#f57342')
   oval(.2,-.25,10.45,10.18,hot?'#7e1111':'#b72a24')
   oval(.3,.68,9.81,9.27,hot?'#b7200c':'#da4131')
   oval(-1,2,8.4,7.5,hot?'#cf2a0a':'#e45337')
   const rand=generator(416)
   for(let i=0;i<31;i++){
    const a=i*2.4,d=Math.sqrt(rand())*9.32,x=Math.cos(a)*d,y=Math.sin(a)*d
    const col=hot?(i%3?'#ff6915':'#86100e'):(i%3?'#ffb476':'#b12223')
    oval(x,y,.64+rand()*.85,.62+rand()*.43,col,a)
   }
   line('M-3 -9 Q4 -12 8 -6 M-9 3 L-8 6',hot?'#ff9721':'#ffbe7d',1.4)
   oval(4,-6,1.8,.8,hot?'#ffbd37':'#ffde96',.2)
   oval(5,-4,1,.69,'#ffd984')
  }else if(kind==='mushroom'){
   fill('M-12 2C-13 -13 12 -15 12 1Q10 6 5 5L6 10Q1 14 -5 11L-4 5Q-10 7 -12 2','#652e21a1')
   fill('M-12 1C-12 -14 12 -15 12 0Q11 4 4 4L5 9Q1 12 -5 10L-4 4Q-11 5 -12 1','#5c2520')
   fill('M-11 1C-11 -12 11 -13 11 0Q10 3 4 3L4 9Q1 11 -4 9L-3 3Q-9 4 -11 1',hot?'#a65724':'#d8a162')
   fill('M-9 .5C-8 -10 9 -11 10 0L3 -1L3 9L-3 8L-2 -1Z',hot?'#dc9145':'#ffe2a3')
   fill('M-8 2Q-6 -2 -2 -2L-3 3L-8 2M3 -2Q6 -3 9 1L4 3Z',hot?'#662820':'#945130')
   line('M-4 -6Q3 -10 8 -4 M1 4L2 8',hot?'#ffca60':'#fff6da',1.5)
   line('M-6 1L-4 0 M5 -1L6 1 M0 2V7',hot?'#af5721':'#dd9547')
  }else if(kind==='garlic'){
   // Paper-thin overlapping slices. The germ and tiny translucent rim
   // are lighter than the rest of each chip.
   for(const [x,y,a] of [[-5,-3,.36],[4,-3,-.3],[0,5,1.2]]){
    g.save();g.translate(x,y);g.rotate(a)
    oval(-.5,1,6,8.3,'#72251487')
    oval(0,0,5.7,7.9,hot?'#9b4015':'#b77d48')
    oval(.3,-.4,4.8,6.9,hot?'#eca433':'#f5d68d')
    oval(.4,-.7,4.1,6,hot?'#ffda62':'#fff6c1')
    oval(0,-.5,1.4,3,hot?'#d68923':'#dabe65',.24)
    line('M1 -5L3 -3M-3 0L-2 3',hot?'#ffe9a5':'#fffcec',1.3)
    g.restore()
   }
  }else if(kind==='chili'){
   // Hollow rings, with a few stray cream-colored seeds.
   for(const [x,y,r] of [[-5,-4,7],[5,5,6.4]]){
    g.save();g.translate(x,y)
    for(const [dy,size,w,c] of [[1.3,r,4.4,'#741a1b94'],[0,r,4,'#721118'],[-.5,r,2.9,hot?'#b6160c':'#ef2813'],[-.8,r+.9,1,hot?'#e76a10':'#ff7531']]){
     g.beginPath();g.ellipse(0,dy,size,size*.78,.42,0,TAU)
     g.lineWidth=w;g.strokeStyle=c;g.stroke()
    }
    line('M-2 -5L2 -4M6 1L6 3',hot?'#ef7727':'#ffba61',1.3)
    oval(-1,2,1.4,1,hot?'#eca13b':'#fff4ae',.55)
    oval(3,1,1,1.6,hot?'#cc5f16':'#ffda79',.3)
    g.restore()
   }
   oval(7,-4,1.6,1,'#f4c851',.73)
  }else if(kind==='rosemary'){
   for(const [x,a] of [[-5,-.46],[3,.45]]){
    g.save();g.translate(x,0);g.rotate(a)
    line('M0 14L0 -12','#36251a',2)
    line('M0 11L0 -9','#ae7a32')
    for(let i=0;i<12;i++){
     const y=8-i*1.58,d=i%2?1:-1
     oval(d*2.5,y+1,1.96,4.36,'#2a221a8c',d*.58)
     oval(d*2.7,y,1.62,4.5,hot?'#40401a':'#234628',d*.62)
     oval(d*2.8,y-.5,.94,3.85,hot?'#78701b':'#568138',d*.62)
     oval(d*3.8,y-2.5,.62,1.8,hot?'#b99232':'#b5c85e',d*.65)
    }
    g.restore()
   }
  }else if(kind==='trout'){
   for(const [x,y,a] of [[-4,-4,-.38],[4,2,-.58],[-5,7,-.28]]){
    g.save();g.translate(x,y);g.rotate(a)
    fill('M-8 1L-6 -4L-4 -5L4 -5L8 -2L6 5L0 6L-6 5Z','#753515ab')
    fill('M-8 0L-5 -5L4 -6L8 -3L5 4L-5 4Z',hot?'#902f13':'#b44022')
    fill('M-7 0L-5 -4L4 -5L7 -2L4 3L-6 2Z',hot?'#e16222':'#f37747')
    fill('M-7 0L-4 -4L4 -5L6 -3L-2 -2Z',hot?'#f8a038':'#ffa579')
    for(const n of [-3,0,3])line('M'+n+' -4l-1 4l-2 2',hot?'#ffbb71':'#ffcf98',1.05)
    g.restore()
   }
  }else{
   fill('M0 13Q-1 10 -5 8C-14 1 -6 -8 3 -13C4 -8 17 8 1 11L1 13Z','#422c1680')
   fill('M0 13L-1 9C-14 4 -7 -8 3 -14C3 -9 17 5 1 10L1 13Z',hot?'#263413':'#21422b')
   fill('M0 9C-11 4 -7 -7 2 -12C3 -6 14 5 0 9',hot?'#526314':'#47812c')
   fill('M0 8C-6 4 -9 0 1 -11L-1 -4L-3 0L0 -1Z',hot?'#8d8a1b':'#94c338')
   fill('M2 -9Q7 -1 5 3L2 5L5 1L1 2Z',hot?'#6c8419':'#69a423')
   line('M0 11Q-1 2 2 -10M0 4L-5 -1M1 1L4 -4M0 6L5 2',hot?'#ab9c31':'#b4d948')
   line('M-3 -6L-5 -2',hot?'#c1af40':'#d8f46e',1.5)
  }
  if(hot===2){
   g.globalCompositeOperation='source-atop'
   g.fillStyle='#170d1ac4'
   g.fillRect(-16,-16,32,32)
  }
  return g.canvas
 }
 function garnish(ctx,kind,heat=0){
  if(!cels[kind])cels[kind]=[0,1,2].map(level=>sprite(kind,level))
  const frames=cels[kind],baked=heat>=.81?1:0
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(frames[baked],-16,-16)
  const opacity=baked?curve((heat-1.13)/.46):curve((heat-.25)/.56)
  if(opacity>0){
   ctx.globalAlpha*=opacity
   ctx.drawImage(frames[baked+1],-16,-16)
  }
  ctx.restore()
 }

 // Flecks of butterfat gather at the surface, swell, then split.
 function simmer(ctx,t,h,mean,a){
  const {sector,blend,exposure,curd}=a||maps
  ctx.save()
  const alpha=ctx.globalAlpha
  for(let i=1;i<40;i++){
   const angle=i*2.4,d=Math.sqrt(i)*11.8
   const x=Math.round(Math.cos(angle)*d),y=Math.round(Math.sin(angle)*d)
   const k=a?(y+D)*B+x+D:(y+R)*W+x+R
   if(a?!a.melting[k]:curd[k]<-.12)continue
   const q=sector[k],temp=lerp(mean,lerp(h[q],h[(q+1)%4],blend[k]),exposure[k])
   const phase=(t*(.43+.16*Math.sin(i))+.719*i)%1
   if(temp<.37||temp>1.32||phase>.51)continue
   const r=1+Math.floor(phase*6)
   // A bubble at the edge should never paint over a later spoonful.
   if(a?.order){
    let covered=false
    for(let j=-r-2;j<=1&&!covered;j++)for(let u=-r;u<=r;u++)
     if(a.order.sauce[k+B*j+u]&&!a.melting[k+B*j+u]){covered=true;break}
    if(covered)continue
   }
   ctx.globalAlpha=alpha*curve((temp-.37)/.32)*curve((1.32-temp)/.24)*curve(phase*12)*curve((.51-phase)*18)
   ctx.fillStyle='#c85412ad'
   ctx.fillRect(x-r,y,r*2,1)
   ctx.fillRect(x-r+1,y+1,r*2-2,1)
   ctx.fillStyle='#ffc342'
   ctx.fillRect(x-r+1,y-r+1,r*2-2,r)
   ctx.fillStyle='#fffbdc'
   ctx.fillRect(x-1,y-r,2,1)
   if(phase>.44)ctx.fillRect(x+2,y-r-2,1,1)
  }
  ctx.restore()
 }
 // Store the gesture itself in dough coordinates. Each moving slice
 // clips the same threads and droplets as the intact pie.
 function glaze(ctx,strokes,a,holes){
  if(!strokes?.length)return
  ctx.save()
  if(a){
   ctx.beginPath()
   for(let k=0;k<steps;k+=4){
    const d=a.contour[k]-5,t=k/steps*TAU
    ctx.lineTo(d*Math.cos(t),d*Math.sin(t))
   }
   ctx.closePath();ctx.clip()
   if(holes?.length){
    ctx.beginPath();ctx.rect(-D,-D,B,B)
    for(const {x,y,r} of holes){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU)}
    ctx.clip('evenodd')
   }
  }else{ctx.beginPath();ctx.arc(0,0,93,0,TAU);ctx.clip()}
  ctx.lineJoin=ctx.lineCap='round'
  for(const trail of strokes){
   if(trail.length<2)continue
   for(const [offset,w,color] of [[1.3,3.1,'#8730087c'],[0,2.9,'#cb6306c9'],[-.25,1.76,'#ffab08df'],[-.76,.63,'#ffef97']]){
    ctx.beginPath();ctx.moveTo(trail[0],trail[1]+offset)
    for(let i=2;i<trail.length;i+=2)ctx.lineTo(trail[i],trail[i+1]+offset)
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
   }
   const x=trail.at(-2),y=trail.at(-1)
   ctx.fillStyle='#bc49029f';ctx.beginPath();ctx.ellipse(x,y+.9,2.4,2.5,0,0,TAU);ctx.fill()
   ctx.fillStyle='#ffac0e';ctx.beginPath();ctx.arc(x,y,1.93,0,TAU);ctx.fill()
   ctx.fillStyle='#fff5b3';ctx.fillRect(x-.8,y-1.5,1.22,1.22)
  }
  ctx.restore()
 }
 function place(ctx,{kind,x,y,angle},h,mean){
   const a=(Math.atan2(y,x)/TAU*4+6)%4,q=a|0
   const hot=lerp(mean,lerp(h[q],h[(q+1)%4],curve((a-q-.2)/.6)),curve(Math.hypot(x,y)/56))
   ctx.save()
   ctx.translate(x,y);ctx.rotate(angle||0)
   garnish(ctx,kind,hot)
   ctx.restore()
 }
 // A layer of solid ingredients may be interrupted by a spoonful or
 // pinch. For that group punch the later coverage out of the whole
 // drawing, including flecks, shadows and the translucency of the honey.
 // The uppermost decorations still draw at the viewer's resolution.
 function nextPour(list,z){
  let lo=0,hi=list?.length||0
  while(lo<hi){
   const mid=(lo+hi)>>1
   if(list[mid].z>z)hi=mid
   else lo=mid+1
  }
  return list?.[lo]?.z??Infinity
 }
 function cover(o,z,x0,y0,x1,y1){
  const {mask,stampImage,cut,group,top}=o
  x0=Math.max(0,Math.floor(x0+D));y0=Math.max(0,Math.floor(y0+D))
  x1=Math.min(B,Math.ceil(x1+D));y1=Math.min(B,Math.ceil(y1+D))
  let any=false
  for(let y=y0;y<y1;y++)for(let i=y*B+x0;i<y*B+x1;i++){
   if(top[i]>z){cut[i]=0xff000000;any=true}
   else cut[i]=0
  }
  if(!any)return
  const w=x1-x0,h=y1-y0
  mask.putImageData(stampImage,0,0,x0,y0,w,h)
  group.globalCompositeOperation='destination-out'
  group.resetTransform()
  group.drawImage(mask.canvas,x0,y0,w,h,x0,y0,w,h)
  group.translate(D,D)
  group.globalCompositeOperation='source-over'
 }
 function stack(ctx,pie,a,h,mean){
  const o=a.order,items=[]
  for(const topping of pie.toppings||[])items.push({z:topping.z||Infinity,topping})
  for(let i=0;i<(pie.honey?.length||0);i++)items.push({z:pie.honeyZ?.[i]||Infinity,thread:pie.honey[i]})
  if(!items.length)return
  items.sort((u,v)=>u.z-v.z)
  const paint=(g,item)=>item.topping?place(g,item.topping,h,mean):glaze(g,[item.thread],a,pie.dough?.holes)
  let n=0
  while(n<items.length&&items[n].z<o.high)n++
  if(n){
   if(!o.group){
    o.group=surface(B);o.group.translate(D,D)
    o.mask=surface(B);o.stampImage=o.mask.createImageData(B,B)
    o.cut=new Uint32Array(o.stampImage.data.buffer)
   }
   // A lifted topping can be moved while the dough and surface stay
   // unchanged. Cache by visible geometry as well as by the paint pass.
   const stamp=JSON.stringify(items.slice(0,n))
   if(stamp!==o.stamp){
    o.group.clearRect(-D,-D,B,B)
    for(let i=0;i<n;){
     const z=items[i].z
     const next=Math.min(nextPour(pie.spoon,z),nextPour(pie.shreds,z))
     let x0=D,y0=D,x1=-D,y1=-D
     do{
      const item=items[i++]
      paint(o.group,item)
      if(item.topping){
       const {x,y}=item.topping
       x0=Math.min(x0,x-24);y0=Math.min(y0,y-24)
       x1=Math.max(x1,x+24);y1=Math.max(y1,y+24)
      }else{x0=y0=-D;x1=y1=D}
     }while(i<n&&items[i].z<next)
     cover(o,z,x0,y0,x1,y1)
    }
    o.stamp=stamp
   }
   ctx.drawImage(o.group.canvas,-D,-D)
  }
  for(let i=n;i<items.length;i++)paint(ctx,items[i])
 }
 function draw(ctx,pie){
  const h=Array.from({length:4},(_,i)=>Math.round((pie.heat?.[i]||0)*100)/100)
  const current=pie.layerSeq>0||pie.dough||Array.isArray(pie.spoon)||Array.isArray(pie.shreds)
  const a=current?live(pie,h):null
  if(!a)bake(h,pie.sauce,pie.cheese,!!pie.profile,pie.heirloom)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  const r=a?D:R
  if(pie.profile)ctx.drawImage((a?a.lip:side).canvas,pie.profile.x-r,pie.profile.y-r)
  ctx.drawImage((a?a.top:tile).canvas,-r,-r)
  const mean=(h[0]+h[1]+h[2]+h[3])/4
  if(pie.t&&(pie.cheese||pie.shreds?.length)&&mean>.09)simmer(ctx,pie.t,h,mean,a)
  if(a?.order)stack(ctx,pie,a,h,mean)
  else{
   for(const topping of pie.toppings||[])place(ctx,topping,h,mean)
   glaze(ctx,pie.honey,a,pie.dough?.holes)
  }
  ctx.restore()
 }
 return {draw,garnish,shadow}
})()
