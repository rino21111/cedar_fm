/* Bellweather • limbs are hung from actual points of contact on the wall.
   Bend elbows and knees to the outside of the pack, shortening the limb in
   perspective as the climber draws close to a hold. */
window.Scrambler=(()=>{
 'use strict'
 const {min,max,abs,hypot,sqrt}=Math
 const clamp=(n,a,b)=>max(a,min(n,b)),ink='#24191c',scale=4/3
 function buffer(w,h){
  const c=document.createElement('canvas')
  c.width=w*scale;c.height=h*scale
  const g=c.getContext('2d')
  g.scale(scale,scale)
  return g
 }
 const width=192,height=192,cx=96,cy=117
 const person=buffer(width,height),mask=buffer(width,height)
 const torso=buffer(54,102),boots=buffer(42,30),paws=buffer(42,9),carrier=buffer(66,66)
 let ready=false
 function plates(){
  // Work on the very same grid as the walk cycle. The hood and head
  // lift with the shoulders. The ankle and sock belong to the boot.
  const g=buffer(66,141)
  Sprites.person(g,33,135,{jacket:true,dir:'up',boots:true,alpine:true})
  torso.save()
  torso.translate(27,87)
  torso.clip(new Path2D('M-27 -87H27V-44H11L15 -39L11 -30V-17L14 -4V-1L7 1H-8L-14 -2L-12 -27L-11 -34L-15 -39L-11 -44H-27Z'))
  torso.drawImage(g.canvas,-33,-87,66,141)
  torso.restore()
  boots.drawImage(g.canvas,-12,-111,66,141)
  Sprites.dog(paws,21,8,{dir:'down',pose:'sit',t:0})
  ready=true
 }
 function oval(g,x,y,w,h,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
 }
 function box(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(x,y,w,h)
 }
 function shape(g,d,color,edge=ink,weight=1.12){
  const path=typeof d==='string'?new Path2D(d):d
  g.lineJoin='round'
  if(color){g.fillStyle=color;g.fill(path)}
  if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke(path)}
 }
 function gloss(g,x,w,...colors){
  const light=g.createLinearGradient(x,0,x+w,0)
  colors.forEach((c,i)=>light.addColorStop(i/(colors.length-1),c))
  return light
 }
 // All cloth tapers and lighting are in the plane of the cloth. The hem
 // overlaps the elbow and the gaiter goes underneath the wool cuff.
 function along(g,a,b,f){
  const dx=b.x-a.x,dy=b.y-a.y,d=max(.1,hypot(dx,dy))
  g.save()
  g.transform(dy/d,-dx/d,dx/d,dy/d,a.x,a.y)
  if(dy<0)g.scale(-1,1)
  f(d)
  g.restore()
 }
 function jacket(g,shoulder,elbow){
  along(g,shoulder,elbow,d=>{
   const hem=max(7,d-4)
   const panel=new Path2D()
   panel.moveTo(-7,hem)
   panel.lineTo(-7,hem*.4)
   panel.bezierCurveTo(-8,-7,-4,-8,1,-7)
   panel.quadraticCurveTo(8,-6,7,hem*.6)
   panel.lineTo(6,hem+.5)
   panel.closePath()
   shape(g,panel,gloss(g,-7,14,'#4c4628','#676541','#565739','#42432a','#302921'))
   shape(g,'M-5 0L-3 -2L2 -3L-2 -3L-4 -2Z','#938358',null)
   shape(g,'M-6 3L-4 6L1 8L-4 7L-6 5Z','#443b24',null)
   shape(g,'M3 1L5 4L5 7L4 4L1 3Z','#413a2b',null)
   box(g,-3,4,2,1,'#998a5b74')
   g.translate(0,hem)
   shape(g,'M-8 -3Q-5 -5 1 -4L7 -3L8 2L6 3Q1 2 -6 3L-8 1Z',gloss(g,-7,14,'#4c492c','#74704a','#5a5a3e','#46472d','#35331f'))
   shape(g,'M-7 -2L-4 -3L3 -3M-6 -1L-5 0',null,'#a0945f',.8)
   shape(g,'M-6 1L-4 2L1 1L6 1',null,'#33301e',.85)
  })
 }
 function arm(g,hand,side,sx,sy){
  const shoulder={x:sx+side*14,y:sy-39}
  const wrist={x:hand.x-side*1.2,y:hand.y+6}
  const dx=wrist.x-shoulder.x,dy=wrist.y-shoulder.y
  const d=max(1,hypot(dx,dy)),bend=15.5*sqrt(max(.014,1-(d/41)**2))
  const elbow={
   x:shoulder.x+dx*.49+side*bend*abs(dy)/d,
   y:shoulder.y+dy*.49+side*bend*dx/d
  }
  along(g,elbow,wrist,d=>{
   const skin=new Path2D()
   skin.moveTo(-3.3,d+1)
   skin.bezierCurveTo(-2.8,d*.8,-6,d*.35,-4.6,0)
   skin.quadraticCurveTo(-.4,-8,4.4,-3)
   skin.bezierCurveTo(5,d*.4,3,d*.79,3,d+1)
   skin.closePath()
   shape(g,skin,gloss(g,-5,10,'#ac6540','#ffbf7b','#ed9b68','#c67a4e','#81442e'))
   g.clip(skin)
   shape(g,'M-5 -2L-3 4L-1 5L-2 3L3 4L5 5L5 -5L-5 -5Z','#66322883',null)
   box(g,-2,d*.64,.8,d*.21,'#f6c58b')
  })
  // Fingers curl over the top lip. The thumb is on the inside.
  g.save();g.translate(hand.x,hand.y);g.scale(side,1)
  shape(g,'M-3 6L-5 3L-5 1L-4 0L-3 0L-3 -2L-2 -3L1 -3L2 -2L4 -2L4 0L5 1L4 4L2 6',gloss(g,-5,10,'#a25138','#eb945f','#ffbb7a','#c66d49','#904834'))
  shape(g,'M-3 1L-2 3M-2 -2L-2 0M0 -3L0 0M2 -2L2 0',null,'#804328',.85)
  box(g,-1.8,.25,4,.9,'#ffca8e')
  g.restore()
  jacket(g,shoulder,elbow)
 }
 function leg(g,foot,side){
  const hip={x:7.1*side,y:-1.3},heel={x:foot.x,y:foot.y-11}
  const dx=heel.x-hip.x,dy=heel.y-hip.y,d=max(1,hypot(dx,dy))
  const spread=13.6*sqrt(max(.02,1-(d/39)**2))
  const knee={x:hip.x+dx*.51+side*spread*dy/d,y:hip.y+dy*.51-side*spread*dx/d}
  along(g,knee,heel,length=>{
   const shin=new Path2D()
   shin.moveTo(-5.5,-4)
   shin.bezierCurveTo(-7.5,1,-6.1,length*.37,-4,length)
   shin.lineTo(4.8,length)
   shin.quadraticCurveTo(6.6,2,5.8,-3)
   shin.quadraticCurveTo(0,-8,-5.5,-4)
   shape(g,shin,gloss(g,-6,12,'#2b2730','#565056','#3c3945','#302932','#241f29'))
   g.clip(shin)
   shape(g,'M-6 -2L-5 4L0 5L-1 4L6 3L6 -6L-7 -6Z','#150f2089',null)
   shape(g,'M-6 1L-1 3L-3 3L1 5L-4 4L-5 6Z','#9b7a664c',null)
   shape(g,'M-4 7L-2 8L2 8M-4 8L-4 10',null,'#756362',.8)
  })
  along(g,hip,knee,length=>{
   const hem=max(6.5,length-4.5)
   const cloth=new Path2D()
   cloth.moveTo(-7.8,-3)
   cloth.quadraticCurveTo(-8.4,hem*.5,-7.5,hem-1)
   cloth.quadraticCurveTo(-5,hem+1.4,7.4,hem)
   cloth.lineTo(8.1,hem-3)
   cloth.bezierCurveTo(8.2,hem*.26,8.7,-4,6,-5)
   cloth.lineTo(-7.8,-5)
   shape(g,cloth,gloss(g,-8,16,'#49311f','#755234','#6a482d','#503320','#35201b'))
   g.translate(0,hem)
   shape(g,'M-6 -7L-5 -10L-4 -8L1 -7L-4 -7L-5 -6Z','#c38c4d70',null)
   shape(g,'M3 -10L2 -7L6 -8L5 -7L0 -6L-3 -7L1 -7Z','#33211885',null)
   box(g,-4,-7,.8,.8,'#dda458')
   shape(g,'M-6 -5L-3 -4L0 -5L-5 -6M3 -5L7 -7L6 -5L1 -4','#42291d',null)
   shape(g,'M-7 -2Q-4 -1 3 -1L7 -2',null,'#42291d',.8)
   box(g,-6,-3,3,.75,'#977356')
  })
  // Both boots are from the same walking frame, including the heel
  // pull, cuff and tread. Turn the toe slightly into the wall.
  g.save()
  g.translate(foot.x,foot.y+1.55-abs(knee.x-foot.x)*.05)
  g.rotate(clamp((knee.x-foot.x)*.015,-.22,.22))
  g.drawImage(boots.canvas,side<0?0:28,1,28,34,-10.5,-24,21,25.5)
  g.restore()
 }
 function pack(g,x,y,t){
  g.save();g.translate(x,y)
  // Chest straps come over the shoulders and tuck under a waxed
  // canvas saddle. Cedar-red leather and a little brass diamond.
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   shape(g,'M9 -35L14 -42L19 -43L17 -37L15 -30L15 -22L11 -19Z','#8e4c27')
   shape(g,'M13 -36L15 -41H18',null,'#d89c53',1)
   shape(g,'M11 -22L18 -21L19 -17L19 -7L15 -5L11 -5Z','#56321e')
   shape(g,'M13 -20L17 -19L18 -16L16 -7L12 -7Z','#8f5733')
   box(g,14,-19,3,2,'#deb268')
   g.restore()
  }
  shape(g,'M-16 -30Q-16 -34 0 -34Q15 -34 16 -31L15 -23L16 -11Q17 -1 13 0Q0 3 -13 0Q-17 -1 -16 -13L-15 -21Z',gloss(g,-17,34,'#31413b','#5a6c56','#455751','#333b39','#1f2528'))
  oval(g,0,-30,15.7,4.8,'#241d1f')
  // His head and expressions are the actual sitting cels. Keep the
  // collar just above the opening of the carrier, the feet inside.
  g.save()
  g.clip(new Path2D('M-21 -57H21V-32L10 -29Q0 -24 -10 -29L-21 -32Z'))
  Sprites.dog(g,0,-8.2,{dir:'down',pose:'sit',t})
  g.restore()
  shape(g,'M-15 -30Q0 -24 15 -30L16 -26Q0 -20 -16 -26Z',gloss(g,-14,30,'#98603d','#d79149','#b26f39','#65351f'))
  shape(g,'M-13 -29Q-5 -25 12 -29',null,'#f3ba6a',.8)
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   shape(g,'M9 -27L13 -28L12 -4L8 -4Z','#75422a')
   box(g,9,-20,4,3,'#322528');box(g,9,-20,4,1,'#ecb862');box(g,9,-18,4,1,'#b98045')
   box(g,10,-26,.9,5,'#d0924e')
   g.restore()
  }
  oval(g,0,-24,10,2,'#160d1460')
  g.drawImage(paws.canvas,16,4,24,8,-9,-30,18,6)
  shape(g,'M-8 -22L-6 -20L-1 -21L2 -20L-5 -19Z','#a2a27d4e',null)
  shape(g,'M-9 -17L8 -17L9 -5Q2 -2 -9 -5Z','#31443f')
  shape(g,'M-9 -18Q0 -17 9 -18V-13L0 -11L-9 -13Z','#596554')
  shape(g,'M-7 -17Q-4 -16 4 -17M-7 -11V-6',null,'#879173',.8)
  shape(g,'M0 -17L4 -13L0 -9L-4 -13Z','#bf6c32')
  box(g,-1.3,-14,1,2.1,'#5d351e');box(g,.5,-14,1,2.1,'#5d351e')
  box(g,-1,-16,2,.9,'#f8c26e')
  shape(g,'M-15 -6Q0 -3 15 -6L14 -2Q0 1 -14 -2Z','#733f2c')
  shape(g,'M-13 -5Q-8 -3 -1 -4',null,'#b67546',.9)
  g.restore()
 }
 function paint(g,{x,y,hands,feet,t=0,night=false,dawn=false,minute,rain=0}){
  if(!ready)plates()
  x=SceneRaster.snap(x);y=SceneRaster.snap(y)
  function local(p){return {x:p.x-x,y:p.y-y}}
  const [a,b]=hands.map(local),[l,r]=feet.map(local)
  // Weight transfers toward the reaching arm. Maintain fixed contacts
  // even at full extension by allowing a small lift of the shoulder.
  const sx=clamp((a.x+b.x)*.18,-6,6)
  const sy=clamp((min(a.y,b.y)+74)*.16,-5,1.5)
  const c=person
  c.clearRect(0,0,width,height)
  c.save();c.translate(cx,cy)
  leg(c,l,-1);leg(c,r,1)
  arm(c,a,-1,sx,sy);arm(c,b,1,sx,sy)
  c.save()
  c.rotate(sx/46)
  c.translate(0,sy)
  c.drawImage(torso.canvas,-27,-87,54,102)
  // Lay out the dog and carrier upright before applying the shoulder
  // rotation. Cel snapping otherwise straightens only the dog's head.
  carrier.clearRect(0,0,66,66)
  pack(carrier,33,58.5,t)
  c.drawImage(carrier.canvas,-33,-58.5-sy*.42,66,66)
  c.restore();c.restore()
  // A shallow cast shadow and a thin sunward rim use the actual pose,
  // just as in the walking scenes, only projected onto a vertical plane.
  mask.clearRect(0,0,width,height)
  mask.drawImage(c.canvas,0,0,width,height)
  mask.globalCompositeOperation='source-in'
  box(mask,0,0,width,height,'#161329')
  mask.globalCompositeOperation='source-over'
  g.save()
  const opacity=g.globalAlpha
  // Use the same twilight and cloud cover as the rock face.
  const blue=minute==null?+night:1-clamp((minute-296)/94,0,1)*clamp((1164-minute)/96,0,1)
  const gold=minute==null?+dawn:clamp(1-abs((minute<720?365:1084)-minute)/126,0,1)*(1-rain*.44)
  g.globalAlpha=opacity*(.28-.15*blue)*(1-rain*.33)
  SceneRaster.stamp(g,mask.canvas,x+4.5,y+4.5,cx*scale,cy*scale)
  g.globalAlpha=opacity*.2
  SceneRaster.stamp(g,mask.canvas,x+1.5,y+1.5,cx*scale,cy*scale)
  g.globalAlpha=opacity
  for(const p of feet)oval(g,p.x,p.y,8,1.6,'#21152899')
  mask.globalCompositeOperation='destination-out'
  mask.drawImage(c.canvas,.75,.75,width,height)
  mask.globalCompositeOperation='source-in'
  box(mask,0,0,width,height,'#ffe6a0')
  mask.globalCompositeOperation='source-atop'
  mask.globalAlpha=blue
  box(mask,0,0,width,height,'#91bfff')
  mask.globalAlpha=1
  mask.globalCompositeOperation='source-over'
  c.globalCompositeOperation='source-atop'
  c.globalAlpha=gold*.19
  box(c,0,0,width,height,'#ff9855')
  c.globalAlpha=.085+blue*.29+rain*.1
  box(c,0,0,width,height,'#142051')
  c.globalAlpha=.16-.06*blue-.05*rain
  c.drawImage(mask.canvas,0,0,width,height)
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
  SceneRaster.stamp(g,c.canvas,x,y,cx*scale,cy*scale)
  g.restore()
 }
 return {paint}
})()
