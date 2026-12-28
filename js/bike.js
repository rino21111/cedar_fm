/* Cedar FM • the old forest road and the inspector's branch.
 * Distance belongs to the road, not to the animation. The bicycle can coast,
 * reverse at any point and find the same flowers, shadows and crossings.
 */
(()=>{
'use strict'
const {min,max,round,floor,sin,cos,PI,abs,hypot}=Math, tau=PI*2
const clamp=(n,a=0,b=1)=>min(b,max(a,n))
const pr=n=>abs(sin(n*97.731+17)*7714.387)%1
const night=s=>s.minute>=1110||s.minute<325
const brass='#e5b065', ivory='#ffebba'
const stopAt=CedarRoad.stops
const targets=[5,7,4]
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
// The signal frame and the bell boxes are painted in whole pixels. Their
// canvases are marked, and everything drawn on one lands on its grid.
const crisp=()=>CedarLift.kit.crisp
function rect(g,x,y,w,h,c){if(g.whole)return crisp().rect(g,x,y,w,h,c);g.fillStyle=c;g.fillRect(x,y,w,h)}
function box(g,x,y,w,h,r,c){if(g.whole)return crisp().box(g,x,y,w,h,r,c);g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function line(g,x,y,u,v,w,c){if(g.whole)return crisp().line(g,x,y,u,v,w,c);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function poly(g,c,...p){if(g.whole)return crisp().poly(g,c,...p);g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill()}
function oval(g,x,y,w,h,c){if(g.whole)return crisp().oval(g,x,y,w,h,c);g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=c;g.fill()}
function ring(g,x,y,r,w,c,a=0,b=tau){if(g.whole)return crisp().arc(g,x,y,r,a+PI/2,b+PI/2,w,c);g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function glow(g,x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
function text(g,s,x,y,size,col=ivory,align='center'){if(g.whole&&align==='center')return crisp().label(g,s,x,y,size,col);g.font='bold '+size+'px Cedar, monospace';g.textAlign=align;g.fillStyle=col;PanelType.legend(g,s,x,y,size)}
// Plain words over the picture, with a dark edge on every side.
function caption(g,s,x,y,size){
 for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5],[0,4]])text(g,s,x+dx,y+dy,size,'#1b1424')
 text(g,s,x,y,size,'#fff4d7')
}
function grad(g,y,h,...cs){if(g.whole)return crisp().grad(g,y,h,...cs);let t=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>t.addColorStop(i/(cs.length-1),c));return t}
function grit(g,w,h,n){for(let i=0;i<n;i++)rect(g,floor(pr(i+3)*w),floor(pr(i+88)*h),1+floor(pr(i)*3),1,i%3?'#ffeca11e':'#25162439')}
function rivet(g,x,y,r=3){oval(g,x,y+1,r+1,r,ink);oval(g,x,y,r,r,'#9c7541');oval(g,x,y-1,r-1,r-1,brass);line(g,x-r+1,y+1,x+r-1,y-1,1,'#56381f')}
function stage(host,aria){
 const root=document.createElement('div'),cv=canvas(1280,720)
 root.className='cedarCycle';root.append(cv);host.append(root)
 cv.tabIndex=0;cv.setAttribute('aria-label',aria);cv.focus({preventScroll:true})
 const g=cv.getContext('2d'),left=document.createElement('div'),right=document.createElement('div')
 left.className=right.className='cycleHand';root.append(left,right)
 let raf=0,last=performance.now(),alive=true
 const clean=[],buttons={},held=new Map(),active=a=>[...held.values()].includes(a)
 function listen(el,k,f){el.addEventListener(k,f);clean.push(()=>el.removeEventListener(k,f))}
 function press(code,key,on){
  const prev=held.get(code)
  held.delete(code)
  if(on)held.set(code,key)
  for(const a of [prev,key])if(buttons[a])buttons[a].setAttribute('aria-pressed',String(active(a)))
 }
 function button(side,name,label,key,down,hold=false){
  const b=document.createElement('button')
  buttons[name]=b
  if(key){const k=document.createElement('kbd');k.textContent=key;b.append(k)}
  b.append(document.createTextNode(label));(side===0?left:side===1?right:root).append(b)
  if(side===2)b.className='cc-stop'
  b.onpointerdown=e=>{
   e.preventDefault();b.setPointerCapture?.(e.pointerId)
   if(hold)press(e.pointerId,name,true)
   down()
  }
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>press(e.pointerId,name,false)
  b.onclick=e=>{if(!e.detail)down()}
  return b
 }
 function point(e){
  const r=cv.getBoundingClientRect()
  return [(e.clientX-r.left)/r.width*panel.w,(e.clientY-r.top)/r.height*panel.h-(panel.lift||0)]
 }
 function reset(){for(const key of held.keys())press(key,null,false)}
 listen(window,'blur',reset)
 listen(document,'visibilitychange',reset)
 function resize(w,h,whole=false){
  const W=root.clientWidth||innerWidth,H=root.clientHeight||innerHeight
  const scale=min(W/w,H/h)
  if(whole){
   // Every dot covers the same whole number of the screen's own.
   const dpr=window.devicePixelRatio||1,n=max(1,floor(scale*dpr/1.2+.35))
   cv.width=round(w*scale*dpr/n);cv.height=round(h*scale*dpr/n)
   cv.style.width=cv.width*n/dpr+'px';cv.style.height=cv.height*n/dpr+'px'
   panel.k=scale*dpr/n;g.whole=true
   g.setTransform(panel.k,0,0,panel.k,0,0);g.imageSmoothingEnabled=false
   panel.w=w;panel.h=h
   return
  }
  cv.style.width=round(w*scale)+'px';cv.style.height=round(h*scale)+'px'
  cv.width=round(w*4/3);cv.height=round(h*4/3)
  g.setTransform(cv.width/w,0,0,cv.height/h,0,0);g.imageSmoothingEnabled=false
  panel.w=w;panel.h=h
 }
 function run(draw){
  function step(now){
   if(!alive)return
   if(!document.hidden){const dt=clamp((now-last)*.001,0,.056);draw(dt)}
   last=now
   if(alive)raf=requestAnimationFrame(step)
  }
  step(performance.now())
 }
 function destroy(){
  alive=false;cancelAnimationFrame(raf);reset()
  for(const f of clean)f()
 }
 // Words painted on the panel itself, spoken for anyone who can't see them.
 let voice
 function say(words){
  if(!voice){voice=document.createElement('output');voice.className='cycleVoice';root.append(voice)}
  voice.textContent=words
 }
 const panel={root,cv,g,press,active,button,listen,resize,run,destroy,point,clean,say}
 return panel
}

// A finely inked steel touring bicycle. The character's head and shirt and
// all dog expressions come from the same cels as the walking scenes.
const ink='#2b1920'
function tyre(g,x,y,r){
 const rim=r-2
 ring(g,x,y,r,5,'#20161e')
 ring(g,x,y,r,2.8,'#4c4140')
 ring(g,x,y,r-.9,1.6,'#d7b083')
 ring(g,x,y,r-.9,.9,'#ffedbb',3.8,5.7)
 ring(g,x,y,rim,.94,'#372b2e')
 ring(g,x,y,r+1.7,.7,'#f7bb79',3.2,5.12)
}
function wheel(g,x,y,r,a,tyres=true){
 if(tyres)tyre(g,x,y,r)
 const rim=r-2
 // Crossed spokes rotate under the static highlights on the gumwalls.
 for(let i=0;i<2;i++){
  g.beginPath()
  for(let j=0;j<10;j++){
   const u=(j*.1+i*.05)*tau+a,h=u+(i?1:-1)
   g.moveTo(x+2*cos(h),y+2*sin(h))
   g.lineTo(x+rim*cos(u),y+rim*sin(u))
  }
  g.strokeStyle=i?'#ddd2b47c':'#3416188c';g.lineWidth=.6;g.stroke()
 }
 if(r>20){
  // Brass valve and one amber reflector make the roll legible at low speed.
  line(g,x+(r-5)*cos(a),y+(r-5)*sin(a),x+rim*cos(a),y+rim*sin(a),1.6,'#493126')
  ring(g,x,y,20,2.5,'#60341e',a+2.96,a+3.28)
  ring(g,x,y,20,1.5,'#fabc55',a+3,a+3.25)
 }
 oval(g,x,y,4,4,ink);oval(g,x,y-1,2.5,2.5,'#cfaf87')
 oval(g,x,y-.6,1.3,1.3,'#665044')
}
function tube(g,x,y,u,v,w=4,base='#ce5719',hi='#ffba44'){
 line(g,x,y,u,v,w+1.9,ink);line(g,x,y,u,v,w,base);line(g,x-.6,y-.7,u-.6,v-.7,w*.31,hi)
}

// Cel pieces use the same scale and clothing as the pedestrian. Cache the
// upright art first. SceneRaster.cel deliberately discards canvas rotation.
const bodies=[],shoes=[],pets=[]
let woven
function texture(g,x,y,w,h){
 // Fixed printed pixels within each rotating panel, no temporal noise.
 if(!woven){
  woven=canvas(32,48);const c=woven.getContext('2d')
  for(let n=0;n<175;n++)rect(c,floor(pr(n+48)*31),floor(pr(n+642)*47),1+floor(pr(n)*3),1+floor(pr(n+61)*2),n%2?'#fff1bf14':'#2912281b')
 }
 g.save();g.imageSmoothingEnabled=true;g.drawImage(woven,x,y,w,h);g.restore()
}
function garment(coat,boots){
 const index=2*Number(coat)+Number(boots)
 if(bodies[index])return bodies[index]
 const c=canvas(200,310),b=c.getContext('2d')
 b.scale(2,2);b.translate(44,145)
 Sprites.person(b,0,0,{pose:'stand',dir:'right',jacket:coat,boots})
 // Repaint only the part of the shirt previously under the arm.
 rect(b,-6,-53,12,16,'#523924')
 rect(b,-5,-50,10,13,'#795435')
 line(b,-6,-39,6,-39,.8,'#483222')
 const tone=coat?'#3a3e23':'#3b3649'
 box(b,-9,-78,15,28,2,tone)
 box(b,-7,-73,8,17,2,coat?'#47492a':'#423d51')
 poly(b,coat?'#30331e':'#322c3c',-8,-69,-7,-58,-1,-54,-6,-55,-7,-51,-10,-52)
 line(b,-7,-50,6,-50,1.1,coat?'#211a15':'#211a26')
 line(b,-8,-54,-3,-53,1,coat?'#636638':'#564963')
 for(let n=0;n<87;n++)rect(b,-8+pr(n+4)*12,-77+pr(n+177)*25,1,.9,n%2?'#1a102344':'#e7bf8117')
 if(coat){
  box(b,-10,-61,12,9,1,'#272113');box(b,-9,-60,10,7,1,'#505032')
  line(b,-9,-58,0,-58,1,'#362914')
  rect(b,-4,-60,1.5,2,'#c5884a')
 }
 return bodies[index]=c
}
function body(g,s,x,y,lean,full=false,nod=.022,blink=false){
 const coat=!!s.jacket,cel=garment(coat,s.boots!==false)
 g.save();g.translate(x,y)
 g.imageSmoothingEnabled=true
 if(full)g.drawImage(cel,0,190,200,120,-44,0,100,60)
 g.rotate(lean)
 g.drawImage(cel,0,112,200,85,-44,-39,100,42.5)
 // Pivot the jaw on the collar, keeping eyes on the road as the back leans.
 g.translate(1,-39)
 poly(g,'#422021',-7,-4,4,-2,4,4,-5,1)
 poly(g,'#db8b52',-6,-4,3,-2,3,3,-4,0)
 g.rotate(nod-lean)
 g.drawImage(cel,0,0,200,112,-45,-56,100,56)
 if(blink){
  const u=coat?9:10.9,v=coat?-15:-14
  box(g,u-3,v-2.7,6,6,2,'#eaa165')
  line(g,u-2.1,v+1,u+1.3,v+1.3,1.25,'#3d1c13')
 }
 g.restore()
}
// Paint each bone in a local frame aligned from its start to its end.
function along(g,x,y,u,v){
 const dx=u-x,dy=v-y,d=max(.01,hypot(dx,dy))
 g.save();g.transform(dy/d,-dx/d,dx/d,dy/d,x,y)
 return d
}
// Draw exposed skin as one contour from the cuff to the wrist or ankle.
// In this frame the forearm or shin points down and the outside of the
// bend is on the right. The crease shifts into the fold as it closes.
function limb(g,x,y,jx,jy,ax,ay,leg,far=false){
 const ux=jx-x,uy=jy-y,dx=ax-jx,dy=ay-jy
 const size=max(.01,hypot(dx,dy)),turn=ux*dy-uy*dx,side=turn<0?-1:1
 const angle=Math.atan2(abs(turn),ux*dx+uy*dy),c=cos(angle),s=sin(angle)
 const skin=far?'#a35b3c':'#e99b63',edge=far?'#703928':'#b25a36'
 const warm=far?'#86432e':'#cf774c',light=far?'#ca8050':'#ffc485'
 const r=leg?4.25:3.64,wrist=leg?3.03:2.72
 const start=-min(leg?13:10,hypot(ux,uy)*.8)
 const top=(t,w)=>[t*s+w*c,t*c-w*s]
 const fold=min(-start-.6,(r-.55)*Math.tan(angle*.5))
 const end=leg?size+1.6:size-2
 g.save();g.transform(side*dy/size,-side*dx/size,dx/size,dy/size,jx,jy)
 const profile=new Path2D()
 profile.moveTo(...top(start,r+1.06))
 profile.bezierCurveTo(...top(start*.55,r+.5),...top(-3,r-.24),...top(0,r))
 // Round only the *outside* of the joint. No stroke crosses the leg.
 profile.arc(0,0,r,-angle,0)
 profile.bezierCurveTo(r,.95,r-.49,2.9,r-.56,4.6)
 profile.quadraticCurveTo(r-.8,end*.64,wrist,end)
 profile.lineTo(-wrist,end)
 // Achilles narrows below the belly of the calf. On the arm the widest
 // point is closer to the elbow, above the taper to the wrist.
 const peak=fold+(end-fold)*(leg?.36:.26),wide=leg?5.18:4.05
 profile.bezierCurveTo(-wrist+.6,end*.75,-wide,peak+4,-wide,peak)
 profile.quadraticCurveTo(-wide,fold+2,-r+.43,fold)
 profile.lineTo(...top(start,-r-1.12))
 profile.closePath()
 g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=2.05;g.stroke(profile)
 g.fillStyle=skin;g.fill(profile);g.clip(profile)
 if(leg){
  // Low reflected amber on the back of the calf, light on the shin.
  poly(g,warm,-8,-1,-1,fold-.8,-1.7,peak,-.65,peak+4,-1.7,end-3,-.6,end,-8,end)
  poly(g,edge,-9,0,-2.8,fold,-3.8,peak,-2.4,peak+4,-2.5,end,-8,end)
  poly(g,light,1.86,4,3.4,2.7,2.85,11,1.51,15,2.1,9)
  line(g,...top(-2,3.2),...top(-.3,3.3),1.18,light)
  // Short diagonal pressure mark at the inside of a bent knee.
  line(g,-r+.6,fold,-r+2.45,fold+.65,.9,warm)
 }else{
  poly(g,warm,...top(start,r+2),...top(1,r+2),r+2,end,wrist-1,end,2,4,1.9,1,...top(-2,2.3),...top(start,2))
  line(g,-2.69,fold+2,-1.89,end-2,.97,light)
  line(g,...top(-6,-2.68),...top(-3,-2.47),.9,light)
 }
 // Warm shadow just below the cloth, attached to the moving hem.
 const cuff=leg?-5.1:-6
 poly(g,'#6c2d2259',...top(start,-7),...top(start,7),...top(cuff,6),...top(cuff+1,-7))
 texture(g,-4,0,7,end)
 g.restore()
}
function grip(g,s,x,y,ux,uy,bend){
 const coat=!!s.jacket
 const shadow=coat?'#242112':'#1e1723',base=coat?'#41472a':'#3a3547',light=coat?'#585d36':'#4b465b'
 const dx=ux-x,dy=uy-y,d=max(1,hypot(dx,dy))
 const drop=Math.sqrt(max(1,19.65**2-d*d/4))
 const ex=bend>10?(x+ux)*.5-4:x+dx*.5-drop*dy/d
 const ey=bend>10?(y+uy)*.5+bend:y+dy*.5+drop*dx/d
 limb(g,x,y,ex,ey,ux,uy,false)
 const l=along(g,x,y,ex,ey)
 const edge=coat?l-1:l*.62
 box(g,-6.7,-5,13.4,edge+6,5,shadow)
 rect(g,-6.8,edge-6,13.5,7,shadow)
 box(g,-5.6,-4,11.2,edge+4,4,base)
 rect(g,-5.7,edge-5,11.3,5,base)
 poly(g,light,-3,-2,1,-3.6,4,-2,5.5,0,5,edge-2,3,edge-4,0,edge-3,1,2)
 line(g,3.5,-1,4,3,.86,coat?'#767340':'#655f75')
 line(g,-4,edge-5,0,edge-3,.8,shadow)
 line(g,-4,edge-2,4,edge-2,.9,light)
 texture(g,-5,-1,10,edge)
 if(coat){
  box(g,-7.4,edge-5,15,7,1.8,shadow)
  box(g,-6.3,edge-4,12.7,5,1,base)
  rect(g,-2,edge-4,7,2,light)
 }
 g.restore()
 // Fingers curl around the grip. Leave the wrist open to the arm.
 g.save();g.translate(ux,uy);if(bend>10)g.scale(-1,1)
 const fist=new Path2D('M-4 -2.9 Q-1 -5 2 -4 L4 -2.8 L4.6 .8 L3.1 3.7 L-1 3.8 L-4 2.4')
 g.lineWidth=1.95;g.strokeStyle=ink;g.stroke(fist)
 g.fillStyle='#c06743';g.fill(fist)
 poly(g,'#e7975e',-5,-2.25,-1,-3.73,2,-3.32,3.74,-1.6,4,1,2.55,2.2,-3,1.22)
 line(g,-2,-2.7,.88,-2.9,1,'#ffc38a')
 for(const k of [-1,.9])line(g,k,.67,k-.24,2.85,.75,'#99442a')
 g.restore()
}
function footwear(far){
 const key=Number(far)
 if(shoes[key])return shoes[key]
 const c=canvas(48,36),b=c.getContext('2d')
 const k=1.3*SceneRaster.scale
 b.setTransform(k,0,0,k,21,32)
 Boots.draw(b,0,0,()=>{})
 b.resetTransform()
 if(far){b.globalCompositeOperation='source-atop';rect(b,0,0,48,36,'#22173155')}
 return shoes[key]=c
}
function leg(g,x,y,px,py,far,angle,boots){
 // The pedal is under the ball of the foot, never under the ankle.
 // Solve hip → knee → ankle using constant femur and tibia lengths.
 const ax=px-6*cos(angle)+6.6*sin(angle),ay=py-6*sin(angle)-6.6*cos(angle)
 const dx=ax-x,dy=ay-y,d=max(.1,hypot(dx,dy))
 const u=24,v=25.5,a=(d*d+u*u-v*v)/(2*d),b=Math.sqrt(max(0,u*u-a*a))
 const kx=x+(a*dx+b*dy)/d,ky=y+(a*dy-b*dx)/d
 const shade=far?'#37231b':'#543519',cloth=far?'#614022':'#826038',lit=far?'#845933':'#a77d44'
 limb(g,x,y,kx,ky,ax,ay,true,far)
 // The trouser seat sits under the jacket. The cut of the thigh and
 // a soft folded edge carry through to the front of the bent knee.
 const thigh=along(g,x,y,kx,ky)
 const hem=thigh-6.25
 const panel=new Path2D()
 panel.moveTo(-7.6,-2)
 panel.bezierCurveTo(-5.5,-7.5,4.9,-7.7,7.2,-2.4)
 panel.quadraticCurveTo(8.7,2.6,6.55,hem-3.3)
 panel.lineTo(6.98,hem-.54)
 panel.quadraticCurveTo(1,hem+1.52,-6.5,hem+.77)
 panel.lineTo(-6.75,hem-1.73)
 panel.bezierCurveTo(-5.5,hem-4.5,-9.7,5,-7.6,-2)
 panel.closePath()
 g.strokeStyle=ink;g.lineWidth=2.16;g.stroke(panel)
 g.fillStyle=shade;g.fill(panel);g.clip(panel)
 poly(g,cloth,-4.3,-5,2,-6,6,-3,8,2,7,hem+1,-3.3,hem+1,-3.8,hem-3,-2,hem-6,-4,hem-5,-3.3,7,-6,5)
 poly(g,lit,-1,-4,3,-4,6,-1,6.8,5,5.5,hem-4.5,4.25,hem-8,2,9,3,6,-1,2)
 poly(g,shade,-6,3,-3,8,1,12,-4,9)
 line(g,-4.4,3.2,-1.75,5.8,.82,lit)
 line(g,-3,8,-.35,9.6,.75,lit)
 line(g,-1,13,2,8,.8,shade)
 line(g,4.9,.5,5.6,4,.84,far?'#9a6c3d':'#c19352')
 g.beginPath();g.moveTo(-7,hem-2);g.quadraticCurveTo(-1,hem-1.34,7,hem-3.8)
 g.lineWidth=1.12;g.strokeStyle=shade;g.stroke()
 line(g,1.4,hem-1.65,6.1,hem-2.3,.8,lit)
 texture(g,-7,-4,14,thigh)
 g.restore()
 g.save();g.translate(px,py);g.rotate(angle)
 g.imageSmoothingEnabled=true
 if(boots)g.drawImage(footwear(far),-28*.61,-30*.61,48*.61,36*.61)
 else{
  const foot=new Path2D('M-9 -6.2 Q-11 -2 -8.7 -.5 Q-6 .9 -3 .25 L7 .2 Q8.6 -1.2 6.5 -2.6 L1 -4 Q-2 -5 -3.4 -7')
  g.lineWidth=2;g.strokeStyle=ink;g.stroke(foot)
  g.fillStyle=far?'#a35b3c':'#e99b63';g.fill(foot)
  poly(g,far?'#743322':'#b75e38',-9,-8,-6,-6,-7.5,-2,-2,-1,4,-.6,-8.1,-.5,-9.2,-2.4)
  line(g,-3,-5.6,1,-3.5,1,far?'#c97b41':'#ffc583')
  line(g,5.1,-2.2,5.4,-.6,.76,'#9d4b2e')
 }
 g.restore()
}
// Bake the stationary steelwork once on transparent layers. The wheels,
// crank, feet and basket passenger can then move at independent cadences.
const frameArt=new Map()
function fixed(g,draw,x,y,w,h){
 let c=frameArt.get(draw)
 if(!c){
  c=canvas(w*2,h*2)
  const b=c.getContext('2d')
  b.setTransform(2,0,0,2,-x*2,-y*2);b.lineCap='round';b.lineJoin='round'
  draw(b)
  frameArt.set(draw,c)
 }
 g.save();g.imageSmoothingEnabled=true;g.drawImage(c,x,y,w,h);g.restore()
}
function rims(g){
 tyre(g,-47,-32,29.5);tyre(g,48,-32,29.5)
 for(const x of [-47,48]){
  ring(g,x,-32,34,3.1,ink,PI*1.04,PI*1.75)
  ring(g,x,-32,34,1.5,'#b4a892',PI*1.04,PI*1.75)
  ring(g,x,-32,34.5,.87,'#fff2c7',PI*1.37,PI*1.65)
 }
}
function steel(g){
 // Sloping top tube, lugged steel forks, chain stays and brake housing.
 tube(g,-47,-32,-14,-54,2);tube(g,-47,-32,-4,-32,2.4)
 tube(g,-4,-32,31,-56,3.8);tube(g,31,-56,48,-32,3)
 tube(g,-14,-54,28,-65,3.3);tube(g,-4,-32,-16,-65,3.3);tube(g,31,-56,27,-68)
 tube(g,-16,-65,-18,-71,2.3,'#907260','#f8d890')
 tube(g,27,-68,23,-82,2.8,'#897160','#f2d8aa')
 tube(g,23,-82,32,-83,2.4,'#9a7458','#edd3a6')
 line(g,29,-57,32,-58,1.35,'#fae3b2')
 line(g,-16,-53,-13,-54,1.2,'#f8d890')
 line(g,13,-61,22,-63,1.3,'#ffedae')
 g.beginPath();g.moveTo(24,-82);g.bezierCurveTo(53,-80,33,-64,36,-51)
 g.lineWidth=1.25;g.strokeStyle='#2e1b21';g.stroke()
 for(const k of [-1,1]){
  line(g,-47,-32+4*k,-4,-32+9*k,2,'#2a1720')
  line(g,-47,-32+4*k,-4,-32+9*k,.87,'#9a8774')
 }
 tube(g,-64,-69,-30,-69,2,'#70574e','#eee0ae')
 for(const x of [-61,-31])line(g,-47,-32,x,-69,1.6,'#473233')
 box(g,-29,-73,24,5,2,ink);box(g,-28,-73,21,3,1.5,'#995328')
 oval(g,-21,-72,8,3,ink);oval(g,-21,-72,7,2,'#934321')
 line(g,-26,-73,-19,-73,.9,'#dd9561')
 rect(g,-67,-70,6,5,ink);rect(g,-67,-69,4,3,'#ca2119');rect(g,-67,-69,2,2,'#ff8f61')
 tube(g,22,-83,32,-83,3,'#5b3623','#c2783c')
 // The basket rests on stays running back to the axle.
 tube(g,45,-33,44,-69,1.3,'#725443','#f1c581')
 tube(g,48,-33,75,-69,1.3,'#725443','#f1c581')
 tube(g,38,-67,77,-67,1.6,'#514039','#dcb67e')
 box(g,37,-90,44,21,4,'#35211b')
 rect(g,39,-89,40,6,'#663c20')
}
function basketFront(g){
 poly(g,ink,36,-88,83,-88,79,-67,40,-67)
 poly(g,'#693c25',38,-86,81,-86,78,-69,41,-69)
 for(let j=0;j<5;j++){
  const x=38.7+j*.56,y=-84+j*3.1,len=41.5-j*1.1
  for(let k=0;k<8;k++){
   const width=len/8
   rect(g,x+width*k,y,width-.2,2.3,(j+k)%2?k<2?'#914d27':'#bd6c2c':k<2?'#ae6229':'#da8d38')
   rect(g,x+width*k+.3,y,width-1,.85,k>2?'#ffd36e8a':'#df8e3387')
  }
 }
 for(const x of [44,72]){
  box(g,x,-87,4.5,18,1,'#37211b');rect(g,x+1,-85,2.4,15,'#884127')
  rect(g,x+1,-82,2.4,2,'#fabc5b')
 }
 tube(g,38,-88,81,-88,2.7,'#945020','#f7b754')
}
function wicker(g,t,signal,empty,lift,wind,age){
 if(!empty){
  // Hear the bell, face it, cock an ear and blink before looking ahead.
  const listen=age<.08?0:age<.21?4:age<.98?3:age<1.1?4:age<1.23?5:age<1.38?4:3
  const pose=signal?listen:t%8.6>7.84?2:t%7.4>6.5?1:0
  if(!pets[pose]){
   const c=pets[pose]=canvas(160,132),ctx=c.getContext('2d')
   ctx.scale(2.5,2.5);ctx.translate(29,49)
   Sprites.dog(ctx,0,0,{pose:pose===3?'tilt':'sit',dir:pose>=3?'down':'right',t:[0,2.4,5.45,0,0,5.7][pose]})
  }
  g.save();g.beginPath();g.rect(33,-135,58,48);g.clip()
  g.translate(pose>=3?60:55,-75+lift);g.rotate(wind)
  g.imageSmoothingEnabled=true
  g.drawImage(pets[pose],-29,-49,64,52.8);g.restore()
 }
 fixed(g,basketFront,33,-92,52,28)
 // Keep both paws hooked over the rim through every shift of weight.
 if(!empty)for(const x of [54,66]){
  oval(g,x,-88,4.1,4,'#3c1911')
  oval(g,x,-89,3.4,3.2,'#a44e22')
  poly(g,'#9c3d12',x-3,-89,x-4,-94,x-2,-96,x+1,-94,x+2,-90)
  rect(g,x-2.6,-94,2,2,'#dc7227')
  oval(g,x+.4,-90,2.8,1.7,'#e78d43');rect(g,x,-92,2,1.3,'#f9b56c')
  rect(g,x-2,-91,1.4,1.4,'#ffd292')
  rect(g,x+2,-89,1.2,1.2,'#f5b671')
  for(const dx of [-1.4,.8])rect(g,x+dx,-88,1,2,'#812e1a')
 }
}
function pedalFoot(g,hip,y,x,yPedal,far,pitch,boots,idle,park){
 // The pedal hinges under the sole and hangs level when unloaded.
 const k=far?clamp((idle-.1)/.9):clamp(idle/.93),ground=k*k*(3-2*k)
 g.save();g.translate(x,yPedal);g.rotate(park?0:pitch*(1-ground))
 box(g,-6.5,-1,13,4,1.35,ink)
 rect(g,-4,.5,8,1.4,far?'#9e572c':'#e8a335')
 g.restore()
 if(park)return
 // At rest straddle the frame, planting the near foot first. The
 // opposing knee can never be trapped against a high stationary crank.
 const toe=far?9:-12,road=far?-2.25:0
 const bx=x+(toe-x)*ground,by=yPedal+(road-(boots?3:3.8)-yPedal)*ground-2.3*sin(PI*k)
 const angle=pitch+((boots?.55:.4)-pitch)*ground
 if(ground>.7){
  g.save();g.globalAlpha*=clamp((ground-.7)/.3)
  oval(g,toe+3,road,9,1.6,'#23112455')
  oval(g,toe+5,road,5.5,.9,'#23112499')
  g.restore()
 }
 leg(g,hip,y,bx,by,far,angle,boots)
}
// Rolling the whole way earns a ribbon of your own for the luggage rack.
function streamer(g,t,pace){
 for(const [dy,len] of [[0,26],[4,20]])for(let i=0;i<len;i++){
  const fall=(1-pace)*i*.8,x=-63-i*(.25+.75*pace),y=-74+dy+fall+sin(i*.3-t*11)*(.4+i*.09)*pace
  rect(g,x,y,1.6,3.6,'#8c1c20');rect(g,x,y+.6,1.6,2,'#ff5a3a')
 }
 rect(g,-65,-77,5,6,'#8c1c20');rect(g,-64,-76,3,3,'#ff7a4a')
}
function rider(g,s,t,phase,spin,light,ding,park=false,motion={}){
 // Local +X always faces forward. Tyre centres (-47, -32) + (48,-32).
 // Spin by distance / 32. Drive the 2:1 gear by distance / 64 when pedalling.
 const power=motion.power??1,idle=motion.idle??0,brake=motion.brake??0,turn=motion.turn??0
 const pace=clamp((motion.velocity??190)/360),feet=s.boots!==false
 const sway=s.calm?0:power*sin(2*phase+.7)
 const breath=s.calm?0:sin(2.15*t)*(.28*idle+.1)
 const rest=idle*idle*(3-2*idle)
 const hip=-16+rest*10.5+brake*(1-rest)*1.25,y=-74+rest*14.8+.34*sway*(1-rest)
 const age=ding&&!s.calm?motion.bellAge??.5:Infinity
 const glance=clamp(age/.21)*clamp((1.38-age)/.33)
 const lean=.29+.056*power+.06*pace-.165*idle-.07*brake+.012*sway+.013*breath+.2*(motion.tuck||0)
 const lift=s.calm?0:.37*sin(t*2.81)+.89*pace*sin(spin*.73+.4)+.39*sway
 const px=-4+12*cos(phase),py=-32+12*sin(phase)
 const pitch=.095-.105*cos(phase)+.085*sin(phase)
 g.save();g.lineCap='round';g.lineJoin='round'
 fixed(g,rims,-82,-70,166,73)
 wheel(g,-47,-32,29.5,spin,false)
 wheel(g,48,-32,29.5,spin+2.17,false)
 // Far crank and foot belong behind the diamond frame.
 tube(g,-4,-32,-8-px,-64-py,1.6,'#725443','#c59d68')
 pedalFoot(g,hip,y,-8-px,-64-py,true,.19-pitch,feet,idle,park)
 fixed(g,steel,-70,-93,156,72)
 if(s.discover.posyPacked&&s.discover.posy?.length)packet(g,s,park?0:lift)
 // Bright links emerge from the chainring on the lower run.
 for(const k of [-1,1])for(let j=0;j<4;j++){
  const f=((j*11-k*phase*(55/tau))%44+44)%44
  rect(g,-47+f,-32+k*(4+f*5/43)-.4,1.75,.86,'#e6c795a4')
 }
 ring(g,-4,-32,9.6,2.6,'#362026');ring(g,-4,-32,9.4,1.2,'#cfaf88')
 for(let i=0;i<5;i++)line(g,-4,-32,-4+9*cos(i*tau/5+phase),-32+9*sin(i*tau/5+phase),1.5,'#9d7f68')
 tube(g,-4,-32,px,py,2.2,'#90725a','#eee1c6')
 if(!park){
  const nod=.027+.025*pace-.053*idle+.09*turn+.096*glance+.005*sway+.02*breath
  body(g,s,hip,y+breath,lean,false,nod,!s.calm&&t%5.73>5.57)
 }
 pedalFoot(g,hip,y,px,py,false,pitch,feet,idle,park)
 if(!park)grip(g,s,hip+30*sin(lean)-1,y+breath-30*cos(lean),23.5,-83,6)
 // Stem bell, lever and folding front basket.
 line(g,24,-79,29,-77,1.5,ink)
 oval(g,31,-87,4,3.3,ink);oval(g,31,-87.5,3,2.3,'#dea040')
 rect(g,30,-89,2,1.4,'#ffed9e')
 const perk=age<.42?sin(PI*age/.42):0
 wicker(g,t,ding||motion.alert,park||motion.dogOut,lift-1.65*perk,s.calm?0:.018*sin(spin*.61)*pace-.06*pace+.084*brake,motion.alert?.5:age)
 if(s.discover.coast?.full)streamer(g,s.calm||park?0:t,park?0:pace)
 if(light){
  glow(g,80,-75,29,'#ffc652a1');poly(g,'#ffdd7231',82,-75,240,-40,287,11,180,9)
  glow(g,-66,-67,10,'#ff4f2777')
 }
 oval(g,80,-75,4,5,ink);oval(g,82,-75,2,3,light?'#fffac2':'#ded1b4')
 g.restore()
}

// Keep the grain, hardware and paint chips on the road pixel grid. Long
// rails and catenaries move independently of the short cached pieces.
function roadCel(key,w,h,paint){
 if(!frameArt.has(key)){
  const sprite=canvas(round(w*4/3),round(h*4/3)),b=sprite.getContext('2d')
  b.scale(sprite.width/w,sprite.height/h)
  paint(b)
  frameArt.set(key,sprite)
 }
 return frameArt.get(key)
}
function pole(g,x,y,n,step,rise=0){
 const h=round(288+pr(n)*68),y2=round(288+pr(n+1)*68)-rise
 g.save();g.translate(x,y-h)
 for(let i=0;i<3;i++){
  const a=-32+i*39
  g.beginPath();g.moveTo(a,0);g.quadraticCurveTo(step/2+a,87+(h-y2)*.5,step+a,h-y2)
  g.lineWidth=i===0?2:1.3;g.strokeStyle='#191b27d4';g.stroke()
 }
 const width=126,height=369
 const pole=roadCel('pole'+n,width,height,c=>{
  c.translate(54,6)
  for(let i=0;i<3;i++){
   const a=-32+i*39
   rect(c,a-2,0,4,14,'#342322')
   for(let j=0;j<3;j++){
    const b=j*3
    rect(c,a-5,b,10,3.5,'#19232b');rect(c,a-4,b,8,1.8,'#467568')
    rect(c,a-3,b,3,1.4,'#cedfc4')
   }
   rect(c,a-2,-1,4,1,'#403523')
  }
  rect(c,-8,-4,17,h+5,'#302128');rect(c,-6,-2,12,h,'#774329')
  rect(c,4,-2,2,h,'#e49450');rect(c,-6,-2,2,h,'#3f2924')
  rect(c,-5,-3,10,1.6,'#fdd58c')
  for(let j=0;j<100;j++){
   const u=-6+floor(pr(j+n)*12),v=6+floor(pr(j+n*2)*(h-27))
   rect(c,u,v,1,5+21*pr(j+4),j%2?'#e4965461':'#30232b6e')
   if(j%7===1)rect(c,u-1,v+4,1,7,'#3c171cb3')
  }
  for(const k of [-1,1])tube(c,2,40,k*27,18,2,'#61432b','#c79252')
  tube(c,-44,14,58,14,7,'#75432a','#d5924a')
  for(let j=0;j<34;j++)rect(c,-43+pr(j)*94,11+pr(j+2)*6,1+pr(j*7)*6,.8,j%2?'#f0a853a9':'#28101697')
  for(const u of [-38,-24,0,27,52])rivet(c,u,14,1.7)
  for(const z of [20,66,212]){
   rect(c,-8,z,17,4,'#251b21');rect(c,-7,z,16,1,'#9e8a6c');rect(c,2,z,2,1,'#dfc497')
  }
  if(n%3===1){
   // Ribbed oil tank, bail, high-tension bushings and a jumper.
   line(c,-22,50,-33,5,1.4,ink)
   c.beginPath();c.moveTo(-12,47);c.quadraticCurveTo(9,38,5,23)
   c.strokeStyle=ink;c.lineWidth=1.6;c.stroke()
   for(const u of [-26,-13]){
    rect(c,u-1.5,42,3,12,'#312122')
    for(let j=0;j<3;j++){
     rect(c,u-3,44+j*2.5,6,2.3,'#39231f');rect(c,u-2,44+j*2.5,4,.9,'#d09763')
    }
   }
   const steel=c.createLinearGradient(-34,0,-7,0)
   for(const [at,col] of [[0,'#504a46'],[.21,'#aba98f'],[.43,'#79817b'],[.75,'#545858'],[1,'#343338']])steel.addColorStop(at,col)
   box(c,-35,52,29,54,4,'#242831');box(c,-34,54,26,49,2,steel)
   for(const z of [52,62,91,101]){
    rect(c,-36,z,31,4,'#302a30');rect(c,-35,z,30,2.6,steel)
    rect(c,-33,z,18,.9,'#ddd9b7');rect(c,-30,z,4,1.8,'#fff4cb')
   }
   for(let j=0;j<7;j++){
    rect(c,-32+j*3.3,66,1.4,22,'#1e223789')
    rect(c,-31+j*3.3,67,.9,20,'#d4c69c81')
   }
   rect(c,-32,72,12,8,'#383039');rect(c,-31,73,10,6,'#e3aa48')
   poly(c,ink,-27,74,-24,74,-27,76,-25,76,-28,79,-27,77,-29,77)
   for(let j=0;j<25;j++)rect(c,-34+pr(j*3)*21,55+pr(j)*46,1.3,pr(j+6)*4,'#813c2577')
  }
 })
 g.drawImage(pole,-54,-6,width,height)
 g.restore()
}
function tracks(g,start,w,x,y=428){
 rect(g,0,y-17,w,43,'#220f244a')
 for(let j=floor((start-x-45)/31);j<(start+w-x+40)/31;j++){
  const p=SceneRaster.snap(x+j*31-start),n=abs(j)%7
  const cel=roadCel('sleeper'+n,39,51,c=>{
   c.translate(19,21)
   poly(c,'#23131d8c',-9,-17,9,-17,12,24,-19,26)
   poly(c,'#332026',-7,-18,8,-18,14,24,-13,24)
   poly(c,'#754123',-6,-17,7,-17,12,21,-11,21)
   poly(c,'#a05a2c',-6,-17,2,-17,5,20,-11,20)
   line(c,-5,-14,-10,18,1.6,'#c78642')
   for(let i=0;i<34;i++){
    const a=pr(i+n*33)*12-6,b=pr(i+4)*33-16
    line(c,a,b,a+a*.04,b+pr(i+9)*6,.9,i%3?'#2a131e78':'#e58c4380')
   }
   for(const b of [-12,11]){
    rect(c,-8,b-2,17,10,'#301922');rect(c,-7,b-1,15,8,'#6f5850')
    for(const a of [-6,5])rect(c,a,b-1,2,1.4,'#ebc077')
   }
   rect(c,-10,20,20,1,'#db8c47');rect(c,-4,20,1,2,'#381a1a')
  })
  g.drawImage(cel,p-19,y-21,39,51)
 }
 for(const h of [y-12,y+11]){
  rect(g,0,h,w,7,ink);rect(g,0,h+1,w,4,'#755142');rect(g,0,h,w,1.9,'#e4b779')
  rect(g,0,h,w,.85,'#ffe3a2');rect(g,0,h+4,w,1,'#523438')
  for(let j=floor((start-x-94)/93);j<(start+w-x+20)/93;j++){
   const a=SceneRaster.snap(x+93*j-start)
   rect(g,a+21,h,27,.9,'#fff3b3')
   if(j%3)continue
   rect(g,a-4,h+1,11,5,'#332128');rect(g,a-3,h+2,9,3,'#93614b')
   rect(g,a-2,h+2,2,1,'#efd091');rect(g,a+3,h+2,2,1,'#efd091')
  }
 }
}
function gate(g,i){
 g.translate(114,-173)
 // Cast-iron signal standards stand behind the rails, with feet bolted
 // to separate sleepers. The numbered brass slip is held in two clips.
 const iron='#171a20'
 for(const k of [-1,1]){
  const x=k*98
  oval(g,x-6,393,18,3,'#1a102277')
  rect(g,x-5,286,10,106,ink)
  for(let j=0;j<4;j++){
   const y=302+j*22
   rect(g,x-3.5,y,7,22,j%2?'#b0391e':'#d0ae71')
   rect(g,x-2.5,y,2.1,21,j%2?'#ff7642':'#fff3c4')
   rect(g,x+2,y,1.5,22,j%2?'#622126':'#8a6958')
   rect(g,x-3,y,7,1,'#40192397')
   for(let z=1;z<10;z++)rect(g,x-3+pr(z+5)*5,y+pr(z+j)*19,1,2,z%2?'#f1cd9266':'#400d0f55')
  }
  rect(g,x-10,388,20,6,iron);rect(g,x-9,388,18,1.5,'#a47246')
  rect(g,x-6,379,12,11,iron);rect(g,x-5,380,9,8,'#5a4e3a')
  rect(g,x-4,380,2,7,'#9c8554');rivet(g,x,384,1.9)
  line(g,x,331,x-k*33,295,5,ink);line(g,x,331,x-k*33,295,2.4,'#8c6939')
  rivet(g,x,330,2.4)
 }
 rect(g,-99,283,198,15,'#25171c');rect(g,-97,284,194,11,'#b36522')
 rect(g,-97,284,194,3,'#edb353');rect(g,-97,284,194,1,'#ffdc77')
 rect(g,-98,293,196,1.6,'#743e1c')
 for(let j=0;j<76;j++)rect(g,-92+pr(j)*180,284+pr(j+6)*10,1+pr(j+3)*6,.87,j%3?'#4f171573':'#fff5bc58')
 for(const a of [-74,-61,61,74])rivet(g,a,290,2.4)
 // Raised on two straps, so the reading clears his head when he stops here.
 for(const x of [-34,28]){rect(g,x,250,8,38,iron);rect(g,x+1,250,5,37,'#8a683b');rect(g,x+1,250,1.5,37,'#edba70');rivet(g,x+3.5,288,1.8)}
 g.save();g.translate(0,-58)
 box(g,-53,237,106,76,4,iron);box(g,-52,238,104,72,4,'#8a683b')
 box(g,-51,239,102,70,4,'#edba70');box(g,-50,240,100,68,3,'#18302b')
 box(g,-47,243,94,62,2,grad(g,243,62,'#38544b','#244943','#182d2a'))
 for(let j=0;j<112;j++)rect(g,-46+pr(j)*88,244+pr(j+33)*59,1+pr(j+6)*4,1,j%3?'#25172450':'#b5e5bf32')
 rect(g,-47,243,94,1,'#152128');rect(g,-48,305,96,1,'#6a7760')
 box(g,-5,248,44,53,2,'#110f19');rect(g,-3,250,40,47,'#a26b31')
 rect(g,-2,251,38,44,grad(g,250,43,'#ffe49c','#e6ac4a','#f8cc73'))
 rect(g,-2,251,38,1,'#fff8c9');rect(g,0,291,35,1,'#b48239')
 for(const y of [248,295]){
  for(const x of [1,27]){
   rect(g,x,y,7,5,ink);rect(g,x+1,y,4,3,'#807465')
   rect(g,x+2,y,2,3,'#ccc291')
  }
 }
 for(const a of [-44,43])for(const b of [247,301])rivet(g,a,b,2)
 text(g,'ABC'[i],-26,285,27,'#120f1b');text(g,'ABC'[i],-26,284,27)
 // The five on the slip needs a flat top and stem. Cedar's rounded
 // numeral looks very close to an S on the small brass plates.
 for(const offset of [1,0]){
  const paint=offset?'#ffe797':'#401d1b'
  if(targets[i]===5){
   rect(g,10,262+offset,15,4,paint);rect(g,10,266+offset,4,7,paint)
   rect(g,14,270+offset,8,4,paint);rect(g,21,272+offset,4,9,paint)
   rect(g,11,279+offset,12,4,paint);rect(g,9,277+offset,4,4,paint)
  }else text(g,String(targets[i]),17,283+offset,27,paint)
 }
 g.restore()
 for(const k of [-1,1]){
  const x=k*98
  oval(g,x,284,13,13,iron);oval(g,x,283,11.4,11.3,'#705031');oval(g,x,284,10,10,'#271a1d')
  rect(g,x-9,270,18,3,iron);rect(g,x-7,270,14,1,'#c8a76d')
 }
}
function landscape(g,q,s,t,w,hand=false){
 const X=q.x,at=n=>round(n-q.pos+X)
 CedarRoad.scenery(g,q,s,t,w,hand,{pole,trestle(c){
  if(hand||!s.discover.nightLine)return
  const x=SceneRaster.snap(c*.36-w/2)
  const tx=round(trainPosition(t)-x)
  q.trainX=tx
  const y=292
  for(let j=floor(x/130)-1;j<floor((w+x)/130)+2;j++){
   const u=round(130*j-x)
   tube(g,u,y,u-9,y+86,6,'#523e38','#917058')
   tube(g,u+19,y,u+25,y+86,6,'#523e38','#947557')
   for(let k of [-1,1])line(g,u+9+k*48,y+5,u+9-k*48,y+61,4,'#47302b')
   rect(g,u-11,y,44,8,'#583e32')
  }
  rect(g,0,y,w,6,'#352722');rect(g,0,y,w,2,'#dab781')
  if(tx>-210&&tx<w+350){miniTrain(g,tx,y-37);if(WeatherArt.hour(s).night>.02)carriages.watch(g,tx,y-37)}
 }})
 if(hand){
  tracks(g,q.pos,w,X,422)
  for(let i=0;i<3;i++){
   const a=at((i+1)*835)
   if(a<-190||a>w+220)continue
   const done=i<q.stamps,close=abs(a-X)<=97
   for(let j=-3;j<=3;j++){
    rect(g,a+j*27-13,440,25,10,j%2?'#412520':'#efbb4e')
    const u=a+j*27-13
    rect(g,u,439,25,2,'#fdd681');rect(g,u,448,25,2,j%2?'#2a1519':'#985321')
    for(let z=0;z<12;z++)rect(g,u+pr(j+z)*22,441+pr(z*2)*7,1+pr(z)*4,1,j%2?'#bd7b406a':'#88401c67')
    for(const k of [3,20]){
     rect(g,u+k,442,2,3,'#180f18');rect(g,u+k,442,1.6,1.5,'#e2ab52')
    }
   }
   const signal=roadCel('checkpoint'+i,228,226,b=>gate(b,i))
   g.drawImage(signal,a-114,173,228,226)
   lenses(g,a,done,close)
  }
 }
}
function lenses(g,a,done,close,reach=24){
 for(const k of [-1,1]){
  const col=done?'#6ef59f':close?'#ff693c':'#ffd266',u=a+k*98
  oval(g,u,284,8.7,8.7,col);oval(g,u,287,7.3,5.5,'#9329194a')
  oval(g,u-2,281,4.3,2.8,'#ffffceaa');rect(g,u-5,279,3,2,'#fff7d6')
  glow(g,u,284,reach,col+'93')
 }
}
// The post lamps burn through the night. Lit again above its shade, less
// the handcar, which passes in front of them.
let burning
// A clear sheet the size of the view, in the same coordinates.
function overlay(g){
 burning??=canvas(1,1).getContext('2d')
 const c=burning.canvas,{width,height}=g.canvas
 if(c.width!==width||c.height!==height){c.width=width;c.height=height}
 burning.setTransform(1,0,0,1,0,0);burning.clearRect(0,0,width,height)
 burning.setTransform(g.getTransform())
 return c
}
// The night wash falls on everything alike. Give whoever is riding some of
// their own colour back, as they keep it on foot. Most of all at dusk,
// before the lamps are any use. A wet day greys them less than the hills.
const own=s=>{const {night:u,rain}=WeatherArt.hour(s);return .42*min(1,2*u)+.2*sin(PI*u)+.42*rain}
function moonlit(g,s,car){
 if(own(s)<.01)return
 const c=overlay(g)
 burning.save();car(burning);burning.restore()
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=own(s)
 g.drawImage(c,0,0);g.restore()
}
function nightLenses(g,q,s,w,car){
 const dark=WeatherArt.hour(s).night
 if(dark<.02)return
 for(let i=0;i<3;i++){
  const a=round((i+1)*835-q.pos+q.x)
  if(a<-170||a>w+170)continue
  const c=overlay(g)
  burning.save()
  lenses(burning,a,i<q.stamps,abs(a-q.x)<=97,48)
  burning.globalCompositeOperation='destination-out'
  car(burning)
  burning.restore()
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=dark
  g.drawImage(c,0,0);g.restore()
 }
}
function callBack(s,volume=1){
 const c=Sound.ctx,bus=Sound.effectsBus
 if(!c||!bus||s.muted||!s.fx||document.hidden)return
 const at=c.currentTime+.025
 for(const [wait,duration,hz] of [[0,.25,585],[.36,.56,440],[.89,.38,437]]){
  for(const [ratio,gain] of [[1,1],[1.19,.41],[2,.09]]){
   const v=c.createGain(),o=c.createOscillator(),start=at+wait
   const level=.038*volume*gain*(wait>.8?.19:1)
   o.frequency.setValueAtTime(hz*ratio*.978,start)
   o.frequency.linearRampToValueAtTime(hz*ratio,start+.06)
   o.frequency.linearRampToValueAtTime(hz*ratio*.973,start+duration)
   v.gain.setValueAtTime(0,start)
   v.gain.linearRampToValueAtTime(level,start+.048)
   v.gain.setValueAtTime(level*.86,start+duration*.72)
   v.gain.exponentialRampToValueAtTime(.0001,start+duration+.23)
   o.connect(v);v.connect(bus)
   o.onended=()=>{o.disconnect();v.disconnect()}
   o.start(start);o.stop(start+duration+.25)
  }
 }
}
const trainPosition=t=>t%36*354-1710
// Hollow Halt's green sleeper has pinstriping, curtained amber windows,
// a clerestory roof, steps below each door and a pair of short bogies.
function miniTrain(g,x,y){
 const train=roadCel('sleeperTrain',390,45,c=>{
  c.translate(259,5)
  rect(c,-251,25,370,4,'#211925')
  for(let j=0;j<3;j++){
   c.save();c.translate(-128*j,0)
   box(c,0,0,126,32,3,ink)
   for(const u of [11,93]){
    for(const a of [u,u+14]){
     oval(c,a,33,4.6,4.6,'#171726');oval(c,a,32.5,3.6,3.6,'#805439')
     oval(c,a,32.5,2.8,2.8,'#35212b');rect(c,a-1,32,2,1,'#d3a267')
    }
    rect(c,u-3,30,20,3,'#37252c');rect(c,u-2,30,17,.8,'#a46847')
   }
   rect(c,1,4,124,24,grad(c,4,24,'#122524','#2b5745','#153b31'))
   box(c,0,0,126,6,2,grad(c,0,6,'#311f24','#aaa390','#434453','#35232a'))
   rect(c,4,5,117,1,'#e2b364')
   for(const u of [17,48,80,108]){
    rect(c,u,-2,5,2.5,'#29202a');rect(c,u,-2,4,1,'#bc9e71')
    rect(c,u+2,1,1,4,'#423033')
   }
   for(const b of [6,20,26])rect(c,2,b,122,1,b===6?'#c68b4c':'#c18a43')
   for(let k=0;k<6;k++){
    const a=5+k*16+(k>2?21:0)
    box(c,a,7,15,13,1.9,'#cf964d')
    box(c,a+1,8,13,11,1.5,'#441d21')
    rect(c,a+2,9,11,8,'#923c1c')
    const shut=(j*6+k)%5===2,lit=(j+k)%3
    rect(c,a+4,10,7,7,lit?'#ef8636':'#9e4923')
    if(shut)rect(c,a+3,9,10,9,'#71221b')
    else if(lit){
     poly(c,'#ffe188',a+6,12,a+9,12,a+11,16,a+4,16)
     rect(c,a+6,13,2.8,2.5,'#fff3bc')
    }
    rect(c,a+2,11,11,1,'#9b4f24');rect(c,a+7,8,1,4,'#633520')
    poly(c,'#5f161c',a+1,9,a+6,9,a+3,14,a+5,18,a+1,18)
    poly(c,'#75191b',a+13,9,a+10,9,a+12,14,a+10,18,a+13,18)
    rect(c,a+3,9,1,3,'#d1592c');rect(c,a+11,10,1,3,'#af3825')
    rect(c,a+2,17,11,1,'#3f1d24')
   }
   box(c,54,3,18,26,3,'#a57742');box(c,55,4,16,25,3,'#261421')
   rect(c,57,6,12,21,'#722f1c');rect(c,58,7,10,11,'#d67e2e')
   rect(c,59,8,8,8,'#ffb946');rect(c,61,10,5,5,'#ffefad')
   rect(c,62,7,1,10,'#95512e');rect(c,59,20,7,4,'#461821')
   for(const a of [54,71]){
    rect(c,a,8,1,18,'#fdc55c');rect(c,a-1,10,3,3,'#ffdd72')
   }
   rect(c,54,27,18,7,'#2a1a1d')
   for(const b of [27,30,33])rect(c,55,b,16,1,'#d08b45')
   for(let i=0;i<39;i++)rect(c,1+pr(i+5)*120,21+pr(i)*5,1+pr(i+7)*6,1,i%3?'#fff19b23':'#031d28a8')
   c.restore()
  }
 })
 g.drawImage(train,x-259,y-5,390,45)
 glow(g,x+124,y+14,27,'#ffae3484');oval(g,x+124,y+14,3,3,'#fff7af')
}
// The sleeper's windows burn through the night. They are lit again above
// its shade, except where a trunk, fern or fence was painted in front:
// anything that changed since the train went by hides them.
const carriages=(()=>{
 let seen,now,glass,at
 const pane=(w,h)=>canvas(w,h).getContext('2d')
 function watch(g,x,y){
  const m=g.getTransform(),W=round(425*m.a),H=round(66*m.d)
  if(!seen||seen.canvas.width!==W||seen.canvas.height!==H){
   seen=pane(W,H);now=pane(W,H);glass=pane(W,H)
   glass.fillStyle='#000';glass.fillRect(0,0,W,H);glass.scale(W/425,H/66);glass.translate(265,15)
   const windows=new Path2D,bright=[]
   for(let j=0;j<3;j++){
    for(let k=0;k<6;k++){
     const a=5+k*16+(k>2?21:0)-128*j
     if((j*6+k)%5===2||!((j+k)%3))continue
     windows.rect(a+2,9,11,8);bright.push(a+7.5)
    }
    windows.rect(58-128*j,7,10,11);bright.push(63-128*j)
   }
   glass.save();glass.clip(windows)
   glass.drawImage(frameArt.get('sleeperTrain'),-259,-5,390,45)
   glass.restore()
   for(const u of bright)glow(glass,u,13,15,'#ff9a3638')
   glow(glass,124,14,27,'#ffae3484');oval(glass,124,14,3,3,'#fff7af')
  }
  at=[round((x-265)*m.a+m.e),round((y-15)*m.d+m.f)]
  seen.globalCompositeOperation='copy'
  seen.drawImage(g.canvas,...at,W,H,0,0,W,H)
 }
 // Take away whatever still matches, before the shade goes on.
 function hide(g){
  if(!at)return
  const {width:W,height:H}=now.canvas
  now.globalCompositeOperation='copy'
  now.drawImage(g.canvas,...at,W,H,0,0,W,H)
  now.globalCompositeOperation='difference';now.drawImage(seen.canvas,0,0)
  now.globalCompositeOperation='saturation';now.fillStyle='#808080';now.fillRect(0,0,W,H)
  now.globalCompositeOperation='lighter'
  for(let i=0;i<4;i++)now.drawImage(now.canvas,0,0)
  now.globalCompositeOperation='difference';now.fillStyle='#fff';now.fillRect(0,0,W,H)
  now.globalCompositeOperation='multiply';now.drawImage(glass.canvas,0,0)
 }
 function light(g,amount){
  if(!at)return
  g.save();g.setTransform(1,0,0,1,0,0)
  g.globalCompositeOperation='screen';g.globalAlpha=amount
  g.drawImage(now.canvas,...at);g.restore()
  at=null
 }
 return {watch,hide,light}
})()
function weather(g,w,s,t,q){
 const top=q.upper||0,h=540+top+(q.lower||0)
 carriages.hide(g)
 WeatherArt.grade(g,0,-top,w,h,s)
 carriages.light(g,WeatherArt.hour(s).night)
}
function rainfall(g,w,s,t,q,speed=q.speed){
 if(s.rain<=.05||s.calm)return
 const top=q.upper||0,h=540+top+(q.lower||0),cam=q.cam??q.pos
 g.save();g.globalAlpha=s.rain
 // Each drop has a continuous wind drift. Riding into the rain
 // changes its apparent slant, with less drift on the far shore.
 for(let i=0;i<w*h/4200;i++){
  const k=.46+pr(i+493)*.68
  const x=(pr(i+141)*(w+64)-(cam+145*t)*k)%(w+64)
  const u=(x<0?x+w+64:x)-32,y=(pr(i+819)*(h+30)+t*540*k)%(h+30)-top-15
  line(g,u,y,u-(speed+145)*.028*k,y+15*k,1,'#c4e6ff6d')
 }
 g.restore()
}
// One small light map in lamp coordinates. The lens spreads light
// gradually, with the brightest reflection where it strikes the road.
let beam
function headlamp(g,wet){
 if(!beam){
  beam=canvas(260,114)
  const pen=beam.getContext('2d')
  for(let x=0;x<260;x++){
   const center=8+x*.50,width=3+x*.295
   const light=grad(pen,center-width,2*width,'#ffc46b00','#ffcf7d24','#fff2b987','#ffcb6562','#ffc05f00')
   pen.globalAlpha=(1-x/260)**1.32
   rect(pen,x,0,1,114,light)
  }
 }
 g.drawImage(beam,81,-83)
 g.save();g.translate(230,1);g.scale(1,.168)
 glow(g,0,0,116,wet?'#ffe79984':'#ffce6961')
 g.restore()
 glow(g,81,-75,35,'#ffc044c5')
 oval(g,82,-75,3,4,'#fffbc9');glow(g,-65,-68,11,'#ff3b278f')
}
function resizeRoad(P){
 const size=()=>{
  const aspect=P.root.clientWidth/P.root.clientHeight||16/9
  const ride=['riding','railing'].some(c=>P.root.classList.contains(c))
  // An upright phone steps back far enough to see what is coming.
  const w=round(clamp(aspect*540,ride?520:400,1300))
  const h=ride?round(clamp(w/aspect,540,1160)):540
  P.lift=round((h-540)*.56)
  P.resize(w,h)
 }
 P.listen(window,'resize',size);size()
}
function boardRide(s,api){
 const origin=s.room,disc=s.discover
 // Service affects rolling and acceleration, never the route, posted
 // stops or top speed. An untouched bicycle keeps its original handling.
 const tune=window.BikeStand?.bonus?.(s)||{drive:0,coast:0,brake:0}
 if(disc.railSignal&&s.shedArt==='refined')Scene.load('workshop')
 Scene.load?.('wildlife')
 api.show('Old forest road',host=>{
  const P=stage(host,'Hold left or right to pedal. Let go to roll. Up and down steer across the road. Space brakes, B rings the bell. Tap an arrow sign to follow it. Tap a building or press Enter to park.')
  const {g,cv,button,listen,press,active}=P
  P.root.classList.add('riding')
  resizeRoad(P)
  let t=0,locked=false,ding=-8,echo=-8,spin=0,crank=.43,lastBird=stopAt[origin]
  let selected='',aim='',sniffed=false,railNoise=-20,parkTime=0,turnTime=0,stepDir=0,coast=0
  const initial=origin==='halt'?-1:origin==='yard'?1:disc.roadDir===-1?-1:1
  const q={x:0,pos:stopAt[origin],dir:initial,speed:0,cam:stopAt[origin],hits:[],line:0,look:initial,eye:CedarRoad.height(stopAt[origin])}
  const motion={power:0,idle:1,velocity:0,turn:0,brake:0,tuck:0,dogOut:false,alert:false}
  const records=disc.coast||{},crest=CedarRoad.crest
  let want=0,steering=0,steerFor=0,run=null,arrived=false,splashed=null,grade=0
  let parkAt=q.pos
  // Keep the bike's direction keys in step with the player's walking
  // preferences. Physical arrows and the space bar always work.
  const bindings=s.keys||{left:'a',right:'d',down:'s',use:'e'}
  const leaves=[], buffer=canvas(300,264),ink=buffer.getContext('2d')
  ink.imageSmoothingEnabled=false
  const camera=w=>clamp(q.cam,.185*w,stopAt.halt-.185*w)
  let view=P.w
  q.cam=camera(view);q.x=SceneRaster.snap(view*.5+q.pos-q.cam)
  const controls={[bindings.left]:'left',[bindings.right]:'right',[bindings.up||'w']:'up',[bindings.down]:'down',arrowright:'right',arrowleft:'left',arrowup:'up',arrowdown:'down',' ':'brake'}
  const towards=(n,b,delta)=>n+clamp(b-n,-delta,delta)
  const current=()=>{
   for(const id of ['yard','shed','meadow','halt']){
    if(id==='meadow'&&!disc.bellPath)continue
    if(abs(q.pos-stopAt[id])<min(321,P.w*.48+62))return id
   }
   return ''
  }
  function finish(k){
   if(locked||!k)return
   endRun(k)
   locked=true;api.fx('slide',.5)
   disc.roadDir=q.dir
   if(k===origin)api.close()
   else if(k==='yard')api.go('yard',311,329,'down')
   else api.go(k)
  }
  function choose(id){
   if(!id||locked)return
   if(id==='meadow'&&!disc.bellPath){bell();return}
   // The gate is a stretch of road. If we are already alongside
   // the sign, roll the last few feet to a stop without a U-turn.
   const mark=stopAt[id],gap=(mark-q.pos)*q.dir
   if(abs(gap)<65&&abs(q.speed)<45){finish(id);return}
   const runout=q.speed*q.speed/(2*650)
   const local=gap<=runout&&runout-gap<=min(167,P.w*.33)
   parkAt=local?clamp(q.pos+q.dir*runout,0,stopAt.halt):mark
   if(local&&abs(q.speed)<15){finish(id);return}
   endRun();aim=id;coast=0;parkTime=0;arrived=false
   api.fx('peg',.46)
  }
  // A caption for the moment, not a panel to read. It never takes a tap.
  const note=document.createElement('p')
  note.className='cc-note';note.setAttribute('role','status');P.root.append(note)
  let noteUntil=0,tip=''
  function say(words,time=3.2,id=''){
   note.textContent=words;note.classList.add('on');noteUntil=t+time;tip=id
  }
  // Each control is explained once, at the moment it first helps.
  const learned=disc.rideTips??={},shown={}
  const touch=window.matchMedia?.('(pointer:coarse)').matches
  function teach(id,words){
   if(learned[id]||noteUntil||aim||(shown[id]||0)>1)return
   shown[id]=(shown[id]||0)+1
   say(words,5,id)
  }
  function learn(id){
   if(!learned[id]){learned[id]=1;if(tip===id)noteUntil=Math.min(noteUntil,t)}
  }
  // From the lookout, count how far the bike rolls before the next pedal
  // stroke. The board is a few lengths wide, so the release can be loose.
  const farthest=dir=>records[dir===1?'east':'west']||0
  function endRun(place){
   if(!run)return
   const {dir,best}=run,end=dir===1?stopAt.halt:0
   const far=round(abs(q.pos-crest)),whole=abs(q.pos-end)<120
   run=null;q.passed=null
   if(far<=max(120,best)&&!(whole&&!records.full))return
   disc.coast=records
   records[dir===1?'east':'west']=max(far,best)
   if(whole)records.full=true
   api.fx('chime',.6);api.fx('yip',.5);api.save()
   const words=whole?'You rolled all the way from the lookout.':'Your best roll yet: '+round(far/10)+' metres'
   if(place)api.toast?.(words,3600)
   else say(words,4.4)
  }
  function roll(){
   if(!run){
    const past=(q.pos-crest)*q.dir
    if(past>=-60&&past<450&&!aim&&t>=coast&&!active('left')&&!active('right')&&abs(q.speed)>60)
    {run={dir:q.dir,best:farthest(q.dir),passed:0};learn('roll')}
    return
   }
   const far=(q.pos-crest)*run.dir
   const marks=[...CedarRoad.elders[run.dir],...(run.best>120?[[run.best,'']]:[])].sort((a,b)=>a[0]-b[0])
   while(run.passed<marks.length&&far>marks[run.passed][0]){
    const [at,year]=marks[run.passed++]
    q.passed=crest+run.dir*at
    api.fx('chime',.42)
    if(!year){api.fx('yip',.5);say('Past your own ribbon.',2.4)}
    else if(run.passed===marks.length||far>run.best)say('Past the ribbon from '+year+'.',2.4)
   }
   if(abs(q.speed)<2&&far>120)endRun()
  }
  // Now and then a doe is standing on the road. Ring in time and she
  // bounds along the verge beside you. Surprise her and you both swerve.
  const spots=[1560,2620,4790,6760,7640,8420,11500]
  const trip=disc.rides=(disc.rides||0)+1
  let doe=null
  if(trip>1&&trip%3){
   const ahead=spots.filter(x=>(x-q.pos)*initial>900)
   if(ahead.length)doe={x:ahead[floor(pr(trip+(s.day||0)*13)*ahead.length)],y:419,run:0,heard:false,alert:0,dir:initial}
  }
  q.doe=doe
  function startle(early){
   if(!doe||doe.run)return
   doe.run=t;doe.dir=q.dir
   if(early)learn('bell')
   else{
    q.speed*=.42;want=.7;api.fx('slide',.5);api.fx('yip',.5)
   }
  }
  function watchDeer(dt){
   if(!doe)return
   const gap=(doe.x-q.pos)*q.dir
   motion.alert=!doe.run&&gap>0&&gap<900
   if(motion.alert&&!doe.heard&&gap<760){doe.heard=true;api.fx('yip',.4)}
   if(motion.alert&&gap<640)teach('bell',touch?'Tap Bell to warn the deer':'Press B to warn the deer')
   if(aim&&motion.alert&&gap<430)bell()
   if(!doe.run){
    doe.alert=towards(doe.alert,motion.alert&&gap<520?1:0,dt*3)
    if(gap>-40&&gap<max(86,abs(q.speed)*.3))startle(abs(q.speed)<150)
    return
   }
   const age=t-doe.run
   doe.alert=1
   if(age>.12){doe.x+=doe.dir*dt*min(430,age*900);doe.y+=(350-doe.y)*(1-Math.exp(-dt*3.2))}
   if(age>7)q.doe=doe=null
  }
  // He would rather run the big hill than be carried up it. At the top he
  // sits by the board until you arrive, then jumps back into the basket.
  let pup=null
  const seat=()=>q.pos+q.dir*62
  function dogWork(dt){
   const speed=abs(q.speed),climb=q.dir===1?q.pos>4120&&q.pos<5000:q.pos<8480&&q.pos>7000
   if(!pup){
    if(climb&&speed>50&&speed<300&&grade>.05){
     pup={mode:'down',t:0,x:seat(),y:0,dir:q.dir,stride:0,line:clamp(q.line+(q.line>.2?-.7:.7),-1,1),speed}
     api.fx('paw',.5)
    }
    motion.dogOut=!!pup
    return
   }
   pup.t+=dt
   const here=(crest-q.pos)*pup.dir
   if(pup.mode==='down'){
    pup.x+=pup.dir*(speed+90)*dt
    if(pup.t>.36){pup.mode='run';pup.t=0}
   }else if(pup.mode==='up'){
    if(pup.t>.34){pup=null;api.fx('paw',.6);if(!run)api.fx('yip',.4)}
   }else{
    const back=q.dir!==pup.dir&&speed>20||here<-10
    const goal=back?seat():pup.dir*min(pup.dir*crest,pup.dir*(q.pos+pup.dir*330))
    const gap=goal-pup.x,limit=back?speed+230:max(250,speed+85)
    pup.speed=towards(pup.speed,min(limit,abs(gap)*3.2),dt*900)
    const step=Math.sign(gap)*min(abs(gap),pup.speed*dt)
    pup.x+=step;pup.stride+=abs(step)/58
    if(abs(step)>.05)pup.face=Math.sign(step)
    pup.mode=pup.speed<14?'wait':'run'
    // Meet the basket as it comes past, or run it down from behind.
    if(back&&abs(seat()-pup.x)<max(40,speed*dt*2)||here<70&&abs(seat()-pup.x)<34){pup.mode='up';pup.t=0;pup.from=pup.x-seat()}
    if(abs(pup.x-q.pos)>1100)pup.x=q.pos-q.dir*520
   }
   motion.dogOut=!!pup
  }
  function bell(touched=false){
   ding=t;api.fx('bikeBell',.84)
   if(doe&&!doe.run&&abs(doe.x-q.pos)<950)startle(true)
   if(touched||!disc.bellPath&&abs(q.pos-stopAt.meadow)<=478){
    if(!disc.bellPath){
     disc.bellPath=true;api.save();api.fx('chime',.72);api.fx('yip',.56)
    }
    choose('meadow')
   }else if(disc.nightLine&&abs(q.trainX-q.x)<440)echo=t+.56
   else api.react?.('note')
  }
  function pedal(k){
   aim='';parkTime=0;arrived=false
   endRun();learn('pedal')
   // Give a short deliberate push even to a single tap.
   brakingUntil=0;coast=t+.23;stepDir=k
  }
  function brake(){
   if(abs(q.speed)>40)api.fx('slide',.29)
   aim='';coast=0;parkTime=0
   brakingUntil=t+.43
  }
  let brakingUntil=0
  function enter(){
   if(selected)choose(selected)
   else if(!disc.bellPath&&abs(q.pos-stopAt.meadow)<220)bell()
   else brake()
  }
  button(0,'bell','Bell','B',()=>bell())
  button(0,'brake','Brake','Space',brake,true)
  button(1,'left','‹','',()=>pedal(-1),true).setAttribute('aria-label','Pedal left')
  button(1,'right','›','',()=>pedal(1),true).setAttribute('aria-label','Pedal right')
  const station=button(2,'stop','','',enter)
  station.hidden=true
  listen(document,'keyup',e=>{const k=e.key.toLowerCase();press(k,controls[k],false)})
  function coastOff(){coast=0;aim='';q.speed=0;steering=0;run=null}
  listen(window,'blur',coastOff)
  listen(document,'visibilitychange',coastOff)
  const hit=(x,y)=>{
   for(let i=q.hits.length-1;i>=0;i--){
    const [a,b,u,v,id,type]=q.hits[i]
    if(x>=a&&x<=a+u&&y>=b&&y<=b+v)return {id,type}
   }
  }
  cv.onpointermove=e=>{
   if(steering)steerTo(e)
   if(e.pointerType!=='mouse')return
   const [x,y]=P.point(e)
   cv.style.cursor=hit(x,y)||onBike(x,y)?'pointer':'default'
  }
  const onBike=(x,y)=>{const v=y-(q.bikeY||0);return abs(x-q.x)<62&&v>-152&&v<2}
  // The road answers in two ways. A tap moves the bike across to that
  // spot, even in the middle of a long roll. A hold also turns the pedals.
  function steerTo(e){
   const [x,y]=P.point(e),level=422+(q.drop?.(x)||0)
   if(y>level-72)want=clamp((y-level)/38,-1,1)
  }
  let holding=null
  cv.onpointerdown=e=>{
   const [x,y]=P.point(e),pick=hit(x,y)
   if(pick?.type==='ring'){bell(true);return}
   if(onBike(x,y)){bell();return}
   if(pick){
    choose(pick.id)
    return
   }
   cv.setPointerCapture?.(e.pointerId)
   const way=x<q.x?-1:1
   steering=1;steerTo(e)
   if(abs(want-q.line)>.3)learn('steer')
   if(abs(q.speed)<40){press(e.pointerId,way===1?'right':'left',true);pedal(way)}
   // In the middle of a roll a finger on the road only ever steers.
   else if(!run)holding={id:e.pointerId,way,at:t+.2}
  }
  cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=e=>{steering=0;holding=null;press(e.pointerId,null,false)}
  function advance(dt,w){
   const input=Number(active('right'))-Number(active('left'))
   let k=aim?Math.sign(parkAt-q.pos):input||((t<coast)?stepDir:0)
   const braking=!aim&&(active('brake')||t<brakingUntil)
   if(braking)k=0
   const dir=q.dir,prior=q.pos,prev=q.speed
   const reversing=k&&k!==dir
   const limit=stopAt.halt
   const end=k===-1?0:limit
   const goal=aim?parkAt:end
   const left=abs(goal-q.pos)
   // Quiet bearings carry the bike farther on the timber span.
   // Wet boards give less braking grip. Sign rides start slowing
   // early, and manual riders can coast or feather the brake.
   const wood=CedarRoad.crossing(q.pos)
   const pace=clamp(w*.62,250,321)
   const grip=(845-s.rain*(wood?196:105))*(1+.09*tune.brake)
   // Gravity acts along the road. Climbing at a steady effort is slower,
   // and speed carried over from the last descent makes it shorter.
   const slope=CedarRoad.slope(q.pos),pull=-1500*slope,way=Math.sign(prev)||k||dir
   grade=slope*dir
   const climb=slope*(k||dir)
   const cruise=(aim?max(pace,min(430,w*.7)):pace)*clamp(1-2.1*max(0,climb),.45,1)
   const target=k*min(cruise,Math.sqrt(2*(aim&&parkAt!==stopAt[aim]?650:410)*left))
   // Sitting up catches the wind. Letting go and tucking in rolls faster.
   const friction=(wood?15:26)*(1-.2*tune.coast)*(1+.3*s.rain)+prev*prev*(k?.0010:.00029)
   const drift=(limit)=>{
    const next=prev+(pull-way*friction)*dt
    return next*way<=0||!prev?0:clamp(next,-limit,limit)
   }
   if(braking)q.speed=towards(prev,0,dt*grip)
   else if(reversing){
    q.speed=towards(prev,0,dt*560)
    if(!q.speed&&t>=turnTime){
     q.dir=k;turnTime=t+.18
     if(!aim&&stepDir===k)coast=turnTime+.23
    }
   }else if(k&&t>=turnTime){
    if(abs(target)>abs(prev)||prev*k<0)q.speed=towards(prev,target,dt*376*(1+.10*tune.drive))
    else if(aim)q.speed=towards(prev,target,dt*min(grip,704))
    else{
     // Freewheel down to a comfortable pace, unless the road runs out.
     q.speed=drift(640)
     if(abs(q.speed)<abs(target))q.speed=target
    }
   }else q.speed=drift(640)
   if(!aim&&!braking){
    // Squeeze the brakes in good time for the last sign.
    const stop=way===1?limit-q.pos:q.pos,most=Math.sqrt(2*560*max(0,stop))+6
    if(q.speed*way>most){q.speed=towards(prev,way*most,dt*grip);if(stop<1.2)q.pos=way===1?limit:0}
   }
   q.pos=clamp((q.pos===limit||q.pos===0?q.pos:prior)+(prev+q.speed)*.5*dt,0,limit)
   if(!k&&!braking&&abs(prev)>1&&(q.pos===0&&prev<0||q.pos===limit&&prev>0))arrived=true
   if(k&&!reversing&&q.speed*k>=0&&((goal-q.pos)*k<=0||left<.7)){
    q.pos=goal;q.speed=0
   }
   const distance=abs(q.pos-prior)
   if(q.pos===0&&q.speed<0||q.pos===limit&&q.speed>0)q.speed=0
   const atEnd=arrived&&(q.pos===0||q.pos===limit)||q.pos===0&&k===-1||q.pos===limit&&k===1
   if(aim&&abs(q.pos-goal)<1&&!reversing){
    q.pos=goal;q.speed=0
   }
   if(aim&&q.pos===goal||atEnd){
    if(!parkTime)parkTime=t
    if(t-parkTime>.33){finish(aim||(q.pos===0?'yard':'halt'));return}
   }else if(!aim)parkTime=0
   const effort=!braking&&!reversing&&k!==0&&abs(q.speed)>.5&&abs(q.speed)>=abs(prev)-.05
   motion.power=towards(motion.power,effort?1:0,dt*6)
   motion.idle=towards(motion.idle,abs(q.speed)<28?1:0,dt*3.65)
   motion.turn=towards(motion.turn,reversing||t<turnTime?1:0,dt*6)
   motion.brake=towards(motion.brake,braking||reversing||abs(prev)>abs(q.speed)+dt*290?1:0,dt*6)
   motion.velocity=abs(q.speed)
   motion.tuck=towards(motion.tuck,!k&&!braking&&abs(q.speed)>330?1:0,dt*2.6)
   // Steer across the road. The bike needs to be rolling to change its line.
   const turnKey=Number(active('down'))-Number(active('up'))
   // A tap moves half a lane. Letting go of a longer press holds the line.
   if(turnKey)steerFor+=dt
   else if(steerFor){if(steerFor>.16)want=clamp(q.line+Math.sign(want-q.line)*min(abs(want-q.line),.12),-1,1);steerFor=0}
   if(turnKey){want=clamp(q.line+turnKey*.5,-1,1);if(abs(q.line)>.3)learn('steer')}
   if(aim){
    const pool=CedarRoad.puddles(s).find(p=>{const gap=(p.x-q.pos)*q.dir;return gap>-p.length*.6&&gap<260})
    want=pool?-Math.sign(pool.line)*.55:abs(q.pos-parkAt)<200?0:want
   }
   if(holding&&t>=holding.at){const {id,way}=holding;holding=null;press(id,way===1?'right':'left',true);pedal(way)}
   const drive=clamp(abs(q.speed)/120),was=q.line
   q.line+=clamp((want-q.line)*7*dt,-2.7*dt,2.7*dt)*drive
   motion.steer=towards(motion.steer||0,dt?clamp((q.line-was)/dt/2.7,-1,1):0,dt*7)
   const pool=abs(q.speed)>30?CedarRoad.inPuddle(s,q.pos+q.dir*30,q.line):null
   if(pool&&pool!==splashed){
    splashed=pool
    const force=clamp(abs(q.speed)/420)
    q.speed*=.72;api.fx('splash',.25+.4*force)
    if(!s.calm)for(let i=0;i<22;i++){
     const a=pr(i+t),b=pr(i*3+t)
     leaves.push({x:q.pos+q.dir*(i%2?48:-40)+(a-.5)*26,y:420,line:q.line,vy:-(50+b*150)*(.4+force),dx:q.dir*(a-.35)*190*force,phase:i,wet:true})
    }
   }else if(!pool&&splashed&&abs(q.pos-splashed.x)>splashed.length)splashed=null
   roll();watchDeer(dt);dogWork(dt)
   if(t>1.1&&motion.velocity<5&&abs(q.pos-stopAt[origin])<4)teach('pedal',touch?'Hold an arrow to pedal':'Hold → or ← to pedal')
   const next=CedarRoad.puddles(s).find(p=>{const gap=(p.x-q.pos)*q.dir;return gap>90&&gap<560})
   if(next&&abs(q.line-next.line)<.54&&abs(q.speed)>120)teach('steer',touch?'Tap the dry side of the road to steer':'Steer around with ↑ and ↓')
   if((q.pos-crest)*q.dir>-40&&(q.pos-crest)*q.dir<200&&k&&!aim)teach('roll','Let go and see how far you roll')
   if(noteUntil&&t>noteUntil){noteUntil=0;note.classList.remove('on')}
   // Look down the hill before the road gets there.
   q.look=towards(q.look,dir,dt*clamp(abs(q.speed)/200)*2.4)
   const seen=CedarRoad.height(clamp(q.pos+q.look*w*.3,0,limit)),floorAt=CedarRoad.height(q.pos)
   q.eye=floorAt+clamp((seen-floorAt)*(seen<floorAt?.85:.5),-62-(P.h-540)*.1,34)
   spin+=distance/32
   crank+=distance*motion.power/64
   // A little forward space opens as the rider picks up speed. The
   // camera stays level. On a reversal he crosses the frame before the
   // view follows. No movement is tied to pedal phase or screen width.
   const reach=w*(w<700?.3:.25),lead=q.speed*(s.calm?.13:w<700?.34:.38)
   const targetCam=q.pos+lead
   if(w!==view){q.cam=q.pos;view=w}
   // A view can settle while slowing, but never slides backwards
   // during a forward stop. Keep a stopped rider's view perfectly still.
   const dx=q.pos-prior,offset=targetCam-q.cam
   if(dx*offset>0)q.cam+=Math.sign(dx)*min(abs(dx)*1.27,abs(offset)*(1-Math.exp(-dt*(s.calm?12:7.6))))
   q.cam=clamp(q.cam,q.pos-reach,q.pos+reach)
   q.cam=camera(w)
   q.x=SceneRaster.snap(w*.5+q.pos-q.cam)
   if(t>=echo&&echo>0){callBack(s);echo=-1}
   if(abs(q.pos-stopAt.meadow)>760)sniffed=false
   if(!sniffed&&!disc.bellPath&&abs(q.pos-stopAt.meadow)<355){
    sniffed=true;ding=t;api.fx('yip',.64)
   }
   if(disc.nightLine&&t-railNoise>14&&abs(q.trainX-q.x)<620){railNoise=t;api.fx('train',.54)}
   const planks=wood
   if(abs(q.pos-lastBird)>1750){lastBird=q.pos;api.fx('chickadee',.44)}
   const wet=s.rain>.24
   if(!s.calm&&(!planks||wet)&&abs(q.speed)>110&&leaves.length<12&&pr(t*17)<distance*(wet?.038:.007)){
    leaves.push({x:q.pos-q.dir*56,y:421,line:q.line,vy:-24-pr(t*3)*(wet?68:39),dx:-q.dir*44,phase:t*3,wet})
   }
   for(let j=leaves.length-1;j>=0;j--){
    let a=leaves[j]
    a.x+=dt*a.dx;a.y+=a.vy*dt;a.vy+=dt*(a.wet?364:222)
    if(a.y>428)leaves.splice(j,1)
   }
  }
  function paint(w){
   q.upper=P.lift;q.lower=P.h-540-q.upper
   g.save();g.translate(0,q.upper)
   const lamp=WeatherArt.hour(s).night>.5||s.bikeLight
   landscape(g,q,s,t,w)
   const level=x=>422+q.drop(x),bikeY=q.drop(q.x)+q.line*38
   q.bikeY=422+bikeY
   const tilt=motion.steer*.07-Math.atan(CedarRoad.slope(q.pos)*q.dir)
   for(const a of leaves){
    const x=round(q.x+a.x-q.pos),y=a.y+q.drop(x)+a.line*38
    if(a.wet)rect(g,x,y,2,1.5+(a.dx?1:0),night(s)?'#899cbe':'#b8d4e8')
    else oval(g,x,y,1+abs(sin(t*10+a.phase))*2,1.8,a.phase%2>1?'#d39436':'#7c402a')
   }
   // Whoever is nearer the far verge is painted first.
   const walkers=[]
   if(doe)walkers.push([doe.y,()=>{
    const x=q.x+doe.x-q.pos,age=doe.run?t-doe.run:0
    if(x<-160||x>w+160)return
    const lower=doe.run?0:(1-doe.alert)*clamp(.5+.9*sin(t*.6))
    window.CedarDeer?.draw(g,'doe',x,doe.y+q.drop(x),106,doe.dir,s.calm?1:t,lower,doe.run?age*1.75:0,
     doe.run?min(235,age*900):0,doe.alert,night(s)?.35:0,s.rain)
   }])
   if(pup)walkers.push([422+pup.line*38,()=>{
    const hop=pup.mode==='down'||pup.mode==='up',u=clamp(pup.t/.35),k=pup.mode==='up'?1-u:u
    const place=pup.mode==='up'?seat()+(pup.from||0)*(1-u):pup.x
    const x=q.x+place-q.pos,ground=level(x)+pup.line*38
    const y=hop?(q.bikeY-86)*(1-k)+ground*k-46*sin(PI*k):ground
    oval(g,x,ground+1,21,3.4,'#28152d55')
    const face=pup.mode==='wait'?-pup.dir:hop?pup.dir:pup.face||pup.dir
    Sprites.dog(g,x,y,{pose:pup.mode==='wait'?'sit':'walk',dir:face>0?'right':'left',t:s.calm?0:t,
     stride:hop?.25:pup.stride%1,gait:2})
   }])
   walkers.sort((a,b)=>a[0]-b[0])
   for(const [y,draw] of walkers)if(y<=q.bikeY-bikeY+q.line*38)draw()
   g.save();g.translate(q.x,q.bikeY);g.rotate(tilt*q.dir)
   const z=CedarRoad.shade(q.pos)
   if(s.rain<.6&&!night(s)){
    g.globalAlpha=(1-z)*(1-s.rain/.6)
    for(const x of [-47,48])oval(g,x-15,4,35,5,'#41233161')
    oval(g,-28,5,79,8,'#4924364f')
   }
   g.globalAlpha=1
   oval(g,0,1,87,5,'#28152d50')
   for(const x of [-47,48])oval(g,x,0,16,2,'#190f2485')
   g.restore()
   g.save();g.translate(q.x,SceneRaster.snap(q.bikeY))
   ink.save();ink.clearRect(0,0,300,264);ink.translate(150,236);ink.scale(4/3,4/3)
   motion.bellAge=s.calm?Infinity:t-ding
   ink.rotate(tilt)
   rider(ink,s,s.calm?0:t,crank,spin,false,t-ding<1.38,false,motion)
   if(z>.01){
    ink.globalCompositeOperation='source-atop';ink.globalAlpha=z*.20*(1-.72*s.rain)
    rect(ink,-112,-177,225,198,'#121737')
   }
   ink.restore()
   g.scale(q.dir,1)
   g.drawImage(buffer,-112.5,-177,225,198)
   g.restore()
   for(const [y,draw] of walkers)if(y>q.bikeY-bikeY+q.line*38)draw()
   CedarRoad.foreground(g,q,w,false)
   weather(g,w,s,t,q)
   if(own(s)>.01){g.save();g.translate(q.x,SceneRaster.snap(q.bikeY));g.scale(q.dir,1);g.globalAlpha=own(s);g.drawImage(buffer,-112.5,-177,225,198);g.restore()}
   CedarRoad.glowNight(g,w,s,q)
   if(lamp){
    g.save();g.translate(q.x,q.bikeY);g.scale(q.dir,1);g.rotate(tilt)
    headlamp(g,s.rain>.24)
    g.restore()
   }
   rainfall(g,w,s,t,q)
   g.restore()
  }
  P.run(dt=>{
   const w=P.w
   let remaining=dt
   while(remaining>0&&!locked){
    const step=min(remaining,1/100);t+=step;advance(step,w);remaining-=step
   }
   if(locked)return
   selected=current()
   station.hidden=!selected||!!aim||selected===origin&&abs(q.pos-stopAt[origin])<80
   if(!station.hidden){
    const name='Park at '+CedarRoad.names[selected]
    if(station.textContent!==name)station.textContent=name
   }
   Sound.cycle?.(motion.velocity,motion.power,motion.brake,CedarRoad.crossing(q.pos))
   paint(w)
  })
  return {destroy(){P.destroy();Sound.cycle?.()},key(e){
   const k=e.key.toLowerCase(),id=controls[k]
   if(id){
    if(!e.repeat){press(k,id,true);if(id==='brake')brake();else if(id==='left'||id==='right')pedal(id==='left'?-1:1)}
    return true
   }
   if(k==='b'||k==='enter'||k==='arrowup'||k===bindings.use){
    if(!e.repeat)k==='b'?bell():enter()
    return true
   }
   return false
  }}
 })
}

// The handcar runs a short inspection loop. A stationary axle inside each
// yellow block closes the circuit and punches the corresponding number.
function trolley(g,x,y,t,angle,s){
 g.save();g.translate(x,y)
 oval(g,0,-1,91,6,'#28192185')
 const platform=roadCel('handcar',180,43,c=>{
  c.translate(90,52)
  box(c,-86,-47,172,21,4,ink)
  rect(c,-84,-45,168,16,grad(c,-45,16,'#ffe072','#f9a929','#ca6117','#933817'))
  rect(c,-84,-45,168,1.8,'#ffea91');rect(c,-84,-39,168,1.6,'#83351b')
  rect(c,-82,-37,164,1,'#ffd05b')
  for(let i=0;i<174;i++){
   const a=pr(i*9)*163-82,b=pr(i+2)*15-45
   rect(c,a,b,1+pr(i*5)*6,.84,i%3?'#5c1f144c':'#ffefa368')
  }
  for(const a of [-82,81]){
   rect(c,a-2,-45,4,16,'#6b3923');rect(c,a-1,-44,1.8,14,'#c98135')
  }
  for(const a of [-75,-34,34,75])rivet(c,a,-34,2.7)
  for(const x of [-51,51]){
   box(c,x-10,-37,20,18,2,ink)
   box(c,x-9,-36,18,14,1,'#5e4940')
   rect(c,x-8,-36,16,2,'#a98262')
   for(const a of [x-7,x+7])rivet(c,a,-30,1.8)
   oval(c,x,-23,7,7,ink);rivet(c,x,-23,5);oval(c,x,-23,2,2,'#44322f')
  }
  box(c,-30,-40,56,20,2,ink);rect(c,-29,-39,54,18,'#b2854a')
  rect(c,-28,-38,52,15,'#3b2825')
  text(c,'07',-2,-25,15,'#f6ce7b')
  for(const a of [-24,20])rivet(c,a,-30,1.6)
 })
 for(const a of [-51,51]){
  // Solid railway flanges, not bicycle tyres or a brush of fine spokes.
  oval(g,a,-22,19,19,'#221820')
  oval(g,a,-22,17,17,'#8e6852')
  ring(g,a,-22,16,1.8,'#e2b069',.18,2.51)
  oval(g,a,-22,14,14,'#442620')
  for(let i=0;i<6;i++){
   const b=t+i*PI/3,u=a+10*cos(b),v=-22+10*sin(b)
   oval(g,u,v,3.6,3.6,'#271820');ring(g,u,v,3.6,1,'#ba6035',.17,2.73)
  }
  oval(g,a,-3,15,1.8,'#201523a8')
 }
 g.drawImage(platform,-90,-52,180,43)
 const dx=-62,dy=-43
 const lean=.14-angle*.12
 body(g,s,dx,dy-50,lean,true)
 Sprites.dog(g,56,-47,{pose:'sit',dir:'left',t})
 for(const k of [-1,1]){
  tube(g,k*19,-47,0,-117,9,'#b05e14','#f5af2f')
  for(let i=0;i<26;i++){
   const h=pr(i*13+k+44)
   rect(g,k*19*h-3+5*pr(i),-117+68*h,1,1+pr(i+4)*3,i%2?'#fee270a8':'#35151a8f')
  }
  rect(g,k*18-6,-52,13,5,ink);rect(g,k*18-5,-51,11,3,'#844922')
  rivet(g,k*18,-50,2.2)
 }
 tube(g,-39,-64,15*sin(angle),-117,3,'#826351','#f1c89a')
 tube(g,-25,-48,0,-93,7,'#be7217','#f8cb54')
 g.save();g.translate(0,-117);g.rotate(angle*.27)
 tube(g,-46,0,46,0,7,'#564441','#bb9873');rivet(g,0,0,6)
 for(const k of [-1,1]){
  tube(g,k*31,0,k*49,0,9,'#382724','#765445')
  for(let j=0;j<4;j++)rect(g,k*(32+j*4),-4,1.4,8,'#180e1590')
  rect(g,k*29,-4,2,8,'#e4ab52')
 }
 g.restore()
 grip(g,s,dx-2+28*lean,dy-78,-34*cos(angle*.27),-117-34*sin(angle*.27),14)
 g.restore()
}
function slip(g,x,y,count,number,nightMode=false,errors=null,note=null){
 // On the return loop, the inspector pencils the stopping error onto
 // the same punched card. The original ABC readings remain intact.
 if(errors){
  box(g,x-97,y+45,194,31,4,'#24181ee3')
  box(g,x-95,y+44,190,29,3,nightMode?'#d9ad73':'#f5d698')
  for(let i=0;i<3;i++){
   const cm=errors[i]
   text(g,cm==null?'—':(cm>0?'+':'')+cm+'cm',x+60*(i-1),y+67,14,abs(cm)<9?'#175a43':'#77482b')
  }
 }
 g.save();g.translate(x,y)
 box(g,-99,-3,198,57,6,'#24181ee3');box(g,-96,0,192,50,4,nightMode?'#d9ad73':'#f5d698')
 rect(g,-93,3,186,2,'#b3784a');rect(g,-93,44,186,2,'#b3784a')
 if(note)note.forEach((words,i)=>text(g,words,0,21+i*18,16,'#513023'))
 else for(let j=0;j<3;j++){
  const xx=(j-1)*60
  if(j<2)for(let k=0;k<5;k++)rect(g,xx+29,k*8+6,1,4,'#a66c40')
  text(g,'ABC'[j],xx-13,31,18,'#77482b')
  // A stamp lands a little crooked. The blank line under it is printed straight.
  g.save();g.translate(xx+9,25);if(count>j&&!g.whole)g.rotate((j-1)*.071)
  if(count>j){
   ring(g,0,0,15,2,'#9c372b');text(g,String(number[j]),0,7,20,'#91372a')
  }else{rect(g,-6,5,13,2,'#8b502f')}
  g.restore()
 }
 g.restore()
}
function pumpRide(s,api){
 api.show('Inspection loop',host=>{
  const P=stage(host,'Inspection loop. Alternate left for push and right for pull. Brake with Space to collect each signal reading.')
  P.root.classList.add('railing')
  resizeRoad(P)
  const touch=window.matchMedia?.('(pointer:coarse)').matches
  const {g,button,cv}=P,d=s.discover
  const next=()=>835*(q.stamps+1),practice=!!d.railTrack,errors=practice?[]:null
  const q={pos:practice?0:835*(d.haltStamps||0),slope:0,stamps:practice?0:(d.haltStamps||0)}
  // A push meant for the car shouldn't close the finished card unread.
  const leave=()=>{if(t-won>=1)api.close()}
  let t=0,moving=0,speed=0,side=-1,angle=1,spin=0,braking=0,unstamp=0,previous=-.5,last=q.pos,notice='',noticeTill=0,won=0
  const say=(str,secs)=>{notice=str;noticeTill=t+secs}
  const push=(n=side)=>{
   if(won||t-previous<.12||unstamp>0)return
   moving=1
   if(n!==side){
    api.fx('clack',.31)
    say(n<0?'Pull first':'Push first',1)
    return
   }
   const pace=t-previous
   previous=t;braking=0
   side=-side
   speed=clamp(speed+(pace>.25&&pace<.89?104:78),0,298)
   api.fx('disc',.65);api.fx('peg',.42)
   noticeTill=0
   promote()
  }
  function brake(){
   if(won||unstamp>0)return
   speed*=.25;braking=.42;api.fx('slide',.63)
  }
  const down=button(0,'push','Push','<',()=>push(-1))
  const up=button(0,'pull','Pull','>',()=>push(1))
  const brakeButton=button(1,'brake','Brake','Space',brake)
  const done=button(2,'ready',practice?'Back to works':'Take the track home','',()=>api.close())
  done.hidden=true
  function promote(){
   down.style.opacity=side<0?'1':'.63';up.style.opacity=side>0?'1':'.63'
  }
  promote()
  let stroke
  cv.onpointermove=e=>{
   if(!stroke||stroke.id!==e.pointerId)return
   const y=P.point(e)[1]
   if(abs(y-stroke.y)>28){
    stroke.moved=true
    const k=(y>stroke.y?-1:1)*stroke.sign
    if(k===side&&t-previous>=.13)push(k)
    stroke.y=y
   }
  }
  cv.onpointercancel=cv.onlostpointercapture=e=>{if(stroke?.id===e.pointerId)stroke=null}
  cv.onpointerup=e=>{
   if(stroke?.id!==e.pointerId)return
   if(!stroke.moved)push()
   stroke=null
  }
  cv.onpointerdown=e=>{
   if(won){leave();return}
   if(stroke)return
   const [x,y]=P.point(e)
   if(y>386&&speed>0||x>q.x+125)brake()
   else{
    // Count a tap once, or drive the beam by either end.
    stroke={id:e.pointerId,y,moved:false,sign:x>q.x?-1:1}
    cv.setPointerCapture?.(e.pointerId)
   }
  }
  P.run(dt=>{
   const w=P.w;q.x=round(w*.41);t+=dt
   angle+=(-side-angle)*min(1,dt*12)
   braking=max(0,braking-dt)
   if(!won&&unstamp>0){
    speed=0
    q.pos-=185*dt;spin-=185*dt/18;unstamp-=dt
   }else if(!won){
    speed=max(0,speed-dt*(braking?575:64+speed*.079))
    q.pos+=dt*speed;spin+=dt*speed/18
    if(q.pos>last+42){last=q.pos;api.fx('disc',.19)}
    if(q.pos>next()+97){
     unstamp=1.44;api.fx('drop',.6);api.fx('yip',.58)
     say('Past the block. Brake a little sooner.',2.1)
    }else if(abs(q.pos-next())<=97&&!speed){
     if(practice)errors.push(round(q.pos-next()))
     q.stamps++;api.fx('shutter',.96);api.fx('bell',.43)
     if(!practice){
      d.haltStamps=q.stamps
      if(q.stamps===3)d.railTrack=true
      api.save()
     }
     if(q.stamps===3){
      won=t;done.hidden=false
      for(const b of [up,down,brakeButton])b.hidden=true
      if(practice){
       const total=errors.reduce((sum,n)=>sum+abs(n),0)
       if(d.loopBest==null||total<d.loopBest){
        d.loopBest=total
        api.fx('chime',.6);api.save()
       }
      }else api.fx('chime',.7)
     }else{say('Stamped   ·   '+('ABC'[q.stamps-1])+'   '+targets[q.stamps-1],1.62)}
    }
   }
   q.upper=P.lift;q.lower=P.h-540-q.upper
   g.save();g.translate(0,q.upper)
   landscape(g,q,s,t,w,true)
   const car=g=>trolley(g,q.x,436,spin,angle,s)
   car(g)
   CedarRoad.foreground(g,q,w,true)
   weather(g,w,s,t,q)
   moonlit(g,s,car)
   nightLenses(g,q,s,w,car)
   rainfall(g,w,s,t,q,speed)
   if(practice){
    // White axle pin meets the red center line on the track.
    const cx=round(q.x+next()-q.pos)
    if(!won){rect(g,cx-2,438,5,20,'#631e1a');rect(g,cx-1,439,3,17,'#ff4c2b')}
   }
   rect(g,q.x-2,416,4,10,ink)
   rect(g,q.x-1,416,2,10,brass)
   poly(g,ink,q.x-8,425,q.x+8,425,q.x,439)
   poly(g,'#ffffe1',q.x-6,426,q.x+6,426,q.x,436)
   // The slip and its hint hang from the top of a tall screen.
   const high=-q.upper*.8
   slip(g,w*.5,26+high,q.stamps,targets,night(s),errors)
   let str=t<noticeTill?notice:won?(practice?'Inspection complete':'New track for the railway at home.'):abs(q.pos-next())<=97?'Brake over the yellow block':!moving?(touch?'Pump the handle':'Pump with ← and →')+'. Stop at each post.':''
   if(practice){
    if(won)str='Total off center  '+errors.reduce((sum,n)=>sum+abs(n),0)+'cm  ·  Best  '+d.loopBest+'cm'
    else if(t>noticeTill&&(!moving||abs(q.pos-next())<=97))str='Stop the pin on the red stripe.'
   }
   if(str&&(!moving||won||t<noticeTill||q.stamps===0)){
    // A phone shrinks the whole scene, so its words start out larger.
    const size=max(17,min(22,17*w/(cv.clientWidth||w)))-(practice?1:0)
    caption(g,str,w/2,(practice?115:91)+size+high,size)
   }
   if(won&&!practice){
    // Actual brass turnout salvaged from the trolley toolbox.
    // It hangs under the ticket, clear of the last reading behind it. A
    // tall screen has the room to show it larger.
    const tall=high<-60
    g.save();g.translate(w/2,tall?168+high:145)
    if(!tall)g.scale(.66,.66)
    box(g,-103,-40,206,84,8,'#231921');box(g,-99,-36,198,76,7,'#7a4124')
    box(g,-94,-30,188,65,5,'#3e3020')
    for(let i=-8;i<=8;i++)rect(g,i*10-3,-15-max(0,i)*1.7,7,41+max(0,i)*1.7,'#94623b')
    for(const k of [-1,1]){
     tube(g,-88,6+k*12,87,6+k*12,2.6,'#c17c36','#fff39b')
     for(let j=0;j<9;j++){
      line(g,j*10,6+k*12-j*j*.23,(j+1)*10,6+k*12-(j+1)**2*.23,3,'#ffd070')
     }
    }
    rivet(g,-93,29);rivet(g,91,29)
    g.restore()
   }
   g.restore()
  })
  return {destroy:P.destroy,key(e){
   const k=e.key.toLowerCase()
   if(![' ','enter','a','d','arrowleft','arrowright','arrowdown','arrowup','w','s'].includes(k))return false
   if(e.repeat)return true
   if(won)leave()
   else if(k===' ')brake()
   // Down and up work the beam too, the way its handle moves.
   else if(['a','arrowleft','s','arrowdown'].includes(k))push(-1)
   else if(['d','arrowright','w','arrowup'].includes(k))push(1)
   else push()
   return true
  }}
 })
}

// Gear ratios stamped below the handles. Three detents per lever give 243
// configurations and exactly one matching the inspection readings.
const leverInk=[['#691e1e','#ce3623','#ff8c49'],['#701c21','#c42419','#ff7542'],['#96521b','#ef9819','#ffe68c'],['#655a55','#ccbcab','#fff4d0'],['#173d50','#1d7698','#7acddb']]
const ratio=[[2,0,1],[0,1,1],[1,2,0],[0,1,0],[1,0,2]]
const reading=(detents,n)=>detents.reduce((sum,v,i)=>sum+v*ratio[i][n],0)
const angle=n=>-PI*.75+1.5*PI*n/8
const gaugeX=i=>127+168*i
const handleX=i=>89+103*i
const detentY=i=>370-i*45
const turnNames=['Go  →','←  Go','Cross','Mill','Quay']
function cabinet(k,service=false){
 const cv=canvas(round(590*k),round(478*k)),g=cv.getContext('2d');g.scale(k,k);g.whole=true
 box(g,4,9,582,465,22,'#241719')
 box(g,4,4,582,458,22,grad(g,0,467,'#f3cc80','#3d2722','#7a482c','#3c271e'))
 box(g,8,7,574,447,19,grad(g,6,455,'#83a17a','#395642','#0a2f2c','#57705d'))
 box(g,13,12,564,438,16,'#162423')
 box(g,16,14,558,432,13,grad(g,12,435,'#66826a','#365744','#284636','#36644f','#1b4035'))
 rect(g,19,245,552,4,'#162a25');rect(g,19,249,552,2,'#769375')
 for(let x of [27,563])for(let y of [29,234,260,432])rivet(g,x,y,4)
 g.save();g.beginPath();g.rect(18,18,554,420);g.clip();grit(g,590,460,4800);g.restore()
 if(service){
  // The dial plate slides away from the glass behind it.
  box(g,17,14,560,204,5,'#1c1118');box(g,18,14,558,203,4,grad(g,14,203,'#e8b765','#8b4e2b','#5c3224','#c98a48'))
  box(g,20,15.5,554,200,3,'#1c1118')
 }else{
  for(let i=0;i<3;i++){
   const x=gaugeX(i),y=101
   for(const [r,c] of [[78,'#1c2d24'],[76,'#291c19'],[74,grad(g,y-76,152,'#fff1ad','#ae7646','#513420','#efb858')],[68,'#251914'],[65,grad(g,y-65,130,'#997146','#f7d899','#eab672','#bd733b')]])oval(g,x,y,r,r,c)
   ring(g,x,y,58,1.7,'#704125',PI*.75,PI*2.25)
   for(let j=0;j<=16;j++){
    const a=angle(j*.5),dx=sin(a),dy=-cos(a),size=j%2?53:50
    line(g,x+dx*size,y+dy*size,x+dx*58,y+dy*58,j%2?1:2.1,ink)
    if(j%2===0)text(g,String(j/2),x+dx*40,y+dy*40+7,20,'#422018')
   }
   ring(g,x,y,63,2,'#fff8c45c',4.35,5.34)
   box(g,x-15,y+19,30,31,3,'#784123');box(g,x-14,y+19,28,27,3,'#e8c287')
   text(g,'ABC'[i],x,y+40,21,'#482820')
   oval(g,x,169,12,11,'#2e1816');ring(g,x,169,9,.9,'#dea550')
  }
  box(g,40,187,510,47,5,ink);box(g,42,189,506,43,4,grad(g,192,39,'#684123','#b5783d','#805229'))
  text(g,'LOOP  07',115,207,16)
  text(g,'INSPECTION',115,226,16)
  text(g,'POINTS',478,207,15);text(g,'& SIGNALS',478,226,16)
  for(let k of [52,538])rivet(g,k,211)
 }
 for(let i=0;i<5;i++){
  const x=handleX(i)
  box(g,x-36,260,70,132,9,'#172621');box(g,x-34,258,66,132,7,grad(g,259,132,'#78764c','#43472e','#8a7342','#4b3d2b'))
  box(g,x-30,263,58,123,6,'#473726');box(g,x-12,266,24,118,5,ink)
  rect(g,x-9,269,16,111,'#160e13');rect(g,x-9,269,3,111,'#705842')
  for(let j=0;j<3;j++){
   const y=detentY(j)
   if(service&&j===1)continue
   if(!service)text(g,String(j),x-22,y+6,16,'#fff1c4')
   rect(g,x+12,y-3,15,6,'#23171a');rect(g,x+13,y+3,13,1,'#d7a669')
  }
  box(g,x-44,402,88,33,5,'#24181a');box(g,x-43,401,86,31,4,grad(g,401,32,'#ffde8d','#c39359','#a56b38'))
  const spec=ratio[i].map((v,j)=>v?'ABC'[j]+v:'').filter(Boolean).join(' ')
  text(g,service?turnNames[i]:spec,x,423,service?17:19,'#361916')
  rivet(g,x-38,415,2);rivet(g,x+38,415,2)
 }
 return cv
}
function handle(g,i,x,y){
 const colors=leverInk[i]
 tube(g,x,325,x,y,9,'#766857','#c4af8a')
 oval(g,x+4,y+9,24,14,'#1e161c78')
 box(g,x-24,y-12,48,29,7,'#21171c')
 box(g,x-22,y-11,44,24,6,grad(g,y-13,25,colors[2],colors[1],colors[1],colors[0]))
 rect(g,x-18,y-9,36,2,colors[2])
 for(let j=-14;j<=15;j+=7)rect(g,x+j,y-3,2,12,colors[0]+'9c')
}
// The cabinets hang outdoors, so the shed or the halt shows around them.
function signalWorks(P,s,room,x,y){
 P.root.classList.add('signalWorks')
 Scene.backdrop(P.root,room,x,y,260,250,(g,w,h)=>WeatherArt.wall(g,w,h,s,'#2817229e','#0b1421cf'))
}
function switchbox(s,api){
 api.show('Points and signals',host=>{
  const P=stage(host,'Set five levers to match the inspection slip. Each notch adds the values engraved on its brass plate. Press keys 1 to 5 to cycle or drag a handle.')
  const {cv,g}=P,disc=s.discover
  let board
  const resize=()=>{P.resize(594,478,true);board=cabinet(P.k)}
  resize();P.listen(window,'resize',resize)
  signalWorks(P,s,'shed',489,443)
  let detents=disc.pointLevers??=[0,0,0,0,0]
  const count=disc.railTrack?3:disc.haltStamps||0
  let focus=-1,drag,changed=-2,time=0,solved=!!disc.worksOpen,solvedAt=-3
  const shown=detents.slice(),needles=targets.map((v,i)=>reading(detents,i))
  function check(){
   if(solved||count!==3||targets.some((v,i)=>reading(detents,i)!==v))return
   solved=true;solvedAt=time;disc.worksOpen=true
   api.fx('door',.9);api.fx('chime',.84);api.save()
  }
  function set(i,j){
   if(solved)return
   focus=i
   if(detents[i]===j)return
   detents[i]=j;changed=time;api.fx('disc',.81);api.fx('click',.82)
   api.save()
  }
  function next(i){set(i,(detents[i]+1)%3);check()}
  // The lever may still be moving when the bolts let go.
  const leave=()=>{if(time-solvedAt>=1)api.close()}
  function info(){
   if(solved){leave();return}
   api.toast(count<3?'The yellow handcar stamps the missing readings.':'Each notch adds its brass plate values to the dials.',3200)
  }
  cv.onpointerdown=e=>{
   if(drag)return
   const [x,y]=P.point(e)
   if(solved||y<250){info();return}
   const i=clamp(round((x-89)/103),0,4)
   if(y>398){
    const labels=ratio[i].map((v,j)=>v?v+' on '+'ABC'[j]:'').filter(Boolean)
    api.toast('Each notch adds '+labels.join(' and ')+'.',3400);return
   }
   drag={id:e.pointerId,i,x,y,moved:false}
   focus=i;cv.setPointerCapture?.(e.pointerId)
  }
  cv.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const [,y]=P.point(e)
   if(abs(y-drag.y)>9)drag.moved=true
   if(drag.moved)set(drag.i,clamp(round((370-y)/45),0,2))
  }
  cv.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const [,y]=P.point(e)
   const i=drag.i
   if(!drag.moved){
    const j=clamp(round((370-y)/45),0,2)
    if(j===detents[i])next(i)
    else set(i,j)
   }
   drag=null;check()
  }
  cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null;check()}
  function draw(dt){
   time+=dt
   g.clearRect(0,0,594,478)
   g.drawImage(board,0,0,board.width/P.k,board.height/P.k)
   const smooth=s.calm?1:min(1,dt*15)
   for(let i=0;i<3;i++){
    const x=gaugeX(i),y=101,n=reading(detents,i)
    needles[i]+=(n-needles[i])*smooth
    const a=angle(needles[i])+(!s.calm&&time-changed<.27&&focus>=0&&ratio[focus][i] ? sin((time-changed)*65)*.016:0)
    const turn=(...p)=>p.map((v,j)=>j%2?y+p[j-1]*sin(a)+v*cos(a):x+v*cos(a)-p[j+1]*sin(a))
    poly(g,'#6a2e1c66',...turn(3,-50,0,15,8,15))
    poly(g,'#832014',...turn(-.6,-55,-3,-14,-3,10,3,10,3,-14,.6,-55))
    line(g,...turn(0,-49,-1,-13),1,'#f75326')
    oval(g,x,y,6,6,ink);rivet(g,x,y)
    const color=count>i?n===targets[i]?'#75f8a0':'#ec532b':'#4b382b'
    oval(g,x,169,7.5,7.5,color);rect(g,x-4,164,5,2.5,'#ffda98a6')
    if(count>i)glow(g,x,169,solved?26:15,color+'88')
   }
   slip(g,295,185,count,targets,false,null,!count&&['Take the handcar','for dial readings'])
   for(let i=0;i<5;i++){
    const x=handleX(i)
    shown[i]+=(detents[i]-shown[i])*smooth
    const y=detentY(shown[i])
    handle(g,i,x,y)
    if(focus===i&&!solved)poly(g,ivory,x+37,y-6,x+37,y+6,x+30,y)
   }
   if(solved){
    const q=clamp((time-solvedAt)*3)
    g.save();g.translate(0,-27*(1-q))
    box(g,53,183,487,56,6,'#271b19')
    box(g,55,185,483,51,5,grad(g,185,51,'#38645a','#1c432e'))
    text(g,disc.railSignal?'Line clear':'Unbolted   ·   Open the shed doors',295,218,20,'#ffedb0')
    g.restore()
   }
  }
  check();P.run(draw)
  return {destroy(){check();P.destroy()},key(e){
   const k=e.key.toLowerCase()
   if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','enter','1','2','3','4','5','?'].includes(k))return false
   if(e.repeat)return true
   if(solved){leave();return true}
   if(k==='?'){info();return true}
   if(k==='a'||k==='arrowleft')focus=focus<0?4:(focus+4)%5
   else if(k==='d'||k==='arrowright')focus=(focus+1)%5
   else if(/^[1-5]$/.test(k))next(Number(k)-1)
   else if(k===' '||k==='enter')next(max(0,focus))
   else{
    const i=max(0,focus)
    set(i,clamp(detents[i]+(k==='arrowup'||k==='w'?1:-1),0,2))
    check()
   }
   return true
  }}
 })
}

