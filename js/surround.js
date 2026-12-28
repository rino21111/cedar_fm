/* Held upright, a phone shows the room between two plain bands. The clock
   sits in the upper one and the buttons in the lower one. Each takes its
   tone from the edge of the picture beside it, so it follows the room,
   the hour and the weather, then steps down into the dark. */
window.Surround=(()=>{
 'use strict'
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 const dark=[18,14,20],steps=9
 let c,g,small,s,tones,shade,frame='',place='',next=0,last=''
 function open(game){
  c=document.createElement('canvas');c.id='surround';c.setAttribute('aria-hidden','true');g=c.getContext('2d')
  small=document.createElement('canvas');small.width=64;small.height=1
  s=small.getContext('2d',{willReadFrequently:true})
  game.prepend(c)
 }
 // How dark a row is. It starts half way and deepens away from the picture.
 const depth=(d,reach)=>.5+.42*Math.min(1,d/reach)
 function plan(w,h,top,foot){
  c.width=w;c.height=h
  shade=document.createElement('canvas');shade.width=w;shade.height=h
  const p=shade.getContext('2d'),data=p.createImageData(w,h),px=data.data
  for(let y=0;y<h;y++){
   if(y>=top&&y<foot)continue
   const d=y<top?top-1-y:y-foot,level=depth(d,y<top?Math.max(24,top):Math.max(24,Math.min(80,h-foot)))
   for(let x=0;x<w;x++){
    const i=(y*w+x)*4,a=Math.floor(level*steps*2+(bayer[(y&3)*4+(x&3)]+.5)/16)/(steps*2)
    // One dark line where the picture meets its band.
    px[i]=dark[0];px[i+1]=dark[1];px[i+2]=dark[2];px[i+3]=255*(d<1?.86:Math.min(1,a))
   }
  }
  p.putImageData(data,0,0)
 }
 function draw(game,stage,canvas,room,now){
  const W=game.clientWidth,H=game.clientHeight,top=stage.offsetTop,foot=top+stage.offsetHeight
  const on=stage.offsetHeight<H-1&&!game.classList.contains('technical')
  if(!on){if(c&&!c.hidden){c.hidden=true;last=''}return}
  if(!c)open(game)
  if(c.hidden)c.hidden=false
  const size=[W,H,top,foot].join()
  if(size!==frame){
   frame=size;last='';next=0
   plan(Math.ceil(W/2),Math.ceil(H/2),Math.round(top/2),Math.round(foot/2))
  }
  const jump=room!==place
  if(now<next&&!jump)return
  place=room
  next=now+120
  const k=canvas.width/stage.clientWidth
  const x=Math.max(0,(-new DOMMatrix(stage.style.transform||'none').e)*k),w=Math.min(canvas.width-x,W*k)
  // Average the strip of paint along the edge.
  const tone=y=>{
   s.drawImage(canvas,x,y,w,4,0,0,64,1)
   const d=s.getImageData(0,0,64,1).data,sum=[0,0,0]
   for(let i=0;i<256;i++)if((i&3)<3)sum[i&3]+=d[i]/64
   return sum
  }
  const fresh=[...tone(0),...tone(canvas.height-4)]
  tones=last&&!jump?tones.map((n,i)=>Math.abs(fresh[i]-n)<1?n:n+(fresh[i]-n)*.3):fresh
  const t=tones.map(Math.round),key=t.join()
  if(key===last)return
  last=key
  const mid=Math.round((top+foot)/4)
  g.fillStyle=`rgb(${t[0]},${t[1]},${t[2]})`;g.fillRect(0,0,c.width,mid)
  g.fillStyle=`rgb(${t[3]},${t[4]},${t[5]})`;g.fillRect(0,mid,c.width,c.height-mid)
  g.drawImage(shade,0,0)
 }
 return {draw}
})()
