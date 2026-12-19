/* Glasswater Grotto. The two long-lived eddies keep their own time.
   A hop is committed at takeoff; the landing and the little dog's hop
   follow the ice even while the current is carrying the pair of them. */
window.Icefall=(()=>{
 'use strict'
 const {sin,cos,PI,abs,hypot,min,max,round,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,f)=>a+(b-a)*f
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
 const W=1620,H=706,step=.75,snap=SceneRaster.snap,TAU=PI*2
 const rand=i=>abs(sin(831.16*i+4.816)*19128.8)%1
 // Solid banks have no sprite. Each other slab has an individual
 // footprint, draft and cross-current. The wider feet mark the ferries.
 const stones=[
  [302,370],[425,384,0,108],[554,389,1,110],
  [681,391,4,121,187,6.8],
  [806,579,2,108],[932,571,3,111],[951,475,5,106],[938,390,1,108],
  [1066,393,0,105],[1191,389,4,121,193,6],
  [1314,577,1,105],[1438,562,2,110],[1441,467,3,107],[1426,369],
  [414,482,3,109],[542,548,0,107],[407,587,5,125]
 ]
 const dock=i=>i===0||i===13
 const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
 let clock=0,scroll=0,riding=0,move=null,queue=null,lean=null,ring=-10,lastHop=-10
 let wake=[],floating=[],entry,landed,art
 function center(i,t=clock,calm=false){
  const [x,y,,w,span,period]=stones[i]
  if(!w)return {x,y}
  const arc=span?smooth(.5-.5*cos(TAU*t/period+(i===3?-1.52:.7))):0
  const bob=calm?0:sin(t*2.7+i*8.13)*1.25
  const slide=calm?0:sin(t*(span?.91:.69)+i*21.8)*(span?4:2)
  const age=t-lastHop
  const dip=calm||i!==riding||age<0||age>1.5?0:sin(age*13)*5*exp(-age*3)
  const depth=y+(span||0)*arc
  return {x:snap(x+slide),y:snap(depth+bob+dip),depth}
 }
 // The horizontal reach includes both edges of the ice. The same gap
 // along the lake's depth is shorter on screen because of foreshortening.
 function reach(a,b){return hypot((a.x-b.x)/151,(a.y-b.y)/115)}
 function nearest(x,y){
  let id=0,r=Infinity
  for(let i=0;i<stones.length;i++){
   const d=reach({x,y},floating[i]||center(i))
   if(d<r){r=d;id=i}
  }
  return id
 }
 function arrive(dir,api){
  const [x,y]=stones[dir>0?0:13]
  api.go('icefall',x,y,dir>0?'right':'left')
 }
 function enter(s,api,from){
  if(s.room!=='icefall'){
   if(art)SceneRaster.release(art.mirror,art.ledge,art.fore,art.crystal,...art.floes)
   art=null;return
  }
  const save=s.discover.iceStop
  const resume=!from&&Number.isInteger(save?.on)&&stones[save.on]
  clock=resume&&Number.isFinite(save.t)?save.t:0
  lastHop=-10
  floating=stones.map((_,i)=>center(i,clock,s.calm))
  riding=resume?save.on:s.p.x<800?0:13
  move=lean=queue=null;ring=-10;wake=[];entry=null
  s.discover.iceStop={on:riding,t:clock}
  const {x,y}=floating[riding]
  Object.assign(s.p,{x,y,seat:null})
  Object.assign(s.dog,{x:s.p.x-26,y:s.p.y+6,room:s.room,bed:false,couch:false,dir:'right'})
  scroll=snap(clamp(s.p.y-345,0,H-540))
 }
 function exit(i){
  if(i===0)entry={f:0,x:293,y:332,left:true}
  else entry={f:0,x:1427,y:332,left:false}
 }
 function direction(a,b){
  const dx=b.x-a.x,dy=b.y-a.y
  return abs(dx)>abs(dy)*.9?(dx>0?'right':'left'):(dy>0?'down':'up')
 }
 function head(action,s,api){
  if(entry)return
  if(move){queue=action;return}
  const here=floating[riding],door=dock(riding)
  let {dir,id}=action
  if(door&&(action.use||action.gate===riding||dir==='up'||dir===(riding?'right':'left'))){
   exit(riding);api.fx('step',.45);return
  }
  if(riding===16&&(action.use||id===16)){crystal(s,api);return}
  if(id===riding)return
  if(dir){
   // Score by direction before distance. In the eddies this allows a
   // deliberate turn onto the near raft without taking a diagonal first.
   const [dx,dy]=dirs[dir]
   let best=-1
   for(let i=0;i<floating.length;i++){
    if(i===riding)continue
    const b=floating[i],d=reach(here,b)
    const cosAngle=((b.x-here.x)*dx/151+(b.y-here.y)*dy/115)/d
    if(cosAngle<.705||d>1.08)continue
    const score=cosAngle-d*.27
    if(score>best){id=i;best=score}
   }
  }
  if(id==null&&!dir)return
  const b=floating[id]
  if(!b||reach(here,b)>1.08){
   // Let a boot test the edge, scattering chips into the water. A
   // premature step never strands the pair or costs a life.
   const facing=dir||direction(here,b),[x,y]=dirs[facing]
   if(!lean||clock-lean.t>.14){
    s.p.dir=facing;lean={x,y,t:clock}
    if(!s.calm)wake.push({x:here.x+x*61,y:here.y+14+y*44,t:clock+.09,small:true})
    api.fx('paw',.23)
   }
   return
  }
  const d=reach(here,b)
  lean=null;landed=false
  s.p.dir=direction(here,b)
  move={from:riding,to:id,petFirst:s.p.dir==='left',elapsed:0,duration:.39+.12*d}
  api.fx('cloth',.21)
 }
 function key(key,e,s,v,api){
  const dir=Object.keys(dirs).find(d=>key==='arrow'+d||key===s.keys[d])
  const use=key===' '||key==='enter'||key===s.keys.use
  if(!dir&&!use&&key!==s.keys.call)return false
  if(!e.repeat)head({dir,use},s,api)
  return true
 }
 function touch(pt,start,s,v,api,gesture){
  const {dx,dy}=gesture??{dx:pt.x-start.x,dy:pt.y-start.y}
  if(hypot(dx,dy)>31){head({dir:direction({x:0,y:0},{x:dx,y:dy})},s,api);return true}
  if(gesture)pt=start
  const gate=pt.y>165&&pt.y<382?(abs(pt.x-299)<87?0:abs(pt.x-1426)<89?13:null):null
  const c=floating[16]
  // The crystal tips reach into the touch area of the next floe.
  const glass=hypot((pt.x-c.x-32)/27,(pt.y-c.y+22)/34)<1
  const id=gate??(glass?16:nearest(pt.x,pt.y))
  const p=floating[id]
  if(gate!=null||glass||hypot((p.x-pt.x)/83,(p.y-pt.y)/53)<=1.1)head({id,gate},s,api)
  return true
 }
 function touchDown(pet,s,api){
  if(pet){api.fx('paw',.43);return}
  const i=riding=move.to,p=floating[i]
  lastHop=clock
  if(!s.calm)wake.push({x:p.x,y:p.y+20,t:clock})
  api.fx('step',.57)
  if(!dock(i)){
   api.fx('water',.16)
   chink(s,[50,57,62,64,69,66,62,57,61,64,69,62,66,57,54,59,62][i],.33)
  }
  if(i===16)crystal(s,api)
 }
 function position(s,v){
  const a=move?floating[move.from]:floating[riding],b=move?floating[move.to]:a
  const z=move?move.elapsed/move.duration:1
  // The pup travels on the left of his companion. Let him push off
  // first heading west, so the leading boots never pass through him.
  const first=smooth((z-.12)/.88),second=move?smooth((z-.31)/.86):1
  const f=move?.petFirst?second:first,q=move?.petFirst?first:second
  const shift=lean?sin(PI*clamp((clock-lean.t)/.36)):0
  const walk=entry?smooth(entry.f/.35):0
  s.p.x=mix(a.x,b.x,f)+shift*(lean?.x||0)*6
  s.p.y=mix(a.y,b.y,f)+shift*(lean?.y||0)*4
  s.dog.x=mix(a.x,b.x,q)-27
  s.dog.y=mix(a.y,b.y,q)+6
  if(entry){
   s.p.x=mix(b.x,entry.x,walk);s.p.y=mix(b.y,entry.y,walk);s.p.dir='up'
   s.dog.x=mix(b.x-27,entry.x-23,walk);s.dog.y=mix(b.y+6,entry.y+9,walk)
  }
  const settling=clock-lastHop<.57
  if(move||entry)s.dog.dir=s.p.dir
  else if(!settling)s.dog.dir='right'
  v.player={dir:s.p.dir,t:v.t,alpine:true,boots:true,jacket:true,calm:s.calm,
   pose:entry||move&&f>0&&f<1?'walk':'stand',stride:entry?walk*.68:.1+.8*f}
  v.pet={dir:s.dog.dir,pose:entry||move&&q>0&&q<1?'walk':move||settling?'stand':clock-ring<3?'tilt':'sit',
   t:v.t,stride:entry?walk:q,poised:true}
  v.iceAir=[sin(f*PI)*(s.calm?15:34),sin(q*PI)*(s.calm?12:28)]
  // The floe bobs vertically but only motion along the current changes depth.
  v.iceDepth=[f,q].map(k=>mix(a.depth??a.y,b.depth??b.y,k))
 }
 function traverse(s,v,api,dt){
  clock+=dt
  floating=stones.map((_,i)=>center(i,clock,s.calm))
  if(entry){
   entry.f+=dt
   if(entry.f>=.39){
    if(entry.left)api.go('saddle',1554,Alpine.rooms.saddle.trail.cross(1554)[0],'left')
    else Discover.rooms.crag.arrive(1,api)
   }
  }
  if(move){
   move.elapsed+=dt
   if(!landed&&move.elapsed>=move.duration){
    landed=true;touchDown(move.petFirst,s,api)
   }
   if(move.elapsed>=move.duration*1.17){
    touchDown(!move.petFirst,s,api)
    move=null
    if(queue){const next=queue;queue=null;head(next,s,api)}
   }
  }
  s.discover.iceStop.on=riding
  s.discover.iceStop.t=clock
  position(s,v)
  const dest=clamp(s.p.y-345,0,H-540)
  scroll=snap(s.calm?dest:scroll+(dest-scroll)*(1-exp(-dt*8)))
  while(wake.length&&clock-wake[0].t>1.3)wake.shift()
  return true
 }
 // A struck crystal has a very short woody contact followed by a pair of
 // beating upper partials. The second and third returns cross the cavern.
 let tone
 function chink(s,n,level=1,delay=0,replay=false){
  const a=Sound.ctx
  if(!a||s.muted||!s.volume||document.hidden)return
  if(!tone){
   tone=a.createBuffer(1,round(2.2*a.sampleRate),a.sampleRate)
   const f=tone.getChannelData(0)
   for(let i=0;i<f.length;i++){
    const t=i/a.sampleRate,h=TAU*t*440
    const glass=sin(h)*.41*exp(-t*4)+(sin(2.03*h)+sin(2.036*h))*.1*exp(-t*4.3)
    f[i]=(glass+sin(h*4.1)*.21*exp(-t*14)+sin(.52*h)*.22*exp(-t*19)
      +(rand(i)-.5)*.09*exp(-t*70))*clamp(t*680)*clamp((2.2-t)*15)
   }
  }
  for(const [dt,amp,pan] of [[0,.34,-.06],[.21,.098,.65],[.52,.053,-.52]]){
   const c=a.createBufferSource(),g=a.createGain(),p=a.createStereoPanner()
   c.buffer=tone;c.playbackRate.value=2**((n-69)/12)*(1-dt*.009)
   g.gain.value=amp*level;p.pan.value=pan
   c.connect(g);g.connect(p);p.connect(replay?Sound.playbackBus:Sound.fieldBus)
   c.onended=()=>{c.disconnect();g.disconnect();p.disconnect()}
   c.start(a.currentTime+dt+delay+.01)
  }
 }
 function echo(s,replay=false){
  for(const [i,n] of [74,81,78,76,69,74].entries())
   chink(s,n,.75,i*.23+(i>=3?.19:0),replay)
 }
 function crystal(s,api){
  if(clock-ring<1.75)return
  ring=clock;echo(s)
  api.caption('A bright note circles the cavern')
  if(!s.discover.grottoEcho){
   s.discover.grottoEcho={day:s.day,minute:s.minute,room:s.room}
   Journal.remember(s,'grottoEcho','When we landed by the crystals the whole cave rang.')
  }
 }
 function keepsakes(s){
  if(!s.discover.grottoEcho)return []
  return [{id:'grottoEcho',kind:'Echo',title:'Singing ice',...s.discover.grottoEcho,
   note:'I tapped one crystal. The walls answered one after the other, all the way back to us.',
   controls:[{label:'Hear the echo',run(s){echo(s,true);return true}}],
   paint(g){
    const a=Scene.art('icefall')
    if(a?.ok){g.drawImage(a,725,337,332,228,0,0,112,77);return}
    // The keepsake is readable after a cold start, before loading the cave.
    g.save();g.fillStyle='#043560';g.fillRect(0,0,112,77)
    for(const [x,y] of [[31,36],[54,8],[75,21]]){
     g.fillStyle='#74d8f3';polygon(g,[[x,y],[x+13,y+15],[x+10,73],[x-11,73],[x-11,y+18]]);g.fill()
     g.fillStyle='#108aba';polygon(g,[[x,y],[x+13,y+15],[x+10,73],[x,62]]);g.fill()
     g.fillStyle='#b9f5ff';polygon(g,[[x,y],[x+13,y+15],[x,y+23],[x-10,y+18]]);g.fill()
    }
    g.restore()
   }
  }]
 }
 function sheet(w,h){
  // If the browser refuses a wide backing store, only the reflection
  // or trim is downsampled. All gameplay coordinates stay in world units.
  for(const scale of [1/step,1,.5]){
   const canvas=document.createElement('canvas')
   canvas.width=round(w*scale);canvas.height=round(h*scale)
   const g=canvas.getContext('2d')
   if(!g||g.isContextLost?.()){SceneRaster.release(canvas);continue}
   g.scale(scale,scale);g.imageSmoothingEnabled=false
   return g
  }
  throw Error('Ice layer unavailable')
 }
 function polygon(g,pts){
  g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath()
 }
 function shine(g,x,y,w,h,color,amount){
  g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=amount
  const l=g.createRadialGradient(0,0,0,0,0,1)
  l.addColorStop(0,color);l.addColorStop(.44,color+'77');l.addColorStop(1,color+'00')
  g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore()
 }
 const lip=[[0,395],[77,393],[111,381],[189,374],[217,382],[249,401],[307,405],[339,398],
  [360,391],[368,374],[357,367],[371,362],[433,363],[462,358],[526,365],
  [600,361],[692,363],[708,355],[771,354],[823,357],[895,363],[983,364],[989,356],
  [1079,362],[1120,358],[1208,363],[1245,360],[1294,370],[1345,364],[1375,372],[1359,382],
  [1374,398],[1416,401],[1453,395],[1478,381],[1524,376],[1578,382],[1620,386]]
 function prepare(tile){
  // Split the cavern from its apron along the actual waterline. The
  // ripples below are made of short, displaced samples of that ceiling.
  const source=Scene.art('icefloes')
  const reflection=sheet(W,380)
  for(let j=0;j<505;j++){
   const y=j*step,dx=round(4*sin(j*.4)+13*(rand(j)-.5))
   reflection.drawImage(tile,1,round(552-y*1.26+rand(j+57)*8),tile.width-2,1,dx-14,y,W+28,step)
  }
  const w=reflection.createLinearGradient(0,0,0,380)
  w.addColorStop(0,'#083567a5');w.addColorStop(.18,'#0021459d');w.addColorStop(1,'#001039b9')
  reflection.fillStyle=w;reflection.fillRect(0,0,W,380)
  reflection.globalAlpha=.28
  for(let j=0;j<340;j++){
   const x=rand(j+975)*W
   const sx=min(tile.width-62,round(x/step))
   reflection.drawImage(tile,sx,590+round(52*rand(j)),62,1,x,j*1.1,46.5,step)
  }
  reflection.globalAlpha=1
  const rough=[]
  for(let n=1;n<lip.length;n++){
   const [x,y]=lip[n-1],[u,v]=lip[n],k=Math.ceil(hypot(x-u,y-v)/3)
   for(let i=0;i<k;i++)rough.push([snap(mix(x,u,i/k)),snap(mix(y,v,i/k)+rand(n*35+i)*3)])
  }
  rough.push([W,lip.at(-1)[1]],[W,0],[0,0])
  // Clip the original painting directly. The ledge needs only the
  // thin band under the two banks, not another whole cave-sized sheet.
  const cave=new Path2D()
  for(const [x,y] of rough)cave.lineTo(x,y)
  cave.closePath()
  const ledge=sheet(W,82)
  ledge.translate(0,-348)
  for(let k=0;k<lip.length-1;k++){
   const [x,y]=lip[k],[u,v]=lip[k+1]
   if(x>367&&x<1330)continue
   for(let i=x;i<u;i++){
    const z=round(mix(y,v,(i-x)/(u-x))),h=13+2*sin(i*.09)+4*rand(i)
    ledge.drawImage(source,126+(i*2)%202,382,2,44,i,z-4,1.5,h)
   }
  }
  ledge.globalCompositeOperation='source-atop'
  ledge.fillStyle='#00265478';ledge.fillRect(0,348,W,82)
  // Trace the far lake through the collar of ice. The overhead arch
  // moves more slowly than the lantern and the foreground crystals.
  const wall=[[438,0],[398,26],[319,49],[313,73],[302,101],[277,136],[269,161],[271,197],[263,226],
   [286,254],[284,279],[324,299],[362,285],[383,310],[424,309],[442,314],[462,331],[488,337],
   [500,347],[516,357],[535,367],[550,382],[569,391],[588,406],[635,411],[674,434],[708,470],
   [730,476],[744,501],[779,528],[783,529],[784,550],[830,555],[842,579],[864,562],[906,554],
   [925,575],[963,574],[1031,580],[1117,571],[1152,558],[1174,571],[1197,557],[1230,553],
   [1246,538],[1266,525],[1288,526],[1290,538],[1301,542],[1304,553],[1318,557],[1361,529],
   [1376,525],[1396,504],[1419,490],[1440,487],[1461,474],[1489,444],[1526,428],[1591,409],[1619,391],
   [1646,361],[1648,338],[1671,304],[1702,273],[1743,244],[1747,219],[1773,196],[1780,178],
   [1847,162],[1892,119],[1907,80],[1952,0]]
  const outer=new Path2D()
  outer.rect(0,0,W,420)
  for(const [i,[x,y]] of wall.entries()){
   if(i===0)outer.moveTo(x*W/2172,y*W/2172-68)
   else outer.lineTo(x*W/2172,y*W/2172-68)
  }
  outer.closePath()
  const fore=sheet(W,98)
  fore.save()
  polygon(fore,[[0,27],[12,18],[21,45],[37,44],[45,17],[51,20],[60,59],[76,47],[95,54],[122,45],[138,45],
   [161,63],[209,50],[230,48],[241,54],[282,45],[336,42],[354,45],[377,61],[399,59],[427,75],[466,70],
   [487,82],[550,76],[589,81],[621,66],[647,61],[673,73],[723,58],[771,57],[827,42],[855,44],[877,50],
   [891,66],[917,70],[933,78],[954,65],[968,83],[982,63],[990,61],[1002,43],[1013,68],[1025,64],[1043,50],
   [1052,68],[1086,65],[1127,48],[1174,42],[1190,47],[1201,57],[1215,54],[1239,64],[1320,49],[1343,48],
   [1364,52],[1396,55],[1422,49],[1461,40],[1470,42],[1493,60],[1512,53],[1521,58],[1538,31],[1551,54],
   [1566,50],[1577,26],[1594,16],[1603,11],[1610,45],[1620,33],[1620,98],[0,98]])
  fore.clip();fore.drawImage(tile,0,-442,W,540);fore.restore()
  const floes=stones.map(([x,y,n,w])=>{
   if(!w)return null
   const width=round(w/step),height=round(width*.54)
   const crop=[(n%3)*512+5,n>=3?557:190,502,269]
   return SceneRaster.prepare(source,width,height,crop,true)
  })
  const crystal=SceneRaster.prepare(Scene.art('icefall'),78,94,[800,345,93,123],true)
  const cg=crystal.getContext('2d')
  cg.save();cg.globalCompositeOperation='destination-in'
  polygon(cg,[[0,65],[6,44],[11,43],[12,49],[16,29],[27,9],[36,27],[39,50],[47,28],[56,17],[66,50],[69,66],[78,57],[78,87],[63,93],[23,92],[0,86]])
  cg.fillStyle='black';cg.fill();cg.restore()
  return {tile,mirror:reflection.canvas,cave,outer,ledge:ledge.canvas,fore:fore.canvas,floes,crystal}
 }
 function water(g,t,s){
  g.fillStyle='#032157';g.fillRect(0,332,W,H-332)
  g.drawImage(art.mirror,0,336,W,380)
  if(!s.calm){
   for(let i=0;i<127;i++){
    const y=round(i*3.86+rand(i)*2),d=sin(i*.18+t*1.3)*3.2+sin(t*.94-y*.12)*2
    const h=1+round(rand(i+123)*2)
    const sx=art.mirror.width/2160,sy=art.mirror.height/507
    g.drawImage(art.mirror,16*sx,y*sy,2128*sx,h*sy,snap(12+d),336+y*step,1596,h*step)
   }
  }
  for(let i=0;i<140;i++){
   const x=snap(rand(i-134)*W),y=snap(362+rand(i+16)*332)
   const glint=sin(t*.93+i*2.8)
   if(glint<.4)continue
   g.fillStyle=i%3?'#9eeaff':'#fcffff'
   g.globalAlpha=(glint-.4)*.67
   g.fillRect(x,y,step*(round(2+rand(i+34)*10)),step)
   if(glint>.98)g.fillRect(x+3,y-1.5,step,3.75)
  }
  g.globalAlpha=1
  for(const r of wake){
   const f=(clock-r.t)/1.27
   if(f<0||f>1)continue
   if(r.small&&f<.34){
    const q=f/.34
    g.fillStyle='#b2eeff';g.globalAlpha=.78*(1-q)
    for(let n=-3;n<=3;n++)g.fillRect(snap(r.x+n*q*6),snap(r.y-12*sin(q*PI)*(.3+rand(55+n))),1.5,1.5)
   }
   g.globalAlpha=(1-f)*.54
   g.beginPath();g.ellipse(r.x,r.y,(r.small?25:79)*Math.sqrt(f)+3,(r.small?8:27)*Math.sqrt(f)+1,0,0,TAU)
   g.strokeStyle='#88ebff';g.lineWidth=step;g.stroke()
  }
  g.globalAlpha=1
 }
 function floe(g,i,t){
  const {x,y}=floating[i],tile=art.floes[i],w=tile.width*step,h=tile.height*step
  const bx=snap(x-w*.5),by=snap(y-h*.40)
  shine(g,x,y+21,w*.66,23,'#000f33',.86)
  g.save();g.translate(0,by+h-7);g.scale(1,-.78)
  for(let j=0;j<h;j+=3){
   g.globalAlpha=.24*(1-j/h)
   const offset=snap((2+6*j/h)*sin(j*3+t*2))
   // The last reflected strip is often one to three pixels tall.
   const end=tile.height-round(j/step),rows=min(4,end)
   g.drawImage(tile,0,end-rows,tile.width,rows,bx+offset,-j-rows*step,w,rows*step)
  }
  g.restore()
  if(stones[i][4]){
   const v=center(i,clock-.15)
   for(let j=0;j<6;j++){
    const z=(t*1.46+j/6)%1
    const x0=x+(j%2?-1:1)*(w*.43+11*z)
    g.fillStyle='#bbf3ff';g.globalAlpha=.47*(1-z)
    g.fillRect(snap(x0),snap(y+21+(v.y-y)*2*z),step*6,step)
   }
   g.globalAlpha=1
  }
  g.drawImage(tile,bx,by,w,h)
  if(i===16){
   const gleam=.12+.12*sin(t*2.4)+.69*clamp(1-(clock-ring)*.37)
   // Keep the crystal on the open side of the slab so the pup
   // can follow his own lane on the jump in and the return.
   g.drawImage(art.crystal,x+5.25,y-57,54,65.25)
   g.save();g.globalCompositeOperation='screen'
   shine(g,x+32,y-25,55,63,'#4aecff',gleam);g.restore()
  }
 }
 function landscape(g,tile,s,v,t,night){
  if(!art||art.tile!==tile)art=prepare(tile)
  const shift=snap(((v.viewCenter??810)-810)*.073)
  t=s.calm?0:clock
  g.save();g.translate(0,-scroll);g.imageSmoothingEnabled=false
  water(g,t,s)
  // Keep the rear lake continuous into the foreground. Its narrow
  // glints dissolve into the displaced reflections under the shelves.
  const far=snap(shift*.76),high=snap(scroll*.054)
  g.save()
  g.beginPath();g.rect(120,0,1380,336);g.clip()
  g.drawImage(tile,far-195,-102+high,2010,636)
  g.restore()
  for(let i=0;i<18;i++){
   g.globalAlpha=1-i/18
   const sy=round((438+i*1.5-high)*tile.height/636)
   g.drawImage(tile,0,sy,tile.width,2,far-195,336+i*1.5,2010,1.5)
  }
  g.globalAlpha=1
  g.drawImage(art.ledge,0,348,W,82)
  g.save();g.clip(art.cave);g.clip(art.outer,'evenodd')
  g.drawImage(tile,0,-68,W,540)
  g.beginPath();g.rect(0,0,370,420);g.rect(1340,0,280,420);g.clip()
  g.lineWidth=7;g.strokeStyle='#93defc4a';g.stroke(art.cave)
  g.lineWidth=1.5;g.strokeStyle='#c4f1ffbc';g.stroke(art.cave)
  g.restore()
  g.save();g.globalCompositeOperation='screen'
  // Cold shafts of daylight in the ceiling, warm flame in the leeward
  // side of the entrance. Their refractions fade below the waterline.
  const gold=.72+sin(4*t)*.07+.13*cos(7*t)
  shine(g,437,324,77,86,'#ff8a22',gold*.47)
  shine(g,437,438,31,97,'#ed8638',gold*.26)
  const ray=g.createLinearGradient(0,0,0,391)
  ray.addColorStop(0,'#ceffffb8');ray.addColorStop(1,'#2ee5ff00')
  for(let i=0;i<8;i++){
   const x=978+rand(i)*191+shift,w=rand(i+974)*55+6
   g.fillStyle=ray;g.globalAlpha=(night?.04:.15)+sin(t*.36+i)*.034
   polygon(g,[[x,0],[x+w,0],[x+w*.6-147,386],[x-194,386]])
   g.fill()
  }
  g.globalAlpha=1
  for(let i=0;i<80;i++){
   const x=660+rand(i)*537+shift,y=rand(i*34)*346
   const fade=sin(t*1.8+i*2.5)
   if(fade<.22)continue
   g.fillStyle='#c4faff';g.globalAlpha=.53*fade
   g.fillRect(snap(x+4*cos(i+t)),snap(y+7*sin(i+t*.83)),step*2,step*2)
  }
  g.restore()
  for(let i=0;i<floating.length;i++)if(!dock(i))floe(g,i,t)
  g.drawImage(art.fore,snap(-55-shift),H-83,W+110,98)
  const shade=darkness(s.minute)
  g.fillStyle='#030b41';g.globalAlpha=.41*shade+s.rain*.08;g.fillRect(0,0,W,H);g.globalAlpha=1
  if(shade>.05){
   g.save();g.globalCompositeOperation='screen'
   shine(g,437,324,142,105,'#ff8629',gold*shade*.72)
   shine(g,920,134,323,320,'#1295cc',shade*.32)
   g.restore()
  }
  g.restore()
 }
 const darkness=m=>1-clamp((m-286)/112)*clamp((1174-m)/116)
 const bodies=[sheet(108,156),sheet(108,156)]
 function draw(g,s,v,pet){
  const person=pet?s.dog:s.p,pose=pet?v.pet:v.player
  const {x,y}=person,z=v.iceAir?.[+pet]||0
  const b=bodies[+pet]
  // Assemble the complete figure at its native resolution. Projecting
  // the parts independently made the boot and jacket seams crawl.
  const depth=v.iceDepth?.[+pet]??y,h=.67+clamp((depth-365)/238)*.10
  b.clearRect(0,0,108,156)
  if(pet)Sprites.dog(b,54,144,pose)
  else Sprites.person(b,54,144,pose)
  b.save();b.globalCompositeOperation='source-atop'
  const shade=darkness(s.minute)
  const warm=smooth(1-hypot(x-437,y-z-(pet?16:47)-324)/180)
  const tint=b.createLinearGradient(0,pet?100:18,0,144)
  tint.addColorStop(0,'#81d9ff21')
  tint.addColorStop(.6,'#102c6719')
  tint.addColorStop(1,'#66d9ff45')
  b.fillStyle=tint;b.fillRect(0,0,108,156)
  b.fillStyle='#081548';b.globalAlpha=.055+.35*shade+.08*(s.rain||0)
  b.fillRect(0,0,108,156)
  if(warm){
   const glow=b.createLinearGradient(20,100,88,100)
   const side=clamp((437-x)/44,-1,1)
   glow.addColorStop(0,'rgba(255,159,61,'+(.17-.13*side)+')')
   glow.addColorStop(1,'rgba(255,159,61,'+(.17+.13*side)+')')
   b.fillStyle=glow;b.globalAlpha=warm;b.fillRect(0,0,108,156)
  }
  b.restore()
  // Every layer pivots at the same physical pixel below the feet.
  g.save();g.translate(snap(x),snap(y));g.imageSmoothingEnabled=true
  shine(g,0,0,pet?14:19,pet?4:6,'#080e34',.74-.017*z)
  g.save()
  // The reflected silhouette belongs to the water, beneath the ice.
  const waterline=x<370||x>1360?410:365
  g.beginPath();g.rect(-38,waterline-y,76,H-70-waterline);g.clip()
  for(let i=1;i<stones.length;i++){
   if(dock(i))continue
   const p=floating[i],w=stones[i][3]
   if(abs(p.x-x)>w*.5+36||p.y<y-39||p.y>y+134)continue
   g.beginPath();g.rect(-38,-14,76,148);g.moveTo(p.x-x+w*.5,p.y-y+6)
   g.ellipse(p.x-x,p.y-y+6,w*.5,w*.27,0,0,TAU);g.clip('evenodd')
  }
  g.translate(0,snap(z)*.75);g.scale(h,-.75*h)
  g.globalAlpha*=.115-.04*shade
  g.drawImage(b.canvas,-54,-144,108,156)
  g.restore()
  g.translate(0,-snap(z));g.scale(h,h)
  g.drawImage(b.canvas,-54,-144,108,156)
  g.restore()
 }
 function actors(g,s,v){
  if(!v.iceAir)position(s,v)
  const dogBehind=s.dog.y<s.p.y
  draw(g,s,v,dogBehind);draw(g,s,v,!dogBehind)
  return true
 }
 const room={
  describe:()=>dock(riding)?'Up enters the tunnel. Tap the next floe to hop.':(riding===3||riding===9?'Drifting. ':'')+'Tap a floe or press a direction to hop.',
  portrait:s=>s.discover.iceStop.on===5&&!move,title:'Glasswater Grotto',art:'icefall',outside:true,width:W,viewY:()=>scroll,
  directArt:true,needs:['icefloes'],arrival:[302,370,'right'],arrive,bounds:[212,310,1512,662],postcard:275,
  traverse,key,touch,landscape,actors
 }
 Discover.add({rooms:{icefall:room},enter,keepsakes})
 return {arrive}
})()
