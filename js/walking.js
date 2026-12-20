/* The same shirt, jacket, face, hands and bare toes as the idle cels.
   The hips and ankles live in native scene pixels. Knees are solved
   between them so the body can keep moving over a stationary sole. */
window.Walker=(()=>{
 'use strict'
 const {round,sin,cos,PI,min,max,hypot}=Math
 const grid=SceneRaster.scale,unit=grid*1.30
 const skins=new Map()
 const outlines=new Map()
 function path(shape){
  if(!outlines.has(shape))outlines.set(shape,new Path2D(shape))
  return outlines.get(shape)
 }
 function part(source,draw){
  const canvas=document.createElement('canvas')
  canvas.width=144;canvas.height=200
  const g=canvas.getContext('2d')
  g.translate(72,180);g.imageSmoothingEnabled=false
  draw(g,()=>g.drawImage(source,-72,-180))
  return canvas
 }
 const stamp=(g,p)=>g.drawImage(p,-72,-180)
 function cut(g,shape,draw){
  g.save();g.clip(path(shape));draw();g.restore()
 }
 function paint(g,shape,fill,ink,width=1.7){
  const p=path(shape)
  g.fillStyle=fill;g.fill(p)
  if(ink){g.strokeStyle=ink;g.lineWidth=width;g.stroke(p)}
 }
 function parts(base,coat,cel){
  const key=base+Number(coat)
  if(skins.has(key))return skins.get(key)
  const original=part(null,g=>{g.scale(unit,unit);cel(g,base)})
  const profile=!base
  const toes=part(original,(g,draw)=>{
   g.beginPath();g.rect(profile?-20:0,-13,48,18);g.clip();draw()
  })
  const sleeve=coat?'M-13 -86 L-13 -98 Q-10 -114 -2 -112 Q5 -110 6 -94 L7 -81 L-13 -81Z':
   'M-14 -91 L-13 -101 Q-11 -114 -2 -114 Q7 -112 6 -91Z'
  const forearm=coat?'M-8 -84 H5 L6 -70 L10 -66 L9 -58 L4 -52 L-4 -52 L-8 -56 L-8 -64 L-6 -69Z':
   'M-11 -93 H4 L5 -70 L9 -66 L8 -57 L3 -52 L-4 -52 L-9 -55 L-8 -66Z'
  const arm=profile&&part(original,(g,draw)=>cut(g,sleeve,draw))
  const hand=profile&&part(original,(g,draw)=>cut(g,forearm,draw))
  const arms=profile?null:[-1,1].map(sign=>part(original,(g,draw)=>{
   g.save();g.scale(sign,1)
   const mask=path('M13 -112 L31 -105 V-50 H16 L14 -62 L17 -78 L14 -87Z')
   g.clip(mask);g.scale(sign,1);draw();g.restore()
  }))
  const trunk=part(original,(g,draw)=>{
   if(profile){
    cut(g,coat?'M-48 -180 H48 V-67 H15 L11 -61 L-16 -65 L-31 -80 L-48 -80Z':
      'M-48 -180 H48 V-70 L12 -68 L-17 -68 L-48 -75Z',draw)
    // Continue the side seam under the arm when it swings forward.
    const line=coat?'#211d15':'#161622'
    paint(g,coat?'M-13 -101 Q-20 -89 -17 -68 L-12 -62 L3 -65 L7 -90 L5 -102Z':
     'M-11 -105 Q-19 -94 -16 -70 Q-5 -66 6 -69 L6 -99Z',coat?'#404321':'#333447')
    paint(g,coat?'M-14 -98 L-17 -79 L-18 -67 L-10 -63 L-10 -80Z':
     'M-14 -100 L-17 -91 L-16 -70 L-6 -69 L-12 -77 L-11 -86Z',coat?'#33341b':'#242438')
    paint(g,coat?'M-17 -88 L-18 -67 Q-13 -61 -3 -64':'M-16 -94 L-16 -70 Q-6 -66 7 -69','#0000',line,2)
    if(coat)paint(g,'M-14 -80 L-5 -78 L-6 -69 L-15 -71Z','#424628',line,1.4)
   }else{
    cut(g,'M-50 -180 H50 V-112 L18 -108 L15 -86 L18 -69 L12 -65 H-12 L-18 -69 L-15 -86 L-18 -108 L-50 -112Z',draw)
    g.strokeStyle=coat?'#201e12':'#20192a';g.lineWidth=1.5
    g.stroke(path('M-15 -90 L-17 -72 M15 -90 L17 -72'))
   }
  })
  const pieces={trunk,toes,arm,hand,arms}
  skins.set(key,pieces)
  return pieces
 }
 // Draw a tapered segment from a joint to the next one.
 function segment(g,x,y,u,v,draw){
  g.save();g.translate(x,y)
  g.rotate(Math.atan2(x-u,v-y))
  draw(hypot(x-u,y-v))
  g.restore()
 }
 function shin(g,x,y,u,v,far,cold){
  segment(g,x,y,u,v,h=>{
   const ink=cold?'#171427':'#402119'
   const mid=cold?'#34354a':far?'#ce774a':'#ed9d65'
   const light=cold?'#4c4a61':far?'#df905b':'#f9b579'
   const shade=cold?'#24263a':far?'#a55236':'#cb7046'
   g.scale(1,h/28)
   paint(g,'M-6 -3 Q-10 5 -7 14 L-5 21 L-6 29 L6 29 L6 19 Q8 11 7 4 Q6 -6 0 -6Z',mid,ink,2)
   paint(g,'M-5 -3 Q-9 6 -6 13 L-4 23 L-5 28 H-1 L-2 18 Q-7 8 -3 1 L5 0Z',shade)
   paint(g,'M2 1 Q7 2 5 11 L3 19 L2 24 L1 15 L3 9Z',light)
   paint(g,'M-2 4 L1 6 L5 5 L2 7 L-3 6Z',far?shade:mid)
  })
 }
 function shorts(g,hx,hy,kx,ky,far,depth,cold){
  segment(g,hx,hy,kx,ky,h=>{
   const hem=depth?max(11,min(h*.8,21)):min(22,h*.8)
   // Overlap the shin at the knee. Trouser fabric continues into
   // the gaiter when wearing the high country outfit.
   g.translate(0,h)
   const color=cold?'#34354a':far?'#cc7749':'#ef9e66'
   paint(g,'M-7 -13 L-7 0 Q-7 5 1 5 L7 2 L7 -13Z',color)
   g.strokeStyle=cold?'#191827':'#492418';g.lineWidth=1.8
   g.stroke(path('M-7 -12 V0 M7 -12 V1'))
   g.translate(0,-h)
   g.scale(1,hem/20)
   paint(g,'M-10 -9 L8 -9 Q12 -6 10 6 L10 19 Q3 22 -10 20 L-10 15 L-11 14Z',far?'#5a4129':'#795836','#271b14',1.9)
   paint(g,'M-9 -6 L3 -4 L-2 -1 L-7 2 L-6 10 L-8 14 L-9 18Z',far?'#372719':'#513921')
   paint(g,'M-8 17 L8 16 L9 18 L0 20 L-9 19Z',far?'#50351e':'#685031')
   paint(g,'M3 1 L8 -1 L8 14 L4 11 L5 7Z',far?'#62472c':'#84613b')
   paint(g,'M-7 4 L2 -1 L0 2 L-5 5Z','#38261571')
  })
 }
 function swing(g,pieces,coat,a){
  const flex=max(0,-a)
  const elbow=coat?-83:-92
  g.save()
  g.translate(-3,-105)
  g.rotate(a)
  g.translate(3,105)
  g.save()
  g.translate(-3,elbow);g.rotate(-.10-.5*flex);g.translate(3,-elbow)
  stamp(g,pieces.hand)
  g.restore()
  stamp(g,pieces.arm)
  g.restore()
 }
 function facingArm(g,pieces,index,sway,back){
  const sign=index?1:-1
  const reach=sign*sway*(back?-1:1)
  // A foreshortened arm bends across the chest on the forward swing.
  g.save();g.translate(17*sign,-105)
  g.rotate(sign*(max(0,reach)*.15-.05))
  g.scale(1,1-.14*max(0,reach)-.07*Math.abs(reach))
  g.translate(-17*sign,105)
  stamp(g,pieces.arms[index])
  g.restore()
 }
 const rest=[0,1].map(()=>({x:0,y:0,pitch:0,lift:0,flex:0,reach:0}))
 function draw(ctx,opt,cel,held,view){
  const {dir,jacket,feet=rest,stride=0,gait,calm,boots,alpine}=opt
  const back=view?view.y<0:dir==='up',side=view?!view.y:!back&&dir!=='down'
  const diagonal=!!(view?.x&&view.y),face=view?(view.x||1):dir==='left'?-1:1
  const partsForView=parts(side?0:back?8:4,!!jacket,cel)
  const count=view?12:6*gait
  const t=round(stride*count)/count
  const weight=opt.settle??feet[0].flex??1
  const bend=weight*cos(4*PI*(t-.045)),sway=weight*cos(2*PI*(t-.025))
  const bounce=view?1.5:2.3
  const rise=calm?0:round(bounce*bend)
  const lean=side||calm?0:round(weight*(view?1.2:1.7)*sin(2*PI*t))*(view?view.y:1)
  // Smooth the hip path between torso drawings. Knee extension is
  // particularly sensitive to a one-pixel change at full reach.
  const waist=-62+(calm?0:weight*bounce*cos(4*PI*(stride-.045)))
  const cold=alpine&&boots
  // Two-link profile IK. As the pelvis passes the planted ankle the
  // knee opens out. In the air the lower leg folds behind the thigh.
  function leg(i,far){
   const f=feet[i],off=i?-1:1
   const edge=view?-off*view.y:off
   const hx=side?-2:lean+edge*8
   const hy=waist
   const lift=f.lift*(view?.72:1)
   const flex=f.flex??1
   const lane=view?BeachWalk.lane(view,i,f,true):null
   const footX=round(f.x*grid*face)+(lane?lane.x*face:side?-3:off*9)
   const footY=round(f.y*grid)+(lane?lane.y:side?far?-2:-round(2*(1-(f.reach??1))):-round(5*(f.reach??1)))
   const pitch=view?f.pitch*.66:f.pitch
   const roll=side?pitch:diagonal&&boots?pitch*(back?.55:.36):0
   const rock=side?Boots.rocker(roll,!!boots,jacket):diagonal&&boots?Boots.obliqueRock(roll,back):{x:0,y:-12}
   const ax=footX+rock.x,ay=footY+rock.y-round(lift*(side?7:5))
   const dx=ax-hx,dy=ay-hy,d=hypot(dx,dy)||1
   // The ankle moves with the rolling shoe. Solve the knee last,
   // retaining a slight bend as the weight comes onto the front heel.
   const slack=(view?26.5*26.5:27.5*27.5)-.25*d*d
   const advance=flex*min(view?13:19,Math.sqrt(6+.5*(slack+hypot(slack,18))))
   const kx=(hx+ax)*.5+(side?dy/d*advance:diagonal?flex*(1.5+6*lift):edge*(1+lift*2))
   const ky=side?(hy+ay)*.5-dx/d*advance:(hy+ay)*.5+(back?4:-4)*lift
   shin(ctx,kx,ky,ax,ay,far,cold)
   ctx.save();ctx.translate(ax,ay)
   if(side)ctx.rotate(roll)
   if(!side&&!diagonal&&edge<0)ctx.scale(-1,1)
   const shinAngle=Math.atan2(kx-ax,ay-ky)
   const calf=view?hypot(kx-ax,ky-ay):undefined
   if(boots&&diagonal)Boots.oblique(ctx,back,far,shinAngle,roll,calf)
   else if(boots)Boots.step(ctx,side,back,far,side?shinAngle-roll:shinAngle*edge,pitch,calf)
   else{
    ctx.translate(side?1:-9,side?10:12)
    stamp(ctx,partsForView.toes)
   }
   ctx.restore()
   shorts(ctx,hx,hy,kx,ky,far,!side,cold)
  }
  ctx.save()
  ctx.scale(1/unit,1/unit)
  ctx.imageSmoothingEnabled=false
  ctx.lineJoin='round'
  const front=side||diagonal?0:feet[0].y>feet[1].y?0:1
  // In three-quarter view the original profile sleeve swings past
  // the pocket. Paint the other hand behind the shorts as well.
  function sleeve(near){
   const arm=diagonal?parts(0,!!jacket,cel):partsForView
   const x=near?(back?15:-10):(back?-12:16)
   const angle=(near?1:-1)*sway
   ctx.save()
   if(diagonal)ctx.translate(x,near?1:0)
   swing(ctx,arm,jacket,diagonal?.07+.21*angle:view?.06+.28*angle:.4*angle)
   ctx.restore()
  }
  if(!held&&(side||diagonal)){
   ctx.save();ctx.translate(lean,rise)
   sleeve(false)
   ctx.restore()
  }
  leg(1-front,!view||!!view.x)
  ctx.fillStyle='#52381f'
  ctx.fillRect(lean-(side?12:15),waist-7,side?21:30,17)
  leg(front,false)
  if(!held){
   ctx.translate(lean,rise)
   if(diagonal){
    cut(ctx,'M-9 -122 H9 L16 -110 V-65 H-16 V-110Z',()=>stamp(ctx,partsForView.trunk))
    sleeve(true)
    ctx.translate(1,-114)
    WalkHead.person(ctx,view,!calm&&opt.t%4.32>4.2)
   }else{
    stamp(ctx,partsForView.trunk)
    if(side)sleeve(true)
    else for(let i=0;i<2;i++)facingArm(ctx,partsForView,i,sway,back)
   }
  }
  ctx.restore()
  if(held)ctx.translate(lean/unit,rise/unit)
 }
 return {draw}
})()
