/* Even pixels at any window size. Stretching the 720 line scene by a
   fraction leaves some of its pixels twice as wide as their neighbors.
   Enlarge by the next whole number first, then settle to the exact size.
   Edges stay sharp and every pixel ends up with the same weight. */
window.EvenPixels=(()=>{
 'use strict'
 // Whole multiples are already even. Reductions have their own filter, and
 // past three screen pixels each the difference is too small to notice.
 function factor(scale){
  if(!(scale>1)||scale>3||Math.abs(scale-Math.round(scale))<.004)return 0
  return Math.ceil(scale)
 }
 // The run of source columns behind the visible window, with a spare column
 // on the right so a slow pan never uncovers an empty edge.
 function span(scroll,scale,width,total){
  const from=Math.max(0,scroll/scale),x=Math.min(total-1,Math.floor(from+1e-6))
  return {x,w:Math.min(total-x,Math.ceil(width/scale)+2),shift:(x-from)*scale}
 }
 function mount(source,stage,game){
  const view=document.createElement('canvas')
  view.id='even';view.hidden=true;view.setAttribute('aria-hidden','true')
  stage.after(view)
  const out=view.getContext('2d',{alpha:false})
  const big=document.createElement('canvas'),g=big.getContext('2d',{alpha:false})
  let height=0,density=1,last=0
  function draw(scroll=last){
   last=scroll
   const scale=height*density/source.height,k=factor(scale)
   if(view.hidden!==!k)view.hidden=!k
   if(!k)return
   const {x,w,shift}=span(scroll*density,scale,view.width,source.width)
   const W=w*k,H=source.height*k
   if(big.width!==W||big.height!==H){big.width=W;big.height=H}
   g.imageSmoothingEnabled=false
   g.drawImage(source,x,0,w,source.height,0,0,W,H)
   out.imageSmoothingEnabled=true
   out.drawImage(big,0,0,W,H,shift,0,w*scale,source.height*scale)
  }
  function fit(){
   density=window.devicePixelRatio||1
   height=stage.getBoundingClientRect().height
   const box=game.getBoundingClientRect()
   const w=Math.max(1,Math.round(box.width*density)),h=Math.max(1,Math.round(box.height*density))
   if(view.width!==w||view.height!==h){view.width=w;view.height=h}
   view.style.width=w/density+'px';view.style.height=h/density+'px'
   draw()
  }
  return {fit,draw}
 }
 return {factor,span,mount}
})()
