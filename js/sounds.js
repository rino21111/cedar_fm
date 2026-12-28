/* One set of labels for the pad strip, four-track and modular insert.
   The recorder owns the audio. Patterns and patches only store IDs. */
window.CedarSounds=(()=>{
 'use strict'
 const cuts=new Map(),pending=new Map(),listeners=new Set(),levels=new WeakMap()
 const reels=new WeakMap(),calls=new Map(),unreadable=new Set(),printing=new Map()
 let house,loading,initialized=false,off
 const ready=()=>loading||CedarSampler.init()
 function listen(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
 function changed(){
  for(const map of [cuts,unreadable])for(const id of map.keys())if(!CedarSampler.label(id))map.delete(id)
  for(const fn of listeners)fn()
 }
 function bind(s,shelf){
  house=s
  off?.()
  off=Tape.onChange(changed)
  loading=Promise.all([shelf,CedarSampler.init()]).then(()=>{
   initialized=true
   changed()
   // Read labels first, then this kit and short hits assigned in other
   // banks. Neither the front door nor the beat clock waits for storage.
   const live=assigned(s,true)
   for(const id of assigned(s))if(id.startsWith('cut-')&&(live.has(id)||CedarSampler.label(id)?.duration<=4))warm(id)
  })
 }
 function assigned(s,active=false){
  const used=new Set()
  const put=id=>{if(typeof id==='string')used.add(id)}
  put(s?.patch?.params?.clip)
  if(!active)for(const slot of s?.patch?.slots||[])put(slot?.params?.clip)
  const kit=s?.discover?.beats
  for(const p of active?[kit?.patterns?.[kit.bank]]:kit?.patterns||[])for(const id of p?.samples||[])put(id)
  return used
 }
 const short=name=>name.length>10?name.slice(0,9).trimEnd()+'…':name
 const hasBird=id=>!!house?.birding?.sightings?.[id]
 const slot=id=>/^tape[1-3]$/.test(id)?Tape.reel(+id[4]-1):null
 function entry(t){
  return {id:t.id,short:short(t.name),name:t.name,group:t.whole?'Tapes':'Samples',missing:unreadable.has(t.id),
   detail:[CedarSampler.seconds(t.duration),t.temporary?'This visit':t.field?.stamp||'Mix'].join(' · '),
   seconds:t.duration,stamp:t.stamp,origin:t.origin,whole:t.whole,field:!!t.field,temporary:t.temporary,slot:t.slot}
 }
 function working(t){
  const name=t.name||'Tape '+(t.id+1)
  return {id:'tape'+(t.id+1),short:short(name),name,group:'Tapes',seconds:t.duration,
   whole:true,slot:t.id,stamp:t.stamp,origin:t.stamp,field:!!t.field,detail:'Tape '+(t.id+1)+' · '+CedarSampler.seconds(t.duration)+' · Live slot'}
 }
 const whistle={id:'whistle',name:'Pocket whistle',short:'Whistle',group:'Samples',seconds:.78,detail:'Two notes · Factory'}
 const bird=b=>({id:b.id,short:short(b.name),name:b.name,group:'Birds',detail:'Field guide · Call'})
 function find(id){
  if(!id||typeof id!=='string')return
  if(id==='whistle')return whistle
  if(id.startsWith('cut-')){
   const t=CedarSampler.label(id)
   return t&&entry(t)
  }
  const t=slot(id)
  if(t)return working(t)
  const b=hasBird(id)&&window.CedarBirds?.birds.find(b=>b.id===id)
  if(b)return bird(b)
 }
 function list(){
  const all=CedarSampler.list(),rows=all.filter(t=>!t.whole).map(entry)
  const saved=all.filter(t=>t.whole)
  rows.push(...saved.map(entry))
  for(let i=0;i<3;i++){
   const t=Tape.reel(i)
   // Prefer a named, durable copy when it matches the working cassette.
   // A legacy patch that explicitly follows a slot can still resolve it.
   if(t&&!saved.some(a=>a.slot===i&&a.origin===t.stamp))rows.push(working(t))
  }
  for(const b of window.CedarBirds?.birds||[])if(hasBird(b.id))rows.push(bird(b))
  rows.push(whistle)
  return rows
 }
 function gain(b){
  if(levels.has(b))return levels.get(b)
  let power=0,peak=0
  for(let i=0;i<b.numberOfChannels;i++){
   const row=b.getChannelData(i)
   for(let j=0;j<b.length;j++){
    const x=row[j]
    power+=x*x;peak=Math.max(peak,Math.abs(x))
   }
  }
  const value=peak?Math.min(32,.91/peak,.24/Math.sqrt(power/b.numberOfChannels/b.length)):0
  levels.set(b,value)
  return value
 }
 function decode(ctx,t){
  if(reels.has(t))return reels.get(t)
  const {channels,rate,frames}=CedarSampler.format(t.wave)
  const samples=new Int16Array(t.wave,44)
  const b=ctx.createBuffer(channels,frames,rate)
  for(let k=0;k<channels;k++){
   const row=b.getChannelData(k)
   for(let i=0;i<frames;i++)row[i]=samples[i*channels+k]/32768
  }
  reels.set(t,b)
  return b
 }
 // The little whistle and the actual calls from the field guide are
 // frozen once per visit so notes in a chord hear the same individual.
 function call(ctx,id){
   if(calls.has(id))return calls.get(id)
    if(id==='whistle'){
      // A two-note pocket whistle ships with the sampler. Species calls
      // enter the bank by stable field-guide ID, never by list position.
      const sr=24000,b=ctx.createBuffer(1,sr*.78,sr),a=b.getChannelData(0)
      for(let i=0;i<a.length;i++){
        const t=i/sr,v=t<.345?t:t-.345
        const pitch=t<.345?1046.5:784
        const phase=2*Math.PI*(v*pitch-.44*Math.exp(-32*v)+.024*Math.sin(v*31))
        const air=.51*Math.sin(phase)+.052*Math.sin(2*phase)+.012*Math.sin(phase*3.02)
        const env=Math.min(1,v/.03,Math.max(0,((t<.345?.296:.435)-v)/.136))
        a[i]=air*env**1.22
      }
      calls.set(id,b)
      return b
    }
    const syllables=[]
    window.Sound?.fieldCall?.(id,(b,g,q=1,t=0)=>syllables.push({b,g,q,t}))
    if(!syllables.length)return
    const rate=24000,len=Math.max(...syllables.map(a=>a.t+a.b.duration/a.q))
    const out=ctx.createBuffer(1,Math.ceil(len*rate),rate),row=out.getChannelData(0)
    for(const {b,g,q,t} of syllables){
      const data=b.getChannelData(0),step=b.sampleRate*q/rate
      for(let x=0,j=Math.round(t*rate);x<data.length-1;x+=step,j++){
        const i=Math.floor(x)
        row[j]+=g*(data[i]+(x-i)*(data[i+1]-data[i]))
      }
    }
    calls.set(id,out)
    return out
 }
 function buffer(ctx,id){
  if(!ctx||!id||typeof id!=='string')return
  if(id.startsWith('cut-')){
   if(!CedarSampler.label(id))return
   const t=cuts.get(id)
   if(!t){if(!unreadable.has(id)&&!pending.has(id))warm(id);return}
   if(t.wave){
    const b=decode(ctx,t)
    cuts.set(id,b)
    return b
   }
   return t
  }
  const tape=slot(id)
  if(tape){try{return decode(ctx,tape)}catch{return}}
  if(id==='whistle'||hasBird(id))return call(ctx,id)
 }
 function prune(){
  // Bound audition copies, particularly on phones. Never evict the
  // sound of another pad in the middle of an ongoing performance.
  if(cuts.size<=5)return
  const used=assigned(house,true)
  for(const id of assigned(house))if(CedarSampler.label(id)?.duration<=4)used.add(id)
  const spare=[...cuts.keys()].filter(id=>!used.has(id)&&!printing.has(id))
  for(const id of spare.slice(0,-5))cuts.delete(id)
 }
 // Hold even previously replaced pad sounds through scheduling a take.
 async function schedule(ids,play){
  const set=new Set(ids.filter(Boolean))
  for(const id of set)printing.set(id,(printing.get(id)||0)+1)
  try{
   if(!(await Promise.all([...set].map(warm))).every(Boolean))throw Error('A sample is missing. Choose another sound.')
   return await play()
  }finally{
   for(const id of set){
    if(printing.get(id)===1)printing.delete(id)
    else printing.set(id,printing.get(id)-1)
   }
   prune()
  }
 }
 async function warm(id){
  if(!id||typeof id!=='string')return false
  await ready()
  if(!find(id))return false
  if(!id.startsWith('cut-')){
   if(slot(id))try{CedarSampler.format(slot(id).wave)}catch{return false}
   return true
  }
  if(cuts.has(id)){
   const b=cuts.get(id)
   cuts.delete(id);cuts.set(id,b)
   return true
  }
  if(!pending.has(id)){
   const job=CedarSampler.read(id).then(t=>{
    if(!CedarSampler.label(id))return false
    CedarSampler.format(t.wave)
    const ctx=window.Sound?.ctx
    cuts.set(id,ctx?decode(ctx,t):t)
    unreadable.delete(id)
    prune()
    changed()
    return true
   }).catch(()=>{
    if(!unreadable.has(id)&&CedarSampler.label(id)){
     unreadable.add(id)
     changed()
    }
    return false
   }).finally(()=>pending.delete(id))
   pending.set(id,job)
  }
  return pending.get(id)
 }
 let dismiss
 function pick(host,{title,selected,reset,onpick}){
  dismiss?.()
  const dialog=host.closest('dialog')||host
  const previous=document.activeElement,hidden=[...dialog.children].filter(el=>!el.inert)
  const controller=new AbortController(),{signal}=controller
  function el(parent,tag,cls,label){
   const node=document.createElement(tag)
   if(cls)node.className='cs-'+cls
   if(label)node.textContent=label
   parent.append(node)
   return node
  }
  function button(parent,cls,label,action){
   const b=el(parent,'button',cls,label)
   b.type='button'
   b.onclick=action
   return b
  }
  const shade=el(dialog,'div','shade'),box=el(shade,'section','case')
  const top=el(box,'div','head')
  box.setAttribute('role','dialog')
  box.setAttribute('aria-modal','true')
  box.setAttribute('aria-label','Sampler · '+title)
  el(top,'b',null,'Sampler')
  el(top,'span',null,title)
  const close=button(top,'close','×',exit)
  close.setAttribute('aria-label','Close sampler')
  const tabs=el(box,'div','tabs'),rows=el(box,'div','list')
  const foot=el(box,'div','foot'),message=el(foot,'span')
  message.setAttribute('role','status')
  if(reset&&selected)button(foot,'reset','Restore '+reset,()=>apply(null))
  let current,playing,seq=0,group,guide='Opening the case…'
  message.textContent=guide
  function stop(){
   seq++
   if(playing){
    const {src,fader}=playing,at=src.context.currentTime
    src.onended=null
    fader.gain.setTargetAtTime(0,at,.003)
    src.stop(at+.022)
   }
   playing=null
   current?.setAttribute('aria-pressed','false')
   current=null
   message.textContent=guide||''
  }
  function exit(){
   if(signal.aborted)return
   stop()
   dismiss=null
   controller.abort()
   shade.remove()
   for(const el of hidden)el.inert=false
   if(previous?.isConnected)previous.focus({preventScroll:true})
  }
  dismiss=exit
  for(const el of hidden)el.inert=true
  // A touch that opened the case on pointerup can still have a synthetic
  // click in flight. Only a fresh pointer gesture belongs to a label.
  let touched=false
  shade.addEventListener('pointerdown',()=>{touched=true},{capture:true})
  shade.addEventListener('click',e=>{
   if(e.isTrusted&&e.detail&&!touched){e.preventDefault();e.stopImmediatePropagation()}
   touched=false
  },{capture:true})
  shade.onclick=e=>{if(e.target===shade)exit()}
  dialog.addEventListener('cancel',e=>{e.preventDefault();e.stopImmediatePropagation();exit()},{signal,capture:true})
  window.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();exit()}
   e.stopImmediatePropagation()
  },{signal,capture:true})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
  close.focus({preventScroll:true})
  function failed(){
   stop()
   message.textContent='Couldn’t read this sound. Try another.'
  }
  async function apply(id){
   stop()
   const job=seq
   if(id){
    Sound.start()
    const ok=await warm(id)
    if(job!==seq)return
    if(!ok||!buffer(Sound.ctx,id))return failed()
   }
   exit()
   onpick(id)
  }
  async function audition(t,key){
   const again=key===current
   stop()
   if(again)return
   current=key
   key.setAttribute('aria-pressed','true')
   const job=seq
   Sound.start()
   const ok=await warm(t.id)
   if(job!==seq)return
   const ctx=Sound.ctx,b=ok&&buffer(ctx,t.id)
   if(!b)return failed()
   const src=ctx.createBufferSource(),fader=ctx.createGain()
   src.buffer=b
   fader.gain.value=.34*gain(b)
   src.connect(fader);fader.connect(Sound.playbackBus)
   playing={src,fader}
   src.onended=()=>{if(job===seq)stop()}
   src.start()
   message.textContent='Listening · '+t.name
  }
  function show(){
   if(signal.aborted)return
   const items=list(),groups=['Samples','Tapes','Birds'].filter(g=>items.some(t=>t.group===g))
   const active=find(selected)
   group=items.find(t=>t.id===selected)?.group||items[0].group
   for(const g of groups)button(tabs,'tab',g,()=>{group=g;fill()})
   tabs.hidden=groups.length===1
   function fill(){
    guide=group==='Tapes'&&items.some(t=>t.id.startsWith('tape'))?'A live slot changes when you record over it.':
     group==='Samples'&&!items.some(t=>!t.whole&&t.id.startsWith('cut-'))?'Keep a cut on the pocket recorder to add it here.':
     handWords('Listen on the left. Tap a name to use it.')
    if(selected&&reset&&(!active||active.missing))guide='Missing recording. Pick a sound or restore the drum.'
    stop()
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.textContent===group))
    rows.replaceChildren()
    rows.scrollTop=0
    for(const item of items.filter(t=>t.group===group)){
     const row=el(rows,'div','strip')
     const key=button(row,'play',null,()=>audition(item,key))
     key.setAttribute('aria-label','Listen to '+item.name)
     key.setAttribute('aria-pressed','false')
     const use=button(row,'use',null,()=>apply(item.id))
     use.dataset.sound=item.id
     use.setAttribute('aria-pressed',String(selected===item.id))
     el(use,'strong',null,item.name)
     el(use,'small',null,item.missing?handWords('Unavailable · Tap to retry'):item.detail)
     if(selected===item.id)row.dataset.selected='yes'
    }
    const sel=rows.querySelector('[data-selected]')
    if(sel)rows.scrollTop=Math.max(0,sel.offsetTop-(rows.clientHeight-sel.offsetHeight)/2)
   }
   fill()
  }
  if(initialized)show()
  else ready().then(show)
  return exit
 }
 return {bind,ready,listen,find,list,warm,buffer,gain,pick,schedule,inUse:id=>assigned(house).has(id),get initialized(){return initialized}}
})()
