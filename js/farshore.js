/* Camp Sundown. The last dance survives in three places: the One Pine
   cairn, a silent reel, and pencil marks on the backs of the paddles. */
(()=>{
 'use strict'
 const {sin,cos,PI,round,min,max,floor,abs}=Math
 const tune=[60,64,67,69,67], legend='C  E  G  A  G'
 const clamp=x=>max(0,min(1,x))
 const kelp=['fishwater','offshore','voyage']
 const rooms={
  island:{title:'One Pine Island',art:'island',outside:true,needs:[...kelp,'lake'],arrival:[109,425,'right'],bounds:[29,388,932,510,[136,0,371,410],[460,0,535,395]]},
  camp:{title:'Camp Sundown',art:'camp',outside:true,needs:[...kelp,'lake'],arrival:[121,418,'right'],bounds:[28,389,933,510]},
  lodge:{title:'The rec hall',art:'lodge',outside:false,needs:['camp','island','voyage','fernpool','deck-night','station','fernbridge'],arrival:[93,384,'right'],bounds:[32,361,927,511,[715,0,933,371],[363,459,563,540],[221,434,336,466]]}
 }
 const prints=s=>window.CedarFilm?.prints?.(s)||[]
 function items(s,A){
  const room=s.room,d=s.discover
  if(room==='camp'||room==='island')A('boardAgain','Take the boat',0,235,180,137,76,391,'up')
  if(room==='island'){
   A('canoe','Look under the canoe',149,324,233,87,...(d.sunKey?[249,421,'up']:[416,419,'left']))
   A('cairn','Touch the stones',450,295,93,92,493,400,'up')
   A('pine','Sit under the pine',581,180,230,214,717,409,'up')
   if(!d.sunKey)A('islandDig','Look in the sand',365,387,71,45,416,419,'left')
  }else if(room==='camp'){
   A('ropeFlag',d.flag?'Lower the pennant':'Raise the pennant',242,49,90,328,276,397,'up')
   A('messBell','Ring the camp bell',332,214,79,157,337,398,'right')
   A('greenLockers','Read the duty card',438,206,117,103,499,397,'up')
   A('hallDoor',d.sunKey?'Open the rec hall':'Check the padlock',615,190,215,192,733,393,'up')
   if(d.binoculars)A('towerView','Look across the water',123,102,77,119,180,405,'up')
  }else if(room==='lodge'){
   A('hallExit','Back to the shore',0,126,123,237,74,369,'up')
   A('film',started==null?'Run the projector':'Stop the projector',362,360,210,180,466,444,'down')
   A('screening','Watch the film',296,66,391,242,382,385,'up')
   A('watchHall','Sit on the bench',201,411,144,60,292,423,'down')
   A('upright','Play the piano',705,184,227,187,827,373,'up')
   A('paddles','Read the paddles',142,76,150,247,227,367,'up')
   if(reel.length)A('personalReel','Thread the other reel',576,425,120,115,620,453,'down')
  }
 }

 // A little beating between strings, slight inharmonicity and a short
 // hammer thump. Release damps the strings without cutting off the tail.
 function strike(m,level=.8,delay=0,c=Sound.ctx,out=Sound.musicBus){
  if(!c||!out||(document.hidden&&!c.startRendering))return
  const at=c.currentTime+delay,hz=440*2**((m-69)/12)
  const damper=c.createGain(),partials=[]
  // A harder hammer strike brings out the high partials, especially at
  // the very start. Apply the same voicing on the projector and on tape.
  const hardness=.5+.69*clamp(level)
  damper.connect(out)
  for(const [ratio,v,tail] of [[1,1,3.6],[1.0024,.46,2.77],[2.001,.47,1.76],[3.006,.25,.95],[4.012,.08,.46],[6.04,.046,.21],[.52,.16,.078]]){
   const q=c.createOscillator(),g=c.createGain()
   q.frequency.value=hz*ratio
   const touch=ratio>1.5?hardness**min(2,(ratio-1)*.62):ratio<1?hardness:1
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.104*level*v*touch,at+.005)
   g.gain.exponentialRampToValueAtTime(.037*level*v*touch,at+min(.185,tail*.5))
   g.gain.exponentialRampToValueAtTime(.0001,at+tail)
   q.connect(g);g.connect(damper);q.start(at);q.stop(at+tail+.025)
   partials.push([q,at+tail+.025])
  }
  return (duration,release=.032)=>{
   const when=duration==null?c.currentTime:at+duration
   const atRelease=max(when,at+.072)
   damper.gain.setTargetAtTime(0,atRelease,release)
   // A sweep across all seventeen keys needn't leave a hundred silent
   // strings running until the end of their natural decay.
   const end=atRelease+release*7
   for(const [q,until] of partials)if(until>end)q.stop(end)
  }
 }
 // Compound time. The high line quotes the closing call over a descending
 // left hand. Scores use centiseconds so hand-played chords stay intact.
 function closingWaltz(){
  const score=[]
  const bars=[
   [48,55,64,60,64,67,69,67],[47,55,62,67,0,64,62,0],[45,52,60,60,64,67,72,71],[43,52,59,67,0,64,0,0],
   [41,48,57,65,69,72,76,74],[40,48,55,72,0,67,64,0],[38,45,53,62,65,69,72,67],[43,50,59,64,0,62,0,0],
   [45,52,60,60,64,67,69,67],[44,52,59,71,0,69,67,0],[43,48,55,64,67,72,74,76],[42,48,57,74,0,69,0,0],
   [41,48,57,72,0,69,67,65],[40,48,55,64,0,67,72,0],[38,45,53,69,0,65,62,59],[36,43,52,60,64,67,72,0]]
  bars.forEach(([bass,fifth,third,...line],i)=>{
   const t=i*204
   score.push([t,bass,165,59],[t+34,fifth,116,39],[t+69,third,103,41],[t+137,fifth,61,36])
   line.forEach((n,j)=>{if(n)score.push([t+[0,34,68,103,137][j],n,j<4&&line[j+1]?53:114,j?55:67])})
  })
  return {length:bars.length*204,score:score.sort((a,b)=>a[0]-b[0])}
 }
 const waltz=closingWaltz()
 function scoreFor(d){
  if(d.campScore)return waltz
  if(d.rewind&&d.previousTake?.score?.length)return d.previousTake
  return d.hallTake?.score?.length?d.hallTake:waltz
 }
 // Play all events that crossed the play head, including chords at the
 // same instant. Skip missed notes after a tab is restored.
 function perform(track,prev,t,gain,show){
  const {length,score}=track,offset=floor(t/length)*length
  for(const cycle of [offset-length,offset]){
   if(cycle<0||cycle+length<prev)continue
   for(const [at,n,len,v] of score){
    if(cycle+at>t)break
    if(cycle+at<=prev||cycle+at<t-15)continue
    strike(n,v*.01*gain)?.(len*.01)
    show?.(n,len)
   }
  }
 }
 const whites=[60,62,64,65,67,69,71,72,74,76]
 const blacks=[61,63,66,68,70,73,75]
 const keys='awsedftgyhujkolp;'
 const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
 const time=()=>performance.now()/10
 let livePiano
 // A change of view releases fingers, but leaves the take and any
 // half-played closing song on this same bench.
 const bench=new WeakMap()
 function manual(s,api,changed=()=>{},reflect=()=>{}){
  const d=s.discover,held=new Map(),ringing=new Map()
  const phrase=bench.get(s)||{played:[],take:null,start:null}
  bench.set(s,phrase)
  let foot=false,space=false,frame=null
  const playing=n=>[...held.values()].some(k=>k.n===n)
  function stop(k){
   k.off?.()
   if(k.event)k.event[2]=min(360,max(8,round(time()-k.at)))
  }
  function damp(){
   for(const k of ringing.values())stop(k)
   ringing.clear()
  }
  function pedal(down,keyboard=false){
   const was=foot||space
   if(keyboard)space=down
   else foot=down
   if(!foot&&!space)damp()
   if(was!==(foot||space))changed()
  }
  function release(id){
   const k=held.get(id)
   if(!k)return
   held.delete(id)
   if(!playing(k.n)){
    if(foot||space)ringing.set(k.n,k)
    else stop(k)
    reflect(k.n)
   }
  }
  function cancel(){
   for(const id of held.keys())release(id)
   pedal(false);pedal(false,true)
  }
  function finish(){
   cancelAnimationFrame(frame);frame=null
   cancel()
   const {take,start}=phrase
   if(take?.length){
    const end=round(time()-start)
    const tail=max(...take.map(([at,,len])=>at+len))+30
    if(d.hallTake)d.previousTake=d.rewind&&d.previousTake?d.previousTake:d.hallTake
    d.rewind=false
    d.hallTake={score:take,length:max(120,min(3030,max(tail,min(end,tail+200))))}
    d.campScore=false;api.save()
   }
   phrase.take=null;phrase.start=null;changed()
  }
  function tick(){
   if(phrase.start!=null&&time()-phrase.start>=3000){finish();return}
   frame=requestAnimationFrame(tick)
  }
  function toggle(){
   api.fx('tape',.65)
   if(phrase.take){finish();return}
   cancel()
   phrase.take=[]
   changed()
  }
  function press(id,i,depth=.55){
   const n=60+i
   if(held.get(id)?.n===n)return
   release(id)
   if(!Number.isInteger(i)||i<0||i>=keys.length)return
   // Several fingers may share one physical key, but there's only
   // one hammer. Lift the last finger to put the damper back.
   for(const k of held.values())if(k.n===n){held.set(id,k);return}
   const old=ringing.get(n)
   if(old){stop(old);ringing.delete(n)}
   const at=time(),level=round(100*(.31+.69*clamp(depth)**.85))
   const k={at,n,off:strike(n,level*.01)}
   held.set(id,k);reflect(n)
   const {played,take}=phrase
   if(take){
    phrase.start??=at
    k.event=[round(at-phrase.start),n,36,level]
    take.push(k.event)
    if(frame==null)tick()
    changed()
    if(take.length>=192)finish()
   }
   played.push(n%12)
   if(played.length>5)played.shift()
   if(!d.campLights&&played.join()===tune.map(x=>x%12).join()){
    d.campLights=true;api.save();changed()
    if(!take)for(const [j,pitch] of [48,55,60,64,71,74].entries())strike(pitch,.45,.34+j*.13)
   }
  }
  if(phrase.start!=null)frame=requestAnimationFrame(tick)
  return {
   keys,notes:[...keys].map((_,i)=>names[i%12]),
   press,release,cancel,toggle,pedal,pedaling:()=>foot||space,
   active:i=>playing(60+i),
   recording:()=>!!phrase.take,
   label:()=>phrase.take?phrase.take.length?'Keep':'Cancel':d.hallTake?'Retake':'Record',
   get take(){return phrase.take},
   get start(){return phrase.start},
   key(e){
    const key=e.key.toLowerCase(),i=keys.indexOf(key)
    if(key===' '){
     if(e.target?.closest('.piano-book button:focus-visible,.iv-room:focus-visible,.ivory button:focus-visible'))return false
     if(!e.repeat)pedal(true,true)
    }else if(key==='r'){if(!e.repeat)toggle()}
    else if(i<0)return false
    else if(!e.repeat)press(e.code||key,i,e.shiftKey?1:.61)
    return true
   },
   keyup(e){
    if(e.key===' ')pedal(false,true)
    else release(e.code||e.key.toLowerCase())
   },
   destroy(){
    cancelAnimationFrame(frame)
    cancel()
    if(window.RoomMusic?.switching!=='piano'){
     finish()
     bench.delete(s)
    }
    if(livePiano?.press===press)livePiano=null
   }
  }
 }
 window.CampPiano={strike,inspect:upright,room(s,api){
  return livePiano=manual(s,api)
 }}
 // The painted wall is cut off by the screen on one side and the corner on
 // the other. Four plain boards from beside the plant carry it on, joined at
 // their grooves, so the hall reaches both edges of a wide window.
 let boards
 function panelling(art){
  if(boards)return boards
  const from=1190,to=1659,top=92,tall=268,span=109,plain=186,each=6
  const c=document.createElement('canvas');c.width=to-from+span*each*2;c.height=tall
  const g=c.getContext('2d');g.imageSmoothingEnabled=false
  for(let i=0;i<each*2;i++){
   const x=i<each?i*span:to-from+i*span
   g.drawImage(art,from,top,span,plain,x,0,span,plain)
   g.save();g.translate(x,plain*2);g.scale(1,-1)
   g.drawImage(art,from,top,span,plain,0,0,span,plain);g.restore()
  }
  g.drawImage(art,from,top,to-from,tall,span*each,0,to-from,tall)
  return boards=c.toDataURL()
 }
 function upright(s,api){
  api.show('Camp piano',host=>{
   const d=s.discover
   host.innerHTML='<section class="old-hall"><div class="piano-desk">'+
    '<div class="piano-book"><section><h2>Last night at camp</h2>'+
     '<canvas width="392" height="107" aria-label="Sheet music"></canvas><p aria-live="polite"></p></section>'+
     '<section><h3>Music for the projector</h3><nav><button class="score-source"></button><button class="score-pedal" title="Hold to sustain (Space)">Pedal</button>'+
     '<button class="score-play">Play</button><button class="score-rec">Record</button></nav><output></output></section></div>'+
    '<div class="ivory" role="group" aria-label="Camp piano"></div></div></section>'
   const $=q=>host.querySelector(q),row=$('.ivory'),sheet=$('.piano-book'),paper=$('canvas')
   // asset() resolves the same painting in an offline single file.
   $('.old-hall').style.setProperty('--piano-worktop','url("'+asset('worktop.png')+'")')
   Scene.load('lodge').then(art=>{if(art&&host.isConnected)$('.old-hall')?.style.setProperty('--piano-wall','url("'+panelling(art)+'")')})
   const refined=s.lodgeArt==='refined'
   $('.old-hall').classList.toggle('crisp',refined)
   const source=$('.score-source'),play=$('.score-play'),record=$('.score-rec'),status=$('output')
   const notes=new Map(),echo=new Map(),timers=new Map(),pedal=$('.score-pedal')
   let sounding=null,preview=null,prev=-1,frame
   if(api.playHere){
    const back=document.createElement('button')
    back.className='iv-room';back.textContent='Room';back.title='Play in the room'
    back.onclick=()=>api.playHere('piano')
    $('.old-hall').append(back)
   }
   const piano=manual(s,api,controls,reflect)
   for(const n of [...whites,...blacks]){
    const b=document.createElement('button'),dark=blacks.includes(n),i=whites.indexOf(dark?n-1:n)
    b.style.left=(i*10+(dark?6.85:0))+'%';b.className=dark?'ebony':'natural'
    b.dataset.m=n;b.setAttribute('aria-label',names[n%12]+(n>=72?'5':'4')+' · '+keys[n-60].toUpperCase())
    b.innerHTML=(dark?'':names[n%12])+'<small>'+keys[n-60].toUpperCase()+'</small>'
    row.append(b);notes.set(n,b)
   }
   function sheetMusic(){
    const solved=d.campLights,known=solved||d.campMelody
    sheet.classList.toggle('lit',!!solved)
    const g=paper.getContext('2d')
    g.clearRect(0,0,392,107)
    g.fillStyle='#754129a6'
    for(let i=0;i<5;i++)g.fillRect(5,20+i*11,382,1)
    g.fillRect(378,20,2,44);g.fillRect(383,20,5,44)
    g.font='bold 22px Cedar';g.textAlign='center'
    // Treble staff, ledger for middle C. The letters are penciled in after
    // a visit to the cairn, reading the paddles or watching the last reel.
    const line=piano.take||sounding
    const notes=line?line.slice(-7).map(k=>k[1]):tune
    notes.forEach((n,i)=>{
     const sharp=blacks.includes(n),pitch=whites.indexOf(sharp?n-1:n)
     const x=line?32+i*52:39+i*74,y=75-5.5*pitch
     g.fillStyle=line&&i===notes.length-1?'#a43719':solved?'#873818':'#50281e'
     if(pitch===0)g.fillRect(x-16,y,32,2)
     if(sharp)PanelType.draw(g,'#',x-16,y+7,19)
     if(refined)for(let v=-3;v<=3;v++){
      // A tilted head in two-pixel rows, to match the stems and staff.
      const half=[4,6,8,8,8,6,4][v+3]
      g.fillRect(Math.round(x)-half-v,Math.round(y)+v*2-1,half*2,2)
     }else{g.beginPath();g.ellipse(x,y,9,5,-.39,0,PI*2);g.fill()}
     if(y>42)g.fillRect(x+7,y-35,2,34)
     else g.fillRect(x-9,y,2,35)
     if(known||line||i===0)PanelType.draw(g,names[n%12],x,103,22)
     if(refined&&!line){
      // The five little lamps in the margin echo the porch lights.
      const {box,dot}=SceneRaster.pens(g)
      const color=solved?Voyage.bulbs[(i+1)%4]:'#cf925f'
      box(x-4,1,9,12,'#815035');box(x-6,3,13,7,'#815035')
      box(x-3,2,7,10,color);box(x-5,4,11,5,color)
      dot(x-2,3,solved?'#fffee6':'#f3c481',4)
     }
    })
    $('h2').textContent=line?'At the piano':'Last night at camp'
    paper.setAttribute('aria-label',line?notes.map(n=>names[n%12]).join(' '):known?legend:'The closing song. A clue on the paddles.')
    $('p').textContent=piano.take?'A new take':sounding?'Playback':
     d.campFinale?'For the lights on the lake':solved?'Flag up. Ring the camp bell.':known?'Five notes for the porch lights':'Penciled on the paddles…'
   }
   function reflect(n){
    notes.get(n)?.classList.toggle('struck',echo.has(n)||piano.active(n-60))
   }
   function blink(n,len){
    if(!notes.has(n))return
    if(sounding){sounding.push([0,n]);sheetMusic()}
    echo.set(n,true);reflect(n);clearTimeout(timers.get(n))
    timers.set(n,setTimeout(()=>{echo.delete(n);reflect(n)},min(len*8,400)))
   }
   const release=piano.release
   pedal.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    pedal.setPointerCapture(e.pointerId);piano.pedal(true)
   }
   pedal.onpointerup=pedal.onpointercancel=pedal.onlostpointercapture=()=>piano.pedal(false)
   pedal.onclick=e=>{if(!e.detail&&!e.pointerType)piano.pedal(!piano.pedaling())}
   function finger(e){
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-m]')
    const n=Number(el?.dataset.m)
    if(!notes.has(n)){release(e.pointerId);return}
    const r=el.getBoundingClientRect()
    piano.press(e.pointerId,n-60,(e.clientY-r.top)/r.height)
   }
   row.onpointerdown=e=>{if(e.button===0){e.preventDefault();row.setPointerCapture(e.pointerId);finger(e)}}
   row.onpointermove=e=>{if(row.hasPointerCapture(e.pointerId))finger(e)}
   row.onpointerup=row.onpointercancel=row.onlostpointercapture=e=>release(e.pointerId)
   row.onclick=e=>{if(!e.detail&&!e.pointerType){
    const n=+e.target.closest('[data-m]')?.dataset.m
    piano.press('tap',n-60);release('tap')
   }}
   // A mouse click must not steal the next press of the sustain pedal.
   sheet.addEventListener('click',e=>{if(e.detail)e.target.closest('button')?.blur()})
   const lift=piano.keyup,letGo=piano.cancel
   window.addEventListener('keyup',lift);window.addEventListener('blur',letGo)
   document.addEventListener('visibilitychange',letGo)
   function controls(){
    const live=piano.recording(),own=scoreFor(d)!==waltz
    pedal.setAttribute('aria-pressed',String(piano.pedaling()))
    source.textContent=own?(d.previousTake?(d.rewind?'Previous':'Latest'):'My take')+'  ›':'Closing waltz'+(d.hallTake?'  ›':'')
    source.disabled=live||!d.hallTake
    source.title='Change the projector soundtrack'
    source.setAttribute('aria-label',source.textContent+' • Change projector soundtrack')
    play.disabled=live;play.textContent=preview==null?'Play':'Stop'
    record.textContent=piano.label()
    record.classList.toggle('rolling',live)
    sheetMusic()
    if(!live||piano.start==null)status.textContent=live?'Start on any key':own?'This take plays with the film':'Record up to 30 seconds'
   }
   function stop(){
    preview=null;sounding=null;prev=-1;cancelAnimationFrame(frame)
    for(const t of timers.values())clearTimeout(t)
    echo.clear();for(const n of notes.keys())reflect(n)
   }
   function update(){
    if(preview!=null){
     const score=scoreFor(d),t=time()-preview
     if(t>=score.length){stop();controls();return}
     perform(score,prev,t,1,blink);prev=t
     status.textContent=(t*.01).toFixed(1)+'  /  '+(score.length*.01).toFixed(1)+' s'
    }else if(piano.recording()){
     if(piano.start!=null)status.textContent=((time()-piano.start)*.01).toFixed(1)+' s   ·   '+piano.take.length+' notes'
    }else return
    frame=requestAnimationFrame(update)
   }
   play.onclick=()=>{
    if(preview!=null)stop()
    else{preview=time();sounding=[];update()}
    controls()
   }
   record.onclick=()=>{
    stop();piano.toggle()
    if(piano.recording())update()
   }
   source.onclick=()=>{
    stop()
    if(d.campScore){d.campScore=false;d.rewind=false}
    else if(d.previousTake&&!d.rewind)d.rewind=true
    else {d.campScore=true;d.rewind=false}
    api.save();api.fx('page');controls()
   }
   controls()
   if(piano.recording())update()
   return {key(e){
    if(e.key.toLowerCase()==='r'){
     if(!e.repeat)record.onclick()
     return true
    }
    return piano.key(e)
   },destroy(){
    window.removeEventListener('keyup',lift);window.removeEventListener('blur',letGo)
    document.removeEventListener('visibilitychange',letGo)
    stop();piano.destroy()
   }}
  })
 }
 let bell=-10,flagAt=-10,dug=-10,now=0,cairn=-10,locker=-10,answer=-10
 let started=null,scoreAt=-1,scoreStart=0,playing=null,reel=[],homeMovies=false
 function roll(s,api){
  FieldActivities.start(s,'cinema')
  started=now+1.9;scoreAt=-1;scoreStart=0;playing=scoreFor(s.discover);api.fx('tape')
  take(api)
 }
 function take(api){
  if(api.act)api.act('watchHall')
  else api.sit(292,458,'right')
 }
 function use(id,s,api){
  const d=s.discover
  switch(id){
   case 'boardAgain':Voyage.open(s,api,s.room);break
   case 'pine':api.sit(716,390,'left');api.dog(647,412);break
   case 'canoe':case 'islandDig':
    api.dog(342,421);api.hold(d.sunKey?'reach':'kneel',d.sunKey?.6:1.95)
    if(!d.sunKey){
     d.sunKey=true;dug=now;api.fx('yip');api.fx('tag',.71)
     api.toast('He dug up a little sun-shaped key. “Rec hall” is stamped on the back.',4700)
    }else api.toast('A faded sun over two mountains. The same paint as the camp lodge.')
    break
   case 'cairn':
    cairn=now;d.campMelody=true;tune.forEach((n,i)=>strike(n,.66,i*.42))
    api.toast('Five stones. Five little notes.   '+legend,3900);break
   case 'ropeFlag':
    d.flag=!d.flag;flagAt=now;api.hold('reach',.76);api.fx('cloth')
    break
   case 'messBell':
    bell=now;api.fx('campBell',1.09)
    api.hold('reach',.59);api.dog(423,416)
    if(!d.sunKey)api.toast('A flock lifts off over the red canoe on One Pine.',3700)
    else if(d.campLights&&d.flag){
     if(now-answer>3.7){
      answer=now;d.campFinale=true
      tune.forEach((n,i)=>{strike(n,.37,1+i*.53);strike(n+12,.12,1.19+i*.53)})
     }
    }else if(d.campLights)api.toast('The pennant line is slack.',2600)
    break
   case 'greenLockers':
    api.fx('door');api.hold('reach');locker=now
    api.toast(!d.sunKey?'“Spare key under the red canoe on One Pine.”':
     !d.campFinale?'Closing duty  ·  Play the last dance. Raise our colors. Ring for lights across the inlet.':
     '“Leave the lights on for anyone still out on the water.”',5200)
    break
   case 'towerView':
    // Center the same fire lookout the player touched across the inlet.
    // Keep the normal zoom, relay identification and night clues intact.
    Object.assign(s.look,{...CedarOverlook.lookout,zoom:1,pass:true,window:s.room});api.device('look');break
   case 'hallDoor':
    if(!d.sunKey){api.fx('clack');api.toast('Locked. A red canoe is scratched into the brass.',3400)}
    else {api.fx('door');d.hallOpen=true;api.go('lodge')}
    break
   case 'hallExit':api.fx('door');api.go('camp',742,412,'down');break
   case 'upright':if(api.playHere)api.playHere('piano');else upright(s,api);break
   case 'personalReel':
    d.homeMovies=homeMovies=!homeMovies
    roll(s,api);break
   case 'screening':
    // Going up to a lit screen is a wish to see it, not to stop it.
    if(started!=null){take(api);break}
    roll(s,api);break
   case 'film':
    if(started==null)roll(s,api)
    else {started=null;api.fx('tape')}
    break
   case 'watchHall':
    api.sit(292,458,'right');api.dog(194,464)
    break
   case 'paddles':
    d.campMelody=true;api.fx('cloth',.52);api.hold('reach')
    api.toast(d.campLights?'“Closing night. Pennant up. Ring for the lights on the water.”':
     'On the varnish, in pencil. “Last dance   ·   '+legend+'”',4300)
    break
   default:return false
  }
  api.save()
  return true
 }
 function edge(s,api,dx,dy){
  if((s.room==='camp'||s.room==='island')&&s.p.x<164&&((dx<-.6&&s.p.x<39)||(dy<-.6&&s.p.y<394))){
   api.act('boardAgain');return true
  }
  if(s.room==='lodge'&&s.p.x<117&&(dx<-.6&&s.p.x<47||dy<-.6&&s.p.y<366)){
   api.act('hallExit');return true
  }
  if(s.room==='camp'&&dy<-.6&&s.p.y<395&&Math.abs(s.p.x-732)<72){api.act('hallDoor');return true}
 }
 function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 function light(g,x,y,r,c){
  const l=g.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,c+'c0');l.addColorStop(.43,c+'52');l.addColorStop(1,c+'00')
  rect(g,x-r,y-r,2*r,2*r,l)
 }
 function dot(g,x,y,a){
  const b=round(1+3*a)
  rect(g,x-b,y,b*2+1,1,'#fde7a1');rect(g,x,y-b,1,b*2+1,'#fff2bd')
 }
 function bulbString(g,x,y,x2,y2,n,t,lit,drop=18,size=1){
  const length=x2-x,stretch=y2-y
  const dy=u=>y+stretch*u+sin(u*PI)*drop
  g.beginPath()
  for(let i=0;i<=length;i+=2)g.lineTo(x+i,round(dy(i/length)))
  g.strokeStyle='#2a1c20';g.lineWidth=1.32*size;g.stroke()
  for(let i=1;i<=n;i++){
   const u=i/(n+1),cy=dy(u),cx=x+length*u
   const col=Voyage.bulbs[(i+n)%4]
   g.save();g.translate(round(cx),round(cy));g.scale(size,size)
   rect(g,-1,0,3,5,'#2a1d1c');rect(g,-1,2,2,1,'#947451')
   if(lit)light(g,0,6,15+sin(t+i),col)
   rect(g,-1,4,3,6,lit?col:'#80624d');rect(g,-2,5,5,4,lit?col:'#7a604b')
   rect(g,-1,5,2,3,lit?'#fff7b9':'#bf9971');rect(g,-1,5,1,1,lit?'#ffffff':'#ffdeaa')
   g.restore()
  }
 }
 // Take a registered piece of a painted object, in stage coordinates.
 function slice(g,img,x,y,w,h,left=x,top=y,width=w,height=h){
  const sx=img.width/960,sy=img.height/540
  g.drawImage(img,x*sx,y*sy,w*sx,h*sy,left,top,width,height)
 }
 // The old yellow pennant belongs to the same breeze as the burgee
 // below it. Keep its torn edge, the mountain light and the two knots.
 const ragged=new Path2D('M283 68L338 92V105L319 101L293 105L283 108Z')
 let silk
 function oldPennant(g,t,wind){
  if(wind<.09)return
  if(!silk){
   const c=document.createElement('canvas')
   c.width=72;c.height=60
   silk=c.getContext('2d')
  }
  silk.drawImage(g.canvas,376,88,72,60,0,0,72,60)
  g.save()
  g.clip(ragged)
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false
  for(let x=2;x<72;x++){
   const u=x/72
   const wave=sin(t*4.6-u*4)+.47*sin(t*7.3-u*6.2)
   const lift=round(wave*u*(2.2+wind*3.05))
   if(lift)g.drawImage(silk.canvas,x,0,1,60,376+x,88+lift,1,60)
  }
  g.restore()
 }
 // A short second halyard under the old yellow pennant. Fold the fabric
 // around the same diagonal rays as the felt badge in the rec hall.
 function pennant(g,t,night,d,calm){
  const u=calm?1:clamp((now-flagAt)/.88),raise=d.flag?u:1-u
  if(!raise)return
  const top=round(299-189*raise)
  const tones=night?['#492531','#8b3827','#bb4621','#d78e32','#152339','#df913c']:
   ['#693226','#b6311c','#db4d19','#ffa92a','#182d49','#f8ba55']
  g.save();g.translate(281,top);g.scale(.28+.72*raise,.64+.36*raise)
  function wave(x,k){
   const p=x/64
   return 17+p*(sin(t*2.6-x*.112)*3-3)+(k-.5)*(1-p)*34
  }
  const bands=[[0,5],[.06,4],[.22,1],[.32,2],[.44,3],[.6,2],[.73,1],[.82,4],[.94,5]]
  for(const [i,[lo,color]] of bands.entries()){
   const hi=bands[i+1]?.[0]||1
   g.beginPath()
   for(let j=0;j<=64;j+=2)g.lineTo(j,wave(j,lo)-.4)
   for(let j=64;j>=0;j-=2)g.lineTo(j,wave(j,hi)+.4)
   g.fillStyle=tones[color];g.fill()
  }
  const folds=g.createLinearGradient(0,0,64,0)
  for(let x=0;x<=64;x+=2){
   const f=cos(t*3-x*.13)
   folds.addColorStop(x/64,f>.6?'#fcbc6e36':f<-.45?'#240e204c':'#81200f1b')
  }
  g.beginPath()
  for(let j=0;j<=64;j+=2)g.lineTo(j,wave(j,0))
  for(let j=64;j>=0;j-=2)g.lineTo(j,wave(j,1))
  g.fillStyle=folds;g.fill()
  rect(g,-1,0,4,35,tones[0]);rect(g,0,0,2,34,tones[5])
  rect(g,-2,3,4,1,'#eec787');rect(g,-2,31,4,1,'#eec787')
  g.restore()
 }
 // Open the actual locker and swing the bell on its hanger. Erase only
 // the small moving parts, never the crossbeam, railing or support posts.
 function hardware(g,img,t,night,d,calm){
  if(!img)return
  if(d.hallOpen){
   // Lift the matching strips from this lit door at this exact time,
   // including the blue wash at night. Leave its sliding latch in place.
   slice(g,g.canvas,728,233,19,6,728,244)
   slice(g,g.canvas,728,274,19,18,728,254)
   rect(g,728,249,19,5,night?'#141830':'#382e27')
   rect(g,728,249,19,1,night?'#585055':'#967447')
   rect(g,731,250,12,2,night?'#292634':'#715634')
   rect(g,734,248,4,9,night?'#171620':'#271c1c')
   rect(g,735,248,2,7,night?'#724532':'#ce873e')
   rect(g,735,248,2,1,night?'#a47857':'#fdda94')
  }else if(d.sunKey)dot(g,736,251,.32+.36*sin(t*4))
  const opened=clamp((now-locker)*4)*clamp((6-(now-locker))*4)
  if(opened){
   g.save();g.translate(481,218)
   rect(g,0,0,21,51,'#1a191d')
   rect(g,2,4,17,44,'#392926');rect(g,3,17,16,2,'#693625')
   rect(g,5,5,13,11,'#813926');rect(g,6,7,9,1,'#f3af50')
   g.save();g.translate(4,24);g.rotate(-.14)
   rect(g,0,0,13,17,'#f8d297');rect(g,5,-1,3,3,'#b02b13')
   for(let i=0;i<4;i++)rect(g,2,4+3*i,i===3?5:9,1,'#7f513a')
   g.restore()
   const k=cos(opened*2.47)
   if(abs(k)>.04){
    g.scale(k,1)
    slice(g,img,482,218,20,51,0,0,20,51)
    rect(g,0,0,20,51,'#1720244f');rect(g,19,0,2,51,'#86734f')
   }
   if(night)rect(g,-25,-1,46,52,'#0b122992')
   g.restore()
  }
  const age=now-bell
  if(calm||age>=2.7)return
  const theta=sin(age*12.8)*.265*(1-age/2.7)**2
  g.save()
  const body=new Path2D('M366 249H373V254L379 258L381 269L388 280L386 282H352L350 280L357 270L360 258L366 254Z')
  const rope=new Path2D('M367 281H372L374 316L367 318Z')
  g.save();g.beginPath();g.clip(body)
  slice(g,img,188,253,38,32,350,250,38,33)
  rect(g,348,247,42,40,night?'#071027ce':'#10232093')
  g.restore()
  g.save();g.clip(rope);slice(g,img,359,283,8,39,367,281)
  if(night)rect(g,363,279,14,41,'#081730cb')
  g.restore()
  g.translate(369,249);g.rotate(theta);g.translate(-369,-249)
  g.save();g.clip(body);slice(g,img,349,248,40,36)
  if(night)rect(g,349,248,40,36,'#0b19389b')
  g.restore()
  g.translate(370,281);g.rotate(-theta*.72);g.translate(-370,-281)
  g.clip(rope);slice(g,img,364,279,12,42)
  if(night)rect(g,364,279,12,42,'#0b1938aa')
  g.restore()
 }
 function pool(g,x,y,w,h,col,level=1){
  g.save();g.translate(x,y);g.scale(1,h/w);g.globalAlpha*=level;light(g,0,0,w,col);g.restore()
 }
 function gulls(g,age,night){
  if(age<.2||age>7)return
  for(let i=0;i<9;i++){
   const k=age-.2-i*.076
   if(k<0)continue
   const x=round(127-39*k+cos(i*5)*44),y=round(196-29*k+sin(i*8)*22-9*sin(k*.6))
   const flap=round(2.7*sin(i*8+k*(7+i*.13))),tone=night?'#96abc9':'#fff6da'
   rect(g,x-1,y,3,1,'#59667a')
   rect(g,x-1,y-1,4,1,tone)
   for(const dir of [-1,1])for(let j=0;j<3;j++)rect(g,x+dir*(1+j),y-1-flap*(j+1)/3,1,1,tone)
  }
 }
 function finale(g,age,t,night){
  // Five notes come back from five cabins, each with its own broken
  // reflection. Once all five answer, the regatta lights stay alight.
  const stations=[[158,140,4],[225,199,4],[121,199,3],[47,198,4],[20,201,3]]
  for(const [i,[x,y,n]] of stations.entries()){
   const a=age-1-i*.53
   if(a<0)continue
   const pulse=clamp(1-a/.65)
   pool(g,x,y,21+7*pulse,18+7*pulse,'#ff9320',.58+pulse*.42)
   for(let j=0;j<n;j++){
    const xx=x+(j-(n-1)*.5)*5
    rect(g,xx-1,y-2,3,i?5:6,'#eb801f')
    rect(g,xx-1,y-2,2,i?4:5,'#fff69b')
   }
   if(!night&&pulse<.01)continue
   g.save();g.globalAlpha=night?.63:.34*pulse
   for(let j=0;j<16;j++){
    const xx=x+6*sin(j*32+t*2+i),yy=223+j*3+sin(t+j)
    if(xx>205&&j>5)continue
    rect(g,xx-3,yy,3+4*sin(j*3.8+2*t)**2,1,j%3?'#ffb833':'#ffef8b')
   }
   g.restore()
  }
  if(age<3) return
  // A festoon on short timber poles marks the swimming line.
  for(let i=0;i<=2;i++){
   const x=6+i*91,y=244+i*6
   if(i<2)bulbString(g,x,y,x+91,y+6,6,t,true,7,.72)
   rect(g,x-2,y-3,5,24,'#291b24');rect(g,x-1,y-3,2,22,'#984b2d')
   rect(g,x-2,y-3,4,1,'#faad64');rect(g,x-1,y-1,1,19,'#d8884a')
   rect(g,x-7,y+19,8,1,'#e3e8db');rect(g,x+2,y+18,5,1,'#fff5c1')
   if(!night||i===2)continue
   for(let j=1;j<=6;j++){
    const xx=x+j*13
    for(let k=0;k<7;k++){
     const offset=sin(k*3+t*2+j*5)*3
     rect(g,xx+offset-2,y+19+j+2*k,2+2*cos(j+k)**2,1,k%2?'#ffc65c99':'#ffc8885e')
    }
   }
  }
 }
 function veranda(g,d,t,night,refined){
  if(d.hallOpen&&night){
   // Only cracks BETWEEN the planks admit lamplight.
   for(const [x,openings] of [
    [594,'M2 1H41V5L27 10L2 4Z M2 14L10 16L2 19Z M2 31L40 17V23L2 36Z M2 47L12 43L39 51H2Z M41 35L31 37L41 40Z'],
    [854,'M2 1H39L17 8L2 4Z M2 26L24 29L2 35Z M41 15V24L23 22Z M41 43V51H14Z']
   ]){
    g.save();g.translate(x,208)
    pool(g,23,30,62,55,'#e47632',.34)
    if(refined){g.restore();continue}
    g.clip(new Path2D(openings))
    const rays=g.createLinearGradient(0,0,0,53)
    rays.addColorStop(0,'#ff9b3e91');rays.addColorStop(.45,'#ffce77be');rays.addColorStop(1,'#d37a3f83')
    rect(g,0,0,44,53,rays)
    rect(g,18,0,2,53,'#522c26b9');rect(g,12,1,2,51,'#ffef9247')
    g.restore()
   }
   pool(g,735,306,87,24,'#f7a137',.4)
   rect(g,704,305,59,1.45,'#ffca6b')
   pool(g,732,343,81,40,'#e5752d',.23)
  }
  const lit=d.campLights
  // Anchor into the four actual uprights, below the roof trim.
  const points=[[431,191],[553,191],[659,191],[800,191],[930,191]]
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[x2,y2]=points[i]
   if(lit&&night)pool(g,(x+x2)/2,207,(x2-x)*.94,83,'#ff8525',.28)
   bulbString(g,x,y,x2,y2,round((x2-x)/22),t,lit,13,.91)
  }
  if(lit&&night){
   for(const x of [431,553,659,800,930])pool(g,x,265,19,85,'#ff8233',.13)
   pool(g,738,393,138,49,'#ff9030',.16)
  }
 }
 // The rec hall badge is an eight-rayed brass bow. Before he digs,
 // just the upper edge shows through the crumbs of wet sand.
 const keyRows=[
  '       i       ',
  '      iei      ',
  '  ii  iei  ii  ',
  '  ieiieeeiwei  ',
  '   ieewwwwei   ',
  '  iiewgbbgebi  ',
  'iiewgbiiibgeiii',
  'ibewgi   igeebi',
  'iiiegbiiibgbiii',
  '  ibegbbggbbi  ',
  '   iebgggbei   ',
  '  igiibbbiigi  ',
  '  ii  igi  ii  ',
  '      igi      ',
  '       i       '
 ]
 const spareKeys=[]
 function sunKey(g,t,night,hand){
  const ix=+night
  if(!spareKeys[ix]){
   const c=document.createElement('canvas');c.width=30;c.height=30
   const p=c.getContext('2d')
   const colors=night?{i:'#1c1833',b:'#795143',g:'#b27a45',e:'#ffce7c',w:'#fff9cb'}:
    {i:'#482028',b:'#9e441b',g:'#ec8523',e:'#ffcd55',w:'#fff6bd'}
   const fill=(x,y,w,h,k)=>rect(p,x,y,w,h,colors[k])
   for(let n=11;n<=25;n++)fill(n-2,n-2,5,5,'i')
   for(const n of [19,24])for(let j=0;j<5;j++)fill(n-j-1,n+j-1,4,4,'i')
   for(let n=11;n<=25;n++){
    fill(n-1,n-1,3,3,'g')
    fill(n+1,n-1,1,1,'e');fill(n-1,n+1,1,1,'b')
   }
   for(const n of [19,24])for(let j=0;j<5;j++){
    fill(n-j,n+j,2,2,'g');fill(n-j,n+j,1,1,'e')
   }
   for(let y=0;y<keyRows.length;y++)for(let x=0;x<15;x++){
    const pixel=keyRows[y][x]
    if(pixel!==' ')fill(x,y,1,1,pixel)
   }
   spareKeys[ix]=c
  }
  const k=spareKeys[ix]
  g.save()
  const found=!!hand
  g.translate(hand?.x??375,hand?.y??390);g.scale(.75,.75)
  if(found){
   // The punched eye is hooked over a fingertip, in front of the cuff.
   g.translate(-7,-7)
   g.drawImage(k,0,0)
  }else{
   g.translate(-7,-4)
   rect(g,2,4,12,3,'#45182c68')
   g.drawImage(k,0,0,15,7,0,0,15,7)
   for(let i=0;i<5;i++)rect(g,1+i*3,5+i%3,2+i%2,1,night?'#605565':i%2?'#ffcd79':'#e67738')
  }
  const glint=(.5+.5*sin(t*3))**4
  if(glint>.02){
   g.globalAlpha=glint*(found?.67:1)
   light(g,7,3,10,'#ffcf3b');dot(g,7,3,glint)
  }
  g.restore()
 }
 function shore(g,s,v,t,night){
  const island=s.room==='island',d=s.discover
  const refined=(island?s.islandArt:s.campArt)==='refined'
  if(!refined&&Aurora.active(s,night)&&island){
   Aurora.sky(g,0,-11,554,75,t,.76)
   Aurora.water(g,29,150,519,178,t,.58)
  }
  const air=ValleyDay.at(s)
  if(!refined)for(let i=0;i<(island?88:21);i++){
   const x=9+(i*73.715)%(island?533:153),y=(island?158:238)+i*51.38%(island?166:88)
   const phase=t*1.4+i*5
   if(island&&y>309&&x>469&&x<509)continue
   g.globalAlpha=max(0,cos(phase))*(.33+.25*air.wind)*(1-.77*s.rain)
   rect(g,x+3*sin(phase),y,3+i%11,1,night?'#8eaddf':'#fffad4')
  }
  g.globalAlpha=1
  if(!island&&d.campFinale)finale(g,s.calm?9:now-answer,t,night)
  Voyage.moored(g,-16,331+(s.calm?0:.94*sin(t*1.4)),s.calm?0:t,night,338,1)
  if(island){
   if(!d.sunKey)sunKey(g,t,night)
   for(let i=0;i<5;i++){
    const age=now-cairn-i*.42
    if(age>0&&age<.88){g.globalAlpha=1-age/.88;light(g,496,[374,354,339,325,317][i],25,'#ffe783');g.globalAlpha=1}
   }
   return
  }
  const img=Discover.art('camp')
  if(refined){
   const up=s.calm?1:clamp((now-flagAt)/.88)
   const open=clamp((now-locker)*4)*clamp((6-(now-locker))*4)
   CampSundown.actions(g,s,t,night,air,now-bell,d.flag?up:1-up,open)
  }else{
   if(!s.calm)oldPennant(g,t,air.wind)
   hardware(g,img,t,night,d,s.calm)
   pennant(g,t,night,d,s.calm)
  }
  veranda(g,d,t,night,refined)
  if(!s.calm)gulls(g,now-bell,night)
 }
 // A strip of film through an 18-frame gate. A second reel appears on
 // the bench only once the player has made at least one darkroom print.
 const archive=['camp','voyage','island','fernpool','station','deck-night']
 const labels=['SUNDOWN   ·   AUG 1979','The crossing','One Pine','Falls, before breakfast','First cable up','Last dance   ·   '+legend]
 const numberOfFrames=d=>homeMovies?reel.length:archive.length+Number(!!d.campFinale)
 // A silver print with a warm paper white. Project an exposure of the
 // reel, including all its live elements, without changing the originals.
 // Keep the shutter and the grain at the speed of the gate on fast displays.
 let gate=null,grain=[],exposure=''
 function movie(g,s,t){
  const index=floor(t*18),step=floor((now-started)*18)
  // Keep even the long closing caption within the seated viewer's
  // field of view in portrait, without altering the room's pixel scale.
  const titleWidth=min(330,max(168,floor(540*innerWidth/innerHeight)-18))
  const key=[started,homeMovies,s.calm,s.calm?floor(step/9):index,step<0,titleWidth].join('/')
  if(!gate){
   const c=document.createElement('canvas')
   c.width=461;c.height=274
   gate=c.getContext('2d',{alpha:false})
   for(let j=0;j<5;j++){
    const tile=document.createElement('canvas')
    tile.width=107;tile.height=79
    const b=tile.getContext('2d'),pixels=b.createImageData(107,79)
    let seed=91+j
    for(let i=0;i<pixels.data.length;i+=4){
     seed=Math.imul(1664525,seed)+1013904223|0
     pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=seed<0?0:255
     pixels.data[i+3]=seed>>>28
    }
    b.putImageData(pixels,0,0)
    grain.push(gate.createPattern(tile,'repeat'))
   }
  }
  if(exposure!==key){
   exposure=key
   gate.save()
   gate.scale(461/346,274/205)
   expose(gate,s,t,titleWidth)
   gate.restore()
   gate.save()
   // The color blend preserves luminance, even on a local file where
   // canvas readback can be forbidden. The lamp lifts the blacks a little.
   gate.globalCompositeOperation='color'
   rect(gate,0,0,461,274,'#808080')
   gate.globalCompositeOperation='multiply'
   rect(gate,0,0,461,274,'#fff1d5')
   gate.globalCompositeOperation='screen'
   rect(gate,0,0,461,274,'#191611')
   gate.globalCompositeOperation='source-over'
   gate.globalAlpha=.62
   rect(gate,0,0,461,274,grain[s.calm?0:index%grain.length])
   if(!s.calm){
    gate.globalAlpha=.011+.009*sin(index*1.78)
    rect(gate,0,0,461,274,'#2b2019')
   }
   gate.restore()
  }
  SceneRaster.stamp(g,gate.canvas,314,88,0,0)
 }
 function expose(g,s,t,titleWidth){
  const d=s.discover,age=now-started
  if(age<0){
   // A short leader lets the projectionist walk from the machine to
   // the bench before the first frame and the first downbeat.
   const gate=Discover.art('camp')
   g.save()
   rect(g,0,0,346,205,'#241718')
   g.strokeStyle='#c07537';g.lineWidth=1;g.strokeRect(10,9,326,186)
   if(gate){
    g.save();g.beginPath();g.moveTo(103,105);g.lineTo(173,38);g.lineTo(243,105);g.clip()
    slice(g,gate,650,76,164,88,103,38,140,67);g.restore()
   }
   g.textAlign='center';g.fillStyle='#ffe5a8'
   g.font='bold 23px Cedar';g.fillText(homeMovies?'CEDAR LAKE':'CAMP SUNDOWN',173,137,titleWidth)
   g.font='14px Cedar';g.fillText(homeMovies?'Home movies':'August 1979',173,162,titleWidth)
   g.restore()
   return
  }
  const frame=floor(age/5)%numberOfFrames(d)
  const warm=frame===6&&!homeMovies
  const print=homeMovies&&reel[frame]
  const art=print?CedarFilm.image(print):Discover.art(warm?'camp':archive[frame])
  const pass=s.calm?.5:(age%5)/5
  const index=floor(t*18),jitter=s.calm?0:round(.56*cos(index*1.8))
  const width=346,height=205
  g.save()
  rect(g,0,0,width,height,'#241c20')
  g.beginPath();g.rect(0,0,width,height);g.clip()
  if(art){
   const a=art.width,b=art.height
   const k=print?min(width/a,height/b):max(width/a,height/b)*(1.025+.055*pass)
   const w=a*k,h=b*k
   const x=print?(width-w)/2:(width-w)*(.5+(.5-pass)*(frame%2?-.9:.6))
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
   if(warm){
    // The old camera pans from the tower to the camp colors. Relive the
    // closing ceremony on the reel after the first answer from shore.
    const z=.76
    g.translate(-15-pass*70,-36+jitter);g.scale(z,z)
    g.drawImage(art,0,0,960,540);rect(g,0,0,960,540,'#0e173ccc')
    finale(g,pass*8+1,t,true);pennant(g,t,true,{flag:true,campLights:true},true)
    bulbString(g,431,191,553,191,5,t,true,13,.91)
   }else if(!print&&frame===0){
    // The summer the film was made, the hall wasn't boarded up. Open
    // instead on the landing and the gulls lifting from the far bank.
    g.translate(-46*pass,-16+jitter);g.scale(.71,.71)
    g.drawImage(art,0,0,960,540)
    pennant(g,t,false,{flag:true},true)
    gulls(g,pass*3,false)
   }else g.drawImage(art,round(x),round((height-h)*.5)+jitter,w,h)
   g.restore()
   if(print)CedarFilm.image(reel[(frame+1)%reel.length])
  }
  // Light falls off at the corners of the gate.
  const corners=g.createRadialGradient(173,102,68,173,102,210)
  corners.addColorStop(0,'#3c162500');corners.addColorStop(1,'#2a091777')
  rect(g,0,0,width,height,corners)
  if(!s.calm){
   if(index%67<3)rect(g,round(42+sin(floor(index/67))*30),0,1,height,'#fff1be50')
   for(let i=0;i<6;i++)rect(g,172+163*cos(index+i*2),102+103*sin(i+index*2.2),1,2,'#ffe9bc60')
  }
  const title=print?CedarFilm.roomName(print)+'   ·   '+print.time:
   warm?'Lantern night   ·   the last swim':labels[frame]
  g.textAlign='center';g.font='bold 14px Cedar'
  // Rock, cloud and bright water all pass behind the words.
  g.fillStyle='#160d12'
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])g.fillText(title,173+x,187+y,titleWidth)
  g.fillStyle='#fff1c8';g.fillText(title,173,187,titleWidth)
  if(!s.calm){
   g.globalAlpha=.8*clamp(1-pass*25);rect(g,0,0,width,height,'#120913')
  }
  g.restore()
 }
 function spool(){
  const c=window.Sound?.ctx,bus=window.Sound?.fieldBus
  if(!c||!bus||!c.createBuffer)return
  const gate=c.createBuffer(1,c.sampleRate,c.sampleRate),data=gate.getChannelData(0)
  for(let j=0;j<data.length;j++){
   const t=j/c.sampleRate,z=(t*18)%1
   data[j]=sin(PI*2*117*t)*.1+(Math.random()-.5)*(.21+Math.exp(-z*9)+.6*Math.exp(-abs(z-.39)*18))
  }
  const film=c.createBufferSource(),tone=c.createBiquadFilter(),level=c.createGain()
  film.buffer=gate;film.loop=true;film.playbackRate.value=.68
  tone.type='lowpass';tone.frequency.value=1080
  film.connect(tone);tone.connect(level);level.connect(bus)
  level.gain.value=0;level.gain.setTargetAtTime(.051,c.currentTime,.17)
  film.playbackRate.setTargetAtTime(1,c.currentTime,.2);film.start()
  return ()=>{
   film.playbackRate.setTargetAtTime(.35,c.currentTime,.15)
   level.gain.setTargetAtTime(0,c.currentTime,.056)
   film.onended=()=>level.disconnect();film.stop(c.currentTime+.38)
  }
 }
 let stopMotor
 // A second upholstered bench in the same oak and vinyl as the one
 // at the upright. The open gap between the legs stays transparent.
 const cushion='M215 439V430Q215 420 229 420H324Q335 421 335 430V439H332L330 466H323L322 446H228L226 466H218L219 443Z'
 function furniture(g,img){
  const bench=new Path2D(cushion)
  pool(g,277,461,95,13,'#2c131b',.61)
  pool(g,226,466,22,5,'#24121c',.72);pool(g,327,466,22,5,'#24121c',.72)
  g.save();g.clip(bench)
  slice(g,img,771,301,110,60,214,419,122,48);g.restore()
  if(reel.length){
   // Extend the actual projection table. One loose strip of prints and
   // one matching hub mark the spare reel without a floating selector.
   g.save()
   g.beginPath();g.moveTo(551,508);g.lineTo(689,508);g.lineTo(706,532);g.lineTo(706,540);g.lineTo(553,540);g.clip()
   slice(g,img,360,511,32,29,549,508,44,32)
   slice(g,img,355,513,38,27,589,508,56,32)
   slice(g,img,355,513,38,27,644,508,62,32)
   rect(g,556,508,150,2,'#31141a');rect(g,561,511,130,1,'#da793b');rect(g,576,532,130,1,'#4f2316')
   g.restore()
   pool(g,636,516,61,13,'#1c1120',.79)
   g.save()
   g.translate(613,516);g.scale(1,.47)
   for(let i=4;i>=0;i--){
    g.save();g.translate(0,i*2)
    g.beginPath();g.arc(0,0,31,0,2*PI);g.clip()
    slice(g,img,372,364,94,94,-31,-31,62,62)
    if(i)rect(g,-32,-32,64,64,'#291c229c')
    g.restore()
   }
   g.restore()
   const card=homeMovies?Discover.art('camp'):CedarFilm.image(reel[0])
   if(card)for(let i=0;i<2;i++){
    g.save();g.translate(662,508-i*3);g.rotate(.14-i*.27)
    rect(g,-22,-11,46,30,'#46211b');rect(g,-23,-12,46,29,'#ffe3b4')
    g.drawImage(card,-20,-10,40,22)
    g.restore()
   }
  }
 }
 // Late sunlight is painted into the floorboards and left wall. Pick
 // only the highlights in those patches so they can leave with the sun.
 let straySun
 function sundown(g,img,amount){
  if(!amount)return
  if(straySun===undefined){
   straySun=document.createElement('canvas')
   straySun.width=972;straySun.height=576
   const c=straySun.getContext('2d')
   c.drawImage(img,0,0,1280,720)
   try{
    const frame=c.getImageData(0,0,972,576),data=frame.data
    for(let i=0;i<data.length;i+=4){
     const x=i/4%972*.75,y=floor(i/4/972)*.75
     const floorboards=y>=350&&(x<348||x>539&&x<701)
     const wall=y<348&&y>58&&x<243&&!(x>105&&y<135)
     if(!floorboards&&!wall){data[i+3]=0;continue}
     const sun=clamp((data[i]+data[i+1]*.68-215)/155)
     data[i]=95;data[i+1]=40;data[i+2]=22
     data[i+3]=round(186*sun*(wall?clamp((243-x)/24):clamp((432-y)/13)))
    }
    c.putImageData(frame,0,0)
   }catch{straySun=null}
  }
  if(straySun){g.save();g.globalAlpha=amount;g.drawImage(straySun,0,0,729,432);g.restore()}
 }
 function hall(g,s,t,night){
  const on=started!=null,img=Discover.art('lodge')
  const m=s.minute,darkness=night?1:max(clamp((m-1010)/100),clamp((455-m)/130),s.rain*.48)
  if(s.lodgeArt==='refined')LodgeCinema.run(g,s,on,now-started,darkness)
  if(img){
   if(s.lodgeArt!=='refined')sundown(g,img,on?1:darkness)
   furniture(g,img)
  }
  // The two walls stay warm when the projector is running. The hard
  // diagonal patches across the floor and door subside at dusk.
  if(darkness||on){
   const shade=g.createLinearGradient(0,0,0,540)
   shade.addColorStop(0,'#281f42be');shade.addColorStop(.59,'#242846ac');shade.addColorStop(1,'#282541b1')
   g.save();g.globalCompositeOperation='multiply'
   g.globalAlpha=on?1:darkness*.76;rect(g,0,0,960,540,shade)
   g.globalCompositeOperation='source-over';g.globalAlpha=1
   for(const [x,y] of [[128,106],[926,106],[817,186]]){
    const piano=x===817
    const strength=on?.35:darkness*.75
    if(img){
     g.save();g.globalAlpha=strength
     if(piano){
      // Follow the brass itself. The wall takes its light from the glow.
      g.beginPath()
      for(const [a,b] of [[788,184.5],[791,182],[792,179],[793.5,178.5],[816,178.5],[816,176],[821.25,176],[821.25,178.5],[845,178.5],[847,180],[847,190.5],[821.25,190.5],[821.25,203.25],[828,204],[829.5,207.75],[807.75,207.75],[809.25,204],[816,203.25],[816,190.5],[793.5,190.5],[791,187]])g.lineTo(a,b)
      g.clip();slice(g,img,785,175.5,64,33)
     }
     else{
      // The cap, the collars and the turned foot of the sconce.
      const cx=x<480?129:927.5,top=82.5
      g.beginPath()
      for(const [a,b] of [[-3,0],[3,0],[8,3],[9.5,7],[11,7.5],[11,10],[9.5,11],[9.5,38],[11,39],[11,42],[9,43],[8,46],[5.5,47.5],[5,49],[2,51],[-2,51],[-5,49],[-5.5,47.5],[-8,46],[-9,43],[-11,42],[-11,39],[-9.5,38],[-9.5,11],[-11,10],[-11,7.5],[-9.5,7],[-8,3]])g.lineTo(cx+a,top+b)
      g.clip();slice(g,img,cx-12,top,24,51)
     }
     g.restore()
    }
    pool(g,x,y,piano?71:91,91,'#ff902d',strength*.71)
    pool(g,x,y,piano?37:16,piano?8:28,'#ffeb80',strength)
    pool(g,x,408,47,137,'#f37d23',strength*.32)
   }
   g.restore()
  }
  if(on){
   const flare=s.calm?.5:sin(t*29)
   pool(g,486,177,272,212,'#ffe0a4',.29+flare*.012)
   pool(g,476,371,212,56,'#ffdb92',.14+flare*.006)
   movie(g,s,t)
   // A few particles reflect the lamp, with no opaque triangle crossing
   // the front of the projection or the seated audience.
   for(let i=0;i<24;i++){
    const p=(i*.731+t*.031)%1,x=539+p*(sin(i*52)*108-54)+sin(t+i)*8
    const y=461-183*p
    g.globalAlpha=sin(PI*p)*.63
    rect(g,x,y,1.4,1.4,'#ffeeac')
   }
   g.globalAlpha=1
  }
  bulbString(g,204,49,753,49,20,t,s.discover.campLights,16,.89)
 }
 function reels(g,s){
  if(started==null)return
  const img=Discover.art('lodge')
  if(!img)return
  // The refined wheels run before the room's light pass.
  if(s.lodgeArt!=='refined')for(const [x,y,r,speed] of [[419,411,44,1.54],[510,420,27,2.39]]){
   g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,PI*2);g.clip()
   if(!s.calm)g.rotate((now-started)*speed)
   slice(g,img,x-r-1,y-r-1,r*2+2,r*2+2,-r-1,-r-1)
   rect(g,-r-1,-r-1,r*2+2,r*2+2,'#17112680');g.restore()
  }
  pool(g,554,475,38,36,'#ffae46',.64)
  pool(g,554,475,5,19,'#fff6ce',.97)
 }
 Discover.add({rooms,items,use,edge,
  enter(s,api){
   stopMotor?.();stopMotor=null;started=null;scoreAt=-1;playing=null
   reel=[];homeMovies=false
   if(s.room==='lodge'){
    if(s.p.seat==='resting')Object.assign(s.p,{x:292,y:458,dir:'right'})
    reel=prints(s)
    homeMovies=reel.length>0&&!!s.discover.homeMovies
    if(reel.length)CedarFilm.image(reel[0])
   }
   dug=-10
   if(s.room==='island'&&!s.discover.sunKey)api.dog(342,421)
  },
  tick(s,v,api){
   const paused=UI.modal.open&&!livePiano
   if(s.room==='lodge'&&started!=null&&paused)started+=v.t-now
   now=v.t
   if(s.room==='island'&&now-dug<1.95){
    if(v.player.pose!=='kneel')dug=-10
    else{
     if(now-dug>.64)v.player.pose='reach'
     if(s.dog.room==='island'&&abs(s.dog.x-342)<2&&abs(s.dog.y-421)<2){
      v.pet.pose=now-dug<.68?'sniff':'tilt'
      v.pet.dir='right'
     }
    }
   }
   if(s.room!=='lodge'||started==null||paused){
    stopMotor?.();stopMotor=null;return
   }
   stopMotor??=spool()
   const d=s.discover,t=(now-started)*100
   if(t<0)return
   if(!d.campMelody&&!homeMovies&&floor(t/500)%numberOfFrames(d)===5){
    d.campMelody=true;api.save()
   }
   const score=scoreFor(d)
   // Switching to a freshly played accompaniment starts on the first
   // downbeat but leaves the picture in its place.
   // Leave the film running so the player can accompany it live.
   // Resume the old score in place, or cue their new take from the top.
   if(livePiano){scoreAt=t-scoreStart;return}
   if(playing!==score){playing=score;scoreStart=t;scoreAt=-1}
   const show=s.lodgeArt==='refined'?(n,len)=>LodgeCinema.strike(n,len,now-started):null
   perform(score,scoreAt,t-scoreStart,.76,show)
   scoreAt=t-scoreStart
  },
  under(g,s,v,t,night){
   if(s.room==='island'||s.room==='camp')shore(g,s,v,t,night)
   // Other drawings in the room need the projector's light state too.
   v.projecting=s.room==='lodge'&&started!=null
   if(s.room==='lodge')hall(g,s,t,night)
  },
  over(g,s,v,t,night){
   if(s.room==='lodge')reels(g,s)
   if(s.room!=='island'||!s.discover.sunKey||now-dug>=1.95)return
   // Draw the brass after both actors so the dog can't hide the discovery.
   const raised=v.player.pose==='reach'
   sunKey(g,t,night,{x:s.p.x-(raised?40:53),y:s.p.y-(raised?78:31)})
  },
  clip(g,s,x,y,pet){
   if(s.room!=='lodge'||x<145||x>776)return
   const bench=y<434&&(pet||!s.p.seat)?cushion:''
   const front=new Path2D('M0 0H960V540H0Z'+bench)
   front.moveTo(346,540);front.lineTo(346,531);front.lineTo(358,509);front.lineTo(393,509)
   front.lineTo(399,469);front.lineTo(402,454)
   front.arc(419,411,46,1.96,7.18)
   front.lineTo(466,441);front.arc(510,420,29,2.41,7.38)
   front.lineTo(519,464);front.lineTo(553,464);front.lineTo(553,488);front.lineTo(526,488);front.lineTo(526,508)
   if(reel.length){
    front.lineTo(584,508);front.lineTo(606,501);front.lineTo(640,504);front.lineTo(640,496)
    front.lineTo(683,492);front.lineTo(685,508);front.lineTo(689,508);front.lineTo(706,532);front.lineTo(706,540)
   }else{front.lineTo(566,509);front.lineTo(579,530);front.lineTo(579,540)}
   front.closePath()
   g.clip(front,'evenodd')
  }
 })
})()
