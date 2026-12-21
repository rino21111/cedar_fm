/* A dressed catch uses the same scales, fins and silhouettes as the field
   guide. All seasoning and the three knife cuts stay fixed to the skin. */
window.CookFish=(()=>{
 'use strict'
 const W=224,H=160
 const {round,min,max,sin,abs}=Math
 const clamp=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 // Midline offset, shoulder height, first score, and eye registration
 // in the reference cel. Keep the cuts clear of each pectoral fin.
 const shape={
  perch:[6,31,83,24,-6,6],bass:[5,34,90,27,-9,6],
  bluegill:[6,49,92,29,-9,8],rainbow:[3,23,78,21,-5,5],
  lake:[2,26,82,25,-7,6],pike:[0,16,84,35,-4,4],
  walleye:[9,26,86,26,-6,6],catfish:[3,23,81,22,-5,4],
  sturgeon:[9,17,84,30,-5,4],lantern:[3,26,82,22,-6,5.5],
  brook:[3,24,79,23,-6,5],pumpkinseed:[5,46,95,29,-9,7.5],
  kokanee:[9,32,83,26,-6,5],tiger:[3,25,79,24,-6,5],
  mirror:[6,39,87,27,-5,5],ghost:[1,17,86,35,-4,4]
 }
 function surface(){
  const c=document.createElement('canvas')
  c.width=W;c.height=H
  return c.getContext('2d')
 }
 // Palette stops follow the original ink, dark scales, midtones,
 // butter-yellow belly and the sharp, oily highlights.
 function palette(colors){
  const stops=colors.split(' ').map(v=>parseInt(v,16))
  const ramp=new Uint8ClampedArray(256*3)
  for(let n=0;n<256;n++){
   const k=n*(stops.length-1)/255,i=min(stops.length-2,k|0)
   for(let j=0;j<3;j++){
    const shift=16-8*j
    ramp[n*3+j]=lerp(stops[i]>>shift&255,stops[i+1]>>shift&255,k-i)
   }
  }
  return ramp
 }
 const golden=palette('150f1a 472128 85331d c3531d e6872f fbbb58 ffdc7e fff7bf')
 const charred=palette('100c13 1a101a 2a1721 381f22 562826 6f3628 8b472e c0733c')
 const raw=palette('552335 893747 c3534a e87e65 fbb192')
 const flake=palette('75352a c67644 f7c279 fff0c8 fffff1')
 const toasted=palette('170e1b 411e1f 854121 b35c27 df9252')
 // A catch longer than the grate gives a skin-on portion. The very
 // largest catches are cross-cut. Older saves can still have a sturgeon
 // at the grill, even though new sturgeon are always returned to the lake.
 const salmonid=id=>['lake','rainbow','lantern','brook','kokanee','tiger'].includes(id)
 const deep=id=>id==='bluegill'||id==='pumpkinseed'||id==='mirror'
 const cut=fish=>fish?.cm>55?(fish.cm>=88?'steak':'fillet'):''
 const span=fish=>round(cut(fish)?159+25*clamp((fish.cm-13)/74):110+124*clamp((fish.cm-11)/44))
 const salmon=palette('602136 9b3735 d35037 ed6342 ff8958 ffa774 ffd09a fff4da')
 const ivory=palette('502534 8c4446 be7760 d79179 eeb590 f3c89a ffe1b9 fff7d5')
 const butter=palette('27171e 653024 9a431e c26321 e58f34 f1b153 fdd183 fff3bf')
 const pearly=palette('24172a 493241 585254 607172 94a299 b3ba9f e5dba7 fff4cd')
 const caramel=palette('210e1b 321921 532020 813022 9f4119 be5b17 d77824 f3a652')
 function portion(id,width,cm,cut,face){
  const steak=cut==='steak',skin=!steak&&!face
  const trout=salmonid(id)
  const g=surface(),frame=g.createImageData(W,H),cells=[],flashes=[],herbs=[]
  // The iridescent side uses a sample of this particular species' coat.
  FishArt.draw(g,id,W/2,H/2,W)
  const fish=g.getImageData(0,0,W,H).data
  const [mid,h]=shape[id]
  let seed=round(cm*180)+face*31
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const slope=steak?-.11:-.075
  for(let x=4;x<220;x++){
   const f=(x-4)/216
   // In section the belly splits into two tapering points. On a fillet
   // the broad shoulder gradually narrows toward the tail end.
   const roundStart=Math.sqrt(clamp(1-((1-clamp(f/(steak?.38:.105)))**2)))
   const roundEnd=Math.sqrt(clamp(1-clamp((f-(steak?.811:.95))/(steak?.189:.05))**2))
   const contour=roundStart*roundEnd
   const curve=steak?1-.23*smooth((f-.42)/.56):1-.57*smooth((f-.29)/.79)
   const half=(steak?51:40)*curve*contour+.78*sin(x*.14)+.38*sin(x*.42)
   const y0=68+sin(f*7)*2.8+(x-111)*slope
   const gap=steak?smooth((f-.416)/.34)*(18-8*smooth((f-.71)/.21)):0
   if(half<=gap)continue
   const end=steak?16:11
   const lobe=steak&&gap>0?[[-half,-gap],[gap,half-6*smooth((f-.74)/.23)]]:[[-half,half]]
   for(const [lo,hi] of lobe){
    if(hi<=lo)continue
    const depth=end*(.55+.45*curve)*Math.sqrt(contour)
    for(let y=round(y0+lo);y<=round(y0+hi+depth);y++){
     if(y<0||y>=H)continue
     const dy=y-y0,edge=min(dy-lo,hi-dy,(x-4)*2,(219-x)*2)
     const outer=min(dy-lo,hi+depth-dy,(x-4)*2,(219-x)*2)
     const wall=dy>hi,warped=dy/(half+1),v=clamp((dy-hi)/depth)
     const speck=random()-.5,rough=.026*sin(.371*x+.31*y)+.014*sin(.72*x-.81*y)+.084*speck
     const flank=clamp(abs(dy)/(half+1)),ridge=dy<lo+4
     const s=sin(.74*x+.31*dy)+sin(.67*dy),salt=random()>.991
     const k=(y*W+x)*4
     // Fine rib lines curve around the spine and tighten as they reach
     // the belly. Keep the cut face distinct from the band of silver skin.
     const grain=steak?
      Math.hypot((x-78)*.66,dy*1.25)+.19*(x-78)-.45*dy+sin(dy*.23)*.6:
      x+.36*abs(dy)+.012*dy*dy-.39*dy+sin(x*.13)
     const interval=steak?13:15
     const diff=grain-round(grain/interval)*interval
     const stripe=smooth(1.1-abs(diff)*.58)*.28
     const lip=diff>1?clamp(1-(diff-1)*.31)*.12:0
     const line=steak?Math.hypot((x-76)/10,dy/7):abs(dy+sin(x*.07)*2)
     const bone=steak&&line<1.1,vein=!steak&&line<1.6
     const rim=smooth((8-edge)*.145)
     const iris=round(55+f*80)+W*round(80+mid+clamp((skin?warped:v*2-1)*.83+.5)*h*1.18-h*.64)
     const tint=4*iris
     const shine=clamp((s-1.4)*2)*.23
     let value=.61+rough+.07*sin(.019*x+dy*.071)-.086*warped+stripe-lip-.18*rim
     let base=trout?salmon:ivory
     if(bone){base=flake;value=line<.27?.24:line<.71?.92:line<.89?.63:.33}
     else if(vein)value-=.16
     if(wall){
      value=.27+.34*sin(v*3.45)+.07*sin(x*.14)+rough+shine-.16*v
      // A cross-cut steak has skin around the edge. On a fillet
      // the wall is an exposed slice through the flesh.
      base=steak?pearly:trout?salmon:ivory
      if(!steak)value+=.15+stripe*.52
     }else if(skin){
      value=(fish[tint]*.26+fish[tint+1]*.60+fish[tint+2]*.14)/310+.1+rough+shine
      base=pearly
      for(const a of [63,109,155]){
       const dx=x-a-.64*dy
       const slit=abs(dx)/(1-clamp(abs(dy)/(half+1))**2+.08)
       if(slit<6.2){
        base=trout?salmon:ivory
        value=slit<4?.81+rough:dx<0?.96:.13
       }
      }
     }
     if(ridge&&!wall)value+=.2
     if(outer<1.25)value=.015
     if(!wall&&edge<1.62&&outer>1.25)value-=.16
     const u=(x-W/2)*width/W
     const sear=abs(u-13*round(u/13)+speck*.51+sin(dy*.24)*.36)
     const bar=wall||bone?0:smooth((3.2-sear)*.55)*smooth(edge*.29)
     const oil=!wall&&random()>.975
     if(!wall&&outer>5&&oil&&flashes.length<42&&random()>.74)flashes.push([x,y])
     const heat=rough*1.1+.16*rim+.035*sin(x*.15)-.033
     // The thin ends and outer layers turn opaque first. Looking at
     // the front of the portion gives a cross-section even skin up.
     const distance=wall?1-abs(v*2-1):clamp(edge/(half*.92))
     const center=.14+.82*distance*curve+.05*speck
     cells.push({k,base,value,bar,heat,salt:salt&&!wall&&edge>4,oil,bone,outer,rim,wall,tint,center})
    }
   }
  }
  for(const [x,y] of [[38,48],[58,40],[67,97],[84,46],[103,85],[126,40],[137,89],[161,45],[184,76],[48,90],[149,36],[93,72]]){
   herbs.push([x,y,random()>.52?1:-1,3+round(random()*5)])
  }
  return {id,cm,cut,face,width,g,frame,fish,cells,herbs,flashes,trout,skin}
 }
 function roast(cel,side,under,core,covered){
  const {cells,frame,fish,skin}=cel,p=frame.data
  const base=side+.056*min(1,under)
  const contact=smooth((side-.29)/.51)*(covered?.62:1)
  for(const c of cells){
   const {k,value,heat,bar,bone,tint}=c
   const amount=max(base,under*c.rim*.97)*(1+heat)
   const color=smooth((amount-.19)/.73),burn=smooth((amount-1.13)/.45)
   const opaque=smooth((core-c.center+.092)/.135)
   const sear=bar*contact
   const v=round(255*clamp(value))*3
   const toasted=round(255*clamp(value-sear*.23+(c.wall?-.04:.02)))*3
   const dark=round(255*clamp(value-.14*sear))*3
   const coat=c.wall||skin
   const crust=coat?golden:butter
   for(let j=0;j<3;j++){
    let raw=c.base[v+j]
    if(coat&&c.outer>=2&&c.base===pearly)raw=lerp(raw,fish[tint+j],skin?.62:.32)
    const cooked=lerp(crust[toasted+j],caramel[toasted+j],sear*.88)
    let q=lerp(raw,cooked,color*(bone?.61:1))
    if(!bone&&(!skin||c.wall||c.base!==pearly)){
     // Crisp bars and a translucent interior can coexist.
     const inner=lerp(raw*(skin?.67:.84),flake[v+j],opaque)
     // The cuts open through the skin. The grate cannot sear
     // their insides, even with dark bars crossing the surface.
     const seared=smooth((amount-.32)/.74)*.69+sear*.55
     q=lerp(inner,cooked,c.wall?seared*.19:skin?seared*.07:clamp(seared))
    }
    if(c.oil||c.salt)q=lerp(q,flake[714+j],c.oil?.47:.87)
    if(c.outer<1.25)q=[49,23,34][j]
    p[k+j]=lerp(q,charred[dark+j],burn)
   }
   p[k+3]=255
  }
  cel.g.putImageData(frame,0,0)
 }
 let tiles
 function prepare(id,width,cm){
  const g=surface()
  FishArt.draw(g,id,W/2,H/2,W)
  const src=g.getImageData(0,0,W,H).data
  const frame=g.createImageData(W,H)
  let seed=1498
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const [mid,h,first,ex,ey,er]=shape[id]
  const y0=H/2+mid
  const cells=[],flashes=[]
  const trout=salmonid(id)
  for(let k=0;k<src.length;k+=4){
   if(src[k+3]<105)continue
   frame.data[k+3]=255
   const x=k/4%W,y=(k/4/W|0)-y0
   const l=.28*src[k]+.61*src[k+1]+.11*src[k+2]
   const tall=h*(1-.7*clamp((x-89)/95)**1.45)
   const depth=abs(y)/tall
   const fin=x>183||depth>1
   // As the underside cooks, thin edges brown before the thick shoulder.
   // The silhouette also picks up narrow fins and the contours of the head.
   let rim=fin?.82:smooth((depth-.56)/.43)*.87
   for(const distance of [2,4,7]){
    const step=distance*4
    if(!src[k+3+step*W]||!src[k+3-step*W]||!src[k+3+step]||!src[k+3-step]){
     rim=max(rim,1.18-.10*distance)
     break
    }
   }
   // Blistering is strongest on the back ridge and on the thin fins.
   const ripple=sin(x*.246+y*.36)*.05+sin(x*.66-y*.35)*.033
   const speck=rand()-.5,oil=rand()
   const spread=ripple+.105*speck
   const heat=spread+(fin?.155:.10*depth*depth)+(x<51?.035:0)
   // Map contact points to the center of each 13-unit steel bar. The
   // curved flank barely touches the grate near the head and tail.
   const u=(x-W/2)*width/W
   const bar=abs(u-13*round(u/13)+ripple*3)
   const grill=x>47&&x<178&&depth<.86?smooth((2.5-bar+speck)*.55)*smooth((.86-depth)*4):0
   const glaze=!fin&&l>59?smooth((oil-.899)*11)*smooth((.86-depth)*4):0
   const value=clamp(l/255*.85+.08+spread*.37+glaze*.2-(fin?.054:0))
   const eye=(x-ex)**2+(y-ey)**2<(er*.73)**2
   const salt=x>37&&x<171&&depth<.75&&rand()>.992
   let cut=99,lip=0,shade=0,center=0
   if(x>55&&x<168&&depth<.92){
    for(let j=0;j<3;j++){
     const a=first+j*(142-first)/2
     const length=min(31,h*.79)*(1-j*.106)
     const u=(y+h*.046+(deep(id)&&j<2?11:0))/length
     if(abs(u)>1)continue
     const dx=x-a-length*(u*.69-.105*u*u)-sin(y*.44+j)*.48-speck*.73
     const d=abs(dx)/(1-u*u+.04)
     if(d>=cut)continue
     cut=d
     center=.97-.56*abs(u)-j*.105+.058*speck
     lip=dx<0?1:0
     // White flakes catch light on one side of each diagonal slit.
     shade=.81+.11*speck+.075*sin((y+.39*x)*1.41)+.055*dx
    }
   }
   if(salt&&cut>6&&flashes.length<11)flashes.push([x,y+y0])
   cells.push({k,value,heat,grill,cut,lip,shade,eye,salt,fin,rim,center})
  }
  // A few slivers of chive, concentrated near the shoulder.
  const herbs=[]
  for(const [x,v] of [[59,-.4],[65,-.32],[66,-.6],[first+7,.31],[113,-.63],[129,.5],[154,-.2],[161,.16]]){
   herbs.push([x,round(y0+v*h),rand()>.42?1:-1,round(rand()*3+3)])
  }
  return {id,cm,g,frame,src,cells,flashes,herbs,trout,width,cut:""}
 }
 function paint(cel,side,under,core,covered){
  const {g,frame,src,cells,trout}=cel,p=frame.data
  const open=3.42+smooth(core)*1.95
  const contact=smooth((side-.33)/.55)*(covered?.62:1)
  const base=side+.042*min(under,1)
  for(const cell of cells){
   const {k,value,heat,grill,cut,lip,shade,eye,salt,fin,rim}=cell
   const cook=max(base,under*rim)*(1+heat)
   const brown=smooth((cook-.19)/.715)*.91
   const sear=contact*grill
   const burn=smooth((cook-1.105)/.48)
   const v=round(clamp(value-sear*.187)*255)*3
   const soot=max(burn,sear*.435)
   const flesh=cut<open
   const crease=cut<open+1.52
   const opaque=flesh?smooth((core-cell.center+.085)/.13):0
   const f=flesh?round(clamp(shade-.32*(1-opaque)-.13*(1-lip))*255)*3:0
   const cloud=eye?max(core,smooth((cook-.08)/.74)):0
   const scorch=flesh?smooth((cook-1.19)/.45):0
   for(let j=0;j<3;j++){
    let c=lerp(lerp(src[k+j],golden[v+j],brown),charred[v+j],soot)
    if(covered)c=lerp(c,pearly[round(value*205)*3+j],.52*(1-burn))
    if(flesh){
     const pink=trout?raw[f+j]:lerp(raw[f+j],flake[f+j],.19)
     c=lerp(lerp(pink,flake[f+j],opaque),toasted[f+j],scorch*.74)
    }else if(crease){
     c=lip?lerp(c,golden[561+j],.68*(1-burn)):c*.38
    }else if(eye)c=lerp(c,flake[615+j],cloud*.59*(1-burn))
    else if(salt&&!fin)c=lerp(c,flake[765+j],.9*(1-burn))
    p[k+j]=c
   }
  }
  g.putImageData(frame,0,0)
 }
 function season({g,herbs},side,toast,smoke){
  g.save()
  g.globalCompositeOperation='source-atop'
  if(smoke){
   const bronze=g.createLinearGradient(0,46,0,108)
   bronze.addColorStop(0,'#3b0d0bb0');bronze.addColorStop(.48,'#ed671980');bronze.addColorStop(1,'#8b2c1260')
   g.globalAlpha=.74*smoke
   g.fillStyle=bronze;g.fillRect(0,0,W,H)
   for(let i=0;i<36;i++){
    g.fillStyle=i%2?'#ffe39cad':'#59211a9e'
    g.fillRect(round(116+sin(i*21)*83),round(76+sin(i*37)*18),2+i%4,1)
   }
   g.globalAlpha=1
  }
  if(toast!=null){
   const glaze=g.createLinearGradient(0,30,0,131)
   glaze.addColorStop(0,'#53102165');glaze.addColorStop(.38,'#f26c115a')
   glaze.addColorStop(.62,'#ac390b64');glaze.addColorStop(1,'#3b101088')
   g.fillStyle=glaze;g.fillRect(0,0,W,H)
   for(let j=0;j<44;j++){
    const x=round(111+sin(619*j)*78),y=round(73+sin(j*83)*(j%3?23:34))
    g.fillStyle=j%4?'#ffecad':'#402310'
    g.fillRect(x,y,2,1);g.fillRect(x+1,y+1,2,1)
    if(j%5===0){g.fillStyle='#fff0b7';g.fillRect(x+3,y-6,5,1)}
   }
   // Keep char legible. Burnt sugar beads around the edges instead
   // of darkening an already blackened surface a second time.
   const scorch=smooth((toast-.83)/.75)
   g.globalAlpha=scorch*(.62-.42*smooth((side-1.05)/.52))
   g.fillStyle='#260e15';g.fillRect(0,0,W,H)
   g.globalAlpha=scorch*.68
   for(let j=0;j<68;j++){
    const x=round(110+sin(j*81)*86),y=round(75+sin(j*71)*(18+j%26))
    g.fillStyle='#200f17';g.fillRect(x,y,2+j%3,2)
    g.fillStyle='#e59245';g.fillRect(x,y-1,2,1)
   }
   g.globalAlpha=1
  }
  const wilt=side>1.24
  for(const [x,y,dir,length] of herbs){
   for(let i=0;i<length;i++){
    const b=y+round(dir*i*.56)
    g.fillStyle=wilt?'#2f1719':'#384122';g.fillRect(x+i,b,1,2)
    g.fillStyle=wilt?'#765021':side>.72?'#9fa637':'#abcf4b'
    g.fillRect(x+i,b-1,1,1)
   }
  }
  g.restore()
 }
 // Cache the two faces of the current portion. Once flipped, the same
 // ribs and scales can be recolored without rebuilding them mid-turn.
 function draw(g,fish,x,y,w,cook=0,underside=0,t=0,face=1){
  const id=Object.prototype.hasOwnProperty.call(shape,fish.id)?fish.id:'perch'
  const serving=cut(fish),width=w<80?span(fish):round(w)
  // The deck uses a thumbnail of the plated supper. Show the same
  // side up, including its own scorch marks, even after a second flip.
  if(w<80&&fish.cook?.skin){
   face=serving?1:1-fish.cook.side
   cook=fish.cook.skin[face]
   underside=fish.cook.skin[1-face]
  }
  if(tiles?.id!==id||tiles.cm!==fish.cm||tiles.width!==width)tiles={id,cm:fish.cm,width}
  const last=tiles[serving?face:0]??=(serving?portion(id,width,fish.cm,serving,face):prepare(id,width,fish.cm))
  const glaze=fish.cook?.toast
  const smoke=round(32*(fish.cook?.alder?.[face]||0))
  const sugar=glaze?round(glaze[face]*32):null
  const a=round(min(1.85,max(0,cook))*48),b=round(min(1.5,max(0,underside))*16)
  const core=round(72*clamp(fish.cook?.core??(cook+underside)*.5)),covered=!!fish.cook?.covered
  if(a!==last.a||b!==last.b||last.sugar!==sugar||smoke!==last.smoke||core!==last.core||covered!==last.covered){
   if(serving)roast(last,a/48,b/16,core/72,covered)
   else paint(last,a/48,b/16,core/72,covered)
   last.core=core;last.covered=covered
   season(last,a/48,sugar==null?null:sugar/32,smoke/32)
   last.smoke=smoke
   last.a=a;last.b=b;last.sugar=sugar
  }
  g.save();g.imageSmoothingEnabled=false
  g.translate(x,y);g.scale(w/W,w/W)
  g.drawImage(last.g.canvas,-W/2,-H/2)
  if(!covered&&cook<1.34){
   g.fillStyle='#fffbd8'
   for(const [u,v] of last.flashes){
    if(sin(u+v*2+t*3.95)>.989)g.fillRect(u-W/2-1,v-H/2,3,1)
   }
  }
  g.restore()
 }
 return {draw,cut,span,deep}
})()
