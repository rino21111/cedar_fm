// Parlor guitar. Physical coordinates refer to the unstrung 1672 × 941 painting.
(() => {
  'use strict';
  const W=1672,H=941,pin=320,saddle=347;
  const pins=[313,375,437,500,562,625];
  const tuning=[40,45,50,55,59,64];
  const keys='asdfgh';
  const chords=[
    ['D',[2,0,0,2,3,2]], ['G',[3,2,0,0,0,3]], ['A',[0,0,2,2,2,0]],
    ['Bm7',[2,2,0,2,0,2]], ['Em7',[0,2,2,0,3,0]], ['Dmaj7',[2,0,0,2,2,2]]
  ];
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  const rest=(i,x)=>pins[i]+(370+38*i-pins[i])*Math.max(0,x-saddle)/(W-saddle);
  // Sample a string once per visible art column. The pin positions,
  // vibration equations and touch gestures remain in painting coordinates.
  const sx=SceneRaster.width/W,sy=SceneRaster.height/H;
  const first=Math.round(pin*sx),band=11;
  function wind(i){
    const strip=document.createElement('canvas');
    strip.width=SceneRaster.width-first;strip.height=2*band;
    const g=strip.getContext('2d'), copper=i<3;
    const metal=[
      ['#66301d','#ffdc91','#c78043','#6b3422'],
      ['#753a21','#ffde9f','#a95a2b'],
      ['#824620','#fdd496','#975125'],
      ['#d1cbc4','#837775'],
      ['#cdc6bc','#756b6d'],
      ['#aca5a3']
    ][i];
    const y=4-Math.floor(metal.length/2);
    for(let x=0;x<strip.width;x++){
      const px=(x+first)/sx;
      const shade=px<380?1:px<1104?4:2;
      g.fillStyle='#210e1773';g.fillRect(x,y+shade,1,metal.length);
      g.fillStyle='#34171c9e';g.fillRect(x,y-1,1,metal.length+2);
      for(let j=0;j<metal.length;j++){
        g.fillStyle=metal[j];g.fillRect(x,y+j,1,1);
      }
      // Widely spaced catches of light imply the wound bronze basses.
      const dim=.13-.1*Math.cos(.009*px+1.9)-.03*Math.cos(.021*px+i*.45);
      g.fillStyle='rgba(72,30,21,'+dim+')';g.fillRect(x,y,1,metal.length);
      if(copper&&x%(5-i)===0){
        g.fillStyle='#84382154';g.fillRect(x,y+1,1,1);
      }
    }
    g.fillStyle='#ffdc8f50';g.fillRect(0,band+y-1,strip.width,metal.length+2);
    g.fillStyle='#fff2bf';g.fillRect(0,band+y,strip.width,Math.max(1,metal.length-1));
    return strip;
  }
  const strips=pins.map((_,i)=>wind(i));
  const plate=new Image();

  function detail(g){
    const {box,dot,oval,line,noise}=SceneRaster.pens(g)
    // Set shell into rosewood. The dark side is green where it
    // reflects the lining, warm where light comes through the window.
    function inlay(x,y,r){
      const p=SceneRaster.shape(g)(x,y,r/10,r/10)
      p('#180f19',-13,0,0,-12,13,0,0,13)
      p('#efb95f',-12,0,0,-11,12,0,0,12)
      p('#124648',-10,0,0,-9,10,0,0,10)
      p('#3b957c',-8,-1,0,-8,7,0,0,8)
      p('#8ec6a4',-8,-1,-1,-8,3,3,0,6)
      p('#ffedb2',-4,-1,0,-6,0,-2,4,1,0,3)
    }
    for(const [x,y] of [[1002,284],[1002,425],[1150,357]])inlay(x,y,9)
    for(const [x,y] of [[408,358],[827,357],[619,143],[619,573]])inlay(x,y,11)
    // Cut a notch in each pin where the string winds towards the
    // saddle. Shadows stop at the ivory and sit lower on the spruce.
    for(let i=0;i<6;i++){
      const y=Math.round(sy*pins[i])
      box(241,y-3,11,7,'#411720')
      oval(231,y+2,16,16,'#6b351c69')
      oval(229,y,16,16,'#4b221b')
      oval(229,y-1,15,15,'#ca8547')
      oval(228,y-2,14,13,'#e7b871')
      oval(226,y-5,12,9,'#ffdb91')
      oval(228,y-1,9,9,'#ba7536')
      oval(228,y-2,8,8,'#612d1c')
      oval(228,y-2,7,7,'#312029')
      oval(227,y-3,5,5,'#277168')
      oval(226,y-4,4,3,'#8bd2a7')
      dot(223,y-6,'#fbffe4',5)
      dot(219,y-11,'#fff7c5',6)
      box(258,y-3,14,6,'#692d1b77')
      dot(260,y-3,'#fffad9',7)
    }
    // Plane marks in the bridge turn toward each of the curved wings.
    for(let j=0;j<15;j++){
      const x=189+Math.round(noise(j+13)*17),y=249+Math.round(noise(j)*191)
      line(x+2,y,x,y+19+Math.round(noise(j+7)*18),j%2?'#f289373f':'#140e1b77')
    }
    // The pick just grazes the finish on the treble side of the ring.
    for(const [x,y,w] of [[728,572,14],[731,578,19],[754,561,31],[748,578,21],[753,580,14],[827,501,24]]){
      line(x,y,x+w,y+6,'#85411e8a')
      line(x,y-1,x+w,y+5,'#ffdd9294')
    }
  }

  // Both views play the same fretting hand. A chord button gives a full
  // downstroke, while the individual strings are always available to pick.
  // The optional fourth field on a take is pick position, neck to saddle.
  const roots=[2,0,1,1,0,2];
  function create(state,api,{loops=false,ring,change}={}){
    const history=[],pending=new Set(),call=[],bindings=new Set();
    const relay=api.relay||api.state?.look;
    let current=Number.isInteger(state.chord)&&chords[state.chord]?state.chord:0;
    let closed=false;
    const note=i=>tuning[i]+chords[current][1][i];
    function cancelReply(){
      pending.forEach(id=>clearTimeout(id));pending.clear();
    }
    function play(notes,stroke=false){
      if(closed||!notes.length)return;
      cancelReply();
      // When this gesture starts the clock, land its first note on the kick.
      let gate=0;
      if(loops){
        const running=CedarBeat.running();
        for(const [pitch,force,i,delay,color] of notes){
          CedarLoops.input('guitar',[pitch,force,i,color],stroke?delay:undefined,delay);
        }
        if(!running&&CedarBeat.running())gate=CedarBeat.when(0);
      }
      const at=Sound.strum(notes,gate,stroke);
      const lead=at?Math.max(0,at-Sound.ctx.currentTime):0;
      for(const [,force,i,delay] of notes)ring?.(i,force,lead+delay);
      if(notes.some(([pitch])=>pitch===62||pitch===50))api.react?.('note');
    }
    function pluck(i,force=.73,position=.44){
      if(!Number.isInteger(i)||i<0||i>5)return;
      play([[note(i),clamp(force,.09,1),i,0,clamp(position,0,1)]]);
    }
    function mute(){
      if(closed)return;
      cancelReply();
      Sound.palm();
      if(loops)CedarLoops.input('guitar',[0,0,-1]);
      // A muted set of strings settles back onto the saddle together.
      for(let i=0;i<6;i++)ring?.(i,0,0);
    }
    function strum(up=false,force=up?.59:.78){
      // Start on the actual bass of the chord. The returning hand brushes
      // the treble strings, leaving the bass from the last beat ringing.
      const first=up?5:roots[current],count=up?4:6-first,notes=[];
      const strength=clamp(force,.12,1);
      const color=up?.61:.45;
      let t=0;
      for(let j=0;j<count;j++){
        const i=up?first-j:first+j;
        const accent=j===0?1:i===4?.89:.8-j*.028;
        const v=strength*accent*(.97+Math.random()*.06);
        notes.push([note(i),+v.toFixed(3),i,t,color]);
        // Spacing opens at the bass and tightens as the wrist rolls.
        t+=(.016+.018*(1-strength))*(up?.66:1)*(1.11-j*.084)*(.93+Math.random()*.14);
      }
      play(notes,true);
    }
    function choose(n,remember=true){
      if(closed||!Number.isInteger(n)||!chords[n])return;
      if(current!==n){
        if(remember){history.push(current);if(history.length>40)history.shift()}
        state.chord=current=n;
        change?.(current);api.save();
      }
      strum();
      if(!remember){call.length=0;return}
      if(!relay||relay.echo)return;
      call.push(chords[n][0]);
      if(call.length>4)call.shift();
      if(call.join(' ')==='D Bm7 G A'){
        relay.echo=true;api.save();
        api.toast('94.7 FM  ·  West lookout after dark',4400);
        [69,73,76,78].forEach((pitch,i)=>{
          const id=setTimeout(()=>{pending.delete(id);api.note(pitch,.42-i*.05,'guitar')},360+i*195);
          pending.add(id);
        });
      }
    }
    function key(e){
      if(closed||e.ctrlKey||e.metaKey||e.altKey)return false;
      const k=e.key.toLowerCase(),i=keys.indexOf(k);
      if(k!==' '&&k!=='z'&&k!=='m'&&i<0&&!/^[1-6]$/.test(k)&&k!=='arrowup'&&k!=='arrowdown')return false;
      e.preventDefault();
      if(e.repeat)return true;
      if(k===' '||k==='arrowdown'||k==='arrowup')strum(k==='arrowup'||k===' '&&e.shiftKey);
      else if(k==='m')mute();
      else if(k==='z'){if(history.length)choose(history.pop(),false)}
      else if(i>=0)pluck(i,e.shiftKey?.96:.73,e.shiftKey?.76:.44);
      else choose(+k-1);
      return true;
    }

    // Work in distances between strings, independent of zoom or orientation.
    // The painting supplies its own tapered coordinates and saddle bounds.
    function brush(el,{vertical=true,point,highlight}={}){
      const fingers=new Map(),events=new AbortController();
      const on=(key,fn)=>el.addEventListener(key,fn,{signal:events.signal});
      function read(e){
        if(point)return point(e);
        const r=el.getBoundingClientRect();
        const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
        return {n:6*(vertical?v:u)-.5,x:vertical?u:v,t:e.timeStamp};
      }
      const near=p=>p.x>=0&&p.x<=1&&p.n>=-.5&&p.n<5.5?Math.round(p.n):-1;
      on('pointerdown',e=>{
        if(e.button!==0)return;
        e.preventDefault();
        const p=read(e),i=near(p);
        if(p.saddle){mute();return}
        el.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId,{prev:p,last:i});
        if(i>=0)pluck(i,e.pointerType==='pen'?.35+.65*e.pressure:.72,1-p.x);
      });
      function move(e,notes){
        const finger=fingers.get(e.pointerId),p=read(e);
        if(!finger){
          if(e.pointerType==='mouse')highlight?.(near(p));
          return;
        }
        const q=finger.prev;
        finger.prev=p;
        if(q.n===p.n)return;
        // Permit deliberate reversals but never retrigger on tiny tremors.
        if(Math.abs(q.n-finger.last)>.5)finger.last=-1;
        const up=p.n<q.n;
        const pace=Math.max(1,p.t-q.t)/Math.abs(p.n-q.n);
        const force=clamp(.31+.67/(1+pace/28),.31,.96);
        for(let j=0;j<6;j++){
          const i=up?5-j:j;
          if(i===finger.last||i<Math.min(p.n,q.n)||i>Math.max(p.n,q.n))continue;
          const x=q.x+(p.x-q.x)*(i-q.n)/(p.n-q.n);
          if(x<0||x>1)continue;
          // Multiple crossings can arrive in one animation frame. Give
          // each string its own attack even on a low frame rate phone.
          const delay=notes.length?notes.at(-1)[3]+clamp(pace,3,9)/1000:0;
          notes.push([note(i),+force.toFixed(3),i,delay,+(1-x).toFixed(2)]);
          finger.last=i;
        }
      }
      on('pointermove',e=>{
        const samples=fingers.has(e.pointerId)&&e.getCoalescedEvents?.();
        const notes=[];
        if(samples?.length)for(const sample of samples)move(sample,notes);
        else move(e,notes);
        play(notes);
      });
      on('pointerleave',()=>highlight?.(-1));
      on('pointerup',e=>{
        if(fingers.has(e.pointerId)){
          const notes=[];move(e,notes);play(notes);
        }
        fingers.delete(e.pointerId);highlight?.(-1);
      });
      for(const name of ['pointercancel','lostpointercapture'])on(name,e=>fingers.delete(e.pointerId));
      function unbind(){
        events.abort();fingers.clear();bindings.delete(unbind);
      }
      unbind.reset=()=>fingers.clear();
      bindings.add(unbind);
      return unbind;
    }
    function destroy(){
      closed=true;cancelReply();
      for(const unbind of bindings)unbind();
    }
    return {choose,strum,pluck,mute,key,brush,destroy,get chord(){return current}};
  }
  window.ParlorGuitar={chords:chords.map(([name])=>name),create};

  window.openGuitar=function(host,state,api){
    const root=document.createElement('div');
    root.className='pg-parlor';
    root.innerHTML='<canvas width="'+W+'" height="'+H+'" aria-label="Brush across the strings, or pluck with A S D F G H. Space strums down, Shift Space strums up. Tap the bridge or press M to mute."></canvas>'+
      '<div class="pg-bottom">'+
      '<div class="pg-tabs" role="group" aria-label="Play a chord">'+
      chords.map(([name],i)=>'<button type="button" aria-label="Play '+name+'" aria-keyshortcuts="'+(i+1)+'" title="'+name+' · '+(i+1)+'">'+name+'</button>').join('')+
      '</div></div>';
    host.append(root);
    const stopLight=window.Records?.benchLight?.(root,api,'guitar');
    const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
    canvas.width=SceneRaster.width;canvas.height=SceneRaster.height;
    ctx.imageSmoothingEnabled=false;
    const buttons=[...root.querySelectorAll('button')];
    const s=api.state;
    const refined=s?.musicArt==='refined'
    const jam=(s?.room==='music'||window.RoomMusic?.portable?.(s,'guitar'))&&!Spools.recording;
    const loops=jam?CedarLoops.mount(host,'guitar',s,api):null;
    root.classList.toggle('pg-looping',!!loops);
    if(api.playHere&&!Spools.recording){
      const room=document.createElement('button');
      room.type='button';room.className='pg-room';room.textContent='Room';
      room.title='Play in the room';room.onclick=()=>api.playHere('guitar');
      root.append(room);
    }
    const still=api.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const voice=pins.map(()=>({start:-Infinity}));
    let frame=0,portrait=false,hover=-1,loaded=false,closed=false;
    // The next stroke may be on the audio thread before it is audible.
    // Match the string glint to its onset without timing music from frames.
    const upcoming=[];
    const unwatch=loops&&Sound.onLoopPluck((i,force,at)=>{
      if(i<0){upcoming.length=0;return}
      upcoming.push({i,force,at});
      repaint();
    });
    function layout(){
      const w=root.clientWidth,h=root.clientHeight;
      if(!w||!h)return;
      portrait=w<h;
      // In portrait, stand the guitar upright. Keep the whole rosette in view
      // and the bridge above the chord tabs wherever the aspect ratio permits.
      const vw=portrait?h:w,vh=portrait?w:h;
      const s=Math.max(vw/W,vh/H);
      const left=clamp(vw*(portrait ? .56 : .51)-808*s,Math.max(vw-W*s,-223*s),0);
      const top=clamp(vh*(portrait ? .50 : .44)-467*s-(loops&&!portrait?14:0),vh-H*s,0);
      canvas.style.width=W*s+'px';
      canvas.style.height=H*s+'px';
      canvas.style.imageRendering='pixelated';
      canvas.style.transform=portrait?'translate('+top+'px,'+(h-left)+'px) rotate(-90deg)':'translate('+left+'px,'+top+'px)';
      release.reset();
    }
    const guitar=create(state,api,{loops:!!loops,change:refresh,ring(i,force,delay){
      voice[i]={force,start:force?performance.now()+delay*1000:-Infinity};
      repaint();
    }});
    canvas.title=handWords('Brush toward the neck for warmth or the bridge for brightness. Tap the bridge to mute.');
    const release=guitar.brush(canvas,{point,highlight});
    const observer=new ResizeObserver(layout);
    observer.observe(root);layout();
    function repaint(){
      if(!frame&&loaded&&!closed)frame=requestAnimationFrame(draw);
    }
    let spruce;
    // Stop at the sound hole. The strings lie much closer to the
    // fret wire than to the body of the guitar.
    function shade(from,column,y,i,left,right,fall){
      const a=Math.max(left,from),b=Math.min(right,column)
      if(b<=a)return
      ctx.fillStyle='#36121b59'
      ctx.fillRect(a,y+fall,b-a,i<3?3:2)
    }
    function draw(now){
      frame=0;
      if(upcoming.length){
        const t=Sound.ctx.currentTime;
        for(let j=upcoming.length-1;j>=0;j--){
          const {i,force,at}=upcoming[j];
          if(at>t)continue;
          const start=now-(t-at)*1000;
          if(start>voice[i].start)voice[i]={force,start};
          upcoming.splice(j,1);
        }
        if(upcoming.length)repaint();
      }
      ctx.drawImage(spruce,0,0);
      for(let i=0;i<6;i++){
        const ring=voice[i],age=now-ring.start;
        const moving=!still&&age>=0&&age<1000;
        const shine=Math.max(hover===i ? .46 : 0,age<0?0:Math.max(0,1-age/340)**2);
        const theta=age*(.058+.009*i);
        const amplitude=moving?ring.force*20*Math.exp(-age/260):0;
        const main=amplitude*Math.cos(theta),harmonic=amplitude*.22*Math.cos(2*theta);
        const surface=strips[i];
        let from=first,y=Math.round(pins[i]*sy);
        // Paint whole pixel runs. Both standing modes stop at the ivory saddle.
        for(let column=first+1;column<=canvas.width;column++){
          const x=column/sx;
          const u=Math.max(0,(x-saddle)/1810);
          const phase=u*Math.PI;
          const dy=moving?main*Math.sin(phase)+harmonic*Math.sin(phase*2):0;
          const next=Math.round((rest(i,x)+dy)*sy);
          if(next===y&&column<canvas.width)continue;
          const count=column-from;
          if(refined){
            shade(from,column,y,i,270,444,8)
            shade(from,column,y,i,794,840,8)
            shade(from,column,y,i,841,1280,4)
          }
          ctx.drawImage(surface,from-first,0,count,band,from,y-4,count,band);
          if(shine){
            ctx.globalAlpha=shine;
            ctx.drawImage(surface,from-first,band,count,band,from,y-4,count,band);
            ctx.globalAlpha=1;
          }
          from=column;y=next;
        }
        if(moving||age<340)repaint();
      }
    }
    function ready(){
      if(closed||loaded)return;
      loaded=true;
      spruce=SceneRaster.prepare(plate,canvas.width,canvas.height);
      if(refined)detail(spruce.getContext('2d'))
      draw(performance.now());
      root.classList.add('pg-ready');
    }
    if(plate.complete&&plate.naturalWidth)ready();
    else {
      plate.addEventListener('load',ready,{once:true});
      if(!plate.src)plate.src=window.asset('parlor.png');
    }
    buttons.forEach((button,i)=>{
      button.onpointerdown=e=>{
        if(e.button===0){e.preventDefault();guitar.choose(i)}
      };
      button.onclick=e=>{if(!e.detail)guitar.choose(i)};
    });
    function refresh(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(guitar.chord===i)));
    }
    refresh();
    function point(e){
      const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
      const x=W*(portrait?1-v:u),y=H*(portrait?u:v);
      const n=(y-rest(0,x))/(rest(5,x)-rest(0,x))*5;
      const saddleTouch=x>pin-85&&x<saddle+20&&n>-.65&&n<5.65;
      return {x:(x-saddle)/(W-saddle),n,saddle:saddleTouch,t:e.timeStamp};
    }
    function highlight(i){
      if(hover===i)return;
      hover=i;canvas.classList.toggle('pg-pick',i>=0);repaint();
    }
    function key(e){
      if(loops?.key(e))return true;
      if(e.key===' '&&root.contains(e.target)&&e.target.closest('button')&&e.target.matches(':focus-visible')&&!e.shiftKey)return false;
      return guitar.key(e);
    }
    function destroy(){
      closed=true;
      plate.removeEventListener('load',ready);
      guitar.destroy();cancelAnimationFrame(frame);
      unwatch?.();loops?.destroy();
      stopLight?.();observer.disconnect();root.remove();
    }
    return {key,destroy};
  };
})();
