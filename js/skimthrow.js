/* Shoreline throwing stance. The neck and feet register to the house cels.
   The leading leg plants while the back boot turns up onto its toe. */
window.SkimThrow=(()=>{
 'use strict'
 const clip=n=>Math.max(0,Math.min(1,n))
 const smooth=n=>(n=clip(n),n*n*(3-2*n))
 const mix=(a,b,k)=>a+(b-a)*k
 const surface=(w,h)=>{
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 const X=122,Y=194,H=174
 const c=surface(256,210),rim=surface(256,210),poses=[]
 // The scene may open on the first frame while the house atlases decode.
 // Never retain a partially loaded pose.
 let ready=false
 const ink='#2b1920',shadow='#884127'
 const limb=(p,length,a)=>[p[0]+length*Math.cos(a),p[1]+length*Math.sin(a)]
 function shape(d,color,line=ink,width=1.65){
  const path=new Path2D(d)
  c.fillStyle=color;c.fill(path)
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path)}
 }
 function dot(x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 function gradient(x,y,x2,y2,colors){
  const g=c.createLinearGradient(x,y,x2,y2)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function place(p,a=0){
  c.save();c.translate(...p);if(a)c.rotate(a)
 }
 // Capture each variation once at the native cel scale, without sampling the
 // main scene. Keeping the blink as its own tile preserves the eyebrows.
 function original(jacket,boots,blink){
  const key=Number(jacket)+2*Number(boots)+4*Number(blink)
  if(poses[key])return poses[key]
  const g=surface(100,190)
  g.translate(50,184);g.scale(4/3,4/3)
  Sprites.person(g,0,0,{dir:'right',pose:'stand',jacket,boots,t:blink?4.24:0})
  if(ready)poses[key]=g.canvas
  else Sprites.ready.then(()=>{ready=true})
  return g.canvas
 }
 function head(cel,p,a){
  place(p,a)
  // Collar and nape pivot together just behind the jaw.
  shape('M-6 -9L6 -7L7 4L3 7L-6 3Z','#c97443')
  c.beginPath()
  c.moveTo(-34,-60);c.lineTo(34,-60);c.lineTo(34,-1)
  c.lineTo(7,-1);c.lineTo(6,3);c.lineTo(-2,0)
  c.lineTo(-9,-2);c.lineTo(-34,-2);c.clip()
  c.drawImage(cel,-50,-66)
  c.restore()
 }
 // The grip and both elbows share the same joint solution as the painted
 // sleeves. A short, fast wrist turn is the last part of the cast.
 function pose(wind,follow,angle,t,calm,boots){
  const w=smooth(wind),out=follow!=null,after=out?clip(follow):0
  const cast=out?smooth(1+follow):0
  const snap=out?smooth((follow+.9)/.9):0
  const settle=smooth((after-.23)/.77)
  const arc=Math.sin(Math.PI*smooth(after/.57))
  const brace=1-settle
  const load=w*(1-cast),reach=cast*brace
  const breathe=calm?0:Math.sin(t*2.3)*.72*(1-load-reach)
  const aim=Math.max(-.58,Math.min(.58,angle))
  const hip=[-8*load+13*reach+3*arc,-65+9*load+7*reach+2*arc+breathe]
  const lean=.24*load+(.39-.18*aim)*reach+.11*arc
  const neck=limb(hip,54,lean-Math.PI/2)
  const pivot=limb(hip,41,lean-Math.PI/2)
  const shoulder=[pivot[0]-4-9*load+6*reach,pivot[1]+2*load+3*reach]
  const across=[pivot[0]+6+6*load-12*reach,pivot[1]-1]
  const u=mix(mix(1.57,3.20,w),.46-.56*aim,cast)-(.63-.53*Math.max(0,aim))*arc
  const v=mix(mix(-.49,2.48,w),-.055-aim,snap)-(.61-.54*Math.max(0,aim))*arc
  const swing=4*cast*(1-cast)
  const bicep=mix(u,1.57,settle)-.39*swing,wrist=mix(v,-.49,settle)+.22*swing
  const elbow=limb(shoulder,25.5-8*swing-5*arc,bicep)
  const palm=limb(elbow,24-6*swing-6*arc,wrist)
  const handAngle=wrist+(.23*load-.13*reach)
  const grip=limb(palm,8,handAngle)
  const farElbow=limb(across,25,1.24-.79*load+1.24*reach)
  const farHand=limb(farElbow,17+6*load+5*reach,-.81+.73*load+2.36*reach)
  return {hip,lean,neck,shoulder,across,elbow,palm,handAngle,grip,farHand,farElbow,
   ...feet(hip,load,reach,arc,boots),load,reach,arc,aim,after}
 }
 function feet(hip,load,reach,arc,boots){
  // Fixed toe, rolling heel. The knee is the intersection of two leg arcs.
  const stride=load+reach
  function foot(front){
   const tilt=front?-.045*load:.60*reach+.08*arc
   const toe=[front?36+13*stride:-7,front?-3-2.8*Math.sin(Math.PI*stride):0]
   const l=boots?21:18,h=boots?11:9
   const ankle=[toe[0]-l*Math.cos(tilt)+h*Math.sin(tilt),toe[1]-l*Math.sin(tilt)-h*Math.cos(tilt)]
   const socket=[hip[0]+(front?5:-5),hip[1]]
   const dx=ankle[0]-socket[0],dy=ankle[1]-socket[1],d=Math.hypot(dx,dy)
   // The back knee points into the picture as the chest rotates.
   const bend=Math.sqrt(Math.max(0,27.3**2-d*d/4))/d*(front?1:1-.31*load-.53*reach)
   const knee=[socket[0]+.5*dx+dy*bend,socket[1]+.5*dy-dx*bend]
   const cuff=limb(ankle,boots?10:3,tilt-Math.PI/2)
   return {socket,knee,ankle,tilt,cuff}
  }
  return {front:foot(true),rear:foot(false)}
 }
 // Paper is pinched at shoulder height. Drive the two arm angles with
 // the damped stroke so neither forearm nor paper can stretch away.
 // follow runs from -1 to the instant the fingers open (0), then to 1.
 function paperPose(hand,follow,angle,t,calm,boots){
  const cast=follow==null?0:clip(1+follow),after=clip(follow||0)
  const settle=smooth((after-.16)/.84),arc=Math.sin(Math.PI*smooth(after/.56))
  const side=Math.tanh(hand.x/(hand.x<0?66:99)),raise=-Math.tanh(hand.y/54)
  const back=Math.max(0,-side),press=Math.max(0,side)
  const load=back*(1-cast),reach=mix(.79*press,1,cast)*(1-settle)
  const breathe=calm?0:Math.sin(t*2.3)*.67*(1-load-reach)
  const hip=[-12*load+11*reach+3*arc,-65+8*load+4*reach+arc+breathe]
  const aim=Math.max(-.46,Math.min(.7,angle))
  const lean=-.15*load+(.23-.13*aim)*reach+.12*arc
  const neck=limb(hip,54,lean-Math.PI/2)
  const pivot=limb(hip,41,lean-Math.PI/2)
  const shoulder=[pivot[0]-3-8*load+7*reach,pivot[1]-load-2*reach]
  const across=[pivot[0]+6+7*load-11*reach,pivot[1]]
  const farElbow=limb(across,25,1.26-.62*load+1.03*reach)
  const farHand=limb(farElbow,22,.57-.86*load+1.46*reach)
  const u=.87+2.12*back-.59*press+raise*(1.06*back-.62)
  const v=-.69-1.08*back+.38*press-raise*(.34-.24*back)
  const bicep=mix(mix(u,-.27-aim*.83,cast)+.26*arc,1.63,settle)
  const wrist=mix(mix(v,-.58-aim*.75,cast)+.45*arc,1.17,settle)
  const elbow=limb(shoulder,25.5,bicep),palm=limb(elbow,24,wrist)
  const handAngle=wrist+.25*(1-settle)+.17*load
  const grip=limb(palm,8,handAngle)
  return {hip,lean,neck,shoulder,across,elbow,palm,handAngle,grip,farHand,farElbow,
   ...feet(hip,load,reach,arc,boots),load,reach,arc,aim,after,follow}
 }
 function joint(from,to){
  const d=Math.hypot(to[0]-from[0],to[1]-from[1])
  place(from,Math.atan2(to[1]-from[1],to[0]-from[0]))
  return d
 }
 function leg({socket,knee,ankle,tilt,cuff},cel,boots,far){
  // Calf, then cuff, above the same shoe (or bare foot) worn on the walk.
  let d=joint(knee,cuff)
  shape('M-2 -7 Q6 -8 '+(d+3)+' -5 V5 Q1 8 -4 5 Z',
   gradient(0,-7,0,7,far?['#d58e57','#b66740','#713528']:['#ffce8e','#e5965c','#a64c30']))
  dot(2,-5,Math.min(d-2,6),1.5,far?'#ce8253':'#ffd697')
  c.restore()
  place(ankle,tilt)
  if(boots)c.drawImage(cel,35,154,43,30,-12,-17,43,30)
  else {
   c.drawImage(cel,35,170,43,14,-12,-3,43,14)
   shape('M-5 3V-6L4 -5L6 2',far?'#b56e44':'#e89b65',null)
   dot(-6,-5,1.5,8,ink);dot(5,-5,1.4,5,ink)
  }
  c.restore()
  d=joint(socket,knee)
  shape('M-4 -8H'+(d-2)+' Q'+(d+8)+' -7 '+(d+7)+' 1 Q'+(d+6)+' 8 '+(d-1)+' 8H-4Z',
   gradient(0,-7,0,8,far?['#d18951','#ae5a39','#723a24']:['#ffbd80','#e99457','#9d5430']))
  dot(d,-5,3,2,far?'#d68e57':'#ffcd8d')
  shape('M-5 -12L'+(d-7)+' -11L'+(d-5)+' 10L-4 13Q-14 12 -12 -4Z',
   gradient(0,-11,0,13,far?['#705537','#51402a','#372a24']:['#977143','#765d3b','#473628']))
  dot(d-10,-9,1.6,17,'#413124');dot(0,4,8,1,'#57442e')
  dot(d-8,-8,1,15,'#c09a5f')
  dot(1,7,9,1,'#362928')
  c.restore()
 }
 function torso(p,jacket){
  place(p.hip,p.lean)
  shape('M-13 -7Q-15 4 -10 10L5 10L14 5L12 -9Z','#62492d')
  const tee=gradient(-17,0,16,0,['#22202f','#36374c','#474559','#303040'])
  shape('M-14 -1L-14 -31Q-16 -45 -7 -55L4 -54Q17 -50 16 -28L14 -3L16 1Q2 5 -14 1Z',tee)
  shape('M-14 -12L2 -4L-5 -5L11 -1L-13 0Z','#272535',null)
  dot(1,-6,10,1,'#5c5460')
  shape('M-12 -30L-7 -21L3 -16L-9 -19L-5 -13L-14 -17Z','#22213080',null)
  shape('M9 -44L13 -29L11 -24L10 -34Z','#71687a88',null)
  dot(5,-18,6,1,'#544f62')
  if(jacket){
   shape('M-13 -52Q-24 -35 -18 -11L-19 4Q-6 8 8 4L8 -29L3 -53Z',
    gradient(-18,0,8,0,['#363622','#575831','#2b3225']))
   shape('M7 -53Q17 -51 18 -28L17 3L13 4L12 -39Z','#414529')
   shape('M-14 -17L-1 -16L-2 -4L-13 -5Z','#565632','#22211b',1)
   dot(-12,-14,10,2,'#333024');dot(-8,-14,2,2,'#b2834c')
   dot(6,-28,1,26,'#777442');dot(2,-5,2,1,'#766037')
   shape('M-15 -24L-7 -25L3 -21L-6 -21L-16 -19Z','#242a21a0',null)
   for(let n=0;n<4;n++)dot(4,-38+12*n,2,2,'#d99845')
   shape('M-3 -57Q-14 -60 -23 -49L-18 -38Q-11 -48 4 -46L5 -52Z','#bb742d')
   shape('M-19 -48Q-13 -57 -4 -55L1 -51Q-9 -54 -19 -45Z','#f5bd5b',null)
  }
  c.restore()
 }
 function arm(start,elbow,hand,jacket,far,gripAngle,open,near=false){
  const skin=far?['#d28a56','#c4764e','#843924']:['#ffd197','#eca469','#b85d39']
  // One silhouette across the elbow, then the ochre and reflected edges.
  const stroke=(color,width)=>{
   c.beginPath();c.moveTo(...start);c.lineTo(...elbow);c.lineTo(...hand)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  stroke(ink,13.3);stroke(skin[2],10.4);stroke(skin[1],8.3)
  // On the backswing the near forearm passes in front of the cuff.
  // Keep that elbow visible even when the arm is folded toward us.
  function forearm(){
   const d=joint(elbow,hand)
   const edge=Math.cos(gripAngle)<0?2.2:-3.6
   dot(1,edge,d*.67,1.7,skin[0])
   c.restore()
   place(hand,gripAngle)
   const extent=11+5*open
   shape('M-3 -4L4 -6Q8 -7 10 -3L'+extent+' -2L'+(extent-.5)+' 3L8 6L1 5L-3 4',skin[1])
   dot(3,-4,5,1.7,skin[0]);dot(5,2,1,3,shadow);dot(8,2,1,2,shadow)
   c.restore()
  }
  if(!near)forearm()
  joint(start,elbow)
  const fabric=jacket?['#66683a','#505433','#2d3522']:['#52516a','#3d3f56','#292637']
  const cuff=jacket?24:18
  shape('M-2 -9 Q-11 -5 -8 4 Q-6 11 5 10 L'+cuff+' 9 L'+(cuff-1)+' -8 Q4 -11 -2 -9Z',
   gradient(0,-10,0,10,far?fabric.slice(1):fabric))
  shape('M-5 -6Q0 -10 8 -7L3 -7L-2 -5Z',jacket?'#888453':'#656077',null)
  shape('M1 5L7 4L4 6L11 8L3 8Z','#251c2c77',null)
  dot(cuff-4,-7,1.5,14,jacket?'#27261b':'#2b2837')
  if(jacket){
   shape('M16 -9L23 -10L25 10L17 10Z','#555a36',ink,1.25)
   dot(18,-7,2,11,'#777342')
  }
  c.restore()
  if(near){
   const d=joint(elbow,hand)
   for(const [color,w] of [[ink,12.5],[skin[2],10],[skin[1],8]]){
    c.beginPath();c.moveTo(0,0);c.lineTo(d,0)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
   }
   c.restore()
   forearm()
  }
 }
 function draw(ctx,s,x,y,height,wind=0,follow=null,angle=0,t=0,night=false,paper=null){
  const jacket=!!s.jacket,boots=!!s.boots,calm=!!s.calm
  const p=paper||pose(wind,follow,angle,t,calm,boots)
  const size=height/H
  const cel=original(jacket,boots,!calm&&t%5.15>5.02&&(follow==null||paper&&follow<0))
  c.clearRect(0,0,c.canvas.width,c.canvas.height)
  c.save();c.translate(X,Y);c.lineJoin='round';c.lineCap='round'
  c.imageSmoothingEnabled=false
  arm(p.across,p.farElbow,p.farHand,jacket,true,-.47+p.load*.4+p.reach*1.82,0)
  leg(p.front,cel,boots,true)
  leg(p.rear,cel,boots,false)
  torso(p,jacket)
  head(cel,p.neck,.09+p.load*.05+p.arc*.08-p.aim*.39)
  const open=follow==null?0:smooth((p.after+.04)*10)*(1-smooth((p.after-.22)*2.6))
  arm(p.shoulder,p.elbow,p.palm,jacket,false,p.handAngle,open,!!paper)
  if(paper){
   // The deck lights the whole cel and casts its own floor shadow.
   c.restore()
   SceneRaster.stamp(ctx,c.canvas,x,y,X,Y)
   return
  }
  c.globalCompositeOperation='source-atop'
  c.fillStyle=gradient(-22,-165,9,0,night?['#6374a541','#29255577']:['#ffc0700e','#441e2114'])
  c.fillRect(-X,-Y,c.canvas.width,c.canvas.height)
  c.restore()
  // The light over the water catches a narrow strip of the silhouette.
  rim.clearRect(0,0,256,210)
  rim.drawImage(c.canvas,0,0)
  rim.globalCompositeOperation='destination-out'
  rim.drawImage(c.canvas,-1,1)
  rim.globalCompositeOperation='source-in'
  rim.fillStyle=night?'#9bbfff88':'#ffe29654'
  rim.fillRect(0,0,256,210)
  rim.globalCompositeOperation='source-over'
  c.drawImage(rim.canvas,0,0)
  ctx.save();ctx.translate(x,y);ctx.scale(size,size)
  const oval=(u,v,w,h,colour)=>{
   ctx.beginPath();ctx.ellipse(u,v,w,h,0,0,Math.PI*2);ctx.fillStyle=colour;ctx.fill()
  }
  oval(-11,0,53,5,night?'#1d132940':'#48252c35')
  oval(-4,0,35,3.3,'#2615284d')
  oval(p.front.ankle[0]+6,-3,17,2,'#28182999')
  oval(-21+9*p.reach,0,17-p.reach*6,2.1,'#2818299c')
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(c.canvas,-X,-Y)
  ctx.restore()
  return {x:x+p.grip[0]*size,y:y+p.grip[1]*size}
 }
 // The world origin must be the hand at release, even when a display
 // drops the frame at the very start of the flight.
 function release(s,angle){
  const p=pose(1,0,angle,0,!!s.calm,!!s.boots)
  return {x:p.grip[0]/H,y:p.grip[1]/H}
 }
 function paper(ctx,s,x,y,p,t){
  draw(ctx,s,x,y,H,0,p.follow,0,t,false,p)
 }
 return {draw,release,paper,paperPose}
})()
