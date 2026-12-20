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

  // A paper maker's label glued to the back inside the sound box.
  // Leave the two clear bands between the strings for the lettering
  // and the lake. They stay in shadow even when the strings catch light.
  function label(g){
    const {box,oval,line,dot,noise}=SceneRaster.pens(g)
    const p=SceneRaster.shape(g)(0,0)
    const ink='#401d1b'
    box(510,280,212,141,'#160d12')
    box(508,279,212,140,'#8b532e')
    box(510,281,208,135,'#c48242')
    box(514,285,200,128,ink)
    box(516,287,196,124,'#d89654')
    box(518,289,192,120,'#653625')
    box(519,290,190,118,'#cf8e4c')
    for(const x of [520,707])for(const y of [290,407]){
      oval(x,y,7,7,'#67351f');oval(x,y,6,6,'#c48148');oval(x,y,3,3,'#6c3520')
    }
    g.save()
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    PanelType.draw(g,'CEDAR',614,314,28,106)
    g.restore()
    for(const d of [-1,1]){
      const b=SceneRaster.shape(g)(614,315,d,1)
      b(ink,58,0,66,-3,72,0,66,3)
      b(ink,70,0,78,-1,87,0,78,1)
      b('#f2b272',64,0,66,-1,68,0,66,1)
    }
    // The little block print repeats the amber sun over the rack.
    box(529,332,170,59,'#572a21')
    box(531,334,166,55,'#e59e51')
    oval(644,353,16,16,'#a43e22')
    box(532,350,67,2,'#fcc467');box(608,345,32,1,'#ffca72')
    p('#79412b',531,363,558,347,568,351,578,344,594,352,610,349,632,360,651,358,672,350,698,357,698,380,531,380)
    p('#edb267',552,351,558,347,568,351,578,344,594,352,578,347,572,353,561,351,558,349)
    p('#30272a',531,354,565,364,580,359,612,366,652,366,686,354,697,356,697,389,531,389)
    p('#be733c',560,372,685,371,652,377,641,379,655,383,663,387,623,384,595,376)
    dot(584,374,'#eba45e',59);dot(626,377,'#fcd071',19);dot(634,380,'#ffbd6c',5)
    for(const [x,y,h] of [[537,343,29],[547,349,23],[556,356,17],[679,356,16],[687,345,27]]){
      const pine=SceneRaster.shape(g)(x,y,h/24,h/24)
      pine('#322127',0,0,4,8,2,8,6,13,4,13,8,20,2,19,2,24,-1,24,-1,19,-7,21,-4,14,-6,15,-2,8,-4,9)
    }
    line(577,399,603,399,'#8b4826')
    line(625,399,651,399,'#8b4826')
    p(ink,608,399,614,395,620,399,614,403)
    for(let j=0;j<20;j++)dot(521+noise(j)*172,297+noise(j+12)*106,'#7136233e',3+noise(j+5)*8)
    const shade=g.createRadialGradient(622,394,6,611,375,125)
    shade.addColorStop(0,'#280f1622');shade.addColorStop(.6,'#32151d47');shade.addColorStop(1,'#1c0b16a9')
    box(508,279,213,141,shade)
  }
  function detail(g){
    const {box,dot,oval,line,noise}=SceneRaster.pens(g)
    label(g)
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
    const refined=s?.musicArt==='refined'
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
