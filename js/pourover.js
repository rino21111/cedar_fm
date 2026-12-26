/* One paper cone, one cup. Keep the work on the counter when the lid
   closes. A full infusion runs four times faster than a kitchen clock. */
window.PourOver=(()=>{
 'use strict'
 const {sin,cos,PI,sqrt,hypot,atan2,abs,min,max,exp,round,floor}=Math
 const limit=(x,a=0,b=1)=>min(b,max(a,x)),tau=2*PI
 const beans=[
  {origin:'Guji',roast:'Light',country:'Ethiopia',note:'Peach, bergamot and a clean tea finish.',temp:96,grind:5,time:177,sweet:'Peach and black tea. A trace of bergamot stays on my tongue.'},
  {origin:'Huila',roast:'Medium',country:'Colombia',note:'Red apple, caramel and almond.',temp:93,grind:6,time:161,sweet:'Like biting into a crisp apple. Caramel and toasted almond at the end.'},
  {origin:'Cerrado',roast:'Dark',country:'Brazil',note:'Cocoa, toasted pecan and brown sugar.',temp:88,grind:7,time:145,sweet:'Dark chocolate melting into brown sugar. A little pecan on the finish.'}
 ]
 // Fruit from the roaster's tasting notes, stamped into the open
 // corner of the slip. The narrow single-line title has no margin.
 function stamp(roast){
  const c=document.createElement('canvas')
  c.width=44;c.height=38
  const g=c.getContext('2d'),p=SceneRaster.shape(g)(0,0)
  const {line,dot,oval}=SceneRaster.pens(g)
  const ink='#633323'
  oval(24,33,14,2,'#85442446')
  if(roast===2){
   // Long, ribbed cacao pod.
   p(ink,7,33,9,22,14,15,26,9,35,10,35,18,30,26,19,32)
   p('#b35724',9,32,11,22,18,15,25,11,33,11,33,19,27,26)
   p('#f09430',12,28,15,19,24,13,29,12)
   for(let i=0;i<3;i++){
    line(9+2*i,31,19+5*i,18+2*i,ink)
    line(19+5*i,18+2*i,32,12,ink)
    line(10+2*i,30,20+5*i,18+2*i,'#ffaa48')
   }
   line(33,12,39,6,ink,2)
  }else{
   const shade=roast?'#922719':'#d5642a',sun=roast?'#da3720':'#ffa543'
   oval(18,21,11,12,ink);oval(26,21,11,12,ink)
   oval(18,21,10,11,shade);oval(26,21,10,11,shade)
   oval(17,19,9,9,sun);oval(26,19,9,9,sun)
   oval(14,15,3,2,'#ffd168')
   dot(12,16,'#fff4ac',3);dot(10,18,'#ffe986',2)
   line(21,12,24,4,ink,2)
   line(18,12,24,13,shade)
   if(!roast){line(25,12,29,18,shade);line(29,18,28,25,shade)}
  }
  const x=roast===2?34:22
  p('#37472d',x,9,x-5,2,x-14,1,x-11,7,x-6,9)
  p('#799143',x-1,8,x-6,3,x-12,2,x-7,6)
  line(x-10,3,x-4,6,'#adb249')
  return 'url('+c.toDataURL()+')'
 }
 const clock=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')
 const origin=q=>beans[q.roast]
 const fresh=(last={})=>({
  phase:'grind',roast:last.roast??1,ground:0,angle:-.4,clicks:last.clicks??6,
  fold:0,open:0,paper:{x:101,y:81},jar:{x:77,y:80},tilt:0,load:0,level:0,
  temp:last.set??93,set:last.set??93,flow:last.flow??5,tip:{x:240,y:192},water:0,
  wet:Array(625).fill(0),rate:0,brewed:0,depth:0,bloom:0,seconds:0,
  rinse:0,preheat:0,skew:0,gas:1,retained:0,bed:0,heat:0,dose:0,bypass:0,
  flux:Array(625).fill(0),primed:0,early:0,flood:0,spill:0,wash:0
 })
 const cells=[]
 for(let i=0;i<625;i++){
  const x=i%25/12-1,y=floor(i/25)/12-1
  if(x*x+y*y<=1.015)cells.push({i,x,y})
 }
 const meanWet=q=>cells.reduce((sum,c)=>sum+q.wet[c.i],0)/cells.length
 // The paper drains to a point. Water striking it near the rim travels
 // down the cone. In a filled cone it also fans out as it crosses the pool.
 function irrigate(q,volume,rinse,paper=1){
  const x=(q.tip.x-240)/((rinse?129:105)*paper),y=(q.tip.y-192)/((rinse?114:93)*paper)
  const radius=hypot(x,y)
  const miss=limit((radius*(rinse?.96:.77)-.95)*10)
  const outside=rinse?0:limit((radius-.87)*3.2)*.81*(1-miss)
  q.spill+=volume*miss
  q.water+=volume*(1-miss)
  if(miss>=1)return
  const supply=volume*(1-miss-outside)
  q.bypass+=volume*outside
  if(rinse){
   for(const {i,x:u,y:v} of cells){
    const along=(x*u+y*v)/max(.01,radius)
    const d=hypot(u-x,v-y)
    const run=along>0&&along<radius?abs(x*v-y*u)/radius:2
    if(d<.46||run<.27){
     const heat=max(1-d/.46,.74-run/.37)
     q.wet[i]=min(1,round(q.wet[i]*1000+heat*supply*410)/1000)
    }
   }
   q.rinse=meanWet(q);q.preheat=limit(q.water/65)
   q.brewed=q.water
   return
  }
  q.dose+=supply
  q.heat+=q.temp*supply
  if(q.seconds<=20)q.early+=supply
  // Flow through the filter comes from both the free water and the
  // swollen grounds. Water retained by a 15 g dose never reaches the cup.
  const retained=min(30-q.retained,supply*.91)
  q.retained+=retained
  q.bed+=supply-retained
  q.brewed+=outside*volume
  const spread=.38+q.depth*.39,df=1/(spread*spread)
  const impact=min(1,.94/max(.001,radius))
  let sum=0
  for(const c of cells){
   const a=x*impact-c.x,b=y*impact-c.y
   c.pressure=max(0,1-(a*a+b*b)*df)**2
   sum+=c.pressure
  }
  for(const c of cells){
   const n=c.i
   const water=supply*(c.pressure/sum*(1-.52*q.depth)+.52*q.depth/cells.length)
   q.flux[n]=round((q.flux[n]+water)*100000)/100000
   if(q.wet[n]<1)q.wet[n]=min(1,round((q.wet[n]+water*10+supply*.006)*1000)/1000)
  }
 }
 function tickWater(q,dt,pouring,cone){
  const rinse=q.phase==='rinse'
  q.rate+=(Number(pouring)*(rinse?8:q.flow)-q.rate)*(1-exp(-dt*5.8))
  if(q.rate<.05)q.rate=0
  if(!rinse&&q.seconds===0&&!q.rate)return
  if(q.rate)irrigate(q,dt*q.rate,rinse,cone?.scale)
  if(rinse)return
  q.seconds+=dt
  // Hotter water extracts faster. A cold, unrinsed brewer steals heat
  // from the first pour. The gooseneck loses heat over the entire brew.
  q.temp=22+(q.set-22)*exp(-q.seconds/2280)
  const wet=meanWet(q)
  q.gas*=exp(-wet*dt/16)
  q.bloom=limit(q.gas*wet*1.68)*(1-q.depth)
  if(q.seconds<=28)q.primed+=dt*wet/28
  // The filter is the same size. A shallower hand-thrown cone backs
  // up sooner, and the opening pierced in its foot governs drawdown.
  const capacity=cone?.bed??145
  const head=limit(q.bed/capacity)
  const grind=exp((q.clicks-6)*.126)
  const channel=1+.19*(1-q.level)+.06*q.skew
  const drained=min(q.bed,dt*(1.02+1.61*head**.71)*grind*channel*(cone?.flow??1))
  q.bed-=drained
  q.brewed+=drained
  if(q.bed>capacity){q.flood+=q.bed-capacity;q.bed=capacity}
  q.depth=q.bed/capacity
  if(q.depth>.85)q.wash+=dt*(q.depth-.85)
 }
 // A concentrated stream exposes one patch for too long. Average over
 // neighboring grounds so pour radius matters more than hand jitter.
 function variation(q){
  if(!q.dose)return 1
  const avg=q.dose/cells.length
  let std=0
  for(const {i} of cells){
   const a=i%25,b=floor(i/25)
   let v=0,n=0
   for(let j=max(0,b-2);j<=min(24,b+2);j++)for(let k=max(0,a-2);k<=min(24,a+2);k++){
    if((j-12)**2+(k-12)**2>146)continue
    v+=q.flux[j*25+k];n++
   }
   std+=(v/(avg*n)-1)**2
  }
  return sqrt(std/cells.length)
 }
 function taste(q,cone){
  const b=origin(q),seconds=round(q.seconds),grams=round(q.water),yieldG=round(q.brewed)
  const bypass=q.bypass/max(1,q.water),uneven=variation(q)
  const temperature=q.heat/max(q.dose,1)-(cone?.chill??1.8)*(1-q.preheat)
  // Compare thermal exposure against this roast's reference at the same
  // kettle cooling rate. Coarser particles give up less in the same time.
  const timing=(q.seconds-b.time)/48
  const extraction=(temperature-(b.temp-1.5))*.114+(b.grind-q.clicks)*.159+timing*.73-bypass*.76
  const off=abs(extraction)
  const bed=100*limit(1-.42*(1-limit(q.rinse/.95))-.16*q.skew-.42*(1-q.level))
  const bloom=100*limit(1-.56*limit((.80-q.primed)/.74)-.44*limit((abs(q.early-40)-4)/38))
  const pour=100*limit(1-.79*limit((uneven-.28)/.74)-bypass*2.7-q.wash*.06-q.spill/90-q.flood/50)
  const strength=100*limit(1-max(0,abs(q.brewed-220)-4)/65-bypass*2-q.flood/50)
  const finish=100*limit(1-max(0,off-.085)*.91)
  const ratings=[bed,bloom,pour,strength,finish].map(round)
  const score=round(min(.11*bed+.16*bloom+.245*pour+.215*strength+.27*finish,42+.58*strength,55+.45*finish))
  const weak=q.brewed>220||bypass>.06,over=q.brewed>224&&(q.brewed-224)/65>bypass*2
  const coarse=q.clicks>b.grind
  const grindAdvice=extraction<0?(coarse?'A finer grind would slow the draw.':temperature<b.temp-3?'Try hotter water.':'Try a slower pour.'):
   (q.clicks<b.grind?'A coarser grind would help it drain.':temperature>b.temp+.5?'Try cooler water.':'Leave less time between pours.')
  const notes=[
   q.rinse<.79?'A papery edge. Wet the whole filter before adding coffee.':q.level<.87?'A slope left one side of the bed too thin.':q.skew>.52?'The cone sat high on one side.':'Clean paper, a flat bed and an even start.',
   q.early>51?'A heavy first pour washed through the bloom.':q.early<30?'The first pour left dry pockets.':q.primed<.69?'Gas was trapped under a few dry spots.':'The grounds puffed up and settled gently.',
   q.flood>1?'The cone overflowed. Leave time for it to drain.':q.spill>8?'Some water missed the filter.':bypass>.042?'Water ran down the paper instead of through the bed.':q.wash>1?'The water rose high enough to carry fines up the sides.':uneven>.85?'One patch took most of the water. Sweep across more of the bed.':uneven>.46?'A few pale spots in the bed. Circle a little wider.':'A gentle, even sweep over the grounds.',
   strength>88?'A rounded body and a clear finish.':over?'A watery cup. Stop pouring at 250 g.':weak?'A watery cup. Keep more water in contact with the coffee.':'A short, concentrated cup. Let a little more through.',
   finish>84?'The grind and water temperature suited these beans.':(extraction<0?'Sharp and a little sour. ':'A dry, bitter finish. ')+grindAdvice
  ]
  const worst=ratings.indexOf(min(...ratings))
  return {name:b.origin+' coffee',roast:q.roast,score,ratings,notes,seconds,grams,yieldG,clicks:q.clicks,temp:q.set,
   thought:score>=88?b.sweet:notes[worst]}
 }
 // The physical effects channel supplies room reflections, level and Field capture.
 function foley(){
  let hiss,profile,level,noise,next=0
  const ctx=window.Sound?.ctx,bus=window.Sound?.effectsBus
  if(!ctx||!bus)return {rub(){},flow(){},stop(){}}
  function source(){
   if(!noise){
    noise=ctx.createBuffer(1,round(.73*ctx.sampleRate),ctx.sampleRate)
    const ch=noise.getChannelData(0)
    for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(.82+.18*sin(i*.0045))
   }
   const src=ctx.createBufferSource();src.buffer=noise;return src
  }
  function rub(kind,force=1){
   const start=ctx.currentTime
   if(start<next)return
   const beans=kind==='beans',paper=kind==='paper',grain=beans||kind==='grounds'
   next=start+(grain?.046:.065)
   for(let i=0;i<(beans?4:2);i++){
    const filter=ctx.createBiquadFilter(),amp=ctx.createGain(),node=source()
    node.connect(filter).connect(amp).connect(bus)
    filter.type='bandpass';filter.Q.value=grain?1.3:paper?.64:4
    filter.frequency.value=(grain?910:paper?2500:760)*(.72+1.5*Math.random())
    const at=start+.013*i,end=grain?.036:paper?.088:.073
    amp.gain.setValueAtTime(0,at)
    amp.gain.linearRampToValueAtTime((grain?.106:.068)*limit(force,.18,1),at+.003)
    amp.gain.exponentialRampToValueAtTime(.0001,at+end)
    node.start(at,Math.random()*.47);node.stop(at+end+.01)
   }
  }
  function flow(q){
   if(!hiss&&!q.rate&&!q.bed)return
   if(!hiss){
    hiss=source();hiss.loop=true
    profile=ctx.createBiquadFilter();profile.type='bandpass';profile.Q.value=.64
    level=ctx.createGain();level.gain.value=0
    hiss.connect(profile).connect(level).connect(bus)
    hiss.start()
   }
   const t=ctx.currentTime
   profile.frequency.setTargetAtTime(680+q.depth*1100+q.rate*101+sin(t*19)*120,t,.057)
   level.gain.setTargetAtTime((.008*q.rate+.016*sqrt(q.depth))*(1+.094*sin(t*33)),t,.044)
  }
  return {rub,flow,stop(){
   if(hiss){level.gain.setTargetAtTime(0,ctx.currentTime,.018);hiss.stop(ctx.currentTime+.12);hiss=null}
  }}
 }
 const labels={
  grind:'Hand mill',fold:'Filter seam',open:'Open filter',seat:'Set the cone',
  rinse:'Rinse',empty:'Empty server',load:'Add grounds',level:'Level the bed',
  pour:'Pour over',drain:'Drawdown',result:'First sip'
 }
 const tips={
  grind:['Turn the handle clockwise.','Hold Space to turn. B changes beans.'],
  fold:['Trace the left seam down to the tip.','Hold Space to crease the seam.'],
  open:['Pull the top sheet toward you.','Hold Space to open the paper.'],
  seat:['Nest the paper in the dripper.','Hold Space to set the filter.'],
  rinse:['Hold and circle to wet the paper.','Arrows aim. Hold Space to rinse.'],
  empty:['Swipe sideways to tip out the water.','Hold Space to tip out the water.'],
  load:['Tip the grounds into the filter.','Hold Space to add the grounds.'],
  level:['Nudge the cone from side to side.','Hold Space to level. Arrows set heat.'],
  drain:['Listen for the last few drops.','Listen for the last few drops.']
 }
 // Keep pace with the recipe on the card. Say when to stop for the
 // bloom, when to pick the kettle up again and when there's enough.
 const pouring=q=>q.water>=245?['Let the last of it drain.','Let the last of it drain.']:
  q.water>=36&&q.seconds<30?['Let it bloom until 0:30.','Let it bloom until 0:30.']:
  q.water>=36?['Circle wide again to 250 g.','Space and arrows again to 250 g.']:
  ['Hold and circle wide to 40 g.','Space pours, arrows aim. To 40 g.']
 // A dialog opened after the walk to the counter can inherit keyboard
 // focus even if a finger sent the player there.
 let keyboard=false
 if(typeof document!=='undefined'){
  document.addEventListener('keydown',()=>{keyboard=true},true)
  document.addEventListener('pointerdown',()=>{keyboard=false},true)
 }
 function open(host,s,api){
  let q=s.discover.pourOver??=fresh()
  const pot=window.PotteryHome?.at(s,'dripper')
  const cone=pot?{...pot,scale:CoffeeArt.filterScale(s)}:null
  const root=document.createElement('section')
  root.className='v60';root.style.setProperty('--bench','url("'+asset('worktop.png')+'")')
  root.innerHTML='<div class="v60-set"><div class="v60-board" tabindex="0" role="application"><canvas width="480" height="400"></canvas></div>'+
   '<aside class="v60-card"><div class="v60-title"><small></small><b></b></div><div class="v60-content"></div>'+
   '<div class="v60-tip" role="status"></div><nav></nav></aside></div>'
  host.append(root)
  const el=sel=>root.querySelector(sel)
  const title=el('.v60-title'),refined=s.kitchenArt==='refined'
  let stamped=-1
  const board=el('.v60-board'),canvas=el('canvas'),g=canvas.getContext('2d')
  // The copper spout comes in from beyond the frame. Keep overdraw out
  // of the coordinate system that receives the player's touch.
  let top=0
  function fit(){
   const r=board.getBoundingClientRect()
   if(!r.width)return
   if(refined)title.style.backgroundSize=getComputedStyle(title).display==='flex'||title.clientWidth<230?'0':'3.05em auto'
   const scale=480/r.width
   top=limit(Math.ceil(r.top*scale)+1,0,448)
   const width=limit(Math.ceil((innerWidth-r.left)*scale)+1,480,900)
   PanelType.fit(canvas,r.width*canvas.width/480)
   if(width===canvas.width&&400+top===canvas.height)return
   canvas.width=width;canvas.height=400+top
   canvas.style.width=(width/4.8)+'%'
   canvas.style.height=(canvas.height/4)+'%'
  }
  const observer=new ResizeObserver(fit)
  observer.observe(root);observer.observe(board);observer.observe(el('.v60-card'))
  fit()
  const body=el('.v60-content'),tip=el('.v60-tip'),nav=el('nav')
  const fx=foley(),held=new Set()
  const setText=(node,text)=>{if(node&&node.textContent!==text)node.textContent=text}
  function relabel(button,text){
   if(button.textContent===text)return
   button.title=button.textContent=text
   button.setAttribute('aria-label',text)
  }
  const action=(id,title,body,label=title)=>'<button type="button" data-brew="'+id+'" title="'+title+'" aria-label="'+label+'">'+(body||title)+'</button>'
  const row=(label,name,value)=>'<div class="v60-stepper"><span>'+label+'</span>'+action('less','Lower '+name,'−')+'<b>'+value+'</b>'+action('more','Higher '+name,'+')+'</div>'
  const roaster=()=>'<span class="v60-lot"><b>'+origin(q).origin+'</b> · '+origin(q).country+' · '+origin(q).roast+'</span>'
  const guide=()=>'<div class="v60-ratio">15 g coffee &nbsp; / &nbsp; 250 g water<br>Bloom 40 g for 0:30 &nbsp; · &nbsp; '+clock(origin(q).time)+' total</div>'
  const scale=()=>'<div class="v60-scale"><span data-meter="time"></span><span data-meter="heat"></span><span data-meter="weight"></span></div>'
  const regular=['Filter','Bloom','Pour','Strength','Extraction']
  let drag=null,last=0,raf=0,t=0,space=0,shake=0,shakeAge=0,keys=false
  let flowKey=false,flashing=0,animateLoad=false,brief='',started=false
  let priorPhase=q.phase,knob,clockEl,tempEl,waterEl,nextEl,resetUntil=0,turned=-1
  function update(){
   if(knob){
    const grinding=q.phase==='grind',heating=q.phase==='level'
    const amount=grinding?q.clicks:heating?q.set:q.flow
    setText(knob,amount+(grinding?'':heating?' °C':' g/s'))
    const locked=grinding&&q.ground>0
    knob.previousElementSibling.disabled=locked||amount<=(grinding?1:heating?82:2)
    knob.nextElementSibling.disabled=locked||amount>=(grinding?12:heating?99:9)
   }
   if(clockEl){
    setText(clockEl,q.phase==='rinse'?'TARE':clock(q.seconds))
    setText(tempEl,round(q.temp)+'°C')
    setText(waterEl,q.water.toFixed(0)+' g')
   }
   if(nextEl){
    if(q.phase==='pour')nextEl.disabled=q.water<60
    if(q.phase==='rinse')relabel(nextEl,q.water>1?'Set down':'Skip rinse')
   }
   if(q.phase!=='result'){
    const hint=brief&&flashing>t?brief:(q.phase==='pour'?pouring(q):tips[q.phase])?.[keys?1:0]
    setText(tip,hint)
    if(board.getAttribute('aria-label')!==hint)board.setAttribute('aria-label',hint)
   }
   if(q.phase==='grind'){
    const line=el('.v60-mass')
    const best=s.discover.coffeeNotes?.[q.roast]
    const label=best?'15 g  ·  Best '+(best.score/10).toFixed(1)+'  ·  '+clock(best.seconds):'15 g whole beans'
    setText(line,q.ground?(q.ground*15).toFixed(1)+' g  /  15 g':label)
    el('[data-brew=bean]').disabled=q.ground>0
   }
   if(resetUntil&&t>resetUntil){resetUntil=0;relabel(el('[data-brew=reset]'),'Start over')}
  }
  function paintCard(){
   const b=origin(q),r=q.result
   if(refined&&stamped!==q.roast){
    stamped=q.roast
    title.style.backgroundImage=stamp(stamped)
    title.style.backgroundPosition='right top'
    title.style.backgroundRepeat='no-repeat'
    title.style.imageRendering='pixelated'
   }
   root.dataset.phase=q.phase
   const draw=cone&&(cone.flow<.92?'Slow':cone.flow>1.06?'Quick':'Steady')
   el('.v60-title small').textContent=q.phase==='result'?'Tasting notes':draw?'Clay  /  '+draw+' draw':'Cedar   /   V60'
   el('.v60-title b').textContent=q.phase==='result'?b.origin:labels[q.phase]
   let controls='',main=''
   const heat=q.phase==='level'
   if(q.phase==='result'){
    main='<div class="v60-review"><strong>'+(r.score/10).toFixed(1)+' <small>/ 10</small></strong><span>'+r.grams+' g · '+clock(r.seconds)+'<br>'+r.temp+'°C · Grind '+r.clicks+'</span></div>'+
     '<div class="v60-grades">'+regular.map((title,i)=>action('note'+i,title,'<b>'+(r.ratings[i]/10).toFixed(1)+'</b>'+title,title+' '+(r.ratings[i]/10).toFixed(1))).join('')+'</div>'
    tip.textContent=r.thought
    board.setAttribute('aria-label',b.origin+' coffee. '+r.thought)
    controls=action('again','Again')+action('flask','Fill flask')+action('take','Take cup')
   }else{
    controls=action('reset','Start over')
    if(q.phase==='grind'){
     main=action('bean','Change coffee',roaster()+'<i>›</i>')+
      '<p>'+b.note+'</p><div class="v60-mass">15 g whole beans</div>'+row('Grind','grind setting',q.clicks)+
      '<div class="v60-ends"><span>Fine</span><span>Coarse</span></div>'
    }else if(q.phase==='rinse'){
     main=roaster()+scale()
     controls+=action('next','Set down')
    }else if(q.phase==='pour'||q.phase==='drain'){
     main=scale()+guide()
     if(q.phase==='pour'){
      main+=row('Flow','flow rate',q.flow+' g/s')
      controls+=action('next','Drain')
     }else controls+=action('next','Lift now')
    }else{
     main=roaster()+guide()
     if(heat){
      main+=row('Kettle','temperature',q.set+' °C')
      controls+=action('next','Brew')
     }
    }
   }
   body.innerHTML=main;nav.innerHTML=controls
   knob=el('.v60-stepper b')
   clockEl=el('[data-meter=time]');waterEl=el('[data-meter=weight]');tempEl=el('[data-meter=heat]')
   nextEl=el('[data-brew=next]');resetUntil=0
   update()
  }
  function phase(name){
   drag=null;held.clear();space=0;flowKey=false;flashing=0;shake=0
   if(name!==priorPhase){
    if(!s.calm)board.animate([{opacity:.58,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180})
    priorPhase=name
   }
   q.phase=name;q.rate=0
   paintCard();api.save()
  }
  function announce(message){brief=message;flashing=t+1.8}
  function choose(){
   if(q.phase!=='grind'||q.ground>0)return
   q.roast=(q.roast+1)%beans.length
   api.fx('page',.5);paintCard()
  }
  function change(n){
   if(q.phase==='grind'&&!q.ground)q.clicks=limit(q.clicks+n,1,12)
   else if(q.phase==='level')q.temp=q.set=limit(q.set+n,82,99)
   else if(q.phase==='pour')q.flow=limit(q.flow+n,2,9)
   else return
   api.fx('click',.32)
   update()
  }
  function reset(){
   fx.stop()
   q=s.discover.pourOver=fresh(q)
   animateLoad=false
   phase('grind')
  }
  function take(to){
   if(q.phase!=='result')return
   if(api.serveCoffee(q.result,to==='flask'?'flask':'cup')===false)return
   s.discover.pourOver=fresh(q);api.save()
  }
  function finish(){
   q.result=taste(q,cone)
   const notes=s.discover.coffeeNotes??={}
   if(!notes[q.roast]||q.result.score>notes[q.roast].score){
    const {score,seconds,grams,temp,clicks}=q.result
    notes[q.roast]={score,seconds,grams,temp,clicks}
   }
   fx.stop();api.fx('mug',.75)
   phase('result')
  }
  function advance(){
   if(q.phase==='rinse'){
    fx.stop()
    q.skew*=1-.74*q.rinse
    if(q.water>1){api.fx('mug',.45);phase('empty')}
    else setFilter()
   }else if(q.phase==='level'){
    q.tip={x:240,y:192};api.fx('click',.55)
    phase('pour')
   }else if(q.phase==='pour'){
    if(q.water<60)return
    if(q.bed<=.01)finish()
    else phase('drain')
   }else if(q.phase==='drain')finish()
   else if(q.phase==='result')take()
  }
  function setFilter(){
   q.water=0;q.brewed=0;q.spill=0;q.wet.fill(0)
   api.fx('mug',.63);phase('load')
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-brew]');if(!b||b.disabled)return
   // The water can run out under a finger already reaching for Drain. That
   // press shouldn't lift the dripper, or pour away a cup that just finished.
   if(e.detail>0&&t-turned<.45)return
   if(e.detail>0){keys=false;board.focus({preventScroll:true})}
   const key=b.dataset.brew
   if(key.startsWith('note')){
    for(const n of el('.v60-grades').children)n.setAttribute('aria-pressed',n===b)
    setText(tip,q.result.notes[+key.at(-1)]);api.fx('page',.42)
   }else if(key==='bean')choose()
   else if(key==='less'||key==='more')change(key==='less'?-1:1)
   else if(key==='next')advance()
   else if(key==='take'||key==='flask')take(key)
   else if(key==='again'||key==='reset'){
    if(key==='reset'&&resetUntil<=t&&!(q.phase==='grind'&&!q.ground)){
     resetUntil=t+2.4;relabel(b,'Discard?');api.fx('click',.4)
    }else reset()
   }
  }
  function grind(radians){
   if(!radians)return
   q.angle=(q.angle+radians)%tau
   if(radians<0){
    if(radians<-.09)announce('The burrs catch going clockwise.')
    return
   }
   q.ground=limit(q.ground+radians/(tau*(5+(6-q.clicks)*.21)))
   fx.rub('beans')
   if(q.ground===1){
    api.fx('click',.54);phase('fold')
   }
  }
  function crease(f){
   if(f<=q.fold)return
   q.fold=limit(f);fx.rub('paper')
   if(q.fold>.95){q.fold=1;phase('open')}
  }
  function spread(f){
   if(f<=q.open)return
   q.open=limit(f);fx.rub('paper')
   if(q.open===1)phase('seat')
  }
  function seat(){
   q.skew=limit(hypot(q.paper.x-274,q.paper.y-222)/93)
   q.paper={x:274,y:222};q.tip={x:240,y:192};api.fx('page',.51);phase('rinse')
  }
  function empty(f){
   if(started)return
   q.tilt=limit(f)
   if(q.tilt>=.98){
    started=true;api.fx('water',.57)
   }
  }
  function load(){
   fx.rub('grounds');animateLoad=true
  }
  function settle(dx){
   const sign=Math.sign(dx)
   if(!sign)return
   const distance=min(90,abs(dx))
   q.level=limit(q.level+distance/255)
   if(sign!==Math.sign(shake)&&distance>1)api.fx('click',.31)
   shake=limit(shake*.73+dx*.39,-22,22)
   shakeAge=t
   fx.rub('grounds',min(1,.13+distance/23))
  }
  function point(e){
   const r=board.getBoundingClientRect()
   return {x:(e.clientX-r.x)*480/r.width,y:(e.clientY-r.y)*400/r.height}
  }
  const grip=(x,y)=>atan2((y-90)/60,(x-240)/116)
  function aim(x,y){q.tip.x=limit(x,85,395);q.tip.y=limit(y,48,335)}
  function wet(){return q.phase==='rinse'||q.phase==='pour'}
  function down(e){
   if(drag||e.button!==0||started||animateLoad||space)return
   if(q.phase==='result'||q.phase==='drain')return
   keys=false
   board.focus({preventScroll:true})
   const {x,y}=point(e),a=grip(x,y)
   let type=q.phase
   if(wet()){
    if(hypot(x-240,(y-192)*1.13)>163)return
    aim(x,y)
   }else if(type==='grind'){
    const near=hypot(x-(240+116*cos(q.angle)),y-(90+60*sin(q.angle)))<43
    if(!q.ground&&!near&&abs(x-240)<79&&y>146&&y<211)type='dial'
    else if(hypot(x-240,y-90)>195||y>226)return
   }else if(type==='seat'||type==='load'){
    const o=type==='seat'?q.paper:q.jar
    if(hypot(x-o.x,y-o.y)>(type==='seat'?122:100))return
   }else if(type==='open'&&(y>245||abs(x-240)>157))return
   else if(type==='fold'&&abs((x-92)-(y-156))>74)return
   drag={id:e.pointerId,type,x,y,lx:x,ly:y,a,clicks:q.clicks,
    dx:(type==='seat'?q.paper.x:q.jar.x)-x,dy:(type==='seat'?q.paper.y:q.jar.y)-y,
    start:q.open,tilt:q.tilt}
   board.setPointerCapture(e.pointerId)
  }
  function steer(e){
   if(!drag&&wet()&&!space&&e.pointerType==='mouse'&&!q.rate&&e.buttons===0){
    const {x,y}=point(e)
    if(hypot(x-240,(y-192)*1.13)<164)aim(x,y)
    return
   }
   if(!drag||drag.id!==e.pointerId)return
   const {x,y}=point(e),d=drag
   if(d.type==='grind'){
    const a=grip(x,y),delta=atan2(sin(a-d.a),cos(a-d.a))
    if(hypot(x-240,(y-90)*1.8)>41&&abs(delta)<2.65)grind(delta)
    d.a=a
   }else if(d.type==='dial'){
    const dest=limit(d.clicks+round((d.x-x)/16),1,12)
    if(dest!==q.clicks)change(dest-q.clicks)
   }else if(d.type==='fold'){
    // A crease follows the fingertip along the long reinforced edge. Keep
    // its previous length when a touch ends halfway or veers off the paper.
    const offset=(x-92)-(y-156),frac=(x-92+y-156)/296
    if(abs(offset)<76&&min(frac,(d.lx-92+d.ly-156)/296)<=q.fold+.27)crease(frac+.065)
   }else if(d.type==='open'){
    spread(d.start+(y-d.y)/119)
   }else if(d.type==='seat'||d.type==='load'){
    const o=d.type==='seat'?q.paper:q.jar
    o.x=limit(x+d.dx,55,420);o.y=limit(y+d.dy,54,337)
   }else if(d.type==='empty'){
    empty(d.tilt+abs(x-d.x)/139+abs(y-d.y)/290)
   }else if(d.type==='level')settle(x-d.lx)
   else if(wet())aim(x,y)
   d.lx=x;d.ly=y
  }
  function up(e){
   if(!drag||drag.id!==e.pointerId)return
   steer(e)
   if(!drag)return
   if(drag.type==='seat'){
    if(hypot(q.paper.x-274,q.paper.y-222)<103)seat()
    else announce('Lower the paper into the cone.')
   }else if(drag.type==='load'){
    if(hypot(q.jar.x-240,q.jar.y-192)<121)load()
    else announce('Move the cup over the filter.')
   }
   drag=null
  }
  function release(e){
   held.delete(e.key.toLowerCase())
   if(e.key===' '){space=0;flowKey=false}
  }
  function cancel(){drag=null;held.clear();space=0;flowKey=false;q.rate=0}
  function visibility(){
   if(document.hidden){cancel();fx.stop();last=0;api.save()}
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'||k==='tab')return false
   if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&(k==='enter'||k===' '))return false
   if(drag)return true
   keys=true
   if(k==='enter'){if(!e.repeat)advance();return true}
   if(k==='b'){if(!e.repeat)choose();return true}
   if(k==='-'||k==='+'||k==='='||k==='_'){change(k==='-'||k==='_'?-1:1);return true}
   if(k.startsWith('arrow')){
    if(wet())held.add(k)
    else if(q.phase==='grind'||q.phase==='level')change(k==='arrowleft'||k==='arrowdown'?-1:1)
    return true
   }
   if(k===' '){
    if(!e.repeat&&!started&&!animateLoad){
     space=.0001;flowKey=wet()
     if(q.phase==='result')take()
    }
    return true
   }
   return false
  }
  function hands(dt){
   if(wet()&&held.size){
    const x=+held.has('arrowright')-held.has('arrowleft')
    const y=+held.has('arrowdown')-held.has('arrowup')
    aim(q.tip.x+x*dt*186,q.tip.y+y*dt*169)
   }
   if(!space)return
   space+=dt
   switch(q.phase){
    case 'grind':grind(dt*1.1*tau);break
    case 'fold':crease(q.fold+dt*.86);break
    case 'open':spread(q.open+dt*1.45);break
    case 'seat':
    case 'load':{
     const putting=q.phase==='seat',o=putting?q.paper:q.jar
     const x=putting?274:240,y=putting?222:192
     const z=1-exp(-dt*5.2)
     if(animateLoad)break
     o.x+=(x-o.x)*z;o.y+=(y-o.y)*z
     if(hypot(o.x-x,o.y-y)<5){if(putting)seat();else load()}
     break
    }
    case 'empty':empty(q.tilt+dt*1.52);break
    case 'level':settle(sin(space*15)*dt*352);break
   }
  }
  function tick(dt){
   t+=dt
   hands(dt)
   if(q.phase==='empty'){
    if(started){q.tilt+=dt*.038;if(q.tilt>=1.017){started=false;q.tilt=1;setFilter()}}
    else if(!drag&&!space)q.tilt=max(0,q.tilt-dt*1.72)
   }else if(q.phase==='load'&&animateLoad){
    q.load=min(1,q.load+dt*.91)
    fx.rub('grounds',.63)
    if(q.load===1){animateLoad=false;phase('level')}
   }else if(q.phase==='pour'||q.phase==='rinse'||q.phase==='drain'){
    const rinse=q.phase==='rinse',active=!!(drag||flowKey)
    let run=dt*(rinse?2.3:4)
    while(run>0){
     const step=min(.04,run);run-=step
     tickWater(q,step,active,cone)
    }
    fx.flow(q)
    if(q.phase==='drain'&&q.bed<=.01)finish()
    else if(q.phase==='pour'){
     // Let a coarse bed drain fully between pulses. Only lift the
     // dripper automatically once there is enough water for a full cup.
     if((q.water>=240&&q.bed<=.01&&!active&&q.rate<.1)||q.water>=342)advance()
    }else if(rinse&&q.water>=150)advance()
   }
   if(t-shakeAge>.046)shake*=exp(-dt*12)
  }
  function frame(now){
   raf=requestAnimationFrame(frame)
   if(!root.isConnected||document.hidden){last=0;return}
   if(last&&now-last<1000/52)return
   const dt=last?limit((now-last)/1000,0,.1):0
   last=now
   const before=q.phase
   tick(dt);update()
   if(q.phase!==before)turned=t
   g.clearRect(0,0,canvas.width,canvas.height)
   g.save();g.translate(0,top)
   CoffeeArt.draw(g,{...q,shake:s.calm?0:shake},s.calm?0:t,s)
   g.restore()
  }
  board.onpointerdown=down;board.onpointermove=steer
  board.onpointerup=up;board.onpointercancel=cancel
  board.onlostpointercapture=()=>{drag=null}
  document.addEventListener('keyup',release)
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('blur',cancel)
  if(q.phase==='load'&&q.load>0)animateLoad=true
  if(q.phase==='empty'&&q.tilt>=.98)started=true
  q.rate=0
  paintCard();board.focus({preventScroll:true})
  keys=keyboard
  raf=requestAnimationFrame(frame)
  return {key,destroy(){
   observer.disconnect();cancelAnimationFrame(raf);fx.stop();cancel()
   document.removeEventListener('keyup',release)
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('blur',cancel)
   api.save()
  }}
 }
 return {open}
})()
