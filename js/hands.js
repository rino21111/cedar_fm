/* Short, interruptible pickups. The room still owns each item and the
   player's ordinary carry cel takes over for mugs and the duck. */
window.FieldHands=(()=>{
 'use strict'
 const clamp=t=>Math.max(0,Math.min(t,1))
 function ease(t){t=clamp(t);return t*t*(3-2*t)}

 function plan(o,s){
  const {id}=o
  if(id==='duck'){
   if(s.cup==='hand'||s.recordHand)return
   return {id,low:true,carry:true}
  }
  if((id==='table'&&s.cup==='hand')||id==='mug'||id==='flask'||id==='brew'){
   if(s.recordHand||s.duck.room==='hand')return
   if(id==='brew'&&(s.coffee!=='ready'||s.cup))return
   if(id==='flask'&&(s.cup||s.discover.flaskDay!==s.day||!(s.discover.flask>s.elapsed)))return
   return {id,carry:true,put:id==='table'}
  }
  if(!['takeBinoculars','takeRecorder','camera','shoreAgate','railMini'].includes(id)&&
     !/^(pantry-|module-|teaSprig)/.test(id))return
  return {id,low:id==='shoreAgate'||id==='module-spring'||id==='pantry-tomato'}
 }
 // Take the last half step to the side, leaving the actual object visible
 // beside the body. The game clamps this to the room's walking surface.
 function approach(o,hand,room){
  if(!hand||hand.carry||room==='bed')return o
  const center=o.l+o.w*.5
  const side=o.x>center?1:-1
  return {x:center+side*(hand.low?45:39),y:o.y}
 }
 function start(hand,o,p,t){
  const dx=o.l+o.w*.5-p.x,dy=p.y-(o.t+o.h*.65)
  hand.start=t
  hand.angle=Math.max(-1.14,Math.min(1.16,(dy-79)/33))
  hand.contact=hand.put ? .45 : .31
  hand.duration=hand.carry ? (hand.put ? .67 : .55) : 1.34
  if(!p.seat&&o.id!=='duck')p.dir=dx<0?'left':'right'
 }
 function seated(h,t,calm){
  const age=t-h.start
  const out=age<h.contact?age/h.contact:(h.duration-age)/(h.duration-h.contact)
  return {reach:calm?1:ease(out),holding:h.put?!h.taken:!!h.taken}
 }
 function pose(h,t,calm){
  const age=t-h.start
  if(h.carry){
   if((h.taken&&!h.put)||(!h.taken&&h.put&&age<.19))return {pose:'stand'}
   return {pose:h.low?'kneel':'reach',grip:h,mug:false,duck:false}
  }
  if(h.low&&age<h.contact)return {pose:'kneel',grip:h}
  const lift=ease((age-h.contact)/.36),tuck=ease((age-.99)/.35)
  const from=h.low?-1.08:h.angle
  const angle=calm ? (h.taken ? .34 : from) : from+(.42-from)*lift-1.52*tuck
  return {pose:'reach',grip:{id:h.id,visible:h.taken,angle,reach:calm?1:1-.42*tuck}}
 }

 // Cut the small objects out of the same painting as the desk. The
 // silhouette excludes the desktop, strap and contact shadow.
 const kit={
  takeRecorder:[1205,646,76,47,33,'M0 7L56 0L76 17V32L18 45L0 27Z'],
  takeBinoculars:[226,687,77,59,29,'M1 43L14 9L21 1H35L40 11L49 8L53 1H65L70 10L69 47L63 57H49L43 51V34H34L30 52L21 58H8L1 51Z'],
  camera:[343,345,63,45,32,'M3 11H11V5H17V11H21L26 1H39L44 10H53V7H59V13H61V42H41L35 45H26L22 42H3Z']
 }
 function draw(g,id){
  const kitPart=kit[id]
  if(kitPart){
   const pic=id==='camera'?Scene.art('hobby'):Scene.art('bed-day')||Scene.art('bed')||Scene.art('bed-night')
   if(!pic)return
   const [x,y,w,h,width,path]=kitPart
   g.scale(width/w,width/w)
   g.translate(-w/2,-h)
   g.clip(new Path2D(path))
   g.imageSmoothingEnabled=true
   g.drawImage(pic,x,y,w,h,0,0,w,h)
  }else if(id==='shoreAgate')g.drawImage(Mementos.stone(32,18,3,3),-13,-14,26,15)
  else if(id==='railMini')g.drawImage(Mementos.coachTile(),-21,-20,42,20)
  else if(id.startsWith('pantry-'))Pantry.handful(g,id.slice(7))
  else if(id.startsWith('module-'))Expansion.paint(g,id.slice(7),0,0,0,false,true)
  else if(id.startsWith('teaSprig'))Blends.specimen(g,Number(id.slice(8)),0,-12,29)
 }
 return {plan,approach,start,seated,pose,draw}
})()