// With the doors open the frame is back in service. Trains ring in from
// both ends and each one shows where it wants to go.
let junctionView
function signalTurn(s,api){
 const d=s.discover,kit={rect,box,line,poly,oval,ring,glow,grad,text,rivet,canvas,pr}
 junctionView??=JunctionView.make(kit,leverInk)
 FieldActivities.start(s,'signals')
 api.show('Signal box',host=>{
  const P=stage(host,'Work the junction. Red levers clear the signals. Orange, cream and blue set the points. Press 1 to 5 to throw a lever.')
  const {cv,g}=P
  let board
  const resize=()=>{P.resize(594,478,true);board=cabinet(P.k,true)}
  resize();P.listen(window,'resize',resize);signalWorks(P,s,'shed',489,443)
  let q=Junction.sound(d.signalTurn)?d.signalTurn:Junction.begin(d.signalTurns||0,s.day||1)
  if(q.done)q=Junction.begin(d.signalTurns||0,s.day||1)
  d.signalTurn=q
  const shown=q.levers.slice(),jolt=[-9,-9,-9,-9,-9]
  let t=0,focus=-1,drag,flash=-1,flashAt=-9,note='',noteTill=0,rumble=-9,hop=-9,look='left',finish=null
  const say=(words,secs=4)=>{note=words;noteTill=t+secs}
  const ring=(train)=>{
   const song={express:[1,1,1],local:[2],timber:[3,3],boat:[1,3]}[train.kind]
   song.forEach((n,i)=>chimes.push([t+i*.24,n,train.dir]))
  }
  const chimes=[]
  const calls={
   express:'No. 8 is running straight through.',local:'The local stops at the platform.',
   timber:'A load of logs for the mill.',boat:'Boats for the quay.'
  }
  const strays={
   express:'No. 8 took the wrong road. It’ll be round again.',local:'They missed their stop. The local will be round again.',
   timber:'The logs rolled right past the mill. They’ll be back.',boat:'The boats missed the quay. They’ll be back.'
  }
  function heard(name,train,clean){
   if(name==='bell'){ring(train);say(calls[train.kind],4.5);look=train.dir===1?'left':'right'}
   else if(name==='held'){api.fx('slide',.34)}
   else if(name==='waiting'){callBack(s,.55);if(!q.turn)point(needed(train))}
   else if(name==='pass'){
    api.fx('clack',.5);if(t-rumble>5){api.fx('train',.42);rumble=t}
    look=train.dir===1?'right':'left'
   }else if(name==='stray'){callBack(s,.7);say(strays[train.kind],4.5)}
   else if(name==='served'){
    if(train.kind==='timber'||train.kind==='boat')(q.loads??={})[train.kind]=(q.loads[train.kind]||0)+1
    if(clean){callBack(s,.32);hop=t}
    api.fx({timber:'drop',boat:'splash',local:'door'}[train.kind]||'chime',.4)
    api.save()
   }else if(name==='quiet'){
    const best=d.signalBest,all=q.clean===q.total
    d.signalTurns=(d.signalTurns||0)+1
    const result={clean:q.clean,total:q.total}
    finish={...result,at:t}
    if(!best||q.clean/q.total>best.clean/best.total||q.clean/q.total===best.clean/best.total&&q.total>best.total)d.signalBest=result
    Journal.remember(s,'signal-turn',all?'Every train ran through the junction without touching its brakes.':'Worked the levers until the line went quiet. The logs are at the mill and the boats are in.')
    delete d.signalTurn
    api.fx('chime',.65);api.save()
   }
  }
  // On the first turn only, a train left standing points out one lever.
  function needed(train){
   const road=Junction.kinds[train.kind].home[train.dir],v=q.levers
   if(train.dir===1){
    if(!!v[2]!==(road!=='east'))return 2
    if(road!=='east'&&!!v[3]!==(road==='mill'))return 3
    return 0
   }
   return !!v[4]!==(road==='quay')?4:1
  }
  function point(i){flash=i;flashAt=t;focus=i}
  function again(){
   // A pull meant for the last train shouldn't wipe the result.
   if(t-finish.at<1)return
   q=d.signalTurn=Junction.begin(d.signalTurns||0,s.day||1);finish=null;note='';api.fx('bell',.5);api.save()
  }
  function throwLever(i,on){
   if(finish){again();return true}
   focus=i
   const before=q.levers[i],held=Junction.pullLever(q,i,on)
   if(held){
    // It gives a little, then drops back against the lock.
    if(t-jolt[i]>.4){jolt[i]=t;api.fx('drop',.34);if(held.lever!==undefined)point(held.lever)}
    return false
   }
   if(q.levers[i]!==before){api.fx('disc',.7);api.fx(i<2?'peg':'clack',.62)}
   return true
  }
  cv.onpointerdown=e=>{
   if(drag)return
   const [x,y]=P.point(e)
   if(finish){again();return}
   if(y<246){
    const i=junctionView.hit(x-18,y-16)
    if(i>=0){point(i);api.fx('click',.4)}
    return
   }
   const i=clamp(round((x-89)/103),0,4)
   drag={id:e.pointerId,i,y,from:q.levers[i],moved:false,stuck:false};focus=i
   cv.setPointerCapture?.(e.pointerId)
  }
  cv.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const dy=P.point(e)[1]-drag.y
   if(abs(dy)>11)drag.moved=true
   if(!drag.moved||drag.stuck||finish)return
   const on=dy<-24?1:dy>24?0:q.levers[drag.i]
   if(on!==q.levers[drag.i]){if(!throwLever(drag.i,on))drag.stuck=true;drag.y=P.point(e)[1]}
  }
  cv.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const {i,moved}=drag
   drag=null
   if(!moved)throwLever(i)
  }
  cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null}
  function draw(dt){
   t+=dt
   if(!finish)for(let left=dt;left>0;left-=.03)Junction.step(q,min(left,.03),heard)
   for(let i=chimes.length-1;i>=0;i--)if(t>=chimes[i][0]){
    const [,n,dir]=chimes.splice(i,1)[0];strike(api,n,.5,dir===1?'shed':'halt')
   }
   g.clearRect(0,0,594,478);g.drawImage(board,0,0,board.width/P.k,board.height/P.k)
   const smooth=s.calm?1:min(1,dt*15)
   for(let i=0;i<5;i++)shown[i]+=(q.levers[i]-shown[i])*smooth
   const lit=t-flashAt<1.8&&(s.calm||sin((t-flashAt)*11)>-.2)?flash:-1
   const y=!s.calm&&t-hop<.5?200-abs(sin((t-hop)*12.6))*5:200
   g.save();g.translate(18,16)
   g.whole=false
   junctionView.draw(g,s,q,{t,dark:night(s),gold:s.minute<510||s.minute>1020,arms:shown,flash:lit,dog:{x:512,y,dir:look}})
   g.whole=true
   g.restore()
   for(let i=0;i<5;i++){
    const x=handleX(i),age=t-jolt[i]
    const shake=age<.32?sin(age/.32*PI)*(s.calm?5:8)*(q.levers[i]?1:-1):0
    const y=detentY(shown[i]*2)+shake
    if(lit===i)box(g,x-38,254,76,140,11,'#ffe27a66')
    handle(g,i,x,y)
    if(focus===i&&!finish)poly(g,ivory,x+37,y-6,x+37,y+6,x+30,y)
   }
   const words=finish?finish.clean===finish.total?'All '+finish.total+' ran through without a stop':finish.clean+' of '+finish.total+' never had to stop':t<noteTill?note:''
   if(words){
    caption(g,words,297,238,17)
   }
   if(finish){
    box(g,214,172,166,34,5,'#271b19');box(g,216,173,162,29,4,grad(g,173,29,'#38645a','#1c432e'))
    text(g,'Ring in more trains',297,193,16,'#ffedb0')
   }
  }
  P.run(draw)
  return {destroy(){P.destroy();if(!finish)api.save()},key(e){
   const k=e.key.toLowerCase()
   if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','enter','1','2','3','4','5'].includes(k))return false
   if(e.repeat)return true
   if(finish){again();return true}
   if(k==='a'||k==='arrowleft')focus=focus<0?4:(focus+4)%5
   else if(k==='d'||k==='arrowright')focus=(focus+1)%5
   else if(/^[1-5]$/.test(k))throwLever(Number(k)-1)
   else if(k===' '||k==='enter')throwLever(max(0,focus))
   else throwLever(max(0,focus),k==='arrowup'||k==='w'?1:0)
   return true
  }}
 })
}

