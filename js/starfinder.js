window.StarFinder=(()=>{
 'use strict'
 const {max,min,abs,round,floor,hypot}=Math
 const {width:W,wrap,delta,progress,full,direction,bearings}=SkyAtlas
 const clamp=(x,a,b)=>max(a,min(x,b))
 function open(host,s,api,station){
  const d=s.discover
  const root=document.createElement('div')
  root.className='sf'
  root.innerHTML=`
   <div class="sf-glass">
    <canvas class="sf-view" tabindex="0" role="application"></canvas>
    <div class="sf-caption" aria-live="polite" aria-atomic="true"></div>
    <div class="sf-mount">
     <button data-sf="zoom" title="Magnification (+ / −)"></button>
     <div class="sf-circle" title="Drag to turn the telescope" aria-hidden="true"><div></div></div>
     <button data-sf="hint">Hint</button>
    </div>
   </div>
   <div class="sf-tray">
    <div class="sf-paper">
     <div class="sf-index">
      <button data-sf="prev" aria-label="Previous chart">${UI.icon('left')}</button>
      <span></span>
      <button data-sf="next" aria-label="Next chart">${UI.icon('right')}</button>
     </div>
     <div class="sf-drawing"><canvas width="364" height="272" aria-hidden="true"></canvas></div>
     <div class="sf-body">
      <div class="sf-name"></div>
      <div class="sf-read"></div>
      <div class="sf-clue"></div>
     </div>
    </div>
   </div>`
  host.append(root)
  const $=sel=>root.querySelector(sel),btn=k=>$('[data-sf='+k+']')
  const glass=$('.sf-view'),g=glass.getContext('2d'),paper=$('.sf-drawing canvas').getContext('2d')
  const caption=$('.sf-caption'),dial=$('.sf-circle'),scale=dial.firstElementChild
  const render=StarGlass.build(api.art('summit-stars'))
  const model=SkyAtlas.field(station.charts())
  model.notes=d.skyNotes
  const order=()=>Object.values(model.groups)
  const known=c=>!!d.skyNotes[c.id]
  const partial=order().find(c=>!known(c)&&progress(d,c))
  let active=partial||(s.look?.lights&&!d.skyNotes.northlight&&model.groups.northlight)||
    order().find(c=>!known(c))||model.groups[d.lastChart]||order()[0]
  const view={x:wrap(active.x),y:0,k:1,z:1}
  let w,h,unit,base,z=1,drag,pinch,aim,speed=0,raf,tick=0,lastDraw=0
  let update=true,until=0,status='',melody,beatOff=0,unlocked=false
  const pointers=new Map()
  const done=()=>known(active)
  const clientScale=()=>view.k/unit
  const xy=p=>({x:glass.width/2+delta(p.x,view.x)*view.k,y:glass.height/2+(p.y-view.y)*view.k})
  const contains=(p,pad=0)=>{
   const q=xy(p)
   return q.x>=pad&&q.y>=pad&&q.x<glass.width-pad&&q.y<glass.height-pad
  }
  const tabs=()=>order().findIndex(c=>c.id===active.id)
  function place(x,y){
   const half=glass.height/(2*view.k)
   view.x=wrap(x)
   view.y=clamp(y,half,max(half,464-half))
   update=true
  }
  function resize(){
   const r=glass.getBoundingClientRect()
   if(!r.width||!r.height)return
   const init=!w
   w=r.width;h=r.height
   // Keep one star easy to tap even in a narrow, portrait eyepiece.
   unit=clamp(min(820/h,1470/w),.5,window.devicePixelRatio>=1.75?1.65:1)
   glass.width=round(w*unit);glass.height=round(h*unit)
   base=min(glass.width/348,glass.height/446)
   base=max(base,glass.width/1540,glass.height/674)
   view.k=z*base
   place(view.x,init||z===1?glass.height/(2*view.k):view.y)
   pointers.clear();drag=pinch=aim=null;speed=0
   updateZoom()
  }
  function moveTo(x,y){
   speed=0
   if(api.reduced){place(x,y);return}
   aim={x,y}
  }
  function updateZoom(){
   btn('zoom').textContent=(round(z*10)/10)+'×'
   btn('zoom').setAttribute('aria-label','Magnification '+btn('zoom').textContent+'. '+(z>1.05?'Zoom out':'Zoom in'))
  }
  function zoom(value,x=w/2,y=h/2){
   const before=clientScale()
   z=view.z=clamp(value,1,2.35)
   view.k=z*base
   const change=1/before-1/clientScale()
   aim=null;speed=0
   place(view.x+(x-w/2)*change,view.y+(y-h/2)*change)
   updateZoom()
  }
  function magnify(amount=z>1.05?1:1.9){
   const point=model.focus||model.lead||model.anchor||model.played
   const center=point&&contains(point)&&amount>1
   if(center){
    const p=xy(point)
    zoom(amount,p.x/unit,p.y/unit)
   }else zoom(amount)
  }
  // The brass circle moves with the tube. The markings are bearings,
  // not a pointer to the stars on the current chart.
  const tickWidth=()=>clamp(dial.clientWidth/18,12,31)
  const ticks=Array.from({length:29},()=>{
   const i=document.createElement('span')
   scale.append(i);return i
  })
  function circle(){
   const first=floor(view.x/40)-14
   const interval=tickWidth()
   for(const [j,item] of ticks.entries()){
    const n=first+j,oct=n%8===0
    const value=oct?bearings[wrap(n*40)/320]:''
    if(item.textContent!==value)item.textContent=value
    const kind=oct?'major':n%4===0?'mid':''
    if(item.className!==kind)item.className=kind
   }
   scale.style.setProperty('--tick',interval+'px')
   scale.style.transform='translateX('+round((first-view.x/40-.5)*interval)+'px)'
  }
  function say(message,ms=2300){
   status=message;until=performance.now()+ms;update=true
  }
  function captionText(now){
   if(now<until)return status
   if(aim||pinch)return ''
   const visible=active.stars.filter(p=>contains(p,9))
   if(!visible.length||(!model.anchor&&visible.length<active.stars.length&&z===1&&visible.length<2)){
    const dx=delta(active.x,view.x)
    if(abs(dx)*view.k<glass.width*.32&&z>1)return handWords('Drag '+(view.y>active.y?'down':'up')+' to tilt the view',(view.y>active.y?'↑':'↓')+' to tilt the view')
    const to=direction(active.x)
    return dx<0?handWords('Drag right toward '+to+'  ›','← toward '+to):handWords('‹  Drag left toward '+to,'→ toward '+to)
   }
   if(done()){
    if(unlocked)return 'New chart · Northlight'
    if(visible.some(p=>p.companion)&&z>1.5){
     const star=visible.find(p=>p.companion)
     return star.name+' and '+star.companion
    }
    return model.played?'':handWords('Tap a star to play it','Space plays the nearest star')
   }
   if(model.lead)return 'Look for the ring'
   if(!model.bits)return model.anchor?handWords('Tap another star in the pattern','Arrows to the next star · Space to pick it'):handWords('Pan the sky · Tap two matching stars','Arrows pan the sky · Space picks a star')
   if(!visible.some(p=>!(model.bits>>p.index&1)))return z>1?'Zoom out to see more':handWords('Drag to see the rest of the shape','Arrows show the rest of the shape')
   return ''
  }
  function refresh(){
   model.active=active
   const bits=model.bits=progress(d,active)
   const matched=active.stars.filter((p,i)=>bits>>i&1).length
   const lead=model.lead?.index
   StarGlass.chart(paper,active,bits,lead)
   const index=tabs()+1,total=order().length
   $('.sf-index span').textContent='Chart '+String(index).padStart(2,'0')+' / '+String(total).padStart(2,'0')
   $('.sf-name').textContent=active.name
   $('.sf-read').textContent=direction(active.x)+'  ·  '+(done()?'Found':matched+' / '+active.stars.length+' stars')
   $('.sf-clue').textContent=done()?active.fact:active.clue
   $('.sf-paper').classList.toggle('found',done())
   const p=model.focus
   const location=p?' Aimed at '+direction(p.x)+', '+(p.tint>0?'warm':p.tint<0?'blue':'white')+' star.':''
   glass.setAttribute('aria-label',active.name+'. '+$('.sf-read').textContent+'. '+$('.sf-clue').textContent+
    ' Arrow keys move between stars, Space marks one. Page Up and Page Down turn the chart.'+
    (done()?' Enter for the transmitter.':' H for a hint.')+location)
   btn('hint').textContent=done()?'To radio':'Hint'
   btn('hint').title=done()?'Cue '+active.title+' on the transmitter (Enter)':'Show one star (H)'
   btn('hint').classList.toggle('radio',done())
   update=true
  }
  function stopTune(){melody=model.beat=null}
  function select(step){
   const list=order()
   active=list[(tabs()+step+list.length)%list.length]
   model.anchor=model.lead=model.focus=model.miss=model.spot=null
   aim=null;speed=0;until=0;unlocked=false;model.played=null;stopTune()
   if(z>1)zoom(1)
   api.fx('page',.57)
   refresh()
  }
  function hint(){
   if(done()){station.radio(active);return}
   if(model.anchor?.id!==active.id)model.anchor=null
   model.lead=active.stars.find(p=>p!==model.anchor&&!(model.bits>>p.index&1))
   model.focus=model.lead;model.spot=null;until=0
   if(z>1)zoom(1)
   moveTo(active.x,active.y);api.fx('click',.44)
   refresh()
  }
  function choose(p){
   if(!p)return
   const now=performance.now()
   const a=model.anchor,wasHidden=!model.groups.northlight
   // A familiar pair can be recognised while leafing through a
   // different card. Never interrupt work already inked on a plate.
   if(!model.bits&&a&&p.id&&p.id===a.id&&p!==a&&p.id!==active.id&&!known(p)){
    active=model.groups[p.id];model.lead=null
    api.fx('page',.57)
   }
   const result=SkyAtlas.mark(d,active,a,p)
   model.anchor=result.anchor
   model.miss=null
   until=0
   model.played=null
   if(result.kind==='miss'){
    model.miss={a:a||p,b:p,until:now+420}
    say(a?'No match · Try a new pair':'Outside this pattern',1250)
    api.fx('click',.26)
   }else if(result.kind==='anchor'){
    api.note(74,.16,'bell')
   }else if(result.kind==='play'){
    if(p.id===active.id){
     model.played=p
     if(p.name)say(p.name+(p.companion&&z>1.5?' and '+p.companion:''),1800)
     stopTune();model.beat=p;beatOff=now+240;api.note(p.note,.54,'bell')
    }else if(p.name&&(!p.id||known(p)))say(p.name)
   }else if(result.kind!=='clear'){
    if(result.kind==='found'){
     const list=station.charts()
     unlocked=wasHidden&&list.some(c=>c.id==='northlight')
     if(list.some(c=>c.id==='northlight'))d.northlight=true
     if(unlocked){
      Object.assign(model,SkyAtlas.field(list))
      active=model.groups[active.id]
      model.focus=model.spot=null
     }
     if(order().every(known))model.shower=now+460
     const times=station.phrase(active)
     melody={i:0,start:now+330,times}
     say('“'+active.title+'”  ·  Ready for 94.7 FM',times.at(-1)+925)
    }
    if(result.kind==='matched'){
     model.played=p
     if(p.name)say(a&&a.name?a.name+' · '+p.name:p.name,1460)
    }
    if(a)api.note(a.note,.32,'bell')
    api.note(p.note,.48,'bell')
    api.save()
   }
   if(p===model.lead||result.kind==='found'||(model.lead&&progress(d,active)>>model.lead.index&1))model.lead=null
   refresh()
  }
  function locate(e){
   const r=glass.getBoundingClientRect()
   return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  function hit(q,touch){
   const k=clientScale()
   return SkyAtlas.nearest(model.points,view.x+(q.x-w/2)/k,view.y+(q.y-h/2)/k,
     min(33,max(13,(touch?24:16)/k)))
  }
  function pin(){
   const [a,b]=pointers.values()
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:max(10,hypot(b.x-a.x,b.y-a.y))}
  }
  function down(e){
   if(e.button!==0||pointers.size>=2)return
   const q=locate(e)
   glass.focus({preventScroll:true})
   glass.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,q)
   model.focus=model.spot=null
   speed=0;aim=null
   if(pointers.size>1){pinch=pin();drag=null;return}
   drag={...q,last:q,at:e.timeStamp,moved:false}
  }
  function move(e){
   const q=locate(e)
   if(!pointers.has(e.pointerId)){
    if(e.pointerType==='mouse'){
     model.spot=hit(q,false)
     glass.style.cursor=model.spot?'pointer':'grab'
    }
    return
   }
   pointers.set(e.pointerId,q)
   if(pinch){
    const a=pin()
    zoom(z*a.d/pinch.d,a.x,a.y)
    place(view.x+(pinch.x-a.x)/clientScale(),view.y+(pinch.y-a.y)/clientScale())
    pinch=a;return
   }
   if(!drag)return
   if(hypot(q.x-drag.x,q.y-drag.y)>6)drag.moved=true
   if(!drag.moved)return
   model.played=null
   const dx=(drag.last.x-q.x)/clientScale()
   const dt=max(9,e.timeStamp-drag.at)
   place(view.x+dx,view.y+(drag.last.y-q.y)/clientScale())
   speed=clamp(.36*speed+.64*dx/dt,-1.32,1.32)
   drag.last=q;drag.at=e.timeStamp
   glass.style.cursor='grabbing'
  }
  function up(e){
   if(!pointers.has(e.pointerId))return
   pointers.delete(e.pointerId);pinch=null
   const q=locate(e)
   if(e.type!=='pointerup'||!drag||api.reduced||e.timeStamp-drag.at>80)speed=0
   if(e.type==='pointerup'&&drag&&!drag.moved&&hypot(q.x-drag.x,q.y-drag.y)<9&&q.x>0&&q.x<w&&q.y>0&&q.y<h){
    choose(hit(q,e.pointerType!=='mouse'))
   }
   drag=null;glass.style.cursor='grab'
  }
  glass.onpointerdown=down;glass.onpointermove=move
  glass.onpointerup=glass.onpointercancel=glass.onlostpointercapture=up
  glass.onpointerleave=()=>{model.spot=null}
  glass.onwheel=e=>{
   e.preventDefault()
   if(pointers.size)return
   const p=locate(e)
   if(abs(e.deltaX)>abs(e.deltaY)){place(view.x+e.deltaX/clientScale(),view.y);return}
   zoom(z*Math.exp(-e.deltaY*(e.deltaMode?.05:.0025)),p.x,p.y)
  }
  let turning
  dial.onpointerdown=e=>{
   if(turning||e.button!==0)return
   dial.setPointerCapture(e.pointerId)
   speed=0;aim=model.focus=null
   turning={id:e.pointerId,x:e.clientX,origin:view.x}
  }
  dial.onpointermove=e=>{
   if(e.pointerId===turning?.id)place(turning.origin+(turning.x-e.clientX)*40/tickWidth(),view.y)
  }
  dial.onpointerup=dial.onpointercancel=dial.onlostpointercapture=e=>{
   if(e.pointerId!==turning?.id)return
   if(e.type==='pointerup'&&abs(e.clientX-turning.x)<6){
    const r=dial.getBoundingClientRect()
    const target=turning.origin+(e.clientX-r.left-r.width*.5)*40/tickWidth()
    moveTo(round(target/40)*40,view.y)
    api.fx('click',.34)
   }
   turning=null
  }
  function step(dx,dy){
   const origin=model.focus||view
   let next,score=Infinity
   for(const p of model.points){
    const x=delta(p.x,origin.x),y=p.y-origin.y
    const along=x*dx+y*dy,side=abs(x*dy-y*dx)
    if(along<8||side>along*1.9)continue
    const cost=along+side*2.1
    if(cost<score){score=cost;next=p}
   }
   if(!next)return
   model.focus=next;model.spot=null
   if(!contains(next,38))moveTo(next.x,next.y)
   refresh()
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(e.target instanceof HTMLButtonElement&&[' ','enter'].includes(k))return false
   if(k.startsWith('arrow')){
    if(e.target!==glass)glass.focus({preventScroll:true})
    step(Number(k==='arrowright')-Number(k==='arrowleft'),Number(k==='arrowdown')-Number(k==='arrowup'))
   }else if(['pageup','pagedown','[',']','h','-','+','=',' ','enter'].includes(k)){
    if(e.repeat)return true
    if(k==='pageup'||k==='[')select(-1)
    else if(k==='pagedown'||k===']')select(1)
    else if(k==='h'&&!done())hint()
    else if(k==='-'||k==='+'||k==='=')magnify(z+(k==='-'?-.35:.35))
    else if(k==='enter'&&done())station.radio(active)
    else if(k===' '||k==='enter'){
     const p=model.focus||SkyAtlas.nearest(model.points,view.x,view.y,100)
     if(p&&contains(p)){model.focus=p;choose(p)}
    }
   }else return false
   return true
  }
  for(const [id,fn] of Object.entries({next:()=>select(1),prev:()=>select(-1),hint,zoom:magnify})){
   btn(id).onclick=e=>{
    if(e.detail)glass.focus({preventScroll:true})
    fn()
   }
  }
  function draw(now){
   const dt=min(48,now-tick);tick=now
   if(aim){
    const dx=delta(aim.x,view.x)
    if(abs(dx)<.6){place(aim.x,aim.y);aim=null}
    else place(view.x+dx*(1-Math.exp(-dt/100)),aim.y)
   }else if(!drag&&abs(speed)>.005){
    speed*=Math.exp(-dt/145)
    place(view.x+speed*dt,view.y)
   }
   if(melody&&now>melody.start+melody.times[melody.i]+550)stopTune()
   if(melody&&now>=melody.start+melody.times[melody.i]){
    const star=active.stars[melody.i++]
    model.beat=star;beatOff=now+213
    api.note(star.note,.46,'bell')
    if(melody.i===active.stars.length)melody=null
   }
   if(model.beat&&now>beatOff)model.beat=null
   if(now-lastDraw>=32||update){
    if(update){circle();update=false}
    const msg=captionText(now)
    if(msg!==caption.textContent)caption.textContent=msg
    render(g,view,model,now,api.reduced)
    lastDraw=now
   }
   raf=requestAnimationFrame(draw)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(glass);resize();refresh();glass.focus({preventScroll:true})
  draw(performance.now())
  return {key,destroy(){observer.disconnect();cancelAnimationFrame(raf)}}
 }
 return {open}
})()
