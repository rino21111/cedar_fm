/* The three exterior plates share the room grid. Foreground cedars pass
   in front of both walkers. Weather and reflected light stay in world space. */
window.Woods=(()=>{
 'use strict'
 const seed=n=>Math.abs(Math.sin(n*173+3.3)*17267)%1
 const clamp=(a,l=0,h=1)=>Math.min(h,Math.max(l,a))
 const sin=Math.sin,tau=Math.PI*2
 const cache=new Map(),tiles=new Map()
 function fill(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function oval(g,x,y,w,h,col){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=col;g.fill()
 }
 function stroke(g,xy,col,w=1){
  g.beginPath();g.moveTo(...xy.slice(0,2))
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function glow(g,x,y,r,col){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00')
  fill(g,x-r,y-r,r*2,r*2,grad)
 }
 function ring(g,x,y,r,col,h=.26){
  g.beginPath();g.ellipse(x,y,r,r*h,0,0,tau);g.strokeStyle=col;g.lineWidth=.82;g.stroke()
 }
 // Extend only the bark up to the canopy. Needles, roots and ferns
 // retain their painted proportions on both foreground cedars.
 function cedar(sheet,src,w,h){
  const tile=document.createElement('canvas')
  tile.width=Math.round(w*4/3);tile.height=Math.round(h*4/3)
  const g=tile.getContext('2d')
  g.imageSmoothingQuality='high'
  const scale=tile.width/src[2],low=Math.round(tile.height-395*scale)
  // The crown sits behind the upper bole, so no cut off trunk
  // fragments can project sideways between its hanging needles.
  const dx=(w>285?-12:17)*scale
  g.drawImage(sheet,src[0]+374,src[1],235,267,374*scale+dx,0,235*scale,267*scale)
  g.save();g.scale(scale,1)
  // Reproject short runs of grain onto a tapered bole. Normalizing
  // the source edges keeps its silhouette from swaying in and out.
  for(let j=0;j<low;j++){
   const f=1-j/low,k=Math.round(193-176*(1-Math.abs((f*3+1)%2-1)))
   const l=184+Math.round((193-k)*.09),r=378-Math.round((193-k)*.032)
   const dx=(w>285?-12:17)*f
   const x=183+dx+17*f+1.1*sin(18*f),width=196-19*f+sin(21*f)
   g.drawImage(sheet,src[0]+l-1,src[1]+k,r-l+2,1,x,j,width,1)
  }
  g.restore()
  g.globalCompositeOperation='source-atop'
  // Small warm chips and dark crevices break up the long furrows.
  for(let i=0;i<300;i++){
   const x=(179+seed(i+104)*193)*scale,y=Math.round(seed(i*7)*low),h=2+seed(i*11)*14
   const col=i%4?'#170d1e48':'#ffc34e39'
   fill(g,Math.round(x),y,1,h,col)
   if(i%3===0)fill(g,Math.round(x)+1,y+3,1,h*.41,col)
  }
  // Blend into native-scale bark before the moss at the roots. The
  // hand-cut outline on the branch side leaves every needle in the crown.
  const root=document.createElement('canvas')
  root.width=tile.width;root.height=tile.height
  const c=root.getContext('2d')
  c.imageSmoothingQuality='high'
  c.beginPath();c.rect(0,low-44,Math.ceil(379*scale),tile.height)
  c.rect(0,low+12,Math.ceil(417*scale),tile.height)
  c.rect(0,low+Math.round(86*scale),tile.width,tile.height);c.clip()
  c.drawImage(sheet,...src,0,tile.height-588*scale,tile.width,588*scale)
  c.globalCompositeOperation='destination-in'
  const blend=c.createLinearGradient(0,low-36,0,low-2)
  blend.addColorStop(0,'#0000');blend.addColorStop(1,'#000')
  fill(c,0,0,tile.width,tile.height,blend)
  g.globalCompositeOperation='source-over';g.drawImage(root,0,0)
  g.globalCompositeOperation='source-atop'
  const shade=g.createLinearGradient(0,0,0,low)
  shade.addColorStop(0,'#090b23b8');shade.addColorStop(.62,'#180e2464');shade.addColorStop(1,'#180e2400')
  g.fillStyle=shade;g.fillRect(0,0,tile.width,low)
  return tile
 }
 function props(g,n,x,y,w,h,night=false,flip=false){
  const sheet=Scene.art('props')
  if(!sheet)return
  const id=[n,w,h,night].join('.')
  if(!tiles.has(id)){
   const src=[[137,65,422,516],[633,154,584,355],[6,646,609,588],[621,641,633,598]][n]
   const el=n===2?cedar(sheet,src,w,h):SceneRaster.prepare(sheet,Math.round(w*4/3),Math.round(h*4/3),src,true)
   const c=el.getContext('2d')
   c.globalCompositeOperation='source-atop'
   if(n===2||n===3)fill(c,0,0,el.width,el.height,'#09132d5b')
   if(night)SceneRaster.dusk(c,'#0c1c49b2')
   tiles.set(id,el)
  }
  g.save()
  if(flip){g.translate(x+w,y);g.scale(-1,1);x=y=0}
  g.imageSmoothingEnabled=false
  g.drawImage(tiles.get(id),x,y,w,h)
  g.restore()
 }
 // One sawn cedar waymarker, with the same carpenter's bevel, iron
 // coach screws and inlaid lettering from the driveway up to the tram.
 function sign(g,x,y,left,text,night,post=true){
  const key=['arrow',left,text,night,post].join('.')
  if(!tiles.has(key)){
   const tile=document.createElement('canvas')
   tile.width=160;tile.height=88
   const c=tile.getContext('2d')
   c.translate(80,76);c.scale(4/3,4/3)
   const col=(sun,moon)=>night?moon:sun
   const ink=col('#341c1b','#0c1220'),brown=col('#71341b','#1b2131'),grain=col('#9c5223','#293149')
   const edge=col('#e59c4a','#566d8a'),rim=col('#ffc877','#85a3bf'),ivory=col('#fff0b4','#c9dfef')
   const tram=text==='TRAM',a=left?-1:1
   c.font='bold 11px Cedar';c.textAlign='center'
   const length=Math.max(26,Math.ceil(text.length*3.7)+10+(tram?8:0))
   if(post){
    oval(c,-2,1,14,2.6,'#1c102366');oval(c,0,0,7.5,2.4,'#130e1ece')
    fill(c,-4.5,-49,9,51,ink);fill(c,-3.6,-48,7,48,brown)
    fill(c,-3.6,-48,4.6,45,grain);fill(c,-3,-48,1.3,45,edge)
    fill(c,-3.6,-48.5,7,1,rim);fill(c,-1,-49.5,4,1,ink)
    for(let j=0;j<14;j++)fill(c,-3.5+6*seed(j),-20+13*seed(j+3),.75,3+4*seed(j*3),j%2?'#230e194c':'#f2b57939')
    fill(c,-3.6,-23,7,4,ink);fill(c,-2.6,-18,4,1,brown)
    for(const [u,v,d] of [[-6,0,3],[-3,1,1.7],[3,.5,2],[8,1,1.5],[-9,2,1.4]]){
     oval(c,u,v,d,d*.6,ink);oval(c,u,v-.6,d*.84,d*.39,col('#766451','#374560'))
     fill(c,u-d*.6,v-d*.55,d*.7,.7,col('#c39a61','#687397'))
    }
    for(const j of [-7,-6,-4,5,6])stroke(c,[j,1,j+(j%3),-1-Math.abs(j%4)],col('#606427','#23313c'),1)
   }
   c.save();c.scale(a,1)
   const plank=(u,v,h,b,i)=>{
    c.beginPath()
    for(const [p,q] of [[-length+u,v],[length-6-u,v],[length+5-u,v+h*.52],[length-6-u,v+h],[-length+u,v+h]])c.lineTo(p,q)
    c.closePath();c.fillStyle=b;c.fill()
    if(i)c.clip()
   }
   plank(0,-45,23,ink);plank(.9,-44,21,brown)
   plank(1,-44,19,edge);plank(1.9,-43,17.5,grain,true)
   fill(c,-length+2,-31,2*length+3,6,'#2d101d36')
   for(let j=0;j<65;j++){
    const u=-length+seed(j*5+2)*(length*2+5),v=-43+Math.floor(seed(j*3)*18)
    fill(c,u,v,1+seed(j+33)*10,.7,j%3?'#3b141849':'#ffb6793d')
    if(j%11===2)fill(c,u-2,v+1,3,.7,'#3514195f')
   }
   fill(c,-length+2,-43,2*length-10,.8,rim);fill(c,-length+7,-27,length-3,.8,grain)
   fill(c,-length+2,-41,.75,11,edge)
   for(const u of [-length+5,length-4]){
    oval(c,u,-34,1.65,1.8,ink);fill(c,u-1,-35.3,2,1.5,col('#a68860','#57657d'))
    fill(c,u-.8,-35.3,.8,.8,rim)
   }
   c.restore()
   const warmth=c.createLinearGradient(-length,-47,length,-21)
   warmth.addColorStop(0,night?'#afbae31f':'#ffbf5547')
   warmth.addColorStop(.47,'#c3461900')
   warmth.addColorStop(1,night?'#130d2d43':'#3d141e56')
   c.save();c.scale(a,1);plank(0,-45,23,warmth);c.restore()
   const cx=tram?7:-a
   c.fillStyle=ink;PanelType.legend(c,text,cx+1,-29,11)
   c.fillStyle=ivory;PanelType.legend(c,text,cx,-30,11)
   if(tram){
    const u=-length+9
    stroke(c,[u,-40,u+12,-42],ink)
    fill(c,u+5,-41,1.5,4,ink)
    fill(c,u,-39,12,10,ink);fill(c,u+1,-38,10,7,col('#e3581d','#9d4845'))
    fill(c,u+1,-38,10,.85,rim)
    for(const dx of [1.7,6.4])fill(c,u+dx,-37,3.5,3.5,ivory)
    fill(c,u+2,-31,8,1,edge)
   }
   tiles.set(key,tile)
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(tiles.get(key),x-60,y-57,120,66);g.restore()
 }
 // Keep fungi among the existing moss clumps by the trail. The
 // driveway is gravel, and moving trunks should pass in front of them.
 function flyAgaric(g,x,y,z){
  g.save();g.translate(x,y);g.scale(z,z)
  oval(g,-2,0,7,1.8,'#2012239d')
  stroke(g,[-1,0,0,-3,-1,-8],'#401d18',4.5)
  stroke(g,[-1,-.6,0,-3,-1,-8],'#d08d51',3)
  stroke(g,[0,-2,.3,-4,-.5,-7],'#ffe19e',1.3)
  fill(g,-2,-5,4,.9,'#ffe39b');oval(g,-1,-8,7.2,3.1,'#341621')
  oval(g,-1,-8,6.2,2.4,'#f09b52');oval(g,-1,-9,6.4,2.3,'#922821')
  oval(g,-1,-10,5.4,2.5,'#d3411c');oval(g,0,-11,3.9,1.8,'#f66524')
  for(const [u,v] of [[-4,-10],[-1,-12],[2,-11],[3,-9]])fill(g,u,v,1.5,1.1,'#ffdf8a')
  stroke(g,[-5,-3,-3,0,-3,-2,-1,.5,2,-3],'#788327',.9)
  g.restore()
 }
 // What a finished plate depends on. Anything new here repaints it.
 // `shaded` is the same place under cloud, without the sun on its boards
 // and gravel.
 function look(r,night,s,shaded=false){
  // The view through the music room door can finish loading before the woodpile.
  const beach=r==='lake'?s.beachArt:null
  const yard=r==='yard'&&s.yardArt==='refined'
  const trail=r==='trail'&&s.trailArt==='refined'
  const falls=r==='spring'&&s.springArt==='refined'
  const island=r==='island'&&s.islandArt==='refined'
  const pass=s.room===r&&window.RoomArt?.get(s)
  const style=beach||(yard||trail||falls||island||pass?'refined':'original')
  const key=r+night+'/'+style+(shaded?'/shaded':'')
  const furnished=(r==='lake'||r==='yard')&&!!Scene.art('props')
  // Each variant replaces its predecessor so a harvest doesn't retain
  // a second full-size hillside. Day and night both use the same drawing.
  const damp=r==='trail'&&ValleyDay.at(s).kind==='dew'
  const variant=Number(furnished)+'/'+Number(damp)+'/'+Pantry.variant(r,s)+'/'+Expansion.variant(r,s)+(r==='lake'?'/'+window.LowWater?.variant(s):'')
  return {key,variant,night,shaded,beach,yard,trail,falls,island,pass,damp}
 }
 const dappled=new Set(['yard','station','trail','camp','halt','haltline','shed','meadow','spring','island','lake'])
 const moonshine=s=>window.WeatherArt?.moonshine?.(s)??1
 // On these the moon leaves a bright path, which goes with it.
 const moonlit=new Set(['lake','island'])
 const shadeAt=(r,s,night)=>night&&moonlit.has(r)?1-moonshine(s):dappled.has(r)&&(['yard','trail','island'].includes(r)?s[r+'Art']==='refined':r==='lake'?s.beachArt==='clean'||s.beachArt==='refined':RoomArt.refined(s,r))?clamp(1.6*s.rain-.03):0
 const duskAt=({minute:m},night)=>night?1:clamp(Math.max((m-1064)/46,(373-m)/48))
 // A plate begun ahead of time, one stage for each step.
 let begun=null
 function plate(r,img,night,s,shaded){
  const now=look(r,night,s,shaded),{key,variant}=now,hit=cache.get(key)
  if(hit?.variant===variant)return hit.el
  const mine=begun?.key===key
  const work=mine&&begun.variant===variant?begun.work:stages(now,r,img,night,s)
  if(mine)begun=null
  let step
  do step=work.next();while(!step.done)
  return step.value
 }
 // True when there was something to paint.
 function ahead(r,img,night,s){
  // Dusk crosses from one painting to the other, so it needs both.
  const k=duskAt(s,night)
  const now=[k<1&&look(r,false,s),k<1&&shadeAt(r,s)&&look(r,false,s,true),k&&look(r,true,s),k&&shadeAt(r,s,true)&&look(r,true,s,true)].find(it=>it&&cache.get(it.key)?.variant!==it.variant)
  if(!now)return false
  const {key,variant}=now
  if(begun?.key!==key||begun.variant!==variant)begun={key,variant,work:stages(now,r,img,now.night,s)}
  if(begun.work.next().done)begun=null
  return true
 }
 function*stages({key,variant,shaded,beach,yard,trail,falls,island,pass,damp},r,img,night,s){
  const w=House.width(r)
  const el=falls?document.createElement('canvas'):SceneRaster.prepare(img,Math.round(w*4/3),720,null,r!=='lake')
  if(falls){
   // Neither cloud nor moonlight throws a shaft through the crowns.
   yield*FernFalls.steps(shaded||night)
   el.width=1280;el.height=720;el.getContext('2d').drawImage(FernFalls.plate(shaded||night),0,0)
  }
  const g=el.getContext('2d')
  if(pass||island)yield
  // 80/20 draws the ridges and pier directly on the original painting.
  // Only the dry sand changes below the pier, preserving the water and foam.
  if(beach==='clean'||beach==='balanced'||beach==='refined'){
   yield
   beachHills(g)
   yield
   if(beach==='refined')LakePines.paint(g)
   yield
   if(beach==='balanced')BeachShore.sandTones(g)
   else BeachShore.paint(g,beach==='refined',shaded)
   beachWood(g)
  }
  if(shaded)for(const part of {station:['stationwall','stationfloor'],shed:['shedroof'],meadow:['oak']}[r]||[]){
   yield
   LeafLight.fade(part,el,1)
   yield
  }
  if(pass?.paint){
   g.save();g.imageSmoothingEnabled=false
   if(pass.steps)yield*pass.steps(g,s,img.key,shaded)
   else pass.paint(g,s,img.key,shaded,night)
   g.restore()
  }
  if(island){
   IslandWater.paint(g)
   yield
   IslandSand.paint(g,shaded)
   yield
   IslandPine.paint(g)
  }
  if(yard){
   // Draw against screen coordinates. The historical plate is mirrored,
   // including the crop visible through the studio's side door.
   const source=document.createElement('canvas')
   source.width=1280;source.height=720
   const front=source.getContext('2d')
   front.translate(1280,0);front.scale(-1,1);front.drawImage(el,0,0)
   g.save();g.translate(1280,0);g.scale(-1,1)
   yield
   YardGravel.paint(g,shaded)
   yield
   YardView.paint(g)
   yield
   YardCabin.paint(g,shaded)
   YardWheels.paint(g,source)
   g.restore()
  }
  g.scale(4/3,4/3)
  if(r==='yard'&&!yard){
   g.save();g.resetTransform();Inlet.gap(g);g.restore()
   oval(g,895,310,36,6,'#2013218a')
   g.save();g.beginPath()
   g.moveTo(861,256);g.lineTo(934,256);g.lineTo(934,295)
   g.lineTo(918,310);g.lineTo(861,310);g.clip()
   props(g,1,863,256,104,65);g.restore()
  }
  if(r==='trail'){
   g.save();g.resetTransform()
   if(trail){
    yield
    TrailView.paint(g)
    yield
    TrailPath.paint(g,shaded)
    yield
   }else Inlet.clearSky(g)
   g.restore()
   for(const [x,y,z] of [[657,486,.94],[665,487,.57],[807,496,.75],[1036,491,.64],[1044,488,1.1]])flyAgaric(g,x,y,z)
   if(damp){
    for(const [x,y,z] of [[353,488,.84],[364,491,1.24],[371,493,.58],[646,484,1.28],[818,498,1.63],[831,501,1.16],[806,502,.92],[838,502,.65],[1054,497,.87]])flyAgaric(g,x,y,z)
   }
   window.Discover?.paint('terrain',g,{room:r,trailArt:s.trailArt})
  }
  if(r==='lake'){
   window.LowWater?.landing(g,s)
   const {x,y}=House.beachChair
   // Sunlight falls across the open sand behind the grill. Give each
   // foot a dark contact point, leaving the painted sand visible.
   g.save()
   g.translate(x,y);g.scale(1,.32)
   glow(g,5,0,57,'#42152b84')
   glow(g,9,2,37,'#230f2465')
   for(const [u,v] of [[-19,-17],[-9,8],[30,-5]])glow(g,u,v,10,'#301527ba')
   g.restore()
   props(g,0,x-35,y-83,72,89)
   if(shaded&&['clean','balanced','refined'].includes(beach))beachWood.cloudy(g,1)
  }
  // Place finds in the painting before the sun, rain, and the conversion
  // to moonlight. The driveway alone uses a reflected background.
  g.save()
  if(r==='yard'){g.translate(960,0);g.scale(-1,1)}
  if(r==='yard')window.Pastimes?.workshop(g)
  Pantry.landscape(g,r,s)
  Expansion.landscape(g,r,s)
  g.restore()
  if(night){
   yield
   // Separate the sky and its reflection from the warm ground. Preserve
   // texture in the shadows and compress sun flecks into patches of moonlight.
   try{
    const frame=g.getImageData(0,0,el.width,720),d=frame.data
    for(let i=0;i<d.length;i+=4){
     const y=Math.floor(i/4/el.width)*.75,x=i/4%el.width*.75
     const R=d[i],G=d[i+1],B=d[i+2],l=R*.23+G*.58+B*.19
     // Continuous reflectance mask. Cool colours in the painted shallows
     // catch moonlight. Let wooded banks break it up rather than clipping
     // highlights with a hard shoreline at the edge of the image.
     const blue=clamp((.65*B+.35*G-R+6)/68)*clamp((B-G+58)/58)
     let lake=0, glint=572
     if(r==='lake')lake=clamp((y-88)/42)*clamp((415-y)/64)
     if(r==='spring'){lake=clamp((y-186)/77)*clamp((398-y)/61)*clamp((x-79)/133)*clamp((749-x)/153);glint=468}
     if(r==='camp'){lake=clamp((y-211)/67)*clamp((299-x)/130)*clamp((432-y)/95);glint=58}
     if(r==='island'){lake=clamp((y-97)/70)*clamp((743-x)/212)*clamp((428-y)/70);glint=338}
     const dx=(x-glint)/(80+Math.max(0,y-150)*.36)
     // Under rain cloud the water is only a little paler than the banks.
     const moon=.282+blue*lake*(shaded?.17:.148+.265/(1+dx*dx*2))
     const sky=clamp((161-y)/88)*clamp((B-R+24)/103)
     let lamp=r==='yard'?clamp(1-Math.hypot(x-892,(y-139)*.78)/169):0
     if(r==='spring')lamp=clamp(1-Math.hypot(x-857,(y-307)*.82)/138)
     lamp*=lamp
     const glow=lamp*1.51
     const v=moon*l
     // The night air shows in the shadows, but ink lines keep their dark.
     const air=.3+.7*clamp(l/38)
     d[i]=7*air+.54*v+.04*R+R*glow
     d[i+1]=10*air+.86*v+.056*G+G*glow*.68
     d[i+2]=24*air+1.18*v+.21*B+sky*14
    }
    g.save();g.resetTransform();g.putImageData(frame,0,0);g.restore()
   }catch{fill(g,0,0,w,540,'#041332be')}
   if(r==='yard'){
    // Overlay lights the cedar and leaves the lantern's ink dark.
    g.save();g.globalCompositeOperation='overlay';glow(g,892,141,95,'#ffb545e0');g.restore()
    glow(g,892,141,95,'#ffa52e38')
    fill(g,887,132,10,17,'#fff7b2')
    glow(g,829,240,99,'#fd762a56')
    fill(g,806,129,42,126,'#ffa84388')
    glow(g,830,195,68,'#ffd17173')
   }
  }
  // The painted lettering catches moonlight. Keep each arrowhead clear
  // of arriving walkers, and unmirror the sign on the east wall view.
  if(r==='yard'){
   g.save();g.translate(960,0);g.scale(-1,1);sign(g,...House.yardPath.sign,false,'LAKE',night);g.restore()
  }else if(r==='trail'){
   sign(g,114,342,true,'HOME',night);sign(g,1326,340,false,'LAKE',night)
  }else if(r==='lake')sign(g,39,405,true,'TRAIL',night)
  // Fog, storm cloud and heat haze go behind what stands in front.
  if((r==='camp'||r==='meadow'||falls)&&!['rain','fair','still','clear'].includes(ValleyDay.at(s).kind)){
   yield
   yield*WeatherArt.outline({...s,room:r})
  }
  cache.set(key,{variant,el});return el
 }
 function wagon(g,s,v,t,night){
  if(!s.boots){
   oval(g,940,317,21,5,'#2013219f')
   g.save();g.beginPath()
   g.moveTo(934,269);g.lineTo(934,296);g.lineTo(918,312)
   g.lineTo(918,322);g.lineTo(960,322);g.lineTo(960,269);g.clip()
   props(g,1,863,256,104,65,night);g.restore()
  }
  const lit=s.plugged,full=s.battery>=100
  const elapsed=s.calm||v.fx.plugChanged==null?1:clamp((v.t-v.fx.plugChanged)/.45)
  const ease=elapsed*elapsed*(3-2*elapsed),reach=lit?ease:1-ease
  const lift=4*reach*(1-reach),plugX=549-32*reach,plugY=241-11*lift
  g.save()
  // Weight in the loop of rubber, with its shadow on the bumper
  // and gravel. In the stored position both ends hang at the dock.
  const metal=night?'#485675':'#868c80',shine=night?'#8596b3':'#f3e8be',ink='#161522'
  g.lineCap=g.lineJoin='round'
  oval(g,555-13*reach,303,8+14*reach,2.6,'#190f2178')
  g.beginPath();g.moveTo(560,241)
  // The connector lifts clear of its socket before the lower loop
  // comes off the gravel. One continuous curve works in both directions.
  const low=294+10*reach*reach-6*lift,mid=555-14*reach
  g.bezierCurveTo(561,272,563,low,mid,low)
  g.bezierCurveTo(plugX-2,low,plugX,268,plugX,plugY+8)
  g.strokeStyle='#090b1b99';g.lineWidth=6;g.shadowColor='#10091f8a';g.shadowBlur=3
  g.shadowOffsetX=2;g.shadowOffsetY=3;g.stroke();g.shadowColor='transparent'
  g.strokeStyle=ink;g.lineWidth=5;g.stroke();g.strokeStyle=night?'#283046':'#48464a';g.lineWidth=2.9;g.stroke()
  g.strokeStyle=metal;g.lineWidth=.8;g.stroke()
  if(reach>.08){
   // Raised body-coloured flap, recessed socket and orange latch.
   const green=night?'#2a4059':'#8eaa90'
   oval(g,519,242,8.7,8.6,ink);oval(g,519,241,8,7,metal)
   oval(g,519,241,7.2,6.4,'#232330');oval(g,518,241,5.5,4.8,'#0a0d19')
   stroke(g,[512,236,525,236,528,233,514,233,511,235],ink,2)
   stroke(g,[512,235,525,235,527,233,514,233],green,2)
   stroke(g,[513,233,526,233],shine,1)
  }
  oval(g,549,241,3,5,ink)
  g.save();g.translate(plugX,plugY);g.scale(.78+.22*reach,1);g.translate(-517,-241)
  stroke(g,[521,242,518,242,516.5,245,517,253],ink,8)
  stroke(g,[521,241,518,241,516,244,516.5,252],metal,5)
  stroke(g,[521,242,518,242,516,245,516,251],'#363742',3.3)
  fill(g,519,240,1.8,5,night?'#ad7046':'#ed8531')
  fill(g,519,240,1.6,1,shine)
  for(let j=0;j<3;j++)fill(g,514.4,251+j*1.9,5,1,ink)
  stroke(g,[517,239,514,241,514,246],shine,.7)
  g.restore()
  oval(g,560,241,3,4,ink);fill(g,559,239,2,6,metal)
  for(let j=0;j<3;j++)fill(g,557.8,243+j*1.7,4.6,.9,ink)
  fill(g,551,216,12,17,ink);fill(g,552,217,10,15,night?'#142137':'#27363a')
  fill(g,552,217,9,1,metal);fill(g,551,218,.8,13,'#161923');fill(g,557,232,5,.75,shine)
  const charging=lit&&elapsed===1
  const col=charging?full?'#b9e9ff':'#7dffbe':'#ff8b44'
  const bars=Math.floor(s.battery/25),pulse=s.calm?.48:.48+.34*sin(t*4)
  for(let i=0;i<4;i++){
   const y=228-i*3
   fill(g,554,y,5.8,2,'#183e3e')
   if(i>(charging?bars:0))continue
   if(charging&&i===bars)g.globalAlpha=pulse
   fill(g,554,y,5.8,2,col)
   fill(g,554,y,3.5,.8,'#f6ffd7')
   g.globalAlpha=1
  }
  glow(g,557,225,13,charging?'#3dff9c66':'#ff4a1750')
  g.restore()
  eastDoor(g,s,v,night)
  // Brass bell on the stem. Only the thumb lever and clapper move.
  const age=v.fx.bellAt==null?1:v.t-v.fx.bellAt
  const strike=!s.calm&&age>=0&&age<.4?sin(age*45)*Math.exp(-age*8)*3:0
  stroke(g,[707,210,707,206,712,206],ink,2.5)
  stroke(g,[709,207,714+strike,205-strike],metal,1.5)
  oval(g,714+strike,205-strike,1.5,1.25,ink)
  oval(g,707,204.5,5,3.75,ink)
  oval(g,707,204.5,4,3,night?'#77534a':'#ae5b21')
  oval(g,708,203.5,2.8,2,night?'#978782':'#ecad4e')
  fill(g,708,202,1.5,1.5,shine)
  stroke(g,[702,206,712,206],ink,1.5)
  // Rear reflector and its little bracket sit on the end of the rack.
  fill(g,616,226,5.25,2.25,ink)
  fill(g,615,225,4.5,6,ink)
  fill(g,615.75,225.75,2.25,4,night?'#6d3544':'#9e3925')
  fill(g,615.75,225.75,2.25,.75,night?'#b07265':'#ffa451')
  oval(g,736,225,5.6,3.8,'#19121a')
  fill(g,733,222.5,5,1.5,metal);oval(g,739,225,2.1,3.2,metal)
  oval(g,739.5,225,1.5,2.5,night?'#485778':'#94c2bc')
  fill(g,739,223,1.1,1.7,shine)
  if(s.bikeLight){
   g.save()
   g.globalAlpha=night?1:.56
   // A narrow lens, light in the damp air and a pool on the drive.
   // The headlamp points down, away from the cabin wall.
   g.save();g.translate(740,225);g.rotate(.51);g.scale(1,.24)
   glow(g,54,0,79,s.rain>.35?'#fff4ae4c':'#fffaaf29');g.restore()
   g.save();g.translate(868,312);g.scale(1,.24)
   glow(g,0,0,74,'#ffe98869');g.restore()
   glow(g,740,225,31,'#ffe74e96');glow(g,740,225,10,'#ffffb4ee')
   oval(g,740,225,2,3,'#ffffed')
   glow(g,617,227,10,'#f42809bb');fill(g,615.75,225.75,2.25,3,'#ff5530')
   g.restore()
  }
 }
 let leaf,asked
 function eastDoor(g,s,v,night){
  // Whoever waits out here through dusk or dawn has only the last view of
  // the room. Keep it up until the other one is in.
  const [now,last]=night?['music','music-day']:['music-day','music'],f=openFraction(v)
  const img=Scene.art(now)||Scene.art(last)
  if(asked!==now){asked=now;Scene.load?.(now)}
  // Sample one view through the whole doorway. The window is a crop
  // of that view, right down to the player's patches on the desk.
  if(!img&&!f)return
  const inside=img&&Scene.musicPlate(img,s)
  // He stands as tall out here as in there, so the room keeps its own size
  // and its own pixels.
  const x=141+Math.round(((v.viewCenter??480)-480)*.075)
  function room(){
   g.imageSmoothingEnabled=false
   g.drawImage(inside,x,176,88,210,796.5,119.25,66,157.5)
  }
  if(inside){
   g.save();g.beginPath();g.rect(806.25,129.75,43.5,125.25);g.clip()
   g.globalAlpha=night?.91:.72;room()
   g.globalAlpha=1
   fill(g,806,129,44,127,night?'#ff8c2120':'#101f3640')
   g.restore()
  }
  if(!f)return
  // The handle is on the left from outdoors. Turn the painted panel
  // into the room around its right stile, preserving both fixed jambs.
  // Copy only the leaf, in the unmirrored coordinates of the stage.
  if(!leaf){
   leaf=document.createElement('canvas');leaf.width=88;leaf.height=210
  }
  leaf.getContext('2d').drawImage(g.canvas,130,159,88,210,0,0,88,210)
  const angle=f*f*(3-2*f)*1.49,w=Math.round(88*Math.cos(angle))
  const depth=sin(angle)
  g.save()
  fill(g,796.5,119.25,66,157.5,'#2c1a1a')
  if(inside)room()
  fill(g,796.5,119.25,66,157.5,night?'#3819233f':'#1d15294c')
  fill(g,796.5,119.25,66,3,'#26111ec4')
  fill(g,859.5,119.25,3,157.5,'#411f1c')
  fill(g,796.5,274.5,66,2.25,night?'#a35f30':'#d68e45')
  g.translate(796.5,119.25);g.scale(.75,.75)
  g.imageSmoothingEnabled=false
  for(let i=0;i<w;i++){
   const z=depth*i/w
   g.drawImage(leaf,87-Math.floor((i+.5)*88/w),0,1,210,i,Math.round(z*6),1,210-Math.round(z*32))
  }
  fill(g,w,6*depth,6*depth,210-32*depth,'#37191a')
  fill(g,w,7*depth,2*depth,210-33*depth,'#97502c')
  fill(g,w,106,4*depth,9,'#c98b43')
  g.restore()
  if(night){
   g.save();g.globalAlpha=depth;g.translate(835,288);g.scale(1,.43)
   glow(g,0,0,66,'#ffab4687');g.restore()
  }
 }
 // The mail plane, on the lake's own pixel grid. It is over the far water,
 // so the pines on both banks stand in front of it.
 let plane
 function floatplane(g,s,x,y,t,night){
  const W=48,H=26
  if(!plane){
   plane=['body','seen'].map(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')})
   const c=plane[0],ink='#2b2440',cream='#f6d58a',light='#fff1bd',red='#b23a2a',dark='#7d2530',shade='#c08a55'
   // Each row is its height, then where it starts and stops.
   const rows=(ink,list)=>{for(const [y,a,b] of list)fill(c,a,y,b-a,1,ink)}
   rows(ink,[[1,3,8],[2,3,9],[3,3,10],[4,4,11],[5,4,13],[6,4,15],[7,5,24],[8,1,42],[9,1,44],[10,4,45],[11,7,45],[12,11,44],[13,17,42],[14,22,39]])
   rows(red,[[2,4,7],[3,4,8],[4,5,9],[5,5,10],[6,5,11]]);rows(dark,[[6,5,8],[5,9,10]])
   rows(cream,[[8,9,42],[9,6,43],[10,8,44],[11,12,43]]);rows(light,[[8,24,41],[9,38,42]])
   rows(red,[[10,6,44]]);rows(dark,[[10,6,17]]);rows(shade,[[11,10,20],[12,14,43],[13,21,40]])
   rows(ink,[[9,2,6]]);rows(red,[[8,2,8]])
   // Cabin glass under the high wing, with a strut down to the belly.
   rows(ink,[[4,24,38],[5,24,39],[6,24,39],[7,23,40]])
   rows('#8fd0e4',[[5,26,29],[6,26,29],[7,26,29],[5,31,34],[6,31,34],[7,31,34],[5,36,37],[6,36,38],[7,36,39]])
   rows('#d9f6f2',[[5,27,29],[5,32,34]])
   rows(ink,[[1,21,41],[2,20,42],[3,20,42]]);rows(cream,[[2,21,41]]);rows(light,[[1,22,40]]);rows(red,[[2,37,41],[1,37,40]])
   for(const [a,b] of [[26,24],[36,37]])for(let i=0;i<5;i++)fill(c,Math.round(a+(b-a)*i/4),14+i,1,1,ink)
   rows(ink,[[18,17,43],[19,15,45],[20,17,45],[21,21,42]]);rows('#dfe3d6',[[19,18,44]]);rows('#8f9db0',[[20,20,43]])
  }
  const c=plane[1]
  c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H)
  c.drawImage(plane[0].canvas,0,0)
  const turn=[7,4,2,5][Math.floor(t*20)%4]
  fill(c,45,11-turn,1,turn*2,'#dfe9f08c')
  if(s.beachArt==='refined'){
   c.globalCompositeOperation='destination-out'
   c.save();c.translate(-x,-y);LakePines.paint(c);c.restore()
  }
  const draw=q=>{q.save();q.imageSmoothingEnabled=false;q.drawImage(c.canvas,x*.75,y*.75,W*.75,H*.75);q.restore()}
  window.WeatherArt?.settle?WeatherArt.settle(g,s,night,draw,[x*.75,y*.75,W*.75,H*.75]):draw(g)
 }
 // Ripples on the water use the same texture as the still image. Move
 // isolated horizontal bands only, leaving the pilings and shore anchored.
 function lake(g,base,s,v,t,night,dusk){
  const moon=moonshine(s)
  g.save();g.imageSmoothingEnabled=false
  if(s.beachArt==='refined')LakePines.sway(g,s,t,night)
  window.WeatherArt?.lake(g,base,s,v,t,night)
  const wave=1-.93*(window.ValleyDay?.at(s).still||0)
  if(s.beachArt==='clean')BeachShore.wavelets(g,s,t,night,wave)
  if(s.beachArt==='refined')BeachShore.surf(g,s,t,dusk,wave)
  if(Aurora.active(s,night)){
   const now=s.calm?0:t,light=1-.5*s.rain
   Aurora.sky(g,165,-9,631,69,now,light)
   // Break the reflection at the pilings and fishing rod.
   g.save()
   g.beginPath();g.rect(165,120,631,68);g.rect(165,188,59,138);g.rect(347,188,449,138);g.clip()
   Aurora.water(g,165,120,631,206,now,light)
   g.restore()
  }
  for(let i=0;i<105;i++){
   const x=seed(i+5)*889+22,y=Math.floor(126+seed(i+1)*231),a=sin(t*2+9*i)
   if(x<352&&x>169||x<112&&y<243||x<230&&y>271&&window.LowWater?.dry(s))continue
   const w=12+seed(i+3)*38
   g.globalAlpha=.5*Math.abs(a)*wave
   g.drawImage(base,x*4/3,y*4/3,w*4/3,2,x+a*3,y,w,1.5)
   if(i%3===1&&a>.3)fill(g,x,y,w*.2,1.4,night?'#91cdff':'#fff9b9')
  }
  for(let i=0;i<55;i++){
   const x=405+seed(i)*325,y=127+seed(i+3)*208
   const a=clamp(4*sin(t*(2.5+seed(i))+i*12)-3.14)
   if(a>0){
    g.globalAlpha=a*(night?moon:1-.85*s.rain)*wave
    fill(g,x-4,y,9,1.4,'#f7ffff');fill(g,x,y-3,1,7,'#fffbd5')
   }
  }
  g.globalAlpha=1
  if(night&&moon){
   g.globalAlpha=moon
   glow(g,568,25,45,'#93bcff5a');oval(g,568,25,10,10,'#ffeec8');oval(g,564,23,8.6,9,'#385589')
   g.globalAlpha=1
  }
  if(!night&&s.minute<510){
   for(let i=0;i<11;i++){
    const x=(seed(i)*1237+t*5)%1240-142,y=122+i%3*8
    g.save();g.translate(x,y);g.scale(1,.1);glow(g,0,0,156,'#eae8ff66');g.restore()
   }
  }
  if(v.fx.plane!=null&&v.t-v.fx.plane<7&&!s.calm){
   const a=(v.t-v.fx.plane)/7,x=a*1100-70,y=52-19*a+3*sin(a*6)
   floatplane(g,s,Math.round(x*4/3),Math.round(y*4/3),t,night)
  }
  g.restore()
 }
 // Rain greys the view, but not a lamp that is on. These are cut from the dry
 // painting: soft pools around bulbs, [x,y,inner,outer], and lit glass. In
 // art pixels, before the driveway is turned round.
 const burning={
  yard:{pools:[[1191,185,20,88]]},
  station:{pools:[[551,273,15,84]]},
  haltline:{
   pools:[[831,299,16,66],[964,299,16,66],[896,446,8,92]],
   glass:'M549 280H627V363H549Z M638 280H722V363H638Z M733 280H811V363H733Z M985 280H1063V363H985Z M1076 280H1160V363H1076Z M1171 280H1227V363H1171Z M1244 280H1255V363H1244Z M1266 280H1280V363H1266Z M851 411V288Q854 262 896 257Q940 262 944 288V411Z'
  }
 }
 const warm=new Map()
 function lamplit(g,place,day,amount){
  const lit=burning[place];if(!lit)return
  let hit=warm.get(place)
  if(hit?.day!==day){
   const c=document.createElement('canvas');c.width=1280;c.height=720
   const q=c.getContext('2d');q.imageSmoothingEnabled=false
   for(const [x,y,r,R] of lit.pools){
    const pool=q.createRadialGradient(x,y,r,x,y,R)
    pool.addColorStop(0,'#000');pool.addColorStop(.12,'#000000a6');pool.addColorStop(.45,'#00000052');pool.addColorStop(1,'#0000')
    q.fillStyle=pool;q.fillRect(x-R,y-R,2*R,2*R)
   }
   if(lit.glass){q.fillStyle='#000000e8';q.fill(new Path2D(lit.glass))}
   q.globalCompositeOperation='source-in';q.drawImage(day,0,0,1280,720)
   warm.set(place,hit={day,c})
  }
  g.globalAlpha=amount;g.drawImage(hit.c,0,0,960,540);g.globalAlpha=1
 }
 function background(g,img,s,v,t,night,dawn){
  const w=House.width(s.room),r=s.room
  // After dark the day painting would only be covered over.
  const dusk=duskAt(s,night),day=dusk<1&&plate(r,img,false,s)
  const dark=dusk&&plate(r,img,true,s)
  g.save();g.imageSmoothingEnabled=false
  if(r==='trail'||r==='yard')Inlet.draw(g,s,v,t,night)
  if(r==='yard'){g.translate(960,0);g.scale(-1,1)}
  if(day)g.drawImage(day,0,0,w,540)
  const shade=shadeAt(r,s),gloom=shadeAt(r,s,true)
  // The first drops fall while it is still being painted, a stage a frame.
  const begin=(day&&shade||dark&&gloom)&&ahead(r,img,night,s)
  if(day&&shade&&(shade>.2||!begin)){
   const shaded=plate(r,img,false,s,true)
   g.globalAlpha=shade;g.drawImage(shaded,0,0,w,540);g.globalAlpha=1
  }
  // The dock was painted in sunshine. Only its boards need the change.
  if(r==='lake'&&day&&s.rain>.02&&['clean','balanced','refined'].includes(s.beachArt))beachWood.cloudy(g,clamp(1.6*s.rain-.03))
  const m=s.minute,sun=Math.max(clamp((505-m)/132),clamp((m-971)/112))
  if(dark){
   g.globalAlpha=dusk;g.drawImage(dark,0,0,w,540);g.globalAlpha=1
  }
  // Rain cloud hides the moon too, and the patches it leaves on the ground.
  const wet=dark&&gloom&&(gloom>.2||!begin)&&plate(r,img,true,s,true)
  if(wet){
   g.globalAlpha=dusk*gloom;g.drawImage(wet,0,0,w,540);g.globalAlpha=1
  }
  if(r==='lake'){
   lake(g,dusk>.45?gloom>.5&&wet||dark:day,s,v,t,night,dusk)
   // A handful of stones can change between visits to the same bank.
   // Paint them before the shared light, without rebuilding the lake.
   window.Discover?.paint('terrain',g,s,v,t,night)
  }
  if(r==='yard'&&Aurora.active(s,night))Aurora.driveway(g,day||plate(r,img,false,s),s.calm?0:t,1-.5*s.rain)
  if(r==='yard'&&s.yardArt==='refined'){
   g.save();g.translate(960,0);g.scale(-.75,.75)
   YardView.animate(g,s,t,night)
   YardCabin.animate(g,s,t,night)
   YardGravel.animate(g,s,t,night)
   g.restore()
  }
  if(r==='trail'&&s.trailArt==='refined'){
   g.save();g.resetTransform()
   TrailView.animate(g,s,t,night,dawn)
   TrailPath.animate(g,s,t,night,dawn)
   g.restore()
  }
  if(r==='island'&&s.islandArt==='refined'){
   g.save();g.resetTransform()
   IslandWater.animate(g,s,t,night,dawn)
   IslandSand.animate(g,s,t,night,dawn)
   IslandPine.animate(g,s,t,night,dawn)
   g.restore()
  }
  if(r==='spring'&&s.springArt==='refined')FernFalls.exterior(g,dusk>.45?dark:day,s,t,night,dawn)
  window.RoomArt?.animate(g,s,v,t,night,dawn)
  // Which parts are sky is read off the day painting, even after dark.
  const reach={haltline:[690,150,196,96],yard:[330,96,128]}[r]
  if(reach&&(s.rain>.02||reach[3]&&ValleyDay.at(s).fog)){
   const open=day||plate(r,img,false,s),now=s.calm?1:t
   if(dusk<1)WeatherArt.front(g,open,r,s,now,false,reach,1-dusk)
   if(dusk)WeatherArt.front(g,open,r,s,now,true,reach,dusk)
  }
  if(r==='yard')wagon(g,s,v,t,night)
  if(!night&&sun){
   WeatherArt.lowSun(g,0,0,w,540,sun*(1-s.rain)*(1-dusk),s.minute<720)
  }
  if(s.rain>.01){
   if(night){g.globalAlpha=s.rain;fill(g,0,0,w,540,'#2f3e563d');g.globalAlpha=1}
   else WeatherArt.overcast(g,0,0,w,540,s.rain)
  }
  // The lamp by the music room brightens with its own night painting. The
  // others would go dull in the last light and then jump on.
  const last=r==='yard'?0:dusk
  if(!night&&(s.rain>.01||last))lamplit(g,r==='halt'&&s.discover.nightLine?'haltline':r,day||plate(r,img,false,s),Math.max(s.rain*(1-dusk*.35),last))
  if(r==='lake'){
   const x=691,y=43
   if(sin(t*3)>.15){glow(g,x,y,7,'#ff3118ba');fill(g,x-1,y-1,2,2,'#ff6645')}
  }
  if(night&&s.rain<.25&&(r==='lake'||r==='yard')){
   const a=r==='yard'?95:480
   for(let i=0;i<39;i++){
    const x=a+(seed(i)-.5)*(r==='lake'?744:111),y=seed(i+3)*49
    g.globalAlpha=.5+.34*sin(i+t);fill(g,x,y,1.5,1.5,'#fff8d2')
   }
  }
  g.restore()
 }
 function openFraction(v){
  if(v.fx.openSide!=null)return clamp((v.t-v.fx.openSide)*5.7)
  if(v.crossing?.side&&v.crossing.enter)return clamp((v.crossing.at+v.crossing.duration-performance.now())/166)
  return 0
 }
 // The existing right-hand jamb recedes from (953,332) to (931,286).
 // Keep its wood and occlusion intact. The exterior light is a narrow
 // oblique glimpse of trees through the glass, facing away from the house.
 function door(g,s,v,night){
  const yard=Scene.art('yard'),f=openFraction(v)
  const near=953,far=931
  g.save();g.imageSmoothingEnabled=false
  function panel(a,b,u,l,ink){
   const h=x=>111+.765*(x-far),base=x=>282+2.02*(x-far)
   g.beginPath();g.moveTo(a,h(a)+u);g.lineTo(b,h(b)+u)
   g.lineTo(b,base(b)-l);g.lineTo(a,base(a)-l);g.closePath()
   if(ink){g.fillStyle=ink;g.fill()}else g.clip()
  }
  // Raking daylight at the threshold, under the near edge of the casing.
  panel(far,near,0,-5,'#29161b')
  g.beginPath();g.moveTo(930,285);g.lineTo(953,331);g.lineTo(953,338);g.lineTo(927,287)
  g.fillStyle=night?'#5b3428':'#cb8543';g.fill()
  stroke(g,[929,286,953,333],'#ffd485',1)
  stroke(g,[931,286,953,330],'#522b24',1.5)
  function outdoors(){
   if(!yard){fill(g,930,103,25,235,'#344635');return}
   const tex=plate('yard',yard,night,s)
   g.drawImage(tex,3+Math.round(((v.viewCenter??480)-480)*.018),60,26,415,930,109,24,224)
   // Dusk and rain reach the yard as well.
   if(!night)WeatherArt.grade(g,930,109,24,224,s)
  }
  if(f>0){
   g.save();panel(far,near,1,0);outdoors();g.restore()
   const spill=g.createLinearGradient(948,300,866,327)
   spill.addColorStop(0,night?'#ffa84fc4':'#ffebabe0');spill.addColorStop(1,'#ffa23400')
   g.save();g.globalAlpha=f*.68;g.fillStyle=spill
   g.beginPath();g.moveTo(930,286);g.lineTo(953,334);g.lineTo(874,353);g.lineTo(834,306);g.fill();g.restore()
  }
  const left=far+Math.round(f*(near-far)),w=near-left
  if(w>0){
   panel(left,near,0,0,'#2c161d')
   panel(left+1,near,2,3,night?'#632f22':'#a7532a')
   panel(left+2,near,4,7,night?'#7c3922':'#ae5728')
   if(w>5){
    const l=left+.19*w,r=near-.21*w
    panel(l-1,r+1,10,38,'#421c19')
    g.save();panel(l,r,12,41);outdoors()
    fill(g,left,109,w,217,night?'#1013347d':'#1626394a')
    stroke(g,[left,220,954,178],'#a9e5f744',3);g.restore()
    stroke(g,[l,242+2*(l-far),r,242+2*(r-far)],'#ffa955',1.3)
    stroke(g,[l,250+2*(l-far),r,250+2*(r-far)],'#54211f',1)
    stroke(g,[l,269+2*(l-far),r,269+2*(r-far)],'#da7438',1)
   }
   if(w>9){
    const y=203+(left-far)*1.34
    fill(g,left+.5,y,3.5,24,'#29131a');fill(g,left+1,y+1,2,21,'#da8c46')
    stroke(g,[left-5,y+12,left+2,y+9],'#401e20',4)
    stroke(g,[left-5,y+11,left+2,y+8],'#ffcd77',2)
    fill(g,left+1,y+17,1,3,'#31181d')
   }
  }
  g.restore()
 }
 let screen
 function foreground(g,s,v,t,night,dawn){
  g.save()
  if(s.room==='lake'&&s.beachArt==='refined'||s.room==='yard'&&s.yardArt==='refined'||s.room==='island'&&s.islandArt==='refined')LakeFerns.draw(g,s,t,night,dawn)
  const w=House.width(s.room)
  if(s.room==='trail'){
   const camera=(v.viewCenter??w/2)-w/2
   const refined=s.trailArt==='refined'
   // The trunks wait for the path, so the two are not painted in one frame.
   const dull=night?0:shadeAt('trail',s)
   const cloud=dull&&cache.has(look('trail',false,s,true).key)?dull:0
   for(const [base,flip] of [[288,true],[1150,false]]){
    // The cedar roots sit just in front of the path. Step once on
    // the native grid, including when fading the trunk over a walker.
    const x=refined?base-SceneRaster.snap(camera*.09):Math.round(base-camera*.21)
    // Keep the crown and contact at the roots opaque. Ease out
    // the bark over either walker only while their silhouettes overlap.
    const a=clamp((Math.abs(s.p.x-(x+(flip?15:-10)))-49)/45)
    const size=flip?276:303
    // The bark turns into its night painting along with the wood behind it,
    // so only the rain is left to lay over it.
    WeatherArt.settle(g,refined?{minute:720,rain:s.rain*(1-duskAt(s,night))}:s,night,to=>{
    const trunk=target=>refined?TrailCedars.draw(target,x,flip,night,cloud,duskAt(s,night)):
     props(target,2,x-Math.round(size*.46),flip?-39:-20,size,flip?612:599,night,flip)
    const center=refined?x+(flip?15:-10):x
    const b=s.dog?.room==='trail'?clamp((Math.abs(s.dog.x-center)-45)/41):1
    if(a===1&&b===1){trunk(to);return}
    // Composite on a small local surface, preserving the parallax and
    // keeping the ferns solid. Only each walker's own outline opens, so
    // the tree stays whole and nothing behind it bleeds through.
    if(!screen){screen=document.createElement('canvas');screen.width=420;screen.height=720}
    const c=screen.getContext('2d'),left=x-150
    c.save();c.clearRect(0,0,420,720);c.scale(4/3,4/3);c.translate(-left,0)
    trunk(c)
    c.globalCompositeOperation='destination-out'
    const {player,pet={}}=v
    if(a<1&&player){
     c.globalAlpha=(1-a)*(night?.7:.58)
     Daylight.actor(c,s,s.p.x,s.p.y,player,false,s.p.seat,v)
    }
    if(b<1){
     c.globalAlpha=(1-b)*(night?.7:.58)
     Daylight.actor(c,s,pet.x??s.dog.x,pet.y??s.dog.y,{...pet,t:s.calm&&pet.pose!=='walk'?0:pet.t},true,null,v)
    }
    c.restore();to.drawImage(screen,left,0,315,540)
    },[x-160,0,330,540])
   }
   if(refined)TrailCedars.floor(g,camera,s,t,night)
   else for(const [x,wide] of [[132,160],[435,155],[876,138],[1192,174]]){
    props(g,3,Math.round(x-camera*.26),463+seed(x)*30,wide,wide*.96,night,x>800)
   }
   const a=v.t-v.fx.scatter
   if(v.fx.scatter!=null&&a<2.3&&!night){
    for(let i=0;i<4;i++){
     const dt=clamp((a-i*.09)/2)
     const x=728+((i%2?-1:1)*(52+i*23))*(.9+dt*2),y=245-dt*305+9*sin(dt*6+i)
     const wing=sin(t*26+i)*8
     stroke(g,[x-9,y-wing,x,y,x+9,y-wing],'#201b2a',2.8)
    }
   }
  }
  if(s.rain>.01){
   const n=Math.round(420*s.rain*w/960)
   for(let i=0;i<n;i++){
    const depth=seed(74+i),y=(seed(i)*586+t*(215+216*depth))%560,x=seed(i*5+77)*(w+52)-y*.086
    g.globalAlpha=.13+.23*depth
    fill(g,Math.floor(x),Math.floor(y),.87+depth,4+depth*9,'#e2f6ff')
    if(i%4===0&&s.room==='lake'){
     const u=(t*1.8+seed(44+i))%1
     const a=seed(i+77)*960,b=133+seed(i+23)*227
     if(a<213||a>345){
      g.globalAlpha=(1-u)*.6;ring(g,a,b,u*9,'#bfecff')
     }
    }
   }
  }else if(night||s.minute>1040){
   const air=ValleyDay.at(s)
   const count=air.cold?0:air.heat?63:19
   const dusk=clamp((s.minute-1040)/65)*clamp((1430-s.minute)/155)
   for(let i=1;i<=count;i++){
    const x=seed(i)*w+sin(t*.81+i)*25,y=240+seed(i+32)*206+sin(t*1.2+i)*17
    const a=clamp(sin(i*5+t*1.6))
    g.globalAlpha=a*dusk
    if(a>.05){SceneRaster.spark(g,x,y,8,'#b9cf35','#fcff90',2)}
   }
  }else if(!s.calm&&s.room!=='lake'){
   for(let i=0;i<16;i++){
    const x=(seed(i)*w+t*15)%w,y=290+seed(i+12)*160+sin(i+1.3*t)*21
    g.globalAlpha=.5+.25*sin(t+i);fill(g,x,y,1.5,1.5,'#ffeca5')
   }
  }
  g.restore()
 }
 function release(){
  begun=null
  Inlet.release()
  for(const {el} of cache.values())SceneRaster.release(el)
  cache.clear()
 }
 return {background,foreground,door,sign,release,ahead}
})()
