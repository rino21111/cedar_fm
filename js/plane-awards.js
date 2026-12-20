/* Patterns stay in the guide even after the drawer has been cleared.
   Derive them from permanent marks, including marks in older saves. */
window.PlaneAwards=(()=>{
 'use strict'
 const goals={
  wren:   ['count',1,'Complete your first flight.',''],
  loon:   ['valleyBest',45,'Fly 45 m out over the valley.','m'],
  spruce: ['best',14,'Fly 14 m along the deck.','m'],
  comet:  ['best',19,'Fly 19 m along the deck.','m'],
  heron:  ['valleyTime',22,'Stay aloft for 22 s over the valley.','s'],
  skiff:  ['landings',1,'Land in the laundry basket.',''],
  kestrel:['rolls',1,'Complete a roll on Deck or in Valley.',''],
  manta:  ['customBest',105,'Fly a custom plane 105 m over the valley.','m'],
  osprey: ['streak',2,'Land in the basket twice in a row.',''],
  aurora: ['valleyBest',180,'Fly 180 m out over the valley.','m'],
  swift:  ['valleyCombo',2,'Do a loop and a roll in one Valley flight.','tricks'],
  lark:   ['loops',3,'Do three loops in one Valley flight.','loops']
 }
 // Older saves have individual bests and the last two flights per plane.
 // Only a single log entry can prove both tricks happened on the same throw.
 function hasCombo(book){
  return book.flight?.valleyCombo||book.planes?.some(p=>
   p.valleyLog?.some(r=>r.hit!=='stall'&&r.loops>0&&r.rolls>0))
 }
 function status(book,id){
  const rule=goals[id]
  if(!rule)return {unlocked:true}
  const [key,n,goal,unit]=rule
  let score=book.flight?.[key]||0
  if(key==='valleyCombo'){
   const one=book.flight?.loops||book.flight?.valleyRolls
   score=hasCombo(book)?2:one?1:0
  }
  const progress=Math.floor(score)+' / '+n+(unit?' '+unit:'')
  return {unlocked:score>=n,goal,progress}
 }
 function list(book){
  return Object.keys(goals).filter(id=>status(book,id).unlocked)
 }
 return {status,list,hasCombo,total:Object.keys(goals).length}
})()
