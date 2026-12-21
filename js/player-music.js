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
  const angle=.23+.023*round(pressure*3)
  const point=(x,y)=>[round(7+x*cos(angle)-y*.78*sin(angle)),round(-109+y*.78*cos(angle)+x*sin(angle))]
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
  hand(g,a,b,-1.32,1,note<0?3:[7,7,7,7,6,4,4,0][note])
  hand(g,c,d,-1.32,-1,note<0?1:[7,6,4,0,0,0,0,0][note])
 }
 // Seen from behind, the wrists sit at a different depth for each
 // keyboard. The 808 is upright beneath the layout, flat on the coffee
 // table. The hands reach higher on the keys than on the pipe valves.
 function stationed(g,m,jacket){
  const {note,attack,kind}=m
  const pad=kind==='beat',piano=kind==='piano'
  const contact=pad?(m.room==='basement'?-50:-81):piano?-123:kind==='keys'?-98:-87
  const {line,dot}=paint(g)
  for(const dir of [-1,1]){
   const active=note>=0&&dir===(note>=(piano||kind==='keys'?8:4)?1:-1)
   const strike=active?round(attack*3):0
   const key=active?round(4*note/(pad?7:piano||kind==='keys'?16:8)):2
   const low=contact>-70
   const x=dir*(low?30:34)+key*2-4,y=contact-3+strike
   const elbow=dir*(low?31:38+strike)
   const bend=low?-76:piano?-101:-80
   arm(g,dir*24,piano?-118:-99,elbow,bend)
   arm(g,elbow,bend,x,y+3)
   dot(ink,x,y,5.3,5)
   dot(skin,x,y,4,4.6)
   const curl=low?1:-1
   for(let i=-1;i<=1;i++){
    const top=y+curl*(6-Math.abs(i)-strike)
    line('#5c291e',3.7,x+3*i,y+curl,x+3*i,top)
    line(i===dir?skin:light,2.4,x+3*i,y+curl,x+3*i,top)
   }
   sleeve(g,dir*17,piano?-124:-106,elbow,bend,jacket)
  }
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
 const torso=new Path2D('M-80 -195H80V-110H18L15 -98V-76L17 -69V-55L20 -50H80V8H-80V-50H-20L-17 -55V-69L-15 -76V-98L-18 -110H-80Z')
 function draw(g,m,opt,cel){
  const front=m.kind==='guitar'||m.kind==='sax',piano=m.kind==='piano'
  const {e,f}=g.getTransform()
  g.save()
  g.setTransform(1,0,0,1,round(e),round(f))
  if(piano)bench(g)
  g.save()
  if(piano){
   g.translate(0,-18)
   g.beginPath();g.rect(-72,-200,144,133);g.clip()
  }
  // Clip out the relaxed hands and sleeves. Keep the shorts, including
  // the rolled hems, where the standing hands normally overlap them.
  g.clip(torso)
  g.scale(1.3*SceneRaster.scale,1.3*SceneRaster.scale)
  cel(front?4:8)
  g.restore()
  g.lineCap='round';g.lineJoin='round'
  const {line}=paint(g)
  for(const i of [-1,1]){
   line(ink,1.5,i*15,piano?-114:-96,i*15,piano?-91:-74)
   if(!piano){
    line(ink,2.1,i*16,-73,i*16,-52)
    line('#4a3422',1.5,i*14,-69,i*14,-52)
   }
  }
  if(m.kind==='guitar')strings(g,m,opt.jacket)
  else if(m.kind==='sax')wind(g,m,opt.jacket)
  else stationed(g,m,opt.jacket)
  g.restore()
 }
 return {draw}
})()
