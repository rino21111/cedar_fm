/* Leave the discovery in the journal even when there is no quiet moment to
   announce it. Nothing here is part of the save or a queue of past events. */
window.FieldNotices=(()=>{
 'use strict'
 const {$,icon,modal}=UI
 const quiet=new Set(['bed','kitchen','music','deck','yard','trail'])
 const menu=$('#pocket'),flash=$('#flash'),caption=$('#caption')
 const line=document.createElement('div')
 line.id='discovery'
 line.setAttribute('role','status')
 line.setAttribute('aria-atomic','true')
 $('#game').append(line)
 let pending,until=0,next=0,heardIce=false

 function drop(){
  pending=null
  if(until){
   line.replaceChildren()
   until=0
  }
 }
 document.addEventListener('visibilitychange',drop)
 function offer(label){
  const now=performance.now()
  if(!label||pending||document.hidden||now<next)return
  pending={label,at:now}
 }
 // Called just before the journal stamps the arrival. Boot/resume has
 // no origin. Older travel logs and first-visit pages are both evidence.
 function arrive(s,from){
  drop()
  const {room,discover:d}=s
  heardIce=!!d.grottoEcho
  if(!from||quiet.has(room)||d.visits?.includes(room)||
   d.journal?.places?.some(place=>place.room===room))return
  offer(House.names[room])
 }
 function height(s,v){
  // Pick a line once, in the same 540-unit coordinates as the scene.
  // Keep it off the walker's face on a narrow, following camera.
  const mid=v.viewCenter??House.width(s.room)/2
  const feet=s.p.y-(Discover.rooms[s.room]?.viewY?.(s,v)||0)
  if(Math.abs(s.p.x-mid)>200||feet>410||feet<204)return '45%'
  return (feet<290?62:Math.max(24,(feet-171)/5.4))+'%'
 }
 function tick(s,v,blocked){
  // The crystal is a silent journal entry. Named pickups, bird portraits
  // and catch results already have a receipt of their own.
  if(s.room==='icefall'&&!heardIce&&s.discover.grottoEcho){
   heardIce=true
   offer('Singing ice')
  }
  if(!pending&&!until)return
  const now=performance.now()
  if(blocked||modal.open||!menu.hidden||flash.textContent||caption.textContent||
   v.dance||v.projecting||s.p.seat||document.hidden)return drop()
  if(until){
   if(now>=until)drop()
   return
  }
  // Count the settling time in rendered frames. A slow first paint of
  // a new panorama shouldn't spend the whole delay behind the curtain.
  if(now-pending.at>2500)return drop()
  if(v.crossing||v.fade>.05)return
  pending.ready??=v.t+.55
  if(v.t<pending.ready)return
  // Heights are measured on the picture, which can be shorter than the screen.
  line.style.top='calc(var(--top,0px) + var(--pic,100%)*'+parseFloat(height(s,v))/100+')'
  line.innerHTML=icon('journal')
  line.append(pending.label+' discovered')
  pending=null
  until=now+2850
  next=now+20000
 }
 return {arrive,drop,tick}
})()