// Short paths at the left edge all lead back to the parked bike.
const rooms={
 shed:{title:'Signal works',art:'shed',outside:true,needs:[...CedarRoad.assets,'workshop'],bounds:[27,381,934,505,[0,0,184,402],[752,0,960,398]],arrival:[210,446,'right']},
 meadow:{title:'Bluebell meadow',art:'meadow',outside:true,needs:CedarRoad.assets,bounds:[31,384,932,461,[0,0,225,402],[450,0,563,390]],arrival:[239,426,'right']},
 halt:{title:'Hollow Halt',art:'halt',outside:true,needs:[...CedarRoad.assets,'haltline'],bounds:[25,374,935,505,[0,0,175,410],[0,482,86,540],[876,481,960,540]],arrival:[206,432,'right']}
}
function items(s,A){
 const d=s.discover,r=s.room
 if(r==='kitchen'&&d.posy?.length)A('posy','Arrange flowers',104,355,38,44,288,374,'left')
 else if(r==='kitchen'&&window.Ceramics?.fitted?.(s,'vase'))A('kitchenVase','Look at the vase',109,372,30,27,288,374,'left')
 if(r==='yard'){
  A('rideBike','Ride the forest road',275,178,96,127,310,325)
  A('rideBike','Ride the forest road',244,233,33,72,310,325)
  return
 }
 if(!rooms[r])return
 A('rideExit','Ride the bicycle',0,275,r==='meadow'?222:190,137,142,422,'up')
 A('rideExit','To the forest road',0,126,107,184,55,422,'left')
 if(r==='shed'){
  A('worksCrossing','Look at crossing',118,163,90,126,187,408)
  A('worksPanel',d.railSignal?'Work the signal box':d.worksOpen?'Inspect the points':'Match the inspection slip',211,165,140,179,279,402)
  A('worksDoors',d.railSignal?'Line bells':'Open signal shed',368,184,173,182,450,401)
  A('worksLedger','Check the tools',544,189,172,170,630,401)
  A('pumpCar',d.railTrack?'Practice precision stops':'Inspect the line by handcar',754,258,200,132,838,416)
  A('semaphore','Look at signal',773,67,131,191,752,408)
 }else if(r==='meadow'){
  A('meadowSwing',s.p.seat?'Push off':'Sit on the swing',392,134,232,230,499,396)
  A('posy','Pick wildflowers',716,446,244,94,803,443,'down')
  A('posy','Pick wildflowers',0,446,221,94,157,437,'down')
  A('posy','Pick wildflowers',744,300,188,83,821,392,'up')
  A('oakBell','Ring the wind bell',314,122,65,199,307,391,'right')
 }else if(r==='halt'){
  A('haltBench','Take a seat',192,242,181,103,286,394)
  A('haltClock','Station clock',141,122,228,95,219,393)
  A('haltBoard',d.nightLine?'Board the Night Line':'Look down the line',396,135,468,238,670,390)
  A('lineBells','Line bells',351,213,65,100,387,391,'up')
 }
}
let roadRequest=0,oakAt=-80,oakSitting=-1,woodsAt=-20
function use(id,s,api){
 const d=s.discover
 switch(id){
  case 'rideBike':case 'rideExit':
   if(!CedarRoad.ready()){
    const pending=++roadRequest,origin=s.room
    let loading=0
    // The words stay up for as long as he waits here.
    const say=()=>{
     if(roadRequest!==pending||origin!==s.room||UI.modal.open)return
     api.toast('Loading the forest road…',2600);loading=setTimeout(say,2400)
    }
    loading=setTimeout(say,450)
    CedarRoad.load().then(art=>{
     clearTimeout(loading)
     if(roadRequest!==pending||origin!==s.room||UI.modal.open)return
     if(!art){api.toast('Couldn’t load the road. Try again in a moment.');return}
     if((s.room==='yard'||rooms[s.room])&&!UI.modal.open)boardRide(s,api)
    })
   }else boardRide(s,api)
   break
  case 'pumpCar':pumpRide(s,api);break
  case 'worksCrossing':
   api.hold('reach',.4);api.fx('peg',.64)
   api.toast(d.bellPath?'Through the bluebells, an old oak.':'Someone carved a bell into the post. Blue petals in the cracks.',3400);break
  case 'worksPanel':d.railSignal?signalTurn(s,api):switchbox(s,api);break
  case 'worksLedger':
   api.fx('cloth');api.hold()
   if(!d.railTrack)api.toast('“Brake the handcar at A, B and C. Return the readings to the green cabinet.”',4200)
   else if(!d.worksOpen)api.toast('“Each notch adds the numbers on its plate. Match all three dials.”',4200)
   else if(!d.railSignal)api.toast('The doors are unbolted.')
   else if(!d.signalTurns)api.toast('“Doors open, line open. Trains will ring in at the green cabinet.”',4200)
   else if(!d.calls?.shed)api.toast('A copper pair runs from the brass key inside to Hollow Halt.',3900)
   else if(d.loopBest==null)api.toast('On the back of the card, “Second pass. Center the pin on the red stripe.”',4500)
   else api.toast('My best run. Off by '+d.loopBest+' cm across all three stops.',3700)
   break
  case 'semaphore':
   api.fx(d.worksOpen?'train':'peg',.56)
   api.toast(d.worksOpen?'The block is clear.':'The same three marks as the green cabinet.');break
  case 'worksDoors':
   api.hold()
   if(!d.worksOpen){
    api.fx('drop',.51);api.toast('Bolted. A linkage runs to the green cabinet.');break
   }
   if(!d.railSignal){
    d.railSignal=true;woodsAt=s.elapsed;api.fx('door');api.fx('chime',.61);api.save()
    unpackSignal(s,api)
   }else bellBox(s,api)
   break
  case 'lineBells':bellBox(s,api);break
  case 'kitchenVase':api.toast(window.PotteryHome?.at(s,'vase')?.note||'A few wildflowers from the meadow would fit nicely here.');break
  case 'posy':bouquet(s,api);break
  case 'meadowSwing':FieldActivities.start(s,'swing');swingSeat(s,api);break
  case 'oakBell':
   oakAt=s.elapsed;api.fx('chime',.9);api.hold()
   d.oakChime=true;api.save();break
  case 'haltClock':
   api.hold();api.fx('clack',.53)
   api.toast(d.nightLine?'The station clock is ticking again.':'A stopped clock. Under the dust, the same mark as the model railway.',3650)
   break
  case 'haltBench':api.sit(277,338,'right');api.dog(355,391);break
  case 'haltBoard':
   if(d.nightLine){
    api.fx('train',.7);api.go('carriage')
   }else{
    api.hold();api.fx('peg',.47)
    api.toast('The rails hum faintly. Someone’s been polishing them.',3200)
   }
   break
  default:return false
 }
 return true
}
function edge(s,api,dx,dy){
 if(!rooms[s.room])return
 if((dx<-.55&&s.p.x<37)||(dy<-.65&&s.p.x<109&&s.p.y<416)){
  api.act('rideExit');return true
 }
}
// A little paper cone is tied to the rear rack, leaving the basket to
// the passenger. The bunch stays with the bike on all the stops home.
function packet(g,s,lift){
 g.save();g.translate(-52,-69);g.rotate(-.58+.022*lift)
 poly(g,'#3e2724',-6,3,-14,-15,6,-17,9,1)
 poly(g,'#be8047',-5,1,-11,-13,4,-16,7,0)
 poly(g,'#f3cd85',-5,1,-10,-12,1,-12)
 for(const {kind,x,y} of s.discover.posy){
  const u=x*.1-4,v=y*.09-2
  line(g,0,-3,u,v,1.7,'#48522d')
  line(g,u,v+7,u+4,v+3,1.9,'#5c822c')
 }
 g.scale(.18,.18)
 for(const {kind,x,y} of s.discover.posy)flower(g,kind,x*.56-22,y*.51-14)
 g.restore()
 for(const x of [-59,-49])tube(g,x,-78,x+2,-68,1.2,'#67442d','#ffd776')
}
let parkedPlate
function parked(g,s,t,dark){
 const x=s.room==='shed'?104:s.room==='meadow'?145:95,y=s.room==='shed'?365:s.room==='meadow'?407:402
 g.save();g.translate(x,y)
 // Warm brown looks red on ground lit by the moon.
 oval(g,-1,0,75,5,dark?'#070b2277':'#1a0e1a77')
 for(const k of [-1,1])oval(g,k*39,k*1.1,12,2.8,dark?'#060a1ecc':'#1d121bdd')
 // The bike is opaque in the moonlight. Shade the actual metal and wicker
 // instead of fading spokes, tyres and wildflowers into whatever is behind.
 if(dark){
  const c=parkedPlate??=canvas(224,156),b=c.getContext('2d')
  b.save();b.clearRect(0,0,c.width,c.height)
  b.translate(112,144);b.scale(-1.1066,1.1066);b.rotate(-.032)
  rider(b,s,t,.62,1,false,false,true)
  b.restore();SceneRaster.dusk(b,'#0c1638a4',.4)
  g.drawImage(c,-84,-108,168,117)
 }else{
  g.scale(-.83,.83);g.rotate(-.032)
  rider(g,s,t,.62,1,s.bikeLight,false,true)
 }
 g.restore()
}
// The same little turnout rides on the yellow handcar in the photograph
// and at Signal Works. Render the bundle once on the room's native grid.
const turnoutArt=[]
function turnout(g,dark){
 let tile=turnoutArt[+dark]
 if(!tile){
  tile=turnoutArt[+dark]=canvas(75,43)
  const b=tile.getContext('2d'),{line,dot,box,oval,noise}=SceneRaster.pens(b)
  const [shade,edge,walnut,wood,brass,shine,red,twine,paper]=dark?
   ['#120f1f','#231b23','#513531','#79462f','#b87335','#ffd272','#6d2421','#ab3821','#c98b5d']:
   ['#220e18','#392017','#743414','#b96825','#da8c32','#ffe499','#8e2314','#d63d15','#ffce7b']
  oval(36,34,34,4,'#2d0f1397')
  oval(39,32,27,4,'#180711b3')
  // Wooden sleepers in the top of the open tool case.
  box(6,18,60,15,edge);box(8,19,56,11,shade)
  for(let j=0;j<13;j++){
   const x=8+4.45*j,y=16-(j>6?(j-6)*1.24:0)
   box(x,y+1,4,26-y,walnut);box(x,y,3,23-y,wood);dot(x,y,brass,3)
   dot(x,24,edge,2)
  }
  for(const q of [0,3]){
   line(6,17+q,64,17+q,shade,2)
   line(6,16+q,64,16+q,shine)
   for(let j=0;j<5;j++){
    const y=16+q
    line(34+6*j,y-j*j*.38+1,40+6*j,y-(j+1)**2*.38+1,edge,2)
    line(34+6*j,y-j*j*.38,40+6*j,y-(j+1)**2*.38,shine)
   }
  }
  box(6,23,60,10,edge);box(7,24,58,6,walnut);dot(7,23,brass,58)
  for(let i=0;i<56;i++)dot(7+noise(i)*54,25+noise(i+320)*5,i%3?wood:edge,1+i%3)
  for(const x of [8,62]){box(x,23,3,9,brass);dot(x,23,shine,2);dot(x+1,27,edge)}
  // The same red binding as the postcards. The bow sits above the rails.
  box(24,15,5,19,edge);box(24,15,4,18,red);box(25,15,1,17,twine)
  line(25,16,20,10,red,2);line(20,10,18,14,twine,2);line(18,14,25,16,red,2)
  line(26,16,34,11,red,2);line(34,11,34,15,twine,2);line(26,16,34,15,red,2)
  box(23,14,5,5,red);dot(24,14,twine,3)
  box(35,25,17,5,paper);dot(37,27,walnut,6);dot(45,27,edge,4)
  if(dark)SceneRaster.dusk(b,'#17264caa')
 }
 SceneRaster.stamp(g,tile,892.5,337.5,35,33)
}
RailPostcards.turnout=turnout
function instrumentSlip(g,d,dark){
 const count=d.railTrack?3:d.haltStamps||0
 if(!count||d.worksOpen)return
 const x=284.25,y=235.5
 g.save();g.translate(x,y)
 rect(g,-25,-5,51,15,'#16121496')
 rect(g,-26,-7,50,14,dark?'#443b3b':'#d39c58')
 rect(g,-25.5,-6.75,48.75,12,dark?'#918365':'#ffe7a1')
 for(let i=0;i<3;i++){
  const dx=(i-1)*16
  if(i)line(g,dx-8,-5,dx-8,3,.75,'#bd7e42')
  if(count>i){
   ring(g,dx,-1,3.75,1.3,'#882d1a')
   rect(g,dx-1.5,-2,3,2,'#a84322')
  }else rect(g,dx-3,1,6,.75,'#995e33')
 }
 for(const x of [-25.5,21]){rect(g,x,-7,4,6,'#76502b');rect(g,x,-7,3,.75,'#ffcc68')}
 if(dark)rect(g,-26,-7,50,14,'#15244855')
 g.restore()
}
// The miniature semaphore is laid on its side in a felt-lined case.
// Its red arm, brass mast and black foot recur on the basement table.
function unpackSignal(s,api){
 api.show('The crossing keeper’s box',host=>{
  const paper=document.createElement('div')
  paper.className='signal-case'
  paper.style.setProperty('--cedar-work','url("'+asset('worktop.png')+'")')
  paper.innerHTML='<section><canvas width="660" height="311" aria-label="A miniature brass semaphore with a red arm in its wooden case"></canvas><button>Take the signal home</button></section>'
  host.append(paper)
  const g=paper.querySelector('canvas').getContext('2d')
  g.imageSmoothingEnabled=false
  box(g,9,18,648,289,12,'#1c101794')
  box(g,3,7,648,291,12,'#341920')
  box(g,6,5,641,282,10,grad(g,0,282,'#ffd180','#884629','#713619','#ab5725','#d58741'))
  box(g,14,12,626,267,6,'#512819')
  box(g,18,16,618,257,5,'#25151c')
  box(g,23,20,608,249,3,grad(g,20,249,'#111621','#1e343b','#274044','#1c3438','#132b37'))
  grit(g,636,280,5600)
  for(const x of [105,509]){
   rect(g,x,4,54,23,'#452218')
   rect(g,x,2,53,21,grad(g,2,21,'#efbd64','#a16531','#ffe39a','#b57435'))
   for(const k of [8,45])rivet(g,x+k,14,3)
   for(let n=0;n<6;n++)rect(g,x+12+n*5,2,2,7,'#804e26')
  }
  box(g,287,268,80,26,3,'#401e1a');box(g,290,268,74,20,3,grad(g,268,20,'#ffdf8d','#945625','#c28632'))
  box(g,312,269,28,11,3,ink)
  for(const x of [298,353])rivet(g,x,278,3)
  // Lacquered brass and a cast iron base.
  g.save();g.translate(95,145)
  for(let k=0;k<2;k++){
   const shade=!k
   g.save()
   if(shade){g.translate(8,11);g.globalAlpha=.44}
   const field=shade?'#090b17':'#221820'
   box(g,-31,-72,40,142,5,field)
   box(g,-5,-56,54,110,6,field)
   box(g,41,-29,28,58,3,field)
   rect(g,63,-11,421,24,field)
   box(g,412,-64,77,126,27,field)
   if(!shade){
    box(g,-27,-68,29,134,3,grad(g,-68,134,'#746051','#37282b','#201923','#3c3430','#19131d'))
    box(g,-3,-50,46,99,4,grad(g,-50,99,'#d78328','#b9621e','#7a3417','#582918'))
    for(const x of [-22,35])for(const y of [-40,37])rivet(g,x,y,4)
    rect(g,45,-24,20,48,grad(g,-24,48,'#997346','#ffd577','#c9792a','#6e3921'))
    rect(g,62,-9,428,20,grad(g,-9,20,'#935722','#ffe798','#dc872b','#92501f','#64301b'))
    for(let i=0;i<5;i++){
     const x=54+i*80
     tube(g,x+5,13,x+5,35,4,'#be7027','#eed486')
     rivet(g,x+5,15,3)
    }
    tube(g,20,34,432,34,4,'#9c612b','#e4ca89')
    for(const x of [68,134,289,409]){box(g,x,-12,10,25,2,'#533124');rect(g,x+2,-11,6,24,grad(g,-11,23,'#f3b351','#fde2a5','#77411f','#4c2818'))}
    box(g,415,-62,71,123,24,grad(g,-62,123,'#dfaa52','#99441e','#fcbd5f','#ac5d24'))
    box(g,418,-58,65,116,22,grad(g,-58,116,'#402a20','#41282a','#301b1f','#211620'))
    for(const [i,c] of ['#9d2416','#b7651d','#2b784d'].entries()){
     const y=-36+36*i
     oval(g,453,y,15,15,'#1f1319');ring(g,453,y,14,1.6,'#d9974d')
     oval(g,453,y,12,12,c)
     for(let j=-2;j<=2;j++)rect(g,451+j*4,y-6,2,14,'#ffca722e')
     oval(g,449,y-5,4,2.6,'#ffefc694')
    }
   }
   g.save();g.translate(432,-28);g.rotate(-.12)
   box(g,-15,-64,35,102,6,field)
   if(!shade){
    rect(g,-12,-62,29,97,grad(g,-62,97,'#fc8446','#cf2c18','#822111'))
    rect(g,-11,-41,28,15,'#f4e0ad');rect(g,-10,-60,3,89,'#ffe99c80');rivet(g,2,22,6)
   }
   g.restore();g.restore()
  }
  g.save();g.translate(108,62);g.rotate(.027)
  rect(g,3,5,248,45,'#0e1016a0');rect(g,0,0,248,45,'#f2ce8f')
  text(g,'NO. 8   /   VALLEY RAILWAY',124,28,15,'#693222')
  g.restore();g.restore()
  const close=()=>api.close()
  paper.querySelector('button').onclick=close
  return {key(e){if(e.key===' '||e.key==='Enter'||e.key.toLowerCase()==='e'){close();return true}return false}}
 })
}

