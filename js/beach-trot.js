/* The poodle on the sand. A diagonal pair supports the body, with
   the free forepaw folding under the chest and the hind hock curling
   up behind the knee. Local coordinates are native scene pixels. */
window.BeachTrot=(()=>{
 'use strict'
 const {sin,cos,round,hypot,PI,max,min,atan2}=Math
 const grid=SceneRaster.scale
 const apricot={ink:'#441b16',deep:'#742715',low:'#a8411b',mid:'#db692b',light:'#fc9948',rim:'#ffc377'}
 const russet={ink:'#3b1817',deep:'#612018',low:'#842f19',mid:'#a64722',light:'#ce652b',rim:'#ef8e3f'}
 const honey={ink:'#431f1b',deep:'#772e1c',low:'#a44922',mid:'#cd642a',light:'#ed893d',rim:'#ffb066'}
 // Floor marks also drive the contact shadows. The width of the stance
 // changes on lift-off, so each planted pair holds through a turn.
 function lane(view,hind,far,foot){
  const reach=(foot.reach??1)*(1-(foot.first||0))
  function mark(v){
   const flip=(v.x<0)!==(view.x<0),other=flip?!far:far
   const edge=(other?1:-1)*v.y
   const distant=v.y<0?!hind:hind
   let x,y
   if(!v.y){
    const still=hind?(other?-10:-14):(other?14:10)
    x=still+((hind?-16:15)+(other?1:0)-still)*reach
    y=-(other?3:0)-(hind?1:0)
   }else if(v.x){
    x=(hind?-11:11)+edge*5
    y=(distant?-4:3)-(other?4:0)
   }else{
    x=edge*(distant?9:5.75)
    y=distant?-8:-reach
   }
   return {x:flip?-x:x,y}
  }
  const dest=mark(view)
  if(foot.plant&&foot.release<1&&foot.plant!==view){
   const from=mark(foot.plant)
   dest.x=from.x+(dest.x-from.x)*foot.release
   dest.y=from.y+(dest.y-from.y)*foot.release
  }
  return {x:(view.x<0?-1:1)*round(dest.x),y:round(dest.y)}
 }
 // Keep each coat outline with its joint offsets. The second bend
 // value adds the fold at peak lift. Hocks belong to the hind legs.
 const trotShape={
  hipX:-12,hipY:-24.5,shoulderX:10,shoulderY:-24,back:11,
  lift:1,tuck:1.6,ankleX:1.8,ankleY:4.75,toe:5.6,
  fore:{sweep:2.4,bend:-2.7,fold:-3.4,width:8.6,tuft:6.15},
  hind:{sweep:1.4,bend:3.6,fold:2.3,width:9,tuft:7.5,hock:4.1,curl:1.7}
 }
 const strollShape={
  hipX:-13,hipY:-26,shoulderX:11.5,shoulderY:-25.5,back:12,
  lift:.84,tuck:1,ankleX:2.3,ankleY:5.25,toe:5,
  fore:{sweep:3.5,bend:-2.5,fold:-4.1,width:9.4,tuft:7},
  hind:{sweep:2.7,bend:4.4,fold:2,width:10,tuft:8.3,hock:3.9,curl:1.6}
 }
 const lateral=v=>!v.x?0:v.y?.72:1
 function skeleton(view,stride,feet,calm,settle=feet[0].flex??1,turn,stroll=false){
  const build=stroll?strollShape:trotShape
  // Eight exposures per trot. The legs follow the ground between
  // exposures as the dog changes speed to catch up. Keep the eye
  // line level and let the last few curls on the ear follow the step.
  const t=2*PI*(stroll?(round(8*stride)%8)/8:stride)
  const z=view.y,side=!!view.x,diagonal=side&&!!z
  const motion=calm?0:settle
  const forward=lateral(view)
  const lag=turn?turn.remaining*(side?.74:.55):0
  const spine=forward+lag*(lateral(turn?.from||view)-forward)
  const slope=z+lag*((turn?.from.y??z)-z)
  const sway=sin(t-.38)*motion*(stroll?.58:1)
  const shift=-sway*z*(side?.77:1.35)
  // The withers sink into contact before the head, while the haunch
  // starts pushing up a little earlier on the return stroke.
  const bounce=stroll?.48*motion:motion
  const chest=bounce*1.57*sin(2*t-.33),rump=bounce*1.35*sin(2*t+.65)
  // Make room for the paw to swing underneath the ribcage. A longer
  // back lets the shoulder blade carry more of the reach at contact.
  const hip={x:build.hipX*spine-shift*.55,y:build.hipY+rump-slope*3}
  const shoulder={x:build.shoulderX*spine+shift,y:build.shoulderY+chest+slope*2.4}
  const head=stroll?{
   x:round((spine+forward)*.5*(z<0?21:18)+shift),
   y:round(-42+(z<0?-4:0)+motion*.83*sin(2*t-.92)),
   pitch:0,
   ear:motion*.082*sin(2*t-2.24),
   wag:motion*.43*sin(t-.82)
  }:{
   x:round((spine+forward)*.5*(z<0?21:18)+shift+motion*forward*cos(2*t+.25)),
   y:round(-41+(z<0?-4:0)+motion*1.54*sin(2*t-1)),
   pitch:motion*(forward*.057*sin(2*t-1.7)-z*.041*sin(t-.72)),
   ear:motion*(.125*sin(2*t-2.2)+.04),
   wag:motion*sin(t-.82)
  }
  function leg(hind,far){
   const foot=feet[Number(hind!==far)],q=foot.phase??.25
   const place=lane(view,hind,far,foot)
   const touchX=round(foot.x*grid+place.x)*(view.x<0?-1:1)
   const touchY=round(foot.y*grid+place.y)
   const root=hind?hip:shoulder
   const edge=(far?1:-1)*z
   const laneX=edge*(side?4.4:6.5)
   const drive=cos(PI*2*q)*settle
   const limb=hind?build.hind:build.fore
   const rx=root.x+laneX+forward*limb.sweep*drive
   const curl=foot.lift
   const joint=root.y+(side?far?-1.5:.8:0)+(hind?0:1)
   // A tight turn can take the chest past a paw planted in the old
   // lane. Tuck that leg behind the chest until it clears the body.
   // Preserve the mark on the ground and take up the bend at the root.
   const high=curl*build.lift*(hind?6.5:8)*(diagonal?.78:side?1:.65)
   const x=touchX,y=touchY-round(min(high,max(1,touchY-joint-3)))
   const ry=min(joint,y-3)
   // Viewed along the path, the wrist tucks in and the elbow opens
   // out. Preserve the order of the joints even in a very short view.
   const ankleX=x-forward*build.ankleX,ankleY=y-min(build.ankleY,(y-ry)*.46)
   const distance=ankleX-rx,drop=ankleY-ry
   const tuck=min(max(0,drop)*.19,build.tuck*curl)
   const bend=limb.bend+limb.fold*curl
   const kx=rx+distance*.36+forward*bend
    +edge*(side?.65:1.35+curl*1.85)
   const ky=ry+drop*(hind?.42:.49)-tuck
   const points=[rx,ry,kx,ky]
   if(hind){
    const hockX=rx+distance*.76-forward*(limb.hock+limb.curl*curl)-edge*curl
    points.push(hockX,ry+.74*drop-1.2*tuck)
   }
   points.push(ankleX,ankleY)
   const dark=(side?far:(z<0?!hind:hind))||y<joint
   const tilt=side?curl*forward*(.25-.5*sin(2*PI*q-4.25)):-edge*(.35*curl)
   return {hind,far,points,x,y,dark,tilt,touchX,touchY,curl}
  }
  return {build,hip,shoulder,head,sway,legs:[leg(false,false),leg(false,true),leg(true,false),leg(true,true)]}
 }
 function draw(g,view,stride,feet,calm,settle,turn,stroll=false){
  const {build,hip,shoulder,head,sway,legs}=skeleton(view,stride,feet,calm,settle,turn,stroll)
  const back=view.y<0,diagonal=!!(view.x&&view.y),side=!!view.x
  const {a,d,e,f}=g.getTransform()
  g.setTransform(a/grid,0,0,d/grid,round(e),round(f))
  g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=false
  const {shape,line,paint,along}=CelInk(g)
  const fur=stroll?honey:apricot
  const {ink,deep,low,mid,light,rim}=fur
  // Fur follows the bend of the leg. Leave a dark scalloped cut on
  // the inside of the hock and a lighter spray above the toes.
  function leg(q){
   const {hind,points,dark,tilt,x,y}=q
   const c=dark?russet:fur
   const [u,v,k,h]=points
   const limb=hind?build.hind:build.fore
   const w=limb.width-(side?0:1)
   line(c.ink,w+1.6,...points)
   line(c.low,w-1.2,...points)
   line(c.mid,w-3.3,...points)
   for(let i=points.length-4;i>=0;i-=2){
    const l=along(...points.slice(i,i+4))
    if(i>0&&l>2){
     paint(c.low,-3,-1,-4,l*.3,-3,l*.5,-4,l*.7,-2,l+1,1,l,-1,l-2,1,l-3,-1,0)
     paint(c.light,-1,-1,[3,0,2,l*.42],3,l*.64,1,l*.85,.5,l*.57,-1,l*.64,[1,2,-1,-1])
     line(c.deep,1,-3,1,-2,l*.44)
    }
    g.restore()
   }
   if(!side){
    const edge=(q.far?1:-1)*view.y
    g.save();g.translate(u,v);g.scale(edge,1)
    const delta=edge*(k-u),depth=max(2,h-v)
    const width=hind?6.85:5.75
    // Two separate shoulders frame the bib. A fuller haunch rolls
    // over the hock when viewed from behind.
    paint(c.mid,-5,-1,[-5,-4,4,-5,width,-1],
     [width+1,2,width+delta,depth-1,delta+3,depth+3],
     delta-.9,depth+4,delta-3,depth+2,[-6,depth-2,-5,-1])
    paint(c.low,-4.8,0,[-5,depth,delta-2,depth+2],delta+2,depth+3,
     delta,depth,delta+2,depth-1,delta-1,depth-2,0,depth*.45)
    paint(c.light,-2,-2,[2,-4,width-1,-.5,width-2,depth*.6],
     3,depth-1,3,depth-3,1,depth-2,[3,2,-2,-2])
    line(c.deep,1.35,width,-1,[width+1,2,width+delta,depth-1,delta+3.2,depth+3])
    line(c.deep,1.2,-5,1,[-5,depth,delta-3,depth+2])
    if(!dark){curlLock(1,-.5,.96);curlLock(3,3,.64)}
    g.restore()
   }
   g.save();g.translate(x,y);g.rotate(tilt)
   if(!side)g.scale(.88,.93-.14*q.curl)
   const toe=side?build.toe:4.8
   shape(c.mid,c.ink,1.35,-4.6,-6,[-4.4,-10,.8,-9,2.4,-7.5],2.7,-6.2,
    [toe,-6,toe,-3.5],[toe+.5,-1.2,toe-1.4,-1],[toe-2.6,-.3,.7,-.8],
    [-1,-.2,-2.6,-1],[-6,-1.1,-4.6,-6])
   paint(c.low,-4.4,-5,-2,-6,-1,-5,-2.4,-3,1,-4,-.6,-1,-3.7,-2)
   paint(c.light,-2,-5.8,[1,-9,3.3,-5.2],1.3,-5.8,.2,-4)
   if(!stroll)line(c.rim,1,1.7,-4.6,3.6,-4.5)
   line(c.deep,1,2,-1,2.2,-2.8)
   line(c.deep,1,-.9,-1.1,-.6,-3)
   if(back&&hind&&!dark&&q.curl>.24){
    // The pad presents to camera only on the return part of the step.
    g.save();g.translate(0,-3.1);g.scale(1,q.curl)
    paint(c.deep,-3.2,1,[-2.6,-2.8,2.1,-3,3,1],[2,2.5,-2,2.5,-3.2,1])
    line(c.ink,1.75,-2.6,-2.8,-2.6,-2.5)
    line(c.ink,1.85,.1,-3.5,.1,-3.1)
    line(c.ink,1.65,2.8,-3,2.8,-2.6)
    g.restore()
   }
   if(!dark)paint(c.mid,-3,-9,.4,-9,2,-8,0,-6,-1.5,-7,-3,-5.4)
   g.restore()
   if(!side)return
   const l=max(4,along(u,v,k,h))
   const curl=limb.tuft
   // A curved thigh overlaps the lower leg. The root blends into the
   // rib cage without an outline across the top of the shoulder.
   paint(c.mid,-curl+1,-2,[ -curl-2,3,-curl+1,l-1],-curl+1,l+1,
    [-2,l+4,3,l+4],5,l+1,[curl,l-2,curl,3,curl-1,-2],[0,-5,-curl+1,-2])
   line(c.deep,1.12,-curl+1,2,[-curl-1,3,-curl+1,l-1],-curl+1,l+1,-4,l+2)
   line(c.deep,1.15,curl-1,1,[curl,l-2,4,l+2])
   paint(c.low,-curl+1,2,[-curl+1,l-2,-curl+2,l-1],-3,l+2,.5,l+2,
    -2,l-1,1,l-2,-3,l-3,-2,l-5)
   paint(c.light,-curl+2,-1,[0,-5,curl-2,0],[curl,3,curl-2,l*.66],
    3,l-2,2,l-4,0,l-2,1,l-5,-2,l-4,[-1,2,-5,4])
   if(!dark){
    paint(c.mid,-6,3,-5,-2,1,-3,4,0,3,1,-1,0,-3,3)
    if(!stroll){
     curlLock(-2,-1,.8)
     curlLock(2.6,2,.64)
     curlLock(-2.7,l*.64,.56)
     line(c.rim,1.1,-1,l-3,[0,l-5,1,l-4])
    }
    line(c.mid,1.2,2,l-.3,3,l-2)
   }
   g.restore()
  }
  // Draw the wool in small fans. Each group is attached to a named
  // landmark so the highlights travel with it from one stride to the next.
  function curlLock(x,y,size,shadow=false){
   g.save();g.translate(x,y);g.scale(size,size)
   paint(shadow?deep:low,-3,1,[-2,-2,2,-3,3,0],1,0,[2,1,0,3],[0,1,-3,1])
   paint(shadow?mid:light,-3,0,[-2,-4,2,-4,3,0],[1,-1,-.5,1],-.8,-.5,-2,1)
   line(shadow?light:rim,1.4,-2,-1,[-1,-3,.7,-2])
   g.restore()
  }
  function body(){
   const axis=atan2(shoulder.y-hip.y,shoulder.x-hip.x)
   const length=side?hypot(hip.x-shoulder.x,hip.y-shoulder.y):0
   g.save()
   g.translate((hip.x+shoulder.x)/2,(hip.y+shoulder.y)/2)
   if(side)g.rotate(axis)
   const l=-length/2-1,r=length/2
   const w=side?build.back:13
   shape(mid,ink,1.6,l-w,0,[l-w,-8,l-6,-11,l,-11],l+2,-12,
    [l+6,-11,1,-10,r,-12],[r+w,-11,r+w+1,-4,r+w,1],r+w-1,2,
    [r+w,6,r+7,11,r+2,11],r,12,[r-4,12,-3,9,l+2,10],
    [l-6,11,l-w,6,l-w,0])
   paint(low,l-w+1,-1,[l-6,4,l+2,4],-2,2,0,4,r-1,2,r,4,[r+5,4,r+w-1,-1],
    [r+w-2,8,r,11],[r-5,11,-2,8,l,9],[l-7,9,l-w+1,3,l-w+1,-1])
   paint(deep,l-6,5,[l,7,0,4],-1,7,r+6,5,[r+5,10,r,11],[-1,8,l,9,l-6,5])
   paint(light,l-w+2,-3,[l-6,-11,l,-10],l+2,-11,[-2,-8,r-4,-10,r,-11],
    [r+6,-11,r+9,-4],r+3,-5,r+4,-2,r,-4,r-3,-2,r-3,-4,
    [1,-2,-1,-2],-3,1,-4,-1,l+1,-2,l,-1,l-2,-3,l-6,0,l-6,-3)
   paint(rim,l-6,-7,[l,-12,l+5,-8],l+3,-8,l+2,-6,l,-7,l-2,-5,l-2,-7)
   line(rim,1.45,0,-8,[3,-10,r-2,-9])
   if(!stroll)curlLock(l-5,-6,.78)
   curlLock(l,-8,1)
   curlLock(l+6,-6,.83)
   if(!stroll)curlLock(l+10,-8,.7)
   curlLock(r-3,-6,.79)
   if(!stroll){
    curlLock(r+2,-8,.76)
    curlLock(-4,-2,.69,true)
   }
   curlLock(1,-3,.81)
   if(!stroll)curlLock(4,2,.68,true)
   line(low,1.2,-2,1,1,3,3,1)
   g.restore()
  }
  function tail(){
   // The plume bends back towards the spine. Its base remains buried
   // in the coat while the tip lags behind the push from the hock.
   g.save()
   g.translate(hip.x-(side?5:0),hip.y-(back?1:5))
   if(!side){
    // Looking up the path, the curl is foreshortened. Its fan sweeps
    // across the rump rather than sitting against the back of the head.
    const x=head.wag*11-1,y=-5+head.wag*head.wag*1.4
    line(ink,8,0,1,[x*.5,1,x,y])
    line(low,5,0,1,[x*.5,1,x,y])
    g.translate(x,y);g.rotate(.44*head.wag)
    shape(mid,ink,1.5,-7,1,[-9,-2,-6,-5],[-5,-8,0,-7,1,-6],
     [5,-7,6,-4],[10,-2,7,2],7,3,[4,6,0,4],[-5,6,-7,1])
    paint(low,-7,0,[-4,2,-1,0],2,2,5,-1,7,0,[5,5,0,3],[-4,5,-7,0])
    curlLock(-3,-2,1);curlLock(2,-3,.84);curlLock(1,1,.7)
    line(rim,1.35,-3,-5,[-1,-6,1,-5])
    g.restore()
    return
   }
   if(stroll){
    // A shorter curl like the waiting pose. The root grows out of
    // the haunch, with most of the side-to-side motion at the tip.
    g.rotate(-.13+.24*head.wag)
    shape(mid,ink,1.55,2,2,[-8,1,-11,-4,-11,-8],[-14,-12,-11,-16],
     [-10,-20,-5,-19],[-2,-22,3,-18],[8,-16,5,-12],[5,-9,1,-9],
     [-2,-7,-5,-9],[-6,-5,-2,-4,2,-3])
    paint(low,1,1,[-8,-1,-10,-6,-10,-11],-7,-9,-8,-12,2,-10,
     [-5,-11,-5,-6,-2,-4])
    paint(light,-11,-13,[-9,-21,-5,-18],[-2,-21,4,-16,4,-13],1,-14,
     [2,-12,-2,-11],-2,-13,[-6,-15,-8,-11],-8,-14)
    curlLock(-6,-15,.9);curlLock(0,-16,.85)
    line(rim,1.4,-10,-15,-8,-17)
    line(deep,1.2,-6,-6,[-8,-10,-5,-11])
    g.restore()
    return
   }
   g.rotate((back?.05:-.075)+.24*head.wag)
   shape(mid,ink,1.6,2,0,[-7,.6,-11,-4,-11,-8],[-15,-11,-12,-16],
    -13,-17,[-11,-21,-8,-21],[-6,-24,-1,-23,0,-21],
    [6,-22,6,-18], [9,-16,6,-13],5,-11,3,-12,[1,-8,-3,-11],
    [-5,-8,-3,-4,2,-3])
   paint(low,.5,-1,[-8,-1,-11,-6,-10,-12],-8,-10,-9,-14,
    [-6,-11,-5,-14],2,-12,[-7,-14,-7,-5,.5,-1])
   paint(light,-11,-15,[-10,-20,-7,-20],-4,-22,[-1,-20,3,-21,5,-18],
    [7,-15,4,-13],4,-15,0,-12,-.5,-14,[-5,-15,-8,-11],-8,-14,-10,-11)
   curlLock(-6,-17,1.1);curlLock(.5,-18,.95);curlLock(-3,-14,.8)
   curlLock(-9,-13,.8,true)
   line(deep,1.3,-6,-5,[-8,-10,-5,-11])
   line(light,1.45,-9,-6,-7,-4)
   g.restore()
  }
  function scarf(){
   const pine='#214037',leaf='#437157',shine='#80a872',gold='#ffb540'
   g.save()
   g.translate(shoulder.x+(side?4:0),shoulder.y-(back?2:4))
   g.scale(.96,.935)
   const tip=side?diagonal?4:7:-sway*.9
   if(back){
    g.rotate(diagonal?.29:0)
    shape(leaf,'#322120',1.5,-12,0,[-6,-5,7,-6,13,0],11,5,[4,1,-4,2,-11,5])
    line(shine,1.3,-10,3,[-1,-2,10,2])
    shape(pine,'#38201b',1.25,-3,2,-7-sway,5,-8-sway,9,-1,6,5+sway,8,4,3)
    shape(leaf,'#38201b',1.2,-4,1,-1,-1,3,2,1,5,-3,5)
    line(gold,1.4,-2,2,0,2.7)
   }else{
    const l=side?-8:-13,r=side?12:13
    const h=10.65+head.ear*6
    shape(leaf,'#37201c',1.65,l,-4,[4,2,r,-5],r,1,[r-1,6,tip+1,h],
     [tip,h+1,tip-1,h],[l+2,7,l,0])
    paint(pine,l+1,-1,[4,4,r-1,-1],tip+2,6,tip-4,5,tip-1,h-1,l+3,4)
    line(shine,1.25,l+2,1,[tip-1,4,r-1,.5])
    line('#e19b3e',1,tip-4,h-5,tip,h-1,tip+3,h-4)
    shape(gold,'#752c1c',1.15,tip,1.8,tip+3,5,tip,8.8,tip-3,5)
    line('#fff7b7',1.45,tip-1,5,tip,4)
   }
   g.restore()
  }
  // Depth order follows the spine. On the return diagonal both front
  // paws turn away behind the near hip, and the plume comes in front.
  if(!back&&side)tail()
  const order=side?(back?[1,3,0,2]:[1,3,2,0]):back?[0,1,3,2]:[2,3,1,0]
  for(const j of order)if(legs[j].dark)leg(legs[j])
  body()
  for(const j of order)if(!legs[j].dark)leg(legs[j])
  // Blend the haunch into the back above the moving knee.
  if(side){
   g.save();g.translate(hip.x,hip.y)
   const k=diagonal?(back?2:-3):0
   paint(mid,-7+k,-5,[k,-9,5+k,-4],3+k,2,1+k,0,k-5,2,k-4,-1,-7+k,0)
   curlLock(k-3,-3,.97)
   curlLock(k+1.7,-4,.84)
   if(!stroll){curlLock(k+3,0,.61,true);curlLock(k-3.5,1,.71,true)}
   g.restore()
  }
  scarf()
  g.save();g.translate(head.x,head.y);g.rotate(head.pitch)
  WalkHead.dog(g,view,head.ear)
  g.restore()
  if(back)tail()
 }
 return {draw,lane,skeleton}
})()
