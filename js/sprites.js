/* Cedar FM • cel animation. The two outfits share foot and hip registration.
   Each row holds four original poses, laid out in the same order in both sets. */
(() => {
 'use strict'
 // The original drawings and their grip coordinates are authored for a
 // 100-unit figure. Scale about the ground anchor before rasterizing a cel.
 const scale=1.30
 const sheets=['cedar','jacket','actions','actions-coat','walk-steps']
 const atlases=sheets.map(()=>new Image())
 const ready=Promise.all(atlases.map((img,i)=>SceneRaster.loadImage(img,sheets[i]+'.png')))
 // The game attaches its own handler after the remaining scripts load.
 ready.catch(()=>{})
 // Points under the pelvis, in source pixels. A cell with a bent knee still
 // registers to the ground. The seated cels are registered to the cushion.
 const anchors=[
  [145,338],[404,337],[682,337],[925,339],
  [144,695],[408,695],[677,695],[945,695],
  [144,1053],[407,1053],[677,1053],[945,1053],
  [124,1409],[403,1409],[665,1409],[933,1409],
  [136,341],[401,340],[681,340],[939,340],
  [139,698],[399,698],[674,698],[940,698],
  [137,1059],[405,1059],[674,1059],[924,1059],
  [125,1419],[374,1410],[664,1410],[936,1410]
 ]
 const toys=[]
 const frames=atlases.slice(0,4).map((img,sheet)=>anchors.map(([ax,ay],index)=>{
  const row=Math.floor((index%16)/4)
  const crop=[(index%4)*271,[6,368,725,1081][row],270,[345,342,340,356][row]]
  const k=.335*(sheet===3?.985:1)
  if(sheet>=2&&index>=24&&index<=26){
   const row=toys[sheet]??=[]
   row[index]=()=>Mementos.duckCel(img,crop,ax,ay,k,index===26?1:0)
  }
  return SceneRaster.cel(img,crop,ax,ay,k)
 }))
 const hems={
  1:new Path2D('M-8 -40H11L14 -31H76V9H-76V-31H-10Z'),
  2:new Path2D('M-9 -38H6.8L11 -27L76 -24V9H-76V-31H-9Z'),
  16:new Path2D('M-7.6 -40.2L6 -42.6H14L36 -38V-31H76V9H-76V-31H-9V-38.4H-7.6Z'),
  17:new Path2D('M-9 -40H36V-31H76V9H-76V-31H-15Z'),
  18:new Path2D('M-9 -40H2V-32H9L11 -26L76 -24V9H-76V-31H-9Z'),
  19:new Path2D('M-9 -40H12V-31H76V9H-76V-31H-13Z')
 }
 // The lower edge of the open coat, a little longer over the pocket.
 const coatHem='M-76 -140H76V-38.6H9L3 -36.6H-3L-10 -38.4H-76Z'
 const shirtHem='M-76 -140H76V-39H-76Z'
 const freeHand='M-3.6 -40H5.4V-35.4L3.6 -33H-1.6L-3.6 -34.8Z'
 const longShirt='M-76 -140H76V-36H-76Z'
 // Contact, settling and passing cels have different planted-foot
 // offsets. Let the passing leg travel before the next heel lands.
 const gait=[19,1,18,17,2,16]
 // One pixel of the shared stage grid in the figure's local coordinates.
 const px=1/(scale*SceneRaster.scale)
 // One extra drawing halfway through each original hold. Even frames
 // always come from the existing sheets, including in the 2× cycle.
 const profileMid=[.0525,.18,.3775,.575,.735,.91]
 const depthMid=[.1225,.3725,.6225,.8725]
 function walkFrame(side,phase,gait){
  const t=phase%.5,half=phase<.5
  const step=side?(half?(t<.105?0:t<.255?1:2):(t<.15?3:t<.32?4:5)):
   (half?0:2)+Number(t>.245)
  return 2*step+Number(gait===2&&phase>=(side?profileMid:depthMid)[step])
 }
 // The lower rows omit the swinging arms for carrying a record, mug or duck.
 const between=Array.from({length:28},(_,i)=>{
  const x=i%7*128,row=Math.floor(i/7)
  return [136,80].map((h,k)=>{
   const y=(k?544:0)+row*h
   return SceneRaster.nativeCel(atlases[4],x,y,128,h,64,h-8)
  })
 })
 // Drawings on the second sheet have slightly different head proportions
 // and a higher hairline. Keep the original face and silhouette registered
 // to one collar. Only the moving limbs and torso come from the other cel.
 function shoulders(ctx,side,jacket,legs){
  ctx.beginPath()
  if(side){
   // Heights measured up from the planted sole.
   const chin=jacket&&legs===19?115:legs===16?121:118
   const hood=jacket?(legs===19?118:legs===16?123:122):120
   ctx.moveTo(-80,9)
   ctx.lineTo(-80,-hood*px)
   ctx.lineTo(-7*px,-hood*px)
   ctx.lineTo(-5*px,-122*px)
   ctx.lineTo(8*px,-122*px)
   ctx.lineTo(12*px,-chin*px)
   ctx.lineTo(80,-chin*px)
   ctx.lineTo(80,9)
   ctx.closePath()
  }else ctx.rect(-80,-121*px,160,90)
  ctx.clip()
 }
 function person(ctx,x,y,opt={}){
  const {pose,dir,t=0,duck,mug,jacket,bed,calm,listening,record}=opt
  const side=dir==='left'||dir==='right',back=dir==='up'
  const walk=pose==='walk',sit=pose==='sit'
  const phase=opt.stride??0,half=phase<.5
  const stride=phase%0.5
  const passing=stride>.245
  const frame=walkFrame(side,phase,opt.gait),step=frame>>1
  // A walk cycle is a sequence of distinct contact and passing poses.
  const base=side?0:back?8:4
  const legs=frame%2?32+(side?0:back?10:6)+step:side?gait[step]:base+(passing?0:back?1:half?1:2)
  const shift=walk&&!side&&!calm?Math.round(Math.sin(phase*Math.PI*2))/SceneRaster.scale:0
  const bob=walk&&!calm?Math.round(Math.cos(stride*Math.PI*4))*px:0
  const sleeve=!opt.plate&&record&&window.Records?.cover(record)
  const plate=side&&!sit&&opt.plate
  const held=!opt.grip&&!opt.snack&&!opt.pouring&&(plate||duck||mug||sleeve)&&['stand','walk','reach'].includes(pose)
  let n=walk?legs:base
  if(pose==='pet')n=!calm&&(opt.patTime==null?t%1>.4:opt.patTime%.74<.35)?29:12
  else if(pose==='kneel')n=29
  else if(sit)n=bed&&!calm&&t%15>12.9&&t%15<14.3?28:3
  else if(pose==='drink')n=14
  else if(pose==='eat')n=30
  else if(pose==='throw')n=27
  else if(held){
   if(plate)n=13
   else if(sleeve)n=side?24:back?8:7
   else if(duck)n=side?24:back?8:26
   else n=side?20:back?23:22
  }
  else if(pose==='reach')n=side?13:base+3
  else if(!walk&&listening)n=31

  ctx.save()
  ctx.translate(x+shift,y)
  ctx.scale(dir==='left'?-scale:scale,scale)
  function head(index){
   const sheet=Number(!!jacket)
   if(atlases[sheet].naturalWidth)frames[sheet][index](ctx)
  }
  function draw(index,flip=false,part=0){
   if(index>=32){
    const cel=between[index-32+(jacket?14:0)][Number(part>0)]
    if(opt.boots)Boots.draw(ctx,index,4,cel,opt.alpine)
    else cel(ctx)
    return
   }
   const sheet=(index>=16?2:0)+Number(!!jacket)
   if(!atlases[sheet].naturalWidth)return
   ctx.save()
   if(flip)ctx.scale(-1,1)
   if(part){
    ctx.beginPath()
    // Join the two drawings along the clothes. From the front or back the
    // shorts belong to the body and the legs come out from under them.
    // From the side each leg moves its own hem, below the shirt or coat.
    if(!side){
     if(part<0)ctx.rect(-76,-140,152,jacket?114.2:113.4)
     else ctx.rect(-76,-27.2,152,36.2)
     ctx.clip()
    }else if(part<0){
     let body=jacket?coatHem:legs===2||legs===17?longShirt:shirtHem
     // This leg drawing has a hand over the front of the shorts.
     if(legs===18)body+='M-2 -40H21V-30H-2Z'
     // The free hand hangs over the shorts while the other holds a plate.
     if(index===13)body+=freeHand
     ctx.clip(new Path2D(body))
    }else ctx.clip(hems[legs])
   }
   let cel=frames[sheet][index]
   const toy=opt.mallard&&duck&&toys[sheet]?.[index]
   if(toy)cel=toy.draw??=toy()
   if(opt.boots&&part>=0)Boots.draw(ctx,index,sheet,cel,opt.alpine)
   else cel(ctx)
   ctx.restore()
  }
  function carry(x,y,w,h,angle=0){
   ctx.save()
   ctx.translate(x,y)
   ctx.rotate(angle)
   // Keep the cover typography right-reading in either walking direction.
   if(dir==='left'){ctx.translate(w,0);ctx.scale(-1,1)}
   ctx.fillStyle='#2c1a22'
   ctx.fillRect(-.8,-.8,w+1.6,h+2)
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(sleeve,0,0,w,h)
   ctx.restore()
  }
  // Reuse just the grasping hand of a pose in front of the sleeve.
  function fingers(points,index=n){
   ctx.save()
   ctx.beginPath()
   for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
   ctx.closePath();ctx.clip()
   draw(index)
   ctx.restore()
  }
  const playing=opt.playing
  if(playing&&window.PlayerMusic){
   if(walk&&playing.portable){
    // The hands stay on the instrument. Use the normal stride and let
    // both the instrument and the grip rise with the shoulders.
    draw(legs,back&&!half,1)
    ctx.translate(0,bob)
   }
   PlayerMusic.draw(ctx,playing,opt,draw)
   ctx.restore()
   return
  }
  if(sleeve&&held&&back)carry(-19,-38+bob,14,24,.065)
  if(walk&&held){
   draw(legs,back&&!half,1)
   // Move the grip with the whole upper body, including any cup or sleeve.
   ctx.translate(0,bob)
   draw(n,false,-1)
  }else if(walk){
   ctx.save()
   shoulders(ctx,side,jacket,legs)
   draw(n,back&&!half)
   ctx.restore()
   ctx.save()
   ctx.translate(side?2*px:0,bob)
   ctx.beginPath()
   if(side){
    // The cut slopes down the neckline into the collar, leaving the
    // moving hood and the near shoulder intact.
    ctx.rect(-80,-140,160,140-120*px)
    ctx.moveTo(-7*px,-121*px)
    ctx.lineTo(9*px,-121*px)
    ctx.lineTo(9*px,-114*px)
    ctx.closePath()
   }else ctx.rect(-80,-140,160,140-118*px)
   ctx.clip()
   head(base)
   ctx.restore()
  }else{
   if(opt.breath&&!calm&&pose==='stand'){
    // The chest rises one native pixel over planted legs. Anything in
    // the hands is drawn after this and rises with them.
    ctx.save();ctx.beginPath();ctx.rect(-80,-39*px-px,160,80);ctx.clip()
    draw(n)
    ctx.restore()
    ctx.translate(0,-px)
    ctx.beginPath();ctx.rect(-80,-150,160,150-39*px);ctx.clip()
   }
   draw(n)
   if(n===0&&pose==='stand'&&!calm&&t%4.32>4.18){
    // The blink drawing is taller than the rest pose. Borrow only its lid.
    ctx.save()
    ctx.beginPath();ctx.rect(10*px,-143*px,9*px,8*px);ctx.clip()
    ctx.translate(-px,6*px)
    head(15)
    ctx.restore()
   }
  }
  if(plate&&held){
   ctx.save();ctx.translate(31,-66);ctx.scale(1/scale,1/scale)
   ShoreMeal.draw(ctx,plate,0,0)
   ctx.restore()
  }
  const raise=opt.grip?.angle??opt.liftSnack
  if(raise&&n===13){
   // Hinge the reaching arm at the sleeve as the snack is lifted. It is
   // the far arm, so it goes in behind the chest. A round shoulder in the
   // same cloth fills the turn of the sleeve at any angle.
   const k=.335,coat=+!!jacket
   const sheetPath=points=>{
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2)ctx.lineTo((points[i]-403)*k,(points[i+1]-1409)*k)
    ctx.closePath()
   }
   ctx.save()
   ctx.globalCompositeOperation='destination-out'
   sheetPath(coat?[431,1206,431,1240,434,1246,435,1254,516,1254,516,1206]:
    [430,1206,430,1254,516,1254,516,1206])
   ctx.fill()
   ctx.globalCompositeOperation='destination-over'
   ctx.translate(8,-61)
   if(opt.grip?.reach)ctx.scale(opt.grip.reach,1)
   ctx.rotate(-raise)
   ctx.imageSmoothingEnabled=true
   // Leave the front of the shirt or coat out of the turning piece.
   const root=coat?434:430
   ctx.drawImage(atlases[coat],root,1207,513-root,42,(root-425)*k-.7,-6.67,(513-root)*k,42*k)
   for(const [r,col] of [[4.1,coat?'#343b26':'#343548'],[4.9,'#17131b']]){
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(.6,.2,r,0,Math.PI*2);ctx.fill()
   }
   ctx.restore()
  }
  if(opt.grip?.visible&&n===13){
   // Keep the prop upright while it follows the very same wrist arc.
   ctx.save()
   ctx.translate(8+24*Math.cos(raise)*opt.grip.reach,-61-24*Math.sin(raise))
   ctx.scale(1/scale,1/scale)
   FieldHands.draw(ctx,opt.grip.id)
   ctx.restore()
  }
  if(opt.snack&&opt.inHand&&(n===13||n===30)){
   // The same snack moves from the outstretched hand to the eating cel.
   const dark='#37181b',cream=opt.snack==='cream'
   const box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
   ctx.save()
   if(n===13){
    ctx.translate(8,-61);ctx.rotate(-opt.liftSnack);ctx.translate(24,0)
    ctx.rotate(opt.liftSnack);ctx.translate(0,cream?-5.8:-5)
   }else{
    ctx.translate(jacket?17.4:17.9,jacket?-74.4:-75.1)
    ctx.clearRect(-5.6,-5.9,jacket?13:12,10)
    // The painted slice covered his mouth and chin. Take them from the
    // standing profile, registered to the tip of the nose.
    ctx.save()
    ctx.beginPath();ctx.rect(-5.6-px,-5.9,12,10);ctx.clip()
    ctx.globalCompositeOperation='destination-over'
    ctx.translate((jacket?1:3)*px-(jacket?17.4:17.9),-6*px+(jacket?74.4:75.1))
    head(0)
    ctx.restore()
    // Stop the food at the palm so no edge hangs below his thumb.
    ctx.beginPath();ctx.rect(-8,-10,17,14);ctx.clip()
   }
   if(opt.snack==='toast'){
    const edge=opt.bitten?-1:-6
    box(-6,edge,12,7-edge,dark);box(-7,edge+1,14,3,dark)
    box(-5,edge+1,10,5-edge,'#984217');box(-6,edge+2,12,2,'#d57c34')
    box(-4,edge+2,8,3-edge,'#fac062');box(-3,edge+2,5,2,'#ffdf8c')
    box(1,3,2,1,'#a45322')
   }else if(cream){
    box(-6,-6,13,11,dark)
    box(-5,-5,11,9,'#7b3825')
    box(-5,-5,11,1,'#c87c45')
    box(-5,-3,11,5,'#e67869')
    box(-5,-3,11,3,'#fff9cc')
    for(const x of [-4,-1,2,5])box(x,2,1,1,dark)
   }else{
    box(-6,-3,13,5,dark);box(-5,-5,11,8,dark);box(-4,-6,9,10,dark);box(-3,4,7,1,dark)
    box(-5,-3,11,5,'#941e19');box(-4,-4,9,7,'#b32614')
    box(-3,-5,3,5,'#fd5425');box(2,-5,2,3,'#eb4820')
    box(-4,-3,6,5,'#ed4315');box(-3,-3,2,2,'#ffcf75')
    box(0,-8,1,4,dark);box(1,-8,3,2,'#39411c');box(3,-9,3,1,'#39411c');box(2,-8,3,1,'#9fa83b')
   }
   ctx.restore()
   if(n===30)fingers([11,-71,16,-71,18,-72,19,-70,21,-71,26,-74,25,-65,11,-65])
  }
  // The same fired cup travels with the player. Register the rim and
  // the holding hand to each cel before projecting light and shadow.
  if(opt.cupState&&Ceramics.held(opt.cupState)&&(mug||n===14)){
   const frame=n
   const grip={
    14:[20,-70,15.1,-81.4,11,11.1],
    20:[15.2,-46.4,11.5,-59,10.4,12.8],
    22:[.65,-46,-4.5,-58,10.6,11.6],
    23:[19.4,-49,16,-62,10.5,13]
   }[frame]
   if(grip){
    let [cx,cy,left,top,w,h]=grip
    if(jacket&&frame===20){left+=.7;cx+=.7;w+=1.2;h+=1.1}
    if(jacket&&frame===23)w+=1
    ctx.save()
    // Isolate only the painted vessel, leaving its steam in the air.
    ctx.clearRect(left,top,w,h)
    TeaLife.cup(ctx,opt.cupState,cx,cy,13.2,12.2)
    ctx.restore()
    if(frame===22){
     fingers([-10,-54,-5,-54,-3,-52,-3,-46,-10,-46])
     fingers([10,-54,6,-54,4.1,-52,4.1,-46,10,-46])
    }
    if(frame===23)fingers([12,-60,17,-58,19,-55,19,-49,15,-46,11,-46])
    if(frame===20)fingers([left-4,cy-8,left,cy-9,left+1.6,cy-7,left+1.6,cy-1,left,cy+1,left-4,cy+1],frame)
   }
  }
  if(sleeve&&sit)carry(0,-36,20,6,.06)
  else if(sleeve&&held){
   if(side){
    carry(1,-69,23,28,.015)
    fingers([-4,-54,3,-53,7,-53,14,-55,17,-54,17,-49,14,-47,3,-46,-4,-46])
   }else if(!back){
    carry(-12,-64,24,24)
    fingers([-17,-57,-12,-59,-5,-58,-5,-56,-9,-54,-4,-53,-4,-51,-3,-49,-5,-46,-12,-46,-17,-48])
    fingers([17,-57,12,-59,5,-58,5,-56,9,-54,4,-53,4,-51,3,-49,5,-46,12,-46,17,-48])
   }
  }
  ctx.restore()
 }
 // The far arm of somebody sitting, holding something up. It is painted on
 // the sprites' own pixels, in their colours, and passes behind the chest.
 // Distances here are sprite pixels from the feet, facing right.
 const fists={
  // The forearm comes in level from the left.
  level:['   ooooo    ','  olmmmdo   ',' ollmmddo   ','olllmmdoooo ','llmmmmmmmmdo','lmmmmmmmmmro','mmmmmmmmrroo','mmmmmmmmmmdo','mmmmmmmmrrdo',
   'mmmmmmmmmmmo','mmmmmmmmrrmo','dmmmmmmmmdo ','odmmmmmddoo ',' oddddddoo  ','  ooooooo   '],
  // Or up from below.
  raised:['   ooooo    ','  olmmmdo   ',' ollmmddo   ',' ollmmdoooo ',' olmmmmmmmdo',' olmmmmmmmro',' olmmmmmrroo',' olmmmmmmmdo',' odmmmmmrrdo',
   ' odmmmmmmmmo',' oddmmmmrrmo','  odmmmmmmo ','  oddmmmmdo ','   dmmmmdo  ','   dmmmmdo  ']
 }
 const skin={o:[24,11,9],l:[243,176,122],m:[230,155,104],d:[190,114,72],r:[139,69,40]}
 const cloth=[[[72,70,88],[57,56,75],[40,39,55]],[[84,88,54],[70,74,45],[45,48,31]]]
 const arms=new Map()
 // Shoulder to elbow to wrist. A long reach straightens the arm.
 function bend(hx,hy,coat){
  const sx=coat?10:6,sy=-77,dx=hx-sx,dy=hy-sy,d=Math.max(1,Math.hypot(dx,dy)),k=Math.max(1,d/44.5),a=19*k,b=26*k
  const turn=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))))+Math.atan2(dy,dx)
  return [sx,sy,sx+a*Math.cos(turn),sy+a*Math.sin(turn)]
 }
 function armCel(hx,hy,coat){
  const key=[hx,hy,coat].join()
  if(arms.has(key))return arms.get(key)
  const w=100,h=80,ox=20,oy=118,cel=document.createElement('canvas');cel.width=w;cel.height=h
  const g=cel.getContext('2d'),data=g.createImageData(w,h),px=data.data
  const [sx,sy,ex,ey]=bend(hx,hy,coat),raised=Math.abs(hy-ey)>Math.abs(hx-ex)
  const wx=raised?hx:hx-3,wy=raised?hy+5:hy+1
  const near=(x,y,ax,ay,bx,by)=>{
   const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
   return [Math.hypot(x-ax-t*dx,y-ay-t*dy),t,x-ax-t*dx,y-ay-t*dy]
  }
  const grain=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)}
  const hem=coat?.8:.66
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i-ox+.5,y=j-oy+.5,k=(j*w+i)*4
   const u=near(x,y,sx,sy,ex,ey),f=near(x,y,ex,ey,wx,wy)
   const sleeve=u[1]<hem,ur=sleeve?7:5.9,fr=5.9-f[1]*.7
   let c
   const inSleeve=sleeve&&u[0]<ur
   if(inSleeve||u[0]<ur||f[0]<fr){
    const upper=inSleeve||u[0]-ur<f[0]-fr
    const [d,t,vx,vy]=upper?u:f,r=upper?ur:fr
    // Round, and lit from above and behind like the painted cels.
    const lit=.5-1.15*(d/r)**2-(vx*.35+vy*.5)/r+(grain(x,y)-.5)*.34
    const edge=inSleeve?d>r-1.25:Math.min(u[0]-ur,f[0]-fr)>-1.25
    if(edge||inSleeve&&t>hem-.055)c=skin.o
    else if(inSleeve)c=cloth[+coat][lit>.3?0:lit>-.35?1:2]
    else c=lit>.42?skin.l:lit>-.3?skin.m:skin.d
    if(coat&&inSleeve&&!edge&&Math.abs(t-.5)<.03)c=cloth[1][2]
   }
   if(c){px[k]=c[0];px[k+1]=c[1];px[k+2]=c[2];px[k+3]=255}
  }
  g.putImageData(data,0,0)
  const fist=document.createElement('canvas');fist.width=12;fist.height=15
  const q=fist.getContext('2d')
  fists[raised?'raised':'level'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' '){q.fillStyle='rgb('+skin[v]+')';q.fillRect(i,j,1,1)}}))
  if(arms.size>80)arms.clear()
  const made={cel,fist,ox,oy};arms.set(key,made)
  return made
 }
 // One bare arm or sleeve along a few points, for the hands that play an
 // instrument. The same skin and cloth as the painted figure, on its grid.
 const limbs=new Map()
 function limb(g,points,r0,r1,tone='skin'){
  const key=[points,r0,r1,tone].join('|')
  let made=limbs.get(key)
  if(!made){
   const cut=tone!=='skin',coat=tone==='coat',xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),m=Math.ceil(Math.max(r0,r1))+3
   const ox=Math.floor(Math.min(...xs))-m,oy=Math.floor(Math.min(...ys))-m
   const w=Math.ceil(Math.max(...xs))+m-ox,h=Math.ceil(Math.max(...ys))+m-oy
   const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])||1),total=lengths.reduce((a,b)=>a+b)
   const cel=document.createElement('canvas');cel.width=w;cel.height=h
   const q=cel.getContext('2d'),data=q.createImageData(w,h),px=data.data
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i+ox+.5,y=j+oy+.5
    let best=null,along=0
    lengths.forEach((n,k)=>{
     const [ax,ay]=points[k],dx=(points[k+1][0]-ax)/n,dy=(points[k+1][1]-ay)/n,s=(x-ax)*dx+(y-ay)*dy
     const c=Math.max(0,Math.min(n,s)),vx=x-ax-c*dx,vy=y-ay-c*dy,t=(along+c)/total,d=Math.hypot(vx,vy),r=r0+(r1-r0)*t
     if(!(cut&&k===lengths.length-1&&s>n)&&(!best||d-r<best.d-best.r))best={d,r,vx,vy,left:total-along-s,t}
     along+=n
    })
    if(!best||best.d>=best.r+(coat&&best.left<7?1:0))continue
    const {d,vx,vy,left}=best,r=best.r+(coat&&left<7?1:0)
    const n=Math.sin(x*12.9898+y*78.233)*43758.5453,lit=.5-1.15*(d/r)**2-(vx*.35+vy*.5)/r+(n-Math.floor(n)-.5)*.34
    const c=d>r-1.25||cut&&left<1.2||coat&&left>=6&&left<7?skin.o
     :cut?cloth[+coat][lit>.3?0:lit>-.35?1:2]:lit>.42?skin.l:lit>-.3?skin.m:skin.d
    const k=(j*w+i)*4;px[k]=c[0];px[k+1]=c[1];px[k+2]=c[2];px[k+3]=255
   }
   q.putImageData(data,0,0)
   if(limbs.size>160)limbs.clear()
   limbs.set(key,made={cel,ox,oy})
  }
  g.drawImage(made.cel,made.ox,made.oy)
 }
 // Settle a small smooth drawing onto whole pixels of skin or cloth.
 function crisp(w,h,draw,tone='skin'){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:true});draw(g)
  const data=g.getImageData(0,0,w,h),p=data.data,cut=tone!=='skin',tones=cut?[skin.o,...cloth[+(tone==='coat')]]:Object.values(skin)
  for(let i=0;i<p.length;i+=4){
   if(p[i+3]<128){p[i+3]=0;continue}
   const n=Math.sin((i/4%w)*12.9898+(i/4/w|0)*78.233)*43758.5453,k=cut?(n-Math.floor(n)-.5)*16:0
   let best=1e9,to
   for(const q of tones){const d=(p[i]+k-q[0])**2+(p[i+1]+k-q[1])**2+(p[i+2]+k-q[2])**2;if(d<best){best=d;to=q}}
   p[i]=to[0];p[i+1]=to[1];p[i+2]=to[2];p[i+3]=255
  }
  g.putImageData(data,0,0)
  return c
 }
 // `hold` paints what is in the hand, between the arm and the fingers.
 function farArm(g,x,y,{hx,hy,left,jacket,hold}){
  const unit=1/SceneRaster.scale
  hx=Math.round(hx);hy=Math.round(hy)
  const {cel,fist,ox,oy}=armCel(hx,hy,!!jacket)
  g.save();g.translate(x,y);g.scale(left?-unit:unit,unit);g.imageSmoothingEnabled=false
  // The seated cel has this arm hanging beside the knee.
  if(!jacket)g.clearRect(12,-82,6,25)
  g.globalCompositeOperation='destination-over';g.drawImage(cel,-ox,-oy);g.restore()
  g.save();g.translate(x,y);if(left)g.scale(-1,1);hold?.(g);g.restore()
  g.save();g.translate(x,y);g.scale(left?-unit:unit,unit);g.imageSmoothingEnabled=false
  g.drawImage(fist,hx-6,hy-7);g.restore()
 }
 window.Sprites={person,farArm,limb,crisp,ready,walkFrame,height:100*scale,dog(ctx,x,y,opts){window.paintPoodle(ctx,x,y,opts)}}
})()
