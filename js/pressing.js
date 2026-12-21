/* A master, its four source reels, and the immutable discs are local to
   this copy of the game. Keep large audio out of the journal/autosave. */
window.Pressing=(()=>{
 'use strict'
 let db,master,session,records=[],takes=[],printing=false,catalogReady=false
 const changes=new Set(),audio=new Map(),pending=new Map(),memory=new Map()
 const drafts=new Map()
 const list=()=>records.slice()
 const find=id=>id&&records.find(r=>r.id===id)
 const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
 const request=req=>new Promise((resolve,reject)=>{
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 const ready=(async()=>{
  try{
   const open=indexedDB.open('cedarFM.studio',1)
   open.onupgradeneeded=()=>{
    open.result.createObjectStore('labels')
    open.result.createObjectStore('sound')
   }
   db=await request(open)
   const shelf=db.transaction('labels').objectStore('labels')
   const labels=await request(shelf.getAll())
   records=labels.filter(r=>r.id.startsWith('cut-')).sort((a,b)=>b.stamp-a.stamp)
   takes=labels.filter(r=>r.id.startsWith('take-')).sort((a,b)=>b.stamp-a.stamp)
   for(const label of labels)if(label.id.startsWith('draft-'))drafts.set(label.id,label)
   master=labels.find(r=>r.id==='master')
   session=labels.find(r=>r.id==='desk')
   catalogReady=true
   // A side cut elsewhere on this origin can be read on the next boot.
   // Never replace the entire shelf with a stale copy from a second tab.
   db.onversionchange=()=>db.close()
  }catch{
   db=null
  }
 })()
 // The sleeve label and its sound share one transaction. Passing a null
 // label retires both, while clearing a channel still updates the desk.
 function write(label,tracks){
  if(!db){
   for(const [id,raw] of tracks)raw?memory.set(id,raw):memory.delete(id)
   return Promise.resolve()
  }
  return new Promise((resolve,reject)=>{
   const t=db.transaction(['labels','sound'],'readwrite')
   t.oncomplete=resolve
   t.onabort=()=>reject(t.error||Error('The reel could not be saved.'))
   try{
    if(label)t.objectStore('labels').put(label,label.id)
    for(const [id,raw] of tracks){
     if(!label)t.objectStore('labels').delete(id)
     if(raw)t.objectStore('sound').put(raw,id)
     else t.objectStore('sound').delete(id)
    }
   }catch(e){t.abort();reject(e)}
  })
 }
 // Signed 16-bit interleaved stereo, keeping each source's sample rate.
 // The exact samples monitored after printing are what reach the lacquer.
 function pack(b){
  const pcm=new Int16Array(2*b.length),n=b.numberOfChannels
  for(let c=0;c<2;c++){
   const ch=b.getChannelData(c%n)
   for(let i=0;i<b.length;i++)pcm[2*i+c]=Math.round(Math.min(.999969,Math.max(-1,ch[i]))*32768)
  }
  return {pcm,rate:b.sampleRate}
 }
 function unpack(raw){
  if(!raw)return null
  const {pcm,rate}=raw
  const b=new AudioBuffer({length:pcm.length/2,sampleRate:rate,numberOfChannels:2})
  for(let c=0;c<2;c++){
   const ch=b.getChannelData(c)
   for(let i=0;i<ch.length;i++)ch[i]=pcm[2*i+c]/32768
  }
  return b
 }
 function read(id){
  return db?request(db.transaction('sound').objectStore('sound').get(id)):Promise.resolve(memory.get(id))
 }
 function keep(id,b){
  audio.delete(id);audio.set(id,b)
  // Keep the master and current broadcast hot while browsing the crate.
  if(audio.size>6)for(const key of audio.keys()){
   if(key!=='master'&&key!==pinned&&key!==id){audio.delete(key);break}
  }
  return b
 }
 let pinned=null
 async function ensure(id){
  if(!id)return null
  await ready
  if(audio.has(id))return keep(id,audio.get(id))
  if(!find(id)&&!(id==='master'&&master)&&!takes.some(t=>t.id===id))return null
  if(!pending.has(id))pending.set(id,read(id).then(raw=>{
   if(!raw)return null
   return keep(id,unpack(raw))
  }).finally(()=>pending.delete(id)))
  return pending.get(id)
 }
 async function restore(s){
  await ready
  pinned=s.discover.broadcast
  await Promise.all(['master',pinned,s.recordLoaded,records[0]?.id].map(id=>ensure(id).catch(()=>null)))
 }
 async function saveDesk(desk,changed=[]){
  const label={...structuredClone(desk),id:'desk'}
  for(const track of label.tracks)track.loading=false
  const tracks=changed.map(([i,b])=>['channel'+i,b&&pack(b)])
  await write(label,tracks)
  session=label
 }
 async function readDesk(){
  await ready
  if(!session)return null
  const state=structuredClone(session)
  const tracks=await Promise.all(state.tracks.map(async(t,i)=>t.source?unpack(await read('channel'+i)):null))
  return {state,tracks}
 }
 async function print(b,bpm,day){
  const label={id:'master',stamp:Date.now(),day,bpm,duration:b.duration,edition:uid()}
  const raw=pack(b)
  await write(label,[['master',raw]])
  keep('master',unpack(raw));master=label
  return label
 }
 // Keep starts at the button press, before the offline render finishes.
 // Opening the lathe straight away should include every successful take.
 // A failed render is reported at the instrument and never blocks the crate.
 const keeping=new Set()
 const whenKept=()=>Promise.allSettled(keeping)
 function keepTake(s,name,music){
  const job=storeTake(s.day,name,music)
  keeping.add(job)
  return job.finally(()=>keeping.delete(job))
 }
 // A retained take is its own immutable piece of audio. Neither changing
 // the source instrument nor reusing the four-track can erase it.
 async function storeTake(day,name,music){
  const {buffer,bpm,version}=await music,stamp=Date.now()
  const label={id:'take-'+uid(),name,day,stamp,version,bpm,duration:buffer.duration}
  await ready
  const raw=pack(buffer)
  try{await write(label,[[label.id,raw]])}
  catch{throw Error('No space for a new take.')}
  takes.unshift(label)
  keep(label.id,unpack(raw))
  return label
 }
 // Auditioning is free. Only committing a choice to the sleeve should
 // hold a copy of its sound. A kept take already has permanent samples.
 // Give each reservation a separate key so a slow write, a second tab
 // or a full disk cannot overwrite the version on the current sleeve.
 async function pinSide(prepared,item,s){
  if(!prepared?.buffer?.length||!item?.id||prepared.id!==item.id)throw Error('Choose a take to keep.')
  if(item.id.startsWith('take-')||item.id.startsWith('draft-'))return item
  const {buffer,bpm}=prepared,day=s.day
  const label={id:'draft-'+uid(),originalId:item.id,version:item.version,group:'On the sleeve',name:item.name,
   day,bpm:bpm??item.bpm,duration:buffer.duration,detail:item.detail||item.group}
  const raw=pack(buffer)
  await ready
  try{await write(label,[[label.id,raw]])}
  catch{throw Error('No space to keep this sound. The previous take is safe.')}
  drafts.set(label.id,label)
  return {...label}
 }
 // Dispose only the exact copy the caller has superseded or abandoned.
 // The old tape, kept takes and any completed records are independent.
 async function releaseSide(id){
  await ready
  if(!drafts.has(id))return
  try{await write(null,[[id,null]]);drafts.delete(id)}catch{}
 }
 function keptTakes(group='My takes'){
  return takes.map(({id,name,day,bpm,duration,stamp},j)=>({
   id,stamp,group,name:'Take '+String(takes.length-j).padStart(2,'0')+' · '+name,bpm,kind:'take',seconds:duration,
   detail:'Day '+day+' · '+Math.round(duration)+' sec · '+bpm+' BPM'
  }))
 }
 async function sources(s){
  await Promise.all([ready,whenKept(),window.CedarSounds?.ready?.()])
  const mix=await Spools.current()
  const result=keptTakes()
  const draft=drafts.get(s.discover.cutDraft?.source)
  const layers=CedarLoops.sources(),parts=ReelSources.sides(s)
  const kept=new Set(takes.map(t=>t.version).filter(Boolean))
  const jamVersion=layers.length>1?ReelSources.performanceVersion?.(layers,s):undefined
  // A solo loop prints exactly the same side as a one-part jam.
  if(layers.length&&!kept.has(jamVersion)&&(layers.length>1||!parts.some(t=>t.id===layers[0]))){
   result.push({id:'jam',version:jamVersion,group:'My takes',name:'Current jam',
    detail:ReelSources.ensemble(layers)+' · '+CedarBeat.bpm()+' BPM',bpm:CedarBeat.bpm()})
  }
  if(mix&&(!master||mix.dirty))result.push({id:'four-track',group:'Mixes',name:'Four-track mix',
   stamp:mix.stamp,version:mix.stamp?'mix-'+mix.stamp:undefined,bpm:mix.bpm,detail:'Current faders'})
  if(master)result.push({id:'master',group:'Mixes',name:'Saved mix',bpm:master.bpm,
   stamp:master.stamp,version:master.edition,
   detail:'Day '+master.day+' · '+Math.round(master.duration)+' sec · '+master.bpm+' BPM'})
  result.push(...parts.filter(t=>!kept.has(t.version)))
  // A fresh sleeve starts with the latest recording. An existing sleeve
  // always plays its own frozen audio, even after a cassette is reused.
  result.sort((a,b)=>(b.stamp||0)-(a.stamp||0))
  if(draft){
   const i=result.findIndex(t=>t.version&&t.version===draft.version)
   // Keep the live choice available when switching away from this draft.
   const alternative=i<0?null:result.splice(i,1)[0]
   result.unshift({...draft,alternative})
  }
  return result
 }
 async function prepare(id,s){
  await ready
  let side
  if(id.startsWith('draft-')){
   const label=drafts.get(id)
   if(label)side={buffer:unpack(await read(id)),bpm:label.bpm,originalId:label.originalId,name:label.name}
  }else if(id==='master'||id.startsWith('take-')){
   const label=id==='master'?master:takes.find(t=>t.id===id)
   side={buffer:await ensure(id),bpm:label?.bpm}
  }else if(id==='four-track')side=await Spools.prepareMix()
  else side=await ReelSources.side(id,s)
  if(!side?.buffer)throw Error('That take is unavailable. Try another tape.')
  return {id,...side}
 }
 async function cut({title,note='',photo,jacket,place,photoDay,photoTime,takeName},s,prepared){
  if(printing)throw Error('A disc is already on the lathe.')
  if(!title?.trim())throw Error('Give this side a name.')
  if(!photo||!CedarFilm.prints(s).some(f=>f.url===photo))throw Error('Choose a developed photograph.')
  printing=true
  try{
   // Freeze the monitored sound, including any mix or instrument that has
   // since been edited. A cut never re-renders the player’s performance.
   const side=prepared||await prepare('master',s)
   if(!side.buffer?.length)throw Error('Choose a take to cut.')
   const draft=drafts.get(side.id)
   const record={id:'cut-'+uid(),edition:uid(),room:s.room,day:s.day,minute:Math.floor(s.minute),stamp:Date.now(),
    bpm:side.bpm,duration:side.buffer.duration,source:draft?.originalId??side.originalId??side.id,
    title:Array.from(title.trim()).slice(0,34).join(''),note:Array.from(note.trim()).slice(0,240).join(''),photo,number:records.length+1}
   if(jacket){
    const {x,y,zoom,stock}=jacket
    const limit=(n,lo,hi,fallback)=>Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):fallback
    record.jacket={x:limit(x,0,1,.5),y:limit(y,0,1,.5),zoom:limit(zoom,1,2,1),stock:Math.round(limit(stock,0,3,0))}
   }
   if(typeof place==='string')record.place=place
   if(Number.isFinite(photoDay))record.photoDay=photoDay
   if(typeof photoTime==='string')record.photoTime=photoTime
   takeName??=draft?.name??side.name
   if(typeof takeName==='string')record.takeName=takeName
   const raw=pack(side.buffer)
   try{await write(record,[[record.id,raw]])}
   catch{throw Error('Not enough storage. Your take is safe.')}
   records.unshift(record);keep(record.id,unpack(raw))
   s.discover.latestCut=record.id
   for(const fn of changes){try{fn(record)}catch(e){console.warn('Shelf update failed',e)}}
   return record
  }finally{printing=false}
 }
 // A keepsake for the player. Copy the exact PCM that was cut, including
 // the sleeve as an attached picture and the liner in the RIFF INFO list.
 async function exportSide(id){
  const record=find(id),raw=await read(id)
  if(!record||!raw)throw Error('Missing side')
  const wave=Tape.wav(raw.pcm,raw.rate)
  const bytes=new TextEncoder()
  const word=n=>new Uint8Array([n,n>>>8,n>>>16,n>>>24])
  const chunk=(tag,body)=>new Blob([tag,word(body.size),body,new Uint8Array(body.size%2)])
  const info=(tag,text)=>chunk(tag,new Blob([bytes.encode(text),new Uint8Array(1)]))
  const list=chunk('LIST',new Blob(['INFO',info('INAM',record.title),info('IART','Cedar FM'),
    info('IPRD',record.room==='music'?'Home Studio':'Night Line'),info('ICMT',record.note||'Day '+record.day)]))
  const cover=await Records.jacketPNG(id)
  const image=new Blob(['\0image/png\0\x03\0',cover])
  const frame=new Blob(['APIC',word(image.size).reverse(),new Uint8Array(2),image])
  const n=frame.size
  const tag=chunk('id3 ',new Blob(['ID3\x03\0\0',new Uint8Array([n>>>21,n>>>14&127,n>>>7&127,n&127]),frame]))
  new DataView(wave).setUint32(4,wave.byteLength-8+list.size+tag.size,true)
  const url=URL.createObjectURL(new Blob([wave,list,tag],{type:'audio/wav'}))
  const link=document.createElement('a')
  link.href=url
  link.download=(record.title.replace(/[\x00-\x1f\\/:*?"<>|]+/g,' ').trim()||'Cedar FM')+'.wav'
  document.body.append(link)
  link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 return {ready,list,find,cut,keepTake,whenKept,keptTakes,pinSide,releaseSide,sources,prepare,desk:()=>session,exportSide,restore,ensure,saveDesk,readDesk,print,
  get keeping(){return keeping.size>0},
  get catalogReady(){return catalogReady},get persistent(){return !!db},pin(id){pinned=id},
  master:()=>master||null,buffer:id=>audio.get(id)||null,
  onChange(fn){changes.add(fn);return ()=>changes.delete(fn)}}
})()
