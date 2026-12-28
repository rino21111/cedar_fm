/* Playing cels. Keep the original walker from the collar up and at the
   feet. Paint hands and instruments in the native actor grid, before the
   room casts a shadow or lights the figure. */
window.PlayerMusic=(()=>{
 'use strict'
 const {sin,cos,round,PI}=Math
 const ink='#211420',skin='#eba369',burn='#9e5434',light='#ffca88'
 function paint(g){
  const fill=(p,c)=>{g.fillStyle=c;g.fill(p)}
  function path(c,d,b,w=1.6){
   const p=new Path2D(d)
   if(c)fill(p,c)
   if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(p)}
   return p
  }
  function dot(c,x,y,w,h=w){
   g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fillStyle=c;g.fill()
  }
  function line(c,w,x,y,u,v){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
   g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function ramp(x,y,u,v,...colors){
   const grad=g.createLinearGradient(x,y,u,v)
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
   return grad
  }
  return {path,dot,line,ramp}
 }
 // Cache the frets, binding and spruce grain. Sound hole is the origin.
 // The neck has a stronger diagonal in hand than on its stand.
 const slant=-.31
 let parlor,tenor
 function guitar(){
  const c=document.createElement('canvas')
  c.width=160;c.height=98
  const g=c.getContext('2d'),{path,dot,line,ramp}=paint(g)
  g.translate(58,56)
  g.rotate(slant)
  g.lineJoin='round'
  const outline='M-51 0C-51 -23 -37 -31 -20 -25C-11 -22 -8 -16 1 -19C16 -25 23 -15 23 0C23 15 16 25 1 19C-8 16 -11 22 -20 25C-37 31 -51 23 -51 0Z'
  g.save()
  g.translate(-2,3)
  path(ramp(-47,0,1,0,'#692922','#a14724','#55202a','#8e4021'),outline,ink,2)
  g.restore()
  const p=path(ramp(0,-19,0,29,'#dc7728','#ffbf5a','#ffc469','#ee9a40','#c65d20'),outline,ink,2)
  g.save()
  g.clip(p)
  for(let i=-24;i<25;i++){
   const a=-52+((i*i*19+31)%58)
   line(i%2?'#ffa7456b':'#a8400f26',.85,a,i,a+24+(i*i%18),i)
  }
  g.strokeStyle='#fff0b2';g.lineWidth=3.5;g.stroke(p)
  g.strokeStyle='#783018';g.lineWidth=1.5;g.stroke(p)
  g.restore()
  path('#812e1d','M-13 8Q-1 14 9 7C9 15 4 16 -5 15Q-10 14 -13 8')
  for(const [color,w] of [['#862c19',10.5],['#ffdb94',9.4],['#823714',8.7],['#24131c',7.6]])dot(color,0,0,w)
  path('#6e2f1e','M-6 4Q0 11 6 4Q0 8 -6 4')
  path('#3d1a1c','M-32 -12L-27 -12Q-26 -2 -25 0L-27 12L-32 12L-34 5V-5Z',ink,1.2)
  line('#ffe5b1',1.25,-28,-6,-28,6)
  path('#442127','M8 -6L60 -4L64 -6L81 -8L84 -4V4L81 8L64 6L60 4L8 6Z',ink,2)
  path('#8f3f20','M63 -4L81 -6L82 -3V3L81 6L63 4Z')
  for(const x of [67,73,79])for(const y of [-1,1]){
   line(ink,2.5,x,y*4,x,y*9)
   line('#f6c66f',1.3,x,y*4,x,y*9)
   dot(ink,x,9*y,2.4,1.85)
   dot('#df9e56',x,9*y,1.6,1.12)
   dot('#fff1cc',x-.5,9*y-.45,.81,.63)
   dot('#ffe8a5',x,3*y,1.25)
  }
  for(const f of [10,12,14,16,19,22,25,28,31,35,39,43,48,53,59]){
   const h=5.6-f*.03
   line('#ab7955',.95,f,-h,f,h)
  }
  for(const x of [15,23,32,41,50])dot('#ffdf9d',x,0,.85)
  line('#ffe29a',1.6,60,-5,60,5)
  for(let i=0;i<6;i++){
   const y=(i-2.5)*1.95
   line(i%2?'#35121eaa':'#ffe7a288',.9,-30,y,60,y*.58)
   dot('#ffe9b6',-31,y,.75)
  }
  return c
 }
 function horn(){
  const c=document.createElement('canvas')
  c.width=80;c.height=122
  const g=c.getContext('2d')
  g.scale(4/3,4/3)
  SessionArt.sax(g,-1,false,true,null,'held')
  return c
 }

 // Shoulder to rolled hem, in the same cloth as the figure's own sleeve.
 function sleeve(g,x,y,u,v,jacket){
  const k=jacket?.92:.76
  Sprites.limb(g,[[x,y],[x+(u-x)*k,y+(v-y)*k]],6.6,7.4,jacket?'coat':'tee')
 }
 // A bare arm through any number of joints, with no seam at the elbow.
 function arm(g,...p){
  const points=[]
  for(let i=0;i<p.length;i+=2)points.push([p[i],p[i+1]])
  Sprites.limb(g,points,5.7,4.6)
 }
 // Cover the end of the wrist and clasp the strings. A press shifts
 // only the curled fingertips, not the whole hand.
 function fingers(g,x,y,angle,flip,n){
  const {path,line}=paint(g)
  g.save();g.translate(x,y);g.rotate(angle);g.scale(1,flip)
  path(skin,'M-6 3Q-6 -4 -1 -6L5 -5L6 3L1 6Z',ink,1.3)
  path(burn,'M-5 3Q-1 4 5 1L1 5Z')
  for(let i=2;i>=0;i--){
   const x=-2+i*3,tip=-4-((n>>i)&1)*2
   line('#57231e',4,x,0,x+1,tip)
   line(i===0?light:skin,2.6,x,1,x+1,tip)
   line(light,1,x,0,x+1,tip)
  }
  g.restore()
 }
 const hands=new Map()
 function hand(g,x,y,angle,flip,n){
  const key=[angle,flip,n].join()
  if(!hands.has(key))hands.set(key,Sprites.crisp(32,32,q=>{q.lineCap=q.lineJoin='round';fingers(q,16,16,angle,flip,n)}))
  g.drawImage(hands.get(key),round(x)-16,round(y)-16)
 }
 function strings(g,m,jacket){
  const {line,path,dot}=paint(g)
  const {chord=0,attack=0,note=-1}=m
  const fret=44+([3,1,0,-1,2,0][chord]||0)
  const x=-4+round(cos(slant)*fret),y=-73+round(sin(slant)*fret)
  // Leather sling over the left shoulder. The thumb curls behind the neck.
  path('#683420','M12 -116L19 -114L9 -79L3 -81Z',ink)
  line('#bb8c5c',1,14,-113,6,-85)
  arm(g,18,-100,26,-71,x,y+7)
  sleeve(g,17,-106,26,-74,jacket)
  path(skin,'M'+(x-4)+' '+(y+5)+'v-9q0 -6 5 -3l4 13Z',ink)
  arm(g,-18,-102,-38,-91)
  sleeve(g,-16,-106,-38,-91,jacket)
  g.drawImage(parlor??=guitar(),-62,-129)
  hand(g,x,y+6,slant,1,[6,3,5,4,7,6][chord])
  // Strikes follow the string order. Ease back to the edge of the
  // sound hole when the damping hand relaxes.
  const pick=round(((note>=0?note-2.5:0)*2.5+(m.up?-3:3))*attack-4*(1-attack))
  const rx=-14-round(pick*.36),ry=-74+pick
  line('#37102261',10,-38,-87,rx,ry+3)
  arm(g,-38,-91,rx,ry)
  g.save();g.translate(rx,ry)
  path(skin,'M-3 2Q-4 -2 0 -4L6 -4L9 1L5 6L1 5Z',ink)
  path('#be653a','M1 3L6 5L9 0L5 -1Z')
  for(let i=0;i<3;i++)line('#843b2e',1,2+i*2,1,1+i*2,4)
  path(light,'M0 -3L5 -4L9 0L6 1L2 -1Z','#a34b2a',.85)
  dot('#f4d084',8,1,1.1)
  g.restore()
 }
 function wind(g,m,jacket){
  const {path,line}=paint(g)
  const note=m.note??-1,pressure=m.breath||0
  // The left hand covers the top stack, the right thumb supports the
  // lower. Hold the reed against the lower lip even as the bell lifts.
  const drop=round(14*(m.pack||0))
  const angle=.23+.023*round(pressure*3)-drop*.013
  const point=(x,y)=>[round(7+x*cos(angle)-y*.78*sin(angle)),round(-109+drop+y*.78*cos(angle)+x*sin(angle))]
  const [a,b]=point(7,20),[c,d]=point(-6,51)
  path(null,'M-10 -118Q-8 -104 5 -93Q12 -101 13 -116',ink,3.5)
  path(null,'M-10 -118Q-8 -104 5 -93Q12 -101 13 -116','#78462c',1.35)
  arm(g,18,-100,29,-82,a,b)
  arm(g,-18,-100,-27,-78,c,d)
  sleeve(g,18,-106,29,-81,jacket)
  sleeve(g,-18,-106,-27,-78,jacket)
  g.save();g.translate(0,drop)
  path(null,'M7 -108Q11 -117 4 -122',ink,6.5)
  path(null,'M7 -108Q11 -117 4 -122','#cb6b1e',4)
  path(null,'M6 -108Q10 -117 3 -122','#ffdf88',1.5)
  g.save()
  g.translate(7,-109);g.rotate(angle);g.scale(1,.78)
  g.drawImage(tenor??=horn(),-21,-15)
  g.restore()
  path(ink,'M-2 -129L2 -129L8 -122L3 -118L-1 -124Z')
  line('#b48a6e',1,0,-127,4,-122)
  line('#ffdd85',1.6,2,-120,6,-124)
  g.restore()
  hand(g,a,b,-1.32,1,note<0?3:[7,7,7,7,6,4,4,0][note])
  hand(g,c,d,-1.32,-1,note<0?1:[7,6,4,0,0,0,0,0][note])
 }
 // Playing on the move. The near arm crosses the guitar body in profile.
 // At the back only the fret hand, tuning pegs and lower bout show.
 // The relaxed hand hangs over the shorts in the original side cel. Lay
 // the same cloth over it from the drawing that lifts that hand to a mug.
 // The walking legs bring their own shorts and only need the gaps filled.
 function shorts(g,cel,walk){
  g.save()
  g.beginPath();g.rect(walk?-13:-8,-68,walk?30:21,walk?17:22);g.clip()
  if(walk)g.globalCompositeOperation='destination-over'
  g.scale(1.3*SceneRaster.scale,1.3*SceneRaster.scale)
  cel(20)
  g.restore()
 }
 const chests=[]
 function chest(g,jacket){
  const cloth=jacket?['#2d301f','#545836','#464a2d','#2d301f']:['#282737','#484658','#39384b','#282737']
  chests[+!!jacket]??=Sprites.crisp(34,48,q=>{
   const {path,ramp}=paint(q)
   q.translate(17,110)
   path(ramp(-15,0,14,0,...cloth),'M-14 -101Q-12 -107 -3 -107L11 -100L13 -68Q0 -65 -14 -68Z',ink,1.5)
   path('#1711213c','M-11 -84L3 -73L12 -76L12 -69L-11 -69Z')
  },jacket?'coat':'tee')
  g.drawImage(chests[+!!jacket],-17,-110)
 }
 function walkingArms(g,m,opt,side,cel){
  const {line,dot,path,ramp}=paint(g)
  const {jacket}=opt,{note=-1,chord=0,attack=0,breath=0}=m
  const pick=round(((note>=0?note-2.5:0)*2.5+(m.up?-3:3))*attack-4*(1-attack))
  const grip=[6,3,5,4,7,6][chord]
  const strings=m.kind==='guitar'
  if(!side){
   if(strings){
    const x=-39-([3,1,0,-1,2,0][chord]||0)
    // The player's back hides the bridge. Show the heel, tuning
    // machines and the bookmatched strip down the mahogany back.
    g.save()
    g.clip(new Path2D('M-94 -125H-15V-27H-94Z M15 -125H94V-27H15Z'))
    g.translate(4,-73);g.rotate(-slant)
    path(ramp(15,-24,15,26,'#aa5426','#de7e38','#b15324','#85351b','#642323'),
     'M4 -19C14 -16 19 -33 36 -25Q53 -19 52 0Q52 24 34 26Q22 27 13 21L2 19Z',ink,2)
    path(null,'M10 -18Q30 -34 43 -16Q56 4 43 19Q33 30 11 20','#fcb562',1.6)
    path(null,'M13 -17Q33 -29 43 -12Q49 1 44 12','#6a301e',1)
    for(const h of [-14,-11,-5,5,10,19])line('#f796424a',1,15,h,43-Math.abs(h)*.4,h+1)
    line('#6d2c20',2,0,0,47,0);line('#fad084',.9,0,0,47,0)
    path('#51231c','M-9 -6L-59 -4L-81 -7Q-86 0 -81 7L-59 4L-9 7Z',ink,1.8)
    line('#cd7946',2,-12,-4,-61,-2)
    line('#aa5227',1.2,-12,3,-60,3)
    for(const i of [-1,1])for(const k of [66,72,78]){
     line(ink,3,-k,3*i,-k,8*i)
     dot('#f5b860',-k,8*i,1.9,1.45)
     dot('#d69758',-k,3*i,1.9)
     dot('#fff3b6',-k,3*i-1,.8)
    }
    g.restore()
    arm(g,-20,-97,-27,-72,x,-81)
    hand(g,x,-81,-slant,1,grip)
    const elbow=-88+round(pick*.21)
    arm(g,19,-97,36,elbow,30,elbow-6)
    path('#714020','M-18 -109L-13 -113L17 -71L12 -65Z',ink)
    line('#c08b54',1,-13,-109,13,-73)
    sleeve(g,-17,-106,-28,-73,jacket)
    sleeve(g,17,-106,36,-90+round(pick*.24),jacket)
   }else{
    // The horn hangs forward. The strap passes just below the collar.
    path(null,jacket?'M-13 -112Q0 -100 13 -112':'M-12 -115Q0 -110 12 -115',ink,2.7)
    g.save()
    g.beginPath();g.rect(16,-98,22,66);g.clip()
    g.translate(18,-111);g.rotate(-.12-round(breath*2)*.035);g.scale(-.76,.73)
    g.drawImage(tenor??=horn(),-21,-15)
    g.restore()
    for(const i of [-1,1]){
     const x=i*(27+round(breath*2)),y=i===1?-78:-83
     arm(g,i*17,-99,x,y,i*16,y-3)
     sleeve(g,i*17,-106,x,y,jacket)
    }
   }
   return
  }
  // Cover the relaxed forearm in the original side cel with the fold
  // of the shirt beneath it. Keep the painted hood and trouser hems.
  shorts(g,cel,opt.pose==='walk')
  chest(g,jacket)
  if(strings){
   path('#673822','M4 -114L9 -112L19 -80L14 -75Z',ink)
   line('#ce9962',1,7,-111,16,-83)
   const fret=60+round(([3,1,0,-1,2,0][chord]||0)*.6)
   arm(g,13,-96,35,-77,fret,-85)
   sleeve(g,11,-104,35,-77,jacket)
   // An oblique view exposes the rosewood side and compresses the
   // spruce face. The back projects just past the bridge end.
   path(ramp(4,-87,7,-42,'#71352b','#b25c29','#60251d','#421d22'),
    'M29 -94Q-2 -105 -3 -67Q-3 -35 27 -46L33 -51Z',ink,2)
   path(null,'M12 -93Q4 -84 4 -70Q4 -50 14 -45','#f99551',1.25)
   g.save()
   g.translate(36,-77);g.scale(.59,1)
   g.drawImage(parlor??=guitar(),-58,-56)
   g.restore()
   hand(g,fret,-85,-.49,1,grip)
   const x=29-round(pick*.26),y=-78+pick
   line('#3c151b63',11,0,-86,x,y+3)
   arm(g,-7,-101,1,-83,x,y)
   sleeve(g,-6,-106,1,-83,jacket)
   hand(g,x+3,y,1.27,1,3)
   dot('#fcd18c',x+10,y,1.3)
  }else{
   const drop=round(14*(m.pack||0))
   const angle=-.11-round(breath*3)*.038
   const point=(x,y)=>[round(30+x*cos(angle)-y*.78*sin(angle)),round(-109+drop+y*.78*cos(angle)+x*sin(angle))]
   const [a,b]=point(4,20),[c,d]=point(-3,51)
   line(ink,3,5,-115,34,-84)
   line('#985427',1,6,-114,34,-84)
   arm(g,12,-92,26,-79,a,b)
   sleeve(g,11,-105,26,-79,jacket)
   g.save();g.translate(0,drop)
   path(null,'M19 -130Q30 -128 30 -109',ink,6.4)
   path(null,'M19 -130Q30 -128 30 -109','#bd601c',4.4)
   path(null,'M19 -131Q30 -129 30 -110','#ffc85e',1.5)
   line(ink,5,20,-130,26,-127)
   line('#f9dbae',1,24,-130,28,-126)
   g.save()
   g.translate(30,-109);g.rotate(angle);g.scale(.91,.78)
   g.drawImage(tenor??=horn(),-21,-15)
   g.restore()
   g.restore()
   hand(g,a,b,1.58,1,note<0?3:[7,7,7,7,6,4,4,0][note])
   arm(g,-3,-98,6,-76,c,d)
   sleeve(g,-5,-105,6,-76,jacket)
   hand(g,c,d,1.35,1,note<0?1:[7,6,4,0,0,0,0,0][note])
  }
 }
 // Seen from behind, the upper arms hide the near end of each forearm.
 // The hands reach over the keys from under the shirt sleeves. At the
 // lower stations they angle down onto the drum pads or valve controls.
 const wrists=new WeakMap()
 function stationed(g,m,jacket,cel){
  const {kind}=m
  const pad=kind==='beat',organ=kind==='organ',piano=kind==='piano'
  const now=performance.now()
  if(!wrists.has(m))wrists.set(m,[-1,1].map(()=>({x:.5,target:.5,last:0,time:now-80})))
  g.save()
  if(piano)g.translate(0,-18)
  for(const side of [-1,1]){
   const count=pad||organ?8:17
   const index=side<0?0:1,h=wrists.get(m)[index]
   const note=m.manual?.[index]??m.note
   if(h.note!==note){h.note=note;h.pressed=now}
   const attack=m.manual?Math.max(0,1-(now-h.pressed)/210):m.attack
   const active=note>=0&&(!pad||attack>0)&&side===(note<count/2?-1:1)
   // Keep a hand over its last key while the other answers. The fingers
   // respond immediately but the wrist travels and returns more gently.
   if(active){
    h.target=side*((note+.5)*2/count-1)
    h.last=now
   }
   const resting=now-h.last>380
   h.x+=((resting?.5:h.target)-h.x)*(1-Math.exp((h.time-now)/(resting?105:26)))
   h.time=now
   const dip=active?round(2*attack):0
   const reach=round((h.x-.5)*12)
   // The upright is centered on the bench. The desk keys lie a little
   // left of center. The right hand rests closer to the upper keys.
   const x=(organ?28:pad?27:piano?31:30)+reach+(kind==='keys'?-2:1)*side
   const y=(pad?-47:organ?-82:piano?-106:-98)+(side>0?1:0)+dip
   g.save();g.scale(side,1)
   const d=organ?11:0
   if(pad)arm(g,20,-97,24,-75,x,y)
   else{
    const elbow=26+round(reach*.24)
    arm(g,elbow,-83+d,x,y);arm(g,19,-98,elbow-2,-82+d)
   }
   // Thumb toward the middle, three fingers curved over the naturals.
   // Only the striking finger straightens through the key travel.
   const curl=organ?3:round(reach*.3)-(pad?0:1),strike=active?round(h.target*2)-1:9
   const key=['over',pad,curl,strike].join()
   if(!hands.has(key))hands.set(key,Sprites.crisp(32,32,q=>{
    const {path,line}=paint(q)
    q.lineCap=q.lineJoin='round'
    q.translate(16,16);if(pad)q.scale(1,-1)
    path(skin,'M-3.5 2Q-5 0 '+(curl-6)+' -3q-1 -3 2 -3q6 -5 9 0L4 1',ink,1.4)
    for(let i=-1;i<=1;i++){
     const finger=curl+i*2.8,top=-7+Math.abs(i)-(i===strike?2:0)
     line('#6f331f',3.2,finger,-5,finger,top)
     line(i?skin:light,2,finger,-4,finger,top)
    }
    line('#ffc688',1,-1,-1,curl-1,-4)
   }))
   g.drawImage(hands.get(key),x-16,y-16)
   g.restore()
  }
  // Borrow the player's own shirt hems or turned-up cuffs. Their upper
  // seam and folds meet exactly the original shoulder and hood.
  g.beginPath()
  g.rect(-33,-111,66,jacket?30:18)
  g.clip()
  const scale=1.3*SceneRaster.scale
  g.scale(scale,scale)
  cel(8)
  g.restore()
 }
 let shaded
 function bench(g,cel){
  const {path,ramp,dot}=paint(g)
  // The top of the cushion takes the weight. Leave its entire front
  // rail visible in front of the legs, with heels beneath the bench.
  dot('#39152999',0,-82,27,4)
  path(ramp(0,-91,0,-78,'#423023','#624526','#291e1c'),
   'M-16 -94Q-23 -83 -17 -81Q0 -76 17 -81Q23 -83 16 -94Z',ink)
  path(null,'M0 -88V-80','#33211e',1)
  // His own legs and feet, darker toward the seat above them.
  g.save()
  g.beginPath();g.rect(-40,-58,80,40);g.clip()
  g.save()
  g.translate(0,-22);g.scale(1.3*SceneRaster.scale,1.3*SceneRaster.scale);cel(8)
  g.restore()
  // The actor has a canvas to itself, so only the legs are here to dim.
  shaded??=Object.assign(document.createElement('canvas'),{width:80,height:40})
  const q=shaded.getContext('2d'),{e,f}=g.getTransform(),from=[g.canvas,round(e)-40,round(f)-58,80,40,0,0,80,40]
  q.globalCompositeOperation='copy';q.drawImage(...from)
  const dim=q.createLinearGradient(0,0,0,38)
  dim.addColorStop(0,'#553a40');dim.addColorStop(1,'#a87e74')
  q.globalCompositeOperation='multiply';q.fillStyle=dim;q.fillRect(0,0,80,40)
  q.globalCompositeOperation='destination-in';q.drawImage(...from)
  g.drawImage(shaded,-40,-58)
  g.globalCompositeOperation='destination-over'
  for(const i of [-1,1])dot('#150e21bb',13*i,-23,13,3)
  g.restore()
 }
 // Feet tucked under the low table. The drum machine rests on both
 // thighs with the strip of step buttons nearest the player.
 function lap(g,m,jacket,cel){
  const {dot,path,line,ramp}=paint(g)
  g.lineCap=g.lineJoin='round'
  dot('#230d1e8c',0,-31,37,8)
  dot('#240e219c',0,-29,27,4)
  for(const sign of [-1,1]){
   g.save()
   g.scale(sign,1)
   path(ramp(10,0,26,0,burn,skin,'#eb9961','#a44a32'),
     'M7 -21L26 -24Q29 -8 25 0L21 19L12 21Q13 8 10 2L9 -10Z',ink,1.8)
   path('#61294855','M9 -17H25L24 -6L14 -9L11 -2Z')
   path(ramp(7,0,28,0,'#30221e','#735135','#523520','#321e1d'),
     'M0 -47L19 -45L27 -27L27 -17Q17 -12 7 -17L0 -27Z',ink,1.6)
   path('#886544','M6 -21L27 -22L27 -16Q19 -12 7 -16Z',ink,1.5)
   line('#be925e',1,9,-20,24,-21)
   g.restore()
  }
  g.save()
  // A little forward lean over the pads, with the full shoulders and neck.
  g.translate(0,16)
  g.clip(torso)
  g.beginPath();g.rect(-60,-202,120,143);g.clip()
  g.scale(1.3*SceneRaster.scale,1.3*SceneRaster.scale)
  cel(4)
  g.restore()
  g.drawImage(m.machine(),-59,-68)
  for(const sign of [-1,1]){
   g.save()
   g.scale(sign,1)
   const h=m.hands[sign===1?0:1]
   const x=round(h.x),down=h.press,y=-53+round(3*down)
   const ex=26+round((x-21)*.28),ey=-68+round(down)
   line('#28131d66',10,ex,ey+6,x,y+6)
   arm(g,16,-90,ex,ey,x,y)
   sleeve(g,16,-92,ex,ey,jacket)
   // The palm rests behind the index, the other fingers stay curled.
   const press=round(3*down),key='pads'+press
   if(!hands.has(key))hands.set(key,Sprites.crisp(24,24,q=>{
    const {path,line}=paint(q)
    q.lineCap=q.lineJoin='round';q.translate(12,12)
    path(skin,'M-4 -5Q1 -8 5 -4L6 1L3 5L-3 4L-7 1Z',ink,1.4)
    for(let i=1;i>=-1;i--){
     const y=i<0?3+press:4-i*1.5
     line('#693123',4,i*3,0,i*3-1,y)
     line(i<1?light:skin,2.5,i*3,-1,i*3-1,y)
    }
   }))
   g.drawImage(hands.get(key),x-12,y-12)
   g.restore()
  }
 }
 // The lower hand braces the case while the other plays a pad. On
 // the way upstairs both hands curl around the maple cheeks.
 function carryBeat(g,m,opt,side,back,cel){
  const {path,line,ramp}=paint(g),jacket=opt.jacket
  const y=-78+round(11*(m.pack||0)),box=m.box()
  if(side){
   shorts(g,cel,opt.pose==='walk')
   chest(g,jacket)
   arm(g,9,-95,24,y+6)
   g.drawImage(box,10,y-17,53,37)
   arm(g,-7,-101,7,y-2)
   sleeve(g,-5,-105,7,y-2,jacket)
   arm(g,7,y-2,36,y+11)
   hand(g,36,y+11,.53,1,1)
   return
  }
  if(back){
   g.save();g.clip(new Path2D('M-60 -105H-14V-43H-60Z M14 -105H60V-43H14Z'))
   g.drawImage(box,-59,y-28);g.restore()
  }
  for(const i of [-1,1]){
   arm(g,18*i,-97,30*i,-77)
   sleeve(g,17*i,-106,30*i,-77,jacket)
   arm(g,30*i,-77,43*i,y+9)
  }
  if(!back)g.drawImage(box,-59,y-28)
  const active=(m.note??-1)>=0&&m.attack>0
  for(const i of [-1,1]){
   const tap=active&&(m.note<4?1:-1)===i
   const x=tap?round(35-m.note*10):i*44
   const wrist=tap?y-5-round((1-m.attack)*5):y+7
   if(tap)arm(g,30*i,-77,x,wrist)
   hand(g,x,wrist,tap?0:-i*.5,1,tap?2:3)
  }
 }
 const torso=new Path2D('M-80 -195H80V-110H18L15 -98V-76L17 -69V-55L20 -50H80V8H-80V-50H-20L-17 -55V-69L-15 -76V-98L-18 -110H-80Z')
 function draw(g,m,opt,cel){
  const walk=m.portable&&opt.pose==='walk',side=m.portable&&(opt.dir==='left'||opt.dir==='right'),back=m.portable&&opt.dir==='up'
  const front=m.kind==='guitar'||m.kind==='sax'||!!m.box,piano=m.kind==='piano'
  const {e,f}=g.getTransform()
  g.save()
  g.setTransform(side&&opt.dir==='left'?-1:1,0,0,1,round(e),round(f))
  if(m.machine){
   lap(g,m,opt.jacket,cel)
   g.restore()
   return
  }
  if(piano)bench(g,cel)
  if(!front){
   g.lineCap=g.lineJoin='round'
   stationed(g,m,opt.jacket,cel)
  }
  g.save()
  if(piano){
   g.translate(0,-18)
   g.beginPath();g.rect(-72,-200,144,133);g.clip()
  }
  // Clip out the relaxed hands and sleeves. Keep the shorts, including
  // the rolled hems, where the standing hands normally overlap them.
  g.clip(torso)
  if(walk){
   // From the front and back the shorts come whole, down to the hem.
   const hem=(opt.jacket?25.8:26.6)*1.3*SceneRaster.scale
   g.beginPath();g.rect(-80,-202,160,side?136:202-hem);g.clip()
  }
  g.scale(1.3*SceneRaster.scale,1.3*SceneRaster.scale)
  cel(side?0:front&&!back?4:8)
  g.restore()
  g.lineCap='round';g.lineJoin='round'
  const {line}=paint(g)
  for(const i of [-1,1]){
   if(!side)line(ink,1.5,i*15,piano?-114:-96,i*15,piano?-91:-74)
   if(!piano&&!side){
    line(ink,2.1,i*16,-73,i*16,-52)
    line('#4a3422',1.5,i*14,-69,i*14,-52)
   }
  }
  if(m.box)carryBeat(g,m,opt,side,back,cel)
  else if(side||back)walkingArms(g,m,opt,side,cel)
  else if(m.kind==='guitar')strings(g,m,opt.jacket)
  else if(m.kind==='sax')wind(g,m,opt.jacket)
  g.restore()
 }
 return {draw}
})()
