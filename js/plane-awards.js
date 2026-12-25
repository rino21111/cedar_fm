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
  swift:  ['directions',2,'Roll left and right in one Valley flight.','directions'],
  lark:   ['updrafts',2,'Catch two different updrafts in one Valley flight.','updrafts']
 }
 // Promote evidence in the last two logs before a drawer swap or another
 // flight can replace it. The old challenges still count for their owners.
 function marks(book){
  const b=book.flight||{}
  let bothWays=!!(b.bothWays||b.valleyCombo),updrafts=b.updrafts||0
  for(const plane of book.planes||[])for(const row of plane.valleyLog||[]){
   if(row.hit==='stall')continue
   if(row.rollSides===3||row.loops>0&&row.rolls>0&&!row.side)bothWays=true
   updrafts=Math.max(updrafts,row.cores||0)
  }
  return {bothWays,updrafts}
 }
 function restore(book){
  const {bothWays,updrafts}=marks(book)
  if(!bothWays&&!updrafts)return
  const b=book.flight??={}
  if(bothWays)b.bothWays=true
  if(updrafts)b.updrafts=updrafts
 }
 function status(book,id){
  const rule=goals[id]
  if(!rule)return {unlocked:true}
  const [key,n,goal,unit]=rule
  const b=book.flight||{}
  let score=b[key]||0
  if(key==='directions')score=marks(book).bothWays?2:b.valleyRolls?1:0
  if(key==='updrafts')score=b.loops>=3?2:marks(book).updrafts
  const progress=Math.floor(score)+' / '+n+(unit?' '+unit:'')
  return {unlocked:score>=n,goal,progress}
 }
 function list(book){
  return Object.keys(goals).filter(id=>status(book,id).unlocked)
 }
 return {status,list,restore,total:Object.keys(goals).length}
})()
