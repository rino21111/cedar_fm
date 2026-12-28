/* The little kettle on the east beach. Grate coordinates stay in the
   same units on touch screens. The hot center cooks both thick and thin
   fish faster, but it is easier to get an even crust at the edges. */
(()=>{
 'use strict'
 const {min,max,sin,cos,PI,abs,round}=Math
 const clamp=(x,a=0,b=1)=>max(a,min(x,b))
 function oval(g,x,y,w,h,color){
  g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fillStyle=color;g.fill()
 }
 function glow(g,x,y,r,color){
  const c=g.createRadialGradient(x,y,0,x,y,r)
  c.addColorStop(0,color);c.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)
 }
 // Build the enamel at the grill's pixel scale. Fix small blemishes,
 // highlights and crumbs in place even while the steam is moving.
 const dishes=[]
 function plate(g,maple){
  const i=Number(!!maple)
  g.drawImage(dishes[i]??=enamel(!!maple),-188,-102)
 }
 function enamel(maple){
  const tile=document.createElement('canvas')
  tile.width=376;tile.height=214
  const g=tile.getContext('2d')
  g.translate(188,102)
  let seed=53
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const fleck=(x,y,w,h,color)=>{
   g.fillStyle=color;g.fillRect(round(x),round(y),w,h)
  }
  function wash(...tones){
   const gradient=g.createLinearGradient(-150,-35,139,46)
   tones.forEach((tone,i)=>gradient.addColorStop(i/(tones.length-1),tone))
   return gradient
  }
  const iron=wash('#301920','#69565b','#35202a','#291522')
  const blue=wash('#244356','#488797','#1f4f63','#396a76','#172d49')
  const lip=wash('#ffc788','#fff8d0','#ffdb9c','#d67636','#ffbd69')
  const milk=wash('#dcaa72','#ffdfad','#fff4d6','#e2ac73','#b57e56')
  const cream=wash('#b88360','#d0a47b','#e2be8f','#fae4bd','#fdd998')

  oval(g,9,24,174,86,'#27122050')
  oval(g,4,16,171,86,'#33183277')
  for(const [a,b,y,color] of [
   [170,88,10,iron],[169,86,10,'#885243'],[170,87,7,'#663a34'],
   [173,91,1,iron],[172,90,0,blue],[169,88,0,lip],[168,87,0,milk],
   [163,84,-1,blue],[160,82,-1,milk],[155,79,-1,'#aa6444'],
   [154,78,-1,milk],[149,75,-1,'#ad765b'],[148,75,0,cream],
   [142,72,2,'#7b372123'],[139,70,4,cream],[136,68,6,cream]
  ])oval(g,0,y,a,b,color)
  // Surface grain catches the light on one side of the rolled lip.
  for(let i=0;i<2270;i++){
   const x=rand()*338-169,y=rand()*172-86
   if(x*x/28561+y*y/7396>1)continue
   fleck(x,y,rand()<.8?1:2,1,i%3?'#6e331b14':'#fff2c236')
  }
  for(let i=0;i<345;i++){
   const a=rand()*PI*2,r=rand()<.48?1:.951
   if(cos(a-1.3)<.46&&cos(a+2.3)<.78)continue
   fleck(cos(a)*r*171,sin(a)*r*89-1,1+round(rand()*3),1,'#fffad7af')
  }
  for(let i=0;i<61;i++){
   const x=rand()*208-104,y=sin(i)*29+rand()*12
   fleck(x,y,1+round(rand()),1,i%3?'#90481da6':'#fff5d9')
   if(i%6===0)fleck(x+1,y+1,2,1,'#482020ad')
  }
  if(maple){
   // Fanned watermelon radish, shiso leaves and toasted sesame.
   for(const d of [-1,1]){
    g.save();g.translate(d*75,d*40);g.rotate(d===1?-.16:PI-.16)
    for(const a of [-.26,.26]){
     g.save();g.rotate(a)
     oval(g,9,2,34,11,'#58361fa9');oval(g,10,0,32,10,'#435732')
     oval(g,10,-2,30,8,'#67923d')
     g.fillStyle='#bbc464';g.fillRect(-15,-2,56,1)
     for(let i=-4;i<24;i+=6)for(const j of [-1,1]){
      g.save();g.translate(i,-1);g.rotate(.65*j);g.fillRect(0,0,10,1);g.restore()
     }
     g.restore()
    }
    for(const [x,y] of [[-24,-1],[-11,4],[2,8]]){
     oval(g,x,y+2,16,11,'#ac5837')
     oval(g,x,y,16,11,'#fff8cf')
     oval(g,x,y,14,10,'#ff9d93')
     oval(g,x,y,11,8,'#d54150')
     for(let i=0;i<9;i++)oval(g,x+cos(i*PI*2/9)*9,y+sin(i*PI*2/9)*6,1,1,'#ff9a85')
     oval(g,x-2,y,5,3,'#fa7170')
     for(let j=0;j<65;j++){
      const a=rand()*PI*2,t=rand()
      fleck(x+12*cos(a)*t,y+7*sin(a)*t,1,1,j%2?'#8a163580':'#ffe5929b')
     }
    }
    g.restore()
   }
   for(let j=0;j<19;j++)oval(g,cos(j*37)*115,sin(j*37)*61,2,1,j%3?'#c68649':'#4f3129')
   return tile
  }
  for(const [x,y,angle,k] of [[-90,-36,-.4,.92],[-72,-41,.22,1],[95,39,.26,.89]]){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k*.69)
   oval(g,2,6,26,25,'#45201e67')
   for(const [r,b,c] of [[27,4,'#5a261a'],[26,4,'#94542b'],[26,2,'#e98c21'],[25,0,'#febb20'],[22,-1,'#fff9c4'],[19,-1,'#f6c94b']])oval(g,0,b,r,r,c)
   for(let i=0;i<9;i++){
    g.rotate(PI*2/9)
    g.fillStyle='#fff7bd';g.fillRect(-1,0,1.6,20)
    for(let j=0;j<22;j++){
     const t=rand()*14+4,a=rand()*.49+.08
     fleck(sin(a)*t,cos(a)*t,1,j%3?2:1,j%3?'#e17e0e8c':'#ffffb8cb')
    }
    fleck(1,24,3,1,'#99441899')
    fleck(5,21,3,1,'#fff49bad')
   }
   oval(g,0,0,3,3,'#fff8b7');g.restore()
  }
  for(const [x,y,d] of [[-86,-24,-1],[94,29,1],[76,39,-1]]){
   g.save();g.translate(x,y);g.scale(d,1);g.rotate(-.27)
   oval(g,23,4,21,6,'#6e31214c')
   g.fillStyle='#536633';g.fillRect(0,-1,47,2)
   for(let i=1;i<=7;i++)for(const s of [-1,1]){
    g.save();g.translate(5*i,0);g.rotate(s*(.53+rand()*.48))
    oval(g,7,0,9,2.5,'#2a321e')
    oval(g,9,-1,8,2.3,i%3?'#506432':'#77872e')
    fleck(6,-2,9,1,'#b9c45e')
    for(let j=0;j<6;j++)fleck(6+rand()*11,rand()*3-2,1,1,j%2?'#303716':'#cbcb67')
    g.restore()
   }
   g.restore()
  }
  return tile
 }
 function shoreline(w,h,sky,refined,served){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h
  const c=tile.getContext('2d'),img=Scene.art('lake')
  // At serving time look down toward the dry bank. The top of the
  // picnic cloth is 134 px above the plate, just below the wet sand.
  const depth=served?min(302,148*h/(.54*h+140)):302
  const sw=min(593,depth*w/h),sh=sw*h/w
  const sx=(650-sw/2)*img.width/960,sy=(538-sh)*img.height/540
  c.drawImage(SceneRaster.prepare(img,w,h,[sx,sy,sw*img.width/960,sh*img.height/540]),0,0)
  const night=sky.minute<325||sky.minute>=1110
  WeatherArt.grade(c,0,0,w,h,sky)
  // Hold the beach back a little behind the hot iron.
  c.fillStyle=night?'#06133370':'#51233735'
  c.fillRect(0,0,w,h)
  const vignette=c.createLinearGradient(0,0,0,h)
  vignette.addColorStop(0,'#0710208c');vignette.addColorStop(.3,'#0f132000')
  vignette.addColorStop(.7,'#180b1000');vignette.addColorStop(1,'#1c1015b8')
  c.fillStyle=vignette;c.fillRect(0,0,w,h)
  const edge=refined&&LakeSports.strand(sky,w,h,650-sw/2,538-sh,sw,sh)
  return {tile,edge,night,served}
 }
 // A tucked corner and a pair of woven selvages on the dish cloth.
 let picnic
 function placeSetting(g){
  if(!picnic){
   picnic=document.createElement('canvas');picnic.width=444;picnic.height=282
   const c=picnic.getContext('2d'),{box,line,dot,oval,noise}=SceneRaster.pens(c)
   const shape=SceneRaster.shape(c)(222,140)
   shape('#30162852',-204,-97,188,-125,215,101,-176,139,-197,119)
   shape('#622436',-208,-106,192,-134,211,101,-175,134,-191,117)
   shape('#ffdeb1',-207,-107,191,-134,210,98,-176,129,-190,116)
   c.translate(222,140)
   for(let j=-120;j<=115;j++){
    const start=j>93?round(1.17*(j-93)):0
    const a=round(j*.081)
    for(let i=-199+start;i<=199;i++){
     const x=i+a,y=j-round(i*.076)
     const check=Number((i+194&31)<16)+Number((j+112&31)<16)
     box(x,y,1,1,['#ffdaa3','#d36e53','#a53c3d'][check])
     if(j%4===0||i%7===0)dot(x,y,'#ffe7b122')
    }
    for(const k of [-1,1]){
     if(k===-1&&start>0)continue
     const x=k*192+a,y=j-k*15
     box(x-2,y,4,1,'#993339');box(x+2,y,1,1,'#ffddab')
     if(j%3===0)dot(x-4*k,y,'#ffdda7')
    }
   }
   for(const k of [-1,1]){
    line(-188+k*9,111*k+14,197+k*9,111*k-15,'#9e3840',2)
    line(-189+k*9,108*k+14,197+k*9,108*k-15,'#ffdeae')
   }
   for(let i=0;i<800;i++)dot(noise(i)*354-177,noise(i+1)*201-101,i%2?'#69283638':'#fff0b543',3)
   c.translate(-222,-140)
   shape('#6b1f33ad',-194,100,-163,98,-175,130)
   shape('#eda078',-190,102,-168,101,-175,128)
   c.translate(222,140)
   line(-188,103,-169,102,'#ffdeb2')
   oval(4,9,177,91,'#39162e55')
  }
  g.drawImage(picnic,-222,-140)
 }
 // Slotted fish turner. The thin blade slides under the fish during
 // lift, then clears the grate as the other face settles.
 function turner(g,x,y,w,progress,lift){
  const reach=clamp(min(progress,1-progress)/.16)
  g.save()
  g.translate(round(x+165*(1-reach)),round(y-41*lift-6+152*(1-reach)))
  g.rotate(-.46+.22*lift)
  g.globalAlpha=reach
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
  const half=round(min(43,w*.27))
  // The shaft reaches out of frame, even in portrait. Keep its pivot
  // on the trailing edge as the blade inclines for the toss.
  const depth=43-lift*19
  g.save();g.translate(0,depth-4);g.rotate(-.34-.15*lift)
  box(-4,0,9,60,'#291e24')
  box(-2,1,5,58,'#8d7981')
  box(-2,1,2,48,'#ffe1b9')
  box(-8,49,17,450,'#30191c')
  box(-6,51,13,450,'#783218')
  box(-5,51,10,450,'#a75723')
  box(-5,52,3,450,'#e69950')
  for(let i=0;i<19;i++)box(i%9-4,63+i*21,1,16+i%4,i%2?'#86321599':'#ffd68859')
  for(const y of [61,128]){box(-2,y,5,6,'#56221e');box(-2,y,4,4,'#ffda99')}
  g.restore()
  for(const yy of [0,depth-6]){
   box(-half,yy,half*2,8,'#382430')
   box(-half+1,yy,half*2-2,5,'#bcafb0')
   box(-half+1,yy,half*2-2,2,'#fff2d2')
  }
  for(let i=0;i<6;i++){
   const xx=-half+(2*half-8)*i/5
   box(xx,4,8,depth-8,'#352535');box(xx+1,4,6,depth-9,'#a49292');box(xx+2,4,2,depth-10,'#ffe1b2')
  }
  g.restore()
 }
 // Carry the actual plate. Until the walk ends it still belongs to the
 // grill, so turning back or reloading en route can't cost a fish.
 window.ShoreMeal={
  seat(book,fish){
   if(!fish?.plated||fish!==book.keeper||book.shore)return false
   book.shore=fish
   book.keeper=null
   return true
  },
  bite(book,fish){
   if(!fish||book.shore!==fish)return
   fish.bites=(fish.bites||0)+1
   if(fish.bites===3)delete book.shore
  },
  draw(g,fish,x,y,night=false){
   g.save();g.translate(x,y)
   g.imageSmoothingEnabled=false
   oval(g,0,3,19,5,'#30161b73')
   // Compress the same enamel dish and garnish seen from above at the grill.
   g.save();g.scale(.119,.065);plate(g,fish.cook.toast);g.restore()
   const bites=fish.bites||0
   if(bites<3){
    g.save()
    if(bites){
     const edge=bites===1?-6:5
     g.beginPath();g.moveTo(17,-10)
     for(let j=-10;j<=9;j++)g.lineTo(edge+(j+10)%3,j)
     g.lineTo(17,9);g.clip()
    }
    g.scale(1,.64)
    CookFish.draw(g,fish,0,-3,31)
    g.restore()
   }
   if(night)oval(g,0,0,21,7,'#111b46a3')
   g.restore()
  }
 }
 window.openGrill=function(host,book,api){
  const refined=api.state.beachArt==='refined'
  const fish=book.keeper
  const canSmoke=['lake','rainbow','lantern','brook'].includes(fish?.id)
  const cut=CookFish.cut(fish)
  const cook=fish&&GrillHeat.prepare(fish)
  const seconds=fish&&GrillHeat.thickness(fish)
  const wide=fish?CookFish.span(fish):0
  const deep=CookFish.deep(fish?.id)
  const travel=deep||cut==='steak'?28:cut?34:43
  let phase=!fish?'empty':fish.plated?'served':cook.started?'paused':'ready'
  let frame,last,closed=false,drag=null,flight=0,t=0,nextSound=0,hintUntil=0,sky=api.sky()
  let w,h,cx,cy,bg,contact,settle=0,steam=0,platedAt=-Infinity
  host.innerHTML=`<div class="gr-shore">
   <canvas tabindex="0" aria-label="Shore grill. Tap the fish to turn it. Drag to move it over the coals. Space turns, arrows move, Enter plates."></canvas>
   <div class="gr-name"></div>
   <div class="gr-foot"><p role="status"></p><div><button class="gr-main"></button><button class="gr-maple" hidden aria-keyshortcuts="M" title="Maple miso (M)">Maple miso</button>${canSmoke?'<button class="gr-smoke" hidden aria-keyshortcuts="S" title="Alder smoke (S)">Alder smoke</button>':''}<button class="gr-serve" hidden>Plate it</button></div></div>
  </div>`
  const el=q=>host.querySelector(q),stage=el('.gr-shore'),canvas=el('canvas'),g=canvas.getContext('2d')
  const main=el('.gr-main'),serve=el('.gr-serve'),tip=el('p')
  const title=el('.gr-name'),maple=el('.gr-maple')
  const smoker=el('.gr-smoke')
  const name=fish?fish.name+(cut?' '+cut:'')+' · '+fish.cm.toFixed(1)+'\u00a0cm':'Shore grill'
  function hint(msg,seconds=0){tip.textContent=msg;hintUntil=seconds?t+seconds:0}
  function controls(){
   const cooking=phase==='cooking',served=phase==='served'
   const seasoning=cook?.toast?'Maple miso':cook?.alder?'Alder smoke':'Lemon dill'
   title.textContent=name+(cook?.started?' · '+seasoning:'')
   main.textContent=({empty:'Go fishing',ready:'Lemon dill',paused:'Resume',cooking:'Flip',served:'Eat by the water'})[phase]
   maple.hidden=phase!=='ready'
   if(smoker)smoker.hidden=phase!=='ready'
   serve.hidden=!cooking&&!served
   serve.textContent=served?'Pack for the deck':'Plate it'
   serve.setAttribute('aria-keyshortcuts',served?'P':'Enter')
   if(phase==='empty')hint('Keep a catch to grill it here.')
   if(phase==='paused')hint('The coals can wait.')
   if(phase==='ready')hint('Choose a seasoning to start.')
   if(cooking)hint(handWords('Tap to flip. Drag between hot coals and the cooler rim.','Space to flip. Arrows slide it between hot coals and the cooler rim.'),5)
   if(served)hint(GrillHeat.taste(fish))
  }
  function save(){api.save()}
  function flip(){
   if(phase!=='cooking'||flight||drag)return
   cook.side=1-cook.side
   flight=api.reduced?0:.44
   api.fx('turn',.67);hint('')
   save()
  }
  function act(){
   if(closed)return
   if(phase==='empty'){api.toRod();return}
   if(phase==='served'){
    if(book.shore){hint('There’s still a plate on the beach chair.');return}
    api.toChair(fish)
    return
   }
   if(phase==='cooking'){flip();return}
   phase='cooking';cook.started=true
   controls();api.fx('peel',.57);save()
   canvas.focus({preventScroll:true})
  }
  function takeOff(){
   if(phase!=='cooking'||flight||closed)return
   GrillHeat.finish(cook)
   if(cook.covered){steam=1;api.fx('sizzle',.42)}
   phase='served';drag=null;platedAt=t
   const entry=book.best?.[fish.id]
   if(entry)entry.grilled=(entry.grilled||0)+1
   fish.plated=true
   if(cook.savedSmoke) cook.firstTin=window.Pantry?.keep(api.state,'trout',api)
   api.fx('peel',.82);save();controls()
  }
  function position(x,y){
   const m=max(1,Math.hypot(x,y))
   cook.x=x/m;cook.y=y/m
  }
  const dx=()=>cook.x*(145-wide*.5),dy=()=>cook.y*travel
  const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w-cx,(e.clientY-r.top)/r.height*h-cy]}
  canvas.onpointerdown=e=>{
   if(!fish||drag||flight||!e.isPrimary||e.button!==0||phase==='ready')return
   const [x,y]=point(e)
   const hit=phase==='served'?Math.hypot(x/150,y/74)<=1:Math.hypot((x-dx())/(wide*.58),(y-dy())/55)<=1
   if(!hit)return
   drag={id:e.pointerId,x,y,u:dx(),v:dy(),moved:false,left:e.clientX,top:e.clientY}
   canvas.setPointerCapture(e.pointerId)
  }
  // Measure a tap in screen pixels. Swiping across a paused or plated
  // fish should never resume the fire or eat the meal on release.
  function track(e){
   if(!drag||drag.id!==e.pointerId)return
   if(Math.hypot(e.clientX-drag.left,e.clientY-drag.top)>(e.pointerType==='touch'?8:4))drag.moved=true
   if(!drag.moved||phase!=='cooking')return
   const [x,y]=point(e)
   position((drag.u+x-drag.x)/(145-wide*.5),(drag.v+y-drag.y)/travel)
  }
  canvas.onpointermove=track
  canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   track(e)
   const moved=drag.moved;drag=null
   if(!moved)act()
   else if(phase==='cooking')save()
  }
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  function alder(){
   if(!canSmoke||phase!=='ready'||closed)return
   cook.alder=[0,0];api.fx('cloth',.38);act()
   canvas.focus({preventScroll:true})
  }
  function miso(){
   if(phase!=='ready'||closed)return
   cook.toast=[0,0];api.fx('water',.32);act()
   canvas.focus({preventScroll:true})
  }
  function pack(){
   if(phase!=='served'||closed)return
   if(api.state.discover.takeHome){
    hint('There’s still fish on the deck table. I’ll finish that first.')
    return
   }
   book.keeper=null
   api.state.discover.takeHome={id:fish.id,name:fish.name,cm:fish.cm,cook:fish.cook,...(fish.live&&{live:fish.live})}
   api.fx('cloth',.76);save();api.close()
   api.toast('My fish is on the long table on the deck.')
  }
  // The buttons change role on plating. Don't accept the second half
  // of a double tap as a new decision to eat or pack the result.
  api.bindTap(main,()=>{if(t-platedAt>.26)act()})
  api.bindTap(serve,()=>{if(t-platedAt>.26)phase==='served'?pack():takeOff()})
  // Mouse clicks mustn't steal the next Space or Enter from the grill.
  // Tab focus and ordinary keyboard button activation remain available.
  for(const button of [main,serve])button.onmousedown=e=>e.preventDefault()
  api.bindTap(maple,miso)
  if(smoker)api.bindTap(smoker,alder)
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='tab'||k==='escape')return false
   if(e.target?.tagName==='BUTTON'&&[' ','enter'].includes(k))return !!e.repeat
   if(k.startsWith('arrow')&&phase==='cooking'){
    position(cook.x+(k==='arrowright'?.23:k==='arrowleft'?-.23:0),cook.y+(k==='arrowdown'?.23:k==='arrowup'?-.23:0))
   }else if(!e.repeat){
    if(k==='p'&&phase==='served')pack()
    else if(k==='m'&&phase==='ready')miso()
    else if(k==='s'&&phase==='ready')alder()
    else if(k==='enter'&&phase==='cooking')takeOff()
    else if(k===' '||k==='enter'||k==='f')act()
   }
   return true
  }
  function resize(){
   const r=stage.getBoundingClientRect()
   const ratio=clamp(r.width/max(1,r.height),.36,2.8)
   const height=max(365,round(438/ratio)),width=round(height*ratio)
   if(w===width&&h===height)return
   drag=null
   h=canvas.height=height;w=canvas.width=width
   cx=round(w/2);cy=round(h*.46)
   bg=null;g.imageSmoothingEnabled=false
  }
  // Close up, supper keeps more of its color in the rain than the beach does.
  const evening=(g,draw)=>WeatherArt.settle(g,{minute:sky.minute,rain:(sky.rain||0)*.65},false,draw)
  // Ease the kettle grill into its night colours through dusk. Its coals
  // stay lit, so it can't just be darkened.
  let ember
  function iron(...args){
   const dusk=WeatherArt.hour(sky).night
   if(dusk<.98)Coals.closeup(g,...args,false)
   if(dusk<.02)return
   ember??=document.createElement('canvas').getContext('2d')
   if(ember.canvas.width!==w||ember.canvas.height!==h){ember.canvas.width=w;ember.canvas.height=h}
   ember.setTransform(1,0,0,1,0,0);ember.clearRect(0,0,w,h)
   ember.setTransform(1,0,0,1,cx,cy);ember.imageSmoothingEnabled=false
   Coals.closeup(ember,...args,true)
   g.save();g.globalAlpha=dusk<.98?dusk:1;g.drawImage(ember.canvas,-cx,-cy);g.restore()
  }
  // After dark the catch is lit by what it cooks over: warm at the belly,
  // cool along the back. By day it keeps its own colours.
  let glowing,raw
  function overCoals(g,food){
   const dusk=WeatherArt.hour(sky).night
   if(dusk<.02){food(g);return}
   if(!glowing){
    const layer=()=>{
     const c=document.createElement('canvas');c.width=320;c.height=220
     return c.getContext('2d')
    }
    raw=layer();glowing=layer()
   }
   raw.setTransform(1,0,0,1,0,0);raw.clearRect(0,0,320,220);raw.translate(160,110)
   food(raw)
   const c=glowing
   c.globalCompositeOperation='copy';c.drawImage(raw.canvas,0,0)
   const deep=wide*(cut==='steak'?.3:.2),light=c.createLinearGradient(0,110-deep,0,110+deep)
   light.addColorStop(0,'#9e93ae');light.addColorStop(.55,'#dcab93');light.addColorStop(1,'#ffc085')
   c.globalCompositeOperation='multiply';c.globalAlpha=dusk
   c.fillStyle=light;c.fillRect(0,0,320,220)
   c.globalAlpha=1;c.globalCompositeOperation='destination-in'
   c.drawImage(raw.canvas,0,0)
   g.drawImage(c.canvas,-160,-110)
  }
  function draw(dt){
   t+=dt
   if(hintUntil&&t>hintUntil)hint('')
   const hot=phase==='cooking',done=phase==='served'
   const heat=fish?GrillHeat.intensity(cook):0
   settle=max(0,settle-dt)
   if(hot){
    const air=min(flight,dt)
    if(air){
     GrillHeat.advance(cook,seconds,air,true)
     flight-=air
     if(!flight){settle=.22;api.fx('sizzle',.59+.3*heat);nextSound=t+.84}
    }
    GrillHeat.advance(cook,seconds,dt-air)
    if(!flight&&t>=nextSound){
     const dry=clamp(cook.skin[cook.side]/1.32)
     api.fx('sizzle',(.28+.68*heat)*(1-.47*dry))
     api.fx('oven',.31+.09*heat)
     nextSound=t+1.57-.63*heat+.34*dry
    }
   }
   steam=max(0,steam-dt*.64)
   if(bg?.served!==done)bg=shoreline(w,h,sky,refined,done)
   g.drawImage(bg.tile,0,0)
   const now=api.reduced?0:t
   if(refined&&!api.reduced)LakeSports.swash(g,bg.edge,now,bg.night)
   if(!done||refined)for(let i=0;i<46;i++){
    const x=round(w*(i*.381966%1)+sin(now*.5+i)*6),y=round(h*((i*17)%46)/151)
    if(refined&&(x<0||x>=w||y>=bg.edge.shore[x]-5))continue
    g.globalAlpha=(.19+.17*sin(i+now*1.7))*(sky.minute>=1110||sky.minute<325?.45:1)
    g.fillStyle='#ffffef';g.fillRect(x,y,3+i%9,1)
   }
   g.globalAlpha=1;g.save();g.translate(cx,cy)
   if(done){
    if(bg.night)glow(g,-75,64,269,'#fe812242')
    // The table is laid in the same light as the sand around it.
    evening(g,c=>{if(refined)placeSetting(c);plate(c,cook.toast)})
   }
   else{
    oval(g,9,118,162,35,'#2716274a')
    if(fish)glow(g,0,50,206,'#ff813780')
    if(refined)for(const k of [-1,1]){
     oval(g,130*k,137,18,4,'#32152b91')
     oval(g,103*k,112,14,4,'#32152b66')
    }
    iron(now,cook?.started?.94:.62,!!fish,refined)
    if(cook?.alder){
     for(let j=0;j<28;j++){
      const a=j*.903,x=round(cos(a)*137),y=round(sin(a)*49)
      g.save();g.translate(x,y);g.rotate(sin(31*j)*.73)
      g.fillStyle='#36161b';g.fillRect(-8,-2,16,7)
      g.fillStyle=j%2?'#8c421b':'#994a21';g.fillRect(-8,-2,15,5)
      g.fillStyle='#e89b45';g.fillRect(-7,-2,12,1)
      g.fillStyle=hot?'#ff8833':'#662710';g.fillRect(-5,3,6,1)
      g.restore()
      if(!hot||api.reduced||j%2===0)continue
      for(let k=0;k<6;k++){
       const u=(j*.44+now*.44+k*.068)%1
       g.globalAlpha=.13*sin(u*PI)
       oval(g,round(x+sin(u*11+j)*u*12-u*13),round(y-u*93),1+u*9,6+u*6,'#d1dcfa')
      }
      g.globalAlpha=1
     }
    }
   }
   if(fish){
    const x=done?0:dx(),y=done?1:dy()
    const gesture=1-flight/.44,progress=clamp((gesture-.13)/.74)
    const lift=flight?sin(progress*PI):0
    const upper=done&&cut?1:progress<.5?cook.side:1-cook.side,lower=1-upper
    const bottom=cook.skin[lower]
    if(done){
     // Cast the silhouette of this catch, including the fins or knife cut.
     if(!contact){
      contact=document.createElement('canvas')
      contact.width=256;contact.height=176
      const cast=contact.getContext('2d')
      CookFish.draw(cast,fish,128,88,wide,cook.skin[upper],bottom,0,upper)
      cast.globalCompositeOperation='source-in'
      cast.fillStyle='#4e191892';cast.fillRect(0,0,256,176)
     }
     evening(g,c=>{
      c.drawImage(contact,x+3-128,y+4-88)
      c.globalAlpha=.31;c.drawImage(contact,x+5-128,y+6-88);c.globalAlpha=1
     })
    }else{
     g.save();g.globalAlpha=1-lift*.54
     oval(g,x+3,y+6,wide*.49,wide*(cut==='steak'?.23:cut?.18:deep?.22:.129),'#230d1699')
     g.restore()
     if(flight)evening(g,c=>turner(c,x,y,wide,gesture,lift))
    }
    g.save();g.translate(round(x),round(y-47*lift));g.rotate(-.07*lift)
    g.scale(1,max(.12,abs(cos(progress*PI)))*(1-.065*sin(settle*PI/.22)))
    const food=c=>CookFish.draw(c,fish,0,0,wide,cook.skin[upper],bottom,now,upper)
    if(done)evening(g,food)
    else overCoals(g,food)
    g.restore()
    if((hot||done)&&!flight){
     const smoke=!done&&(bottom>1.19||cook.toast?.[lower]>1.1)
     const count=done?6+round(steam*19):round((2+min(1.6,bottom)*11)*heat+10*settle)
     for(let i=0;i<count&&!api.reduced;i++){
      const a=(now*(.44+i%4*.08)+i*.3819)%1
      const u=x+sin(i*17)*wide*.39+a*11*sin(i+t)
      const z=y-5-abs(cos(i*7))*13-a*(smoke?108:74)
      g.globalAlpha=sin(a*PI)*(smoke?.19:done?(.055+steam*.08)*(bg.night?.4:1):.076)
      oval(g,round(u),round(z),1+a*(smoke?13:7),2+9*a,smoke?'#494252':'#fff5de')
     }
    }
   }
   if(bg.night&&done){
    // The coals are just off to the left, and warm that side of the table.
    const light=g.createRadialGradient(-150,54,15,-150,54,380)
    light.addColorStop(0,'#ffae5cc4')
    light.addColorStop(.5,'#ff9a4a70')
    light.addColorStop(1,'#ff9a4a00')
    g.fillStyle=light
    g.globalCompositeOperation='overlay';g.fillRect(-cx,-cy,w,h)
    // Brighten what the coals reach without lifting the shadows: dodging
    // leaves the charred skin and the rim of the plate dark.
    const lift=g.createRadialGradient(-150,54,15,-150,54,380)
    lift.addColorStop(0,'#8f7469');lift.addColorStop(.5,'#8f746990');lift.addColorStop(1,'#8f746900')
    g.fillStyle=lift
    g.globalCompositeOperation='color-dodge';g.globalAlpha=.6;g.fillRect(-cx,-cy,w,h)
   }
   g.restore()
  }
  function tick(ms){
   if(closed)return
   frame=requestAnimationFrame(tick)
   if(document.hidden){last=0;return}
   if(last&&ms-last<30)return
   const dt=last?min(.14,(ms-last)/1000):0
   last=ms;draw(dt)
  }
  function pause(){
   last=0;drag=null
   if(phase==='cooking'){phase='paused';flight=0;controls();save()}
  }
  function visibility(){if(document.hidden)pause()}
  const watch=new ResizeObserver(resize)
  watch.observe(stage);window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility)
  resize();controls();draw(0);canvas.focus({preventScroll:true});frame=requestAnimationFrame(tick)
  return {key,destroy(){
   closed=true;watch.disconnect();cancelAnimationFrame(frame)
   window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);save()
  }}
 }
})()
