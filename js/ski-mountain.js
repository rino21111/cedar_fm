/* The way down Bellweather. One formula gives the height of the snow anywhere
   from the hut to the lower station, so the skis, the picture and the trail
   map all agree. x runs across the hill, z down it, both in metres.
   Everything here is fixed. Nothing remembers the player. */
window.SkiMountain=(()=>{
 'use strict'
 const {abs,min,max,floor,sin,cos,PI,hypot,exp}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const LENGTH=2900,TOP=2846
 // ---- a little table of noise, the same on every machine
 const table=new Float32Array(65536)
 {
  let n=20713
  for(let i=0;i<table.length;i++){n=(Math.imul(n,1103515245)+12345)&0x7fffffff;table[i]=(n>>>8&65535)/65535}
 }
 const lattice=(i,j)=>table[(i&255)|(j&255)<<8]
 function noise(x,z){
  const i=floor(x),j=floor(z)
  let u=x-i,v=z-j
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  const a=lattice(i,j),b=lattice(i+1,j),c=lattice(i,j+1),d=lattice(i+1,j+1)
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
 }
 const rand=(i,k=0)=>table[(Math.imul(i,7919)+Math.imul(k,104729)+(i>>7)*31)&65535]

 // ---- the hill from top to bottom. Each row holds from its own z and eases
 // into the next. w is half the width you can ski and wall how hard the sides
 // turn you back. Above the clouds the sides end in a rim, with air beyond.
 const COLS=['z','slope','w','wall','rim','bowl','roll','rough','ice','snow','trees','flank','mist']
 const PROFILE=[
  [0,   .05,30,.50,  3,.5,.3,.10,0, 1,   0,   0,  0],
  [34,  .16,40,.50,  4,.6,.8,.20,0, 1,   0,   0,  0],
  [110, .34,50,.45,  6,.8,2.2,.35,0,1,   0,   0,  0],
  [440, .32,50,.50,  8,.7,2.4,.35,.1,1,  0,   0,  0],
  [560, .44,44,.65, 12,.4,1.4,.20,.8,1,  0,   0,  0],
  [890, .38,42,.65, 13,.4,1.4,.20,.8,1,  0,   0,  0],
  [980, .17,40,.55, 12,.6,1.0,.25,.1,1,  0,  .02,0],
  [1110,.13,42,.60, 26,.4,.8,.25,0, 1,  .01,  .05,.12],
  [1190,.52,44,1.5,48,.1,.8,.25,0, 1,   0,   .05,.55],
  [1420,.50,44,1.5,48,.1,.8,.25,0, 1,   0,   .08,1],
  [1510,.20,46,.90,30,.3,.6,.20,0, 1,  .01,  .18,.75],
  [1575,.04,48,.60,22,.1,.1,.02,0, 1,   0,   .35,.25],
  [1730,.04,46,.60,22,.1,.1,.02,0, 1,   0,   .45,0],
  [1800,.42,42,.75,34,.3,.8,.25,.2,1,  .02,  .5, 0],
  [2140,.42,40,.75,32,.4,1.0,.25,.1,.96,.05, .7, 0],
  [2220,.28,38,.60,20,.5,1.6,.30,0,.9,  .15, .9, 0],
  [2450,.32,37,.60,20,.5,1.8,.30,0,.8,  .17, .9, 0],
  [2660,.27,33,.60,16,.5,1.4,.25,0,.64, .12, .9, 0],
  [2790,.17,26,.55,11,.5,.7,.20,0,.5,   .03, .9, 0],
  [2870,.03,20,.50,7,.3,.2,.08,0,.34,  0,   .9, 0],
  [3300,.10,20,.50,7,.3,.2,.08,0,.2,   0,   .9, 0]
 ]
 const STEPS=3300,cols=COLS.slice(1).map(()=>new Float32Array(STEPS+2)),drop=new Float64Array(STEPS+2),bend=new Float32Array(STEPS+2)
 {
  let i=0
  for(let z=0;z<STEPS+2;z++){
   while(i<PROFILE.length-2&&z>=PROFILE[i+1][0])i++
   const a=PROFILE[i],b=PROFILE[i+1],u=ease((z-a[0])/(b[0]-a[0]))
   for(let k=1;k<a.length;k++)cols[k-1][z]=mix(a[k],b[k],u)
   if(z)drop[z]=drop[z-1]+(cols[0][z-1]+cols[0][z])/2
   // A slow wander. Straight at the hut, in the chute and at the platform.
   const free=ease((z-60)/200)*(1-ease((z-1080)/90)*(1-ease((z-1520)/90)))*(1-ease((z-2690)/150))
   bend[z]=free*(26*sin(z/190+.6)+13*sin(z/83))
  }
 }
 const of=(a,z)=>{z=clamp(z,0,STEPS);const i=floor(z);return a[i]+(a[i+1]-a[i])*(z-i)}
 function row(z){
  const p={z,cx:of(bend,z),d:of(drop,z)}
  for(let k=1;k<COLS.length;k++)p[COLS[k]]=of(cols[k-1],z)
  return p
 }
 const centre=z=>of(bend,z)

 // ---- the things that make one part different from the next. u is measured
 // from the middle of the run, w is half a width.
 const FEATURES=[
  // The bowl. Rollers, and a lip of drifted snow off to one side.
  {k:'lip',z:214,u:-17,w:9,l:15,h:1.5},
  {k:'lip',z:330,u:15,w:10,l:17,h:1.8},
  {k:'lip',z:442,u:-6,w:12,l:18,h:1.7},
  // The glacier. Every crack has a way round it and a snow bridge.
  {k:'gap',z:622,from:-60,to:9,g:2.1,bridge:[-23,4]},
  {k:'gap',z:704,from:-13,to:60,g:2.5,bridge:[25,4.5]},
  {k:'gap',z:790,from:-60,to:60,g:2.4,bridge:[2,6.5],also:[-29,4]},
  {k:'gap',z:868,from:-9,to:60,g:3,bridge:[30,4]},
  // The way divides round a fin of rock.
  {k:'fin',z:1178,end:1498,u:-9,w:8,h:21},
  {k:'lip',z:1300,u:-25,w:8,l:15,h:1.5},
  {k:'lip',z:1286,u:21,w:9,l:16,h:1.7},
  {k:'lip',z:1402,u:12,w:8,l:15,h:1.7},
  // Three shelves beside the falls. The snow has drifted a ramp past each.
  {k:'shelf',z:1868,u:-8,w:23,l:34,h:3.2},
  {k:'shelf',z:1968,u:12,w:23,l:36,h:3.9},
  {k:'shelf',z:2074,u:-5,w:24,l:36,h:4.4},
  // Under the trees. A creek to hop, and cedars that came down in a storm.
  {k:'lip',z:2286,u:10,w:7,l:12,h:1.5},
  {k:'creek',z:2384,g:1.5},
  {k:'lip',z:2503,u:-13,w:7,l:13,h:1.6},
  {k:'creek',z:2592,g:1.9},
  {k:'lip',z:2690,u:4,w:8,l:13,h:1.4}
 ]
 const reachOf=f=>f.k==='fin'?[f.z-14,f.end+14]:f.k==='lip'||f.k==='shelf'?[f.z-f.l-1,f.z+2]:[f.z-14,f.z+10]
 const near=Array.from({length:floor(STEPS/16)+2},(_,i)=>FEATURES.filter(f=>{const [a,b]=reachOf(f);return b>=i*16-9&&a<=i*16+25}))
 const nearby=z=>near[clamp(floor(z/16),0,near.length-1)]
 // Where the middle of a crack runs, a little crooked
 const crack=(f,u)=>f.z+3.2*sin(u*.11+f.z)+1.1*sin(u*.37+f.z)
 function open(f,u){
  if(f.k==='creek')return 1
  if(u<f.from-3||u>f.to+3)return 0
  let a=ease((u-f.from+3)/3)*ease((f.to+3-u)/3)
  for(const b of [f.bridge,f.also])if(b)a*=ease((abs(u-b[0])-b[1])/1.6)
  return a
 }
 // How deep the point is in a crack or the creek, from none to one
 function chasm(u,z,part=1){
  for(const f of nearby(z))if(f.k==='gap'||f.k==='creek'){
   const a=open(f,u)
   if(a>.5&&abs(z-crack(f,u))<f.g*part)return f
  }
  return null
 }
 function height(x,z,p=row(z)){
  const u=x-p.cx,a=abs(u)-p.w
  let h=-p.d+p.bowl*.0042*u*u/(1+u*u/2600)
  if(a>0){
   // A ridge along each side, broken into shoulders and gaps. Beyond it the
   // open side of the mountain goes on falling.
   const crest=p.rim*(.55+.9*noise(z/71+(u<0?11:47),u<0?3:8)),r=p.wall*a*a/(a+9)
   h+=crest*(1-exp(-r/crest))-max(0,a-26)*(p.rim<20?.34:.1)*(1+min(1,a/160))
   // Crags where the walls of the chute stand up
   if(p.rim>24)h+=(noise(x/14+3,z/17)-.4)*26*clamp((p.rim-24)/20)*clamp(a/16)
  }
  h+=(noise(x/37+9,z/43)-.5)*2*p.roll+(noise(x/10.7,z/12.3+40)-.5)*2*p.rough
  for(const f of nearby(z)){
   if(f.k==='lip'||f.k==='shelf'){
    const m=ease((f.w+2.5-abs(u-f.u))/(f.k==='lip'?3.5:6))
    if(!m)continue
    const t=(z-f.z+f.l)/f.l
    if(t>0&&t<=1)h+=f.h*m*(f.k==='lip'?t*t*(1.7-.7*t):t*t*(2-t))
    else if(t>1)h+=f.h*m*max(0,1-(z-f.z)/(f.k==='lip'?1.4:.9))
   }else if(f.k==='fin'){
    const m=ease((z-f.z)/15)*ease((f.end-z)/22)
    if(m){
     const n=(noise(z/19,7)-.5)*4,e=abs(u-f.u-n)/f.w
     if(e<1.25)h+=m*f.h*(.72+.5*noise(z/13,3))*clamp((1.25-e)*2.1)**.8
     // Behind the fin the chute has a wall of its own.
     const far=-u-33-n*.7
     if(far>0)h+=m*min(34,far*2.1)
    }
   }else{
    const b=open(f,u)
    if(b){
     const c=z-crack(f,u),q=abs(c)/f.g
     if(q<1)h-=b*(f.k==='creek'?1.5:7)*clamp((1-q)*4)
     // The uphill edge curls up a little and throws you over.
     else if(c<0&&c>-10)h+=b*(f.k==='creek'?.9:1.15)*(1+(c+f.g)/(10-f.g))**2
    }
   }
  }
  return h
 }
 function normal(x,z){
  const e=.6
  return [(height(x+e,z)-height(x-e,z))/(2*e),(height(x,z+e)-height(x,z-e))/(2*e)]
 }
 // 0 snow, 1 blue ice, 2 rock, 3 the frozen tarn, 4 thawed ground, 5 a crack, 6 running water
 const tarn=(u,z)=>hypot((z-1652)/76,u/(41+6*sin(z*.05)))<1+.05*sin(u*.4+z*.13)
 function ground(x,z,steep,p=row(z)){
  const u=x-p.cx,c=chasm(u,z)
  if(c)return c.k==='creek'?6:5
  // The sides of a crack are ice all the way down.
  if(steep>1&&nearby(z).some(f=>(f.k==='gap'||f.k==='creek')&&abs(z-crack(f,u))<f.g+1.6&&open(f,u)>.05))return 1
  // Stone shows where snow can't hold, in broken outcrops rather than a band.
  if(steep>1&&steep>1.02+(z<1175||z>1520?.18+.9*noise(x/11+30,z/9):.12*noise(x/7,z/7)))return 2
  if(z>1560&&z<1740&&tarn(u,z))return 3
  if(p.ice>.05&&noise(x/17+70,z/29)>1.06-.62*p.ice)return 1
  if(p.snow<.99){
   // It thaws from the edges in, and around the foot of every tree.
   const edge=clamp((abs(u)-p.w*.45)/(p.w*.75))
   if(noise(x/8.3+20,z/12.7+5)*.72+noise(x/3.1,z/3.7)*.28+edge*.42*(1-p.snow)*1.6>.30+p.snow*.72)return 4
  }
  return 0
 }

 // ---- trees, stones and markers, by rows of six metres
 const CELL=6,rows=new Map()
 // Leave a winding lane that is always clear.
 const lane=z=>11*sin(z/47)+6*sin(z/21+1)
 function things(i){
  const k=rows.get(i)
  if(k)return k
  const out=[],z0=i*CELL,p=row(clamp(z0,0,STEPS))
  if(z0>=0&&z0<LENGTH+190){
   for(let j=-16;j<16;j++){
    const id=(i+3)*64+j+32,r=rand(id,1),x=p.cx+(j+.15+.7*rand(id,2))*CELL,z=z0+rand(id,3)*CELL,u=x-p.cx
    const side=abs(u)>p.w-2
    if(z>1558&&z<1748&&tarn(u*.93,z))continue
    const want=side?p.flank:abs(u-lane(z))<7?0:p.trees*(abs(u)>p.w*.6?1.5:1)
    if(r<want){
     if(nearby(z).some(f=>(f.k==='lip'||f.k==='shelf')&&abs(u-f.u)<f.w+1&&z>f.z-f.l-6&&z<f.z+20||f.k==='fin'&&u<8))continue
     const low=clamp((z-1500)/900),tall=mix(4.5,11,low)*(.7+.75*rand(id,4))
     const kind=z>2230&&rand(id,5)<.12?'cedar':z>2430&&rand(id,5)>.93?'birch':'fir'
     out.push({kind,x,z,tall:kind==='cedar'?tall*1.75:tall,r:kind==='cedar'?1.15:.42,flip:rand(id,6)<.5,v:floor(rand(id,7)*3)})
     continue
    }
    // Boulders the snow has not covered. Never in the lane.
    const stones=z<150?0:z<560?.012:z<1180?.02:z<1520?0:z<1560?.02:z<2200?.022:.012
    if(!side&&rand(id,8)<stones&&abs(u-lane(z))>8&&!MARKS.some(m=>m.kind==='bell'&&z>m.z-34&&z<m.z+12&&abs(x-m.x)<9)&&!nearby(z).some(f=>f.k!=='creek'&&z>reachOf(f)[0]-4&&z<reachOf(f)[1]+16))
     out.push({kind:'rock',x,z,tall:1.5+1.9*rand(id,4),r:1.15+rand(id,4)*.7,flip:rand(id,6)<.5,v:floor(rand(id,7)*3)})
    else if(z>2300&&rand(id,9)<(side?.16:.05)&&ground(x,z,0)===4)
     out.push({kind:'fern',x,z,tall:1+.7*rand(id,4),r:0,flip:rand(id,6)<.5,v:floor(rand(id,7)*4)})
   }
  }
  for(const m of MARKS)if(m.z>=z0&&m.z<z0+CELL)out.push(m)
  out.sort((a,b)=>a.z-b.z)
  if(rows.size>700)rows.delete(rows.keys().next().value)
  rows.set(i,out)
  return out
 }
 // Red blazes down both sides, close enough that the next is always in sight.
 const MARKS=[]
 const mark=(kind,z,u,more)=>MARKS.push({kind,z,u,x:centre(z)+u,r:0,tall:3,...more})
 for(let z=70,i=0;z<2830;z+=38,i++){
  if(z>1165&&z<1512){
   // One line of them through the chute and another round the shoulder
   if(i%2)mark('pole',z,-31.5,{i});else mark('pole',z,33,{i})
   continue
  }
  const w=of(cols[1],z)*.66
  if(z<1590||z>1715)mark('pole',z,i%2?w:-w,{i})
 }
 // Three bells hang where the climb left them. Pass close to ring one.
 mark('bell',1046,13,{tall:4.2,n:2,r:.3,name:'High Saddle'})
 mark('bell',1656,-20,{tall:4.2,n:1,r:.3,name:'Blue Tarn'})
 mark('bell',2196,16,{tall:4.2,n:0,r:.3,name:'Cedar Falls'})
 // The line comes down over the trees. The last tower stands by the platform.
 for(const [z,u] of [[1772,48],[1948,46],[2168,45],[2370,43],[2560,41],[2730,31]])mark('tower',z,u,{tall:17,r:1})
 mark('station',2893,0,{tall:14.5,r:0})

 const PLACES=[
  {id:'top',z:0,name:'Bellweather Peak'},{id:'ice',z:560,name:'Windward Ice'},{id:'saddle',z:985,name:'High Saddle'},
  {id:'chute',z:1185,name:'The Chimney'},{id:'tarn',z:1560,name:'Blue Tarn'},{id:'falls',z:1800,name:'The Granite Wall'},
  {id:'woods',z:2225,name:'Cedar Run'},{id:'foot',z:2872,name:'Tram station'}
 ]
 // The same heights the climb gives on the way up. A place is entered from
 // its top here and from its foot there.
 const HEIGHTS=[[0,TOP],[560,2710],[985,2530],[1185,2500],[1512,2240],[1560,1910],[1800,1890],[2225,1270],[LENGTH,1080]]
 function altitude(z){
  z=min(z,LENGTH)
  const i=max(1,HEIGHTS.findIndex(h=>z<=h[0])),[a,h]=HEIGHTS[i-1],[b,k]=HEIGHTS[i]
  return mix(h,k,clamp((z-a)/(b-a)))
 }
 return {LENGTH,CELL,FEATURES,MARKS,PLACES,row,centre,height,normal,ground,chasm,tarn,things,lane,noise,rand,altitude,clamp,mix,ease}
})()
