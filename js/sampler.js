// One case for kept cassettes and samples. Devices hold stable IDs or print
// their own copy. Only the paper labels need to be read at game startup.
window.CedarSampler=(()=>{
 'use strict'
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const labels=new Map(), temporary=new Map()
 let ready,db
 const list=()=>Array.from(labels.values()).sort((a,b)=>b.stamp-a.stamp)
 const seconds=t=>t<1?Math.round(t*1000)+' ms':Number(t.toFixed(2))+' s'
 const available=()=>list().map(t=>({id:t.id,name:t.name,seconds:t.duration,kind:t.whole?(t.field?'ambience':'take'):'sample',
   detail:(t.whole?'Tape':'Sample')+' · '+seconds(t.duration)+(t.temporary?' · This visit':''),bpm:84}))
 function transaction(action,write=false){
   return new Promise((resolve,reject)=>{
     const tx=db.transaction(['labels','audio'],write?'readwrite':'readonly')
     tx.onabort=tx.onerror=()=>reject(Error('Tape case unavailable'))
     let request
     try{request=action(tx.objectStore('labels'),tx.objectStore('audio'))}
     catch(error){tx.abort();reject(error)}
     tx.oncomplete=()=>resolve(request?.result)
   })
 }
 function init(){
   return ready??=(async()=>{
     try{
       db=await new Promise((resolve,reject)=>{
         const r=indexedDB.open('cedar-fm-sampler',1)
         let done=false
         const cancel=()=>{done=true;reject()}
         const timer=setTimeout(cancel,2500)
         r.onupgradeneeded=()=>{
           r.result.createObjectStore('labels',{keyPath:'id'})
           r.result.createObjectStore('audio')
         }
         r.onsuccess=()=>{clearTimeout(timer);if(done)r.result.close();else resolve(r.result)}
         r.onerror=r.onblocked=()=>{clearTimeout(timer);cancel()}
       })
       db.onversionchange=()=>{db.close();db=null}
       for(const t of await transaction(s=>s.getAll()))if(t?.id?.startsWith('cut-')&&t.duration>0)labels.set(t.id,t)
     }catch{db=null}
   })()
 }
 async function read(id){
   await init()
   const t=labels.get(id)
   const wave=t&&(temporary.has(id)?temporary.get(id).slice(0):db&&await transaction((s,a)=>a.get(id)))
   if(!wave?.byteLength)throw Error('This recording is unavailable.')
   return {...t,wave}
 }
 function format(wave){
   const v=new DataView(wave)
   const channels=v.getUint16(22,true),rate=v.getUint32(24,true)
   const frames=(wave.byteLength-44)/(channels*2)
   if(![1,2].includes(channels)||!Number.isInteger(frames)||frames<1||rate<8000||rate>192000)
     throw Error('Damaged cassette')
   return {channels,rate,frames}
 }
 // All playback and cuts use the original PCM sample rate. Splicing a
 // mono safety copy should neither double its speed nor spread it to stereo.
 function cut(t,start,end){
   const {channels,rate,frames}=format(t.wave)
   const a=clamp(Math.round(start*rate),0,frames),b=clamp(Math.round(end*rate),0,frames)
   if(!Number.isFinite(a+b)||b-a<Math.round(rate*.04))throw Error('Move the marks a little farther apart.')
   const whole=!a&&b===frames
   if(whole)return {wave:t.wave.slice(0),whole,duration:frames/rate}
   const pcm=new Int16Array(t.wave,44).slice(a*channels,b*channels)
   // Feather a new edge only. Preserve the attack at the very start.
   const n=Math.round(.002*rate)
   for(let i=0;i<n;i++){
     const gain=.5-.5*Math.cos(Math.PI*i/n)
     for(let ch=0;ch<channels;ch++){
       if(a)pcm[i*channels+ch]*=gain
       if(b<frames)pcm[pcm.length-(i+1)*channels+ch]*=gain
     }
   }
   return {wave:Tape.wav(pcm,rate,channels),whole,duration:(b-a)/rate}
 }
 async function keep(t,name,start=0,end=t.duration){
   await init()
   const {wave,whole,duration}=cut(t,start,end)
   const stamp=Date.now(),id='cut-'+stamp.toString(36)+'-'+Math.random().toString(36).slice(2,10)
   const mark={id,stamp,name:name.trim().slice(0,24)||t.name,field:t.field,slot:t.slot??t.id,
     origin:t.origin??t.stamp,source:t.name,offset:(t.offset||0)+start,duration,whole:whole&&t.whole!==false}
   try{
     if(!db)throw Error()
     await transaction((s,a)=>{s.add(mark);a.add(wave,id)},true)
   }catch{
     // Never evict older work on quota failure. Offer playback and export.
     mark.temporary=true
     temporary.set(id,wave)
   }
   labels.set(id,mark)
   return mark
 }
 async function remove(id){
   await init()
   if(!temporary.has(id))await transaction((s,a)=>{s.delete(id);a.delete(id)},true)
   temporary.delete(id)
   labels.delete(id)
 }
 return {init,read,list,available,keep,remove,format,cut,seconds,label:id=>labels.get(id),get size(){return labels.size}}
})()

