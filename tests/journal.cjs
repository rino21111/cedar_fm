// Run with node --test tests/journal.cjs. No browser storage is touched.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function load(scope,...scripts){
 scope.window=scope
 vm.createContext(scope)
 for(const file of scripts){
  const path=join(__dirname,'../js',file+'.js')
  vm.runInContext(readFileSync(path,'utf8'),scope,{filename:path})
 }
 return scope
}

function book(){
 return load({
  House:{names:{bed:'Bedroom',lake:'The lake'}},
  CedarBirds:{birds:[{id:'kingfisher'}]},
  CedarFish:{fish:[{id:'rainbow',name:'Rainbow trout'}],bait:['Worm'],sizeText:String},
  Expansion:{cases:{}},CedarLibrary:{ids:['garden']},Pantry:{ids:['garlic']},
  Records:{albums:{ridge:{title:'Ridgeline'},cup:{title:'Half a Cup'},home:{custom:true}},
   collection:s=>['ridge',...Object.keys(s.discover.sleeves||{}),'home'],owned:()=>false},
  Discover:{rooms:{},keepsakes:s=>[
   {kind:'Record',id:'sleeve-home'},
   ...Object.keys(s.discover.keeps||{}).map(id=>({kind:'Souvenir',id}))
  ]}
 },'activities','collections','journal')
}

test('old receipts recover missing inventory without awarding unrelated items or dates',()=>{
 const {FieldCollections:f}=book()
 const s={room:'bed',discover:{visits:['bed','lake','bed'],keeps:{shoreAgate:false},journal:{
  days:[{id:'sleeve-cup',day:4},{id:'volume-garden',day:3},{id:'pantry-garlic',day:2}],
  notes:{'d-1':'On the sill.'}
 }}}
 f.sync(s)
 const before=JSON.stringify(s)
 f.sync(s)
 assert.equal(JSON.stringify(s),before)
 const c=f.catalog(s)
 assert.equal(c.records.length,2)
 assert.equal(c.other[0].id,'sleeve-home')
 assert.equal(c.secrets[0].id,'shoreAgate')
 assert.equal(c.secrets[0].day,undefined)
 assert.equal(s.discover.library.garden.day,3)
 assert.equal(s.discover.pantry.garlic.day,2)
 assert.equal(s.discover.journal.places.length,2)
 assert.equal(s.discover.journal.places[0].day,undefined)
 assert.equal(s.discover.journal.notes['d-1'],'On the sill.')
})

test('a pinned dive, its catch, and handwritten notes outlive both recent logs',()=>{
 const {FieldCollections:f,Journal:j}=book()
 const s={room:'lake',day:2,minute:431,elapsed:0,discover:{}}
 f.sync(s)
 const shot={id:'kingfisher-1',day:2,minute:431,hunt:true,site:'lake'}
 const birds=s.birding.sightings,fish=s.fishing.best
 birds.kingfisher={best:shot,favorite:shot,count:1}
 j.bird(s,'kingfisher',shot)
 s.minute=434
 fish.rainbow={n:1,cm:42}
 j.catchFish(s,{id:'rainbow',cm:42,bait:0,first:true,bird:'kingfisher'})
 const b=s.discover.journal
 b.notes['d-2']='He dived first.'
 birds.kingfisher.best={id:'kingfisher-2',day:8}
 birds.kingfisher.count++
 for(let i=1;i<142;i++){
  s.day=i+2
  fish.rainbow.n++
  fish.rainbow.cm++
  j.catchFish(s,{id:'rainbow',cm:fish.rainbow.cm,bait:0,pb:true})
 }
 const copy=JSON.parse(JSON.stringify(s))
 f.sync(copy)
 const log=copy.discover.journal,caught=copy.fishing.best.rainbow
 assert.equal(log.catches.length,60)
 assert.equal(log.days.length,120)
 assert.equal(log.notes['d-2'],'He dived first.')
 assert.equal(log.archive[2].day,2)
 assert.equal(copy.birding.sightings.kingfisher.favorite.id,shot.id)
 assert.equal(copy.birding.sightings.kingfisher.first.minute,431)
 assert.equal(caught.first.minute,434)
 assert.equal(caught.link.shotId,shot.id)
 assert.equal(caught.n,142)
})

