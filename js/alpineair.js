/* Bellweather Peak. The fall, tarn and snow have positions on the trail.
   Only distant moisture and the very closest flakes move with the camera.
   The air mass keeps travelling when the weather changes. */
window.AlpineAir=(()=>{
 'use strict'
 const {abs,atan2,sin,cos,PI,round,floor,min,max,hypot}=Math, tau=2*PI
 const W=1620,grid=.75,px=x=>round(x/grid)*grid
 const level={ravine:0,fork:1,timberline:1,highwire:2,saddle:2,crag:3,crest:3,refuge:3,icefall:2}
 const here=r=>Object.hasOwn(level,r),trail=r=>r!=='refuge'&&r!=='icefall'&&here(r)
 const clamp=x=>max(0,min(x,1)),wrap=(x,w)=>x-w*floor(x/w)
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const rnd=Float32Array.from({length:2048},(_,i)=>abs(sin(i*704.33+43.31)*38195.132)%1)
 const seed=i=>rnd[i&2047]
 const buffers=new Map()
 const footsteps=new Map()
 let room,day,party,sky,wind,advection=0,cloud=0,rain,snow,temperature,water,illum
 let breaths=[],tracking=[],prints=[]
 // The clock and the air use a single adjusted forecast, even indoors
 // where the thermometer is on the outside of the window.
 function forecast(s,ahead=0){
  const h=level[s.room],base=ValleyDay.forecast(s,ahead),offset=[3,9.5,16.7,22][h]
  const low=base.low-offset,high=base.high-offset
  // Warmest just after two in the afternoon. The freezing level can fall
  // through the scree during a shower, leaving the meadow wet below.
  const sun=ease((s.minute-315)/530)*ease((1500-s.minute)/600)
  const temp=low+(high-low)*sun
  const frozen=h===3?1:h===0?0:ease((4-temp)/5)
  const falling=ahead?base.mm>0:ValleyDay.at(s).rain>.24
  const snowy=falling&&frozen>.5
  const title=snowy?(base.kind==='storm'?'Blowing snow':'Snow showers'):falling?'Rain':h===3?'Above the clouds':h===2?'High winds':base.title
  return {temp,frozen,low:Math.round(low),high:Math.round(high),snowy,title}
 }
 function grade(s,t){
  const h=level[s.room]
  sky=ValleyDay.at(s)
  const local=forecast(s)
  temperature=local.temp
  const frozen=local.frozen
  rain=s.rain*(1-frozen)
  snow=s.rain*frozen*(h===3?.72:1)
  water=sky.rain*.48+sky.dew*.24+sky.storm*.27
  const gust=ease(.28+.35*sin(t*.58+1.8)+.27*sin(t*.86)+.23*cos(t*1.4))
  wind=(.08+h*.11+sky.wind*.64)*(.51+.75*gust)
  illum=(.33+.67*sky.daylight)*(1-s.rain*.18)
 }
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
 }
 function dot(g,x,y,w=1,h=1){g.fillRect(px(x),px(y),grid*w,grid*h)}
 // Cached, torn-edged puffs rather than translucent white circles.
 function wisp(index,smoke=false){
  const key=index+(smoke?32:0)
  if(buffers.has(key))return buffers.get(key)
  const w=164,h=44,c=canvas(w,h),g=c.getContext('2d')
  const m=g.createImageData(w,h),a=m.data
  for(let x=0;x<w;x++){
   const u=x/w*2-1
   const mid=sin(7*u+index)*.21+sin(22*u+index)*.04
   const thickness=.63+.12*sin(u*16+index)+.07*sin(u*33+index*6)
   for(let y=0;y<h;y++){
    const v=(y/h*2-1+mid)/thickness,i=(y*w+x)*4
    const f=max(0,1-u*u-v*v)
    const d=f*f*(.78+.18*sin(x*.11+y*.35+index)+.17*seed(y*w+x))
    a[i]=smoke?93:231;a[i+1]=smoke?112:247;a[i+2]=smoke?140:255
    a[i+3]=round(d*12)*19
   }
  }
  g.putImageData(m,0,0)
  buffers.set(key,c);return c
 }
 function vapor(g,x,y,w,h,alpha,index,smoke=false){
  if(alpha<.01)return
  g.globalAlpha=clamp(alpha)
  g.drawImage(wisp(index%4,smoke),px(x-w*.5),px(y-h*.5),px(w),px(h))
 }
 // The falls in the painting have three courses. Each thread leaves a
 // particular lip, turns and accelerates, then breaks up against a rock.
 // x0,y0,x1,y1, lip width, sideways thrust, number of threads
 const falls=[
  [928,-18,923,34,54,16,10],[924,47,902,206,62,9,43],
  [899,96,843,210,24,9,10],[811,171,798,273,18,6,8],
  [866,168,856,212,17,7,7],[870,217,830,298,44,8,25],
  [913,211,894,351,31,7,23],[827,287,803,363,36,5,12],
  [770,309,782,365,56,-6,18],[695,300,716,338,22,-6,5],
  [747,449,754,473,34,-2,11],[795,451,812,481,42,-6,15],
  [843,461,862,493,44,-6,11],[951,474,956,496,21,-4,6]
 ]
 const rocks=[[895,206],[836,214],[810,275],[873,354],[795,360],[847,416],[819,479],[866,489]]
 function waterfall(g,t,night,illum,water){
  // Bridge deck and trestles interrupt the spray.
  g.save()
  g.beginPath();g.rect(660,0,318,366);g.rect(687,403,227,32);g.rect(617,441,365,99);g.clip()
  g.fillStyle=night?'#9fdafa':'#e1ffff'
  let k=0
  for(const [x0,y0,x1,y1,width,push,count] of falls){
   const span=y1-y0
   for(let i=0;i<count;i++,k++){
    const u=seed(k+31),z=wrap(seed(k)+(t*(.64+u*.62))*(span>60?1:1.7),1)
    const q=z*(.32+.68*z)
    const x=x0+(x1-x0)*z+(seed(k+214)-.5)*width-push*sin(z*PI)
    const y=y0+span*q
    const light=illum*sin(z*PI)
    const len=round(min(19,span*.21)*(.33+.69*z))
    const dx=(x1-x0-push*PI*cos(z*PI))/(span*(.32+1.36*z))
    // Blue breaks separate the sheets of white water. Their longer
    // translucent tails disappear in the foam before the next drop.
    if(span>58&&i%3!==1){
     const tint=u<.54
     if(tint)g.fillStyle=night?'#203c63':'#489ed7'
     g.globalAlpha=light*(tint?.26:.35)
     for(let j=-len;j<len;j+=4)dot(g,x+j*grid*dx-grid,y+j*grid,3,4)
     if(tint)g.fillStyle=night?'#9fdafa':'#e1ffff'
    }
    g.globalAlpha=light*(.43+u*.47)
    for(let j=0;j<len;j+=3)dot(g,x+j*grid*dx,y+j*grid,u>.71?2:1,3)
   }
  }
  for(let i=0;i<125;i++){
   const pos=rocks[i%8],z=wrap(t*(.72+.63*seed(i+44))+seed(55+i),1)
   const scale=i%8>4?.48:1
   const x=pos[0]+(seed(i+433)-.5)*scale*(98*z+43)
   const y=pos[1]-scale*(272*seed(95+i)*z*(1-z)+2)
   g.globalAlpha=illum*(.94-.81*z)
   const size=i%5===0?2:1
   dot(g,x,y,size,size)
  }
  g.restore()
  for(let i=0;i<9;i++){
   const z=wrap(.17*t+i*.41,1),a=rocks[i%4+1]
   vapor(g,a[0]-z*68,a[1]-35*z,91+92*z,44+51*z,illum*(.18+.19*water)*sin(PI*z),i)
  }
  // The current runs toward the viewer, widening below the bridge.
  g.fillStyle=night?'#88d3f9':'#caffff'
  for(let i=0;i<99;i++){
   const z=wrap(seed(i+112)+t*(.41+.79*seed(i)),1),near=i<63
   const x=(near?795:808)+(seed(i+22)-.5)*(near?187+192*z:137+24*z)
   const y=near?493+47*z:421+24*z
   g.globalAlpha=illum*sin(z*PI)*(.4+.46*sin(i+t*3)**2)
   dot(g,x+sin(i+z*5)*8,y,3+round(seed(22+i)*11),i%7?1:2)
  }
  g.globalAlpha=1
 }
 function tarn(g,t,night,illum,wind,rain){
  // Keep the little waves inside the irregular granite lip.
  g.save()
  g.beginPath();g.moveTo(628,330);g.lineTo(728,307);g.lineTo(836,301)
  g.lineTo(903,311);g.lineTo(955,328);g.lineTo(898,358)
  g.lineTo(708,366);g.lineTo(652,347);g.closePath();g.clip()
  g.fillStyle=night?'#7bc8fa':'#dff9ff'
  for(let i=0;i<109;i++){
   const z=wrap(seed(i+44)+t*(.15+.27*seed(i)),1)
   const x=629+seed(i+167)*329-(8+20*wind)*z,y=307+seed(i)*55+z*4
   g.globalAlpha=sin(z*PI)*illum*(.16+.51*sin(i+t*3.1)**2)
   dot(g,x,y,round(3+12*seed(187+i)*sin(z*PI)),i%8?1:2)
  }
  const drops=round(52*rain+5)
  for(let i=0;i<drops;i++){
   const z=wrap(seed(i+122)+t*(i>=5?1.69:.26),1)
   const x=665+seed(i+18)*251,y=309+seed(i+397)*49,r=(i>=5?9:25)*z
   g.globalAlpha=(1-z)*.73*illum
   dot(g,x-r,y,3);dot(g,x+r,y,3)
   dot(g,x-r*.53,y+r*.25,round(1.5*r));dot(g,x-r*.42,y-r*.25,round(r))
  }
  g.restore()
 }
 // Mist in the valley is slow. Spindrift off an exposed patch of snow
 // is fast and hugs the slope, with a few loose crystals out in front.
 function mist(g,eye){
  const altitude=level[room],wet=sky.fog+rain*.58+snow*.59
  const tint=illum*.78+.22
  const base=[295,249,258,343][altitude]
  const density=wet*.21+sky.dew*.058+(altitude>=2?.046:0)
  if(density<.009)return
  for(let i=0;i<10;i++){
   const z=wrap(seed(i)*W+eye*.18-cloud*(.55+seed(i+33)*.62),W+580)
   const y=base-112*seed(i+371)+sin(.013*cloud+i)*8
   vapor(g,z-290,y,370+seed(i+17)*231,66+seed(i+39)*98,tint*density,i)
  }
 }
 function drift(g,t,night){
  const summit=room==='crest'
  const strength=clamp(wind*.86+.17*snow)
  const light=night?.52:1
  const slope=summit?0:.142
  const span=summit?1930:834
  for(let i=0;i<(summit?10:5);i++){
   const x=(summit?-182:966)+wrap(seed(63+i)*span-advection*(1.1+.73*seed(i+654)),span)
   const y=(summit?394+99*seed(i+54):281+43*seed(i+58))+(1410-x)*slope
   const k=clamp((x-(summit?0:966))/173)
   const a=light*k*strength*(.24+.37*sin(.47*t+i)**2)
   vapor(g,x,y,201+120*seed(i+22),24+11*sin(.34*t+i),a,i)
   g.fillStyle=night?'#9bbce8':'#ffffff'
   for(let j=0;j<7;j++){
    g.globalAlpha=a*(.63+seed(i+j*17))
    const dx=wrap(seed(9*i+j)*125-advection*.76,140)-70
    dot(g,x+dx,y-slope*dx-4*seed(i+j*17),2+round(j*.56))
   }
  }
  g.globalAlpha=1
 }
 function chimney(g,t,night){
  // The draft and breathing of the fire are independent of camera moves.
  for(let i=0;i<10;i++){
   const u=wrap(seed(9)+.155*t+i*.1,1)
   const x=194-(33+wind*61)*u*u+13*sin(u*11+.94*t)*u
   const y=106-139*u
   vapor(g,x,y,17+74*u,39+56*u,(night?.33:.55)*(1-u)*ease(u*12),i,!night)
  }
  g.globalAlpha=1
 }
 function sparkle(g,x,y,k){
  g.globalAlpha=k
  dot(g,x,y-1.5,1,5);dot(g,x-1.5,y,5)
  if(k>.52){g.globalAlpha=k*.54;dot(g,x-grid,y-grid,3,3)}
 }
 function sheen(g,t,s){
  if(illum<.6||s.rain>.43)return
  const pass=room==='saddle',summit=room==='crest'
  g.fillStyle='#ffffeb'
  for(let i=0;i<(summit?58:28);i++){
   const pulse=sin(t*1.58+i*31.3+seed(i)*4)
   if(pulse<.89)continue
   const x=pass?1020+seed(i+423)*598:seed(i+423)*W
   const y=pass?295+74*seed(i+566)+(1400-x)*.14:396+129*seed(i+566)
   sparkle(g,x,y,clamp((pulse-.89)*9)*(.41+.47*illum))
  }
  g.globalAlpha=1
 }
 function plank(r,x){return r==='ravine'&&x>613&&x<979||r==='highwire'&&Highwire.deck(x)}
 function icy(x,y,r){return !!window.Alpine?.snow(x,y,r)}
 function surface(r,paw){
  if(!trail(r)||!party)return null
  const a=paw?party.dog:party.p
  if(plank(r,a.x))return 'planks'
  if(icy(a.x,a.y,r))return 'snow'
  return r==='saddle'||r==='crag'?'scree':'path'
 }
 function ripples(g,t,night){
  g.fillStyle=night?'#96c2e3':'#ecfcff'
  for(let i=0;i<160*rain;i++){
   const x=seed(122+i)*W
   const [height,spread]=Discover.rooms[room].trail.cross(x)
   const y=height+spread*(2*seed(711+i)-1)
   if(icy(x,y,room))continue
   const f=wrap(t*(2.8+seed(i))+seed(1133+i),1)
   const size=4*f
   g.globalAlpha=illum*(1-f)*.82
   dot(g,x-size,y-10*f*(1-f))
   dot(g,x+size,y-7*f*(1-f))
   dot(g,x-size*.81,y,1+round(size*1.4))
  }
  g.globalAlpha=1
 }
 function weather(g,t,eye,night,near){
  const h=level[room],high=h>=2
  const offset=near?620:0
  if(rain>.012){
   const count=(near?118:248)*rain
   g.fillStyle=night?'#b2cfed':'#e8faff'
   for(let n=0;n<count;n++){
    const i=n+offset
    const d=(near?1:.63)+seed(i+102)*.25
    const x=wrap(seed(i)*W+eye*(1-d)-advection*d*1.42,W)
    const y=wrap(seed(324+i)*582+t*d*530,582)-24
    const slant=.25*wind
    g.globalAlpha=(near?.28:.15)+.2*seed(i+38)
    for(let j=0;j<(near?15:8);j+=3)dot(g,x-j*slant,y+j*grid,1,3)
   }
  }
  const dust=high?(h===3?.13:.08)*(.55+wind):0
  const flakes=clamp(snow+dust)
  if(flakes>.002){
   const count=(near?158:390)*flakes
   const color=night?'#d3edff':'#ffffff'
   for(let n=0;n<count;n++){
    const i=n+offset+321
    // A few close crystals streak past the lens. Their small blue
    // shadow keeps the silhouette legible against sunlit snow.
    const close=near&&i%4===0
    const d=(close?1.46:near?1:.52)+seed(i+82)*.44
    const z=(.72+seed(i+78)*.7)*d
    const x=wrap(seed(i)*W+eye*(1-d)+11*sin(t*1.13+i)-advection*z,W)
    const y=wrap(seed(21+i)*552+t*(41+29*seed(i+90))*d+8*cos(i+t*1.72),552)-6
    const a=.44+.37*seed(i+816)+.16*sin(t*3+i)
    if(near){
     g.globalAlpha=a*(close?.39:.32);g.fillStyle=night?'#7894cd':'#537ac6'
     if(close)dot(g,x-grid,y,5,4)
     else dot(g,x+grid,y+grid,3,2)
    }
    g.globalAlpha=clamp(a*(near?1.29:.91));g.fillStyle=color
    if(close){
     dot(g,x-grid,y-grid,4,3)
     dot(g,x,y-2*grid,2,5)
     if(i%12)dot(g,x-2*grid,y,6)
     if(wind>.67){g.globalAlpha=a*.52;dot(g,x+2*grid,y-2*grid,4,2)}
    }else if(near&&i%3===0){
     dot(g,x-grid,y,4);dot(g,x,y-grid,2,3)
    }else dot(g,x,y,d>.85?2:1,d>.88?2:1)
   }
  }
  if(!near&&!high&&rain+snow<.33){
   // Light catches a few airborne seeds in the treetops and lupines.
   g.fillStyle=night?'#fff3a8':'#fff7c2'
   for(let i=0;i<(night?15:57);i++){
    const a=sin(.91*t+i*73)
    if(a<0)continue
    const x=wrap(seed(i+39)*W-.19*advection+12*cos(i+.73*t),W)
    const y=(h===0?155:270)+seed(i+654)*(h===0?237:138)+13*sin(i+.51*t)
    g.globalAlpha=a*(night?.48:.82)
    dot(g,x,y,i%4?2:1,i%5?1:2)
   }
  }
  g.globalAlpha=1
 }

 // Impressions are authored in the plane of the snow. Rotate there,
 // then shorten in depth and shade the recess on the room's pixel grid.
 function stamp(paw,dir,night,side){
  const id=64+dir+16*Number(paw)+32*Number(night)+64*Number(side>0)
  if(buffers.has(id))return buffers.get(id)
  const w=paw?20:36,h=paw?12:20,c=canvas(w,h),g=c.getContext('2d')
  const a=dir*PI/8+side*(paw?.12:.066),xv=cos(a),yv=sin(a)
  const ellipse=(x,y,u,v,w,h)=>((x-u)/w)**2+((y-v)/h)**2<1
  function impression(x,y){
   const u=xv*x+yv*y,v=xv*y-yv*x
   if(paw){
    if(ellipse(u,v,-1.65,0,2.08,2.61))return 2
    if(ellipse(u,abs(v),1.32,3.02,.84,1.02)||ellipse(u,abs(v),3.29,1.21,.96,1.02))return 2
   }else if(ellipse(u,v,4,0,6.2,4.1)||ellipse(u,v,-6,0,3.9,3.35)){
    return (floor(u+.46*abs(v)+10)%4)===1?1:2
   }else if(ellipse(u,v,-1,1,3,2.4))return 1
   return 0
  }
  const colors=night?['#849ac4','#293861','#162348','#0d1b36']:['#fffdea','#83a6dc','#6489c6','#405eaa']
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const x=(i-w/2)*grid,y=(j-h/2)*grid/(paw?.59:.45)
   let value=impression(x,y)
   if(value){
    if(!impression(x-.74,y-1.82))value=3
   }else if(paw||!impression(x-.74,y-1.82))continue
   g.fillStyle=colors[value]
   g.fillRect(i,j,1,1)
  }
  buffers.set(id,c)
  return c
 }
 function printStep(x,y,dx,dy,side,paw,t){
  x-=dy*side*(paw?4.4:6.2)
  y+=dx*side*(paw?2.5:3.3)
  if(!icy(x,y,room))return
  const dir=wrap(round(atan2(dy,dx)*8/PI),16)
  prints.push({x,y,dir,paw,t,side,last:t,age:0})
  if(prints.length>260)prints.shift()
 }
 function track(v,paw,dt){
  const obj=paw?v.dog:v.p,pose=paw?v.pet:v.player
  const k=+paw
  if(paw&&obj.room!==room){tracking[k]=null;return}
  const {x,y}=obj
  const prev=tracking[k]
  if(!prev||hypot(x-prev.x,y-prev.y)>88){
   tracking[k]={x,y,side:1,last:null,travel:0,breath:0}
   return
  }
  const dx=x-prev.x,dy=(y-prev.y)*1.64,dist=hypot(dx,dy)
  prev.x=x;prev.y=y
  const walking=pose.pose==='walk'
  if(walking&&dist>.2&&level[room]>=2){
   prev.travel+=dist
   // Boots follow the same stride used by the sprites. The pup runs
   // a shorter diagonal trot, with the rear paw just behind the front.
   const half=pose.stride<.5?0:1
   const span=24+3.5*sin(x*.012+y*.02)
   if(paw?prev.travel>=span:prev.last!==half&&prev.travel>5){
    prev.last=half
    prev.side*=-1
    const u=dx/dist,w=dy/dist
    if(paw){
     printStep(x+5*u,y+3*w,u,w,prev.side,true,v.t)
     printStep(x-5*u,y-3*w,u,w,-prev.side,true,v.t)
    }else printStep(x+12*u,y+5*w,u,w,prev.side,false,v.t)
    prev.travel=paw?prev.travel%span:0
   }
  }else if(!walking)prev.last=null
  if(temperature>7||pose.dir==='up'||!['stand','walk','sit','sniff'].includes(pose.pose))return
  // A breath hangs in the air where it left the mouth. Walking on
  // leaves it behind rather than dragging the cloud along with the head.
  prev.breath-=dt
  if(prev.breath>0)return
  const dir=pose.dir==='left'?-1:pose.dir==='right'?1:0
  const high=paw?pose.pose==='sniff'?17:25:pose.pose==='sit'?81:102
  const period=(paw?1.65:3.18)*(walking?.62:1)
  prev.breath=period*(.92+.16*sin(v.t*2))
  breaths.push({x:x+dir*(paw?15:18),y:y-high,paw,dir,t:v.t,wind:advection})
 }
 function tracks(g,t,night,calm){
  for(const mark of prints){
   const a=stamp(mark.paw,mark.dir,night,mark.side)
   g.globalAlpha=(mark.paw?.72:night?.73:.81)*ease((1-mark.age)*2)
   g.drawImage(a,px(mark.x-a.width*grid*.5),px(mark.y-a.height*grid*.5),a.width*grid,a.height*grid)
   const dt=t-mark.t
   if(calm||dt<0||dt>.29)continue
   const r=dt/.29
   g.globalAlpha=(1-r)*(.6+.3*illum)
   g.fillStyle=night?'#b7d4f8':'#ffffff'
   for(let j=0;j<(mark.paw?3:8);j++){
    const x=mark.x+(seed(j+mark.dir)-.5)*(4+32*r)
    const y=mark.y-r*(1-r)*(20+48*seed(j+73))*(mark.paw?.46:1)
    dot(g,x,y,j%3?1:2)
   }
  }
  g.globalAlpha=1
 }
 function exhale(g,t,night){
  for(const b of breaths){
   const cold=clamp((9-temperature)/10)
   for(let i=0;i<3;i++){
    const z=(t-b.t-i*.085)/(b.paw?.58:.89)
    if(z<0||z>1)continue
    const f=sin(PI*z),size=(b.paw?10:17)*(.49+1.35*z)
    const x=b.x+b.dir*z*(b.paw?15:23)-(advection-b.wind)*.21+sin(3*z+i)*size*.15
    const y=b.y-(b.paw?10:16)*z*z+cos(3*z+i)*size*.21
    vapor(g,x,y,size*1.38,size*1.52,f*(night?.48:.53)*cold,i)
   }
  }
  g.globalAlpha=1
 }
 // Keep a few minutes of marks on each slope. A shower starts filling
 // them while inside the shelter too. No track data goes into a save.
 let fire=false
 const sound=()=>({wind,snow,rain,fire})
 function enter(s){
  room=s.room;party=null
  tracking=[];breaths=[]
  if(day!==s.day){footsteps.clear();day=s.day}
  if(!here(room))return
  grade(s,s.elapsed)
  fire=!!window.Refuge?.lit(s)
  if(!footsteps.has(room))footsteps.set(room,[])
  prints=footsteps.get(room)
 }
 function tick(s,v,api,dt){
  if(!here(s.room))return
  if(s.room!==room||day!==s.day)enter(s)
  party=v
  grade(s,v.t)
  fire=!!window.Refuge?.lit(s)
  for(const path of footsteps.values()){
   for(const m of path){m.age+=(v.t-m.last)*(.004+.014*snow+.003*wind);m.last=v.t}
   while(path.length&&path[0].age>=1)path.shift()
  }
  if(!trail(room))return
  if(!s.calm){
   advection+=dt*(wind*112+3)
   cloud+=dt*(4.4+wind*13)
  }
  if(room!=='crag'){track(v,false,dt);track(v,true,dt)}
  while(breaths.length&&v.t-breaths[0].t>1.2)breaths.shift()
 }
 function under(g,s,v,t,night){
  if(!trail(room)||s.room!==room)return
  g.imageSmoothingEnabled=false
  const eye=(v.viewCenter??810)-810
  if(!s.calm){
   if(room==='ravine'&&!RoomArt.refined(s))waterfall(g,t,night,illum,water)
   if(room==='timberline')tarn(g,t,night,illum,wind,rain)
   if(room==='saddle'||room==='crest'){
    drift(g,t,night)
    sheen(g,t,s)
   }
  }
  if(room==='crest'&&fire)chimney(g,t,night)
  mist(g,eye)
  if(!s.calm){
   if(rain>.02&&room!=='crag'){
    g.save();g.translate(0,-(Discover.rooms[room].viewY?.(s,v)||0));ripples(g,t,night);g.restore()
   }
   weather(g,t,eye,night,false)
  }
  tracks(g,t,night,s.calm)
 }
 function over(g,s,v,t,night){
  if(!trail(room)||s.room!==room||s.calm)return
  g.imageSmoothingEnabled=false
  g.save();g.translate(0,-(Discover.rooms[room].viewY?.(s,v)||0));exhale(g,t,night);g.restore()
  weather(g,t,(v.viewCenter??810)-810,night,true)
  if(sky.flash>.003){
   g.globalAlpha=sky.flash*(night?.32:.23)
   g.fillStyle=night?'#b2d4ff':'#e9f5ff'
   g.fillRect(0,0,W,540)
  }
 }
 Discover.add({enter,tick,under,over})
 // Replay the water with the light and wind stored on the print.
 function waterView(g,id,t,sky){
  const air=sky.air||{},flow=sky.rain*.48+(air.dew||0)*.24+(air.storm||0)*.27
  if(id==='ravine'&&sky.refined){
   // The painted crest, the binoculars and the print share one profile.
   g.save();g.scale(grid,grid)
   RoomArt.get({room:id,ravineArt:'refined'}).animate(g,sky,null,sky.calm?1:t,sky.night>.6)
   g.restore()
  }else if(id==='ravine')waterfall(g,t,sky.night>.6,.72,flow)
  else tarn(g,t,sky.night>.6,.83,air.wind||0,sky.rain)
 }
 return {here,trail,surface,sound,forecast,waterView}
})()
