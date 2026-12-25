/* The long way home. The skis stand by the hut on Bellweather Peak. The run
   goes down past everything the climb went up, and ends at the lower station
   where the climb began. See ski-mountain.js for the hill, ski-ride.js for
   how it feels and ski-view.js for how it looks. */
window.Ski=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,round,exp,hypot}=Math
 const M=window.SkiMountain,{clamp,mix,ease}=M
 const W=1584
 const ride=SkiRide.make(),a=ride.a
 a.pitch=0;a.sx=0
 let S,A,pad=null,touch=0,tracks=[],line=null,place='',held=false,ready=false,slow=0,frames=0,cw=1,extent=960,clock=0,finish=0,ghost=0
 // One old line in the snow per day. New snow covers it.
 const saved=s=>s.discover.ski
 function keep(more){S.discover.ski={...S.discover.ski,...more}}
 function begin(s,z,x){
  tracks=[];ride.place(z,x);place=placeAt(z).id;finish=0;clock=0;a.done=false;a.go=false;a.pitch=0
  SkiRunner.begin();SkiView.begin(z);SkiView.follow(0,a,s,extent*4/3,true)
  const old=saved(s)
  line=old?.day===s.day&&old.line?unpack(old.line):null
 }
 const placeAt=z=>M.PLACES.findLast(p=>z>=p.z)||M.PLACES[0]
 // The line he took, small enough to keep. Tenths of a metre from the middle.
 function pack(list){
  const out=[];let next=0
  for(const t of list)if(t.z>=next){out.push(round((t.x-M.centre(t.z))*10));next=t.z+6}
  return out
 }
 function unpack(p){
  return p.map((u,i)=>{const z=i*6;return {x:M.centre(z)+u/10,z,yaw:0,slip:0}}).map((t,i,l)=>{const n=l[i+1]||t;return {...t,yaw:Math.atan2(n.x-t.x,max(.1,n.z-t.z))}})
 }
 function enter(s,api,from){
  pad?.remove();pad=null;input.reset()
  if(s.room!=='ski'){
   SkiSound.stop()
   if(from==='ski'){SkiView.drop();ready=false}
   return
  }
  S=s;A=api
  // A reload puts him back at the last place he had come to.
  const at=from==null?M.PLACES.find(p=>p.id===saved(s)?.at):null
  begin(s,at&&at.id!=='foot'?at.z+5:4)
  if(from)keep({at:'top'})
  pad=window.MountainPad?.({press:input.press,release:input.release,turn:d=>{touch=d}},'Hold to crouch. Let go to jump.','windward')
  pad?.classList.add('ski')
  ready=true
  window.FieldActivities?.start(s,'ski')
 }
 const input=(()=>{
  const keys=new Set()
  const press=()=>ride.press(),release=()=>ride.release()
  function key(k,e,s){
   if(k===' '||k==='arrowup'||k===s.keys.up||k==='enter'||k===s.keys.use){if(!e.repeat){if(!keys.size)press();keys.add(k)}return true}
   return k===s.keys.call
  }
  window.addEventListener?.('keyup',e=>{const k=e.key.toLowerCase();if(keys.delete(k)&&!keys.size)release()})
  function reset(){const on=keys.size||a.held;keys.clear();if(on)a.held=false;pad?.cancelTouches?.();touch=0}
  window.addEventListener?.('blur',reset)
  return {key,reset,press,release}
 })()
 const told={}
 function hint(id,text,ms=4600){
  if(told[id]||saved(S)?.told?.[id])return
  told[id]=true;keep({told:{...saved(S)?.told,[id]:true}});A.toast(text,ms)
 }
 function traverse(s,v,api,dt,keys){
  if(!ready)return true
  S=s;A=api
  const on=d=>keys.has('arrow'+d)||keys.has(s.keys[d])
  const dir=clamp(+on('right')-+on('left')+touch,-1,1)
  if(dt){
   clock+=dt
   if(finish)finish+=dt
   const events=ride.advance(dt,finish?0:dir,on('down'))
   // Skis follow the arc through the air and the slope on the ground.
   const want=a.air?clamp(a.vy/max(6,a.speed),-.75,.5):0
   a.pitch+=(want-a.pitch)*(1-exp(-dt*7))
   for(const o of M.MARKS)if(o.hit!=null)o.bent=.34*exp(-(a.clock-o.hit)*2.6)*cos((a.clock-o.hit)*13)
   if(a.mode==='ride'&&!a.air&&a.speed>.4){
    const l=tracks[tracks.length-1]
    if(!l||hypot(l.x-a.x,l.z-a.z)>.55)tracks.push({x:a.x,z:a.z,yaw:a.yaw,slip:clamp(a.slip*1.4)})
   }else if(tracks.length&&!tracks[tracks.length-1].gap)tracks.push({x:a.x,z:a.z,gap:true})
   for(const e of events)happen(e,s,api)
   SkiRunner.advance(dt,a,events,s.calm)
   SkiSound.advance(s,a,events)
   SkiView.lay(a.z,60)
   SkiView.follow(dt,a,s,extent*4/3)
   notes(s,dir)
   const p=placeAt(a.z)
   if(p.id!==place){place=p.id;if(p.id==='woods')lift().catch(()=>{});if(p.id!=='foot'){keep({at:p.id});api.save()}SkiSigns.show(p,a)}
   SkiSigns.advance(dt);SkiAir.dt=dt
  }
  s.p.x=W/2;s.p.y=420;s.p.dir='up';s.p.seat=null
  Object.assign(s.dog,{room:'ski',x:W/2,y:414,bed:false,couch:false,dir:'down'})
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:'up',calm:s.calm}
  v.pet={t:v.t,pose:'stand',dir:'down'}
  if(finish>2.4&&!s.done){finish=-1e9;arrive(s,api)}
  return true
 }
 function notes(s,dir){
  const finger=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,b=finger?'▲':'Space'
  if(!a.go&&clock>.9)hint('go',finger?'Slide a thumb left and right to turn. Hold ▲ to crouch and go faster.':'Left and right turn the skis. Hold Space to crouch and go faster.',6000)
  if(a.z>172&&a.z<205)hint('pop','Let go of '+b+' at the lip to jump.',3800)
  if(a.z>585&&a.z<612)hint('gap','Take the cracks with some speed, or find the bridge.',4200)
  if(a.speed>21&&a.z>300)hint('stop','Too fast? Hold a turn until the skis are across the hill.',4400)
  if(a.z>1118&&a.z<1160)hint('fork','Left is the Chimney. Right goes round.',3800)
  if(a.z>1600&&a.z<1640&&a.speed<9)hint('glide','Crouch to keep gliding.',3000)
 }
 function happen(e,s,api){
  if(e.type==='bell'){Climb.chime?.([293.665,369.994,440][e.n],1.2);ringing[e.n]=a.clock;const n=a.rung;if(n.length===3&&!saved(s)?.bells){keep({bells:s.day||1});Journal.remember?.(s,'skiBells','I rang all three trail bells on the way down without stopping.')}}
  if(e.type==='land'&&e.turns&&!saved(s)?.spun){keep({spun:true});Journal.remember?.(s,'skiSpin','All the way round in the air, and landed it. I think he had his eyes shut.')}
  if(e.type==='done'){finish=.001;keep({at:'foot'})}
 }
 const ringing={}
 function arrive(s,api){
  const now=pack(tracks),old=saved(s)
  keep({runs:(old?.runs||0)+1,line:now,day:s.day,minute:s.minute,falls:a.falls,first:old?.first||{day:s.day,minute:s.minute}})
  if(!old?.runs)Journal.remember?.(s,'skiRun','We skied all the way from the top of Bellweather to the tram station. He watched where we had been the whole way down.')
  api.save()
  SkiCard.open(s,api,now,old?.line)
 }
 // ---- what the room looks like
 const cam=()=>SkiView.cam
 function viewX(width){extent=width;return (W-width)/2}
 const dusk=s=>{const m=s.minute;return {blue:1-clamp((m-296)/94)*clamp((1164-m)/96),gold:clamp(1-abs((m<720?365:1084)-m)/126)*(1-s.rain)}}
 function landscape(g,art,s,v){
  if(!ready)begin(s,4),ready=true
  const left=SceneRaster.snap((W-extent)/2),wide=round(extent*4/3)
  const t0=performance.now()
  g.save();g.translate(left,0);g.beginPath();g.rect(0,0,extent,540);g.clip();g.scale(.75,.75)
  if(line){const c=SkiView.cam.z;line.from=max(0,floor((c-2)/6));line.to=floor((c+165)/6)}
  const pic=SkiView.render(g,a,s,wide,cw,tracks,line)
  cable(g,s,v)
  g.imageSmoothingEnabled=false
  g.drawImage(pic,0,0)
  const spent=performance.now()-t0
  // A slow machine gets wider columns before it gets fewer frames.
  if(++frames>20&&cw===1){slow=mix(slow,spent,.06);if(slow>13.5)cw=2}
  g.restore()
 }
 function cable(g,s,v){
  // It hangs behind the trees, so it goes down first.
  const t=M.MARKS.filter(m=>m.kind==='tower'||m.kind==='station')
  g.save();g.strokeStyle='#1a1b2ccc'
  let last=null
  for(const m of t){
   const y=M.height(m.x,m.z)+(m.kind==='station'?12.8:15.4),p=SkiView.project(m.x+(m.kind==='station'?7:0),y,m.z)
   if(last&&p[2]>4&&last[2]>4){g.lineWidth=clamp(90/p[2],1,3);g.beginPath();g.moveTo(last[0],last[1]);g.quadraticCurveTo((last[0]+p[0])/2,(last[1]+p[1])/2+14,p[0],p[1]);g.stroke()}
   last=p
  }
  g.restore()
 }
 function actors(g,s,v,t,night){
  const left=SceneRaster.snap((W-extent)/2),w=round(extent*4/3),{blue,gold}=dusk(s)
  g.save();g.translate(left,0);g.beginPath();g.rect(0,0,extent,540);g.clip();g.scale(.75,.75)
  SkiRunner.draw(g,a,blue)
  SkiAir.draw(g,s,a,w,{blue,gold},v.t)
  SkiSigns.draw(g,w)
  g.restore()
  return true
 }
 const room={title:'The way down',climb:true,art:'bluepeaks',directArt:true,refineForeground:true,outside:true,width:W,height:540,
  needs:SkiView.NEED,arrival:[W/2,420,'up'],bounds:[14,200,W-14,540],
  trail:{point:()=>({x:W/2,y:420}),contains:()=>true,route:(p,q)=>[q],cross:()=>[420,10],pace:()=>1},
  describe:()=>placeAt(a.z).name,key:input.key,resetInput:input.reset,traverse,viewX,viewpoint:()=>false,touch:()=>true,landscape,actors}
 // ---- the two ends
 const SKIS=[560,432]
 function items(s,put){
  if(s.room==='crest')put('skiDown','Ski down to the forest',SKIS[0]-30,300,60,136,SKIS[0]+34,440,'left')
  if(s.room==='station'&&saved(s)?.runs&&Upperline.running(s))put('skiUp','Back up with the skis',540,300,56,130,600,424,'left')
 }
 function use(id,s,api){
  if(id==='skiDown'){api.fx('cloth',.5);api.go('ski');return true}
  if(id==='skiUp'){again(s,api);return true}
 }
 // The view from the car is painted from two more pictures.
 const lift=()=>Promise.all(['inlet-sky','deck'].map(n=>Scene.load(n)))
 async function again(s,api){
  const room=s.room
  try{await lift()}catch{api.go('station',632,424,'left');return}
  if(s.room!==room)return
  CedarLift.ride(s,api,{up:true,title:'Up to Bellweather Peak',arrive:()=>api.go('crest',SKIS[0]+70,444,'left')})
 }
 function pair(g,x,y,lean){
  // Stood up in the snow, tips together, poles over them
  const l=(w,c,...p)=>{g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  g.save();g.translate(x,y);g.rotate(lean)
  g.fillStyle='#23356a55';g.beginPath();g.ellipse(14,2,26,5,0,0,PI*2);g.fill()
  for(const q of [1,-1]){
   const top=q*2,foot=q*11
   l(9,'#1d1420',foot,0,top,-112,top+q*5,-120);l(6.2,'#c06a2c',foot,-1,top,-112,top+q*4,-119);l(2,'#ffc169',foot-2,-2,top-2,-110);l(1.8,'#a5371f',foot+1,-10,top+1,-104)
   g.fillStyle='#1d1420';g.fillRect(mix(foot,top,.42)-6,-54,12,8);g.fillStyle='#8d4827';g.fillRect(mix(foot,top,.42)-4.5,-52.5,9,5)
  }
  for(const q of [1,-1]){l(3.6,'#1d1420',q*22,-1,-q*9,-98);l(1.7,'#cbd5e8',q*22,-1,-q*9,-98);l(5.6,'#1d1420',-q*6.6,-90,-q*9.4,-100);l(3.6,'#a5371f',-q*6.6,-90,-q*9.4,-100)}
  g.fillStyle='#f3f5ff';g.beginPath();g.ellipse(0,1,20,5,0,0,PI*2);g.fill()
  g.restore()
 }
 function under(g,s){
  if(s.room==='crest')pair(g,SKIS[0],SKIS[1],-.03)
  if(s.room==='station'&&saved(s)?.runs)pair(g,568,430,.05)
 }
 Discover.add({rooms:{ski:room},enter,items,use,under,keepsakes:s=>SkiCard.keepsakes(s)})
 return {a,ride,begin,unpack,pack,again,placeAt,dusk,get tracks(){return tracks},get extent(){return extent}}
})()