// The recorder's two spools are the fine adjustment. The long counter
// is for finding a passage quickly. Both stay in seconds, even on touch.
window.CedarSplice=function(root,tape,offset,ops){
  'use strict'
  const {keep,exit,paint}=ops
  Sound.start()
  const ctx=Sound.ctx
  const {channels,rate,frames}=CedarSampler.format(tape.wave)
  const buffer=ctx.createBuffer(channels,frames,rate)
  const pcm=new Int16Array(tape.wave,44)
  for(let i=0;i<channels;i++){
    const out=buffer.getChannelData(i)
    for(let k=0;k<frames;k++)out[k]=pcm[k*channels+i]/32768
  }
  const total=buffer.duration
  const clamp=t=>Math.max(0,Math.min(total,t))
  const time=t=>t.toFixed(2)
  let low=0,high=total,head=clamp(offset),run,gesture,closed=false,grain,next=0
  const $=s=>root.querySelector(s)
  const label=$('.ct-label input')
  const action=id=>$('[data-action="'+id+'"]')
  const strip=$('.ct-wind'),face=$('.ct-face'),position=$('.ct-scrub')
  let drawn=-1
  const lamp=$('.ct-elapsed')
  const msg=$('.ct-hint')
  root.classList.add('ct-splicing')
  label.value=ops.name||tape.name
  label.readOnly=false
  label.setAttribute('aria-label','Sample name')
  function at(){return run?Math.min(run.end,head+ctx.currentTime-run.start):head}
  function draw(){
    const pos=at()
    if(drawn===pos)return
    drawn=pos
    lamp.textContent=time(pos)
    position.value=pos
    position.setAttribute('aria-valuetext',time(pos)+' seconds')
    strip.style.setProperty('--pos',pos/total*100+'%')
    strip.style.setProperty('--a',low/total*100+'%')
    strip.style.setProperty('--b',high/total*100+'%')
    paint(pos,pos/total)
  }
  position.max=total
  function update(){
    drawn=-1
    action('hear').textContent=run?.preview?'Stop':'Preview'
    action('listen').textContent=run&&!run.preview?'Pause':'Play'
    action('left').lastElementChild.textContent=time(low)
    action('right').lastElementChild.textContent=time(high)
    // A full tape already has Keep copy. Only save new samples here.
    const whole=Math.round(low*rate)===0&&Math.round(high*rate)===frames
    msg.textContent=whole?'Wind, set In or Out':'Drag reels to wind'
    action('file').disabled=whole
    action('file').title=whole?'Set In or Out to select a sample':'Save the marked sound in the sampler'
    $('.ct-span').textContent=time(high-low)+'s'
    draw()
  }
  function stop(voice){
    if(!voice)return
    const t=ctx.currentTime
    voice.gain.gain.cancelScheduledValues(t)
    voice.gain.gain.setTargetAtTime(0,t,.003)
    voice.src.stop(t+.016)
  }
  function pause(){
    if(run){head=at();stop(run);run=null}
    stop(grain);grain=null
  }
  function sound(from,to,scrub){
    const src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=buffer
    src.connect(gain);gain.connect(Sound.playbackBus)
    const start=ctx.currentTime,span=to-from,ramp=Math.min(scrub?.011:.002,span*.24),level=scrub?.64:.95
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(level,start+ramp)
    gain.gain.setValueAtTime(level,start+span-ramp)
    gain.gain.linearRampToValueAtTime(0,start+span)
    const voice={src,gain,start,end:to}
    src.onended=()=>{
      src.disconnect();gain.disconnect()
      if(run===voice&&!closed){head=voice.preview?low:to;run=null;update()}
      if(grain===voice)grain=null
    }
    src.start(start,from,span)
    return voice
  }
  function listen(preview){
    const playing=!!run&&run.preview===preview
    pause()
    if(!playing){
      if(preview)head=low
      else if(head>=total-.005)head=0
      run=sound(head,preview?high:total,false)
      run.preview=preview
    }
    update()
  }
  function seek(t,last=false){
    if(run)pause()
    head=clamp(t)
    if(last||ctx.currentTime>next){
      stop(grain)
      const start=Math.max(0,Math.min(head,total-.065))
      grain=sound(start,Math.min(total,start+(last?.13:.07)),true)
      next=ctx.currentTime+.034
    }
    update()
  }
  function mark(left){
    const cursor=at(),minimum=Math.min(.05,total)
    if(left){
      low=Math.min(total-minimum,cursor)
      if(high-low<minimum)high=total
    }else{
      high=Math.max(minimum,cursor)
      if(high-low<minimum)low=0
    }
    if(run?.preview||!left)pause()
    update()
  }
  function click(id){
    switch(id){
      case 'hear': listen(true); break
      case 'listen':listen(false);break
      case 'left':mark(true);break
      case 'right':mark(false);break
      case 'whole':pause();head=low=0;high=total;update();break
      case 'return':exit();break
      case 'edit':label.focus();label.select();break
      case 'file':pause();update();keep(label.value.trim()||ops.name||tape.name,low,high);break
    }
  }
  // A fast sweep moves the tape farther. A slow nudge can find the
  // attack of one knock inside a long recording on a small screen.
  const events=new AbortController()
  const bind=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal})
  bind(position,'input',()=>seek(+position.value))
  bind(position,'change',()=>seek(+position.value,true))
  bind(face,'pointerdown',e=>{
    if(e.button!==0||gesture)return
    pause()
    gesture={id:e.pointerId,x:e.clientX,t:e.timeStamp}
    face.setPointerCapture(e.pointerId);update()
  })
  bind(face,'pointermove',e=>{
    if(gesture?.id!==e.pointerId)return
    const dx=e.clientX-gesture.x
    if(!dx)return
    const speed=Math.abs(dx)/Math.max(4,e.timeStamp-gesture.t)
    gesture.x=e.clientX;gesture.t=e.timeStamp
    seek(head+dx/face.getBoundingClientRect().width*(1.3+Math.min(10,speed*5)))
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])bind(face,event,e=>{
    if(gesture?.id!==e.pointerId)return
    gesture=null
    if(event==='pointerup')seek(head,true)
  })
  function key(e){
    const k=e.key.toLowerCase()
    if(e.target===label)return false
    if(k==='escape'){exit();return true}
    if(k==='arrowleft'||k==='arrowright'){
      seek(at()+(k==='arrowleft'?-1:1)*(e.shiftKey?.25:.01));return true
    }
    if(k===' '&&e.target?.closest?.('button'))return false
    const id=({' ':'listen',i:'left',o:'right',p:'hear'})[k]
    if(id){if(!e.repeat)click(id);return true}
    return false
  }
  update()
  return {key,click,draw,destroy(){
    closed=true;pause();events.abort();root.classList.remove('ct-splicing')
    label.setAttribute('aria-label','Tape name')
  }}
}
