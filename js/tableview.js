/* Loaded inside Bannerfolk's isolated frame. Its canvas and pointer
   handling stay at native resolution. Work in its own camera units. */
window.CedarTableView=function CedarTableView(){
 'use strict'
 const F=window.FO,world=F.world,v=F.view
 const el=id=>document.getElementById(id)
 const arena=el('arena'),dock=el('dock'),row=dock?.querySelector('.actions')
 if(!row||!v?.cam||!arena)return
 const small=matchMedia('(max-width:1099px)')
 const landscape=matchMedia('(orientation:landscape) and (max-height:540px)')
 const style=document.createElement('style')
 style.textContent=`
 /* The close button stays on the parent page and is always reachable. */
 .fine #arena .brand{left:54px;width:111px}
 .fine #arena .levelbar{left:50px}
 .fine #march .march-head{padding-left:52px}
 #tableZoom,#tableRoster,#tableMarchZoom{display:none}
 @media(max-width:1099px){
  .fine #arena .brand{display:none}
  .fine #arena #menuBtn{top:5px;right:5px;width:38px;min-width:38px;height:38px;background:#211c19c9}
  .fine #arena #menuPop{right:5px;top:46px;max-height:calc(100% - 50px);overflow:auto}
  .fine #app:not(.fighting) #tally:not(.byKind){
    top:9px;right:49px;flex-direction:row;justify-content:flex-end;gap:4px
  }
  .fine #app:not(.fighting) #tally .tchip{font-size:12px;padding:5px;gap:4px;background:#211c19bf}
  .fine #app:not(.fighting) #tally .tchip small{display:none}
  .fine #app #arena #tableZoom{
   position:absolute;left:49px;top:5px;display:flex;z-index:3;gap:1px;
   border-radius:7px;overflow:hidden;background:#201b19cd;box-shadow:inset 0 0 0 1px #f5d8a22e
  }
  #march:has(#marchActions:not([hidden])) #tableMarchZoom{
    position:absolute;display:flex;flex-direction:column;top:50%;left:5px;transform:translateY(-50%);
    border-radius:7px;overflow:hidden;background:#151d29b8
  }
  #tableZoom button,#march #tableMarchZoom button{
   display:grid;place-items:center;width:38px;height:38px;background:none;box-shadow:none;
   padding:0;border:0;color:#ffeac8;touch-action:manipulation;border-radius:0
  }
  #march #tableMarchZoom button+button{border-top:1px solid #ffdeae24}
  #tableZoom button+button{border-left:1px solid #ffdeae24}
  #tableZoom svg,#tableRoster svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;stroke-linecap:round;fill:none}
  #tableZoom button:active{background:#a16e3b}
  .fine #app.level #arena #tableZoom{display:none}
  .fine #app.fighting #tally.duel{left:50%;top:6px;height:38px}
  .fine #app.fighting .armyLine{width:min(12vw,102px)}
  .fine #app.fighting .armyPennon{height:29px;gap:4px}
  .fine #app.fighting .armyPennon img{height:34px;width:33px}
  .fine #app.fighting .armyPennon>b{font-size:15px}
  .fine #app.fighting #tally.duel .clock{font-size:12px;width:48px;height:32px}
  .fine #app #dock,.fine #app #dock.shut{padding:4px 6px 5px;gap:4px}
  .fine #app #dock .dockrow,.fine #app #dock .tools{gap:4px}
  .fine #app #dock .dock-main{gap:2px}
  .fine #app #dock .actions{flex-wrap:nowrap;align-items:center;justify-content:space-between}
  .fine #app #dock .actions .ibtn,.fine #app #tableRoster{
   flex:none;height:37px;padding:0 7px;min-width:37px
  }
  .fine #app #dock .actions .fight{
   padding:0 10px;flex:0 0 auto;min-width:78px;height:37px;font-size:13px;letter-spacing:.04em
  }
  .fine #app #dock .actions .fight:before{margin-right:5px}
  .fine #app #dock .actions #selBtn{height:37px;padding:0 5px;font-size:13px;gap:5px}
  .fine #app #dock .actions .tools.battle-only{
   flex:1 1 auto;min-width:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;
   justify-content:flex-start;overscroll-behavior:contain
  }
  .fine #app #dock .battle-only>*{flex-shrink:0}
  .fine #app #dock .battle-only .tool,.fine #app #dock #speeds button{height:35px;font-size:12px;padding:5px 7px}
  .fine #app #dock .tabs button{padding:4px 7px;min-height:32px;font-size:12px}
  .fine #app #dock .teams{gap:6px;padding-inline:3px}
  .fine #app #dock .team{width:24px;height:24px}
  .fine #app #dock #recolorBtn{height:32px;min-width:32px;padding:4px}
  .fine #app #dock .cards{gap:4px;padding:0}
  .fine #app #dock .unitcard{height:66px;flex-basis:68px;padding:3px 1px;gap:1px}
  .fine #app #dock .unitcard :is(img,.swatch,.glyph,canvas:not(.castPreview)){max-width:34px;max-height:34px}
  /* Keep the variants target out of the centre of a compact card. */
  .fine #app #dock .unitcard .drawbtn:before{inset:-3px}
  .fine #app #dock .unitcard .nm{font-size:10.5px}
  .fine #app #dock .unitcard .ct{font-size:10px}
  .fine #app #dock .unitcard .castPreview{width:55px;height:35px}
  .fine #app #dock:not(.battle) #tableRoster{display:flex;gap:4px;font-size:13px}
  #tableRoster[aria-expanded=true] svg{transform:rotate(180deg)}
  .fine #app #dock.stowed:not(.battle) .dock-main{display:none}
  .fine #app #dock .actions .tools.edit-only{gap:3px}
  .fine #app #dock #findUnit:not(:focus):placeholder-shown{
   width:31px;min-width:31px;max-width:31px;margin:0;
   background:radial-gradient(circle at 42% 43%,transparent 4px,#fbe8ce 4px,#fbe8ce 5px,transparent 6px),
    linear-gradient(45deg,transparent 36%,#fbe8ce 37% 64%,transparent 65%) 16px 15px/7px 7px no-repeat,var(--deep)
  }
  .fine #app #dock #findUnit:not(:focus)::placeholder{color:transparent}
  .fine #app #dock #findUnit:focus{font-size:16px}
  .fine #app #dock .noFighters{height:50px}
  .fine #app .results{max-height:calc(100% - 97px)}
  .fine #app #overview:not([hidden]){bottom:54px}
  .fine #app #overview canvas{width:87px}
 }
 @media(min-width:518px) and (max-width:1099px){
  /* Team colours stay on the strip with the roster folded. */
  .fine #app #dock.stowed:not(.battle){flex-direction:row;align-items:center;gap:10px}
  .fine #app #dock.stowed:not(.battle) .dock-main,
  .fine #app #dock.stowed:not(.battle) .dock-main>.dockrow{display:contents}
  .fine #app #dock.stowed:not(.battle) #dockMain :is(#tabs,#findUnit,.strip,#keepChip,#eraseWhat){display:none}
  .fine #app #dock.stowed:not(.battle) .actions{display:contents}
  .fine #app #dock.stowed:not(.battle) #tableRoster{order:-1}
  .fine #app #dock.stowed:not(.battle) #selBtn{flex:1;justify-content:center}
 }
 @media(min-width:518px) and (max-width:665px){
  .fine #app.fighting #tally.duel{left:59%}
  .fine #app.fighting .armyLine{width:9vw}
  .fine #app #dock.stowed:not(.battle){gap:4px}
 }
 @media(min-width:518px) and (max-width:605px){
  .fine #app #dock.stowed #selBtn .nm{display:none}
  .fine #app #dock.stowed #tableRoster svg{display:none}
  .fine #app #dock.stowed .teams{gap:3px}
 }
 @media(max-width:517px){
  .fine #app.fighting .armyLine{width:10vw}
  .fine #app #dock #tableRoster svg{display:none}
  .fine #app #arena #tableZoom{flex-direction:column;left:5px;top:52px}
  #tableZoom button+button{border-left:0;border-top:1px solid #ffdeae24}
  .fine #app #dock.battle #dockToggle{font-size:12px;width:auto}
  .fine #app #dock #dockMain .teams{gap:4px}
  .fine #app #dock #dockMain .team{width:20px;height:20px}
  .fine #app #dock #dockMain .tabs:has(+ #findUnit:focus){display:none}
  .fine #app #dock #dockMain #findUnit:focus{flex:1;min-width:0}
 }
 @media(max-width:381px){
  .fine #app.fighting .armyPennon img{display:none}
  .fine #app.fighting .armyPennon{padding-inline:5px}
 }
 @media(max-width:356px){
  .fine #app #dock .actions,.fine #app #dock .actions .tools.edit-only{gap:2px}
  .fine #app #dock .actions .ibtn,.fine #app #dock .actions #tableRoster{min-width:32px;padding:0 4px}
  .fine #app #dock .actions .fight{min-width:65px;padding:0 5px}
  .fine #app #dock .actions .fight:before{display:none}
 }
 @media(max-height:490px) and (max-width:1099px){
  .fine #app #dock .unitcard{height:49px;flex-basis:56px;padding:1px;justify-content:center}
  /* Keep the variants target out of the centre of a compact card. */
  .fine #app #dock .unitcard .drawbtn:before{inset:-3px}
  .fine #app #dock .unitcard .nm{display:none}
  .fine #app #dock .unitcard .ct{line-height:1}
  .fine #app #dock .unitcard:has(.drawbtn){flex-basis:78px;padding-left:27px}
  .fine #app #dock .unitcard .drawbtn{
    left:0;top:0;display:grid;place-items:center;width:27px;height:100%;padding:0;
    background:#1f191982;border:0;border-right:1px solid #210f0c70;color:#ffe8c0
  }
  .fine #app #dock .unitcard .drawbtn:before{inset:0}
  .fine #app #dock .unitcard :is(img,.swatch,.glyph,canvas:not(.castPreview)){max-width:32px;max-height:32px}
  .fine .drawer{max-height:calc(100% - 60px);top:48px!important}
  .fine #app #arena #overview:not([hidden]){width:72px;bottom:54px}
  .fine #app #arena #overview canvas{width:100%}
 }
 `
 document.head.appendChild(style)
 const roster=document.createElement('button')
 roster.id='tableRoster';roster.type='button';roster.className='tool edit-only'
 roster.setAttribute('aria-controls','dockMain')
 const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
 roster.innerHTML=icon('M6 15l6-6 6 6')+'Roster'
 row.prepend(roster)
 const group=document.createElement('div')
 group.id='tableZoom';group.setAttribute('role','group')
 group.setAttribute('aria-label','Battlefield view')
 arena.appendChild(group)
 let wideView=false,stowed=landscape.matches,fitted
 function fold(){
  dock.classList.toggle('stowed',stowed)
  roster.setAttribute('aria-expanded',String(!stowed))
 }
 fold()
 const viewport=()=>{
  const top=world.mode==='edit'?24:44,bottom=dock.offsetTop-4
  return {x:v.vw/2,y:(bottom+top)/2,w:v.vw-22,h:Math.max(80,bottom-top)}
 }
 function center(x,y,z){
  const p=viewport()
  Object.assign(v.cam,{x:x-p.x/z,y:y-p.y/z,z})
 }
 function frame(all=false){
  if(!small.matches||!v.vw||!dock.offsetTop||F.march?.active||F.playing)return
  const p=viewport()
  let x=F.W/2,y=F.H/2,w=F.W,h=F.H
  if(!all&&world.units.length){
   let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
   for(const u of world.units){
    if(!u.alive)continue
    const gap=Math.max(36,(u.def?.r||14)*2.4)
    l=Math.min(l,u.x-gap);r=Math.max(r,u.x+gap)
    t=Math.min(t,u.y-gap-10);b=Math.max(b,u.y+gap)
   }
   if(r>l){
    x=(l+r)/2;y=(t+b)/2;w=Math.max(392,r-l+40);h=Math.max(280,b-t+35)
   }
  }
  wideView=all
  center(x,y,Math.max(.12,Math.min(p.w/w,p.h/h,1.16)))
  fitted={...v.cam}
 }
 function button(parent,label,path,action){
  const b=document.createElement('button')
  b.type='button';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(path)
  b.onclick=action
  parent.appendChild(b)
 }
 function command(label,path,action){
  button(group,label,path,()=>{
   const c={...v.cam}
   // Native Follow would otherwise override a manual move on the next frame.
   if(world.mode!=='edit'&&el('followCam')?.getAttribute('aria-pressed')==='true')el('followCam').click()
   else if(v.tracked)el('watchUnit')?.click()
   Object.assign(v.cam,c)
   action()
  })
 }
 function zoom(factor){
  const p=viewport(),c=v.cam
  wideView=false
  center(c.x+p.x/c.z,c.y+p.y/c.z,Math.min(5,Math.max(.12,c.z*factor)))
 }
 const plus='M5 12h14M12 5v14',minus='M5 12h14'
 command('Zoom in',plus,()=>zoom(1.4))
 command('Zoom out',minus,()=>zoom(1/1.4))
 command('Fit field or armies','M4 10V5h5m6 0h5v5m0 4v5h-5m-6 0H4v-5',()=>frame(!wideView))
 // The March has its own camera, drag controls and Fit button.
 // Use its wheel handler so a zoom hands control back to the player.
 const march=el('march')
 if(march&&el('marchFit')){
  const tools=document.createElement('div')
  tools.id='tableMarchZoom'
  march.appendChild(tools)
  function magnify(factor,x=v.vw/2,y=v.vh/2){
   march.dispatchEvent(new WheelEvent('wheel',{clientX:x,clientY:y,deltaY:-Math.log(factor)/.0015,cancelable:true}))
  }
  button(tools,'Zoom in on company',plus,()=>magnify(1.4))
  button(tools,'Zoom out from company',minus,()=>magnify(1/1.4))
  // Single touches still belong to the campaign's move/lead controls.
  const fingers=new Map()
  const pair=()=>{
   const [a,b]=fingers.values()
   return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
     d:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
  }
  let pinch=null
  march.addEventListener('pointerdown',e=>{
   if(!small.matches||e.pointerType!=='touch'||e.target!==march||el('marchFit').hidden)return
   fingers.set(e.pointerId,e)
   if(fingers.size!==2)return
   const first=fingers.keys().next().value
   // End a possible drag without treating the first finger as a tap.
   march.dispatchEvent(new PointerEvent('pointercancel',{pointerId:first,pointerType:'touch'}))
   march.setPointerCapture(e.pointerId)
   pinch=pair()
   e.stopImmediatePropagation()
  },true)
  march.addEventListener('pointermove',e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,e)
   if(!pinch)return
   const next=pair()
   v.cam.x+=(pinch.x-next.x)/v.cam.z;v.cam.y+=(pinch.y-next.y)/v.cam.z
   magnify(next.d/pinch.d,next.x,next.y)
   pinch=next
   e.stopImmediatePropagation()
  },true)
  function release(e){
   if(e.isTrusted&&fingers.delete(e.pointerId)&&fingers.size<2)pinch=null
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])march.addEventListener(event,release,true)
 }
 roster.onclick=()=>{
  const p=viewport(),c=v.cam
  stowed=!stowed;fold()
  // Show all pieces if we were fitted. Preserve a deliberate close-up.
  if(fitted&&c.x===fitted.x&&c.y===fitted.y&&c.z===fitted.z)frame(wideView)
  else c.y+=(p.y-viewport().y)/c.z
  window.dispatchEvent(new Event('resize'))
 }
 // The game's own fit pass runs on resize, scenario choice and font load.
 // Set a closer opening view after it has measured the actual dock.
 let pending=0
 function schedule(){
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{pending=requestAnimationFrame(()=>frame())})
 }
 new ResizeObserver(schedule).observe(arena)
 for(const event of ['scenario','reset','start'])F.on(event,schedule)
 landscape.addEventListener('change',()=>{stowed=landscape.matches;fold();schedule()})
 let inMarch=!!F.march?.active
 new MutationObserver(()=>{
  const now=document.body.classList.contains('march-open')
  if(inMarch&&!now)schedule()
  inMarch=now
 }).observe(document.body,{attributeFilter:['class']})
 document.fonts?.ready.then(schedule)
 schedule()
}
