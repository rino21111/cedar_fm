window.CedarPerformance=(()=>{
 'use strict'
 const B=CedarBeat,clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
 const now=()=>Sound.ctx?.currentTime||0
 const instrument=k=>Sound.ctx&&Sound.musicBus?CedarBreath.create(Sound.ctx,Sound.musicBus,k):null
 const scales=[
  ['D pentatonic',0,3,5,7,10,12,15,17],
  ['D blues',0,3,5,6,7,10,12,15],
  ['D minor',0,2,3,5,7,8,10,12],
  ['D major',0,2,4,5,7,9,11,12],
  ['G major',5,7,9,10,12,14,16,17]
 ]
 const letters='ASDFGHJK',pitch=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
 // Original four-bar studies. Each row starts on a fresh breath.
 // [key, length in sixteenths, pressure, bend into pitch]
 const studies={
  flute:{name:'Snow line',scale:0,tempo:86,lines:[
   [[0,3,.56],[2,1,.49],[3,5,.74,-.19],[2,2,.54],[1,1,.59],[0,3,.5]],
   [[3,2,.72],[4,2,.7],[5,6,.82],[4,1,.56],[3,3,.6],[2,2,.55]],
   [[1,2,.55],[2,1,.58],[3,1,.65],[5,4,.76],[6,4,.72],[5,2,.61],[4,1,.5]],
   [[3,3,.67],[2,1,.5],[1,3,.58],[2,1,.49],[0,7,.64,-.15]]
  ]},
  sax:{name:'Last ferry',scale:1,tempo:92,lines:[
   [[-1,2],[1,1,.61],[2,1,.52],[3,1,.54],[4,5,.87,-.64],[2,2,.59],[1,3,.66,-.17]],
   [[0,5,.65,-.3],[-1,2],[1,1,.52],[2,3,.68],[3,1,.56],[4,2,.71],[5,2,.76]],
   [[6,5,.79,-.5],[5,1,.58],[4,2,.62],[-1,2],[2,1,.53],[4,1,.57],[5,3,.71]],
   [[4,3,.74],[3,1,.61],[2,2,.63],[1,2,.52],[0,7,.78,-.29]]
  ]}
 }
 // A saved part gets its own continuous resonator. Both voices can keep
 // sounding while someone plays a new phrase live on either instrument.
 function voice(kind){
  const synth=instrument(kind)
  if(!synth)return null
  return {
   event([m,f,bend,attack],at){
    if(!m){synth.off(at);return}
    synth.express(f,bend,at)
    if(attack)synth.note(m,.76,attack===2,at)
   },
   destroy:synth.destroy
  }
 }
 // The zampoña travels wrapped in a piece of the refuge wool.
 function blanket(g){
  const {box,dot,line}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0)
  p('#210d1790',68,31,653,27,683,57,677,301,669,310,72,315)
  p('#151421',60,18,642,12,674,46,670,300,665,306,69,309)
  p('#28464b',62,20,642,14,671,47,667,298,664,302,72,305)
  p('#385555',63,20,642,14,648,21,64,26)
  p('#1b333e',72,298,665,295,663,302,72,305)
  // Twill catches the light on alternating weft threads. A darker band
  // remains where the cloth has been folded around the longest cane.
  p('#1020303d',361,25,384,25,389,292,383,298,376,298)
  p('#a9ddaf15',383,25,387,24,400,284,388,298)
  for(let y=30;y<295;y+=3){
   const offset=y%6
   for(let x=98+offset;x<634;x+=6)dot(x,y,'#c8ffe70b',3)
  }
  // Selvedge, wool binding and the cut warp at the bottom.
  for(let x=74;x<663;x+=4){
   const y=Math.round(305-(x-74)/180)
   box(x,y,2,5+(x%7),'#270e1c70')
   box(x-1,y-2,2,5+x%7,'#15202b')
   box(x-1,y-2,1,4+x%7,'#43605c')
   dot(x,y-5,'#59817a',2)
  }
  for(let j=0;j<267;j++){
   const x=65+Math.floor(j/28),y=j+27
   for(const [dx,w,c] of [[0,2,'#46686a'],[5,2,'#c07749'],[9,13,'#1b323b'],[24,1,'#c88351'],[28,2,'#69423b']]){
    dot(x+dx,y,c,w)
    if(j>=21)dot(669-Math.floor(j/60)-dx-w,y,c,w)
   }
   const d=Math.abs(j%22-11)
   for(const cx of [x+15,652-Math.floor(j/60)]){
    if(cx>600&&j<22)continue
    const w=6-Math.floor(d*.7)
    if(w>0)dot(cx-w,y,'#ab5940',1+w*2)
    if(w>2)dot(cx-w+2,y,'#ffce7e',2*w-3)
    if(w>3)dot(cx-w+3,y,'#22575b',2*w-5)
   }
  }
  // A few rows of embroidery trace the same two peaks burned into the cane.
  const snow='#dcc090',shade='#709586',sun='#c46f49'
  for(let j=-9;j<=9;j+=2){
   const w=Math.round(Math.sqrt(90-j*j))
   box(556-w,239+j,2*w,2,sun)
  }
  const ridge=(x,y,n,c)=>{
   for(let i=0;i<n;i++){
    const h=Math.floor(i/2)
    box(x-i*2,y+h*3,2,3,c)
    box(x+i*2,y+h*3,2,3,i>10?shade:c)
   }
  }
  ridge(526,231,26,snow);ridge(572,248,15,snow);ridge(608,260,8,shade)
  for(const [x,n] of [[481,6],[494,9],[598,5]]){
   const top=276-n*3
   box(x,top,2,3*n,shade)
   for(let j=1;j<n-1;j++){
    const w=j%3===2?2:2*Math.ceil(j/2)
    box(x-w,top+3*j,2*w+2,3,shade)
   }
  }
  for(const [x,y] of [[551,251],[562,259],[567,266],[579,269]]){
   dot(x,y,shade,4);dot(x+1,y+1,shade,2)
  }
  for(let x=444;x<628;x+=4)dot(x,278,shade,3)
  // Folded corner at the right, seam left open to show the other face.
  p('#17202a84',610,16,641,17,671,49,670,78)
  p('#182733',612,15,643,13,673,46,671,71)
  p('#456161',616,16,642,15,671,46,669,65)
  line(617,17,668,65,'#64827a')
 }
 function lining(g){
  const {box,dot,line,oval}=SceneRaster.pens(g)
  // Inset each seam towards the horn, narrowing the neck pocket at the tip.
  const rim=(k,d,dy=0)=>SceneRaster.shape(g)(0,dy)(k,
    4+d,129,21+d,96+d,57+d,76+d,293,76+d,378,13+d,412,1+d,451,1+d,
    499,55+d,634-d,87+d,675-d,107+d,704-d,143+d,716-d,181,716-d,213,
    699-d,249-d/2,665-d,277-d,625-d,290-d,558,290-d,112-d,205-d,
    88-d,279-d/2,67-d/2,301-d,22+d/2,301-d,4+d,282-d/2)
  rim('#250e1999',0,4);rim('#170f1a',0);rim('#7c4832',2)
  rim('#452931',5);rim('#b48050',8);rim('#131320',9)
  rim('#21323d',12);rim('#2e4c4d',17)
  rim('#273942',22,2);rim('#21313a',27,2)
  for(const [x,y,h] of [[116,95,94],[568,94,178]]){
   box(x-3,y,31,h,'#17101a79')
   box(x-1,y,25,h,'#1f101b')
   box(x,y+1,22,h-2,'#774130')
   box(x+1,y+2,3,h-5,'#a25e37')
   box(x+18,y+2,2,h-6,'#49242a')
   for(let j=y+4;j<y+h-5;j+=6){
    box(x+3,j,1,3,'#e2a153');box(x+18,j,1,3,'#ca8c4b')
   }
   for(const j of [y+9,y+h-9]){
    oval(x+11,j+1,5,5,'#281726');oval(x+11,j,4,4,'#9f5932')
    oval(x+10,j-1,3,3,'#efb557');dot(x+9,j-3,'#fff0ae',3)
   }
  }
  // Interrupted nap beside the neck. The stitches follow the case seam.
  line(85,165,111,170,'#365057');line(88,170,100,172,'#365057')
  for(let x=62;x<291;x+=7)dot(x,81,'#d4914a',3)
  for(let x=503;x<626;x+=7)dot(x,61+Math.round((x-499)*.245),'#ce8642',3)
  for(let x=124;x<558;x+=7)dot(x,200+Math.round((x-112)*85/446),'#ac6d3a',3)
 }
 function caseArt(pipes){
  const c=document.createElement('canvas')
  c.width=720;c.height=pipes?352:330
  const g=c.getContext('2d')
  if(pipes)blanket(g)
  else{
   // Use the actual bell, bow, pads and rods for the cast shadow.
   const shadow=document.createElement('canvas')
   shadow.width=c.width;shadow.height=c.height
   const shade=shadow.getContext('2d')
   CedarSax.draw(shade)
   shade.globalCompositeOperation='source-in'
   shade.fillStyle='#100918ac';shade.fillRect(0,0,c.width,c.height)
   lining(g)
   g.drawImage(shadow,6,10)
  }
  return c
 }
 function open(kind,s,api){
  const pipes=kind==='flute',art=pipes?CedarPipes:CedarSax
  const support=RoomArt.refined(s)?caseArt(pipes):null
  const study=studies[kind],base=pipes?62:50
  const prefs=s.discover.windSettings??={}
  let mode=prefs[kind]?.mode??study.scale,high=prefs[kind]?.high??false
  const jam=s.room==='music'&&!Spools.recording
  const pressed=new Map()
  let synth=instrument(kind),lead=null,demo=null,ambientKey=-1
  let live=false,lastPressure=-1
  function midi(i){
   return base+12*Number(high)+scales[mode][i+1]
  }
  function save(){prefs[kind]={mode,high};api.save()}
  const unsubscribe=jam?CedarLoops.onFinish(kind,()=>{
   pressed.clear()
   if(lead){lead=null;synth?.off()}
  }):null
  function record(attack){
   if(!jam)return
   const data=lead?[midi(lead.i),+lead.f.toFixed(2),+lead.bend.toFixed(2),attack]:[0]
   CedarLoops.input(kind,data)
  }
  function drop(){if(jam)CedarLoops.cancel(kind)}
  function releaseAll(){
   pressed.clear()
   if(lead){
    lead=null
    record(0)
    synth?.off()
   }
  }
  function stopStudy(){
   if(!demo)return
   mode=demo.mode;high=demo.high
   demo.unsubscribe?.()
   demo.onStop?.()
   demo.player.destroy()
   demo=null
  }
  const pressure=(a,u)=>a.f*(.91+.14*Math.sin(Math.PI*u)-.46*u**6)
  // Queue each study gate and the breath within it in audio time. A
  // separate voice means a live key can take over even with notes queued.
  function phrase(step,t,span){
   const {player,notes}=demo
   const a=notes.find(n=>n.beat<=step&&n.end>step)
   if(!a)return
   for(let f=0;f<1&&step+f<a.end;f+=.125){
    const elapsed=step+f-a.beat
    player.express(pressure(a,elapsed/(a.end-a.beat)),a.bend*Math.exp(-6*elapsed),t+f*span)
    if(elapsed===0)player.note(midi(a.i),.8,false,t)
   }
   if(a.end<=step+1)player.off(t+span*(a.end-step))
  }
  function listen(){
   if(demo){stopStudy();return}
   releaseAll();drop()
   const player=instrument(kind)
   if(!player)return
   demo={player,start:now()+.01,mode,high,notes:[],i:-1}
   mode=study.scale;high=false
   study.lines.forEach((line,j)=>{
    let beat=j*16
    for(const [i,n,f,bend=0] of line){
     if(i>=0)demo.notes.push({i,beat,end:beat+n-(n===1?.08:.28),f,bend})
     beat+=n
    }
   })
   if(s.room==='music'&&B.running()){
    // Join on the next beat, preserving any accompaniment and its swing.
    function playStep(n,t,index,span){
     if(demo.origin==null&&n%4===0)demo.origin=index
     if(demo.origin!=null&&index-demo.origin<64)phrase(index-demo.origin,t,span)
    }
    demo.unsubscribe=B.onStep(playStep)
    demo.onStop=B.onStop(stopStudy)
    const edge=B.queued()
    if(edge)playStep(edge.index%16,edge.at,edge.index,edge.span)
   }else{
    const span=15/study.tempo
    for(let i=0;i<64;i++)phrase(i,demo.start+i*span,span)
   }
  }
  function studyTick(){
   if(!demo)return
   if(!demo.unsubscribe&&s.room==='music'&&B.running()){stopStudy();return}
   const t=demo.unsubscribe?B.position()-(demo.origin??Infinity):(now()-demo.start)*study.tempo/15
   if(t>=64){stopStudy();return}
   const a=demo.notes.find(n=>n.beat<=t&&n.end>t)
   demo.i=a?.i??-1
   demo.f=a?pressure(a,(t-a.beat)/(a.end-a.beat)):0
  }
  function enable(){if(!synth)synth=instrument(kind)}
  function strike(note){
   enable();stopStudy()
   const legato=!!lead
   lead=note
   synth?.express(lead.f,lead.bend)
   synth?.note(midi(note.i),.8,legato)
   record(legato?2:1)
   if(!live){api.react('note');live=true}
  }
  function on(id,i,y){
   const note={i,start:y,f:.67,bend:0}
   pressed.set(id,note);strike(note)
  }
  function off(id){
   if(!pressed.has(id))return
   const current=pressed.get(id)===lead
   pressed.delete(id)
   if(!current)return
   if(pressed.size)strike(Array.from(pressed.values()).at(-1))
   else releaseAll()
  }
  function finger(x,y){
   if(!pipes&&y>=270)return clamp(Math.round((x-159)/54),0,7)
   let best=0
   for(let i=1;i<8;i++)if(Math.abs(art.keys[i].x-x)<Math.abs(art.keys[best].x-x))best=i
   return best
  }
  function down(x,y,e){
   const i=finger(x,y)
   if(Math.abs(x-art.keys[i].x)>(pipes?42:47))return
   if(!pipes&&y<art.keys[i].y-55)return
   on(e.pointerId,i,y)
  }
  function move(x,y,e){
   const n=pressed.get(e.pointerId)
   if(!n)return
   const i=finger(x,n.start)
   n.f=clamp(.67+(n.start-y)/185,.07,1)
   if(n.i!==i){n.i=i;strike(n)}
   else if(n===lead){synth?.express(n.f,n.bend);record(0)}
  }
  function change(f){
   releaseAll();stopStudy()
   f();save()
  }
  function cycle(){change(()=>mode=(mode+1)%scales.length)}
  function octave(){change(()=>high=!high)}
  function toggleBeat(){
   if(!jam||!s.discover.instruments?.beat)return
   stopStudy()
   if(B.playing())B.stop()
   else B.start(s)
  }
  function arm(){
   if(!jam)return
   const {armed,recording}=CedarLoops.status(kind)
   if(armed||recording){drop();return}
   releaseAll();stopStudy()
   CedarLoops.arm(kind)
  }
  function loop(){
   if(!jam)return
   const {armed,recording,saved}=CedarLoops.status(kind)
   if(armed||recording||!saved)return
   stopStudy();CedarLoops.toggle(kind)
  }
  function key(e){
   const k=e.key.toUpperCase()
   if(k==='ESCAPE')return false
   const index=letters.indexOf(k)
   if(index>=0&&k.length===1){
    if(!e.repeat)on(k,index,0)
   }else if(['ARROWUP','ARROWDOWN','ARROWLEFT','ARROWRIGHT'].includes(k)){
    if(lead){
     if(k==='ARROWLEFT'||k==='ARROWRIGHT')lead.bend=k==='ARROWLEFT'?-1:1
     else lead.f=clamp(lead.f+(k==='ARROWUP'?.1:-.1),.07,1)
     synth?.express(lead.f,lead.bend);record(0)
    }
   }else{
    const action={Z:octave,X:cycle,' ':jam&&s.discover.instruments?.beat?toggleBeat:listen,L:listen,R:jam?arm:null,P:jam?loop:null}[k]
    if(!action)return false
    if(!e.repeat)action()
   }
   return true
  }
  function keyup(e){
   const k=e.key.toUpperCase()
   off(k)
   if(lead&&(k==='ARROWLEFT'||k==='ARROWRIGHT')){
    lead.bend=0
    synth?.express(lead.f,0)
    record(0)
   }
  }
  function cancel(){
   drop();releaseAll();stopStudy()
  }
  function draw(g){
   studyTick()
   const loopPitch=jam&&!lead&&!demo?CedarLoops.notes(kind)[0]:null
   const index=lead?.i??demo?.i??(loopPitch?art.keys.findIndex((_,i)=>midi(i)===loopPitch):-1)
   const pressure=lead?.f??demo?.f??(index>=0?.53:0)
   if(index===ambientKey&&pressure===lastPressure)return
   ambientKey=index;lastPressure=pressure
   g.clearRect(0,0,g.canvas.width,g.canvas.height)
   if(support)g.drawImage(support,0,0)
   art.draw(g,index,pressure)
   if(support&&!pipes&&art.keys[index]){
    // The pressed pearl exposes the dark felt beneath the brass lip.
    const {x,y}=art.keys[index],{line,dot}=SceneRaster.pens(g)
    for(let i=-10;i<=10;i++){
     const offset=Math.round(Math.sqrt(art.pearlRadius**2-i*i))
     dot(x+i,y-offset-1,'#4b2526')
     dot(x+i,y-offset,'#612933')
     dot(x+i,y-offset+1,'#9b5736')
     dot(x+i,y+offset+2,'#ffde7b')
    }
    const c=pressure>.55?'#fffde1':'#f7e0b1'
    line(x-9,y+9,x-5,y+12,c)
    dot(x+1,y+12,c,5)
   }
  }
  return {down,up:(x,y,e)=>off(e.pointerId),move,key,keyup,cancel,draw,
   listen,cycle,octave,toggleBeat,arm,loop,jam,study,
   get state(){
    const take=jam?CedarLoops.status(kind):{}
    return {active:ambientKey,notes:art.keys.map((_,i)=>pitch[midi(i)%12]),scale:scales[mode][0],high,study:!!demo,
     ...take,playing:B.playing(),loop:take.saved?kind:null}
   },
   destroy(){unsubscribe?.();cancel();synth?.destroy()}
  }
 }
 return {open,voice}
})()
