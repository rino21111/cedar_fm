/* What the air does on the way down: light, weather, the sound of it, and the
   names of the places going by. */
window.SkiAir=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,round,floor,exp,hypot}=Math
 const {clamp,mix,rand}=window.SkiMountain
 const H=720
 let flakes=null
 function weather(g,s,a,w,t){
  if(s.calm)return
  flakes??=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),z:.15+Math.random()*.85}))
  // Snow comes at him, so it spreads from the point he is heading for.
  const cy=SkiView.cam.cy+40,p=window.SkiMountain.row(a.z),snowing=s.rain>.05?clamp(s.rain*1.4+.2):0
  const loose=clamp(p.ice*.8+(a.z<560?.35:0)+p.mist*.6),n=round(150*clamp(snowing+loose*.55))*(a.z>2250&&!snowing?0:1)
  const fast=.16+a.speed*.03
  g.fillStyle='#f7f8ff'
  for(let i=0;i<n;i++){
   const f=flakes[i];f.z-=SkiAir.dt*fast*.75
   if(f.z<.09){f.x=Math.random();f.y=Math.random();f.z=1}
   const x=w/2+(f.x-.5)*w*.55/f.z-SkiView.cam.yaw*120,y=cy+(f.y-.42)*H*.62/f.z+20*sin(t+i)
   if(x<0||x>w||y<0||y>H)continue
   const r=clamp(.9/f.z,1,4.5),l=r*(1+clamp(a.speed/26)*1.6/f.z*.35)
   g.globalAlpha=clamp((1-f.z)*2.2)*.85
   const dx=(x-w/2)/w,dy=(y-cy)/H,q=hypot(dx,dy)||1
   if(l<3.4)g.fillRect(round(x),round(y),round(r),round(r))
   else{g.strokeStyle='#f7f8ff';g.lineWidth=r*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx/q*l,y+dy/q*l);g.stroke()}
  }
  g.globalAlpha=1
 }
 const glows=new Map()
 function glow(c){
  if(glows.has(c))return glows.get(c)
  const k=document.createElement('canvas');k.width=k.height=64
  const b=k.getContext('2d'),r=b.createRadialGradient(32,32,1,32,32,32)
  r.addColorStop(0,c+'d0');r.addColorStop(.25,c+'70');r.addColorStop(1,c+'00');b.fillStyle=r;b.fillRect(0,0,64,64)
  glows.set(c,k);return k
 }
 const stars=Array.from({length:120},(_,i)=>[rand(i,61),rand(i,62),rand(i,63)])
 function draw(g,s,a,w,{blue,gold},t){
  weather(g,s,a,w,t)
  const grey=s.rain
  if(grey>.03){g.globalAlpha=grey*.3;g.fillStyle='#56688f';g.fillRect(0,0,w,H);g.globalAlpha=1}
  if(gold>0){
   const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#ff9d6e');q.addColorStop(.4,'#ffb98c');q.addColorStop(1,'#ffd9c4')
   g.save();g.globalCompositeOperation='multiply';g.globalAlpha=gold*.62;g.fillStyle=q;g.fillRect(0,0,w,H);g.restore()
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=gold*.2;g.fillStyle='#ff7a3c';g.fillRect(0,0,w,H);g.restore()
  }
  if(blue<=.01)return
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=blue*.84
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1c2b62');q.addColorStop(.3,'#30488c');q.addColorStop(1,'#4c69b4')
  g.fillStyle=q;g.fillRect(0,0,w,H);g.restore()
  const p=window.SkiMountain.row(a.z)
  if(p.mist<.6){
   g.fillStyle='#fff6d8'
   for(const [x,y,z] of stars){
    const px=((x-SkiView.cam.yaw*.42+2)%1)*w,py=y*max(30,SkiView.cam.cy*.7)
    if(!SkiView.seen(px,py,1e8))continue
    g.globalAlpha=blue*(1-p.mist)*(1-s.rain*.8)*(.4+.6*z)*(s.calm?1:.8+.2*sin(t*2+x*40));const r=z>.82?3:2;g.fillRect(round(px),round(py),r,r)
   }
  }
  g.globalCompositeOperation='screen'
  // His lamp, thrown down the hill ahead of the tips
  const r=280+a.speed*6,x=(a.sx||w/2)+sin(a.yaw-SkiView.cam.yaw)*150,y=SkiView.cam.cy+250
  g.globalAlpha=blue*.62;g.drawImage(glow('#a9a6b4'),x-r*1.15,y-r*.62,r*2.3,r*1.5)
  // A lantern on every blaze
  for(const [px,py,d] of SkiView.shown){
   if(!SkiView.seen(px,py,d))continue
   const k=clamp(700/d,13,170),haze=exp(-d/SkiView.haze.reach*1.2)
   g.globalAlpha=blue*haze;g.drawImage(glow('#ff9a3c'),px-k,py-k*.9,k*2,k*2)
   const c=clamp(70/d,3,10);g.globalAlpha=min(1,blue*haze*1.4);g.fillStyle='#fff0b4';g.fillRect(round(px-c/2),round(py-c/2),round(c),round(c*1.25))
  }
  g.restore();g.globalAlpha=1
 }
 return {draw,dt:1/60}
})()

