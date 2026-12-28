/* Sources for the four-track. Each transfer prints a piece of tape,
   independent of subsequent edits to the live instrument or score. */
window.ReelSources=(()=>{
 'use strict'
 const hz=32000
 const labels={keys:'Keys loop',guitar:'Guitar loop',sax:'Tenor loop'}
 const pattern=s=>s.discover.beats?.patterns[s.discover.beats.bank]
 const tempo=s=>s.patch?.tempo||84
 // Before the length selector every saved part occupied two bars.
 const loopBars=part=>[4,8].includes(part?.bars)?part.bars:2
 // The desk starts with a score even in a brand new game. Keep it at
 // the keyboard until it is played or edited. Tempo follows every
 // instrument, so changing the shared clock alone doesn't make a take.
 function idleStarter(patch){
  if(patch?.song!==0||patch.step)return false
  const initial=RackPatches.factory(0)
  return patch.bars===initial.bars&&['notes','links','params'].every(key=>
   JSON.stringify(patch[key])===JSON.stringify(initial[key]))
 }
 function list(s){
  const rows=sources(s)
  return idleStarter(s.patch)?rows.filter(t=>t.id!=='desk'):rows
 }
 function sources(s){
  const d=s.discover,bpm=tempo(s),clips=[]
  const add=(group,id,name,detail,kind='music',extra={})=>clips.push({id,name,group,detail,kind,...extra})
  const take=(id,name,detail,bars=2)=>add(id.startsWith('part-')?'My loops':'Patterns',id,name,detail,'music',{bpm,bars})
  for(const [key,name] of Object.entries(labels)){
   const part=d.parts?.[key],bars=loopBars(part)
   if(part?.events?.length)take('part-'+key,name,bars+' bars · '+bpm+' BPM',bars)
  }
  // Keep the sound of old two-bar takes on tape even though the pipes
  // are no longer a playable instrument or a layer. Preserve the source ID.
  if(d.parts?.flute?.events?.length)add('My takes','part-flute','Pipes loop','Saved take · '+bpm+' BPM','music',{bpm,bars:2})
  const p=pattern(s)
  if(d.instruments?.beat&&p?.steps.some((row,i)=>!p.mute[i]&&p.level[i]&&row.some(Boolean))){
   take('808','808 · '+p.name,'1 bar · '+bpm+' BPM · '+p.swing+'% swing',1)
  }
  if(s.patch?.notes?.length)take('desk','Keys · '+(s.patch.title||'Sequence'),s.patch.bars+(s.patch.bars===1?' bar':' bars')+' · '+bpm+' BPM',s.patch.bars)
  if(d.hallTake?.score.length)add('My takes','camp','Rec hall piano','Latest take','music',{seconds:d.hallTake.length/100})
  if(d.previousTake?.score.length)add('My takes','camp-previous','Rec hall piano','Previous take','music',{seconds:d.previousTake.length/100})
  for(const b of window.CedarBirds?.birds||[]){
   const seen=s.birding?.sightings?.[b.id]
   if(!seen)continue
   const shot=seen.favorite||seen.best
   add('Birds','bird-'+b.id,b.name,House.names[shot?.room]||'Field guide · Call and reply','bird',{bars:8})
  }
  return clips
 }

 // The same swung sixteenths the desk, the players and the 808 share.
 function clock(bpm,swing){
  const pair=30/bpm
  return q=>{
   const j=Math.floor(q),f=q-j
   return pair*(Math.floor(j/2)+(j%2?swing+f*(1-swing):f*swing))
  }
 }
 function level(c,to,v){
  const node=c.createGain()
  node.gain.value=v
  node.connect(to)
  return node
 }
 function filter(c,to,hz,type='lowpass'){
  const f=c.createBiquadFilter()
  f.type=type
  f.frequency.value=hz
  f.Q.value=-3
  f.connect(to)
  return f
 }
 function pan(c,to,p){
  const stage=c.createStereoPanner()
  stage.pan.value=p
  stage.connect(to)
  return stage
 }
 function room(c,send,beat){
  const direct=level(c,c.destination,1)
  if(!send)return direct
  for(const [delay,side,weight] of [[.081,.65,.45],[.131,-.53,.31],[beat*.75,-.46,.18],[beat,.42,.1]]){
   const tap=c.createDelay(2)
   tap.delayTime.value=delay
   direct.connect(tap)
   tap.connect(filter(c,level(c,pan(c,c.destination,side),send*weight),2650))
  }
  return direct
 }
 function play(c,bus,buffer,at,amount,pitch=1){
  const src=c.createBufferSource()
  src.buffer=buffer
  src.playbackRate.value=pitch
  const g=level(c,bus,amount)
  src.connect(g)
  src.start(at)
  return g.gain
 }
 function guitar(c,out,events,time){
  const held=[]
  for(const [q,midi,v,i,color] of events){
   const at=time(q),pitch=Math.max(40,Math.min(69,midi))
   if(!midi){
    for(const string of held)string?.setTargetAtTime(0,at,.009)
    continue
   }
   const neck=pan(c,out,Math.max(-.31,Math.min(.31,(midi-61)*.013)))
   held[i]?.setTargetAtTime(0,at,.009)
   held[i]=play(c,neck,Sound.guitarTone(pitch,color),at,v*.283,2**((midi-pitch)/12))
  }
 }
 function wind(c,out,events,time,kind){
  const live=CedarBreath.create(c,out,kind)
  for(const [q,midi,f,bend,attack] of events){
   const at=time(q)
   if(!midi){live.off(at);continue}
   live.express(f,bend,at)
   if(attack)live.note(midi,.76,attack===2,at)
  }
 }
 function modular(c,out,patch,events,time){
  const rack=createRackAudio(c,out)
  rack.sync({...patch,step:false,notes:[]},true)
  for(const [q,midi,duration,v] of events){
   rack.loopNote(midi,v,time(q),Math.max(.025,time(q+duration)-time(q)))
  }
 }
 function drums(c,out,kit,time){
  const hit=CedarBeat.printKit(c,out,kit,time(16))
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){
   if(kit.mute[i]||!kit.steps[i][j]||i===4&&!kit.samples?.[3]&&!kit.samples?.[4]&&kit.steps[3][j]&&!kit.mute[3])continue
   hit(i,kit.steps[i][j]===2?1:.69,time(j))
  }
 }
 function bird(c,out,id,duration){
  // Leave space around the call. A quieter reply comes from the other bank.
  const left=pan(c,out,-.43),right=pan(c,out,.51)
  Sound.fieldCall(id,(buffer,g,q=1,t=0)=>{
   play(c,left,buffer,duration*.03125+t,g,q)
   play(c,right,buffer,duration*.609375+t,g*.59,q*.973)
  })
 }
 // Match by energy with a little extra space for transient peaks. Fold
 // the release tails onto the next pass, including the guitar's last chord.
 function splice(ctx,raw,length,offset,target){
  const out=ctx.createBuffer(2,length,hz)
  const lap=raw.length-length
  let energy=0
  for(let side=0;side<2;side++){
   const input=raw.getChannelData(side),row=out.getChannelData(side)
   let j=Math.round(offset*hz)%length
   for(let i=0;i<input.length;i++){
    const edge=lap?Math.min(1,i/48,(input.length-i)/(hz*.072)):1
    row[j]+=input[i]*edge
    if(++j===length)j=0
   }
   for(let j=0;j<length;j++)energy+=row[j]*row[j]
  }
  const rms=Math.sqrt(energy/(2*length))
  if(!(rms>1e-6))throw Error('Silent take. Check the patch and channel mutes.')
  const boost=Math.min(16,target/rms)
  for(let side=0;side<2;side++){
   const row=out.getChannelData(side)
   for(let i=0;i<length;i++){
    const v=row[i]*boost
    row[i]=Math.abs(v)<.34?v:Math.sign(v)*(.34+.21*Math.tanh((Math.abs(v)-.34)/.21))
   }
  }
  return out
 }
 const sampleId=patch=>window.RackPatches?.playsSample?.(patch)&&patch.params.clip
 function withSounds(ids,play){
  return ids.some(Boolean)&&window.CedarSounds?CedarSounds.schedule(ids,play):play()
 }
 async function render(id,s,ctx,bpm=tempo(s),maxBars=16){
  const kit=pattern(s)
  const ids=id==='808'&&kit?kit.steps.map((row,i)=>!kit.mute[i]&&kit.level[i]&&row.some(Boolean)&&kit.samples?.[i]):
   id==='desk'||id==='part-keys'?[sampleId(s.patch)]:[]
  return withSounds(ids,()=>transfer(id,s,ctx,bpm,maxBars))
 }
 async function transfer(id,s,ctx,bpm,maxBars){
  // A jam can include the desk even if it has stopped since capture.
  const source=sources(s).find(a=>a.id===id)
  if(!source)throw Error('Take unavailable')
  const bars=Math.min(source.bars||0,maxBars)
  const duration=source.seconds||bars*240/bpm
  const length=Math.round(duration*hz),part=id.startsWith('part-')?s.discover.parts?.[id.slice(5)]:null
  const skew=s.discover.instruments?.beat?pattern(s)?.swing/100||.5:.5
  const time=clock(bpm,skew),origin=time(part?.offset||0)
  const local=q=>time((part?.offset||0)+q)-origin
  const tail=Math.min(3.5,duration)
  const Context=window.OfflineAudioContext||window.webkitOfflineAudioContext
  const c=new Context(2,length+Math.round(tail*hz),hz)
  const out=room(c,.42,60/bpm)
  let target=.065
  if(id.startsWith('bird-')){
   bird(c,out,id.slice(5),duration)
   target=.01*Math.sqrt(22.857/duration)
  }else if(id==='camp'||id==='camp-previous'){
   const take=id==='camp'?s.discover.hallTake:s.discover.previousTake
   for(const [at,n,len,v] of take.score)CampPiano.strike(n,v*.01,at*.01,c,out)(len*.01)
  }else if(id==='808'){
   drums(c,out,pattern(s),time)
  }else if(id==='desk'){
   modular(c,out,s.patch,s.patch.notes.filter(([q])=>q<bars*16),time)
  }else if(id==='part-keys'){
   modular(c,out,s.patch,part.events.map(([q,midi,v,d])=>[q,midi,d,v]),local)
  }else if(id==='part-guitar'){
   guitar(c,out,part.events,local)
  }else if(id==='part-flute'||id==='part-sax'){
   wind(c,out,part.events,local,id.slice(5))
   target=.055
  }
  return splice(ctx,await c.startRendering(),length,origin,target)
 }
 // Only compare a rendered part with a kept take when we know exactly
 // what played. A different tempo, patch or take is another choice.
 function performanceVersion(ids,s){
  const kit=pattern(s),p=s.patch
  const parts=ids.filter(id=>id.startsWith('part-')).map(id=>s.discover.parts?.[id.slice(5)]?.recordedAt)
  if(parts.some(time=>!time))return
  const desk=ids.includes('desk'),keys=desk||ids.includes('part-keys'),drums=ids.includes('808')
  // A live sample slot can change without a patch or kit edit.
  if(keys&&sampleId(p)||drums&&kit?.samples?.some(Boolean))return
  return JSON.stringify([ids,parts,tempo(s),s.discover.instruments?.beat&&kit?.swing,
   drums&&kit,keys&&[p.params,p.links],desk&&[p.notes,p.bars]])
 }
 function sides(s){
  const played=[],patterns=[],calls=[],tapes=[]
  for(const t of list(s)){
   const {id}=t
   if((id==='desk'||id==='part-keys')&&!CedarLoops.connected(s.patch))continue
   const item={...t,bpm:t.bpm||84}
   if(id.startsWith('part-')||id==='desk'||id==='808'){
    item.version=performanceVersion([id],s)
    if(id.startsWith('part-'))item.stamp=s.discover.parts?.[id.slice(5)]?.recordedAt
   }
   if(id.startsWith('bird-')){
    item.group='Bird calls';calls.push(item)
   }else if(t.group==='Patterns')patterns.push(item)
   else played.push(item)
  }
  // Use the same original or filed copy as the mixer. Short cuts are
  // instruments for sampling, not additional copies of the cassette.
  for(const row of window.CedarSounds?.list()||[]){
   if(!row.whole)continue
   const id=row.id.startsWith('tape')?'cassette'+row.slot:row.id
   const label=row.id.startsWith('tape')?'Tape '+(row.slot+1):'Case'
   const version=row.origin?'tape-'+row.slot+'-'+row.origin:undefined
   tapes.push({id,group:'Field tapes',name:row.name,bpm:84,version,stamp:row.stamp,
    detail:label+' · '+(row.field?'Field':'Mix')+' · '+CedarSampler.seconds(row.seconds)})
  }
  return [...played,...tapes,...patterns,...calls]
 }
 const short={desk:'Desk','808':'808','part-guitar':'Guitar','part-keys':'Keys','part-sax':'Tenor','part-flute':'Pipes'}
 function ensemble(parts){
  return parts.length>2?parts.length+' instruments':parts.map(id=>short[id]).join(' + ')
 }
 // A free phrase is reconstructed from the gestures on this instrument.
 // Do not sample the room bus. A spinning record, FM and the microphone
 // cannot leak into the take. Keys can overlap and bends follow the hand.
 function phrase(score,lead){
  const kit=pattern(score)
  const ids=lead.notes.map(({data})=>lead.kind==='beat'?(data[2]?data[2].sample:kit?.samples?.[data[0]]):
   lead.kind==='keys'&&data[1]&&sampleId(data[3]||score.patch))
  return withSounds(ids,()=>printPhrase(score,lead))
 }
 async function printPhrase(score,{kind,notes,held}){
  const start=notes[0].t
  const time=q=>q
  const end=notes.at(-1).t-start
  let seconds=Math.max(end+.14,held)+(kind==='guitar'?2.35:kind==='beat'?.95:.74)
  if(kind==='beat')for(const {t,data:[row,,pad]} of notes){
   const voice=pad||CedarBeat.voice?.(row,pattern(score))
   if(!voice?.sample)continue
   const pcm=CedarSounds.buffer(Sound.ctx,voice.sample)
   if(pcm)seconds=Math.max(seconds,t-start+CedarBeat.sampleDuration(pcm,voice.tune,voice.decay)+.085)
  }
  const n=Math.round(seconds*hz)
  const c=new OfflineAudioContext(2,n,hz),out=room(c,.34,60/score.patch.tempo)
  const events=notes.map(({t,data})=>[t-start,...data])
  if(kind==='keys'){
   const keys=new Map(),groups=new Map()
   for(const [q,midi,v,id,voice] of events){
    if(v){
     const e=[q,midi,Math.max(.08,held-q),v]
     const patch=voice||score.patch
     if(!groups.has(patch))groups.set(patch,[])
     groups.get(patch).push(e);keys.set(id,e)
    }else if(keys.has(id)){
     const e=keys.get(id)
     e[2]=Math.max(.05,q-e[0]);keys.delete(id)
    }
   }
   for(const [patch,presses] of groups)modular(c,out,patch,presses,time)
  }else if(kind==='beat'){
   const hit=CedarBeat.printKit(c,out,pattern(score))
   for(const [q,row,v,pad] of events)hit(row,v,q,pad)
  }else if(kind==='guitar')guitar(c,out,events,time)
  else wind(c,out,[...events,[held,0]],time,kind)
  const b=await c.startRendering()
  for(let ch=0;ch<2;ch++){
   const a=b.getChannelData(ch)
   for(let j=0;j<.085*hz;j++)a[n-1-j]*=j/(.085*hz)
  }
  return balance(b,.078)
 }
 // Keep the clock and voices independent of the still-playing session.
 // Each stem starts at step zero, including a strum recorded mid-phrase.
 // Repeat whole bars, never an integer number of seconds.
 async function performance(ids,s,lead=null){
  if(!ids.length&&!lead)throw Error('Start a part before keeping the take.')
  const bpm=CedarBeat.bpm(),ctx=Sound.ctx
  const {patch,discover:{parts,beats,instruments}}=s
  const score=structuredClone({patch,discover:{parts,beats,instruments}})
  const version=lead?undefined:performanceVersion(ids,score)
  const top=lead&&await phrase(score,lead)
  if(!ids.length)return {bpm,buffer:top}
  const periods=ids.map(id=>id==='desk'?score.patch.bars:id==='808'?1:loopBars(score.discover.parts?.[id.slice(5)]))
  // Keep the lead, every recorded bar and the original downbeat. The
  // live periods divide eight. Older desk scores may have odd lengths,
  // so find the first shared repeat without allocating hundreds of bars.
  const minimum=Math.ceil(Math.max(8,...periods,(top?.duration||0)*bpm/240))
  let bars=minimum
  while(bars<=64&&periods.some(n=>bars%n))bars++
  if(bars>64)bars=Math.ceil(minimum/8)*8
  const frames=Math.round(bars*240*hz/bpm)
  const result=ctx.createBuffer(2,frames,hz)
  for(const [i,id] of ids.entries()){
   const stem=await render(id,score,ctx,bpm,bars)
   const period=periods[i]
   for(let side=0;side<2;side++){
    const out=result.getChannelData(side),src=stem.getChannelData(side)
    for(let bar=0;bar<bars;bar+=period){
     const start=Math.round(bar*240*hz/bpm)
     const end=Math.min(frames,start+stem.length)
     for(let j=start;j<end;j++)out[j]+=src[j-start]
    }
   }
  }
  if(top){
   // A free melody keeps its position against the existing players. Only
   // the lead wraps at the join. Backing parts always start on beat one.
   const time=clock(bpm,instruments?.beat?pattern(score)?.swing/100||.5:.5)
   const first=Math.round(time(lead.notes[0].step%(16*bars))*hz)
   for(let side=0;side<2;side++){
    const out=result.getChannelData(side),src=top.getChannelData(side)
    for(let i=0;i<src.length;i++)out[(first+i)%frames]+=src[i]
   }
  }
  return {bpm,buffer:balance(result,.092),version}
 }
 // One gain for both channels, gentle peak protection for short attacks.
 // A quiet field tape or the rest between bird calls stays quiet.
 function balance(b,target){
  let e=0,peak=0
  const channels=Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i))
  for(const ch of channels)for(const x of ch){e+=x*x;peak=Math.max(peak,Math.abs(x))}
  if(!(peak>.0001))throw Error('That tape is silent. Try another.')
  const gain=Math.min(9,target/Math.sqrt(e/(b.length*channels.length)),1.45/peak)
  for(const ch of channels)for(let j=0;j<ch.length;j++){
   const y=ch[j]*gain
   ch[j]=Math.abs(y)<.7?y:Math.sign(y)*(.7+.26*Math.tanh((Math.abs(y)-.7)/.26))
  }
  return b
 }
 async function side(id,s){
  const ctx=Sound.ctx
  if(!ctx)throw Error(handWords('Tap the game to start sound.'))
  if(id==='jam')return performance(CedarLoops.sources(),s)
  const item=sides(s).find(x=>x.id===id)
  if(!item)throw Error('That tape is missing. Select another.')
  const {bpm}=item
  if(id.startsWith('cassette')||id.startsWith('cut-')){
   const tape=id.startsWith('cut-')?await CedarSampler.read(id):Tape.reel(+id.at(-1))
   const buffer=await ctx.decodeAudioData(tape.wave.slice(0))
   return {buffer:balance(buffer,tape.field?.052:.088),bpm}
  }
  if(id.startsWith('part-')||id==='desk'||id==='808')return performance([id],s)
  return {buffer:await render(id,s,ctx,bpm),bpm}
 }
 return {list,render,sides,side,performance,ensemble,balance,idleStarter,performanceVersion}
})()
