/* Cedar FM · Directional walk on the sand.
   Eight whole-body keys, authored in pixels on the 1280 × 720 scene.
   X points along the walk. Y is measured up from the ground (negative).
   Keys run from near heel strike through weight, passing and rise, then
   the other side. Shoulders counter the hips and the pocket follows
   the near thigh. Each half has its own reach and timing. */
window.BeachWalk=(()=>{
 'use strict'
 const {round,min,hypot,atan2,PI}=Math
 const grid=SceneRaster.scale,unit=1.30*grid
 // Neck x,y, pitch ° | near shoulder, elbow, fist | far shoulder, elbow, fist
 // Near hip, knee | far hip, knee | trailing cloth and hood offsets
 const keys=[
  [3,-118, 0,  -7,-105,-20,-85,-28,-65,   6,-107, 17,-89,34,-79,   4,-62,17,-39, -6,-65,-6,-37,  0,-1],
  [5,-114, 3,  -5,-102,-18,-81,-20,-60,   7,-102, 15,-84,32,-73,   3,-59,17,-37, -4,-60, 3,-33, -2,-3],
  [4,-117, 2,   0,-105, -5,-83,  1,-61,   3,-104,  0,-82,10,-64,  -1,-64, 2,-37, -1,-61,14,-41,  2, 2],
  [2,-122,-1,   4,-109, 11,-88, 28,-74,  -4,-107,-15,-86,-20,-66, -5,-67,-6,-39,  3,-65,20,-45,  1, 2],
  [3,-119, 0,   7,-107, 17,-88, 37,-80,  -7,-105,-21,-85,-28,-66, -6,-65,-6,-37,  4,-62,17,-39,  0,-1],
  [5,-115, 2,   7,-102, 16,-84, 32,-73,  -5,-101,-18,-80,-20,-59, -4,-60, 3,-33,  3,-59,17,-37, -2,-3],
  [4,-117, 1,   3,-105,  1,-83, 10,-63,   0,-104, -5,-82,  1,-60, -1,-61,14,-41, -1,-64, 2,-37,  2, 2],
  [2,-121,-2,  -5,-107,-15,-86,-21,-65,   4,-109, 11,-88, 27,-74,  3,-65,20,-45, -5,-67,-6,-39,  1, 2]
 ]
 // Match the hanging sleeve and hand in the standing cel.
 const rest=[0,-118,0, -3,-105,-3,-86,0,-60, 0,-105,-1,-83,-2,-62, -3,-63,-3,-37, -3,-63,-3,-37, 0,0]
 // A three-quarter view needs its own silhouettes. The trailing hand
 // clears the ribs, the bent knee keeps a wedge of daylight above the
 // heel, and the nearer sleeve crosses the side seam twice per stride.
 // Joint order matches the profile keys. The knees here include depth.
 const toward=[
  [4,-116, 0, -15,-102,-25,-84,-32,-68, 16,-106,23,-88,32,-77, -3,-61, 5,-33,  4,-65,  0,-44,  0,-1],
  [5,-113, 2, -14, -99,-24,-80,-27,-62, 16,-103,23,-84,30,-71, -5,-58, 4,-32,  5,-62,  5,-46, -2,-2],
  [2,-115, 1, -12,-101,-17,-80,-15,-59, 13,-106,18,-87,21,-68, -8,-61,-4,-36,  6,-63, 13,-46,  1, 1],
  [2,-119,-1,  -8,-106, -8,-86,  1,-66, 11,-109,16,-90,18,-73, -9,-65,-9,-42,  8,-65, 17,-42,  2, 2],
  [4,-117, 0,  -7,-104, -4,-86, 10,-71, 12,-107,17,-90,19,-76, -8,-64,-9,-44, 10,-62, 15,-35,  0,-1],
  [6,-113, 1,  -7, -99, -5,-81,  7,-66, 14,-104,19,-86,21,-72, -6,-61,-3,-46, 10,-60, 13,-33, -2,-2],
  [5,-115, 1,  -9,-101,-11,-80, -8,-59, 16,-106,20,-88,23,-68, -3,-60, 5,-43,  9,-64,  7,-38,  1, 1],
  [3,-119,-1, -14,-105,-21,-85,-26,-66, 17,-109,23,-91,30,-75, -3,-64,10,-39,  6,-67,  1,-43,  2, 2]
 ]
 const away=[
  [4,-117, 0,   9,-104,  5,-84, -4,-64, -10,-109,-16,-91,-17,-74,  9,-63,16,-44, -8,-64,-10,-36,  0,-1],
  [6,-113, 1,  10,-100,  7,-79,  0,-59, -10,-105,-14,-87,-16,-70,  9,-60,13,-39, -7,-61, -3,-34, -2,-2],
  [5,-116, 1,  14,-102, 16,-81, 18,-60, -11,-107,-17,-87,-20,-68,  8,-61, 8,-36, -4,-63,  5,-39,  1, 1],
  [4,-120,-1,  17,-107, 24,-89, 33,-77, -13,-110,-22,-90,-27,-70,  6,-64, 1,-34, -3,-67,  8,-47,  2, 2],
  [3,-117, 0,  17,-105, 26,-88, 36,-80, -15,-108,-24,-90,-31,-70,  4,-63, 0,-34, -4,-65,  5,-46,  0,-1],
  [4,-114, 1,  16,-100, 24,-84, 32,-74, -16,-104,-23,-85,-27,-65,  5,-59, 4,-32, -6,-61,  0,-41, -2,-2],
  [2,-116, 1,  12,-102, 16,-82, 19,-64, -14,-107,-19,-87,-21,-68,  6,-60,12,-36, -8,-64, -5,-39,  1, 1],
  [2,-119,-1,   9,-106,  7,-86,  1,-66, -11,-110,-15,-92,-17,-75,  8,-64,18,-45, -9,-66,-10,-37,  2, 2]
 ]
 const towardRest=[2,-116,0, -12,-103,-16,-82,-14,-60, 13,-107,18,-87,19,-66, -7,-62,-6,-36, 7,-64,5,-38, 0,0]
 const awayRest=[2,-117,0, 13,-103,16,-82,16,-60, -12,-107,-17,-87,-16,-66, 7,-62,5,-36, -7,-64,-6,-38, 0,0]
 // One phase for every landmark. Interpolate through the actual keys,
 // including the last-to-first seam. No knee solver or separate arm clock.
 function pose(stride,weight=1,calm=false,oblique=0){
  const rows=oblique>0?toward:oblique<0?away:keys
  const idle=oblique>0?towardRest:oblique<0?awayRest:rest
  const time=(stride-Math.floor(stride))*8,i=Math.floor(time),t=time-i,q=t*(1-t)
  const a=rows[(i+7)%8],b=rows[i],c=rows[(i+1)%8],d=rows[(i+2)%8]
  return b.map((v,n)=>{
   const curve=v+(c[n]-v)*t+.5*q*((1-t)*(2*v-a[n]-c[n])+t*(2*c[n]-v-d[n]))
   // Less motion keeps the stride, with quiet cloth, a level head
   // and a shorter swing of the arms.
   if(calm&&(n<3||n>=23))return idle[n]
   return idle[n]+(curve-idle[n])*weight*(calm&&n<15?.65:1)
  })
 }
 const ink='#241a21',shade='#b65837',skin='#f1a169'
 const shirts=[
  {edge:'#171726',dark:'#242538',base:'#36374c',light:'#44455a',rim:'#65637a'},
  {edge:'#211c15',dark:'#282d20',base:'#414623',light:'#555930',rim:'#77743f'}
 ]
 const skins=[]
 // Bare toes keep the wardrobe-specific standing artwork.
 function toes(coat,cel,view){
  const index=!view.y?0:view.y<0?8:4
  const key=index+Number(coat)
  if(skins[key])return skins[key]
  const c=document.createElement('canvas')
  c.width=144;c.height=200
  const g=c.getContext('2d')
  g.translate(72,180);g.scale(unit,unit);g.imageSmoothingEnabled=false
  cel(g,index)
  return skins[key]=c
 }
 // Lanes are the lateral separation of the two feet, in scene pixels.
 // Keep a support in its original lane through a turn. The swing then
 // crosses into the new stance, including when left and right exchange.
 function lane(view,i,f){
  const {x,y}=view,reach=f.reach??1
  const sign=i?1:-1
  let u,v
  if(!y){u=-3*x;v=i?-2:-2*(1-reach)}
  else if(!x){u=sign*y*9;v=-3*reach}
  else{
   // Narrow running lanes leave the trailing boot visible at contact.
   // Come to rest with the feet a little farther apart.
   const stance=reach*(1-(f.first||0))
   u=(sign*y*(8-5*stance)-3)*x
   v=i?-1:2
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
 // Project the eight side keys into the front and back
 // drawings. Shoulders roll over the supporting leg, forearms swing
 // across the chest and the two hips lead in opposition to the sleeves.
 function project(p,view,stride,weight,calm){
  const z=view.y
  const transfer=calm?0:-z*weight*Math.sin(2*PI*(stride+.015))
  const neck=transfer*1.8
  const roll=transfer*1.6
  p[0]=neck;p[2]=roll
  for(let i=0;i<2;i++){
   const j=i?9:3,h=i?19:15
   const sign=i?1:-1,edge=sign*z
   const reach=p[j+4],forward=reach*z/32
   const arm=calm?0:Math.min(1,Math.max(0,forward))
   p[j]=transfer*2+18*edge
   p[j+1]+=z*(p[j+1]-p[1]-12)*.35
   p[j+2]=transfer*2+edge*(21-1.8*arm)
   p[j+3]+=z*reach*.075
   p[j+4]=transfer*2+edge*(21-8*arm)
   p[j+5]+=z*reach*.18
   p[h]=transfer*2.5+edge*8
   p[h+2]=transfer*1.7+edge*9
  }
 }
 const standingFeet=[0,1].map(()=>({x:0,y:0,pitch:0,lift:0,flex:0,reach:0}))
 function draw(g,o,cel,view){
  const {boots,calm}=o,coat=!!o.jacket
  const feet=o.feet||standingFeet,stride=o.stride??0
  const face=view.x||1,profile=!view.y,angled=!!(view.x&&view.y),back=view.y<0
  const weight=o.settle??feet[0].flex??1
  const p=pose(stride,weight,calm,angled?view.y:0)
  if(!view.x)project(p,view,stride,weight,calm)
  const shirt=shirts[+coat],source=!boots&&toes(coat,cel,view)
  const [neck,collar,nod]=p
  const belt=(p[16]+p[20])/2,tail=p[23],hood=p[24]
  const side=p[15],turn=p[3]
  function path(ps){
   g.beginPath()
   for(let i=0;i<ps.length;i+=2)g.lineTo(ps[i],ps[i+1])
  }
  function fill(ps,color,outline,width=1.7){
   path(ps);g.closePath();g.fillStyle=color;g.fill()
   if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke()}
  }
  function line(ps,color,width=1.35){
   path(ps);g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  function bone(x,y,u,v,paint){
   g.save();g.translate(x,y);g.rotate(atan2(x-u,v-y))
   paint(hypot(u-x,v-y));g.restore()
  }
  function leg(i){
   const f=feet[i],j=15+4*i
   const far=view.x!==0&&i===1
   const hx=p[j],hy=p[j+1],k=f.flex??1
   const at=lane(view,i,f)
   const depth=round(f.y*grid)
   const base=profile?-3:hx
   let kx=angled?p[j+2]:base+(p[j+2]-base)*(o.settle==null?1:k)+.3*(1-k)*f.x*grid*face
   let ky=angled?p[j+3]:-37+(p[j+3]+37)*(o.settle==null?1:k)+depth*.45
   // A depth stride shows the underside of the sole. On oblique views
   // the three-quarter toe and heel have their own contact corners.
   const angle=profile?f.pitch:angled?f.pitch*(back?.65:.43):0
   const facing=back?f.pitch:-f.pitch
   const contact=angled&&boots?Boots.obliqueRock(angle,back):
    profile?Boots.rocker(angle,!!boots,coat):{x:0,y:boots?-12*(1+min(0,facing)*.18):-9}
   const ax=(round(f.x*grid)+at.x)*face+contact.x
   const floor=depth+at.y+contact.y
   const lift=round((profile?9:angled?4:7)*f.lift)
   const ay=floor-(f.plant?.y?min(lift,Math.max(2,floor-hy-16)):lift)
   // At toe-off a receding calf is almost hidden by the thigh.
   // Keep the projected knee between the cuff and the pocket so the
   // sock cannot turn upside down. A turn can leave one planted foot
   // well outside its new lane, so share that extra reach at the knee.
   if(!profile||f.plant?.y){
    // A bend in the route can put the trailing boot almost directly
    // behind the hip. Fold forward instead of collapsing the knee.
    if(angled&&ay-hy<22)kx=Math.max(kx,ax+min(11,.8*(22-ay+hy)))
    const distance=hypot(ax-kx,ay-ky)
    if(distance>32){
     const share=.65*(1-32/distance)
     kx+=(ax-kx)*share;ky+=(ay-ky)*share
    }
    const clearance=Math.max(3,11-.42*Math.abs(ax-kx))
    ky=min(ky,ay-min(clearance,(ay-hy)*.54))
   }
   const mid=far?'#c8784b':skin,dark=far?'#9a4932':shade
   line([hx,hy,kx,ky,ax,ay],ink,15.5)
   line([hx,hy,kx,ky,ax,ay],mid,12.5)
   bone(kx,ky,ax,ay,h=>{
    const l=min(11,h*.4)
    fill([-6,-2,-8,l-5,-8,l,-5,h-3,5,h,6,3,4,-3],mid)
    fill([-6,-2,-8,l-5,-8,l,-5,h-3,-2,h-1,-5,l,-1,1],dark)
    line([-6,-2,-8,l-5,-8,l,-5,h-2],ink,1.5)
    line([4,3,3,l+2,2,h-4],far?'#dd8c55':'#ffbf81',2)
    line([0,4,3,5,5,4],far?'#b56442':'#cf7447',1)
   })
   const shin=atan2(kx-ax,ay-ky)
   g.save();g.translate(ax,ay)
   if(profile){
    g.rotate(angle)
    if(boots)Boots.step(g,true,false,far,shin-angle,angle)
    else g.drawImage(source,52,167,48,18,-19,-3,48,18)
   }else if(angled&&boots)Boots.oblique(g,back,far,shin,angle,hypot(ax-kx,ay-ky))
   else{
    const flip=angled?1:(i?1:-1)*view.y
    g.scale(flip,1)
    if(boots)Boots.step(g,false,back,far,shin*flip,f.pitch)
    else{
     if(angled){g.rotate(angle*.65);g.transform(1,0,.36,1,0,0)}
     g.drawImage(source,72,166,25,15,-9,-3,25,15)
    }
   }
   g.restore()
   // The pocket turns forward with the near thigh. A high fold on
   // the free knee shortens the front edge of the shorts.
   bone(hx,hy,kx,ky,h=>{
    const e=angled?min(20,h*.70):min(23,h*.78),crease=min(4,f.lift*4)
    const shadow=far?'#3c291e':'#513722',gold=far?'#62442d':'#805a38'
    fill([-10,-7,8,-7,10,-3,10,5,11,e-2-crease,8,e-crease,1,e+1,-10,e,-11,e-5,-10,7],gold,'#251914')
    fill([-9,-5,-3,-1,-6,e-7,-1,e-4,-8,e-3,-10,e-5],shadow)
    fill([4,2,8,0,8,e-7,5,e-9,4,8],far?'#704d30':'#946941')
    line([-8,e-2,1,e-1,9,e-3-crease],shadow)
    if(view.x?!far:back){
     line([-5,1,3,0,3,6,0,8,-5,6,-5,2],shadow,1.3)
     line([-4,2,2,1],'#a87c4f',1)
     line([4,e-5-crease,9,e-8-crease],'#624326',1.5)
    }
   })
  }
  function arm(i){
   const j=i?9:3,far=!!(view.x&&i)
   const [x,y,u,v,h,k]=p.slice(j,j+6)
   const mid=far?'#cd7546':skin,low=far?'#92412c':'#bb623c'
   const edge=[x,y,u,v,h,k]
   line(edge,ink,14);line(edge,mid,11)
   bone(u,v,h,k,l=>{
    fill([-6,-1,-6,4,-4,l-3,4,l-3,6,3,4,-3],mid)
    fill([-5,-1,-5,6,-3,l-4,1,l-4,-2,5,1,2],low)
    line([3,3,3,l-6],far?'#dc9253':'#ffbf80',1.8)
    fill([-5,l-4,3,l-5,6,l-2,7,l+2,5,l+6,2,l+7,-3,l+6,-6,l+3],mid,ink,1.55)
    line([-4,l-4,2,l-5],mid,3)
    line([-4,l-1,-4,l+3,0,l+5],low,2)
    line([3,l+3,2,l+5],low,1)
    line([0,l+2,-1,l+5],low,1)
    line([4,l-2,5,l+1],far?'#eb9f62':'#ffca8b',1.4)
   })
   bone(x,y,u,v,l=>{
    const e=l*(coat?1:.74+.08*weight)
    fill([-8,-3,-4,-8,3,-9,8,-5,9,1,9,e-6,10,e,4,e-1,-2,e,-9,e+1,-10,e-3],far?shirt.dark:shirt.base,shirt.edge)
    fill([-8,-2,-4,-6,-5,3,-3,e-4,0,e-1,-8,e,-9,e-3],far?shirt.edge:shirt.dark)
    fill([-1,0,3,3,7,2,6,e-4,1,e-3],far?shirt.dark:shirt.light)
    line([-7,e-2,2,e-3,8,e-2],shirt.dark)
    if(!far){
     line([-3,-5,1,-6,5,-4],shirt.rim,1.1)
     line([6,0,7,5],shirt.rim,1)
     if(coat)line([-6,e-5,6,e-6],'#85834b',1.4)
    }
   })
  }
  function turnedShirt(){
   // Local coordinates run from the neck to the hip. A narrow panel
   // under the trailing arm describes the side of the ribs in both
   // views. The seam, zip and hem each wrap around the waist.
   const x=neck,y=collar,w=(p[15]+p[19])*.5
   const light=shirt.light,dark=shirt.dark,edge=shirt.edge
   const turn=back?-1:1,twist=(p[3]-(back?13:-12))*.42
   const l=w-16,r=w+15,h=belt-(coat?1:5)
   const a=h-2*turn+tail*.38,b=h+2*turn-tail*.38
   const seam=back?r-7+twist:l+7+twist
   const ridge=back?x+9+twist:x-10+twist
   const left=p[back?10:4],right=p[back?4:10]
   fill([x-7,y-3,x-15,left-5,x-18,left+1,x-16,left+17,l+2,h-17,l,a-3,
     l+2,a,w+3,h+2,r-2,b,r,b-3,r-1,h-13,x+15,right+14,x+14,right-3,x+7,y-2],shirt.base,edge,1.9)
   if(back){
    fill([x-15,left-2,x-9,left+4,x-11,y+22,l+7,h-16,l+10,h-6,l+3,a-3,l+1,a-5,l+4,h-19],dark)
    fill([ridge,right+7,r-1,h-11,r-1,b-1,seam,b-1,seam-3,h-14],dark)
    line([x-13,left+2,x-6,y+15,ridge-3,y+18,ridge,y+16],dark,1.4)
    line([ridge-2,y+21,seam-5,h-18,seam-1,h-5],light,1.65)
    line([l+6,h-12,w-1,h-7,w+5,h-9],dark,1.2)
   }else{
    fill([x-13,left-2,ridge,left+13,seam+2,a-10,seam+7,h-4,seam+1,a,l+2,a-1,l+3,h-17],dark)
    fill([x+11,y+8,x+14,right+13,r-3,h-12,r-6,h-10,r-5,h-21,x+8,y+17],light)
    line([ridge,y+22,seam-1,a-17,seam,a-2],edge,1.2)
    line([w-4,h-6,w+4,h-10,w+8,h-9],dark,1.6)
    line([x+13,right+8,x+13,right+15],shirt.rim,1.2)
   }
   line([l+2,a-3,w+1,h-1,r-2,b-3],edge,1.2)
   line([w-3,h-4,w+3,h-3,r-4,b-5],light,1.3)
   if(coat&&back){
    const u=x-5+twist*.5,v=y+hood*.65
    fill([x-14,y-5,x+5,y-5,x+11,y,x+9,v+8,u+2,v+15,u-4,v+15,u-12,v+9,x-18,y+2],'#bc7526',edge)
    fill([x-15,y+1,u-3,v+7,u+3,v+7,x+9,y+1,x+6,v+8,u+1,v+12,u-8,v+9],'#edaf42')
    line([u-10,v+4,u,v+8,u+6,v+7],'#ffcc61',1.7)
    line([u-10,v+9,u-2,v+13,u+5,v+11],'#834824',1.3)
   }else if(coat){
    const zip=w+9
    fill([x+2,y,x+10,y+2,zip+3,b-2,zip-4,b-1],'#333347',edge)
    line([x+2,y+7,zip-5,b-3],'#ae9d59',1.4)
    fill([w-9,h-19,w+2,h-17,w+2,h-8,w-4,h-6,w-9,h-9],shirt.base,edge,1.4)
    line([w-8,h-17,w+1,h-16],shirt.rim)
    line([w-4,h-15,w-4,h-14],'#e3b953',1.6)
    fill([x-12,y-5,x+5,y-6,x+12,y+1,x+9,y+7,x+6,y+3,x,y+3,x-2,y+9,x-8,y+7,x-15,y+1],'#cf882b',edge)
    line([x-12,y+1,x-5,y+5,x-3,y+6],'#f0ba50',2)
   }
   const u=x+(back?0:2)
   fill([u-7,y-12,u+5,y-11,u+6,y,u+4,y+3,u-2,y+3,u-7,y],shade,ink,1.65)
   line([u-6,y,u-2,y+2,u+3,y+2,u+5,y],back?'#a45435':skin,1.7)
   line([u-9,y,u-3,y+5,u+4,y+5,u+6,y+3],edge,2)
   line([u-6,y+5,u-2,y+7,u+3,y+7],light,1)
  }
  function depthShirt(){
   const x=neck,y=collar
   const seam=x,waist=(p[15]+p[19])/2,zip=waist
   const l=waist-17,r=waist+17
   const hem=belt-(coat?2:6),slope=tail*.38
   const light=shirt.light,dark=shirt.dark,edge=shirt.edge
   // Turn the front edge, hem and folds with the two shoulders.
   const a=p[view.y>0?4:10],b=p[view.y>0?10:4]
   fill([x-7,y-3,x-18,a-5,x-18,a+12,l+2,hem-17,l,hem+slope-1,waist-7,hem+slope+1,
    waist+6,hem-slope+1,r,hem-slope-1,r-2,hem-18,x+18,b+13,x+18,b-5,x+7,y-3],shirt.base,edge,1.9)
   fill([x-17,a-3,x-10,a+3,l+9,hem-24,l+8,hem-10,l+14,hem-4,l+1,hem+slope-3,l+3,hem-19],dark)
   fill([x+14,b-3,x+17,b+9,r-3,hem-21,r-2,hem-9,r-6,hem-7,r-5,hem-22,x+6,b+5],light)
   line([l+1,hem+slope-3,waist-5,hem-2,waist+9,hem-slope-3,r-1,hem-slope-4],dark)
   line([l+6,hem-10,waist-5,hem-7,waist+3,hem-9],dark,1.2)
   line([r-9,hem-9,r-4,hem-14],shirt.rim,1)
   if(back){
    line([x-15,a,waist-8,y+17,seam,y+19,x+15,b],dark,1.6)
    line([x-10,a+8,waist-5,y+28,waist-6,hem-12],light,1.25)
    if(coat){
     const h=seam+hood*.6
     fill([seam-12,y-5,seam+9,y-5,seam+15,y+3,h+9,y+12+hood,h,y+16+hood,h-10,y+12+hood,seam-16,y+2],'#c7882d',edge)
     fill([seam-14,y+1,h-6,y+5,h+1,y+6,h+13,y+1,h+8,y+8,h,y+11,h-9,y+8],'#efb84d')
     line([seam-13,y+5,h-3,y+12+hood,h+1,y+12+hood,h+9,y+9+hood],'#92501e')
    }
   }else if(coat){
    fill([seam-7,y,seam+8,y+1,zip+4,hem-1,zip-4,hem-1],'#303044',edge)
    for(const sign of [-1,1]){
     const u=zip+sign*10
     fill([u-4,hem-18,u+4,hem-18,u+4,hem-8,u,hem-6,u-4,hem-8],shirt.base,edge,1.3)
     line([u-3,hem-16,u+3,hem-16],shirt.rim,1.3)
     line([u,hem-15,u,hem-14],'#dfa94d',1.7)
    }
    line([seam-4,y+9,zip-4,hem-2],'#a19758',1.4)
    fill([seam-9,y-6,seam+7,y-5,seam+12,y+1,seam+5,y+9,seam+3,y+4,seam-5,y+4,seam-6,y+9,seam-16,y+2],'#d08c32',edge)
    line([seam-13,y+1,seam-8,y+4],'#f9c761',2)
   }else{
    line([x-12,a-3,seam-7,y+6,seam+5,y+5,x+13,b-3],dark,1.6)
    line([x-9,a+1,seam-5,y+13,seam+3,y+12],light,1.3)
   }
   // Neck continues behind the chin or the nape.
   const u=x
   fill([u-6,y-12,u+6,y-12,u+6,y+1,u+3,y+(back?2:5),u-3,y+(back?2:5),u-7,y+1],shade,ink,1.6)
   if(!back)line([u-5,y+1,u,y+3,u+4,y+2],skin,2.2)
  }
  function torso(){
   const x=neck,y=collar
   const back=x-17,front=x+13,w=side*.5
   const l=belt-(coat?1:5)+tail,r=belt-(coat?0:5)-tail*.38
   fill([x-7,y-2,x+5,y,x+11,y+6,front,y+18,14,belt-16,15,r-2,10,r,-6,l,-16,l-2,-17,l-7,-15,belt-17,back,y+19,back,y+9],shirt.base,shirt.edge,1.95)
   fill([back+1,y+12,turn,y+12,w-4,l-10,w+2,l-3,-14,l-3,-14,l-9,-12,belt-18],shirt.dark)
   fill([front-5,y+10,front-1,y+19,12,r-10,7,r-6,10,r-17],shirt.light)
   line([front-2,y+16,front-2,y+23],shirt.rim)
   line([-13,l-4,w,l-3,11,r-3],shirt.edge,1.2)
   line([w+1,l-6,7,r-9,10,r-8],shirt.dark,1.5)
   line([turn,y+24,w-3,belt-17,w-1,l-5],shirt.dark,1.1)
   if(coat){
    line([x+7,y+5,front-4,y+16,11,r-3],shirt.edge,1.8)
    line([x+8,y+7,front-3,y+16,12,r-5],'#a89a55',1)
    fill([-9+w,l-17,3+w,l-16,w+2,l-8,-8+w,l-9],shirt.base,shirt.edge,1.2)
    line([w-8,l-15,w+2,l-14],shirt.rim)
    fill([x-6,y-7,x-18,y-8+hood,x-22,y-4+hood,x-19,y+3+hood,x-11,y+8,x+4,y+5,x+7,y-1],'#c7882d',shirt.edge)
    fill([x-19,y-5+hood,x-14,y-3,x-7,y+1,x-15,y+1+hood],'#f7c055')
    line([x-19,y+hood,x-9,y+5,x+2,y+4],'#815124',2)
   }
   fill([x-7,y-10,x+4,y-9,x+5,y+2,x+2,y+3,x-5,y,x-8,y-2],shade,ink)
   line([x-7,y-2,x+1,y+2,x+5,y+2],shirt.edge,2)
   line([x-5,y+1,x+2,y+4,x+5,y+3],shirt.light,1)
  }
  g.save();g.scale(1/unit,1/unit)
  g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=false
  // Both shoulders are visible in depth. Keep their seams attached
  // when the wrists pass one another, with no mid-stride layer swap.
  const first=(view.x||feet[0].y>feet[1].y)?1:0
  if(view.x)arm(1)
  leg(first)
  fill([-13,belt-8,10,belt-8,12,belt+6,2,belt+9,-11,belt+7],'#543721')
  leg(1-first)
  if(profile)torso()
  else if(angled)turnedShirt()
  else depthShirt()
  if(!view.x)arm(1)
  arm(0)
  g.save()
  g.translate(round(neck),round(collar))
  g.rotate(nod*PI/180)
  WalkHead.person(g,view,!calm&&!o.feet&&o.t%4.32>4.18)
  g.restore();g.restore()
 }
 return {draw,pose,lane}
})()
