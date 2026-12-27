/* Still photographs of the composed game, including the light and actors at
   shutter time. Store the JPEGs separately from the frequently rotated save.
   An optical print never overwrites the negative. Keep enough headroom for
   the main save even if the browser only allows 5 MB of local storage. */
window.CedarFilm=(()=>{
 'use strict'
 const {max,min}=Math
 const clamp=(x,lo,hi)=>max(lo,min(hi,x))
 const prefix='cedarFM.print.',rollSize=6,albumSize=18
 const memory=new Map(),loaded=new Map()
 function read(id){
  try{return memory.get(id)||localStorage.getItem(prefix+id)}catch{return memory.get(id)}
 }
 function stash(id,url,fallback=true){
  try{
   if(!localStorage.getItem(prefix+'reserve'))localStorage.setItem(prefix+'reserve',' '.repeat(95000))
   localStorage.setItem(prefix+id,url)
   memory.delete(id)
   return true
  }catch{if(fallback)memory.set(id,url);return false}
  finally{try{localStorage.removeItem(prefix+'reserve')}catch{}}
 }
 function erase(id){
  memory.delete(id);loaded.delete(id)
  try{localStorage.removeItem(prefix+id)}catch{}
 }
 const frames=d=>d.frames??=[]
 const negatives=d=>frames(d).filter(f=>!f.fixed).length
 // The game save can lag the JPEG by one write, for example at quota
 // or when another tab finishes the same shot. Its paper is final.
 function recover(f){
  if(f.fixed||!read(f.id+'.paper'))return
  let stock
  try{stock=JSON.parse(read(f.id+'.settings'))?.stock}catch{}
  f.edition=['Color','Warm tone','Silver'][stock]||'Color'
  f.fixed=true
  loaded.delete(f.id)
 }
 const paper=f=>f.edition&&read(f.id+'.paper')||read(f.id)
 function prints(s){
  return frames(s.discover).filter(f=>f.fixed).map(f=>({...f,url:paper(f)})).filter(f=>f.url).reverse()
 }
 function image(f,ready){
  if(!f)return
  if(!loaded.has(f.id)){
   const img=new Image(),src=f.url||paper(f)
   if(!src)return
   img.src=src
   loaded.set(f.id,img)
  }
  const img=loaded.get(f.id)
  if(img.naturalWidth)return img
  if(ready)img.decode().then(()=>{if(loaded.get(f.id)===img)ready()},()=>{})
 }
 function roomName(f){return House.names[f.room]||'Cedar FM'}
 function canTake(d,api){
  if(negatives(d)>=rollSize){api.toast('End of the roll. Develop it at the workbench downstairs.');return false}
  if(frames(d).length>=albumSize){api.toast('The album is full. Make room at the workbench.');return false}
  return true
 }
 const focal=[35,50,85,135],speeds=[0,.25,1]
 const evLabel=v=>(v>0?'+':'')+v
 // A program shutter stops down the lens on a long exposure. The aperture
 // can't quite cancel a change of film speed, especially at the ends of the
 // range. Relative to the Color 400 setting at 1/60 and f/3.2.
 const stocks=[
  {name:'Daylight 100',note:'Bright sun · fine grain',iso:100,aperture:[1.8,6.3,10],
   contrast:1.085,black:6,shoulder:211,white:286,tint:[.99,1,1.026],saturation:1.07,grain:2.7,size:2},
  {name:'Color 400',note:'Open shade · soft highlights',iso:400,aperture:[3.2,10,16],
   contrast:.98,black:7,shoulder:189,white:345,tint:[1.025,1,.965],saturation:1,grain:5.1,size:2},
  {name:'Silver 1600',note:'Low light · grainy B&W',iso:1600,aperture:[4.5,16,22],
   contrast:1.04,black:2,shoulder:205,white:288,tint:[1,1,1],saturation:0,grain:10.5,size:3}
 ]
 function stops({ev,shutter,stock}){
  const emulsion=stocks[stock],f=emulsion.aperture[speeds.indexOf(shutter)]
  return ev+Math.log2((shutter||1/60)*60*(emulsion.iso/400)*(3.2/f)**2)
 }
 // A continuous response through most of the range. The toe runs out of
 // shadow detail and the shoulder compresses bright areas into paper white.
 // The JPEG stores this response once. A second print gets the same grain.
 function scan(pixels,w,h,shot,id){
  const film=stocks[shot.stock],{black,contrast,shoulder,white,saturation,size}=film
  const ev=stops(shot),light=2**(ev/2.2)
  const lut=film.tint.map(tint=>Float32Array.from({length:256},(_,i)=>{
   const x=(i*light*tint-120)*contrast+120
   if(x<=black)return 2
   if(x<46){
    const a=(x-black)/(46-black)
    return 2+44*a*a*(2-a)
   }
   if(x<=shoulder)return x
   const a=min(1,(x-shoulder)/(white-shoulder)),slope=(white-shoulder)/(253-shoulder)
   return shoulder+(253-shoulder)*a*(slope+a*((3-2*slope)+(slope-2)*a))
  }))
  // A latent pattern of grain clumps and finer individual grains. Density
  // controls their visibility. Sparse shadow detail is most vulnerable.
  let seed=5381
  for(let i=0;i<id.length;i++)seed=(Math.imul(seed,33)^id.charCodeAt(i))|0
  if(!seed)seed=17
  function noise(){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
   return seed/2147483648
  }
  const stride=Math.ceil(w/size)+1
  const clumps=Float32Array.from({length:stride*(Math.ceil(h/size)+1)},noise)
  const strength=film.grain*(1+max(0,-ev)*.13)
  for(let y=0,i=0;y<h;y++){
   const row=Math.floor(y/size)*stride,dy=(y%size)/size
   for(let x=0;x<w;x++,i+=4){
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2],l=.3*r+.61*g+.09*b
    const red=lut[0][clamp(Math.round(l+(r-l)*saturation),0,255)]
    const green=lut[1][clamp(Math.round(l+(g-l)*saturation),0,255)]
    const blue=lut[2][clamp(Math.round(l+(b-l)*saturation),0,255)]
    const j=row+Math.floor(x/size),dx=(x%size)/size
    const a=clumps[j]*(1-dx)+clumps[j+1]*dx
    const c=clumps[j+stride]*(1-dx)+clumps[j+stride+1]*dx
    const level=.3*red+.61*green+.09*blue
    const grain=strength*(1.45-.004*level)*min(1,(level-2)/18,(253-level)/31)
      *(1.92*(a+(c-a)*dy)+noise())
    pixels[i]=red+grain;pixels[i+1]=green+grain;pixels[i+2]=blue+grain
   }
  }
 }
 let finder,timer
 function expose(s,api,c,shot,self){
  const d=s.discover,id=Date.now().toString(36)+'-'+frames(d).length
  let data
  try{
   const negative=plate(),image=c.getContext('2d').getImageData(0,0,c.width,c.height)
   scan(image.data,image.width,image.height,shot,id)
   negative.putImageData(image,0,0)
   data=negative.canvas.toDataURL('image/jpeg',.84)
   if(data.length>190000)data=negative.canvas.toDataURL('image/jpeg',.76)
  }catch{}
  if(!data||data==='data:,'){api.toast('This browser couldn’t expose the film.');return}
  const stored=stash(id,data)
  const {lens,ev,shutter}=shot
  frames(d).push({id,room:s.room,time:UI.clock(s.minute),day:s.day,lens,ev,shutter,stock:stocks[shot.stock].name,self,rain:s.rain>.45})
  api.fx('shutter',.9)
  if(api.save()===false||!stored)api.toast('This exposure will keep for this visit only.',3800)
  else if(negatives(d)===rollSize)api.toast('Last shot. Time to develop the roll downstairs.')
  else if(negatives(d)===1)api.toast('I can develop this at the workbench'+(s.room==='basement'?'.':' downstairs.'))
  else if(self)api.toast('The shutter clicks.')
 }
 // The optical viewfinder sees available light. Only the exposed film
 // records the response of the emulsion, after all motion has accumulated.
 function sample(original,g,shot){
  const {x,y,w,h}=shot,c=g.canvas
  g.imageSmoothingEnabled=w>c.width
  g.drawImage(original,x,y,w,h,0,0,c.width,c.height)
 }
 function plate(){
  const c=document.createElement('canvas')
  c.width=768;c.height=512
  return c.getContext('2d')
 }
 // Keep the camera on the tripod for a slow exposure. Accumulate real
 // world frames so only things in motion leave a trail.
 function capture(original,shot,out,done){
  sample(original,out,shot)
  if(!shot.shutter){done();return null}
  const next=plate()
  let elapsed=0,weight=0
  return dt=>{
   if(dt<=0)return false
   sample(original,next,shot)
   // Weight by time on screen, including the initial sample. A skipped
   // paint must not erase the rest of a long exposure.
   dt=min(dt,shot.shutter-elapsed)
   if(!elapsed)weight=dt
   elapsed+=dt;weight+=dt
   out.globalAlpha=dt/weight
   out.drawImage(next.canvas,0,0)
   out.globalAlpha=1
   if(elapsed<shot.shutter)return false
   done();return true
  }
 }
 function cancelTimer(){timer?.mark.remove();timer=null}
 function afterPaint(dt){
  finder?.(dt)
  if(!timer||UI.modal.open)return
  const t=timer
  if(t.bulb){if(t.bulb(t.dt))cancelTimer();return}
  if(t.time>0)return
  t.mark.textContent='●'
  const out=plate()
  t.bulb=capture(t.original,t.shot,out,()=>expose(t.s,t.api,out.canvas,t.shot,true))
  if(!t.bulb)cancelTimer()
 }
 function countdown(s,api,original,shot){
  const mark=document.createElement('div')
  mark.className='cf-countdown'
  mark.textContent='7'
  Object.assign(mark.style,{left:100*shot.x/original.width+'%',top:100*shot.y/original.height+'%',
   width:100*shot.w/original.width+'%',height:100*shot.h/original.height+'%'})
  original.parentElement.append(mark)
  timer={s,api,original,mark,shot,room:s.room,time:7}
  api.fx('click');api.close()
  api.toast('Seven seconds to step into the shot.',1800)
 }
 // Pebbled leather and the shutter release, in the same small pixels as the
 // rest of the house.
 let leather
 function skin(){
  const SceneRaster=window.SceneRaster
  if(leather||!SceneRaster)return leather||{}
  const tile=(w,h,draw)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h
   const g=c.getContext('2d');draw(SceneRaster.pens(g).box)
   return 'url('+c.toDataURL()+')'
  }
  const noise=SceneRaster.pens(null).noise
  const button=down=>box=>{
   const metal=['#4d3829','#7d5b3f','#ab8359','#d8b47c','#f7e2ae'],red=['#7c2419','#a53622','#cb4a2b','#e9683c','#ff9259']
   for(let y=0;y<30;y++)for(let x=0;x<30;x++){
    const u=x-14.5,v=y-14.5,d=Math.hypot(u,v)
    if(d>14.6)continue
    const lit=-(u*.6+v*.8)/d
    if(d>13.4)box(x,y,1,1,'#120d11')
    else if(d>10.4)box(x,y,1,1,metal[clamp(Math.floor((lit*.5+.5)*5),0,4)])
    else if(d>9.2)box(x,y,1,1,'#2b1214')
    else{
     const k=(down?-.5:1)*lit*d/9
     box(x,y,1,1,red[clamp(Math.floor((k*.5+(down?.3:.5))*5),0,4)])
    }
   }
  }
  return leather={
   '--leather':tile(64,64,box=>{
    box(0,0,64,64,'#292328')
    // Uneven grains, each with a lit edge above and a crease below.
    for(let i=0;i<620;i++){
     const x=Math.floor(noise(i*3)*64),y=Math.floor(noise(i*3+1)*64),n=noise(i*3+2)
     for(const a of [x,x-64])for(const b of [y,y-64]){
      box(a,b,n>.6?3:2,2,n>.5?'#332b30':'#2e272c')
      if(n>.3)box(a,b,n>.8?2:1,1,'#403639')
      box(a+1,b+2,n>.6?2:1,1,'#1f191e')
     }
    }
   }),
   '--release':tile(30,30,button(false)),'--released':tile(30,30,button(true))
  }
 }
 function open(s,api){
  const d=s.discover
  if(!d.camera)return
  cancelTimer()
  const original=document.querySelector('#stage canvas')
  api.show('Cedar 35',host=>{
   host.innerHTML=`<section class="cf-view">
    <div class="cf-body">
     <div class="cf-glass"><canvas width="768" height="512" tabindex="0" aria-label="Drag or use arrow keys to frame. Pinch or plus and minus to zoom. F changes film. Space takes a photo. T sets the timer."></canvas>
      <i></i><aside>
       <button class="cf-stock" aria-expanded="false" aria-controls="cf-films" aria-keyshortcuts="F" title="Change film (F)"></button>
      </aside>
      <div id="cf-films" role="group" aria-label="Film stock" hidden>
       ${stocks.map((v,i)=>`<button data-stock="${i}"><b>${v.name}</b><small>${v.note}</small></button>`).join('')}
      </div>
      <div class="cf-spot" role="meter" aria-label="Light at the center of the frame in stops" aria-valuemin="-3" aria-valuemax="3" aria-valuenow="0" title="Light inside the center marks">−<span><u></u></span>+</div>
      <div class="cf-shots"><span aria-hidden="true"></span><output aria-label="Exposed film"></output></div><div class="cf-grid" hidden></div>
     </div>
     <nav aria-label="Camera">
      <div class="cf-knob"><button data-lens="-1" aria-label="Wider lens">−</button><output></output><button data-lens="1" aria-label="Longer lens">+</button></div>
      <div class="cf-knob"><button data-ev="-1" aria-label="Darker">−</button><output></output><button data-ev="1" aria-label="Brighter">+</button></div>
      <button class="cf-speed" title="A slower shutter gathers more light and leaves motion trails."></button>
      <button class="cf-lines" title="Composition grid" aria-pressed="false">Grid</button>
      <button class="cf-timer" title="Take a photo in seven seconds (T)">Timer 7s</button>
      <button class="cf-shoot" aria-label="Take photo" title="Take photo (Space)"></button>
     </nav>
    </div>
   </section>`
   const $=q=>host.querySelector(q),canvas=$('canvas'),g=canvas.getContext('2d'),touch=new Map()
   for(const [k,v] of Object.entries(skin()))$('.cf-body').style.setProperty(k,v)
   $('.cf-shots span').innerHTML='<em></em>'.repeat(rollSize)
   const settings=d.cameraSettings||{}
   let zoom=focal.indexOf(settings.lens),speed=speeds.indexOf(settings.shutter)
   let stock=stocks.findIndex(f=>f.name===settings.stock)
   if(stock<0)stock=1
   if(zoom<0)zoom=0
   if(speed<0)speed=0
   let ev=clamp(Number(settings.ev)||0,-2,2)
   let x=s.p.x/House.width(s.room)*original.width,y=(s.p.y-(Discover.rooms[s.room]?.viewY?.(s)||0)-55)/540*original.height
   let drag,w,h,bulb,shot
   const shutter=$('.cf-shoot'),grid=$('.cf-grid')
   const filmButton=$('.cf-stock'),films=$('#cf-films'),meter=$('.cf-spot')
   const photocell=document.createElement('canvas')
   photocell.width=9;photocell.height=6
   const cell=photocell.getContext('2d',{willReadFrequently:true})
   let elapsed=0,reading,meterOff=false
   function measure(){
    // Spot meter covers only the center brackets. A bright window outside
    // them can still go white, just as a backlit face can fall into shadow.
    elapsed=0
    if(meterOff)return
    const {x,y,w,h}=shot
    let p
    try{
     cell.drawImage(original,x+.42*w,y+.42*h,.16*w,.16*h,0,0,9,6)
     p=cell.getImageData(0,0,9,6).data
    }catch{
     // A blocked canvas read must never trap the player in an open camera.
     meterOff=true;meter.hidden=true;return
    }
    let l=0
    for(let i=0;i<p.length;i+=4)l+=.3*p[i]+.61*p[i+1]+.09*p[i+2]
    const v=stops(shot)+2.2*Math.log2(max(1,l*4/p.length)/118)
    const value=clamp(Math.round(v*4)/4,-3,3)
    if(value===reading)return
    reading=value
    meter.setAttribute('aria-valuenow',value)
    $('.cf-spot u').style.left=(50+value*100/6)+'%'
   }
   function choose(open){
    films.hidden=!open
    filmButton.setAttribute('aria-expanded',open)
    const next=open?filmKeys[stock]:canvas
    next.focus({preventScroll:true})
   }
   filmButton.onclick=()=>{if(!bulb)choose(films.hidden)}
   const filmKeys=stocks.map((_,i)=>$('[data-stock="'+i+'"]'))
   filmKeys.forEach((button,i)=>button.onclick=()=>{
    if(bulb)return
    stock=i;choose(false);adjust()
   })
   function update(){
    const used=negatives(d)
    $('.cf-glass output').textContent=String(used).padStart(2,'0')+' / 06'
    host.querySelectorAll('.cf-shots em').forEach((slot,i)=>slot.classList.toggle('filled',i<used))
    $('[data-lens="-1"]').disabled=zoom===0;$('[data-lens="1"]').disabled=zoom===3
    $('[data-ev="-1"]').disabled=ev<=-2;$('[data-ev="1"]').disabled=ev>=2
    $('.cf-knob output').textContent=focal[zoom]+' mm'
    $('.cf-knob:nth-child(2) output').textContent=evLabel(ev)+' EV'
    $('.cf-speed').textContent=['Instant','1/4 s trail','1 s trail'][speed]
    filmButton.textContent=stocks[stock].name
    filmButton.setAttribute('aria-label','Change film · '+stocks[stock].name)
    filmButton.setAttribute('data-selected',stock)
    filmKeys.forEach((button,i)=>button.setAttribute('aria-pressed',i===stock))
   }
   function frame(){
    if(bulb)return
    h=min(original.height,original.width/1.5)*35/focal[zoom];w=h*1.5
    x=clamp(x,w/2,original.width-w/2);y=clamp(y,h/2,original.height-h/2)
    shot={x:x-w/2,y:y-h/2,w,h,lens:focal[zoom],ev,shutter:speeds[speed],stock}
    sample(original,g,shot)
   }
   function adjust(dz=0,de=0,ds=0){
    if(bulb)return
    zoom=clamp(zoom+dz,0,3);ev=clamp(ev+de*.5,-2,2);speed=(speed+ds)%speeds.length
    d.cameraSettings={lens:focal[zoom],ev,shutter:speeds[speed],stock:stocks[stock].name}
    if(!films.hidden)choose(false)
    api.fx('peg',.52);update();frame();measure()
   }
   for(const b of host.querySelectorAll('[data-lens]'))b.onclick=()=>adjust(+b.dataset.lens)
   for(const b of host.querySelectorAll('[data-ev]'))b.onclick=()=>adjust(0,+b.dataset.ev)
   $('.cf-speed').onclick=()=>adjust(0,0,1)
   $('.cf-lines').onclick=e=>{if(!films.hidden)choose(false);grid.hidden=!grid.hidden;e.currentTarget.setAttribute('aria-pressed',!grid.hidden)}
   function points(){
    const [a,b=a]=touch.values()
    if(!a)return
    return {u:(a.clientX+b.clientX)/2,v:(a.clientY+b.clientY)/2,len:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
   }
   function scaleAt(step,u,v){
    if(!step||zoom+step<0||zoom+step>=focal.length)return false
    const r=canvas.getBoundingClientRect(),shift=w/r.width*(1-focal[zoom]/focal[zoom+step])
    x+=(u-r.left-r.width/2)*shift;y+=(v-r.top-r.height/2)*shift
    adjust(step);return true
   }
   canvas.onpointerdown=e=>{
    if(!films.hidden)choose(false)
    if(!bulb){touch.set(e.pointerId,e);drag=points();canvas.setPointerCapture(e.pointerId)}
   }
   canvas.onpointermove=e=>{
    if(!touch.has(e.pointerId)||bulb)return
    touch.set(e.pointerId,e)
    const p=points(),scale=w/canvas.getBoundingClientRect().width
    x+=(drag.u-p.u)*scale;y+=(drag.v-p.v)*scale
    if(!scaleAt(p.len>drag.len*1.32?1:p.len<drag.len*.76?-1:0,p.u,p.v)){p.len=drag.len;frame()}
    drag=p
   }
   canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{touch.delete(e.pointerId);drag=points()}
   canvas.onwheel=e=>{e.preventDefault();if(!bulb)scaleAt(e.deltaY>0?-1:1,e.clientX,e.clientY)}
   function shoot(){
    if(bulb||!canTake(d,api))return
    if(!films.hidden)choose(false)
    touch.clear()
    const frozen=shot
    if(frozen.shutter){api.fx('click');$('.cf-body').setAttribute('aria-busy','true')}
    bulb=capture(original,frozen,g,()=>{
     expose(s,api,canvas,frozen,false)
     $('.cf-body').removeAttribute('aria-busy');update()
     if(!api.reduced)canvas.animate?.([{opacity:.1},{opacity:1}],{duration:260})
    })
   }
   function timed(){if(!bulb&&canTake(d,api))countdown(s,api,original,shot)}
   $('.cf-timer').onclick=timed;shutter.onclick=shoot
   update();frame();measure();canvas.focus({preventScroll:true})
   finder=dt=>{
    if(!bulb){sample(original,g,shot);elapsed+=dt;if(elapsed>=.14)measure()}
    else if(bulb(dt))bulb=null
   }
   return {key(e){
    if(['Enter',' '].includes(e.key)&&e.target?.tagName==='BUTTON'&&e.target.id!=='back')return false
    if(e.key==='f'&&!bulb){if(!e.repeat)choose(films.hidden);return true}
    if(!films.hidden){
     if(e.key==='Escape'){choose(false);return true}
     if(/^[123]$/.test(e.key)){filmKeys[+e.key-1].onclick();return true}
     if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      const i=filmKeys.indexOf(e.target)
      filmKeys[((i<0?stock:i)+(e.key==='ArrowUp'?2:1))%3].focus()
      return true
     }
    }
    if(e.key.startsWith('Arrow')&&!bulb){
     const step=w*(e.shiftKey ? .008 : .052)
     x+=step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
     y+=step*((e.key==='ArrowDown')-(e.key==='ArrowUp'));frame()
    }else if(['+','='].includes(e.key))adjust(1)
    else if(e.key==='-')adjust(-1)
    else if(e.key==='t'){if(!e.repeat)timed()}
    else if([' ','Enter','p'].includes(e.key)){if(!e.repeat)shoot()}
    else return false
    return true
   },destroy(){finder=null}}
  })
 }
 function gallery(s,api){
  const d=s.discover
  if(!frames(d).length)return open(s,api)
  d.frames.forEach(recover)
  function reserveCover(f){
   const previous=d.cutDraft,draft={...previous}
   if(draft.print!==f?.id){
    draft.jacket={stock:draft.jacket?.stock||0,x:.5,y:.5,zoom:1}
    draft.print=f?.id||null
   }
   d.cutDraft=draft
   if(api.save()===false){d.cutDraft=previous;return false}
   return true
  }
  api.show('Darkroom',root=>Darkroom.open(root,s,api,{frames,read,paper,stash,erase,loaded,roomName,negatives,open,image,temporary:f=>memory.has(f.id),reserveCover,coverId:()=>d.cutDraft?.print||null}))
 }
 Discover.add({
  tick(s,v,api,dt){
   if(!timer||UI.modal.open)return
   if(timer.room!==s.room){cancelTimer();return}
   timer.dt=dt
   if(timer.time<=0)return
   const count=Math.ceil(timer.time)
   timer.time-=dt
   if(count!==Math.ceil(timer.time)&&timer.time>0){
    timer.mark.textContent=Math.ceil(timer.time)
    if(timer.time<3)api.fx('peg',.68)
   }
  },
  enter(s,api,from){
   cancelTimer()
   const d=s.discover
   if(from!==null)return
   // Retire only the old display choices. Negatives, paper editions,
   // the bedroom frame and the summit postcard still belong to the player.
   delete d.pinnedFrame
   if(d.peakCard)delete d.peakCard.pin
   if(d.frames){
    d.frames=d.frames.filter(f=>read(f.id))
    for(const frame of d.frames){delete frame.pinned;recover(frame)}
   }
  },
  items(s,A){
   if(s.room!=='basement')return
   const d=s.discover
   if(!d.camera)A('camera','Pick up camera',189,191,47,38,217,320,'up')
   else if(d.frames?.length)A('filmStrip',negatives(d)?'Develop film':'Darkroom',190,183,50,28,217,320,'up')
  },
  use(id,s,api){
   if(id==='filmStrip'){gallery(s,api);return true}
   if(id!=='camera'||s.discover.camera)return false
   s.discover.camera=true
   api.hold('reach',.45);api.fx('tape');api.save()
   return true
  }
 })
 return {open,gallery,prints,image,roomName,afterPaint,model:{scan},get watching(){return !!finder},get framing(){return !!(finder||timer)}}
})()
