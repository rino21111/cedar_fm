/* Downhill from the porch. The hill is unrolled at sixteen pixels to
   the metre, with the beach at the top and the house at the bottom. */
window.Glade=(()=>{
 'use strict'
 const {min,max,abs,round,floor,sin,cos,PI,imul}=Math
 const clamp=(n,hi=1)=>min(hi,max(0,n))
 const smooth=t=>t*t*(3-2*t)
 function path(x){
  if(x<28)return -2+5*smooth(clamp(x/28))
  if(x<56)return 3-8*smooth((x-28)/28)
  if(x<86)return -5+11*smooth((x-56)/30)
  return 6-2*smooth(clamp((x-86)/11))
 }
 function paint(night,own=()=>{}){
  let seed=1981
  const rand=()=>((seed=imul(seed,1664525)+1013904223>>>0)/4294967296)
  function palette(day,moon){
   return Uint32Array.from((night?moon:day).split(' '),hex=>{
    const n=parseInt(hex,16)
    return (0xff000000|(n&255)<<16|n&65280|n>>>16)>>>0
   })
  }
  // Low blue greens under the firs, straw light on the seed heads.
  const blades=palette(
   '0b3037 0f423e 14523d 21623b 397635 588830 7e9c2e 9eaf32 bdbf3e d5cb50 ebdb70 ffe9a1',
   '061334 071e39 0b2943 0e354c 113f50 144d54 1b5a5f 23656c 36717b 4a7d8a 729fb0 97baba')
  const sand=palette('754827 97603b b77c42 cd904f dfa45b edb56c f7c77b fdd494 ffe5ac',
   '10203d 172947 203855 2b4361 354f6a 425d78 51728d 7093ab 97b0c0')
  const slate=palette('142738 283b49 38555b 576961 737f6d 9c9d81 c5bb91 eee0aa',
   '05132e 091d37 102843 173853 224365 355781 52769a 86a7c0')
  const blooms=[
   palette('ae6b31 f6cb85 fff9ce ffbe2e','414369 8d9ab4 d6e5ff 8892be'),
   palette('483172 795cbc ac9ae9 dfd9ff','202b62 435b94 7496d2 b8c9ff'),
   palette('a64a17 e18227 ffbe32 fff179','3c3750 635165 b18174 d2be9e'),
   palette('8c2646 cf4361 ff8590 ffddc2','312249 5e4067 b0759a e7adc8')
  ]
  const W=2048,H=1536
  function surface(w,h){
   const c=document.createElement('canvas')
   own(c)
   c.width=w;c.height=h
   const g=c.getContext('2d'),img=g.createImageData(w,h)
   return {d:new Uint32Array(img.data.buffer),finish(){g.putImageData(img,0,0);return c}}
  }
  // Interpolate between rows of sun and shadow. Use different lengths
  // along and across the hill to get irregular overlapping swathes.
  function wash(dx,dy){
   const a=new Float32Array(W),b=new Float32Array(W),row=new Float32Array(W)
   function band(out){
    let lo=rand()-.5
    for(let i=0;i<W;i+=dx){
     const hi=rand()-.5
     for(let k=0;k<dx;k++)out[i+k]=lo+(hi-lo)*smooth(k/dx)
     lo=hi
    }
   }
   band(b)
   return y=>{
    if(y%dy===0){a.set(b);band(b)}
    const t=smooth((y%dy)/dy)
    for(let i=0;i<W;i++)row[i]=a[i]+(b[i]-a[i])*t
    return row
   }
  }
  function hillside(){
   const pic=surface(W,H),d=pic.d,tones=new Uint8Array(W*H)
   const sun=wash(137,82),clumps=wash(39,25),leaves=wash(10,6)
   for(let v=0;v<H;v++){
    const x=96-v/16,mid=1024+path(x)*16
    const a=sun(v),b=clumps(v),c=leaves(v)
    const radius=15+1.4*sin(x*.57)+1.2*cos(x*1.83)+clamp((x-85)/10)*10
    const open=min(184,135+68*sin(x*.12)+45*sin(.32*x)+.54*v)
    const shift=round(2.3*sin(.14*v)+1.45*sin(.28*v))
    for(let u=0,j=v*W;u<W;u++,j++){
     const dist=abs(u-mid)
     const shade=clamp((abs(u-1024)-open+65*a[u])/255)
     const light=3.45*a[u]+2.42*b[u]+1.46*c[u]
     const edge=dist>40?10:dist-radius+5*c[u]+5*b[u]+(rand()-.5)*2.9
     if(edge<0){
      // Worn centre, a broken umber lip where roots meet the sand.
      const t=5.95+.65*light+1.15*rand()-1.85*dist/radius-2.2*clamp(1+edge/4)
      d[j]=sand[clamp(floor(t),8)]
     }else{
      const t=7.76-4.73*shade+light+.61*c[(u+shift)&(W-1)]-.8*clamp(1-edge/8)
      const tone=clamp(floor(t),10)
      tones[j]=tone+1;d[j]=blades[tone]
      // Let distant strokes run together across the slope. The path
      // margins and blades stay on the finer grid.
      if(dist>40&&u<W-1){
       u++;j++;tones[j]=tone+1;d[j]=blades[tone]
      }
     }
    }
   }
   // Little groups of broken blades pick up the same light as the
   // patch beneath. Keep their contrast low as they recede in flight.
   for(let i=0;i<44900;i++){
    const j=round(rand()*(d.length-12*W))+6*W
    if(!tones[j])continue
    const base=tones[j]-1,n=2+floor(rand()*4),dx=rand()<.24?-1:1
    for(let k=0;k<n;k++){
     const p=j+round(rand()*9)+round(rand()*5)*W,len=1+floor(rand()*4)
     const col=blades[clamp(base+(k?1:-1),11)]
     if(!tones[p])continue
     for(let a=0;a<len;a++)d[p+a*dx-floor(a*.64)*W]=col
    }
   }
   for(let i=0;i<1950;i++){
    const v=3+floor(rand()*(H-7)),u=1024+round(path(96-v/16)*16+(rand()-.5)*45)
    const j=u+v*W
    if(tones[j])continue
    const edge=abs(u-1024-path(96-v/16)*16)>9
    if(!edge&&rand()<.53)continue
    d[j]=sand[edge?3:5]
    if(rand()<.38){
     d[j-W]=sand[7];d[j+1]=d[j];d[j+W]=sand[edge?1:3]
    }
   }
   return pic.finish()
  }
  const ground=hillside()
  // Order for the billboards: four clumps of grass, three ferns,
  // four stands of flowers and three pieces of weathered granite.
  function plant(id){
   const fern=id>=4&&id<7,flowers=id>=7&&id<11,stone=id>=11
   const w=fern?76:stone?72:flowers?54:48+id*4
   const h=fern?48:stone?39:flowers?52:31
   const pic=surface(w,h),cx=w/2,base=h-1
   function dot(x,y,c,r=1){
    x=round(x);y=round(y)
    for(let i=y;i<y+r;i++)for(let j=x;j<x+r;j++)if(i>=0&&i<h&&j>=0&&j<w)pic.d[i*w+j]=c
   }
   function stroke(x,y,u,v,c,r=1){
    const n=max(1,round(max(abs(u-x),abs(v-y))))
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,r)
   }
   function tuft(x,y,count,size,lit){
    for(let i=0;i<count;i++){
     const dir=2*rand()-1,root=x+dir*size*.42
     const lift=size*(.34+.57*rand())*(1-.31*abs(dir))
     const tips=(dir+.31*rand()-.1)*size*.49
     const tone=lit+floor(3*rand())
     for(let j=0;j<=lift;j++){
      const t=j/lift,u=root+tips*t*t
      dot(u-1,y-j,blades[1],j<lift*.8?3:2)
      dot(u,y-j,blades[tone+floor(t*3)],j<lift*.71?2:1)
      if(j>lift*.74)dot(u+1,y-j,blades[tone+4])
     }
    }
   }
   if(fern){
    // Each stem carries two rows of swept leaflets around its arch.
    for(let i=0;i<8;i++){
     const k=(i%2?1:-1),wide=k*(10+2.86*i+rand()*4)
     const up=(40-4*i)*(1-.3*rand()),curve=10+rand()*4
     const x=t=>cx+wide*t,y=t=>base-up*t-curve*sin(PI*t)
     const light=1+floor(rand()*3)
     for(let n=8;n>0;n--)for(const side of [-1,1]){
      const t=n*.105,dx=wide,dy=-up-PI*curve*cos(PI*t)
      const size=(3+4*sin(PI*t))/Math.hypot(dx,dy)
      const u=x(t)+(dx*.68-side*dy*.8)*size,v=y(t)+(dy*.68+side*dx*.8)*size
      const tone=light+(side===k?2:0)+floor(1.8*t)
      stroke(x(t)-1,y(t),u-1,v,blades[0],3)
      stroke(x(t),y(t),u,v,blades[tone],2)
      stroke((x(t)+u)*.5,(y(t)+v)*.5,u,v,blades[tone+2])
     }
     for(let a=0;a<=65;a++)dot(x(a/65),y(a/65),blades[light+(a<22?1:4)])
    }
   }else if(stone){
    function lump(x,y,r,l){
     const tilt=rand()-.5,breaks=rand()*9
     for(let i=-r;i<=r;i++){
      const t=i/r
      const rise=l*(1-.34*abs(t)-.32*t*t*t*t+.17*t*tilt)
      const top=y-round(rise+1.6*sin(i*.3+breaks)+.75*rand())
      const foot=y-round(2*t*t+1.25*abs(t)*cos(i*.4+breaks))
      const rim=top+round((.27-.14*t+.065*cos(i*.41))*rise)
      for(let j=top;j<=foot;j++){
       const fissure=t+.4*(j-top)/r
       const tone=j===foot?0:j===top?6:j<rim?(t<.28?5:6):j>foot-3?1:
        fissure>.38?4:fissure>.32?2:t<-.33?2:3
       dot(x+i,j,slate[tone])
       if(j<rim&&sin(i*.29+j*.76)>1.22-rand()*.58)dot(x+i,j,blades[6+round(rand()*2)])
       if(j>foot-4&&sin(i*.43+j*1.2+breaks)>.54)dot(x+i,j,blades[j>foot-2?2:4])
      }
     }
    }
    lump(cx-3,base-1,id===11?22:id===12?18:26,33-7*(id-11))
    lump(cx+18,base,12,9+round(rand()*8))
    tuft(cx-20,base,13,14,3)
   }else if(flowers){
    const pal=blooms[id-7]
    for(let i=0;i<9;i++){
     const x=cx+(rand()-.5)*39,y=6+rand()*21
     const root=cx+(x-cx)*.48
     stroke(root-1,base,x-1,y,blades[1],2)
     stroke(root,base,x,y,blades[5])
     for(let j=0;j<4;j++){
      const t=.18+j*.16,a=root+(x-root)*t,b=base+(y-base)*t
      stroke(a,b,a+(j%2?4:-4),b-3,blades[j+3],2)
     }
     if(id%2===0){
      for(let k=0;k<6;k++){
       const u=x+(k%2?1:-2)
       dot(u,y+2*k,pal[0],3);dot(u,y+2*k-1,pal[1],3);dot(u+1,y+2*k-1,pal[2],2)
      }
      dot(x,y-2,pal[3],2)
     }else{
      for(let k=0;k<5;k++){
       const a=x+2*cos(k*1.256),b=y+2*sin(k*1.256)
       dot(a,b,pal[0],3);dot(a,b-1,k>2?pal[2]:pal[1],3)
      }
      dot(x,y,pal[3],2)
     }
    }
   }
   if(id<4)tuft(cx,base,32,w*.46,id<2?5:2)
   else if(!stone)tuft(cx,base,21,17,3)
   tuft(cx,base,14,stone?8:12,4)
   return pic.finish()
  }
  return {ground,plants:Array.from({length:14},(_,i)=>plant(i))}
 }
 return {path,paint}
})()
