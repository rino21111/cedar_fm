/* Shared worktop. Pixel coordinates stay fixed, even on a portrait
   screen where the long edge becomes the width of the instrument. */
window.CedarStudio=(()=>{
 'use strict'
 function el(parent,tag,cls,text=''){
  const node=document.createElement(tag)
  node.className='cfm-'+cls
  if(text)node.textContent=text
  parent.append(node)
  return node
 }
 function open(host,kind,s,api,title,moveHome){
  const beat=kind==='beat',height=330
  const inst=beat?CedarDrum.open(s,api):CedarPerformance.open(s,api)
  const root=el(host,'div','session')
  root.dataset.kind=kind
  const wood=el(root,'canvas','wood')
  function cover(img){
   if(!img||!wood.isConnected)return
   wood.width=960;wood.height=540
   const g=wood.getContext('2d')
   // Clean section of the games table, so tools and a second camera
   // never appear alongside the instrument.
   g.drawImage(img,img.width*.155,img.height*.128,img.width*.718,img.height*.76,0,0,960,540)
  }
  if(Scene.art('worktop'))cover(Scene.art('worktop'))
  else Scene.load('worktop').then(cover)
  const top=el(root,'div','head')
  el(top,'strong','title',title)
  const face=el(root,'div','face')
  const canvas=el(face,'canvas','panel')
  canvas.width=720;canvas.height=height;canvas.setAttribute('aria-label',title)
  const g=canvas.getContext('2d')
  const foot=el(root,'div','foot'),hint=el(foot,'span','tip')
  const controls={},notes=[]
  function button(row,id,fn,text,mark,description){
   const b=el(row,'button','control',text)
   b.type='button';b.dataset.control=id
   if(description)b.title=description
   if(mark)b.dataset.mark=mark
   api.bindTap(b,()=>{fn();refresh()})
   controls[id]=b
   return b
  }
  const loops=!moveHome&&!Spools.recording?CedarLoops.mount(root,kind,s,api,inst):null
  if(loops)foot.hidden=true
  let turned=false,small=false,narrow=false
  function resize(){
   const w=host.clientWidth,h=host.clientHeight
   turned=w<h*.93
   const width=turned?h:w,H=turned?w:h
   const bar=Math.max(49,Math.min(H*.117,90))
   const extra=width<=450&&!beat?42:0
   const bottom=loops?Math.max(48,bar):beat?Math.min(54,Math.max(24,H*.072)):bar+extra
   const head=bar+extra
   const available=H-head-bottom
   const scale=Math.min(width/758,available/height,2.5)
   // Preserve thin dial numerals at phone sizes. Nearest sampling
   // drops whole pixel rows when the display has fewer than 720 dots.
   canvas.style.imageRendering=scale*devicePixelRatio<1.2?'auto':'pixelated'
   const space=Math.max(0,available-height*scale)
   const span=Math.min(width-26,Math.max(715,scale*730))
   const exit=Math.max(0,62-(width-span)/2)
   root.classList.toggle('turned',turned)
   root.style.width=width+'px';root.style.height=H+'px'
   const type=Math.min(25,Math.max(width>625?15:14,Math.min(width/49,H/28)))
   const dims={face:720*scale,faceh:height*scale,span,head:head+space/2,foot:bottom+space/2,exit,type}
   for(const k in dims)root.style.setProperty('--'+k,dims[k]+'px')
   small=width<820;narrow=width<630
   refresh()
  }
  function show(b,text,on=false,mark){
   if(!b)return
   if(b.textContent!==text)b.textContent=text
   if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',on)
   if(mark&&b.dataset.mark!==mark)b.dataset.mark=mark
  }
  function refresh(){
   // A phone on its side is wide, but it still has no keys to press.
   const touch=matchMedia('(pointer:coarse)').matches
   if(beat){
    if(moveHome)hint.textContent=small||touch?'Tap pads and steps. Hold a step to accent.':'1–8 play pads   ·   Space starts and stops   ·   Hold a step to accent'
    else hint.textContent=small?'Leave it running to play along.  Hold a step to accent.':'Hold a step to accent   ·   Leave it running to play along in the music room'
    return
   }
   const q=inst.state
   const {active,study}=q
   for(let i=0;i<8;i++){
    const n=notes[i]
    n.classList.toggle('on',active===i)
    if(active===i)n.style.setProperty('--air',q.pressure)
    if(n.firstChild.textContent!==q.notes[i])n.firstChild.textContent=q.notes[i]
   }
   const scale=controls.scale
   if(scale.textContent!==q.scale)scale.textContent=q.scale
   show(controls.octave,small?'8va':'+ Octave',q.high)
   show(controls.listen,study?'Stop':narrow?'Listen':inst.study.name,study,study?'stop':'play')
   const text=study?'Play a note to take over.':small?'Slide up for breath, down for a fall.':
    'Hold a pearl'+(touch?'':' or use A S D F G H J K')+'. Slide up for breath, down for a fall.'
   if(hint.textContent!==text)hint.textContent=text
  }
  if(beat){
   button(top,'sample',inst.sample,'Sample')
   el(top,'span','space')
  }else{
   const guide=el(face,'div','notes')
   guide.setAttribute('aria-hidden','true')
   for(let i=0;i<8;i++){
    const n=el(guide,'div','note')
    n.style.left=(159+54*i)/7.2+'%'
    el(n,'b','pitch');el(n,'small','shortcut','ASDFGHJK'[i])
    notes.push(n)
   }
   button(top,'scale',inst.cycle,'Tuning',null,'Cycle scales  ·  X')
   button(top,'octave',inst.octave,'+ Octave',null,'Raise one octave  ·  Z')
   el(top,'span','space')
   button(top,'listen',inst.listen,inst.study.name,'play','Hear a phrase  ·  L')
  }
  if(api.playHere&&!Spools.recording)button(top,'room',()=>api.playHere(kind,moveHome),'Room',null,'Play in the room')
  if(moveHome)button(top,'take',moveHome,beat?'Move upstairs':'Take home','home')
  function pointer(fn,e){
   const r=canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
   fn((turned?y:x)*720,(turned?1-x:y)*height,e)
  }
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
   if(e.button!==0&&!(beat&&e.button===2))return
   if(e.button===2){
    const r=canvas.getBoundingClientRect()
    if((turned?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height)*height<218)return
   }
   e.preventDefault()
   canvas.setPointerCapture(e.pointerId)
   pointer(inst.down,e)
  }
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))pointer(inst.move,e)}
  canvas.onpointerup=canvas.onpointercancel=e=>pointer(inst.up,e)
  if(!beat)canvas.onlostpointercapture=e=>inst.release(e.pointerId)
  let last=-1,frame=0
  function draw(t){
   frame=requestAnimationFrame(draw)
   if(t-last<1000/62)return
   last=t
   if(beat)g.clearRect(0,0,720,height)
   inst.draw(g)
   if(beat)inst.samplerButton(controls.sample)
   else refresh()
  }
  const observer=new ResizeObserver(resize)
  function cancel(){inst.cancel?.()}
  function hidden(){if(document.hidden)cancel()}
  function keyup(e){inst.keyup?.(e)}
  window.addEventListener('keyup',keyup)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',hidden)
  observer.observe(host);resize();draw(performance.now())
  return {key(e){return loops?.key(e)||inst.key(e)},destroy(){
   cancelAnimationFrame(frame)
   observer.disconnect()
   window.removeEventListener('keyup',keyup)
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',hidden)
   loops?.destroy()
   inst.destroy()
   if(beat&&s.room!=='music'&&window.RoomMusic?.switching!=='beat')CedarBeat.stop()
  }}
 }
 return {open}
})()
