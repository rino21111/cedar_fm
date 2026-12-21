/* Patch format. Each input holds the ID of its source. Outputs can drive
   more than one destination. Self-feeding audio paths aren't valid here. */
window.RackPatches=(()=>{
 'use strict'
 const limits={
  waveA:['sine','triangle','sawtooth','square'],waveB:['sine','triangle','sawtooth','square'],
  tuneA:[-24,24],tuneB:[-24,24],fine:[-25,25],mixA:[0,1],mixB:[0,1],cutoff:[100,14000],resonance:[0,12],
  attack:[.003,2],decay:[.03,2],sustain:[0,1],release:[.04,3],rate:[.05,12],depth:[0,1],
  delayTime:[.05,1],feedback:[0,.76],wet:[0,1],level:[0,1],
  start:[0,.985],length:[.02,1],reverse:['Forward','Reverse'],
  dwell:[0,1],damp:[0,1],springWet:[0,1],
  ratio:[2,8],subBlend:[0,1],subWave:['triangle','square','sawtooth','sine'],
  tuneFM:[90,100],radioTone:[0,1],radioLevel:[0,1]
 }
 const io={
  audio:[['one','two','filter','amp','echo','out','springIn','divideIn'],['a','b','mix','filtered','amplified','delay','sample','tank','sub','radio']],
  cv:[['pitchA','pitchB','fmA','fmB','mod','gain','samplePitch','radioCv'],['pitch','lfo','env']],
  gate:[['trigger','clockIn','sampleGate'],['gate','pulse']]
 }
 const source=id=>Object.values(io).some(ports=>ports[1].includes(id))
 const type=id=>Object.keys(io).find(k=>io[k].some(p=>p.includes(id)))
 const inputs={mix:['one','two'],filtered:['filter'],amplified:['amp'],delay:['echo'],tank:['springIn'],sub:['divideIn'],pulse:['clockIn']}
 function allowed(links,input,output){
  if(!source(output)||source(input)||type(input)!==type(output))return false
  // The divider locks to a VCO's fundamental, even for a waveform
  // with multiple zero crossings. Its lower socket counts note gates.
  if(input==='divideIn'&&output!=='a'&&output!=='b')return false
  function reaches(id,seen=[]){
   if(seen.includes(id))return true
   return (inputs[id]||[]).some(j=>j===input||reaches(links[j],seen.concat(id)))
  }
  return !reaches(output)
 }
 const normal={pitchA:'pitch',pitchB:'pitch',one:'a',two:'b',filter:'mix',amp:'filtered',echo:'amplified',out:'delay',trigger:'gate',gain:'env',mod:'lfo'}
 const base={waveA:'triangle',waveB:'sawtooth',tuneA:0,tuneB:0,fine:5,mixA:.74,mixB:.15,cutoff:1550,resonance:.85,
  attack:.09,decay:.38,sustain:.58,release:.65,rate:.18,depth:.21,delayTime:.625,feedback:.28,wet:.22,level:.75,
  clip:'whistle',start:0,length:1,reverse:'Forward',
  dwell:.64,damp:.41,springWet:.39,ratio:2,subBlend:.82,subWave:'triangle',
  tuneFM:94.7,radioTone:.72,radioLevel:.74}
 const voices=[
  [{},{}],
  [{waveB:'square',mixA:.78,mixB:.11,cutoff:1050,resonance:1.35,attack:.012,decay:.19,sustain:.34,release:.16,
   rate:3.3,depth:.16,delayTime:.402,feedback:.29,wet:.22},{mod:'env',fmB:'lfo'}],
  [{waveA:'triangle',waveB:'sine',tuneB:12,fine:1,mixA:.7,mixB:.29,cutoff:2330,resonance:.64,attack:.005,decay:.23,
   sustain:.25,release:.14,rate:4.1,depth:.16,delayTime:.163,feedback:.15,wet:.1},{fmB:'lfo'}],
  [{waveA:'sine',waveB:'triangle',tuneB:12,fine:-6,mixA:.72,mixB:.25,cutoff:3150,resonance:.85,attack:.02,decay:.58,
   sustain:.14,release:.82,rate:.38,depth:.26,delayTime:.776,feedback:.37,wet:.35},{fmB:'lfo',mod:'env'}]
 ]
 function factory(index=0){
  const song=CedarSongs[index], [params,links]=voices[index]
  return {rack:2,insert:'',revision:1,song:index,title:song.title,step:false,tempo:song.tempo,bars:song.bars,notes:song.notes.map(n=>n.slice()),
          params:{...base,...params,level:[.48,.64,.77,.84][index]},links:{...normal,...links},octave:0}
 }
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 function restore(old){
  const s=factory(Number.isInteger(old?.song)&&CedarSongs[old.song]?old.song:0)
  s.step=!!old?.step
  if(old?.rack!==2)return s
  for(const [k,l] of Object.entries(limits)){
   const v=old.params?.[k]
   if(typeof l[0]==='string'){if(l.includes(v))s.params[k]=v}
   else if(Number.isFinite(v))s.params[k]=clamp(v,l[0],l[1])
  }
  // Restore the ID even if IndexedDB has not delivered the case yet.
  // A missing recording stays silent instead of turning into a whistle.
  if(typeof old.params?.clip==='string'&&/^(?:[a-z]{2,20}|tape[1-3]|cut-[0-9a-z]{1,16}-[0-9a-z]{1,16})$/.test(old.params.clip))s.params.clip=old.params.clip
  s.params.ratio=Math.round(s.params.ratio)
  if(old.links&&typeof old.links==='object'){
   s.links={}
   for(const [k,v] of Object.entries(old.links))if(allowed(s.links,k,v))s.links[k]=v
  }
  s.tempo=clamp(Math.round(old.tempo)||s.tempo,42,160)
  s.octave=clamp(Math.round(old.octave)||0,-2,2)
  if(Number.isInteger(old.bars)&&old.bars>=1&&old.bars<=64&&Array.isArray(old.notes)){
   s.bars=old.bars
   s.notes=old.notes.filter(n=>Array.isArray(n)&&n.length===4&&n.every(Number.isFinite)&&n[0]>=0&&n[0]<16*s.bars&&n[1]>=20&&n[1]<=112&&n[2]>0&&n[2]<=64&&n[3]>0&&n[3]<=1)
   if(old.song===-1){
    s.song=-1
    const label=window.Expansion?.title(old.insert)
    if(label)s.insert=old.insert
    s.title=label||'My sequence'
   }
  }
  return s
 }
 // A manually patched gate and signal path already play from the keys.
 // Audition through that chain as-is, including any effects or divider.
 function playsSample({links,params}){
  const gate=id=>links[id]==='gate'||links[id]==='pulse'&&links.clockIn==='gate'
  function wired(output){
   if(output==='sample')return true
   if(output==='mix')return !!(params.mixA&&wired(links.one)||params.mixB&&wired(links.two))
   if(output==='amplified'&&(!links.gain||links.gain==='env'&&!gate('trigger')))return false
   return (inputs[output]||[]).some(port=>wired(links[port]))
  }
  return gate('sampleGate')&&wired(links.out)
 }
 return {factory,restore,source,type,allowed,limits,inputs,playsSample}
})()
