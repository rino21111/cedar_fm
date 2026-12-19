/* Bedroom drape. The fold spacing shortens as the fabric stacks up on
   the right. The light cut on the floor follows that same leading edge. */
window.Linen=(()=>{
 'use strict'
 const {sin,cos,round,PI,min,max}=Math
 const clamp=n=>min(1,max(0,n))
 let slide=0,wanted=0,held=false,awake=false
 const value=s=>clamp(s.discover.drape||0)
 const left=q=>round(693-408*q)
 const fold=(q,y)=>left(q)-(1-q)*51*y*y+5*sin(q*PI)*y
 const textures={}
 function linen(night,dawn){
  const id=night?'blue':dawn?'rose':'white'
  if(textures[id])return textures[id]
  const tile=document.createElement('canvas')
  tile.width=550;tile.height=265
  const c=tile.getContext('2d')
  const pix=c.createImageData(550,265)
  const light=night?[255,198,126]:dawn?[255,211,164]:[255,232,200]
  const dark=night?[50,37,65]:dawn?[142,65,48]:[144,84,73]
  let k=0
  for(let v=0;v<265;v++){
   const h=v/265
   for(let u=0;u<550;u++){
    const x=u/550
    const w=x*14+.24*sin(x*3.4)+.21*sin(14*x+h)+.146*sin(41*x)*h-.63*h*h+.51*x*h
    const phase=w*PI*2
    const dist=w-Math.floor(w)
    const pleat=.44+.49*Math.min(1,dist*1.15)-.19*cos(phase)-.105*sin(phase*2)+.053*sin(phase*3)

    const hem=v<6?-.16:v<9?.075:v>250&&v<254?-.11:0
    const grain=.043*sin(17*u+87*v+13*sin(u*152+v*19))+.018*cos(u*2.81)+.025*sin(v*3)
    const depth=.085*cos(23*x+h*.7)-.15*max(0,1-h*11)
    let t=clamp(pleat+hem+grain+depth)
    if(night)t=clamp(.02+.37*t+.42*(1-x)**3+.49*x**5+.129*h)
    t=round(t*13)/13
    const edge=259+round(3.2*sin(phase-.8)+1.65*sin(27*x))
    for(let ch=0;ch<3;ch++)pix.data[k++]=v>edge-2?dark[ch]*.62:dark[ch]+(light[ch]-dark[ch])*t
    pix.data[k++]=v>edge?0:255
   }
  }
  c.putImageData(pix,0,0)
  return textures[id]=tile
 }
 function under(g,s,v,t,night,dawn){
  if(s.room!=='bed'||!slide)return
  const q=slide,edge=left(q),bottom=fold(q,1)
  // Keep the alarm clock and table on this side of the fabric.
  g.save()
  g.beginPath();g.moveTo(284,23);g.lineTo(701,23);g.lineTo(671,228);g.lineTo(333,228)
  g.lineTo(333,175);g.lineTo(325,175);g.lineTo(325,160);g.lineTo(284,160);g.closePath();g.clip()
  const tile=linen(night,dawn)
  g.imageSmoothingEnabled=false
  for(let i=0;i<265;i++){
   const y=i/265
   const dx=fold(q,y)+(s.fan&&!s.calm?round(2.2*y*y*sin(2.7*t-y*5)):0)
   const w=704-30*y-dx
   const top=23+i*.786
   g.drawImage(tile,0,i,550,1,round(dx),top,w,1.5)
   if(y<.971){
    g.fillStyle='#4a2523';g.fillRect(dx-1,top,1.5,1)
    g.fillStyle=night?'#f6bd6c':'#fffae0';g.fillRect(dx+.6,top,1.5,1)
   }
  }
  g.restore()
  if(q>.2){
   g.save()
   // Reflection in the small shaving mirror across the room.
   g.beginPath();g.roundRect(673,304,49,54,5);g.clip()
   g.globalAlpha=clamp((q-.2)*1.56)*.94
   g.drawImage(tile,90,36,162,181,672,302,54,58)
   g.fillStyle=night?'#1b286794':'#a3cee24a';g.fillRect(670,301,62,61)
   g.restore()
  }
 }
 function floor(g,tile,s,night){
  if(!slide||!tile||night)return
  const q=slide,l=left(q)-4
  g.save()
  g.beginPath();g.moveTo(244,230);g.lineTo(757,230);g.lineTo(757,289);g.lineTo(657,289)
  g.lineTo(647,355);g.lineTo(634,362);g.lineTo(634,540);g.lineTo(265,540);g.lineTo(265,386);g.lineTo(247,370);g.lineTo(247,305);g.closePath();g.clip()
  g.beginPath();g.moveTo(l,230);g.lineTo(820,230);g.lineTo(820,540);g.lineTo(l-248,540);g.closePath();g.clip()
  g.globalAlpha=clamp(q*5)*.83;g.drawImage(tile,0,0,960,540)
  const shade=g.createLinearGradient(l-7,230,l+14,248)
  shade.addColorStop(0,'#12133200');shade.addColorStop(.92,'#cd6c272b')
  g.fillStyle=shade;g.globalAlpha=q*(1-s.rain*.58);g.fillRect(258,228,493,316)
  g.restore()
 }
 function tick(s,v,api,dt){
  if(s.room!=='bed')return
  if(!awake){slide=wanted=value(s);awake=true}
  if(!held)wanted=value(s)
  if(s.calm||held)slide=wanted
  else slide+=max(-dt*1.64,min(dt*1.64,wanted-slide))
  v.blind=slide
 }
 function items(s,A){
  if(s.room!=='bed')return
  const x=fold(slide,1)
  A('drape',value(s)>.4?'Draw back the linen':'Draw the curtain',x,24,725-x,201,Math.max(358,min(669,left(slide)+14)),264,'up')
 }
 function use(id,s,api,o){
  if(id!=='drape')return false
  api.fx('cloth',.74);api.hold('reach',.67)
  s.discover.drape=o?.amount??(value(s)>.4?0:1)
  wanted=value(s);api.save()
  return true
 }
 function grab(s,from,x){
  held=true;wanted=slide=clamp(value(s)+(from-x)/408)
 }
 function release(s,save){
  held=false
  if(save)s.discover.drape=slide<.075?0:slide>.92?1:Math.round(slide*30)/30
  wanted=value(s)
 }
 Discover.add({items,use,under,tick,enter(s){awake=false;held=false;slide=wanted=value(s)}})
 return {grab,release,floor,shade:()=>slide}
})()