// Short ripples cross just the open wedges of the inlet between the
// trees. The train hides the entire view when it pulls into the halt.
const waterAt={
 meadow:[[727,703,242,258],[767,759,234,252],[803,771,237,250],[689,708,254,266]],
 shed:[[851,852,256,280],[889,890,256,285]],
 halt:[[685,695,236,253],[758,785,254,271],[802,800,252,289],[854,838,255,265]]
}
function inletLight(g,s,t,dark){
 const {snap}=SceneRaster,sky=ValleyDay.at(s)
 const light=(1-.86*s.rain)*(1-.65*sky.fog)*(dark?.21:.71)
 const gold=s.minute<509||s.minute>981
 g.save()
 g.fillStyle=dark?'#91cafa':gold?'#ffe8a8':'#e6ffff'
 let n=0
 for(const [a,b,top,base] of waterAt[s.room]){
  for(let i=0;i<18;i++,n++){
   const f=pr(n*3),centre=a+(b-a)*f
   const x=centre+(pr(n+65)-.5)*32,y=top+(base-top)*f
   const wave=sin(t*(1.4+pr(n+238)*1.6)+y*.76+x*.13)
   if(wave<.43)continue
   const k=(wave-.43)/.57
   g.globalAlpha=light*k*k
   g.fillRect(snap(x+1.5*sin(.8*t+n)),snap(y),snap(.75+pr(n+191)*6.75*k),.75)
  }
 }
 g.restore()
}
// Water collects at the corners of the tin roof, then falls clear of
// the fascia. Keep the drops behind the parked bicycle and passersby.
function eaves(g,s,t,dark){
 if(s.rain<.14)return
 const {snap}=SceneRaster
 const points=s.room==='shed'?[[160,161,360],[742,159,363]]:[[464,166,348],[67,139,349]]
 g.save()
 g.fillStyle=dark?'#85b7dc':'#cbf5ff'
 for(const [x,y,bottom] of points){
  const age=(t+x*.67)%(2.7+pr(x)*1.95)
  const z=clamp((age-.72)/.61),u=snap(x+z*z*2)
  g.globalAlpha=s.rain*(dark?.53:.76)
  if(age<1.33){
   const h=1+2*clamp(age/.72)+5*z
   g.fillRect(u,snap(y+(bottom-y-h)*z*z),1.5,snap(h))
  }else if(age<1.63){
   const k=(age-1.33)/.3
   g.globalAlpha*=1-k
   for(const side of [-1,1])g.fillRect(snap(u+side*6*k),snap(bottom-4*sin(k*PI)),1.5,.75)
  }
 }
 g.restore()
}
// Smoke and steam in round, hard-edged puffs. Wind disperses the smoke
// above the workshop. At the halt the brake line vents just on arrival.
let plume,haltAt=-10
function vent(g,s,t,dark,brake=false){
 if(s.calm)return
 const age=s.elapsed-haltAt
 if(brake&&(age<.55||age>4))return
 const wind=ValleyDay.at(s).wind,puffs=[]
 for(let j=0;j<(brake?34:16);j++){
  const u=brake?(age-.55-j*.055)/1.5:(t*.38+j/16)%1
  if(u<=0||u>=1)continue
  const f=sin(j*3.75+u*4),side=pr(j+31)-.5,far=.45+.75*pr(j+67)
  // Each swells as it leaves and is eaten away at the end.
  const r=(brake?1.4+(3+6*pr(j+7))*u**.5:(2+9*u)*(.8+.35*pr(j+7)))*Math.min(1,(1-u)*2.2)
  // The brake blows out flat along the ballast, then curls up and thins.
  puffs.push(brake?[582-78*far*(1-(1-u)**2.2)+20*u*u*wind,337+side*24*u-22*u*u*(.4+far)+2*f*u,r]:[618+u*(f*7-52*u*wind),35-u*62,r])
 }
 if(!puffs.length)return
 const k=4/3,w=280,h=180,left=brake?610:680,top=brake?320:-60
 plume??=canvas(w,h)
 const a=plume.getContext('2d')
 a.clearRect(0,0,w,h)
 const tones=dark?['#4d5f8f','#7185b3','#a3b5d8']:['#aeb3c4','#dcdde2','#fbf8ee']
 // All the shaded sides go down first, so the puffs join into one cloud.
 for(const [n,tone] of tones.entries()){
  a.fillStyle=tone
  for(const [x,y,size] of puffs){
   const r=size*k*[1,.8,.45][n],cx=x*k-left-r*[0,.08,.34][n],cy=y*k-top-r*[0,.16,.5][n]
   for(let v=-Math.floor(r);v<=r;v++){
    const reach=Math.round(Math.sqrt(r*r-v*v)*.98)
    if(reach>0)a.fillRect(Math.round(cx)-reach,Math.round(cy)+v,reach*2,1)
   }
  }
 }
 g.save();g.imageSmoothingEnabled=false
 g.globalAlpha=brake?.66:.62
 g.drawImage(plume,left/k,top/k,w/k,h/k)
 g.restore()
}
function shed(g,s,v,t,dark,dawn){
 const d=s.discover,ready=!!d.worksOpen,refined=s.shedArt==='refined'&&window.RailStops
 let opening=0
 if(d.railSignal)vent(g,s,t,dark)
 if(d.railSignal){
  const img=Discover.art('workshop')
  if(img){
   const k=s.calm?1:clamp((s.elapsed-woodsAt)*1.7)
   opening=k*(2-k)
   const w=81*opening
   if(refined&&opening>0&&opening<1)RailStops.fold(g,opening)
   g.save();g.beginPath();g.rect(451-w,184,w*2,173);g.clip()
   Woods.background(g,img,{...s,room:'workshop'},v,t,dark,dawn)
   if(dark){
    g.globalAlpha=.67;g.drawImage(img,0,0,960,540);g.globalAlpha=1
    glow(g,461,216,62,'#ff9d3173')
   }
   g.restore()
   if(dark)glow(g,453,359,106,'#ff9b373f')
   // Sun on the exposed brass in the doorway. It settles once the
   // mechanism is running. No indicator is added outside the machine.
   if(!s.calm&&!d.calls?.shed&&k===1&&!dark){
    const a=(t%6.9)*1.65
    if(a<1){
     g.save();g.globalAlpha=sin(a*PI)*.77
     glow(g,458+21*a,282,11,'#ffef9298')
     rect(g,459+19*a,281,3,1.6,ivory)
     g.restore()
    }
   }
  }
 }
 if(dark){
  glow(g,283,257,122,'#e386343e')
  glow(g,816,343,106,'#fa86253e')
  lantern(g,354.5,228.5,6.5,7.5,46,'#ffa837',opening>0)
  lantern(g,654,275,7,8.5,42,'#ff5a2b',opening>0)
  for(const [x,y] of [[257,217],[285,217],[314,217]])glow(g,x,y,18,'#ffcf6688')
 }
 if(greeting?.room==='shed'&&s.elapsed-greeting.pulse<.21)glow(g,462,217,77,'#ffba5379')
 // Fluted signal glass catches light under the painted hood.
 const col=ready?'#53ea90':'#ff3f1f'
 if(refined){
  const needles=targets.map((_,i)=>angle(reading(d.pointLevers||[0,0,0,0,0],i)))
  g.save();g.resetTransform()
  RailStops.signals(g,d,dark,opening,needles,leverInk)
  g.restore()
  glow(g,808,113,dark?51:28,col+'85')
 }else originalSignals(g,d,dark,ready,col)
 if(!d.railTrack)turnout(g,dark)
 instrumentSlip(g,d,dark)
 // Fastened to the existing post on the forest road.
 Woods.sign(g,34,254,true,'ROAD',dark,false)
}
// Each lantern keeps its painted frame after dark. The flame shows through
// the glass, and the boards behind it come up out of the shade.
const lit=new Map()
function lantern(g,x,y,rx,ry,reach,col,open){
 glow(g,x,y,90,'#f486215c');glow(g,x,y,32,col+'48')
 const img=Discover.art('shed')
 if(!img)return
 if(!lit.has(x)){
  const k=img.width/960,n=round(reach*2*k),c=canvas(n,n),a=c.getContext('2d')
  a.scale(k,k);a.translate(reach-x,reach-y)
  a.drawImage(img,0,0,960,540)
  const light=a.createRadialGradient(x,y,ry,x,y,reach)
  light.addColorStop(0,'#000000b8');light.addColorStop(.5,'#00000070');light.addColorStop(1,'#00000000')
  a.globalCompositeOperation='destination-in';rect(a,x-reach,y-reach,reach*2,reach*2,light)
  lit.set(x,c)
 }
 g.save()
 // Light stops at the doorway once the doors are open.
 if(open){g.beginPath();g.rect(0,0,369,540);g.rect(533,0,427,540);g.clip()}
 g.drawImage(lit.get(x),x-reach,y-reach,reach*2,reach*2)
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);g.clip()
 g.drawImage(img,0,0,960,540)
 g.globalCompositeOperation='screen'
 glow(g,x,y+1,ry*1.3,col)
 glow(g,x,y+1,ry*.55,'#ffe9a0')
 g.restore()
}
function originalSignals(g,d,dark,ready,col){
 oval(g,808,113,8.5,8.5,ready?'#17432e':'#701919')
 glow(g,808,113,dark?49:29,col+'87')
 oval(g,808,113,6,6,ready?'#319b61':'#be230b')
 oval(g,808,112,5,4.6,col);rect(g,806,109,3,2,'#fff5bc')
 for(const x of [-4,-1,2])rect(g,808+x,110,1,6,'#fff5b847')
 // Match the five original cast handles exactly. Each plastic grip
 // travels in its own recessed channel on the green steel panel.
 const plate=Discover.art('shed')
 for(const [i,u] of [439,467,495,524,551].entries()){
  const x=u*960/1672,y=276-(d.pointLevers?.[i]||0)*10
  box(g,x-4,246,8,36,1.7,dark?'#445367':'#817e50')
  box(g,x-3.75,245.5,7.5,35,1.7,dark?'#101b2d':'#142a24')
  rect(g,x-3,247,5,32,dark?'#162336':'#243f33')
  rect(g,x-1.5,248,3,32,dark?'#090e21':'#151a1c')
  for(let j=0;j<3;j++)rect(g,x+3.5,255+j*10,1.5,.75,dark?'#677481':'#cfac70')
  rect(g,x-1,y,2,280-y,dark?'#354051':'#704d38')
  rect(g,x-.3,y,1,280-y,dark?'#8694a7':'#ffdc9b')
  box(g,x-5.5,y-6,7,16,2,'#0d17288c')
  if(plate){
   g.save();g.beginPath();g.roundRect(x-3.3,y-8.5,6.6,17,2.4);g.clip()
   g.drawImage(plate,u-5.4,431,10.8,34,x-3.3,y-8.5,6.6,17)
   if(dark)rect(g,x-4,y-9,8,18,'#0d1a41a1')
   g.restore()
  }
 }
 if(ready&&!d.railSignal){
  // The released latch swings free, leaving the steel staple exposed.
  rect(g,447,267,13,21,dark?'#39261b':'#84401c')
  ring(g,457,275,4.5,2,brass,PI,1.84*PI)
  box(g,449,275,10,8,1,'#f2ad42');rect(g,454,277,2,4,ink)
  line(g,454,206,454,350,2,'#1f1014')
 }
}
// One gust moves across the field. Long grasses yield first. The empty
// swing lags behind, and the iron bell barely shifts on its hook.
function meadowWind(s,x){
 if(s.calm)return 0
 const w=ValleyDay.at(s).wind,a=s.elapsed-x/310
 return (.16+w)*(.38+.67*sin(a*1.31)+.34*sin(a*2.25+.73)+.2*sin(a*4.31))
}
function oats(g,s,dark){
 const {snap}=SceneRaster
 const colors=dark?['#101d30','#2c4154','#55678c','#6b7e96']:['#49520f','#879429','#d1b044','#ffdf80']
 for(const [x,y,size] of [[72,540,51],[194,540,45],[312,540,67],[602,540,46],[720,540,55],[894,540,75],[441,346,19],[584,359,23],[839,370,28]]){
  const gust=meadowWind(s,x)
  for(let j=0;j<4;j++){
   const seed=3*x+j,h=size*(.63+.37*pr(seed)),r=x+j*5
   const lean=(pr(seed+91)-.35)*.95
   const bend=gust*(.13+.13*pr(seed+322))
   const tip=r+h*(lean+bend),lift=y-h+abs(lean+bend)*h*.22
   const stalk=size>40
   for(const k of [0,1]){
    g.lineWidth=stalk?(k?1:2):.75
    g.strokeStyle=colors[k]
    g.beginPath();g.moveTo(r+k*.6,y)
    g.quadraticCurveTo(r+k*.6+h*lean*.24,y-h*.63,tip+k*.6,lift)
    g.stroke()
   }
   const step=stalk?1.5:.75
   for(let l=0;l<6;l++){
    const side=l%2?1:-1
    const u=snap(tip+step*(side*.85+(lean+1.3*bend)*l)),v=snap(lift-step*l)
    rect(g,u,v,step*1.5,step*2,colors[1])
    rect(g,u,v,step*1.5,step,colors[side<0?2:3])
   }
  }
 }
}
function bellTree(g,s,v,t,dark){
 window.Pastimes?.kite(g,s,dark,meadowWind(s,860))
 oats(g,s,dark)
 oakSeat(g,s,v,dark)
 if(s.meadowArt!=='refined')text(g,'ROAD',59,299,14,dark?'#97a7c8':ivory)
 const gust=meadowWind(s,344)
 const dt=s.elapsed-oakAt,wiggle=s.calm?0:.043*gust+sin(dt*11)*.35*clamp(1-dt/3)
 // A bronze bell tied to the same limb as the swing. The dark bronze
 // catches narrow bands of sky blue and yellow from the clearing.
 g.save();g.translate(344,111)
 const metal=dark?['#0e1126','#2a2740','#453f55','#716879','#9a91a0','#d3d5e4']:['#251419','#673018','#a74c19','#d47520','#ffb82f','#ffef9b']
 line(g,0,-13,0,58,2.1,metal[0])
 line(g,.35,-10,.35,56,.85,metal[3])
 for(let j=-12;j<1;j+=3){
  line(g,-3,j+1,3,j,2.8,metal[0]);line(g,-2,j+.8,3,j,.9,metal[4])
 }
 g.translate(0,56);g.rotate(wiggle)
 oval(g,0,3,5.5,7,metal[0]);oval(g,0,3,4.5,6,metal[3]);oval(g,0,3,3,4,metal[0])
 rect(g,-1,-4,3,2,metal[5])
 // Paint each row of the spun shell in broad reflected bands. A few
 // worn spots interrupt the light along the flared skirt.
 for(let j=0;j<24;j++){
  const r=round(j<7?4+6*sin(j*.23):j<16?10:j<22?10+(j-15)*.8:15)
  const y=j+2
  rect(g,-r-1,y,r*2+2,1.2,metal[0])
  if(j===0||j===20)continue
  const hi=j<5||j===16||j===21
  for(const [start,end,k] of [[-1,-.8,1],[-.8,-.6,2],[-.6,-.42,3],[-.42,.15,2],[.15,.56,4],[.56,.76,3],[.76,1,1]]){
   const a=round(start*r),b=round(end*r)
   rect(g,a,y,b-a,1.05,metal[min(5,k+(hi?1:0))])
  }
  if(j<9||j>11&&j<17)rect(g,round(r*.31),y,2,1.1,metal[5])
  if(j%3)rect(g,-r+1,y,1,1,'#9ca57c91')
  rect(g,round((pr(j+13)-.5)*r*1.6),y,1+j%2,.8,j%2?(dark?'#c3cbe45c':'#ffe69371'):'#380f3683')
 }
 oval(g,0,25,16,3.1,metal[0]);oval(g,0,25,14.5,2.5,metal[3]);oval(g,0,25,13,1.7,metal[0])
 rect(g,2,26,8,.75,metal[4])
 g.translate(0,25)
 // Pull the knotted end down to the outstretched hand.
 g.save()
 g.rotate(-wiggle)
 const tug=s.calm?0:clamp(1-dt/.52)
 const drift=s.calm?0:(1-tug)*gust*4+5*sin(dt*8)*clamp(1-dt/2)
 const end=115+11*tug
 line(g,0,6,drift,end,2.25,metal[0])
 line(g,.4,6,drift+.4,end,.82,metal[4])
 for(let j=48;j<end;j+=4)rect(g,drift*j/end-.8,j,1.7,.75,metal[2])
 g.translate(drift,end)
 oval(g,0,0,4,7,metal[0])
 oval(g,0,-.5,3,5.5,metal[2])
 rect(g,.6,-4,1,6,metal[4])
 rect(g,-1,-6,2,1,metal[5])
 g.restore()
 if(!s.calm)g.rotate(-wiggle*2+.36*sin(dt*13)*clamp(1-dt/4))
 oval(g,0,4,3.4,4,metal[1]);oval(g,1,3,2,2,metal[4])
 line(g,0,7,0,15,1.3,ink)
 if(!s.calm)g.rotate(-.21*gust+.045*sin(t*2.6))
 poly(g,'#131b2d',-6,13,6,13,5,49,0,46,-5,48)
 poly(g,dark?'#1c2a53':'#125370',-5,14,5,14,4,47,0,44,-4,46)
 poly(g,dark?'#253b62':'#3696a6',-3,14,4,14,-1,44,-4,46)
 rect(g,-4,15,8,1,metal[4]);rect(g,-4,41,7,1,'#ffdf8754')
 for(const y of [21,29,37]){
  rect(g,-2,y,4,1.5,dark?'#8d8777':'#f5d68e')
  rect(g,-1,y-1.5,1.6,4.5,dark?'#b09d78':'#ffe291')
 }
 g.restore()
 if(dark){
  if(s.discover.oakChime&&s.p.seat&&!s.calm){
   // Fireflies drift in behind the ropes on rainy evenings as well.
   for(let i=0;i<5;i++){
    const a=t*.84+i*2.19
    const x=495+(v.swing?.x||0)*.63+91*sin(a)+17*cos(a*2.7),y=258+55*sin(a*1.42)
    const light=.5+.5*sin(a*2.6)
    g.save();g.globalAlpha*=.3+.7*light
    SceneRaster.spark(g,x,y,9,'#a5b83a',light>.38&&'#ffef91',1.6)
    g.restore()
   }
  }
  return
 }
 // Butterflies shelter while it rains.
 if(s.rain>.18)return
 const linger=oakSitting>=0&&s.p.seat?clamp((s.elapsed-oakSitting-1.2)/3):0
 for(let j=0;j<6;j++){
  const u=t*1.12+j*3.1
  const x=612+159*sin(j*5.64+u*.4)+sin(u*3)*16
  const y=274+59*cos(j*1.71+u*.43)+sin(u*2)*16
  const k=linger*(s.discover.oakChime?1:.42)
  const bx=x+(502+(v.swing?.x||0)-x)*k+43*sin(u)*k, by=y+(259-y)*k+39*cos(u)*k
  // Arc over the little shingled roof on the way to the swing.
  const f=clamp((96-abs(bx-660))/44),lift=f*f*(3-2*f)
  butterfly(g,bx,by-(by-248)*.66*lift-18*lift,u,j===4&&s.discover.oakChime)
 }
}
function butterfly(g,x,y,t,blue){
 const spread=.23+.77*abs(sin(9*t))
 const {snap}=SceneRaster
 g.save();g.translate(snap(x),snap(y));g.rotate(.21*sin(3*t))
 const ink=blue?'#252344':'#56301f'
 const gold=g.createLinearGradient(0,-6,0,4)
 gold.addColorStop(0,blue?'#b9fcff':'#ffeb84')
 gold.addColorStop(.5,blue?'#59cfef':'#ffac22')
 gold.addColorStop(1,blue?'#274794':'#e34e0a')
 for(const side of [-1,1]){
  g.save();g.scale(side*spread*(blue?1.16:1),1)
  g.beginPath();g.moveTo(0,.8)
  g.bezierCurveTo(.5,-3.3,4.8,-6.8,6.2,-6.2)
  g.bezierCurveTo(7.5,-5.3,5.3,-1.5,4.2,-1)
  g.bezierCurveTo(6.4,.6,3.5,5.6,.4,2.8)
  g.closePath();g.fillStyle=gold;g.fill()
  g.lineWidth=1.08;g.strokeStyle=ink;g.stroke()
  line(g,.7,.5,4.3,-1,.7,ink+'ae')
  rect(g,4.7,-5.6,1.1,1.2,ivory)
  g.restore()
 }
 line(g,0,-2.6,0,3.2,1.4,ink)
 g.restore()
}
// The face, the name and the line box as they glow after dark, laid over the
// dim ones while the sky changes. Only the minute hand moves on it.
let lampPlate,lampKey
function litSigns(s,open){
 const key=[floor(s.minute),open,!!s.discover.calls?.halt].join()
 if(key!==lampKey){
  const c=lampPlate??=canvas(1280,720),g=c.getContext('2d')
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1280,720);g.imageSmoothingEnabled=false
  g.save();g.scale(4/3,4/3);linePost(g,s,true);g.restore()
  RailStops.clock(g,s.minute,true,open)
  lampKey=key
 }
 return lampPlate
}
function platform(g,s,v,t,dark,dawn){
 const open=!!s.discover.nightLine
 // The lamps come up while the light goes, not all at once after it.
 const lamp=dark?1:window.WeatherArt?.hour?.(s).night||0
 if(open){
  const img=Discover.art('haltline')
  // A second full painting keeps the platform, shelter and carriage
  // registered. The cache key must differ from the abandoned platform.
  if(img){
   Woods.background(g,img,{...s,room:'haltline'},v,t,dark,dawn)
   if(lamp){
    g.save();g.globalAlpha=lamp
    glow(g,673,248,270,'#f8972a21')
    g.save();g.globalAlpha=.89*lamp;g.beginPath()
    for(const [x,w] of [[412,57],[478,64],[550,58],[738,59],[807,63],[881,33],[940,20]])g.rect(x,211,w,60)
    g.rect(638,200,69,110);g.rect(631,310,82,42);g.rect(616,218,13,14);g.rect(717,217,13,14)
    g.clip();g.drawImage(img,0,0,960,540);g.restore()
    for(const x of [438,528,570,778,814,904])glow(g,x,245,51,'#ff8b3080')
    for(const x of [624,724])glow(g,x,226,33,'#ff9d3aad')
    glow(g,671,360,100,'#ffa53f50')
    // The field of light widens and breaks up on the plank edges.
    const beam=grad(g,352,124,'#ffb84620','#ff8d250c','#ff732000')
    for(let j=0;j<5;j++){
     const w=5*j
     poly(g,beam,630+j,353,713-j,353,781+w,480,604-w,480)
    }
    for(let j=0;j<56;j++){
     const y=round(361+pr(176+j)*95)
     const x=round(642+(y-362)*.15+pr(39+j)*52)
     rect(g,x,y,round(5+pr(71+j)*18),.75,y<406?'#ffba541b':'#ffb44810')
    }
    g.restore()
   }
   if(lamp<1){g.save();g.globalAlpha=1-lamp;glow(g,668,205,50,'#ffc13a39');g.restore()}
   vent(g,s,t,dark,true)
  }
 }
 // The painting is already dimmed. The post, the clock and the boarding
 // plate go on top of it, so they need the same rain and dusk.
 const refined=s.haltArt==='refined'&&window.RailStops
 WeatherArt.settle(g,s,dark,to=>{
  linePost(to,s,dark)
  if(!refined)return
  to.save();to.resetTransform()
  RailStops.clock(to,s.minute,dark,open)
  to.restore()
 })
 if(refined&&!dark&&lamp){
  g.save();g.globalAlpha=lamp;g.drawImage(litSigns(s,open),0,0,960,540);g.restore()
 }
 glow(g,868,dark?146:140,42,dark?'#ffae3778':'#ffcc576f')
 oval(g,868,140,4,5,'#fff3b8')
 if(refined)return
 g.save();g.translate(304,173);g.rotate(.06)
 if(dark){
  box(g,-49,-12,97,24,6,grad(g,-11,22,'#735342','#9b7850','#614737'))
  for(let j=0;j<28;j++)rect(g,87*pr(j)-42,16*pr(j+10)-8,3*pr(j+3),1,'#49363435')
  for(const x of [-45,44])rivet(g,x,0,1.5)
 }
 text(g,'HOLLOW HALT',0,4,12,dark?'#fff2bc':'#522f20');g.restore()
 // Only a running line advances the old waiting-room clock.
 if(open){
  // The rim and bracket belong to the platform painting. Redraw the
  // whole enamel face inside that rim so no old hand or half numeral
  // shows through. The glass is in shade after the last light.
  g.save()
  g.translate(205,176)
  const shadow=dark?'#101426':ink
  const glaze=dark?['#182544','#465271','#3b4862']:dawn?['#ab6833','#ffdb97','#e0a459']:['#bd8349','#ffe3ad','#f7cb88']
  oval(g,0,0,19.8,19.8,shadow)
  oval(g,0,0,19,19,grad(g,-19,38,...glaze))
  for(let j=0;j<12;j++){
   g.save()
   g.rotate(j*tau/12)
   rect(g,-.53,-17.6,1.08,j%3?3:1.3,shadow)
   g.restore()
  }
  // Roman numerals on the four quarters remain readable at 50 px.
  for(const [x,y,glyph] of [[-4,-15,'XII'],[11,-2,'III'],[-3,11,'VI'],[-16,-2,'IX']]){
   let u=x
   for(const c of glyph){
    if(c==='I'){rect(g,u,y,1,4,shadow);u+=2;continue}
    line(g,u,y,u+2.6,y+4,1,shadow)
    line(g,u+2.6,y,c==='X'?u:u+1.8,y+4,1,shadow)
    u+=4
   }
  }
  for(const [m,l,w] of [[60,12.5,1.1],[720,8,1.9]]){
   const a=s.minute*tau/m
   line(g,-sin(a)*2,cos(a)*2,sin(a)*l,-cos(a)*l,w,shadow)
  }
  oval(g,0,0,1.85,1.85,shadow)
  rect(g,-.7,-.85,1.2,1.2,dark?'#828996':'#db8e39')
  if(!dark&&s.rain)oval(g,0,0,19.3,19.3,'rgba(56,63,97,'+s.rain*.27+')')
  g.restore()
 }
}
function under(g,s,v,t,dark,dawn){
 if(s.room==='kitchen'&&(s.discover.posy?.length||window.Ceramics?.fitted?.(s,'vase'))){
  g.save();g.translate(124,397);g.scale(.179,.179)
  arrange(g,s.discover.posy||[],dark&&s.lamps?.kitchen===false,s)
  g.restore()
 }
 if(!rooms[s.room])return
 if(!s.calm&&(s.room!=='halt'||!s.discover.nightLine))inletLight(g,s,t,dark)
 if(s.room==='halt')platform(g,s,v,t,dark,dawn)
 else if(s.room==='shed')shed(g,s,v,t,dark,dawn)
 else bellTree(g,s,v,t,dark)
 if(!s.calm&&s.room!=='meadow')eaves(g,s,t,dark)
 // The halt lays in its own view of the line, so only the bike needs dimming.
 if(s.room==='halt')WeatherArt.settle(g,s,dark,to=>parked(to,s,t,dark))
 else parked(g,s,t,dark)
}
function enter(s,api,from){
 if(s.room==='kitchen')delete s.discover.posyPacked
 roadRequest++
 if(s.room==='halt'&&s.discover.nightLine&&from!=='carriage'){
  haltAt=s.elapsed
  api.fx('train',.6)
 }
 angleSwing=push=0
 oakSitting=s.room==='meadow'&&s.p.seat?s.elapsed:-1
 const song=s.discover.calls?.[s.room]
 const reply=s.room==='shed'?'halt':'shed'
 greeting=Array.isArray(song)&&from!=='carriage'?{song,room:s.room,reply,echo:s.discover.calls?.[reply],beat:0,start:s.elapsed+.65}:null
}
function tick(s,v,api,dt){
 callBeat(s,api)
 if(s.room==='meadow')pendulum(s,v,api,dt)
 if(s.room!=='meadow'||!s.p.seat||!s.discover.oakChime||night(s)||oakSitting<0)return
 const u=s.elapsed-max(oakSitting,oakAt)-3.7
 if(u>=0&&u<dt){api.fx('chime',.42);api.fx('train',.26)}
}
// The rope ends and the rider share one pendulum. Keep the actual seat
// coordinates still so that panning, standing, saving and petting work as
// they do on an ordinary bench. A push near the bottom adds most energy.
let angleSwing=0,push=0,knock=-8,lastPush=-8
function swingSeat(s,api){
 if(!s.p.seat){
  api.sit(495,342,'right');api.dog(607,408)
  oakSitting=s.elapsed;api.fx('cloth',.66)
  push=.28
 }else if(s.elapsed-lastPush>.26){
  const k=clamp(1-abs(angleSwing)*4.7,.05,1)
  push=clamp(push+(push<0?-1:1)*(.025+k*.18),-.665,.665)
  api.fx('cloth',.4)
 }
 lastPush=s.elapsed
}
function pendulum(s,v,api,dt){
 if(s.calm)angleSwing=push=0
 else{
  const old=push
  if(!s.p.seat)push+=meadowWind(s,495)*.058*dt
  push-=(angleSwing*5.05+push*(s.p.seat?.18:.78))*dt
  angleSwing+=push*dt
  // A worn iron eye squeaks at the ends of a good swing.
  if(old*push<0&&abs(angleSwing)>.12&&s.elapsed-knock>.5){
   knock=s.elapsed
   api.fx('peg',.17)
   if(v.pet.pose==='sit'&&s.p.seat)v.pet.pose='tilt'
  }
 }
 v.swing={x:round(224*sin(angleSwing)),y:round(224*(cos(angleSwing)-1))}
 if(s.p.seat&&v.pet.pose!=='walk'&&v.pet.pose!=='sleep'){
  v.pet.dir=s.dog.x<495+v.swing.x?'right':'left'
  if(s.elapsed-knock<.54)v.pet.pose='tilt'
 }
}
function oakSeat(g,s,v,dark){
 const x=v.swing?.x||0,y=v.swing?.y||0
 const c=dark?['#0b1020','#222a38','#37435c','#627794','#93afc9']:['#281420','#61321b','#a86531','#e9a84e','#ffe29a']
 // Broken shade in the grass, tied to the pendulum.
 oval(g,509+x,376,57+y*.28,6,'#19122040')
 for(let j=0;j<31;j++)rect(g,459+x+round(pr(j)*85),372+round(8*pr(j+17)),3+j%9,1,'#180e2247')
 function braid(u,v,a,b,thick=4){
  g.save();g.translate(u,v);g.rotate(-Math.atan2(a-u,b-v))
  const len=hypot(a-u,b-v),r=thick/2
  rect(g,-r,0,thick,len,c[0])
  rect(g,-r+.75,0,thick-1.5,len,c[2])
  for(let j=0;j<len;j+=3){
   const lit=pr(j+u)
   rect(g,-r+.75,j,1.25,1.5,c[1])
   rect(g,-.5,j+1,thick-2.5,1,c[lit>.76?4:3])
   if(lit>.68)rect(g,r-.75,j+1,.75,2,c[2])
  }
  g.restore()
 }
 function binding(a,b,n){
  for(let j=0;j<n;j++){
   const skew=j%2?-1:0
   const y=b+j*2.4
   line(g,a-4+skew,y+1,a+4,y-1,3,c[0])
   line(g,a-4+skew,y+1,a+4,y-1,1.5,c[j===1?3:2])
   rect(g,a+1,y-.8,2,.9,c[4])
  }
 }
 for(const [k,start,base,end] of [[462,68,99,317],[542,61,92,312]]){
  // Two strands straddle the bough and meet in a compact whipping.
  oval(g,k,start+6,7,6,'#14081973')
  braid(k-5,start+1,k,base+8,5);braid(k+4,start,k+1,base+8,5)
  line(g,k-6,start+1,k+3,start,3,c[0])
  line(g,k-5,start+1,k+4,start,1,c[3])
  braid(k,base+8,k+x,end+y,3.8)
  binding(k,base+3,4)
  const at=k+x*(1-16/(end+y-base-8))
  braid(at-1,end+y-13,k+x-4,end+y,3.2)
  binding(at,end+y-17,3)
 }
 g.save();g.translate(501+x,317+y);g.rotate(-.051)
 poly(g,c[0],-52,-7,49,-7,57,3,57,12,-44,12,-52,2)
 poly(g,c[2],-50,-6,48,-6,55,3,-43,3)
 poly(g,c[3],-48,-5,45,-5,52,1,-42,1)
 poly(g,c[1],-51,-4,-44,3,-44,10,-51,2)
 rect(g,-43,4,98,6,c[1]);rect(g,-42,4,96,1,c[3])
 rect(g,-37,1,83,1,c[4]);rect(g,-21,6,68,.75,c[2])
 for(let i=0;i<83;i++){
  const u=-41+floor(83*pr(i)),v=floor(14*pr(i+9))-4
  rect(g,u,v,1+floor(11*pr(i+65)),.75,i%2?'#32162359':'#ffe18e59')
 }
 for(const k of [-39,41]){
  oval(g,k,0,5,2.5,c[0]);rect(g,k-2,-8,4,8,c[0]);rect(g,k,-8,1.5,7,c[3])
  oval(g,k+2,7,1.9,2,c[0]);rect(g,k+2,6,1,1,c[4])
 }
 g.restore()
}

