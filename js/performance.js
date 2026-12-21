window.CedarPerformance=(()=>{
 'use strict'
 const B=CedarBeat,clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
 const now=()=>Sound.ctx?.currentTime||0
 const instrument=k=>Sound.ctx&&Sound.musicBus?CedarBreath.create(Sound.ctx,Sound.musicBus,k):null
 const scales=[
  ['D minor pent.',0,3,5,7,10,12,15,17],
  ['D blues',0,3,5,6,7,10,12,15],
  ['D minor',0,2,3,5,7,8,10,12],
  ['D major',0,2,4,5,7,9,11,12],
  ['G major',5,7,9,10,12,14,16,17],
  // The open guitar voicings all have room for these five notes.
  // Append the scale so the numbers on older wind parts stay valid.
  ['D major pent.',0,2,4,7,9,12,14,16]
 ]
 const letters='ASDFGHJK',pitch=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
 // Original four-bar study. Each row starts on a fresh breath.
 // [key, length in sixteenths, pressure, bend into pitch]
 const study={name:'Last ferry',tempo:92,lines:[
   [[-1,2],[1,1,.61],[2,1,.52],[3,1,.54],[4,5,.87,-.64],[2,2,.59],[1,3,.66,-.17]],
   [[0,5,.65,-.3],[-1,2],[1,1,.52],[2,3,.68],[3,1,.56],[4,2,.71],[5,2,.76]],
   [[6,5,.79,-.5],[5,1,.58],[4,2,.62],[-1,2],[2,1,.53],[4,1,.57],[5,3,.71]],
   [[4,3,.74],[3,1,.61],[2,2,.63],[1,2,.52],[0,7,.78,-.29]]
  ]}
 // A recorded phrase has its own reed so a duet can keep sounding
 // when a new player takes over the keys.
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
 function caseArt(){
  const c=document.createElement('canvas')
  c.width=720;c.height=330
  const g=c.getContext('2d')
  // Use the actual bell, bow, pads and rods for the cast shadow.
  const shadow=document.createElement('canvas')
  shadow.width=c.width;shadow.height=c.height
  const shade=shadow.getContext('2d')
  CedarSax.draw(shade)
  shade.globalCompositeOperation='source-in'
  shade.fillStyle='#100918ac';shade.fillRect(0,0,c.width,c.height)
  lining(g)
  g.drawImage(shadow,6,10)
  return c
 }
 function tenor(s,api,closeup){
  const kind='sax',art=CedarSax
  const support=closeup&&RoomArt.refined(s)?caseArt():null
  const prefs=s.discover.windSettings??={}
  const selected=prefs.sax?.mode
  let mode=Number.isInteger(selected)&&scales[selected]?selected:5
  let high=!!prefs.sax?.high
  const jam=(s.room==='music'||window.RoomMusic?.portable?.(s,kind))&&!Spools.recording
  const pressed=new Map()
  let synth=instrument(kind),lead=null,demo=null,ambientKey=-1
  let live=false,lastPressure=-1
  const bends=new Map()
  const bend=()=>bends.size?[...bends.values()].at(-1):lead?.bend||0
  function midi(i){
   return 50+12*Number(high)+scales[mode][i+1]
  }
  function save(){prefs[kind]={mode,high};api.save()}
  const unsubscribe=jam?CedarLoops.onFinish(kind,()=>{
   pressed.clear();bends.clear()
   if(lead){lead=null;synth?.off()}
  }):null
  function record(attack){
   if(!jam)return
   const data=lead?[midi(lead.i),+lead.f.toFixed(2),+bend().toFixed(2),attack]:[0]
   CedarLoops.input(kind,data)
  }
  function drop(){if(jam)CedarLoops.cancel(kind)}
  function releaseAll(){
   pressed.clear();bends.clear()
   if(lead){
    lead=null
    record(0)
    synth?.off()
   }
  }
  function stopStudy(){
   if(!demo)return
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
   // Demonstrate the current fingering in the player's own tuning.
   // Taking over on a lit pearl should always repeat the note just heard.
   demo={player,start:now()+.01,notes:[],i:-1}
   study.lines.forEach((line,j)=>{
    let beat=j*16
    for(const [i,n,f,bend=0] of line){
     if(i>=0)demo.notes.push({i,beat,end:beat+n-(n===1?.08:.28),f,bend})
     beat+=n
    }
   })
   if(jam&&B.running()){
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
   if(!demo.unsubscribe&&jam&&B.running()){stopStudy();return}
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
   synth?.express(lead.f,bend())
   synth?.note(midi(note.i),.8,legato)
   record(legato?2:1)
   if(!live){api.react('note');live=true}
  }
  function press(id,i,y=0){
   if(pressed.has(id)||!Number.isInteger(i)||i<0||i>=8)return
   const note={i,start:y,pearl:i,f:.67,bend:0}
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
  function express(){
   synth?.express(lead.f,bend())
   record(0)
  }
  // The same hand movement on the case or in the room. Dy is measured
  // in key widths, upwards from first contact. The middle has a little
  // slack for a sideways slur. Drop the jaw past piano for a fall.
  function slide(id,i,dy){
   const n=pressed.get(id)
   if(!n||!Number.isFinite(dy)||!Number.isInteger(i)||i<0||i>=8)return
   const air=clamp((Math.abs(dy)-.12)/.9,0,1)
   const f=+(.67+(dy>0?.33:-.39)*air).toFixed(2)
   const fall=clamp(-dy-1,0,1)
   const pitch=+(-2*fall*fall).toFixed(2)
   if(n.i===i&&n.f===f&&n.bend===pitch)return
   n.f=f;n.bend=pitch
   if(n.i!==i){
    n.i=i
    if(n===lead)strike(n)
   }else if(n===lead)express()
  }
  function finger(x,start,last){
   const center=i=>start>=270?159+54*i:art.keys[i].x
   let nearest=0
   for(let i=1;i<8;i++)if(Math.abs(center(i)-x)<Math.abs(center(nearest)-x))nearest=i
   // Keep a resting finger stable on a boundary between two pearls.
   if(last!=null&&Math.abs(center(last)-x)<Math.abs(center(nearest)-x)+9)return last
   return nearest
  }
  function down(x,y,e){
   const i=finger(x,y)
   if(Math.abs(x-art.keys[i].x)>47||y<art.keys[i].y-55)return
   press(e.pointerId,i,y)
  }
  function move(x,y,e){
   const n=pressed.get(e.pointerId)
   if(!n)return
   const i=finger(x,n.start,n.i)
   // Both a straight run across the desk and following the slanted
   // row of pearls are neutral. Only deliberate vertical travel bends.
   const tilt=n.start>=270?0:art.keys[i].y-art.keys[n.pearl].y
   const edge=n.start+clamp(y-n.start,Math.min(tilt,0),Math.max(tilt,0))
   slide(e.pointerId,i,(edge-y)/54)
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
   if(k==='ESCAPE'||e.altKey||e.ctrlKey||e.metaKey)return false
   const index=letters.indexOf(k)
   if(index>=0&&k.length===1){
    if(!e.repeat)press(k,index)
   }else if(['ARROWUP','ARROWDOWN','ARROWLEFT','ARROWRIGHT'].includes(k)){
    if(lead){
     if(k==='ARROWLEFT'||k==='ARROWRIGHT'){
      if(e.repeat)return true
      bends.set(k,k==='ARROWLEFT'?-1:1)
     }else lead.f=clamp(lead.f+(k==='ARROWUP'?.1:-.1),.07,1)
     express()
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
   if(bends.delete(k)&&lead)express()
  }
  function cancel(){
   if(window.RoomMusic?.switching!==kind)drop()
   releaseAll();stopStudy()
  }
  function performanceState(){
   studyTick()
   const loopPitch=jam&&!lead&&!demo?CedarLoops.notes(kind)[0]:null
   const active=lead?.i??demo?.i??(loopPitch?art.keys.findIndex((_,i)=>midi(i)===loopPitch):-1)
   return {active,pressure:lead?.f??demo?.f??(active>=0?.53:0),bend:bend()}
  }
  function draw(g){
   const {active:index,pressure}=performanceState()
   if(index===ambientKey&&pressure===lastPressure)return
   ambientKey=index;lastPressure=pressure
   g.clearRect(0,0,g.canvas.width,g.canvas.height)
   if(support)g.drawImage(support,0,0)
   art.draw(g,index,pressure)
   if(support&&art.keys[index]){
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
  return {press,slide,release:off,down,up:(x,y,e)=>off(e.pointerId),move,key,keyup,cancel,draw,
   listen,cycle,octave,toggleBeat,arm,loop,jam,study,
   get state(){
    const take=jam?CedarLoops.status(kind):{}
    return {...performanceState(),notes:art.keys.map((_,i)=>pitch[midi(i)%12]),scale:scales[mode][0],high,study:!!demo,
     ...take,playing:B.playing(),loop:take.saved?kind:null}
   },
   destroy(){unsubscribe?.();cancel();synth?.destroy()}
  }
 }
 return {open:(s,api)=>tenor(s,api,true),room:(s,api)=>tenor(s,api,false),voice}
})()
