/* These are objects in the room. Moving one changes both the drawing and
   its approach spot. Only ownership and musical settings travel in a save. */
(()=>{
 'use strict'
 const cases={
  beat:{
   title:'Cedar 808',label:'Play the 808',room:'basement',size:[77,31],
   there:[345,253,380,314,'up'],home:[731,433,603,375,'right'],
   note:'I found the 808 under the model railway. The coffee table upstairs is just the right height to tap out a beat.',
   receipt:'Taking the 808 upstairs to the coffee table.'
  },
  sax:{
   title:'Tenor saxophone',label:'Play the saxophone',room:'lodge',size:[47,99],
   // Stand on the open boards beside the cradle, clear of the piano.
   there:[675,261,641,380,'right'],home:[326,397,348,393,'down'],
   note:'A tenor from Camp Sundown, with a little wear on the pearls. It has a stand beside the guitar now.',
   receipt:'Taking the sax home to the stand beside the guitar.'
  }
 }
 const ids=Object.keys(cases),key=k=>'found-'+k
 function present(s,k){
  return s.discover.instruments?.[k]?s.room==='music':s.room===cases[k].room
 }
 function items(s,A){
  for(const k of ids)if(present(s,k)){
   const spec=cases[k],inRoom=s.room==='music'
   const [left,top,x,y,dir]=inRoom?spec.home:spec.there
   const [w,h]=spec.size
   if(k==='beat'&&inRoom&&window.RoomMusic?.pose()?.machine){
    A(key(k),spec.label,s.p.x-41,s.p.y-36,82,36,x,y,dir)
    continue
   }
   A(key(k),spec.label,left-5,top-4,w+10,h+(k==='beat'&&!inRoom?19:8),x,y,dir)
  }
 }
 // Ownership changes immediately. Keep the actual instrument in hand
 // until the player needs those hands or leaves the room.
 let delivery=null,emptyCradle=false
 function tick(s,v,api,dt){
  const p=v.player
  if(!p)return
  if(p.playing?.kind==='beat'&&s.room==='basement'){
   // Lift the 808 off its low shelf to play at waist height.
   p.playing={...p.playing,box:()=>CedarSession.onLap(s)}
  }
  if(!delivery)return
  const {kind}=delivery
  if(s.room!==cases[kind].room||s.p.seat||p.playing||!['stand','walk'].includes(p.pose)){
   delivery=null
   return
  }
  const u=delivery.progress=s.calm?1:Math.min(1,delivery.progress+dt*2.2)
  p.playing={kind,portable:true,pack:u*u*(3-2*u),box:kind==='beat'?()=>CedarSession.onLap(s):null}
 }
 function use(id,s,api){
  delivery=null
  const k=ids.find(k=>key(k)===id)
  return play(k,s,api,false)
 }
 function play(k,s,api,inspect){
  const carried=inspect&&k==='sax'&&window.RoomMusic?.carrying()&&RoomMusic.pose().kind==='sax'
  if(!ids.includes(k)||!present(s,k)&&!carried)return false
  const spec=cases[k]
  const move=()=>{
   if(s.room!==spec.room||!present(s,k))return
   const found=s.discover.instruments??={}
   found[k]={day:s.day,minute:Math.floor(s.minute)}
   Journal.remember(s,key(k),spec.note)
   api.close()
   s.p.dir='down'
   delivery={kind:k,progress:0}
   // Leave the cradle on the lodge floor until the room changes.
   emptyCradle=k==='sax'
   api.fx(k==='beat'?'clack':'cloth',.6)
   api.save()
   api.toast(spec.receipt,3200)
  }
  const takeHome=s.room===spec.room?move:null
  if(inspect||Spools.recording||!api.playHere)api.show(spec.title,host=>CedarStudio.open(host,k,s,api,spec.title,takeHome))
  else api.playHere(k,takeHome)
  return true
 }

 window.CedarSession={
  inspect:(k,s,api)=>play(k,s,api,true),
  onLap:s=>sprite('beat',false,0,CedarBeat.step(),RoomArt.refined(s),s.discover.beats,'lap')
 }
 const cache=new Map()
 const saxHeld=()=>window.RoomMusic?.pose()?.kind==='sax'
 function sprite(k,upright,dim,step,refined=false,beats,part=''){
  if(k==='sax'&&saxHeld())part='stand'
  const id=[k,upright,dim,step,refined,part].join('/')
  // Changing bank or pad replaces the last drawing for this position of
  // the clock, so editing the music can't grow the cache.
  const panel=refined&&k==='beat'?4*(beats?.track||0)+(beats?.bank||0):0
  const hit=cache.get(id)
  if(hit?.panel!==panel){
   const [w,h]=cases[k].size,c=document.createElement('canvas'),scale=SceneRaster.scale
   c.width=Math.ceil((w+12)*scale)
   c.height=Math.ceil(((upright?41:h)+12)*scale)
   const g=c.getContext('2d')
   g.translate(8,8);g.scale(scale,scale)
   SessionArt[k](g,step,upright,refined,beats,part)
   if(dim||k!=='beat'){
    g.globalCompositeOperation='source-atop'
    g.fillStyle=dim===2?'rgba(21,15,36,.43)':dim===3?'rgba(24,14,30,.34)':dim?'rgba(61,25,28,.17)':'rgba(74,38,30,.09)'
    g.fillRect(-6,-6,w+12,h+24)
   }
   cache.set(id,{c,panel})
  }
  return cache.get(id).c
 }
 function under(g,s,v,t,night){
  for(const k of ids){
   const empty=k==='sax'&&emptyCradle&&s.room==='lodge'
   if(!empty&&!present(s,k))continue
   const home=s.room==='music', [x,y]=home?cases[k].home:cases[k].there
   if(k==='beat'&&v.player?.playing?.kind==='beat')continue
   const dim=(s.room==='lodge'&&v.projecting||home&&night&&!s.lamps.music)?2:s.room==='lodge'&&WeatherArt.hour(s).night>.5?3:night||s.room==='basement'?1:0
   const tile=sprite(k,!home&&k==='beat',dim,k==='beat'?CedarBeat.step():-1,RoomArt.refined(s),s.discover.beats,empty?'stand':'')
   SceneRaster.stamp(g,tile,x,y,8,8)
  }
 }
 // Clip to the actual silhouette, including gaps around the bell and
 // between the stand legs. Build once from the same aligned sprite.
 const rackMasks=new Map()
 function clip(g,s,x,y){
  if(s.room!=='music'||!present(s,'sax')||x<280||x>418||y>488)return
  const empty=saxHeld()
  let rackMask=rackMasks.get(empty)
  if(!rackMask){
   rackMask=new Path2D()
   rackMasks.set(empty,rackMask)
   rackMask.rect(0,0,960,540)
   const c=sprite('sax',false,0,-1),w=c.width,h=c.height
   const a=c.getContext('2d').getImageData(0,0,w,h).data
   const [left,top]=cases.sax.home,z=SceneRaster.scale
   const dx=Math.round(left*z)-8,dy=Math.round(top*z)-8
   for(let j=0;j<h;j++){
    let start=-1
    for(let i=0;i<=w;i++){
     if(i<w&&a[(j*w+i)*4+3]>=155){if(start<0)start=i}
     else if(start>=0){
      rackMask.rect((dx+start)/z,(dy+j)/z,(i-start)/z,1/z)
      start=-1
     }
    }
   }
  }
  g.clip(rackMask,'evenodd')
 }
 function keepsakes(s){
  const found=s.discover.instruments
  return ids.filter(k=>found?.[k]).map(k=>{
   const {room,title,note,size}=cases[k]
   return {id:key(k),kind:'Instrument',room,title,note,...found[k],fine:3,paint(g){
    const [w,h]=size,r=Math.min(100/w,80/h)
    g.save()
    g.translate((112-r*w)/2,(88-r*h)/2)
    g.scale(r,r)
    SessionArt[k](g,-1,false,RoomArt.refined(s,'music'),s.discover.beats)
    g.restore()
   }}
  })
 }
 function enter(s){
  delivery=null
  emptyCradle=false
  if(!window.RoomMusic?.carrying())CedarLoops.leave()
  House.saxStand(!!s.discover.instruments?.sax)
  if(ids.some(k=>present(s,k)))Scene.load('worktop')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)CedarLoops.leave()})
 window.addEventListener('pagehide',()=>CedarLoops.leave())
 Discover.add({items,use,under,clip,keepsakes,enter,tick})
})()
