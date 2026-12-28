/* Stones from the shingle. The throw and the whitecaps use the
   same lake coordinates, in metres from the water's edge. */
window.Skipping=(()=>{
 'use strict'
 const {abs,cos,sin,hypot,max,min,round,PI}=Math
 const clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const stones=[
  {name:'Quartz',kind:0,seed:1,w:74,h:37,speed:19.8,carry:.881,lift:.029},
  {name:'Shale',kind:2,seed:9,w:98,h:36,speed:18.5,carry:.908,lift:.012},
  {name:'Sandstone',kind:1,seed:6,w:91,h:45,speed:17.4,carry:.931,lift:-.011}
 ]
 // A pocket of shingle mixes thin flakes, worn ovals and rounded stones.
 // Shuffle whole pockets, even for a partial view, so revisiting a seed
 // or revealing more of the same beach never changes an earlier find.
 function finds(seed,n=9){
  let state=(seed|0)^round((seed%1)*4294967295)
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const beach=[]
  while(beach.length<n){
   const layers=[0,0,1,1,1,2,2,Math.floor(3*rand()),Math.floor(3*rand())]
   while(layers.length){
    const [layer]=layers.splice(Math.floor(layers.length*rand()),1)
    const mm=round(36+32*rand())
    const thickness=clamp(round(mm*([.095,.18,.29][layer]+[.053,.085,.15][layer]*rand())),5,24)
    const rough=round(100*(.02+.15*layer+.67*rand()))/100
    // Shale splits along bedding planes more often, but any mineral
    // here can be a good skipper. Use the volume of a worn ellipsoid.
    const pick=rand(),kind=pick<.5-.15*layer?2:pick<.76-.09*layer?1:0
    const density=[2.65,2.32,2.53][kind]
    const grams=round(PI/6*mm*mm*.86*thickness*density/1000)
    // A pebble can sit on a slope or nestle into the sand. Project
    // its two short axes at that resting angle. Derive it from the
    // existing seed without changing the sequence in a saved beach.
    const seed=Math.floor(rand()*65536)
    const slope=.265+.32*(.5+.5*sin(seed*14.34))
    const w=round(mm*1.6),h=round(w*hypot(.86*sin(slope),thickness/mm*cos(slope)))
    beach.push({name:['Quartz','Sandstone','Shale'][kind],kind,seed,w,h,mm,thickness,grams,rough})
   }
  }
  return beach.slice(0,n)
 }
 // The leading face is rising, the trailing face falls away. Each short
 // train crosses just part of the lake, leaving lanes of unbroken water.
 function waves(seed,wind){
  const trains=[0,1].map(i=>({
   speed:1.08+.56*wind+i*.3,period:i?11.3:8.7,phase:seed*(i?17:11),
   drift:i?-.31:.33,sign:i?-1:1
  }))
  function packet(p,n,t){
   const angle=n*7.3+p.phase
   const z=n*p.period+p.phase-p.speed*t
   return {z,x:(.9+z*.24)*sin(angle)+sin(p.drift*t+angle*.6),
    width:2.45+.85*cos(angle*1.3)+max(0,z)*.085,
    h:wind*(.102+.033*sin(angle*2.3)),slope:p.sign*(.12+.07*sin(angle))}
  }
  function fronts(t){
   const list=[]
   for(const p of trains){
    const n=Math.floor((p.speed*t-p.phase)/p.period)
    for(let i=n;i<n+8;i++){
     const w=packet(p,i,t)
     if(w.z>-3&&w.z<48)list.push(w)
    }
   }
   return list
  }
  function sample(x,z,t){
   let h=0
   for(const p of trains){
    const n=round((z+p.speed*t-p.phase)/p.period)
    const w=packet(p,n,t),u=(x-w.x)/w.width
    if(abs(u)>=1)continue
    const d=z-spine(w,x)
    if(abs(d)<1.12)h+=w.h*(1-u*u)**2*(1+cos(PI*d/1.12))*.5
   }
   return h
  }
  return {fronts,sample}
 }
 function spine(w,x){return w.z+(x-w.x)*w.slope+.07*(x-w.x)**2}
 const rate=180
 // Weight costs release speed, especially on short strokes. A broad face
 // holds momentum once it planes. A rounded rim or rough surface sheds
 // more speed and spin at each contact and tolerates less chop.
 function response(type,power){
  const stone=typeof type==='number'?stones[type]:type
  if(!stone.mm)return stone
  const {mm,thickness,grams,rough}=stone
  const rim=clamp((thickness/mm-.12)/.28)
  const load=clamp((grams-10)/84)
  return {
   speed:20.3-load*(5+10*(1-power)),
   carry:.932+.019*clamp((mm-45)/18,-.5,1)-.048*rough-.153*rim,
   lift:.023-.042*rough-.116*rim-.014*load,
   drag:.05*rough+.086*rim
  }
 }
 // Pitch is the exposed face, from edge-on (0) to broadside (1).
 // Low releases spin fastest. A heavy stone carries well but needs more
 // speed to plane. Integrate before drawing so frame drops can't add skips.
 function cast(type,water,t,aim,power,pitch,launch){
  const stone=response(type,power),steps=[],impacts=[]
  let speed=stone.speed*(.46+.54*power),spin=(.38+.62*power)*(1-.83*pitch)
  let h=.47+.29*pitch,vy=-.58-3.45*pitch,z=0,x=0,d=0,count=0,reason=''
  // In profile, the direction of travel and the tilt of the stone in
  // the hand are independent. A high arc returns to the water steeply.
  if(launch){
   const v=stone.speed*(.18+.82*power)
   h=.51;vy=v*sin(launch.angle);speed=v*cos(launch.angle)
   spin*=1-.86*pitch
  }
  const dx=sin(aim*.57),dz=cos(aim*.57)
  steps.push({x,z,h})
  for(let i=1;i<=rate*8;i++){
   const now=t+i/rate
   x+=speed*dx/rate;z+=speed*dz/rate;d+=speed/rate
   vy-=9.81/rate;h+=vy/rate
   const level=water.sample(x,z,now)
   if(h<=level){
    const rise=rate*(level-water.sample(x-speed*dx/rate,z-speed*dz/rate,now-1/rate))
    const incidence=(rise-vy)/speed
    const margin=(launch ? .211+.089*spin : .245+.108*spin)+stone.lift-incidence
    h=level
    if(impacts.length&&i-impacts.at(-1).step<rate*.066)reason="Caught a wave"
    else if(speed<4.4-stone.lift*22||spin<.13)
     reason=count||launch&&pitch>.53?'Lost spin':'A little more speed'
    else if(margin<0){
     if(rise/speed>.04)reason='Caught a wave'
     else if(count)reason='Ran out of lift'
     else if(power<.56)reason='A little more speed'
     else if(!launch||abs(launch.angle)>.125)reason='Too steep'
     else if(pitch>.38)reason='Lost spin'
     else reason=stone.lift<-.07&&power>.78?'Too round':'A little more speed'
    }
    if(!reason)count++
    impacts.push({x,z,h,d,step:i,count,reason})
    if(reason){steps.push({x,z,h});break}
    // A head-on crest kicks the stone higher, costing forward speed.
    const cost=max(0,incidence-.14)
    // Vertical energy on first entry, and a strike only just shallow
    // enough to plane, soak up spin. A marginal skip rarely chains.
    const entry=launch&&count===1?28*sin(launch.angle)**2:0
    const bite=launch?clamp(max(1-margin/.036,5*(incidence-.194)+entry)):0
    vy=clamp(.46+.3*spin-.23*vy+.56*rise,.52,2.33)
    vy=max(vy,rise*.82+.62)
    speed=speed*(stone.carry-.24*cost-.057*(1-spin)-.078*pitch-.67*abs(rise)/speed-.44*bite)-.19
    spin*=.899-.35*cost-.65*abs(rise)/speed-.112*pitch-(stone.drag||0)-.56*bite
   }
   steps.push({x,z,h})
  }
  return {steps,impacts,count,d,reason}
 }
 const tilt=age=>abs(sin((age-.58)*PI/1.38))
 return {cast,waves,stones,tilt,rate,spine,finds}
})()

