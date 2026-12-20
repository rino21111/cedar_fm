/* Permanent, spoiler-free activity index. The keys are independent of
   the display names. Close-ups use the existing panel and device routes.
   For play in the room itself, mark the first action, not mere proximity. */
window.FieldActivities=(()=>{
 'use strict'
 const entries=new Map(),panels=new Map()
 function add(id,title,note,...labels){
  entries.set(id,{id,title,note})
  for(const label of labels)panels.set(label,id)
 }
 add('plants','Tending plants','Damp soil, a new pair of leaves and a few roots against the glass.')
 add('pancakes','Making pancakes','Bubbles on the griddle and butter melting into the top of the stack.')
 add('paperfold','Paper airplanes','The crease down the spine makes a surprising difference on the glide across the deck.')
 add('coffee','Pour-over coffee','A paper cone, a slow spiral of water and the smell of fresh coffee.','Pour-over coffee')
 add('dispatch','Breakfast puzzles','One pencil line through every square of the morning paper.','The Cedar Dispatch')
 add('board','Crokinole','He watches the red discs. He watches the biscuit even more closely.')
 add('pizza','Pizza making','A little flour on the board. The oven cooks the far edge first.')
 add('chimes','Wind chimes','Five small notes hanging in the breeze.')
 add('feeder','Feeding birds','A few seeds on the rail. Then I stand back.')
 add('duck','Duck toss','One squeak and he’s ready to chase it again.')
 add('puzzles','Puzzle books','Pencil marks in the margins, a bookmark where I left off.')
 add('clock','Clock repair','The smallest moving parts in the house.','The clockmaker’s drawer')
 add('birds','Birdwatching','Sometimes the branches move before I hear a call.','Birdwatching')
 add('film','Photography','I like to leave a little sky around the edges.','Cedar 35')
 add('prints','Darkroom printing','Watching the shadows come up on a clean sheet of paper.','Darkroom')
 add('tape','Tape recording','A little of the day, tucked into a cassette.')
 add('turntable','Spinning records','A soft crackle in the groove before the first note.')
 add('patch','Modular synth','One cable changes the whole pattern.')
 add('guitar','Parlor guitar','The little body rings against my ribs.')
 add('dance','Dancing','Four paws trying to keep up with two feet.')
 add('beat','Drum machine','A line of lights going round and round.','Cedar 808')
 add('flute','Panpipes','A different breath for each length of bamboo.','Zampoña')
 add('sax','Tenor saxophone','The low notes hang in the air.','Tenor saxophone')
 add('piano','Camp piano','A few bars on the old upright.','Camp piano')
 add('reel','Four-track recording','Two reels turning together. I can hear the layers when I lift a fader.','Four-track')
 add('lathe','Cutting records','The cutting head moves inward, one fine groove at a time.','Record-cutting lathe')
 add('broadcast','Radio broadcasting','A little signal carries a long way from up here.','Transmitter')
 add('fishing','Fishing','A twitch, a pause, then the float goes under.')
 add('grill','Shore grilling','Hot coals at the centre, a cooler edge to finish the fish.')
 add('fetch','Lake fetch','A yellow ball on the water and a wake heading straight for it.')
 add('stones','Skipping stones','The flattest ones fit just under my first finger.')
 add('swim','Swimming','The rope swings back empty. The ripples take longer.','Swimming hole')
 add('pottery','Pottery','My thumbs leave a little ridge in the turning clay.','Pottery wheel')
 add('tea','Brewing tea','The leaves open slowly. The last pour is the darkest.','The spring kettle')
 add('mirrors','Singing bowls','Each bowl changes the reflection beside it.','The three mirrors')
 add('boat','Boating','The landing looks smaller from out on the lake.','Cedar Lake')
 add('sailing','Pond yacht racing','A little sail, a long tack and a watch running on shore.','One Pine pond yacht')
 add('cinema','Film projection','Light flickering through the dark at the back of the hall.')
 add('fireflies','Fireflies','Pinpricks of light blinking in and out of the grass.','A jar of stars')
 add('gates','Sluice gates','The water finds its own level between the gates.','West gates')
 add('organ','Water organ','Air and water through the old pipes. The stone carries the sound.','Water organ')
 add('bike','Cycling','Pedal through the shade and coast into the clearings.','Old forest road')
 add('bikestand','Bicycle repair','Turning the cranks with one hand, watching each little link roll over the teeth.')
 add('sportkite','Stunt kite flying','Two lines, a little wind and the whole sky above the bluebells.')
 add('swing','Meadow swing','At the top of the arc everything holds still for a second.')
 add('flowers','Flower arranging','Every stem leans a little differently.','Bluebell meadow','The breakfast table')
 add('handcar','Handcar ride','Two hands on the lever. The wheels pick up the rhythm.','Inspection loop')
 add('signals','Signal box','A row of levers and the distant clatter of points.','Points and signals')
 add('bells','Line bells','A pattern of rings travels down the wire.','Hollow Halt · line bells','Signal works · line bells')
 add('tram','Mountain tram','Four cells, a lever and a cable that disappears into the clouds.','Line 04 starter','Ascent to the observatory','Descent to the forest')
 add('telegraph','Telegraph','Short taps and long ones, with a little space in between.','Route 04 line bell')
 add('stars','Stargazing','Pinpoints in the dark slowly take the shape of the chart.','Star finder')
 add('hike','Mountain hiking','Cool air coming up through the trees. My boots sound different on rock.')
 add('trailBells','Trail bells','The note lingers long after the brass stops moving.')
 add('peak','Peak spotting','I recognise the shapes below, even from this far up.','Bellweather Peak')
 add('cocoa','Mountain cocoa','A warm cup between cold hands.','Mountain cocoa')
 add('darts','Basement darts','One paw on the ledge, one on the button. He’s aiming for twenty.','Basement darts')
 add('pinball','Meteor Lake pinball','The silver ball catches every light on its way down.','Meteor Lake')
 add('dusk','Dusk Line','A road running into the sunset on a little glass screen.','Dusk Line')
 add('railway','Model railway','From this close, even the tiniest station feels full-size.','Valley railway')
 add('bannerfolk','Bannerfolk','Two colours facing each other across the clearing.','Bannerfolk')
 add('survey','Survey table','Tracing the countryside one bearing at a time.','Station 04 · Survey table')
 add('photoPuzzle','Photo puzzle','Six pieces of a single moment.','A photograph in six pieces')
 add('irrigation','Glasshouse irrigation','Following the path of the water from joint to joint.','Glasshouse irrigation')
 add('garden','Night nursery','Tiny seedlings leaning towards the light.','Night nursery')
 add('glass','Glass chimes','A small ripple is enough to make the glass sing.','Glass chimes')

 const store=s=>((s.discover.journal??={}).activities??={})
 function start(s,id){
  if(!entries.has(id))return
  const book=store(s)
  if(!book[id])book[id]={room:s.room,day:s.day,minute:Math.floor(s.minute)}
  else if(!book[id].room)book[id].room=s.room
 }
 function panel(s,label){start(s,panels.get(label))}
 function list(s){
  return Object.entries(store(s)).filter(([id])=>entries.has(id))
   .map(([id,stamp])=>({...stamp,...entries.get(id)}))
 }
 // A high score proves a session. Its date need not be the date of the
 // first attempt. Leave that space blank on recovered pages.
 function recover(s){
  // Watering predates the garden close-up and the activity page.
  const previous=s.discover.journal.activities
  if(previous){
   if(!previous.plants&&Object.keys(s.watered||{}).length)previous.plants={}
   return
  }
  const d=s.discover,b=store(s),j=d.journal
  const visited=new Set(j.places.map(p=>p.room))
  const has=o=>o&&Object.keys(o).length
  const logged=prefix=>j.days.some(e=>e.id?.startsWith?.(prefix))
  const credit=(id,proof,room)=>{
   if(proof&&!b[id])b[id]=room&&visited.has(room)?{room}:{}
  }
  credit('plants',has(s.watered))
  credit('pancakes',d.lastPancakes||s.pancakes?.phase,'kitchen')
  credit('coffee',d.lastBrew||d.bestBrew||logged('brew-'),'kitchen')
  credit('dispatch',d.crossings,'kitchen')
  credit('board',s.board?.table||s.board?.practice,'kitchen')
  credit('pizza',s.pizza?.phase||s.pizza?.best!=null||j.pizzas?.length,'deck')
  credit('feeder',s.birding.seedDay,'deck')
  credit('puzzles',Object.values(d.library||{}).some(p=>p.finished?.length||has(p.leaves)))
  credit('clock',d.cuckoo||d.cuckooTime!=null,'music')
  credit('birds',has(s.birding.sightings))
  credit('film',d.frames?.length)
  credit('prints',d.frames?.some(p=>p.fixed)||d.denPrint,'basement')
  credit('tape',has(s.tape?.drafts)||window.Tape?.shelf?.().length)
  credit('turntable',s.recordLoaded,'music')
  credit('patch',d.parts?.keys||s.patch?.slots?.some(Boolean)||s.patch?.step,'music')
  credit('guitar',d.parts?.guitar,'music')
  for(const id of ['beat','flute','sax'])credit(id,d.instruments?.[id]||d.parts?.[id])
  credit('piano',d.hallTake||d.campLights,'lodge')
  credit('reel',window.Pressing?.desk?.()?.tracks?.some(t=>t?.source),'music')
  credit('lathe',window.Pressing?.list?.().length)
  credit('broadcast',d.firstAir||d.onAir||has(d.airLog)||d.broadcast,'summit')
  credit('fishing',has(s.fishing.best)||s.fishing.keeper)
  credit('grill',Object.values(s.fishing.best).some(f=>f?.grilled),'lake')
  credit('fetch',s.throws,'lake')
  credit('stones',s.skipBest,'lake')
  credit('pottery',d.pottery,'sauna')
  credit('tea',d.teaCups||d.lastBlend,'sauna')
  credit('mirrors',d.teaMirrors,'sauna')
  credit('boat',d.anchored||visited.has('island')||visited.has('camp'),'boathouse')
  credit('sailing',d.regatta,'island')
  credit('cinema',d.homeMovies!=null,'lodge')
  credit('fireflies',d.jarDay||d.releasedAt)
  credit('gates',d.flowBox||d.sluiceOpen,'passage')
  // Solving the gates loads a default roll, even if the organ was never played.
  credit('organ',d.pipeSpeed!=null||Array.isArray(d.pipePins)&&d.pipePins.join(',')!=='1,0,4,0,16,0,8,0,2,0,4,0','passage')
  credit('bike',d.roadDir||visited.has('meadow')||visited.has('halt')||visited.has('shed'),'yard')
  credit('bikestand',d.bikeStand,'yard')
  credit('sportkite',d.kite,'meadow')
  credit('paperfold',d.paperPlanes,'bed')
  credit('flowers',d.posy)
  credit('handcar',d.loopBest||d.haltStamps||d.railTrack,'shed')
  credit('signals',d.pointLevers||d.worksOpen,'shed')
  credit('bells',d.bellPins||has(d.calls))
  credit('tram',d.liftPower||d.liftTaps!=null||visited.has('summit'),'station')
  credit('telegraph',d.lineCall||d.lineChecks,'station')
  credit('stars',d.lastChart||has(d.skyNotes),'summit')
  credit('hike',visited.has('ravine'),'ravine')
  credit('trailBells',d.peakBells||d.bellTune)
  credit('peak',d.peakCard,'crest')
  credit('cocoa',d.refuge?.cup||d.refuge?.cocoaDay,'refuge')
  credit('darts',d.darts?.match,'gameroom')
  credit('pinball',d.meteorScores?.length||d.meteorArc||d.meteorEclipse,'basement')
  credit('dusk',d.duskBest!=null||d.mailBest!=null,'basement')
  credit('railway',d.railFitted||d.nightLine||d.railPoints!=null,'basement')
  credit('bannerfolk',d.bannerfolk?.won||d.bannerfolk?.figures?.length||d.tableSlot,'gameroom')
  credit('survey',d.surveyPins||d.railBearing,'summit')
  credit('photoPuzzle',d.railTimetable||d.campStrips,'lodge')
  credit('irrigation',d.glassFlow||d.glassJoints,'glasshouse')
  credit('garden',d.glassSeed!=null||d.blooms,'glasshouse')
  credit('glass',d.pondScores||d.pondAir,'glasshouse')
 }
 return {start,panel,recover,list,total:entries.size}
})()
