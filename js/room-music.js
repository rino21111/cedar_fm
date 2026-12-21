/* Look up and play. The same physical instruments, clock, patch and
   recordings as the close-ups. Only the hands and the view change. */
window.RoomMusic=(()=>{
 'use strict'
 const titles={guitar:'Parlor guitar',keys:'Modular synth',sax:'Tenor saxophone',
  beat:'Cedar 808',piano:'Camp piano',organ:'Water organ'}
 const rooms=new Set(['music','kitchen','bed','deck','basement','gameroom'])
 const house=room=>rooms.has(room)
 const portable=(s,kind)=>house(s.room)&&(kind==='guitar'||kind==='sax'&&!!s.discover?.instruments?.sax)
 const carrying=()=>!!person?.portable
 let changing,person
 function swap(kind,fn){
  // UI.show unmounts the previous view synchronously. Only carry the
  // active phrase across that handoff, never across an ordinary exit.
  changing=UI.modal.open?kind:null
  try{fn()}finally{changing=null}
 }
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 function el(parent,tag,cls,text){
  const n=document.createElement(tag)
  if(cls)n.className=cls
  if(text!=null)n.textContent=text
  parent.append(n)
  return n
 }
 function label(node,text){if(node.textContent!==text)node.textContent=text}
 function lit(button,on){
  if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',on)
 }
 function button(parent,text,tip,press,cls=''){
  const b=el(parent,'button',cls,text)
  b.type='button'
  b.title=tip
  if(press)b.onclick=press
  return b
 }
 function keycap(parent,note,key,index,cls){
  const n=button(parent,'',note+' · '+key,null,cls)
  n.dataset.key=index
  n.setAttribute('aria-keyshortcuts',key)
  el(n,'b','',note);el(n,'small','',key)
  return n
 }

 // Each finger owns its key until release, even over another key.
 // Capture on the stable playing surface so slides survive rerenders.
 function fingers(surface,play,move,release){
  const pointers=new Map()
  function locate(e){
   const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
   return b&&surface.contains(b)?b:null
  }
  const id=e=>'finger'+e.pointerId
  const depth=(e,b)=>{
   const r=b.getBoundingClientRect()
   return clamp((e.clientY-r.top)/r.height)
  }
  surface.onpointerdown=e=>{
   const b=locate(e)
   if(!b||e.button!==0)return
   e.preventDefault()
   const f={b,i:+b.dataset.key,y:e.clientY,span:b.getBoundingClientRect().width}
   surface.setPointerCapture(e.pointerId)
   pointers.set(id(e),f)
   play(id(e),f.i,depth(e,b),e)
  }
  surface.onpointermove=e=>{
   const f=pointers.get(id(e))
   if(!f)return
   const b=locate(e)
   if(move){
    const r=surface.getBoundingClientRect()
    // Keep the pearl held around a boundary. A fall uses the remaining
    // space to the edge of the screen, even on short landscape phones.
    const x=(e.clientX-r.left)*8/r.width
    const i=x>f.i-.08&&x<f.i+1.08?f.i:clamp(Math.floor(x),0,7)
    const dy=f.y-e.clientY
    move(id(e),i,dy<0?dy*2/Math.max(12,innerHeight-f.y-5):dy/clamp(f.span,40,70),e)
    f.i=i
   }else if(b&&b!==f.b){
    release(id(e))
    f.b=b;f.i=+b.dataset.key
    play(id(e),f.i,depth(e,b),e)
   }
  }
  surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>{
   if(pointers.delete(id(e)))release(id(e))
  }
  // Space/Enter activation and accessibility services dispatch a click
  // with no pointer. A normal tap already sounded on the downstroke.
  let serial=0
  const timers=new Set()
  surface.onclick=e=>{
   const b=e.target.closest('[data-key]')
   if(e.detail||!b)return
   const token='access'+serial++
   play(token,+b.dataset.key,.62,e)
   const timer=setTimeout(()=>{release(token);timers.delete(timer)},260)
   timers.add(timer)
  }
  return ()=>{
   for(const timer of timers)clearTimeout(timer)
   timers.clear();pointers.clear()
  }
 }

 // The desk retains the actual cables, oscillators and patch. Attack
 // comes from how far out on the key the finger lands.
 const chromatic='awsedftgyhujkolp;'
 function desk(s,api){
  const held=new Map(),p=s.patch
  function press(id,i,depth){
   if(held.has(id))return
   const midi=60+p.octave*12+i,velocity=.35+.63*depth
   held.set(id,midi);Sound.rack?.on(id,midi,velocity)
   CedarLoops.input('keys',[midi,velocity,id])
   if(midi===62||midi===50)api.react('note')
  }
  function release(id){
   if(!held.has(id))return
   CedarLoops.input('keys',[held.get(id),0,id]);held.delete(id)
   Sound.rack?.off(id)
  }
  function cancel(){for(const id of held.keys())release(id)}
  const detach=CedarLoops.onFinish('keys',cancel)
  function octave(d){cancel();p.octave=clamp(p.octave+d,-2,2);api.save()}
  function toggle(){p.step=!p.step;api.save()}
  function key(e){
   const k=e.key.toLowerCase(),i=chromatic.indexOf(k)
   if(k.length===1&&i>=0){if(!e.repeat)press('kbd'+e.code,i,e.shiftKey?.97:.69)}
   else if(k==='-'||k==='='){if(!e.repeat)octave(k==='-'?-1:1)}
   else if(k===' '){if(!e.repeat)toggle()}
   else return false
   return true
  }
  return {keys:chromatic,notes:'C C♯ D D♯ E F F♯ G G♯ A A♯ B C C♯ D D♯ E'.split(' '),
   press,release,key,keyup:e=>release('kbd'+e.code),octave,toggle,cancel,
   active(){
    const notes=new Set(held.values())
    for(const n of CedarLoops.notes('keys'))notes.add(n)
    return notes
   },
   arm(){cancel();CedarLoops.arm('keys')},
   destroy(){cancel();detach()}
  }
 }

 function guitar(body,s,api,pose,hit){
  const chords=el(body,'div','rm-chords')
  const brush=el(body,'div','rm-strings')
  const strokes=[],wires=[]
  for(let i=0;i<6;i++){
   const n=keycap(brush,'','ASDFGH'[i],i,'rm-wire')
   n.title='Pluck string '+(6-i)+' · '+'ASDFGH'[i]
   n.setAttribute('aria-label',n.title)
   n.onclick=e=>{if(!e.detail)inst.pluck(i)}
   wires.push(n)
  }
  const inst=ParlorGuitar.create(s.patch,api,{loops:true,ring(i,force,delay){
   if(!force){
    strokes.length=0;times.length=0
    wires[i].classList.remove('hit')
    hit(-1,0)
    return
   }
   strokes.push({i,force,t:Sound.ctx.currentTime+delay})
  }})
  const picks=ParlorGuitar.chords.map((name,i)=>{
   const b=keycap(chords,name,String(i+1),i,'rm-chord')
   b.onpointerdown=e=>{if(e.button===0){e.preventDefault();inst.choose(i)}}
   b.onclick=e=>{if(!e.detail)inst.choose(i)}
   return b
  })
  const unbind=inst.brush(brush)
  const mute=button(body,'Mute','Lay your palm across the strings · M',null,'rm-mute')
  mute.onpointerdown=e=>{if(e.button===0){e.preventDefault();inst.mute()}}
  mute.onclick=e=>{if(!e.detail)inst.mute()}
  const times=[]
  return {inst,cancel:unbind.reset,detach:unbind,refresh(){
   const t=Sound.ctx?.currentTime||0
   pose.chord=inst.chord
   for(let j=0;j<strokes.length;){
    const st=strokes[j]
    if(t<st.t){j++;continue}
    strokes.splice(j,1)
    pose.up=pose.note>=0&&st.i<pose.note
    hit(st.i,st.force)
    times[st.i]=st.t
   }
   picks.forEach((n,i)=>lit(n,inst.chord===i))
   wires.forEach((n,i)=>n.classList.toggle('hit',t-times[i]<.155))
  }}
 }

 function keyboard(kind,body,extra,s,api,pose,hit){
  const keys=kind==='keys',piano=kind==='piano',sax=kind==='sax'
  const inst=keys?desk(s,api):piano?CampPiano.room(s,api):sax?CedarPerformance.room(s,api):WaterOrgan.room(s,api)
  const letters=sax?'ASDFGHJK':inst.keys.toUpperCase()
  const notes=sax?inst.state.notes:inst.notes
  const face=el(body,'div',sax?'rm-pearls':piano||keys?'rm-manual':'rm-pipes')
  let whites=0
  const caps=notes.map((note,i)=>{
   const black=(keys||piano)&&note.includes('♯')
   const b=keycap(face,note,letters[i],i,black?'rm-black':'rm-natural')
   if(black)b.style.left=whites*10+'%'
   else whites++
   if(keys&&[2,4,6,9,11].includes(i%12))b.classList.add('rm-inlay')
   return b
  })
  if(keys||piano)pose.manual=[-1,-1]
  if(keys||piano)face.style.setProperty('--whites',whites)
  const reset=fingers(face,(id,i,d)=>{
   if(sax)inst.press(id,i)
   else inst.press(id,i,d)
   hit(i,d)
  },sax?(id,i,d)=>inst.slide(id,i,d):null,inst.release)
  const make=(name,tip,act)=>button(extra,name,tip,act)
  let scale,octave,low,high,control,pedal
  if(sax){
   scale=make('','Change scale · X',inst.cycle)
   octave=make('8va','Raise one octave · Z',inst.octave)
  }else if(keys){
   low=make('−','One octave lower · −',()=>inst.octave(-1))
   octave=el(extra,'span','rm-octave')
   high=make('+','One octave higher · =',()=>inst.octave(1))
   control=make('Sequence','Start or stop the desk sequence · Space',inst.toggle)
  }else{
   control=make('',piano?'Record a piano take · R':'Play the pin drum · Space',inst.toggle)
   if(piano){
    pedal=make('Pedal','Hold to sustain · Space',e=>{if(!e.detail&&!e.pointerType)inst.pedal(!inst.pedaling())})
    pedal.onpointerdown=e=>{
     if(e.button!==0)return
     e.preventDefault();pedal.setPointerCapture(e.pointerId);inst.pedal(true)
    }
    pedal.onpointerup=pedal.onpointercancel=pedal.onlostpointercapture=()=>inst.pedal(false)
   }
  }
  function refresh(){
   const q=sax?inst.state:null
   const held=keys?inst.active():null
   const base=keys?60+12*s.patch.octave:0
   let current=-1
   pose.manual?.fill(-1)
   caps.forEach((n,i)=>{
    const on=sax?q.active===i:keys?held.has(base+i):inst.active(i)
    if(on){
     current=i
     // Hold down the low end of a chord while the other hand plays.
     if(pose.manual){
      if(i>=caps.length/2)pose.manual[1]=i
      else if(pose.manual[0]<0)pose.manual[0]=i
     }
    }
    lit(n,on)
    if(sax&&q.notes[i]!==n.firstChild.textContent){
     label(n.firstChild,q.notes[i]);n.title=q.notes[i]+' · '+letters[i]
    }
   })
   if(current!==pose.note&&current>=0)hit(current,1)
   pose.note=current
   if(sax){
    pose.breath=q.pressure
    label(scale,q.scale);lit(octave,q.high)
    face.style.setProperty('--air',Math.round(q.pressure*100)+'%')
   }else if(keys){
    label(octave,'C'+(4+s.patch.octave))
    low.disabled=s.patch.octave===-2;high.disabled=s.patch.octave===2
    lit(control,s.patch.step)
   }else{
    label(control,inst.label())
    if(piano){lit(pedal,inst.pedaling());lit(control,inst.recording())}
   }
  }
  return {inst,cancel:reset,refresh}
 }

 function drums(body,extra,s,api,pose,hit){
  const inst=CedarDrum.open(s,api),b=CedarBeat.data(s)
  const bank=button(extra,'','Next pattern · ← →',()=>{CedarBeat.bank((b.bank+1)%4);api.save()})
  const letter=el(bank,'span'),pattern=el(bank,'span','rm-bank-name')
  const beat=button(extra,'','Play or stop the 808 · Space',()=>inst.key({key:' '}))
  const sample=button(extra,'Sample','',inst.sample,'rm-sample')
  const compact=matchMedia('(max-width:740px)')
  const pads=el(body,'div','rm-pads')
  const keys=Array.from({length:8},(_,i)=>keycap(pads,inst.pad(i).short,String(i+1),i,'rm-pad'))
  const reset=fingers(pads,(id,i,d,e)=>{
   inst.down(73+82*i,134+65*d,{pointerId:id,shiftKey:e.shiftKey})
   hit(i,1-d*.4)
  },null,id=>inst.up(0,0,{pointerId:id}))
  return {inst,cancel:reset,key(e){
   const handled=inst.key(e)
   if(handled&&!e.repeat&&(/^[1-8]$/.test(e.key)||/^Digit[1-8]$/.test(e.code)))hit(b.track,e.shiftKey?.5:1)
   return handled
  },refresh(){
   const live=CedarBeat.playing()
   label(letter,'ABCD'[b.bank]);label(pattern,' · '+b.patterns[b.bank].name)
   inst.samplerButton(sample)
   label(beat,live?'Stop 808':'Play 808')
   lit(beat,live)
   keys.forEach((k,i)=>{
    const on=CedarBeat.pulse(i)>.08
    const pad=inst.pad(i)
    const title=pad.name+' · '+(i+1)
    if(k.title!==title){k.title=title;k.setAttribute('aria-label',title)}
    label(k.firstChild,compact.matches&&pad.compact&&!pad.missing?pad.compact:pad.short)
    k.classList.toggle('selected',i===b.track)
    k.classList.toggle('sampled',!!pad.id)
    k.classList.toggle('missing',!!pad.missing)
    k.classList.toggle('hit',on)
    k.classList.toggle('quiet',!!b.patterns[b.bank].mute[i])
   })
  }}
 }
 function open(host,kind,s,api,move){
  const root=el(host,'div','rm')
  root.dataset.kind=kind
  const actions=el(root,'div','rm-actions')
  if(move)button(actions,kind==='beat'?'Move upstairs':'Take home','Move to the music room',move,'rm-home')
  button(actions,'Close-up','Look closer · Enter',()=>api.inspect(kind),'rm-inspect')
  const extra=el(root,'div','rm-extra')
  const body=el(root,'div','rm-hands')
  const pose=person={kind,room:s.room,portable:portable(s,kind),note:-1,chord:0,attack:0,up:false,breath:0}
  if(kind==='beat'&&s.room==='music'){
   pose.machine=()=>CedarSession.onLap(s)
   pose.hands=[0,1].map(()=>({x:24,target:24,at:-1000,press:0}))
  }
  let last=0,force=0,stamp=performance.now()
  function hit(i,v){
   pose.note=i;last=performance.now();force=i<0?0:.55+.45*v
   if(pose.hands&&i>=0){
    const h=pose.hands[i<4?0:1]
    h.at=last
    h.target=4+Math.abs(3.5-i)*10.5
   }
  }
  const view=kind==='guitar'?guitar(body,s,api,pose,hit):
   kind==='beat'?drums(body,extra,s,api,pose,hit):keyboard(kind,body,extra,s,api,pose,hit)
  if(!extra.children.length)extra.remove()
  const inst=view.inst
  const loops=s.room==='music'||pose.portable?CedarLoops.mount(root,kind,s,api,inst):null
  const events=new AbortController()
  const bind=(node,k,fn)=>node.addEventListener(k,fn,{signal:events.signal})
  // Follow the player vertically only where the bottom controls
  // would hide the walker. Measure the tray when it changes shape.
  const game=pose.portable&&document.getElementById('game')
  let frame,observer,roomHeight=0,bottom=0,rise=0,destination,walk
  if(game){
   observer=new ResizeObserver(()=>{
    roomHeight=game.clientHeight
    bottom=body.getBoundingClientRect().top-(innerHeight-roomHeight)*.5-6
   })
   observer.observe(game);observer.observe(body)
  }
  function draw(){
   frame=requestAnimationFrame(draw)
   view.refresh()
   const now=performance.now()
   // On a narrow screen the room continues moving under a held
   // fingertip. Keep walking toward it until the player lifts it.
   if(walk?.edge&&now-walk.last>105){
    walk.last=now
    api.walkPlaying(walk.edge,true)
   }
   if(roomHeight){
    const needed=Math.max(0,Math.round(s.p.y*roomHeight/540-bottom))
    if(needed!==rise){
     rise=needed
     game.style.translate='0 '+(-rise)+'px'
    }
   }
   pose.attack=force*clamp(1-(now-last)/245)
   if(pose.hands)for(const h of pose.hands){
    const t=now-h.at
    h.x+=((t>720?24:h.target)-h.x)*(1-Math.exp((stamp-now)/(t>720?110:24)))
    h.press=clamp(1-(t-45)/123)
   }
   stamp=now
  }
  draw()
  root.oncontextmenu=e=>e.preventDefault()
  // Only touches that begin on the room can walk. A finger sliding
  // off the strings or pearls still belongs to the instrument.
  root.onpointerdown=e=>{
   if(e.target!==root||e.button!==0)return
   destination=e.isPrimary?api.instrumentAt(e):null
   if(!destination&&pose.portable&&!walk){
    walk={id:e.pointerId,x:e.clientX,y:e.clientY,last:0,drag:false}
    root.setPointerCapture(e.pointerId)
   }
  }
  root.onpointermove=e=>{
   if(!walk||walk.id!==e.pointerId)return
   if(Math.hypot(e.clientX-walk.x,e.clientY-walk.y)>9)walk.drag=true
   walk.edge=walk.drag&&Math.min(e.clientX,innerWidth-e.clientX)<44?{clientX:e.clientX,clientY:e.clientY}:null
   if(walk.drag&&performance.now()-walk.last>54){
    walk.last=performance.now()
    api.walkPlaying(e,true)
   }
  }
  root.onpointerup=e=>{
   if(walk&&walk.id===e.pointerId){
    api.walkPlaying(e,walk.drag)
    walk=null
   }
  }
  root.onpointercancel=root.onlostpointercapture=e=>{
   if(walk&&walk.id===e.pointerId)walk=null
  }
  root.onclick=e=>{
   const next=destination
   destination=null
   if(!next||e.target!==root||next.id!==api.instrumentAt(e)?.id)return
   if(kind===next.kind){
    if(!pose.portable&&kind!=='sax')api.inspect(kind)
    return
   }
   if((loops&&CedarLoops.status(kind).recording)||inst.recording?.())return
   api.close()
   api.act(next.id)
  }
  function cancel(){
   walk=destination=null
   view.cancel?.()
   inst.cancel?.()
  }
  // A mouse click should not make the next space bar strike the same
  // control again. Keep native keyboard activation for tab navigation.
  bind(root,'click',e=>{if(e.detail)e.target.closest('button')?.blur()})
  root.tabIndex=-1;root.focus({preventScroll:true})
  bind(window,'blur',cancel)
  bind(document,'visibilitychange',()=>{if(document.hidden)cancel()})
  bind(window,'keyup',e=>inst.keyup?.(e))
  return {
   key(e){
    if(e.key==='Enter'){
     if(e.target?.closest('.rm button:focus-visible'))return false
     if(!e.repeat)api.inspect(kind)
     return true
    }
    if(e.key===' '&&e.target?.closest('.rm button:focus-visible'))return false
    return loops?.key(e)||(view.key||inst.key)(e)
   },
   destroy(){
    cancelAnimationFrame(frame)
    observer?.disconnect()
    if(game)game.style.removeProperty('translate')
    events.abort()
    view.detach?.()
    inst.destroy()
    loops?.destroy()
    if(kind==='beat'&&s.room!=='music'&&changing!=='beat')CedarBeat.stop()
    person=null
    root.remove()
   }
  }
 }
 return {titles,open,portable,carrying,house,pose:()=>person,swap,get switching(){return changing}}
})()
