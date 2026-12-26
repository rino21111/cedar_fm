/* The five original dishes are part of the peel painting. When the
   pantry grows, set a walnut serving tray under just the dishes that
   need to move. Keep the painted spoon, enamel, food and tabletop. */
window.PizzaBowls=(()=>{
 'use strict'
 const TAU=Math.PI*2
 const original={
  red:[176,218,119],cheese:[179,487,121],
  salami:[1084,147,90],mushroom:[1085,339,89],basil:[1076,533,91]
 }
 // Alternate the rows so large bowls can interlock, leaving the rim of
 // the peel accessible even when all six optional ingredients are out.
 const left={
  3:[[202,168,80],[147,347,87],[202,529,84]],
  4:[[222,151,73],[132,283,74],[213,417,74],[138,551,72]],
  5:[[220,145,68],[116,243,68],[219,347,68],[117,451,68],[221,555,68]],
  6:[[225,146,65],[113,222,64],[236,305,66],[114,389,66],[236,472,66],[114,554,64]]
 }
 const right={
  1:[[1081,337,100]],
  2:[[1081,220,96],[1081,457,96]],
  3:[[1084,147,90],[1085,339,89],[1076,533,91]],
  4:[[1054,138,73],[1107,281,72],[1054,422,71],[1100,560,67]],
  5:[[1028,134,63],[1113,240,63],[1028,346,63],[1113,452,63],[1028,558,63]]
 }
 function layout(kinds){
  const has=id=>kinds.includes(id)
  const a=['red','gold','cheese','garlic','chili','honey'].filter(has)
  const b=['salami','mushroom','basil','trout','rosemary'].filter(has)
  const places={}
  for(const [list,rack] of [[a,left],[b,right]]){
   list.forEach((id,i)=>places[id]=[...(rack[list.length]?.[i]||original[id])])
  }
  // Retain the incoming order for the controller's number keys.
  return Object.fromEntries(kinds.map(id=>[id,places[id]]))
 }
 // The sun is 1 by day, and fades to nothing after dark or in rain.
 // With the toppings put away the right-hand tray is left bare.
 function draw(board,layout,sun=1,away=false){
  const canvas=document.createElement('canvas')
  canvas.width=1280;canvas.height=720
  const g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  g.drawImage(board,0,0)
  const oval=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const line=(x,y,u,v,w,col)=>{
   g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  const wash=(x,y,w,h,...colors)=>{
   const l=g.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c))
   return l
  }
  function walnut(right){
   const x=right?957:33,w=right?247:283
   const cut=right?'M989 37H1172Q1204 37 1204 69V544Q1204 559 1194 569L1147 624Q1137 636 1122 636H989Q957 636 957 603V70Q957 37 989 37Z'
    :'M167 47H285Q316 47 316 78V604Q316 636 284 636H65Q33 636 33 604V180Q33 165 43 155L145 56Q153 47 167 47Z'
   const wood=new Path2D(cut)
   g.save()
   for(const [dx,dy,col] of [[-7,17,'#210b1069'],[-4,14,'#28111685'],[-1,10,'#37141a'],[0,8,'#67271a'],[0,5,'#9a4421'],[0,0,'#ba773d']]){
    g.save();g.translate(dx,dy);g.fillStyle=col;g.fill(wood);g.restore()
   }
   g.clip(wood)
   // Quarter-turn the donor grain. The edges of the strip are cut
   // inside the floured areas on the face of the actual peel.
   g.save()
   g.translate(x+w+3,34);g.rotate(Math.PI/2)
   g.drawImage(board,435,right?216:187,399,230,0,0,610,w+6)
   g.restore()
   g.globalCompositeOperation='multiply'
   rect(x,35,w,607,wash(x,0,w,0,'#973b31','#c46955','#cd765d','#df9366','#b25f38'))
   g.globalCompositeOperation='source-over'
   rect(x,35,w,607,wash(0,37,0,596,'#ffae4b33','#ac481d08','#5124194a'))
   for(const at of [x+36,x+w-39]){
    rect(at,34,2,604,'#7d2a1594');rect(at+2,34,1,604,'#ffcf8197')
   }
   for(const [weight,col] of [[16,'#f9a85988'],[13,'#5b2314'],[10,'#8d421c'],[6,'#c56f32'],[3,'#ffbc61']]){
    g.strokeStyle=col;g.lineWidth=weight;g.stroke(wood)
   }
   // Continue the light through the leaves that falls across the
   // table. Keep it broken into the same stair-stepped bands.
   g.save()
   if(!right){g.translate(349,679);g.rotate(Math.PI)}
   else g.translate(957,34)
   g.globalCompositeOperation='screen';g.globalAlpha=sun
   for(const [cx,cy,length,thick] of [[5,29,48,21],[31,59,38,14],[133,15,44,15],[161,42,61,21],[199,71,39,16],[181,98,21,13],[231,133,29,17]]){
    for(let i=-length;i<=length;i+=4){
     const top=Math.round((cy-.83*i+Math.sin(i*12)*3)/3)*3
     const height=Math.round(Math.sqrt(1-(i/length)**2)*thick/3)*3
     rect(cx+i,top-height,4,height*2,'#ff962339')
     rect(cx+i,top-height/2,4,height,'#ffbd4046')
    }
   }
   g.restore()
   for(const [u,v] of (right?[[979,57],[1184,57],[980,613],[1120,615]]:[[169,66],[295,90],[55,611],[294,613]])){
    oval(u,v+1,6,6,'#f6ae53');oval(u,v,6,6,'#63281c');oval(u,v-1,4,4,'#cc8d40')
    rect(u-2,v-4,4,2,'#ffde8c');line(u-3,v+1,u+3,v-2,1.6,'#52221a')
   }
   g.restore()
  }
  // Move the blue-edged enamel itself. The spoon's handle is masked
  // separately where it projects over the rim of the red sauce.
  function enamel(id){
   const [u,v,r]=original[id]
   g.save()
   g.scale(90/r,90/r);g.translate(-u,-v)
   const path=new Path2D()
   path.ellipse(u,v,r,r-1,0,0,TAU)
   if(id==='red')path.addPath(new Path2D('M231 137L273 79Q282 69 293 78Q303 86 294 97L248 155Z'))
   g.clip(path)
   g.drawImage(board,0,0)
   g.restore()
  }
  function emptyDish(){
   enamel('salami')
   oval(0,0,81,81,wash(-47,-59,96,130,'#995b36','#cb9161','#f6d091','#ffebae'))
   oval(0,0,74,74,wash(-55,-60,108,104,'#703317','#bd7742','#edbb7a','#dba575'))
   oval(0,0,70,70,wash(-55,-64,106,115,'#8a461f','#dc9a59','#ffcf8e'))
   for(let j=0;j<220;j++){
    const a=j*2.39,r=60+j%20
    rect(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r),1+j%3,1+(j%2),j%3?'#fff9c739':'#74331334')
   }
  }
  function sprig(x,y,tilt,length){
   g.save();g.translate(x,y);g.rotate(tilt)
   line(-1,4,0,-length,4,'#291c17b3')
   line(0,3,0,-length,2,'#91632c')
   for(let j=0;j<14;j++){
    const sign=j%2?1:-1,dy=-length*(j/16)
    const n=(14-j)*.4+10+Math.round(2*Math.sin(j*17))
    const dx=Math.round(sign*n*(.55+.21*Math.cos(j*12)))
    line(-2,dy+4,dx-1,dy-n+3,6,'#182615a7')
    line(0,dy+1,dx,dy-n,5,'#193619')
    line(0,dy,dx,dy-n,3,sign>0?'#669438':'#407933')
    line(dx*.53,dy-n*.5,dx,dy-n-1,1.66,j%3?'#b6cf59':'#f0dd7a')
   }
   g.restore()
  }
  function garnish(id){
   const n=id==='rosemary'?6:id==='garlic'?15:id==='trout'?12:13
   oval(0,0,66,66,wash(-47,-46,74,86,'#582115','#813e1c','#c78447'))
   g.save()
   g.beginPath();g.arc(0,0,75,0,TAU);g.clip()
   for(let i=0;i<n;i++){
    const angle=i*2.3999+.4,d=51*Math.sqrt((n-1-i)/n)
    const k=(id==='rosemary'?2.25:2.08)+i%4*.12
    if(i===Math.floor(n*.65)){
     // Short falls of shadow between one handful and the next.
     oval(0,0,72,72,wash(48,-48,-87,80,'#32060d08','#4e0a1344','#2d060a77'))
    }
    g.save();g.translate(Math.cos(angle)*d,Math.sin(angle)*d)
    g.rotate(Math.sin(i*37)*1.57);g.scale(k,k)
    PizzaPie.garnish(g,id)
    g.restore()
   }
   if(id==='rosemary'){
    sprig(-44,32,.62,74);sprig(23,41,-.47,84)
   }
   if(id==='chili'){
    for(let i=0;i<14;i++){
     const x=Math.floor(Math.cos(i*27)*64),y=Math.floor(Math.sin(i*27)*64)
     oval(x,y+1,2.6,3,'#661a0cb3');oval(x,y,2.3,2.2,'#fff396')
    }
   }
   g.restore()
  }
  function gold(){
   g.save();g.scale(.735,.735)
   // The second sauce is crushed gold tomatoes. Use the same spatters,
   // spice flecks and highlight pattern as the first bowl.
   g.beginPath();g.arc(0,0,99,0,TAU);g.clip()
   const mash=document.createElement('canvas')
   mash.width=mash.height=198
   const m=mash.getContext('2d')
   m.drawImage(board,79,121,193,193,0,0,198,198)
   try{
    const puree=m.getImageData(0,0,198,198),data=puree.data
    // Mirror the lower swirls across the submerged spoon. The flecks of
    // oregano and the fine sunlit highlights stay visible in the gold.
    const raw=data.slice()
    for(let i=0;i<data.length;i+=4){
     const x=i/4%198-99,y=Math.floor(i/792)-99
     const j=y<6&&x>-24&&x+y>-56?raw.length-i-4:i
     const t=(raw[j]*.62+raw[j+1]*.33+raw[j+2]*.05)/255
     data[i]=120+231*t;data[i+1]=33+239*t;data[i+2]=7+151*Math.pow(t,5)
    }
    m.putImageData(puree,0,0)
    g.drawImage(mash,-99,-99)
   }catch(e){
    // A local file: preview can restrict pixel access to the peel.
    if(e.name!=='SecurityError')throw e
    oval(0,0,99,99,wash(-55,-83,55,175,'#b0510a','#ffaf12','#db7214'))
   }
   for(let j=0;j<102;j++){
    const a=j*2.39,r=Math.sqrt(j)*9.6,x=Math.cos(a)*r,y=Math.sin(a)*r
    oval(x,y,1.3+j%2,1+j%3,j%3?'#fff09894':'#aa4216a5')
   }
   g.restore()
   // Face the spoon out to the left so it clears the other bowls.
   // Stop at the rippled edge of the sauce inside the spoon.
   g.save();g.scale(-90/119,90/119);g.translate(-176,-218)
   line(231,160,277,95,24,'#41210e60')
   g.clip(new Path2D('M157 214Q165 193 187 185Q204 179 212 172L272 82Q282 69 294 79Q301 88 294 95L227 173Q223 180 221 195Q221 216 211 224L213 213Q204 204 193 202Q171 193 157 215Z'))
   g.drawImage(board,0,0)
   g.restore()
  }
  function honey(){
   g.save()
   // Honey crock with a ribbed fruitwood dipper in the sauce spoon's slot.
   oval(0,0,103,102,'#ffdda2')
   oval(0,0,100,100,'#9b4d13')
   oval(0,0,98,98,wash(-18,-102,64,196,'#612212','#a5370a','#d97c08','#f6aa0c','#e27801'))
   for(let j=0;j<7;j++){
    g.beginPath();g.ellipse(0,0,24+j*11,19+j*11,.1,j*.6,3.85+j*.6)
    g.lineWidth=j%2?3:1.8;g.strokeStyle=j%3?'#fff07d7e':'#9c2c10a3';g.stroke()
   }
   for(let i=0;i<43;i++){
    const x=Math.cos(i*3.81)*77,y=Math.sin(i*51)*45
    oval(x,y,1+i%2,1+i%3,'#fbb93fbd');rect(x,y+1,2,1,'#ffe688')
   }
   for(let i=0;i<45;i++){
    const x=Math.cos(6.37*i)*91,y=Math.sin(6.37*i)*91
    oval(x,y+1,1+i%2,1,'#ffca3997')
   }
   g.rotate(.665);g.translate(3,0);oval(-2,9,28,37,'#71140088')
   line(-2,-23,-1,-96,22,'#62311f');line(-1,-23,-1,-102,18,'#c47736');line(5,-22,4,-101,4,'#f7b054')
   line(-5,-28,-4,-66,1.5,'#8f491c');line(0,-53,1,-100,1.2,'#935219')
   for(let n=0;n<3;n++)line(-11,-31-n*5,8,-31-n*5,2.1,'#682619')
   for(let i=-2;i<=2;i++){
    const w=24-Math.abs(i)*2
    oval(0,i*10,w,11,'#803110');oval(0,i*10-3,w-1,9,'#e88823');oval(4,i*10-4,w-7,4,'#ffc341')
   }
   oval(8,12,6,29,'#e4920bba');oval(10,23,3,15,'#ffed75')
   g.restore()
  }
  function bowl(id,[x,y,r]){
   g.save();g.translate(x,y);g.scale(r/90,r/90)
   for(const [u,v,radius,color] of [[-5,13,95,'#2e100d3d'],[-3,9,93,'#300e1057'],[-1,5,91,'#421118a2'],[0,0,90,'#331714']]){
    oval(u,v,radius,radius-1,color)
   }
   if(id==='red')line(42,-45,79,-92,19,'#48241882')
   if(original[id])enamel(id)
   else{
    emptyDish()
    if(id==='gold')gold()
    else if(id==='honey'){g.scale(.71,.71);honey()}
    else garnish(id)
   }
   g.restore()
  }
  if(!layout){
   // After baking the honey replaces the sauce on the original table.
   g.save();g.translate(176,219);honey();g.restore()
  }else{
   for(const right of [false,true]){
    const items=Object.entries(layout).filter(([,p])=>(p[0]>640)===right)
    if(away&&right){walnut(right);continue}
    if(items.every(([id,[x,y]])=>original[id]?.[0]===x&&original[id][1]===y))continue
    walnut(right)
    items.sort((a,b)=>a[1][1]-b[1][1])
    for(const [id,pos] of items)bowl(id,pos)
   }
  }
  return canvas
 }
 function finish(board,places,sun=1){
  const right=Object.keys(places).filter(id=>places[id][0]>640)
  return draw(draw(board,layout(['red','cheese',...right]),sun),null,sun)
 }
 // The painting stops where a widescreen would. Lay more of the same
 // table around it: ax boards' length at each side, ay above and below.
 function table(board,ax,ay){
  const canvas=document.createElement('canvas')
  canvas.width=1280+2*ax;canvas.height=720+2*ay
  const g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  g.translate(ax,ay)
  const noise=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)}
  // Clean lengths of the painted planks, folded so that they repeat
  // without a join.
  function timber(x,y,w,h){
   const tile=document.createElement('canvas')
   tile.width=2*w;tile.height=2*h
   const t=tile.getContext('2d')
   for(const u of [1,-1])for(const v of [1,-1]){
    t.setTransform(u,0,0,v,u<0?2*w:0,v<0?2*h:0)
    t.drawImage(board,x,y,w,h,0,0,w,h)
   }
   return g.createPattern(tile,'repeat')
  }
  const woods=[timber(905,645,195,71),timber(136,4,214,66)],crack=timber(900,632,190,12)
  // Each row stops at its own length, so new grain runs into the old.
  function plank(x,y,w,h,k,left=0,right=0){
   g.save();g.beginPath()
   for(let r=0;r<h;r+=2){
    const a=2*Math.round(noise(r+k*41)*left/2),b=2*Math.round(noise(r*1.7+k*23)*right/2)
    g.rect(x+a,y+r,w-a-b,Math.min(2,h-r))
   }
   g.clip();g.translate(k*137%600,y);g.fillStyle=woods[k&1]
   g.fillRect(-1300,0,3400,h);g.restore()
  }
  // The same grain inside a drawn outline. Sunlight ends on a curve
  // like this, the way it does at the edge of a leaf's shadow.
  function grain(outline,y,k){
   g.save();g.clip(outline);g.translate(k*137%600,y);g.fillStyle=woods[k&1]
   g.fillRect(-1300,0,3400,1000);g.restore()
  }
  const drift=i=>Math.round((Math.sin(i*.043)*11+Math.sin(i*.117+2)*7+Math.sin(i*.31)*3)/2)*2
  function seam(x,y,w){
   g.save();g.translate(0,y-6);g.fillStyle=crack
   g.fillRect(x,0,w,12);g.restore()
  }
  // Fold the painting outwards over one of its edges, inside an outline.
  function mirror(outline,down=0,across=null){
   g.save();g.clip(outline)
   if(across==null){g.translate(0,down);g.scale(1,-1)}
   else{g.translate(across,0);g.scale(-1,1)}
   g.drawImage(board,0,0);g.restore()
  }
  const strip=(x,y,w,h)=>{const p=new Path2D();p.rect(x,y,w,h);return p}
  if(ay){
   mirror(strip(0,-60,1280,60))
   plank(-40,-60,190,60,1,0,30)
   plank(470,-60,340,60,3,30,30)
   // The cork has a top after all.
   const cork=new Path2D();cork.ellipse(51,0,20,7,0,Math.PI,TAU)
   mirror(cork)
   const shade=new Path2D()
   for(let x=840;x<1280;x+=2){const d=24+drift(x);shade.rect(x,-60,2,60-d)}
   grain(shade,-60,1)
   mirror(strip(0,720,1280,70),1440)
   const low=new Path2D()
   for(let x=120;x<400;x+=2){const d=23+drift(x);low.rect(x,720+d,2,70-d)}
   grain(low,720,2)
   plank(-40,720,200,70,2,0,30)
   plank(1040,720,240,70,4,30)
   mirror(new Path2D('M0 720H58L38 728L14 732L0 733Z'),1440)
   let y=-60,k=5
   while(y>-ay){seam(0,y,1280);plank(0,y-154,1280,148,k++);y-=154}
   y=790
   while(y<720+ay){seam(0,y,1280);plank(0,y+6,1280,148,k++);y+=154}
   // The handle runs on toward whoever is holding it.
   for(let y=720;y<720+ay;y+=18)g.drawImage(board,585,700,106,18,585,y,106,18)
  }
  if(ax){
   const seams=[92,240,394,638]
   let k=2
   // Sun and grain cross the right-hand edge before the new boards
   // begin. Below them the basil only needs its tips.
   mirror(strip(1280,0,96,565),0,2560)
   for(const [i,y] of [0,...seams].entries()){
    const end=seams[i]??720
    plank(-ax,y,ax,end-y,k++)
    if(i>3)plank(1280,y,ax,end-y,k++)
    else{
     const far=new Path2D()
     for(let v=y;v<end;v+=2)far.rect(v<565?1310+drift(v):1280,v,ax,2)
     grain(far,y,i===3?k++|1:k++)
    }
   }
   for(const y of seams){seam(-ax,y,ax);seam(1280,y,ax)}
   // The lowest basil leaf was cut short, and gets its tip back.
   g.fillStyle='#2a100fa0';g.fill(new Path2D('M1280 634L1294 646L1301 667L1280 662Z'))
   mirror(new Path2D('M1280 627L1284 629L1289 635L1294 644L1298 658L1290 656L1280 656Z'),0,2560)
   // The cloth is folded under a little way past the old edge.
   const hem='L-14 91L-28 101L-37 128L-33 190L-42 262L-37 344L-46 430L-41 508L-50 590L-45 660L-54 722'
   const fold=new Path2D('M0 97'+hem+'H0Z'),edge=new Path2D('M0 97'+hem)
   g.save();g.translate(-7,7);g.fillStyle='#1c070c80';g.fill(fold);g.restore()
   mirror(fold,0,0)
   g.save();g.clip(fold);g.lineJoin='round'
   for(const [w,col] of [[16,'#4b0d1452'],[7,'#6d141d'],[4,'#c94a4c']]){
    g.lineWidth=w;g.strokeStyle=col;g.stroke(edge)
   }
   g.restore()
  }
  g.drawImage(board,0,0)
  return canvas
 }
 return {layout,paint:draw,finish,table}
})()
