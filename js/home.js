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
// Align the cup's foot with the same surface used for pickup. In the
// bedroom the low shelf by the reading cushion has room beside the glasses.
const mugSpots={bed:[236,423],music:[709,446],kitchen:[132,411],deck:[239,274]}
// When called to the edge of the quilt he moves over to the hand.
// Keep his standing spot and the player's approach together.
const quiltEdge={x:216,y:261}
// Coming straight home, both land on the open floor beside the bed.
const homecoming={p:{x:284,y:281,dir:'right'},dog:{x:322,y:326,dir:'left'}}
// One anchor for the rim of the dish, the pour and the dog's nose.
const bowl={x:191,y:260,drink:{x:212,y:265}}
const instrumentRack=[0,404,316,540]
const bounds={
 yard:[37,300,938,510,[383,0,850,323],[192,0,382,306],[0,0,98,337],[827,432,960,540],[877,412,960,540],[0,462,118,540]],
 trail:[22,341,1418,478,[0,451,145,540],[1290,440,1440,540]],
 // The narrow center of the pier is the only walkable ground beyond the beach.
 lake:[22,227,938,510,[0,0,250,395],[316,0,785,394],[785,0,960,377],[245,0,273,267],[beachChair.x-51,376,beachChair.x+44,beachChair.y],[0,493,129,540],[830,481,960,540],[781,404,869,437]],
 // Keep a shoulder's width beside the dresser. The path to the hall
 // runs behind its mirror and the clothes rail. The narrow strip at
 // the foot of each cabinet lets both walkers come around to its front.
 bed:[55,245,900,511,[0,0,262,351],[255,0,342,253],[724,0,902,253],[618,352,950,501],[782,304,948,501],[0,413,272,498],[0,498,118,540]],
 kitchen:[58,262,900,510,[bowl.x-26,246,bowl.drink.x-1,bowl.y+21],[0,342,277,540],[650,335,856,540],[715,318,791,339]],
 music:[58,251,900,510,[84,220,326,290],[103,260,173,308],[605,218,960,271],[886,0,960,284],[0,363,125,540],instrumentRack,[619,339,922,444],[652,444,867,506],[863,309,960,444]],
 // The potted mint shares the bench footprint. The narrow gaps beside
 // the stool and between the barrel and planter aren't walking paths.
 deck:[40,295,1882,512,[0,0,110,317],[110,0,211,314],[206,0,319,311],[756,0,906,312],[1079,0,1301,313],[1742,0,1920,333],[1646,0,1742,316]]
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
function nearest(r,x,y,allowed=coords){
 const trail=Discover.rooms[r]?.trail
 if(trail)return trail.point(x,y)
 if(allowed(r,x,y))return {x,y}
 let best=Infinity,pt
 for(let b=Math.min(245,bounds[r][1]);b<=510;b+=6)for(let a=32;a<=bounds[r][2];a+=6){
  const n=(a-x)**2+(b-y)**2
  if(n<best&&allowed(r,a,b)){best=n;pt={x:a,y:b}}
 }
 return pt
}
// Walkers can pass behind a mirror, chair or instrument. A floor toy
// needs a clear silhouette and a visible shadow so it can be picked up.
// These are the projected edges that rise above the walking footprints.
const toyCover={
 bed:[[0,0,298,344],[0,375,119,540],[117,393,263,540],
      [638,349,791,540],[666,286,729,357],[791,291,960,540]],
 kitchen:[[0,301,195,540],[189,334,268,540],[665,327,849,540],[708,299,775,328]],
 music:[[0,317,143,540],[128,354,249,540],[254,365,307,540],
        [632,330,887,437],[654,312,861,337],[796,253,906,338],[650,425,858,504]],
 deck:[],
 basement:[[0,339,147,540],[800,351,960,540]],
 gameroom:[[268,333,692,460]],
 lodge:[[350,395,560,540]],
 lake:[[212,347,242,389],[319,347,345,389],[643,344,748,451],[773,349,877,442]],
 sauna:[[108,335,179,389]]
}
// Floor where a tall piece of furniture covers most of a small dog. He can
// trot through, but he waits where he can be seen.
const dogCover={
 bed:[[672,305,738,366],[30,395,78,412]],kitchen:[[30,262,150,342]],
 music:[[795,275,868,340],[128,376,228,402]],
 lake:[[795,376,855,403]],lodge:[[348,380,548,466]],sauna:[[130,355,170,382]]
}
function dogSpot(r,x,y){
 return nearest(r,x,y,(room,u,v)=>coords(room,u,v)&&!dogCover[room]?.some(([l,t,b,d])=>u>=l&&u<=b&&v>=t&&v<=d))
}
function toyClear(r,x,y){
 if(!coords(r,x,y))return false
 // Preserve a clear tap on each beach toy, even on a narrow screen.
 if(throws[r]?.some(o=>Math.abs(x-o.x)<22+o.r/(o.aspect||1)&&y>o.y-o.r-5&&y<o.y+o.r+22))return false
 if(!toyCover[r])return true
 // Include both ducks, their contact shadows and the moving sax stand.
 const overlaps=([l,t,b,d])=>x+22>=l&&x-22<=b&&y+5>=t&&y-4<=d
 if(bounds[r].slice(4).some(overlaps)||toyCover[r].some(overlaps))return false
 return r!=='music'||instrumentRack[2]===316||x<304||x>395||y<386
}
function toySpot(r,x,y,p,d){
 if(p&&d){
  // After a retrieve, leave clear space for feet and paws. On a narrow
  // trail the toy has to sit alongside them instead of in front.
  if(Discover.rooms[r]?.trail){
   const side=d.x<p.x?1:-1
   for(const dx of [56*side,-56*side,-114*side]){
    const spot=nearest(r,p.x+dx,p.y)
    if(Math.abs(spot.x-p.x)>45&&Math.abs(spot.x-d.x)>45)return spot
   }
  }
  const spot=nearest(r,x,y,(room,u,v)=>
   (Math.abs(u-p.x)>45||v>p.y+23)&&
   (Math.abs(u-d.x)>45||v>d.y+23||v<d.y-55)&&toyClear(room,u,v))
  if(spot)return spot
 }
 return nearest(r,x,y,toyClear)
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
 // Anyone who ends up inside a piece of furniture first steps out to the
 // nearest floor. No path would ever start from in there.
 if(!coords(r,origin.x,origin.y)){
  const floor=nearest(r,origin.x,origin.y)
  return [floor,...route(r,floor,end)]
 }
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
  if(!s.discover.recorder)A('takeRecorder','Pick up recorder',690,343,95,63,689,506,'right')
  if(!s.discover.binoculars)A('takeBinoculars','Pick up binoculars',122,389,56,54,191,505,'left')
  A('seat',relax,2,373,112,153,83,393,'down')
  // Reach the rack from the floor in front. Keep the two foot positions
  // distinct so E can select the boots independently of the coat.
  A('wardrobe',s.jacket?'Hang up jacket':'Wear jacket',789,283,149,222,853,506,'right')
  A('hikers',s.boots?'Leave boots at home':'Wear boots outside',800,421,63,60,781,506,'right')
  if(CedarLibrary.hasBooks(s)){
   A('books','Browse the bookshelf',119,441,138,45,185,395,'down')
   A('books','Browse the bookshelf',59,18,117,91,185,395,'down')
  }
 }else if(r==='kitchen'){
  const coffee=s.coffee==='ready'?'Take coffee':s.cup==='hand'?'Take a sip':s.cup?'Find mug':'Pour-over coffee'
  // Include both the gooseneck and the mug. Approach from beside each
  // appliance so the player can still see the spout, water and toast.
  A('brew',coffee,300,123,98,57,351,267,'up')
  const right=s.p.x>810
  A('board','Play with pup',660,300,183,222,right?889:624,414,right?'left':'right')
  A('seat',relax,25,344,233,173,294,416,'left')
  if(s.pancakes?.phase==='served')A('stack','Eat pancakes',174,375,48,39,294,398,'left')
  else if(s.breakfastDay!==s.day)A('breakfast','Eat toast',176,386,41,28,294,398,'left')
  if(s.juiceDay!==s.day)A('juice','Drink juice',146,370,28,40,294,378,'left')
  A('out',door,70,65,96,185,115,274,'up')
  A('leash','Whistle',169,112,44,82,155,280,'up')
  A('bowl','Fill water',bowl.x-20,bowl.y-8,42,28,bowl.x-49,bowl.y+22,'right')
  A('freezer','Take ice cream',213,78,87,83,220,264,'right')
  A('fridge','Take an apple',213,161,87,84,220,288,'right')
  // Once a blend is marked, the gooseneck can make that tea.
  // The dripper, mill and cup still open the pour-over station.
  if(s.discover.teaFavorite&&s.cup!=='hand')A('kettle',s.kettleUntil?'Check tea water':
   (s.discover.hotWater>s.elapsed?'Pour ':'Heat water for ')+s.discover.teaFavorite.name,300,138,37,42,320,267,'up')
  A('pancakes',s.pancakes?.phase==='served'?'Pancakes at the table':'Make pancakes',718,146,97,103,752,266,'up')
  A('toast',s.toasting?'Check toast':s.toastReady?'Eat toast':'Make toast',398,120,49,60,394,266,'up')
  A('sink','Run tap',497,125,91,90,522,265,'up')
  A('lamp',s.lamps.kitchen?'Lamp off':'Lamp on',124,306,72,55,191,316,'left')
 }else if(r==='music'){
  A('patch','Play synth',146,132,163,102,218,294,'up')
  A('patchbook','Patch book',277,204,39,28,296,303,'up')
  if(s.discover.instruments?.sax)A('guitar','Play guitar',243,364,68,146,278,393,'down')
  else A('guitar','Play guitar',243,364,68,146,326,427,'left')
  A('stereo','Hi-fi',650,138,169,118,687,289,'up')
  A('turntable',s.recordHand?'Put on record':'Turntable',696,136,85,68,741,280,'up')
  // Stand beside the top row. Face its newly exposed pull on the first visit.
  A('shelf',s.recordHand?'Return record':'Record library',820,124,84,135,813,284,s.discover.brass?'up':'right')
  A('side','Go to the driveway',910,88,50,257,894,296,'right')
  A('out',door,340,30,266,205,s.open.music?548:563,259,'up')
  A('lamp',s.lamps.music?'Lamp off':'Lamp on',789,247,85,68,789,312,'right')
  A('seat',relax,617,312,265,123,603,375,'right')
  if(s.cup==='hand')A('table','Set mug down',651,431,210,69,629,464,'right')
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
  A('seat',s.fishing?.shore?'Eat the '+s.fishing.shore.name.toLowerCase():relax,beachChair.x-52,beachChair.y-96,100,104,...chairFront,'right')
  A('rest','Sit on the pier',225,278,114,111,282,325,'up')
  A('fishing','Pick up fishing rod',212,158,129,124,291,249,'left')
  A('grill',s.fishing?.keeper?'Grill your catch':'Shore grill',773,349,105,93,767,445,'right')
  A('stone','Skip a stone',skippingStones.x-44,377,88,67,skippingStones.x-6,432,'up')
  A('ball','Play fetch',465,385,71,74,536,434,'left')
 }else if(r==='deck'){
  A('chime','Ring chimes',59,25,74,134,102,355,'up')
  A('seatLeft',relax,82,218,75,96,139,326,'up')
  A('seat',relax,157,218,66,96,193,324,'up')
  A('feeder','Scatter seed',1730,45,122,99,1710,321,'right')
  // The view extends to both ends. Look out where the player tapped.
  if(s.discover.binoculars)A('look','Binoculars',223,37,1496,202,Math.max(282,Math.min(s.p.x,1660)),313,'up')
  A('pizza','Pizza oven',764,166,134,145,831,341,'up')
  A('table',s.cup==='hand'?'Set mug down':'Listen',224,262,39,49,271,318,'left')
 }
 if((r==='music'||r==='kitchen')&&s.open[r])A('shut','Close door',r==='kitchen'?143:477,r==='kitchen'?133:78,r==='kitchen'?27:39,139,r==='kitchen'?151:488,r==='kitchen'?278:269,'up')
 window.Discover?.each('items',s,A)
 if(s.cup==='hand'&&(r==='bed'||r==='kitchen')){
  const [x,y]=mugSpots[r]
  if(r==='bed')A('table','Set mug down',x-15,y-21,39,36,278,505,'left')
  else A('table','Set mug down',x-19,y-22,35,37,294,415,'left')
 }
 if(s.cup===r&&mugSpots[r]){
  const [x,y]=mugSpots[r]
  const reach=r==='bed'?{x:278,y:505,dir:'left'}:r==='music'?{x:629,y:464,dir:'right'}:
   points.find(o=>o.id===(r==='kitchen'?'seat':'table'))
  A('mug','Take mug',x-18,y-23,36,33,reach.x,reach.y,reach.dir)
 }
 if(s.duck.room===r){
  // Reach from the open side instead of leaning through a cabinet.
  const {x,y}=s.duck,side=s.p.x>x?1:-1
  const offset=[32*side,-32*side].find(dx=>coords(r,x+dx,y+10))||0
  A('duck','Pick up duck',x-27,y-28,54,39,x+offset,y+(offset?10:0),offset>0?'left':'right')
 }
 const guest=window.Breakfast?.waiting(s)
 if(guest)A('share','Give him one',s.dog.x-17,s.dog.y-56,42,44,294,398,'left')
 if(s.dog.room===r&&!guest){
  const d=s.dog
  // Choose a side with room to kneel. Try the opposite shoulder
  // before settling for an approach from behind a chair or a wall.
  const side=s.p.x>=d.x?1:-1
  let pt=d.bed?{x:quiltEdge.x+49,y:quiltEdge.y-4}:null
  for(const dy of [-4,5,-15,19])for(const dx of [49,42,38])for(const dir of [side,-side]){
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
window.House={bowl,quiltEdge,homecoming,saxStand,toyClear,toySpot,dogSpot,beachChair,chairFront,skippingStones,mugSpots,outdoors,width,passage,coords,nearest,dist,route,items,pickupAt,nearbyThrow,names,exits,yardPath}
})()
