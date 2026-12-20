/* Cedar FM · Side walk on the sand.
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
 // One phase for every landmark. Interpolate through the actual keys,
 // including the last-to-first seam. No knee solver or separate arm clock.
 function pose(stride,weight=1,calm=false){
  const time=(stride-Math.floor(stride))*8,i=Math.floor(time),t=time-i,q=t*(1-t)
  const a=keys[(i+7)%8],b=keys[i],c=keys[(i+1)%8],d=keys[(i+2)%8]
  return b.map((v,n)=>{
   const curve=v+(c[n]-v)*t+.5*q*((1-t)*(2*v-a[n]-c[n])+t*(2*c[n]-v-d[n]))
   // Less motion keeps the stride, with quiet cloth, a level head
   // and a shorter swing of the arms.
   if(calm&&(n<3||n>=23))return rest[n]
   return rest[n]+(curve-rest[n])*weight*(calm&&n<15?.65:1)
  })
 }
 const ink='#241a21',shade='#b65837',skin='#f1a169'
 const shirts=[
  {edge:'#171726',dark:'#242538',base:'#36374c',light:'#44455a',rim:'#65637a'},
  {edge:'#211c15',dark:'#282d20',base:'#414623',light:'#555930',rim:'#77743f'}
 ]
 const skins=[]
 // The face and toes are taken from the same source drawing as idle.
 // Leave out the shirt and collar so they can turn beneath the jaw.
 function parts(coat,cel){
  if(skins[+coat])return skins[+coat]
  const sheet=document.createElement('canvas')
  sheet.width=144;sheet.height=200
  const g=sheet.getContext('2d')
  g.translate(72,180);g.scale(unit,unit);g.imageSmoothingEnabled=false
  cel(g,0)
  const head=document.createElement('canvas')
  head.width=68;head.height=66
  const h=head.getContext('2d')
  h.translate(34,62)
  h.clip(new Path2D('M-34 -62H34V-2H6L5 1L-5 -1L-10 -7H-34Z'))
  h.drawImage(sheet,-72,-62)
  return skins[+coat]={head,sheet}
 }
 function draw(g,o,cel){
  const {feet,dir,boots,stride,calm}=o,coat=!!o.jacket
  const face=dir==='left'?-1:1
  const weight=o.settle??feet[0].flex??1
  const p=pose(stride,weight,calm)
  const shirt=shirts[+coat],source=parts(coat,cel)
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
   const far=i===1,f=feet[i],j=15+4*i
   const hx=p[j],hy=p[j+1],k=f.flex??1
   // A short first step and a final recovery pass through neutral.
   // On a diagonal the knee follows part of the depth of its own boot.
   const depth=round(f.y*grid)
   const kx=-3+(p[j+2]+3)*(o.settle==null?1:k)+.3*(1-k)*f.x*grid*face
   const ky=-37+(p[j+3]+37)*(o.settle==null?1:k)+depth*.45
   // Only the sole is constrained by the floor. Let the heel roll
   // through the toe, with clearance under the swinging boot.
   const angle=f.pitch,contact=Boots.rocker(angle,!!boots,coat)
   const ax=round(f.x*grid*face)-3+contact.x
   const ay=depth+contact.y-(far?2:round(2*(1-(f.reach??1))))-round(9*f.lift)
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
   g.save();g.translate(ax,ay);g.rotate(angle)
   if(boots)Boots.step(g,true,false,far,atan2(kx-ax,ay-ky)-angle,angle)
   else g.drawImage(source.sheet,52,167,48,18,-19,-3,48,18)
   g.restore()
   // The pocket turns forward with the near thigh. A high fold on
   // the free knee shortens the front edge of the shorts.
   bone(hx,hy,kx,ky,h=>{
    const e=min(23,h*.78),crease=min(4,f.lift*4)
    const shadow=far?'#3c291e':'#513722',gold=far?'#62442d':'#805a38'
    fill([-10,-7,8,-7,10,-3,10,5,11,e-2-crease,8,e-crease,1,e+1,-10,e,-11,e-5,-10,7],gold,'#251914')
    fill([-9,-5,-3,-1,-6,e-7,-1,e-4,-8,e-3,-10,e-5],shadow)
    fill([4,2,8,0,8,e-7,5,e-9,4,8],far?'#704d30':'#946941')
    line([-8,e-2,1,e-1,9,e-3-crease],shadow)
    if(!far){
     line([-5,1,3,0,3,6,0,8,-5,6,-5,2],shadow,1.3)
     line([-4,2,2,1],'#a87c4f',1)
     line([4,e-5-crease,9,e-8-crease],'#624326',1.5)
    }
   })
  }
  function arm(far){
   const j=far?9:3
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
  arm(true)
  leg(1)
  fill([-13,belt-8,10,belt-8,12,belt+6,2,belt+9,-11,belt+7],'#543721')
  leg(0)
  torso()
  arm(false)
  g.save()
  g.translate(round(neck),round(collar))
  g.rotate(nod*PI/180)
  g.drawImage(source.head,-34,-62)
  g.restore();g.restore()
 }
 return {draw,pose}
})()
