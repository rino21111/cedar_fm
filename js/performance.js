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
 function open(kind,s,api){
  const pipes=kind==='flute',art=pipes?CedarPipes:CedarSax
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
   art.draw(g,index,pressure)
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
