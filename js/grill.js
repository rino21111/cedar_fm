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
 function shoreline(w,h,sky){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h
  const c=tile.getContext('2d'),img=Scene.art('lake')
  const sw=min(593,302*w/h),sh=sw*h/w
  const sx=(650-sw/2)*img.width/960,sy=(538-sh)*img.height/540
  c.drawImage(SceneRaster.prepare(img,w,h,[sx,sy,sw*img.width/960,sh*img.height/540]),0,0)
  const night=sky.minute<325||sky.minute>=1110
  c.fillStyle=night?'#061333cf':sky.rain>.4?'#16293d7c':'#51233735'
  c.fillRect(0,0,w,h)
  const vignette=c.createLinearGradient(0,0,0,h)
  vignette.addColorStop(0,'#0710208c');vignette.addColorStop(.3,'#0f132000')
  vignette.addColorStop(.7,'#180b1000');vignette.addColorStop(1,'#1c1015b8')
  c.fillStyle=vignette;c.fillRect(0,0,w,h)
  return tile
 }
 // The close view looks out from just behind the kettle. Keep the lake
 // bed registered to the foam, even if the tide is low on arrival.
 function inlet(w,h,s,sky){
  const tile=document.createElement('canvas'),lake=document.createElement('canvas')
  // Pan down to the dry sand when the plate replaces the kettle.
  const lift=max(0,round(157-h*.187))
  h+=lift
  tile.width=w;tile.height=h;lake.width=1280;lake.height=520
  const g=tile.getContext('2d'),{box,line,oval,dot,noise}=SceneRaster.pens(g)
  const noise2=SceneRaster.dapple(noise),edge=new Int16Array(w)
  const night=sky.minute<325||sky.minute>=1110,span=min(w,780)
  const left=880-span*.5,top=round((h-lift)*.273),depth=min(284,top+73)
  const colors=['#624050','#884954','#ad6056','#c77356','#db8756','#e69857','#ffb864','#ffcb76']
  BeachShore.offshore(lake.getContext('2d'),null)
  g.imageSmoothingEnabled=false
  g.drawImage(lake,left,464-depth,span,depth,0,0,w,top+73)
  for(let x=0;x<w;x++){
   const u=(left+x*span/w)*.75
   edge[x]=round(top+clamp((BeachShore.shoreHeight(u,s,0)-370)*.9,-33,69))
   const z=edge[x]
   for(let y=z;y<h;y+=2){
    const a=.012*x+.023*y,b=.043*y
    const sun=.87-.68*y/h+.13*sin(a)+.52*noise2(a,b)+.25*noise2(a*6,b*5)
    const tone=round(7*clamp(sun+.19*(y<z+54)))
    box(x,y,1,2,colors[tone])
   }
   box(x,z,1,10+3*sin(x*.078),'#93424b78')
   box(x,z,1,5,'#6c404663')
   if(noise(x)>.36)box(x,z+6,1,1,'#ffcb7784')
  }
  for(let i=0;i<w*h*.008;i++){
   const x=round(w*noise(i)),y=round(noise(i*5+347)*h)
   if(y<edge[x]+3)continue
   dot(x,y,i%4?'#51263038':'#ffe69673',1+i%4)
   if(i%73===0){
    const size=3+i%7
    oval(x+3,y+2,size+2,size*.37,'#411f385e')
    oval(x,y,size,size*.5,'#572b38')
    oval(x-1,y-1,size-1,size*.44,i%2?'#b97557':'#967076')
    line(x-size+2,y-2,x-1,y-round(size*.5),'#ffca83')
   }
  }
  if(night||sky.rain>.4)box(0,0,w,h,night?'#0b163aba':'#1629446e')
  return {tile,edge,night,lift}
 }
 function foam(g,bg,time,lift){
  const {edge}=bg
  g.fillStyle=bg.night?'#9dd8faab':'#fff7d2de'
  for(let x=0;x<edge.length;x+=2){
   const u=1.46*time+x*.038+.55*sin(x*.09-time)
   const y=edge[x]-lift+round(3*sin(u)+.9*sin(u*3))-2
   g.fillRect(x,y,2,sin(u*3)>.76?2:1)
   if(sin(u+.8)>.55)g.fillRect(x,y-3,2,1)
   if(x%9===2)g.fillRect(x,y-1-round(4*sin(u*16)**2),1,1)
  }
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
 function taste(a,b){
  if(max(a,b)>1.52)return 'A little too long over the coals.'
  if(abs(a-b)>.38)return 'One side caught a little more heat.'
  if(max(a,b)>1.24)return 'Crisp edges, with a little extra smoke.'
  if(min(a,b)<.87)return 'Tender. A little more color next time.'
  return 'Golden on both sides. The flesh flakes right off.'
 }
 window.openGrill=function(host,book,api){
  const refined=api.state.beachArt==='refined'
  const fish=book.keeper
  // Old saves may already have a qualifying catch, including releases.
  const choice=fish&&(book.maple||book.best?.pike||book.best?.sturgeon||Object.values(book.best||{}).some(f=>f.cm>=75))
  const canSmoke=['lake','rainbow','lantern'].includes(fish?.id)
  const cut=CookFish.cut(fish)
  const cook=fish&&(fish.cook??={side:0,skin:[0,0],x:0,y:0,started:false})
  const size=fish?clamp((fish.cm-13)/74):0
  const wide=fish?round(cut?159+25*size:110+124*clamp((fish.cm-11)/44)):0
  const travel=fish?.id==='bluegill'||cut==='steak'?25:cut?32:43
  let phase=!fish?'empty':fish.plated?'served':cook.started?'paused':'ready'
  let frame,last,closed=false,drag=null,flight=0,t=0,nextSound=0,hintUntil=0,sky=api.sky()
  let w,h,cx,cy,bg,contact
  host.innerHTML=`<div class="gr-shore">
   <canvas tabindex="0" aria-label="Shore grill. Tap the fish to turn it. Drag to move it over the coals. Space turns, arrows move, Enter plates."></canvas>
   <div class="gr-name"></div>
   <div class="gr-foot"><p role="status"></p><div><button class="gr-main"></button>${choice?'<button class="gr-maple" hidden aria-keyshortcuts="M" title="Maple miso (M)">Maple miso</button>':''}${canSmoke?'<button class="gr-smoke" hidden aria-keyshortcuts="S" title="Alder smoke (S)">Alder smoke</button>':''}<button class="gr-serve" hidden>Plate it</button></div></div>
  </div>`
  const el=q=>host.querySelector(q),stage=el('.gr-shore'),canvas=el('canvas'),g=canvas.getContext('2d')
  const main=el('.gr-main'),serve=el('.gr-serve'),tip=el('p')
  const title=el('.gr-name'),maple=el('.gr-maple')
  const smoker=el('.gr-smoke')
  const smoked=()=>min(...cook.alder)>=.42
  title.textContent=fish?fish.name+(cut?' '+cut:'  ·  '+fish.cm.toFixed(1)+' cm'):'Shore grill'
  function hint(msg,seconds=0){tip.textContent=msg;hintUntil=seconds?t+seconds:0}
  function controls(){
   main.textContent=({empty:'Go fishing',ready:'Start grilling',paused:'Resume',cooking:'Flip',served:'Eat by the water'})[phase]
   if(maple){
    maple.hidden=phase!=='ready'
    if(phase==='ready')main.textContent='Lemon dill'
   }
   if(smoker){
    smoker.hidden=phase!=='ready'
    if(phase==='ready')main.textContent='Lemon dill'
   }
   serve.hidden=phase!=='cooking'&&phase!=='served'
   serve.textContent=phase==='served'?'Pack for the deck':'Plate it'
   serve.setAttribute('aria-keyshortcuts',phase==='served'?'P':'Enter')
   if(phase==='empty')hint('Keep a catch from the pier to grill it here.')
   if(phase==='paused')hint('Your fish is just as you left it.')
   if(phase==='ready')hint(cut?'Watch the edges go golden. Flip to check the sear.':'Watch the edges brown. Flip to check the skin.')
   if(phase==='cooking')hint('Tap to flip. Drag toward the rim for less heat.',5)
   if(phase==='served')hint(taste(...cook.skin))
   if(phase==='ready'&&choice)hint('Maple miso likes a slow roast at the rim.')
   if(canSmoke&&phase==='ready'&&!window.Pantry?.has(api.state,'trout'))hint('Alder smoke over a slow fire. Save a few flakes for pizza.')
   if(cook?.alder){
    if(phase==='cooking')hint('Drag to the smoking rim. Flip to bronze both sides.',5)
    if(phase==='served'){
     if(!cook.savedSmoke)hint('Too charred to save any. I’ll flip it sooner next time.')
     else if(cook.firstTin)hint('I kept some alder-smoked flakes for the pizza oven.')
     else if(min(...cook.skin)>.87&&max(...cook.skin)<1.24)hint('Tender inside, with a thin bronze crust. Just enough smoke.')
    }
   }
   if(cook?.toast){
    if(phase==='cooking')hint('Drag to the rim. The glaze catches over hot coals.',5)
    if(phase==='served'){
     if(max(...cook.toast)>1.14)hint('A little bitter. Further from the heat next time.')
     else if(min(...cook.skin)>.82&&max(...cook.skin)<1.27)hint('Sweet smoke, a salty crust, a little crunch from the radish.')
    }
   }
  }
  function save(){api.save()}
  function flip(){
   if(phase!=='cooking'||flight)return
   cook.side=1-cook.side
   flight=api.reduced?0:.44
   api.fx('turn',.76);hint('')
   save()
  }
  function act(){
   if(closed)return
   if(phase==='empty'){api.toRod();return}
   if(phase==='served'){book.keeper=null;api.fx('crunch',.62);api.react('food');api.close();return}
   if(phase==='cooking'){flip();return}
   phase='cooking';cook.started=true
   controls();api.fx('peel',.57);save()
  }
  function takeOff(){
   if(phase!=='cooking'||flight||closed)return
   if(min(...cook.skin)<.73){
    hint(cook.skin[cook.side]>=.73?'Flip it. The other side needs heat.':'Still translucent. Give it a moment.',2.2)
    return
   }
   if(cook.alder&&!smoked()){
    hint(cook.alder[cook.side]>=.42?'Turn it over. The other side needs smoke.':'A little longer at the smoking rim.',2.4)
    return
   }
   phase='served';drag=null
   const entry=book.best?.[fish.id]
   if(entry)entry.grilled=(entry.grilled||0)+1
   fish.plated=true
   if(cook.alder){
    if(max(...cook.skin)<1.68){
     cook.savedSmoke=true
     cook.firstTin=window.Pantry?.keep(api.state,'trout',api)
    }
   }
   api.fx('peel',.82);save();controls()
  }
  function position(x,y){
   const a=clamp(x,-1,1),b=clamp(y,-1,1),m=max(1,Math.hypot(a,b))
   cook.x=a/m;cook.y=b/m
  }
  const dx=()=>cook.x*(145-wide*.5),dy=()=>cook.y*travel
  const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w-cx,(e.clientY-r.top)/r.height*h-cy]}
  canvas.onpointerdown=e=>{
   if(!fish||drag||flight||e.button!==0)return
   const [x,y]=point(e)
   const hit=phase==='served'?Math.hypot(x/150,y/74)<=1:Math.hypot((x-dx())/(wide*.58),(y-dy())/55)<=1
   if(!hit)return
   drag={id:e.pointerId,x,y,u:dx(),v:dy(),moved:false}
   canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||phase!=='cooking')return
   const [x,y]=point(e)
   if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true
   if(drag.moved)position((drag.u+x-drag.x)/(145-wide*.5),(drag.v+y-drag.y)/travel)
  }
  canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const moved=drag.moved;drag=null
   if(!moved)act();else save()
  }
  canvas.onpointercancel=()=>{drag=null}
  function alder(){
   if(!canSmoke||phase!=='ready'||closed)return
   cook.alder=[0,0];api.fx('cloth',.38);act()
   canvas.focus({preventScroll:true})
  }
  function miso(){
   if(!choice||phase!=='ready'||closed)return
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
   api.state.discover.takeHome={id:fish.id,name:fish.name,cm:fish.cm,cook:fish.cook}
   api.fx('cloth',.76);save();api.close()
   api.toast('My fish is on the long table on the deck.')
  }
  api.bindTap(main,act);api.bindTap(serve,()=>phase==='served'?pack():takeOff())
  if(maple)api.bindTap(maple,miso)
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
   h=canvas.height=height;w=canvas.width=width
   cx=round(w/2);cy=round(h*.46)
   bg=refined?inlet(w,h,api.state,sky):shoreline(w,h,sky);g.imageSmoothingEnabled=false
  }
  function draw(dt){
   t+=dt
   if(hintUntil&&t>hintUntil)hint('')
   const hot=phase==='cooking',done=phase==='served'
   const heat=fish?1-.58*(cook.x**2+cook.y**2):0
   if(hot){
    const delta=dt*(.96+.04*sin(t*1.8))*heat/(6.7+4.7*size)
    flight=max(0,flight-dt)
    if(!flight){
     const i=cook.side
     cook.skin[i]=min(1.88,cook.skin[i]+delta)
     // Indirect heat deposits more smoke than the center. The trace of
     // amber stays on each face when the fish is flipped or put on hold.
     if(cook.alder) cook.alder[i]=min(1,cook.alder[i]+dt*(.018+.195*(1-heat)))
     if(cook.toast)cook.toast[i]=min(1.88,cook.toast[i]+delta*(.24+1.37*heat*heat))
     cook.skin[1-i]=min(1.88,cook.skin[1-i]+delta*.056)
    }
    if(t>=nextSound){
     api.fx('sizzle',.72+.47*heat);api.fx('oven',.39);nextSound=t+1.25
    }
   }
   const lift=refined&&done?bg.lift:0
   g.drawImage(refined?bg.tile:bg,0,-lift)
   const now=api.reduced?0:t
   if(refined)foam(g,bg,now,lift)
   for(let i=0;i<46;i++){
    const x=round(w*(i*.381966%1)+sin(now*.5+i)*6),y=round(h*((i*17)%46)/151)
    if(refined&&y>=bg.edge[x]-lift-5)continue
    g.globalAlpha=(.19+.17*sin(i+now*1.7))*(sky.minute>=1110||sky.minute<325?.45:1)
    g.fillStyle='#ffffef';g.fillRect(x,y,3+i%9,1)
   }
   g.globalAlpha=1;g.save();g.translate(cx,cy)
   if(done){
    if(refined)placeSetting(g)
    plate(g,cook.toast)
   }
   else{
    oval(g,9,118,162,35,'#2716274a')
    if(fish)glow(g,0,50,206,'#ff813780')
    if(refined)for(const k of [-1,1]){
     oval(g,130*k,137,18,4,'#32152b91')
     oval(g,103*k,112,14,4,'#32152b66')
    }
    Coals.closeup(g,now,hot?heat:.46,!!fish,refined)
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
    const progress=flight?1-flight/.44:1,lift=sin(progress*PI)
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
     g.drawImage(contact,x+3-128,y+4-88)
     g.globalAlpha=.31;g.drawImage(contact,x+5-128,y+6-88);g.globalAlpha=1
    }else oval(g,x+3,y+6,wide*.49,wide*(cut==='steak'?.23:cut?.18:fish.id==='bluegill'?.22:.129),'#230d1699')
    g.save();g.translate(round(x),round(y-46*lift));g.scale(1,max(.06,abs(cos(progress*PI))))
    CookFish.draw(g,fish,0,0,wide,cook.skin[upper],bottom,now,upper)
    g.restore()
    if(hot||done){
     const smoke=!done&&(bottom>1.19||cook.toast?.[lower]>1.1)
     const count=done?6:round(5+min(1.6,bottom)*9)
     for(let i=0;i<count&&!api.reduced;i++){
      const a=(now*(.44+i%4*.08)+i*.3819)%1
      const u=x+sin(i*17)*wide*.39+a*11*sin(i+t)
      const z=y-5-abs(cos(i*7))*13-a*(smoke?108:74)
      g.globalAlpha=sin(a*PI)*(smoke?.19:done?.055:.076)
      oval(g,round(u),round(z),1+a*(smoke?13:7),2+9*a,smoke?'#494252':'#fff5de')
     }
    }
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