// Two line instruments. The clock shelter calls out over the copper pair,
// the little brass key inside the workshop answers. Neither is a gate on
// riding the train. Once both are in tune you hear the other end as well.
let greeting=null
const scales={shed:[0,69,71,76],halt:[0,64,66,69]}
const rolls={shed:[3,2,1,2,3,1,2,1],halt:[1,3,2,1,2,3,1,3]}
function strike(api,hit,velocity,room){
 const n=scales[room]?.[hit]
 if(n)api.note(n,velocity,'fieldBell')
}
function callBeat(s,api){
 const q=greeting
 if(!q||q.room!==s.room)return
 if(s.elapsed>=q.start+q.beat*.28){
  strike(api,q.song[q.beat],.44,q.room)
  q.pulse=s.elapsed
  if(q.echo)strike(api,q.echo[q.beat],.28,q.reply)
  if(++q.beat===8)greeting=null
 }
}
function linePost(g,s,dark){
 // Cast enamel box under the eave. The feet sit on a narrow board
 // screwed to the post. Sun catches the right trim and gong bosses.
 g.save();g.translate(380,260)
 const iron=dark?'#090f1a':'#291718',edge=dark?'#465469':'#b78a51'
 rect(g,-8,-37,16,78,'#100b1c7f')
 for(const [y,w] of [[-28,21],[26,22]]){
  rect(g,-w,y,w*2,7,iron);rect(g,1-w,y+1,w*2-2,4,dark?'#302936':'#734027')
  rect(g,1-w,y+1,w*2-3,.75,edge)
  for(const u of [-w+3,w-3])rivet(g,u,y+3,1.6)
 }
 line(g,-3,-67,-3,-26,3,iron);line(g,-2,-69,-2,-27,1,dark?'#6c5c49':'#c38142')
 for(const y of [-62,-48]){
  rect(g,-7,y,10,3,iron);rect(g,-6,y+1,8,1,edge)
 }
 box(g,-20,-31,38,62,2,iron)
 box(g,-19,-30,36,59,2,edge)
 box(g,-18,-29,34,57,2,grad(g,-29,58,...(dark?['#425262','#203544','#142235']:['#72814d','#33554a','#203634'])))
 rect(g,-15,-25,28,47,iron);rect(g,-14,-24,26,44,dark?'#25313b':'#395749')
 rect(g,-14,-24,26,3,'#140f235f');rect(g,-15,22,28,.75,'#b29a5b9c')
 rect(g,-18,-28,34,1,dark?'#746757':'#d1bf84')
 for(let j=0;j<148;j++){
  const x=-18+round(33*pr(j+7)),y=-28+round(54*pr(j+41))
  rect(g,x,y,.75+j%2,.75,j%3?'#ffde9542':'#160d1678')
  if(j%5===0)rect(g,x+.75,y+.75,1,.75,'#aa561c8f')
 }
 for(let j=-1;j<2;j++){
  const x=j*8.5-1
  oval(g,x-.75,-13,4.5,5,'#151321a2')
  oval(g,x,-16,4.5,4.5,iron)
  oval(g,x,-16,3.8,3.9,dark?'#99582e':'#ae591f')
  oval(g,x-.4,-16.5,2.8,2.9,brass)
  rect(g,x-2,-18,2,1,ivory)
  oval(g,x,-16,1.3,1.3,iron);rect(g,x,-16.7,.8,.8,ivory)
  rect(g,x-2,-10,4,12,iron);rect(g,x-1,-9,2,10,dark?'#71553c':'#b08448')
  rect(g,x,-9,.75,9,'#f8ca8c')
  box(g,x-2.5,-5+j,5,4.5,1,iron)
  rect(g,x-2,-5+j,4,3,'#cb8340');rect(g,x-2,-5+j,3,.8,ivory)
 }
 rect(g,-13,6,24,2,iron);rect(g,-11,6,20,1,'#b1955a')
 const pulse=greeting&&greeting.room==='halt'&&s.elapsed-greeting.pulse<.17
 const col=s.discover.calls?.halt?'#7ff8b1':'#ffba4d'
 for(const k of [-10,8])rivet(g,k,14,2)
 oval(g,-1,14,4.5,4.5,ink);oval(g,-1,13,3,3,pulse?ivory:col)
 rect(g,-3,11,2,1,ivory)
 glow(g,-1,13,pulse?40:dark?26:14,col+(pulse?'ad':'54'))
 rect(g,-22,-33,42,5,iron);rect(g,-21,-33,40,2,edge)
 rect(g,-18,-33,33,.75,dark?'#857857':'#ffd480')
 for(const x of [-16.6,14.5])for(const y of [-26,25])rivet(g,x,y,1.3)
 g.restore()
}
function bellBox(s,api){
 const room=s.room,halt=room==='halt',reply=halt?'shed':'halt'
 const d=s.discover,old=rolls[room]
 const calls=d.calls??={},draft=d.bellPins??={}
 let free=!!calls[room],focus=halt?7:0,time=0,run=null,pins
 let pressed=[-10,-10,-10,-10],changed=[-10,-10,-10,-10,-10,-10,-10,-10],lastAct='',actAt=-5
 const rot=(j,dir)=>(j-1+dir+3)%3+1
 function fresh(){return halt?[3,1,1,3,3,2,3,1]:[1,3,3,1,2,2,1,2]}
 if(free)pins=calls[room]
 else pins=draft[room]??=fresh()
 greeting=null
 api.show(halt?'Hollow Halt · line bells':'Signal works · line bells',host=>{
  const P=stage(host,handWords('Wind the drums to match the printed strip. Tap a drum or use 1 to 8. Space plays the pins. Press R to play the strip, ? for a clue.'))
  const {g,cv}=P
  if(halt)signalWorks(P,s,'halt',668,458)
  else signalWorks(P,s,'shed',780,470)
  const gx=i=>58+65*i
  let base
  const resize=()=>{P.resize(574,514,true);base=chassis(P.k)}
  resize();P.listen(window,'resize',resize)
  // The box fills a wide window, so a pop-up would land on its buttons.
  // Upright, there is open ground below it and room for larger letters.
  let told='',tellTo=0
  function tell(words,ms=2600){
   if(innerHeight>innerWidth){api.toast(words,ms);return}
   told=words;tellTo=time+ms/1000;P.say(words)
  }
  function play(n,volume=1){
   if(!n)return
   pressed[n]=time;strike(api,n,.78*volume,room)
  }
  // A ratchet under each tumbler catches the next one. The longer gears
  // in the clock instrument also drive the second drum to their left.
  function coupled(i){
   return (halt?[i,i-1,i-2]:[i,i+1]).filter(j=>j>=0&&j<8)
  }
  function tune(i,key){
   run=null;focus=i
   if(free){
    pins[i]=key===undefined?(pins[i]+1)%4:key===pins[i]?0:key
    changed[i]=time
   }else{
    for(const [a,j] of coupled(i).entries()){
     pins[j]=rot(pins[j],a===1?-1:1)
     changed[j]=time
    }
   }
   api.fx('peg',.46);play(pins[i],.69)
   if(!free&&pins.every((v,j)=>v===old[j])){
    free=true;calls[room]=pins;delete draft[room]
    api.fx('clack',.65)
    run={score:pins,duet:calls[reply],n:0,at:time+.4,end:time+3}
    tell(calls[reply]?'The bells at the other end answer.':'The clutch let go. Now I can set my own arrival tune.',3600)
   }
   api.save()
  }
  function clue(){
   tell(free?'Touch a slot to place a pin. Touch the pin again for a rest.':halt?
    'Start on the right. Each drum also winds the two to its left.':
    'Start on the left. Each drum takes its right neighbor with it.',4200)
  }
  function action(i){
   actAt=time;lastAct=i
   api.fx('click',.57)
   if(i===2){
    run=null
    if(free)calls[room]=pins=old.slice()
    else draft[room]=pins=fresh()
    api.save();return
   }
   if(i===3&&!free){
    tell('The local bells still need tuning.');return
   }
   if(i===3&&!calls[reply]){
    tell(halt?'The other set is in the signal shed.':'The other set is on the platform at Hollow Halt.');return
   }
   if(run&&run.mode===i){run=null;return}
   run={score:i===0?old:pins,duet:i===3?calls[reply]:null,n:0,at:time,end:time+2.45,mode:i}
  }
  const hit=x=>clamp(round((x-58)/65),0,7)
  cv.onpointerdown=e=>{
   const [x,y]=P.point(e)
   if(y<133){play(3-clamp(floor(x/191),0,2));return}
   if(y<176){clue();return}
   if(y<246){action(0);return}
   if(y<404){tune(hit(x),clamp(3-round((y-277)/43),1,3));return}
   if(y<436){clue();return}
   action(clamp(floor((x-15)/136),0,3))
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(/^[1-8]$/.test(k))tune(Number(k)-1)
   else if(k==='arrowleft')focus=(focus+7)%8
   else if(k==='arrowright')focus=(focus+1)%8
   else if(k==='arrowdown'&&free)tune(focus,(pins[focus]+3)%4)
   else if(k==='arrowup'||k==='arrowdown'||k==='enter')tune(focus)
   else if(k===' ')action(1)
   else if(k==='r')action(0)
   else if(k==='d')action(3)
   else if(k==='backspace')action(2)
   else if(k==='?')clue()
   else return false
   return true
  }
  // Dark varnished oak and worn enamel. Bake the wood, cloth impressions
  // and perforations once; moving the levers never changes their grain.
  function chassis(k){
   const c=canvas(round(574*k),round(514*k)),b=c.getContext('2d')
   b.scale(k,k);b.whole=true
   const rim=(x,y,w,h,col)=>box(b,x,y,w,h,8,col)
   rim(3,9,568,503,'#231519')
   rim(4,3,566,500,grad(b,3,500,'#f3c275','#854227','#442623','#9e5729'))
   rim(8,7,558,491,grad(b,5,492,'#8e4026','#4e251c','#6a301e','#8d4320'))
   for(let i=0;i<890;i++)rect(b,10+pr(i)*492,9+pr(i+1)*485,pr(i+8)*64,1,i%2?'#29121674':'#f7ae5528')
   rim(17,137,540,296,'#271b1b')
   rim(19,138,536,291,grad(b,137,299,'#c1924b','#653922','#d3a360'))
   rim(22,141,530,285,grad(b,141,290,'#68816a','#1d3830','#344b3a','#152f2e'))
   rim(31,174,512,69,'#23191d')
   rect(b,33,176,508,64,grad(b,174,62,'#b37b41','#f8db9d','#f5d9a1','#ddb577'))
   for(let i=0;i<8;i++){
    const x=gx(i),y=208+(2-old[i])*16
    for(let k=-1;k<=1;k++){
     line(b,x-24,208+k*16,x+24,208+k*16,1.3,'#80421d6f')
     oval(b,x,208+k*16,3,3,'#7e583060')
    }
    for(const z of [182,234])rect(b,x-3,z-2,6,4,'#925d32')
    oval(b,x,y,8,7,'#673118');oval(b,x,y-1,6.5,5.9,'#301a18')
    rim(x-27,248,54,147,'#162220')
    rim(x-25,250,50,142,'#0d1919')
    rect(b,x-22,252,44,135,grad(b,250,138,'#52351f','#a3612a','#ffe2a0','#b08044','#402920'))
    rect(b,x-20,252,3,135,'#e1a05f4f')
    for(let k=0;k<3;k++){
     const cy=277+43*k
     oval(b,x,cy,12,12,'#d19851');oval(b,x,cy-1,12,11,ink)
     oval(b,x,cy,10,9,'#171621')
     for(let j=0;j<5;j++)rect(b,x-21,cy-20+j*2,42,1,'#371f185c')
    }
    if(!i)continue
    rect(b,x-39,307,13,25,ink)
    for(let j=0;j<5;j++)rect(b,x-38,308+j*5,11,3,j===1?brass:'#966134')
   }
   for(const x of [34,539])for(const y of [156,410])rivet(b,x,y,4)
   b.save();b.beginPath();b.roundRect(6,5,560,494,12);b.clip();grit(b,573,504,3200);b.restore()
   return c
  }
  function gong(j){
   let dt=time-pressed[j],hot=dt<.29
   const x=287+(2-j)*175,r=42+3*j
   const wobble=!s.calm&&hot?sin(80*dt)*2*(1-dt/.3):0
   g.save();g.translate(x+wobble,70)
   oval(g,1,7,r+7,r+6,'#1e1118aa')
   oval(g,0,0,r+5,r+5,ink)
   oval(g,0,0,r+3,r+3,grad(g,-r,r*2,'#fff2a0','#996635','#3e2519','#e29b48'))
   crisp().dome(g,0,0,r,['#fff4b7','#e0a552','#b87a38','#8a5529','#5e3726','#291a1a'])
   ring(g,0,0,r-4,2,'#ffc56782',3.96,5.69)
   ring(g,0,0,r-9,2,'#69321740')
   ring(g,0,0,r-13,1,'#ffc86741')
   ring(g,0,0,r-19,2,'#58362260')
   rivet(g,0,0,8)
   const a=hot?4:13
   line(g,-71,49,-r-a,0,6,ink);line(g,-71,48,-r-a,0,3,brass)
   oval(g,-r-a,0,10,10,ink);oval(g,-r-a,-2,8,8,'#976442');oval(g,-r-a-1,-4,6,5,brass)
   rivet(g,-71,48,5)
   if(hot)glow(g,-11,-9,58,'#ffe88655')
   g.restore()
  }
  function draw(dt){
   time+=dt
   if(run&&time>=run.at&&run.n<8){
    play(run.score[run.n])
    if(run.duet)strike(api,run.duet[run.n],.6,reply)
    run.n++;run.at+=.28
   }
   if(run&&time>run.end)run=null
   g.drawImage(base,0,0,base.width/P.k,base.height/P.k)
   for(let i=1;i<=3;i++)gong(i)
   text(g,(halt?'HOLLOW HALT':'SIGNAL WORKS')+'   /   '+(free?'CLUTCH FREE':'MATCH THE ROLL'),287,164,18)
   for(let i=0;i<8;i++){
    const x=gx(i),hot=run&&run.n-1===i,lit=!free&&old[i]===pins[i],age=time-changed[i]
    const y=320+(2-pins[i])*43
    if(hot){
     box(g,x-28,247,56,148,9,'#fff18948')
     rect(g,x-26,177,52,61,'#ffcb38ad')
    }else if(!run&&focus===i){
     // A frame on the drum's surround. A wash over the brass made the chosen drum look switched off.
     for(const [k,c] of [[2,ink],[0,'#ffe2a0']])for(const [l,t,w,h] of
      [[-24,-1,48,3],[-24,146,48,3],[-29,4,3,140],[26,4,3,140],[-27,1,3,3],[24,1,3,3],[-27,144,3,3],[24,144,3,3]])rect(g,x+l,247+t+k,w,h,c)
    }
    if(pins[i]){
     g.save()
     g.translate(x,y+(!s.calm&&age<.1?sin(30*age)*4:0))
     oval(g,0,4,18,17,ink)
     oval(g,0,-1,17,17,grad(g,-18,35,'#fff3bc','#b1773e','#603524'))
     oval(g,0,-3,13,12,lit?'#377343':hot?'#ffc65c':'#a54422')
     oval(g,0,-5,10,8,lit?'#89df9e':hot?'#fff7b6':'#e7803e')
     rect(g,-4,-10,7,3,'#fff0ad')
     if(lit||hot)glow(g,0,-4,30,lit?'#8af69949':'#ffd82683')
     g.restore()
    }
   }
   const words=time<tellTo?told:free?handWords('Tap a slot to set a note or lift a pin','← → pick a slot · ↑ ↓ set its note'):halt?'Two drums follow to the left':'One drum follows to the right'
   text(g,words,287,418,words.length>50?15:18)
   const names=['Roll','Play',free?'Original':'Reset','Duet']
   names.forEach((name,i)=>{
    const x=84+i*136,on=run?.mode===i||lastAct===i&&time-actAt<.17
    box(g,x-60,442,120,49,7,ink)
    box(g,x-57,443+(on?5:0),114,40,5,grad(g,443,43,...(on?['#77432a','#f3b257']:['#ffe19b','#dfb575','#915930'])))
    text(g,name,x,470+(on?5:0),19,i===3&&(!free||!calls[reply])?'#764429':ink)
   })
  }
  P.run(draw)
  return {key,destroy:P.destroy}
 })
}

