/* The same red poodle at the far side of the crokinole board.
   The face, kerchief, raised paw and outstretched leg are registered to
   the original sitting and walking drawings on the fetch sheet. */
window.TablePup=(()=>{
 'use strict'
 const atlas=new Image()
 atlas.src=asset('pup-fetch.png')

 // Each portrait is anchored just above the forehead. The neckline
 // follows the embroidered point of the kerchief, between the paws.
 const normal=new Path2D('M-100 -4H100V124H47L41 120L35 135L19 151L4 162L0 163L-6 161L-23 148L-36 135L-42 121L-47 124H-100Z')
 const faces={
  watch:[190,648,normal],
  blink:[1080,648,normal],
  tilt:[477,648,new Path2D('M-100 -4H100V108H51L48 123L42 137L29 155L22 159L16 157L-24 132H-100Z')],
  happy:[777,649,new Path2D('M-100 -4H100V124H47L43 120L37 138L23 153L14 161L7 159L-22 137L-33 124H-100Z')]
 }
 const paw=new Path2D('M139 238Q140 219 156 215L170 212L178 214L187 221L191 232L191 245L186 256L175 264L155 264L146 257Z')
 const arm=new Path2D('M1022 207Q1024 186 1031 185L1065 216L1071 240L1071 261L1031 261Z')
 const clamp=v=>Math.max(0,Math.min(1,v))
 const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)}
 function shadow(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  const fill=c.createRadialGradient(0,0,0,0,0,1)
  fill.addColorStop(0,color);fill.addColorStop(.55,color+'a0');fill.addColorStop(1,color+'00')
  c.fillStyle=fill;c.fillRect(-1,-1,2,2);c.restore()
 }
 function chest(c,frame,x,y,flip){
  const [cx,cy,neck]=faces[frame]
  c.save()
  c.translate(x,y);c.scale(flip*.414,.414)
  c.save()
  c.beginPath();c.rect(-36,134,75,35);c.clip()
  c.strokeStyle='#391912';c.lineWidth=4;c.stroke(neck);c.restore()
  c.clip(neck)
  c.drawImage(atlas,cx-104,cy-4,208,168,-104,-4,208,168)
  c.restore()
 }
 function leg(c,side,x,y){
  // The leg unfolds between the shoulder and the planted paw.
  const shoulderX=side*17,shoulderY=42
  const dx=(x-shoulderX)*-side,dy=y-shoulderY
  c.save();c.translate(shoulderX,shoulderY);c.scale(-side,1)
  c.rotate(-Math.atan2(dx,dy));c.scale(.426,Math.hypot(dx,dy)/69)
  c.translate(-1047,-189)
  c.strokeStyle='#441c16';c.lineWidth=4;c.stroke(arm);c.clip(arm)
  c.drawImage(atlas,1015,180,60,88,1015,180,60,88)
  c.restore()
 }
 function foot(c,side,x,y,lift){
  c.save()
  c.translate(x,y);c.scale(-side*.43,.43)
  c.rotate(.05+.1*lift)
  c.translate(-165,-239);c.strokeStyle='#401b12';c.lineWidth=5;c.stroke(paw);c.clip(paw)
  c.drawImage(atlas,135,210,60,57,135,210,60,57)
  c.restore()
 }

 // The cracker in the tin and the one between the paws use the same cel.
 const colors={X:'#431b19',a:'#803123',o:'#c96219',c:'#ed8e26',y:'#ffbe45',p:'#ffdf83',w:'#fff6ce',b:'#ae2532',r:'#f43d46',h:'#ff8571'}
 function cel(rows){
  const tile=document.createElement('canvas')
  tile.width=rows[0].length;tile.height=rows.length
  const g=tile.getContext('2d')
  rows.forEach((row,y)=>{
   for(let x=0;x<row.length;x++)if(colors[row[x]]){
    g.fillStyle=colors[row[x]];g.fillRect(x,y,1,1)
   }
  })
  return tile
 }
 const cracker=cel([
  '..XXX...........XXX..',
  '.XpppX.........XpppX.',
  'XpwpppXXXXXXXXXppwpwX',
  'XpwyywppppppppwpyywpX',
  'XypcypwwwwwwwwwpyycyX',
  '.XcyypcyaycyaycyyycX.',
  'XoycyyaycyaycyayycyoX',
  'XoypyccyyyyyyccyypcoX',
  'XacycooooooooooocycaX',
  '.XoooXXXXXXXXXXXoooX.',
  '..XXX...........XXX..'
 ])
 const love=cel([
  '.XXX.XXX.',
  'XhhhXrrrX',
  'XhwrrrrrX',
  'XhrrrrrbX',
  '.XrrrrbX.',
  '..XrrbX..',
  '...XbX...',
  '....X....'
 ])
 function biscuit(c,x,y,scale=1,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  c.imageSmoothingEnabled=false
  c.save();c.globalAlpha*=.5
  c.drawImage(cracker,-10.5,-4.5);c.restore()
  c.drawImage(cracker,-10.5,-5.5);c.restore()
 }
 function reaction(c,u,x,y,motion){
  const raise=smooth(u/.28),bite=smooth((u-.32)/.11)
  if(motion&&bite<1){
   biscuit(c,x+1,y+56-14*raise,1.4*(1-bite),-.2+.3*raise)
  }
  if(motion&&u>.35&&u<.8){
   c.save()
   for(let i=0;i<10;i++){
    const t=clamp((u-.35-.025*(i%3))/.37)
    if(t<=0)continue
    const dx=(i%2?1:-1)*(6+t*(10+i))
    const dy=48+22*t*t-(5+i%4*4)*Math.sin(t*Math.PI)
    c.globalAlpha=1-smooth((t-.45)/.55)
    c.fillStyle=i%3?colors.p:colors.c
    c.fillRect(Math.round(dx),Math.round(dy),i%2?1:2,1.5)
   }
   c.restore()
  }
  if(!motion||u>.45){
   const rise=motion?smooth((u-.45)/.55):.5
   c.save()
   c.imageSmoothingEnabled=false
   if(motion)c.globalAlpha*=smooth((u-.45)/.08)*(1-smooth((u-.81)/.19))
   c.drawImage(love,Math.round(30+6*rise),Math.round(17-15*rise),13.5,12)
   c.restore()
  }
 }

 function draw(c,{phase='watch',t=0,aim=0,progress=0,motion=true,treat}={}){
  if(!atlas.naturalWidth)return
  const flick=phase==='flick', happy=phase==='happy',thinking=phase==='aim'
  const eating=Number.isFinite(treat)&&!flick
  const u=eating?clamp(treat):0
  const hold=eating&&motion&&!thinking?smooth(u/.26)*(1-smooth((u-.35)/.26)):0
  const side=aim<0?-1:1
  const reach=flick&&motion?smooth((progress-.12)/.33)*(1-smooth((progress-.49)/.5)):0
  const lift=motion?(thinking?.85:flick?1-smooth((progress-.08)/.15):0):0
  const look=!eating&&(phase==='tilt'||thinking)
  const blink=motion&&(t%5.7>5.5||t%5.7>2.1&&t%5.7<2.22)
  const face=eating?(!motion||u>=.54?'happy':u>.29?'blink':'watch'):
   happy?'happy':look?'tilt':blink?'blink':'watch'
  const headX=motion&&!eating?Math.round(aim*(thinking?4:2)+side*reach):0
  const nod=4*Math.sin(Math.PI*smooth((u-.25)/.2))+2*Math.sin(Math.PI*smooth((u-.45)/.14))
  const headY=!motion?3:eating?3+Math.round(nod-2*Math.sin(Math.PI*smooth((u-.55)/.31))):
    2+Math.round(happy?2+2*Math.sin(t*14):1+Math.cos(t*2.6)+reach*2)
  c.save()
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  shadow(c,2,60,46,16,'#251415')
  shadow(c,2,53,53,18,'#371418')
  const paws=[]
  for(const sign of [-1,1]){
   const active=sign===side
   const x=sign*(20-5*hold)+(active?(aim*35-sign*20)*reach+sign*lift*3:0)
   const y=59-5*hold+(active?reach*16.5-lift*5:0)
   shadow(c,x+1,y+7,15,7,'#1c0e15')
   leg(c,sign,x,y)
   paws.push([sign,x,y,active?lift:0])
  }
  chest(c,face,headX,headY,look?side:1)
  for(const pos of paws)foot(c,...pos)
  if(eating)reaction(c,u,headX,headY,motion)
  c.restore()
 }
 return {draw,biscuit}
})()
