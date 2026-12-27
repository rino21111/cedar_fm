// The tea house and pizza close-ups were painted with sun coming through
// the leaves. This takes the patches off the wood and the cloth after dark
// and in rain. The grain, the pots and the plants keep their own colours.
const LeafLight=(()=>{
 const W=1280,H=720
 const kettle=[49,300,50,236,79,189,129,159,186,147,250,159,304,196,318,243,318,282,382,286,384,314,354,350,334,379,334,511,47,511]
 const tap=[93,36,143,33,145,13,280,14,280,50,217,54,220,156,180,156,177,120,125,120,94,93]
 const jars=[333,126,350,121,350,43,371,6,775,6,791,43,791,127,817,179,817,206,333,206]
 const pot=[391,314,409,280,457,273,493,244,621,244,646,301,679,284,713,289,713,311,679,375,659,404,643,446,593,468,514,468,464,432,443,401,400,371]
 const cup=[743,400,754,300,786,284,864,284,899,307,897,371,910,414,901,451,829,479,757,456]
 const tray=[47,371,334,371,334,511,47,511]
 const ivy=[786,0,960,0,960,93,921,143,921,257,857,257,829,179,807,71]
 const bowl=(x,y=267.9,rx=148,ry=148)=>Array.from({length:80},(_,i)=>i%2?y+Math.sin((i-1)*Math.PI/40)*ry:x+Math.cos(i*Math.PI/40)*rx)
 const wheel=bowl(479.3,355.7,303,81.5)
 // Each area is [left,top,right,bottom,...shapes to leave alone].
 // Patches are measured against the shade along the same row, so an
 // area should not mix two materials side by side.
 const areas={
  teawater:[[0,0,960,235.7,kettle,tap,jars,ivy],[0,235.7,960,508,kettle,pot,cup,ivy],[0,508,960,540,kettle]],
  teacoals:[[0,0,960,235.7,tap,jars,ivy],[0,235.7,960,508,tray,cup,ivy],[0,508,960,540,tray]],
  teabowls:[[0,0,960,90,[0,0,236,0,264,50,186,90,0,90]],
   [0,90,960,464,bowl(167.9),bowl(477.9),bowl(787.9),[0,90,182,90,175,100,43,100,32,121,0,121]],
   [0,464,960,540]],
  clayshelf:[[0,0,843,540,[0,0,151,0,132,64,107,100,50,107,25,179,0,179],
   [39,247,118,247,93,316,41,316],[39,430,118,430,93,499,41,499]]],
  claywheel:[[187,0,750,336,wheel,[187,10,214,50,214,186,187,186],[187,171,230,171,218,357,187,357]],
   [0,336,960,540,wheel,[0,336,216,336,216,352,171,360,171,457,0,457],[179,386,132,486,136,519,829,519,832,479,768,386],[743,329,960,329,960,357,921,367,875,367,871,346]]],
  peel:[[240,0,960,182,bowl(478.5,247,235,235),bowl(813,109,71,71),[225,80,285,80,285,132,225,132],[670,75,715,75,715,112,670,112]],
   [84,481,440,540,[0,481,84,481,101,530,90,540,0,540]]],
  blendbook:[[0,0,960,540,[43,8,917,8,917,494,43,494],[464,490,495,490,495,537,464,537]]],
  stationwall:[[159,165,447,383,[270,234,348,234,348,333,270,333],[309,167,376,167,376,201,371,201,371,217,326,217,309,195],[410,179,419,179,425,193,423.5,217,418,220.5,410,220.5,404.5,217,403,193]]],
  stationfloor:[[0,385,960,540]],
  shedroof:[[157,78,749,157,[150,70,201,78,156,158,150,158],[697,78,760,70,760,160,749,158],[600,70,638,70,638,104,600,104]]],
  oak:[[98,0,440,372,[75,67,108,67,135,80,168,112,167,160,138,200,102,260,75,287],[75,0,215,0,198,20,198,57,168,37,118,32,95,43,75,67],
   [342,112,342,53,358,23,392,10,440,0,440,112],[348,112,322,190,331,285,376,326,440,360,440,112]]]
 }
 // Ivy, ferns and pipes cross these boards. Tell the wood by its colour:
 // how much more red than green, and than blue, there is in it.
 const boards={stationwall:[1.18,1.18],stationfloor:[1.18,1.18],shedroof:[1.01,.8],oak:[.93,.94]}
 const cels=new Map()
 // Average R pixels each way, so a line of grain is not taken for shade.
 // Crisp leaf shapes need a closer look than broad shafts of sun.
 function tone(q,c,area,R,timber){
  c.clearRect(0,0,W,H)
  const [left,top,right,bottom,...keep]=area,k=W/960
  c.fillRect(left*k,top*k,(right-left)*k,(bottom-top)*k)
  // One at a time, so that shapes which overlap don't cancel out.
  c.globalCompositeOperation='destination-out'
  for(const v of keep){
   c.beginPath()
   for(let i=0;i<v.length;i+=2)c.lineTo(v[i]*k,v[i+1]*k)
   c.fill()
  }
  c.globalCompositeOperation='source-over'
  const mask=c.getImageData(0,0,W,H).data
  if(timber)for(let i=0;i<q.length;i+=4)if(q[i]<q[i+1]*timber[0]||q[i]<q[i+2]*timber[1])mask[i+3]=0
  const sum=new Float32Array(W*4),near=new Float32Array(W*4),lit=new Uint8Array(W),bins=new Uint32Array(256)
  const from=q.slice(),shades=[]
  const add=(y,n)=>{
   if(y<0||y>=H)return
   for(let x=0,i=y*W*4;x<W;x++,i+=4)if(mask[i+3]>127){
    const j=x*4;sum[j]+=n*from[i];sum[j+1]+=n*from[i+1];sum[j+2]+=n*from[i+2];sum[j+3]+=n
   }
  }
  function rows(visit){
   sum.fill(0)
   for(let y=0;y<R;y++)add(y,1)
   for(let y=0;y<H;y++){
    add(y+R,1);add(y-R-1,-1)
    let r=0,g=0,b=0,n=0,count=0
    for(let x=-R;x<W;x++){
     const a=(x+R)*4,z=(x-R-1)*4
     if(x+R<W){r+=sum[a];g+=sum[a+1];b+=sum[a+2];n+=sum[a+3]}
     if(z>=0){r-=sum[z];g-=sum[z+1];b-=sum[z+2];n-=sum[z+3]}
     if(x<0||mask[(y*W+x)*4+3]<=127)continue
     const j=x*4;near[j]=r/n;near[j+1]=g/n;near[j+2]=b/n
     lit[x]=near[j]*.3+near[j+1]*.59+near[j+2]*.11;count++
    }
    if(count>=30)visit(y,count)
   }
  }
  rows((y,count)=>{
   bins.fill(0)
   for(let x=0;x<W;x++)if(mask[(y*W+x)*4+3]>127)bins[lit[x]]++
   let low=-1,mid=0,total=0
   for(let v=0;v<256;v++){
    total+=bins[v]
    if(low<0&&total>count*.15)low=v
    if(total>=count*.5){mid=v;break}
   }
   let r=0,g=0,b=0,n=0
   for(let x=0;x<W;x++)if(mask[(y*W+x)*4+3]>127&&lit[x]>=low&&lit[x]<=mid){
    r+=near[x*4];g+=near[x*4+1];b+=near[x*4+2];n++
   }
   shades[y]=[r/n,g/n,b/n]
  })
  // The kettle's counter is one broad board, so its shade changes slowly.
  // Following every row would draw a line where the coal tray begins, and
  // bands across the bark of the oak.
  const blend=bottom===508||bottom===372?24:0
  rows(y=>{
   const shade=[0,0,0];let n=0
   for(let v=y-blend;v<=y+blend;v++)if(shades[v]){n++;for(let p=0;p<3;p++)shade[p]+=shades[v][p]}
   for(let p=0;p<3;p++)shade[p]/=n
   const level=Math.max(1,shade[0]*.3+shade[1]*.59+shade[2]*.11)
   // Sun warms blue cloth, so its blue can rise a little in the shade.
   const most=shade[2]>shade[0]?1.3:1
   for(let x=0;x<W;x++){
    const i=(y*W+x)*4,j=x*4
    if(mask[i+3]<=127)continue
    let u=(lit[x]/level-1.15)/.35
    if(u<=0)continue
    u=Math.min(1,u);u=u*u*(3-2*u)
    for(let p=0;p<3;p++)q[i+p]=from[i+p]*(1-u+u*Math.min(most,shade[p]*1.1/Math.max(1,near[j+p])))
   }
  })
 }
 function shaded(id,tile){
  if(cels.has(id))return cels.get(id)
  const el=document.createElement('canvas'),mask=document.createElement('canvas')
  el.width=mask.width=W;el.height=mask.height=H
  let cel=null
  try{
   const g=el.getContext('2d'),c=mask.getContext('2d',{willReadFrequently:true})
   g.drawImage(tile,0,0)
   const all=g.getImageData(0,0,W,H)
   for(const area of areas[id])tone(all.data,c,area,id.startsWith('tea')?3:1,boards[id])
   g.putImageData(all,0,0);cel=el
  }catch{}
  mask.width=0
  // The kettle uses two paintings at once. Older ones can be made again.
  if(cels.size>1)cels.delete(cels.keys().next().value)
  cels.set(id,cel)
  return cel
 }
 const dullness=s=>Math.max(WeatherArt.hour(s).night,Math.min(1,s.rain*1.2))
 function fade(id,tile,dull){
  const cel=dull>.02&&shaded(id,tile)
  if(!cel)return
  const g=tile.getContext('2d')
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=dull;g.drawImage(cel,0,0);g.restore()
 }
 // A fresh tile each time: the close-ups paint on theirs, then release it.
 function plate(id,img,s){
  const tile=SceneRaster.prepare(img,W,H)
  if(areas[id])fade(id,tile,dullness(s))
  return tile
 }
 return {plate,fade,dullness}
})()
