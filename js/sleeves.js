/* Cedar FM · records left behind
 * One pressed jacket, from a sliver on the baggage rack to the label
 * on the platter. An old collection is only missing the folded inserts.
 */
(()=>{
'use strict'
const notes={
 orchard:{
  room:'basement',edge:'Apple season',serial:'03',ink:'#314735',paper:'#efcc8b',
  print:'Orchard was tucked into a row of books by the reading lamp.',
  words:'One September we counted the deer in the windfalls. On the last page of the album you wrote, “Play this with the windows open.”',
  x:819,y:470,w:34,h:34,angle:-.073,reach:[819,347,'down']
 },
 cup:{
  room:'sauna',edge:'First steep',serial:'05',ink:'#783922',paper:'#e6ae69',
  print:'A copy of Half a Cup turned up among the pottery books.',
  words:'There’s a brown ring on the back. I set a cup over it once. Same crooked foot as the first bowl I ever threw.',
  x:243,y:178,w:36,h:35,angle:.07,reach:[225,360,'up']
 },
 secondsun:{
  room:'summit',edge:'Above the clouds',serial:'07',ink:'#793827',paper:'#f4c184',
  print:'Second Sun was on the shelf below the lookout bunk.',
  words:'We watched the sun set at the station. By the time we got up here it was still hanging over the lake. Two sunsets on one ticket.',
  x:861,y:248,w:34,h:35,angle:.065,reach:[831,319,'up']
 },
 firline:{
  room:'shed',edge:'Siding No. 3',serial:'10',ink:'#1d4941',paper:'#c9cd8e',
  print:'Fir Line was resting against an old toolbox under the bench.',
  words:'The strings come in just as the wheels cross the joints in the track. I used to think the train was on the record.',
  x:595,y:351,w:37,h:36,angle:-.092,reach:[599,397,'up']
 },
 switchback:{
  room:'station',edge:'High Pass',serial:'04',ink:'#994126',paper:'#efcd88',
  print:'An old punch ticket fell out of Switchback.',
  words:'Dad sang the steel guitar part all the way up. At the last bend he missed the turn. We got to sing the last verse twice.',
  x:210,y:309,w:39,h:38,angle:-.075,reach:[201,400,'up']
 },
 marmalade:{
  room:'kitchen',edge:'Sunday morning',serial:'06',ink:'#306146',paper:'#f6d379',
  print:'Marmalade still smells a little like orange peel.',
  words:'You used to peel an orange in one long curl before the flute came in. I tried again this morning. Three pieces. Getting closer.',
  x:228,y:388,w:36,h:35,angle:.054,reach:[242,336,'down']
 },
 tide:{
  room:'boathouse',edge:'West cove',serial:'09',ink:'#604467',paper:'#d6dcae',
  print:'Found Low Tide wrapped up dry with the boat gear.',
  words:'I painted that little sunset above the hi-fi from the end of this pier. The boat always came home just as the keys came in.',
  x:934,y:134,w:35,h:34,angle:.081,reach:[913,397,'up']
 },
 afterhours:{
  room:'lodge',edge:'Camp Sundown',serial:'11',ink:'#88302a',paper:'#efc68e',
  print:'The piano at camp had a copy of After Hours.',
  words:'We lost the key to the hall. June went through the window in her good shoes just to play the last chorus again.',
  x:848,y:206,w:38,h:37,angle:.046,reach:[897,384,'up']
 },
 nightbus:{
  room:'carriage',edge:'Last departure',serial:'12',ink:'#73354e',paper:'#edc1a0',
  print:'A pink transfer was tucked in Night Bus.',
  words:'I waited a whole side for the last bus. So did the driver. She was listening through the open door.',
  x:671,y:135,w:37,h:36,angle:-.116,reach:[651,349,'up']
 },
 rings:{
  room:'glasshouse',edge:'Under glass',serial:'14',ink:'#315852',paper:'#ddd095',
  print:'Found a pressed leaf in the sleeve of Rings.',
  words:'I played one low note into the rafters. The glass gave it back three times. If you listen closely you can hear me laughing.',
  x:763,y:353,w:37,h:35,angle:-.071,reach:[707,401,'up']
 }
}
const ids=Object.keys(notes)
const found=(s,id)=>Object.hasOwn(s.discover?.sleeves||{},id)
// A returning listener can collect the insert for an LP they already own.
const insertOnly=(s,id)=>!found(s,id)&&Records.owned(s,id)
const stamp=id=>'sleeve-'+id
const place=r=>ids.find(id=>notes[id].room===r)
const {sin,cos,floor,round,min,max,PI}=Math
const sky='#f6e4b7',umber='#422324'
const rand=i=>{const a=sin(i*7.328+9)*6733.21;return a-floor(a)}
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(g,x,y,r,c,h=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,2*PI);g.fill()}
function path(g,c,p,stroke=0){
 g.beginPath();g.moveTo(p[0],p[1])
 for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
 if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}
 else{g.closePath();g.fillStyle=c;g.fill()}
}
function gradient(g,y,h,...colors){
 const tint=g.createLinearGradient(0,y,0,y+h)
 colors.forEach((c,j)=>tint.addColorStop(j/(colors.length-1),c))
 return tint
}
function lettering(g,text,x,y,n,c,align='left'){
 g.font='bold '+n+'px Cedar,monospace';g.textAlign=align;g.fillStyle=c;g.fillText(text,x,y)
}
// A line drawing printed on the corner of each insert. Small enough to
// recognize on a bin tab, detailed enough to read on the unfolded page.
function vignette(g,id,ink){
 g.save();g.lineCap='square'
 const r=(...a)=>rect(g,...a),p=(...a)=>path(g,...a),d=(...a)=>dot(g,...a)
 if(Records.albums[id]?.custom){
  d(-2,-15,14,ink)
  for(const radius of [9,11]){
   g.lineWidth=1;g.strokeStyle='#e5cea989'
   for(const a of [-2.8,.34]){
    g.beginPath();g.arc(-2,-15,radius,a,a+1.1);g.stroke()
   }
  }
  d(-2,-15,6,'#e96b33');d(-2,-15,2,sky)
  p('#fff3d6',[14,-27,14,-14,6,-7],4)
  p(ink,[15,-27,15,-14,7,-7],2)
  d(15,-27,3,ink)
 }else if(id==='orchard'){
  p(ink,[-14,-18,2,-22,13,-30],2)
  p(ink,[-9,-20,-13,-27,-6,-26,-2,-22])
  p(ink,[3,-22,12,-23,15,-18,8,-18])
  p(umber,[-1,-22,-2,-12],2)
  d(-5,-9,8,'#aa3921',9);d(2,-9,8,'#bd4328',9)
  d(-4,-11,7,'#e7612f',6);d(-7,-13,2,'#ffb75c')
 }else if(id==='cup'){
  d(0,-3,16,'#b55a28',3);d(0,-4,15,'#f0b95e',2.4)
  g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.arc(9,-11,5,-2,1.8);g.stroke()
  d(-2,-13,10,ink,10);r(-12,-16,20,5,ink)
  d(-2,-16,10,sky,3.5);d(-2,-15,8,'#713021',2.2)
  for(const x of [-5,0])p('#c47338',[x,-22,x+1,-24,x-1,-27,x+1,-30],1.6)
 }else if(id==='secondsun'){
  d(0,-17,12,'#ea6e31')
  p(ink,[-16,-18,-5,-10,1,-16,7,-12,17,-18,17,-8,-16,-8])
  r(-14,-6,28,1,ink);r(-10,-3,21,1,ink)
  p('#ed7c38',[-7,-8,7,-8,1,0])
 }else if(id==='firline'){
  for(const [x,h,c] of [[-10,21,'#678354'],[10,17,'#678354'],[0,30,ink]]){
   r(x-1,-h,2,h,c)
   for(let k=0;k<3;k++){
    const y=-h+k*h*.22
    p(c,[x,y,x-h*.27,y+h*.43,x,y+h*.37,x+h*.26,y+h*.43])
   }
  }
 }else if(id==='marmalade'){
  d(-4,-10,12,'#e27c27');d(-7,-12,9,'#ffab38')
  p(ink,[-4,-20,-6,-27,-5,-26,0,-23,11,-28,8,-23,1,-20])
  d(7,-8,11,'#bd5925');d(7,-9,10,'#fff2bf');d(7,-9,8,'#ff8f26')
  for(let i=0;i<7;i++){
   const a=i*PI*2/7
   p('#fff1ae',[7,-9,7+8*cos(a),-9+8*sin(a)],1.5)
  }
  r(-14,-15,3,2,sky);r(-10,-18,2,1,sky)
 }else if(id==='switchback'){
  p(ink,[-20,-25,17,-30],1.3);p(ink,[-5,-27,1,-27,2,-21],2)
  p(ink,[-12,-21,12,-21,15,-17,14,-3,10,0,-11,0,-14,-3,-14,-18])
  r(-12,-18,24,14,'#d75b25');r(-11,-17,22,8,sky)
  for(const x of [-11,-4,4])r(x,-16,6,6,'#395563')
  r(-9,-7,17,1,sky);r(8,-4,4,2,ink)
 }else if(id==='tide'){
  for(let j=0;j<3;j++)for(let k=-2;k<2;k++)p(ink,[k*9,j*3-4,k*9+5,j*3-6,k*9+9,j*3-4],1)
  p(ink,[-16,-11,16,-11,9,-6,-10,-6]);r(0,-30,1.5,20,ink)
  p('#e0773d',[-13,-14,-1,-27,-1,-14])
  p(ink,[3,-26,11,-14,3,-14])
 }else if(id==='afterhours'){
  r(-15,-16,31,17,ink)
  for(let i=0;i<6;i++)r(-14+i*5,-15,4,14,'#fff1c9')
  for(const i of [0,1,3,4,5])r(-11+i*5,-15,3,8,ink)
  p(ink,[-6,-22,-6,-29,7,-31,7,-23],1.8)
  d(-8,-21,3,ink,2.5);d(5,-23,3,ink,2.5)
 }else if(id==='nightbus'){
  p(ink,[-18,-19,-13,-24,11,-24,16,-21,19,-5,17,-3,-17,-3])
  r(-16,-22,29,16,'#cb5257')
  r(-17,-10,34,3,'#388c9b')
  for(let j=-15;j<11;j+=6)r(j,-20,5,8,'#ffdf9a')
  r(14,-12,3,3,sky)
  for(const x of [-10,10]){d(x,-4,5,ink);d(x,-4,2,sky)}
 }else{
  p(ink,[-3,2,3,-26],1.5)
  for(let j=0;j<7;j++)for(let k of [-1,1]){
   const x=-2+j*.8,y=-4-j*3,l=k*(12-j*1.4)
   p(j%2?'#527142':ink,[x,y,x+l*.65,y-2,x+l,y-6,x+l*.22,y-4])
  }
  p(ink,[2,-21,0,-27,5,-32,5,-27])
 }
 g.restore()
}
function sprig(g,x,y,a,L){
 g.save();g.translate(x,y);g.rotate(a);g.scale(L/30,L/30)
 path(g,'#49321f56',[-4,4,5,-25],1.3)
 vignette(g,'rings','#3a4a2b')
 g.restore()
}
// Items at the periphery of the worktop come from the same site as the
// record, e.g. a torn boarding coupon rather than a hi-fi plug on a train.
function decorate(g,id,w,h,tall){
 const note=notes[id]
 if(!note)return
 const {ink,paper}=note
 if(id==='orchard'){
  // A corner of the reading table, just inside the lamp's pool.
  g.save();g.translate(w-126,-34);g.rotate(.23)
  rect(g,0,4,217,96,'#2c131bb3');rect(g,0,0,217,96,'#531e1c')
  rect(g,4,0,213,92,'#903925');rect(g,18,0,2,92,'#5d221c')
  rect(g,24,0,1,87,'#eda757');rect(g,24,86,171,1,'#eda757')
  g.translate(82,69);g.scale(1.5,1.5);vignette(g,id,'#e4a95d');g.restore()
 }else if(id==='cup'){
  // Glaze tests from the pottery shelf, and two rings of tea.
  for(const [x,y,a] of [[75,h-22,.23],[95,h-38,-.13]]){
   g.save();g.translate(x,y);g.rotate(a)
   rect(g,-24,-23,52,52,'#34131498')
   rect(g,-25,-27,50,51,'#c7824b')
   rect(g,-24,-26,48,46,a>0?'#975139':'#486b62')
   rect(g,-24,-26,48,1,'#eebd7e');dot(g,-14,-17,4,'#4a231d')
   for(let j=0;j<26;j++)rect(g,round(rand(j)*44)-22,round(rand(j+8)*40)-23,1,1,'#ffcf9f91')
   g.restore()
  }
  for(const x of [w-81,w-75]){
   g.strokeStyle='#4d201e7a';g.lineWidth=3;g.beginPath();g.arc(x,23,42,.1,3.53);g.stroke()
  }
 }else if(id==='marmalade'){
  g.save();g.translate(0,h);g.rotate(.25)
  rect(g,-2,-104,w*.72,135,'#ead5ad')
  for(let j=0;j<w*.72;j+=21)rect(g,j,-104,10,135,'#b24b355d')
  for(let j=-102;j<20;j+=21)rect(g,-2,j,w*.72,10,'#b24b355d')
  g.restore()
  g.save();g.translate(w-(tall?121:74),77);g.rotate(.31);g.scale(2.7,2.7)
  vignette(g,id,ink);g.restore()
 }else if(id==='rings'){
  rect(g,0,0,w,h,'#19323040')
  for(let j=0;j<9;j++)sprig(g,14+j*17,19-j,1.7+j*.063,69+j*.62)
  for(let j=0;j<7;j++)sprig(g,w-20-j*8,h,6+j*.15,75+j*.62)
  for(let j=0;j<100;j++)rect(g,round(rand(j)*110),h-34+round(rand(j+50)*31),2,1,'#42212391')
 }else if(id==='afterhours'){
  g.save();g.translate(w-150,-30);g.rotate(.25)
  rect(g,0,0,220,120,'#edd29f')
  for(let k=0;k<4;k++)for(let j=0;j<5;j++)rect(g,6,16+k*27+j*3,200,1,'#68352b95')
  for(let j=0;j<56;j++){
   const x=9+j%15*13,y=18+floor(j/15)*27+round(12*rand(j))
   dot(g,x,y,2.8,umber,2);rect(g,x+2,y-9,1,9,umber)
  }
  g.restore()
 }else{
  rect(g,0,0,w,h,id==='nightbus'?'#170e3054':'#13202a2c')
  g.save();g.translate(tall?15:36,h-53);g.rotate(-.13)
  rect(g,0,0,151,62,umber);rect(g,0,-2,151,61,paper)
  rect(g,6,3,139,50,ink);rect(g,7,4,137,48,paper)
  for(let x=17;x<138;x+=6)rect(g,x,45,3,3,ink)
  lettering(g,note.edge.toUpperCase(),76,24,13,ink,'center')
  lettering(g,'No. 2'+note.serial+'87',76,38,10,ink,'center')
  g.restore()
  if(id==='tide'){
   // Flaked hemp mooring line with a little green tracer.
   for(let j=-28;j<w;j+=3){
    const y=round(25*sin(j*.013)-22+j*.05)
    path(g,'#351b22a1',[j,y+3,j+8,y+13],6)
    path(g,j%9?'#c58344':ink,[j,y,j+8,y+10],5)
    path(g,'#ffce81',[j,y-1,j+6,y+5],2)
   }
  }
 }
}
function liner(id){
 const a=Records.albums[id]
 if(!a.custom)return notes[id]
 const r=a.record,t=Math.round(r.duration)
 const length=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 const colors=Records.stocks[r.jacket?.stock]||Records.stocks[0]
 return {ink:colors.ink,paper:colors.paper,serial:'A'+String(a.serial).padStart(2,'0'),
  edge:'Day '+r.day+'  ·  '+length+(r.bpm?'  ·  '+Math.round(r.bpm)+' BPM':''),
  words:[r.note,Records.credits(r)].filter(Boolean).join('\n\n')||'Home recording.\nOne copy, cut at 33⅓ RPM.'}
}
function insert(id,n){
 const ink=n.ink,c=canvas(300,276),g=c.getContext('2d')
 rect(g,0,0,300,276,gradient(g,0,276,'#fff2ce','#f6dfb4','#f2d3a0'))
 rect(g,0,0,300,6,ink)
 rect(g,0,7,300,2,ink+'bc')
 rect(g,0,9,300,38,n.paper)
 for(let i=0;i<1400;i++)rect(g,round(rand(i)*300),round(rand(i+712)*276),1,1,i%2?'#89483715':'#fff2bb35')
 for(let j=0;j<2;j++){
  let x=148+j*2
  rect(g,x,10,2,266,j?'#fff6dd42':'#6839240e')
 }
 for(let y=218;y<224;y++)rect(g,0,y,300,1,y%2?'#fbebc277':'#7a47250e')
 for(let i=0;i<12;i++)dot(g,9,60+i*12,1.6,'#7b513541')
 rect(g,0,47,300,1,ink)
 // A specimen, concert ticket, or postmark, on different paper stock.
 g.save();g.translate(263,57);g.rotate(.09)
 rect(g,-22,-33,44,40,'#45222044');rect(g,-22,-36,44,40,'#fff3cf')
 for(let k=-21;k<22;k+=4)for(const y of [-36,4])rect(g,k,y-1,2,2,n.paper)
 vignette(g,id,ink)
 for(let i=0;i<3;i++){
  g.strokeStyle='#76432386';g.lineWidth=.95
  g.beginPath();g.arc(20,-17,16+3*i,1.2,4.7);g.stroke()
 }
 g.restore()
 // A printed edge to thumb when the insert is tucked in a sleeve at home.
 for(let i=19;i<280;i+=6)rect(g,i,232,3,1,'#7b423181')
 for(let k=0;k<12;k++)rect(g,21+4*k,245,1+k%3,12,ink)
 path(g,'#bc8550',[275,276,275,251,300,251])
 path(g,'#fbe5bc',[276,274,276,252,298,252])
 path(g,'#8c562e',[300,252,276,276,301,276])
 c.className='lp-paper'
 return c
}
function tab(id){
 const n=liner(id),b=document.createElement('button')
 b.className='lp-insert'
 b.type='button'
 b.setAttribute('aria-label','Read the liner note for '+Records.title(id))
 b.title='Read the liner note'
 b.setAttribute('aria-keyshortcuts','N')
 b.style.setProperty('--ink',n.ink)
 b.style.setProperty('--paper',n.paper)
 const mark=canvas(40,36)
 const g=mark.getContext('2d');g.translate(20,33)
 vignette(g,id,n.ink);b.append(mark)
 return b
}
function spread(root,id,api,options){
 const n=liner(id),stage=document.createElement('div'),title=Records.title(id)
 const a=Records.albums[id]
 stage.className='lp-find'
 stage.style.setProperty('--ink',n.ink)
 stage.innerHTML='<div class="lp-wrap"></div><article class="lp-page"></article>'
 root.append(stage)
 const wrap=stage.firstElementChild,page=stage.lastElementChild
 function line(tag,value){
  const e=document.createElement(tag);e.textContent=value;page.append(e)
  return e
 }
 const heading=line('h2',title)
 line('small',n.edge)
 const body=line('p',n.words)
 const d=api.state?.discover
 const sent=a.custom&&(d?.airLog?.[id]||[d?.firstAir,d?.onAir].find(it=>it?.id===id))
 if(sent){
  const at=Number.isFinite(sent.minute)?' · '+String(Math.floor(sent.minute/60)).padStart(2,'0')+':'+String(sent.minute%60).padStart(2,'0'):''
  const stamp=line('em','94.7 FM · Day '+sent.day+at)
  stamp.className='lp-air'
  stamp.title='First broadcast from the summit'
  const answer=d.answers?.[id]
  if(answer&&window.Neighbors?.people[answer.who]){
   const {name}=Neighbors.people[answer.who]
   const reply=line('em',name+' · Day '+answer.day)
   reply.title='Answered by '+Neighbors.label(answer.who).toLowerCase()
   reply.className='lp-air lp-answer'
  }
 }else line('em',a.description+(a.custom?'   ·   CF '+n.serial:''))
 if(a.custom){
  const wav=line('button','Save WAV')
  wav.type='button'
  wav.className='lp-export'
  wav.onclick=async()=>{
   wav.disabled=true
   try{await Pressing.exportSide(id)}
   catch{api.toast('Could not save a copy of this side.')}
   finally{wav.disabled=false}
  }
 }else line('b','CF '+n.serial)
 const button=line('button',options.done)
 button.type='button'
 if(options.take)wrap.append(Records.disc(id))
 const sleeve=Records.jacket(id)
 sleeve.setAttribute('aria-hidden','true')
 wrap.append(sleeve)
 if(options.take){
  wrap.classList.add('can-take')
  wrap.onclick=options.close
 }
 page.prepend(insert(id,n))
 let observer
 if(a.custom){
  page.classList.add('lp-original')
  // Preserve the author's line breaks. Very long verses remain scrollable.
  function fit(){
   for(const e of [heading,body]){
    e.style.fontSize=''
    let px=parseFloat(getComputedStyle(e).fontSize)
    while(px>12&&e.scrollHeight>e.clientHeight)e.style.fontSize=(px=Math.max(12,px-1))+'px'
    if(e===body)e.tabIndex=e.scrollHeight>e.clientHeight?0:-1
   }
  }
  observer=new ResizeObserver(fit)
  observer.observe(page);fit()
 }
 button.onclick=options.close
 button.focus({preventScroll:true})
 function key(e){
  if(e.repeat)return false
  const k=e.key.toLowerCase()
  if(e.target?.classList?.contains('lp-export')&&(k==='enter'||k===' '))return false
  if(k==='e'||k==='enter'||k===' '){options.close();return true}
  if(k==='escape'&&!options.field){options.close();return true}
  return false
 }
 return {key,destroy(){observer?.disconnect();stage.remove()}}
}
function pick(s,api,id){
 const n=notes[id],legacy=insertOnly(s,id)
 api.fx('page',.72)
 api.show(Records.title(id),host=>{
  const {root,stage,dispose}=Records.room(host,api,'lp-'+id)
  stage.remove()
  const card=spread(root,id,api,{
   field:true,take:!legacy,done:legacy?'Keep note':'Take home',
   close(){
    if(!found(s,id)){
     ;(s.discover.sleeves??={})[id]=s.day
     // The discovery itself puts the LP on the hi-fi shelf. Leave the
     // player's hands free, even if they are carrying a mug or a toy.
     window.Journal?.remember(s,stamp(id),legacy?'Found the missing liner note for '+Records.title(id)+'.':n.print)
     api.fx('cloth',.79)
     api.save()
    }
    api.close()
    if(!legacy)api.toast(Records.title(id)+' is on the hi-fi shelf.',2550)
   }
  })
  return {key:card.key,destroy(){card.destroy();dispose()}}
 })
}
window.Sleeves={decorate,tab,spread}

