/* The two cedars between the camera and the path. Each trunk and its
   roots share an anchor so the bark can part around either walker. */
window.TrailCedars=(()=>{
 'use strict'
 const {round,abs,min,max,sin,cos}=Math
 const cache=new Map()
 const ink='#10192a'
 const bark=['#14192b','#201c2d','#2e202c','#402430','#522e31','#693735','#82452f','#9f5431','#be6730','#d9893d','#efad4d']
 const moss=['#132733','#173b38','#27503c','#556a2d','#7a8b31','#b7b13b','#d6ce55']
 function tile(w,h){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  return a.getContext('2d')
 }
 // Old branch collars push the grain out around the knot. Every furrow
 // runs from the crown into one of the buttresses at ground level.
 function trunk(g,left,shaded){
  const {box,noise}=SceneRaster.pens(g),shape=SceneRaster.shape(g)
  const pitch=left?3:11,side=left?1:-1
  const knots=left?[[.68,186,33],[.35,446,15]]:[[.31,325,23]]
  const seams=[0,.045,.112,.16,.25,.338,.398,.49,.535,.615,.7,.75,.85,.94,1]
  function at(u,y){
   const f=max(0,(y-476)/244)
   const span=(left?106:118)+y*.016+f*f*(left?118:132)
   let x=200+side*(13*(1-y/720)-f*8)+span*(u-.5)
   x+=2.2*sin(y*.014+pitch+u*5)+1.4*sin(y*.035+u*10)+.6*sin(y*.084+u*37)
   for(const [k,h,r] of knots){
    const d=u-k
    x+=Math.sign(d)*r*.36*max(0,1-abs(d)*4)*max(0,1-abs(y-h)/(2*r))**2
   }
   return round(x)
  }
  for(let y=0;y<720;y++){
   const l=at(0,y),r=at(1,y)
   box(l-2,y,r-l+4,1,ink)
   for(let i=0;i<seams.length-1;i++){
    const u=seams[i],x=at(u,y),w=at(seams[i+1],y)-x
    if(w<1)continue
    const run=sin(y*.018+i*2.9)+.68*sin(y*.076+i*11)+.36*sin(y*.147)
    const light=left?u:1-u
    const gap=y+(x-200)*.55+run*4
    const beam=left?(gap>264&&gap<299||gap>327&&gap<340):(gap>395&&gap<423||gap>448&&gap<454)
    const tone=round(1+3.2*light+1.4*noise(i+pitch)+.56*run+y/900+(beam&&light>.49&&!shaded?2.6:0))
    const shade=n=>bark[min(10,max(0,tone+n))]
    const crack=min(w-1,max(1,round(w*.22+run)))
    box(x,y,w,1,shade(-1))
    box(x,y,crack,1,shade(-3))
    box(x+crack,y,max(1,round((w-crack)*.59)),1,shade(0))
    if(run>-.18&&w>4)box(x+crack,y,run>.9?2:1,1,shade(1))
    if(run<-.76&&light>.32)box(x+w-2,y,1,1,shade(1))
   }
   if(sin(y*.025+pitch)>.2)box(left?r:l-1,y,1,1,'#b46a3a')
  }
  for(const [u,h,r] of knots){
   const x=at(u,h),p=shape(x,h,r/39,r/31)
   p('#231827',-2,-38,4,-19,9,-11,11,3,5,13,3,21,2,32,-4,18,-9,12,-12,1,-8,-12,-4,-18)
   p('#703935',-2,-25,2,-15,8,-8,9,3,4,13,1,17,-6,11,-9,-2,-6,-13)
   p('#b0643d',-3,-16,4,-10,6,-6,4,2,-1,9,-6,5,-8,-2)
   p('#271b27',-1,-12,4,-7,5,-2,1,7,-4,5,-6,-2)
   p('#4d2c32',-2,-6,2,-7,3,-1,0,4,-3,1)
   p('#db8640',-6,12,1,16,6,10,3,17,1,21)
  }
  // A stepped moss edge follows the damp, darker side of the bole.
  for(const [i,u] of (left?[.06,.52,.87]:[.14,.26,.8,.91]).entries()){
   const top=510+round(noise(i+pitch)*103)
   for(let y=top;y<720;y++){
    const size=round((y-top)*.121+1.5*sin(y*.13)+2*sin(y*.063))
    if(size<1)continue
    const x=at(u,y)-round(size/2)
    box(x,y,size,1,moss[1]);box(x+1,y,size*.56,1,moss[2])
    if(noise(y*8+i)>.68)box(x+size-2,y,2+noise(y)*4,3,moss[i%2?4:3])
   }
  }
 }
 // Each root spreads along the soil before it disappears beneath a
 // stone. Taper the ridge, the reflected edge and its contact together.
 function buttress(g,x,y,dir,z){
  const p=SceneRaster.shape(g)(x,y,dir*z,z)
  p(ink,0,-92,15,-64,25,-34,42,-24,54,-11,97,1,114,19,63,13,29,25,-19,21,-13,6,-1,-28)
  p('#46252c',1,-89,13,-63,22,-33,39,-24,52,-9,96,3,109,16,62,9,25,19,-14,12,-2,-10)
  p('#743831',4,-73,17,-37,23,-27,37,-22,48,-10,78,1,55,-2,33,-13,22,-13,9,-30)
  p('#a45732',9,-59,19,-32,27,-24,38,-21,44,-14,29,-20,19,-20,15,-31)
  p('#211a2a',8,-26,20,-10,35,-5,42,4,31,1,17,6,10,13,10,-2)
  p('#5b3431',10,-21,19,-10,37,-2,29,-2,18,1)
  p('#363329',16,-36,27,-35,26,-31,41,-27,44,-21,55,-20,69,-8,86,-4,56,-5,46,-10,37,-10,35,-16,21,-19)
  p(moss[3],16,-41,29,-36,25,-32,42,-29,40,-26,50,-25,57,-16,70,-10,63,-8,48,-13,44,-18,31,-18,33,-22,20,-26)
  p(moss[4],17,-40,25,-36,22,-33,41,-28,39,-26,49,-25,44,-21,32,-23,30,-26,20,-29)
  p(moss[5],23,-35,31,-34,39,-29,28,-30)
 }
 function shade(g,night){
  if(!night)return
  SceneRaster.dusk(g,'#0c1e46ae',.8)
 }
 function tree(left,night,shaded=night){
  const g=tile(400,720),p=SceneRaster.shape(g)
  const branch=p(200,left?127:104,left?-1:1,1)
  branch(ink,30,7,77,-44,146,-78,189,-135,181,-132,135,-99,58,-67,16,-50)
  branch('#472932',33,0,66,-39,118,-74,160,-92,170,-110,105,-82,44,-57)
  branch('#82462f',47,-33,64,-56,113,-77,76,-55)
  // Fans of flattened needles are heavier below the branch.
  for(let j=0;j<9;j++){
   const f=(j*7)%9,b=left?-1:1
   const x=200+b*(74+f*13),y=(left?70:47)-f*8+round(16*sin(3*j))
   const a=p(x,y,b*(.62+.23*sin(j*4)),.8+.29*cos(f+left))
   a(ink,-25,-35,5,-27,26,3,21,2,32,26,28,24,31,37,14,23,4,32,-1,30,-6,45,-12,33,-21,42,-19,19,-30,26,-28,1,-40,7)
   a('#0e383d',-23,-33,4,-20,20,0,15,-1,25,24,9,12,3,24,-2,20,-5,37,-10,22,-20,35,-16,9,-27,21,-24,-3,-34,2)
   a('#175446',-18,-31,1,-20,12,4,5,0,2,14,-5,5,-8,21,-9,5,-19,18,-15,-6,-25,1)
   a('#427443',-16,-29,-2,-17,-1,-10,-8,-12,-15,1,-14,-11,-23,-8)
   if(j%3===1)a('#92a23b',-16,-26,-4,-17,-14,-19,-20,-15)
  }
  trunk(g,left,shaded)
  buttress(g,144,left?667:681,-1,left?.89:1.07)
  buttress(g,240,left?686:658,1,left?1.06:.95)
  buttress(g,left?194:212,731,left?-1:1,1.12)
  // The front root crosses the lower trunk where the other two split.
  // A shaded pocket along the soil keeps the outer roots planted.
  for(const [x,y,d] of [[80,left?678:699,-1],[311,left?703:671,1]]){
   const a=p(x,y,d)
   a('#18212b',-14,3,18,0,40,5,51,22,75,35,47,49,-28,54,-46,21)
   a('#253d34',-12,4,28,4,51,28,8,14,-18,25,-34,22)
   a('#46622e',-8,5,13,2,21,8,28,7,42,19,17,14,5,15,-13,11)
  }
  shade(g,night)
  return g.canvas
 }
 // `cloud` fades the bars of sun on the bark, from 0 to 1.
 function draw(g,x,left,night,cloud=0,dusk=0){
  const id=2*Number(left)+Number(night)
  if(!cache.has(id))cache.set(id,tree(left,night))
  g.save();g.imageSmoothingEnabled=false;g.scale(.75,.75)
  const at=round((x+(left?15:-10))*4/3)-200
  g.drawImage(cache.get(id),at,0)
  if(cloud&&!night){
   const dull=4+Number(left)
   if(!cache.has(dull))cache.set(dull,tree(left,false,true))
   g.globalAlpha=cloud;g.drawImage(cache.get(dull),at,0)
  }
  if(dusk>0&&!night){
   const dark=2*Number(left)+1
   if(!cache.has(dark))cache.set(dark,tree(left,true))
   g.globalAlpha=dusk;g.drawImage(cache.get(dark),at,0)
  }
  g.restore()
 }
 function ahead(night){
  const id=[0,2].map(n=>n+Number(night)).find(n=>!cache.has(n))
  if(id==null)return false
  cache.set(id,tree(id>1,night))
  return true
 }
 // The rhizomes follow the front edge of the camera plane. Use the
 // lake's leaf construction with different arcs on either side of a rock.
 const fans=[
  [[99,44,68,16,78,7,12,0],[95,66,52,43,34,9,13,1],[102,107,49,77,15,11,14,3],[107,107,38,163,45,10,15,2],[110,160,77,197,74,9,13,1],[110,153,75,180,99,6,10,0],[106,93,70,52,83,8,13,2]],
  [[90,50,88,9,90,7,10,1],[93,72,38,42,22,11,13,2],[99,122,49,136,17,10,13,3],[93,142,56,190,64,9,13,1],[102,158,84,206,86,8,11,2],[97,97,79,75,51,9,10,0]],
  [[98,51,83,14,61,9,13,1],[97,65,50,80,29,10,12,3],[100,146,43,186,37,11,15,1],[103,163,71,198,81,10,14,3],[108,118,46,98,18,10,12,2],[95,74,73,35,82,8,11,0]]
 ]
 // Three overlapping crowns cover the opening in the fence. Bake these
 // before the time and weather passes so the dog's brush can lift the
 // actual leaves from the frame, just as on the original path.
 let forkPlant
 function fork(g,x,y){
  forkPlant??=LakeFerns.stand([
   [75,46,57,9,58,10,15,0],[80,58,26,23,37,11,16,1],
   [101,99,23,63,14,12,17,3],[124,122,48,199,45,12,17,1],
   [135,149,64,211,58,12,16,3],[101,118,12,149,17,12,17,2],
   [104,93,57,39,62,11,15,2],[108,151,47,185,65,10,15,3],
   [125,161,85,211,86,11,15,1],[96,89,81,21,90,9,17,1],
   [111,127,51,115,36,9,15,3],[106,113,78,161,82,9,13,2],
   [105,97,76,61,85,8,14,3],[118,101,94,129,111,6,10,0]
  ])
  g.save();g.resetTransform();g.imageSmoothingEnabled=false
  const u=round(x*4/3),v=round(y*4/3)
  const {oval}=SceneRaster.pens(g)
  oval(u,v-7,103,8,'#280f205c');oval(u,v-9,68,7,'#1d1225ae')
  for(const {art} of forkPlant.plants)g.drawImage(art,u-110,v-131,220,127)
  g.restore()
 }
 const groups=[]
 function floor(g,camera,s,t,night){
  g.save();g.scale(.75,.75);g.imageSmoothingEnabled=false
  for(const [i,[x,y]] of [[41,690],[128,724],[260,759],[540,725],[736,755],[1149,753],[1420,723],[1650,760],[1814,736],[1892,695]].entries()){
   const id=(i*5+1)%fans.length
   const plants=groups[i]??=LakeFerns.stand(fans[id],i*1.29)
   const art=LakeFerns.render(plants,s,t,night)
   const root=round(x-camera*.18)
   const w=i===0||i===9?280:220
   g.drawImage(art,root-w/2,y-120,w,120)
  }
  g.restore()
 }
 return {draw,floor,fork,ahead}
})()
