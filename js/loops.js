/* The live instruments share the desk's sixteenth-note grid. A take
   stores playing gestures in beats. Playback never depends on the animation
   frame rate, instrument close-up, or microphone access. */
window.CedarLoops=(()=>{
 'use strict'
 const B=CedarBeat,kinds=['guitar','keys','sax']
 const names={guitar:'Guitar',keys:'Keys',sax:'Tenor',beat:'808',sequence:'Desk sequence'}
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>+x.toFixed(4)
 const wrap=(x,length)=>(x%length+length)%length
 const validBars=n=>n===2||n===4||n===8
 const partBars=part=>validBars(part?.bars)?part.bars:2
 const active=new Map(),onEnd=new Map()
 let state,save,mix,book,take,previous,paused,phrase
 function bind(s,store,update){
  if(state!==s)receipt=null
  state=s;save=store;mix=update
  book=s.discover.parts??={}
  // The earliest saves had one wind slot. Retired pipes stay available
  // as a recorded source at the lathe, never as a live layer.
  const old=s.discover.windPart
  if(old&&['flute','sax'].includes(old.kind)&&Array.isArray(old.events)){
   book[old.kind]??={offset:0,events:old.events}
   delete s.discover.windPart
  }
 }
 // Length belongs to the performance. An uncommitted choice is only
 // for the next recording, so it can't crop or stretch a playing loop.
 function barsFor(k){
  const n=book.lengths?.[k]
  return validBars(n)?n:partBars(book[k])
 }
 function setBars(k,n){
  if(!kinds.includes(k)||!validBars(n)||take?.kind===k&&take.started)return
  if(barsFor(k)===n)return
  book.lengths??={}
  book.lengths[k]=n
  if(take?.kind===k)take.bars=n
  save()
 }
 function onFinish(k,fn){
  onEnd.set(k,fn)
  return ()=>{if(onEnd.get(k)===fn)onEnd.delete(k)}
 }
 function desk(){
  if(state.source!=='desk'){state.source='desk';state.patch.step=false;mix()}
 }
 function stopPart(k){
  const part=active.get(k)
  if(!part)return
  part.voice?.destroy()
  if(k==='guitar')Sound.endPlucks()
  if(k==='keys')Sound.rack?.endLoop()
  active.delete(k)
 }
 function buckets(part){
  // Bucket once, so a pitch bend or slow brush across all six strings
  // has no more scheduling cost on unrelated steps.
  const length=partBars(part)*16
  const slots=Array.from({length},()=>[])
  for(const e of part.events){
   const local=wrap(e[0]+(part.offset||0),length)
   slots[Math.floor(local)].push([local%1,e.slice(1)])
  }
  for(const slot of slots)slot.sort((a,b)=>a[0]-b[0])
  return slots
 }
 function startPart(k,first=null){
  if(!Sound.ctx||active.has(k))return
  if(k==='keys')desk()
  const voice=k==='sax'?CedarPerformance.voice(k):null
  const slots=buckets(first||book[k])
  active.set(k,{slots,voice})
  const upcoming=B.upcoming()
  B.wake(state)
  if(!first)for(const e of upcoming)schedule(k,active.get(k),e.at,e.index,e.span)
 }
 function idle(){
  if(!active.size&&!take?.started)B.release()
 }
 function toggle(k){
  if(!kinds.includes(k)||!book[k]||take?.kind===k)return
  paused=null
  if(active.has(k)){stopPart(k);idle()}
  else startPart(k)
 }
 function cancel(k){
  if(!take||take.kind!==k)return
  const c=take;take=null
  if(c.started){
   if(c.boundary!=null){clearTimeout(c.timer);stopPart(k)}
   if(c.restore)startPart(k)
  }
  idle()
 }
 function arm(k){
  if(!kinds.includes(k))return
  if(take?.kind===k){cancel(k);return}
  if(take)cancel(take.kind)
  take={kind:k,bars:barsFor(k),started:false,events:[],held:new Map(),snap:book.snap!==false}
 }
 // The last free phrase is local to this instrument. Save gestures, not
 // room audio. Keep take freezes them before the next note can arrive.
 function remember(k,data,delay=0){
  if(!Sound.ctx)return
  const t=Sound.ctx.currentTime+delay
  const step=B.running()?Math.max(0,B.position()):0
  const pressed=k==='beat'||(k==='keys'?data[1]:k==='guitar'?data[0]:data[3])
  if(!phrase||phrase.kind!==k||pressed&&t-phrase.notes.at(-1).t>5){
   if(!pressed)return
   phrase={kind:k,notes:[]}
  }
  const notes=phrase.notes
  // Keep the sound played by hand even if the sampler is reloaded
  // before Keep. A repeating keys loop still follows the current patch.
  if(k==='keys'&&pressed&&state?.patch?.params){
   const {params,links,tempo}=state.patch
   const key=JSON.stringify([params.clip,params.start,params.length,params.reverse,links])
   if(phrase.key!==key){
    phrase.key=key
    phrase.patch={params:{...params},links:{...links},tempo}
   }
   data=[...data,phrase.patch]
  }
  notes.push({t,step,data,pressed:!!pressed})
  // Keep at most half a minute and never begin mid-bend or on a key-up.
  while(notes.length&&(t-notes[0].t>30||!notes[0].pressed))notes.shift()
  if(!notes.length)phrase=null
 }
 function input(k,data,strokeDelay,brushDelay=0){
  if(k!=='beat'&&!kinds.includes(k))return
  const c=take
  if(!c||c.kind!==k){
   if(k==='guitar'&&phrase?.kind===k&&(!data[0]||strokeDelay===0)){
    // A palm or a new chord can catch a downstroke in mid-air.
    while(phrase.notes.at(-1)?.t>Sound.ctx.currentTime)phrase.notes.pop()
    if(!phrase.notes.length)phrase=null
   }
   remember(k,data,strokeDelay??brushDelay);return
  }
  const wind=k==='sax'
  if(!c.started){
   if(!Sound.ctx||!data[0]||wind&&!data[3]||k==='keys'&&!data[1])return
   paused=null
   if(k==='keys')desk()
   c.restore=active.has(k)
   if(c.restore)stopPart(k)
   B.wake(state)
   if(!B.running()){take=null;return}
   // Merely arming and cancelling must not discard a good free phrase.
   phrase=null
   // Joining mid-phrase never rewinds the other instruments. Record a
   // whole pass from this beat, then re-enter on the same beat next time.
   c.origin=Math.max(0,c.snap?Math.round(B.position()):Math.floor(B.position()))
   c.started=true
  }
  if(c.boundary!=null&&Sound.ctx.currentTime>=c.boundary){finish();return}
  const length=c.bars*16
  const raw=Math.min(B.position()-c.origin,length-.08)
  const snapped=c.snap?clamp(Math.round(raw),0,length-1):Math.max(0,raw)
  const prev=c.events.at(-1)
  if(k==='guitar'){
   // A strum is one gesture. Snap the first string only, retaining pick
   // direction, spacing and individual accents inside the stroke.
   if(!data[0]){
    if(!prev||!prev[1])return
    const edge=clamp(raw+(c.shift||0),0,length-.01)
    while(c.events.length>1&&c.events.at(-1)[0]>edge)c.events.pop()
    c.events.push([round(Math.min(length-.005,Math.max(c.events.at(-1)[0]+.01,edge))),0,0,-1])
    c.strings=null
    return
   }
   if(strokeDelay!=null){
    if(strokeDelay===0){c.brush=snapped;c.shift=snapped-raw;c.strings=null}
    // A single key strum is scheduled in advance. Convert the spread
    // across strings to fractional gates, even across the shorter offbeat.
    let phase=c.brush??snapped,seconds=strokeDelay
    while(seconds>0){
     const j=Math.floor(phase),skew=B.swing()/100
     const step=30/B.bpm()*((j+c.origin)%2?1-skew:skew)
     const left=step*(1+j-phase)
     if(seconds<left){phase+=seconds/step;break}
     phase=j+1;seconds-=left
    }
    // The end of the pass cuts off the rest of the brush. Wrapping
    // a late string would play it over the very first chord.
    if(round(phase)<length)c.events.push([round(phase),...data])
    return
   }
   const now=Sound.ctx.currentTime
   if(!prev||!c.strings||now-c.last>.058||now-c.stroke>.145||c.strings.has(data[2])){
    c.stroke=now;c.shift=snapped-raw;c.strings=new Set()
   }
   c.strings.add(data[2]);c.last=now
   const delay=brushDelay*B.bpm()/15
   c.events.push([round(clamp(raw+c.shift+delay,0,length-.02)),...data])
  }else if(k==='keys'){
   const [note,velocity,id]=data
   if(velocity){
    const e=[round(snapped),note,velocity,0]
    c.events.push(e);c.held.set(id,{e,raw})
   }else{
    const held=c.held.get(id)
    if(!held)return
    held.e[3]=round(clamp(raw-held.raw,.22,length-held.e[0]))
    c.held.delete(id)
   }
  }else{
   const attack=data[3]
   if(attack){
    // A release just behind the beat must not push the next attack
    // off the grid. Trim only the preceding release, never a bend.
    if(prev&&!prev[1]&&prev[0]>snapped)prev[0]=Math.max(c.events.at(-2)?.[0]||0,snapped-.025)
    const q=clamp(snapped,prev?.[0]||0,length-.06)
    c.shift=q-raw
    c.events.push([round(q),...data])
   }else if(prev){
    const q=round(clamp(raw+c.shift,prev[0],length-.02))
    // Breath and bends follow the shifted attack, including legato.
    if(!data[0])c.events.push([Math.min(length-.01,Math.max(q,prev[0]+.04)),0])
    else if(prev[1]&&!prev[4]&&q-prev[0]<.14){prev[2]=data[1];prev[3]=data[2]}
    else c.events.push([q,...data])
   }
  }
 }
 // The transport schedules ahead. Queue the first repeat on that exact
 // audio edge while still accepting notes until the player hears it.
 function prepare(c,at){
  c.boundary=at
  const length=c.bars*16
  const early={bars:c.bars,offset:wrap(c.origin,length),events:c.events}
  for(const {e} of c.held.values())e[3]=length-e[0]
  startPart(c.kind,early)
  const commit=()=>{
   if(take!==c)return
   const left=at-Sound.ctx.currentTime
   if(left>.002)c.timer=setTimeout(commit,Math.max(5,left*1000))
   else finish()
  }
  commit()
 }
 function finish(){
  const {kind:k,events,origin,held,bars}=take
  const length=bars*16
  take=null
  if(k==='keys')for(const {e} of held.values())e[3]=length-e[0]
  if(k==='sax')events.push([length-.005,0])
  previous={kind:k,part:book[k]}
  book[k]={bars,offset:wrap(origin,length),events,recordedAt:Date.now()}
  onEnd.get(k)?.()
  active.get(k).slots=buckets(book[k])
  save()
 }
 B.onStep((n,at,index,span)=>{
  if(take?.started&&take.boundary==null&&index>=take.origin+take.bars*16)prepare(take,at)
  for(const [k,part] of active)schedule(k,part,at,index,span)
 })
 function schedule(k,part,at,index,span){
   for(const [fraction,data] of part.slots[index%part.slots.length]){
    const t=at+fraction*span
    if(k==='guitar')Sound.loopPluck(data[0],data[1],data[2],t,data[3])
    else if(k==='keys'){
     const [note,velocity,gate]=data
     Sound.rack?.loopNote(note,velocity,t,gate*15/B.bpm(),index+fraction+gate)
    }else part.voice?.event(data,t)
   }
 }
 function undo(){
  if(!previous||take)return
  const {kind:k,part}=previous
  previous={kind:k,part:book[k],redo:!previous.redo}
  stopPart(k)
  if(part){
   book[k]=part
   if(!paused)startPart(k)
  }else{
   delete book[k]
   if(paused){
    paused.kinds=paused.kinds.filter(id=>id!==k)
    if(!paused.kinds.length&&!paused.drums&&!paused.desk)paused=null
   }
   idle()
  }
  save()
 }
 function notes(k){
  if(!active.has(k)||!book[k]||take?.kind===k&&take.started)return []
  const part=book[k],q=wrap(B.position()-(part.offset||0),partBars(part)*16)
  if(k==='keys')return part.events.filter(([a,,,gate])=>a<=q&&a+gate>q).map(e=>e[1])
  const pitch=part.events.findLast(e=>e[0]<=q)?.[1]
  return pitch?[pitch]:[]
 }
 function status(k){
  const rec=take?.kind===k
  const part=kinds.includes(k)&&book[k]
  const bars=rec?take.bars:part?partBars(part):barsFor(k)
  const length=bars*16
  const step=rec&&take.started?clamp(B.position()-take.origin,0,length-1):
   B.running()?wrap(B.position()-(part?.offset||0),length):-1
  return {armed:rec&&!take.started,recording:rec&&take.started,saved:!!part,
   looping:active.has(k),bars,step:Math.floor(step)}
 }
 function leave(){
  if(take)clearTimeout(take.timer)
  // Stop all and backgrounding silence the band. The last free phrase
  // still belongs to this instrument until Keep, a new take or close.
  take=null;paused=null
  for(const k of active.keys())stopPart(k)
  B.release();B.stop()
 }
 const sequenced=()=>state.source==='desk'&&state.patch.step
 // If the patch cord to a voice is out, leave that part off the tape
 // rather than discarding a perfectly good guitar or drum performance.
 function connected(patch){
  if(!patch?.params?.level||!patch.links?.out)return false
  const {links,params}=patch
  const gate=input=>links[input]==='gate'||links[input]==='pulse'&&links.clockIn==='gate'
  function live(id){
   if(id==='a'||id==='b')return true
   if(id==='radio')return !!params.radioLevel
   if(id==='sample')return gate('sampleGate')
   if(id==='mix')return !!(params.mixA&&live(links.one)||params.mixB&&live(links.two))
   if(id==='amplified'&&(!links.gain||links.gain==='env'&&!gate('trigger')))return false
   return !!RackPatches.inputs[id]?.some(input=>live(links[input]))
  }
  return live(links.out)
 }
 function sources(){
  const ids=[]
  const rack=state.source==='desk'&&connected(state.patch)
  if(rack&&state.patch.step&&state.patch.notes?.length)ids.push('desk')
  if(B.playing()&&state.discover.instruments?.beat){
   const b=state.discover.beats,p=b.patterns[b.bank]
   if(p.steps.some((row,i)=>!p.mute[i]&&p.level[i]&&row.some(Boolean)))ids.push('808')
  }
  for(const k of active.keys()){
   if((k!=='keys'||rack)&&book[k]?.events?.length)ids.push('part-'+k)
  }
  return ids
 }
 const sounding=()=>!!state&&B.running()&&sources().length>0
 function sequence(enable){
  if(enable)desk()
  state.patch.step=enable;mix();save()
 }
 function transport(){
  // Cancel can release the clock when the in-progress pass is the only
  // layer. The same Stop press must never fall through to Start.
  const stopping=B.running()
  if(take)cancel(take.kind)
  if(stopping){
   if(!B.running())return
   const memory={kinds:[...active.keys()],drums:B.playing(),desk:sequenced()}
   leave()
   if(memory.desk)sequence(false)
   paused=memory
  }else{
   const recorded=kinds.filter(k=>book[k])
   const restore=paused||{kinds:recorded}
   paused=null
   if(restore.desk)sequence(true)
   for(const k of restore.kinds)startPart(k)
   if(restore.drums)B.start(state)
  }
 }

 // Both views of an instrument share the same save. A pure backing
 // repeats unchanged until a part, its sound or the clock changes.
 // Loop objects are replaced on record. Only mutable controls need
 // comparing by value, not the hundreds of gestures in a sax loop.
 let writing=false,receipt
 function soundOf(ids){
  const {beats,instruments}=state.discover
  const kit=beats?.patterns[beats.bank],p=state.patch
  const rack=ids.includes('desk')||ids.includes('part-keys')
  const settings=JSON.stringify([B.bpm(),instruments?.beat&&kit?.swing,
   ids.includes('808')&&kit,rack&&[p.params,p.links],ids.includes('desk')&&p.bars])
  return [settings,...ids.map(id=>id==='desk'?p.notes:id.startsWith('part-')?book[id.slice(5)]:id)]
 }
 function keptAlready(ids){
  if(!receipt||take||phrase)return false
  if(receipt.lead&&performance.now()>=receipt.until)return false
  const keys=soundOf(ids)
  return keys.length===receipt.keys.length&&keys.every((key,i)=>key===receipt.keys[i])
 }
 // Same small transport at each instrument. The extra controls only
 // unfold when you need another part or want to change speed.
 function mount(host,kind,s,api,actions={}){
  // The same musician can look up from a close-up in mid-phrase.
  if(window.RoomMusic?.switching!==kind)phrase=null
  const beat=kind==='beat',hasDrums=!!s.discover.instruments?.beat
  const root=document.createElement('div')
  root.className='duet'
  root.dataset.part=kind
  root.innerHTML='<div class="duet-strip" role="group" aria-label="Loop and record"></div><div class="duet-mix" role="group" aria-label="Layers" hidden></div>'
  host.append(root)
  const [strip,panel]=root.children
  const text=(node,t)=>{if(node.textContent!==t)node.textContent=t}
  function mark(el,on){
   if(el&&el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',on)
  }
  function btn(where,id,label,tip,act){
   const b=document.createElement('button')
   b.type='button';b.dataset.control=id;b.title=tip;b.textContent=label
   where.append(b)
   api.bindTap(b,()=>{act();refresh()})
   return b
  }
  const play=btn(strip,'transport','','Play or stop all parts',transport)
  function drums(){if(B.playing())B.stop();else B.start(s)}
  const machine=hasDrums&&!beat&&btn(strip,'beat','808','Bring the beat in or out',actions.toggleBeat||drums)
  const playPart=actions.loop||(()=>toggle(kind)),record=actions.arm||(()=>arm(kind))
  let hideStarter=false
  const grid=btn(strip,'layers','','Layers and tempo',()=>{
   panel.hidden=!panel.hidden
   if(!panel.hidden)hideStarter=window.ReelSources?.idleStarter?.(s.patch)
  })
  grid.setAttribute('aria-label','Layers and tempo')
  grid.innerHTML='<span>Layers</span><span class="duet-lights" aria-hidden="true">'+('<i></i>'.repeat(8))+'</span>'
  const lamps=[...grid.lastChild.children]
  const solo=!beat&&btn(strip,'loop',names[kind],'Play or mute this part',playPart)
  const rec=!beat&&btn(strip,'arm','Loop','Start a loop on your first note · R',record)
  let length
  if(!beat){
   const field=document.createElement('label')
   field.className='duet-bars'
   length=document.createElement('select')
   length.dataset.control='bars'
   length.setAttribute('aria-label','Length of next loop')
   length.title='Length of next loop'
   for(const n of [2,4,8]){
    const option=document.createElement('option')
    option.value=String(n);option.textContent=n+' bars'
    length.append(option)
   }
   // A focused select owns its arrow keys, including when carrying
   // an instrument or using the keys to move through a patch.
   length.onkeydown=e=>e.stopPropagation()
   length.onchange=()=>{
    setBars(kind,Number(length.value))
    length.blur?.()
    refresh()
   }
   field.append(length)
   strip.append(field)
  }
  let layerCount=-1
  const keep=btn(strip,'keep','Keep take','Save the performance at the record lathe',keepNow)
  keep.setAttribute('aria-live','polite')
  async function keepNow(){
   if(take||writing)return
   const ids=sources()
   const lead=phrase?.kind===kind?{kind,notes:phrase.notes.slice(),
    held:Math.min(30,Sound.ctx.currentTime-phrase.notes[0].t,phrase.notes.at(-1).t-phrase.notes[0].t+3)}:null
   if(!lead&&(!ids.length||keptAlready(ids)))return
   const name=lead?names[kind]+(ids.length?' mix':''):ReelSources.ensemble(ids)
   const keys=soundOf(ids),captured=phrase
   writing=true
   // A new note during the bounce belongs to the next take.
   phrase=null
   try{
    const label=await Pressing.keepTake(s,name,ReelSources.performance(ids,s,lead))
    receipt={keys,lead:!!lead,until:performance.now()+2400}
    api.save()
    if(!Pressing.persistent)api.toast('Take kept until you reload. Storage is off.')
    else if(!keep.getClientRects().length)api.toast(label.name+' kept at the record lathe.')
   }catch(e){
    if(!phrase&&!take&&root.isConnected)phrase=captured
    api.toast(e.message||'I could not keep this take.')
   }finally{
    writing=false
    if(root.isConnected)refresh()
   }
  }
  const speed=document.createElement('div')
  panel.append(speed)
  const turn=dir=>{B.tempo(B.bpm()+dir);mix();api.save()}
  btn(speed,'slower','−','One beat per minute slower',()=>turn(-1))
  const bpm=document.createElement('span')
  speed.append(bpm)
  btn(speed,'faster','+','One beat per minute faster',()=>turn(1))
  const done=btn(speed,'done','×','Close layers',()=>{panel.hidden=true;grid.focus()})
  done.setAttribute('aria-label','Close layers')
  const rows={}
  for(const k of ['beat','sequence',...kinds]){
   const b=btn(panel,'part-'+k,'',names[k],()=>{
    paused=null
    if(k==='beat')drums()
    else if(k==='sequence')sequence(!sequenced())
    else if(k===kind)playPart()
    else toggle(k)
   })
   b.innerHTML='<span>'+names[k]+'</span><span aria-hidden="true"></span>'
   rows[k]=b
  }
  const tools=document.createElement('div');panel.append(tools)
  const snap=btn(tools,'snap','Snap','Align new notes to sixteenth notes. Keep strums and bends together.',()=>{
   book.snap=book.snap===false;api.save()
  })
  const revert=btn(tools,'undo','Undo take','Restore the previous take',undo)
  function refresh(){
   const q=status(kind),busy=q.armed||q.recording,run=B.running()
   const count=kinds.filter(k=>active.has(k)).length+Number(B.playing())+Number(sequenced())
   const live=phrase?.kind===kind
   const ids=writing||take||live||!run?[]:sources()
   const kept=!writing&&keptAlready(ids)
   keep.disabled=writing||!!take||kept||!live&&!ids.length
   const tip=writing?'Saving your take…':kept?'Take saved at the record lathe':
    live?'Save the last phrase with playing layers at the lathe':
    !keep.disabled?'Save all playing layers at the lathe':'Play a phrase or start a layer to keep a take'
   if(keep.title!==tip)keep.title=tip
   keep.classList.toggle('duet-kept',kept)
   text(keep,writing?'Saving…':kept?'At lathe':'Keep take')
   const desc=run?'Stop all':paused?'Resume':'Play loops'
   play.hidden=!run&&!paused&&!kinds.some(k=>book[k])
   if(play.title!==desc){play.title=desc;play.setAttribute('aria-label',desc)}
   mark(play,run);mark(machine,B.playing())
   mark(grid,!panel.hidden)
   if(!beat){
    rec.dataset.state=q.armed?'waiting':q.recording?'writing':'ready'
    const bars=barsFor(kind)
    if(length.value!==String(bars))length.value=String(bars)
    length.disabled=q.recording
    const label=q.recording?'Cancel '+(Math.floor(q.step/16)+1)+'/'+q.bars:q.armed?'Play a note':q.saved?'Replace':'Loop'
    text(rec,label)
    const tip=busy?'Cancel this recording · R':(q.saved?'Replace this loop':'Record a loop')+' · '+bars+' bars from the first note · R'
    if(rec.title!==tip){rec.title=tip;rec.setAttribute('aria-label',tip)}
    const soloTip=(q.looping?'Mute ':'Play ')+names[kind]+' · '+q.bars+' bars'
    if(solo.title!==soloTip)solo.title=soloTip
    mark(rec,!!busy)
    // It keeps its place in the strip while a new take is played over it.
    solo.hidden=!q.saved
    solo.disabled=!!busy
    mark(solo,q.looping)
   }
   const i=Math.floor(q.step/4)%8
   for(let j=0;j<8;j++){
    lamps[j].classList.toggle('lit',run&&j===i)
    lamps[j].classList.toggle('cut',q.recording&&j<=i)
   }
   if(count!==layerCount){
    grid.firstChild.setAttribute?.('data-count',count?' '+count:'')
    layerCount=count
   }
   if(grid.getAttribute('aria-expanded')!==String(!panel.hidden))grid.setAttribute('aria-expanded',!panel.hidden)
   if(panel.hidden)return
   text(bpm,B.bpm()+' BPM')
   for(const [k,b] of Object.entries(rows)){
    const pattern=k==='sequence',drum=k==='beat'
    const visible=drum?hasDrums:pattern?s.patch.notes.length&&(!hideStarter||sequenced()):!!book[k]
    b.hidden=!visible
    if(!visible)continue
    const on=drum?B.playing():pattern?sequenced():active.has(k)
    mark(b,!!on)
    b.disabled=take?.kind===k
    if(!pattern&&!drum)text(b.firstChild,names[k]+' · '+partBars(book[k])+' bars')
    text(b.lastChild,on?'On':'Off')
   }
   mark(snap,book.snap!==false)
   text(snap,book.snap===false?'Snap off':'Snap 1/16')
   snap.disabled=!!take;revert.disabled=!previous||!!take
   text(revert,previous?(previous.redo?'Redo ':'Undo ')+names[previous.kind]:'Undo take')
  }
  let anim,stamp=0
  function draw(t){
   anim=requestAnimationFrame(draw)
   if(t-stamp>=31){stamp=t;refresh()}
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'&&!panel.hidden){panel.hidden=true;return true}
   if(beat||e.altKey||e.metaKey||e.ctrlKey)return false
   if(k==='r'||k===(kind==='keys'?'v':'p')){
    if(!e.repeat)(k==='r'?record:playPart)()
    return true
   }
   return false
  }
  function outside(e){if(!root.contains(e.target))panel.hidden=true}
  document.addEventListener('pointerdown',outside,true)
  refresh();anim=requestAnimationFrame(draw)
  return {key,root,destroy(){
   if(window.RoomMusic?.switching!==kind){
    cancel(kind);phrase=null
    if(s.room!=='music'&&(kind==='sax'||kind==='guitar'))leave()
   }
   cancelAnimationFrame(anim)
   document.removeEventListener('pointerdown',outside,true)
   root.remove()
  }}
 }
 return {bind,input,notes,status,onFinish,arm,cancel,toggle,leave,mount,sources,sounding,connected}
})()
