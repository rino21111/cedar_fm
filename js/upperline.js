/* The PEAK sign at the lower station remembers the last leg of the climb.
   At Bellweather Peak, thaw the wheel to ride back to the observatory.
   Each climb keeps its own lantern, see climb.js. */
window.Upperline=(()=>{
 'use strict'
 const PLACES=[['lanternwood','Cedar Run','The creek'],['weepingstair','The Granite Wall','Cedar Falls'],['sleepingstones','Tarn Boulders','Blue Tarn'],
  ['starhollow','The Chimney','Sunset'],['windward','Windward Ice','Before dawn'],['crown','Summit Ridge','Sunrise']]
 const been=(s,id)=>!!s.discover.visits?.includes(id)
 const running=s=>!!s.discover.upperLine
 function board(s,api,from){
  if(!running(s))return false
  if(from==='crest'){
   CedarLift.ride(s,api,{up:false,title:'Down to the observatory',arrive:()=>api.go('summit')})
   return true
  }
  const stops=PLACES.filter(([id])=>been(s,id))
  api.show('The upper line',host=>{
   const root=document.createElement('div');root.className='upper-line'
   const add=(name,when,go)=>{const b=document.createElement('button');b.type='button';const n=document.createElement('strong');n.textContent=name;b.append(n);if(when){const w=document.createElement('span');w.textContent=when;b.append(w)}b.onclick=()=>{api.fx('click');api.close();go()};root.append(b);return b}
   const first=add('Bellweather Peak','All the way up',()=>CedarLift.ride(s,api,{up:true,title:'Up to Bellweather Peak',arrive:()=>api.go('crest',812,414,'down')}))
   add('The forest',s.discover.liftPower?'The lower line':'Downhill only',()=>CedarLift.ride(s,api))
   for(const [id,name,when] of [...stops].reverse())add(name,when,()=>CedarLift.ride(s,api,{up:true,title:name,arrive:()=>api.go(id)}))
   host.append(root);first.focus({preventScroll:true})
   return {key(e){
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return false
    const all=[...root.children],i=all.indexOf(document.activeElement);all[(i+(e.key==='ArrowDown'?1:-1)+all.length)%all.length].focus();return true
   }}
  })
  return true
 }
 function free(s,api){
  api.hold('reach',.8);api.fx('ratchet',.7);api.fx('iceBite',.5)
  s.discover.upperLine=s.day||1;api.save()
  api.toast('The wheel turns. Board the gondola for the observatory and change there for the forest.',5200)
 }
 // Anyone who was already at the top before any of this has the car running.
 function enter(s,api,from){
  if(!running(s)&&been(s,'crest')&&!been(s,'crown'))s.discover.upperLine=s.day||1
  // Commit the new stop only on arrival. Going home
  // leaves the last leg of the ascent available at the PEAK sign.
  if(s.room!=='ski'&&Discover.rooms[s.room]?.climb||Climb.next(from)===s.room)s.discover.peakTrail=s.room
 }
 const CAR=812
 function items(s,A){
  if(s.room==='crest')A('upperCar',running(s)?'Gondola to the observatory':'Free the last wheel',CAR-122,200,244,212,CAR,414,'up')
 }
 function use(id,s,api){
  if(id==='upperCar'){running(s)?board(s,api,'crest'):free(s,api);return true}
 }
 // Alpine paints these with the rest of the summit, the car before the dark
 // comes down over the picture and its lamps after.
 const state=(s,dark)=>({on:running(s),calm:s.calm,dark})
 const car=(g,s,t)=>CedarLift.summit(g,CAR,t,state(s)),lamps=(g,s,t,dark)=>CedarLift.lamps(g,CAR,t,state(s,dark))
 Discover.add({items,use,enter})
 return {PLACES,running,board,car,lamps}
})()
