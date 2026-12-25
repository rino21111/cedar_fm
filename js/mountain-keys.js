// What the thumbs rest on. Painted at the size of the menu marks, so the
// keys, the rock around them and the picture above share one grain.
window.MountainKeys=(()=>{
 'use strict'
 const {min,max,round,hypot,floor}=Math
 const cache=new Map()
 function sheet(w,h){
  const c=document.createElement('canvas'),g=c.getContext?.('2d')
  if(!g)return null
  c.width=w;c.height=h;g.imageSmoothingEnabled=false
  return {c,g}
 }
 // Two frames side by side, up and held. The walk keys are two halves of
 // one bar, because a thumb slides from one to the other.
 function key(name,id){
  const k=name+id
  if(cache.has(k))return cache.get(k)
  const jump=name==='up',w=jump?48:42,h=jump?48:40,s=sheet(w*2,h)
  if(!s)return null
  const {g}=s,{noise}=SceneRaster.pens(g),c=MountainStone.palette(id).face
  const dot=(x,y,v)=>{g.fillStyle=v;g.fillRect(x,y,1,1)}
  const r=jump?22:14
  // How far inside the edge a point lies, with a square inner side on the bar.
  const inside=(x,y,b)=>{
   const l=name==='right'?-99:0,q=name==='left'?w+99:w
   const dx=max(l+r-x-.5,x+.5-q+r,0),dy=max(r-y-.5,y+.5-(h-b)+r,0)
   return dx&&dy?r-hypot(dx,dy):min(r-dx,r-dy)
  }
  for(const held of [0,1]){
   const ox=held*w,sink=held?3:0,lip=4
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(inside(x,y,0)<0)continue
    const d=inside(x,y-sink,lip-sink)
    if(y<sink||d<0){
     // The side of the key, or the hole it has gone down into.
     dot(ox+x,y,inside(x,y,0)<1.2?'#0a1020':held&&y<h/2?'#0a1020':c[1]);continue
    }
    if(d<1.2){dot(ox+x,y,'#0a1020');continue}
    const top=y-sink<h*.42,grain=noise(floor((x+y*2.3)/6)*3+floor((y-x*.4)/5)*17)
    let v=held?(top?'#b14e24':'#973b1e'):c[top?3:2]
    if(grain>.9)v=held?'#c4602c':c[top?4:3]
    if(d<2.4&&y-sink<h*.5)v=held?'#ffb765':c[6]
    else if(d<2.6)v=held?'#6e2817':c[1]
    dot(ox+x,y,v)
   }
   if(!jump){
    // A worn groove where the halves meet.
    const x=name==='left'?w-1:0
    for(let y=5+sink;y<h-6;y++)dot(ox+x,y,name==='left'?'#0a1020':held?'#d97a3c':c[4])
   }
   const n=jump?11:10,cx=jump?w/2:name==='left'?w/2+1:w/2-1,cy=(h-lip)/2+sink
   for(const [shift,v] of [[2,held?'#5a1f16':'#0a1020'],[0,held?'#fff3c4':'#fff1cf']])for(let i=0;i<n;i++){
    const half=round((i+.6)*(jump?.82:.86))
    for(let j=-half;j<half;j++){
     const a=i-n/2
     if(jump)dot(ox+round(cx+j),round(cy+a+shift),v)
     else dot(ox+round(cx+(name==='left'?a:-a-1)),round(cy+j+shift),v)
    }
   }
  }
  const url=s.c.toDataURL();s.c.width=0;cache.set(k,url)
  return url
 }
 // Upright, the mountain carries on below the picture and holds the keys.
 function shelf(root,id){
  const s=sheet(1,1)
  if(!s||typeof ResizeObserver!=='function')return
  const {c,g}=s;c.className='shelf';c.setAttribute('aria-hidden','true');root.prepend(c)
  let last=''
  new ResizeObserver(()=>{
   const w=round(c.clientWidth),h=round(c.clientHeight),size=w+'/'+h
   if(!w||!h||size===last)return
   last=size;c.width=w;c.height=h;g.imageSmoothingEnabled=false
   MountainStone.shelf(g,id,w,h)
  }).observe(c)
 }
 return {key,shelf}
})()
