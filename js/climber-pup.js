// Our little passenger. Keep the carrier on the jacket while the pup looks
// around. All three moving parts come from the original climber painting.
window.ClimberPup=(()=>{
 'use strict'
 const {abs,sin,min,max,exp}=Math,clamp=(n,l=0,r=1)=>max(l,min(r,n))
 const ink='#211017'
 let pieces,source
 function cut(art){
  if(source===art)return
  function part(path){
   const canvas=document.createElement('canvas')
   canvas.width=131;canvas.height=124
   const g=canvas.getContext('2d')
   g.clip(new Path2D(path))
   g.drawImage(art,582,2,131,124,0,0,131,124)
   return canvas
  }
  pieces={
   face:part('M14 45 L17 22 34 0 106 0 96 36 Q95 44 105 54 L106 71 92 79 102 107 89 123 44 105 36 88 36 60 29 47 Z'),
   ear:part('M0 37 L24 37 36 33 Q47 33 47 49 C47 61 60 68 53 83 L47 91 36 101 0 98 Z')
  }
  // Only a sliver of his far ear shows in the source. Mirror the full
  // one behind his head so a gust can lift the whole curl into view.
  const far=pieces.ear.cloneNode(),shade=far.getContext('2d')
  shade.translate(92,38);shade.scale(-.74,.83);shade.drawImage(pieces.ear,-41,-43)
  shade.resetTransform();shade.globalCompositeOperation='source-atop'
  shade.fillStyle='#48151b50';shade.fillRect(0,0,131,124)
  pieces.far=far
  source=art
 }
 // The local actors live in world space. Keep eyes on the same animal
 // when the player reverses, with some slack when it passes overhead.
 const scenes={
  lanternwood:'LanternwoodScene',weepingstair:'WeepingstairScene',
  sleepingstones:'SleepingstonesScene',starhollow:'StarhollowScene',
  windward:'WindwardScene',crown:'CrownScene'
 }
 let still,peek,braced,offset,tilt,flop,lag,blink
 let notice,watch,look,forward,rub,shake,wet,drying,shakingHard
 const smooth=u=>{u=clamp(u);return u*u*(3-2*u)}
 const pulse=(age,duration,fade)=>smooth(age/fade)*smooth((duration-age)/fade)
 function begin(){
  still=peek=braced=offset=tilt=flop=lag=0
  blink=forward=wet=shakingHard=false
  watch=notice=look=rub=shake=0;drying=9
 }
 function advance(dt,s,a){
  const ground=a.mode==='ground',run=clamp(abs(a.vx)/250),drop=clamp(a.vy/540)
  const calm=s.calm,away=a.pup?.out
  still=ground&&run<.05&&!away&&!calm?still+dt:0
  const focus=calm||away?null:window[scenes[s.room]]?.interest
  const dx=focus?focus.x-a.x:0,dy=focus?focus.y-a.y+25:0
  const near=focus&&abs(dx)<(s.room==='crown'?530:395)&&abs(dy)<336
  if(near){
   notice=.42
   look+=(clamp(dy/(72+abs(dx)),-1,1)-look)*(1-exp(-dt*10))
   if(abs(dx)>26)forward=dx*a.face>0
  }else notice=max(0,notice-dt)
  // At rest he gives the pup one scratch. A running start, a slip
  // or a jump interrupts it without holding either control.
  rub=calm||away?0:pulse(still-3.65,2,.42)
  if(away||calm){watch=notice=0;forward=wet=shakingHard=false;drying=9}
  else{
   if(!notice&&watch<.18)forward=false
   if(rub>.05)forward=true
   watch+=((notice>0?1:0)-watch)*(1-exp(-dt*9))
   if(a.mode==='ride'&&s.room==='weepingstair'){wet=true;drying=9}
   else if(wet&&ground){drying=0;wet=false}
   else if(a.mode==='tug'){wet=false;drying=9}
   drying+=dt
  }
  shake=sin(drying*38)*pulse(drying-.09,.56,.16)
  // A double sniff when we pause, then tuck back down against the collar.
  const phase=still%6.8
  peek=calm?0:clamp((phase-1)*4)*clamp((3.3-phase)*2)
  const sniff=peek*max(0,sin((phase-1.23)*12))*clamp((2.3-phase)*4)
  const landing=ground&&a.landed<.24?clamp(1-a.landed/.24)*a.impact:0
  const catchWall=a.mode==='wall'?clamp(1-a.wallTime/.18):0
  braced=max(landing,.6*catchWall,.5*(a.skid||0))
  blink=((a.clock+1)%3.87<.105)||braced>.5||abs(shake)>.27||rub>.72
  const step=ground&&!calm?run*sin(a.stride*Math.PI*5-.8):0
  const alert=max(watch,rub*.65)
  const bob=max(1.9*peek+.7*sniff,alert*(3.9-.9*look))
  const pitch=forward?.56*look*watch-.17*rub:.22*peek+.1*sniff-.5*look*watch
  offset+=((bob+drop-3*braced+.46*step)-offset)*(1-exp(-dt*23))
  tilt+=((pitch-.18*drop-.28*braced+.08*step)-tilt)*(1-exp(-dt*14))
  // While falling, both ears lift away from the cheeks. They trail the
  // head by different amounts and fold in on the rebound.
  const lift=calm?0:drop+.26*run+.23*step-1.5*braced-.32*clamp(-a.vy/420)+.7*(a.crosswind||0)
  flop+=(lift-flop)*(1-exp(-dt*24))
  lag+=(flop-lag)*(1-exp(-dt*14))
  const flick=abs(shake)>.5&&!shakingHard?Math.sign(shake):0
  shakingHard=abs(shake)>.5
  return {rub,flick,watch:forward?watch:0,look,forward}
 }
 function oval(b,x,y,w,h,color){
  b.fillStyle=color;b.beginPath();b.ellipse(x,y,w,h,0,0,Math.PI*2);b.fill()
 }
 function box(b,x,y,w,h,r,fill,line=0){
  b.beginPath();b.roundRect(x,y,w,h,r)
  if(line){b.lineWidth=line;b.strokeStyle=ink;b.stroke()}
  b.fillStyle=fill;b.fill()
 }
 function ear(b,part,x,y,angle){
  b.save();b.translate(x,y);b.rotate(angle);b.drawImage(part,-x,-y);b.restore()
 }
 function paint(b,h,a,art,f,lean){
  cut(art)
  b.save()
  b.translate(-10.8+sin(lean)*6,-13.1+clamp((h.y+23)*.5,-1,3))
  b.rotate(lean*.8)
  box(b,-5.3,-4.3,11.6,11.1,3,'#673923',2.1)
  box(b,-4.6,-3.6,9.8,9.6,2.5,'#94512c')
  box(b,-5.2,-4.2,11.1,4.2,1.9,'#3e211c')
  if(!a.pup?.out){
   b.save()
   // Maintain the overlap with the collar as the nose rises above it.
   // The ears swing a beat after the shake, in opposite directions.
   const perk=max(watch,rub),lift=perk*1.7
   const x=-3.15-peek*.65-1.9*perk+shake*1.45,y=-1.6-offset-f*.65
   // Shoulder blades stay inside the top seam even at full stretch.
   const coat=(u,v,r,c)=>{
    b.beginPath();b.moveTo(x+u,y-2);b.lineTo(v,-2.4)
    b.lineCap='round';b.strokeStyle=c;b.lineWidth=r;b.stroke()
   }
   coat(0,-.35,9.3,ink);coat(0,-.35,7.9,'#753421')
   coat(.55,1.7,3.2,'#b95422');coat(.85,2.4,1.1,'#f4984b')
   b.translate(x,y)
   b.rotate(tilt-lean*.55+shake*.44)
   b.scale(forward?.149:-.149,.149);b.translate(-71,-96)
   ear(b,pieces.far,92,38,-.85*flop-.22*lift+.58*shake)
   b.drawImage(pieces.face,0,0)
   ear(b,pieces.ear,41,43,.7*lag+.23*lift-.65*shake)
   if(blink){
    for(const [x,y] of [[64,50],[87,44]]){
     oval(b,x,y,6,7,'#c1632d')
     b.beginPath();b.moveTo(x-5,y);b.quadraticCurveTo(x,y+4,x+5,y-1)
     b.strokeStyle=ink;b.lineWidth=3;b.stroke()
    }
   }
   b.restore()
  }
  box(b,-5.4,-1.7,11.9,2.6,1.2,'#b6713e',1.3)
  box(b,-1.2,.6,2.7,4.5,.5,'#573022')
  box(b,-1.2,1.6,2.7,1.9,.4,'#f4bf6c')
  if(!a.pup?.out){
   for(const x of [-4.2,2.2]){
    const y=-1.7+braced*.55-.7*watch
    oval(b,x,y-.15,2.27,2.04,ink)
    oval(b,x,y-.27,1.7,1.43,'#a14a1f')
    oval(b,x-.23,y-.8,1.32,.8,'#ffac59')
    for(const dx of [-1.05,0,1.05])oval(b,x+dx,y+.14,.44,.63,'#dd702d')
   }
  }
  b.restore()
 }
 return {begin,advance,paint}
})()
