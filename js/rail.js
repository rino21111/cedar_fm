// A single crossing on the far side of the valley. All three views share a
// clock and the same 20 m cars. The porch sees the line from farther forward.
(() => {
 'use strict'
 const views={
  deck:{x:522,y:148,z:1,range:[401,641],
   ridge:[[390,124],[401,130],[410,139],[421,151],[438,152],[457,156],
    [472,158],[485,161],[498,165],[518,169],[536,174],[550,169],[571,159],
    [589,155],[602,154],[613,150],[627,143],[640,130],[653,126]],open:[
   [389,129,654,129,647,144,632,153,615,159,598,165,592,160,577,161,571,163,
    552,175,545,180,528,182,519,179,499,181,492,173,476,169,464,166,459,152,
    456,151,453,157,447,158,442,154,436,156,430,154,426,145,424,145,422,151,
    413,149,409,145,407,136,406,141,399,138,396,134,390,134]
  ]},
  bed:{x:531,y:112,z:.76,range:[438,631],
   ridge:[[423,94],[437,98],[453,114],[466,118],[484,117],[495,117],
    [512,120],[533,123],[550,122],[572,118],[588,115],[603,113],
    [613,111],[623,107],[632,99],[656,99]],open:[
   [424,97,463.5,97,463.5,122,460,119,455,111,454,105,451,96,448,109,
    445,114,440,116,438,105,434,105,433,111,429,108,426,106],
   [473,97,596,97,595,102,593,106,595,108,589,109,592,111,587,114,
    584,115,578,116,570,120,554,122,540,124,516,122,503,119,499,118,
    495,118,495,111,491,111,491,117,480,118,478,109,476,114,473,115],
   [613,97,656,97,650,99,647,104,644,109,637,115,631,116,625,111,622,118,613,116]
  ]},
  music:{x:493,y:109,z:.71,range:[423,553],
   ridge:[[411,94],[425,99],[440,112],[451,115],[476,114],[499,116],
    [515,116],[530,114],[549,105],[556,95],[565,96]],open:[
   [414,94,463,94,463,115,457,117,453,111,449,115,446,108,443,99,440,108,
    437,112,433,106,430,110,426,107,423,103,420,105,420,99,415,99],
   [473.5,94,559,94,561,108,556,114,551,110,547,116,541,114,539,119,534,116,
    530,112,526,107,523,95,520,104,517,111,514,110,510,116,505,114,503,120,
    494,116,488,110,484,116,478,105,476,111,473.5,109]
  ]}
 }
 // A narrow strip of firs on the near slope conceals the line at both ends.
 // Keep the existing utility wires and larger trees in front of this layer.
 function firs(view,light){
  if(view[light])return view[light]
  const night=light==='night',gold=light==='gold'&&view===views.bed
  const palette=night?['#092450','#102e5e','#0a2a59','#0e3471']:
   gold?['#7b7c8c','#898896','#73788b','#989198']:
   ['#3e7391','#477e96','#386889','#568b99']
  const canvas=document.createElement('canvas')
  canvas.width=600;canvas.height=220
  const c=canvas.getContext('2d')
  const random=n=>(Math.sin(n*134.9)*1497.3%1+1)%1
  const ridge=view.ridge
  function ground(x){
   let j=1
   while(j<ridge.length-1&&x>ridge[j][0])j++
   const [a,b]=ridge[j-1],[u,v]=ridge[j]
   return Math.round(2*(b+(x-a)/(u-a)*(v-b)))
  }
  const z=view.z,mask=new Path2D()
  mask.moveTo(view.range[0],80)
  let trunk=-1,radius=2
  for(let i=0;i<canvas.width;i++){
   const x=380+i/2,base=ground(x)-160
   const fade=Math.min(1,(x-ridge[0][0])/10,(ridge.at(-1)[0]-x)/10)
   if(fade<=0)continue
   if(i>trunk+radius){
    radius=2+Math.floor(random(i+39)*3)
    trunk=i+radius
   }
   const h=(4+random(trunk)*10)*z
   const crown=h*Math.max(0,1-Math.abs(i-trunk)/(radius+.5))
   const tip=Math.floor(base-crown+random(i+61)*2)
   if(x>=view.range[0]&&x<=view.range[1])mask.lineTo(x,80+tip*.5)
   const contrast=(view===views.deck ? .68 : .38)*fade
   for(let y=tip;y<base+21;y++){
    const offset=y-base
    c.globalAlpha=contrast*Math.min(1,Math.max(0,(20-offset)/25))*(.87+random(i+y)*.12)
    const edge=i>=trunk&&y<tip+3
    c.fillStyle=palette[edge?3:Math.floor(random(trunk+Math.floor(y/4)) * 3)]
    c.fillRect(i,y,1,1)
   }
  }
  mask.lineTo(view.range[1],80);mask.closePath()
  view.treetops=mask
  return view[light]=canvas
 }
 // Cache a hand-pixelled train at the painting's native density. The central
 // coach carries the pantograph. The driving trailer has the slanted nose.
 const cars={}
 function consist(light){
  if(cars[light])return cars[light]
  const night=light==='night',sun=light==='gold'
  const canvas=document.createElement('canvas')
  canvas.width=208;canvas.height=23
  const c=canvas.getContext('2d')
  function b(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  const dark=night?'#091839':'#385074',glass=night?'#e3b16d':sun?'#6a6473':'#436883'
  const cream=night?'#617196':sun?'#ffdfac':'#fff0cb',red=night?'#8b4750':sun?'#d96647':'#ce5944'
  const silver=night?'#5a7097':sun?'#ab9a92':'#a2b3bf'
  b(4,19,200,2,dark)
  for(let j=0;j<3;j++){
   const x=j*70
   b(x+3,9,62,12,dark)
   b(x+1,10,66,9,cream)
   b(x+1,9,65,1,silver)
   b(x+3,8,60,1,night?'#7285a8':'#fff5dd')
   b(x+1,16,66,3,red)
   b(x+2,19,64,1,night?'#3b354f':'#955452')
   for(const k of [9,43]){
    b(x+k,7,15,1,dark)
    b(x+k+2,6,11,1,silver)
    b(x+k,21,11,2,dark)
    b(x+k+2,21,6,1,night?'#183054':'#687990')
   }
   for(const k of [6,32,58]){
    b(x+k,11,5,8,night?'#384261':'#a08376')
    b(x+k+1,11,3,7,cream)
    b(x+k+1,12,3,3,night?'#f5cf8f':dark)
    b(x+k+1,16,3,2,red)
   }
   for(let k=0;k<8;k++){
    const u=x+12+(k%4)*5+(k>3?26:0)
    b(u,12,4,3,glass)
    if((k+2*j)%5!==1)b(u,12,4,1,night?'#fff3bc':'#8ba5b7')
    if((k+j)%3===0)b(u+2,13,2,2,night?'#a4795e':'#395673')
   }
   b(x+1,11,4,4,j===0?dark:glass)
   b(x+64,11,3,4,dark)
   b(x+2,20,63,1,dark)
  }
  b(0,14,3,5,red);b(0,16,2,2,'#ff7354')
  b(206,13,1,7,dark);b(207,15,1,4,red)
  b(204,12,2,3,'#6787a1');b(206,16,2,2,'#fff7c9')
  b(99,7,10,1,dark)
  for(let i=0;i<4;i++){
   b(100+i,6-i,2,1,dark);b(106-i,6-i,2,1,dark)
   b(104-i,3-i,2,1,dark)
  }
  b(99,0,7,1,dark)
  return cars[light]=canvas
 }
 function crossing(c,night,gold){
  const steel=night?'#0b2042':gold?'#76687a':'#446482'
  const shade=night?'#061737':gold?'#5b586b':'#354e71'
  const edge=night?'#32518a':gold?'#dea883':'#a3b5c0'
  function b(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  b(-340,0,680,1,edge);b(-340,1,680,3,steel);b(-340,4,680,1,shade)
  for(let x=-311;x<320;x+=89){
   b(x-7,5,14,2,shade);b(x-5,7,10,2,steel)
   b(x-3,9,6,55,steel);b(x-3,9,2,55,shade);b(x+2,9,1,55,edge)
   b(x+8,2,1,2,edge)
  }
 }
 function overhead(c,night,gold){
  const wire=night?'#081936':gold?'#59556b':'#2b5072'
  c.fillStyle=wire;c.strokeStyle=wire
  c.lineWidth=1
  c.beginPath()
  for(let x=-311;x<=320;x+=89){
   c.fillRect(x,-30,1.6,30)
   c.fillRect(x-1,-27,8,1.2)
   c.fillRect(x+5,-28,1.5,2)
   c.moveTo(x,-21);c.lineTo(x+5,-26)
   c.moveTo(x+5,-26);c.quadraticCurveTo(x+48,-22,x+94,-26)
  }
  c.moveTo(-320,-22.5);c.lineTo(320,-22.5);c.stroke()
 }
 function lamp(c,x,y,r,color){
  const halo=c.createRadialGradient(x,y,0,x,y,r)
  halo.addColorStop(0,color+'de');halo.addColorStop(.32,color+'68');halo.addColorStop(1,color+'00')
  c.fillStyle=halo;c.fillRect(x-r,y-r,2*r,2*r)
  c.fillStyle=color;c.fillRect(x-1,y-1,2,2)
 }
 window.ValleyRail=function(c,s,v){
  const view=views[s.room]
  if(!view)return
  const night=s.minute>=1110||s.minute<325,gold=!night&&(s.minute<510||s.minute>=1020)&&s.rain<.32
  const weather=(1-s.rain*.28)*(s.room==='deck'?1:.9)
  // Every third train brakes before the middle span, stops for
  // nine seconds, then eases away on the same shared valley clock.
  const elapsed=v.t%82,local=Math.floor(v.t/82)%3===1
  const eased=u=>u<0?u-1:u<2?-1+u-u*u/4:0
  const phase=local?(elapsed<10?eased(elapsed-5):-eased(18-elapsed)):elapsed-6
  const light=night?'night':gold?'gold':'day'
  c.save()
  // Only the trees move with this plane. The room posts clip the entire
  // projected view afterwards, including these spans behind the wood.
  c.beginPath()
  if(s.room==='bed'){c.rect(463,97,11,20);c.rect(595,97,19,15)}
  if(s.room==='music')c.rect(462,94,12,17)
  for(const path of view.open){
   c.moveTo(path[0],path[1])
   for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1])
   c.closePath()
  }
  c.clip()
  c.save()
  const near=firs(view,light)
  c.clip(view.treetops)
  c.translate(view.x,view.y);c.scale(view.z/2,view.z/2)
  c.globalAlpha=.72*weather
  crossing(c,night,gold)
  if(!s.calm&&Math.abs(phase)<5.5){
   const center=Math.round(phase*82)
   c.globalAlpha=(night ? .96 : .9)*weather
   c.drawImage(consist(light),center-104,-23)
   if(night||gold||s.rain>.5){
    lamp(c,center+103,-6,night?10:5,'#fff1ae')
    if(night)lamp(c,center-103,-6,6,'#ff6443')
   }
   if(!night&&s.rain<.32){
    // Reflected sunlight travels briefly from pane to pane.
    for(let i=-1;i<=1;i++){
     const x=center+70*i
     const glint=(x+53)/25
     if(Math.abs(glint)<1){
      c.globalAlpha=.73*(1-Math.abs(glint))
      lamp(c,x+Math.round(14-glint*8),-10,9,'#fff5cd')
     }
    }
   }
  }
  c.globalAlpha=.48*weather
  overhead(c,night,gold)
  c.restore()
  c.drawImage(near,380,80,300,110)
  c.restore()
 }
 window.ValleyRail.crossingView=room=>views[room]
 window.ValleyRail.consist=consist
})()
