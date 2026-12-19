/* Coordinates are in room units. Each object gets a visual hit area and a
   destination for the player's feet. */
(() => {
const names={bed:'Bedroom',kitchen:'Kitchen',music:'Music room',deck:'Covered deck',yard:'Driveway',trail:'Cedar trail',lake:'The lake'}
const exits={
 yard:[],trail:[],lake:[],
 bed:[['kitchen',941,270,'right']],
 kitchen:[['bed',20,272,'left'],['music',940,272,'right']],
 music:[['kitchen',20,277,'left']],
 deck:[['kitchen',121,515,'down'],['music',1508,515,'down']]
}
const width=room=>room==='deck'?1920:room==='trail'?1440:Discover.rooms[room]?.width||960
const outdoors=r=>r==='yard'||r==='lake'||r==='trail'||!!window.Discover?.rooms[r]?.outside
// Driveway coordinates after the background is flipped. The dirt track
// narrows behind the sign. Both directions meet at the same patch of gravel.
const yardPath={
 sign:[842,293], x:906,y:312, bend:[887,271],returnY:331,
 left:814,top:232,bottom:354
}
// Anchor the canvas and both walkers to the same spot in the sand.
const beachChair={x:700,y:445,dir:'left'}
const chairFront=[beachChair.x-59,beachChair.y+4]
const skippingStones={id:'stone',x:400,y:406,r:20,aspect:.66}
const instrumentRack=[0,404,316,540]
const bounds={
 yard:[37,300,938,510,[383,0,850,323],[192,0,382,306],[0,0,98,337],[827,432,960,540],[877,412,960,540],[0,462,118,540]],
 trail:[22,341,1418,478,[0,451,145,540],[1290,440,1440,540]],
 // The narrow center of the pier is the only walkable ground beyond the beach.
 lake:[22,227,938,510,[0,0,250,395],[316,0,785,394],[785,0,960,377],[245,0,273,267],[beachChair.x-51,376,beachChair.x+44,beachChair.y],[0,493,129,540],[830,481,960,540],[781,404,869,437]],
 // Keep a shoulder's width beside the dresser. The path to the hall
 // runs behind its mirror and the clothes rail.
 bed:[55,245,900,511,[0,0,262,351],[255,0,342,253],[724,0,902,253],[618,352,950,540],[782,304,948,540],[0,413,272,540]],
 kitchen:[58,262,900,510,[181,246,284,300],[0,342,277,540],[650,335,856,540],[715,318,791,339]],
 music:[58,251,900,510,[84,220,326,290],[103,260,173,308],[605,218,960,271],[886,0,960,284],[0,363,125,540],instrumentRack,[619,339,922,444],[652,444,867,506],[863,309,960,444]],
 deck:[40,295,1882,512,[0,0,110,317],[110,0,211,314],[206,0,268,311],[756,0,906,312],[1079,0,1137,313],[1141,0,1297,312],[1742,0,1920,333],[1655,0,1721,316]]
}
for(const [key,place] of Object.entries(window.Discover?.rooms||{})){
 names[key]=place.title
 exits[key]=[]
 bounds[key]=place.bounds
}
function coords(r,x,y){
 const trail=Discover.rooms[r]?.trail
 if(trail)return trail.contains(x,y)
 const [l,t,b,d,...blocks]=bounds[r]
 return (x>=l&&x<=b&&y>=t&&y<=d&&!blocks.some(([x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2))
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function nearest(r,x,y){
 const trail=Discover.rooms[r]?.trail
 if(trail)return trail.point(x,y)
 if(coords(r,x,y))return {x,y}
 let best=Infinity,pt
 for(let b=Math.min(245,bounds[r][1]);b<=510;b+=6)for(let a=32;a<=bounds[r][2];a+=6){
  const n=(a-x)**2+(b-y)**2
  if(n<best&&coords(r,a,b)){best=n;pt={x:a,y:b}}
 }
 return pt
}
function visible(r,a,b){
 const n=Math.ceil(dist(a,b)/4)
 for(let i=1;i<n;i++)if(!coords(r,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
 return true
}
// Shortest path around the footprint of each piece of furniture. Built once per room.
const graphs={}
// Extend the existing guitar stand footprint when the tenor joins it.
// Rebuild routes only when the stand actually moves into the room.
function saxStand(installed){
 const edge=installed?380:316
 if(instrumentRack[2]!==edge){instrumentRack[2]=edge;delete graphs.music}
}
function route(r,origin,target){
 const trail=Discover.rooms[r]?.trail
 if(trail)return trail.route(origin,target)
 const end=nearest(r,target.x,target.y)
 if(visible(r,origin,end))return [end]
 if(!graphs[r]){
  const corners=[]
  for(const [l,t,b,d] of bounds[r].slice(4))for(const x of [l-4,b+4])for(const y of [t-4,d+4])if(coords(r,x,y))corners.push({x,y})
  graphs[r]={corners,cost:corners.map(a=>corners.map(b=>visible(r,a,b)?dist(a,b):Infinity))}
 }
 const g=graphs[r],nodes=[...g.corners,origin,end],n=nodes.length
 const costs=nodes.map(()=>Infinity),prev=[],seen=new Set()
 costs[n-2]=0
 for(;;){
  let j=-1
  for(let i=0;i<n;i++)if(!seen.has(i)&&(j<0||costs[i]<costs[j]))j=i
  if(j===-1||costs[j]===Infinity||j===n-1)break
  seen.add(j)
  for(let i=0;i<n;i++)if(!seen.has(i)){
   const step=g.cost[j]?.[i]??(visible(r,nodes[i],nodes[j])?dist(nodes[j],nodes[i]):Infinity)
   if(costs[j]+step<costs[i]){costs[i]=costs[j]+step;prev[i]=j}
  }
 }
 let i=n-1,out=[]
 while(prev[i]!=null){out.unshift(nodes[i]);i=prev[i]}
 return out
}
// A tap targets the visible prop. Walking and keyboard actions use the
// same spot, independently of the offset where the pickup animation ends.
const throws={
 lake:[{id:'ball',x:500,y:418,r:18},skippingStones],
 spring:[{id:'poolBall',x:541,y:408,r:20}]
}
function pickupAt(room,x,y){
 return throws[room]?.find(o=>Math.hypot((x-o.x)*(o.aspect||1),y-o.y)<o.r)
}
function nearbyThrow(s){
 if(s.p.seat)return
 // Choose the nearer prop where the ball and stone pickup radii overlap.
 let best,range=66
 for(const prop of throws[s.room]||[]){
  const radius=dist(s.p,prop)
  if(radius<=range){best=prop;range=radius}
 }
 return best
}
function items(s){
 const r=s.room,points=[]
 function A(id,label,l,t,w,h,x,y,dir='up'){
  points.push({id,label,l,t,w,h,x,y,dir})
 }
 const relax=s.cup==='hand'?'Sit with a drink':'Sit down'
 const door=s.open[r]?'Step outside':'Open door'
 if(r==='bed'){
  A('clock',s.alarm?'Snooze':'Clock radio',264,156,68,60,301,272,'up')
  A('bed','Rest',51,163,210,178,277,282,'left')
  A('fan',s.fan?'Turn fan off':'Turn fan on',725,145,69,104,751,274,'up')
  A('lamp',s.lamps.bed?'Lamp off':'Lamp on',72,94,89,67,277,256,'left')
  if(!s.discover.recorder)A('takeRecorder','Pick up recorder',690,343,95,63,615,404,'right')
  if(!s.discover.binoculars)A('takeBinoculars','Pick up binoculars',122,389,56,54,153,395,'down')
  A('seat',relax,2,373,112,153,83,393,'down')
  A('wardrobe',s.jacket?'Hang up jacket':'Wear jacket',789,283,149,222,773,325,'right')
  A('hikers',s.boots?'Leave boots at home':'Wear boots outside',800,421,63,60,773,325,'right')
  A('plant','Water fern',803,107,92,138,849,272,'up')
  if(CedarLibrary.hasBooks(s))A('books','Browse the bookshelf',59,18,117,91,83,393,'down')
 }else if(r==='kitchen'){
  const coffee=s.coffee==='ready'?'Take coffee':s.cup==='hand'?'Take a sip':s.cup?'Find mug':'Pour-over coffee'
  A('brew',coffee,304,117,70,79,351,282,'up')
  const right=s.p.x>810
  A('board','Play with pup',660,300,183,222,right?889:624,414,right?'left':'right')
  A('seat',relax,25,344,233,173,294,416,'left')
  if(s.breakfastDay!==s.day)A('breakfast','Eat toast',176,386,41,28,294,398,'left')
  if(s.juiceDay!==s.day)A('juice','Drink juice',146,370,28,40,294,378,'left')
  A('out',door,70,65,96,185,115,274,'up')
  A('leash','Whistle',169,112,44,82,155,280,'up')
  A('bowl','Fill water',239,272,48,29,221,314,'right')
  A('fridge','Look at portrait',217,91,85,159,265,314,'up')
  A('kettle',s.kettleUntil?'Check kettle':s.discover.teaFavorite&&s.discover.hotWater>s.elapsed&&s.cup!=='hand'?'Pour '+s.discover.teaFavorite.name:'Heat kettle',721,130,94,123,764,281,'up')
  A('toast',s.toasting?'Check toast':s.toastReady?'Eat toast':'Make toast',406,128,69,52,439,281,'up')
  A('plant','Water herbs',644,88,66,117,678,277,'up')
  A('sink','Run tap',483,101,136,133,545,286,'up')
  A('lamp',s.lamps.kitchen?'Lamp off':'Lamp on',124,306,72,55,191,316,'left')
 }else if(r==='music'){
  A('patch','Play synth',146,132,163,102,218,316,'up')
  A('patchbook','Patch book',280,206,34,23,218,316,'up')
  if(s.discover.instruments?.sax)A('guitar','Play guitar',243,364,68,146,278,393,'down')
  else A('guitar','Play guitar',243,364,68,146,326,427,'left')
  A('stereo','Hi-fi',650,138,169,118,687,289,'up')
  A('turntable',s.recordHand?'Put on record':'Turntable',696,136,85,68,741,280,'up')
  A('shelf',s.recordHand?'Return record':'Record library',820,124,84,135,852,284,'up')
  A('side','Go to the driveway',910,88,50,257,894,296,'right')
  A('out',door,340,30,266,205,s.open.music?548:563,259,'up')
  A('lamp',s.lamps.music?'Lamp off':'Lamp on',789,247,85,68,789,312,'right')
  A('seat',relax,617,312,265,123,603,375,'right')
  if(s.cup==='hand')A('table','Set mug down',651,431,210,69,629,464,'right')
  A('plant','Water plant',11,303,109,195,143,341,'left')
 }else if(r==='yard'){
  A('side','Music room',85,107,91,197,132,315,'up')
  A('charge','Check battery',429,165,383,150,594,339,'up')
  A('plug',s.plugged?'Unplug car':'Connect charger',380,193,83,116,415,335,'up')
  A('bell','Ring bicycle bell',245,185,30,47,253,320,'up')
  A('bikeLight','Bicycle light',198,187,47,109,229,318,'up')
  A('logs',s.boots?'Take off boots':'Put on boots',0,239,92,98,70,352,'up')
  const {left,top,bottom,x,y}=yardPath
  A('path','Follow the lake path',left,top,width(r)-left,bottom-top,x,y,'right')
 }else if(r==='trail'){
  A('path','To the house',0,213,148,273,39,390,'left')
  A('path','To the water',1292,213,148,273,1401,390,'right')
  A('seat',relax,613,242,141,95,689,352,'up')
  if(s.discover.binoculars)A('birding','Watch birds',465,31,541,198,779,349,'up')
 }else if(r==='lake'){
  A('path','Back up the trail',0,329,65,161,43,424,'left')
  A('seat',relax,beachChair.x-52,beachChair.y-96,100,104,...chairFront,'right')
  A('rest','Sit on the pier',225,278,114,111,282,325,'up')
  A('fishing','Pick up fishing rod',212,158,129,124,291,249,'left')
  A('grill',s.fishing?.keeper?'Grill your catch':'Shore grill',773,349,105,93,767,445,'right')
  A('stone','Skip a stone',skippingStones.x-44,377,88,67,skippingStones.x-6,432,'up')
  A('ball','Play fetch',465,385,71,74,536,434,'left')
 }else if(r==='deck'){
  A('chime','Ring chimes',59,25,74,134,102,355,'up')
  A('seatLeft',relax,82,218,75,96,139,326,'up')
  A('seat',relax,157,218,66,96,193,324,'up')
  A('feeder','Scatter seed',1730,45,122,99,1733,321,'up')
  A('garden','Water flowers',1735,166,157,151,1756,351,'up')
  // The view extends to both ends. Look out where the player tapped.
  if(s.discover.binoculars)A('look','Binoculars',223,37,1496,202,Math.max(282,Math.min(s.p.x,1660)),313,'up')
  A('pizza','Pizza oven',764,166,134,145,831,341,'up')
  A('table',s.cup==='hand'?'Set mug down':'Listen',224,262,39,49,271,318,'left')
 }
 if((r==='music'||r==='kitchen')&&s.open[r])A('shut','Close door',r==='kitchen'?143:477,r==='kitchen'?133:78,r==='kitchen'?27:39,139,r==='kitchen'?151:488,r==='kitchen'?278:269,'up')
 window.Discover?.each('items',s,A)
 if(s.cup===r&&['bed','kitchen','music','deck'].includes(r)){
  const [x,y]={bed:[317,192],music:[709,442],kitchen:[132,405],deck:[239,267]}[r]
  const seat=r==='music'?{x:629,y:464}:points.find(o=>o.id===(r==='bed'?'clock':r==='kitchen'?'seat':'table'))
  A('mug','Take mug',x-18,y-19,36,33,seat.x,seat.y,'up')
 }
 if(s.duck.room===r)A('duck','Pick up duck',s.duck.x-27,s.duck.y-28,54,39,s.duck.x+32,s.duck.y+15,'left')
 if(s.dog.room===r){
  const d=s.dog
  // Choose a side with room to kneel. Try the opposite shoulder
  // before settling for an approach from behind a chair or a wall.
  const side=s.p.x>=d.x?1:-1
  let pt
  for(const dx of [49,42,38])for(const dy of [-4,5,-15,19])for(const dir of [side,-side]){
   const x=d.x+dx*dir,y=d.y+dy
   if(!pt&&coords(r,x,y))pt={x,y}
  }
  const {x,y}=pt||nearest(r,d.x+side*45,d.y)
  A('pet',s.duck.room==='hand'?'Throw duck':'Pet',d.x-28,d.y-45,56,49,x,y,x>d.x?'left':'right')
 }
 return points
}
// Approach the clear floor just past the base of each back jamb.
function passage(dest,dir,x){
 const right=dir==='right'
 return {id:'go',dest,dir,x:dir==='down'?x:right?896:64,y:dir==='down'?494:right?299:304}
}
window.House={saxStand,beachChair,chairFront,skippingStones,outdoors,width,passage,coords,nearest,dist,route,items,pickupAt,nearbyThrow,names,exits,yardPath}
})()
