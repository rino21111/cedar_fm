/* The four inserts in the spiral notebook use the same low resolution
   regardless of device. Their subjects stay in the middle for narrow pages. */
(() => {
  'use strict'
  function print(canvas, scene) {
    const g=canvas.getContext('2d')
    canvas.width=144; canvas.height=46
    let seed=146+scene
    const next=()=> (seed=seed*16807%2147483647)/2147483647
    const rnd=n=>Math.floor(n*next())
    function r(x,y,w,h,ink) {
      g.fillStyle=ink
      g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    function circle(x,y,rad,ink) {
      for(let i=-rad;i<=rad;i++) {
        const half=Math.floor(Math.sqrt(rad*rad-i*i))
        r(x-half,y+i,half*2+1,1,ink)
      }
    }
    function sky(colors) {
      colors.forEach((col,i)=>r(0,i*7,144,46,col))
      for(let i=0;i<25;i++)r(rnd(144),rnd(24),2+rnd(15),1,'#ffeab522')
    }
    function ridge(low,amp,color,phase) {
      let grain=0
      for(let x=0;x<144;x++) {
        if(x%2===0)grain=.7*grain+next()*2-1
        const y=low+amp*(Math.sin(x/15+phase)+.4*Math.cos(x/4+phase))+grain
        r(x,y,1,46,color)
      }
    }
    function cedar(x,y,h,color) {
      r(x,y-h,1,h,color)
      for(let j=2;j<h-2;j++) {
        const w=Math.floor(.2*j*(.64+.36*(j%4)/3))
        r(x-w,y-h+j,2*w+1,1,color)
      }
    }
    if(scene===0) {
      sky(['#89bbaf','#afd1b3','#f9d99e','#ffda84'])
      for(let i=0;i<30;i++)r(rnd(144),11+rnd(8),rnd(13),1,'#fff0bc')
      circle(81,12,8,'#fff6be')
      ridge(21,4,'#9ca776',.86)
      ridge(26,4,'#59846b',1.4)
      for(let i=0;i<77;i++)cedar(rnd(144),30,5+rnd(8),'#547a59')
      ridge(30,3,'#cfb759',2.4)
      ridge(35,4,'#84983e',.7)
      for(const x of [0,8,15,21,40,50,57,95,118,130,137,143]){
        const h=14+Math.floor(Math.abs(x-73)/3)+rnd(4)
        cedar(x,36,h,'#1f4b40')
        cedar(x+2,36,h-4,'#356048')
      }
      for(let i=0;i<105;i++)r(rnd(144),32+rnd(10),1+rnd(4),1,'#ffe8937d')
      ridge(40,2,'#43603b',2.8)
      for(let i=0;i<115;i++) {
        const x=rnd(144),y=38+rnd(8)
        r(x,y,1,5,'#728037')
        r(x,y,1+rnd(2),1,['#ffab33','#e47338','#fff6bf','#ffdd63'][rnd(4)])
      }
    }else if(scene===1) {
      sky(['#41546c','#486b80','#759098','#a3bfc1'])
      ridge(16,3,'#46767a',1.1)
      ridge(23,7,'#2d5258',1.4)
      for(let i=0;i<89;i++)cedar(rnd(144),33,6+rnd(18),'#24444d')
      r(0,32,144,14,'#162b37')
      r(0,35,144,1,'#ad9980')
      for(let x=4;x<144;x+=35) {
        for(let j=0;j<35;j++)r(x+j,8+Math.sin(Math.PI*j/35)*3,1,1,'#162b37')
        r(x,6,1,30,'#132730')
        r(x-3,7,8,2,'#132730')
        r(x+1,12,7,1,'#162b37')
      }
      for(let i=0;i<4;i++) {
        const x=69-i*37
        r(x+1,19,33,14,'#212334')
        r(x,21,35,10,'#932d32')
        r(x+1,20,33,2,'#e55a37')
        r(x,22,35,6,'#e8ac69')
        r(x,29,35,3,'#d34c27')
        for(let j=0;j<5;j++){
          r(x+2+j*6,23,5,4,'#433849')
          r(x+2+j*6,23,4,3,'#ffe19a')
          if(rnd(3)===0)r(x+4+j*6,25,2,2,'#886454')
        }
        r(x+30,21,3,10,'#b83a31')
        r(x+31,23,2,4,'#373748')
        r(x+5,32,6,2,'#141b2b');r(x+25,32,6,2,'#141b2b')
      }
      r(102,22,2,6,'#f5cd78')
      r(103,29,3,2,'#fffcc4')
      r(105,30,15,1,'#ffe79c5e')
      for(let i=0;i<54;i++)r(rnd(104),37+rnd(9),rnd(5)+1,1,['#346077','#923f35','#e4a554'][rnd(3)])
      for(let i=0;i<12;i++)cedar(107+rnd(38),46,8+rnd(29),'#162333')
      for(let i=0;i<161;i++)r(rnd(144),rnd(44),1,2+rnd(3),'#b1e6e644')
    }else if(scene===2) {
      sky(['#cf7244','#f6ab52','#fbbf66','#fed682'])
      for(let x=4;x<139;x+=24){
        r(x,0,3,26,'#7c402c')
        r(x+3,0,1,26,'#a54f2c')
      }
      r(0,10,144,2,'#b65d30'); r(0,23,144,23,'#843329')
      r(0,24,144,22,'#c3642e');r(0,27,144,18,'#9c4432')
      for(let i=0;i<58;i++)r(rnd(144),24+rnd(22),8+rnd(36),1,'#fe9d4959')
      for(let i=0;i<10;i++){
        const x=18+rnd(22),y=4+rnd(13)
        r(x,y,1,22-y,'#395339')
        circle(x,y,2+rnd(3),'#476239')
        r(x-2,y-1,3,1,'#a1ac47')
      }
      r(18,16,22,11,'#523439');r(19,16,19,9,'#2b6162');r(17,16,23,2,'#54816b')
      r(92,31,38,9,'#451e28');r(93,30,35,7,'#df9943')
      for(let i=0;i<3;i++){
        const x=93+i*8
        circle(x+6,30,5,'#813e2a')
        circle(x+6,29,5,'#c47736')
        r(x+2,27,6,1,'#f6b64b')
      }
      r(35,37,47,4,'#5f2830')
      r(51,34,40,4,'#632a2b')
      r(51,34,39,2,'#ee9b4c')
      circle(84,25,6,'#ffe2ac');circle(84,25,4,'#b05a30')
      r(61,16,22,16,'#8b3627');r(62,15,21,16,'#ffd38a')
      r(62,18,20,13,'#e18847');r(63,29,18,4,'#c06938')
      r(65,31,14,4,'#a5502d');r(72,19,10,10,'#ffbc57')
      r(63,16,18,3,'#4c2530');r(65,17,10,1,'#9a4d2a')
      for(let i=0;i<12;i++){
        r(67+1.5*Math.sin(i*.61),13-i,2,1,'#fff2cbaf')
        r(74-1.2*Math.sin(i*.61),11-i,2,1,'#fff2cbcf')
      }
      r(58,37,16,1,'#ffc45f')
    }else{
      sky(['#15254d','#244279','#4b65a4','#906b9b','#d29183'])
      for(let i=0;i<48;i++)r(rnd(144),rnd(18),1,1,'#f7dcc3')
      circle(61,10,6,'#ffe7b3')
      circle(63,8,5,'#284578')
      ridge(24,4,'#4d4f82',.77)
      ridge(27,6,'#233862',1.14)
      r(0,33,144,13,'#535789')
      for(let i=0;i<43;i++)r(55+rnd(12),33+rnd(11),2+rnd(5),1,'#ffce8b6e')
      for(let i=0;i<43;i++)r(rnd(144),30+rnd(3),1+rnd(2),1,'#fcad6f')
      ridge(39,5,'#162845',2.71)
      for(let i=0;i<45;i++){
        const x=rnd(144)
        if(x<46||x>91)cedar(x,43,rnd(25)+8,'#112139')
      }
      for(let i=0;i<24;i++){
        const w=Math.floor(i/7)
        r(81-w,9+i,1,1,'#842b48')
        r(81+w,9+i,1,1,'#db8b7b')
        if(i%5===0)r(80-w,9+i,3+w*2,1,'#a44859')
      }
      circle(81,8,2,'#de515e89');r(81,8,1,1,'#fff9dc')
      r(78,33,8,2,'#162845')
    }
  }

  function song(s,i) {
    return `<div class="pb-song">
      <button class="pb-play" data-play="${i}" aria-label="Play ${s.title}" aria-description="${s.description}">
        <canvas aria-hidden="true"></canvas>
        <span class="pb-details"><b>${s.title}</b>
          <small>${s.tempo} BPM &nbsp;·&nbsp; ${s.bars} bars</small>
        </span>
        <strong><i aria-hidden="true"></i>Play</strong>
      </button>
      <button class="pb-ink" data-load="${i}" aria-label="Load ${s.title} without starting playback">Load patch</button>
    </div>`
  }
  const crest='<svg aria-hidden="true" viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor"><path d="M6 0H8V2H9V4H10V5H11V6H9V7H10V8H11V9H12V10H10V11H12V12H13V13H8V16H6V13H1V12H2V11H4V10H2V9H3V8H4V7H5V6H3V5H4V4H5V2H6Z"/></svg>'
  const chapters=['Songs','My patches','Manual']
  const guide=[
    ['First notes', 'Hold a piano key or play on your keyboard. Use − and + to shift octaves.'],
    ['Change the tone', handWords('Drag a knob up or down. Double-tap to reset it. Press Z to undo.')],
    ['Write a loop', handWords('Tap Edit, pick a step and play a key. Rest clears a step. The arrows change bars. Space plays or pauses.')],
    ['Patch cables', 'Left-click two jacks or drag to patch. Right-click a wire to unplug. On touch, tap its input twice. Delete unplugs a focused input.'],
    ['Follow the sound', 'VCO A and B feed the mixer. The VCF filters the sound. The VCA sets the volume, then Echo feeds Output.'],
    ['Shape a note', 'Gate starts the envelope. ENV controls VCA volume. For a slow sweep, connect LFO Out to VCF CV and turn Rate down.']
  ]
  const keymap='<div class="pb-keymap" role="img" aria-label="White keys A S D F G H J K L semicolon, black keys W E T Y U O P">'+
    Array.from('ASDFGHJKL;',(key,i)=>{
      const sharp='WE TYU OP'[i]
      return '<span>'+key+(sharp&&sharp!==' '?'<i>'+sharp+'</i>':'')+'</span>'
    }).join('')+'</div>'
  function manual(start) {
    let text=guide.slice(start,start+3).map(([name,desc],i)=>
      '<section class="pb-tip"><b>'+name+'</b><p>'+desc+'</p>'+(!start&&!i?keymap:'')+'</section>').join('')
    if(start)text+='<div class="pb-legend"><i></i> Audio <i></i> CV <i></i> Gate</div>'
    return text
  }

  window.openPatchBook=function(host,state,api) {
    const inserts=api.inserts||[],titles=inserts.length?[...chapters,'Inserts']:chapters
    const oldFocus=document.activeElement
    const overlay=document.createElement('div')
    overlay.className='pb-overlay'
    overlay.setAttribute('role','dialog')
    overlay.setAttribute('aria-modal','true')
    overlay.setAttribute('aria-label','Patch book')
    overlay.tabIndex=-1
    overlay.innerHTML=`<div class="pb-cover">
      <nav class="pb-tabs" aria-label="Patch book pages">${titles.map((label,index)=>'<button data-leaf="'+index+'">'+label+'</button>').join('')}</nav>
      <div class="pb-stack"><div class="pb-sheets"></div></div>
      <button class="pb-shut" aria-label="Close patch book"><svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16"><path d="M2 2L14 14M14 2L2 14" stroke="currentColor" stroke-width="2.5"/></svg></button>
      <span role="status" class="pb-voice"></span>
    </div>`
    const find=q=>overlay.querySelector(q)
    let page=0,confirming=-1,done=-1
    const leaves=find('.pb-sheets')
    function slots(){
      return [0,1,2].map(i=>{
        const filled=state.slots?.[i]
        return `<section class="pb-slot">
          <small>0${i+1} &nbsp; / &nbsp; ${filled?Math.round(filled.tempo)+' BPM':'Empty'}</small>
          <b data-name="${i}"></b>
          <div class="pb-actions">${filled?'<button data-recall="'+i+'">Recall</button>':''}
          <button data-save="${i}">${done===i?'Saved':confirming===i?'Replace?':filled?'Replace':'Save here'}</button></div>
        </section>`
      }).join('')
    }
    function current(){
      return `<section class="pb-current"><canvas aria-hidden="true"></canvas>
        <small>ON THE RACK &nbsp; / &nbsp; ${Math.round(state.tempo)} BPM</small>
        <b data-source></b>
        <p>Save the notes, cables and dial settings together.</p>
        <div class="pb-actions"><button data-new>New loop</button>
        <button data-reset>Reset patch</button></div></section>`
    }
    function cards(side){
      const half=Math.ceil(inserts.length/2)
      if(!side)return inserts.slice(0,half).map(card).join('')
      if(inserts.length===1)return '<div class="pb-tip pb-listen"><b>At the keys</b><p>'+(
        inserts[0].hints||'Use Edit to make a new version of the melody here. Your original stays at the observatory.')+
        '</p><p>Play starts the loop. Load puts the cables in place with the clock stopped. Hold a piano key to try it.</p><p>Press Z to go back to the previous patch. You can save your version in My patches.</p></div>'
      return inserts.slice(half).map(card).join('')
    }
    function card(data){
      return '<section class="pb-card"><div class="pb-stub"><canvas width="114" height="92" aria-hidden="true"></canvas><div><small>'+data.title+'</small><b>'+data.tune+'</b></div></div>'+
       '<p>'+data.sheet+'</p><small class="pb-diagram">'+data.wire+'</small><div class="pb-actions">'+
       '<button data-demo="'+data.id+'" aria-label="Play '+data.tune+'">Play</button>'+
       '<button data-setup="'+data.id+'" aria-label="Load '+data.tune+'">Load patch</button></div></section>'
    }
    function stamp(el,data){
      const g=el.getContext('2d')
      if(!data.sky){
        g.save();g.translate(57,83);g.scale(1.8,1.8);Expansion.paint(g,data.id,0,0)
        g.restore()
      }else{
        g.fillStyle='#193548';g.fillRect(5,8,104,77)
        g.fillStyle='#ced5a2'
        for(let i=0;i<38;i++)g.fillRect(8+i*13%99,10+i*i*3%71,1,1)
        g.strokeStyle='#8394a1';g.lineWidth=1.5;g.beginPath()
        for(const [k,n] of data.sky.notes)g.lineTo(12+k*3,45+(72-n)*2)
        g.stroke()
        for(const [k,n] of data.sky.notes){
          const x=12+k*3,y=45+(72-n)*2
          g.fillStyle='#fda85b';g.fillRect(x-4,y-1,9,3);g.fillRect(x-1,y-4,3,9)
          g.fillStyle='#fff5c8';g.fillRect(x-1,y-1,3,3)
        }
      }
    }
    function render(next) {
      if(page!==next) {
        api.fx('page',.65)
        confirming=done=-1
      }
      page=next
      overlay.querySelectorAll('.pb-tabs button').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.leaf)===page))
      leaves.innerHTML=[0,1].map(side=>{
        const head=side?['Demo songs','Saved patches','Signal path',inserts.length===1?'Studio notes':'Patch sheets'][page]:['Patch book','My patches','Manual','Studio inserts'][page]
        const body=page===0?CedarSongs.slice(side*2,side*2+2).map((s,i)=>song(s,i+2*side)).join(''):
          page===1?(side?slots():current()):page===3?cards(side):manual(side*3)
        return `<div class="pb-page"><div class="pb-heading">${side?'':crest}${head}</div><div class="pb-main">${body}</div></div>`
      }).join('')
      leaves.querySelectorAll('canvas').forEach((el,i)=>{
        const slip=page===3?inserts[i]:page===1&&inserts.find(card=>card.id===state.insert)
        if(slip){
          el.width=114;el.height=92
          stamp(el,slip)
          el.classList.add('pb-print')
        }else print(el,page===1?Math.max(state.song,0):i)
      })
      if(page===1) {
        find('[data-source]').textContent=state.title
        leaves.querySelectorAll('[data-name]').forEach(el=>el.textContent=state.slots?.[+el.dataset.name]?.title||'')
      }
    }
    function switchTo(n) {
      render(n)
      find('[data-leaf="'+n+'"]').focus({preventScroll:true})
      find('.pb-stack').scrollTop=0
    }
    // Opening happens on the desk's pointerup. A touch browser can send
    // the subsequent click to whatever is now under that same fingertip.
    let pressedInside=false
    overlay.addEventListener('pointerdown',()=>{pressedInside=true})
    overlay.addEventListener('click',e=>{
      e.stopPropagation()
      if(e.detail&&!pressedInside)return
      const button=e.target.closest('button')
      if(e.target===overlay||button?.classList.contains('pb-shut')){api.close();return}
      if(!button)return
      const a=button.dataset
      if('leaf' in a){switchTo(+a.leaf);return}
      if('save' in a) {
        const i=Number(a.save)
        done=-1
        if(state.slots?.[i]&&confirming!==i) {
          confirming=i
          find('.pb-voice').textContent='Press again to replace slot '+(i+1)
        }else{
          api.saveSlot(i);done=i;confirming=-1
          find('.pb-voice').textContent='Saved in slot '+(i+1)
        }
        render(page)
        find('[data-save="'+i+'"]').focus({preventScroll:true})
      }else if('demo' in a||'setup' in a)api.insert(a.demo||a.setup,!!a.demo)
      else if('play' in a)api.play(+a.play)
      else if('load' in a)api.load(+a.load)
      else if('recall' in a)api.recall(+a.recall)
      else if('new' in a)api.blank()
      else if('reset' in a)api.reset()
    })
    host.append(overlay)
    render(0)
    overlay.focus({preventScroll:true})
    return {
      key(e) {
        if(e.key==='Tab') {
          const all=Array.from(overlay.querySelectorAll('button:not(:disabled)'))
          const idx=all.indexOf(document.activeElement)
          const next=idx<0?(e.shiftKey?all.length-1:0):(idx+(e.shiftKey?-1:1)+all.length)%all.length
          all[next].focus()
          return true
        }
        if(e.repeat)return true
        if(e.key==='Escape'||e.key.toLowerCase()==='b')api.close()
        if(e.key==='ArrowRight'||e.key==='ArrowLeft')switchTo((page+titles.length+(e.key==='ArrowRight'?1:-1))%titles.length)
        if(e.key===' '||e.key==='Enter') {
          if(overlay.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')document.activeElement.click()
          else if(page===0)find('[data-play="0"]').click()
          else if(page===3)find('[data-demo]').click()
        }
        if(e.key==='ArrowDown'||e.key==='ArrowUp')find('.pb-stack').scrollBy(0,e.key==='ArrowDown'?80:-80)
        return true
      },
      destroy() {
        overlay.remove()
        if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})
      }
    }
  }
})()
