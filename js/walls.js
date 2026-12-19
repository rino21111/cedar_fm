/* Cedar returns at the two ends of the house. Leave the window seat and
   its sill in the foreground. Paint once at stage density per light state. */
(()=>{
 'use strict'
 const cache={}
 function build(left,night,dawn){
  const tile=document.createElement('canvas')
  tile.width=100;tile.height=736
  const c=tile.getContext('2d')
  c.scale(2,2)
  const width=left?46:43.5,top=left?59:58
  const ground=x=>(left?356:357)-x*(left?1.34:1.62)
  const plank=(xy,color)=>{
   c.beginPath()
   for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
   c.closePath();c.fillStyle=color;c.fill()
  }
  const seed=n=>Math.abs(Math.sin(n*1781.7)*824.4)%1
  c.beginPath();c.moveTo(0,top);c.lineTo(width,52)
  c.lineTo(width,ground(width));c.lineTo(0,ground(0));c.closePath();c.clip()
  const wood=c.createLinearGradient(0,50,20,355)
  wood.addColorStop(0,night?'#613123':dawn?'#b2572c':'#ad5626')
  wood.addColorStop(.38,night?'#713022':'#964027')
  wood.addColorStop(.85,night?'#3e1b21':'#763322')
  wood.addColorStop(1,night?'#2c1522':'#431d27')
  c.fillStyle=wood;c.fillRect(0,0,50,360)
  for(let k=0;k<480;k++){
   let x=Math.floor(seed(k+.7)*49),y=Math.floor(seed(k+1.1)*305)+52
   const h=Math.round(seed(k+.3)*17)+1
   c.fillStyle=k%4===0?'#ffa4441f':'#220f2025'
   c.fillRect(x,y,k%5===0?2:.8,h)
   if(k%6===0)c.fillRect(x+1,y+h,1,4)
  }
  for(const [x,n] of [[0,8],[9,11],[21,11],[33,11]]){
   c.fillStyle=x===9?'#f4914410':'#1d102217';c.fillRect(x,50,n,315)
   c.fillStyle='#2b1420b0';c.fillRect(x+n,50,.9,315)
   c.fillStyle='#fc9f4d4f';c.fillRect(x+n+.9,60,.7,300)
  }
  const light=c.createRadialGradient(53,84,6,53,84,109)
  light.addColorStop(0,night?'#ff8500d1':'#ff9716a4')
  light.addColorStop(.32,night?'#ed640049':'#ff901649');light.addColorStop(1,'#d4481000')
  c.fillStyle=light;c.fillRect(0,49,50,190)
  plank([0,49,width,49,width,62,0,94],'#1a102a50')
  plank([0,top,width,52,width,55,0,62],'#1b1118ad')
  if(!night)plank([0,297,width,222,width,272,0,337],dawn?'#ff6e1236':'#ffab4319')
  const band=(amount,height,color)=>plank([0,ground(0)-amount,width,ground(width)-amount,
    width,ground(width)-amount+height,0,ground(0)-amount+height],color)
  band(22,24,'#2e151f')
  band(20,16,night?'#53211b':'#8e3a20')
  band(19,2,'#ec863854')
  band(6,2,'#501e20')
  c.fillStyle='#23111cb5';c.fillRect(width-1.3,52,1.5,300)
  c.fillStyle='#26142849';c.fillRect(0,50,3.5,320)
  return tile
 }
 window.endWall=(ctx,room,night,dawn)=>{
  if(room!=='bed')return
  const key=room+(night?'night':dawn?'am':'pm')
  const tile=cache[key]||(cache[key]=build(room==='bed',night,dawn))
  ctx.save()
  ctx.drawImage(tile,0,0,50,368)
  ctx.restore()
 }
})()
