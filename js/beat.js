// Cedar FM · eight percussion pads with swappable voices. Drums, the desk and
// recorded parts share one swung clock measured in Web Audio seconds.
(() => {
  'use strict';
  const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
  const banks = [
    // Signed, one-based sixteenths. A negative number gets the accent circuit.
    ['Birch', 92, 57, [
      [-1,7,11,16], [5,-13], [13], [1,-3,5,8,9,-11,13], [7,15], [10], [4], []
    ]],
    ['Ferry', 116, 52, [
      [-1,5,-9,13], [4,12], [-5,-13], [1,5,6,9,13,16], [3,7,11,15], [10,-12], [2,8,14], [-1,7,11]
    ]],
    ['Fog', 74, 64, [
      [-1,4,7,11,14], [-9], [9], [-1,3,5,6,-7,9,-11,12,13,16], [15], [8,14], [4,13], [6]
    ]],
    ['Tape', 96, 50, []]
  ];
  function factory(bank) {
    const [name,bpm,swing,score] = banks[bank];
    const steps = Array.from({length:8}, (_,i) => {
      const notes = Array(16).fill(0);
      for (const n of score[i] || []) notes[Math.abs(n)-1] = n<0 ? 2 : 1;
      return notes;
    });
    return {name, bpm, swing, steps, mute:Array(8).fill(false),
      samples:Array(8).fill(null), level:Array(8).fill(.75), decay:Array(8).fill(.5), tune:Array(8).fill(.5)};
  }
  let room, box, rate=92;
  const pattern = () => box.patterns[box.bank];
  // A machine still downstairs only sets the groove while auditioning
  // it. Upstairs the current pattern sets the swing even with drums muted.
  const swing = () => box && (drums || room.discover.instruments?.beat)
    ? clamp(pattern().swing,50,70) : 50;
  const bpm = () => rate;
  function tempo(n) {
    rate = Number.isFinite(n) ? clamp(Math.round(n),42,160) : rate;
    if (room?.patch) room.patch.tempo = rate;
    if (box) for (const p of box.patterns) p.bpm = rate;
    return rate;
  }
  function bind(s) {
    if (room===s) {
      if (s.patch && s.patch.tempo!==rate) tempo(s.patch.tempo);
      return;
    }
    room = s;
    box = s.discover.beats;
    // Legacy kits have no samples. Preserve unresolved IDs so a lost
    // recording never turns into the default drum on the next load.
    if (box) for (const p of box.patterns) {
      const ids = Array.isArray(p.samples) ? p.samples : [];
      p.samples = Array.from({length:8},(_,i)=>typeof ids[i]==='string' && ids[i] || null);
    }
    // Older saves have a different tempo per pattern. Keep the playing
    // desk's tempo or, if idle, the one on the selected drum pattern.
    tempo(box && !s.patch?.step ? pattern().bpm : s.patch?.tempo ?? 92);
  }
  function data(s) {
    bind(s);
    if (!box) {
      box = s.discover.beats = {bank:0,track:0,patterns:banks.map((_,i)=>factory(i))};
      tempo(rate);
    }
    return box;
  }
  function reset(s) {
    const b = data(s);
    Object.assign(pattern(),factory(b.bank),{bpm:rate});
    revoice();
    return pattern();
  }
  function bank(n) {
    if (!box.patterns[n] || box.bank===n) return;
    box.bank = n;
    // Long cuts in inactive banks may still be on disk.
    const p=pattern(),sampler=window.CedarSounds;
    for (const id of new Set(p.samples)) if (id && sampler && !sampler.buffer(audio(),id)) {
      sampler.warm(id).then(ok=>{
        if (ok && pattern()===p && drums) p.samples.forEach((sound,i)=>{
          if (sound===id) revoice(i);
        });
      });
    }
    revoice();
  }
  function assign(i,id) {
    const p = pattern();
    if (p.samples[i]===id) return;
    const hats=i===3||i===4;
    const pair=hats && !p.samples[7-i] && (!p.samples[i] || !id);
    p.samples[i] = id;
    revoice(i,pair);
  }
  // Keep a tiny snapshot with each finger-played note. Changing the
  // current pad or bank before threading the reel can't rewrite the take.
  function voice(i,p=pattern()) {
    return {sample:p.samples?.[i] || null,level:p.level[i],tune:p.tune[i],decay:p.decay[i]};
  }
  const audio = () => window.Sound?.ctx;
  const active = new Set();
  const lights = Array.from({length:8},()=>[]);
  const balance = [0,.045,-.16,.19,.19,-.21,.24,-.25];
  let noise;
  function hiss(c) {
    if (!noise || noise.sampleRate !== c.sampleRate) {
      noise = c.createBuffer(1,c.sampleRate,c.sampleRate);
      const a = noise.getChannelData(0);
      for (let i=0;i<a.length;i++) a[i] = 2*Math.random()-1;
    }
    return noise;
  }

  // Every strike has a separate choke envelope. A new hat can close a
  // ringing one at an exact sample even when a pad is played between steps.
  function damp(v, at) {
    if (v.end <= at || v.fade <= at) return;
    v.fade = at;
    const end = at + (v.i===0 ? .026 : .013);
    v.gate.gain.cancelScheduledValues(at);
    if (v.at>=at) v.gate.gain.setValueAtTime(0,at);
    else v.gate.gain.setTargetAtTime(0,at,(end-at)/6);
    for (const [src,until] of v.sources) if (until>end) src.stop(end);
    v.end = Math.min(v.end,end);
  }
  // For an offline bounce use the same circuits with a private choke
  // group. The live pad LEDs and any ringing pads remain untouched.
  function printKit(c,bus,pattern,period=0) {
    const kit={bus,pattern,voices:new Set(),period,first:[]};
    return (i,velocity,at,pad)=>strike(c,i,velocity,at,false,kit,pad);
  }
  function sampleDuration(pcm,tune,decay) {
    const d = clamp(decay), natural = pcm.duration / 2**(clamp(tune)-.5);
    return Math.min(natural, natural*(.2+1.6*d), .05*2**(10*d));
  }
  function strike(c, i, velocity, at, manual=false, kit=null, pad) {
    const {sample,level:volume,tune,decay} = pad ?? voice(i,kit?.pattern);
    const pcm = sample && window.CedarSounds?.buffer(c,sample);
    if (sample && !pcm) return;
    const voices = kit?.voices ?? active;
    const level = clamp(volume)/.75;
    const pitch = 2**(clamp(tune)-.5);
    const ring = 2**((clamp(decay)-.5)*2.6);
    const hat = !sample && (i===3 || i===4);
    const pan = c.createStereoPanner();
    pan.pan.value = balance[i];
    pan.connect(kit?.bus ?? Sound.musicBus);
    const gate = c.createGain();
    gate.gain.value = level*velocity;
    gate.connect(pan);
    const v = {i,at,gate,hat,level,velocity,manual,sources:[],end:at,fade:Infinity};
    if(!kit) {
      const lamp = lights[i];
      // A live tap can precede consecutive hits already sent to Web Audio.
      lamp.push(at);
      if (lamp.length>12) lamp.shift();
    }
    function filter(dest,type,hz,q) {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = Math.min(hz*pitch,c.sampleRate*.46);
      f.Q.value = q;
      f.connect(dest);
      return f;
    }
    function play(src,dest,len,offset=0) {
      const t = at+offset, end = t+len;
      src.connect(dest);
      if (src.buffer) src.start(t,Math.random());
      else src.start(t);
      src.stop(end);
      v.sources.push([src,end]);
      v.end = Math.max(v.end,end);
    }
    function envelope(dest,level,tau,attack,offset=0) {
      const t = at+offset, g = c.createGain();
      // Source offsets can round to the preceding sample on a fractional
      // sixteenth. Keep that sample silent, especially for the clap train.
      g.gain.value = 0;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(level,t+attack);
      g.gain.exponentialRampToValueAtTime(level*.001,t+7*tau);
      g.connect(dest);
      return g;
    }
    function tone(hz,vol,tau,sweep=0,speed=.012,wave='sine',dest=gate) {
      const osc = c.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime((hz+sweep)*pitch,at);
      if (sweep) osc.frequency.setTargetAtTime(hz*pitch,at,speed);
      play(osc,envelope(dest,vol,tau,.00072),7*tau);
    }
    function burst(dest,vol,tau,delay=0,attack=.0006) {
      const src = c.createBufferSource();
      src.buffer = hiss(c);
      src.loop = true;
      play(src,envelope(dest,vol,tau,attack,delay),7*tau,delay);
    }

    if (pcm) {
      // The same transient on every strike. Tighten short sounds into a
      // click or open up to the full tape, with a soft edge on both ends.
      const d = clamp(decay), len = sampleDuration(pcm,tune,decay);
      const peak = .21*CedarSounds.gain(pcm);
      const src = c.createBufferSource(), amp = c.createGain();
      src.buffer = pcm;
      src.playbackRate.value = pitch;
      amp.gain.setValueAtTime(0,at);
      amp.gain.linearRampToValueAtTime(peak,at+Math.min(.001,len*.1));
      amp.gain.setValueAtTime(peak,at+Math.max(len*.2,len-.008-len*.64*(1-d)**3));
      amp.gain.linearRampToValueAtTime(0,at+len);
      src.connect(amp);
      amp.connect(gate);
      src.start(at);
      src.stop(at+len);
      v.sources.push([src,at+len]);
      v.end = at+len;
    } else if (i===0) {
      // A1 at noon on the tune knob. Two short upper partials let the
      // pitch dive read on small speakers without flattening the bass tail.
      tone(55,.208,.166*ring,102,.0115);
      tone(110,.057*velocity,.074*ring,204,.0115);
      tone(165,.036*velocity,.045*ring,306,.0115);
      burst(filter(gate,'lowpass',2700,0),.15,.0021);
    } else if (i===1) {
      tone(180,.094,.061*ring,48,.005);
      tone(329,.044,.039*ring,39,.006);
      const wires = filter(filter(gate,'lowpass',9900,-2),'highpass',1520,-1);
      burst(wires,.155,.067*ring);
      burst(filter(gate,'bandpass',2350,.84),.196,.018);
    } else if (i===2) {
      // A four-finger flam feeding a wider, softer wash of reflected noise.
      const palm = filter(gate,'bandpass',1260,.77);
      for (const dt of [0,.010,.0215,.032]) burst(palm,.397,.0046,dt);
      burst(palm,.192,.074*ring,.031,.003);
      burst(filter(gate,'bandpass',2640,.83),.131,.061*ring,.022,.004);
    } else if (hat) {
      // Six inharmonic pulse trains excite two thin sheets of metal.
      const tau = (i===3 ? .022 : .118)*ring;
      const out = envelope(gate,.023,tau,.00042);
      const brass = filter(filter(out,'highpass',6600,2),'bandpass',9080,1.05);
      for (const hz of [205.3,304.4,369.6,525.7,540,800]) {
        const osc = c.createOscillator();
        osc.type = 'square';
        osc.frequency.value = hz*pitch;
        play(osc,brass,7*tau);
      }
      const wash = filter(gate,'highpass',7380,0);
      burst(wash,.047,tau*.89);
      burst(wash,.062,.006);
    } else if (i===5) {
      tone(110,.137,.092*ring,58,.025);
      tone(185,.055,.066*ring,37,.017);
      tone(312,.023,.027*ring,60,.012);
      burst(filter(gate,'bandpass',1160,.92),.104,.015*ring);
    } else if (i===6) {
      tone(483,.078,.012*ring,65,.002,'triangle');
      tone(840,.059,.015*ring);
      tone(1565,.042,.009*ring);
      burst(filter(gate,'highpass',1440,-1),.102,.003);
    } else {
      const shell = filter(gate,'bandpass',842,.88);
      tone(540,.047,.082*ring,0,0,'square',shell);
      tone(800,.041,.065*ring,0,0,'square',shell);
      tone(1630,.026,.008);
    }

    for (const old of voices) {
      if (old.fade>at && (old.i===i || (hat && old.hat))) {
        // A pad strike can precede a step already queued on the audio thread.
        if (old.at>at) damp(v,old.at);
        else damp(old,at);
      }
    }
    // Tape folds the tail onto the start of the next bar. Its first
    // hit should close the old sample exactly as it does in the room.
    if (pcm && kit?.period) {
      kit.first[i] ??= at;
      damp(v,kit.first[i]+kit.period);
    }
    voices.add(v);
    let left = v.sources.length;
    for (const [src] of v.sources) src.onended = () => {
      src.disconnect();
      if (!--left) {
        gate.disconnect();
        pan.disconnect();
        voices.delete(v);
      }
    };
    return true;
  }

  const subscribers = new Set(), releases = new Set();
  let timer=null, drums=false, desk=false, loops=false;
  const edges=[];
  let next=0, cursor=0, pair=0, skew=.5;
  function onStep(fn) {
    subscribers.add(fn);
    return ()=>subscribers.delete(fn);
  }
  function onStop(fn) {
    releases.add(fn);
    return ()=>releases.delete(fn);
  }
  function playing() { return drums; }
  function running() { return timer!==null; }
  // Separate the playhead we can hear from the gates already sent to
  // Web Audio. They can be several steps apart at a fast tempo.
  function position(t=audio()?.currentTime) {
    const e=edges.findLast(row=>row.at<=t);
    return e ? e.index+(t-e.at)/e.span : 0;
  }
  function step() {
    return drums && edges[0]?.at<=audio().currentTime ? Math.floor(position())%16 : -1;
  }
  function upcoming() {
    const now=audio()?.currentTime;
    return edges.filter(e=>e.at>now);
  }
  // Resolve a gate ending partway through a swung sixteenth once that
  // edge is committed. Until then, tempo edits may still move the release.
  function when(q) {
    const e=edges.find(row=>row.index+1>=q);
    if (e) return e.at+(q-e.index)*e.span;
  }
  function pulse(i) {
    const t = audio()?.currentTime ?? 0;
    let latest=-1;
    for (const at of lights[i]) if (at<=t && at>latest) latest=at;
    return clamp(1-9*(t-latest));
  }
  function hit(i,velocity=.8) {
    const c = audio();
    if (box && c && Sound.musicBus && !document.hidden) return strike(c,i,clamp(velocity),c.currentTime,true);
  }
  // Replace only the gates already queued for the changed pad(s). The
  // other instruments keep their clock and their ringing notes.
  function revoice(pad,pair=false) {
    const c=audio();
    if (!c) return;
    const affected=i=>pad==null || i===pad || (pair && i===7-pad);
    for (const v of active) if (affected(v.i)) damp(v,c.currentTime);
    for (let i=0;i<8;i++) if (affected(i)) lights[i].length=0;
    if (drums) for (const {index,at} of upcoming()) drumStep(c,index%16,at,affected);
  }
  function drumStep(c,n,at,affected) {
    const p=pattern();
    for (let i=0;i<8;i++) {
      if ((affected && !affected(i)) || p.mute[i] || !p.steps[i][n]) continue;
      if (i===4 && !p.samples[3] && !p.samples[4] && p.steps[3][n] && !p.mute[3]) continue;
      strike(c,i,p.steps[i][n]===2 ? 1 : .69,at);
    }
  }
  // Painting a whole new instrument is much more expensive than
  // moving a knob. Only extend the horizon across these transitions.
  function buffer() {
    if (running()) tick(.46);
  }
  function tick(lead=.135) {
    const c = audio();
    if (document.hidden || !c) return;
    const now = c.currentTime;
    // A muted channel also damps a long bass or cymbal tail. The
    // player can still audition it on the pad.
    for (const v of active) {
      if (v.fade<=now || v.end<=now) continue;
      const p=pattern();
      if (!v.manual && p.mute[v.i]) damp(v,now);
      else if (v.level!==clamp(p.level[v.i])/.75) {
        v.level = clamp(p.level[v.i])/.75;
        v.gate.gain.setTargetAtTime(v.level*v.velocity,now,.006);
      }
    }
    // Give Web Audio time to play through layout and instrument changes.
    // Latch tempo and swing for each eighth-note pair. Turning a knob
    // between two gates cannot shorten or stretch just half of the pair.
    while (running() && next < now+lead) {
      const index = cursor++, n = index%16;
      if (!(index%2)) {pair = 30/rate; skew = swing()/100;}
      const span = pair * (index%2 ? 1-skew : skew);
      const at = next;
      next += span;
      edges.push({at,index,span});
      // Keep the audible edge and a short input history alongside the
      // pending gates, even at the fastest tempo and heaviest swing.
      if (edges.length>12) edges.shift();
      if (at<now-.025) continue;
      const time = Math.max(now,at);
      if (drums) drumStep(c,n,time);
      for (const fn of [...subscribers]) fn(n,time,index,span);
    }
  }
  function transport() {
    if (drums || loops || desk) {
      if (running()) return;
      cursor = 0;
      edges.length = 0;
      next = audio().currentTime+.024;
      timer = setInterval(tick,13);
      tick();
    } else if (running()) {
      clearInterval(timer);
      timer = null;
      edges.length = 0;
      for (const fn of releases) fn();
    }
  }
  function start(s) {
    if (drums || !audio() || !Sound.musicBus || document.hidden) return;
    data(s);
    drums = true;
    // Join every gate already queued by the desk or a loop, once.
    for (const {index,at} of upcoming()) drumStep(audio(),index%16,at);
    transport();
  }
  function stop() {
    drums = false;
    for (const light of lights) light.length = 0;
    for (const v of active) damp(v,v.gate.context.currentTime);
    transport();
  }
  function wake(s) {
    if (!audio() || document.hidden) return;
    bind(s);
    loops = true;
    transport();
  }
  function release() { loops = false; transport(); }
  function sequence(run) {
    if (run===desk) return;
    desk=run;
    transport();
  }
  const queued = () => upcoming().at(-1) ?? null;
  window.CedarBeat = {printKit,voice,sampleDuration,bank,assign,buffer,when,queued,upcoming,data,reset,start,stop,playing,step,hit,pulse,onStep,onStop,
    bind,wake,release,running,position,tempo,bpm,swing,sequence};
})();
