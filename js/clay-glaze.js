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
 // Time is a choice, not a clock. A shorter soak sets a softer surface.
 // A longer one deepens pools of glaze and tests thin walls and seams.
 const firings=[
  {hours:6,heat:.915,finish:'Satin'},
  {hours:8,heat:1,finish:'Gloss'},
  {hours:10,heat:1.16,finish:'Flow'}
 ]
 function fire(c,hours){
  const choice=firings.find(f=>f.hours===hours)
  if(!choice||c.kiln||c.stage!=='glaze')return false
  c.firing=hours+' hours'
  return finish(c,choice.heat,hours===10?1.35:0)
 }
 // A saved shutdown has a fixed result. Finish a still-burning load
 // at maturity unless the player already took it past that point.
 function resume(c){
  const k=c.kiln
  if(c.stage!=='glaze'||!k)return false
  const heat=k.result??clamp((k.work||0)+.067*(k.temp||0)**3,1,1.35)
  c.firing=heat<.91?'Short firing':heat>1.1?'Long firing':'Standard firing'
  return finish(c,heat,k.stress||0)
 }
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
 function finish(c,result,exposure){
  const m=bed(c),heat=c.heatwork=round(result*1000)/1000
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
  if(!c.fire&&order.length)notes.push('The glaze stayed dry and chalky.')
  else if(c.fire===2)notes.push('The long firing softened the rim.')
  if(c.stuck)notes.push('The foot stuck to the shelf.')
  if(crawl)notes.push('Thick glaze crawled apart.')
  if(run)notes.push('Glaze ran down the wall.')
  if(c.lined<.8&&c.fire&&order.length)notes.push('Bare clay shows inside.')
  // The thin sector of an off-centre pull heats first. It matters
  // even when the mean wall section looks even in profile.
  const bias=c.bias||[0]
  const thin=max(1,min(...c.wall)+min(...bias))
  const thick=max(max(...c.wall)+max(...bias),c.floor||0)
  const stress=clamp((thick-thin-8)/23)*clamp((exposure-.35)/2)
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
  commit(c);delete c.kiln;delete c.loaded;delete c.pickGlaze;delete c.glazeTool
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

 // The side of the bath is turned wood. Each pixel takes one of a few
 // tones, with the steps between them broken up, like the wheel and kiln.
 let wall
 function turned(){
  const w=397,h=98,c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d'),image=g.createImageData(w,h)
  const tones=[[42,14,14],[78,28,18],[120,45,22],[161,69,29],[200,102,42],[233,146,64],[251,192,102],[255,228,158]]
  const mesh=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  for(let x=0;x<w;x++){
   const v=(x-198)/198,u=Math.sqrt(1-v*v),around=Math.asin(v)*190
   const top=round(5+23*u),deep=round(13+54*u)
   const light=.36+.3*u-.14*v+.24*exp(-((v+.46)**2)*77)+.1*exp(-((v-.72)**2)*150)
   for(let k=-3;k<deep;k++){
    let l=light
    if(k===-3||k===deep-1)l=.1
    else if(k===-2)l+=.36
    else if(k<4)l+=.17-k*.03
    else if(k<6)l*=.42
    else if(k>deep-7)l*=k===deep-6?1.25:.55
    else{
     // Turning rings and short streaks of grain, like the wheel beneath it.
     const row=k>>1,n=i=>abs(sin(i*121.7+68.1)*25712.6)%1
     l+=(n(row)-.5)*.11+(n(floor((around+n(row+40)*30)/(9+row%5*4))*17+row)-.5)*.14
     if(k===floor(deep*.4))l*=.62
     else if(k===floor(deep*.4)+1)l+=.16
     l-=(k/deep)**2*.2
    }
    const step=clamp(l,.04,.98)*7+(mesh[(k+4)%4*4+x%4]/16-.47)*.8
    const tone=tones[clamp(round(step),0,7)],at=((top+k)*w+x)*4
    image.data[at]=tone[0];image.data[at+1]=tone[1];image.data[at+2]=tone[2];image.data[at+3]=255
   }
  }
  g.putImageData(image,0,0)
  return c
 }
 // The wooden bath belongs on the wheel. Keep the back rim behind the
 // bisque and let the waterline cut across the rotating surface.
 function bath(g,id,front,ripple){
  const {oval,box,dot,line}=SceneRaster.pens(g),base=raw[id]
  if(!front){
   oval(486,356,183,31,'#220d12b0')
   oval(480,350,167,28,'#351817')
   for(let i=0;i<58;i++){
    const r=161+round(.44*i)
    oval(480,348-i,r,26,i%4?'#9f6139':'#894227')
   }
   oval(480,291,199,27,'#402017');oval(480,290,197,26,'#f6c377')
   oval(480,290,193,25,'#562719');oval(480,290,190,22,'#b36a36')
   oval(480,291,187,19,rgb(base,.7));oval(480,293,184,17,rgb(base))
   for(const [x,y,w] of [[372,287,46],[391,289,19],[534,283,38],[556,285,61],[590,287,17],[334,294,22],[617,295,15]])
    dot(x,y,rgb(base,1.17),w)
   return
  }
  for(let i=0;i<19;i++){
   const r=round(187*Math.sqrt(1-(i/19)**2))
   dot(480-r,291+i,rgb(base,1-.003*i),2*r)
  }
  wall??=turned()
  g.drawImage(wall,282,284)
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
  let lastAngle=-1,lastRev=-1,spinKey,toolKeys=[],jars=[],saveIn=0
  let level=-1,tilt=0,loadedPiece,emberLit,draining=0
  const footH=c.footH??c.cutDepth??3
  const rate=fillRate(c)
  const layer=env.tile(960,540),pool=env.tile(W,H)
  const water=pool.createImageData(W,H)
  const sound=window.ClaySound?.start(s)
  const help='1 to 6 select glazes. B brush, T trail, P pour, D dip, W wipe. Arrows move, hold Space to apply. Shift and arrows turn. S spins. Enter opens firing lengths.'
  const mode=()=>c.loaded?'ready':'work'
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
  function loadKiln(){
   if(drag||c.loaded)return
   c.loaded=true;fx('slide',.6)
   controls();store()
  }
  function chooseLength(i){
   if(!c.loaded||!fire(c,firings[i].hours))return
   s.discover.fireEnd=s.elapsed+240
   fx('oven',.46)
   env.next()
  }
  function beforeFire(){
   if(!c.loaded)return
   delete c.loaded;loadedPiece=null;dropLit();lastAngle=-1
   fx('cloth',.42);controls();work(0,0);store()
  }
  function controls(){
   const page=mode()
   root.dataset.heat=page;canvas.style.cursor=''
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
    item('Kiln',loadKiln,'fire')
   }else{
    canvas.setAttribute('aria-label','Choose a firing length. Press 1, 2 or 3 to fire immediately, or Backspace to return to glazing.')
    button(link,'‹ Glaze',beforeFire)
    const glazed=bed(c).some(Boolean)
    firings.forEach(({hours,finish},i)=>{
     const label=hours+' h'
     const el=item(label,()=>chooseLength(i))
     el.setAttribute('aria-label','Fire for '+hours+' hours')
     el.setAttribute('aria-keyshortcuts',String(i+1))
     if(glazed)el.setAttribute('aria-description',finish)
     if(glazed){
      const small=document.createElement('small')
      small.textContent=finish
      el.append(small)
     }
    })
   }
  }
  function prompt(){
   if(c.loaded){
    if(dirtyFoot(c))return handWords('Glaze on the foot may stick. Tap a time to fire.','Glaze on the foot may stick. 1 to 3 pick a time to fire.')
    return handWords('Choose a time to fire the piece.','1 to 3 pick a time to fire the piece.')
   }
   if(drag?.kind==='turn')return 'Turn the piece by hand.'
   if(tool==='Wipe'&&drag?.last?.face===5&&dirtyFoot(c))return 'The glaze lifts as the foot turns.'
   if(tool==='Wipe')return dirtyFoot(c)?handWords('Hold the sponge at the foot as it turns.','Hold Space to sponge the foot as it turns.'):'Wipe the wet coat. The foot is clean.'
   if(tool==='Dip')return dirtyFoot(c)&&!drag?'Glaze on the foot · Wipe before firing.':handWords('Pull down into the bath. Move sideways to tilt.','Hold Space and ↓ to dip. ← → tilt it.')
   if(tool==='Pour'){
    if(pierced(c))return drag?.kind==='Pour'?'The glaze runs through the hole.':dirtyFoot(c)?'Check the foot before firing.':handWords('Hold inside to coat the pierced walls.','Hold Space to coat the pierced walls.')
    if(drag?.kind==='Pour')return drag.time*rate>1.33?'Over the lip.':drag.time*rate>.88?'Nearly full.':'The glaze climbs the walls.'
    return handWords('Hold inside to pour. Release before it spills.','Hold Space to pour. Release before it spills.')
   }
   if(tool==='Trail')return handWords('Trail a fine line. A thick bead can run.','Hold Space and the arrows to trail. A thick bead can run.')
   if(spinning)return handWords('Hold the brush still for a band.','Arrows aim. Hold Space for a band.')
   return names[id]+handWords(' · Brush on thin coats. Drag the wheel to turn.',' · Hold Space and the arrows to brush. S spins the wheel.')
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
   if(c.loaded)return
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
   if(page==='ready'){
    if(k==='backspace')beforeFire()
    else if(/^[123]$/.test(k))chooseLength(+k-1)
    else return k==='enter'
    return true
   }
   if(k==='enter'){loadKiln();return true}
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
   // With the keys, show where the next touch will land before it does.
   const at=keys&&cursor||handWords.keys&&!drag&&!dunk&&pen()
   if(at){
    env.oval(g,at.x,at.y,6,6,'#331c18',3)
    env.oval(g,at.x,at.y,6,6,'#ffffbe',1.2)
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
  function dropLit(){if(emberLit)SceneRaster.release(emberLit.canvas);emberLit=null}
  // The chamber has no daylight. Coals light the pot from below and the two
  // flues catch its sides; its own colour still shows between them.
  function firelit(b){
   const w=W+184,h=H+24,piece=env.tile(w,h),lit=env.tile(w,h)
   piece.translate(92,0);env.assemble(piece,c,b,c.angle,false)
   lit.drawImage(piece.canvas,0,0)
   const wash=(mode,x,y,stops)=>{
    const paint=lit.createLinearGradient(0,0,x,y)
    for(const [at,color] of stops)paint.addColorStop(at,color)
    lit.globalCompositeOperation=mode;lit.fillStyle=paint;lit.fillRect(0,0,w,h)
   }
   const top=b.box.rim/h,l=(C+92-min(C,b.box.width))/w,r=1-l
   wash('multiply',0,h,[[top,'#bf8877'],[1,'#ffb07a']])
   wash('screen',w,0,[[l,'#b04312'],[l+.12,'#4a140800'],[r-.12,'#4a140800'],[r,'#b04312']])
   lit.globalCompositeOperation='destination-in';lit.drawImage(piece.canvas,0,0)
   SceneRaster.release(piece.canvas)
   return lit
  }
  function kiln(){
   env.chamber()
   loadedPiece??=painter(c,.22,false,c.angle,true)
   const b=loadedPiece
   const scale=min(.83,(env.range.width-35)/(b.box.width*2+(c.grip?144:0)))
   const footR=scale*(c.footR||b.box.r)
   env.shadow(g,486,310,footR*1.56,.21)
   env.oval(g,480,313-footR*.19,footR*1.1,footR*.21,'#270e17cc')
   emberLit??=firelit(b)
   g.save();g.translate(480,313);g.scale(scale,scale)
   g.drawImage(emberLit.canvas,-C-92,-B);g.restore()
  }
  controls()
  return {prompt,key,keyup,down,move,up,cancel,
   paint(dt,t){if(c.loaded)kiln();else work(dt,t)},
   destroy(){cancel();dropLit();sound?.destroy();SceneRaster.release(layer.canvas,pool.canvas);canvas.style.cursor='';delete root.dataset.heat}
  }
 }
 return {mount,atlas,resume,model:{pack,unpack,bed,commit,daub,pour,dip,wipeFoot,dirtyFoot,fire,outer,inner,rim,foot,grip}}
})()
