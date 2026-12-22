/* Somebody else has 94.7 on. A song that goes out from the summit reaches
   one of three neighbors. They listen for a while, then play along. The
   next day they send the tune back by themselves.

   Nothing here is prerecorded. The part comes from the notes on the
   player's own star chart, or from listening to the finished record. */
window.Neighbors=(()=>{
 'use strict'
 const {round,floor,max,min,abs,sin,cos,exp,PI}=Math
 // The tempo and the presence of a tune decide who picks up. Their
 // lamps are placed in the summit view and again in the deck's view.
 const people={
  fiddle:{name:'fiddle',place:'far shore',low:57,x:534,y:324,water:334,deck:[777,131],grove:[662,128],ink:'#ff9a35'},
  harmonica:{name:'harmonica',place:'east bank',low:62,x:720,y:340,water:351,deck:[811,130],grove:[701,137],ink:'#ff7f3c'},
  bell:{name:'bell',place:'west hill',low:69,x:196,y:310,deck:[743,133],grove:[430,119],ink:'#ffb84a'}
 }
 const BLOCK=16,LISTEN=6,LEAD=.35
 const hz=m=>440*2**((m-69)/12)
 const label=who=>people[who]&&'A '+people[who].name+' on the '+people[who].place

 // Which note is ringing in each eighth. Compare a semitone and its first
 // overtones with everything around it. Rain and footsteps have no winner.
 const FIRST=55,LAST=88
 function listen(pcm,rate,bpm){
  const hop=30/bpm*rate,count=min(1200,floor(pcm.length/hop+.02))
  const skip=max(1,floor(rate/11025)),sr=rate/skip
  const size=min(2048,floor(hop/skip)),bins=[]
  for(let m=FIRST;m<=LAST+19;m++)bins.push(2*cos(2*PI*hz(m)/sr))
  const frame=new Float32Array(size),power=new Float32Array(bins.length)
  const steps=[]
  for(let i=0;i<count;i++){
   const start=round(i*hop)
   let loud=0
   for(let j=0;j<size;j++){
    // Average each group of samples. Hiss above the keyboard would
    // otherwise fold down into the notes.
    let a=0
    for(let k=0;k<skip;k++)a+=pcm[start+j*skip+k]||0
    a/=skip;loud+=a*a
    frame[j]=a*(.5-.5*cos(2*PI*j/(size-1)))
   }
   loud=Math.sqrt(loud/size)
   if(loud<.002){steps.push(null);continue}
   for(let b=0;b<bins.length;b++){
    let p=0,q=0
    const k=bins[b]
    for(let j=0;j<size;j++){const r=frame[j]+k*p-q;q=p;p=r}
    power[b]=Math.sqrt(max(0,p*p+q*q-k*p*q))/size
   }
   let best=0,note=0,total=0
   for(let m=0;m<=LAST-FIRST;m++){
    const v=power[m]+.45*power[m+12]+.25*power[m+19]
    total+=v
    if(v>best){best=v;note=m+FIRST}
   }
   steps.push({note,sure:best/(total/(LAST-FIRST+1)),loud,peak:4*power[note-FIRST]/loud})
  }
  const typical=steps.filter(Boolean).map(q=>q.loud).sort((a,b)=>a-b)
  const floorLevel=(typical[typical.length>>1]||0)*.16
  return steps.map(q=>q&&q.sure>4.4&&q.peak>.5&&q.loud>floorLevel?q.note:0)
 }
 // Seven notes that hold most of the tune. The stray ones are drums,
 // bleed and the ends of old notes, so leave a rest there instead.
 function key(steps){
  const weight=Array(12).fill(0)
  for(const n of steps)if(n)weight[n%12]++
  let root=2,best=-1
  for(let r=0;r<12;r++){
   const v=[0,2,4,5,7,9,11].reduce((a,n)=>a+weight[(r+n)%12]*(n===5||n===11?.94:1),0)+
    .2*weight[r]+.1*weight[(r+7)%12]
   if(v>best){best=v;root=r}
  }
  return root
 }
 // One tune for someone with one instrument. Fold it into their range,
 // turn repeats into held notes and avoid leaps across the fingerboard.
 function arrange(steps,low){
  const root=key(steps),scale=new Set([0,2,4,5,7,9,11].map(n=>(n+root)%12))
  const notes=[]
  let last=low+8
  steps.forEach((n,i)=>{
   if(!n||!scale.has(n%12))return
   let note=low+((n-low)%12+12)%12
   if(abs(note+12-last)<abs(note-last)&&note+12<=low+19)note+=12
   const held=notes[notes.length-1]
   if(held&&held.note===note&&held.step+held.length===i&&held.length<4&&i%8){held.length++;return}
   notes.push({step:i,note,length:1});last=note
  })
  return {root,notes}
 }
 const TOLL=[[0,0],[3,7],[6,4],[16,0],[19,4],[22,7],[24,12]]
 function meet({steps,bpm,duration,level=1}){
  const heard=steps.filter(Boolean)
  // A few chance pitches in a recording of the woods aren't a tune.
  const tune=heard.length>=4&&heard.length>steps.length*.14&&new Set(heard.map(n=>n%12)).size>1
  const who=!tune?'bell':bpm>=90?'harmonica':'fiddle'
  const {low}=people[who]
  const part=tune?arrange(steps,low):{root:2,notes:TOLL.map(([step,n])=>({step,note:74+n-(n>11?12:0),length:2}))}
  const count=tune?steps.length:32
  // A record rarely ends on an exact eighth. Repeat with its own length,
  // or the part would creep away from the song.
  return {who,tune,bpm,count,level,duration:duration||count*30/bpm,...part}
 }
 // They leave room for the song. Two bars listening, then two bars in.
 // A short side has to go round again before they have a place to enter.
 function along(plan){
  const beat=30/plan.bpm,loops=max(1,Math.ceil(2*BLOCK/plan.count)),notes=[]
  // A field tape has no bars. The bell keeps its own time over the top.
  const turn=plan.tune?plan.duration:plan.count*beat
  for(let i=0;i<loops;i++)for(const {step,note,length} of plan.notes){
   const at=step+i*plan.count,block=floor(at/BLOCK)
   if(block%2)notes.push({note,block,time:i*turn+step*beat,hold:min(length,BLOCK-at%BLOCK)*beat})
  }
  return {seconds:loops*turn,notes}
 }
 // Next day, the most tuneful four bars twice through at an easier pace.
 // The second time ends on the home note.
 function alone(plan){
  const span=min(32,max(BLOCK,plan.count))
  let at=0,best=-1
  for(let i=0;i+span<=max(span,plan.count);i+=8){
   const phrase=plan.notes.filter(n=>n.step>=i&&n.step<i+span)
   const score=new Set(phrase.map(n=>n.note)).size*2+min(phrase.length,span*.6)
   if(score>best+.01){best=score;at=i}
  }
  const phrase=plan.notes.filter(n=>n.step>=at&&n.step<at+span).map(n=>({...n,step:n.step-at}))
  const repeats=Math.ceil(64/span),notes=[]
  for(let i=0;i<repeats;i++)for(const n of phrase){
   if(i===repeats-1&&n.step>=span-3)continue
   notes.push({...n,step:n.step+i*span})
  }
  const {low}=people[plan.who],end=repeats*span
  notes.push({step:end-2,note:low+((plan.root-low)%12+12)%12,length:8})
  const beat=30/(plan.bpm*.92),drones=[]
  // An open string, or a long low breath, on every bar underneath.
  if(plan.who!=='bell')for(let step=0;step<end;step+=8)
   drones.push({note:48+plan.root+(plan.root<7?12:0),time:step*beat,hold:7.4*beat,low:true})
  return {seconds:(end+8)*beat,notes:[...drones,...notes.map(n=>({note:n.note,time:n.step*beat,hold:n.length*beat}))]}
 }

 // Small physical instruments, built from oscillators as each note is due.
 // The narrow band and soft edges put them at the far end of a radio.
 function voice(c,out,who,note,at,length,level=1){
  const f=hz(note),env=c.createGain(),nodes=[env],ends=[]
  env.gain.value=0
  const osc=(type,ratio,amp,detune=0)=>{
   const o=c.createOscillator(),a=c.createGain()
   o.type=type;o.frequency.value=f*ratio;o.detune.value=detune;a.gain.value=amp
   o.connect(a);nodes.push(o,a);ends.push(o)
   return [o,a]
  }
  let stop
  if(who==='bell'){
   for(const [ratio,amp,decay] of [[1,.5,1.5],[2.01,.27,.85],[2.76,.16,.42],[5.4,.06,.16]]){
    const [,a]=osc('sine',ratio,0)
    a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(amp*level,at+.004)
    a.gain.exponentialRampToValueAtTime(.0001,at+decay*2.4)
    a.connect(env)
   }
   env.gain.setValueAtTime(.2,at);stop=at+3.7
  }else{
   const fiddle=who==='fiddle',tone=c.createBiquadFilter()
   tone.type=fiddle?'lowpass':'bandpass'
   tone.frequency.value=fiddle?min(3300,f*5):min(2100,f*2.6);tone.Q.value=fiddle?.3:.55
   nodes.push(tone);tone.connect(env)
   const reeds=fiddle?[osc('sawtooth',1,.36),osc('triangle',1,.34,3)]:
    [osc('square',1,.32,-5),osc('sawtooth',1,.36,6),osc('triangle',2,.12)]
   for(const [,a] of reeds)a.connect(tone)
   // The left hand rocks once the bow has settled. A harmonica player
   // opens and closes a hand around the reeds instead.
   const lfo=c.createOscillator(),depth=c.createGain()
   lfo.frequency.value=fiddle?5.3:4.6;depth.gain.setValueAtTime(0,at)
   depth.gain.linearRampToValueAtTime(fiddle?15:.05*level,at+.38)
   lfo.connect(depth)
   if(fiddle)for(const [o] of reeds)depth.connect(o.detune)
   else depth.connect(env.gain)
   nodes.push(lfo,depth);ends.push(lfo)
   const peak=(fiddle?.25:.27)*level,rise=fiddle?.075:.035,hold=at+max(rise+.02,length*.93)
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(peak,at+rise)
   env.gain.setTargetAtTime(peak*.8,at+rise,.2)
   env.gain.setTargetAtTime(0,hold,fiddle?.075:.045)
   stop=hold+.5
  }
  env.connect(out)
  for(const o of ends){o.start(at);o.stop(stop)}
  ends[0].onended=()=>nodes.forEach(n=>n.disconnect())
 }
 // One listener per live source. The summit owns the transport and gives
 // us a position in seconds on each frame. Notes go to Web Audio slightly
 // ahead, so a busy frame can't drag the beat.
 function join(c,out,plan,solo){
  const {seconds,notes}=solo?alone(plan):along(plan),gate=c.createGain()
  gate.gain.value=plan.level;gate.connect(out)
  let sent=-Infinity,open=0
  function tick(now,audible){
   // Coming back into earshot mid-phrase picks up at the next note.
   if(!audible){sent=now+.03;return}
   const from=max(sent,now-.02),to=now+LEAD
   if(to<=from)return
   for(let turn=max(0,floor(from/seconds));turn*seconds<to&&!(solo&&turn);turn++)notes.forEach((n,i)=>{
    // Nobody at a kitchen table lands exactly on the grid.
    const at=turn*seconds+n.time+(n.low?0:.007+.007*sin(i*7.31))
    if(at<from||at>=to||at<open)return
    voice(c,gate,plan.who,n.note,c.currentTime+max(0,at-now),n.hold,n.low?.27:.86+.14*cos(i*2.9))
   })
   sent=to
  }
  // The lamp follows the instrument, including its rests.
  function pulse(now){
   if(now<open)return 0
   const u=solo?now:now%seconds
   let level=0
   for(const n of notes){
    const age=u-n.time
    if(n.low||age<0)continue
    level=max(level,age<n.hold?1-.45*age/n.hold:.55*exp(-6*(age-n.hold)))
   }
   return level
  }
  return {plan,solo:!!solo,seconds,tick,pulse,
   near(close){gate.gain.setTargetAtTime(plan.level*(close?1.5:1),c.currentTime,.3)},
   // Wait for the start of their next turn. Returns the first note's time.
   enter(now){
    const starts=notes.filter((n,i)=>!i||n.block!==notes[i-1].block)
    for(let turn=max(0,floor(now/seconds)),end=turn+3;turn<end;turn++)for(const n of starts){
     const at=turn*seconds+n.time
     if(at>now+.1)return open=at-.02
    }
    return open=now
   },
   stop(){
    gate.gain.setTargetAtTime(0,c.currentTime,.03)
    setTimeout(()=>gate.disconnect(),400)
   }}
 }

 // A small wooden window among the trees, with its light on the water.
 // By day someone turns a mirror toward the peak while they play.
 let playing={who:null,level:0}
 const callers=s=>new Set(Object.values(s.discover?.answers||{}).map(a=>a.who))
 const known=s=>[...callers(s)].filter(id=>people[id])
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 // Three quarters of a unit is one pixel of the painted views.
 const P=.75
 function glow(g,x,y,r,ink,a){
  if(a<=0)return
  const q=g.createRadialGradient(x,y,0,x,y,r)
  q.addColorStop(0,ink);q.addColorStop(.22,ink+'8c');q.addColorStop(.55,ink+'2b');q.addColorStop(1,ink+'00')
  const before=g.globalAlpha
  g.globalAlpha=before*min(1,a);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=before
 }
 function cabin(g,x,y,night){
  // The gable and chimney sit in front of the firs, end-on to the water.
  const wall=night?'#1b1524':'#6d6a5c',roof=night?'#0d1024':'#2f5561',edge=night?'#35365a':'#a3b3a0'
  rect(g,x-6*P,y-3*P,12*P,7*P,wall)
  rect(g,x+3*P,y-9*P,2*P,5*P,roof)
  for(let i=0;i<5;i++)rect(g,x-(8-i*1.5)*P,y-(3+i)*P,(16-i*3)*P,P,roof)
  rect(g,x-8*P,y-3*P,16*P,P,edge)
  rect(g,x-7*P,y+4*P,14*P,P,roof)
 }
 function lamp(g,x,y,ink,night,level,rain,small,water){
  const dim=1-.45*rain
  g.save()
  // Keep the timber on whole pixels. Only its light is soft.
  x=round(x/P)*P;y=round(y/P)*P
  if(!small)cabin(g,x,y,night)
  if(night){
   glow(g,x,y,small?8:11,ink,(.5+.4*level)*dim)
   glow(g,x,y,small?18:31,ink,level*dim)
   const pane=level>.35?'#fff0b4':'#ffc268'
   if(small)rect(g,x-P,y-P,3*P,2*P,pane)
   else for(const i of [-4,1])rect(g,x+i*P,y-P,3*P,3*P,pane)
   if(water)for(let i=0;i<9;i++){
    g.globalAlpha=(.3+.7*level)*(1-i/10)*dim
    rect(g,x+round(sin(i*2.4)*2-2)*P,water+i*3*P,(4+i%3)*P,P,i<3?'#ffc979':ink)
   }
  }else if(level>.03){
   glow(g,x,y,small?8:14,'#fff3b8',level*dim)
   g.globalAlpha=level
   rect(g,x-P,y-P,3*P,2*P,'#ffffff');rect(g,x-4*P,y,9*P,P*.7,'#fffbe0');rect(g,x,y-4*P,P,9*P,'#fffbe0')
  }
  g.restore()
 }
 function lamps(g,s,night,view){
  const known=callers(s)
  if(!known.size)return
  for(const [id,q] of Object.entries(people)){
   if(!known.has(id))continue
   const raw=playing.who===id?playing.level:0,level=s.calm?raw&&.6:raw
   if(q[view])lamp(g,...q[view],q.ink,night,level,s.rain||0,true,0)
   else lamp(g,q.x,q.y,q.ink,night,level,s.rain||0,false,q.water)
  }
 }
 return {people,label,listen,meet,along,alone,join,lamps,known,LISTEN,
  playing(who,level){playing={who,level}}}
})()
