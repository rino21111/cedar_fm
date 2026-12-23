/* A winter painting of the lake, for the art trial only. It opens with
   ?beach=refined&season=winter and never touches the regular game.
   Everything sits on the same 1280 x 720 grid as the Refined lake. Day,
   dusk and night are three separate paintings, blended by the clock. */
window.LakeWinter=(()=>{
 'use strict'
 const {sin,cos,round,floor,abs,max,min,sqrt,hypot,PI}=Math
 const wanted=new URLSearchParams(location.search).get('season')==='winter'
 const active=s=>wanted&&!!s.artTrial&&s.room==='lake'&&s.beachArt==='refined'
 const clamp=(n,a=0,b=1)=>min(b,max(a,n))
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
 const seed=n=>abs(sin(n*78.233+2.31)*43758.5453)%1
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 const hex=c=>'#'+c.map(v=>round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')
 const lattice=Float32Array.from({length:65536},(_,i)=>seed(i*1.37+9))
 function noise(x,y){
  const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
  const a=(j&255)*256,b=(j+1&255)*256,k=i&255,l=i+1&255
  return (lattice[a+k]*(1-u)+lattice[a+l]*u)*(1-v)+(lattice[b+k]*(1-u)+lattice[b+l]*u)*v
 }
 const cloudy=(x,y)=>noise(x,y)*.55+noise(x*2.1+31,y*2.1+7)*.29+noise(x*4.3+3,y*4.3+59)*.16
 function sheet(w=1280,h=720){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false
  return g
 }
 function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),max(0,round(w)),max(0,round(h)))}
 function wash(g,a,b,colors){
  const f=g.createLinearGradient(0,a,0,b)
  colors.forEach(([p,c])=>f.addColorStop(p,c));return f
 }
 // Snow runs from sunlit cream to deep shade in eight steps. Dusk keeps
 // the last peach light on the crests. Moonlight leaves it blue.
 const looks={
  day:{
   snow:['#ffffff','#fff8ec','#f1f3f8','#dce7f5','#bdd0ec','#a0b8e0','#839fd0','#6984b7'],
   sky:[[0,'#4a8fce'],[.3,'#7db6e2'],[.62,'#b9d9ec'],[.86,'#e9eae2'],[1,'#fbe9cd']],
   cloud:['#fff9ec','#eaf0f6','#c6d8ea'],
   ridge:[['#dfe9f4','#b9cfe7','#9dbbdc'],['#e6eef7','#a9c3e0','#7fa3cb'],['#d5e2f0','#8fb0d2','#5f88b4'],['#c8d9ea','#5d86ae','#3b668f'],['#dbe7f2','#456f96','#274f75']],
   water:[[0,'#9db9c9'],[.05,'#7a9fb8'],[.16,'#4f7fa3'],[.36,'#2a5a82'],[.62,'#1a4367'],[1,'#17394f']],
   glint:'#ffe9bf',ripple:'#a9cbdc',deep:'#0f2f4e',
   ice:['#2f6078','#4b7f95','#74a5b7','#9cc4d1','#c3dde5','#e4f0f4'],rim:'#f8feff',crack:'#2a5870',
   mist:[236,243,247],mistLow:.5,grade:c=>c
  },
  dusk:{
   snow:['#ffe9d2','#ffd5c0','#eebdc2','#d3a8c6','#a791c4','#8a7db8','#6e69a6','#565690'],
   sky:[[0,'#2c3d7b'],[.28,'#5a5c9f'],[.56,'#a874a4'],[.78,'#ec9186'],[1,'#ffcf92']],
   cloud:['#ffc49a','#e08d95','#8f6ea6'],
   ridge:[['#e6a8ab','#b689b0','#9c7bb0'],['#d79bb0','#9478ae','#76689f'],['#bd8caf','#735f9b','#574f88'],['#a481ad','#4d4a80','#3a3d6e'],['#a787b4','#35396a','#262d58']],
   water:[[0,'#d99aa2'],[.05,'#c4859c'],[.16,'#a8719a'],[.36,'#5a5289'],[.62,'#30376a'],[1,'#22304f']],
   glint:'#ffd89a',ripple:'#d59bb1',deep:'#1c2350',
   ice:['#3b4574','#585d8d','#7f7aa6','#a693b8','#ccabc2','#e9c4c6'],rim:'#ffe4d0',crack:'#33396a',
   mist:[244,188,184],mistLow:.6,
   grade:([r,g,b])=>[r*.74+16,g*.58+12,b*.74+38]
  },
  night:{
   snow:['#a6c4f1','#89aae2','#7191cf','#5b7abb','#42609f','#334f8b','#263f75','#1b3060'],
   sky:[[0,'#060b28'],[.35,'#0c1945'],[.72,'#173067'],[1,'#33578f']],
   cloud:['#456aa3','#2d4c86','#1c3469'],
   ridge:[['#54759f','#36568c','#294879'],['#4d6f9f','#2b4a7d','#203c6b'],['#456797','#223e6d','#19315c'],['#3c5c8c','#17305a','#11264a'],['#3f6093','#122749','#0c1c3a']],
   water:[[0,'#34598f'],[.05,'#284b81'],[.16,'#1d3b70'],[.36,'#112a58'],[.62,'#0b1d42'],[1,'#0b1b38']],
   glint:'#cfe2ff',ripple:'#6f97cf',deep:'#050d26',
   ice:['#16315a','#214170','#305488','#446a9f','#5d85b8','#7ea3d2'],rim:'#b9d4f7',crack:'#122a52',
   mist:[124,160,212],mistLow:.55,
   grade:([r,g,b])=>{const l=(r*.23+g*.58+b*.19)*.30;return [7+.54*l+.05*r,10+.86*l+.056*g,26+1.18*l+.19*b]}
  }
 }
 // ---- the shoreline and the reach of the ice --------------------------
 const edge=[[0,497],[64,494],[110,499],[177,501],[245,515],[307,514],[455,515],[537,504],
  [603,498],[698,508],[775,502],[859,515],[913,514],[990,497],[1011,497],[1074,482],
  [1125,480],[1185,473],[1235,470],[1280,473]]
 const across=(a,x)=>{
  for(let i=1;i<a.length;i++)if(x<=a[i][0]){
   const [u,v]=a[i-1],[p,q]=a[i];return v+(q-v)*(x-u)/(p-u)
  }
  return a[a.length-1][1]
 }
 const coast=Int16Array.from({length:1280},(_,x)=>round(across(edge,x)+sin(x/13)+.6*sin(x/5)))
 // Ice breaks along straight facets. The still cove by the lilies froze
 // first, so the sheet reaches farthest from the shore on that side.
 const reach=[[0,322],[52,324],[66,331],[148,333],[158,341],[204,343],[216,356],[262,358],[272,371],[300,373],[330,384],[352,402],[430,404],
  [447,411],[486,413],[498,424],[566,427],[576,436],[655,437],[664,431],[728,430],[741,440],[842,443],[853,449],[934,448],[944,437],
  [1004,434],[1016,424],[1064,422],[1074,410],[1120,407],[1280,400]]
 const sheetEdge=Int16Array.from({length:1280},(_,x)=>round(across(reach,x)+2.6*(noise(x*.045,13)-.5)+1.6*(noise(x*.21,31)-.5)))
 // ---- distance --------------------------------------------------------
 // A long flat bank of winter cloud, stepped at the ends. The top edge
 // catches the light and the belly keeps the cool of the sky.
 function lens(g,x,y,w,h,P){
  for(let j=-h;j<=h;j++){
   const k=sqrt(1-(j/(h+.6))**2),n=x*.13+j*1.7
   const a=round(x-w*k*(.74+.26*seed(floor(n)))),b=round(x+w*k*(.7+.3*seed(floor(n)+40)))
   R(g,a,y+j,b-a,1,P.cloud[j<-h*.35?0:j<h*.35?1:2])
   if(j<0&&w>40)R(g,a+(b-a)*.58,y+j,(b-a)*.2,1,P.cloud[1])
  }
 }
 function sky(g,P,name){
  R(g,0,0,1280,166,wash(g,0,160,P.sky))
  // The sun is low even at noon. Its warmth sits just over the far hills.
  if(name!=='night'){
   const f=g.createRadialGradient(806,112,0,806,112,name==='dusk'?380:330)
   for(const [p,c] of name==='dusk'?[[0,'#ffdf9cf0'],[.18,'#ffc583b8'],[.45,'#ff936f66'],[1,'#e4688000']]:
    [[0,'#fff3d2d0'],[.4,'#ffeccf55'],[1,'#ffe9c800']])f.addColorStop(p,c)
   R(g,0,0,1280,166,f)
  }
  // Three loose banks with clear air between them.
  for(const [x,y,w,h] of [[338,24,96,3],[404,30,120,4],[300,33,58,2],[470,37,62,2],[252,41,40,1],
   [622,13,46,1],[668,17,66,2],[930,33,104,4],[1010,26,72,2],[860,40,62,2],[984,42,88,3],[1086,36,50,2],
   [560,57,74,2],[640,61,96,2],[500,63,46,1],[770,64,52,1],[210,62,44,1]])lens(g,x,y,w,h,P)
 }
 // Open snow catches the low sun on one side of every spur. Woods close
 // over the lower ground, with a few bright clearings between the trees.
 function range(g,points,[lit,shade,wood],o){
  const L=rgb(lit),S=rgb(shade),W=rgb(wood),bottom=164
  const frame=g.getImageData(0,0,1280,bottom),d=frame.data
  const line=[];for(let i=0;i<points.length;i+=2)line.push([points[i],points[i+1]])
  const [spur,trees,line2,haze]=o,H=rgb(o[4])
  const tree=x=>trees&&sin(x*1.23+trees)+sin(x*.67)>=.25?max(1,round(trees*(.54+.28*sin(x*2.71)+.16*sin(x*.54)+.21*sin(x*.085)))):0
  const crest=x=>across(line,clamp(x,0,1280))+.45*sin(x*.37)+.66*sin(x*.12)
  const start=Int16Array.from({length:1280},(_,x)=>{
   let y=round(crest(x))
   for(let k=-2;k<=2;k++){
    const h=tree(x+k);if(h)y=min(y,round(crest(x+k))-h+[0,2,5][abs(k)])
   }
   return y
  })
  for(let x=0;x<1280;x++){
   const top=crest(x)
   for(let y=max(0,start[x]);y<bottom;y++){
    const down=y-top,k=(y*1280+x)*4
    let c=W
    if(y<top)c=W
    else if(!trees||down<line2*(.5+noise(x*.05,trees))){
     // Every facet starts at the crest and slides away down the slope.
     const j=noise(floor((x+down*1.7)/3)*3*spur,trees+1)+.35*noise((x-down*.9)*spur*2.3,trees+20)
     c=j>.62?L:S
    }
    if(trees&&c===W&&y>top+4){
     const glade=noise(x*.021+trees*7,floor(y/2)*.17)
     if(glade>.74&&noise(x*.3,floor(y/3))>.24)c=S
    }
    const t=haze*smooth((y-top+3)/(bottom-top+1))
    for(let i=0;i<3;i++)d[k+i]=c[i]+(H[i]-c[i])*t
    d[k+3]=255
   }
   const h=tree(x)
   if(h>3&&sin(x*5.1)>-.35){
    const y=round(top)-h
    for(const [u,v] of h>6?[[0,0],[0,1],[-1,3],[0,3],[1,6]]:[[0,0],[-1,3]]){
     const q=((y+v)*1280+x+u)*4;if(y+v<0)continue
     for(let i=0;i<3;i++)d[q+i]=L[i]
    }
   }
  }
  g.putImageData(frame,0,0)
 }
 function hills(g,P){
  const h=hex([0,1,2].map(i=>(rgb(P.sky[P.sky.length-1][1])[i]+rgb(P.ridge[0][1])[i])/2))
  range(g,[0,84,180,82,272,78,347,90,418,79,469,74,515,82,594,86,671,71,745,83,793,79,840,70,947,91,1112,62,1160,68,1280,66],P.ridge[0],[.034,0,0,.6,h])
  range(g,[0,80,180,79,246,86,309,91,383,107,452,88,504,96,594,103,673,87,715,94,781,109,939,85,1081,100,1280,92],P.ridge[1],[.045,0,0,.85,h])
  range(g,[0,90,181,93,293,107,366,99,456,110,530,118,590,105,641,108,683,119,726,126,803,109,861,113,953,122,1100,108,1280,104],P.ridge[2],[.05,4,9,.75,h])
  range(g,[0,104,215,112,306,128,387,107,450,116,503,126,590,145,651,154,739,134,823,117,861,118,922,99,992,109,1060,102,1280,98],P.ridge[3],[.06,7,4,.55,h])
  range(g,[0,116,202,128,291,131,350,146,421,146,478,157,567,157,624,161,683,161,757,155,803,148,841,152,931,131,990,129,1070,119,1280,112],P.ridge[4],[.07,10,0,.3,h])
  // The antenna keeps its place under the blinking beacon.
  for(let i=0;i<38;i++){
   const w=round(i*.15)
   for(const side of [-1,1]){
    R(g,921+side*w,58+i,1,1,hex(P.grade(rgb(i%14<7?'#a34d61':'#e3eef6'))))
    if(i>10)R(g,921+side*w*(i%10-5)/5,58+i,1,1,hex(P.grade(rgb('#5b7698'))))
   }
  }
 }
 // ---- the near pines --------------------------------------------------
 // The stand is drawn with flat pigments. Exchange the sunlit shoots for
 // snow and let the boughs beneath keep their own deep green.
 const pigments={
  '#102944':'#10253f','#07384b':'#0c3044','#0b5159':'#17475a','#116959':'#2a6170','#47864a':5,'#94b83b':2,'#ecd758':0,
  '#102a43':'#10253f','#0d3d4e':'#0f3648','#0c585c':'#194d5f','#177563':'#2f6876','#60913d':5,'#b3c843':2,'#ffe06d':0,
  '#17456b':'#2f587d','#155678':'#3a658a','#146677':'#477493','#247876':'#5d89a6','#478c70':5,'#75a65e':4,'#9dbf60':3,
  '#103151':'#122c4a','#103b52':'#12374d','#104f60':'#1c4c61','#19666b':'#326b7c','#248464':5,'#6cac4b':3,'#dedc70':1,
  '#092f45':'#102b41','#116050':'#24576a','#0a4c56':'#1b475b','#64933f':5,'#196967':6,'#aec53e':3,'#348364':5,'#dbd854':1,'#478a5c':4,'#77a549':4,'#247462':'#3a6d83',
  '#182d46':'#16283f','#34516a':'#34516a','#564354':'#4c4458','#6f8086':'#6f8494','#a46b54':'#85666a','#a2a59c':3,'#efad73':2,'#ffdf9d':0,'#547da5':4,'#facb8a':3,
  '#633e3a':'#4d3640','#c88043':'#9c6648','#133951':'#142f45',
  '#4183c5':'#9ab6d3','#195b81':'#5f86aa','#144466':'#3d6485','#0c3647':'#1a3c55','#1e6490':'#7497b8','#1b5578':'#4f7899'
 }
 function pines(P){
  const g=sheet(1280,176);LakePines.paint(g)
  const frame=g.getImageData(0,0,1280,176),d=frame.data
  const table=new Map(Object.entries(pigments).map(([k,v])=>{
   const [r,h,b]=rgb(k);return [r<<16|h<<8|b,typeof v==='number'?rgb(P.snow[v]):P.grade(rgb(v)).map(round)]
  }))
  for(let i=0;i<d.length;i+=4){
   const c=d[i+3]&&table.get(d[i]<<16|d[i+1]<<8|d[i+2])
   if(c){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}else d[i+3]=0
  }
  g.putImageData(frame,0,0);return g.canvas
 }
 // ---- water -----------------------------------------------------------
 function water(g,P,name){
  const above=sheet(1280,166);above.drawImage(g.canvas,0,0,1280,166,0,0,1280,166)
  const start=x=>round(164+max(0,289-x,x-970)*.026)
  const body=wash(g,164,455,P.water)
  for(let x=0;x<1280;x++)R(g,x,start(x),1,560-start(x),body)
  // Cold air lies flat on the lake, so the far bank comes back almost
  // whole. Each strip slips sideways a little more toward the viewer.
  for(let row=0;row<228;){
   const h=row<40?1:1+floor(seed(row+3)*2.4)
   const slip=round((seed(row+9)-.5)*(1.5+row*.085))
   const from=162-row*.71
   if(from<1)break
   g.globalAlpha=.78*(1-smooth(row/215))
   g.drawImage(above.canvas,0,round(from),1280,1,slip,167+row,1280,h)
   row+=h
  }
  g.globalAlpha=1
  // The two pine banks hold the darkest water beneath them.
  for(let y=170;y<420;y++){
   const a=.36*(1-smooth((y-170)/250))
   for(const side of [0,1]){
    const w=330-(y-170)*.7+10*sin(y*.3)
    const f=g.createLinearGradient(side?1280:0,0,side?1280-w:w,0)
    f.addColorStop(0,P.deep);f.addColorStop(1,P.deep+'00')
    g.globalAlpha=a;R(g,side?1280-w:0,y,w,1,f)
   }
  }
  // Long quiet creases, close together far off and sparse near the ice.
  for(let i=0;i<250;i++){
   const z=seed(i+422)**1.5,y=170+z*250,x=seed(i)*1330-30,w=(14+seed(i+8)*66)*(.5+z)
   g.globalAlpha=i%2?.34-.14*z:.42;R(g,x,y,w,1+(z>.6&&i%3===0),i%2?P.ripple:P.deep)
   if(i%4===1){g.globalAlpha=.3;R(g,x+w*.3,y+2,w*.5,1,P.ripple)}
  }
  // Low light runs down the middle in a broken column.
  const cx=name==='night'?758:790
  for(let i=0;i<230;i++){
   const z=seed(i+7)**1.55,y=167+z*262,spread=16+z*(name==='night'?104:128)
   const u=(seed(i+51)+seed(i+331)-1),x=cx+u*spread,w=(5+seed(i+101)*26)*(1-abs(u)*.75)
   g.globalAlpha=(1-abs(u)*.8)*(name==='day'?.62:.8)*(1-z*.45)
   R(g,x-w/2,y,w,z>.55&&i%3===0?2:1,P.glint)
  }
  g.globalAlpha=1
 }
 // Free plates turn slowly just off the sheet. Give each one a front
 // face, so it reads as a slab instead of a white patch of reflection.
 function plate(g,x,y,w,P,k){
  const h=max(3,round(w*.16)),n=7,a=[]
  for(let i=0;i<n;i++){
   const t=i/n*2*PI+seed(k*9+i)*.6
   a.push([x+cos(t)*w*.5*(.78+.3*seed(k+i*3)),y+sin(t)*h*.5*(.8+.3*seed(k+i*5))])
  }
  const run=(dy,c)=>{
   for(let j=floor(y-h);j<=y+h;j++){
    const cut=[]
    for(let i=0,p=n-1;i<n;p=i++){
     const [u,v]=a[i],[q,r]=a[p]
     if((v>j+.5)!==(r>j+.5))cut.push(u+(j+.5-v)*(q-u)/(r-v))
    }
    if(cut.length>1){const l=min(...cut),m=max(...cut);c(l,m,j+dy,(j-y+h/2)/h)}
   }
  }
  g.globalAlpha=.5;run(4,(l,m,j)=>R(g,l+1,j,m-l,1,P.deep));g.globalAlpha=1
  run(2,(l,m,j)=>R(g,l,j,m-l,1,P.ice[1]));run(1,(l,m,j)=>R(g,l,j,m-l,1,P.ice[2]))
  run(0,(l,m,j,u)=>{
   R(g,l,j,m-l,1,P.ice[u<.35?5:4])
   R(g,l,j,2,1,P.rim)
   if(w>26&&u>.3)R(g,l+(m-l)*.3,j,(m-l)*.34,1,P.snow[u>.6?3:2])
  })
 }
 function ice(g,P){
  const top=270,h=250,frame=g.getImageData(0,top,1280,h),d=frame.data
  const tones=P.ice.map(rgb),rim=rgb(P.rim),deep=rgb(P.deep),snow=P.snow.map(rgb)
  for(let x=0;x<1280;x++){
   const a=sheetEdge[x],b=coast[x]
   for(let y=a-2;y<=b;y++){
    if(y<top||y>=top+h)continue
    const k=((y-top)*1280+x)*4,u=(y-a)/(b-a),near=(y-280)/240
    if(y<a){for(let i=0;i<3;i++)d[k+i]=d[k+i]*.55+deep[i]*.45;continue}
    // Perspective stretches the frost into long flat leaves.
    const sx=.0088/(.45+near*.75),sy=.15/(.5+near*.7)
    const f=cloudy(x*sx+3,y*sy),fine=noise(x*sx*6+9,y*sy*3.2)
    let c,alpha=1
    const v=.2+u*.72+(f-.5)*1.15+(noise(x*sx*.55+20,y*sy*2.6)-.5)*.75+(fine-.5)*.16
    const drift=u*1.05+(noise(x*sx*.8+70,y*sy*.62+40)-.5)*1.25+(fine-.5)*.16
    if(drift>.98)c=snow[drift>1.16?2:3]
    else if(drift>.95)c=snow[4]
    else{
     const n=clamp(floor(1.05+v*4.6),0,5);c=tones[n]
     alpha=[.52,.66,.8,.9,1,1][n]
    }
    if(y===a){c=rim;alpha=.5+.45*(noise(x*.07,5)>.42)}
    else if(y===a+1){c=tones[4];alpha=.55}
    for(let i=0;i<3;i++)d[k+i]=d[k+i]*(1-alpha)+c[i]*alpha
   }
  }
  g.putImageData(frame,0,top)
  // Cracks run along the shore and fork toward the open water.
  const inside=(x,y)=>x>=0&&x<1280&&y>sheetEdge[x]+2&&y<coast[x]-4
  function crack(x,y,dir,slope,n,k){
   for(let i=0;i<n;i++){
    const l=6+seed(k+i)*17,dy=slope*l+(seed(k+i+50)-.5)*5
    for(let j=0;j<l;j++){
     const u=round(x+dir*j),v=round(y+dy*j/l)
     if(!inside(u,v))return
     g.globalAlpha=.75;R(g,u,v,1,1,P.crack);g.globalAlpha=.7;R(g,u,v+1,1,1,P.rim)
    }
    x+=dir*l;y+=dy
    if(seed(k+i+90)>.72&&n>3)crack(x,y,dir,-slope-.35,floor(n/2),k+200+i)
   }
  }
  for(const [x,y,dir,slope,n] of [[12,356,1,.05,8],[262,388,-1,-.04,8],[36,428,1,.03,9],[474,440,1,.03,8],[606,466,1,-.03,7],
   [868,470,1,-.03,8],[1096,428,-1,.05,8],[704,456,1,.02,6]])crack(x,y,dir,slope,n,x+y)
  g.globalAlpha=1
  for(const [x,y,w,k] of [[186,322,40,3],[238,339,54,8],[104,315,26,5],[266,327,20,6],[468,397,30,12],[604,419,56,17],[556,411,18,21],[694,416,34,25],
   [780,424,62,29],[846,431,24,33],[738,411,16,37],[898,433,44,41],[972,418,46,45],[1034,407,24,49],[934,414,17,53],[1078,391,32,57]])plate(g,x,y,w,P,k)
  // A narrow frozen skirt below the rocks on either bank.
  for(let x=0;x<1280;x++){
   const far=max(0,289-x,x-970);if(!far)continue
   const y=164+far*.026,w=1+smooth(far/110)*(2.6+1.8*noise(x*.05,4))
   R(g,x,y+1,1,w,P.ice[4]);R(g,x,y+1,1,1,P.snow[2]);R(g,x,y+1+round(w),1,1,P.ice[1])
  }
 }
 // ---- snow on the beach -----------------------------------------------
 const boughs=[[31,540,150,30,2.2],[96,640,190,74,1.9],[250,590,120,30,2.3],[330,690,170,38,2.0],
  [743,556,130,30,2.1],[640,622,150,42,2.2],[500,672,190,40,2.0],[1173,560,140,40,2.1],[1016,632,150,46,2.2],
  [880,690,190,40,1.9],[1200,672,170,56,1.8],[1300,610,130,52,2]]
 function ground(g,P){
  const top=462,h=258,frame=g.getImageData(0,top,1280,h),d=frame.data,tones=P.snow.map(rgb)
  const lift=(x,y)=>{const z=.55+(y-470)/250;return cloudy(x*.0085/z+5,y*.034/z+2)}
  for(let x=0;x<1280;x++){
   const shore=coast[x]-3-round(2.2*noise(x*.06,30))
   for(let y=shore;y<720;y++){
    const k=((y-top)*1280+x)*4,below=y-shore
    // Broad wind drifts. The face turned from the sun falls into blue.
    const slope=(lift(x+7,y+1.5)-lift(x-7,y-1.5))*5.4
    let shade=0
    for(const [cx,cy,w,q,sl] of boughs){
     const v=(y-cy)/q;if(abs(v)>=1)continue
     const u=(x-cx+(y-cy)*sl)/(w*(1-v*v)*(.82+.28*noise(y*.11+cx,cx)))
     shade=max(shade,clamp((1-abs(u))*4.2)*(.84+.3*noise(x*.03+cx,y*.12)))
    }
    let n=1.55+slope*2.1+shade*3.15+(noise(x*.035,y*.17)-.5)*.9+smooth((y-600)/130)*.55
    // The bank is undercut where the ice grinds against it.
    if(below<2)n=.4
    else if(below<4)n=2.4
    if(below>9&&below<15&&noise(x*.045,77)>.42)n+=.8
    const c=tones[clamp(round(n),0,7)]
    d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255
   }
  }
  g.putImageData(frame,0,top)
  for(let x=0;x<1280;x++){
   const shore=coast[x]-3-round(2.2*noise(x*.06,30))
   const n=2+round(3*noise(x*.09,55))
   R(g,x,shore+5,1,n,P.snow[5]);R(g,x,shore+5+n,1,1,P.snow[3])
  }
  // Wind combs the surface into short parallel ridges.
  for(let i=0;i<125;i++){
   const x=seed(i+16)*1290-8,y=530+seed(i+673)*186,w=8+seed(i)*30
   if(y<coast[clamp(round(x),0,1279)]+16)continue
   g.globalAlpha=.62;R(g,x,y,w,1,P.snow[0]);R(g,x+4,y+1,w*.8,1,P.snow[5])
   if(i%3===0)R(g,x+w*.4,y-2,w*.4,1,P.snow[1])
  }
  g.globalAlpha=1
  // Bent grass and a few stones break the crust near the waterline.
  for(const [x,y,n] of [[118,528,4],[131,531,6],[143,529,3],[742,526,3],[752,530,6],[768,528,4],[1010,524,4],[1021,527,6],[396,640,4],[405,643,5]]){
   for(let i=0;i<n;i++){
    const l=9+seed(x+i)*11,b=(i-n/2)*1.6+(seed(x+i*7)-.5)*4
    for(let j=0;j<l;j++)R(g,x+i*2+b*(j/l)**2,y-j,1,1,hex(P.grade(rgb(j>l*.7?'#e8c98c':i%2?'#a97a4c':'#7a5440'))))
   }
   R(g,x-4,y,n*2+7,1,P.snow[5]);R(g,x-2,y-1,n*2+2,1,P.snow[1])
  }
 }
 // Two sets of tracks lead from the trail to the pier and the steps.
 function tracks(g,P){
  const paths=[[[70,566],[170,560],[262,552],[352,536]],[[668,592],[742,586],[850,618],[980,620],[1100,602],[1196,548]]]
  for(const [n,path] of paths.entries()){
   let left=0,side=1,foot=0
   for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,e]=path[i],l=hypot(c-a,e-b),ux=(c-a)/l,uy=(e-b)/l
    for(;left<l;left+=22+4*seed(foot),foot++){
     side*=-1
     const x=a+ux*left-uy*side*5,y=b+uy*left+side*3.2
     if(x>462&&x<590&&y<566)continue
     const lean=round(uy*2),d=ux<0?-1:1,tint=[6,6,7,0]
     for(const [u,v,w,h] of [[0,-2,6,4],[-5,-1,4,3]]){
      const q=y+v+(u>0?lean:-lean),p=d>0?x+u:x-u-w
      R(g,p,q,w,h,P.snow[tint[1]]);R(g,p+1,q-1,w-2,1,P.snow[tint[0]]);R(g,p,q,w,1,P.snow[tint[2]])
      R(g,p,q+h,w,1,P.snow[tint[3]])
     }
     if(foot%5<3){
      const u=x+4+6*seed(foot),v=y+15+5*sin(foot*.7)
      R(g,u,v,3,2,P.snow[6]);R(g,u,v+2,3,1,P.snow[0])
      if(foot%2){R(g,u+8,v+3,3,2,P.snow[6]);R(g,u+8,v+5,3,1,P.snow[0])}
     }
    }
    left-=l
   }
  }
 }
 // ---- the pier --------------------------------------------------------
 const outline=`M321 257Q330 248 342 256L343 276H430V256Q439 247 450 255L449 322
  L439 323L444 461Q462 461 457 477V522Q446 530 431 523L430 517H317
  V522Q303 529 291 521V471Q291 463 307 462L318 356L324 321H321Z`
 const ends=[280,290,300,311,321,331,341,351,362,373,386,401,417,432,451,463,479,495,511]
 function graded(source,P){
  if(P===looks.day)return source
  const g=sheet(source.width,source.height);g.drawImage(source,0,0)
  const f=g.getImageData(0,0,source.width,source.height),d=f.data
  for(let i=0;i<d.length;i+=4)if(d[i+3]){
   const c=P.grade([d[i],d[i+1],d[i+2]]);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]
  }
  g.putImageData(f,0,0);return g.canvas
 }
 // The boards, posts, rod and box come from the Refined pier unchanged.
 function timber(img){
  const g=sheet();g.drawImage(SceneRaster.prepare(img,1280,720,null,false),0,0)
  const raw=g.getImageData(300,222,90,142)
  beachWood(g)
  const cut=sheet();cut.save();cut.clip(new Path2D(outline));cut.drawImage(g.canvas,0,0);cut.restore()
  // The rod leans out over the water on both sides of the clip.
  const f=cut.getImageData(300,222,90,142),a=f.data,b=raw.data
  for(let i=0;i<a.length;i+=4){
   const x=300+i/4%90,y=222+floor(i/4/90),d=abs(x-(387-(y-224)*.555))
   if(!a[i+3]&&y>286&&d<7&&(b[i]>b[i+2]+4||b[i]+b[i+1]+b[i+2]<130)){a[i]=b[i];a[i+1]=b[i+1];a[i+2]=b[i+2];a[i+3]=255}
  }
  cut.putImageData(f,300,222)
  // Drop the last of the summer water from between the posts and rails.
  const rim=cut.getImageData(286,246,176,280),c=rim.data
  for(let i=0;i<c.length;i+=4){
   const x=286+i/4%176,y=246+floor(i/4/176)
   if(y<322&&(x>323&&x<342||x>431&&x<449))continue
   if(c[i+2]>c[i]+12&&c[i+2]>70||c[i+1]>c[i]+25&&c[i+2]>c[i]+4)c[i+3]=0
  }
  cut.putImageData(rim,286,246)
  for(let y=229;y<283;y++){
   const x=round(385-(y-229)*.56)
   R(cut,x,y,y>258?2:1,1,y%13===0?'#e8d6ae':y>250?'#a8693a':'#5d4438')
  }
  return cut.canvas
 }
 // Rounded snow, lit from the upper right. The shade follows the curve
 // and the lower lip turns under before it meets the wood.
 function cushion(g,x,y,w,h,P,lip=1){
  for(let j=0;j<h;j++){
   const v=(j+.5)/h,k=sqrt(max(0,1-(1-v)**2)),a=round(w*k),wob=round(1.6*(noise(j*.7+x,y)-.5))
   for(let i=-a;i<=a;i++){
    const u=i/w,n=.2+(v*.95-u*.62)*2.3
    R(g,x+i,y-h+j,1,1,P.snow[clamp(round(j===0?0:n+(abs(i+wob)>a-1&&u<0?.8:0)),0,5)])
   }
  }
  if(lip){R(g,x-w+1,y,2*w-1,1,P.snow[4]);R(g,x-w+2,y+1,round(w*.9),1,P.snow[5]);R(g,x+3,y+1,round(w*.45),1,P.snow[4])}
 }
 function pier(g,wood,P){
  g.drawImage(graded(wood,P),0,0)
  const left=y=>337-(y-280)*.108,right=y=>432+(y-280)*.034
  const tones=P.snow.map(rgb)
  const f=g.getImageData(296,262,160,262),d=f.data
  // Someone has shovelled a lane out to the rod and the tackle box. The
  // banks on either side follow the taper of the boards.
  const cover=(x,y)=>{
   const v=(y-280)/231,mid=379+9*v,half=17+13*v+2.6*(noise(y*.1,3)-.5)*2
   const dist=x<mid?mid-x:x-mid
   const wide=x<mid&&y>299&&y<350?half+44*smooth((y-299)/8)*smooth((350-y)/9):half
   return dist-wide-1.6*(noise(x*.2,y*.23)-.5)
  }
  for(let y=274;y<517;y++)for(let x=round(left(y)-4-2*noise(y*.11,8));x<=right(y)+3+2*noise(y*.1,19);x++){
   if(y<345&&y>300&&x<367&&x+y*.55<548)continue
   if(y>=462&&(x<318||x>430))continue
   const c=cover(x,y),k=((y-262)*160+x-296)*4
   if(c<0){
    const sun=x>384
    // The cut bank throws a narrow shadow. Packed snow stays in the seams.
    if(c>-4&&!sun||cover(x,y-5)>=0){for(let i=0;i<3;i++)d[k+i]=d[k+i]*.5+tones[7][i]*.2}
    else if(ends.includes(y-1)&&noise(x*.13,y*.7)>.55||ends.includes(y-2)&&noise(x*.13,y*.7)>.68){for(let i=0;i<3;i++)d[k+i]=tones[3][i]}
    else if(noise(x*.16+7,y*.4)>.93){for(let i=0;i<3;i++)d[k+i]=tones[y%3?2:4][i]}
    continue
   }
   let n=.8+(noise(x*.05+y*.08,y*.045)-.4)*1.7
   const beam=noise((x+y*1.5)*.021+4,(y-x*.2)*.012);n+=smooth((beam-.48)*6)*2.6
   if(c<1.2)n=0
   else if(c<4.5)n=x<384?n+1.3:n+2.6
   if(x<left(y)-1)n=max(n,3);if(x>right(y)+1)n=max(n,4.6)
   if(x>right(y)+2.4)n=6
   if(ends.includes(y)&&noise(x*.07,y*3)>.62)n+=1
   const q=tones[clamp(round(n),0,7)];for(let i=0;i<3;i++)d[k+i]=q[i]
   d[k+3]=255
  }
  g.putImageData(f,296,262)
  // The blanket breaks off at both ends of the deck, with icicles below.
  for(let x=343;x<430;x++){
   if(cover(x,282)<0)continue
   const h=2+round(2*noise(x*.13,3));R(g,x,276-h,1,h+1,P.snow[1]);R(g,x,276,1,2,P.snow[4])
  }
  for(let x=317;x<431;x++){
   const n=noise(x*.12,61);if(cover(x,508)<0)continue
   const h=4+round(3*n);R(g,x,509,1,h,P.snow[4]);R(g,x,508,1,1,P.snow[0]);R(g,x,509+h,1,1,P.snow[6])
  }
  for(const [x,y,l] of [[322,516,8],[329,516,5],[336,515,10],[414,515,9],[419,516,5],[424,515,8]]){
   for(let j=0;j<l;j++)R(g,x,y+j,j<l*.45?2:1,1,j%4===1?P.rim:P.ice[4])
  }
  cushion(g,331,259,11,9,P);cushion(g,440,259,11,9,P);cushion(g,304,472,14,11,P);cushion(g,444,472,14,11,P)
  // Lid of the tackle box, on either side of its handle.
  for(let x=333;x<365;x++){
   const h=(x>341&&x<355?1:3)+(noise(x*.3,5)>.5);R(g,x,326-h,1,h,P.snow[x<345?2:0]);R(g,x,326,1,1,P.snow[4])
  }
 }
 // The staff keeps its height. Ice closes in around the foot.
 function gauge(g,P){
  const c=sheet(20,44),paint=(x,y,w,h,k)=>R(c,x,y,w,h,hex(P.grade(rgb(k))))
  paint(1,0,17,40,'#3e302c');paint(2,1,15,38,'#75523b');paint(4,2,9,37,'#fff4c5');paint(14,2,2,37,'#e09640')
  for(let i=0;i<7;i++)paint(4,5+i*5,i%2?4:7,i%2?1:2,'#243240')
  g.drawImage(c.canvas,144,364)
  R(g,143,361,19,4,P.snow[1]);R(g,144,360,15,1,P.snow[0]);R(g,143,364,19,1,P.snow[4])
  R(g,137,402,32,3,P.snow[2]);R(g,140,401,24,1,P.snow[0]);R(g,139,405,34,1,P.crack);R(g,158,406,26,2,P.ice[1])
 }
 let stock
 function paint(img,name){
  const P=looks[name],g=sheet()
  stock??=timber(img)
  sky(g,P,name);hills(g,P)
  g.drawImage(pines(P),0,0)
  water(g,P,name);ice(g,P)
  // A blue shadow on the lee side of the pier and its posts.
  g.globalAlpha=.4
  for(let y=300;y<500;y++){const x=round(338-(y-280)*.108),w=9+(y-300)*.06+3*sin(y*.7)*(y<400);R(g,x-w,y,w+4,1,P.snow[7]);R(g,438+(y-280)*.02,y,7,1,P.snow[7])}
  g.globalAlpha=1
  gauge(g,P);ground(g,P);tracks(g,P)
  g.globalAlpha=.6;g.fillStyle=P.snow[6];g.fill(new Path2D('M300 512H456L440 528H296L262 540L268 530Z'));g.globalAlpha=1
  pier(g,stock,P)
  cushion(g,303,529,21,8,P,0);cushion(g,446,529,19,7,P,0)
  return g.canvas
 }
 // Chair, sign and finds arrive on their own layer, so they take the same
 // light as the pier before the snow settles on them.
 const plates={}
 function finished(img,name,s,furnish,key){
  const id=name+key
  if(plates[name]?.id===id)return plates[name].el
  const base=plates[name]?.base||paint(img,name),P=looks[name]
  const g=sheet();g.drawImage(base,0,0)
  g.globalAlpha=.55;g.fillStyle=P.snow[6]
  g.fill(new Path2D('M898 588L966 586L950 600L842 612L858 602Z M36 540L68 540L40 552L4 556Z'));g.globalAlpha=1
  const layer=sheet();layer.scale(4/3,4/3);furnish(layer)
  g.drawImage(graded(layer.canvas,P),0,0)
  // Snow along the top board of the sign, the arms and the seat.
  for(let x=14;x<91;x++){const h=2+round(2.4*noise(x*.14,9))-(x<18||x>88);R(g,x,481-h,1,h,P.snow[1]);R(g,x,481-h,1,1,P.snow[0]);R(g,x,481,1,1,P.snow[4])}
  for(const [a,b,y,d] of [[899,934,517,0],[925,967,528,0],[897,944,541,.12],[948,979,488,0]])for(let x=a;x<b;x++){
   const h=1+round(2.6*sin((x-a)/(b-a)*PI)**.5),v=round(y+(x-a)*d);R(g,x,v-h,1,h,P.snow[1]);R(g,x,v-h,1,1,P.snow[0]);R(g,x,v,1,1,P.snow[4])
  }
  cushion(g,52,546,22,6,P,0)
  plates[name]={id,base,el:g.canvas};return g.canvas
 }
 // ---- live layers -----------------------------------------------------
 // Sea smoke. Thin sheets lie on the water and pull up into leaning
 // plumes. The alpha moves in steps, like the foam on the summer beach.
 const banks={}
 function vapour(name,k){
  const id=name+k
  if(banks[id])return banks[id]
  const w=1280,h=110,g=sheet(w,h),im=g.createImageData(w,h),d=im.data,c=looks[name].mist
  const loop=(x,y)=>{const t=smooth((x-w+200)/200);return cloudy(x*.0125,y)*(1-t)+cloudy((x-w)*.0125,y)*t}
  for(let x=0;x<w;x++){
   for(let y=0;y<h;y++){
    const q=y/h,rise=1-q
    const n=loop((x+rise*rise*46)%w,k*9+rise*1.15+q*q*3.4)
    const v=smooth((n-.34-rise*.27)*4.2)*smooth(rise*5)*smooth(q*7+.2)
    const p=(y*w+x)*4,a=round(v*5)/5
    d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=a*255
   }
  }
  g.putImageData(im,0,0);return banks[id]=g.canvas
 }
 function mist(g,name,t){
  const low=looks[name].mistLow
  const row=(k,y,h,off,a)=>{
   const im=vapour(name,k),x=-((round(off)%1280+1280)%1280)
   g.globalAlpha=low*a
   for(const u of [x,x+1280])g.drawImage(im,0,0,1280,110,u,y,1280,h)
  }
  // The smoke is out on the lake, beyond the end of the pier.
  g.save();g.beginPath();g.rect(0,0,1280,720);g.clip(new Path2D('M0 0H1280V720H0Z'+outline),'evenodd')
  row(1,104,66,t*3+90,.95);row(2,138,64,-t*2+340,.8);row(3,178,84,t*4.4+510,.72);row(4,232,116,-t*5+60,.55);g.restore()
 }
 function phases(m){
  const night=m>=1110||m<325?1:clamp(max((m-1080)/30,(355-m)/30))
  const dusk=clamp(max((m-1000)/62,(470-m)/85))
  return {night,dusk}
 }
 function background(g,s,t,img,furnish,key){
  const {night,dusk}=phases(s.minute)
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false
  const draw=(name,a)=>{if(a>0){g.globalAlpha=a;g.drawImage(finished(img,name,s,furnish,key),0,0)}}
  if(night<1){if(dusk<1)draw('day',1);draw('dusk',dusk)}
  draw('night',night)
  g.globalAlpha=1
  const now=s.calm?0:t
  if(night>.3){
   g.globalAlpha=night
   for(let i=0;i<54;i++){
    const x=250+seed(i)*760,y=round(seed(i+3)*62)
    g.globalAlpha=night*(.45+.35*sin(i+now));R(g,x,y,i%7?1:2,i%7?1:2,'#f3f1dd')
   }
   g.globalAlpha=night
   const f=g.createRadialGradient(757,33,0,757,33,62);f.addColorStop(0,'#a9c8ff66');f.addColorStop(1,'#a9c8ff00')
   R(g,690,0,134,100,f)
   for(let j=-13;j<=13;j++){
    const a=round(sqrt(13.4**2-j*j)),b=round(sqrt(max(0,11.8**2-(j+2)**2)))
    for(let x=-a;x<=a;x++)if(abs(x+5)>b||!b)R(g,757+x,33+j,1,1,'#fff0cd')
   }
  }
  g.globalAlpha=1
  const name=night>.5?'night':dusk>.5?'dusk':'day'
  mist(g,name,now)
  // The moving light keeps to open water. Nothing glitters on the ice.
  const P=looks[name],cx=name==='night'?758:790
  for(let i=0;i<34;i++){
   const z=seed(i+203)**1.4,x=round(cx+(seed(i+84)-.5)*(50+z*190)),y=round(169+z*232)
   const a=clamp(3*sin(now*(1.3+seed(i))+i*12)-1.9);if(!a)continue
   g.globalAlpha=a*.85;R(g,x-4,y,9,1,P.glint);if(z>.45&&i%4===0)R(g,x,y-1,1,3,'#ffffff')
  }
  // The lantern reaches across the steps and into the snow.
  const lamp=max(dusk*.75,night)
  if(lamp>.05){
   for(let i=0;i<9;i++){
    const r=250-i*25;g.globalAlpha=lamp*(night>.5?.1:.06);g.fillStyle=i<4?'#c9713f':i<7?'#f0a05a':'#ffd08c';g.beginPath()
    for(let y=-r*.27;y<=r*.27;y++){const w=round(r*sqrt(1-(y/(r*.27))**2)+9*(noise(y*.35,r)-.5));g.rect(1262-w,round(552+y),2*w,1)}
    g.fill()
   }
  }
  const beacon=sin(t*3)>.15
  if(beacon){g.globalAlpha=1;R(g,920,56,3,3,'#ff5a45');g.globalAlpha=.3;R(g,917,53,9,9,'#ff3118')}
  g.restore()
 }
 // ---- the boathouse ---------------------------------------------------
 const houses={}
 function roof(name){
  if(houses[name])return houses[name]
  const P=looks[name],g=sheet(),S=P.snow
  // One heavy blanket hangs from the ridge. The last courses of shakes
  // show below it where the warmth of the eave has let the snow slide.
  for(let x=1111;x<1280;x++){
   const from=x<1117?172:167+round(1.5*noise(x*.04,1))
   const rake=x<1152?176+(x-1115)*1.6:999
   const eave=min(rake,213+round(9*noise(x*.036,12)+4*noise(x*.11,4)))
   for(let y=from;y<eave;y++){
    const u=(y-from)/(eave-from)
    let n=.6+(noise((x+y*.8)*.03,y*.055)-.4)*2.6+u*.9
    if(x<1136)n+=(1136-x)/13
    if(y===from)n=0
    if(eave-y<=4)n=3.4+(4-(eave-y))*.5
    if(eave-y===5)n=.4
    R(g,x,y,1,1,S[clamp(round(n),0,6)])
   }
   if(eave<230){g.globalAlpha=.5;R(g,x,eave,1,3,S[7]);g.globalAlpha=1}
  }
  // Along the open edge of the gable the snow is only a hand deep.
  for(let i=0;i<=17;i++){R(g,1098+i,226-3*i,2,4,S[2]);R(g,1098+i,225-3*i,1,1,S[0])}
  for(const [a,b,y,k] of [[1169,1258,236,4],[1151,1169,236,3],[1258,1280,236,3],[1172,1254,445,3],[1259,1277,249,3]])for(let x=a;x<b;x++){
   const h=max(1,round(k*(.6+.7*noise(x*.13,y)))-(x-a<2||b-x<3));R(g,x,y-h,1,h,S[1]);R(g,x,y-h,1,1,S[0]);R(g,x,y,1,1,S[4])
  }
  for(const [x,y,l] of [[1151,250,9],[1155,250,16],[1160,250,7],[1164,250,12],[1107,238,8],[1118,240,12],[1126,241,6],[1137,242,10],[1143,243,6],[1258,250,7],[1277,250,14]])
   for(let j=0;j<l;j++)R(g,x,y+j,j<l*.4?2:1,1,j%5===1?P.rim:P.ice[j<l*.6?4:3])
  // The life ring and the brass lantern each hold a small crescent.
  for(let x=-7;x<=7;x++){const y=round(293+x*x*.13);R(g,1131+x,y-3+(abs(x)>5),1,3,S[x<0?2:0])}
  // Feet have cleared the middle of every step. Snow stays at the ends.
  for(let i=0;i<4;i++){
   const y=458+16*i,l=1156+5*i
   for(let x=l;x<1280;x++){
    const a=l+30+round(4*seed(i+4))-x,b=x-1262+i*3,k=max(a,b)
    if(k<0)continue
    const h=1+round(3*smooth(k/7)+.7*noise(x*.16,i))
    R(g,x,y-h+1,1,h+4,S[a>=0?2:1]);R(g,x,y-h+1,1,1,S[0]);R(g,x,y+5,1,1+round(1.6*noise(x*.2,i)),S[4])
   }
  }
  // The wind has pushed a drift against the bottom riser.
  for(let x=1118;x<1280;x++){
   const h=round(4+15*smooth((1190-x)/60)*smooth((x-1112)/30)+4*noise(x*.05,71)+9*smooth((x-1256)/24))
   for(let j=0;j<h;j++)R(g,x,531-j,1,1,S[j>h-2?0:x<1160?(j>h*.55?2:4):(j>h*.5?1:3)])
  }
  return houses[name]=g.canvas
 }
 function boathouse(g,s){
  const {night,dusk}=phases(s.minute)
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false
  // Take the noon sun off the cedar and the green door at sunset.
  if(!night&&dusk){
   g.save();g.clip(new Path2D('M1098 227L1116 172H1280V524H1174L1154 470L1145 476L1108 430V240Z'))
   g.globalCompositeOperation='multiply';g.globalAlpha=dusk;R(g,1090,165,190,365,'#b98a9e');g.restore()
   const f=g.createRadialGradient(1268,276,0,1268,276,120);f.addColorStop(0,'#ffb25a88');f.addColorStop(1,'#ff8a3000')
   g.globalAlpha=dusk;R(g,1148,170,132,280,f)
  }
  const put=(name,a)=>{if(a>0){g.globalAlpha=a;g.drawImage(roof(name),0,0)}}
  if(night<1){put('day',1);put('dusk',dusk)}
  put('night',night);g.restore()
 }
 // The kettle grill holds a round cushion on its open grate.
 function grill(g,s){
  const {night,dusk}=phases(s.minute),P=looks[night>.5?'night':dusk>.5?'dusk':'day']
  g.save();g.setTransform(1,0,0,1,0,0)
  if(dusk&&night<1){
   g.save();g.beginPath();g.ellipse(1100,502,55,46,0,0,2*PI);g.clip()
   g.globalCompositeOperation='multiply';g.globalAlpha=dusk*(1-night);R(g,1040,496,120,52,'#b48aa0');g.restore()
  }
  cushion(g,1100,503,51,20,P,0)
  for(let x=1053;x<1148;x++){const h=1+round(2*noise(x*.17,6));R(g,x,502,1,h,P.snow[4]);R(g,x,502+h,1,1,P.snow[6])}
  g.restore()
 }
 // Snow sits on the raised leaflets of the two corner ferns.
 const greens={'#102936':'#12283a','#0d3540':'#123244','#165052':'#1b4654','#296860':'#2d6068','#56804f':4,'#103d43':'#143a48','#226051':'#25545c','#47854f':5,'#92a54c':2,
  '#204c41':'#1f4650','#488241':'#40727a','#8ab343':3,'#dbce55':0,'#17423c':'#173f4a','#32764a':'#33676e','#639e46':4,'#b5c64c':1,'#ffe080':0,'#77a143':4,'#e6cf64':1}
 let bed
 function ferns(g,s,t){
  bed??=sheet();const b=bed;b.clearRect(0,0,1280,720)
  LakeFerns.draw(b,{...s,minute:720,rain:0},t,false,false)
  const {night,dusk}=phases(s.minute),P=looks[night>.5?'night':dusk>.5?'dusk':'day']
  const table=new Map(Object.entries(greens).map(([k,v])=>{const [r,h,c]=rgb(k);return [r<<16|h<<8|c,typeof v==='number'?rgb(P.snow[v]):P.grade(rgb(v)).map(round)]}))
  const dark=rgb(P.snow[7])
  for(const x of [0,1060]){
   const f=b.getImageData(x,600,220,120),d=f.data
   for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue
    const c=table.get(d[i]<<16|d[i+1]<<8|d[i+2])||dark
    d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]
   }
   b.putImageData(f,x,600)
  }
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(b.canvas,0,0);g.restore()
 }
 return {active,background,boathouse,grill,ferns}
})()