window.SkiSound=(()=>{
 'use strict'
 const {abs,min,max}=Math,{clamp}=window.SkiMountain
 let set=null,bark=0
 function start(){
  const c=window.Sound?.ctx
  if(set||!c||c.state!=='running'||!Sound.fieldBus)return
  const n=c.createBuffer(1,c.sampleRate*2.4,c.sampleRate),d=n.getChannelData(0),o=c.sampleRate/5
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  for(let i=0;i<o;i++){const u=i/o,j=d.length-o+i;d[j]=d[j]*(1-u)+d[i]*u}
  const src=c.createBufferSource();src.buffer=n;src.loop=true;src.loopStart=.2
  const band=(type,f,q)=>{const b=c.createBiquadFilter(),g=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;src.connect(b);b.connect(g);g.connect(Sound.fieldBus);return {b,g}}
  set={src,glide:band('lowpass',420,.5),edge:band('bandpass',3100,.7),wind:band('bandpass',520,.9)}
  src.start()
 }
 function stop(){if(!set)return;const old=set;set=null;try{for(const k of ['glide','edge','wind'])old[k].g.gain.setTargetAtTime(0,Sound.ctx.currentTime,.05);old.src.stop(Sound.ctx.currentTime+.4)}catch{}}
 function advance(s,a,events){
  start()
  if(set){
   const t=Sound.ctx.currentTime,on=s.muted||document.hidden?0:1,v=clamp(a.speed/24),snow=a.air||a.mode==='tumble'?0:1
   const hard=a.kind===1||a.kind===3
   const to=(k,g,f)=>{set[k].g.gain.setTargetAtTime(g*on,t,.05);set[k].b.frequency.setTargetAtTime(f,t,.08)}
   to('glide',snow*v*(hard?.10:.2),240+v*560)
   to('edge',snow*clamp(v*1.5)*clamp(a.slip*2.2+abs(a.edge)*.2)*(hard?.17:.13),hard?4600:2100+v*1500)
   to('wind',.015+v*v*.16+(a.air?.03:0),330+v*620)
  }
  const fx=(n,k)=>A?.(n,k)
  for(const e of events){
   if(e.type==='land'&&e.time>.2){fx('step',.5+e.force*.6);fx('cloth',.3+e.force*.5)}
   if(e.type==='pop')fx('cloth',.35)
   if(e.type==='pole-plant')fx('step',.22)
   if(e.type==='pole')fx('tag',.4)
   if(e.type==='hit'||e.type==='brush')fx('crunch',e.type==='hit'?.7:.3)
   if(e.type==='tumble'){fx('cloth',.9);fx('crunch',.5)}
   if(e.type==='up')fx('leash',.5)
   if(e.type==='splash')fx('water',.4)
  }
 }
 const A=(n,k)=>window.Sound?.fx?.(n,k)
 return {advance,stop}
})()

// The name of each place, once, as he comes into it
window.SkiSigns=(()=>{
 'use strict'
 const M=window.SkiMountain,{clamp,ease}=M
 let now=null
 // Hints sit at the top of a phone, so the name goes under them.
 const touch=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
 function show(p){now={name:p.name,high:Math.round(M.altitude(p.z)/10)*10,t:0}}
 function advance(dt){if(now&&(now.t+=dt)>3.6)now=null}
 function draw(g,w){
  if(!now)return
  const k=ease(now.t*2.4)*ease((3.6-now.t)*1.8),y=w<760||touch()?186:118
  g.save();g.globalAlpha=k;g.textAlign='center';g.textBaseline='middle'
  const size=w<760?26:30
  for(const [d,c] of [[3,'#14204acc'],[0,'#fff6dc']]){g.fillStyle=c;PanelType.draw(g,now.name,w/2+d*.7,y+d,size,w*.8);g.fillStyle=d?c:'#ffd489';PanelType.draw(g,now.high.toLocaleString('en')+' m',w/2+d*.7,y+size+6+d,size*.62,w*.6)}
  g.restore()
 }
 return {show,advance,draw}
})()