test('a notice waits for a settled view, never replays, and yields to other UI',()=>{
 let now=0
 const line={style:{},textContent:'',setAttribute(){},append(text){this.textContent=text},replaceChildren(){this.textContent=''}}
 const ui={'#pocket':{hidden:true},'#flash':{},'#caption':{},'#game':{append(){}}}
 const {FieldNotices:n,UI}=load({
  UI:{$:key=>ui[key],icon:()=>'',modal:{open:false}},
  House:{names:{bed:'Bedroom',lake:'The lake',timberline:'Blue Tarn'},width:()=>960},
  Discover:{rooms:{}},document:{createElement:()=>line,addEventListener(){}},performance:{now:()=>now}
 },'notices')
 const s={room:'lake',p:{x:450,y:455},discover:{visits:['lake']}},v={t:0}
 function step(ms){now+=ms;v.t=now/1000;n.tick(s,v,false)}
 function enter(from){n.arrive(s,from);step(0)}
 enter(null);step(700);assert.equal(line.textContent,'')
 enter('trail');step(700);assert.equal(line.textContent,'')
 s.room='timberline';v.fade=.8
 enter('fork');step(700);assert.equal(line.textContent,'')
 v.fade=0;step(10);step(500);assert.equal(line.textContent,'')
 step(100);assert.equal(line.textContent,'Blue Tarn discovered')
 step(2900);assert.equal(line.textContent,'')
 s.discover.visits=[]
 s.room='lake';enter('trail');step(700);assert.equal(line.textContent,'')
 step(21000);assert.equal(line.textContent,'')
 enter('trail');UI.modal.open=true;step(10);UI.modal.open=false
 step(600);assert.equal(line.textContent,'')
 ui['#flash'].textContent='A receipt'
 enter('trail');step(600);assert.equal(line.textContent,'')
 ui['#flash'].textContent=''
 s.room='icefall';enter(null);s.discover.grottoEcho=true
 step(50);step(570);assert.equal(line.textContent,'Singing ice discovered')
 step(21000);enter(null);step(650);assert.equal(line.textContent,'')
})

test('first attempts are permanent, quiet and independent of pickups and completion',()=>{
 const {FieldActivities:a,FieldCollections:f}=book()
 const s={room:'bed',day:3,minute:575.9,discover:{visits:['bed','lake'],binoculars:true,recorder:true,camera:true}}
 f.sync(s)
 a.panel(s,'Bedroom bookshelf')
 a.start(s,'records')
 assert.equal(a.list(s).length,0)
 a.start(s,'birds')
 a.panel(s,'Line 04 starter')
 s.room='lake';s.day++;s.minute=760
 a.panel(s,'Birdwatching')
 a.panel(s,'Ascent to the observatory')
 a.panel(s,'Descent to the forest')
 a.start(s,'stones')
 const j=s.discover.journal
 assert.equal(j.days.length,0)
 assert.equal(j.activities.birds.room,'bed')
 assert.equal(j.activities.birds.minute,575)
 assert.equal(j.activities.birds.day,3)
 j.notes['a-birds']='The first call of the morning.'
 const copy=JSON.parse(JSON.stringify(s))
 f.sync(copy)
 assert.deepEqual(Array.from(a.list(copy),x=>x.id),['birds','tram','stones'])
 assert.equal(copy.discover.journal.notes['a-birds'],j.notes['a-birds'])
 assert.equal(f.totals.activities,a.total)
})

test('legacy activities require evidence and never invent a visit or first date',()=>{
 const scope=book(),{FieldActivities:a,FieldCollections:f}=scope
 scope.Pressing={desk:()=>({tracks:[{source:'field'}]})}
 const s={room:'bed',day:20,minute:540,skipBest:6,fishing:{best:{rainbow:{n:1,cm:32,grilled:1}}},
  discover:{visits:['lake'],journal:{pizzas:[{}],notes:{'d-2':'Windy'}},meteorScores:[{score:40}],
   parts:{guitar:{}},skyNotes:{},railFitted:2,peakBells:1,blooms:2,sluiceOpen:true,
   pipeRoll:true,pipePins:[1,0,4,0,16,0,8,0,2,0,4,0]}}
 f.sync(s)
 const j=s.discover.journal,entries=a.list(s)
 assert.deepEqual(Array.from(entries,e=>e.id).sort(),
  ['fishing','garden','gates','grill','guitar','pinball','pizza','railway','reel','stones','trailBells'])
 assert.equal(j.activities.grill.room,'lake')
 assert.equal(j.activities.guitar.room,undefined)
 assert.equal(j.places.length,1)
 assert.equal(j.notes['d-2'],'Windy')
 assert(entries.every(e=>e.day===undefined&&e.minute===undefined))
 const before=JSON.stringify(s)
 f.sync(s)
 assert.equal(JSON.stringify(s),before)
 a.start(s,'fishing')
 assert.equal(j.activities.fishing.day,undefined)
})
