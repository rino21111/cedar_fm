/* Wire, leather-hard work and the first firing. All tool marks are in
   the clay's own coordinates. Looking down on the inverted pot puts
   longitude zero at twelve o'clock and reverses the Z axis. */
window.ClayTrim=(()=>{
 'use strict'
 const {round,hypot,sin,cos,abs,min,max,PI,floor,atan2,exp}=Math
 const tau=PI*2, clamp=(n,a=0,b=1)=>max(a,min(b,n)),q=n=>round(n*100)/100
 const X=480,Y=219,rows=20,columns=32
 const ring=c=>c.form[11]
 const footRadius=c=>round(141-clamp((max(...c.form)-ring(c))*.62,0,42))
 // A real drag, rather than the jitter of a tap, starts the cut.
 function pullWire(c,base,dx,dy){
  if(dy<6)return
  wire(c,base+dy/(54+ring(c)*.33),clamp(dx/90,-1,1))
 }
 const withDrain=c=>c.kind==='planter'||c.kind==='dripper'
 const clay=[[188,113,79],[196,151,113],[223,195,169]]
 const fired=[[198,104,67],[222,178,136],[239,215,181]]
 const holes=c=>c.pierced?[c.breach||[0,0],...(c.holes||[])]:c.holes||[]
 const dist=(p,a)=>hypot(p.x-a.x,p.y-a.y)
 function note(c,text){
  c.notes??=[]
  if(!c.notes.includes(text))c.notes.push(text)
 }
 function init(c){
  return c.trim??={phase:'wire',tool:'loop',travel:0,skew:0}
 }
 // A straight pass just slips under the pot. Pulling hard sideways
 // drives the wire up into one edge, thinning the remaining floor.
 function wire(c,progress,slant){
  const m=init(c)
  if(m.phase!=='wire')return
  const p=clamp(progress,m.travel,1)
  m.skew+=(p-m.travel)*clamp((abs(slant)-.33)*1.5)
  m.travel=p
  if(p===1){
   window.ClayWheel?.finish?.(c)
   m.phase='dry'
   m.start=Date.now()
   m.drying=650
  }
 }
 function dry(c){
  const m=init(c)
  if(m.phase!=='dry')return
  const shrink=[.96,.974,.965][c.body]
  const scale=n=>q(n*shrink)
  c.h=scale(c.h-.5-m.skew*2.7)
  c.depth=scale(c.depth);c.open=scale(c.open)
  for(const k of ['form','relief','rim','wall','bias','breach'])if(c[k])c[k]=c[k].map(scale)
  if(c.holes)c.holes=c.holes.map(pos=>pos.map(scale))
  if(c.grip)c.grip.reach=scale(c.grip.reach)
  c.water=0;c.pool=0;c.dx=0;c.dz=0;c.angle=0
  c.stage='leather'
  c.floor=m.stock=q(max(0,c.h-c.depth))
  if(!c.floor&&!c.pierced){
   c.pierced=true;c.breach=[0,0]
   note(c,'The wire caught in the thin floor.')
  }
  c.footR=q(ring(c)*.94);c.footH=3;c.cutDepth=0
  m.phase='foot';m.cuts=Array(rows*columns).fill(0)
 }
 // The loop cuts only the sector passing under its blade. A fast sweep
 // leaves a spiral. Several light turns at the same radius make a ledge.
 // Depth uses 1/128 clay units to keep intermediate saves small.
 function shave(c,r,a,dt,load=1){
  const m=c.trim
  if(!m||m.phase!=='foot'||r>1.06)return
  const az=(a%tau)*columns/tau
  const speed=13*[1.14,.95,1][c.body]*load*dt*128
  const halfWidth=clamp(12/ring(c),.12,.24)
  for(let i=0;i<rows;i++){
   const u=i/(rows-1),radial=(u-r)/halfWidth
   if(abs(radial)>=1)continue
   const span=min(32,1.85/max(.04,u))
   const bite=speed*min(1,2.35/span)*(1-radial*radial)
   for(let j=0;j<columns;j++){
    const delta=abs(((j-az+80)%columns)-16)/span
    if(delta>=1)continue
    const idx=i*columns+j
    m.cuts[idx]=min(round(m.stock*128),m.cuts[idx]+round(bite*(1-delta*delta)))
   }
  }
  if(c.stamp){
   const {x,z,size}=c.stamp,d=ring(c)*r
   if(hypot(x-d*sin(a),z-d*cos(a))<size*.55)c.stamp.fade=clamp((c.stamp.fade||0)+dt*load*2.6)
  }
  measure(c)
 }
 function measure(c){
  const m=c.trim
  let deepest=0,edge=rows-1,mean=0,breakAt=0
  for(let i=rows-1;i>=0;i--){
   let sum=0
   for(let j=0;j<columns;j++){
    const d=m.cuts[i*columns+j]/128
    if(d>deepest){deepest=d;breakAt=i*columns+j}
    sum+=d
   }
   if(i===rows-1)c.footH=q(clamp(3+sum/columns,3,12))
   if(i===edge&&sum/columns>1.25)edge--
   mean+=sum*(i*2+1)
  }
  m.mean=q(mean/(rows*rows*columns))
  c.floor=q(max(0,m.stock-deepest))
  if(!c.floor&&!c.pierced){
   m.cutThrough=true
   const a=breakAt%columns*tau/columns,r=floor(breakAt/columns)*ring(c)/(rows-1)
   c.pierced=true;c.breach=[q(r*sin(a)),q(r*cos(a))]
  }
  c.cutDepth=q(deepest)
  c.footR=q(ring(c)*clamp(edge/(rows-1),.32,.94))
 }
 function canBore(c,x,z){
  const cone=c.kind==='dripper',r=ring(c)
  if(!withDrain(c))return false
  if(holes(c).length>=(cone?1:5))return false
  if(hypot(x,z)>max(r*.34,r-(cone?16:8)-.12*r))return false
  return !holes(c).some(([u,v])=>hypot(round(x)-u,round(z)-v)<18)
 }
 function bore(c,x,z){
  if(!canBore(c,x,z))return false
  c.holes??=[]
  c.holes.push([round(x),round(z)])
  return true
 }
 function sealSize(c,x,z){
  const r=ring(c),size=r*(c.kind==='dripper'?.4:.55)
  const hole=min(.38*r,c.kind==='dripper'?16:8)
  // Leave a sliver of unmarked clay between the seal and the rim or a drain.
  const clear=min(.94*r-hypot(x,z),...holes(c).map(([u,v])=>hypot(x-u,z-v)-hole-.02*r))
  return clear<.13*r?0:min(size,clear*2)
 }
 function attach(c,reach,bend,miss){
  c.grip={reach:round(clamp(reach,24,84)),bend:q(clamp(bend,-.135,.2)),bond:0}
  c.trim.joins=[.21,.23-clamp(miss/140,0,.21)]
  c.trim.strain=q(clamp((reach-65)/105,0,.28)+clamp(miss/128,0,.24))
  weld(c,0,0)
 }
 function weld(c,j,force){
  const m=c.trim
  if(!m.joins)return
  m.joins[j]=clamp(m.joins[j]+force)
  c.grip.bond=q(clamp(min(...m.joins)-m.strain))
 }
 // Heat reveals weak seams and walls drying at different rates.
 // No random defects are rolled when a save is re-opened.
 const weakest=c=>min(...c.wall)+min(0,...(c.bias||[]))
 function bisque(c){
  const m=c.trim
  if(!m||m.phase!=='foot')return
  const base=m.stock-(m.mean||0)
  const mismatch=base-(c.wall[8]+c.wall[9]+c.wall[10])/3
  const stress=max(0,(mismatch-12)/16,(2.7-c.floor)/3.4,(2.5-weakest(c))/4,(m.skew-.64)*.85)
  if(stress>.09&&!c.pierced){
   c.crack=max(c.crack||0,q(min(.84,stress)))
   note(c,mismatch>12?'The heavy base pulled on the drying walls.':weakest(c)<2.5?'A thin place split as the wall dried.':'A fine split opened in the thin floor.')
  }
  if(m.cutThrough)note(c,'The loop broke through the base.')
  if(m.loose||c.grip?.bond<.09){
   delete c.grip;c.lostHandle=true
   note(c,'A loose join let go in the first firing.')
  }else if(c.grip?.bond<.35)note(c,'A seam opened at the handle.')
  c.footprint=pack(m)
  m.phase='bisque'
  c.angle=0
 }
 // Thirty-two rows of one-bit lettering. One shared seal takes 171
 // printable characters regardless of pointer resolution or stroke count.
 const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
 // Keep a compressed copy of the relief for later inspection. A light
 // shaving gets more resolution than a deep gouge. 640 characters worst
 // case, 30 for a plain untrimmed base.
 function pack(m){
  const stock=max(1,m.stock*128)
  const levels=m.cuts.map(d=>round(63*Math.sqrt(clamp(d/stock))))
  let s=''
  for(let i=0;i<levels.length;){
   let n=1
   while(n<64&&levels[i+n]===levels[i])n++
   const char=chars[levels[i]]
   s+=n>3?'.'+chars[n-1]+char:char.repeat(n)
   i+=n
  }
  return s
 }
 function unpack(c){
  const stock=(c.floor||0)+(c.cutDepth||0)
  const cuts=new Uint16Array(rows*columns),s=c.footprint||''
  for(let i=0,j=0;i<s.length&&j<cuts.length;){
   let n=1
   if(s[i]==='.'){i++;n=max(1,1+chars.indexOf(s[i++]))}
   const t=clamp(chars.indexOf(s[i++])/63)
   cuts.fill(round(stock*128*t*t),j,min(cuts.length,j+n));j+=n
  }
  return {cuts,stock}
 }
 function drawMark(str,a,b){
  const bytes=Array.from({length:171},(_,i)=>max(0,chars.indexOf(str?.[i]||'A')))
  const n=max(1,Math.ceil(2*dist(a,b)))
  let hit=false
  for(let i=0;i<=n;i++){
   const u=a.x+(b.x-a.x)*i/n,v=a.y+(b.y-a.y)*i/n
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const x=round(u)+k,y=round(v)+j
    if(hypot(x-u,y-v)>.84||hypot(x-15.5,y-15.5)>14.5)continue
    const idx=y*32+x
    bytes[floor(idx/6)]|=1<<(idx%6);hit=true
   }
  }
  return hit?bytes.map(b=>chars[b]).join(''):str
 }
 function impression(g,stamp,x,y,size,body){
  if(!stamp?.mark||stamp.fade>=1)return
  g.save();g.translate(x,y);g.rotate(stamp.rotation||0)
  const scale=size/32,depth=stamp.depth??1
  g.globalAlpha*=(.42+.58*depth)*(1-(stamp.fade||0))
  const face=clay[body]
  const dye=k=>'rgb('+face.map(c=>round(c*k))+')'
  const tones=face?[[1.6,'#ffe7bbac'],[-.9,dye(.44)],[.4,dye(.73)]]:[[scale*.58,'#ffebb594'],[0,'#4b211a']]
  for(const [dy,color] of tones){
   g.save();g.translate(dy*.52,dy)
   g.fillStyle=color;g.beginPath()
   for(let i=0;i<1024;i++){
    const n=chars.indexOf(stamp.mark[floor(i/6)])
    if(n>=0&&(n&(1<<(i%6)))){
     const x=(i%32)-16,y=floor(i/32)-16
     g.rect(round(x*scale),round(y*scale),max(1,round((x+1)*scale)-round(x*scale)),max(1,round((y+1)*scale)-round(y*scale)))
    }
   }
   g.fill();g.restore()
  }
  g.restore()
 }
 // Top of the same wheel. The window catches the brushed steel on
 // the left. Its reflection stays fixed when the wheel turns.
 // Seen from above, the wheel fills the picture. It sits at the top of the
 // window there, with only a narrow strip of the bench free below the rim.
 function fromAbove(canvas,on){
  if(on)canvas.dataset.foot=11
  else delete canvas.dataset.foot
 }
 function lathe(env){
  const {tile,art,oval,rect,glow,gradient}=env
  const g=tile(1280,720)
  g.scale(4/3,4/3)
  const wood=art('claywheel')
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
   g.save()
   g.translate(i*164+(i%2?164:0),j*110)
   if(i%2)g.scale(-1,1)
   g.drawImage(wood,1115+(j*7)%25,491+(j*29)%52,136,124,0,0,164,110)
   rect(g,0,0,164,2,'#240c0c');rect(g,0,2,164,1,'#dd6b28')
   g.restore()
  }
  rect(g,0,0,960,540,'#16071455')
  function bed(w,color){
   g.fillStyle=color;g.beginPath();g.roundRect(X-w,-90,w*2,746,94);g.fill()
  }
  bed(381,'#16091165');bed(374,'#1a070c');bed(372,'#91350f')
  bed(368,'#e08037');bed(366,'#521404');bed(363,'#291212')
  bed(356,gradient(g,0,540,'#403522','#154042','#183336','#332723'))
  bed(351,'#2209106b')
  glow(g,161,110,206,'#ff9a4942')
  const {dot,line,noise}=SceneRaster.pens(g)
  for(const k of [-1,1])for(const j of [-1,1]){
   const x=X+327*k,y=Y+182*j
   for(const [r,c] of [[17,'#180f12'],[15,'#85431e'],[13,'#d37927'],[10,'#603818'],[7,'#ffbe59']])oval(g,x,y,r,r,c)
   line(x-4,y+4,x+4,y-4,'#472214',2);dot(x-4,y-5,'#fff5b7',5)
  }
  oval(g,X+5,Y+2,314,306,'#11081088')
  oval(g,X,Y,309,309,'#1e0f10')
  const steel=g.createLinearGradient(170,30,793,436)
  ;['#4a2e21','#bf7641','#e6ac69','#997450','#715543','#75553e','#4a4034','#897362','#382326'].forEach((v,i)=>steel.addColorStop(i/8,v))
  oval(g,X,Y,306,306,steel)
  glow(g,244,173,174,'#ffc96e81')
  for(let j=0;j<920;j++){
   const r=309*noise(j*35+12),a=tau*noise(j+57)
   g.beginPath();g.arc(X,Y,r,a,a+noise(j)*1.3)
   g.strokeStyle=j%2?'#17091929':'#ffebae29';g.lineWidth=.78;g.stroke()
  }
  for(let r=140;r<=306;r+=18){
   oval(g,X,Y,r,r,'#4a2119b2',1.8)
   oval(g,X,Y,r-1.2,r-1.2,'#ffe2ad94',.9)
  }
  oval(g,X,Y,304,304,'#ffe2ac',1.4)
  oval(g,X,Y,300,300,'#311411cd',2)
  return g.canvas
 }
 // Cache the polar map for this foot. Resample the actual tool cuts
 // with bilinear interpolation so that the rotating cut has no spokes.
 function under(env){
  const {tile,c}=env,n=340,mid=n/2
  const g=tile(n,n),im=g.createImageData(n,n),data=im.data
  const r=ring(c),outer=max(...c.form)
  const R=footRadius(c),scale=R/r
  const skirt=R+clamp((outer-r)*scale,8,157-R)
  const map=new Float32Array(n*n*4),noise=new Float32Array(n*n)
  const rgb=(c.stage==='fired'?fired:clay)[c.body]
  const atlas=c.stage==='fired'&&window.ClayFinish?.atlas?.(c)
  const m=c.trim||unpack(c)
  const delta=1-c.form.indexOf(outer)/11
  for(let y=-mid,i=0;y<mid;y++)for(let x=-mid;x<mid;x++,i++){
   const d=hypot(x,y),j=i*4
   map[j]=d;map[j+1]=atan2(x,-y)*columns/tau+columns*3
   map[j+2]=-(x*.77+y*.61)/max(1,d)
   map[j+3]=sin(d*.96+1.3*sin(d*.27))*.014+sin(d*.42)*.009
   noise[i]=((x*1973^y*9277^x*y*241)&31)*.0012-.018
  }
  let angle=-1
  function paint(out,dirty){
   if(c.angle===angle&&!dirty){out.drawImage(g.canvas,X-mid,Y-mid);return}
   angle=c.angle
   const offset=c.angle*columns/tau,flaw=c.relief,cuts=m.cuts
   for(let j=0;j<data.length;j+=4){
    const d=map[j]
    if(d>170)continue
    const az=map[j+1]-offset,k=floor(az),f=az-k
    const a=k&31,b=(k+1)&31
    const eccentric=clamp(((1-f)*flaw[352+a]+f*flaw[352+b])*scale,-9,9)
    const u=d/(R+eccentric),outer=skirt+eccentric*.72
    if(d>outer){data[j+3]=0;continue}
    let light,glint=0,color=rgb,offsetRGB=0
    const source=map[j+2],band=map[j+3]+noise[j>>2]
    if(u>1){
     const v=clamp((d-R-eccentric)/max(1,outer-R-eccentric))
     light=.63+source*.39-.32*v*v+.12*sin(v*PI)+band*1.55
     glint=max(0,source-.75)*sin(v*PI)*125
     if(atlas){
      const y=round((1-v*delta)*(atlas.height-1))
      const x=floor((az+16)*atlas.width/columns)%atlas.width
      color=atlas.outer;offsetRGB=(y*atlas.width+x)*4
      glint+=color[offsetRGB+3]*.37/(1+((source-.78)*12)**2)
     }
     if(v<.09)light*=.47
     if(d>outer-2)light=.19
    }else{
     const t=u*(rows-1),i=floor(t),v=t-i
     const row=i*columns,next=min((rows-1)*columns,row+columns)
     const a0=cuts[row+a],a1=cuts[row+b],b0=cuts[next+a],b1=cuts[next+b]
     const lo=(a0+(a1-a0)*f)/128,hi=(b0+(b1-b0)*f)/128
     const bite=lo+(hi-lo)*v
     const slope=clamp((hi-lo)*.12,-.28,.28)
     const ridges=band*(.68+min(1,bite))+.016*sin(d*1.9)
     light=1.02+source*u*.18+source*slope-min(.3,bite*.042)+ridges
     if(u>.961)light-=.22*(1-source)
     if(u>.983)light=.46+source*.28
     if(atlas&&u>.88){
      color=atlas.ring;offsetRGB=(floor((az+16)*2)%64)*4
      if(c.stuck&&color[offsetRGB+3]>0&&u>.944&&((k*137)&3)===1)light*=.48
     }
     if(bite>0&&bite>m.stock-.035)light=.065
     else if(bite>.09)glint=clamp((source*slope)*3.6+.1)*65
    }
    data[j]=color[offsetRGB]*light+glint+11
    data[j+1]=color[offsetRGB+1]*light+glint*.91
    data[j+2]=color[offsetRGB+2]*light+glint*.68+11*(1-light)
    data[j+3]=255
   }
   g.putImageData(im,0,0)
   out.drawImage(g.canvas,X-mid,Y-mid)
  }
  return {paint,R,skirt,scale,atlas,canvas:g.canvas}
 }
 function baseView(env,view){
  const {c,g,shadow,oval,gradient}=env
  const {noise}=SceneRaster.pens(g)
  function fromPot(x,z){
   return {x:X+view.scale*(x*cos(c.angle)+z*sin(c.angle)),y:Y+view.scale*(x*sin(c.angle)-z*cos(c.angle))}
  }
  function overheadHandle(){
   if(!c.grip)return
   // Looking at the pot upside-down, the lower end of the strip
   // covers the upper join. Sample its glaze from the heel to the bend.
   const reach=min(198,view.skirt+round(c.grip.reach*.67)),start=view.skirt-13
   const tone=clay[c.body],coat=view.atlas?.handle
   const dx=-.73*cos(c.angle)-.68*sin(c.angle),dy=.73*sin(c.angle)-.68*cos(c.angle)
   g.save();g.translate(X,Y);g.rotate(c.angle)
   g.strokeStyle='#29101680';g.lineCap='round';g.lineWidth=27
   g.beginPath();g.moveTo(start-5*dx,-6*dy);g.lineTo(reach-5*dx,-6*dy);g.stroke()
   // Shade integer columns on one local grid. Neighboring strokes
   // cannot darken each other while the handle turns across the screen.
   const h=view.handle??=env.tile(112,48)
   if(view.light!==c.angle){
    view.light=c.angle
    h.clearRect(0,0,112,48)
    for(let x=start;x<=reach+11;x++){
     const t=clamp((x-start)/(reach-start)),u=clamp((x-reach)/11)
     const i=round(63-t*27-4*u)*4
     const rad=(12.5-2*t+1.45*sin(PI*t))*Math.sqrt(1-u*u)
     const red=coat?coat[i]:tone[0],green=coat?coat[i+1]:tone[1],blue=coat?coat[i+2]:tone[2]
     const gloss=.05+(coat?coat[i+3]/280:0)
     const shade=h.createLinearGradient(0,24-max(1,rad),0,24+max(1,rad))
     for(let j=0;j<=10;j++){
      const v=j/5-1
      const light=.65+dy*v*.39+dx*u*.43+.27*Math.sqrt(max(0,1-v*v))-.23*(1-t)
      const glow=gloss*130/(1+((v-dy*.51)*6)**2+((u-dx*.44)*5)**2)
      shade.addColorStop(j*.1,'rgb('+round(red*light+glow)+','+round(green*light+glow*.97)+','+round(blue*light+glow*.86)+')')
     }
     h.fillStyle='#2b1515';h.fillRect(x-start,23-round(rad),1,2*round(rad)+2)
     h.fillStyle=shade;h.fillRect(x-start,24-round(rad),1,2*round(rad))
    }
   }
   g.drawImage(h.canvas,start,-24)
   g.restore()
  }

  return function draw(touching){
   for(let j=0;j<39;j++){
    const r=183+noise(j+.3)*104,a=c.angle+noise(j)*tau
    g.beginPath();g.arc(X,Y,r,a,a+.024+j%9*.01)
    g.strokeStyle=j%2?'#fff1c55c':'#37171a58';g.lineWidth=1+j%3;g.stroke()
   }
   shadow(g,X+9,Y+8,view.skirt*1.3,1)
   overheadHandle()
   view.paint(g,touching)
   if(c.stamp){
    const {x,z,size}=c.stamp,a=fromPot(x,z)
    g.save();g.translate(a.x,a.y);g.rotate(c.angle)
    impression(g,c.stamp,0,0,size*view.scale,c.body);g.restore()
   }
   for(const [x,z] of holes(c)){
    const a=fromPot(x,z),r=clamp((c.kind==='dripper'?16:8)*view.scale,5,view.R*.38)
    oval(g,a.x,a.y+2,r+2,r+2,'#f4cc99')
    oval(g,a.x,a.y,r+2,r+2,'#2b1217')
    oval(g,a.x,a.y,r,r,gradient(g,a.y-r,r*2,'#2d1217','#87472c'))
    oval(g,a.x,a.y+4,r*.8,r*.8,'#180f15')
   }
  }
 }
 // A finished pot can be turned over on the shelf. The plate and
 // surface are built only when the player actually lifts it up.
 function underside(env){
  let paint,head,view
  function draw(){
   if(!paint){
    head=lathe(env);view=under(env);paint=baseView(env,view)
   }
   env.g.drawImage(head,0,0,960,540)
   paint(false)
  }
  draw.destroy=()=>SceneRaster.release(head,view?.canvas,view?.handle?.canvas)
  return draw
 }
 // A shaft in cherry with its original brass ferrule and a steel blade.
 function tool(g,p,type){
  const {line,oval}=SceneRaster.pens(g)
  const x=round(p.x),y=round(p.y),s=SceneRaster.shape(g)(x,y)
  s('#2c0c135a',5,9,15,11,88,-46,90,-56,84,-58)
  if(type==='loop'){
   const points=[[-10,-3],[-7,6],[-1,10],[7,10],[19,-10],[13,-17],[-8,-9],[-10,-3]]
   for(const [n,tint] of [[4,'#291820'],[2,'#bfaf91'],[1,'#fff3b6']])for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i]
    line(x+a,y+b,x+u,y+v,tint,n)
   }
  }else if(type==='pierce'){
   oval(x,y,9,9,'#201214');oval(x,y-1,8,8,'#e7ab65')
   oval(x,y-1,6,6,'#2e191e')
   s('#43353a',0,-9,18,-17,24,-9,9,2)
   s('#efcca1',0,-9,16,-17,17,-14,4,-7)
  }else{
   line(x,y,x+17,y-13,'#31161b',4)
   line(x,y,x+19,y-15,'#fff3ca',2)
  }
  s('#300f13',12,-16,77,-69,84,-69,90,-62,90,-57,21,-4)
  s('#763119',16,-17,78,-67,83,-67,88,-61,88,-58,21,-7)
  s('#b6521b',17,-17,78,-67,82,-67,85,-64,23,-13)
  s('#fcac4b',21,-20,77,-66,80,-65,23,-19)
  s('#371619',10,-16,27,-30,39,-16,21,-2)
  s('#ab6020',12,-16,27,-28,37,-16,21,-4)
  s('#efad49',13,-16,27,-27,33,-21,18,-10)
  s('#fff2af',13,-16,27,-27,29,-25,15,-14)
  line(x+24,y-24,x+33,y-14,'#622112')
 }
 function mount(env){
  const {s,c,state,g,button,tray,link,say,save,fx,canvas,calm,painter,assemble,C,B,wheel,shadow,oval,gradient}=env
  const m=init(c),sound=window.ClaySound?.start(s)
  const {line,dot,noise,oval:disc}=SceneRaster.pens(g)
  let drag=null,hover=null,keyboard=false,confirm=false,speed=0,head,view,flecks=[],last=0
  let batch=null,showBase,stampButton,cursor={x:X,y:Y},phase=0
  function toolMode(t){
   if(drag)return
   m.tool=t;hover=null;confirm=false;batch=null
   if(t==='handle')c.angle=0
   if(t==='stamp'&&!state.makerMark&&!c.stamp)m.tool='carve'
   controls();save()
  }
  function useSeal(){
   if(!m.sketch)return
   state.makerMark=m.sketch
   delete m.sketch
   fx('peg',.48);toolMode('stamp')
  }
  function fire(){
   if(drag||m.phase!=='foot')return
   if(!confirm){confirm=true;batch=null;controls();return}
   bisque(c);c.stage='bisque';delete c.trim
   fx('oven',.39);env.next()
  }
  function controls(){
   tray.replaceChildren();link.replaceChildren()
   const item=(label,action,cls='',ok=true)=>button(tray,label,action,cls,ok)
   const select=(label,t)=>item(label,()=>toolMode(t)).setAttribute('aria-pressed',String(t===m.tool))
   if(m.phase==='wire'){
    if(!m.travel&&!drag)button(link,'‹ Wheel',()=>{
     if(m.phase==='wire'&&!m.travel&&!drag)env.reshape()
    })
    cursor={x:X+170,y:320}
    canvas.setAttribute('aria-label','Drag the wire down under the pot or press the down arrow repeatedly.')
    return
   }
   if(m.phase!=='foot'){canvas.setAttribute('aria-label','Clay drying');return}
   if(confirm){
    item('Back',()=>toolMode(m.tool));item('Fire',fire,'fire')
   }else if(m.tool==='carve'){
    item('Back',()=>toolMode('loop'))
    stampButton=item('Use seal',useSeal,'fire',!!m.sketch)
   }else{
    select('Loop','loop')
    if(withDrain(c))select('Pierce','pierce')
    if(c.kind==='mug')select('Handle','handle')
    select('Mark','stamp')
    if(m.tool==='stamp'&&!c.stamp)button(link,'Carve new',()=>toolMode('carve'))
    item('Bisque',fire,'fire')
   }
   cursor=m.tool==='handle'?seams()[c.grip&&m.joins?.[0]>.7?1:0]:{x:X,y:Y}
   // The arrows need to show where the tool is before it moves.
   if(handWords.keys&&m.phase==='foot')hover=cursor
   canvas.setAttribute('aria-label',prompt()+' Arrow keys move the tool. Hold Space to work. L for loop, M for mark, H for handle or P to pierce. Enter for bisque.')
  }
  function prompt(){
   if(m.phase==='wire')return m.travel?'Keep pulling down until the wire clears the base.':handWords('Pull either wooden handle straight down to cut the pot free.','Hold ↓ to pull the wire and cut the pot free.')
   if(m.phase==='dry')return phase<.4?'The wire slips free.':'A few hours later, the clay firms up.'
   if(confirm){
    if(c.pierced)return 'The floor is pierced. Fire it as it is?'
    if(withDrain(c)&&!c.holes?.length)return 'There’s no drainage hole. Fire it as it is?'
    if(c.grip?.bond<.35)return 'The handle feels loose. Fire it as it is?'
    if(m.loose)return 'The loose handle will come off. Fire it as it is?'
    if(m.stock-(m.mean||0)-c.wall[9]>14)return 'The heavy floor might split as it dries. Fire it as it is?'
    if(weakest(c)<2.1)return 'A thin spot in the wall might split. Ready for the kiln?'
    return 'Fire the clay and move on to glazing?'
   }
   if(m.tool==='handle'){
    if(c.grip)return !m.joins||c.grip.bond>=.7?'The joins feel smooth.':m.joins[0]<.75?handWords('Rub the upper join to press it into the wall.','Hold Space and rub the upper join with the arrows.'):m.joins[1]<.75?handWords('Rub the lower join into the wall.','Hold Space and rub the lower join with the arrows.'):'The stretched clay strains at the joins.'
    return m.loose?'Draw the loose end back into the lower join.':handWords('Pull from the top notch. Curve back to the lower one.','Hold Space at the top notch. Curve to the lower one with the arrows.')
   }
   if(m.tool==='pierce')return c.kind==='dripper'?
    (holes(c).length?'A single opening for the filter.':'Pierce the base for coffee to flow through.'):
    (holes(c).length?'Leave clay between the drains.':'Pierce the base so the roots can drain.')
   if(m.tool==='carve')return handWords('Draw your mark. The seal stays here for future pots.','Hold Space and the arrows to draw your mark. Enter keeps it.')
   if(m.tool==='stamp'&&c.stamp?.fade>=1)return 'The loop has cut away the mark.'
   if(m.tool==='stamp')return c.stamp?'Your mark is pressed into the foot.':handWords('Position the seal and lift to stamp. Hold for a deeper mark.','Arrows place the seal. Space stamps. Hold for a deeper mark.')
   if(c.pierced)return 'There’s a hole in the floor.'
   if(c.floor<=4)return 'The base feels paper thin. A deeper cut could go through.'
   if(c.footR<ring(c)*.64)return 'The pot balances on a narrow foot.'
   if(m.stock-(m.mean||0)-c.wall[9]>14)return 'The base feels heavy. Skim it with the loop to help it dry evenly.'
   if(c.cutDepth>1.5)return 'The loop pares a little deeper with every turn.'
   return handWords('Hold the loop against the base. Leave an outer ring to stand on.','Arrows aim the loop. Hold Space to cut. Leave a ring to stand on.')
  }
  function toPot(p){
   const scale=footRadius(c)/ring(c)
   const x=(p.x-X)/scale,y=(p.y-Y)/scale
   return [x*cos(c.angle)+y*sin(c.angle),x*sin(c.angle)-y*cos(c.angle)]
  }
  // On a narrow phone, leave room for the full swing of a handle.
  function camera(){
   if(c.kind!=='mug'||(!c.grip&&m.tool!=='handle'))return 0
   const reach=m.tool==='handle'&&m.phase==='foot'?84:c.grip?.reach||0
   return clamp(max(...c.form)+reach+14-env.range.width/2,0,46)
  }
  function seams(){
   const top=355-ring(c)*.226-(c.footH||0)-c.h
   return [.16,.81].map(t=>{
    const i=round(t*11)
    // Use the same cubic profile and angular sector as the rendered handle.
    const j=floor(t*11),v=t*11-j,a=c.form,r=a[j],d=a[j+1]-r
    const l=(a[j+1]-a[j-1])*.5,u=(a[j+2]-r)*.5
    const radius=r+v*(l+v*(3*d-2*l-u+v*(-2*d+l+u)))
    return {x:X-camera()+radius+c.relief[i*32+8]-4,y:top+c.h*t-c.rim[8]*(1-t)}
   })
  }
  const pad=p=>({x:15.5+(p.x-X)/8,y:15.5+(p.y-Y)/8})
  function engrave(p,a){
   m.sketch=drawMark(m.sketch,pad(a),pad(p))
   if(m.sketch)stampButton.disabled=false
  }
  function down(p,e){
   if(confirm||drag||m.phase==='dry')return
   hover=p
   if(m.phase==='wire'){
    if(p.y<214||p.y>438||abs(p.x-X)>237)return
    link.replaceChildren()
    drag={mode:'wire',p,base:m.travel,slant:0};fx('cloth',.4);return
   }
   if(m.tool==='carve'){
    if(dist(p,{x:X,y:Y})>130)return
    drag={mode:'carve',p};engrave(p,p);fx('cloth',.3);return
   }
   if(m.tool==='handle'){
    const [a,b]=seams()
    if(!c.grip){
     if(!m.loose&&dist(p,a)>46){say('Start at the top notch on the right.');return}
     m.loose??={x:a.x,y:a.y,reach:0,bend:0}
     drag={mode:'pull',p};fx('stretch',.39)
    }else if(m.joins){
     if(min(dist(a,p),dist(b,p))>=39){say('Press the seams where the loop meets the cup.');return}
     drag={mode:'weld',p};fx('pat',.52)
    }
    return
   }
   // Both tools can be picked up on the bench and aimed. Commit a
   // placement on release only. A cancelled touch leaves the foot intact.
   if(m.tool==='pierce'){
    if(holes(c).length>=(c.kind==='dripper'?1:5)){
     say(c.kind==='dripper'?'The cone already has a drain.':'There are five drains already.');return
    }
    drag={mode:'pierce',p};return
   }
   if(m.tool==='stamp'){
    if(c.stamp||!state.makerMark)return
    drag={mode:'stamp',depth:.22,p};return
   }
   drag={mode:'loop',p,pressure:e?.pointerType==='pen'?clamp(.42+e.pressure,.5,1.4):1}
  }
  function move(p){
   hover=p
   if(!drag)return
   const a=drag.p
   if(drag.mode==='wire'){
    drag.slant=clamp((p.x-a.x)/90,-1,1)
    pullWire(c,drag.base,p.x-a.x,p.y-a.y)
    if(m.phase==='dry'){fx('slice',.43);drag=null;phase=0;controls();save()}
    return
   }
   if(drag.mode==='pull'){
    const l=m.loose,[start]=seams()
    l.x=clamp(p.x,X-camera(),X-camera()+max(...c.form)+95);l.y=clamp(p.y,start.y-40,362)
    if(l.x-start.x>l.reach){
     l.reach=l.x-start.x
     l.bend=clamp((l.y-start.y)/c.h-.19,-.135,.2)
    }
   }
   if(drag.mode==='carve')engrave(p,a)
   if(drag.mode==='stamp'&&dist(p,a)>3)drag.depth=.22
   if(drag.mode==='weld')press(p,min(12,dist(p,a))*.011)
   drag.p=p
  }
  function press(p,amount){
   const [a,b]=seams(),near=dist(a,p)<dist(b,p)?0:1
   if(dist(p,near?b:a)<39){
    weld(c,near,amount);batch=null
   }
  }
  function up(p){
   move(p);hover=keyboard?p:null
   if(!drag)return
   if(drag.mode==='pull'){
    const l=m.loose,[start,end]=seams(),miss=dist(l,end)
    if(l.reach>=15&&miss<41&&l.y>(start.y+end.y)*.5){
     attach(c,l.reach,l.bend,miss)
     delete m.loose;batch=null;fx('pat',.55)
    }else if(l.reach<15){delete m.loose;say('Pull out a little farther to form the loop.')}
   }
   if(drag.mode==='weld')press(p,.05)
   if(drag.mode==='pierce'){
    if(bore(c,...toPot(p)))fx('tearDough',.44)
    else say('Choose a clear spot inside the foot.')
   }
   if(drag.mode==='stamp'){
    const [x,z]=toPot(p),size=sealSize(c,x,z)
    if(!size)say('Leave some clay around your mark.')
    else{
     c.stamp={x:q(x),z:q(z),size:q(size),rotation:-c.angle,depth:q(drag.depth),mark:state.makerMark}
     fx('pat',.63);controls()
    }
   }
   if(drag.mode==='loop')fx(c.floor<5?'topping':'pat',.3)
   drag=null;keyboard=false
   if(m.phase==='wire'&&!m.travel)controls()
   save()
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'||k==='tab')return false
   if(k.startsWith('arrow')){
    if(drag&&!keyboard)return true
    if(m.phase==='wire'){
     if(k==='arrowdown'){if(!drag)down({x:X,y:300});up({x:X,y:drag.p.y+12})}
     return true
    }
    const step=e.shiftKey?3:10
    cursor={x:clamp(cursor.x+step*((k==='arrowright')-(k==='arrowleft')),X-177,X+235),
     y:clamp(cursor.y+step*((k==='arrowdown')-(k==='arrowup')),58,400)}
    move(cursor)
   }else if(k===' '&&!drag){down(cursor);keyboard=!!drag}
   else if(m.phase==='foot'&&!drag){
    if(k==='enter')m.tool==='carve'?useSeal():fire()
    else if(k==='l'||k==='backspace')toolMode('loop')
    else if(k==='p'&&withDrain(c))toolMode('pierce')
    else if(k==='h'&&c.kind==='mug')toolMode('handle')
    else if(k==='m')toolMode('stamp')
    else return false
   }
   return true
  }
  function handles(y){
   const slant=drag?.slant||0
   for(const k of [-1,1]){
    const x=X+k*169,v=y+k*slant*14
    // Turned handles lie flat against the wheel. Follow the changing
    // pull with both knots so the taut wire never floats above the bat.
    oval(g,x+3,v+5,13,32,'#200e164d')
    for(let j=-28;j<=28;j++){
     const w=round(8+1.35*cos(j*.24)-max(0,abs(j)-25))
     const off=round(j*(k*.18+slant*.2)),u=x+off
     dot(u-w-1,v+j,'#341312',2*w+3)
     dot(u-w+1,v+j,j===-24||j===23?'#552418':'#8c431e',2*w-1)
     dot(u-w+2,v+j,'#bc682e',w+3)
     dot(u-w+3,v+j,j%7===0?'#ecab6b':'#ffbd70',2)
     if(j%7)dot(u+1,v+j,'#9b5325',2)
    }
    for(let j=-2;j<=2;j++){
     const z=v+j*2
     dot(x-7,z+1,'#412419',16)
     dot(x-7,z,j===2?'#ffde92':'#daab6e',16)
    }
    const u=x-round(26*(k*.18+slant*.2))
    disc(u,v-26,8,4,'#5c2b1b')
    disc(u,v-27,7,3,'#e8a566')
    dot(u-5,v-29,'#fff7b8',9)
   }
  }
  function strand(y){
   const s=(drag?.slant||0)*14
   line(X-169,y-s+1,X+169,y+s+1,'#1c1113',2)
   line(X-169,y-s,X+169,y+s,'#fff2b2',2)
   line(X-169,y-s+1,X+169,y+s+1,'#b89364')
  }
  function grip(){
   const [a,b]=seams(),l=m.loose
   if(l){
    const reach=a.x+l.reach*1.25
    const through=min(reach,l.x+max(0,l.y-a.y)*.83)
    g.save();g.lineCap='round'
    for(const [w,v,ink] of [[22,1,'#341919'],[19,1,'#79503a'],[16,-1,'rgb('+clay[c.body]+')'],[5,-5,'#ffe4bf57'],[2,-7,'#ffddba97']]){
     g.lineWidth=w;g.strokeStyle=ink;g.beginPath();g.moveTo(a.x,a.y+v)
     g.bezierCurveTo(through,a.y+v+c.h*(l.bend-.12),through,l.y+v-7,l.x,l.y+v)
     g.stroke()
    }
    g.restore()
   }
   for(const [i,p] of [a,b].entries()){
    if(c.grip&&!m.joins)continue
    const f=m.joins?.[i]||0
    g.save();g.globalAlpha=clamp(1.2-f*1.47)
    for(let n=-1;n<=1;n++){
     const y=p.y+n*5,x=p.x-14+abs(n)*2
     line(x,y+2,p.x+2,y-3,'#692c19',2)
     line(x,y+4,p.x+2,y-1,'#ffcc87')
     line(x+6+n*4,p.y-7,x+4+n*4,p.y+7,'#4a1d1577')
    }
    g.restore()
   }
  }
  function side(){
   const cut=m.phase==='wire',drying=m.phase==='dry'
   const wireY=round(355-(1-m.travel)*(ring(c)*.452+12)+4)
   g.save();g.translate(-camera(),0)
   wheel()
   const rad=ring(c),y=355
   shadow(g,500,y-rad*.226+4,rad*1.84,.23)
   shadow(g,X,y-rad*.226+1,rad*1.14,.19)
   if(cut)strand(wireY)
   if(!batch||drying)batch=painter(c,.226,true,c.angle)
   g.save();g.translate(X-C,y-B)
   assemble(g,c,batch,c.angle,true)
   g.restore()
   g.restore()
   if(cut)handles(wireY)
   if(drying&&!calm){
    const sweep=sin(phase*PI)
    const side=200+phase*560
    const shade=g.createLinearGradient(side-440,120,side+170,460)
    shade.addColorStop(0,'#220f343e');shade.addColorStop(1,'#efa04023')
    g.save();g.globalAlpha=sweep;g.fillStyle=shade;g.fillRect(0,0,960,540);g.restore()
   }
   if(drying&&phase<.24){
    const h=round(360+phase*188)
    g.save();g.globalAlpha=clamp(1-phase*4.5)
    strand(h);handles(h)
    g.restore()
   }
   if(!confirm&&m.phase==='foot'&&m.tool==='handle')grip()
  }
  function carve(){
   const pen=drag?.p||hover
   oval(g,X+5,Y+8,158,158,'#140b1077')
   oval(g,X,Y,155,155,'#33191a')
   oval(g,X,Y,152,152,gradient(g,Y-152,304,'#ffc677','#9b501e','#552711'))
   oval(g,X,Y,143,143,'#663019')
   oval(g,X,Y,141,141,'#ffcb80')
   oval(g,X,Y,139,139,'#3d1d16')
   oval(g,X,Y,134,134,gradient(g,Y-134,268,'#f4c581','#cf914e','#af7945'))
   for(let i=0;i<21;i++){
    const r=noise(i)*121
    oval(g,X-4+r*.03,Y,r,r*.88,'#5d1e0914',1.5)
   }
   if(m.sketch)impression(g,{mark:m.sketch},X,Y,256)
   if(pen&&dist(pen,{x:X,y:Y})<133)tool(g,pen,'stylus')
  }
  function trimBase(dt,t){
   if(!view){head=lathe(env);view=under(env);showBase=baseView(env,view)}
   const spin=m.tool==='loop'&&!confirm
   const p=drag?.p||hover
   const r=p?dist(p,{x:X,y:Y})/view.R:2
   const touching=drag?.mode==='loop'&&r<1.06
   // Bring the wheel up under the loop and let it coast as the
   // hand lifts. Nothing keeps sliding under a tool laid down to rest.
   speed=!spin?0:touching?min(1,speed+dt*5):calm?0:max(0,speed-dt*2.6)
   const step=speed*dt*4.55
   if(step)c.angle=(c.angle+step)%tau
   if(touching){
    const a=atan2(p.x-X,Y-p.y)-c.angle
    const n=max(1,Math.ceil(step*5))
    for(let i=0;i<n;i++)shave(c,r,a+(i+.5)*step/n,dt*speed/n,drag.pressure)
    if(!calm&&t-last>.075){
     last=t;flecks.push({x:p.x,y:p.y,a:a+c.angle+noise(t)*.52,r:noise(t+3),start:t})
    }
   }
   sound?.update(speed*.43,touching?clamp(c.floor/8,.25,.66):0,.08,.24,c.angle)
   g.drawImage(head,0,0,960,540)
   if(m.tool==='carve'){carve();return}
   showBase(touching)
   flecks=flecks.filter(f=>t-f.start<1.2)
   for(const f of flecks){
    const age=t-f.start,b=age*(107+f.r*128)
    const x=f.x+b*cos(f.a),y=f.y+b*sin(f.a)+b*age*.33
    const r=2+f.r*5
    g.save();g.globalAlpha=clamp(1.2-age)
    for(const [dy,ink] of [[3,'#471d16a5'],[0,'rgb('+clay[c.body]+')'],[-1,'#f0c69c']]){
     g.beginPath();g.arc(x,y+dy,r,f.a+age*4,f.a+age*4+1.55+f.r*4.8)
     g.lineWidth=dy===-1?1:3;g.strokeStyle=ink;g.stroke()
    }
    g.restore()
   }
   if(!p||r>1.23||confirm){
    if(!speed&&(m.tool==='loop'||m.tool==='pierce'))tool(g,{x:X+116,y:Y+132},m.tool)
    return
   }
   if(m.tool==='stamp'){
    if(!c.stamp&&state.makerMark){
     const size=sealSize(c,...toPot(p))*view.scale
     const d=size||view.R*.31
     const valid=size>0
     oval(g,p.x,p.y,d*.56,d*.56,valid?'#ffe2a1cc':'#9b422acc',1.3)
     g.save();g.globalAlpha=valid?.5+(drag?.depth||0)*.44:.25
     impression(g,{mark:state.makerMark},p.x,p.y,d);g.restore()
    }
   }else{
    if(m.tool==='pierce'&&holes(c).length<(c.kind==='dripper'?1:5)){
     const rad=clamp((c.kind==='dripper'?16:8)*view.scale,5,view.R*.38)
     oval(g,p.x,p.y,rad,rad,canBore(c,...toPot(p))?'#ffe0a7':'#942a1e',1.7)
    }
    tool(g,p,m.tool)
   }
  }
  const above=()=>m.phase==='foot'&&m.tool!=='handle'&&!confirm
  function paint(dt,t){
   fromAbove(canvas,above())
   if(m.phase==='dry'){
    phase=clamp((Date.now()-m.start)/m.drying)
    c.water=clamp(c.water-dt*.26);c.pool=clamp(c.pool-dt*.58)
    if(phase===1){
     dry(c);controls();batch=null;save();fx('pat',.44)
    }
   }
   if(drag?.mode==='weld')press(drag.p,dt*1.12)
   if(drag?.mode==='stamp')drag.depth=clamp(drag.depth+dt*1.27)
   if(above())trimBase(dt,t)
   else{
    sound?.update(0,0,0,0,0)
    side()
   }
  }
  function cancel(){
   if(drag?.mode==='pull'&&m.loose?.reach<15)delete m.loose
   drag=null;hover=null;keyboard=false;sound?.update(0,0,0,0,0)
   if(m.phase==='wire'&&!m.travel)controls()
  }
  function destroy(){fromAbove(canvas,false);sound?.destroy();SceneRaster.release(head,view?.canvas,view?.handle?.canvas)}
  function keyup(e){if(e.key===' '&&keyboard&&drag)up(cursor)}
  controls()
  return {key,keyup,prompt,down,move,up,cancel,destroy,paint}
 }
 return {mount,impression,underside,fromAbove,model:{init,wire,pullWire,dry,shave,bore,sealSize,attach,weld,bisque,drawMark,pack,unpack}}
})()
