/* Lupine Switchbacks. Each bend belongs to one length of trail. Positions
   are traced on a 940-wide study, then measured on the full hillside. */
window.Fork=(()=>{
 'use strict'
 const W=1620,H=1080,K=W/940,{hypot,abs,min,max,sin,cos}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),snap=SceneRaster.snap,xy=(x,y)=>({x:x*K,y:y*K})
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 const nodes={},lanes=[]
 function mark(name,x,y){nodes[name]={...xy(x,y),ways:[]}}
 mark('gate',19,597);mark('pine',176,514)
 mark('low',678,484);mark('bluff',808,463)
 mark('rise',275,416);mark('dip',244,392);mark('spring',164,332)
 mark('lip',668,386);mark('bend',881,314)
 mark('steps',806,264);mark('turn',465,255)
 mark('west',184,184);mark('ledge',58,222)
 mark('flowers',438,81);mark('notch',446,129);mark('head',704,147);mark('pass',922,65)
 // The heading at each mouth is intentional. A hairpin has two arms that
 // both run west, but up the hill and down the hill must always be distinct.
 const keys={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]}
 function lane(a,b,key,path,steps=false){
  a=nodes[a];b=nodes[b]
  const pts=[a,...path.map(p=>xy(...p)),b],at=[0]
  for(let i=1;i<pts.length;i++)at.push(at[i-1]+dist(pts[i-1],pts[i]))
  const line={a,b,key,pts,at,len:at.at(-1),steps}
  lanes.push(line)
  a.ways.push({line,dir:1,key:key[0]});b.ways.push({line,dir:-1,key:key[1]})
 }
 lane('gate','pine','RL',[[49,573],[80,552],[120,539],[148,530]])
 lane('pine','low','RL',[[263,533],[325,530],[414,514],[505,517],[556,522],[592,518],[627,510],[655,496]])
 lane('low','bluff','RL',[[731,471],[775,465]])
 lane('pine','rise','UD',[[202,491],[256,451],[276,428]])
 lane('rise','dip','UD',[[258,404]])
 lane('dip','spring','LR',[[202,384],[186,376],[187,366],[204,351],[205,345],[191,339]])
 lane('dip','turn','UD',[[279,380],[305,365],[359,320],[405,282],[442,267]],true)
 lane('rise','lip','RL',[[335,414],[399,403],[492,392],[579,389]])
 lane('low','lip','UD',[[656,467],[634,450],[656,424],[673,401]],true)
 lane('lip','bend','RD',[[720,377],[805,359],[856,340],[878,324]])
 lane('bend','steps','UR',[[863,301],[829,290],[788,281],[784,276]])
 lane('turn','steps','RL',[[511,262],[572,271],[649,275],[724,274],[779,269]])
 lane('steps','head','UD',[[815,253],[808,236],[787,217],[766,192],[747,179],[724,169]],true)
 lane('turn','west','UD',[[454,233],[426,222],[344,210],[265,203],[211,195]])
 lane('west','ledge','LR',[[149,193],[96,209]])
 lane('west','notch','RL',[[221,170],[268,162],[349,157],[402,152],[433,144]])
 lane('notch','flowers','UD',[[425,121],[389,111],[386,101],[411,90]])
 lane('notch','head','RL',[[486,124],[557,126],[630,137],[680,143]])
 lane('head','pass','RL',[[720,133],[751,112],[779,104],[846,89],[892,76]])
 // Keep a short route table for the dog. It never cuts across the pool,
 // walks through the cliff or jumps between adjacent hairpins.
 const points=Object.values(nodes),table=new Map()
 for(const a of points){
  const row=new Map();table.set(a,row)
  for(const b of points)row.set(b,{length:a===b?0:Infinity,via:[]})
  for(const w of a.ways){
   const {a:start,b:end,len}=w.line
   row.set(a===start?end:start,{length:len,via:[w]})
  }
 }
 const trace=(a,b)=>table.get(a).get(b)
 for(const mid of points)for(const a of points)for(const b of points){
  const x=trace(a,mid),y=trace(mid,b),length=x.length+y.length
  if(length<trace(a,b).length)table.get(a).set(b,{length,via:[...x.via,...y.via]})
 }
 function locate(x,y){
  let best=Infinity,result
  for(const line of lanes){
   const {pts,at}=line
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y
    const f=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy))
    const X=a.x+dx*f,Y=a.y+dy*f,err=(x-X)**2+(y-Y)**2
    if(err>=best)continue
    best=err
    result={x:X,y:Y,line,u:at[i-1]+(at[i]-at[i-1])*f}
   }
  }
  return result
 }
 function sample(line,u){
  const {pts,at}=line
  let i=1
  while(i<at.length-1&&u>at[i])i++
  const f=clamp((u-at[i-1])/(at[i]-at[i-1]))
  const a=pts[i-1],b=pts[i]
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
 }
 function point(x,y){
  const p=locate(x,y)
  return {x:p.x,y:p.y}
 }
 function contains(x,y){
  const p=locate(x,y)
  return (p.x-x)**2+(p.y-y)**2<.01
 }
 function range(line,start,stop){
  const pts=[]
  for(let i=1;i<line.at.length-1;i++){
   const u=line.at[i]
   if(u>min(start,stop)&&u<max(start,stop))pts.push(line.pts[i])
  }
  if(stop<start)pts.reverse()
  if(abs(stop-start)>.001)pts.push(sample(line,stop))
  return pts
 }
 let walker,pup
 function route(p,q){
  // A horizontal offset on a switchback can land on the wrong trail.
  // Leave the poodle a few paces back along the actual walking line.
  if(p===pup&&dist(q,walker)<59&&dist(p,walker)>66){
   const path=walk(p,walker)
   let gap=46
   while(path.length){
    const end=path.at(-1),before=path.at(-2)||p,n=dist(before,end)
    if(n>gap){
     path[path.length-1]={x:end.x+(before.x-end.x)*gap/n,y:end.y+(before.y-end.y)*gap/n}
     break
    }
    path.pop();gap-=n
   }
   return path
  }
  return walk(p,q)
 }
 function walk(p,q){
  const a=locate(p.x,p.y),b=locate(q.x,q.y)
  if(a.line===b.line)return range(a.line,a.u,b.u)
  let best=Infinity,first,final,path
  for(const i of [0,a.line.len])for(const j of [0,b.line.len]){
   const way=trace(i?a.line.b:a.line.a,j?b.line.b:b.line.a)
   const length=abs(i-a.u)+way.length+abs(j-b.u)
   if(length<best){
    best=length;first=i;final=j;path=way.via
   }
  }
  // A tap across several paths can reach the next junction. Choosing an
  // arm beyond that fork takes a second tap on the desired stretch of dirt.
  const out=range(a.line,a.u,first)
  let walked=abs(a.u-first)
  for(const {line,dir} of path){
   const junction=dir>0?line.a:line.b
   if(walker===p&&walked>34&&junction.ways.length>2)return out
   out.push(...range(line,dir>0?0:line.len,dir>0?line.len:0))
   walked+=line.len
  }
  const junction=final?b.line.b:b.line.a
  if(walker===p&&walked>34&&junction.ways.length>2)return out
  return out.concat(range(b.line,final,b.u))
 }
 function step(p,x,y){
  const length=hypot(x-p.x,y-p.y)
  if(!length)return
  const dx=(x-p.x)/length,dy=(y-p.y)/length
  let {line,u}=locate(p.x,p.y),dir=0,best=.39
  function score(key){
   const [ax,ay]=keys[key]
   return ax*dx+ay*dy
  }
  const node=u<.001?line.a:line.len-u<.001?line.b:null
  if(node){
   for(const w of node.ways){
    const end=sample(w.line,w.dir>0?42:w.line.len-42)
    const alignment=((end.x-node.x)*dx+(end.y-node.y)*dy)/dist(end,node)
    // A diagonal key pair chooses the more closely aligned trail. At an
    // elbow the visible lateral direction is valid as well as up or down.
    const left=dx<-.9&&w.key==='U'&&(node===nodes.turn||node===nodes.bend)
    const n=left?1:score(w.key)+.12*alignment
    if(n>best){best=n;line=w.line;dir=w.dir;u=dir===1?0:line.len}
   }
  }else{
   // Keeping the key used to enter a bend carries the turn through.
   // On long diagonals the local tangent also accepts a natural heading.
   const before=sample(line,u-25),after=sample(line,u+25)
   const tangent=((after.x-before.x)*dx+(after.y-before.y)*dy)/dist(before,after)
   for(const sign of [1,-1]){
    // On a tight bend a diagonal can point back along the very path
    // it selected. Keep its chosen arm ahead of the local tangent.
    // At the eastern elbow both keys can match. Uphill/downhill wins.
    const key=line.key[sign===1?0:1]
    const n=score(key)>.6?(keys[key][1]?1.1:1):tangent*sign*.89
    if(n>best){best=n;dir=sign}
   }
   // At walking pace a fork has a mouth several strides wide. Turn a
   // little early or overshoot by a stride and still find the stone stairs.
   if(best<.96){
    let reach=min(86,line.len*.5)
    for(const sign of [1,-1]){
     const next=sign>0?line.b:line.a,gap=sign>0?line.len-u:u
     if(gap<reach&&next.ways.some(w=>w.line!==line&&score(w.key)>.92)){
      reach=gap;dir=sign
     }
    }
   }
  }
  if(!dir)return
  const next=sample(line,u+length*dir)
  const ax=next.x-p.x,ay=next.y-p.y
  p.dir=abs(ay)>abs(ax)*.57?ay<0?'up':'down':ax<0?'left':'right'
  p.x=next.x;p.y=next.y
 }
 function pace(x,dx,t,s){
  const {line}=locate(s.p.x,s.p.y)
  return (line.steps?.71:.94)*(.79+.21*s.p.y/H)
 }
 let scroll=0
 function viewY(){return scroll}
 function scale(x,y){return .46+.39*y/H}
 function cross(x){
  // Pick a patch of dirt in the actual viewport for the rain impacts.
  const candidates=[]
  for(const {pts} of lanes)for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i]
   if((a.x>x)===(b.x>x))continue
   const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)
   if(y>=scroll&&y<=scroll+540)candidates.push(y)
  }
  const n=Math.floor((x*83.1%1)*candidates.length)
  return [candidates[n]??-100,9]
 }
 const trail={step,pace,contains,point,route,cross}
 function arrive(dir,api){
  const {x,y}=dir>0?landing:point(866*K,83*K)
  api.go('fork',x,y,dir>0?'right':'left')
  return true
 }
 function leave(dir,api){
  const r=dir>0?'timberline':'ravine',x=dir>0?66:1554
  api.go(r,x,Discover.rooms[r].trail.cross(x)[0],dir>0?'right':'left')
  return true
 }
 function edge(s,api,dx){
  if(s.room!=='fork')return false
  if(dx<-.6&&dist(s.p,nodes.gate)<3)return leave(-1,api)
  if(dx>.6&&dist(s.p,nodes.pass)<3)return leave(1,api)
 }
 function items(s,A){
  if(s.room!=='fork')return
  const {gate,pass,spring}=nodes
  if(dist(s.p,gate)<326)A('downFalls','Cedar Falls',0,899,94,179,gate.x,gate.y,'left')
  if(dist(s.p,pass)<421)A('upTarn','Blue Tarn',1498,30,122,160,pass.x,pass.y,'right')
  if(dist(s.p,spring)<239)A('forkPool','Kneel by the spring',235,461,249,118,spring.x,spring.y,'right')
 }
 function use(id,s,api){
  if(s.room!=='fork')return false
  if(id==='downFalls'||id==='upTarn'){
   const up=id==='upTarn'
   if(dist(s.p,up?nodes.pass:nodes.gate)<18)leave(up?1:-1,api)
   return true
  }
  if(id==='forkPool'){
   if(dist(s.p,nodes.spring)<25)pool(s,api)
   return true
  }
 }
 let clock=0,visited=false,splash=-9
 function pool(s,api){
  if(clock-splash<1.15)return
  splash=clock
  s.p.dir='right'
  api.hold('pet',1.45);api.fx('water',.64)
  api.dog(324,580);api.react('pet')
  const d=s.discover
  if(!d.lupine){
   d.lupine={day:s.day,minute:Math.floor(s.minute),room:s.room,blues:s.minute>=325&&s.minute<1110&&s.rain<=.42}
   Journal.remember(s,'lupine','A little spray of lupine was caught in his curls. I pressed it between the pages.')
   api.toast('A lupine from his coat, pressed in my journal.',2900)
   api.save()
  }
 }
 function enter(s){
  walker=s.room==='fork'?s.p:null
  pup=walker?s.dog:null
  if(!walker){
   if(opening)SceneRaster.release(opening.top,opening.far)
   opening=null;return
  }
  scroll=snap(clamp(walker.y-310,0,H-540));visited=false
 }
 function tick(s,v,api,dt){
  if(s.room!=='fork')return
  clock=v.t
  const goal=clamp(s.p.y-310,0,H-540)
  scroll=snap(scroll+(goal-scroll)*(s.calm?1:1-Math.exp(-dt*9)))
  const byPool=dist(s.p,nodes.spring)<17
  if(byPool&&!visited&&v.player.pose!=='walk'){visited=true;pool(s,api)}
  if(dist(s.p,nodes.spring)>70)visited=false
 }
 const posts=[[34,551],[187,468],[292,354],[424,257],[618,458],[731,250],[836,250],[753,156],[895,60]]
 function landscape(g,tile,s,v,t,night){
  const blue=1-clamp((s.minute-296)/94)*clamp((1164-s.minute)/96)
  g.imageSmoothingEnabled=false
  g.drawImage(tile,0,-scroll,W,H)
  glimpse(g,tile,v)
  g.save()
  g.translate(0,-scroll)
  // Flower stems share the posts' origin on the full hill. Account
  // for vertical scrolling only once, including on a slow diagonal pan.
  const pass=window.RoomArt?.get(s)
  if(pass?.animate){
   g.save();g.scale(.75,.75)
   pass.animate(g,s,v,s.calm?1:t,night)
   g.restore()
  }
  for(const [x,y] of posts){
   const p=xy(x,y),z=Math.round(scale(p.x,p.y)*8)/8
   g.save();g.translate(snap(p.x),snap(p.y));g.scale(z,z);g.translate(-p.x,-p.y)
   Alpine.contact(g,p.x,p.y,55)
   Alpine.blaze(g,p.x,p.y,55)
   g.restore()
  }
  stream(g,t,s,night)
  if(!pass)closure(g,tile)
  g.restore()
  Alpine.light(g,s,blue)
 }
 // At the end of the lower traverse the tread dies under a granite
 // outcrop. Keeping this on the exact plate grid avoids a false exit.
 function closure(g,tile){
  const f=tile.width/940
  g.save()
  g.translate(snap(420*K),snap(277*K));g.scale(K,K)
  g.beginPath()
  for(const [x,y] of [[390,196],[398,184],[405,178],[424,170],[432,156],[443,149],[468,143],[488,146],[512,151],[526,152],[526,219],[505,221],[467,217],[432,212],[413,204]])g.lineTo(x,y)
  g.closePath();g.clip()
  g.drawImage(tile,380*f,140*f,150*f,84*f,380,140,150,84)
  g.restore()
 }
 const blueWing={x:'#242544',b:'#39b6ff',v:'#608aff',o:'#c8f7ff'}
 const wings=[
  ['x','o','b','v','b','x'],
  [' x',' o','bx','bx','vx','x'],
  ['  x',' ox','bbx','bx','vbx','xx'],
  ['  xx',' xobx','xbbbx','bbbx','vbx','vbx','xx']
 ]
 function stream(g,t,s,night){
  if(scroll+540<424)return
  const k=s.calm?0:t
  function dot(x,y,w,h,color){
   g.fillStyle=color;g.fillRect(snap(x*K),snap(y*K),w*.75,h*.75)
  }
  // Short streaks fall from the same stone lip, gathering into a little
  // eddy. Sun on the spring is visible between the trees from two paths.
  for(let i=0;i<37;i++){
   const p=(k*1.67+i*.351)%1,q=(i*.739)%1
   const x=170+22*q+14*p-3*p*p+sin(i*12)*1.5
   const y=265+2*sin(q*4)+5*p+18*p*p
   g.globalAlpha=.17+.49*p
   for(let j=0;j<3;j++)dot(x+j*.36,y+j*(.4+p),1+Number(i%4===0),3,'#efffff')
  }
  for(let i=0;i<57;i++){
   const t=(k*.57+i*.423)%1
   const x=216+38*cos(i*67)*sin(i*381)+5*t,y=292+23*((i*.681)%1)
   g.globalAlpha=.64*sin(Math.PI*t)**4
   dot(x,y,1+Math.round(8*t),1+Number(i%3===0),i%3?'#ddffff':'#63eaed')
  }
  g.globalAlpha=1
  const gap=s.calm?20:t-splash
  if(!s.calm&&gap<1.7)for(let i=0;i<3;i++){
   const r=(gap-i*.19)/1.15
   if(r<0||r>1)continue
   g.globalAlpha=.86*(1-r)
   for(let a=0;a<6.28;a+=.14)dot(197+21*cos(a)*r,312+5*sin(a)*r,3,1,'#edffff')
  }
  g.globalAlpha=1
  if(night||s.rain>.42)return
  // A small cloud of blues lifts off the wet sand when the dog arrives.
  const beat=clamp(gap/2.3),rise=sin(beat*Math.PI)
  for(let i=0;i<8;i++){
   const q=i*97.41,t0=k*(1.3+.35*cos(i))+q
   const x=174+29*cos(q)+sin(t0)*7+rise*34*cos(i*3.4),y=319+sin(q)*10-abs(cos(t0))*6-rise*(41+i*4)
   const cx=snap(x*K),cy=snap(y*K)
   const wing=wings[Math.round(1.5+1.5*sin(t0*12))]
   // Open both wings around a stationary thorax on the scene grid.
   for(let j=0;j<wing.length;j++)for(let a=0;a<wing[j].length;a++){
    const c=wing[j][a]
    if(c===' ')continue
    g.fillStyle=blueWing[c]
    const off=(a+1)*.75
    g.fillRect(cx-off,cy+(j-3)*.75,.75,.75)
    g.fillRect(cx+off,cy+(j-3)*.75,.75,.75)
   }
   g.fillStyle=blueWing.x
   g.fillRect(cx,cy-.75,.75,3)
  }
 }
 // A pressed sprig, drawn on the notebook's native 112 × 88 paper.
 function pressed(g){
  const pixel=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  const line=(x,y,u,v,c)=>{
   const count=Math.ceil(hypot(x-u,y-v))
   for(let i=0;i<=count;i++)pixel(x+(u-x)*i/count,y+(v-y)*i/count,c)
  }
  for(let i=0;i<75;i++){
   const x=27+i*.69+sin(i*.1)*2,y=81-i
   pixel(x,y,'#57452c',3);pixel(x,y,'#8e9252')
  }
  for(const [x,y,angle] of [[31,54,-1.9],[64,65,-.45],[41,35,-2.4]]){
   line(x,y,85-y*.68,y+9,'#465737')
   for(let i=-3;i<=3;i++){
    const a=angle+i*.58,d=12+cos(i)*3
    const u=x+cos(a)*d,v=y+sin(a)*d
    line(x,y,u,v,'#42523b')
    line(x,y,u-sin(a)*2,v+cos(a)*2,'#6f844a')
    line(x,y,u+sin(a)*2,v-cos(a)*2,'#7d8741')
    line(x,y,u-cos(a)*3,v-sin(a)*3,'#9b9546')
   }
  }
  for(let j=0;j<11;j++){
   const x=51+j*2.47,y=44-j*3.5
   for(const side of [-1,1]){
    const n=10-j*.55
    const a=side===1?.23:-1.82
    const u=x+cos(a)*n,v=y+sin(a)*n
    line(x,y,u,v,'#3e3554')
    const colors=side===1?['#513676','#66449b','#996cca','#c9a5e4']:['#372f68','#6143a1','#8068be','#cbb7f4']
    for(let k=0;k<4;k++)pixel(u-3+k*.6,v-2-k*.66,colors[k],Math.round(n*.36)+2,4-k)
    pixel(u-1,v-3,j>7?'#efd0fa':'#f9ece2',2,1)
   }
  }
  for(const [x,y] of [[27,68],[69,53]]){
   g.save();g.globalAlpha=.69;g.translate(x,y);g.rotate(.38)
   g.fillStyle='#c79450';g.fillRect(0,0,24,6);g.fillStyle='#ecce8c';g.fillRect(0,1,24,4)
   g.restore()
  }
 }
 function keepsakes(s){
  const entry=s.discover.lupine
  if(!entry)return []
  return [{id:'lupine',kind:'Pressed flower',title:'Alpine lupine',...entry,
   note:'We followed a little track to a spring. '+(entry.blues?'He put his nose in the lupines and a cloud of blue butterflies took off. ':'The only sound was water on stone. ')+'I found this caught in his curls.',paint:pressed}]
 }
 // The one break in the firs opens onto the same mountain and inlet
 // visible from Cedar Falls. Only the viewer's camera moves the valley.
 let opening
 function valley(tile){
  const w=850,h=430,c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  g.drawImage(tile,0,0)
  try{
   const patch=g.getImageData(0,0,w,h),p=patch.data
   for(let y=0;y<410;y++)for(let x=60;x<w;x++){
    // The grey outcrop beside the path is as blue as the lake.
    if(x>680&&y>225)break
    const i=4*(w*y+x),r=p[i],green=p[i+1],b=p[i+2]
    const cloud=y<225&&r>169&&green>173&&b>184
    let key=y<235?SceneRaster.air(r,green,b):0
    if(x>=100&&x<775&&(cloud||b>=green-9&&b>=r+25))key=max(key,clamp((b-101)/53)*clamp((410-y)/40))
    p[i+3]=Math.round(255*(1-key))
   }
   SceneRaster.sweep(patch,260,(x,y)=>y<330)
   g.putImageData(patch,0,0)
   // Two last ledges of the far slope touch the tips of the firs.
   for(const box of [[322,264,46,19],[334,282,13,20],[343,280,20,8],[353,282,14,14]])g.clearRect(...box)
  }catch(e){if(e.name!=='SecurityError')throw e}
  const far=SceneRaster.prepare(Scene.art('inlet-sky'),1278,426)
  return {top:c,far,tile}
 }
 function glimpse(g,tile,v){
  if(scroll>316||(v.viewLeft||0)>600||!Scene.art('inlet-sky'))return
  if(opening?.tile!==tile)opening=valley(tile)
  const {far,top}=opening,dx=snap(min(248,(v.viewLeft||0)*.52)),dy=snap(scroll*.35)
  const w=top.width*.75,h=top.height*.75
  g.save();g.beginPath();g.rect(0,-scroll,w,h);g.clip()
  g.drawImage(far,dx-273,-scroll+dy,far.width*.75,far.height*.75)
  g.drawImage(top,0,-scroll,w,h);g.restore()
 }
 const landing=point(62*K,565*K)
 const fork={title:'Lupine Switchbacks',art:'fork',needs:['inlet-sky'],outside:true,width:W,height:H,viewY,scale,trail,landscape,
  portrait:s=>s.p.y<521&&s.p.y>402,arrival:[landing.x,landing.y,'right'],arrive,bounds:[20,70,W-20,H-3],postcard:70,postcardY:169}
 Discover.add({rooms:{fork},enter,tick,items,use,edge,keepsakes})
 return {arrive,eachLane:fn=>lanes.forEach(fn)}
})()
