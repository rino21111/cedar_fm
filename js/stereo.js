/* The hi-fi is a listener on the house clock. Selecting another input never rewinds it. */
(() => {
  'use strict';
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const modes=['desk','fm','vinyl'];
  const sources={
    off:{label:'Receiver off',title:'Standby'},
    desk:{label:'Synth desk',title:'Keys'},
    fm:{label:'FM  94.7 MHz',title:'Relay'},
    vinyl:{label:'Vinyl  /  33⅓'}
  };
  const powerSymbol='<svg viewBox="0 0 32 32" width="26" height="26" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M16 3v12M9 7a12 12 0 1 0 14 0"/></svg>';

  // Custom VU scales. The pivot sits below the visible window.
  const marks=[[-50,'−20'],[-31,'−10'],[-13,'−5'],[1,'−3'],[11,'−1'],[20,'0'],[29,'1'],[39,'2'],[50,'3']];
  function meter(side){
    function polar(angle,r){
      const t=angle*Math.PI/180;
      return (140+r*Math.sin(t)).toFixed(2)+' '+(170-r*Math.cos(t)).toFixed(2);
    }
    function arc(a,b,r,stroke,w){
      return '<path d="M'+polar(a,r)+' A'+r+' '+r+' 0 0 1 '+polar(b,r)+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'"/>';
    }
    const ink='#382713',hot='#ad3d21';
    let face=arc(-50,20,123,ink,2.6)+arc(20,50,123,hot,5);
    marks.forEach(([a,text],i)=>{
      const fill=a>=20?hot:ink;
      const [x,y]=polar(a,151).split(' ');
      face+='<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="14" transform="rotate('+a+' '+x+' '+y+')">'+text+'</text>';
      const end=marks[i+1]?.[0]??a;
      for(let j=0;j<(i===marks.length-1?1:4);j++){
        const t=a+(end-a)*j/4;
        face+='<path d="M'+polar(t,123)+' L'+polar(t,j?130:137)+'" stroke="'+fill+'" stroke-width="'+(j?1.3:2.5)+'"/>';
      }
    });
    return '<div class="cr-meter"><svg viewBox="0 0 280 119" aria-hidden="true">'+
      '<g text-anchor="middle" font-family="Cedar,monospace" font-weight="bold" dominant-baseline="central">'+face+
      '<text x="140" y="74" font-size="20" fill="'+ink+'" letter-spacing="2">VU</text>'+
      '<text x="140" y="99" font-size="14" letter-spacing="2" fill="#795428">'+side+'</text></g>'+
      '<g class="cr-pointer"><path d="M138 171 139.4 27h1.2l1.4 144" fill="#271c18"/></g></svg></div>';
  }
  function dial(){
    let ticks='';
    for(let i=0;i<=100;i++){
      const x=24+i*4.5;
      ticks+='<path d="M'+x+' 61v-'+(i%10===0?22:i%5===0?15:9)+'" stroke="currentColor" stroke-width="'+(i%5===0?2:1.3)+'"/>';
      if(i%10===0)ticks+='<text x="'+x+'" y="29" text-anchor="middle" fill="currentColor" font-family="Cedar,monospace" font-size="17">'+(88+i/5)+'</text>';
    }
    return '<svg class="cr-dial" viewBox="0 0 498 80" aria-hidden="true">'+ticks+
      '<path d="M24 61H474" stroke="currentColor" stroke-width="1"/>'+
      '<g class="cr-beam"><path d="M174.75 4v69" stroke="#ff6f33" stroke-width="4"/>'+
      '<path d="M174.75 4v69" stroke="#ffedaf" stroke-width="1"/><path d="M167.75 5h14l-7 9Z" fill="#ffbd78"/></g></svg>';
  }
  // The scale and scenery are printed on the back of the tuner glass.
  // Leave the red line and both moving needles on their original SVG
  // pivots. No re-rasterization as the signal or the audio mix changes.
  function dials(root){
    function print(svg,w,h,draw){
      const plate=document.createElement('canvas')
      plate.width=w;plate.height=h
      const g=plate.getContext('2d')
      g.textAlign='center';g.textBaseline='middle'
      draw(g,SceneRaster.pens(g),SceneRaster.shape(g)(0,0))
      const image=document.createElementNS(svg.namespaceURI,'image')
      image.setAttribute('width',w);image.setAttribute('height',h)
      image.setAttribute('href',plate.toDataURL())
      svg.replaceChildren(image,svg.lastElementChild)
    }
    print(root.querySelector('.cr-dial'),498,80,(g,{line,box,dot},p)=>{
      // A low silhouette of the relay mast marks 94.7. The numbers
      // remain clear of the peak and the actual tuning hairline.
      p('#2c5360',0,64,19,54,22,56,48,43,108,57,152,33,163,41,178,37,198,46,207,41,233,54,265,38,277,42,290,35,337,55,357,49,370,54,410,36,442,53,469,39,498,48,498,80,0,80)
      p('#18394a',0,56,18,52,42,60,79,54,110,64,146,48,167,54,174,50,203,61,251,53,262,59,296,47,339,61,375,48,399,62,449,50,467,53,498,38,498,80,0,80)
      p('#112639',0,43,41,61,134,71,171,54,212,70,298,70,399,55,438,71,498,49,498,80,0,80)
      for(const x of [0,9,13,292,396,412,479,484,496]){
        const y=x%5+41
        p('#132739',x,y,x-5,y+13,x-2,y+12,x-9,y+24,x-6,y+22,x-11,76,x+10,76,x+3,y+20,x+6,y+21,x+2,y+12,x+4,y+13)
      }
      for(const d of [-1,1]){
        line(175,31,175+d*8,70,'#fa7039',2)
        for(let j=0;j<4;j++)line(175-d*(j+1),34+8*j,175+d*(j+3),42+8*j,'#e48039')
      }
      for(let i=0;i<=100;i++){
        const x=Math.round(24+4.5*i),h=i%10===0?21:i%5===0?15:9
        box(x,62-h,i%5?1:2,h,i%5?'#9ecfc6':'#ffe6a7')
        if(i%10===0){
          g.fillStyle='#ffdd9d';PanelType.draw(g,88+i/5,x,26,20)
        }
      }
      dot(24,62,'#e8d090',451)
      for(const [x,y,w] of [[30,14,1],[91,2,2],[132,10,1],[308,7,2],[321,12,1],[379,5,1],[469,11,1]])dot(x,y,'#a4d1d0',w)
    })
    root.querySelectorAll('.cr-meter svg').forEach((svg,i)=>print(svg,280,119,(g,{line,box,dot},p)=>{
      const paper=g.createRadialGradient(128,101,22,148,75,155)
      paper.addColorStop(0,'#fff3bd');paper.addColorStop(.64,'#ffca76');paper.addColorStop(1,'#db7d3e')
      box(0,0,280,119,paper)
      const ink='#412021',red='#b72514'
      const polar=(a,r)=>[140+r*Math.sin(a*Math.PI/180),170-r*Math.cos(a*Math.PI/180)]
      for(let a=-50;a<50;a++){
        line(...polar(a,123),...polar(a+1,123),a<20?ink:red,a<20?2:4)
        line(...polar(a,115),...polar(a+1,115),a<20?'#a76841':'#b74020')
      }
      for(const [j,[a,text]] of marks.entries()){
        const b=marks[j+1]?.[0],col=a<20?ink:red
        line(...polar(a,124),...polar(a,137),col,2)
        if(b!=null)for(let k=1;k<4;k++){
          const t=a+(b-a)*k/4
          line(...polar(t,124),...polar(t,131),col)
        }
        g.fillStyle=col;PanelType.draw(g,text,...polar(a,151),18)
      }
      g.fillStyle=ink;PanelType.draw(g,'VU',140,74,21)
      g.fillStyle='#70412c';PanelType.draw(g,i?'RIGHT':'LEFT',140,97,16)
      dot(81,97,'#9b5a30',22);dot(176,97,'#9b5a30',22)
      for(const x of [77,201])p('#924327',x,93,x+4,97,x,101,x-4,97)
      p('#fff6c925',0,0,101,0,39,119,0,119)
      p('#fff6c931',111,0,119,0,57,119,49,119)
    }))
  }
  // Listen in parallel. The analyser has no output connection, so opening this
  // panel cannot add gain to the speakers or to the cassette recorder.
  function monitor(bus){
    if(!bus)return null;
    const ctx=bus.context;
    const split=ctx.createChannelSplitter(2);
    const channels=[ctx.createAnalyser(),ctx.createAnalyser()];
    const samples=new Float32Array(2048);
    channels.forEach((node,i)=>{
      node.fftSize=samples.length;
      split.connect(node,i);
    });
    bus.connect(split);
    return {
      level(i){
        channels[i].getFloatTimeDomainData(samples);
        let sum=0;
        for(let j=0;j<samples.length;j++)sum+=samples[j]*samples[j];
        // The dial's 0 VU mark is at 70% of its travel. Reference RMS 0.10.
        return clamp(7*Math.sqrt(sum/samples.length),0,1);
      },
      destroy(){bus.disconnect(split);split.disconnect()}
    };
  }
  window.openStereo=function(host,state,api){
    const root=document.createElement('div');
    root.className='cr-stereo';
    root.innerHTML='<div class="cr-wood"><div class="cr-face">'+
      '<div class="cr-glass"><div class="cr-track" aria-live="polite"><div><i></i><span></span></div><strong></strong></div>'+
      '<div class="cr-band">'+dial()+'</div><button type="button" class="cr-patch" hidden>Patch in <span aria-hidden="true">→</span></button></div>'+
      '<div class="cr-meters">'+meter('LEFT')+meter('RIGHT')+'</div>'+
      '<div class="cr-selector"><button type="button" class="cr-power" title="Power (Space)" aria-label="Power">'+powerSymbol+'</button>'+
      '<div class="cr-buttons" role="group" aria-label="Music source">'+modes.map((m,i)=>'<button type="button" title="'+['Desk','FM','Vinyl'][i]+' ('+(i+1)+')" data-input="'+m+'"><i></i>'+['Desk','FM','Vinyl'][i]+'</button>').join('')+
      '</div></div>'+
      '<div class="cr-volume"><div class="cr-name">Music</div><div class="cr-control"><div class="cr-knob" role="slider" tabindex="0" title="Music volume · drag or use arrow keys" aria-label="Music volume" aria-valuemin="0" aria-valuemax="100"><div><i></i></div></div></div>'+
      '<div class="cr-level"><button type="button" class="cr-minus" aria-label="Quieter">−</button><output></output><button type="button" class="cr-plus" aria-label="Louder">+</button></div></div>'+
      '</div></div>';
    host.appendChild(root);
    if(state.musicArt==='refined'){
      root.classList.add('cr-refined')
      dials(root)
    }
    const $=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
    const knob=$('.cr-knob'),read=$('.cr-level output'),power=$('.cr-power'),jack=$('.cr-patch'),choices=all('[data-input]'),needles=all('.cr-pointer');
    const title=$('.cr-track strong'),label=$('.cr-track span');
    const grade=()=>Math.round(clamp(state.music,0,1)*100);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    // A long side name should still be readable on the small tuner.
    // Pause at either end, so the first and last words are legible.
    const face=new ResizeObserver(()=>{
      const strip=title.firstElementChild
      if(!strip)return
      strip.getAnimations().forEach(a=>a.cancel())
      const travel=strip.offsetWidth-title.clientWidth
      if(travel>1&&!reduced.matches&&!state.calm){
        strip.animate([
          {transform:'none'},{transform:'none',offset:.18},
          {transform:'translateX(-'+travel+'px)',offset:.82},
          {transform:'translateX(-'+travel+'px)'}
        ],{duration:Math.max(4800,travel*27),direction:'alternate',iterations:Infinity})
      }
    })
    function displayTitle(text){
      if(title.textContent===text)return
      title.textContent=text;title.title=text
      face.disconnect()
      if(reduced.matches||state.calm)return
      const strip=document.createElement('span')
      strip.textContent=text
      strip.style.cssText='display:block;width:max-content'
      title.replaceChildren(strip)
      face.observe(title)
    }
    let previous=modes.includes(state.source)?state.source:(modes.includes(state.lastInput)?state.lastInput:'fm');
    if(previous==='vinyl'&&!state.recordLoaded)previous='fm';
    let grab,raf,meters,cache='',lastTick=0;
    const vals=[0,0];
    function showVolume(){
      const v=grade();
      knob.style.setProperty('--turn',(-137+2.74*v)+'deg');
      knob.setAttribute('aria-valuenow',v);
      knob.setAttribute('aria-valuetext',v+' percent');
      read.value=v+'%';
    }
    // The receiver also spells out the little station ident when muted.
    const ident=[]
    function clearIdent(){
      ident.splice(0).forEach(clearTimeout)
    }
    function station(){
      const r=state.look||{},caller=window.Summit?.guest?.(state)
      // While a neighbor has the frequency to themselves, say who it is.
      if(caller?.solo)return caller.label
      if(window.Records?.albums[state.discover?.broadcast]?.custom)return Records.title(state.discover.broadcast)
      if(state.discover?.broadcast&&window.Summit&&(!r.relay||r.echo))return window.Summit.title(state.discover.broadcast)
      if(r.lights)return 'Four stars · 33⅓'
      if(r.echo)return 'West · night'
      if(!r.relay)return 'Relay 04 · 12×'
      if(!ident.length){
        const voicings=[[50,57,66],[47,57,62],[43,55,59],[45,57,64]]
        voicings.forEach((chord,i)=>chord.forEach((note,j)=>{
          ident.push(setTimeout(()=>api.note(note,.38-j*.04,'guitar'),170+540*i+46*j))
        }))
      }
      return 'D · Bm7 · G · A'
    }
    function refresh(){
      const s=state.source,off=s==='off',noWire=s==='desk'&&!state.patch.step;
      const meta=sources[s]||sources.off;
      root.dataset.source=s;
      root.classList.toggle('cr-idle',off);
      root.classList.toggle('cr-ready',noWire);
      label.textContent=noWire?'Synth idle':meta.label;
      if(s!=='fm')clearIdent()
      displayTitle(s==='vinyl'?window.Records.title(state.recordLoaded):s==='desk'?state.patch.title:s==='fm'?station():meta.title)
      power.setAttribute('aria-pressed',String(!off));
      power.setAttribute('aria-label',off?'Power on':'Power off');
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.input===s)));
      jack.hidden=!noWire;
      showVolume();
      cache=[s,state.music,state.patch.step].join('/');
    }
    function source(s){
      if(s==='vinyl'&&(!state.recordLoaded||state.recordHand||state.source==='vinyl')){
        api.fx('click');api.turntable();return;
      }
      if(s===state.source)return;
      if(s!=='off')previous=s;
      state.lastInput=previous;
      state.source=s;
      api.fx('click');
      api.save();
      refresh();
    }
    function setVolume(v){
      v=clamp(Math.round(v),0,100);
      if(v===grade())return;
      state.music=v/100;
      showVolume();api.save();
    }
    const toggle=()=>source(state.source==='off'?previous:'off');
    power.onclick=toggle;
    choices.forEach(b=>b.onclick=()=>source(b.dataset.input));
    jack.onclick=()=>{api.fx('click');api.synth()};
    $('.cr-minus').onclick=()=>setVolume(grade()-5);
    $('.cr-plus').onclick=()=>setVolume(grade()+5);
    knob.onpointerdown=e=>{
      if(e.button!==0||grab)return;
      knob.setPointerCapture(e.pointerId);
      grab={id:e.pointerId,x:e.clientX,y:e.clientY,value:grade(),moved:false};
      knob.classList.add('cr-turn');
    };
    knob.onpointermove=e=>{
      if(!grab||grab.id!==e.pointerId)return;
      const d=grab.y-e.clientY+e.clientX-grab.x;
      if(!grab.moved&&Math.abs(d)<2)return;
      grab.moved=true;
      setVolume(grab.value+d*.72);
    };
    knob.onpointerup=e=>{
      if(!grab||e.pointerId!==grab.id)return;
      if(!grab.moved){
        const r=knob.getBoundingClientRect();
        const x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
        if(Math.hypot(x,y)>r.width*.13)setVolume((Math.atan2(x,-y)*180/Math.PI+137)/2.74);
      }
      grab=null;knob.classList.remove('cr-turn');
    };
    knob.onpointercancel=()=>{grab=null;knob.classList.remove('cr-turn')};
    knob.addEventListener('wheel',e=>{e.preventDefault();setVolume(grade()-Math.sign(e.deltaY)*3)},{passive:false});
    function key(e){
      if(e.altKey||e.ctrlKey||e.metaKey)return false;
      const k=e.key;
      const step=e.shiftKey?1:5;
      const v={ArrowUp:step,ArrowRight:step,ArrowDown:-step,ArrowLeft:-step,
        '-':-step,'=':step,'+':step,Home:-100,End:100,PageUp:10,PageDown:-10}[k];
      if(v!==undefined)setVolume(grade()+v);
      else if(k===' '){
        if(e.target?.closest?.('button')&&e.target.matches(':focus-visible'))return false;
        if(!e.repeat)toggle();
      }else if(/^[123]$/.test(k)){if(!e.repeat)source(modes[Number(k)-1])}
      else return false;
      e.preventDefault();return true;
    }
    // The receiver cycles a pair of short radio-text bulletins between idents.
    let lastBulletin=-1,calling=false
    function update(t){
      if(t-lastTick>30){
        lastTick=t;
        if(cache!==[state.source,state.music,state.patch.step].join('/'))refresh();
        const bulletin=state.source==='fm'?Math.floor(state.elapsed%28/4):0
        if(state.source==='fm'&&bulletin!==lastBulletin&&!window.Records?.albums[state.discover?.broadcast]?.custom){
          const wx=ValleyDay.forecast(state)
          if(bulletin===4)displayTitle(wx.title+' · '+wx.high+'°')
          if(bulletin===5)displayTitle(ValleyDay.low(state)?'Low water':ValleyDay.low(state,1)?'Lake falling':'Next · '+ValleyDay.forecast(state,1).title)
          if(bulletin===6)displayTitle(station())
        }
        lastBulletin=bulletin
        const solo=!!(state.source==='fm'&&window.Summit?.guest?.(state)?.solo)
        if(solo!==calling){calling=solo;if(state.source==='fm')displayTitle(station())}
        const live=!root.classList.contains('cr-idle')&&jack.hidden&&!state.muted&&!state.paused;
        const still=reduced.matches||document.body.classList.contains('calm');
        const phase=(api.phase?.()||0)*16;
        const bar=state.source==='desk'?phase:t/1000;
        const a=bar*(state.source==='fm'?8.38:6.28);
        if(!meters&&live&&!still)meters=monitor(window.Sound?.musicBus);
        needles.forEach((p,i)=>{
          const swing=.57+.19*Math.sin(a+i*.4)+.09*Math.sin(a*2.3+i)+.11*Math.sin(.37*a+i);
          const signal=still ? .57 : swing;
          const target=live ? meters&&!still ? meters.level(i) : signal*Math.sqrt(state.music) : 0;
          vals[i]+=(target-vals[i])*(still ? 1 : target>vals[i] ? .38 : .18);
          p.setAttribute('transform','rotate('+(-51+102*clamp(vals[i],0,1)).toFixed(1)+' 140 170)');
        });
      }
      raf=requestAnimationFrame(update);
    }
    refresh();
    raf=requestAnimationFrame(update);
    return {key,destroy(){clearIdent();face.disconnect();cancelAnimationFrame(raf);meters?.destroy();root.remove()}};
  };
})();
