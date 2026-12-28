// The long profile behind the climb is drawn in the same units as the
// boot ledges. A saved belay always sits on the same break in the rock.
window.MountainStone=(()=>{
 'use strict'
 const {sin,cos,min,max,round,abs,floor,PI}=Math
 const {at,clamp}=Climb
 const colors=s=>s.split(' ').map(c=>'#'+c)
 const blue=colors('102347 133963 175684 257ca3 439cbb 68c4d5 9ce3e6 c9f5f5 fffff4')
 const dawn=colors('26223c 363254 52476b 725976 966e7b be8579 efa16e ffc781 ffeda6')
 const cleft=colors('161d31 232943 323c59 485471 676b84 90899a af9fa1 d3b8a2 f6c888')
 const logwood=colors('201d2a 362330 4c3132 684038 89513c ac6a43 d48a47 f1b565 ffdd94')
 // The outer edge catches light, the backs of the ribs fall into shadow.
 function spur(g,pts,c,seed,ice){
  const pen=SceneRaster.shape(g),{noise}=SceneRaster.pens(g)
  let x=2000,y=5000,r=-50,b=0
  g.save();g.beginPath();g.moveTo(pts.at(-2),pts.at(-1))
  for(let i=0;i<pts.length;i+=2){
   // Fractures follow the grain of the cliff. Keep a few long faces.
   const k=(i+pts.length-2)%pts.length,u=pts[k],v=pts[k+1],dx=pts[i]-u,dy=pts[i+1]-v
   const n=round(Math.hypot(dx,dy)/37)
   for(let j=1;j<n;j++){
    const a=j/n,b=seed+i*51+j*113,h=(noise(b)-.47)*(ice?26:41)
    g.lineTo(round(u+dx*a+h),round(v+dy*a+h*.44+11*noise(b*81)))
   }
   g.lineTo(pts[i],pts[i+1]);x=min(x,pts[i]);r=max(r,pts[i]);y=min(y,pts[i+1]);b=max(b,pts[i+1])
  }
  g.closePath()
  g.fillStyle=c[0];g.fill()
  g.clip()
  const h=ice?352:305,w=ice?149:196
  for(let j=b;j>y-100;j-=h*.78){
   for(let u=r,k=0;u>x;){
    const span=w*(.62+noise(j+k++*35+seed)*.77)
    u-=span*.85
    GraniteArt.joint(pen,u-16,j-h+noise(u)*66,span,h,round(noise(u+j)*2)-1,c)
   }
  }
  const shade=g.createLinearGradient(0,y,0,b)
  shade.addColorStop(0,c[6]+'29');shade.addColorStop(.23,'#10173500');shade.addColorStop(1,'#0d163e99')
  g.fillStyle=shade;g.fillRect(x,y,r-x,b-y)
  g.restore()
 }
 function foliage(pen,x,y,h,lit){
  const {pine,shade,cedar,shrub}=FernGrove
  for(const [dx,z] of [[-.27,.62],[.21,.75],[0,1]]){
   const w=h*z*.42
   pine(pen,x+dx*h,y-h*z,w,h*z,z<1?shade:cedar,lit&&z===1,3*sin(x))
  }
  for(let i=-2;i<=2;i++)shrub(pen,x-28+i*h*.105,y+1,47+14*cos(i),30+12*sin(x+i),lit?4:3,cedar)
 }
 function heather(pen,x,y,wet){
  for(let i=0;i<8;i++){
   const q=pen(x+sin(i*14)*21,y,cos(i*37+x)*.9,.88+.26*sin(i+x))
   q('#143744',-4,2,-7,-9,-2,-6,1,-16,4,-7,13,-10,8,-2)
   q('#589344',1,0,6,-10,11,-11,9,-7)
   q('#b1c856',1,-5,1,-16,4,-11)
   if(i%3===1){
    q(wet?'#b686f0':'#f08843',-3,-16,-4,-21,0,-20,4,-26,5,-17,2,-15)
    q('#ffec9a',-1,-16,-1,-19,3,-19,3,-17)
   }
  }
 }
 function log(g,l,field){
  const p=SceneRaster.shape(g)(0,0),c=logwood,{box}=SceneRaster.pens(g)
  // A splintered trunk wedged in the fork above the ford.
  p(c[0],270,3097,357,3031,507,2997,632,2977,873,2940,1003,2942,1073,2998,970,2983,908,2973,805,2996,490,3043,361,3072)
  p(c[2],361,3050,521,2998,602,2983,862,2945,935,2950,965,2975,893,2964,829,2984,590,3016)
  // What is left of its limbs. Round, barked, snapped off pale at the end.
  for(const [w,...q] of [[23,846,2968,858,2936,874,2912,887,2874],[13,866,2927,889,2912,921,2889,930,2877],[17,431,3052,418,3024,406,3008,400,2981],[9,419,3026,402,3021,381,3003,366,2996]])limb(g,q,w,c)
  for(let x=309;x<1072;x+=2){
   const y=at(l,x)+max(0,l.l-x)*.37+max(0,x-l.r)*.16
   for(let j=0;j<35;j+=2){
    const k=round(clamp(5.4-j*.14+field(x/44,j/5)*2.5+sin(j*1.6+x*.014),0,7))
    box(x,y+j,2,3,c[k])
   }
  }
  for(const [x,y,w] of [[344,3067,98],[402,3052,68],[941,2964,86],[975,2978,74],[322,3054,44],[849,2961,70]])FernGrove.shrub(SceneRaster.shape(g),x,y,w,31,4)
  for(let i=0;i<8;i++)FernGrove.shrub(SceneRaster.shape(g),480+49*i,at(l,480+i*49)+15,43,14,4)
  GraniteArt.slabSurface(g,l,field,c,false,false)
 }
 function limb(g,q,w,c){
  const {box,noise}=SceneRaster.pens(g),n=q.length/2-1,steps=n*46
  for(let i=0;i<=steps;i++){
   const u=i/steps,k=min(n-1,floor(u*n)),a=u*n-k,x=q[k*2]+(q[k*2+2]-q[k*2])*a,y=q[k*2+1]+(q[k*2+3]-q[k*2+1])*a
   const h=w*(1-.62*u)/2,tip=u>.96
   for(let j=-h;j<h;j++){
    const v=(j/h+1)/2,s=sin(i*.21+j*1.4)+(noise(floor(i/6)*7+floor(j)+40)-.5)*2
    box(x+j,y+(tip?3*noise(floor(j)+i):0),1,2,tip?c[7]:c[round(clamp(5.5-4.3*v+.8*s,0,7))])
   }
  }
 }
 function snowcap(g,l,ice){
  const {box,noise}=SceneRaster.pens(g)
  for(let x=l.l;x<l.r;x+=2){
   const y=at(l,x),h=sin(.052*x)+sin(.093*x)+sin(.19*x)*.4
   if(!ice&&h<-.25)continue
   // It feathers out to nothing where the wind has scoured the rock.
   const depth=(9+noise(x)*4+h*3)*(ice?1:clamp((h+.25)*2.3))
   if(depth<1)continue
   box(x,y,2,depth+4,ice?'#27729d':'#827997')
   box(x,y,2,depth,ice?'#84d9ec':'#dbadc3')
   box(x,y-3,2,7+h,ice?'#deffff':'#ffdfc7')
   box(x,y-5,2,3,'#ffffef')
   if(ice&&noise(x)<.075){
    for(let i=0;i<4;i++)box(x+i,y+depth,1,(1+sin(x))*(5-i)*6,i?'#61b9d9':'#bbfafd')
   }
  }
 }
 function bridge(g,l,t){
  // Wind-packed snow across a gap, thickest where it still holds on at the
  // ends. Light comes up through the middle. That is the part that goes.
  if(l.age<0)return
  const {l:x,r}=l,w=r-x,{box,noise}=SceneRaster.pens(g),give=clamp(l.age*2.6)
  for(let i=x;i<r;i++){
   const u=(i-x)/w,e=clamp(min(i-x,r-1-i)/8)**.5,v=at(l,i)+(1-e)*4,arch=sin(u*PI),n=noise(floor(i/4)+x)
   const h=round(e*(8+15*(1-arch))+4*n*e+2)
   box(i,v-4,1,h+6,blue[2]);box(i,v-4,1,h+4,arch>.86?blue[6]:blue[5]);box(i,v+h*.55,1,max(1,h*.34),blue[4])
   box(i,v-4,1,5+round(2*noise(floor(i/6)*3+x)),blue[7]);box(i,v-5,1,3,blue[8])
   if(noise(i*3+x)<.07*e)for(let j=0,m=6+15*noise(i+7);j<m;j++)box(i-(j<m*.4?1:0),v+h+j,j<m*.4?3:1,1,j%4?blue[5]:blue[7])
  }
  // Two hairlines. They only open once he is on it.
  for(const [u,d,s] of [[.31,1,3],[.68,-1,8]]){
   let a=x+w*u,y=at(l,a)-3
   const m=11+7*give
   for(let j=0;j<m;j++){
    a+=d*(noise(j*5+s+x)-.28)*2.3
    box(a,y+j,1+round(give*2.4*(1-j/m)),1,blue[1]);if(j%3)box(a-1,y+j,1,1,blue[8])
    if(give&&j%6===3)for(let k=0;k<9*give;k++)box(a+d*k*(j%4?1:-1),y+j+k*.4*sin(j),2,1,blue[2])
   }
  }
  if(l.age)for(let j=0;j<9;j++){
   const f=(t*2.1+noise(j*7))%1,u=x+w*noise(j*3+1)
   box(u,at(l,u)+15+f*f*62,2+(j%3?0:1),2+(j%2),j%3?blue[7]:blue[8])
  }
 }
 // A wall kick needs a vertical plane that reads at running speed. The plane
 // is true to a pixel or two, pale where boots have worn it. The rest of the
 // block is broken rock, and it hangs down to a point instead of stopping.
 function face(g,w,walls=[],paths=[]){
  const {l,r,t,b}=w,c=cleft,wide=r-l,mixed=(a,b,u)=>a+(b-a)*u,pen=SceneRaster.shape(g),{box,noise}=SceneRaster.pens(g)
  const below=walls.some(q=>q!==w&&abs(q.t-b)<3&&q.l<r&&q.r>l),cut=(y,s)=>round(2.4*noise(floor(y/19)*7+s*31+l))
  const above=walls.find(q=>q!==w&&abs(q.b-t)<3&&q.l<r&&q.r>l),foot=min(74,wide*.34)*(below?.62:1),left=[],right=[]
  for(let y=t;y<b-(below?0:16);y+=19){left.push([l+cut(y,1),y],[l+cut(y,1),y+18]);right.push([r-cut(y,2),y],[r-cut(y,2),y+18])}
  // A block set back above this one leaves a broken shoulder, not a shelf.
  if(above?.r<r-6)right.splice(0,2,[above.r-3,t],[mixed(above.r,r,.55),t+9],[r-2,t+31])
  const hang=[[r-3,b-9],[r-wide*.07,b+foot*.2],[r-wide*.2,b+foot*.14],[r-wide*.31,b+foot*.62],[l+wide*.52,b+foot],
   [l+wide*.4,b+foot*.71],[l+wide*.27,b+foot*.8],[l+wide*.14,b+foot*.26],[l+wide*.05,b+foot*.11],[l+2,b-7]]
  // With no ledge laid across it, the top breaks up to a point as well.
  const bare=!above&&!paths.some(q=>q.l<r-20&&q.r>l+20&&abs(at(q,(max(l,q.l)+min(r,q.r))/2)-t)<30)
  const crown=bare?[[l+3,t+5],[l+wide*.13,t-19],[l+wide*.28,t-27],[l+wide*.37,t-55],[l+wide*.55,t-68],[l+wide*.66,t-39],[l+wide*.83,t-30],[r-4,t+7]]:[]
  g.save();g.beginPath()
  for(const [x,y] of [...crown,...right,...hang,...left.reverse()])g.lineTo(round(x),round(y))
  g.closePath();g.fillStyle=c[1];g.fill();g.clip()
  // Columns, each broken at its own height, lit from the open side.
  const n=max(2,round(wide/92)),span=wide/n
  for(let i=n-1;i>=0;i--)for(let y=b+foot-250-70*noise(i*5+l),j=0;y>t-370;y-=262,j++)
   GraniteArt.joint(pen,l+i*span-span*.12,y+34*noise(i*9+j),span*1.32,322,i===0||j%3===1&&i<n-1?1:0,c)
  const f=g.createLinearGradient(0,b-150,0,b+foot)
  f.addColorStop(0,'#17132900');f.addColorStop(1,'#171329b8')
  if(!below){g.fillStyle=f;g.fillRect(l,b-150,wide,150+foot)}
  for(const s of [1,-1]){
   const u=s>0?l:r,px=(x,y,w,h,k)=>box(s>0?u+x:u-x-w,y,w,h,k)
   for(let y=round(t)+(bare?6:0)+(above&&abs((s>0?above.l-l:above.r-r))>6?34:0);y<b-6;y++){
    const e=cut(t+floor((y-t)/19)*19,s>0?1:2),grain=noise(floor(y/3)+l)
    px(e,y,3+round(1.6*grain),1,c[4]);px(e,y,1+round(grain),1,c[s>0?6:5])
   }
   // Scraped pale at the height of a boot, over and over, on the way up.
   for(let y=b-52,j=0;y>t+22;y-=71+23*noise(j*3+u),j++){
    const h=25+17*noise(j+u)
    for(let i=0;i<h;i++){
     const v=i/h,d=sin(v*PI)**.6*(9+5*noise(j*7+u))*(.74+.5*noise(floor(i/3)+j*31)),e=cut(t+floor((y-i-t)/19)*19,s>0?1:2)
     px(e,y-i,max(1,round(d)),1,c[5]);px(e,y-i,max(1,round(d*.66)),1,c[6]);if(v>.18)px(e,y-i,max(1,round(d*.34)),1,c[7]);if(v>.55)px(e,y-i,2,1,c[8])
    }
   }
   // A few fractures run in from the edge and close.
   for(let y=b-96,j=0;y>t+30;y-=97+81*noise(j*11+u),j++){
    const m=22+31*noise(j*5+u+2)
    for(let i=0;i<m;i++){const h=i<m*.3?3:i<m*.7?2:1,v=round(y+i*.31+2*sin(i*.4+j));px(i,v,1,h,c[0]);px(i,v+h,1,1,c[4])}
   }
  }
  g.restore()
 }
 function water(g,y,creek){
  const f=g.createLinearGradient(0,y-69,0,y+147)
  f.addColorStop(0,creek?'#5cdbc7':'#57d8de');f.addColorStop(.37,'#188fa3');f.addColorStop(1,'#0a3659')
  g.fillStyle=f;g.fillRect(0,y-69,1584,220)
  const {noise,box}=SceneRaster.pens(g)
  for(let i=0;i<1800;i++){
   const x=noise(i*31)*1584,v=noise(i+34)*215
   box(x,y+v-69,noise(i+80)*63,1+noise(i)*3,i%3?'#bcfff831':'#121c4e21')
  }
 }
 function cairn(pen,x,y,c){
  for(const [dx,dy,w,h] of [[0,0,42,11],[-3,9,29,13],[2,21,24,9],[0,29,13,12]]){
   const p=pen(x+dx,y-dy,w/40,h/14)
   p(c[0],-20,2,-19,-5,-9,-12,2,-14,16,-11,20,-2,16,1)
   p(c[3],-18,-2,-17,-6,-6,-12,12,-10,16,-8,9,-2)
   p(c[6],-16,-7,-6,-12,9,-11,-5,-7,-10,-3)
   p('#ffdfa0',-15,-9,-8,-13,9,-12,3,-10)
  }
 }
 // Evening has reached the grass in the Chimney before the ridge above it.
 const dusk=Object.assign([...cleft],{lawn:'11283c 163a48 234d4a 3b6552 5c7a52 7d8e55 a39c62 c9ac78 ecc792'.split(' ').map(n=>'#'+n)})
 // A room paints its faces in one range of stone, and its ledges in another.
 function palette(id){
  const {stone,wet,high}=GraniteArt
  const face={windward:blue,crown:dawn,lanternwood:wet,sleepingstones:stone}[id]||cleft
  return {face,ledge:{lanternwood:stone,sleepingstones:high,weepingstair:stone,starhollow:dusk}[id]||face}
 }
 const LIVE=['drift','bough','rock','loose']
 function paint(g,W,d,offset,height){
  const {id}=W,ice=id==='windward',summit=id==='crown',cedar=id==='lanternwood',tarn=id==='sleepingstones'
  const {face:c,ledge}=palette(id),fixed=W.paths.filter(l=>!LIVE.includes(l.kind))
  const pen=SceneRaster.shape(g),field=SceneRaster.dapple(SceneRaster.pens(g).noise)
  const visible=(lo,hi)=>lo<=offset+height&&hi>=offset
  for(const [i,pts] of d.rock.entries()){
   const ys=pts.filter((n,j)=>j%2)
   if(visible(min(...ys),max(...ys)))spur(g,pts,c,i*17,ice)
  }
  if(d.water&&visible(d.water-80,W.H))water(g,d.water,cedar)
  for(const l of [...W.seams,...fixed.filter(l=>l.kind==='snow')]){
   const x=l.l,r=l.r,y=at(l,x),w=r-x
   if(!visible(y-50,y+240))continue
   // A brow of darker rock underneath every finger crack. It runs
   // back into the parent wall, well behind the copper edge.
   const u=x<750?1:-1,m=(x+r)*.5
   if(l.seam)spur(g,[x-12,y+21,x+19,y-15,r-38,at(l,r)-21,r+19,at(l,r)+2,
    r+u*13,y+68,m-u*58,y+92,x+22,y+61],c,x,ice)
   else{
    const v=at(l,m)
    spur(g,[x-11,v+20,m,v+13,r+10,v+19,r-19,v+83,m+u*47,v+174,x+35,v+91],blue,x,true)
   }
  }
  if(cedar||tarn){
   // Pockets of soil on the shaded side of the buttresses.
   for(const [x,y,w] of d.groves||[]){
    if(!visible(y-115,y+25))continue
    for(let j=0;j<13;j++){
     const u=sin(x*31+j*73)*w*.43
     FernGrove.shrub(pen,x+u-24,y+u*.14-14*cos(j),40+16*sin(j)+w*.27,23+12*sin(j+x),j%3+3,j%2?FernGrove.cedar:FernGrove.shade)
    }
   }
  }
  for(const z of d.pines||[])if(visible(z[1]-z[2],z[1]+8))foliage(pen,...z)
  if(d.falls&&visible(915,1670))for(const f of d.falls)GraniteStream.chute(g,...f)
  for(const w of [...W.walls].sort((a,b)=>b.t-a.t))if(visible(w.t,w.b+80))face(g,w,W.walls,W.paths)
  if(d.water&&visible(d.water-94,d.water+23)){
   // Reflections break up where the creek runs around the stone.
   const {box,noise}=SceneRaster.pens(g)
   for(let i=0;i<530;i++){
    const x=noise(i+222)*1584,y=d.water-69+noise(i)*11
    box(x,y,noise(i+113)*48,noise(i)*2+1,i%4?'#9aecda98':'#e2fff6')
   }
  }
  MountainMoving.supports(g,W,ledge,visible,d.trunks,{face:c,water:d.water,horns:d.horns})
  if(cedar&&visible(2850,3130))log(g,{...W.paths.find(l=>l.kind==='log'),green:true},field)
  // Blocks that stand on a bank go in before the bank does, farthest first.
  const standing=l=>d.stand?.[l.name]??1e6
  for(const l of [...fixed].sort((a,b)=>standing(a)-standing(b))){
   const x=l.l,y=at(l,x),w=l.r-x
   if(!visible(y-80,y+265)||l.kind==='snow'||l.kind==='log')continue
   const flower=d.gardens?.includes(l.name)
   if(d.cairns?.[l.name]){
    const u=d.cairns[l.name]
    cairn(pen,u,at(l,u),c)
   }
   if(flower){
    const xx=x+w*(x>=792?.81:.18)
    heather(pen,xx,at(l,xx),cedar)
    for(let i=0;i<4;i++){
     const u=xx-49+20*i
     FernGrove.shrub(pen,u,at(l,u)+1,47,10+8*sin(i),4,i===2?FernGrove.sun:FernGrove.cedar)
    }
   }
   const shallow=!!d.ford?.includes(l.name)
   const depth=d.depth?.[l.name]??(l.kind==='boulder'?102:clamp(w*.4,43,124)+19*sin(y))
   const path={...l,green:!!flower}
   GraniteArt.slab(g,path,field,{palette:ledge,depth,stand:d.stand?.[l.name],shallow,water:d.water,sand:false})
   if(l.kind==='ice')MountainMoving.glaze(g,l)
   else if(ice||summit)snowcap(g,l,ice)
   if(!shallow&&depth>72&&l.kind!=='boulder'){
    // Short diagonal joints in the long outer faces. Shadow in the
    // recess, a highlight where the last sun reaches around the arête.
    for(let i=0;i<w/79;i++){
     const xx=x+w*.21+i*w*.51/Math.ceil(w/79),yy=at(l,xx)+16
     const q=pen(xx,yy,.68+sin(xx)*.26,depth*.007)
     q(c[0]+'83',3,0,0,24,-11,49,1,34,-4,69,5,32,4,23,13,3)
     q(c[7]+'79',13,4,8,19,7,31,3,43,8,41,11,19,22,5)
    }
   }
  }
  if(cedar||tarn){
   for(const l of fixed){
    const y=at(l,l.l)
    if(!visible(y,y+154)||d.ford.includes(l.name)||l.kind==='log'||(l.name==='head'))continue
    const x=l.l+(l.r-l.l)*(y%2?.16:.81)
    for(let j=0;j<(cedar?6:3);j++){
     const u=x+sin(j*91+x)*32,v=at(l,u)+sin(j)*6+9
     FernGrove.shrub(pen,u-17,v,24+12*cos(j),13+sin(u)*5,j%3+3,j%2?FernGrove.cedar:FernGrove.shade)
    }
   }
  }
  for(const f of W.seams)if(visible(at(f,f.l)-45,at(f,f.l)+90))GraniteArt.fissure(g,f,c)
 }
 // The same mountain, cut away under the picture and out of the light.
 function shelf(g,id,w,h){
  const {face:c}=palette(id),pen=SceneRaster.shape(g),{box,noise}=SceneRaster.pens(g),lip=16
  g.save();g.beginPath();g.rect(0,lip,w,h);g.clip()
  g.fillStyle=c[1];g.fillRect(0,lip,w,h)
  for(let y=h+60,k=0;y>-90;y-=128)for(let x=w+30;x>-40;k++){
   const span=78+noise(k*7+3)*62
   x-=span*.86
   GraniteArt.joint(pen,x-12,y-150+noise(k*3)*34,span,170,round(noise(k*5)*2)-1,c)
  }
  const f=g.createLinearGradient(0,lip,0,h)
  f.addColorStop(0,'#060a18d9');f.addColorStop(.2,'#080d1d85');f.addColorStop(1,'#080d1db8')
  g.fillStyle=f;g.fillRect(0,lip,w,h);g.restore()
  const green=['lanternwood','weepingstair','sleepingstones'].includes(id),cold=id==='windward'||id==='crown'
  for(let x=0;x<w;x++){
   const y=round(lip-3+2.6*Math.sin(x*.031)+1.6*Math.sin(x*.11)+1.4*noise(floor(x/5)))
   box(x,y,1,h>0?9:0,c[0]);box(x,y,1,2,cold?'#dff6ff':c[5]);box(x,y+2,1,2,cold?(id==='crown'?'#c9a4c6':'#7cc7e2'):c[3])
   if(cold&&noise(floor(x/3)*7)>.76)box(x,y+4,1,4+9*noise(x),id==='crown'?'#a98bb4':'#8fdcec')
  }
  if(green)for(let i=0;i<w/21;i++){
   const x=i*21-14+9*noise(i*3)
   if(noise(i*11)>.3)FernGrove.shrub(pen,x,lip+7+4*noise(i),34+20*noise(i*5),13+9*noise(i*7),3+(i%3>1),i%2?FernGrove.shade:FernGrove.cedar)
  }
 }
 return {paint,bridge,palette,shelf}
})()
