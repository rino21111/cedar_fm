// This function runs entirely inside an opaque, script-only sandbox. The
// guest sees its own few storage keys, never the player's house or photos.
window.TableGuest = function TableGuest(options,connect,controls) {
 'use strict'
 const {port1:wire,port2}=new MessageChannel()
 const send=(type,data)=>wire.postMessage({type,data})
 parent.postMessage(options.token,options.host,[port2])
 const data=new Map(Object.entries(options.memory))
 const allowed=k=>/^(?:svgwars|bannerfolk|faceoff)[.][\w.-]{1,96}$/i.test(k)
 const put=()=>send('memory',Object.fromEntries(data))
 const vault={
  get length(){return data.size},
  key(i){return Array.from(data.keys())[i]??null},
  setItem(k,v){
   if(!allowed(k)||data.get(k)===String(v))return
   data.set(k,String(v));put()
  },
  getItem(k){return data.get(k)??null},
  removeItem(k){if(data.delete(k))put()},
  clear(){data.clear();put()}
 }
 Object.defineProperty(window,'localStorage',{value:vault})
 // Do not keep a second animation loop going while walking around the
 // house. Suspend requests in place, preserving all original callbacks.
 const raf=window.requestAnimationFrame.bind(window)
 const cancel=window.cancelAnimationFrame.bind(window)
 let active=true,instance,level=options.level,seq=0,output,volume
 const tasks=new Map()
 function schedule(id,task){
  task.handle=raf(t=>{
   if(!active)return
   tasks.delete(id);task.draw(t)
  })
 }
 window.requestAnimationFrame=draw=>{
  const task={draw},id=++seq
  tasks.set(id,task)
  if(active)schedule(id,task)
  return id
 }
 window.cancelAnimationFrame=id=>{
  const task=tasks.get(id)
  if(task){cancel(task.handle);tasks.delete(id)}
 }
 function syncSound(){
  const bus=window.FO?.audio?.output
  if(!bus)return
  const c=bus.context
  if(output!==bus){
   output=bus;volume=c.createGain()
   volume.gain.value=active?level:0
   bus.disconnect(c.destination)
   bus.connect(volume);volume.connect(c.destination)
  }
  volume.gain.setTargetAtTime(active?level:0,c.currentTime,.025)
  if(!active&&c.state==='running')c.suspend().catch(()=>{})
  if(active&&c.state==='suspended'&&navigator.userActivation?.hasBeenActive!==false)c.resume().catch(()=>{})
 }
 for(const event of ['pointerdown','touchend','keydown']){
  addEventListener(event,()=>queueMicrotask(syncSound),true)
 }
 function run(awake){
  if(active===awake){syncSound();return}
  active=awake
  if(active){
   for(const [id,task] of tasks)schedule(id,task)
   instance?.resume?.()
  }else{
   for(const task of tasks.values())cancel(task.handle)
   instance?.pause?.()
  }
  syncSound()
 }
 wire.onmessage=({data:m})=>{
  if(m.type==='play'){
   level=m.level;run(true)
   dispatchEvent(new Event('resize'))
  }else if(m.type==='pause')run(false)
 }
 // Escape dismisses an open drawer first. At the table itself it gets
 // up without Bannerfolk treating Escape as a reset of a paused battle.
 addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  const overlays=document.querySelectorAll('.pop:not(.hidden):not([hidden]), .drawer, [role="dialog"]:not([hidden]), dialog[open], #march [aria-modal="true"]')
  if([...overlays].some(x=>x.getClientRects().length))return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)send('leave')
 },true)
 let missing=false
 addEventListener('error',e=>{
  if(e.target instanceof HTMLScriptElement||e.target instanceof HTMLLinkElement&&e.target.rel==='stylesheet')missing=true
 },true)
 addEventListener('pagehide',()=>instance?.save?.())
 document.addEventListener('DOMContentLoaded',()=>{
  if(missing||!window.FO?.world||!window.FO?.fitView||!document.getElementById('stage')){
   send('failed');return
  }
  // Keep the original credits as plain text in the rules.
  document.querySelectorAll('a[target="_blank"]').forEach(a=>a.replaceWith(...a.childNodes))
  try{
   instance=connect({saved:options.saved,send})
   // A layout or audio API difference should not discard a playable game.
   try{controls()}catch(error){console.warn('Bannerfolk controls',error)}
   if(!active)instance?.pause?.()
   try{syncSound()}catch(error){console.warn('Bannerfolk sound',error)}
   send('ready')
  }catch(error){
   console.warn('Bannerfolk setup failed',error)
   send('failed')
  }
 },{once:true})
}
