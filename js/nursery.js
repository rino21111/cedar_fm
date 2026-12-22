/* Three pots under glass. A stem grows overnight toward or away from
   wherever its lamp was left, so its shape is a record of those nights.
   Dry plants wait. Nothing dies and a flower keeps until it's wanted. */
window.Nursery=(()=>{
 'use strict'
 const {PI,cos,sin,min,max,round,floor,hypot}=Math
 const clamp=(a,l=0,h=1)=>min(h,max(l,a)),mix=(a,b,t)=>a+(b-a)*t
 // Turn is how strongly a tip follows the lamp. The lotus shies away.
 // Near and far are the distances at which leaves scorch or stems stretch.
 const kinds=[
  {turn:.8,near:42,far:158,wet:[.12,.68],lamp:[88,-150]},
  {turn:.32,near:66,far:196,wet:[.12,.9],lamp:[-66,-158]},
  {turn:-.62,near:52,far:166,wet:[.5,1.01],lamp:[84,-118]}
 ]
 const NIGHTS=4,WALL=112,ROOF=-142
 const wrap=a=>Math.atan2(sin(a),cos(a))
 const seedling=(day,lamp,stems=[],tint=null)=>({day,lamp:[...lamp],wet:0,seen:stems.length,tint,stems})
 const joint=(a,l,v=1,f='good')=>({a,l,v,f})
 // The last gardener left the pots at different ages. The bells have a
 // bud already, so the first flower is one watered night away.
 function start(day){
  return [
   seedling(day,kinds[0].lamp,[joint(.1,33),joint(.42,33),joint(.3,32)]),
   seedling(day,kinds[1].lamp,[joint(-.06,34),joint(-.16,34)]),
   seedling(day,kinds[2].lamp,[joint(-.12,31)])
  ]
 }
 const plain=i=>({i,tint:null,stems:[joint(.06,33),joint(.14,34),joint(.05,33),joint(-.04,32)]})
 // Earlier saves kept a bit for each flower and one of them in the kitchen.
 // Those cuttings stay home and the pots start fresh.
 function book(d,day=1){
  if(d.nursery?.pots?.length===3)return d.nursery
  const old=[0,1,2].filter(i=>d.blooms&(1<<i)),n=d.nursery={pots:start(day),shelf:old.map(plain)}
  if(old.length)d.glassPot=max(0,old.indexOf(d.glassPot))
  return n
 }
 const shelf=d=>d.nursery||d.blooms?book(d).shelf:[]
 const flowering=p=>p.stems.length>=NIGHTS
 const colour=(p,i)=>p.tint??i
 function tip(stems){
  let x=0,y=0,a=0
  for(const n of stems){a=n.a;x+=sin(a)*n.l;y-=cos(a)*n.l}
  return [x,y,a]
 }
 // What tonight would do with the lamp where it is. The bench uses the
 // same answer to lean the growing tip before the player commits.
 function tonight(p,i){
  const k=kinds[i],[x,y,a0]=tip(p.stems),dx=p.lamp[0]-x,dy=p.lamp[1]-y,far=hypot(dx,dy)
  const f=far<k.near?'scorch':far>k.far?'stretch':p.wet>k.wet[1]?'soaked':p.wet<k.wet[0]?'thirsty':'good'
  const v={scorch:.35,stretch:.5,soaked:.62,thirsty:.7,good:1}[f]
  let l={scorch:20,stretch:41,soaked:28,thirsty:26,good:33}[f]
  let a=clamp(a0+clamp(k.turn*wrap(Math.atan2(dx,-dy)-a0),-.72,.72),-1.2,1.2)
  // Under the dome a tip follows the glass around and back toward the middle.
  for(let j=0;j<12&&Math.abs(x+sin(a)*l)>WALL;j++)a-=.2*Math.sign(x)
  if(y-cos(a)*l<ROOF)l=max(12,min(l,(y-ROOF)/max(.3,cos(a))))
  return joint(+a.toFixed(3),+l.toFixed(1),v,f)
 }
 // A drink lasts two or three nights. After that the plant just waits,
 // however long the player is away.
 function settle(d,day){
  const n=book(d,day),grown=[]
  n.pots.forEach((p,i)=>{
   for(let j=0;j<NIGHTS&&p.day+j<day&&!flowering(p)&&p.wet>=.12;j++){
    const next=tonight(p,i)
    p.stems.push(next);p.wet=clamp(p.wet-(next.f==='scorch'?.42:.31))
    grown.push(i)
   }
   p.day=day
   if(flowering(p))d.blooms=(d.blooms||0)|(1<<i)
  })
  return grown
 }
 const stirring=(d,day)=>!!d.nursery&&d.nursery.pots.some(p=>p.seen<p.stems.length||p.day<day&&!flowering(p)&&p.wet>=.12)
 // Neighbours in flower at the same time share a butterfly.
 function suitor(d,i){
  const pots=d.nursery.pots
  if(!flowering(pots[i]))return -1
  // Count only flowers the player has already watched open.
  return [1,2].map(j=>(i+j)%3).find(j=>flowering(pots[j])&&pots[j].seen>=NIGHTS&&colour(pots[j],j)!==colour(pots[i],i))??-1
 }
 function takeHome(d,i,day){
  const n=d.nursery,p=n.pots[i],other=suitor(d,i)
  if(!flowering(p))return null
  const plant={i,tint:p.tint,stems:p.stems}
  n.shelf.push(plant)
  // The window sill rotates through a dozen. The oldest goes to a neighbour.
  if(n.shelf.length>12)n.shelf.shift()
  d.glassPot=n.shelf.length-1
  const tint=other<0?p.tint:colour(n.pots[other],other)
  n.pots[i]=seedling(day,p.lamp,[],tint===i?null:tint)
  n.pots[i].wet=.2
  return plant
 }

 // Every part is cut from the original seedling painting, turned at full
 // size and then sampled once onto the pixel grid of the view.
 const bell=[236,64,392,64,392,188,350,212,304,212,292,198,236,196]
 const iris=[868,124,925,180,962,250,962,322,880,300,866,270,840,272,785,332,758,300,762,250,736,247,736,214,790,186,812,186,816,150]
 const parts={
  leaf:{poly:[264,700,420,700,420,775,300,798,264,798],at:[266,788],dir:1.18},
  pad:{poly:[1064,694,1190,694,1236,722,1254,760,1254,806,1204,806,1190,830,1064,830],at:[1172,790],dir:0},
  bell:{poly:bell,at:[290,72],dir:0},
  iris:{poly:iris,at:[852,264],dir:0},
  lotus:{poly:[1120,20,1438,20,1438,190,1420,219,1160,221,1120,120],at:[1286,194],dir:0}
 }
 const hues=['#f2542b','#8a55e0','#35d6dc']
 const cels=new Map()
 function part(atlas,name,angle,k,flip=1,tint=null,tone=''){
  const step=PI/24,n=round(angle/step),key=[name,n,k.toFixed(3),flip,tint,tone].join()
  if(cels.has(key))return cels.get(key)
  const {poly,at}=parts[name],r=ceilRadius(poly,at),big=document.createElement('canvas')
  big.width=big.height=r*2
  const g=big.getContext('2d')
  g.translate(r,r);g.rotate(n*step);g.scale(flip,1);g.translate(-at[0],-at[1])
  g.beginPath();for(let j=0;j<poly.length;j+=2)g.lineTo(poly[j],poly[j+1])
  g.closePath();g.save();g.clip();g.drawImage(atlas,0,0);g.restore()
  const over=(op,col,alpha)=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=alpha;g.globalCompositeOperation=op;g.fillStyle=col;g.fillRect(0,0,r*2,r*2);g.restore()}
  if(tint!=null){
   // A blend mode paints past the sprite. Trim it to the original edge.
   const mask=document.createElement('canvas');mask.width=mask.height=r*2
   mask.getContext('2d').drawImage(big,0,0)
   over('hue',hues[tint],1)
   g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.restore()
  }
  if(tone==='stretch')over('source-atop','#d9e67c',.36)
  if(tone==='soaked')over('source-atop','#e0b02c',.46)
  if(tone==='dry')over('source-atop','#6b5a35',.34)
  if(tone==='scorch'){
   over('source-atop','#8a4a1c',.28)
   g.globalCompositeOperation='source-atop';g.fillStyle='#3d1a10d8'
   for(let j=0;j<34;j++)g.fillRect(at[0]+(name==='pad'?-105:62)+j*37%92,at[1]-95+j*53%130,15,11)
  }
  const w=max(2,round(r*2*k)),tile=SceneRaster.prepare(big,w,w,[0,0,r*2,r*2])
  try{
   const c=tile.getContext('2d'),q=c.getImageData(0,0,w,w)
   for(let j=3;j<q.data.length;j+=4)q.data[j]=q.data[j]>104?255:0
   c.putImageData(q,0,0)
  }catch{}
  if(cels.size>420)cels.clear()
  cels.set(key,tile);return tile
 }
 function ceilRadius(poly,[x,y]){
  let r=0
  for(let j=0;j<poly.length;j+=2)r=max(r,hypot(poly[j]-x,poly[j+1]-y))
  return Math.ceil(r)+4
 }
 // Walk the stem in small steps, easing each bend into the next joint.
 function path(p,grow,lean,sway){
  const pts=[{x:0,y:0,a:0,n:-1}],marks=[]
  let x=0,y=0,a=p.stems[0]?.a*.4||0
  const run=(to,l,n)=>{
   const from=a,m=max(1,round(l/1.2))
   for(let j=1;j<=m;j++){
    a=mix(from,to,min(1,j/m*1.35))
    const b=a+sway*(-y/170)
    x+=sin(b)*l/m;y-=cos(b)*l/m;pts.push({x,y,a:b,n})
   }
  }
  p.stems.forEach((n,j)=>{
   const u=clamp(grow-j)
   if(!u)return
   run(n.a,n.l*u,j);marks.push({...pts[pts.length-1],u})
  })
  // The soft end of the shoot is what moves while the player watches.
  if(!flowering(p)||grow<NIGHTS)run(a+lean,9,p.stems.length)
  return {pts,marks,end:pts[pts.length-1]}
 }
 const greens={good:['#0e2734','#1d5a35','#3f8c34','#a5c648'],stretch:['#2a3a30','#5d8440','#9dbb58','#e2ea9c'],scorch:['#1d1d20','#4d4a26','#7a7030','#c79a4a'],soaked:['#1b2a2c','#59692b','#94933a','#dccb5c']}
 greens.thirsty=greens.dry=greens.good
 function draw(g,plant,o={}){
  const {cell=4/3,grow=plant.stems.length,lean=0,sway=0,wilt=0,open=1,lamp}=o
  const atlas=Discover.art('seedlings'),{i}=plant
  if(!atlas?.ok)return
  const {pts,marks,end}=path(plant,grow,lean,sway),X=x=>round(x/cell),dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const stroke=(list,wide)=>{
   for(const pass of [0,1,2,3]){
    for(const [j,p] of list.entries()){
     const c=greens[plant.stems[max(0,p.n)]?.f]||greens.good
     const thin=plant.stems[max(0,p.n)]?.f==='stretch'?.7:1
     const w=max(1,round((wide*thin*(1-.45*j/list.length)+(pass===0?2.7:0))/cell))
     const px=X(p.x),py=X(p.y),l=-floor(w/2)
     if(pass===0)dot(px+l,py+l,w,w,c[0])
     else if(pass===1)dot(px+l,py-1,w,2,c[1])
     else if(pass===2&&w>1)dot(px+l,py-1,max(1,w-1),2,c[2])
     else if(pass===3&&w>2&&j%5<3)dot(px+l+(lamp&&lamp[0]>p.x?w-2:0),py,1,1,c[3])
    }
   }
  }
  // An iris blade is widest a third of the way up, with a lit fold.
  const blade=(list,wide,c)=>{
   for(const pass of [0,1])for(const [j,p] of list.entries()){
    const u=j/(list.length-1),w=max(1,round(wide*(u<.3?.62+u*1.27:1.43*(1-u))/cell)),px=X(p.x)-floor(w/2),py=X(p.y)
    if(!pass){dot(px-1,py-1,w+2,3,c[0]);continue}
    dot(px,py-1,w,2,c[1]);dot(px,py-1,Math.ceil(w*.6),2,c[2])
    if(w>1)dot(px+floor(w*.3),py-1,1,2,c[3])
   }
  }
  const stamp=(name,x,y,a,size,flip=1,tint=null,tone='')=>{
   const tile=part(atlas,name,a,.36*size/cell,flip,tint,tone==='good'||tone==='thirsty'?'':tone)
   g.drawImage(tile,X(x)-floor(tile.width/2),X(y)-floor(tile.height/2))
  }
  const curve=(x,y,u,v,x2,y2,n,m=84)=>Array.from({length:m},(_,j)=>{const t=j/(m-1),q=1-t;return {x:q*q*x+2*q*t*u+t*t*x2,y:q*q*y+2*q*t*v+t*t*y2,n}})
  // Leaves tilt a little toward the lamp, and hang when the soil is dry.
  const follow=(x,y)=>lamp?clamp((lamp[0]-x)/260,-.3,.3)*(kinds[i].turn<0?-1:1):0
  const tone=f=>wilt>.55?'dry':f
  const side=n=>n%2?-1:1
  if(!plant.stems.length||grow<.25){
   for(const f of [-1,1])stamp(i===2?'pad':'leaf',0,-6,i===2?0:f*.16+lean*.4,i===2?.2:.27,f)
  }
  if(i===1){
   // Blades rise from the crown. Each remembers its own night.
   plant.stems.forEach((n,j)=>{
    const u=clamp((grow-j)*1.2);if(!u)return
    for(const f of j===0?[-1,1]:[side(j)]){
     const h=(62+13*j)*u*(.65+.35*n.v),w=f*(28+j*7)+n.a*44,drop=wilt*34
     const list=curve(f*4,0,f*8+n.a*8,-h*.75,w*u,-h+drop,j)
     blade(list,11,greens[wilt>.55?'soaked':n.f])
    }
   })
  }
  if(i===2)plant.stems.forEach((n,j)=>{
   const u=clamp((grow-j)*1.15);if(!u)return
   const f=side(j),x=(f*(46-j*5)+n.a*22)*u,y=(-24-j*21)*u+wilt*17
   stroke(curve(f*3,0,x*.35,y*.5,x,y+4,j),3.4)
   stamp('pad',x,y+4,f*.12+follow(x,y),(.62-.055*j)*(.6+.4*n.v)*mix(.35,1,u),f,null,tone(n.f))
  })
  stroke(pts,i===2?6:i===1?5.6:6)
  if(i===0)marks.forEach((m,j)=>{
   const n=plant.stems[j],age=clamp((grow-j)/1.6)
   for(const f of j<2?[side(j),-side(j)]:[side(j)]){
    const back=f===side(j)?0:9,s=pts.find(q=>q.n===j&&-q.y>=-m.y-back-4)||m
    stamp('leaf',s.x,s.y,m.a*.7+f*(-.12+wilt*1.05)+follow(s.x,s.y),(.92-.12*j-(back?.13:0))*(.62+.38*n.v)*mix(.3,1,age),f,null,tone(n.f))
   }
  })
  if(grow<NIGHTS-1.2&&plant.stems.length){
   // The youngest leaf is still opening at the tip.
   if(i===2)stamp('pad',end.x,end.y,end.a*.5,.3,1)
   else if(i===0)for(const f of [-1,1])stamp('leaf',end.x,end.y,end.a+f*-.5,.34,f)
  }
  const vigour=plant.stems.reduce((a,n)=>a+n.v,0)/max(1,plant.stems.length)
  const count=vigour>.82?3:vigour>.55?2:1
  if(grow<NIGHTS-1.2)return
  const budding=clamp(grow-NIGHTS+1.2),flower=flowering(plant)&&grow>=NIGHTS?open:0
  const tint=plant.tint,face=hues[colour(plant,i)]
  const head=(x,y,size,flip=1)=>{
   if(!flower){
    // A folded bud, with a stripe of the colour to come.
    const w=max(1,round((3+3.2*budding)*size/cell)),h=max(2,round((7+9*budding)*size/cell)),px=X(x),py=X(y),down=i===0?1:-1
    for(let j=0;j<h;j++){
     const u=j/h,k=max(1,round(w*sin(PI*(.16+.78*u))))
     dot(px-k-1,py+down*j,2*k+2,1,'#0e2734')
     dot(px-k,py+down*j,2*k,1,u<.45?'#3f8c34':face)
     if(k>1)dot(px+k-2,py+down*j,1,1,u<.45?'#a5c648':'#fff0c4')
    }
    return
   }
   const pop=flower<1?mix(.35,1,sin(flower*PI/2)):1
   stamp(['bell','iris','lotus'][i],x,y,sway*1.6*(i===0?-1:1)+(i===2?clamp(end.a*.35,-.3,.3):0),size*pop*[.82,.86,.76][i],flip,tint)
  }
  const at=q=>pts[clamp(round((pts.length-1)*q),0,pts.length-1)]
  if(i===0){
   const hook=(q,f,reach,size)=>{
    const s=at(q),x=s.x+f*reach,y=s.y+reach*.18
    stroke(curve(s.x,s.y,s.x+f*reach*.55,s.y-reach*.95,x,y,3),3);head(x,y,size,-f)
   }
   const f=end.a>0?1:-1
   if(count>2)hook(.5,-f,30,.68)
   if(count>1)hook(.72,f,29,.78)
   hook(1,f===1&&end.x>78||f===-1&&end.x<-78?-f:f,20,1)
  }else{
   if(count>1){
    const f=end.x>0?-1:1,s=at(.42),x=s.x+f*(i===1?36:40),y=s.y-(i===1?26:46)
    stroke(curve(s.x,s.y,s.x+f*13,s.y-12,x,y,3),3.2)
    head(x,y,i===1?.8:.52,f)
   }
   if(count>2&&i===1){
    const f=end.x>0?1:-1,s=at(.6),x=clamp(s.x+f*40,-120,120),y=s.y-6
    stroke(curve(s.x,s.y,s.x+f*15,s.y-3,x,y,3),2.8);head(x,y,.62,-f)
   }
   head(end.x,end.y,1,1)
  }
 }
 // Finished plants stay still in the rooms. Keep one small painting each.
 const portraits=new Map()
 function portrait(plant,cell){
  const key=cell+JSON.stringify([plant.i,plant.tint,plant.stems,plant.seen,plant.wet<.12])
  if(portraits.has(key))return portraits.get(key)
  if(!Discover.art('seedlings')?.ok)return
  const c=document.createElement('canvas'),w=Math.ceil(320/cell),h=Math.ceil(262/cell)
  c.width=w;c.height=h
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(round(w/2),h-4)
  draw(g,plant,{cell,grow:plant.seen??plant.stems.length,wilt:plant.wet<.12&&!flowering(plant)?.7:0})
  if(portraits.size>40)portraits.clear()
  portraits.set(key,c);return c
 }
 return {NIGHTS,kinds,book,shelf,settle,stirring,tonight,takeHome,suitor,flowering,colour,tip,draw,portrait}
})()
