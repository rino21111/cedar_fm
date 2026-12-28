/* A small press for the bedroom shelf. Each plate contains only the
   givens. Pencil marks, page numbers and finished impressions travel
   with the house save, even when the book is picked up away from home. */
window.CedarLibrary=(()=>{
'use strict'
const {PI,sin,cos,min,max,abs,floor,round,hypot}=Math,TAU=PI*2,S=720
const seq=n=>Array.from({length:n},(_,i)=>i),limit=(x,a,b)=>min(b,max(a,x))
const paper='#f1e0b7',ink='#39312b',lead='#334866',red='#95352b',green='#235847',foil='#f4d69b'
const books=[
 {id:'points',name:'The Signalman’s Handbook',cover:['The Signalman’s','Handbook'],cloth:'#265157',code:'CVR',
  titles:['Local service','The north siding','Double slip','Baggage cars','Early departures','Morning freight','The branch line','On the viaduct','A crowded platform','The last connection'],
  note:handWords('Tap a pair of tracks to cross them or send them straight. Each train must reach its own platform number.'),
  lesson:'Follow one line from its platform on the right. Which points could bring it there?',
  find:'A railway handbook from the station bench.',final:'I got the last train in with a minute to spare.'},
 {id:'garden',name:'Paper Gardens',cover:['Paper','Gardens'],cloth:'#4d6545',code:'葉',
  titles:['A little shade','Rain garden','Green ink','Tea leaves','Stone and moss','Overgrown','The footbridge','The leaning pine','A quiet slope','The old orchard'],
  note:'Plant one tree in each row, column and outlined plot. Trees can’t touch, even diagonally. Stones stay bare.',
  lesson:'Look for a small plot. A tree there shades the eight squares around it.',
  find:'A green book with a pressed leaf between its pages.',final:'The path through the orchard is in shade again.'},
 {id:'gears',name:'The Clockmaker’s Notebook',cover:['The Clockmaker’s','Notebook'],cloth:'#893f31',code:'XII',
  titles:['The brass key','Minute hand','The workbench','At half past','Watch spring','Six bells','The apprentice','Lost seconds','The escapement','At the stroke of twelve'],
  note:'Wind brass one tick. Dials above, below, left and right turn back a tick. Point every hand up, even silver.',
  lesson:'Find a dial moved by just one brass wheel. A full turn has no effect.',
  find:'A notebook folded inside the clockmaker’s drawer.',final:'For one second, every clock in the house agreed.'},
 {id:'night',name:'After Dark',cover:['After','Dark'],cloth:'#33365c',code:'✦',
  titles:['A narrow beam','Twilight','In the rafters','Passing lights','Blue distance','A hidden moon','Pale fire','Three lanterns','The long eclipse','Daybreak'],
  note:'Flip the mirrors. Lead each beam to its numbered ring, light every star and leave the moons in shadow.',
  lesson:'Start at the hollow ring and follow the light backwards. Beams may cross.',
  find:'A book of starlight and shadow from the top bunk.',final:'For a moment the stars looked like lights across the lake.'},
 {id:'paths',name:'The Sunday Supplement',cover:['The Sunday','Supplement'],cloth:'#825322',code:'No.',
  titles:['The morning walk','Side streets','Around the square','A detour','By the shore','Borrowed time','Around the block','The long way','Post roads','Sunday evening'],
  note:'Join the numbers in order, ending at the last. Visit every pale square once. No diagonals. Go straight on bars and turn on diamonds.',
  lesson:'A corner or a narrow passage often forces the next few steps. Trace back to undo.',
  find:'A folded collection of longer walks inside the paper.',final:'A whole afternoon passed before I put the pencil down.'}
]
// Ten individually checked plates in each volume, in reading order.
const plates=[
 [ // rails
  [3,3,[[0,0],[1,1],[2,0]],[1,2,0],0],
  [4,4,[[0,2],[1,1],[2,2],[3,0]],[2,0,3,1],5],
  [4,5,[[0,0],[1,1],[2,2],[3,0],[4,1]],[2,1,3,0],17],
  [5,4,[[0,1],[0,3],[1,2],[1,0],[2,1],[3,0]],[4,1,0,2,3],37],
  [5,5,[[0,3],[1,1],[2,0],[2,2],[3,1],[3,3],[4,2]],[0,3,4,1,2],1],
  [6,5,[[0,1],[1,0],[1,4],[1,2],[2,3],[2,1],[3,2],[4,3]],[1,3,2,5,0,4],113],
  [6,5,[[0,0],[1,1],[2,0],[2,4],[2,2],[3,1],[3,3],[4,0],[4,4]],[3,2,0,4,1,5],141],
  [6,6,[[0,3],[0,0],[1,2],[1,4],[2,1],[2,3],[3,4],[3,2],[4,3],[5,0]],[4,0,5,1,3,2],38],
  [7,6,[[0,0],[0,3],[0,5],[1,4],[1,1],[2,5],[2,3],[2,0],[3,2],[4,3],[5,4]],[1,2,4,6,0,5,3],1026],
  [7,7,[[0,2],[0,4],[0,0],[1,1],[1,3],[1,5],[2,0],[2,2],[2,4],[3,3],[4,5],[5,4],[6,2]],[1,3,6,5,0,4,2],258]
 ],
 [ // gardens
  [5,"0000000001332223324433444",[]],
  [5,"1000011133211332433344333",[]],
  [6,"111000110000412225444235444235444455",[]],
  [6,"222000223311223333223333244433554443",[]],
  [6,"111002331102334442534444534444554444",[]],
  [7,"1100222133222233332223333224333344433335443366544",[]],
  [7,"2111130222213022223334222333444555344555556655555",[13,43]],
  [8,"2211111022111110223155552333455526664555666645556666555577665555",[5,18,38]],
  [8,"0222211102333111223333662273336677753446777556667777666677777666",[13,25,44]],
  [9,"000000011200000111220300011223301111243333355443333755666333775666377777666377788",[19,21,80]]
 ],
 [ // clocks
  [2,4,[2,3],[3,2,3,1]],
  [3,4,[0,2,7],[1,2,1,3,3,3,3,1,3]],
  [3,4,[1,3,5,7],[0,2,3,2,1,3,2,0,1]],
  [3,4,[1,2,4,7,8],[3,1,1,2,3,1,2,1,1]],
  [3,4,[0,2,3,4,5,6],[0,2,1,2,1,0,2,2,3]],
  [4,6,[0,2,3,7,9,12,14],[3,2,4,4,3,2,1,1,3,4,5,2,5,0,3,3]],
  [4,6,[0,2,6,7,8,9,12,14],[4,5,4,1,3,4,0,3,4,4,2,4,5,3,2,4]],
  [4,6,[0,1,2,4,5,7,11,12,14],[5,4,4,5,4,5,0,3,1,1,5,3,3,4,5,5]],
  [4,6,[1,3,4,5,6,7,8,11,13,14,15],[0,2,1,2,3,4,1,1,4,2,4,5,1,3,1,1]],
  [5,6,[1,4,5,8,9,12,13,16,17,20,21,22,24],[5,5,1,3,4,2,5,1,2,0,4,1,5,4,0,3,3,3,2,1,3,2,0,2,5]]
 ],
 [ // mirrors
  [4,[1,12,13],[[12,3]],[[3,0]],[5],[10],6],
  [5,[2,4,10,12],[[20,3]],[[4,3]],[15,20],[16],14],
  [5,[0,1,5,8,18],[[1,1]],[[15,2]],[15,17],[9],3],
  [5,[3,9,13,14,23,24],[[0,0],[9,2]],[[3,3],[24,1]],[18,2],[21,5],45],
  [6,[6,8,12,13,27,33,34],[[2,1],[24,0]],[[1,3],[34,1]],[26,2],[31,22],35],
  [6,[13,16,21,22,26,27,34,35],[[23,2],[32,3]],[[5,3],[31,1]],[23,29,25],[12,8],148],
  [7,[14,17,23,25,28,36,38,43,44],[[0,0],[4,1]],[[6,0],[28,2]],[2,24,0],[33,8,7],500],
  [7,[4,11,13,14,15,20,25,26,43,46],[[6,2],[43,3],[1,1]],[[20,0],[47,1],[42,1]],[32,40,44],[17,38,22],769],
  [8,[3,5,26,29,34,35,45,51,55,57,60],[[47,2],[3,1],[60,3]],[[63,1],[31,0],[1,3]],[31,63,41],[7,0,20],1428],
  [8,[4,12,13,21,27,28,29,31,35,37,54,62,63],[[60,3],[40,0],[23,2]],[[55,0],[47,0],[7,0]],[23,60,22,47],[50,25,56,57],4315]
 ],
 [ // paths
  [5,[5,14,18,15,16],[12],{"3":1,"11":2,"13":2,"17":2,"20":2}],
  [5,[9,5,10,17,6],[14,19,24],{"1":1,"12":2,"15":2,"18":2,"22":1}],
  [6,[31,13,15,17,9],[5,28,29,34,35],{"32":2,"2":1,"7":1,"8":1,"19":1,"23":2,"25":2}],
  [6,[18,11,10,21,16],[24,25,26,30,31,32],{"0":2,"33":2,"2":2,"8":1,"22":2,"27":2,"29":1}],
  [6,[0,34,29,11,25],[15,16,21,22,27,28],{"5":2,"7":2,"8":2,"20":2,"24":1,"26":2,"30":2}],
  [7,[1,9,20,12,25,32,16,30],[38,39,40,41,44,45,46,47,48],{"2":2,"3":1,"11":1,"21":2,"26":1,"27":2,"29":2,"31":2}],
  [7,[1,35,30,9,33,12,23,18],[38,39,42,45,46],{"34":1,"3":1,"6":2,"11":1,"14":1,"15":1}],
  [7,[29,35,48,5,16,25,33,18],[8,15,26],{"0":2,"40":1,"9":2,"42":2,"46":1}],
  [8,[7,0,48,63,50,41,21,14],[9,28,29,36,37,38,39,42,43,44,45,46,47],{"32":1,"34":2,"35":2,"5":1,"16":1,"17":2,"53":1,"26":1}],
  [8,[31,55,54,14,12,43,56,19],[0,1,8,9,32,33,40,41],{"35":1,"4":2,"6":2,"45":1,"46":1,"53":2,"22":1,"27":2}]
 ],
]
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function stroke(g,p,col,w=1){
 g.beginPath();g.lineJoin='round';g.lineCap='round'
 for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
 g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function line(g,x,y,a,b,c,w=1){stroke(g,[x,y,a,b],c,w)}
function circle(g,x,y,r,c,w=0,b=r){
 g.beginPath();g.ellipse(x,y,r,b,0,0,TAU)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function shape(g,p,c){
 g.beginPath();for(let k=0;k<p.length;k+=2)g.lineTo(p[k],p[k+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function text(g,s,x,y,size,col=ink,face='Georgia,serif',maxWidth=800){
 g.font='bold '+size+'px '+face;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle'
 g.fillText(s,x,y,maxWidth)
}
function grad(g,x,y,a,b,colors){
 const f=g.createLinearGradient(x,y,a,b)
 colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
}
function grain(g,w,h,seed=71){
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let n=0;n<w*h*.021;n++)rect(g,r()*w,r()*h,1+r()*2,1,r()>.51?'#fff6bb22':'#27102220')
}
const plateColors=['#b83e2b','#365378','#437746','#9e6021','#7b4165','#16717f','#5a4737']
function star(g,x,y,r,c){
 const a=seq(8).flatMap(j=>[x+r*cos(j*PI/4)*(j%2?.31:1),y+r*sin(j*PI/4)*(j%2?.31:1)])
 shape(g,a,c)
}
function fir(g,x,y,h,a,b){
 rect(g,x-h*.035,y-h*.55,h*.07,h*.55,a)
 for(let j=0;j<4;j++){
  const Y=y-h+j*h*.172,w=h*(.13+j*.05)
  shape(g,[x,Y,x+w,Y+h*.33,x+2,Y+h*.28,x-w,Y+h*.33],a)
  shape(g,[x,Y,x,Y+h*.29,x-w,Y+h*.33],b)
 }
}
// Little foil-stamped woodcuts double as endpapers when the book is done.
function vignette(g,i,x,y,k,colour=foil){
 g.save();g.translate(x,y);g.scale(k,k)
 const f=books[i],c=f.cloth
 g.beginPath();g.arc(0,0,86,0,TAU);g.clip()
 circle(g,0,0,86,c)
 for(let j=0;j<19;j++)line(g,-86,j*9-81,86,j*9-81,colour+'42',1)
 if(i===0||i===4){
  circle(g,-31,-23,35,colour)
  for(let j=0;j<3;j++){
   const h=-27+22*j
   const p=[-96,h+26,-52,h+4,-19,h+28,26,h-16,78,h+16,93,h]
   shape(g,[...p,98,99,-96,99],c);stroke(g,p,colour,2)
  }
  if(i===0){
   rect(g,-87,27,175,9,colour)
   for(let j=-75;j<76;j+=30){
    rect(g,j-2,34,28,48,colour);circle(g,j+12,54,11,c);rect(g,j+1,53,22,31,c)
   }
   for(let j=0;j<3;j++){
    const X=j*32-58
    rect(g,X,10,29,14,colour);rect(g,X-2,8,33,3,colour)
    for(let q=0;q<4;q++)rect(g,X+3+q*6,12,4,6,c)
    for(let q=0;q<2;q++)circle(g,X+6+q*17,24,3,colour)
   }
   rect(g,35,-3,6,16,colour);rect(g,33,-5,10,4,colour)
   for(let j=0;j<4;j++)circle(g,36-j*12,-15-j*6,3+j,colour)
  }else{
   for(let j=0;j<6;j++)fir(g,j*31-78,59,48+j*5,c,colour)
   stroke(g,[-74,73,-32,66,4,72,41,51,-1,45,-15,33,14,25],colour,7)
  }
 }else if(i===2){
  circle(g,0,0,69,colour,4);circle(g,0,0,60,colour,1)
  for(let j=0;j<60;j++){
   const a=j*PI/30,r=j%5?56:48
   line(g,cos(a)*r,sin(a)*r,cos(a)*59,sin(a)*59,colour,j%5?1:4)
  }
  stroke(g,[36,-22,0,0,-32,-30],colour,6)
  line(g,0,0,10,46,colour,2)
  circle(g,0,0,7,colour);circle(g,0,0,3,c)
 }else if(i===3){
  circle(g,-11,-14,49,colour);circle(g,3,-24,44,c)
  for(const [a,b,r] of [[5,-43,9],[31,-21,17],[6,4,10],[54,-4,6],[-55,-48,6],[41,-49,4],[-73,7,6]])star(g,a,b,r,colour)
  for(let j=-4;j<5;j++)fir(g,j*20,89,48+18*sin(j*3.7),c,colour)
 }else if(i===1){
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const a=s*(.44+j*.5),X=sin(a),Y=-cos(a)
   g.save();g.translate(s*9,-4+j*8);g.rotate(a)
   shape(g,[0,0,-14,-22,-11,-46,0,-64,12,-42,15,-19],colour)
   line(g,0,0,0,-52,c,2)
   for(let q=1;q<4;q++)for(let t of [-1,1])line(g,0,-11*q,t*11,-11*q-10,c,1)
   g.restore()
  }
  stroke(g,[-4,83,0,30,0,-31],colour,4)
 }
 circle(g,0,0,83,colour,3);circle(g,0,0,79,colour,1)
 g.restore()
}
function cover(g,i,x,y,w){
 const b=books[i]
 g.save();g.translate(x,y);g.scale(w/280,w/280)
 rect(g,1,4,278,370,'#211419')
 rect(g,0,0,280,368,b.cloth)
 rect(g,0,0,280,368,grad(g,0,0,280,0,['#0a041677','#f2bc6726','#ffffff08','#361b301c','#10081755']))
 rect(g,0,0,24,368,grad(g,0,0,24,0,['#190e1777','#f4c78639','#270c104a','#100b18a9','#fffed91c']))
 for(let j=0;j<92;j++)rect(g,0,j*4,280,1,'#120e201c')
 for(let j=0;j<70;j++)rect(g,j*4,0,1,368,'#fff7ce0e')
 for(let j=0;j<4;j++){rect(g,1,[20,34,329,343][j],20,3,'#cc9d66b0')}
 for(const n of [0,5]){
  g.strokeStyle=n?'#e0b67d7a':'#ffdb98c2';g.lineWidth=n?1:2;g.strokeRect(34+n,14+n,231-2*n,340-2*n)
 }
 const x0=150
 for(const X of [40,259])for(const Y of [20,348])star(g,X,Y,10,foil)
 const titles=b.cover,Y=titles.length===1?75:56
 titles.forEach((str,j)=>{
  const size=str.length>11?28:31
  text(g,str,x0,Y+j*35+2,size,'#1e1420','Georgia,serif',206)
  text(g,str,x0,Y+j*35,size,foil,'Georgia,serif',206)
 })
 vignette(g,i,x0,205,1)
 for(const s of [-1,1])line(g,x0+s*12,317,x0+s*61,317,foil,1.7)
 star(g,x0,317,8,foil)
 grain(g,280,368)
 g.restore()
}
const cached=[]
function hardback(i){
 if(!cached[i]){
  const c=document.createElement('canvas');c.width=560;c.height=750
  const g=c.getContext('2d');g.scale(2,2);cover(g,i,0,0,280);cached[i]=c
 }
 return cached[i]
}
// Each puzzle implements the same small interface. The printed puzzle and
// the player's working are kept separate. None of them compares an answer key.
function train([n,width,pairs,dest,start]){
 const dx=548/width,dy=596/n,X=j=>86+j*dx,Y=i=>62+(i+.5)*dy
 const cells=pairs.map(([a,b],i)=>({i,x:X(a+.5),y:Y(b+.5),w:dx*.97,h:dy*1.88}))
 const stops=[...cells].sort((a,b)=>a.x-b.x||a.y-b.y).map(c=>c.i)
 function routes(v){
  const rows=seq(n),paths=seq(n).map(i=>[i])
  for(let j=0;j<width;j++){
   pairs.forEach(([a,b],i)=>{
    if(a===j&&v>>i&1)[rows[b],rows[b+1]]=[rows[b+1],rows[b]]
   })
   rows.forEach((x,i)=>paths[x].push(i))
  }
  return {rows,paths}
 }
 function draw(g,v,t){
  const {rows,paths}=routes(v)
  for(let i=0;i<n;i++){
   const y=Y(i),a=dest[i],ok=rows[i]===a
   line(g,65,y,655,y,'#58473668',3)
   for(let x=74;x<652;x+=13)rect(g,x,y-8,3,16,'#6a584054')
   for(const x of [42,677]){
    const l=x<100?i:a,c=plateColors[l]
    if(x===42){
     rect(g,x-31,y-16,56,28,c);rect(g,x+13,y-9,17,21,c)
     rect(g,x+15,y-7,9,8,'#fcdda5')
     for(let j=-1;j<=1;j++)circle(g,x+17*j,y+14,6,ink)
    }else{
     circle(g,x,y,26,ok?c:paper);circle(g,x,y,25,c,3)
    }
    text(g,l+1,x===42?x-6:x,y,28,x===42||ok?'#fff1cc':c)
   }
  }
  for(const {x,y,w,h} of cells){
   rect(g,x-w*.47,y-h*.41,w*.94,h*.82,'#fff3d27d')
   g.strokeStyle='#7e5b38';g.lineWidth=2.3
   g.strokeRect(x-w*.47,y-h*.41,w*.94,h*.82)
  }
  for(const [i,rows] of paths.entries()){
   const p=[71,Y(i)]
   for(let j=0;j<width;j++){
    const a=Y(rows[j]),b=Y(rows[j+1])
    p.push(X(j+.1),a)
    if(a!==b)for(let m=1;m<=10;m++){
     const u=m*.1,f=u*u*(3-2*u)
     p.push(X(j+.1+u*.8),a+(b-a)*f)
    }
    else p.push(X(j+.9),b)
   }
   p.push(651,Y(rows.at(-1)))
   stroke(g,p,'#ffeeca',16);stroke(g,p,plateColors[i],11)
   stroke(g,p,'#f6d29e95',3)
   g.setLineDash([2.5,11]);stroke(g,p,plateColors[i],4);g.setLineDash([])
   if(t>=0&&t<1){
    const q=t*width,u=floor(q),m=limit((q-u-.1)/.8,0,1),r=m*m*(3-2*m),x=X(q),y=Y(rows[u])*(1-r)+Y(rows[u+1])*r
    circle(g,x,y,14,paper);circle(g,x,y,12,plateColors[i])
    text(g,i+1,x,y,17,'#fff9d5')
   }
  }
  for(const {x,y,i} of cells){
   const on=v>>i&1,r=min(dx*.26,dy*.252,31)
   g.save();g.translate(x,y);g.scale(r/15,r/15)
   brass(g,on);g.restore()
  }
 }
 function brass(g,on){
   const x=0,y=0
   circle(g,x,y+2,15,'#4b301f');circle(g,x,y,14,'#be8041')
   circle(g,x,y,11,grad(g,-3,-10,3,10,['#fee0a9','#f7d07c','#d89645']));circle(g,x,y,10,'#764b27',1.5)
   for(const a of [-1,1])line(g,x-6,y+5*a,x+6,y+(on?-5:5)*a,ink,2.6)
 }
 return {cells,stops,start,draw,change:(v,i)=>v^(1<<i),
  inspect(v){
   const ok=routes(v).rows.filter((x,i)=>x===dest[i]).length
   return {done:ok===n,status:ok+' of '+n+' at the right platform'}
  }}
}
function grid(n,pad){
 const d=(S-2*pad)/n,x=i=>pad+(i%n+.5)*d,y=i=>pad+(floor(i/n)+.5)*d
 const cells=seq(n*n).map(i=>({i,x:x(i),y:y(i),w:d,h:d}))
 const around=i=>[i-n,i-1,i+1,i+n].filter(j=>j>=0&&j<n*n&&abs(j%n-i%n)+abs(floor(j/n)-floor(i/n))===1)
 return {cells,d,x,y,around}
}
function garden([n,plots,rocks]){
 const {cells,d}=grid(n,18)
 const colours=['#ccd2a1','#e9bf9e','#b8cdc4','#d5b8ad','#e7d397','#c0c89a','#cab8bd','#afc1c8','#e0b780']
 const collide=(i,j)=>i%n===j%n||floor(i/n)===floor(j/n)||plots[i]===plots[j]||abs(i%n-j%n)<=1&&abs(floor(i/n)-floor(j/n))<=1
 const bad=v=>v.filter(i=>v.some(j=>j!==i&&collide(i,j)))
 function draw(g,v){
  const danger=bad(v),e=d/2
  for(const {x,y,i} of cells){
   rect(g,x-e,y-e,d,d,colours[+plots[i]])
   const dot=j=>((i*347+97*j)%101)/101
   for(let j=0;j<19;j++){
    const a=x+d*(dot(j)-.5),b=y+d*(dot(j*j+17)-.5)
    rect(g,a,b,d*.028,1.5,'#68472f25')
   }
   g.strokeStyle='#5d493d6d';g.lineWidth=1;g.strokeRect(x-e,y-e,d,d)
  }
  for(const {x,y,i} of cells){
   for(const [q,a,b] of [[1,1,0],[-1,-1,0],[n,0,1],[-n,0,-1]]){
    if(plots[i+q]!==plots[i]||a===1&&i%n===n-1||a===-1&&i%n===0)
     line(g,x+(a-b)*e,y+(a+b)*e,x+(a+b)*e,y+(b-a)*e,'#64432e',4)
   }
   if(rocks.includes(i)){
    g.save();g.translate(x,y);g.scale(d/100,d/100)
    circle(g,0,16,31,'#423f365b',0,7)
    shape(g,[-29,16,-22,-8,3,-22,24,-10,29,13,4,20],'#4d5153')
    shape(g,[-28,13,-20,-7,2,-20,15,-11,-8,12],'#9fa29a')
    shape(g,[-18,-6,2,-20,16,-10,1,-2],'#d6d3ba')
    g.restore()
   }
   if(v.includes(i)){
    const clash=danger.includes(i)
    if(clash)circle(g,x,y,d*.39,'#a13628',4)
    circle(g,x+d*.04,y+d*.28,d*.27,'#36241a43',0,d*.078)
    fir(g,x,y+d*.29,d*.65,clash?'#853125':'#204b3e',clash?'#b74824':'#528056')
   }
  }
 }
 return {cells,start:[],draw,change(v,i,dir,fail){
  if(rocks.includes(i))return fail('Stones stay bare.')
  return v.includes(i)?v.filter(j=>j!==i):[...v,i]
 },inspect(v){
  const clash=bad(v).length>0
  return {done:v.length===n&&!clash,status:clash?'Two trees share space.':v.length+' of '+n+' trees planted'}
 }}
}
function clockwork([n,beat,keys,start]){
 const {cells,d,around}=grid(n,n===2?72:28)
 const turn=(v,i,delta)=>v.map((t,j)=>(beat+t+delta*(i===j?1:around(i).includes(j)?-1:0))%beat)
 function cog(g,x,y,t,brass,phase){
  g.save();g.translate(x,y);g.scale(d/136,d/136)
  const metal=brass?['#633623','#af6332','#ffdc8a','#c58742','#814126']:['#455159','#768281','#ede4c7','#a8aba0','#536061']
  const rim=grad(g,-58,-55,55,59,metal)
  g.save();g.rotate(t*TAU/beat+(phase?PI/24:0))
  for(let k=0;k<24;k++){
   g.rotate(PI/12)
   rect(g,-4,-70,8,15,metal[0]);rect(g,-3,-69,6,14,k<12?metal[3]:metal[1])
  }
  g.restore()
  circle(g,0,0,60,metal[0]);circle(g,0,0,58,rim);circle(g,0,0,52,metal[2],1.5)
  circle(g,0,0,48,metal[0]);circle(g,0,0,45,brass?'#fae7b8':'#d4d5c5')
  for(let k=0;k<beat;k++){
   line(g,0,-36,0,-42,k?ink:red,k?3:6)
   g.rotate(TAU/beat)
  }
  shape(g,[-6,-55,6,-55,0,-48],red)
  g.rotate(t*TAU/beat)
  shape(g,[-3,10,-5,-21,0,-34,5,-21,3,10],ink)
  circle(g,0,0,11,metal[0]);circle(g,0,0,8,rim)
  line(g,0,-6,0,6,metal[0],2);g.restore()
 }
 function draw(g,v,t,motion){
  for(const {x,y,i} of cells){
   let a=v[i]
   if(motion&&t>=0&&t<1)a-=motion.dir*(i===motion.i?1:around(motion.i).includes(i)?-1:0)*(1-t)**2
   cog(g,x,y,a,keys.includes(i),(floor(i/n)+i%n)%2)
  }
 }
 return {cells,start,draw,change(v,i,dir,fail){
  if(!keys.includes(i))return fail('Only the brass dials wind.')
  return turn(v,i,dir)
 },inspect(v){
  const ok=v.filter(t=>!t).length
  return {done:ok===v.length,status:ok+' of '+v.length+' hands at twelve'}
 }}
}
// The beam direction uses two bits. A mirror exchanges the axes and
// either preserves or reverses sign. Never trace past the outer frame.
function lights([n,mirrors,sources,targets,stars,moons,start]){
 const {cells,d,x,y}=grid(n,74),dx=[1,0,-1,0],dy=[0,1,0,-1]
 const edge=(i,a)=>[x(i)+dx[a]*(d*.5+31),y(i)+dy[a]*(d*.5+31)]
 const hues=['#ffb95c','#83ebeb','#f7b2ed']
 function trace(v){
  const visited=new Set(),lines=[],lit=[]
  sources.forEach(([i,a],k)=>{
   const p=edge(i,a^2)
   for(let t=0;t<4*n*n;t++){
    visited.add(i);p.push(x(i),y(i))
    const q=mirrors.indexOf(i)
    if(q!==-1)a^=v>>q&1?1:3
    const j=i+dx[a]+dy[a]*n
    if(j<0||j>=n*n||abs(j%n-i%n)>1){
     p.push(...edge(i,a))
     if(targets[k][0]===i&&targets[k][1]===a)lit.push(k)
     break
    }
    i=j
   }
   lines.push(p)
  })
  return {lit,lines,visited}
 }
 function draw(g,v){
  const {lit,lines,visited}=trace(v)
  rect(g,0,0,S,S,grad(g,0,0,S,S,['#263753','#102339','#172640']))
  grain(g,S,S)
  for(const p of [5,11]){g.lineWidth=p===5?2:1;g.strokeStyle='#ceaa6f';g.strokeRect(p,p,S-2*p,S-2*p)}
  for(const p of cells){
   g.strokeStyle='#7498bb69';g.lineWidth=1.3;g.strokeRect(p.x-d*.5,p.y-d*.5,d,d)
  }
  lines.forEach((p,k)=>{
   for(const [size,alpha] of [[14,'22'],[7,'58'],[3,'ff']])stroke(g,p,hues[k]+alpha,size)
  })
  for(const i of stars){
   const bright=visited.has(i)
   circle(g,x(i),y(i),d*.217,bright?'#b57625':'#102339')
   star(g,x(i),y(i),d*.20,bright?'#fff0ad':'#acb8c6')
  }
  for(const i of moons){
   circle(g,x(i),y(i),d*.245,visited.has(i)?'#f07f5f':'#a7bad9')
   circle(g,x(i)+d*.09,y(i)-d*.07,d*.204,'#172640')
   if(visited.has(i))circle(g,x(i),y(i),d*.33,'#ee6948',3.5)
  }
  for(const [k,i] of mirrors.entries()){
   const u=d*.28,h=v>>k&1?u:-u,X=x(i),Y=y(i)
   circle(g,X,Y,d*.4,'#3a3e51',2)
   line(g,X-u,Y-h,X+u,Y+h,'#af956b',12)
   line(g,X-u,Y-h-1,X+u,Y+h-1,'#f7f4cf',6)
   for(const s of [-1,1])circle(g,X+u*s,Y+h*s,4,'#ffd38a')
  }
  for(const [k,[i,a]] of sources.entries()){
   const [X,Y]=edge(i,a^2),c=hues[k]
   rect(g,X-19,Y-19,38,38,c)
   text(g,k+1,X,Y,26,'#19223a')
   const [u,l]=edge(...targets[k])
   circle(g,u,l,21,lit.includes(k)?c:'#18223d');circle(g,u,l,22,c,3)
   text(g,k+1,u,l,26,lit.includes(k)?'#18223d':c)
  }
 }
 return {cells,start,draw,change(v,i,dir,fail){
  const j=mirrors.indexOf(i)
  return j===-1?fail('Tilt a silver mirror.'):v^(1<<j)
 },inspect(v){
  const {lit,visited}=trace(v)
  const starsLit=stars.filter(i=>visited.has(i)).length,shade=moons.some(i=>visited.has(i))
  return {done:lit.length===targets.length&&starsLit===stars.length&&!shade,
   status:shade?'Keep the moon in shadow.':lit.length+' / '+targets.length+' rings  ·  '+starsLit+' / '+stars.length+' stars'}
 }}
}
function sunday([n,numbers,blocks,bends]){
 const {cells,d,around,x,y}=grid(n,14),length=n*n-blocks.length
 function draw(g,v){
  for(const p of cells){
   g.strokeStyle='#6b493689';g.lineWidth=1.5
   g.strokeRect(p.x-d*.5,p.y-d*.5,d,d)
   if(blocks.includes(p.i)){
    rect(g,p.x-d*.5,p.y-d*.5,d,d,'#443831')
    for(let k=-3;k<=3;k++){
     const a=k*d/8
     line(g,p.x+a-d*.095,p.y-d*.38,p.x+a+d*.095,p.y+d*.38,'#d7ad772e',1.6)
    }
   }
  }
  for(let k=0;k<3;k++){
   const p=v.flatMap((i,j)=>[x(i)+sin(i*4)*k,y(i)+cos(j*9)*k])
   stroke(g,p,k?'#37456466':lead,k?2.4:7)
  }
  for(const [key,t] of Object.entries(bends)){
   const a=x(+key),b=y(+key),r=d*.15
   if(t===2)shape(g,[a-r,b,a,b-r,a+r,b,a,b+r],red)
   else{
    for(const h of [-1,1])line(g,a-r*.78,b+h*4,a+r*.78,b+h*4,red,3)
   }
  }
  for(const [j,i] of numbers.entries()){
   const hit=v.includes(i)
   circle(g,x(i),y(i),d*.288,hit?lead:paper)
   circle(g,x(i),y(i),d*.288,lead,2.3)
   text(g,j+1,x(i),y(i)+1,d*.37,hit?paper:lead)
  }
  const end=v.at(-1)
  circle(g,x(end),y(end),numbers.includes(end)?d*.368:d*.105,red,3)
 }
 return {cells,start:[numbers[0]],draw,
  change(v,i,dir,fail,drag){
   const a=v.at(-1),prev=v.at(-2)
   if(i===a||blocks.includes(i))return v
   if(v.includes(i)&&(!drag||i===prev))return v.slice(0,v.indexOf(i)+1)
   if(v.includes(i)||!around(a).includes(i))return v
   if(bends[a]&&(prev+i===a*2)!==(bends[a]===1))return fail(bends[a]===1?'Go straight at the bar.':'Turn at the diamond.')
   if(numbers.includes(i)){
    const next=numbers.findIndex(j=>!v.includes(j))
    if(i!==numbers[next])return fail('Reach '+(next+1)+' first.')
    if(i===numbers.at(-1)&&v.length!==length-1)return fail('Save the last number for the end.')
   }
   return [...v,i]
  },
  inspect(v){return {done:v.length===length,status:v.length+' of '+length+' squares'}}
 }
}
const games=[train,garden,clockwork,lights,sunday]
const pads=s=>s.discover.library??={}
function acquire(s,api,i,room=s.room){
 const b=books[i],list=pads(s)
 if(list[b.id])return false
 list[b.id]={day:s.day,room,page:0,leaves:{},finished:[]}
 window.Journal?.remember(s,'volume-'+b.id,b.find)
 api.save()
 return true
}
// The folded insert and the clock's drawer are already handled objects,
// including in older saves. Never ask anyone to redo the original puzzle.
function drawer(s,api,note){
 if(!s.discover.cuckoo)return
 acquire(s,api,2,'music')
 const nav=note.parentNode.querySelector('nav')
 if(!nav||nav.querySelector('.cl-drawer'))return
 const btn=document.createElement('button')
 btn.className='cl-drawer'
 btn.textContent='Open notebook'
 btn.onclick=()=>{api.fx('page');open(s,api,2)}
 nav.append(btn)
}
function supplement(s,api){
 return !!s.discover.crossings?.finished?.length&&acquire(s,api,4,'kitchen')
}
function legacy(s,api){
 if(s.discover.cuckoo)acquire(s,api,2,'music')
 supplement(s,api)
}
function hasBooks(s){
 const d=s.discover
 return !!d.cuckoo||!!d.crossings?.finished?.length||books.some(b=>d.library?.[b.id])
}
function keepsakes(s){
 const found=s.discover.library||{}
 return books.flatMap((book,i)=>{
  const entry=found[book.id]
  if(!entry)return []
  const count=entry.finished.length
  return [{kind:'Book',title:book.name,id:'volume-'+book.id,day:entry.day,room:entry.room,
    note:count===10?book.final:book.find+' '+(count?count+' of 10 finished.':'It lives on my bedroom shelf.'),
    fine:4,paint(g){
     g.save();g.translate(55,42);g.rotate(-.09)
     g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
     rect(g,-27,-36,58,78,'#3e281b40')
     g.drawImage(hardback(i),-29,-38,58,78);g.restore()
    }}]
 })
}
function open(s,api,volume=-1){
 if(volume<0&&!hasBooks(s))return
 legacy(s,api)
 api.show(volume<0?'Bedroom bookshelf':books[volume].name,host=>{
  const root=document.createElement('div')
  root.className='cl-desk'
  root.style.setProperty('--desk','url("'+asset('worktop.png')+'")')
  if(s.calm)root.classList.add('cl-still')
  host.append(root)
  const home=s.room==='bed',list=pads(s)
  let z=-1,page=-1,moves=[],book,game,entry,leaf,board,g,caption,undo,reset,pen,reverse,cursor=-1,hand,pencil=false,back=false
  let justBound=false,raf=0,timer=0,clearTimer=0,clearAsked=false,completed=false
  const select=q=>root.querySelector(q)
  const active=()=>z>=0&&!!board
  function tidy(){
   clearTimeout(timer);clearTimeout(clearTimer);cancelAnimationFrame(raf)
   clearAsked=false;justBound=false;cursor=-1;hand=null;moves=[];board=null;pencil=false;back=false
  }
  function shelf(){
   tidy();z=-1
   const ids=books.map((b,i)=>list[b.id]?i:-1).filter(i=>i>=0)
   root.innerHTML='<section class="cl-row" role="group" aria-label="Books by the window"></section>'
   const row=root.firstElementChild
   row.style.setProperty('--n',min(ids.length,ids.length===4?2:3))
   row.dataset.count=ids.length
   ids.forEach((id,j)=>{
    const b=books[id],button=document.createElement('button')
    const c=document.createElement('canvas')
    c.width=560;c.height=750
    c.getContext('2d').drawImage(hardback(id),0,0)
    button.append(c);button.setAttribute('aria-label',b.name)
    button.className='cl-cover'
    button.style.setProperty('--angle',[-1.5,1.4,-.7,.96,-2][j]+'deg')
    button.dataset.index=id
    if(list[b.id]?.finished.length===10){
     button.classList.add('cl-bound')
     button.setAttribute('aria-label',b.name+', complete')
     const seal=c.getContext('2d');seal.save()
     seal.translate(450,620);seal.rotate(.13);seal.scale(1.45,1.45)
     circle(seal,0,0,42,'#702111');circle(seal,0,-2,40,'#b0452d')
     circle(seal,0,-2,32,'#e28548',2.5)
     star(seal,0,-2,26,foil);seal.restore()
    }
    button.onclick=()=>{
     api.fx('page')
     read(id)
    }
    row.append(button)
   })
   row.firstElementChild.focus({preventScroll:true})
  }
  function read(i){
   FieldActivities.start(s,'puzzles')
   tidy();z=i;entry=list[books[i].id];book=books[i]
   root.style.setProperty('--cloth',book.cloth)
   setPage(entry.page)
  }
  function changePage(direction){
   const next=page+direction
   if(next<0||next>=10)return
   api.fx('page',.7);setPage(next);api.save()
  }
  function setPage(q){
   tidy()
   entry.page=page=limit(q,0,9)
   game=games[z](plates[z][page])
   leaf=entry.leaves[page]??={v:game.start,marks:[]}
   completed=game.inspect(leaf.v).done
   const bookLink=home?'<button data-action="shelf">Bookshelf</button>':'<span>On my bedroom shelf</span>'
   root.innerHTML='<article class="cl-book">'+
    '<div class="cl-intro"><div class="cl-line">'+bookLink+'<span>Plate '+String(page+1).padStart(2,'0')+'</span></div>'+
    '<div class="cl-engraving"><canvas width="360" height="360"></canvas></div>'+
    '<div class="cl-desc"><small>'+book.name+'</small><h2>'+book.titles[page]+'</h2>'+
    '<p>'+book.note+'</p><p class="cl-note">'+book.lesson+'</p></div></div>'+
    '<div class="cl-playing"><canvas class="cl-board" tabindex="0" width="720" height="720" role="application"></canvas>'+
    '<div class="cl-turn"><button data-action="prev" aria-label="Previous page">‹</button><nav aria-label="Pages"></nav><button data-action="next" aria-label="Next page">›</button></div></div>'+
    '<div class="cl-bottom"><div role="status"></div><div class="cl-tools">'+
    '<button data-action="memo" title="Mark a spot in pencil (P)">Pencil</button>'+
    (z===2?'<button data-action="wind" title="Wind backwards (V)">Reverse</button>':'')+
    '<button data-action="undo" title="Undo (Z)">Undo</button><button data-action="erase">Reset</button></div></div></article>'
   const article=select('.cl-book')
   article.classList.add('cl-book-'+z)
   board=select('.cl-board');g=board.getContext('2d')
   const help=z===4?'Use arrows to draw and Backspace to undo.':'Use arrows to choose, then Space or Enter.'
   board.setAttribute('aria-label',book.titles[page]+'. '+book.note+' '+help+' Press P for pencil, Z to undo, Page Up or Page Down to turn.')
   const pic=select('.cl-engraving canvas')
   vignette(pic.getContext('2d'),z,180,180,2)
   caption=select('[role=status]')
   const action=k=>select('[data-action='+k+']')
   pen=action('memo');reverse=action('wind');reset=action('erase');undo=action('undo')
   if(home)action('shelf').onclick=()=>{api.fx('page');shelf()}
   pen.onclick=()=>toggle('memo');if(reverse)reverse.onclick=()=>toggle('wind')
   undo.onclick=()=>prevMove();reset.onclick=clear
   for(const k of ['prev','next']){
    const b=action(k),dir=k==='prev'?-1:1
    b.disabled=page+dir<0||page+dir>=10
    b.onclick=()=>changePage(dir)
   }
   for(let i=0;i<10;i++){
    const n=document.createElement('button')
    n.textContent=i+1
    n.setAttribute('aria-label','Page '+(i+1)+', '+book.titles[i]+(entry.finished.includes(i)?', complete':''))
    if(page===i)n.setAttribute('aria-current','page')
    if(entry.finished.includes(i))n.classList.add('cl-checked')
    n.onclick=()=>{if(page!==i){api.fx('page');setPage(i);api.save()}}
    select('nav').append(n)
   }
   board.onpointerdown=begin
   board.onpointermove=drag
   board.onlostpointercapture=board.onpointerup=board.onpointercancel=finish
   board.oncontextmenu=e=>e.preventDefault()
   board.focus({preventScroll:true})
   refresh();paint()
  }
  function refresh(){
   if(!board)return
   clearTimeout(timer);clearTimeout(clearTimer);clearAsked=false
   const report=game.inspect(leaf.v)
   completed=report.done
   undo.disabled=completed||!moves.length
   pen.disabled=completed
   if(reverse){reverse.disabled=completed;reverse.setAttribute('aria-pressed',String(back))}
   pen.setAttribute('aria-pressed',String(pencil))
   reset.textContent=completed?'Replay':'Reset'
   const desc=select('.cl-desc')
   select('.cl-book').classList.toggle('cl-complete',completed)
   if(completed){
    caption.textContent=entry.finished.length===10?'Volume complete':'Complete'
    desc.querySelector('p').textContent=entry.finished.length===10?book.final:['All the trains are in. The lamps along the platform go out, one by one.','Each tree has room for its own patch of shade.','The hands meet at twelve. Listen for the chime.','Every star is alight. The moon stays dark.','I never crossed my own tracks.'][z]
    desc.querySelector('.cl-note').textContent=entry.finished.length===10?'A gold star marks the cover.':''
   }else{
    desc.querySelector('p').textContent=book.note
    desc.querySelector('.cl-note').textContent=book.lesson
    caption.textContent=pencil?'Pencil marks only':back?'Winding backwards':report.status
   }
  }
  function fail(msg){
   api.fx('cloth',.58);clearTimeout(timer)
   caption.textContent=msg;timer=setTimeout(refresh,1830)
   return leaf.v
  }
  function toggle(mode){
   if(completed)return
   if(mode==='memo'){pencil=!pencil;back=false}
   else{back=!back;pencil=false}
   if(z===4)cursor=pencil?leaf.v.at(-1):-1
   api.fx('click',.46);board.focus({preventScroll:true});refresh();paint()
  }
  function prevMove(){
   if(completed||!moves.length)return
   cancelAnimationFrame(raf);leaf=entry.leaves[page]=moves.pop()
   api.fx('cloth',.57);board.focus({preventScroll:true});refresh();paint();api.save()
  }
  function clear(){
   if(!clearAsked&&!completed&&(moves.length||leaf.marks.length||JSON.stringify(leaf.v)!==JSON.stringify(game.start))){
    clearAsked=true;reset.textContent='Sure?';clearTimer=setTimeout(refresh,1900);return
   }
   cancelAnimationFrame(raf)
   if(!completed)moves.push(leaf)
   else moves=[]
   leaf=entry.leaves[page]={v:game.start,marks:[]}
   cursor=-1;back=false;pencil=false
   api.fx('cloth');board.focus({preventScroll:true});refresh();paint();api.save()
  }
  function paint(t=-1,motion){
   if(!active())return
   g.clearRect(0,0,S,S)
   g.save();game.draw(g,leaf.v,t,motion);g.restore()
   const mark=z===3?'#ffcd86':lead
   for(const idx of leaf.marks){
    const a=game.cells[idx]
    if(!a)continue
    const x=a.x+a.w*.28,y=a.y+a.h*.28,r=min(a.w,a.h)*.113
    circle(g,x,y,1.48*r,z===3?'#20304c':'#ead9b4c6')
    line(g,x-r,y-r,x+r,y+r,mark,3.1)
    line(g,x-r*.82,y+r,x+r*.76,y-r*.9,mark,3.1)
   }
   if(cursor>=0&&!completed){
    const {x,y,w,h}=game.cells[cursor]
    g.save();g.lineWidth=3.4;g.setLineDash([8,4]);g.strokeStyle=z===3?'#ffe9ad':red
    g.strokeRect(x-w*.45,y-h*.45,w*.9,h*.9);g.restore()
   }
  }
  function animate(i,dir){
   cancelAnimationFrame(raf)
   if(s.calm||!(z===2||z===0&&completed)){paint();return}
   const now=performance.now(),duration=z===0?1320:180
   function frame(t){
    const f=limit((t-now)/duration,0,1)
    paint(f,{i,dir})
    if(f<1)raf=requestAnimationFrame(frame)
   }
   frame(now)
  }
  function act(i,dir=1,memo=false,dragging=false){
   if(i<0||completed)return
   if(memo) {
    if(hand?.seen.has(i))return
    hand?.seen.add(i)
   }
   const v=memo?leaf.v:game.change(leaf.v,i,dir,fail,dragging)
   if(!memo&&v===leaf.v)return
   if(!hand?.edited){moves.push(leaf);if(moves.length>160)moves.shift()}
   if(hand)hand.edited=true
   const marks=new Set(leaf.marks)
   if(memo&&(hand?hand.add:!marks.has(i)))marks.add(i);else marks.delete(i)
   leaf=entry.leaves[page]={v,marks:[...marks]}
   const done=game.inspect(v).done
   api.fx(memo?'cloth':z===2?'onMark':z===4?'peg':'click',memo?.25:.41)
   if(done){
    leaf.marks=[]
    const fresh=!entry.finished.includes(page)
    if(fresh)entry.finished.push(page)
    const node=select('nav').children[page]
    node.classList.add('cl-checked')
    justBound=fresh&&entry.finished.length===10
    if(justBound)window.Journal?.remember(s,'bound-'+book.id,book.final)
    api.fx(entry.finished.length===10?'bakeGreat':'chime',.65)
   }
   refresh()
   if(memo){cancelAnimationFrame(raf);paint()}else animate(i,dir)
   if(!hand||done)api.save()
  }
  function point(e){
   const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*S/r.width,y=(e.clientY-r.top)*S/r.height
   return game.cells.findIndex(p=>abs(p.x-x)<p.w*.5&&abs(p.y-y)<p.h*.5)
  }
  function begin(e){
   e.preventDefault()
   if(hand||completed||!e.isPrimary&&e.isPrimary!==undefined)return
   const i=point(e)
   if(i<0)return
   cursor=-1;board.focus({preventScroll:true})
   const alt=e.button===2||e.shiftKey
   const memo=pencil||alt&&z!==2
   hand={id:e.pointerId,memo,seen:new Set(),last:i,add:!leaf.marks.includes(i)}
   board.setPointerCapture?.(e.pointerId)
   act(i,alt||back?-1:1,memo)
  }
  function drag(e){
   if(!hand||e.pointerId!==hand.id||completed)return
   const i=point(e)
   if(i<0||i===hand.last)return
   hand.last=i
   if(hand.memo){act(i,1,true,true);return}
   if(z!==4)return
   const n=plates[z][page][0],a=leaf.v.at(-1)
   if(a%n===i%n||floor(a/n)===floor(i/n)){
    const step=Math.sign(i-a)*(a%n===i%n?n:1)
    for(let j=a+step;step&&j!==i;j+=step){
     act(j,1,false,true)
     if(leaf.v.at(-1)!==j)return
    }
   }
   act(i,1,false,true)
  }
  function finish(){if(hand?.edited)api.save();hand=null}
  function key(e){
   const k=e.key.toLowerCase(),press=k==='enter'||k===' '
   if(!active()){
    const covers=Array.from(root.querySelectorAll('.cl-cover'))
    if(/^[1-5]$/.test(k)){covers[Number(k)-1]?.click();return true}
    if(k.startsWith('arrow')){
     const next=covers.indexOf(document.activeElement)+(['arrowup','arrowleft'].includes(k)?-1:1)
     covers[(next+covers.length)%covers.length]?.focus();return true
    }
    return false
   }
   if(k==='escape'&&home){api.fx('page',.68);shelf();return true}
   if(press&&e.target?.tagName==='BUTTON')return false
   if(k==='pageup'||k==='pagedown'||k==='['||k===']'){
    if(!e.repeat)changePage(k==='pageup'||k==='['?-1:1)
    return true
   }
   if(k==='p'||k==='v'&&z===2){if(!e.repeat)toggle(k==='p'?'memo':'wind');return true}
   if(k==='backspace'||k==='z'){prevMove();return true}
   if(completed&&press){
    if(!e.repeat){const j=seq(10).find(i=>!entry.finished.includes(i));changePage(page<9?1:(j??9)-page)}
    return true
   }
   const arrow=['arrowright','arrowdown','arrowleft','arrowup'].indexOf(k)
   if(arrow<0&&!press)return false
   board.focus({preventScroll:true})
   if(z===4&&!pencil&&arrow>=0){
    const n=plates[z][page][0],i=leaf.v.at(-1)+[1,n,-1,-n][arrow]
    if(i>=0&&i<n*n&&(arrow%2||floor(i/n)===floor(leaf.v.at(-1)/n)))act(i,1,false,true)
   }else if(press){
    if(cursor<0)cursor=game.stops?.[0]??(z===2?plates[z][page][2][0]:0)
    if(!e.repeat)act(cursor,back||e.shiftKey?-1:1,pencil)
   }else if(cursor===-1)cursor=game.stops?.[0]??(z===2?plates[z][page][2][0]:0)
   else if(z===0&&arrow%2===0)cursor=game.stops[limit(game.stops.indexOf(cursor)+(arrow===0?1:-1),0,game.stops.length-1)]
   else{
    const p=game.cells[cursor],a=[1,0,-1,0][arrow],b=[0,1,0,-1][arrow]
    let next=cursor,cost=Infinity
    for(const q of game.cells){
     const x=q.x-p.x,y=q.y-p.y
     if(x*a+y*b<2)continue
     const score=hypot(x,y)+abs(x*b-y*a)*1.17
     if(score<cost){cost=score;next=q.i}
    }
    cursor=next
   }
   paint();return true
  }
  if(volume<0)shelf();else read(volume)
  return {key,destroy(){tidy();api.save()}}
 })
}
// Three volumes can be picked up on the road. The other two arrive
// inside things you can already handle, a folded paper and a drawer.
const places={
 halt:{index:0,x:253,y:310,feet:[244,393],size:26,tilt:-.11},
 sauna:{index:1,x:765,y:297,feet:[772,361],size:35,tilt:-.07,flat:true},
 summit:{index:3,x:890,y:134.25,feet:[860,321],size:30,tilt:.028,flat:true}
}
function pickups(s,A){
 const p=places[s.room]
 if(!p||s.discover.library?.[books[p.index].id])return
 const id='edition'+p.index
 A(id,books[p.index].name,p.x-26,p.y-(p.flat?34:44),52,p.flat?41:48,...p.feet,'up')
}
function pickup(id,s,api){
 const p=places[s.room]
 if(!p||id!=='edition'+p.index)return false
 if(acquire(s,api,p.index)){
  furnishSeat(s)
  api.fx('page');open(s,api,p.index)
 }
 return true
}
// This book already has a painted binding, bookmark and contact shadow.
// Furnish the cushion before the daylight, window and lamp passes. The
// original binding belongs to Paper Gardens and goes home with the player.
function teaSeat(art,empty){
 const c=document.createElement('canvas')
 c.width=art.naturalWidth;c.height=art.naturalHeight
 const g=c.getContext('2d')
 g.imageSmoothingEnabled=false;g.drawImage(art,0,0)
 if(!empty){
  // Follow the four corners of the painted cover, leaving the page block
  // and trailing red ribbon intact. Gilt leaf in the late afternoon sun.
  shape(g,[1001,378,1033,370,1058,378,1031,386],'#283f2b')
  shape(g,[1003,378,1033,371,1056,378,1031,385],grad(g,1002,376,1053,381,['#7f8041','#516538','#3a512c']))
  stroke(g,[1008,378,1033,372,1053,378,1031,384,1008,378],'#ddbb67',.75)
  line(g,1021,381,1038,375,'#ffc86d')
  for(let j=0;j<3;j++){
   const x=1025+4*j,y=379-j
   shape(g,[x,y,x-6,y-1,x-4,y-2,x,y-1],'#ffe59c')
   shape(g,[x,y,x+7,y-1,x+5,y+1,x,y+1],'#f7c975')
  }
  return c
 }
 // Uncover the seat itself. Continue the back cushion, piped seams and
 // front panel using separate, same-size cuts from the adjoining velvet.
 g.save()
 g.clip(new Path2D('M996 374L1008 373L1026 367H1039L1048 373L1061 376L1062 387L1060 390V394L1054 399L1040 403V415L1017 416V403L997 398L990 390L996 384Z'))
 g.drawImage(art,923,366,72,17,994,366,72,17)
 for(const [x,u] of [[990,898],[1012,899],[1035,897],[1054,898]])g.drawImage(art,u,383,24,7,x,383,24,7)
 g.drawImage(art,888,390,22,9,990,390,22,9)
 g.drawImage(art,890,390,23,4,1012,390,23,4)
 g.drawImage(art,886,390,26,4,1035,390,26,4)
 g.drawImage(art,1196,397,43,5,1012,394,49,5)
 g.drawImage(art,1192,399,74,5,990,399,74,5)
 g.drawImage(art,994,404,26,13,1015,404,26,13)
 rect(g,1034,374,30,37,grad(g,1034,0,1064,0,['#34130c00','#34130c21','#34130c99']))
 g.restore()
 return c
}
const withBook=art=>teaSeat(art,false),bare=art=>teaSeat(art,true)
function furnishSeat(s){
 if(s.room==='sauna')Discover.rooms.sauna.furnish=s.discover.library?.garden?bare:withBook
}
// The little stargazing book lies on the plaid, between the rails. It is
// drawn on the pixel grid of the room, tipped back towards the pillow.
function stargazer(g,late){
 g.save();g.scale(1/SceneRaster.scale,1/SceneRaster.scale)
 const {box,dot}=SceneRaster.pens(g),p=SceneRaster.shape(g)(0,0),ink='#17142a'
 const gold='#f4c97c',dim='#a98455'
 p('#210e1e70',1164,176,1168,184,1211,184,1213,175,1208,166)
 p(ink,1161,151,1203,151,1209,171,1209,179,1168,179,1166,173)
 // Page block, then the cover above it.
 box(1168,173,39,5,'#ffe2a7');dot(1168,174,'#c1945b',39);dot(1168,176,'#c1945b',39);dot(1168,177,'#8f5337',39)
 for(let y=152;y<172;y++){
  const x=1162+Math.round((y-152)*.27)
  box(x,y,40,1,y<156?'#46558c':y<165?'#36447a':'#2a3465')
  dot(x,y,'#7d88b6',1);dot(x+3,y,'#1f2751',1);dot(x+39,y,'#1f2751',1)
 }
 dot(1162,152,'#a5aed0',40);dot(1167,171,'#1f2751',40)
 dot(1177,155,gold,13);dot(1180,157,dim,8)
 // A crescent inside one orbit, with four stars on its track.
 const star=(x,y,c=gold)=>dot(x,y,c,1)
 for(let i=0;i<34;i++){
  const a=i*Math.PI/17
  if(i%3)star(Math.round(1184.5+12*Math.cos(a)),Math.round(163.5+4.6*Math.sin(a)),dim)
 }
 box(1181,160,3,1,gold);box(1180,161,3,1,gold);box(1179,162,3,2,gold);box(1180,164,3,1,gold);box(1181,165,5,1,gold);box(1185,164,2,1,gold)
 for(const [x,y] of [[1190,161],[1173,161],[1194,166],[1176,167]]){star(x,y,'#ffeebc');star(x-1,y,dim);star(x+1,y,dim)}
 // The ribbon follows the front edge and trails over the wool.
 for(const [x,y,h] of [[1190,172,5],[1191,177,4],[1192,181,3],[1193,184,2],[1194,186,2],[1195,188,2]]){
  box(x-1,y,4,h,'#4d1525');box(x,y,2,h,'#cf4430')
 }
 if(late){g.globalAlpha=late*(late<1?.5:.22);p('#100e2a',1161,151,1203,151,1209,171,1209,179,1168,179,1166,173)}
 g.restore()
}
const jackets=[]
function world(g,s,v,t,night,dawn){
 const p=places[s.room],list=s.discover.library||{}
 if(s.room==='bed'){
  const acquired=books.filter(b=>list[b.id])
  for(const [j,b] of acquired.entries()){
   // Rounded cloth spine between the old bindings. The low lip of the
   // shelf hides the foot, but the end of each finished ribbon hangs out.
   const x=163-j*8,y=79+(j%3)*2,h=105-y
   rect(g,x-1,y-.75,9,h+1.5,'#27161d')
   rect(g,x,y,7,h,b.cloth)
   rect(g,x,y,7,h,grad(g,x,0,x+7,0,['#24112160','#ffc4835f','#bd794b38','#1a0a216d']))
   rect(g,x+.75,y+1,1,h-3,'#ffdf9285')
   for(const k of [y+2.25,y+4.5,100,102]){
    rect(g,x+.75,k,5,.75,'#efb468')
    rect(g,x+.75,k+.75,5,.75,'#58281e8f')
   }
   const gilt='#f2c575'
   if(b.id==='points'){
    rect(g,x+2,y+9,3,4,gilt);rect(g,x+2.75,y+10,1.5,1.5,'#572821')
   }else if(b.id==='garden'){
    stroke(g,[x+1.5,y+10,x+3.5,y+12,x+5.5,y+9],gilt,1.25)
    rect(g,x+3,y+12,1,1.5,gilt)
   }else if(b.id==='gears'){
    circle(g,x+3.5,y+11,1.75,gilt,1)
   }else if(b.id==='night'){
    rect(g,x+1.5,y+10.5,4,1,gilt);rect(g,x+3,y+9,1,4,gilt)
   }else for(let i=0;i<3;i++)rect(g,x+2,y+9+i*1.75,3,.75,gilt)
   rect(g,x+2,y+15,3,.75,'#ce894a')
   if(list[b.id].finished?.length===10){
    rect(g,x+2,105,3,4,'#63201f');rect(g,x+2,105,2,3,'#be3f26')
   }
   if(night)rect(g,x-1,y-1,9,h+6,s.lamps.bed===false?'#130e29af':'#38101e63')
  }
 }
 if(!p||s.room==='sauna'||list[books[p.index].id])return
 if(p.flat){stargazer(g,night?1:WeatherArt.gloom(s));return}
 const w=p.size,h=35
 const plate=jackets[p.index]??=SceneRaster.prepare(hardback(p.index),round(w*SceneRaster.scale),round(h*SceneRaster.scale))
 g.save();g.translate(p.x,p.y);g.rotate(p.tilt)
 circle(g,1,0,w*.64,'#210e1e6a',0,2.1)
 circle(g,0,-.6,w*.53,'#1a0d17a7',0,1.75)
 const volume=night=>{
  rect(g,-w*.5-1,-h+.75,w+2,h,'#231926')
  rect(g,w*.5-.75,-h+1,1.75,h-2,night?'#514858':'#b37b51')
  g.imageSmoothingEnabled=false
  g.drawImage(plate,-w*.5,-h,w,h)
  rect(g,-w*.5,-h,w,.75,night?'#857767':'#eeaf5d')
  rect(g,-w*.5,-h,.75,h,night?'#67545a':'#9c5d32')
  if(night){
   rect(g,-w*.5-1,-h,w+2,h+1,'#071535a5')
  }else{
   rect(g,-w*.5,-h,w,h,grad(g,-w*.5,-h,w*.5,0,['#ffbd633f','#f19c450d','#3f1a2372']))
   if(dawn||s.rain>.15)rect(g,-w*.5,-h,w,h,dawn?'#df521d21':'#2b345138')
  }
 }
 volume(night)
 // The platform goes dark around it before the night begins.
 const late=night?0:WeatherArt.hour(s).night
 if(late){g.globalAlpha=late;volume(true)}
 g.restore()
}
let waiting=false
function tick(s,v,api){
 furnishSeat(s)
 if(s.room!=='music'||!s.discover.cuckoo||s.discover.library?.gears)return
 if(UI.modal.open){waiting=true;return}
 if(acquire(s,api,2)&&waiting)api.fx('page',.47)
 waiting=false
}
Discover.add({enter:furnishSeat,items:pickups,use:pickup,under:world,tick,keepsakes})
return {open,supplement,hasBooks,drawer,get ids(){return books.map(b=>b.id)}}
})()
