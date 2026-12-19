/* The west end of the basement. The runner crosses the threshold in
   both views, in the lane immediately below the stairs. */
(()=>{
 'use strict'
 const {sin}=Math
 function items(s,A){
  if(s.room==='basement'){
   A('westHall','Game room',0,146,41,197,42,315,'left')
   A('westRug','Game room',41,296,44,42,42,315,'left')
  }
  if(s.room!=='gameroom')return
  A('eastHall','Hobby room',911,103,49,244,917,315,'right')
  A('eastRug','Hobby room',879,287,32,47,917,315,'right')
 }
 function pass(west,s,api){
  const dir=west?'left':'right'
  s.p.dir=dir
  api.through(west?'gameroom':'basement',west?892:71,315,dir)
 }
 function use(id,s,api){
  if(id==='westHall'||id==='westRug'||id==='eastHall'||id==='eastRug')pass(id.startsWith('west'),s,api)
  else return false
  return true
 }
 function edge(s,api,dx,dy){
  const p=s.p
  if(s.room==='basement'&&p.x<=42&&dx<-.6&&p.y<345)pass(true,s,api)
  else if(s.room==='gameroom'&&p.x>=920&&dx>.6&&p.y<361)pass(false,s,api)
  else return false
  return true
 }
 function enter(s){
  if(s.room==='basement')Scene.load('game-room')
  if(s.room==='basement'||s.room==='gameroom')Scene.load('game-room-night')
  if(s.room==='gameroom'){Scene.load('hobby');Scene.load('game-room')}
 }
 function block(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(g,x,y,u,v,c,w=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function gradient(g,x,y,X,Y,...colors){
  const a=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c))
  return a
 }
 function glow(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
  block(g,x-r,y-r,r*2,r*2,f)
 }
 // The two views meet on a narrow woven runner over the threshold.
 let port
 function threshold(g,right,dark){
  if(!port){
   const pad=document.createElement('canvas')
   pad.width=80;pad.height=620
   const c=pad.getContext('2d')
   c.scale(2,2);c.translate(0,-44)
   const w=26,top=123
   // Beyond the cased opening, the next bay of the corridor.
   block(c,0,top,w,267-top,gradient(c,0,top,0,268,'#1a0b15','#4a170e','#ab4215','#5f200e'))
   for(let x=4;x<w;x+=12){
    line(c,x,top,x,267,'#1d0a0c8c')
    line(c,x+.75,top,x+.75,267,'#ff974b67')
   }
   block(c,0,257,w,11,'#381412')
   block(c,0,258,w,6,'#7a3012')
   block(c,0,257,w,1,'#c66a2c')
   block(c,0,top,w,269-top,gradient(c,0,0,w,0,'#260a1915','#1f091552','#0b0513c9'))
   block(c,0,267,w,16,gradient(c,0,267,0,283,'#29140ae5','#53300e00'))
   // The jamb runs directly up to the underside of the lintel.
   const wood=gradient(c,w-5,0,w+6,0,'#220e0f','#52200d','#a35021','#421711','#2b100f')
   block(c,w-5,top-9,11,284-top,wood)
   block(c,w+1,top,1,270-top,'#e77a31')
   block(c,w-6,268,13,7,'#341115')
   block(c,w-6,268,13,1,'#ad5120')
   block(c,0,top-13,w+6,17,gradient(c,0,top-13,0,top+4,'#34110e','#bc6425','#6e2b13','#260d12'))
   line(c,0,top-11,w+5,top-11,'#f8a04a9e')
   block(c,0,top+4,w-4,24,gradient(c,0,top+3,0,top+27,'#120918b8','#1b0a1100'))
   block(c,0,276,w+5,20,gradient(c,0,276,0,296,'#37121170','#5a292000'))
   port=pad
  }
  g.save()
  if(right){
   const hobby=Discover.art('hobby')
   if(hobby){
    g.save()
    g.beginPath();g.moveTo(931,118);g.lineTo(956,135);g.lineTo(953,316)
    g.lineTo(930,287);g.closePath();g.clip()
    g.drawImage(hobby,0,95,86,555,925,112,58,241)
    g.restore()
   }
   g.translate(960,0);g.scale(-1,1)
  }else g.drawImage(port,0,44,40,310)
  const len=76
  g.transform(1,0,.09,1,-28,0)
  block(g,-8,289,len+8,45,'#32111787')
  block(g,-8,288,len+8,44,'#ad4d25')
  for(let j=0;j<28;j++){
   const k=j*1.55
   block(g,len,288+k,3+sin(j*5)*1.5,.75,j%2?'#eab177':'#b16b36')
   block(g,-8,289+k,len+8,.6,j%3?'#44111552':'#ffb45138')
  }
  for(const y of [290,295,323,328])block(g,-8,y,len+8,2,'#eda267')
  for(const x of [len-19,len-5])block(g,x,289,2,42,'#f7c785')
  block(g,len-14,288,6,44,'#f2cc86')
  block(g,len-12,289,2,43,'#333842')
  if(dark)glow(g,0,215,142,'#1110276c')
  g.restore()
 }
 function under(g,s,v,t,night){
  if(s.room==='basement'||s.room==='gameroom')threshold(g,s.room==='gameroom',night)
 }
 Discover.add({
  rooms:{gameroom:{title:'Game room',art:'game-room',lights:['game-room','game-room','game-room-night'],
   outside:false,houseWindows:true,
   bounds:[55,300,925,510,[265,351,695,466]],arrival:[892,315,'left']}},
  enter,edge,items,use,under
 })
})()
