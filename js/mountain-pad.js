// Thumbs on a phone. Every place on the climb uses the same three keys,
// cut from its own stone.
window.MountainPad=function controls(to,label,id){
  'use strict'
  if(!document.body?.append||!document.querySelector)return null
  const root=document.createElement('div');root.id='windwardPad'
  const make=(name,label)=>{
   const b=document.createElement('button'),art=window.MountainKeys?.key(name,id)
   b.type='button';b.className=name;b.setAttribute('aria-label',label);b.tabIndex=-1
   if(art)b.style.backgroundImage=`url(${art})`
   root.append(b);return b
  }
  const walk=document.createElement('div');walk.className='walk';root.append(walk)
  const left=make('left','Left'),right=make('right','Right');walk.append(left,right)
  const up=make('up',label)
  const aim=e=>{
   const b=walk.getBoundingClientRect()
   const d=e.clientX<b.left+b.width/2?-1:1
   to.turn(d);left.classList.toggle('on',d<0);right.classList.toggle('on',d>0)
  }
  const rest=()=>{to.turn(0);left.classList.remove('on');right.classList.remove('on')}
  // A native touch keeps its original target as the thumb slides. Use the
  // live contact list to recover even if WebKit swallowed a previous end.
  const native='ontouchstart' in window
  function bind(node,start,end,move){
   let owner=null
   // During a fast reversal both directions can briefly be down. Use
   // the newest thumb, and hand steering back if that one lifts first.
   // Only accept starts since the last reset, never an old live contact.
   const fingers=new Map()
   const cancel=()=>{owner=null;fingers.clear();end()}
   function touch(e){
    if(owner!=null)return
    const prior=fingers.size
    const live=Array.from(e.touches)
    for(const id of fingers.keys()){
     const t=live.find(t=>t.identifier===id&&node.contains(t.target))
     if(t)fingers.set(id,t)
     else fingers.delete(id)
    }
    if(e.type==='touchstart')for(const t of Array.from(e.changedTouches)){
     if(!node.contains(t.target))continue
     // A repeated ID means we missed its release. A second distinct
     // finger on Jump extends the existing hold without a new launch.
     fingers.delete(t.identifier)
     if(!move&&!fingers.size)start(t)
     fingers.set(t.identifier,t)
    }
    if(!fingers.size){if(prior)end()}
    else move?.(Array.from(fingers.values()).at(-1))
   }
   // Mouse, pen and browsers without Touch Events.
   node.onpointerdown=e=>{
    if(native&&e.pointerType==='touch')return
    e.preventDefault()
    if(owner!=null||fingers.size)return
    try{node.setPointerCapture(e.pointerId)}catch{return}
    owner=e.pointerId;start(e)
   }
   if(move)node.onpointermove=e=>{if(owner===e.pointerId)move(e)}
   node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{if(owner===e.pointerId)cancel()}
   return {cancel,touch}
  }
  const direction=bind(walk,aim,rest,aim)
  const jump=bind(up,()=>{up.classList.add('on');to.press()},()=>{up.classList.remove('on');to.release()})
  if(native){
   const handle=e=>{
    if(e.cancelable)e.preventDefault()
    direction.touch(e);jump.touch(e)
   }
   for(const type of ['touchstart','touchmove','touchend','touchcancel'])root.addEventListener(type,handle,{passive:false})
  }
  root.cancelTouches=()=>{direction.cancel();jump.cancel()}
  root.oncontextmenu=e=>e.preventDefault()
  document.querySelector('#game').append(root)
  window.MountainKeys?.shelf(root,id)
  return root
 }
