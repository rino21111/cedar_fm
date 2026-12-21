/* Fern Falls. Bisque drinks up the water almost at once. What remains on
   each part of the pot is a layer of minerals with a depth, a ground
   colour and an overglaze. The fire acts on this same surface once. */
window.ClayFinish=(()=>{
 'use strict'
 const {abs,min,max,floor,ceil,round,PI,hypot,sin,cos,exp}=Math
 const tau=PI*2,clamp=(v,lo=0,hi=1)=>max(lo,min(v,hi)),wrap=(v,n)=>v-n*floor(v/n)
 const names=['Celadon','Persimmon','Indigo','Snow','Ash','Plum']
 const raw=[[175,188,169],[170,99,74],[133,146,163],[232,220,195],[139,131,111],[176,133,124]]
 const ripe=[[87,171,152],[213,87,42],[49,82,151],[243,231,200],[79,71,59],[166,60,93]]
 const slip=[[215,137,100],[224,187,148],[240,218,188]]
 const fired=[[198,104,67],[222,178,136],[239,215,181]]
 const flow=[.84,.58,.79,.48,1,.67]
 const outer={x:192,y:104,start:0},inner={x:64,y:26,start:outer.x*outer.y}
 const rim=inner.start+inner.x*inner.y,foot=rim+64,grip=foot+64,count=grip+64
 const width=768,height=208
 const cache=new WeakMap()
 const lookup=(a,x,y)=>a.start+clamp(y,0,a.y-1)*a.x+wrap(x,a.x)
 // Low six bits are deposit (16 is a full dip), then two three-bit
 // mineral ids and the actual amount of the second mineral. Carrying
 // whole doses avoids rounding away a second dip on fast displays.
 // Keep the original three-bit ratio in the save, plus an optional
 // precision byte for mixed runs. Older readers skip this byte.
 function pack(map){
  let text=''
  for(let i=0;i<map.length;){
   const k=map[i++]
   const top=k>>>12,ratio=top?round(7*top/(k&63)):0
   text+=String.fromCharCode(256+(k&4095)+(ratio<<12))
   if(top!==round(ratio*(k&63)/7))text+=String.fromCharCode(160+top)
   const begin=i
   while(i<map.length&&map[i]===k)i++
   if(i!==begin)text+=String.fromCharCode(0x8100+i-begin)
  }
  return text
 }
 function unpack(s=''){
  const m=new Uint32Array(count)
  for(let i=0,k=0;i<s.length&&k<count;i++){
   const n=s.charCodeAt(i)
   if(n>=0x8100&&k){m.fill(m[k-1],k,k+n-0x8100);k+=n-0x8100}
   else if(n>=256){
    const code=n-256
    const extra=s.charCodeAt(i+1)
    let top=round((code>>12)*(code&63)/7)
    if(extra>=160&&extra<=223){top=min(code&63,extra-160);i++}
    m[k++]=(code&4095)+(top<<12)
   }
  }
  return m
 }
 function bed(c){
  if(!cache.has(c))cache.set(c,unpack(c.glazeMap))
  return cache.get(c)
 }
 function commit(c){c.glazeMap=pack(bed(c))}
 const first=k=>(k>>6)&7,last=k=>(k>>9)&7,mix=k=>(k>>12)/max(1,k&63)
 function add(k,id,amount){
  const d=k&63,target=clamp(round(d+amount),0,63)
  if(!target)return 0
  if(amount<=0)return (k&4032)+target+(round(mix(k)*target)<<12)
  const base=first(k),top=last(k),weight=mix(k)
  if(!d||base===id&&top===id)return target+(id<<6)+(id<<9)
  // A transparent second layer preserves the first. On a third colour,
  // the stronger mineral in the ground comes through.
  const under=id===base?top:id===top?base:weight>.5?top:base
  const prior=id===base?1-weight:id===top?weight:0
  const part=clamp(round((d*prior+amount)*target/(d+amount)),1,target)
  if(under===id||part===target)return target+(id<<6)+(id<<9)
  return target+(under<<6)+(id<<9)+(part<<12)
 }
 function trace(map,i,id,amount){
  const z=map[i],k=add(z,id,amount)
  if(z===k)return false
  map[i]=k;return true
 }
 const longitude=(a,i,n)=>tau*(i/n-.5)+a
 // Immersion is measured in the pot's own coordinates. One edge of a
 // tilted piece crosses the meniscus first, so holding it at an angle
 // leaves a sloping tide line. The foot touches before the body.
 function dip(c,level,tilt,id,amount){
  const m=bed(c),h=c.h,angle=c.angle||0
  const depth=level*h,footH=c.footH??c.cutDepth??3
  const offset=i=>sin(longitude(angle,i,64))*tilt
  let changed=false
  const touch=(i,a)=>{if(trace(m,i,id,a))changed=true}
  for(let i=0;i<outer.x;i++){
   const k=floor(i/3),dx=sin(longitude(angle,i,outer.x))*tilt
   const j=wrap(round((i/outer.x-.5)*32),32)
   const rise=c.rim?.[j]||0
   for(let y=0;y<outer.y;y++){
    const t=y/(outer.y-1),row=round(t*11)
    const radius=c.form[row]+(c.relief?.[row*32+j]||0)
    const wet=depth+dx*radius-(1-t)*(h+rise)
    if(wet>=0)touch(i+y*outer.x,max(1,round(amount*clamp((wet+1)/3))))
   }
   if(i%3)continue
   if(depth+footH+offset(k)*(c.footR||c.form[11]*.8)>0)touch(foot+k,amount)
   const above=depth+dx*c.form[0]-h-rise
   if(above>=0){
    touch(rim+k,amount)
    const n=clamp(1+floor(above*inner.y/h),1,inner.y)
    for(let y=0;y<n;y++)touch(lookup(inner,k,y),amount)
   }
  }
  if(c.grip){
   const {reach,bend}=c.grip
   const extent=max(...c.form)+1.34*reach
   for(let j=0;j<64;j++){
    const f=j/63,g=1-f
    const r=c.form[2]*g**3+extent*3*f*g+c.form[9]*f**3
    const t=.16*g**3+3*(.015+bend)*f*g*g+3*(.71+bend)*g*f*f+.81*f**3
    if(depth+tilt*r*cos(angle)>h*(1-t))touch(grip+j,amount)
   }
  }
  return changed
 }
 const pierced=c=>c.pierced||!!c.holes?.length
 function fillRate(c){
  // A shallow bowl fills sooner. Estimate volume from the same rings
  // the player opened on the wheel, capped at a comfortable hand speed.
  let volume=0
  for(let i=0;i<c.form.length;i++)volume+=max(1,c.form[i]-c.wall[i])**2
  return clamp((810000*12/(volume*max(c.depth,1)))**.26,.73,1.34)
 }
 // A pour first wets the wall it hits, pools in the bottom, then rolls
 // round the other walls. Lingering at the lip spills over a narrow arc.
 function pour(c,u,id,amount,seconds){
  const m=bed(c),turns=min(1,seconds*.82)
  const rise=clamp((seconds-.2)/1.04)*(pierced(c)?.22:1)
  for(let x=0;x<inner.x;x++){
   const gap=abs(wrap(x/inner.x-u+.5,1)-.5)
   const edge=gap<turns*.5+.064
   if(edge)trace(m,rim+x,id,amount)
   for(let y=0;y<inner.y;y++)
    if(edge||y>=(1-rise)*inner.y)trace(m,lookup(inner,x,y),id,amount)
  }
  if(pierced(c)){
   // A through-hole vents the pool before it can spill over the lip.
   // Keep some of the draining slip where it can touch the kiln shelf.
   if(seconds>.54){
    const outlet=(c.holes?.[0]||c.breach||[0,0])
    const angle=round(32+Math.atan2(outlet[0],outlet[1])*64/tau)
    for(let i=-4;i<=4;i++)trace(m,foot+wrap(angle+i,64),id,amount)
   }
   return
  }
  if(seconds<1.34)return
  for(let x=0;x<outer.x;x++){
   const gap=abs(wrap(x/outer.x-u+.5,1)-.5)
   const v=clamp(1-gap*25)
   if(!v)continue
   const end=min(outer.y,outer.y*(seconds-1.34)*.58*v*v)
   for(let y=0;y<end;y++)trace(m,lookup(outer,x,y),id,amount)
  }
 }
 function insideLength(c){
  return c.depth+(c.floorUV?max(1,c.form[11]-c.wall[11]):0)
 }
 function daub(c,face,u,v,id,amount,radius){
  const m=bed(c),panel=face>=3?inner:outer
  const cx=u*panel.x,cy=v*(panel.y-1)
  // Continue around the turn to the floor in the same coordinates
  // as the renderer. At the centre every longitude meets under the tip.
  const length=face>=3?insideLength(c):c.h
  if(c.floorUV&&face===4){
   const r=(1-v)*length,step=length/(panel.y-1)
   const reach=max(radius,.78*step)
   for(let y=max(0,ceil(cy-reach/step));y<=min(panel.y-1,cy+reach/step);y++){
    const z=length-y*step
    for(let x=0;x<panel.x;x++){
     const d=(r*r+z*z-2*r*z*cos(tau*(x/panel.x-u)))/(reach*reach)
     if(d<1)trace(m,lookup(panel,x,y),id,Math.sign(amount)*max(1,round(abs(amount)*clamp((1-d)*2))))
    }
   }
   return
  }
  const r=max(15,face>=3?c.open:c.form[round(v*11)])
  // Convert the physical width of the bristles to angular width, so a
  // small neck gets the same line weight as a broad shoulder.
  const sx=max(.94,panel.x*radius/(tau*r))
  const sy=max(.94,panel.y*radius/max(42,length))
  if(face===2||cy<sy*.6){
   const span=max(1,round(sx*64/panel.x))
   for(let i=-span;i<=span;i++)trace(m,rim+wrap(round(64*u)+i,64),id,amount)
   if(face===2)return
  }
  for(let y=max(0,floor(cy-sy));y<min(panel.y,cy+sy+1);y++){
   for(let x=floor(cx-sx);x<=cx+sx;x++){
    const d=((x-cx)/sx)**2+((y-cy)/sy)**2
    if(d<1)trace(m,lookup(panel,x,y),id,Math.sign(amount)*max(1,round(abs(amount)*clamp((1-d)*2))))
   }
  }
 }
 // A damp chamois under the pot touches the unglazed support ring, not
 // the whole wall. Rotate the piece to clean the entire circumference.
 function wipeFoot(c,u){
  const m=bed(c)
  for(let k=-9;k<=9;k++){
   const x=wrap(round(u*64)+k,64)
   m[foot+x]=0
   for(let y=outer.y-1;y>=outer.y-4;y--)for(let z=0;z<3;z++)m[y*outer.x+x*3+z]=0
  }
 }
 function dirtyFoot(c){
  const m=bed(c)
  for(let i=0;i<64;i++)if((m[foot+i]&63)>2)return true
  return false
 }
 function noise(n){
  n=Math.imul(n^n>>>16,0x45d9f3b)
  n=Math.imul(n^n>>>16,0x45d9f3b)
  return ((n^n>>>16)>>>0)/4294967296
 }
 // Heatwork integrates the heat reaching the ware. A high flame shortens
 // the climb, but keeps more heat in the brick after the gas is shut off.
 const cone=c=>['04','6','10'][c.body]||'6'
 function light(c){
  if(c.kiln||c.stage!=='glaze')return false
  c.kiln={power:1,temp:0,work:0,stress:0}
  return true
 }
 function shut(c,now){
  const k=c.kiln
  if(!k||k.coolAt!=null)return false
  k.coolAt=now
  k.result=min(1.35,k.work+.067*k.temp**3)
  k.duration=round(2600+9300*min(1,k.temp))
  return true
 }
 function stoke(c,dt,now){
  const k=c.kiln
  if(!k||k.coolAt!=null)return false
  // Rate limiting only suspension time protects a piece on a slow phone.
  for(let left=min(dt,.25);left>0;left-=1/60){
   const step=min(left,1/60)
   const goal=[.72,1,1.25][k.power]
   k.temp+=(goal-k.temp)*(1-exp(-step*.47))
   const pace=[1.1,1,.93][c.body]||1
   k.work+=pace*step*.060*k.temp**2
   k.stress+=step*max(0,k.temp-1.06)
   if(k.work>=1.23)return shut(c,now)
  }
  return false
 }
 function cool(c,now){const k=c.kiln;return k?.coolAt==null?0:clamp((now-k.coolAt)/k.duration)}
 function flowDown(c,m,heat){
  let run=false,crawl=false
  const seed=c.seed|0
  const melt=clamp((heat-.67)/.33,0,1.82)
  // Downhill first. An excessive overlap advances in a tongue, the
  // longest in the middle of a run. Pooling near the heel can reach the foot.
  for(const panel of [outer,inner]){
   const {x:w,y:h}=panel
   for(let x=0;x<w;x++){
    const streak=.34+.33*(1+sin(x*tau*17/w+seed))+.31*noise(seed+x)
    for(let y=h-1;y>=0;y--){
     const i=lookup(panel,x,y),k=m[i],n=k&63
     if(!n)continue
     const fluid=flow[last(k)]*melt
     if(n*fluid<17)continue
     const distance=(n*fluid-17)*.009*streak*h
     if(distance<1)continue
     if(distance>h*.06&&panel===outer)run=true
     const trail=min(round(distance),round(h*.56))
     const spill=clamp(ceil(trail*.85),1,n-5)
     m[i]=add(k,last(k),-spill)
     const end=y+trail
     // Collect material at the leading edge and leave a thinner trace.
     if(end>=h&&panel===outer){
      trace(m,foot+floor(x/3),last(k),max(1,round(spill*.37)))
     }else trace(m,lookup(panel,x,min(h-1,end)),last(k),max(1,round(spill*.61)))
     if(trail>=4)trace(m,lookup(panel,x,min(h-1,y+floor(trail*.57))),last(k),max(1,round(spill*.28)))
    }
   }
  }
  // Heavy dry coats pull apart as they melt. Gaps cluster rather than
  // appearing everywhere as one-pixel noise.
  for(let i=0;i<rim;i++){
   if((m[i]&63)<40||melt<.48||noise(seed+313*i)>.028)continue
   const panel=i<inner.start?outer:inner
   const y=floor((i-panel.start)/panel.x),x=(i-panel.start)%panel.x
   const r=panel===outer?1+floor(noise(i+63)*3):1
   for(let j=-r;j<=r;j++)for(let a=-r;a<=r;a++){
    const ix=lookup(panel,x+a,y+j)
    if(a*a+j*j<=r*r&&((m[ix]&63)>27))m[ix]=0
   }
   crawl=true
  }
  return {run,crawl}
 }
 function fire(c,now){
  if(c.stage!=='glaze'||cool(c,now)<1)return false
  const m=bed(c),k=c.kiln,heat=c.heatwork=round(k.result*1000)/1000
  const {run,crawl}=flowDown(c,m,heat)
  const notes=c.notes??=[]
  const weights=Array(6).fill(0)
  let lined=0
  for(let i=0;i<count;i++){
   const code=m[i],d=code&63
   if(!d)continue
   const wt=(i>=inner.start&&i<rim?4:1)*min(d,24)
   weights[first(code)]+=wt*(1-mix(code))
   weights[last(code)]+=wt*mix(code)
   if(i>=inner.start&&i<rim)lined+=clamp((d-3)/8)
  }
  c.lined=round(lined*clamp((heat-.62)/.31)*100/(rim-inner.start))/100
  const order=names.map((_,i)=>i).sort((a,b)=>weights[b]-weights[a]).filter(i=>weights[i]>0)
  c.glaze=order[0]??0
  c.coatNames=order.slice(0,3).map(i=>names[i]).join(' · ')||'Bare clay'
  c.stuck=dirtyFoot(c)&&heat>=.78
  c.fire=heat<.91?0:heat>1.1?2:1
  c.firing='Cone '+cone(c)+[' · underfired','',' · overfired'][c.fire]
  if(!c.fire&&order.length)notes.push('The glaze stayed dry and chalky.')
  else if(c.fire===2)notes.push('Too much heat softened the rim.')
  if(c.stuck)notes.push('The foot stuck to the shelf.')
  if(crawl)notes.push('Thick glaze crawled apart.')
  if(run)notes.push('Glaze ran down the wall.')
  if(c.lined<.8&&c.fire&&order.length)notes.push('Bare clay shows inside.')
  // The thin sector of an off-centre pull heats first. It matters
  // even when the mean wall section looks even in profile.
  const bias=c.bias||[0]
  const thin=max(1,min(...c.wall)+min(...bias))
  const thick=max(max(...c.wall)+max(...bias),c.floor||0)
  const stress=clamp((thick-thin-8)/23)*clamp((k.stress-.35)/2)
  const over=clamp((heat-1.08)/.26)
  const before=c.crack||0
  c.crack=clamp(before+stress*.57+over*(.11+.33*clamp((8-thin)/6)))
  if(c.grip&&c.grip.bond<.42&&over>.35)c.crack=clamp(c.crack+.21)
  if(c.crack-before>.24)notes.push('A firing crack opened in the wall.')
  if(over>.07){
   const low=round(noise(c.seed+41)*32)
   c.rim=c.rim.map((z,i)=>clamp(z-over*(4+8*clamp((9-thin)/7))*max(0,cos((i-low)*tau/32))**3,-26,26))
  }
  shrink(c,heat)
  c.stage='fired';c.finishRev=(c.finishRev||0)+1
  commit(c);delete c.kiln
  return true
 }
 function shrink(c,heat){
  const scale=1-clamp((heat-.55)/.48)*[.038,.065,.09][c.body]
  const scaled=v=>round(v*scale*100)/100
  for(const k of ['form','wall','rim','relief','bias'])if(c[k])c[k]=c[k].map(scaled)
  for(const k of ['h','open','depth','floor','footH','footR','cutDepth','dx','dz'])if(c[k]!=null)c[k]=scaled(c[k])
  if(c.mass)c.mass=round(c.mass*scale**3)
  if(c.grip)c.grip.reach=scaled(c.grip.reach)
  if(c.stamp)for(const k of ['x','z','size'])c.stamp[k]=scaled(c.stamp[k])
  if(c.breach)c.breach=c.breach.map(scaled)
  if(c.holes)c.holes=c.holes.map(([x,y])=>[scaled(x),scaled(y)])
 }
 // The atlas is a material seen under the same light as the wet wheel.
 // A fresh ash bath, a thin celadon wash and dark iron breaking through
 // white all respond differently to thickness and to the clay beneath.
 const reactions={1:[30,-6,-31],2:[-24,18,13],3:[5,20,9],4:[5,18,-19],5:[18,-26,-13],
  12:[-15,-22,-12],13:[18,2,-15],14:[30,3,-23],15:[27,-7,-7],23:[-13,4,23],
  24:[-12,12,8],25:[5,-17,25],34:[21,18,5],35:[20,0,7],45:[23,-5,-12]}
 // Interpolate mineral colour before projection. This lets the same dip
 // resolve cleanly into a lip, the back wall and a tiny shelf thumbnail.
 let current
 function atlas(c){
  if(current?.c===c&&current.rev===c.finishRev&&current.stage===c.stage)return current.art
  const hot=c.stage==='fired',body=c.body||0,heat=hot?c.heatwork??1:0
  const melt=hot?clamp((heat-.57)/.4):0,over=clamp((heat-1.04)*3.7)
  const base=slip[body].map((v,k)=>v+(fired[body][k]-v)*melt)
  const m=bed(c),seed=c.seed|0
  const material=new Uint8ClampedArray(count*4)
  for(let i=0;i<count;i++){
   const k=m[i],d=k&63,ix=i*4
   if(!d){material[ix]=base[0];material[ix+1]=base[1];material[ix+2]=base[2];continue}
   const a=first(k),b=last(k),t=mix(k)
   const x=i%192,y=floor(i/192),react=reactions[min(a,b)*10+max(a,b)]
   const grain=noise(47117*i+seed)
   const cloud=hot?noise(seed+floor(x/2)+floor(y/3)*101):0
   const breakage=hot&&((i>=rim&&i<foot)||(y<2&&i<inner.start))
   // A shoulder breaks pale. A groove retains a darker line. These
   // marks come from the thrown wall and turn with the pot.
   let pool=0
   if(hot&&i<inner.start){
    const row=round(y*11/(outer.y-1)),j=wrap(round((x/outer.x-.5)*32),32)
    const hollow=(c.form[max(0,row-1)]+c.form[min(11,row+1)])*.5-c.form[row]
    pool=clamp((hollow-(c.relief?.[row*32+j]||0))*.044,-.35,.35)
   }
   const opacity=(hot?.91:.84)*clamp(d*(1+pool)/(breakage?21:13))+.06
   const dense=clamp((d-10)/25+pool)
   const speck=hot&&grain<.019?-.25:0
   const amt=hot?(1.14-.26*dense+.06*(grain-.5)+.047*(cloud-.5)-over*.25+speck):(1.09-.23*dense+.04*(grain-.5))
   for(let j=0;j<3;j++){
    const rawTone=raw[a][j]+(raw[b][j]-raw[a][j])*t
    let gloss=ripe[a][j]+(ripe[b][j]-ripe[a][j])*t
    if(react)gloss+=react[j]*4*t*(1-t)*(.58+.8*cloud)
    // Iron in red earthenware shows through a thinner application.
    if(body===0)gloss+=(1-dense)*(.48+cloud)*[13,-5,-12][j]
    if(breakage)gloss=gloss*.76+[68,39,9][j]
    const res=rawTone+(gloss-rawTone)*melt
    material[ix+j]=base[j]+(res*amt-base[j])*opacity
   }
   material[ix+3]=hot?min(255,255*melt*opacity*(.82+dense*.48)):18+d
  }
  const art=current?.c===c?current.art:{
   width,height,outer:new Uint8ClampedArray(4*width*height),
   inner:new Uint8ClampedArray(4*width*height),rim:new Uint8ClampedArray(4*width)
  }
  function enlarge(w,h,start,target){
   const dx=width/w,dy=h===1?1:height/h
   for(let row=0;row<h;row++){
    const src=(start+row*w)*4,out=row*dy*width*4
    for(let i=0;i<w;i++){
     const a=src+i*4,b=i===w-1?src:a+4
     for(let j=0;j<4;j++){
      const v=material[a+j],dv=(material[b+j]-v)/dx
      let k=out+i*dx*4+j
      for(let p=0;p<dx;p++,k+=4)target[k]=v+dv*p
     }
    }
   }
   for(let row=0;row<h;row++){
    const a=row*dy*width*4,b=row===h-1?a:a+width*4*dy
    for(let n=1;n<dy;n++){
     const k=a+n*width*4,f=n/dy
     for(let j=0;j<width*4;j++)target[k+j]=target[a+j]+(target[b+j]-target[a+j])*f
    }
   }
  }
  enlarge(outer.x,outer.y,0,art.outer)
  enlarge(inner.x,inner.y,inner.start,art.inner)
  enlarge(64,1,rim,art.rim)
  art.grip=material.slice((grip+32)*4,(grip+33)*4)
  art.handle=material.slice(grip*4,count*4)
  art.foot=material.slice(foot*4,foot*4+4)
  art.ring=material.slice(foot*4,grip*4)
  current={c,stage:c.stage,rev:c.finishRev,art}
  return art
 }
 function importStrokes(c){
  if(c.glazeMap||(!c.legacyCoat&&!c.marks?.length))return
  const id=c.glaze||0
  bed(c).fill(add(0,id,16),0,foot)
  if(c.grip)bed(c).fill(add(0,id,16),grip)
  for(const mark of c.marks||[]){
   const d=mark.d
   for(let i=0;i<d.length;i+=2){
    const x=d[i],y=d[i+1],dx=wrap(x-(d[i-2]??x)+384,768)-384,dy=y-(d[i-1]??y)
    const n=max(1,ceil(hypot(dx,dy)/3))
    for(let j=0;j<n;j++)
     daub(c,1,wrap(x-dx*j/n,768)/768,clamp((y-dy*j/n)/208),[4,3,1,5][mark.ink],19,(mark.w||5)*.5)
   }
  }
  delete c.legacyCoat
  commit(c)
 }
 function rgb(color,scale=1,bias=0){
  return 'rgb('+color.slice(0,3).map(v=>round(clamp(v*scale+bias,0,255))).join(',')+')'
 }
 // Miniature fired sample jars. The selected lid lifts to show the dry
 // mineral colour inside while the glaze on the jar remains fully fired.
 function jar(canvas,id,open){
  const g=canvas.getContext('2d'),{oval,box,dot,line}=SceneRaster.pens(g)
  const tint=ripe[id]
  g.clearRect(0,0,56,56)
  oval(29,50,21,4,'#1a0c12bf')
  oval(28,47,16,5,'#1d0f13')
  oval(28,46,16,5,'#ba6837')
  oval(28,45,17,5,'#7a2c19')
  for(let y=15;y<=48;y++){
   const a=clamp((y-15)/32),r=round(15+6*sin(PI*a)**.6)
   line(28-r,y,28+r,y,'#1f1015')
   for(let j=1-r;j<r;j++){
    const x=j/r,v=(.46+.70*cos(1.8*(x+.32))+.25*max(0,x)**6)*(1-.45*a**3)
    const g=.9*sin(y*2.38-j*.48)+.64*cos(y*.75+j*1.58)
    dot(28+j,y,rgb(tint,v,8*g+(x<-.4&&x>-.61?18:0)))
   }
  }
  oval(28,18,17,4,'#271010')
  oval(28,17,17,4,'#eaad6a')
  oval(28,16,17,4,'#895124')
  oval(28,15,17,4,'#ffc579')
  if(open){
   oval(28,15,15,3,'#613019')
   oval(28,16,14,2,rgb(raw[id]))
   dot(19,15,'#fff3d7',6)
   box(35,16,3,7,rgb(raw[id]));dot(35,22,'#ffe4c1',2)
  }else{
   oval(28,14,17,4,'#451f18')
   oval(28,13,16,4,'#d78636')
   oval(28,11,15,5,'#542714')
   oval(28,11,14,4,'#b96528')
   oval(26,10,12,3,'#e19d48')
   oval(28,8,5,4,'#522013')
   oval(28,7,4,4,'#b56822')
   oval(27,6,3,3,'#e9ad4f')
   dot(25,5,'#fff2b0',3);dot(14,12,'#ffe8a7',6)
  }
  box(15,25,2,12,'#ffebbc75');box(16,26,2,6,'#fff3cebf')
  dot(16,24,'#ffedb6',4);dot(14,40,'#fff9ce',2)
  line(39,42,43,35,'#ffeed43c')
  dot(17,48,'#edac64',10)
 }
 function flues(g,heat,t,reduced){
  const {oval,line,dot}=SceneRaster.pens(g)
  const h=clamp(heat/1.18)
  for(const k of [-1,1]){
   const x=480+248*k,y=354
   const grate=SceneRaster.shape(g)(x,y,k,1)
   grate('#6f311a',-57,-11,55,-11,69,6,-52,6)
   grate('#2e1316',-54,-9,51,-9,63,4,-49,4)
   line(x-53*k,y+7,x+68*k,y+7,'#ffd07b')
   for(let i=0;i<14;i++){
    const v=round(x+k*(i*7.5-48))
    if(h>.02){
     oval(v,y,6,3,'#a7380d')
     oval(v,y-1,5,2,'#fc7f19')
    }
    line(v-2*k,y-7,v+6*k,y+5,'#3d1e16',2)
    line(v-1*k,y-7,v+7*k,y+5,'#c7722a')
    if(h<=.02)continue
    const u=reduced?0:t,a=i*5.18+1.75*k,q=sin(u*(5.2+1.27*noise(i))+a)
    const length=h**.75*(.49+q*.21+.56*noise(53*i+k+1))*(24+58*h)
    const d=7*sin(a+u*4.57)-k*10*h
    const tip=SceneRaster.shape(g)(v,y,1,length/32)
    tip('#ed420b94',-9,0,-8,-9,-3,-14,d,-33,d+4,-18,5,-10,8,-8,9,0)
    tip('#ff9821cc',-6,0,-5,-8,d,-23,d+2,-12,7,-6,7,0)
    tip('#fff495d9',-4,0,-3,-5,d*.5,-12,5,-3,5,0)
    dot(v-2,y-2,'#fff6bf',4)
    if(h>.42&&i%2){
     const rise=(noise(i+42)+u*(.38+.16*noise(i)))%1
     const z=v-k*18*rise+5*rise*sin(18*rise+i)
     line(z,352-rise*111*h,z-k,350-rise*111*h,rise<.4?'#fff59acc':'#ffc453a0')
    }
   }
  }
 }
 const coneNames=[['05','04','03'],['5','6','7'],['9','10','11']]
 const bend=(work,i)=>clamp((work-(.61+.178*i))/.203)
 function cones(g,c,heat,work){
  const {box,oval,line,dot}=SceneRaster.pens(g)
  const slab=SceneRaster.shape(g)(480,346)
  oval(490,363,123,10,'#5e1c0c88')
  slab('#4f2017',-120,0,-110,-10,110,-10,120,0,120,24,-120,24)
  slab('#db8b51',-119,0,-109,-9,109,-9,119,0)
  box(361,346,238,23,'#894121')
  box(362,347,236,20,'#b06937');box(362,352,236,16,'#99512d')
  dot(361,346,'#ffd18c',238);dot(363,367,'#b97041',232)
  for(let i=0;i<60;i++)dot(364+noise(i*3)*228,349+noise(i+71)*16,i%2?'#ffd68636':'#441a1898',1+i%3)
  // These are witness cones, not needles. As heatwork accumulates the
  // tip curls over first. At maturity it hangs one clay thickness clear.
  for(let i=0;i<3;i++){
   const x=394+i*76,y=342
   oval(x+3,y,15,3,'#5f2114')
   oval(x+4,y-1,11,2,'#862d14')
   const f=bend(work,i)
   const hot=clamp(heat)
   const color=[[207,151,103],[251,222,171],[204,156,113]][i]
   color[0]+=hot*49;color[1]+=hot*12;color[2]-=hot*32
   function stroke(side,pad,ink){
    let a=x,b=y
    for(let j=0;j<62;j++){
     const t=j/61,theta=.12+f**1.15*3.87*clamp((t-.12)/.88)**1.37
     const w=.19+(1-t)*10.1+pad
     const xx=a+side*cos(theta)*w,yy=b+side*sin(theta)*w
     line(a-cos(theta)*w,b-sin(theta)*w,xx,yy,ink,2)
     a+=sin(theta);b-=cos(theta)
    }
   }
   stroke(1,1.6,'#6c2e13')
   stroke(1,0,rgb(color,.76,18*hot))
   stroke(.16,0,rgb(color,1,20*hot))
   stroke(-.68,0,rgb(color,1.18,30*hot))
   // Dark inset holds the small cone number against the firelight.
   box(x-16,348,34,19,i===1?'#ffcc74':'#7c361c')
   box(x-15,349,32,17,'#401d16')
   g.font='bold 16px Cedar,monospace';g.textAlign='center'
   g.fillStyle=i===1?'#fff4ba':'#f1ba81'
   g.fillText(coneNames[c.body][i],x+1,363)
  }
 }
 function toolArt(g,kind,p,id){
  const {x,y}=p,fill=rgb(raw[id])
  const {dot,box,oval,line}=SceneRaster.pens(g)
  const poly=SceneRaster.shape(g)(round(x),round(y))
  if(kind==='Pour'){
   const v=48
   // The spout and the falling ribbon meet at the same point.
   line(x-2,y-v-4,x-2,y,fill,5);line(x-1,y-v,x-1,y,'#ffeed2db')
   line(x+2,y-v,x+2,y,'#3e252946')
   oval(x,y,7,2,'#3519275c');oval(x,y-1,6,2,fill);dot(x-4,y-2,'#fff2da',7)
   const jug=SceneRaster.shape(g)(round(x),round(y-v))
   for(const [r,ink] of [[7,'#391516'],[5,'#af5f28'],[2,'#ffc468']]){
    for(let a=0;a<=PI;a+=.053)
     oval(x+46-13*cos(a)+9*sin(a),y-v-15-17*sin(a)-7*cos(a),r,r,ink)
   }
   jug('#351a17',-4,-9,18,-23,29,-28,40,-28,70,-10,69,-4,49,22,41,24,9,8,1,-3,-4,-1)
   jug('#914420',0,-8,20,-22,29,-26,39,-26,68,-9,66,-3,48,19,42,22,11,6,3,-4)
   jug('#cb7830',3,-6,21,-20,31,-22,55,-12,60,-8,43,18,19,8)
   jug('#ffc767',7,-5,20,-18,26,-18,46,-6,32,10,15,3)
   jug('#e89943',8,-5,21,-15,36,-5,27,7)
   jug('#ffc565',45,20,66,-8,68,-6,48,22)
   jug('#522218',-3,-9,16,-28,25,-32,32,-28,32,-23,23,-12,4,-2,1,0,-5,-1)
   jug('#ea9445',-3,-9,16,-27,25,-30,30,-27,29,-23,22,-14,3,-4,1,-2,-3,-3)
   jug('#502119',-2,-8,16,-25,24,-28,27,-26,26,-23,19,-14,3,-5,1,-3,-2,-3)
   jug(fill,-2,-7,16,-21,24,-24,19,-15,2,-3)
   line(x+9,y-v-17,x+20,y-v-27,'#fff0ba',2)
   line(x+4,y-v-5,x+19,y-v-16,'#fff0ba')
   line(x+13,y-v+3,x+25,y-v+10,'#fff9db')
   dot(x+17,y-v-18,'#fff4d9',4)
  }else if(kind==='Wipe'){
   oval(x+4,y+4,22,11,'#32181e73');oval(x+6,y,22,12,'#723417')
   oval(x+6,y-4,22,12,'#bb5e18');oval(x+6,y-8,21,10,'#ec9f30')
   for(let i=0;i<40;i++){
    const a=noise(i*59)*2-1,b=noise(i+22)*2-1
    if(a*a+b*b>1)continue
    box(x+6+20*a,y-8+10*b,1+i%3,1+i%2,i%2?'#824313':'#ffe3a0')
   }
   dot(x-7,y+5,fill,9);dot(x+3,y+6,fill,6)
  }else if(kind==='Trail'){
   poly('#34130e',0,0,12,-15,12,-21,32,-47,48,-52,59,-43,55,-30,24,-8,16,-8)
   poly('#b74f1f',14,-18,32,-44,47,-50,57,-42,51,-30,25,-10)
   poly('#f59047',16,-19,32,-41,46,-47,42,-39,20,-17)
   poly('#ffd484',1,-1,13,-14,17,-11)
   oval(x,y,2,2,fill)
  }else{
   poly('#371311',10,-11,88,-73,93,-72,94,-67,21,-1)
   poly('#82350f',19,-12,89,-72,93,-70,92,-67,23,-6)
   poly('#ef994d',23,-14,89,-72,91,-71,23,-11)
   poly('#5c1e0d',9,-10,32,-26,40,-17,16,1)
   poly('#db8e35',10,-9,31,-24,38,-18,16,-1)
   poly('#fff6b7',13,-10,33,-24,34,-22,13,-7)
   poly('#512114',-6,4,-4,-7,11,-13,20,-2,12,6)
   poly('#e1a969',-4,3,-1,-8,10,-12,18,-4,10,5)
   poly(fill,-5,4,0,-8,8,-9,11,5)
  }
 }

 // The zinc bath belongs on the wheel. Keep the back rim behind the
 // bisque and let the waterline cut across the rotating surface.
 function bath(g,id,front,ripple){
  const {oval,box,dot,line}=SceneRaster.pens(g),base=raw[id]
  if(!front){
   oval(486,356,183,31,'#220d12b0')
   oval(480,350,167,28,'#351817')
   for(let i=0;i<70;i++){
    const r=161+round(.44*i)
    oval(480,348-i,r,26,i%4?'#9f6139':'#894227')
   }
   oval(480,291,199,27,'#402017');oval(480,290,197,26,'#f6c377')
   oval(480,290,193,25,'#562719');oval(480,290,190,22,'#b36a36')
   oval(480,291,187,19,rgb(base))
   return
  }
  for(let i=0;i<19;i++){
   const r=round(187*Math.sqrt(1-(i/19)**2))
   dot(480-r,291+i,rgb(base,1-.003*i),2*r)
  }
  for(let x=-198;x<=198;x++){
   const v=x/198,u=Math.sqrt(1-v*v)
   const y=round(289+23*u),h=round(13+54*u)
   const l=clamp(.62+.52*u-.31*v+.38*exp(-((v+.46)**2)*77),.24,1.6)
   const base=[154,92,51]
   box(480+x,y,1,h,rgb(base,l))
   box(480+x,y+h-6,1,6,rgb(base,l*.6));dot(480+x,y+h-7,rgb(base,l*1.1))
   box(480+x,y+7,1,3,rgb(base,.64*l));dot(480+x,y+10,rgb(base,1.08*l))
   box(480+x,y-1,1,6,rgb([209,148,83],l))
   dot(480+x,y-2,rgb([255,202,116],l))
   dot(480+x,y-3,'#60351e')
  }
  for(const d of [-1,1]){
   const x=480+153*d
   box(x-10,315,20,24,'#623b23');box(x-8,314,16,24,'#874823')
   for(const y of [319,333]){oval(x,y,4,3,'#4f2417');oval(x-1,y-1,3,2,'#efb258');dot(x-2,y-2,'#ffe48d',2)}
   for(let j=0;j<8;j++){
    const p=470+(39+j*12)*d,h=302-j
    line(p,h,p+4+j,h,'#ffffff41')
   }
  }
  if(ripple>0)for(let i=0;i<3;i++){
   g.beginPath();g.ellipse(480,290,79+24*i+8*ripple,5+i*2+2*ripple,0,.33,.97*PI)
   g.lineWidth=1;g.strokeStyle='#fff9d7b8';g.stroke()
  }
 }
 function door(g){
  const {box,oval,dot,line}=SceneRaster.pens(g)
  // The plug goes in as soon as the gas is shut off. Only the spy hole
  // gives away the heat. The fired glaze is revealed at unloading.
  for(let y=18;y<=380;y++){
   const radius=y<234?round(348*Math.sqrt(1-((234-y)/216)**2)):348
   const edge=480-radius
   const t=y/380
   dot(edge-6,y,'#231011',radius*2+12)
   dot(edge,y,'#8a512b',radius*2);dot(edge+2,y,'#ec9c4c',radius*2-5)
   dot(edge+6,y,'#663417',radius*2-12)
   const rim=max(0,radius-20)
   if(y>35&&y<364)dot(480-rim,y,rgb([66,62,58],1.33-.88*t+noise(y)*.031),2*rim)
  }
  // Cast iron carries warm reflected light on the upper and lower
  // bevels. Rough patches hug the edge of the opening.
  const arch=new Path2D()
  arch.moveTo(159,359);arch.lineTo(159,232)
  arch.ellipse(480,232,321,190,0,PI,tau);arch.lineTo(801,359);arch.closePath()
  g.save();g.clip(arch)
  const k=g.createRadialGradient(441,204,6,475,204,342)
  k.addColorStop(0,'#84624a5c');k.addColorStop(.44,'#23111681');k.addColorStop(1,'#100a11bc')
  g.fillStyle=k;g.fillRect(152,36,654,334)
  for(let i=0;i<1200;i++){
   const x=162+637*noise(i+313),y=43+314*noise(i+149)
   const edge=((x-480)/321)**2+((y-232)/190)**2
   if(edge<.77&&i%3)continue
   box(x,y,1+i%5,i%3?1:2,i%4?'#f5be8520':'#170c16aa')
  }
  g.restore()
  g.strokeStyle='#180f13';g.lineWidth=3;g.stroke(arch)
  g.translate(0,-3);g.lineWidth=1;g.strokeStyle='#e4a3538c';g.stroke(arch);g.translate(0,3)
  {
   const x=161
   for(const y of [247,314]){
    const p=SceneRaster.shape(g)(x,y)
    p('#1b0c10',-45,-9,59,-7,68,1,55,12,-45,10)
    p('#6c321d',-45,-8,55,-6,65,0,55,8,-45,8)
    p('#c67137',-45,-8,55,-6,65,0,55,-4,-45,-6)
    box(x-29, y-16,19,33,'#2c1314')
    box(x-28, y-15,16,30,'#a2572f')
    box(x-26, y-13,5,26,'#e8a459')
    for(const i of [14,46]){
     oval(x+i,y,5,5,'#451d16');oval(x+i,y-1,4,4,'#a06a3a')
     dot(x+i-3,y-3,'#ffdca1',4)
    }
   }
  }
  // A single hinge side and a sliding bolt opposite it.
  box(742,267,101,28,'#231112');box(744,269,98,21,'#6c3219')
  for(const x of [764,817]){
   box(x,260,16,42,'#231113');box(x+2,261,13,37,'#965125')
   box(x+3,264,11,21,'#c57438');dot(x+3,263,'#ffe09b',10)
  }
  box(748,274,86,12,'#402018');box(749,274,84,9,'#c88644');dot(748,275,'#ffe498',85)
  oval(750,280,12,12,'#241213');oval(750,278,11,10,'#8d381f')
  oval(748,276,6,6,'#dc873d');dot(743,274,'#ffe5a0',7)
  for(const x of [158,802])for(const y of [230,290,350]){
   oval(x,y,7,7,'#1d1014');oval(x,y-1,5,5,'#ad6c36');dot(x-4,y-4,'#ffdd90',5);line(x-3,y+2,x+3,y-2,'#4c2217')
  }
  for(const [w,col] of [[68,'#241316'],[66,'#cf8644'],[62,'#5a3724'],[54,'#ffb263'],[52,'#211117'],[45,'#4a2418']])oval(480,175,w,w,col)
  for(let i=0;i<8;i++){
   const x=480+58*sin(tau*i/8),y=175+58*cos(tau*i/8)
   oval(x,y,4,4,'#221416');oval(x,y-1,3,3,'#b17742');dot(x-2,y-3,'#ffd48d',3)
  }
  for(const x of [400,560]){
   oval(x,303,23,19,'#241015');oval(x,301,21,19,'#9a562b');oval(x,300,19,16,'#642c1a')
   oval(x,291,13,17,'#381716');oval(x,290,11,15,'#804926');dot(x-6,282,'#daa962',7)
  }
  box(390,276,180,25,'#391618');box(390,277,180,18,'#7a3822')
  box(390,278,180,8,'#be6a3b');dot(397,280,'#f4ac5b',163);dot(394,290,'#381916',166)
  for(const x of [393,551]){
   box(x,276,14,23,'#4c2a1c');box(x+2,276,10,22,'#b87239');box(x+2,278,10,4,'#f9bf69')
  }
 }
 function tongs(g,box,c){
  const {line,oval,dot}=SceneRaster.pens(g)
  const x=box.cx,y=box.top
  const pivot=y-56,r=c.form[0]||box.R
  for(const d of [-1,1]){
   const px=x+d*(r-4),q=x-d*27
   for(const [w,col] of [[7,'#29141a'],[5,'#98562d'],[2,'#e9a450']]){
    const z=w*.5
    line(px-z,y+8,px+d*7-z,y-17,col,w)
    line(px+d*7-z,y-17,x-z,pivot,col,w)
    line(x-z,pivot,q-z,pivot-17,col,w)
    g.fillStyle=col;g.fillRect(q-z,pivot-620,w,607)
   }
   for(const [w,col] of [[13,'#3b1a16'],[10,'#90402a'],[4,'#ca6136']])
    {g.fillStyle=col;g.fillRect(q-w*.5,pivot-560,w,530)}
   oval(px,y+7,5,5,'#3e2020');oval(px,y+6,4,3,'#af6938');dot(px-2,y+4,'#ffe2a6',3)
  }
  oval(x,pivot,9,9,'#271720');oval(x,pivot,7,7,'#b77739')
  oval(x-1,pivot-1,4,4,'#61321a');dot(x-3,pivot-5,'#ffe8a1',4)
 }
 const tools=['Brush','Trail','Pour','Dip','Wipe']
 function mount(env){
  const {s,c,g,canvas,button,tray,link,swatches,root,fx,say,painter,C,B,W,H,U,V}=env
  if(c.stage==='bisque')c.stage='glaze'
  importStrokes(c)
  let id=c.pickGlaze??c.glaze??0,tool=c.glazeTool||'Brush'
  let spinning=false,drag=null,cursor=null,keys=false,b,view,dirty=false
  let lastAngle=-1,lastRev=-1,lastMode,spinKey,toolKeys=[],jars=[],saveIn=0
  let level=-1,tilt=0,hot=false,flame=0,draining=0
  const footH=c.footH??c.cutDepth??3
  const rate=fillRate(c)
  const layer=env.tile(960,540),pool=env.tile(W,H)
  const water=pool.createImageData(W,H)
  let plug=false
  const sound=window.ClaySound?.start(s)
  const help='1 to 6 select glazes. B brush, T trail, P pour, D dip, W wipe. Arrows move, hold Space to apply. Shift and arrows turn. S spins. Enter loads the kiln.'
  const mode=()=>!c.kiln?c.loaded?'ready':'work':c.kiln.coolAt==null?'lit':cool(c,Date.now())>=1?'open':'cool'
  function store(){
   if(dirty){commit(c);dirty=false}
   env.save()
  }
  function touch(){
   dirty=true;c.finishRev=(c.finishRev||0)+1
  }
  function spin(v){
   spinning=!!v;env.spin(spinning)
   if(!v)sound?.update(0,0,0,0,c.angle)
   if(spinKey){
    spinKey.setAttribute('aria-pressed',String(spinning))
    spinKey.textContent=spinning?'Stop':'Spin'
   }
  }
  function choose(i){
   if(drag)up()
   id=i;c.pickGlaze=i
   jars.forEach((b,n)=>{
    b.setAttribute('aria-pressed',String(n===id));jar(b.firstChild,n,n===id)
   })
   fx('mug',.47)
   if(tool==='Wipe')select('Brush')
   say(names[id]+' · '+['Clear over ridges','Iron red','Deep cobalt','Soft satin','Runs in heat','Dark in pools'][id],1.75)
   store()
  }
  function select(k){
   if(drag)up()
   tool=c.glazeTool=k;level=-1;tilt=0;draining=0
   if(k==='Dip')spin(false)
   if(spinKey)spinKey.disabled=k==='Dip'
   toolKeys.forEach((el,i)=>el.setAttribute('aria-pressed',String(k===tools[i])))
   // The dipping tongs lift the work off the wheel. Consecutive keys
   // can arrive before the next frame, so update the contact transform
   // before accepting a brush or sponge at the old height.
   if(view&&view.dunk!==(tool==='Dip'))work(0,0)
   cursor=null;keys=false;fx('cloth',.36);store()
  }
  function power(v){
   if(mode()!=='lit')return
   c.kiln.power=clamp(v,0,2);fx('peg',.55)
   toolKeys.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===c.kiln.power)))
   store()
  }
  function proceed(){
   if(drag)return
   switch(mode()){
    case 'work':c.loaded=true;fx('slide',.6);break
    case 'ready':
     if(!light(c))return
     s.discover.fireEnd=s.elapsed+240
     fx('oven',.65);flame=1.23;break
    case 'lit':
     // Releasing a double tap on Light should not ruin a whole piece.
     if(c.kiln.temp<.18)return
     if(!shut(c,Date.now()))return
     fx('slide');break
    case 'cool':return
    case 'open':
     if(!fire(c,Date.now()))return
     delete c.loaded;delete c.pickGlaze;delete c.glazeTool
     fx('slide',.5)
     env.next();return
   }
   controls();store()
  }
  function beforeFire(){
   if(mode()!=='ready')return
   delete c.loaded;fx('cloth',.42);controls();hot=false;work(0,0);store()
  }
  function controls(){
   const page=lastMode=mode()
   root.dataset.heat=page;canvas.style.cursor=page==='open'?'pointer':''
   spin(false);spinKey=null;toolKeys=[];jars=[]
   cursor=null;keys=false
   delete root.dataset.pouring
   for(const el of [tray,link,swatches])el.replaceChildren()
   const item=(label,fn,cls)=>button(tray,label,fn,cls)
   if(page==='work'){
    canvas.setAttribute('aria-label',help)
    jars=names.map((name,i)=>{
     const b=button(swatches,'',()=>choose(i))
     const icon=document.createElement('canvas')
     icon.width=56;icon.height=56;icon.setAttribute('aria-hidden','true')
     jar(icon,i,id===i);b.append(icon)
     b.title=name+' glaze';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===id))
     return b
    })
    toolKeys=tools.map(k=>{
     const el=item(k,()=>select(k));el.setAttribute('aria-pressed',String(k===tool))
     return el
    })
    spinKey=item('Spin',()=>{if(drag)up();spin(!spinning);fx('click',.4)})
    spinKey.disabled=tool==='Dip';spin(false)
    item('Kiln',proceed,'fire')
   }else if(page==='ready'){
    canvas.setAttribute('aria-label','Loaded kiln. Backspace returns to glazing. Enter lights the kiln.')
    item('‹ Glaze',beforeFire)
    item('Light kiln',proceed,'fire')
   }else if(page==='lit'){
    canvas.setAttribute('aria-label','Firing. 1 low, 2 steady, 3 high. Enter to shut off the flame as the middle cone bends.')
    toolKeys=['Low','Steady','High'].map((name,i)=>{
     const el=item(name,()=>power(i));el.setAttribute('aria-pressed',String(c.kiln.power===i))
     return el
    })
    item('Shut off',proceed,'fire')
   }else if(page==='cool'){
    canvas.setAttribute('aria-label','The kiln is cooling. You can come back later.')
    item('Leave to cool',()=>env.api.close())
   }else{
    canvas.setAttribute('aria-label','The kiln is cool. Press Enter to open.')
    item('Open kiln',proceed,'fire')
   }
  }
  function prompt(){
   const page=mode()
   if(page==='ready'){
    if(dirtyFoot(c))return 'Glaze under the foot can fuse to the shelf.'
    if(!bed(c).some(Boolean))return 'Bare clay · Lighting the kiln seals this choice.'
    return 'Cone '+cone(c)+' · Watch the middle cone. Heat keeps building after shutoff.'
   }
   if(page==='lit'){
    const k=c.kiln,f=bend(k.work,1)
    if(k.work>1.075)return 'The guard cone is bending.'
    if(f>.99)return 'The middle cone is down. The guard cone is next.'
    if(f>.14&&k.temp>1.14)return 'The middle cone is curling. High heat carries further.'
    if(f>.44)return 'The middle cone is bending. The bricks still hold heat.'
    if(k.work>.64)return 'Watch the middle cone curl. Shut off as the tip nears the shelf.'
    if(k.work>.31)return 'Heat is building. The left cone bends first.'
    return 'Cone '+cone(c)+' · Shut off as the middle tip nears the shelf.'
   }
   if(page==='cool')return 'Cooling · You can come back later.'
   if(page==='open')return 'The kiln is cool.'
   if(drag?.kind==='turn')return 'Turn the piece by hand.'
   if(tool==='Wipe'&&drag?.last?.face===5&&dirtyFoot(c))return 'The glaze lifts as the foot turns.'
   if(tool==='Wipe')return dirtyFoot(c)?'Hold the sponge at the foot as it turns.':'Wipe the wet coat. The foot is clean.'
   if(tool==='Dip')return dirtyFoot(c)&&!drag?'Glaze on the foot · Wipe before firing.':'Pull down into the bath. Move sideways to tilt.'
   if(tool==='Pour'){
    if(pierced(c))return drag?.kind==='Pour'?'The glaze runs through the hole.':dirtyFoot(c)?'Check the foot before firing.':'Hold inside to coat the pierced walls.'
    if(drag?.kind==='Pour')return drag.time*rate>1.33?'Over the lip.':drag.time*rate>.88?'Nearly full.':'The glaze climbs the walls.'
    return 'Hold inside to pour. Release before it spills.'
   }
   if(tool==='Trail')return 'Trail a fine line. A thick bead can run.'
   if(spinning)return 'Hold the brush still for a band.'
   return names[id]+' · Brush on thin coats. Drag the wheel to turn.'
  }
  function local(p){
   return {x:round((p.x-480)/view.k+C),y:round((p.y-view.y)/view.k+B)}
  }
  const centerU=()=>wrap(.5-c.angle/tau,1)
  function sample(p){
   if(!view||!b)return
   const {x,y}=local(p),box=b.box,dx=x-box.cx
   if(tool==='Wipe'){
    const r=c.footR||box.r
    const dz=box.angle*(r-Math.sqrt(max(0,r*r-dx*dx)))
    if(abs(y-B+dz)<=max(17,footH+10)&&abs(dx)<r+18)
     return {face:5,u:wrap(centerU()+Math.asin(clamp(dx/r,-1,1))/tau,1),v:1}
   }
   const handle=b.grip?.hit?.(x,y)
   if(handle!=null)return {face:6,u:0,v:handle}
   if(x>=0&&x<W&&y>=0&&y<H){
    const j=y*W+x,q=b.uv[j],face=b.face?.[j]??(q<0?0:1)
    if(face&&q>=0)return {face,u:wrap((q%U-b.du)/U,1),v:clamp(floor(q/U)/(V-1))}
   }
  }
  function point(p){
   const m=sample(p)
   if(!m){drag.last=null;return}
   if(m.face===5){
    wipeFoot(c,m.u);drag.last=m;touch();return
   }
   if(m.face===6){
    const v=round(m.v*63),r=tool==='Trail'?1:5
    const last=drag.last?.face===6?round(drag.last.v*63):v
    if(last===v&&drag.last?.face===6)return
    for(let i=max(0,min(last,v)-r);i<=min(63,max(last,v)+r);i++)
     trace(bed(c),grip+i,id,tool==='Wipe'?-15:tool==='Trail'?7:3)
    drag.last=m;touch();return
   }
   const prev=drag.last?.face===m.face?drag.last:m
   const dx=wrap(m.u-prev.u+.5,1)-.5,dy=m.v-prev.v
   const radius=tool==='Wipe'?18:tool==='Trail'?3.6:13
   const step=radius*.44
   const depth=m.face>=3?insideLength(c):c.h
   const radiusAtTip=c.floorUV&&m.face===4?depth*(1-m.v):c.form[round(m.v*11)]
   const distance=hypot(dx*tau*radiusAtTip,dy*depth)
   if(drag.last===prev&&distance<step*.82)return
   const n=max(1,ceil(distance/step))
   const dose=tool==='Wipe'?-11:tool==='Trail'?6:3
   for(let i=1;i<=n;i++){
    daub(c,m.face,wrap(prev.u+dx*i/n,1),clamp(prev.v+dy*i/n),id,dose,radius)
   }
   drag.last=m;drag.amount=0;touch()
  }
  function turn(x){c.angle=wrap(c.angle+x,tau)}
  function down(p){
   if(drag)return
   if(mode()!=='work'){
    if(mode()==='open'&&abs(p.x-480)<125&&abs(p.y-300)<56)proceed()
    return
   }
   if(!b||!view)return
   keys=false;cursor=p
   const m=sample(p)
   const onPot=abs(p.x-480)<b.box.width*view.k+24&&p.y>=view.y-(B-b.box.rim)*view.k-18&&p.y<=view.y+4
   if(tool==='Dip'){
    level=-1;tilt=0
    drag={kind:'Dip',p,x:p.x,y:p.y,time:0,amount:0}
   }else if(tool==='Pour'&&onPot){
    root.dataset.pouring=''
    drag={kind:'Pour',p,time:0,amount:0};fx('water',.42)
   }else if(m&&tool!=='Pour'){
    drag={kind:tool,p,time:0,amount:0}
    point(p);fx('cloth',.3)
   }else{
    drag={kind:'turn',p,x:p.x,y:p.y,start:c.angle,was:spinning};spin(false)
   }
  }
  function move(p,e){
   if(keys&&drag&&e)return
   keys=false;cursor=p
   if(e?.pointerType==='mouse'&&mode()==='work'&&!drag){
    const over=sample(p)
    canvas.style.cursor=tool==='Dip'?'grab':over?'crosshair':'grab'
   }
   if(!drag)return
   drag.p=p
   if(drag.kind==='turn'){
    c.angle=wrap(drag.start+(p.x-drag.x)*.014,tau)
   }else if(drag.kind==='Dip'){
    level=clamp(((p.y-drag.y-18)/view.k-footH)/c.h,-1,1.13)
    tilt=clamp((p.x-drag.x)*.0036,-.5,.5)
    if(level>(drag.deepest??-1)){drag.deepest=level;drag.pitch=tilt}
   }else if(drag.kind!=='Pour')point(p)
  }
  function up(p){
   if(!drag)return
   if(p&&p!==drag.p)move(p)
   if(drag.kind==='turn'&&p&&hypot(p.x-drag.x,p.y-drag.y)<6)spin(!drag.was)
   // A quick pass through the bath may fall between animation frames.
   if(drag.kind==='Dip'&&drag.deepest!=null){
    if(!drag.wet&&dip(c,drag.deepest,drag.pitch,id,2)){touch();drag.wet=true}
    if(drag.wet)fx('water',.38)
   }
   if(p&&drag.kind==='Pour'&&drag.time<.14&&!drag.wet){
    pour(c,pourU(),id,2,.12);touch()
   }
   delete root.dataset.pouring
   if(drag.kind==='Pour')draining=env.calm?0:clamp(drag.time*rate/1.32)
   if(env.calm){level=-1;tilt=0}
   drag=null
   store()
  }
  function cancel(){
   if(drag)up()
   spin(false);keys=false;cursor=null
  }
  function pen(){
   if(keys&&cursor)return cursor
   if(tool==='Wipe'&&dirtyFoot(c))return {x:480,y:353}
   const fromLip=tool==='Pour'?0:c.h*.5
   return {x:480,y:(tool==='Dip'?273:355)-view.k*(B-b.box.top-fromLip)}
  }
  function key(e){
   const k=e.key.toLowerCase(),page=mode()
   if(k==='enter'){proceed();return true}
   if(page==='ready'&&k==='backspace'){beforeFire();return true}
   if(page==='lit'){
    if('123'.includes(k))power(+k-1)
    else if(k==='arrowleft'||k==='arrowright')power(c.kiln.power+(k==='arrowleft'?-1:1))
    else return false
    return true
   }
   if(page!=='work')return false
   if(!view||!b)return false
   if(k===' '&&!drag){
    cursor=pen()
    down(cursor);keys=true;return true
   }
   if(k.startsWith('arrow')){
    const dx=Number(k==='arrowright')-Number(k==='arrowleft'),dy=Number(k==='arrowdown')-Number(k==='arrowup')
    if(e.shiftKey&&dx){spin(false);turn(dx*.095);return true}
    const p=pen()
    move({x:clamp(p.x+dx*6,290,670),y:clamp(p.y+dy*6,90,469)})
    keys=true;return true
   }
   if(drag)return false
   if('123456'.includes(k))choose(+k-1)
   else if(k==='s'&&tool!=='Dip')spin(!spinning)
   else if('btpdw'.includes(k))select(tools['btpdw'.indexOf(k)])
   else return false
   return true
  }
  function keyup(e){if(keys&&e.key===' ')up(cursor)}
  function pourU(){
   const x=clamp((drag.p.x-480)/(b.box.R*view.k),-1,1)
   return wrap(centerU()+x*.24,1)
  }
  function work(dt,t){
   const dunk=tool==='Dip'
   if(dunk&&!drag){level=max(-1,level-dt*3.85);tilt*=exp(-dt*9)}
   if(draining>0)draining=max(0,draining-dt*2.74)

   const atFoot=drag?.last?.face===5
   const speed=atFoot?2.55:spinning?1.62:0
   if(speed)turn(speed*dt)
   sound?.update(speed*.13,drag?.last?.face ? .25 : 0,.4,0,c.angle)
   env.wheel()
   if(!b||lastRev!==c.finishRev||lastAngle!==c.angle||view?.dunk!==dunk){
    b=painter(c,dunk?.18:.27,false,c.angle,true)
    lastRev=c.finishRev;lastAngle=c.angle
   }
   if(drag){
    drag.time+=dt
    if(drag.kind==='Dip'||drag.kind==='Pour'){
     drag.amount+=dt*(drag.kind==='Dip'?18:21)
     if(drag.amount>=1){
      const dose=floor(drag.amount);drag.amount-=dose
      if(drag.kind==='Dip'){
       if(dip(c,level,tilt,id,dose)){
        touch()
        if(!drag.wet){drag.wet=true;fx('water',.4)}
       }
      }else{
       const u=pourU()
       for(let i=dose-1;i>=0;i--)pour(c,u,id,1,(drag.time-(drag.amount+i)/21)*rate)
       drag.wet=true;touch()
      }
     }
    }else if(drag.kind!=='turn'&&speed)point(drag.p)
    else if(drag.last&&drag.last.face<=4&&(tool==='Brush'||tool==='Trail')){
     // Leave a small bead at a pause. The bristles only carry so much.
     drag.amount+=dt
     if(drag.amount>=.34&&drag.time<2.5){
      const {face,u,v}=drag.last
      daub(c,face,u,v,id,tool==='Trail'?3:1,tool==='Trail'?4:9)
      drag.amount=0;touch()
     }
    }
   }
   if(dirty&&(saveIn+=dt)>.85){store();saveIn=0}
   const k=min(1,(env.range.width-24)/(b.box.width*2+(c.grip?144:0)),(dunk?176:257)/(B-b.box.rim+3))
   const y=dunk?max(273,291+(level*c.h+footH)*k):355
   view={k,y,dunk}
   if(dunk){
    layer.clearRect(0,0,960,540);bath(layer,id,false,0)
    if(level<.1)env.oval(layer,483,289,b.box.r*k*1.18,8,'#321e2544')
    g.drawImage(layer.canvas,0,0)
   }
   else{
    const footR=k*(c.footR||b.box.r)
    env.shadow(g,484,347,footR*1.37,.22)
    env.oval(g,480,355-footR*.2,footR*1.06,footR*.22,'#210c13a6')
   }
   g.save()
   // Only the section above the bath remains visible, even when the
   // piece is much taller than the visible front of the bowl.
   if(dunk){g.beginPath();g.rect(0,0,960,291);g.clip()}
   g.translate(480,y)
   if(dunk)g.rotate(Math.atan(tilt))
   g.scale(k,k);g.translate(-C,-B)
   env.assemble(g,c,b,c.angle,false)
   if(dunk)tongs(g,b.box,c)
   if(drag?.kind==='Pour'||draining>0)fillInterior()
   g.restore()
   if(dunk){
    layer.clearRect(0,0,960,540)
    bath(layer,id,true,level>-.05?.5+.45*sin((env.calm?0:t)*6):0)
    g.drawImage(layer.canvas,0,0)
   }else if(drag&&drag.kind!=='turn'){
    const p=drag.p
    if(drag.kind==='Pour'){
     toolArt(g,'Pour',{x:clamp(p.x,480-b.rr*k*.7,480+b.rr*k*.7),y:round(y+(b.box.top-B+b.rr*b.box.angle*(pierced(c)?.55:clamp((1.25-drag.time*rate)*2,0,.55)))*k)},id)
    }else toolArt(g,drag.kind,p,id)
   }
   if(keys&&cursor){
    env.oval(g,cursor.x,cursor.y,6,6,'#331c18',3)
    env.oval(g,cursor.x,cursor.y,6,6,'#ffffbe',1.2)
   }
  }
  function fillInterior(){
   const {face,box,rr}=b
   const level=(drag?.kind==='Pour'?clamp(drag.time*rate/1.32):draining)*(pierced(c)?.18:1)
   const rise=(1-level)*rr*1.84*box.angle
   const color=raw[id],data=water.data
   data.fill(0)
   for(let y=max(0,floor(box.top-box.angle*rr-5));y<min(H,box.top+box.angle*rr+6);y++){
    for(let x=ceil(max(0,box.cx-rr));x<min(W,box.cx+rr);x++){
     const i=y*W+x
     if(face[i]<3)continue
     const depth=hypot(x-box.cx,(y-box.top-rise)/box.angle)/rr
     if(depth>1)continue
     const strength=depth>.925?.70:1+sin(y*2.81+x*.07)*.035
     data[i*4]=color[0]*strength
     data[i*4+1]=color[1]*strength
     data[i*4+2]=color[2]*strength
     data[i*4+3]=234
    }
   }
   pool.putImageData(water,0,0)
   g.drawImage(pool.canvas,0,0)
  }
  function kiln(dt,t){
   const now=Date.now(),k=c.kiln
   if(k&&k.coolAt==null){
    flame-=dt
    if(flame<=0){fx('oven',.31+.2*k.power);flame=1.24}
    const trip=stoke(c,dt,now)
    if(trip){fx('slide',.61);controls();store()}
    else if((saveIn+=dt)>.97){store();saveIn=0}
   }
   const h=(k?.temp||0)*(1-cool(c,now)),u=env.calm?0:t
   if(mode()!==lastMode){controls();fx('peg',.42)}
   g.drawImage(env.art('claykiln'),0,0,960,540)
   env.rect(g,0,0,960,540,'rgba(22,17,29,'+clamp(.46-h*.48,0,.46)+')')
   if(k?.coolAt!=null){
    if(!plug){layer.clearRect(0,0,960,540);door(layer);plug=true}
    g.drawImage(layer.canvas,0,0)
    const light=g.createRadialGradient(473,187,0,480,174,45)
    light.addColorStop(0,rgb([255,174,53],h,19))
    light.addColorStop(.64,rgb([232,71,10],h,12))
    light.addColorStop(1,'#220f16')
    g.fillStyle=light;g.beginPath();g.arc(480,175,44,0,tau);g.fill()
    if(h>.03)env.glow(g,480,175,h*84+16,'#ff6c1639')
    return
   }
   flues(g,h,u,env.calm)
   if(!hot){b=painter(c,.22,false,c.angle,true);hot=true;lastAngle=-1}
   const scale=min(.83,(env.range.width-35)/(b.box.width*2+(c.grip?144:0)))
   const footR=scale*(c.footR||b.box.r)
   env.shadow(g,486,310,footR*1.56,.21)
   env.oval(g,480,313-footR*.19,footR*1.1,footR*.21,'#270e17cc')
   g.save();g.translate(480,313);g.scale(scale,scale);g.translate(-C,-B)
   env.assemble(g,c,b,c.angle,false);g.restore()
   if(h>.02){
    g.save();g.globalCompositeOperation='screen'
    g.globalAlpha=clamp(h**1.54*(.86+.014*sin(5*u)))
    env.glow(g,480,263,366,'#ff6814dd');env.glow(g,483,318,245,'#ff9c17b6')
    for(let i=0;i<6;i++)env.glow(g,275+i*82,466+sin(i*11+u*5)*3,56,'#ff982f81')
    g.restore()
   }
   cones(g,c,h,k?.work||0)
  }
  controls()
  return {prompt,key,keyup,down,move,up,cancel,
   paint(dt,t){if(mode()==='work'){hot=false;work(dt,t)}else kiln(dt,t)},
   destroy(){cancel();sound?.destroy();SceneRaster.release(layer.canvas,pool.canvas);canvas.style.cursor='';delete root.dataset.heat}
  }
 }
 return {mount,atlas,flues,model:{pack,unpack,bed,commit,daub,pour,dip,wipeFoot,dirtyFoot,light,stoke,shut,cool,fire,bend,outer,inner,rim,foot,grip}}
})()
