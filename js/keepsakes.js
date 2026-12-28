/* Small things he brings home. All of these can be found independently
   of the Night Line, and none of the old routes depend on them. */
(()=>{
 'use strict'
 const {PI,round,min,max,cos,sin,floor}=Math,tau=PI*2
 const clamp=x=>max(0,min(1,x))
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disk(g,x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
 }
 function glow(g,x,y,r,c){
  const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00')
  box(g,x-r,y-r,r*2,r*2,d)
 }
 function line(g,x,y,u,v,c,w){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function sprite(g,x,y,rows,colors,k){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const col=colors[rows[j][i]]
   if(col)box(g,x+i*k,y+j*k,k,k,col)
  }
 }
 function bird(g,x,y,k){
  sprite(g,x,y,[
   '    aa       ','   abba      ','  abbbba     ','  abawba     ',' ooabbcba    ','  awwcbba   a',
   '  awwcdbbaabb','  aowcdccccba','   aoowbbba  ','    aaoaaa   ','      a a    ','     aa aa   '
  ],{a:'#351c21',b:'#419ca7',d:'#284265',c:'#195272',o:'#ef9b38',w:'#ffefcb'},k)
 }
 function marks(g,h,m){
  const x=480,y=264
  for(let j=0;j<60;j++){
   const a=j*tau/60,u=sin(a),v=-cos(a)
   line(g,x+u*81,y+v*81,x+u*(j%5?79:75),y+v*(j%5?79:75),'#875336',j%5?.6:1.5)
   if(!(j%5)){
    g.font='700 20px Cedar';g.fillStyle=j?'#372533':'#922819';g.textAlign='center'
    PanelType.draw(g,j/5||12,x+u*65,y+v*65+7,20)
   }
  }
  for(const [a,len,width] of [[(h+m/60)*tau/12,37,6],[m*tau/60,54,4]]){
   line(g,x-sin(a)*12,y+cos(a)*12,x+sin(a)*len,y-cos(a)*len,'#321c24',width)
  }
  disk(g,x,y,6,6,'#6d351a');disk(g,x,y,4,4,'#cc8c36');disk(g,x-1,y-1,1.5,1.5,'#ffe995')
 }
 // Trace the very same woodwork and brass weights that the player sees
 // in close-up. Hands, hatch, winders and pendulum remain independent.
 let caseCel,caseKey,housing
 const clockMinutes=s=>Clockwork.minutes(s)
 // The bird leans out for each call, then goes back into the dark.
 let called=-99,calls=0
 const gap=1.15
 function out(){
  const u=now-called
  if(u<0||u>calls*gap)return 0
  return min(1,u*7,(calls*gap-u)*5)
 }
 const nod=()=>out()&&sin(min(1,(now-called)%gap/.8)*tau)
 function clockCase(){
  const image=Discover.art('cuckoo')
  if(!image)return null
  const src=document.createElement('canvas')
  src.width=1080;src.height=1080
  const p=src.getContext('2d')
  p.scale(2,2);p.translate(-210,0)
  const outline=new Path2D('M469 24 L470 10 L479 2 L490 9 L491 25 L616 113 L660 145 L729 203 L707 234 L685 224 L689 251 L679 285 L665 269 L664 293 L677 305 L667 307 L683 326 L674 326 L687 346 L679 346 L691 364 L674 362 L668 372 L689 374 L689 392 L650 393 L643 413 L627 409 L619 431 L597 438 L582 420 L562 420 L560 466 L571 481 L572 504 L565 528 L556 535 L542 514 L543 480 L554 467 L554 421 L529 421 L513 431 L480 440 L439 426 L406 421 L406 466 L417 484 L417 505 L410 527 L403 536 L390 518 L387 483 L398 467 L398 421 L375 421 L360 439 L338 431 L331 410 L314 415 L305 391 L268 391 L268 375 L285 367 L266 362 L280 350 L270 346 L288 328 L274 325 L293 307 L281 303 L297 278 L296 251 L278 291 L265 272 L271 235 L282 219 L247 234 L224 203 L336 120 L429 54 Z')
  p.clip(outline);p.drawImage(image,0,0,960,540)
  return SceneRaster.prepare(src,78,78,null,true)
 }
 function wallClock(g,s,t,night,dawn){
  housing??=clockCase()
  if(!housing)return
  const d=s.discover,minutes=floor(clockMinutes(s)),live=Clockwork.going(s)
  const swing=live?round(sin(t*3)*5):0
  const light=night?2:dawn?1:0,rain=round(s.rain*4)
  const bow=round(nod()*2),seen=out()>.4
  const key=[live,minutes,d.clockKey,swing,light,rain,s.lamps.music,seen,bow].join('/')
  if(!caseCel){
   caseCel=document.createElement('canvas')
   caseCel.width=92;caseCel.height=90
  }
  if(key!==caseKey){
   caseKey=key
   const c=caseCel.getContext('2d')
   c.clearRect(0,0,92,90)
   c.save()
   c.translate(46,40)
   c.scale(78/540,78/540)
   c.translate(-480,-264)
   line(c,480,427,480+swing*7,491,'#542410',9)
   line(c,477,427,477+swing*7,491,'#ffc464',4)
   disk(c,480+swing*7,493,20,21,'#411b14')
   disk(c,480+swing*7,492,16,17,'#c07928')
   disk(c,477+swing*7,486,13,12,'#ffdd75')
   c.restore()
   c.save()
   c.shadowOffsetX=3;c.shadowOffsetY=3;c.shadowBlur=2;c.shadowColor='#210a12a3'
   c.drawImage(housing,7,2)
   c.restore()
   for(let j=0;j<12;j++){
    const a=j*tau/12
    disk(c,46+11.5*sin(a),40-11.5*cos(a),j%3?.65:1,j%3?.65:1,'#65341a')
   }
   for(const [period,len,w] of [[720,7,1.91],[60,10,1.36]]){
    const a=minutes*tau/period
    line(c,46-sin(a),40+cos(a),46+sin(a)*len,40-cos(a)*len,'#291920',w)
   }
   disk(c,46,40,1.72,1.72,'#693714');disk(c,46,40,.75,.75,'#f7b347')
   if(seen)bird(c,41,18+bow*.6,.78)
   if(d.cuckoo||d.clockKey){
    line(c,63,46,67,45,'#f6b757',1.4)
    disk(c,67,45.5,1.4,1.6,'#7b3516');disk(c,67,45,1,1,'#ffc469')
   }
   c.globalCompositeOperation='source-atop'
   const cast=c.createLinearGradient(38,1,50,78)
   cast.addColorStop(0,night?'#100e2b9e':dawn?'#65251d3b':'#200c1a2b')
   cast.addColorStop(1,night?'#7e34161b':'#ff984211')
   box(c,0,0,92,90,cast)
   if(night&&s.lamps.music===false)box(c,0,0,92,90,'#0e103853')
   if(rain)box(c,0,0,92,90,'rgba(30,39,76,'+rain*.045+')')
   c.globalCompositeOperation='source-over'
  }
  SceneRaster.stamp(g,caseCel,159.75,98.25,46,40)
 }
 // The close-up was painted on a sunny afternoon, with light falling
 // across the boards to the left. Even those boards out to the shade on
 // the right. The grain and the knots are kept.
 const boards=[0,0,773,0,773,84,697,134,627,174,580,215,511,259,464,290,395,348,389,372,430,406,459,418,459,685,546,714,615,766,668,760,668,941,0,941]
 let shadeCel
 function shaded(img){
  if(shadeCel!==undefined)return shadeCel
  const W=img.naturalWidth,H=img.naturalHeight,el=document.createElement('canvas')
  el.width=W;el.height=H
  const c=el.getContext('2d',{willReadFrequently:true}),mask=new Path2D()
  for(let i=0;i<boards.length;i+=2)mask.lineTo(boards[i],boards[i+1])
  try{
   c.fill(mask)
   const wall=c.getImageData(0,0,W,H).data
   c.drawImage(img,0,0)
   const all=c.getImageData(0,0,W,H),q=all.data,cell=11,cols=Math.ceil(W/cell),rows=Math.ceil(H/cell)
   const mean=(x0,x1,y0,y1,inside)=>{
    const sum=[0,0,0];let n=0
    for(let y=max(0,y0);y<min(H,y1);y+=2)for(let x=max(0,x0);x<min(W,x1);x+=2){
     const k=(y*W+x)*4
     if(inside&&!wall[k+3])continue
     n++;for(let j=0;j<3;j++)sum[j]+=q[k+j]
    }
    return n&&sum.map(v=>v/n)
   }
   const dark=mean(1380,1560,0,H,false),grid=[]
   for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
    const m=u*cell<800&&mean(u*cell-6,(u+1)*cell+6,v*cell-6,(v+1)*cell+6,true)
    grid.push(m?m.map((a,j)=>min(1,dark[j]/a)):null)
   }
   for(let y=0;y<H;y++)for(let x=0;x<773;x++){
    const k=(y*W+x)*4
    if(!wall[k+3])continue
    const fx=max(0,x/cell-.5),fy=max(0,y/cell-.5),u=floor(fx),v=floor(fy)
    let n=0;const gain=[0,0,0]
    for(const [du,dv] of [[0,0],[1,0],[0,1],[1,1]]){
     const m=grid[min(rows-1,v+dv)*cols+min(cols-1,u+du)],w=(du?fx-u:1-fx+u)*(dv?fy-v:1-fy+v)
     if(m){n+=w;for(let j=0;j<3;j++)gain[j]+=m[j]*w}
    }
    if(n)for(let j=0;j<3;j++)q[k+j]*=gain[j]/n
   }
   c.putImageData(all,0,0)
   shadeCel=el
  }catch{shadeCel=null}
  return shadeCel
 }
 // A screen rarely has the plate's shape. Run the same boards on past its
 // edges, butting a fresh length onto each one the clock hangs in front of.
 const seams=[34,141,292,441,533,640,768,896,993,1129,1285,1419,1545]
 // Rows of bare wood above and below the clock on the boards behind it. Four
 // of the ends have the finial or a pine cone right at the edge.
 const bare=[[190,135,66,0,66,100,150],[140,140,0,140,0,0,140]]
 let further
 function wall(img,ex,ey){
  const key=ex+'/'+ey
  if(further?.key!==key)further={key,cels:new Map()}
  if(further.cels.has(img))return further.cels.get(img)
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,el=document.createElement('canvas')
  el.width=W+2*ex;el.height=H+2*ey
  const c=el.getContext('2d',{willReadFrequently:true})
  c.drawImage(img,ex,ey)
  // Row k beyond the edge repeats row k inside it, turning back before
  // anything that hangs there.
  const fold=(k,n)=>{k%=2*n;return k<n?k:2*n-1-k}
  const run=(from,to,deep)=>{
   for(let k=0;k<ey;k++){
    const v=fold(k,deep)
    c.drawImage(img,from,v,to-from,1,ex+from,ey-1-k,to-from,1)
    c.drawImage(img,from,H-1-v,to-from,1,ex+from,ey+H+k,to-from,1)
   }
  }
  if(ey){
   run(0,292,H);run(292,441,250);run(1285,1419,360);run(1419,W,H)
   try{
    const art=document.createElement('canvas');art.width=W;art.height=H
    const a=art.getContext('2d',{willReadFrequently:true});a.drawImage(img,0,0)
    const q=a.getImageData(0,0,W,H).data
    // The mean colour of one board around row y, clear of its grooves.
    const tone=(from,to,y)=>{
     const sum=[0,0,0],a=max(0,y-16),b=min(H,y+17)
     for(let v=a;v<b;v+=2)for(let x=from+4;x<to-4;x+=2)for(let j=0;j<3;j++)sum[j]+=q[(v*W+x)*4+j]
     const n=Math.ceil((b-a)/2)*Math.ceil((to-from-8)/2)
     return sum.map(v=>v/n)
    }
    const edge=(from,to,low)=>{
     const sum=[0,0,0]
     for(let y=0;y<4;y++)for(let x=from+4;x<to-4;x++)for(let j=0;j<3;j++)sum[j]+=q[((low?H-1-y:y)*W+x)*4+j]
     return sum.map(v=>v/(to-from-8)/4)
    }
    for(let i=3;i<10;i++){
     const from=seams[i],to=seams[i+1],[u,v]=i%2?[1419,1545]:[1285,1419],deep=i%2?H:360
     for(const low of [false,true]){
      const clear=bare[+low][i-3]
      const aim=edge(from,to,low)
      const strip=c.createImageData(to-from,ey),p=strip.data
      for(let y=0;y<ey;y++){
       const k=low?y:ey-1-y,row=low?H-1-fold(k,deep):fold(k,deep),own=tone(u,v,row),gain=aim.map((n,j)=>n/own[j])
       const same=low?H-1-k:k,w=clear?max(0,min(1,(clear-k)/30)):0,shade=w&&tone(from,to,same).map((n,j)=>aim[j]/n)
       for(let x=0;x<to-from;x++){
        const near=round(x*(v-u-1)/(to-from-1)),n=(row*W+(i%4<2?u+near:v-1-near))*4,o=(y*(to-from)+x)*4
        // The board runs on by itself first, then eases into the fresh length.
        const m=(same*W+from+x)*4
        for(let j=0;j<3;j++)p[o+j]=(w&&q[m+j]*shade[j]*w)+q[n+j]*gain[j]*(1-w)
        p[o+3]=255
       }
      }
      c.putImageData(strip,ex+from,low?ey+H:0)
     }
    }
   }catch{run(441,1285,4)}
  }
  for(let k=0;k<ex;k++){
   const u=ex+fold(k,280)
   c.drawImage(el,u,0,1,el.height,ex-1-k,0,1,el.height)
   c.drawImage(el,2*ex+W-1-u,0,1,el.height,ex+W+k,0,1,el.height)
  }
  further.cels.set(img,el)
  return el
 }
 // No sun on the wall in rain or after dark, and only the lamp at night.
 function light(g,s,paint,img){
  const u=WeatherArt.hour(s),dull=max(u.night,min(1,s.rain*1.2)),cel=dull>.02&&shaded(img)
  if(cel){g.globalAlpha=dull;paint(cel);g.globalAlpha=1}
 }
 function evening(g,s,x,y){
  const u=WeatherArt.hour(s).night
  if(u<.02)return
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=u
  const lamp=g.createRadialGradient(480,250,120,480,250,620)
  if(s.lamps.music===false){lamp.addColorStop(0,'#7d7fb4');lamp.addColorStop(1,'#3d3f74')}
  else{lamp.addColorStop(0,'#f2d9bd');lamp.addColorStop(.5,'#b08a8c');lamp.addColorStop(1,'#5b4569')}
  g.fillStyle=lamp;g.fillRect(-x,-y,960+2*x,540+2*y);g.restore()
 }
 // The wall carries on x and y past each side of the plate.
 function clock(g,s,t,x=0,y=0){
  const d=s.discover,img=Discover.art('cuckoo')
  if(!img)return
  const mended=d.cuckoo,running=Clockwork.going(s),minutes=clockMinutes(s)
  g.save()
  const grain=(img.naturalWidth||img.width)/960
  const paint=x||y?plate=>g.drawImage(wall(plate,round(x*grain),round(y*grain)),-x,-y,960+2*x,540+2*y):plate=>g.drawImage(plate,0,0,960,540)
  paint(img);light(g,s,paint,img);marks(g,floor(minutes/60)%12,minutes%60)
  if(mended||d.clockKey){
   line(g,596,310,618,307,'#70371b',7);line(g,596,308,618,305,'#e2a53b',4)
   for(const y of [299,312]){
    disk(g,620,y,9,8,'#642b17');disk(g,620,y,7,6,'#f0bc4e');disk(g,620,y,5,4,'#83411e')
   }
  }
  const slide=running?sin(t*3)*32:0
  line(g,480,427,480+slide,491,'#3c1a20',6);line(g,479,427,479+slide,491,'#ffc360',2)
  disk(g,480+slide,493,18,20,'#502516');disk(g,480+slide,492,15,17,'#be7321')
  disk(g,478+slide,488,12,13,'#ffd062')
  const peep=out()
  if(peep){
   g.save();g.beginPath();g.rect(440,70,96,87);g.clip()
   bird(g,454,round(108+(1-peep)*50+nod()*5),3.7);g.restore()
  }
  if(mended){
   box(g,382,372,194,42,'#271318')
   box(g,397,377,164,32,'#60351c')
   // The notebook lies flat behind the drawer front, with the folded
   // direction slip tucked into its top edge.
   box(g,404,378,150,28,'#391e15')
   box(g,404,378,148,25,'#843621')
   box(g,406,379,144,4,'#b15a2c')
   box(g,413,382,129,1,'#eab861')
   box(g,413,397,129,1,'#d28a49')
   for(const x of [417,422,534,539]){
    box(g,x,383,2,14,'#ecbb69');box(g,x+2,383,1,14,'#6d2719')
   }
   for(const x of [432,444,456]){
    disk(g,x,390,6,6,'#64351a');disk(g,x,390,5,5,'#e5a553');disk(g,x,390,3,3,'#78411e')
   }
   box(g,465,377,58,21,'#6d3218');box(g,467,377,54,18,'#f6d6a3')
   box(g,469,377,11,18,'#dcb884');box(g,479,377,1,18,'#b2885a')
   for(const y of [380,385,390])box(g,484,y,y===390?17:30,1,'#936541')
   box(g,513,397,5,8,'#c53c23')
   g.drawImage(img,654,651,357,76,375,403,208,41)
  }
  evening(g,s,x,y)
  g.restore()
 }
 function sing(s,api,n,loud){
  called=now;calls=n;due=0;volume=loud
 }
 // One call at each beat, however many are owed.
 let due=9,volume=0
 function chorus(api){
  if(due<calls&&now>=called+due*gap){due++;api.fx('cuckoo',volume)}
 }
 function inspect(s,api){
  const d=s.discover
  api.show('The clockmaker’s drawer',host=>{
   let view
   function front(){
    view?.destroy()
    view=face(host,s,api,()=>{
     view.destroy();api.fx('slider',.4)
     view=Clockwork.inside(host,s,api,()=>{
      const first=d.cuckoo&&!d.clockShown
      api.fx('slider',.4);front()
      if(first){d.clockShown=true;sing(s,api,3,.9);api.dog(196,372);api.save()}
     })
    })
   }
   front()
   return {key:e=>view.key(e),destroy(){view.destroy()}}
  })
 }
 function face(host,s,api,open){
  const d=s.discover
  host.innerHTML='<div class="ck-room"><canvas width="1168" height="657" tabindex="0" role="application" aria-label="Cuckoo clock. Enter opens the dial. Once it runs, the arrows set the hands."></canvas><section><p></p><small></small><nav><button>Open the dial</button></nav></section></div>'
  const el=host.querySelector('canvas'),c=el.getContext('2d'),note=host.querySelector('p'),small=host.querySelector('small')
  const unwatch=PanelType.watch(el)
  const fine=1168/960
  let raf,hand=null,k=1,left=0,top=0
  // An upright screen comes in closer, on the clock itself.
  const observer=new ResizeObserver(resize)
  function resize(){
   const {width:w,height:h}=host.getBoundingClientRect()
   if(!w||!h)return
   k=w/h<=1.2?Math.min(1.62*w/960,1.25*h/540):Math.min(w/960,h/540)
   left=(w/k-960)/2;top=(h/k-540)/2
   el.width=round(w/k*fine);el.height=round(h/k*fine)
   c.setTransform(fine,0,0,fine,left*fine,top*fine)
  }
  resize();observer.observe(host)
  Clockwork.follow(s)
  note.textContent=d.cuckoo?'Inside, a folded note. “On the old road, ring your bell when the flowers turn blue.”':
   'It stopped at half past eight. Something rattles behind the dial.'
  if(d.cuckoo)window.CedarLibrary?.drawer(s,api,note)
  function text(){
   const say=!Clockwork.going(s)?'':'The radio says '+UI.clock(s.minute)+'.'+(Math.abs(d.clockwork.off)<1?'':' Drag the long hand to set the clock.')
   if(small.textContent!==say)small.textContent=say
  }
  function loop(ms){
   text();clock(c,s,s.calm?0:ms/1000,Math.max(0,left),Math.max(0,top))
   raf=requestAnimationFrame(loop)
  }
  const point=e=>{
   const u=el.getBoundingClientRect()
   return [(e.clientX-u.left)/k-left,(e.clientY-u.top)/k-top]
  }
  // The long hand carries the short one, an hour to the turn. The bird
  // answers each time it passes twelve.
  function turn(by){
   const was=clockMinutes(s)
   Clockwork.setHands(s,by)
   const is=was+by
   if(floor(is/60)!==floor(was/60)){sing(s,api,1,.7);api.fx('click',.4)}
  }
  host.querySelector('button').onclick=open
  el.onpointerdown=e=>{
   if(e.button||hand)return
   const [x,y]=point(e)
   if(d.cuckoo&&x>=375&&x<=585&&y>=355&&y<=442){host.querySelector('.cl-drawer')?.click();return}
   if(Math.hypot(x-480,y-264)<104){
    hand={id:e.pointerId,a:Math.atan2(y-264,x-480),x,y,moved:false}
    el.setPointerCapture(e.pointerId)
   }
  }
  el.onpointermove=e=>{
   if(!hand||hand.id!==e.pointerId)return
   const [x,y]=point(e)
   if(!hand.moved&&Math.hypot(x-hand.x,y-hand.y)<8)return
   hand.moved=true
   if(!Clockwork.going(s)||Math.hypot(x-480,y-264)<12)return
   const a=Math.atan2(y-264,x-480),q=Math.atan2(sin(a-hand.a),cos(a-hand.a))
   hand.a=a;turn(q*60/tau)
  }
  el.onpointerup=el.onpointercancel=e=>{
   if(!hand||hand.id!==e.pointerId)return
   const {moved}=hand;hand=null
   if(moved){Clockwork.settle(s);api.fx('click',.4);api.save()}
   else if(e.type==='pointerup')open()
  }
  loop(0);el.focus({preventScroll:true})
  return {key(e){
   if(e.key==='Enter'||e.key===' '){
    if(e.target instanceof HTMLButtonElement)return false
    if(!e.repeat)open()
    return true
   }
   const by={ArrowLeft:-1,ArrowRight:1,ArrowDown:-10,ArrowUp:10}[e.key]
   if(!by)return false
   if(Clockwork.going(s)){turn(by);api.save()}
   return true
  },destroy(){unwatch();observer.disconnect();cancelAnimationFrame(raf)}}
 }
 let croaked=-7,now=0,opened=-10,hour=null
 const details=new Map()
 function detail(key,w,h,night,draw){
  const name=key+night
  if(!details.has(name)){
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   const a=c.getContext('2d')
   draw(a,SceneRaster.pens(a))
   if(night){
    a.resetTransform();a.globalCompositeOperation='source-atop'
    box(a,0,0,w,h,night)
   }
   details.set(name,c)
  }
  return details.get(name)
 }
 function treeFrog(g,{dot,box:b,line:l,oval:o}){
  g.translate(19,21)
  const d='#211f17',a='#364410',m='#739223',v='#adc538',h='#e8e764',k='#f6dd89'
  for(let j of [-1,1]){
   o(10*j,-4,5,5,d);o(10*j,-5,4,4,m);o(11*j,-5,3,3,a)
   dot(10*j-1,-9,v,3);dot(11*j,-8,h,2)
  }
  o(0,-8,12,8,d);o(0,-9,11,7,m);o(-1,-10,10,5,v)
  o(0,-5,8,5,a);o(0,-5,7,4,k);o(-1,-5,5,3,'#fff1b3')
  o(-1,-10,9,3,m);dot(-7,-8,d,13);dot(-9,-9,d,2);dot(6,-9,d,2)
  dot(-5,-14,h,6);dot(-3,-11,a);dot(1,-11,a)
  for(const j of [-1,1]){
   const x=j*7
   o(x,-14,4,4,d);o(x,-14,3,3,v);o(x-1,-14,2,2,'#b3621d')
   o(x-1,-14,2,1,'#20130e');dot(x-2,-15,'#fffdda')
   dot(x-2,-17,h,3)
   l(x,-6,x+j,0,d,3);l(x,-6,x+j,-1,j<0?v:m,2);dot(x,-5,h)
   for(let i=0;i<3;i++){
    const u=x+j*2+(i-1)*3
    dot(u,2,d,3);dot(u,1,'#eda243',2);dot(u,1,k)
   }
  }
 }
 function barrel(g,s,t,night,frog){
  const x=1683,y=304
  const shade=night?'#1214389f':''
  const wood=detail('barrel',124,110,shade,(p)=>{
   const c=SceneRaster.illustration(Scene.art('planters'),[59,668,514,557],61,65)
   p.drawImage(c,62-round(c.width/2),92-c.height)
   p.globalCompositeOperation='source-atop'
   const cast=p.createLinearGradient(28,18,57,92)
   cast.addColorStop(0,'#ffd66929');cast.addColorStop(.39,'#71251906');cast.addColorStop(1,'#2e0d2191')
   box(p,0,0,124,110,cast)
   p.globalCompositeOperation='source-over'
  })
  disk(g,x+6,y,39,8,'#250d1846');disk(g,x+1,y-1,31,6,'#240e177b');disk(g,x,y-2,27,5,'#25101cca')
  SceneRaster.stamp(g,wood,x,y,62,91)
  const dt=now-croaked
  if(dt>=0&&dt<1.35||s.rain>.32){
   const rain=dt>=1.35
   const phase=rain?t*1.7%1:dt/1.35
   g.save();g.translate(x+(rain?-7:0),y-55)
   g.scale(1,.18);g.beginPath();g.arc(0,0,4+phase*14,0,tau)
   g.strokeStyle='rgba(234,245,232,'+(.61*(1-phase))+')';g.lineWidth=1.5;g.stroke();g.restore()
  }
  if(!frog)return
  const jump=dt<.6?round(14*sin(PI*dt/.6)):0
  disk(g,x+3,y-52,12,1.5,'#141e22a3')
  SceneRaster.stamp(g,detail('frog',38,25,shade,treeFrog),x+3,y-53-jump,19,21)
  if(dt<1)disk(g,x+2,y-56-jump,5,3+2*sin(dt*19),night?'#85846a':'#ffe88e')
  if(jump<2){
   // Reflected light in front of the toes, broken by the two feet.
   disk(g,x+3,y-50.9,11,1.25,night?'#0b1939cc':'#15402fa8')
   const ripple=night?'#628099':'#ffda71'
   line(g,x-9,y-51,x-4,y-50.4,ripple,.82)
   line(g,x+6,y-50.7,x+14,y-51.5,ripple,.78)
  }
 }
 function fire(g,x,y,t,i,scale){
  const f=.4+.6*(.5+.5*sin(t*2+i*4))
  g.save();g.globalAlpha*=f;glow(g,x,y,12*scale,'#baff538e')
  box(g,x-scale,y-scale,2*scale,2*scale,'#ffffac');g.restore()
 }
 // The same glass and lid as the meadow, with a second drawing at the
 // physical size of the little ledge between the field book and glasses.
 function jar(g,x,y,t,n,k){
  const small=k<1,z=small?k*SceneRaster.scale:k
  const a=round(z*22),h=round(z*46)
  const art=detail('jar'+(small?'S':'L')+(n===3),2*a,h+5,'',(c,p)=>{
   const {dot:d,line:l,oval:o,box:b}=p
   c.translate(a,h)
   const w=round(16*z),r=w-3,u=round(30*z),v=round(38*z),depth=round(3*z)
   const ink='#15272e',rim='#95c4af'
   if(small){
    o(1,0,w+3,3,'#3a1b1ab5');o(0,0,w,2,'#281221b0')
   }
   for(let i=-w;i<=w;i++){
    const f=Math.sqrt(1-(i/w)**2),top=round(-u-4*z*f),base=round(-5*z+4*z*f)
    const j=i/w,col=Math.abs(j)>.86?'#43928a92':j<-.4?'#95ba9f80':'#3b827669'
    b(i,top,1,base-top,col)
    if(Math.abs(j)>.64)d(i,top,ink)
    d(i,base,ink);d(i,base-1,rim)
    if(Math.abs(j)>.98)b(i,top+1,1,base-top-1,ink)
   }
   o(0,-v+3,r,depth+2,'#2a6c66ce')
   l(-r,-v,-r,-u-3,ink);l(r,-v,r,-u-3,ink)
   o(0,-v,r+1,depth+1,ink);o(0,-v,r,depth,rim);o(0,-v,r-2,depth-1,'#143038')
   b(1-w,-u+1,1,u-7,rim);b(3-w,-u,round(1.5*z),round(u*.47),'#eaffd0')
   b(3-w,-u+u*.55,1,round(z*4),'#dce6af')
   b(w-3,-u+3,1,u-10,'#bbf5dc');d(5-w,-u-2,'#fffec2',round(6*z))
   d(-r+3,-3,'#e8efb8',round(9*z));d(-r+1,-v-1,'#ffffc6',round(z*6))
   if(n===3){
    b(-r,-v-depth,r*2+1,depth*2+1,'#311c22')
    b(-r+1,-v-depth+1,r*2-1,depth*2-1,'#9b5728')
    for(let i=-r+1;i<r-2;i+=3)b(i,-v+1,1,depth-1,'#4a2321')
    o(0,-v-depth,r,depth,'#40281e');o(0,-v-depth,r-1,depth-1,'#ce8b42')
    d(-r+1,-v-depth+1,'#ffde83',r)
    for(const i of [-5,0,5])d(i,-v-depth,'#471f1a',2)
   }
  })
  if(small)SceneRaster.stamp(g,art,x,y,a,h)
  else g.drawImage(art,round(x)-a,round(y)-h)
  g.save();g.translate(x,y);g.scale(k,k)
  if(n>0)glow(g,0,-17,32,'#c8f77742')
  for(let j=0;j<n;j++)fire(g,8*sin(t+j*2),-16+10*sin(t*1.37+j*3.8),t,j,1.52)
  g.restore()
 }
 function bugs(s,api){
  const d=s.discover
  api.show('A jar of stars',host=>{
   host.innerHTML='<div class="ck-flies"><canvas tabindex="0" aria-label="Move the jar with a finger or the arrows. Let each firefly settle at the rim."></canvas><p></p></div>'
   const c=host.querySelector('canvas'),g=c.getContext('2d'),q=host.querySelector('p')
   const img=Discover.art('meadow')
   let W=0,H=0,x,y,u,v,back,last=0,raf,t=0,count=0,done=false
   const held=new Set()
   const lights=Array.from({length:8},()=>({f:0}))
   // The meadow fills the window, one of its painted pixels to one of ours.
   // An upright phone sees a taller slice, with the lights in two columns.
   function resize(){
    const r=c.getBoundingClientRect(),a=clamp((r.width/r.height-.4)/2)*2+.4
    if(!r.width)return
    const w=a<.95?430:768,h=round(w/a)
    if(w===W&&h===H)return
    x=W?x/W*w:.51*w;y=H?y/H*h:h-(w<768?.19*h:56);u=x;v=y
    W=c.width=w;H=c.height=h;g.imageSmoothingEnabled=false
    const cols=w<768?2:4,rows=8/cols
    lights.forEach((b,i)=>{
     b.x=w*.13+i%cols*w*.74/(cols-1)
     b.y=h*.27+floor(i/cols)*h*(rows===2?.38:.17)
    })
    back=document.createElement('canvas');back.width=w;back.height=h
    const p=back.getContext('2d'),iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
    const k=min(1,ih/h,iw/w),sw=w*k,sh=h*k
    p.imageSmoothingEnabled=false
    p.drawImage(img,round((iw-sw)*(w<768?.8:1)),round(clamp((ih*.48-sh/2)/(ih-sh||1))*(ih-sh)),sw,sh,0,0,w,h)
    // It's never too light to see them, even in the first of the dusk.
    WeatherArt.grade(p,0,0,w,h,{...s,minute:s.minute>720?max(s.minute,1100):min(s.minute,337)})
   }
   function shower(){
    if(s.rain<.05||s.calm)return
    const {line}=SceneRaster.pens(g)
    g.save();g.globalAlpha=.34*s.rain
    for(let i=0;i<W*H/2700;i++){
     const q=Math.abs(sin(i*78.2)*431.7)%1,l=round(7+8*q)
     const y=(Math.abs(sin(i*31.7)*917.3)%1+t*(.75+.6*q))%1*(H+20)-20
     const x=Math.abs(sin(i*12.9)*653.1)%1*(W+30)-y*.13
     line(round(x),round(y),round(x-l*.2),round(y)+l,'#c4e6ff')
    }
    g.restore()
   }
   q.textContent='Hold the mouth of the jar under three little lights.'
   function move(e){
    const r=c.getBoundingClientRect()
    u=(e.clientX-r.left)*W/r.width;v=(e.clientY-r.top)*H/r.height+69
   }
   c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);move(e)}
   c.onpointermove=e=>{if(e.buttons)move(e)}
   const release=e=>held.delete(e.key)
   window.addEventListener('keyup',release)
   function draw(ms){
    const dt=min(.07,(ms-last)/1000);last=ms;t+=dt
    if(!done){
     u=clamp((u+dt*250*(held.has('ArrowRight')-held.has('ArrowLeft')))/W)*W
     v=clamp((v+dt*250*(held.has('ArrowDown')-held.has('ArrowUp'))-71)/(H-83))*(H-83)+71
     x+=(u-x)*min(1,dt*10);y+=(v-y)*min(1,dt*10)
    }
    g.drawImage(back,0,0)
    shower()
    for(const [i,b] of lights.entries()){
     if(b.caught)continue
     const a=s.calm?0:t,px=b.x+34*sin(.54*a+i*12),py=b.y+23*cos(.81*a+i*2)
     const close=Math.hypot(px-x,py-y+70)<48
     b.f=clamp(b.f+dt*(close?1.4:-2.7))
     fire(g,px*(1-b.f)+x*b.f,py*(1-b.f)+(y-47)*b.f,s.calm?i:t,i,2.7)
     if(!done&&b.f===1){
      b.caught=true;api.fx('peg',.56)
      if(++count===3){
       done=true;d.jarDay=s.day;d.jarUntil=s.elapsed+540;api.save();api.fx('chime')
       q.textContent='Tonight the bedroom will have its own stars.'
      }
     }
    }
    jar(g,x,y,t,count,1.8);raf=requestAnimationFrame(draw)
   }
   const observer=new ResizeObserver(resize)
   resize();observer.observe(c)
   c.focus();draw(0)
   return {key(e){
    if(done&&['Enter',' '].includes(e.key)){api.close();return true}
    if(!e.key.startsWith('Arrow'))return false
    held.add(e.key);return true
   },destroy(){cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keyup',release)}}
  })
 }
 const twilight=s=>s.minute>=1040||s.minute<325
 // They sit out the rain in the grass.
 const flying=s=>max(0,min(1,(.35-(s.rain||0))/.2))
 const lit=s=>s.discover.jarUntil>s.elapsed&&twilight(s)
 function items(s,A){
  const d=s.discover
  if(s.room==='music'){
   A('birdClock','Look at the cuckoo clock',126,67,69,69,158,315,'up')
   A('pupCache','Look behind the cushion',616,335,61,62,594,398,'right')
  }
  if(s.room==='deck')A('rainTub','Look in the barrel',1648,225,72,85,1635,320,'right')
  if(s.room==='meadow'&&twilight(s)&&flying(s)>.3)A('fireflies','Catch fireflies',675,170,262,220,813,415,'up')
  if(s.room==='bed'&&lit(s))A('openJar','Let the fireflies out',161,378,35,54,184,386,'down')
 }
 function use(id,s,api){
  const d=s.discover
  switch(id){
   case 'rainTub':
    api.hold('reach')
    if(d.rainFrog){
     croaked=now;api.fx('splash',.4);api.dog(1590,353)
     api.toast('A tree frog. He likes the sound of the rain.')
    }else{api.fx('water',.35);api.toast('Just a water line and a few muddy little footprints.')}
    break
   case 'birdClock':api.fx('peg');inspect(s,api);break
   case 'pupCache':
    opened=now;api.dog(563,423);api.hold('pet',1.3);api.fx('yip',.6)
    if(!d.clockKey){
     d.clockKey=true;api.fx('tag');api.toast('A sock, two crokinole discs and the little brass key for the clock.',4500)
    }else api.toast('He’s added a pine cone to his collection.')
    break
   case 'fireflies':
    if(lit(s))api.toast('There’s a little jar of them by the bed.')
    else bugs(s,api)
    break
   case 'openJar':d.jarUntil=0;d.releasedAt=s.elapsed;api.fx('click');break
   default:return false
  }
  api.save();return true
 }
 function under(g,s,v,t,night,dawn){
  const d=s.discover
  if(s.room==='music'){
   wallClock(g,s,t,night,dawn)
   if(!d.clockKey||now-opened<4){
    // A little strip of knitted fabric sticking out of the sofa.
    const sock=detail('sock',33,39,night?'#61292253':'',(a,{box:b,dot:d,line:l})=>{
     for(let i=0;i<31;i++){
      const x=round(11+sin(i*.26)*1.5-max(0,i-18)*.68),w=i<3?14:i>19?round(11+3*sin((i-19)*.29)):11
      b(x+2,i+2,w,2,'#4514267e')
      b(x,i,w,1,'#34161b')
      const base=i<6||i>24?'#30616c':'#b57e4f'
      b(x+1,i,w-2,1,base)
      b(x+2,i,6,1,i<6||i>24?'#568b89':'#f5d691')
      d(x+2,i,i<6||i>24?'#84b5a3':'#ffedb9',2)
      d(x+w-3,i,'#5229195b');d(x+6,i,'#7a322238');d(x+4,i,'#ffe59f3f')
      if(i===3||i===10||i===12||i===22)b(x+1,i,w-3,1,i===3?'#ffdaab':'#4d7270')
     }
     l(11,0,24,0,'#4a2620')
     l(5,30,14,30,'#19353c');d(6,31,'#382326',6)
    })
    SceneRaster.stamp(g,sock,630,365,4,2)
    if(now-opened<4){
     disk(g,612,393,8,3,'#4e2020');disk(g,612,391,8,3,'#ba351d')
     disk(g,604,400,8,3,'#542725');disk(g,604,398,8,3,'#f5c974')
    }
   }
  }
  if(s.room==='meadow'&&twilight(s)&&flying(s)){
   g.save();g.globalAlpha*=flying(s)
   for(let i=0;i<17;i++)fire(g,797+90*cos(i*4+t*.47),286+70*sin(i*2+t*.68),t,i,1.43)
   g.restore()
  }
  if(s.room==='bed'){
   if(lit(s)){
    glow(g,175,400,62,'#c4f5744c');jar(g,175,416,t,3,.64)
   }
   const dt=s.elapsed-(d.releasedAt??-20)
   if(dt<6&&dt>=0)for(let i=0;i<3;i++)fire(g,175+dt*(43+i*16)+18*sin(i+t),398-dt*(51+i*4),t,i,1.7)
  }
 }
 function furnishings(g,s,v,t,night){
  if(s.room==='deck')barrel(g,s,t,night,s.discover.rainFrog)
 }
 Discover.add({items,use,under,furnishings,tick(s,v,api){
  now=v.t;const d=s.discover
  if(s.rain>.66)d.rainFrog=true
  if(s.minute>=500&&s.minute<1030)d.jarUntil=0
  // It calls the hour by its own hands, right or wrong, and sleeps at night.
  const at=Clockwork.going(s)?floor(clockMinutes(s)/60):null
  Clockwork.follow(s)
  if(hour!==null&&at===hour+1&&s.room==='music'&&!UI.modal.open&&s.minute>=420&&s.minute<1320&&!window.RoomMusic?.carrying())
   sing(s,api,at===12?3:1,s.source==='off'?.6:.3)
  hour=at
  chorus(api)
 }})
})()
