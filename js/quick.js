/* Keep these tools on the same icon sheet as the corner controls.
   An action is only visible while it can be used in the current scene. */
window.QuickTools=(()=>{
 'use strict'
 const buttons=Object.fromEntries([...document.querySelectorAll('#quick button')].map(b=>[b.dataset.act,b]))
 function tool(name,visible,label,key){
  const b=buttons[name]
  const hide=!visible
  if(b.hidden!==hide)b.hidden=hide
  if(!visible)return
  if(label&&b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label)
  if(key!==undefined){
   if(!key)b.removeAttribute('aria-keyshortcuts')
   else if(b.getAttribute('aria-keyshortcuts')!==key)b.setAttribute('aria-keyshortcuts',key)
  }
  const hint=b.getAttribute('aria-label'),shortcut=b.getAttribute('aria-keyshortcuts')
  const tip=shortcut?hint+'  ·  '+shortcut:hint
  if(b.title!==tip)b.title=tip
 }
 // Standing in a room doesn't imply a view of the habitat. Use the
 // open stretch of rail, the window, the overlook or the water's edge.
 function viewpoint(s){
  const {x,y,seat}=s.p
  switch(s.room){
   case 'bed':return seat==='window'||!seat&&(x<=226&&y>=362||x>=330&&x<=710&&y<=333)
   case 'deck':return seat==='deck'||seat==='deckLeft'||!seat&&y<=380&&(x<756||x>906)
   default:return !!CedarHabitat.site(s)
  }
 }
 function refresh(s,shore,canThrow,target,dance){
  const duck=s.duck.room==='hand',drink=s.cup==='hand',call=s.keys.call.toUpperCase()
  const active=shore.active(),aiming=shore.aiming(),picking=shore.picking()
  const rec=Tape.status(),live=rec.recording||rec.playing
  // Goals are in room coordinates. Never reveal something just because
  // the camera panned over it or the player is en route to another prop.
  function near(id){
   if(s.p.seat||target&&target.id!==id)return false
   const o=House.items(s).find(o=>o.id===id)
   return o&&House.dist(s.p,o)<=66
  }
  if(duck||drink)UI.indicator(buttons.carry.firstElementChild,duck?'duck':'mug')
  tool('carry',!Discover.rooms[s.room]?.traverse&&(duck||drink),duck?'Throw duck':'Sip '+(s.discover.serving?.name||s.discover.brewName||'coffee'),duck?call:'V')
  tool('turntable',s.room==='music'&&s.recordHand&&near('turntable'))
  tool('dance',dance,dance===2?'Stop dancing':'Dance with the dog')
  const dancing=dance===2
  if(buttons.dance.getAttribute('aria-pressed')!==String(dancing)){
   buttons.dance.setAttribute('aria-pressed',String(dancing))
   buttons.dance.toggleAttribute('data-ready',dancing)
  }
  const nearby=canThrow&&House.nearbyThrow(s)
  const offered=active?(aiming||picking?shore.item:null):
   nearby&&(!target||target.id===nearby.id)?nearby.id:null
  for(const name of ['ball','stone']){
   const pool=offered==='poolBall'&&name==='ball'
   const show=pool||offered===name
   const selected=show&&(active||!!target)
   const label=pool?'Swim with the ball':name==='stone'?'Skip a stone':aiming?'Throw ball':'Play fetch'
   tool(name,show,label,selected&&aiming?'Space':'')
   const b=buttons[name]
   b.toggleAttribute('data-ready',selected)
   const disabled=!!(selected&&(picking||target))
   if(b.disabled!==disabled)b.disabled=disabled
  }
  tool('binoculars',s.discover.binoculars&&!active&&!target&&viewpoint(s))
  // Pocket tools can capture a throw or a swim while the dog is out.
  tool('camera',s.discover.camera)
  tool('tape',s.discover.recorder)
  tool('stop',live,rec.recording?'Stop recording':'Stop playback')
  if(live){
   const b=buttons.stop,elapsed=String(Math.floor(rec.elapsed)).padStart(2,'0')+'s'
   if(b.textContent!==elapsed)b.textContent=elapsed
   b.toggleAttribute('data-rec',rec.recording)
  }
 }
 return {refresh}
})()
