/* Bellweather. Heights are measured along the centre of the painted tread.
   A walker keeps a lateral position on it, including over the narrow bridge.
   The same cross sections govern taps, feet, the dog, and saved positions. */
window.Alpine=(()=>{
 'use strict'
 const W=1620,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,f)=>a+(b-a)*f
 const names={ravine:'Cedar Falls',timberline:'Blue Tarn',saddle:'High Saddle',crest:'Bellweather Peak'}
 const sections={
  ravine:[[0,446,32],[126,433,30],[303,408,27],[486,387,19],[585,375,11],[617,373,5],[977,373,5],[1015,371,11],[1191,347,23],[1422,317,26],[1620,293,24]],
  timberline:[[0,468,38],[279,447,32],[504,430,27],[806,406,24],[975,391,24],[1170,370,24],[1364,348,23],[1543,328,22],[1620,320,22]],
  saddle:[[0,510,14],[43,492,15],[75,480,16],[102,462,14],[128,448,14],[159,435,16],[188,435,17],[266,441,20],[457,416,21],[693,385,20],[955,358,16],[1085,344,14],[1190,337,15],[1349,316,16],[1450,306,16],[1568,292,17],[1620,289,16]],
  crest:[[0,426,29],[225,443,35],[392,448,44],[602,448,49],[1100,448,49],[1350,446,41],[1500,439,40],[1620,427,32]]
 }
 const title=r=>r==='station'?'Tram station':Discover.rooms[r]?.title||r
 const rooms={},left=26,right=W-left
 const snow=(x,y,r)=>r==='crest'||r==='saddle'&&x>1050+Math.sin(y*.09)*32
 function trail(r){
  const knots=sections[r]
  function cross(x){
   let i=1
   while(i<knots.length-1&&x>knots[i][0])i++
   const a=knots[i-1],b=knots[i],t=clamp((x-a[0])/(b[0]-a[0]))
   return [mix(a[1],b[1],t),mix(a[2],b[2],t)]
  }
  function point(x,y){
   x=clamp(x,left,right)
   const [h,w]=cross(x)
   return {x,y:clamp(y??h,h-w,h+w)}
  }
  function contains(x,y){
   if(x<left||x>right)return false
   const [h,w]=cross(x)
   return Math.abs(y-h)<=w+.001
  }
  function step(p,x,y){
   x=clamp(x,left,right)
   const [a,b]=cross(p.x),[h,w]=cross(x)
   p.y=h+clamp((p.y-a)*w/b+y-p.y,-w,w)
   p.x=x
  }
  function route(origin,target){
   const end=point(target.x,target.y),a=origin.x,b=end.x,dx=b-a
   if(Math.abs(dx)<1)return [end]
   const [h,w]=cross(a),[H,B]=cross(b)
   const lane=clamp((origin.y-h)/w,-1,1),finish=(end.y-H)/B
   const markers=knots.filter(([x])=>x>Math.min(a,b)&&x<Math.max(a,b))
   if(dx<0)markers.reverse()
   const path=[]
   let x=a
   for(const [stop] of markers.concat([[b]])){
    const last=x,count=Math.ceil(Math.abs(stop-last)/30)
    for(let i=1;i<=count;i++){
     x=mix(last,stop,i/count)
     const [mid,spread]=cross(x)
     path.push({x,y:mid+spread*mix(lane,finish,(x-a)/dx)})
    }
   }
   return path
  }
  // Shorter steps on the uphill side of the pass. The wind eases in
  // the lee of the outcrop. No stamina bar, lockouts or forced pauses.
  function pace(x,dx,t,s){
   if(r==='crest')return .94
   const rise=(cross(x-12)[0]-cross(x+12)[0])/24
   let factor=1-clamp(rise*dx*.9,0,.29)
   if(r==='saddle'){
    const exposed=clamp((x-464)/200)*clamp((1480-x)/240)
    factor*=.94-exposed*(s.calm?.07:.07+.07*Math.cos(t*1.4))
   }
   return factor
  }
  return {contains,step,point,route,pace,cross}
 }
 for(const [r,title] of Object.entries(names)){
  const path=trail(r)
  rooms[r]={title,art:r,width:W,outside:true,landscape,directArt:r==='saddle',refineForeground:true,trail:path,bounds:[left,240,right,526],
   arrival:[164,path.cross(164)[0],'right'],needs:({ravine:['inlet-sky','station'],timberline:['cirque','station'],saddle:['station'],crest:['bluepeaks','valley','station','inlet-sky','deck','crest-shade.webp']})[r]||[],postcard:r==='crest'?0:310}
 }
 function leaveHut(api){api.go('crest',448,418,'down')}
 function onward(s,api){
  const next=s.room==='station'?Climb.trailhead(s):Climb.next(s.room)
  if(!next)return false
  // Walk out of the picture before it fades.
  if(api.through&&s.p.x>=(s.room==='station'?900:W-120)&&!s.calm)api.through(next,...Discover.rooms[next].arrival)
  else api.go(next)
  return true
 }
 const bells={ravine:[1034,354,1270],timberline:[1047,350,1910],saddle:[1122,318,2530]}
 function items(s,A){
  const r=s.room
  if(r==='station'){
   const next=Climb.trailhead(s)
   const start=next==='lanternwood'&&(!s.discover.lanternwood?.home||s.discover.peakTrail==='crest')
   A('peakStart',(start?'Climb · ':'Continue · ')+title(next),855,218,105,304,920,421,'right')
   return
  }
  if(!rooms[r])return
  const {trail}=rooms[r]
  if(r!=='crest'){
   A('peakOn',title(Climb.next(r)),W-114,trail.cross(W)[0]-123,114,218,W-40,trail.cross(W-40)[0],'right')
   const [x,y,alt]=bells[r]
   // Reach the cord from the side without stepping off the bridge.
   const hand=trail.point(x-48,y+22)
   A('peakBell','Trail bell · '+alt+' m',x-38,y-111,82,119,hand.x,hand.y,'right')
   if(r==='timberline')A('peakPool','Sit by the water',592,300,355,78,639,404,'up')
  }else{
   A('peakDoor','Mountain refuge',397,250,100,150,448,412,'up')
   A('peakView','Look across the valley',1211,279,170,128,1292,412,'up')
  }
 }
 function use(id,s,api){
  const r=s.room
  if(!rooms[r]&&r!=='station')return false
  switch(id){
   case 'peakStart':case 'peakOn':return onward(s,api)
   case 'peakDoor':api.fx('door');api.go('refuge');return true
   case 'peakView':PeakView.open(s,api);return true
   case 'peakPool':AlpineSeat.rest(s,api);return true
   case 'peakBell':ring(s,api);return true
  }
  return false
 }
 function edge(s,api,dx,dy){
  const {x,y}=s.p,r=s.room
  if(r==='station'&&dx>.6&&x>=925)return onward(s,api)
  if(!rooms[r])return false
  if(dx>.6&&x>=W-34)return onward(s,api)
  if(r==='crest'&&dy<-.6&&Math.abs(x-448)<37&&y<414){api.act('peakDoor');return true}
 }
 function enter(s,api,from){
  if(cache&&cache.r!==s.room){
   SceneRaster.release(cache.foreground,cache.back,cache.refinedFront,nightLayer)
   cache=nightLayer=null
  }
  if(coming&&coming.r!==s.room&&coming.r!==Climb.next(s.room))forget()
  if(s.room!=='saddle'&&tread){
   SceneRaster.release(tread)
   tread=null
  }
  // Only warm actual scene assets. The tall levels stream their own art.
  const next=s.room==='station'?Climb.trailhead(s):Climb.next(s.room)
  if(rooms[next]){
   Scene.load(next)
   for(const asset of rooms[next].needs)Scene.load(asset)
  }
  if(s.room==='crest')Scene.load('refuge')
 }
 // Compose at the same sampling density as the other rooms. The ground,
 // bridge, the near crag, and hut are fixed to the walkers. Separate the
 // skyline only on entry, including the gaps in the needles of the larch.
 const relief={ravine:'inlet-sky',timberline:'cirque',crest:'bluepeaks'}
 const profile={
  timberline:[[210,181],[222,185],[237,171],[260,175],[298,163],[307,151],[334,161],[370,156],[404,160],[441,152],[517,154],[547,149],[585,153],[627,144],[664,143],[696,139],[720,139],[743,133],[776,124],[797,131],[814,125],[848,125],[865,117],[900,120]],
  saddle:[[0,236],[10,228],[16,226],[23,220],[30,221],[37,221],[46,217],[50,217],[57,221],[65,225],[69,225],[77,227],[80,232],[104,233],[132,232],[155,218],[175,216],[194,222],[245,212],[264,217],[287,204],[303,203],[314,211],[352,208],[374,201],[397,192],[416,197],[446,197],[461,188],[475,188],[487,194],[521,188],[535,185],[550,178],[560,174],[577,172],[591,163],[607,164],[622,148],[646,137],[659,117],[673,106],[688,109],[700,82],[713,75],[720,57],[729,46],[737,42],[751,49],[761,23],[772,0],[900,0]],
  crest:[[0,216],[37,210],[49,207],[54,199],[64,199],[78,193],[82,195],[82,153],[77,146],[77,143],[69,142],[65,135],[74,113],[80,105],[84,96],[98,95],[98,77],[96,77],[96,72],[106,69],[106,57],[103,55],[110,50],[117,50],[122,55],[119,58],[119,69],[129,72],[129,95],[147,88],[166,87],[184,86],[217,90],[235,86],[255,88],[261,90],[277,91],[284,92],[303,122],[308,134],[302,145],[296,146],[292,153],[292,195],[313,212],[334,212],[378,216],[445,214],[488,218],[570,214],[621,218],[668,215],[683,209],[685,203],[694,196],[692,187],[704,179],[708,170],[713,167],[715,163],[726,163],[732,168],[732,173],[739,177],[738,183],[744.5,186],[745,197],[757,213],[791,215],[830,219],[869,212],[900,217]]
 }
 const rad=Math.PI*2,snap=SceneRaster.snap,random=n=>Math.abs(Math.sin(n*371.455+118.1)*10365.47)%1
 let cache=null
 // Reuse the source painting for both planes of the pass. Only the
 // eagle's small patch of sky needs replacing for live bird visits.
 let tread
 function ridge(g,img,w,h){
  const sx=img.naturalWidth/2160,sy=img.naturalHeight/720
  g.drawImage(img,0,0,w,h)
  g.drawImage(img,655*sx,63*sy,94*sx,58*sy,557*w/2160,63*h/720,94*w/2160,58*h/720)
 }
 function eagleCel(img){
  const bird=document.createElement('canvas')
  bird.width=94;bird.height=58
  const b=bird.getContext('2d')
  const sx=img.naturalWidth/2160,sy=img.naturalHeight/720
  b.drawImage(img,557*sx,63*sy,94*sx,58*sy,0,0,94,58)
  try{
   const wing=b.getImageData(0,0,94,58),d=wing.data
   for(let k=0;k<d.length;k+=4)d[k+3]=Math.round(255*clamp((203-d[k+2]+d[k])/93))
   b.putImageData(wing,0,0)
   return bird
  }catch(e){if(e.name!=='SecurityError')throw e}
 }
 // In both views the eagle turns on the same thermal, even while a
 // device is open. Coordinates are relative to the distant plate.
 function flight(s){
  if(BirdVisits.now('saddle',s)?.visit.i!==13)return null
  const time=s.calm?1:s.elapsed||0,phase=time*.105+.39
  const u=Math.sin(phase),a=Math.cos(phase),stroke=time%13.8
  const flap=stroke<1.2?Math.floor(stroke*10)%6:0
  const face=u>0?-1:1,tilt=face*(.14-.39*a)
  return {x:660+346*a,y:103+21*u+9*Math.cos(phase*2.7),
   distance:.81+.19*u,face,tilt,flap,
   behavior:flap?'Beating its wings':Math.abs(tilt)>.35?'Banking':'Riding a thermal'}
 }
 const saddleShift=x=>snap(clamp(x*.5,0,500))
 function eagleAt(s,v,pt){
  const f=flight(s)
  return f&&Math.hypot((pt.x-f.x-saddleShift(v.viewLeft||0))/44,(pt.y-f.y)/29)<=1
 }
 // These rocks, the tarn and the summit cairn sit on the near plane.
 // Project the same bird seen through the glass onto that plane.
 function nearBird(s){
  const room=s.room
  const wanted=room==='timberline'?19:room==='crest'?16:room==='ravine'?18:null
  if(!wanted||BirdVisits.now(room,s)?.visit.i!==wanted)return
  const sky=CedarBirds.skyAt(s.minute,s.rain,room)
  const f=CedarHabitat.frames(room,s,sky,s.calm)[0]
  const k=W/CedarHabitat.sites[room].width
  return {f,sky,k,x:f.x*k,y:f.y*k,scale:wanted===16?.48:.75}
 }
 function watchAt(s,v,pt){
  if(s.room==='saddle')return eagleAt(s,v,pt)
  const b=nearBird(s)
  return b&&!b.f.hidden&&Math.hypot(pt.x-b.x,pt.y-b.y+7)<20
 }
 function localBird(g,s){
  const b=nearBird(s)
  if(!b)return
  const {x,y,scale,k,f,sky}=b
  g.save()
  g.translate(snap(x),snap(y));g.scale(k*scale,k*scale)
  CedarHabitat.visitor(g,{...f,x:0,y:0},sky,s.calm?0:s.elapsed)
  g.restore()
 }
 function soar(g,dx,s){
  const f=flight(s)
  if(!f)return
  const {x,y,distance,face,tilt,flap}=f
  const bird=CedarBirds.plumage(13,{pose:'flight',flap})
  g.save()
  g.translate(snap(x+dx),snap(y))
  g.scale(face,1)
  g.rotate(tilt)
  // The same primaries open on the downstroke at either scale.
  // Let some of the blue haze through at this distance.
  g.globalAlpha=.53+.38*distance
  const k=.5*distance
  g.drawImage(bird,-64*k,-59*k,128*k,108*k)
  g.restore()
 }
 // Clip only the skyline. The rock and snow underfoot stay locked to
 // the trail. No full-size auxiliary canvas or pixel readback is needed.
 const skyline=new Path2D()
 skyline.moveTo(0,0)
 for(const [x,y] of profile.saddle)skyline.lineTo(x*W/900,y*540/300)
 skyline.closePath()
 // Paint just the tread and snow banks, in the same 2160 x 720
 // coordinates as the original art pass. The upper slope stays live.
 function pathBand(img,s){
  const band=document.createElement('canvas')
  band.width=2000;band.height=400
  const b=band.getContext('2d')
  if(!b||b.isContextLost?.()){SceneRaster.release(band);return false}
  b.translate(-160,-270)
  b.drawImage(img,0,0,2160,720)
  RoomArt.get(s).paint(b,s,'saddle')
  return band
 }
 function pass(g,img,s,v,t,blue,night,dawn){
  const dx=saddleShift(v.viewLeft||0),refined=RoomArt.refined(s)
  g.save()
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='low'
  g.drawImage(img,0,0,W,540)
  if(refined){
   tread??=pathBand(img,s)
   if(tread)g.drawImage(tread,120,202.5,1500,300)
   else{
    g.save();g.scale(.75,.75);RoomArt.get(s).paint(g,s,'saddle');g.restore()
   }
  }
  g.clip(skyline)
  g.save();g.translate(dx,0)
  ridge(g,img,W,540)
  if(dx){g.scale(-1,1);ridge(g,img,W,540)}
  g.restore()
  g.imageSmoothingEnabled=false
  soar(g,dx,s)
  // Out over the drop. The edge of the path hides its sill.
  GondolaStops.line(g,s)
  g.restore()
  RoomArt.animate(g,s,v,t,night,dawn)
  GondolaStops.car(g,s,t)
  waymarks(g,s,t)
  light(g,s,blue)
  if(blue>.05){
   g.save()
   g.clip(skyline)
   g.globalCompositeOperation='screen'
   sky(g,'saddle',dx,t,s,blue)
   g.restore()
  }
  if(blue>.01)moonlit(g,s,blue)
  GondolaStops.lamps(g,s,t,blue)
 }
 const blueKey=(r,g,b)=>Math.min(clamp((b-84)/40),clamp((b-g+12)/20),clamp((b-r+9)/16))
 const trunks=new Path2D('M39 31L35 58L26.8 91L23.8 118L29 144L42 169L60 195H0L19 183L13.5 162L8.5 145L6 125L7.5 104L11.5 87L18 67L24 52L28 38Z'+
  'M72 80L60.5 105L58.5 118L57 138L61.5 156L73 176L89 191L62 183L56 172L51 156L48.5 140L49 123L52 112L58 102L62.5 90L67 82Z')
 // Slivers of hillside that run right up to a needle, traced by hand.
 const crumbs={
  ravine:new Path2D('M105.5 124L119 126V132L112 132L105 128ZM118.5 139.5L126 139V143H118.5ZM127 139L131 140V143H127ZM179 148H197V151.3H179Z'),
  timberline:new Path2D('M29 138L40 139V144L29 142ZM41.5 136L48 136V140H41.5ZM61.4 138.5L66 138.5L71.5 141V145L61.4 142Z')
 }
 function prepare(tile,r,distant=Scene.art(relief[r])){
  const foreground=document.createElement('canvas')
  foreground.width=tile.width;foreground.height=tile.height
  const g=foreground.getContext('2d')
  g.drawImage(tile,0,0)
  // Coordinates on a 900 by 300 tracing of the mountain.
  const f=foreground.width/900,contour=profile[r]
  if(contour){
   g.save();g.scale(f,f)
   g.beginPath();g.moveTo(r==='timberline'?210:0,0)
   for(const [x,y] of contour)g.lineTo(x,y)
   g.lineTo(900,0);g.closePath()
   g.globalCompositeOperation='destination-out'
   g.fill('evenodd');g.restore()
  }
  if(r==='timberline'||r==='ravine'){
   const w=Math.ceil(310*f),h=Math.ceil(200*f)
   try{
    const pixels=g.getImageData(0,0,w,h),d=pixels.data
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
     if(!d[i+3])continue
     const X=x/f,Y=y/f,red=d[i],green=d[i+1],b=d[i+2]
     let key=0
     if(r==='ravine'){
      // The main opening, then the slits either side of the old trunks.
      if(X>71&&X<249&&Y<162){
       const range=clamp((162-Y)/12)*clamp((X-71)/2)*clamp((249-X)/2)
       key=range*Math.max(blueKey(red,green,b),Y<140?SceneRaster.air(red,green,b):0)
      }else if(X>19&&X<42&&Y<118||X>253&&X<267&&Y<100)key=SceneRaster.air(red,green,b)
     }else if(X<210&&Y<=154+X*.21){
      key=Math.max(blueKey(red,green,b),Y<112?SceneRaster.air(red,green,b):0)
     }
     d[i+3]*=1-key
    }
    SceneRaster.sweep(pixels,r==='ravine'?420:260,(x,y)=>y/f<(r==='ravine'?149:150+x/f*.21))
    g.putImageData(pixels,0,0)
   }catch(e){if(e.name!=='SecurityError')throw e}
   g.save();g.scale(f,f);g.globalCompositeOperation='destination-out';g.fill(crumbs[r]);g.restore()
   if(r==='timberline'){
    // Blue shade in the bark matches the valley. Set both trunks back.
    g.save();g.scale(f,f);g.clip(trunks);g.drawImage(tile,0,0,900,300);g.restore()
   }
  }
  const back=distant?SceneRaster.prepare(distant,tile.width,tile.height):tile
  return {r,foreground,back}
 }
 // The trail he will step out on, painted by the other thread during the
 // climb below it. Without one it is painted when he gets there, as before.
 function*layers(r,[painting,distant]){
  const cut=prepare(SceneRaster.prepare(painting,W*SceneRaster.scale,540*SceneRaster.scale),r,distant)
  const pass=RoomArt.get({room:r,[r+'Art']:'refined'})
  const front=document.createElement('canvas')
  front.width=cut.foreground.width;front.height=cut.foreground.height
  const g=front.getContext('2d')
  g.imageSmoothingEnabled=false;g.drawImage(cut.foreground,0,0);pass.paint(g)
  const shut=pass.shut?.()||[]
  return Object.assign([cut.foreground,cut.back,front,...shut.map(o=>o.el)],{spots:shut.map(({x,y})=>({x,y}))})
 }
 let coming=null
 const painted={ravine:1,timberline:1}
 function forget(){if(coming?.job)window.ClimbPainter?.cancel(coming.job);coming=null}
 // True once there is nothing left to wait for.
 function warm(s,r){
  if(!painted[r]||cache?.r===r||!window.ClimbPainter||typeof createImageBitmap!=='function'||!RoomArt.refined(s,r))return true
  if(coming?.r===r)return !!(coming.failed||coming.job?.failed||coming.job?.layers)
  const art=[r,relief[r]].map(Scene.art)
  if(!art.every(Boolean)){[r,relief[r]].forEach(Scene.load);return false}
  forget()
  const mine=coming={r}
  Promise.all(art.map(a=>createImageBitmap(a))).then(bits=>{
   if(coming===mine)mine.job=ClimbPainter.ask(r,bits)
   else bits.forEach(b=>b.close())
  },()=>{mine.failed=true})
  return false
 }
 function arrived(r){
  const job=coming?.r===r&&coming.job
  if(!job?.layers){if(coming?.r===r)forget();return null}
  const [foreground,back,refinedFront,...rest]=job.layers
  RoomArt.get({room:r,[r+'Art']:'refined'}).shut?.(rest.map((el,i)=>({el,...job.spots[i]})))
  coming=null
  return {r,foreground,back,refinedFront}
 }
 function horizon(g,r,back,eye){
  const dx=snap(r==='ravine'?clamp((eye-365)*.39,-180,240):(eye-W*.5)*(r==='crest'?.65:.49))
  g.save()
  // Extend the far corners even when a field camera is panned beyond
  // the player's viewport. The visible landscape always fits one plate.
  const x=r==='ravine'?dx-339:dx
  const w=r==='ravine'?1035:W
  const h=r==='ravine'?351:540
  g.drawImage(back,x,0,w,h)
  if(x>0||x+w<W){
   g.translate(x>0?x:x+w,0);g.scale(-1,1)
   g.drawImage(back,x>0?0:-w,0,w,h)
  }
  g.restore()
  return dx
 }
 function sky(g,r,shift,t,s,blue){
  if(!blue)return
  g.save()
  const h=r==='ravine'?132:r==='saddle'?79:98
  const band=blue*(1-s.rain*.76)
  g.fillStyle='#fff6d4'
  for(let i=0;i<135;i++){
   const x=(random(i)*W+shift+W)%W,y=random(i+108)*h
   const n=i%9===2?1.5:.75
   g.globalAlpha=clamp(band*(1-y/h)*(.88+Math.sin(t*1.2+i)*.17))
   g.fillRect(snap(x),snap(y),n,n)
  }
  g.globalAlpha=1
  if(r==='crest'||Aurora.active(s,true))Aurora.sky(g,shift*.15-120,-47,W+240,163,t,band*(Aurora.active(s,true)?1:.65))
  if(r==='crest'){
   g.globalAlpha=.68*blue
   g.beginPath();g.arc(1350+shift,39,15.3,0,rad);g.clip()
   g.drawImage(cache.back,shift,0,W,540)
  }
  g.restore()
 }
 function light(g,s,blue){
  const high=s.room==='crest',rain=s.rain*(high?.44:1)
  // Below the inversion the rain is still visible from the peak.
  if(rain>.025){
   g.fillStyle='rgba(49,67,102,'+rain*(high?.33:.33*blue)+')'
   g.fillRect(0,0,W,540)
   // Snow needs cloud to fall from, even above the valley's.
   WeatherArt.overcast(g,0,0,W,540,rain*(1-blue)*(s.room==='saddle'?.75:1))
  }
  const gold=clamp(1-Math.abs((s.minute<720?365:1084)-s.minute)/126)*(1-rain)
  WeatherArt.lowSun(g,0,0,W,540,gold,s.minute<720)
  if(blue){
   const dye=g.createLinearGradient(0,0,0,540)
   dye.addColorStop(0,'#050b24ef');dye.addColorStop(.26,'#121838d9')
   dye.addColorStop(.61,high?'#101945c8':'#091839d9');dye.addColorStop(1,high?'#0d2055b5':'#0b1534da')
   // Preserve the luminance difference between a tread and a gap. The
   // pool of warm light is projected in scene space, including on the
   // separately drawn near rail, which shares the same lighting pass.
   let wash=dye
   if(rooms[s.room]){
    // Moonlight takes the colour out before it takes the light. Cool the
    // daytime greens and browns first, then multiply, so the lit side of
    // a rock stays clear of its shadow. A flat haze turned both to mud.
    g.save()
    g.globalAlpha=blue*.56
    g.globalCompositeOperation='color'
    g.fillStyle='#4f69a3'
    g.fillRect(0,0,W,540)
    g.globalAlpha=blue
    g.globalCompositeOperation='multiply'
    const moon=g.createLinearGradient(0,0,0,540)
    moon.addColorStop(0,'#26356c')
    moon.addColorStop(.32,high?'#465a8e':'#4a5f97')
    moon.addColorStop(.65,high?'#566ba0':'#5c74aa')
    moon.addColorStop(1,high?'#4a5e90':'#4a5f93')
    g.fillStyle=moon
    g.fillRect(0,0,W,540)
    g.restore()
    const veil=g.createLinearGradient(0,0,0,540)
    veil.addColorStop(0,'#050b2480')
    veil.addColorStop(.36,'#0d184024')
    veil.addColorStop(1,'#07112d1c')
    wash=veil
   }
   g.fillStyle=wash;g.globalAlpha=blue;g.fillRect(0,0,W,540);g.globalAlpha=1
  }
 }
 function landscape(g,tile,s,v,t,night,dawn){
  const r=s.room,eye=v.viewCenter??810
  g.imageSmoothingEnabled=false
  const blue=1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96)
  if(r==='saddle')return pass(g,tile,s,v,t,blue,night,dawn)
  if(!cache||cache.r!==r)cache=arrived(r)||prepare(tile,r)
  const refined=RoomArt.refined(s)
  const dx=horizon(g,r,cache.back,eye)
  // Use the finished crowns and roof for both the foreground and its
  // night mask. Keep references to retire the variants on room exit.
  const foreground=refined?(cache.refinedFront??=RoomArt.plate(cache.foreground,s,r)):cache.foreground
  // The cable crosses the sky, behind the trees. The car hangs this side of it.
  GondolaStops.line(g,s)
  g.drawImage(foreground,0,0,W,540)
  RoomArt.animate(g,s,v,t,night,dawn)
  // The hut is painted in morning sun. Shade its boards as that goes.
  const boards=r==='crest'&&Scene.art('crest-shade.webp'),dim=clamp(Math.max(blue,s.rain*.8))
  if(boards&&dim){g.save();g.globalAlpha=dim;g.drawImage(boards,0,0,W,540);g.restore()}
  localBird(g,s)
  const line={on:r!=='crest'||Upperline.running(s),front:foreground,cloud:refined&&RoomArt.get(s).cloud}
  GondolaStops.car(g,s,t,line)
  waymarks(g,s,t)
  light(g,s,blue)
  if(blue>.05){
   g.save()
   // Keep the atmospheric lights behind the roof, trees and crags.
   const c=nightLayer??=document.createElement('canvas')
   if(!c.dataset.made){c.width=tile.width;c.height=220;c.dataset.made='yes'}
   const b=c.getContext('2d')
   b.setTransform(SceneRaster.scale,0,0,SceneRaster.scale,0,0)
   b.clearRect(0,0,W,165)
   sky(b,r,dx,t,s,blue)
   b.globalCompositeOperation='destination-out'
   b.drawImage(foreground,0,0,W,540)
   b.globalCompositeOperation='source-over'
   g.globalCompositeOperation='screen'
   g.drawImage(c,0,0,W,165)
   g.restore()
  }
  if(blue>.01)moonlit(g,s,blue)
  GondolaStops.lamps(g,s,t,blue,line)
  if(r==='crest'){
   // Re-light the window and door of the snow shelter after the night wash.
   const lit=window.Refuge?.lit(s)
   if(blue||lit){
    g.save()
    const glow=g.createRadialGradient(290,305,8,290,305,112)
    glow.addColorStop(0,'#ffb43188');glow.addColorStop(1,'#ff903100')
    g.fillStyle=glow;g.globalAlpha=lit?.92:blue*.43;g.fillRect(171,181,235,245)
    g.globalAlpha=lit?.93:blue*.64
    if(refined)RoomArt.get(s).lamplight(g,lit)
    else{
     g.beginPath();g.rect(243,270,89,58);g.rect(431,287,31,26);g.clip()
     g.drawImage(tile,0,0,W,540)
     g.fillStyle=lit?'#ffac364b':'#ffb96e21';g.fillRect(227,219,245,129)
    }
    g.restore()
   }
  }
 }
 let nightLayer
 const ink='#291b22',cream='#ffe2a5'
 function box(g,x,y,w,h,c){
  g.fillStyle=c
  g.fillRect(snap(x),snap(y),snap(w),snap(h))
 }
 // Each trail sign has its own irregular cuts and grain, fixed in world
 // coordinates. The blaze is still recognizable under a coat of snow.
 function timber(g,x,y,w,h,seed){
  const upright=h>w
  box(g,x-1,y-1,w+2,h+3,ink)
  box(g,x,y,w,h,'#78432b')
  box(g,x,y,w-2,h-2,'#a26031')
  box(g,x,y,upright?w*.58:w-3,upright?h-2:h*.52,'#bb7540')
  for(let i=0;i<(w+h)*.83;i++){
   const a=random(i+seed),b=random(i+seed+218)
   const l=(i%3===0?3:7)*random(i+94)+1
   box(g,x+a*(w-2),y+b*(h-2),upright?1:Math.min((w-2)*(1-a)+1,l),upright?Math.min((h-2)*(1-b)+1,l):1,i%3?'#491e173f':'#ffca6360')
  }
  box(g,x,y,w-1,1.5,'#ffce7c')
  box(g,x,y,1.5,h-2,'#f8a856')
  box(g,x+w-2,y+1,2,h-1,'#4c2a24')
  box(g,x+1,y+h-2,w-2,2,'#5c3026')
 }
 function blaze(g,x,y,height){
  timber(g,x-6,y-height,12,height,x)
  box(g,x-5,y-height+6,9,15,'#ffe4a3')
  box(g,x-5,y-height+10,9,6,'#be361d')
  box(g,x-6,y-height+11,2,4,'#fa6a32')
  box(g,x+3,y-height+6,2,15,'#4a222863')
 }
 function pin(g,x,y){
  box(g,x-2,y-1,4,4,ink)
  box(g,x-1,y-1,2,2,'#d7ae70')
  box(g,x-1,y-1,1,1,'#ffedae')
 }
 function plate(g,x,y,w,text,arrow){
  timber(g,x,y,w,20,3)
  if(arrow){
   g.save()
   if(arrow<0){g.translate(2*x+w,0);g.scale(-1,1)}
   for(let i=0;i<10;i++){
    box(g,x+w-1+i,y+i-1,2,23-i*2,ink)
    box(g,x+w-2+i,y+i,2,20-i*2,i%2?'#ac6535':'#a35e2f')
    box(g,x+w-2+i,y+i,2,2,'#f6b15b')
   }
   g.restore()
  }
  pin(g,x+4,y+8);pin(g,x+w-6,y+8)
  letter(g,text,x+w/2,y,w-16,'#381c19',cream)
 }
 function letter(g,text,x,y,room,shade,face){
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle=shade;PanelType.draw(g,text,x+.75,y+10.5,12,room)
  g.fillStyle=face;PanelType.draw(g,text,x,y+9,12,room)
 }
 function contact(g,x,y,h){
  g.save();g.translate(x,y)
  g.fillStyle='#2519375e';g.beginPath()
  g.moveTo(-7,0);g.lineTo(h*.28,h*.16);g.lineTo(h*.28+10,h*.15);g.lineTo(6,-2);g.fill()
  for(let i=0;i<4;i++){
   g.fillStyle='rgba(32,16,25,'+(.16+i*.061)+')'
   g.beginPath();g.ellipse(0,0,16-3*i,4-i*.7,0,0,rad);g.fill()
  }
  g.restore()
 }
 function cup(g){
  for(let row=0;row<20;row++){
   const w=[2,4,4,5,7,8,8,8,8,8,8,9,9,10,10,11,12,13,13,12][row]
   box(g,-w,row,w*2,1.5,ink)
   if(row===19)continue
   box(g,-w+1.5,row,2*w-3,1.5,'#81422a')
   box(g,-w+1.5,row,w*1.23,1.5,'#da8337')
   box(g,-w*.68,row,w*.51,1.5,'#ffcf62')
   if(row>4&&row<11)box(g,-w*.56,row,1.5,1.5,'#fffbc6')
   if(row===7||row===14||row===17)box(g,-w+1,row,2*w-3,1.5,row===17?'#ffdf70':'#ab5527')
  }
  box(g,-3,19,6,4,ink);box(g,-2,19,4,3,'#a86639')
 }
 let stroke=-10,lastBell=''
 function waymarks(g,s,t){
  g.save()
  const r=s.room
  if(r!=='crest'){
   const x=W-74
   const [h,w]=rooms[r].trail.cross(x),y=snap(h-w-4)
   contact(g,x,y,86);blaze(g,x,y,86)
   plate(g,x-32,y-62,64,'PEAK',1)
   if(snow(x,y,r)){
    box(g,x-7,y-88,14,3,'#e4f5ff');box(g,x-4,y-89.5,9,1.5,'#fff')
    box(g,x-32,y-64,64,2,'#e4f5ff');box(g,x-21,y-65,17,1.5,'#fff')
    box(g,x-9,y-2,8,2,'#dbeaff')
   }
  }
  if(bells[r]){
   const [x,y,alt]=bells[r]
   g.translate(x,y)
   contact(g,14,0,105)
   timber(g,8,-111,13,111,alt)
   box(g,9,-98,10,7,'#3d1f23ab')
   timber(g,-25,-104,53,10,alt+1)
   pin(g,15,-100)
   box(g,-12,-94,5,8,ink);box(g,-11,-94,1.5,6,'#bc7c55')
   plate(g,-15,-45,57,alt+' M')
   box(g,9,-24,10,4,'#46231ec9')
   // The heavy shell pivots on its eye. The loose pull trails the
   // clapper, carried downwind by the same gusts as the blowing snow.
   const elapsed=t-stroke,wind=s.calm?0:AlpineAir.sound().wind||0
   const ring=!s.calm&&lastBell===r&&elapsed>=0&&elapsed<2.2
   const tug=ring?Math.sin(elapsed*14)*Math.exp(-elapsed*2):0
   const angle=.42*tug
   const bend=wind*(4+3*Math.sin(t*2.4)+1.8*Math.sin(t*4.1))+
    (ring?8*Math.sin(elapsed*14-.34)*Math.exp(-elapsed*1.9):0)
   g.translate(-10,-89)
   g.save();g.rotate(-angle);cup(g);g.restore()
   g.translate(snap(22*Math.sin(angle)),snap(22*Math.cos(angle)))
   let end
   for(let i=0;i<21;i++){
    const f=i/20
    end=-1.5-bend*f*(.4+.6*f)+Math.sin(i*.42)*.65
    box(g,end,i,3,1.5,'#4c201c');box(g,end,i,1.5,1,'#fe642f')
   }
   box(g,end-2,19,7,5,'#84251d');box(g,end-2,19,5,2,'#ff8044')
  }
  g.restore()
 }
 // The night wash dulls the paint. Moonlight picks the lettering out again,
 // with the boards still solid over their posts.
 function moonlit(g,s,blue){
  const r=s.room,put=(text,x,y,room)=>letter(g,text,x,y,room,'#0c1220','#a9bfd6')
  g.save();g.globalAlpha=blue*(.9-.25*s.rain)
  if(r!=='crest'){
   const x=W-74,[h,w]=rooms[r].trail.cross(x)
   put('PEAK',x,snap(h-w-4)-62,48)
  }
  if(bells[r]){const [x,y,alt]=bells[r];put(alt+' M',x+13.5,y-45,41)}
  g.restore()
 }
 function under(g,s,v,t,night){
  if(s.room!=='station')return
  g.translate(901,384)
  contact(g,0,0,115)
  blaze(g,0,0,103)
  plate(g,-37,-79,74,'PEAK',1)
  if(night||s.rain>.2){
   g.beginPath();g.rect(-7,-104,14,106);g.rect(-38,-80,76,23)
   g.moveTo(38,-80);g.lineTo(48,-68);g.lineTo(38,-57)
   if(night){
    // Moonlight on the wood and paint, as on the other signs.
    g.globalCompositeOperation='multiply';g.fillStyle='#3c4a72';g.fill()
    g.globalCompositeOperation='lighter';g.fillStyle='#0a1830';g.fill()
    g.globalCompositeOperation='source-over'
    letter(g,'PEAK',0,-79,58,'#0c1220','#c9dfef')
   }else{
    g.globalAlpha=s.rain*.29;g.fillStyle='#0c1d41';g.fill()
   }
  }
 }
 // Inharmonic partials with two slightly detuned rims, a second contact
 // of the clapper and a progressively longer reflection across the valley.
 const buffers=new Map()
 function soundBell(s,index,delay=0,weight=1,field=true){
  const a=Sound.ctx
  if(!a||s.muted||!s.volume||document.hidden)return
  const freq=[293.665,369.994,440,587.33][index]
  if(!buffers.has(index)){
   const b=a.createBuffer(1,Math.ceil(a.sampleRate*3.4),a.sampleRate)
   const samples=b.getChannelData(0)
   const modes=[[.5,.16,.47],[1,.35,.79],[1.005,.22,.52],[1.194,.09,.28],[1.498,.081,.49],[2.02,.155,.25],[2.71,.061,.13],[4.16,.037,.057]]
   for(let j=0;j<samples.length;j++){
    const t=j/a.sampleRate
    let q=0
    for(const [hz,amp,decay] of modes)q+=Math.sin(rad*freq*hz*t)*amp*Math.exp(-t/decay)
    samples[j]=q*clamp(t/.003)*clamp((3.4-t)/.16)
   }
   buffers.set(index,b)
  }
  const at=a.currentTime+delay+.02
  function strike(time,volume,pan,rate){
   const src=a.createBufferSource(),amp=a.createGain(),dir=a.createStereoPanner()
   src.buffer=buffers.get(index);src.playbackRate.value=rate
   amp.gain.value=volume*weight;dir.pan.value=pan
   src.connect(amp);amp.connect(dir)
   dir.connect(field&&s.ambience?Sound.fieldBus:Sound.playbackBus)
   src.onended=()=>{src.disconnect();amp.disconnect();dir.disconnect()}
   src.start(at+time)
  }
  strike(0,.25,.05,1)
  strike(.237,.064,.075,.998)
  strike(.51+.2*index,.056,-.72,1.002)
  strike(.93+.24*index,.031,.65,.996)
 }
 function peal(s){
  for(const [n,at,amp] of [[0,0,.87],[1,.52,.8],[2,1.04,.83],[1,1.83,.58],[0,2.1,.6],[2,2.65,.72],[3,3.19,.71]])soundBell(s,n,at,amp,false)
 }
 function ring(s,api){
  if(!bells[s.room])return
  const index=Object.keys(bells).indexOf(s.room)
  FieldActivities.start(s,'trailBells')
  lastBell=s.room;stroke=tickTime
  api.hold('reach',.51);api.react('note')
  soundBell(s,index)
  api.caption('A trail bell echoes across the valley')
  const d=s.discover
  d.peakBells=(d.peakBells||0)|(1<<index)
  if(d.peakBells===7&&!d.bellTune){
   d.bellTune={day:s.day,minute:s.minute,room:s.room}
   Journal.remember(s,'mountainAir','I put the three trail bells together into a little tune.')
   for(const [i,k] of [0,1,2,3].entries())soundBell(s,k,1.65+i*.59,.53)
   api.toast('I saved the tune in my journal.',2900)
  }
  api.save()
 }
 function keepsakes(s){
  const p=s.discover.bellTune
  if(!p)return []
  return [{id:'mountainAir',kind:'Melody',title:'The trail bells',...p,note:'Cedar Falls, Blue Tarn, the saddle. Each bell a little higher. I added the last note myself.',
   controls:[{label:'Play the tune',run(s){peal(s);return true}}],
   paint(g){
    g.save();g.translate(56,29)
    for(const k of [-1,0,1]){
     g.save();g.translate(31*k,7*k)
     box(g,-2,-12,4,15,'#815434');box(g,0,-13,2,12,'#c78444')
     cup(g);g.restore()
    }
    g.textAlign='center';g.fillStyle='#855433';PanelType.draw(g,'BELLWEATHER',0,48,10);g.restore()
   }
  }]
 }
 let tickTime=0
 function tick(s,v){tickTime=v.t}
 Discover.add({rooms,items,edge,use,enter,under,tick,keepsakes})
 return {leaveHut,snow,light,rooms,blaze,contact,eagleCel,flight,watchAt,ridge,warm,layers}
})()
