/* The monitor and the mixdown run through the same tape path. A channel
   holds its own copy of a take, even when the cassette is used again. */
window.Spools=(()=>{
 'use strict'
 const rate=32000
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
 const empty=()=>({name:'',source:'',volume:.78,pan:0,mute:false,loading:false,seconds:0})
 const state={tracks:Array.from({length:4},empty),speed:1,saturation:.22,bpm:84}
 let stems=Array(4).fill(null),s,api,restored,busy=false,opened=false
 let transport,mark=0,rolling,alert='',fault='',timer,announce
 const levels=[0,0],meters=[0,0,0,0]
 const ctx=()=>Sound.ctx
 const occupied=()=>state.tracks.some(t=>t.source)
 const playing=()=>!!transport
 const time=()=>transport?(mark+Math.max(0,ctx().currentTime-transport.start)*state.speed)%span():mark
 function span(){
  const loaded=state.tracks.filter(t=>t.source)
  if(!loaded.length)return 0
  const bed=loaded.filter(t=>t.kind!=='bird')
  const bar=240/state.bpm
  let n=Math.max(0,...bed.map(t=>t.seconds))
  // One-shot wildlife overdubs leave space for the other parts.
  if(!n)return bar*4
  const loops=bed.filter(t=>t.bars)
  if(loops.length){
   // The index and the print should return at a loop seam. Use actual
   // tape lengths because older transfers can hold part of a desk score.
   const periods=loops.map(t=>Math.max(1,Math.round(t.seconds/bar)))
   const minimum=Math.max(8,Math.ceil(n/bar-.002))
   const limit=Math.floor(90/bar)
   let bars=minimum
   while(bars<=limit&&periods.some(period=>bars%period))bars++
   n=bar*(bars<=limit?bars:minimum)
  }
  return Math.min(90,n)
 }
 function say(message='',error=false){
  clearTimeout(announce)
  fault=error?message:''
  alert=message
  if(message)announce=setTimeout(()=>{fault=alert=''},error?9000:5900)
 }
 function report(e){
  console.warn('Open reel',e)
  say(e?.name==='QuotaExceededError'?'Storage full. The previous mix is safe.':e?.message||'Check the tape and try again.',true)
 }
 function store(changed=[]){
  clearTimeout(timer);timer=null
  return Pressing.saveDesk(state,changed)
 }
 function saveSoon(){
  state.dirty=true;state.stamp=Date.now()
  clearTimeout(timer);timer=setTimeout(()=>store().catch(report),220)
 }
 function sources(){
  // The whistle is the keyboard's factory voice, not a recorded source.
  const samples=(window.CedarSounds?.list()||[]).filter(t=>t.id!=='whistle').map(t=>({
   ...t,id:'sampler:'+t.id,bars:t.whole?0:2,
   detail:t.whole?CedarSampler.seconds(t.seconds)+(t.field?' · Field':' · Mix'):t.detail,
   kind:t.whole?(t.field?'ambience':'take'):'sample'
  }))
  return [...Pressing.keptTakes(),...samples,...ReelSources.list(s).filter(t=>t.group!=='Birds')]
 }
 const mixed=()=>opened&&!rolling
 function status(){
  if(transport)transport.read()
  else{levels.fill(0);meters.fill(0)}
  return {playing:playing(),duration:span()/state.speed,time:time()/state.speed,levels,meters,busy:busy||Pressing.keeping,
    message:Pressing.keeping?'Saving the take…':alert,master:Pressing.master(),dirty:!!state.dirty,error:fault,recording:!!rolling}
 }
 function curve(drive){
  const shape=new Float32Array(4097),a=drive*3.3
  for(let i=0;i<shape.length;i++){
   const x=i/2048-1
   const warm=a?Math.tanh(a*x)/Math.tanh(a):x
   shape[i]=.97*(x+(warm-x)*drive*.68)
  }
  return shape
 }
 function chain(c,offline,skip=-1){
  const start=c.currentTime+(offline?0:.02)
  const path=[],line=[],output=c.createGain(),head=c.createBiquadFilter(),tape=c.createWaveShaper()
  const sink=c.createGain()
  head.type='lowpass';head.Q.value=-.48
  tape.curve=curve(state.saturation)
  tape.oversample='2x'
  output.connect(head);head.connect(tape);tape.connect(sink)
  const analyzers=[]
  function meter(from,values,i,side=0){
   const a=c.createAnalyser()
   a.fftSize=1024;from.connect(a,side,0)
   const buf=new Float32Array(a.fftSize)
   analyzers.push(()=>{
    a.getFloatTimeDomainData(buf)
    let power=0
    for(const x of buf)power+=x*x
    const db=20*Math.log10(Math.sqrt(power/buf.length)+.000001)
    const v=clamp((db+48)/44)
    values[i]+=(v-values[i])*(v>values[i]?.68:.16)
   })
  }
  if(!offline){
   const split=c.createChannelSplitter(2);tape.connect(split)
   meter(split,levels,0);meter(split,levels,1,1)
   // The overdub input taps the instrument bus. The monitor joins
   // after it, so the backing is heard once and never printed twice.
   sink.connect(Sound.playbackBus)
  }else sink.connect(c.destination)
  const level=(p,v)=>offline?p.value=v:p.setTargetAtTime(v,c.currentTime,.009)
  for(let i=0;i<4;i++){
   const b=stems[i],t=state.tracks[i]
   if(i===skip||!b||!t.source)continue
   const src=c.createBufferSource(),f=c.createGain(),pan=c.createStereoPanner()
   src.buffer=b;src.loop=true
   src.connect(f);f.connect(pan);pan.connect(output)
   if(!offline)meter(f,meters,i)
   path.push({src,f,pan,t});line.push(src)
  }
  function adjust(key){
   if(!key||key==='speed')head.frequency.value=Math.min(c.sampleRate*.45,14500*Math.sqrt(state.speed))
   if(key==='saturation')tape.curve=curve(state.saturation)
   output.gain.value=.94
   for(const {src,f,pan,t} of path){
    f.gain.cancelScheduledValues(c.currentTime)
    level(f.gain,t.mute?0:t.volume)
    level(pan.pan,t.pan)
    src.playbackRate.setValueAtTime(state.speed,c.currentTime)
   }
  }
  adjust()
  if(!offline){
   sink.gain.setValueAtTime(0,c.currentTime)
   sink.gain.linearRampToValueAtTime(s.music,start+.012)
  }else{
   const until=c.length/c.sampleRate,edge=Math.min(.018,until/8)
   sink.gain.setValueAtTime(0,0);sink.gain.linearRampToValueAtTime(1,edge)
   sink.gain.setValueAtTime(1,until-edge);sink.gain.linearRampToValueAtTime(0,until)
  }
  for(const v of line)v.start(start,offline?0:mark%v.buffer.duration)
  return {start,adjust,read(){for(const fn of analyzers)fn()},stop(){
   const at=c.currentTime
   sink.gain.cancelScheduledValues(at);sink.gain.setTargetAtTime(0,at,.007)
   for(const v of line)v.stop(at+.04)
   setTimeout(()=>{sink.disconnect();tape.disconnect();for(const v of line)v.disconnect()},110)
  }}
 }
 function pause(){
  if(transport){mark=time();transport.stop();transport=null}
  meters.fill(0);levels.fill(0)
 }
 function play(){
  if(busy)return
  if(transport){pause();return}
  if(!occupied())return say(handWords('Press Record or tap + Track to add music.'))
  if(!ctx())return say(handWords('Sound is unavailable. Tap the game and try again.'),true)
  ctx().resume()
  transport=chain(ctx(),false)
 }
 function seek(seconds){
  if(busy||rolling||!span())return
  const running=playing();pause()
  mark=clamp(seconds*state.speed,0,span()-.001)
  if(running)play()
 }
 function set(i,k,value){
  if(busy||rolling)return
  if(i<0){
   if(k==='speed'){
    const run=playing();pause();state.speed=clamp(value,.5,2)
    if(run)play()
   }else if(k==='saturation')state.saturation=clamp(value)
   else return
  }else{
   if(!['volume','pan','mute'].includes(k))return
   state.tracks[i][k]=k==='mute'?!!value:clamp(value,k==='pan'?-1:0,1)
  }
  transport?.adjust(k);saveSoon()
 }
 // Start a cut on the downbeat and leave air after it. Round up to
 // pairs of bars so longer phrases keep their tails. Never change the
 // speed or gain of a full cassette, or write into the sampler's PCM.
 function printSample(item,b,bpm){
  if(!b?.length)throw Error('I could not read that sound.')
  const pairs=Math.ceil(b.duration*bpm/480)
  if(!item.whole)item.bars=2*pairs
  const n=item.whole?b.length:Math.max(b.length,Math.round(b.sampleRate*480*pairs/bpm))
  const c=ctx().createBuffer(b.numberOfChannels,n,b.sampleRate)
  const gain=item.whole?1:.36*CedarSounds.gain(b)
  for(let i=0;i<b.numberOfChannels;i++){
   const src=b.getChannelData(i),dest=c.getChannelData(i)
   if(item.whole)dest.set(src)
   else for(let j=0;j<b.length;j++)dest[j]=src[j]*gain
  }
  return c
 }
 async function prepare(id,bpm){
  if(!id)return [empty(),null]
  const item=sources().find(a=>a.id===id)
  if(!item)throw Error('I could not find that tape.')
  let b
  if(id.startsWith('take-'))b=await Pressing.ensure(id)
  else if(id.startsWith('sampler:')){
   const key=id.slice(8)
   if(!await CedarSounds.warm(key))throw Error('That sound is missing.')
   b=printSample(item,CedarSounds.buffer(ctx(),key),bpm)
  }
  else{
   // Keep the entire sequence whenever it fits. Slow scores longer
   // than the reel transfer in complete eight-bar phrases.
   const limit=Math.floor(90*bpm/240)
   if(item.bars>limit){
    const bars=8*Math.floor(limit/8)
    item.name+=' · '+bars+'/'+item.bars+' bars'
    item.bars=bars
   }
   b=await ReelSources.render(id,s,ctx(),bpm,item.bars||limit)
  }
  if(!b?.length)throw Error('That reel is blank.')
  return [{...empty(),source:id,name:item.name,seconds:b.duration,kind:item.kind,bars:item.bars},b]
 }
 async function replace(changes,bpm){
  const old={tracks:state.tracks.slice(),stems:stems.slice(),bpm:state.bpm,speed:state.speed,saturation:state.saturation,dirty:state.dirty,stamp:state.stamp}
  pause();mark=0
  state.bpm=bpm;state.dirty=true;state.stamp=Date.now()
  for(const [i,t,b] of changes){state.tracks[i]=t;stems[i]=b}
  try{
   await store(changes.map(([i,t,b])=>[i,b]))
  }catch(e){
   stems=old.stems;delete old.stems
   Object.assign(state,old);throw e
  }
 }
 function tempoFor(i,id){
  // Keep the session clock when replacing one part of a mix.
  const used=state.tracks.some((t,j)=>j!==i&&t.source&&(t.bars||t.source.startsWith('take-')))
  const source=sources().find(q=>q.id===id)
  return used?state.bpm:clamp(source?.bpm||(source?.bars?CedarBeat.bpm():state.bpm),42,160)
 }
 // Hear a part at the speed it will run on the reel. Keep this temporary
 // monitor off the recorded bus and out of the saved four-track state.
 let audition
 function stopPreview(resume=true){
  const old=audition
  if(!old)return
  audition=null
  if(old.src){
   const now=ctx().currentTime
   old.src.onended=null
   old.gain.gain.setTargetAtTime(0,now,.004)
   old.src.stop(now+.024)
  }
  old.done()
  if(resume&&old.resume&&opened&&!document.hidden&&!playing())play()
 }
 async function preview(i,id,done){
  const resume=playing()||audition?.resume
  stopPreview(false)
  const job=audition={resume,done}
  pause()
  try{
   const c=ctx()
   await c.resume()
   if(audition!==job)return
   const [,buffer]=await prepare(id,tempoFor(i,id))
   if(audition!==job)return
   const src=c.createBufferSource(),gain=c.createGain()
   src.buffer=buffer;src.playbackRate.value=state.speed
   gain.gain.value=.78*s.music
   src.connect(gain);gain.connect(Sound.playbackBus)
   src.onended=()=>{if(audition===job)stopPreview()}
   src.start()
   Object.assign(job,{src,gain})
  }catch(e){
   if(audition!==job)return
   stopPreview()
   throw e
  }
 }
 async function place(i,id){
  if(busy||rolling)return
  const resume=playing()
  busy=true;say('Threading the reel…')
  state.tracks[i].loading=true
  let ok=false
  try{
   const bpm=tempoFor(i,id)
   const [t,b]=await prepare(id,bpm)
   const old=state.tracks[i]
   if(old.source&&b){t.pan=old.pan;t.volume=old.volume}
   await replace([[i,t,b]],bpm)
   say(id?t.name+' · Track '+(i+1):'Track cleared.')
   ok=true
  }catch(e){report(e)}
  finally{
   busy=false
   state.tracks[i].loading=false
   if(ok&&opened&&resume&&occupied())play()
  }
  return ok
 }
 // Mix straight to the cutting head without replacing a prior master or
 // touching transport position. The print button shares this exact path.
 async function mixdown(){
  const bpm=state.bpm*state.speed
  if(!state.tracks.some((t,i)=>stems[i]&&t.source&&!t.mute&&t.volume>.001))
   throw Error('Turn up a track on the four-track before cutting.')
  const frames=Math.round(rate*span()/state.speed)
  const off=new OfflineAudioContext(2,frames,rate)
  chain(off,true)
  const buffer=await off.startRendering()
  let peak=0
  for(let i=0;i<2;i++)for(const x of buffer.getChannelData(i))peak=Math.max(peak,Math.abs(x))
  if(!(peak>.0003))throw Error('No signal. Bring up a fader or try another tape.')
  return {buffer,bpm}
 }
 async function current(){
  const data=restored?state:Pressing.desk()
  if(!data||!data.tracks.some(t=>t.source&&!t.mute&&t.volume>.001))return null
  return {bpm:data.bpm*data.speed,dirty:!!data.dirty,stamp:data.stamp}
 }
 async function prepareMix(){
  await restore()
  if(rolling||busy)throw Error('Finish the transfer on the four-track first.')
  return mixdown()
 }
 async function print(){
  if(busy||rolling)return
  if(!state.tracks.some(t=>t.source&&!t.mute&&t.volume>.001))return say('Bring up a fader before printing.',true)
  busy=true;pause();mark=0
  say('Saving the mix…')
  try{
   const {buffer,bpm}=await mixdown()
   await Pressing.print(buffer,bpm,s.day)
   state.dirty=false;await store()
   api.save()
   say('Saved mix is ready at the lathe.')
   return true
  }catch(e){report(e);return false}
  finally{busy=false}
 }


 // A live punch-in taps only performances in this room. There is no
 // permission prompt or microphone. The other three tracks come back
 // over a different bus, so the new channel can still be mixed alone.
 async function record(i){
  if(busy||rolling)return
  if(!s.music||!s.volume||s.muted)return say('Turn up Music and Sound first.',true)
  if(Tape.status().recording)return say('Stop the cassette recorder before arming a track.',true)
  pause();mark=0
  const panel=document.createElement('div')
  panel.className='reel-input'
  const title=document.createElement('strong')
  title.textContent=(state.tracks[i].source?'Replace track ':'Record on track ')+(i+1)
  const hint=document.createElement('p')
  hint.textContent=state.tracks.some((t,j)=>j!==i&&t.source)?
   'Your first note starts the other tracks. Play over them, then press Stop.':
   'Your first note starts the tape. Press Stop to keep the take.'
  panel.append(title,hint)
  const ui=UI.host
  function button(k,label){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.input=k
   b.onclick=()=>{if(!busy){panel.remove();if(k)arm(i,k,label)}}
   panel.append(b)
  }
  button('guitar','Parlor guitar');button('patch','Modular keys')
  for(const k of ['sax','beat'])if(s.discover.instruments?.[k])button(k,{sax:'Tenor sax',beat:'808'}[k])
  button('','Cancel')
  ui.append(panel);panel.querySelector('button').focus()
 }
 const elapsed=r=>r.cursor/(2*r.rate)
 function refreshLamp(r){
  if(r!==rolling)return
  const n=Math.floor(elapsed(r))
  const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  r.lamp.textContent=r.cursor?'● '+clock(n)+' / '+clock(r.limit)+'  ■ Stop':'● Ready  × Cancel'
  r.lamp.title=(r.cursor?'Stop recording':'Cancel recording on')+' track '+(r.i+1)
 }
 async function arm(i,k,label){
  busy=true
  const c=ctx(),bus=Sound.musicBus
  const r={i,k,label,rate:c.sampleRate,bus,cursor:0}
  try{
   const backing=state.tracks.filter((t,j)=>j!==i&&t.source)
   if(backing.length){
    r.length=span()
    r.metered=backing.some(t=>t.bars)
   }
   // A short cassette, sample or loop is backing, not a time limit.
   // Keep at least the normal 16-bar pass, or a longer mix in full.
   const bar=240/(r.length?state.bpm*state.speed:CedarBeat.bpm())
   const cap=Math.min(90,Math.max(16*bar,(r.length||0)/state.speed))
   r.limit=Math.floor(cap)
   r.samples=new Float32Array(2*Math.floor(cap*r.rate))
   r.node=await Tape.tap(c,packet=>{
    if(rolling!==r||r.done)return
    if(!r.cursor){
     const onset=packet.findIndex(x=>Math.abs(x)>.002)
     if(onset<0)return
     packet=packet.subarray(Math.max(0,2*Math.floor(onset/2)-128))
     transport=chain(c,false,i)
    }
    const count=Math.min(packet.length,r.samples.length-r.cursor)
    r.samples.set(packet.subarray(0,count),r.cursor);r.cursor+=count
    if(r.cursor>=r.samples.length)endTake(true)
   })
   busy=false
   if(!opened){r.node.disconnect();return}
   CedarLoops.leave()
   Tape.silence()
   api.close()
   rolling=r
   r.pre=s.source;r.step=s.patch.step
   s.source=k==='patch'?'desk':'off'
   s.patch.step=false
   api.save()
   api.perform(k)
   const lamp=r.lamp=document.createElement('button')
   lamp.type='button';lamp.className='reel-stop'
   lamp.onclick=()=>endTake(true)
   UI.modal.append(lamp);refreshLamp(r)
   r.timer=setInterval(()=>refreshLamp(r),170)
   // Let the returning delay and any previously sounding instrument die
   // before opening the input. The recorder waits for the first onset.
   r.delay=setTimeout(()=>{
    if(r===rolling){bus.connect(r.node);r.node.connect(c.destination)}
   },110)
  }catch(e){
   busy=false
   if(rolling)endTake(false)
   report(e)
  }
 }
 async function endTake(keep,returnToDesk=true){
  const r=rolling
  if(!r)return
  rolling=null;r.done=true
  clearInterval(r.timer);clearTimeout(r.delay)
  r.lamp?.remove()
  Tape.detach(r)
  pause();mark=0
  if(UI.modal.open)api.close()
  CedarLoops.leave()
  s.source=r.pre;s.patch.step=r.step
  api.save()
  busy=true
  try{
   if(keep&&elapsed(r)>.18){
    const size=Math.floor(r.cursor/2)
    const take=ctx().createBuffer(2,size,r.rate)
    for(let ch=0;ch<2;ch++){
     const d=take.getChannelData(ch)
     for(let j=0;j<size;j++)d[j]=r.samples[2*j+ch]*Math.min(1,j/65,(size-j)/(r.rate*.015))
    }
    // A full pass was recorded against this tape speed. Restore the
    // original tape time before putting it on its own channel.
    let b=take
    if(state.speed!==1){
     const off=new OfflineAudioContext(2,Math.round(take.duration*state.speed*rate),rate)
     const v=off.createBufferSource()
     v.buffer=take;v.playbackRate.value=1/state.speed;v.connect(off.destination);v.start()
     b=await off.startRendering()
    }
    // Leave silence after an early punch-out. A rhythmic phrase repeats
    // on a bar that divides the backing, never at the instant Stop was hit.
    if(r.length){
     let period=r.length
     if(r.metered){
      const bar=240/state.bpm
      if(b.duration>period)period=Math.min(90,period*Math.ceil((b.duration-.001)/period))
      for(let bars=1;bars*bar<period;bars*=2){
       const n=bars*bar,cycles=r.length/n
       if(n>=b.duration&&Math.abs(cycles-Math.round(cycles))<.0001){
        period=n;break
       }
      }
     }
     const size=Math.round(period*b.sampleRate)
     if(size>b.length){
      const padded=ctx().createBuffer(2,size,b.sampleRate)
      for(let i=0;i<2;i++)padded.copyToChannel(b.getChannelData(i),i)
      b=padded
     }
    }
    const t={...empty(),name:r.label,kind:'take',seconds:b.duration,source:'live-'+r.k}
    const bars=b.duration*state.bpm/240
    if(r.metered&&Math.abs(bars-Math.round(bars))<.001)t.bars=Math.round(bars)
    await replace([[r.i,t,b]],r.length?state.bpm:CedarBeat.bpm())
    say('Track '+(r.i+1)+' · '+r.label+' recorded.')
   }else say('No new take. The previous track is safe.')
  }catch(e){report(e)}
  finally{
   busy=false
   if(returnToDesk&&s.room==='music'&&!UI.modal.open)api.show('Four-track',h=>open(h,s,api))
  }
 }
 function restore(){
  if(!restored){
   busy=true
   restored=Pressing.readDesk().then(data=>{
    if(data){
     Object.assign(state,data.state)
     stems=data.tracks
    }
    if(!Pressing.persistent)say('Storage unavailable. Music will last only until reload.',true)
   }).catch(report).finally(()=>{busy=false})
  }
  return restored
 }
 function open(host,game,tools){
  s=game;api=tools;opened=true
  Tape.silence()
  restore().then(()=>{
   if(!occupied()&&window.CedarBeat)state.bpm=CedarBeat.bpm()
  })
  api.save()
  const ui=OpenReel.open(host,s,api,{state,sources,status,print,set,play,record,seek,preview,stopPreview,
    rewind:()=>seek(0),load:place})
  return {key(e){
   const picker=host.querySelector('.reel-input')
   if(picker){
    if(e.key==='Escape'){picker.remove();return true}
    return false
   }
   return ui.key?.(e)
  },destroy(){
   opened=false;stopPreview(false);ui.destroy?.();pause()
   if(timer)store().catch(report)
  }}
 }
 function exit(){
  if(rolling)endTake(false,false)
  else pause()
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopPreview(false);if(rolling)endTake(true);else pause()}
 })
 window.addEventListener('pagehide',()=>{if(timer)store().catch(report)})
 // Mixer solo and the stopped desk sequencer only last for this punch.
 function saveState(game){
  return rolling?{...game,source:rolling.pre,patch:{...game.patch,step:rolling.step}}:game
 }
 return {open,time,exit,playing,mixed,saveState,current,prepareMix,get recording(){return !!rolling},closing(){if(rolling)endTake(true)}}
})()
