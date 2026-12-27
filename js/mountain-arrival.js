// Coming up the trail from one place to the next. Every place on the climb is
// painted at its own hour, so the clock turns to it as he arrives. Morning in
// the cedars, sunset in the chimney, first light on the ridge, and one night
// out at High Saddle in between.
window.MountainArrival=(()=>{
 'use strict'
 const places={
  lanternwood:[600,1080],ravine:[690,1270],weepingstair:[775,1290],timberline:[890,1910],
  sleepingstones:[985,1930],starhollow:[1085,2240],saddle:[1106,2530],windward:[290,2560],
  crown:[352,2710],crest:[394,2846]
 }
 const DAY=1440
 // Whoever has asked the time to hold keeps their own light.
 function turn(s,hour){
  if(s.hold||!Number.isFinite(s.minute))return
  const on=((hour-s.minute)%DAY+DAY)%DAY
  // Only a night out moves the calendar. An hour lost to a long climb
  // or a late start is made up without skipping a day.
  if(on<DAY/2&&s.minute+on>=DAY)window.ValleyDay?.nextDay(s)
  s.minute=hour
  if(window.ValleyDay)s.rain=ValleyDay.at(s).rain
 }
 let card,timer,painting
 function hide(){
  clearTimeout(timer);card?.remove();card=null
 }
 // Off the car the name goes on the path below him, clear of the cable.
 function show(title,height,low){
  hide()
  if(!document.body?.append||!document.querySelector)return
  card=document.createElement('div');card.id='arrival';card.className=low?'low':'';card.setAttribute('role','status')
  const name=document.createElement('strong'),at=document.createElement('span')
  name.textContent=title;at.textContent=height.toLocaleString('en-US')+' m'
  card.append(name,at);document.querySelector('#game').append(card)
  timer=setTimeout(hide,3300)
 }
 // The climbs are painted at one hour, so they bring it with them. The walks
 // follow any clock. Only the trail below turns it for those.
 const trail=(from,room)=>window.Climb.next(from)===room||from==='station'&&!!Discover.rooms[room].climb
 const painter=id=>Discover.rooms[id]?.climb?window[id[0].toUpperCase()+id.slice(1)+'Scene']:window.Alpine?.warm&&{warm:s=>Alpine.warm(s,id)}
 // Paint the next climb a strip at a time while he walks the trail below it.
 // It used to stop him in his tracks at the edge of the picture.
 function paint(s,id){
  clearTimeout(painting)
  const scene=painter(id),here=s.room
  const place=Discover.rooms[here],up=place?.climb&&place.height
  if(!scene?.warm)return
  const on=()=>{
   if(s.room!==here)return
   // At the station he may only be there for the gondola. Wait until he
   // is on his way to the sign.
   if(here==='station'&&s.p.x<600)painting=setTimeout(on,400)
   // Two climbs open straight onto the next one. Start that past halfway.
   else if(up&&s.p.y>up*.5)painting=setTimeout(on,700)
   else if(!scene.warm(s,!!up))painting=setTimeout(on,70)
  }
  painting=setTimeout(on,900)
 }
 function enter(s,api,from){
  hide();clearTimeout(painting)
  if(s.room==='station')paint(s,Climb.trailhead(s))
  const place=places[s.room]
  if(!place)return
  paint(s,Climb.next(s.room))
  const byCar=car===s.room;car=null
  if(!from||!byCar&&!trail(from,s.room))return
  // One name on screen. The journal still stamps the page.
  window.FieldNotices?.drop()
  // The gondola leaves the clock alone, unless it sets him down on a climb.
  if(!byCar||Discover.rooms[s.room].climb)turn(s,place[0])
  show(Discover.rooms[s.room].title,place[1],byCar&&!Discover.rooms[s.room].climb)
 }
 // While he is in the car there is time to paint where it is going.
 let car=null
 function ahead(s,id){
  car=id;clearTimeout(painting)
  const scene=painter(id)
  if(!scene?.warm)return
  const on=()=>{if(car===id&&!scene.warm(s))painting=setTimeout(on,60)}
  painting=setTimeout(on,500)
 }
 Discover.add({enter})
 return {places,turn,ahead}
})()
