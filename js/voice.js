/* Cedar FM · the desk's polyphonic patch bay.
   A key and a sequencer event use the same graph. Each note gets a pair of
   oscillators and its own envelope and filter. The LFO and final echo are
   shared, so a chord moves together and can ring out across a bar line. */
window.createRackAudio = (ctx, destination) => {
  'use strict'
  const clamp = (n,lo,hi) => Math.max(lo,Math.min(n,hi))
  const gain = (v,dest) => {
    const n=ctx.createGain()
    n.gain.value=v
    if(dest)n.connect(dest)
    return n
  }
  function filter(type,hz,q){
    const n=ctx.createBiquadFilter()
    n.type=type
    n.frequency.value=hz
    n.Q.value=q
    return n
  }
  const instant = () => ctx.currentTime
  const ramp = (param,n,dt=.014) => param.setTargetAtTime(n,instant(),dt)
  const voices=new Set(), held=new Map()
  const scope=ctx.createAnalyser()
  scope.fftSize=256
  scope.connect(destination)
  // Meter the VCA independently. Echo tails and a direct patch from the
  // oscillators to Output appear only on the master oscilloscope.
  const meter=ctx.createAnalyser(), samples=new Float32Array(256)
  meter.fftSize=samples.length
  function peak(){
    meter.getFloatTimeDomainData(samples)
    let amplitude=.00001
    for(const level of samples)amplitude=Math.max(amplitude,Math.abs(level))
    return 20*Math.log10(amplitude)
  }
  const master=gain(0,scope)
  const safety=ctx.createWaveShaper()
  const curve=new Float32Array(2049)
  for(let i=0;i<curve.length;i++){
    const x=(i-1024)/1024, abs=Math.abs(x)
    curve[i]=abs<.4?x:Math.sign(x)*(.4+.24*Math.tanh((abs-.4)/.24))
  }
  safety.curve=curve
  safety.connect(master)
  const compressor=ctx.createDynamicsCompressor()
  compressor.threshold.value=-13
  compressor.knee.value=13
  compressor.ratio.value=4
  compressor.attack.value=.005
  compressor.release.value=.20
  compressor.connect(safety)
  const bus=filter('highpass',23,-3)
  bus.connect(compressor)

  const lfo=ctx.createOscillator(), lfoOut=gain(0)
  lfo.frequency.value=.2
  lfo.connect(lfoOut)
  lfo.start()
  let p={}, links={}, notes=[], bars=1, revision, bpm=90
  let enabled=false, playing=false, timer=0, shared
  let base=0, epoch=0, cursor=0
  // Only the house audio context uses the transport. Offline renders
  // and stand-alone patch previews retain their own local time.
  const clock=!ctx.startRendering&&window.Sound?.ctx===ctx?window.CedarBeat:null
  const steps=t=>clock?clock.position(t):base+(t-epoch)*bpm/15
  const position=()=>playing ? Math.max(0,steps(instant()))%(bars*16) : 0

  // A darkening tape return. If a cable puts it upstream of a voice's amp
  // or filter, that voice gets a private delay in the requested position.
  function echo(){
    const input=gain(1), output=gain(1)
    const dry=gain(1,output), wet=gain(0,output)
    const time=ctx.createDelay(1.05), tone=filter('lowpass',3900,-3)
    const returnLevel=gain(0,time)
    input.connect(dry)
    input.connect(time)
    time.connect(tone)
    tone.connect(returnLevel)
    tone.connect(wet)
    function adjust(initial=false){
      const set=(param,value)=>{
        if(initial)param.value=value
        else ramp(param,value,.028)
      }
      set(time.delayTime,clamp(p.delayTime,.05,1))
      set(returnLevel.gain,clamp(p.feedback,0,.76))
      set(dry.gain,Math.cos(p.wet*Math.PI/2))
      set(wet.gain,Math.sin(p.wet*Math.PI/2))
    }
    adjust(true)
    return {input,output,adjust,free(){
      returnLevel.disconnect()
      output.disconnect()
    }}
  }

  // A pair of slightly different spring lengths. The wound wire stores
  // higher frequencies for a different time on each trip down the line.
  // Keep a real delay inside each loop, and cut the feedback at teardown.
  function spring(){
    const input=filter('highpass',33,-3),output=gain(1),dry=gain(1,output),wet=gain(0,output)
    input.connect(dry)
    const feed=filter('highpass',124,-4)
    input.connect(feed)
    const coils=[.0337,.0461].map((travel,i)=>{
      const wire=ctx.createDelay(.1),loss=filter('lowpass',4800,-5)
      wire.delayTime.value=travel
      feed.connect(wire)
      let tip=wire
      for(const hz of [310,464,691,910,1220,1690,2170,3340]){
        const bend=filter('allpass',hz*(i?.92:1.06),1.14)
        tip.connect(bend);tip=bend
      }
      tip.connect(loss)
      const reflect=gain(0,wire)
      loss.connect(reflect)
      const spread=ctx.createStereoPanner?.()
      if(spread){
        spread.pan.value=i?.58:-.58
        loss.connect(spread);spread.connect(wet)
      }else loss.connect(wet)
      return {loss,reflect,travel}
    })
    function adjust(initial=false){
      const set=(param,n)=>{if(initial)param.value=n;else ramp(param,n,.023)}
      for(const {loss,reflect,travel} of coils){
        set(loss.frequency,850+9600*(1-p.damp)**2)
        set(reflect.gain,-Math.min(.94,Math.exp(-6.91*travel/(.28+3.9*p.dwell**2))))
      }
      set(dry.gain,Math.cos(p.springWet*Math.PI/2))
      set(wet.gain,.51*Math.sin(p.springWet*Math.PI/2))
    }
    adjust(true)
    return {input,output,adjust,free(){
      for(const coil of coils)coil.reflect.disconnect()
      output.disconnect()
    }}
  }
  const effects={delay:echo,tank:spring}
  // Effects downstream of the final VCA continue to ring between notes
  // in either order. Only a pre-filter effect needs its own voice.
  function tail(){
    if(shared)return shared
    const chain=[]
    let id='out'
    while(effects[links[id]]){
      const name=links[id],unit=effects[name]()
      unit.output.connect(chain.at(-1)?.input||bus)
      chain.push(unit)
      id=RackPatches.inputs[name][0]
    }
    if(!chain.length)return {id,input:bus}
    return shared={id,input:chain.at(-1).input,output:chain[0].output,
      adjust(){for(const unit of chain)unit.adjust()},
      free(){for(const unit of chain)unit.free()}}
  }
  // Spell each species with the guide's exact sounds and timing. Freeze
  // an individual once per session so pitching a chord keeps it in tune.
  const calls=new Map(),reels=new WeakMap()
  function sourceBuffer(id){
    if(id.startsWith('tape')){
      const take=window.Tape?.reel?.(Number(id.slice(4))-1)
      if(!take?.wave)return
      if(reels.has(take))return reels.get(take)
      const data=new DataView(take.wave),samples=new Int16Array(take.wave,44)
      const channels=data.getUint16(22,true),rate=data.getUint32(24,true)
      const buffer=ctx.createBuffer(channels,samples.length/channels,rate)
      for(let k=0;k<channels;k++){
        const row=buffer.getChannelData(k)
        for(let i=0;i<row.length;i++)row[i]=samples[i*channels+k]/32768
      }
      reels.set(take,buffer)
      return buffer
    }
    if(id!=='whistle'&&!window.Expansion?.heard(id))return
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
  const outlines=new WeakMap()
  function sampleShape(id){
    const b=sourceBuffer(id)
    if(!b)return
    if(outlines.has(b))return outlines.get(b)
    const arr=b.getChannelData(0),points=new Float32Array(12)
    for(let j=0;j<arr.length;j+=Math.max(1,Math.floor(arr.length/8192))){
      const i=Math.floor(j*12/arr.length)
      points[i]=Math.max(points[i],Math.abs(arr[j]))
    }
    const peak=Math.max(.001,...points)
    for(let k=0;k<points.length;k++)points[k]/=peak
    outlines.set(b,points)
    return points
  }
  let clip
  function sampleClip(){
    const b=sourceBuffer(p.clip)
    if(!b)return
    if(clip?.b===b&&clip.start===p.start&&clip.length===p.length&&clip.reverse===p.reverse)return clip
    const first=Math.floor(p.start*b.length),n=Math.max(4,Math.round((b.length-first)*p.length))
    const buffer=ctx.createBuffer(b.numberOfChannels,n,b.sampleRate)
    let peak=.0001,power=0
    for(let i=0;i<b.numberOfChannels;i++){
      const src=b.getChannelData(i),dest=buffer.getChannelData(i)
      for(let j=0;j<n;j++){
        const x=src[first+(p.reverse==='Reverse'?n-j-1:j)]||0
        const y=x*Math.min(1,j/(.003*b.sampleRate),(n-1-j)/(.008*b.sampleRate))
        dest[j]=y
        peak=Math.max(peak,Math.abs(y));power+=y*y
      }
    }
    const scale=Math.min(32,.94/peak,.24/Math.sqrt(power/n/b.numberOfChannels))
    return clip={buffer,b,scale,start:p.start,length:p.length,reverse:p.reverse}
  }
  // A local FM dial. The weather channel follows the outdoor rain tape.
  // At 94.7 the program changes when a player starts a summit broadcast.
  let hiss
  function receiver(at,shift,modulate,sources){
    const aerial=gain(1),tone=filter('lowpass',5200,-4),output=gain(.7)
    aerial.connect(tone);tone.connect(output)
    if(!hiss){
      hiss=ctx.createBuffer(1,ctx.sampleRate*1.27,ctx.sampleRate)
      const row=hiss.getChannelData(0)
      for(let i=0;i<row.length;i++)row[i]=Math.random()*2-1
    }
    const noise=gain(.02,aerial),air=window.Expansion?.air(ctx)
    function play(buffer,to,offset=at){
      if(!buffer)return
      const player=ctx.createBufferSource()
      player.buffer=buffer;player.loop=true
      player.connect(to);player.start(at,offset%buffer.duration);sources.push(player)
    }
    play(hiss,noise)
    const band=(mhz,b,level,offset)=>{
      if(!b)return
      const amp=gain(0,aerial)
      play(b,amp,offset)
      return {amp,mhz,level}
    }
    const relay=window.Sound?.relayBuffer?.('relay')
    const stations=[
      band(91.7,window.Sound?.relayBuffer?.('cedar-rain'),.91),
      band(94.7,air?.buffer||relay,air?1.21:.73,air?.offset),
      band(98.3,relay,.64,13+at)
    ].filter(Boolean)
    // CV opens the receiver's tone filter even when the rest of the
    // instrument is bypassed. Keyboard pitch sweeps it across octaves.
    tone.detune.value=links.radioCv==='pitch'?shift:0
    modulate('radioCv',tone.detune,2400,2100)
    function adjust(first=false){
      const set=(param,value)=>{if(first)param.value=value;else ramp(param,value,.026)}
      let locked=0
      for(const {amp,mhz,level} of stations){
        const w=1/(1+((p.tuneFM-mhz)/.28)**4)
        locked=Math.max(locked,w);set(amp.gain,w*level)
      }
      set(noise.gain,(1-locked)*.078)
      set(tone.frequency,380+9400*p.radioTone**2)
      set(output.gain,1.39*p.radioLevel)
    }
    adjust(true)
    return {output,adjust}
  }

  function retireTail(){
    if(!shared)return
    const tail=shared
    const fader=tail.output.gain
    fader.cancelScheduledValues(instant())
    fader.setTargetAtTime(0,instant(),.009)
    shared=null
    setTimeout(tail.free,100)
  }

  const triggers=[]
  function indicators(){
    const now=instant()
    while(triggers.length&&triggers[0].t<now-.112)triggers.shift()
    return triggers.reduce((mask,v)=>v.t<=now?mask|v.mask:mask,0)
  }
  let pulseCount=0,stamp=-1,pulse=false,radioKey='',drone=false
  const carrier=Symbol('continuous radio'),loop=Symbol('keys loop')
  function makeVoice(note, velocity, at, end, key){
    // Only build what the line out can hear. Fan-out reuses the node.
    const used=new Set(),post=tail()
    function trace(output){
      if(!output||used.has(output))return
      used.add(output)
      for(const port of RackPatches.inputs[output]||[])trace(links[port])
    }
    trace(links[post.id])
    if(drone&&key!==carrier)return
    if(!['a','b','sample','radio'].some(k=>used.has(k)))return
    const channel=post.input
    const pan=ctx.createStereoPanner?.()
    if(pan){
      pan.pan.value=clamp((note-59)*.011,-.24,.24)
      pan.connect(channel)
    }
    const trim=gain(0,pan||channel)
    const amp=.62*Math.pow(clamp(velocity,0,1),.82)
    trim.gain.setValueAtTime(0,at)
    trim.gain.linearRampToValueAtTime(amp,at+.005)
    const outputs={},inputs={},sources=[],lfoTaps=[]
    const envelope=ctx.createConstantSource()
    envelope.offset.value=0
    sources.push(envelope)
    // Count simultaneous chord tones as a single gate edge.
    if(links.clockIn==='gate'&&Math.abs(at-stamp)>.0015){
      stamp=at;pulse=pulseCount++%p.ratio===0
    }
    const high=id=>links[id]==='gate'||(links[id]==='pulse'&&links.clockIn==='gate'&&pulse)
    const active=high('trigger')
    const mask=(pulse&&links.clockIn==='gate'?1:0)|(used.has('sample')&&high('sampleGate')?2:0)
    if(mask){
      if(triggers.length>=40)triggers.shift()
      triggers.push({t:at,mask})
    }
    const peak=at+p.attack
    if(active){
      envelope.offset.setValueAtTime(0,at)
      envelope.offset.linearRampToValueAtTime(1,peak)
      envelope.offset.setTargetAtTime(p.sustain,peak,p.decay/4)
    }
    function modulate(port,param,depth,span){
      const wire=links[port]
      if(wire!=='lfo'&&wire!=='env')return
      const depthNode=gain(wire==='lfo'?depth:span,param)
      if(wire==='lfo'){
        lfoOut.connect(depthNode)
        lfoTaps.push(depthNode)
      }else envelope.connect(depthNode)
    }
    const hz=midi=>440*Math.pow(2,(midi-69)/12)
    const shift=(note-60)*100
    const pitch=(id)=>links['pitch'+id]==='pitch'?note:60
    const detune=(id)=>p['tune'+id]*100+(id==='B'?p.fine:0)+(links['fm'+id]==='pitch'?shift:0)
    for(const id of ['A','B']){
      const letter=id.toLowerCase()
      if(!used.has(letter))continue
      const osc=outputs[letter]=ctx.createOscillator()
      osc.type=p['wave'+id]
      osc.frequency.value=hz(pitch(id))
      osc.detune.value=detune(id)
      modulate('pitch'+id,osc.detune,1200,1200)
      modulate('fm'+id,osc.detune,35,700)
      sources.push(osc)
    }
    // A synchronous divider uses the VCO's exact phase increment.
    // Mirror all its pitch and FM connections before dividing by N, so
    // bends, vibrato and chords stay locked even at audio-rate input.
    const root=links.divideIn?.toUpperCase()
    let divided
    if(used.has('sub')&&root&&outputs[links.divideIn]){
      const osc=ctx.createOscillator()
      osc.type=p.subWave
      osc.frequency.value=hz(pitch(root))/p.ratio
      osc.detune.value=detune(root)
      modulate('pitch'+root,osc.detune,1200,1200)
      modulate('fm'+root,osc.detune,35,700)
      sources.push(osc)
      const out=outputs.sub=gain(1),dry=gain(1-p.subBlend,out),sub=gain(p.subBlend,out)
      osc.connect(sub);outputs[links.divideIn].connect(dry)
      divided={osc,sub,dry}
    }
    if(used.has('sample')&&high('sampleGate')){
      const take=sampleClip()
      if(take){
        const sample=ctx.createBufferSource()
        sample.buffer=take.buffer
        sample.detune.value=links.samplePitch==='pitch'?shift:0
        modulate('samplePitch',sample.detune,1200,1200)
        sample.connect(outputs.sample=gain(take.scale))
        sample.start(at);sources.push(sample)
      }
    }
    let tuner
    if(used.has('radio')){
      tuner=receiver(at,shift,modulate,sources)
      outputs.radio=tuner.output
    }
    if(used.has('mix')){
      outputs.mix=gain(1)
      inputs.one=gain(p.mixA,outputs.mix)
      inputs.two=gain(p.mixB,outputs.mix)
    }
    if(used.has('filtered')){
      const n=inputs.filter=outputs.filtered=filter('lowpass',p.cutoff,p.resonance)
      n.detune.value=links.mod==='pitch'?shift:0
      modulate('mod',n.detune,1800,3000)
    }
    if(used.has('amplified')){
      const initial=links.gain==='pitch'?clamp((note-24)/72,0,1):links.gain==='lfo'?.5:0
      const n=inputs.amp=outputs.amplified=gain(initial)
      modulate('gain',n.gain,.5,1)
      n.connect(meter)
    }
    const local=[]
    for(const name of Object.keys(effects)){
      if(!used.has(name))continue
      const unit=effects[name]()
      inputs[RackPatches.inputs[name][0]]=unit.input
      outputs[name]=unit.output;local.push(unit)
    }
    inputs[post.id]=trim
    for(const name in inputs)outputs[links[name]]?.connect(inputs[name])
    let stopped=false
    const v={at,end,note,velocity,key,update,release,kill}
    const gate=used.has('amplified')&&links.gain==='env'
    function update(prev){
      if(stopped)return
      for(const id of ['A','B']){
        const osc=outputs[id.toLowerCase()]
        if(!osc)continue
        if(osc.type!==p['wave'+id])osc.type=p['wave'+id]
        if(prev['tune'+id]!==p['tune'+id]||prev.fine!==p.fine)ramp(osc.detune,detune(id))
      }
      if(inputs.one){
        if(prev.mixA!==p.mixA)ramp(inputs.one.gain,p.mixA)
        if(prev.mixB!==p.mixB)ramp(inputs.two.gain,p.mixB)
      }
      if(inputs.filter){
        if(prev.cutoff!==p.cutoff)ramp(inputs.filter.frequency,p.cutoff)
        if(prev.resonance!==p.resonance)ramp(inputs.filter.Q,p.resonance)
      }
      if(active&&instant()>peak&&instant()<v.end&&p.sustain!==prev.sustain){
        envelope.offset.setTargetAtTime(p.sustain,instant(),.022)
      }
      if(divided){
        const {osc,dry,sub}=divided
        if(p.subWave!==prev.subWave)osc.type=p.subWave
        if(p.ratio!==prev.ratio)ramp(osc.frequency,hz(pitch(root))/p.ratio)
        if(p['tune'+root]!==prev['tune'+root]||p.fine!==prev.fine)ramp(osc.detune,detune(root))
        if(p.subBlend!==prev.subBlend){
          ramp(dry.gain,1-p.subBlend);ramp(sub.gain,p.subBlend)
        }
      }
      tuner?.adjust()
      for(const unit of local)unit.adjust()
    }
    function release(when){
      if(stopped)return
      v.end=when
      v.endStep=undefined
      if(active){
        // Preserve the attack slope even when the gate is shorter than A.
        if(when<=peak){
          envelope.offset.cancelScheduledValues(peak)
          envelope.offset.linearRampToValueAtTime((when-at)/(peak-at),when)
        }
        envelope.offset.setTargetAtTime(0,when,p.release/5)
      }
      const until=when+(gate ? p.release : .015)
      trim.gain.setValueAtTime(amp,until)
      trim.gain.linearRampToValueAtTime(0,until+.034)
      for(const source of sources)source.stop(until+.045)
    }
    function kill(){
      if(stopped)return
      const now=instant()
      stopped=true
      v.end=0
      trim.gain.cancelScheduledValues(now)
      trim.gain.setTargetAtTime(0,now,.004)
      for(const source of sources)source.stop(now+.029)
    }
    envelope.onended=()=>{
      voices.delete(v)
      outputs.amplified?.disconnect(meter)
      for(const tap of lfoTaps)lfoOut.disconnect(tap)
      for(const unit of local)unit.free()
      trim.disconnect()
    }
    // Leave headroom for a sustained two-handed chord over a busy sequence.
    // Under heavy repeats recycle release tails before taking a held key.
    // A tape bounce schedules the entire score before the first sample.
    // Offline voices waiting several bars ahead do not steal earlier notes.
    if(!ctx.startRendering&&voices.size>=32){
      const live=[...voices].filter(n=>n.end>0)
      if(live.length>=32)(live.find(n=>n.end<=at)||live.find(n=>n.key===null)||live[0]).kill()
    }
    voices.add(v)
    for(const source of sources)if(!('buffer' in source))source.start(at)
    if(Number.isFinite(end))release(end)
    return v
  }
  // Gate length lives in musical time. Queue the release only when the
  // containing edge is known, even for notes held across a tempo change.
  function gateOff(v){
    if(v.endStep===undefined||v.end===0)return
    const when=clock.when(v.endStep)
    if(when!==undefined)v.release(Math.max(v.at+.012,instant(),when))
  }
  function gridNote(midi,velocity,at,key,endStep){
    const v=makeVoice(midi,velocity,at,Infinity,key)
    if(!v)return
    v.endStep=endStep
    gateOff(v)
  }
  function loopNote(midi,velocity,at,duration,endStep){
    if(!enabled||![midi,velocity,at,duration].every(Number.isFinite))return
    if(clock?.running()&&Number.isFinite(endStep)){
      gridNote(midi,velocity,at,loop,endStep)
    }else makeVoice(midi,velocity,at,at+Math.max(.012,duration),loop)
  }
  const looping=()=>[...voices].some(v=>v.key===loop&&v.end>0)
  function endLoop(){
    for(const v of voices)if(v.key===loop)v.kill()
  }
  function on(id,midi,velocity=.82){
    if(!enabled||!Number.isFinite(midi))return
    if(held.has(id))off(id)
    held.set(id,{midi,velocity})
    makeVoice(midi,velocity,instant()+.004,Infinity,id)
  }
  function off(id){
    if(!held.delete(id))return
    for(const v of voices)if(v.key===id&&v.end===Infinity)v.release(Math.max(v.at+.075,instant()+.003))
  }
  function releaseKeys(){
    for(const id of held.keys())off(id)
  }
  // A lost pointer or key-up must not leave a note held across tab changes.
  // Preserve the sequencer's audio clock when the house suspends the context.
  function lostFocus(){
    held.clear()
    for(const voice of voices)if(voice.key!==null&&voice.key!==carrier&&voice.key!==loop)voice.kill()
    if(!playing&&!drone&&!looping())retireTail()
  }
  function visibility(){
    if(document.hidden)lostFocus()
  }
  const offGrid=clock?.onStep(gridStep),offClock=clock?.onStop(endLoop)
  if(!ctx.startRendering){
    window.addEventListener('blur',lostFocus)
    document.addEventListener('visibilitychange',visibility)
    ctx.addEventListener('statechange',()=>{
      if(ctx.state==='interrupted'||ctx.state==='suspended')lostFocus()
      if(ctx.state==='closed'){
        clearInterval(timer)
        offGrid?.();offClock?.();clock?.sequence(false)
        window.removeEventListener('blur',lostFocus)
        document.removeEventListener('visibilitychange',visibility)
      }
    })
  }
  function gridStep(n,at,index,span){
    for(const v of voices)gateOff(v)
    if(!playing)return
    const step=index%(bars*16)
    for(const [offset,midi,length,velocity] of notes){
      if(Math.floor(offset)!==step)continue
      const sub=offset-step
      gridNote(midi,velocity,at+sub*span,null,index+sub+length)
    }
  }
  // Schedule in absolute audio time, keeping fractional sixteenths for
  // swung phrases. A slow frame skips old events rather than bunching them.
  function schedule(){
    if(!playing||!notes.length)return
    const now=instant(), length=bars*16, horizon=steps(now+.151)
    const from=Math.max(cursor,steps(now-.023))
    if(horizon<=from)return
    for(let start=Math.floor(from/length)*length;start<horizon;start+=length){
      for(const [offset,midi,len,velocity] of notes){
        const tick=start+offset
        if(tick<from)continue
        if(tick>=horizon)continue
        const at=Math.max(now+.002,epoch+(tick-base)*15/bpm)
        makeVoice(midi,velocity,at,at+Math.max(.025,len*15/bpm),null)
      }
    }
    cursor=horizon
  }
  function changed(a,b){
    for(const k in a)if(a[k]!==b[k])return true
    for(const k in b)if(a[k]!==b[k])return true
    return false
  }
  function sync(state,enable=true){
    if(!state?.params||!state?.links)return
    const run=!!(enable&&state.step)
    const reset=revision!==state.revision||enabled!==!!enable
    // A receiver plugged straight into Output (or the effects) keeps
    // playing without a key gate. In a voice, each key opens its own VCA.
    const received=Object.values(state.links).includes('radio')
    const station=received?(window.Expansion?.dialKey()||''):''
    const rewire=changed(links,state.links)||station!==radioKey
    radioKey=station
    const controls=changed(p,state.params)
    const tempo=clamp(state.tempo,30,250), count=state.bars||1
    if(clock&&clock.bpm()!==tempo)clock.tempo(tempo)
    const edit=notes!==state.notes||(!clock&&tempo!==bpm)||count!==bars
    const now=instant(), oldPos=Math.max(0,steps(now))
    const resume=[]
    const rebuild=reset||rewire||run!==playing||edit
    if(rebuild){
      for(const v of voices){
        if(v.key!==null){
          // A change of timbre rebuilds the patch. Replay pending gates
          // and the remaining length of a held loop note through it.
          if(v.key===loop&&enable&&(reset||rewire)&&v.end>now+.008){
            resume.push([v.note,v.velocity,Math.max(v.at,now+.003),v.end,v.endStep,loop])
          }
          if(!enable||reset||rewire)v.kill()
          continue
        }
        if(rewire&&!reset&&run&&v.at<=now&&v.end>now+.008){
          resume.push([v.note,v.velocity,now+.003,v.end,v.endStep])
        }
        if(reset||rewire||!run||v.at>now)v.kill()
      }
      if(reset||rewire||(!run&&!held.size&&!drone&&!looping()))retireTail()
      if(!enable)held.clear()
      const start=reset||!playing
      if(start||rewire){pulseCount=0;stamp=-1;triggers.length=0}
      epoch=start ? now+.018 : now
      base=cursor=start ? 0 : oldPos
      notes=state.notes||[]
      revision=state.revision
      enabled=!!enable
      if(rewire)links={...state.links}
      playing=run
      bpm=tempo
      bars=count
      if(!playing&&timer){clearInterval(timer);timer=0}
      if(!clock&&playing&&!timer)timer=setInterval(schedule,32)
    }
    if(controls||reset){
      const prev=p
      p={...state.params}
      ramp(lfo.frequency,p.rate)
      ramp(lfoOut.gain,p.depth)
      ramp(master.gain,enabled?p.level:0)
      if(!rewire&&!reset){
        shared?.adjust()
        for(const v of voices)v.update(prev)
      }
    }
    if(rewire||reset){
      drone=enabled&&received&&links[tail().id]==='radio'
      if(drone)makeVoice(60,.86,now+.004,Infinity,carrier)
      for(const [id,k] of held)makeVoice(k.midi,k.velocity,now+.003,Infinity,id)
      for(const [note,velocity,at,end,endStep,key=null] of resume){
        if(endStep!=null)gridNote(note,velocity,at,key,endStep)
        else makeVoice(note,velocity,at,end,key)
      }
    }
    if(!clock)schedule()
    else if(rebuild){
      // Join all gates already queued by the drums, without retriggering
      // anything that has sounded or resetting other players' cursors.
      const queued=clock.upcoming()
      clock.sequence(playing)
      if(playing)for(const e of queued)gridStep(e.index%16,e.at,e.index,e.span)
    }
  }
  return {sync,on,off,loopNote,endLoop,releaseKeys,position,peak,sampleShape,indicators,phase:()=>(position()%16)/16,
    wave:array=>scope.getFloatTimeDomainData(array)}
}
