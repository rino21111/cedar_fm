/* Shoreline fetch. The poodle uses the home cels registered to the same
   pixel grid as the room sprites. On land the origin is under his sternum,
   in the lake it's at the waterline. All times are in seconds. */
window.Swimmer=(()=>{
 'use strict'
 const scale=SceneRaster.scale
 const {PI,sin,cos,round}=Math,TAU=2*PI
 const clamp=n=>Math.min(1,Math.max(n,0))
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
 const noise=n=>Math.abs(sin(17.1*n+20.26)*775.45)%1
 function tile(w,h){
  const g=document.createElement('canvas').getContext('2d')
  g.canvas.width=w;g.canvas.height=h
  g.imageSmoothingEnabled=false
  return g
 }
 const ox=56,oy=68,w=112,h=80
 const body=tile(w,h),mask=tile(w,h)
 const frames=new Map()
 // Registration and shading are stable through mirror turns. Keep the
 // matching four contact poses per heading for paddling below the surface.
 function cel(dir,pose,t){
  const id=dir+pose+t
  if(!frames.has(id)){
   const g=tile(w,h)
   g.setTransform(scale,0,0,scale,ox,oy)
   const stride=pose==='walk'?Math.floor(t/.105)%4/4:undefined
   paintPoodle(g,0,0,{pose,dir,t,stride})
   frames.set(id,g.canvas)
  }
  return frames.get(id)
 }
 function pixel(g,x,y,col,w=1,h=1){
  g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
 }
 // Work at the actual diameter on the scene grid. This avoids changing
 // the width of the seam when the dog picks up a ball at the waterline.
 const felt=new Map()
 function bite(g,x,y,r,night){
  const size=round(r*2),id=size*2+Number(!!night)
  if(!felt.has(id)){
   const a=tile(size,size),d=size/2
   const wash=a.createRadialGradient(.59*d,.51*d,.01*d,.77*d,.65*d,1.27*d)
   const palette=night?['#a4c4bb','#79a879','#506f51','#253546','#121932']:['#fffab0','#e8ee44','#bacc2b','#7c8520','#503a23']
   palette.forEach((c,j)=>wash.addColorStop([0,.32,.69,.88,1][j],c))
   a.beginPath();a.arc(d,d,d-.45,0,TAU);a.fillStyle=wash;a.fill()
   a.strokeStyle=night?'#1a2238':'#685022';a.lineWidth=.85;a.stroke();a.clip()
   a.translate(d,d);a.scale(d,d)
   a.beginPath();a.moveTo(-.03,-1.04)
   a.bezierCurveTo(.14,-.48,-.26,.03,-.98,-.04)
   a.moveTo(1.03,-.29);a.bezierCurveTo(.33,-.08,.04,.44,.4,.95)
   a.lineWidth=.19;a.strokeStyle='#513b2141';a.stroke()
   a.lineWidth=.12;a.strokeStyle=night?'#acc2c0':'#fffbd2';a.stroke()
   felt.set(id,a.canvas)
  }
  g.drawImage(felt.get(id),round(x-r),round(y-r))
 }
 function ball(g,x,y,r=6,night=false){
  g.save()
  g.scale(1/scale,1/scale);g.imageSmoothingEnabled=false
  bite(g,x*scale,y*scale,r*scale,night)
  g.restore()
 }
 function shade(dusk,gold,rain,wet,water){
  mask.clearRect(0,0,w,h)
  mask.drawImage(body.canvas,0,0)
  mask.globalCompositeOperation='source-in'
  mask.fillStyle='#180f22';mask.fillRect(0,0,w,h)
  mask.globalCompositeOperation='source-over'
  body.save()
  body.globalCompositeOperation='source-atop'
  body.fillStyle=wet?'#47141e':'#291831'
  body.globalAlpha=.08+wet*.13
  body.fillRect(0,0,w,h)
  body.fillStyle='#ef8b3f';body.globalAlpha=gold*.16
  body.fillRect(0,0,w,h)
  body.fillStyle='#0e2044';body.globalAlpha=.46*dusk+rain*(.22-.12*dusk)
  body.fillRect(0,0,w,h)
  if(water){
   // Cool reflected light along the undercoat, never on the face.
   const glint=body.createLinearGradient(0,27,0,oy-9)
   glint.addColorStop(0,'#16879200');glint.addColorStop(.8,'#529caa')
   body.fillStyle=glint;body.globalAlpha=(.21-.09*dusk)*wet;body.fillRect(0,0,w,h)
  }
  body.restore()
 }
 function rim(dusk,rain,sign){
  mask.globalCompositeOperation='destination-out'
  mask.drawImage(body.canvas,sign,1)
  mask.globalCompositeOperation='source-in'
  mask.fillStyle='#ffeeae'
  mask.fillRect(0,0,w,h)
  mask.globalCompositeOperation='source-atop'
  mask.fillStyle='#8ccaff';mask.globalAlpha=dusk
  mask.fillRect(0,0,w,h)
  mask.globalCompositeOperation='source-over';mask.globalAlpha=1
  body.save();body.globalCompositeOperation='source-atop'
  body.globalAlpha=.15-.055*dusk-.055*rain
  body.drawImage(mask.canvas,0,0);body.restore()
 }
 function shadow(g,sign,altitude,dusk,rain){
  g.save()
  // Same direction as the projected tree shadows on the bank.
  g.globalAlpha*=(.225-.13*dusk)*(1-rain*.55)
  g.transform(1,0,-.24*sign,-.33,altitude*.24*sign,altitude*.33)
  g.drawImage(mask.canvas,-ox,-oy)
  g.restore()
  g.save();g.scale(1,.235)
  const grad=g.createRadialGradient(0,0,0,0,0,30)
  grad.addColorStop(0,'#230b29');grad.addColorStop(1,'#23113400')
  g.globalAlpha*=.63/(1+altitude*.08)
  g.fillStyle=grad;g.fillRect(-30,-30,60,60)
  g.restore()
 }
 // Keep this pose in front view with the paws planted. The closed-eye
 // head turns first and each ear follows on its own hinge, trailing the
 // change in direction. The kerchief is part of the stationary shoulders.
 const head=new Path2D('M-18 -66H18V-44L13 -39L11 -32L6 -29L0 -28L-6 -29L-12 -32L-14 -40L-18 -44Z')
 const ear=new Path2D('M10 -44L14 -48L26 -41V-28L14 -29L9 -33Z')
 function shake(g,age,calm){
  const swing=calm?0:smooth(age/.13)*smooth((.97-age)/.23)
  const a=age*TAU*4.6
  const tailEnd=age>=.99
  const face=cel('down',tailEnd?'happy':'sit',tailEnd?1:5.7)
  const torso=cel('down','stand',0)
  g.save()
  g.beginPath();g.moveTo(-13,-25);g.lineTo(-8,-32);g.lineTo(8,-32);g.lineTo(13,-25);g.lineTo(20,2);g.lineTo(-20,2);g.clip()
  g.drawImage(torso,-ox,-oy);g.restore()
  g.save()
  g.imageSmoothingEnabled=true
  g.translate(round(4*sin(a)*swing),-35+round(swing*cos(2*a)))
  g.rotate(swing*.33*sin(a+.4));g.translate(0,37)
  for(const side of [-1,1]){
   g.save()
   g.scale(side,1);g.translate(12,-41)
   g.rotate(swing*(.33+.49*side*sin(a-1)))
   g.translate(-12,41);g.clip(ear)
   g.drawImage(face,-ox,-oy)
   g.restore()
  }
  g.clip(head);g.drawImage(face,-ox,-oy);g.restore()
 }
 // From behind, the launch shows both paw pads at once. The loose
 // ear tips lift with the jump and settle just before the splash.
 function vault(g,u){
  const head=cel('up','happy',.03),rear=cel('up','walk',.01)
  const feet=cel('up','stand',0)
  g.drawImage(rear,ox-15,oy-34,30,24,-15,-34,30,24)
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   g.imageSmoothingEnabled=true
   g.rotate(.15*sin(PI*u)*-1)
   g.drawImage(feet,ox-13,oy-17,13,18,-13,-17,13,18)
   g.restore()
  }
  const tuck=round(4*smooth((u-.53)/.29))
  g.drawImage(head,ox-25,oy-61,50,33,-25,-61+tuck,50,33)
 }
 // Drops are emitted on successive beats, with new bursts on alternating
 // sides. Values are in scene pixels per second.
 function jet(g,age,count,strength,night,shakeOff){
  if(age<0||age>1.4)return
  for(let i=0;i<count;i++){
   const born=shakeOff?(.074+Math.floor(i/8)*.105+noise(i+2)*.05):noise(i+2)*.17
   const t=age-born
   if(t<0||t>.6)continue
   const side=(shakeOff?Math.floor(i/8):i)%2?1:-1
   const x=side*(13+strength*t*(45+112*noise(i+19)))
   const vy=(shakeOff?8:45)+noise(i+44)*(shakeOff?129:131)
   const y=(shakeOff?-31+12*(noise(i+55)-.5):0)+t*(414*t-vy*strength)
   if(y>1)continue
   const broad=i%3===0
   const falling=828*t>vy*strength
   const alpha=clamp((.54-t)*5)
   g.save()
   g.globalAlpha*=alpha
   pixel(g,x,y,night?'#365983':'#2b88a4',broad?3:2,broad?4:2)
   pixel(g,x,y-(broad?1:0),night?'#adc5e8':'#eefffc',broad?2:1,broad?3:1)
   if(broad&&Math.abs(828*t-vy*strength)>70)pixel(g,x-side,y+(falling?-2:2),night?'#82abd7':'#90e7ed')
   g.restore()
  }
 }
 // Broken light on a shallow ellipse, rasterized on the same grid as
 // the fur. The front and back halves are drawn on opposite sides of it.
 function ring(g,x,y,r,depth,light,alpha,front,t){
  const n=Math.ceil(r*2.18),amplitude=Math.min(1,r/8)
  g.save();g.globalAlpha*=alpha
  let lastX
  for(let i=0;i<=n;i++){
   const u=i/n,dx=(2*u-1)*r
   const arc=Math.sqrt(4*u*(1-u))
   const wave=sin(dx*.22+t)+.55*sin(dx*.47-t*.52)
   if(wave<-.54&&u>.05&&u<.95)continue
   const X=round(x+dx)
   if(lastX===X)continue
   lastX=X
   const Y=y+(front?1:-1)*arc*depth+amplitude*wave*.63
   if(i%3===0)pixel(g,X,Y+1,light.deep,2)
   pixel(g,X,Y,wave>.15?light.white:light.mint,1,wave>1.4?2:1)
  }
  g.restore()
 }
 const dayLake={deep:'#166b82',mint:'#73e9e5',white:'#fffef3'}
 const darkLake={deep:'#101f45',mint:'#467aa3',white:'#a5c4dc'}
 function wake(g,dx,dy,t,side,light,age,calm){
  const reach=side?31:21
  g.save()
  // A wake is a train of stern waves. Each grows and fades at the old
  // position instead of moving rigidly attached to the body.
  for(let i=0;i<3;i++){
   const f=(t*2.35+i)%3
   if(!calm&&age<f/2.35)continue
   const x=-dx*(f*17+6),y=-dy*(f*12+4)
   const r=reach*.74+f*5
   const alpha=.62*(1-f/3)
   ring(g,x,y,r,r*.25,light,alpha,true,t*3+f*1.8)
   ring(g,x,y,r,r*.25,light,alpha,false,t*3+f*1.8)
  }
  // Displaced water rolls off each shoulder, runs down the flanks
  // and trails out in a pair of widening, broken crests.
  const length=Math.hypot(dx,dy/.5)||1
  const ux=dx/length,uy=dy/.5/length
  if(!calm)for(const sign of [-1,1]){
   for(let j=0;j<65;j++){
    const f=j/65
    const drift=sin(j*.2-7*t+sign)
    if(age<f*.82||drift+sin(j*.5-11*t)<-.56)continue
    const breadth=sign*(16+f*20+drift),trail=j+4
    const x=-ux*trail-uy*breadth,y=-uy*trail*.57+ux*breadth*.37
    g.globalAlpha=.82*(1-f)
    pixel(g,x,y,drift>.4?light.white:light.mint,2)
    if(j%4===2)pixel(g,x-1,y+1,light.deep,3)
   }
  }
  g.globalAlpha=.48
  g.fillStyle=light.deep;g.beginPath()
  g.ellipse(0,-1,reach-2,6,0,0,TAU);g.fill();g.restore()
  ring(g,0,-2,reach+3,7,light,.86,false,t*5)
 }
 function swim(g,dir,t,age,dx,dy,night,calm,carrying,sign){
  const side=dir==='right',back=dir==='up',light=night?darkLake:dayLake
  const beat=t*TAU*1.85
  const step=Math.floor(t*7.4)%4
  // A little extra clearance on the return trip keeps the felt dry.
  const x=round((side?-5:0)+(calm?0:sin(beat)*1.5))
  const offset=round((carrying?21:side?24:25)+(step%2?-1:0)+(calm?0:sin(beat*2-.55)*1.55))
  wake(g,dx*sign,dy,t,side,light,age,calm)
  // The submerged legs keep paddling and faintly break up the reflection.
  const foam=side?30:21
  g.save()
  g.globalAlpha*=night?.24:.31
  for(let i=0;i<13;i+=2){
   const d=round(sin(t*11+i*2.42)*2.5)
   g.drawImage(body.canvas,0,oy-offset+i,w,2,x-ox+d,i,w,2)
  }
  g.restore()
  g.drawImage(body.canvas,0,0,w,oy-offset,x-ox,offset-oy,w,oy-offset)
  // Short, shifted bands of the reflected coat below the stroke.
  g.save()
  for(let i=0;i<9;i++){
   if((i+Math.floor(t*12))%3===1)continue
   g.globalAlpha=.35-i*.032
   g.drawImage(body.canvas,0,oy-offset-2*i-1,w,1,x-ox+round(sin(5*i+t*8)*4),i,w,1)
  }
  g.restore()
  ring(g,0,-3,foam+4,6,light,.98,true,t*5)
  ring(g,dx*sign*7,0,foam+1,7,light,.78,true,2-t*6)
  if(calm)return
  for(let i=0;i<2;i++){
   const f=(beat/TAU+.5*i)%1
   const s=i*2-1
   const a=side?11-15*f:(15+9*f)*s,b=side?s*3:dy*5*(1-f)
   for(let j=0;j<7;j++){
    const u=clamp(f-.028*j)
    const X=a+(side?1:s)*noise(i*7+j)*9*u
    const Y=b-u*(1-u)*(18+21*noise(i*5+j+33))+j*.34
    if(u<.7)pixel(g,X,Y,j%2?light.mint:light.white,j%3?2:1,j%3?1:2)
   }
  }
  if(age<.56){
   const f=clamp(age/.56),r=20+38*f
   ring(g,0,0,r,r*.27,light,1-f,true,age*10)
   ring(g,0,0,r,r*.27,light,1-f,false,age*10)
   jet(g,age,18,.82,night,false)
  }
  if(back){
   // The ears and kerchief disappear and reappear behind the bow wave.
   ring(g,0,-3,15,4,light,.62,true,t*5)
  }
 }
 function dogPose(phase,dir,t,age,calm,hasBall,progress){
  const step=Math.floor(t*13)%4
  if(phase==='run'||phase==='carry')return ['walk',.105*step+.01,step]
  if(phase==='swim'){
   const i=Math.floor(t*7.4)%4
   return ['walk',.105*i+.01,i]
  }
  if(phase==='leap'){
   const i=progress<.16?1:progress<.53?0:progress<.77?2:3
   return ['walk',.105*i+.01,i]
  }
  if(calm)return ['stand',0,1]
  const wait=age%2.25
  if(dir==='right'&&wait<.57&&!hasBall)return ['happy',1.9]
  if(dir==='right'&&wait<1&&!hasBall)return ['happy',2.54]
  // His tail circles faster while he waits for another throw.
  if(dir==='right')return ['stand',[.1,1.2,1.6,1.95][Math.floor(t*13)%4]]
  return ['stand',0,1]
 }
 function draw(g,{x,y,dx=0,dy=1,phase='ready',t=0,age=0,night=false,minute,rain=0,ball:hasBall=false,calm=false,progress,grounded,gait}){
  const water=phase==='swim',shaking=phase==='shake',leap=phase==='leap'
  const side=Math.abs(dx)>Math.abs(dy)*.73
  const dir=side?'right':dy<0?'up':'down'
  const sign=side&&dx<0?-1:1
  const u=clamp(progress??age/.38)
  const lift=leap&&!calm?round(22*4*u*(1-u)):0
  if(calm&&(water||phase==='ready'))t=0
  const [pose,beat,step]=dogPose(phase,dir,t,age,calm,hasBall,u)
  const wet=water||phase==='carry'||hasBall?1:shaking?1-smooth(age/1.1):0
  // The spring off the lake bed lifts him clear before the first
  // forward footfall. Keep the last ripple behind at the water's edge.
  const rising=phase==='carry'&&age<.2
  const dipped=leap?smooth((u-.79)/.21):rising?1-smooth(age/.09):0
  body.clearRect(0,0,w,h)
  body.save();body.translate(ox,oy)
  if(shaking)shake(body,age,calm)
  else if(leap&&!calm&&dir==='up'&&u>.16&&u<.84)vault(body,u)
  else if(grounded&&pose==='walk'){
   const feet=Footwork.align(grounded.feet,x,y,1,scale)
   if(sign<0)for(const f of feet)f.x=-f.x
   body.scale(scale,scale)
   paintPoodle(body,0,0,{dir,pose,t,gait,calm,feet,stride:grounded.stride})
  }else body.drawImage(cel(dir,pose,beat),-ox,-oy)
  body.restore()
  // Match the lake and spring backgrounds through dusk, including
  // while the dog is in the water and leaves the normal actor pass.
  const dusk=minute==null?+night:clamp(Math.max((minute-1064)/46,(373-minute)/48))
  const gold=minute==null?0:clamp(Math.max((505-minute)/132,(minute-971)/112))*(1-rain*.7)*(1-dusk)
  shade(dusk,gold,rain,wet,water)
  g.save()
  g.scale(1/scale,1/scale)
  g.translate(round(x*scale),round(y*scale));g.scale(sign,1)
  g.imageSmoothingEnabled=false
  if(!water){
   g.save()
   g.globalAlpha*=leap?clamp(1-u*2):(1-dipped)
   shadow(g,sign,lift,dusk,rain)
   g.restore()
  }
  rim(dusk,rain,sign)
  if(hasBall&&!shaking&&dir!=='up'){
   const bob=grounded?paintPoodle.bob(grounded.stride,gait,calm):step%2?0:-1
   // These two attachment points follow the upper jaw in profile and
   // head-on. On the outward leg the head hides the muzzle entirely.
   const level=pose==='stand'?(side?-30:-26):side?-26+bob:-27+bob
   bite(body,ox+(side?29:1),oy+level,7.5,night)
  }
  if(water)swim(g,dir,t,age,dx,dy,night,calm,hasBall,sign)
  else {
   const hop=calm?0:rising?round(5*sin(PI*age/.2)):
     phase==='ready'&&!hasBall&&age%2.25>.57&&age%2.25<1?round(6*sin((age%2.25-.57)*PI/.43)):0
   if(dipped>0){
    const depth=round(dipped*(leap?25:20))
    const surface=-lift-hop
    const reach=side?31:22
    const light=night?darkLake:dayLake
    g.drawImage(body.canvas,0,0,w,oy-depth,-ox,-oy+depth+surface,w,oy-depth)
    g.save();g.globalAlpha*=dipped
    g.fillStyle=light.deep;g.globalAlpha*=.41
    g.beginPath();g.ellipse(0,surface,reach*.8,4,0,0,TAU);g.fill()
    ring(g,0,surface-3,reach,5,light,.95,true,t*5)
    g.restore()
   }else g.drawImage(body.canvas,-ox,-oy-lift-hop)
   if(!calm&&shaking)jet(g,age,56,1.18,night,true)
   if(!calm&&rising){
    g.save();g.translate(0,-round(age*190))
    ring(g,0,0,22+age*88,6,night?darkLake:dayLake,1-age/.2,true,t*6)
    g.restore()
   }
   if(!calm&&phase==='carry')jet(g,age,12,.66,night,false)
  }
  g.restore()
 }
 return {ball,draw}
})()
