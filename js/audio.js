// Cedar FM · Three music sources, a patchable voice and a little household foley.
// All sources are local. The recorder can tap Sound.bus without ever opening a mic.
(function () {
  'use strict';
  const TAU = 2 * Math.PI;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clip = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const one = x => clip(x);
  const sin = x => Math.sin(TAU * x);
  const env = (t, a, d) => (1 - Math.exp(-t / a)) * Math.exp(-t / d);
  const midiHz = n => 440 * 2 ** ((n - 69) / 12);
  const targets = new WeakMap();
  const buffers = {}, tracks = {}, materials = {};
  let platter = null, rack, relayAt = null;
  let c, main, bus, out, mono, side, ambience, effects, instrument, distance, position;
  let filter, patches, wind, breeze, drops, motor;
  let fieldInput, roomMonitor, effectsRoom, controls, places, shelter;
  let ready, zero;
  const roomState = { room: 'bed', x: 480, y: 270, minute: 372, rain: 0, open: false,
    source: 'off', fan: false, volume: .75, ambience: 1, fx: 1,
    music: 1, muted: false, paused: false, mono: false };
  const deadlines = { bird: rnd(5,10), cricket: 0, drip: 0, tick: 0, leaves: 1, cicadas: 3.2, cicadaCaption: 0,
    lap: 0, branch: 0, cable: 0 };
  const last = {};
  const link = (node, next) => { if (next) node.connect(next); return node; };
  function gain(value, dest) {
    const node = c.createGain();
    node.gain.value = value;
    return link(node, dest);
  }
  function pan(value, dest) {
    if (!c.createStereoPanner) return gain(1, dest);
    const node = c.createStereoPanner();
    node.pan.value = clip(value, -1, 1);
    return link(node, dest);
  }
  function low(hz, dest) {
    const node = c.createBiquadFilter();
    node.type = 'lowpass';
    node.frequency.value = hz;
    node.Q.value = -1.25;
    return link(node, dest);
  }
  // Nearly all state arrives at 10 Hz. Automate the gaps on the audio thread.
  function move(param, value, smoothing = .07) {
    if (!param || !Number.isFinite(value) || targets.get(param) === value) return;
    param.setTargetAtTime(value, c.currentTime, smoothing);
    targets.set(param, value);
  }
  function level(node, value, k) { move(node.gain, value, k); }
  function sample(name, duration, fn) {
    if (materials[name]) return materials[name];
    const sr = 24000;
    const buf = c.createBuffer(1, Math.round(sr * duration), sr);
    const arr = buf.getChannelData(0);
    for (let i = 0; i < arr.length; i++) {
      const t = i / sr;
      arr[i] = fn(t, Math.random() * 2 - 1) * Math.min(1, (arr.length - i) / 120, i / 8);
    }
    return materials[name] = buf;
  }
  function hit(buf, volume, pitch = 1, balance = 0, delay = 0, dest = effects) {
    if (volume <= 0 || !buf) return;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = pitch;
    const p = pan(balance, dest), g = gain(volume, p);
    src.connect(g);
    src.onended = () => {
      src.disconnect(); g.disconnect(); p.disconnect();
    };
    src.start(c.currentTime + delay);
  }
  function padLoop(buf, dest, speed, offset = 0) {
    const node = c.createBufferSource();
    node.buffer = buf;
    node.loop = true;
    node.playbackRate.value = speed;
    node.connect(dest);
    node.start(c.currentTime + .01, offset);
    return node;
  }
  // Close sounds share the acoustics of the room we're standing in.
  // Fixed reflection times keep a moving listener from bending pitch.
  // Only the return passes through the filters, leaving the strike clear.
  const spaces = {
    cabin: [2900,.12,.065,0], tile: [5000,.15,.092,0],
    timber: [2150,.17,.115,.018], stone: [3900,.19,.16,.105],
    porch: [3700,.068,.028,.009], gorge: [2600,.022,.055,.135],
    lake: [1800,.008,.018,.043], open: [1400,.01,.008,0]
  };
  const surfaces = {
    bed:'cabin',music:'cabin',basement:'cabin',gameroom:'cabin',carriage:'cabin',refuge:'cabin',
    kitchen:'tile',glasshouse:'tile',deck:'porch',sauna:'timber',boathouse:'timber',lodge:'timber',
    passage:'stone',icefall:'stone',ravine:'gorge',highwire:'gorge',crag:'gorge',
    lake:'lake',island:'lake',timberline:'lake',camp:'lake'
  };
  function reflections(source, dest) {
    const wall=low(2900);
    source.connect(wall);
    function echo(seconds, side) {
      const delay=c.createDelay(.24);
      delay.delayTime.value=seconds;
      wall.connect(delay);
      const tap=gain(0,pan(side,dest));
      delay.connect(tap);
      return tap;
    }
    const left=echo(.021,-.49), right=echo(.043,.57), far=echo(.192,-.28);
    return room=>{
      const [hz,a,b,d]=spaces[surfaces[room]||'open'];
      move(wall.frequency,hz);
      level(left,a);level(right,b);level(far,d);
    };
  }
  function build() {
    out = gain(0, c.destination);
    // Parallel mono path downmixes both channels before returning to stereo.
    mono = gain(0, out);
    mono.channelCount = 1;
    mono.channelCountMode = 'explicit';
    side = gain(1, out);
    bus = gain(1, side);
    bus.channelCount = 2;
    bus.channelCountMode = 'explicit';
    bus.connect(mono);
    // Leave the middle of the dynamic range untouched. Round unusually loud
    // combinations of manual keys and impacts before the tape sees the signal.
    const rail = c.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) {
      const x = (i - 1024) / 1024;
      curve[i] = Math.abs(x) < .57 ? x : Math.sign(x) * (.57 + .33 * Math.tanh((Math.abs(x) - .57) / .33));
    }
    rail.curve = curve;
    main = link(rail, bus);
    // Field hears the same space as the listener. This is a single path
    // to the monitor. Music, previews and UI sounds enter downstream.
    roomMonitor = gain(1, main);
    fieldInput = gain(0, roomMonitor);
    fieldInput.channelCount = 2;
    fieldInput.channelCountMode = 'explicit';
    ambience = gain(0, fieldInput);
    effects = gain(0, fieldInput);
    controls = gain(0, main);
    effectsRoom = reflections(effects, fieldInput);
    instrument = gain(0, main);
    position = pan(0, instrument);
    distance = gain(0, position);
    filter = low(1300, distance);
    tracks.relay = gain(0, filter);
    tracks.vinyl = gain(.89, filter);
    patches = gain(0, filter);
    // The rack lives upstream of distance, wall filtering and the tape tap.
    if (window.createRackAudio) rack = createRackAudio(c, patches);
    // Separate studio return so music tails never bleed onto field tape.
    const d = c.createDelay(.2);
    d.delayTime.value = .109;
    d.connect(pan(-.34, low(3500,main)));
    d.connect(gain(.26, d));
    instrument.connect(gain(.078, d));
    drops = gain(0, ambience);
    tracks.rain = low(1500, drops);
    // Outside sources remain behind the same glass, even if the player moves
    // indoors or changes the weather halfway through a call or a passing train.
    tracks.valley = low(1860, ambience);
    tracks.cicadas = gain(0, tracks.valley);
    tracks.rail = gain(0, tracks.valley);
    // Room returns fade out pending shore and woodland sounds on departure.
    tracks.shore = gain(0, ambience);
    tracks.woods = gain(0, ambience);
    tracks.charger = gain(0, ambience);
    // Filtered leaves / room air and the slowly turning desk fan.
    breeze = pan(0, ambience);
    wind = gain(0, breeze);
    const air = low(1065, wind);
    const rumble = low(310, wind);
    for (let i = 0; i < 2; i++) {
      const buf = sample('air' + i, 4.81 + i * .92, (_, w) => w);
      const g = pan(i === 0 ? -.86 : .86, air);
      g.connect(rumble);
      padLoop(buf, g, .93 + .05 * i);
    }
    motor = gain(0, pan(.45, ambience));
    let n = 0;
    const fan = sample('fan', 4, (t, w) => {
      n = n * .903 + w * .097;
      return (.72 + .21 * sin(.5 * t)) * (n + .14 * sin(60 * t) + .07 * sin(120 * t));
    });
    padLoop(fan, motor, 1);
    zero = c.currentTime;
    places = window.CedarPlaces?.create({ctx:c,ambience});
    shelter = window.CedarShelter?.create({ctx:c,ambience});
  }
  // Each MP3 carries a half-second wrap at both ends to absorb codec padding.
  // The actual loop boundaries are explicit, even across different sample rates.
  async function load(file, length) {
    const source = window.asset(file + '.mp3');
    let bytes;
    if (source.startsWith('data:')) {
      const raw = atob(source.slice(source.indexOf(',') + 1));
      const data = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
      bytes = data.buffer;
    } else {
      const res = await fetch(source);
      if (!res.ok) throw Error(file + ' ' + res.status);
      bytes = await res.arrayBuffer();
    }
    const buf = await c.decodeAudioData(bytes);
    const cut = c.createBuffer(buf.numberOfChannels, length * c.sampleRate, c.sampleRate);
    const begin = Math.round((buf.length - cut.length) / 2);
    for (let k = 0; k < buf.numberOfChannels; k++) {
      const channel = buf.getChannelData(k);
      const target = cut.getChannelData(k);
      target.set(channel.subarray(begin, begin + cut.length));
      // Match tiny MP3-block residuals to keep sustained chords seamless.
      const lap = Math.min(begin, Math.floor(c.sampleRate * .008));
      for (let j = 0; j < lap; j++) {
        const q = .5 - .5 * Math.cos(Math.PI * j / lap);
        target[cut.length - lap + j] = target[cut.length - lap + j] * (1-q) + channel[begin-lap+j] * q;
      }
    }
    return cut;
  }
  async function initLoops() {
    const jobs = [['cedar-rain',22],['relay',24]];
    await Promise.all(jobs.map(async ([id, length]) => {
      try {
        buffers[id] = await load(id, length);
        if (id === 'cedar-rain') padLoop(buffers[id], tracks.rain, 1);
        if (id === 'relay') {
          relayAt = c.currentTime + .01;
          padLoop(buffers[id], tracks[id], 1);
        }
      } catch (error) { console.warn('Cedar FM: audio asset unavailable', id, error); }
    }));
  }
  // The label keeps spinning at 33⅓ rpm as a looping side starts over.
  // Both views read the same audio clock, including after a pause.
  const wrap = (x, n) => (x % n + n) % n;
  const turned = () => platter.turn + (platter.spin == null ? 0 : Math.max(0, c.currentTime-platter.spin));
  function platterHead(id) {
    if (!c || !id || platter?.id !== id) return {angle:0, side:0};
    const {hand, src, at, offset, seconds} = platter;
    const turn = hand ? hand.turn : turned();
    const pos = hand ? Math.max(0,hand.pos) : offset + (src ? Math.max(0,c.currentTime-at) : 0);
    return {angle:wrap(turn,1.8)*Math.PI/.9, side:wrap(pos,seconds)/seconds};
  }
  // Take the needle out of the groove without losing its place.
  function park() {
    const {src, hand, fader, at, seconds} = platter;
    platter.offset = wrap(hand ? Math.max(0,hand.pos) : platter.offset+(src ? Math.max(0,c.currentTime-at) : 0), seconds);
    platter.turn = wrap(hand ? hand.turn : turned(), 1.8);
    platter.spin = null;
    if (fader) {
      fader.gain.cancelScheduledValues(c.currentTime);
      fader.gain.setTargetAtTime(0,c.currentTime,.012);
    }
    src?.stop(c.currentTime+.07);
    if (hand) setTimeout(()=>fader.disconnect(),120);
    platter.src = platter.hand = platter.fader = null;
  }
  function spin(at, offset, fader) {
    const src = c.createBufferSource();
    src.buffer = platter.buffer;
    src.loop = true;
    src.connect(fader);
    src.onended = () => { src.disconnect(); if (platter?.fader !== fader) fader.disconnect(); };
    src.start(at,offset);
    Object.assign(platter,{src, fader, at, offset});
  }
  // Keep one decoded LP at a time. Lifting the arm holds its place, while
  // removing a record clears the cue. A late decode cannot start an old side.
  function turntable(s) {
    const album = window.Records?.albums[s.recordLoaded];
    const id = album?.seconds ? s.recordLoaded : null;
    const playing = s.source === 'vinyl' && id;
    if ((platter?.src || platter?.hand) && playing !== platter.id) park();
    if (!id) { platter = null; return; }
    if (id !== platter?.id) platter = {id, offset:0, turn:0, spin:null, seconds:album.seconds};
    if (platter.lifted) return;
    if (!playing) { platter.failed = false; return; }
    if (platter.src || platter.hand || platter.loading || platter.failed) return;
    if (!platter.buffer) {
      const side = platter;
      side.loading = true;
      const loaded = album.custom ? Pressing.ensure(id) : load(album.file || id, album.seconds);
      loaded.then(buffer => {
        if (!buffer) throw Error('Missing side');
        if (platter !== side) return;
        side.offset *= buffer.duration/side.seconds;
        side.buffer = buffer;
        side.seconds = buffer.duration;
        side.loading = false;
        turntable(roomState);
      }).catch(error => {
        if (platter !== side) return;
        side.loading = false;
        side.failed = true;
        console.warn('Cedar FM: record unavailable', id, error);
      });
      return;
    }
    const fader = gain(0,tracks.vinyl);
    const at = c.currentTime + .115;
    // A soft stylus thump and the first brush of surface noise, through the
    // same receiver as the music. Neither reaches the bus while browsing.
    hit(sample('stylus',.21,(t,w) =>
      .72*sin(91*t)*env(t,.0008,.023) + w*(.22*env(t,.002,.067)+env(t,.0001,.003))),
      .135,1,0,0,tracks.vinyl);
    fader.gain.setTargetAtTime(1,at,.016);
    platter.spin ??= at;
    spin(at,platter.offset,fader);
  }
  // Pick up the tonearm. The platter keeps turning underneath until the
  // needle is set down in a groove or returned to its rest.
  function liftNeedle() {
    if (!c || !platter || platter.lifted) return;
    const moving = platter.spin;
    if (platter.src || platter.hand) park();
    else platter.turn = turned();
    platter.spin = moving == null ? c.currentTime+.05 : c.currentTime;
    platter.lifted = true;
  }
  // The caller updates the music source next, which starts the side.
  function setNeedle(side) {
    if (!c || !platter) return;
    if (platter.src || platter.hand) park();
    if (side != null) platter.offset = clip(side,0,.995)*platter.seconds;
    platter.turn = wrap(turned(),1.8);
    platter.spin = side == null ? null : c.currentTime;
    platter.lifted = false;
  }
  // Under a hand, short stretches of groove are queued just ahead of the
  // listener. They meet the looped side on exact samples at either end.
  function holdRecord() {
    if (!c || c.state !== 'running' || !platter?.src || !window.Scratch) return;
    const {src, at, buffer} = platter, rate = c.sampleRate;
    // If the motor has only just taken over, let its queued start arrive.
    const soon = c.currentTime+.012;
    const next = Math.ceil((at > soon && at < soon+.05 ? at : soon)*rate), when = next/rate;
    const early = when < at;
    const hand = Scratch.grab(wrap(platter.offset+Math.max(0,when-at),platter.seconds),
      turned()+(early ? 0 : when-c.currentTime), early ? 0 : 1);
    const data = Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
    src.stop(when);
    Object.assign(platter,{src:null, spin:null, hand, next, side:{data, rate:buffer.sampleRate}});
    platter.fader.gain.cancelScheduledValues(c.currentTime);
    platter.fader.gain.setValueAtTime(1,c.currentTime);
    pump(platter,hand);
  }
  function pump(deck, hand) {
    if (platter !== deck || deck.hand !== hand) return;
    const rate = c.sampleRate;
    // Don't try to catch up after a dropped frame. Ease back into the groove.
    if (deck.next < c.currentTime*rate) {
      deck.next = Math.ceil((c.currentTime+.01)*rate);
      hand.level = 0;
    }
    const n = Math.ceil((c.currentTime+.045)*rate) - deck.next;
    if (n >= 128 && c.state === 'running') {
      const buf = c.createBuffer(deck.side.data.length,n,rate);
      Scratch.stroke(hand,deck.side,deck.side.data.map((_,i)=>buf.getChannelData(i)),rate);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(deck.fader);
      src.onended = () => src.disconnect();
      src.start(deck.next/rate);
      deck.next += n;
      if (Scratch.settled(hand)) {
        const at = deck.next/rate;
        deck.hand = null;
        deck.turn = wrap(hand.turn,1.8);
        deck.spin = at;
        spin(at,wrap(hand.pos,deck.seconds),deck.fader);
        return;
      }
    }
    requestAnimationFrame(()=>pump(deck,hand));
  }
  function turnRecord(seconds) {
    if (!platter) return;
    if (platter.hand) platter.hand.want += seconds;
    else platter.turn += seconds;
  }
  function regrip() {
    const hand = platter?.hand;
    if (!hand) { holdRecord(); return; }
    // Catch it again before the motor is back up to speed.
    hand.aim = hand.want = hand.turn;
    hand.held = true;
  }
  function releaseRecord() { if (platter?.hand) platter.hand.held = false; }
  let fern=null, windGlassQueued=false;
  function windGlass(){
    return sample('windGlass',1.93,(t,w)=>
      (.46*sin(1322*t)+.33*sin(1325.7*t))*env(t,.0018,.331)+
      (.16*sin(3120*t)+.094*sin(4745*t))*env(t,.00089,.108)+w*.16*env(t,.00018,.004));
  }
  // One continuous body of water on both sides of the door. Closing the
  // sash narrows the stereo image and lets the low roar travel through
  // the wood while the high spray, forest and birds recede behind glass.
  function makeFern(now) {
    if (!windGlassQueued) {
      windGlassQueued=true;
      if (window.requestIdleCallback) window.requestIdleCallback(windGlass,{timeout:800});
      else setTimeout(windGlass,0);
    }
    const main=gain(0,ambience), windowFilter=low(810,main);
    const outside=gain(0,windowFilter), room=gain(0,main);
    const roof=gain(0,main), bell=gain(0,room), stove=pan(0,room);
    const streams=[];
    function layer(i,hz,cutoff,rate,offset,dest) {
      const p=pan(0,dest), level=gain(0,p);
      const high=low(cutoff,level), bass=low(hz,high);
      bass.type='highpass';
      streams.push(padLoop(materials['air'+i],bass,rate,offset));
      return {p,level,high};
    }
    const sheets=[layer(0,182,4100,.76,.59,outside),layer(1,213,3940,.85,3.21,outside)];
    const plunge=layer(1,46,304,.71,1.61,outside), flame=layer(0,63,485,.62,1.07,stove);
    level(main,1,.15);
    return {main,windowFilter,outside,room,roof,bell,stove,streams,sheets,plunge,flame,
      drip:now+rnd(1.7,3.6),tick:now+rnd(.8,2.6),
      rain:now,foam:now+.35,gust:now+1,open:false,rung:-20};
  }
  function fernMix(s,bank,inside,open,wet) {
    if (!bank&&!inside) {
      const {main,streams}=fern;
      fern=null;
      level(main,0,.037);
      streams.forEach((src,i)=>{
        src.onended=()=>{src.disconnect();if (!i) main.disconnect();};
        src.stop(c.currentTime+.22);
      });
      return;
    }
    const now=c.currentTime-zero;
    const f=fern || (fern=makeFern(now));
    const heat=one(s.fernHeat??.56);
    const fire=(120-s.x)/840, hot=heat/(1+fire*fire*2.16);
    const water=bank?(470-s.x)/820:(925-s.x)/1050;
    const near=1/(1+water*water*.93);
    const width=bank?.63:open?.53:.12;
    const surge=.54*sin(now*.117)+.25*sin(now*.217)+.21*sin(now*.533);
    move(f.windowFilter.frequency,bank?12300:open?8500:778,.178);
    level(f.outside,(bank?1:open?.75:.38)*near*(1+wet*.13),.24);
    level(f.room,inside?1:0,.112);
    level(f.roof,wet*(bank?one((s.x-237)/561)*.71:1),.26);
    level(f.bell,open?.74+.26*near:0,.15);
    move(f.stove.pan,clip(fire,-.83,.79),.139);
    level(f.flame.level,.071*hot*(.91+.14*sin(.41*now)+.103*sin(.73*now)),.17);
    move(f.plunge.p.pan,.58*water,.142);
    level(f.plunge.level,.135+.014*surge,.25);
    f.sheets.forEach(({p,level:volume,high},i)=>{
      const ripple=sin(.29*now+1.7*i)*.4+sin(.59*now+1.3*i)*.29+sin(.051*now+i)*.31;
      move(p.pan,clip(.67*water+width*(i?1:-1)+.045*ripple,-.93,.93),.182);
      level(volume,.068+.005*surge+.009*ripple,.15);
      move(high.frequency,3850+528*ripple+370*surge,.196);
    });
    if (open&&!f.open) f.gust=Math.max(now+1.3,f.rung+7);
    f.open=open;
    if (s.paused || s.muted || document.hidden || !s.ambience || c.state!=='running') return;
    fernEvents(f,now,s,inside,wet,near,water,hot,heat);
  }
  function fernEvents(f,now,s,inside,wet,near,water,hot,heat) {
    // Little points of sound break up the wash of white water.
    if (now>=f.foam) {
      const p=clip(.62*water+rnd(-.68,.68),-.92,.92);
      const splash=rub('poolMist',.57,.091,.028,.124);
      hit(splash,rnd(.026,.058),rnd(.62,1.23),p,0,f.outside);
      if (Math.random()<.6) {
        hit(bubble(),.019,rnd(1.11,1.97),p,.047,f.outside);
        hit(bubble(),.012,rnd(.87,1.22),p,.137,f.outside);
      }
      f.foam=now+rnd(.38,1.28);
    }
    if (outsideCallDue(now)) {
      const day=one(Math.min((s.minute-308)/55,(1175-s.minute)/82));
      const p=clip(rnd(-.78,.78)+.28*water,-.88,.88);
      if (day>.2) birds((.89-.78*wet)*day,p,f.outside);
      else if (wet<.52) fieldCall('owl',(b,g,q,t)=>hit(b,g*.22,q,p,t,f.outside));
      deadlines.bird=now+(day>.2?rnd(16,33):rnd(38,74))*(1+.6*wet);
    }
    if (wet>.035&&now>=f.rain) {
      // Close strikes on the roof are duller than the runoff at the eaves.
      const tile=sample('cedarShingle',.137,(t,w)=>
        (.39*w+.24*sin(1551*t))*env(t,.00032,.0028)+
        (.32*sin(416*t)+.23*sin(641*t)+.26*sin(269*t))*env(t,.00055,.018));
      const p=inside?rnd(-.83,.83):.82;
      for(let i=0;i<4;i++)
        hit(tile,rnd(.033,.089),rnd(.7,1.46),p+rnd(-.11,.11),i*rnd(.029,.069),f.roof);
      f.rain=now+rnd(.117,.477)/(wet+.16);
    }
    if (!inside) return;
    if (now>=f.drip) {
      const x=(1248-s.x)/790;
      const drop=sample('clayDrip',.31,(t,w)=>
        (.54*sin(808*t+5174*t*t)+.23*w)*env(t,.00091,.014)+
        (.37*sin(932*t)+.17*sin(1754*t))*env(t,.0014,.046));
      const p=clip(x,-.9,.9), v=.067/(1+1.51*x*x);
      hit(drop,v,rnd(.95,1.04),p,0,f.room);
      if (Math.random()<.31) hit(drop,v*.47,1.23,p,.273,f.room);
      f.drip=now+rnd(6,16);
    }
    if (heat>.015&&now>=f.tick) {
      const glaze=sample('glaze',.159,(t,w)=>
        (.31*w+.41*sin(1318*t)+.21*sin(2145*t))*env(t,.00041,.004)+
        (.34*sin(465*t)+.26*sin(799*t))*env(t,.00074,.021));
      hit(glaze,.116*hot,rnd(.65,1.38),0,0,f.stove);
      if (Math.random()<.48) hit(glaze,.074*hot,rnd(.46,.82),0,rnd(.067,.27),f.stove);
      f.tick=now+rnd(1.17,3.66)/(.46+heat);
    }
    if (f.open&&now>=f.gust) {
      // A draft catches the paper tail first. A doublet of close modes
      // in the little hanging bell beats gently as the strike decays.
      const bowl=windGlass();
      const p=clip((678-s.x)/875,-.82,.72), v=.051*near*(1-.35*wet);
      hit(rub('ribbon',.42,.071,.069,.158),.041,.92,p,0,f.bell);
      hit(bowl,v,1,p,.244,f.bell);
      if (Math.random()<.58) hit(bowl,v*.49,.997,p,rnd(.54,.77),f.bell);
      f.rung=now;
      f.gust=now+rnd(12.4,25.3);
    }
  }
  // Bellweather's field returns are upstream of the pocket tape. The same
  // gust moves the spindrift, bends the chimney plume and changes the wind
  // filter. The sound is continuous across all four parts of the path.
  let alpineBed;
  function makeAlpine(now) {
    const bed=gain(0,ambience),streams=[];
    function layer(i,hz,rate,offset) {
      const p=pan(0,bed),volume=gain(0,p);
      const high=low(1480,volume),bass=low(hz,high);
      bass.type='highpass';
      streams.push(padLoop(materials['air'+i],bass,rate,offset));
      return (value,hz,balance,smoothing=.23)=>{
        level(volume,value,smoothing);
        move(high.frequency,hz,smoothing);
        move(p.pan,clip(balance,-.94,.94),smoothing);
      };
    }
    const field={bed,streams,root:layer(0,55,.72,1.6),rush:layer(1,236,.9,2.3),
      left:layer(0,210,.96,2.9),right:layer(1,190,.84,.53),bass:layer(1,52,.66,4.1),
      fleck:now+.42,patter:now+.12};
    level(bed,1,.26);
    return field;
  }
  function alpineMix(s,active) {
    if(!active){
      const {bed,streams}=alpineBed;
      alpineBed=null;
      level(bed,0,.043);
      streams.forEach((source,i)=>{
        source.onended=()=>{source.disconnect();if(!i)bed.disconnect()};
        source.stop(c.currentTime+.28);
      });
      return;
    }
    const now=c.currentTime-zero;
    const f=alpineBed||(alpineBed=makeAlpine(now));
    const {wind:gust=.38,rain:wet=0,snow=0,fire}=AlpineAir.sound();
    const ice=s.room==='icefall',bridge=s.room==='highwire',falls=s.room==='ravine'||bridge,tarn=ice||s.room==='timberline'||s.room==='fork',pass=s.room==='saddle'||s.room==='crag',hut=s.room==='refuge';
    const x=s.x,proximity=(center,width)=>1/(1+((center-x)/width)**2);
    const near=proximity(falls?843:792,falls?307:256);
    const panWater=clip((falls?856-x:788-x)/470,-.84,.84);
    const shelter=hut?.32:falls?.42:tarn?.77:pass?.48+.59*one((x-464)/200)*one((1480-x)/240):.98-.55*proximity(403,229);
    const breeze=ice?.15:(.34+1.07*gust)*shelter;
    const sway=.53*sin(.074*now)+.36*sin(.117*now);
    f.root(.115*breeze,215+180*gust,.28*sway-.11);
    f.rush((hut?.013:.038)*breeze,hut?383:814+661*gust,.68*sway);
    // At the bridge the fall opens into two walls of sound. A deeper,
    // quieter plunge remains audible farther downstream.
    const hot=hut&&fire?proximity(202,480):0;
    const stove=clip((202-x)/458,-.86,.86);
    if(falls){
      const depth=(.16+.84*near)*(bridge?.38:1);
      const width=.09+.57*near,rate=1+wet*.23+.07*sway;
      f.bass(.138*depth*rate,337,panWater);
      f.left(.069*depth*rate,1040+near*(3210+482*sway),panWater-width);
      f.right(.062*depth*rate,1140+near*(2730-342*sway),panWater+width);
    }else if(tarn){
      const wave=.59+.28*sin(.29*now)+.12*sin(.49*now);
      f.bass(near*.047*wave,319,panWater);
      f.left(near*.024*wave,1770+252*wave,panWater-.31);
      f.right(.022*breeze,1690+454*gust,.54-.27*sway);
    }else if(hut){
      // Thick boards leave the low end of the weather. Hot air in the
      // flue and the little breaks in the embers stay on the stove side.
      f.bass(.102*hot*(1+.16*sin(.46*now)),356,stove);
      f.left(.021*hot,976+171*sway,stove);
      f.right(.016*gust+.022*snow,710,.29);
    }else{
      const powder=one(.37*gust+.53*snow)*shelter;
      f.bass(.063*breeze,263,.33*sway);
      f.left(.019*powder,2924+490*sway,-.72);
      f.right(.019*powder,2423-460*sway,.72);
    }
    if(document.hidden||s.paused||s.muted||!s.ambience||c.state!=='running')return;
    const patter=(buf,volume,balance,delay=0)=>hit(buf,volume,rnd(.79,1.26),clip(balance,-.94,.94),delay,f.bed);
    if(now>f.fleck){
      if(falls||tarn){
        const level=near*(falls?1:.64);
        const p=panWater+rnd(-.64,.64);
        patter(rub('poolMist',.57,.091,.028,.124),level*rnd(.025,.057),p);
        if(Math.random()<.67)patter(bubble(),level*.021,p,.085);
        f.fleck=now+rnd(.52,1.54)*(falls?1:2);
      }else if(hut){
        if(hot>0){
          const pop=sample('mountainStove',.17,(t,w)=>
            (.46*w+.52*sin(1176*t))*env(t,.00053,.005)+
            (.33*sin(426*t)+.22*sin(369*t)+.37*w)*env(t,.0011,.022));
          patter(pop,hot*rnd(.021,.049),stove);
          if(Math.random()<.68)patter(pop,hot*.018,stove,.074);
          if(Math.random()<.54)patter(rub('stoveAsh',.45,.079,.009,.078),hot*.031,stove,.044);
        }
        f.fleck=now+rnd(.28,1.88);
      }else{
        const shore=pass?1:proximity(352,460);
        const p=pass?rnd(-.81,.81):clip((304-x)/467,-.9,.9);
        const grain=rub('iceGrain',.57,.117,.002,.018);
        for(let j=0;j<4;j++)patter(grain,.017*shore,p,j*.048+rnd(0,.03));
        patter(knock('iceChip',1195,.017),.012*shore,p,.082);
        f.fleck=now+rnd(8,23);
      }
    }
    if(now>f.patter&&wet>.08&&!hut){
      const p=rnd(-.89,.89);
      patter(rub('wetPine',.48,.086,.001,.022),wet*rnd(.019,.042),p);
      f.patter=now+rnd(.12,.43);
    }
    if((falls||tarn)&&!ice&&wet<.26&&outsideCallDue(now)){
      const day=s.minute>=346&&s.minute<1100;
      const p=rnd(-.79,.79);
      if(day||s.room==='ravine'){
        const call=day?{ravine:'dipper',highwire:'raven',fork:'bluebird',timberline:'nutcracker'}[s.room]:'owl';
        fieldCall(call,(b,g,q,t)=>hit(b,g*(day?.32:.18),q,p,t,f.bed));
      }
      deadlines.bird=now+(day?rnd(24,48):rnd(40,78));
    }
  }
  function mix() {
    const s = roomState;
    const inside = s.room==='sauna', falls = s.room==='spring', sash = inside && !!s.fernOpen;
    const yard = s.room==='yard', trail = ['trail','station','halt','meadow','shed'].includes(s.room), lake = ['lake','camp','island','spring','boathouse'].includes(s.room);
    const x = one(s.x/(inside?1620:s.room==='deck'?1920:s.room==='trail'?1440:960)), y = one(s.y/540);
    const inMusic = s.room === 'music'||s.room==='basement', inKitchen = s.room === 'kitchen', deck = s.room === 'deck';
    const outside = yard || trail || lake, exposed = deck || outside;
    // Prepare the tread before the first pedal stroke, off the ride's
    // animation path. A saved visit can also begin at any of the stops.
    if (!treadQueued && !materials.packedEarth && (yard || ['shed','halt','meadow'].includes(s.room))) {
      treadQueued=true;
      if (window.requestIdleCallback) window.requestIdleCallback(tread,{timeout:650});
      else setTimeout(tread,0);
    }
    const desk = s.source === 'desk', open = exposed || !!s.open, wetness = one(s.rain);
    const loft=s.room==='summit', hall=s.room==='lodge', car=s.room==='carriage', glass=s.room==='glasshouse';
    const parlor=s.room==='gameroom',downstairs=s.room==='basement'||parlor, slip=s.room==='boathouse';
    const alpine=window.AlpineAir?.here(s.room);
    const stone=s.room==='passage', indoors=downstairs||slip||loft||hall||car||glass||stone;
    const air=s.air||{},gust=air.wind??.42;
    const speaker = parlor ? 1 : s.room==='basement' ? .405 : desk ? .216 : .789;
    const far = Math.hypot(x-speaker, (y-.416)*.563);
    level(out, document.hidden || s.muted || s.paused ? 0 : one(s.volume), .025);
    level(mono, s.mono ? 1 : 0, .014);
    level(side, s.mono ? 0 : 1, .014);
    // Pull down the live room while listening closely. Doing this after
    // the Field tap keeps the first transient of a new recording intact.
    const monitoring = window.Tape?.monitoring;
    const clipping = monitoring || window.Scrapbook?.listening;
    level(roomMonitor, monitoring ? .04 : clipping ? .18 : 1, .04);
    level(ambience, one(s.ambience));
    level(effects, one(s.fx));
    level(controls, one(s.fx));
    effectsRoom(s.room);
    level(fieldInput, document.hidden || s.muted || s.paused ? 0 : 1, .012);
    level(instrument, (clipping || window.Spools?.mixed() || window.CedarLathe?.opened) ? 0 : one(s.music));
    level(tracks.relay, s.source === 'fm' && !s.broadcast ? .89 : 0, .114);
    turntable(s);
    level(patches, desk ? 1 : 0, .04);
    if (s.patch) rack?.sync(s.patch, desk);
    // The music is always in one place. The listener moves, the clock never restarts.
    const loss = alpine || stone || bicycle || lake || trail || ['carriage','glasshouse','shed'].includes(s.room)||s.room==='summit'||s.room==='sauna'||s.room==='lodge' ? 0 : yard ? .117 : deck ? .17+.25*x :
      parlor ? .235-.12*far : inMusic ? 1-.34*far : inKitchen ? .4+.17*x : .17+.119*x;
    level(distance, loss*(open ? .707 : 1), .156);
    move(position.pan, deck ? .67-.36*x : parlor ? (speaker-x)*.5 : inMusic ? (speaker-x)*.68 : inKitchen ? .355 : .218, .171);
    move(filter.frequency, deck ? 306+285*x : parlor ? 780-330*far : inMusic ? 14500-6800*far : inKitchen ? 410+245*x : 333+92*x, .079);
    level(drops, alpine?(AlpineAir.sound().rain||0)*.7:wetness*(downstairs?.026:glass?.58:slip?.39:car?.13:inside ? (sash?.33:.18) : falls?.56:exposed ? (trail ? .68 : .84) : open ? .699 : .237), .32);
    move(tracks.rain.frequency, alpine ? 7800 : indoors ? (glass?6250:slip?2350:downstairs?380:1200) : inside ? (sash?6800:1470) : exposed ? (trail ? 8400 : 16800) : open ? 10800 : 1580, .25);
    const heat = one(Math.min((s.minute-380)/198,(1140-s.minute)/156));
    const calling = heat*one(1-1.52*wetness)*(1+.41*(air.heat||0))*(1-.89*(air.cold||0))*(1-.39*(air.fog||0));
    move(tracks.valley.frequency, exposed ? 6100 : open ? 4720 : 2190, .24);
    level(tracks.cicadas, alpine||inside||falls||loft||car||downstairs?0:indoors?.075*calling:calling*(lake ? .57 : exposed ? 1 : open ? .81 : .44), .46);
    level(tracks.rail, (alpine||stone||car||glass||inside||falls||loft ? 0 : downstairs?.1:outside ? .42 : deck ? 1 : open ? .84 : .52)*(1-.23*wetness), .25);
    level(tracks.shore, lake && !falls ? (s.dock ? 1 : .73)*(1-.68*(air.still||0)) : stone?.18:0, .21);
    level(tracks.woods, trail ? 1 : yard ? .61 : lake ? .4 : 0, .25);
    const carDistance = Math.hypot(s.x-401,s.y-245);
    level(tracks.charger, yard && !bicycle && s.charging ? 1/(1+carDistance/206) : 0, .19);
    const windCycle = .86+.094*sin((c.currentTime-zero)*.117)+.077*sin((c.currentTime-zero)*.052);
    // Leave room above the wind bed for footsteps and individual ripples.
    const airLevel=alpine?0:loft?.104:downstairs?.012:car?.026:inside ? (sash?.042:.019) : lake ? .048 : trail ? .065 : yard ? .074 : deck ? .114 : open ? .094 : .05;
    level(wind, airLevel*windCycle*(.23+1.84*gust)*(1-.38*wetness), .294);
    move(breeze.pan, (.5-x)*.39, .25);
    level(motor, s.fan ? (s.room==='bed' ? .174 : inKitchen ? .036 : 0) : 0, .46);
    if (falls || inside || fern) fernMix(s,falls,inside,sash,wetness);
    if (alpine || alpineBed) alpineMix(s,alpine);
    places?.update(s);
    shelter?.update(s);
    if (falls || inside || alpine) return;
    if (!s.paused && !s.muted && !document.hidden && c.state === 'running') scene(s, indoors?0:calling);
  }
  // Small material studies. Each physical part has its own resonant modes.
  // The variations below change the weight and contact order of each gesture.
  function knock(key, f, decay) {
    return sample(key, .28, (t,w) => {
      const tap = sin(f*t)*.51 + sin(1.87*f*t)*.4 + sin(3.051*f*t)*.29;
      return tap*env(t,.0002,decay) + .78*w*env(t,.00014,.003) + .28*sin(159*t)*env(t,.00074,.021);
    });
  }
  function rub(name, high, lowCut, attack, tail) {
    let a = 0, b = 0;
    return sample(name, tail*6, (t,w) => {
      a += high*(w-a);
      b += lowCut*(a-b);
      return (a-b)*env(t,attack,tail);
    });
  }
  function drip(volume, balance, delay = 0) {
    hit(sample('carafe',.19,(t,w) => (sin(637*t+2150*t*t)+w*.58)*env(t,.001,.019)),
      .052*volume, rnd(.6,1.54), balance, delay);
  }
  // A small felt hammer striking a metal tine mounted on a wooden block.
  // Reuse a single tuned note for timing cues and the final chord.
  function tine() {
    return sample('tine',.85,(t,w)=>
      (.68*sin(440*t)+.21*sin(440.9*t))*env(t,.003,.151)+
      (.22*sin(881*t)+.17*sin(1772*t))*env(t,.001,.053)+
      (.29*sin(265*t)+.18*w)*env(t,.0005,.009));
  }
  // The open hearth and the cheese share the same 1.25 s pulse. Let
  // adjacent draws overlap for .35 s so closing the oven needs no loop
  // or timer left running on the audio thread.
  const hearthTake = {oven: 0, sizzle: 0};
  function hearth(name) {
    const fire = name==='oven';
    const take = hearthTake[name] = (hearthTake[name] + (Math.random()<.5 ? 1 : 2)) % 3;
    let air=0, low=0, burst=0, phase=0, hz=0;
    return sample(name+take,1.6,(t,w)=>{
      air += (fire ? .082 : .66)*(w-air);
      low += (fire ? .012 : .21)*(air-low);
      // Split logs release occasional low snaps. Tiny bubbles burst
      // more frequently in the upper register as the cheese melts.
      if (Math.random() < (fire ? .00048 : .006)) {
        burst = rnd(.19,1)**2;
        hz = fire ? rnd(290,1900) : rnd(1650,4800);
        phase = 0;
      }
      phase += hz/24000;
      burst *= fire ? .989 : .977;
      const pop = burst*(w*.73+sin(phase)*.4);
      const bed = (air-low)*(.83+.12*sin(1.1*t)+.10*sin(4.3*t));
      const fade = Math.sin(Math.PI*.5*Math.min(1,t/.35,(1.6-t)/.35));
      return (bed + (fire ? .49 : 1.22)*pop)*fade;
    });
  }
  function chirp(kind, a, b, d, slope, wetNoise = 0) {
    let ph = 0;
    return sample(kind,d,(t,w) => {
      const q = t/d;
      ph += (a+(b-a)*Math.pow(q, slope))/24000;
      return (sin(ph)+.18*sin(ph*2)+wetNoise*w)*Math.sin(Math.PI*q)**1.54;
    });
  }
  // One shared interval across doorways, so entering a different habitat
  // cannot layer a new chorus over the previous one. Through the glass
  // the directional cues belong to birds that are actually in view.
  function outsideCallDue(now) {
    if (now < deadlines.bird) return false;
    const modal=window.UI?.modal;
    if (modal?.open && ['look','birding','journal'].includes(modal.dataset.type)) {
      deadlines.bird=now+rnd(6,12);
      return false;
    }
    return true;
  }
  function birds(g, balance, dest = ambience) {
    const voice = Math.random() > .52;
    const p = balance ?? rnd(-.82,.82), v = g*rnd(.015,.03), pitch = rnd(.8,1.08);
    if (voice) {
      hit(chirp('thrush',1675,3070,.168,.39,.032),v,pitch,p,0,dest);
      hit(chirp('thrush2',2990,1869,.207,1.5,.04),.79*v,pitch,p,.178,dest);
      hit(materials.thrush2,.53*v,pitch*.88,p,.416,dest);
    } else {
      for (let i=0;i<4;i++)
        hit(chirp('swallow',2875,2310,.107,.76,.038),v*(1-.131*i),
          pitch*[1,.84,1.08,.94][i],p,.136*i,dest);
    }
  }
  // Give each field-guide call its own cadence and timbre. Pitch varies
  // between individuals, but intervals stay fixed within a phrase.
  function fieldCall(name,play) {
    const q=rnd(.964,1.037);
    // The lake carries low sounds further than the chatter of the bank birds.
    if(name==='loon'){
      let phase=0
      const wail=sample('loon.wail',1.86,(t,w)=>{
        phase+=(497+159*one((t-.21)*7)-32*one(t-.61)+4.5*sin(t*6)+2*w)/24000
        const breath=one(t*6.5)*one((1.86-t)*1.8)
        return (sin(phase)+.31*sin(phase*2)+.08*sin(phase*3))*breath
      })
      play(wail,.079,q);play(wail,.018,q*.999,.29)
      return
    }
    if(name==='dipper'){
      const rising=chirp('dipper.up',1700,3320,.124,.96,.054)
      const fall=chirp('dipper.fall',2800,1910,.162,1.47,.031)
      for(const [i,t] of [0,.091,.248,.43,.52,.68,.935,1.032,1.2].entries())
        play(i%3===2?fall:rising,.036,q*[1,.96,.89,1.14,1.09,1.12,.88,.94,.98][i],t)
      return
    }
    if(name==='egret'){
      let p=0,n=0
      const croak=sample('egret.kraa',.481,(t,w)=>{
        p+=(340-185*t+14*sin(35*t)+72*w)/24000
        n+=.59*(w-n)
        return (.2*sin(p)+.33*sin(2*p)+.51*sin(3*p)+.19*sin(5*p)+n)*(.79+.21*sin(t*35))*one(t/.052)*one((.481-t)/.24)
      })
      play(croak,.087,q);play(croak,.036,q*.86,.532)
      return
    }
    if(name==='swallow'){
      const chatter=chirp('swallow.chip',2710,4400,.073,1.21,.14)
      const run=chirp('swallow.trill',3600,2520,.048,.87,.15)
      for(const [i,t] of [0,.092,.17,.32,.39,.51].entries())play(chatter,.032,q*(.87+.19*sin(.4*i)),t)
      for(let i=0;i<7;i++)play(run,.029,q*(1.1-.031*i),.585+i*.046)
      return
    }
    if(name==='nuthatch'){
      let p=0
      const yank=sample('nuthatch.yank',.18,(t,w)=>{
        p+=(1060+277*sin(3*t)+42*w)/24000
        return (.57*sin(p)+.35*sin(2*p)+.25*sin(3*p)+.12*w)*one(t*60)*one((.18-t)*17)
      })
      for(let i=0;i<4;i++)play(yank,.066,q*(1.05-.024*i),.271*i)
      return
    }
    if(name==='eagle'){
      // Short, thin whistles, with the second note trailing away.
      const whistle=chirp('eagle.whistle',2280,1490,.282,1.55,.024)
      play(whistle,.054,q);play(whistle,.036,q*.88,.327)
      return
    }
    if(name==='nutcracker'){
      // The nasal kraa bends down at the tip. The two sides of the
      // syrinx drift out of tune as the call starts to fray.
      let p=0,r=0,air=0
      const kraa=sample('nutcracker.kraa',.343,(t,w)=>{
        const u=t/.343,rate=646+91*sin(u*.58)-127*u*u+34*sin(46*t)+91*w
        p+=rate/24000
        r+=(1.046*rate+19*sin(8*t))/24000
        air+=.51*(w-air)
        const rasp=.18*sin(p)+.52*sin(2*p)+.28*sin(3*p)+.25*sin(3*r)+.14*sin(5*r)
        return (rasp+.46*air)*(.76+.22*sin(57*t))*one(t/.021)*one((.343-t)/.089)
      })
      play(kraa,.056,q);play(kraa,.043,q*.927,.464)
      return
    }
    if(name==='rosyfinch'){
      // A short metallic chirrup with a rattling upsweep.
      let p=0
      const chrr=sample('rosyfinch.chrr',.194,(t,w)=>{
        const u=t/.194
        p+=(2440+892*u+172*sin(t*29)+88*w)/24000
        return (.77*sin(p)+.24*sin(2*p)+.14*w)*(.69+.31*sin(32*t))*one(t/.024)*one((.194-t)/.045)
      })
      play(chrr,.037,q);play(chrr,.029,q*1.057,.388)
      play(chirp('rosyfinch.zip',3590,2580,.088,.93,.074),.017,q,.557)
      return
    }
    if(name==='raven'){
      // A resonant, hollow cronk. The throat closes abruptly, leaving
      // the low fundamental ringing after the gravel in the attack.
      let p=0,n=0,wobble=0
      const cronk=sample('raven.cronk',.416,(t,w)=>{
        const u=t/.416
        n+=.24*(w-n)
        wobble+=.033*(w-wobble)
        p+=(263+61*sin(u*.77)-86*u+168*wobble+19*sin(38*t))/24000
        const voice=.59*sin(p)+.42*sin(2*p)+.16*sin(3*p)
        const rasp=(.39*sin(4.022*p)+.17*sin(6*p)+.72*n)*(.56+.44*sin(43*t))
        return (voice+rasp*one((.343-t)/.124))*(.89+.11*sin(32*t))*one(t/.021)*one((.416-t)/.172)
      })
      play(cronk,.071,q);play(cronk,.054,q*.878,.681)
      return
    }
    if(name==='harlequin'){
      // Very high, almost mouse-like squeaks over fast water.
      let p=0
      const squeak=sample('harlequin.squeak',.137,(t,w)=>{
        const u=t/.137
        p+=(1830+896*sin(.52*u)+475*u+52*sin(t*41)+104*w)/24000
        return (.73*sin(p)+.27*sin(2*p)+.095*w)*one(t/.014)*one((.137-t)/.059)
      })
      play(squeak,.033,q);play(squeak,.029,q*1.11,.155);play(squeak,.022,q*.859,.543)
      return
    }
    if(name==='bufflehead'){
      // Quiet and low in the water, a few short breathy notes.
      let p=0,n=0
      const grunt=sample('bufflehead.grunt',.214,(t,w)=>{
        n+=.31*(w-n)
        p+=(488+124*sin(t*3.6)-431*t+134*w)/24000
        return (.55*sin(p)+.24*sin(2*p)+.17*sin(4*p)+.65*n)*
          (.81+.18*sin(t*26))*one(t/.036)*one((.214-t)/.134)
      })
      play(grunt,.063,q);play(grunt,.051,q*.925,.208);play(grunt,.033,q*.854,.489)
      return
    }
    if(name==='tanager'){
      // Husky, separated pairs of slurred syllables.
      function phrase(key,length,low,range){
        let p=0
        return sample(key,length,(t,w)=>{
          p+=(low+range*sin(.53*t/length)+91*sin(61*t)+193*w)/24000
          return (.75*sin(p)+.24*sin(2*p)+.13*w)*(.79+.19*sin(56*t))*
            one(t/.018)*one((length-t)/.052)
        })
      }
      const up=phrase('tanager.up',.167,1590,861)
      const low=phrase('tanager.lo',.134,2590,-816)
      play(up,.043,q);play(low,.035,q,.149)
      play(low,.04,q*1.12,.432);play(up,.039,q*1.11,.577)
      play(up,.041,q*.936,.984);play(low,.032,q*.873,1.129)
      return
    }
    if(name==='bluebird'){
      // A rounded, fluty phew with almost no upper harmonics.
      let p=0
      const phew=sample('bluebird.phew',.321,(t,w)=>{
        const u=t/.321
        p+=(2190+169*sin(.96*u)-704*u+13*sin(t*16)+16*w)/24000
        return (sin(p)+.062*sin(2*p)+.027*w)*one(t/.052)*one((.321-t)/.182)
      })
      play(phew,.033,q);play(phew,.022,q*.89,.569)
      return
    }
    if(name==='pileated'){
      // A deep roll on a hollow snag slows and softens at the end.
      // The bark behind it rises, then breaks sharply down.
      const knock=sample('pileated.wood',.117,(t,w)=>
        (.48*w+.37*sin(1873*t))*env(t,.0003,.004)+
        (.64*sin(387*t)+.37*sin(659*t)+.25*sin(1253*t))*env(t,.0013,.017)+
        .37*sin(237*t)*env(t,.00087,.028))
      for(let i=0;i<11;i++)play(knock,.103*(1-.038*i),q*(1+.025*sin(i*.41)),i*.061+i*i*.00132)
      let p=0
      const kik=sample('pileated.kik',.149,(t,w)=>{
        p+=(849+521*sin(t*3.86)+137*w)/24000
        return (.38*sin(p)+.48*sin(2*p)+.2*sin(3*p)+.18*w)*one(t/.016)*one((.149-t)/.062)
      })
      play(kik,.042,q,.871);play(kik,.039,q*1.084,1.013)
      return
    }
    if(name==='ptarmigan'){
      let p=0,n=0
      const cluck=sample('ptarmigan.cluck',.195,(t,w)=>{
        p+=(416+98*sin(t*4.1)-1840*t+105*w)/24000
        n+=.39*(w-n)
        return (.25*sin(p)+.48*sin(2*p)+.26*sin(4*p)+.51*n)*one(t*52)*one((.195-t)*9)
      })
      play(cluck,.087,q);play(cluck,.069,q*1.13,.16);play(cluck,.064,q*.91,.461)
      return
    }
    if(name==='osprey'){
      const alarm=chirp('osprey.peep',1970,1210,.305,1.38,.025)
      for(let i=0;i<4;i++)play(alarm,.057,q*(1+i*.018),.413*i)
      return
    }
    if(name==='hummingbird'){
      const zip=sample('rufous.wing',.72,(t,w)=>
        (.33*sin(52*t+1.4*sin(t))+.17*sin(107*t)+.29*w)*(.7+.3*sin(t*51))*one(t*4)*one((.72-t)*4))
      play(zip,.069,q)
      const tick=chirp('rufous.tick',5510,3260,.054,.41,.24)
      for(let i=0;i<4;i++)play(tick,.029,q*(.96+.04*i),i*.092+.37)
      return
    }
    if (name==='jay') {
      let ph=0, air=0;
      const scold=sample('jay',.293,(t,w)=>{
        air+=.56*(w-air);
        ph+=(842+205*sin(2.86*t)+95*sin(51*t)+96*w)/24000;
        return (.38*sin(ph)+.57*sin(2.06*ph)+.26*sin(3.01*ph)+air)*
          (.74+.24*sin(45*t))*one(t/.025)*one((.293-t)/.13);
      });
      play(scold,.064,q);
      play(scold,.054,q*.941,.361);
    } else if(name==='chickadee') {
      const fee=chirp('fee',3492,3086,.335,.54,.016);
      const bee=chirp('bee',2780,2750,.288,1,.012);
      play(fee,.036,q);
      play(bee,.044,q,.404);
      play(bee,.031,q*.998,.621);
    } else if(name==='robin') {
      const lift=chirp('robinUp',1450,2900,.179,1.6,.028);
      const fall=chirp('robinDown',2770,1610,.201,.48,.035);
      for(const [i,t] of [0,.154,.493,.67,1.021].entries())
        play(i%2?fall:lift,.046,q*[.91,1.03,1.13,1.19,.95][i],t);
    } else if(name==='flicker') {
      const wick=chirp('wick',920,2130,.104,.49,.21);
      for(let i=0;i<7;i++) play(wick,.043,q*(.86+.033*i),.161*i);
    } else if(name==='kingfisher') {
      const trill=chirp('rattle',2941,1287,.057,.68,.4);
      for(let i=0;i<14;i++)
        play(trill,rnd(.031,.049),q*(.96+.083*sin(i*.278)),i*.059+i*i*.00064);
    } else {
      const hoot=sample('owl',.39,t=>{
        const ph=308*t+1.46*sin(t*1.49);
        return (sin(ph)+.26*sin(ph*2)+.08*sin(ph*3))*Math.sin(Math.PI*t/.39)**1.6;
      });
      for(const [i,t] of [0,.26,.905,1.415].entries())
        play(hoot,i===0 ? .053 : .077,q*[1.65,1.19,.994,.928][i],t);
    }
  }
  function bubble() {
    return sample('bubble',.089,(t,w)=>
      (.66*sin(512*t+2086*t*t)+.19*w)*env(t,.0011,.014));
  }
  function waterFx(name,v,play) {
    const stroke=name==='swim', scoop=name==='land';
    const small=!stroke && !scoop && v<.49;
    const q=rnd(.89,1.14)*(small ? 1.84 : stroke ? 1.29 : 1);
    const wash=rub('wash',.236,.024,.011,.124);
    play(wash,stroke ? .151 : .252,q);
    if(!stroke) {
      play(chirp('plonk',197,88,.085,.67,.26),.104,q);
      play(rub('spray',.603,.142,.038,.118),.115,q,.031);
    }
    if(stroke||scoop) play(wash,.114,q*1.31,stroke ? .239 : .109);
    for(let i=0;i<(stroke?5:11);i++)
      play(bubble(),rnd(.022,.064),rnd(.54,2.3)*q,rnd(.01,stroke ? .42 : .337)/q);
    if(scoop) {
      play(knock('maple',533,.0135),.077,.727,.182);
      play(tine(),.052,1.5,.219);
      play(tine(),.048,2,.328);
    }
  }
  function footfall(s,paw,dock,play) {
    const rate=rnd(.86,1.13)*(paw ? 1.49 : 1), vol=paw ? .48 : 1;
    if (dock) {
      play(knock('planks',149,.043),vol*.123,rate);
      play(knock('maple',533,.0135),vol*.069,rate*.84,.054);
      return;
    }
    // Loose grains scatter just after the boot compresses the snow. The
    // paw is lighter, shorter and slightly higher in pitch.
    const surface=window.AlpineAir?.surface(s.room,paw);
    if(surface==='snow'){
      const pack=rub('powder',.112,.017,.011,.076);
      const ice=rub('iceGrain',.57,.117,.002,.018);
      play(pack,.306*vol,rate);
      play(pack,.126*vol,rate*.58,.022);
      play(rub('snowShear',.36,.032,.027,.06),.123*vol,rate*1.18,.058);
      for(let i=0;i<(paw?4:8);i++)play(ice,vol*rnd(.036,.071),rate*rnd(.64,1.56),rnd(.006,.117));
      return;
    }
    const gravel=surface==='scree'||s.room==='yard'||s.room==='station'||s.room==='shed', shore=['lake','spring','island','camp'].includes(s.room);
    const bed=rub('moss',.178,.013,.005,.054);
    play(bed,.218*vol,rate);
    play(bed,.102*vol,rate*1.38,.063);
    const grit=rub('gritStep',.71,.156,.001,.012);
    for(let i=0;i<(gravel?7:3);i++)
      play(grit,vol*(gravel ? .089 : .057),rate*rnd(.57,1.27),rnd(0,.11));
    if(gravel) play(knock('stone',889,.006),vol*.044,rate*.61,.065);
    if(!gravel&&!shore) play(rub('bracken',.43,.11,.014,.073),vol*.119,rate*.87,.036);
    if(shore||s.rain>.49) play(rub('wash',.236,.024,.011,.124),vol*.102,rate*1.58,.022);
  }
  // The tire deforms over packed dirt. Short, irregular grains sit above
  // a continuous low swish. Build this material once and vary the wheel
  // speed smoothly, even when the view drops a frame.
  let bicycle = null, treadQueued = false;
  function tread() {
    let tire=0, grain=0, bottom=0, pressure=.5, fleck=0;
    return sample('packedEarth',3.27,(t,w)=>{
      tire+=.116*(w-tire);
      bottom+=.016*(tire-bottom);
      grain+=.38*(w-grain);
      if (w>.998) fleck=rnd(.18,.84);
      if (w<-.9993) pressure=rnd(.32,1);
      fleck*=.994;
      return (tire-bottom)*(.57+.49*pressure)+(grain-tire)*(.091+fleck);
    });
  }
  function rolling() {
    const bed=gain(1,effects), air=gain(0,ambience);
    const surface=gain(0,pan(.036,bed));
    const wheel=padLoop(tread(),surface,.72,rnd(0,2.9));
    const streams=[wheel];
    for (const i of [0,1]) {
      const hiss=low(712+i*153,pan(i?.49:-.49,air));
      streams.push(padLoop(materials['air'+i],hiss,.78+i*.09,rnd(1,2.6)));
    }
    return {bed,air,surface,wheel,streams,time:c.currentTime,deck:false,hub:0,joint:0,rear:false,pedal:0};
  }
  // Speed is in trail pixels per second. The freehub has 18 teeth per
  // wheel revolution. Front and rear tires cross timber joints 95px apart.
  // Keep the timbre fixed, changing the interval between impacts.
  function cycle(speed,power=0,brake=0,bridge=false) {
    if (!c || c.state==='closed') return;
    if (!Number.isFinite(speed) || roomState.muted || roomState.paused || document.hidden) {
      if (!bicycle) return;
      const {bed,air,streams}=bicycle;
      bicycle=null;
      level(bed,0,.005); level(air,0,.005);
      streams.forEach((src,i)=>{
        src.onended=()=>{
          src.disconnect();
          if (!i) { bed.disconnect(); air.disconnect(); }
        };
        src.stop(c.currentTime+.034);
      });
      return;
    }
    if (!bicycle) {
      if (speed<.5) return;
      bicycle=rolling();
    }
    const r=bicycle, now=c.currentTime, dt=clip(now-r.time,0,.075);
    const pace=one(speed/321), coast=one(1-power), drag=one(brake);
    const stride=pace*321*dt;
    r.time=now;
    r.pedal+=stride*(1-coast)/32;
    const load=.77+.23*pace+.37*drag-.16*coast+.065*(1-coast)*Math.sin(r.pedal);
    level(r.air,.035*pace*pace,.126);
    level(r.surface,(bridge?.021:.081)*Math.sqrt(pace)*load,.046);
    move(r.wheel.playbackRate,.51+.55*pace,.053);
    r.hub-=stride;
    const ahead=d=>.006+clip(dt+d/Math.max(1,speed),0,dt);
    while (r.hub<0) {
      if (coast>.16 && roomState.fx) {
        const pawl=sample('freehub',.033,(t,w)=>
          (.52*sin(1654*t)+.22*sin(3160*t)+.41*w)*env(t,.00017,.0027));
        hit(pawl,rnd(.036,.054)*coast*Math.sqrt(pace),rnd(.96,1.04),-.12,ahead(r.hub),r.bed);
      }
      r.hub+=32*TAU/18;
    }
    if (bridge&&!r.deck) {r.joint=0;r.rear=false;}
    r.deck=bridge;
    if (!bridge) return;
    r.joint-=stride;
    while (r.joint<0) {
      const wood=sample('trestleBoard',.18,(t,w)=>
        (.53*sin(156*t)+.32*sin(367*t)+.13*sin(638*t))*env(t,.0016,.027)+
        (.25*sin(723*t)+.36*w)*env(t,.00035,.005));
      hit(wood,(r.rear?.043:.064)*Math.sqrt(pace),rnd(.92,1.12),r.rear?-.14:.14,ahead(r.joint),r.bed);
      // 95 modulo the 76px expansion joint spacing is 19.
      r.joint+=r.rear?57:19;
      r.rear=!r.rear;
    }
  }
  // A short breaking wave. The hiss is strongest on the incoming crest,
  // then a scatter of shrinking bubbles rings out between the stones.
  function wave(take) {
    let body=0, air=0, sub=0, ph=0, freq=0, ring=0, decay=0;
    return sample('wave'+take,1.73,(t,w)=>{
      air += .34*(w-air);
      body += .094*(air-body);
      sub += .014*(body-sub);
      if (Math.random() < .0015) {
        freq=rnd(280,1680)/24000;
        ring=rnd(.07,.27);
        decay=rnd(.991,.998);
        ph=0;
      }
      ph+=freq; freq=Math.min(.17,freq*1.00067); ring*=decay;
      const crest=one(t/.235)*one((1.73-t)/1.28);
      const texture=.72+.13*sin(4.3*t)+.11*sin(11*t);
      return ((body-sub)*1.66*texture+(air-body)*.32*crest+ring*sin(ph))*crest;
    });
  }
  function outdoors(s,now,day) {
    const wet=one(s.rain);
    if (['lake','spring','camp','island','boathouse'].includes(s.room) && now>=deadlines.lap) {
      const p=rnd(-.84,.84), q=rnd(.73,1.18);
      hit(wave(Math.floor(rnd(0,3))),.105+.018*wet,q,p,0,tracks.shore);
      if (wet>.05) {
        for(let i=0;i<4;i++)
          hit(bubble(),.008*wet,rnd(1.49,3.41),rnd(-.85,.85),i*.14,tracks.shore);
      }
      deadlines.lap=now+rnd(.58,.91)/q;
    }
    if (now>=deadlines.branch) {
      // One gust passes through two crowns before reaching the forest floor.
      const p=rnd(-.92,.92), amount=(.79+.21*day)*(1-.54*wet);
      const crown=rub('crown',.21,.058,.23,.49);
      hit(crown,.116*amount,rnd(.76,1.02),p,0,tracks.woods);
      hit(crown,.096*amount,rnd(.93,1.3),-p,.78,tracks.woods);
      if (Math.random()<.42) {
        const twig=knock('twig',476,.018);
        hit(twig,.029,rnd(.87,1.12),p,.39,tracks.woods);
        hit(twig,.017,rnd(.53,.68),p,.437,tracks.woods);
      }
      deadlines.branch=now+rnd(3.3,7.8);
    }
    if (s.room==='yard' && s.charging && now>=deadlines.cable) {
      let a=0;
      const p=clip((401-s.x)/460,-.69,.69);
      hit(sample('chargeFan',2.4,(t,w)=>{
        a+=.092*(w-a);
        return (a+.19*sin(120*t)+.09*sin(360*t))*Math.sin(Math.PI*t/2.4);
      }),.029,1,p,0,tracks.charger);
      deadlines.cable=now+1.2;
    }
  }
  // Seven-second flyby. Doppler shift, propeller beat and air move as
  // one through the shore return, which fades when you leave the lake.
  function seaplane(volume,direction) {
    const at=c.currentTime+.012, end=at+7;
    const sweep=pan(-.94*direction,tracks.shore);
    if (sweep.pan) sweep.pan.linearRampToValueAtTime(.94*direction,end);
    const master=gain(0,sweep);
    master.gain.setValueAtTime(0,at);
    master.gain.linearRampToValueAtTime(.28*volume,at+1.66);
    master.gain.linearRampToValueAtTime(volume,at+3.34);
    master.gain.linearRampToValueAtTime(.32*volume,at+4.91);
    master.gain.linearRampToValueAtTime(0,end);
    const prop=low(845,master);
    const air=c.createBufferSource();
    air.buffer=materials.air1;
    air.loop=true;
    air.connect(gain(.076,prop));
    air.start(at); air.stop(end);
    for(const [hz,amp] of [[69,.015],[103.5,.014],[138,.009],[207,.008],[212,.004],[345,.004]]) {
      const osc=c.createOscillator();
      osc.frequency.setValueAtTime(hz*1.119,at);
      osc.frequency.linearRampToValueAtTime(hz*1.057,at+2.74);
      osc.frequency.linearRampToValueAtTime(hz*.935,at+4.23);
      osc.frequency.linearRampToValueAtTime(hz*.883,end);
      osc.connect(gain(amp,prop));
      osc.start(at); osc.stop(end);
    }
    air.onended=()=>{prop.disconnect();master.disconnect();sweep.disconnect();};
  }
  // The little membrane buckles in fast bursts. Two narrow resonances colour
  // the noise, with a slight pitch fall near the end of each long call.
  function cicadas() {
    let a=0, b=0, x=0, y=0, pulse=0;
    const insect=sample('cicada',2.45,(t,w)=>{
      const phrase=t/2.45;
      const fall=one((phrase-.62)*2.64);
      const beat=sin(t*2.14+.082*sin(t*3.12));
      pulse+=(86+6*beat-17*fall)/24000;
      const clicks=(.68+.32*sin(pulse)+.11*sin(2*pulse))*w;
      const z=clicks+1.226*a-.941*b;
      const r=clicks+.949*x-.868*y;
      b=a; a=z; y=x; x=r;
      const swell=Math.min(1,phrase*4.7,(1-phrase)*3.5);
      return (.266*z+.15*r)*swell*(.78+.22*beat);
    });
    const left=rnd(-.78,-.32), right=rnd(.24,.8);
    const call=(g,rate,p,t)=>hit(insect,g,rate,p,t,tracks.cicadas);
    call(.012,rnd(.92,1.01),left,0);
    call(.011,rnd(1.07,1.2),right,rnd(.43,.81));
    call(.009,rnd(1.01,1.1),left+.23,1.89);
    call(.008,rnd(.87,.97),right-.18,2.45);
    // A shorter, answering trill, sometimes just one isolated syllable.
    if (Math.random()<.64) call(.009,rnd(.94,1.09),left,rnd(4.16,5.12));
  }
  // One distant electric local. The game chooses when it appears. The sweep,
  // descending traction pitch and wheel pairs share a single envelope.
  function train(volume, balance) {
    const now=c.currentTime+.016, end=now+8.45;
    const across=pan(balance-.48,tracks.rail);
    if (across.pan) across.pan.linearRampToValueAtTime(clip(balance+.48,-1,1),end);
    const pass=gain(0,across);
    pass.gain.setValueAtTime(0,now);
    pass.gain.linearRampToValueAtTime(.44*volume,now+1.76);
    pass.gain.linearRampToValueAtTime(volume,now+3.93);
    pass.gain.linearRampToValueAtTime(.41*volume,now+6.14);
    pass.gain.linearRampToValueAtTime(0,end);
    const rumble=low(372,gain(.135,pass));
    const wheels=c.createBufferSource();
    wheels.buffer=materials.air0;
    wheels.loop=true;
    wheels.playbackRate.value=.85;
    wheels.connect(rumble);
    wheels.start(now);
    wheels.stop(end);
    for (const [hz,amp] of [[97,.014],[194,.009],[291,.006],[473,.003]]) {
      const motor=c.createOscillator();
      motor.frequency.setValueAtTime(hz*1.041,now);
      motor.frequency.linearRampToValueAtTime(hz*1.024,now+3.14);
      motor.frequency.linearRampToValueAtTime(hz*.976,now+4.77);
      motor.frequency.linearRampToValueAtTime(hz*.953,end);
      motor.connect(gain(amp,pass));
      motor.start(now); motor.stop(end);
    }
    let rust=0;
    const joint=sample('railJoint',.41,(t,w)=>{
      rust+=.156*(w-rust);
      return (.64*sin(135*t)+.41*sin(277*t)+1.8*rust)*env(t,.002,.047)
        +(.32*sin(683*t)+.28*w)*env(t,.001,.017);
    });
    for (let car=0;car<6;car++) {
      const time=1.34+car*.94;
      for (const dt of [0,.111,.684,.794])
        hit(joint,rnd(.041,.065),rnd(.91,1.09),0,time+dt,pass);
    }
    wheels.onended=()=>{ pass.disconnect(); across.disconnect(); };
  }
  // Irregular mechanical and water sounds indicate the size of the space.
  // Schedule small gestures, never an uninterruptible loop across a door.
  let lastSpace='',nextSpace=0
  function details(s,now){
    if(lastSpace!==s.room){lastSpace=s.room;nextSpace=now+rnd(.46,1.43)}
    if(now<nextSpace)return
    nextSpace=now+rnd(4,8)
    const near=(u,r=410)=>1/(1+Math.abs(s.x-u)/r)
    const tap=(b,x,v,q=1,t=0)=>hit(b,v*near(x),q,clip((x-s.x)/680,-.86,.86),t,ambience)
    switch(s.room){
      case 'passage':{
        // A drip with early reflections off the tiled vault and a faint
        // ring from one of the pipes. The recorder hears the whole space.
        const splat=sample('reservoir',.57,(t,w)=>
          (.53*sin(375*t+10790*t*t)+.26*w)*env(t,.001,.019)+.37*sin(996*t)*env(t,.006,.072)+.18*sin(251*t)*env(t,.003,.132))
        const hz=rnd(.74,1.24),x=rnd(80,895)
        tap(splat,x,.24,hz)
        tap(splat,960-x,.084,hz,.069)
        tap(splat,433,.053,hz,.14)
        if(Math.random()<.35)tap(splat,x,.116,hz*1.06,.43)
        nextSpace=now+rnd(2.2,6.7)
        break
      }
      case 'lake':case 'island':case 'boathouse':case 'camp':{
        // Boat hardware taking up the slack, followed by water under the planks.
        const slip=s.room==='boathouse',x=slip?526:s.room==='island'?145:s.room==='camp'?78:275
        const cleat=knock('cleat',205,.047)
        tap(cleat,x,slip?.049:.024,rnd(.81,1.17))
        tap(cleat,x,.016,1.43,.107)
        tap(wave(1),x,slip?.11:.061,rnd(.72,1.23),.28)
        nextSpace=now+rnd(4.7,12.4)
        break
      }
      case 'glasshouse':case 'deck':case 'kitchen':{
        if(s.room==='deck'&&s.rain<.12&&!s.air?.dew)break
        const drop=sample('glassDrop',.24,(t,w)=>(.4*sin(696*t+7674*t*t)+.32*w)*env(t,.0007,.006)+.45*sin(965*t)*env(t,.001,.029))
        const x=s.room==='deck'?rnd(175,1810):s.room==='kitchen'?554:rnd(350,680)
        const vol=s.room==='kitchen'?.036:.064
        tap(drop,x,vol,rnd(.7,1.09))
        if(Math.random()<.54)tap(drop,x-10,vol*.53,rnd(.99,1.36),rnd(.11,.31))
        nextSpace=now+(s.room==='kitchen'?rnd(22,40):rnd(.88,3.67))
        break
      }
      case 'gameroom':case 'basement':case 'music':{
        if(!s.clock||s.room==='music'&&s.source!=='off')break
        // The movement in the clock, softer still on the floor below.
        const x=s.room==='music'?165:295
        const escapement=knock('escapement',607,.009)
        tap(escapement,x,.014,1)
        tap(escapement,x,.011,.824,.5)
        nextSpace=now+.975
        break
      }
      case 'summit':case 'station':{
        const span=sample('wire',1.46,(t,w)=>(.4*sin(209*t)+.21*sin(210.64*t)+.09*sin(417.2*t)+.2*w)*env(t,.162,.324))
        tap(span,165,.046,rnd(.96,1.055))
        tap(span,740,.022,1.49,.28)
        nextSpace=now+rnd(5.8,14.1)
        break
      }
    }
  }
  function scene(s, calling) {
    const now = c.currentTime-zero;
    const day = one(Math.min((s.minute-288)/75, (1180-s.minute)/103));
    const outside = ['lake','yard','trail','shed','meadow','halt','station','camp','spring','island','boathouse'].includes(s.room);
    const exposed = outside || s.room==='deck';
    // Keep sounds in their own spaces. The field tape records these
    // close sounds through the ambience bus, even with effects off.
    const home=['bed','kitchen','music'].includes(s.room)
    const quiet=['passage','basement','gameroom','carriage','summit','glasshouse'].includes(s.room)
    if(s.ambience>0) details(s,now)
    if(quiet)return
    const air = (exposed ? 1.83 : s.open ? 1.47 : .676)*(1-one(s.rain)*.954);
    if (outside && s.ambience>0) outdoors(s,now,day);
    if (calling>.085 && now>=deadlines.cicadas && s.ambience>0 && c.currentTime-(last.train??-10)>2.2) {
      cicadas();
      deadlines.cicadas=now+rnd(11.8,19.2);
      if (calling>.34 && now>=deadlines.cicadaCaption && s.volume>0) {
        s.caption?.('Cicadas in the trees');
        deadlines.cicadaCaption=now+55;
      }
    }
    if (day>.1 && s.ambience>0 && outsideCallDue(now)) {
      birds(.72*air*day);
      const morning=s.minute<535;
      deadlines.bird=now+(exposed ? rnd(12,24) : rnd(19,34))*(morning?1:1.32)*(1+one(s.rain));
    }
    if ((exposed || s.open) && now >= deadlines.leaves) {
      // Individual leaves catch the breeze in loose, panned clusters.
      const p = rnd(-.76,.76);
      const leaf = rub('leaf',.714,.286,.088,.243);
      for (let i=0;i<9;i++) {
        hit(leaf, air*rnd(.009,.027), rnd(.56,1.21), p+rnd(-.19,.19), i*.127+rnd(.0,.27), ambience);
      }
      deadlines.leaves = now + rnd(2.93,7.48);
    }
    if (now >= deadlines.cricket) {
      if (day<.94) {
        const p = rnd(-.93,.93), q = rnd(.88,1.15);
        const tick = chirp('cricket',3510,3610,.061,.5,.117);
        for (let i=0;i<5;i++)
          hit(tick,.008*air*(1-day)*rnd(.7,1.17),q,p,i*.073,ambience);
      }
      deadlines.cricket = now+rnd(.566,1.74);
    }
    if (home && s.fan && now >= deadlines.tick) {
      hit(knock('grille',293,.012),s.room==='bed' ? .019 : .005,rnd(.8,1.08),.48,0,ambience);
      deadlines.tick = now + 2;
    }
    if(s.air?.dew>.26&&exposed&&now>=deadlines.drip){
      const drip=sample('dripLeaves',.45,(t,w)=>(.51*sin(610*t+9429*t*t)+.32*w)*env(t,.0008,.009)+.59*sin(1357*t)*env(t,.003,.029));
      const x=rnd(-.82,.82)
      hit(drip,.083,rnd(.83,1.12),x,0,ambience)
      if(Math.random()<.4)hit(drip,.046,1.29,x,.157,ambience)
      deadlines.drip=now+rnd(1.4,5.1)/s.air.dew
    }
  }
  // Feedback for switches, menus, rewards and the tape transport stays
  // audible while recording. Keep it off the Field path, including tails.
  const uiFx = new Set(['cloth','page','tape','plug','chime','onMark','offMark',
    'bakeLow','bakeGood','bakeGreat']);
  function fx(name, amount=1, balance=0) {
    if (!c || c.state==='closed' || roomState.muted || roomState.paused || document.hidden) return;
    const now=c.currentTime;
    const hold = name==='paw' ? .067 : name==='step' ? .09 : name==='seaplane' ? 7 : .02;
    if (last[name]!==undefined && now-last[name] < hold) return;
    last[name]=now;
    const v=clip(amount,0,1.36), p=clip(balance,-1,1);
    const dest=uiFx.has(name)?controls:effects;
    const play=(b,g,q=1,t=0) => hit(b,g*v,q,p,t,dest);
    const sharp=() => knock('switch',674,.008);
    const wood=() => knock('maple',533,.0135);
    const thud=() => knock('pine',185,.031);
    const rustle=() => rub('fabric',.361,.059,.022,.112);
    const bell=() => sample('tag',.25,(t,w)=>(.73*sin(2023*t)+.41*sin(3104*t)+.31*sin(4202*t)+w*.22)*env(t,.00052,.042));
    const ratchet=()=>knock('ratchet',1596,.006);
    if ((name==='step'||name==='paw') && window.AlpineAir?.trail(roomState.room)) {
      const paw=name==='paw';
      footfall(roomState,paw,AlpineAir.surface(roomState.room,paw)==='planks',play);
      return;
    }
    if (name==='dockStep' || ((name==='paw'||name==='step') &&
        ['yard','trail','lake','shed','meadow','halt','station','island','spring','camp','boathouse'].includes(roomState.room))) {
      footfall(roomState,name==='paw',name==='dockStep'||
        (name==='paw'?roomState.dogDock:roomState.dock),play);
      return;
    }
    switch (name) {
      case 'seaplane':
        if(v && roomState.room==='lake' && roomState.ambience>0) seaplane(v,p<0?-1:1);
        break;
      case 'swallow': case 'egret': case 'loon': case 'dipper': case 'nuthatch': case 'osprey': case 'hummingbird': case 'eagle': case 'ptarmigan':
      case 'nutcracker': case 'rosyfinch': case 'raven': case 'harlequin':
      case 'bufflehead': case 'tanager': case 'bluebird': case 'pileated':
      case 'jay': case 'robin': case 'chickadee': case 'owl': case 'kingfisher': case 'flicker':
        fieldCall(name,(b,g,q=1,t=0)=>hit(b,g*v,q,p,t,ambience));
        deadlines.bird=Math.max(deadlines.bird,now-zero+rnd(11,20));
        break;
      case 'geese': {
        // Two notes that break upward, answered from along the line.
        let phase=0
        const honk=sample('goose.honk',.31,(t,w)=>{
          phase+=(t<.082?338:462-90*t+11*sin(t*56)+17*w)/24000
          return (sin(phase)+.71*sin(2*phase)+.62*sin(3*phase)+.27*sin(5*phase)+.07*w)*env(t,.013,.094)
        })
        for(const [t,q,g] of [[0,1,.071],[.37,.91,.052],[.62,1.12,.034],[1.09,.96,.057],[1.38,.86,.029]])
          hit(honk,g*v,q,clip(p-.35+.19*t,-1,1),t,ambience)
        break;
      }
      case 'shutter':
        play(sharp(),.117,1.21);
        play(wood(),.104,.91,.022);
        play(rub('curtain',.62,.131,.006,.029),.104,1,.031);
        play(sharp(),.084,.74,.108);
        break;
      case 'skim': {
        const rate=rnd(.95,1.06)*(1.92-v);
        play(chirp('skim',468,187,.068,.76,.22),.162,rate);
        play(rub('skimWash',.45,.068,.002,.038),.138,rate);
        play(bubble(),.06,1.46*rate,.033);
        break;
      }
      case 'splash': case 'swim': case 'land':
        waterFx(name,v,play);
        break;
      case 'toss': case 'cast':
        play(rub('throw',.269,.033,.042,.089),.201,rnd(.93,1.16));
        play(rustle(),.113,1.39);
        if(name==='cast') {
          play(sharp(),.078,.88,.046);
          play(chirp('spool',925,258,.363,.66,.24),.031,1,.071);
          play(rub('line',.73,.219,.016,.136),.094,1,.109);
        }
        break;
      case 'nibble':
        play(bubble(),.093,rnd(1.55,1.97));
        play(bubble(),.041,1.18,.062);
        break;
      case 'bite':
        play(bubble(),.132,.57);
        play(bubble(),.094,.89,.048);
        play(rub('wash',.236,.024,.011,.124),.163,1.65);
        break;
      case 'hook':
        play(rub('line',.73,.219,.016,.136),.146,1.43);
        play(chirp('tighten',304,1243,.119,.92,.048),.061);
        play(ratchet(),.051,.77,.102);
        break;
      case 'reel':
        play(ratchet(),.056,rnd(.68,.78));
        play(ratchet(),.034,rnd(.89,1.03),.042);
        play(rub('gears',.32,.049,.002,.033),.078,.98,.005);
        break;
      case 'drag':
        // A slipping spool chatters faster than the hand crank.
        for(let j=0;j<6;j++)play(ratchet(),.038-j*.003,1.18-j*.062,j*(.028+.0028*j));
        play(sample('clutch',.524,t=>
          (.8+.2*sin(34*t))*sin(693*t+6*sin(t*2.1))*Math.sin(Math.PI*t/.524)),.029,rnd(.87,1.05));
        play(rub('line',.73,.219,.016,.136),.102,.94);
        break;
      case 'snap':
        play(sharp(),.128,1.32);
        play(chirp('slack',1578,179,.127,.39,.09),.066);
        play(rub('line',.73,.219,.016,.136),.113,1.36);
        break;
      case 'bounce':
        play(sample('feltBall',.146,(t,w)=>
          ((.74*sin(211*t+.81*sin(t*7))+.29*sin(531*t))*env(t,.001,.026)+
            .46*w*env(t,.0008,.005))),.159,rnd(.938,1.168));
        break;
      case 'shake':
        for(let i=0;i<8;i++) {
          const u=i*.088;
          play(rustle(),.115,rnd(1.71,2.31),u);
          if(i%2===0) play(bell(),.032,rnd(.88,1.26),u+.014);
          play(bubble(),.025,rnd(1.55,3.11),u+.018);
        }
        break;
      case 'bikeBell': {
        const dome=sample('bicycle',1.54,t=>
          ((.68*sin(1358*t)+.32*sin(1362.4*t))*env(t,.001,.298)+
            (.31*sin(2886*t)+.27*sin(4193*t))*env(t,.00062,.089)));
        play(sharp(),.078,.87);
        play(dome,.068,1,.008);
        play(dome,.056,1.005,.144);
        break;
      }
      case 'pedal':
        play(rub('gears',.32,.049,.002,.033),.069,.73);
        for(let i=0;i<9;i++) play(ratchet(),.048-i*.003,rnd(.88,1.11),i*.034+i*i*.002);
        break;
      case 'chargeIn': case 'chargeOut': {
        const into=name==='chargeIn';
        play(rustle(),.114,.94);
        play(thud(),.132,.91,into ? .084 : .029);
        play(sharp(),.13,.74,into ? .103 : 0);
        play(wood(),.085,.88,.181);
        play(tine(),.056,into?1:1.336,.226);
        play(tine(),.059,into?1.336:1,.358);
        break;
      }
      case 'train':
        if (v && roomState.ambience>0) train(v,p);
        break;
      case 'step': {
        const tile = roomState.room==='kitchen';
        const q=rnd(.84,1.07)*(tile?1.27:1);
        let n=0;
        const heel=sample('barefoot',.277,(t,w)=>{
          n += .067*(w-n);
          return (n*3+sin(97*t)*.24+sin(187*t)*.14)*env(t,.007,.039);
        });
        play(heel,tile ? .164 : .155,q);
        play(heel,.065,q*1.35,rnd(.059,.085));
        play(rustle(),tile ? .062 : .036,q*1.31,.026);
        if(roomState.room==='deck') play(thud(),.081,q*.95);
        break;
      }
      case 'paw':
        play(sharp(),.035,rnd(.71,1.31));
        play(sharp(),.027,rnd(.7,1),.068);
        break;
      case 'tag': case 'leash':
        play(bell(),.031,rnd(.92,1.07));
        play(bell(),.029,1.191,.045);
        if(name==='leash') play(wood(),.062,.85,.161);
        break;
      case 'pet': case 'breath':
        play(rustle(),.096,.776);
        play(rustle(),.073,.834,.274);
        play(rub('sniff',.23,.077,.027,.084),.093,1.5,.49);
        if(name==='pet') play(bell(),.02,.8,.261);
        break;
      case 'yip':
        play(sample('woof',.34,(t,w)=>{
          const ph=399*t+14*sin(1.65*t-.17);
          return (sin(ph)+.47*sin(2.03*ph)+.42*sin(3*ph)+.14*w)*env(t,.018,.066);
        }),.118,rnd(.93,1.12));
        break;
      case 'duck':
        play(rustle(),.075);
        play(chirp('squeak',752,1450,.122,1.2,.081),.087,.9,.022);
        play(chirp('release',1630,629,.174,.426,.054),.074,.94,.135);
        break;
      case 'whistle':
        play(chirp('call1',768,1250,.233,.52,.011),.079);
        play(chirp('call2',1248,756,.32,1.6,.013),.067,1,.22);
        break;
      case 'bird':
        birds(2.65*v,p,ambience);
        deadlines.bird=Math.max(deadlines.bird,now-zero+rnd(11,20));
        break;
      case 'water':
        play(rub('sprinkle',.545,.083,.144,.58),.132,.877);
        for(let i=0;i<18;i++) drip(v*rnd(.28,.83),p,.082*i+rnd(.02,.087));
        break;
      case 'sip':
        play(rub('sip',.272,.085,.068,.153),.164,1.21);
        play(chirp('gulp',204,326,.16,.63,.17),.045,1,.232);
        play(rustle(),.037,.766,.468);
        break;
      case 'chime': {
        const tube = sample('tube',2.2,t=>(sin(587.33*t)+.45*sin(1178*t)+.12*sin(2912*t))*env(t,.011,.48));
        play(tube,.061);
        play(tube,.044,1.5,.164);
        play(tube,.031,1.26,.479);
        break;
      }
      case 'kettle':
        play(wood(),.123,.66);
        play(rub('steam',.682,.119,.197,.604),.134,.845);
        play(chirp('tea',667,1081,1.82,.36,.1),.041,1,.238);
        play(sharp(),.075,.841,1.96);
        break;
      case 'thunder': {
        // Distant thunder, three overlapping banks of low, diffuse noise.
        // Keep this on the field bus so a storm can become a cassette.
        let lo=0,floor=0,body=0
        const bank=sample('thunderhead',5.8,(t,w)=>{
          lo+=.036*(w-lo);floor+=.006*(lo-floor);body+=.087*(w-body)
          const chorus=.67+.14*sin(1.39*t)+.12*sin(2.76*t)+.09*sin(4.1*t)
          const after=t<.88?0:env(t-.88,.19,1.08)
          return ((lo-floor)*2.5*chorus+.28*body)*(env(t,.035,.89)+after*.79)*one(5.8-t)
        })
        hit(bank,v*.74,rnd(.86,1.04),p,0,ambience)
        hit(bank,v*.31,rnd(.65,.79),-.44*p,.41,ambience)
        break
      }
      case 'pop':
        play(sharp(),.1,1.19);
        play(thud(),.12,1.45,.05);
        play(bell(),.047,.59,.06);
        play(wood(),.076,1.17,.24);
        break;
      case 'biscuit':
      case 'crunch':
        for(let i=0;i<6;i++) play(rub('crust',.084,.008,.018,.02),rnd(.075,.115),rnd(.74,1.44),.13+rnd(.018,.049)*i);
        break;
      case "kindle":
        play(rub("matchStrike",.28,.019,.13,.24),.21,1.28);
        play(rub("matchHead",.71,.12,.065,.32),.15,.8,.14);
        play(wood(),.042,1.45,.04);break;
      case "splitWood":
        play(wood(),.16,.86);play(wood(),.095,1.35,.085);
        play(rub("ash",.5,.04,.075,.098),.24,.9,.1);break;
      case "tearDough":
        play(rub("tug",.16,.015,.16,.067),.19);
        play(thud(),.1,1.31,.055);break;
      case 'stretch':
        play(thud(),.087,.83);
        play(rub('doughPull',.27,.023,.052,.143),.167);
        play(chirp('gluten',147,252,.236,.61,.048),.047);
        break;
      case 'onMark':
        play(wood(),.046,1.36);
        play(tine(),.069,2,.008);
        break;
      case 'offMark':
        play(wood(),.083,.75);
        play(thud(),.082,.91,.047);
        break;
      case 'wheel': {
        const rim=knock('steelWheel',1220,.023);
        play(rim,.064,rnd(.95,1.06));
        play(rub('rolling',.42,.064,.028,.086),.172);
        for(let i=0;i<6;i++) {
          play(rub('crumb',.52,.074,.001,.014),rnd(.06,.129),rnd(.76,1.39),i*.032);
        }
        play(rim,.045,.84,.156);
        play(wood(),.094,.69,.175);
        break;
      }
      case 'bakeLow': case 'bakeGood': case 'bakeGreat': {
        // Higher ratings resolve a little higher, sharing A with the oven bell.
        const notes=name==='bakeLow' ? [69,64] :
          name==='bakeGood' ? [62,66,69] : [62,66,69,76,74];
        notes.forEach((n,i)=>play(tine(),i===notes.length-1 ? .083 : .062,
          midiHz(n)/440,.061+[0,.095,.191,.326,.48][i]));
        break;
      }
      case 'pat': case 'topping': {
        const dough=name==='pat';
        const tap=sample('dough',.21,(t,w)=>{
          const ph=102*t+.84*(1-Math.exp(-t*65));
          return (.66*sin(ph)+.23*sin(2.36*ph))*env(t,.002,.031)+w*.19*env(t,.001,.012);
        });
        play(tap,dough ? .145 : .069,dough ? rnd(.88,1.14) : rnd(1.65,2.26));
        play(rub('flour',.43,.043,.006,.037),dough ? .16 : .071,rnd(.91,1.31));
        break;
      }
      case 'sauce':
        play(knock('spoon',738,.032),.053,rnd(.93,1.1));
        play(rub('passata',.19,.034,.013,.079),.224,rnd(.9,1.15),.039);
        drip(.7,p,.064);
        drip(.48,p,.118);
        break;
      case 'sprinkle': {
        const crumb=rub('crumb',.52,.074,.001,.014);
        for(let i=0;i<11;i++) play(crumb,rnd(.038,.09),rnd(.64,1.43),i*.024+rnd(0,.018));
        break;
      }
      case 'peel': case 'turn': {
        const lift=name==='peel', rate=lift ? rnd(.94,1.09) : rnd(1.58,1.97);
        play(wood(),lift ? .092 : .047,rnd(.68,.78));
        play(rub('firebrick',.42,.055,.055,.13),.142,rate,.018);
        play(rub('grit',.87,.38,.024,.09),.049,rate,.075);
        play(knock('rim',971,.029),lift ? .033 : .044,rnd(.9,1.1),.24/rate);
        break;
      }
      case 'oven': case 'sizzle':
        play(hearth(name),name==='oven' ? .145 : .052);
        break;
      case 'slice':
        play(rub('blade',.61,.08,.018,.086),.143,.92);
        for(let i=0;i<5;i++) play(rub('crumb',.52,.074,.001,.014),rnd(.07,.15),rnd(.54,1.3),i*.031+rnd(.001,.015));
        play(wood(),.099,.76,.172);
        break;
      case 'campBell': {
        // A cast bell on a timber crossbeam. A quieter second contact
        // comes as the clapper swings back under its own weight.
        const brass=sample('porchBell',2.6,t=>
          (.38*sin(261.7*t)+.61*sin(524.4*t)+.3*sin(525.7*t))*env(t,.0017,.46)+
          (.29*sin(628.4*t)+.21*sin(787.8*t))*env(t,.001,.29)+
          (.33*sin(1049*t)+.17*sin(1493*t)+.24*sin(2164*t))*env(t,.0007,.19));
        play(wood(),.067,.72);play(brass,.107,1,.026);play(brass,.043,.997,.252)
        break;
      }
      case 'bell':
        // A single brass timer strike, with two slightly beating modes.
        play(sharp(),.065,.66);
        play(sample('timerBell',1.74,t=>
          (.71*sin(880*t)+.29*sin(882.1*t))*env(t,.0017,.354)+
          (.34*sin(1968*t)+.21*sin(3275*t))*env(t,.0005,.111)),.077,1,.012);
        break;
      case 'mug':
        play(wood(),.083,.74);
        play(sample('china',.45,t=>(sin(1365*t)+.4*sin(2079*t)+.29*sin(3510*t))*env(t,.001,.071)),.064,rnd(.94,1.05));
        break;
      case 'appleBite':
        play(rub('snap',.09,.002,.02,.04),.14,1.1);
        for(let j=0;j<5;j++)play(rub('fruit',.069,.004,.013,.035),.093,rnd(.91,1.42),.03+j*.027);
        break;
      case 'iceBite':
        play(rub('wafer',.19,.025,.057,.043),.086,.95);
        play(rub('wafer',.19,.025,.057,.043),.059,1.16,.084);
        break;
      case 'fridgeOpen':
        play(thud(),.107,1.34);
        play(rub('doorSeal',.227,.012,.044,.109),.104,.91,.03);
        play(sharp(),.045,1.17,.086);
        break;
      case 'fridgeClose':
        play(thud(),.157,.79);
        play(sharp(),.052,1.1,.023);
        play(wood(),.041,.93,.088);
        break;
      case 'door': case 'slider': {
        const trail = name==='slider';
        const roll=sample('runner',.85,((a,b)=>(t,w)=>{
          a+=.155*(w-a);
          b+=.026*(a-b);
          return (a*.88+b*2.74+.032*w)*(.85+.16*sin(13*t))*Math.sin(t*Math.PI/.85);
        })(0,0));
        play(wood(),.13,.764);
        play(sharp(),.064,.865,.058);
        play(roll,.168,trail ? .91 : 1.34,.061);
        if(!trail) play(chirp('hinge',460,236,.36,.58,.4),.029,1,.182);
        play(thud(),.163,.97,trail ? .986 : .674);
        break;
      }
      case 'alarm': {
        const chime=sample('chime',1.31,t=>
          (sin(659.255*t)+.216*sin(1321*t)+.119*sin(1975*t))*env(t,.024,.301));
        play(chime,.098,.891);
        play(chime,.072,1.335,.381);
        break;
      }
      case 'cloth':
        play(rustle(),.081,.747);
        play(rustle(),.049,.963,.098);
        break;
      case 'paperGrip': {
        // Thumb slides up the fold. The two layers slip in little bursts.
        const fold=rub('paperFold',.78,.32,.0008,.007);
        play(rub('paperSlide',.48,.11,.014,.056),.081,rnd(.94,1.11));
        play(fold,.047,rnd(.84,.94),.018);
        play(fold,.069,rnd(.97,1.11),.035);
        play(fold,.031,rnd(.71,.83),.078);
        break;
      }
      case 'paperSweep': {
        // The sleeve leads the flick. Air builds as the forearm extends.
        const rate=.72+.34*v;
        play(rub('paperCuff',.31,.066,.008,.034),.13,rate);
        play(rub('paperArm',.16,.032,.024,.046),.48,rate,.004);
        break;
      }
      case 'paperRelease': {
        // A dry tick at the fingertips and a short, hollow snap as the
        // fold springs open. Closely spaced reflections come off each wing.
        const rate=.77+.29*v+rnd(-.035,.035);
        const snap=sample('paperSnap',.075,(t,w)=>
          (.76*w+.34*sin(1183*t)+.22*sin(2095*t))*env(t,.0003,.0038)+
          (.64*sin(287*t)+.43*sin(473*t)+.27*w)*env(t,.0008,.014));
        play(snap,.125,rate);
        play(snap,.039,rate*.68,.009);
        // Folded edges flutter in the slipstream. High frequencies die
        // away first, and the tail follows the sheet across the porch.
        let air=0,body=0;
        const rush=sample('paperAir',.55,(t,w)=>{
          air+=(.063+.27*Math.exp(-t*11))*(w-air);
          body+=.033*(air-body);
          const flap=1+.28*sin(29*t-19*t*t)+.13*sin(41*t);
          return (air-body)*flap*env(t,.004,.085);
        });
        hit(rush,.193*v,rate,-p*.52,.012);
        break;
      }
      case 'page':
        play(rustle(),.125,1.21);
        play(rustle(),.081,1.908,.122);
        play(wood(),.04,.579,.258);
        break;
      case 'plug':
        play(sharp(),.102,.93);
        play(wood(),.135,.826,.041);
        play(bell(),.019,.682,.023);
        break;
      case 'tape':
        play(thud(),.166,.925);
        play(sharp(),.124,.692,.066);
        play(wood(),.087,1.22,.104);
        play(rustle(),.073,.68,.051);
        break;
      case 'tick': case 'tock':
        play(knock('escapement',607,.009),.2,name==='tick'?1.06:.86);
        play(sharp(),.05,name==='tick'?1.4:1.1);
        break;
      case 'ratchet':
        play(ratchet(),.12,rnd(.94,1.07));
        play(wood(),.03,1.5,.004);
        break;
      case 'cuckoo': {
        // Two stopped wooden pipes, a falling third apart, each with a puff
        // of air from the little bellows.
        const pipe=(key,f)=>sample(key,.42,(t,w)=>(sin(TAU*f*t)+.16*sin(TAU*3*f*t)+.09*w)*Math.min(1,t/.025)*Math.min(1,Math.max(0,(.36-t)/.13)));
        play(pipe('cuckooHigh',784),.1);
        play(pipe('cuckooLow',622),.115,1,.36);
        play(wood(),.03,.8,.76);
        break;
      }
      case 'peg':
        play(knock('brass',968,.021),.191,rnd(.926,1.074));
        break;
      case 'disc':
        play(wood(),.216,rnd(.88,1.04));
        play(sharp(),.079,1.212,.008);
        break;
      case 'drop':
        play(thud(),.238,1.127);
        play(wood(),.144,.819,.103);
        play(wood(),.082,.663,.161);
        break;
      case 'flick':
        play(wood(),.156,1.173);
        play(rub('skim',.254,.01,.013,.098),.217,1.05,.019);
        break;
      case 'slide':
        play(rub('skim',.254,.01,.013,.098),.177,rnd(.857,1.13));
        break;
      case 'click':
      default:
        hit(sharp(),.086*v,rnd(.915,1.074),p,0,controls);
        hit(wood(),.052*v,.66,p,.029,controls);
    }
  }
  // The short parlor body has a resonant air cavity, top and back. Its
  // resonances stay put while the string pitches change with each chord.
  function woodMode(body, a, sr, hz, q, weight) {
    const w=TAU*hz/sr, k=Math.sin(w)/(2*q);
    const m=2*Math.cos(w)/(1+k), n=(k-1)/(1+k), drive=k/(1+k);
    let prev=0, older=0;
    for (let i=2;i<a.length;i++) {
      const y=drive*(a[i]-a[i-2])+m*prev+n*older;
      older=prev; prev=y;
      body[i]+=weight*y;
    }
  }
  // Fractional-delay plucked string, cached only for pitches actually played.
  function guitarTone(midi,position=.5) {
    // Near the saddle the reflection comes back sooner and cancels more
    // of the fundamental. Cache just three pick zones, including the
    // familiar middle voicing for older recordings and house sessions.
    const zone=position<.31?0:position>.68?2:1;
    const id='parlor'+midi+'/'+zone;
    if (materials[id]) return materials[id];
    const sr=18000, hz=midiHz(midi), period=sr/hz;
    const buf=c.createBuffer(1,3*sr,sr), a=buf.getChannelData(0);
    const length=Math.round(period), delta=period-length;
    const pick=Math.round(period*([.25,.16,.076][zone]+.009*(midi%7)));
    const width=[.178,.129,.067][zone];
    // A rounded pick stroke and its inverted reflection from the bridge.
    let prev=0;
    for (let i=0;i<length;i++) {
      const x=i/length;
      prev+=.51*(rnd(-1,1)-prev);
      const v=.091*prev+(x<width ? Math.sin(Math.PI*x/width)**2 : 0);
      a[i]+=v;
      a[(i+pick)%length]-=v;
    }
    // Plucking briefly tightens the string. Each trip along it sheds treble.
    const smooth=clip(.27*175/hz,.2,.51)+delta*delta;
    const loss=Math.exp(-1.16/hz);
    const tail=(smooth+delta)*.5*loss, front=(smooth-delta)*.5*loss;
    const mid=(1-smooth)*loss;
    let stretch=Math.min(.088,period*.00139);
    for (let i=length;i<a.length;i++) {
      const j=i-length;
      a[i]=(front+stretch)*a[j+1]+mid*a[j]+(tail-stretch)*a[j===0?length-1:j-1];
      stretch*=.9989;
    }
    // Short fingertip scrape and the first knock on the bridge.
    let release=.119;
    for (let i=0;i<sr*.06;i++) {
      prev+=.58*(rnd(-1,1)-prev);
      a[i]+=release*(prev+.42*sin(i*187/sr));
      release*=.995;
    }
    const wood=new Float32Array(a.length);
    woodMode(wood,a,sr,103,4,.61);
    woodMode(wood,a,sr,202,5,.9);
    woodMode(wood,a,sr,334,4,.55);
    woodMode(wood,a,sr,527,3,.53);
    woodMode(wood,a,sr,1361,2,.49);
    let energy=0, top=0;
    for (let i=0;i<a.length;i++) {
      a[i]=(.28*a[i]+wood[i])*Math.min(1,i/23,(a.length-i)/2200);
      energy+=a[i]*a[i];
      top=Math.max(top,Math.abs(a[i]));
    }
    const norm=Math.min(.136*Math.sqrt(a.length/energy),1.52/top);
    for (let i=0;i<a.length;i++) a[i]*=norm;
    return materials[id]=buf;
  }
  // The recorded guitar and the one in hand have separate sets of strings.
  // Schedule the stroke and the damping of the previous fret together.
  const activeStrings=new Set(),loopStrings=new Set();
  let stringMonitor;
  function onLoopPluck(fn) {
    stringMonitor=fn;
    return ()=>{ if (stringMonitor===fn) stringMonitor=null; };
  }
  function dampString(v, at) {
    if (v.fade<=at) return;
    v.fade=at;
    v.g.gain.cancelScheduledValues(at);
    if (v.at>=at) {
      v.g.gain.setValueAtTime(0,at);
      v.src.stop(at);
    } else {
      v.g.gain.setTargetAtTime(0,at,.009);
      v.src.stop(at+.055);
    }
  }
  function pluck(midi, velocity, index, at, loop=false, position=.5) {
    if (index==null) index=[45,50,55,59,64,Infinity].findIndex(hi=>midi<hi);
    const src=c.createBufferSource();
    const pitch=clip(Math.round(midi),40,69);
    src.buffer=guitarTone(pitch,position);
    src.playbackRate.value=clip(midiHz(midi)/midiHz(pitch),.6,1.9)*rnd(.9994,1.0006);
    const touch=pan(clip((midi-61)*.013,-.31,.31),instrument);
    const g=gain(one(velocity)*.283,touch);
    at=Math.max(c.currentTime,at||0);
    const v={src,g,index,at,fade:Infinity};
    src.connect(g);
    src.start(at);
    // Keep all queued strikes until their sources end. Muting between
    // two notes must cancel both, even when they use the same string.
    const strings=loop?loopStrings:activeStrings;
    for (const old of strings) if (old.index===index) {
      if (old.at>at) dampString(v,old.at);
      else dampString(old,at);
    }
    strings.add(v);
    src.onended=()=>{
      strings.delete(v);
      src.disconnect(); g.disconnect(); touch.disconnect();
    };
    if (loop) stringMonitor?.(index,velocity,at);
  }
  function palm(strings=activeStrings, at=c?.currentTime){
    if(c)for(const v of strings)if(v.at<=at||strings===activeStrings)dampString(v,at);
  }
  function strum(notes, when=0, stroke=false) {
    if (!c || document.hidden || roomState.paused || roomState.muted) return;
    // Prepare the chord before striking it so even a first-time chord
    // has its exact pick spacing, independent of the animation frame.
    for (const [midi,,,,position] of notes) guitarTone(midi,position);
    const at=Math.max(c.currentTime+.004,when);
    // A quick change of direction interrupts a scheduled chord. Leave
    // the strings already sounding alone until the pick reaches them.
    if(stroke)for(const v of activeStrings)if(v.at>at)dampString(v,at);
    for (const [midi,force,i,delay,position] of notes) pluck(midi,force,i,at+delay,false,position);
    return at;
  }
  function loopPluck(midi,velocity,index,at,position) {
    if(midi===0&&Number.isFinite(at)){palm(loopStrings,at);return}
    if (!c || document.hidden || roomState.paused ||
        !Number.isInteger(index) || index<0 || index>=6 ||
        ![midi,velocity,at].every(Number.isFinite)) return;
    pluck(midi,velocity,index,at,true,position);
  }
  function endPlucks() {
    for (const v of loopStrings) dampString(v,c.currentTime);
    stringMonitor?.(-1);
  }
  function note(midi, velocity=1, kind='synth') {
    if (!c || roomState.muted || roomState.paused || document.hidden || !Number.isFinite(midi)) return;
    if (kind==='guitar') return pluck(midi,velocity);
    if (kind==='bell' || kind==='fieldBell') {
      // Tuned brass. The wide pair in the crown beats as the rim decays.
      const bell=sample('signalCup',2.14,(t,w)=>
        (.41*sin(440*t)+.23*sin(441.23*t))*env(t,.0014,.48)+
        (.23*sin(1168*t)+.122*sin(1743*t))*env(t,.00068,.127)+
        (.164*w+.32*sin(371*t))*env(t,.00028,.0052));
      hit(bell,.32*clip(velocity,0,1.35),midiHz(midi)/440,0,0,kind==='fieldBell'?effects:instrument);
    }
  }
  // Each arranged LP wraps on a downbeat. Use the original score lengths
  // and the actual start of the Web Audio source, even after a lifted arm.
  const sideBeats = {ridge:96,switchback:80,orchard:72,cup:48,marmalade:96,afterhours:64,
    tide:64,nightbus:96,aurora:48,secondsun:64,firline:96,rings:64};
  function danceClock(s) {
    if (!c || c.state!=='running' || s.room!=='music' || s.muted || !s.volume || !s.music ||
        window.CedarLathe?.opened || window.Spools?.mixed()) return null;
    if (s.source==='vinyl' && platter?.src && platter.id===s.recordLoaded) {
      const {id,at,offset,buffer}=platter;
      if(c.currentTime<at) return null;
      const bpm=window.Records?.albums[id]?.record?.bpm||60*(sideBeats[id]||0)/buffer.duration||80;
      return {id:'lp:'+id,bpm,beats:(offset+c.currentTime-at)*bpm/60};
    }
    if (s.source==='fm') {
      if (s.discover.broadcast) return window.Summit?.clock(s) || null;
      if (relayAt!=null) return {id:'fm:relay',bpm:80,beats:Math.max(0,c.currentTime-relayAt)*80/60};
    }
    const b=window.CedarBeat;
    if (b?.running() && window.CedarLoops?.sounding()) {
      return {id:'band',bpm:b.bpm(),beats:b.position()/4};
    }
    return null;
  }
  function update(next) {
    Object.assign(roomState,next);
    if (c) mix();
  }
  function start() {
    if (!c) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return Promise.resolve(false);
      try { c = new Context({latencyHint:'interactive'}); }
      catch (_) { return Promise.resolve(false); }
      build();
      mix();
      ready = initLoops();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { cycle(); c.suspend().catch(()=>{}); }
        else c.resume().catch(()=>{});
        mix();
      });
    }
    if (c.state !== 'running' && !document.hidden) c.resume().catch(()=>{});
    return ready;
  }
  window.Sound = { danceClock, guitarTone,
    start, update, fx, note, strum, palm, loopPluck, endPlucks, onLoopPluck, cycle, fieldCall, relayBuffer:(id='relay')=>buffers[id], relayOffset:()=>relayAt==null?0:Math.max(0,c.currentTime-relayAt)%24, phase:()=>rack?.phase()||0,
    get rack() { return rack; }, get fieldBus() { return ambience; }, get effectsBus() { return effects; }, platterHead,
    liftNeedle, setNeedle, holdRecord:regrip, turnRecord, releaseRecord,
    get fieldInput() { return fieldInput; },
    get ctx() { return c; }, get bus() { return bus; }, get playbackBus() { return main; }, get musicBus() { return instrument; } };
})();
