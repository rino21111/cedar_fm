/* Leaves on the forest road. The dog snaps them out of the air from the
   basket and each one plays the next note of a tune. How they fall is timed
   against the rider, so a quick descent and a narrow phone leave the same
   moment to read the drift and move across. */
window.LeafRide=(()=>{
'use strict'
const {abs,sin,cos,max,min,floor,round,sign,PI}=Math
const clamp=(n,a=0,b=1)=>min(b,max(a,n))
const pr=n=>abs(sin(n*78.233+11)*43758.547)%1
// Old songs, a phrase or two of each. Notes in one group follow each other
// down the same line. Every new group asks the rider to move.
// Each beat list is only for the finished tune, played back at its own pace.
const tunes=[
 {id:'clementine',name:'Clementine',color:'#d92b2b',edge:'#4d0f1c',light:'#ff6a45',pause:1.2,sway:0,
  notes:[[77,77,77],[72],[81,81,81],[77],[77,81],[84,84],[82,81],[79]],
  beats:[.75,.25,1,1,.75,.25,1,1,.5,.5,1.5,.5,.5,.5,2]},
 {id:'valley',name:'Red River Valley',color:'#f07a14',edge:'#5c2110',light:'#ffb03c',pause:1.12,sway:.42,
  notes:[[67,72],[76,76],[76,74],[76,74],[72],[67,72],[76,72],[76,79],[77,76],[74]],
  beats:[.5,.5,1,.5,.5,1,.5,.5,2,.5,.5,1,.5,.5,1,.5,.5,2]},
 {id:'range',name:'Home on the Range',color:'#f0b51e',edge:'#5e3410',light:'#ffe466',pause:1.02,sway:.62,
  notes:[[67,67],[72,74],[76],[72,71],[69],[77,77,77],[77,77],[79],[72,72,72],[71,72],[74]],
  beats:[.5,.5,1,1,1,.5,.5,1,.5,.5,1.5,.5,.5,1,.75,.25,1,.5,.5,2]}
]
const flight=2.1, follow=.34, reach=.34, muzzle=66
// The second game begins once a roll has gone past every old ribbon.
function open(d,elders){
 const c=d.coast||{}
 return !!c.full||(c.east||0)>=elders[1].at(-1)[0]||(c.west||0)>=elders[-1].at(-1)[0]
}
const finished=d=>tunes.filter(a=>d.leafTunes?.[a.id]===a.notes.flat().length)
function pick(d,trip){
 return tunes.find(a=>!finished(d).includes(a))||tunes[trip%tunes.length]
}
function create(s,road,trip){
 const d=s.discover,air=[],bells=[]
 let clock=0,set=null,ride=null,last=0,n=0,hum=0,since=260,tune=pick(d,trip)
 // Choose where a group comes down. If water will be alongside when it
 // arrives, it comes down on the dry side.
 function lane(q,count){
  const v=max(80,abs(q.speed)),a=pr(trip*17+n*5.3+(s.day||0)),b=pr(trip*7+n*3.1+4)
  let water=null,near=1e4
  for(let i=0;i<count;i++){
   const x=q.pos+q.dir*(muzzle+v*(flight+i*follow))
   for(const p of road.puddles(s)){
    const gap=abs(p.x-x)-p.length*.5
    if(gap<190&&gap<near){near=gap;water=p}
   }
  }
  if(water)return -sign(water.line)*(.24+.56*a)
  const step=.65+.5*a,way=last>.2?-1:last<-.2?1:b<.5?-1:1
  return clamp(last+way*step,-.85,.85)
 }
 function send(q,w,group,at,counted){
  const line=counted||n?lane(q,group.length):q.line,sway=counted?tune.sway*(pr(n+trip)<.5?-1:1):0
  last=line;n++
  group.forEach((midi,i)=>air.push({midi,line,sway,at:at+i*follow,far:min(w*.72,620),u:0,counted,set,turn:pr(n*3+i)*6,x:0,h:0,now:line}))
 }
 // Returns what happened in this slice of time for the ride to act on.
 function step(dt,q,{run,aim,out,w}){
  clock+=dt
  const events=[]
  for(let i=bells.length-1;i>=0;i--)if(clock>=bells[i].at)events.push({kind:'bell',...bells.splice(i,1)[0]})
  if(run&&run!==ride&&open(d,road.elders)){
   tune=pick(d,trip)
   set={tune,next:0,at:clock+.3,caught:0,settled:0,total:tune.notes.flat().length}
   events.push({kind:'start',tune})
  }
  if(!run&&set){
   if(set.settled||set.caught)events.push({kind:'end',...set})
   for(const a of air)a.counted=false
   set=null
  }
  ride=run
  if(set&&set.next<tune.notes.length&&clock>=set.at){
   const group=tune.notes[set.next++]
   send(q,w,group,set.at,true)
   set.at+=(group.length-1)*follow+tune.pause
  }
  // A few on the way out, for company. They preview the tune.
  const hill=(road.crest-q.pos)*q.dir
  if(!run&&!aim&&!out&&abs(q.speed)>110&&!(hill>-160&&hill<780)){
   since+=abs(q.speed)*dt
   if(since>760){
    since=0
    send(q,w,tune.notes[hum++%tune.notes.length],clock,false)
    events.push({kind:'first'})
   }
  }
  for(let i=air.length-1;i>=0;i--){
   const a=air[i],age=clock-a.at
   if(age<0)continue
   if(a.state==='caught'){if(clock-a.done>.3)air.splice(i,1);continue}
   if(a.state==='missed'){
    a.h=max(0,a.h-95*dt)
    if(a.h)a.x+=q.dir*abs(q.speed)*.35*dt
    if(abs(a.x-q.pos)>900||clock-a.done>7)air.splice(i,1)
    continue
   }
   a.u=min(1,age/flight)
   const left=1-a.u
   a.now=clamp(a.line+a.sway*Math.pow(left,.55)*sin(2.6*PI*left),-1,1)
   a.x=q.pos+q.dir*(muzzle+a.far*left)
   a.h=104+176*Math.pow(left,1.2)+(s.calm?0:7*left*sin(clock*5+a.turn))
   if(a.u<1)continue
   const hit=!out&&!aim&&abs(q.line-a.line)<reach
   a.state=hit?'caught':'missed';a.done=clock
   const ours=a.counted&&a.set===set&&set
   if(hit)events.push({kind:'catch',midi:a.midi,counted:!!ours})
   if(ours){
    set.settled++;if(hit)set.caught++
    if(set.settled===set.total){
     events.push({kind:'end',...set})
     if(set.caught===set.total){
      let at=clock+.9
      set.tune.notes.flat().forEach((midi,j)=>{
       bells.push({midi,at,force:.62})
       if(set.tune.beats[j]>=1)bells.push({midi:midi-12,at,force:.3})
       at+=set.tune.beats[j]*.44
      })
     }
     set=null
    }
   }
  }
  return events
 }
 // How close the next catchable leaf is, from 0 to 1. He looks up at it.
 const eager=q=>air.reduce((m,a)=>!a.state&&a.u>.45&&abs(a.now-q.line)<.5?max(m,(a.u-.45)/.55):m,0)
 return {step,air,eager,get playing(){return bells.length>0},get caught(){return set?.caught||0},get tune(){return tune}}
}
function keep(d,{tune,caught}){
 const best=(d.leafTunes||={})
 const more=caught>(best[tune.id]||0)
 if(more)best[tune.id]=caught
 return more
}
const cels=new Map()
// One maple leaf, turned in twelfths and narrowed as it flutters. In flight
// a pale rim keeps it clear of the flowers and foliage behind.
function cel(tune,turn,px,rim){
 const key=[tune.id,turn,px,rim].join()
 if(cels.has(key))return cels.get(key)
 const c=document.createElement('canvas');c.width=c.height=px
 const g=c.getContext('2d'),k=px/(rim?33:29);g.translate(px/2,px/2);g.rotate(turn*PI/6);g.scale(k,k)
 const half=[0,-12, 2.4,-7.4, 5,-8.6, 4.6,-3.4, 8,-6, 8.8,-3.6, 12,-3.4, 9.6,.6, 10.4,2.4, 5,5.2, 5.4,7, 0,6.4]
 const side=k=>{
  g.beginPath();g.moveTo(0,-12)
  for(let i=0;i<half.length;i+=2)g.lineTo(half[i]*k,half[i+1])
  g.closePath()
 }
 const stem=(width,color)=>{g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(0,5);g.lineTo(1.5,12);g.stroke()}
 g.lineJoin=g.lineCap='round'
 for(const [width,color] of [[7,'#fff3cf'],[2.6,tune.edge]]){
  if(width===7&&!rim)continue
  g.strokeStyle=color;g.lineWidth=width
  for(const k of [1,-1]){side(k);g.stroke()}
  stem(width===7?6:2.2,color)
 }
 for(const [k,color] of [[1,tune.color],[-1,tune.light]]){side(k);g.fillStyle=color;g.fill()}
 if(px>18){
  g.strokeStyle=tune.edge;g.lineWidth=1.1;g.beginPath()
  for(const [x,y] of [[0,-9],[7,-3.4],[-7,-3.4],[5,3.4],[-5,3.4]]){g.moveTo(0,4);g.lineTo(x,y)}
  g.stroke()
 }
 const img=g.getImageData(0,0,px,px)
 for(let i=3;i<img.data.length;i+=4)img.data[i]=img.data[i]>110?255:0
 g.putImageData(img,0,0)
 cels.set(key,c)
 return c
}
function leaf(g,tune,x,y,angle,wide=1,size=36,rim=true){
 const turn=((round(angle*6/PI)%12)+12)%12,snap=SceneRaster.snap,px=round(size*4/3)
 const w=max(7.5,round(px*wide)*.75)
 g.drawImage(cel(tune,turn,px,rim),snap(x-w/2),snap(y-size/2),w,px*.75)
}
// The shadow gives away the line a leaf is over while it is still high. At
// night a second, lit pass keeps the leaf itself above the dark.
function draw(g,a,ride,s,q,age,level,dark,lit=false){
 if(!a.x)return
 const x=q.x+a.x-q.pos,ground=level(x)+a.now*38
 if(a.state==='caught')return
 const flutter=s.calm||a.state==='missed'&&!a.h?1:.42+.58*abs(cos(age*4.3+a.turn))
 g.save()
 g.globalAlpha=clamp(a.u*5)
 const near=1-clamp(a.h/290)
 g.fillStyle=dark?'#050a1c':'#24101f'
 g.globalAlpha*=.5+.35*near
 if(!lit){g.beginPath();g.ellipse(x,ground,9+10*near,2.6+2.8*near,0,0,PI*2);g.fill()}
 g.globalAlpha=clamp(a.u*5)*(lit?.62:1)
 if(dark&&!a.state){
  const y=ground-a.h,l=g.createRadialGradient(x,y,0,x,y,27)
  l.addColorStop(0,'#ffd98a55');l.addColorStop(1,'#ffd98a00')
  g.fillStyle=l;g.fillRect(x-27,y-27,54,54)
 }
 if(!a.state&&!s.calm){
  // The gust it rides on, so the eye finds it early.
  g.fillStyle=dark?'#c6d8ff66':'#fffbe8a6'
  for(const [dy,far,len] of [[-9,20,26],[1,25,38],[10,19,20]])
   for(let i=0;i<len;i+=1.5)g.fillRect(SceneRaster.snap(x+q.dir*(far+i)),SceneRaster.snap(ground-a.h+dy-i*.3+1.6*sin(i*.16-age*9+dy)),1.5,1.5)
 }
 leaf(g,ride.tune,x,ground-a.h,s.calm?a.turn:a.state==='missed'&&!a.h?a.turn:a.turn+age*1.7,flutter)
 g.restore()
}
return {tunes,create,open,finished,pick,keep,leaf,draw}
})()
