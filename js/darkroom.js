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

 // Restore unfinished sheets saved by the earlier brush-based enlarger.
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
  if(!r.version&&plain(r)){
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
   if(!lab.stash(settings,r.version?JSON.stringify(r):recipe(r,mask),false))lab.erase(settings)
  }
  lab.erase(f.id+'.work');if(r.version)lab.erase(f.id+'.bench')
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
     <button data-cf="do" class="cf-red" title="Develop (D)">Quick print</button>
     <button data-cf="sleeve" class="cf-red" title="Use for the next record sleeve (S)">For sleeve</button>
     <button data-cf="print" title="Print from the original negative (E)">Print by hand</button>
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
   const caption=[f.stock,f.time,f.lens&&f.lens+' mm',speed,ev].filter(Boolean)
   let record
   try{record=JSON.parse(lab.read(f.id+'.settings'))}catch{}
   const log=record?.version===2&&Number.isFinite(record.age)?
    [timer(record.time),['Normal','Soft','Hard'][record.grade],record.temp+'°C',record.age.toFixed(1)+' s in developer'].join(' · '):''
   img.src=lab.paper(f)||''
   img.alt=lab.roomName(f)
   gallery.classList.toggle('negative',!fixed)
   $('.cf-imprint b').textContent=img.alt
   $('.cf-imprint small').textContent=caption.join(' · ')
   $('output').textContent=(ix+1)+' / '+list.length+'   ·   '+(fixed?f.edition||'Color':'Negative')
   b('prev').disabled=b('next').disabled=list.length===1
   b('print').textContent=lab.read(f.id+'.bench')||lab.read(f.id+'.work')?'Resume print':'Print by hand'
   b('do').hidden=!!fixed;b('sleeve').hidden=!fixed;b('wall').hidden=!fixed||!window.Mementos
   b('wall').textContent=window.Mementos?.framed(s,f)?'Unframe':'Frame at home'
   b('sleeve').textContent=selected?'On sleeve':'For sleeve'
   pressed(b('sleeve'),selected)
   note.textContent=message||(lab.temporary?.(f)?'Storage is full. This photo will keep for this visit only.':
    selected?'On the record lathe in the music room.':fixed?log:lab.negatives(d)+' / 6 negatives on the roll')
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
  function finish(quick=false){
   const f=current()
   lab.loaded.delete(f.id)
   f.fixed=true
   window.Mementos?.printed(s,api,f)
   api.fx('water',.52)
   const saved=api.save()!==false
   paint(!saved?'This print may only keep for this visit.':lab.temporary?.(f)?'':
    f.id===lab.coverId()?'Updated the print on the lathe.':'Print saved in the scrapbook.')
   if(quick)cancelEffect=developAnimation(box,s,api)
   focus(b('print'))
  }
  img.onpointerdown=e=>{drag=e.clientX;img.setPointerCapture(e.pointerId)}
  img.onpointerup=e=>{if(Math.abs(e.clientX-drag)>44)page(ix+(e.clientX<drag?1:-1))}
  b('next').onclick=()=>page(ix+1)
  b('prev').onclick=()=>page(ix-1)
  b('more').onclick=()=>lab.open(s,api)
  b('do').onclick=()=>{if(!current().fixed)finish(true)}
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
    for(const tail of ['','.paper','.work','.settings','.bench'])lab.erase(f.id+tail)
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
 // One sheet at a time on the easel. A finished sheet is still a proof
 // until the player explicitly puts it in the album.
 function enlarger(root,s,api,lab,f,done){
  const P=window.PhotoPaper,art=window.WetBench
  const work=f.id+'.bench',prefs=f.id+'.settings'
  const paused=P.read(lab.read(work)),legacy=!paused&&readRecipe(lab.read(f.id+'.work'))
  const saved=readRecipe(lab.read(prefs))
  const grade=['Normal','Soft','Hard']
  const names={setup:'Enlarger',select:'Test strip',expose:'Exposure',burn:'Latent image',developer:'Developer',stop:'Stop bath',fixer:'Fixer',view:'Daylight'}
  const speeds=[18,20,22,24]
  const live=['expose','developer','stop','fixer']
  const wet=['developer','stop','fixer']
  const isWet=()=>wet.includes(r.stage),running=()=>live.includes(r.stage)
  const panel=document.createElement('section')
  panel.className='cf-tray cf-lab'
  const button=(key,label,title='',cls='')=>'<button type="button" data-name="'+key+'" title="'+title+'" class="'+cls+'">'+label+'</button>'
  panel.innerHTML=`
   <div class="cf-station">
    <div class="cf-surface">
     <canvas class="cf-hardware" width="464" height="332" aria-hidden="true"></canvas>
     <div class="cf-window">
      <canvas class="cf-sheet" width="768" height="512" tabindex="0" aria-label="Photographic paper"></canvas>
      <div class="cf-compare" hidden><img draggable="false" alt="Earlier print"><i></i></div>
     </div>
     <canvas class="cf-tools" width="464" height="332" aria-hidden="true"></canvas>
    </div>
    <div class="cf-wedges" hidden>${[0,1,2,3,4].map(i=>button(i,'')).join('')}</div>
   </div>
   <nav class="cf-console" aria-label="Printing bench">
    <div class="cf-head"><b></b>${button('help','?','Bench notes and pause (?)')}</div>
    <div class="cf-controls"></div>
    <div class="cf-guide" hidden><p></p>${button('resume','Continue','','cf-red')}</div>
   </nav>
   <div class="cf-note" role="status">Loading negative…</div>`
  root.append(panel)
  const $=q=>panel.querySelector(q),b=k=>$('[data-name="'+k+'"]')
  const c=$('.cf-sheet'),g=c.getContext('2d',{willReadFrequently:true}),src=new Image()
  const plate=$('.cf-hardware').getContext('2d'),surface=$('.cf-surface'),tools=$('.cf-tools').getContext('2d')
  const controls=$('.cf-controls'),guide=$('.cf-guide'),strip=$('.cf-wedges'),overlay=$('.cf-compare'),note=$('.cf-note')
  const copy=g.createImageData(W,H),calm=reduced(s,api)
  let r=paused||P.fresh(),legacyMap,film,latent,load,negative,reference,legacyProof
  let touch,point,prev,held=false,loupe=false,split=384,aim=0,arrow=0,knob,compare=false
  let last=0,delta=0,raf=0,clock=0,lastPaint=0,lastSave=0,lastSplash=0,closed=false,changed=false
  let waiting=false,warning=false,started=0,contact=0
  const time=()=>P.seconds(r.time),steps=()=>bands(r.time)
  const proof=()=>reference||r
  const viewing=()=>r.stage==='view'||!!reference||legacyProof
  const testing=()=>viewing()&&proof().test
  const short=t=>t.toFixed(1)+' s'
  const hint=t=>{note.textContent=t}
  const setAttr=(el,t)=>el.setAttribute('aria-label',t)
  const showHelp=()=>!guide.hidden
  const action=(k,t)=>button(k,t,'','cf-red')
  const pair=(...items)=>'<div class="cf-switches">'+items.join('')+'</div>'
  const back=button('back','Back','Return to contact strip (Esc)')
  const clockFace=()=>'<div class="cf-readout"><small></small><output></output></div>'
  const selector=()=>button('size',['Small','Medium','Wide'][r.size],'Tool diameter (R)')
  const inactive=()=>closed||!film||waiting||showHelp()
  const prior=()=>{
   try{
    const a=JSON.parse(lab.read(prefs))
    return a?.version===2&&papers[a.stock]&&grade[a.grade]&&Number.isInteger(a.time)&&Math.abs(a.time)<=6&&speeds.includes(a.temp)?a:saved
   }catch{return saved}
  }
  const repeat=(r,ref)=>{
   r.stock=ref.stock;r.time=ref.time;r.grade=ref.grade||0;r.temp=ref.temp||20
  }
  if(!paused){
   const ref=legacy||prior()
   if(ref)repeat(r,ref)
   if(f.stock==='Silver 1600'&&!ref)r.stock=2
  }
  if(r.strip&&(!P.read(JSON.stringify(r.strip))||r.strip.stage!=='view'||!r.strip.test))delete r.strip
  function remember(){
   if(!changed||closed||!film||legacyProof)return true
   const ok=lab.stash(work,JSON.stringify(r))
   warning=!ok
   changed=false
   if(!ok)hint('Storage full. This sheet will keep for this visit only.')
   return ok
  }
  function destroy(){
   if(closed)return
   clearTimeout(contact);closed=true
   src.onload=src.onerror=null
   cancelAnimationFrame(raf)
   document.removeEventListener('visibilitychange',background)
   window.removeEventListener('pagehide',background)
   window.removeEventListener('blur',background)
   document.removeEventListener('keyup',up)
   panel.remove()
  }
  function leave(){
   remember();destroy()
   done(false,warning?'Storage full. This sheet will keep for this visit only.':'')
  }
  function background(e){
   if(e.type==='visibilitychange'&&!document.hidden)return
   release();last=0
   if(running()&&film&&!showHelp())pause()
   remember()
  }
  function pause(){
   release()
   waiting=true;guide.hidden=false;controls.hidden=true
   strip.hidden=true
   $('.cf-guide p').textContent=manual()
   b('help').textContent='×'
   focus(b('resume'));last=0
  }
  function resume(){
   waiting=false;guide.hidden=true;controls.hidden=false
   b('help').textContent='?';strip.hidden=!testing()
   focus(c);last=0
  }
  function manual(){
   if(testing())return 'Five prints of one detail. Find the time that holds both light and shade. Tap it to set the timer for a full sheet. Changing paper or contrast changes the result.'
   if(viewing())return 'Inspect in white light. A pale print with good blacks may need more exposure. Weak, uneven blacks often mean a short or still bath. Keep only the print you like. Your negative stays intact.'
   switch(r.stage){
    case 'setup':case 'select':
     return 'The easel shows the inverted projection. Try a test strip over an important detail. Longer exposure darkens the print. Soft contrast keeps more intermediate tones. Hard separates them. After exposure, rock the developer and watch for blacks to settle.'
    case 'expose':return r.test?'The card steps across five copies of your crop. Each receives a different dose. Process this strip just as you would the print.':
     'Shade a spot to lighten it. Covering half the time cuts roughly one stop. Keep the card moving for soft edges. Leave the paper alone for an even exposure. Use arrows to aim and hold Space to shade.'
    case 'burn':return r.test?'Choose the developer temperature and transfer the strip. Keep that temperature for your full sheet to judge the result.':'The image is still invisible. Hold over the negative to let extra light through a hole in the card. A second full exposure here adds one stop. Keep moving to soften the edge. Use arrows and Space, or go straight to developer.'
    case 'developer':return 'Rock gently from side to side. Fresh solution needs to reach every edge. At 20°C allow about 10 to 14 seconds. Warm developer works faster. Wait for the darkest tones to settle. Lingering too long fogs the whites.'
    case 'stop':return 'The acid bath arrests development. Rock the tray so it reaches the whole sheet. Transfer to fixer when the bath has taken effect.'
    case 'fixer':return 'Fixer clears the remaining light-sensitive salts. The milky veil lifts as you rock. After fixing, the sheet is rinsed and brought into daylight.'
   }
  }
  function advice(){
   if(legacyProof&&!compare)return 'Unfinished sheet from the old enlarger. Keep it or start fresh from the negative.'
   if(compare)return 'Previous print on the left. Drag the divider to compare.'
   const b=proof().bath
   if(b.age*P.rate(proof().temp)>19)return 'The paper has begun to fog. Move to stop sooner for clear whites.'
   const lo=min(...b.dev),hi=max(...b.dev)
   if(hi<4.8)return 'Weak blacks. Give the developer longer to work.'
   if(lo<4.6&&hi-lo>1)return 'Uneven development. Rock gently from edge to edge.'
   if(lo<4.25)return 'The bath was very still. Fresh developer helps the shadows fill in.'
   if(testing())return 'Tap the exposure you like to set the timer for your sheet.'
   if(!r.dodge&&!r.burn)return 'Hold the print to inspect the grain. A longer exposure makes a darker print.'
   return 'Hold the print for a closer look. Keep the card moving to soften its edges.'
  }
  function updateReadout(){
   const out=$('.cf-readout output')
   if(!out)return
   const label=$('.cf-readout small')
   let value='',text=''
   if(r.stage==='expose'){
    const end=r.test?P.seconds(steps()[4]):time()
    text=r.test?'Strip ×4':r.dodge>0?'Dodge '+short(r.dodge):'Light left';value=short(max(0,end-r.elapsed))
   }else if(r.stage==='burn'){text='Burn';value='+'+short(r.burn)}
   else if(isWet()){
    text=r.stage==='developer'?r.temp+'°C':r.stage==='stop'&&r.bath.stop>=1?'Stopped':'Bath'
    value=short(r.elapsed)
   }
   if(label.textContent!==text)label.textContent=text
   if(out.textContent!==value)out.textContent=value
  }
  function labels(){
   const dial=$('.cf-dial-knob')
   if(!dial)return
   dial.setAttribute('aria-valuenow',r.time);dial.setAttribute('aria-valuetext',timer(r.time))
   dial.style.setProperty('--tick',r.time*22+'deg')
   $('.cf-timer-bar output').textContent=timer(r.time)
   b('less').disabled=r.time<=-6;b('more').disabled=r.time>=6
   b('stock').textContent=papers[r.stock];b('stock').dataset.paper=r.stock
   b('grade').textContent=grade[r.grade]
   setAttr(b('stock'),papers[r.stock]+' paper')
   setAttr(b('grade'),grade[r.grade]+' contrast')
  }
  function mark(x){
   split=clamp(x,5,W-5)
   overlay.style.setProperty('--split',split/W*100+'%')
  }
  function hardware(){
   const stage=isWet()?r.stage:'easel'
   panel.dataset.phase=viewing()?'view':r.stage
   panel.classList.toggle('wet',isWet())
   panel.classList.toggle('testing',!!testing())
   panel.classList.toggle('comparing',compare)
   surface.style.transform=''
   if(!viewing())art.draw(plate,stage)
   else plate.clearRect(0,0,464,332)
   tools.clearRect(0,0,464,332)
  }
  function knobs(){
   return `<div class="cf-timer-bar">
    <div class="cf-dial-knob" tabindex="0" role="slider" aria-label="Exposure in thirds of a stop" aria-valuemin="-6" aria-valuemax="6"><i></i></div>
    <div>${button('less','−','Shorter exposure (−)')}<output></output>${button('more','+','Longer exposure (+)')}</div></div>
    ${pair(button('stock','','Paper (P)'),button('grade','','Contrast filter (G)'))}`
  }
  function log(sheet){
   const record=[papers[sheet.stock]+' · '+grade[sheet.grade],sheet.test?'Test strip':'Exposure '+timer(sheet.time)]
   if(sheet.dodge)record.push('Dodge '+short(sheet.dodge))
   if(sheet.burn)record.push('Burn '+short(sheet.burn))
   if(sheet.bath)record.push(sheet.temp+'°C · '+short(sheet.bath.age))
   return '<div class="cf-log">'+record.map(t=>'<span>'+t+'</span>').join('')+'</div>'
  }
  function layout(){
   hardware()
   overlay.hidden=!compare
   strip.hidden=!testing()
   let title=names[r.stage],body='',msg='',aria=''
   if(viewing()){
    const v=proof()
    title=testing()?'Test strip':legacyProof?'Saved proof':'Daylight'
    msg=advice()
    aria=testing()?'Pick a test time':'Hold to inspect the grain'
    body=log(v)
    if(testing()){
     bands(v.time).forEach((t,i)=>{
      b(i).textContent=timer(t);pressed(b(i),t===r.time)
     })
     body+=pair(back,button('again','Easel'))
    }else{
     if(f.fixed)body+=button('compare','Compare','Compare with the album (C)')
     body+=pair(back,button('again','Reprint'))+action('commit','Keep print')
    }
   }else switch(r.stage){
    case 'setup':case 'select':{
     const selecting=r.stage==='select'
     body=knobs()
     if(selecting){
      body+=pair(button('setup','Cancel'),action('start','Expose strip'))
      aria=msg='Drag the band over a detail to test. All five times use this same crop.'
     }else{
      body+=pair(back,button('test','Test strip','Choose a detail to test (T)'))
      if(r.strip)body+=button('reference','Last strip')
      body+=action('start','Expose sheet')
      msg='Longer exposure darkens the print. Hold on the negative to start with a dodge.'
      aria='Projected negative. Hold to start under the dodge card.'
     }
     break
    }
    case 'expose':
     body=clockFace()+(r.test?'':selector())+button('reset','Fresh sheet')
     aria=msg=r.test?'Stepping the card across five exposures.':'Hold to dodge. Move the card to soften the edge, or let the light through.'
     break
    case 'burn':
     title=r.test?'Strip exposed':'Burn in'
     body=(r.test?'':clockFace()+selector())+button('temp','Developer · '+r.temp+'°C','Change bath temperature')
       +pair(back,button('reset','Fresh sheet'))+action('develop','To developer')
     aria=msg=r.test?'Ready for the developer. Rock the tray from side to side.':'Hold to darken a detail, or go straight to the developer.'
     break
    case 'developer':
     body=clockFace()+pair(button('left','◀','Tilt left'),button('right','▶','Tilt right'))+action('stop','To stop bath')
     aria=msg='Rock the tray left and right. Move to stop when the shadows settle.'
     break
    case 'stop':
     body=clockFace()+pair(button('left','◀','Tilt left'),button('right','▶','Tilt right'))+action('fix','To fixer')
     aria=msg='The stop bath arrests development. Transfer to fixer.'
     break
    case 'fixer':
     body=clockFace()+pair(button('left','◀','Tilt left'),button('right','▶','Tilt right'))
     aria=msg='Rock to clear the milky veil. The print will rinse and dry.'
   }
   controls.innerHTML=body
   $('.cf-head b').textContent=title
   setAttr(c,aria)
   if(b('size'))b('size').style.setProperty('--diameter',[.43,.68,.96][r.size]+'em')
   if(b('compare'))pressed(b('compare'),compare)
   if(b('fix'))b('fix').disabled=r.bath.stop<1
   if(b('stop'))b('stop').disabled=r.bath.age<1
   if(b('left')){setAttr(b('left'),'Tilt left');setAttr(b('right'),'Tilt right')}
   labels();updateReadout()
   hint(msg)
   if($('.cf-dial-knob'))dialEvents($('.cf-dial-knob'))
   draw();focus(c)
  }
  function projected(){
   negative=g.createImageData(W,H)
   for(let i=0;i<film.length;i+=4){
    const k=255-.29*film[i]-.59*film[i+1]-.12*film[i+2]
    negative.data[i]=32+.86*k
    negative.data[i+1]=12+.54*k
    negative.data[i+2]=13+.29*k
    negative.data[i+3]=255
   }
  }
  function prepare(v){
   latent=P.coat(film,v,v.test?null:P.replay(v),v.test?bands(v.time):null,f.stock)
   load=P.demand(latent)
  }
  function draw(){
   if(!film)return
   if(legacyProof)g.putImageData(copy,0,0)
   else if(viewing()||isWet()){
    const sheet=proof()
    P.emerge(latent,copy.data,sheet.bath,sheet.temp)
    g.putImageData(copy,0,0)
   }else g.putImageData(negative,0,0)
   overlayArt()
  }
  function overlayArt(){
   const t=tools
   if(isWet()){
    const z=r.bath
    if(!calm){
     surface.style.transform='perspective(1100px) rotateY('+(-z.tilt*6)+'deg) rotateZ('+(z.tilt*.68)+'deg)'
     art.ripple(t,r.stage,z.tilt,min(1,Math.abs(z.flow)+z.travel*.7),clock)
    }
    return
   }
   t.clearRect(0,0,464,332)
   if(viewing())return
   const rect=(x,y,w,h,col)=>{t.fillStyle=col;t.fillRect(round(x),round(y),round(w),round(h))}
   t.save();t.beginPath();t.rect(40,38,384,256);t.clip();t.translate(40,38)
   if(r.stage==='select'){
    const a=round((r.x-77)/2)
    rect(0,0,a,256,'#1d0919aa');rect(a+77,0,384-a-77,256,'#1d0919aa')
    for(const x of [a,a+76]){
     rect(x,0,1,256,'#ffe28d');rect(x-3,116,7,24,'#40171b');rect(x-2,117,5,21,'#fbc078')
    }
   }else if(r.test&&r.stage==='expose'){
    const times=steps().map(P.seconds)
    const edge=round(384*times.filter(n=>n<=r.elapsed).length/5)
    rect(0,0,edge,256,'#29131b')
    for(let i=0;i<5;i++){
     const x=round(i*384/5)
     if(x>=edge)t.drawImage(c,r.x-77,0,154,H,x,0,77,256)
     rect(x,0,1,256,'#31151d')
    }
    rect(edge-2,0,2,256,'#ce8b52')
   }else if(r.stage==='burn'&&r.test)rect(0,0,384,256,'#f5904d')
   else if(r.stage==='burn'||r.stage==='expose'||r.stage==='setup'&&held){
    const burn=r.stage==='burn'
    const disk=(x,y,radius,color)=>{
     t.fillStyle=color
     for(let i=-radius;i<=radius;i++){
      const dx=round(Math.sqrt(radius*radius-i*i))
      t.fillRect(x-dx,y+i,2*dx+1,1)
     }
    }
    if(burn)rect(0,0,384,256,'#290d18a3')
    if(point){
     const x=round(point[0]/2),y=round(point[1]/2),a=round(P.radii[r.size]/2)
     if(burn){
      disk(x,y,a+1,'#4c231d');disk(x,y,a,'#ffa94e')
      t.globalCompositeOperation='destination-out'
      disk(x,y,a-1,'#fff');t.globalCompositeOperation='source-over'
      if(!held)disk(x,y,a-1,'#340c1561')
     }else{
      if(!held)t.globalAlpha=.55
      disk(x+1,y+2,a+1,'#1a0d15ad')
      for(let i=0;i<258-y;i++){
       const u=x+floor(.36*i)
       rect(u-1,y+i,4,1,'#341b1b');rect(u,y+i,2,1,'#bd815a');rect(u,y+i,1,1,'#f6cc80')
      }
      disk(x,y,a,'#1a1015');disk(x,y-1,a-1,'#b76d49')
      disk(x,y,a-1,'#3a1e21');disk(x,y,a-3,'#2b191e')
      disk(x,y,3,'#160f18');disk(x,y-1,2,'#d0915e');rect(x-1,y-2,2,1,'#ffe098')
     }
    }
   }
   t.restore()
  }
  function transition(next){
   release();point=null;r.stage=next;r.elapsed=0
   changed=true;waiting=false
   if(next==='developer'){
    r.bath=P.bath()
    prepare(r)
   }
   if(next==='view')r.bath.fix=1
   last=0;delta=0;lastPaint=0;started=performance.now()
   layout()
   if(isWet()||next==='view'){
    api.fx(isWet()?'water':'page',.44)
    if(!calm)surface.animate?.([{transform:'translateY(-3%) rotate(-1deg)',opacity:.68},{transform:'none',opacity:1}],{duration:310,easing:'ease-out'})
   }
   remember()
  }
  function step(dt){
   if(r.stage==='expose'){
    const stop=r.test?P.seconds(steps()[4]):time()
    const tick=min(stop-r.elapsed,dt*(r.test?4:1))
    if(!r.test&&held&&point)shade(tick,-1)
    const old=r.elapsed
    r.elapsed+=tick
    if(r.elapsed>=stop-1e-6){
     api.fx('click',.65)
     transition('burn')
    }else if(floor(old)!==floor(r.elapsed)&&!r.test)api.fx('peg',.09)
   }else if(r.stage==='burn'&&held&&point&&r.burn<32){
    shade(min(dt,32-r.burn),1)
    if(r.burn>=32){release();hint('The lamp has reached its limit.')}
   }else if(isWet()){
    const z=r.bath
    r.elapsed=min(180,r.elapsed+dt)
    P.bathe(z,dt,arrow||aim,r.stage,r.temp,load)
    if(r.stage==='developer'){
     if(z.age>=1&&b('stop').disabled)b('stop').disabled=false
     if(z.age>=60){transition('stop');return}
    }else if(r.stage==='stop'){
     if(z.stop>=1&&b('fix').disabled)b('fix').disabled=false
    }else if(z.fix>=1){transition('view');return}
    if(Math.abs(z.flow)>.41&&clock-lastSplash>1.2){api.fx('water',.16);lastSplash=clock}
   }
   changed=true
  }
  function shade(dt,sign){
   P.pass(r,dt,sign*P.radii[r.size],...prev,...point)
   prev=point
  }
  // Fixed time steps let repeated pointer coordinates carry dose, and
  // prevent a high-refresh phone from using up the bath faster.
  function animate(now){
   if(closed)return
   raf=requestAnimationFrame(animate)
   if(inactive()||document.hidden){last=0;return}
   const dt=last?clamp((now-last)/1000,0,.24):0
   last=now;clock+=dt
   if(running()||r.stage==='burn'&&held){
    delta+=dt
    while(delta>=1/30){
     delta-=1/30
     step(1/30)
    }
    if(isWet()){
     if(clock-lastPaint>1/12){draw();lastPaint=clock}
     else overlayArt()
    }
    updateReadout()
    if(clock-lastSave>3){remember();lastSave=clock}
   }
  }
  function fresh(){
   const next=P.fresh()
   repeat(next,r)
   next.size=r.size;next.x=r.x
   if(r.test&&r.stage==='view'){
    const {strip,...sample}=r
    next.strip=sample
   }else if(r.strip)next.strip=r.strip
   r=next;reference=null;compare=false;legacyProof=false;latent=load=null
   transition('setup')
  }
  function choose(i){
   const ref=proof(),tick=bands(ref.time)[i]
   if(tick==null)return
   repeat(r,ref)
   if(reference){r.x=ref.x}
   fresh()
   r.time=tick;labels();changed=true;remember()
   hint('Timer set to '+timer(tick)+'. Hold the card over an area to lighten it.')
   api.fx('peg',.5)
  }
  function setTime(value){
   r.time=clamp(value,-6,6);changed=true;labels()
  }
  function dialEvents(dial){
   const stop=()=>{knob=null}
   dial.onpointerdown=e=>{
    knob={x:e.clientX,y:e.clientY,start:r.time};dial.setPointerCapture(e.pointerId)
   }
   dial.onpointermove=e=>{
    if(!knob)return
    const old=r.time
    setTime(knob.start+round((e.clientX-knob.x+knob.y-e.clientY)/10))
    if(old!==r.time)api.fx('peg',.45)
   }
   dial.onpointercancel=dial.onpointerup=dial.onlostpointercapture=stop
  }
  function commit(){
   if(!viewing()||testing())return
   const summary=legacyProof?legacy:{version:2,stock:r.stock,time:r.time,grade:r.grade,temp:r.temp,
    age:r.bath.age,dodge:r.dodge,burn:r.burn}
   const error=printSheet(lab,f,summary,()=>{
    const url=c.toDataURL('image/jpeg',.89)
    return url.length>180000?c.toDataURL('image/jpeg',.81):url
   },legacyMap)
   if(error){hint(error);return}
   destroy();done(true)
  }
  function act(k){
   if(k==='help'||k==='resume'){if(showHelp())resume();else if(film)pause();return}
   if(k==='back'){leave();return}
   if((k==='reset'||k==='again'||k==='commit')&&performance.now()-started<350)return
   if(inactive())return
   api.fx('click',.44)
   if(k==='more'||k==='less')setTime(r.time+(k==='more'?1:-1))
   if(k==='stock'||k==='grade'){
    r[k]=(r[k]+1)%3;labels();changed=true
    hint(k==='stock'?['Neutral color paper.','Warm silver with softer whites.','Cool silver with a deeper black.'][r.stock]:
     ['Normal contrast.','Soft contrast holds more in shadows and bright skies.','Hard contrast separates similar tones.'][r.grade])
   }
   if(k==='temp'){
    r.temp=speeds[(speeds.indexOf(r.temp)+1)%speeds.length]
    b(k).textContent='Developer · '+r.temp+'°C';changed=true
    hint(r.temp===20?'Standard bath. Allow about 10 to 14 seconds.':r.temp>20?'Warm developer. Watch for an earlier change.':'Cool developer. Give the shadows more time.')
   }
   if(k==='size'){
    r.size=(r.size+1)%3;changed=true
    b(k).textContent=['Small','Medium','Wide'][r.size]
    b(k).style.setProperty('--diameter',[.43,.68,.96][r.size]+'em')
    overlayArt();focus(c)
   }
   if(k==='test')transition('select')
   if(k==='setup')transition('setup')
   if(k==='start'){r.test=r.stage==='select';transition('expose')}
   if(k==='develop')transition('developer')
   if(k==='stop')transition('stop')
   if(k==='fix')transition('fixer')
   if(k==='again'||k==='reset')fresh()
   if(k==='reference'){reference=r.strip;prepare(reference);layout()}
   if(k==='compare'){
    compare=!compare
    if(compare){overlay.firstChild.src=lab.paper(f);mark(384)}
    overlay.hidden=!compare;panel.classList.toggle('comparing',compare)
    pressed(b(k),compare);hint(advice());focus(c)
   }
   if(k==='commit')commit()
   if(testing()&&/^[0-4]$/.test(k))choose(+k)
  }
  panel.onclick=e=>{
   const key=e.target.closest('button')?.dataset.name
   if(key!=null)act(key)
  }
  function inspect(p){
   const [x,y]=p
   if(compare){mark(x);return}
   c.style.transformOrigin=(100*x/W)+'% '+(100*y/H)+'%'
   c.style.transform='scale(2.45)'
   loupe=true
  }
  function release(){
   clearTimeout(contact);held=false;touch=null;arrow=aim=0
   if(loupe){loupe=false;c.style.transform=''}
   if(film&&!closed)overlayArt()
  }
  function locate(p){
   point=p
   if(isWet())aim=clamp((p[0]-384)/300,-1,1)
   if(r.stage==='select'){r.x=clamp(p[0],77,691);changed=true}
   if(viewing()&&!testing()&&held)inspect(p)
   overlayArt()
  }
  const win=$('.cf-window')
  win.onpointerdown=e=>{
   if(inactive()||touch!=null)return
   const p=position(win,e)
   if(testing()){choose(floor(p[0]*5/W));return}
   touch=e.pointerId;held=true;prev=p
   win.setPointerCapture(touch);locate(p)
   // Short exposures can be started with the wand already in position.
   if(r.stage==='setup'&&!viewing()){
    contact=setTimeout(()=>{
     if(!held||inactive())return
     const here=point,id=touch
     api.fx('click',.56);transition('expose')
     touch=id;held=true;prev=here;locate(here)
    },380)
   }
   focus(c)
  }
  win.onpointermove=e=>{
   if(inactive())return
   if(touch===e.pointerId||touch==null&&['burn','expose'].includes(r.stage)&&!held&&e.pointerType==='mouse')locate(position(win,e))
  }
  win.onpointerup=win.onpointercancel=win.onlostpointercapture=e=>{
   if(e.pointerId===touch){point=null;release()}
  }
  win.onpointerleave=()=>{if(!held&&point){point=null;overlayArt()}}
  controls.onpointerdown=e=>{
   const k=e.target.dataset.name
   if(k==='left'||k==='right'){
    e.target.setPointerCapture(e.pointerId)
    aim=k==='left'?-1:1
   }
  }
  controls.onpointerup=controls.onpointercancel=controls.onlostpointercapture=()=>{aim=0}
  function up(e){
   if(e.key===' '&&touch==null){held=false;overlayArt()}
   if(e.key.startsWith('Arrow'))arrow=0
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'){
    if(showHelp())resume()
    else if(compare)act('compare')
    else if(reference)fresh()
    else leave()
    return true
   }
   if(activation(e))return false
   if(k==='?'||k==='h'){if(!e.repeat)act('help');return true}
   if(inactive())return false
   const x=Number(k==='arrowright')-Number(k==='arrowleft'),y=Number(k==='arrowdown')-Number(k==='arrowup')
   if(x||y){
    if(isWet())arrow=x||y
    else if(testing()){
     const i=Array.from(strip.children).indexOf(e.target)
     focus(strip.children[clamp((i===-1?2:i)+x+y,0,4)])
    }else if(!viewing()&&(r.stage==='setup'||e.target===$('.cf-dial-knob')))setTime(r.time+x-y)
    else if(compare)mark(split+(x+y)*24)
    else{
     const [u,v]=point||[r.stage==='select'?r.x:384,256],step=e.shiftKey?5:24
     focus(c);locate([clamp(u+x*step,0,W-1),clamp(v+y*step,0,H-1)])
    }
    return true
   }
   if(k===' '&&(viewing()&&!testing()||['expose','burn'].includes(r.stage)&&!r.test)){
    if(!e.repeat){held=true;prev=point||[384,256];locate(prev)}
    return true
   }
   const action=({t:'test',p:'stock',g:'grade',r:'size',c:'compare',m:'commit','+':'more','=':'more','-':'less'})[k]
   const target=action?b(action):k==='enter'?$('.cf-controls .cf-red'):null
   if(target&&!target.disabled){if(!e.repeat||action==='less'||action==='more')target.click();return true}
   return false
  }
  function fail(){hint('Couldn’t open this negative. Your print is safe.');controls.innerHTML=back}
  src.onerror=fail
  src.onload=()=>{
   try{g.drawImage(src,0,0,W,H);film=g.getImageData(0,0,W,H).data}catch{fail();return}
   projected()
   if(legacy){
    legacyProof=true
    legacyMap=new Int8Array(W*H)
    repaint(legacyMap,legacy.strokes,legacy.layer)
    render(film,copy.data,legacyMap,legacy)
   }else if(r.bath)prepare(r)
   layout()
   if(paused&&running())pause()
   raf=requestAnimationFrame(animate)
  }
  src.src=lab.read(f.id)||''
  document.addEventListener('visibilitychange',background)
  document.addEventListener('keyup',up)
  window.addEventListener('pagehide',background)
  window.addEventListener('blur',background)
  return {key,destroy(){
   remember()
   if(warning)api.toast('Storage full. This sheet will keep for this visit only.')
   destroy()
  }}
 }
 return {open,model:{blank,bands,render,brush,repaint,readRecipe,recipe,timer,printSheet}}
})()
