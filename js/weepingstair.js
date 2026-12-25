// The Granite Wall. Paint directly in climbing coordinates. Map the top
// of each shelf for boots, and the fissures between them for fingers only.
// Keep the original room key and the original save indices (0,4,8,9).
window.Weepingstair=(()=>{
 'use strict'
 const {walk,mix}=Climb
 const WEST=624,W=1584,H=4200,FACE=300,POOL=2750
 const paths=[],seams=[]
 function ledge(name,pts){
  paths.push(walk(pts,{name}))
 }
 const east=(n,y,p)=>ledge(n,p.map(([x,v])=>[WEST+x,y+v]))
 const low=(n,p)=>east(n,POOL,p),high=(n,p)=>east(n,FACE,p)
 // Come straight off the bridge. A running line rises over the bank.
 // Miss a step and the low road continues to the stepping stones.
 ledge('root',[[222,3916],[281,3907],[369,3901]])
 ledge('split',[[416,3814],[472,3805],[545,3797]])
 ledge('launch',[[596,3707],[675,3703],[763,3686]])
 ledge('nose',[[1071,3437],[1135,3433],[1227,3447]])
 ledge('bank',[[-8,4030],[118,4018],[287,4008],[431,3984],[624,3996],[737,3986],[815,3992],[900,3997]])
 low('first',[[338,1241],[382,1237],[411,1241]])
 low('second',[[530,1237],[555,1234],[586,1238]])
 low('third',[[726,1233],[748,1231],[787,1232],[818,1212],[869,1209],[910,1182]])
 low('base',[[655,1102],[747,1096],[793,1098],[878,1110],[962,1125],[1024,1111]])
 low('ferns',[[484,916],[560,899],[655,890],[765,881],[797,881]])
 low('corner',[[657,694],[731,681],[803,674],[865,668]])
 low('rowan',[[328,560],[410,552],[502,541],[590,542]])
 low('chock',[[647,439],[671,435],[700,423]])
 low('right',[[774,338],[784,336],[877,321],[926,317]])
 low('pine',[[381,270],[453,242],[551,228],[618,224]])
 low('notch',[[733,107],[756,102],[875,87],[956,79]])
 // Across the lower drop, a quick updraft instead of the chimney. Both
 // ways put the player on the same takeoff at the head of the narrows.
 ledge('spray',[[679,3199],[792,3192],[916,3180]])
 ledge('eddy',[[620,2890],[686,2874],[799,2869]])
 ledge('sill',[[765,2744],[818,2739],[863,2740]])
 ledge('anchor',[[953,2624],[1015,2611],[1130,2594],[1249,2599]])
 // The long swing crosses the open air. A late release buys the upper
 // landing. A short one gets a climbable crack below the same landing.
 ledge('promontory',[[208,2460],[324,2446],[394,2439],[456,2442]])
 ledge('spur',[[90,2314],[188,2309],[266,2316]])
 ledge('approach',[[564,2106],[618,2113],[699,2094]])
 ledge('fin',[[984,1961],[1074,1954],[1137,1961]])
 // Below the upper falls there is an extra traverse west, through spray,
 // to a last long pendulum off the crown of the tree.
 ledge('hollow',[[528,1159],[623,1158],[742,1136]])
 ledge('cairn',[[326,1002],[426,1010],[534,1006]])
 ledge('arches',[[485,881],[581,870],[669,888]])
 // Above the pines. The exposed line in the spray and the sheltered
 // traverse below the slab meet again at the old wind-bent pine.
 high('scree',[[362,1445],[452,1438],[600,1426],[748,1416],[837,1415],[920,1396]])
 high('shelf',[[118,1220],[183,1228],[323,1237],[392,1250],[448,1256]])
 high('step',[[406,1199],[476,1184],[551,1181]])
 high('slab',[[549,1102],[605,1098],[672,1100],[739,1094]])
 high('lookout',[[282,931],[362,917],[495,917],[582,905]])
 high('flowers',[[591,774],[673,759],[757,741],[798,739]])
 high('shale',[[448,630],[509,639],[600,650],[671,657]])
 high('spruce',[[250,535],[334,530],[424,517],[491,508]])
 high('slant',[[499,442],[543,435],[630,421],[663,417]])
 high('corner2',[[742,316],[794,309],[858,304]])
 high('lip',[[699,230],[724,224],[764,217]])
 high('falls',[[321,147],[391,135],[494,137],[608,144]])
 high('rim',[[775,42],[834,31],[855,25],[934,19],[990,21],[1024,19]])
 function crack(name,offset,x,y,r,dy){
  if(offset){x+=WEST;r+=WEST}
  const mid=mix(x,r,.55)
  seams.push(walk([[x,y+offset],[mid,y+offset+dy*.5-2],[r,y+offset+dy]],{name,seam:true}))
 }
 // Most of the cracks have a deep end and a thin end. On the long cracks
 // you can walk your hands along the break and jump from either end.
 crack('quartz',POOL,614,1001,746,-11)
 crack('flake',POOL,813,988,904,6)
 crack('undercling',POOL,521,794,652,-16)
 crack('cleft',POOL,522,340,604,-13)
 crack('west',POOL,391,413,498,-9)
 crack('west2',POOL,350,312,421,-2)
 crack('turn',0,1122,2738,1343,7)
 crack('rib',FACE,388,1338,534,-19)
 crack('traverse',FACE,419,1009,603,-14)
 crack('dry',FACE,775,981,891,-16)
 crack('dry2',FACE,558,870,634,-13)
 crack('mist',FACE,324,808,417,-7)
 crack('mist2',FACE,358,708,462,7)
 crack('horn',FACE,608,226,675,-9)
 crack('across',0,360,2538,497,-20)
 crack('overhang',0,238,2211,389,-28)
 crack('edge',0,408,2324,488,-15)
 crack('rain',0,783,2000,918,-24)
 crack('arete',0,1069,1860,1192,-9)
 crack('spraylip',0,642,3051,717,-3)
 crack('back',0,681,1236,844,-20)
 crack('hook',0,478,1064,576,-16)
 crack('spire',0,553,760,679,14)
 const camps=[
  [116,4018,1],[1424,3848,-1],[1216,3646,1],
  [1383,3429,-1],[1054,3300,1],[1004,2610,-1],
  [1294,1722,-1],[931,1535,1],[1289,1398,-1],[1468,322,1]
 ]
 // Belay rings on the three projecting horns. Only the last section of
 // the line is knotted. Pass the higher, taut part without catching it.
 const ropes=[
  [858,3283,248,1],[793,2181,330,-1],[807,495,295,1,'wind']
 ]
 const spray=[
  {x:836,base:3172,top:2894,r:44,jet:739,bend:-32,beat:[2.3,1.3]},
  {x:778,base:2114,top:1774,r:50,jet:857,bend:80}
 ]
 // The snow above lets go in pulses. Each of these runs dry for a breath,
 // and each of them crosses the way up more than once.
 const slides=[
  {kind:'melt',x:1236,w:48,t:3712,b:4036,beat:[1.3,1.8]},
  {kind:'melt',x:590,w:54,t:2202,b:2760,beat:[1.5,1.7],at:.4},
  {kind:'melt',x:322,w:44,t:1784,b:2446,beat:[1.25,1.75],at:1.1},
  {kind:'melt',x:1149,w:46,t:1272,b:1724,beat:[1.35,1.6],at:.7},
  {kind:'melt',x:1279,w:42,t:431,b:716,beat:[1.5,1.35],open:true}
 ]
 return Climb.pitch({
  id:'weepingstair',title:'The Granite Wall',W,H,WEST,FACE,POOL,paths,seams,spray,ropes,slides,
  walls:[{l:1198,r:1244,t:POOL+240,b:POOL+366},{l:1355,r:1404,t:POOL+366,b:POOL+408}],camps,lamps:[5,8],moved:{4:5},
  memory:'He shook the spray out of his ears. When I looked down, the trees by the pool were tiny.',
  arrival:'Blue Tarn, over the rim.',description:'The granite is warm on the dry side of the falls.'
 })
})()
