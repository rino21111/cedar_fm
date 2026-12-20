/* Bedroom drape. The fold spacing shortens as the fabric stacks up on
   the right. The light cut on the floor follows that same leading edge. */
window.Linen=(()=>{
 'use strict'
 const {sin,cos,round,PI,min,max}=Math
 const clamp=n=>min(1,max(0,n))
 let slide=0,wanted=0,held=false,awake=false
 const value=s=>clamp(s.discover.drape||0)
 // Work on the same 1280 x 720 grid as the finished bedroom plate.
 // Each row gives the leading edge and three fold valleys in the
 // gathered linen. All three times of day share these silhouettes.
 const seams=[
  [33,928,943,958,978],[64,924,939,955,975],[92,920,934,950,973],
  [120,915,929,945,964],[148,907,921,935,961],[176,899,913,926,952],
  [204,888,904,916,942],[232,875,896,908,932],
  [260,863,885,898,923],[276,857,876,892,917],[294,851,869,885,913]
 ]
 const rows=[]
 for(let y=33;y<=294;y++){
  const i=seams.findIndex(a=>a[0]>=y),b=seams[i],a=seams[max(0,i-1)]
  const t=i?(y-a[0])/(b[0]-a[0]):0
  rows.push(a.slice(1).map((x,k)=>round(x+(b[k+1]-x)*t)))
 }
 const left=q=>round(695-412*q)
 const fold=(q,y)=>round((1-q)*rows[round(y*(rows.length-1))][0]*.75+q*283)
 const textures=new Map()
 const width=620
 function linen(plate,key,style){
  const id=key+'-'+style
  if(textures.has(id))return textures.get(id)
  const tile=document.createElement('canvas')
  tile.width=width;tile.height=rows.length
  const c=tile.getContext('2d')
  c.imageSmoothingEnabled=false
  // Keep the highlights, seams, wood reflections and pixels of the
  // original fabric. Unpack more of it from behind the fixed right stack.
  const bands=[2,1,2,3,1,2,1,3,2,2,1,3,1,2,1,2]
  const count=bands.length
  for(let v=0;v<rows.length;v++){
   const h=v/(rows.length-1),y=33+v
   const [edge,,,end]=rows[v]
   const head=end-edge,span=edge-377
   const offsets=[0]
   for(let j=1;j<count;j++){
    const ripple=sin(4.71*j+.65*h)*.117+sin(1.62*j+h*3)*.104
    const bow=sin(j*2.13)*h*3+sin(j*1.42)*h*h*4+sin(j*1.18+h*6)*h*1.3
    offsets.push(round(span*(j+ripple)/count+bow))
   }
   offsets.push(span)
   for(let j=-1;j<count;j++){
    const x=j<0?0:head+offsets[j],w=j<0?head:offsets[j+1]-offsets[j]
    const hem=round(286+3*sin(1.45*j)+2*cos(4.12*j))
    if(y>hem+6)continue
    const sway=sin(h*PI)*(sin(j*3.9)*8+sin(j*1.91+h*4)*4)
    const sy=min(style==='hybrid'?262:272,round(33+(y-33)*(239/(hem-2))+sway))
    const [start,a,b,z]=rows[sy-33]
    const band=bands[j]
    const u=j<0?start+3:band===2?b:a
    const right=band===1?b:z
    c.drawImage(plate,u,sy,right-u,1,x,v,w,1)
    // Each pleat has a different hem height and a narrow dark return.
    if(y>hem-6){
     for(let k=0;k<w;k++){
      const low=hem+round(3*sin(PI*k/w)+1.3*sin(2*PI*k/w))
      if(y>low)c.clearRect(x+k,v,1,1)
      else if(y>=low-1){
       c.fillStyle='#361a1ac9';c.fillRect(x+k,v,1,1)
      }
     }
    }
   }
   if(y>283)continue
   c.fillStyle='#442421';c.fillRect(0,v,1,1)
   c.fillStyle=key==='bed-night'?'#f0b16d':'#fff2d2';c.fillRect(1,v,1,1)
  }
  textures.set(id,tile)
  return tile
 }
 // Wildlife visits are composited after the room. Keep their mask
 // aligned with the moving linen. The weather is already behind it.
 let view
 function clipView(g){if(view)g.clip(view)}
 // With the curtain open the outer fold can still catch the fan.
 // Pull only the loose edge, keeping the pleats pinned to the rail.
 function flutter(g,plate,t,wind){
  g.save()
  g.resetTransform()
  g.imageSmoothingEnabled=false
  for(let v=0;v<244;v++){
   const h=v/243,edge=rows[v][0]
   const billow=4+3*sin(t*2.15-4*h)+sin(t*3.6-6*h)
   const pull=round(wind*h*h*billow*min(1,(244-v)/10))
   if(!pull)continue
   const y=33+v
   g.drawImage(plate,edge+3,y,11,1,edge-pull+1,y,13+pull,1)
   g.fillStyle='#56322b';g.fillRect(edge-pull,y,1,1)
   g.fillStyle='#fff3b998';g.fillRect(edge-pull+1,y,1,1)
  }
  g.restore()
 }
 function draw(g,plate,key,s,t,wind){
  view=null
  if(!slide){
   if(s.bedroomArt==='refined'&&!s.calm&&wind>.01)flutter(g,plate,t,wind)
   return
  }
  const tile=linen(plate,key,s.bedroomArt),q=slide
  view=new Path2D()
  let previous
  view.moveTo(0,0)
  g.save()
  // The bedside clock, cabinet and fan stand in front of the window.
  g.beginPath();g.moveTo(281,24);g.lineTo(741,24);g.lineTo(704,151)
  g.lineTo(692,223);g.lineTo(333,223);g.lineTo(333,175);g.lineTo(325,175)
  g.lineTo(325,160);g.lineTo(281,160);g.closePath();g.clip()
  g.imageSmoothingEnabled=false
  g.setTransform(1,0,0,1,0,0)
  for(let v=0;v<rows.length;v++){
   const [edge,,,end]=rows[v],h=v/rows.length
   const breeze=!s.calm?wind*3*h*h*sin(2.7*t-h*5)*sin(PI*q):0
   const x=round(edge+(377-edge)*q+breeze)
   if(x!==previous){
    const y=(33+v)*.75
    if(v)view.lineTo(previous*.75,y)
    view.lineTo(x*.75,v?y:0)
    previous=x
   }
   const src=round((end-x)*(1+q*(1-q)*.88))
   g.drawImage(tile,0,v,src,1,x,33+v,end-x,1)
  }
  view.lineTo(previous*.75,225);view.lineTo(0,225);view.closePath()
  g.restore()
  if(q>.2){
   g.save()
   g.beginPath();g.roundRect(673,304,49,54,5);g.clip()
   g.globalAlpha=clamp((q-.2)*1.56)*.94
   g.drawImage(tile,90,36,162,181,672,302,54,58)
   g.fillStyle=key==='bed-night'?'#1b286794':'#a3cee24a';g.fillRect(670,301,62,61)
   g.restore()
  }
 }
 function floor(g,tile,s,night){
  if(!slide||!tile||night)return
  const q=slide,l=left(q)-4
  g.save()
  g.beginPath();g.moveTo(244,230);g.lineTo(757,230);g.lineTo(757,289);g.lineTo(657,289)
  g.lineTo(647,355);g.lineTo(634,362);g.lineTo(634,540);g.lineTo(265,540);g.lineTo(265,386);g.lineTo(247,370);g.lineTo(247,305);g.closePath();g.clip()
  g.beginPath();g.moveTo(l,230);g.lineTo(820,230);g.lineTo(820,540);g.lineTo(l-248,540);g.closePath();g.clip()
  g.globalAlpha=clamp(q*5)*.83;g.drawImage(tile,0,0,960,540)
  const shade=g.createLinearGradient(l-7,230,l+14,248)
  shade.addColorStop(0,'#12133200');shade.addColorStop(.92,'#cd6c272b')
  g.fillStyle=shade;g.globalAlpha=q*(1-s.rain*.58);g.fillRect(258,228,493,316)
  g.restore()
 }
 function tick(s,v,api,dt){
  if(s.room!=='bed')return
  if(!awake){slide=wanted=value(s);awake=true}
  if(!held)wanted=value(s)
  if(s.calm||held)slide=wanted
  else slide+=max(-dt*1.64,min(dt*1.64,wanted-slide))
  v.blind=slide
 }
 function covers(x,y){
  const h=clamp((y*4/3-33)/(rows.length-1))
  if(x<fold(slide,h)-3||x>737||y>220)return false
  if(y>=160&&x<(y<175?325:333))return false
  return y<151||x<704-(y-151)/6
 }
 function items(s,A){
  if(s.room!=='bed')return
  const x=fold(slide,1)
  A('drape',value(s)>.4?'Draw back the linen':'Draw the curtain',x,24,737-x,201,Math.max(358,min(669,left(slide)+14)),264,'up')
 }
 function use(id,s,api,o){
  if(id!=='drape')return false
  api.fx('cloth',.74);api.hold('reach',.67)
  s.discover.drape=o?.amount??(value(s)>.4?0:1)
  wanted=value(s);api.save()
  return true
 }
 function grab(s,from,x){
  held=true;wanted=slide=clamp(value(s)+(from-x)/412)
 }
 function release(s,save){
  held=false
  if(save)s.discover.drape=slide<.075?0:slide>.92?1:Math.round(slide*30)/30
  wanted=value(s)
 }
 Discover.add({items,use,tick,enter(s){awake=false;held=false;slide=wanted=value(s)}})
 return {covers,grab,release,draw,floor,clipView,shade:()=>slide}
})()
