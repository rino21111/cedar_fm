/* Room props. Work in the same pixels as the background plates. */
;window.SessionArt=(()=>{
 'use strict'
 const {round,min,max,abs,sin,cos,PI}=Math
 const gold=['#24111a','#3d1916','#652718','#873710','#a84d13','#cf7118','#f39523','#ffc04e','#ffdf80','#fff3be','#fffbe2']
 const steel=['#130e15','#211921','#352732','#574142','#8b6256','#d49d76','#ffdfa9']
 const cane=['#2c110e','#501f0d','#7a3714','#a0531e','#bb6824','#ce8032','#df9945','#eaad56','#ffc878','#ffdf9c']
 function paint(g,draw){
  g.save()
  g.scale(.75,.75)
  let seed=283
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function box(x,y,w,h,c){
   g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
  }
  const dot=(x,y,c)=>box(x,y,1,1,c)
  function oval(x,y,w,h,c,r=0){
   g.beginPath();g.ellipse(x,y,w,h,r,0,PI*2);g.fillStyle=c;g.fill()
  }
  function line(x,y,X,Y,c,w=1){
   const n=max(1,Math.ceil(Math.hypot(X-x,Y-y)))
   for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c)
  }
  function grad(p,v){return p[max(0,min(p.length-1,round(v)))]}
  draw({dot,box,oval,line,grad,rnd})
  g.restore()
 }
 function sax(g,step,upright,refined){
  paint(g,({dot,box,oval,line,grad,rnd})=>{
   const brass=v=>grad(gold,v)
   // Rubber-footed stand. The bell cradle passes behind the lower bow.
   oval(32,120,30,8,'#280e154b',-.065)
   oval(35,116,24,7,'#160a106e')
   for(const [x,y] of [[23,108],[53,121],[8,127]]){
    oval(x+2,y+2,7,2.6,'#10091094')
    line(29,110,x-2,y-2,steel[0],5)
    line(30,110,x-1,y-2,steel[2],3)
    line(30,110,x-1,y-2,steel[4])
    line(30,111,x-1,y-1,steel[1])
    oval(x,y,3.7,3.3,steel[0])
    box(x-2,y-1,4,2,steel[2]);dot(x-1,y-2,steel[5])
   }
   box(26,72,8,46,steel[0]);box(27,73,3,41,steel[2]);box(28,74,1,38,steel[4])
   box(25,113,10,4,steel[0]);box(27,113,6,2,steel[3]);dot(27,113,steel[5])
   // Sweep the brass cross section around the neck and bottom bend.
   function tube(parts){
    for(let k=1;k<parts.length;k++){
     const [x,y,w]=parts[k-1],[X,Y,W]=parts[k]
     const d=Math.hypot(X-x,Y-y)
     for(let i=0;i<=d*2;i++){
      const t=i/(2*d),r=w+(W-w)*t
      for(let j=-r;j<=r;j+=.45){
       const u=j/r,v=abs(u)>.82?0:u<-.4?3:u<-.1?8:u<.23?6:u<.54?2:4
       const px=x+(X-x)*t+j*(Y-y)/d,py=y+(Y-y)*t-j*(X-x)/d
       const light=y>90?.77*sin(.43*px)+.38*sin(.85*py)-.48:0
       dot(px,py,brass(v+light))
      }
     }
    }
   }
   const bow=[]
   for(let i=0;i<=32;i++){
    const a=PI*(1-i/32)
    bow.push([32+10*cos(a),96+10*sin(a),5+i/32])
   }
   tube(bow)
   line(19,101,21,104,gold[9]);line(23,106,25,107,gold[8])
   line(29,110,35,110,gold[2]);line(31,112,36,112,gold[0])
   const bore=y=>y<65?21:22
   for(let y=15;y<=96;y++){
    const x=bore(y),w=2.7+(y-15)*.028
    for(let j=-round(w);j<=round(w);j++){
     const u=j/w,v=abs(u)>.88?0:u<-.7?4:u<-.52?9:u<-.35?7:u<.05?5:u<.53?2:u<.74?5:3
     dot(x+j,y,brass(v+rnd()*1.35-.55+.46*sin(y*.33)))
    }
   }
   // A low mouthpiece, dipped cork end and high arch over the receiver.
   tube([[6,9,1.6],[9,8.5,1.7],[14,5,1.9],[16,4.5,2],[18,5,2.1],
    [20,7,2.2],[21,10,2.4],[21,16,2.7]])
   line(7,8,10,7,gold[9]);line(11,6,15,4,gold[8])
   line(16,4,18,5,gold[10]);line(19,6,20,10,gold[8])
   line(11,4,15,1,gold[1]);line(15,1,19,1,gold[1])
   line(11,5,15,2,gold[7]);line(15,2,19,2,gold[9])
   line(19,2,24,8,gold[1],2);line(19,2,24,8,gold[6])
   line(22,7,18,13,gold[1]);line(22,6,18,12,gold[8])
   box(5,7,2,4,steel[4]);box(5,8,2,1,steel[6])
   box(-1,6,6,6,steel[0]);box(-3,7,3,4,steel[0]);box(-5,8,3,2,steel[0])
   line(-3,8,3,7,steel[3]);line(-4,10,3,11,steel[5])
   for(const x of [-1,2]){
    box(x,6,1,7,gold[5]);dot(x,7,gold[9]);dot(x,12,gold[8])
   }
   for(const y of [14,17,91,94]){
    const x=bore(y),r=y<20?4:6
    box(x-r,y,2*r,3,gold[0])
    box(x-r+1,y+1,2*r-2,1,gold[5]);box(x-r+2,y+1,3,1,gold[9])
   }
   // Long rods, key cups and mother-of-pearl touches.
   for(const [x,y,h] of [[17,22,32],[25,21,43],[16,55,33],[27,60,30]]){
    line(x-1,y,x-1,y+h,gold[0],3)
    line(x,y,x,y+h,gold[6])
    for(let i=0;i<=h;i+=7){
     box(x-2,y+i,4,2,gold[2]);box(x-2,y+i,2,1,gold[8])
    }
   }
   for(const y of [25,31,37]){
    line(26,y+4,29,y,gold[1],2);line(26,y+3,29,y,gold[6])
    box(28,y,3,2,gold[7]);dot(29,y,gold[9])
   }
   const pearls=[27,34,41,48,58,65,72,79]
   for(const y of [22,...pearls,86]){
    const x=bore(y)
    line(x-4,y+1,x+5,y-3,gold[1],2);line(x-4,y,x+5,y-4,gold[6])
    oval(x,y,3.6,3.4,gold[0]);oval(x,y-.4,3,2.4,gold[5])
    box(x-2,y-2,4,1,gold[8]);dot(x-2,y-1,gold[10])
    if(pearls.includes(y)){
     box(x-1,y-1,3,2,'#f6dfc6');dot(x+1,y,'#a97255')
    }
   }
   // Bell throat, reflected room, rolled rim.
   for(let y=58;y<=96;y++){
    const h=min(1,(y-58)/31),x=42+5*(1-h)**2,w=6+7*(1-h)**3
    for(let j=-round(w);j<=round(w);j++){
     const u=j/w,v=abs(u)>.91?0:u<-.78?4:u<-.62?7:u<-.51?9:u<-.26?6:u<-.15?8:u<.18?5:u<.56?2:u<.7?4:u<.82?6:2
     const bands=.61*sin(y*.27+.6*u)+.3*sin(.41*y-u)+(y<61?-1:0)
     dot(x+j,y+j*.38*(1-h),brass(v+rnd()*1.64-.83+bands))
    }
   }
   oval(47,58,14.5,7,gold[0],.39)
   oval(47,58,13.6,6.3,gold[6],.39)
   oval(47,57.5,13,5.7,gold[9],.39)
   oval(47,57.5,12,4.8,gold[3],.39)
   oval(47,58,11,4.2,gold[1],.39)
   oval(46,59,8.5,2.6,gold[0],.39)
   line(35,60,41,63,gold[8]);line(37,61,40,62,gold[10])
   line(28,65,37,69,gold[0],4);line(28,65,37,69,gold[5],2);line(28,65,37,69,gold[8])
   line(28,51,31,54,gold[1],3);line(31,54,31,81,gold[1],3)
   line(28,51,31,54,gold[8]);line(31,54,31,81,gold[7])
   line(31,81,37,87,gold[1],2);line(31,81,37,87,gold[7])
   for(const y of [78,87]){
    oval(40,y,4.5,4.5,gold[1]);oval(40,y,3.5,3.5,gold[5])
    box(38,y-3,3,1,gold[9]);box(39,y-1,3,2,gold[3])
    line(35,y-2,40,y,gold[8]);line(40,y,45,y-2,gold[7])
    dot(40,y,gold[1])
   }
   box(36,93,13,3,gold[1]);box(37,94,10,1,gold[8])
   for(const x of [32,49]){
    line(x,92,x+3,95,steel[0],4);line(x,92,x+3,95,steel[3]);dot(x,92,steel[5])
   }
   if(refined){
    // Rolled lip and the little mountain cut into the lodge bell.
    line(35,54,37,52,gold[8]);line(38,51,42,51,gold[10])
    line(53,64,57,64,gold[9])
    for(const [x,y,d] of [[42,66,4],[47,67,3]]){
     line(x-d,y+d+1,x,y+1,gold[9]);line(x,y+1,x+d,y+d+1,gold[7])
     line(x-d,y+d,x,y,gold[2]);line(x,y,x+d,y+d,gold[1])
    }
    box(40,72,6,1,gold[8]);box(44,73,3,1,gold[2])
    for(const i of pearls){
     const x=bore(i)
     box(x-1,i-1,2,2,'#fffcdf');dot(x+1,i-1,'#fff2c5')
     dot(x,i+1,'#bf7a50');dot(x-2,i+1,gold[4])
    }
   }
  })
 }
 function flute(g,step,upright,refined){
  paint(g,({box,dot,oval,line,grad,rnd})=>{
   // Twisted leather cord over an iron peg.
   line(22,4,43,25,'#290d146b',3);line(3,24,23,4,'#290d146b',3)
   line(21,3,43,24,cane[0],2);line(3,23,22,3,cane[0],2)
   line(22,3,43,23,cane[6]);line(3,22,22,3,cane[5])
   oval(23,5,4,3,'#1a0b0e81');oval(22,3.5,3.1,3,steel[0])
   oval(22,3,2.1,1.7,steel[3]);box(21,2,2,1,steel[5])
   const ends=[60,55,52,48,44,41,39,36],xs=[1,7,13,19,25,30,35,40,45]
   for(let i=0;i<8;i++){
    box(xs[i]+2,16,xs[i+1]-xs[i]+1,ends[i]-14,'#19071099')
    box(xs[i]+1,17,xs[i+1]-xs[i]+1,ends[i]-14,'#26071544')
   }
   for(let i=0;i<8;i++){
    const x=xs[i],w=xs[i+1]-x,b=ends[i]
    box(x,14,w,b-14,cane[0]);box(x+1,b,w-2,1,cane[0])
    for(let j=1;j<w;j++){
     const value=[0,6,9,6,4,2][j]-.3*i/8
     for(let y=15;y<b;y++){
      const v=value+rnd()*1.25-.62-.9*(y-15)/45-(y>30&&y<34?2:0)
      dot(x+j,y,grad(cane,v))
     }
    }
    box(x+1,13,w-1,1,cane[0]);box(x+1,14,w-1,1,cane[8])
    box(x+2,14,w-3,1,cane[0]);box(x+1,15,w-2,1,cane[9])
    for(const y of [18,b-3,b-1]){
     box(x+1,y,w-1,1,cane[2]);box(x+1,y,2,1,cane[4]);dot(x+1,y-1,cane[8])
    }
   }
   // Wool lozenges echo the pattern on the full-size zampoña.
   box(0,21,46,10,'#33101b')
   for(let x=1;x<45;x++){
    dot(x,22,x%3?'#e76231':'#f7b353')
    dot(x,29,x%3?'#bd3921':'#db7b2e')
    for(let y=23;y<29;y++){
     const d=abs((x-1)%9-4)+abs(y-25.5)
     dot(x,y,d>4?y===23||y===28?'#307a70':'#663129':
       d>3?'#ffe1a0':d>2?'#be3a22':d>1?'#65191c':'#ffc564')
    }
   }
   if(refined){
    // Alternate the lozenges in the same colours as the woven wrap.
    for(const x of [5,23,41]){
     box(x-2,24,5,4,'#10666b')
     box(x-1,25,3,2,'#ffdc86')
     dot(x-2,25,'#70cbc1');dot(x+1,24,'#65c8bf')
    }
    line(44,26,47,30,cane[0],2)
    line(45,27,47,31,cane[6]);box(47,31,2,4,cane[0])
    box(46,34,4,6,'#1a2434');box(47,35,2,4,'#29817b')
    box(46,33,4,1,'#ffa247');box(47,35,1,3,'#62c4b0')
    line(2,53,4,50,cane[3]);line(4,50,5,53,cane[4])
   }
  })
 }
 function beat(g,step=-1,upright=false,refined=false,beats){
  paint(g,({box,dot,oval,rnd})=>{
   // One faceplate. The view on the table compresses the panel towards the
   // back edge. Under the railway it's tilted up, leaning on the trestle.
   const up=upright,h=up?44:28,bottom=up?51:37,top=up?3:2
   const sx=(x,y)=>round(2+x+(up?.6:4)*y/h)
   const sy=y=>top+round(y*h/30)
   function strip(x,y,w,height,c){
    for(let j=sy(y);j<sy(y+height);j++)box(sx(x,j-top),j,w,1,c)
   }
   const charcoal='#1a121b',maple=['#291113','#8d3e21','#dd8441','#a15227','#46211b']
   oval(52,bottom-1,49,up?4:5,'#16070e88')
   for(let i=0;i<3;i++)box(8+i,bottom-4+i,91-i*2,4,'#1a0b1391')
   for(const x of [13,88]){
    box(x-1,bottom-1,8,3,charcoal);box(x,bottom-1,6,1,'#342628')
   }
   box(sx(0,h),sy(30)-2,95,bottom-sy(30)+2,charcoal)
   box(sx(4,h),sy(30)+1,87,1,'#61473b')
   box(sx(4,h),sy(30)+2,87,1,'#342431')
   if(!up){
    box(sx(4,h),sy(30)+3,87,2,'#241823')
    for(const x of [8,86])dot(sx(x,h),sy(30)+3,'#865842')
    for(let x=57;x<78;x+=2)box(sx(x,h),sy(30)+3,1,2,'#100e16')
   }
   for(let j=0;j<=h;j++){
    box(2,top+j,95,1,charcoal)
    if(j>h*.25)box(3,top+j,2,1,'#53211a')
    box(sx(0,j),top+j,95,1,charcoal)
    if(j&&j<h)box(sx(4,j),top+j,87,1,j<h*.42?'#4c403f':j<h*.71?'#3b3438':'#2d272e')
    for(let k=0;k<5;k++){
     box(sx(k,j),top+j,1,1,maple[k])
     box(sx(k+90,j),top+j,1,1,maple[k])
    }
   }
   for(const x of [0,90]){
    box(sx(x+1,0),top,3,1,'#f4b661')
    box(sx(x+1,h),sy(30),3,bottom-sy(30)-1,'#582718')
    box(sx(x+2,h),sy(30),1,bottom-sy(30)-2,'#874024')
    for(const j of [2,h-2])dot(sx(x+2,j),top+j,charcoal)
   }
   if(!refined)for(let i=0;i<64;i++)dot(9+rnd()*80,top+1+rnd()*(h-3),rnd()<.5?'#fff4971a':'#16080933')
   else for(const x of [1,91])for(const y of [0,27]){
    strip(x,y,3,3,'#9d5429');strip(x,y,3,1,'#ffdc86');strip(x+1,y+1,1,1,charcoal)
   }
   const bank=refined?beats?.bank||0:0,track=refined?beats?.track||0:0
   // Silkscreen, bank selectors, tempo readout, and five turned knobs.
   strip(5,1,84,1,'#866854')
   strip(6,3,4,2,'#e38642');strip(11,3,6,1,'#efe1bc');strip(11,5,6,1,'#fe9561')
   strip(6,7,11,4,charcoal);strip(7,7,9,3,'#628479')
   strip(7,7,9,1,step>=0?'#bff6bb':'#aec095')
   for(let i=0;i<4;i++){
    const x=20+5*i
    strip(x,7,5,4,charcoal);strip(x,7,4,3,i!==bank?'#625559':'#be7942')
    strip(x,7,4,1,i!==bank?'#aa8672':'#ffd792')
   }
   strip(20,3,10,1,'#b9a995');strip(31,3,8,2,charcoal)
   strip(32,3,3,1,'#ee8e41');strip(36,3,2,1,'#efa149')
   for(const x of [47,55,67,75,83]){
    strip(x-3,3,5,1,'#b7a789')
    const X=sx(x,h*.25),Y=sy(7)
    oval(X+1,Y+2,3.6,2.8,'#1f1520bc')
    oval(X,Y,3,up?3.4:2.8,charcoal);oval(X,Y-.6,2.4,up?2.3:1.9,'#695654')
    dot(X,Y-2,'#f0cc95');dot(X,Y-1,'#c5966e')
   }
   for(let i=0;i<8;i++){
    const x=6+10.5*i
    strip(x,12,7,1,'#b39477')
    strip(x,14,10,6,charcoal)
    strip(x+1,14,8,4,i!==track?'#706368':'#ce9563')
    strip(x+1,14,8,1,i!==track?'#b8a596':'#f9ca88')
    if(refined&&i===track)strip(x+1,14,8,3,'#ffecaa')
    strip(x+3,16,4,1,'#34252a')
   }
   const keys=[['#f47450','#bd4027','#78211f'],['#ffa14b','#db5f23','#903618'],
               ['#ffdc71','#ea9e34','#aa591c'],['#ffecba','#d9b684','#8d654e']]
   strip(5,23,85,6,charcoal)
   for(let j=0;j<16;j++){
    const x=6+5.25*j,[hi,face,edge]=keys[j>>2]
    strip(x,23,4,1,hi);strip(x,24,4,3,face);strip(x,27,4,1,edge)
    strip(x+1,21,2,1,j===step?'#fff798':'#1d121b')
    if(j===step){
     oval(sx(x+2,h*.7),sy(21),5,4,'#ff6d2a77')
     strip(x+1,21,2,1,'#fff5ae')
    }
   }
   if(!up){
    // Warm window reflection across the brushed panel.
    const gleam=g.createLinearGradient(18,top,72,top+21)
    gleam.addColorStop(0,'#ef672800');gleam.addColorStop(.24,'#ffe1aa24')
    gleam.addColorStop(.34,'#ffd49b0a');gleam.addColorStop(.72,'#ffd7a900')
    gleam.addColorStop(1,'#7c225a19')
    box(6,top,90,h,gleam)
   }else{
    const shade=g.createLinearGradient(0,top,0,bottom)
    shade.addColorStop(0,'#1f101661');shade.addColorStop(.6,'#33101019');shade.addColorStop(1,'#7c3d0a19')
    box(3,top,94,bottom-top,shade)
   }
  })
 }
 return {sax,flute,beat}
})()
