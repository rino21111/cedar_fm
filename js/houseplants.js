/* Feet, grip and spout share the room's scale. Pots have a wet surface
   only after the first drops land, even if a walk interrupts the action. */
window.HousePlants=(()=>{
 'use strict'
 const {sin,cos,PI,round,min,max}=Math
 const clamp=n=>min(1,max(0,n)),ease=n=>(n=clamp(n),n*n*(3-2*n))
 const snap=x=>round(x*4/3)*.75
 const beds={
  bed:{rim:[851,193],lift:.49,dir:1},
  kitchen:{rim:[638,149],lift:1.12,dir:-1},
  basil:{rim:[468,149],lift:1.12,dir:1},
  music:{rim:[87,400],lift:.23,dir:-1},
  deck:{rim:[1774,263],lift:.94,dir:-1}
 }
 function begin(s,v,id){
  const pot=id==='basil'?'basil':s.room
  if(s.watered[pot]===s.day)return false
  v.fx.plants={room:s.room,day:s.day,pot,at:v.t}
  return true
 }
 function update(s,v,active,fx){
  const job=v.fx.plants
  if(!job)return
  if(job.room!==s.room||job.day!==s.day||!active){
   delete v.fx.plants
   return
  }
  const age=v.t-job.at
  if(!job.started&&age>=.49){
   job.started=true;fx('water',.63)
  }
  if(age>=.69&&!job.wet){
   job.wet=true
   s.watered[job.pot]=s.day
   v.fx.dew={time:v.t,pot:job.pot,room:s.room}
  }
  const bed=beds[job.pot],deck=job.pot==='deck'
  const raise=ease(age/.48)*ease((2.24-age)/.5)
  const tilt=ease((age-.28)/.43)*ease((1.99-age)/.39)
  const a=bed.lift*raise-(deck?.66:.34)*(1-raise)
  const {x,y}=s.p
  const handX=x+bed.dir*(10.4+31.2*cos(a)),handY=y-79.3-31.2*sin(a)
  return {age,a,tilt,deck,dir:bed.dir,bed,x:handX,y:handY}
 }
 // Share one cut and grip between the original painted floor and the
 // freestanding can on the new boards, including both handle openings.
 const cans=new WeakMap()
 function enamel(plate,img){
  if(cans.has(plate))return cans.get(plate).sprite
  const sprite=document.createElement('canvas')
  sprite.width=128;sprite.height=108
  const g=sprite.getContext('2d')
  g.scale(4/3,4/3);g.translate(-1803,-244.5)
  const hull=new Path2D('M1837 279L1836 271Q1839 246 1863 251L1864 254Q1843 252 1840 270L1851 268L1852 264L1857 264L1859 268Q1873 267 1876 273Q1886 268 1891 276Q1899 287 1876 307L1878 316Q1859 325 1834 316L1836 308L1814 278L1806 279Q1806 273 1816 265L1819 267L1819 274L1837 295Z M1876 277Q1898 267 1877 301Z')
  g.clip(hull,'evenodd')
  if(img){
   // The original artwork covers one bay. Read only the can in the
   // second bay, at the native resolution of its final animation cel.
   const sx=img.width/960,sy=img.height/540
   const cut=SceneRaster.prepare(img,128,108,[(1803-960)*sx,244.5*sy,96*sx,81*sy])
   g.resetTransform();g.drawImage(cut,0,0)
  }else g.drawImage(plate,0,0,1920,540)
  cans.set(plate,{sprite,loose:!!img})
  return sprite
 }
 // Continue the three existing board joints and the curve of the
 // planter behind the can. Only the patch exposed during a lift changes.
 const stands=new WeakMap()
 function clearStand(g,plate,night){
  if(!stands.has(plate)){
   const tile=document.createElement('canvas')
   // Work on the native stage lattice. Reuse the neighbouring runs of
   // painted wood so the joins and the lantern light match at either hour.
   tile.width=200;tile.height=154
   const c=tile.getContext('2d')
   c.imageSmoothingEnabled=false
   const path=(d,color,w)=>{
    const p=new Path2D(d)
    if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
    else{c.fillStyle=color;c.fill(p)}
   }
   const wash=(x,l,colors)=>{
    const a=c.createLinearGradient(x,0,x+l,0)
    colors.forEach((color,i)=>a.addColorStop(i/(colors.length-1),color))
    return a
   }
   c.clip(new Path2D('M40 83L40 58L53 57L81 58L89 59Q99 45 115 46L124 45L129 48L128 53L126 55L124 55L123 64L139 65L168 79L168 132L160 132L155 143L147 147L72 147L70 136L71 117L56 102L45 90L41 87Z'))
   // Exact rows preserve the grain and the dark joint between boards.
   c.save()
   c.scale(-1,1)
   c.drawImage(plate,2401,401,36,34,-162,114,94,34)
   c.restore()
   const shade=c.createLinearGradient(0,115,0,141)
   shade.addColorStop(0,'#0b0817fd')
   shade.addColorStop(.46,night?'#0f061bbe':'#0c071770')
   shade.addColorStop(1,'#17091a12')
   path('M68 112H166V148H68Z',shade)
   const right=c.createLinearGradient(95,0,156,0)
   right.addColorStop(0,'#17091a00')
   right.addColorStop(1,night?'#0c0616f1':'#13091b77')
   path('M68 112H166V148H68Z',right)
   path('M107 133H148M91 133H99','#1f101d77',.8)
   path('M99 136H106M85 139H94M107 137H111','#fcaf6523',.8)
   // Inside post, narrow gap and the low rail beyond the planter.
   path('M94 38H126V112L118 115L94 115Z',wash(107,17,['#150e1e','#211523','#392226','#190f1c']))
   path('M123 54L141 63V107L123 103Z',wash(123,17,night?['#071329','#091b3a','#08152b']:['#132738','#153241','#142836']))
   path('M139 61L170 75V121L139 107Z',wash(139,30,night?['#230e13','#461914','#541d14','#692113','#501909']:['#2b1216','#512117','#642817','#632414','#562217']))
   path('M151 70V110','#361319',.95)
   path('M142 70V87M160 81V92M147 93V103M155 92V107','#32141a61',.85)
   path('M146 81V86M163 85V99M159 100V108','#db783023',.85)
   path('M153 78V99','#fd79421c',.8)
   path('M167 78V116','#331515',1)
   path('M116 39L135 47V61L116 52Z','#622917')
   path('M117 41L134 49',night?'#ef8234':'#b66836',1.1)
   path('M117 43L130 49',night?'#944420':'#814727',1.2)
   path('M118 52L133 60','#150b14',1.5)
   path('M119 93L169 118V134L119 109Z',wash(119,48,['#2c151b','#35201e','#441d19','#54251a']))
   path('M119 93L169 118',night?'#b4571d':'#8a4124',1.1)
   path('M119 93L169 118',night?'#ffaf457a':'#ffb6717a',.5)
   path('M136 101L140 103M153 110L161 114M148 106L150 107','#45201a',1.2)
   path('M149 110L155 113M153 116L157 118M130 106L134 108','#bd553425',1)
   path('M119 109L169 134','#100a18',1.5)
   path('M120 93L121 109M156 112L156 116','#35181a',.8)
   path('M139 64V102','#100d1d6c',1.2)
   // Taper of the tub. Preserve the highlight that falls across
   // the spout and carry its two curved joints across to the dark side.
   path('M84 43L113 43L111 56L108 57L102 117Q93 123 78 124Z','#140d1b')
   path('M82 43L112 43L110 54L84 58Z','#662819')
   path('M109 56L102 114','#160f1c',1.3)
   path('M37 54Q77 62 108 54L102 115Q94 122 72 122L39 108Z',wash(39,68,night?
    ['#8c3919','#b8501e','#dd5e1e','#be471a','#8b3415','#561f15','#35151b']:
    ['#87391f','#c04d22','#da5f25','#b44621','#873420','#5c251e','#38161d']))
   const glint=c.createRadialGradient(57,68,0,57,68,17)
   glint.addColorStop(0,'#ff914b71');glint.addColorStop(1,'#e8793100')
   path('M40 58H77V86H40Z',glint)
   const shadow=c.createLinearGradient(0,58,0,123)
   for(const [u,color] of [[0,'#1907176f'],[.18,'#42150f00'],[.72,'#47151c52'],[1,'#11081a99']])shadow.addColorStop(u,color)
   path('M35 57H107L102 115Q94 122 72 122L35 102Z',shadow)
   for(const d of ['M85 58Q100 57 109 53','M41 85Q82 92 104 85','M69 115Q93 115 103 111']){
    path(d,'#2c0e15',1.5)
    c.save();c.translate(0,1);path(d,'#e887477e',.85);c.restore()
   }
   for(const [x,y] of [[63,73],[68,95],[77,65],[55,82],[86,105],[51,70],[94,88]]){
    c.fillStyle='#3718123b'
    c.fillRect(x,y,1,2);c.fillRect(x+1,y-1,1,1)
    c.fillStyle='#ff924229';c.fillRect(x+1,y+1,1,1)
   }
   for(let k=0;k<940;k++){
    const x=44+round(((sin(k*37.23)+1)*261)%120),y=46+round(((sin(k*53.08)+1)*215)%75)
    c.fillStyle=k%2?'#c769421a':'#120b1d25';c.fillRect(x,y,k%3?1:2,1)
   }
   // Let the new pigment die away into the original along the outer
   // edge of the shadow, well clear of the lifted can's silhouette.
   c.globalCompositeOperation='destination-out'
   function soften(x,y,a,b,w,h){
    const fade=c.createLinearGradient(x,y,a,b)
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
    c.fillStyle=fade;c.fillRect(x+(w<0?6:0),y,w-(w<0?6:0),h)
   }
   soften(69,117,86,117,18,30)
   soften(154,124,143,124,-12,23)
   soften(66,147,66,140,93,-9)
   soften(40,56,49,56,10,36)
   soften(40,57,40,65,54,10)
   soften(51,89,59,83,32,28)
   soften(126,45,124,54,7,14)
   soften(134,59,131,68,15,14)
   soften(167,110,158,110,-10,18)
   stands.set(plate,tile)
  }
  g.drawImage(stands.get(plate),1770,215.25,150,115.5)
 }
 function lift(g,plate,job,night){
  const loose=cans.get(plate)?.loose
  if(!job?.deck&&!loose)return
  const amount=job?.deck?ease(job.age/.3)*ease((2.24-job.age)/.32):0
  if(!loose)clearStand(g,plate,night)
  g.save()
  if(loose){
   // The pot, railing, and moving light are already behind this sprite.
   // Keep the contact shadow attached to the boards until lift-off.
   if(amount<1){
    const alpha=g.globalAlpha
    g.globalAlpha*=(1-amount)
    g.fillStyle='#190e2385'
    g.beginPath();g.ellipse(1856,317,28,5,0,0,2*PI);g.fill()
    g.globalAlpha=alpha
   }
   if(!amount){
    g.drawImage(enamel(plate),1803,244.5,96,81)
    g.restore();return
   }
  }
  const x=1889+(job.x-1889)*amount,y=278+(job.y-278)*amount
  // On a clean floor, snap the cel's top left before rotating around
  // the grip. The first and last frames then match the resting can.
  if(loose)g.translate(snap(x-86)+86,snap(y-33.5)+33.5)
  else g.translate(snap(x),snap(y))
  g.rotate(-job.tilt*.38)
  g.drawImage(enamel(plate),-86,-33.5,96,81)
  g.restore()
 }
 function brass(g,night){
  const ink=night?'#150f22':'#41211b',edge=night?'#a07149':'#ffc976'
  const metal=g.createLinearGradient(4,0,29,0)
  const hues=night?['#482327','#785038','#af7842','#67412e','#3d1e24']:['#884128','#ca772c','#ffbe55','#bc5e28','#72321d']
  hues.forEach((c,i)=>metal.addColorStop(i*.25,c))
  g.lineJoin='round'
  const stroke=(d,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))}
  const handle='M7 -7C-5 -13 -3 10 7 10'
  const pipe='M22 8Q34 5 39 -18L43 -25'
  for(const [extra,c] of [[2.4,ink],[0,night?'#8d5536':'#c0712e']]){
   stroke(handle,2+extra,c);stroke(pipe,2.45+extra,c)
  }
  stroke('M31 1Q37 -5 38 -15',1,edge)
  stroke('M40 -27L46 -23',4,ink);stroke('M40 -27L46 -23',2,edge)
  const body=new Path2D('M6 -10Q17 -15 25 -10L28 10Q13 16 4 10Z')
  g.fillStyle=metal;g.fill(body);g.strokeStyle=ink;g.lineWidth=1.65;g.stroke(body)
  stroke('M6 7Q15 11 27 7',1.3,ink);stroke('M7 6Q15 10 26 6',1,edge)
  g.fillStyle=ink;g.beginPath();g.ellipse(15.5,-10,10.6,3.1,0,0,2*PI);g.fill()
  stroke('M6 -10Q13 -5 25 -10',1.3,edge)
  stroke('M9 -6L8 4',1.5,edge)
 }
 function stream(g,s,job,night){
  if(!job)return
  const {x,y,dir,tilt,age,deck,bed}=job
  const angle=tilt*(deck?.38:.32)
  if(!deck){
   g.save();g.translate(snap(x),snap(y));g.scale(dir,1)
   g.rotate(angle);brass(g,night);g.restore()
  }
  if(age<.5||age>1.94)return
  const reach=deck?78:43,high=deck?-6:-25
  const u=x+dir*(reach*cos(angle)-high*sin(angle)),v=y+reach*sin(angle)+high*cos(angle)
  const [end,bottom]=bed.rim
  const d=clamp((age-.5)/.17),finish=clamp((age-1.74)/.2)
  const drops=deck?4:1
  for(let j=0;j<drops;j++){
   const [a,b]=[end+3*(j-1),bottom-1]
   const color=night?'#a1bedec7':'#d3f6ffe6'
   const depth=max(6,b-v)
   for(let k=0;k<=depth;k+=.75){
    const r=k/depth
    if(r>d||r<finish)continue
    const offset=r**.61
    const xx=u+(a-u)*offset+dir*1.9*sin(PI*offset)
    const phase=(r*3-age*6+j)*PI
    g.fillStyle=sin(phase)>.4?color:night?'#6994bd96':'#67b4d6d1'
    g.fillRect(snap(xx),snap(v+k),j?.75:1.5,1.5)
   }
  }
  if(d<1||s.calm)return
  for(let i=0;i<9;i++){
   const q=(age*2.65+i*.37)%1
   g.fillStyle=i%2?'#cdf3ffb0':'#fffedbbe'
   g.fillRect(snap(end+(i-4)*q*3.7),snap(bottom-(5+i%4)*sin(q*PI)),1.5,1.5)
  }
 }
 function beads(g,s,v){
  const dew=v.fx.dew
  if(!dew||dew.room!==s.room||s.calm)return
  const age=v.t-dew.time
  if(age>8)return
  const [x,y]=beds[dew.pot].rim
  g.save()
  for(let i=0;i<8;i++){
   const t=(age-i*.53)/2.7
   if(t<=0||t>=1)continue
   const xx=snap(x+sin(i*5.17)*13),yy=snap(y-2+7*t*t)
   g.globalAlpha=sin(t*PI)*.72;g.fillStyle='#83a5ad'
   g.fillRect(xx,yy,1.5,2.25);g.fillStyle='#e6fcff';g.fillRect(xx,yy,.75,.75)
  }
  g.restore()
 }
 return {begin,update,lift,stream,beads,enamel}
})()
