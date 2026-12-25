/* The PEAK sign at the lower station remembers the last leg of the climb.
   At Bellweather Peak, thaw the wheel to ride back to the observatory.
   Each climb keeps its own lantern, see climb.js. */
window.Upperline=(()=>{
 'use strict'
 const {sin}=Math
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
  if(s.room==='crest')A('upperCar',running(s)?'Gondola to the observatory':'Free the last wheel',CAR-58,196,116,196,CAR,414,'up')
 }
 function use(id,s,api){
  if(id==='upperCar'){running(s)?board(s,api,'crest'):free(s,api);return true}
 }
 const box=(g,x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
 function under(g,s,v,t,night){
  if(s.room==='crest'){
   const on=running(s),bob=on&&!s.calm?sin(t*1.3)*1.4:0,ink='#1b1a30',x=CAR
   // The line runs down past the cairn, behind the far side of the car.
   g.save();g.save();g.translate(x*2,0);g.scale(-1,1)
   for(const [w,c] of [[5,ink],[2,on?'#8aa0c4':'#dbe8fb']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-900,470);g.quadraticCurveTo(x-300,196,x+64,188);g.stroke()}
   // The post at the end of the line
   box(g,x+58,176,18,226,3,ink);box(g,x+61,179,12,220,2,'#8a5a38');box(g,x+61,179,4,220,1,'#c08450');box(g,x+44,172,46,12,4,ink);box(g,x+47,170,40,8,3,'#f2f7ff')
   g.fillStyle=ink;g.beginPath();g.arc(x+66,196,15,0,7);g.fill();g.fillStyle='#d9a24a';g.beginPath();g.arc(x+66,196,12,0,7);g.fill();g.strokeStyle='#6c3d22';g.lineWidth=2.4;for(let i=0;i<3;i++){const k=i*Math.PI/3+(on&&!s.calm?t*.7:0);g.beginPath();g.moveTo(x+66-Math.cos(k)*11,196-sin(k)*11);g.lineTo(x+66+Math.cos(k)*11,196+sin(k)*11);g.stroke()}
   g.restore();g.translate(x,bob)
   g.fillStyle='#1b1a3044';g.beginPath();g.ellipse(0,408-bob,62,9,0,0,7);g.fill()
   for(const u of [-1,1]){g.strokeStyle=ink;g.lineWidth=6;g.beginPath();g.moveTo(u*13,199);g.lineTo(u*8,262);g.stroke();g.strokeStyle='#7d8aa6';g.lineWidth=2.6;g.stroke()}
   box(g,-57,256,114,132,13,ink);box(g,-53,260,106,124,10,night?'#9c3a24':'#d9572a');box(g,-53,260,106,20,9,night?'#c2603a':'#f5854a');box(g,-53,336,106,5,1,'#ffe0a0');box(g,-53,352,106,32,8,night?'#6d2520':'#a83e24')
   for(const u of [-47,-15,17]){box(g,u,286,30,42,4,ink);box(g,u+2.5,288.5,25,37,3,night&&on?'#ffd27a':'#5f86a8');box(g,u+2.5,288.5,25,12,3,night&&on?'#fff0b8':'#a9d2e8')}
   // Ice, until the wheel turns
   if(!on){g.globalAlpha=.55;box(g,-55,258,110,128,11,'#cfe6ff');g.globalAlpha=1;g.fillStyle='#eef7ff';for(let i=0;i<13;i++){const u=-54+i*9,l=10+(i*37%23);g.beginPath();g.moveTo(u-4,384);g.lineTo(u+5,384);g.lineTo(u,384+l);g.fill();g.beginPath();g.moveTo(u-4,258);g.lineTo(u+5,258);g.lineTo(u,258+l*.8);g.fill()}}
   g.fillStyle='#f6faff';g.beginPath();g.moveTo(-60,262);g.quadraticCurveTo(-50,246,-28,250);g.quadraticCurveTo(0,240,26,249);g.quadraticCurveTo(52,246,60,262);g.quadraticCurveTo(30,267,0,263);g.quadraticCurveTo(-34,268,-60,262);g.fill()
   g.restore()
  }
 }
 Discover.add({items,use,enter,under})
 return {PLACES,running,board}
})()
