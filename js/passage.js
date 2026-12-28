/* The water organ at Intake No. 4. Each valve is a fixed-stroke pump.
   Keep the individual strokes so the hand wheels and Undo also survive
   closing the cabinet, a change in the weather or a trip back home. */
(()=>{
'use strict'
const {min,max,abs,hypot,PI,round,floor,sin,cos}=Math,tau=PI*2
const clamp=(n,l=0,h=1)=>min(h,max(l,n))
const noise=i=>((sin(i*3701.72+.8036)*43758.547)%1+1)%1
const ink='#312028',gold='#e3b669',ivory='#ffefbe',teal='#205354'
const brass=['#5b301b','#b27139','#ffdf80','#ce8b47','#79411b','#f7c467','#773818']
const copper=['#371617','#a34623','#ffad61','#8b4827','#843319','#d2965a','#532319']
function canvas(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function ramp(g,x,y,u,v,colors){
 const r=g.createLinearGradient(x,y,u,v)
 colors.forEach((c,i)=>r.addColorStop(i/(colors.length-1),c))
 return r
}
// The close-ups are painted on a coarse sheet and enlarged. There a shape is
// cut into whole pixels, a row at a time, so no edge is blended.
function rows(g,top,end,c,cut){
 const m=g.getTransform(),flat=!m.b
 g.fillStyle=c
 if(!flat){g.save();g.resetTransform()}
 for(let y=round(top);y<round(end);y++){
  const spans=cut(y+.5)
  for(let i=0;i<spans.length;i+=2){
   const l=round(spans[i]),w=round(spans[i+1])-l
   if(w<=0)continue
   if(flat)g.fillRect((l-m.e)/m.a,(y-m.f)/m.d,w/m.a,1/m.d)
   else g.fillRect(l,y,w,1)
  }
 }
 if(!flat)g.restore()
}
const onSheet=(g,x,y)=>{
 const m=g.getTransform()
 return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,hypot(m.a,m.b)]
}
// A round thing sits on the corner of four pixels, so both halves match.
const middle=(g,x,y)=>{const [u,v,k]=onSheet(g,x,y);return [round(u),round(v),k]}
function polygon(g,p,c){
 if(!g.sheet){
  g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.fillStyle=c;g.fill();return
 }
 const q=[]
 for(let i=0;i<p.length;i+=2)q.push(onSheet(g,p[i],p[i+1]))
 const ys=q.map(a=>a[1])
 rows(g,min(...ys),max(...ys),c,y=>{
  const cuts=[]
  q.forEach(([x,v],i)=>{
   const [u,w]=q[(i+1)%q.length]
   if(v>y!==w>y)cuts.push(x+(y-v)*(u-x)/(w-v))
  })
  return cuts.sort((a,b)=>a-b)
 })
}
function fill(g,x,y,w,h,c){
 g.fillStyle=c
 if(!g.sheet){g.fillRect(x,y,w,h);return}
 const m=g.getTransform(),l=round(m.a*x+m.e),t=round(m.d*y+m.f)
 g.fillRect((l-m.e)/m.a,(t-m.f)/m.d,max(1,round(m.a*(x+w)+m.e)-l)/m.a,max(1,round(m.d*(y+h)+m.f)-t)/m.d)
}
function roundbox(g,x,y,w,h,r,c){
 if(g.sheet){
  const [l,t,k]=onSheet(g,x,y),a=l+w*k,b=t+h*k,q=r*k*.6
  rows(g,t,b,c,v=>{
   const d=max(0,q-min(v-t,b-v)),cut=q-Math.sqrt(max(0,q*q-d*d))
   return [l+cut,a-cut]
  })
  return
 }
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
}
function disk(g,x,y,r,c){
 if(g.sheet){
  const [u,v,k]=middle(g,x,y),q=max(1,r*k)
  rows(g,v-q,v+q,c,y=>{const w=round(Math.sqrt(max(0,q*q-(y-v)**2)));return [u-w,u+w]})
  return
 }
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()
}
function ring(g,x,y,r,c,w=1){
 if(g.sheet){
  const [u,v,k]=middle(g,x,y),far=k*(r+w/2),near=min(far-1,k*(r-w/2))
  if(far<2){fill(g,x-.5/k,y-.5/k,1/k,1/k,c);return}
  const half=(q,y)=>round(Math.sqrt(max(0,q*q-(y-v)**2)))
  rows(g,v-far,v+far,c,y=>{
   const a=half(far,y),b=near>0?min(half(near,y),abs(y-v)<near?a-1:a):0
   return b?[u-a,u-b,u+b,u+a]:[u-a,u+a]
  })
  return
 }
 g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function path(g,xy,c,w=1){
 if(g.sheet){
  const half=max(w,1/onSheet(g,0,0)[2])/2
  for(let i=2;i<xy.length;i+=2){
   const [x,y,u,v]=xy.slice(i-2,i+2),n=hypot(u-x,v-y)||1,dx=(v-y)/n*half,dy=(x-u)/n*half
   polygon(g,[x+dx,y+dy,u+dx,v+dy,u-dx,v-dy,x-dx,y-dy],c)
  }
  return
 }
 g.beginPath();g.lineWidth=w;g.strokeStyle=c
 for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
 g.stroke()
}
function label(g,x,y,t,size,color=ivory,font='bold',maxw=500){
 // Lettering keeps the full resolution. It goes on after the enlargement.
 if(g.sheet){
  g.sheet.push([g.getTransform(),x,y,t,size,color,font==='engrave'&&!g.paper?'bold':font,maxw])
  return
 }
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 g.font=font==='ink'?'italic '+size+'px Georgia,serif':font==='engrave'?'bold '+size+'px Georgia,serif':size+'px Cedar,monospace'
 if(font==='ink'||(font==='engrave'&&String(t).length>1&&!/^\d+$/.test(t)))g.fillText(t,x,y,maxw)
 else PanelType.legend(g,t,x,y,size,maxw)
}
function glow(g,x,y,r,color){
 const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,color);k.addColorStop(1,color.slice(0,7)+'00')
 fill(g,x-r,y-r,r*2,r*2,k)
}
function screw(g,x,y,r=4,turn=0){
 disk(g,x,y+1,r+1,'#21111db9');disk(g,x,y,r,ramp(g,x,y-r,x,y+r,brass))
 const a=sin(132*x+47*y)*PI+turn
 path(g,[x-cos(a)*r,y-sin(a)*r,x+cos(a)*r,y+sin(a)*r],'#512e1a',r*.36)
}
function patina(g,x,y,w,h,n=750){
 for(let i=0;i<n;i++){
  // A speck fills a whole pixel on the coarse sheet, so it needs far fewer.
  if(g.sheet&&i%3)continue
  const u=noise(i),v=noise(i+2173)
  fill(g,x+w*u,y+h*v,min(w*(1-u),.4+4.8*noise(i+180)**8),.6+noise(i+234),i%4?'#25131c20':'#ffdd8d29')
 }
}
function plate(g,x,y,w,h,colors,trim=brass,r=8){
 roundbox(g,x,y+5,w,h,r,'#150d16aa')
 roundbox(g,x,y,w,h,r,ramp(g,x,y,x+w,y+h,trim))
 roundbox(g,x+2,y+2,w-4,h-4,r-1,'#542315')
 roundbox(g,x+3,y+3,w-6,h-6,r-2,ramp(g,x,y,g.sheet&&w>h*2?x:x+w*.2,y+h,colors))
}
function casing(g,title,sub,extra=0){
 const timber=['#953b1c','#c9692a','#a3411c','#814524','#633420','#512014']
 plate(g,9,10,502,491+extra,timber,copper,17)
 for(let i=0;i<400;i++)fill(g,10+noise(i)*390,14+noise(i+1)*(480+extra),15+82*noise(i+7),noise(i),i%2?'#451d201d':'#ffdd8d12')
 plate(g,19,18,482,471+extra,['#47655d','#26474a','#163538','#162c32','#272531'],brass,12)
 roundbox(g,27,28,466,448+extra,10,'#101e263c')
 plate(g,52,29,416,55,['#1e3d41','#0b2428'])
 label(g,260,50,title,21,ivory,'engrave',372)
 label(g,260,70,sub,13,gold)
 patina(g,23,22,472,457+extra,3100)
 for(const x of [35,485])for(const y of [35,468+extra])screw(g,x,y,6)
 for(const x of [67,453])screw(g,x,56)
}
function plaque(g,x,y,w,t,down=false){
 const top=down?y+3:y
 roundbox(g,x-w*.5-2,y-20,w+4,44,7,'#110d14')
 plate(g,x-w*.5,top-18,w,36,down?['#bb8340','#eba954']:['#fff4ae','#deb06b','#cb8c47'],brass,5)
 label(g,x,top,t,16,ink,'bold',w-10)
}
function lamp(g,x,y,lit,r=6){
 disk(g,x,y,r+3,'#140f16');ring(g,x,y,r+1,'#bb8041',1.5)
 disk(g,x,y,r,lit?'#ffac38':'#68251b')
 disk(g,x-1,y-2,r*.55,lit?'#fff4b2':'#b2522d')
 if(lit)glow(g,x,y,r*4,'#ffb03889')
}
const pipeNote=WaterOrgan.note
// The hardware, casing, engraved scales and worn timber are stationary.
// Only draw the water, pins and moving parts above the cached plate.
function openPanel(api,title,build,tall=0){
 api.show(title,host=>{
  const desk=document.createElement('div')
  desk.className='cp-desk'
  desk.style.setProperty('--timber','url("'+asset('worktop.png')+'")')
  desk.innerHTML='<div class="cp-bench"><canvas width="1040" height="1040" tabindex="0" role="application"></canvas><div class="cp-report" role="status"></div></div>'
  host.append(desk)
  const c=desk.querySelector('canvas'),live=desk.querySelector('.cp-report')
  // A phone held upright has room for wider rows on the drum.
  const extra=innerHeight>innerWidth*1.3?tall:0,height=520+extra
  const bench=c.parentElement
  if(extra)bench.style.setProperty('--shape',520/height)
  // About two screen pixels to each painted one, and never so few that a
  // wheel loses its spokes on a phone.
  const natural=()=>bench.getBoundingClientRect().width||735
  const density=()=>window.devicePixelRatio||1
  const wide=natural()*density()
  const cell=max(1,min(round(density()*max(2,round(innerHeight*.00222))),floor(wide/340)))
  const across=max(260,floor(wide/cell)),down=round(across*height/520)
  const sheet=()=>{
   const p=canvas(across,down).getContext('2d')
   p.scale(across/520,across/520);p.sheet=[]
   return p
  }
  const paper=sheet(),moving=sheet(),fixed=canvas(1),g=c.getContext('2d')
  const panel=build(paper,txt=>live.textContent=txt,extra)
  function enlarge(to,from){
   const k=to.canvas.width/across
   to.imageSmoothingEnabled=false
   to.drawImage(from.canvas,0,0,to.canvas.width,to.canvas.height)
   for(const [m,...words] of from.sheet){
    to.save();to.setTransform(m.a*k,m.b*k,m.c*k,m.d*k,m.e*k,m.f*k)
    label(to,...words);to.restore()
   }
  }
  function fit(opening){
   bench.style.width=''
   const k=opening?cell:max(1,Math.ceil(natural()*density()/across-.02))
   c.width=fixed.width=across*k;c.height=fixed.height=down*k
   if(opening)bench.style.width=c.width/density()+'px'
   enlarge(fixed.getContext('2d'),paper)
  }
  fit(true)
  c.setAttribute('aria-label',title+'. '+panel.description)
  c.focus({preventScroll:true})
  let raf,prev=performance.now(),time=0
  const pointers=new Set()
  function draw(at){
   const dt=clamp((at-prev)/1000,0,.05)
   prev=at;time+=dt
   g.drawImage(fixed,0,0)
   moving.sheet.length=0
   moving.clearRect(0,0,520,height)
   panel.paint(moving,time,dt)
   enlarge(g,moving)
   if(!panel.static)raf=requestAnimationFrame(draw)
  }
  const redraw=()=>{if(panel.static)draw(performance.now())}
  const resize=()=>{fit();redraw()}
  window.addEventListener('resize',resize)
  draw(prev)
  function point(e){
   const b=c.getBoundingClientRect()
   return [(e.clientX-b.x)*520/b.width,(e.clientY-b.y)*height/b.height]
  }
  c.onpointerdown=e=>{
   if(e.button!==0||(!panel.chords&&pointers.size))return
   e.preventDefault();pointers.add(e.pointerId)
   c.setPointerCapture(e.pointerId);panel.touch(...point(e),'start',time,e.pointerId);redraw()
  }
  c.onpointermove=e=>{
   if(pointers.has(e.pointerId)){panel.touch(...point(e),'move',time,e.pointerId);redraw()}
  }
  c.onpointerup=e=>{
   if(!pointers.delete(e.pointerId))return
   panel.touch(...point(e),'end',time,e.pointerId);redraw()
  }
  c.onpointercancel=c.onlostpointercapture=e=>{
   if(pointers.delete(e.pointerId))panel.cancel?.(e.pointerId)
  }
  function lift(){pointers.clear();panel.lift?.()}
  if(panel.chords){
   if(api.playHere){
    const back=document.createElement('button')
    back.className='iv-room';back.textContent='Room';back.title='Play in the room'
    back.onclick=()=>api.playHere('organ')
    desk.append(back)
   }
   document.addEventListener('keyup',panel.keyUp)
   window.addEventListener('blur',lift)
   document.addEventListener('visibilitychange',lift)
  }
  return {clockTick(){if(panel.clockTick?.())redraw()},key(e){
   if(e.key==='Escape'||e.key==='Tab'||e.target?.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return false
   const result=panel.key(e.key.toLowerCase(),time,e)
   redraw()
   return result
  },destroy(){
   cancelAnimationFrame(raf)
   window.removeEventListener('resize',resize)
   if(panel.chords){
    document.removeEventListener('keyup',panel.keyUp)
    window.removeEventListener('blur',lift)
    document.removeEventListener('visibilitychange',lift)
    lift()
   }
   panel.end?.();api.save()
  }}
 })
}
const initial=[7,6,1,0],moves=[2,3,2,1],target=[1,5,6,2]
function wheelAngles(history=[]){
 const a=[0,0,0,0]
 for(const turn of history)a[abs(turn)-1]+=Math.sign(turn)*PI*.5
 return a
}
const col=i=>95+i*110,water=n=>239-n*15
function brassMarker(g,x,y){
 const p=[x,y,x+10,y-6,x+22,y-6,x+22,y+6,x+10,y+6,x,y]
 path(g,p,'#201218',4);polygon(g,p,ramp(g,x,y-6,x,y+6,brass))
 screw(g,x+16,y,3)
}
// The light stays put as the spokes go round.
function spinWheel(g,x,y,a){
 for(const [off,c,w] of [[4,'#100b14',13],[1,'#411821',11],[0,'#a5311c',8],[-1,'#e26634',4]]){
  ring(g,x,y+off,31,c,w)
  for(let j=0;j<6;j++){
   const b=a+tau*j/6
   path(g,[x,y+off,x+sin(b)*30,y+off-cos(b)*30],c,w*.72)
  }
 }
 disk(g,x,y,13,'#6c2018');disk(g,x,y,11,ramp(g,x-8,y-8,x+8,y+8,brass))
 screw(g,x,y,6,a-sin(132*x+47*y)*PI)
 disk(g,x+31*sin(a),y-31*cos(a),4,'#f6d884')
}
function column(g,i){
 const x=col(i)
 roundbox(g,x-49,94,98,177,7,'#0b161c')
 roundbox(g,x-47,95,94,174,6,ramp(g,x-42,0,x+43,0,['#4f352d','#2d3434','#0b1a22','#192824','#4a3028']))
 for(let j=0;j<8;j++){
  const y=water(j)
  path(g,[x-28,y,x-21,y],'#eac37d',j%7?1:2)
  label(g,x-36,y+1,j,15,ivory)
 }
 fill(g,x-19,117,38,133,'#070f16')
 fill(g,x-17,118,34,131,ramp(g,x-17,0,x+17,0,['#384338','#66766a','#29393b','#0d2128']))
 for(const y of [106,247]){
  fill(g,x-23,y,46,15,ramp(g,x-23,0,x+23,0,copper))
  for(const dy of [1,10]){
   fill(g,x-25,y+dy,50,4,ramp(g,x-25,0,x+25,0,brass))
   fill(g,x-25,y+dy+4,50,1,'#3a141c')
  }
 }
 label(g,x-35,109,'ABCD'[i],16,ivory,'engrave')
 brassMarker(g,x+20,water(target[i]))
 fill(g,x-7,266,14,22,ramp(g,x-7,0,x+7,0,copper))
 disk(g,x,318,43,'#0a181f')
 ring(g,x,318,42,'#526460',2)
 fill(g,x-42,366,84,26,ramp(g,x,366,x,392,['#ad6d38','#ffdb90','#c98d52']))
 label(g,x-28,380,'ABCD'[i],18,ink)
 label(g,x,380,moves[i],19,ink)
 label(g,x+28,380,'BCDA'[i],18,ink)
 for(const xx of [x-14,x+14])path(g,[xx-2,376,xx+2,380,xx-2,384],ink,1.8)
}
function waterglass(g,x,height,t,reduced){
 const y=water(height)
 fill(g,x-17,y,34,247-y,ramp(g,x-17,0,x+17,0,['#145366','#218799','#55dddb','#3fabac','#19565c']))
 if(!reduced)for(let i=0;i<6;i++){
  const d=(t*(8+14*noise(i+x))+i*16)%110
  if(245-d>y+5)ring(g,x+22*noise(i+x)-11,245-d,1.5,'#cef8ea7d',.9)
 }
 fill(g,x-17,y-2,34,3,'#26343c')
 fill(g,x-17,y,34,1.8,'#fffed3')
 fill(g,x-13,122,3,123,'#ffffe65c');fill(g,x+11,122,1.4,123,'#fff1c448')
 for(let k=0;k<2;k++)path(g,[x-16,170+k*8,x+17,147+k*8],'#ebffef24',k?2:6)
}
function works(s,api){
 const d=s.discover.flowBox??={water:initial.slice(),undo:[]}
 const a=d.water
 openPanel(api,'West gates',(base,say)=>{
  casing(base,'WEST  •  BREAKWATER','WATER ORGAN    /    INTAKE No. 4')
  for(let i=0;i<4;i++)column(base,i)
  patina(base,28,93,455,300)
  let current=a.slice(),aim=wheelAngles(d.undo),spin=aim.slice(),red=-1,clear=0,pull=-10,message=''
  let held=null,focus=-1,arrows=false,typing=false
  const state=()=>say('Levels '+a.join(', ')+'. Brass marks '+target.join(', ')+'. '+message)
  state()
  function blocked(i,t,why){
   red=i;clear=t+1.7;message=why;api.fx('clack',.28);state()
  }
  function turn(i,direction,t,undo=false){
   if(s.discover.sluiceOpen)return
   const j=(i+1)%4,k=direction===1?i:j,l=k===i?j:i,n=moves[i]
   if(a[k]<n)return blocked(k,t,'ABCD'[k]+' needs '+n+' mark'+(n===1?'':'s')+' to send.')
   if(a[l]+n>7)return blocked(l,t,'ABCD'[l]+' has no room for '+n+' more mark'+(n===1?'':'s')+'.')
   clear=0;message='';red=-1
   a[k]-=n;a[l]+=n
   if(!undo){
    if(d.undo.at(-1)===-direction*(i+1))d.undo.pop()
    else d.undo.push(direction*(i+1))
    if(d.undo.length>150)d.undo.shift()
   }
   aim[i]+=direction*PI*.5
   api.fx('plug',.52);api.fx('water',.28)
   if(a[l]===target[l])pipeNote([50,57,64,66][l],.58)
   state();api.save()
  }
  function control(i,t,dir=1){
   if(s.discover.sluiceOpen){
    // The plaque that opened the gates is the organ's now. A second press
    // straight after the first shouldn't skip the news.
    if(t-pull<2)return
    if(i===5)instrument(s,api)
    if(i===4)glass(s,api)
    return
   }
   if(i<4){turn(i,dir,t);return}
   if(i===4){
    const v=d.undo.pop()
    if(v)turn(abs(v)-1,v<0?1:-1,t,true)
    return
   }
   pull=t;api.fx('door',.4)
   const matched=a.every((v,j)=>v===target[j])
   // Each opening valve joins the same held chord when the levels settle.
   a.forEach((v,j)=>pipeNote([50,57,64,66][j]+target[j]-v,.74,j*.108,matched?1.14-j*.108:.36))
   if(!matched){
    message='The gates shudder and settle back.'
    red=-1;clear=t+2.4;state();return
   }
   const log=s.discover
   log.sluiceOpen=true;log.sluiceDay=s.day;log.glassMark=reading(s).pressure
   log.glassMarkDay=s.day
   log.pipePins=closingRoll.slice()
   log.pipeRoll=true;nextBeat=pulse()+1.43
   Journal.remember(s,'weatherGlass','The gates rose above the west steps. I hung the old weather glass above the bedroom fan.')
   message='West steps open. Weather glass on the bedroom wall.'
   api.save();api.fx('water',.84);state()
  }
  function hit(x,y){
   if(y>=265&&y<400&&x>40&&x<480)return floor((x-40)/110)
   if(y>=403&&y<464&&x>=52&&x<460)return x<216?4:5
   return -1
  }
  return {
   description:'Bring the four water levels to the brass markers. Wheels 1 to 4 transfer 2, 3, 2 and 1 marks to the next column. Shift turns backwards. Z undoes. Space sounds the pipes. Or pick with the left and right arrows and turn with up and down.',
   touch(x,y,phase,t){
    focus=-1;arrows=typing=false
    if(phase==='start')held={x,y,id:hit(x,y)}
    if(phase==='end'&&held&&held.id>=0&&abs(y-held.y)<55){
     if(held.id<4||held.id===hit(x,y))control(held.id,t,x<held.x-22?-1:1)
     held=null
    }
   },
   key(k,t,e){
    typing=true
    if(k==='arrowleft'||k==='arrowright'){
     focus=focus<0?0:(focus+(k==='arrowleft'?5:1))%6
     arrows=true
     if(!e.repeat)api.fx('click',.3)
     return true
    }
    if(k==='arrowup'||k==='arrowdown'){
     if(focus<0||focus>3)focus=0
     arrows=true
     if(!e.repeat)control(focus,t,k==='arrowup'?1:-1)
     return true
    }
    // Space works the wheel or plaque that the arrows picked.
    if(arrows&&focus>=0&&(k===' '||k==='enter')){
     if(!e.repeat)control(focus,t,e.shiftKey?-1:1)
     return true
    }
    if(e.shiftKey&&/^Digit[1-4]$/.test(e.code))k=e.code[5]
    const i=/^[1-4]$/.test(k)?+k-1:k==='z'?4:k===' '||k==='enter'?5:-1
    if(i<0)return false
    arrows=false
    if(!e.repeat)control(focus=i,t,e.shiftKey?-1:1)
    return true
   },
   paint(g,t,dt){
    const live=s.discover.sluiceOpen
    let l=0
    for(let i=0;i<4;i++){
     current[i]+=(a[i]-current[i])*(s.calm?1:1-Math.exp(-dt*9))
     spin[i]+=(aim[i]-spin[i])*(s.calm?1:1-Math.exp(-dt*13))
     const x=col(i),ok=abs(current[i]-target[i])<.04
     if(ok)l++
     waterglass(g,x,current[i],t,s.calm)
     spinWheel(g,x,318,spin[i])
     lamp(g,x+35,109,ok)
     if(i===red&&t<clear)glow(g,x,water(current[i]),42,'#ff491ddd')
     if(i===focus&&!live)ring(g,x,318,42,'#fdca72',1.8)
    }
    plaque(g,133,431,150,live?'Weather glass':'Undo')
    plaque(g,334,431,244,live?'Water organ':'Sound the pipes',t-pull<.26)
    if(arrows&&focus>3){
     const [x,w]=focus===4?[133,150]:[334,244]
     g.save();g.strokeStyle='#fdca72';g.lineWidth=2
     g.strokeRect(x-w/2-4,409,w+8,48);g.restore()
    }
    const text=live?message:t<clear?message:l===4?'Four in tune. Sound the pipes.':
     typing?'Match the brass marks. Arrows pick a wheel and turn it.':'Match the brass marks. Pull a wheel left to reverse.'
    label(g,260,466,text,16,ivory,'bold',396)
   }
  }
 })
}
// The four resonators have octave stops. One revolution of the pinned
// brass cylinder gives twelve beats. The motor stays audible on the floor.
const notes=[50,57,64,66,69,71,74,76],names=['D','A','E','F♯','A','B','D','E']
const closingRoll=[1,0,4,0,16,0,8,0,2,0,4,0]
// Early saves can contain the open gates without the editable cylinder.
// Respect an intentionally empty drum and the original array during edits.
function cylinder(d){
 const a=d.pipePins
 if(!Array.isArray(a)||a.length!==12||
   !closingRoll.every((_,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<=255)){
  d.pipePins=closingRoll.slice()
 }
 if(d.pipeSpeed!=null&&![0,1,2].includes(d.pipeSpeed))delete d.pipeSpeed
 return d.pipePins
}
const strike=Array(8).fill(-10)
let beat=0,nextBeat=0,now=0,wheelAngle=0,coast=0
const pulse=()=>Sound.ctx?.currentTime??now
const drum=new Map()
function play(i,velocity=1,duration=.43){
 strike[i]=now
 return pipeNote(notes[i],velocity,0,duration)
}
function silenceDrum(){
 for(const release of drum.values())release?.()
 drum.clear()
}
function motor(d){
 d.pipeRoll=!d.pipeRoll
 if(d.pipeRoll){beat=0;nextBeat=0}
 else silenceDrum()
}
function interval(d){return [.56,.39,.29][d.pipeSpeed]??.39}
// The old window hums in sympathy with the instrument. Each day the
// contour of its four resonances follows tomorrow's change in pressure.
let echo=null
function listen(s,api){
 if(echo&&now-echo.start<2)return
 const trend=ValleyDay.forecast(s,1).pressure-reading(s).pressure
 const phrase=trend>2?[0,1,2,4]:trend< -2?[4,2,1,0]:[1,3,2,1]
 const transpose=(s.day-1)%3
 echo={start:now,position:0,phrase:phrase.map(n=>n+transpose)}
 silenceDrum();nextBeat=pulse()+2.5
 api.hold('reach',.5);api.dog(338,407);api.fx('peg',.28)
}
function tick(s,v,api,dt){
 now=v.t
 if(s.room!=='passage')return
 if(echo){
  const age=now-echo.start
  if(age>3)echo=null
  else if(echo.position<4&&age>.08+echo.position*.44){
   const i=echo.phrase[echo.position++]
   pipeNote(notes[i]+12,.54)
  }
 }
 if(coast>0){
  if(!s.calm)wheelAngle+=coast*dt
  coast*=Math.exp(-5.5*dt)
  if(coast<.02)coast=0
 }
 if(!s.discover.sluiceOpen)return
 const d=s.discover
 if(!d.pipeRoll||document.hidden)return
 const t=pulse(),step=interval(d)
 if(!s.calm)wheelAngle=(wheelAngle+dt*tau/(12*step))%tau
 if(t<nextBeat)return
 // Anchor to the audio clock even on slower phones. Don't replay a queue
 // of missed notes when coming back from a suspended browser tab.
 if(t-nextBeat>step*.5)nextBeat=t
 nextBeat+=step
 const pins=cylinder(d),code=pins[beat]
 const count=code.toString(2).replaceAll('0','').length
 const gain=.85/Math.sqrt(max(1,count))
 // A single unpinned division gives the pallet time to close. Longer
 // empty stretches stay silent and adjacent pins get a fresh attack.
 const gate=(pins[(beat+1)%12] ? .91 : 1.75)*step
 for(let j=0;j<8;j++)if((code>>j&1)&&!manualPipes.has(j)){
  drum.get(j)?.()
  drum.set(j,play(j,gain,gate))
 }
 beat=(beat+1)%12
}
// The cylinder and keyboard both open the same pallet. A held pipe
// cannot be struck again by a passing pin or a second finger.
const manualPipes=new Map()
function manual(s,api){
 const d=s.discover,held=new Map(),keys='12345678'
 cylinder(d)
 function release(id){
  if(!held.has(id))return
  const i=held.get(id)
  held.delete(id)
  const voice=manualPipes.get(i)
  if(--voice.count===0){
   voice.stop?.()
   manualPipes.delete(i)
   strike[i]=now-.22
  }
 }
 function press(id,i){
  if(held.get(id)===i)return
  release(id)
  if(!Number.isInteger(i)||i<0||i>7)return
  if(!manualPipes.has(i)){
   drum.get(i)?.()
   drum.delete(i)
   manualPipes.set(i,{count:0,stop:play(i,1,Infinity)})
  }
  manualPipes.get(i).count++;held.set(id,i)
 }
 function cancel(){for(const id of held.keys())release(id)}
 function toggle(){api.fx('click',.5);motor(d);api.save()}
 return {
  keys,notes:names,press,release,cancel,destroy:cancel,toggle,
  label:()=>d.pipeRoll?'Stop':'Play',active:i=>manualPipes.has(i),
  key(e){
   if(/^[1-8]$/.test(e.key)){if(!e.repeat)press(e.code||e.key,+e.key-1);return true}
   if(e.key===' '){if(!e.repeat)toggle();return true}
   return false
  },
  keyup:e=>release(e.code||e.key)
 }
}
WaterOrgan.room=(s,api)=>s.room==='passage'&&s.discover.sluiceOpen?manual(s,api):null
WaterOrgan.inspect=(s,api)=>{
 if(s.room==='passage'&&s.discover.sluiceOpen)instrument(s,api)
}
function instrument(s,api){
 const d=s.discover,a=cylinder(d)
 let cursor=0,line=7,keys=false,history=[],drag=null
 openPanel(api,'Water organ',(base,say,extra)=>{
  casing(base,'LAKE ORGAN','PIN DRUM     /     TWELVE DIVISIONS',extra)
  const g=base
  plate(g,44,95,431,224+extra,['#232926','#0e1420'])
  for(const x of [59,461]){
   fill(g,x-10,127,20,164+extra,ramp(g,x-10,0,x+10,0,copper))
   for(const dy of [125,147,251+extra,279+extra]){
    fill(g,x-12,dy,24,10,ramp(g,x-12,0,x+12,0,brass))
    screw(g,x,dy+5,3)
   }
  }
  roundbox(g,65,102,390,208+extra,8,ramp(g,0,101,0,312+extra,['#543625','#a6602e','#da9351','#f8cd82','#bc7441','#92492a','#391c1b']))
  const row=24+extra/8,first=289+extra*15/16
  const X=j=>108.5+j*30,Y=i=>first-i*row
  for(let i=0;i<8;i++){
   const y=Y(i)
   fill(g,66,y+row/2-2,388,1,'#36231e69')
   fill(g,66,y+row/2-1,388,1,'#fffac358')
   label(g,80,y+1,names[i],16,i===0||i===7?'#ffe6ae':'#301b1a')
  }
  for(let j=0;j<12;j++){
   const x=X(j)
   fill(g,x-15,104,j%3?1:2,204+extra,j%3?'#44211738':'#44211792')
   fill(g,x-14,104,1,204+extra,'#f7eeb46d')
   for(let i=0;i<8;i++){
    disk(g,x,Y(i)+1,5.1,'#ffe8988a')
    disk(g,x,Y(i),5,'#6b381e')
    disk(g,x,Y(i)-1,4,'#2a1a1c')
   }
  }
  patina(g,68,102,382,202+extra,900)
  g.save();g.translate(0,extra)
  for(let i=0;i<8;i++){
   const x=66+i*50
   fill(g,x-19,324,39,82,ramp(g,x-19,0,x+20,0,i<4?brass:copper))
   lamp(g,x,338,false)
  }
  label(g,260,468,'Pin a phrase • Hold the keys to play',15,ivory)
  g.restore()
  function edit(j,i,preview=true){
   if(!drag.seen.size)history.push(a.slice())
   if(history.length>40)history.shift()
   if(drag.seen.has(j*8+i))return
   drag.seen.add(j*8+i)
   if(drag.add){a[j]|=1<<i;if(preview)play(i,.66)}
   else{a[j]&=~(1<<i);if(preview)api.fx('click',.4)}
   if(preview)say('Beat '+(j+1)+', pipe '+(i+1)+' '+(drag.add?'on':'off'))
  }
  // A fast stroke may span several peg holes between pointer samples.
  // Fill those too, auditioning just the finger's current position.
  function stroke(j,i,valid){
   if(!valid){drag.last=null;return}
   const last=drag.last||{j,i}
   const dx=j-last.j,dy=i-last.i,n=max(1,abs(dx),abs(dy))
   for(let k=1;k<=n;k++)edit(round(last.j+dx*k/n),round(last.i+dy*k/n),k===n)
   drag.last={j,i}
  }
  function op(i){
   api.fx('click',.5)
   if(i===0&&history.length)a.splice(0,12,...history.pop())
   if(i===1)motor(d)
   if(i===2)d.pipeSpeed=((d.pipeSpeed??1)+1)%3
   api.save()
  }
  const startDrag=(j,i)=>({add:!(a[j]>>i&1),seen:new Set()})
  const keyboard=manual(s,api),{press,release}=keyboard
  function cancel(id){
   release(id)
   if(drag?.id===id){drag=null;api.save()}
  }
  return {
   chords:true,
   description:'Hold keys 1 to 8 or touch several keys for a chord. Arrows select a peg. Enter inserts or removes it. Space starts and stops the drum. T changes speed. Z undoes.',
   touch(x,y,phase,t,id){
    keys=false
    const i=round((first-y)/row),j=round((x-108.5)/30)
    const valid=i>=0&&i<8&&j>=0&&j<12
    if(phase==='end'){
     if(drag?.id===id)stroke(j,i,valid)
     cancel(id);return
    }
    const key=round((x-66)/50)
    y-=extra
    if(phase==='start'){
     if(valid&&!drag)drag={...startDrag(j,i),id}
     if(y>=412&&y<457&&x>=55&&x<=465){op(x<176?0:x<330?1:2);return}
    }
    if(drag?.id===id){
     stroke(j,i,valid)
    }else if(y>=326&&y<407)press(id,key)
    else release(id)
   },
   cancel,
   lift(){
    keyboard.cancel()
    drag=null
   },
   keyUp:keyboard.keyup,
   key(k,t,e){
    if(keyboard.key(e))return true
    if(k==='z'||k==='t'){if(!e.repeat)op(k==='z'?0:2);return true}
    if(k==='arrowleft')cursor=(cursor+11)%12
    else if(k==='arrowright')cursor=(cursor+1)%12
    else if(k==='arrowup')line=(line+1)%8
    else if(k==='arrowdown')line=(line+7)%8
    else if(k==='enter'){
     if(e.repeat||drag)return true
     drag=startDrag(cursor,line);edit(cursor,line);drag=null;api.save()
    }
    else return false
    keys=true;return true
   },
   paint(g,t){
    if(d.pipeRoll){
     const x=X((beat+11)%12)
     fill(g,x-13,105,26,203+extra,'#fffbd75c')
     for(const y of [108,303+extra])disk(g,x,y,3,ivory)
    }
    for(let j=0;j<12;j++)for(let i=0;i<8;i++)if(a[j]>>i&1){
     const x=X(j),y=Y(i)
     disk(g,x+2,y+2,9,'#31112082');disk(g,x,y,8.7,'#3b1d1a')
     disk(g,x,y-2,8,ramp(g,x-4,y-8,x+4,y+5,brass))
     disk(g,x,y-2,5,teal);disk(g,x-1,y-4,2.7,'#8dd2bb')
    }
    if(keys)ring(g,X(cursor),Y(line),11,'#f8fff5',2)
    g.save();g.translate(0,extra)
    for(let i=0;i<8;i++){
     const hit=keyboard.active(i)||now-strike[i]<.16,x=66+i*50,y=hit?356:350
     lamp(g,x,338,hit)
     roundbox(g,x-21,y,42,55,6,'#2b1519')
     plate(g,x-20,y,40,51,hit?['#be8960','#d9ac79']:['#fcf6ce','#f8d897','#d89a62'])
     label(g,x,y+25,names[i],17,ink)
    }
    plaque(g,117,433,112,'Undo')
    plaque(g,251,433,130,d.pipeRoll?'Stop':'Play')
    plaque(g,399,433,136,['Slow','Andante','Brisk'][d.pipeSpeed??1])
    g.restore()
   }
  }
 },112)
}
const reading=s=>ValleyDay.forecast(s)
const angle=n=>(clamp(n,980,1040)-1010)*PI/40
function needle(g,x,y,a,r,color,w){
 g.save();g.translate(x,y);g.rotate(a)
 path(g,[0,r*.25,0,-r],color,w)
 path(g,[-w*1.3,-r*.84,0,-r,w*1.3,-r*.84],color,w*.8)
 disk(g,0,r*.24,w*1.35,color);g.restore()
}
function weatherFace(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/158,r/158)
 // Mahogany and spun brass, recessed ivory face and a chased brass loop.
 ring(g,0,-163,16,'#502817',9);ring(g,0,-163,16,ramp(g,-11,-170,11,-157,brass),6)
 disk(g,0,6,160,'#220d17')
 disk(g,0,0,158,ramp(g,-131,-127,120,121,['#52251d','#bf6b30','#7b371c','#411e19']))
 for(const rad of [154,152,151])ring(g,0,0,rad,'#5113175f',1)
 disk(g,0,0,148,ramp(g,-100,-120,100,123,brass))
 ring(g,0,0,142,'#663323',1)
 disk(g,0,0,139,ramp(g,104,91,-94,-121,brass))
 disk(g,0,0,132,'#5b311e')
 disk(g,0,0,130,ramp(g,0,-128,0,130,['#c69855','#f7db9d','#fff1ca','#e9c891','#d29b69']))
 for(let i=0;i<61;i++){
  const a=angle(i+980),x=sin(a),y=-cos(a),l=i%5?114:107
  path(g,[x*l,y*l,x*122,y*122],ink,i%5?.9:2.5)
  if(i%10===0)label(g,88*x,88*y,i+980,16,ink,'engrave')
 }
 for(const [q,t] of [[-1,'RAIN'],[0,'CHANGE'],[1,'FAIR']]){
  g.save();g.rotate(q*1.53);label(g,0,q?-55:-65,t,10,'#854124','engrave');g.restore()
 }
 label(g,0,57,'hPa',14,ink,'engrave')
 label(g,0,79,'CEDAR',14,ink,'engrave')
 label(g,0,95,'No. 04',12,'#924323','engrave')
 disk(g,0,0,42,'#331a18');disk(g,0,0,40,ramp(g,0,-40,0,40,brass))
 disk(g,0,0,38,'#4b3025')
 for(const i of [-1,1]){
  ring(g,i*18,0,14,'#c59050',3)
  for(let j=0;j<6;j++)path(g,[i*18,0,i*18+13*cos(j*PI/3),13*sin(j*PI/3)],'#e7b567',3)
  screw(g,i*18,0,4)
 }
 for(const sign of [-1,1])screw(g,sign*91,85,4)
 patina(g,-108,-90,216,180,1320)
 g.restore()
}
function hands(g,x,y,r,p,marker){
 g.save();g.translate(x,y);g.scale(r/158,r/158)
 needle(g,2,3,angle(p),118,'#421c2055',3)
 needle(g,0,0,angle(p),118,'#231822',3.5)
 needle(g,0,0,angle(marker),111,'#b13718',2)
 disk(g,0,0,13,'#412423');disk(g,0,0,11,ramp(g,-8,-8,8,8,brass));screw(g,0,0,5)
 g.beginPath();g.arc(0,0,129,0,tau);g.clip()
 path(g,[-148,44,8,-155],'#fffce533',18);path(g,[-146,59,11,-137],'#fffce51d',5)
 g.restore()
}
function glass(s,api){
 const d=s.discover
 if(!d.sluiceOpen)return
 openPanel(api,'Weather glass',(base,say)=>{
  weatherFace(base,260,155,131)
  plate(base,43,298,434,209,['#f7de9f','#dab582','#dbac71'])
  patina(base,49,302,422,199)
  for(const x of [56,464])for(const y of [312,494])screw(base,x,y)
  const modes=['low','drift','high'],names=['Low','Natural','High']
  const selected=()=>s.weather==='clear'?1:modes.indexOf(s.weather)
  let bar,tomorrow
  function report(){
   bar=reading(s);tomorrow=ValleyDay.forecast(s,1)
   say(names[selected()]+' pressure. '+bar.pressure+' hectopascals. '+bar.title+'. '+tomorrow.sky+' tomorrow.')
  }
  function adjust(i){
   if(ValleyDay.setPressure(s,modes[i])){
    api.fx('click',.48);report();api.save()
   }
  }
  function mark(p){
   const n=clamp(round(p),980,1040)
   if(n===d.glassMark&&d.glassMarkDay===s.day)return
   d.glassMark=n;d.glassMarkDay=s.day
   say('Red hand set to '+n)
   api.fx('click',.35)
  }
  report()
  return {
   static:true,description:'Drag the red hand or use arrows. Space matches current pressure. Today only, press 1 for low pressure, 2 for natural or 3 for high.',
   clockTick(){
    if(bar.day===s.day)return false
    report();return true
   },
   touch(x,y,phase){
    if(y>294){
     if(phase!=='start'||x<48||x>472)return
     if(y>=438&&y<502)adjust(floor((x-48)/142))
     else if(y<406)mark(bar.pressure)
     return
    }
    const r=hypot(x-260,155-y)
    if(r<40||r>147)return
    const a=Math.atan2(x-260,155-y)
    if(abs(a)<=PI*.79)mark(1010+40*a/PI)
   },
   key(k){
    if(/^[123]$/.test(k))adjust(+k-1)
    else if(k===' '||k==='enter')mark(bar.pressure)
    else if(k==='arrowleft'||k==='arrowdown')mark(d.glassMark-1)
    else if(k==='arrowright'||k==='arrowup')mark(d.glassMark+1)
    else return false
    return true
   },
   paint(g){
    const marked=d.glassMark??bar.pressure
    hands(g,260,155,131,bar.pressure,marked)
    label(g,260,320,bar.title+'   •   '+bar.pressure+' hPa   •   '+bar.low+' – '+bar.high+'°C',18,ink,'engrave',375)
    label(g,260,345,'Tomorrow    /    '+tomorrow.sky,17,teal,'ink',392)
    label(g,260,368,ValleyDay.gauge(s),16,ink,'bold',372)
    label(g,260,392,'Set red hand    ·    '+marked+' hPa    ·    Day '+d.glassMarkDay,16,'#81271c','bold',380)
    path(g,[84,407,436,407],'#a47748')
    label(g,260,424,'Pressure until midnight',17,ink,'engrave')
    for(let i=0;i<3;i++){
     const x=118+i*142,active=selected()===i
     plaque(g,x,467,124,names[i],active)
     lamp(g,x-48,467,active,5)
    }
   }
  }
 })
}
// The service log is underneath the instrument glass. The pencil diagram
// states the conservation rule. The operator still has to plan the route.
function logbook(s,api){
 openPanel(api,'West steps',(g,say)=>{
  const note='The gate rises under water pressure. Each stroke sends the number on the pump to the next pipe. D feeds A. Fill each tube to the brass notch and sound all four.'+(s.discover.sluiceOpen?handWords(' Tap the panes. The notes climb when the pressure is set to rise.'):'')
  say(note)
  g.paper=true
  plate(g,52,24,416,474,['#285452','#103837','#151b21'],copper)
  for(let i=0;i<4;i++)roundbox(g,62-i,31-i*2,392,451,3,['#502c20','#a88658','#583024','#ffdd97'][i])
  fill(g,60,27,391,448,ramp(g,55,0,460,0,['#cb9963','#f9dda1','#f9e2ab','#f3cf87']))
  patina(g,63,32,385,440,2000)
  for(let j=0;j<14;j++)fill(g,69,70+j*29,375,1,'#68341a35')
  fill(g,92,31,1,440,'#9f291448')
  for(let j=0;j<12;j++)disk(g,76,54+j*36,5,'#3c2a21')
  label(g,269,56,'LAKE WORKS     /     19  •  08  •  76',14,'#82281b','engrave')
  label(g,269,92,'West steps',27,ink,'engrave')
  function words(y,lines){
   lines.forEach((l,i)=>label(g,268,y+i*29,l,18,'#18333b','ink',331))
  }
  words(127,['I can raise the breakwater from here.','One turn pumps its stamped measure','into the next pipe. D feeds back to A.'])
  const d=s.discover.flowBox?.water||initial
  for(let j=0;j<4;j++){
   const x=143+79*j,y=268
   const box=[x-16,y-44,x-16,y+37,x+16,y+37,x+16,y-44]
   path(g,box,teal,2)
   label(g,x,y-58,'ABCD'[j],16,ink,'engrave')
   const h=d[j]*11
   fill(g,x-15,y+36-h,30,h,'#19778462')
   for(let k=0;k<=7;k++)fill(g,x-16,y+36-k*11,7,1,teal)
   fill(g,x-19,y+35-target[j]*11,38,3,'#9e391d')
   label(g,x,y+56,moves[j]+(moves[j]===1?' mark':' marks'),14,'#9e391d','engrave')
   if(j<3){
    path(g,[x+20,y-5,x+55,y-5],ink,2)
    path(g,[x+47,y-10,x+55,y-5,x+47,y],ink,2)
   }
  }
  words(363,['Bring the water to the four brass marks.','Sound the pipes and the gates rise.'])
  if(s.discover.sluiceOpen)words(430,[handWords('Tap the panes. The notes climb'),'when the pressure is set to rise.'])
  else label(g,268,444,'PUMP HOUSE   /   No. 4',15,'#832f1b','engrave')
  function close(){api.close()}
  return {static:true,description:note,touch(x,y,phase){if(phase==='end')close()},
    key(k){if(k==='enter'||k===' '){close();return true}},paint(){}}
 })
}
let faceKey,small
function bedroom(g,s,night,dawn){
 const p=reading(s).pressure,d=s.discover
 const key=[night,dawn,p,d.glassMark,s.lamps.bed,round(s.rain*5)].join()
 if(!small||key!==faceKey){
  faceKey=key
  const src=canvas(396,448),c=src.getContext('2d')
  c.save();c.shadowOffsetX=11;c.shadowOffsetY=13;c.shadowBlur=19;c.shadowColor='#200b0dc1'
  disk(c,198,223,156,'#432219');c.restore()
  weatherFace(c,198,223,158);hands(c,198,223,158,p,d.glassMark)
  c.globalCompositeOperation='source-atop'
  fill(c,0,0,396,448,night?s.lamps.bed?'#53212e44':'#130f3091':dawn?'#b3461f39':'#ad44121b')
  if(s.rain)fill(c,0,0,396,448,'rgba(34,42,75,'+s.rain*.2+')')
  small=SceneRaster.prepare(src,51,58,null,true)
 }
 SceneRaster.stamp(g,small,777,98,26,29)
}
function keepsakes(s){
 const d=s.discover
 if(!d.sluiceOpen)return []
 return [{id:'weatherGlass',kind:'Instrument',title:'Weather glass',day:d.sluiceDay,room:'passage',
  note:'The spare from the pump house hangs above the fan. The red hand marks a reading. Low pressure brings wetter weather, high pressure drier. By midnight the valley takes over again.',
  fine:3,paint(g){
   // Lettering would only run together in the small list, so it is left off.
   if(g.getTransform().a<2)g.sheet=[]
   weatherFace(g,56,46,37)
   hands(g,56,46,37,reading(s).pressure,d.glassMark)
   delete g.sheet
  }
 }]
}
// Both versions use these same 25 openings and the entrance arch.
const views=IntakeStone.views
const wheelCenters=[652,720,784,847]
// Use the opening's own trees and rocky shore, never a second horizon.
// The stationary bars stay above the shimmer on the water and the rain.
function lightAndWater(g,s,v,t,night,dawn){
 const sky=ValleyDay.at(s),sun=sky.daylight,day=.42*(1-sun)
 // Dusk brings on the night's shade a little at a time.
 const late=night?1:WeatherArt.hour(s).night,shade=day+(.70-day)*late
 const wind=s.calm?0:t
 const low=night?0:(dawn?1:clamp((s.minute-1010)/40))*(1-late)
 // Everything the hour and the weather take away is multiplied, so the
 // iron and the wet joints in the stone stay black.
 g.save();g.globalCompositeOperation='multiply'
 if(low>.01){g.globalAlpha=low;fill(g,0,0,960,540,'#ffe2d2')}
 if(s.rain+sky.fog+sky.cold>0){
  g.globalAlpha=.31*s.rain+.12*sky.fog+.12*sky.cold
  fill(g,0,0,960,540,'#2c4266')
 }
 if(shade>.01){
  const mask=g.createRadialGradient(492,141,46,482,211,454)
  mask.addColorStop(0,'#2c1a3000');mask.addColorStop(.44,'#2a284ca8');mask.addColorStop(1,'#1a2648')
  g.globalAlpha=shade;fill(g,0,0,960,540,mask)
  fill(g,0,0,960,540,'#110b2426')
 }
 g.restore()
 g.save();g.clip(views)
 if(night){
  g.globalCompositeOperation='multiply';fill(g,0,0,400,360,'#2c4da2')
  g.globalCompositeOperation='source-over';fill(g,0,0,400,360,'#16346943')
 }else WeatherArt.grade(g,0,0,400,380,s)
 if(!night&&sky.heat>.25){glow(g,229,241,174,'#ffda7154')}
 const dx=(v.viewCenter??480)-480
 if(s.passageArt!=='refined')for(let i=0;i<46;i++){
  const x=round((i%2?50:211)+(i%2?75:154)*noise(i+1)+sin(wind*.72+i)*5+dx*.05)
  const y=round((i%2?288:253)+noise(i+50)*35)
  const k=clamp(.24+.4*sin(wind*1.08+i*71)+.28*sky.still)
  g.globalAlpha=k
  fill(g,x,y,round(2+noise(i+2)*10),.9,night?'#80b8de':'#fff5bf')
 }
 g.globalAlpha=1
 if(echo&&!s.calm){
  for(let i=0;i<echo.position;i++){
   const age=now-echo.start-.08-i*.44
   if(age<0||age>=1.15)continue
   const x=238+i*32,y=283-echo.phrase[i]*4
   g.save();g.translate(x,y);g.scale(1,.26)
   g.globalAlpha=(1-age/1.15)*.94
   for(let j=0;j<2;j++)ring(g,0,0,1+4*j+age*16,night?'#afeeff':'#fff6c8',1.5)
   g.restore()
   g.save();g.globalAlpha=1-age/1.15
   glow(g,x,y,16,'#fffec170')
   g.restore()
  }
 }
 if(sky.fog>0){
  // Fog is pale only while there is light on it. By night it is a thin
  // blue veil, and the trees still show through.
  g.globalAlpha=sky.fog*.68*(1-late);fill(g,0,0,400,380,ramp(g,0,136,0,380,['#edf1e3','#d3e1e3','#b3cdbf66']))
  g.globalAlpha=sky.fog*.5*late;fill(g,0,0,400,380,ramp(g,0,136,0,380,['#2c4377','#3b568c','#22386a66']))
  g.globalAlpha=1
 }
 if(s.rain>.02&&!s.calm){
  g.globalAlpha=s.rain
  for(let i=0;i<100;i++){
   const x=(noise(i)*392-9*wind%420+420)%420,y=(noise(i+655)*250+212*wind)%270+103
   path(g,[x,y,x-2,y+9],'#b3f4ff94',.9)
  }
 }
 g.restore()
 // The old service bulb keeps a small island of tungsten light.
 // Overlay warms the wall behind the cage without lifting its ink.
 g.save();g.globalCompositeOperation='overlay'
 glow(g,491,111,94,night?'#ffa632b8':'#ffa50660');g.restore()
 glow(g,491,111,94,night?'#ff9a1c2c':'#ffa50616')
 glow(g,490,402,103,night?'#f38a1133':'#ff881a20')
 glow(g,494,306,110,'#b55d1214')
 if(s.calm)return
 if(sky.flash>.001){
  g.save();g.globalAlpha=sky.flash
  g.clip(views);fill(g,0,0,400,380,'#d4edffc1');g.restore()
  g.save();g.globalAlpha=sky.flash;glow(g,211,307,231,"#bddcee24");g.restore()
 }
 for(let i=0;i<38;i++){
  const x=64+noise(i+5)*322,y=173+((noise(i+33)*178+t*(2+noise(i+17)*3))%189)
  g.globalAlpha=.13+sun*.39
  fill(g,round(x+sin(i+t*.32)*5),round(y),i%4?.9:1.7,1.35,'#fff5b1')
 }
 g.globalAlpha=1
 // Ivy, drain cock and sill. A drop from the low drain has less far to fall.
 const drips=s.passageArt==='refined'?[[119,370,48,3.8],[612,371,317,7.7,.2],[340,366,304,6.1]]:
  [[179,370,95,3.8],[884,371,39,7.7],[340,366,304,6.1]]
 for(const [x,y,a,period,fall=.45] of drips){
  const age=(t+period*.16)%period
  if(age<fall)fill(g,x,round(a+(y-a)*Math.pow(age/fall,2)),1.3,5,'#bddeefae')
  else if(age<fall+.88){
   const f=age-fall
   g.save();g.translate(x,y);g.scale(1,.28)
   g.globalAlpha=(.89-f)*.78;ring(g,0,0,3+17*f,'#bce0e8',1.3);g.restore()
  }
 }
 if(s.passageArt!=='refined')for(let i=0;i<39;i++){
  const x=188+noise(i+1)*142,y=374+noise(i+55)*138
  g.globalAlpha=clamp(.07+.095*sin(i+t*1.76))*(1-s.rain*.5)
  fill(g,round(x+5*cos(i+.26*t)),round(y),4+noise(i+2)*18,1.4,'#88ecfa')
 }
 g.globalAlpha=1
}
// The operator's log rests against the casing, behind the lip of the
// plinth. Its four columns reproduce the brass marks from the real page.
function book(g){
 g.save();g.translate(441,316);g.rotate(-.09)
 roundbox(g,-3,3,30,32,3,'#26111dc4')
 roundbox(g,0,0,26,33,1.6,'#3e211d')
 fill(g,1,1,24,30,'#9b572e')
 fill(g,2,2,22,29,ramp(g,3,2,22,32,['#f1c073','#e2a656','#a3633a']))
 fill(g,5,5,18,23,ramp(g,5,5,22,28,['#ffe9ad','#d59b51']))
 fill(g,7,7,13,1.4,'#764323')
 fill(g,7,10,10,1,'#ad6a38')
 for(let i=0;i<4;i++){
  const x=7+4*i
  fill(g,x,14,2,8,'#866d4d')
  fill(g,x,22-target[i],2,target[i],'#446d60')
  fill(g,x,21-target[i],2,1,'#8a4223')
 }
 fill(g,7,24,11,1,'#bb8449')
 for(let i=0;i<7;i++){
  fill(g,-1,4+i*4,5,2,'#442521')
  fill(g,-1,4+i*4,4,.8,'#e8b252')
 }
 fill(g,0,30,26,2,'#6b3c21')
 fill(g,1,30,23,.75,'#f3ba65')
 g.restore()
}
// Mask the painted spokes inside the original rim. The shaft turns
// once per twelve divisions and stays where it stopped between starts.
function flywheel(g){
 g.save();g.translate(886.5,290.5)
 disk(g,0,0,22,ramp(g,-10,-22,8,22,['#191525','#252021','#46362a','#161b22']))
 g.save();g.rotate(wheelAngle)
 for(let i=0;i<8;i++){
  g.rotate(tau/8)
  path(g,[0,-6,0,-22],'#281626',4.2)
  path(g,[0,-6,0,-21],'#856637',2.8)
  path(g,[.75,-7,.75,-21],'#f8cd75',.91)
 }
 disk(g,0,-18,1.9,'#bc4220')
 g.restore()
 ring(g,0,0,22,'#2c1e1a',1.8)
 disk(g,0,0,9.8,'#241821')
 disk(g,0,0,8.9,ramp(g,0,-9,0,9,['#ffcf74','#765022','#cc903c']))
 disk(g,0,0,6.4,ramp(g,0,-6,0,6,['#2b4947','#8e9663','#2c423d']))
 screw(g,0,0,3.7)
 g.restore()
}
function machinery(g,s,t){
 const d=s.discover,on=d.sluiceOpen
 const levels=d.flowBox?.water||initial
 const error=levels.reduce((sum,n,i)=>sum+abs(n-target[i]),0)
 const pressure=on?.76+(s.calm?0:.036*cos(t*2.4)):.64-.105*error
 if(s.passageArt==='refined'){
  g.save();g.resetTransform()
  IntakeFinish.motion(g,pressure,wheelAngle,wheelAngles(d.flowBox?.undo),levels,target)
  g.restore();book(g)
  return
 }
 // Pressure replaces the painted needle in the face of the meter.
 g.save();g.translate(490,201)
 // Preserve the engraved outer scale. The balance rises with each
 // successful transfer and steadies while the pump is running.
 path(g,[20,-18,28,-24],'#f6cc7b',4)
 path(g,[26,-21,31,-23],'#753f21',1)
 disk(g,0,0,29,ramp(g,-21,-25,22,28,['#ffdc8a','#fed281','#f8c977']))
 patina(g,-20,-20,40,40,78)
 label(g,0,-14,'HEAD',6,'#985220','engrave')
 label(g,0,16,'m',7,'#7e481f','engrave')
 path(g,[-24,-2,-7,-25],'#fffed43d',4)
 needle(g,0,0,pressure,35,'#39201a',1.8)
 disk(g,0,0,5,'#362017');disk(g,0,0,4,ramp(g,-2,-4,3,4,brass))
 screw(g,0,0,2.3);g.restore()
 book(g)
 flywheel(g)
}
function pipeLight(g,s,t){
 const on=s.discover.sluiceOpen
 if(on){
  for(let i=0;i<4;i++){
   const j=wheelCenters[i],age=now-max(strike[i],strike[i+4])
   const k=manualPipes.has(i)||manualPipes.has(i+4)?max(.59,1-age*1.9):clamp(1-age*1.9)
   if(k>0){
    g.save();g.globalAlpha=k*(s.calm?.16:.49)
    glow(g,j,268,45,'#ffe368a9');glow(g,j,405,53,'#ffb42d87')
    for(let n=0;n<7;n++){
     const y=220-((n*29+age*99)%130)
     fill(g,j-4+sin(n)*6,round(y),1,4,'#fff0aa9e')
    }
    g.restore()
   }
  }
 }
 if(!s.calm&&s.passageArt!=='refined'){
  const amount=on?36:12
  for(let i=0;i<5;i++){
   const y=233-(i*23+t*(on?11:3))%amount
   fill(g,round(557+sin(i+t*3)*2),round(y),1.2,1.5,'#fff9d1cc')
  }
 }
}
const rooms={passage:{title:'Intake No. 4',art:'passage',needs:['worktop','lake'],bounds:[32,360,923,508,[31,0,46,374],[129,0,927,380]],arrival:[90,399,'down']}}
function items(s,A){
 const d=s.discover
 if(s.room==='bed'&&d.sluiceOpen)A('weatherGlass','Read weather glass',751,69,52,57,733,279,'up')
 if(s.room!=='passage')return
 A('westStep','Back to the lake',25,183,131,194,89,361,'up')
 A('waterPane','Listen by the window',204,112,171,212,282,390,'up')
 A('waterDial','Read the service log',395,134,194,221,490,390,'up')
 A('flowWheel',d.sluiceOpen?'Play the water organ':'Balance the pipes',609,68,256,285,728,390,'up')
 A('pipeMotor',d.sluiceOpen?(d.pipeRoll?'Stop the drum':'Start the drum'):'Turn the flywheel',866,196,88,145,891,392,'up')
}
function use(id,s,api){
 const d=s.discover
 switch(id){
  case 'westStep':api.fx('water',.44);LowWater.leave(s,api);break
  case 'waterPane':listen(s,api);break
  case 'waterDial':api.fx('page',.6);logbook(s,api);break
  case 'weatherGlass':
   api.fx('click',.54);glass(s,api);break
  case 'flowWheel':
   api.fx('click',.72)
   if(!d.sluiceOpen)works(s,api)
   else if(api.playHere)api.playHere('organ')
   else instrument(s,api)
   break
  case 'pipeMotor':
   api.hold('reach',.6);api.fx('plug',.74)
   if(d.sluiceOpen){motor(d);api.save()}
   else{coast=6.2;pipeNote(38,.4)}
   break
  default:return false
 }
 return true
}
function under(g,s,v,t,night,dawn){
 if(s.room==='bed'&&s.discover.sluiceOpen)bedroom(g,s,night,dawn)
 if(s.room!=='passage')return
 // All metal, including the moving hands, belongs under the same wash.
 machinery(g,s,t)
 if(s.passageArt==='refined')IntakeRoom.reflect(g,s,night,dawn)
 lightAndWater(g,s,v,t,night,dawn)
 pipeLight(g,s,t)
}
Discover.add({rooms,items,use,tick,under,keepsakes,
 enter(s,api,from){
  if(s.room!=='passage'){silenceDrum();WaterOrgan.leave()}
  if(s.room==='passage'){
   if(s.discover.sluiceOpen)cylinder(s.discover)
   beat=0;nextBeat=0;wheelAngle=0;coast=0;strike.fill(-10);echo=null
  }
 },
 edge(s,api,dx,dy){
  if(s.room==='passage'&&dy<-.52&&s.p.y<364&&s.p.x>=47&&s.p.x<129){
   api.act('westStep');return true
  }
 }
})
})()