// All jackets are the same physical format. Their stance, edge lighting,
// occlusion and contact shadow belong to the shelf that supports them.
const faces={}
function folded(id){
 const n=notes[id],c=canvas(88,86),g=c.getContext('2d')
 rect(g,0,0,88,86,gradient(g,0,86,'#fff4ca',n.paper))
 rect(g,0,0,88,6,n.ink)
 rect(g,4,10,48,49,umber);g.drawImage(Records.cover(id),5,11,46,47)
 g.save();g.translate(69,41);g.scale(.75,.75);vignette(g,id,n.ink);g.restore()
 for(let i=0;i<3;i++)rect(g,6,65+i*6,round(70-5*i),2,n.ink+'bb')
 path(g,'#ab8151',[70,86,70,68,88,68])
 path(g,'#ffe8a3',[71,85,71,69,87,69])
 return c
}
function face(id,slip){
 const key=slip?'paper'+id:id
 return faces[key]||=slip?folded(id):Records.cover(id)
}
// The same insert as it stands on a shelf, set straight onto the room's
// pixels. The full page reduced this far is only a smudge.
function standing(id,w,h,edge){
 const n=notes[id],c=canvas(w,h),g=c.getContext('2d'),r=(...a)=>rect(g,...a)
 r(0,0,w,h,n.paper);r(0,0,w-1,h-1,'#fbe9c0');r(1,h-9,w-2,8,'#f4d9a6')
 r(0,0,w,3,n.ink);r(0,4,w,1,n.ink)
 const u=min(w-17,h-18)
 r(2,7,u+2,u+2,umber)
 g.drawImage(SceneRaster.prepare(Records.cover(id),u,u),3,8)
 // A pressing in its label's color, beside the picture.
 const x=u+5
 // The lean moves whole rows sideways. Seat the disc between two steps.
 const lean=y=>round(edge+n.angle*(h-y-.5))
 const y=[9,10,8,11,12,7].find(y=>lean(y)===lean(y+7))??9
 for(const [i,k] of [[2,4],[1,6],[0,8],[0,8],[0,8],[0,8],[1,6],[2,4]].entries())r(x+k[0],y+i,k[1],1,n.ink)
 r(x+3,y+3,2,2,'#ef9a4a');r(x+2,y+1,2,1,'#ffffff4d')
 for(let i=0;i<3;i++)r(x,y+11+i*3,7-i*2,1,n.ink+'a8')
 for(let i=0;i<2;i++)r(3,h-6+i*3,round(w*.56)-i*6,1,n.ink)
 for(let i=0;i<6;i++){r(w-6+i,h-1-i,6-i,1,'#ab8151');r(w-6+i,h-6,1,6-i,i?'#ffe8a3':'#ab8151')}
 return c
}
function satchel(g){
 // Cable car operator's canvas ticket pouch on a peg by the breaker.
 const r=(...p)=>rect(g,...p),p=(c,a,w)=>path(g,c,a,w)
 p('#311b1eae',[-25,-17,4,-68,24,-18,31,7,24,21,-25,20])
 p('#351915',[-21,-21,-1,-65,2,-65,21,-21],5)
 p('#994222',[-21,-21,-1,-65,2,-65,21,-21],3)
 p('#f89651',[-21,-21,-1,-65,2,-65,21,-21],.8)
 dot(g,1,-64,3.6,umber);dot(g,0,-65,2,'#eab161');r(-1,-66,2,1,sky)
 r(-26,-22,53,39,'#30191a');r(-25,-20,51,34,'#60311e')
 r(-23,-21,47,30,'#210f18');r(-23,-22,47,1,'#ffbb64')
}
function flap(g,empty){
 const r=(...p)=>rect(g,...p)
 path(g,'#341816',[-26,-13,27,-14,26,14,23,17,-23,17,-26,14])
 path(g,gradient(g,-13,31,'#c7672d','#934328','#692b1b'),[-25,-13,26,-14,25,13,23,15,-24,15])
 r(-25,-14,51,2,'#56211d');r(-24,-13,50,1,'#f39144')
 if(empty){
  path(g,'#57221d',[-25,-19,24,-20,24,-6,19,-2,-19,-2,-25,-5])
  path(g,gradient(g,-18,14,'#e98740','#a74926'),[-25,-18,24,-19,23,-8,19,-4,-20,-4,-25,-7])
  r(-23,-19,46,1,'#ffb665')
 }
 // Scuffs, a stitched hem and a browned maker's patch.
 for(let i=0;i<72;i++)r(-23+floor(45*rand(i)),-10+floor(22*rand(i+65)),1+i%3,1,i%3?'#541c1335':'#ffdcab27')
 for(let j=-21;j<23;j+=4)r(j,12,2,1,'#ee8e40')
 r(-8,0,15,9,'#591e1b');r(-8,0,14,8,'#cc8845')
 r(-7,1,12,6,'#6f3426');r(-6,2,10,4,'#dfa45a')
 for(let j=-5;j<4;j+=3)r(j,3,2,2,'#6e391f')
 r(-23,-10,2,20,'#f4944d54');r(-24,-4,1,10,'#faab659e')
 r(22,-11,3,24,'#4813206e')
 for(let j of [-17,15]){
  r(j-2,-12,6,27,'#54211d');r(j-1,-12,4,27,'#994422')
  r(j-3,-7,8,5,'#451e16');r(j-3,-8,7,4,'#dd8a3a')
  r(j-2,-7,5,2,'#603119');r(j-3,-8,5,1,'#ffd687')
 }
}
const jacketArt={}
// The multiplier that darkens white paper as far as a wash would.
function shaded(wash){
 const n=parseInt(wash.slice(1),16),a=(n&255)/255
 return 'rgb('+[24,16,8].map(k=>Math.min(255,round(1.1*(255*(1-a)+a*(n>>>k&255))))).join(' ')+')'
}
function sceneJacket(g,id,slip,empty,night,dawn,s){
 const n=notes[id],w=n.w-(slip?6:0),h=n.h-(slip?5:0)
 const dark=id==='nightbus'||id==='rings'||night
 const dim=id==='orchard'&&s.discover.floorDark||night&&(
  id==='tide'&&s.discover.shedDark||id==='marmalade'&&s.lamps.kitchen===false||
  id==='cup'&&!s.lamps.fern||id==='firline')
 g.save();g.translate(n.x,n.y)
 if(id==='switchback'){
  // Preserve depth and the peg even after the pocket has been emptied.
  g.save();satchel(g)
  if(empty)flap(g,true)
  if(night){
   g.globalCompositeOperation='source-atop';g.globalAlpha=.6
   g.fillStyle='#0c1433';g.fillRect(-40,-90,80,120)
  }
  g.restore()
 }
 if(empty){g.restore();return}
 const lip=id==='nightbus'?1:0
 dot(g,3,0,w*.59,'#1e0d1793',3.3)
 dot(g,0,-lip,w*.52,'#260b12bc',1.9)
 g.save();g.transform(1,0,-n.angle,1,0,-lip)
 const x=-floor(w/2)
 rect(g,x+3,-h+1,w+1,h,'#1b071680')
 rect(g,x-1,-h-1,w+3,h+2,'#2c1418')
 rect(g,x,-h,w+1,h,n.paper)
 // Keep the printed ink on the same grid as the sleeve, including old
 // saves where only a folded insert is left to pick up.
 const key=slip?'insert'+id:id
 const W=round(w*SceneRaster.scale),H=round(h*SceneRaster.scale)
 const art=jacketArt[key]??=slip?standing(id,W,H,g.getTransform().e+x*SceneRaster.scale):SceneRaster.prepare(face(id),W,H)
 g.imageSmoothingEnabled=false
 g.drawImage(art,x,-h,w,h)
 // Reflected light across uncoated paper and a narrow split on the spine.
 const glaze=g.createLinearGradient(x,-h,x+w*.82,0)
 glaze.addColorStop(0,dark?'#ffc3715b':'#fff4bd6d')
 glaze.addColorStop(.43,dark?'#b6672b38':'#cd672a23')
 glaze.addColorStop(1,dark?'#37102583':'#31162952')
 rect(g,x,-h,w,h,glaze)
 rect(g,x,-h-1,w+1,1,'#ffc27b')
 rect(g,x,-h,1,h,'#f5b36c')
 rect(g,x+1,-h,1,h,'#3811215f')
 rect(g,x+w,-h,1,h,'#693018')
 rect(g,x+w-2,-3,2,2,'#e6b976')
 rect(g,x+1,-h,3,1,sky)
 rect(g,x,-3,w,3,'#180f181c')
 if(dim||night&&!['rings','nightbus'].includes(id)){
  // Multiply, so the paper goes dim without turning grey.
  g.globalCompositeOperation='multiply'
  // The two left outdoors take the blue of the moon.
  rect(g,x-1,-h-1,w+3,h+2,night&&['firline','switchback'].includes(id)?'#6a86e0':shaded(dim?id==='marmalade'?'#2a1a3a78':'#12162cbe':id==='marmalade'?'#6b201439':'#26142d64'))
  g.globalCompositeOperation='source-over'
 }else if(dawn)rect(g,x,-h,w,h,'#ed79302d')
 // Lamplight spills across one edge, with a tight highlight on the fold.
 const cold=id==='marmalade'&&s.lamps.kitchen===false
 if(!dim&&!cold&&['marmalade','afterhours','tide','nightbus','cup','orchard'].includes(id)){
  const light=g.createLinearGradient(x-1,-h,x+w*.7,-h*.67)
  light.addColorStop(0,night?'#ffbd4db8':'#ffd1736e')
  light.addColorStop(.18,night?'#ed843a5a':'#ffac4325')
  light.addColorStop(1,'#ffac4300')
  rect(g,x-1,-h-1,w+2,h+1,light)
 }
 g.restore()
 if(id==='switchback'){
  flap(g,false)
  // Shade the leather and its ink outline, never the card above it.
  if(night)path(g,'#0c143399',[-26,-14,27,-14,26,14,23,17,-23,17,-26,14])
 }else if(id==='nightbus'){
  rect(g,-24,0,49,1,'#dfa045');rect(g,-24,1,49,1,'#81411c')
 }
 g.restore()
}

