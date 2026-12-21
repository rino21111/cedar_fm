// Short, local sounds between the continuous beds in audio.js. Everything
// here goes through Outdoors, including the distant replies and reflections.
window.CedarPlaces=(()=>{
 'use strict'
 const rate=22050,TAU=Math.PI*2
 const wave=t=>Math.sin(TAU*t)
 const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 const range=(lo,hi)=>lo+(hi-lo)*Math.random()
 const decay=(t,k)=>Math.exp(-t/k)
 const lake={lake:282,camp:94,island:149,boathouse:526}
 const forest={yard:262,trail:860,meadow:374,fork:535}
 const mountain={saddle:1065,crag:654,ravine:1183,highwire:808,timberline:544,icefall:865,crest:401}
 const listening={lake:'lake',camp:'camp',island:'island',boathouse:'offshore',yard:'yard',meadow:'meadow'}
 function create({ctx,ambience}){
  const bank=new Map(),active=new Set(),heard=new Map()
  let room,next,lastX,lastY,voiceAt=0,lastCaption=-20,lastCrossing=-1,onBridge=false
  // A few short, mono material recordings, made lazily and reused at
  // slightly different speeds. No oscillator runs between encounters.
  function material(id,secs,fn){
   if(bank.has(id))return bank.get(id)
   const b=ctx.createBuffer(1,Math.round(rate*secs),rate),a=b.getChannelData(0)
   for(let i=0;i<a.length;i++){
    a[i]=fn(i/rate,range(-1,1))*Math.min(1,i/6,(a.length-1-i)/135)
   }
   bank.set(id,b)
   return b
  }
  // Keep each source fixed in the world during movement, including
  // sounds still to arrive. The room clock updates the listener at 10 Hz.
  function locate(v,s,first){
   const dx=v.x-s.x,dist=Math.hypot(dx,(s.y-v.y)*1.5)/v.radius
   const near=1/(1+dist*dist)
   const move=(param,value)=>{
    if(!param)return
    if(first)param.value=value
    else param.setTargetAtTime(value,ctx.currentTime,.065)
   }
   move(v.gain.gain,v.level*(.09+.91*near))
   move(v.pan.pan,clip(dx/505,-.88,.88))
   move(v.filter.frequency,860+near*v.bright)
  }
  function play(s,b,x,level,pitch=1,delay=0,radius=454,y=367,bright=7450){
   const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
   const pan=ctx.createStereoPanner?.()||ctx.createGain()
   const v={source,gain,pan,filter,x,y,radius,level,bright}
   filter.Q.value=-2
   source.buffer=b
   source.playbackRate.value=pitch
   locate(v,s,true)
   source.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(ambience)
   source.onended=()=>{
    active.delete(v)
    for(const n of [source,filter,gain,pan])n.disconnect()
   }
   active.add(v)
   source.start(ctx.currentTime+.01+delay)
  }
  function leave(){
   const t=ctx.currentTime
   for(const v of active){
    v.gain.gain.setTargetAtTime(0,t,.008)
    v.source.stop(t+.05)
   }
   active.clear()
   onBridge=false
  }
  function lensOpen(){
   const modal=window.UI?.modal
   return modal?.open&&['journal','birding','look'].includes(modal.dataset.type)
  }
  function caption(s,line){
   if(s.volume>0&&ctx.currentTime>lastCaption+14&&!lensOpen()){
    s.caption?.(line)
    lastCaption=ctx.currentTime
   }
  }
  // Read the same visit and pose as the binoculars. A diving loon and
  // a bird still crossing to its perch are silent. The glasses play
  // their own close-up cue, so leave space for it when the lens is up.
  function visitor(s,now){
   const site=listening[room]
   if(!site||now<voiceAt||s.rain>.5||!window.Sound?.fieldCall||!window.CedarHabitat?.frames)return
   const v=window.BirdVisits?.now(site,s)
   if(!v||v.age<2.1||v.age>6||v.left<2.1||heard.get(site)===v.serial)return
   const id=window.CedarBirds?.birds[v.visit.i]?.id
   if(id!=='loon'&&id!=='pileated')return
   if(id==='pileated'&&v.age<3.86)return
   const f=window.CedarHabitat.frames(site,s,{air:s.air})[0]
   if(!f||f.hidden||f.hunt||f.air||id==='loon'&&f.pose!=='rest')return
   heard.set(site,v.serial)
   voiceAt=now+18
   const loon=id==='loon',width=window.CedarHabitat.sites[site].width||1672
   const fraction=f.x/width
   const x=room==='yard'?640*(1-fraction):960*fraction
   const quiet=room==='boathouse'?.43:1
   window.Sound.fieldCall(id,(b,g,p=1,t=0)=>play(s,b,x,g*quiet*(loon?.51:.72),p,t,690,307,4600))
   const twilight=s.minute<493||s.minute>1040
   if(loon&&twilight&&s.rain<.18){
    // A bird beyond the opposite bank answers in a lower register.
    const back=x>480?-82:1042
    window.Sound.fieldCall(id,(b,g,p=1,t=0)=>play(s,b,back,g*quiet*.29,p*.88,t+2.58,880,242,1250))
    caption(s,'Loons call across the water')
   }else caption(s,loon?'A loon calls':'A woodpecker drums')
   next=Math.max(next,now+(loon?6:3))
  }
  // A rough, pulsing throat note followed by the lower reply.
  function frogs(s,x){
   let p=0
   const croak=material('treeFrog',.212,(t,w)=>{
    const a=clip(t*40)*clip((.20-t)*14)
    p+=(906+184*wave(1.8*t)+112*w+41*wave(48*t))/rate
    return (.38*wave(p)+.56*wave(2*p)+.13*wave(3*p)+.14*w)*a*(.61+.39*wave(44*t))
   })
   const bend=range(.92,1.065)
   for(let i=0;i<3;i++){
    const at=i*.615+range(.02,.085),v=i===2?.015:.026
    play(s,croak,x,v,bend,at,480)
    play(s,croak,x,v*.88,bend*.86,at+.168,480)
   }
   if(Math.random()<.49)play(s,croak,954-x,.013,1.18,2.07,620)
   caption(s,'Tree frogs calling')
  }
  // The air cavity under a wharf answers the wave a fraction after the
  // slap. Step ashore and the bright, close sound falls away first.
  function pilings(s,x,wet){
   let body=0,foam=0
   const surge=material('pile',.82,(t,w)=>{
    body+=.096*(w-body);foam+=.46*(w-foam)
    const rush=clip(t*20)*decay(t,.185)
    return (1.68*body+.47*foam*decay(t,.067)+.22*wave(104*t+86*t*t))*rush
   })
   const hollow=material('hull',.36,(t,w)=>
    (.49*wave(126*t)+.28*wave(224*t)+.20*wave(491*t)+w*decay(t,.009))*decay(t,.069))
   const slip=room==='boathouse',y=slip?358:room==='lake'?278:380
   const p=range(.81,1.18),v=(s.air?.still ? .045 : .088)+wet*.03
   play(s,surge,x-46,v,p,0,288,y)
   play(s,hollow,x+25,slip?.057:.031,p*.94,.123,282,y)
   play(s,surge,x+46,v*.63,p*.87,.285,284,y)
   if(slip){
    play(s,hollow,840,.014,p*.935,.175,544,y,1610)
    play(s,surge,176,.023,p,.266,562,y,1690)
   }
  }
  // Flexing wood sticks and slips in a train of increasingly close
  // pulses. The same material can carry the strain of a bridge plank.
  function tension(s,x,bridge){
   let p=0,friction=0
   const wood=material('strain',1.04,(t,w)=>{
    friction+=.012*(w-friction)
    const pull=clip(t*2.8)*clip((1-t)*1.62)
    p+=(151+58*pull+91*friction+2.7*wave(5*t))/rate
    const grain=.23+.77*Math.pow(.5+.5*wave(11*t+10*t*t+friction),4)
    return pull*grain*(wave(p)+.39*wave(p*2.058)+.29*wave(p*3.81)+.24*w)
   })
   const pitch=range(.86,1.08)*(bridge?.72:1)
   play(s,wood,x,bridge?.036:.025,pitch,0,518)
   if(bridge){
    const cable=material('bridge',1.34,(t,w)=>
     (wave(83*t)+.6*wave(167*t)+.34*wave(336*t)+w*decay(t,.015))*clip(t*46)*decay(t,.29))
    play(s,cable,x+94,.022,pitch*1.33,.51,685)
    caption(s,'A cable takes the strain')
   }
  }
  function woodland(s,x,wet){
   // Drops fall from high branches onto the broad leaves below. Some of
   // that water falls again, closer and with much less force.
   if(wet>.11||s.air?.dew>.12){
    const fern=material('leafDrop',.175,(t,w)=>
     (wave(623*t+4510*t*t)+.28*wave(1043*t)+.68*w)*decay(t,.015)+
      (.23*wave(171*t)+.13*w)*decay(t,.039))
    for(let i=0;i<4;i++){
     const u=x+range(-138,132),at=i*range(.29,.48)
     play(s,fern,u,.047,range(.65,1.31),at)
     play(s,fern,u+41,.028,range(1.11,1.63),at+.17)
    }
   }else if(room==='meadow'&&s.minute>446&&s.minute<1034&&!(s.air?.cold>.34)){
    // A bumblebee dips several times into a flower head, then takes off.
    let p=0
    const wings=material('bee',1.23,(t,w)=>{
     const u=wave(.64*t)
     p+=(192+23*u+4*wave(11*t)+14*w)/rate
     return (.39*wave(p)+.58*wave(2*p)+.48*wave(3*p)+.14*w)*
       clip(t*4)*clip((1.23-t)*3.3)*(.61+.32*u+.07*wave(5*t))
    })
    play(s,wings,x,.015,range(.91,1.08),0,236)
    play(s,wings,x+275,.011,range(.94,1.13),1.065,219)
   }else tension(s,x,false)
  }
  function ice(s,x){
   // Short waves in an ice sheet arrive first. Low frequencies trail the
   // fracture, then return from the opposite wall of the grotto.
   const crack=material('floe',.94,(t,w)=>{
    const ripple=88*t+133*Math.log1p(18*t)
    return (.56*wave(ripple)+.14*wave(1.82*ripple)+w*decay(t,.008))*decay(t,.091)+
      (.51*wave(82*t)+.26*wave(196*t)+.08*w)*clip(t*35)*decay(t,.21)
   })
   const pitch=range(.76,1.08)
   play(s,crack,x,.067,pitch,0,766)
   play(s,crack,1620-x,.026,pitch,.097,854,370,2690)
   play(s,crack,x,.014,pitch,.218,862,370,1650)
   play(s,crack,1620-x,.009,pitch,.328,965,370,985)
   caption(s,'Ice creaks across the pool')
  }
  function scree(s,x){
   const chip=material('shale',.19,(t,w)=>
    (.72*w+.45*wave(2384*t))*decay(t,.008)+
    (.53*wave(668*t)+.29*wave(913*t)+.34*wave(291*t))*decay(t,.036))
   const sign=x>790?-1:1,crag=room==='crag'
   const hops=4+Math.floor(range(0,6)),y=crag?s.y-140:355
   let at=.03
   for(let i=0;i<hops;i++){
    const speed=range(.56,1.22),level=range(.045,.094)*(1-i/hops*.77)
    const u=x+sign*(i*42+range(-26,26))
    play(s,chip,u,level,speed,at,603,y+i*29)
    if(i%2===0)play(s,chip,751-u*.27,level*.37,speed,at+.21,922,y,1140)
    at+=range(.09,.31)*(1-i/hops*.66)
   }
   caption(s,'Loose stones scatter')
  }
  function update(s){
   const now=ctx.currentTime
   const live=!s.paused&&!s.muted&&s.ambience>0&&!document.hidden&&ctx.state==='running'
   if(!live||room!==s.room){
    leave()
    room=live?s.room:null
    if(live)next=now+range(1.4,3.8)
   }
   if(!live)return
   const shore=lake[room],trees=forest[room],rock=mountain[room]
   if(!shore&&!trees&&!rock)return
   if(lastX!==s.x||lastY!==s.y){
    for(const v of active)locate(v,s,false)
    lastX=s.x;lastY=s.y
   }
   const wet=s.rain||0
   if(lensOpen())voiceAt=now+9
   visitor(s,now)
   if(room==='highwire'){
    const onSpan=Math.abs(s.x-rock)<360
    if(onSpan&&!onBridge&&now>lastCrossing){
     tension(s,rock,true)
     lastCrossing=now+11
    }
    onBridge=onSpan
    return
   }
   if(now<next)return
   const air=s.air||{},dry=wet<.42
   const dusk=s.minute>1070||s.minute<386
   const damp=air.dew>.06||wet>.025&&wet<.41||air.kind==='fair'&&s.minute>=981
   if(shore){
    if(dry&&damp&&dusk&&room!=='boathouse'&&Math.random()<.62){
     frogs(s,room==='lake'?614:shore+149)
     next=now+range(12,24)
    }else{
     if(room==='boathouse'&&Math.random()<.39)tension(s,shore,false)
     else pilings(s,shore,wet)
     next=now+range(3,7.6)+(air.still?3:0)
    }
   }else if(trees){
    if(room==='meadow'&&damp&&dry&&dusk)frogs(s,757)
    else woodland(s,trees+range(-127,178),wet)
    next=now+range(7,17)/(1+wet)
   }else if(room==='icefall'){
    ice(s,rock+range(-576,560))
    next=now+range(12,24)
   }else if(room==='timberline'){
    pilings(s,rock+range(-75,225),wet)
    next=now+range(7,14)
   }else{
    // A rare trickle of stones. Leave long quiet stretches between falls.
    const wind=window.AlpineAir?.sound()?.wind??air.wind??.4
    if(Math.random()<.17+.41*wind)scree(s,rock)
    next=now+range(10,24)
   }
  }
  return {update}
 }
 return {create}
})()
