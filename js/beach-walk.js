/* Cedar FM · The walk on the sand. All landmarks are in native scene
   pixels relative to the ground under the pelvis. Keep the cycle on
   the same distance clock as the footprints, even during a turn. */
window.BeachWalk=(()=>{
 'use strict'
 const {round,min,max,hypot,sin,cos,atan2,PI}=Math
 const rad=PI/180,grid=SceneRaster.scale
 // Sixteen breakdowns, starting on the near heel. The arm is still
 // swinging back on impact. The elbow leads the wrist, which leads
 // the fingers. The femur straightens well before the boot pushes off.
 const arm=[-30,-31,-28,-22,-14,-6,3,9,13,14,12,6,-3,-12,-21,-27]
 const forearm=[-15,-18,-17,-13,-7,3,15,26,34,37,35,30,21,11,1,-8]
 const thigh=[33,38,36,28,14,1,-10,-12,-9,-5,-1,8,21,32,39,37]
 const rise=[.3,2.2,3,2.1,.1,-1.6,-2.7,-1.9]
 // Stroll. Hold the head and cloth together for a short exposure.
 // The arm trails the shoulder by one pose, then the hand
 // eases past the pocket on the way forward. Angles are in degrees.
 const looseArm=[-23,-25,-24,-20,-14,-8,-2,4,9,10,8,4,-1,-8,-14,-20]
 const looseForearm=[-9,-12,-13,-11,-6,1,10,20,28,31,30,26,19,11,3,-4]
 const softKnee=[32,36,34,26,14,1,-10,-14,-12,-13,-8,-1,16,29,35,34]
 const collarLine=[0,1,2,1,0,-1,-1,-1]
 const cel=t=>(round(t*16)%16)/16
 function at(row,t){
  const a=(t+1)*16,j=Math.floor(a),f=a-j,n=row.length
  const v=row[j%n],w=row[(j+1)%n]
  const l=(w-row[(j-1)%n])*.5,r=(row[(j+2)%n]-v)*.5
  return v+f*(l+f*(3*(w-v)-2*l-r+f*(l+r-2*(w-v))))
 }
 // In a three-quarter view the near arm crosses the chest on the
 // approach and swings clear of the far hip on departure. The wrist
 // comes in toward the sternum, but the elbow stays outside the ribs.
 // Row order: neck and tilt, two arms (shoulder, elbow, wrist), two
 // legs (hip, knee), then the hem and hood.
 function pose(stride,weight=1,calm=false,turn=0,depth=false,stroll=false){
  const t=weight?stride-Math.floor(stride):0,angle=t*2*PI
  const side=depth?0:turn?.74:1,across=depth?1:turn?.735:0
  const move=calm?0:weight,gesture=calm?.58*weight:weight
  const upper=stroll?cel(t):t,beat=upper*2*PI
  const support=-turn*across*sin(beat+.14)
  const sway=support*move
  const belt=-62+weight*at(rise,t)*(stroll?.68:1)
  const rock=stroll?collarLine[(upper*16)%8]*(depth?.72:1):at(rise,t-.035)
  const lean=stroll?1.35:2.8+.65*at(rise,t-.055)
  const neck=side*(1+lean*move)+sway*(stroll?1.45:2.7)
  const collar=-117+rock*move-(stroll?0:.45*move*cos(beat-.5))
  const nod=!move||stroll?0:move*(side*(.5+at(rise,t-.083)*.64)+support*1.35)
  const p=[neck,collar,nod]
  for(let i=0;i<2;i++){
   // Interpolate through the passing pose. Holding the wrist while
   // the body travels would jerk it backwards every few frames.
   const q=t+i*.5,sign=i?1:-1,edge=turn*sign
   const swing=cos(2*PI*(q+.032))*gesture
   const s=(stroll?at(looseArm,q):at(arm,q)*1.16)*gesture-5*(1-gesture)
   const f=(stroll?at(looseForearm,q):at(forearm,q)*1.28+3*max(0,-swing))*gesture+6*(1-gesture)
   const a=s*rad,b=f*rad
   const u=sin(a)*24,v=sin(b)*23
   const twist=(stroll?-3.25:-5.3)*swing
   const farEdge=turn&&!depth&&i?2.8:0
   const x=neck+side*(twist-1.6)+edge*across*(18.6+farEdge-.85*swing*swing)
   const roll=(i?1:-1)*1.45*sway+turn*.25*twist+1.65*swing
   const y=collar+10.5+(i?-1:1)*side*1.35+roll*(stroll?.62:1)
   const inward=max(0,(u+v)/21)
   const passing=depth?gesture*(1-swing*swing)*2.1:0
   const elbow=x+u*side+edge*across*(5+passing-2*inward+.45*farEdge)
   const e=y+cos(a)*24+turn*across*.29*u
   const hand=elbow+v*side-edge*across*(1+5.8*inward-passing*.45)
   const h=e+cos(b)*23+turn*across*.23*v
   p.push(x,y,elbow,e,hand,h)
  }
  const shift=-turn*across*sin(angle+.14)*(stroll?2.15:3.2)
  for(let i=0;i<2;i++){
   const q=t+i*.5,sign=i?1:-1,edge=turn*sign
   const lead=cos(2*PI*q)*weight
   const hx=side*(-1.5+4.1*lead)+across*edge*9.4+shift*weight
   const hy=belt-1.35*weight*sin(2*PI*(q-.18))-sign*side*1.2+turn*across*lead*1.7
   const a=rad*at(stroll?softKnee:thigh,q)*weight
   const x=hx+side*27*sin(a)+edge*across*(.5-1.5*lead)
   const y=hy+27*cos(a)+turn*across*11*sin(a)
   p.push(hx,hy,x,y)
  }
  const cloth=stroll?.38*move:move
  p.push(cloth*(1.65*sin(beat-.9)-.4*at(rise,upper-.08)),cloth*at(rise,upper-.11))
  return p
 }
 // The support keeps its original lane through a turn. Only the foot
 // in flight moves across to the new lane.
 function lane(view,i,f){
  const {x,y}=view,reach=f.reach??1,sign=i?1:-1
  let u,v
  if(!y){
   const stance=reach*(1-(f.first||0))
   u=(-3+sign*5*(1-stance))*x
   v=i?-2:0
  }
  else if(!x){u=sign*y*9;v=-3*reach*(1-(f.first||0))}
  else{
   const stance=reach*(1-(f.first||0))
   u=(sign*y*(8-3*stance)-2)*x
   v=i?-2:2
  }
  const old=f.plant
  if(old&&f.release<1&&(old.x!==x||old.y!==y)){
   const j=(old.x<0)!==(x<0)?1-i:i
   const before=lane(old,j,{first:f.first})
   u=before.x+(u-before.x)*f.release
   v=before.y+(v-before.y)*f.release
  }
  return {x:round(u),y:round(v)}
 }
 const rest=[0,1].map(()=>({x:0,y:0,pitch:0,lift:0,flex:0,reach:0}))
 // The head looks into a turn first. Give the shoulders a few frames
 // to come around, then the pelvis. Sample the same instant of the
 // stride from both flanks, keeping the left hand on the left arm.
 function frame(view,stride,weight,calm,turn,stroll=false){
  const p=pose(stride,weight,calm,view.y,!view.x,stroll)
  if(!turn)return p
  const {from,remaining:r}=turn
  const flip=(view.x<0)!==(from.x<0)
  const old=pose(stride+(flip?.5:0),weight,calm,from.y,!from.x,stroll)
  function mix(a,b,count,amount){
   for(let i=0;i<count;i++){
    const source=old[b+i]*(flip&&!(i%2)?-1:1)
    p[a+i]+=(source-p[a+i])*amount
   }
  }
  mix(0,0,2,r*r*r)
  for(let i=0;i<2;i++){
   const j=flip?1-i:i
   mix(3+i*6,3+j*6,6,r*r*.82)
   mix(15+i*4,15+j*4,4,r)
  }
  return p
 }
 const lateral=v=>!v.x?0:v.y?.72:1
 function leg(p,view,i,f,boots,coat,turn,stroll=false){
  // Shorten the toe arc but keep the same pivot and the time of lift.
  if(stroll)f={...f,pitch:f.pitch*.82,lift:f.lift*.72}
  const profile=!view.y,diagonal=!!(view.x&&view.y),back=view.y<0
  const j=15+i*4,hx=p[j],hy=p[j+1],face=view.x||1
  const place=lane(view,i,f),dx=round(f.x*grid),dy=round(f.y*grid)
  // On a bend, some of the heel lift already comes from travel into
  // depth. Avoid counting it twice when turning into profile.
  const roll=profile?.9:diagonal?back?.56:.4:0
  const angle=f.pitch*roll*max(.25,min(1,1+(dy+(profile?0:20))/22))
  const facing=back?f.pitch:-f.pitch
  const contact=profile?Boots.rocker(angle,boots,coat):diagonal?Boots.obliqueRock(angle,back,boots):
   {x:0,y:(boots?-12:-9)*(1+min(0,facing)*.18)}
  const scale=boots?.875:1
  const ax=(dx+place.x)*face+contact.x*scale
  const floor=dy+place.y+contact.y*scale
  const lift=(profile?6:diagonal?5:6)*f.lift
  const ay=floor-min(lift,max(1,floor-hy-15))
  // Share depth between hip and knee. At the passing pose the knee
  // swings towards us while the heel is still curled up behind it.
  const reach=f.flex??1
  let kx=p[j+2],ky=p[j+3]
  if(view.y){
   const extension=(diagonal?.68:1)*view.y
   const advance=extension*13*sin(rad*at(stroll?softKnee:thigh,f.phase??0))*reach
   const depth=dy*.39+advance*.49
   ky=hy+(ky-hy)*.62+(ay-hy)*.19+depth*.53
   kx+=.15*(ax-hx)-(diagonal?1:0)*reach
  }
  // Distribute small deviations from a straight path through the knee
  // during turns, while leaving the actual point of support untouched.
  // When the turn brings the heel directly under the seat, break
  // the knee forward. A profile knee should never fold into the hip.
  const folded=max(0,39-hypot(ay-hy,ax-hx))
  if(folded>0){
   let projection=lateral(view)
   if(turn)projection+=(lateral(turn.from)-projection)*turn.remaining
   const arc=projection*min(22,12+.55*folded)
   const t=min(1,folded/14)
   kx+=t*(max(kx,(hx+ax)/2+arc)-kx)
   ky+=t*(hy+.45*(ay-hy)+max(0,hx-ax)*.25-ky)
  }
  const d=hypot(ax-kx,ay-ky)
  const long=profile?29:30+max(0,dy)*.43
  const part=max(0,1-long/max(d,1))*.78
  kx+=(ax-kx)*part;ky+=(ay-ky)*part
  ky=min(ky,ay-max(3,min(11-.36*Math.abs(kx-ax),(ay-hy)*.45)))
  const shin=atan2(kx-ax,ay-ky)
  return {hx,hy,kx,ky,ax,ay,angle,contact,scale,shin,far:!!view.x&&!!i,i,f}
 }
 function draw(g,o,view){
  const feet=o.feet||rest,stride=o.stride??0,weight=o.settle??feet[0].flex??1
  const stroll=o.gait===5
  const p=frame(view,stride,weight,o.calm,o.turn,stroll)
  const legs=feet.map((f,i)=>leg(p,view,i,f,!!o.boots,!!o.jacket,o.turn,stroll))
  const {a,d,e,f}=g.getTransform()
  g.save()
  g.setTransform(Math.sign(a),0,0,Math.sign(d),round(e),round(f))
  g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=false
  BeachFigure.draw(g,o,view,p,legs,weight,stroll?cel(stride):stride)
  g.translate(round(p[0]),round(p[1])+1)
  g.rotate(p[2]*rad)
  WalkHead.person(g,view,!o.calm&&o.t%4.32>4.2)
  g.restore()
 }
 return {draw,pose,frame,lane,leg}
})()
