// Earlier visitors can still open their keepsakes in the journal.
// These scenes no longer register as playable rooms or new discoveries.
;(()=>{
 'use strict'
 const {sin,cos,PI,abs,hypot,min,max,round,exp}=Math
 const snap=SceneRaster.snap,TAU=PI*2
 const clamp=x=>min(1,max(0,x))
 const rand=i=>abs(sin(831.16*i+4.816)*19128.8)%1
 let tone
 function pressed(g){
  const pixel=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  const line=(x,y,u,v,c)=>{
   const count=Math.ceil(hypot(x-u,y-v))
   for(let i=0;i<=count;i++)pixel(x+(u-x)*i/count,y+(v-y)*i/count,c)
  }
  for(let i=0;i<75;i++){
   const x=27+i*.69+sin(i*.1)*2,y=81-i
   pixel(x,y,'#57452c',3);pixel(x,y,'#8e9252')
  }
  for(const [x,y,angle] of [[31,54,-1.9],[64,65,-.45],[41,35,-2.4]]){
   line(x,y,85-y*.68,y+9,'#465737')
   for(let i=-3;i<=3;i++){
    const a=angle+i*.58,d=12+cos(i)*3
    const u=x+cos(a)*d,v=y+sin(a)*d
    line(x,y,u,v,'#42523b')
    line(x,y,u-sin(a)*2,v+cos(a)*2,'#6f844a')
    line(x,y,u+sin(a)*2,v-cos(a)*2,'#7d8741')
    line(x,y,u-cos(a)*3,v-sin(a)*3,'#9b9546')
   }
  }
  for(let j=0;j<11;j++){
   const x=51+j*2.47,y=44-j*3.5
   for(const side of [-1,1]){
    const n=10-j*.55
    const a=side===1?.23:-1.82
    const u=x+cos(a)*n,v=y+sin(a)*n
    line(x,y,u,v,'#3e3554')
    const colors=side===1?['#513676','#66449b','#996cca','#c9a5e4']:['#372f68','#6143a1','#8068be','#cbb7f4']
    for(let k=0;k<4;k++)pixel(u-3+k*.6,v-2-k*.66,colors[k],Math.round(n*.36)+2,4-k)
    pixel(u-1,v-3,j>7?'#efd0fa':'#f9ece2',2,1)
   }
  }
  for(const [x,y] of [[27,68],[69,53]]){
   g.save();g.globalAlpha=.69;g.translate(x,y);g.rotate(.38)
   g.fillStyle='#c79450';g.fillRect(0,0,24,6);g.fillStyle='#ecce8c';g.fillRect(0,1,24,4)
   g.restore()
  }
 }
 function flowerPage(s){
  const entry=s.discover.lupine
  if(!entry)return []
  return [{id:'lupine',kind:'Pressed flower',title:'Alpine lupine',...entry,
   note:'We followed a little track to a spring. '+(entry.blues?'He put his nose in the lupines and a cloud of blue butterflies took off. ':'The only sound was water on stone. ')+'I found this caught in his curls.',paint:pressed}]
 }
 function chink(s,n,level=1,delay=0,replay=false){
  const a=Sound.ctx
  if(!a||s.muted||!s.volume||document.hidden)return
  if(!tone){
   tone=a.createBuffer(1,round(2.2*a.sampleRate),a.sampleRate)
   const f=tone.getChannelData(0)
   for(let i=0;i<f.length;i++){
    const t=i/a.sampleRate,h=TAU*t*440
    const glass=sin(h)*.41*exp(-t*4)+(sin(2.03*h)+sin(2.036*h))*.1*exp(-t*4.3)
    f[i]=(glass+sin(h*4.1)*.21*exp(-t*14)+sin(.52*h)*.22*exp(-t*19)
      +(rand(i)-.5)*.09*exp(-t*70))*clamp(t*680)*clamp((2.2-t)*15)
   }
  }
  for(const [dt,amp,pan] of [[0,.34,-.06],[.21,.098,.65],[.52,.053,-.52]]){
   const c=a.createBufferSource(),g=a.createGain(),p=a.createStereoPanner()
   c.buffer=tone;c.playbackRate.value=2**((n-69)/12)*(1-dt*.009)
   g.gain.value=amp*level;p.pan.value=pan
   c.connect(g);g.connect(p);p.connect(replay?Sound.playbackBus:Sound.fieldBus)
   c.onended=()=>{c.disconnect();g.disconnect();p.disconnect()}
   c.start(a.currentTime+dt+delay+.01)
  }
 }
 function echo(s,replay=false){
  for(const [i,n] of [74,81,78,76,69,74].entries())
   chink(s,n,.75,i*.23+(i>=3?.19:0),replay)
 }
 function polygon(g,pts){
  g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath()
 }
 function echoPage(s){
  if(!s.discover.grottoEcho)return []
  return [{id:'grottoEcho',kind:'Echo',title:'Singing ice',...s.discover.grottoEcho,
   note:'I tapped one crystal. The walls answered one after the other, all the way back to us.',
   controls:[{label:'Hear the echo',run(s){echo(s,true);return true}}],
   paint(g){
    const a=Scene.art('icefall')
    if(a?.ok){g.drawImage(a,725,337,332,228,0,0,112,77);return}
    // The keepsake is readable after a cold start, before loading the cave.
    g.save();g.fillStyle='#043560';g.fillRect(0,0,112,77)
    for(const [x,y] of [[31,36],[54,8],[75,21]]){
     g.fillStyle='#74d8f3';polygon(g,[[x,y],[x+13,y+15],[x+10,73],[x-11,73],[x-11,y+18]]);g.fill()
     g.fillStyle='#108aba';polygon(g,[[x,y],[x+13,y+15],[x+10,73],[x,62]]);g.fill()
     g.fillStyle='#b9f5ff';polygon(g,[[x,y],[x+13,y+15],[x,y+23],[x-10,y+18]]);g.fill()
    }
    g.restore()
   }
  }]
 }
 const dot=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(snap(x),snap(y),snap(w),snap(h))}
 function feather(g,x,y,size){
  g.save();g.translate(x,y);g.rotate(-.85);g.scale(size,size)
  for(let j=0;j<31;j++){
   const w=sin(PI*j/32)**.65*6,bend=j*j*.005
   const c=j<8?'#3f2e2e':j<13?'#755446':j<17||j>23&&j<27?'#fef7dc':'#bc9070'
   dot(g,bend-w,-31+j,w*1.86,1.5,c)
   dot(g,bend,-31+j,w*.84,1,'#291b424d')
   dot(g,bend-w*.16,-31+j,1.2,1.2,'#fff3c2')
  }
  dot(g,4,-1,1.5,9,'#e5c499')
  g.restore()
 }
 function featherPage(s){
  const stamp=s.discover.windFeather
  if(!stamp)return []
  return [{id:'windFeather',title:'Barred feather',kind:'Plume',...stamp,note:'From a ledge barely wide enough for two hands. All the way up, a broad shadow kept turning across the rock.',
   paint(g){feather(g,76,66,2.1)}}]
 }

 Discover.add({keepsakes:s=>[...flowerPage(s),...echoPage(s),...featherPage(s)]})
})()
