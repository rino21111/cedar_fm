/* Still photographs of the composed game, including the light and actors at
   shutter time. Store the JPEGs separately from the frequently rotated save.
   An optical print never overwrites the negative. Keep enough headroom for
   the main save even if the browser only allows 5 MB of local storage. */
window.CedarFilm=(()=>{
 'use strict'
 const {max,min,round}=Math
 const clamp=(x,lo,hi)=>max(lo,min(hi,x))
 const prefix='cedarFM.print.',rollSize=6,albumSize=18
 const memory=new Map(),loaded=new Map()
 function read(id){
  try{return memory.get(id)||localStorage.getItem(prefix+id)}catch{return memory.get(id)}
 }
 function stash(id,url){
  try{
   if(!localStorage.getItem(prefix+'reserve'))localStorage.setItem(prefix+'reserve',' '.repeat(95000))
   localStorage.setItem(prefix+id,url)
   memory.delete(id)
   return true
  }catch{memory.set(id,url);return false}
  finally{try{localStorage.removeItem(prefix+'reserve')}catch{}}
 }
 function erase(id){
  memory.delete(id);loaded.delete(id)
  try{localStorage.removeItem(prefix+id)}catch{}
 }
 const frames=d=>d.frames??=[]
 const negatives=d=>frames(d).filter(f=>!f.fixed).length
 const paper=f=>f.edition&&read(f.id+'.paper')||read(f.id)
 function prints(s){
  return frames(s.discover).filter(f=>f.fixed).map(f=>({...f,url:paper(f)})).filter(f=>f.url).reverse()
 }
 function image(f,ready){
  if(!f)return
  if(!loaded.has(f.id)){
   const img=new Image(),src=f.url||paper(f)
   if(!src)return
   img.src=src
   loaded.set(f.id,img)
  }
  const img=loaded.get(f.id)
  if(img.naturalWidth)return img
  if(ready)img.decode().then(()=>{if(loaded.get(f.id)===img)ready()},()=>{})
 }
 function roomName(f){return House.names[f.room]||'Cedar FM'}
 function canTake(d,api){
  if(negatives(d)>=rollSize){api.toast('End of the roll. Develop it at the workbench downstairs.');return false}
  if(frames(d).length>=albumSize){api.toast('The album is full. Make room at the workbench.');return false}
  return true
 }
 function expose(s,api,canvas,lens,self){
  const d=s.discover,id=Date.now().toString(36)+'-'+frames(d).length
  let data
  try{data=canvas.toDataURL('image/jpeg',.83)}catch{api.toast('This browser can’t expose film here.');return}
  const stored=stash(id,data)
  frames(d).push({id,room:s.room,time:UI.clock(s.minute),day:s.day,lens,self,rain:s.rain>.45})
  api.fx('shutter',.9);api.save()
  if(!stored)api.toast('This exposure will keep for this visit only.',3800)
  else if(negatives(d)===1||negatives(d)===rollSize)api.toast('I can develop this at the workbench downstairs.')
  else if(self)api.toast('The shutter clicks.')
 }
 // Save the framing, not the player's coordinates. The timer continues
 // independently of walking, sitting and calling the dog into the picture.
 let timer
 function open(s,api){
  const d=s.discover
  if(!d.camera)return
  timer=null
  const original=document.querySelector('#stage canvas')
  api.show('Cedar 35',host=>{
   host.innerHTML='<section class="cf-view"><div class="cf-glass"><canvas width="768" height="512" tabindex="0" aria-label="Drag or use arrow keys to frame a shot. Pinch or plus and minus to zoom. Space takes a photo. T sets the timer."></canvas><i></i><span></span></div><nav><button data-lens="-1" aria-label="Wider lens">−</button><output></output><button data-lens="1" aria-label="Longer lens">+</button><button class="cf-shoot" aria-label="Take photo" title="Take photo (Space)"></button><button class="cf-timer" title="Take a photo in seven seconds (T)">Timer 7s</button></nav></section>'
   const $=q=>host.querySelector(q),canvas=$('canvas'),g=canvas.getContext('2d')
   const focal=[35,50,85,135],touch=new Map()
   let zoom=0,x=(s.p.x/House.width(s.room))*original.width,y=(s.p.y-(Discover.rooms[s.room]?.viewY?.(s)||0)-55)/540*original.height,drag,w,h
   function frame(){
    h=original.height*35/focal[zoom];w=h*1.5
    x=clamp(x,w/2,original.width-w/2);y=clamp(y,h/2,original.height-h/2)
    g.imageSmoothingEnabled=w>canvas.width
    g.drawImage(original,x-w/2,y-h/2,w,h,0,0,768,512)
    $('output').textContent=focal[zoom]+' mm'
    $('.cf-glass span').textContent=String(negatives(d)).padStart(2,'0')+' / 06'
    $('[data-lens="-1"]').disabled=zoom===0;$('[data-lens="1"]').disabled=zoom===3
   }
   function focus(dz){zoom=clamp(zoom+dz,0,3);api.fx('peg',.52);frame()}
   for(const b of host.querySelectorAll('[data-lens]'))b.onclick=()=>focus(+b.dataset.lens)
   function points(){
    const [a,b=a]=touch.values()
    if(!a)return
    return {u:(a.clientX+b.clientX)/2,v:(a.clientY+b.clientY)/2,len:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
   }
   canvas.onpointerdown=e=>{touch.set(e.pointerId,e);drag=points();canvas.setPointerCapture(e.pointerId)}
   canvas.onpointermove=e=>{
    if(!touch.has(e.pointerId))return
    touch.set(e.pointerId,e)
    const p=points(),r=canvas.getBoundingClientRect(),scale=w/r.width
    x+=(drag.u-p.u)*scale;y+=(drag.v-p.v)*scale
    const step=p.len>drag.len*1.32?1:p.len<drag.len*.76?-1:0
    if(step&&zoom+step>=0&&zoom+step<=3){
     const shift=scale*(1-focal[zoom]/focal[zoom+step])
     x+=(p.u-r.left-r.width/2)*shift;y+=(p.v-r.top-r.height/2)*shift
     focus(step)
    }else{p.len=drag.len;frame()}
    drag=p
   }
   canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{touch.delete(e.pointerId);drag=points()}
   canvas.onwheel=e=>{e.preventDefault();focus(e.deltaY>0?-1:1)}
   function shoot(){
    if(!canTake(d,api))return
    expose(s,api,canvas,focal[zoom],false)
    frame()
    if(!api.reduced)canvas.animate?.([{opacity:0},{opacity:1}],{duration:350})
   }
   function timed(){
    if(!canTake(d,api))return
    timer={room:s.room,time:7,x:x-w/2,y:y-h/2,w,h,lens:focal[zoom]}
    api.fx('click');api.close()
    api.toast('Seven seconds to step into the shot.',2000)
   }
   $('.cf-timer').onclick=timed;$('.cf-shoot').onclick=shoot;frame();canvas.focus({preventScroll:true})
   return {key(e){
    if(['Enter',' '].includes(e.key)&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
    if(e.key.startsWith('Arrow')){
     const dz=w*.052
     x+=dz*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
     y+=dz*((e.key==='ArrowDown')-(e.key==='ArrowUp'));frame()
    }else if(['+','='].includes(e.key))focus(1)
    else if(e.key==='-')focus(-1)
    else if(e.key==='t'){if(!e.repeat)timed()}
    else if([' ','Enter','p'].includes(e.key)){if(!e.repeat)shoot()}
    else return false
    return true
   }}
  })
 }
 // Local exposure on a print-sized soft mask. One pass of a brush is
 // independent of event rate — lingering in one spot won't blow it out.
 function enlarger(root,s,f,api,done){
  const W=768,H=512,R=87
  const panel=document.createElement('section')
  panel.className='cf-tray'
  panel.innerHTML='<article><canvas width="768" height="512" tabindex="0" aria-label="Paint the print. Arrow keys move the brush, space applies it."></canvas><p>Brush to change the light on the paper.</p></article><nav><button data-name="stock">Color</button><button data-name="light">Dodge +</button><button data-name="dark">Burn −</button><button data-name="undo" disabled>Undo</button><button data-name="commit">Make print</button><button data-name="back">Back</button></nav>'
  root.append(panel)
  const c=panel.querySelector('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  const b=k=>panel.querySelector('[data-name='+k+']')
  const stock=['Color','Warm tone','Silver']
  let film,copy,emulsion=0,mode=1,pass,keyPoint,last
  const density=new Float32Array(W*H),history=[]
  function tool(n){
   mode=n
   b('light').setAttribute('aria-pressed',mode>0)
   b('dark').setAttribute('aria-pressed',mode<0)
   c.style.cursor=mode>0?'zoom-in':'zoom-out'
  }
  tool(1)
  const src=new Image()
  src.onload=()=>{
   g.drawImage(src,0,0,W,H)
   film=g.getImageData(0,0,W,H).data;copy=g.createImageData(W,H)
   render()
  }
  src.src=read(f.id)
  function render(x0=0,y0=0,x1=W,y1=H){
   if(!film)return
   const a=copy.data
   // Map light through the paper's toe & shoulder instead of adding white
   // or black. This preserves texture in clouds, shadows and lamp glows.
   for(let y=y0;y<y1;y++)for(let i=y*W+x0;i<y*W+x1;i++){
    const j=i*4,k=1+density[i],r=film[j],v=film[j+1],b=film[j+2]
    const l=.29*r+.59*v+.12*b
    let u,vv,q
    if(emulsion===1){u=.4*r+.65*l+10;vv=.36*v+.61*l+3;q=.36*b+.44*l+6}
    else if(emulsion===2){u=l*1.075-6;vv=l*1.065-5;q=l*1.005+3}
    else {u=r;vv=v;q=b}
    a[j]=u*k/(1+(k-1)*u/255);a[j+1]=vv*k/(1+(k-1)*vv/255);a[j+2]=q*k/(1+(k-1)*q/255);a[j+3]=255
   }
   g.putImageData(copy,0,0,x0,y0,x1-x0,y1-y0)
  }
  function start(){
   history.push(density.slice());if(history.length>10)history.shift()
   pass={base:history[history.length-1],mode}
   b('undo').disabled=false
  }
  function brush(x,y){
   const a=last?.x??x,b=last?.y??y,dx=x-a,dy=y-b,span=dx*dx+dy*dy
   const x0=max(0,Math.floor(min(x,a))-R),x1=min(W,Math.ceil(max(x,a))+R)
   const y0=max(0,Math.floor(min(y,b))-R),y1=min(H,Math.ceil(max(y,b))+R)
   if(x0>=x1||y0>=y1)return
   for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
    const t=span?clamp(((px-a)*dx+(py-b)*dy)/span,0,1):0
    const d=1-((px-a-t*dx)**2+(py-b-t*dy)**2)/(R*R)
    if(d<=0)continue
    const i=py*W+px,scale=pass.mode>0?1+.88*d*d:1/(1+.88*d*d)
    const change=clamp((1+pass.base[i])*scale-1,-.85,5)
    density[i]=pass.mode>0?max(change,density[i]):min(change,density[i])
   }
   last={x,y}
   render(x0,y0,x1,y1)
  }
  function stroke(e){
   if(!pass||pass.id!==e.pointerId)return
   const r=c.getBoundingClientRect()
   brush((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H)
  }
  c.onpointerdown=e=>{
   if(!film||pass)return
   if(keyPoint){render();keyPoint=null}
   c.setPointerCapture(e.pointerId);start();pass.id=e.pointerId;stroke(e)
  }
  c.onpointermove=stroke
  c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>{if(e.pointerId===pass?.id)pass=last=null}
  b('light').onclick=()=>tool(1)
  b('dark').onclick=()=>tool(-1)
  b('undo').onclick=()=>{
   if(!history.length)return
   pass=last=null;density.set(history.pop())
   b('undo').disabled=!history.length
   render()
  }
  b('stock').onclick=()=>{
   emulsion=(emulsion+1)%stock.length
   b('stock').textContent=stock[emulsion];api.fx('peg',.41);render()
  }
  function leave(){
   src.onload=null
   panel.remove()
   done()
  }
  b('back').onclick=leave
  b('commit').onclick=()=>{
   if(!film)return
   render()
   const k=f.id+'.paper'
   if(emulsion||history.length){
    const stored=stash(k,c.toDataURL('image/jpeg',.86))
    if(!stored)api.toast('This print will last for this visit. The negative is safe.')
    f.edition=stock[emulsion]
   }else{erase(k);delete f.edition}
   loaded.delete(f.id)
   f.fixed=true;window.Mementos?.printed(s,api,f);api.fx('water',.6);api.save();leave()
  }
  function key(e){
   const k=e.key
   if(k==='Escape'){leave();return true}
   if(k==='z'){b('undo').click();return true}
   if(!k.startsWith('Arrow')&&!(e.target===c&&k===' '))return false
   if(!film)return true
   keyPoint??={x:W/2,y:H/2}
   keyPoint.x=clamp(keyPoint.x+24*((k==='ArrowRight')-(k==='ArrowLeft')),0,W)
   keyPoint.y=clamp(keyPoint.y+24*((k==='ArrowDown')-(k==='ArrowUp')),0,H)
   render()
   if(k===' '&&!e.repeat){start();brush(keyPoint.x,keyPoint.y);pass=last=null}
   g.beginPath();g.arc(keyPoint.x,keyPoint.y,R*.5,0,2*Math.PI);g.strokeStyle='#fff';g.lineWidth=3;g.stroke()
   c.focus({preventScroll:true})
   return true
  }
  c.focus({preventScroll:true})
  return {key,destroy(){src.onload=null;panel.remove()}}
 }
 function gallery(s,api,fridge){
  const d=s.discover,all=frames(d)
  if(!all.length){if(fridge)fridge();else open(s,api);return}
  api.show(fridge?'On the fridge':'Darkroom',host=>{
   const root=document.createElement('section')
   root.className='cf-darkroom'
   root.style.setProperty('--cf-bg','url("'+asset('worktop.png')+'")')
   host.append(root)
   const list=fridge?all.filter(f=>f.pinned):all
   let ix=fridge?max(0,list.findIndex(f=>f.id===d.pinnedFrame)):list.length-1,confirm=false,tray
   if(!list.length){queueMicrotask(fridge);return}
   root.innerHTML='<article><div><img draggable="false" alt="A contact print"></div><p></p></article><nav><button data-cf="prev" aria-label="Previous">‹</button><output></output><button data-cf="next" aria-label="Next">›</button><button data-cf="do"></button><button data-cf="wall" title="Bedroom frame (F)"></button><button data-cf="print" title="Make a new print from your negative">Enlarger</button><button data-cf="more"></button><button data-cf="remove">Discard</button></nav>'
   const b=k=>root.querySelector('[data-cf="'+k+'"]')
   const img=root.querySelector('img')
   function paint(){
    const f=list[ix]
    img.src=paper(f)||''
    img.alt=roomName(f)
    root.classList.toggle('negative',!f.fixed)
    root.querySelector('p').textContent=img.alt+'   /   '+f.time+'   /   '+f.lens+' mm'
    root.querySelector('output').textContent=(ix+1)+' / '+list.length
    b('more').textContent=fridge?'Old photos':'Camera'
    b('remove').hidden=b('print').hidden=!!fridge;b('remove').textContent=confirm?'Discard this print?':'Discard'
    b('do').textContent=!f.fixed?'Develop':f.pinned?'Unpin':'Pin on fridge'
    b('wall').hidden=!f.fixed||!window.Mementos
    b('wall').textContent=window.Mementos?.framed(s,f)?'Unframe':'Frame at home'
    b('prev').disabled=b('next').disabled=list.length===1
   }
   function page(i){
    if(!list.length){api.close();return}
    ix=(ix+i+list.length)%list.length;api.fx('page',.77);confirm=false;paint()
   }
   let press
   img.onpointerdown=e=>{press=e.clientX;img.setPointerCapture(e.pointerId)}
   img.onpointerup=e=>{if(Math.abs(e.clientX-press)>44)page(e.clientX<press?1:-1)}
   b('next').onclick=()=>page(1);b('prev').onclick=()=>page(-1)
   b('more').onclick=()=>fridge?fridge():open(s,api)
   b('print').onclick=()=>{
    api.fx('click')
    root.classList.add('printing')
    tray=enlarger(root,s,list[ix],api,()=>{
     tray=null;confirm=false;root.classList.remove('printing');paint();b('print').focus({preventScroll:true})
    })
   }
   b('wall').onclick=()=>{
    confirm=false;api.toast(Mementos.frame(s,api,list[ix])?'Framed above the bedroom fan.':'The landscape is back on the wall.')
    paint()
   }
   b('remove').onclick=()=>{
    if(!confirm){confirm=true;paint();return}
    const f=list[ix];erase(f.id);erase(f.id+'.paper');list.splice(ix,1)
    if(d.pinnedFrame===f.id)d.pinnedFrame=all.find(v=>v.pinned)?.id||null
    if(d.denPrint===f.id)delete d.denPrint
    window.Mementos?.discarded(s,f)
    api.save();page(0)
   }
   b('do').onclick=()=>{
    const f=list[ix];confirm=false
    if(!f.fixed){
     f.fixed=true;window.Mementos?.printed(s,api,f);api.fx('water',.53)
     if(!api.reduced)img.animate?.([{filter:'invert(1) sepia(.83) brightness(.53)'},{filter:'grayscale(1) sepia(.45)'},{filter:'none'}],{duration:1400})
    }else{
     f.pinned=!f.pinned
     d.pinnedFrame=f.pinned?f.id:all.find(v=>v.pinned)?.id||null
     api.fx('click');if(fridge)list.splice(ix,1)
    }
    api.save()
    if(list.length){ix%=list.length;paint()}else api.close()
   }
   paint()
   return {key(e){
    if(tray)return tray.key(e)
    if(['Enter',' '].includes(e.key)&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
    const k=({ArrowRight:'next',ArrowLeft:'prev',' ':'do',d:'do',p:'more',e:'print',f:'wall'})[e.key]
    if(!k||b(k).hidden)return false
    if(!e.repeat)b(k).click()
    return true
   },destroy(){tray?.destroy();root.remove()}}
  })
 }
 Discover.add({
  tick(s,v,api,dt){
   if(!timer||UI.modal.open)return
   const f=timer
   if(f.room!==s.room){timer=null;return}
   const count=Math.ceil(f.time)
   f.time-=dt
   if(count!==Math.ceil(f.time)&&f.time<3&&f.time>0)api.fx('peg',.68)
   if(f.time>0)return
   timer=null
   if(!canTake(s.discover,api))return
   const c=document.createElement('canvas')
   c.width=768;c.height=512
   const g=c.getContext('2d')
   g.imageSmoothingEnabled=f.w>768
   g.drawImage(document.querySelector('#stage canvas'),f.x,f.y,f.w,f.h,0,0,768,512)
   expose(s,api,c,f.lens,true)
  },
  enter(s,api,from){
   timer=null
   const d=s.discover
   if(from===null&&d.frames){
    d.frames=d.frames.filter(f=>read(f.id))
    if(!d.frames.some(f=>f.id===d.pinnedFrame))d.pinnedFrame=d.frames.find(f=>f.pinned)?.id||null
   }
  },
  items(s,A){
   if(s.room!=='basement')return
   const d=s.discover
   if(!d.camera)A('camera','Pick up camera',189,191,47,38,217,320,'up')
   else if(d.frames?.length)A('filmStrip',negatives(d)?'Develop film':'Darkroom',190,183,50,28,217,320,'up')
  },
  use(id,s,api){
   if(id==='filmStrip'){gallery(s,api);return true}
   if(id!=='camera'||s.discover.camera)return false
   s.discover.camera=true
   api.hold('reach',.45);api.fx('tape');api.save()
   return true
  },
  under(g,s){
   if(s.room!=='kitchen')return
   const id=s.discover.pinnedFrame
   if(!id)return
   const print=image(s.discover.frames?.find(f=>f.id===id))
   if(!print?.naturalWidth)return
   g.save();g.translate(251,124);g.rotate(-.06)
   g.fillStyle='#50232192';g.fillRect(-23,-15,51,39)
   g.fillStyle='#fae6bc';g.fillRect(-24,-17,50,39)
   g.drawImage(print,-22,-15,46,30)
   g.fillStyle='#482a26';g.fillRect(-3,-20,8,7)
   g.fillStyle='#cb3930';g.fillRect(-3,-21,7,6)
   g.fillStyle='#ffbc84';g.fillRect(-2,-20,3,2);g.restore()
  }
 })
 return {open,gallery,prints,image,roomName}
})()
