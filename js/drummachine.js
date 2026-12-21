/* Cedar 808. The lacquered case and faceplate are static, while the keys,
   channel strips and clock lamps follow the sound from the transport. */
window.CedarDrum=(()=>{
 'use strict'
 const {round,floor,max,min,cos,sin}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const ink='#181622',paper='#ffebc9',chalk='#deccae',orange='#ff9666'
 const voices=['KICK','SNARE','CLAP','CL HAT','OP HAT','LOW TOM','RIM','COWBELL']
 const names=['Kick','Snare','Clap','Closed hat','Open hat','Low tom','Rim','Cowbell']
 const capNames=['Kick','Snare','Clap','Hat','Open','Tom','Rim','Bell']
 // The end of a name often identifies the take. Keep it readable even
 // on the small caps, so “Rain 1” and “Rain 2” never share a label.
 function tag(name,width){
  if(name.length<=width)return name
  const tail=name.match(/(?:\d{1,3}|\b[a-z])$/i)?.[0]
  if(!tail)return name.slice(0,width).trim()
  return name.slice(0,width-1-tail.length).trim()+' '+tail
 }
 const knobs=[
  ['bpm',362,42,160],['swing',427,50,70],
  ['level',514,0,100],['tune',578,0,100],['decay',642,0,100]
 ]
 const channelX=i=>73+i*82,stepX=j=>53+j*41,bankX=i=>175+i*42

 function rect(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function strip(g,x,y,w,h,colors,sideways=false){
  const grad=g.createLinearGradient(x,y,x+(sideways?w:0),y+(sideways?0:h))
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  rect(g,x,y,w,h,grad)
 }
 function text(g,str,x,y,h,col=paper,limit=680){
  g.fillStyle=col;g.font='bold '+h+'px monospace';g.textAlign='center';g.textBaseline='middle'
  PanelType.draw(g,str,x,y,h/.72,limit)
 }
 function disk(g,x,y,r,c){
  g.fillStyle=c
  for(let i=-r;i<=r;i++){
   const w=round(Math.sqrt((r+.25)**2-i*i))
   g.fillRect(round(x)-w,round(y)+i,2*w+1,1)
  }
 }
 function bolt(g,x,y,dir){
  disk(g,x,y+1,5,'#6f4a32');disk(g,x,y,5,'#301d1c')
  disk(g,x,y,4,'#70533d');disk(g,x,y-1,3,'#b58d55')
  rect(g,x-2,y-4,4,1,'#e5bc78')
  for(let j=-2;j<=2;j++)rect(g,x+j,y+j*dir,1,2,'#332420')
 }
 function brand(g){
  // The little sunset on the silkscreen is made of four warm ribbon colours.
  const stripes=['#fdd79c','#ecad59','#f28147','#e4603f']
  stripes.forEach((col,i)=>{
   const n=[7,11,13,14][i]
   rect(g,51-n,24+4*i,n*2,3,col)
  })
  for(let i=-14;i<=14;i++){
   const h=max(0,10-Math.abs(i+5),8-Math.abs(i-7))
   rect(g,51+i,41-h,1,h+2,'#413637')
  }
  text(g,'CEDAR',102,32,16,paper,72)
  rect(g,38,49,33,3,orange);rect(g,38,55,33,3,orange)
  text(g,'808',106,54,18,orange,60)
 }
 function face(refined){
  const c=document.createElement('canvas')
  c.width=720;c.height=330
  const g=c.getContext('2d')
  let seed=97526
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<6;i++)rect(g,7-i,12-i,706+i*2,311+i*2,'#140a0c28')
  strip(g,9,7,702,316,['#ba8158','#5b443c','#281b22','#100e19'])
  rect(g,15,309,690,12,'#171520');rect(g,18,315,681,2,'#39272b')
  rect(g,21,9,678,302,'#191722')
  strip(g,25,10,670,299,['#49403e','#393439','#312e33','#26242c'])
  strip(g,25,10,670,299,['#150d171f','#ffd39708','#ffa55300','#100e1b27'],true)
  // Brushed, printed metal. No noise on the moving displays.
  for(let i=0;i<700;i++)rect(g,26+rand()*590,11+rand()*295,6+rand()*71,1,rand()<.5?'#fce4a903':'#11091609')
  if(!refined)for(let i=0;i<8900;i++)rect(g,26+rand()*668,12+rand()*295,1,1,rand()<.5?'#ffeac00f':'#0e131a1c')
  rect(g,25,10,670,1,'#edbc8470');rect(g,25,306,670,1,'#ac846734')
  for(const x of [5,693]){
   rect(g,x-1,8,23,313,'#221017')
   strip(g,x,6,21,311,['#8b4929','#d79348','#c37a3a','#a55f30','#743a24','#411f1d'],true)
   for(let j=0;j<55;j++){
    const a=rand()*15+2,b=rand()*2,d=rand()*145,f=rand()*130+50
    const col=rand()<.5?'#ffde8e20':'#732e1f29'
    for(let y=6+d;y<Math.min(316,6+d+f);y++)rect(g,x+a+sin(y/40+b)*1.6,y,1,1,col)
   }
   rect(g,x,6,20,2,'#eab875');rect(g,x,315,21,4,'#562d25')
   if(refined){
    // Brass corner straps with a notch for the driver.
    for(const end of [6,283]){
     rect(g,x,end,21,33,'#442029')
     strip(g,x,end+1,21,30,['#99512a','#ffde8d','#c88041','#8c4628','#582d27'],true)
     rect(g,x+1,end+1,16,1,'#fff3b1')
     for(const y of [end+4,end+26]){
      rect(g,x+2,y,17,1,'#6c3822')
      rect(g,x+2,y+1,9,1,'#ffdd90')
     }
    }
    rect(g,x+2,39,1,244,'#ffcf7060')
    rect(g,x+17,39,2,244,'#41182373')
   }
   bolt(g,x+10,22,1);bolt(g,x+10,300,-1)
  }
  brand(g)
  for(const x of [145,326,466]){
   rect(g,x,20,1,93,'#201c23')
   rect(g,x+1,20,1,93,'#d8b5834d')
  }
  text(g,'PATTERN',195,31,11,paper,76)
  text(g,'BPM',362,26,9,chalk);text(g,'SWING',427,26,9,chalk)
  for(let i=0;i<5;i++){
   const [name,x]=knobs[i]
   const y=i<2?85:76
   if(i>=2)text(g,name.toUpperCase(),x,108,9)
   for(let j=0;j<=20;j++){
    const a=(j-10)*.2356
    const u=x+sin(a)*24,v=y-cos(a)*24
    const major=j%5===0
    rect(g,u-1,v-1,2,major?3:2,major?paper:'#a38c75')
   }
   disk(g,x+1,y+3,20,'#1a1720')
   disk(g,x,y,20,'#0f1017')
  }
  rect(g,34,121,652,1,'#191920');rect(g,34,122,652,1,'#8a7360')
  rect(g,34,209,180,2,'#ef8859');rect(g,34,214,180,1,'#ef8859')
  rect(g,506,209,180,2,'#ef8859');rect(g,506,214,180,1,'#ef8859')
  text(g,'STEP WRITE   /   HOLD FOR ACCENT',360,211,11,orange,275)
  for(let j=0;j<16;j++){
   const x=stepX(j)
   if(j%4===0)rect(g,x-17,298,157,2,['#db5340','#ed8b45','#eac35b','#eed6ae'][j>>2])
   text(g,j+1,x,288,9,chalk)
  }
  return c
 }
 const caps=[
  ['#d49382','#ee654c','#cf4033','#7a2625'],
  ['#ffd69d','#ffab51','#ea7130','#97401e'],
  ['#fff0a5','#fdd775','#e8aa38','#9c6325'],
  ['#fff8d8','#faebcd','#e3cba2','#916e52'],
  ['#d5cbba','#a6a4a2','#82808a','#484350'],
  ['#b4ecd1','#8dceb3','#5c9d8a','#2c5756'],
  ['#897e78','#625a5d','#48414b','#2f2633']
 ]
 function keytop(g,x,y,w,h,palette,down){
  const colors=caps[palette]
  x-=floor(w/2);y-=floor(h/2)
  // Stepped corners and a deep socket. The cap loses travel as it bottoms out.
  rect(g,x-2,y-1,w+4,h+5,'#7b604d')
  rect(g,x-2,y-2,w+4,h+5,'#151320')
  rect(g,x-1,y-3,w+2,h+6,'#151320')
  const depth=down?1:4
  const top=y+4-depth
  rect(g,x+1,top,w-2,h-4+depth,colors[3])
  rect(g,x,top+1,w,h-6+depth,colors[3])
  rect(g,x+1,top,w-2,h-4,colors[0])
  rect(g,x,top+1,w,h-6,colors[0])
  strip(g,x+2,top+2,w-3,h-7,[colors[1],colors[2]])
  rect(g,x+1,top+h-5,w-2,1,'#32203042')
  rect(g,x+w-2,top+2,1,h-8,'#412b3940')
  return top
 }
 function glass(g,x,y,w,h,str,col=orange,size=h-7){
  const left=x-floor(w/2),top=y-floor(h/2)
  rect(g,left-1,top,w+2,h+2,'#786354')
  rect(g,left-1,top-1,w+2,h+2,'#14111b')
  strip(g,left,top,w,h,['#21131b','#392022','#21151a'])
  if(str){
   text(g,str,x,y,size,col,w-6)
   rect(g,left,top,w,round(h*.38),'#ffdda10a')
  }
 }
 function dial(g,x,y,value,refined){
  disk(g,x,y,18,'#201b24')
  disk(g,x,y-1,17,'#6b6460')
  disk(g,x,y-1,16,'#3a353b')
  for(let i=0;i<28;i++){
   const a=i*Math.PI/14
   rect(g,x-1+sin(a)*16,y-1-cos(a)*16,2,2,'#251f29')
  }
  disk(g,x,y-2,14,'#23212a')
  disk(g,x,y-3,13,'#86776c')
  disk(g,x,y-2,13,'#50494a')
  disk(g,x,y,11,'#413a3e')
  if(refined){
   // Turned rim, with the room light along the left side of each flute.
   for(let i=0;i<24;i++){
    const a=i*Math.PI/12,u=x+sin(a)*16,v=y-1-cos(a)*16
    rect(g,u-1,v-1,2,2,cos(a+.8)>.28?'#d89c66':'#806053')
    rect(g,u,v+1,2,2,'#251b23')
   }
   disk(g,x,y-2,13,'#1e1a25');disk(g,x,y-3,12,'#816559')
   disk(g,x,y-2,12,'#44373d');disk(g,x,y-1,10,'#332c35')
   rect(g,x-7,y-13,4,1,'#ecad72')
   rect(g,x-10,y-11,3,1,'#e7a368')
   disk(g,x,y-2,3,'#15141e');disk(g,x,y-3,2,'#bf7135')
   rect(g,x-1,y-5,2,2,'#ffdf9a')
  }
  const a=(value-.5)*4.712
  for(let i=4;i<=17;i++)rect(g,x-1+sin(a)*i,y-3-cos(a)*i,3,3,i>13?orange:paper)
 }
 function dot(g,x,y,flags,h=4,w=10){
  rect(g,x-w/2-2,y-h/2-2,w+4,h+4,'#c4926d')
  rect(g,x-w/2-2,y-h/2-2,w+4,h+3,'#25181f')
  rect(g,x-w/2,y-h/2,w,h,flags===2?'#fff6b6':flags?'#ff743b':'#55302b')
  if(!flags)return
  rect(g,x-w/2-3,y-h/2-3,w+6,h+6,'#ff6f2b32')
  rect(g,x-w/2+1,y-h/2,w-2,h/2,flags===2?'#ffffdf':'#ffddb1')
 }
 function reading(p,i,track){
  return i<2?p[knobs[i][0]]:round(p[knobs[i][0]][track]*100)
 }
 function setValue(p,i,track,v){
  const [name,,lo,hi]=knobs[i]
  v=clamp(round(v),lo,hi)
  if(i===0)CedarBeat.tempo(v)
  else if(i===1)p[name]=v
  else p[name][track]=v/100
 }
 function valueText(p,i,track){
  const value=reading(p,i,track)
  if(i===3)return 'TUNE '+(value>50?'+':'')+round(12*(value-50))/100
  if(i===4&&p.samples[track])return 'DECAY '+value+'%'
  if(i===4)return 'DECAY '+round(100*2**((value-50)*.026))+'%'
  return 'LEVEL '+value+'%'
 }
 // Silkscreen timbres printed on the cap. The step preview above each
 // one is live, while the little trace identifies the voice even muted.
 const traces=[
  '0012333210--___--01221---_--0110',
  '0313_321_3_1032110102_1001101000',
  '13_210013_210013_210012_10011000',
  '3_3_2_2_1_1_10101010101010000000',
  '3_3_3_3_3_3_2_2_2_2_2_1_1_1_1_10',
  '0330__02320__-01220---0110--0110',
  '03_3_3_201-010101000000000000000',
  '0330_0130-_0210_0230_0210-012010'
 ]
 function trace(g,x,y,i){
  const col='#483238b5'
  let last=0
  for(const [j,c] of [...traces[i]].entries()){
   const v=c==='_'?-2:c==='-'?-1:Number(c)
   rect(g,x+j,y-max(v,last),1,Math.abs(v-last)+1,col)
   last=v
  }
 }
 function open(s,api){
  const refined=RoomArt.refined(s)
  const B=CedarBeat,b=B.data(s),touches=new Map()
  let plate,dismiss,labels,source
  const pattern=()=>b.patterns[b.bank]
  // Both room and panel use one selection. Refresh names only on bank
  // or catalogue changes, never from inside the audio scheduler.
  function labelPads(){
   source=pattern()
   labels=names.map((name,i)=>{
    const id=source.samples[i]
    if(!id)return {name,short:capNames[i],print:voices[i]}
    const item=window.CedarSounds?.find(id)
    const missing=item?.missing||(!item&&!!window.CedarSounds?.initialized)
    const nameOnPad=missing?'Missing':item?.name||'Loading'
    const short=!missing&&item?.short&&!item.short.includes('…')?item.short:nameOnPad
    // Silkscreen type has a small alphabet. Preserve the full title on
    // the sampler key even when the physical pad only fits a few letters.
    const print=short.toUpperCase().normalize('NFD').replace(/[^ -~]/g,'').trim()||'SAMPLE'
    return {name:nameOnPad,short:tag(short,8),compact:tag(short,5),print,id,missing}
   })
  }
  const detach=window.CedarSounds?.listen(labelPads)
  function pad(i=b.track){
   if(source!==pattern())labelPads()
   return labels[i]
  }
  function sample(){
   if(!window.CedarSounds)return
   cancel()
   dismiss?.()
   const i=b.track,p=pattern()
   dismiss=CedarSounds.pick(UI.modal,{
    title:names[i]+' · '+'ABCD'[b.bank],selected:p.samples[i],reset:names[i],
    onpick(id){
     if(pattern()!==p)return
     B.assign(i,id)
     labelPads()
     api.save()
    }
   })
  }
  function samplerButton(button){
   const {name,missing}=pad(),num=b.track+1
   const title='Choose a sample for pad '+num+' · '+name
   if(button.title===title+' · S')return
   button.title=title+' · S'
   button.textContent='Sample · '+num
   button.setAttribute('aria-label',title)
   button.setAttribute('aria-keyshortcuts','S')
   button.classList.toggle('missing',!!missing)
  }
  const held=(kind,id)=>{for(const t of touches.values())if(t.kind===kind&&(id===undefined||id===t.i))return t}
  function draw(g){
   const p=pattern(),track=b.track,playing=B.playing(),step=B.step()
   g.save()
   g.drawImage(plate??=face(refined),0,0)
   const playY=keytop(g,88,92,94,33,playing?1:5,held('play'))
   if(playing)rect(g,56,playY+9,11,11,ink)
   else for(let i=-7;i<=7;i++)rect(g,57,playY+14+i,14-2*Math.abs(i),1,ink)
   text(g,playing?'STOP':'PLAY',101,playY+15,12,ink)
   glass(g,277,31,75,19,p.name.toUpperCase(),orange,11)
   for(let i=0;i<4;i++){
    const x=bankX(i)
    const top=keytop(g,x,64,34,28,i===b.bank?3:6,i===b.bank)
    text(g,'ABCD'[i],x,top+12,11,i===b.bank?ink:paper)
   }
   const reset=held('reset')
   const top=keytop(g,238,99,158,22,reset?.done?1:6,reset)
   if(reset&&!reset.done)rect(g,161,top+2,min(154,(performance.now()-reset.start)*.14),15,'#e3793d')
   text(g,reset?.done?'RESTORED':'HOLD TO RESTORE',238,top+9,9,reset?.done?ink:paper)
   glass(g,362,43,56,20,String(p.bpm),orange,13)
   glass(g,427,43,56,20,p.swing+'%',orange,13)
   const at=held('dial'),selected=pad()
   const display=at&&at.i>=2?valueText(p,at.i,track):tag(selected.print,11)
   glass(g,533,32,109,22,display,selected.missing?'#ff7561':orange,12)
   const muted=p.mute[track]
   const mt=keytop(g,640,33,78,24,muted?0:6,muted)
   text(g,'MUTE',649,mt+10,11,muted?ink:paper)
   dot(g,615,mt+10,muted?2:0,5,9)
   knobs.forEach(([,x,lo,hi],i)=>dial(g,x,i<2?85:76,(reading(p,i,track)-lo)/(hi-lo),refined))
   if(refined){
    for(const [x,y] of [[240,22],[334,33],[399,33],[479,21]]){
     for(let j=0;j<10;j++){
      rect(g,x+15-j,y+j,8,1,'#ffcf9818')
      rect(g,x+26-j,y+j,3,1,'#ffd3a323')
     }
     rect(g,x+1,y,23,1,'#ffca8266')
    }
   }
   // Each pad carries a tiny preview of its bar. The full row of coloured
   // buttons underneath edits the one channel whose pad is ivory.
   for(let i=0;i<8;i++){
    const x=channelX(i),active=track===i,pulse=B.pulse(i)
    const y=keytop(g,x,164,73,59,active?3:4,held('pad',i))
    const label=pad(i)
    text(g,tag(label.print,8),x,y+36,11,label.missing?'#872017':ink,68)
    rect(g,x-33,y+6,66,11,'#28202a')
    if(pulse>0){
     g.save();g.globalAlpha=pulse
     rect(g,x-30,y+47,60,3,'#ff9656')
     rect(g,x-29,y+47,58,2,'#fff4ab')
     g.restore()
    }
    for(let j=0;j<16;j++){
     const v=p.steps[i][j]
     rect(g,x+j*4-31,y+9,2,5,v?p.mute[i]?'#785357':v===2?'#ffedac':'#f98e59':'#554048')
    }
    if(p.mute[i])rect(g,x-31,y+18,62,3,'#b33422')
    text(g,i+1,x-25,y+24,7,'#403037')
    if(label.id){
     // A pair of tape reels replaces the printed drum waveform.
     const color=label.missing?'#872017':ink
     rect(g,x+10,y+21,19,8,color)
     for(const j of [15,23])disk(g,x+j,y+24,2,paper)
     rect(g,x+15,y+27,9,1,paper)
    }else if(refined)trace(g,x-3,y+25,i)
   }
   for(let j=0;j<16;j++){
    const x=stepX(j),v=p.steps[track][j]
    const y=keytop(g,x,252,33,48,j>>2,held('step',j))
    if(step===j){
     rect(g,x-10,220,20,5,'#fff9ac')
     rect(g,x-12,219,24,7,'#ffb55055')
    }
    dot(g,x,y+10,v,6,14)
    if(v===2)dot(g,x,y+22,2,4,11)
    for(let r=0;r<3;r++){
     rect(g,x-11,y+30+r*3,22,1,'#3116223a')
     rect(g,x-11,y+31+r*3,22,1,'#fff2c945')
    }
   }
   g.restore()
  }
  const play=()=>{if(B.playing())B.stop();else B.start(s)}
  // The top edge of a pad strikes harder. Shift gives a soft key hit.
  const strike=(i,soft,y=152)=>{
   const v=soft?.5:clamp(1-(y-134)/150,.55,1)
   b.track=i
   if(B.hit(i,v)&&s.room==='music'&&!Spools.recording)CedarLoops.input('beat',[i,v,B.voice(i)])
  }
  const mute=()=>{const p=pattern();p.mute[b.track]=!p.mute[b.track]}
  const channelAt=x=>clamp(floor((x-32)/82),0,7)
  const stepAt=x=>clamp(floor((x-32)/41),0,15)
  function down(x,y,e={}){
   if(x<28||x>692||y<12||y>304)return false
   const p=pattern(),id=e.pointerId??0
   if(touches.has(id))return false
   const t={x,y,start:performance.now(),bank:b.bank,track:b.track}
   if(y>=218){
    const i=stepAt(x),lane=p.steps[b.track]
    t.kind='step';t.i=i;t.lane=lane
    t.value=e.shiftKey||e.button===2?2:lane[i]?0:1
    lane[i]=t.value
    if(t.value!==2)t.timer=setTimeout(()=>{
     if(!t.drag&&pattern()===p&&b.track===t.track){
      t.value=2;lane[i]=2
     }
    },410)
   }else if(y>=124&&y<202){
    t.kind='pad';t.i=channelAt(x)
    strike(t.i,e.shiftKey,y)
   }else if(y>55&&x<146&&y<121){
    t.kind='play';play()
   }else if(x>=146&&x<326&&y>=42&&y<122){
    if(y<82){
     t.kind='bank';B.bank(clamp(floor((x-154)/42),0,3))
    }else{
     t.kind='reset'
     t.timer=setTimeout(()=>{
      if(pattern()===p&&!document.hidden){B.reset(s);labelPads();t.done=true;api.save()}
     },1100)
    }
   }else if(x>=473&&x<593&&y<=48){
    sample();return true
   }else if(x>=593&&y<=48){
    t.kind='mute';mute()
   }else{
    const i=knobs.findIndex(([,xx],j)=>Math.abs(x-xx)<=32&&y>(j<2?29:48)&&y<121)
    if(i<0)return false
    t.kind='dial';t.i=i;t.v=reading(p,i,b.track)
   }
   touches.set(id,t)
   return true
  }
  function move(x,y,e={}){
   const t=touches.get(e.pointerId??0)
   if(!t||t.bank!==b.bank)return
   const dx=x-t.x,dy=t.y-y
   if(t.kind==='dial'){
    const [, ,lo,hi]=knobs[t.i]
    t.drag ||= Math.abs(dx)+Math.abs(dy)>=3
    if(t.drag)setValue(pattern(),t.i,t.track,t.v+(dx+dy)*(hi-lo)/125)
   }else if(t.kind==='step'&&b.track===t.track&&y>=207){
    const i=stepAt(x)
    if(i!==t.i){
     clearTimeout(t.timer);t.drag=true
     for(let j=min(i,t.i);j<=max(i,t.i);j++)t.lane[j]=t.value
     t.i=i
    }
   }else if(t.kind==='pad'&&y>=124&&y<202){
    const i=channelAt(x)
    if(t.i!==i){t.i=i;strike(i,e.shiftKey,y)}
   }else if(t.kind==='reset'&&(x<150||x>=325||y<80||y>=124)){
    clearTimeout(t.timer);touches.delete(e.pointerId??0)
   }
  }
  function up(x,y,e={}){
   const id=e.pointerId??0,t=touches.get(id)
   if(!t)return
   clearTimeout(t.timer);touches.delete(id)
   if(t.kind==='dial'&&!t.drag&&t.bank===b.bank&&e.type!=='pointercancel'){
    const delta=t.x<knobs[t.i][1]?-1:1
    setValue(pattern(),t.i,t.track,t.v+delta)
   }
   if(t.kind!=='play'&&t.kind!=='pad')api.save()
  }
  function key(e){
   if(e.metaKey||e.ctrlKey||e.altKey)return false
   const digit=/^Digit[1-8]$/.test(e.code)?e.code[5]:e.key
   if(/^[1-8]$/.test(digit)){if(!e.repeat)strike(Number(digit)-1,e.shiftKey)}
   else if(e.code==='Space'||e.key===' '){if(!e.repeat)play()}
   else if(e.key==='m'||e.key==='M'){if(!e.repeat)mute()}
   else if(e.key==='s'||e.key==='S'){if(!e.repeat)sample()}
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){B.bank((b.bank+(e.key==='ArrowRight'?1:3))%4);api.save()}
   else return false
   return true
  }
  function cancel(){
   for(const t of touches.values())clearTimeout(t.timer)
   touches.clear()
  }
  function destroy(){cancel();detach?.();dismiss?.();api.save()}
  return {draw,down,move,up,key,cancel,destroy,pad,sample,samplerButton}
 }
 return {open}
})()
