/* The enlarger and three trays on the basement worktop. A print is
   registered to (40,38) on a 464×332 plate. Only the water surface
   needs repainting while the tray is being rocked. */
window.WetBench=(()=>{
 'use strict'
 const {min,max,round,abs,sin,cos,sqrt}=Math
 const ink='#180f19',cream='#fff6c4'
 const glaze={
  developer:['#41111c','#72211f','#a72d1a','#d84920','#fa682a','#ff9a4e','#ffe895'],
  stop:     ['#4d1f20','#883215','#b74e11','#d97417','#ffa928','#ffd264','#fff3b2'],
  fixer:    ['#20202a','#323137','#43534b','#59806e','#81a68a','#b6c69c','#fff3c1']
 }
 function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 function grad(g,x,y,u,v,...colors){
  const q=g.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c))
  return q
 }
 // Use stepped corners throughout, including the slotted screw heads.
 function bevel(g,x,y,w,h,r,c){
  g.beginPath()
  for(let i=0;i<r;i++){
   const d=round(r-sqrt(r*r-(r-i-.5)**2))
   g.rect(x+d,y+i,w-2*d,1)
   g.rect(x+d,y+h-i-1,w-2*d,1)
  }
  if(h>r*2)g.rect(x,y+r,w,h-2*r)
  g.fillStyle=c;g.fill()
 }
 function screw(g,x,y,dir){
  bevel(g,x-4,y-4,10,10,5,'#160b15ba')
  bevel(g,x-4,y-4,9,9,4,ink)
  bevel(g,x-3,y-3,7,7,3,grad(g,x-2,y-3,x+1,y+3,'#fff8cd','#b3856d','#6e4f4b','#eab882'))
  for(let i=-2;i<=2;i++){
   rect(g,x+i,y+dir*i+1,1,1,'#ffdf97')
   rect(g,x+i,y+dir*i-1,1,2,'#311923')
  }
 }
 function knob(g,x,y){
  bevel(g,x-10,y-9,25,26,12,'#1007149f')
  bevel(g,x-12,y-12,25,25,12,ink)
  bevel(g,x-11,y-11,23,23,11,grad(g,x-8,y-8,x+4,y+8,'#ffde98','#ad7764','#4d3335','#231722'))
  for(let i=0;i<22;i++){
   const a=i*Math.PI/11
   rect(g,x+round(10*cos(a)),y+round(10*sin(a)),1,2,'#160c17cc')
  }
  bevel(g,x-9,y-9,19,19,9,grad(g,x-4,y-9,x+5,y+6,'#1d1019','#4d3435','#2b1f2a'))
  bevel(g,x-7,y-7,15,15,7,grad(g,x-5,y-4,x+4,y+5,'#7a5a51','#433138','#2d1a24','#8f6254'))
  bevel(g,x-5,y-5,11,11,5,grad(g,x-1,y-5,x+3,y+5,'#382429','#1a0e19','#654038'))
  rect(g,x-5,y-7,4,1,'#ffd08f')
  rect(g,x+1,y-10,1,6,'#f59643')
 }
 // One inch on this 8×12 easel spans 32 pixels. The two indexed sliders
 // overlap the fixed measuring edges, with the pointers at 8 and 12.
 function ruler(g,across){
  const length=across?384:256
  const draw=(x,y,w,h,c)=>across?rect(g,x,y,w,h,c):rect(g,y,x,h,w,c)
  const shine=across?grad(g,42,0,424,65,'#ffd68a','#ffed9e','#d78a3a','#fbc764','#d1792e'):
   grad(g,0,40,18,294,'#ffcc67','#db7827','#fbb64e','#b1632c')
  draw(32,12,length+16,22,ink)
  draw(33,13,length+14,20,'#874719')
  draw(33,13,length+14,18,shine)
  draw(35,13,length+8,1,'#fff0b4')
  draw(33,30,length+14,1,'#ffe491aa')
  draw(35,32,length+11,1,'#ca783b')
  g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<=length;i+=4){
   const major=i%32===0,x=40+i,y=major?23:i%16===0?25:i%8===0?27:28
   draw(x+1,y+1,1,30-y,'#fff0c2b0')
   draw(x,y,1,30-y,'#512419')
   if(major){
    g.fillStyle='#572e20'
    window.PanelType.draw(g,String(i/32),across?x:19,across?18:x,10,14)
   }
  }
  for(const [start,length] of [[46,36],[98,7],[112,20],[159,38],[245,11]]){
   draw(start,14,length,1,'#fff0c263')
   draw(start+17,31,length-5,1,'#481c1670')
  }
 }
 function easel(g){
  bevel(g,5,5,454,322,8,ink)
  bevel(g,6,6,452,319,7,grad(g,6,6,452,295,'#9f6d58','#4c3334','#211722','#67403b'))
  bevel(g,6,6,452,316,7,grad(g,0,10,215,350,'#ba8168','#764f46','#2e2026','#513138'))
  bevel(g,7,7,450,313,6,grad(g,24,2,310,402,'#483338','#32232b','#1c1420'))
  rect(g,13,6,84,1,'#ffd686');rect(g,99,6,38,1,'#ffcb8194')
  rect(g,6,19,1,65,'#f4a865')
  // Spring-loaded runners, exposed only between the screws.
  for(const horizontal of [true,false]){
   const rail=(start,offset,length,width,color)=>horizontal?rect(g,start,313+offset,length,width,color):rect(g,446+offset,start,width,length,color)
   const end=horizontal?380:250
   rail(48,0,end,6,'#875341')
   rail(48,0,end,5,'#100d15')
   rail(54,1,end-12,3,'#765454')
   rail(54,1,end-12,1,'#f5b779')
   rail(118,1,21,1,cream)
   rail(140,1,63,1,'#ca8457')
  }
  // Burnished sliding masks.
  bevel(g,11,22,434,291,4,ink)
  bevel(g,11,11,434,301,4,grad(g,36,6,371,311,'#651c0f','#efaa56','#88431d','#d78f47'))
  rect(g,12,300,432,10,grad(g,44,299,355,324,'#b47436','#ffe88d','#e9a245','#9e4d20','#c6782c'))
  rect(g,427,13,17,298,grad(g,424,12,442,305,'#bd7629','#f7b457','#aa5826','#dc9842','#8b441b'))
  rect(g,32,299,399,1,'#fff1ad');rect(g,429,16,1,294,'#ffe89c')
  rect(g,442,36,1,239,'#ffe29270');rect(g,431,178,1,35,'#ffea9863')
  for(const [x,w] of [[71,21],[108,52],[170,8],[236,36],[290,27],[385,31]]){
   rect(g,x,301,w,1,'#fff8c540')
   rect(g,x+5,309,w-4,1,'#38122050')
  }
  // Warm border of the sheet beneath the masks.
  rect(g,32,31,397,268,ink)
  rect(g,34,33,394,265,grad(g,72,7,314,334,'#fff5c6','#ffe4a1','#e7ad78'))
  rect(g,34,33,394,2,'#58201970');rect(g,34,34,2,264,'#57231a66')
  ruler(g,true);ruler(g,false)
  // Corner hardware and knurled clamps on the 8 and 12 inch stops.
  for(const [x,y] of [[22,22],[438,305]]){
   bevel(g,x-9,y-9,21,21,3,ink)
   bevel(g,x-8,y-8,19,18,2,grad(g,x-5,y-8,x+8,y+10,'#ffe5aa','#8d6d60','#43333e','#926554'))
   screw(g,x+1,y+1,1)
  }
  for(let i=0;i<4;i++){
   rect(g,426+i,27-i,1,2*i+1,'#93221a')
   rect(g,27-i,296+i,2*i+1,1,'#93221a')
  }
  knob(g,442,21);knob(g,22,313)
  for(const [x,y,d] of [[40,316,-1],[418,316,1],[449,40,-1],[449,287,-1]])screw(g,x,y,d)
 }
 function bubble(g,x,y,big){
  if(big){
   bevel(g,x-2,y-2,5,5,2,'#1408169c')
   bevel(g,x-1,y-1,3,3,1,'#ffd58c4f')
   rect(g,x-1,y-1,2,1,'#fff0c3dc')
   rect(g,x,y+2,1,1,'#ffd689ab')
  }else{
   rect(g,x,y,2,2,'#130913a1');rect(g,x,y,1,1,'#ffecafb5')
  }
 }
 function bath(g,stage){
  const [rim,shade,mid,body,light,lip,spec]=glaze[stage]
  const edge=(n,dy,r,c)=>bevel(g,n,n-1+dy,464-2*n,328-2*n,r,c)
  // Rolled rim, with light catching on the inside of the near edge.
  edge(4,5,18,ink)
  edge(5,4,17,grad(g,5,0,458,0,shade,mid,shade,rim))
  edge(4,1,18,rim)
  edge(5,0,17,grad(g,5,9,407,353,lip,light,body,mid,rim))
  edge(6,0,16,grad(g,0,0,173,391,spec,lip,body,mid))
  edge(7,0,15,grad(g,0,0,293,340,light,body,mid,shade))
  edge(10,0,13,grad(g,70,2,162,341,body,mid,body,light))
  edge(12,0,11,grad(g,36,55,405,242,shade,mid,light,lip))
  edge(13,0,10,rim)
  edge(14,0,10,grad(g,16,14,258,357,rim,shade,mid,light))
  edge(18,0,8,grad(g,28,38,335,328,shade,rim,body))
  // Break the shine where glaze has thinned, particularly at the handles.
  for(const [x,y,w] of [[26,5,44],[79,5,29],[117,5,4],[256,6,51],[328,6,9],[380,6,17],[72,314,41],[142,314,15],[185,314,8],[285,314,63],[359,314,16]]){
   rect(g,x,y,w,1,spec);rect(g,x+w+3,y,3,1,lip)
  }
  rect(g,6,25,1,76,spec);rect(g,6,108,1,9,spec)
  rect(g,451,136,1,37,lip);rect(g,451,218,1,31,spec)
  for(const x of [8,453]){
   for(let i=0;i<12;i++){
    const y=128+6*i
    rect(g,x,y,4,2,shade)
    rect(g,x,y+2,4,1,lip)
   }
  }
  // Submerged corrugations. They show just at the ends of the paper.
  edge(22,0,7,grad(g,42,48,312,289,mid,shade,rim,shade))
  for(let x=39;x<436;x+=19){
   rect(g,x,22,6,281,rim)
   rect(g,x,22,1,281,body)
   rect(g,x+1,22,2,281,light+'8f')
   rect(g,x+5,22,2,281,mid)
  }
  edge(21,0,8,grad(g,34,19,230,343,'#180e1bcb','#44142960','#40141a3a','#2a0c1e60'))
  // The folded diagonal channel leads into the pouring corner.
  bevel(g,442,4,17,19,4,rim)
  bevel(g,442,5,16,18,3,body)
  rect(g,442,5,12,1,lip)
  rect(g,457,9,1,13,mid)
  for(let d=0;d<18;d++){
   const x=456-d,y=5+d,w=3+round(d*.45)
   for(let i=-w;i<=w;i++){
    const slope=i<0?[shade,lip,body,mid,shade,shade]:[lip,light,body,mid,shade,shade]
    const c=[rim,lip,light][d]||slope[w-abs(i)]||(d<7?shade:rim)
    rect(g,x+i,y+i,1,2,c)
   }
  }
  // Waterline and lamp reflection.
  rect(g,31,20,406,2,'#130610a0')
  rect(g,21,28,2,270,'#180b15bb')
  rect(g,28,305,408,1,lip)
  rect(g,441,29,1,266,light)
  for(const [x,y,w] of [[46,22,29],[85,23,21],[89,24,5],[110,22,44],[219,22,16],[259,23,5],[155,304,29],[194,304,8],[318,303,37],[352,302,5]]){
   rect(g,x,y,w,1,spec+'aa')
  }
  for(const [x,y,h] of [[23,40,65],[24,37,14],[23,116,5],[23,138,19],[23,201,30],[439,65,17],[440,157,32],[440,228,35]]){
   rect(g,x,y,1,h,lip+'83')
  }
  // The sheet floats just clear of the fluting.
  bevel(g,33,34,404,272,3,'#190b1699')
  rect(g,34,33,399,269,'#140a16bd')
  rect(g,33,31,398,269,'#975239')
  rect(g,33,31,398,267,grad(g,40,31,406,294,'#fff2ba','#efb778','#dc965d'))
  rect(g,33,31,394,1,'#fff3ca')
  rect(g,33,31,1,263,'#ffda9b')
  rect(g,33,298,398,2,'#ab6539')
  rect(g,431,34,1,267,'#9c5832')
  // Small clusters gather at different corners of each tray.
  const dx=stage==='developer'?0:stage==='stop'?72:130
  const dy=stage==='developer'?0:stage==='stop'?145:81
  for(const [x,y,r] of [[29,42,1],[27,46],[30,53],[128,28],[133,27,1],[138,28],[261,29],[437,255,1],[436,259],[438,263],[435,263],[298,302],[295,302],[86,302],[49,302,1],[44,302],[27,243]]){
   if(x<32)bubble(g,x,28+(y+dy-28)%267,r)
   else if(x>434)bubble(g,x,y-dy,r)
   else bubble(g,x+dx,y,r)
  }
  for(const [x,y] of [[36,9],[42,10],[8,90],[10,87],[8,226],[319,8],[338,9],[342,9],[455,212],[173,317],[179,318],[403,317]]){
   const side=x<=11||x>=453
   const u=side?x:23+(x+dx-23)%408,v=side?27+(y+dy-27)%271:y
   bubble(g,u,v,(x+y+dx)%3===0)
  }
 }
 function draw(g,stage){
  g.save()
  g.clearRect(0,0,464,332)
  bevel(g,6,9,458,323,18,'#14091155')
  bevel(g,8,10,453,320,17,'#100a129c')
  if(stage==='easel')easel(g)
  else if(glaze[stage])bath(g,stage)
  g.clearRect(40,38,384,256)
  g.restore()
 }
 // A wave steepens at the low end. The reflected crest breaks into
 // short streaks as it recedes. The picture beneath never stretches.
 function ripple(g,stage,tilt=0,flow=0,time=0){
  g.clearRect(0,0,464,332)
  if(!glaze[stage])return
  const strength=min(1,max(flow,abs(tilt)))
  if(strength<.02)return
  g.save()
  const warm=glaze[stage][6]
  g.globalAlpha=.55*strength
  for(const dir of [-1,1]){
   const side=dir*tilt
   const height=(1+side)*3+flow*1.5
   for(let y=29;y<300;y+=3){
    const phase=y*.037+time*3
    const bow=sin(phase)+.25*sin(phase*3)
    const x=round(232+dir*(209-height*(1.15+.8*bow)))
    rect(g,x,y,2,3,'#44172288')
    if(bow>-.25)rect(g,x-dir,y,1,3,warm)
    if(bow>.64)rect(g,x-4*dir,y,1,3,'#ffecae87')
   }
  }
  // Soft reflection of the upper-left lamp, broken over moving water.
  const offset=tilt*37+16*cos(2.9*time)
  for(let k=0;k<7;k++){
   const y=38+k*38
   const phase=1.8*time+k*2.65
   const x=round(76+offset+32*sin(k*16+1.35*time)+.0017*(y-151)**2)
   for(let j=0;j<4;j++){
    const dy=round(y+7*cos(phase)+j*3)
    const w=(j===0?33:11+8*sin(j+k))+7*tilt
    g.globalAlpha=strength*(.08+.08*cos(phase+j*1.3))
    for(let i=0;i<w;i+=2){
     const u=max(24,x+i+round(7*sin(j*5+k)))
     if(u>24)rect(g,u,dy+round(1.9*sin(i*.12+phase)),2,1,cream)
    }
   }
  }
  g.restore()
 }
 return {draw,ripple}
})()
