/* Route 04. A pair of counterbalanced cars share one cable. The little
   cabin in the pass and the one on the platform use the same livery. */
(()=>{
 'use strict'
 const {sin,cos,PI,abs,min,max,round,floor}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const ease=n=>{n=clamp(n);return n*n*(3-2*n)}
 const noise=n=>abs(sin(n*37.153+13.75)*1557.36)%1
 function tile(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
 }
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(g,x,y,w,h,c){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=c;g.fill()
 }
 // The station wall behind a panel, close up. Every dot of paint comes out the
 // same whole size, so it stays as crisp as the panel in front of it.
 function wall(g,art,x,y,across,w,h){
  const k=max(1,round(w/across)),sw=w/k,sh=h/k
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(art,round(x-sw/2),round(y-sh/2),sw,sh,0,0,w,h);g.restore()
 }
 function halo(g,x,y,r,c){
  const glow=g.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00')
  rect(g,x-r,y-r,r*2,r*2,glow)
 }
 function line(g,x1,y1,x2,y2,w,c){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function label(g,text,x,y,size,col='#ffe8af'){
  g.font='bold '+size+'px Cedar, monospace';g.textAlign='center';g.fillStyle=col;PanelType.legend(g,text,x,y,size)
 }
 function grad(g,y,h,...cols){
  const c=g.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>c.addColorStop(i/(cols.length-1),v))
  return c
 }
 function box(g,x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }

 // The starter, the line bell and the route map are painted in whole pixels, like the other
 // instruments. Everything here lands on the canvas's own grid, unsoftened.
 const crisp=(()=>{
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
  const grad=(g,y,h,...cols)=>{
   const steps=(cols.length-1)*11,stops=cols.map(rgb)
   return v=>{
    const q=clamp(round(clamp((v-y)/h)*steps)/steps)*(cols.length-1),i=min(cols.length-2,floor(q))
    return 'rgb('+stops[i].map((n,k)=>round(n+(stops[i+1][k]-n)*(q-i)))+')'
   }
  }
  function onGrid(g,paint){
   const m=g.getTransform()
   g.save();g.setTransform(1,0,0,1,0,0)
   paint(x=>round(m.a*x+m.e),y=>round(m.d*y+m.f),m.a,y=>(y-m.f)/m.d)
   g.restore()
  }
  function rect(g,x,y,w,h,c){
   if(typeof c==='function'){box(g,x,y,w,h,0,c);return}
   onGrid(g,(X,Y)=>{g.fillStyle=c;g.fillRect(X(x),Y(y),max(1,X(x+w)-X(x)),max(1,Y(y+h)-Y(y)))})
  }
  function rows(g,top,bottom,c,unit,span){
   for(let y=top;y<bottom;y++){
    g.fillStyle=typeof c==='function'?c(unit(y+.5)):c
    const [from,to]=span(y);g.fillRect(from,y,to-from,1)
   }
  }
  function box(g,x,y,w,h,r,c){
   onGrid(g,(X,Y,k,unit)=>{
    const l=X(x),e=X(x+w),top=Y(y),end=Y(y+h),R=min(round(r*k),(end-top)/2)
    rows(g,top,end,c,unit,j=>{
     const d=max(0,R-.5-min(j-top,end-1-j)),inset=round(R-Math.sqrt(max(0,R*R-d*d)))
     return [l+inset,e-inset]
    })
   })
  }
  function oval(g,x,y,w,h,c){
   onGrid(g,(X,Y,k,unit)=>{
    const W=max(1,round(w*k*2)),H=max(1,round(h*k*2)),l=X(x-w),top=Y(y-h)
    rows(g,top,top+H,c,unit,j=>{
     const d=(j-top+.5)/H*2-1,half=round(W/2*(1-Math.sqrt(max(0,1-d*d))))
     return [l+half,max(l+half+1,l+W-half)]
    })
   })
  }
  function line(g,x1,y1,x2,y2,w,c){
   onGrid(g,(X,Y,k)=>{
    const T=max(1,round(w*k)),o=T>>1,a=X(x1),b=Y(y1),u=X(x2)-a,v=Y(y2)-b,n=max(1,abs(u),abs(v))
    g.fillStyle=c
    for(let j=0;j<=n;j++)g.fillRect(a+round(u*j/n)-o,b+round(v*j/n)-o,T,T)
   })
  }
  // Angles start at the top and run clockwise.
  function arc(g,x,y,r,from,to,w,c){
   onGrid(g,(X,Y,k)=>{
    const R=r*k,T=max(1,w*k)/2,cx=X(x),cy=Y(y),far=Math.ceil(R+T),span=to-from
    g.fillStyle=c
    for(let v=-far;v<=far;v++){
     let start=null
     for(let u=-far;u<=far+1;u++){
      const on=abs(Math.hypot(u,v)-R)<=T&&(span>=2*PI||((Math.atan2(u,-v)-from)%(2*PI)+2*PI)%(2*PI)<=span)
      if(on)start??=u
      else if(start!==null){g.fillRect(cx+start,cy+v,u-start,1);start=null}
     }
    }
   })
  }
  function poly(g,c,...pts){
   onGrid(g,(X,Y)=>{
    const p=[];for(let i=0;i<pts.length;i+=2)p.push([X(pts[i]),Y(pts[i+1])])
    const ys=p.map(q=>q[1])
    g.fillStyle=c
    for(let y=min(...ys);y<max(...ys);y++){
     const hit=[]
     p.forEach(([ax,ay],i)=>{
      const [bx,by]=p[(i+1)%p.length]
      if((ay<=y)!==(by<=y))hit.push(ax+(y+.5-ay)/(by-ay)*(bx-ax))
     })
     hit.sort((a,b)=>a-b)
     for(let i=1;i<hit.length;i+=2)g.fillRect(round(hit[i-1]),y,max(1,round(hit[i])-round(hit[i-1])),1)
    }
   })
  }
  // A polished dome in rings of colour, broken up where one meets the next.
  const domes=new Map()
  function dome(g,x,y,r,stops){
   const k=g.getTransform().a,R=round(r*k),key=R+stops.join()
   if(!domes.has(key)){
    const c=tile(R*2+1,R*2+1),q=c.getContext('2d'),tone=grad(q,0,1,...stops)
    for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){
     if(Math.hypot(u,v)>R+.2)continue
     const away=Math.hypot(u+R*.33,v+R*.45)/(R*1.42)
     q.fillStyle=tone(away+((u+v&1)-.5)*.022);q.fillRect(u+R,v+R,1,1)
    }
    if(domes.size>12)domes.clear()
    domes.set(key,c)
   }
   onGrid(g,(X,Y)=>g.drawImage(domes.get(key),X(x)-R,Y(y)-R))
  }
  // The game's own lettering. Each letter starts on a whole pixel, or equal
  // strokes would come out one wide here and two wide there. At odd sizes
  // the gap under the dot of an i is a whole row as well.
  const written=new Map()
  function words(text,size,col){
   const key=size+col+text
   if(written.has(key))return written.get(key)
   const c=tile(1,1),g=c.getContext('2d'),font=size+'px Cedar, monospace',edge=.06*size
   g.font=font
   let end=0
   const at=Array.from(text,ch=>{const x=end;end+=round(g.measureText(ch).width)+(ch===' ');return [ch,x]})
   c.width=end+2;c.height=size*2;c.base=round(size*1.4)
   g.font=font;g.fillStyle=col
   for(const [ch,x] of at)g.fillText(ch,x+1-edge,c.base-.012*size)
   const im=g.getImageData(0,0,c.width,c.height),d=im.data,ink=rgb(col)
   for(let i=0;i<d.length;i+=4){d[i+3]=d[i+3]>126?255:0;d[i]=ink[0];d[i+1]=ink[1];d[i+2]=ink[2]}
   g.putImageData(im,0,0)
   if(written.size>80)written.clear()
   written.set(key,c)
   return c
  }
  function label(g,text,x,y,size,col='#ffe8af'){
   g.font='bold '+size+'px Cedar, monospace';g.textAlign='center';g.fillStyle=col
   if(!/[a-z]/.test(text)){PanelType.draw(g,text,x,y,size);return}
   onGrid(g,(X,Y,k)=>{const c=words(text,2*floor(size*k/2)+1,col);g.drawImage(c,X(x)-(c.width>>1),Y(y)-c.base)})
  }
  function screw(g,x,y,k){
   oval(g,x,y+1,5,5,'#331919');oval(g,x,y,4,4,'#aca08b');oval(g,x-1,y-1.5,2.5,1.5,'#ffdfa5')
   line(g,x-3*cos(k),y-3*sin(k),x+3*cos(k),y+3*sin(k),1,'#4c3c37')
  }
  function brass(g,x,y,r){
   oval(g,x,y+1,r+.5,r+.5,'#1d161c');oval(g,x,y,r*.95,r*.95,'#6b2c1c')
   oval(g,x-.6,y-.6,r*.8,r*.8,'#ab571c');oval(g,x-1.2,y-1.2,r*.62,r*.62,'#e79c39')
   oval(g,x-2.6,y-3,r*.32,r*.26,'#ffe89c')
   oval(g,x,y,r*.24,r*.24,'#40221b');rect(g,x-.7,y-1,1.5,1.5,'#ffbe51')
  }
  return {onGrid,poly,dome,rect,oval,line,arc,box,grad,label,screw,brass}
 })()

 // Trail markers. The upper fork continues down to the lake, the lower
 // fork runs off the side of the gravel to the lower station.
 function marker(g,night){
  Woods.sign(g,915,410,false,'TRAM',night)
 }

 // Project the same crossing as the train bridge. Both ropes continue
 // under the trees and above the eaves, past every camera position.
 let deckCar=[]
 const sag=x=>114-.16*(x-510)-.00005*(x-510)**2
 const slope=x=>-.16-.0001*(x-510)
 const spacing=4
 // One rope in whole pixels, stepping down as it falls away.
 function strand(g,lane,col){
  const m=g.getTransform(),end=g.canvas.width,thick=max(1,round(m.d*.8))
  const at=u=>round(m.d*(sag((u+.5-m.e)/m.a)+lane)+m.f)
  g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=col
  for(let u=0,from=0,y=at(0);u<=end;u++){
   const next=u<end?at(u):NaN
   if(next!==y){g.fillRect(from,y,u-from,thick);from=u;y=next}
  }
  g.restore()
 }
 function pass(g,s,v,t,night,dawn,bridge=0,sharp=false){
  const view=ValleyRail.crossingView(s.room)
  if(!view)return
  const deck=s.room==='deck'&&!v.optics
  if(deck)deckCar=[]
  const powered=s.discover?.liftPower
  const phase=s.calm ? .23 : ((v.time||0)+12)%54/54
  const travel=powered ? .5-.5*cos(2*PI*phase) : 0
  const near=-130+1280*travel
  g.save()
  g.translate(bridge+view.x,view.y)
  g.scale(view.z,view.z)
  g.translate(-522,-148)
  for(const lane of [0,spacing]){
   if(sharp){strand(g,lane,night?'#071322cd':dawn?'#502d33b0':'#253648ac');continue}
   g.beginPath()
   g.moveTo(-720,sag(-720)+lane)
   g.quadraticCurveTo(300,sag(-720)+1020*slope(-720)+lane,1320,sag(1320)+lane)
   g.strokeStyle=night?'#071322cd':dawn?'#502d33b0':'#253648ac'
   g.lineWidth=lane ? .83 : 1.04
   g.stroke()
  }
  // With the starter off both cars are docked, out of sight at the
  // terminals. Never park a cabin halfway over the valley.
  if(powered){
   for(const far of [true,false]){
    const x=far?1020-near:near,y=sag(x)+(far?spacing:0)
    const size=far ? .82 : 1
    g.save()
    g.translate(x,y);g.scale(size,size)
    const cabin=g=>{
    // Wheels follow the cable's tangent. The hanger stays vertical.
    g.save();g.rotate(Math.atan(slope(x)))
    rect(g,-5,-1,10,2,'#192539')
    for(const u of [-4,2])rect(g,u,-2,2,2,night?'#152238':'#30425a')
    g.restore()
    rect(g,-1,0,2,8,night?'#101933':'#25354a')
    rect(g,-4,6,8,2,'#1b263c')
    const shade=night?'#101329':dawn?'#472733':'#26314a'
    const paint=night?'#91332c':far?'#b65e3a':'#da5427'
    box(g,-13,7,26,19,3,shade);box(g,-12,8,24,16,2,paint)
    rect(g,-11,8,21,1,night?'#eb9857':'#ffdb9c')
    rect(g,-12,10,24,9,shade)
    for(const u of [-10,-3,4]){
     rect(g,u,11,6,7,night?'#eb9d50':far?'#526883':'#456389')
     rect(g,u,11,5,2,night?'#ffe6a3':dawn?'#eac399':'#99c9df')
    }
    rect(g,-12,19,24,2,night?'#e79858':'#ffdc96')
    rect(g,-10,23,20,1,night?'#4f1924':'#883932')
    }
    if(sharp)SceneRaster.hard(g,-15,-5,30,33,cabin)
    else cabin(g)
    if(night)halo(g,0,15,22,'#ff802c51')
    g.restore()
    if(deck&&x>353&&x<673)deckCar.push({x:bridge+x,y:y+size*16})
   }
  }
  g.restore()
 }

 // The line bell is a pair of brass gongs on a sprung Morse key. A
 // short strike and a held strike lift different hammers. The call on
 // the punched strip is played on both departures, even after a reload.
 const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 const codes='.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' ')
 const code=c=>codes[abc.indexOf(c)]
 const initial=marks=>abc[codes.indexOf(marks)]||''
 function ring(api,mark,level=1){
  const pitch=mark==='-'?76:81
  api.note(pitch,.86*level,'fieldBell')
 }
 function signature(call){
  const list=[]
  let time=.42
  for(const letter of call||''){
   for(const mark of code(letter)||''){
    list.push({mark,time})
    time+=mark==='-'?.32:.16
   }
   time+=.16
  }
  return list
 }
 function brass(g,x,y,r,night=false){
  g.save();g.translate(x,y);g.scale(r,r)
  oval(g,.02,.09,1.03,1.05,'#200f168f')
  oval(g,0,0,1,1,'#1d161c')
  const shade=g.createRadialGradient(-.6,-.44,0,-.28,-.4,1.51)
  const colors=night?['#ffdd8c','#b26727','#543422','#201319','#754024']:['#ffefaa','#e79c39','#9c4516','#492122','#ca782a']
  colors.forEach((c,i)=>shade.addColorStop(i/4,c))
  oval(g,0,0,.95,.95,shade)
  oval(g,-.46,-.56,.20,.075,'#ffffc9a3')
  oval(g,0,0,.21,.21,'#40221b');oval(g,0,-.04,.13,.13,'#ffbe51')
  g.restore()
 }
 function stud(g,x,y,size,night){
  const cap=night?'#894829':'#b87433'
  oval(g,x,y+.65,size+.5,size+.6,'#170e1a')
  oval(g,x,y,size,size,cap)
  rect(g,x-size*.7,y-size*.7,size,1,night?'#efb674':'#ffe9a3')
  rect(g,x,y,size,1,'#613121')
 }
 function chips(g,x,y,w,h,count,seed=0){
  for(let i=seed;i<count+seed;i++){
   const a=round(x+w*noise(3*i)),b=round(y+h*noise(41+i))
   rect(g,a,b,i%3?.75:2,.75,i%3?'#ffe0874c':'#1e0c1c62')
   if(!(i%6))rect(g,a+.75,b+.75,1.5,1,'#be632679')
  }
 }
 function callBox(g,s,night){
  const d=s.discover
  g.save();g.translate(397,282)
  rect(g,-4,-66,5,46,'#2d1616');rect(g,-3,-66,2,45,night?'#63423d':'#985326')
  rect(g,-3,-66,.75,45,night?'#b38f65':'#ffc474')
  for(const y of [-60,-35]){
   rect(g,-7,y,11,4,'#281117');rect(g,-6,y,10,3,night?'#594238':'#995e35')
   rect(g,-5,y,9,.75,night?'#b4864b':'#ffd686');stud(g,3,y+1,.8,night)
  }
  line(g,-2,-65,13,-65,4,'#241b1b')
  line(g,-2,-66,13,-66,1,night?'#745549':'#f3ba72')
  rect(g,-5,-49,8,4,'#352220');rect(g,-5,-49,8,1,'#f8cd79')
  box(g,-21,-20,48,57,3,'#190e1788')
  box(g,-23,-24,47,55,3,'#261621')
  box(g,-22,-23,44,52,2,grad(g,-23,52,...(night?['#b69c71','#3c3a42','#172038']:['#ffe7a6','#465550','#182627'])))
  rect(g,-21,-21,42,47,night?'#232835':'#28504b')
  rect(g,-20,-21,40,1,night?'#675451':'#aba067')
  rect(g,-18,-20,36,21,'#140e1b70');rect(g,-18,1,36,.75,'#fbb85c66')
  rect(g,-18,3,36,10,'#151523')
  brass(g,-10,-9,10,night);brass(g,10,-9,10,night)
  chips(g,-21,-22,41,48,111)
  for(const x of [-19,19])for(const y of [-19,24])stud(g,x,y,1.2,night)
  rect(g,-14,4,28,8,'#dfb373')
  label(g,d.lineCall||'•  —',0,11,8,'#361817')
  box(g,-12,15,24,9,2,'#1d161c');rect(g,-9,15,18,6,night?'#c75821':'#e26623')
  rect(g,-8,15,16,1.5,'#ffd068')
  for(let x=-7;x<9;x+=3)rect(g,x,17,1,3,'#6e2619b3')
  rect(g,-9,21,19,1,'#230f1b');rect(g,-9,23,19,.75,night?'#543136':'#c78650')
  if(night)halo(g,0,-13,34,'#ff8b274a')
  g.restore()
 }
 function lineBell(host,s,api){
  const {rect,oval,box,grad,label,screw,brass}=crisp
  const d=s.discover,cv=canvasView(host,'Route 04 line bell')
  const g=cv.getContext('2d'),tests=['UP','DOWN']
  let stage=d.lineChecks||0,word=d.lineCall||'',marks='',sent=!!word
  let w,h,a,x,y,bg,down=null,pressed=0,warning='',last='',until=0,flash=0,frame
  const target=()=>tests[stage]||''
  const prefix=()=>target()[word.length]
  const complete=()=>!target()&&!!(word||marks)
  const unit=()=>initial(marks)
  const controls=[]
  function announce(){
   const goal=target()?'Key '+target()+'. Next letter is '+prefix()+' '+code(prefix())+'.':'Key your own call, one to three initials. S to stamp it on the car.'
   cv.setAttribute('aria-label',goal+' Period for a dot, hyphen for a dash, Enter for next letter, Backspace to erase. '+word+' '+marks+' '+warning)
  }
  function resize(){
   const r=host.getBoundingClientRect(),aspect=clamp(r.width/max(1,r.height),.32,3.5)
   const units=max(464,494*aspect)
   a=PanelType.snap(units,r.width,1.1)
   w=cv.width=round(a*units);h=cv.height=round(w/aspect)
   PanelType.fit(cv,r.width)
   x=round((w-446*a)/2);y=round((h-464*a)/2)
   bg=tile(w,h)
   const b=bg.getContext('2d'),sw=clamp(314*aspect,96,561)
   wall(b,api.art('station'),692,485,sw,w,h)
   WeatherArt.wall(b,w,h,s,'#2817229e','#0b1421cf')
   b.translate(x,y);b.scale(a,a)
   box(b,1,9,446,456,18,'#180c16a1')
   box(b,0,0,446,456,16,'#1d131b')
   box(b,3,2,440,450,13,grad(b,0,456,'#efc490','#726350','#4d413b'))
   box(b,6,6,434,440,11,grad(b,0,448,'#537b72','#324b4a','#1b3337'))
   for(let i=0;i<2600;i++){
    const xx=8+floor(430*noise(i*27)),yy=7+floor(437*noise(i+673))
    rect(b,xx,yy,1+floor(2*noise(i+2)),1,i%3?'#dceab21f':'#20141b40')
   }
   for(const px of [19,427])for(const py of [18,432])screw(b,px,py,px*py)
   box(b,27,42,392,178,6,'#241e22')
   box(b,29,43,388,158,4,grad(b,43,158,'#b88b54','#ffe3a4','#f3d09a','#c39869'))
   for(let j=0;j<7;j++){
    for(let i=0;i<4;i++){
     const n=j+7*i,xx=47+94*i,yy=66+j*20
     if(n>=26)continue
     label(b,abc[n],xx,yy,17,'#562b21')
     symbols(b,codes[n],xx+14,yy-6,14,'#2f241b')
    }
   }
   for(const px of [127,221,315])rect(b,px,51,1,140,'#b68557')
   for(const px of [368,389])brass(b,px,173,10)
   box(b,24,212,398,108,5,'#15191c')
   box(b,27,215,392,102,4,grad(b,215,102,'#100e0e','#3b2921','#291d1d'))
   for(const px of [34,407])rect(b,px,221,4,87,'#120f12')
  }
  function symbols(ctx,pattern,pos,yy,spacing,ink){
   for(const [index,m] of [...pattern].entries()){
    if(m==='.')oval(ctx,pos+index*spacing,yy,2.85,2.85,ink)
    else rect(ctx,pos+index*spacing-5,yy-2,10,4,ink)
   }
  }
  function fail(message){
   warning=message;api.fx('snap',.48);announce()
  }
  function erase(){
   sent=false;warning=''
   if(marks)marks=marks.slice(0,-1)
   else if(word){marks=code(word.slice(-1));word=word.slice(0,-1)}
   api.fx('click',.55);announce()
  }
  function hit(m){
   if(sent){sent=false;word=''}
   if(marks.length>=4){fail('Four marks at most.');return}
   if(word.length>=3&&!target()){fail('Stamp those three initials.');return}
   warning='';marks+=m;last=m;until=performance.now()+165
   ring(api,m);announce()
  }
  function commit(){
   if(target()||!complete())return
   if(marks&&!unit()){fail('No letter matches. Erase one.');return}
   word+=unit();marks='';d.lineCall=word
   sent=true;flash=performance.now();warning=''
   api.save();api.fx('peg',.86);announce()
  }
  function next(){
   if(sent){sent=false;word='';announce();return}
   if(!target()&&((word&&!marks)||word.length===2&&unit())){commit();return}
   if(!unit()){fail(marks?'No letter matches. Erase one.':handWords('Tap for dot, hold for dash.','Space for dot, − for dash.'));return}
   if(target()&&unit()!==prefix()){fail('Try '+prefix()+' again.');marks='';announce();return}
   word+=unit();marks='';warning=''
   api.fx('click',.72)
   if(word===target()){
    d.lineChecks=++stage;word='';api.fx('chime',.6);api.save()
   }
   announce()
  }
  function offset(e){
   const r=cv.getBoundingClientRect()
   return [((e.clientX-r.left)*w/r.width-x)/a,((e.clientY-r.top)*h/r.height-y)/a]
  }
  cv.onpointerdown=e=>{
   if(e.button!==0||down!==null)return
   const [xx,yy]=offset(e)
   const button=controls.find(([mx,my,bw,bh])=>abs(mx-xx)<=bw/2&&abs(my-yy)<=bh/2)
   if(!button)return
   if(button[4]){button[4]();return}
   cv.setPointerCapture(e.pointerId);down=e.pointerId;pressed=performance.now()
   api.fx('click',.34)
  }
  cv.onpointerup=e=>{
   if(down!==e.pointerId)return
   down=null;hit(performance.now()-pressed>=278?'-':'.')
  }
  cv.onpointercancel=()=>down=null
  function key(e){
   if(e.repeat)return true
   const k=e.key.toLowerCase()
   if(k==='.'||k===' '||k==='-')hit(k==='-'?'-':'.')
   else if(k==='enter')next()
   else if(k==='backspace'||k==='delete')erase()
   else if(k==='s')commit()
   else return false
   return true
  }
  function draw(now){
   const active=down!==null,held=active&&now-pressed>=278
   g.drawImage(bg,0,0);g.save();g.translate(x,y);g.scale(a,a)
   label(g,'04   /   LINE BELL      '+(stage===2?'CALL SIGN':'TEST  '+(stage+1)+' OF 2'),223,30,18)
   const phrase=target()||'   ',count=phrase.length
   for(let j=0;j<count;j++){
    const xx=223+(j-(count-1)/2)*88
    const done=j<word.length,current=j===word.length
    const pattern=done?code(word[j]):(current?marks:'')
    const ink=done?'#96f4ae':current?'#ffcf79':'#a07760'
    const character=done?word[j]:(phrase[j]!==' '?phrase[j]:(current?unit():'')||'·')
    label(g,character,xx,267,39,ink)
    if(stage===0&&!done){
     const guide=code(phrase[j])
     symbols(g,guide,xx-(guide.length-1)*9,287,18,'#8c6955')
    }
    const len=stage===0?code(phrase[j]).length:pattern.length
    symbols(g,pattern,xx-(len-1)*9,287,18,ink)
    if(current)rect(g,xx-36,303,72,2,'#ffab36')
   }
   const hint=warning||(sent?'On the car. Listen as you leave.':target()?'Key '+target()+' one letter at a time.':'Sign the car with your initials.')
   label(g,hint,223,345,17,warning?'#ff9972':'#ffe9bb')
   controls.length=0
   function cap(xx,bw,name,fn,enabled=true){
    const gold=!fn,yy=383+(gold&&active?4:0)
    box(g,xx-bw/2-2,359,bw+4,54,6,'#15141b')
    box(g,xx-bw/2,yy-22,bw,49-(yy-383),5,gold?'#733224':'#69513a')
    box(g,xx-bw/2,yy-22,bw,42,5,grad(g,yy-22,42,...(gold?['#ffcc6b','#f18a26','#c55518']:enabled?['#fff1c4','#e5d3ad','#b98b56']:['#cbb48c','#b49a72','#8a6a47'])))
    label(g,name,xx,yy+5,17,enabled?'#2a1418':'#7a5a40')
    if(enabled)controls.push([xx,385,bw+4,55,fn])
   }
   cap(72,91,'Erase',erase,!!word||!!marks)
   cap(180,104,active?(held?'—':'•'):'Key',null)
   cap(286,88,sent?'New':'Next',next,sent||!!target()||word.length<2)
   cap(378,80,'Stamp',commit,!sent&&complete())
   const status=(active?(held?'-':'.'):now<until?last:'')
   for(const [i,m] of ['.','-'].entries()){
    const xx=134+172*i
    oval(g,xx-68,430,7,7,'#13161d')
    oval(g,xx-68,430,5,5,m===status?'#ffdf68':'#773a25')
    if(m===status)halo(g,xx-68,430,21,'#ffa328aa')
    label(g,i?handWords('Hold for dash','− for dash'):handWords('Tap for dot','Space for dot'),xx,435,15)
   }
   if(flash&&now-flash<500&&!s.calm)halo(g,223,270,187,'#ffa2532d')
   g.restore();frame=requestAnimationFrame(draw)
  }
  const observer=new ResizeObserver(resize);observer.observe(host)
  resize();announce();draw(performance.now())
  return {key,destroy(){observer.disconnect();cancelAnimationFrame(frame)}}
 }

 // At the platform a small pool of warm light falls across the breaker
 // box. If power is on the original two doors slide behind their jambs.
 // Sun-bleached stencil on the cream enamel stripe, matching the docked car.
 function livery(g,x,y,word,size,night){
  const h=size*.7,w=word.length*size*.66
  label(g,word,x,y+1,size,night?'#251829':'#ffe6b2')
  label(g,word,x,y,size,night?'#e5be86':'#732921')
  for(let j=0;j<w*.39;j++){
   const u=round(x+(noise(j+23)-.5)*w),v=round(y-h*noise(j+78))
   rect(g,u,v,j%3?1:2,1,j%3?'#9f462d3a':night?'#10173848':'#fffabe63')
  }
 }
 let planks
 function dampPlanks(){
  const c=document.createElement('canvas');c.width=356;c.height=108
  const g=c.getContext('2d');g.translate(-780,-515)
  for(const [x,w] of [[848,31],[957,27],[1064,31]])
   SceneRaster.shine(g,x,515,622,w,['#a4542f','#d47d38','#f3ac55','#ffd98f'],{level:.6,rise:12})
  return c
 }
 const running=s=>window.Upperline?.live(s)??!!s.discover.liftPower
 function platform(g,s,v,t,night){
  const power=running(s)
  const finish=window.RoomArt?.get(s)
  g.save()
  g.translate(64.5,244);g.rotate(-.092)
  for(const [x,y] of night?[[3,4]]:[[2.25,3],[3.75,3],[3,2.25],[3.75,4.5],[3,4.5]])label(g,'HOME',x,y,11,night?'#101126':'#4a2216')
  label(g,'HOME',3,3,11,night?'#dde6f5':'#fff0b4')
  g.restore()
  if(night){
   // Light from the shed lamp catches the orange enamel and the relay.
   const st=Discover.art('station')
   g.save()
   g.beginPath();g.rect(271,236,75,95)
   g.moveTo(585,368);g.lineTo(588,220);g.lineTo(609,194)
   g.lineTo(820,194);g.lineTo(846,222);g.lineTo(848,369);g.lineTo(840,375);g.lineTo(590,375);g.closePath()
   g.clip();g.globalAlpha=power?.29:.13;g.drawImage(st,0,0,960,540);g.restore()
   halo(g,413,205,111,'#ff8c2d7a');halo(g,413,205,26,'#ffb338d0')
   // The red hood and its cage are painted. Bring them back in the light of
   // their own bulb, then let the glass burn a little hotter.
   g.save();g.beginPath()
   for(const [x,y] of [[411,182],[418,182],[423,187],[426,194],[426,196],[425,197],[425,216],[421,220],[414,222],[407,220],[403.5,216],[403.5,197],[402,196],[402,194],[405,187]])g.lineTo(x,y)
   g.clip();g.globalAlpha=.92;g.drawImage(st,0,0,960,540);g.restore()
   halo(g,414,205,13,'#fff0a8b0')
   halo(g,309,288,98,'#ff9e323b')
   nightGlass(g,st,power)
   if(power){
    for(const x of [640,800])halo(g,x,264,65,'#ffab3d5e')
    // The cabin's panes in the damp planks, beyond the painted edge.
    g.drawImage(planks??=dampPlanks(),585,386.25,267,81)
   }
  }
  if(finish?.relay){
   g.save();g.scale(.75,.75);finish.relay(g,s,night);g.restore()
  }else for(let i=0;i<4;i++){
   const on=(s.discover.liftTaps??2)&(1<<i)
   rect(g,291.5+8.52*i,278,4.25,10,'#291716')
   rect(g,292+8.52*i,on?278:284,3.35,3.5,on?'#aaff82':'#ec5833')
  }
  // One lamp over the starter and one over the car.
  for(const [x,y,on] of [[308,236,s.discover.liftPower],[717,207,power]]){
   const lamp=on?'#63ff99':'#ff4320',pulse=on||s.calm||t%1.9<.65
   rect(g,x-6,y-2,12,5,'#211421');rect(g,x-4,y-1,8,3,pulse?lamp:'#941719')
   if(pulse){halo(g,x,y,on?15:21,lamp+'99');rect(g,x-2,y-1,4,1.5,'#fff5c2')}
  }
  callBox(g,s,night)
  livery(g,632,331,'04',finish?17:14,night)
  if(s.discover.lineCall)livery(g,797,331,s.discover.lineCall,13,night)
  if(!power)return
  const amount=v.fx.shuttleOpening=clamp((v.fx.shuttleOpening||0)+((abs(s.p.x-718)<117&&s.p.y<466)?1:-1)*(s.calm?1:v.dt*1.67))
  if(amount<=0)return
  const gap=round(ease(amount)*40),plate=Discover.art('station')
  g.save()
  g.beginPath();g.rect(677,212,84,161);g.clip()
  rect(g,677,212,84,161,grad(g,212,161,'#261524','#523431','#1b1522','#463c3e'))
  rect(g,679,223,80,68,'#101620')
  // The rear window looks across the same blue inlet as the loading bay.
  g.drawImage(plate,875,349,132,110,682,226,74,62)
  rect(g,682,226,74,62,night?'#081538c7':'#23456b66')
  rect(g,682,226,74,2,'#150e2584');rect(g,682,226,2,62,'#160e2684')
  rect(g,684,226,1,57,'#b8cbcb');rect(g,682,273,74,3,'#392821')
  rect(g,682,273,74,1,'#dfae72')
  rect(g,679,303,80,32,grad(g,303,32,'#432221','#975036','#652e21'))
  for(let x=684;x<756;x+=9){
   rect(g,x,305,1,28,'#521c1d');rect(g,x+1,305,1,28,'#d2874766')
   rect(g,x+4,308,1,2,'#803d23')
  }
  for(const x of [688,748]){
   rect(g,x,221,3,82,'#150e22');rect(g,x+1,222,1,80,'#dca264')
  }
  chips(g,681,306,75,24,122)
  rect(g,679,301,80,2,'#170f20');rect(g,679,303,80,1,night?'#be7731':'#ffa65b')
  for(const x of [685,750]){
   for(const y of [305,328])stud(g,x,y,1.25,night)
   rect(g,x-3,307,2,23,'#210c1688')
  }
  rect(g,679,333,80,11,'#29131a')
  rect(g,679,334,80,9,'#a04a2c')
  rect(g,679,335,80,2,'#f59043');rect(g,679,343,80,3,'#271823')
  chips(g,681,336,76,5,43)
  for(let x=680;x<760;x+=9){
   const tilt=(x-720)*.4
   line(g,x,346,x+tilt,373,1.2,'#24191c')
   line(g,x+1,346,x+tilt+1,373,.75,'#ecc57b55')
   for(let j=0;j<8;j++){
    const a=noise(x*11+j),col=j%3?'#fdc57548':'#1a0e18a0'
    const k=x+tilt*a+2+j%6
    line(g,k,346+a*23,k+tilt*.1,348+a*23,.75,col)
   }
  }
  rect(g,678,345,80,8,grad(g,345,8,'#100c19cd','#1a111200'))
  rect(g,678,369,80,5,'#170e16');rect(g,678,369,80,1,'#f8c270')
  for(let x=682;x<761;x+=8)rect(g,x,371,5,1,'#c3905699')
  halo(g,717,218,61,'#ffaf3f6b');rect(g,706,215,23,3,'#fff9ad')
  for(const [x,k] of [[677,-1],[719,1]]){
   g.drawImage(plate,x*plate.width/960,212*plate.height/540,42*plate.width/960,161*plate.height/540,x+gap*k,212,42,161)
   if(night){
    rect(g,x+gap*k,212,42,161,'#051233bb')
    g.save();g.beginPath();g.rect(x+gap*k,212,42,161);g.clip()
    g.translate(gap*k,0);nightGlass(g,plate,power);g.restore()
   }
   if(finish){
    const stop=719+gap*k
    rect(g,stop+(k<0?-1.5:0),213,1.5,159,'#170e1d')
    rect(g,stop+k*2.25,218,.75,148,night?'#ffbf76':'#fff4c3')
    for(const y of [220,299,360])rect(g,stop+k*2.25,y,1.5,4,night?'#894829':'#ad622f')
   }
  }
  g.restore()
  // Light from the open doorway hits the varnished planks. Each
  // plank breaks the reflection at its own edge.
  if(night){
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=amount
   halo(g,719,393,86,'#ff93344d')
   for(let j=0;j<46;j++){
    const w=gap*(1.24+.88*noise(j*66)),x=719-w/2+14*(noise(j*16)-.5)
    rect(g,x,389+j*2,w,1+noise(j+71),'rgba(255,163,56,'+((1-j/46)*noise(29*j)*.28)+')')
   }
   g.restore()
  }
 }

 // The cabin lamps click on a little before dark. Fading them in over blue
 // glass would leave it grey for most of the evening. They go on after the
 // dusk is laid over the platform, and the two doors carry theirs along.
 function cabinLamps(g,s,v){
  const late=clamp(WeatherArt.hour(s).night*12-6.2),plate=Discover.art('station'),power=running(s)
  if(!late||!plate)return
  const gap=round(ease(v.fx.shuttleOpening||0)*40)
  g.save();g.globalAlpha=late
  g.save();g.beginPath();g.rect(0,0,960,540);g.rect(677,212,84,161);g.clip('evenodd')
  nightGlass(g,plate,power);g.restore()
  g.beginPath();g.rect(677,212,84,161);g.clip()
  for(const [x,k] of [[677,-1],[719,1]]){
   g.save();g.beginPath();g.rect(x+gap*k,212,42,161);g.clip()
   g.translate(gap*k,0);nightGlass(g,plate,power);g.restore()
  }
  if(gap&&power){
   // The same lamps on the bench and the boards inside. The far window
   // keeps its evening.
   g.beginPath();g.rect(677,212,84,161);g.rect(682,226,74,62);g.clip('evenodd')
   g.globalCompositeOperation='overlay';rect(g,719-gap,214,gap*2,158,'#ffb14fc8')
   g.globalCompositeOperation='source-over';rect(g,719-gap,214,gap*2,158,'#ff9d3c2e')
  }
  g.restore()
 }
 function canvasView(host,aria){
  const cv=document.createElement('canvas')
  cv.setAttribute('aria-label',aria);cv.tabIndex=0
  cv.style.cssText='display:block;width:100%;height:100%;image-rendering:pixelated;outline:none;touch-action:none;cursor:pointer'
  host.appendChild(cv);cv.focus({preventScroll:true})
  return cv
 }
 const taps=[2,4,7,9]
 const volts=bits=>taps.reduce((sum,n,i)=>sum+((bits>>i&1)*n),0)
 function needle(v,r){
  const theta=(v/24-.5)*2.012
  return [178+sin(theta)*r,191-cos(theta)*r]
 }
 // Stationary painted metal, porcelain, grease, scale and instruction
 // plate are cached independently of the moving needle and contactor.
 function face(k){
  const {rect,box,line,arc,grad,label,screw}=crisp
  const cv=tile(Math.ceil(520*k),Math.ceil(414*k)),g=cv.getContext('2d');g.scale(k,k)
  box(g,5,16,510,394,19,'#1b1019a6')
  box(g,2,2,512,396,17,'#2d1b1b')
  box(g,4,4,508,392,14,grad(g,3,396,'#fae4a8','#4a3729','#351b1c'))
  box(g,8,8,500,379,12,grad(g,8,380,'#a7b592','#375754','#243c3e'))
  box(g,11,12,494,372,9,grad(g,11,370,'#3b6b65','#315356','#203838'))
  box(g,18,18,480,360,7,'#182d30')
  box(g,20,20,476,356,6,grad(g,17,350,'#7c9481','#3e6a63','#3a6262','#355550','#405953'))
  // Oxidised edges, worn switch surrounds, occasional enamel pinholes.
  for(let i=0;i<3200;i++){
   const x=12+floor(noise(i+1)*492),y=11+floor(noise(i+29)*370)
   const edge=min(x-10,505-x,y-10,382-y)<9
   rect(g,x,y,1+floor(noise(i+46)*3),1+Number(edge),edge&&noise(i+2)>.7?'#ae532fa8':i%2?'#ffdf9030':'#18112538')
  }
  for(const x of [30,486])for(const y of [30,365])screw(g,x,y,x*y)
  box(g,45,29,426,27,4,'#182426')
  label(g,'CEDAR  •  AERIAL LINE     04',258,48,17)
  for(const x of [55,461])screw(g,x,42,2)
  box(g,38,70,280,157,9,'#142127')
  box(g,41,68,274,155,7,grad(g,68,155,'#b6a17f','#62594b','#c7ae84'))
  box(g,44,71,268,147,5,'#252229')
  box(g,51,77,254,133,3,grad(g,76,136,'#90715a','#efd2a0','#ffe4ae','#f7d594','#b89166'))
  // Voltmeter with the cut-in mark in green and trip range in red.
  arc(g,178,191,97,-1.006,1.006,1,'#593b30')
  for(let i=0;i<=24;i++){
   const shade=i===18?'#1e7450':i>18?'#af3927':'#4a3026'
   const [u,v]=needle(i,74)
   line(g,...needle(i,97),...needle(i,i%6===0?82:90),i%6===0?2:1,shade)
   if(i%6===0)label(g,String(i),u,v+6,16,shade)
  }
  for(let r=95.5;r<103;r+=.6)arc(g,178,191,r,.447,.563,1,'#277556')
  label(g,'V',178,158,22,'#5f3c2b')
  for(const x of [48,308])for(const y of [75,214])screw(g,x,y,x/3)
  box(g,37,236,282,118,6,'#1f2024')
  box(g,40,238,276,111,4,grad(g,238,111,'#ffeac2','#c49767','#ffe2a7'))
  for(let i=0;i<4;i++){
   const x=74+69*i
   if(i)rect(g,x-35,240,2,107,'#6e5542')
   label(g,taps[i]+' V',x,261,18,'#3d2b2f')
   box(g,x-21,268,42,69,6,'#7a5333')
   box(g,x-20,269,40,65,5,'#23171c')
   box(g,x-14,274,28,52,3,'#120f19')
  }
  box(g,331,69,146,286,7,'#1b2b2a')
  box(g,333,68,142,282,6,grad(g,68,282,'#ccad75','#b48954','#916134'))
  box(g,335,70,138,277,4,'#283336')
  box(g,343,81,121,53,3,'#f4cf8e')
  label(g,'SET TO',403,101,16,'#382629')
  label(g,'18 VOLTS',403,123,21,'#9a3020')
  label(g,'PULL',404,192,17)
  box(g,379,201,50,113,9,'#82634b')
  box(g,381,203,46,109,8,'#1b1b23')
  rect(g,399,211,10,93,'#0f1117')
  for(const x of [353,455]){
   line(g,x,247,x,285,3,'#e9c682')
   line(g,x-7,277,x,285,3,'#e9c682');line(g,x+7,277,x,285,3,'#e9c682')
  }
  label(g,'START',404,336,17)
  return cv
 }
 function panel(host,s,api){
  const {rect,oval,box,line,grad,label,screw}=crisp
  const f=s.discover,cv=canvasView(host,'Line 04 starter')
  const g=cv.getContext('2d')
  let bits=f.liftTaps??2,lit=!!f.liftPower
  let voltage=volts(bits),speed=0,grip=lit?1:0,trip=0,done=-1
  let w,h,a,x,y,bg,base,drag=null,request,clock=0,last=0,closed=false,focused=-1
  function resize(){
   const box=cv.getBoundingClientRect()
   const ar=clamp(box.width/max(1,box.height),.36,3.1)
   const units=max(548,445*ar)
   a=PanelType.snap(units,box.width,1.1)
   w=cv.width=round(a*units);h=cv.height=round(w/ar)
   PanelType.fit(cv,box.width)
   x=round((w-516*a)/2);y=round((h-410*a)/2)
   bg=tile(w,h)
   const c=bg.getContext('2d'),st=api.art('station'),sw=clamp(335*ar,100,498)
   wall(c,st,539,496,sw,w,h)
   WeatherArt.wall(c,w,h,s,'#260d196d','#100e1cc5')
   halo(c,w*.56,h*.39,h*.51,'#ff8a2733')
   base=face(a)
  }
  function announce(){
   const sw=focused<0?'':' Switch '+(focused+1)+', '+taps[focused]+' volts, '+(bits>>focused&1?'on.':'off.')
   cv.setAttribute('aria-label',lit?'Line 04 running. Enter to return.':'Line 04 starter. '+volts(bits)+' of 18 volts.'+sw+' Toggle cells with 1 to 4, then press Enter.')
  }
  announce()
  function toggle(i){
   if(lit||drag)return
   bits^=1<<i
   f.liftTaps=bits;trip=0;announce();api.fx(bits&(1<<i)?'plug':'click',.85)
   api.save()
  }
  function pull(){
   if(lit){api.close();return}
   grip=1
   if(volts(bits)===18){
    f.liftPower=lit=true;done=clock
    api.fx('chargeIn');api.save()
   }else{
    api.fx('snap',.8);trip=.71
   }
   announce()
  }
  function at(e){
   const r=cv.getBoundingClientRect()
   return [((e.clientX-r.left)*w/r.width-x)/a,((e.clientY-r.top)*h/r.height-y)/a]
  }
  cv.onpointerdown=e=>{
   if(e.button!==0||drag)return
   focused=-1
   if(lit){api.close();return}
   const [u,v]=at(e),i=floor((u-38)/70)
   if(i>=0&&i<4&&v>=225&&v<=365)toggle(i)
   else if(u>=325&&u<=482&&v>140&&v<360){
    drag={id:e.pointerId,y:v,moved:false};cv.setPointerCapture(e.pointerId)
   }
  }
  cv.onpointermove=e=>{
   if(drag&&drag.id===e.pointerId){
    const delta=at(e)[1]-drag.y
    if(abs(delta)>5)drag.moved=true
    grip=clamp(delta/70)
   }
  }
  cv.onpointerup=e=>{
   if(drag&&drag.id===e.pointerId){
    if(!drag.moved||grip>.6)pull()
    else grip=0
    drag=null
   }
  }
  cv.onpointercancel=()=>{drag=null;grip=lit?1:0}
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='tab'||k==='escape')return false
   if(e.repeat)return true
   if(lit){if(k==='enter'||k===' ')api.close();return true}
   if(k>='1'&&k<='4'&&k.length===1)toggle(focused=Number(k)-1)
   else if(k==='arrowright'||k==='arrowleft'){
    focused=k==='arrowright'?(focused+1)%4:focused<=0?3:focused-1
    announce()
   }
   else if(k===' '&&focused>=0)toggle(focused)
   else if(k==='enter'||k===' '||k==='arrowdown')pull()
   return true
  }
  function draw(ms){
   if(closed)return
   const dt=clamp((ms-last)/1000,0,.05);last=ms;clock+=dt
   if(done>=0&&clock-done>1.02){api.close();return}
   const target=volts(bits)
   if(s.calm)voltage=target
   else for(let j=0;j<5;j++){
    speed+=((target-voltage)*330-speed*24)*dt/5
    voltage+=speed*dt/5
   }
   trip=max(0,trip-dt)
   if(!lit&&!drag)grip=max(0,grip-dt*5)
   const ready=target===18&&abs(voltage-18)<.25
   g.drawImage(bg,0,0)
   g.drawImage(base,x,y)
   g.save();g.translate(x,y);g.scale(a,a)
   const V=clamp(voltage,0,24),[nx,ny]=needle(V,108)
   line(g,180,193,nx+2,ny+3,2,'#633a2352')
   line(g,178,191,nx,ny,2,'#a11c13')
   oval(g,178,191,10,10,'#442e26');screw(g,178,191,.7)
   rect(g,57,81,242,5,'#fffbd546')
   for(let i=0;i<4;i++){
    const x=74+69*i,on=bits>>i&1,y=on?273:297
    if(on){rect(g,x-14,311,28,14,'#b83c13');rect(g,x-14,311,28,3,'#712417')}
    else rect(g,x-13,277,26,10,'#535258')
    box(g,x-17,y,34,34,4,'#0d1118')
    box(g,x-15,y+1,30,29,3,grad(g,y,29,'#837966','#493e3c','#211f25','#2d2929'))
    if(on){rect(g,x-1,y+7,2,9,'#fff7d4');halo(g,x,y+12,21,'#ffe78338')}
    else {oval(g,x,y+12,5,5,'#dfc9a1');oval(g,x,y+12,3.5,3.5,'#443933')}
    for(let j=0;j<3;j++)rect(g,x-11,y+21+j*3,22,1,'#888074')
    if(focused===i)rect(g,x-19,339,38,3,'#109484')
   }
   const color=ready?'#ffc654':'#493029'
   const words=lit?'RUNNING':trip>0?target>18?'TOO HIGH':'TOO LOW':''
   if(words){
    // The lamp lights the whole window, so no glow is cut off by its frame.
    box(g,343,139,121,34,3,'#0b1117')
    box(g,345,141,117,30,2,lit?'#1d5a40':'#722b1f')
    box(g,347,143,113,26,1,lit?'#174233':'#4d2019')
    label(g,words,404,162,18,lit?'#85ffaa':'#ffb07a')
   }else{
    oval(g,404,155,18,18,'#0b1117')
    oval(g,404,155,15,15,'#778080');oval(g,404,155,13,13,'#1e151c')
    oval(g,404,155,11,11,color);oval(g,400,151,4,2,'#fffbeb8a')
    if(ready)halo(g,404,155,38,color+'aa')
   }
   const u=220+64*grip
   box(g,351,u-9,106,31,6,'#110f16da')
   box(g,349,u-15,110,31,5,'#28111c')
   box(g,352,u-13,104,26,3,grad(g,u-15,30,'#813220','#e75a25','#a3301a','#611714'))
   rect(g,355,u-10,98,2,'#ffa24a')
   for(const k of [358,444])rect(g,k,u-13,6,26,'#421e21a9')
   g.restore()
   request=requestAnimationFrame(draw)
  }
  const observer=new ResizeObserver(resize);observer.observe(cv)
  resize();request=requestAnimationFrame(draw)
  return {key,destroy(){closed=true;observer.disconnect();cancelAnimationFrame(request)}}
 }
 // Cabin coordinates are those of the station painting cropped around
 // the car. The glass is cut from the shell, so both riders and the
 // receding treeline can be seen through the original window seals.
 const shell=new Path2D('M14 225L20 77Q30 39 79 33L121 32L130 28L134 0H353L357 31L417 32Q458 36 470 77L475 224L474 317Q471 353 447 357H47Q14 355 16 326Z')
 const panes=new Path2D()
 for(const [x,y,w,h,r] of [[58,86,101,132,12],[195,91,39,128,7],[265,92,40,127,7],[341,86,94,131,11]])panes.roundRect(x,y,w,h,r)
 // The curved corner panes are narrow enough that any leftover scenery
 // from the platform would look like trees stuck to the moving car.
 panes.addPath(new Path2D('M23 94Q25 89 33 93L31 206Q30 216 19 217Z M458 96Q462 91 467 94L472 216Q460 217 459 210Z'))
 // A small pair of brass-tired wheels and the fork come from the same
 // station casting. Keep the side plates separate from the turning spokes.
 function rig(st,night){
  const fork=tile(490,191),g=fork.getContext('2d')
  g.save();g.translate(0,-110)
  const blank=new Path2D('M130 300L131 293L137 289V287H148L151 289H158Q192 280 205 244Q216 210 219 136Q221 113 243 112Q266 112 267 135Q269 195 277 235Q287 278 325 289H334V287H344V290L352 294V300Z M239 155H247L251 228H233Z M227 254H258L273 288H211Z')
  g.clip(blank,'evenodd');g.drawImage(st,-1004,0)
  if(night)rect(g,0,110,490,192,'#09183799')
  g.restore()
  const wheel=tile(64,64),w=wheel.getContext('2d')
  oval(w,32,32,32,32,'#1a1317')
  oval(w,32,32,30.5,30.5,grad(w,2,61,...(night?['#a7997d','#2c2533','#112038','#745242']:['#fff0ac','#b16a2b','#371f22','#dd9c4a'])))
  oval(w,32,32,28.8,28.8,'#311d20');oval(w,32,32,27,27,'#0c111a')
  for(let i=0;i<8;i++){
   w.save();w.translate(32,32);w.rotate(i*PI/4)
   rect(w,-4,-27,8,23,'#23171c');rect(w,-3,-27,6,21,night?'#2c2834':'#54403b')
   rect(w,-3,-26,1,15,night?'#503e37':'#9d7349')
   rect(w,-2,-24,1,4,'#ffd78938');w.restore()
  }
  for(let i=0;i<47;i++){
   const a=noise(i+9)*PI*2
   rect(w,round(31+29*cos(a)),round(31+29*sin(a)),1+i%2,1,i%3?'#ffb45444':'#1b0f2488')
  }
  return {fork,wheel}
 }
 function wheelPair(g,d,angle,night){
  g.save();g.rotate(-.153)
  for(const x of [-78,78]){
   g.save();g.translate(x,0);g.rotate(angle)
   g.drawImage(d.wheel,-32,-32)
   g.restore()
   // Tapered rocker arms sit on top of the bearings.
   g.save();g.scale(Math.sign(x),1)
   const p=new Path2D('M8 -12L78 -9V9L8 13Z')
   g.fillStyle='#23131c';g.fill(p);g.clip(p)
   g.save();g.rotate(-PI/2);g.drawImage(d.beam,0,113,28,88,-10,10,20,69);g.restore()
   rect(g,11,-9,59,2,night?'#a77d4b70':'#ffd4779c')
   rect(g,20,5,59,4,'#28192382')
   g.restore()
   oval(g,x,0,14,14,'#1a111c')
   g.drawImage(d.fork,220,3,46,46,x-13,-13,26,26)
  }
  g.restore()
 }
 function rope(g,Y,w,night,travel,far){
  const col=night?['#0b1023','#383243','#7e6353']:far?['#222738','#484959','#716760']:['#151421','#553e33','#c88850']
  line(g,-3,Y(-3),w+3,Y(w+3),far?3.4:5.2,col[0])
  line(g,-3,Y(-3)-.45,w+3,Y(w+3)-.45,far?1.5:3,col[1])
  // Both fixed track ropes move through the frame with the support.
  for(let x=travel%5-5;x<w+3;x+=5){
   const y=round(Y(x))
   line(g,x,y-1.8,x+1.7,y,.7+noise(x-travel)*.48,col[2])
   if(!far)line(g,x+2.3,y-1.3,x+4.1,y+1.1,1.15,col[0])
  }
 }
 // What shows through the glass once the scenery is cut away.
 function inside(g,...c){
  rect(g,12,71,470,165,grad(g,71,165,...c))
  for(const a of [74,142,355,420]){rect(g,a,84,5,144,'#21172d');rect(g,a,84,1,144,'#b68154')}
  rect(g,12,189,470,5,'#241a26');rect(g,12,189,470,1,'#e8ad6b')
  g.save();g.transform(1,0,-.47,1,0,0)
  for(const a of [120,300,470]){rect(g,a,68,30,170,'#d9f4ff24');rect(g,a+38,68,6,170,'#d9f4ff24')}
  g.restore()
 }
 // The docked car's glass was painted by day, with clouds in it. After dark
 // it shows the cabin instead, lit when there is power on the line.
 function nightGlass(g,plate,power){
  const k=960/plate.width
  g.save();g.scale(k,k);g.translate(1004,298);g.clip(panes)
  if(power){
   inside(g,'#8a4a2a','#ffbd63','#a85a31')
   for(const a of [122,381])halo(g,a,140,96,'#ffe9a6cc')
  }else{
   inside(g,'#1a2650','#2a3e78','#182044')
   // No lamp in there to catch the brass rails.
   rect(g,12,71,470,165,'#111a3c96')
  }
  g.restore()
 }
 function cabinSprite(image,night){
  const c=tile(490,366),g=c.getContext('2d')
  g.save();g.clip(shell)
  g.drawImage(image,1004,298,490,366,0,0,490,366)
  if(night)rect(g,0,0,490,366,'#131a40ae')
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill(panes)
  rect(g,154,19,111,5,'#000');rect(g,272,19,34,5,'#000')
  rect(g,173,28,91,4,'#000');rect(g,271,28,32,4,'#000')
  g.restore()
  return c
 }
 function passengers(g,x,y,k,t,s,night,d,pitch,up,angle,empty=false,snowy=false,coat=false){
  // A short pendulum at the hanger. The body rocks by only a fraction
  // of a degree when leaving the platform or crossing a guide wheel.
  g.save();g.translate(round(x),round(y));g.rotate(pitch);g.scale(k,k)
  g.translate(-243,129)
  g.drawImage(d.fork,0,-188)
  g.save();g.clip(panes)
  rect(g,12,80,470,145,night?'#61332085':'#1a28426d')
  rect(g,12,80,470,36,'#110e1b52')
  rect(g,12,176,470,50,'#2c182670')
  for(const a of [74,142,355,420]){
   rect(g,a,84,5,144,'#21172d')
   rect(g,a,84,1,144,'#b68154')
  }
  rect(g,12,189,470,4,'#241a26');rect(g,12,189,470,1,'#e8ad6b')
  halo(g,136,113,128,night?'#ffaf4a99':'#ffcc7355')
  halo(g,371,127,130,night?'#ffc955ba':'#ffac4155')
  if(!empty){
   g.save();g.translate(106,312);g.scale(1.65,1.65)
   Sprites.person(g,0,0,{pose:'stand',dir:t>3.9&&t<7.1?'down':up?'right':'left',jacket:s.jacket||coat,alpine:coat,t})
   g.restore()
   // Settle the paws against the padded bench inside the right pane.
   rect(g,337,210,108,8,'#431d20')
   rect(g,339,210,106,2,night?'#915032':'#d98041')
   oval(g,385,214,45,5,'#140f1bce')
   g.save();g.translate(386,214);g.scale(2.08,2.08)
   Sprites.dog(g,0,0,{pose:t>2&&t<4.5?'happy':'sit',dir:t>4.9?'down':'left',t})
   g.restore()
  }
  rect(g,12,71,466,154,grad(g,70,150,night?'#36183051':'#142e4563','#8ee5ff0b','#15183141'))
  g.save();g.transform(1,0,-.47,1,0,0)
  for(let i=0;i<4;i++){
   const d=128*i+60+(t*13)%128
   rect(g,d,68,22,170,'#d7fbff13');rect(g,d+26,68,4,170,'#d7fbff14')
  }
  g.restore();g.restore()
  g.drawImage(snowy?d.capped:d.car,0,snowy?-24:0)
  livery(g,108,278,empty?'03':'04',24,night)
  if(s.discover.lineCall&&!empty)livery(g,384,276,s.discover.lineCall,21,night)
  if(empty){
   g.save();g.clip(shell);rect(g,0,0,490,366,night?'#0c174939':'#3f66983d');g.restore()
  }
  if(night){
   halo(g,244,71,89,'#ff904946')
   for(const a of [122,381])halo(g,a,146,88,'#ffb44424')
  }
  halo(g,242,63,26,'#ffc35152')
  rect(g,232,63,25,3,'#fff1b7')
  g.restore()
  g.save();g.translate(round(x),round(y)-32*k);g.scale(k,k)
  wheelPair(g,d,angle,night)
  // Reuse the station's central pivot cap above the two rocker arms.
  g.drawImage(d.fork,219,1,49,48,-24,-24,49,48)
  g.restore()
 }
 function treeline(pine,w,h,kind,night){
  const c=tile(w,h),g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  const spread=kind===0?29:kind===1?56:102
  for(let i=-5;i<w/spread+4;i++){
   const x=i*spread+noise(i+24)*spread,y=(.1+.49*noise(i+119)+.12*sin(i*.7))*h
   const tall=min((1.14-y/h)*h,kind===2?342:300),wide=tall*(.34+.20*noise(i+6))
   pine(g,i&1,x,y,noise(i+34)>.52?wide:-wide,tall)
  }
  g.globalCompositeOperation='source-atop'
  if(night)rect(g,0,0,w,h,['#0a2755ba','#0a1e48bd','#061431b8'][kind])
  else rect(g,0,0,w,h,['#3385ab85','#24638336','#0c222b21'][kind])
  rect(g,0,0,w,h,grad(g,0,h,'#10223c00','#19385125','#0c1b36bd'))
  return c
 }
 // What goes past the window. Forest over the lake at the bottom, green
 // valleys under the glacier halfway, and nothing but cloud at the top.
 const zone=h=>h<1700?0:h<2200?1:2,PLATES=['inlet-sky','cirque','bluepeaks'],DARK='#191525'
 const views=kinds=>Promise.all(['station','deck','inlet-sky',...kinds.map(k=>PLATES[k]),...(kinds.some(k=>k>1)||kinds[0]!==kinds[1]?['bluepeaks']:[])].map(n=>window.Scene?.load?.(n)))
 function outside(kind,night){
  const art=Discover.art(PLATES[kind])||Discover.art('inlet-sky')
  const hills=SceneRaster.prepare(art,2100,700),g=hills.getContext('2d')
  if(night){
   rect(g,0,0,2100,700,grad(g,0,700,'#03082de6','#06174ecc',kind===2?'#0b2456a8':'#021a42bd'))
   for(let i=0;i<410;i++){
    const a=noise(4+i)*2100,b=noise(551+i)*(kind?150:283)
    rect(g,a,b,i%11?1:2,1,'#c4effe9e')
   }
  }
  if(kind===2)return {hills,lines:[]}
  const pine=DeckValley.firs(Discover.art('deck'),false)
  return {hills,lines:kind?[null,treeline(pine,2880,250,0,night),treeline(pine,3720,400,2,night)]:
   [treeline(pine,2210,257,0,night),treeline(pine,2880,341,1,night),treeline(pine,3720,514,2,night)]}
 }
 // One deep bank of cloud with a torn top and underside, cut from the
 // painting of the view off the summit. He rides up through it and it stays
 // behind him as the floor.
 function cloudbank(night,day){
  const w=2100,h=1430,c=tile(w,h),g=c.getContext('2d'),art=Discover.art('bluepeaks')
  if(day){g.drawImage(day,0,0);if(night)SceneRaster.dusk(g,'#0b1a4cc4');return c}
  if(!art)return c
  // Only the open cloud, below the last of the hills.
  const k=w/art.width,from=478,deep=round((art.height-from)*k),torn=112
  // Carry the right end of the painting round over the left, along the edges
  // of its own clouds, so a row can start anywhere without a seam.
  const lap=210,bare=tile(w,deep)
  {
   const b=bare.getContext('2d'),end=tile(lap,deep),e=end.getContext('2d')
   const u=art.width/(w+lap),high=art.height-from
   b.imageSmoothingEnabled=e.imageSmoothingEnabled=false
   b.drawImage(art,0,from,w*u,high,0,0,w,deep)
   e.drawImage(art,w*u,from,lap*u,high,0,0,lap,deep)
   try{
    const px=e.getImageData(0,0,lap,deep),d=px.data
    for(let n=0;n<lap*deep;n++)if((d[n*4]+d[n*4+1])/510<n%lap/lap*1.05-.05)d[n*4+3]=0
    e.putImageData(px,0,0)
   }catch(err){if(err.name!=='SecurityError')throw err}
   b.drawImage(end,0,0)
  }
  // The heads of each row keep their own outline: no shred floats loose
  // above them, and no gap below them for a tower's foot to show through.
  const crown=c=>{
   const g=c.getContext('2d'),H=min(300,deep);let px
   try{px=g.getImageData(0,0,w,H)}catch(e){if(e.name!=='SecurityError')throw e;return c}
   const d=px.data,lit=new Uint8Array(w*H)
   for(let j=0;j<H;j++)for(let i=0;i<w;i++){
    const n=j*w+i,u=j/H+.05*Math.sin(i*.021)+.035*Math.sin(i*.053+2)
    lit[n]=+((d[n*4]+d[n*4+1])/510>=.8-u*.42)
   }
   const kept=new Uint8Array(w*H),stack=[]
   const add=n=>{if(n>=0&&!kept[n]&&lit[n]){kept[n]=1;stack.push(n)}}
   for(let i=0;i<w;i++){lit[(H-1)*w+i]=1;add((H-1)*w+i)}
   while(stack.length){const n=stack.pop(),i=n%w;add(n-w);if(n+w<w*H)add(n+w);add(i?n-1:n+w-1);add(i<w-1?n+1:n-w+1)}
   const top=Array.from({length:w},(_,i)=>{let j=0;while(!kept[j*w+i])j++;return j})
   // Where one head stands far above its neighbour, round off its shoulder.
   // Cut straight down, the shaded side of the cloud showed a ruled edge.
   const lumps=Array.from({length:91},(_,r)=>{
    const a=3*floor(r/3),u=1-a%18/18
    return 13*(a-a%18)/18+16*Math.sqrt(1-u*u)
   })
   for(let i=0;i<w;i++){
    let low=top[i]
    for(let r=1;r<=90;r++)low=max(low,top[(i+r)%w]-lumps[r],top[(i-r+w)%w]-lumps[r])
    for(let j=0;j<low;j++)d[(j*w+i)*4+3]=0
   }
   g.putImageData(px,0,0);return c
  }
  // Only the brightest heads hang below the underside of the last row.
  const frayed=row=>{
   const c=tile(w,deep),g=c.getContext('2d'),y=deep-torn
   g.drawImage(row,0,0)
   try{
    const px=g.getImageData(0,y,w,torn),d=px.data
    for(let j=0;j<torn;j++)for(let i=0;i<w;i++){
     const n=(j*w+i)*4
     if((d[n]+d[n+1])/510<.99-(torn-1-j)/torn*1.05)d[n+3]=0
    }
    g.putImageData(px,0,y)
   }catch(e){
    if(e.name!=='SecurityError')throw e
    g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,y,0,deep)
    m.addColorStop(0,'#000');m.addColorStop(1,'#0000');g.fillStyle=m;g.fillRect(0,0,w,deep)
   }
   return c
  }
  // Rows overlap by more than the deepest dip between two heads.
  const row=crown(bare),last=frayed(row),pitch=deep-torn-8
  for(let y=0,i=0;y+deep<=h;y+=pitch,i++){
   g.save();g.translate(0,y);if(i%2){g.translate(w,0);g.scale(-1,1)}
   // Slide every row along so no two heads line up.
   const x=(i*617)%w,cut=y+pitch+deep>h?last:row
   g.drawImage(cut,x,0);g.drawImage(cut,x-w,0);g.restore()
  }
  if(night)SceneRaster.dusk(g,'#0b1a4cc4')
  return c
 }
 function ridge(st,night,from=0,to=from,clouds=null){
  // A truss built from the same riveted uprights as the lower station.
  const beam=tile(28,409),b=beam.getContext('2d')
  b.drawImage(st,820,105,26,409,0,0,28,409)
  if(night)rect(b,0,0,28,409,'#071636c9')
  const car=cabinSprite(st,night),high=from===2||to===2,views={}
  for(const k of [from,to])views[k]??=outside(k,night)
  return {beam,...rig(st,night),car,capped:high&&window.GondolaStops?.capped?.(car,night)||car,views,from,to,
   bank:from!==to||high?cloudbank(night,clouds):null}
 }
 // In the last and the first light the ride is painted partway between its
 // day and its night, as far as the platform is when he leaves it.
 function between(day,night,u){
  const mixed=new Map()
  const mix=(a,b)=>{
   if(!a||!b||a===b)return a
   if(!(a instanceof HTMLCanvasElement))return Array.isArray(a)?a.map((v,i)=>mix(v,b[i])):
    typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k])])):a
   if(!mixed.has(a)){
    const c=tile(a.width,a.height),g=c.getContext('2d')
    g.globalAlpha=1-u;g.drawImage(a,0,0)
    g.globalCompositeOperation='lighter';g.globalAlpha=u;g.drawImage(b,0,0)
    mixed.set(a,c)
   }
   return mixed.get(a)
  }
  return mix(day,night)
 }
 function brace(g,d,x,y,end,bottom,night){
  const h=Math.hypot(end-x,bottom-y)
  g.save();g.translate(x,y);g.rotate(-Math.atan2(end-x,bottom-y))
  rect(g,-5,0,10,h,'#281b28')
  g.drawImage(d.beam,0,78,28,138,-3.8,0,7.6,h)
  rect(g,-3.8,0,7.6,h,night?'#090e3884':'#34132661')
  rect(g,-3.7,0,1,h,night?'#9f735b6b':'#f4b76f8c')
  g.restore()
 }
 // `m` is how far up the cable the car hangs, `q` how much of the ride is done.
 function scenery(g,w,h,s,d,t,m,night,up,q=0){
  const crossing=d.from!==d.to,over=q<.5||!crossing?d.from:d.to,view=d.views[over],high=over===2
  const scale=h/540
  g.save();g.scale(scale,scale)
  w/=scale;h=540
  // For a narrow viewport keep both outer windows and the roof in frame.
  const k=min(.82,w/585)
  const cx=w/2+(m-.5)*w*min(.19,w/2300),cy=99-32*m+(.82-k)*235
  const Y=x=>cy-(x-cx)*.154
  const dx=round((w-2100)/2+82-160*m)
  g.drawImage(view.hills,dx,round(high?-76+60*m:-116+72*m))
  if(!night&&s.rain<.4&&!over){
   // Backlit ripples move in the lake plane, well behind the trees.
   for(let j=0;j<110;j++){
    const a=dx+noise(j)*2100,b=round(411+72*m+noise(j+434)*55)
    const v=sin(j+t*1.8)
    if(v>.36)rect(g,a,b,1+v*7,1,'#f6ffffd2')
   }
  }
  if(Aurora.active(s,night))Aurora.sky(g,w/2-564,-32,1130,241,t,1-.46*s.rain)
  const offset=(j,dx)=>round((w-view.lines[j].width)/2+dx*(.5-m))
  if(view.lines[0])g.drawImage(view.lines[0],offset(0,330),round(287+45*m))
  if(view.lines[1])g.drawImage(view.lines[1],offset(1,880),round((over?330:229)+145*m))
  // Up through the cloud, down past it, or along above it.
  let bank=null
  if(d.bank){
   const rest=452-30*m
   if(!crossing)bank=rest
   else{
    const lo=min(d.from,d.to),rise=up?q:1-q,u=clamp((rise-.27)/.46)
    bank=u<=0?null:-d.bank.height+(rest+d.bank.height)*(u*u*(3-2*u))
    if(max(d.from,d.to)<2&&u>=1)bank=null
   }
  }
  const cloud=()=>g.drawImage(d.bank,round((w-2100)/2-260*(m-.5)),round(bank))
  if(bank!==null&&!crossing)cloud()
  if(!night)rect(g,0,0,w,h,grad(g,0,h,'#86d4ef0c','#f0ffe938','#1837541a'))
  // The return rope is just beyond the support. Use the same travel
  // parameter for the other cabin so both ends always dock together.
  const rearY=x=>Y(x)+7,farX=cx+1790*(1-2*m),farK=k*.75
  const u=round(cx+1790*(.48-m)),y=Y(u)
  const distance=1790*Math.hypot(1,.154)*m
  rope(g,rearY,w,night,u,true)
  if(farX>-190&&farX<w+190)
   passengers(g,farX,rearY(farX),farK,t,s,night,d,-.004*sin(t*2.05),!up,-distance/(32*farK),true,high)
  // One support tower passes behind the riders. Its guide wheels stay
  // tangent to the haul rope and turn at the cabin's line speed.
  if(u>-140&&u<w+140){
   const colors=night?['#15162c','#392d3e','#6b5047']:['#34212a','#72524a','#d8905c']
   for(let dy=0;dy<660;dy+=93)for(const i of [-1,1]){
    const a=u+(22+dy*.08)*i,b=u-(22+(dy+93)*.08)*i
    brace(g,d,a,y+dy,b,y+dy+93,night)
   }
   for(const i of [-1,1]){
    line(g,u+22*i,y+12,u+75*i,y+660,23,colors[0])
    g.save();g.translate(u+22*i,y+10);g.rotate(-i*.0806)
    for(let j=0;j<2;j++)g.drawImage(d.beam,-10,324*j,20,325)
    for(let j=0;j<7;j++){
     const k=93*j
     rect(g,-12,k,24,23,colors[0]);rect(g,-11,k+1,22,19,colors[1])
     rect(g,-11,k+1,21,2,colors[2])
     chips(g,-10,k+2,19,16,37,j*43)
     for(const a of [-7,6])for(const b of [5,15]){
      oval(g,a,k+b,2.6,2.4,colors[0]);oval(g,a-1,k+b-1,1.8,1.6,colors[2])
     }
    }
    g.restore()
   }
   g.save();g.translate(u,y+6);g.rotate(-.153)
   rect(g,-108,-3,216,26,colors[0]);rect(g,-106,-1,212,21,colors[1])
   g.save();g.rotate(-PI/2);g.drawImage(d.beam,0,124,28,272,-19,-106,18,212);g.restore()
   rect(g,-106,0,212,2,colors[2]);rect(g,-106,14,212,4,colors[0])
   if(high){rect(g,-107,-8,214,8,night?'#7f97cc':'#c6d5f3');rect(g,-107,-8,214,5,night?'#b4c5ea':'#ffffff')}
   rect(g,-106,16,212,1,colors[2]);chips(g,-104,1,206,20,148)
   for(let i=-72;i<=72;i+=36){
    rect(g,i-6,-3,12,26,colors[0]);rect(g,i-4,-1,8,21,colors[1])
    for(let j=0;j<2;j++)oval(g,i,2+13*j,1.8,2,colors[2])
   }
   g.restore()
   for(let a=-90;a<=90;a+=36){
    g.save();g.translate(u+a,Y(u+a)+9);g.rotate(-179*m)
    g.drawImage(d.wheel,-10,-10,20,20)
    stud(g,0,0,3,night);g.restore()
   }
   box(g,u-31,y+71,62,47,4,colors[0])
   box(g,u-30,y+71,59,44,3,night?'#554944':'#e4c57e')
   box(g,u-28,y+73,55,40,2,'#233330')
   rect(g,u-27,y+75,53,1,'#a996634c')
   label(g,'03',u,y+102,23,night?'#977853':'#fbdd95')
   chips(g,u-26,y+73,52,37,113)
   for(const k of [-25,23])for(const q of [77,109])oval(g,u+k,y+q,1,1,'#c3884c')
   rect(g,u-20,y-10,5,18,colors[0]);rect(g,u-24,y-24,14,15,'#7b251d')
   rect(g,u-25,y-27,16,4,colors[0]);rect(g,u-24,y-27,13,1,colors[2])
   rect(g,u-22,y-23,9,11,'#c33417');rect(g,u-21,y-23,6,9,'#ff6942')
   rect(g,u-21,y-22,3,6,'#ffdb7c')
   for(const b of [-19,-15])rect(g,u-24,y+b,14,1,colors[0])
   if(night)halo(g,u-18,y-18,34,'#ff854d8c')
  }
  // On the way through, the cloud swallows the tower and the other car too.
  if(bank!==null&&crossing)cloud()
  rope(g,Y,w,night,u,false)
  const bob=sin(t*2.25)*.006+sin(t*5.2)*.0017
  // He buttons up somewhere inside the cloud, as he is dressed for it on arrival.
  passengers(g,cx,cy,k,t,s,night,d,bob,up,distance/(32*k),false,high,over>0)
  // Air and vegetation are drawn at their own depths, never translated
  // with the glass or the passenger sprites.
  // The tops of the nearest trees sink away as the car climbs out of them.
  const sunk=crossing?1-clamp(1-abs(q-(over===d.from?0:1))/.44):0
  if(view.lines[2])g.drawImage(view.lines[2],offset(2,1740),round((over?392:322)+91*m+340*sunk*sunk*(3-2*sunk)))
  else if(bank!==null&&!crossing)g.drawImage(d.bank,round((w-2100)/2-900*(m-.5)),round(bank+52))
  // Wisps on this side of the glass too.
  if(bank!==null&&crossing){
   const deep=clamp((min(bank+d.bank.height,540)-max(bank,0))/420)*clamp(1-(bank-60)/300)
   if(deep>0){g.save();g.globalAlpha=.5*deep;g.drawImage(d.bank,round((w-2100)/2+190*(m-.5)-90),round(bank+70));g.restore()}
  }
  if(d.low)WeatherArt.lowSun(g,0,0,w,h,d.low,s.minute<720)
  if(s.rain>.1){
   g.save();g.globalAlpha=s.rain
   rect(g,0,0,w,h,grad(g,0,h,'#0c1e42c4','#25446766','#14345171'))
   g.restore()
   for(let i=0;i<360*s.rain;i++){
    const a=(noise(i*71)*w+w-(t*29)%w)%w,b=(noise(i+88)*h+t*317)%h
    line(g,a,b,a-1,b+11,1,'#d2fbff55')
   }
  }
  g.restore()
 }
 // The two unloaded wheels beat slightly out of tune. Their hum follows
 // drive speed and uses the same ambience fader as the water and wind.
 function motor(s,duration){
  const c=window.Sound?.ctx,dest=window.Sound?.fieldBus
  if(s.calm||!dest||!c?.createOscillator||s.muted||s.ambience===0)return
  const start=c.currentTime,master=c.createGain()
  master.connect(dest)
  const fade=master.gain
  fade.setValueAtTime(0,start)
  fade.linearRampToValueAtTime(.9,start+1.4)
  fade.linearRampToValueAtTime(1,start+duration*.52)
  fade.linearRampToValueAtTime(0,start+duration-.24)
  let playing=3
  for(const [hz,amount] of [[73,.038],[146.7,.019],[218.7,.007]]){
   const o=c.createOscillator(),a=c.createGain()
   o.frequency.setValueAtTime(hz*.54,start)
   o.frequency.linearRampToValueAtTime(hz,start+2.2)
   o.frequency.linearRampToValueAtTime(hz*1.03,start+duration*.61)
   o.frequency.linearRampToValueAtTime(hz*.46,start+duration)
   a.gain.value=amount;o.connect(a);a.connect(master);o.start(start);o.stop(start+duration)
   o.onended=()=>{o.disconnect();a.disconnect();if(!--playing)master.disconnect()}
  }
  return ()=>{
   const now=c.currentTime
   fade.cancelScheduledValues(now);fade.setTargetAtTime(0,now,.035)
  }
 }
 function ride(s,api,trip={}){
  const up=trip.up??s.room!=='summit',light=WeatherArt.hour(s),dark=s.minute<325||s.minute>=1110?1:light.night
  // The lamps come on halfway through the dusk, as they do at the platforms.
  const night=dark>.5
  // Old callers only know the lower line.
  const from=trip.from??(up?1040:1560),to=trip.to??(up?1560:1040)
  const room=trip.room??(trip.arrive?null:up?'summit':'station')
  api.show(trip.title||(up?'Ascent to the observatory':'Descent to the forest'),host=>{
   const cv=canvasView(host,'Riding the gondola. Tap or press Enter to arrive.')
   const g=cv.getContext('2d'),kinds=[zone(from),zone(to)]
   let d=null,frame,start,closed=false,previous=-1,ending=0,landed=false,waiting=0
   // A short hop is a short ride at the same pace.
   const duration=s.calm?1.2:4.7+4.4*clamp(abs(to-from)/1800),span=s.calm?1:clamp(duration/9.7,.4,1)
   const chimes=signature(s.discover.lineCall)
   let hush=null
   // Dark until the view is in. Then get the far end ready while there is
   // something to look at.
   const begin=()=>{
    if(d||closed)return
    const paint=(night,clouds)=>ridge(api.art('station'),night,...kinds,clouds)
    d=paint(dark>.98)
    if(dark>=.02&&dark<=.98)d=between(d,paint(true,d.bank),dark)
    d.low=dark<1?light.low:0
    if(room)api.prepare?.(room)
   }
   views(kinds).then(begin,begin);const late=setTimeout(begin,6000)
   function arrive(){
    if(closed||landed)return
    landed=true;hush?.()
    if(room&&trip.arrive){
     // Stay dark until the far platform is there. `close` comes with it.
     if(trip.arrive()===false){api.close();return}
     waiting=setTimeout(()=>{if(!closed)api.close()},12000)
     return
    }
    api.close()
    if(trip.arrive)trip.arrive()
    else if(up)api.go('summit')
    else api.go('station',718,412,'down')
   }
   function size(){
    const r=cv.getBoundingClientRect()
    const a=clamp(r.width/max(1,r.height),.35,3)
    cv.width=round(clamp(a*720,550,1960));cv.height=round(cv.width/a)
    g.imageSmoothingEnabled=false
   }
   function draw(now){
    if(closed)return
    if(!d||landed){rect(g,0,0,cv.width,cv.height,DARK);if(!landed)frame=requestAnimationFrame(draw);return}
    if(start==null){start=now;hush=motor(s,duration)}
    const u=(now-start)/1000
    if(u>duration||ending&&now-ending>190){rect(g,0,0,cv.width,cv.height,DARK);cv.classList.add('landed');arrive();return}
    const t=s.calm?2.4:u
    const q=s.calm?.54:ease((u-.16)/(duration-.5)),m=.5+span*(q-.5)
    scenery(g,cv.width,cv.height,s,d,t,up?m:1-m,night,up,q)
    if(!s.calm){
     for(const note of chimes)if(previous<note.time&&u>=note.time)ring(api,note.mark,.66)
     const at=(time,fn)=>{if(previous<time&&u>=time)fn()}
     at(.67,()=>api.fx('pedal',.61))
     at(duration*.48,()=>api.fx('reel',.64));at(duration*.48+.4,()=>api.fx('reel',.38))
     at(duration-1.3,()=>ring(api,'-',.65));at(duration-1.05,()=>api.fx('slider',.65))
     previous=u
    }
    const left=ending?(190-(now-ending))/1000*1.4:duration-u,fade=1-clamp(min(u,left)*3.8)
    if(fade>0)rect(g,0,0,cv.width,cv.height,'rgba(25,21,37,'+fade+')')
    frame=requestAnimationFrame(draw)
   }
   const skip=()=>{if(!ending&&!landed&&start)ending=performance.now()}
   cv.onpointerup=e=>{if(e.button===0)skip()}
   const observer=new ResizeObserver(size);observer.observe(cv)
   api.fx('slider');size();frame=requestAnimationFrame(draw)
   return {
    key(e){
     if(e.key==='Tab'||e.key==='Escape')return landed
     if((e.key===' '||e.key==='Enter')&&!e.repeat)skip()
     return true
    },
    destroy(){closed=true;clearTimeout(waiting);clearTimeout(late);hush?.();cancelAnimationFrame(frame);observer.disconnect()}
   }
  })
 }
 // Deck click follows the moving cabin, not an invisible patch of sky.
 // A quiet indication of where it runs leaves the player to find the turn.
 window.CedarLift={wall,ride,views,pass,ring,signature,kit:{crisp,noise,tile,rect,halo,line,grad,livery,canvasView,shell,panes,inside,rig,cabinSprite,wheelPair}}
 Discover.add({
  rooms:{station:{title:'Lower tram station',outside:true,art:'station',needs:['inlet-sky','deck'],bounds:[35,390,933,511],arrival:[120,415,'right']}},
  items(s,A){
   if(s.room==='yard')A('toStation','Uphill to the tram',843,355,117,72,917,387,'right')
   if(s.room==='deck'&&deckCar)for(const [i,{x,y}] of deckCar.entries()){
    A(i?'watchReturn':'watchLift','Follow the cable',x-24,y-20,48,42,clamp(x,277,1651),326,'up')
   }
   if(s.room!=='station')return
   A('stationExit','Back to the driveway',0,200,153,264,88,409,'left')
   A('tramRelay','Line 04 starter',246,228,112,123,311,400,'up')
   A('lineBell','Line bell',361,224,82,104,399,401,'up')
   A('tramCabin',running(s)?window.Upperline?.label(s)||'Ride to the observatory':'Check the tram',577,159,282,227,718,407,'up')
  },
  edge(s,api,dx,dy){
   const {x,y}=s.p
   if(s.room==='yard'&&dx>.6&&y>354&&x>=925){
    api.act('toStation');return true
   }
   if(s.room==='station'){
    if(dx<-.6&&x<54||dy<-.6&&x<154&&y<404){api.act('stationExit');return true}
    if(dy<-.6&&x>676&&x<760&&y<396&&running(s)){
     api.act('tramCabin');return true
    }
   }
  },
  use(id,s,api){
   switch(id){
    case 'watchReturn':case 'watchLift':
     api.toast('The tram line runs uphill from the driveway.',3400);return true
    case 'toStation':api.go('station');return true
    case 'stationExit':api.go('yard',831,393,'left');return true
    case 'tramRelay':
     api.hold('reach',.43);api.fx('click')
     api.show('Line 04 starter',host=>panel(host,s,api));return true
    case 'lineBell':
     api.hold('reach',.43);api.fx('click')
     api.show('Route 04 line bell',host=>lineBell(host,s,api));return true
    case 'tramCabin':
     if(running(s)){if(!window.Upperline?.board(s,api))ride(s,api)}
     else{
      api.fx('offMark')
      api.toast('No power. The switch box is blinking.',2700)
      api.act('tramRelay')
     }
     return true
   }
  },
  under(g,s,v,t,night){
   if(s.room==='station')platform(g,s,v,t,night)
  },
  lit(g,s,v,t,night){
   if(s.room==='station'&&!night)cabinLamps(g,s,v)
  },
  over(g,s,v,t,night){
   if(s.room==='station'){
    const late=night?0:WeatherArt.late(s)/6
    if(late){
     // The bulb stays lit while the wall around it goes dark.
     g.save();g.globalAlpha=late
     halo(g,413,205,78,'#ff8c2d66');halo(g,414,206,15,'#ffd878e0')
     rect(g,412.5,199.5,3,11.25,'#fffbda');g.restore()
    }
   }
   // Planted in the fern bank in front of the last walkable row.
   if(s.room==='yard'){
    WeatherArt.settle(g,s,night,to=>marker(to,night),[860,370,100,60])
    const late=night?0:WeatherArt.hour(s).night
    if(late){g.save();g.globalAlpha=late;marker(g,true);g.restore()}
   }
  }
 })
})()
