/* Cedar FM • small boxes brought back to the studio. The journal, the
   physical case and the inserts in the patch book all read the same finds. */
window.Expansion=(()=>{
 'use strict'
 const {floor,round,min,max}=Math
 const cases={
  field:{
   room:'trail',x:657,y:279,stand:[648,357],title:'Field sampler',tune:'Under the cedars',
   case:'#2c5752',face:'#336158',edge:'#ecc581',lamp:'#96ecc5',
   note:'A sampler from the trail bench. I can play the call of each bird I photograph and cut pieces from my tapes.',
   sheet:handWords('Tap the display for a kept sample, tape or bird call. Use ‹ › to step through them. To Keys patches a silent sampler to the keyboard. Start and Length trim the sound. Tap Fwd to reverse it.'),
   wire:'Gate → Gate   ·   Pitch → V/Oct   ·   Out → Mix 2',
   hints:handWords('Load this page to play the whistle. Tap the display for other sounds.')
  },
  spring:{
   room:'lodge',x:371,y:526,stand:[360,458],title:'Spring reverb',tune:'Empty hall',
   case:'#624638',face:'#deac70',edge:'#ffe39b',lamp:'#ef7a3e',
   note:'Two coils from the old projector sound system. Chords ring out long after I lift my hands.',
   sheet:'Dwell stretches the tail. Damp softens the high end. Mix blends the springs with the original sound. Put the echo before the springs to hear the repeats bloom.',
   wire:'VCA Out → In   ·   Spring Out → Output',
   hints:'Send the VCA through the springs on its way to Output.'
  },
  divider:{
   room:'shed',x:573,y:272,stand:[566,401],title:'Frequency divider',tune:'Passing siding',
   case:'#7b3425',face:'#943924',edge:'#efa86b',lamp:'#ff9f44',
   note:'A frequency divider from the signal works. I can drop the bass an octave and slow the pulse at the same time.',
   sheet:'Feed in either oscillator. At ÷2 you hear an octave below. Blend adds the lower voice. For slower triggers, patch Keys Gate to Clock and Pulse to the envelope.',
   wire:'VCO A → VCO   ·   Sub → Mix 1',
   hints:'Feed either VCO into the divider. Its pulse can also slow the gates.'
  },
  radio:{
   room:'summit',x:164,y:132,stand:[157,315],title:'Radio receiver',tune:'Between stations',
   case:'#354452',face:'#424350',edge:'#8baf9c',lamp:'#ff9863',
   note:'A spare tuner at the observatory. I can cut the broadcast into a rhythm with the keys.',
   sheet:'Tune 91.7 for rain, 94.7 for the tower or 98.3 for Relay. Hold a key to open the VCA. For uninterrupted radio, patch Out straight to Output. CV moves the tone filter.',
   wire:'Out → Mix 2   ·   LFO → CV',
   hints:'Tune 94.7 and plug the receiver straight into Output for the live program.'
  }
 }
 const byLocation=Object.fromEntries(Object.entries(cases).map(([id,box])=>[box.room,id]))
 const installed=d=>Object.keys(d?.modules||{}).filter(id=>cases[id]&&d.modules[id])
 const charts=s=>window.Summit?.transcribe(s)||[]
 // A different orchestration for each shape. The notes and timing
 // still come directly from the chart, including rests and edits.
 const colors={
  cass:{line:'The Queen’s high bell answers a soft triangle an octave above.',voice:{tuneB:12,fine:4,attack:.007,decay:.48}},
  dipper:{line:'A quiet lower octave follows the bowl and the long reach to Polaris.',voice:{waveA:'triangle',waveB:'sine',tuneB:-12,fine:-3,mixB:.43,attack:.031,decay:.31,wet:.19}},
  lyra:{line:'A short pluck leaves space for the echo to answer the high strings.',voice:{waveA:'triangle',waveB:'sine',tuneB:19,fine:2,attack:.004,decay:.21,release:.52,feedback:.34,cutoff:2410}},
  orion:{line:'A low sawtooth under the melody gives the three belt stars a firm pulse.',
   voice:{waveA:'triangle',waveB:'sawtooth',tuneB:-12,fine:0,mixB:.21,cutoff:945,attack:.012,decay:.26,sustain:.29,release:.28,wet:.14}},
  cygnus:{line:'A soft fifth swells behind each note as the wings open.',
   voice:{tuneB:7,fine:2,mixB:.32,attack:.12,decay:.53,sustain:.62,release:1.48,feedback:.18,wet:.25}},
  crown:{line:'A bell rings two octaves above the arch of the crown.',
   voice:{waveB:'sine',tuneB:24,fine:-6,mixB:.24,cutoff:3680,attack:.005,decay:.52,sustain:.09,release:1.06,wet:.21}},
  dolphin:{line:'A short whistle leaps out of the water. Listen for the echo.',
   voice:{waveB:'square',tuneB:12,fine:3,mixB:.09,cutoff:1820,attack:.021,decay:.17,sustain:.18,release:.14,feedback:.32,wet:.41}},
  northlight:{line:'Two voices tuned a few cents apart drift in and out of focus.',voice:{waveB:'sine',tuneB:0,fine:-9,mixB:.48,attack:.14,sustain:.58,release:1.94,wet:.42}}
 }
 function title(id){
  if(cases[id]?.tune)return cases[id].tune
  if(typeof id==='string'&&id.startsWith('sky-')&&colors[id.slice(4)])return window.Summit?.title(id.slice(4))
  return ''
 }
 let house
 function air(c){return window.Summit?.onAir(c,house)}
 function dialKey(){
  return [house?.discover?.broadcast,house?.discover?.airTime,!!window.Sound?.relayBuffer?.(),!!window.Sound?.relayBuffer?.('cedar-rain')].join(':')
 }
 function heard(id){return !!house?.birding?.sightings?.[id]}
 function clips(){
  return CedarSounds.list()
 }
 // Each insert is a copy. Taking it out of the book never changes a
 // summit arrangement, a cassette, or one of the three handwritten slots.
 function sheets(s){
  const out=installed(s.discover).map(id=>({id,...cases[id]}))
  for(const chart of charts(s))out.push({
   id:'sky-'+chart.id,title:chart.hand?'My arrangement':'Station 04',tune:chart.title,sky:chart,
   sheet:chart.notes.length?colors[chart.id].line+' Edits here leave the summit version intact.':'An empty take from the transmitter. Use Edit to write a new part.',
   wire:'VCO B → Mix 2   ·   Envelope → VCF CV'
  })
  return out
 }
 function patch(id,s){
  const insert=sheets(s).find(r=>r.id===id)
  if(!insert)return
  const patch=RackPatches.factory(0)
  Object.assign(patch,{song:-1,insert:id,title:insert.tune,notes:[],bars:8})
  const score=(bpm,settings,wires)=>{
   patch.tempo=bpm
   Object.assign(patch.params,settings);Object.assign(patch.links,wires)
  }
  const hit=(t,n,len,v)=>patch.notes.push([t,n,len,v])
  if(insert.sky){
   score(insert.sky.tempo,{waveA:'sine',waveB:'triangle',tuneB:12,fine:4,mixA:.73,mixB:.2,cutoff:1260,
    sustain:.14,release:1.23,delayTime:22.5/insert.sky.tempo,feedback:.25,wet:.28,level:.66,...colors[insert.sky.id].voice},{mod:'env'})
   patch.notes=insert.sky.notes;patch.bars=2
  }else if(id==='field'){
   score(70,{clip:'whistle',waveA:'sine',mixA:.61,mixB:.73,cutoff:5520,resonance:.35,tuneA:-12,
    attack:.009,decay:.83,sustain:.44,release:.78,delayTime:.323,wet:.23,level:.61},{two:'sample',sampleGate:'gate',samplePitch:'pitch'})
   const line=[57,64,69,66,62,59,54,57]
   line.forEach((n,i)=>{
    hit(i*16,n,4.7,.73);hit(i*16+6.09,n-7,1.67,.32)
    hit(i*16+10,line[(i+3)%8],i%2?4:1.5,.42)
   })
  }else if(id==='spring'){
   score(78,{waveA:'triangle',waveB:'sine',tuneB:12,fine:-6,mixA:.66,mixB:.17,cutoff:2720,
    attack:.005,decay:.38,sustain:.11,release:.23,dwell:.82,damp:.32,springWet:.61,level:.67},
    {springIn:'amplified',out:'tank'})
   delete patch.links.echo
   const chords=[[45,57,64,68,71],[50,57,61,64,69],[42,54,61,64,68],[47,54,59,62,66]]
   for(let i=0;i<8;i++){
    const chord=chords[[0,1,2,3,0,1,3,0][i]]
    chord.forEach((n,j)=>hit(i*16+[0,3.13,4,6.1,9][j],n,j?1.77:3.4,j===4?.64:.48))
    if(i%2===0)hit(i*16+12,chord[2],1.9,.39)
   }
  }else if(id==='divider'){
   score(106,{waveA:'triangle',waveB:'sawtooth',tuneB:12,mixA:.74,mixB:.11,cutoff:755,resonance:2.1,
    subBlend:.79,subWave:'square',ratio:2,attack:.005,decay:.21,sustain:.09,release:.12,wet:.12,
    level:.56,delayTime:.212},{one:'sub',divideIn:'a',mod:'env',clockIn:'gate'})
   const riff=[50,50,57,62,57,59,50,57]
   for(let i=0;i<8;i++)riff.forEach((n,j)=>hit(i*16+j*2+(j%2?.15:0),n+[0,0,5,5,7,7,5,0][i]+(i%2&&j===6?12:0),j%3?.83:1.66,j%3?.41:.76))
  }else{
   score(88,{waveA:'sine',tuneA:-12,mixA:.3,mixB:.95,radioLevel:.95,tuneFM:94.7,radioTone:.64,
    attack:.017,sustain:.83,release:.29,wet:.19,delayTime:.34,cutoff:5750,level:.74},{two:'radio',radioCv:'lfo'})
   for(let i=0;i<8;i++){
    const n=[57,62,64,59,57,59,62,52][i]
    hit(i*16,n,3.74,.81);hit(i*16+6,n+7,1.22,.57)
    hit(i*16+8,n+12,i%2?3.9:6.8,.68)
    if(i%2)hit(i*16+13.07,n+7,1.5,.59)
   }
  }
  return patch
 }
 // The labels in the patch book use the same instruments as the finds.
 // The case and its feet are painted into their surroundings at room size.
 const casesAtScale=new Map()
 const crop={
  field:[[139,55,519,495],37,36],radio:[[760,17,519,533],36,38],
  divider:[[154,601,507,421],35,29],spring:[[757,601,507,421],35,29]
 }
 function paint(g,id,x,y,night=0,glint=false,held=false){
  const art=Scene.art('fieldkits')
  if(!art)return
  const [area,w,h]=crop[id],key=id+'/'+night
  if(!casesAtScale.has(key)){
   const c=SceneRaster.illustration(art,area,w,h)
   const a=c.getContext('2d')
   a.globalCompositeOperation='source-atop'
   const stain=a.createLinearGradient(0,0,c.width*.39,c.height)
   stain.addColorStop(0,id==='radio'?'#83bded27':'#ffcb6433')
   stain.addColorStop(.5,'#89421912')
   stain.addColorStop(1,'#30122156')
   a.fillStyle=stain;a.fillRect(0,0,c.width,c.height)
   if(night){
    SceneRaster.dusk(a,'#141635'+Math.round(night*255).toString(16).padStart(2,'0'),.1)
   }
   casesAtScale.set(key,c)
  }
  const c=casesAtScale.get(key)
  if(held){g.drawImage(c,round(-w/2),-h+2,w,h);return}
  g.save()
  const shade=g.createRadialGradient(0,0,1,0,0,w*.65)
  shade.addColorStop(0,'#170c16d6');shade.addColorStop(.72,'#27101d7d');shade.addColorStop(1,'#34112400')
  g.translate(x+2,y);g.scale(1,.21);g.fillStyle=shade
  g.fillRect(-w,-w,w*2,w*2);g.restore()
  SceneRaster.stamp(g,c,x,y,round(c.width/2),c.height-1)
  if(glint){
   g.save();g.fillStyle='#fff1b0';g.globalAlpha*=1-night
   g.fillRect(x-15,y-21.75,3,.75);g.restore()
  }
 }
 // The journal enlarges this picture, so it is sampled at its own size with
 // solid edges. Scaling up the room's little case would only blur it.
 function portrait(g,id){
  const art=Scene.art('fieldkits')
  if(!art)return
  const [area,w,h]=crop[id],{oval}=SceneRaster.pens(g),fine=g.getTransform().a
  const size=1.8*fine/SceneRaster.scale
  const c=SceneRaster.illustration(art,area,w*size,h*size),a=c.getContext('2d')
  const frame=a.getImageData(0,0,c.width,c.height),d=frame.data
  for(let i=3;i<d.length;i+=4)d[i]=d[i]>150?255:0
  a.putImageData(frame,0,0)
  oval(57,81.5,w*.95,4,'#4a30414d')
  g.imageSmoothingEnabled=false
  g.drawImage(c,round((56-w*.9)*fine)/fine,83-c.height/fine,c.width/fine,c.height/fine)
 }
 function variant(r,s){
  const id=byLocation[r]
  return (id==='field'||id==='divider')&&Scene.art('fieldkits')&&!s?.discover?.modules?.[id]?id:''
 }
 function landscape(g,r,s){
  const id=variant(r,s)
  if(id)paint(g,id,cases[id].x,cases[id].y)
 }
 function local(s){
  const id=byLocation[s.room]
  return id&&!s.discover.modules?.[id]?id:null
 }
 function draw(g,s,v,t,night,dawn){
  const id=local(s)
  if(!id||id==='field'||id==='divider')return
  const {x,y}=cases[id]
  const shade=v.projecting?.56:night?.36:s.room==='lodge'&&WeatherArt.gloom(s)?WeatherArt.gloom(s)*.36:dawn?.18:0
  paint(g,id,x,y,shade,!v.projecting&&!s.calm&&Math.cos(t*1.33)>.955)
 }
 Discover.add({
  enter(s){house=s},
  items(s,A){
   // The cabinet grows upwards. Its new rail is a working part of
   // the same synth and clears both weights of the clock to its left.
   if(s.room==='music'&&installed(s.discover).length)A('patch','Play synth',183,111,98,22,218,316,'up')
   const id=local(s)
   if(!id)return
   const {title,x,y,stand}=cases[id]
   A('module-'+id,title,x-25,y-39,50,46,...stand,id==='spring'?'down':'up')
  },
  use(action,s,api){
   const id=local(s)
   if(!id||action!=='module-'+id)return false
   const box=cases[id]
   ;(s.discover.modules??={})[id]=s.day||1
   api.hold('reach',.52);api.fx('clack',.54)
   window.Journal?.remember(s,action,box.title+' for the studio. I tucked the sheet into my patch book.')
   api.save()
   api.toast(box.title+'  ·  “'+box.tune+'” in the patch book.',3100)
   return true
  },
  under(g,s,...rest){if(s.room!=='lodge')draw(g,s,...rest)},
  over(g,s,...rest){if(s.room==='lodge')draw(g,s,...rest)},
  keepsakes(s){
   return installed(s.discover).map(id=>{
    const box=cases[id]
    return {id:'module-'+id,title:box.title,kind:'Module',note:box.note+' Try “'+box.tune+'” in the patch book.',
     room:box.room,day:s.discover.modules[id],
     fine:2,paint:g=>portrait(g,id)}
   })
  }
 })
 return {variant,landscape,installed,sheets,patch,title,clips,heard,air,dialKey,cases,paint}
})()
