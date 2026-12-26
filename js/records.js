/* Cedar FM  •  the little record collection
   Each print serves as the full slipcase, carried sleeve and spinning center label. */
(() => {
'use strict'
// IDs are also used in old saves. Keep the cue length with each sleeve
// so a record always plays the same side wherever it gets carried.
const albums={
 ridge:{title:'Ridgeline',description:'Fingerpicked guitar and bass',color:'#b1d6ab',crop:[20,4,120],art:ridge,file:'ridgeline',seconds:40},
 switchback:{title:'Switchback',description:'Acoustic guitar and pedal steel',color:'#ffc267',crop:[19,38,122],art:switchback,seconds:48},
 orchard:{title:'Orchard',description:'A folk waltz for piano and cello',color:'#d6e4a4',crop:[18,3,124],art:orchard,seconds:54},
 cup:{title:'Half a Cup',description:'Coffeehouse',color:'#f77943',crop:[26,40,108],art:cup,file:'vinyl',seconds:36},
 marmalade:{title:'Marmalade',description:'Bossa nova with guitar and flute',color:'#fc9338',crop:[22,6,116],art:marmalade,seconds:48},
 afterhours:{title:'After Hours',description:'Late-night jazz quartet',color:'#fbd16b',crop:[18,31,124],art:afterhours,seconds:48},
 tide:{title:'Low Tide',description:'Electric keys and drums',color:'#ce91d3',crop:[15,29,130],art:tide,file:'low-tide',seconds:40},
 nightbus:{title:'Night Bus',description:'City pop',color:'#f27a99',crop:[18,2,124],art:nightbus,seconds:56},
 aurora:{title:'Aurora',description:'Ambient electronics',color:'#61eaca',crop:[18,30,124],art:aurora,seconds:52},
 secondsun:{title:'Second Sun',description:'Electric piano and a mellow horn',color:'#f77b43',crop:[18,6,124],art:secondsun,seconds:48},
 firline:{title:'Fir Line',description:'A chamber waltz in six',color:'#87d5ab',crop:[21,25,118],art:firline,seconds:40},
 rings:{title:'Rings',description:'Flute and tape delay',color:'#e8bc61',crop:[22,5,116],art:rings,seconds:44}
}
const starters=new Set(['ridge','aurora'])
const earlierStarters=new Set(['orchard','cup','secondsun','firline'])
let cuts=[]
const owned=(s,id)=>!!albums[id]?.custom||starters.has(id)||!!s.discover?.originalPressings||
 (s.discover?.starterRecords===6&&earlierStarters.has(id))||
 Object.hasOwn(s.discover?.sleeves||{},id)||s.recordHand===id||s.recordLoaded===id
// Keep familiar sleeves in place as the library grows. The save already
// remembers discoveries in the order their liner notes were picked up.
function collection(s){
 const ids=new Set(starters)
 if(s.discover.starterRecords===6)for(const id of earlierStarters)ids.add(id)
 for(const id of Object.keys(s.discover.sleeves||{}))if(albums[id]&&!albums[id].custom)ids.add(id)
 for(const id of Object.keys(albums))if(!albums[id].custom&&owned(s,id))ids.add(id)
 // Leave the two familiar jackets in place, with the newest handmade
 // sleeve beside them. Older cuts are filed together behind the finds.
 const regular=[...ids]
 return cuts.length?[...regular.slice(0,2),cuts[0],...regular.slice(2),...cuts.slice(1)]:regular
}
// A sleeve can travel between indoor rooms. Elsewhere it belongs back
// on the hi-fi shelf. Never touch the record playing on the turntable.
function reshelve(s,atShelf=false){
 // If a browser clears its audio store but keeps the house save, leave
 // neither a phantom record on the platter nor an occupied hand.
 let repaired=false
 // A slow or unavailable audio store is not evidence that a cut was deleted.
 const pending=id=>id?.startsWith?.('cut-')&&window.Pressing?.catalogReady===false
 if(s.recordLoaded&&!pending(s.recordLoaded)&&!Object.hasOwn(albums,s.recordLoaded)){
  s.recordLoaded=null;repaired=true
  if(s.source==='vinyl')s.source='off'
 }
 const id=s.recordHand
 if(!id||pending(id)||!atShelf&&Object.hasOwn(albums,id)&&['bed','kitchen','music','basement','gameroom'].includes(s.room))return repaired
 s.recordHand=null
 // Recover incomplete old saves where the hand was the only inventory.
 if(albums[id]&&!owned(s,id))(s.discover.sleeves??={})[id]=s.day
 return true
}
const title=id=>albums[id]?.title||''
const prints=Object.create(null)
function refresh(){
 const entries=window.Pressing?.list()||[]
 const next=entries.filter(r=>r.id?.startsWith('cut-')).map(r=>r.id)
 const live=new Set(next)
 for(const id of cuts)if(!live.has(id)){delete prints[id];delete albums[id]}
 cuts=next
 for(const [i,record] of entries.entries()){
  const id=record.id
  if(!live.has(id))continue
  const old=albums[id]?.record
  if(old&&(old.photo!==record.photo||old.title!==record.title))delete prints[id]
  albums[id]={custom:true,record,title:record.title,serial:record.number||entries.length-i,description:record.room==='music'?'Hand cut in the music room':'Hand cut on the Night Line',
   seconds:record.duration,color:'#f3c264',crop:[31,17,98]}
 }
}
const square=(w,h=w)=>{
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
function brushes(c){
 const g=c.getContext('2d')
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function poly(points,col){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.closePath();g.fillStyle=col;g.fill()
 }
 function disk(x,y,r,col,ry=r){
  g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.fillStyle=col;g.fill()
 }
 function stroke(points,col,w=1){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function grad(y1,y2,...colors){
  const fill=g.createLinearGradient(0,y1,0,y2)
  colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col))
  return fill
 }
 return {rect,disk,poly,stroke,grad,g}
}
// A tiny display face shared by the jackets.
const letters={
 A:'0e11111f111111',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0f10101711110e',H:'1111111f111111',I:'1f04040404041f',L:'1010101010101f',N:'11191515151311',
 O:'0e11111111110e',P:'1e11111e101010',R:'1e11111e141211',T:'1f040404040404',U:'1111111111110e',
 B:'1e11111e11111e',K:'11121418141211',M:'111b1515111111',S:'0f10100e01011e',
 W:'1111111515150a',' ':'00000000000000'
}
function lettering(c,id,y,color){
 const {rect}=brushes(c),word=title(id).toUpperCase(),sp=word.length>9?3:4
 const width=[...word].reduce((sum,ch)=>sum+(ch===' '?5:10)+sp,-sp)
 let x=Math.round(80-width/2)
 for(const ch of word){
  for(let j=0;j<7;j++){
   const mask=parseInt(letters[ch].slice(j*2,j*2+2),16)
   for(let i=0;i<5;i++)if(mask&(16>>i))rect(x+i*2,y+j*2,2,2,color)
  }
  x+=ch===' '?5+sp:10+sp
 }
}
function cup(c){
 const {rect,disk,poly,stroke}=brushes(c),navy='#203148',ivory='#ffe9bd'
 rect(0,0,160,160,ivory)
 rect(12,10,136,1,navy)
 lettering(c,'cup',17,navy)
 rect(12,37,136,1,navy)
 disk(80,89,45,'#f26837')
 // Ceramic cup, with the side of its handle disappearing behind the bowl.
 rect(0,103,160,57,'#eeae69')
 poly([25,118,91,127,64,160,0,160,0,136],navy)
 disk(80,120,56,'#bf4c2b',14);disk(80,118,56,ivory,12);disk(80,117,44,'#e78a43',8)
 disk(112,96,15,navy,13);disk(112,96,10,'#f26837',8)
 rect(46,87,67,15,navy);disk(79.5,100,33.5,navy,22)
 rect(47,94,65,8,'#2c4c64')
 disk(79,88,34,ivory,8);disk(79,89,30,'#7d3b25',5);disk(79,90,27,'#412037',4)
 stroke([53,98,55,107,61,112],'#9cbaa5',2)
 for(const dx of [-6,6])stroke([80+dx,80,85+dx,74,85+dx,69,77+dx,62,79+dx,55,84+dx,51],ivory,3)
 for(let j=0;j<4;j++)rect(124+j*5,141,3,8,navy)
}
function ridge(c){
 const {rect,disk,poly,stroke}=brushes(c),rng=random(107)
 rect(0,0,160,160,'#7db59e');disk(54,45,26,'#ffe990')
 for(const [x,y] of [[91,19],[9,34],[126,38],[59,15]]){
  for(let i=0;i<9;i++)rect(x+i*4,y+Math.floor(rng()*3),9,2,'#f4ebbd')
 }
 for(let layer=0;layer<4;layer++){
  const color=['#5e9785','#316b6c','#22465a','#17283a'][layer]
  for(let i=0;i<160;i++){
   const y=56+layer*18+Math.sin(.055*i+layer*2.1)*11+Math.cos(.095*i+layer)*4+rng()*3
   rect(i,y,1,160,color)
   if(layer&&rng()<.3){
    const h=(2+layer*2)*(.5+rng()*1.4)
    for(let k=0;k<3;k++)poly([i,y-h+k*h*.22,i-h*.19,y-h*.43+k*h*.25,i+h*.19,y-h*.43+k*h*.25],color)
   }
  }
 }
 // The relay on the far side of the valley.
 for(let i=0;i<10;i++){
  const y=24+i*5,a=2+i*.84,b=a+.84,col=i%4<2?'#cb5031':'#fff1be'
  for(const dir of [-1,1])stroke([109+a*dir,y,109+b*dir,y+5,109-a*dir,y],col,1.3)
 }
 rect(108,11,2,14,'#c9482d');rect(102,31,14,2,'#fbcb86')
 for(let i=0;i<3;i++){rect(30+i*16,80,15,5,'#f7e9bc');rect(31+i*16,82,13,1,'#df6130')}
 rect(26,85,57,1,'#17283a')
 for(let x=37;x<80;x+=11)rect(x,85,1,10,'#17283a')
 rect(0,122,160,38,'#17283a')
 lettering(c,'ridge',128,'#ffde91')
 rect(19,149,122,1,'#669c86')
}
function tide(c){
 const {rect,poly,disk,grad}=brushes(c),rng=random(1)
 rect(0,0,160,160,grad(0,101,'#201941','#4f457d','#e1808d'))
 for(let i=0;i<84;i++)rect(rng()*158,rng()*72,1,1,'#f7d4c9')
 disk(99,73,32,'#ffb28d')
 for(let i=0;i<6;i++)rect(65,77+i*5,70,1+i*.27,'#ba657d')
 rect(0,98,160,62,grad(98,160,'#4d4586','#171e49'))
 for(let i=0;i<350;i++){
  const y=rng()*62,x=rng()*160
  const col=Math.abs(x-99)<18-y*.12?(i%3?'#f39b84':'#f4d4ba'):(i%3?'#626097':'#2f3662')
  rect(x,y+98,Math.floor(rng()*10),1,col)
 }
 const navy='#141935'
 poly([0,80,5,77,14,80,23,84,35,80,47,84,57,103,78,107,77,110,37,108,24,118,0,115],navy)
 poly([0,129,17,121,34,124,51,135,66,139,78,154,112,155,121,148,150,142,160,125,160,160,0,160],navy)
 poly([30,84,35,53,40,53,45,84],navy)
 rect(35,47,5,7,'#ffe7ae');rect(32,52,11,2,navy);rect(32,46,11,2,navy)
 poly([33,46,37,42,42,46],navy)
 poly([40,49,156,36,156,54,40,51],'#ffe2a149')
 lettering(c,'tide',13,'#ffd9ab')
}
// The guitar shelf. A mountain road and a little bluebird in the fruit trees.
function switchback(c){
 const {rect,disk,poly,stroke,g}=brushes(c),ink='#233441',cream='#ffe4a2',red='#bf4628'
 rect(0,0,160,160,cream)
 lettering(c,'switchback',10,ink)
 for(const [n,col] of [ink,red,'#ff9839'].entries())rect(0,31+n*2,160,2,col)
 rect(0,37,160,80,'#f49b45');disk(100,62,21,'#fff2b9')
 for(const [x,y,w] of [[0,45,57],[33,43,25],[69,57,23],[83,55,10],[112,47,55],[118,45,9]])rect(x,y,w,2,cream)
 poly([0,70,24,55,28,55,49,73,68,72,77,64,82,63,93,71,113,71,138,59,160,60,160,113,0,113],'#dc6031')
 poly([0,55,10,56,13,65,21,66,24,53,32,52,36,62,40,63,45,78,81,86,160,79,160,147,0,147],red)
 poly([0,59,19,75,23,78,25,63,32,52,34,66,44,83,72,92,0,116],'#753136')
 poly([108,88,122,77,126,57,134,57,137,68,140,67,147,47,160,46,160,113,103,94],red)
 poly([131,92,144,80,149,48,160,46,160,105,0,118,0,93,37,89,73,89,96,90,117,83,122,77,134,57,132,79,120,91],'#753136')
 poly([0,101,21,98,56,87,80,83,129,89,160,103,160,160,0,160],'#e57432')
 for(let i=0;i<9;i++)rect(24+i*13,97+i%3,9,1,'#ffc65a')
 // The ribbon of highway widens on the approach.
 const path=[85,82,113,84,119,86,115,89,62,95,48,100,47,105,65,113,146,132,160,140,160,160,0,160,0,136,87,133,35,114,24,105,28,98,48,93,110,87,110,85]
 poly(path,cream)
 poly([94,82,114,85,115,87,106,89,60,94,42,99,39,105,54,112,125,128,160,142,160,160,0,160,0,140,99,133,38,113,28,105,32,99,50,94,113,87,111,85],ink)
 for(let i=0;i<4;i++)stroke([56+i*22,111+i*6,64+i*24,113+i*6],cream,.8+i*.35)
 poly([0,95,13,100,19,116,27,124,60,132,0,138],'#773136')
 poly([0,103,9,113,12,126,34,132,0,136],ink)
 for(const [x,y,h] of [[142,112,44],[131,103,27],[123,97,17]]){
  rect(x,y-h,h>30?2:1,h,ink);rect(x-h*.17,y-h+3,h*.35,2,ink)
 }
 stroke([161,55,142,71,136,78,131,79,127,83,123,83,118,88],ink)
 // Teal truck, amber side lamps, little chrome hubs.
 g.save();g.translate(-7,25)
 disk(89,115,26,'#55252e',3)
 for(const x of [73,100]){disk(x,113,5,ink);disk(x,113,2,cream)}
 poly([65,112,65,104,87,104,88,96,98,96,102,104,109,105,112,112],ink)
 poly([66,110,66,104,88,104,89,97,98,97,102,104,110,105,111,110],'#479d91')
 rect(89,99,5,5,ink);poly([96,99,98,99,100,104,96,104],cream)
 rect(66,104,20,1,cream);rect(65,106,2,3,'#ff6531');rect(104,105,6,1,cream)
 rect(109,107,3,3,'#ffea83');rect(106,111,8,2,cream)
 for(const x of [73,100]){disk(x,113,4,ink);disk(x,113,2,cream)}
 g.restore()
 poly([103,157,160,146,160,160,97,160],red)
}
function orchard(c){
 const {rect,disk,poly,stroke,g}=brushes(c),ink='#142e30',leaf='#8da13d',ivory='#ffe2a0'
 rect(0,0,160,160,ink)
 for(const y of [4,154])rect(5,y,150,1,'#b2b256')
 for(const x of [5,154])rect(x,4,1,151,'#b2b256')
 disk(82,63,51,'#295340')
 const blade=(x,y,d,a,col)=>{
  g.save();g.translate(x,y);g.rotate(a);g.scale(d,d)
  poly([0,0,6,-6,16,-8,28,-4,35,0,25,5,14,7,4,4],col)
  stroke([2,0,13,-1,28,0],ink,1.1);g.restore()
 }
 stroke([0,120,41,102,64,100,103,89,141,59,155,26],'#643834',8)
 stroke([0,118,41,100,64,98,103,87,141,57,155,24],'#b75833',3)
 stroke([37,102,30,66,9,29,0,25],'#b86b32',4)
 for(const [i,[x,y,s,a]] of [[32,70,1,-1.5],[25,59,.95,-2.88],[23,56,.85,-.52],[17,36,.86,-1.57],[21,38,.75,-.4],[45,100,.93,1.05],[46,99,.83,-1.97],[55,99,.93,-.46],[120,75,.92,-1.42],[137,56,1.13,-2.32],[145,46,.95,-1.6],[138,53,1.05,1.92],[132,111,.9,-.35],[123,116,.87,2.66],[13,120,.8,-.29]].entries()){
  blade(x,y,s,a,[leaf,'#667f37','#b5b74c'][i%3])
 }
 function apple(x,y,r){
  stroke([x,y-r+3,x+1,y-r-4,x+6,y-r-10],'#ca803b',2)
  for(const d of [-1,1])disk(x+d*r*.34,y,r*.78,d===1?'#af342b':'#e74b28',r)
  disk(x+2,y-2,r*.82,'#e74b28')
  disk(x-r*.55,y-r*.53,2,'#ffc958',3)
  rect(x-3,y-r+1,5,2,'#8f392b')
 }
 apple(25,86,14);apple(124,99,17);apple(98,111,10)
 for(const [x,y] of [[56,18],[123,21],[39,57],[72,111],[143,75],[18,125]]){
  for(let j=0;j<5;j++)disk(x+3*Math.cos(j*1.26),y+3*Math.sin(j*1.26),2,ivory)
  disk(x,y,2,'#f49229')
 }
 // Bluebird looking over its shoulder.
 stroke([69,78,72,96,65,99],'#f1a853',2);stroke([80,75,85,92,79,95],'#ed9a35',2)
 poly([79,71,114,47,103,63,126,57,88,84,76,84],'#172c40')
 poly([82,73,116,46,103,63,89,76],'#578391')
 disk(68,66,20,'#ffbe5e',23);disk(68,55,17,'#729b9c')
 disk(61,65,14,ivory,17);disk(62,68,13,'#e37736',13)
 disk(63,49,16,'#7eb0ac')
 poly([50,48,38,53,53,55],'#ffac39')
 disk(57,48,5,'#efe9b0');disk(57,48,3.5,ink);rect(55,46,2,2,'#fff7d2')
 poly([63,61,78,50,99,55,113,51,91,77,72,82,65,74],'#234451')
 for(let k=0;k<3;k++)stroke([69+k*2,65+5*k,76+k*2,62+5*k,92+k*2,60+k*3],'#8dc9bd',2)
 lettering(c,'orchard',133,ivory)
}
// Two sides of the kitchen. Citrus and checkerboard, then a midnight horn.
function marmalade(c){
 const {rect,disk,poly,stroke}=brushes(c),ivory='#fff1bb',pith='#ffca47',ink='#103f3a'
 rect(0,0,160,160,ivory)
 for(let i=0;i<21;i++){
  const a=i*Math.PI*2/21
  poly([75,64,75+150*Math.cos(a),64+150*Math.sin(a),75+150*Math.cos(a+.15),64+150*Math.sin(a+.15)],'#ffd04f')
 }
 rect(0,74,160,46,'#64b9a8')
 for(let i=0;i<4;i++)for(let j=-1;j<=9;j++)if((j+i)%2===0)rect(j*19,74+i*11,19,11,'#198575')
 disk(82,102,62,ink,9)
 stroke([59,52,61,29,75,12],ink,5)
 poly([64,30,78,17,98,11,119,13,140,27,126,35,91,41,75,38],ink)
 poly([64,30,78,17,98,11,119,13,140,27,106,21,83,24],'#3e925b')
 poly([57,35,36,16,19,15,10,18,24,35,46,40],ink)
 disk(59,68,38,'#cf3424')
 disk(56,65,35,'#fd7514')
 disk(52,60,29,'#ff8720')
 for(const [x,y,r] of [[33,51,3],[41,45,5],[49,41,2],[39,58,1],[30,61,1]])disk(x,y,r,ivory,r*.74)
 disk(108,81,35,'#dc461c');disk(105,77,35,'#fa7510');disk(105,77,31,ivory)
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9+.18
  const p=(r,t)=>[105+r*Math.cos(a+t),77+r*Math.sin(a+t)]
  poly([...p(4,.28),...p(24,.05),...p(27,.14),...p(28,.37),...p(27,.54),...p(24,.65),...p(4,.42)],i%2?'#ff8a11':'#fa5917')
  stroke([...p(12,.23),...p(23,.23)],pith,2)
  disk(...p(20,.5),1.4,ivory)
 }
 rect(0,118,160,42,ivory)
 for(const y of [123,152])rect(12,y,136,2,'#ed6325')
 lettering(c,'marmalade',131,ink)
}
function afterhours(c){
 const {rect,disk,poly,stroke,g}=brushes(c),gold='#ef9125',lit='#ffe798',ink='#19172f',red='#93283e'
 rect(0,0,160,160,ink)
 poly([0,32,160,32,0,153],red);poly([0,32,84,32,0,111],'#db4146')
 for(let i=0;i<13;i++){
  const x=i*14-2,y=139-x*.23
  poly([x,y,x+12,y-3,x+12,160,x,160],i%3?'#e99664':'#fabc6c')
  if(![2,6].includes(i%7))poly([x+9,y-2,x+17,y-4,x+17,y+17,x+9,y+19],ink)
 }
 const horn=[128,37,119,37,109,42,104,53,103,63,93,76,68,103,57,108,46,105,40,95,41,77]
 stroke(horn,ink,21);stroke(horn,'#ae5124',15);stroke(horn,gold,11)
 stroke([105,48,100,63,91,74,65,102,55,104,48,101,44,94,45,84],lit,3)
 poly([33,101,30,85,16,64,68,74,54,82,49,100],gold)
 poly([40,92,33,70,52,74,44,83],lit)
 poly([128,33,145,38,145,42,125,42],'#100f22')
 stroke([127,34,144,38],lit,2)
 stroke([65,98,94,67],ink,2)
 for(let i=0;i<6;i++){
  const x=66+i*5,y=96-i*5.4
  disk(x,y,4,ink);disk(x,y,2.7,lit)
 }
 for(const [x,y,s] of [[20,42,4],[79,49,7],[123,81,6],[27,110,4],[140,59,3],[101,101,3]]){
  poly([x,y-s*1.5,x+1,y-1,x+s,y,x+1,y+1,x,y+s*1.5,x-1,y+1,x-s,y,x-1,y-1],lit)
 }
 // Tilted bell.
 g.save();g.translate(42,69);g.rotate(.23)
 disk(0,0,28,lit,11);disk(0,0,25,ink,8);disk(3,3,16,red,4);g.restore()
 lettering(c,'afterhours',10,lit)
}
// The window shelf. City lights and northern lights.
function nightbus(c){
 const {rect,disk,poly,stroke,grad}=brushes(c),rng=random(928),ink='#151633',blue='#23668e',cream='#ffde99',rose='#ff5991'
 rect(0,0,160,160,ink)
 rect(0,0,160,75,grad(0,69,'#432b74','#e85586','#ff9d64'))
 disk(53,26,17,'#fff0b7')
 for(const [x,y,w] of [[9,23,29],[22,25,25],[62,18,44],[93,16,23]])rect(x,y,w,1,'#ffb5aa')
 for(let j=0;j<2;j++)for(let x=-4;x<160;){
  const w=10+Math.floor(rng()*14),y=Math.round(15+23*rng()+j*13+16*Math.sin(x*.023))
  rect(x,y,w,88-y,j?ink:'#592a66');rect(x+3,y-3,w-9,3,ink)
  for(let yy=y+3;yy<82;yy+=5)for(let xx=x+2;xx<x+w-3;xx+=5)
   if(rng()<.59)rect(xx,yy,3,2,[rose,cream,'#af78bf'][Math.floor(rng()*3)])
  rect(x+w-1,y,1,88-y,'#842b5c');x+=w
 }
 rect(0,86,160,35,grad(86,120,'#26183b','#494982',ink))
 for(let j=0;j<90;j++){
  const x=rng()*160,y=86+31*rng()
  rect(x,y,1+8*rng(),1,['#4c82b4','#994f90','#292854'][j%3])
 }
 for(const x of [12,138]){
  stroke([x,88,x,41,x+5,36,x+13,36],ink,2)
  disk(x+12,37,8,'#ff895949');rect(x+8,36,10,3,cream)
 }
 disk(79,98,59,ink,5)
 for(const x of [33,65,109]){disk(x,94,6,ink,9);disk(x,94,3,blue,5)}
 // Short wheelbase night coach with split screen and radiant destination box.
 poly([22,90,22,60,69,45,125,45,129,50,129,96,69,96],blue)
 poly([22,62,68,47,68,92,22,87],'#2f99bf')
 poly([69,45,125,45,129,50,129,88,69,88],'#a3d9d2')
 rect(72,49,54,32,ink);rect(87,51,24,5,'#d27155')
 for(let j=0;j<5;j++)rect(89+j*4,52,2,3,cream)
 for(const x of [74,100]){
  rect(x,58,24,21,blue);poly([x,58,x+16,58,x,77],'#448daf')
  poly([x,77,x+6,72,x+24,75,x+24,79,x,79],ink)
 }
 for(let i=0;i<6;i++){
  const x=24+i*7,y=65-i*2
  poly([x,y,x+6,y-2,x+6,78,x,78],ink);rect(x+1,y+1,4,4,'#e68770')
 }
 poly([22,80,69,83,129,83,129,91,69,91,22,84],rose)
 rect(69,91,60,5,blue);rect(88,85,21,5,ink)
 for(const x of [77,120]){
  disk(x,87,8,'#ff80478a');disk(x,87,4,'#fff8b1')
  for(let i=0;i<8;i++)rect(x-8+rng()*10,103+i*2,rng()*11+3,1,i%2?'#ff978a':cream)
 }
 rect(0,123,160,1,rose)
 lettering(c,'nightbus',133,'#ffc4bc')
}
function aurora(c){
 const {rect,disk,poly,stroke,grad}=brushes(c),rng=random(2281),ink='#151e3d',ice='#c7fadb',mint='#52ecc0'
 rect(0,0,160,160,grad(0,114,ink,'#2c3666','#9189b3'))
 // Two luminous curtains reflected across the lake.
 for(let j=0;j<2;j++)for(let x=0;x<160;x++){
  const y=65+j*18+13*Math.sin(x*.053+j*2)+7*Math.cos(x*.09)-.06*x,h=22+15*rng()
  rect(x,y-h,1,h,grad(y-h,y,'#44c2b900','#39c6af7c',j?mint:'#8ccdfa'))
 }
 for(let i=0;i<85;i++)rect(160*rng(),81*rng(),1,1,ice)
 for(const [x,y,s] of [[27,25,5],[134,23,4],[101,43,7],[77,66,3]]){
  poly([x,y-s*1.6,x+1,y-1,x+s,y,x+1,y+1,x,y+s*1.6,x-1,y+1,x-s,y,x-1,y-1],ice)
 }
 poly([0,89,19,76,33,86,63,61,80,78,90,72,107,86,138,64,160,85,160,120,0,120],'#494684')
 poly([30,90,63,61,80,78,63,69,67,79,57,71,55,77],ice)
 poly([106,87,138,64,147,73,137,70,135,80,129,75],'#82cecf')
 poly([0,67,26,92,38,88,62,106,83,101,108,87,117,92,160,72,160,120,0,120],'#25365f')
 rect(0,113,160,47,grad(113,160,'#8bf1c2','#357698',ink))
 for(let i=0;i<80;i++)rect(rng()*160,114+rng()*44,2+rng()*13,1,i%2?'#bbffee60':'#1a36697a')
 poly([0,85,43,107,82,115,27,121,0,134],ink)
 poly([160,90,127,102,83,110,61,115,115,119,160,126],ink)
 function pine(x,y,h){
  rect(x-1,y-h,2,h,ink)
  for(let j=0;j<3;j++){
   const w=h*(.1+.036*j),t=y-h*(1-j*.22)
   poly([x,t,x+w,t+.44*h,x-w,t+.44*h],ink)
  }
 }
 for(const [x,y,h] of [[2,128,61],[14,128,38],[27,117,52],[39,114,29],[52,115,20],[74,115,14],[126,118,30],[139,116,53],[154,125,72]])pine(x,y,h)
 rect(89,100,28,12,'#572f41')
 poly([84,102,96,90,113,90,122,102],ink)
 stroke([84,102,96,90,113,90,122,102],ice,2)
 for(const x of [91,99,105,111]){
  rect(x,104,4,5,'#ffb34c');rect(x,104,4,2,'#fff691')
  for(let i=0;i<5;i++)rect(x+rng()*5-3,120+3*i+rng()*2,5,1,'#ffb851')
 }
 lettering(c,'aurora',10,ice)
}

// Short-run pressings. These prints echo the murals in the listening room.
function secondsun(c){
 const {rect,disk,poly}=brushes(c),paper='#ffdc9f',red='#f06230',ink='#342336'
 rect(0,0,160,160,paper)
 disk(80,65,49,red)
 const ridge=[0,47,19,61,39,66,65,82,85,76,105,83,135,64,160,58,160,160,0,160]
 for(const [j,col] of ['#de7943','#945156','#4c394b'].entries()){
  poly(ridge.map((v,i)=>i%2?v+j*7+(j===1?Math.cos(i)*6:0):v),col)
 }
 rect(0,100,160,25,'#aa5350')
 for(let i=0;i<9;i++){
  const x=22-i*2+Math.sin(i*7)*5
  rect(80-x,100+2*i,2*x,1.5,i%2?paper:'#ff9147')
 }
 poly([0,101,28,108,41,113,62,120,111,118,137,110,160,105,160,160,0,160],ink)
 for(let i=0;i<3;i++)rect(3,124+i*2,154,1,[red,paper,'#974d4a'][i])
 lettering(c,'secondsun',135,paper)
}
function firline(c){
 const {rect,disk,poly,stroke}=brushes(c),paper='#ffedb6',ink='#162637',red='#ed5431'
 rect(0,0,160,160,'#67bc9b')
 disk(69,70,46,paper)
 poly([0,99,34,61,47,81,61,58,90,80,130,55,160,77,160,160,0,160],'#419685')
 for(const [x,y,w,h] of [[134,42,15,90],[119,57,17,74],[18,86,18,56],[45,93,20,56],[141,69,21,100],[0,57,19,111],[158,28,20,132],[82,110,24,72]]){
  const col=y<81&&x<150?'#195766':ink
  rect(x-1,y,3,h,col)
  for(let i=0;i<5;i++){
   const d=y+i*.16*h,a=w*(.4+i*.19)
   poly([x,d,x+a,d+.32*h,x-a,d+.32*h],col)
  }
 }
 rect(0,142,160,18,ink)
 stroke([0,78,160,32],ink,2)
 stroke([76,57,76,61,65,68,65,74,88,74,88,68,76,61],ink,2)
 rect(57,72,40,28,ink);rect(59,74,36,24,red)
 rect(60,76,34,13,paper)
 for(const x of [61,72,83])rect(x,78,9,10,ink)
 rect(59,91,36,2,paper)
 rect(0,0,160,30,ink)
 lettering(c,'firline',8,paper)
}
function rings(c){
 const {rect,disk,g,grad}=brushes(c),ink='#21182e',peach='#ffc68f',rng=random(1982)
 rect(0,0,160,160,grad(0,132,ink,'#513781','#bb5558'))
 for(let i=0;i<128;i++)rect(rng()*158,130*rng(),1,1,'#ffdda8')
 g.save();g.translate(79,65);g.rotate(-.39)
 for(let i=0;i<13;i++){
  const r=71-i*2
  g.beginPath();g.ellipse(0,0,r,r*.32,0,0,Math.PI*2)
  g.strokeStyle=i%4?peach:ink;g.stroke()
 }
 disk(0,0,39,grad(-40,39,'#ffe08e','#fc8a43','#bd3d4b','#522745'))
 for(let i=0;i<13;i++){
  const r=71-i*2
  g.beginPath();g.ellipse(0,0,r,r*.32,0,0,Math.PI)
  g.strokeStyle=i%4?peach:ink;g.stroke()
 }
 g.restore()
 disk(41,34,7,peach);disk(133,90,11,'#ec8a6b');disk(130,88,10,ink)
 for(const [x,y] of [[23,54],[93,13],[42,107],[134,68]]){
  rect(x-3,y,7,1,peach);rect(x,y-3,1,7,peach)
 }
 for(let i=0;i<8;i++)rect(0,116+i*3,160,1+Math.floor(i/3),ink)
 rect(0,137,160,23,ink)
 lettering(c,'rings',138,peach)
}
function cover(id){
 if(!Object.hasOwn(albums,id))return null
 if(prints[id])return prints[id]
 if(albums[id].custom)return prints[id]=sleeve(albums[id].record)
 const c=square(160)
 albums[id].art(c)
 return prints[id]=stock(c)
}
function stock(c){
 const {rect}=brushes(c)
 const rng=random(67)
 for(let i=0;i<2350;i++)rect(rng()*160,rng()*160,1,1,i%2?'#29173319':'#ffedd71a')
 rect(0,0,2,160,'#130f2540');rect(2,0,1,160,'#fff4da52')
 rect(0,0,160,1,'#fff4da61');rect(0,159,160,1,'#140c2057')
 return c
}
// Four folding stocks, with the same two inks on the bench, shelf and label.
const stocks=[
 {name:'Wheat',paper:'#f4deb1',ink:'#233d40',accent:'#b4472a'},
 {name:'Lake',paper:'#b8d1d7',ink:'#1e344c',accent:'#a4322a'},
 {name:'Fir',paper:'#b9c39b',ink:'#193733',accent:'#984021'},
 {name:'Clay',paper:'#e69b75',ink:'#402133',accent:'#813119'}
]
function credits(record){
 const where=record.place&&window.CedarFilm?.roomName({room:record.place})
 const location=where&&[where,record.photoDay&&'Day '+record.photoDay,record.photoTime].filter(Boolean).join(' · ')
 return [record.takeName&&'Tape   '+record.takeName,location&&'Photo   '+location].filter(Boolean).join('\n')
}
// Position is a fraction of the available travel. At 1×, old jackets
// still fit the entire original print, even if the subject is off center.
function crop(photo,jacket){
 const w=photo.naturalWidth||photo.width,h=photo.naturalHeight||photo.height
 const zoom=Math.min(2,Math.max(1,jacket?.zoom||1))
 const dx=w-w/zoom,dy=h-h/zoom
 const bounded=n=>Math.max(0,Math.min(1,n??.5))
 return [dx*bounded(jacket?.x),dy*bounded(jacket?.y),w/zoom,h/zoom]
}
const developing=new WeakMap()
// Keep 160 logical units for the lettering and folded edges, with enough
// actual image samples for the large proof and the downloadable copy.
function sleeve(record,source,c=square(480)){
 const {g,rect,disk}=brushes(c)
 g.setTransform(3,0,0,3,0,0)
 const {ink,accent:red,paper}=stocks[record.jacket?.stock]||stocks[0]
 function draw(photo){
  rect(0,0,160,160,paper)
  disk(10,9,4,ink);disk(10,9,2,red);rect(10,9,1,1,paper)
  g.textAlign='left';g.textBaseline='middle'
  g.font='bold 8px Cedar, monospace';g.fillStyle=ink
  g.fillText('CEDAR FM',18,10)
  rect(70,6,2,6,red)
  g.fillText('DAY '+record.day,77,10,46)
  ;[red,'#eca353',ink].forEach((tone,i)=>rect(125+10*i,6,9,6,tone))
  rect(5,16,150,101,ink)
  if(photo){
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(photo,...crop(photo,record.jacket),6,17,148,99)
   rect(6,17,148,99,'#ea8a3d0a')
  }
  // Choose a balanced break for two lines. A single long word can
  // break too. Keep the lettering the same size on both lines.
  const word=(record.title||'').trim(),chars=Array.from(word)
  const width=t=>g.measureText(t).width
  g.fillStyle=ink;g.font='bold 18px Cedar, monospace'
  if(width(word)<=146)g.fillText(word,7,136,146)
  else{
   let best=Infinity,lines=[word,'']
   for(let i=1;i<chars.length;i++){
    const a=chars.slice(0,i).join('').trim(),b=chars.slice(i).join('').trim()
    const cost=Math.max(width(a),width(b))+(chars[i]===' '?0:37)
    if(cost<best){best=cost;lines=[a,b]}
   }
   const widest=Math.max(...lines.map(width))
   const size=Math.max(9,Math.min(14,Math.floor(146*18/widest)))
   g.font='bold '+size+'px Cedar, monospace'
   lines.forEach((t,i)=>g.fillText(t,7,136+(i-.5)*(size+2),146))
  }
  rect(6,154,148,1,ink);rect(6,154,32,2,red)
  stock(c)
 }
 draw(source)
 if(!source&&record.photo?.startsWith('data:image/')){
  const photo=new Image()
  const ready=new Promise(resolve=>{
   photo.onload=()=>{draw(photo);resolve()}
   photo.onerror=()=>resolve()
  })
  developing.set(c,ready)
  ready.then(()=>developing.delete(c))
  photo.src=record.photo
 }
 return c
}
// Downstream copies (the center label and the insert are separate
// canvases) must also receive a print decoded after the shelf opens.
function onPrint(id,draw){
 const image=cover(id)
 draw(image)
 developing.get(image)?.then(()=>draw(image))
}
// The record shelf, turntable and parlor guitar all sit in the same
// window light. Let it change across a long listening or playing session.
function benchLight(root,api,spot){
 root.classList.add('bench-light')
 root.dataset.place=spot
 let last=''
 function update(){
  const {minute=690,rain=0,room='music'}=api.sky?.()||api.state||{}
  const on=api.state?.lamps?.[room]!==false
  const clamp=x=>Math.min(1,Math.max(x,0))
  const night=clamp(Math.max((minute-1070)/40,(365-minute)/40))
  const gold=(1-night)*(1-rain)*clamp(Math.max((minute-1010)/65,(510-minute)/155))
  const sun=(1-night)*(1-rain)
  const shade=night+(1-night)*rain*.49
  const values=[shade,gold,sun,on?night:0].map(n=>Math.round(n*32)/32)
  const key=values.join(',')
  if(key===last)return
  last=key
  root.dataset.lamp=on?'on':'off'
  ;['--shade','--gold','--sun','--lamp'].forEach((k,i)=>root.style.setProperty(k,values[i]))
 }
 update()
 const id=setInterval(update,1600)
 return ()=>clearInterval(id)
}
async function jacketPNG(id){
 const c=cover(id)
 await developing.get(c)
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('No sleeve')),'image/png'))
}
window.Records={cover,jacketPNG,albums,title,benchLight,owned,collection,reshelve,room,jacket,disc,full,refresh,sleeve,onPrint,stocks,credits}
window.Pressing?.onChange?.(refresh)
window.Pressing?.ready?.then(refresh)
function print(id){
 const c=square(albums[id]?.custom?480:160)
 onPrint(id,image=>c.getContext('2d').drawImage(image,0,0,c.width,c.height))
 return c
}
const wood={}
// Resting on the bench above the sleeves. Two sprung rails, sliding
// earpieces and a single lead from the left cup to the quarter-inch jack.
function headphones(c,w,h,tall){
 const {g,rect,disk,grad,stroke}=brushes(c)
 const x=tall?114:93,y=tall?76:62
 const cable=(points)=>{
  stroke(points.map((v,i)=>v+(i%2?3:1)),'#230e1c80',6)
  stroke(points,'#160f1b',5)
  stroke(points.map((v,i)=>v-(i%2?1:0)),'#664945')
 }
 g.save();g.lineJoin='round'
 cable([w-101,-3,w-90,23,w-78,42,w-69,53,w-54,62,w-33,69,w+6,74])
 const jack=tall?144:76,ty=h-(tall?54:49),edge=tall?45:14
 cable([x-56,y+16,x-47,y+43,x-47,y+59,edge+3,y+88,edge,y+114,edge,ty-28,edge+3,ty-15,edge+11,ty-6,edge+23,ty+1,edge+38,ty+3,jack,ty])
 g.save();g.translate(jack,ty);g.rotate(-.22)
 rect(-9,-4,40,15,'#39162688');rect(31,0,29,8,'#39162688')
 rect(-9,-4,14,8,'#1b131c');rect(2,-7,25,14,'#160f1a')
 rect(3,-6,23,11,grad(-6,6,'#48404a','#726463','#2e2935','#1a1623'))
 for(let i=-8;i<=24;i+=3)rect(i,-4,1,7,'#120d1d9f')
 rect(27,-5,5,10,'#683739');rect(28,-5,3,9,'#cb7440')
 rect(32,-3,26,7,'#804027');rect(32,-3,26,5,'#f4ac57')
 rect(28,-3,3,2,'#fff4c4');rect(32,-2,26,2,'#fff4c4')
 for(const a of [40,52])rect(a,-3,3,7,'#281e2a')
 rect(58,-2,2,5,'#eaa947');g.restore()
 g.translate(x,y);g.rotate(-.12)
 function band(r,dy,color,width){
  g.beginPath();g.arc(0,8+dy,r,Math.PI+.2,2*Math.PI-.2)
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 band(64,6,'#210f1f91',13)
 band(64,0,'#1c1320',14);band(65,0,'#3a2a32',9)
 band(69,0,'#96604b',2);band(59,0,'#6d4741',1)
 for(const side of [-1,1]){
  g.save();g.scale(side,1);g.translate(55,8);g.rotate(.38)
  disk(2,5,21,'#250c2099',30)
  rect(2,-34,9,25,'#150f1c');rect(3,-34,6,23,'#b99674')
  rect(3,-34,2,21,'#ffe9bc')
  for(let i=0;i<4;i++)rect(6,-32+4*i,2,2,'#634740')
  rect(0,-23,14,18,'#1d1723');rect(2,-22,11,4,'#755c54')
  disk(-7,2,14,'#522027',26)
  disk(-8,0,14,'#cb4c1c',25);disk(-10,-3,13,'#f77e24',21)
  disk(-11,-4,10,'#ffb243',19);disk(-8,0,8,'#8b351d',15)
  disk(-8,1,5,'#3b2330',11)
  disk(4,0,13,'#130f1e',23);disk(6,-2,13,'#bd8251',21)
  disk(7,-2,12,'#31252e',20);disk(9,-5,10,'#51414a',16)
  disk(10,-2,9,'#231e2d',15);disk(10,-2,6,'#a95a30',8)
  disk(10,-3,6,'#f0b765',7);disk(10,-3,4,'#4b3236',5)
  rect(7,-7,5,1,'#fff0a7')
  if(side<0){rect(2,19,7,11,'#181421');rect(3,21,5,3,'#b3855b')}
  g.restore()
 }
 g.restore()
}
function table(spot,tall,refined){
 const key=spot+(tall?'Portrait':'')+(refined?'Refined':'')
 if(wood[key])return wood[key]
 const w=tall?416:672,h=tall?748:416
 const c=square(w,h),{rect,grad,g}=brushes(c)
 const rng=random(24)
 for(let y=0;y<h;y+=52){
  const base=['#955437','#ab6138','#9c4d31','#a95d39'][Math.floor(rng()*4)]
  rect(0,y,w,52,grad(y,y+52,base,'#86422d'))
  for(let i=0;i<Math.round(w*(refined ? .16 : .45));i++)rect(rng()*w,y+rng()*50,Math.ceil(rng()*95),1,i%2?'#46243424':'#ffc67718')
  rect(0,y,w,1,'#e59d59');rect(0,y+50,w,2,'#452123')
 }
 if(!refined)for(let i=0;i<21000;i++)rect(rng()*w,rng()*h,1,1,'#30172e18')
 // A little of each corner of the room stays in view around the sleeves.
 if(spot.startsWith('lp-'))window.Sleeves?.decorate(g,spot.slice(3),w,h,tall)
 else if(refined)rect(0,0,w,h,'#29162c51')
 else if(spot==='shelf'){
  rect(0,0,w,h,'#25152b3f')
  g.save();g.translate(w-672,0)
  g.lineWidth=5;g.beginPath();g.moveTo(414,-4)
  g.bezierCurveTo(468,61,545,-61,605,36)
  g.bezierCurveTo(631,78,620,111,700,117)
  g.strokeStyle='#211724';g.stroke()
  g.strokeStyle='#57423e';g.lineWidth=1;g.stroke();g.restore()
  // Brass adapter on the end of a coiled headphone lead.
  g.save();g.translate(87,h-(tall?64:61));g.rotate(-.45)
  g.lineWidth=6;g.strokeStyle='#20141a';g.beginPath()
  g.moveTo(-133,-95);g.bezierCurveTo(-125,4,-28,0,0,0);g.stroke()
  rect(-7,-6,32,15,'#36171a99');rect(-7,-6,32,12,'#20171e')
  rect(20,-5,7,10,'#ae6231');rect(20,-3,7,3,'#ffe1a0')
  rect(27,-3,23,6,'#db8645');rect(27,-2,21,2,'#ffda92')
  for(const x of [35,44])rect(x,-3,3,6,'#211c29')
  g.restore()
 }
 const shade=g.createRadialGradient(w*.47,h*.43,83,w*.54,h*.55,Math.max(w,h)*.61)
 shade.addColorStop(0,'#140e1b08');shade.addColorStop(.7,'#190d2665');shade.addColorStop(1,'#080622c9')
 rect(0,0,w,h,shade)
 if(refined)headphones(c,w,h,tall)
 return wood[key]=c
}
function room(host,api,spot='shelf'){
 const refined=spot==='shelf'&&api.state?.musicArt==='refined'
 const root=document.createElement('div')
 root.className=refined?'lp-room lp-refined':'lp-room'
 root.innerHTML='<div class="lp-stage"></div>'
 host.append(root)
 const stop=benchLight(root,api,spot)
 // Keep the real belongings of each corner in view on a tall phone,
 // without stretching the grooves or changing the grain direction.
 let bg
 function resize(){
  const next=table(spot,root.clientHeight>root.clientWidth,refined)
  if(next===bg)return
  bg?.remove();bg=next
  bg.className='lp-background';root.prepend(bg)
 }
 const observer=new ResizeObserver(resize)
 resize();observer.observe(root)
 return {root,stage:root.querySelector('.lp-stage'),dispose(){observer.disconnect();stop();root.remove()}}
}
function full(s,api){
 if(s.cup!=='hand'&&s.duck?.room!=='hand')return false
 api.toast('Your hands are full.')
 return true
}
function disc(id){
 const c=square(220),{g,disk,rect}=brushes(c)
 disk(110,110,109, '#0b0a12')
 disk(110,110,106, '#191921')
 g.save();g.beginPath();g.arc(110,110,106,0,Math.PI*2);g.clip()
 const sheen=g.createConicGradient?.(0,110,110)
 if(sheen){
  for(const [p,tone] of [[0,'#1f2138'],[.055,'#4d4b62'],[.123,'#191720'],[.31,'#0f0f18'],[.34,'#786262'],[.37,'#2d2738'],[.46,'#191720'],[.53,'#44455b'],[.66,'#181622'],[.79,'#181622'],[.835,'#836459'],[.86,'#473847'],[.89,'#211b24'],[1,'#1f2138']])sheen.addColorStop(p,tone)
  rect(0,0,220,220,sheen)
 }
 g.restore()
 for(let k=40;k<107;k+=2){
  g.strokeStyle=k===58||k===80||k===102?'#0e0c16b0':'#0d0b1b5f'
  g.lineWidth=1
  g.beginPath();g.arc(110,110,k,0,Math.PI*2);g.stroke()
 }
 disk(110,110,36,'#100e14')
 disk(110,110,34,albums[id].color)
 disk(110,110,31,'#151729')
 // Crop out the printed jacket title for the circular center label.
 const [x,y,w]=albums[id].crop
 const color=albums[id].color
 onPrint(id,image=>{
  g.save();g.beginPath();g.arc(110,110,30,0,Math.PI*2);g.clip()
  const k=image.width/160
  g.drawImage(image,k*x,k*y,k*w,k*w,80,80,60,60)
  g.restore()
  disk(110,110,5,color)
  disk(110,110,2,'#0a0a13')
 })
 c.className='lp-disc'
 return c
}
function jacket(id){
 const c=print(id)
 c.className='lp-art'
 return c
}
// A note travels with its jacket. It can be read at the shelf or
// beside the turntable, without lifting the stylus or swapping records.
function inserts(s,api,root,stage){
 let page=null
 function tuck(slot,id){
  slot.querySelector('.lp-insert')?.remove()
  if(!id||!window.Sleeves||!albums[id]?.custom&&!Object.hasOwn(s.discover?.sleeves||{},id))return
  const tab=Sleeves.tab(id)
  tab.onclick=()=>{
   if(page)return
   stage.hidden=true
   api.fx('page',.6)
   page=Sleeves.spread(root,id,api,{
    done:'Put back',
    close(){
     page.destroy();page=null
     stage.hidden=false
     api.fx('cloth',.6)
     tab.focus({preventScroll:true})
    }
   })
  }
  slot.append(tab)
 }
 return {tuck,get page(){return page}}
}
window.openRecords=function(host,s,api){
 const ids=collection(s)
 const {root,stage,dispose}=room(host,api)
 const notes=inserts(s,api,root,stage)
 stage.setAttribute('role','group')
 stage.setAttribute('aria-label','Record library by the turntable')
 stage.classList.add('lp-bin')
 const hands=s.recordHand
 // Open on the jacket in hand. As new pressings arrive, lay the
 // collection out in small spreads that still fit a pocket screen.
 const pages=ids.length<=12?1:Math.ceil(ids.length/8)
 const capacity=Math.ceil(ids.length/pages)
 let index=Math.max(0,Math.floor(ids.indexOf(hands)/capacity)),buttons=[],counter
 function slotFor(id,i){
  const btn=document.createElement('button')
  const held=id===hands,loaded=id===s.recordLoaded
  const label=held?'Put back':loaded?'On the turntable':'Take'
  btn.className='lp-choice'
  btn.setAttribute('aria-label',label+' · '+title(id)+' · '+albums[id].description)
  if(i<10)btn.setAttribute('aria-keyshortcuts',String((i+1)%10))
  btn.dataset.album=id
  btn.title=title(id)+' · '+albums[id].description
  if(!loaded)btn.append(disc(id))
  btn.append(jacket(id))
  if(held||loaded){
   const tag=document.createElement('span')
   tag.textContent=held?label:s.source==='vinyl'?'Playing':'Paused'
   btn.append(tag)
  }
  btn.onclick=()=>{
   if(loaded){api.toast('Already on the turntable.');return}
   if(!held&&full(s,api))return
   s.recordHand=held?null:id
   if(!held&&albums[id].custom)window.Pressing.ensure?.(id).catch(()=>{})
   const found=!s.discover.brass
   if(found)s.discover.brass=true
   api.fx('cloth',.75)
   api.save()
   api.close()
   if(found){
    api.fx('click',.85)
    api.toast('There’s a brass pull behind the sleeves.',3400)
   }
  }
  const slot=document.createElement('div')
  slot.className='lp-slot'
  slot.append(btn)
  notes.tuck(slot,id)
  stage.append(slot)
  return btn
 }
 function layout(){
  const group=ids.slice(index*capacity,(index+1)*capacity)
  const count=group.length,wide=count<=4?count:count<=6?3:4
  const tall=count<=2?1:count<=6?2:3
  const panorama=count>8?Math.ceil(count/2):wide
  for(const [shape,cols] of [['wide',wide],['tall',tall],['panorama',panorama]]){
   stage.style.setProperty('--'+shape+'-cols',cols)
   stage.style.setProperty('--'+shape+'-rows',Math.ceil(count/cols))
  }
  stage.replaceChildren()
  buttons=group.map(slotFor)
  if(counter)counter.textContent=(index+1)+' / '+pages
 }
 function turn(dir,focus=false){
  index=(index+dir+pages)%pages
  api.fx('cloth',.52)
  layout()
  if(focus)buttons.at(dir<0?-1:0).focus({preventScroll:true})
 }
 if(pages>1){
  const divider=document.createElement('nav')
  divider.className='lp-divider';divider.setAttribute('aria-label','Record sleeves')
  counter=document.createElement('span');counter.setAttribute('aria-live','polite')
  for(const dir of [-1,1]){
   const b=document.createElement('button')
   b.type='button'
   b.setAttribute('aria-label',dir>0?'Next sleeves':'Previous sleeves')
   b.setAttribute('aria-keyshortcuts',dir>0?'PageDown':'PageUp')
   b.onclick=()=>turn(dir)
   divider.append(b)
   if(dir<0)divider.append(counter)
  }
  root.append(divider)
 }
 layout()
 function key(e){
  if(notes.page)return notes.page.key(e)
  if(e.repeat)return false
  const active=document.activeElement,k=e.key,count=buttons.length
  const n=buttons.findIndex(btn=>btn.parentElement.contains(active))
  if(pages>1&&['PageUp','PageDown','[',']'].includes(k)){
   turn(k==='PageUp'||k==='['?-1:1,true);return true
  }
  if(/^[0-9]$/.test(k))buttons[(Number(k)||10)-1]?.click()
  else if(/^Arrow/.test(k)){
   const cols=Number(getComputedStyle(stage).getPropertyValue('--cols'))
   const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[k]
   let next=n===-1?(step>0?0:count-1):n+step
   if(pages>1&&(k==='ArrowRight'||k==='ArrowLeft')&&(next<0||next>=count)){
    turn(step,true);return true
   }
   if(n!==-1&&cols>1&&Math.abs(step)>1){
    if(next<0)next=n+cols*Math.floor((count-1-n)/cols)
    if(next>=count)next=n%cols
   }
   buttons[(next+count)%count].focus()
  }
  else if(k.toLowerCase()==='n')buttons[Math.max(0,n)].parentElement.querySelector('.lp-insert')?.click()
  else if(k.toLowerCase()==='e'){
   if(active?.matches('.lp-insert,.lp-divider button'))active.click()
   else buttons[Math.max(0,n)].click()
  }
  else return false
  return true
 }
 return {key,destroy(){notes.page?.destroy();dispose()}}
}
// The stationary felt mat, metal rim and controls live on a single grid.
// Spinning the paper label leaves the window reflection on the vinyl still.
function player(refined){
 const c=square(332,248),{g,rect,disk,grad,stroke}=brushes(c)
 const rng=random(405)
 rect(4,4,324,244,'#1a141a');rect(1,2,330,241,'#2e1a20')
 rect(2,2,328,239,grad(0,248,'#bc6341','#68332d','#432630'))
 rect(2,237,328,6,'#552526')
 for(let i=0;i<990;i++)rect(4+rng()*295,4+rng()*231,Math.ceil(rng()*33),1,i%2?'#fc98452e':'#381b252d')
 rect(0,1,332,2,'#b45d39');rect(3,1,325,1,'#ffd193');rect(3,235,326,1,'#c06a42')
 rect(9,10,314,217,'#331f25')
 rect(10,11,312,214,'#896344')
 rect(10,10,312,212,grad(10,223,'#fff4cd','#ebd6b4','#dcba8d'))
 rect(11,11,311,1,'#fffee8')
 if(refined){
  for(let y=13;y<222;y+=3)rect(12,y,309,1,'#9553230c')
  rect(11,13,2,208,'#fffad6');rect(13,221,308,1,'#875135')
 }else for(let i=0;i<3600;i++)rect(13+rng()*305,14+rng()*204,1,1,'#55343215')
 for(const [x,y] of refined?[[18,18],[314,18],[18,215]]:[[18,18],[314,18],[18,215],[314,215]]){
  disk(x,y+1,3,'#f8dfa4');disk(x,y,3,'#93795c');stroke([x-1,y+1,x+1,y-1],'#604d40')
 }
 disk(126,121,115,'#7c593c')
 disk(126,118,115,'#2d202a')
 disk(126,116,115,grad(1,231,'#fff4de','#595154','#fddeb0','#7b675b'))
 disk(126,116,113,'#3b3030')
 if(!refined)for(let i=0;i<150;i++){
  const a=i*Math.PI/75
  rect(125+Math.cos(a)*112,115+Math.sin(a)*112,2,2,'#ecd5ae')
 }
 disk(126,116,110,'#0f0f1d')
 disk(126,116,109,grad(10,226,'#524e54','#37343c','#252433'))
 for(let i=17;i<109;i+=5){
  g.beginPath();g.arc(126,116,i,0,2*Math.PI)
  g.lineWidth=1.5;g.strokeStyle='#26232c';g.stroke()
  g.beginPath();g.arc(126,116,i-.8,-2.9,-.2)
  g.strokeStyle='#5e5a5c';g.stroke()
 }
 disk(126,116,14,'#1a1b29')
 disk(126,116,4,'#dbc398')
 rect(126,112,1,5,'#ffffed')
 // Sock for the arm, lever and counterweight.
 disk(278,63,23,'#bba183');disk(278,60,23,'#635145')
 disk(278,59,23,grad(35,79,'#ffe9c7','#ab9270','#392b2b'))
 disk(278,59,20,'#392e30');disk(278,59,18,'#766151')
 rect(270,128,16,9,'#886b50');rect(270,125,16,9,'#282537')
 rect(273,125,10,3,'#eee3c1')
 rect(246,163,65,1,'#b09573');rect(246,164,65,1,'#f6dfb7')
 if(refined){
  // Arm return bracket, cueing lever, and inset switch panel.
  rect(267,116,22,21,'#87583984');rect(268,114,20,20,'#231e2a')
  rect(269,115,18,15,'#564449');rect(270,116,16,7,'#1b1823')
  rect(268,114,4,10,'#998168');rect(284,114,4,10,'#998168')
  rect(268,114,4,3,'#fffad7');rect(284,114,4,3,'#fffad7')
  rect(270,126,16,1,'#e1bf8d')
  stroke([299,60,308,60,308,77],'#6f574d',5)
  stroke([298,59,307,59,307,75],'#fff9d3',2)
  rect(304,72,9,15,'#191724');rect(305,72,6,12,'#48373a')
  rect(305,72,6,1,'#997a58');rect(305,82,6,2,'#f6802d')
  disk(278,59,15,'#372735');disk(278,58,14,'#d9b986')
  for(let i=0;i<11;i++){
   const a=1.7+.14*i
   rect(277+Math.cos(a)*17,58+Math.sin(a)*17,1,2,'#f7c675')
  }
  rect(243,162,69,56,'#3b2027');rect(244,163,67,53,'#705047')
  rect(245,164,65,51,grad(164,215,'#261f29','#281c23','#1d1823'))
  rect(246,168,1,23,'#ab764a');rect(310,168,1,23,'#ab764a')
  for(let i=0;i<5;i++)rect(250+i*2,15,1,9,'#ab5731')
  rect(260,15,32,2,'#643834');rect(260,19,14,1,'#835a40')
  rect(260,21,8,1,'#835a40')
 }
 c.className='lp-player'
 return c
}
// The polished index marks move with the platter while the window
// reflected on the vinyl stays put.
function strobe(){
 const c=square(230),{g,rect}=brushes(c)
 g.translate(115,115)
 for(let i=0;i<32;i++){
  rect(-3,-113,5,2,i%8?'#e1c9a4':'#fffdd8')
  if(!(i%8))rect(-7,-113,2,2,'#fa7e36')
  g.rotate(Math.PI/16)
 }
 c.className='lp-strobe'
 return c
}
function arm(refined){
 const c=square(54,153),{rect,disk,grad,stroke}=brushes(c)
 const rod=[26,36,26,102,12,123]
 stroke(rod,'#3b2a2d',8)
 stroke(rod,'#b3a989',6)
 stroke(rod,'#fff9db',3)
 stroke([29,37,29,102,14,124],'#50403a',2)
 rect(22,6,9,31,'#1b1923')
 rect(17,1,19,20,'#281f26')
 for(let i=0;i<5;i++)rect(18,2+i*4,17,2,i%2?'#7e7675':'#4e4342')
 rect(22,1,3,19,'#faf2cc54')
 disk(26,36,13,'#1c1822')
 disk(26,35,12,grad(23,46,'#fffad8','#92817a','#433639'))
 disk(26,35,9,'#a28d73');disk(26,35,8,'#2f2630')
 disk(26,35,4,'#1a1924');disk(26,34,3,'#dfc6a2')
 stroke([13,123,5,137],'#221d24',11)
 stroke([13,121,5,135],'#544954',7)
 stroke([11,120,4,132],'#f0d5b0',2)
 stroke([11,130,19,133,24,130],'#241e25',3)
 rect(1,138,8,3,'#eb5c31')
 if(refined){
  rect(19,17,15,3,'#b69976')
  for(let i=0;i<5;i++)rect(20+i*3,17,1,i===2?4:2,'#302429')
  rect(25,23,3,4,'#ff8032')
  rect(24,33,4,1,'#fffbd6');rect(24,35,5,1,'#584346')
  stroke([24,48,24,100,12,119],'#fffde6',2)
  stroke([27,48,27,100,14,122],'#c09476',1)
  stroke([13,121,5,135],'#862d23',8)
  stroke([11,122,5,133],'#f96224',6)
  stroke([9,122,3,133],'#ffc269',2)
  rect(8,128,3,3,'#491d24');rect(8,128,2,1,'#fee5ac')
  rect(1,138,8,3,'#332330');rect(4,140,3,2,'#feeeb8')
 }
 return c
}
function press(id){
 const c=disc(id),g=c.getContext('2d')
 // Only the label rotates. Keep a neutral spindle in the center.
 const label=square(72),l=label.getContext('2d')
 l.beginPath();l.arc(36,36,35,0,Math.PI*2);l.clip()
 onPrint(id,()=>{
  l.drawImage(c,74,74,72,72,0,0,72,72)
  g.fillStyle='#12111c';g.beginPath();g.arc(110,110,35,0,Math.PI*2);g.fill()
 })
 label.className='lp-label'
 return [c,label]
}
window.openTurntable=function(host,s,api,from){
 const {root,stage,dispose}=room(host,api)
 root.classList.toggle('lp-still',!!api.reduced)
 stage.classList.add('lp-station')
 stage.innerHTML='<div class="lp-casing"><button class="lp-sleeve"></button></div><div class="lp-deck">'+
  '<span class="lp-name">Cedar · 33⅓</span>'+
  '<button class="lp-platter"></button>'+
  '<button class="lp-switch" aria-keyshortcuts="Space"></button>'+
  '<button class="lp-eject" aria-keyshortcuts="R">Take off</button></div>'
 const shell=stage.querySelector('.lp-deck'),sleeve=stage.querySelector('.lp-sleeve')
 const platter=stage.querySelector('.lp-platter'),toggle=stage.querySelector('.lp-switch'),eject=stage.querySelector('.lp-eject')
 const notes=inserts(s,api,root,stage),casing=sleeve.parentElement
 const refined=s.musicArt==='refined'
 const needle=document.createElement('div'),rim=refined&&strobe()
 needle.className='lp-arm'
 needle.innerHTML='<i></i>'
 needle.prepend(arm(refined))
 if(rim)shell.prepend(rim)
 shell.prepend(player(refined));shell.append(needle)
 // Triangle formed by spindle, pivot and diamond, in deck pixels.
 const distance=Math.hypot(152,56),reach=Math.hypot(21,104)
 const offset=Math.atan2(-56,152)-Math.atan2(104,-21)
 function groove(side){
  const radius=103-45*side
  return (Math.acos((radius*radius-distance*distance-reach*reach)/(2*distance*reach))+offset)*180/Math.PI
 }
 // Where the arm sits for a point on the side, and the reverse.
 const rest=side=>refined?groove(side):20+33*side
 const edge=refined?groove(-.12):17.5,inner=rest(1)
 function under(angle){
  if(!refined)return (angle-20)/33
  const a=angle*Math.PI/180-offset
  const radius=Math.sqrt(distance*distance+reach*reach+2*distance*reach*Math.cos(a))
  return (103-radius)/45
 }
 let drag,hand,suppress=false,frame
 function motion(){
  const playing=s.recordLoaded&&s.source==='vinyl'
  const head=Sound.platterHead(s.recordLoaded)
  const label=platter.querySelector('.lp-label')
  // A record under the hand still follows it with reduced motion on.
  const still=api.reduced&&!hand
  if(label&&!still)label.style.transform='rotate('+head.angle+'rad)'
  if(rim&&label&&!still)rim.style.transform=label.style.transform
  const angle=hand?.arm?hand.angle:playing?rest(head.side):0
  needle.style.transform='rotate('+angle+'deg)'
  if(hand||playing&&!api.reduced)frame=requestAnimationFrame(motion)
 }
 function redraw(){
  const a=s.recordHand,b=s.recordLoaded,playing=!!b&&s.source==='vinyl'
  const label=playing?'Stop':'Play'
  casing.hidden=sleeve.hidden=!(a||b)
  if(sleeve.dataset.album!==(a||b||'')){
   sleeve.dataset.album=a||b||''
   notes.tuck(casing,a||b)
  }
  sleeve.replaceChildren()
  if(a)sleeve.append(disc(a))
  if(a||b){
   sleeve.append(jacket(a||b))
   sleeve.setAttribute('aria-label',a?'Put on '+title(a):'Take off '+title(b))
  }
  stage.classList.toggle('lp-on',playing)
  stage.classList.toggle('lp-carry',!!a)
  stage.classList.toggle('lp-empty',!(a||b))
  eject.disabled=!b
  toggle.disabled=!b&&!a
  toggle.textContent=a?'Put on':label
  toggle.setAttribute('aria-label',toggle.textContent+' '+title(a||b))
  // Pausing the platter preserves the label's angle.
  if(platter.dataset.album!==(b||'')){
   platter.dataset.album=b||''
   platter.replaceChildren(...(b?press(b):[]))
  }
  platter.setAttribute('aria-label',a?'Put on '+title(a):b?label+' '+title(b):'Empty turntable')
  shell.setAttribute('role','group')
  shell.setAttribute('aria-label',b?(playing?'Playing ':'Paused ')+title(b):'Empty turntable')
  cancelAnimationFrame(frame);motion()
 }
 function load(from){
  if(!s.recordHand)return
  const old=s.recordLoaded
  s.recordLoaded=s.recordHand;s.recordHand=null
  s.lastInput=s.source='vinyl'
  api.fx('cloth',.8)
  api.save()
  redraw()
  if(old)api.toast(title(old)+' is back on the hi-fi shelf.')
  if(!api.reduced&&platter.animate&&from){
   const to=platter.getBoundingClientRect()
   platter.animate([{transform:'translate('+(from.x-to.x+(from.width-to.width)/2)+'px,'+(from.y-to.y+(from.height-to.height)/2)+'px) scale('+from.width/to.width+')'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.68,.25,1)'})
  }
 }
 function lift(){
  if(!s.recordLoaded)return
  if(s.recordHand){api.toast('Your hands are full.');return}
  if(full(s,api))return
  if(s.source==='vinyl')s.source='off'
  s.recordHand=s.recordLoaded;s.recordLoaded=null
  api.fx('cloth');api.save();redraw()
 }
 function power(){
  if(!s.recordLoaded){if(s.recordHand)load(sleeve.getBoundingClientRect());return}
  s.source=s.source==='vinyl'?'off':'vinyl'
  if(s.source==='vinyl')s.lastInput='vinyl'
  api.fx('click');api.save();redraw()
 }
 const needRecord=()=>api.toast('No record on the turntable. Choose one from the shelf.',4200)
 function action(){
  if(s.recordHand)load(sleeve.getBoundingClientRect())
  else if(s.recordLoaded)power()
  else needRecord()
 }
 // Set the needle down on the record, or back on its rest.
 function cue(angle){
  const down=angle>=edge
  Sound.setNeedle(down?under(angle):null)
  s.source=down?'vinyl':s.source==='vinyl'?'off':s.source
  if(down)s.lastInput='vinyl'
  else api.fx('click',.5)
  api.save();redraw()
 }
 // Arrow keys nudge the needle a few grooves at a time.
 function nudge(way){
  if(!s.recordLoaded||s.source!=='vinyl')return false
  const side=Sound.platterHead(s.recordLoaded).side
  Sound.setNeedle(Math.max(0,Math.min(.995,side+way*.06)))
  api.save();redraw()
  return true
 }
 function spot(e,x,y){
  const b=shell.getBoundingClientRect(),k=b.width/332
  return [(e.clientX-b.x)/k-x,(e.clientY-b.y)/k-y]
 }
 function grip(target,e,arm){
  if(!s.recordLoaded||s.recordHand||e.button!==0||hand||drag)return
  const at=arm?spot(e,278,60):spot(e,126,116)
  hand={arm,at,id:e.pointerId,x:e.clientX,y:e.clientY,since:e.timeStamp,moved:false,target}
  target.setPointerCapture(e.pointerId)
  if(arm){
   const head=Sound.platterHead(s.recordLoaded)
   hand.angle=s.source==='vinyl'?rest(head.side):0
  }else{
   if(s.source==='vinyl')Sound.holdRecord()
   shell.classList.add('lp-touch')
  }
  cancelAnimationFrame(frame);motion()
 }
 function drift(e){
  if(e.pointerId!==hand?.id)return
  const start=!hand.moved&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)>5
  if(hand.arm&&!hand.moved&&!start)return
  if(start){
   hand.moved=true
   if(hand.arm){Sound.liftNeedle();shell.classList.add('lp-lifted');api.fx('click',.3)}
  }
  const [x,y]=hand.arm?spot(e,278,60):spot(e,126,116),[a,b]=hand.at
  if(hand.arm)hand.angle=Math.max(0,Math.min(inner,hand.angle+Math.atan2(a*y-b*x,a*x+b*y)*180/Math.PI))
  else Sound.turnRecord(Scratch.sweep(a,b,x,y,109))
  hand.at=[x,y]
 }
 function letGo(e,cancelled){
  if(!hand||e&&e.pointerId!==hand.id)return
  const h=hand;hand=null
  shell.classList.remove('lp-touch','lp-lifted')
  if(h.arm){
   if(h.moved){
    // An interrupted move puts the needle back where it was.
    if(cancelled){
     const head=Sound.platterHead(s.recordLoaded)
     Sound.setNeedle(s.source==='vinyl'?head.side:null)
     api.save()
    }else cue(h.angle)
   }
  }else Sound.releaseRecord()
  // A quick tap still works as Play and Stop. A held or turned record doesn't.
  suppress=!cancelled&&(h.moved||!h.arm&&e.timeStamp-h.since>280)
  cancelAnimationFrame(frame);motion()
 }
 for(const [target,arm] of [[platter,false],[needle,true]]){
  target.onpointerdown=e=>{suppress=false;grip(target,e,arm)}
  target.onpointermove=drift
  target.onpointerup=e=>letGo(e)
  target.onpointercancel=target.onlostpointercapture=e=>letGo(e,true)
  target.addEventListener('click',e=>{
   if(suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
   suppress=false
  },true)
 }
 needle.onclick=action
 platter.onclick=action
 toggle.onclick=action
 eject.onclick=lift
 sleeve.onclick=()=>{if(s.recordHand)load(sleeve.getBoundingClientRect());else lift()}
 function endDrag(){
  if(!drag)return
  drag.ghost?.remove()
  sleeve.classList.remove('lp-drag')
  shell.classList.remove('lp-over')
  drag=null
 }
 function inside(e){
  const b=shell.getBoundingClientRect()
  return e.clientX>=b.x&&e.clientX<=b.right&&e.clientY>=b.y&&e.clientY<=b.bottom
 }
 sleeve.onpointerdown=e=>{
  suppress=false
  if(!s.recordHand||e.button!==0||drag)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  sleeve.setPointerCapture(e.pointerId)
 }
 sleeve.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  if(!drag.ghost){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
   const ghost=drag.ghost=disc(s.recordHand)
   ghost.className='lp-ghost'
   ghost.style.width=sleeve.clientWidth+'px'
   root.append(ghost)
   sleeve.classList.add('lp-drag')
  }
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
  shell.classList.toggle('lp-over',inside(e))
 }
 sleeve.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  if(drag.ghost){
   // A pointer click follows a drag on captured elements. Only the drop counts.
   suppress=true
   if(inside(e))load(drag.ghost.getBoundingClientRect())
  }
  endDrag()
 }
 sleeve.addEventListener('click',e=>{
  if(suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
  suppress=false
 },true)
 sleeve.onpointercancel=sleeve.onlostpointercapture=endDrag
 function key(e){
  if(e.repeat)return false
  if(notes.page)return notes.page.key(e)
  if(e.key==='Escape'&&drag){suppress=true;endDrag();return true}
  if(hand&&e.key==='Escape'){letGo(null,true);return true}
  if(drag||hand)return true
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')return nudge(e.key==='ArrowLeft'?-1:1)
  if(e.key.toLowerCase()==='n')casing.querySelector('.lp-insert')?.click()
  else if(e.key===' '||e.key.toLowerCase()==='e'){
   if(document.activeElement?.matches('.lp-insert'))document.activeElement.click()
   else action()
  }
  else if(e.key.toLowerCase()==='r')lift()
  else return false
  return true
 }
 redraw()
 if(from==='pressing'&&s.recordHand)load(sleeve.getBoundingClientRect())
 if(!s.recordHand&&!s.recordLoaded)needRecord()
 return {key,destroy(){letGo(null,true);cancelAnimationFrame(frame);endDrag();notes.page?.destroy();dispose()}}
}
})()
