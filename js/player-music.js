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

 // Upper arm in local coordinates, shoulder to rolled hem.
 function sleeve(g,x,y,u,v,jacket){
  const {path,ramp,line}=paint(g)
  g.save()
  g.translate(x,y);g.rotate(Math.atan2(x-u,v-y))
  const h=Math.hypot(u-x,v-y)*(jacket?.92:.76)
  g.scale(1,h/23)
  const cloth=jacket?['#242219','#555632','#484723','#27241f']:['#242330','#4e4e69','#42415b','#282639']
  path(ramp(-8,0,7,0,...cloth),'M-6 1Q-6 -8 0 -8Q7 -7 7 3L8 20Q1 23 -7 20L-6 15L-7 11Z',ink,1.4)
  path('#120f2947','M6 2L3 13L-3 16L6 15L7 19L3 20Z')
  path('#ede6a71a','M-5 4Q-5 -2 -2 -5L1 -6L-3 3L-4 11Z')
  line('#20142955',1,-5,12,1,13)
  if(jacket){
   path(ramp(-8,0,7,0,...cloth),'M-8 14Q0 16 8 14L9 22Q0 25 -9 22Z',ink)
   path(null,'M-6 16Q-1 18 6 16','#796e3d',1)
   line('#23161e',1,-5,21,4,20)
  }else path(null,'M-7 19Q0 21 7 19','#676487',.88)
  g.restore()
 }
 function arm(g,x,y,u,v){
  const {path,ramp}=paint(g)
  const w=Math.hypot(u-x,v-y)
  g.save()
  g.translate(x,y);g.rotate(Math.atan2(v-y,u-x))
  path(ramp(0,-5,0,5,light,skin,'#ed9a65',burn),
   'M0 -5Q'+(w*.48)+' -5.5 '+w+' -3.5V3Q'+(w*.55)+' 5.5 0 5Q-5 5 -5 0Q-5 -5 0 -5Z',ink,1.45)
  path('#ffc38366','M-3 -1Q-2 -4 2 -4L7 -3L3 -2Z')
  g.restore()
 }
 // Cover the end of the wrist and clasp the strings. A press shifts
 // only the curled fingertips, not the whole hand.
 function hand(g,x,y,angle,flip,n){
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
 function strings(g,m,jacket){
  const {line,path,dot}=paint(g)
  const {chord=0,attack=0,note=-1}=m
  const fret=44+([3,1,0,-1,2,0][chord]||0)
  const x=-4+round(cos(slant)*fret),y=-73+round(sin(slant)*fret)
  // Leather sling over the left shoulder. The thumb curls behind the neck.
  path('#683420','M12 -116L19 -114L9 -79L3 -81Z',ink)
  line('#bb8c5c',1,14,-113,6,-85)
  arm(g,22,-90,26,-71)
  arm(g,26,-71,x,y+7)
  sleeve(g,17,-106,26,-74,jacket)
  path(skin,'M'+(x-4)+' '+(y+5)+'v-9q0 -6 5 -3l4 13Z',ink)
  arm(g,-29,-98,-38,-90)
  sleeve(g,-16,-106,-38,-91,jacket)
  g.drawImage(parlor??=guitar(),-62,-129)
  hand(g,x,y+6,slant,1,[6,3,5,4,7,6][chord])
  // Strikes follow the string order. Ease back to the edge of the
  // sound hole when the damping hand relaxes.
  const pick=round(((note>=0?note-2.5:0)*2.5+(m.up?-3:3))*attack-4*(1-attack))
  const rx=-14-round(pick*.36),ry=-74+pick
  line('#37102261',10,-38,-87,rx,ry+3)
  arm(g,-38,-91,rx,ry)
  path('#e89e69','M-41 -92L-35 -96L-32 -93L-36 -88L-40 -88Z')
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
  arm(g,22,-94,29,-82)
  arm(g,-21,-94,-27,-78)
  sleeve(g,18,-106,29,-81,jacket)
  sleeve(g,-18,-106,-27,-78,jacket)
  arm(g,29,-82,a,b)
  arm(g,-27,-78,c,d)
  path(skin,'M-32 -80L-24 -78L-23 -75L-29 -76Z')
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
    arm(g,-27,-72,x,-81)
    hand(g,x,-81,-slant,1,grip)
    arm(g,-27,-72,-20,-97)
    const elbow=-88+round(pick*.21)
    arm(g,36,elbow,30,elbow-6)
    arm(g,36,elbow,19,-97)
    dot(skin,36,elbow,4.5,4)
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
     arm(g,x,y,i*16,y-3)
     arm(g,x,y,i*17,-99)
     dot(skin,x,y,4,4)
     sleeve(g,i*17,-106,x,y,jacket)
    }
   }
   return
  }
  // Cover the relaxed forearm in the original side cel with the fold
  // of the shirt beneath it. Keep the painted hood and trouser hems.
  const cloth=jacket?['#272119','#50512a','#393b1e']:['#212034','#494962','#373749']
  shorts(g,cel,opt.pose==='walk')
  path(ramp(-15,0,14,0,...cloth),'M-14 -101Q-12 -107 -3 -107L11 -100L13 -68Q0 -65 -14 -68Z',ink,1.5)
  path('#17112142','M-11 -88L3 -73L12 -76L12 -69L-11 -69Z')
  if(strings){
   path('#673822','M4 -114L9 -112L19 -80L14 -75Z',ink)
   line('#ce9962',1,7,-111,16,-83)
   const fret=60+round(([3,1,0,-1,2,0][chord]||0)*.6)
   arm(g,13,-96,35,-77)
   arm(g,35,-77,fret,-85)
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
   arm(g,-7,-101,1,-83)
   arm(g,1,-83,x,y)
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
   arm(g,12,-92,26,-79)
   arm(g,26,-79,a,b)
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
   arm(g,-3,-98,6,-76)
   arm(g,6,-76,c,d)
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
  const {path,line,ramp}=paint(g)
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
   const x=(organ?32:pad?27:piano?31:30)+reach+(kind==='keys'?-2:1)*side
   const y=(pad?-47:organ?-82:piano?-106:-98)+(side>0?1:0)+dip
   g.save();g.scale(side,1)
   const outer=ramp(16,-86,29,-91,'#804027','#c77342',skin,'#db8858')
   if(pad){
    path(outer,'M16 -97Q16 -85 19 -77Q19 -67 '+(x-4)+' '+y+'h8Q31 -70 28 -78L25 -97Z',ink)
    path('#8439237a','M23 -77L27 -76L24 -73Z')
    path('#fdb067','M27 -76L28 -70L28 -66L26 -71Z')
   }else{
    // Curve the outline continuously around the point of the elbow.
    const d=organ?6:0,elbow=25+round(reach*.24)
    path(ramp(elbow,-78,x,y,'#973e23','#d3814c',skin,'#ffa768'),
     'M16 -97Q17 -86 20 '+(-81+d)+'Q'+elbow+' '+(-75+d)+' '+(elbow+5)+' '+(-81+d)+
     'Q'+(x+5)+' '+(-88+d)+' '+(x+4)+' '+y+'h-8L'+elbow+' '+(-89+d)+'L23 -98Z',ink)
    path(outer,'M16 -97Q17 -86 20 '+(-81+d)+'Q'+(elbow-1)+' '+(-77+d)+' '+(elbow+4)+' '+(-82+d)+
     'Q'+(elbow+1)+' '+(-85+d)+' 23 -98Z')
    path(null,'M24 -92Q'+(elbow+1)+' '+(-85+d)+' '+(elbow+4)+' '+(-82+d),'#8f482f',1.1)
    line('#f9a568',1.25,21,-85,23,-82+d)
   }
   // Thumb toward the middle, three fingers curved over the naturals.
   // Only the striking finger straightens through the key travel.
   g.translate(x,y)
   if(pad)g.scale(1,-1)
   const curl=organ?3:round(reach*.3)-(pad?0:1)
   const tone=ramp(-6,0,6,0,'#a65132','#e6945f',light,'#cd764d')
   path(tone,'M-3.5 2Q-5 0 '+(curl-6)+' -3q-1 -3 2 -3q6 -5 9 0L4 1',ink,1.4)
   line('#ef9b60',2.25,-3,0,3,0)
   for(let i=-1;i<=1;i++){
    const finger=curl+i*2.8
    const depth=active&&i===round(h.target*2)-1?2:0
    const top=-7+Math.abs(i)-depth
    line('#6f331f',3.2,finger,-5,finger,top)
    line(i?skin:light,2,finger,-4,finger,top)
   }
   line('#ffc688',1,-1,-1,curl-1,-4)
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
 function bench(g){
  const {path,ramp,line,dot}=paint(g)
  // The top of the cushion takes the weight. Leave its entire front
  // rail visible in front of the legs, with heels beneath the bench.
  dot('#39152999',0,-82,27,4)
  path(ramp(0,-91,0,-78,'#423023','#624526','#291e1c'),
   'M-16 -94Q-23 -83 -17 -81Q0 -76 17 -81Q23 -83 16 -94Z',ink)
  path(null,'M0 -88V-80','#33211e',1)
  for(const i of [-1,1]){
   g.save()
   g.scale(i,1)
   dot('#150e21bb',13,-23,13,3)
   path(ramp(0,-60,0,-24,'#482521','#81452e','#b06c48'),
    'M6 -58H21Q20 -48 18 -43L17 -33L22 -29Q25 -24 19 -24H9Q5 -25 7 -31L9 -35L7 -46Z',ink)
   path('#602c2090','M7 -57H15L12 -36L8 -28L10 -36Z')
   line('#db8653',1,16,-35,17,-30)
   line('#7b3c30',1,14,-28,20,-28)
   g.restore()
  }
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
   // One contour around the bent elbow. The sleeve overlaps the
   // upper arm and the open wrist disappears under the palm.
   line('#28131d66',10,ex,ey+6,x,y+6)
   path(ramp(ex-6,ey,ex+5,ey-2,burn,'#da8353',skin,light),
    'M15 -84Q'+(ex-5)+' '+(ey-6)+' '+(ex-5)+' '+ey+
    'Q'+(ex-5)+' '+(ey+5)+' '+(x-3.5)+' '+y+
    'h7Q'+(ex+5)+' '+(ey+4)+' '+(ex+5)+' '+ey+
    'Q'+(ex+5)+' '+(ey-4)+' 24 -87Z',ink,1.45)
   path('#ffd18a6b','M'+ex+' '+ey+'l2 -4l2 4l-1 4Z')
   sleeve(g,16,-92,ex,ey,jacket)
   // The palm rests behind the index, the other fingers stay curled.
   g.translate(x,y)
   path(ramp(-5,0,5,0,burn,skin,light,skin),'M-4 -5Q1 -8 5 -4L6 1L3 5L-3 4L-7 1Z',ink,1.4)
   for(let i=1;i>=-1;i--){
    const y=i<0?3+round(3*down):4-i*1.5
    line('#693123',4,i*3,0,i*3-1,y)
    line(i<1?light:skin,2.5,i*3,-1,i*3-1,y)
   }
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
   path(ramp(-12,0,13,0,...(jacket?['#322617','#555632','#34351d']:['#232334','#494962','#373749'])),
    'M-14 -101L-3 -107L11 -100L12 -67H-14Z',ink)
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
  if(piano)bench(g)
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
