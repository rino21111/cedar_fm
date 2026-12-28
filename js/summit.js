/* Station 04 · Turn a star chart into a song. Each group of stars
   carries one phrase. The transmitter fills out the rest of the band. */
(() => {
 'use strict'
 const {sin,cos,PI,abs,floor,round,max,min,exp,hypot}=Math,TAU=PI*2
 const night=m=>m>=1110||m<325
 // The first three songs still open Northlight. Previously saved takes
 // and the home patch book refer to all the songs by their permanent IDs.
 const charts=[
  {id:'cass',name:'Cassiopeia',title:'The Queen',bpm:84,notes:[73,66,69,64,73]},
  {id:'dipper',name:'Big Dipper',title:'Pointer Stars',bpm:96,notes:[62,66,69,73,76,71,69]},
  {id:'lyra',name:'Lyra',title:'Blue Harp',bpm:76,notes:[81,76,74,66,69]},
  {id:'northlight',name:'Northlight',title:'Northlight',bpm:72,notes:[74,71,67,69]},
  {id:'orion',name:'Orion',title:'Winter Belt',bpm:88,notes:[62,69,73,74,76,69,66]},
  {id:'cygnus',name:'Cygnus',title:'Swan Flight',bpm:78,notes:[78,76,74,69,71,73]},
  {id:'crown',name:'Corona Borealis',title:'Northern Crown',bpm:94,notes:[76,74,71,66,69,73,78]},
  {id:'dolphin',name:'Delphinus',title:'Little Dolphin',bpm:108,notes:[66,71,78,76,74]}
 ]
 const get=id=>charts.find(q=>q.id===id)
 const special=s=>s.look?.lights||s.discover.northlight||s.discover.skyNotes?.northlight||charts.slice(0,3).every(c=>charted(s,c))
 const charted=(s,c)=>!!s.discover.skyNotes?.[c.id]
 const visible=(s,c)=>c.id!=='northlight'||special(s)
 const title=id=>get(id)?.title||Pressing.find(id)?.title||'Relay'
 const lit=s=>Aurora.active(s,true)
 function random(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 }
 function halo(g,x,y,r,c,k=1){
  if(k<=0)return
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=grad;g.globalAlpha*=k;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha/=k||1
 }
 function path(g,n,c,w=1){
  g.beginPath()
  n.forEach(([x,y])=>g.lineTo(x,y))
  g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function dot(g,x,y,w,c){
  g.fillStyle=c;g.fillRect(round(x-w/2),round(y-w/2),w,w)
 }
 function star(g,x,y,size,ink){
  const w=max(1,round(size))
  g.fillStyle=ink;g.fillRect(x-w,y,2*w+1,1);g.fillRect(x,y-w,1,w*2+1)
  if(w>2)g.fillRect(x-1,y-1,3,3)
 }
 // Pre-render a seamless stereo loop once, at the desk. This keeps
 // the music in phase during room changes and running on mobile.
 const voices=new Map()
 const tempo=chart=>chart.bpm
 const swing=chart=>chart.id==='dipper'?.14:.06
 const beats=[0,2,3,5,8,10,12]
 const cueBeat=(chart,i)=>beats[i]+(beats[i]%2?swing(chart):0)
 function melody(chart){
  const steps=Array(16).fill(0)
  chart.notes.forEach((note,i)=>steps[beats[i]]=note)
  return steps
 }
 function score(c,chart,take){
  const sr=22050,ix=charts.indexOf(chart),bpm=tempo(chart)
  const n=round(30/bpm*sr),size=n*128,buffer=c.createBuffer(2,size,sr)
  const a=buffer.getChannelData(0),b=buffer.getChannelData(1)
  const rnd=random(551),f=n=>TAU*440*2**((n-69)/12)
  function tone(note,voice){
   const id=note+' '+voice
   if(voices.has(id))return voices.get(id)
   const out=new Float32Array(sr*[1.28,2.38,.76,.28,.13,.25][voice]),hz=f(note)
   for(let i=0;i<out.length;i++){
    const t=i/sr,u=hz*t
    let v
    if(voice===0)v=(sin(u+1.12*sin(2*u)*exp(-8*t))*.74+.26*sin(u*1.004))*exp(-3.6*t)
    if(voice===1)v=(sin(u)+sin(.996*u)+.33*sin(u*2.001))*.43*exp(-1.35*t)
    if(voice===2)v=(sin(u)+sin(u*2)*.41+sin(u*3)*.16)*exp(-3.49*t)
    if(voice===3)v=sin(t*TAU*53+9*(1-exp(-57*t)))*exp(-19*t)
    if(voice===4)v=(rnd()-.5)*sin(t*TAU*4700)*exp(-49*t)
    if(voice===5)v=((rnd()-.5)+.26*sin(1197*t))*exp(-20*t)
    out[i]=v*min(1,t/(voice===1?.058:.006),(out.length-i)/620)
   }
   voices.set(id,out);return out
  }
  function hit(step,note,voice,level,pan=0){
   const part=tone(note,voice)
   const begin=round(step*n)
   for(let i=0;i<part.length;i++){
    const j=(begin+i)%size,v=part[i]*level
    a[j]+=v*(1-pan);b[j]+=v*(1+pan)
   }
  }
  // D major, with inversions and a borrowed A sus4 turnaround.
  const chords=[[38,54,57,61,64],[35,54,57,59,62],[31,50,54,59,62],[33,52,55,59,62]]
  const notes=chart.notes,late=swing(chart)
  for(let bar=0;bar<16;bar++){
   const base=8*bar,ch=chords[bar%4]
   hit(base,ch[0],2,.155);hit(base+4,ch[0]+12,2,.086)
   if(bar%2)hit(base+6.5,ch[0]+7,2,.083)
   for(let k=1;k<5;k++){
    hit(base+.07*k,ch[k],1,.051,(k-2.5)*.25)
    if(bar%2===0)hit(base+3+late+.04*k,ch[k],0,.039,(k-2.5)*-.21)
   }
   if(ix!==3||bar>3){
    for(let j=0;j<8;j++){
     const beat=base+j+(j%2)*late
     if(!j||j===5)hit(beat,0,3,ix===2?.038:.078)
     if(j===2||j===6)hit(beat,0,5,.064,-.1)
     hit(beat,0,4,(j%2?.056:.029),.35)
    }
   }
   if(take){
    // Keep every rest and syncopation on the card. The lower answer
    // in the turnaround belongs to the accompaniment, not a changed
    // copy of the player's line.
    for(let j=0;j<8;j++){
     const note=take[bar%2*8+j]
     if(!note)continue
     const step=base+j+(j%2?late:0)
     hit(step,note,0,.123,-.12);hit(step+1.5,note,0,.031,.48)
     if(bar%8===7)hit(step+.04,note-12,1,.027,.17)
     if(ix===3)hit(step+.09,note+12,1,.018,.25)
    }
   }else if(!(bar%2)){
    const variation=floor(bar/2)%4
    notes.forEach((key,i)=>{
     const step=base+cueBeat(chart,i)+(variation===2&&i>2?1:0)
     const note=variation===1?notes[notes.length-1-i]:variation===3?key-12:key
     hit(step,note,0,.123,-.12);hit(step+1.5,note,0,.031,.48)
     if(ix===3)hit(step+.09,note+12,1,.018,.25)
    })
   }else if(notes.length<7){
    hit(base+3+late,ch[3]+12,0,.075,.19)
    hit(base+5+late,ch[bar%4?2:4]+12,0,.06,.39)
   }
  }
  return buffer
 }
 // The house tuner and expedition receiver share a program, down to
 // the player's last saved edit and the offset of the live broadcast.
 let program
 function onAir(c,s){
  if(live&&live.chart.id===s?.discover.broadcast&&live.take===s.discover.skyTakes?.[live.chart.id]){
   const buffer=live.source.buffer
   return {chart:live.chart,buffer,offset:position(c)%buffer.duration}
  }
  const side=s&&Pressing.find(s.discover.broadcast)
  if(side){
   const buffer=Pressing.buffer(side.id)
   if(buffer)return {chart:side,buffer,offset:max(0,(s.elapsed||0)-(s.discover.airTime||0))%buffer.duration}
   return
  }
  const chart=s&&get(s.discover.broadcast)
  if(!chart)return
  const take=s.discover.skyTakes?.[chart.id]
  if(!program||chart!==program.chart||take!==program.take){
   program={chart,take,buffer:score(c,chart,take)}
  }
  const offset=max(0,(s.elapsed||0)-(s.discover.airTime||0))%program.buffer.duration
  return {...program,offset}
 }
 function transcribe(s){
  return charts.filter(chart=>charted(s,chart)).map(chart=>{
   const take=s.discover.skyTakes?.[chart.id]
   const notes=[]
   ;(take||melody(chart)).forEach((midi,i)=>{
    if(midi)notes.push([2*i,midi,1.58,i%4?.67:.82])
   })
   return {id:chart.id,title:chart.title,tempo:tempo(chart),notes,hand:!!take}
  })
 }
 // The station runs on one clock. A receiver can be on while the home
 // stereo is playing a record, and switching rooms doesn't restart a side.
 const relay={id:'relay',title:'Relay',bpm:80}
 let live,cued=false,valleyClock=0
 const airLevel={summit:.79,music:.78,basement:.34,gameroom:.18,kitchen:.46,bed:.33,deck:.29,yard:.16}
 function position(c){
  return live.cue+Math.max(0,c.currentTime-live.start)
 }
 function clock(s){
  const c=Sound.ctx
  if(!c||!live||!live.volume||s.discover.broadcast!==live.chart.id)return null
  const bpm=live.chart.bpm||tempo(live.chart)||80
  return {id:'fm:'+live.chart.id,bpm,beats:position(c)*bpm/60}
 }
 function stopStation(c){
  if(!live)return
  const {source,gain,filter,monitor,song,guest}=live
  guest?.stop();Neighbors.playing(null,0)
  gain.gain.cancelScheduledValues(c.currentTime)
  gain.gain.setTargetAtTime(0,c.currentTime,.025)
  source.stop(c.currentTime+.16)
  source.onended=()=>{source.disconnect();filter.disconnect();monitor.disconnect();song.disconnect();gain.disconnect()}
  live=null
 }
 function remote(s){
  const d=s.discover
  if(s.room==='carriage')return d.nightRadio==='fm'
  if(s.room==='boathouse')return !!d.boatFM
  if(s.room==='refuge')return !!d.refugeFM
  return false
 }
 function broadcast(s,v,api){
  if(v)valleyClock=v.t
  const c=window.Sound?.ctx,bus=window.Sound?.musicBus
  if(!c||!bus)return
  const d=s.discover,portable=remote(s)
  const selection=get(d.broadcast)||Pressing.find(d.broadcast)
  const station=selection||(portable||s.room==='summit'&&s.source==='fm'?relay:null)
  const take=station?d.skyTakes?.[station.id]:null
  if(live&&(station!==live.chart||take!==live.take))stopStation(c)
  if(!station)return
  if(!live){
   const sound=selection?onAir(c,s):{buffer:Sound.relayBuffer(),offset:Sound.relayOffset()}
   if(!sound?.buffer)return
   const {buffer,offset}=sound
   const source=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter()
   // The song can step back while someone else has the frequency.
   const monitor=c.createAnalyser(),song=c.createGain()
   monitor.fftSize=512
   gain.gain.value=0
   filter.type='lowpass';filter.frequency.value=portable?3600:19600;filter.Q.value=-.45
   source.buffer=buffer;source.loop=true
   song.gain.value=1
   source.connect(monitor);monitor.connect(song);song.connect(filter);filter.connect(gain);gain.connect(bus)
   const start=c.currentTime
   source.start(start,offset)
   live={source,gain,filter,monitor,song,heard:0,seen:start,chart:station,take,volume:0,portable,start,cue:offset}
  }
  if(live.portable!==portable){
   live.portable=portable
   live.filter.frequency.setTargetAtTime(portable?3600:19600,c.currentTime,.052)
  }
  const home=s.room==='summit'||s.source==='fm'
  const volume=cued?.035:portable?(s.room==='carriage'?.44:.37):home?(airLevel[s.room]||0):0
  if(live.volume!==volume){
   live.gain.gain.setTargetAtTime(volume,c.currentTime,.10)
   live.volume=volume
  }
  if(selection&&!cued)company(c,s,api)
  else if(live.guest)dismiss()
 }
 // Leaning toward a lamp brings its owner a little nearer than the song.
 let leaning=false
 function lean(close){
  leaning=close
  if(!live?.guest||live.guest.solo)return
  live.song.gain.setTargetAtTime(close?.4:1,Sound.ctx.currentTime,.3)
  live.guest.near(close)
 }
 function dismiss(){
  live.guest.stop();live.guest=null
  live.song.gain.setTargetAtTime(1,Sound.ctx.currentTime,.2)
  Neighbors.playing(null,0)
 }
 // Someone hears the song, listens for a little, then joins in. The first
 // time waits until the player is by a radio to hear it. Later broadcasts
 // of the same song find them ready to play from the first turn.
 function company(c,s,api){
  const id=live.chart.id,d=s.discover
  let answer=d.answers?.[id]
  const audible=live.volume>0&&!s.muted&&s.music!==0&&s.volume!==0&&!s.alarm
  const now=c.currentTime,passed=max(0,now-live.seen)
  if(audible)live.heard+=min(.5,passed)
  // Walk out of earshot and they save the rest of it for you.
  else if(live.guest?.solo)live.soloAt+=passed
  live.seen=now
  const due=answer&&!answer.learned&&s.day>answer.day&&s.minute>=300
  if(due&&audible&&live.guest&&!live.guest.solo)dismiss()
  if(!live.guest){
   if(!audible||!answer&&live.heard<Neighbors.LISTEN)return
   const plan=partFor(live.chart,live.take,live.source.buffer)
   if(!plan)return
   // The next morning they send it back alone, once.
   live.guest=Neighbors.join(c,live.filter,plan,due)
   if(due){
    live.soloAt=now+1.6
    live.song.gain.setTargetAtTime(0,now,.3)
   }else{live.entry=live.guest.enter(position(c));if(leaning)lean(true)}
  }
  const guest=live.guest,at=guest.solo?now-live.soloAt:position(c)
  guest.tick(at,audible)
  Neighbors.playing(guest.plan.who,audible?guest.pulse(at):0)
  const say=text=>{if(!UI.modal.open)api?.toast?.(text,4200)}
  if(guest.solo){
   if(!live.told&&at>0&&audible){
    live.told=true
    say(Neighbors.label(answer.who)+(guest.plan.tune?' is playing “'+live.chart.title+'”':' is ringing for “'+live.chart.title+'”'))
   }
   if(at>guest.seconds){
    answer.learned=s.day
    Journal.remember(s,'learned-'+id,Neighbors.label(answer.who)+(guest.plan.tune?' learned “'+live.chart.title+'” and played it back to me over the radio.':' rang back over the radio this morning, for “'+live.chart.title+'”.'))
    dismiss();api?.save?.()
   }
   return
  }
  if(!answer&&audible&&at>=live.entry){
   answer=(d.answers??={})[id]={who:guest.plan.who,day:s.day,minute:floor(s.minute)}
   say(Neighbors.label(answer.who)+' '+doing(guest.plan))
   Journal.remember(s,'answer-'+id,Neighbors.label(answer.who)+' answered “'+live.chart.title+'”. Someone out there has 94.7 on.')
   api?.save?.()
  }
 }
 // Listening to a finished record takes a moment, so do it once.
 const parts=new Map()
 function partFor(chart,take,buffer){
  const known=parts.get(chart.id)
  if(known&&known.take===take&&known.buffer===buffer)return known.plan
  const bpm=chart.photo?chart.bpm||80:tempo(chart)
  let steps,level=1
  if(chart.photo){
   const a=buffer.getChannelData(0),b=buffer.getChannelData(buffer.numberOfChannels-1)
   const mix=new Float32Array(a.length)
   let power=0
   for(let i=0;i<a.length;i++){mix[i]=(a[i]+b[i])/2;power+=mix[i]**2}
   // Play up to a loud band and down to a quiet window.
   level=max(.7,min(2.4,Math.sqrt(power/a.length)/.05))
   steps=Neighbors.listen(mix,buffer.sampleRate,bpm)
  }else steps=take||melody(chart)
  const plan=Neighbors.meet({steps,bpm,level,duration:chart.photo?buffer.duration:buffer.duration*steps.length/128})
  parts.set(chart.id,{take,buffer,plan})
  return plan
 }
 const doing=plan=>plan.tune?'is playing along':'is ringing back'
 // What the transmitter, the liner and the receiver can say about it.
 function guest(s){
  const on=live?.guest,answer=s.discover.answers?.[s.discover.broadcast]
  if(!on||!answer||live.chart.id!==s.discover.broadcast||!live.volume)return null
  return {...answer,solo:on.solo,doing:doing(on.plan),label:Neighbors.label(answer.who),level:on.pulse(on.solo?Sound.ctx.currentTime-live.soloAt:position(Sound.ctx))}
 }
 function transmit(record,s,api){
  const c=Sound.ctx
  if(!c||!Pressing.buffer(record.id))return
  const d=s.discover,id=record.id
  stopStation(c)
  d.airTime=s.elapsed;d.broadcast=id;d.lastChart=null
  const aired=d.onAir={id,day:s.day,minute:floor(s.minute)}
  d.firstAir??=aired
  d.nightRadio??='fm'
  const log=d.airLog??={}
  log[id]??=d.firstAir.id===id?d.firstAir:aired
  s.source='fm'
  Pressing.pin(id)
  Tape.silence()
  api.fx('plug',.65)
  broadcast(s)
  Journal.remember(s,'air-'+id,'“'+record.title+'” went out over the valley on 94.7 FM.')
  api.save()
 }
 function replyLevel(s){
  if(!live||live.guest?.solo||live.chart!==Pressing.find(s.discover.broadcast))return 0
  if(s.calm)return .32
  const beat=position(Sound.ctx)*(live.chart.bpm||80)/60
  // Two answering beats, then let the light settle back in the room.
  const phrase=beat%8
  const light=phrase<1?phrase:phrase-1
  return .09+.87*exp(-2.35*light)
 }

 // The long view and its reflection share a silhouette after dark.
 // Daylight on these same slopes is a depth-dependent palette, from
 // blue snow in the pass through green fir and the warm roof below.
 // Keep it at the room's native raster. Clouds move independently.
 let daylight
 const clamp=n=>max(0,min(1,n))
 function sunlit(sky){
  if(daylight)return daylight
  const w=1280,h=720,c=make(w,h)
  c.drawImage(sky,0,0,w,h)
  let pixels
  try{pixels=c.getImageData(0,0,w,h)}
  catch(e){
   if(e.name!=='SecurityError')throw e
   return sky
  }
  const v=pixels.data
  const peaks=[[0,205],[15,209],[30,204],[48,201],[63,207],[88,201],[97,204],[121,195],
   [147,202],[161,207],[181,204],[190,207],[200,205],[218,207],[234,203],[255,211],[287,198],
   [311,204],[327,210],[350,206],[377,216],[410,206],[429,209],[466,195],[482,194],[502,185],
   [518,194],[528,195],[539,194],[560,201],[589,206],[606,201],[625,207],[643,199],[669,208],
   [698,198],[711,203],[725,202],[749,206],[764,200],[775,205],[791,206],[803,211],[822,205],
   [845,210],[870,203],[887,206],[908,200],[922,203],[948,205],[960,202]]
  const bank=[[284,520,535],[290,555,605],[296,607,580],[301,579,652],[307,612,703],
   [310,535,739],[328,565,671],[332,441,660],[343,459,649],[354,478,782],[359,363,865],[381,388,850],
   [405,408,850],[424,438,818],[428,381,839],[437,394,960],[460,431,960],[475,467,960],[510,513,890],[540,552,851]]
  function edge(y,i){
   while(y>bank[i][0]&&i<bank.length-1)i++
   const [y1,l,r]=bank[i-1],[y2,l2,r2]=bank[i],q=(y-y1)/(y2-y1)
   return [l+(l2-l)*q,r+(r2-r)*q]
  }
  const bands=Array.from({length:h},(_,j)=>edge(j*.75,1))
  const skyline=[]
  let peak=1
  for(let i=0;i<w;i++){
   const x=i*.75
   if(x>peaks[peak][0])peak++
   const [l,ly]=peaks[peak-1],[r,ry]=peaks[peak]
   const crest=ly+(ry-ly)*(x-l)/(r-l)
   // The night sky brightens evenly toward the ridge. The mountain begins
   // where that stops. A star breaks it too, but only for a pixel or two.
   const rock=j=>{
    const p=4*(i+j*w)
    return v[p]>27||abs(v[p+2]-119-(j-253)*1.55)>19
   }
   let top=round((crest-6)/.75)
   for(const end=top+32;top<end;top++){
    let solid=0
    for(let n=0;n<6;n++)solid+=rock(top+n)
    if(rock(top)&&solid>3)break
   }
   skyline.push(top)
  }
  for(let i=0;i<w;i++){
   // One stray column in the ridge follows its neighbors.
   const x=i*.75,near=skyline.slice(max(0,i-4),i+5).sort((a,b)=>a-b),usual=near[near.length>>1]
   const roof=(abs(skyline[i]-usual)>2?usual:skyline[i])*.75
   for(let j=0;j<h;j++){
    const y=j*.75,b=(j*w+i)*4
    if(y<roof){v[b+3]=0;continue}
    const red=v[b],g=v[b+1],blue=v[b+2]
    let a,bg,d
    const near=clamp((y-305)/106+(g*2.42-blue)*.014)
    const sunlight=clamp((g+red*.34-9)/63)
    const mist=clamp((368-y)/115)
    a=17+mist*33+sunlight*(26+near*141)
    bg=48+mist*44+sunlight*131
    d=40+mist*119+sunlight*46-near*sunlight*51
    if(y<260){
     const snow=clamp((g-32)/83)
     const face=clamp((blue-54)/115)
     const coverage=clamp((260-y)/42)
     a+=(49+face*47+snow*153-a)*coverage
     bg+=(111+face*64+snow*71-bg)*coverage
     d+=(177+face*55+snow*31-d)*coverage
    }
    if(y>282){
     // Blue ripples retain a different saturation from the banks. Blend
     // their specular response through tree gaps instead of hard clipping.
     const [left,right]=bands[j]
     const horizon=clamp((y-300)*.12)
     const within=clamp(min(x-left+9,right+9-x)/18)*horizon
     const water=clamp((blue-1.78*g+7)/18)*clamp((blue-35)/35)
     const moon=clamp((red+g*.78-62)/46)
     const lake=within*max(water,moon)
     const sun=red>blue?.32+g/1100:clamp((blue-53)/155)
     a+=(24+sun*163-a)*lake
     bg+=(107+sun*120-bg)*lake
     d+=(162+sun*91-d)*lake
     if(x>384&&x<875&&y>383&&y<424&&(blue<2*g+9||y<388||red>28&&blue<98)){
      // The last few feet run in among the firs.
      const span=clamp((875-x)/21)
      a+=(48+red*.89-a)*span;bg+=(48+g*.59-bg)*span;d+=(58+blue*.38-d)*span
     }
     if(y>442&&y<475&&x>211&&x<348){
      const land=clamp((471-y)/12)*clamp((red-blue*.57)/13)
      a+=(66+g*.97-a)*land;bg+=(85+g*.75-bg)*land;d+=(31+blue*.55-d)*land
     }
     if(y>474&&y<509&&x>230&&x<351&&red>blue){
      a=38+g*.26;bg=102+g*.31;d=154+g*.28
     }
     if(y>362&&y<384){
      for(const px of [437,645,812]){
       const t=max(0,1-((x-px)**2+(y-376)**2)/158)
       if(t>0){
        const k=4*(j*w+i+29),r=clamp(t*1.37)
        const sun=clamp((v[k+2]-53)/155)
        a+=(24+sun*163-a)*r;bg+=(107+sun*120-bg)*r;d+=(162+sun*91-d)*r
       }
      }
     }
    }
    v[b]=a;v[b+1]=bg;v[b+2]=d
   }
  }
  c.putImageData(pixels,0,0)
  for(const px of [437,645,812]){
   const x=round(px/.75)
   c.fillStyle='#352736';c.fillRect(x,502,2,11)
   c.fillRect(x-2,499,6,5)
   c.fillStyle='#f7c280';c.fillRect(x,500,3,3)
  }
  daylight=c.canvas
  return daylight
 }
 // Fog in the valley is a floor of cloud from up here. The near firs, the
 // house and the deck of the bridge stand clear of it. Each fir hides all
 // that is behind it, so follow the tops down each column of the painting.
 let clear
 const floors=[{},{}]
 function standing(sky){
  if(clear)return clear
  const w=1280,h=720,c=make(w,h)
  c.drawImage(sunlit(sky),0,0,w,h)
  let pixels
  try{pixels=c.getImageData(0,0,w,h)}
  catch(e){
   if(e.name!=='SecurityError')throw e
   return
  }
  const v=pixels.data
  const fir=k=>v[k+1]>v[k+2]*1.12&&v[k]>v[k+2]*.62
  // Where the nearest trees could begin along each part of the shoreline,
  // and the water's edge below them.
  function crowns(from,to,start,end){
   const top=[]
   for(let i=from;i<to;i++){
    let j=round(start(i)),run=0
    for(;j<end;j++){
     run=fir((j*w+i)*4)?run+1:0
     if(run>2){j-=2;break}
    }
    top.push(j)
   }
   // Follow each crown down at the slope of a fir, so that the gaps in
   // its branches close up and a lone lit twig behind it adds nothing.
   const wide=top.map((_,i)=>max(...top.slice(max(0,i-1),i+2))),solid=[]
   for(let i=0;i<top.length;i++){
    let y=h
    for(let d=-14;d<=14;d++)if(wide[i+d]!==undefined)y=min(y,wide[i+d]+abs(d)*2.6)
    solid[i]=y
   }
   return (i,j)=>j<end&&j>=solid[i-from]+(fir((j*w+i)*4)?0:3)
  }
  const left=crowns(0,560,x=>x<90?385:x<215?425+(x-90)*.1:x<300?437+(x-215)*1.7:582,h)
  const middle=crowns(560,770,x=>588+(x-560)*.68,h)
  const right=crowns(1090,w,x=>x<1166?575-(x-1090)*1.45:412,574)
  const corner=crowns(1100,w,()=>632,h)
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const k=(j*w+i)*4,deck=i>556&&i<1166&&j>496&&j<520&&(j>509||v[k]>v[k+2]*.8)
   // Mist laps at the foot of the far bank.
   const foot=clamp((574-j)/15)*clamp((i-1096)/22)
   v[k+3]=deck||(i<560?left(i,j):i<770?middle(i,j):i>=1100&&corner(i,j))?255:i>=1090&&right(i,j)?255*foot:0
  }
  c.putImageData(pixels,0,0)
  return clear=c.canvas
 }
 function undercast(g,sky,s,fog,t,dark){
  const front=standing(sky)
  if(!front)return
  const mist=floors[+dark],c=mist.tile??=make(1280,720),late=dark?0:WeatherArt.hour(s).night
  // It sinks as it thins, and the lower ridges come out first.
  const sink=(1-fog)*34,ink=dark?'violet':s.minute<510||s.minute>1020?'morning':'blue'
  // The quickest bank takes a fifth of a second to cross one pixel.
  const now=floor(t*6)/6,key=[now,fog.toFixed(3),ink].join()
  if(key!==mist.key){
   mist.key=key
   c.clearRect(0,0,1280,720)
   c.save();c.scale(4/3,4/3)
   // Nearer banks are taller and slide faster. Dark hilltops show between
   // the far ones, and the lake is hidden under the near ones.
   for(const [y,h,speed,start,period,thick] of [[252,42,.6,60,390,.8],[270,76,1,300,528,.85],[306,106,1.6,95,576,1],[338,106,2.1,390,576,1],[378,130,2.8,190,768,1],[436,150,3.8,560,768,1]])
    WeatherArt.bank(c,ink,0,960,y+sink,h,start+now*speed,min(1,fog*1.25)*thick,period)
   c.restore()
   c.globalCompositeOperation='destination-out';c.drawImage(front,0,0)
   c.globalCompositeOperation='source-over'
  }
  g.save();g.globalAlpha*=1-.5*late;g.drawImage(c.canvas,0,0,960,540);g.restore()
 }
 // Looking back across the valley reverses the train's travel. Its
 // service clock and the long stop every third crossing match the deck.
 function crossing(g,s,t,dark){
  if(s.calm)return
  const elapsed=t%82,local=floor(t/82)%3===1
  const eased=u=>u<0?u-1:u<2?-1+u-u*u/4:0
  const phase=local?(elapsed<10?eased(elapsed-5):-eased(18-elapsed)):elapsed-6
  if(abs(phase)>5.5)return
  const x=round(626-phase*57)
  const gold=!dark&&(s.minute<510||s.minute>=1020)&&s.rain<.32
  const car=window.ValleyRail?.consist?.(dark?'night':gold?'gold':'day')
  g.save()
  g.beginPath();g.rect(389,352,474,33);g.clip()
  g.translate(x,384);g.scale(-1,1)
  if(car)g.drawImage(car,-72,-16,144,16)
  else for(let j=0;j<4;j++){
   const x=j*36-72
   rect(g,x,-8,35,8,'#14233a')
   rect(g,x,-10,35,2,dark?'#626977':'#e39963')
   for(let m=0;m<7;m++)rect(g,x+2+m*5,-7,3,3,dark?'#ffca77':'#abc6c7')
  }
  if(dark||gold){halo(g,71,-5,11,'#ffbd56f0');halo(g,-71,-5,7,'#ff592de8')}
  g.restore()
  return x
 }
 // Coordinates in the Bellweather foreground. All views share the same
 // framing, including the window, binoculars, radio and summit terrace.
 const ridge={x:111,y:316,k:.44}
 const point=(x,y)=>({x:ridge.x+x*ridge.k,y:ridge.y+y*ridge.k})
 const home=point(401,197),stove=point(525,81)
 const panesAtHome={music:point(357,182),kitchen:point(433,188),bed:point(548,199)}
 const reply=panesAtHome.music
 // Cool the old warm patch on the water, keeping the broken shapes
 // of its ripples. Light from each room falls across a different strip.
 const banks=[{},{}]
 function reflectedLight(sky,lamps){
  const c=make(244,123)
  c.drawImage(sky,-220*2,-469*2,1920,1080)
  let data
  try{data=c.getImageData(0,0,244,123)}catch{return null}
  const pixels=data.data
  for(let j=0,b=0;j<123;j++){
   const y=469+j/2
   for(let i=0;i<244;i++,b+=4){
    const x=220+i/2,r=pixels[b],v=pixels[b+1],blue=pixels[b+2]
    const warm=clamp((r-blue*.61)/26)
    const edge=clamp(min(i,243-i,j,122-j)/12)
    pixels[b+3]=255*edge*warm
    if(!warm)continue
    const lit=(room,spread)=>lamps[room]===false?0:exp(-(((x-panesAtHome[room].x)/spread)**2))
    const light=.53*lit('music',27)+.56*lit('kitchen',23)+.17*lit('bed',34)
    const glow=light*clamp((y-479)/8)
    pixels[b]=5+r*(.044+glow)
    pixels[b+1]=12+v*(.14+glow)
    pixels[b+2]=max(blue,26+v*.24)
   }
  }
  c.putImageData(data,0,0)
  return c.canvas
 }
 function homeBank(img,lamps,dark){
  const key=dark?1+(lamps.music!==false)*2+(lamps.kitchen!==false)*4+(lamps.bed!==false)*8:0
  // At dusk both are up at once.
  const bank=banks[+dark]
  if(key!==bank.key){
   bank.tile=PeakView.homestead(img,lamps,dark)
   bank.reflection=dark&&reflectedLight(Discover.art('summit-stars'),lamps)
   bank.key=key
  }
  return bank
 }
 // The view is the slow part of a first arrival. Two pieces of it can be
 // painted while the cabin still waits below.
 function ahead(s,dark){
  return [()=>{if(!dark)sunlit(Discover.art('summit-stars'))},
   ()=>homeBank(Discover.art('valley'),s.lamps||{},dark)]
 }
 // The night's hills and lake without their sky, to stand in front of rain
 // cloud, and without the moon on the water.
 let overcast
 function moonless(sky){
  if(overcast)return overcast
  const w=1280,h=720,c=make(w,h)
  c.drawImage(sky,0,0,w,h)
  let pixels
  try{pixels=c.getImageData(0,0,w,h)}
  catch(e){
   if(e.name!=='SecurityError')throw e
   return null
  }
  const v=pixels.data
  for(let b=400*w*4;b<v.length;b+=4){
   const r=v[b],a=v[b+1],d=v[b+2]
   // Only cool light is the moon's. The lamps keep their own.
   if(d<r*1.35||a<30)continue
   const k=30+(a-30)*.3
   v[b]=r*k/a;v[b+1]=k;v[b+2]=d*(.2+.8*k/a)
  }
  c.putImageData(pixels,0,0)
  c.globalCompositeOperation='destination-in'
  c.drawImage(sunlit(sky),0,0,w,h)
  return overcast=c.canvas
 }
 function hillside(g,s,t,dark,pulse){
  const img=Discover.art('valley')
  if(!img?.ok)return
  const lamps=s.lamps||{}
  const {tile,reflection}=homeBank(img,lamps,dark)
  g.save()
  g.imageSmoothingEnabled=true
  if(reflection)g.drawImage(reflection,220,469,122,61.5)
  g.drawImage(tile,ridge.x,ridge.y,tile.width*ridge.k,tile.height*ridge.k)
  if(dark){
   g.globalCompositeOperation='screen'
   for(const [room,p] of Object.entries(panesAtHome)){
    if(lamps[room]===false)continue
    halo(g,p.x,p.y,28,'#ff8b284b')
    halo(g,p.x,p.y,10,'#ffe2808e')
   }
  }
  if((dark||s.minute<510)&&!s.calm){
   for(let i=0;i<15;i++){
    const rise=(i*2.5+t*5)%37
    const x=stove.x-.32*rise+sin(t*.85-i*1.2)*rise*.046
    halo(g,x,stove.y-rise,2.2+rise*.2,'#c6deff3c',1-rise/37)
   }
  }
  if(pulse>0){
   g.globalCompositeOperation='screen'
   const {x,y}=reply
   halo(g,x,y,25,'#ffab39ad',pulse)
   halo(g,x,y,8,'#ffda79',pulse)
   g.globalAlpha*=pulse
   rect(g,x-1.5,y-1,3,2,'#fff8c1')
   if(dark)for(let i=0;i<7;i++)rect(g,x+round(3*sin(i+t)),489+i*4,4+i%3,1,'#ffd58780')
  }
  g.restore()
 }
 // The night view comes up over the day's while the light goes, with the
 // windows at home and the lamps along the bridge.
 function horizon(g,s,t,dark,eye=0,pulse=0){
  const train=outlook(g,s,t,dark,eye,pulse)
  if(!dark)WeatherArt.rise(g,WeatherArt.hour(s).night**1.4,to=>outlook(to,s,t,true,eye,pulse))
  return train
 }
 function outlook(g,s,t,dark,eye,pulse){
  const sky=Discover.art('summit-stars'),cloud=Discover.art('inlet-sky')
  if(!sky?.ok||!cloud?.ok)return
  const air=ValleyDay.at(s),now=s.calm?1:t
  // Rain cloud goes behind the peaks, over whatever the sky was doing.
  const storm=()=>{
   if(s.rain<.02)return
   WeatherArt.pall(g,air,225,.9,dark)
   WeatherArt.high(g,air,now,dark,false,0,960,470,205,-25)
  }
  if(!dark){
   g.drawImage(cloud,round(-310+119*sin(t*.016)+eye*.31),0,1600,588)
   storm()
   g.drawImage(sunlit(sky),0,0,960,540)
  }else{
   g.drawImage(sky,0,0,960,540)
   const land=s.rain>.02&&moonless(sky)
   if(land){
    storm()
    g.save();g.globalAlpha=1-WeatherArt.moonshine(s);g.drawImage(land,0,0,960,540);g.restore()
   }
  }
  const lights=dark&&lit(s)
  if(lights){
   const power=1-.5*s.rain
   Aurora.sky(g,10,-33,945,241,t,.98*power)
   g.save();g.beginPath()
   g.moveTo(587,305);g.lineTo(703,309);g.lineTo(666,328);g.lineTo(643,341)
   g.lineTo(843,375);g.lineTo(849,383);g.lineTo(407,383);g.lineTo(439,359)
   g.lineTo(478,354);g.lineTo(460,342);g.lineTo(566,328);g.closePath();g.clip()
   Aurora.water(g,440,296,364,92,t,.64*power)
   g.restore()
   g.save();g.beginPath()
   g.moveTo(435,426);g.lineTo(824,426);g.lineTo(860,540)
   g.lineTo(541,540);g.lineTo(485,475);g.lineTo(398,442);g.closePath();g.clip()
   Aurora.water(g,369,419,480,134,t,.43*power)
   g.restore()
  }
  // Each ripple is anchored in the narrow channel below the bridge.
  const rand=random(182),moon=WeatherArt.moonshine(s)
  for(let i=0;i<72;i++){
   const x=round(600+105*(rand()-rand())),y=round(431+109*rand())
   if(dark&&i>=72*moon)break
   const twinkle=sin(i*8.38+t*2.4)
   if(x<y*.8+121||twinkle<.34)continue
   rect(g,x,y,round(7*twinkle),1,dark?'#8ac8f997':'#fffbcdc2')
  }
  const weather=s.air||ValleyDay.at(s)
  if(weather.fog>.02)undercast(g,sky,s,weather.fog,s.calm?1:t,dark)
  const train=crossing(g,s,t,dark)
  Neighbors.lamps(g,s,dark,'summit')
  hillside(g,s,t,dark,pulse)
  if(!dark){
   const dawn=s.minute<720,gold=warmth(s)
   if(gold>0){
    WeatherArt.lowSun(g,0,0,960,540,gold,dawn)
    g.save();g.globalAlpha=gold
    g.globalCompositeOperation='screen'
    rect(g,0,0,960,540,grad(g,0,0,0,540,'#a52d5a22','#ff883048','#ad3a1000'))
    // The sun itself is gone from the sky before the color is.
    halo(g,dawn?767:105,178,203,'#ffebada6',1-WeatherArt.hour(s).night)
    g.restore()
   }
  }
  if(s.rain>.02){
   if(!dark)WeatherArt.overcast(g,0,0,960,540,s.rain)
   g.save();g.globalAlpha=s.rain*(dark?1:.5)
   rect(g,0,0,960,540,grad(g,0,0,0,540,...(dark?
     ['#121a31fa','#1b2946cf','#1f386576','#111e3e49']:['#354361ca','#8ca7b4a9','#2439526c'])))
   if(!s.calm){
    g.globalAlpha=s.rain*.33
    for(let i=0;i<193;i++){
     const y=round((540*rand()+t*228)%540),x=round(985*rand()-y*.042)
     rect(g,x,y,1,4+i%7,'#c0e5ff')
    }
   }
   g.restore()
  }
  return train
 }
 // Mask each physical pane, then exclude the telescope and the tripod.
 // No gait enters the projection. Only the viewport can move this view.
 const glass=new Path2D()
 glass.rect(337,45,76,203.5);glass.rect(422,45,168,203.5);glass.rect(600,45,153,203.5)
 // Paint through the spaces between the sight, the barrel and its
 // tilting head. Each hole is a separate clip, so overlaps stay opaque.
 const cutout=hole=>new Path2D('M300 0H800V270H300Z '+hole+'Z')
 const barrel=cutout('M626 120L627 114L631 107L636 102L640 103L661 116L665 117L666 120L685 131L689 132L690 135L707 145L711 146L712 149L719 152L729 158L733 160L734 165L739 169L745 162L749 164L745 171L746 174L744 178L733 173L730 173L725 174L714 167L710 167L706 163L700 161L698 158L683 150L679 151L675 148L675 146L656 136L651 134L632 123L630 123')
 const sight=cutout('M710 141L711 138L713 135L716 137L741 152L742 155L740 157L736 156L727 151L725 156L718 153L723 149')
 const head=cutout('M675 151L679 147L683 149L681 153L699 161L701 158L705 159L704 165L718 175L719 177L716 178L705 171L695 165L695 169L711 176L712 180L709 182L706 181L706 178L694 172L694 179L699 183L701 184L703 192L719 235L721 242L723 249L714 249L711 243L710 237L694 193L694 234L695 244L693 248L685 248L685 244L683 234L683 192L665 238L664 244L661 249L651 249L655 236L673 191L675 184L682 180L682 174L680 169L682 159L674 153')
 const brace=cutout('M664 237L680 234L693 234L712 237L714 242L694 244L683 244L662 242')
 // Morning warmth lasts as long as it does everywhere else in the valley.
 const warmth=s=>clamp(max((520-s.minute)/130,(s.minute-985)/85))*(1-s.rain)
 // The view in the tram door is part of the plate, so it needs the same sky.
 function porthole(g,s){
  g.save();g.beginPath();g.roundRect(32.5,99.5,51,88,5);g.clip()
  WeatherArt.lowSun(g,32,99,52,89,WeatherArt.hour(s).low,s.minute<720)
  WeatherArt.overcast(g,32,99,52,89,s.rain)
  WeatherArt.moonlight(g,32,99,52,89,WeatherArt.hour(s).night*.9)
  g.restore()
 }
 function panes(g,s,v,t,dark){
  if(!dark)porthole(g,s)
  g.save();g.clip(glass)
  for(const hole of [barrel,sight,head,brace])g.clip(hole,'evenodd')
  const eye=s.calm?0:round(((v?.viewCenter??480)-480)*.032)
  g.save();g.translate(325+eye,39);g.scale(.46,.433)
  horizon(g,s,t,dark,eye,replyLevel(s))
  g.restore()
  // A faint lamp reflection sits on the glass. It slides against
  // the far slope when the player pans a narrow screen.
  g.globalCompositeOperation='screen'
  halo(g,480-eye*1.8,42,47,dark?'#ff932918':'#fff3bb1c')
  rect(g,337,45,416,203,grad(g,330,41,761,244,'#b2ddff19','#97caff03','#8ce2fe0c'))
  g.restore()
 }
 // Dynamic light inside the plate. All sky pixels stay behind the
 // telescope and mullions. The bridge carries a tiny crossing headlamp.
 function under(g,s,v,t,isNight,dawn){
  if(s.room!=='summit')return
  const now=s.calm?1:t,playing=s.discover.broadcast
  g.save()
  if(dawn||!isNight&&s.minute>=1020){
   g.globalCompositeOperation='multiply'
   rect(g,0,0,960,540,'#ffe2cc')
   g.globalCompositeOperation='source-over'
  }
  if(s.rain>.04){
   g.globalCompositeOperation='multiply';g.globalAlpha=s.rain
   rect(g,0,0,960,540,isNight?'#e8e9ea':'#c1c7d2')
   g.globalCompositeOperation='source-over';g.globalAlpha=1
   halo(g,478,24,80,'#ffab5048')
   halo(g,910,89,58,'#ffb7555b')
  }
  panes(g,s,v,now,isNight)
  const finish=window.RoomArt?.get(s)
  if(finish?.receive){
   g.save();g.scale(.75,.75)
   finish.receive(g,s,live&&live.chart.id===playing?live.monitor:null,isNight)
   g.restore()
  }
  // Sweeping CRT trace and the station's pilot lamp.
  g.save();g.translate(249.5,160)
  g.globalCompositeOperation='screen'
  g.rotate(now*1.1)
  for(let i=0;i<9;i++){
   g.rotate(-.086)
   g.fillStyle='rgba(56,255,68,'+(.27-.026*i)+')'
   g.fillRect(0,-1,19,1.6)
  }
  g.restore()
  if(playing){
   // A small jewel lamp in the rack and a backlit sign above the scope.
   rect(g,281,195,16,3,'#fa422a')
   halo(g,291,196,14,'#ff4b2361')
   rect(g,222,114,43,14,'#1d1118')
   rect(g,223,114,41,1,'#b87147')
   rect(g,224,116,39,10,grad(g,0,116,0,126,'#942612','#e73b18','#9a1b0c'))
   halo(g,243,122,22,'#ff461540')
   label(g,244,121,'ON AIR','#ffe8a6',8)
  }
  halo(g,634,110,9,'#b4ecff8e')
  star(g,634,110,2+sin(now*2.3),'#e3faff')
  if(isNight&&lit(s)){
   g.save();g.globalCompositeOperation='screen'
   halo(g,542,300,117,'#25927945')
   g.restore()
  }
  g.restore()
 }
 const make=(w,h)=>{
  const el=document.createElement('canvas')
  el.width=w;el.height=h;return el.getContext('2d')
 }
 function grad(g,x,y,x2,y2,...inks){
  const l=g.createLinearGradient(x,y,x2,y2)
  inks.forEach((c,i)=>l.addColorStop(i/(inks.length-1),c))
  return l
 }
 function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 function roundBox(g,x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }
 function disc(g,x,y,r,c){
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()
 }
 function label(g,x,y,str,c='#f5ddba',size=16,align='center'){
  g.fillStyle=c;g.font='600 '+size+'px Cedar,monospace'
  g.textAlign=align;g.textBaseline='middle';PanelType.legend(g,str,x,y,size)
 }
 function paragraph(g,x,y,str,len,color){
  let line='',i=0
  for(const word of str.split(' ')){
   if(line.length+1+word.length>len){label(g,x,y+i*20,line,color,15);line='';i++}
   line+=(line?' ':'')+word
  }
  label(g,x,y+i*20,line,color,15)
 }
 function keycap(g,x,y,w,text,amber=false){
  // The same cut card as the page controls, with rust for the main one.
  roundBox(g,x-w/2-1,y-17,w+2,39,3,amber?'#65291d':'#784624')
  roundBox(g,x-w/2,y-16,w,36,2,amber?'#6a291d':'#cc8743')
  roundBox(g,x-w/2,y-16,w,33,2,amber?'#9d3f23':grad(g,x-w/2,y-17,x+w/2,y+17,'#ffedbf','#f6d39e'))
  rect(g,x-w/2+1,y-16,w-2,1,amber?'#c5714c':'#fff7dc')
  label(g,x,y+1,text,amber?'#ffedc9':'#44251e',text.length===1?23:17)
 }
 function telescope(host,s,api){
  const d=s.discover
  d.skyNotes??={}
  return StarFinder.open(host,s,api,{
   charts:()=>charts.filter(c=>visible(s,c)),
   phrase:chart=>chart.notes.map((_,i)=>cueBeat(chart,i)*30000/tempo(chart)),
   radio(chart){
    d.chartCue=chart.id
    api.close();api.act('summitRadio')
   }
  })
 }
 function radioDesk(host,s,api){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  Scene.load('worktop')
  const d=s.discover
  d.skyNotes=d.skyNotes||{}
  let portrait,w,h,ox,oy,raf,t=0,last=0,down=null
  const cuts=Pressing.list()
  const deck=()=>[...cuts,null,...charts.filter(c=>charted(s,c))]
  let chart=get(d.chartCue)||cuts[0]||get(d.lastChart)||get(d.broadcast)||null
  delete d.chartCue
  let loading=false,closed=false
  function cueSide(){
   const side=chart
   loading=!!side?.photo&&!Pressing.buffer(side.id)
   if(loading)Pressing.ensure(side.id).then(b=>{
    if(closed||chart!==side)return
    loading=!b
    if(!b)api.toast('I can’t read this side.')
   }).catch(()=>{if(!closed)api.toast('I can’t read this side.')})
  }
  cueSide()
  if(!deck().includes(chart))chart=deck()[0]
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;image-rendering:pixelated;cursor:pointer'
  canvas.tabIndex=0
  canvas.setAttribute('role','application')
  host.appendChild(canvas)
  function resize(){
   const r=host.getBoundingClientRect()
   if(!r.width||!r.height)return
   portrait=r.width/r.height<1.25
   const size=portrait?[428,692]:[774,454]
   const k=min(r.width/size[0],r.height/size[1])
   w=canvas.width=round(r.width/k);h=canvas.height=round(r.height/k)
   PanelType.fit(canvas,r.width)
   ox=portrait?w/2:w/2-151;oy=portrait?h/2-141:h/2
   g.imageSmoothingEnabled=false
  }
  function announce(){
   const description=(chart?chart.title:'Relay')+'. Left and right to select a song. Enter to broadcast on 94.7 FM.'+(chart?.photo?' Play your record across the valley.':chart?' Press A to arrange.':'')
   canvas.setAttribute('aria-label',description)
  }
  function select(step){
   const list=deck()
   if(list.length===1){api.close();api.act('summitLens');return}
   chart=list[(list.indexOf(chart)+step+list.length)%list.length]
   cueSide()
   api.fx('click',.59);announce()
  }
  // Once somebody answers, the next thing to do is go and see who.
  const company=()=>{const q=onAir()&&guest(s);return q&&!q.solo?q:null}
  function action(){
   if(company()){api.close();api.act('summitView');return}
   if(chart?.photo){
    if(!loading){transmit(chart,s,api);announce()}
    return
   }
   Pressing.pin(null)
   // Return the built-in station to air, or replace it with a chart.
   if(!chart&&deck().length===1){api.close();api.act('summitLens');return}
   if(d.broadcast!==chart?.id)d.airTime=s.elapsed||0
   d.lastChart=chart?.id||null
   d.broadcast=chart?.id||null
   s.source='fm'
   api.fx('click');api.save()
   broadcast(s)
   if(chart?.id==='northlight'&&night(s.minute)){
    api.close();api.act('summitView');return
   }
   announce()
  }
  const onAir=()=>(chart?.id||null)===(d.broadcast||null)&&(!!chart||s.source==='fm')
  function meter(x,y,signal){
   roundBox(g,x-60,y-32,120,69,5,'#101415a9')
   roundBox(g,x-59,y-33,118,68,5,grad(g,x-58,y-33,x+58,y+33,'#e6ce98','#71634e','#1b1816','#8d8169'))
   roundBox(g,x-58,y-31,116,65,4,'#130f0f')
   roundBox(g,x-53,y-27,106,55,3,grad(g,x,y-28,x,y+28,'#88441d','#ffc465','#ffe6a0','#e5953f'))
   g.save();g.translate(x,y+34)
   for(let i=0;i<21;i++){
    g.save();g.rotate((i-10)*.072)
    rect(g,0,-51,1,i%5?4:8,i<15?'#573220':'#ae2112')
    rect(g,-1,-53,4,1,i<15?'#583223':'#b22e19')
    g.restore()
   }
   label(g,-40,-53,x<0?'L':'R','#532310',14)
   label(g,0,-21,'VU','#531e11',15)
   rect(g,-52,-60,104,2,'#5e331d5e')
   g.rotate(-.7+signal*1.24)
   rect(g,1,-49,2,44,'#522b1944');rect(g,-1,-51,2,44,'#3e2218')
   g.restore()
   rect(g,x-52,y+26,104,2,'#6b321761')
   rect(g,x-10,y+24,20,5,'#402516')
   rect(g,x-9,y+24,17,1,'#9e5530')
   // Two glints from the same cabin window in the instrument glass.
   for(const dx of [-15,-6])path(g,[[x+dx,y-24],[x+dx-21,y+22]],'#fff8da2a',dx===-15?6:2)
  }
  let chassis
  function faceplate(){
   // The two transmitter modes use the same worn enamel and brass.
   // Bake the nicks and highlights once on the instrument pixel grid.
   const g=make(376,370),rand=random(947)
   g.translate(188,181)
   roundBox(g,-187,-179,374,364,7,'#130e11')
   roundBox(g,-184,-178,368,354,6,grad(g,-80,-183,80,177,'#d4bc95','#696961','#4a524c','#7b7767','#333638'))
   roundBox(g,-180,-175,360,349,5,grad(g,-87,-184,45,174,'#78867a','#3b544e','#303b3d','#212524'))
   rect(g,-178,-175,352,1,'#f8e1b56c')
   rect(g,-180,-171,1,340,'#e8e7c74d')
   rect(g,-179,171,357,2,'#0a0b0f81')
   rect(g,177,-171,2,342,'#0c12178f')
   for(let i=0;i<980;i++){
    const x=floor(rand()*355)-178,y=floor(rand()*339)-170
    rect(g,x,y,rand()<.9?1:3,1,rand()<.5?'#eef5c818':'#15121321')
   }
   for(let i=0;i<152;i++){
    const side=rand()<.5,edge=rand()<.5?1:-1,w=floor(rand()*4)+1
    const x=side?edge*(177-floor(rand()**3*11)):floor(rand()*347)-175
    const y=side?floor(rand()*333)-169:edge*(171-floor(rand()**3*12))
    rect(g,x,y,side?1:w,side?w:1,'#2316179f')
    rect(g,x+1,y+1,side?1:w,1,'#ffcf868a')
   }
   for(const x of [-168,168])for(const y of [-159,159]){
    disc(g,x,y+1,7,'#bbac8340');disc(g,x,y,7,'#141816')
    disc(g,x,y,5,grad(g,x-4,y-4,x+3,y+3,'#fff2bc','#ceb380','#92643a','#6c4329'))
    const r=x*y<0?1:-1
    path(g,[[x-3,y+2*r],[x+3,y-2*r]],'#372918',2)
    rect(g,x-3,y-3,2,1,'#fff1ba')
   }
   roundBox(g,-150,-165,131,24,2,'#232a29')
   rect(g,-149,-164,129,1,'#fae8a880')
   rect(g,-149,-143,129,1,'#b6ad7655')
   label(g,-84,-152,'CEDAR / TX 04','#ffe2b4',15)
   return g.canvas
  }
  function housing(){
   chassis??=faceplate()
   g.drawImage(chassis,-188,-181)
  }
  const samples=new Float32Array(512)
  let deflection=0
  function transmitter(cx,cy){
   const tx=onAir(),playing=tx&&!s.muted,monitoring=playing&&live?.chart===(chart||relay)&&!s.calm
   if(monitoring){
    live.monitor.getFloatTimeDomainData(samples)
    let energy=0
    for(const a of samples)energy+=a*a
    const peak=clamp(Math.sqrt(energy/samples.length)*5.6)
    deflection+=(peak-deflection)*(peak>deflection?.78:.18)
   }else deflection=playing?.52:.05
   g.save();g.translate(cx,cy)
   housing()
   roundBox(g,65,-163,76,23,4,'#a49a78')
   roundBox(g,66,-162,74,20,4,'#201a16')
   rect(g,69,-159,68,14,tx?'#e44425':'#672719')
   rect(g,70,-159,66,1,tx?'#ffb25b':'#a75329')
   label(g,103,-151,tx?'ON AIR':'CUE',tx?'#fff1b8':'#ffcf91',16)
   if(tx)halo(g,99,-149,45,'#ff56254d')
   meter(-72,-93,deflection)
   meter(72,-93,deflection*(.956+.044*cos(t*4)))
   for(const side of [-1,1])for(let j=0;j<7;j++){
    const x=side*150-9,y=-124+j*10
    rect(g,x,y,18,6,'#b1b68a5c')
    rect(g,x,y,18,5,'#121817')
    rect(g,x+1,y+3,16,2,'#202a29')
   }
   roundBox(g,-155,-48,310,187,15,'#101514')
   roundBox(g,-150,-43,300,177,13,grad(g,-160,-50,80,150,'#161f1b','#4b5046','#b8ae93'))
   roundBox(g,-147,-40,294,171,11,'#081311')
   roundBox(g,-141,-34,282,159,18,grad(g,0,-34,0,125,'#081811','#183e29','#071710'))
   const mint='#acff8a'
   label(g,-117,-7,'94.7 FM',mint,17,'left')
   label(g,117,-7,tx?guest(s)?'TX + RX':'TX':'STANDBY',mint,18,'right')
   if(chart&&d.skyTakes?.[chart.id])label(g,0,111,'CUSTOM TAKE',mint,11)
   for(let j=0;j<5;j++)rect(g,-118,16+11*j,236,1,'#92ffb124')
   const wave=[]
   const sweep=s.calm?0:t
   for(let i=0;i<236;i++){
    const v=i/235
    const envelope=playing?.6+.36*sin(sweep*5.55+v*5.3):.05
    const delta=monitoring?max(-21,min(21,samples[i*2]*54)):
      envelope*(12*sin(v*39+sweep*7)+7*sin(v*74+sweep*11)+4*sin(v*129+sweep*18))
    wave.push([i-118,round(38+delta)])
   }
   path(g,wave,mint,2)
   // The other end of the conversation comes in on its own trace.
   const caller=tx&&guest(s)
   if(caller){
    const swing=caller.level*13
    path(g,Array.from({length:236},(_,i)=>[i-118,round(38+swing*sin(i*.21+sweep*9)*sin(i/235*PI))]),'#ffc06a',2)
   }
   const title=chart?.title||'Relay'
   // A long title from the lathe breaks in two near its middle.
   const lines=[title]
   if(title.length>18){
    const gaps=[...title.matchAll(/ /g)].map(m=>m.index),half=title.length/2
    const at=gaps.sort((a,b)=>abs(a-half)-abs(b-half))[0]
    if(at)lines.splice(0,1,title.slice(0,at),title.slice(at+1))
   }
   const wide=max(...lines.map(l=>Array.from(l).length))
   const size=wide>21?13:wide>11||lines[1]?19:26
   lines.forEach((l,i)=>label(g,0,(lines[1]?79:90)+i*23,l,mint,size))
   for(let j=0;j<76;j++)rect(g,-132,-30+2*j,264,1,'#010b0521')
   rect(g,-123,-31,244,2,'#d9f4ce19')
   rect(g,-138,-13,2,93,'#cee8c114')
   for(let j=0;j<14;j++){
    const x=-108+j*16
    rect(g,x,147,8,13,'#687064')
    rect(g,x,147,8,12,'#0f1314')
    rect(g,x+2,148,6,11,'#191f20')
   }
   g.restore()
  }
  // A removable phrase card lives in the transmitter. Its two bars
  // start with the star timings. The master on the air stays untouched
  // until the operator saves the new take.
  let edit=null
  function explain(){
   const cell=edit.bar*8+edit.col
   const key=noteName(edit.scale[edit.row])
   canvas.setAttribute('aria-label',chart.name+'. Bar '+(edit.bar+1)+', step '+(edit.col+1)+', '+key+
    (edit.steps[cell]===edit.scale[edit.row]?', playing.':'.')+' Arrows move, X toggles a note, B changes bars, Space previews, R restores the chart. Enter saves. Escape cancels.')
  }
  function arrange(){
   if(!chart||chart.photo)return
   const scale=[...new Set(chart.notes)]
   for(const note of [62,66,69,71,74,76,81,73]){
    if(scale.length===7)break
    if(!scale.includes(note))scale.push(note)
   }
   scale.sort((a,b)=>b-a)
   edit={steps:[...(d.skyTakes?.[chart.id]||melody(chart))],scale,row:3,col:0,bar:0,cursor:false,playing:false,at:-1,start:0,stroke:null}
   cued=true;broadcast(s);explain();api.fx('plug',.6)
  }
  function stopEdit(save){
   if(!edit)return
   if(save){
    d.lastChart=chart.id
    d.skyTakes??={}
    const standard=melody(chart)
    if(standard.every((note,i)=>edit.steps[i]===note))delete d.skyTakes[chart.id]
    else d.skyTakes[chart.id]=edit.steps.slice()
    if(onAir())d.airTime=s.elapsed||0
    api.save()
   }
   edit=null;cued=false;broadcast(s);announce()
   api.fx('click',.8)
  }
  function original(){
   edit.steps=melody(chart);api.fx('page',.73);explain()
  }
  function mark(col,row,first){
   const i=8*edit.bar+col,key=edit.scale[row]
   if(first)edit.stroke={erase:edit.steps[i]===key}
   else if(!edit.stroke||col===edit.col&&row===edit.row)return
   edit.col=col;edit.row=row
   edit.steps[i]=edit.stroke.erase?0:key
   if(!edit.stroke.erase)api.note(key,.50,'bell')
   else api.fx('click',.35)
   explain()
  }
  function changeBar(){
   edit.bar^=1;edit.stroke=null;api.fx('click',.46);explain()
  }
  function preview(){
   edit.playing=!edit.playing
   edit.start=performance.now();edit.at=-1
   if(!edit.playing)api.fx('click',.46)
  }
  function tickCue(now){
   if(!edit.playing)return
   const interval=30000/tempo(chart),u=(now-edit.start)/interval
   const beat=floor(u),i=beat%16
   if(beat===edit.at||beat<0||beat%2&&u-beat<swing(chart))return
   edit.at=beat
   if(i%8===0)api.note(i?47:50,.36,'guitar')
   if(edit.steps[i])api.note(edit.steps[i],.55,'bell')
  }
  const noteName=n=>['C','C#','D','D#','E','F','F#','G','G#','A','B♭','B'][n%12]+(floor(n/12)-1)
  function arrangePad(cx,cy){
   const e=edit
   const bar=e.bar*8,sounding=e.at<0?-1:e.at%16
   const phosphor='#a9f892',accent='#ffbd6a'
   g.save();g.translate(cx,cy)
   housing()
   label(g,150,-150,tempo(chart)+' BPM',accent,15,'right')
   roundBox(g,-170,-131,340,254,11,'#162421')
   roundBox(g,-168,-129,336,249,10,grad(g,-160,-130,60,115,'#101613','#3b4138','#b7ae98'))
   roundBox(g,-165,-126,330,242,9,'#091814')
   roundBox(g,-161,-122,322,234,9,grad(g,0,-100,0,97,'#091f1b','#143b2a','#091913'))
   for(let i=0;i<8;i++){
    if(i%2===0)rect(g,i*34-119,-117,34,224,'#8fcf9f0c')
    if(sounding===bar+i)rect(g,i*34-119,-117,34,224,'#cdff942f')
    for(let j=0;j<7;j++){
     const x=i*34-102,y=j*32-101
     if(!i)label(g,-139,y,noteName(e.scale[j]),'#93cfb2',11)
     if(e.cursor&&i===e.col&&j===e.row){
      g.strokeStyle=accent;g.lineWidth=1.5;g.strokeRect(x-14,y-14,28,28)
     }
     if(e.steps[bar+i]===e.scale[j]){
      halo(g,x,y,20,sounding===bar+i?'#ffbb78cd':'#93ff7b85')
      star(g,x,y,6,sounding===bar+i?accent:phosphor)
     }else dot(g,x,y,3,'#8ce9a765')
    }
   }
   for(let i=0;i<=7;i++)rect(g,-119,-117+32*i,272,1,'#87d89b2b')
   for(let i=0;i<=8;i++)rect(g,-119+i*34,-117,1,224,i%4?'#87d89b2b':'#87d89b61')
   for(let i=0;i<16;i++){
    const x=-136+i*18
    rect(g,x-5,138,12,9,'#111016')
    rect(g,x-4,139,10,7,i===sounding?accent:e.steps[i]?i>=bar&&i<bar+8?phosphor:'#50816b':'#302829')
   }
   g.restore()
  }
  function keyEdit(e){
   const k=e.key.toLowerCase()
   if(k==='escape'){stopEdit(false);return true}
   if(k.startsWith('arrow')){
    edit.cursor=true
    if(k==='arrowup')edit.row=(edit.row+6)%7
    if(k==='arrowdown')edit.row=(edit.row+1)%7
    if(k==='arrowleft'||k==='arrowright'){
     const index=(edit.bar*8+edit.col+(k==='arrowright'?1:15))%16
     edit.bar=floor(index/8);edit.col=index%8
    }
    explain()
   }else if(e.repeat)return true
   else if(k==='x'||k==='e'){edit.cursor=true;mark(edit.col,edit.row,true)}
   else if(k==='b')changeBar()
   else if(k===' ')preview()
   else if(k==='r')original()
   else if(k==='enter')stopEdit(true)
   else return false
   return true
  }
  const buttons=[]
  function draw(now){
   if(!document.hidden&&now-last>=32){
    t=s.calm?0:now/1000;last=now
    const x=portrait?w/2:w/2+221,y=portrait?h/2+182:h/2
    const k=portrait?.95:1
    const single=deck().length===1
    buttons.length=0
    // The set stands on the same lamplit bench as the other close-ups.
    const wood=Scene.art('worktop')
    rect(g,0,0,w,h,'#341a16')
    if(wood){
     const q=max(w/wood.width,h/wood.height)
     g.drawImage(wood,(w-wood.width*q)/2,(h-wood.height*q)/2,wood.width*q,wood.height*q)
     rect(g,0,0,w,h,'#210d0f9c')
    }
    if(edit){
     tickCue(now)
     arrangePad(ox,oy)
    }else transmitter(ox,oy)
    g.save();g.translate(x,y);g.scale(k,k)
    if(chart?.photo){
     // Upright, the case of the transmitter comes down to this line.
     if(!portrait)label(g,0,-150,'HOME CUT   /   '+String(chart.number).padStart(2,'0'),'#e8b879',15)
     const jacket=Records.cover(chart.id)
     g.save();g.rotate(-.034)
     rect(g,-57,-125,124,123,'#0a0b12aa')
     if(jacket)g.drawImage(jacket,-62,-130,124,124)
     g.restore()
     const name=Array.from(chart.title)
     if(name.length>18){
      const mid=Math.ceil(name.length/2)
      let at=mid
      for(let i=0;i<=mid;i++){
       const cut=[mid-i,mid+i].find(j=>name[j]===' '&&Math.max(j,name.length-j-1)<=21)
       if(cut!==undefined){at=cut;break}
      }
      const size=Math.max(at,name.length-at)>18?16:18
      label(g,0,16,name.slice(0,at).join('').trim(),'#fff2d3',size)
      label(g,0,36,name.slice(at).join('').trim(),'#fff2d3',size)
     }else label(g,0,16,chart.title,'#fff2d3',20)
     const reply=company(),under=name.length>18?60:47
     if(reply){
      label(g,0,under-2,reply.label,'#ffc887',14);label(g,0,under+15,reply.doing,'#ffc887',14)
     }else label(g,0,under,loading?'Cueing the needle…':onAir()?'Live across the valley · 94.7 FM':'Send this side across the valley.','#f3dcb8',14)
    }else{
    const offset=chart?36:0
    label(g,0,-84-offset,edit?'ARRANGE   /   94.7 FM':'RADIO   /   SUMMIT','#e2ac6e',14)
    label(g,0,-46-offset,chart?.name||'Cedar FM','#fff1d6',26)
    const lines=single?'Find a constellation at the telescope to make a song for the valley.':
     !chart?relayLog(s):company()?company().label+' '+company().doing+'.':onAir()?'Playing on 94.7 FM at home.':chart?.id==='northlight'?'Broadcast the northern lights across the valley.':'Send this song to the receiver at home.'
    if(edit){
     paragraph(g,0,-47,handWords('Tap or draw a melody. Tap a star again to lift it.'),29,'#f3dcb8')
     button(-71,11,126,'Bar '+(edit.bar+1)+' of 2',changeBar)
     button(71,11,126,edit.playing?'Stop':'Preview',preview)
     button(-71,66,126,'Original',original)
     button(71,66,126,'Save',()=>stopEdit(true),true)
     button(0,121,126,'Cancel',()=>stopEdit(false))
    }else{
     paragraph(g,0,-4-offset,lines,31,'#f3dcb8')
     if(chart)button(0,43,214,d.skyTakes?.[chart.id]?'Edit your take':'Arrange',arrange)
    }
    }
    function button(px,py,width,text,fn,orange){
     keycap(g,px,py,width,text,orange)
     buttons.push({x:x+px*k,y:y+py*k,width:width*k,fn})
    }
    if(!single&&!edit){
     button(-110,102,50,'‹',()=>select(-1))
     button(110,102,50,'›',()=>select(1))
    }
    if(!edit)button(0,102,148,single?'Telescope':company()?'Look out':chart?.photo?(onAir()?'Replay':'Broadcast'):onAir()?'On air':'Broadcast',action,true)
    g.restore()
   }
   raf=requestAnimationFrame(draw)
  }
  function pointer(e,tap){
   const r=canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height
   if(tap){
    const hit=buttons.find(b=>abs(x-b.x)<=b.width/2+4&&abs(y-b.y)<=29)
    if(hit){hit.fn();return}
    if(!edit&&abs(x-ox)<140&&abs(y-oy-50)<82){action();return}
   }
   if(edit){
    const col=floor((x-ox+119)/34),row=floor((y-oy+117)/32)
    if(col>=0&&col<8&&row>=0&&row<7){
     edit.cursor=false;mark(col,row,tap)
    }
    return
   }
  }
  canvas.onpointerdown=e=>{
   if(e.button!==0)return
   canvas.setPointerCapture(e.pointerId);down=e.pointerId
   pointer(e,true)
  }
  canvas.onpointermove=e=>{if(e.pointerId===down)pointer(e,false)}
  canvas.onpointercancel=canvas.onpointerup=()=>{down=null;if(edit)edit.stroke=null}
  function key(e){
   if(edit)return keyEdit(e)
   const k=e.key
   if(k.toLowerCase()==='a'&&chart){if(!e.repeat)arrange()}
   else if(k==='ArrowLeft'||k==='ArrowRight'){if(!e.repeat)select(k==='ArrowRight'?1:-1)}
   else if(k==='Enter'||k===' '){if(!e.repeat)action()}
   else return false
   return true
  }
  const observer=new ResizeObserver(resize)
  resize();announce();canvas.focus({preventScroll:true})
  observer.observe(host);draw(performance.now()+33)
  return {key,destroy(){closed=true;if(edit){cued=false;broadcast(s)}cancelAnimationFrame(raf);observer.disconnect()}}
 }
 // A few hours in the loft. During a time-lapse use the original two
 // matching light paintings; the dog curls up just behind the guardrail.
 function loft(host,s,api,fromLens){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  // The same finished paintings as the room, down to the plaid blanket.
  const [day,evening]=['summit','summit-night'].map(key=>
   RoomArt.plate(SceneRaster.prepare(api.art(key),1280,720),s,key))
  let w,h,buttons=[],raf,alive=true,start=0,before,last=0
  canvas.style.cssText='width:100%;height:100%;display:block;image-rendering:pixelated;cursor:pointer'
  canvas.tabIndex=0;canvas.setAttribute('role','application')
  canvas.setAttribute('aria-label',fromLens?'Enter or Space to wait for the stars.':'Sleeping loft. Space for the telescope after dusk. Enter to sleep until dawn.')
  host.appendChild(canvas)
  const resize=()=>{
   const r=host.getBoundingClientRect()
   if(!r.width||!r.height)return
   const k=min(r.width/368,r.height/270,1.5),fine=min(2,max(1,floor(k*(window.devicePixelRatio||1))))
   // Keep the controls in the same physical positions, but let the
   // enlarged scene use the detail in the room art and the dog's cel.
   w=round(r.width/k);h=round(r.height/k)
   canvas.width=w*fine;canvas.height=h*fine
   g.setTransform(fine,0,0,fine,0,0);g.imageSmoothingEnabled=false
   PanelType.fit(canvas,r.width)
  }
  function advance(dusk){
   if(start)return
   if(dusk&&night(s.minute)){open();return}
   before={...s}
   const until=dusk?1170:368
   if(s.minute>=until)ValleyDay.nextDay(s)
   s.minute=until
   s.rain=ValleyDay.at(s).rain
   api.save();api.fx('cloth');start=performance.now()
  }
  function open(){
   api.close()
   if(fromLens)api.show('Star finder',host=>telescope(host,s,api))
   else api.act('summitLens')
  }
  function frame(now){
   if(w&&h&&now-last>32){
    last=now
    const p=start?(s.calm?1:min(1,max(0,(now-start)/1850))):1
    if(start&&p===1){
     start=0
     if(night(s.minute)&&fromLens){open();return}
     if(!night(s.minute)){api.fx('bird',.35);api.close();return}
    }
    const light=p<.5?before:s,dark=night(light.minute)
    const q=start?Number(night(before.minute))*(1-p)+Number(night(s.minute))*p:Number(dark)
    const z=max(w/720,h/440,min(w/299,h/268)),y=min(0,(h-287*z)*.42)
    // A narrow screen can't hold the telescope and the bunk together.
    // Face the one that was asked for.
    const x=fromLens?min(0,max(w-955*z,w/2-700*z)):w-955*z
    g.save();g.translate(x,y);g.scale(z,z)
    g.drawImage(day,0,0,960,540);g.globalAlpha=q;g.drawImage(evening,0,0,960,540);g.globalAlpha=1
    // Keep the real lake and bridge behind the same physical telescope.
    // Change the valley light at the midpoint of the fade to black.
    under(g,light,null,s.calm?1:now/1000,dark,!dark&&light.minute<510)
    // Lift a strip of the rail back over the dog.
    g.fillStyle='#20111ca8';g.beginPath();g.ellipse(862,123,31,5,0,0,TAU);g.fill()
    Sprites.dog(g,862,124,{dir:'left',pose:'sleep',t:s.calm?1:now/1000})
    g.save();g.beginPath();g.rect(815,119,89,6);g.rect(834,121,7,39);g.rect(890,121,6,39);g.clip()
    g.drawImage(day,0,0,960,540);g.globalAlpha=q;g.drawImage(evening,0,0,960,540)
    g.restore()
    g.restore()
    rect(g,0,h-114,w,115,grad(g,0,h-114,0,h,'#07081000','#0e101ae8','#10131afb'))
    buttons=[]
    if(!start){
     label(g,w/2,h-77,dark?(s.rain>.32?'Rain on the tin roof.':'The sky is clear.'):fromLens?'The stars come out after dusk.':'A warm spot above the valley.','#ffe6bf',15)
     if(!fromLens){
      keycap(g,w/2+80,h-39,142,'Sleep to dawn')
      buttons.push([w/2+80,false])
     }
     const center=fromLens?w/2:w/2-80
     keycap(g,center,h-39,142,dark?'Telescope':'Wait for dusk',true)
     buttons.push([center,true])
    }else rect(g,0,0,w,h,'rgba(10,12,24,'+sin(p*PI)+')')
   }
   if(alive)raf=requestAnimationFrame(frame)
  }
  canvas.onpointerdown=e=>{
   const r=canvas.getBoundingClientRect()
   if(abs((e.clientY-r.top)*h/r.height-h+39)>27)return
   const b=buttons.find(([x])=>abs((e.clientX-r.left)*w/r.width-x)<76)
   if(b)advance(b[1])
  }
  const observer=new ResizeObserver(resize)
  resize();observer.observe(host);canvas.focus({preventScroll:true});frame(performance.now()+34)
  return {key(e){
   if(e.key!==' '&&e.key!=='Enter')return false
   if(!e.repeat)advance(fromLens||e.key===' ')
   return true
  },destroy(){alive=false;cancelAnimationFrame(raf);observer.disconnect()}}
 }
 // A tap leans into a particular view. Drag to scan the shore, or
 // sweep across the stars to play the glass harp after dusk.
 function vista(host,s,api){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  const echo=[]
  let w,h,k,base,off=0,center=355,alt=270,top=0,raf,anchor,previous=-1,last=0,lastNote=-100
  let train,replies=[],signal=0,zoom=1,goal=1
  const notes=[50,54,57,59,62,64,66,69,71,74,76,78]
  canvas.tabIndex=0;canvas.setAttribute('role','application')
  canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none;image-rendering:pixelated'
  canvas.setAttribute('aria-label','Mirror Lake. Tap or Enter to zoom, drag or use arrows to pan. H calls home. Ring the stars at night with 1 to 9 or a swipe.')
  host.appendChild(canvas)
  // A narrow screen can't hold both shores. Face whoever is playing.
  const first=guest(s)
  if(first&&!first.solo)center=Neighbors.people[first.who].x
  function resize(){
   const r=host.getBoundingClientRect(),ratio=max(.28,min(3.3,r.width/max(1,r.height)))
   w=canvas.width=round(720*ratio);h=canvas.height=720
   k=base=max(w/960,h/540);g.imageSmoothingEnabled=false
  }
  function ring(index){
   const now=performance.now()
   if(now-lastNote<57)return
   lastNote=now;previous=index
   const x=50+78*index
   echo.push({x,y:93+32*sin(index*1.65),at:now})
   // A small struck-glass voice running through the same music fader
   // and recorder input as the other instruments.
   const c=window.Sound?.ctx,bus=window.Sound?.musicBus
   if(!c||!bus||!c.createOscillator||s.muted){api.note(notes[index],.58,'guitar');return}
   const hz=440*2**((notes[index]-69)/12)
   for(const [ratio,amp,decay] of [[1,.086,.62],[2.003,.034,.27],[3.51,.011,.17]]){
    const o=c.createOscillator(),a=c.createGain(),t=c.currentTime
    o.frequency.value=hz*ratio;a.gain.value=0
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(amp,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+decay*6)
    o.connect(a);a.connect(bus);o.onended=()=>{o.disconnect();a.disconnect()}
    o.start(t);o.stop(t+decay*6+.1)
   }
  }
  function clamped(x){return max(0,min(11,round((x-50)/78)))}
  function point(e){
   const r=canvas.getBoundingClientRect()
   return [(e.clientX-r.left)/r.width*w/k,(e.clientY-r.top)/r.height*h/k]
  }
  function look(x,y){
   const nearHome=abs(x-home.x)<100&&abs(y-home.y)<45
   const caller=Neighbors.people[guest(s)?.who]
   lean(!!caller&&goal<=1&&hypot(x-caller.x,y-caller.y)<60)
   if(nearHome){
    const call=s.discover.lineCall||'H'
    replies=window.CedarLift.signature(call)
    signal=performance.now()
   }
   if(Number.isFinite(train)&&abs(x-train)<79&&abs(y-378)<31)api.fx('train',.50)
   if(goal>1){
    goal=1
   }else{
    goal=nearHome?min(1.97,max(1.04,w/base/238)):1.97
    center=nearHome?home.x:x;alt=nearHome?home.y:y
   }
   api.fx('cloth',.25)
  }
  canvas.onpointerdown=e=>{
   if(e.button!==0)return
   canvas.setPointerCapture(e.pointerId)
   const [x,y]=point(e)
   anchor={x,y,cx:center,cy:alt,pan:!night(s.minute)||y+top>199,id:e.pointerId,moved:false}
   if(!anchor.pan)ring(clamped(x+off))
  }
  canvas.onpointermove=e=>{
   if(!anchor||anchor.id!==e.pointerId)return
   const [x,y]=point(e)
   if(anchor.pan){
    if(hypot(x-anchor.x,y-anchor.y)*k>7)anchor.moved=true
    center=anchor.cx+anchor.x-x;alt=anchor.cy+anchor.y-y
   }else if(clamped(x+off)!==previous)ring(clamped(x+off))
  }
  canvas.onpointerup=e=>{
   if(anchor?.id!==e.pointerId)return
   const [x,y]=point(e)
   if(anchor.pan&&!anchor.moved)look(x+off,y+top)
   anchor=null
  }
  canvas.onpointercancel=()=>anchor=null
  function key(e){
   if(/^\d$/.test(e.key)&&night(s.minute)){
    if(!e.repeat)ring(e.key==='0'?9:+e.key-1)
   }else if(e.key==='ArrowRight'||e.key==='ArrowLeft')center+=e.key==='ArrowRight'?50:-50
   else if(e.key==='ArrowUp'||e.key==='ArrowDown')alt+=e.key==='ArrowDown'?45:-45
   else if(e.key==='Enter'||e.key===' '){if(!e.repeat)look(center,alt)}
   else if(e.key.toLowerCase()==='h'){if(!e.repeat)look(home.x,home.y)}
   else return false
   return true
  }
  function draw(now){
   if(!document.hidden&&now-last>=35){
    last=now
    const dark=night(s.minute),t=s.calm?0:valleyClock
    const litSky=dark&&lit(s)
    zoom=s.calm?goal:zoom+(goal-zoom)*.28
    if(abs(zoom-goal)<.006)zoom=goal
    k=base*zoom
    const half=w/k/2,height=h/k/2
    const cx=max(half,min(960-half,center)),cy=max(height,min(540-height,alt))
    if(zoom===goal){center=cx;alt=cy}
    off=cx-half;top=cy-height
    g.setTransform(k,0,0,k,-round(off*k),-round(top*k))
    let pulse=0
    for(const note of replies){
     const age=(now-signal)/1000-note.time
     if(age>=0&&!note.heard){note.heard=true;window.CedarLift.ring(api,note.mark,.6)}
     if(age>=0)pulse=max(pulse,1-age/(note.mark==='-'?.29:.13))
    }
    train=horizon(g,s,t,dark,off,max(replyLevel(s),s.calm?0:pulse))
    const starlight=dark?1:WeatherArt.hour(s).night**1.4
    if(starlight>.02){
     // Rain cloud hides the sky. The nine stars to ring still show through it.
     g.globalAlpha=(1-.6*s.rain)*starlight
     notes.forEach((v,i)=>{
     const x=50+i*78,y=round(93+32*sin(i*1.65))
     halo(g,x,y,8,'#81d1ff5c')
     star(g,x,y,3+sin(t*2+i),'#e9f4ff')
    })
    g.globalAlpha=1
    for(const e of echo){
     const q=max(0,(now-e.at)/1700)
     if(q>=1)continue
     const r=s.calm?28:11+q*84
     halo(g,e.x,e.y,r,'#aaffdd99',1-q)
     g.globalAlpha=1-q
     star(g,e.x,e.y,9,'#edffba')
     if(litSky&&!s.calm){
      const beam=grad(g,e.x,0,e.x,200,'#91eaff00','#97fff3a3','#7399ff00')
      g.globalCompositeOperation='screen'
      g.globalAlpha=(1-q)**2*.55
      const reach=40+18*sin(e.x)
      path(g,[[e.x-reach,0],[e.x+reach,192]],beam,6)
      g.globalCompositeOperation='source-over'
      g.globalAlpha=1-q
     }
     if(!s.calm)for(let j=0;j<10;j++){
      const a=TAU*j/10
      dot(g,e.x+cos(a)*r*.62,e.y+sin(a)*r*.62,2,'#efffee')
     }
     g.globalAlpha=1
    }
    }
    while(echo[0]&&now-echo[0].at>1700)echo.shift()
   }
   raf=requestAnimationFrame(draw)
  }
  const observer=new ResizeObserver(resize)
  resize();observer.observe(host);canvas.focus({preventScroll:true});draw(performance.now()+34)
  return {key,destroy(){lean(false);cancelAnimationFrame(raf);observer.disconnect()}}
 }
 function relayLog(s){
  const r=s.look||{}
  if(r.lights)return 'The lookout’s four stars are now in the telescope. Tune to Northlight.'
  if(r.echo)return 'Try the binoculars at home. Find the west lookout after dark at 12×.'
  if(r.relay)return 'The guitar at home knows this signal. Play D, Bm7, G, A.'
  return 'An inscription. Find tower 04 at 12× with the binoculars back home.'
 }
 function items(s,A){
  if(s.room!=='summit')return
  A('summitRide','Ride the gondola',0,49,111,246,60,307,'up')
  A('summitRadio','Transmitter',118,98,210,191,230,313,'up')
  A('summitView','Look down at home',335,46,279,216,469,301,'up')
  A('summitLog','Read station chart',166,52,97,57,164,304,'up')
  A('summitLens','Telescope',620,88,141,212,695,315,'up')
  A('summitLoft','Sleeping loft',772,79,187,116,824,322,'up')
  A('summitLadder','Climb to the loft',793,182,55,108,824,322,'up')
 }
 function use(id,s,api){
  if(s.room!=='summit')return false
  switch(id){
   case 'summitRide':if(!window.Upperline?.board(s,api))window.CedarLift.ride(s,api);break
   case 'summitRadio':
    api.fx('click')
    api.show('Transmitter',host=>radioDesk(host,s,api));break
   case 'summitLog':
    api.fx('cloth',.52)
    api.toast(relayLog(s),5000)
    break
   case 'summitView':
    api.hold('stand',1.5)
    api.dog(420,301)
    api.show('Mirror Lake',host=>vista(host,s,api))
    if(night(s.minute)){
     if(lit(s)&&!s.discover.harp){
      api.toast('The stars sing when you touch them.',3000)
      s.discover.harp=true;api.save()
     }
    }
    break
   case 'summitLens':
    if(night(s.minute))api.show('Star finder',host=>telescope(host,s,api))
    else api.show('Waiting for the stars',host=>loft(host,s,api,true))
    break
   case 'summitLadder':case 'summitLoft':
    api.fx('cloth');api.show('Sleeping loft',host=>loft(host,s,api,false));break
   default:return false
  }
  return true
 }
 window.Summit={ahead,title,onAir,guest,transcribe,horizon,home,reply,clock,remote}
 Discover.add({
  rooms:{summit:{title:'Summit observatory',art:'summit',lights:['summit','summit','summit-night'],
   needs:['summit','summit-night','summit-stars','valley','station','inlet-sky','deck'],outside:false,
   bounds:[32,297,922,509,[779,277,961,301]],arrival:[85,333,'right']}},
  items,use,under,
  edge(s,api,dx,dy){
   if(s.room==='summit'&&dx<0&&s.p.x<39&&s.p.y<355){
    api.act('summitRide');return true
   }
  },
  tick:broadcast
 })
})()
