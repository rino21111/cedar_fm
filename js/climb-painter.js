// Paints the next climb, or the skies over the ski run, on a thread of its own while he walks the trail below
// it, so his step never waits for a brush. This file is both ends of the
// string: the page loads it, and then so does the painter's own thread.
(()=>{
 'use strict'
 // Everything the pictures are made with. None of it needs the page.
 const box=[
  'raster','beach-hills','fern-grove','climb-paint','mountain-ground','climb','mountain-sky','mountain-valley','mountain-stone','mountain-moving','mountain-scene',
  'windward-scene','windward','lanternwood-scene','lanternwood','granite-water','granite-vista','granite-stream',
  'granite-west','granite-throat','granite-art','weepingstair','sleepingstones-scene','sleepingstones',
  'starhollow-scene','starhollow','crown-scene','crown','ski-hill','ski-places',
  'lake-ferns','room-art','alpine','ascent-trail'
 ]
 if(typeof document==='undefined'){
  self.window=self
  self.document={createElement:()=>new OffscreenCanvas(1,1)}
  // The climbs sign in here as they load. Nobody is at home on this side.
  self.Discover={rooms:{},add({rooms}){Object.assign(this.rooms,rooms)}}
  self.onmessage=({data})=>{
   if(data.scripts)return importScripts(...data.scripts)
   const work=data.art?Alpine.layers(data.id,data.art):data.id==='Weepingstair'?GraniteArt.layers():data.id==='Ski'?SkiPlaces.skies():self[data.id+'Scene'].paint()
   let step
   // A trail that can't be finished here is painted on the page. The climbs
   // still have their painter.
   try{while(!(step=work.next()).done);}
   catch(e){if(!data.art)throw e;self.postMessage({id:data.id,failed:true});return}
   const layers=step.value.map(c=>c.transferToImageBitmap())
   self.postMessage({id:data.id,layers,spots:step.value.spots},layers)
  }
  return
 }
 const here=document.currentScript?.src
 let hand,broken=!here||typeof Worker!=='function'||typeof OffscreenCanvas!=='function',waiting={}
 const free=layers=>{for(const c of layers)c.close()}
 // No second thread, or it dropped the brush. The scenes paint for themselves.
 function fail(){
  broken=true;hand?.terminate();hand=null
  for(const id in waiting)waiting[id].failed=true
  waiting={}
 }
 function hire(){
  const all=[...document.scripts].map(s=>s.src)
  const scripts=box.map(n=>all.find(u=>u.includes('/js/'+n+'.js')))
  if(scripts.includes(undefined))return fail()
  try{
   // A page opened from a folder can't have one.
   hand=new Worker(here)
   hand.onerror=e=>{e.preventDefault();fail()}
   hand.onmessage=({data})=>{
    const job=waiting[data.id];delete waiting[data.id]
    if(data.failed){if(job)job.failed=true;return}
    if(job&&!job.done)Object.assign(job,{layers:data.layers,spots:data.spots})
    else free(data.layers)
   }
   hand.postMessage({scripts})
  }catch(e){fail()}
 }
 // A job to look in on. It ends with layers, or failed. A trail is finished
 // over its own painting, which has to be handed across with it.
 function ask(id,art){
  if(!broken&&!hand)hire()
  if(broken)return {failed:true}
  const job=waiting[id]={}
  hand.postMessage(art?{id,art}:{id},art||[])
  return job
 }
 // He got there first, or turned back.
 function cancel(job){
  if(!job)return
  job.done=true
  if(job.layers)free(job.layers)
  job.layers=null
 }
 window.ClimbPainter={ask,cancel}
})()
