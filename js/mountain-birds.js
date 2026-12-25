// One encounter per pitch, from the creek to the last open ridge.
// The two low birds stand on the actual walk. Only the upper birds
// cross at a distance, with time to bank and recede into the valley.
window.MountainBirds=(()=>{
 'use strict'
 const {sin,cos,abs,min,max,exp,atan2,hypot}=Math
 const clamp=x=>max(0,min(1,x))
 function shape(g,c,...p){
  g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath();g.fill()
 }
 const ink='#172234',cream='#fff0c7'
 // The dipper crouches on its legs and tips its tail. The sandpipers
 // have a longer bill and a white wedge in front of the folded wing.
 function shore(g,b,t,sand){
  const u=b.age,k=clamp(u*8),dip=u?0:clamp((sin(t*3.2+b.i)-.61)*3)*clamp(sin(t*1.6+.3))
  const back=sand?'#945d3e':'#405573',light=sand?'#ddae6c':'#8499ae'
  const lift=sin(u*(sand?31:37)+b.i)*(.42+.58*clamp(1.4+sin(u*7)))
  if(!u){
   g.fillStyle='#13112888';g.fillRect(-8,-1,17,2)
   for(const x of [-3,3]){
    g.fillStyle=ink;g.fillRect(x,-8,2,8);g.fillRect(x,0,5,1)
    g.fillStyle='#ca8e53';g.fillRect(x,-5,1,5)
   }
  }
  g.translate(0,(sand?-13:-10)+dip*2+lift*k)
  g.rotate(u?b.angle:-.17+.42*dip)
  function wing(far){
   const h=lift*(far?.73:1)
   g.save();g.translate(2,far?-3:-1);g.rotate(far?.32:-.12)
   shape(g,ink,4,1,2,-9*h,-8,-18*h,-7,-13*h,-11,-16*h,-6,-5*h,-5,2)
   if(!far){
    shape(g,back,3,1,1,-9*h,-6,-15*h,-5,-9*h,-7,-9*h,-4,1)
    shape(g,light,1,-2*h,-1,-8*h,-5,-12*h,-1,-5*h)
    if(sand)shape(g,cream,1,-8*h,-7,-10*h,-5,-8*h,2,-6*h)
   }
   g.restore()
  }
  if(u)wing(true)
  const tip=u?-2:sand?-3+sin(5*t): -6-1.5*sin(t*5)
  shape(g,ink,-5,1,-16,tip+3,-15,tip,-5,-3)
  shape(g,ink,-12,-2,-6,-6,5,-6,10,-2,7,5,0,7,-7,4)
  shape(g,back,-10,-2,-5,-5,7,-5,7,3,1,6,-6,3)
  shape(g,sand?cream:'#9eb5bf',-6,2,1,4,5,-4,9,-4,7,4,0,6)
  g.save();g.translate(7,-5+dip*2);g.rotate(.3*dip)
  shape(g,ink,-6,1,-4,-5,1,-6,5,-4,6,-1,sand?15:11,2,5,2,1,5,-4,4)
  shape(g,back,-5,1,-3,-4,2,-5,5,-2,4,1,1,4,-3,3)
  g.fillStyle=light;g.fillRect(-3,-4,5,1)
  g.fillStyle=cream;g.fillRect(-1,-3,4,1)
  g.fillStyle=ink;g.fillRect(1,-2,2,2)
  if(sand){g.fillStyle='#c3824a';g.fillRect(5,.25,5,.8)}
  g.restore()
  if(u)wing(false)
  else{
   shape(g,ink,-12,0,-5,-5,1,-5,4,-2,0,2,-7,2)
   shape(g,light,-9,-1,-5,-4,1,-4,2,-2,-6,0)
   shape(g,back,-11,0,-4,-3,2,-3,0,1)
  }
 }
 // The long sickle of a swift, a raven's wedge tail, and the splayed
 // primaries of a golden eagle. A few power strokes followed by a glide.
 function banking(g,b,id){
  const eagle=id==='crown',swift=id==='starhollow',t=b.age
  const open=clamp(1-t*1.8)+clamp((sin(3.4*t)-.64)*3)
  const flap=open*sin(t*(eagle?13:swift?34:20)),bank=sin(3*t+b.i)
  const dark=eagle?'#311f26':ink,rim=eagle?'#b77848':'#657e99'
  g.rotate(b.angle)
  for(const side of [-1,1]){
   g.save();g.scale(1,side*(.74+side*.18*bank+.24*flap))
   if(swift)shape(g,dark,6,0,4,7,-3,14,-12,19,-5,12,-2,7,-4,1)
   else{
    const sweep=flap*3
    shape(g,dark,6,1,8,11,6+sweep,21,4+sweep,16,2+sweep,23,1+sweep,17,-3+sweep,22,-3+sweep,16,-7+sweep,19,-6,10,-4,6,-5,1)
    shape(g,rim,6,2,7,11,5+sweep,14,3,8,1,3)
    shape(g,'#ffffff35',-4,9,4,11,5,13,-5,11)
   }
   g.restore()
  }
  if(swift)shape(g,dark,-12,-5,-5,-2,5,-3,10,0,4,3,-4,2,-12,5,-8,0)
  else shape(g,dark,-13,-4,-5,-2,2,-4,9,-2,13,0,9,2,2,4,-5,2,-13,4,eagle?-13:-16,0)
  if(eagle){
   shape(g,rim,-12,-3,-7,-1,-7,1,-12,3,-11,1,-13,0,-11,-1)
   shape(g,'#9e5730',4,0,8,-2,10,0,7,2)
   shape(g,'#efb657',10,-1,13,0,12,2,12,1,10,1)
  }else{
   g.fillStyle=swift?cream:'#7089a1'
   g.fillRect(swift?4:8,-1,4,2)
  }
 }
 function flock(id,W){
  const shorebird=id==='lanternwood'||id==='sleepingstones',sand=id==='sleepingstones'
  const key={lanternwood:'log',sleepingstones:'wade',starhollow:'wing',windward:'spur',crown:'summitBlock'}[id]
  const ledge=W.paths.find(p=>p.name===key)
  if(!ledge)return {advance(){},draw(){},interest:null}
  const x0=(ledge.l+ledge.r)/2
  const dir=id==='starhollow'?-1:1,count=sand||id==='starhollow'?2:1
  let interest=null,flushed=false,time=0,flight=0
  const birds=Array.from({length:count},(_,i)=>{
   const x=x0+(i-.5*(count-1))*42,y=Climb.at(ledge,x)
   return {x,y,from:x,top:y,i,age:0,angle:0,alpha:shorebird?1:0,z:1}
  })
  function advance(dt,s,a){
   time+=dt*(s.calm?.55:1)
   interest=null
   if(!flushed&&a.mode!=='tug'&&(shorebird?abs(a.x-x0)<175&&abs(a.y-birds[0].top)<230:a.on===ledge)){
    flushed=true
    if(id==='lanternwood')Climb.encounter(s,x0)
   }
   if(flushed)flight+=dt*(s.calm?.65:1)
   if(flight>5)return
   let nearest=shorebird?270:480
   for(const b of birds){
    const u=b.age=max(0,flight-b.i*.18),i=b.i
    if(shorebird&&u){
     const k=1-exp(-u*5),speed=sand?340+i*26:410
     b.x=b.from+speed*u-32*k
     const rise=sand?115:69,climb=sand?99:54,dy=19*sin(5*u+i)-rise
     b.y=b.top+k*dy-u*climb
     b.angle=clamp(.5+atan2(5*(1-k)*dy+k*95*cos(5*u+i)-climb,speed-160*(1-k))*.55)-.5
     b.z=1-.23*clamp(u*.44);b.alpha=clamp(3-u*1.25)
    }else if(!shorebird&&u){
     const q=clamp(u/(id==='crown'?4.8:3.55))
     b.x=b.from+dir*(1200*q-620)
     b.y=b.top-154-192*q+51*sin(5*q+i)-i*33
     b.angle=atan2(255*cos(5*q+i)-192,1200)
     b.z=(id==='crown'?1.26:id==='starhollow'?.68:.79)*(1-.46*q)
     b.alpha=clamp(q*8)*clamp((1-q)*6)
    }
    const d=hypot(a.x-b.x,a.y-b.y)
    if(b.alpha>.25&&d<nearest&&a.mode!=='tug'){interest=b;nearest=d}
   }
  }
  function draw(g,t,cam){
   for(const b of birds){
    if(!b.alpha||b.y<cam-35||b.y>cam+585)continue
    g.save();g.globalAlpha*=b.alpha
    g.translate(SceneRaster.snap(b.x),SceneRaster.snap(b.y))
    g.scale(dir*b.z,b.z)
    if(shorebird)shore(g,b,time,sand)
    else banking(g,b,id)
    g.restore()
   }
  }
  return {advance,draw,get interest(){return interest}}
 }
 return {flock}
})()
