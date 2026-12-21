/* The finder is a fold-out illustration of the valley's sky. Bearings run
   eastward from north. All plates share one horizon and one set of stars. */
window.SkyAtlas=(()=>{
 'use strict'
 const width=2560,height=464
 const wrap=x=>((x%width)+width)%width
 const delta=(x,origin)=>wrap(x-origin+width/2)-width/2
 const bearings=['N','NE','E','SE','S','SW','W','NW']
 const direction=x=>bearings[Math.round(wrap(x)/320)%8]
 // x and y are also the centre of the paper diagram. The third value
 // is relative brightness, the fourth a warm or cool tint.
 const plates={
  cass:{x:-261,y:181,
   clue:'Look for a crooked W. The middle star sits high between two dips.',
   fact:'The Queen sits across the North Star from the Big Dipper.',
   names:['Caph','Schedar','Gamma Cassiopeiae','Ruchbah','Segin'],
   dots:[[-119,-49,4],[-69,45,5,1],[-8,-8,5,-1],[47,52,4],[114,-53,3,-1]]},
  dipper:{x:272,y:174,
   clue:'Start at the bent handle. Four stars make a deep bowl below it.',
   fact:'Follow the two pointers left to Polaris. Zoom in on Mizar in the handle.',
   names:['Alkaid','Mizar','Alioth','Megrez','Phecda','Merak','Dubhe'],
   double:[1,'Alcor'],dots:[[40,-120,4,-1],[76,-83,4],[64,-44,3],[25,-8,4],[89,18,4],[69,100,5],[-14,76,5,1]],
   extra:[[3,6]]},
  lyra:{x:1912,y:164,
   clue:'Find blue-white Vega. Four dimmer stars hang below it like a little harp.',
   fact:'Vega is the brightest corner of the Summer Triangle.',
   names:['Vega','Zeta Lyrae','Delta Lyrae','Sulafat','Sheliak'],
   double:[1,'a faint companion'],dots:[[-83,-112,6,-1],[-68,-37,3,-1],[19,-9,3],[78,97,4,-1],[-10,70,3,1]],
   extra:[[4,1]]},
  northlight:{x:0,y:95,
   clue:'Four notes in a curtain of green. Polaris lies just below them.',
   fact:'An unlisted signal. Put it on air after dark to light the valley.',
   dots:[[-108,-38,4,-1],[-23,46,4],[35,-36,4,-1],[112,37,4]]},
  orion:{x:934,y:180,
   clue:'Three close stars form a tilted belt between a red shoulder and a blue foot.',
   fact:'Zoom in just below the belt. The faint pink mist is the Orion Nebula.',
   names:['Betelgeuse','Bellatrix','Mintaka','Alnilam','Alnitak','Saiph','Rigel'],
   dots:[[-94,-114,6,2],[68,-96,4,-1],[46,-13,4,-1],[0,6,4],[-45,21,4,-1],[-71,106,3],[87,113,6,-1]],
   lines:[[0,1],[1,2],[2,3],[3,4],[4,0],[4,5],[5,6],[6,2]]},
  cygnus:{x:1585,y:191,
   clue:'Deneb marks the swan’s tail. Look for a long cross in the Milky Way.',
   fact:'Albireo, at the beak, shows through a telescope as gold and blue.',
   names:['Deneb','Sadr','Gienah','Fawaris','Eta Cygni','Albireo'],
   double:[5,'a blue companion'],dots:[[55,-106,6,-1],[17,-31,4],[100,20,3],[-79,-78,3,1],[-26,45,3],[-68,119,4,1]],
   lines:[[0,1],[1,2],[1,3],[1,4],[4,5]]},
  crown:{x:591,y:211,
   clue:'A string of seven stars. The brightest jewel sits at the bottom of the arc.',
   fact:'The crown’s brightest gem is Alphecca, an eclipsing double star.',
   names:['Iota Coronae Borealis','Epsilon Coronae Borealis','Delta Coronae Borealis','Alphecca','Nusakan','Theta Coronae Borealis','Zeta Coronae Borealis'],
   dots:[[-125,-68,3],[-105,-13,3],[-66,34,3],[0,52,5,-1],[59,31,3],[97,-12,3],[114,-72,3,1]]},
  dolphin:{x:1256,y:155,
   clue:'Find the small diamond, then its tail. Zoom in to split the top star.',
   fact:'The four stars of the diamond are also known as Job’s Coffin.',
   names:['Aldulfin','Rotanev','Sualocin','Gamma Delphini','Delta Delphini'],
   double:[3,'a pale blue companion'],dots:[[-70,91,3],[-16,15,4,-1],[45,-9,3],[9,-70,4,1],[-51,-38,4]],
   extra:[[1,4]]}
 }
 function field(charts){
  const points=[],groups={}
  for(const song of charts){
   const plate=plates[song.id]
   const stars=plate.dots.map(([x,y,r,tint=0],index)=>({
    x:wrap(x+plate.x),y:y+plate.y,r,tint,index,id:song.id,note:song.notes[index],name:plate.names?.[index],
    companion:plate.double?.[0]===index?plate.double[1]:null
   }))
   const lines=plate.lines||stars.slice(1).map((_,i)=>[i,i+1]).concat(plate.extra||[])
   points.push(...stars)
   groups[song.id]={...song,...plate,stars,lines}
  }
  points.push({x:0,y:184,r:4,tint:0,name:'Polaris'})
  // Reserve the secret shape before it appears. Nothing else shifts
  // when the last of the three original constellations is recognised.
  const occupied=points.slice()
  if(!groups.northlight)for(const [x,y] of plates.northlight.dots)occupied.push({x,y:y+plates.northlight.y})
  let seed=572
  function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
  for(let i=0;i<580;i++){
   const x=Math.round(rand()*width),y=Math.round(28+rand()*271)
   if(occupied.some(p=>Math.abs(p.y-y)<42&&Math.hypot(delta(x,p.x),y-p.y)<42))continue
   const p={x:wrap(x),y,r:rand()<.09?4:rand()<.54?3:2,tint:Math.round(rand()*2)-1}
   occupied.push(p);points.push(p)
  }
  return {points,groups}
 }
 function nearest(points,x,y,limit){
  let best=null
  for(const p of points){
   const d=Math.hypot(delta(p.x,x),p.y-y)
   if(d<limit){limit=d;best=p}
  }
  return best
 }
 const full=chart=>(1<<chart.stars.length)-1
 function progress(d,chart){
  if(d.skyNotes?.[chart.id])return full(chart)
  const bits=d.skyMarks?.[chart.id]
  return Number.isInteger(bits)&&bits>0&&bits<full(chart)?bits:0
 }
 // A first sighting is tentative. Any pair on the card fixes the field,
 // including two non-neighbours. After that the player can work either way.
 function mark(d,chart,anchor,point){
  const before=progress(d,chart)
  if(before===full(chart))return {kind:'play'}
  if(!before){
   if(point===anchor)return {kind:'clear'}
   if(!anchor)return {kind:'anchor',anchor:point}
   if(anchor.id!==chart.id||point.id!==chart.id)return {kind:'miss'}
  }
  if(point.id!==chart.id)return {kind:'miss'}
  const bits=before|(1<<point.index)|(before?0:1<<anchor.index)
  if(bits===before)return {kind:'play'}
  if(bits===full(chart)){
   d.skyNotes??={}
   d.skyNotes[chart.id]=true
   d.lastChart=chart.id
   if(d.skyMarks)delete d.skyMarks[chart.id]
   return {kind:'found'}
  }
  d.skyMarks??={}
  d.skyMarks[chart.id]=bits
  return {kind:'matched'}
 }
 return {width,height,wrap,delta,bearings,direction,field,nearest,progress,full,mark}
})()
