/* Still photographs of the composed game, including the light and actors at
   shutter time. Store the JPEGs separately from the frequently rotated save.
   An optical print never overwrites the negative. Keep enough headroom for
   the main save even if the browser only allows 5 MB of local storage. */
window.CedarFilm=(()=>{
 'use strict'
 const {max,min}=Math
 const clamp=(x,lo,hi)=>max(lo,min(hi,x))
 const prefix='cedarFM.print.',rollSize=6,albumSize=18
 const memory=new Map(),loaded=new Map()
 function read(id){
  try{return memory.get(id)||localStorage.getItem(prefix+id)}catch{return memory.get(id)}
 }
 function stash(id,url,fallback=true){
  try{
   if(!localStorage.getItem(prefix+'reserve'))localStorage.setItem(prefix+'reserve',' '.repeat(95000))
   localStorage.setItem(prefix+id,url)
   memory.delete(id)
   return true
  }catch{if(fallback)memory.set(id,url);return false}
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
 const focal=[35,50,85,135],speeds=[0,.25,1]
 const evLabel=v=>(v>0?'+':'')+v
 let finder,timer
 function expose(s,api,c,shot,self){
  const d=s.discover,id=Date.now().toString(36)+'-'+frames(d).length
  let data
  try{data=c.toDataURL('image/jpeg',.83)}catch{}
  if(!data||data==='data:,'){api.toast('This browser couldn’t expose the film.');return}
  const stored=stash(id,data)
  const {lens,ev,shutter}=shot
  frames(d).push({id,room:s.room,time:UI.clock(s.minute),day:s.day,lens,ev,shutter,self,rain:s.rain>.45})
  api.fx('shutter',.9)
  if(api.save()===false||!stored)api.toast('This exposure will keep for this visit only.',3800)
  else if(negatives(d)===rollSize)api.toast('Last shot. Time to develop the roll downstairs.')
  else if(negatives(d)===1)api.toast('I can develop this at the workbench downstairs.')
  else if(self)api.toast('The shutter clicks.')
 }
 // Exposure compensation on opaque scene pixels. Use the same operation
 // in the finder and on film, even on browsers without canvas filters.
 function sample(original,g,shot){
  const {x,y,w,h,ev}=shot,c=g.canvas
  g.imageSmoothingEnabled=w>c.width
  g.drawImage(original,x,y,w,h,0,0,c.width,c.height)
  if(!ev)return
  g.save()
  if(ev<0){
   g.fillStyle='#000';g.globalAlpha=1-2**ev;g.fillRect(0,0,c.width,c.height)
  }else{
   g.globalCompositeOperation='lighter'
   for(let stops=ev;stops>0;stops--){
    g.globalAlpha=2**min(1,stops)-1
    g.drawImage(c,0,0)
   }
  }
  g.restore()
 }
 function plate(){
  const c=document.createElement('canvas')
  c.width=768;c.height=512
  return c.getContext('2d')
 }
 // Keep the camera on the tripod for a slow exposure. Accumulate real
 // world frames so only things in motion leave a trail.
 function capture(original,shot,out,done){
  sample(original,out,shot)
  if(!shot.shutter){done();return null}
  const next=plate()
  let elapsed=0,weight=0
  return dt=>{
   if(dt<=0)return false
   sample(original,next,shot)
   // Weight by time on screen, including the initial sample. A skipped
   // paint must not erase the rest of a long exposure.
   dt=min(dt,shot.shutter-elapsed)
   if(!elapsed)weight=dt
   elapsed+=dt;weight+=dt
   out.globalAlpha=dt/weight
   out.drawImage(next.canvas,0,0)
   out.globalAlpha=1
   if(elapsed<shot.shutter)return false
   done();return true
  }
 }
 function cancelTimer(){timer?.mark.remove();timer=null}
 function afterPaint(dt){
  finder?.(dt)
  if(!timer||UI.modal.open)return
  const t=timer
  if(t.bulb){if(t.bulb(t.dt))cancelTimer();return}
  if(t.time>0)return
  t.mark.textContent='●'
  const out=plate()
  t.bulb=capture(t.original,t.shot,out,()=>expose(t.s,t.api,out.canvas,t.shot,true))
  if(!t.bulb)cancelTimer()
 }
 function countdown(s,api,original,shot){
  const mark=document.createElement('div')
  mark.className='cf-countdown'
  mark.textContent='7'
  Object.assign(mark.style,{left:100*shot.x/original.width+'%',top:100*shot.y/original.height+'%',
   width:100*shot.w/original.width+'%',height:100*shot.h/original.height+'%'})
  original.parentElement.append(mark)
  timer={s,api,original,mark,shot,room:s.room,time:7}
  api.fx('click');api.close()
  api.toast('Seven seconds to step into the shot.',1800)
 }
 function open(s,api){
  const d=s.discover
  if(!d.camera)return
  cancelTimer()
  const original=document.querySelector('#stage canvas')
  api.show('Cedar 35',host=>{
   host.innerHTML=`<section class="cf-view">
    <div class="cf-body">
     <div class="cf-glass"><canvas width="768" height="512" tabindex="0" aria-label="Drag or use arrow keys to frame. Pinch or plus and minus to zoom. Space takes a photo. T sets the timer."></canvas>
      <i></i><aside aria-hidden="true"><b>Cedar 35</b><span></span></aside>
      <output aria-label="Exposed film"></output><div class="cf-grid" hidden></div>
     </div>
     <nav aria-label="Camera">
      <div class="cf-knob"><button data-lens="-1" aria-label="Wider lens">−</button><output></output><button data-lens="1" aria-label="Longer lens">+</button></div>
      <div class="cf-knob"><button data-ev="-1" aria-label="Darker">−</button><output></output><button data-ev="1" aria-label="Brighter">+</button></div>
      <button class="cf-speed" title="Shutter speed. Longer exposures leave trails in moving subjects."></button>
      <button class="cf-lines" title="Composition grid" aria-pressed="false">Grid</button>
      <button class="cf-timer" title="Take a photo in seven seconds (T)">Timer 7s</button>
      <button class="cf-shoot" aria-label="Take photo" title="Take photo (Space)"></button>
     </nav>
    </div>
   </section>`
   const $=q=>host.querySelector(q),canvas=$('canvas'),g=canvas.getContext('2d'),touch=new Map()
   $('.cf-glass aside span').innerHTML='<em></em>'.repeat(rollSize)
   const settings=d.cameraSettings||{}
   let zoom=focal.indexOf(settings.lens),speed=speeds.indexOf(settings.shutter)
   if(zoom<0)zoom=0
   if(speed<0)speed=0
   let ev=clamp(Number(settings.ev)||0,-2,2)
   let x=s.p.x/House.width(s.room)*original.width,y=(s.p.y-(Discover.rooms[s.room]?.viewY?.(s)||0)-55)/540*original.height
   let drag,w,h,bulb,shot
   const shutter=$('.cf-shoot'),grid=$('.cf-grid')
   function update(){
    const used=negatives(d)
    $('.cf-glass output').textContent=String(used).padStart(2,'0')+' / 06'
    host.querySelectorAll('aside em').forEach((slot,i)=>slot.classList.toggle('filled',i<used))
    $('[data-lens="-1"]').disabled=zoom===0;$('[data-lens="1"]').disabled=zoom===3
    $('[data-ev="-1"]').disabled=ev<=-2;$('[data-ev="1"]').disabled=ev>=2
    $('.cf-knob output').textContent=focal[zoom]+' mm'
    $('.cf-knob:nth-child(2) output').textContent=evLabel(ev)+' EV'
    $('.cf-speed').textContent=['Instant','1/4 s trail','1 s trail'][speed]
   }
   function frame(){
    if(bulb)return
    h=min(original.height,original.width/1.5)*35/focal[zoom];w=h*1.5
    x=clamp(x,w/2,original.width-w/2);y=clamp(y,h/2,original.height-h/2)
    shot={x:x-w/2,y:y-h/2,w,h,lens:focal[zoom],ev,shutter:speeds[speed]}
    sample(original,g,shot)
   }
   function adjust(dz=0,de=0,ds=0){
    if(bulb)return
    zoom=clamp(zoom+dz,0,3);ev=clamp(ev+de*.5,-2,2);speed=(speed+ds)%speeds.length
    d.cameraSettings={lens:focal[zoom],ev,shutter:speeds[speed]}
    api.fx('peg',.52);update();frame()
   }
   for(const b of host.querySelectorAll('[data-lens]'))b.onclick=()=>adjust(+b.dataset.lens)
   for(const b of host.querySelectorAll('[data-ev]'))b.onclick=()=>adjust(0,+b.dataset.ev)
   $('.cf-speed').onclick=()=>adjust(0,0,1)
   $('.cf-lines').onclick=e=>{grid.hidden=!grid.hidden;e.currentTarget.setAttribute('aria-pressed',!grid.hidden)}
   function points(){
    const [a,b=a]=touch.values()
    if(!a)return
    return {u:(a.clientX+b.clientX)/2,v:(a.clientY+b.clientY)/2,len:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
   }
   function scaleAt(step,u,v){
    if(!step||zoom+step<0||zoom+step>=focal.length)return false
    const r=canvas.getBoundingClientRect(),shift=w/r.width*(1-focal[zoom]/focal[zoom+step])
    x+=(u-r.left-r.width/2)*shift;y+=(v-r.top-r.height/2)*shift
    adjust(step);return true
   }
   canvas.onpointerdown=e=>{if(!bulb){touch.set(e.pointerId,e);drag=points();canvas.setPointerCapture(e.pointerId)}}
   canvas.onpointermove=e=>{
    if(!touch.has(e.pointerId)||bulb)return
    touch.set(e.pointerId,e)
    const p=points(),scale=w/canvas.getBoundingClientRect().width
    x+=(drag.u-p.u)*scale;y+=(drag.v-p.v)*scale
    if(!scaleAt(p.len>drag.len*1.32?1:p.len<drag.len*.76?-1:0,p.u,p.v)){p.len=drag.len;frame()}
    drag=p
   }
   canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{touch.delete(e.pointerId);drag=points()}
   canvas.onwheel=e=>{e.preventDefault();if(!bulb)scaleAt(e.deltaY>0?-1:1,e.clientX,e.clientY)}
   function shoot(){
    if(bulb||!canTake(d,api))return
    touch.clear()
    const frozen=shot
    if(frozen.shutter){api.fx('click');$('.cf-body').setAttribute('aria-busy','true')}
    bulb=capture(original,frozen,g,()=>{
     expose(s,api,canvas,frozen,false)
     $('.cf-body').removeAttribute('aria-busy');update()
     if(!api.reduced)canvas.animate?.([{opacity:.1},{opacity:1}],{duration:260})
    })
   }
   function timed(){if(!bulb&&canTake(d,api))countdown(s,api,original,shot)}
   $('.cf-timer').onclick=timed;shutter.onclick=shoot
   update();frame();canvas.focus({preventScroll:true})
   finder=dt=>{
    if(!bulb)sample(original,g,shot)
    else if(bulb(dt))bulb=null
   }
   return {key(e){
    if(['Enter',' '].includes(e.key)&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
    if(e.key.startsWith('Arrow')&&!bulb){
     const step=w*(e.shiftKey ? .008 : .052)
     x+=step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
     y+=step*((e.key==='ArrowDown')-(e.key==='ArrowUp'));frame()
    }else if(['+','='].includes(e.key))adjust(1)
    else if(e.key==='-')adjust(-1)
    else if(e.key==='t'){if(!e.repeat)timed()}
    else if([' ','Enter','p'].includes(e.key)){if(!e.repeat)shoot()}
    else return false
    return true
   },destroy(){finder=null}}
  })
 }
 function gallery(s,api){
  const d=s.discover
  if(!frames(d).length)return open(s,api)
  function reserveCover(f){
   const previous=d.cutDraft,draft={...previous}
   if(draft.print!==f?.id){
    draft.jacket={stock:draft.jacket?.stock||0,x:.5,y:.5,zoom:1}
    draft.print=f?.id||null
   }
   d.cutDraft=draft
   if(api.save()===false){d.cutDraft=previous;return false}
   return true
  }
  api.show('Darkroom',root=>Darkroom.open(root,s,api,{frames,read,paper,stash,erase,loaded,roomName,negatives,open,image,temporary:f=>memory.has(f.id),reserveCover,coverId:()=>d.cutDraft?.print||null}))
 }
 Discover.add({
  tick(s,v,api,dt){
   if(!timer||UI.modal.open)return
   if(timer.room!==s.room){cancelTimer();return}
   timer.dt=dt
   if(timer.time<=0)return
   const count=Math.ceil(timer.time)
   timer.time-=dt
   if(count!==Math.ceil(timer.time)&&timer.time>0){
    timer.mark.textContent=Math.ceil(timer.time)
    if(timer.time<3)api.fx('peg',.68)
   }
  },
  enter(s,api,from){
   cancelTimer()
   const d=s.discover
   if(from!==null)return
   // Retire only the old display choices. Negatives, paper editions,
   // the bedroom frame and the summit postcard still belong to the player.
   delete d.pinnedFrame
   if(d.peakCard)delete d.peakCard.pin
   if(d.frames){
    d.frames=d.frames.filter(f=>read(f.id))
    for(const frame of d.frames)delete frame.pinned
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
  }
 })
 return {open,gallery,prints,image,roomName,afterPaint,get watching(){return !!finder}}
})()
