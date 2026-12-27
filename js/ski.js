/* The long way home. The skis stand at the far end of Bellweather Peak. The run
   goes down past the places the climb came up through, and ends at the lower
   station, where the climb began. ski-hill.js is the hill, ski-ride.js how it feels, ski-scene.js
   how it looks. */
window.Ski=(()=>{
 'use strict'
 const {abs,min,max,round,floor,PI}=Math
 const H=window.SkiHill,{clamp,mix,ease}=H,W=1584,RATE=8
 const ride=SkiRide.make(),a=ride.a
 let S,A,pad=null,ready=false,extent=960,over=0,tape=[],ghost=null,name=null,owed=0,pace=1/60,total=0,count=null,done=null,off=false
 const saved=s=>s.discover.ski
 // A line only fits the hill it was skied on.
 const HILL=round(H.LENGTH),drawn=k=>k?.hill===HILL?k.line:null
 const keep=more=>{S.discover.ski={...S.discover.ski,...more}}
 // ---- his line, small enough to keep, played back beside him next time
 const pack=t=>t.map((q,i)=>{const p=t[i-1]||[0,0];return [q[0]-p[0],q[1]-p[1],q[2],q[3]]}).flat()
 function unpack(l){const out=[];let x=0,y=0;for(let i=0;i+3<l.length;i+=4)out.push([x+=l[i],y+=l[i+1],l[i+2],l[i+3]]);return out}
 function player(l){
  if(!l?.length)return null
  const t=unpack(l)
  return at=>{
   const i=floor(at*RATE),p=t[i],q=t[i+1];if(!p||!q)return null
   const u=at*RATE-i,wrap=abs(q[3]-p[3])>30
   return {x:mix(p[0],q[0],u)*2,y:mix(p[1],q[1],u)*2,angle:mix(p[2],q[2],u)/50,turn:wrap?0:mix(p[3],q[3],u)/10,air:p[3]!==0}
  }
 }
 function begin(s){
  ride.place(40,s.day||1);over=0;tape=[];owed=total=0;pace=1/60;name=null;count={flips:0,bells:0,chain:0,lake:0}
  ghost=player(drawn(saved(s)));SkiScene.fresh();SkiScene.begin(a);SkiScene.follow(0,a,extent,true)
 }
 function enter(s,api,from){
  pad?.remove();pad=null;upright.close();input.reset()
  off=false
  if(s.room!=='ski'){
   SkiSound.stop();ready=false
   if(from==='ski'&&s.room==='station'&&done)show(s,api)
   else if(from==='ski'||from==='crest')SkiScene.drop()
   if(s.room==='crest'){offer(s,api);SkiScene.ask();SkiPlaces.load()}
   return
  }
  done=null
  // He is on them now. The hint about where they stand has had its use.
  api.toast?.('')
  S=s;A=api;begin(s)
  pad=window.MountainPad?.({press:input.press,release:input.release,turn(){}},'Jump. Keep holding to flip.','windward')
  pad?.classList.add('ski');upright.open()
  ready=true;call(H.PLACES[0])
  window.FieldActivities?.start(s,'ski')
 }
 const input=(()=>{
  const keys=new Set()
  const press=()=>ride.hold(),release=()=>ride.release()
  function key(k,e,s){
   if([' ','arrowup','arrowdown','enter',s.keys.up,s.keys.down,s.keys.use].includes(k)){if(!e.repeat){if(!keys.size)press();keys.add(k)}return true}
   return k===s.keys.call||k==='arrowleft'||k==='arrowright'
  }
  window.addEventListener?.('keyup',e=>{const k=e.key.toLowerCase();if(keys.delete(k)&&!keys.size)release()})
  function reset(){keys.clear();a.held=false;pad?.cancelTouches?.()}
  window.addEventListener?.('blur',reset)
  // A mouse on the picture does the same as the key.
  const down=e=>e.pointerType==='mouse'&&!e.button&&S?.room==='ski'&&ready&&!a.done&&e.target?.closest?.('#stage,#skiView')
  window.addEventListener?.('pointerdown',e=>{if(down(e))press()})
  window.addEventListener?.('pointerup',e=>{if(e.pointerType==='mouse'&&!keys.size)release()})
  return {key,reset,press,release}
 })()
 const told={}
 function hint(id,text,ms=4600){
  if(told[id]||saved(S)?.told?.[id])return
  told[id]=true;keep({told:{...saved(S)?.told,[id]:true}});A.toast(text,ms)
 }
 const call=p=>{name={p,t:0}}
 function traverse(s,v,api,dt){
  if(!ready)return true
  S=s;A=api
  if(dt){
   if(over)over+=dt
   // Screens do not hand out frames evenly. Spread the difference, or he shivers.
   owed+=dt;pace=mix(pace,dt,.12);dt=owed>pace*1.6||owed<pace*.4?owed:pace;owed-=dt
   const events=ride.advance(dt)
   if(!a.done&&tape.length<=a.clock*RATE&&tape.length<3200)tape.push([round(a.x/2),round(a.y/2),round(a.angle*50),a.flip||a.roll?min(-1,round((a.turn+a.roll)*10)):a.air?-1:0])
   for(const e of events)happen(e,s)
   if(a.leap===1)count.lake=max(count.lake,a.spun)
   SkiScene.advance(dt,s,a,events);SkiSound.advance(s,a,events)
   if(!a.done)SkiScene.follow(dt,a,extent)
   if(name&&(name.t+=dt)>3.4)name=null
   total+=(a.score-total)*(1-Math.exp(-dt*7))
   notes()
  }
  s.p.x=W/2;s.p.y=420;s.p.dir='right';s.p.seat=null
  Object.assign(s.dog,{room:'ski',x:W/2,y:414,bed:false,couch:false,dir:'right'})
  v.player={t:v.t,jacket:true,alpine:true,boots:true,pose:'stand',dir:'right',calm:s.calm}
  v.pet={t:v.t,pose:'stand',dir:'right'}
  if(over>2.9){over=-1e9;arrive(s,api)}
  return true
 }
 function notes(){
  if(a.clock>1)hint(touch()?'tap':'jump',(touch()?'Tap anywhere':'Press Space')+' to jump. Keep holding to flip.',5200)
  if(H.gusts.some(g=>a.x>g.l-500&&a.x<g.r))hint('gust','Jump here and the wind will carry you.',3800)
  if(H.shelves.some(g=>a.x>g.l&&a.x<g.r)&&!a.on)hint('high','There is a line up there. Jump from the lip to reach it.',4200)
 }
 function happen(e,s){
  if(e.type==='place')call(e.place)
  if(e.type==='flip')count.flips++
  if(e.type==='bell')count.bells++
  if(e.type==='bank')count.chain=max(count.chain,e.links)
  if(e.type==='done')over=.001
 }
 function arrive(s,api){
  const old=saved(s)||{},best={...old.best},gained=[]
  for(const p of H.PLACES){const n=a.places[p.id]||0;if(n>(best[p.id]||0)){if(best[p.id])gained.push(p.id);best[p.id]=n}}
  const photo=a.photo&&{...a.photo,spun:count.lake},line=pack(tape),record=a.score>=(old.top||0)||!drawn(old)
  const run={score:a.score,places:{...a.places},line,old:drawn(old),best:old.best||{},top:old.top||0,record:!!old.top&&a.score>=old.top,gained,photo,count}
  keep({runs:(old.runs||0)+1,best,top:max(old.top||0,a.score),line:record?line:old.line,hill:HILL,photo,day:s.day,minute:s.minute,first:old.first||{day:s.day,minute:s.minute}})
  if(!old.runs)Journal.remember?.(s,'skiRun','We skied down from the top of Bellweather. He kept jumping out to run beside me, and he never once wanted to stop.')
  api.save();done=run;hush(true);api.through('station',...FOOT)
 }
 /* Whoever is still tapping for one more jump would board the car with it, or
    press straight through the result. Nothing counts until that has been up a
    moment. */
 const TAPS=['keydown','pointerdown','mousedown','touchstart','touchend','click']
 let deaf=false,wake=0
 const swallow=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
 function hush(on){
  clearTimeout(wake);if(on)wake=setTimeout(hush,9000,false)
  if(on===deaf)return
  deaf=on;for(const t of TAPS)window[on?'addEventListener':'removeEventListener']?.(t,swallow,{capture:true,passive:false})
 }
 // He steps out of his skis beside the car. The run is read out there.
 const FOOT=[600,424,'right']
 function show(s,api){
  const run=done;done=null
  const wait=()=>{
   if(s.room!=='station'){hush(false);SkiScene.drop();return}
   if(document.querySelector('#modal[open]')){setTimeout(wait,400);return}
   SkiCard.open(s,api,run,again=>{if(again)setTimeout(()=>api.go('ski'),0);else SkiScene.drop()})
   clearTimeout(wake);wake=setTimeout(hush,800,false)
  }
  setTimeout(wait,s.calm?200:900)
 }
 // Said once, up where he can't see them from the path.
 function offer(s,api){
  if(saved(s)?.runs||saved(s)?.told?.skis)return
  setTimeout(()=>{
   if(s.room!=='crest'||document.querySelector('#modal[open]')||saved(s)?.told?.skis)return
   s.discover.ski={...saved(s),told:{...saved(s)?.told,skis:true}};api.toast('My skis are at the far end, past the cairn.',4600)
  },4200)
 }
 // ---- what the room looks like
 /* Held upright, a phone gets a picture of its own that fills the screen. The
    house's canvas is far too wide for that, so this one lies over it. */
 const upright=(()=>{
  let c=null,g=null,watch=null,w=0,h=0
  const tall=typeof matchMedia==='function'?matchMedia('(max-aspect-ratio:1/1)'):null
  function size(){
   const b=c.parentNode;if(!b?.clientWidth)return
   const r=b.clientHeight/b.clientWidth;w=round(clamp(900/r,420,760));h=round(w*r)
   const x=round(w*4/3),y=round(h*4/3);if(c.width!==x||c.height!==y){c.width=x;c.height=y}
  }
  function open(){
   const game=document.querySelector?.('#game');if(c||!game?.append)return
   c=document.createElement('canvas');c.id='skiView';c.setAttribute('aria-hidden','true');g=c.getContext('2d');game.append(c)
   if(typeof ResizeObserver==='function'){watch=new ResizeObserver(size);watch.observe(game)}
   size()
  }
  function close(){watch?.disconnect();if(c){c.width=0;c.remove()}c=g=watch=null}
  return {open,close,get g(){if(!c||!tall?.matches||!w)return null;return g},get w(){return w},get h(){return h}}
 })()
 let across=960
 function viewX(width){across=width;const u=upright.g;extent=u?upright.w:width;SkiScene.view(u?upright.h:540,!u&&touch());return (W-width)/2}
 const left=()=>SceneRaster.snap((W-across)/2)
 // Draws in whichever picture is showing
 function onto(g,fn){
  const u=upright.g
  if(u){u.setTransform(4/3,0,0,4/3,0,0);u.save();fn(u);u.restore()}
  else{g.save();g.translate(left(),0);g.beginPath();g.rect(0,0,extent,540);g.clip();fn(g);g.restore()}
 }
 function landscape(g,art,s,v){
  if(!ready){S=s;begin(s);ready=true}
  onto(g,g=>{SkiScene.paint(g,s,a,extent,v.t,ghost);SkiScene.finish(g,s,a,extent,v.t)})
 }
 let coarse=null
 const touch=()=>coarse??=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
 // Snow, sun and pink cloud all pass behind these, so ink every side of them.
 const text=(g,t,x,y,size,c='#fff6dc',w=600)=>PanelType.inked(g,t,x,y,size,c,'#161a3c',w)
 function actors(g,s){onto(g,g=>figures(g,s));return true}
 function figures(g,s){
  const mid=extent/2,c=a.chain,low=!upright.g&&touch(),y=low?44:touch()?78:56
  g.textAlign='center';g.textBaseline='middle'
  text(g,round(total).toLocaleString('en'),mid,y-3,29)
  if(c.points){
   const pop=clamp(1-(SkiRide.REST-c.left)*5),n=c.links>1?c.points.toLocaleString('en')+' × '+min(c.links,SkiRide.MOST):'+'+c.points
   text(g,n,mid,y+29-3*pop,22,c.links>5?'#ff9a3c':'#ffc23d')
   const w=90,u=a.air||a.rope?1:clamp(c.left/SkiRide.REST);g.fillStyle='#161a3c';g.fillRect(mid-w/2-1.5,y+45,w+3,6);g.fillStyle='#ffc94f';g.fillRect(mid-w/2,y+46.5,w*u,3)
  }
  if(name){
   const k=ease(name.t*2.6)*ease((3.4-name.t)*2),b=saved(s)?.best?.[name.p.id];g.globalAlpha=k
   const at=low?138:186
   text(g,name.p.name,mid,at,extent<700?25:32,'#fff6dc',extent*.86)
   text(g,b?'Best '+b.toLocaleString('en'):name.p===H.PLACES[0]?a.snow.name:H.altitude(name.p.x).toLocaleString('en',{maximumFractionDigits:0})+' m',mid,at+30,16,'#ffd489',extent*.8);g.globalAlpha=1
  }
 }
 const room={title:'The way down',climb:true,steady:true,art:'bluepeaks',directArt:true,refineForeground:true,outside:true,width:W,height:540,
  needs:['bluepeaks'],prepare:()=>SkiPlaces.load().then(SkiScene.open),arrival:[W/2,420,'right'],bounds:[14,200,W-14,540],
  trail:{point:()=>({x:W/2,y:420}),contains:()=>true,route:(p,q)=>[q],cross:()=>[420,10],pace:()=>1},
  describe:()=>H.place(a.x).name,key:input.key,resetInput:input.reset,traverse,viewX,viewpoint:()=>false,touch:()=>true,landscape,actors}
 // ---- the two ends
 const SKIS=[1478,452]
 function items(s,put){
  if(s.room==='crest')put('skiDown','Ski down to the forest',SKIS[0]-34,322,1620-SKIS[0]+34,175,SKIS[0]-52,452,'right')
  if(s.room==='station'&&saved(s)?.runs&&Upperline.running(s))put('skiUp','Back up with the skis',RACK-26,306,52,130,RACK+34,428,'left')
 }
 const RACK=538
 // Skis on, and off the end of the mountain
 function set(s,api){if(!off)api.fx('cloth',.5);off=true;if(s.calm)api.go('ski');else{s.p.dir='right';api.through('ski',...room.arrival)}}
 function edge(s,api,dx){if(s.room!=='crest'||dx<.6||s.p.x<1552)return false;set(s,api);return true}
 function use(id,s,api){
  if(id==='skiDown'){set(s,api);return true}
  if(id==='skiUp'){up(s,api);return true}
 }
 // The view from the car is painted from two more pictures.
 const lift=()=>Promise.all(['inlet-sky','deck'].map(n=>Scene.load(n)))
 async function up(s,api){
  const room=s.room
  try{await lift()}catch{api.go('station',632,424,'left');return}
  if(s.room!==room)return
  Upperline.ride(s,api,'crest')
 }
 function pair(g,x,y,lean,snow=true){
  // Stood up in the snow, tips together, poles over them
  const l=(w,c,...p)=>{g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  g.save();g.translate(x,y);g.rotate(lean)
  g.fillStyle='#23356a55';g.beginPath();g.ellipse(14,2,26,5,0,0,PI*2);g.fill()
  for(const q of [1,-1]){
   const top=q*2,foot=q*11
   l(9,'#1d1420',foot,0,top,-112,top+q*5,-120);l(6.2,'#c06a2c',foot,-1,top,-112,top+q*4,-119);l(2,'#ffc169',foot-2,-2,top-2,-110);l(1.8,'#a5371f',foot+1,-10,top+1,-104)
   g.fillStyle='#1d1420';g.fillRect(mix(foot,top,.42)-6,-54,12,8);g.fillStyle='#8d4827';g.fillRect(mix(foot,top,.42)-4.5,-52.5,9,5)
  }
  for(const q of [1,-1]){l(3.6,'#1d1420',q*22,-1,-q*9,-98);l(1.7,'#cbd5e8',q*22,-1,-q*9,-98);l(5.6,'#1d1420',-q*6.6,-90,-q*9.4,-100);l(3.6,'#a5371f',-q*6.6,-90,-q*9.4,-100)}
  g.restore()
  // Snow kicked up around the tails, lit along the top like the drifts
  if(!snow)return
  const at=SceneRaster.snap
  for(const [u,v,w,c] of [[-9,-3,12,'#eef1ff'],[7.5,-3,9,'#eef1ff'],[-15,-1.5,34.5,'#e3e8fc'],[-18,0,40.5,'#cdd8f6'],[-21,1.5,40.5,'#b6c8ef'],[-16.5,3,33,'#a3b9e8'],[-9,4.5,16.5,'#a3b9e8']]){g.fillStyle=c;g.fillRect(at(x)+u,at(y)+v,w,1.5)}
 }
 // The same flag that stands beside the run
 function flag(g,x,y,s){const t=s.calm?0:performance.now()/1000;g.save();g.translate(x,y);g.scale(1.5,1.5);SkiScene.flag(g,0,0,t);g.restore()}
 // Both are painted by day. The peak never dims what stands on it, and
 // the station only does so until dark.
 function under(g,s,v,t,night){
  if(s.room==='crest')WeatherArt.settle(g,s,false,g=>{flag(g,SKIS[0]+44,SKIS[1]-6,s);if(!off)pair(g,SKIS[0],SKIS[1],-.03)},[SKIS[0]-40,SKIS[1]-160,190,180])
  if(s.room==='station'&&saved(s)?.runs){
   const rack=g=>pair(g,RACK,424,.05,false)
   night?WeatherArt.settle(g,s,false,rack,[RACK-40,270,90,170]):rack(g)
  }
 }
 Discover.add({rooms:{ski:room},enter,items,use,edge,under,keepsakes:s=>SkiCard.keepsakes(s)})
 return {a,ride,begin,drawn,pack,unpack,get extent(){return extent}}
})()
