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
  p(c[4],682,2990,807,2954,855,2921,888,2875,883,2906,928,2884,872,2928,843,2968)
  p(c[5],521,3027,430,3028,406,2993,404,3008,365,2979,391,3013,420,3037)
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
  // Thin, split arches project from the glacier. Their web crumbles
  // with the cap. The dark buttress stays as a landmark for the return.
  if(l.age<0)return
  const {l:x,r}=l,y=at(l,x),w=r-x
  const p=SceneRaster.shape(g)(0,0),{box,noise}=SceneRaster.pens(g)
  for(let i=x;i<r;i+=2){
   const v=at(l,i),h=8+17*(1-sin((i-x)*PI/w))+noise(i)*5
   box(i,v,2,h+2,blue[1]);box(i,v-1,2,h,blue[5]);box(i,v-4,2,8,blue[8]);box(i,v+1,2,3,'#f2b974')
  }
  for(let j=0;j<5;j++){
   const u=x+w*(.11+j*.193),v=at(l,u),k=clamp(l.age*3-j*.33)
   p(blue[2],u,v+2,u+3,v+5,u-1,v+9,u+5,v+13,u+1,v+16,u-5,v+8)
   if(k)p('#1a4776',u,v+4,u-w*.23*k,v-2,u-8,v-1,u+4,v-5,u+8,v+3,u+w*.22*k,v,u+4,v+9)
   if(l.age)box(u+sin(j+t),v+15+(t*117+j*13)%29,3,4,'#d8ffff')
  }
 }
 // A wall kick needs a vertical plane that reads at running speed.
 function face(g,w){
  const {l,r,t,b}=w,c=cleft,p=SceneRaster.shape(g)(0,0)
  const pen=SceneRaster.shape(g)
  g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip()
  g.fillStyle=c[1];g.fillRect(l,t,r-l,b-t)
  for(let i=b;i>t;i-=265)GraniteArt.joint(pen,l-18,i-327,r-l+50,402,0,c)
  for(const s of [-1,1]){
   const u=s===1?l:r
   // Worn edges at the height a boot scrapes the chimney wall.
   for(let j=t+27;j<b-20;j+=46+sin(j)*20){
    const q=pen(u,j,s*1.12,1)
    q(c[2],2,-8,45,-35,35,-25,53,-27,25,-11,3,8)
    q(c[4],4,-10,34,-28,15,-12,4,-6)
    q(c[6],6,-8,21,-18,14,-11)
   }
   for(let y=b;y>t-75;){
    const h=54+27*sin(y*4),q=pen(u,y,s,h/75)
    q(c[0],0,4,0,-75,18,-84,11,-40,23,-32,8,-6)
    q(c[4],1,-4,1,-74,15,-80,8,-40,16,-35,8,-16)
    q(c[6],1,-8,1,-73,7,-75,5,-32)
    q(c[8],0,-24,0,-69,3,-72,4,-47)
    y-=h
   }
  }
  p('#171329a8',l,b,r,b,r,b-38,l+(r-l)*.28,b-4,l,b-14)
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
 // A room paints its faces in one range of stone, and its ledges in another.
 function palette(id){
  const {stone,wet,high}=GraniteArt
  const face={windward:blue,crown:dawn,lanternwood:wet,sleepingstones:stone}[id]||cleft
  return {face,ledge:{lanternwood:stone,sleepingstones:high,weepingstair:stone}[id]||face}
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
  for(const w of W.walls)if(visible(w.t,w.b))face(g,w)
  if(d.water&&visible(d.water-94,d.water+23)){
   // Reflections break up where the creek runs around the stone.
   const {box,noise}=SceneRaster.pens(g)
   for(let i=0;i<530;i++){
    const x=noise(i+222)*1584,y=d.water-69+noise(i)*11
    box(x,y,noise(i+113)*48,noise(i)*2+1,i%4?'#9aecda98':'#e2fff6')
   }
  }
  MountainMoving.supports(g,W,ledge,visible,d.trunks)
  if(cedar&&visible(2850,3130))log(g,{...W.paths.find(l=>l.kind==='log'),green:true},field)
  for(const l of fixed){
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
   GraniteArt.slab(g,path,field,{palette:ledge,depth,shallow,water:d.water,sand:false})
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
  for(const f of W.seams)if(visible(at(f,f.l)-45,at(f,f.l)+90))GraniteArt.fissure(g,f)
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
