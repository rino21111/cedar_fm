/* What each place on the way down is made of: its sky, its colours and the
   one thing you only see there. ski-scene.js moves the eye and paints the
   snow, and asks here for the rest. Everything is in the hill's own units. */
window.SkiPlaces=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,PI,floor,ceil,round,hypot,atan}=Math
 const H=window.SkiHill,{clamp,mix,ease,rand}=H,F=4/3
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c}
 const LOOK={
  crown:{lit:'#fff6df',snow:'#ffdfc7',mid:'#efb9bd',shade:'#a98bb4',deep:'#4c4168',haze:'198,132,150',near:'112,82,124',spray:['#fffaf0','#ffe0cb','#e8b8c6'],rim:'#ffdca0',streak:'#fff2d8',void:['#4a4478','#17163a'],ice:['#f6ffff','#aee4ee','#5fb2cf','#2c6c97']},
  windward:{lit:'#f6ffff',snow:'#d3f4f8',mid:'#8fd3e6',shade:'#3f83b4',deep:'#143a6b',haze:'60,104,156',near:'30,66,118',spray:['#ffffff','#d9f8ff','#9bdcf0'],rim:'#bfeaff',streak:'#dff8ff',void:['#1d6d92','#071a3e'],ice:['#f4ffff','#9fe6ea','#4fb3cb','#1f6f98']},
  starhollow:{lit:'#ffeedd',snow:'#f6cdc6',mid:'#c79bbd',shade:'#7a659f',deep:'#2d2850',haze:'166,108,148',near:'74,56,108',spray:['#fff6ec','#f9d3ca','#c99cbd'],rim:'#ffb98a',streak:'#ffdcc4',void:['#4a3f74','#191636'],ice:['#fff4f0','#e3b9d2','#9b80b8','#54477f']},
  sleepingstones:{lit:'#ffffff',snow:'#dff0ff',mid:'#a8d0f2',shade:'#5b90c9',deep:'#1c3f72',haze:'96,150,204',near:'36,84,140',spray:['#ffffff','#e2f3ff','#a9d2f2'],rim:'#d8f0ff',streak:'#ffffff',void:['#2d79a8','#0d2c56'],ice:['#f7ffff','#aeeaf0','#54b5cc','#1d6f9c']},
  weepingstair:{lit:'#fffef4',snow:'#e8f2fb',mid:'#b3cce6',shade:'#6d8dbb',deep:'#26395f',haze:'138,188,224',near:'60,100,146',spray:['#ffffff','#eef6ff','#bcd4ea'],rim:'#fff2c8',streak:'#ffffff',void:['#4a7aa6','#152c50'],ice:['#ffffff','#c4e8f6','#74b4d8','#356f9f']},
  lanternwood:{lit:'#fffdea',snow:'#e6f4e2',mid:'#aad6c6',shade:'#569a98',deep:'#12404a',haze:'132,196,176',near:'22,88,88',spray:['#ffffff','#f0f8e6','#b9ddcb'],rim:'#fff0a8',streak:'#fffce0',void:['#1f7a80','#0b3340'],ice:['#f8fff4','#b6ecd8','#5cb9ae','#227a80']}
 }
 const look=id=>LOOK[id]||LOOK.windward,cols=s=>MountainStone.palette(s).face
 const shine=(g,...p)=>{ClimbPaint.shine(g,...p);g.globalAlpha=1}
 // ---- the paintings this borrows from the rest of the game
 const art={},FILES={grotto:'windward-grotto.webp',boughs:'lanternwood-boughs.webp',grove:'roadgrove.png',station:'station.png',crest:'crest.png',hart:'whitehart.png',billows:'windward-billows.webp'}
 let loading=null
 const load=()=>loading??=Promise.all(Object.entries(FILES).map(([k,f])=>SceneRaster.loadImage(new Image(),f).then(i=>{art[k]=i},()=>{}))).then(()=>true)
 let made={}
 // Everything that would otherwise be made the first time it comes into view
 function*warm(){
  const c=canvas(4,4),g=c.getContext('2d');for(const k in art){g.drawImage(art[k],0,0,4,4);yield}
  if(art.grotto)hall();yield;skin();yield;puff('crown');yield;if(art.billows)for(let i=0;i<3;i++)bank(i);yield;cabin();yield;if(art.station){halt();yield;planks();yield}if(art.crest){stone();yield}
  for(const id of ['sleepingstones','weepingstair','lanternwood'])for(let i=0;i<4;i++){clump(id,i);yield}
 }
 function drop(){for(const k in made){for(const c of [made[k]].flat())if(c?.getContext)c.width=0;delete made[k]}}
 const once=(k,fn)=>made[k]??=fn()
 // ---- skies
 function sky(g,id){
  if(id==='crown'||id==='windward'){MountainSky.paint(g,id,1584,960);return}
  g.save()
  if(id==='weepingstair'){g.scale(1.65,1.65);GraniteVista(g)}
  else{
   // The same valley the climb looks out over, cropped to the part a skier sees.
   const top={starhollow:-150,sleepingstones:-120,lanternwood:-40}[id];g.translate(0,top);MountainValley.paint(g,id,1584,1760)
  }
  g.restore()
 }
 // All six, for the painter's own thread
 function*skies(){
  const all=[]
  for(const p of H.PLACES){const c=canvas(1584,960);sky(c.getContext('2d',{willReadFrequently:true}),p.id);all.push(c);yield}
  return all
 }
 // The hour of it, for a picture the size of a stamp
 const HOUR={crown:['#5f94c4','#f3bcc1','#ffd98f'],windward:['#132552','#3366a3','#b5d7d4'],starhollow:['#4a55a8','#d59ac0','#ffc88a'],sleepingstones:['#1f74d0','#6fb2e8','#d5efff'],weepingstair:['#1c7cd9','#8accf5','#e2f5ff'],lanternwood:['#4b9ad0','#9cc9cf','#f0eab4']}
 function air(g,id,w,h){const q=g.createLinearGradient(0,0,0,h);HOUR[id].forEach((c,i)=>q.addColorStop(i/2.4,c));g.fillStyle=q;g.fillRect(0,0,w,h)}
 // The forest, with last night's snow still on it
 function grove(id){
  return once('grove'+id,()=>{
   const s=art.grove;if(!s)return null
   const L=look(id),c=canvas(836,471),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(s,0,0,836,471)
   let d;try{d=g.getImageData(0,0,836,471)}catch{
    // Some browsers won't let a framed page read its own pictures. Lift the
    // light sides by blending instead.
    const again=()=>g.drawImage(s,0,0,836,471),fill=(op,c)=>{g.globalCompositeOperation=op;g.fillStyle=c;g.fillRect(0,0,836,471)}
    g.globalCompositeOperation='lighter';again();fill('saturation','#7c8580');fill('soft-light',L.lit);fill('multiply',L.snow);fill('source-over',L.shade+'58');g.globalCompositeOperation='destination-in';again();return c
   }
   const p=d.data,hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),snow=hex(L.snow),lit=hex(L.lit),haze=hex(L.shade)
   for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const v=p[i]*.3+p[i+1]*.6+p[i+2]*.1,leaf=p[i+1]>p[i]*.92,k=leaf?clamp((v-70)/52):0,to=v>150?lit:snow
    for(let j=0;j<3;j++)p[i+j]=mix(mix(p[i+j],haze[j],.2),to[j],k*.93)
   }
   g.putImageData(d,0,0);return c
  })
 }
 // One stand of trees out of the row. It ends with a whole tree at each side,
 // and the edge comes down the slope of that tree, so the branches of the next
 // one are let go softly and none is cut in half.
 const clump=(id,i)=>once('clump'+id+i,()=>{
  const s=grove(id);if(!s)return null
  const {box:[x,y,w,h],left,right}=CLUMPS[i],c=canvas(w,h),g=c.getContext('2d');g.drawImage(s,-x,-y)
  const at=(line,v)=>{let k=1;while(k<line.length-1&&line[k][1]<v)k++;const [a,b]=[line[k-1],line[k]];return mix(a[0],b[0],clamp((v-b[1])/(b[1]-a[1])+1))-x}
  g.globalCompositeOperation='destination-out'
  for(let j=0;j<h;j++)for(const [line,d] of [[left,-1],[right,1]]){
   if(!line)continue
   const e=at(line,y+j)+3*sin(j*.9)*sin(j*.23),q=g.createLinearGradient(e,0,e+12*d,0);q.addColorStop(0,'#0000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(d<0?0:e,j,d<0?max(0,e):w,1)
  }
  return c
 })
 // Each stand's place in the row, and where its outer trees slope to
 const CLUMPS=[
  {box:[0,65,330,341],right:[[303,284],[316,325],[326,400]]},
  {box:[306,130,530,276],left:[[342,338],[326,366],[310,400]]},
  {box:[56,65,192,341],left:[[126,70],[82,150],[74,215],[62,300],[60,406]],right:[[196,126],[218,178],[230,230],[240,320],[244,406]]},
  {box:[628,160,208,246],left:[[684,172],[661,206],[652,244],[650,320],[638,406]]}
 ]
 function trees(g,l,r,back){
  for(let i=floor((l-400)/150);i<=ceil((r+400)/150);i++){
   const x=i*150+80*rand(i,61),p=H.place(x),each={lanternwood:1,weepingstair:.26,sleepingstones:.42}[p.id]
   if(!each||rand(i,62)>each||x>H.LENGTH-300&&x<H.LEAP.to+200||H.lakes.some(q=>x>q.l-160&&x<q.r+160)||H.pads.some(q=>abs(q.x-x)<700)||abs(H.slope(x))>1)continue
   const n=floor(rand(i,63)*4),s=clump(p.id,n);if(!s)return
   const [,,w,h]=CLUMPS[n].box,tall=(260+260*rand(i,64))*(h/341),wide=tall*w/h,y=max(H.ground(x-wide*.3),H.ground(x+wide*.3))+16
   if(x+wide/2<l||x-wide/2>r)continue
   g.drawImage(s,x-wide/2,y-tall,wide,tall)
  }
 }
 // ---- strokes along a line of points, pushed out to one side
 function ribbon(g,pts,layers,out){
  g.lineCap='butt';g.lineJoin='round'
  for(const [c,w,o] of layers){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const p of pts){const [nx,ny]=out(p);g.lineTo(p.x+nx*o,p.y+ny*o)}g.stroke()}
 }
 // The wave that froze as it broke
 function loop(g,T,L){
  const out=p=>[sin(-p.roll),cos(p.roll)]
  ribbon(g,T.pts,[[L.deep,62,31],[L.ice[3],52,27],[L.ice[2],38,21],[L.ice[1],22,13],[L.snow,11,6],[L.lit,4,1.5]],out)
  for(let i=6;i<T.pts.length-6;i+=3){
   const p=T.pts[i],[nx,ny]=out(p),z=10+26*rand(i,T.id+70)*(ny<.3?1:.2),w=5+5*rand(i,71),bx=p.x+nx*54,by=p.y+ny*54
   if(ny>.75)continue
   // Spray, still flying off the back of it
   g.fillStyle=rand(i,72)<.5?L.ice[2]:L.ice[1];g.beginPath();g.moveTo(bx-ny*w,by+nx*w);g.lineTo(bx+ny*w,by-nx*w);g.lineTo(bx+nx*z-ny*z*.7,by+ny*z+nx*z*.7);g.fill()
  }
  g.lineCap='round';g.strokeStyle='#ffffffb0';g.lineWidth=3
  for(const [a,b] of [[.2,.3],[.33,.36],[.62,.74]]){g.beginPath();for(let u=a;u<=b;u+=.01){const p=T.pts[floor(u*(T.pts.length-1))],[nx,ny]=out(p);g.lineTo(p.x+nx*22,p.y+ny*22)}g.stroke()}
 }
 // The pillar, and the way round it. Two sheets: what is behind it and it.
 function spire(T,id,tile){
  return once('spire'+T.id,()=>{
   const L=look(id),q=cols(id),x0=T.cx-T.R-70,y0=T.y-520,w=T.R*2+140,h=T.foot-y0+60
   const sheet=()=>{const c=canvas(w*F,h*F),g=c.getContext('2d');g.scale(F,F);g.translate(-x0,-y0);return [c,g]}
   const [back,b]=sheet(),[front,g]=sheet()
   const runs=on=>{const out=[];let k=null;for(const p of T.pts){if(p.front===on)(k??=(out.push([]),out[out.length-1])).push(p);else k=null}return out}
   const ramp=(g,pts,dim)=>{
    ribbon(g,pts,[[L.deep,44,24],[q[1],34,20],[L.shade,22,12],[L.mid,15,7.5],[L.snow,9,4.5],[L.lit,3.5,1]],()=>[0,1])
    for(let i=1;i<pts.length;i+=2)if(rand(i,81)<.7){const p=pts[i],z=10+26*rand(i,82);g.fillStyle=L.mid;g.beginPath();g.moveTo(p.x-4,p.y+38);g.lineTo(p.x+4,p.y+38);g.lineTo(p.x,p.y+38+z);g.fill()}
    if(dim){g.globalCompositeOperation='source-atop';g.fillStyle=L.deep+'8c';g.fillRect(x0,y0,w,h);g.globalCompositeOperation='source-over'}
   }
   for(const r of runs(false))ramp(b,r,false)
   b.globalCompositeOperation='source-atop';b.fillStyle=L.deep+'80';b.fillRect(x0,y0,w,h)
   // The rock itself, narrow at the waist and broken at the top
   const half=y=>{const u=(y-T.y+400)/(T.foot-T.y+400);return T.R*(.5+.2*(2*u-1)**2+.05*sin(y*.021)+.05*(rand(floor(y/38),83)-.5))}
   const Y=T.y-330,z=half(Y),peaks=[[-1,0],[-.72,-46],[-.5,-30],[-.22,-128],[.02,-150],[.2,-84],[.42,-96],[.7,-22],[1,0]].map(([u,d])=>[T.cx+u*z,Y+d])
   g.beginPath();for(let y=T.foot+4;y>Y;y-=19)g.lineTo(T.cx-half(y),y);for(const p of peaks)g.lineTo(...p);for(let y=Y;y<=T.foot+4;y+=19)g.lineTo(T.cx+half(y+7),y);g.closePath()
   g.save();g.clip();g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(x0,y0,w,h)
   const s=g.createLinearGradient(T.cx-T.R*.75,0,T.cx+T.R*.75,0);for(const [u,c] of [[0,'#ffb07a50'],[.16,'#ffb07a18'],[.3,L.deep+'00'],[.62,L.deep+'70'],[1,L.deep+'e8']])s.addColorStop(u,c);g.fillStyle=s;g.fillRect(x0,y0,w,h)
   // Cracks that run the height of it
   for(let i=0;i<13;i++){let x=T.cx+(rand(i,84)-.5)*T.R*1.2,y=T.y-380+rand(i,85)*(h-300);g.strokeStyle=i%3?q[0]:q[5];g.lineWidth=i%3?3:1.6;g.beginPath();for(let k=0;k<9;k++){g.lineTo(x,y);x+=(rand(i*9+k,86)-.5)*26;y+=26+30*rand(k,i)}g.stroke()}
   g.restore()
   g.lineJoin='round';g.lineCap='round';for(const [c,w,d] of [[L.shade,17,7],[L.mid,12,4],[L.snow,8,1],[L.lit,3,-2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const [x,y] of peaks)g.lineTo(x,y+d);g.stroke()}
   for(const r of runs(true))ramp(g,r,false)
   return [back,front,x0,y0,w,h]
  })
 }
 function pillar(g,T,id,tile,part){const s=spire(T,id,tile);for(const i of part==='front'?[1]:[0,1])g.drawImage(s[i],s[2],s[3],s[4],s[5])}
 // ---- under the glacier
 const roof=x=>{let up=405+26*sin(x*.011)+18*sin(x*.027+2);for(const t of H.tracks)if(t.kind==='loop'){const u=clamp(1-abs(x-(t.l+t.r)/2)/760);up+=130*ease(u)}return H.ground(x)-up}
 // The ice hall runs on past the end of the painting. Lay the far end over the
 // near end and cut between them where the two differ least, so it repeats
 // without a seam and without mirroring itself.
 const LAP=360,HALL=1740-LAP
 const hall=()=>once('hall',()=>{
  const c=canvas(HALL,580),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(art.grotto,0,0,1740,580)
  const end=canvas(LAP,580),e=end.getContext('2d');e.imageSmoothingQuality='high';e.drawImage(art.grotto,-HALL,0,1740,580)
  try{
   const A=g.getImageData(0,0,LAP,580).data,px=e.getImageData(0,0,LAP,580),B=px.data,cost=new Float32Array(LAP*580)
   const at=(x,y)=>x<1||x>LAP-2?Infinity:cost[y*LAP+x]
   for(let y=0;y<580;y++)for(let x=1;x<LAP-1;x++){
    const n=(y*LAP+x)*4,d=abs(A[n]-B[n])+abs(A[n+1]-B[n+1])+abs(A[n+2]-B[n+2])
    cost[n/4]=d+(y?min(at(x-1,y-1),at(x,y-1),at(x+1,y-1)):0)
   }
   let x=1;for(let k=1;k<LAP-1;k++)if(at(k,579)<at(x,579))x=k
   for(let y=579;y>=0;y--){
    for(let k=x;k<LAP;k++)px.data[(y*LAP+k)*4+3]=0
    if(y){const l=at(x-1,y-1),m=at(x,y-1),r=at(x+1,y-1);x+=l<m&&l<=r?-1:r<m?1:0}
   }
   e.putImageData(px,0,0)
  }catch(err){if(err.name!=='SecurityError')throw err}
  g.drawImage(end,0,0);return c
 })
 function cave(g,C,cam,L,tile){
  const l=max(C.l,cam.x-60),r=min(C.r,cam.x+cam.wide+60);if(l>=r)return
  const wob=(y,s)=>14*sin(y*.04+s)+8*sin(y*.11),step=22,b=cam.y+cam.tall+60,t=cam.y-60
  // Each mouth keeps its shape as the camera rides up and down.
  const mouth=(x,s)=>{const top=roof(x),list=[[x,top]];for(let y=top+30;y<H.ground(x)+60;y+=30)list.push([x+wob(y-top,s)*min(1,(y-top)/60),y]);return list}
  const near=l===C.l?mouth(l,1):[],far=r===C.r?mouth(r,2):[]
  g.save();g.beginPath()
  if(near.length){g.lineTo(near.at(-1)[0],b);for(const [x,y] of near.slice().reverse())g.lineTo(x,y)}
  for(let x=l;x<=r;x+=step)g.lineTo(x,roof(x))
  for(const [x,y] of far)g.lineTo(x,y)
  g.lineTo(far.at(-1)?.[0]??r,b);if(!near.length)g.lineTo(l,b)
  g.closePath();g.clip()
  g.fillStyle='#0c2452';g.fillRect(l-30,t,r-l+60,b-t)
  if(art.grotto){const h=cam.tall*1.16,w=h*HALL/580,u=(cam.x-C.l)*.36;for(let i=floor(u/w);i*w-u<cam.wide+40;i++)g.drawImage(hall(),cam.x+i*w-u,cam.y-cam.tall*.1,w+1,h)}
  g.fillStyle='#0a2a5c4a';g.fillRect(l-30,t,r-l+60,b-t);g.restore()
  // The ice over his head
  // and a rounded brow over each mouth, thinning out to nothing
  const lid=x=>{const d=min(x-C.l,C.r-x);return roof(x)-1100*ease(d/900)-70*Math.sqrt(1-(1-clamp(d/90))**2)}
  const over=[];for(let x=l;x<=r;x+=x<C.l+90||x>C.r-112?6:step*2)over.push(x);if(over.at(-1)<r)over.push(r)
  g.beginPath();for(let x=l;x<=r;x+=step)g.lineTo(x,roof(x));g.lineTo(r,roof(r));for(const x of over.slice().reverse())g.lineTo(x,max(t,lid(x)));g.closePath()
  g.fillStyle=g.createPattern(tile,'repeat');g.fill();g.fillStyle=L.deep+'9c';g.fill()
  for(const [c,w,o] of [[L.ice[3],22,-8],[L.ice[2],12,-3],[L.ice[1],4.5,1]]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(const [x,y] of near.slice().reverse())g.lineTo(x-o,y);for(let x=near.length?l+step:l;x<=r;x+=step)g.lineTo(x,roof(x)+o);for(const [x,y] of far)g.lineTo(x+o,y);g.stroke()}
  g.strokeStyle=L.snow;g.lineWidth=10;g.beginPath();let any=false;for(const x of over){const y=lid(x);if(y>t){g.lineTo(x,y);any=true}else if(any){g.stroke();g.beginPath();any=false}}g.stroke()
  for(let i=ceil(l/46);i<=r/46;i++){const x=i*46+30*rand(i,91),z=16+64*rand(i,92)**2,w=4+5*rand(i,93),y=roof(x)-3;if(x<C.l||x>C.r)continue;icicle(g,x,y,w,z,L)}
 }
 function icicle(g,x,y,w,z,L){for(const [c,k,d] of [[L.ice[3],1.25,0],[L.ice[2],1,0],[L.ice[1],.5,-.25],[L.ice[0],.2,-.35]]){g.fillStyle=c;g.beginPath();g.moveTo(x+(d-k)*w,y);g.lineTo(x+(d+k)*w,y);g.lineTo(x+d*w*.4,y+z*(k>1?1.03:k>.6?1:.8));g.fill()}}
 function curtain(g,q,a,L){
  const hit=a.hit['i'+q.id],age=hit==null?0:a.clock-hit
  for(let i=0;i<q.n;i++){
   const x=q.x+i*26,y=roof(x)-2,z=q.y+16+36*rand(i,q.id+95)-y,w=8+5*rand(i,q.id+96)
   if(hit==null)icicle(g,x,y,w,z,L)
   else icicle(g,x,y,w,z*(.16+.1*rand(i,97))+sin(age*30+i)*2*max(0,1-age*2),L)
  }
  if(hit==null){g.globalCompositeOperation='lighter';shine(g,q.x+(q.n-1)*13,q.y,70,'120,220,255',.24);g.globalCompositeOperation='source-over'}
 }
 // ---- the tarn
 function ice(g,q,x0,x1,L,top,tall){
  const y=q.y,f=g.createLinearGradient(0,y,0,y+330);for(const [u,c] of [[0,L.ice[2]],[.12,L.ice[3]],[.5,L.void[0]],[1,L.void[1]]])f.addColorStop(u,c)
  g.fillStyle=f;g.fillRect(x0,y-1,x1-x0,top+tall-y)
  // Light in the ice, and cracks that go down into it
  for(let i=floor(x0/40);i<=x1/40;i++){
   const x=i*40+30*rand(i,101),n=rand(i,102);if(x<x0-40||x>x1+40)continue
   g.globalAlpha=.1+.16*n;g.fillStyle=L.ice[1];g.fillRect(x,y+8+90*rand(i,103),30+90*n,2)
   if(n>.62){g.globalAlpha=.4;g.strokeStyle=L.ice[0];g.lineWidth=1.4;g.beginPath();let cx=x,cy=y+3;for(let k=0;k<5;k++){g.lineTo(cx,cy);cx+=(rand(i*5+k,104)-.4)*24;cy+=8+18*rand(k,i)}g.stroke()}
   if(n<.2){g.globalAlpha=.5;g.fillStyle=L.ice[0];for(let k=0;k<4;k++){g.beginPath();g.ellipse(x+k*7,y+24+k*17,2.6-k*.4,1.8,0,0,7);g.fill()}}
  }
  g.globalAlpha=1
  for(let x=x0;x<x1;x+=1.5){const drift=3+7*max(0,sin(x*.006)+sin(x*.017+1)-.5);g.fillStyle=L.ice[1];g.fillRect(x,y,1.6,7);g.fillStyle=L.snow;g.fillRect(x,y-1,1.6,drift);g.fillStyle=L.lit;g.fillRect(x,y-1,1.6,2.4)}
 }
 const breath=(t,k)=>.5+.5*sin(t*k)
 // Something very old lives in there. It follows the skis.
 function fish(g,q,a,t,L){
  const hit=a.hit[q.kind+q.x],age=hit==null?0:a.clock-hit
  if(hit==null){
   if(a.x<q.l-300)return
   const u=clamp((a.x-q.l)/(q.x-q.l)),x=min(q.x+60,a.x-420+500*ease(u*1.5)+40*sin(t*.9)),y=q.y+150-72*ease(u)+10*sin(t*1.7)
   g.globalAlpha=(.3+.35*u)*clamp((a.x-q.l+300)/400);body(g,x,y,1.15+.25*u,.05*sin(t*1.7),t,'#06203f','#0b3157','#1d5c86');g.globalAlpha=1
  }else{
   if(age<2.4){
    const x=q.x+30+230*age,y=q.y+80-620*age+330*age*age
    if(y<q.y+60){g.save();g.beginPath();g.rect(x-700,q.y-1400,1400,1404);g.clip();body(g,x,y,1.4,clamp(-(620-660*age)/520,-1.2,1.2),t*2.2,'#0f3558','#2f86ab','#a7e6e4');g.restore()}
   }
   // The hole it left
   for(const [c,w] of [[L.ice[0],118],[L.void[1],104]]){g.fillStyle=c;g.beginPath();for(let i=0;i<=14;i++){const k=i/14*PI*2;g.lineTo(q.x+34+w*cos(k)*(1+.2*(rand(i%14,107)-.5)),q.y+4+7*sin(k))}g.fill()}
  }
 }
 function body(g,x,y,z,turn,t,dark,mid,lit){
  g.save();g.translate(x,y);g.rotate(turn);g.scale(z,z)
  const w=sin(t*5)*9,s=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()}
  s(dark,()=>{g.moveTo(-118,w*.6);g.quadraticCurveTo(-140,-12+w,-168,-34+w);g.quadraticCurveTo(-150,w,-164,30+w);g.quadraticCurveTo(-138,12+w,-118,w*.6)})
  s(dark,()=>{g.moveTo(-124,w*.5);g.quadraticCurveTo(-50,-40,30,-34);g.quadraticCurveTo(92,-30,142,-2);g.quadraticCurveTo(92,28,30,30);g.quadraticCurveTo(-50,30,-124,w*.5)})
  s(mid,()=>{g.moveTo(-116,w*.5-1);g.quadraticCurveTo(-46,-33,32,-27);g.quadraticCurveTo(90,-23,132,-3);g.quadraticCurveTo(60,4,-10,2);g.quadraticCurveTo(-70,2,-116,w*.5-1)})
  s(lit,()=>{g.moveTo(-60,14);g.quadraticCurveTo(20,28,128,1);g.quadraticCurveTo(60,20,-60,14)})
  s(dark,()=>{g.moveTo(-64,-24);g.lineTo(-92,-50);g.lineTo(-30,-30);g.moveTo(24,20);g.lineTo(-8,48);g.lineTo(52,24)})
  for(let i=0;i<9;i++){g.fillStyle=lit;g.beginPath();g.moveTo(-84+i*22,-22-9*sin(i/8*PI));g.lineTo(-77+i*22,-32-9*sin(i/8*PI));g.lineTo(-70+i*22,-22-9*sin(i/8*PI));g.fill()}
  g.fillStyle='#ffe9a0';g.beginPath();g.arc(104,-9,4,0,7);g.fill();g.fillStyle='#071528';g.beginPath();g.arc(105,-9,2,0,7);g.fill()
  g.strokeStyle=dark;g.lineWidth=2.4;g.beginPath();for(const d of [0,8,15]){g.moveTo(126-d,8);g.quadraticCurveTo(132-d,20,122-d,28)}g.stroke();g.restore()
 }
 // Little red huts, a lamp in each, and a line down through the ice
 function huts(g,q,l,r,t,L){
  for(let i=0;i<6;i++){
   const x=q.l+420+i*640+120*rand(i,111),y=H.ground(x)+1,w=74+16*rand(i,112),h=64;if(x<l-140||x>r+140)continue
   const c=['#a8392c','#2f6d86','#b9772c'][i%3],b=(k,...p)=>{g.fillStyle=k;g.fillRect(...p)}
   b('#160d18',x-w/2-3,y-h-2,w+6,h+3);b(c,x-w/2,y-h,w,h);for(let k=1;k<6;k++)b('#00000030',x-w/2+k*w/6,y-h,1.6,h)
   b('#1d1420',x-w/2+9,y-47,24,47);b('#5b2f22',x-w/2+11,y-45,20,45);b('#1d1420',x+4,y-48,27,24);b('#ffd27a',x+6,y-46,23,20);b('#1d1420',x+16.5,y-46,2,20)
   g.fillStyle='#1d1420';g.beginPath();g.moveTo(x-w/2-10,y-h+2);g.lineTo(x,y-h-28);g.lineTo(x+w/2+10,y-h+2);g.fill()
   g.fillStyle=L.shade;g.beginPath();g.moveTo(x-w/2-13,y-h);g.lineTo(x,y-h-40);g.lineTo(x+w/2+13,y-h);g.lineTo(x+w/2+4,y-h+3);g.lineTo(x,y-h-24);g.lineTo(x-w/2-4,y-h+3);g.fill();g.fillStyle=L.lit;g.beginPath();g.moveTo(x-w/2-13,y-h);g.lineTo(x,y-h-42);g.lineTo(x+w/2+13,y-h);g.lineTo(x,y-h-32);g.fill()
   g.globalCompositeOperation='lighter';shine(g,x+17,y-36,76,'255,176,84',.34+.05*sin(t*5+i));g.globalCompositeOperation='source-over'
   g.fillStyle='#ffc86a40';g.fillRect(x+4,y+6,27,46)
  }
 }
 // ---- the gorge
 function wire(g,q,sag){for(const [c,w] of [['#160d18',5],['#76839c',1.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();q(sag);g.stroke()}}
 const line=H.pads.length?[H.pads[0],H.pads[H.pads.length-1]]:null
 const cable=x=>{const [a,b]=line,u=(x-a.x)/(b.x-a.x);return mix(a.y,b.y,u)-84}
 function gondola(g,x,y,z,tilt){
  const c=cabin();if(!c)return
  // y is the roof, where the skis touch
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(z,z);g.drawImage(c,-200,-190,400,470);g.restore()
 }
 const cabin=()=>{
  const s=art.station;if(!s)return null
  return once('cabin',()=>{
   const c=canvas(400,470),k=c.getContext('2d');k.scale(400/480,400/480);k.translate(-1010,-104)
   k.beginPath();k.moveTo(1205,108);k.lineTo(1290,108);k.lineTo(1296,190);k.lineTo(1376,300);k.lineTo(1376,334);k.lineTo(1440,334);k.quadraticCurveTo(1470,340,1478,382);k.lineTo(1480,600);k.quadraticCurveTo(1476,650,1446,655);k.lineTo(1050,655);k.quadraticCurveTo(1022,650,1018,600);k.lineTo(1020,382);k.quadraticCurveTo(1028,340,1060,334);k.lineTo(1118,334);k.lineTo(1118,300);k.lineTo(1198,190);k.closePath();k.clip();k.imageSmoothingQuality='high';k.drawImage(s,0,0);return c
  })
 }
 function cabins(g,l,r,a,t,L){
  if(!line||line[1].x+3200<l||line[0].x-2400>r)return
  wire(g,()=>{for(let x=l;x<=r+40;x+=40)g.lineTo(x,cable(x)+4*sin(x*.004+t*.3))})
  for(const q of H.pads){
   if(q.x<l-200||q.x>r+200)continue
   const hit=a.hit['c'+q.id],age=hit==null?9:a.clock-hit,dip=age<2?26*sin(min(1,age*3)*PI)*Math.exp(-age*1.4):0,tilt=age<3?.05*sin(age*7)*Math.exp(-age):.012*sin(t*1.1+q.id)
   gondola(g,q.x,q.y+dip,.46,tilt)
   for(const [w,h,c] of [[88,9,L.shade],[86,7,L.snow],[80,3,L.lit]]){g.fillStyle=c;g.beginPath();g.ellipse(q.x,q.y+dip+2,w*(age<9?.8:1),h,tilt,PI,PI*2);g.fill()}
  }
 }
 // ---- the wood
 // Cedar bark: long plates, lit from the right, with moss low in the cracks
 const skin=()=>once('bark',()=>{
  const w=128,h=512,c=canvas(w,h),g=c.getContext('2d');g.fillStyle='#2e1a2a';g.fillRect(0,0,w,h)
  for(let k=0;k<4;k++)for(let i=0;i<9;i++)for(let j=0;j<4;j++){
   const n=i*4+j+k*40,x=(i+.5*(k%2))*w/9-4+5*rand(n,161),y=j*h/4+90*rand(n,162),z=90+90*rand(n,163),b=w/9*(.95-k*.16),u=clamp(x/w),q=['#4a2830','#6a3a31','#8d4f33','#c07a42'][k]
   if(k===3&&(u<.35||rand(n,164)<.35)||k===2&&u<.12)continue
   g.fillStyle=q;for(const d of [0,-h]){g.beginPath();g.moveTo(x+b*.5,y+d);g.lineTo(x+b,y+z*.2+d);g.lineTo(x+b*.86,y+z*.8+d);g.lineTo(x+b*.4,y+z+d);g.lineTo(x,y+z*.74+d);g.lineTo(x+b*.1,y+z*.16+d);g.fill()}
  }
  const s=g.createLinearGradient(0,0,w,0);for(const [u,q] of [[0,'#150d1ce0'],[.3,'#150d1c50'],[.7,'#0000'],[.92,'#ffb86a20'],[1,'#150d1c90']])s.addColorStop(u,q);g.fillStyle=s;g.fillRect(0,0,w,h);return c
 })
 function bark(g,x,y,w,h){const s=skin(),z=w*4;for(let v=0;v<h;v+=z)g.drawImage(s,x-w/2,y-v-z,w,z+1)}
 function boughs(g,l,r,a,t,L){
  for(const q of H.boughs){
   if(q.x<l-400||q.x>r+400||!art.boughs)continue
   const hit=a.hit['b'+q.id],age=hit==null?9:a.clock-hit,spring=hit==null?0:-.12*Math.exp(-age*2.4)*cos(age*13),x=q.x+176,b=H.ground(x)+20
   bark(g,x+22,b,92,b-q.y+1100)
   g.save();g.translate(x,q.y+26);g.rotate(spring+.02*sin(t*1.3+q.id));g.scale(-1,1);g.drawImage(art.boughs,96,150,610,220,-6,-62,330,119)
   if(hit==null)for(const [c,o,z] of [[L.shade,3,1],[L.mid,1,.9],[L.snow,-1,.8],[L.lit,-4,.5]]){g.fillStyle=c;g.beginPath();for(let i=0;i<=16;i++){const u=i/16;g.lineTo(30+270*u,-24+16*u+o-(9+4*sin(u*17+q.id))*z*sin(u*PI)**.5)}for(let i=16;i>=0;i--)g.lineTo(30+270*i/16,-19+16*i/16+o+2.5*sin(i*1.7));g.fill()}
   g.restore()
  }
 }
 // A cedar wide enough to ski through. The slope runs on inside it, so the
 // foot of the trunk and the floor of the opening both follow the hill.
 function tunnel(g,q,front,L){
  const x=q.x,y=H.ground(x)+22,top=y-1500,deep=front?15:3
  if(!art.boughs)return
  const foot=(l,r)=>{for(let i=l;i<=r;i+=6)g.lineTo(x+i,H.ground(x+i)+deep)}
  // The near side of it goes by in front of him
  g.save();g.beginPath()
  for(const [l,r] of front?[[-160,-86],[86,160]]:[[-160,160]]){
   g.moveTo(x+l,top);foot(l,r);g.lineTo(x+r,top);g.closePath()
  }
  g.clip()
  // Roots spread at the foot
  for(const d of [-1,1]){
   const b=H.ground(x+d*140)+20
   for(const [c,o,h] of d<0?[['#1d1019',0,96],['#2f1820',9,74]]:[['#3b1d21',0,96],['#6b3426',9,82],['#a35a34',16,60]]){
    g.fillStyle=c;g.beginPath();g.moveTo(x+d*104,b-h-40);g.quadraticCurveTo(x+d*(124-o*.3),b-h*.45,x+d*(158-o),b-16);g.lineTo(x+d*(158-o),b+20);g.lineTo(x+d*104,b+20);g.fill()
   }
  }
  bark(g,x,y+60,250,1900)
  const s=g.createLinearGradient(x-125,0,x+125,0);s.addColorStop(0,'#ffcf8a18');s.addColorStop(.4,'#0000');s.addColorStop(1,'#0b0a2070');g.fillStyle=s;g.fillRect(x-125,top,250,1700)
  if(!front){
   const arch=(l,c,r)=>{g.beginPath();g.moveTo(x-92,y+90);g.quadraticCurveTo(x-96,y-210,x,y-252);g.quadraticCurveTo(x+l,y-r,x+c,y+90);g.fill()}
   g.fillStyle='#1a0f18';arch(96,92,210);g.fillStyle='#3a1f22';arch(-70,-64,190)
  }
  g.restore()
  if(!front){
   // It is dim in there, and the snow is too.
   g.save();g.globalAlpha=.42;g.fillStyle=L.deep;g.beginPath();for(let i=-92;i<=92;i+=4)g.lineTo(x+i,H.ground(x+i)-2);for(let i=92;i>=-92;i-=4)g.lineTo(x+i,H.ground(x+i)+24);g.fill();g.restore()
   return
  }
  // Snow has blown up against it on both sides
  for(const m of [-124,124]){
   const w=62,rise=u=>H.ground(x+m+u*w)+6-19*(1-u*u)**1.4*(1+.18*sin(u*9+m))
   for(const [c,o] of [[L.shade,9],[L.mid,5],[L.snow,2],[L.lit,-1]]){
    g.fillStyle=c;g.beginPath();for(let u=-1;u<=1.01;u+=.1)g.lineTo(x+m+u*w,rise(u)+o)
    for(let u=1;u>=-1.01;u-=.1)g.lineTo(x+m+u*w,o<0?rise(u)+4:H.ground(x+m+u*w)+8+o*(1-u*u));g.fill()
   }
  }
 }
 // The fallen cedar he ran up on the first day
 function log(g,s,L){
  const top=x=>H.shelf(s,clamp(x,s.l,s.r)),thick=u=>62+34*u+5*sin(u*40)
  const edge=(a,b)=>{g.beginPath();for(let x=s.l;x<=s.r;x+=10)g.lineTo(x,top(x)+a);for(let x=s.r;x>=s.l;x-=10)g.lineTo(x,top(x)+b*thick((x-s.l)/(s.r-s.l)));g.closePath()}
  g.save();g.lineJoin='round';edge(0,1);g.strokeStyle='#160d14';g.lineWidth=6;g.stroke()
  for(const [a,b,c] of [[0,1,'#3a2030'],[4,.82,'#5c3230'],[6,.58,'#83482f'],[8,.32,'#ad6632']]){edge(a,b);g.fillStyle=c;g.fill()}
  edge(0,1);g.clip();for(let i=0;i<150;i++){const x=s.l+rand(i,121)*(s.r-s.l),d=10+rand(i,122)*76,z=40+130*rand(i,123);g.strokeStyle=i%3?'#24141f90':'#e0954a70';g.lineWidth=i%3?2:1.3;g.beginPath();for(let k=0;k<=4;k++)g.lineTo(x+k*z/4,top(x+k*z/4)+d+3*sin(k+i));g.stroke()}
  g.restore()
  const y=top(s.l);for(const [z,c] of [[33,'#160d14'],[30,'#d99a57'],[23,'#b8733c'],[16,'#d99a57'],[9,'#b8733c'],[4,'#8a4c2c']]){g.fillStyle=c;g.beginPath();g.ellipse(s.l+3,y+33,z*.42,z,.05,0,7);g.fill()}
 }
 function hart(g,b,t,calm){
  const y=H.ground(b.x)-b.up+4
  if(!b.hart){window.CedarDeer?.draw(g,'doe',b.x,y,104,1,t,0,b.x/(235*104/281),235,.4);return}
  if(!art.hart)return
  const z=150/1010,up=b.vy/300
  g.save();g.globalCompositeOperation='lighter';shine(g,b.x,y-80,150,'214,236,255',.3);g.restore()
  g.save();g.translate(b.x,y-60);g.rotate(clamp(-up*.24,-.26,.26));g.scale(-1,1);g.translate(0,60);g.imageSmoothingQuality='high';g.drawImage(art.hart,-1378*z/2,-1100*z,1378*z,1141*z);g.restore()
 }
 // ---- snow on the move
 const puff=id=>once('puff'+id,()=>{
  const L=look(id),c=canvas(200,200),g=c.getContext('2d')
  for(const [k,o,z] of [[L.shade,9,1],[L.mid,4,.95],[L.snow,-3,.84],[L.lit,-13,.56]]){g.fillStyle=k;for(let i=0;i<9;i++){const q=i/9*PI*2,d=34*rand(i,131);g.beginPath();g.arc(100+(d+18)*cos(q)-(o<0?6:0),104+(d+14)*sin(q)*.8+o,(24+18*rand(i,132))*z,0,7);g.fill()}}
  return c
 })
 function slide(g,a,t,cam){
  const f=a.slide;if(!f)return
  const fade=f.out?clamp(1-(a.clock-f.out)/3.4):clamp((a.clock-f.at)*1.4),l=cam.x-200,s=puff(H.place(f.x).id),L=look(H.place(f.x).id)
  if(f.x<l-300||fade<=0)return
  // The body of it, then the front, boiling over itself
  g.globalAlpha=fade;g.fillStyle=L.mid;g.beginPath();g.moveTo(l,H.ground(l)+20);for(let x=l;x<f.x-60;x+=40)g.lineTo(x,H.ground(x)-(90+70*sin(x*.013-t*6)+min(200,(f.x-x)*.34))*fade);g.lineTo(f.x-40,H.ground(f.x-40)+20);for(let x=f.x-40;x>l;x-=60)g.lineTo(x,H.ground(x)+20);g.fill()
  for(let i=0;i<46;i++){
   const u=rand(i,133),d=u*u*(f.x-l+100),x=f.x-d+22*sin(t*5+i*2),k=(t*(1.1+rand(i,134))+rand(i,135))%1,up=(30+min(330,d*.55)*rand(i,136))+46*sin(k*PI),z=(70+130*rand(i,137)+min(90,d*.15))*(.8+.4*sin(k*PI))
   g.globalAlpha=fade*(.75+.25*rand(i,138));g.drawImage(s,x-z/2,H.ground(x)-up*fade-z/2,z,z)
  }
  g.globalAlpha=1
 }
 // The painted clouds run off the edge of their picture, so each one fades out
 const BANKS=[[0,392,186],[424,192,118],[640,246,152]]
 const bank=n=>once('bank'+n,()=>{
  const [sx,w,h]=BANKS[n],c=canvas(w,h),g=c.getContext('2d');g.drawImage(art.billows,sx,0,w,h,0,0,w,h);g.globalCompositeOperation='destination-in'
  for(const [x,y,u,v] of [[w,0,.16,.34],[0,h,.42,.2]]){const q=g.createLinearGradient(0,0,x,y);for(let i=0;i<=8;i++){const k=ease(i/8).toFixed(3);q.addColorStop(u*i/8,`rgba(0,0,0,${k})`);q.addColorStop(1-v*i/8,`rgba(0,0,0,${k})`)}g.fillStyle=q;g.fillRect(0,0,w,h)}
  return c
 })
 // Down through the clouds, between the ridge and the ice
 function cloud(g,a,w,t,calm,tall=540){
  const p=H.PLACES[1],u=1-abs(a.x-p.x-100)/1500;if(u<=0)return
  const k=ease(u*1.7);if(!art.billows)return
  g.globalAlpha=ease(u*1.5-.35)*.86;g.fillStyle=mixed(clamp((a.x-p.x+700)/1400));g.fillRect(0,0,w,tall);const deep=tall+560
  // Whole pixels at whole sizes, so the clouds are as crisp as the peaks behind them.
  g.imageSmoothingEnabled=false
  for(let i=0;i<34*tall/540;i++){
   const s=bank(i%5%3),sw=s.width,sh=s.height,z=i%4<3?1.5:2.25,v=calm?.25:1,W=w+sw*z*2,x=((rand(i,142)*W-t*v*(300+190*z))%W+W)%W-sw*z,y=((rand(i,144)*deep-t*v*(130+90*z))%deep+deep)%deep-300
   g.globalAlpha=k*.94;g.drawImage(s,round(x*F)/F,round(y*F)/F,sw*z,sh*z)
  }
  g.globalAlpha=1
 }
 const mixed=u=>{const a=[240,190,186],b=[112,164,206];return `rgb(${a.map((v,i)=>v+(b[i]-v)*u|0)})`}
 function ravens(g,q,a,t){
  const u=(a.x-q.x+420)/900;if(u<0||u>2.4)return
  for(let i=0;i<7;i++){
   const x=q.x+i*46+u*u*(260+60*i),y=H.ground(q.x+i*46)-8-(u>.3?(u-.3)**1.4*(230+50*rand(i,151)):0),f=u>.3?sin(t*19+i*2):0,z=12+4*rand(i,152)
   g.strokeStyle='#1a1430';g.lineWidth=3.4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-z,y-f*z*.8);g.quadraticCurveTo(x-z*.4,y-3-f*4,x,y);g.quadraticCurveTo(x+z*.4,y-3-f*4,x+z,y-f*z*.8);g.stroke();g.fillStyle='#1a1430';g.beginPath();g.ellipse(x+2,y,7,3.2,-.1,0,7);g.fill()
  }
 }
 // The lower station, and the car waiting
 /* The two ends of the run are the rooms he walks in and out of, so they are
    cut from the same paintings. */
 function cut(img,z,parts,rounds=[]){
  const c=canvas(img.naturalWidth*z,img.naturalHeight*z),k=c.getContext('2d');k.scale(z,z);k.imageSmoothingQuality='high'
  k.beginPath();for(const p of parts){k.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.closePath()}
  for(const [x,y,r] of rounds){k.moveTo(x+r,y);k.arc(x,y,r,0,PI*2)}
  k.clip();k.drawImage(img,0,0);return c
 }
 const bar=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h]
 const Z=.36,FEET=739,HERE=1045
 const halt=()=>once('halt',()=>{
  // One layer at a time, or two shapes that cross would cancel out.
  const parts=[bar(585,65,750,41),bar(585,65,55,56),bar(592,118,20,56),bar(790,168,400,30),
   [852,302,990,195,1002,198,854,330],[855,240,975,104,993,104,858,268],[990,104,1008,104,1062,172,1042,172],[1070,172,1105,120,1120,125,1085,172],[638,106,660,106,716,170,690,170],[750,170,808,115,808,138,772,170],
   [807,70,852,70,854,520,862,565,882,570,882,668,790,668,790,570,806,565,812,520],
   [208,262,280,172,790,172,792,262,788,264,788,668,256,668,256,500,252,270],
   bar(1495,537,165,10),bar(1495,579,165,9),bar(1495,617,165,10),bar(1497,537,11,118),bar(1518,537,10,118),bar(1647,537,13,118),bar(1481,648,62,21),bar(1632,648,40,21),
   [1225,115,1270,115,1275,230,1290,255,1308,290,1358,290,1358,322,1440,332,1470,350,1480,380,1480,630,1468,652,1040,652,1020,630,1018,380,1030,345,1060,330,1130,328,1135,290,1190,288,1212,255,1220,230],bar(880,657,602,14)]
  const c=canvas(1672*Z*F,680*Z*F),g=c.getContext('2d')
  const lay=(...a)=>{const q=cut(art.station,Z*F,...a);g.drawImage(q,0,0);q.width=0}
  for(const p of parts)lay([p]);lay([],[[1160,133,46],[1330,133,46]])
  // The post on the far side stands out of the picture
  g.scale(Z*F,Z*F);for(const [x,y,w,h,q] of [[1482,160,34,500,'#211c28'],[1487,163,22,494,'#725046'],[1489,163,6,494,'#e7b163'],[1340,170,176,26,'#211c28'],[1342,173,170,17,'#66483e'],[1342,173,170,4,'#f4c17c']]){g.fillStyle=q;g.fillRect(x,y,w,h)}
  return c
 })
 const planks=()=>once('planks',()=>{const c=canvas(1672*Z*F,190*Z*F),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(art.station,0,670,1672,190,0,0,c.width,c.height);return c})
 const stone=()=>once('stone',()=>{const p=[122,600,130,545,150,500,195,490,190,435,205,395,255,360,255,310,275,270,310,245,355,232,358,190,390,155,420,140,430,110,480,88,530,90,565,110,610,135,622,165,620,195,660,200,682,220,680,265,665,282,720,285,750,335,748,370,752,395,750,440,800,440,830,475,835,505,855,545,872,620,840,632,780,630,700,612,560,580,500,590,420,620,340,635,240,610,180,590].map((v,i)=>i%2?20+v/4:30+v/4)
  const c=canvas(270*.4*F,190*.4*F),g=c.getContext('2d');g.scale(.4*F,.4*F);g.imageSmoothingQuality='high';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.clip();g.drawImage(art.crest,1580,350,270,190,0,0,270,190);return c})
 const haul=(g,...p)=>{for(const [c,w] of [['#160d18',4.6],['#8a7a80',1.6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}}
 // The far end of the peak: the cairn with its brass sight, and the cable going down
 function peak(g){
  const y=H.ground(-70);if(!art.crest)return
  haul(g,-900,y-420,2600,y+330)
  g.drawImage(stone(),-70-54,y-68,108,76)
 }
 // The lower station, as it stands. The platform comes in front of the snow.
 function stop(g){
  if(!art.station)return
  const x=H.STOP-HERE*Z,y=H.ground(H.STOP)-FEET*Z
  haul(g,x-2300,y-1360,x+1160*Z,y+84*Z,x+1330*Z,y+84*Z);g.drawImage(halt(),x,y,1672*Z,680*Z)
 }
 function platform(g){
  if(!art.station)return
  const x=H.STOP-HERE*Z,y=H.ground(H.STOP)-FEET*Z,l=x+190*Z,w=1482*Z,t=y+670*Z,h=150*Z
  g.fillStyle='#1b1016';g.fillRect(l-3,t+h-2,w+6,16);for(let i=0;i<7;i++)g.fillRect(l+10+i*(w-32)/6,t+h,12,24)
  g.save();g.beginPath();g.moveTo(l,t);g.lineTo(l+w,t);g.lineTo(l+w,t+h);g.lineTo(l-14,t+h);g.closePath();g.clip();g.drawImage(planks(),x,t,1672*Z,190*Z);g.restore()
  g.fillStyle='#6d3524';g.fillRect(l-14,t+h,w+14,8);g.fillStyle='#c9743c';g.fillRect(l-14,t+h,w+14,2)
 }
 return {LOOK,look,air,warm,load,drop,sky,skies,grove,trees,loop,pillar,cave,roof,curtain,ice,fish,huts,cabins,boughs,tunnel,log,hart,slide,cloud,ravens,stop,peak,platform,puff,art}
})()