window.openSkipping=function(host,s,api,direct){
 'use strict'
 const {abs,cos,sin,sqrt,round,floor,hypot,max,min,PI}=Math
 const {waves,cast,rate,spine}=Skipping
 const clamp=(n,a=0,b=1)=>max(a,min(b,n)),ease=n=>(n=clamp(n),n*n*(3-2*n))
 const stage=document.createElement('div')
 stage.className='skim'
 stage.innerHTML='<canvas tabindex="0" aria-label="Skipping stones. Search with the arrows and pick up with Enter. Turn with the arrows or drag, then choose Ready. Flick right or aim with up and down, then hold and release Space."></canvas><p class="skim-sum"></p><p class="skim-note" role="status"></p><div class="skim-pocket" hidden><button>Put back</button><button>Ready</button></div>'
 host.append(stage)
 const [view,sum,note,pocket]=stage.children,g=view.getContext('2d',{alpha:false})
 const [back,change]=pocket.children
 const pup=document.createElement('canvas')
 pup.width=88;pup.height=72
 const dog=pup.getContext('2d')
 const lakeCanvas=document.createElement('canvas')
 const lake=CedarFish.lakeView(lakeCanvas,api),slow=api.reduced
 let beach=Shingle.day(s)
 const weather=ValleyDay.at(s)
 const water=waves(Math.random()*15,weather.still?.32:.83+.26*s.rain+.21*weather.storm)
 let W,H,S,span,base,sand,bank,sandKey,light,last,raf,time=0
 let sandEdge,bankEdge,seamWidth
 let hover,selected,grip,flight,cursor,keys=false,velocity=0,aim=.105
 let near=[],sections=new Map(),pan=0,until=0,marks=[]
 let looking=false,held=null,tutorial=true
 const quarter=PI/2
 function turn(dx,dy){
  if(!dx&&!dy)return
  held.roll+=dx;held.tilt+=dy
  note.textContent=''
  tutorial=false
 }
 const title=n=>n+(n===1?' skip':' skips')
 const hash=Shingle.hash
 function point(e){
  const r=view.getBoundingClientRect()
  return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,t:e.timeStamp*.001}
 }
 function say(text,duration=4){
  note.textContent=text;until=time+duration
 }
 function page(n){
  if(!sections.has(n)){
   if(sections.size>7)sections.delete(sections.keys().next().value)
   sections.set(n,Shingle.stretch(beach.seed,n))
  }
  return sections.get(n)
 }
 function survey(){
  near=[]
  const middle=floor(beach.at)
  for(let i=middle-2;i<=middle+2;i++)for(const p of page(i)){
   p.x=round(W*.5+(i+p.u-beach.at)*span)
   if(p.x<-110*S||p.x>W+110*S)continue
   p.y=round(H*(.506+p.v*.422))
   p.scale=S*(.84+.25*p.v)
   p.used=beach.taken.includes(p.id)
   near.push(p)
  }
  near.sort((a,b)=>a.y-b.y)
 }
 function visible(a){
  return a&&!a.used&&a.x>=0&&a.x<W&&near.includes(a)
 }
 function closest(p,limit=true){
  let hit,best=Infinity
  for(const a of near){
   if(a.used||!limit&&!visible(a))continue
   const dx=(p.x-a.x)/(max(85,a.stone.w)*a.scale),dy=(p.y-a.y)/(max(65,a.stone.h)*a.scale)
   const d=hypot(dx,dy)
   if(d<best&&(!limit||d<.72)){hit=a;best=d}
  }
  return hit
 }
 function scroll(d){
  beach.at+=d/span
  survey();hover=null
 }
 function examine(on){
  if(!selected||grip||flight)return
  looking=on
  stage.dataset.phase=on?'inspect':'ready'
  change.textContent=on?'Ready':'Inspect'
  view.focus({preventScroll:true})
  if(on){
   held.at=time
   say(tutorial?(keys?'Arrows to turn  ·  Enter when ready':'Drag to turn the stone'):'',3.5)
  }else{
   say(keys?'↑ ↓  Change angle   ·   Hold Space, release at full reach':'Flick right, low and fast',4)
  }
 }
 function pick(rock,quick=false){
  if(!rock||rock.used||flight)return
  view.style.cursor=''
  selected=rock;velocity=0;grip=null;hover=null
  sum.textContent='';aim=.105
  if(!quick){
   held={paint:StoneView.hold(rock.stone),tilt:PI/6,roll:rock.turn,at:time}
   examine(true)
  }
  api.fx('disc',.49)
 }
 function putBack(){
  looking=false;held=null;stage.dataset.phase='shore'
  selected=null;grip=null;flight=null;velocity=0;marks=[];pan=0
  sum.textContent='';pocket.hidden=true;say('')
  survey();view.focus({preventScroll:true})
  if(!near.some(visible))say('Try a little farther along the shore')
 }
 function cancel(){
  grip=null;velocity=0
 }
 function launch(shot){
  if(looking)return
  if(!shot){say('Flick to the right to throw');return}
  const {angle,pitch,power}=shot
  cursor=null;held=null
  Shingle.taken(beach,selected.id)
  const wind=slow?.09:.17
  const start=time+wind,stone=selected.stone
  flight={...cast(stone,water,start,0,power,pitch,{angle}),start,angle,power,wind,next:0,origin:SkimThrow.release(s,angle)}
  note.textContent=sum.textContent='';pocket.hidden=true;marks=[];aim=angle
 }
 function finish(){
  const {count,reason,d}=flight
  const {best,record,run}=Shingle.log(s,count)
  const why=best&&count>1?'New best':record&&run?'Best three · '+run:count<=2||reason==='Caught a wave'?reason:''
  api.save()
  sum.textContent=title(count)+'  ·  '+d.toFixed(1)+' m'
  say(why==='Too round'?'Sank on contact':why,2.1)
  flight.done=time
 }
 function keyboardStep(k){
  if(!visible(cursor))cursor=closest({x:W/2,y:H*.72},false)
  const dir=k==='ArrowLeft'||k==='ArrowUp'?-1:1
  const vertical=k==='ArrowDown'||k==='ArrowUp'
  let next,best=Infinity
  if(cursor)for(const q of near){
   if(q.used||q===cursor)continue
   const dx=q.x-cursor.x,dy=q.y-cursor.y
   const side=vertical?dx:dy,along=dir*(vertical?dy:dx)
   if(along<=0)continue
   const dist=along+abs(side)*1.46
   if(dist<best){next=q;best=dist}
  }
  if(next)cursor=next
  else if(!vertical){
   scroll(dir*span*.52);cursor=closest({x:W*.5,y:H*.72},false)
  }
  if(cursor){
   scroll(cursor.x-clamp(cursor.x,W*.17,W*.83))
   say('Enter to pick up',2)
  }
 }
 function windup(age){
  const q=age/.62
  return clamp(q<=1?q:.6+.4*cos((q-1)*PI*1.22))
 }
 function key(e){
  if((e.target===back||e.target===change)&&(e.key===' '||e.key==='Enter'))return false
  if(e.target.id==='back'&&e.target.matches(':focus-visible')&&(e.key===' '||e.key==='Enter'))return false
  const k=e.key
  if(k==='Escape'){
   if(grip){cancel();return true}
   if(selected&&!flight){putBack();return true}
   return false
  }
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' ','Enter','Backspace','i','I','1','2','3','4','5','6','7','8','9'].includes(k))return false
  if(flight?.done&&!e.repeat){putBack();return true}
  if(flight||grip?.pt)return true
  keys=true;velocity=0;hover=null
  if(!selected){
   if(k.startsWith('Arrow'))keyboardStep(k)
   else if(k===' '||k==='Enter'){
    if(!e.repeat){
     const rock=visible(cursor)?cursor:closest({x:W/2,y:H*.72},false)
     if(rock)pick(rock)
     else say('Try a little farther along the shore')
    }
   }else if(!e.repeat)pick(near.filter(visible)[+k-1])
  }else if(looking){
   if(k==='Backspace')putBack()
   else if(k==='ArrowLeft'||k==='ArrowRight')turn(k==='ArrowLeft'?-PI/12:PI/12,0)
   else if(k==='ArrowUp'||k==='ArrowDown')turn(0,k==='ArrowUp'?PI/12:-PI/12)
   else if((k===' '||k==='Enter'||k.toLowerCase()==='i')&&!e.repeat)examine(false)
  }else if(k.toLowerCase()==='i'&&!e.repeat)examine(true)
  else if((k==='Backspace'||k==='ArrowLeft')&&!grip)putBack()
  else if(k==='ArrowUp'||k==='ArrowDown'){
   aim=clamp(aim+(k==='ArrowUp'?.034:-.034),-.49,.49)
   const degrees=round(aim*180/PI)
   say((degrees?abs(degrees)+'° '+(degrees>0?'up':'down'):'Level')+'   ·   Hold Space, release at full reach',3)
  }else if((k===' '||k==='Enter')&&!e.repeat){
   grip={start:time,id:k}
   note.textContent=''
  }
  return true
 }
 function up(e){
  if(grip?.id!==e.key)return
  const power=windup(time-grip.start);grip=null
  if(power<.15){say('Hold Space to wind up');return}
  launch({power,pitch:.045+.56*(1-power),angle:aim})
 }
 function rotateTo(p){
  const delta=PI/min(W*.61,H*.53)
  turn((p.x-grip.last.x)*delta,(grip.last.y-p.y)*delta)
  grip.last=p
 }
 view.onpointerdown=e=>{
  if(e.button||grip||!e.isPrimary)return
  view.focus({preventScroll:true})
  if(flight?.done){putBack();return}
  if(flight)return
  keys=false;cursor=null;velocity=0
  const pt=point(e)
  grip={pt,id:e.pointerId,start:time,track:[pt],rock:selected?null:closest(pt),last:pt}
  view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
  const p=point(e)
  if(grip?.id!==e.pointerId){
   if(!selected&&e.pointerType==='mouse'){hover=closest(p);keys=false;view.style.cursor=hover?'pointer':'grab'}
   return
  }
  if(looking){rotateTo(p);return}
  const a=grip.last,dx=p.x-grip.pt.x,dy=p.y-grip.pt.y
  if(!selected){
   if(abs(dx)>10*S){grip.pan=true;note.textContent=''}
   if(grip.pan){
    velocity=clamp((a.x-p.x)/max(.016,p.t-a.t),-W*1.9,W*1.9)
    scroll(a.x-p.x)
   }
  }else{
   if(hypot(dx,dy)>9*S)note.textContent=''
   grip.track.push(p)
   if(dx>0)aim=clamp(Math.atan2(-dy,max(dx,W*.09)),-.58,.58)
  }
  grip.last=p
 }
 view.onpointerleave=()=>{hover=null}
 view.onpointerup=e=>{
  if(grip?.id!==e.pointerId)return
  const a=grip,b=point(e)
  if(looking){
   rotateTo(b);grip=null
   return
  }
  grip=null
  if(!selected){
   if(!a.pan&&hypot(a.pt.x-b.x,a.pt.y-b.y)<25*S)pick(a.rock)
   if(b.t-a.last.t>.08||slow)velocity=0
   return
  }
  if(b.y-a.pt.y>H*.19&&abs(b.x-a.pt.x)<W*.08){putBack();return}
  a.track.push(b)
  launch(Shingle.release(a.track,W))
 }
 view.onlostpointercapture=view.onpointercancel=e=>{if(grip?.id===e.pointerId)cancel()}
 view.onwheel=e=>{
  if(e.ctrlKey||grip||flight)return
  e.preventDefault()
  if(looking){turn(e.deltaX*.006,e.deltaY*.006);return}
  if(selected)return
  cursor=null;keys=false;velocity=0
  scroll((abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY)*.82)
 }
 back.onclick=()=>{if(!grip&&!flight){api.fx('disc',.48);putBack()}}
 change.onclick=()=>examine(!looking)
 function advance(dt){
  if(beach.day!==s.day&&!selected&&!grip){
   beach=Shingle.day(s)
   sections.clear();cursor=null;hover=null;velocity=0
   survey()
  }
  if(until<time&&note.textContent)note.textContent=''
  if(velocity&&!grip&&!selected){
   scroll(dt*velocity);velocity*=Math.exp(-dt*5.4)
   if(abs(velocity)<3)velocity=0
  }
  if(!flight)return
  if(flight.done){if(time-flight.done>2.3)putBack();return}
  if(time<flight.start)return
  const f=flight,step=floor((time-f.start)*rate)
  if(!f.thrown){api.fx('toss',.53+f.power*.39);f.thrown=true}
  while(f.next<f.impacts.length&&f.impacts[f.next].step<=step){
   const q=f.impacts[f.next++]
   marks.push({...q,t:f.start+q.step/rate})
   api.fx(q.reason?'splash':'skim',q.reason?.47:.83-q.count*.036,clamp(q.z/17-.4,-.45,.6))
   if(!q.reason)sum.textContent=title(q.count)
  }
  if(step>f.steps.length+rate*.52)finish()
 }
 function oval(x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),max(.1,w),max(.1,h),0,0,PI*2);g.fill()
 }
 function dot(x,y,w,h,c){
  g.fillStyle=c;g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
 }
 // The leaf shadows go when the sun does. Bring the sand to one tone and
 // leave its grain.
 function even(c,width,height,amount){
  const frame=c.getImageData(0,0,width,height),a=frame.data
  for(let i=0;i<a.length;i+=4){
   const r=a[i],green=a[i+1],b=a[i+2],warm=clamp((r-b-14)/18)*clamp((r-green+4)/14)
   if(!warm)continue
   const l=(r*.3+green*.59+b*.11-150)*.08,k=.97*warm*min(1,amount*1.6)
   a[i]+=(172+l-r)*k;a[i+1]+=(121+l-green)*k;a[i+2]+=(97+l-b)*k
  }
  c.putImageData(frame,0,0)
 }
 function strip(width,height,x,y,w,h){
  const a=Scene.art('lake')
  const tile=SceneRaster.prepare(a,width,height,[a.width*x,a.height*y,a.width*w,a.height*h])
  const c=tile.getContext('2d')
  const rain=round(api.sky().rain*4)/4
  // This is one strip of the shore. Light it where it falls in the view.
  const top=-height*1.4,tall=height*2.4
  if(rain)even(c,width,height,rain)
  if(light==='Night'){
   // Even out the patches of light first. There is no moon in the rain.
   WeatherArt.overcast(c,0,top,width,tall,rain)
   WeatherArt.moonlight(c,0,top,width,tall)
  }else{
   if(light!=='Day')WeatherArt.lowSun(c,0,top,width,tall,1-rain,light==='Dawn')
   WeatherArt.overcast(c,0,top,width,tall,rain)
   WeatherArt.moonlight(c,0,top,width,tall,WeatherArt.late(api.sky())*.12)
  }
  const edge=!slow&&window.RoomArt?.refined(s)&&LakeSports.strand(s,width,height,x*960,y*540,w*960,h*540)
  return {tile,edge}
 }
 function makeShore(){
  const key=light+round(api.sky().rain*4)+WeatherArt.late(api.sky())
  if(sandKey===key)return
  if(sandKey)UI.dissolve(view,slow)
  sandKey=key
  // Join two sunlit stretches of sand under the shallows. Wrapping
  // in one direction keeps tree shadows and sunlight on the same side.
  const high=round(H*.7),length=round(span*1.5),overlap=round(length*.105)
  const {tile:strand,edge}=strip(length+overlap,high,.386,.643,.49,.281)
  sandEdge=edge
  seamWidth=overlap
  sand=document.createElement('canvas')
  sand.width=length;sand.height=high
  const c=sand.getContext('2d')
  c.drawImage(strand,0,0)
  const tail=strand.getContext('2d')
  const seam=tail.createLinearGradient(length,0,length+overlap,0)
  seam.addColorStop(0,'#000');seam.addColorStop(1,'#0000')
  tail.globalCompositeOperation='destination-in'
  tail.fillStyle=seam;tail.fillRect(length,0,overlap,high)
  c.drawImage(strand,length,0,overlap,high,0,0,overlap,high)
  c.globalCompositeOperation='destination-in'
  const blend=c.createLinearGradient(0,0,0,high*.18)
  blend.addColorStop(0,'#0000');blend.addColorStop(1,'#000')
  c.globalAlpha=1;c.fillStyle=blend;c.fillRect(0,0,sand.width,high)
  // A low point of the same beach seen from along the waterline. Back
  // light, shadows in the sand and the foam all come from the lake plate.
  const bw=round(W*.62),bh=round(H*.55)
  // The foot of the bank is at the player's feet, independent of the
  // aspect ratio. Bend the foam out of frame rather than fading the land.
  const beachH=round(H*.49)
  const low=strip(bw,beachH,.414,.637,.36,.319)
  const src=low.tile
  bankEdge=low.edge
  const shore=src.getContext('2d')
  const mask=shore.createLinearGradient(0,0,0,beachH*.176)
  mask.addColorStop(0,'#0000');mask.addColorStop(.48,'#0005');mask.addColorStop(1,'#000')
  shore.globalCompositeOperation='destination-in'
  shore.fillStyle=mask;shore.fillRect(0,0,bw,beachH)
  bank=document.createElement('canvas')
  bank.width=bw;bank.height=bh
  const d=bank.getContext('2d')
  d.imageSmoothingEnabled=false
  const bend=.255+.067*clamp(1.25-W/H)
  for(let x=0;x<bw;x++){
   const u=x/W,v=u/bend
   const edge=.622+.038*v+.107*v*v+.012*sin(v*7)-.004*sin(v*17)
   const sy=round(bh-H*(1-edge)-beachH*.217)
   d.drawImage(src,x,0,1,beachH,x,sy,1,beachH)
   if(bankEdge)bankEdge.shore[x]+=sy
  }
 }
 // Things on the shore take the same evening and rain as the sand.
 function settled(draw,box){
  const {minute,rain}=api.sky()
  WeatherArt.settle(g,{minute,rain:rain*.6},light==='Night',draw,box)
 }
 function stone(r,x,y,w,h,air=false,turn=0){
  const tile=Mementos.stone(r.w,r.h,r.kind,r.seed,light==='Night',air,r.rough)
  const dw=round(w*tile.width/r.w),dh=round(h*tile.height/r.h)
  g.save()
  g.translate(round(x),round(y));g.rotate(turn)
  settled(to=>to.drawImage(tile,-round(dw/2),-round(h/2),dw,dh),[-dw,-dw,dw*2,dw*2])
  g.restore()
 }
 function sandbar(){
  const shift=round(beach.at*span)
  const offset=shift-W/2,first=floor(offset/sand.width),dark=light==='Night'
  g.save()
  for(let i=first;i<=first+1+W/sand.width;i++){
   const u=round(i*sand.width-offset)
   g.drawImage(sand,u,H-sand.height)
   if(sandEdge)LakeSports.swash(g,sandEdge,time,dark,u,H-sand.height,seamWidth)
  }
  // Flecks and shadows follow the same sand when it slides past.
  for(let n=floor(offset/span);n<=floor((offset+W)/span);n++){
   for(let i=0;i<88;i++){
    const k=n*233+i*11
    const x=(n+hash(k))*span-offset,y=H*(.50+.50*hash(k+1))
    const size=(.79+6*hash(k+2)**4)*S
    oval(x+size*.2,y+1.1*S,size*1.05,size*.45,dark?'#0b1936b0':'#6b35259e')
    oval(x,y,size,size*.48,dark?'#485977':hash(k+3)<.44?'#936553':'#cf9567')
    dot(x-size*.49,y-size*.35,size*.64,S,dark?'#75879b':'#ffde9e')
   }
  }
  for(const q of near){
   const {x,y,scale,stone:r}=q
   const chosen=q===(keys?cursor:grip?.rock||hover)&&!grip?.pan
   const w=r.w*scale,h=r.h*scale
   if(q.used||chosen||q===selected){
    // A little rolled lip of brighter sand at the low edge, wet grains
    // on the shaded side. Leave no hard black hole at the old footprint.
    g.save();g.translate(x,y+h*.19);g.rotate(q.turn)
    oval(0,h*.07,w*.42,h*.28,dark?'#7891d122':'#ffdfa454')
    oval(0,0,w*.46,h*.29,dark?'#07112954':'#682f1e42')
    oval(-w*.04,-h*.04,w*.38,h*.22,dark?'#16223938':'#672a1922')
    for(let i=0;i<16;i++){
     const a=PI*2*hash(i+r.seed)
     dot(cos(a)*w*(.43+hash(i)*.08),sin(a)*h*.35,S*(1+i%3),S,i%2?dark?'#6681ae7a':'#ffe1aa98':'#250d1c45')
    }
    g.restore()
    if(q.used||q===selected)continue
   }
   const lift=chosen?(slow?7:15+sin(time*4)*1.5)*S:0
   stone(r,x,y-lift,w,h,chosen,q.turn)
  }
  g.restore()
 }
 function rummage(lift=0){
  const far=slow?.5:.5+.3*Math.atan((beach.at-.5)*1.7)
  g.drawImage(lakeCanvas,round((W-lakeCanvas.width)*far),-round(H*.34*(1-lift)))
  g.save();g.translate(0,round(H*.34*lift));sandbar();g.restore()
 }
 function inspect(){
  // Look up across the same water. The finger span stays constant, so
  // size is judged against the hand even when changing the viewport.
  const lift=slow?1:ease((time-held.at)/.31)
  rummage(lift)
  g.save()
  g.globalAlpha=lift*.2
  dot(0,0,W,H,'#101d2c')
  g.globalAlpha=1
  const unit=min(W/290,H/282)
  const x=round(.49*W),y=round(H*(.45+.89*(1-lift)))
  g.translate(x,y);g.scale(unit,unit)
  // A small detent makes it possible to stop at a true edge with a
  // fingertip. It is the same angle for every stone.
  const edge=quarter+PI*round((held.tilt-quarter)/PI)
  const tilt=abs(held.tilt-edge)<.052?edge:held.tilt
  held.paint(g,tilt,held.roll,light,!!s.jacket)
  // The hand has its own moonlit paint. Bring that up as the light goes.
  const late=light==='Night'?0:WeatherArt.hour(api.sky()).night
  if(late>.01){g.globalAlpha=late;held.paint(g,tilt,held.roll,'Night',!!s.jacket)}
  g.restore()
 }
 function project(z,h=0){
  const x=base.x+z*base.scale-pan
  // Ease the highest part of an unusually high lob into the frame.
  const above=h*base.scale,limit=H*.45
  const lift=above>limit?limit+limit*.42*(1-Math.exp((limit-above)/(limit*.42))):above
  return {x,y:base.y-lift}
 }
 function wash(){
  for(const w of water.fronts(time)){
   const z=spine(w,0),p=project(z,water.sample(0,z,time))
   if(z<.85||p.x<-W*.18||p.x>W*1.2)continue
   const height=base.y-p.y
   if(height<.9)continue
   // Break the crest into short irregular glints. Its actual ridge
   // crosses the throwing line at the height used by the simulation.
   const dark=light==='Night',dx=max(1,round(base.scale/26))
   for(let j=-2;j<=2;j++){
    const phase=w.x*2+j*3.72+time*2
    for(let i=-26;i<=26;i++){
     const a=i/26
     const x=p.x+(a*1.04+j*.13)*base.scale
     const ripple=sin(a*13+phase)+.42*sin(a*35+phase)
     const y=base.y+S*(j*3+ripple)-height*(.5+.5*cos(PI*a))*(1-.068*abs(j))
     const fade=(1-a*a)*(1-.34*abs(j))
     g.globalAlpha=fade*.72
     dot(x,y,dx+1,base.y-y+1,dark?'#10244eb0':'#053b6394')
     dot(x,y,dx+1,S*2,dark?'#5086ac':'#6ed9db')
     if(ripple>.22)dot(x,y-S,dx+1,S*1.42,dark?'#bbe0f3':'#fff9dd')
    }
   }
  }
  g.globalAlpha=1
 }
 function shotScene(){
  const f=flight,t=slow?0:time,dark=light==='Night'
  const age=f?time-f.start:0
  const step=max(0,floor(age*rate)),pos=f?.steps[min(f.steps.length-1,step)]
  const scale=min(W/8.7,H/6.95)
  const height=min(H*.322,max(1.76*scale,W<H?W*.30:0))
  const x=round(W*.172),y=round(H*.751)
  const power=f?f.power:grip?grip.pt?clamp((grip.last.x-grip.pt.x)/W*2.17):windup(time-grip.start):0
  const follow=f?clamp(age/(age<0?f.wind:.71),-1,1):null
  const angle=f?f.angle:aim
  const camera=pos?max(0,pos.z*scale-W*.34):0
  pan=max(camera*.91,camera-W*.22)
  const far=(lakeCanvas.width-W)*clamp(pan/(scale*45))
  g.drawImage(lakeCanvas,-round(far),0)
  base={x:x+height*(f?.origin?.x??.48),y:y+height*.08,scale}
  wash()
  g.save();g.translate(-round(pan),0)
  if(pan<bank.width){
   g.drawImage(bank,0,H-bank.height)
   if(bankEdge)LakeSports.swash(g,bankEdge,time,dark,0,H-bank.height)
   for(let i=0;i<28;i++){
    const x=hash(i+71)*W*.31
    const xFrac=x/W,near=y+height*.2+hash(i+15)*H*.182
    if(near<H*(.69+xFrac*xFrac*2.6))continue
    const w=S*(1+hash(i*4+99)**3*7)
    oval(x+1,near+w*.2,w*1.18,w*.44,'#32142280')
    oval(x,near,w,w*.44,dark?'#475276':i%2?'#ab7863':'#896051')
    dot(x-.46*w,near-w*.35,w*.82,S,dark?'#75879b':'#ffd7a1')
   }
   const dogX=round(x*.35)
   oval(dogX,y+height*.09,height*.2,height*.036,'#26111d76')
   dog.clearRect(0,0,88,72)
   Sprites.dog(dog,44,68,{pose:age>.2&&age<2?'stand':grip?'tilt':'sit',dir:'right',t})
   if(dark){
    dog.globalCompositeOperation='source-atop'
    dog.fillStyle='#25255777';dog.fillRect(0,0,88,72)
    dog.globalCompositeOperation='source-over'
   }
   const unit=height/130
   settled(to=>to.drawImage(pup,round(dogX-44*unit),round(y+height*.08-68*unit),round(88*unit),round(72*unit)))
   let hand
   settled(to=>{hand=SkimThrow.draw(to,s,x,y,height,power,follow,angle,t,dark)})
   if(!f||age<0)stone(selected.stone,hand.x,hand.y,max(6,selected.stone.mm/1000*scale*1.4),4*S,true,angle)
  }
  g.restore()
  if(!f||age<0)return
  const origin=f.origin
  for(const m of marks){
   const age=time-m.t
   if(age>=1.66)continue
   const p=project(m.z,m.h),size=S*(m.reason?1.34:1)
   if(p.x<-150*S||p.x>W+100*S)continue
   const glint=dark?'#b2dafa':'#fffdea'
   g.save()
   for(let i=0;i<2;i++){
    const w=(5+sqrt(age)*45)*size*(1-i*.39)
    g.globalAlpha=clamp((1.66-age)*.87)*(1-i*.28)
    for(const j of [1,0]){
     g.strokeStyle=j?'#00375c':glint
     g.lineWidth=max(1,size*(j?2.8:2.1))
     g.beginPath();g.ellipse(p.x,p.y+j*size*2,w,max(1,w*.19),0,0,PI*2);g.stroke()
    }
   }
   for(let i=0;i<(slow?5:18);i++){
    const u=age/(.16+(i*13%8)*.033)
    if(u>=1)continue
    const x=p.x+(cos(i*3.7)*22+6)*size*u
    const y=p.y-size*u*(1-u)*(45+i*9)
    dot(x,y,3*size,(5-3*u)*size,i%3?glint:'#9cf4fb')
   }
   g.restore()
  }
  if(step>=f.steps.length)return
  const p=project(pos.z,pos.h)
  // Transition from the near hand to lake scale along the first arc.
  // Keep both the initial release direction and the first point of contact.
  p.y+=(y+height*origin.y-project(0,.51).y)*(1-ease(step/f.impacts[0].step))
  const w=max(11*S,selected.stone.mm*scale*.0022)
  oval(p.x,base.y+(base.y-p.y)*.33,w*.68,2.6*S,'#07152782')
  oval(p.x,p.y,w*.68,3.8*S,'#241829')
  oval(p.x,p.y-1,w*.6,2.1*S,['#f6d0a1','#c59070','#b0adb7'][selected.stone.kind])
  dot(p.x-w*.37,p.y-2.7*S,w*.68,S,'#fffad6')
 }
 function draw(){
  light=lake.draw(time)
  makeShore()
  const show=!!(selected&&!flight&&(looking||!grip))
  if(pocket.hidden===show)pocket.hidden=!show
  if(looking)inspect()
  else if(selected)shotScene()
  else rummage()
  if(!slow&&s.rain>.08){
   // Continue the rain over the near bank and the player's sleeves.
   g.strokeStyle='#d2eef477';g.lineWidth=max(1,S);g.beginPath()
   for(let i=0;i<round(35*s.rain);i++){
    const x=W*(hash(i*97)+1-time*.13%1)%W
    const y=H*((time*1.72+hash(i*7))%1)
    if(y<H*.36||selected&&!looking&&x+pan>W*.48)continue
    g.moveTo(round(x),round(y));g.lineTo(round(x-3*S),round(y+13*S))
   }
   g.stroke()
  }
 }
 function frame(ms){
  raf=requestAnimationFrame(frame)
  if(document.hidden||!stage.isConnected){last=0;return}
  if(last&&ms-last<15)return
  const dt=last?min(.085,(ms-last)/1000)*(slow?.72:1):0
  last=ms;time+=dt;advance(dt);draw()
 }
 function resize(){
  const rect=stage.getBoundingClientRect(),aspect=clamp(rect.width/max(1,rect.height),.415,2.46)
  const width=aspect<1?640:round(720*aspect)
  if(grip&&(width!==W||H!==(aspect<1?round(640/aspect):720)))cancel()
  W=view.width=width
  H=view.height=aspect<1?round(640/aspect):720
  S=min(W/500,H/720)
  span=round(min(W*1.23,H*1.5))
  lakeCanvas.width=round(min(1.9*W,max(W*1.2,H*1.78)))
  lakeCanvas.height=H
  g.imageSmoothingEnabled=false;sandKey=''
  survey()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(stage);resize()
 view.focus({preventScroll:true})
 say('Slide along the shore. Pick up a stone.',5.3)
 // A quick flick directly from the walking scene picks the nearest
 // unexamined stone. The direction there is still up toward the water.
 if(direct&&direct.from.y-direct.pt.y>23){
  const y=direct.from.y-direct.pt.y
  pick(closest({x:W*.5,y:H*.73},false),true)
  if(selected)launch({power:clamp(y/212)*clamp(430/max(140,direct.ms)),pitch:clamp(.14+abs(direct.ms-240)/560),angle:clamp((direct.pt.x-direct.from.x)/max(y,35)*.58,-.58,.58)})
 }
 window.addEventListener('keyup',up)
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',cancel)
 draw();raf=requestAnimationFrame(frame)
 return {key,destroy(){
  // Closing during the follow-through still commits that throw. The
  // completed trajectory is known, and the close handler saves it.
  if(flight&&!flight.done)Shingle.log(s,flight.count)
  cancelAnimationFrame(raf);observer.disconnect()
  window.removeEventListener('keyup',up)
  window.removeEventListener('blur',cancel)
  document.removeEventListener('visibilitychange',cancel)
 }}
}
