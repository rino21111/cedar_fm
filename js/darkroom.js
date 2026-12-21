/* A contact strip, developing tray and enlarger at the basement workbench.
   One negative can be printed many times. Working notes never replace
   the paper on the wall or on a sleeve until the new print is made. */
window.Darkroom=(()=>{
 'use strict'
 const W=768,H=512
 const {max,min,round,floor}=Math
 const clamp=(n,lo,hi)=>max(lo,min(hi,n))
 const papers=['Color','Warm tone','Silver'],sizes=[34,80,144]
 const timer=n=>(round(80*2**(n/3))/10)+' s'
 // Keep the selected exposure on the strip, even at the timer's end stops.
 function bands(n){
  const stride=Math.abs(n)<=2?2:1,center=clamp(n,-6+2*stride,6-2*stride)
  return [-2,-1,0,1,2].map(i=>center+i*stride)
 }
 const blank=()=>({stock:0,time:0,strokes:[]})
 const plain=p=>!p.stock&&!p.time&&!p.strokes.length&&!p.layer
 const focus=el=>el.focus({preventScroll:true})
 const pressed=(el,on)=>el.setAttribute('aria-pressed',!!on)
 const activation=e=>['Enter',' '].includes(e.key)&&e.target?.tagName==='BUTTON'&&e.target.id!=='back'
 const reduced=(s,api)=>s.calm||api.reduced||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const position=(el,e)=>{
  const r=el.getBoundingClientRect()
  return [clamp(round(W*(e.clientX-r.left)/max(1,r.width)),0,W-1),clamp(round(H*(e.clientY-r.top)/max(1,r.height)),0,H-1)]
 }

 // Third-stop steps around an eight second contact print. More light on
 // photographic paper produces a darker image. A soft shoulder preserves
 // detail in window light. Both ends of the scale meet the same paper.
 const gain=Array.from({length:193},(_,i)=>2**((i-96)/32))
 function render(film,copy,density,recipe,steps,x0=0,y0=0,x1=W,y1=H){
  const {stock,time}=recipe
  const factor=n=>2**(-n/3)
  const lights=steps?steps.map(factor):null,base=factor(time)
  for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x;x<x1;x++,i++){
   const j=i*4,r=film[j],v=film[j+1],b=film[j+2],l=.29*r+.59*v+.12*b
   const k=gain[density[i]+96]*(lights?lights[floor(x*5/W)]:base)
   let red=r,green=v,blue=b
   if(stock===1){red=min(255,.4*r+.65*l+10);green=.36*v+.61*l+3;blue=.36*b+.44*l+6}
   if(stock===2){red=clamp(l*1.075-6,0,255);green=clamp(l*1.065-5,0,255);blue=min(255,l*1.005+3)}
   const slope=(k-1)/255
   copy[j]=red*k/(1+slope*red)
   copy[j+1]=green*k/(1+slope*green)
   copy[j+2]=blue*k/(1+slope*blue)
   copy[j+3]=255
  }
 }
 // A pass is a single change in exposure, even on phones that report
 // many pointer samples over the same spot. Lift and brush again to build it up.
 function brush(mask,base,radius,a,b,x,y){
  const R=Math.abs(radius),dx=x-a,dy=y-b,len=dx*dx+dy*dy
  const x0=max(0,min(x,a)-R),x1=min(W,max(x,a)+R)
  const y0=max(0,min(y,b)-R),y1=min(H,max(y,b)+R)
  for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
   const u=len?clamp(((px-a)*dx+(py-b)*dy)/len,0,1):0
   const w=1-((px-a-u*dx)**2+(py-b-u*dy)**2)/(R*R)
   if(w<=0)continue
   const i=py*W+px,step=round(w*w*23)
   mask[i]=radius>0?max(mask[i],min(96,base[i]+step)):min(mask[i],max(-96,base[i]-step))
  }
  return [x0,y0,x1,y1]
 }
 // Long sessions can have thousands of brush points. Save their exact
 // exposure instead of replaying all those paths when the player returns.
 // One UTF-16 unit per run, with 7 bits of length and 8 of density.
 function recipe(r,mask){
  const json=JSON.stringify(r)
  if(!r.strokes.length||(!r.layer&&r.strokes.length<=96&&json.length<=18000))return json
  let layer=''
  for(let i=0;i<mask.length;){
   const value=mask[i],start=i++
   while(i<start+127&&mask[i]===value)i++
   layer+=String.fromCharCode((i-start)*256+value+96)
  }
  return JSON.stringify({stock:r.stock,time:r.time,strokes:[],layer})
 }
 function unpackLayer(layer,mask){
  if(typeof layer!=='string'||layer.length>W*H)return false
  let start=0
  for(let i=0;i<layer.length;i++){
   const word=layer.charCodeAt(i),count=word>>8,value=(word&255)-96
   if(!count||count>127||value>96||start+count>W*H)return false
   mask?.fill(value,start,start+count)
   start+=count
  }
  return start===W*H
 }
 function repaint(mask,strokes,layer){
  if(!layer||!unpackLayer(layer,mask))mask.fill(0)
  if(!strokes.length)return
  const last=new Int8Array(mask.length)
  for(const path of strokes){
   last.set(mask)
   for(let i=1;i<path.length;i+=2){
    const k=max(1,i-2)
    brush(mask,last,path[0],path[k],path[k+1],path[i],path[i+1])
   }
  }
 }
 // Recipes live beside each negative, outside the frequently rotated save.
 function readRecipe(data){
  if(!data||data.length>W*H+128)return
  try{
   const r=JSON.parse(data)
   if(!papers[r.stock]||!Number.isInteger(r.stock)||!Number.isInteger(r.time)||Math.abs(r.time)>6)return
   if(!Array.isArray(r.strokes)||r.strokes.length>96)return
   if(r.layer!=null){
    if(r.strokes.length||!unpackLayer(r.layer))return
   }else if(data.length>18000)return
   for(const p of r.strokes){
    if(!Array.isArray(p)||p.length<3||p.length%2!==1||!Number.isInteger(p[0])||!sizes.includes(Math.abs(p[0])))return
    for(let i=1;i<p.length;i++)if(!Number.isInteger(p[i])||p[i]<0||p[i]>=(i%2?W:H))return
   }
   return r
  }catch{}
 }
 // The reference on the wall and the one in a draft sleeve both follow this
 // frame's id. Don't advance its edition until the sheet is safely on disk.
 function printSheet(lab,f,r,encode,mask){
  const paper=f.id+'.paper',settings=f.id+'.settings'
  if(plain(r)){
   lab.erase(paper);lab.erase(settings);delete f.edition
  }else{
   try{
    const url=encode()
    if(!url.startsWith('data:image/')||!lab.stash(paper,url,false)){
     return 'No room for a print. The previous sheet and negative are safe.'
    }
   }catch{
    return 'Couldn’t save the paper. The negative is safe.'
   }
   f.edition=papers[r.stock]
   if(!lab.stash(settings,recipe(r,mask),false))lab.erase(settings)
  }
  lab.erase(f.id+'.work')
 }
 function developAnimation(box,s,api){
  if(reduced(s,api)||!box.animate)return
  // Once the sheet meets the bath, dark areas show first. A short wash
  // travels from the upper corner. No gesture or waiting is required.
  const sheet=box.querySelector('img'),water=box.querySelector('.cf-wash')
  const a=sheet.animate([
   {opacity:0,filter:'sepia(1) contrast(1.6) brightness(2.1)'},
   {opacity:.73,filter:'sepia(.87) contrast(1.35) brightness(1.75)',offset:.37},
   {opacity:.96,filter:'sepia(.34) contrast(1.06) brightness(1.13)',offset:.72},
   {opacity:1,filter:'none'}
  ],{duration:1600,easing:'ease-out'})
  const b=water.animate([
   {opacity:0,transform:'translateX(-75%)'},{opacity:.7,offset:.36},
   {opacity:0,transform:'translateX(70%)'}
  ],{duration:1440,easing:'ease-out'})
  return ()=>{a.cancel();b.cancel()}
 }
 function open(host,s,api,lab){
  const d=s.discover,list=lab.frames(d)
  const root=document.createElement('section')
  root.className='cf-darkroom'
  root.style.setProperty('--cf-bg','url("'+asset('worktop.png')+'")')
  host.append(root)
  const gallery=document.createElement('section')
  gallery.className='cf-album'
  root.append(gallery)
  gallery.innerHTML=`
   <article class="cf-bath">
    <div class="cf-paper"><div class="cf-emulsion"><img draggable="false" alt="Contact print"><i class="cf-wash"></i></div>
    <div class="cf-imprint"><b></b><small></small></div></div>
   </article>
   <section class="cf-roll" aria-label="Contact strip">
    <button data-cf="prev" aria-label="Previous picture">${UI.icon('left')}</button>
    <div class="cf-strip"></div>
    <button data-cf="next" aria-label="Next picture">${UI.icon('right')}</button>
   </section>
   <div class="cf-console" role="group" aria-label="Darkroom">
    <output></output>
    <div class="cf-actions">
     <button data-cf="do" class="cf-red" title="Develop (D)">Develop</button>
     <button data-cf="sleeve" class="cf-red" title="Use for the next record sleeve (S)">For sleeve</button>
     <button data-cf="print" title="Print from the original negative (E)">Enlarger</button>
     <button data-cf="wall" title="Bedroom frame (F)"></button>
     <button data-cf="more" title="Open camera (P)">Camera</button>
     <button data-cf="remove">Discard</button>
    </div>
    <div class="cf-confirm" hidden><p></p><button data-cf="cancel">Cancel</button><button data-cf="yes" class="cf-red"></button></div>
   </div>
   <div class="cf-note" role="status"></div>`
  const $=q=>gallery.querySelector(q),b=k=>$('[data-cf='+k+']')
  const box=$('.cf-emulsion'),img=$('img'),strip=$('.cf-strip'),note=$('.cf-note')
  const actions=$('.cf-actions'),question=$('.cf-confirm')
  let ix=list.length-1,tray,confirm,cancelEffect,drag
  const current=()=>list[ix]
  function center(){
   const item=strip.children[ix]
   if(item)strip.scrollLeft=item.offsetLeft-(strip.clientWidth-item.offsetWidth)/2
  }
  const resize=new ResizeObserver(center)
  resize.observe(strip)
  function contacts(){
   strip.replaceChildren()
   for(const [k,f] of list.entries()){
    const tile=document.createElement('button')
    tile.innerHTML='<img draggable="false" alt=""><span></span>'
    tile.firstChild.src=lab.paper(f)
    tile.lastChild.textContent=String(k+1).padStart(2,'0')
    tile.classList.toggle('cf-unfixed',!f.fixed)
    tile.setAttribute('aria-label',[k+1,lab.roomName(f),f.fixed?'Print':'Negative'].join(' · '))
    tile.onclick=()=>page(k)
    strip.append(tile)
   }
  }
  function reset(){
   confirm=null;question.hidden=true;actions.hidden=false
  }
  function ask(message,label,fn){
   confirm=fn
   question.firstChild.textContent=message
   b('yes').textContent=label
   actions.hidden=true;question.hidden=false;focus(b('cancel'))
  }
  b('cancel').onclick=()=>{reset();focus(b('print'))}
  b('yes').onclick=()=>{const action=confirm;reset();action?.()}
  function paint(message=''){
   cancelEffect?.()
   reset()
   const f=current(),selected=f.id===lab.coverId(),fixed=f.fixed
   const speed=f.shutter===.25?'1/4 s':f.shutter===1?'1 s':''
   const ev=Number.isFinite(f.ev)&&f.ev?((f.ev>0?'+':'')+Number(f.ev.toFixed(1))+' EV'):''
   const caption=[f.time,f.lens&&f.lens+' mm',speed,ev].filter(Boolean)
   img.src=lab.paper(f)||''
   img.alt=lab.roomName(f)
   gallery.classList.toggle('negative',!fixed)
   $('.cf-imprint b').textContent=img.alt
   $('.cf-imprint small').textContent=caption.join(' · ')
   $('output').textContent=(ix+1)+' / '+list.length+'   ·   '+(fixed?f.edition||'Color':'Negative')
   b('prev').disabled=b('next').disabled=list.length===1
   b('do').hidden=!!fixed;b('sleeve').hidden=!fixed;b('wall').hidden=!fixed||!window.Mementos
   b('wall').textContent=window.Mementos?.framed(s,f)?'Unframe':'Frame at home'
   b('sleeve').textContent=selected?'On sleeve':'For sleeve'
   pressed(b('sleeve'),selected)
   note.textContent=message||(lab.temporary?.(f)?'Storage is full. This photo will keep for this visit only.':
    selected?'On the record lathe in the music room.':fixed?'':lab.negatives(d)+' / 6 negatives on the roll')
   for(let i=0;i<list.length;i++){
    const btn=strip.children[i]
    if(i===ix){
     btn.setAttribute('aria-current','true')
     btn.classList.toggle('cf-unfixed',!f.fixed)
     btn.firstChild.src=img.src
     btn.setAttribute('aria-label',[ix+1,img.alt,fixed?'Print':'Negative'].join(' · '))
    }else btn.removeAttribute('aria-current')
   }
   center()
  }
  function page(index){
   if(!list.length){api.close();return}
   ix=(index+list.length)%list.length
   api.fx('page',.7);paint()
  }
  function finish(){
   const f=current()
   lab.loaded.delete(f.id)
   f.fixed=true
   window.Mementos?.printed(s,api,f)
   api.fx('water',.52)
   const saved=api.save()!==false
   paint(!saved?'This print may only keep for this visit.':lab.temporary?.(f)?'':
    f.id===lab.coverId()?'Updated the print on the lathe.':'Print saved in the scrapbook.')
   cancelEffect=developAnimation(box,s,api)
   focus(b('print'))
  }
  img.onpointerdown=e=>{drag=e.clientX;img.setPointerCapture(e.pointerId)}
  img.onpointerup=e=>{if(Math.abs(e.clientX-drag)>44)page(ix+(e.clientX<drag?1:-1))}
  b('next').onclick=()=>page(ix+1)
  b('prev').onclick=()=>page(ix-1)
  b('more').onclick=()=>lab.open(s,api)
  b('do').onclick=()=>{if(!current().fixed)finish()}
  b('print').onclick=()=>{
   cancelEffect?.()
   api.fx('click',.7)
   gallery.hidden=true
   tray=enlarger(root,s,api,lab,current(),(saved,note)=>{
    tray=null;gallery.hidden=false
    if(saved)finish()
    else{paint(note);focus(b('print'))}
   })
  }
  b('wall').onclick=()=>paint(Mementos.frame(s,api,current())?'Framed above the bedroom fan.':'The landscape is back on the wall.')
  b('sleeve').onclick=()=>{
   const f=current(),prev=lab.coverId()
   if(prev===f.id){note.textContent='On the record lathe in the music room.';return}
   const use=()=>{
    const ok=lab.reserveCover(f)
    if(ok)api.fx('page',.64)
    paint(!ok?'Couldn’t save this cover. The print is safe.':lab.temporary?.(f)?
     'On the music room lathe for this visit only.':'Set aside for the record lathe in the music room.')
    focus(b('sleeve'))
   }
   if(prev)ask('Replace the photo on your unfinished sleeve?','Replace',use)
   else use()
  }
  b('remove').onclick=()=>{
   const f=current(),sleeve=f.id===lab.coverId()
   const msg=sleeve?'Remove the unfinished sleeve’s photo and discard this print and negative?':
    f.fixed?'Discard both this print and its negative?':'Discard this negative?'
   ask(msg,'Discard',()=>{
    if(sleeve&&!lab.reserveCover(null)){paint('Unable to clear the sleeve. Photo kept.');return}
    for(const tail of ['','.paper','.work','.settings'])lab.erase(f.id+tail)
    list.splice(ix,1)
    if(d.denPrint===f.id)delete d.denPrint
    window.Mementos?.discarded(s,f)
    ix=max(0,min(ix,list.length-1))
    api.save();contacts();page(ix)
    if(list.length)focus(b('print'))
   })
  }
  contacts();paint()
  return {key(e){
   if(tray)return tray.key(e)
   if(confirm){
    if(e.key==='Escape'){b('cancel').click();return true}
    return false
   }
   if(activation(e))return false
   const k=({ArrowRight:'next',ArrowLeft:'prev',' ':'do',d:'do',p:'more',e:'print',f:'wall',s:'sleeve'})[e.key]
   if(!k||b(k).hidden)return false
   if(!e.repeat)b(k).click()
   return true
  },destroy(){resize.disconnect();cancelEffect?.();tray?.destroy();root.remove()}}
 }
 function enlarger(root,s,api,lab,f,done){
  const panel=document.createElement('section')
  panel.className='cf-tray'
  const button=(name,label,desc='',attrs='')=>'<button data-name="'+name+'" '+attrs+' title="'+desc+'">'+label+'</button>'
  panel.innerHTML=`
   <article class="cf-bath">
    <div class="cf-paper">
     <div class="cf-emulsion">
      <canvas width="768" height="512" tabindex="0" aria-label="Paper. Move the brush with arrows, hold Shift for precision and press Space to expose one spot."></canvas>
      <i class="cf-cursor" hidden></i>
      <div class="cf-compare" hidden><img alt="Current print" draggable="false"><i></i></div>
     </div>
     <div class="cf-imprint"><b></b><small></small></div>
     <div class="cf-wedges" hidden></div>
    </div>
   </article>
   <nav class="cf-console" aria-label="Enlarger controls">
    <div class="cf-timer-bar">
     <div class="cf-dial-knob" role="slider" tabindex="0" aria-label="Exposure time" aria-valuemin="2" aria-valuemax="32">
      <i></i>
     </div>
     <div>${button('less','−','Less light on paper, lighter print (−)','aria-label="Shorter exposure"')}<output></output>${button('more','+','More light on paper, darker print (+)','aria-label="Longer exposure"')}</div>
    </div>
    <div class="cf-switches">
     ${button('stock','Color','Change paper stock (P)')}
     ${button('test','Test strip','Pick an exposure from five bands (T)')}
     ${button('light','Dodge','Hold back light to lighten (D)')}
     ${button('dark','Burn','Add light to darken (B)')}
     ${button('size','Brush','Change brush size (R)')}
     ${button('compare','Compare','Split the print to compare (C)')}
     ${button('undo','Undo','Undo the last change (Z)')}
     ${button('reset','Fresh sheet','Start again from the untouched negative')}
    </div>
    <div class="cf-finish">${button('back','Back','Keep your work for later (Esc)')}${button('commit','Make print','Make this print for the album (M)','class="cf-red" disabled')}</div>
   </nav>
   <div class="cf-note" role="status">Inserting negative…</div>`
  root.append(panel)
  const $=q=>panel.querySelector(q),b=k=>$('[data-name='+k+']')
  const c=$('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  const strip=$('.cf-wedges'),overlay=$('.cf-compare'),cursor=$('.cf-cursor'),note=$('.cf-note'),knob=$('.cf-dial-knob')
  const work=f.id+'.work',settings=f.id+'.settings'
  const saved=readRecipe(lab.read(settings)),draft=readRecipe(lab.read(work))
  let r=draft||saved||blank()
  const mask=new Int8Array(W*H),history=[]
  let film,copy,mode=1,size=1,split=384,testing=false,compare=false
  let active,pass,keyPoint,dial,dialStart,moved=false,closed=false,previewed=false
  const hints=()=>testing?'Choose a band. Longer exposure darkens the paper.':
   compare?'Slide the divider. '+(f.fixed?'Current print':'Contact print')+' on the left.':
    mode>0?'Brush to lighten. Lift and repeat to build up light.':'Brush to darken. Lift and repeat for deeper shadows.'
  const hint=(msg=hints())=>{note.textContent=msg}
  const src=new Image()
  function draw(...area){
   if(!film)return
   render(film,copy.data,mask,r,testing?bands(r.time):null,...area)
   if(area.length){
    const [x,y,x1,y1]=area
    if(x1>x&&y1>y)g.putImageData(copy,0,0,x,y,x1-x,y1-y)
   }else g.putImageData(copy,0,0)
  }
  function labels(){
   b('stock').textContent=papers[r.stock]
   b('stock').dataset.paper=r.stock
   b('size').textContent=['Fine','Medium','Wide'][size]
   b('size').style.setProperty('--diameter',[.42,.68,.93][size]+'em')
   b('size').setAttribute('aria-label',b('size').textContent+' brush')
   const time=timer(r.time)
   $('output').textContent=time
   knob.setAttribute('aria-valuenow',parseFloat(time))
   knob.setAttribute('aria-valuetext',time)
   knob.style.setProperty('--tick',(r.time*22)+'deg')
   b('less').disabled=r.time===-6;b('more').disabled=r.time===6
   b('undo').disabled=!history.length
   b('reset').disabled=plain(r)
   b('commit').disabled=!film||testing
   pressed(b('light'),!compare&&!testing&&mode>0)
   pressed(b('dark'),!compare&&!testing&&mode<0)
   pressed(b('test'),testing);pressed(b('compare'),compare)
   overlay.hidden=!compare;strip.hidden=!testing
   overlay.style.setProperty('--split',split/W*100+'%')
   $('.cf-imprint').hidden=testing
   $('.cf-imprint b').textContent=compare?(f.fixed?'Current print':'Contact print'):lab.roomName(f)
   $('.cf-imprint small').textContent=(compare?'New · ':'')+papers[r.stock]+' · '+time
   panel.classList.toggle('comparing',compare);panel.classList.toggle('testing',testing)
   if(testing)bands(r.time).forEach((t,i)=>{
    const choice=strip.children[i]
    choice.textContent=timer(t)
    pressed(choice,t===r.time)
   })
   cursor.style.width=200*sizes[size]/W+'%'
   cursor.classList.toggle('burn',mode<0)
   if(compare||testing)cursor.hidden=true
   if(film)hint()
  }
  function remember(){
   if(!moved)return true
   if(!lab.stash(work,recipe(r,mask)))return false
   moved=false
   return true
  }
  function change(next){
   history.push(r)
   if(history.length>18)history.shift()
   r=next
   moved=true
  }
  function undo(){
   if(!history.length)return
   stopPass()
   r=history.pop();moved=true
   repaint(mask,r.strokes,r.layer)
   api.fx('click',.52);labels();draw()
  }
  function exposure(n,origin){
   n=clamp(n,-6,6)
   if(n===r.time)return
   stopPass()
   // One turn, one undo, even if the dial passed through many detents.
   if(origin&&history.at(-1)===origin)r=n===origin.time?history.pop():{...r,time:n}
   else change({...r,time:n})
   api.fx('peg',.38)
   labels();draw()
   if(film&&!testing&&!compare)hint('Longer exposure makes a darker print.')
  }
  function choose(i){
   const n=bands(r.time)[i]
   testing=false;keyPoint=null
   if(n===r.time){labels();draw()}
   else exposure(n)
  }
  function mark(x){
   split=clamp(x,5,W-5)
   overlay.style.setProperty('--split',split/W*100+'%')
  }
  function preview(kind){
   stopPass()
   compare=kind==='compare'&&!compare
   testing=kind==='test'&&!testing
   cursor.hidden=true
   if(compare&&!previewed){
    overlay.firstChild.src=lab.paper(f)
    previewed=true
   }
   keyPoint=null;api.fx('page',.46)
   labels();draw()
  }
  function tool(n){
   mode=n;stopPass();testing=compare=false;api.fx('click',.5)
   labels();draw();focus(c)
  }
  function locate(x,y){
   cursor.style.left=x/W*100+'%'
   cursor.style.top=y/H*100+'%'
   cursor.hidden=testing||compare
  }
  function startPass(){
   const path=[mode*sizes[size]]
   pass={base:mask.slice(),path}
   change({...r,strokes:[...r.strokes,path]})
   b('undo').disabled=b('reset').disabled=false
  }
  function brushTo(x,y,end=false){
   if(!pass)return
   const p=pass.path,a=p.at(-2)??x,b=p.length===1?y:p.at(-1)
   if(!end&&p.length>1&&Math.hypot(a-x,b-y)<4)return
   p.push(x,y)
   draw(...brush(mask,pass.base,p[0],a,b,x,y))
  }
  function stopPass(){
   active=null;pass=null
  }
  c.onpointerdown=e=>{
   if(!film||active!=null||e.button!==0)return
   focus(c)
   const [x,y]=position(c,e)
   if(testing){choose(floor(x*5/W));return}
   active=e.pointerId;c.setPointerCapture(active)
   keyPoint=null
   if(compare){mark(x);return}
   locate(x,y);startPass();brushTo(x,y)
  }
  c.onpointermove=e=>{
   const [x,y]=position(c,e)
   if(active===e.pointerId){
    if(compare){mark(x);return}
    brushTo(x,y)
   }
   if(active==null||active===e.pointerId)locate(x,y)
  }
  c.onpointerup=c.onlostpointercapture=c.onpointercancel=e=>{
   if(e.pointerId!==active)return
   if(e.type==='pointerup')brushTo(...position(c,e),true)
   stopPass()
   if(e.pointerType!=='mouse')cursor.hidden=true
  }
  c.onpointerleave=()=>{if(active==null)cursor.hidden=true}
  function turn(e){
   if(dial!==e.pointerId)return
   const rect=knob.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
   if(Math.hypot(x,y)<5)return
   const angle=Math.atan2(x,-y)
   if(Math.abs(angle)>2.78)return
   exposure(round(angle*180/Math.PI/22),dialStart)
  }
  knob.onpointerdown=e=>{
   if(dial!=null||e.button!==0)return
   dialStart=r;dial=e.pointerId;knob.setPointerCapture(dial);turn(e)
  }
  knob.onpointermove=turn
  knob.onpointerup=knob.onpointercancel=knob.onlostpointercapture=e=>{if(dial===e.pointerId)dial=null}
  for(let i=0;i<5;i++){
   const tile=document.createElement('button')
   tile.onclick=()=>{choose(i);focus(c)}
   strip.append(tile)
  }
  b('less').onclick=()=>exposure(r.time-1)
  b('more').onclick=()=>exposure(r.time+1)
  b('light').onclick=()=>tool(1)
  b('dark').onclick=()=>tool(-1)
  b('test').onclick=()=>preview('test')
  b('compare').onclick=()=>preview('compare')
  b('stock').onclick=()=>{
   stopPass()
   change({...r,stock:(r.stock+1)%papers.length})
   api.fx('page',.65);labels();draw()
   if(film&&!testing&&!compare)hint(['Color paper.','Warm paper softens the colors.','Silver paper brings out contrast in black and white.'][r.stock])
  }
  b('size').onclick=()=>{size=(size+1)%sizes.length;tool(mode)}
  b('undo').onclick=undo
  b('reset').onclick=()=>{
   stopPass();testing=compare=false
   change(blank());mask.fill(0);api.fx('page',.67);labels();draw()
  }
  function background(){if(document.hidden)remember()}
  function destroy(){
   if(closed)return
   closed=true
   src.onload=src.onerror=null
   document.removeEventListener('visibilitychange',background)
   window.removeEventListener('pagehide',remember)
   panel.remove()
  }
  document.addEventListener('visibilitychange',background)
  window.addEventListener('pagehide',remember)
  b('back').onclick=()=>{
   const ok=remember()
   destroy()
   done(false,!ok?'Storage full. This work will keep for this visit only.':'')
  }
  b('commit').onclick=()=>{
   if(!film||testing||closed)return
   stopPass()
   const error=printSheet(lab,f,r,()=>c.toDataURL('image/jpeg',.88),mask)
   if(error){hint(error);return}
   destroy();done(true)
  }
  labels()
  src.onerror=()=>hint('Couldn’t open this negative. The print is safe.')
  src.onload=()=>{
   try{
    g.drawImage(src,0,0,W,H)
    film=g.getImageData(0,0,W,H).data
    copy=g.createImageData(W,H)
   }catch{film=null;src.onerror();return}
   repaint(mask,r.strokes,r.layer)
   labels();draw()
   if(draft)hint('Unfinished print. The last sheet is still in your album.')
   else if(f.edition&&!saved)hint('Fresh paper under the original negative. Compare with your last print.')
  }
  src.src=lab.read(f.id)||''
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'){
    if(testing||compare)preview('')
    else b('back').click()
    return true
   }
   if(activation(e))return false
   if(e.target===knob){
    const jump={home:-6,end:6,pageup:r.time+3,pagedown:r.time-3}[k]
    if(jump!=null){exposure(jump);return true}
   }
   const name=({z:'undo',d:'light',b:'dark',c:'compare',r:'size',p:'stock',m:'commit',t:'test','+':'more','=':'more','-':'less'})[k]
   if(name){
    if(!e.repeat||name==='more'||name==='less')b(name).click()
    return true
   }
   const x=Number(k==='arrowright')-Number(k==='arrowleft'),y=Number(k==='arrowdown')-Number(k==='arrowup')
   if(x||y){
    if(e.target===knob){exposure(r.time+x-y);return true}
    if(testing){
     const current=Array.from(strip.children).indexOf(e.target)
     focus(strip.children[clamp((current===-1?2:current)+x+y,0,4)])
     return true
    }
    focus(c)
    if(compare){mark(split+(x+y)*24);return true}
    const [u,v]=keyPoint||[W/2,H/2],step=e.shiftKey?4:24
    keyPoint=[clamp(u+x*step,0,W-1),clamp(v+y*step,0,H-1)]
    locate(...keyPoint)
    return true
   }
   if(e.target===c&&(k===' '||k==='enter')&&film&&!e.repeat&&!testing&&!compare&&active==null){
    keyPoint??=[W/2,H/2]
    locate(...keyPoint);startPass();brushTo(...keyPoint);stopPass()
    return true
   }
   return false
  }
  focus(c)
  return {key,destroy(){
   if(!remember())api.toast('Storage full. This work will keep for this visit only.')
   destroy()
  }}
 }
 return {open,model:{blank,bands,render,brush,repaint,readRecipe,recipe,timer,printSheet}}
})()
