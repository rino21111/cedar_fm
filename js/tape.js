/* Cedar FM • pocket recorder
   Records the game's stereo mix or just the acoustic environment.
   No microphone, uploads or background permission. */
(() => {
  'use strict';
  const seconds = 30, count = 3, names = ['Window seat', 'Rain on cedar', 'After hours'];
  const colors = ['#ed9458', '#9dc4ab', '#f1c568'];
  const slots = Array(count).fill(null);
  const shelfListeners = new Set();
  const shelfChanged = () => {
    for (const refresh of shelfListeners) {
      try { refresh(); } catch (e) { console.warn('Journal refresh failed', e); }
    }
  };
  const n2 = x => String(x).padStart(2, '0');
  const clock = t => Math.floor(t / 60) + ':' + n2(Math.floor(t % 60));
  const title = i => slots[i]?.name || state.drafts?.[i] || autoTitle(i);
  const audio = () => window.Sound;
  const now = () => audio()?.ctx?.currentTime || 0;
  let state = {}, api, db, ready, deck, capture, player, busy = false;
  let selected = 0, confirming = false, installed, initialized = false;
  let alarmRequest = 0;
  const lock = () => !!capture || busy || !initialized;
  const refresh = () => deck?.refresh();
  const notify = text => api?.toast?.(text);
  const spareKey = i => 'cedarFM.localCassette.v1.' + i;

  // The input switch remembers separate preferences for walks and home.
  // A field recording keeps the conditions at the beginning of the take,
  // even if the player walks back up the trail before pressing Stop.
  const sky = () => api?.sky?.() || {};
  const outside = () => !!sky().room&&!['bed','kitchen','music','basement','gameroom'].includes(sky().room);
  const sourceKey = () => outside() ? 'walkField' : 'homeField';
  const fieldInput = () => capture ? !!capture.field : state[sourceKey()] ?? outside();
  const locations = {
    fork:['Lupines','on the switchbacks'],highwire:['Rattleback','above the gorge'],icefall:['Glasswater','under the ice'],crag:['The Prow','on the crag'],
    ravine:['Cedar Falls','on the footbridge'],timberline:['Blue Tarn','by the tarn'],saddle:['High saddle','in the pass'],
    crest:['Bellweather','on the summit'],refuge:['Refuge','at the refuge'],
    bed:['Bedroom','at the window'], kitchen:['Kitchen','in the kitchen'], music:['Studio','in the studio'],
    spring:['Fern Falls','by the falls'], sauna:['Tea house','by the window'],
    shed:['Signal Works','by the crossing'],meadow:['Meadow','in the meadow'],halt:['Hollow Halt','at the station'],
    carriage:['Carriage','on the night train'],glasshouse:['Glasshouse','in the nursery'],
    station:['Valley tram','at the tram'],summit:['Summit','above the clouds'],boathouse:['Boathouse','by the slip'],
    island:['Island','on the island'],camp:['Camp','at camp'],basement:['Den','downstairs'],gameroom:['Game room','at the game table'],lodge:['Rec hall','by the piano'],
    deck:['Deck','on the deck'], yard:['Drive','on the drive'], trail:['Trail','in the pines'], lake:['Lake','on the lake']
  };
  function conditions() {
    const {room='bed', minute=0, day=1, rain=0} = sky();
    const [place, name] = locations[room] || locations.bed;
    const hour = n2(Math.floor(minute / 60) % 24) + ':' + n2(Math.floor(minute % 60));
    const period = rain>.22&&room!=='refuge' ? ['highwire','saddle','crag','crest'].includes(room)?'Snow':'Rain' : minute<325 || minute>=1110 ? 'Night' :
      minute<510 ? 'Dawn' : minute<720 ? 'Morning' : minute<1010 ? 'Sun' : 'Dusk';
    return {
      name:period + ' ' + name,
      stamp:[place, 'Day '+n2(day), hour, rain>.65 ? 'Rain' : rain>.22 ? 'Drizzle' : 'Clear'].join(' · ')
    };
  }
  const autoTitle = i => fieldInput() ? conditions().name : names[i];

  // PCM-16 WAV works for both local export and native AudioBuffer playback.
  function wav(pcm, rate, channels = 2) {
    const b = new ArrayBuffer(44 + pcm.byteLength), v = new DataView(b);
    const text = (offset, s) => [...s].forEach((ch,i) => v.setUint8(offset + i, ch.charCodeAt(0)));
    const s16 = (offset, n) => v.setUint16(offset, n, true);
    const s32 = (offset, n) => v.setUint32(offset, n, true);
    text(0, 'RIFF'); s32(4, 36 + pcm.byteLength); text(8, 'WAVEfmt ');
    s32(16, 16); s16(20, 1); s16(22, channels); s32(24, rate);
    s32(28, rate * channels * 2); s16(32, channels * 2); s16(34, 16);
    text(36, 'data'); s32(40, pcm.byteLength);
    new Int16Array(b, 44).set(pcm);
    return b;
  }
  // Local-files fallback. A 16 kHz mono companded safety copy fits three full
  // tapes in the small localStorage budget, leaving room for the rest of the game.
  function pack(t) {
    const head = new DataView(t.wave), src = new Int16Array(t.wave,44);
    const chans = head.getUint16(22,true), ratio = head.getUint32(24,true) / 16000;
    const u = new Uint8Array(Math.floor(src.length / (chans * ratio)));
    for (let i=0; i<u.length; i++) {
      let start = Math.floor(i * ratio) * chans, end = Math.floor((i + 1) * ratio) * chans;
      let x = 0;
      for (let j=start; j<end; j++) x += src[j];
      x /= 32768 * Math.max(1, end-start);
      u[i] = 128 + Math.round(127 * Math.sign(x) * Math.log1p(255 * Math.abs(x)) / Math.log(256));
    }
    let str = '';
    for (let i=0; i<u.length; i+=8192) str += String.fromCharCode(...u.subarray(i,i+8192));
    return JSON.stringify({id:t.id, name:t.name, field:t.field, duration:t.duration, stamp:t.stamp, data:btoa(str)});
  }
  function fallback(i) {
    try {
      const t = JSON.parse(localStorage.getItem(spareKey(i)));
      if (!t) return;
      const raw = atob(t.data), p = new Int16Array(raw.length);
      for (let j=0; j<raw.length; j++) {
        const x = (raw.charCodeAt(j)-128)/127;
        p[j] = Math.round(Math.sign(x) * 32767 * (256**Math.abs(x) - 1)/255);
      }
      delete t.data;
      t.wave = wav(p,16000,1);
      return t;
    } catch { return null; }
  }
  function connect() {
    return new Promise((resolve,reject) => {
      const req = indexedDB.open('cedar-fm-cassettes',1);
      req.onupgradeneeded = () => req.result.createObjectStore('tapes',{keyPath:'id'});
      req.onsuccess = () => resolve(req.result);
      req.onblocked = req.onerror = () => reject(new Error('No cassette shelf'));
    });
  }
  function request(row) {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('tapes',row ? 'readwrite' : 'readonly');
      const store = tx.objectStore('tapes');
      const op = row ? store.put(row) : store.getAll();
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = tx.onerror = () => reject(new Error('Shelf unavailable'));
    });
  }
  async function load() {
    try {
      db = await Promise.race([connect(), new Promise((_,no)=>setTimeout(no,2300))]);
      db.onversionchange = () => { db.close(); db = null; };
      for (const t of await request()) if (t.id >= 0 && t.id < count && t.wave?.byteLength > 44) slots[t.id] = t;
    } catch { db = null; }
    for (let i=0; i<count; i++) {
      const tmp = fallback(i);
      if (tmp && (!slots[i] || tmp.stamp > slots[i].stamp)) slots[i] = tmp;
    }
    initialized = true; refresh();
    if (slots.some(Boolean)) shelfChanged();
  }
  async function store(t) {
    slots[t.id] = t;
    try {
      if (!db) throw new Error('No IndexedDB');
      await request(t);
      try { localStorage.removeItem(spareKey(t.id)); } catch {}
    } catch {
      try { localStorage.setItem(spareKey(t.id), pack(t)); }
      catch { t.temporary = true; }
    }
    refresh(); shelfChanged();
  }
  function status() {
    const run = capture || player;
    let elapsed = run ? Math.max(0, now() - run.start) : 0;
    if (run?.splice && elapsed >= run.duration) {
      elapsed = run.splice + (elapsed - run.duration) % (run.duration - run.splice);
    }
    const pendingWake = !initialized && Number.isInteger(state.wake) && state.wake >= 0 && state.wake < count;
    return {
      recording: !!capture, playing: !!player, looping: !!player?.splice,
      elapsed: run ? Math.min(run.duration, elapsed) : 0,
      name: capture?.name || slots[run?.id ?? selected]?.name || '',
      alarm: slots[state.wake]?.name || (pendingWake ? title(state.wake) : '')
    };
  }
  function change(i) {
    selected = state.slot = i;
    confirming = false;
    api.save();
    refresh();
  }

  // The tap has a connected, silent output so the graph runs in Safari too.
  // Transfer batches rather than a message for every 128-frame audio quantum.
  const processCode = `
  class CedarTake extends AudioWorkletProcessor {
    constructor() {
      super();
      this.frames = 0;
      this.data = new Float32Array(4096);
      this.done = false;
      this.port.onmessage = () => { this.done = true; };
    }
    flush() {
      if (!this.frames) return;
      const data = this.data.slice(0, this.frames * 2);
      this.port.postMessage(data, [data.buffer]);
      this.frames = 0;
    }
    process(inputs) {
      if (this.done) return false;
      const s = inputs[0], l = s[0], r = s[1] || l;
      if (l) for (let i=0; i<l.length; i++) {
        this.data[this.frames*2] = l[i];
        this.data[this.frames*2+1] = r[i];
        if (++this.frames === 2048) this.flush();
      }
      return true;
    }
  }
  registerProcessor('cedar-take', CedarTake);`;
  async function tap(ctx, push) {
    if (ctx.audioWorklet && window.AudioWorkletNode) {
      try {
        if (installed !== ctx) {
          const url = URL.createObjectURL(new Blob([processCode],{type:'text/javascript'}));
          try { await ctx.audioWorklet.addModule(url); installed = ctx; }
          finally { URL.revokeObjectURL(url); }
        }
        const node = new AudioWorkletNode(ctx,'cedar-take',{channelCount:2,channelCountMode:'explicit'});
        node.port.onmessage = e => push(e.data);
        return node;
      } catch { /* Some embedded or local browsers disallow worklet scripts. */ }
    }
    const node = ctx.createScriptProcessor(4096,2,2);
    node.onaudioprocess = event => {
      const x=event.inputBuffer, l=x.getChannelData(0), r=x.getChannelData(1);
      const interleaved=new Float32Array(l.length*2);
      for(let i=0;i<l.length;i++) { interleaved[i*2]=l[i]; interleaved[i*2+1]=r[i]; }
      push(interleaved);
    };
    return node;
  }
  async function record() {
    if (lock()) return;
    if (slots[selected] && !confirming) {
      confirming = true; refresh();
      deck?.root.querySelector('[data-action="cancel"]')?.focus();
      return;
    }
    silence();
    confirming = false; busy = true; refresh();
    try {
      audio().start();
      const {ctx,bus:mix,fieldBus} = audio();
      const field = fieldInput() ? conditions() : null;
      const bus = field ? fieldBus : mix;
      if (field && (!bus || sky().ambience === 0)) {
        notify('Turn up Outdoors in Settings to make a field recording.');
        return;
      }
      if (ctx.state === 'suspended') await ctx.resume();
      const rate = ctx.sampleRate, samples = new Int16Array(rate * 2 * seconds);
      const name = state.drafts[selected] || field?.name || (slots[selected]?.field ? names[selected] : title(selected));
      const run = { id:selected, name, field, rate, samples, bus, cursor:0, duration:seconds };
      run.node = await tap(ctx, packet => {
        if (capture !== run) return;
        const n = Math.min(samples.length-run.cursor,packet.length);
        for (let i=0; i<n; i++) samples[run.cursor++] = Math.round(Math.max(-1,Math.min(1,packet[i]))*32767);
        if (run.cursor === samples.length) stop();
      });
      run.start = now(); capture = run;
      bus.connect(run.node); run.node.connect(ctx.destination);
      api.fx('tape');
      api.close();

    } catch {
      if (capture) detach(capture);
      capture = null; notify('Recording unavailable in this browser.');
    } finally { busy = false; refresh(); }
  }
  function detach(run) {
    try { run.bus.disconnect(run.node); } catch {}
    if (run.node.port) {
      run.node.port.onmessage = null;
      run.node.port.postMessage(true);
      run.node.port.close();
    }
    else run.node.onaudioprocess = null;
    run.node.disconnect();
  }
  function take(run) {
    const pcm = run.samples.subarray(0,run.cursor);
    // A little fixed gain on the quieter nature tapes. Measure the whole
    // take once so soft waves stay soft next to a passing floatplane.
    if (run.field) {
      let peak = 0, power = 0;
      for (const x of pcm) {
        peak = Math.max(peak,Math.abs(x));
        power += x*x;
      }
      if (!peak) return null;
      const gain = Math.min(7, 17500/peak, 1350/Math.sqrt(power/pcm.length));
      for (let i=0; i<pcm.length; i++) pcm[i] = Math.round(pcm[i]*gain);
    }
    // Slight fades prevent clicks at arbitrary cuts, while retaining room tone.
    const fade = Math.min(Math.floor(pcm.length/4),Math.floor(run.rate*.008));
    for(let i=0;i<fade;i++) {
      const g = i/fade;
      for (let ch=0;ch<2;ch++) {
        pcm[i*2+ch] *= g;
        pcm[pcm.length-1-i*2-ch] *= g;
      }
    }
    return { id:run.id,name:run.name,field:run.field,duration:pcm.length/(2*run.rate),stamp:Date.now(),wave:wav(pcm,run.rate) };
  }
  async function stop() {
    if (!capture) { silence(); return; }
    const run = capture;
    capture = null; busy = true;
    detach(run); refresh(); api.fx('tape');
    try {
      if (run.cursor < run.rate*.3) {
        notify('Tap Record again for a longer take.');
        return;
      }
      const t = take(run);
      if (!t) { notify('Silent take. Turn up Outdoors in Settings.'); return; }
      await store(t);
      api.save();
      notify(t.temporary ? 'Tape held in this tab only. Save a WAV to keep it.' : 'Tape ' + n2(t.id+1) + ' saved');
    } catch { notify('Could not save this take.'); }
    finally { busy = false; refresh(); }
  }
  function silence() {
    // Snooze can arrive before IndexedDB returns a tape or a player exists.
    ++alarmRequest;
    if (!player) return;
    const {src,gain} = player;
    player = null;
    gain.gain.cancelScheduledValues(now());
    gain.gain.setTargetAtTime(0,now(),.008);
    try { src.stop(now()+.042); } catch {}
    refresh();
  }
  function play(id, waking=false) {
    const t = slots[id];
    if (!t || lock()) return false;
    const toggling = !!t.field && !waking && player?.id === id && !player.waking;
    const looping = toggling && !player.splice;
    try {
      audio().start();
      const {ctx,bus} = audio();
      const v = new DataView(t.wave), p = new Int16Array(t.wave,44);
      const channels = v.getUint16(22,true), rate = v.getUint32(24,true);
      const buf = ctx.createBuffer(channels,p.length/channels,rate);
      // Crossfade the first moment of the take into its tail. Restart
      // just past that moment, so the surf carries across the splice.
      // Only alter this playback copy. The alarm and WAV stay intact.
      const overlap = looping ? Math.floor(Math.min(rate*.15,buf.length*.2)) : 0;
      for (let k=0;k<channels;k++) {
        const row = buf.getChannelData(k);
        for (let j=0;j<row.length;j++) row[j] = p[j*channels+k]/32768;
        for (let j=0;j<overlap;j++) {
          const a = Math.PI * .5 * j / overlap;
          const tail = row.length - overlap + j;
          row[tail] = row[tail]*Math.cos(a) + row[j]*Math.sin(a);
        }
      }
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buf;
      src.loop = looping;
      src.loopStart = overlap/rate;
      const offset = toggling ? Math.min(status().elapsed,buf.duration - 1/rate) : 0;
      silence();
      src.connect(gain); gain.connect(audio().playbackBus || bus);
      gain.gain.setValueAtTime(0,now());
      gain.gain.linearRampToValueAtTime(waking ? .69 : .95,now()+Math.min(waking ? .7 : .022,buf.duration*.25));
      src.onended = () => {
        src.disconnect(); gain.disconnect();
        if (player?.src === src) { player = null; refresh(); }
      };
      player = {src,gain,id,start:now()-offset,duration:buf.duration,splice:src.loopStart,waking};
      src.start(0,offset);
      if (!waking) api.fx(toggling ? 'click' : 'tape');
      refresh();
      return true;
    } catch { silence(); notify('The deck could not play this tape.'); return false; }
  }
  function download() {
    const t = slots[selected];
    if (!t) return;
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([t.wave],{type:'audio/wav'}));
    a.href = url;
    a.download = (t.name.replace(/[^a-z0-9 _-]/gi,'').trim().replace(/ +/g,'-') || 'Cedar-FM-' + n2(t.id+1)) + '.wav';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  const icons = {
    edit:'<path d="M4 16l12-12 4 4-12 12H4zM13 7l4 4"/>',
    download:'<path d="M4 16v4h16v-4M12 3v11m-5-5l5 5 5-5"/>',
    bell:'<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 1M5 3L2 6m17-3l3 3M7 20l-1 2m11-2l1 2"/>',
    record:'<circle cx="12" cy="12" r="8" fill="currentColor"/>',
    loop:'<path d="M4 11V9q0-3 3-3h13m-4-4 4 4-4 4M20 13v2q0 3-3 3H4m4-4-4 4 4 4"/>',
    stop:'<rect x="5" y="5" width="14" height="14" fill="currentColor"/>',
    play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>'
  };
  const icon = k => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[k]+'</svg>';
  const reel = x => '<g transform="translate('+x+' 132)"><circle r="31" fill="#0b1017"/><circle r="24" stroke="#806e54" stroke-width="2" fill="#f6d8a6"/><g class="ct-reel"><circle r="17" fill="#15222f"/>'+[0,60,120,180,240,300].map(a=>'<rect x="-2.8" y="-19" width="5.6" height="7" fill="#f6d8a6" transform="rotate('+a+')"/>').join('')+'<circle r="9" fill="#455260" stroke="#070c11" stroke-width="2"/><circle r="5" fill="#101922"/></g></g>';
  const face = `
    <svg aria-hidden="true" viewBox="0 0 430 262" class="ct-face" fill="none">
      <rect x="2" y="3" width="426" height="257" rx="13" fill="#0d1721" stroke="#030710" stroke-width="4"/>
      <rect x="4" y="4" width="422" height="247" rx="10" fill="#233343" stroke="#5b6771" stroke-width="2"/>
      <rect x="13" y="14" width="404" height="189" rx="9" fill="#121d2b" stroke="#080e16" stroke-width="2"/>
      <rect x="27" y="27" width="376" height="163" rx="6" fill="#f6dfb6"/>
      <path d="M27 72h376M27 79h376" stroke="#cb9566" stroke-width="1"/>
      <path d="M27 117h376" stroke="#e36335" stroke-width="15"/>
      <path d="M27 133h376" stroke="#edab50" stroke-width="15"/>
      <path d="M27 149h376" stroke="#387e70" stroke-width="15"/>
      <rect x="61" y="91" width="308" height="82" rx="40" stroke="#11202c" stroke-width="3" fill="#304453"/>
      <rect x="65" y="95" width="300" height="74" rx="35" stroke="#435664" stroke-width="1" fill="#14212d"/>
      <rect x="148" y="108" width="134" height="48" rx="5" stroke="#5d605b" stroke-width="2" fill="#0b131d"/>
      <svg x="150" y="110" width="130" height="44" overflow="hidden">
        <rect width="130" height="44" fill="#9c7850"/>
        <circle class="ct-film" cx="-47" cy="22" r="103" fill="#352821" stroke="#201d1c" stroke-width="4"/>
        <circle class="ct-film" cx="177" cy="22" r="48" fill="#352821" stroke="#201d1c" stroke-width="4"/>
        <path d="M9 0v12m14-12v8m14-8v12m14-12v8m14-8v16m14-16v8m14-8v12m14-12v8m14-8v12" stroke="#eedabc" stroke-width="2"/>
        <path d="M0 0h130v5H0z" fill="#0a1720" opacity=".5"/>
      </svg>
      ${reel(104)}${reel(326)}
      <path d="M66 254l13-41h272l13 41Z" fill="#314555" stroke="#0a111a" stroke-width="3"/>
      <path d="M80 216h270" stroke="#576973" stroke-width="2"/>
      <g fill="#0d1521">${[101,153,277,329].map(x=>'<circle cx="'+x+'" cy="239" r="8"/>').join('')}</g>
      <g fill="#aeb1a7" stroke="#0e1018">${[[17,18],[413,18],[17,239],[413,239],[215,210]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="5" stroke-width="2"/><path d="M-3 2l6-4" stroke-width="1.8"/></g>').join('')}</g>
    </svg>`;
  function template() {
    return `<div class="ct-layout">
      <div class="ct-deck">
        <div class="ct-nameplate">
          <span aria-hidden="true"><svg viewBox="0 0 30 23" fill="currentColor"><path d="M0 22 11 2l3.1 5.8L6 22Zm8 0L19 2l11 20h-6L19 12l-5.2 10z"/></svg>CEDAR</span>
          <i></i>
          <b aria-hidden="true">C–30</b>
          <button type="button" data-action="input" role="switch" aria-label="Field recording" aria-keyshortcuts="F" title="Field records ambience only. Mix records all game sounds. (F)">
            <em>Mix</em><span></span><em>Field</em>
          </button>
        </div>
        <div class="ct-cradle">
          <div class="ct-cassette">${face}
            <div class="ct-label">
              <span class="ct-num"></span>
              <input type="text" placeholder="Name your tape" maxlength="24" spellcheck="false" autocomplete="off" aria-label="Tape name"/>
              <button type="button" data-action="edit" aria-label="Edit tape name" title="Edit tape name">${icon('edit')}</button>
            </div>
            <div class="ct-stamp"></div>
          </div>
        </div>
        <div class="ct-readout">
          <div class="ct-indicator" role="status"></div>
          <span class="ct-display"></span>
          <div class="ct-track"><i></i></div>
          <span class="ct-length"></span>
        </div>
        <div class="ct-transport">
          <button type="button" data-action="record" aria-label="Record" aria-keyshortcuts="R" title="Record up to 30 seconds of game audio (R)">${icon('record')}Rec</button>
          <button type="button" data-action="play" title="Play tape">${icon('play')}Play</button>
          <button type="button" data-action="stop" title="Stop and rewind">${icon('stop')}Stop</button>
        </div>
        <div class="ct-keys">
          <div class="ct-slots" role="group" aria-label="Choose a cassette">
            ${colors.map((color,i)=>`<button type="button" data-slot="${i}" aria-keyshortcuts="${i+1}" style="--tab:${color}">${i+1}<i></i></button>`).join('')}
          </div>
          <button type="button" data-action="wake" aria-pressed="false" aria-label="Wake to tape" title="Wake to this tape">${icon('bell')}Wake<i></i></button>
          <button type="button" data-action="export" aria-label="Save WAV" title="Save WAV">${icon('download')}WAV</button>
        </div>
      </div>
      <div class="ct-cover" hidden>
        <section role="alertdialog" aria-labelledby="ct-confirm">
          <strong id="ct-confirm"></strong>
          <div><button type="button" data-action="cancel">Cancel</button><button type="button" data-action="replace">Replace</button></div>
        </section>
      </div>
    </div>`;
  }
  function init(prefs, hooks) {
    state = prefs; api = hooks;
    state.drafts ||= {};
    if (!ready) {
      selected = state.slot >= 0 && state.slot < count ? state.slot : 0;
      ready = load();
    }
    return ready;
  }
  function open(host,prefs,hooks) {
    init(prefs,hooks);
    if (capture || player) selected = (capture || player).id;
    const root=document.createElement('div');
    root.className='ct-recorder'; root.innerHTML=template(); host.replaceChildren(root);
    const $ = s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
    const button = name => $('[data-action="'+name+'"]');
    const slotsEl=all('[data-slot]'), label=$('input'), readout=$('.ct-display'), length=$('.ct-length');
    const progress=$('.ct-track i'), reels=all('.ct-reel'), film=all('.ct-film'), indicator=$('.ct-indicator');
    const update = () => {
      const {elapsed} = status();
      const duration = capture ? seconds : slots[selected]?.duration || seconds;
      const p = Math.min(1,elapsed/duration);
      progress.style.transform='scaleX('+p+')';
      readout.textContent=clock(elapsed);
      length.textContent=clock(Math.ceil(duration));
      const degrees = elapsed * 122;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reels.forEach(r=>r.setAttribute('transform','rotate('+degrees+')'));
        film[0].setAttribute('r',103-55*p); film[1].setAttribute('r',48+55*p);
      }
    };
    function draw() {
      const t=slots[selected], wake=state.wake===selected && !!t;
      root.style.setProperty('--current',colors[selected]);
      root.classList.toggle('ct-recording',!!capture);
      root.classList.toggle('ct-playing',!!player);
      $('.ct-num').textContent=n2(selected+1);
      $('.ct-cover').hidden=!confirming;
      $('.ct-deck').inert = confirming;
      if (confirming) $('#ct-confirm').textContent='Record over “'+title(selected)+'”?';
      if (document.activeElement!==label) label.value=capture?.name || title(selected);
      button('input').disabled = lock();
      button('input').setAttribute('aria-checked',String(fieldInput()));
      const field = capture ? capture.field : t ? t.field : fieldInput() && conditions();
      $('.ct-stamp').textContent = field?.stamp || '';
      button('record').title = fieldInput() ? 'Record up to 30 seconds of ambience (R)' : 'Record up to 30 seconds of game audio (R)';
      label.disabled = lock();
      button('record').disabled = lock();
      const canLoop = !!(player && !player.waking && t?.field);
      button('play').disabled = !t || lock() || (!!player && !canLoop);
      button('play').innerHTML = canLoop ? icon('loop')+'Loop' : icon('play')+'Play';
      button('play').title = canLoop ? 'Loop the field recording (L)' : 'Play tape';
      if (canLoop) button('play').setAttribute('aria-pressed',String(!!player.splice));
      else button('play').removeAttribute('aria-pressed');
      button('stop').disabled = !player && !capture;
      button('edit').disabled = lock();
      button('wake').disabled = button('export').disabled = !t || lock();
      button('wake').setAttribute('aria-pressed',String(wake));
      indicator.textContent = capture?'REC':player?.splice?'LOOP':player?'PLAY':!initialized || busy?'WAIT':t?'STOP':'BLANK';
      for (let i=0;i<count;i++) {
        const el=slotsEl[i], s=slots[i];
        el.title = 'Tape '+(i+1)+' · '+(s ? s.name+' · '+clock(Math.ceil(s.duration)) : 'Blank')+(s && i===state.wake?' · Alarm':'');
        el.setAttribute('aria-label',el.title);
        el.setAttribute('aria-pressed',String(selected===i));
        el.classList.toggle('ct-filled',!!s);
        el.disabled=lock();
      }
      update();
    }
    function rename() {
      if (label.disabled || selected!==Number($('.ct-num').textContent)-1) return;
      const next = label.value.trim().slice(0,24) || autoTitle(selected);
      if (next === title(selected)) { label.value=next; return; }
      state.drafts[selected]=next;
      const t=slots[selected];
      if (t) store({...t,name:next,stamp:Date.now()});
      label.value=next; api.save(); draw();
    }
    function cancel() {
      confirming=false; draw(); button('record').focus();
    }
    label.addEventListener('change',rename);
    label.addEventListener('keydown',e=>{
      if(e.key==='Enter' || e.key==='Escape') {
        e.preventDefault(); e.stopPropagation();
        if(e.key==='Escape') label.value=title(selected);
        label.blur();
      }
    });
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.hasAttribute('data-slot')) {
        silence(); api.fx('click'); change(+b.dataset.slot); return;
      }
      switch(b.dataset.action) {
        case 'input':
          const choice = e.target.closest('em');
          state[sourceKey()] = choice ? choice === b.lastElementChild : !fieldInput();
          api.fx('click'); api.save(); draw();
          break;
        case 'record':case 'replace': record(); break;
        case 'cancel':cancel();break;
        case 'play':play(selected);break;
        case 'stop':if(player)api.fx('tape');stop();break;
        case 'edit':label.focus();label.select();break;
        case 'wake':
          api.fx('click');
          state.wake=state.wake===selected?null:selected;
          api.save(); draw();
          break;
        case 'export':download(); break;
      }
    });
    deck={root,refresh:draw}; draw();
    const timer=setInterval(()=>{if(player||capture)update();},75);
    return {
      key(e) {
        if(e.target===label || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return false;
        if(confirming) {
          if(e.key==='Escape') {cancel(); return true;}
          return false;
        }
        if(e.code==='Space' && !e.target?.closest?.('button')) {
          e.preventDefault();button(player||capture?'stop':'play').click();return true;
        }
        if(e.key.toLowerCase()==='r') {button('record').click();return true;}
        if(e.key.toLowerCase()==='f') {button('input').click();return true;}
        if(e.key.toLowerCase()==='l' && player && slots[selected]?.field) {button('play').click();return true;}
        if(/^[1-3]$/.test(e.key)) {slotsEl[+e.key-1].click();return true;}
        return false;
      },
      destroy(){
        if(document.activeElement===label) label.blur();
        clearInterval(timer); confirming=false;
        if(deck?.root===root)deck=null;
        root.remove();
      }
    };
  }

  // Keep interrupted takes available if a tab is closed before its timer ends.
  addEventListener('pagehide', e=>{
    if (!e.persisted && capture && capture.cursor>capture.rate*.3) {
      try {
        const t=take(capture);
        if (t) localStorage.setItem(spareKey(t.id),pack(t));
      } catch {}
    }
  });
  window.Tape={
    init,open,stop,silence,status,wav,tap,detach,reel:i=>slots[i]||null,
    onChange(fn){ shelfListeners.add(fn); return () => shelfListeners.delete(fn); },
    // Read the original printed location on field tapes, including older
    // cassettes. A mix tape doesn't have an in-game time or location.
    shelf(){
      return slots.flatMap((t,i)=>{
        if (!t) return [];
        const stamp=String(t.field?.stamp||'');
        const room=Object.keys(locations).find(k=>stamp.startsWith(locations[k][0]+' · '));
        return [{t,room,color:colors[i],face}];
      });
    },
    async alarm(){
      const request = ++alarmRequest;
      if (!initialized) await ready;
      if (request !== alarmRequest || !slots[state.wake] || lock()) return false;
      const played=play(state.wake,true);
      if(played)notify('Waking up to '+title(state.wake));
      return played;
    }
  };
})();
