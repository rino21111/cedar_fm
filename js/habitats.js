/* A line of sight, not a separate collection for every set of glasses.
   Positions are evaluated against the house clock. Closing the lens, walking
   to a different window or changing magnification never resets a bird. */
window.CedarHabitat=(()=>{
 'use strict'
 const {sin,cos,PI,round,floor,max,min,abs}=Math, tau=PI*2
 const clamp=n=>max(0,min(1,n)),ease=n=>n*n*(3-2*n)
 const sites={
  ...BirdVisits.locations,
  saddle:{image:'saddle',width:3240,height:1080},
  home:{image:'deck',near:'deck-night'},trail:{image:'canopy',extra:'cove'},
  lake:{image:'fishwater'},island:{image:'island',near:'offshore',width:1532,height:640},falls:{image:'fernpool',near:'roadcanopy',width:1134,height:670}
 }
 // The action bar and the shortcut use the same line of sight.
 const shared={bed:'home',kitchen:'home',music:'home',deck:'home',spring:'falls',
  sauna:'falls',boathouse:'offshore',refuge:'crag'}
 function site(s){
  const {room,p,discover}=s
  // Use one line-of-sight test for the shortcut and the pocket bar.
  if(room==='bed'){
   const nook=p.seat==='window'||!p.seat&&p.x<=226&&p.y>=362
   const pane=!p.seat&&p.x>=330&&p.x<=710&&p.y<=333&&!Linen.covers(p.x,110)
   if(!nook&&!pane)return null
  }
  if(room==='deck'&&!(p.seat==='deck'||p.seat==='deckLeft'||!p.seat&&p.y<=380&&(p.x<756||p.x>906)))return null
  if(room==='halt'&&discover.nightLine)return 'haltline'
  if(room==='kitchen'&&(p.x<298||p.x>713||p.y>358))return null
  if(room==='music'&&(p.x<270||p.x>659||p.y>363))return null
  if(room==='sauna'&&(p.x<440||p.x>1240||p.y>449))return null
  if(room==='refuge'&&(p.x<250||p.x>777||p.y>448))return null
  if(room==='boathouse'&&(p.x<155||p.x>835))return null
  return shared[room]||(sites[room]?room:null)
 }
 const {birds,paintBird}=CedarBirds
 CedarBirds.homeOrHabitat=site
 const ground={
  // Coordinates are measured to the top edge of the bark or stone.
  trail:{
   0:[[695,218],[1194,371],[612,224],[1107,168]],
   1:[[545,657],[652,798],[466,787],[723,799]],
   2:[[579,467],[1086,627],[803,212],[457,459]],
   3:[[1205,602],[753,462],[990,384],[472,211]],
   4:[[827,608],[970,624],[881,618],[930,626]],
   5:[[753,462],[1157,608],[472,211],[1046,387]]
  },
  falls:{3:[[412,78],[476,104],[559,83]],5:[[491,104],[540,97]]},
  home:{0:[[-301,153],[-176,151],[-262,154]],1:[[231,167],[183,156],[251,164]],5:[[-253,154],[-172,151]]}
 }
 function frames(site,s,sky,still=false){
  const t=s.elapsed||0,home=site==='home'
  const feed=home&&window.Perch?.visitor?.(s)
  const event=BirdVisits.now(site,s)
  if(!event&&!feed)return []
  const choice=event?.visit,i=feed?feed.i:choice.i
  const ai=still?0:t,weather=sky.air||ValleyDay.at(s)
  const out=[]
  function put(i,x,y,size=1,face=1,pose='rest',extra={}){
   const air=pose==='flight',r=size*birds[i].scale
   const f={i,x:round(x),y:round(y),size,face,pose,air,flap:air?floor(ai*24)%6:0,
    d:home?1.31:1,key:i,blink:!air&&!still&&(t+i*.73)%4.34<.115,...extra}
   if(!f.air&&pose==='rest'&&!f.feed&&i<4){
    if(weather.cold>.44&&i===1){
     f.puff=round(weather.cold*(.159+.021*sin(ai*3.1))*100)/100
     f.behavior='Fluffed against the cold'
    }
    if(weather.storm>.57){
     f.face=-1;f.puff=.1;f.behavior='Facing into the wind'
     f.tilt=-.08+.03*sin(ai*2.9)
    }
   }
   f.aimY=round(y-(i===8||i===18||i===19?15:i===7?f.air?27:37:25)*r)
   f.aimX=round(x+(i===8?4:i===6?-6:0)*r*face)
   out.push(f);return f
  }
  function perch(i,size=1){
   const path=ground[site][i]
   const period= i===5?23.6:10+(i*2.7%5.9)
   const u=t+i*3.28,j=floor(u/period)%path.length
   const [x,y]=path[j],[nx,ny]=path[(j+1)%path.length]
   const a=u%period,h=clamp((period-a)/(home?.94:1.42))
   if(h<1&&!still){
    const q=ease(h),face=nx>x?1:-1
    const top=min((home?28:72),min(y,ny)*.53)
    put(i,nx+(x-nx)*q,ny+(y-ny)*q-sin(q*PI)*top,size,face,'flight')
   }else{
    const hop=i!==5&&!still&&weather.storm<.57?sin(PI*clamp((a-2.4)/.33)):0
    const wet=i===2&&weather.dew>.4&&a>6.3&&a<8.7
    const pose=a>4&&a<5.28||wet?'dip':'rest'
    const dir=(a<6.48?1:-1)*(x>(home?0:852)?-1:1)
    const f=put(i,x,y-hop*9*size,size,dir,pose,{air:hop>.01})
    if(wet)f.behavior='Hunting after rain'
   }
  }
  function creep(x,y,h,face){
   const a=t%14,k=a<8?a/8:1-(a-8)/6
   const u=(still?.51:k)*9,j=floor(u),p=(j+(still?0:ease(clamp((u-j)*4))))/9
   const peek=(u-j)>.7
   put(10,x,y+h*p,.97,a<8?face:-face,peek?'dip':'rest',{tilt:a<8?PI*.5:-PI*.5,behavior:a<8?'Climbing headfirst':'Climbing back up'})
  }
  function swallow(slot){
   const {x,y}=CedarOverlook.perch(slot)
   const a=t-(s.look?.swallows?.[slot]??-90)
   const turn=(t+slot*19.5)%39
   const midges=weather.heat>.61&&turn>=13&&turn<19
   const u=(!still&&(a>=0&&a<6?a:turn>33?turn-33:midges?turn-13:-1))
   const d=slot?-1:1
   if(u!==false&&u>=0){
    const p=u/6,q=sin(p*tau)
    put(6,x+q*92*d,y-sin(p*PI)*(53+q*24)*(midges?.52:1),.32,cos(p*tau)>0?d:-d,'flight',{key:6+slot*100,d:1,behavior:midges?'Skimming for midges':'Hawking insects'})
   }else put(6,x,y,.32,d,a<0?'dip':'rest',{key:6+slot*100,d:1,wire:true,behavior:'On the wire'})
  }
  function hum(){
   const path=[[251,217],[290,211],[325,210],[290,213]]
   const j=still?1:floor(t/5)%4,a=t%5,f=still?0:ease(clamp((a-3.84)/1.16))
   const [x,y]=path[j],[u,v]=path[(j+1)%4]
   const sip=a>1.16&&a<3.55
   put(12,x+(u-x)*f+(sip?4:-4),y+(v-y)*f+sin(ai*7)*1.27-(still?0:19*sin(PI*f)),.55,1,sip?'dip':'rest',
    {air:true,flap:floor(ai*29)%6,behavior:sip?'Sipping nectar':'Hovering'})
  }
  function loon(){
   // A trail of bubbles connects the entry and the exit. The glass lets
   // go of a submerged bird. Watch the wake for its new position.
   const lake=site==='lake',a=t%16.4,k=floor(t/16.4)%2,face=k?-1:1
   const p=ease(clamp((a<10?a*.042:.42+(a-10)*.58/6.4)))
   const x=(lake?562:264)+(still?.5:k?1-p:p)*(lake?555:718)
   const y=(lake?383:364)+(still?0:26*sin(PI*p)+2*sin(2.6*ai))
   const down=a>11.53&&a<14.16,dive=a>10.51&&a<=11.53,fish=a>=14.16&&a<16.12
   const f=put(8,x,y,1.13,face,fish?'catch':dive?'strike':a>8.8&&a<10.51?'dip':'rest',
    {water:true,hidden:down,hunt:dive||fish,behavior:fish?'Surfacing with a fish':dive?'Diving':a>8.8?'Looking underwater':'Cruising'})
   f.burst=dive||fish;f.swim=true
  }
  function egret(p){
   const lake=site==='lake',a=t%13.23
   const wave=sin(ai*.162),face=cos(ai*.162)>0?1:-1
   const x=(p?.x??(lake?471:432))+wave*(p?.rx??(lake?144:125))
   const y=(p?.y??(lake?673:526))+sin(ai*.31)*(p?.ry??19)
   const pose=a>=7.2&&a<8.05?'strike':a>=8.05&&a<10.7?'catch':a>5.6&&a<7.2?'dip':'rest'
   const hunt=(pose==='catch'||pose==='strike')&&(site==='lake'||site==='island')
   put(7,x,y,p?.size||1.13,face,pose,{water:true,burst:pose==='strike',hunt,
    behavior:pose==='catch'?'A silver minnow':pose==='strike'?'Striking':pose==='dip'?'Stalking':'Wading'})
  }
  function plunge(i,x,y,u,v,size,period){
   const a=event.age%period,q=a-period+6.75
   const osprey=i===11,dipper=i===9,face=x>u?-1:1
   if(q<0||still&&q<3){
    const dip=q> -1.8||dipper&&a%2.33<.67
    const bob=dipper&&!still?sin(PI*clamp((a%2.33)/.67))*4:0
    put(i,x,y+bob,size,face,dip?'dip':'rest',{behavior:dip?dipper?'Bobbing':'Lining up a dive':osprey?'Keeping watch':'Perched'})
    return
   }
   const enter=1.8,leave=dipper?3.17:2.38,back=4.91
   if(q>back||still){
    put(i,x,y,size,face,'catch',{hunt:!dipper&&(site==='lake'||site==='island'),behavior:dipper?'A caddisfly larva':'Landed a fish'})
    return
   }
   if(q>=enter&&q<leave){
    put(i,u,v,size,face,'dip',{water:true,hidden:dipper,burst:true,hunt:!dipper&&(site==='lake'||site==='island'),behavior:'At the surface'})
    return
   }
   const dive=q<enter,h=dive?q/enter:(back-q)/(back-leave)
   const p=ease(h),cy=y+(v-y)*p-(still?0:sin(p*PI)*(dive?(dipper?29:85):45))
   const tilt=dive?(dipper?.4:1.16):-.38
   put(i,x+(u-x)*p,cy,size,dive?face:-face,'flight',{air:true,flap:floor(ai*(osprey?9:22))%6,
    tilt:tilt*sin(PI*h*.85),hunt:!dipper&&(site==='lake'||site==='island')&&h>.62,
    behavior:dive?osprey?'Stooping':dipper?'Going underwater':'Plunge diving':'Rising from the water'})
  }
  function swim(p){
   // Bob in one pocket of open water, disappear beneath it, then
   // surface farther along with a short, spreading wake.
   const a=event.age,sub=a>7.9&&a<10.05||!still&&(a<.42||event.left<.63)
   const u=still?.5:ease(clamp((a-1)/15)),k=p.face||1
   const x=p.x+k*(u*2-1)*p.rx
   const y=p.y+(still?0:p.ry*sin(u*PI*2)+1.3*sin(ai*3.6))
   const strike=a>7.36&&a<=7.9||!still&&event.left<1.18,up=a>=10.05&&a<11.54||!still&&a<1.25
   const pose=up?'catch':strike?'strike':a>6.16&&a<7.36?'dip':'rest'
   put(i,x,y,p.size,k,pose,{water:true,swim:true,hidden:sub,burst:strike||up,
    behavior:up?'Breaking the surface':strike?'Diving':pose==='dip'?'Looking underwater':'Paddling'})
  }
  function soar(p){
   // A wide shallow turn; occasional strokes between long glides.
   const angle=(still?.38:event.age/event.duration)*PI
   const wave=sin(angle),face=event.number%2?-1:1
   const size=p.size*(.84+.19*wave)
   const x=p.x-face*cos(angle)*p.rx,y=p.y+sin(2*angle)*p.ry
   const wing=ai%7.83,glide=i===13?0:2
   const flap=!still&&wing<1.12?(floor(wing*10.72)+glide)%6:glide
   const tilt=face*(.085-.34*cos(angle))
   put(i,x,y+25*birds[i].scale*size,size,face,'flight',{tilt,flap,soaring:true,
    behavior:abs(tilt)>.28?'Banking':flap!==glide?'Beating its wings':'Gliding'})
  }
  function localBird(p){
   const {x,y,size,face,kind}=p
   if(kind==='soar')return soar(p)
   if(kind==='swim')return swim(p)
   if(kind==='wade')return egret(p)
   if(kind==='dive')return plunge(i,x,y,p.u,p.v,size,13)
   const a=event.age
   if(kind==='hover'){
    const sip=a%5.7>2.6
    const u=still?0:ease(clamp((a%5.7-1.2)/1.4))*ease(clamp((5.7-a%5.7)/.8))
    put(i,x+face*(u-1)*(p.rx||18),y+sin(ai*5.3)*2+(u-1)*(p.ry||9),size,face,sip?'dip':'rest',
     {air:true,flap:floor(ai*29)%6,behavior:sip?'Sipping nectar':'Hovering'})
   }else if(kind==='trunk'){
    const drum=!still&&a%5.6>3.9&&(a*7%1)<.49
    put(i,x,y,size,face,drum?'dip':'rest',{behavior:drum?'Drumming':'Testing the bark'})
   }else{
    const dip=a%6.17>4.84||a%6.17<.28
    put(i,x,y,size,face,dip?'dip':'rest',
     {behavior:dip?([14,16,21].includes(i)?'Foraging':'Looking down'):i===14?'Among the rocks':'Perched'})
   }
  }
  if(feed){
   const {flight,pose,flap,face}=feed
   put(i,308-84*flight,152-38*flight,.57,face,pose,{air:flight>0,flap,feed:true,
    behavior:pose==='catch'?'With a sunflower seed':pose==='dip'?'Picking a seed':'At the feeder'})
  }else if(home){
   if(i===6)swallow(event.number%2)
   else if(i===2){
    const {x,y}=CedarOverlook.perch(2)
    put(2,x,y,.42,-1,t%6<1.25?'dip':'rest',{d:1})
   }
   else if(i===12)hum()
   else perch(i,i===0?.55:i===5?.56:.6)
  }else if(site==='saddle'){
   if(i===13){
    const {x,y,distance,face,tilt,flap,behavior}=Alpine.flight(s)
    const size=.34+.81*distance
    put(13,2*x,2*y+25*size*birds[13].scale,size,face,'flight',{tilt,flap,behavior})
   }else if(i===14)localBird({x:1641,y:708,size:1.35,face:-1})
   else put(5,1418,699,1.25,-1,'rest',{behavior:'Watching the pass'})
  }else if(site==='trail'){
   if(i===10)creep(381,280,255,1)
   else perch(i)
  }else if(site==='lake'||site==='island'){
   if(i===8)loon()
   else if(i===7)egret()
   else if(i===4)plunge(4,1497,472,1184,575,1.15,14.1)
   else if(i===11)plunge(11,1103,152,794,464,1.18,14.8)
   else put(5,1121,148,1.14,-1)
  }else if(site==='falls'){
   if(i===9)plunge(9,379,367,489,468,1.25,13.4)
   else if(i===10)creep(179,244,172,1)
   else perch(i)
  }else localBird(choice)
  const f=out[0]
  if(f&&!feed){
   if(choice.kind==='perch'||choice.kind==='trunk'||!choice.kind&&[0,1,2,3,5].includes(i))
    BirdVisits.crossing(f,event,still)
   f.serial=event.serial
   f.left=event.left
   f.age=event.age
  }
  return out
 }
 function ripples(g,f,t){
  const {x,y,hidden,burst,swim}=f
  const second=t||0
  const r=swim?38:13*min(1,f.size)
  if(hidden){
   for(let k=0;k<10;k++){
    const phase=(k*.178+second*.83)%1
    const a=round(x-phase*33*f.face),b=round(y+sin(k*5+phase*2)*4)
    g.fillStyle='#bbffffa9';g.fillRect(a,b,k%4?2:5,1)
   }
   return
  }
  for(let j=0;j<3;j++){
   const age=(j/3+second*.61)%1
   const L=r+age*(burst?39:21)
   g.globalAlpha=(1-age)*.78
   for(let k=0;k<38;k++){
    const a=k*.174
    const u=round(x+cos(a)*L),v=round(y+sin(a)*L*.201)
    g.fillStyle=k%4?'#b7f6fb':'#314865'
    if(sin(a)>.12||abs(u-x)>r*.92)g.fillRect(u,v,round(1+abs(sin(a))*5),1)
   }
  }
  g.globalAlpha=1
  if(burst)for(let k=0;k<14;k++){
   const u=(k*.714+second*2.2)%1
   const a=x+sin(19*k)*(9+u*16),b=y-3-u*(1-u)*(28+k*3)
   g.fillStyle='#d1feff99';g.fillRect(round(a),round(b),2,3)
  }
 }
 // Paint the reflection before the bird, clipping it to a few broken
 // horizontal bands. A dive leaves only a ring and a line of bubbles.
 let mirror
 function visitor(g,f,sky,t){
  if(!f.hidden&&f.water){
   if(!mirror){
    const tile=document.createElement('canvas')
    tile.width=224;tile.height=142
    mirror=tile.getContext('2d')
    mirror.imageSmoothingEnabled=false
   }
   mirror.clearRect(0,0,224,142)
   paintBird(mirror,f.i,{...f,x:112,y:130},sky)
   g.save();g.translate(f.x-112,f.y);g.scale(1,-1)
   const maxY=f.i===7?104:55,glass=sky.air?.still||0
   for(let k=0;k<maxY;k+=4){
    const offset=(sin(k*2.97+t*2.1)+sin(k*.33+t*3.24)*.72)*(1-.86*glass)
    const opacity=.23+.245*glass+sin(k*1.67+t*3.1)*.121
    g.globalAlpha=opacity*(1-k/maxY)
    g.drawImage(mirror.canvas,0,126-k,224,4,round(offset*(2+k/10)),-3-round(k*.69),224,k%3===0&&!glass?1:3)
   }
   g.restore()
  }
  if(!f.hidden)paintBird(g,f.i,f,sky)
  if(f.water)ripples(g,f,t)
 }
 // Pan from a fixed eye. The opposite bank travels a little less than
 // the branches and reeds, and a third, closer bough crosses the falls.
 // On One Pine the view is back toward the house (the offshore plate).
 const depths=new WeakMap()
 function plates(id,src){
  if(depths.has(src))return depths.get(src)
  const canvas=document.createElement('canvas')
  canvas.width=1672;canvas.height=id==='lake'?382:941
  const p=canvas.getContext('2d')
  p.drawImage(src,0,0)
  if(id==='lake'){
   const fade=p.createLinearGradient(0,288,0,346)
   fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0')
   p.globalCompositeOperation='destination-in'
   p.fillStyle=fade;p.fillRect(0,0,1672,382)
  }else if(id==='island'){
   let data
   try{data=p.getImageData(0,0,1672,561)}catch{depths.set(src,null);return null}
   const a=data.data
   // Trace the inside crook first. Leave the silver streaks of sun in
   // the granite and bark intact while freeing the sky under the limb.
   const border=[[0,1324],[139,1324],[157,1377],[178,1377],[185,1403],
    [192,1410],[213,1445],[231,1467],[252,1471],[269,1464],[298,1439],
    [334,1389],[353,1347],[360,1293],[395,1198],[490,1096],[561,1020]]
   let j=1
   for(let y=0;y<561;y++){
    while(border[j][0]<y)j++
    const [ya,xa]=border[j-1],[yb,xb]=border[j],inside=xa+(xb-xa)*(y-ya)/(yb-ya)
    for(let x=0;x<1672;x++){
    const k=(y*1672+x)*4
    const r=a[k],g=a[k+1],b=a[k+2]
    const branch=x>582&&y<266-.114*(x-598)&&y>192-.61*(x-611)
    const trunk=x>inside&&x<1605&&y<384
    const shore=y>352-(x-1220)*.15&&x>1021
    let alpha=clamp((y-355)/172)
    if(branch||trunk||shore){
     const wood=clamp((r-b-5)/27)*clamp((r-g+52)/31)
     const foliage=clamp((g-b-3)/29)
     const shadow=clamp((120-b)/51)
     if(!(r>179&&b>161&&g>179))alpha=max(alpha,wood,foliage,shadow)
    }
    if(y>355&&x>inside+3||x>inside+22&&x<1531&&y>161&&y<352)alpha=1
    a[k+3]=round(255*alpha)
    }
   }
   p.putImageData(data,0,0)
  }
  depths.set(src,canvas)
  return canvas
 }
 function backdrop(g,id,img,cam,t,sky){
  const {width,height,crop,flip,visits}=sites[id]
  if(sky.refined&&OpticsLand.horizon(g,id,img,cam,t,sky))return
  if(id==='summit'){
   g.save();g.scale(width/960,height/540)
   const dark=sky.minute<325||sky.minute>=1110
   const discover={broadcast:sky.lights?'northlight':'',answers:sky.answers}
   Summit.horizon(g,{minute:sky.minute,calm:true,rain:sky.rain,lamps:sky.lamps,air:sky.air||{fog:0},discover},t,dark)
   g.restore()
  }else if(visits){
   g.save()
   if(flip){g.translate(width,0);g.scale(-1,1)}
   if(crop)g.drawImage(img,...crop,0,0,width,height)
   else g.drawImage(img,0,0,width,height)
   g.restore()
  }else if(id==='saddle'){
   Alpine.ridge(g,img,width,height)
  }else if(id==='island'){
   const distant=Scene.art('offshore'),pine=distant&&plates(id,img)
   if(!pine){g.drawImage(img,0,0);return}
   g.drawImage(distant,round(-616+cam.x*.125),round(-81+cam.y*.035),2168,1221)
   WeatherArt.high(g,sky.air,t,false,false,0,1532,705,284,-23)
   WeatherArt.low(g,sky.air,t,false,false,0,1532,705,345,233)
   g.drawImage(pine,0,0)
  }else if(id==='lake'){
   g.drawImage(img,0,0)
   WeatherArt.high(g,sky.air,t,false,false,0,1672,924,218,-18)
   WeatherArt.low(g,sky.air,t,false,false,0,1672,829,224,237)
   g.drawImage(plates(id,img),round(cam.x*.14-113),round(cam.y*.044-21))
  }else{
   if(id==='falls'&&sky.refinedFalls)FernFalls.lens(g,sky,t)
   else g.drawImage(img,0,0)
   const overhang=Scene.art('roadcanopy')
   if(overhang){
    g.drawImage(overhang,round(492-(cam.x-556)*.24),round(-93-(cam.y-265)*.17+sin(t*.61)*1.7),835,246)
   }
  }
 }
 // Fog, cloud and haze over the hills behind these places. The lakes
 // paint their own.
 const distant={camp:'camp',falls:'spring',meadow:'meadow',shed:'shed',station:'station'}
 function distance(g,id,img,t,sky){
  const {crop,width,height}=sites[id],room=distant[id]
  if(!room)return
  g.save()
  if(crop){
   g.beginPath();g.rect(0,0,width,height);g.clip()
   g.scale(width/crop[2],height/crop[3]);g.translate(-crop[0],-crop[1])
  }
  WeatherArt.sight(g,room,img,sky,t)
  g.restore()
 }
 function weather(g,id,sky,t){
  if(sky.refined&&['island','lake','offshore'].includes(id))return
  if(id==='timberline'||id==='ravine'){
   g.save();g.scale(sites[id].width/1620,sites[id].height/540)
   AlpineAir.waterView(g,id,t,sky);g.restore();return
  }
  if(id==='saddle'||sites[id].visits&&id!=='offshore'&&id!=='camp')return
  if(id==='falls'&&sky.refinedFalls)return
  if(id==='falls'){
   g.fillStyle='#d4fbff'
   for(let k=0;k<66;k++){
    const f=(t*(.72+k%5*.1)+k*.363)%1
    const x=round(759+k*71%131),y=229+round(f*f*184)
    g.globalAlpha=(.12+.22*sin(k)**2)*sin(f*PI)
    g.fillRect(x,y,1+k%3,round(3+f*13))
   }
   for(let k=0;k<36;k++){
    const f=(t*.79+k*.34)%1
    g.globalAlpha=.42*(1-f)
    g.fillRect(round(676+k*91%303),round(427-f*(1-f)*(59+k*2)),2,2)
   }
  }
  if(id!=='trail'){
   const [x0,x1,y0,y1]=id==='offshore'?[0,1900,481,1069]:id==='camp'?[51,520,420,705]:id==='lake'?[195,1463,291,731]:id==='island'?[82,1022,313,547]:[291,1059,449,626]
   g.fillStyle='#dcfbff'
   for(let k=0;k<226;k++){
    const f=t*(1.3+k%4*.53)+k*4.03,a=sin(f)
    if(a<.63)continue
    const x=x0+191*k%(x1-x0)+sin(25*k+t)*6,y=y0+127*k%(y1-y0)
    g.globalAlpha=(a-.63)*1.82*(1-.88*(sky.air?.still||0))
    g.fillRect(round(x),round(y),2+k%9,k%5?1:2)
   }
  }
  g.globalAlpha=1
 }
 // Keep a new album from fetching twenty landscapes when waking up.
 // The journal loads prints on demand and the lens warms its own plate.
 const layers=(id,shot)=>{
  if(id==='home'&&shot?.x!=null&&!shot.sky?.pass)return ['roadlake','roadtrees']
  const {image,extra,near}=sites[id]||{}
  if(shot?.sky?.refined&&['trail','lake','offshore','island'].includes(id))
   return [image,extra,near,'lake'].filter(Boolean)
  if(shot?.sky?.refined&&id==='yard')return [image,'cove','inlet-sky']
  return [image,extra,near,id==='summit'&&'valley'].filter(Boolean)
 }
 const preload=shot=>Promise.all(layers(shot?.site||'trail',shot).map(Scene.load))
 Discover.add({enter(s){
  const id=site(s)
  if(id&&s.discover.binoculars)preload({site:id})
 }})
 return {site,sites,frames,visitor,weather,distance,preload,layers,backdrop}
})()