// One small print over the hi-fi changes with two pressings. Only its
// painted surface changes. The wooden frame stays part of the wall.
let lastTap=-100
const film=canvas(50,55),f=film.getContext('2d')
function sceneMusic(s){
 return s.room==='music'&&s.source==='vinyl'&&['nightbus','tide'].includes(s.recordLoaded)
}
function movingPrint(g,s,t,night){
 const bus=s.recordLoaded==='nightbus',age=s.elapsed-lastTap
 const answering=age>=0&&age<4
 const u=s.calm?4:t
 const r=(...a)=>rect(f,...a)
 f.clearRect(0,0,50,55)
 if(bus){
  r(0,0,50,55,gradient(f,0,45,'#142749b0','#99416965','#f66f47'))
  for(let j=0;j<8;j++){
   const x=floor(rand(j+51)*50),y=floor(rand(j)*20)
   r(x,y,1,1,j%3?'#ffd693':'#f9e3a9')
  }
  for(let j=0;j<12;j++){
   const x=j*5-3,h=5+round(rand(50+j)*16),y=42-h
   r(x,y,6,h,'#4a3351');r(x,y+1,4,h-1,'#282e4c')
   for(let i=y+3;i<41;i+=4)r(x+1,i,2,2,rand(i+j)>.39?'#ffb453':'#be5467')
  }
  r(0,42,50,13,'#24223b');r(0,43,50,1,'#f47954')
  r(0,47,50,1,'#965370');r(0,48,50,7,'#1a2136')
  const x=round(u*8)%71-18
  r(x-6,41,8,1,'#fe5a46a0');r(x-3,40,6,1,'#ff9139')
  r(x,35,17,7,'#fa704a');r(x+1,34,15,1,'#ffd586')
  r(x,39,17,2,'#288696');r(x,36,17,3,'#44324c')
  for(let j=1;j<17;j+=4)r(x+j,36,3,3,'#ffd589')
  r(x+1,42,3,2,'#211722');r(x+12,42,3,2,'#211722')
  r(x+16,40,2,1,'#fff2bf');r(x+17,41,6,1,'#ffe288')
  for(let j=0;j<5;j++)r(x+round(rand(j)*9),46+j,6,1,j%2?'#f87c4ca8':'#ffad517c')
  // A passenger rings for the next stop. The windows light in a wave.
  if(answering)for(let j=0;j<8;j++){
   const y=round(31-6*Math.abs(sin(j+1)))
   if(s.calm||age>j*.12){r(j*6+1,y,2,5,'#ffef98');r(j*6+4,y+1,1,3,'#fff9e1')}
  }
 }else{
  r(0,39,50,16,gradient(f,39,16,'#a2645688','#483449b7','#3d3447'))
  for(let j=0;j<36;j++){
   const x=round(31+rand(j+23)*18-9+sin(u*1.1+j)*3)
   r(x,40+round(rand(j)*15),j%3+1,1,j%2?'#ff9c4a':'#f57840')
  }
  const x=round(u*3.6)%70-12,y=42+round(2*sin(u*.9))
  r(x-10,y+1,17,1,'#ffd48a');r(x-3,y+3,15,1,'#282538a3')
  r(x,y,13,1,'#281e2a');r(x+1,y+1,10,1,'#311327');r(x+4,y-11,1,11,'#3d2636')
  for(let j=0;j<8;j++)r(x+5,y-9+j,round(j*.8)+1,1,'#ffe5aa')
  for(let j=0;j<6;j++)r(x+3-floor(j*.55),y-7+j,1+floor(j*.55),1,'#ff9250')
  if(answering){
   for(let j=0;j<3;j++){
    const x=round((s.calm?19:age*17)+j*6),y=round(22-j*6+sin(u+j))
    r(x,y,1,1,umber);r(x-2,y-1,2,1,umber);r(x+1,y-1,2,1,umber)
   }
  }
 }
 g.imageSmoothingEnabled=false
 g.globalAlpha=night?.84:.97;g.drawImage(film,786,59)
}
// The dog sits right in front of the kitchen sleeve at breakfast.
const behindGuest=s=>s.room==='kitchen'&&!!window.Breakfast?.settled(s)
function items(s,A){
 const id=place(s.room)
 if(id&&!found(s,id)&&!behindGuest(s)){
  const n=notes[id]
  A(stamp(id),insertOnly(s,id)?'Unfold the note':'Examine the sleeve',n.x-floor(n.w/2)-6,n.y-n.h-6,n.w+12,n.h+10,...n.reach)
 }
 if(sceneMusic(s))A('listeningPrint','Look at the sunset',777,48,69,72,797,289,'up')
}
function use(key,s,api){
 const id=place(s.room)
 if(id&&key===stamp(id)&&!found(s,id)){
  pick(s,api,id)
  return true
 }
 if(key==='listeningPrint'&&sceneMusic(s)){
  lastTap=s.elapsed
  api.note(s.recordLoaded==='nightbus'?83:74,.42,'bell')
  return true
 }
 return false
}
// Compose the tiny still life on the same 1280×720 pixel grid as the
// room. In particular a shaded satchel costs a single blit while walking.
const patches={}
function under(g,s,v,t,night,dawn){
 const id=place(s.room)
 if(id==='afterhours'&&v.projecting)night=true
 if(id&&(!found(s,id)||id==='switchback')&&!behindGuest(s)){
  const {x,y}=notes[id]
  const jacket=night=>{
  const key=[id,insertOnly(s,id),found(s,id),!!night,!!dawn,!!s.discover.shedDark,s.lamps.kitchen,s.lamps.fern,!!s.discover.floorDark].join('/')
  const scale=SceneRaster.scale
  const l=SceneRaster.snap(x-34),top=SceneRaster.snap(y-71)
  if(!patches[key]){
   const c=canvas(92,124),p=c.getContext('2d')
   p.setTransform(scale,0,0,scale,-l*scale,-top*scale)
   sceneJacket(p,id,insertOnly(s,id),found(s,id),night,dawn,s)
   patches[key]=c
  }
  g.imageSmoothingEnabled=false
  g.drawImage(patches[key],l,top,92/scale,124/scale)
  }
  jacket(night)
  // These rooms dim around the jacket before their night begins.
  const late=['lodge','summit','boathouse','sauna'].includes(s.room)?WeatherArt.gloom(s):0
  if(!night&&late){
   g.save();g.globalAlpha*=late;jacket(true);g.restore()
  }
 }
 if(sceneMusic(s))movingPrint(g,s,t,night)
}
function keepsakes(s){
 // Journal entries keep just the side's id. The jacket and the note
 // stay with the master copy of the disc, even if a photo is recycled.
 const pressed=Records.collection(s).filter(id=>Records.albums[id].custom)
 return [...pressed,...ids.filter(id=>found(s,id))].map(id=>{
  const n=liner(id),record=Records.albums[id].record
  const where=s.recordLoaded===id?'On the turntable.':s.recordHand===id?'In my hands.':'Filed on the hi-fi shelf.'
  return {id:stamp(id),kind:'Record',title:Records.title(id),room:record?(record.room||'carriage'):n.room,
   day:record?.day??s.discover.sleeves?.[id],minute:record?.minute,note:n.words+'  ·  '+where,
   paint(g){
    if(record){
     Records.onPrint(id,image=>{
      g.clearRect(0,0,112,88)
      g.save();g.translate(44,43);g.rotate(-.12)
      dot(g,26,0,33,'#251827');dot(g,26,0,12,'#edaa53');dot(g,26,0,2,sky)
      rect(g,-34,-32,69,70,umber)
      g.drawImage(image,-34,-34,68,68);g.restore()
     })
     return
    }
    g.save();g.translate(44,43);g.rotate(-.12)
    rect(g,-34,-32,69,70,umber);g.drawImage(face(id,false),-34,-34,68,68)
    g.rotate(.24);rect(g,15,-9,46,48,umber);g.drawImage(face(id,true),15,-11,46,46);g.restore()
   }}
 })
}
Discover.add({items,use,under,keepsakes})
})()
