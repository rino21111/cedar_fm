/* The way down, seen from the side. The hill is a string of waves: a long
   fall, then a shorter rise with a crest at the end of it. Everything else
   hangs from a crest, because that is where he leaves the ground. */
window.SkiHill=(()=>{
 'use strict'
 const {min,max,cos,PI,floor,abs,sin}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const rand=(i,k=0)=>abs(sin(i*127.1+k*311.7+13.7)*43758.5453)%1
 /* Six places, top to bottom, and no two of them the same shape. The ridge
    rolls, the ice has a cave in it, the Chimney goes down in steps, the tarn is
    flat, the wall falls away and the forest skips along. Each keeps one thing
    you only see there.

    wave  fall, drop, run up, rise. What follows hangs off the crest:
      arc   bells along the path of a jump, at this speed across and up
      shelf a high line: along, up, how long, how far it falls
      gust  wind that holds him up: from, to
      rope  from along, up to along, up, both above the snow
      ice   a thin bridge in the fall before the crest: from, to
      pup   he gets out here, and back in so many waves later
      sign  something left from the climb
    go    a bare stretch: along, down */
 const START=260,LONG=1.3
 const keys=[[-2000,-60],[0,0],[START,0]],shelves=[],gusts=[],ropes=[],ices=[],bells=[],pups=[],signs=[]
 const tracks=[],caves=[],lakes=[],pads=[],slides=[],falls=[],curtains=[],boughs=[],sights=[]
 let x=START,y=0,p,crest
 const row=(list)=>bells.push({id:bells.length,place:p.id,list})
 const arc=(vx,vy,n=5,lift=1,at=x,up=y)=>row(Array.from({length:n},(_,i)=>{const t=.3+i*.2;return {x:at+vx*t,y:up-34+vy*t+310*t*t*lift}}))
 const go=(dx,dy)=>{keys.push([x+=dx,y+=dy])}
 const lip=()=>crest.push([x,y])
 function wave(...w){
  const more=w[4]||{},kick=more.arc||more.shelf||more.rope||more.gust,top=x
  go(w[0]*LONG,w[1]*LONG);go(w[2]*.8,-w[3]*(kick?.42:.26));lip()
  if(more.ice)ices.push({l:top+more.ice[0]*LONG,r:top+more.ice[1]*LONG,id:ices.length})
  if(more.pup)pups.push({l:x-60,waves:more.pup,crest,n:crest.length})
  if(more.sign)signs.push({x:x-40,kind:more.sign})
  if(more.shelf){const [a,up,long,down]=more.shelf;shelf0(x+a,y-up,long,down)}
  if(more.gust)gusts.push({l:x+more.gust[0],r:x+more.gust[1],y,id:gusts.length})
  if(more.rope)rope(...more.rope)
  if(more.arc)arc(more.arc[0],more.arc[1],more.arc[2],more.gust?.45:1)
  if(more.snow)for(const [a,up] of more.snow)boughs.push({x:x+a,y:y-up,id:boughs.length})
 }
 const rope=(a,b,c,d)=>ropes.push({x0:x+a,up0:b,x1:x+c,up1:d,id:ropes.length})
 function shelf0(l,y,long,down,kind='rock',flat=false){const s={l,r:l+long,y,down,kind,flat,id:shelves.length+1};shelves.push(s);return s}
 // Ice hanging in the way of a jump. It breaks if he so much as looks at it.
 const curtain=(a,up,n=4)=>curtains.push({x:x+a,y:y-up,n,id:curtains.length})
 /* A wave that froze as it broke. The snow is level under it, so he goes in at
    the bottom, all the way round, and out a little further on. */
 function loop(R=165,drift=150){
  go(170,0);const l=x,b=y,n=120,pts=[]
  for(let i=0;i<=n;i++){const u=i/n,q=u*PI*2;pts.push({x:l+R*sin(q)+drift*u,y:b-R*(1-cos(q)),roll:-q,angle:0,face:1,front:true})}
  tracks.push(measure({kind:'loop',l,r:l+drift,R,y:b,pts,id:tracks.length}))
  go(drift+190,0)
 }
 /* Round and round a pillar on the way down. It is a circle seen from the
    side, so he crosses in front, goes thin at the edge and comes back behind. */
 function spiral(turns=3,drop=330,R=300){
  const bridge=620,from=x,top=y,deep=turns*drop+20
  shelf0(x-14,y,bridge+30,20,'bridge',true)
  go(70,deep-70);go(170,70);go(bridge+220,0)
  const cx=from+bridge,n=turns*96,pts=[]
  for(let i=0;i<=n;i++){
   const u=i/n,q=PI/2+u*turns*PI*2,w=R*min(1,.35+min(u,1-u)*turns*3)
   pts.push({x:cx-w*cos(q),y:top+20+turns*drop*u+22*(sin(q)-1),roll:0,front:sin(q)>=-.02,face:sin(q)>=0?1:-1})
  }
  for(let i=0;i<=n;i++){const a=pts[max(0,i-1)],b=pts[min(n,i+1)],f=pts[i].face;pts[i].angle=clamp(Math.atan2((b.y-a.y)*1,max(40/96*R*.2,abs(b.x-a.x)))*f,-.7,.7)}
  tracks.push(measure({kind:'spiral',l:cx,r:cx,cx,R,y:top+20,turns,drop,foot:y,pts,id:tracks.length},R*PI*2*turns))
  for(let t=0;t<turns-1;t++)row([-.55,-.28,0,.28,.55].map(k=>({x:cx+R*k,y:top+drop*(t+1)+20+drop*.25*k*.7-34-78*(1-(k/.6)**2),track:tracks.length-1})))
 }
 function measure(t,long){
  let s=0;t.pts.forEach((p,i)=>{if(i)s+=long?long/(t.pts.length-1):Math.hypot(p.x-t.pts[i-1].x,p.y-t.pts[i-1].y);p.s=s});t.length=s;return t
 }
 const spot=(t,s)=>{
  const n=t.pts.length-1;let i=clamp(floor(s/t.length*n),0,n-1);while(i<n-1&&t.pts[i+1].s<s)i++;while(i&&t.pts[i].s>s)i--
  const a=t.pts[i],b=t.pts[i+1],u=clamp((s-a.s)/(b.s-a.s||1));return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),roll:mix(a.roll,b.roll,u),angle:mix(a.angle,b.angle,u),face:a.face,front:a.front}
 }
 // A lake frozen hard enough to skate on, level from bank to bank
 function lake(long,fn){const l=x;go(long,0);lakes.push({l,r:x,y,id:lakes.length});const end=[x,y];fn?.(l,y);[x,y]=end}
 // Gondolas on their way up. The roofs are just the right height.
 function cabins(a,up,n,step,down){for(let i=0;i<n;i++)pads.push({x:x+a+i*step,y:y-up+i*down,w:86,n:i,last:i===n-1,id:pads.length})}
 function place(id,name,high,fn){
  p={id,name,high,x:x===START?0:x,crests:crest=[]};PLACES.push(p);fn();p.end=x
 }
 const PLACES=[]
 place('crown','Summit Ridge',[2846,2710],()=>{
  wave(520,150,300,60)
  wave(620,215,360,95)
  wave(660,250,380,120,{arc:[500,-190]})
  wave(560,205,330,95,{sign:'flag'})
  wave(760,300,430,150,{arc:[560,-250],gust:[260,820]})
  wave(980,300,330,85,{pup:3})
  wave(600,170,320,80,{arc:[430,-60,4]})
  wave(560,160,320,80)
  wave(620,215,380,130,{sign:'cairn'})
  wave(760,310,460,185,{shelf:[400,20,930,130],arc:[590,-300]})
  wave(780,300,430,150,{rope:[260,185,1390,120],sign:'flag'})
  wave(900,330,420,120)
  wave(660,250,420,160,{arc:[600,-280],gust:[300,900]})
  // The cornice lets go, and he rides the front of it down through the cloud.
  wave(500,120,240,40)
  const l=x;go(1500,900);go(420,-20);lip();go(1500,980);go(380,-30);lip();go(1700,1150);go(520,-40);lip();arc(640,-160,5)
  slides.push({l:l-60,r:x-700});sights.push({kind:'ravens',x:l-1500,up:150})
 })
 place('windward','Windward Ice',[2710,2560],()=>{
  wave(820,290,360,100)
  wave(700,240,360,110,{ice:[150,560]})
  wave(560,190,330,100,{arc:[520,-200]})
  wave(820,300,420,150,{ice:[120,760],sign:'flag'})
  wave(760,300,450,170,{shelf:[390,42,1050,165],arc:[590,-290]})
  wave(640,220,340,95,{ice:[60,600]})
  // Under the glacier
  const l=x+500
  wave(900,300,300,70);curtain(380,120);wave(560,190,300,80,{arc:[520,-160,4]});curtain(420,130);wave(620,210,320,80)
  curtain(300,110,3);curtain(560,120,3);wave(700,260,300,60);go(700,330);loop();go(560,240);go(300,-26);lip();curtain(420,130,5)
  wave(640,230,300,70);go(720,340);loop(190,170);go(520,190);go(320,-40);lip();arc(560,-200)
  caves.push({l,r:x-120,id:0})
  wave(700,270,430,160,{gust:[240,700],arc:[600,-290]})
  wave(820,320,460,180,{rope:[260,185,1190,190]})
  wave(640,220,340,100,{ice:[40,520]})
  wave(900,340,470,190,{arc:[620,-330],gust:[320,1100]})
 })
 // Down in steps. Long quiet ledges and then nothing under the skis.
 place('starhollow','The Chimney',[2560,2240],()=>{
  const step=(run,fall,down,more={})=>{
   go(run,run*.13);go(200,-34);lip();if(more.arc)arc(...more.arc);if(more.sign)signs.push({x:x-50,kind:more.sign});if(more.shelf)shelf0(x+more.shelf[0],y-more.shelf[1],more.shelf[2],more.shelf[3]);if(more.gust)gusts.push({l:x+more.gust[0],r:x+more.gust[1],y,id:gusts.length});if(more.rope)rope(...more.rope)
   go(130,fall);go(down,down*.62);go(260,40)
  }
  go(500,170);go(300,-20);lip()
  step(420,190,620,{arc:[600,-120]})
  step(360,260,760,{arc:[620,-250],sign:'cairn'})
  step(420,320,820,{arc:[640,-300,7]})
  wave(620,200,320,80,{pup:2})
  step(300,230,700,{shelf:[420,10,760,190],arc:[600,-270]})
  wave(560,180,330,90)
  go(560,60);spiral(3,340);go(700,300);go(300,-40);lip();arc(600,-260)
  step(420,300,760,{gust:[160,900],arc:[640,-280,6]})
  step(320,240,680,{rope:[230,310,1240,420]})
  step(460,380,900,{arc:[650,-320,8]})
 })
 // Level at last. The ice takes a jump like water takes a stone.
 place('sleepingstones','Blue Tarn',[2240,1930],()=>{
  wave(820,330,360,90,{sign:'flag'})
  go(1100,520)
  lake(5200,(l,b)=>{
   for(const [a,n] of [[700,4],[1300,4],[1900,4]])row(Array.from({length:n},(_,i)=>({x:l+a+i*90,y:b-96+22*(i-1.5)**2*.6})))
   shelf0(l+2700,b-120,520,26,'slab',true);shelf0(l+3480,b-190,460,30,'slab',true)
   row(Array.from({length:4},(_,i)=>({x:l+3540+i*100,y:b-235})))
   sights.push({kind:'fish',x:l+4560,l:l+500,y:b})
  })
  go(420,-46);lip();go(800,330);go(340,-60);lip();arc(560,-260)
  wave(700,260,360,110,{pup:2})
  wave(640,220,340,100,{arc:[480,-120,4]})
  go(900,430)
  lake(4300,(l,b)=>{
   sights.push({kind:'lights',l,r:l+4300})
   for(let k=0;k<5;k++)row(Array.from({length:3},(_,i)=>({x:l+520+k*700+i*95,y:b-88+(i-1)**2*16})))
  })
  go(380,-52);lip();arc(620,-280);wave(780,320,420,140,{gust:[200,820]})
 })
 // The big one. Everything here is further down than it looks.
 place('weepingstair','The Granite Wall',[1930,1500],()=>{
  wave(1100,520,420,130,{arc:[620,-260]})
  wave(1250,680,460,160,{arc:[660,-320,7]})
  go(620,150);go(260,-60);lip()
  // Out over the gorge, from roof to roof
  cabins(760,-60,4,1040,120)
  go(260,560);go(3560,760);go(420,-60);lip()
  wave(900,420,400,130,{arc:[600,-260],sign:'flag'})
  // Three lines, one after another
  rope(420,560,1250,530);rope(1560,645,2400,730);rope(2740,880,3550,760)
  go(300,420);go(3300,820);go(420,-50);lip()
  wave(760,300,420,150,{shelf:[420,30,980,240],arc:[600,-290]})
  wave(720,250,360,120)
  // The falls, frozen from top to bottom
  go(420,70);{const l=x;go(1900,1650);falls.push({l:l+110,r:x-240});row(Array.from({length:7},(_,i)=>({x:l+420+i*170,y:0,snow:58})))}
  go(560,-90);lip();arc(760,-330,8)
  wave(1200,560,420,120)
 })
 // Quick and small and close together, in and out of the trees
 place('lanternwood','Cedar Run',[1500,1085],()=>{
  const hop=(a,b,more)=>wave(a,b,260,90,more)
  wave(700,260,340,110,{snow:[[330,150]]})
  hop(420,130);hop(420,140,{snow:[[330,150]]});hop(430,130,{pup:4,arc:[440,-90,4]});hop(400,125);hop(430,140,{snow:[[300,140],[620,120]]})
  wave(560,200,380,150,{sign:'cairn'})
  // The fallen cedar from the first climb of all
  shelf0(x+380,y+6,1500,300,'log');arc(560,-260);go(1500,560);go(360,-60);lip()
  hop(420,140);sights.push({kind:'tunnel',x:x+330});go(760,250);go(260,-34);lip()
  hop(430,140,{snow:[[330,150]]});sights.push({kind:'hart',l:x,r:x+5200})
  hop(420,130);hop(460,150,{arc:[470,-140,4]});hop(400,130,{snow:[[320,150]]});hop(440,150);hop(420,130,{snow:[[300,140],[600,130]]})
  wave(640,230,360,130,{rope:[240,170,1150,150]})
  wave(620,220,360,120)
  // One last long run at the water
  go(1500,820);go(560,-150);lip()
 })
 const LENGTH=x,LEAP={x,y,to:x+3000,down:330,time:3.55}
 keys.push([x+130,y+370],[x+2560,y+370],[x+2760,y+296],[LEAP.to,y+LEAP.down],[LEAP.to+700,y+440],[LEAP.to+3000,y+450],[LEAP.to+9000,y+460])
 lakes.push({l:x+130,r:x+2560,y:y+370,id:lakes.length,wide:true})
 // Where the snow runs out, and where he comes to a stand by the car
 const FINISH=LEAP.to+1150,STOP=FINISH+240,melt=x=>clamp((x-(FINISH-900))/760)
 for(const q of pups)q.r=q.crest[min(q.crest.length-1,q.n-1+q.waves)][0]-80
 // The snow, and how steep it is there
 let last=1
 function span(x){
  while(last>1&&x<keys[last-1][0])last--
  while(last<keys.length-1&&x>=keys[last][0])last++
  return last
 }
 function ground(x){const i=span(x),[a,p]=keys[i-1],[b,q]=keys[i];return p+(q-p)*(1-cos(PI*clamp((x-a)/(b-a))))/2}
 const slope=x=>(ground(x+3)-ground(x-3))/6
 for(const b of bells)for(const q of b.list)if(q.snow)q.y=ground(q.x)-q.snow-34
 for(const r of ropes){r.y0=ground(r.x0)-r.up0;r.y1=ground(r.x1)-r.up1}
 // A shelf rolls a little too. Its tip curls up so it throws him on.
 function shelf(s,x){if(s.flat)return s.y+s.down*clamp((x-s.l)/(s.r-s.l));const u=clamp((x-s.l)/(s.r-s.l));return s.y+s.down*ease(u*1.08)-9*sin(u*PI*4)-(u>.9?26*((u-.9)/.1)**2:0)}
 const height=(on,x)=>on?shelf(on,x):ground(x)
 const steep=(on,x)=>on?(shelf(on,min(on.r,x+3))-shelf(on,max(on.l,x-3)))/(min(on.r,x+3)-max(on.l,x-3)):slope(x)
 const at=x=>PLACES.findLast(p=>x>=p.x)||PLACES[0]
 const altitude=x=>{const p=at(x);return mix(...p.high,clamp((x-p.x)/(p.end-p.x)))}
 /* What fell in the night. The hill stays where it is, but the snow changes
    how it rides, and the bells hang a little higher or further on. */
 const SNOW=[
  {id:'fresh',name:'Fresh snow',drag:1.1,soft:1.35,lift:1,note:'Soft landings today.'},
  {id:'wind',name:'Windy',drag:1,soft:1,lift:1.3,note:'The gusts carry further today.'},
  {id:'fast',name:'Fast snow',drag:.86,soft:.88,lift:1,note:'Quick skis today.'}
 ]
 const snow=day=>SNOW[((day||1)*2+floor((day||1)/3))%SNOW.length]
 function hang(day){
  return bells.map(b=>{if(b.list[0].track!=null||b.list[0].snow)return {...b,list:b.list.map(q=>({...q}))};const u=rand(b.id+1,day||1),far=(u-.5)*90,up=(rand(b.id+1,(day||1)+40)-.35)*34;return {...b,list:b.list.map(q=>({x:q.x+far,y:q.y-up}))}})
 }
 return {PLACES,LENGTH,LEAP,FINISH,STOP,melt,START,shelves,gusts,ropes,ices,bells,pups,signs,tracks,caves,lakes,pads,slides,falls,curtains,boughs,sights,spot,keys,ground,slope,shelf,height,steep,place:at,altitude,snow,hang,clamp,mix,ease,rand}
})()
