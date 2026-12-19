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

  window.openGuitar=function(host,state,api){
    const root=document.createElement('div');
    root.className='pg-parlor';
    root.innerHTML='<canvas width="'+W+'" height="'+H+'" aria-label="Brush across the strings, or pluck with A S D F G H. Space strums down, Shift Space strums up."></canvas>'+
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
    const jam=s?.room==='music'&&!Spools.recording;
    const loops=jam?CedarLoops.mount(host,'guitar',s,api):null;
    root.classList.toggle('pg-looping',!!loops);
    const active=new Map(),history=[],pending=new Set();
    const still=api.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const voice=pins.map(()=>({start:-Infinity}));
    let current=Number.isInteger(state.chord)&&chords[state.chord]?state.chord:0;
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
      active.clear();
    }
    const observer=new ResizeObserver(layout);
    observer.observe(root);layout();
    function repaint(){
      if(!frame&&loaded&&!closed)frame=requestAnimationFrame(draw);
    }
    let spruce;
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
      draw(performance.now());
      root.classList.add('pg-ready');
    }
    if(plate.complete&&plate.naturalWidth)ready();
    else {
      plate.addEventListener('load',ready,{once:true});
      if(!plate.src)plate.src=window.asset('parlor.png');
    }
    function pluck(i,force=.76){
      const midi=tuning[i]+chords[current][1][i];
      voice[i]={force,start:performance.now()};
      api.note(midi,force,'guitar');
      if(loops)CedarLoops.input('guitar',[midi,force,i]);
      repaint();
    }
    function cancelReply(){
      pending.forEach(id=>clearTimeout(id));pending.clear();
    }
    function strum(up=false){
      cancelReply();
      const notes=[0,.024,.045,.065,.082,.098].map((delay,j)=>{
        const i=up?5-j:j;
        return [tuning[i]+chords[current][1][i],(up ? .62 : .72)-j*.033,i,delay];
      });
      // When this chord starts the 808, land the bass string on its kick.
      let gate=0;
      if(loops){
        const running=CedarBeat.running();
        for(const [midi,force,i,delay] of notes)CedarLoops.input('guitar',[midi,force,i],delay);
        if(!running&&CedarBeat.running())gate=CedarBeat.when(0);
      }
      const at=Sound.strum(notes,gate);
      const now=performance.now()+(at?1000*(at-Sound.ctx.currentTime):0);
      for(const [,force,i,delay] of notes)voice[i]={force,start:now+delay*1000};
      if(notes.some(([midi])=>midi===62||midi===50))api.react('note');
      repaint();
    }
    function refresh(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(current===i)));
    }
    const call=[]
    function choose(n,remember=true){
      if(current!==n){
        if(remember){history.push(current);if(history.length>40)history.shift()}
        state.chord=current=n;
        refresh();api.save();
      }
      strum();
      if(!remember){call.length=0;return}
      if(!api.relay||api.relay.echo)return
      call.push(chords[n][0])
      if(call.length>4)call.shift()
      if(call.join(' ')==='D Bm7 G A'){
        api.relay.echo=true;api.save()
        api.toast('94.7 FM  ·  West lookout after dark',4400)
        ;[69,73,76,78].forEach((note,i)=>{
          const id=setTimeout(()=>{pending.delete(id);api.note(note,.42-i*.05,'guitar')},360+i*195)
          pending.add(id)
        })
      }
    }
    buttons.forEach((button,i)=>button.onclick=()=>choose(i));
    refresh();

    // Test in painting coordinates. A long, fast swipe can cross several
    // strings between browser events, in either direction.
    function point(e){
      const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
      const x=W*(portrait?1-v:u),y=H*(portrait?u:v);
      const n=(y-rest(0,x))/(rest(5,x)-rest(0,x))*5;
      return {x,y,n,t:e.timeStamp};
    }
    function near(p){
      const i=Math.round(p.n);
      return p.x>=pin-10&&p.x<=W&&i>=0&&i<6?i:-1;
    }
    function highlight(i){
      if(hover===i)return;
      hover=i;canvas.classList.toggle('pg-pick',i>=0);repaint();
    }
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      const p=point(e),i=near(p);
      canvas.setPointerCapture(e.pointerId);
      active.set(e.pointerId,{prev:p,last:i});
      if(i>=0){cancelReply();pluck(i)}
    };
    function move(e){
      const finger=active.get(e.pointerId),p=point(e);
      if(!finger){
        if(e.pointerType==='mouse')highlight(near(p));
        return;
      }
      const q=finger.prev;
      if(Math.abs(q.n-finger.last)>.55)finger.last=-1;
      const direction=p.n>q.n?1:-1;
      const force=clamp(.42+Math.abs(p.n-q.n)*12/Math.max(6,p.t-q.t),.44,.81);
      for(let j=0;j<6;j++){
        const i=direction===1?j:5-j;
        if(i===finger.last||(i-q.n)*direction<0||(p.n-i)*direction<0)continue;
        const a=q.y-rest(i,q.x),b=p.y-rest(i,p.x);
        if(a===b)continue;
        const crossing=q.x+(p.x-q.x)*a/(a-b);
        if(crossing<pin-10||crossing>W)continue;
        cancelReply();pluck(i,force);finger.last=i;
      }
      finger.prev=p;
    }
    canvas.onpointermove=e=>{
      const samples=active.size&&e.getCoalescedEvents?.();
      if(samples?.length)samples.forEach(move);
      else move(e);
    };
    canvas.onpointerleave=()=>highlight(-1);
    canvas.onpointerup=e=>{
      if(active.has(e.pointerId))move(e);
      active.delete(e.pointerId);highlight(-1);
    };
    canvas.onpointercancel=canvas.onlostpointercapture=e=>active.delete(e.pointerId);
    function key(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return false;
      const k=e.key.toLowerCase(),i=keys.indexOf(k);
      if(k!==' '&&loops?.key(e))return true;
      if(k===' '&&root.contains(e.target)&&e.target.closest('button')&&e.target.matches(':focus-visible')&&!e.shiftKey)return false;
      if(k!==' '&&k!=='z'&&i<0&&!/^[1-6]$/.test(k)&&k!=='arrowup'&&k!=='arrowdown')return false;
      e.preventDefault();
      if(e.repeat)return true;
      if(k===' '||k==='arrowdown'||k==='arrowup')strum(k==='arrowup'||k===' '&&e.shiftKey);
      else if(k==='z'){if(history.length)choose(history.pop(),false)}
      else if(i>=0){cancelReply();pluck(i)}
      else choose(+k-1);
      return true;
    }
    function destroy(){
      closed=true;
      plate.removeEventListener('load',ready);
      cancelReply();cancelAnimationFrame(frame);
      unwatch?.();loops?.destroy();
      stopLight?.();observer.disconnect();active.clear();root.remove();
    }
    return {key,destroy};
  };
})();
