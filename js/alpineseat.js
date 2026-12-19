/* Sitting is anchored at the boots. The near palm rests 21 units higher,
   on either the granite lip of Blue Tarn or the edge of the wool blanket. */
window.AlpineSeat=(()=>{
 'use strict'
 const seats={
  timberline:{pose:{x:632,y:369,dir:'right'},dog:[692,410]},
  refuge:{pose:{x:890,y:339,dir:'left'},dog:[819,383]}
 }
 function rest(s,api){
  const {pose,dog}=seats[s.room]
  api.sit(pose.x,pose.y,pose.dir)
  api.dog(...dog)
  if(s.room==='timberline')api.fx('water',.48)
 }
 function enter(s,api){
  const seat=seats[s.room]
  if(!seat||s.p.seat!=='resting')return
  // A previous visit may have stored the old water or ladder coordinates.
  Object.assign(s.p,seat.pose)
  api.dog(...seat.dog)
 }
 function shade(g,x,y,rx,ry,opacity){
  g.save()
  g.translate(x,y);g.scale(rx,ry)
  const soft=g.createRadialGradient(0,0,0,0,0,1)
  soft.addColorStop(0,'#160f20')
  soft.addColorStop(1,'#160f2000')
  g.globalAlpha=opacity;g.fillStyle=soft;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 function under(g,s){
  if(!seats[s.room]||s.p.seat!=='resting')return
  const bed=s.room==='refuge'
  g.translate(s.p.x,s.p.y)
  g.scale(bed?-1:1,1)
  // A seated figure casts a second, soft shadow against the vertical face.
  shade(g,bed?0:6,-21,34,7,.45)
  shade(g,-10,-21,10,2,.72)
  shade(g,19,-12,13,15,.42)
  shade(g,25,0,19,3,.62)
  if(bed)shade(g,-5,-45,39,48,.46)
 }
 Discover.add({enter,under})
 return {rest}
})()
