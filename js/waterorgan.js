/* The intake's small pipe organ. A key opens a pallet under four ranks.
   Each pipe has its own tuning, speaking time and harmonic balance. Keep
   the stone-room return on the field bus, so the cassette hears it too. */
window.WaterOrgan=(()=>{
 'use strict'
 const {min,max,round,exp,PI}=Math
 const ranks=[
  // pitch in octaves, relative strength, speech time, harmonic amplitudes
  [-1,.48,.096,[1,.052,.248,.021,.096,.012,.034,.008,.014]], // stopped wood, 16'
  [ 0,1,  .058,[1,.275,.345,.137,.094,.081,.072,.045,.04,.024,.013,.01,.009,.005]], // principal, 8'
  [ 1,.59,.048,[1,.18,.108,.069,.033,.023,.014,.012,.006]], // open flute, 4'
  [ 2,.235,.034,[1,.27,.129,.041,.027,.009,.005]] // fifteenth, 2'
 ]
 let room
 function build(c,bus){
  const rate=c.sampleRate,waves=new Map()
  let seed=407
  function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return seed/2147483648}
  // Diffuse stereo field with a longer decay at the foot of the pipes.
  // A handful of early wall reflections arrive before the tail builds.
  const ir=c.createBuffer(2,round(rate*2.11),rate)
  for(let side=0;side<2;side++){
   const a=ir.getChannelData(side),level=Math.sqrt(44100/rate)
   // Keep low room modes out of the return. The long wooden pipes
   // already supply the bass, especially when the sound folds to mono.
   let shade=0,wall=0
   for(let i=round(.031*rate);i<a.length;i++){
    const t=i/rate,x=rand()
    shade+=.27*(x-shade)
    wall+=.103*(shade-wall)
    a[i]=level*min(1,(t-.031)*22)*(.024*(shade-wall)*exp(-3.12*t)+.004*(x-wall)*exp(-5.1*t))
   }
   for(const [d,v] of [[.016,.115],[.029,.087],[.041,-.084],[.067,.067],[.081,.043],[.113,-.032]]){
    a[round(rate*(d+.005*rand()))]+=v*.54
   }
  }
  const inlet=c.createGain(),hall=c.createConvolver(),output=c.createGain()
  hall.normalize=false;hall.buffer=ir
  inlet.connect(output);inlet.connect(hall);hall.connect(output);output.connect(bus)
  const air=c.createBuffer(1,round(.83*rate),rate),a=air.getChannelData(0)
  for(let j=0;j<a.length;j++)a[j]=rand()
  // Reuse the same pipe across strikes. Small differences in the cut of
  // the mouths keep pipe octaves from collapsing into one waveform.
  function pipe(n,r,hz){
   const id=n*ranks.length+r
   if(waves.has(id))return waves.get(id)
   seed=Math.imul(2711,id+632)
   const amps=ranks[r][3],real=new Float32Array(amps.length+1),imag=new Float32Array(real.length)
   for(let k=1;k<=amps.length;k++){
    const h=hz*k,tilt=1/Math.sqrt(1+(h/2860)**4)
    const gain=amps[k-1]*tilt*(1+rand()*.065)
    const phase=rand()*PI
    real[k]=gain*Math.cos(phase);imag[k]=gain*Math.sin(phase)
   }
   const result={wave:c.createPeriodicWave(real,imag,{disableNormalization:true}),
    cents:rand()*(r===1?.68:2.65),speak:ranks[r][2]*(1+rand()*.126)}
   waves.set(id,result);return result
  }
  return {c,inlet,output,pipe,air,active:new Set()}
 }
 function note(n,velocity=1,offset=0,duration=.45){
  const c=Sound.ctx,bus=Sound.fieldBus
  if(!c||!bus||document.hidden)return null
  if(!room||room.c!==c)room=build(c,bus)
  const b=room,start=c.currentTime+.004+offset,f=440*2**((n-69)/12)
  const gate=c.createGain(),sources=[]
  gate.gain.value=.079*velocity*min(1.1,(275/f)**.135)
  if(c.createStereoPanner){
   const pan=c.createStereoPanner()
   pan.pan.value=max(-.32,min(.32,(n-63)*.016))
   gate.connect(pan);pan.connect(b.inlet)
  }else gate.connect(b.inlet)
  const speak=min(1.38,max(.68,(248/f)**.36))
  for(let r=0;r<ranks.length;r++){
   const [octave,loud]=ranks[r],hz=f*2**octave,p=b.pipe(n,r,hz)
   const at=start+(r===0?.013:r===1?0:.006),attack=p.speak*speak
   const o=c.createOscillator(),envelope=c.createGain()
   o.setPeriodicWave(p.wave);o.frequency.value=hz
   o.detune.setValueAtTime(p.cents-(r===0?10:4),at)
   o.detune.setTargetAtTime(p.cents,at,attack*.38)
   const v=loud*(r===0?min(1.15,340/f):r===3?min(1,410/f):1)
   envelope.gain.setValueAtTime(0,at)
   envelope.gain.linearRampToValueAtTime(v*.16,at+attack*.29)
   envelope.gain.linearRampToValueAtTime(v*1.04,at+attack)
   envelope.gain.setTargetAtTime(v,at+attack,.049)
   o.connect(envelope);envelope.connect(gate);o.start(at);sources.push(o)
  }
  // A breath across the mouth precedes the stable standing wave.
  const wind=c.createBufferSource(),lip=c.createBiquadFilter(),chiff=c.createGain()
  wind.buffer=b.air;wind.loop=true
  lip.type='bandpass';lip.Q.value=2.3;lip.frequency.value=min(4200,920+f*2.5)
  chiff.gain.setValueAtTime(0,start)
  chiff.gain.linearRampToValueAtTime(.54,start+.014)
  chiff.gain.setTargetAtTime(.048,start+.014,.027*speak)
  wind.connect(lip);lip.connect(chiff);chiff.connect(gate)
  wind.start(start,Math.random()*.64);sources.push(wind)
  let end=Infinity
  // Never chop a short tap before the larger pipes have had time to speak.
  // A second, earlier release lets Stop damp an already scheduled drum note.
  function release(at=c.currentTime){
   const t=max(start+.125,at)
   if(t>=end)return
   end=t
   gate.gain.cancelScheduledValues(t)
   gate.gain.setTargetAtTime(0,t,.036*speak)
   for(const src of sources)src.stop(t+.26*speak)
  }
  b.active.add(release)
  wind.onended=()=>{b.active.delete(release);gate.disconnect()}
  if(Number.isFinite(duration))release(start+duration)
  return release
 }
 function leave(){
  if(!room)return
  const {output,c,active}=room
  for(const release of active)release()
  output.gain.setTargetAtTime(0,c.currentTime,.055)
  setTimeout(()=>output.disconnect(),550)
  room=null
 }
 return {note,leave}
})()
