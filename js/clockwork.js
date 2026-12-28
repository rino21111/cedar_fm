/* Behind the dial of the cuckoo clock. Three loose wheels go back on their
   posts, the key winds the mainspring and a push starts the pendulum. Once
   it goes it keeps its own time, good or bad, until someone moves the bob. */
window.Clockwork=(()=>{
 'use strict'
 const {PI,min,max,abs,sin,cos,atan2,hypot,round,floor}=Math,tau=PI*2
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mod=(x,n)=>(x%n+n)%n
 // One tooth is the same size all the way up the train. A pitch radius is
 // therefore just a count of teeth, and a fit is just a distance.
 const module=1.625,leaves=8,small=leaves*module,first=58
 const wheels=[{n:53},{n:43},{n:34},{n:43,chip:true},{n:38}]
 const radius=n=>n*module
 const posts=[[118,348]]
 for(const [n,a] of [[first,-.455],[53,-1.752],[43,-.421],[34,-.308]]){
  const [x,y]=posts[posts.length-1],d=radius(n)+small
  posts.push([x+d*cos(a),y+d*sin(a)])
 }
 const way=i=>atan2(posts[i+1][1]-posts[i][1],posts[i+1][0]-posts[i][0])
 const reach=i=>hypot(posts[i+1][0]-posts[i][0],posts[i+1][1]-posts[i][1])
 // Slots 0 to 2 are posts 1 to 3. Negative space means the wheel rides up
 // on the next post. Positive space is a gap that nothing can cross.
 const space=(slot,id)=>reach(slot+1)-small-radius(wheels[id].n)
 const fits=(slot,id)=>space(slot,id)>-1
 const reaches=(slot,id)=>abs(space(slot,id))<1
 // How many of the wheels above the mainspring turn with it.
 function driven(slots){
  let i=0
  while(i<3){
   if(slots[i]==null)return i
   i++
   if(!reaches(i-1,slots[i-1]))return i
  }
  return 4
 }
 const top=6,step=3
 const now=s=>s.day*1440+s.minute
 function state(s,rand=Math.random){
  const d=s.discover
  if(d.clockwork)return d.clockwork
  const c=d.clockwork={slots:[null,null,null],wound:0,going:false,off:0,bob:-5,true:floor(rand()*5),marks:{}}
  // The clock was already mended in an older save. Keep it on time.
  if(d.cuckoo)Object.assign(c,{slots:[0,1,2],wound:1,going:true,bob:c.true,since:now(s),seen:now(s)})
  return c
 }
 // Minutes gained or lost in a day. A higher bob is a shorter pendulum.
 const rate=c=>(c.bob-c.true)*step
 function follow(s){
  const c=state(s),at=now(s)
  // Choosing an earlier hour turns the whole day back, the clock included.
  if(c.going&&at>c.seen)c.off=mod(c.off+rate(c)*(at-c.seen)/1440+360,720)-360
  c.seen=at
  return c
 }
 function minutes(s){
  const c=state(s)
  return c.going?mod(s.minute+c.off,1440):c.stopped??s.discover.cuckooTime??510
 }
 function begin(s){
  const c=state(s)
  if(c.going)return
  const shown=minutes(s)
  c.going=true;c.seen=c.since=now(s)
  c.off=mod(shown-s.minute+360,720)-360
 }
 function halt(s){
  const c=state(s)
  if(!c.going)return
  c.stopped=mod(minutes(s),720);c.going=false
 }
 function setHands(s,shift){
  const c=state(s)
  c.off=mod(c.off+shift+360,720)-360
 }
 // Close enough by eye counts as right.
 function settle(s){
  const c=state(s)
  if(abs(c.off)<4)c.off=0
  c.since=now(s)
 }
 function moveBob(s,to){
  const c=state(s)
  to=clamp(round(to),-top,top)
  if(to===c.bob)return false
  c.bob=to;c.since=now(s)
  return true
 }
 // A few hours are enough to see which way it drifts. The result is
 // pencilled beside the height that caused it.
 function check(s){
  const c=follow(s)
  if(!c.going||now(s)-c.since<360)return
  const fresh=c.marks[c.bob]==null
  c.marks[c.bob]=rate(c)
  if(rate(c)===0)c.kept=max(c.kept||0,floor((now(s)-c.since)/1440))
  return {rate:rate(c),fresh}
 }
 const model={wheels,posts,first,small,radius,space,fits,reaches,driven,state,rate,follow,minutes,begin,halt,setHands,settle,moveBob,check}

 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disk(g,x,y,r,c,b=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,b,0,0,tau);g.fill()}
 function ring(g,x,y,r,c,w=1,a=0,b=tau){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
 function line(g,x,y,u,v,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function panel(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function ramp(g,x,y,u,v,cols){
  const p=g.createLinearGradient(x,y,u,v)
  cols.forEach((c,i)=>p.addColorStop(i/(cols.length-1),c))
  return p
 }
 const brass=['#fff0a0','#f3bd55','#c98431','#8d4d21'],steel=['#f5ead2','#b9aa9b','#7a6a68','#443843']
 const paths=new Map()
 function outline(n,chip){
  const key=n+'/'+chip
  if(paths.has(key))return paths.get(key)
  const p=new Path2D(),r=radius(n),pinion=n===leaves
  const [low,high]=pinion?[r-4,r+3]:[r-4,r+2.6]
  for(let k=0;k<n;k++){
   const a=k*tau/n,w=tau/n
   const missing=chip&&(k<2||k>n-3)
   const tip=missing?low+(k===1?1:0):high,foot=missing?low-(k===0||k===n-1?3.5:1):low
   for(const [f,d] of [[-.31,foot],[-.15,missing?foot:tip],[.15,missing?tip-1:tip],[.31,foot]]){
    const u=cos(a+w*f)*d,v=sin(a+w*f)*d
    if(!k&&f===-.31)p.moveTo(u,v);else p.lineTo(u,v)
   }
  }
  p.closePath()
  if(!pinion){
   // Five spokes left between the crossings, like a clockmaker's file work.
   const arms=n>40?5:4,out=r-13,hub=15
   for(let k=0;k<arms;k++){
    const a=k*tau/arms,b=a+tau/arms,s=3.4
    p.moveTo(cos(a+s/hub)*hub,sin(a+s/hub)*hub)
    p.arc(0,0,out,a+s/out,b-s/out)
    p.arc(0,0,hub,b-s/hub,a+s/hub,true)
    p.closePath()
   }
  }
  paths.set(key,p)
  return p
 }
 // The metal turns under a fixed light from the upper left.
 function gear(g,x,y,n,a,{chip=false,lift=0,cols=brass}={}){
  const p=outline(n,chip),r=radius(n)
  g.save();g.translate(x+3+lift*.6,y+5+lift);g.rotate(a)
  g.fillStyle=lift?'#12080d66':'#12080d80';g.fill(p,'evenodd');g.restore()
  g.save();g.translate(x,y);g.rotate(a)
  g.lineJoin='round';g.strokeStyle='#3b1a18';g.lineWidth=2.6;g.stroke(p)
  const u=cos(-a-2.2)*r,v=sin(-a-2.2)*r
  g.fillStyle=ramp(g,u,v,-u,-v,cols);g.fill(p,'evenodd')
  g.restore()
  if(n===leaves)return
  ring(g,x,y,r-6,'#8a4c227d',1);ring(g,x,y,r-7,'#fff2ad8f',1,2.9,4.9)
  ring(g,x,y,r-5,'#fff6c5b0',1.3,3.3,4.5)
 }
 function hub(g,x,y,a,turned){
  disk(g,x+1,y+2,17,'#2a10148f')
  disk(g,x,y,16,'#4a231c');disk(g,x,y,15,ramp(g,x-10,y-12,x+9,y+12,brass))
  gear(g,x,y,leaves,a,{cols:steel})
  disk(g,x,y,5,'#38252b');disk(g,x,y,4,turned?'#d8c5ad':'#a28f86');disk(g,x-1,y-1.4,1.6,'#fffbe6')
 }
 function screw(g,x,y,a,r=7){
  disk(g,x+1,y+2,r+1,'#1b0c1080');disk(g,x,y,r+1,'#33191a')
  disk(g,x,y,r,ramp(g,x-r,y-r,x+r,y+r,steel))
  line(g,x-cos(a)*r*.75,y-sin(a)*r*.75,x+cos(a)*r*.75,y+sin(a)*r*.75,'#33191a',2)
 }
 const pivot=[posts[4][0],posts[4][1]-70],rod=266,gap=6
 const drop=bob=>rod-bob*gap
 function plate(g,rand){
  // The open case, with the back plate screwed inside it.
  panel(g,-12,-8,504,496,20,'#160a0d9c')
  panel(g,-10,-12,500,492,18,'#2b1213')
  panel(g,-7,-9,494,486,15,ramp(g,0,0,480,470,['#a5562b','#74351d','#5b2718','#713318']))
  panel(g,6,4,468,460,9,'#1f0e11')
  panel(g,9,8,462,453,7,ramp(g,0,8,0,460,['#2a1315','#4a221a','#3a1a17']))
  for(let i=0;i<420;i++){
   const x=12+rand()*440,y=11+rand()*444
   box(g,x,y,min(456-x,8+rand()*50),1,i%3?'#190a0e3b':'#a8583322')
  }
  g.save()
  g.beginPath();g.roundRect(22,24,360,418,34);g.clip()
  box(g,22,24,360,418,ramp(g,30,30,370,440,['#8d6236','#6c4427','#5a3521','#76492a']))
  // Overlapping rubbed circles, faint enough to sit behind the train.
  for(let y=30;y<450;y+=17)for(let x=26+(y/17%2)*8;x<390;x+=17){
   ring(g,x,y,10,'#ffd5881c',2,2.6,5.2);ring(g,x,y,10,'#2a101526',2,-.6,2.2)
  }
  for(let i=0;i<900;i++)box(g,22+rand()*360,24+rand()*418,1+rand()*2,1,i%2?'#2b101626':'#ffe1a11c')
  g.restore()
  g.beginPath();g.roundRect(22,24,360,418,34);g.strokeStyle='#1f0c10';g.lineWidth=3;g.stroke()
  g.beginPath();g.roundRect(25,27,354,412,31);g.strokeStyle='#e1a0585e';g.lineWidth=1.4;g.stroke()
  for(const [x,y,a] of [[48,52,.6],[356,414,1.9],[48,204,2.4]])screw(g,x,y,a,8)
  // Rating scale, F for fast and S for slow.
  const x=434,mid=pivot[1]+rod
  panel(g,x-19,mid-60,46,120,5,'#1e0d11');panel(g,x-17,mid-58,42,115,4,ramp(g,0,mid-58,0,mid+57,['#f6d99d','#e9bd78','#cf9a59']))
  for(let i=-top;i<=top;i++)line(g,x-17,mid-i*gap+.5,x-(i%3?11:6),mid-i*gap+.5,'#5b2c1f',i%3?1:2)
  g.fillStyle='#efbd72';g.textAlign='center'
  g.font='700 16px Cedar';PanelType.draw(g,'F',x+4,mid-66,14);PanelType.draw(g,'S',x+4,mid+81,14)
 }
 function tray(g,w,h,rand){
  panel(g,-4,4,w+10,h+8,12,'#160a0d9c')
  panel(g,-4,-4,w+8,h+8,10,'#2b1213')
  panel(g,-1,-1,w+2,h+2,8,ramp(g,0,0,w,h,['#a5562b','#7a391e','#612a18','#7a3a1d']))
  panel(g,10,10,w-20,h-20,5,'#190c10')
  g.save();g.beginPath();g.roundRect(13,14,w-26,h-28,4);g.clip()
  box(g,0,0,w,h,ramp(g,0,0,w*.6,h,['#1d3c37','#2d5349','#23453d']))
  for(let i=0;i<w*h/22;i++)box(g,rand()*w,rand()*h,2,1,i%2?'#0a181a30':'#b5d59a14')
  box(g,0,0,w,24,ramp(g,0,12,0,30,['#0b1215a8','#0b121500']))
  g.restore()
 }
 const places=[[104,110,.2],[272,92,1.1],[72,286,.5],[204,264,2.35],[352,196,.9]]
 function lay(w,h,clear=0){
  // Beside the drawer on a wide screen, above it on a tall one. On a short
  // phone everything draws a little smaller so that the drawer still fits.
  if(w>=h){
   const W=round(max(960,540*w/h)),H=max(540,round(960*h/w)),x=round((W-960)/2),y=round((H-540)/2)
   return {W,H,wide:true,plate:[x+20,y+34],tray:[x+520,y+54,428,364],note:[x+514,y+442,440]}
  }
  // The words and the button keep their size, so leave room for those first.
  const least=84+500+346+122*max(540/w,1.44)
  let W=540,H=round(540*h/w)
  if(H<least){H=least;W=round(H*w/h)}
  H=min(H,1240)
  const foot=round(122*W/w)
  const x=round((W-540)/2),y=round(max(84,min(clear*W/w+20,H-foot-846)))
  return {W,H,wide:false,plate:[x+30,y],tray:[x+20,y+500,500,H-foot-y-500],note:[x+20,H-foot+14,500]}
 }
 function inside(host,s,api,closeDial){
  const c=follow(s),d=s.discover
  const seen=check(s)
  host.innerHTML='<div class="cw-room"><canvas tabindex="0" role="application"></canvas><section><p role="status"></p><nav><button>Close the dial</button></nav></section></div>'
  const root=host.firstElementChild,el=root.querySelector('canvas'),g=el.getContext('2d')
  const note=root.querySelector('p'),card=root.querySelector('section'),shut=root.querySelector('button')
  let view,back,raf,last=0,t=0,hand=null,pick=-1,flash='',until=0,lost=false
  // Angles belong to the view. Only what is fitted and wound is saved.
  let drive=0,spin=null,key=0,clicks=0,ticks=0,swing=c.going?.115:0,phase=0,side=1,settle=1
  const extra=[0,0,0,0,0],rest=[0,0,.4,1.2,.3],slide=new Map()
  const ratio=[first/leaves,wheels[0].n/leaves,wheels[1].n/leaves,wheels[2].n/leaves]
  const whole=ratio[0]*ratio[1]*ratio[2]*ratio[3]
  let chip=0,caught=-9
  function size(){
   const r=root.getBoundingClientRect()
   if(!r.width||!r.height)return
   const close=document.getElementById('back')?.getBoundingClientRect()
   view=lay(r.width,r.height,close?close.bottom-r.top:0)
   root.classList.toggle('cw-wide',view.wide)
   const k=min(r.width/view.W,r.height/view.H),x=(r.width-view.W*k)/2,y=(r.height-view.H*k)/2
   el.width=view.W;el.height=view.H
   Object.assign(el.style,{width:view.W*k+'px',height:view.H*k+'px'})
   const [nx,ny,nw]=view.note
   Object.assign(card.style,{left:x+nx*k+'px',top:y+ny*k+'px',width:nw*k+'px'})
   back=document.createElement('canvas');back.width=view.W;back.height=view.H
   const b=back.getContext('2d');let seed=41
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const wall=Discover.art('cuckoo')
   if(wall){
    // Bare planks from the same wall. Take the shaded side, since the
    // sun on the other one would stay there all night.
    const f=wall.naturalWidth/960
    for(let u=0,i=0;u<view.W;u+=204,i++){
     b.save();b.translate(u+(i%2?204:0),0);b.scale(i%2?-1:1,1)
     b.drawImage(wall,752*f,0,204*f,wall.naturalHeight,0,0,204,view.H);b.restore()
    }
   }
   box(b,0,0,view.W,view.H,'#1b0a1178')
   b.save();b.translate(...view.plate);plate(b,rand);b.restore()
   b.save();b.translate(view.tray[0],view.tray[1]);tray(b,view.tray[2],view.tray[3],rand);b.restore()
  }
  const local=e=>{
   const r=el.getBoundingClientRect()
   return [(e.clientX-r.left)*view.W/r.width,(e.clientY-r.top)*view.H/r.height]
  }
  const post=i=>[view.plate[0]+posts[i][0],view.plate[1]+posts[i][1]]
  function home(id){
   const [x,y,w,h]=view.tray,[u,v]=places[id]
   return [x+u*w/440,y+v*h/370+(view.wide?0:4)]
  }
  const slot=id=>c.slots.indexOf(id)
  function spot(id){
   const at=slot(id)
   return at<0?home(id):post(at+1)
  }
  function place(id){
   if(hand?.id===id)return [hand.x,hand.y]
   const [x,y]=spot(id),m=slide.get(id)
   if(!m)return [x,y]
   const u=clamp((t-m.at)/m.time),e=1-(1-u)**3
   if(u>=1)slide.delete(id)
   return [m.x+(x-m.x)*e,m.y+(y-m.y)*e]
  }
  const say=(text,time=5)=>{flash=text;until=t+time}
  function guide(){
   if(until>t)return flash
   if(c.going){
    if(!d.cuckoo)return 'Listen.'
    if(seen){
     const r=seen.rate
     return !r?'It hasn’t lost a minute. The bob is just right.':
      'It '+(r<0?'loses ':'gains ')+abs(r)+(abs(r)===1?' minute':' minutes')+' a day. '+(r<0?'Raise':'Lower')+' the bob a little.'
    }
    return 'Slide the bob up for faster, down for slower. Morning will tell.'
   }
   const n=c.slots.filter(v=>v!=null).length
   if(n<3)return n?'The teeth should just reach the next post’s gear.':handWords('Drag a wheel from the drawer onto each empty post.','← → pick a wheel. 1 to 3 put it on a post.')
   if(!d.clockKey)return 'The key is gone. Red curls on the chain. He’s been nosing around the sofa again.'
   if(!c.wound)return handWords('Turn the key.','Press W to turn the key.')
   return handWords('Give the pendulum a push.','Space gives the pendulum a push.')
  }
  function words(){
   const text=guide()
   if(note.textContent!==text)note.textContent=text
  }
  // Every wheel takes its angle from the one below. The mainspring's great
  // wheel turns once while the top wheel turns hundreds of times.
  function angles(){
   const n=driven(c.slots),a=[drive]
   for(let i=1;i<5;i++){
    if(i>n){a[i]=rest[i];continue}
    const w=way(i-1)
    a[i]=w+PI+PI/leaves-(a[i-1]-w)*ratioAt(i-1)+extra[i]
   }
   return a
  }
  const ratioAt=i=>i?wheels[c.slots[i-1]].n/leaves:ratio[0]
  // The damaged stretch comes round to the next pinion a few ticks in.
  function aim(a){
   if(c.slots[1]===3)chip=round(mod(way(2)-a[2]-.17,tau)/tau*43)*tau/43
  }
  function rejoin(change){
   const before=angles()
   change()
   // Join at the nearest leaf so that nothing visibly jumps.
   extra.fill(0)
   for(let i=1;i<=min(4,driven(c.slots));i++){
    const now=angles()[i],leaf=tau/leaves
    extra[i]=round((before[i]-now)/leaf)*leaf
   }
   const after=angles()
   for(let i=1;i<5;i++)rest[i]=after[i]
   aim(after)
   ticks=0
  }
  function seat(id,to){
   const [x,y]=place(id)
   if(c.slots[to]!=null&&c.slots[to]!==id)return refuse(id,x,y,'There’s already a wheel on that post.')
   if(!fits(to,id)){
    api.fx('clack',.6)
    slide.set(id,{x:post(to+1)[0]-cos(way(to+1))*13,y:post(to+1)[1]-sin(way(to+1))*13,at:t+.34,time:.36})
    return say('Too big. It rides up on the next post.')
   }
   rejoin(()=>{c.slots[to]=id})
   slide.set(id,{x,y,at:t,time:.12})
   api.fx('peg',.9);settle=0
   if(c.slots[to]===id&&!reaches(to,id))say('It sits, but there’s a gap to the next post.')
   else until=0
   api.save()
  }
  function refuse(id,x,y,text){
   slide.set(id,{x,y,at:t,time:.26})
   if(text)say(text)
   api.fx('slide',.4)
  }
  function lift(id){
   const at=slot(id)
   if(at<0)return
   if(c.going||swing>.02){halt(s);say('The ticking stops.',3)}
   rejoin(()=>{c.slots[at]=null})
   api.fx('peg',.6);api.save()
  }
  function wind(a){
   if(!d.clockKey)return
   if(a<=0||c.wound>=1)return
   key+=a;c.wound=min(1,c.wound+a/(tau*1.6))
   if(floor(key/(tau/9))>clicks){clicks=floor(key/(tau/9));api.fx('ratchet',.55+c.wound*.5)}
   if(c.wound>=1){api.fx('peg');say(driven(c.slots)<4?'Wound tight.':'Wound tight. Now give the pendulum a push.',3)}
  }
  function release(){
   if(!c.wound||c.going)return
   const n=driven(c.slots)
   if(n===4){api.save();return}
   // Nothing holds the spring back. It runs down as far as the gap.
   spin={at:t,from:drive,time:.9+1.3*c.wound,wound:c.wound,turn:tau*2/(ratio[0]*ratio[1]),n,whirr:0}
   say(c.slots[n]==null&&n<3?'The spring runs down. Nothing turns past the empty post.':'The spring runs down. See where the turning stops.',6)
  }
  function push(a){
   swing=min(.16,abs(a));side=a<0?-1:1;phase=PI/2;ticks=0;lost=false
   if(swing<.03)swing=0
   else if(driven(c.slots)<4||!c.wound)say(c.slots.some(v=>v==null)?'It swings, but nothing keeps it going.':!c.wound?'It swings, but the spring isn’t wound.':'It swings, but one wheel never turns.',4)
  }
  function beat(){
   if(driven(c.slots)<4||!c.wound){if(swing>.05)api.fx('tick',.16);return}
   ticks++
   if(c.slots[1]===3&&ticks>7){
    // The pinion has reached the missing teeth.
    api.fx('clack',.5);lost=true;caught=t;halt(s)
    say('It catches and stops. Look where the teeth meet.',9)
    return
   }
   settle=0
   api.fx(ticks%2?'tick':'tock',.8)
   if(ticks===3&&c.slots[1]!==3)begin(s)
   if(ticks===8&&!d.cuckoo){
    d.cuckoo=true;api.fx('cuckoo',.9)
    say('It’s going. Close the dial and have a look.',9)
    window.Journal?.remember(s,'clock-mended','I got the old cuckoo clock ticking again.')
    api.save()
   }
  }
  function tickOver(dt){
   t+=dt
   if(spin){
    const u=clamp((t-spin.at)/spin.time)
    drive=spin.from+spin.turn*(1-(1-u)**2);c.wound=spin.wound*(1-u)
    if(t>spin.whirr){spin.whirr=t+.045+u*.13;api.fx('ratchet',.32*(1-u)+.08)}
    if(u>=1){drive=spin.from+spin.turn;c.wound=0;spin=null;api.save()}
   }
   if(hand?.kind==='bob'||!swing)return settle=min(1,settle+dt*9)
   // The pull of the spring tops up the swing. Without it, friction wins.
   const live=driven(c.slots)===4&&c.wound&&!lost
   swing+=(live?.115-swing:-swing-.012)*min(1,dt*(live?1.2:lost?1.7:.32))
   if(swing<.012){swing=0;return}
   const before=phase
   phase+=dt*PI*(1.86+c.bob*.012)
   if(floor((phase-.35)/PI)!==floor((before-.35)/PI))beat()
   if(live&&settle<1){
    const next=min(1,settle+dt*9)
    drive+=(next-settle)*(tau/30)/whole
    settle=next
   }else settle=min(1,settle+dt*9)
  }
  function draw(){
   const [px,py]=view.plate,a=angles(),n=driven(c.slots)
   g.imageSmoothingEnabled=false
   g.drawImage(back,0,0)
   g.save();g.translate(px,py)
   const [ex,ey]=posts[4],angle=hand?.kind==='bob'?hand.angle:side*swing*sin(phase)*(s.calm?.6:1)
   // Pencil marks beside the height that earned them.
   const mid=pivot[1]+rod
   for(const [k,v] of Object.entries(c.marks)){
    const y=round(mid-k*gap)
    if(!v){line(g,428,y,433,y+4,'#1f5c44',2);line(g,433,y+4,443,y-6,'#1f5c44',2)}
    else{g.fillStyle='#4a2a2c';g.font='700 12px Cedar';g.textAlign='center';PanelType.draw(g,(v<0?'-':'+')+abs(v),442,y+4,7)}
   }
   g.fillStyle='#b13a1d';g.beginPath();g.moveTo(409,mid-c.bob*gap-5);g.lineTo(417,mid-c.bob*gap);g.lineTo(409,mid-c.bob*gap+5);g.fill()
   // Escape wheel at the top of the train.
   crown(ex,ey,a[4])
   hub(g,ex,ey,a[4],n===4)
   // Each wheel lies just in front of the one it drives.
   for(let i=3;i>0;i--){
    const id=c.slots[i-1]
    if(id==null){empty(...posts[i],hand?.kind==='wheel'&&hand.over===i-1);continue}
    if(slide.has(id)||hand?.id===id){empty(...posts[i]);continue}
    wheel(id,...posts[i],a[i])
   }
   gear(g,...posts[0],first,drive);mainspring()
   g.restore()
   for(let id=0;id<wheels.length;id++){
    if(hand?.id===id)continue
    if(slot(id)>=0&&!slide.has(id))continue
    const [x,y]=place(id)
    const at=slot(id)
    wheel(id,x,y,at>=0?a[at+1]:places[id][2],slide.has(id)?5:0,pick===id)
   }
   g.save();g.translate(px,py);pendulum(angle);g.restore()
   // Point to the catch for a moment. After that it's there to be seen.
   if(t-caught<4&&slot(3)===1){
    const [x,y]=post(2),w=way(2),r=radius(43)
    ring(g,x+cos(w)*r,y+sin(w)*r,19+(s.calm?0:sin(t*6)*1.5),'#fff0b8',2)
   }
   if(hand?.kind==='wheel')wheel(hand.id,hand.x,hand.y,places[hand.id][2],12)
  }
  function wheel(id,x,y,a,up=0,picked=false){
   const w=wheels[id]
   // The chip is wherever that wheel happened to land.
   const turn=w.chip&&slot(id)===1?chip:0
   gear(g,x,y-up*.5,w.n,a+turn,{chip:!!w.chip,lift:up})
   hub(g,x,y-up*.5,a,slot(id)>=0)
   if(picked)ring(g,x,y,radius(w.n)+7,'#ffe9b0',2)
  }
  function empty(x,y,over){
   if(over)ring(g,x,y,21,'#ffe9b0',2)
   ring(g,x,y,15,'#1f0c1099',4);ring(g,x,y+1,15,'#f0b76a55',1)
   disk(g,x+2,y+4,8,'#1b0c1099');disk(g,x,y,8,'#33191a');disk(g,x,y,7,ramp(g,x-6,y-6,x+6,y+6,steel))
   disk(g,x,y,3,'#4a3a40');disk(g,x-2,y-3,1.7,'#fffbe6')
  }
  function crown(x,y,a){
   // Fifteen raked teeth for the anchor to catch one at a time.
   const p=new Path2D(),r=44
   for(let k=0;k<15;k++){
    const u=k*tau/15,w=tau/15
    if(!k)p.moveTo(cos(u)*34,sin(u)*34)
    p.lineTo(cos(u+w*.42)*r,sin(u+w*.42)*r);p.lineTo(cos(u+w*.52)*r,sin(u+w*.52)*r);p.lineTo(cos(u+w*.62)*34,sin(u+w*.62)*34)
   }
   p.closePath()
   for(let k=0;k<4;k++){
    const u=k*tau/4
    p.moveTo(cos(u+.2)*17,sin(u+.2)*17);p.arc(0,0,27,u+.12,u+tau/4-.12);p.arc(0,0,17,u+tau/4-.2,u+.2,true);p.closePath()
   }
   g.save();g.translate(x+3,y+5);g.rotate(a);g.fillStyle='#12080d80';g.fill(p,'evenodd');g.restore()
   g.save();g.translate(x,y);g.rotate(a);g.lineJoin='round';g.strokeStyle='#3b1a18';g.lineWidth=2.4;g.stroke(p)
   const u=cos(-a-2.2)*r,v=sin(-a-2.2)*r
   g.fillStyle=ramp(g,u,v,-u,-v,brass);g.fill(p,'evenodd');g.restore()
  }
  function mainspring(){
   const [x,y]=posts[0]
   // The coil draws in towards the arbor as it winds.
   disk(g,x,y,50,'#3b1a18');disk(g,x,y,48,ramp(g,x-30,y-36,x+30,y+38,['#7a4a2b','#4a271d','#3a1b19']))
   g.strokeStyle='#cdbcae';g.lineWidth=2;g.beginPath()
   const inner=11,outer=44-c.wound*13,turns=3.2+c.wound*2.4
   for(let i=0;i<=90;i++){
    const u=i/90,q=u*turns*tau+key,r=inner+(outer-inner)*u
    if(i)g.lineTo(x+cos(q)*r,y+sin(q)*r);else g.moveTo(x+cos(q)*r,y+sin(q)*r)
   }
   g.stroke()
   ring(g,x,y,47,'#f3bd55',2,2.8,4.9)
   if(!d.clockKey){
    disk(g,x,y,10,'#33191a')
    g.save();g.translate(x,y);g.rotate(.4);box(g,-6,-6,12,12,'#8c7a74');box(g,-6,-6,12,3,'#eadcc6');g.restore()
    return
   }
   g.save();g.translate(x+3,y+7);g.rotate(key);bow('#12080d85',true);g.restore()
   g.save();g.translate(x,y);g.rotate(key);bow(ramp(g,-30,-14,30,16,brass));g.restore()
   disk(g,x,y,7,'#5b2c1f');disk(g,x,y,5.5,'#f3bd55');disk(g,x-1.5,y-1.5,2,'#fff6c5')
  }
  function bow(fill,shade){
   const p=new Path2D('M-7 -7C-14 -21 -42 -24 -45 0C-42 24 -14 21 -7 7L7 7C14 21 42 24 45 0C42 -24 14 -21 7 -7ZM-34 0C-32 -10 -19 -9 -17 0C-19 9 -32 10 -34 0ZM34 0C32 10 19 9 17 0C19 -9 32 -10 34 0Z')
   if(!shade){g.strokeStyle='#3b1a18';g.lineWidth=2.6;g.stroke(p)}
   g.fillStyle=fill;g.fill(p,'evenodd')
  }
  function pendulum(a){
   const [x,y]=pivot,len=drop(hand?.kind==='bob'?hand.bob:c.bob)
   // Anchor, rocking over the escape wheel.
   g.save();g.translate(x,y);g.rotate(-a*1.5)
   const p=new Path2D('M-5 -9L5 -9L11 8L41 29L35 43L30 40L31 32L7 21L-7 21L-31 32L-30 40L-35 43L-41 29L-11 8Z')
   g.save();g.translate(2,5);g.fillStyle='#12080d80';g.fill(p);g.restore()
   g.lineJoin='round';g.strokeStyle='#2c1a20';g.lineWidth=2.6;g.stroke(p)
   g.fillStyle=ramp(g,-20,-10,22,40,steel);g.fill(p);g.restore()
   g.save();g.translate(x,y);g.rotate(-a)
   line(g,3,5,3,rod+top*gap+34,'#12080d70',5)
   line(g,0,0,0,rod+top*gap+30,'#33191a',6);line(g,0,0,0,rod+top*gap+29,'#c9b7a4',3);line(g,-1,0,-1,rod+top*gap+29,'#fff3d6',1)
   disk(g,5,len+7,33,'#12080d75')
   disk(g,0,len,33,'#3b1a18');disk(g,0,len,31,ramp(g,-22,len-26,20,len+28,brass))
   ring(g,0,len,25,'#8d4d2199',1.5);ring(g,0,len,28,'#fff6c5',2,3.3,4.7)
   panel(g,-8,len+29,16,10,3,'#3b1a18');panel(g,-6,len+31,12,7,2,'#c98431')
   g.restore()
   screw(g,x,y,.7,8)
  }
  function bobAt(){
   const len=drop(c.bob),a=side*swing*sin(phase)
   return [view.plate[0]+pivot[0]+sin(a)*len,view.plate[1]+pivot[1]+cos(a)*len]
  }
  el.onpointerdown=e=>{
   if(e.button||hand)return
   e.preventDefault();el.focus({preventScroll:true})
   const [x,y]=local(e),[bx,by]=bobAt()
   pick=-1
   if(hypot(x-bx,y-by)<48){
    hand={kind:'bob',x,y,angle:side*swing*sin(phase),bob:c.bob,from:c.bob,was:swing}
    hand.start=hand.angle;api.fx('click',.4)
   }else{
    const [kx,ky]=post(0)
    if(hypot(x-kx,y-ky)<62){
     if(!d.clockKey)say('Only a bare square arbor. The key fits here.')
     else hand={kind:'key',a:atan2(y-ky,x-kx),moved:0}
    }else{
     // Loose wheels first, then the ones in front on the train.
     const order=[...wheels.keys()].sort((a,b)=>(slot(b)<0)-(slot(a)<0)||slot(a)-slot(b))
     let id=order.find(id=>{const [u,v]=place(id);return hypot(x-u,y-v)<radius(wheels[id].n)*.62})
     id??=order.find(id=>{const [u,v]=place(id);return hypot(x-u,y-v)<radius(wheels[id].n)+6})
     if(id!=null&&!spin){
      const [u,v]=place(id)
      slide.delete(id)
      hand={kind:'wheel',id,x:u,y:v,dx:u-x,dy:v-y,sx:x,sy:y,over:-1,fitted:slot(id)>=0}
      if(!hand.fitted)api.fx('peg',.35)
     }
    }
   }
   if(hand){hand.pointer=e.pointerId;el.setPointerCapture(e.pointerId)}
  }
  function near(x,y){
   let best=-1,d=40
   for(let i=0;i<3;i++){
    const [u,v]=post(i+1),q=hypot(x-u,y-v)
    if(q<d){d=q;best=i}
   }
   return best
  }
  el.onpointermove=e=>{
   if(!hand||hand.pointer!==e.pointerId)return
   const [x,y]=local(e)
   if(hand.kind==='key'){
    const [kx,ky]=post(0)
    if(hypot(x-kx,y-ky)<9)return
    const a=atan2(y-ky,x-kx),q=atan2(sin(a-hand.a),cos(a-hand.a))
    hand.a=a;hand.moved+=abs(q);wind(q)
   }else if(hand.kind==='bob'){
    const [px,py]=[view.plate[0]+pivot[0],view.plate[1]+pivot[1]]
    hand.angle=clamp(hand.start+atan2(x-px,max(80,y-py))-atan2(hand.x-px,max(80,hand.y-py)),-.17,.17)
    // Ignore a little wander, so that a sideways push keeps its height.
    const dy=y-hand.y,pull=Math.sign(dy)*max(0,abs(dy)-13)
    const to=clamp(hand.from-round(pull/11),-top,top)
    if(to!==hand.bob){hand.bob=to;api.fx('ratchet',.5)}
   }else{
    if(hand.fitted){
     if(hypot(x-hand.sx,y-hand.sy)<7)return
     lift(hand.id);hand.fitted=false
    }
    hand.x=x+hand.dx;hand.y=y+hand.dy;hand.over=near(hand.x,hand.y)
   }
  }
  function end(e){
   if(!hand||hand.pointer!==e.pointerId)return
   const h=hand,cancel=e.type!=='pointerup'
   hand=null
   if(h.kind==='key'){
    if(!cancel&&h.moved<.08)wind(tau/6)
    release()
   }else if(h.kind==='bob'){
    if(h.bob!==h.from){moveBob(s,h.bob);api.save()}
    if(c.going)push(abs(h.angle)>.04?h.angle:.1)
    else if(abs(h.angle-h.start)>.02||h.was>.02)push(h.angle)
    else if(!cancel)push(.1)
   }else if(h.fitted){
    // A tap on a fitted wheel leaves it where it is.
   }else{
    const moved=hypot(h.x-h.dx-h.sx,h.y-h.dy-h.sy)
    hand={...h}
    const over=near(h.x,h.y)
    if(!cancel&&over>=0){hand=null;slide.set(h.id,{x:h.x,y:h.y,at:t,time:.1});seat(h.id,over)}
    else{hand=null;refuse(h.id,h.x,h.y);if(moved<6)pick=h.id}
   }
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=end
  function press(e){
   const k=e.key.toLowerCase()
   if(e.altKey||e.metaKey||e.ctrlKey||k==='tab'||k==='escape')return false
   if(e.target instanceof HTMLButtonElement&&(k===' '||k==='enter'))return false
   if(hand)return true
   if(k==='arrowleft'||k==='arrowright'){
    const step=k==='arrowleft'?-1:1
    pick=pick<0?(step>0?0:wheels.length-1):mod(pick+step,wheels.length)
    api.fx('click',.3)
   }else if(['1','2','3'].includes(k)){
    const to=+k-1
    if(e.repeat||spin)return true
    if(pick>=0&&slot(pick)!==to){lift(pick);seat(pick,to)}
    else if(c.slots[to]!=null)lift(c.slots[to])
   }else if(k==='w'){
    if(!d.clockKey)say('The key is missing.')
    else if(!spin){wind(tau/9);clearTimeout(letGo);letGo=setTimeout(release,420)}
   }else if(k===' '){if(!e.repeat)push(.11)}
   else if(k==='arrowup'||k==='arrowdown'){if(moveBob(s,c.bob+(k==='arrowup'?1:-1))){api.fx('ratchet',.5);api.save()}}
   else if(k==='enter')closeDial()
   else return false
   return true
  }
  let letGo
  el.setAttribute('aria-label','Clock movement. Left and right choose a wheel. 1 to 3 put it on a post or take one off. W winds, Space pushes the pendulum, up and down move the bob. Enter closes the dial.')
  shut.onclick=()=>closeDial()
  const watch=new ResizeObserver(size)
  watch.observe(root);size();aim(angles())
  if(seen?.fresh){
   api.save()
   if(!seen.rate)window.Journal?.remember(s,'clock-true','The cuckoo clock kept perfect time overnight.')
  }
  function loop(ms){
   raf=requestAnimationFrame(loop)
   if(!view)return size()
   const dt=last?clamp((ms-last)/1000,0,.06):0;last=ms
   if(document.hidden)return
   tickOver(dt);draw();words()
  }
  raf=requestAnimationFrame(loop);el.focus({preventScroll:true})
  // Read by the play checks to find a wheel or post on the screen.
  const probe=()=>({posts:posts.map((_,i)=>post(i)),wheels:wheels.map((_,i)=>place(i)),bob:bobAt(),W:view.W,H:view.H,wide:view.wide})
  root.probe=probe
  return {key:press,destroy(){
   cancelAnimationFrame(raf);clearTimeout(letGo);watch.disconnect()
   if(spin)c.wound=0
   back.width=back.height=0
   api.save()
  }}
 }
 return {inside,model,state,follow,minutes,setHands,settle,going:s=>!!s.discover.clockwork?.going||(!s.discover.clockwork&&!!s.discover.cuckoo)}
})()
