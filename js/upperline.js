/* Line 04. One car, one cable, from the tram station up to Bellweather Peak.
   It stops wherever he has already been on foot, and opens from the car, from
   the tram door at the observatory or from the button by the clock anywhere on
   the mountain. The PEAK sign at the station still remembers the last leg of
   the climb, and each climb keeps its own lantern, see climb.js. */
window.Upperline=(()=>{
 'use strict'
 const been=(s,id)=>!!s.discover.visits?.includes(id)
 const running=s=>!!s.discover.upperLine
 // The starter runs the car up from the station. It also stands there, lit,
 // for anyone who has already ridden it down from a stop above.
 const live=s=>!!s.discover.liftPower||running(s)||!!s.discover.lineDown
 const HEIGHT={station:1040,summit:1560}
 const height=id=>HEIGHT[id]??window.MountainArrival?.places[id]?.[1]??0
 // Where he steps down. The climbs have their own ideas about that.
 const DOOR={station:[718,412,'down'],crest:[812,414,'down'],ravine:[270,392,'down'],timberline:[1368,352,'down'],saddle:[900,372,'down']}
 let riding=null
 function reached(s,id){
  if(id==='station')return true
  if(id==='summit')return been(s,id)||!!s.discover.liftPower||running(s)
  return id==='crest'?running(s):been(s,id)
 }
 function why(s,id){
  if(id==='crest'&&been(s,id))return 'Free the wheel at the top first.'
  return id==='summit'?'Start the line at the station first.':'I haven’t climbed that far yet.'
 }
 const places=s=>[...RouteBoard.LINE,...RouteBoard.CLIMBS].filter(id=>id!==s.room&&reached(s,id))
 function ride(s,api,id){
  if(id===s.room)return
  CedarLift.ride(s,api,{up:height(id)>=height(s.room),title:(height(id)>=height(s.room)?'Up to ':'Down to ')+RouteBoard.NAMES[id],
   from:height(s.room),to:height(id),room:id,
   arrive:()=>{riding=id;return api.land?api.land(id,...(DOOR[id]||[])):api.go(id,...(DOOR[id]||[]))}})
 }
 function board(s,api){
  const all=places(s)
  // With one place to go there is nothing to ask.
  if(all.length===1&&s.room!=='ravine'){ride(s,api,all[0]);return true}
  api.show('Line 04',host=>RouteBoard.open(host,s,api,{at:s.room,from:s.room,open:id=>reached(s,id),why:id=>why(s,id),choose:id=>ride(s,api,id)}))
  return true
 }
 function free(s,api){
  api.hold('reach',.8);api.fx('ratchet',.7);api.fx('iceBite',.5)
  s.discover.upperLine=s.day||1;api.save()
  api.toast('The wheel turns. The gondola runs all the way up here now.',4200)
 }
 function enter(s,api,from){
  const byCar=riding===s.room;riding=null
  // The picture of the ride stays up until there is somewhere to step out.
  if(byCar)api.close?.()
  if(byCar&&s.room==='station')s.discover.lineDown??=s.day||1
  window.GondolaStops?.enter(s,from==null||byCar)
  // Anyone who was already at the top before any of this has the car running.
  if(!running(s)&&been(s,'crest')&&!been(s,'crown'))s.discover.upperLine=s.day||1
  // Commit the new stop only on arrival. Going home
  // leaves the last leg of the ascent available at the PEAK sign.
  if(s.room!=='ski'&&Discover.rooms[s.room]?.climb||Climb.next(from)===s.room)s.discover.peakTrail=s.room
 }
 const label=s=>places(s).length>1||s.room!=='station'?'Ride the gondola':'Ride to the observatory'
 function items(s,A){
  const stop=window.GondolaStops?.stops[s.room]
  if(s.room==='crest')A('upperCar',running(s)?label(s):'Free the last wheel',812-122,200,244,212,812,414,'up')
  else if(stop&&GondolaStops.docked())A('upperCar',label(s),stop.x-120,stop.y+138,240,166+stop.step,stop.x,stop.y+304+stop.step+8,'up')
 }
 function use(id,s,api){
  if(id==='upperCar'){s.room!=='crest'||running(s)?board(s,api):free(s,api);return true}
 }
 function tick(s,v,api,dt){
  const was=GondolaStops.docked();GondolaStops.tick(s,dt,api)
  // Said once, as it pulls in at the first stop he ever climbs to.
  if(!was&&GondolaStops.docked()&&!s.discover.lineTold){
   s.discover.lineTold=s.day||1
   api.toast('The gondola stops here. Ride down and come straight back up any time.',5200)
  }
 }
 Discover.add({items,use,enter,tick})
 return {running,live,reached,places,label,board,ride,height,get riding(){return riding}}
})()
