/* Small pixel pictograms for the faceplate and context controls. */
(()=> {
const paths={
  home:'M7 1h2v1h1v1h1v1h1V2h2v4h1v1h1v2h-2v6h-4v-5H6v5H2V9H0V7h1V6h1V5h1V4h1V3h1V2h2z',
  gondola:'M0 3h2V2h5V1h7V0h2v1h-2v1H9v3h4v1h1v1h1v7h-1v1H2v-1H1V7h1V6h1V5h4V3H2v1H0zM3 8v3h2V8zM6 8v6h1V8zM9 8v6h1V8zM11 8v3h2V8z',
  journal:'M2 1h12v14H2zM4 3v10h8V3h-1v6L9 8 7 9V3zM1 4h2v2H1zM1 10h2v2H1z',
  tennis:'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zM2 7h2V6h2V4h1V2h1v3H7v2H5v1H2zM8 14v-3h1V9h2V8h3v1h-2v1h-2v2H9v2z',
  skip:'M1 10h2v2H1zM3 7h2v2H3zM6 5h2v1H6zM10 3h3v1h-3zM7 9h2V8h4v1h1v2h-2v1H6v-2h1zM0 13h4v1H0zM5 14h6v1H5zM12 13h4v1h-4z',
  vinyl:'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zM6 5h4v1h1v4h-1v1H6v-1H5V6h1zM7 7v2h2V7zM3 5h1V4h1V3h2v1H6v1H5v1H4v1H3zM9 13v-1h1v-1h1v-1h1V9h1v2h-1v1h-1v1z',
  lens:'M2 3h1V1h3v2h1v3h2V3h1V1h3v2h1v3h1v2h1v5h-1v1h-5v-1H9V9H7v4H6v1H1v-1H0V8h1V6h1zM2 9v3h3V9zM11 9v3h3V9z',
  camera:'M0 4h4l2-2h4l2 2h4v10H0zM1 5v2h2V5zM6 5v1H5v1H4v4h1v1h1v1h4v-1h1v-1h1V7h-1V6h-1V5zM7 7h2v1h1v2H9v1H7v-1H6V8h1z',
  dots:'M0 7h3v3H0zM6 7h3v3H6zM12 7h3v3h-3z',
  mug:'M3 0h1v3H3zM7 0h1v3H7zM1 5h11v1h3v1h1v4h-1v1h-3v2h-2v1H3v-1H1zM12 8v2h2V8z',
  duck:'M3 2h4v1h1v4H7v1h4V7h2V6h2v5h-1v2h-2v1H4v-1H2v-2H1V9h1V8h1V7H0V5h2V3h1zM4 4v1h1V4z',
  sun:'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
  moon:'M6 1h4v1H8v2H7v4h1v2h2v1h4v1h-1v1h-2v1H5v-1H3v-2H2V5h1V3h2V2h1zM12 2h1v1h1v1h-1v1h-1V4h-1V3h1z',
  mist:'M4 2h7v2H4zM1 5h9v2H1zM12 5h3v2h-3zM1 8h3v2H1zM6 8h9v2H6zM3 11h9v2H3z',
  snow:'M7 0h2v3h2v2H9v2h2V5h2v2h3v2h-3v2h-2V9H9v2h2v2H9v3H7v-3H5v-2h2V9H5v2H3V9H0V7h3V5h2v2h2V5H5V3h2z',
  storm:'M4 4V3h1V2h5v1h1v2h3v1h1v2H1V6h1V5h2zM7 9h3l-2 2h3l-5 5 1-3H4z',
  rain:'M4 4V3h1V2h5v1h1v2h3v1h1v3H1V6h1V5h2zM3 10h2v3H3zM7 12h2v3H7zM11 10h2v3h-2z',
  logo:'M5 0h1v2h1v2h1v1h1v1H7v1h1v1h1v1h1v1H8v1h2v1h1v1H6v3H4v-3H0v-1h1v-1h1v-1H1V9h1V8h1V7h1V6H2V5h1V4h1V2h1zM10 3h1v1h1v3h-1v1h-1V7h1V4h-1zM12 1h1v1h1v1h1v5h-1v1h-1v1h-1V9h1V8h1V3h-1V2h-1z',
  gear:'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v2h1v1h-1v2h-2v-1h-2v2H6v-2H4v1H2v-2H1v-1h1v-2H0V6h2V4H1V3h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  on:'M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h1v1h1v4h-1v1h-1v-1h1V6h-1zM12 3h1v1h1v2h1v4h-1v2h-1v1h-1v-2h1V5h-1z',
  off:'M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z',
  tape:'M0 2h16v12H0zM2 4v5h12V4zM4 11v1h8v-1zM3 5h3v3H3zM10 5h3v3h-3z',
  book:'M0 2h6v1h4V2h6v11h-6v1H6v-1H0zM2 4v7h4v1h1V5H6V4zM9 5v7h1v-1h4V4h-4v1z',
  paw:'M2 5h2v4H1V6h1zM4 2h3v4H4zM9 2h3v4H9zM12 5h2v1h1v3h-3zM7 7h2v1h1v1h1v1h1v1h1v3h-1v1H9v-1H7v1H4v-1H3v-3h1v-1h1V9h1V8h1z',
  full:'M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z',
  close:'M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z',
  up:'M2 10h2V8h2V6h1V5h2v1h1v2h2v2h2v2h-4v-2H9V9H7v1H6v2H2z',
  note:'M5 3l10-2v10h-1v1h-4v-3h1V8h2V5L7 6v7H6v1H2v-3h1v-1h2z'
}
function glyph(k){
 const rot=['up','right','down','left'].indexOf(k)
 return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill-rule="evenodd" transform="rotate('+Math.max(0,rot*90)+' 8 8)" d="'+(paths[k]||paths.up)+'"/></svg>'
}
const icon=k=>'<i data-i="'+k+'">'+glyph(k)+'</i>'
const $=s=>document.querySelector(s)
for(const i of document.querySelectorAll('[data-i]'))i.innerHTML=glyph(i.dataset.i)
const clock=m=>[Math.floor(m/60)%24,Math.floor(m%60)].map(n=>String(n).padStart(2,'0')).join(':')
const modal=$('#modal'),host=$('#host'),flash=$('#flash')
let toastTimer,current,quit,closeNotify
function toast(text,time=2550){
 clearTimeout(toastTimer)
 ;(modal.open?modal:$('#feedback')).append(flash)
 flash.textContent=text
 flash.classList.toggle('over',modal.open)
 toastTimer=setTimeout(()=>{flash.textContent=''},time)
}
// A page can sit above a lens or tackle box. Keep the original nodes and
// handlers alive so a page turn never advances a cast or resets the view.
const stack=[]
function page(title,i,fn,type){
 if(!modal.open)return show(title,i,fn,'',type)
 const original=document.createDocumentFragment()
 const record={original,current,type:modal.dataset.type,title:$('#modalTitle').innerHTML,cls:modal.className,scroll:host.scrollTop,focus:document.activeElement}
 while(host.firstChild)original.append(host.firstChild)
 stack.push(record)
 current=null;flash.textContent=''
 $('#modalTitle').innerHTML=icon(i)+title
 modal.className='';modal.dataset.type=type
 current=fn(host)||{}
 host.scrollTop=0
}
// A close-up the camera moved in on fades back out as the camera leaves.
// A view clears its own canvases when it ends, so the fade uses a still
// copy of the last picture, with anything mid-animation held where it was.
let leaving
// The room behind paints for the first time in a while. Hold the motion
// on its first frame until that slower picture is up.
function settled(motion){
 motion.pause()
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(motion.playState==='paused')motion.play()}))
 return motion
}
function still(){
 const copy=host.cloneNode(true)
 const from=[...host.querySelectorAll('*')],to=[...copy.querySelectorAll('*')]
 const moving=new Set(host.getAnimations({subtree:true}).map(a=>a.effect?.target))
 from.forEach((el,i)=>{
  if(el instanceof HTMLCanvasElement&&el.width&&el.height)to[i].getContext('2d').drawImage(el,0,0)
  if(!moving.has(el))return
  const {opacity,transform}=getComputedStyle(el)
  Object.assign(to[i].style,{opacity,transform,animation:'none',transition:'none'})
 })
 return [...copy.childNodes]
}
// Nightfall and a change in the rain repaint a whole view at once. Leave
// the last frame on top of its own canvas and let it go in about a second.
function dissolve(canvas,reduced=false){
 if(reduced||!canvas.isConnected||!canvas.width||!canvas.animate)return
 const last=canvas.cloneNode(false)
 last.getContext('2d').drawImage(canvas,0,0)
 for(const name of ['id','tabindex','role','aria-label','aria-description'])last.removeAttribute(name)
 last.setAttribute('aria-hidden','true')
 Object.assign(last.style,{position:'absolute',left:canvas.offsetLeft+'px',top:canvas.offsetTop+'px',width:canvas.offsetWidth+'px',height:canvas.offsetHeight+'px',margin:0,pointerEvents:'none'})
 // Rain can build faster than this fades. Each new frame slips in under
 // the ones still going, so no step is ever cut short.
 canvas.after(last)
 settled(last.animate([{opacity:1},{opacity:0}],{duration:900,fill:'forwards'})).onfinish=()=>last.remove()
}
function clear(){
 leaving?.cancel();leaving=null
 modal.classList.remove('leaving')
 host.replaceChildren()
}
function leave(picture){
 host.replaceChildren(...picture)
 modal.classList.add('leaving')
 const fade=leaving=settled(modal.animate([{opacity:1},{opacity:0}],{duration:190,easing:'ease-out',fill:'forwards'}))
 fade.onfinish=()=>{if(leaving===fade)clear()}
}
function close(){
 if(!modal.open)return
 const handler=current;current=null
 const picture=!stack.length&&modal.classList.contains('push')&&modal.animate?still():null
 handler?.destroy?.()
 if(stack.length){
  const prior=stack.pop()
  host.replaceChildren(prior.original)
  modal.dataset.type=prior.type;modal.className=prior.cls
  $('#modalTitle').innerHTML=prior.title;current=prior.current
  host.scrollTop=prior.scroll;prior.focus?.focus?.({preventScroll:true})
  return
 }
 modal.close()
 if(picture)leave(picture)
 else host.replaceChildren()
 if(flash.parentNode===modal)$('#feedback').append(flash)
 quit?.()
}
function show(title,i,fn,size='',type='panel'){
 while(modal.open)close()
 if(leaving)clear()
 flash.textContent=''
 $('#modalTitle').innerHTML=icon(i)+title
 modal.className=size
 modal.dataset.type=type
 modal.showModal()
 current=fn(host)||{}
 // A dialog opens with Back focused. Where something plays from the
 // keyboard, a stray Space or Enter must not put it away.
 if(current.key&&document.activeElement===$('#back'))modal.focus({preventScroll:true})
 host.scrollTop=0
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
// A press can put another button where the last one was. A double click should
// finish one step or ask one question, never answer what it just brought up.
let pressed={at:-1e4}
for(const type of ['pointerup','click'])modal.addEventListener(type,e=>{
 // Keys click too, and never by accident. A finger acts on its release.
 if(type==='click'?!e.detail:e.pointerType!=='touch')return
 const button=e.target.closest?.('button'),{at,x,y,button:last}=pressed
 const name=button?.textContent.trim()||button?.getAttribute('aria-label'),job=button&&JSON.stringify(button.dataset)
 // The next button on a recipe card keeps its place and changes its meaning,
 // and so does one that turns into a question, such as Sure?
 const step=button?.closest('.v60-card nav')||/.\?$/.test(name)
 // Elsewhere one button may turn through choices as fast as anyone likes, even
 // redrawn each time. Where the last one is still in reach, as piano keys are,
 // its neighbor was pressed on purpose.
 const same=button===last||!last?.isConnected&&job!=='{}'&&job===pressed.job
 const other=button&&last&&(step&&name!==pressed.name||
  !same&&!last.contains(document.elementFromPoint(x,y))&&(last.isConnected||name!==pressed.name))
 if(other&&e.timeStamp-at<350&&Math.hypot(e.clientX-x,e.clientY-y)<14){
  e.stopImmediatePropagation();e.preventDefault();return
 }
 pressed={at:e.timeStamp,x:e.clientX,y:e.clientY,button,job,name}
},true)
modal.addEventListener('click',e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
})
$('#back').onclick=close
function indicator(e,k){if(e.dataset.i!==k){e.dataset.i=k;e.innerHTML=glyph(k)}}
// Handwriting keeps every line in view. The page around it does the scrolling.
function grow(field,page){
 let width=0
 function fit(){
  const at=page?.scrollTop
  field.style.minHeight=''
  field.style.minHeight=field.scrollHeight+'px'
  if(page)page.scrollTop=at
 }
 field.addEventListener('input',fit)
 // Lines wrap differently once the page is laid out, or the phone turned.
 new ResizeObserver(()=>{if(field.clientWidth!==width){width=field.clientWidth;fit()}}).observe(field)
 return fit
}
window.UI={grow,settled,dissolve,icon,indicator,$,modal,host,toast,clock,close,show,page,set onclose(cb){quit=cb},get current(){return current}}
})()
