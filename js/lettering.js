/* A mouse clicks where a finger taps. Hints are written for the finger.
   Someone playing from the keyboard gets the second wording, if there is one. */
window.handWords=(()=>{
 const finger=typeof matchMedia==='function'?matchMedia('(pointer:coarse)'):null
 const say=(text,keyed)=>say.keys&&keyed?keyed:
  !finger||finger.matches?text:text.replace(/\b([Tt])ap\b/g,(_,t)=>t==='T'?'Click':'click')
 say.keys=false
 if(typeof document==='object'&&document?.addEventListener){
  const pointed=()=>{say.keys=false}
  document.addEventListener('keydown',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key!=='Shift')say.keys=true
  },true)
  document.addEventListener('pointerdown',pointed,true)
  // A nudge of the desk isn't a hand on the mouse.
  document.addEventListener('pointermove',e=>{
   if(say.keys&&Math.abs(e.movementX)+Math.abs(e.movementY)>3)pointed()
  },true)
 }
 return say
})()
/* Ink on the equipment. A column is a bitmask, top row first. These
   grew out of the lettering on the synth. The open C, flat-backed D,
   dotted zero, foot on the 1 and diagonal of the 2 matter in clues. */
window.PanelType=(()=>{
 'use strict'
 const letters={
  A:[126,9,9,9,126],B:[127,73,73,73,54],C:[62,65,65,65,34],D:[127,65,65,65,62],
  E:[127,73,73,73,65],F:[127,9,9,9,1],G:[62,65,73,73,122],H:[127,8,8,8,127],
  I:[65,65,127,65,65],J:[32,64,65,63,1],K:[127,8,20,34,65],L:[127,64,64,64,64],
  M:[127,2,12,2,127],N:[127,4,8,16,127],O:[62,65,65,65,62],P:[127,9,9,9,6],
  Q:[62,65,81,33,94],R:[127,9,25,41,70],S:[38,73,73,73,50],T:[1,1,127,1,1],
  U:[127,64,64,64,127],V:[31,32,64,32,31],W:[63,64,56,64,63],X:[99,20,8,20,99],
  Y:[7,8,112,8,7],Z:[97,81,73,69,67],
  0:[62,65,73,65,62],1:[0,66,127,64,0],2:[66,97,81,73,70],3:[34,65,73,73,54],
  4:[24,20,18,127,16],5:[39,69,69,69,57],6:[62,73,73,73,50],7:[1,113,9,5,3],
  8:[54,73,73,73,54],9:[38,73,73,73,62],
  a:[32,84,84,84,120],b:[127,68,68,68,56],c:[56,68,68,68,40],d:[56,68,68,68,127],
  e:[56,84,84,84,24],f:[8,126,9,1],g:[56,324,324,324,252],h:[127,4,4,4,120],
  i:[125],j:[128,256,253],k:[127,16,40,68],l:[63,64],m:[124,4,56,4,120],
  n:[124,4,4,4,120],o:[56,68,68,68,56],p:[508,68,68,68,56],q:[56,68,68,68,508],
  r:[124,8,4,4],s:[72,84,84,84,36],t:[4,63,68,64],u:[60,64,64,64,124],
  v:[28,32,64,32,28],w:[60,64,48,64,60],x:[68,40,16,40,68],y:[60,320,320,320,252],
  z:[68,100,84,76,68],
  ' ':[0,0,0],'.':[64],',':[128,64],':':[34],"'":[3],'"':[3,0,3],'!':[95],
  '?':[2,1,81,9,6],'+':[8,8,62,8,8],'-':[8,8,8,8,8],'=':[20,20,20,20,20],
  '/':[96,16,8,4,3],'›':[34,20,8],'‹':[8,20,34],'>':[65,34,20,8],'<':[8,20,34,65],'#':[20,127,20,127,20],
  '&':[54,73,85,34,80],'×':[34,20,8,20,34],'%':[99,19,8,100,99],'°':[2,5,2],'÷':[8,8,42,8,8],
  '•':[28,28,28],'·':[8,8],'…':[64,0,64,0,64],'(':[62,65],')':[65,62]
 }
 const {round,min,max,floor}=Math
 const cache=new Map()
 // The columns and rows that carry a letter's long strokes: the upright of
 // a 4, the middle bar of an E. They aren't always the even ones.
 const stems=new Map()
 function strokes(cols){
  if(stems.has(cols))return stems.get(cols)
  const x=[],y=[]
  cols.forEach((bits,i)=>{if(/111/.test((bits&127).toString(2)))x.push(i)})
  for(let j=0;j<7;j++)if(/111/.test(cols.map(bits=>bits>>j&1).join('')))y.push(j)
  const found={x,y}
  stems.set(cols,found)
  return found
 }
 // Snap to backing pixels. Every long stroke gets the same weight, and the
 // space between two of them is shared evenly by whatever lies there.
 function grid(n,pixels,heavy,five=pixels){
  const cuts=Array.from({length:n+1},(_,i)=>round(i*pixels/n))
  if(n!==4&&n!==5&&n!==7||heavy.some((k,i)=>i&&k-heavy[i-1]<2))return cuts
  // A t or an r is four columns wide. It takes its weight from the letters
  // that are five wide, or it would look thin beside them.
  const m=n===4?5:n,p=n===4?five:pixels
  const stem=min(round(p/m*1.25),floor((p-(m-1)/2)/((m+1)/2)))
  if(stem<1)return cuts
  let from=0,at=0
  const share=(to,end)=>{for(let k=from+1;k<to;k++)cuts[k]=round(at+(end-at)*(k-from)/(to-from))}
  for(const k of heavy){
   const start=round(k*(pixels-stem)/(n-1))
   share(k,start)
   cuts[k]=start;cuts[k+1]=start+stem
   from=k+1;at=start+stem
  }
  share(n,pixels)
  return cuts
 }
 function layout(str,h,limit){
  const key=h+'/'+limit+'/'+str
  if(cache.has(key))return cache.get(key)
  const chars=Array.from(str,c=>letters[c])
  if(!chars.length||chars.some(c=>!c))return
  const units=chars.reduce((n,c)=>n+c.length,0)
  const gaps=chars.length-1
  const step=min(h/7,limit/(units+gaps))
  // Space adjacent stems, even on tightly engraved scales.
  const space=gaps?min((limit-units*step)/gaps,step*1.35):0
  if(step<1)return
  // Every copy of a letter gets the same width and every gap is equal.
  // Rounding along the run instead makes the two Os in HOLLOW differ.
  const total=(fit,gap)=>chars.reduce((n,c)=>n+fit(c.length*step),0)+gaps*gap
  let fit=round,gap=round(space)
  if(total(fit,gap)>limit){fit=floor;gap=floor(space)}
  const path=new Path2D()
  let start=0,end=0
  for(const cols of chars){
   const x=start
   end=x+fit(cols.length*step)
   const heavy=strokes(cols),xs=grid(cols.length,end-x,heavy.x,fit(5*step))
   const ys=[...grid(7,h,heavy.y),round(h*8/7),round(h*9/7)]
   for(let i=0;i<cols.length;i++){
    const bits=cols[i]
    // Join the diagonals at the corners. At minimum size keep
    // each cell intact, including the holes in the 8 and B.
    if(i&&step>=1.5){
     const left=cols[i-1],r=max(1,round(step*.42))
     for(let j=1;j<7;j++){
      const a=(left>>(j-1))&3,b=(bits>>(j-1))&3
      if((a===1&&b===2)||(a===2&&b===1))path.rect(x+xs[i]-r,ys[j]-r,r*2,r*2)
     }
    }
    for(let j=0;j<9;j++){
     if(!(bits & (1<<j)))continue
     const top=ys[j]
     while(bits & (1<<(j+1)))j++
     path.rect(x+xs[i],top,xs[i+1]-xs[i],ys[j+1]-top)
    }
   }
   start=end+gap
  }
  const run={path,width:end}
  // Timers and changing scores shouldn't grow the cache indefinitely.
  if(cache.size>=320)cache.delete(cache.keys().next().value)
  cache.set(key,run)
  return run
 }
 function draw(g,value,x,y,size,width=Infinity){
  const str=String(value).replace(/[−–—]/g,'-').replace(/♯/g,'#').replace(/’/g,"'")
  const m=g.getTransform(),flat=m.b===0&&m.c===0&&m.a>0&&m.d>0
  const sx=flat?m.a:1,sy=flat?m.d:1
  const h=max(7,round(size*.72*sy))
  const run=layout(str,h,floor(width*sx))
  if(!run){
   // Keep complete strings in the native font for unsupported music
   // symbols, international text or very tightly fitted labels.
   if(Number.isFinite(width))g.fillText(value,x,y,width)
   else g.fillText(value,x,y)
   return
  }
  const dx=g.textAlign==='center'?run.width/2:/right|end/.test(g.textAlign)?run.width:0
  const dy=g.textBaseline==='middle'?h/2:g.textBaseline==='top'?0:h
  g.save()
  if(flat)g.setTransform(1,0,0,1,round(m.e+x*sx-dx),round(m.f+y*sy-dy))
  else g.translate(x-dx,y-dy)
  g.fill(run.path)
  g.restore()
 }
 // Loose lettering over a moving picture. Every stroke is a whole number
 // of pixels, and the ink around it is even on all sides, so a score
 // stays sharp while it counts. Returns the drawn width.
 function inked(g,value,x,y,size,color,ink='#161a3c',width=Infinity){
  const m=g.getTransform(),flat=m.b===0&&m.c===0&&m.a>0&&m.d>0
  const sx=flat?m.a:1,sy=flat?m.d:1
  const unit=max(1,round(size*.72*sy/7)),fitted=unit*7/(.72*sy),r=max(1,round(unit*.75))
  // Settle the anchor first, or the rim and the face round apart.
  const run=layout(String(value),unit*7,floor(width*sx)),half=run&&g.textAlign==='center'?run.width%2/2:0
  const X=(round(m.e+x*sx)+half-m.e)/sx,Y=(round(m.f+y*sy)+(g.textBaseline==='middle'?unit%2/2:0)-m.f)/sy
  g.fillStyle=ink
  for(const [u,v] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1],[0,1.5]])draw(g,value,X+u*r/sx,Y+round(v*r)/sy,fitted,width)
  g.fillStyle=color;draw(g,value,X,Y,fitted,width)
  return (run?.width??0)/sx
 }
 // Reserve the engraved lettering for controls and codes. Long prose
 // and handwritten notes retain their original type and measurements.
 function legend(g,value,x,y,size,width=Infinity){
  if(!/[a-z]/.test(value)||/^[+−-]?[0-9.]+(cm|Hz|ms|k|s|V|dB)$/.test(value))
   draw(g,value,x,y,size,width)
  else if(Number.isFinite(width))g.fillText(value,x,y,width)
  else g.fillText(value,x,y)
 }
 // A nearest-neighbour reduction can remove a whole stroke. Only
 // reduce with filtering when the screen has fewer physical pixels.
 function fit(canvas,width){
  canvas.style.imageRendering=width*(window.devicePixelRatio||1)+.5<canvas.width?'auto':'pixelated'
 }
 // The scale nearest the one a panel was drawn for that also lands on the
 // screen's own pixels. Between sizes, thin lines come out 1 and 2 wide.
 function snap(units,width,ideal){
  const real=width*(window.devicePixelRatio||1)/units
  return real/max(1,floor(real/ideal+.35))
 }
 function watch(...canvases){
  const observer=new ResizeObserver(entries=>{
   for(const e of entries)fit(e.target,e.contentRect.width)
  })
  for(const c of canvases)observer.observe(c)
  return ()=>observer.disconnect()
 }
 const measure=(value,size)=>layout(String(value),max(7,round(size*.72)),Infinity)?.width??0
 return {draw,inked,measure,legend,fit,snap,watch}
})()