// A field posy has no recipe. Keep each stem's actual position and draw
// those same flowers in the kitchen and in the pages of the journal.
const species=['Poppy','Daisy','Cornflower','Lupine','Buttercup']
const heads=[],dried=[]
function flower(g,kind,x=0,y=0,dry=false){
 if(!species[kind])return
 if(!heads[kind]){
  const c=canvas(66,86),b=c.getContext('2d')
  b.translate(33,43)
  if(kind===3){
   line(b,0,29,-4,-30,3,'#223428')
   line(b,1,29,-3,-29,1,'#88973c')
   for(let i=0;i<22;i++){
    const k=i%3,t=i/22
    b.save();b.translate(-4+t*4+(k-1)*t*8,-32+t*60);b.scale(.34+t*.83,.35+t*.69)
    b.rotate((k-1)*.42)
    poly(b,'#302050',-1,7,-7,2,-8,-4,-3,-9,2,-9,7,-4,6,3)
    poly(b,k===2?'#5135a0':'#6046bb',0,6,-6,2,-6,-4,-3,-8,2,-8,6,-4,5,2)
    poly(b,'#8477ee',-2,4,-5,-1,-4,-6,0,-7,3,-5,4,-1)
    poly(b,'#c1abff',-2,2,-4,-3,-1,-5,2,-4,3,-1)
    poly(b,'#43348e',-4,0,0,4,4,-1,2,5,0,6)
    rect(b,-2,-4,3,3,'#fffbe8')
    b.restore()
   }
  }else{
   // The outer row catches more sun than the folded petals by the disc.
   const [count,radius,sz,outline,shade,mid,tone,light]=[
    [6,23,7,'#682126','#a51d19','#dc2820','#fa4821','#ff9950'],
    [14,23,8,'#886437','#c59b63','#ebcb9b','#fff4c9','#ffffee'],
    [12,21,5,'#271e69','#393390','#3353b4','#5883ee','#9ad3ff'],
    [],[5,17,5,'#854926','#bc5b13','#ee8b19','#ffc32d','#fff289']
   ][kind]
   b.scale(1,kind===0?.78:.88)
   for(let i=0;i<count;i++){
    const k=(i*(kind===1?5:7))%count
    b.save();b.rotate((k+pr(k)*.14)*(tau/count))
    const a=kind===1?4:kind===2?6:kind===4?10.5:14
    b.scale(a*.1,(radius+pr(k+7)*4-2)*.04)
    const edge=kind===2?[-10,-25,-4,-22,-2,-27,3,-22,8,-24]:kind===0?[-8,-23,-6,-25,-2,-24,1,-25,5,-25,9,-21]:[-8,-22,-4,-25,3,-25,8,-22]
    poly(b,outline,-1,1,-8,-11,-10,-19,...edge,10,-18,7,-10,2,1)
    b.scale(.88,.95)
    poly(b,shade,0,1,-8,-12,-10,-19,...edge,10,-18,7,-11)
    poly(b,mid,-1,-5,-8,-14,-10,-19,...edge,9,-18,6,-11)
    poly(b,tone,-4,-10,-9,-19,...edge,8,-18,4,-13,2,-17,-2,-13,-3,-19)
    poly(b,light,-9,-19,-7,-22,-4,-24,0,-23,-4,-21,-6,-17)
    line(b,-2,-6,1,-20,1,shade)
    rect(b,3,-19,2,2,light)
    b.restore()
   }
   for(let j=0;j<31;j++){
    const a=j*tau/31,r=sz-1+pr(j)*3
    const dark=kind===0||kind===2
    oval(b,r*sin(a),r*cos(a),1.3,1.3,dark?'#321c43':'#a7581e')
    if(j%3)rect(b,r*sin(a),r*cos(a),1,1,dark?'#fff1ac':'#ffd134')
   }
   oval(b,0,0,sz,sz,['#240f29','#d7800b','#21206c','','#9c5023'][kind])
   for(let j=0;j<39;j++){
    const a=j*2.4,r=sz*pr(j)*.95,x=round(sin(a)*r),y=round(cos(a)*r)
    rect(b,x,y,1.7,1.7,kind===0||kind===2?j%5?'#605271':'#ffca9a':y<0?'#ffeb53':'#ffad1d')
   }
  }
  heads[kind]=c
 }
 if(dry&&!dried[kind]){
  const c=canvas(66,86),b=c.getContext('2d')
  b.drawImage(heads[kind],0,0)
  b.globalCompositeOperation='source-atop'
  rect(b,0,0,66,86,'#92502c72')
  dried[kind]=c
 }
 g.drawImage((dry?dried:heads)[kind],round(x)-33,round(y)-43)
}
function leaf(g,x,y,a,L){
 g.save();g.translate(x,y);g.rotate(a);g.scale(L/30,L/30)
 poly(g,'#284128',0,0,-6,-10,-6,-18,-1,-26,0,-31,5,-21,7,-12,5,-6)
 poly(g,'#527835',0,-3,-5,-12,-5,-18,0,-28,5,-16,4,-8)
 poly(g,'#A3B340',0,-2,-5,-12,-3,-20,0,-27)
 line(g,0,0,.6,-22,1,'#d5d263')
 g.restore()
}
function stem(g,f,sx,sy){
 const {x,y,kind}=f,dx=x-sx,dy=y-sy
 const k=kind%2?1:-1
 for(const [w,c,o] of [[4,'#273f22',0],[2,'#789738',.2],[.85,'#b7c84f',1]]){
  g.beginPath();g.moveTo(sx+o,sy);g.quadraticCurveTo(sx+dx*.56+k*9+o,sy+dy*.58,x+o,y)
  g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 for(const j of [.24,.49]){
  const u=j===.24?k:-k
  const scale=j===.24?1:.78
  leaf(g,sx+dx*j*(1.12-.12*j)+k*j*(1-j)*18,sy+dy*j*(1.16-.16*j),Math.atan2(dx,-dy)+u*(.74+pr(x)*.5),(25+pr(y)*13)*scale)
 }
}
function pitcher(g,tied){
 // Cream enamel over a blue steel rim, a chip on the handle and a loop
 // of linen twine. The lip hides the separate, angled ends in the water.
 const bore=g.createLinearGradient(-36,0,36,0)
 ;['#6d4c32','#cf9f5d','#f9df9e','#fff2c6','#f1d696','#b47942','#613e38'].forEach((col,i)=>bore.addColorStop(i/6,col))
 for(const [w,col] of [[15,ink],[11,'#294050'],[5,'#536e76'],[2,'#9fb4a0']]){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(-27,-64);g.bezierCurveTo(-67,-73,-60,-27,-31,-20);g.stroke()
 }
 oval(g,0,-6,34,7,ink)
 for(const a of [0,1]){
  g.save();g.scale(a?.945:1,a?.965:1);g.translate(0,a?-1:0)
  poly(g,a?bore:ink,-36,-80,32,-80,42,-84,35,-71,35,-11,32,-4,18,-1,-17,-1,-33,-4,-36,-13)
  g.restore()
 }
 for(let z of [-73,-64,-21,-11,-6]){
  if(!tied&&z===-64)continue
  const w=z===-73?37:33
  g.beginPath();g.moveTo(-w,z);g.quadraticCurveTo(-3,z+8,w,z)
  g.strokeStyle=z===-64?'#a66123':'#24394c';g.lineWidth=z===-21?3:z===-73?6:2;g.stroke()
  g.strokeStyle=z===-64?'#ffcd7d':'#537288';g.lineWidth=1;g.stroke()
 }
 if(tied)for(const k of [-1,1]){
  line(g,7,-60,6+k*12,-39,2,'#99552d')
  ring(g,7+k*6,-61,6,1.8,'#73421d');ring(g,7+k*6,-62,6,1.2,'#ffd693')
 }
 for(let i=0;i<50;i++)rect(g,-30+pr(i)*60,-58+pr(i+39)*42,1,1,'#623a213e')
 rect(g,-28,-73,5,3,'#968355')
}
function arrange(g,posy,dark=false,s=null){
 const vase=s&&window.PotteryHome?.at(s,'vase')
 if(vase&&posy.length>vase.stems)posy=posy.slice(0,vase.stems)
 const dry=vase?.dry&&s.day>s.discover.posyDay
 g.save()
 if(dark)g.globalAlpha*=.77
 oval(g,6,-3,52,8,'#421e1d55')
 oval(g,0,-2,36,5,'#281620aa')
 // The meadow keeps its own field jug. At home, gather the stems
 // through the actual opening of the fired piece and hide their cut ends.
 const rim=s&&window.Ceramics?.home?.(g,s,'vase',0,1,99,112,{angle:.19})
 if(rim){
  g.save()
  g.beginPath();g.ellipse(rim.x,rim.y,rim.rx,rim.ry,0,0,PI)
  g.lineTo(rim.x-rim.rx,rim.y-rim.ry);g.lineTo(-270,rim.y-rim.ry)
  g.lineTo(-270,-360);g.lineTo(270,-360);g.lineTo(270,rim.y-rim.ry)
  g.lineTo(rim.x+rim.rx,rim.y-rim.ry);g.closePath();g.clip()
  for(const f of posy)stem(g,f,rim.x+f.x/220*rim.rx*.63,rim.y+rim.ry)
  g.restore()
 }else{
  oval(g,0,-79,39,9,ink);oval(g,0,-81,37,7,'#45636f');oval(g,0,-79,32,5,'#25191c')
  for(const f of posy)stem(g,f,f.x*.096,-70)
 }
 for(const f of [...posy].sort((a,b)=>a.y-b.y))flower(g,f.kind,f.x,f.y,dry)
 if(!rim)pitcher(g,posy.length>0)
 g.restore()
}
window.Bluebell={flower,arrange}

// Stems picked in the meadow stay in the mug until they are taken home.
let picking=null
function bouquet(s,api){
 const field=s.room==='meadow',d=s.discover
 const vase=!field&&window.Ceramics?.fitted?.(s,'vase')
 // A narrow neck leaves spare stems on the cloth, even across saves.
 const limit=vase?window.PotteryHome?.at(s,'vase')?.stems??9:9
 const stems=[...(d.posy||[]),...(d.posyLoose||[])].slice(0,9).map(f=>({...f}))
 const count=vase&&d.posyLoose?.length?min(limit,d.posy?.length||0):limit
 const flowers=field&&picking?.d===d?picking.flowers:stems.slice(0,count),loose=stems.slice(count)
 if(field)picking={d,flowers}
 const spots=[[0,-210],[-51,-184],[53,-181],[10,-146],[-94,-139],[102,-138],[-34,-124],[56,-131],[62,-205]]
 api.show(field?'Bluebell meadow':'The breakfast table',host=>{
  const P=stage(host,field?'Pick, place and move stems. Number keys pick flowers, arrows move the chosen stem, Backspace returns it to the cloth. Enter keeps the arrangement.':'Rearrange the stems by hand. Arrows move a stem, Backspace lays it on the cloth. Enter keeps the arrangement.')
  const {g,cv}=P,cx=270,cy=291
  // The case and the cloth keep one size. The view and the table carry on
  // around them to whatever shape the screen is.
  let wide=540,high=534,ox=0,oy=0,back
  const resize=()=>{
   const r=host.getBoundingClientRect(),ratio=clamp((r.width||540)/(r.height||534),.4,3)
   wide=round(max(540,534*ratio));high=round(max(534,540/ratio))
   ox=(wide-540)/2;oy=round((high-534)*.6)
   P.resize(wide,high);back=null
  }
  const at=e=>{const [x,y]=P.point(e);return [x-ox,y-oy]}
  resize();P.listen(window,'resize',resize)
  P.root.classList.add('posy')
  let drag,focus=null,t=0,changed=0,full=0
  const packed='Full. Drag a stem back to the cloth'
  // Cuttings on the towel always remain available in the meadow. At home
  // the only stems on the cloth are the ones just taken out of this jug.
  const tray=(j,n=5)=>({x:270+(j-(n-1)/2)*min(93,440/max(1,n-1)),y:376+9*sin(2*j)})
  const start=kind=>{
   let best=0,L=-1
   for(let i=0;i<spots.length;i++){
    const [x,y]=spots[i]
    const l=min(...flowers.map(f=>hypot(f.x-x,f.y-y)))
    if(l>L){L=l;best=i}
   }
   const [x,y]=spots[best]
   return {x,y,kind}
  }
  function drop(f){
   // Lay stems from the cloth back into fresh places if they overlap.
   if(!field&&loose.includes(f)&&flowers.some(v=>v.x===f.x&&v.y===f.y))Object.assign(f,start(f.kind))
   if(!flowers.includes(f)){
    if(flowers.length>=limit){full=t+2.6;P.say(packed);api.fx('peg',.4);return}
    flowers.push(f)
    if(!field)loose.splice(loose.indexOf(f),1)
   }
   focus=f;changed=t
   api.fx('cloth',.48)
  }
  function pull(f){
   const i=flowers.indexOf(f)
   if(i<0)return
   flowers.splice(i,1)
   if(!field)loose.push(f)
   changed=t;focus=null;api.fx('cloth',.5)
  }
  function move(f,x,y){
   f.x=clamp(round(x),-102,102)
   f.y=clamp(round(y),f.kind===3?-209:-218,f.kind===3?-130:-116)
  }
  function untie(){
   if(field||loose.length)return
   loose.push(...flowers.splice(0))
   api.fx('click',.7);api.fx('cloth',.6)
   focus=null;changed=t
  }
  function settle(){
   d.posy=flowers.slice()
   if(vase&&flowers.length&&loose.length)d.posyLoose=loose.slice()
   else delete d.posyLoose
  }
  function keep(){
   settle();picking=null
   if(field||!d.posyDay)d.posyDay=s.day
   if(field&&flowers.length)d.posyPacked=true
   else delete d.posyPacked
   changed=0;api.fx('mug',.73);api.save();api.close()
  }
  function onCloth(j){return field?start(j):loose[j]}
  function begin(x,y){
   if(y>443&&x>327){keep();return}
   if(!field&&!loose.length&&y>325&&y<447&&x>132&&x<411){untie();return}
   if(y>=328){
    const n=field?5:loose.length
    for(let j=0;j<n;j++){
     const u=tray(j,n)
     if(abs(x-u.x)<min(45,220/max(1,n-1))&&y<456)return onCloth(j)
    }
   }else{
    let pick=null,r=36
    for(const f of flowers){
     const dist=hypot(f.x+cx-x,f.y+cy-y)
     if(dist<=r){pick=f;r=dist}
    }
    return pick
   }
  }
  cv.onpointerdown=e=>{
   if(drag)return
   const [x,y]=at(e),f=begin(x,y)
   if(!f)return
   const placed=flowers.includes(f)
   cv.setPointerCapture?.(e.pointerId)
   drag={id:e.pointerId,f,x,y,placed,ox:f.x,oy:f.y,moved:false,py:y}
   if(placed)focus=f
  }
  cv.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const [x,y]=at(e),q=drag
   if(hypot(x-q.x,y-q.y)>5)q.moved=true
   if(!q.moved)return
   q.py=y
   q.px=x
   if(y<287)move(q.f,x-cx,y-cy)
  }
  cv.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   cv.onpointermove(e)
   const {f,py,placed,moved}=drag
   drag=null
   if(py>=291&&moved){if(placed)pull(f)}
   else if(!placed||moved)drop(f)
   else focus=f
  }
  cv.onlostpointercapture=cv.onpointercancel=()=>{
   if(drag)Object.assign(drag.f,{x:drag.ox,y:drag.oy})
   drag=null
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='enter')keep()
   else if(k==='x')untie()
   else if(/^[1-9]$/.test(k)){
    const j=Number(k)-1
    if(j<(field?5:loose.length))drop(onCloth(j))
   }else if(k==='backspace')pull(focus||flowers.at(-1))
   else if(k===' ')focus=flowers[(flowers.indexOf(focus)+1)%flowers.length]
   else if(k.startsWith('arrow')){
    focus=focus||flowers.at(-1)
    if(focus)changed=t,move(focus,focus.x+(k==='arrowleft'?-6:k==='arrowright'?6:0),focus.y+(k==='arrowup'?-6:k==='arrowdown'?6:0))
   }else return false
   return true
  }
  // Out in the meadow the case, the cloth and the flowers take the light
  // of the evening too. The kitchen has a lamp on.
  const light=(g,draw)=>field?WeatherArt.settle(g,s,false,draw):draw(g)
  function paint(){
   back=canvas(round(wide*4/3),round(high*4/3))
   const view=back.getContext('2d')
   view.scale(4/3,4/3);view.translate(ox,oy);view.imageSmoothingEnabled=false
   rect(view,-ox,-oy,wide,high,'#6d341e')
   // Move the plate over, and enlarge it only if it can't reach.
   const cover=(art,x,y,w,h)=>{
    const k=max(1,wide/w,(oy+260)/h)
    w*=k;h*=k
    view.drawImage(art,min(-ox,max(wide-ox-w,x)),min(-oy,max(260-h,y)),w,h)
   }
   const scene=field?api.art('meadow'):api.art(night(s)?'kitchen-night':'kitchen')||api.art('kitchen')
   if(scene){
    if(field){
     cover(scene,-414,-25,1010,568)
     WeatherArt.grade(view,-ox,-oy,wide,high,s)
     rect(view,-ox,-oy,wide,high,'#63351d1b')
    }else cover(BrewStation.select(s)(scene),-130,0,860,484)
   }
   const stand=canvas(back.width,back.height),b=stand.getContext('2d')
   b.scale(4/3,4/3);b.translate(ox,oy);b.imageSmoothingEnabled=false
   const table=high-oy-251
   rect(b,-ox,251,wide,table,grad(b,251,table,'#b65528','#86391f','#52291c'))
   for(let i=0,n=round(630*wide*table/540/283);i<n;i++)rect(b,pr(i)*wide-ox,252+pr(i+21)*(table-5),pr(i+77)*61,1,i%2?'#451d1c2c':'#ffc97041')
   for(let y=309;y<high-oy;y+=57){
    rect(b,-ox,y,wide,3,'#371f1b');rect(b,-ox,y+3,wide,1,'#ffb66a')
   }
   // Shield the arrangement from the busy scenery with the upturned lid
   // of the picnic hamper. The corners stay open on the afternoon view.
   // Braided cane, edge bindings, a leather carrying loop and brass stay.
   b.save();b.translate(270,161);b.rotate(-.025)
   for(const [w,col] of [[17,ink],[14,'#934222'],[4,'#d37536']]){
    b.lineWidth=w;b.strokeStyle=col;b.beginPath();b.moveTo(-56,-116)
    b.bezierCurveTo(-59,-149,57,-149,54,-116);b.stroke()
   }
   for(const [pad,c] of [[9,ink],[7,'#af6e39'],[4,'#6d3f20'],[1,'#e5bd76'],[-4,'#f0cb87']])box(b,-177-pad,-115-pad,354+2*pad,230+2*pad,16,c)
   box(b,-168,-107,336,214,12,grad(b,-110,218,'#b57d40','#e3b269','#efc77e','#e4b168','#b27940'))
   for(let i=0;i<54;i++)for(let j=0;j<34;j++){
    const x=6*i-162,y=6*j-102
    rect(b,x,y,6,1,'#8d4a2825')
    rect(b,x,y,1,6,'#713c241a')
    if((i+j)%2)rect(b,x,y,5,4,'#ffdf9c55')
   }
   for(let a=0;a<2;a++){
    b.rotate(a?PI:0)
    for(let i=-170;i<168;i+=5){
     line(b,i,-122,i+4,-113,3.5,'#72461e')
     line(b,i,-122,i+4,-113,1.8,pr(i)>.5?'#dfa455':'#b77938')
    }
    for(let i=-97;i<100;i+=5){
     line(b,-184,i,-175,i+5,3.8,'#72461e')
     line(b,-184,i,-175,i+5,1.8,pr(i)>.5?'#dfa455':'#b77938')
    }
    for(const k of [-1,1]){
     box(b,k*138-12,-125,24,42,3,'#411d19')
     box(b,k*138-10,-124,20,39,3,grad(b,-125,43,'#b56a34','#6f321b','#903f1e'))
     rivet(b,k*138,-91,3)
     line(b,k*138-6,-120,k*138-6,-99,1,'#d19250')
    }
    box(b,-18,-122,36,12,3,ink);box(b,-16,-120,32,9,3,brass)
    for(let j=-1;j<2;j++)rect(b,j*10-3,-119,6,8,'#885525')
   }
   for(let j=0;j<41;j++)rect(b,-165,pr(j)*200-99,335,1,'#93532609')
   for(const k of [-1,1])for(let i=0;i<33;i++)rect(b,k*161,-94+6*i,1.5,3,'#90502d66')
   b.restore()
   for(const k of [-1,1]){
    const x=270+k*151
    poly(b,'#5e2f1a85',x,131,x+5,137,x+62*k,303,x+52*k,296)
    line(b,x,131,x+52*k,291,5,'#4b2520')
    line(b,x-1,131,x+52*k,291,2,'#e2ac5d')
    rivet(b,x,131,3)
    rivet(b,x+52*k,291,4)
   }
   oval(b,267,297,203,10,'#45231c61')
   b.save();b.translate(270,419);b.rotate(.019)
   box(b,-262,-95,524,219,5,'#30171873')
   box(b,-262,-102,522,219,5,'#ffdeb0')
   for(let i=0;i<25;i++){
    const x=i*21-261,col=field?'#ae281e44':'#284d6642'
    rect(b,x,-100,11,215,col)
    if(i<10)rect(b,-261,i*21-99,521,11,col)
   }
   for(let k=-260;k<260;k+=6)rect(b,k,-96,4,1,'#904a2973')
   b.restore()
   light(view,g=>g.drawImage(stand,-ox,-oy,wide,high))
   stand.width=0
   view.translate(-ox,-oy);grit(view,wide,high,round(2000*wide*high/540/534))
  }
  function snips(){
   g.save();g.translate(152,389);g.rotate(-.17)
   oval(g,119,6,128,15,'#521f232b')
   for(const side of [-1,1]){
    g.save();g.translate(108,0);g.scale(1,side)
    poly(g,'#43211b',-13,-10,117,-15,103,-7,-29,12)
    poly(g,'#84887d',-11,-9,111,-14,101,-8,-27,10)
    poly(g,'#f0d7a8',-3,-9,110,-14,103,-11,-3,-2)
    tube(g,-6,0,-38,21,8,'#693419','#dc9448')
    for(const [w,col,dy] of [[9,'#4b2721',1],[6,'#a15a28',0],[3,'#e6a44d',-1],[1.5,'#ffe1a2',-2]]){
     g.lineWidth=w;g.strokeStyle=col;g.beginPath()
     g.ellipse(-57,23+dy,22,12,-.18,0,tau);g.stroke()
    }
    g.restore()
   }
   rivet(g,108,0,7)
   g.restore()
  }
  function posy(g){
   g.save();g.translate(cx,cy)
   const trail=drag&&drag.moved&&drag.py>=291
   const group=flowers.filter(f=>!trail||f!==drag.f)
   if(drag&&!drag.placed&&drag.moved&&!trail)group.push(drag.f)
   arrange(g,group,false,field?null:s)
   g.restore()
   if(field&&group.length>=3&&!drag&&t-changed>2&&!night(s)){
    const u=s.calm?1:t-changed
    const f=group[0],x=f.x+cx,y=f.y+cy
    const drift=clamp(2-u*.35)
    butterfly(g,x+drift*(112+45*sin(u)),y-13-drift*(30+27*sin(2*u)),u,!!d.oakChime)
   }
   const n=field?5:loose.length
   if(!n)snips()
   for(let i=0;i<n;i++){
    const {x,y}=tray(i,n),f=field?{kind:i}:loose[i]
    if(drag?.moved&&drag.f===f)continue
    const Y=s.calm||!field?y:y+1.5*sin(t*1.2+i)
    g.save();g.translate(x,Y);g.rotate(-.18+.18*sin(9*i))
    stem(g,{x:0,y:0,kind:f.kind},5,55);flower(g,f.kind)
    g.restore()
   }
   if(trail){
    g.save();g.translate(drag.px,drag.py-15)
    stem(g,{x:0,y:0,kind:drag.f.kind},11,85);flower(g,drag.f.kind)
    g.restore()
   }
  }
  function draw(dt){
   t+=dt
   if(!back)paint()
   g.drawImage(back,0,0,wide,high)
   g.save();g.translate(ox,oy)
   light(g,posy)
   box(g,27,450,486,61,3,'#fff1c8')
   for(const x of [36,503])rivet(g,x,480,2)
   const heading=focus?species[focus.kind]+'   ·   '+flowers.length+' / '+limit:field?'Meadow cuttings':limit<9?'In the vase   ·   '+flowers.length+' / '+limit:'By the window'
   text(g,heading,55,475,18,'#563222','left')
   let instruction
   // Said on the card itself, where a pop-up would land on these words.
   if(t<full&&flowers.length>=limit)instruction=packed
   else if(!field&&!loose.length)instruction=vase?'Drag a stem down to the cloth':'Snip the tie or drag a stem down'
   else if(flowers.length)instruction=handWords('Drag back to the cloth to remove','Arrows move it · Backspace removes')
   else if(field)instruction=handWords('Tap a stem or place it by hand','1 to 5 pick a stem')
   else instruction=vase?'Put the stems back in the vase':'Put the stems back in the jug'
   text(g,instruction,55,496,14,'#804525','left')
   box(g,337,459,151,44,5,'#3d231c');box(g,339,460,147,39,4,grad(g,460,39,'#628670','#234338'))
   text(g,!flowers.length?'Put away':field?'Take home':'Keep',412,486,18)
   g.restore()
  }
  P.run(draw)
  return {key,destroy(){
   // Closing the table isn't throwing the flowers out. Stems still lying on
   // the cloth go back in the jug, or stay beside a vase too narrow for them.
   if(!field&&changed){
    if(!vase)for(const f of loose.slice(0,limit-flowers.length))flowers.push(f)
    settle()
    api.save()
   }
   P.destroy()
  }}
 })
}

Discover.add({rooms,items,use,edge,under,enter,tick})
})()
