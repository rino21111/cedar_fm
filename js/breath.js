// Cedar FM · one continuous reed per player. The second spectrum pair
// remains for the existing house band and older saved parts.
(function () {
  'use strict';
  const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
  const random = (a,b) => a + Math.random() * (b-a);
  const silent = {note(){}, express(){}, off(){}, destroy(){}};

  // Two phase-locked spectra per instrument. Pressure opens the upper
  // partials without restarting the standing wave or changing its phase.
  const spectra = {
    sax:   [[.82,.48,.24,.105,.075,.047,.028,.013],
            [0,.46,.39,.32,.26,.21,.18,.15,.103,.082,.067,.057,.046,.034,.029,.021,.018,.014,.011,.008]],
    flute: [[1,.043,.086,.012,.018,.006,.007],
            [0,.17,.29,.075,.091,.041,.033,.024,.011,.009]]
  };
  function create(c, destination, kind) {
    if (!c || !destination || !spectra[kind]) return silent;
    const reed = kind === 'sax';
    const nodes = [], sources = [];
    function link(node, to) {
      nodes.push(node);
      if (to) node.connect(to);
      return node;
    }
    function gain(v, to) {
      const g = link(c.createGain(), to);
      g.gain.value = v;
      return g;
    }
    function filter(type, hz, q, to, db=0) {
      const f = link(c.createBiquadFilter(), to);
      f.type = type;
      f.frequency.value = hz;
      f.Q.value = q;
      f.gain.value = db;
      return f;
    }
    // Only exponential targets. A new tongue, finger or release can take
    // over mid-envelope without jumping back to a cached parameter value.
    function set(param, value, at, time) {
      param.cancelScheduledValues(at);
      param.setTargetAtTime(value, at, time);
    }
    const master = gain(1, destination); // room reflections live on Sound.musicBus
    const level = gain(0, master);
    const gate = gain(0, level);
    const body = filter('lowpass', 3700, -3, gate);
    const bell = reed ? filter('peaking', 630, 1.08, body, 3.1) : body;
    const tone = gain(1, reed ? filter('peaking', 1710, 1.8, bell, 2.9) : bell);
    const edge = gain(0, tone);
    const waves = spectra[kind].map((amplitudes, part) => {
      const re = new Float32Array(amplitudes.length+1), im = new Float32Array(re.length);
      amplitudes.forEach((v, i) => {
        const phase = reed ? .51*Math.sin(i*1.6) : .87*Math.sin(i*2.8);
        re[i+1] = v*Math.sin(phase);
        im[i+1] = v*Math.cos(phase);
      });
      const osc = link(c.createOscillator(), part ? edge : tone);
      osc.setPeriodicWave(c.createPeriodicWave(re, im, {disableNormalization:true}));
      return osc;
    });

    // Split one turbulence source into slow changes in breath pressure,
    // air at the mouth, and a narrower resonance following the active pipe.
    const air = link(c.createBufferSource());
    air.buffer = c.createBuffer(1, Math.floor(c.sampleRate*2.73), c.sampleRate);
    const samples = air.buffer.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = random(-1,1);
    air.loop = true;
    const breath = gain(0, level);
    const chiff = gain(0, level);
    const wind = gain(1, breath);
    wind.connect(chiff);
    const resonance = filter('bandpass', 1360, reed ? 4.8 : 9, gain(reed ? .87 : 2.2, wind));
    air.connect(filter('bandpass', reed ? 2660 : 3470, 1.28, wind));
    air.connect(resonance);
    // Reed rattle just above the bell's upper formant. Only strong air
    // pushes the reed into this register. Let a dying note go soft first.
    const rasp = reed ? gain(0, tone) : null;
    if (rasp) air.connect(filter('bandpass', 2120, 2.38, rasp));
    const key = reed ? gain(0, master) : null;
    if (key) air.connect(filter('bandpass', 1060, 2.65, key));

    // A held breath wavers in colour, amplitude, and pitch together. A
    // little turbulence on the reed gives even a steady tone a soft rasp.
    const vibrato = link(c.createOscillator());
    vibrato.frequency.value = reed ? 5.2 : 4.9;
    const depth = gain(0);
    const motion = gain(0, depth);
    vibrato.connect(motion);
    depth.connect(gain(reed ? .002 : .006, tone.gain));
    const flutter = filter('lowpass', reed ? 29 : 18, -3, tone.gain);
    air.connect(flutter);
    flutter.connect(gain(reed ? 2.8 : 1.6, edge.gain));
    flutter.connect(gain(13, vibrato.frequency));
    depth.connect(gain(reed ? .0038 : .009, edge.gain));
    const drift = gain(reed ? 109 : 79);
    flutter.connect(drift);
    const bend = link(c.createConstantSource());
    bend.offset.value = 0;
    for (const osc of waves) {
      for (const src of [depth, drift, bend]) src.connect(osc.detune);
    }
    const start = c.currentTime;
    sources.push(...waves, vibrato, air, bend);
    for (const src of sources) src.start(start);

    let down=false, closed=false, previous=null, released=-1, entry=0;
    let velocity=.8, strength=.65, pitchBend=0, high=0;
    function pressure(t) {
      const p = strength, bright = p*p;
      const levelAtPitch = reed ? (.105-.021*high)*(1-.15*bright) : .15-.047*high;
      set(level.gain, levelAtPitch * (.3+.7*velocity) * (.18+.82*p), t, .009);
      set(edge.gain, (.06+.94*bright) * (.45+.55*velocity), t, .016);
      set(body.frequency, (reed ? 1830 : 2920) + 2790*p + 1260*high, t, .021);
      if (rasp) set(rasp.gain, .39*clamp((p-.68)/.32)**2, t, .021);
      set(depth.gain, reed ? 5+14*p : 3+7*p, t, .025);
      set(breath.gain, reed ? .24-.12*p : .26+.12*p, t, .017);
    }
    // Live playing uses the current time. A loop supplies absolute times
    // on this same audio clock, including for the bends between attacks.
    function express(power=.65, semitones=0, at=c.currentTime) {
      if (closed) return;
      const t = Math.max(at,c.currentTime);
      if (Number.isFinite(power) && strength !== clamp(power)) {
        strength = clamp(power);
        if (down) pressure(t);
      }
      if (Number.isFinite(semitones) && pitchBend !== clamp(semitones,-2,2)) {
        pitchBend = clamp(semitones,-2,2);
        set(bend.offset, 100*pitchBend, t, .009);
      }
    }
    function pulse(param, amplitude, t, attack, decay) {
      set(param, amplitude, t, attack);
      param.setTargetAtTime(0, t+attack*2.6, decay);
    }
    function note(midi, v=.8, legato=false, at=c.currentTime) {
      if (closed || !Number.isFinite(midi)) return;
      const t = Math.max(at,c.currentTime);
      const hz = 440 * 2 ** ((midi-69)/12);
      const slur = down && legato && midi !== previous;
      const interval = previous==null ? 3 : Math.abs(midi-previous);
      const retongue = !slur && (down || t-released < .18);
      entry = t + (retongue ? .009 : 0);
      velocity = Number.isFinite(v) ? clamp(v) : .8;
      high = clamp((midi - (reed ? 50 : 62))/31);
      down = true;
      previous = midi;
      pressure(t);
      // The reed is already vibrating after a short stop. A second
      // tongue speaks sooner and straighter than the start of a phrase.
      const tongue = reed && retongue;
      if (!slur) {
        set(gate.gain, 0, t, .0021);
        gate.gain.setTargetAtTime(1, entry+(tongue ? .002 : .005),
          (tongue ? .014 : reed ? .024 : .018) - .009*velocity);
        set(motion.gain, 0, t, .014);
        motion.gain.setTargetAtTime(1, entry+random(.12,.21), .129);
        const scoop = reed ? (tongue ? -9 : -39+17*strength+6*high) : random(-24,-10);
        for (const osc of waves) {
          osc.frequency.cancelScheduledValues(t);
          osc.frequency.setValueAtTime(hz, entry);
          set(osc.detune, scoop, t, .003);
          osc.detune.setTargetAtTime(0, entry+.012, reed ? .035 : .022);
        }
      } else {
        // A larger interval briefly vents the bore. Keep the air and
        // pitch continuous until the new pads have seated.
        const gap = clamp(interval/9);
        const glide = (reed ? .017 : .008)*(1-.68*gap);
        set(gate.gain, 1-gap*(reed ? .38 : .81), t, .004);
        gate.gain.setTargetAtTime(1, t+.012, .009);
        for (const osc of waves) set(osc.frequency, hz, t, glide);
      }
      set(vibrato.frequency, random(4.63,5.39)+(reed ? .26 : 0), t, .094);
      set(resonance.frequency, Math.min(5820, hz*(reed ? 2.63 : 3.02)), t, .01);
      pulse(chiff.gain, (reed ? .61 : 1.29)*velocity*(slur ? .32 : tongue ? .73 : 1), t, .003, reed ? .023 : .031);
      if (key) {
        const pads = interval ? .051+.029*clamp(interval/7) : .016;
        pulse(key.gain, pads*velocity, t, .0009, .006);
      }
    }
    function off(at=c.currentTime) {
      if (!down || closed) return;
      down = false;
      // A quick tap can begin and end in the same render quantum. Let
      // the pipe (or slower reed) speak before releasing the breath.
      const t = released = Math.max(at,c.currentTime,entry+(reed ? .052 : .04));
      set(level.gain, 0, t, reed ? .031 : .038);
      set(gate.gain, 0, t, .065);
      for (const osc of waves) set(osc.detune, reed ? -26 : -13, t, .051);
      if (key) pulse(key.gain, .032, t, .001, .006);
    }
    function destroy() {
      if (closed) return;
      closed = true;
      const t = c.currentTime;
      // Cancel queued attacks, including the unpitched key click, before
      // fading the current breath. Muting just ahead of a beat stays quiet.
      set(level.gain, 0, t, .005);
      if (key) set(key.gain, 0, t, .005);
      set(master.gain, 0, t, .005);
      const disconnect = () => nodes.forEach(node => node.disconnect());
      if (c.state !== 'running') disconnect();
      else air.onended = disconnect;
      for (const src of sources) src.stop(t+.04);
    }
    return {note, express, off, destroy};
  }
  window.CedarBreath = {create};
})();
