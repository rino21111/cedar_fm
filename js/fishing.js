/* The stillwater off the dock. The rod, float and fish share a line.
   Cast reach is measured from the dock. Load and slack are independent. */
(()=>{
 'use strict'
 const {PI,sin,cos,abs,hypot,round,max,min,random}=Math,TAU=2*PI
 const clamp=(x,a=0,b=1)=>max(a,min(x,b)),rand=(a,b)=>a+random()*(b-a)
 const mix=(a,b,f)=>a+(b-a)*f,ease=x=>clamp(x)**2*(3-2*clamp(x))
 const hash=n=>(sin(12.38*n+127)*32752%1+1)%1
 const bait=['Worm','Spinner','Minnow'],depth=['Shallow','Midwater','Deep']
 const advice=['A slow drift. Good for panfish and bottom feeders.','Flashes on the fall. Try it over a feeding trout.','Swims in little bursts. Try the edges for predators.']
 // Preferred bait and depth are indices into the tackle box.
 // Pace describes the duration, power and pauses in a fish's runs.
 const fish=[
  {id:'bluegill',name:'Bluegill',cm:[11,28],k:2.05,b:0,d:0,pace:[.74,.33,2.15],note:'Drop a short cast beside the dock in daylight. Look for quick little tugs.'},
  {id:'perch',name:'Yellow perch',cm:[14,39],k:1.25,b:0,d:1,pace:[.55,.65,1.55],note:'Try either bank. Perch peck several times before they pull the float under.'},
  {id:'rainbow',name:'Rainbow trout',cm:[24,69],k:1.08,b:1,d:0,pace:[1.16,.92,1.75],note:'Look for a rise on a still morning or after a cold snap. Expect a leap on the first run.'},
  {id:'bass',name:'Smallmouth bass',cm:[23,54],k:1.55,b:1,d:1,pace:[1.14,.83,1.64],note:'Fish warm edges by day. In a heat wave, try a shaded bank. Ease off on each jump.'},
  {id:'lake',name:'Lake trout',cm:[39,98],k:1.1,b:1,d:2,pace:[2.18,.839,1.52],note:'Cast well past the dock. They feed deep in hot weather. Reel in the pauses.'},
  {id:'walleye',name:'Walleye',cm:[33,77],k:1.03,b:2,d:1,pace:[1.11,.84,1.53],note:'Try the fading light, fog or a passing shower. A hard pull often follows a quiet bite.'},
  {id:'catfish',name:'Channel catfish',cm:[36,90],k:1.08,b:0,d:2,pace:[1.84,.793,1.65],note:'After dark or in the rain, fish the bottom close to shore. Expect a long, steady pull.'},
  {id:'pike',name:'Northern pike',cm:[55,118],k:.69,b:2,d:0,pace:[1.32,1.09,1.37],note:'Cast tight to either bank. Pike strike without a nibble, so be ready to set the hook.'},
  {id:'sturgeon',name:'White sturgeon',cm:[142,246],k:.85,b:0,d:2,pace:[2.05,.98,1.12],note:'Cast far at dusk or in rain. Give it line on long runs. Sturgeon are catch and release.'},
  {id:'lantern',name:'Lantern trout',cm:[38,74],k:1.09,b:1,d:0,pace:[1.24,1.03,1.53],note:'On a clear night, cast a shallow spinner into the glowing rings. It leaps, then doubles back. Leave a little line for the turn.'}
 ]
 const sizeText=n=>n.toFixed(1)+' cm'
 const massText=(n,f)=>{
  const g=n**3*f.k/100
  return g<1000?round(g)+' g':(g/1000).toFixed(2)+' kg'
 }
 function light(s){return s.minute>=1110||s.minute<325?'Night':s.minute<510?'Dawn':s.minute>=1000?'Dusk':'Day'}
 function conditions(s){
  const w=ValleyDay.at(s)
  const sky=w.storm>.45?'Storm':s.rain>.4?'Rain':w.fog>.25?'Fog':w.still?'Still':
   w.heat>.5?'Heat':w.cold>.4?'Cold':w.dew>.58?'After rain':light(s)
  return String(Math.floor(s.minute/60)%24).padStart(2,'0')+':'+String(Math.floor(s.minute%60)).padStart(2,'0')+' · '+sky
 }
 // Offshore the spinner can sink below a roaming school, while the
 // trough directly under the boat is home to large bottom feeders.
 const offshoreNotes={
  lake:'Let a spinner drop below the feeding schools. Watch for a second dive on the way in.',
  walleye:'Follow the wind lines at dusk. Use a minnow halfway down.',
  rainbow:'Look for a rise beyond the bow at first light. Set the hook before the leap.',
  sturgeon:'Drop a worm straight down on a short line. Give it line when it dives. Catch and release.',
  catfish:'A worm near the bottom draws the biggest catfish after dark.'
 }
 // The fish leaves a trail of phosphorescence. It is visible even before
 // opening the guide, and from the boat as well as the pier.
 const clearNight=s=>light(s)==='Night'&&s.rain<.125
 const near=.792,far=.394,posY=r=>mix(near,far,r**.79)
 const brassX=.285,brassReach=.31,brassY=posY(brassReach)
 const unclaimed=s=>!!s.discover&&!s.discover.boatKey&&!s.discover.boatOpen
 const fedKey=deep=>deep?'offshoreFed':'pierFed'
 // The dock, the boat and each fishing view read the same lake clock.
 // A shoal surfaces briefly, once per stretch of water. Reading the
 // guide, leaving and coming back, or reloading never restocks it.
 function rise(s,deep=false){
  const period=27,clock=s.elapsed+(deep?13:0),turn=Math.floor(clock/period)
  if(s.fishing?.[fedKey(deep)]===turn)return null
  const seed=turn*31+(deep?251:8)
  const age=clock-turn*period-1-9*hash(seed),left=9.5+3*hash(seed+1)-age
  if(age<0||left<=0)return null
  // Visit all three depths regularly. Vary the banks independently,
  // so an edge, a deep run or a short cast never waits on a lucky roll.
  const band=turn%3,edge=turn%4
  // Keep the shallows clear of the reel and the submerged snag on the right.
  const bank=edge===2&&band===0?1:edge
  const [start,end]=bank===0?[.145,.246]:bank===2?[.771,.815]:[.348,band===1?.524:.63]
  let x=mix(start,end,hash(seed+2))
  let r=[.18,.45,.836][band]+hash(seed+3)*[.15,.26,.109][band]
  const a=s.birding
  let bird,blue=false
  // A school scatters after a photographed dive, then resurfaces in bursts.
  // Give it the first opportunity and every other turn after that.
  const hunt=a?.diveBy&&s.elapsed<a.diveUntil
  if(hunt&&(s.elapsed-age<a.diveUntil-240+period||turn%2===0)){
   bird=a.diveBy
   x=clamp(a.diveAt??.53,.13,.87)
   r=({egret:.45,kingfisher:.49,loon:.72,osprey:.64})[bird]||.56
  }else if(band===2&&clearNight(s))blue=true
  // A rise and the boathouse cork must never occupy the same cast.
  if(!deep&&unclaimed(s)&&abs(x-brassX)<.108&&abs(r-brassReach)<.22){
   if(bird)r=.555
   else x=.165
  }
  return {turn,age,left,x,r,y:posY(r),bird,blue}
 }
 // A rolling back breaks the surface, followed by two widening wakes.
 // Keep the light and dark lips legible against glare and through rain.
 function puddle(g,a,x,y,scale,night,still){
  const t=still?.74:a.age,high=a.blue?'#8fffff':night?'#b8e4ff':'#ffffeb'
  const k=still?1:clamp(min(a.age*4+.3,a.left*2+.2))
  g.save()
  g.translate(round(x),round(y));g.scale(scale,scale)
  for(let i=0;i<3;i++){
   const u=(t/2.44+i*.38)%1
   const w=(6+65*(1-(1-u)**1.35))*(1.09-.19*a.r),h=w*.265
   const cx=round((i-1)*6),cy=round(sin(i*2.7+u*4))
   g.globalAlpha=k*min(1,u*16,(1-u)*1.56)
   for(const [dy,color,line] of [[2,'#0c344bbc',3],[0,high,2]]){
    g.strokeStyle=color;g.lineWidth=line
    g.beginPath()
    g.ellipse(cx,cy+dy,w,h,0,.08+i*.34,PI-.21)
    g.moveTo(cx-w,cy+dy)
    g.ellipse(cx,cy+dy,w,h,0,PI,TAU-.33*(3-i))
    g.stroke()
   }
  }
  const f=t%2.44,roll=clamp(f/.61),arc=4*roll*(1-roll)
  g.globalAlpha=k
  if(arc){
   const X=round((roll-.5)*25),h=round(arc*8)
   // Taper the exposed arc as the fish rolls back under the water.
   for(let j=0;j<h;j++){
    const span=round(14*Math.sqrt(1-(j/h)**2))
    paint(g,X-span,-j,2*span,1,j===h-2?(night?'#578bad':'#83b3be'):'#103853')
   }
   paint(g,X+3,1-h,round(arc*7),2,high)
   paint(g,X-18,1,36,1,high)
  }
  for(let j=0;j<9;j++){
   const u=(f*.95+j*.107)%1
   g.globalAlpha=k*(1-u)
   const dx=(j%2?1:-1)*(6+hash(j)*19)*u
   const dy=(j%3-1)*5-(f<1?4*u*(1-u)*hash(j+1)*16:0)
   paint(g,dx,dy+3,5,2,'#154161')
   paint(g,dx,dy,4,3,high)
  }
  g.restore()
 }
 function surface(g,s,night){
  const a=rise(s)
  if(!a)return
  const x=40+880*a.x,y=149+48*(1-a.r)
  puddle(g,a,x,x>203&&x<365?min(y,166):y,.52-.13*a.r,night,s.calm)
 }
 function choose(s,x,reach,hook,centered,deep,lantern){
  const edge=x<.27||x>.73,low=light(s)!=='Day',dark=light(s)==='Night',wet=s.rain>.4
  const far=reach>.6,near=reach<.37
  const affinity=deep?[
   .02,.18,centered?3:.65,.28,
   (!near?4.4:2.2)*(centered?1.5:1),
   low||wet?3:1.2,
   dark||wet?1.6:.27,
   centered?.72:.14,
   near?2.9:low||wet?1.5:.75
  ]:[
   (near?3:.45)*(dark?.3:1),
   (edge?1.9:1),
   (!edge?2:.7)*(low||wet?1.7:1)*(centered?1.45:1),
   (edge?2:.78)*(dark?.4:1),
   (far?2.8:.18),
   (low||wet?2.7:.34),
   (dark||wet?2.2:.2)*(near?2.7:.5),
   (edge?.9:.035),
   (low||wet)&&reach>.81&&hook.bait===0&&hook.depth===2?.68:0
  ]
  // Temperature, access to shade and surface feeding affect which
  // fish gets there first. The same rigs still work in any weather.
  const air=ValleyDay.at(s)
  affinity[2]*=(1+.68*air.cold+.88*air.still*Number(centered))*(1-.35*air.heat)
  affinity[3]*=1+(edge?.71:-.22)*air.heat
  affinity[4]*=1+(hook.depth===2?.82*air.heat:0)
  affinity[5]*=1+.88*air.fog+.48*air.storm
  affinity[6]*=1+.53*air.dew
  affinity.push(0)
  const weights=fish.map((f,i)=>affinity[i]*(hook.bait===f.b?1:.2)*[1,.31,.048][abs(hook.depth-f.d)])
  const sum=weights.reduce((a,b)=>a+b,0)
  let dart=random()*sum
  const index=lantern?fish.length-1:weights.findIndex(w=>(dart-=w)<0)
  const f=fish[max(index,0)],roll=random()*.67+random()*.33
  const quality=clamp((deep?.32+.68*roll:roll)+(centered?.105:0))
  const descent=deep?[0,.65,1.45][hook.depth]:0
  return {f,cm:round(mix(...f.cm,quality)*10)/10,quality,delay:descent+rand(2.2,4.4)/(clamp(sum*.36,.62,1.18)*(centered?1.72:1))}
 }
 // A cast counts at release, even if the last ring fades in flight.
 // Reach is a timing tolerance. The lateral margin follows the drawn
 // wake, with a minimum for very wide screens.
 function present(s,deep,x,reach,aspect=16/9){
  const a=rise(s,deep)
  if(!a)return null
  const distance=hypot((x-a.x)/max(.037,.076/max(1,aspect)),(reach-a.r)/.085)
  if(!(distance<=1))return null
  const book=s.fishing,lantern=a.blue&&book.bait===1&&book.depth===0
  const pick=choose(s,x,reach,book,distance<.58,deep,lantern)
  if(a.bird){pick.bird=a.bird;pick.delay=max(1.24,pick.delay*.68)}
  book[fedKey(deep)]=a.turn
  pick.rise=a
  return pick
 }
 function paint(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function oval(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),0,0,TAU)
  c.fillStyle=color;c.fill()
 }
 function stroke(c,color,w,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function gradient(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
 }
 // Small hand-pixelled tackle in the three bays of the tin.
 function tackle(g,i){
  g.clearRect(0,0,72,42)
  g.save();g.lineJoin=g.lineCap='round'
  const dot=(x,y,r,k)=>oval(g,x,y,r,r,k)
  const cut=(x,y,w,h,k)=>paint(g,x,y,w,h,k)
  const trace=(k,w,...pts)=>stroke(g,k,w,...pts)
  const hook=(x,y,angle)=>{
   g.save();g.translate(x,y);g.rotate(angle)
   for(const [w,col] of [[3,'#331c20'],[1.35,'#b7bba6']])for(const d of [-1,1])
    trace(col,w,0,0,0,12,d*3,15,d*6,13,d*6,8,d*4,11)
   g.restore()
  }
  if(i===0){
   g.save();g.translate(2,-2)
   for(let n=0;n<2;n++){
    const path=t=>[13+t*43+5*sin(t*9),21+9*sin(t*8+1.8)+2*cos(t*17)]
    for(let j=0;j<=90;j++){
     const [x,y]=path(j/90),r=j>24&&j<38?5.1:3.9
     if(!n)dot(x,y+1,r+1.6,'#411a21')
     else{
      dot(x,y,r,j%3?'#b34737':'#8d302a')
      dot(x-1,y-1,r-.9,j%4?'#e36c4b':'#ad3836')
      if(j%5!==0)cut(x-2,y-3,1,1,'#ffbd7a')
     }
    }
   }
   g.restore()
  }else if(i===1){
   hook(48,23,-1.04)
   trace('#41222b',3,9,5,50,25);trace('#f4dec1',1,9,5,50,25)
   for(let j=0;j<4;j++){
    const x=34+j*4,y=16+j*2
    dot(x,y,4,'#341b20');dot(x,y,3,j%2?'#fa5131':'#c99441');dot(x-1,y-1,1.3,'#fffbb6')
   }
   g.save();g.translate(22,20);g.rotate(.78)
   for(const [x,y,w,h,col] of [[0,0,17,9,'#311622'],[-1,-1,16,8,'#c36919'],[-1,-2,16,7,'#ecad3a'],[-3,-4,13,4,'#ffdd55'],[-5,-5,10,1,'#ffffc1']])oval(g,x,y,w,h,col)
   for(let j=-8;j<=8;j+=8)dot(j,0,2.15,'#bc251e')
   g.restore()
  }else{
   hook(27,20,-.3)
   for(let x=7;x<63;x++){
    const r=x>50?min(10,2+(x-50)*.84):8.5*Math.sqrt(max(0,1-((x-29)/23)**2))
    const y=19+sin(x*.14)*2
    cut(x,y-r-1,1,2*r+3,'#2e1d26');cut(x,y-r,1,2*r,'#476150')
    cut(x,y-r*.6,1,r*1.45,x>50?'#bc7139':'#99ae74')
    cut(x,y,1,r*.83,'#e9cc7c');cut(x,y,1,1,'#ffface')
    if(x%4===0)cut(x,y-r*.52,1,2,'#453c2e')
   }
   dot(16,18,4,'#ffe27e');dot(16,18,3,'#191623');dot(15,17,1,'white')
  }
  g.restore()
 }

 // Both the shoreline and the rod look out over the same water. Keep the
 // light, mirror image, weather and shore crop together in each view.
 function lakeView(view,api,deep=false){
  const g=view.getContext('2d'),still=api.reduced,air=()=>ValleyDay.at(api.state)
  const px=x=>round(x*W),py=y=>round(y*H)
  let W,H,S,tall,time,background,skyAt=''
  // The far shore stays still. Reflected bands wander by a pixel or two
  // under the breeze and break into smaller glints in the shallows.
  let oldLight,oldRain=0,shoreCrop,treeLine,reflected
  // Isolate the near treetops before tinting the illustration. The fog
  // behind them moves slowly against the faster veils on the water.
  function silhouette(c){
   let data
   try{data=c.getImageData(0,0,W,py(.3))}
   catch(err){if(err.name==='SecurityError')return null;throw err}
   const z=data.data
   for(let y=0;y<data.height;y++)for(let x=0;x<W;x++){
    const i=(x+W*y)*4,blue=z[i+2],green=z[i+1]
    const ink=max((green-blue+12)/24,(148-blue)/37)
    const height=y/H
    z[i+3]=round(255*max(ease(ink)*ease((height-.034)/.044),ease((height-.23)/.043)))
   }
   return data
  }
  function bank(c,mask){
   if(!mask)return null
   const tile=document.createElement('canvas')
   tile.width=W;tile.height=mask.height
   const layer=tile.getContext('2d')
   layer.putImageData(mask,0,0)
   layer.globalCompositeOperation='source-in'
   layer.drawImage(c.canvas,0,0)
   return tile
  }
  // Sample the graded bank itself, preserving the reeds, deadfall and
  // shoal in front of the reflection even when the viewport is cropped.
  function mirror(c,x0,x1){
   const y=py(deep?.297:.289),h=py(.287)
   const tile=document.createElement('canvas')
   tile.width=W;tile.height=h
   const k=tile.getContext('2d')
   k.imageSmoothingEnabled=false
   k.save();k.translate(0,h);k.scale(1,-1)
   k.drawImage(c.canvas,0,y-h,W,h,0,0,W,h);k.restore()
   k.globalCompositeOperation='source-atop'
   paint(k,0,0,W,h,oldLight==='Night'?'#07172e54':'#0c49774b')
   k.globalCompositeOperation='destination-in'
   paint(k,0,0,W,h,gradient(k,0,0,0,h,['#ffffffcf','#ffffffbc','#ffffff65','#ffffff00']))
   // The log and lily pads sit on top, in the closest corners.
   if(!deep)paint(k,0,0,W,h,gradient(k,x0,0,x1,0,['#ffffff00','#fffffffb','#ffffffff','#fffffffd','#ffffff00']))
   return {tile,y,h}
  }
  function grade(sky){
   const src=Scene.art(deep?'offshore':'fishwater')
   if(!src?.naturalWidth)return
   const mood=light(sky),rain=round(4*sky.rain)
   const kind=air().kind,id=kind+mood+rain+W+'x'+H
   if(id===skyAt)return
   skyAt=id;oldLight=mood;oldRain=rain
   const sw=min(src.width,src.height*W/H),left=(src.width-sw)*(deep?.49:.627)
   shoreCrop=deep?-1:(.809*src.width-left)/sw
   const plate=window.RoomArt?.refined(api.state)?LakeSports.fishing(src,deep):src
   const scale=plate.width/src.width
   background=SceneRaster.prepare(plate,W,H,[left*scale,0,sw*scale,plate.height])
   const c=background.getContext('2d')
   const mask=['dew','fog','cold','heat','storm'].includes(kind)?silhouette(c):null
   if(mood==='Night'){
    c.globalCompositeOperation='multiply';paint(c,0,0,W,H,'#304577')
    c.globalCompositeOperation='source-over'
    paint(c,0,0,W,H,gradient(c,0,0,0,H,['#081338a8','#15255447','#0a1b3b55']))
    if(!rain)for(let i=0;i<47;i++){
     const x=hash(i)*W,y=hash(i+113)*.125*H
     paint(c,x,y,i%7?1:2,1,i%5?'#f0f5ff82':'#f1efbaa5')
    }
    if(deep){
     // The last lights left on at home, reflected in the line of the pier.
     for(const u of [.45,.476,.482,.495,.503,.513,.519]){
      const x=(u*src.width-left)*W/sw
      const bloom=c.createRadialGradient(x,py(.228),0,x,py(.228),H*.024)
      bloom.addColorStop(0,'#ff9e3477');bloom.addColorStop(1,'#ffab4400')
      oval(c,x,py(.228),H*.024,H*.024,bloom)
      paint(c,x,py(.219),W/sw*6,py(.012),'#ffc269')
      paint(c,x,py(.223),W/sw*4,py(.006),'#fff2aa')
      for(let j=0;j<5;j++)paint(c,x+17*hash(u*430+j)-8,py(.308+.011*j+.01*hash(u*37+j)),W/sw*(4+5*hash(j)),2,'#fcba516e')
     }
    }
   }else if(mood!=='Day'){
    c.globalCompositeOperation='multiply';paint(c,0,0,W,H,mood==='Dawn'?'#ffddb8':'#fbb6b1')
    c.globalCompositeOperation='source-over'
    paint(c,0,0,W,H,gradient(c,0,0,0,H*.55,['#ac43644d','#ffb0614f','#ffa64400']))
   }
   if(rain){
    c.globalAlpha=rain*.111
    paint(c,0,0,W,H,gradient(c,0,0,0,H,mood==='Night'?['#1e2a43','#1c2643']:['#737c94','#293e55']))
   }
   c.globalAlpha=1
   treeLine=bank(c,mask)
   reflected=kind==='still'?mirror(c,-left*W/sw,(src.width-left)*W/sw):null
  }
  function rings(x,y,r,f,alpha=1,mark=false){
   if(f<=0)return
   g.save()
   const w=r*S*f,h=w*.26
   g.translate(px(x),py(y));g.globalAlpha=clamp(alpha)
   g.lineWidth=S*(mark?2.8:1.55)
   for(const [dy,col] of [[2,'#12324ead'],[0,mark?'#ffe7a4':'#defaff']]){
    g.strokeStyle=col
    g.beginPath()
    for(let i=0;i<4;i++)g.ellipse(0,dy,w,h,0,i*PI/2+.07,(i+1)*PI/2-.07)
    g.stroke()
   }
   g.restore()
  }
  function lake(){
   if(!background){paint(g,0,0,W,H,'#46799b');return}
   g.drawImage(background,0,0)
   const t=still?0:time,dark=oldLight==='Night'
   const w=air(),gold=oldLight==='Dawn'||oldLight==='Dusk'
   const ink=dark?'violet':gold&&!w.cold?'morning':'blue'
   if(w.still&&reflected){
    const {tile,y,h}=reflected
    g.drawImage(tile,0,y)
    if(!still)for(let j=0;j<43;j++){
     const u=round(hash(j*17)*h),dx=round((1+u/h)*sin(1.3*t+53*j))
     if(dx)g.drawImage(tile,0,u,W,1,dx,y+u,W,1)
    }
   }
   if(!still&&!w.still)for(let i=0;i<134;i++){
    const f=hash(i+40),y=round((.309+f*.62)*H),h=round(1+hash(i)*4)
    const drift=round((sin(i+t*2)+cos(13*f+t*.9))*(1.67+f))
    const x=tall?4:round(W*(.17-f*.12)),w=W-x-(tall?4:round(.16*W))
    if(drift)g.drawImage(background,x,y,w,h,x+drift,y,w,h)
   }
   if(w.fog||w.heat||w.cold||w.storm||w.dew){
    WeatherArt.high(g,w,t,dark,gold,0,W,W*.55,H*.13,0)
    WeatherArt.low(g,w,t,dark,gold,0,W,W*.55,H*.194,H*.207)
    if(treeLine)g.drawImage(treeLine,0,0)
    WeatherArt.bank(g,ink,0,W,H*.214,H*.163,t*4,.55*w.fog,673)
    WeatherArt.bank(g,ink,0,W,H*.252,H*.091,t*6.5,.53*w.cold+.25*w.dew,431)
    if(w.cold)WeatherArt.bank(g,ink,0,W,H*.305,H*.052,t*9.5,.41*w.cold,289)
    const strength=max(w.storm*.31,w.heat*.16,w.fog*.31)
    g.save();g.globalAlpha=strength
    const tone=w.heat?'#ffaa59':w.storm?'#132358':dark?'#6f87b2':'#ffecd8'
    paint(g,0,H*.273,W,H*.36,gradient(g,0,H*.273,0,H*.63,[tone+'00',tone,tone+'57',tone+'16',tone+'00']))
    g.restore()
    if(w.flash>.005){
     g.save();g.globalAlpha=w.flash*.32
     paint(g,0,0,W,H,gradient(g,0,0,0,H,['#c5daff','#a3c9ff','#87a3fa00']));g.restore()
    }
   }
   if(shoreCrop>=0&&shoreCrop<=1){
    const x=px(shoreCrop),y=py(.03)
    const red=still?.5:ease((sin(t*2)-.52)*2)
    g.save();g.globalAlpha=.23+red*.77
    oval(g,x,y,6*S,6*S,'#ff431747');oval(g,x,y,2.25*S,2.25*S,'#ff5426')
    g.restore()
   }
   for(let i=0;i<(w.still?17:76);i++){
    const u=hash(i+70),x=hash(i*53),y=.338+u*.5
    const gleam=sin(1.74*t+i*8.2)
    if(gleam<.36)continue
    g.globalAlpha=(gleam-.36)*(dark?.75:1)
    paint(g,px(x),py(y),(3+9*u)*S,1.57*S,dark?'#7aacdc':'#fffbcd')
    if(i%5===0&&gleam>.9)paint(g,px(x)+4,py(y)-3,1.5,8,'#fff7b7')
   }
   g.globalAlpha=1
   if(oldRain)for(let i=0;i<oldRain*23;i++){
    const f=(hash(i+39)+t*1.36)%1
    const u=hash(i*42),v=.314+hash(i+23)*.652
    if(i%2)rings(u,v,16,f,.45*(1-f))
    const x=px((hash(i+10)+1-(t*.13)%1)%1),y=py((t*1.72+hash(i))%1)
    stroke(g,'#d2eef474',1,x,y,x-3,y+13)
   }
  }
  function draw(t){
   time=t;W=view.width;H=view.height;S=min(W,H)/720;tall=W<H
   grade(api.sky())
   lake()
   return oldLight
  }
  return {draw,rings}
 }
 window.CedarFish={lakeView,fish,bait,depth,sizeText,massText,rise,surface,present}
 window.openFishing=function(host,book,api,location){
  const deep=location==='deep',discover=api.state?.discover
  if(!book.best)book.best={}
  if(!bait[book.bait])book.bait=0
  if(!depth[book.depth])book.depth=0
  const stage=document.createElement('div')
  stage.className='fish-stage'
  stage.innerHTML=`
   <canvas class="fs-view" tabindex="-1" aria-label="Fishing. Cast into widening rings. Aim sideways and hold for distance, release to cast. Tap or press Space when the float goes under. Hold to reel and let go while the rod strains. Arrows steer. T for tackle. G or L for the field guide and fishing log. R to retrieve."></canvas>
   <button class="fs-pill fs-log" title="Field guide and fishing log (G or L)" aria-keyshortcuts="G L"><span class="fs-bookicon"></span>Field guide</button>
   <button class="fs-pill fs-kit" title="Tackle box (T)"><canvas width="72" height="42"></canvas><span></span></button>
   <button class="fs-pill fs-retrieve" title="Retrieve (R)" hidden>Wind in</button>
   <div class="fs-tip" role="status"></div>
   <div class="fs-sheet" hidden></div>`
  host.append(stage)
  const el=s=>stage.querySelector(s),view=el('.fs-view'),g=view.getContext('2d',{alpha:false})
  const kit=el('.fs-kit'),log=el('.fs-log'),retrieve=el('.fs-retrieve'),tip=el('.fs-tip'),sheet=el('.fs-sheet')
  const still=api.reduced
  const fx=(id,k=.7,x=.5)=>api.fx(id,k,(x-.5)*1.25)
  let W,H,S,tall
  let time=0,last=0,raf,ended=false,phase='ready',since=0,panel=null,page=0,keys=false
  let reach=.072,aim=.43,spot=.43,pointer=null,pressKey='',held=false,steer=0,steering=0
  let wobble=0,selected=null,bobY=.66,submerge=0,flash='',until=0,fighting=null
  let seen=!!book.total,lastClick=0,nextTick=0,spool=0,wind=0,castFrom,releaseFrom
  const age=()=>time-since
  const ripples=[],drops=[]
  const px=x=>round(x*W),py=y=>round(y*H)
  const put=(x,y,r,sec,amount=1)=>ripples.push({x,y,r,sec,amount,at:time})
  function splash(x,y,amount){
   fx('splash',amount,x)
   for(let i=0;i<3;i++)put(x,y,(46+i*15)*Math.sqrt(amount),1.05+i*.19,1-i*.17)
   if(!still)for(let i=0;i<round(25*amount);i++){
    drops.push({x,y,at:time,vx:rand(-117,117)*amount,vy:rand(47,188)*amount})
   }
  }
  const keyInWater=()=>!deep&&unclaimed(api.state)
  const feeding=()=>rise(api.state,deep)
  let winding=0,foundAt=0,heard=-1,lastRise,retreat
  function text(msg,accent=false){
   if(tip.textContent!==msg)tip.textContent=msg
   tip.classList.toggle('fs-warn',accent)
  }
  function cue(){
   if(panel){text('');return}
   if(until>time){text(flash);return}
   if(phase==='ready'){
    if(time<3.6)text('Cast into widening rings')
    else if(!seen&&time<8)text(keys?'Arrows to aim · hold Space for distance':'Slide to aim · hold for distance')
    else text('')
   }else if(phase==='snag')text(held?'':keys?'Hold Space to wind in':'Hold to wind in')
   else if(phase==='key')text('Boathouse key · No. 07')
   else if(phase==='aim')text('Release to cast')
   else if(phase==='wait'){
    if(!selected)text(age()>1.9&&age()<5.5?'Wind in to recast':'')
    else text(!seen||age()<1.8?'Watch for the float to sink':'')
   }else if(phase==='bite')text(keys?'Space to strike':'Tap to strike',true)
   else if(phase==='fight'){
    const f=fighting
    if(f.load>.66||f.load>.54&&f.run>.2)text('Ease off',true)
    else if(f.slack>.4)text('Reel in the slack',true)
    else if(!held&&f.load<.38&&f.run<.32||age()<1.6)text(keys?'Hold Space to reel':'Hold to reel')
    else text('')
   }else text('')
  }
  function announce(msg,sec=2){flash=msg;until=time+sec;cue()}
  function updateKit(){
   kit.querySelector('span').textContent=bait[book.bait]
   kit.setAttribute('aria-label','Tackle box. '+bait[book.bait]+', '+depth[book.depth])
   tackle(kit.querySelector('canvas').getContext('2d'),book.bait)
  }
  function controls(){
   stage.dataset.phase=phase
   kit.hidden=log.hidden=phase!=='ready'||!!panel
   retrieve.hidden=phase!=='wait'||!!panel
   sheet.hidden=!panel
   cue()
  }
  function set(next){
   if(next==='ready')reach=.072
   phase=next;since=time;flash='';until=0;controls()
  }
  function target(e){
   const r=view.getBoundingClientRect()
   return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
  }
  function cast(){
   held=false;castFrom=rodPose()
   // A deliberate short cast can snag the loop, with any bait. Let the
   // player fish the surrounding shallows without snapping to the cork.
   const atKey=keyInWater()&&hypot((aim-brassX)/.034,(reach-brassReach)/.106)<1
   if(atKey){aim=brassX;reach=brassReach}
   spot=aim;bobY=posY(reach);submerge=0
   wobble=0;selected=atKey?{brass:true}:present(api.state,deep,spot,reach,W/H)
   if(selected?.rise)api.save()
   fx('cast',.66+reach*.28)
   set('cast')
  }
  function retrieveLine(reason=''){
   if(phase!=='wait'&&phase!=='bite')return
   if(selected)scatter(lureFish())
   fx('reel',.7);fx('splash',.22,spot);set('retrieve')
   if(reason)announce(reason)
  }
  function bite(){
   put(spot,bobY,45,.8);put(spot,bobY,76,1.21)
   fx('bite',.82,spot);set('bite')
  }
  function wait(dt){
   const elapsed=age(),s=selected
   if(!s)return
   if(!s.taps){
    const n=s.f.id==='perch'?3:s.f.id==='pike'?0:random()>.47?2:1
    s.taps=Array.from({length:n},(_,i)=>s.delay*(.43+.41*i/n))
   }
   if(elapsed>=s.delay){bite();return}
   if(elapsed>s.taps[0]){
    s.taps.shift();wobble=.31
    put(spot,bobY,22,.7);fx('nibble',.5,spot)
   }
   wobble=max(0,wobble-dt)
   submerge=wobble?sin(wobble*PI/.31)*.3:0
  }
  function hook(){
   const {f,cm,quality}=selected
   const strength=clamp(.31+cm*.006+quality*.23,.36,1.75)
   const direction=spot>.5?-1:1
   const length=hypot(5.4+reach*11,deep?[1,6,13][book.depth]:0)
   fighting={
    x:spot,y:bobY,at:time,side:direction,dir:direction,
    load:.26,slack:0,fray:0,run:0,force:0,jump:0,turn:time+.92,
    meters:length,initial:length,
    stamina:1,power:strength,maxLoad:0,vx:0,
    sprint:false,runs:0,loose:0,crest:0
   }
   splash(spot,bobY,.67)
   fx('hook',.87,spot);steer=wind=0;set('fight')
  }
  function lost(message){
   if(phase==='fight'){
    const b=fighting
    scatter({x:b.x,y:b.y,id:selected.f.id,w:82+min(182,selected.cm*1.37),right:b.vx>0})
    splash(b.x,b.y,.55)
    fx(b.fray>.15?'snap':'splash',.58,b.x)
   }else scatter(lureFish())
   held=false
   set('miss');announce(message,2.28)
  }
  function fishRun(b,f){
   const [duration,pull,rest]=f.pace
   b.sprint=!b.sprint
   if(b.sprint){
    b.runs++
    b.dir=b.x>.72?-1:b.x<.28?1:-b.dir
    // Endurance chases, bass reversals and pike bursts feel different
    // because they actually pull line off the reel at different rates.
    b.turn=time+duration*rand(.84,1.15)*(.62+b.stamina*.46)
    b.dive=deep&&f.d===2&&b.stamina>.16&&b.runs%2===1
    b.force=pull*rand(.91,1.07)*(.5+b.stamina*.55)
    if(b.dive){
     b.force*=1.24;b.turn=time+(b.turn-time)*.78
     fx('drag',.48,b.x)
    }
    if(f.id==='bass'||f.id==='rainbow'&&b.runs===1||f.id==='lantern'&&b.runs%2===1)b.crest=time+.11
    put(b.x,b.y,48,.9,.65)
   }else{
    b.turn=time+rest*rand(.79,1.12)
    b.force=0;b.dive=false
   }
  }
  function fight(dt){
   const b=fighting,f=selected.f
   if(time>=b.turn)fishRun(b,f)
   if(b.crest>0&&time>b.crest){
    b.jump=.78;b.crest=0;fx('splash',.67,b.x)
   }
   if(b.jump>0){
    b.jump=max(0,b.jump-dt)
    if(!b.jump){
     splash(b.x,b.y,.78)
     if(f.id==='bass')b.dir*=-1
     if(f.id==='lantern'){
      b.dir*=-1
      b.turn=max(b.turn,time+.48)
      b.force*=.8
     }
    }
   }
   const leap=b.jump>0?sin(PI*b.jump/.78):0
   b.run=mix(b.run,b.force,clamp(dt*(b.force?6:8)))
   steer=mix(steer,steering,clamp(dt*7))
   // Sweeping across the run keeps the fish turned and buys headroom.
   const counter=clamp(-b.dir*steer,-1,1)
   const drive=b.run*(1-counter*.22)+leap*.17
   const crank=held?1+wind*.26:0
   const strength=b.power
   const goal=held?.33+.045*strength+.53*drive:.14*drive
   const excess=held?max(0,drive-.35)*.74:0
   b.load=clamp(b.load+dt*((goal-b.load)*(held?2.28:2.52)+excess),0,1.2)
   b.load+=dt*(held?wind*.11:0)
   b.maxLoad=max(b.maxLoad,b.load)
   b.fray=clamp(b.fray+dt*(b.load>.89?1:-2),0,1)
   b.loose=held?0:b.loose+dt
   b.slack=clamp(b.slack+dt*((b.load<.14&&!held&&drive<.4)||b.loose>3.1?1:-1.7),0,3)
   const pressure=b.load>.23
   b.stamina=clamp(b.stamina-dt*((pressure?.132:.034)+b.run*.057)/(strength+.54))
   const tire=1-b.stamina
   const resistance=(1+strength*.38)*(1+b.run*.95)*(1-tire*.45)
   const gain=crank*(2.78+max(0,counter)*.31)/resistance
   const spill=(held?.64:1.75)*drive*(1-tire*.6)
   b.meters=clamp(b.meters+dt*(spill-gain),.15,24)
   b.vx=mix(b.vx,b.dir*(b.dive?.014:.047+drive*.176)+(.49-b.x)*.31+steer*.04,clamp(dt*4.5))
   b.x=clamp(b.x+b.vx*dt,.115,.875)
   if(b.x<.12||b.x>.87)b.dir=-b.dir
   b.y=mix(b.y,clamp(.786-(deep?.017:.024)*b.meters+.017*sin(time*3.5)+(b.dive?.095:0),far,.806),clamp(dt*2.8))
   if(time>=nextTick){
    put(b.x,b.y,(17+30*b.run)*(.84+.4*tire),.96,.47+b.run*.51)
    nextTick=time+.23
   }
   if(time>=lastClick){
    if(b.load>.68){fx('drag',.7,b.x);lastClick=time+.49}
    else if(held){fx('reel',.4,b.x);lastClick=time+.139/(1+wind*.3)}
   }
   spool+=dt*(crank*7-4*spill)
   wind=max(0,wind-2.8*dt)
   if(b.fray>.37)return lost('The line snapped. Ease off as the rod bends.')
   if(b.slack>1.72)return lost('Too much slack. Reel sooner next time.')
   if(b.meters<.76&&held&&b.jump<=0&&b.stamina<clamp(1.02-strength*.48,.23,.8)){
    set('land');held=false
    fx('land',.77);splash(b.x,b.y,.93)
   }
  }
  function record(){
   const {f,cm}=selected,r=book.best[f.id],sky=api.sky()
   if(!book.maple&&(f.id==='pike'||f.id==='sturgeon'||cm>=75)){
    selected.recipe=true;book.maple=true
   }
   selected.first=!r
   selected.pb=r&&cm>r.cm
   // A new length record should leave the species' lifetime counts intact.
   if(!r||cm>r.cm)book.best[f.id]={...r,cm,when:conditions(sky)+(deep?' · Boat':''),bait:book.bait,depth:book.depth,n:r?.n||0}
   book.best[f.id].n++
   window.Journal?.catchFish(api.state,{id:f.id,cm,bait:book.bait,depth:book.depth,deep,bird:selected.bird,pb:!!selected.pb,first:selected.first})
   if(selected.bird)api.state.birding.diveUntil=0
   if(deep)book.offshore=(book.offshore||0)+1
   book.last=f.id;book.total=(book.total||0)+1;seen=true
   page=fish.indexOf(f)
   api.save()
   set('catch');openPanel('catch')
  }
  function release(){
   if(panel!=='catch')return
   const box=el('.fs-prize').getBoundingClientRect(),v=view.getBoundingClientRect()
   releaseFrom={x:(box.left-v.left+box.width*.5)/v.width,y:(box.top-v.top+box.height*.5)/v.height,w:box.width*.84/v.width}
   dismiss();set('release')
  }
  function keep(){
   if(panel!=='catch'||book.keeper||ended||selected.f.id==='sturgeon')return
   const {f,cm}=selected,r=book.best[f.id]
   book.keeper={id:f.id,name:f.name,cm}
   r.kept=(r.kept||0)+1
   fx('cloth')
   api.save()
   if(deep)api.close()
   else api.toGrill()
  }
  function advance(dt){
   if(phase==='ready'||phase==='aim'||(phase==='wait'&&!selected)){
    const a=feeding()
    if(a&&heard!==a.turn){
     heard=a.turn
     if(a.age<.5)fx('splash',.17,a.x)
    }
   }
   if(phase==='aim'){
    reach=clamp(.072+age()*.635)
    if(pressed.size)aim=clamp(aim+dt*.64*(pressed.has('arrowright')-pressed.has('arrowleft')),.1,.9)
   }else if(phase==='cast'){
    spool-=dt*11
    if(age()>=.54+.35*reach){
     splash(spot,bobY,.37)
     if(selected?.rise){
      // The cast has landed. The fish either follows the lure from the
      // surface, or turns away while a different fish comes up from below.
      const a=selected.rise
      const here=surfaceFish({...a,age:a.age+age()})
      if((a.blue&&selected.f.id!=='lantern')||a.bird)scatter(here)
      else selected.from=here
     }
     if(selected?.brass){
      winding=0;set('snag')
     }else set('wait')
    }
   }else if(phase==='snag'){
    if(held){
     const previous=winding
     winding=min(1,winding+dt*.82);spool+=dt*7
     if(previous<.64&&winding>=.64){
      splash(.408,.712,.17);fx('tag',.42,.408)
     }
     if(time>lastClick){fx('reel',.44);lastClick=time+.12}
     if(winding>=1){
      discover.boatKey=true;api.save()
      foundAt=time;held=false;fx('chime');set('key')
     }
    }
   }else if(phase==='key'){
    if(age()>4.1)set('ready')
   }else if(phase==='wait')wait(dt)
   else if(phase==='bite'){
    submerge=ease(age()/.21)
    const span=selected.f.id==='pike'?1.02:selected.f.id==='perch'?1.32:1.7
    if(age()>span*(seen?1:1.35))lost('Missed it. Strike as the float goes under.')
   }else if(phase==='fight')fight(dt)
   else if(phase==='land'&&age()>.49)record()
   else if(phase==='release'){
    const giant=selected.f.id==='sturgeon'
    if(!releaseFrom.wet&&age()>.56){releaseFrom.wet=true;splash(.47,.64,giant?1.16:.81)}
    if(giant&&age()>.85&&!releaseFrom.wake){
     releaseFrom.wake=true
     put(.55,.64,93,2.1,.79);put(.55,.64,47,1.3,.86)
    }
    if(age()>(giant&&!still?2.6:1.59))set('ready')
   }else if(phase==='retrieve'||phase==='miss'){
    spool+=dt*11
    if(age()>(phase==='miss'||flash?2.16:.59))set('ready')
   }
  }

  const water=lakeView(view,api,deep),rings=water.rings
  let oldLight
  function lake(){oldLight=water.draw(time)}
  function detail(){
   for(let i=ripples.length-1;i>=0;i--){
    const a=ripples[i],f=(time-a.at)/a.sec
    if(f>=1){ripples.splice(i,1);continue}
    rings(a.x,a.y,a.r,1-(1-f)**2,a.amount*(1-f*.97))
   }
   for(let i=drops.length-1;i>=0;i--){
    const q=drops[i],t=time-q.at,y=t*(t*340-q.vy)
    if(y>1){drops.splice(i,1);continue}
    const x=px(q.x)+t*q.vx*S,h=py(q.y)+y*S
    paint(g,x,h,3*S,5*S,'#b9e8f3ae');paint(g,x,h,2*S,2*S,'#ffffec')
   }
  }
  // Bench-built cork grip and anodized reel. Cache the concentric bands,
  // knurling and cork pores on one grid, and turn only the spool in play.
  function gripArt(){
   const tile=document.createElement('canvas')
   tile.width=184;tile.height=310
   const c=tile.getContext('2d')
   c.scale(.5,.5);c.translate(166,170)
   const gold=['#5d2714','#a85324','#f9b240','#ffea91','#be7128','#693323']
   const steel=['#1f1b2b','#425263','#7d8d97','#d8cfab','#807579','#322430']
   const cork=['#65331b','#af652d','#dd9746','#ffc371','#dc8140','#7d3a24']
   const ink='#211523'
   function band(y,h,r,pal){
    paint(c,-r-2,y-2,2*r+4,h+4,ink)
    paint(c,-r,y,r*2,h,gradient(c,-r,0,r,0,pal))
    paint(c,-r,y,2*r,2,'#ffde936c')
   }
   function handle(y,h,r){
    band(y,h,r,cork)
    for(let i=0;i<145;i++){
     const x=(hash(i)-.5)*r*1.76,z=y+hash(i+17)*h
     paint(c,x,z,hash(i+5)*6+1,hash(i+23)*2+1,i%3?'#7439226d':'#fff8a27d')
    }
    for(let j=14;j<h-2;j+=18){
     paint(c,-r,y+j,r*2,2,'#81392357');paint(c,-r,y+j+2,r*2,1,'#ffe39a72')
    }
   }
   handle(-109,78,21)
   handle(59,222,25)
   band(-137,10,14,steel);band(-125,5,17,gold);band(-117,8,20,steel)
   band(-29,7,24,gold);band(-20,62,20,steel);band(44,12,24,gold)
   for(let j=-15;j<38;j+=6)paint(c,-20,j,40,3,'#180d1b70')
   band(15,24,24,steel);band(25,4,24,gold)
   c.save();c.translate(-72,-5)
   const circle=(r,pal,x=0,y=0)=>oval(c,x,y,r,r,Array.isArray(pal)?gradient(c,-r*.5,r,r*.44,-r,pal):pal)
   for(const [d,r,k] of [[7,63,ink],[5,60,steel],[-3,59,ink],[-3,56,gold],[-3,53,ink],[-3,50,steel],[-3,46,ink],[-3,44,'#882f1e'],[-3,38,'#cd522b'],[-3,35,'#1a1c2c']])circle(r,k,d)
   for(let i=0;i<14;i++){
    const a=i*TAU/14,x=40*cos(a)-3,y=40*sin(a)
    circle(4,'#271624',x,y)
   }
   for(let i=35;i>18;i-=3)circle(i,i%2?'#718b78':'#cfb354',-3)
   circle(25,ink,-3);circle(22,steel,-3);circle(12,ink,-3);circle(8,gold,-3)
   c.restore()
   // The curled fingers wrap around the cork below the reel. The palm
   // and thumb share a light source, and occlude the near edge of the grip.
   c.save();c.lineWidth=3;c.lineJoin=c.lineCap='round'
   const edge='#321a22',deep='#70352a',low='#a85436',tan='#d58454',high='#ffbc78',sun='#ffe7aa'
   function cel(d,base,line,w=3){
    const p=new Path2D(d)
    if(base){c.fillStyle=base;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
   }
   const clip=new Path2D('M-27 45H27V278H-27Z')
   c.save();c.clip(clip)
   cel('M29 40L12 60L-12 72L-11 90L-35 106V238L25 272Z','#480d2382')
   c.restore()
   // Palm, outer knuckles and wrist.
   const palm=gradient(c,7,189,82,147,[deep,low,tan,high,high])
   cel('M26 86Q49 81 59 96Q76 108 75 133Q88 151 94 179L117 235L184 390H36L30 246Q22 218 18 196L25 167Z',palm,edge,4)
   cel('M31 92Q58 86 69 119L65 117L49 99L34 97Z',sun)
   cel('M28 104L49 105Q63 110 64 132Q42 111 32 143Z',low)
   // The curl of each finger narrows at the tip.
   for(const [x,y,k,a] of [[-39,194,.78,.03],[-46,165,.94,-.03],[-47,133,1.03,0],[-43,103,.96,.1]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
    cel('M1 -3Q2 -12 14 -15L46 -17Q59 -19 65 -9Q71 8 63 13Q54 19 43 16L12 15Q2 14 1 6Z',
     gradient(c,12,-16,13,16,[low,tan,high,tan,low]),edge,3.2)
    cel('M2 4Q5 12 13 10L21 8Q41 13 64 3L60 12L50 15L13 14Q4 12 2 4',low)
    cel('M3 -3L11 -10L24 -11L17 -7L10 -2L5 3Z',sun)
    cel('M22 -8Q28 -6 24 -2M25 5L28 8',null,low,1.9)
    cel('M42 -7Q49 -11 60 -8Q64 -1 60 5Q56 7 44 6Q40 3 42 -7',
      gradient(c,42,-8,44,6,['#ffe1a6','#f9ab82','#cf704a']),low,1.8)
    cel('M58 -8L61 -6V4L59 5Z',sun)
    c.restore()
   }
   // Thumb and thenar pad.
   cel('M28 234Q8 217 9 186Q11 165 14 141Q13 129 2 116Q-10 107 -10 90L-10 71Q-10 55 -1 48Q4 44 10 48Q21 52 24 68L29 92L50 114Q70 130 78 154L92 180',palm,edge,3.5)
   cel('M10 193Q5 185 11 168L15 141L20 135Q19 161 36 182L37 194L27 181L19 171Z',low)
   cel('M18 119L25 121L37 138L54 152L45 150L28 137Z',low)
   cel('M23 71L29 93Q45 111 52 118L49 123L31 108L24 97Z',sun)
   cel('M-9 88Q-9 56 -1 50Q9 40 20 61L25 77L22 93Q9 104 -6 97Z',
    gradient(c,-9,91,18,85,[low,tan,high,high]))
   cel('M-5 60Q-1 49 8 52Q15 54 16 70L15 81Q10 86 -1 83L-5 76Z',
    gradient(c,-5,76,14,67,['#de744f','#ed9773','#ffcc99','#ffce96']),low,2)
   cel('M-4 63Q-2 51 7 53L12 59Q3 57 -4 63ZM11 62L14 63L14 75L11 74Z',sun)
   cel('M-4 100Q4 106 16 100M6 108L14 107M27 122L36 128M57 141L65 152',null,low,2)
   cel('M25 108L32 115M56 124L62 133M63 135L67 140',null,sun,2.5)
   cel('M23 204Q26 217 49 228L34 224L28 220ZM51 231L64 235L48 234Z','#78352a91')
   cel('M51 198Q74 211 76 227L101 230L83 185L76 174L80 191L73 208Z','#ffbb683d')
   c.restore()
   return tile
  }
  const handle=gripArt()
  // Keep the wrist and reel in the same cool light at night.
  const nightGrip=document.createElement('canvas')
  nightGrip.width=handle.width;nightGrip.height=handle.height
  const shade=nightGrip.getContext('2d')
  shade.drawImage(handle,0,0)
  shade.globalCompositeOperation='source-atop'
  paint(shade,0,0,handle.width,handle.height,'#16245268')
  function rodPose(){
   const clock=still?0:time
   const b=fighting
   let x=.465+.15*(aim-.46),y=.318+.006*sin(clock*1.7),bend=.015,load=0
   if(phase==='aim'){
    const t=ease(age()/.34)
    x=mix(x,.693+.065*(aim-.5),t);y=mix(y,.21,t)
    bend=-.024
   }else if(['cast','wait','bite','retrieve'].includes(phase)){
    const a=phase==='cast'?ease(age()/.34):1
    x=mix(castFrom.x,.56+.33*(spot-.48),a)
    y=mix(castFrom.y,.358+.16*(1-reach),a)+.007*sin(clock*2.5)
    if(phase==='cast')bend=-.062*sin(a*PI)
    if(phase==='bite')y+=.055*submerge
    if(phase==='retrieve')y-=.09*sin(ease(age()/.52)*PI)
    bend+=submerge*.034
   }else if(phase==='fight'||phase==='land'){
    load=clamp(b.load)
    x=.536+(b.x-.46)*.6+steer*.14
    y=.264+.216*load+.011*sin(clock*17)*b.run
    if(phase==='land')y-=.108*ease(age()/.5)
    bend=.04+.19*load
   }
   return {x,y,bend,load}
  }
  function silken(c,x,y,X,Y,sag,t){
   c.save()
   const k=clamp((t-.49)*2.73),red=t>.77
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo((x+X)/2,(y+Y)/2+sag,X,Y)
   c.lineWidth=(3.7+k)*S;c.strokeStyle='#13132291';c.stroke()
   c.lineWidth=(1.63+k*1.85)*S
   c.strokeStyle=red?'#ff6536':k>.25?'#ffc954':'#fff9d5ec';c.stroke()
   c.restore()
  }
  function rod(pose){
   const {x,y,bend,load}=pose
   const ox=px(tall?.89:.813),oy=py(tall?.834:.799)
   const tx=px(x),ty=py(y)
   const X=(ox+tx)/2+bend*H*.55,Y=(oy+ty)/2-bend*H*.84
   const a=Math.atan2(X-ox,oy-Y)
   const scale=S*(tall?.89:1)
   const path=t=>[(1-t)**2*ox+2*t*(1-t)*X+t*t*tx,(1-t)**2*oy+2*t*(1-t)*Y+t*t*ty]
   g.save();g.lineCap='round';g.lineJoin='round'
   // Build both tapered edges in one path. Short round line segments
   // would otherwise leave a dotted seam along a flexed blank.
   const strip=(u,v,color)=>{
    g.beginPath()
    for(const sign of [u,v]){
     for(let j=0;j<=26;j++){
      const t=sign===u?j/26:1-j/26
      const [x,y]=path(t),[nx,ny]=path(t-.002)
      const a=Math.atan2(y-ny,x-nx)
      const k=(10-7.15*t)*sign*scale
      g.lineTo(x+sin(a)*k,y-cos(a)*k)
     }
    }
    g.closePath();g.fillStyle=color;g.fill()
   }
   strip(-1,1,'#261822');strip(-.82,.73,'#743223')
   strip(-.73,.18,'#bb4527');strip(-.64,-.48,'#ffb549')
   const guides=[]
   for(const t of [.29,.52,.7,.837,.933,1]){
    const [x,y]=path(t),[nx,ny]=path(t-.015),r=(9-5*t)*scale
    const a=Math.atan2(y-ny,x-nx),u=sin(a),v=-cos(a)
    const lx=x+u*r*2,ly=y+v*r*2
    stroke(g,'#1e1824',2.2*r,nx,ny,x,y)
    stroke(g,'#9f5622',1.78*r,nx,ny,x,y)
    stroke(g,'#f9c14c',r*.91,nx-u*r*.32,ny-v*r*.32,x-u*r*.32,y-v*r*.32)
    stroke(g,'#241520',2.4*S,x,y,lx,ly)
    oval(g,lx,ly,r,r,'#302132');oval(g,lx,ly,r*.71,r*.69,'#d6b284')
    oval(g,lx,ly,r*.43,r*.43,'#273447')
    guides.push([lx,ly])
   }
   g.save();g.translate(ox,oy);g.rotate(a);g.scale(scale,scale)
   g.drawImage(oldLight==='Night'?nightGrip:handle,-166,-170,368,620)
   g.translate(-75,-5);g.rotate(spool)
   stroke(g,'#1b1827',13,-15,0,45,0);stroke(g,'#967044',8,-13,0,44,0);stroke(g,'#f4cd76',3,-10,-2,45,-2)
   for(const [n,r,k] of [[0,11,'#211c2c'],[0,7,'#fbaf43'],[0,4,'#41252c'],[45,12,'#1c1726'],[45,8,'#743e28'],[45,4,'#d68242']])oval(g,n,0,r,r,k)
   g.restore()
   let [u,v]=[ox+(-81*cos(a)+50*sin(a))*scale,oy+(-81*sin(a)-50*cos(a))*scale]
   for(const [x,y] of guides){
    stroke(g,'#271f2a8f',2.34*S,u,v,x,y);stroke(g,'#ffefbbe3',1.22*S,u,v,x,y)
    u=x;v=y
   }
   g.restore()
   return [u,v]
  }
  function float(x,y,scale,depth,wet){
   g.save();g.translate(x,y);g.scale(scale,scale)
   if(wet){
    oval(g,0,6,24,6,'#08304060')
    g.beginPath();g.rect(-21,-80,42,90);g.clip()
    g.translate(0,61*depth)
   }
   // Vermilion quill, an ivory belly and two thin bands of brass.
   for(const [v,r,h,color] of [[-23,4,15,'#2b1b25'],[-24,2.4,13,'#f34919'],[14,3,14,'#231523'],[13,1.6,13,'#edd9a3']])paint(g,-r,v-h/2,r*2,h,color)
   oval(g,0,0,13,19,'#2f1820')
   oval(g,0,0,11,17,gradient(g,-11,0,11,0,['#bf1f17','#ff5a1d','#ffaf44','#df2f12']))
   g.save();g.beginPath();g.rect(-14,-4,28,24);g.clip()
   oval(g,0,0,11,17,gradient(g,-11,0,11,0,['#d2b691','#fff2d4','#fff5d9','#c39678']))
   g.restore()
   paint(g,-11,-5,22,2,'#543121');paint(g,-10,-3,20,1,'#fbc25b')
   oval(g,-4,-10,2.5,3,'#fff6ad');g.restore()
  }
  // The cork floats on its side. Its eye is submerged, leaving just
  // the chipped red end and one pale band visible above the waterline.
  // The same piece swings down on its split ring when tension lifts it.
  function brassKey(x,y,scale,angle,wet=0){
   g.save()
   g.translate(round(x),round(y));g.rotate(angle);g.scale(scale,scale)
   g.globalAlpha*=1-wet*(oldLight==='Night'?.44:.12)
   const ring=(x,y,r)=>{
    for(const [i,w,k] of [[1,7,'#421f1b'],[0,5,'#ae6327'],[-1,3,'#e7a737'],[-1.7,1,'#fff3be']]){
     g.beginPath();g.arc(x+i,y+i,r,0,TAU);g.strokeStyle=k;g.lineWidth=w;g.stroke()
    }
   }
   if(wet<.98)ring(0,9,9)
   g.save();g.translate(-4,16);g.rotate(.48+wet*1.77)
   for(const [x,y,w,h,k] of [[0,24,17,30,'#412128'],[0,23,15,28,'#922d1e'],[-1,22,14,26,'#dc481f'],[-2,21,11,25,'#ef6925']])oval(g,x,y,w,h,k)
   oval(g,0,3,3,3,'#48232b')
   stroke(g,'#ffba50',2,-9,7,-12,18,-12,26)
   paint(g,-13,31,26,4,'#ffde98')
   g.font='bold 9px Cedar';g.textAlign='center';g.fillStyle='#ffefc4'
   if(wet<.65)g.fillText('07',0,26)
   g.restore()
   if(wet>=.98){g.restore();return}
   g.save();g.translate(5,14);g.rotate(-.23)
   paint(g,-4,18,9,43,'#421f1b')
   paint(g,4,45,9,14,'#421f1b')
   paint(g,4,49,10,4,'#421f1b')
   paint(g,-2,18,5,41,'#d68828')
   paint(g,-2,18,2,41,'#fff1a7')
   paint(g,1,45,10,4,'#f6b946');paint(g,1,53,10,4,'#f6b946')
   paint(g,5,45,6,2,'#fff8b1');paint(g,5,53,6,2,'#fff8b1')
   paint(g,-6,23,13,4,'#7f4623');paint(g,-6,23,13,2,'#ffd568')
   ring(0,11,10)
   g.restore();g.restore()
  }
  function corkPosition(t,u=0){
   const slide=ease(u/.79),lift=ease((u-.48)/.52)
   const surface=py(mix(brassY,.712,slide))+round(sin(t*2.14)*1.7*S)
   const x=mix(px(brassX),px(.435),u)+(13+sin(t*.83)*2)*S*(1-u)
   const y=mix(surface,py(.52),lift)
   return {x,y,surface,lift}
  }
  function driftingCork(t,at,size){
   const {x,y,lift,surface}=at
   const wave=sin(t*2.14),night=oldLight==='Night'
   const k=1-lift
   if(lift<1){
    const cx=x-27*size
    g.save()
    g.globalAlpha=k
    oval(g,cx,surface+2*S,11*S,2.8*S,'#07304f72')
    paint(g,cx-6*S,surface+2*S,(7+2*wave)*S,2*S,night?'#ae5d4871':'#c4513073')
    paint(g,cx+wave*3*S,surface+4*S,5*S,S,night?'#67779d80':'#f0925582')
    g.restore()
   }
   g.save()
   if(lift<1){
    g.beginPath();g.rect(0,0,W,surface);g.clip()
   }
   const wet=1-ease((lift-.045)/.55)
   brassKey(x,y,size,still?0:.048*wave*wet+.12*sin(t*3.5)*(1-wet),wet)
   g.restore()
   if(lift>=1)return
   // A broken surface reflection follows the water rather than
   // pulsing or drawing a target over the cork.
   const cx=x-27*size
   g.save();g.globalAlpha=k
   paint(g,cx-11*S,surface,(7+wave*2)*S,S,night?'#799eceab':'#ddfbffb8')
   paint(g,cx+3*S,surface-S,(7-wave)*S,S,night?'#547cb190':'#c5ecf8b0')
   if(wave>.44)paint(g,cx+8*S,surface+2*S,6*S,S,night?'#6b84b285':'#a4e6fc87')
   g.restore()
  }
  function phosphor(x,y,w,t,right,strength){
   g.save()
   g.translate(round(x),round(y));g.scale(right?1:-1,.58)
   const R=w*.89,halo=g.createRadialGradient(0,0,0,0,0,R)
   halo.addColorStop(0,'#37fffbae');halo.addColorStop(.45,'#1d9fff57');halo.addColorStop(1,'#1177e000')
   g.globalAlpha=clamp(strength)*(.84+.16*cos(t*2.6))
   oval(g,0,0,R,R,halo)
   for(let i=0;i<18;i++){
    const a=(hash(i+22)+t*.47)%1
    const u=(.35-a*1.32)*w,v=(hash(i)*2-1)*(.1+.24*a)*w+S*sin(a*11)*3
    g.globalAlpha=clamp(strength)*(1-a)
    paint(g,u,v,(3+8*hash(i+30))*S,3*S,i%4?'#72ecff':'#e9ffff')
    if(i%4===0)paint(g,u+S,v-3*S,2*S,9*S,'#a5fcff')
   }
   g.restore()
  }
  // Keep a single fish in view from the first roll to the strike. Positions
  // are normalized so turning a phone mid-cast never strands a fish on shore.
  function surfaceFish(a){
   const t=still?.74:a.age
   return {id:a.blue?'lantern':a.bird?'perch':a.r>.6?'rainbow':'perch',
    x:a.x+18*S/W*sin(t),y:a.y+6*S/H,w:a.bird?26:58,right:cos(t)>0}
  }
  function underwater(p,t,alpha=1){
   const x=px(p.x),y=py(p.y),blue=p.id==='lantern'
   if(blue)phosphor(x,y,p.w*1.24*S,t,p.right,alpha*.91)
   g.save()
   g.globalAlpha=clamp(alpha)
   g.fillStyle=blue?'#70efffa9':'#07274072'
   FishArt.shadow(g,p.id,x,y,p.w*S,t,p.right)
   g.restore()
  }
  function lureFish(){
   const q=selected,from=q.from
   const u=phase==='bite'?1:clamp(age()/q.delay)
   const w=64+min(95,q.cm*.71)
   const start=from||{x:spot+(spot>.5?-1:1)*w*S/W,y:bobY+12*S/H,w}
   // Give a fish directly under the splash room to wheel around, then
   // put its nose at the bait. Face in the actual direction of travel.
   const dir=spot>=start.x?1:-1,side=dir*S/W
   const turn=from&&!still?max(0,w*.69-abs(spot-start.x)*W/S):0
   const path=v=>mix(start.x,spot-side*w*.38,ease(v))-side*turn*sin(PI*v)
   const x=path(u),right=u>.94?dir>0:path(u+.01)>x
   return {x,y:mix(start.y,bobY,ease(u))+sin(PI*u)*S/H*(still?0:10*sin(u*PI*2)),
    w:mix(start.w,w,ease(u)),right,id:q.f.id,
    alpha:from?1:.88*ease((u-.28)/.6)}
  }
  function scatter(p){
   const dx=p.x-spot
   const dir=p.x<.24?1:p.x>.76?-1:abs(dx)>.008?Math.sign(dx):p.right?1:-1
   retreat={...p,at:time,dir}
   put(p.x,p.y,45,1,.74)
  }
  function dart(){
   if(!retreat)return
   const a=retreat,u=(time-a.at)/1.36
   if(u>=1){retreat=null;return}
   const path=v=>{
    const f=1-(1-clamp(v))**2
    const run=still?.32:1
    return {x:a.x+a.dir*f*run*min(.31,284*S/W),
     y:a.y+run*(sin(f*PI*1.36)*.026+.064*f*f)}
   }
   const k=1-ease((u-.43)/.57),blue=a.id==='lantern'
   // Brief tail beats, then a widening broken V and a trace of light
   // that lingers along the curve after the fish dives.
   if(!still)for(let i=1;i<=16;i++){
    const v=u-i*.016
    if(v<0)break
    const q=path(v)
    g.save();g.globalAlpha=k*(1-i/17)
    for(const side of [-1,1]){
     const x=q.x*W-a.dir*S*18,y=q.y*H+side*(3+i*.66)*S
     paint(g,x,y,6*S,S,blue?'#9bf8ff':'#aadceb')
     if(blue&&i%2)paint(g,x-5*S,y+side*3*S,2*S,2*S,'#70eafe')
    }
    g.restore()
   }
   const p=path(u)
   underwater({...p,id:a.id,w:a.w*(1-.57*u),right:a.dir>0},still?0:u*6,k*(a.alpha??1))
  }
  function action(){
   const idle=phase==='ready'||phase==='aim',cast=phase==='cast'
   const fight=phase==='fight'||phase==='land',b=fighting
   const t=still?0:time
   const p=rodPose()
   if(keyInWater()&&phase!=='snag')driftingCork(t,corkPosition(t),.49*S)
   const hit=cast&&selected?.rise
   const a=hit?{...hit,age:hit.age+age(),left:1-ease(age()/(.54+.35*reach))}:
    idle||cast||(!selected&&phase==='wait')?feeding():null
   if(a){
    const x=px(a.x),y=py(a.y),u=still?.74:a.age
    if(a.bird){
     g.fillStyle='#07274064'
     for(let i=0;i<5;i++){
      const f=u*1.68+i*1.74
      FishArt.shadow(g,'perch',x+25*S*sin(f),y+S*(6+9*cos(f)),26*S,u,cos(f)>0)
     }
    }else underwater(surfaceFish(a),u)
    puddle(g,a,x,y,S,oldLight==='Night',still)
    lastRise=hit?null:a
   }else if(lastRise){
    // A feeding window ended while watching or casting wide.
    if(!selected?.rise||lastRise.turn!==selected.rise.turn)scatter(surfaceFish(lastRise))
    lastRise=null
   }
   dart()
   if(phase==='wait'||phase==='bite'){
    if(selected){
     const q=lureFish()
     underwater(q,t,q.alpha)
    }
    const f2=time*1.2%1
    if(selected)rings(spot,bobY,35,f2,.91-f2*.77)
   }
   if(fight){
    const n=selected.f.id,jump=sin(PI*b.jump/.78)
    const size=S*(82+min(182,selected.cm*1.37))*(1-.58*clamp(b.meters/19))
    const x=px(b.x),y=py(b.y),flip=b.vx>0
    g.fillStyle='rgba(1,17,37,'+(.38+.3*clamp(1-b.meters/6))+')'
    if(n==='lantern')phosphor(x,y,size*.86,t,flip,.65+.38*b.run)
    FishArt.shadow(g,n,x,y+8*S,size,t*1.57,flip)
    if(!b.dive&&(jump>.02||phase==='land'||b.meters<3||b.run>.47)){
     g.save();g.translate(x,y-(still?0:109*jump*S))
     g.rotate((flip?1:-1)*(jump*.43+sin(t*8)*.068))
     g.globalAlpha=jump>.05||phase==='land'?1:clamp(.13+b.run*.31+(3-b.meters)*.12,.2,.75)
     FishArt.draw(g,n,0,0,size,t*2,flip)
     g.restore()
    }
    if(still||b.run>.1)rings(b.x,b.y,46,.87,.7)
   }
   detail()
   if(panel==='catch'||phase==='release'){
    if(phase==='release'){
     const giant=selected.f.id==='sturgeon',u=ease(age()/.57),a=releaseFrom
     const v=ease((age()-.59)/(giant&&!still?1.84:.78))
     const glide=giant?min(W*.54,S*349):S*131
     g.save()
     g.globalAlpha=1-v
     g.translate(px(mix(a.x,.47,u))-(giant?.31:.17)*W*v,py(mix(a.y,.64,u))-(giant?.028:.068)*H*sin(PI*u)-(giant?.09*H*v:0))
     g.rotate((giant?-.09:-.47)*sin(PI*u)+(giant?.18*v:0))
     FishArt.draw(g,selected.f.id,0,0,mix(a.w*W,glide,u)*(1-(giant?.52*v:0)),time*2)
     g.restore()
    }
    return
   }
   const [x,y]=rod(p)
   const bob=sin(t*3.1)*2.1*S
   if(phase==='snag'||phase==='key'){
    const found=phase==='key'
    const u=ease(winding),k=found?ease((time-foundAt)*2.4):0
    const at=corkPosition(t,u),{x:X,y:Y}=at
    const size=S*(.49+.23*u+1.27*k)
    silken(g,x,y,X,Y,(1-u)*32*S,.14)
    if(!found||k<.9)float(mix(X,x,.53),mix(Y,y,.53)+8*(1-u)*S,.63*S*(1-k),0,false)
    if(u>0&&u<.61)rings((X-27*size)/W,at.surface/H,31,.48+u,.64-u)
    driftingCork(t,at,size)
   }else if(idle||phase==='miss'||phase==='retrieve'&&age()>.45){
    const X=x+sin(t*1.7)*14*S,Y=y+S*112+bob
    silken(g,x,y,X,Y-29*S,0,0)
    silken(g,X,Y+18*S,X-5*S,Y+71*S,1,0)
    g.save();g.translate(X-5*S,Y+82*S);g.rotate(-1.08);g.scale(S*.69,S*.69)
    g.drawImage(kit.querySelector('canvas'),-36,-21)
    g.restore()
    float(X,Y,S*1.13,0,false)
   }else if(fight){
    const X=px(b.x),Y=py(b.y)-(still?0:sin(PI*b.jump/.78)*109*S)
    silken(g,x,y,X,Y,max(0,.38-b.load)*222*S,b.load)
    // The float slides up the taut line on a jump.
    const d=clamp(56*S/max(1,hypot(x-X,y-Y)),.14,.48)
    float(mix(X,x,d),mix(Y,y,d)+max(0,.38-b.load)*444*S*d*(1-d),.59*S,0,false)
   }else{
    const u=cast?ease(age()/(.54+.35*reach)):phase==='retrieve'?1-ease(age()/.45):1
    const X=mix(x+12*S,px(spot),u),Y=mix(y+88*S,py(bobY)+bob,u)-sin(u*PI)*H*.28
    const sc=S*mix(1.23,1.11-.35*reach,u)
    silken(g,x,y,X,Y-sc*(26-25*submerge),28*S*(1-submerge),0)
    float(X,Y,sc,submerge,u>=1)
   }
   // Leave the small casting mark readable past the rod and reel.
   if(idle&&(phase==='aim'||keys)){
    const ry=posY(reach)
    rings(aim,ry,32,1,.88,true)
    oval(g,px(aim),py(ry),4*S,2.6*S,'#fffacd')
   }
  }

  const closeButton='<button class="fs-done" data-action="dismiss">Done</button>'
  function openPanel(name){
   panel=name;held=false;pointer=null;pressKey='';pressed.clear()
   sheet.className='fs-sheet fs-'+name
   if(name==='tackle'){
    sheet.innerHTML=`<div class="fs-case">
      <div class="fs-lid">
        <span>LAKE</span><i class="fs-crest"></i><span>SUPPLY</span>
        <h2>Tackle box</h2>
      </div>
      <div class="fs-rack">
       <div class="fs-bays">${bait.map((a,i)=>`<button data-bait="${i}"><canvas width="72" height="42"></canvas>${a}</button>`).join('')}</div>
       <div class="fs-depth">${depth.map((a,i)=>`<button data-depth="${i}">${a}</button>`).join('')}</div>
       <div class="fs-choices"><span></span>${closeButton}</div>
      </div></div>`
    el('.fs-crest').append(specimen('rainbow',160,60,.94))
    stage.querySelectorAll('[data-bait]').forEach((b,i)=>tackle(b.querySelector('canvas').getContext('2d'),i))
    updateTackle()
   }else if(name==='journal'){
    sheet.innerHTML=`<div class="fs-binding">
      <div class="fs-heading"><h2>Field guide</h2><button data-action="pocket" aria-keyshortcuts="J" title="Open journal (J)">Journal</button>${closeButton}</div>
      <div class="fs-catalogue">
       <div class="fs-index"></div>
       <div class="fs-entry" aria-live="polite"></div>
      </div>
     </div>`
    const index=el('.fs-index')
    fish.forEach((f,i)=>{
     const b=document.createElement('button')
     const name=commonName(f)
     b.dataset.fish=i;b.title=name
     if(f.id==='lantern')b.className='fs-afterdark'
     b.classList.toggle('fs-found',!!book.best[f.id])
     b.setAttribute('aria-label',name+(book.best[f.id]?', caught':', not caught yet'))
     b.append(specimen(f.id,136,65,.84,!book.best[f.id]))
     index.append(b)
    })
    showPage(fish.findIndex(f=>f.id===book.last))
   }else if(name==='catch'){
    const {f,cm,first,pb}=selected
    const best=book.best[f.id],giant=f.id==='sturgeon'
    const notice=selected.recipe?(giant?'Maple miso for your next catch':'Maple miso recipe · shore grill'):first?'First catch':pb?'New personal best':'Best  '+sizeText(best.cm)
    sheet.innerHTML=`<div class="fs-landed" role="status">
      <p>${notice}</p>
      <h2>${f.name}</h2>
      <div class="fs-prize${f.id==='lantern'?' fs-glimmer':''}"></div>
      <strong>${sizeText(cm)} · ${massText(cm,f)}</strong>
      <div class="fs-actions">
       <button class="fs-done" data-action="release" aria-keyshortcuts="R" title="Release (R)">Release</button>
       ${giant||book.keeper?'':'<button class="fs-done fs-keep" data-action="keep" aria-keyshortcuts="K" title="Keep for grill (K)">Keep for grill</button>'}
      </div>
      ${giant?'<span>Sturgeon are catch and release.</span>':book.keeper?'<span>A fish is already waiting at the grill.</span>':''}
     </div>`
    el('.fs-prize').append(specimen(f.id,760,330,.875))
   }
   controls()
  }
  function specimen(id,w,h,ratio,unknown=false){
   const a=document.createElement('canvas');a.width=w;a.height=h
   const c=a.getContext('2d'),wide=min(w*ratio,h*.91/FishArt.ratio(id))
   FishArt.draw(c,id,w/2,h/2,wide)
   if(unknown){
    c.globalCompositeOperation='source-in'
    paint(c,0,0,w,h,'#88654e88')
   }
   return a
  }
  function updateTackle(){
   for(const k of ['bait','depth'])for(const b of stage.querySelectorAll('[data-'+k+']')){
    b.setAttribute('aria-pressed',String(Number(b.dataset[k])===book[k]))
   }
   el('.fs-choices span').textContent=feeding()?.blue?'Try a spinner just below the surface for that blue glimmer.':advice[book.bait]
   updateKit()
  }
  function commonName(f){return f.id==='lantern'&&!book.best[f.id]?'A blue glimmer':f.name}
  function showPage(n){
   page=max(n,0)
   const f=fish[page],r=book.best[f.id],entry=el('.fs-entry')
   // Saves from before the grill counted every landed fish as a release.
   const kept=r?.kept||0,grilled=r?.grilled||0
   const counts=r&&[r.n-kept+' released',grilled&&grilled+' grilled',kept>grilled&&(kept-grilled)+' kept'].filter(Boolean).join(' · ')
   stage.querySelectorAll('[data-fish]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)))
   entry.innerHTML=`
    <div class="fs-species"><h3>${commonName(f)}</h3><span>${f.cm[0]}–${f.cm[1]} cm</span></div>
    <p>${deep&&offshoreNotes[f.id]||f.note}</p>
    <button class="fs-rig" data-action="rig" title="Use this bait and depth (T)" aria-keyshortcuts="T">
     <canvas width="72" height="42"></canvas>Rig ${bait[f.b].toLowerCase()} · ${depth[f.d]}
    </button>
    <div class="fs-details">${r?
     '<b>Best '+sizeText(r.cm)+' · '+massText(r.cm,f)+'</b><span>'+r.when+' · '+bait[r.bait]+' · '+depth[r.depth].toLowerCase()+'</span><span>'+counts+'</span>':
     '<span>No catches yet</span>'}</div>`
   entry.prepend(specimen(f.id,400,140,.86,f.id==='lantern'&&!r))
   tackle(entry.querySelector('.fs-rig canvas').getContext('2d'),f.b)
  }
  function rig(){
   const f=fish[page]
   book.bait=f.b;book.depth=f.d
   fx('click');updateKit();dismiss()
   announce(bait[f.b]+' · '+depth[f.d],1.5)
  }
  function dismiss(){
   if(!panel)return
   panel=null;sheet.replaceChildren();controls();api.save()
   view.focus({preventScroll:true})
  }
  function pick(k,n){
   book[k]=n;fx('click',.44)
   if(panel==='tackle')updateTackle()
   else{updateKit();announce(bait[book.bait]+' · '+depth[book.depth],1.23)}
   api.save()
  }
  sheet.onclick=e=>{
   const b=e.target.closest('button')
   if(!b){
    if(e.target===sheet&&panel!=='catch')dismiss()
    return
   }
   const d=b.dataset
   if(d.action==='dismiss')dismiss()
   else if(d.action==='release')release()
   else if(d.action==='keep')keep()
   else if(d.action==='pocket')api.journal?.('fish',fish[page]?.id)
   else if(d.action==='rig')rig()
   else if(d.bait!=null)pick('bait',Number(d.bait))
   else if(d.depth!=null)pick('depth',Number(d.depth))
   else if(d.fish!=null){showPage(Number(d.fish));fx('cloth',.33)}
  }
  api.bindTap(kit,()=>{fx('click');openPanel('tackle')})
  api.bindTap(log,()=>{fx('cloth');openPanel('journal')})
  api.bindTap(retrieve,()=>retrieveLine())

  const pressed=new Set()
  function down(){
   if(phase==='ready'){
    held=true;reach=.072;set('aim')
   }else if(phase==='key')set('ready')
   else if(phase==='snag')held=true
   else if(phase==='wait')retrieveLine(selected?'Too soon. Wait until the float goes under.':'')
   else if(phase==='bite'){
    held=true;hook()
   }else if(phase==='fight'){
    held=true;lastClick=0
   }else if(phase==='miss'&&age()>.37)set('ready')
  }
  function up(){
   held=false;steering=0;wind=0
   if(phase==='aim')cast()
  }
  view.onpointerdown=e=>{
   if(panel||pointer||pressKey||e.button!==0||!e.isPrimary)return
   keys=false;view.focus({preventScroll:true})
   const q=target(e)
   pointer={id:e.pointerId,...q,z:q.y}
   view.setPointerCapture(e.pointerId)
   if(phase==='ready')aim=clamp(q.x,.1,.9)
   down()
  }
  view.onpointermove=e=>{
   if(!pointer||e.pointerId!==pointer.id)return
   const q=target(e)
   if(phase==='aim')aim=clamp(q.x,.1,.9)
   if(phase==='fight'){
    steering=clamp((q.x-pointer.x)*4.3,-1,1)
    wind=clamp(wind+max(0,q.y-pointer.z)*4)
    pointer.z=q.y
   }
  }
  view.onpointerup=e=>{
   if(e.pointerId!==pointer?.id)return
   // A wrist pitch directly at the floating tip works on touch screens.
   // Give a finger room on a small display, without magnetizing a broad
   // rectangle of water on larger ones. A held cast uses its actual reach.
   if(phase==='aim'&&age()<.2&&keyInWater()){
    const r=view.getBoundingClientRect(),range=max(22,min(r.width,r.height)*.034)
    const near=q=>hypot((q.x-brassX)*r.width,(q.y-brassY)*r.height)
    if(near(pointer)<range&&near(target(e))<range){aim=brassX;reach=brassReach}
   }
   pointer=null;up()
  }
  function cancel(){
   held=false;pointer=null;pressKey='';steering=wind=0;pressed.clear()
   if(phase==='aim')set('ready')
   last=0
  }
  view.onpointercancel=cancel
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='j'&&(panel==='journal'||(!panel&&phase==='ready'))){if(!e.repeat)api.journal?.('fish',panel?fish[page].id:book.last);return true}
   if(k==='tab')return false
   if((k==='enter'||k===' ')&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
   keys=true
   if(panel){
    if(e.repeat)return true
    if(panel==='catch'&&[' ','enter','escape','r'].includes(k))release()
    else if(panel==='catch'&&k==='k')keep()
    else if(panel==='tackle'){
     if(['enter','escape','t',' '].includes(k))dismiss()
     else if(['1','2','3'].includes(k))pick('bait',+k-1)
     else if(k==='arrowup'||k==='arrowdown')pick('depth',(book.depth+(k==='arrowup'?2:1))%3)
     else if(k==='arrowleft'||k==='arrowright')pick('bait',(book.bait+(k==='arrowleft'?2:1))%3)
    }else if(panel==='journal'){
     if(['enter','escape','l','g',' '].includes(k))dismiss()
     else if(k==='t')rig()
     else if(k.startsWith('arrow')){
      // The final plate spans the width of the three regular columns.
      const last=fish.length-1,slot=page===last?7:page
      if(k==='arrowup')showPage(page===last?slot:slot<3?last:slot-3)
      else if(k==='arrowdown')showPage(page===last?1:min(last,slot+3))
      else showPage((page+fish.length+(k==='arrowleft'?-1:1))%fish.length)
     }
    }
    return true
   }
   if(k==='escape')return false
   if(pointer)return true
   if((k===' '||k==='enter')&&!e.repeat&&!pressKey){pressKey=k;down()}
   else if(k.startsWith('arrow')){
    pressed.add(k)
    if(phase==='fight'){
     steering=Number(pressed.has('arrowright'))-Number(pressed.has('arrowleft'))
     if(k==='arrowdown')wind=1
    }
    if(phase==='ready')aim=clamp(aim+(k==='arrowright'?.028:k==='arrowleft'?-.028:0),.1,.9)
   }else if(k==='r')retrieveLine()
   else if(phase==='ready'&&!e.repeat){
    if(k==='l'||k==='g')openPanel('journal')
    if(k==='t')openPanel('tackle')
    if(['1','2','3'].includes(k))pick('bait',+k-1)
   }
   return true
  }
  function keyup(e){
   const k=e.key.toLowerCase()
   if(k===pressKey){pressKey='';up()}
   pressed.delete(k)
   if(!pointer)steering=Number(pressed.has('arrowright'))-Number(pressed.has('arrowleft'))
  }
  function resize(){
   if(!stage.isConnected)return
   const r=stage.getBoundingClientRect()
   tall=r.width<r.height
   const ratio=clamp(r.width/max(r.height,1),.415,2.46)
   W=view.width=tall?640:round(720*ratio)
   H=view.height=tall?round(640/ratio):720
   S=min(W,H)/720;g.imageSmoothingEnabled=false
  }
  function frame(ms){
   if(ended)return
   raf=requestAnimationFrame(frame)
   if(document.hidden||!stage.isConnected){last=0;return}
   if(ms-last<1000/60-1)return
   const dt=last?min(.085,(ms-last)/1000)*(still?.78:1):0
   last=ms
   if(panel&&panel!=='catch'){lake();action();return}
   time+=dt
   if(!panel)advance(dt)
   lake();action();cue()
  }
  window.addEventListener('keyup',keyup)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',cancel)
  const observer=new ResizeObserver(resize);observer.observe(stage)
  resize();updateKit();controls();lake();action()
  raf=requestAnimationFrame(frame)
  return {key,destroy(){
   ended=true;observer.disconnect();cancelAnimationFrame(raf)
   window.removeEventListener('keyup',keyup)
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',cancel)
   api.save()
  }}
 }
})()
