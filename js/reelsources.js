/* Sources for the four-track. Each transfer prints a piece of tape,
   independent of subsequent edits to the live instrument or score. */
window.ReelSources=(()=>{
 'use strict'
 const hz=32000
 const starter=()=>['field-rain','cedar-keys','cedar-guitar','cedar-drums']
 const labels={keys:'Keys loop',guitar:'Guitar loop',sax:'Tenor loop'}
 const pattern=s=>s.discover.beats?.patterns[s.discover.beats.bank]
 const tempo=s=>s.patch?.tempo||84
 function list(s){
  const d=s.discover,bpm=tempo(s),clips=[]
  const add=(group,id,name,detail,kind='music',extra={})=>clips.push({id,name,group,detail,kind,...extra})
  const take=(id,name,detail,bars=2)=>add('My music',id,name,detail,'music',{bpm,bars})
  for(const [key,name] of Object.entries(labels)){
   if(d.parts?.[key]?.events?.length)take('part-'+key,name,'Two bars · '+bpm+' BPM')
  }
  // Keep the sound of old two-bar takes on tape even though the pipes
  // are no longer a playable instrument or a layer. Preserve the source ID.
  if(d.parts?.flute?.events?.length)add('Archive','part-flute','Pipes loop','Saved take · '+bpm+' BPM','music',{bpm,bars:2})
  const p=pattern(s)
  if(d.instruments?.beat&&p?.steps.some((row,i)=>!p.mute[i]&&p.level[i]&&row.some(Boolean))){
   take('808','Cedar 808',p.name+' · '+p.swing+'% swing',1)
  }
  if(s.patch?.notes?.length)take('desk','Desk',s.patch.title||'Sequencer',s.patch.bars)
  if(d.hallTake?.score.length)add('Archive','camp','Camp piano','Rec hall · Latest take','music',{seconds:d.hallTake.length/100})
  if(d.previousTake?.score.length)add('Archive','camp-previous','Last take','Rec hall · Previous take','music',{seconds:d.previousTake.length/100})
  add('Archive','magnetic','Open reel','The original tape','music',{seconds:32})
  const bandNames=['Rain','Cedar keys','Guitar','Drums']
  const bandDetails=['On the lake','Tines & bass','Fingerpicked','Brushes & rim']
  starter().forEach((id,i)=>add('House band',id,bandNames[i],bandDetails[i],i?'music':'ambience',{bars:8,bpm:84}))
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
 // "Over the pass", eight bars in D. Thumb, offbeat high strings and
 // the high register of the piano take turns answering the same phrase.
 // Voicings run from the lowest string to the highest. Drop D tuning.
 const bars=[
  // bass, guitar, tines, melody [sixteenth, MIDI note, length, touch]
  [38,[38,45,50,54,61,64],[57,61,64,66],[[2,78,4,.72],[7,76,2,.53],[10,74,5,.68]]],
  [37,[0,49,52,57,59,64],[57,59,64,69],[[0,69,6,.62],[8,71,4,.6],[14,73,2,.48]]],
  [35,[0,47,54,57,62,66],[54,57,62,73],[[0,74,8,.79],[11,69,2,.52],[14,66,2,.44]]],
  [33,[0,45,52,54,61,64],[52,59,61,66],[[0,64,6,.54],[9,69,5,.64]]],
  [31,[43,0,50,54,59,69],[54,59,62,69],[[2,78,4,.68],[7,76,2,.49],[10,74,5,.67]]],
  [42,[42,45,50,57,62,64],[57,62,64,69],[[0,81,5,.73],[6,78,3,.58],[10,76,5,.55]]],
  [40,[40,47,50,55,59,66],[55,59,62,66],[[0,74,6,.69],[8,71,4,.54],[14,69,2,.48]]],
  [33,[0,45,52,55,62,64],[55,59,62,64],[[0,69,6,.56],[8,73,5,.59],[14,76,2,.48]]]
 ]
 function picked(c,out,time){
  const events=[]
  for(let i=0;i<bars.length;i++){
   const notes=bars[i][1]
   const style=i%2?[[0,0,.71],[2,3,.43],[4,4,.55],[6,2,.34],[9,5,.58],[9.16,4,.43],[12,3,.48],[14,2,.32]]:
    [[0,0,.68],[3,2,.42],[5.89,3,.52],[6.01,4,.56],[8,2,.45],[10,5,.58],[13,4,.45],[14,3,.33]]
   for(const [t,j,touch] of style){
    const string=j||(!notes[0]?1:0)
    const key=i===7&&string===4&&t>7?61:notes[string]
    events.push([i*16+t,key,touch,string])
   }
  }
  guitar(c,filter(c,pan(c,out,.095),5220),events,time)
 }
 // A soft electric piano. The short metal strike recedes into beating
 // pairs of nearly tuned tines. The lower pickup has a rounder response.
 function tines(c,out,time){
  const stage=filter(c,pan(c,out,-.09),3900),low=filter(c,out,635)
  function key(q,midi,len,v,bass=false){
   const at=time(q),hold=time(q+len)-at
   const pitch=440*2**((midi-69)/12)
   const body=level(c,bass?low:stage,1)
   body.gain.setTargetAtTime(0,at+hold,bass?.033:.095)
   const harmonics=bass?[[1,.94,1.72],[2,.45,.63],[3.012,.16,.31],[5,.11,.067]]:
    [[1,.74,2.4],[1.003,.29,1.3],[2.004,.16,.51],[3.013,.078,.31],[5.04,.16*v,.062]]
   for(const [ratio,power,tau] of harmonics){
    const osc=c.createOscillator(),filter=level(c,body,0)
    osc.frequency.value=pitch*ratio
    filter.gain.setValueAtTime(0,at)
    filter.gain.linearRampToValueAtTime(.17*v*power,at+(bass?.009:.006))
    filter.gain.setTargetAtTime(0,at+.012,tau)
    osc.connect(filter);osc.start(at);osc.stop(at+hold+(bass?.25:.72))
   }
  }
  bars.forEach(([bass,,chord,melody],i)=>{
   const q=i*16
   key(q,bass,6.55,.54,true)
   key(q+8,bass+12,2.75,.32,true)
   if(i%2)key(q+12,bass+7,2.92,.25,true)
   chord.forEach((n,j)=>key(q+j*.063,n,6.4,.22+j*.025))
   if(i%2)chord.slice(1).forEach((n,j)=>key(q+10+j*.05,i===7&&n===62?61:n,3.6,.18))
   for(const [pos,n,len,v] of melody)key(q+pos,n,len,v)
  })
 }
 function rhythm(c,out,time){
  const kit={level:[.63,.31,.13,.18,.085,.38,.28,.1],tune:[.35,.32,.32,.22,.25,.5,.35,.5],
   decay:[.41,.33,.38,.44,.27,.45,.56,.5]}
  const hit=CedarBeat.printKit(c,filter(c,out,9200),kit)
  for(let i=0;i<8;i++){
   const q=i*16
   const row=[[0,0,.93],[2,3,.39],[4,6,.82],[4.04,1,.34],[6,3,.59],[8,0,.72],
    [10,3,.37],[12,6,.73],[12.06,1,.54],[14,3,.53]]
   if(i%2)row.push([7,0,.35],[10.05,0,.4],[14.025,4,.66])
   if(i===3||i===7)row.push([11,1,.31],[14.1,5,.48],[15,1,.29])
   for(const [t,j,v] of row.sort((a,b)=>a[0]-b[0]))hit(j,v,time(q+t))
  }
 }
 // Match by energy with a little extra space for transient peaks. Fold
 // the release tails onto the next pass, including the guitar's last chord.
 function splice(ctx,raw,length,offset,target,rain){
  const out=ctx.createBuffer(2,length,hz)
  const lap=raw.length-length
  let energy=0
  for(let side=0;side<2;side++){
   const input=raw.getChannelData(side),row=out.getChannelData(side)
   let j=Math.round(offset*hz)%length
   for(let i=0;i<input.length;i++){
    // Rain has no release. Crossfade the two ends at constant power so
    // there is no gap at the bar line. The original reel is pre-looped.
    const edge=!lap?1:rain?Math.sin(Math.PI*.5*Math.min(1,i/lap,(input.length-i)/lap)):
     Math.min(1,i/48,(input.length-i)/(hz*.072))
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
  const source=list(s).find(a=>a.id===id)
  if(!source)throw Error('Take unavailable')
  const bars=Math.min(source.bars||0,maxBars)
  const duration=source.seconds||bars*240/bpm
  const length=Math.round(duration*hz),part=id.startsWith('part-')?s.discover.parts?.[id.slice(5)]:null
  const skew=s.discover.instruments?.beat?pattern(s)?.swing/100||.5:.5
  const time=clock(bpm,skew),origin=time(part?.offset||0)
  const local=q=>time((part?.offset||0)+q)-origin
  const rainBed=id==='field-rain'
  const tail=rainBed ? .32 : id==='magnetic' ? 0 : Math.min(3.5,duration)
  const Context=window.OfflineAudioContext||window.webkitOfflineAudioContext
  const c=new Context(2,length+Math.round(tail*hz),hz)
  const out=room(c,tail&&!rainBed ? .42 : 0,60/bpm)
  const bandTime=clock(bpm,.538)
  let target=.065
  if(rainBed){
   const rain=await Sound.reelBed(true)
   const src=c.createBufferSource()
   src.buffer=rain;src.loop=true
   src.connect(filter(c,filter(c,out,4400),98,'highpass'));src.start()
   target=.015
  }else if(id==='magnetic'){
   play(c,out,await Sound.reelBed(),0,1)
   target=.082
  }else if(id==='cedar-keys'){
   tines(c,out,bandTime)
   target=.074
  }else if(id==='cedar-guitar'){
   picked(c,out,bandTime)
   target=.057
  }else if(id==='cedar-drums'){
   rhythm(c,out,bandTime)
   target=.046
  }else if(id.startsWith('bird-')){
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
  return splice(ctx,await c.startRendering(),length,origin,target,rainBed)
 }
 // Two additional house sessions share the instruments in the valley.
 // Their melodies and arrangements are independent of the player's rack.
 const house=[
  {id:'pass',name:'Over the Pass',detail:'Lake rain, tines & guitar',bpm:84},
  {id:'needles',name:'Pine Needles',detail:'Parlor guitar & pipes',bpm:68},
  {id:'crossing',name:'Last Crossing',detail:'Upright trio & tenor',bpm:106}
 ]
 function solo(c,out,kind,time,line){
  const events=[]
  for(const [q,n,len,f] of line){
   events.push([q,n,f,0,1],[q+len*.63,n,f*.81,-.06,0],[q+len,0])
  }
  wind(c,out,events,time,kind)
 }
 // DADGAD thumb pattern. The pipes pick up the open D on the second
 // pass through the four chords. Let the last A sit across the join.
 function needles(c,out,time){
  const chords=[
   [38,45,50,54,57,64],[35,42,50,54,57,62],[43,50,52,55,59,62],[33,45,52,55,59,64],
   [42,45,50,54,57,62],[43,50,54,55,59,62],[40,47,50,55,59,64],[33,45,52,55,62,64]
  ]
  const hand=[]
  chords.forEach((chord,j)=>{
   const fingers=j%2?[0,3,2,4,1,5,3,4]:[0,2,4,3,1,4,5,2]
   fingers.forEach((i,k)=>{
    const q=j*16+k*2+(k%2?.066:0)
    if(j===3&&k===7||j===7&&k>4)return
    hand.push([q,chord[i],i<2?.84:i===5?.62:.49,i])
    if(k===0&&j!==0)hand.push([q+.07,chord[5],.52,5])
   })
  })
  guitar(c,filter(c,pan(c,out,-.16),4470),hand,time)
  solo(c,level(c,pan(c,out,.17),.42),'flute',time,[
   [26,69,3.5,.47],[30,71,1.65,.52],[32,74,7,.63],[40,71,3.6,.48],[44,69,6,.43],
   [56,64,5.7,.37],[64,66,4.7,.58],[69,69,2.62,.49],[72,74,9.3,.64],[82,76,3.7,.62],
   [86,74,5,.51],[92,71,3.6,.38],[96,67,6,.4],[104,71,3.4,.53],[108,69,12,.45]
  ])
 }
 // Cm9 → F13 → Bbmaj7. A small rec-hall trio leaves gaps in the
 // accompaniment for the tenor. The rim plays just behind the beat.
 function crossing(c,out,time){
  const changes=[
   [36,43,[51,58,62]],[41,36,[51,57,62]],[34,41,[50,57,60]],[31,38,[47,53,56]],
   [36,43,[51,58,62]],[41,36,[51,57,62]],[38,41,[53,57,60]],[31,38,[53,59,63]]
  ]
  const bass=filter(c,out,365),keys=filter(c,pan(c,out,-.22),3120)
  const kit={level:[.57,.19,.13,.17,.081,.3,.24,.12],tune:[.39,.22,.47,.13,.14,.5,.4,.46],
   decay:[.41,.4,.24,.31,.42,.48,.38,.47]}
  const hit=CedarBeat.printKit(c,filter(c,out,7640),kit)
  function piano(to,q,n,v,len){
   CampPiano.strike(n,v,time(q),c,to)(time(q+len)-time(q),.074)
  }
  changes.forEach(([root,fifth,chord],j)=>{
   const q=j*16
   piano(bass,q,root,.93,6.6)
   piano(bass,q+8,fifth,.82,3.2)
   piano(bass,q+12,changes[(j+1)%8][0]+(j===1||j===5?-1:1),.57,2.3)
   for(const k of j%2?[.12,6,11]:[2,7.8,14]){
    chord.forEach((n,i)=>piano(keys,q+k+i*.068,n,.39+i*.024,k<5?3.7:1.67))
   }
   for(const k of [0,2,4,6,8,10,12,14]){
    if(k===0||k===8)hit(0,k?.69:.88,time(q+k))
    if(k===4||k===12)hit(6,.72,time(q+k+.13))
    hit(3,k%4?.35:.53,time(q+k))
   }
  })
  solo(c,level(c,pan(c,out,.16),.51),'sax',time,[
   [5,67,2.8,.56],[8,70,3.44,.74],[12,72,1.7,.55],[14,74,7.33,.72],
   [22,72,1.6,.62],[24,69,5.3,.57],[30,65,1.76,.5],[32,62,8.6,.56],[42,60,4.77,.49],
   [53,59,3.56,.47],[57,62,4.76,.59],[62,63,1.55,.7],
   [64,67,5.8,.65],[70,70,1.56,.57],[72,72,3.71,.59],[76,75,2.51,.63],
   [80,74,4.2,.7],[85,72,3.35,.59],[90,69,5.35,.54],[96,65,6.2,.57],
   [103,62,2.5,.44],[106,60,4.3,.52],[114,59,8.24,.5]
  ])
 }
 async function houseMix(id,bpm){
  const n=Math.round(8*240/bpm*hz)
  const c=new OfflineAudioContext(2,n+3*hz,hz),out=room(c,.37,60/bpm)
  const time=clock(bpm,id==='needles'?.529:id==='crossing'?.593:.538)
  if(id==='needles')needles(c,out,time)
  else if(id==='crossing')crossing(c,out,time)
  else{
   const rain=await Sound.reelBed(true)
   const src=c.createBufferSource()
   src.buffer=rain;src.loop=true
   const bed=level(c,filter(c,out,3540),.22)
   bed.gain.setValueAtTime(.22,0)
   bed.gain.setTargetAtTime(0,n/hz-.6,.116)
   src.connect(bed);src.start()
   picked(c,level(c,out,.94),time)
   tines(c,level(c,out,.87),time)
   rhythm(c,level(c,out,.78),time)
  }
  return splice(c,await c.startRendering(),n,0,.096)
 }
 // Direct sources for the lathe. Offer performances without requiring an
 // assignment to one of the four tape channels. Stock desk presets come
 // after the band so a new player hears a complete song on first visit.
 function sides(s){
  const played=[],stock=[],calls=[],tapes=[],archive=[]
  for(const t of list(s)){
   const {id}=t
   if(t.group==='House band')continue
   if((id==='desk'||id==='part-keys')&&!CedarLoops.connected(s.patch))continue
   const item={...t,bpm:t.bpm||84,group:'My music'}
   if(id.startsWith('bird-')){
    item.group='Bird calls';calls.push(item)
   }else if(id==='magnetic'){
    item.group='Open reels';archive.push(item)
   }else if(id==='desk'&&s.patch.song!==-1||id==='808'){
    stock.push(item)
   }else played.push(item)
  }
  for(let i=0;i<3;i++){
   const t=Tape.reel(i)
   if(t)tapes.push({id:'cassette'+i,group:'Field tapes',name:t.name,
    detail:'Tape '+(i+1)+' · '+(t.field?'Field':'Mix')+' · '+Math.ceil(t.duration)+' sec',bpm:84})
  }
  for(const copy of Tape.caseSources('Field tapes'))if(copy.kind!=='sample')tapes.push(copy)
  const band=house.map(q=>({...q,group:'House band',detail:q.detail+' · '+q.bpm+' BPM'}))
  return [...played,...tapes,...band,...stock,...calls,...archive]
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
  const top=lead&&await phrase(score,lead)
  if(!ids.length)return {bpm,buffer:top}
  const period=ids.includes('desk')?score.patch.bars:1
  const cycle=period%2&&ids.some(id=>id.startsWith('part-'))?period*2:period
  const bars=cycle*Math.ceil(Math.max(8,(top?.duration||0)*bpm/240)/cycle)
  const frames=Math.round(bars*240*hz/bpm)
  const result=ctx.createBuffer(2,frames,hz)
  for(const id of ids){
   const stem=await render(id,score,ctx,bpm,bars)
   const period=id==='desk'?score.patch.bars:id==='808'?1:2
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
  return {bpm,buffer:balance(result,.092)}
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
 const sessionTapes=new Map()
 async function side(id,s){
  const ctx=Sound.ctx
  if(!ctx)throw Error('Tap the game to start sound.')
  if(id==='jam')return performance(CedarLoops.sources(),s)
  const item=sides(s).find(x=>x.id===id)
  if(!item)throw Error('That tape is missing. Select another.')
  const {bpm}=item
  if(item.group==='House band'){
   if(!sessionTapes.has(id))sessionTapes.set(id,houseMix(id,bpm).catch(error=>{
    sessionTapes.delete(id);throw error
   }))
   return {buffer:await sessionTapes.get(id),bpm}
  }
  if(id.startsWith('cassette')||id.startsWith('cut-')){
   const tape=id.startsWith('cut-')?await CedarSampler.read(id):Tape.reel(+id.at(-1))
   const buffer=await ctx.decodeAudioData(tape.wave.slice(0))
   return {buffer:balance(buffer,tape.field?.052:.088),bpm}
  }
  if(id.startsWith('part-')||id==='desk'||id==='808')return performance([id],s)
  return {buffer:await render(id,s,ctx,bpm),bpm}
 }
 return {list,render,starter,sides,side,performance,ensemble,balance}
})()
