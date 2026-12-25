// What the hill sounds like, and the notes the bells play
window.SkiSound=(()=>{
 'use strict'
 const {abs,min}=Math,{clamp}=window.SkiHill
 let set=null
 function start(){
  const c=window.Sound?.ctx
  if(set||!c||c.state!=='running'||!Sound.fieldBus)return
  const n=c.createBuffer(1,c.sampleRate*2.4,c.sampleRate),d=n.getChannelData(0),o=c.sampleRate/5
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  for(let i=0;i<o;i++){const u=i/o,j=d.length-o+i;d[j]=d[j]*(1-u)+d[i]*u}
  const src=c.createBufferSource();src.buffer=n;src.loop=true;src.loopStart=.2
  const band=(type,f,q)=>{const b=c.createBiquadFilter(),g=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;src.connect(b);b.connect(g);g.connect(Sound.fieldBus);return {b,g}}
  set={src,glide:band('lowpass',420,.5),wind:band('bandpass',520,.9),roar:band('lowpass',95,.8)}
  src.start()
 }
 function stop(){if(!set)return;const old=set;set=null;try{for(const k of ['glide','wind','roar'])old[k].g.gain.setTargetAtTime(0,Sound.ctx.currentTime,.05);old.src.stop(Sound.ctx.currentTime+.4)}catch{}}
 // One scale all the way down, so every row of bells is part of the same tune.
 const SCALE=[293.665,329.628,369.994,440,493.883,587.33,659.255]
 const fx=(n,k)=>window.Sound?.fx?.(n,k)
 function advance(s,a,events){
  start()
  if(set){
   const t=Sound.ctx.currentTime,on=s.muted||document.hidden||a.done?0:1,v=clamp((a.vx-200)/520),snow=a.air||a.rope?0:1
   // A bad number here must never stop the picture.
   const to=(k,g,f)=>{if(!Number.isFinite(g+f))return;set[k].g.gain.setTargetAtTime(g*on,t,.05);set[k].b.frequency.setTargetAtTime(f,t,.08)}
   to('glide',snow*(.05+v*.14)*(1+a.sink*.5),260+v*520-a.sink*90)
   to('wind',.015+v*v*.1+(a.air?.04:0)+a.gust*.09,330+v*520+a.gust*180)
   // The avalanche is loudest when it is right behind him.
   const f=a.slide,near=f?clamp(1-(a.x-f.x)/900)*(f.out?clamp(1-(a.clock-f.out)/3):1):0
   to('roar',near*.6,70+near*70)
  }
  for(const e of events){
   if(e.type==='land'&&e.time>.2){fx('step',.4+min(.6,e.force*.6));if(e.rough)fx('crunch',.5)}
   if(e.type==='leave'&&e.pop<-60)fx('cloth',.35)
   if(e.type==='flip')fx('cloth',.5)
   if(e.type==='boost')Climb.chime?.(SCALE[5],.5,.8)
   if(e.type==='crack')fx('crunch',.32)
   if(e.type==='hook')fx('tag',.6)
   if(e.type==='off')fx('cloth',.4)
   if(e.type==='pupOut'||e.type==='pupIn')fx('leash',.4)
   if(e.type==='bell')Climb.chime?.(SCALE[e.n%7],e.pup?.8:1.1)
   if(e.type==='slide')fx('crunch',.9)
   if(e.type==='still')fx('step',.6)
   if(e.type==='shatter'){fx('crunch',.5);[6,4,5].forEach((n,i)=>Climb.chime?.(SCALE[n]*2,.35,.5,i*.05))}
   if(e.type==='dump'){fx('crunch',.4);fx('cloth',.4)}
   if(e.type==='breach'){fx('crunch',1);fx('step',.9)}
   if(e.type==='skip')Climb.chime?.(SCALE[min(6,e.n)],.6,.6)
   if(e.type==='bounce'){fx('tag',.5);Climb.chime?.(SCALE[min(6,e.n*2)],.6,.7)}
   if(e.type==='track')fx('cloth',.4)
   if(e.type==='leap')[0,2,4,6].forEach((n,i)=>Climb.chime?.(SCALE[n],.7,1.6,i*.14))
   if(e.type==='photo')fx('click',.8)
   if(e.type==='bank'&&e.links>2)[0,2,4].forEach((n,i)=>Climb.chime?.(SCALE[n]*(e.links>6?2:1),.7,1,i*.07))
  }
 }
 return {advance,stop}
})()
