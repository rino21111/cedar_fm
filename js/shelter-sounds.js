// Sounds close enough to locate by walking. The broad wind, rain, passing
// train and individual rail joints already play in audio.js and line.js.
window.CedarShelter=(()=>{
 'use strict'
 const {sin,PI,exp,min,max,abs,hypot}=Math
 const unit=x=>max(0,min(1,x))
 const between=(l,h)=>l+Math.random()*(h-l)
 const sr=22050
 const rooms=new Set(['bed','kitchen','music','deck','glasshouse','carriage','halt','shed','gameroom','basement','lodge'])

 // Brief contact followed by the resonant modes of each material. Glass has
 // a hard first edge, wood absorbs the high frequencies in a few milliseconds.
 function impact(write,strike,modes){
  write((t,w)=>w*strike*exp(-t*640))
  for(const [hz,amplitude,life] of modes){
   // Advance the damped sine by one sample without repeated trig per frame.
   const r=exp(-1/(life*sr)),step=2*PI*hz/sr,a=2*r*Math.cos(step),b=r*r
   let v=0,last=-amplitude*sin(step)/r
   write(()=>{
    const sample=v
    v=a*v-b*last
    last=sample
    return sample
   })
  }
 }
 function soundBank(ctx){
  const cache=new Map()
  function make(key,seconds,paint){
   if(cache.has(key))return cache.get(key)
   const b=ctx.createBuffer(1,Math.round(seconds*sr),sr),out=b.getChannelData(0)
   const write=fn=>{
    if(fn.length===0){for(let i=0;i<out.length;i++)out[i]+=fn()}
    else for(let i=0;i<out.length;i++)out[i]+=fn(i/sr,Math.random()*2-1)
   }
   paint(write)
   for(let i=0;i<out.length;i++)out[i]*=min(1,i/6,(out.length-1-i)/105)
   cache.set(key,b)
   return b
  }
  return {
   pane:()=>make('pane',.13,write=>impact(write,.56,[[516,.34,.014],[1253,.29,.009],[2874,.16,.006]])),
   roof:()=>make('roof',.145,write=>impact(write,.37,[[146,.52,.027],[268,.28,.019],[623,.32,.013],[1354,.19,.008]])),
   gutter:()=>make('gutter',.24,write=>impact(write,.31,[[384,.28,.04],[878,.32,.02],[1682,.34,.016],[3017,.17,.012]])),
   joist:()=>make('joist',.28,write=>impact(write,.42,[[119,.39,.045],[201,.17,.023],[334,.22,.028],[717,.09,.011]])),
   // A meandering succession of trapped bubbles in the Glasshouse pool.
   spring:()=>make('spring',.23,write=>write((t,w)=>
    .48*sin(PI*2*(790*t+4810*t*t))*exp(-t*62)+.31*w*exp(-t*121))),
   // Sleepy exhale. The pitch sinks as the little breath runs out of air.
   sigh:()=>make('sigh',.98,write=>{
    let breath=0
    write((t,w)=>{
     breath+=.18*(w-breath)
     const p=2*PI*(216*t-61*t*t+.11*sin(13*t))
     const voice=.52*sin(p)+.33*sin(2*p)+.08*sin(3*p)
     return min(1,t/.07)*exp(-t*3.8)*(breath*(1+.14*sin(t*94))+voice*exp(-t*4.2))
    })
   }),
   // Mechanical relay closing, then the softly beating hum of the compressor.
   relay:()=>make('relay',.14,write=>impact(write,.58,[[488,.35,.016],[1103,.23,.009]])),
   fridge:()=>make('fridge',1,write=>{
    let low=0
    write((t,w)=>{
     low+=.024*(w-low)
     return .41*sin(120*PI*t)+.28*sin(240*PI*t)+.16*sin(236*PI*t)+low*1.15
    })
   }),
   // A tap of the valve just before the visible steam at Hollow Halt.
   air:()=>make('air',1.54,write=>{
    let a=0,b=0
    write((t,w)=>{
     a+=.68*(w-a);b+=.115*(a-b)
     return (a-b)*(1+.2*sin(31*t))*min(1,t/.035)*exp(-t*2.95)
    })
   }),
   // Two broad noise bands, one in the floor and the other at the windows.
   rumble:()=>make('rumble',2.19,write=>{
    let a=0,b=0
    write((t,w)=>{
     a+=.055*(w-a);b+=.011*(a-b)
     return 1.41*(a-b)
    })
   }),
   draft:()=>make('draft',1.63,write=>{
    let a=0,b=0
    write((t,w)=>{
     a+=.35*(w-a);b+=.05*(a-b)
     return a-b
    })
   }),
   brakes:()=>make('brakes',1.47,write=>{
    let rough=0
    write((t,w)=>{
     rough+=.22*(w-rough)
     const ph=2*PI*(676*t-83*t*t+.18*sin(36*t))
     const edge=(.29+rough*.55)*sin(ph)+.16*sin(1.714*ph)
     return (edge+rough)*(.54+.33*sin(19*t)+.13*sin(t*42))*sin(PI*t/1.47)**2
    })
   })
  }
 }
 function create({ctx,ambience}){
  const bank=soundBank(ctx)
  let room=null,bus,now,listener,nextRain,nextHouse,nextDog,nextPool,drive,wind,previousRide,captionAt=0
  let lastRoom=null
  let voices
  // Track long sounds and queued clusters too. A rapid out-and-back must
  // never reopen a live route to a sound from the previous visit.
  function leave(){
   if(!room)return
   room=null
   bus.gain.setTargetAtTime(0,now,.009)
   if(!voices.size)bus.disconnect()
   for(const voice of voices)voice.src.stop(now+.047)
   drive=wind=previousRide=null
  }
  function locate(v,x,y,reach,level,rate,glide){
   const dx=x-listener.x,d=hypot(dx,y-listener.y)
   const target=(param,value)=>{
    if(glide)param.setTargetAtTime(value,now,glide)
    else param.value=value
   }
   target(v.g.gain,level/(1+(d/reach)**2))
   if(v.pan)target(v.pan.pan,.85*dx/hypot(dx,245))
   target(v.src.playbackRate,rate)
  }
  function hit(buffer,x,y,reach,level,rate=1,delay=0,loop=false){
   const src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner?.()
   src.buffer=buffer;src.loop=loop
   const voice={src,g,pan}
   locate(voice,x,y,reach,level,rate)
   src.connect(g)
   const route=bus,active=voices
   if(pan){g.connect(pan);pan.connect(bus)}
   else g.connect(bus)
   voices.add(voice)
   src.onended=()=>{
    active.delete(voice)
    if(!active.size&&(!room||route!==bus))route.disconnect()
    src.disconnect();g.disconnect();pan?.disconnect()
   }
   src.start(now+delay)
   return voice
  }
  function caption(text){
   if(now>=captionAt&&listener.volume>0){
    listener.caption?.(text)
    captionAt=now+13
   }
  }
  function enter(){
   room=listener.room
   bus=ctx.createGain()
   voices=new Set()
   bus.connect(ambience)
   nextRain=now
   nextHouse=now+between(1.2,4.3)
   nextPool=now+between(.5,1.9)
   nextDog=now+between(2.5,7)
   if(room==='carriage'){
    drive=hit(bank.rumble(),480,440,710,0,1,0,true)
    wind=hit(bank.draft(),480,220,620,0,1,0,true)
   }
   if(room==='halt'&&listener.nightLine&&lastRoom!=='halt'&&lastRoom!=='carriage'){
    hit(bank.relay(),584,330,420,.038,.7,.5)
    hit(bank.air(),584,330,420,.062,1,.55)
   }
  }
  // Individual impacts sit over the stereo wash of rain. Follow the eave
  // along the deck. Inside, resolve the pane or the opening the player chose.
  function rain(s,wet){
   if(wet<.045||now<nextRain)return
   nextRain=now+between(.22,.48)/(.38+wet)
   const level=Math.sqrt(wet)
   const deck=room==='deck',glass=room==='glasshouse',bed=room==='bed'
   const roof=deck||room==='halt'||room==='shed'
   const fabric=bed?window.Linen?.shade()||0:0
   const door=room==='kitchen'?115:480
   const gust=unit(s.air?.wind??.42)
   const count=1+Math.floor(wet*between(2,5+2*gust))
   for(let j=0;j<count;j++){
    const delay=between(0,.19),rate=between(.79,1.29),amp=level*between(.45,1)
    if(roof){
     hit(bank.roof(),deck?min(1885,max(20,s.x+between(-470,470))):between(50,900),368,344,.115*amp,rate,delay)
    }else if(glass){
     hit(bank.pane(),between(50,910),370,480,.136*amp,rate*1.19,delay)
    }else if(s.open){
     hit(bank.roof(),door+between(-71,71),210,261,.094*amp,rate,delay)
    }else{
     const x=room==='kitchen'?between(437,640):between(310,695)
     hit(bank.pane(),x,197,213,.065*amp*(1-.7*fabric),rate*(1-.23*fabric),delay)
    }
   }
   if(deck||glass||s.open){
    const x=deck?(s.x<930?79:1784):glass?241:door
    hit(bank.gutter(),x,340,232,level*.086,between(.75,1.18),between(.13,.32))
   }
  }
  function house(s,wet){
   if(now<nextHouse)return
   const night=s.minute<325||s.minute>1110
   nextHouse=now+between(8,21)*(night?.82:1)
   if(room==='kitchen'){
    if(!drive)drive=hit(bank.fridge(),256,244,184,0,1,0,true)
    drive.running=!drive.running
    hit(bank.relay(),256,244,202,.031,drive.running?.83:.71)
    return
   }
   if(room==='music'&&s.source!=='off')return
   const x=room==='deck'?(Math.random()<.5?317:1615):between(48,900)
   const amount=between(.018,.036)*(1+wet*.35+(s.air?.wind||0)*.4)
   // Two short slips in a loaded timber separated by a little settling.
   hit(bank.joist(),x,338,446,amount,between(.73,.94))
   hit(bank.joist(),x+15,338,446,amount*.56,between(1,1.5),between(.053,.2))
  }
  function greenhouse(s){
   if(now<nextPool)return
   nextPool=now+between(1.6,4.7)
   for(let i=0;i<4;i++)
    hit(bank.spring(),between(311,444),361,242,between(.021,.05),between(.58,.99),i*between(.035,.137))
   if(!s.glassFlow)return
   for(let i=0;i<3;i++)
    hit(bank.gutter(),692+49*i,371,180,.037,1+i*.24,.69+i*.174)
  }
  function coach(s){
   // Same 32-second journey, 5-second ramps and 6300-unit track as line.js.
   const t=s.lineProgress
   const speed=unit(min(t,32-t)/5)
   const pos=t<5?t*t/10:t>27?27-(32-t)**2/10:t-2.5
   const x=(s.returnTrain?27-pos:pos)*6300/27+s.x
   const tunnel=unit(min(x-3990,5400-x)/156)
   const bridge=unit(min(x-2450,3628-x)/140)
   locate(drive,480,440,780,speed*(.059+.042*bridge+.037*tunnel),.53+.61*speed,.091)
   locate(wind,s.returnTrain?90:870,231,730,speed*(.011+.033*tunnel),.65+.43*speed,.09)
   if(previousRide!=null){
    if(previousRide<29.4&&t>=29.4)hit(bank.brakes(),641,436,713,.034,between(.89,1.13))
    if(previousRide<31.5&&t>=31.5)hit(bank.air(),s.returnTrain?91:865,400,655,.032,.76)
   }
   previousRide=t
  }
  function update(s){
   now=ctx.currentTime
   if(!rooms.has(s.room)||s.paused||s.muted||document.hidden||ctx.state!=='running'||!s.ambience||
      s.room==='carriage'&&!Number.isFinite(s.lineProgress)){
    leave()
    lastRoom=s.room
    return
   }
   listener=s
   if(room!==s.room){leave();enter()}
   lastRoom=s.room
   if(room==='carriage'){coach(s);return}
   const wet=unit(s.rain||0)
   if(!['basement','gameroom','lodge'].includes(room))rain(s,wet)
   if(room==='glasshouse'){greenhouse(s);return}
   house(s,wet)
   if(room==='kitchen'&&drive)locate(drive,256,244,184,drive.running?.012:0,1,.19)
   if(now>=nextDog&&Number.isFinite(s.napX)){
    hit(bank.sigh(),s.napX,336,187,.062,between(.92,1.07))
    if(abs(s.napX-s.x)<155)caption('A little sigh in his sleep')
    nextDog=now+between(17,39)
   }
  }
  return {update}
 }
 return {create}
})()
