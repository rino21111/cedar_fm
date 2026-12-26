/* A small tag names the thing under the pointer, or the thing that the
   action key would use once the player stops beside it. It lives inside the
   stage, so it moves with the camera and stays with the object. */
window.Reach=(()=>{
 'use strict'
 // Finding these is the point. They react when touched but never announce
 // themselves, not even by changing the pointer.
 const quiet=new Set(['stand','snail','crumbs','fernway','pupCache','rainTub','islandDig','shoreAgate','campDuck',
  'pierglint','canoe','brass','paddles','westSteps','waterPane','oakBell','cairn','forkPool'])
 const secret=id=>quiet.has(id)||id!=='pantry-honey'&&/^(pantry-|module-)/.test(id)
 let tag,shown=null

 // Anchor over the object. A long rail or a wall of windows is named
 // beside the pointer instead of at its distant middle.
 function anchor(o,pointer,width,viewY=0,left=0,right=width){
  const x=o.w>250&&pointer?pointer.x:o.l+o.w/2
  const y=((o.h>170||o.w>250)&&pointer?pointer.y-22:o.t-6)-viewY
  const inset=Math.min(92,(right-left)/2)
  return {x:Math.max(left+inset,Math.min(x,right-inset)),y:Math.max(54,Math.min(y,506))}
 }
 // The tag must not cover the face of whoever is asking.
 function clear(place,p){
  if(p&&Math.abs(place.x-p.x)<104&&place.y>p.y-117&&place.y<p.y+4)place.y=Math.max(54,p.y-118)
  return place
 }
 // Wait a beat beside something while walking. Passing a shelf should
 // not flash a line of names. Pointing at one is already a question.
 function choose({hover,near,still,idle}){
  if(hover&&!secret(hover.id))return {o:hover,pointed:true}
  if(near&&near.label&&near.id!=='pet'&&near.l!=null&&!secret(near.id)&&still>.22&&idle<5)return {o:near,pointed:false}
  return null
 }
 // Names near the ceiling step down past the clock and the round buttons,
 // which take up more of the room on a small screen.
 function below(stage,x,y,width){
  const box=stage.getBoundingClientRect(),half=tag.offsetWidth/2+4
  const mid=box.left+x/width*box.width,foot=box.top+y/540*box.height,head=foot-tag.offsetHeight
  let drop=0
  for(const mark of document.querySelectorAll('#hud button:not([hidden])>:is(i,span)')){
   const r=mark.getBoundingClientRect()
   if(r.width&&r.right>mid-half&&r.left<mid+half&&r.bottom>head&&r.top<foot)drop=Math.max(drop,r.bottom-head)
  }
  return y+drop/box.height*540
 }
 function draw(stage,pick,place,key){
  if(!pick){
   if(shown){tag.classList.remove('on');shown=null}
   return
  }
  if(!tag){
   tag=document.createElement('span');tag.id='reach';tag.setAttribute('aria-hidden','true')
   tag.append(document.createElement('kbd'),document.createElement('b'));stage.append(tag)
  }
  const [cap,name]=tag.children
  if(name.textContent!==pick.o.label)name.textContent=pick.o.label
  const letter=!pick.pointed&&key||''
  if(cap.textContent!==letter)cap.textContent=letter
  if(cap.hidden!==!letter)cap.hidden=!letter
  // At the edge of a trail a long name can be wider than the fixed
  // inset. Convert the actual tag width back to the panned world.
  const {width,left:lo=0,right:hi=width}=place
  const margin=Math.min((hi-lo)/2,(tag.offsetWidth/2+5)*width/stage.clientWidth)
  const x=Math.max(lo+margin,Math.min(place.x,hi-margin))
  const y=place.y<96?below(stage,x,place.y,width):place.y
  const left=(x/width*100).toFixed(2)+'%',top=(y/5.4).toFixed(2)+'%'
  if(tag.style.left!==left)tag.style.left=left
  if(tag.style.top!==top)tag.style.top=top
  if(shown!==pick.o.id){tag.classList.add('on');shown=pick.o.id}
 }
 return {anchor,clear,choose,draw,secret}
})()
