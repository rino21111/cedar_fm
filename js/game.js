/* Cedar FM. One simulation and sound clock continue behind the close-ups. */
(() => {
'use strict'
const {$,clock,toast,modal,icon,close,indicator}=UI
const {dist,coords,nearest,route,items,names,exits,bowl}=House
// Each direct comparison link has its own save, separate from the house.
const query=new URLSearchParams(location.search)
const standardLabels={original:'Original',refined:'Refined'}
const artRooms={
 lake:{name:'beach',title:'Beach',labels:{original:'Original',balanced:'80/20',clean:'Clean',refined:'Refined'},
  p:{x:154,y:467,dir:'right'},dog:{x:91,y:473,dir:'right'}},
 bed:{name:'bedroom',labels:BedroomStyle.labels},
 kitchen:{name:'kitchen',labels:standardLabels,
  p:{x:420,y:381,dir:'right'},dog:{x:504,y:399,dir:'left'}},
 music:{name:'music',labels:standardLabels,
  p:{x:538,y:403,dir:'left'},dog:{x:451,y:420,dir:'right'}},
 deck:{name:'deck',labels:standardLabels,
  p:{x:425,y:415,dir:'right'},dog:{x:508,y:433,dir:'left'}},
 yard:{name:'yard',labels:standardLabels,
  p:{x:439,y:453,dir:'right'},dog:{x:522,y:471,dir:'left'}},
 trail:{name:'trail',labels:standardLabels,
  p:{x:596,y:418,dir:'right'},dog:{x:520,y:434,dir:'right'}},
 boathouse:{name:'boathouse',labels:standardLabels,
  p:{x:404,y:438,dir:'right'},dog:{x:327,y:450,dir:'right'}},
 spring:{name:'spring',labels:standardLabels,
  p:{x:233,y:465,dir:'right'},dog:{x:166,y:477,dir:'right'}},
 // Keep the historic room key for the tea house, including older saves.
 sauna:{name:'sauna',link:'teahouse',title:'Tea house',labels:standardLabels,
  p:{x:810,y:419,dir:'right'},dog:{x:731,y:435,dir:'right'}},
 passage:{name:'passage',labels:standardLabels,
  p:{x:400,y:439,dir:'right'},dog:{x:323,y:454,dir:'right'}},
 island:{name:'island',labels:standardLabels,
  p:{x:594,y:460,dir:'left'},dog:{x:514,y:472,dir:'left'}}
}
// Other destinations share the two standard styles. Use each room's
// own landing unless that would hide its main interaction or doorway.
const viewpoints={
 camp:[302,426],lodge:[328,394],basement:[378,332],gameroom:[257,402],
 station:[446,421],summit:[466,327],ravine:[783,373],timberline:[649,418],
 saddle:[840,370],
 crest:[623,448,'left'],refuge:[365,412,'left']
}
for(const [name,place] of Object.entries(window.Discover?.rooms||{})){
 if(artRooms[name])continue
 const [x,y,dir='right']=viewpoints[name]||place.arrival
 artRooms[name]={name,labels:standardLabels,binoculars:true,p:{x,y,dir},
  dog:{x:x+(dir==='left'?66:-66),y:y+16,dir}}
}
const trialRoom=Object.keys(artRooms).find(room=>{
 const {name,link}=artRooms[room]
 return query.has(name)||link&&query.has(link)
})
const trial=artRooms[trialRoom]?.name
const trialLink=artRooms[trialRoom]?.link||trial
const artTitle=room=>artRooms[room]?.title||names[room]
const storeKey='cedarFM.'+(trialLink||'house')+'.1'
const keysPreset={left:'a',right:'d',up:'w',down:'s',use:'e',call:'c'}
// Seated cels are anchored below the pelvis at foot level. Reapply the
// matching anchor when an older save opens on a piece of furniture.
const besideChair={x:House.beachChair.x-94,y:House.beachChair.y+19}
const seats={
 bed:{x:231,y:268,dir:'right'},window:{x:68,y:492,dir:'right'},
 kitchen:{x:85,y:444,dir:'right'},music:{x:705,y:404,dir:'left'},
 deck:{x:182,y:298,dir:'right'},deckLeft:{x:133,y:303,dir:'right'},trail:{x:687,y:343,dir:'right'},
 lake:House.beachChair,pier:{x:312,y:340,dir:'right'}
}
const start=()=>({
 room:'bed',minute:372,day:1,alarm:true,hold:false,rain:0,weather:'drift',elapsed:0,
 bedroomArt:'refined',beachArt:'refined',kitchenArt:'refined',musicArt:'refined',deckArt:'refined',yardArt:'refined',
 trailArt:'refined',boathouseArt:'refined',springArt:'refined',saunaArt:'refined',
 passageArt:'refined',islandArt:'refined',
 p:{...seats.bed,seat:'bed'},dog:{room:'bed',x:165,y:240,dir:'right',bed:true},
 duck:{room:'bed',x:492,y:354},open:{},fan:true,lamps:{bed:true,kitchen:true,music:true},
 coffee:'idle',cup:null,kettleUntil:0,birdLeft:0,jacket:false,toasting:0,toastReady:false,
 brewCount:0,keys:{...keysPreset},
 plugged:true,battery:53,bikeLight:false,boots:true,throws:0,skipBest:0,skipSet:0,fishing:{},birding:{},
 board:{},tape:{},look:{},pizza:{},discover:{originalPressings:false,starterRecords:2,pantryVersion:1},patch:null,
 recordHand:null,recordLoaded:null,source:'desk',volume:.75,ambience:.84,music:.82,fx:.74,muted:false,mono:false,slow:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,captions:false
})
function readSave(){
 for(const key of [storeKey,storeKey+'.prev']){
  try{
   const data=JSON.parse(localStorage.getItem(key))
   // Before validating room names, return walkers on the retired descent
   // to the lookout above it. Keep the last ascent lantern and journal.
   const stop={fork:'timberline',highwire:'saddle',icefall:'saddle',crag:'crest'}[data?.room]
   const landing=stop&&window.Discover?.rooms[stop]?.arrival
   if(landing&&Number.isFinite(data.p?.x)&&data.dog){
    const [x,y,dir]=landing
    data.room=stop
    Object.assign(data.p,{x,y,dir,seat:null})
    Object.assign(data.dog,{room:stop,x:x-44,y:y+6,dir})
   }
   if(data&&names[data.room]&&Number.isFinite(data.p?.x)&&data.dog){
    if(data.source==='vinyl'&&!('recordLoaded' in data))data.recordLoaded='cup'
    ;(data.discover??={}).originalPressings??=true
    delete data.watered
    // Saves from the six-record edition keep their original collection.
    data.discover.starterRecords??=6
    // A pot already on the old counter can still be collected once.
    if(data.coffee==='brew')data.coffee='ready'
    delete data.brewLeft
    // Refresh old automatic captions only. Handwritten journal notes are separate.
    for(const entry of data.discover.journal?.days||[]){
     if(entry.id==='mailBookmark')entry.note='I set a postcard by the window.'
     if(typeof entry.id==='string'&&entry.id.startsWith('bound-')&&entry.note)entry.note=entry.note.split(' A new woodcut for ')[0]
    }
    // The first bedroom trial stored a boolean before named styles.
    delete data.bedroomHybrid
    // Older control maps may predate the quick actions. Keep the
    // player's custom bindings and fill only missing or invalid keys.
    const defaults=start()
    for(const key of Object.keys(defaults.keys)){
     const binding=data.keys?.[key]
     if(typeof binding==='string'&&binding)defaults.keys[key]=binding
    }
    return {...defaults,...data,keys:defaults.keys}
   }
  }catch{}
 }
 // A recovery link opened in a different browser must never install a
 // fresh game over a missing or temporarily inaccessible adventure.
 if(CedarStart.returning)CedarStart.fail('No saved game found here. Open this link in the browser you used to play.')
 const fresh=start()
 // Keep the bedroom wake-up. Other comparisons begin in steady morning light.
 if(trial&&trialRoom!=='bed'){
  const {p,dog}=artRooms[trialRoom]
  Object.assign(fresh,{room:trialRoom,minute:566,alarm:false,hold:true,weather:'clear',
   p:{...p},dog:{room:trialRoom,...dog}})
  // The trial starts inside. Leave the door usable for the return trip.
  if(trialRoom==='boathouse')fresh.discover.boatOpen=true
  if(trialRoom==='spring'||trialRoom==='sauna')fresh.discover.spring=true
  if(trialRoom==='island')Object.assign(fresh.discover,{boatKey:true,boatOpen:true})
  // The branch comparisons are independent starting points. Keep
  // prerequisites for returning home out of the regular house save.
  if(artRooms[trialRoom].binoculars)fresh.discover.binoculars=true
  if(trialRoom==='camp'||trialRoom==='lodge'){
   Object.assign(fresh.discover,{boatKey:true,boatOpen:true,sunKey:true})
   if(trialRoom==='lodge')fresh.discover.hallOpen=true
  }
  if(trialRoom==='basement'||trialRoom==='gameroom')fresh.discover.basement=true
  if(trialRoom==='meadow')fresh.discover.bellPath=true
  if(['halt','carriage','glasshouse'].includes(trialRoom)){
   fresh.discover.nightLine=true
   if(trialRoom!=='halt')fresh.minute=1190
  }
  if(trialRoom==='passage'){
   // Two dry nights expose the west steps. Leave the valves unsolved.
   fresh.day=3
   Object.assign(fresh.discover,{westPin:true,westOpen:true})
  }
 }
 return fresh
}
const s=readSave()
s.artTrial=!!trial
// Only art comparisons start clear. Retire old locks and their saved rain,
// but keep a pressure adjustment made with the glass earlier today.
if(s.weather!=='drift'&&!(trial&&s.weather==='clear')&&!ValleyDay.setPressure(s,s.weather)){
 s.weather='drift'
 s.rain=ValleyDay.at(s).rain
}
// Only the sprite frames change. Keep movement, stride and sound on
// the original clock, including when switching mid-step.
const walkLabels=['','Original','2× frames']
s.gait=s.gait===1&&!s.beachWalk?1:2
delete s.beachWalk
delete s.beachGait
const chooseWalk=!CedarStart.returning&&trial&&query.has('gait')
if(chooseWalk){
 s.gait=query.get('gait')==='1'?1:2
 query.delete('gait')
}
for(const {name,labels} of Object.values(artRooms)){
 if(name!=='bedroom'&&!Object.keys(labels).includes(s[name+'Art']))s[name+'Art']='refined'
}
// Only the index's existing room interactions can be requested. A bare
// room link (also used for refresh) resumes the trial exactly where it was.
const closeups={
 lake:['stone','fishing','grill'],camp:['boardAgain'],island:['pondYacht'],
 basement:['modelRail','meteorLake','cabinetTV'],kitchen:['board','brew'],
 music:['guitar','turntable','patch','stereo'],deck:['pizza'],sauna:['teaKettle'],
 meadow:['binoculars']
}
const initialArt=trial&&(query.get(trialLink)??query.get(trial))
const chooseArt=!CedarStart.returning&&trial&&Object.hasOwn(artRooms[trialRoom].labels,initialArt)
let activity
if(chooseArt){
 // An explicit destination may follow a walk into a different room.
 // Move both walkers back, keeping the trial's inventory and discoveries.
 if(s.room!==trialRoom){
  const {p,dog}=trialRoom==='bed'?start():artRooms[trialRoom]
  s.room=trialRoom
  s.alarm=trialRoom==='bed'
  s.p={...p};s.dog={room:trialRoom,...dog}
  delete s.discover.anchored
 }
 activity=query.get('activity')
 s[trial+'Art']=initialArt
 if(activity)query.delete('activity')
}
if(chooseArt||chooseWalk){
 query.delete(trial)
 if(trialLink!==trial)query.delete(trialLink)
 history.replaceState(history.state,'','?'+trialLink+(query.size?'&'+query:'')+location.hash)
}
const p=s.p,d=s.dog
function placeAtHome(){
 Object.assign(p,{...House.homecoming.p,seat:null})
 Object.assign(d,{...House.homecoming.dog,room:'bed',bed:false,couch:false})
}
if(CedarStart.returning&&!CedarStart.failed){
 // Move before loading any scene assets or invoking its entry hooks.
 // This is the same visit, without sleeping or advancing the day.
 s.room='bed';s.alarm=false
 placeAtHome()
}
// The bedroom is a picture window. Discard the old slider state on load.
delete s.open.bed
if(s.cup&&!['bed','kitchen','deck','music','hand'].includes(s.cup))s.cup='kitchen'
const roomWidth=()=>House.width(s.room)
// Earlier saves held only three switches. Keep the room and guitar intact.
const rackSlots=Array.from({length:3},(_,i)=>s.patch?.slots?.[i]?RackPatches.restore(s.patch.slots[i]):null)
s.patch={...RackPatches.restore(s.patch),slots:rackSlots,chord:s.patch?.chord||0}
CedarBeat.bind(s)
CedarLoops.bind(s,save,updateMix)
// An old save may still have both companions beside the western stairs.
if(p.seat==='lake'&&p.x<250&&d.room==='lake'&&d.x<250)Object.assign(d,{...besideChair,dir:'right'})
if(p.seat&&seats[p.seat])Object.assign(p,seats[p.seat])
// Older saves could put either walker in the former wall recess.
if(p.seat==='resting'&&s.room!=='deck'&&!window.Discover?.rooms[s.room])p.seat=null
House.saxStand(!!s.discover.instruments?.sax)
if(!p.seat)Object.assign(p,nearest(s.room,p.x,p.y))
if(!d.bed&&!d.couch)Object.assign(d,nearest(d.room,d.x,d.y))
if(s.duck.room==='air')s.duck.room=s.room
if(s.duck.room==='dog')s.duck={room:d.room,x:d.x,y:d.y+6}
const fx={heart:0,water:0},v={p,dog:d,player:{},pet:{},t:0,dt:0,time:0,fade:0,fx}
const stage=$('#stage'),canvas=stage.querySelector('canvas')
const held=new Set()
let opened=false,ready=false,busy=false,target=null,travel=[],dogRoute=[],tap=null
let pendingEntry=false,displayLost=false,displayTimer
let lastWalk=0,stride=0,jog=0,motion='stand',motionTo=0,dogMove=0,dogTime=0,dogMood='sit',moodEnd=0,dogDelay=1.2
let toyOffered=-1,following=false,lastTrot=-2
let nextDog=6,fetching=false,rejoin=d.room===s.room?0:1.3,followAt=0,alarmPlaying=false,saveDelta=0,soundDelta=0,captionTimer,storageFail=false
let arrival=null
const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),point=(x,y)=>({x,y})
const runTimer=(fn,ms)=>setTimeout(fn,ms)
function save(){
 if(!ready||pendingEntry||displayLost)return false
 saveDelta=0
 try{
  const old=localStorage.getItem(storeKey)
  if(old&&old[0]==='{')localStorage.setItem(storeKey+'.prev',old)
  localStorage.setItem(storeKey,JSON.stringify(Spools.saveState(s)))
  return true
 }catch{
  // A thumbnail may be recomputed. Keep the adventure even at quota.
  try{Journal.freeCache();localStorage.setItem(storeKey,JSON.stringify(Spools.saveState(s)));return true}catch{}
  if(!storageFail){storageFail=true;toast('This browser can only keep this visit open for now.')}
  return false
 }
}
function updateMix(){
 const {room,minute,rain,source,patch,muted,volume,ambience,fx,music,mono,fan}=s
 Sound.update({caption,room,day:s.day,elapsed:s.elapsed,birding:s.birding,
  lineProgress:s.discover.lineProgress,nightLine:!!s.discover.nightLine,returnTrain:!!s.discover.returnTrain,glassFlow:!!s.discover.glassFlow,
  napX:d.room===room&&v.pet.pose==='sleep'?d.x:null,air:ValleyDay.at(s),fernOpen:!!s.discover.fernOpen,fernHeat:TeaLife.heat(s),broadcast:s.discover.broadcast,dock:room==='lake'&&p.y<390||room==='station'||room==='halt'||room==='boathouse',dogDock:room==='lake'&&d.y<390||room==='station'||room==='halt'||room==='boathouse',charging:s.plugged&&s.battery<100,recordLoaded:s.recordLoaded,minute,x:p.x,y:p.y,rain,source,patch,muted,volume,ambience,fx,music,mono,fan,open:!!s.open[room],clock:!!window.Clockwork?.going(s),paused:document.hidden})
 soundDelta=0
}
const labels={fridgeOpen:'The fridge opens',fridgeClose:'A soft thunk',appleBite:'An apple crunches',iceBite:'A bite of ice cream',thunder:'Thunder rolls across the valley',kindle:'A match strikes',splitWood:'Wood crackles',tearDough:'The dough tears',campBell:'The camp bell rings',chargeIn:'The charger clicks in',chargeOut:'The cable comes free',bikeBell:'A bicycle bell rings',seaplane:'A floatplane passes overhead',splash:'A splash',swim:'Paws paddling',shake:'A shower of droplets',shutter:'Shutter clicks',bell:'The oven bell rings',wheel:'Crust crackles',peel:'The peel slides over stone',yip:'A little yip',train:'Distant train',pop:'Toast pops up',crunch:'Toast crunches',biscuit:'The pup crunches a treat',clack:'Wooden discs clack',pet:'A soft huff',door:'Latch clicks',alarm:'Two gentle notes',cuckoo:'Cuckoo',paw:'Little paws on the floor',tag:'Dog tag jingles',duck:'The plush duck squeaks',chime:'Wind chimes ring',whistle:'A soft whistle',slider:'Glass slides open',kettle:'Kettle whistles',bird:'Birds call',eagle:'A thin, falling whistle',ptarmigan:'Low clucks among the rocks',nutcracker:'A nasal kraa',rosyfinch:'A rattling chirp',raven:'A deep croak',harlequin:'A squeak over the current',bufflehead:'A low chatter',tanager:'Bright phrases',bluebird:'A falling whistle',pileated:'Drumming on wood',brew:'Coffee drips',mug:'Cup touches wood',sip:'A sip',water:'Water splashes',plug:'Cable clicks into place',leash:'Leash jingles',disc:'Wood brushes wood',drop:'A hollow thunk',peg:'A peg ticks',tape:'Tape clicks'}
function caption(text){
 if(!s.captions||!text)return
 clearTimeout(captionTimer);$('#caption').textContent=text
 captionTimer=runTimer(()=>{$('#caption').textContent=''},1850)
}
function sound(name,amount=1,pan=0){
 Sound.fx(name,amount,pan);if(!['paw','disc','peg','swim'].includes(name))caption(labels[name])
}
function unlock(){
 if(!ready)return
 if(opened&&Sound.ctx?.state==='running')return
 updateMix();Sound.start();opened=true
 if(s.alarm&&!alarmPlaying){
  alarmPlaying=true
  if(s.discover.recorder&&Tape.status().alarm)Tape.alarm()
  else sound('alarm',.28)
 }
}
// A mouse can start sound as it goes down. On an iPhone or iPad every browser
// waits for the finger to lift, so ask again on the way up.
for(const type of ['pointerdown','pointerup','touchend','click'])document.addEventListener(type,unlock,{capture:true})
function stopAlarm(){
 if(!s.alarm)return
 s.alarm=false
 if(alarmPlaying)Tape.silence()
 alarmPlaying=false
}
function interrupt(){
 if(v.dance){
  v.dance=null
  dogRoute=[]
  dogMood='happy';moodEnd=v.t+1.25;nextDog=v.t+6
 }
 travel=[];target=null
}
function resetInput(){
 if(tap?.linen)Linen.release(s,false)
 held.clear();tap=null;jog=0;interrupt()
 window.Discover?.rooms?.[s.room]?.resetInput?.()
}
let deepFishing=false
UI.onclose=()=>{
 Spools.closing()
 CedarBeat.buffer()
 pullBack();save();updateMix();resetInput()
 if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 if(deepFishing){
  deepFishing=false
  queueMicrotask(()=>{if(!modal.open&&s.discover.anchored)Voyage.open(s,field,'deep')})
 }
}
function dialog(label,kind,fn,size='',type='panel'){
 CedarBeat.buffer()
 resetInput()
 UI.show(label,kind,fn,size,type)
}
function panel(label,kind,html,handlers={},size='small',setup){
 dialog(label,kind,host=>{
  const container=document.createElement('div');container.className='h-panel';container.innerHTML=html
  host.append(container)
  container.onclick=e=>{
   const b=e.target.closest('[data-do]');if(!b)return
   sound('click',.42);handlers[b.dataset.do]?.(b)
  }
  return setup?.(container)
 },size)
}
function northernLights(){
 return Aurora.active(s,s.minute>=1110||s.minute<325)
}
function api(overrides={}){
 return {state:s,playHere,inspect:inspectInstrument,journal:(section,id)=>Journal.open(s,field,section,id),fx:sound,react,save:()=>{const ok=save();updateMix();return ok},toast,bindTap,note:(n,vel,k)=>{Sound.note(n,vel,k);if(n===62||n===50)react('note')},phase:Sound.phase,close,sky:()=>({room:s.room,sceneTime:v.t,day:s.day,weather:s.weather,artTrial:s.artTrial,discover:{sluiceOpen:s.discover.sluiceOpen},calm:s.calm,elapsed:s.elapsed,ambience:s.ambience,fx:s.fx,minute:s.minute,rain:s.rain,muted:s.muted||!s.music||!s.volume}),turntable:from=>device('turntable',from),synth:()=>device('patch'),reduced:s.calm,...overrides}
}
// Room interactions use the same travel graph, input reset, audio and save
// path as the house. Close-ups never need a second player or a local save.
const field=api({
 serveCoffee(result,where='cup'){
  const d=s.discover
  if(where==='flask'){
   d.flaskDay=s.day;d.flask=s.elapsed+740;d.flaskName=result.name
  }else{
   if(s.cup||s.recordHand||s.duck.room==='hand'){
    toast(s.cup&&s.cup!=='hand'?'My mug is in the '+names[s.cup].toLowerCase()+'.':'My hands are full.')
    return false
   }
   s.cup='hand';s.sips=0;d.brewName=result.name;PotteryHome.pour(s)
  }
  s.brewCount++
  const top=result.score>(d.bestBrew||0)
  if(top||!d.lastBrew){
   d.bestBrew=result.score
   Journal.remember(s,'brew-'+s.brewCount,'I brewed '+result.name+' by hand. '+(result.score/10).toFixed(1)+' / 10.')
  }
  d.lastBrew={day:s.day,name:result.name,score:result.score}
  sound('mug');holdAction()
  queueMicrotask(close)
  if(where==='flask')toast('I filled the flask on the deck.')
  return true
 },
 canThrow(){return !fetching&&s.cup!=='hand'&&s.duck.room!=='hand'&&!s.recordHand},
 page:(title,draw,type)=>{
  if(!modal.open)resetInput()
  UI.page(title,'journal',draw,type)
  if(type==='birding')FieldActivities.start(s,'birds')
 },
 // The room is still the instrument selector while a part plays.
 // Use the usual walking path and only expose items actually present.
 walkPlaying(e,drag){
  if(!window.RoomMusic?.carrying()||busy||!ready)return
  const pt=at(e)
  looking=false
  if(!drag){
   const door=hit(pt.x,pt.y)
   if(door&&playingDoors.has(door.id)){request(door);return}
   // On a phone the strings can cover the lower half of a doormat.
   const passage=exitAt(pt,true)
   if(passage){request(passage);return}
  }
  walkTo(pt)
 },
 instrumentAt(e){
  const {x,y}=at(e)
  const kinds={guitar:'guitar',patch:'keys','found-beat':'beat','found-sax':'sax',upright:'piano',flowWheel:'organ'}
  const o=items(s).find(o=>kinds[o.id]&&x>=o.l&&x<=o.l+o.w&&y>=o.t&&y<=o.t+o.h)
  if(o)return {kind:kinds[o.id],id:o.id}
 },
 perform(k){
  if(k==='patch'||k==='guitar')device(k)
  else use(byId('found-'+k))
 },
 caption,art:name=>Scene.art(name),device,stand,hold:holdAction,skyMenu:sky,sip,
 tableBite(kind,finish,slice){
  if(eating())return false
  fx.supper=kind
  fx.slice=slice
  holdAction('supper',1.45)
  atContact(.61,()=>{
   finish()
   const fish=kind==='fish'
   Sound.fx(fish?'iceBite':'crunch',fish?.43:.62)
   caption(fish?'A forkful of fish':'Crust crunches')
   react('food')
  })
  return true
 },
 through(room,x,y,dir){if(!busy)change(room,'edge',[x,y,dir])},
 go(room,x,y,dir){
  if(busy)return
  if(!window.RoomMusic?.carrying())close()
  change(room,'discovery',Number.isFinite(x)?[x,y,dir||'up']:undefined)
 },
 // Step off the gondola. The ride stays on screen, dark, until he can.
 land(room,x,y,dir){
  if(busy)return false
  change(room,'discovery',Number.isFinite(x)?[x,y,dir||'down']:undefined)
  return true
 },
 prepare(room){
  window.MountainArrival?.ahead(s,room)
  if(!Discover.rooms[room]?.climb)loadRoom(room).catch(()=>{})
 },
 show(title,fn){
  const fromRoom=!modal.open
  dialog(title,'sun',fn,'','discover')
  if(fromRoom)focusView()
  FieldActivities.panel(s,title)
 },
 sit(x,y,dir='down'){
  interrupt()
  Object.assign(p,{x,y,dir,seat:'resting'})
  motionTo=0;lastWalk=v.t;sound('cloth',.42)
 },
 act(id,props){held.clear();const o=byId(id);if(o)request({...o,...props})},
 // A scent can briefly take priority over ordinary following. It never
 // takes the lead away from a whistle, fetch or the player's hand.
 scent(x,y){
  if(fetching||p.seat||d.room!==s.room||modal.open||target?.id==='pet'||
     v.t<fx.heart||v.t<fx.called||v.t<motionTo&&motion==='pet')return false
  following=false
  fx.scent=followAt=v.t+.08;nextDog=v.t+5
  if(x!=null)dogDestination(x,y)
  return true
 },
 dog(x,y){
  if(fetching)return
  if(d.room!==s.room)enterDog()
  dogDestination(x,y)
  moodEnd=v.t+3;nextDog=v.t+7
 }
})
Object.defineProperty(field,'reduced',{get:()=>s.calm})
// A previously opened menu, recordings and sightings are independent
// of the physical pickups. Keep those collections intact on older saves.
// Restoring recordings must never hold the first frame hostage to
// a blocked IndexedDB request. The recorder locks itself until ready.
const tapeShelf=Tape.init(s.tape,api()).catch(error=>console.warn('Cassette shelf',error))
window.CedarSounds?.bind(s,tapeShelf)
const shore=Shore.setup(s,v,{sound,toast,save,holdAction,interrupt,returnDog(){
 dogMood='happy';moodEnd=v.t+2;nextDog=v.t+9;dogRoute=[];fx.heart=v.t+1.4
}})
const onShore=()=>s.room==='lake'||s.room==='island'
// Optical push-in from the object on the floor plan. The close view takes
// over during the last part of the move, so the hardware is immediately live.
let viewMotion,reveal
let used=null
function approach(){
 if(!used||used.room!==s.room||v.t-used.t>1||used.o.l==null)return null
 const b=modal.getBoundingClientRect()
 if(b.width<window.innerWidth*.9||b.height<window.innerHeight*.75)return null
 const {l,t,w,h}=used.o
 return [l+w/2,t+h/2-(Discover.rooms[s.room]?.viewY?.(s,v)||0),limit(Math.min(700/w,400/h),1.7,4.6)]
}
function focusView(which){
 const center={
  bikestand:[286,178,4.3],sportkite:[859,348,4],
  paperfold:s.room==='deck'?[165,190,4.5]:[200,415,4.5],
  stones:[400,406,3.95],grill:[825,385,5.25],fishing:[278,224,4.3],birding:[784,267,5.2],pizza:[831,231,5.25],turntable:[739,174,6],patch:[219,178,5.6],guitar:[276,431,6.6],board:[747,385,5.1]}[which]
 if(s.calm||!canvas.animate)return
 // Everything else moves in on the object that was just used. Small
 // cards open over the room and leave the camera where it is.
 const place=center||approach()
 if(!place)return
 Scene.unfold(s,v)
 const [x,y,z]=place,rect=canvas.getBoundingClientRect()
 const sx=x*rect.width/roomWidth(),sy=y*rect.height/540
 const scale=Math.min(z,window.innerWidth/(.18*rect.width*960/roomWidth()))
 // Stop at the walls. Something by the edge of a room ends up off center
 // rather than pulling in the empty page beside the picture.
 const hold=(at,size,view)=>size<view?(view-size)/2:limit(at,view-size,0)
 const dx=hold(window.innerWidth/2-sx*scale,rect.width*scale,window.innerWidth)-rect.left
 const dy=hold(window.innerHeight/2-sy*scale,rect.height*scale,window.innerHeight)-rect.top
 const focus='translate('+dx+'px,'+dy+'px) scale('+scale+')'
 canvas.style.transformOrigin='0 0'
 const motion=[{transform:'none'},{transform:focus}]
 const start={duration:480,easing:'cubic-bezier(.53,0,.21,1)',fill:'forwards'}
 modal.classList.add('push')
 game.classList.add('zooming')
 viewMotion?.cancel()
 viewMotion=canvas.animate(motion,start)
 reveal=modal.animate([{opacity:0,offset:0},{opacity:0,offset:.30},{opacity:1,offset:.9},{opacity:1}],{duration:480})
}
function pullBack(){
 if(!viewMotion)return
 const transform=getComputedStyle(canvas).transform
 reveal?.cancel();viewMotion.cancel();viewMotion=null
 modal.classList.remove('push')
 game.classList.remove('zooming')
 if(!s.calm)UI.settled(canvas.animate([{transform},{transform:'none'}],{duration:300,easing:'cubic-bezier(.17,.74,.31,1)'}))
}
// Ordinary visits start at playing distance. Four-track punch-ins and
// the patch book still enter the exact controls they asked for.
function playHere(kind,move){
 const title=RoomMusic.titles[kind]
 if(!title||Spools.recording)return
 RoomMusic.swap(kind,()=>{
  if(kind==='keys')s.source='desk'
  if((kind==='guitar'||kind==='sax')&&!RoomMusic.switching)p.dir='down'
  if(kind==='beat'&&s.room==='music'){
   if(p.seat!=='music')sit('seat')
  }else if(kind==='beat'||kind==='keys')p.dir='up'
  motionTo=0
  looking=false
  updateMix()
  dialog(title,'note',host=>RoomMusic.open(host,kind,s,field,move),'playing-here','discover')
  FieldActivities.start(s,kind==='keys'?'patch':kind)
 })
}
function inspectInstrument(kind){
 RoomMusic.swap(kind,()=>{
  if(kind==='keys'||kind==='guitar')device(kind==='keys'?'patch':kind)
  else if(kind==='piano')CampPiano.inspect(s,field)
  else if(kind==='organ')WaterOrgan.inspect(s,field)
  else CedarSession.inspect(kind,s,field)
 })
}
function device(which,spot){
 // Check the inventory here too. The clock, wildlife and photo album
 // can all open a device without going through the action row.
 if(which==='tape'&&!s.discover.recorder)return
 if((which==='look'||which==='birding')&&!s.discover.binoculars)return
 const spec={
  stones:['Skipping stones','skip',window.openSkipping,s],
  fishing:['Lake fishing','sun',window.openFishing,s.fishing],birding:['Birdwatching','sun',window.openBirding,s.birding],
  grill:['Shore grill','sun',window.openGrill,s.fishing],
  bikestand:['Bicycle repair','sun',window.BikeStand?.open,s],
  sportkite:['Stunt kite','sun',window.SportKite?.open,s],
  paperfold:['Paper airplanes','sun',window.PaperFold?.open,s],
  pancakes:['Pancakes','sun',window.Pancakes?.open,s],
  pizza:['Pizza oven','sun',openPizza,s.pizza],
  board:['Crokinole','sun',openBoard,s.board],patch:['Modular synth','note',openSynth,s.patch],
  guitar:['Parlor guitar','note',openGuitar,s.patch],look:['Binoculars','sun',openLook,s.look],
  records:['Record library','note',window.openRecords,s],turntable:['Turntable','note',window.openTurntable,s],
  tape:['Cassette recorder','tape',Tape.open,s.tape],stereo:['Stereo receiver','on',window.openStereo,s]
 }[which]
 if(!spec||!spec[2])return
 if(which==='patch')s.source='desk'
 if(which==='tape')stopAlarm()
 if(which==='board'&&!fetching){
  if(d.room!==s.room)enterDog()
  dogDestination(742,315)
  fx.tableVisit=true
 }
 updateMix()
 const fromRoom=!modal.open
 // Walk the real shoreline between the rod and the grill. The player
 // can interrupt this trip and return to their saved catch later.
 function walkOver(id){
  close()
  if(s.room===(id==='rideBike'?'yard':'lake'))request(byId(id))
 }
 const actions={}
 if(which==='fishing'){
  deepFishing=spot==='deep'
  actions.toGrill=()=>walkOver('grill')
 }
 if(which==='grill'){
  actions.toRod=()=>walkOver('fishing')
  actions.toChair=fish=>{
   close()
   if(s.room==='lake')request({...byId('seat'),x:House.beachChair.x-7,plate:fish})
  }
 }
 if(which==='bikestand')actions.ride=()=>walkOver('rideBike')
 if(which==='paperfold'){
  // The first throw can come straight from bed on day one. Load the
  // furnished room, including its shared sheets, before the test flight.
  actions.loadDeck=()=>loadRoom('deck')
  actions.loadDeck()
 }
 if(which==='pancakes')actions.toTable=()=>{
  close()
  if(s.room==='kitchen')request(byId('stack'))
 }
 if(which==='pizza')actions.toTable=slice=>{
  close()
  const dish=byId('pizzaSlice')
  if(s.room==='deck'&&dish)request({...dish,slice})
 }
 if(which==='look')actions.lights=northernLights
 if(which==='guitar')actions.relay=s.look
 dialog(spec[0],spec[1],host=>spec[2](host,spec[3],api(actions),spot),'',which)
 FieldActivities.start(s,which==='look'||which==='birding'?'birds':which)
 if(fromRoom&&spot!=='deep'&&(which!=='birding'||s.room==='trail'))focusView(which)
}
const button=(id,label,state,attr='')=>'<button type="button" data-do="'+id+'" '+(state==null?'':'aria-pressed="'+state+'" ') +attr+'>'+label+'</button>'
const row=(...xs)=>'<div class="h-line">'+xs.join('')+'</div>'
const head=t=>'<h3 class="h-eyebrow">'+t+'</h3>'
const block=(a,b)=>'<section>'+head(a)+b+'</section>'
const escapeHTML=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function skyIcon(){
 if(AlpineAir.here(s.room)&&AlpineAir.forecast(s).snowy)return 'snow'
 const air=ValleyDay.at(s)
 if(air.storm>.35)return 'storm'
 if(air.rain>.34)return 'rain'
 if(air.fog>.32)return 'mist'
 return s.minute<325||s.minute>=1110?'moon':'sun'
}
function skip(m,nap=false){
 Scene.unfold(s,v)
 close();s.minute=m;stopAlarm()
 if(nap){
  ValleyDay.nextDay(s);s.fan=true;s.birdLeft=0;s.jacket=false
  s.rain=ValleyDay.at(s).rain
  change('bed','wake')
 }else{
  s.rain=ValleyDay.at(s).rain
  sound('cloth')
 }
 save()
}
function sky(){
 const skyDay=s.minute<325||s.minute>=1110?3:s.minute<510?0:s.minute<830?1:2
 const labels=['Dawn','Morning','Afternoon','Evening'],times=[372,640,910,1160],handlers={}
 const buttons=times.map((m,i)=>{handlers[i]=()=>skip(m);return button(i,labels[i],skyDay===i)})
 const outlook=()=>{
  if(AlpineAir.here(s.room)){
   const f=AlpineAir.forecast(s),tom=AlpineAir.forecast(s,1)
   const temp=n=>String(Math.round(n)).replace('-','−')+'°C'
   const name=s.room==='refuge'?'Outside the refuge':names[s.room]
   return '<strong>'+name+' · '+temp(f.temp)+'</strong><span>'+f.title+'</span>'+
    '<span>Low '+temp(f.low)+' · High '+temp(f.high)+'</span><span>Tomorrow · '+temp(tom.high)+'</span>'
  }
  const now=ValleyDay.forecast(s),tom=ValleyDay.forecast(s,1)
  return '<strong>'+now.title+' · '+now.low+'–'+now.high+'°C</strong><span>'+now.sky+'</span>'+
   '<span>'+ValleyDay.gauge(s)+'</span><span>Tomorrow · '+tom.title+' · '+tom.high+'°</span>'
 }
 function refresh(){
  const brief=$('#host .wx-brief')
  brief.innerHTML=outlook();brief.dataset.day=s.day
  $('#host .clock-face small').textContent='Day '+s.day
  indicator($('#host .clock-face i'),skyIcon())
  const hold=$('#host [data-do="hold"]')
  hold.setAttribute('aria-pressed',s.hold);hold.textContent=s.hold?'Resume time':'Hold time'
  save()
 }
 handlers.hold=()=>{s.hold=!s.hold;refresh()}
 handlers.sleep=()=>skip(372,true);handlers.finish=close
 panel('Time & weather','sun','<section class="clock-face">'+icon(skyIcon())+'<span id="bigtime">'+clock(s.minute)+'</span><small>Day '+s.day+'</small></section>'+
  block('Rest until',row(...buttons)+'<div class="h-row">'+button('hold',s.hold?'Resume time':'Hold time',s.hold)+button('sleep','Sleep until dawn')+'</div>')+
  block('Forecast','<div class="wx-brief">'+outlook()+'</div>')+
  (s.discover.recorder?block('Wake up to','<div class="h-row"><span class="h-alarm">'+escapeHTML(Tape.status().alarm||'Soft chime')+'</span>'+button('tape','Choose tape')+'</div>'):''),{...handlers,tape:()=>device('tape')},'small',container=>{
   const brief=container.querySelector('.wx-brief')
   brief.dataset.day=s.day
   return {clockTick(){
    if(+brief.dataset.day!==s.day)refresh()
    else indicator(container.querySelector('.clock-face i'),skyIcon())
   }}
  })
}
// The controls panel covers input only. The rooms are discovered on foot.
function controls(){
 const keys=[s.keys.up,s.keys.left,s.keys.down,s.keys.right].join('').toUpperCase()
 // A touch screen has no keys, so its card names only taps and drags.
 const touch=matchMedia('(pointer:coarse)').matches,or=(tap,type)=>touch?tap:type
 // A room with several things to try gets a line for each of them.
 const here={
  bed:[['Shelf','Fold a paper airplane on the low shelf by the cushion.'],['Curtain','Drag it across the window.'],
   ['Art','Compare styles in Settings'+(touch||!trial||Object.values(s.keys).includes('h')?'.':' or press H.')]],
  music:[['Guitar','Tap the floor '+or('','or use the arrows ')+'to walk while you play.'],
   ...(s.discover.instruments?.sax?[['Sax','You can walk while you play this too.'+or('',' Shift with the arrows changes breath or bends a note.')]]:[]),
   ['Records','Choose one from the shelf to the right of the turntable, then tap the platter. The paper tabs open liner notes.'],
   ['Needle','Drag it to another part of the side, or turn the record by hand to scratch it.'],
   ['Lathe','Cut a record from a recording and a photo you developed downstairs.'],
   ['Four-track','Mix several parts together.']],
  kitchen:[['Stove','Tap it to make pancakes.'],['Coffee','Use the cone by the toaster for pour-over.'],
   ['Tea','Once you mark a favorite, make it in the copper kettle beside the coffee dripper.'],
   ['Fridge','The freezer holds ice cream. Open the lower door for an apple.'],
   ['Basil','Pick some at the window for the pizza oven.'],
   ['Newspaper','Drag between squares'+or('.',' or use the arrows. Backspace retraces a step. Page Up and Page Down turn the page.')]],
  deck:[...(window.PaperFold?.latest(s)?[['Plane','Tap it on the rail above the chair to fly it again.']]:[]),
   ['Chimes','Tap them from left to right'+or('',' or use 1–5')+'.'],['Table','Tap a plate to eat or the flask to pour coffee.']],
  passage:or('Turn the red wheels to bring the water to the brass marks. Then sound the pipes.','Turn the red wheels or press 1–4. Z undoes a turn. Space tests the pipes.'),
  glasshouse:or('Choose a flower, then tap the pond to drop a pebble.','Choose a flower with 1–3. Aim with the arrows, hold Shift for finer steps and press Space to drop a pebble.'),
  spring:or('Tap the rope. Tap again to let go. Tap the water to swim.','Tap the rope. Release with a tap or Space. Swim with a tap or the arrows. R takes you back to the rope.'),
  sauna:[['Pottery','The wheel and kiln are on the left.'],['Tea','The kettle is on the right. The book on the rug keeps your recipes.'],
   ['Cup','Tap it '+or('','or press V ')+'for a sip.'],['Window','Tap it to slide it open.']],
  shed:[['Bicycle','Tap a sign to ride to that stop. Hold left or right to pedal, then coast or '+or('hold Brake. Tap a building to park.','brake with Space. Use Enter to park.')],
   ['Handcar',or('Alternate left and right around the inspection loop.','Alternate the arrows around the inspection loop and brake with Space.')]],
  halt:'The bicycle is to the left. Tap a sign to ride there or '+or('hold left or right to pedal. Tap a building to park.','pedal with the arrows. Use Enter near a stop to park.'),
  meadow:[['Kite','The two-line kite is in the grass beyond the honey stand.'],['Bicycle','Tap a sign to ride.'+or('',' B rings the bell.')],
   ['Swing','Tap the seat '+or('','or press Space ')+'to push.'],['Flowers','Pick them beside the path.']],
  ski:[['Jump',or('Tap anywhere.','Press Space, Enter, Up or ▲, or the mouse button.')],
   ['Flip','Keep holding, or '+or('tap','press')+' again in the air. Landing one makes the skis run faster.'],
   ['Ice',or('Tap','Press')+' as he lands to skip.'],['Rope',or('Tap','Press')+' to leap off.'],
   ['Score','Link things together before the bar runs out and they multiply.'],['Home','Ends the run.']],
  station:[['Climb','The PEAK sign starts it or takes you back to your last stop.'],['Gondola','It runs to anywhere you have been.'],
   ...(s.discover.ski?.runs?[['Skis','They take you back up for another run.']]:[]),
   ['Starter',or('Tap the switches, then pull it down.','Use 1–4 for the switches and Enter to start.')],
   ['Line bell',or('Tap the key for a dot and hold it for a dash.','Key dots and dashes. Enter ends a letter and S stamps your call.')]],
  lanternwood:'Run left or right. Hold '+or('','Space, Up or ')+'▲ to jump and catch the edge. Keep holding to pull up. On a thin crack, move along it and jump again. Catch the rope the same way, then jump as you swing up.',
  weepingstair:'Hold '+or('','Space, Up or ')+'▲ to jump and reach. Move along a crack and jump again to push off. On a rope, jump on the upswing. Hold jump and follow the leaves through the rising spray.',
  sleepingstones:'Hold jump to catch the tops of the boulders or hop the low stones at the waterline. Move along a thin crack and jump again. On the rope, lean toward the far bank and leap on the upswing.',
  starhollow:'Jump into one wall and press jump again to kick across. Alternate sides to climb the gap. Hold jump to catch the lip, or to cling to the pale cracks.',
  crown:'Hold jump to catch a crack or a rope. Leap from one rope and keep holding jump for the next. If you come up short, try again from the needle between them. Finish to the left.',
  windward:'Thin snow splits underfoot. Keep moving or climb back up from the ice below. Hold jump to catch a rope, lean into the swing and jump again as the knot rises.',
  ravine:'Ring the trail bell. Follow PEAK to climb. The gondola runs down to the station and back up to anywhere you have been.',
  timberline:'Tap the water to rest by the tarn. Tap the path to stand up. Follow PEAK to keep climbing or take the gondola down.',
  saddle:'Follow PEAK to the right for Windward Ice.'+or('',' Hold Shift to jog in either direction.')+(!touch&&s.discover.binoculars?' Press N to watch the ridge.':''),
  crest:[['Red door','It leads inside.'],['Skis','They stand at the far end, past the cairn. Tap them, or walk off the end of the peak, to ski down to the station.'],
   ['Gondola','Free the last wheel, then ride to anywhere you have been.']],
  refuge:'Try the stove, the mug and the open register. Rest on the bunk or stop by the window.',
  summit:[['Telescope','Drag the sky and tap two stars from the chart.'+or('',' Arrows aim, Space marks a star. Page Up and Page Down turn the chart. H gives a hint.')],
   ['Radio',or('Pick a tune and broadcast it.','Arrows pick a tune and Enter broadcasts. A opens the arrangement, Space previews and Enter saves.')]],
  gameroom:[['Shelf','Tap it under the plant to move or turn a game box.'],['Board','Choose Fight to play or The March for a campaign. '+or('','Escape or ')+'× leaves your pieces set up.'],
   ['Desk','See your miniatures here.']],
  basement:[['TV',or('Drag to steer.','Drag or steer with the arrows.')],
   ['Pinball',or('Hold and release to launch, then tap each side to flip.','Hold Space to launch and use the arrows for the flippers.')],
   ['Railway',or('Set the switches and send the train.','Use A–C for switches and Enter to send the train. 1–5 inspect the parts, H shows the timetable and P opens the photos.')]],
  boathouse:[['Chart','Tap a landing to cruise there.'+or('',' Home returns.')],['Boat','Drag '+or('','or use arrows ')+'to steer. Let go to coast.'+or('',' E docks.')],
   ['Fishing','Tap a rise'+or('',' or press F')+' to fish there.']],
  island:[['Boat','Tap it to leave.'],['Yacht','Tap water '+or('to steer','or steer with arrows')+' toward the red buoy. Zigzag upwind.'],
   ['Course',or('Flags change it. The watch restarts.','Flags or 1–3 change it. The watch or R restarts.')]],
  camp:'Tap the boat to head out again, or walk to the water on the left.',
  lodge:[['Piano','Record a take.'+or('',' The small letters are keyboard shortcuts.')],['Projector','Choose a score and film.']],
  yard:[['Tools','Use them above the bike for a tune-up.'],
   ['Bicycle','Tap the saddle to ride. Tap a sign for a stop, or hold left or right to pedal. Release to coast. '+or('Tap a building to park.','Space brakes, B rings the bell, Enter parks at a stop.')]],
  trail:or('Drag to look around. Hold a bird to photograph it.','Pan with a drag or the arrows. Hold a bird or press Space to photograph it. B opens your journal.'),
  lake:[...(shore.aiming()||House.nearbyThrow(s)?[['Ball','Throw it with a swipe'+or('',' or use arrows and Space')+'.']]:[]),
   ['Stones','Tap them and slide along the shore. Drag to turn a stone in your hand. Choose Ready, then flick right.'+or('',' With keys, use arrows to search and turn, Enter to pick up and confirm, I to inspect again, then ↑ ↓ to aim and Space to throw.')],
   ['Rod','Hold for distance and release inside the rings. Strike when the float sinks. Hold to reel, ease off on a hard run.'+or('',' G opens the field guide. K keeps a fish for the grill.')]]
 }[s.room]
 const lines=list=>list.map(([name,text])=>'<kbd>'+name+'</kbd><span>'+text+'</span>').join('')
 const grid=html=>'<div class="helpgrid">'+html+'</div>'
 panel('Controls','book',handWords('<div class="help">'+
  (here?block(names[s.room],Array.isArray(here)?grid(lines(here)):'<p>'+here+'</p>'):'')+
  block('Anywhere',grid(
  (Discover.rooms[s.room]?.traverse?
   Discover.rooms[s.room]?.climb?'':'<kbd>Move</kbd><span>Tap a foothold, swipe toward it'+or('',' or use the arrows or '+keys)+'.</span>':
   '<kbd>Walk</kbd><span>Tap the floor'+or('. In portrait, swipe to pan',', use the arrows or press '+keys+'. Hold Shift to jog')+'.</span>')+
  '<kbd>Use</kbd><span>Tap an object'+or('',' or press '+s.keys.use.toUpperCase()+' near it')+'. '+or('Hold','Hover or hold')+' a tool to see its name.</span>'+
  (touch?'':
  (trial&&artRooms[s.room]&&!Object.values(s.keys).includes('h')?'<kbd>H</kbd><span>Compare art styles. Shift + H goes back.</span>':'')+
  (trial&&!Object.values(s.keys).includes('g')?'<kbd>G</kbd><span>Compare the original walk with twice the frames.</span>':'')+
  '<kbd>Esc</kbd><span>Go back or open settings</span>'+
  '<kbd>T</kbd><span>Time and weather</span>'+
  '<kbd>J</kbd><span>Journal</span>'+
  (window.Climb?.route.includes(s.room)&&!trial?'<kbd>G</kbd><span>Gondola</span>':'')+
  (s.room==='music'?'<kbd>Z</kbd><span>Dance together in the middle of the room while music plays. Walk to stop.</span>':'')+
  (s.discover.binoculars?'<kbd>N</kbd><span>Binoculars at a viewpoint</span>':'')+
  (s.discover.camera?'<kbd>P</kbd><span>Camera</span>':'')+
  (s.cup==='hand'?'<kbd>V</kbd><span>Take a sip</span>':'')+
  (s.discover.recorder?'<kbd>R</kbd><span>Recorder</span>':'')+
  (s.duck.room==='hand'?'<kbd>'+s.keys.call.toUpperCase()+'</kbd><span>Throw the duck</span>':'')+
  '<kbd>F / M</kbd><span>Fullscreen or mute</span>')))+'</div>')+
  row(touch?'':button('bind','Rebind keys'),button('settings','Settings')),{bind:rebind,settings})
}
function settings(){
 const ranges=[['volume','Main volume'],['music','Music'],['ambience','Outdoors'],['fx','House sounds']]
 const toggles=[['muted','Mute'],['mono','Mono audio'],['calm','Less motion'],['captions','Sound captions'],['slow','Slow walk']]
 const handlers={controls,bind:rebind,full:fullscreen}
 let art=''
 const comparison=artRooms[s.room]
 if(comparison){
  const {labels,name}=comparison,key=name+'Art'
  const choices=[]
  for(const [id,label] of Object.entries(labels)){
   choices.push(button(id,label,id===s[key]))
   handlers[id]=el=>{
    if(name==='bedroom')BedroomStyle.select(s,id)
    else s[key]=id
    for(const b of el.parentNode.children)b.setAttribute('aria-pressed',b===el)
    save()
   }
  }
  art=block(artTitle(s.room)+' art','<div class="h-line art-choices">'+choices.join('')+'</div>')
 }
 const walk=block('Walk cycle',row(...[1,2].map(n=>{
  const id='gait'+n
  handlers[id]=el=>{
   s.gait=n
   for(const b of el.parentNode.children)b.setAttribute('aria-pressed',b===el)
   save()
  }
  return button(id,walkLabels[n],s.gait===n)
 })))
 const sliders=ranges.map(([k,label])=>'<label class="h-row">'+label+'<input type="range" data-setting="'+k+'" min="0" max="100" value="'+Math.round(s[k]*100)+'" style="--v:'+s[k]+'"></label>').join('')
 const checks=toggles.map(([k,label])=>'<label><input type="checkbox" data-setting="'+k+'" '+(s[k]?'checked':'')+'>'+label+'</label>').join('')
 panel('Settings','gear',block('Mix',sliders)+block('Comfort','<div class="h-opts">'+checks+'</div>')+
  block('Controls',row(button('controls','Controls'),button('bind','Rebind keys'),button('full','Fullscreen'))+
  '<p class="hint">'+(storageFail?'This browser has disabled local saves.':trial?'This '+artTitle(trialRoom).toLowerCase()+' trial saves separately from your regular game.':'Autosaving on this device. Tapes stay in this browser.')+'</p>')+art+walk,
  handlers,'small',container=>{
   const hybrid=container.querySelector('[data-do="hybrid"]')
   if(hybrid&&!BedroomStyle.available()){
    hybrid.disabled=true
    BedroomStyle.load().then(()=>{
     hybrid.disabled=!BedroomStyle.available()
     if(hybrid.disabled)hybrid.textContent='Hybrid unavailable'
    })
   }
   container.addEventListener('input',e=>{
    const input=e.target;s[input.dataset.setting]=input.type==='checkbox'?input.checked:Number(input.value)/100
    if(input.type==='range')input.style.setProperty('--v',input.value/100)
    if(!s.captions)$('#caption').textContent=''
    updateMix();save();preferences()
   })
  })
}
function rebind(){
 let editing=false
 const f={reset:()=>{s.keys={...keysPreset};rebind()},done:settings}
 const rows=Object.entries(s.keys).map(([k,key])=>{
  f[k]=el=>{if(editing)editing.el.textContent=s.keys[editing.k].toUpperCase();editing={k,el};el.textContent='Press a key'}
  return '<div class="h-row">'+k[0].toUpperCase()+k.slice(1)+button(k,key.toUpperCase())+'</div>'
 }).join('')
 panel('Keyboard','gear',block('Select an action and press a letter',rows)+block('Bindings',row(button('reset','Defaults'),button('done','Done'))),f,'small',()=>({
  key(e){
   if(!editing)return
   if(e.key==='Escape'){editing.el.textContent=s.keys[editing.k].toUpperCase();editing=false;return true}
   const key=e.key.toLowerCase()
   if(!/^[a-z]$/.test(key)||'rmftzpjn'.includes(key)){toast('Choose another letter');return true}
   const old=Object.keys(s.keys).find(k=>s.keys[k]===key)
   if(old)s.keys[old]=s.keys[editing.k]
   s.keys[editing.k]=key;preferences();save();rebind();return true
  }
 }))
}
function fullscreen(){
 const doc=document.documentElement
 if(document.fullscreenElement){document.exitFullscreen();return}
 if(doc.requestFullscreen)doc.requestFullscreen().catch(()=>toast('Fullscreen is unavailable in this view.'))
 else if(doc.webkitRequestFullscreen)doc.webkitRequestFullscreen()
 else toast('Rotate your device for a wider view.')
}
function preferences(){
 document.body.classList.toggle('calm',s.calm)
 for(const el of document.querySelectorAll('[data-act="sound"]')){
  indicator(el.firstElementChild,s.muted?'off':'on')
  el.querySelector('span').textContent=s.muted?'Unmute':'Mute'
 }
}
/* Movement, action timing and household routines. */
function bindTap(button,action,peek=false){
 // Mobile browsers can suppress the click just after a pan.
 let start,ignoreClickUntil=0,delay
 const end=()=>{
  clearTimeout(delay);start=null
  button.removeAttribute('data-peek')
 }
 button.onpointerdown=e=>{
  if(e.pointerType!=='touch'||!e.isPrimary)return
  start=e
  if(peek)delay=setTimeout(()=>{
   if(!button.hidden&&!button.disabled)button.setAttribute('data-peek','')
  },380)
 }
 button.onpointercancel=end
 if(peek)button.onlostpointercapture=end
 button.onpointerup=e=>{
  if(!start||e.pointerId!==start.pointerId)return
  const moved=Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)
  const inspect=button.hasAttribute('data-peek')
  end()
  ignoreClickUntil=performance.now()+500
  if(moved<12&&!inspect)action()
 }
 button.onclick=e=>{if(!e.detail||performance.now()>ignoreClickUntil)action()}
 // A newly opened dialog can sit under the finger by the time a
 // compatibility click would be dispatched.
 button.addEventListener('touchend',e=>{
  if(e.cancelable&&performance.now()<ignoreClickUntil)e.preventDefault()
 },{passive:false})
}
// Bring the small illustrations in with the rooms that use them. An
// outdoor plate must have its objects before its first lighting pass.
const roomArt={
 yard:['harvest'],trail:['harvest','fieldkits','lake'],boathouse:['lake'],spring:['harvest'],meadow:['harvest'],
 shed:['fieldkits'],summit:['fieldkits'],lodge:['fieldkits'],
 music:['cuckoo'],kitchen:['planters','spring-portrait','peel'],deck:['planters','harvest']
}
function loadRoom(r){
 if(r==='yard')Scene.warm(s.minute>=1110||s.minute<325?'music':'music-day')
 const choices=Scene.lights[r]
 const base=Scene.load(choices[s.minute>=1110||s.minute<325?2:s.minute<510?0:1])
 // These two look out on the deck's own valley. Have it here before he is.
 const valley=(r==='music'||r==='gameroom')&&s.deckArt==='refined'&&Scene.load(s.minute>=1110||s.minute<325?'deck-night':'deck').then(image=>image||true)
 const room=Promise.all([base,...valley?[valley]:[],...(roomArt[r]||[]).map(Scene.load),ColdLamp.prepare(s,r)]).then(images=>images.every(Boolean)&&images[0])
 if(r==='bed'){
  // Clean uses the original paintings. Fetch alternate art only when
  // it is selected for comparison or the player opens Settings.
  const hybrid=s.bedroomArt==='hybrid'||s.bedroomCompare==='hybrid'
  return Promise.all([room,hybrid&&BedroomStyle.load()]).then(([original])=>{
   BedroomStyle.select(s,s.bedroomArt)
   return original
  })
 }
 // Fetch the next stretch of the walk while the player explores. This
 // keeps the lake and trail paintings out of the bedroom's first load.
 const place=window.Discover?.rooms[r]
 if(place){
  return Promise.all([room,place.prepare?.(s)??true,...(place.needs||[]).map(Scene.load)]).then(art=>art.every(Boolean)&&art[0])
 }
 const next={kitchen:['yard'],music:['cuckoo','basement','yard','props','cove','inlet-sky'],yard:['trail','canopy',...CedarRoad.assets],trail:['fishwater','yard'],lake:['trail','cove','canopy','inlet-sky']}
 next[r]?.forEach(Scene.warm)
 if(House.outdoors(r)){
  const needed=r==='lake'?['fishwater','boathouse']:r==='trail'?['fernway','canopy','cove','deck','inlet-sky']:['cove','deck','inlet-sky']
  return Promise.all([room,Scene.load('props'),...needed.map(Scene.load)]).then(art=>art.every(Boolean)&&art[0])
 }
 if(r!=='deck')return room
 return Promise.all([room,Scene.load('oven'),Scene.load('peel')]).then(([image])=>image)
}
// Feet follow the final few steps under the lintel. Only the visible
// crossing leaves the floor graph, so saves always contain a walkable spot.
function cross(was,next,enter){
 const vertical=was==='deck'||next==='deck',right=enter?p.dir==='left':p.dir==='right'
 const porch=s.room==='deck',green=s.room==='kitchen'
 const side=(was==='music'&&next==='yard')||(was==='yard'&&next==='music')
 const driveway=s.room==='yard'&&!side
 let outer
 if((was==='basement'||was==='gameroom')&&(next==='gameroom'||next==='basement'))outer=[right?977:-18,315]
 else if(driveway)outer=House.yardPath.bend
 else if(side)outer=s.room==='yard'?[131,282]:[974,307]
 else if(House.outdoors(s.room))outer=[right?House.width(s.room)+19:-19,p.y]
 else if(vertical)outer=porch?[p.x,550]:green?[121,218]:[548,198]
 else outer=right?[977,299]:[-18,305]
 const inner=[p.x,p.y]
 const beach=enter&&s.room==='lake'
 v.crossing={at:performance.now(),duration:beach?590:enter?330:390,enter,dir:driveway?(enter?'down':'up'):p.dir,side,driveway,beach,
  from:enter?outer:inner,to:enter?inner:outer,stride,door:vertical&&!porch}
}
function change(r,from,landing){
 if(busy||!names[r])return
 const continuing=Discover.rooms[r]?.trail&&!Discover.rooms[r].traverse&&!Discover.rooms[s.room]?.climb&&(Discover.rooms[s.room]?.trail||s.room==='station')
 const walkingKeys=continuing?Array.from(held):[]
 busy=true;resetInput()
 for(const key of walkingKeys)held.add(key)
 const was=s.room,wake=from==='wake',home=from==='home'
 if(d.couch)leaveSofa()
 if(s.duck.room==='air')landDuck()
 if(wake&&s.cup==='hand')s.cup=['bed','music','deck','kitchen'].includes(was)?was:'kitchen'
 if(onShore())shore.leave()
 fx.hop=null;fx.heart=0;fx.scatter=null;fx.flyby=null;fx.plane=null
 following=false;lastTrot=-2
 if(s.duck.room==='dog')s.duck=s.recordHand||s.cup==='hand'?dropToy():{room:'hand'}
 fetching=false;dogRoute=[]
 stopAlarm();sound(wake?'cloth':from==='side'?'door':(r==='deck'||was==='deck'?'slider':'step'))
 const crossing=!s.calm&&(from==='edge'||from==='door'||from==='side')
 if(crossing)cross(was,r,false)
 const curtain=$('#curtain')
 const hide=()=>curtain.classList.add('drawn')
 // A slow line can take a while over the next place. Say so in the dark.
 const slow=setTimeout(()=>curtain.classList.add('slow'),1800)
 if(from==='side'&&!s.calm){
  fx.openSide=v.t
  runTimer(hide,260)
 }else if(crossing)runTimer(hide,215)
 else hide()
 // A climb paints its whole mountain at once. Do that in the dark.
 const lit=Discover.rooms[r]?.climb?new Promise(done=>runTimer(done,s.calm?40:crossing?405:200)).then(()=>loadRoom(r)):loadRoom(r)
 Promise.all([lit,new Promise(done=>runTimer(done,s.calm?40:wake?650:from==='side'?440:crossing?405:180))]).then(([art])=>{
  clearTimeout(slow);curtain.classList.remove('slow')
  if(!art){
   busy=false;early=null;v.crossing=null;fx.openSide=null
   curtain.classList.remove('drawn');toast('Couldn’t load the view. Try again in a moment.')
   return
  }
  // Keep the last playable position until the new view has drawn.
  pendingEntry=true
  if(window.RoomMusic?.carrying()&&!RoomMusic.house(r))close()
  s.room=r;v.old=null;v.fade=0
  // A hint about the ledge or the hill he was on doesn't follow him out.
  if(Discover.rooms[was]?.climb||Discover.rooms[r]?.climb)toast('')
  if(window.RoomMusic?.carrying())RoomMusic.pose().room=r
  let dest=[460,463,'up']
  fx.openSide=null
  if(r==='yard')dest=was==='music'?[131,331,'down']:[House.yardPath.x,House.yardPath.returnY,'down']
  else if(r==='music'&&was==='yard')dest=[881,296,'left']
  else if(r==='trail')dest=was==='yard'?[54,391,'right']:[1386,391,'left']
  else if(r==='lake')dest=[94,468,'right']
  else if(r==='deck')dest=[exits.deck.find(([id])=>id===was)?.[1]??121,463,'up']
  else if(was==='deck'&&!wake&&!home){
   dest=r==='kitchen'?[119,289,'down']:[548,279,'down'];s.open[r]=true
  }else if(!wake)dest=(r==='music'||was==='bed')?[74,305,'right']:[886,299,'left']
  if(landing||from==='discovery')dest=landing||window.Discover.rooms[r]?.arrival||dest
  if(s.duck.room==='hand'&&wake)s.duck={room:'bed',x:492,y:354}
  Object.assign(p,nearest(r,dest[0],dest[1]),{dir:dest[2],seat:null})
  v.crossing=null
  if(crossing)cross(was,r,true)
  motionTo=0;lastWalk=v.t;nextDog=v.t+6;moodEnd=0;dogDelay=0
  arrival=wake||home?null:nearest(r,...dest.slice(0,2))
  if(home){
   placeAtHome()
   rejoin=0
  }else if(wake){
   Object.assign(p,{...seats.bed,seat:'bed'})
   Object.assign(d,{x:165,y:240,room:r,bed:true,couch:false,dir:'right'})
   s.alarm=true;alarmPlaying=true;dogMood='sleep';dogDelay=1.8
   if(!s.discover.recorder||!Tape.status().alarm)sound('alarm',.52)
   else Tape.alarm()
   rejoin=0
  }else{
   if(d.room===r){rejoin=0}
   else rejoin=v.t+(Discover.rooms[r]?.trail ? .32 : d.bed ? 3.8 : .82)
  }
  arrive(was)
  updateMix()
  busy=false
  lateTap()
  if(wake)caption('Good morning')
 }).catch(stopDrawing)
}
// Wet boards and stone. He leaves his boots on here, as he does outside.
const workRooms=new Set(['boathouse','passage','glasshouse'])
const homeRooms=['bed','kitchen','music','deck']
const homeProperty=new Set([...homeRooms,'yard','basement','gameroom'])
function warmHouse(){
 // First what each room needs as it is now, nearest to the bedroom first.
 const hour=s.minute>=1110||s.minute<325?2:s.minute<510?0:1
 for(const room of homeRooms)[Scene.lights[room][hour],...roomArt[room]||[]].forEach(Scene.warm)
 for(const room of homeRooms)Scene.lights[room].forEach(Scene.warm)
 Scene.warm('oven');Scene.warm('spring-portrait')
 if(Expansion.installed(s.discover).length)Scene.warm('fieldkits')
 openSynth.warm()
}
// A place is painted on the first visit, and that used to hold the door
// shut in the dark. Paint the next one a piece at a time, while he stands.
// Each job says whether it found something to paint, once its art is in.
const porch=night=>s.deckArt==='refined'&&Terrace.ahead(Scene.art(night?'deck-night':'deck'))
const outside=r=>night=>Woods.ahead(r,Scene.art(Scene.lights[r][1]),night,{...s,room:r})
// Everything a place shown outdoors needs before it can be painted.
const stop=r=>[[Scene.lights[r][1],...roomArt[r]||[],...Discover.rooms[r]?.needs||[]],outside(r)]
const woodland=night=>s.trailArt==='refined'&&(Inlet.ahead()||TrailView.stand()||TrailCedars.ahead(night))
const indoors=(r,...art)=>[[Scene.lights[r][1],Scene.lights[r][2],...art,...Discover.rooms[r]?.needs||[]],night=>s[r+'Art']==='refined'&&Scene.ahead(r,s,night)]
const loungeJob=indoors('music'),shedJob=indoors('boathouse'),hideawayJob=indoors('sauna'),summitJob=indoors('summit')
// The driveway looks in at the lounge, and past the car to the inlet.
const yardJobs=[[['yard','props',...roomArt.yard],outside('yard')],[['cove','inlet-sky','deck'],()=>Inlet.beside()],loungeJob]
const lookoutJob=[['deck','deck-night'],night=>s.deckArt==='refined'&&DeckValley.ahead(Scene.art(night?'deck-night':'deck'))]
const shoreJob=[['lake','props'],night=>s.beachArt==='refined'&&(LakeFerns.ahead()||outside('lake')(night))]
const boatJob=[['voyage','offshore','inlet-sky'],()=>Voyage.ahead(s)]
const woodsJob=[['lake'],woodland],trailJob=[['trail','props',...roomArt.trail],outside('trail')]
const porchJob=[['deck','deck-night'],porch]
// The valley has one painting for the day and one for the night. Get the
// other ready in the half hour before the light turns.
const valleyRooms=['music','gameroom','kitchen','deck']
const turnSoon=()=>s.minute>=1080&&s.minute<1110||s.minute>=295&&s.minute<325
const turnJob=[['deck','deck-night'],night=>porch(!night)]
const nextDoor={
 bed:[porchJob],kitchen:[porchJob,...yardJobs],music:[porchJob,...yardJobs],gameroom:[porchJob],basement:[loungeJob,porchJob,...yardJobs],
 yard:[woodsJob,trailJob,porchJob],
 trail:[shoreJob,yardJobs[0],stop('spring'),...yardJobs.slice(1)],lake:[woodsJob,trailJob,shedJob,stop('spring')],spring:[hideawayJob,woodsJob,trailJob,shoreJob],station:[...yardJobs,summitJob],sauna:[stop('spring')],passage:[shoreJob],
 lodge:[stop('camp')],boathouse:[shoreJob,boatJob,stop('island'),stop('camp')],island:[boatJob,shoreJob],camp:[[['camp'],()=>s.discover.binoculars&&s.campArt==='refined'&&OpticsLand.ahead()],lookoutJob,boatJob],
 carriage:[stop('halt')],shed:[stop('meadow')],meadow:[stop('halt'),stop('shed')],halt:[stop('meadow')]
}
let aheadTimer
function paintAhead(wait=900){
 clearTimeout(aheadTimer)
 const here=s.room
 aheadTimer=runTimer(()=>{
  if(s.room!==here)return
  if(busy||modal.open||document.hidden||v.t-Math.max(lastWalk,motionTo)<.7){paintAhead(300);return}
  const night=s.minute>=1110||s.minute<325
  let late=false
  for(const [art,paint] of [...turnSoon()&&valleyRooms.includes(here)?[turnJob]:[],...nextDoor[here]||[]]){
   art.forEach(Scene.warm)
   if(!art.every(Scene.art))late=true
   else if(paint(night)){paintAhead(70);return}
  }
  if(late)paintAhead(800)
 },wait)
}
function arrive(from){
 if(nextDoor[s.room]||turnSoon())paintAhead()
 $('#hud [data-act=home]').hidden=homeProperty.has(s.room)
 $('#hud [data-act=line]').hidden=!window.Climb?.route.includes(s.room)
 if(from&&homeRooms.includes(s.room)&&!homeRooms.includes(from))warmHouse()
 // Called on a completed crossing and when resuming an old save.
 // A normal crossing already saves once the room has been set up.
 if(Records.reshelve(s)&&from===null)save()
 FieldNotices.arrive(s,from)
 window.Journal?.arrive?.(s,from)
 if(from&&(s.room==='lanternwood'||s.room==='ravine'))FieldActivities.start(s,'hike')
 if(!window.Discover)return
 const place=window.Discover.rooms[s.room]
 if(place){
  const seen=s.discover.visits??=[]
  if(!seen.includes(s.room))seen.push(s.room)
 }
 window.Discover.each('enter',s,field,from)
 // Old throws can be behind a mirror, or in the space the sax now occupies.
 if(s.duck.room===s.room)Object.assign(s.duck,House.toySpot(s.room,s.duck.x,s.duck.y))
}
function stand(){
 if(!p.seat)return
 if(atBeachChair())fx.shoreDish=null
 if(p.seat==='bed'&&d.bed){
  const quiet=s.slow&&!held.has('shift')
  dogDelay=quiet?14:2.2
  dogMood='tilt';moodEnd=v.t+.87
  if(quiet)dogRoute=[point(207,236)]
 }
 if(d.couch&&d.room===s.room)leaveSofa()
 const spots={bed:[284,281],music:[598,407],kitchen:[296,419],deck:[193,324],deckLeft:[139,326],lake:House.chairFront,pier:[289,344],trail:[687,362],window:[84,392]}
 const [x,y]=s.room==='gameroom'?[p.x<480?254:706,424]:spots[p.seat]||[p.x,p.y]
 Object.assign(p,nearest(s.room,x,y),{seat:null});sound('cloth',.48)
 motionTo=0;stopAlarm()
}
function moveObj(o,path,speed,dt){
 let remaining=dt*speed
 while(path.length&&remaining>0){
  const b=path[0],dx=b.x-o.x,dy=b.y-o.y,l=Math.hypot(dx,dy)
  if(l>1){
   // Keep the last axis through a shallow bend. Tiny route corrections
   // around 45 degrees shouldn't flip a walker into a different profile.
   const across=o.dir==='right'||o.dir==='left'
   const horizontal=Math.abs(dx)>Math.abs(dy)*(across?.83:1.2)
   o.dir=horizontal?(dx>0?'right':'left'):(dy>0?'down':'up')
  }
  if(l<=remaining){o.x=b.x;o.y=b.y;path.shift();remaining-=l}
  else{o.x+=remaining*dx/l;o.y+=remaining*dy/l;remaining=0}
 }
}
function hop(x,y){
 fx.hop={x:d.x,y:d.y,begin:v.t,room:s.room}
 dogRoute=[]
 d.dir=d.x>x?'left':'right';d.x=x;d.y=y
 sound('cloth',.34)
}
// He steps up to a seat, or away from it, over a few frames. The save, the
// menus and the dog use his new place at once. Only the drawing catches up.
let rested=null
function settle(){
 const was=rested
 rested={x:p.x,y:p.y,seat:p.seat,room:s.room}
 if(!was||was.room!==s.room||was.seat===p.seat||was.seat==='bed'||p.seat==='bed'||s.calm||v.crossing)return
 const far=Math.hypot(p.x-was.x,p.y-was.y)
 if(far>12)v.settle={x:was.x,y:was.y,at:v.t,lasts:Math.min(.44,.17+far/700),seat:p.seat||was.seat,room:s.room}
}
function leaveSofa(){
 d.couch=false
 if(d.room==='deck')hop(d.x<160?141:193,330)
 else if(d.room==='sauna')hop(d.x,364)
 else if(d.room==='carriage')hop(d.x,356)
 else if(d.room==='kitchen')hop(...Breakfast.floor)
 else hop(598,405)
}
function takeDogOff(){
 if(d.couch)leaveSofa()
 if(d.bed){
  d.bed=false;hop(281,331)
 }
}
function dogDestination(x,y){
 if(d.room!==s.room)return
 takeDogOff()
 // A thrown toy can roll anywhere. Otherwise he stops in the open.
 dogRoute=route(d.room,d,(fetching?nearest:House.dogSpot)(d.room,x,y))
}
function react(kind){
 if(s.room!==d.room||fetching)return
 if(d.bed&&!['duck','whistle'].includes(kind))return
 if(kind==='clack'){
  if(v.t<(fx.reaction||0))return
  fx.reaction=v.t+1.8
  if(!fx.tableVisit)dogDestination(742,315)
  caption(labels.clack)
 }
 if(kind==='whistle')dogDestination(p.x+(p.x>roomWidth()/2?-47:47),p.y+18)
 dogMood=kind==='pet'||kind==='whistle'?'happy':kind==='water'?'sniff':'tilt'
 moodEnd=v.t+2.6;nextDog=v.t+6.5
}
function enterDog(){
 rejoin=0
 const targetSpot=p.seat==='lake'?besideChair:House.dogSpot(s.room,p.x+(p.x>roomWidth()/2?72:-72),p.y+42)
 Object.assign(d,arrival||targetSpot,{room:s.room,bed:false,couch:false,dir:p.x>roomWidth()/2?'left':'right'})
 dogRoute=arrival?route(s.room,d,targetSpot):[];arrival=null;nextDog=v.t+6;sound('tag',.36);dogDelay=0
}
function callDog(){
 if(v.dance||target?.id==='dance')interrupt()
 if(Discover.rooms[s.room]?.traverse)return
 if(shore.active()){shore.call();return}
 if(s.duck.room==='hand'){toss();return}
 sound('whistle',.61);fx.watch=null;fx.called=v.t+3.5
 if(s.room!==d.room){rejoin=v.t+.48;return}
 if(p.seat==='bed'&&d.bed||d.couch){doPet();return}
 if(!fetching){dogDelay=0;react('whistle')}
}
function pickDuck(){
 if(s.cup==='hand'){toast('Your hands are full.');return}
 if(fetching){dogRoute=[];fetching=false}
 s.duck.room='hand';sound('duck',.65)
 react('duck')
}
function toss(){
 if(s.duck.room!=='hand')return
 looking=false;interrupt()
 if(p.seat)stand()
 if(d.room!==s.room)enterDog()
 FieldActivities.start(s,'duck')
 sound('duck');motion='throw';motionTo=v.t+.6
 const range=narrow.matches?Math.min(230,game.clientWidth*roomWidth()/stage.clientWidth*(s.calm ? .38 : .72)):268
 const landing=House.toySpot(s.room,p.x>roomWidth()/2?Math.max(142,p.x-range):Math.min(roomWidth()-152,p.x+range),Math.max(316,Math.min(p.y+30,412)))
 p.dir=landing.x>p.x?'right':'left'
 const height=Sprites.height
 fx.flying={x0:p.x+(p.dir==='left'?-1:1)*height*.33,y0:p.y-height*.78,ground:p.y,x1:landing.x,y1:landing.y,begin:v.t}
 s.duck={room:'air',...landing};fetching=true;dogRoute=[];takeDogOff()
}
function landDuck(){
 const a=fx.flying
 if(!a)return
 s.duck={room:s.room,x:a.x1,y:a.y1};fx.flying=null
 sound('cloth',.7);dogDestination(s.duck.x,s.duck.y)
}
function dropToy(){
 const x=(p.x+d.x)/2,y=Math.max(p.y,d.y)+28
 return {room:s.room,...House.toySpot(s.room,x,y,p,d)}
}
function doPet(){
 if(fetching){sound('whistle',.35);return}
 // Wait for him to cross the quilt before reaching out. As with a
 // normal approach, walking away or choosing another action cancels it.
 if(d.bed&&!p.seat&&dogRoute.length){target=byId('pet');return}
 fx.watch=null;fx.pat=v.t;holdAction('pet',1.48)
 if(!p.seat)p.dir=d.x>p.x?'right':'left'
 d.dir=d.x>p.x?'left':'right'
 if(!d.bed&&!d.couch){
  dogRoute=[]
  // Let him lean into the hand. Do not move him through the
  // player, even beside the bed or a doorway.
  const spot=nearest(s.room,p.x+(p.dir==='right'?51:-51),p.y+5)
  if(dist(d,spot)>4&&dist(d,spot)<86)dogRoute=route(s.room,d,spot)
  react('pet')
 }else {dogMood='happy';moodEnd=v.t+2}
 fx.heart=v.t+1.6
 sound('pet',.8);runTimer(()=>sound('tag',.32),560)
}
function updateDog(dt,walking,pace,velocity){
 const hiking=!!Discover.rooms[s.room]?.trail&&!fetching
 if(shore.dogBusy()){following=false;return}
 if(!walking||fetching||p.seat||d.couch||d.bed||target?.id==='pet')following=false
 if(d.room!==s.room){
  if(rejoin&&v.t>=rejoin)enterDog()
  else return
 }
 if(dogDelay>0&&!p.seat)dogDelay-=dt
 if(fx.flying&&v.t-fx.flying.begin>=.7)landDuck()
 if(d.bed&&target?.id!=='pet'&&!p.seat&&dogDelay<=0&&(v.t-lastWalk<4||s.duck.room==='hand')&&v.t>moodEnd)dogDestination(p.x-50,p.y+15)
 if(!v.dance&&!d.bed&&!d.couch&&v.t>followAt&&(!modal.open||window.RoomMusic?.carrying()||window.CedarFilm?.watching||fetching)){
  const distance=dist(d,p)
  followAt=v.t+(walking&&!fetching?.12:.37-.25*pace)
  if(fetching){
   if(s.duck.room==='dog'){
    // The nearest floor to the booth is behind it, out of sight.
    const back=p.seat==='kitchen'?point(296,419):p.seat?nearest(s.room,p.x,p.y):p
    if(dist(d,back)<65){
     s.duck=dropToy();fetching=false;dogRoute=[]
     sound('duck',.55);fx.heart=v.t+1.6;react('pet')
    }else dogDestination(back.x+(back.x>d.x?-31:31),back.y+7)
   }else if(s.duck.room===s.room){
    if(dist(s.duck,d)<25){s.duck.room='dog';sound('duck',.5);dogDestination(p.x,p.y)}
    else if(!dogRoute.length)dogDestination(s.duck.x,s.duck.y)
   }
  }else if(p.seat==='kitchen'&&s.pancakes?.phase==='served'&&!modal.open){
   // Pancakes are worth getting up on the bench for.
   if(!dogRoute.length&&!eating()){
    const [x,y]=Breakfast.floor
    if(dist(d,{x,y})>12)dogDestination(x,y)
    else{d.couch=true;hop(...Breakfast.bench);d.dir='left';nextDog=v.t+22}
   }
  }else if((v.t>moodEnd||pace>.5&&distance>165||hiking&&walking&&distance>97)&&target?.id!=='pet'){
   if(p.seat&&p.seat!=='bed'&&v.t-lastWalk>5){
    if(!dogRoute.length){
     if(p.seat==='deck'||p.seat==='deckLeft'){
      const left=p.seat==='deck', approach=left?141:193
      if(Math.abs(d.x-approach)>22||Math.abs(d.y-330)>35){dogDestination(approach,330);return}
      d.couch=true;hop(left?139:190,left?280:275)
     }
     if(p.seat==='music'){
      if(Math.abs(d.x-598)>38||Math.abs(d.y-405)>38){dogDestination(598,405);return}
      d.couch=true;hop(770,392)
     }
     if(s.room==='sauna'&&p.seat==='resting'){
      const seat=p.x+81
      if(Math.abs(d.x-seat)>65||Math.abs(d.y-361)>52){dogDestination(seat,361);return}
      d.couch=true;hop(seat,296)
     }
     if(s.room==='carriage'&&p.seat==='resting'){
      const seat=p.x<600?489:687
      if(Math.abs(d.x-seat)>80){dogDestination(seat,350);return}
      d.couch=true;hop(seat,289)
     }
     dogMood='sleep';moodEnd=v.t+1
    }
   }else if(p.seat!=='lake'&&p.seat!=='kitchen'&&distance>(following?(s.room==='trail'?0:38):hiking?69:113-43*pace)&&(walking||v.t-lastWalk<2.5)){
    // Use a smaller release radius than the one that gets him moving.
    // The destination advances with the walker, even on a slow stroll.
    following=walking
    const lead=pace<.25&&s.room==='trail'&&walking&&['right','left'].includes(p.dir)
    const offset=hiking?34:walking?38-16*pace:53
    const x=p.x+(lead?(p.dir==='left'?-125:125):p.x>d.x?-offset:offset)
    dogDestination(x,p.y+14)
    nextDog=v.t+7
   }else if(s.room==='bed'&&!s.alarm&&s.duck.room==='bed'&&v.t-lastWalk>10&&v.t>=nextDog&&toyOffered!==s.day&&s.minute>324&&s.minute<1075&&!s.cup&&!s.recordHand&&!p.seat){
    // An invitation to play. He noses the duck out and brings it
    // back once per morning, using the same paths as a regular fetch.
    toyOffered=s.day;fetching=true;dogDestination(s.duck.x,s.duck.y)
   }else if(following&&walking){
    nextDog=v.t+7
   }else if(v.t>=nextDog&&ValleyDay.at(s).storm>.5){
    nextDog=v.t+11
    dogDestination(p.x+(p.x<roomWidth()/2?53:-53),p.y+14)
    dogMood='sleep';moodEnd=v.t+8
   }else if(v.t>=nextDog){
    nextDog=v.t+9+Math.random()*12
    const sunny={sauna:[s.p.x>1150?1392:782,419],spring:[558,431],island:[364,440],camp:[599,418],basement:[346,324],station:[450,421],summit:[450,352],boathouse:[668,452],yard:[606,353],trail:[p.x-84,357],lake:[413,434],bed:[453,330],music:[557,392],kitchen:[424,371],deck:[Math.round(p.x/480)*480+62,385]}[s.room]||[p.x-57,p.y+24]
    sunny[0]=limit(sunny[0]+Math.round(73*Math.sin(s.minute*Math.PI/360)),120,roomWidth()-100)
    const choose=Math.random()
    if(choose<.37&&s.duck.room===s.room){
     dogDestination(s.duck.x+15,s.duck.y);dogMood='sniff'
    }else if(choose<.7){
     dogDestination(...sunny);dogMood=House.outdoors(s.room)?'sniff':'sleep'
    }else{
     dogDestination(p.x+(p.x<roomWidth()/2?52:-52),p.y+18);dogMood='sit'
    }
    moodEnd=nextDog-3
   }else if(distance<26&&v.t>motionTo){
    dogDestination(d.x+(p.x<roomWidth()/2?51:-51),p.y+12)
   }
  }
 }
 const jump=fx.hop&&fx.hop.room===s.room?limit((v.t-fx.hop.begin)/.54):1
 let moving=dogRoute.length>0||jump<1
 if(jump<1){
  dogTime+=dt
 }else if(moving){
  // Shorter, faster steps let the pup catch up without changing his fetch.
  const usual=fetching?242:s.room==='trail'?224:171
  const catchUp=limit((dist(d,p)-88)*1.6,-43,70)
  // The narrow path is wide enough for two, but a phone may only show
  // 125 units on either side. Match both click and keyboard speeds.
  const lead=following&&pace<.25&&s.room==='trail'&&['right','left'].includes(p.dir)
  const gap=lead?93-(d.x-p.x)*(p.dir==='left'?-1:1):dist(d,p)-(hiking?79:81-11*pace)
  const scenting=!fetching&&v.t<fx.scent
  const speed=scenting?limit(dist(d,dogRoute.at(-1))*5.3,183,356):
    following?limit(velocity+gap*1.93,48,362):usual+(257+catchUp-usual)*pace
  const cadence=limit(speed/171,.4,1.64)
  const x=d.x,y=d.y
  moveObj(d,dogRoute,speed,dt)
  // Distance, not follow timer, drives the paws. Never restart a stride
  // just because a short segment met its waypoint on this frame.
  const distance=Math.hypot(d.x-x,d.y-y)
  dogTime+=distance/172
  moving=distance>.01
  if(moving)lastTrot=v.t
  if(moving&&v.t>dogMove){
   sound('paw',.35,(d.x-p.x)/900);dogMove=v.t+.21/cadence
   if(onShore())shore.print(d,d.x-x,d.y-y)
  }
 }else{
  if(fx.watch?.room===s.room&&fx.watch.until>v.t&&!fetching&&!(motion==='pet'&&v.t<motionTo)){
   d.dir=fx.watch.dir||(Math.abs(d.x-fx.watch.x)<28?'up':d.x<fx.watch.x?'right':'left')
   dogMood=fx.watch.pose||'tilt';moodEnd=Math.max(moodEnd,v.t+.19)
  }else if((v.t-lastTrot>.65&&!following||fetching||v.t<moodEnd)&&Math.abs(p.x-d.x)>25)d.dir=p.x>d.x?'right':'left'
 }
 const guest=d.couch&&d.room==='kitchen'
 const sleep=(d.bed||d.couch)&&!guest&&moodEnd<=v.t
 let pose=moving?'walk':sleep?'sleep':guest?Breakfast.pose(v.t<moodEnd?dogMood:'sit'):v.t<moodEnd?dogMood:following||v.t-lastTrot<.65?'stand':p.seat&&p.seat!=='bed'&&v.t-lastWalk>12?'sleep':'sit'
 // The far chair is the same place the poodle shoots from in close-up.
 if(fx.tableVisit){
  if(s.room!=='kitchen'||fetching||(!modal.open&&v.t>moodEnd&&dist(d,{x:742,y:315})>5))fx.tableVisit=false
  else if(!moving&&Math.abs(d.x-742)<3&&Math.abs(d.y-315)<3){d.dir='down';pose='sit'}
 }
 // Start his response with the actual stroke. The happy profile has
 // a steady head under the hand, then he looks up as the hand lifts.
 const responding=pose==='happy'&&v.t-fx.pat<2.6
 v.pet={t:moving?dogTime:responding?v.t-fx.pat:guest&&pose==='happy'?v.t%1.6:v.t,stride:moving?(dogTime/.42)%1:undefined,poised:following||v.t-lastTrot<.65,dir:d.dir,pose,duck:s.duck.room==='dog'}
 if(jump<1&&!s.calm){
  v.pet.x=fx.hop.x+(d.x-fx.hop.x)*jump
  v.pet.y=fx.hop.y+(d.y-fx.hop.y)*jump-Math.sin(jump*Math.PI)*34
 }
}
const playingDoors=new Set(['go','side','out','shut','brass','upstairs','westHall','westRug','eastHall','eastRug'])
const beachDoors=new Set(['go','path','boatpath'])
function request(o){
 // Ignore a second press before it can turn the actor away from the
 // toaster, reverse the clothing change or restart the reach.
 if(motionTo>v.t&&o&&(motion==='pickup'&&fx.grip.id===o.id||
    motion==='toast'&&o.id==='toast'||motion==='dress'&&fx.clothes===o.id))return
 if(!o||busy||modal.open&&!(window.RoomMusic?.carrying()&&playingDoors.has(o.id)))return
 looking=false
 interrupt()
 if(v.crossing?.enter)v.crossing=null
 // Doors still work while the dog swims. Everything else waits for him.
 if(shore.active()&&o.id!=='path'&&!(beachDoors.has(o.id)&&!shore.aiming())){
  if(shore.dogBusy())return
  shore.cancel()
 }
 if(o.id==='pet'&&fetching){callDog();return}
 if(o.id==='pet'&&s.duck.room==='hand'){toss();return}
 if(p.seat==='music'&&o.id==='found-beat'){use(o);return}
 if(atCupSeat()&&['table','mug'].includes(o.id)){
  if(!eating())use(o)
  return
 }
 if(s.room==='kitchen'&&p.seat&&['dispatch','breakfast','stack','share','juice'].includes(o.id)){use(o);return}
 if(atBeachChair()&&o.id==='seat'&&(s.fishing.shore||eating())){
  if(!eating())use(o)
  return
 }
 if(s.room==='deck'&&p.seat==='resting'&&['supper','pizzaSlice','summerTable'].includes(o.id)){
  if(motion!=='supper'||motionTo<=v.t)use(o)
  return
 }
 if(s.room==='basement'&&p.seat==='resting'&&o.id==='souvenirs'){use(o);return}
 if(s.room==='gameroom'&&p.seat==='resting'&&o.id==='bannerfolk'){use(o);return}
 if(s.room==='meadow'&&p.seat&&o.id==='meadowSwing'){use(o);return}
 if(s.room==='sauna'&&p.seat&&o.id==='teaWindow'){use(o);return}
 if(o.id==='clock'&&s.alarm||o.id==='pet'&&(d.bed&&p.seat==='bed'||d.couch)||o.id==='bed'&&p.seat==='bed'){
  use(o);return
 }
 stand();stopAlarm()
 if(o.id==='pet'){
  dogRoute=d.bed?[House.quiltEdge]:[]
  dogMood='tilt';moodEnd=v.t+3
 }
 const hand=FieldHands.plan(o,s)
 const point=FieldHands.approach(o,hand,s.room)
 let goal=nearest(s.room,point.x,point.y)
 // Kneel on his open side, not behind whatever he is sitting next to.
 if(o.id==='pet'&&!d.bed&&!d.couch&&dist(House.dogSpot(s.room,goal.x,goal.y),goal)>1)goal=House.dogSpot(s.room,2*d.x-goal.x,goal.y)
 if(dist(goal,p)<(['lamp','out','shut','go','side','path','fridge','freezer','bowl','sink','kettle','teaSink','toast','brew','stone','ball','fishing','grill','birding','pet','drape','flask','stormLight','supper','summerTable','seat','seatLeft','mug','feeder','chime','peakBell','pantry-basil'].includes(o.id)?2:12)){use(o);return}
 travel=route(s.room,p,goal)
 target=o
 if(!travel.length)interrupt()
}
// Save a bite, drink or pickup at contact. Interrupted gestures never
// run in the next room, in a menu or after reloading a save.
let contact
function atContact(delay,finish){
 contact={room:s.room,seat:p.seat,pose:motion,end:motionTo,at:v.t+delay,finish}
}
function resolveContact(){
 if(!contact)return
 const c=contact
 if(c.room!==s.room||c.seat!==p.seat||c.pose!==motion||c.end!==motionTo||travel.length||modal.open){
  contact=null
  if(c.pose===motion&&c.end===motionTo)motionTo=0
 }else if(v.t>=c.at){
  contact=null
  c.finish()
  save()
 }
}
function holdAction(pose='reach',dur=.6){motion=pose;motionTo=v.t+dur}
// A seat and its side table are a single reachable place. Leave the
// cup in hand until the player sets it down or needs a hand for food.
function atCupSeat(){
 return p.seat==='window'||p.seat==='kitchen'||p.seat==='music'||p.seat==='deck'||p.seat==='deckLeft'
}
function atBeachChair(){return s.room==='lake'&&p.seat==='lake'}
function eating(){return motionTo>v.t&&['breakfast','drink','supper'].includes(motion)}
function sip(){
 if(s.cup!=='hand'||eating())return
 // Finish lowering the same cup even if the last sip frees its shelf slot.
 fx.drink={cup:'hand',cupSlot:s.cupSlot,minute:s.minute,sips:s.sips,elapsed:s.elapsed,cupFilled:s.cupFilled,
  discover:{pottery:s.discover.pottery,serving:s.discover.serving,keeps:s.discover.keeps}}
 holdAction('drink',1.45)
 atContact(.6,finishSip)
}
function finishSip(){
 if(s.cup!=='hand')return
 sound('sip');s.sips=(s.sips||0)+1
 const cup=PotteryHome.drink(s)
 if(cup&&!cup.hot)caption('A cool sip')
 if(cup?cup.remaining<=0:s.sips>=3){
  if(!s.discover.serving)delete s.discover.brewName
  s.cup=null;s.sips=0;delete s.cupFilled;TeaLife.finished(s);caption(cup&&!cup.hot?'Last cool sip':'Last sip')
 }
}
// The page is written with the last bite. The score can wait its turn.
function finishStack(meal,wait=0){
 const score=meal.score.toFixed(1)+' / 10'
 const had=meal.shared?meal.shared===meal.count?' He ate the lot.':meal.shared>1?' He had two.':' He had one.':''
 Journal.remember(s,'pancakes-'+meal.day,'Pancakes at the nook · '+score+'. '+meal.note+had)
 const tell=()=>toast(score+'  ·  '+meal.note,4800)
 if(wait)runTimer(tell,wait)
 else tell()
}
function setCup(){
 s.cup=s.room;sound('mug')
}
function sit(id){
 const key=id==='seatLeft'?'deckLeft':id==='rest'?'pier':id==='look'||s.room==='bed'?'window':s.room
 Object.assign(p,{...seats[key],seat:key});sound('cloth');lastWalk=v.t;motionTo=0
 if(s.room===d.room&&!fetching){
  const spot={music:[585,404],kitchen:[302,422],deck:[141,330],deckLeft:[193,330],lake:[besideChair.x,besideChair.y],trail:[743,355],pier:[290,367],window:[93,386]}[key]
  dogDestination(...spot);nextDog=v.t+22
 }

}
function actionDoor(){
 if(s.open[s.room]){change('deck','door');return}
 door(true)
}
function door(open){
 s.open[s.room]=open;holdAction();sound(s.room==='kitchen'?'door':'slider');updateMix()
 if(open)react('door')
 if(!open)caption('Door closes')

}
function beginPickup(o){
 const hand=FieldHands.plan(o,s)
 if(!hand||p.seat&&!atCupSeat())return false
 FieldHands.start(hand,o,p,v.t)
 fx.grip=hand
 holdAction('pickup',hand.duration)
 atContact(hand.contact,()=>{
  // A dog can get there first. Never take an item that has moved.
  const current=byId(o.id)
  if(!current||!FieldHands.plan(current,s))return
  applyUse(current,true)
  hand.taken=true
 })
 return true
}
function use(o){
 if(!o)return
 interrupt()
 if(s.recordHand&&(o.id==='duck'||o.id==='mug'||o.id==='brew'&&s.coffee==='ready')){
  toast('Your hands are full.');return
 }
 if(o.dir&&!p.seat)p.dir=o.dir
 if(o.id!=='clock'&&o.id!=='pet')stopAlarm()
 if((o.id==='ball'||o.id==='stone'||o.id==='poolBall')&&
    !field.canThrow()){
  toast(fetching?'He’s fetching the duck.':'Your hands are full.');return
 }
 if(!beginPickup(o))applyUse(o)
}
function applyUse(o,grasping=false){
 // The hand already has a motion. Let the room run all of its usual
 // inventory, sound and journal logic without starting a second reach.
 const controls=grasping?{...field,hold(){}}:field
 used={o,room:s.room,t:v.t}
 if(window.Discover?.handle('use',o.id,s,controls,o))return
 switch(o.id){
 case 'side':change(s.room==='music'?'yard':'music','side');return
 case 'path':change(s.room==='trail'?(o.dir==='right'?'lake':'yard'):'trail','edge');return
 case 'charge':{
  const left=Math.ceil((100-s.battery)/.19)
  toast(Math.floor(s.battery)+'%  ·  '+(!s.plugged?'Unplugged':left<=0?'Charged':'Charging  ·  '+Math.ceil(left/60)+' min left'),2200)
  holdAction();sound('click',.32);break
 }
 case 'plug':
  s.plugged=!s.plugged;fx.plugChanged=v.t;holdAction();sound(s.plugged?'chargeIn':'chargeOut')
  toast((s.plugged?(s.battery>=100?'Charged':'Charging'):'Unplugged')+'  ·  '+Math.floor(s.battery)+'%',1450);break
 case 'bell':
  holdAction();sound('bikeBell',.86);react('note');fx.bellAt=v.t;break
 case 'bikeLight':
  holdAction();s.bikeLight=!s.bikeLight;sound('click');break
 case 'wardrobe':case 'hikers':case 'logs':{
  const coat=o.id==='wardrobe'
  if(o.id==='logs')p.dir='left'
  fx.clothes=o.id
  holdAction('dress',coat ? .81:.95)
  atContact(coat ? .35:.46,()=>{
   if(coat)s.jacket=!s.jacket
   else s.boots=!s.boots
   sound('cloth',o.id==='logs' ? .65:1)
   if(o.id==='hikers')toast(s.boots?'Boots for the walk.':'I’ll leave my boots here.',1500)
  })
  break
 }
 case 'rest':sit('rest');break
 case 'stone':device('stones',o.throwTo);break
 case 'ball':
  if(d.room!==s.room)enterDog()
  FieldActivities.start(s,'fetch')
  dogRoute=[];shore.pick(o.throwTo);break
 case 'grill':case 'fishing':case 'birding':device(o.id);break
 case 'go':change(o.dest,'edge');return
 case 'bed':sky();break
 case 'clock':
  if(s.alarm){
   stopAlarm();s.minute=(s.minute+6)%1440
   sound('click')
  }else sky()
  break
 case 'pet':s.duck.room==='hand'?toss():doPet();break
 case 'duck':pickDuck();break
 case 'takeBinoculars':s.discover.binoculars=true;sound('cloth');break
 case 'takeRecorder':s.discover.recorder=true;sound('tape');break
 case 'fan':s.fan=!s.fan;holdAction();sound('click')
  if(s.fan&&fx.swallows>v.t)fx.swallows=Math.min(fx.swallows,v.t+1.51)
  if(!s.fan&&s.minute>=325&&s.minute<1110&&s.rain<.58){
   fx.swallows=v.t+9;runTimer(()=>{if(s.room==='bed'&&!s.fan)sound('swallow',.34,.12)},1320)
  }
  break
 case 'out':actionDoor();break
 case 'shut':door(false);break
 case 'guitar':case 'patch':
  if(Spools.recording||o.closeup)device(o.id)
  else playHere(o.id==='patch'?'keys':'guitar')
  break
 case 'look':case 'board':case 'pizza':case 'stereo':case 'turntable':device(o.id);break
 case 'patchbook':device('patch');UI.current.openBook();break
 case 'shelf':device('records');break
 case 'seatLeft':case 'seat':
  if(!atBeachChair())sit(o.id)
  if(atBeachChair()){
   if(o.plate)ShoreMeal.seat(s.fishing,o.plate)
   const fish=s.fishing.shore
   if(fish)field.tableBite('fish',()=>{
    fx.shoreDish=fish
    ShoreMeal.bite(s.fishing,fish)
    if(!s.fishing.shore)Supper.done(s,fish,'ate')
   })
  }
  break
 case 'table':
  if(s.cup==='hand')setCup()
  else if(s.room==='deck')sit('seat')
  break
 case 'mug':
  if(s.duck.room==='hand'){toast('Your hands are full.');break}
  s.cup='hand';sound('mug');break
 case 'brew':
  if(s.cup==='hand'){p.dir='right';sip();break}
  if(s.cup){toast('Your mug is in the '+names[s.cup].toLowerCase()+'.');break}
  if(s.duck.room==='hand'||s.recordHand){toast('I need both hands for the kettle.');break}
  if(s.coffee==='ready'){
   s.coffee='idle';s.cup='hand';s.sips=0;PotteryHome.pour(s);sound('mug');s.brewCount++
  }else field.show('Pour-over coffee',host=>PourOver.open(host,s,field))
  break
 case 'pancakes':
  if(s.pancakes?.phase==='served')request(byId('stack'))
  else device('pancakes')
  return
 case 'water':case 'sink':case 'bowl':
  holdAction('reach',1.7);sound('water');fx.water=v.t+2.3;fx.waterRoom=s.room;fx.waterObject=o.id
  if(o.id==='bowl'){
   s.bowl=true;fx.water=v.t+1.65
   if(PotteryHome.at(s,'dog')?.leak)s.bowlLeak=s.elapsed+11
   else delete s.bowlLeak
   if(!fetching){
    fx.laps=0;fx.watch=null;fx.drinkAt=fx.water
    dogDestination(bowl.x+59,bowl.y+27);react('food')
   }
  }
  break
 case 'leash':sound('leash');callDog();break
 case 'kettle':
  if(!s.discover.teaFavorite||!TeaLife.canBrew(s,field))break
  if(s.kettleUntil){toast('Almost boiling.');break}
  if(s.discover.hotWater>s.elapsed&&s.cup!=='hand'){
   s.discover.hotWater=0
   TeaLife.served(s,field,{...s.discover.teaFavorite})
   break
  }
  s.kettleUntil=s.elapsed+7;holdAction();sound('click');break
 case 'share':
  if(!Breakfast.waiting(s)||eating())break
  if(s.cup==='hand')setCup()
  fx.breakfast='share'
  holdAction('breakfast',1.45)
  Breakfast.toss(s,v)
  atContact(Breakfast.landing(s),()=>{
   s.breakfastDay=s.day
   const cake=Pancakes.top(s.pancakes),fruit=s.pancakes.fruit,meal=Pancakes.bite(s,true)
   const {line,mood}=Breakfast.verdict(cake,fruit,s)
   Breakfast.caught(cake,v,mood)
   Sound.fx('iceBite',.6);dogMood=mood;moodEnd=v.t+3.4
   if(mood==='happy')fx.heart=v.t+1.6
   toast(line,meal?3200:3800)
   if(meal)finishStack(meal,3300)
  })
  break
 case 'stack':{
  if(s.pancakes?.phase!=='served'||eating())break
  // Settle in first. Who gets the top one is a choice for the table.
  if(!p.seat){sit('seat');break}
  if(s.cup==='hand')setCup()
  fx.breakfast='pancake'
  holdAction('breakfast',1.45)
  atContact(.76,()=>{
   s.breakfastDay=s.day
   const meal=Pancakes.bite(s)
   Sound.fx('iceBite',.48);caption('A bite of pancake');react('food')
   if(meal)finishStack(meal)
  })
  break
 }
 case 'breakfast':case 'juice':{
  const juice=o.id==='juice'
  if(!p.seat)sit('seat')
  if(eating())break
  if(s.cup==='hand')setCup()
  fx.breakfast=juice?'juice':'toast'
  holdAction('breakfast',1.45)
  atContact(.76,()=>{
   s[o.id+'Day']=s.day
   sound(juice?'sip':'crunch',.77);react('food')
  })
  break
 }
 case 'toast':
  if(s.toastReady){
   if(motion==='toast'&&motionTo>v.t)break
   p.dir='right';holdAction('toast',1.48)
   atContact(.86,()=>{s.toastReady=false;sound('crunch');react('food')})
   break
  }
  if(s.toasting){toast('A little longer.');break}
  holdAction();sound('click');s.toasting=s.elapsed+4.2;break
 case 'lamp':s.lamps[s.room]=!s.lamps[s.room];sound('click');holdAction();break
 case 'books':sound('page');sit('seat');CedarLibrary.open(s,field);break
 case 'fruit':
  if(fx.snack&&v.t<motionTo&&motion==='snack')break
  fx.snack={fruit:true,at:v.t}
  holdAction('snack',2.31)
  atContact(1.34,()=>{
   s.discover.fruitDish={day:s.day,count:Math.max(0,BrewStation.apples(s)-1)}
   fx.snack.picked=true
  })
  break
 case 'freezer':case 'fridge':
  if(fx.snack&&v.t<motionTo&&motion==='snack')break
  fx.snack={ice:o.id==='freezer',at:v.t}
  holdAction('snack',2.31);sound('fridgeOpen',.87)
  if(!fetching){fx.drinkAt=0;fx.laps=0;fx.watch=null;dogDestination(296,316);react('food')}
  break
 case 'chime':Perch.strike(s,v,field,o.tube);holdAction();break
 case 'feeder':
  holdAction();sound('cloth')
  FieldActivities.start(s,'feeder');Perch.scatter(s,v,true);break
 }
 if(!grasping)save()
 updateMix()
}
const byId=id=>items(s).find(o=>o.id===id)
// When shrinking, sample every source row so a moving eye or paw
// cannot vanish between display pixels. Keep the original crisp enlargement.
function fitPixels(){
 const scale=stage.getBoundingClientRect().height*(window.devicePixelRatio||1)/canvas.height
 canvas.style.imageRendering=scale<.999?'auto':''
}
if(window.ResizeObserver)new ResizeObserver(fitPixels).observe(stage)
window.addEventListener('resize',()=>{camera(1,true);fitPixels()})
fitPixels()
function hit(x,y){
 // The dog's silhouette remains tappable at the foot of the ferns.
 // Leave the fronds above his ears and just beyond his muzzle clear.
 if(s.room==='trail'&&x>=453&&x<=531&&y>=247&&y<=352&&
    !(d.room==='trail'&&Math.abs(x-d.x)<17&&y>=d.y-38&&y<=d.y+2))return byId('fernway')
 // Keep small pickups tappable even with the dog beside them.
 const prop=House.pickupAt(s.room,x,y)
 if(prop)return byId(prop.id)
 // Both the shade and its switch work, even when the latter is over a
 // different prop, like the reading light's rocker on the headboard.
 const sw={bed:[249,179],kitchen:[160,260],music:[828,258]}[s.room]
 if(sw&&Math.abs(x-sw[0])<11&&Math.abs(y-sw[1])<13)return byId('lamp')
 if(s.room==='music'&&x>=910&&y>88&&y<345)return byId('side')
 if(s.room==='music'&&x>884&&x<910&&y>298&&y<417)return byId('lamp')
 const hits=items(s).reverse().filter(o=>x>=o.l&&x<=o.l+o.w&&y>=o.t&&y<=o.t+o.h&&
  (o.id!=='drape'||Linen.covers(x,y)))
 // A dog's tap target can extend over the equipment even when his
 // paws are hidden behind the low shelf. The machines are in front.
 if(s.room==='music'&&hits[0]?.id==='pet'){
  const machine=hits.find(o=>o.id==='master'||o.id==='lathe')
  if(machine)return machine
 }
 return hits.find(o=>o.id==='duck')||hits.find(o=>o.id==='openJar')||hits.find(o=>o.id==='islandDig')||hits[0]
}
function current(){
 if(busy||target||modal.open)return null
 const place=Discover.rooms[s.room]
 if(place?.traverse)return {label:place.describe?.(s)||place.title}
 if(shore.active())return shore.aiming()?{id:'cast',label:shore.label()}:null
 if(p.seat==='bed'&&s.alarm)return byId('clock')
 if(atBeachChair()&&(s.fishing.shore||eating()))return byId('seat')
 if(s.room==='deck'){
  if(p.seat==='resting'){
   const dish=byId('pizzaSlice')||byId('supper')
   if(dish)return dish
   if(motion==='supper'&&motionTo>v.t)return byId('summerTable')
  }
  if(!p.seat&&p.y<365){
   if(p.x>=1670&&p.x<=1735)return byId('feeder')
   if(p.x>1304&&p.x<=1338)return byId('stormLight')
   // Facing the flask from the side, reach for it again. Facing the
   // table from the front, the same spot is the dinner plate.
   if(p.dir==='right'&&p.y<333&&p.x>=1198&&p.x<1224)return byId('flask')
  }
  // Give the stool and each plate the same reach on keys as by touch.
  // Otherwise the binoculars, which track the player, win along the rail.
  if(!p.seat&&p.x>=1072&&p.x<=1304&&p.y<382){
   const o=hit(p.x,247)
   if(o&&['summerTable','pizzaSlice','supper','flask','stormLight'].includes(o.id))return o
  }
 }
 if(s.room==='basement'&&p.seat==='resting')return byId('souvenirs')
 if(s.room==='gameroom'){
  if(p.seat==='resting'||p.y>=466&&p.x>306&&p.x<654&&p.dir==='up')return byId('bannerfolk')
 }
 if(p.seat==='kitchen'){
  const food=byId('stack')||byId('breakfast')||byId('juice')
  if(food)return food
 }
 if(p.seat)return {id:'stand',label:'Stand up'}
 if(v.t<motionTo)return null
 // The dog often stands just behind the player at the sign. Facing up
 // toward the trail should take it, even with the dog in petting range.
 if(s.room==='yard'&&p.dir==='up'&&p.x>=House.yardPath.left&&p.y<=House.yardPath.bottom)return byId('path')
 const prop=House.nearbyThrow(s)
 let best=87,found=null
 for(const o of items(s)){
  // From the stove or table the binoculars would otherwise capture the same key.
  if(o.id==='look'&&s.room==='deck'&&((p.x>=756&&p.x<=906&&p.y<415)||(p.x>=223&&p.x<=308&&p.y<365)))continue
  const pickup=o.id==='ball'||o.id==='stone'||o.id==='poolBall'
  if(pickup&&(prop?.id!==o.id||!field.canThrow()))continue
  let delta=dist(pickup?prop:o,p)
  if(o.id==='peakPool'&&p.x>=o.l&&p.x<=o.l+o.w)delta=Math.abs(p.y-o.y)
  if(o.id==='pet'){delta+=21;if(v.t-moodEnd<0)delta+=50}
  if(o.dir!==p.dir)delta+=15
  if(delta<best){best=delta;found=o}
 }
 // Keyboard players can also use a threshold by standing in its opening.
 for(const [dest,x,,dir] of exits[s.room]){
  const edge=House.passage(dest,dir,x)
  const distance=dist(edge,p)
  if(distance<Math.min(54,best)){found={...edge,label:'Walk through'};best=distance}
 }
 return found
}
function interact(){
 if(v.dance||target?.id==='dance'){interrupt();return}
 if(shore.active()){shore.key(' ');return}
 const o=current()
 if(o?.id==='stand'||!o&&p.seat){stand();return}
 if(o)request(o)
 else if(s.duck.room==='hand')toss()
 else if(s.cup==='hand')sip()
}
let hovering=null,byKeys=false
// On the first morning, once the clock's name has gone and nobody has moved,
// say how. It goes with the first step and never comes back.
let newcomer=s.day===1&&s.alarm&&s.p.seat==='bed'
const firstStep={id:'walk',label:matchMedia('(pointer:coarse)').matches?'Tap the floor to walk':'Arrow keys or click to walk'}
function reachTag(){
 let pick=null
 if(ready&&!busy&&!target&&!modal.open&&!shore.active()&&menu.hidden&&!v.dance&&!Supper.asking()&&!Breakfast.asking(s)&&!Discover.rooms[s.room]?.traverse){
  const pt=hovering?at(hovering):null
  const o=pt&&hit(pt.x,pt.y),still=v.t-Math.max(lastWalk,motionTo)
  pick=Reach.choose({hover:o,near:o?null:current(),still,idle:still})
  const way=pt&&!o&&exitAt(pt)
  const cursor=way||pick?.pointed?'pointer':''
  if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor
  if(pick){
   const width=roomWidth(),left=v.viewLeft||0,right=v.viewCenter?v.viewCenter*2-left:width
   const viewY=Discover.rooms[s.room]?.viewY?.(s,v)||0
   const place=Reach.anchor(pick.o,pt,width,viewY,left,right)
   if(!pick.pointed)Reach.clear(place,{x:p.x,y:p.y-viewY})
   Reach.draw(stage,pick,{...place,width,left,right},byKeys?s.keys.use.toUpperCase():'');return
  }
  if(newcomer&&still>7){
   const left=v.viewLeft||0,right=v.viewCenter?v.viewCenter*2-left:roomWidth()
   Reach.draw(stage,{o:firstStep,pointed:true},{x:p.x,y:Math.max(54,p.y-120),width:roomWidth(),left,right});return
  }
 }else if(canvas.style.cursor)canvas.style.cursor=''
 Reach.draw(stage,null)
}
function updateUI(){
 reachTag()
 game.classList.toggle('resting',menu.hidden&&v.t-lastInput>2.8)
 // Convey only the action within reach to assistive technology.
 const label=[names[s.room],current()?.label].filter(Boolean).join('. ')
 if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label)
 QuickTools.refresh(s,shore,field.canThrow(),target,danceMode())
 for(const sp of document.querySelectorAll('#sky span,#bigtime')){
  const t=clock(s.minute)
  if(sp.textContent!==t)sp.textContent=t
 }
 indicator($('#sky i'),skyIcon())
 UI.current?.clockTick?.()
}
// Keep the dance in the walkable room. Both partners take their normal
// paths into place, leaving room for a spin between the sofa and stand.
function danceMode(){
 if(v.dance||target?.id==='dance')return 2
 if(s.room!=='music'||busy||modal.open||target||p.seat||v.crossing||v.t<motionTo||
    p.x<339||p.x>610||p.y<282||p.y>477||s.recordHand||s.duck.room==='hand'||
    s.cup==='hand'||fetching||d.room!==s.room||s.duck.room==='dog')return 0
 return Sound.danceClock?.(s)?1:0
}
function dance(){
 const mode=danceMode()
 if(mode===2){interrupt();return}
 if(!mode)return
 resetInput();looking=false
 target={id:'dance',x:limit(p.x,s.discover.instruments?.sax?484:438,508),y:limit(p.y,329,422)}
 travel=route('music',p,target)
}
function beginDance(){
 const song=Sound.danceClock?.(s)
 if(!song||s.room!=='music'||s.room!==d.room)return
 p.dir='left';following=false
 FieldActivities.start(s,'dance')
 v.dance={id:song.id}
 dogDestination(p.x-72,p.y+3)
}
function danceStep(dt){
 const song=Sound.danceClock?.(s)
 if(!song||song.id!==v.dance.id||modal.open||s.room!=='music'||s.room!==d.room){
  interrupt();return
 }
 if(dogRoute.length||v.pet.x!=null){
  p.dir=v.player.dir=d.x>p.x?'right':'left'
  return
 }
 const pair=CedarDance.step(v.dance,song,dt,s.calm)
 p.dir=v.player.dir=pair.facing
 v.player.dance=pair
 // Commit the paw position to the world. A tap or movement mid-spin
 // returns control at that point and the normal dog path picks up there.
 d.x=p.x+pair.x;d.y=p.y+pair.y;d.dir=pair.dog.dir
 v.pet=pair.dog
}
// Nobody stands perfectly still. This changes only what is drawn. The
// direction that decides what is in reach stays where the player left it.
let restDir='',restFrom=0
function standing(){
 const o=v.player
 if(restDir!==p.dir+s.room){restDir=p.dir+s.room;restFrom=v.t}
 if(o.pose!=='stand'||o.playing||s.calm||target||modal.open)return
 const idle=v.t-Math.max(lastWalk,motionTo,restFrom)
 o.breath=idle>.7&&idle%3.6>1.7
 // Every so often look over at the dog, then back at whatever it was.
 const turn=(idle-7)%19
 if(idle<7||turn>2.6||o.listening||d.room!==s.room||shore.active()||Math.abs(d.x-p.x)<14||dist(d,p)>330)return
 o.dir=d.x>p.x?'right':'left'
 if(turn<.1&&!dogRoute.length&&!d.bed&&!d.couch)d.dir=d.x>p.x?'left':'right'
}
// Clipping the corner of a chest shouldn't stop a walk through the gap
// beside it. Ease past when a few pixels to either side are clear ahead.
function skirt(axis,ahead,step){
 const open=(along,off)=>axis==='y'?coords(s.room,p.x+along,p.y+off):coords(s.room,p.x+off,p.y+along)
 for(let k=1;k<=14;k++)for(const side of [-1,1]){
  if(!open(0,side*k)||!open(ahead*step,side*k)||!open(ahead*12,side*k))continue
  if(open(0,side*Math.min(k,step)))p[axis]+=side*Math.min(k,step)
  return
 }
}
function updatePlayer(dt){
 if(Discover.rooms[s.room]?.traverse?.(s,v,field,modal.open?0:dt,held))return
 const portable=window.RoomMusic?.carrying(),free=!modal.open||portable
 const axis=a=>!portable&&held.has(s.keys[a])||held.has('arrow'+a)
 let dx=Number(axis('right'))-Number(axis('left')),dy=Number(axis('down'))-Number(axis('up'))
 const l=Math.hypot(dx,dy)
 // Blend cadence while moving, but stop on key release without coasting.
 jog=(l||travel.length)&&free?limit(jog+(held.has('shift')?6:-9)*dt):0
 const trail=Discover.rooms[s.room]?.trail
 const heading=dx||Math.sign((travel[0]?.x??p.x)-p.x)
 const speed=(s.slow?73:166)*(1+.55*jog)*(trail?trail.pace(p.x,heading,v.t,s):1)
 const prev={x:p.x,y:p.y}
 let action=null
 // Finish the short turn around the sign while forward is held. Steering
 // back into the driveway cancels the turn like any other walk.
 const turning=s.room==='yard'&&target?.id==='path'&&dx>=0&&dy<=0
 if(l>.1&&!turning&&free&&!busy){
  interrupt();stand();stopAlarm();motionTo=0
  dx/=l;dy/=l
  // Holding Up after a pickup walks around the end of the cabinet.
  if(s.room==='bed'&&!dx&&dy<0&&p.y>=498&&(p.x>=618||p.x<=272)){
   dx=p.x>=618?-1:1;dy=0
  }
  p.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'
  // Short sweeps catch narrow thresholds even on a slow frame. Keep
  // the attempted endpoint so an outward step still opens the door.
  const steps=Math.ceil(dt*speed/2.5),step=dt*speed/steps
  let x,y
  for(let i=0;i<steps;i++){
   x=p.x+dx*step;y=p.y+dy*step
   if(trail){trail.step(p,x,y);continue}
   if(dx&&coords(s.room,x,p.y))p.x=x
   else if(!dy)skirt('y',Math.sign(dx),step)
   if(dy&&coords(s.room,p.x,y))p.y=y
   else if(!dx)skirt('x',Math.sign(dy),step)
  }
  if(window.Discover?.handle('edge',s,field,dx,dy)||window.Discover?.rooms[s.room]){
   // New paths own their thresholds. A held arrow must never fall
   // through to an unrelated doorway in the house or on the lake.
  }else if(s.room==='deck'&&y>505&&p.y>490&&dy>.6){
   const mat=exits.deck.find(([,at])=>Math.abs(p.x-at)<99)
   if(mat){p.dir='down';change(mat[0],'edge')}
  }
  else if(s.room==='yard'){
   const path=House.yardPath
   const intoPath=dy<-.6&&p.x>=path.left&&y<=325
   const fromDrive=dx>.6&&dy<=0&&((x>=path.x&&p.y<=path.bottom)||x>roomWidth()-23)
   if(intoPath||fromDrive)request(byId('path'))
   else if(dy<-.6&&Math.abs(x-132)<41&&y<301)change('music','side')
  }
  else if(House.outdoors(s.room)){
   const edge=dx<-.6&&x<23?'left':dx>.6&&x>roomWidth()-23&&s.room==='trail'?'right':null
   if(edge){p.dir=edge;change(s.room==='trail'?(edge==='right'?'lake':'yard'):'trail','edge')}
  }
  else if(s.room!=='deck'){
   const left=dx<-.6&&x<58&&p.x<70&&p.y<345&&s.room!=='bed'
   const right=dx>.6&&x>900&&p.x>887&&p.y<330&&s.room!=='music'
   if(left||right){
    // Follow the jamb toward the clear gap when approaching it diagonally.
    const gateY=left?304:299
    p.y+=limit(gateY-p.y,-speed*dt,speed*dt)
    p.dir=left?'left':'right'
    if(Math.abs(gateY-p.y)<1)change(left?(s.room==='kitchen'?'bed':'kitchen'):(s.room==='bed'?'kitchen':'music'),'edge')
   }
   if(s.room==='music'&&!dy){
    // Skirt the stool between the doorways, then line up with the
    // narrow stretch of clear floor behind the arm of the sofa.
    const stool=dx>0?p.x>=90&&p.x<104:p.x>173&&p.x<=186
    if(stool&&p.y>290&&p.y<=308)p.y=Math.min(312,p.y+speed*dt)
    if(dx>0&&p.x>=850&&p.y>271&&p.y<339)p.y+=limit(296-p.y,-speed*dt,speed*dt)
   }
   if(s.room==='music'&&dx>.6&&x>900&&p.x>887&&p.y>284&&p.y<309){p.dir='right';change('yard','side')}
   const inside=s.room==='kitchen'?Math.abs(p.x-121)<30:s.room==='music'&&Math.abs(p.x-548)<47
   if(dy<-.7&&inside&&s.open[s.room]&&y<({kitchen:263,music:252})[s.room]){
    p.dir='up';change('deck','door')
   }
  }
 }else if(target?.id==='pet'&&!travel.length&&!dogRoute.length&&!modal.open&&!busy){
  action=target;interrupt()
 }else if(travel.length&&free&&!busy){
  moveObj(p,travel,target?.plate?Math.min(107,speed):speed*1.18,dt)
  if(!travel.length){action=target;interrupt()}
 }
 const travelDistance=dist(prev,p)
 const walk=travelDistance>.01
 if(walk){
  newcomer=false
  if(v.crossing?.enter)v.crossing=null
  // Use the actual path length. A blocked step is silent, and both
  // tapping and keyboard walking put a foot down on the same beat.
  const previous=stride
  if(v.t-lastWalk>.22)stride=0
  stride=(stride+Math.min(16+6*jog,travelDistance)/(109+14*jog))%1
  if(Math.floor(previous*2)!==Math.floor(stride*2)||v.t-lastWalk>.22){
   sound('step',.43+.095*jog,(p.x/roomWidth()-.5)*.4)
   if(onShore())shore.print(p,p.x-prev.x,p.y-prev.y)
  }
  lastWalk=v.t
 }
 if(action?.id==='dance')beginDance()
 else if(action)use(action)
 if(onShore()&&!modal.open){
  shore.tick(dt)
  if(walk&&shore.aiming())shore.cancel()
 }
 if(s.room==='trail'&&walk&&Math.abs(p.x-725)<254&&!fx.scatter&&!s.calm){
  fx.scatter=v.t
  sound('bird',.45)
 }
 const outdoors=House.outdoors(s.room)
 const playing=window.RoomMusic?.pose()
 const sipLeft=p.seat&&motion==='drink'&&motionTo>v.t?motionTo-v.t:0
 const supper=(atBeachChair()||p.seat==='resting'&&s.room==='deck')&&motion==='supper'&&motionTo>v.t
 resolveContact()
 const hike=!!Discover.rooms[s.room]?.trail||s.room==='refuge'
 const alpine=hike&&s.room!=='ravine'
 v.player={dir:p.dir,playing,alpine,patTime:motion==='pet'&&motionTo>v.t&&v.t-fx.pat<1.48?v.t-fx.pat:null,jacket:s.jacket||alpine,boots:(outdoors||workRooms.has(s.room))&&s.boots||hike,calm:s.calm,bed:p.seat==='bed',
  pouring:s.room==='kitchen'&&fx.waterObject==='bowl'&&fx.water>v.t&&motion==='reach',
  listening:!playing&&s.room==='music'&&s.source!=='off'&&(s.source!=='desk'||s.patch.step)&&v.t-lastWalk>11,
  pose:p.seat?(sipLeft&&!atCupSeat()&&!outdoors&&s.room!=='sauna'&&s.room!=='deck'?'drink':'sit'):walk&&!action?'walk':motionTo>v.t?motion:'stand',
  breakfast:p.seat==='kitchen'&&motion==='breakfast'&&motionTo>v.t?fx.breakfast:null,
  supper:supper?fx.supper:null,
  carryingTea:target?.carryingTea,
  plate:atBeachChair()?s.fishing.shore||fx.shoreDish:target?.plate,
  sipLeft:supper||motion==='breakfast'&&p.seat==='kitchen'?Math.max(0,motionTo-v.t):sipLeft,t:v.t,stride,record:!playing&&s.recordHand,mug:!playing&&(s.cup==='hand'||!!target?.carryingTea),duck:!playing&&s.duck.room==='hand'}
 standing()
 if(v.player.pose==='dress'){
  if(fx.clothes==='wardrobe'){
   v.player.pose='reach'
   v.player.grip={angle:s.calm ? .97 : .95*limit(Math.min(.81-motionTo+v.t,motionTo-v.t)*4)}
  }else v.player.pose='kneel'
 }
 if(motion==='pickup'&&motionTo>v.t){
  if(p.seat)v.player.handoff=FieldHands.seated(fx.grip,v.t,s.calm)
  else if(!walk||action)Object.assign(v.player,FieldHands.pose(fx.grip,v.t,s.calm))
 }
 if(motion==='drink'&&motionTo>v.t&&s.cup!=='hand')v.player.cupState=fx.drink
 if(v.player.pose==='toast'){
  const u=1.48-(motionTo-v.t)
  Object.assign(v.player,{pose:u<.72?'reach':'eat',snack:'toast',inHand:u>=.33,
   liftSnack:s.calm?.88:Math.min(1,u/.29)*(.97-.31*limit((u-.35)/.37)),bitten:u>=.86})
 }
 updateDog(dt,walk&&!p.seat,walk&&!s.slow&&!fetching&&!p.seat?jog:0,travelDistance/dt)
 if(v.dance)danceStep(dt)
 if(shore.dogBusy())v.pet={...v.pet,x:d.x,y:d.y}
}
function houseTick(dt){
 s.elapsed+=dt;v.time=s.elapsed
 // A lit stone can warm while you walk the deck. A pizza left in the oven pauses.
 if(s.pizza.fire&&s.pizza.phase!=='bake')PizzaFire.tick(s.pizza.fire,dt)
 if(s.plugged)s.battery=Math.min(100,s.battery+dt*.19)
 if(s.room==='lake'&&!s.calm&&s.minute>394&&s.minute<1084&&s.rain<.4&&(!modal.open||window.CedarFilm?.watching)){
  if(!fx.flyby)fx.flyby=v.t+14
  if(v.t>=fx.flyby){
   fx.plane=v.t;fx.flyby=v.t+105+Math.random()*48
   sound('seaplane',.52)
  }
 }
 const home=['bed','kitchen','music','deck'].includes(s.room)
 if(!s.calm&&opened&&v.t%82>=2&&(v.t-dt)%82<2)sound('train')
 // It stays the hour each climb is painted in for as long as it takes.
 if(!s.hold&&!s.alarm&&!Discover.rooms[s.room]?.climb){
  const early=!turnSoon()
  s.minute+=dt*2/3
  if(early&&turnSoon()&&valleyRooms.includes(s.room))paintAhead()
  if(s.minute>=1440){s.minute-=1440;ValleyDay.nextDay(s)}
 }
 const air=ValleyDay.at(s),speed=s.weather==='drift'?dt*.08:dt*.63
 s.rain+=limit(air.rain-s.rain,-speed,speed)
 if(air.storm>.3&&air.thunder>=0&&air.thunder<dt&&v.t>(fx.thunder||0)){
  fx.thunder=v.t+9
  sound('thunder',air.storm*(House.outdoors(s.room)||s.room==='deck'?1:.54),Math.sin(s.elapsed)*.43)
  if(!modal.open&&d.room===s.room&&!fetching&&!shore.dogBusy()&&!d.bed&&!d.couch&&!p.seat&&!target){
   dogDestination(p.x+(d.x<p.x?-48:48),p.y+11)
   dogMood='tilt';moodEnd=v.t+3.8;nextDog=v.t+12
  }
 }
 if(s.birdLeft>0)s.birdLeft=Math.max(0,s.birdLeft-dt)
 // Wait until the stream stops before putting his nose into the dish.
 if(s.room!=='kitchen'||fetching){fx.drinkAt=0;fx.laps=0}
 if(s.bowlLeak&&s.elapsed>=s.bowlLeak){
  s.bowl=false;fx.drinkAt=fx.laps=0;delete s.bowlLeak
 }
 if(s.bowl&&fx.drinkAt&&v.t>=fx.drinkAt&&d.room==='kitchen'){
  if(v.t-fx.drinkAt>8)fx.drinkAt=0
  else if(dist(d,bowl.drink)<2){
   const pot=PotteryHome.at(s,'dog')
   fx.lapTime=pot?pot.laps*.47+.25:2.13
   fx.watch={dir:'left',until:v.t+fx.lapTime,pose:'sniff',room:s.room}
   fx.drinkAt=0;fx.laps=v.t+fx.lapTime;fx.lap=v.t+.32
   if(pot?.spill>.12){fx.slop=v.t+fx.lapTime;sound('drop',.31,-.36)}
  }else if(!dogRoute.length){dogDestination(bowl.drink.x,bowl.drink.y);react('water')}
 }
 if(fx.laps&&s.bowl){
  if(dist(d,bowl.drink)>4)fx.laps=0
  else if(v.t>fx.laps){s.bowl=false;delete s.bowlLeak;fx.laps=0;react('pet')}
  else if(v.t>fx.lap){sound('sip',.33,-.3);fx.lap+=.47}
 }
 if(s.kettleUntil>0&&s.elapsed>=s.kettleUntil){
  if(home)sound('kettle',s.room==='kitchen'?.76:.26);s.kettleUntil=0;fx.boil=v.t+3
  s.discover.hotWater=s.elapsed+120
  if(s.room==='kitchen'&&s.discover.teaFavorite&&s.cup!=='hand')toast('The kettle’s ready for '+s.discover.teaFavorite.name+'.')
  save()
 }
 if(s.toasting&&s.elapsed>=s.toasting){
  s.toasting=0;s.toastReady=true;fx.pop=v.t;save();if(home)sound('pop',s.room==='kitchen'?.9:.36)

 }
 if(s.room==='music'&&s.patch.step&&s.source==='desk'&&v.t>(fx.note||0)&&Sound.phase()>.49&&Sound.phase()<.51){
  fx.note=v.t+28;react('note')
 }
}
const game=$('#game'),menu=$('#pocket'),more=$('#more'),narrow=matchMedia('(max-aspect-ratio:1/1)')
// Home Screen apps can restore a magnified visual viewport. Keep the
// stage, HUD and thumb controls together without changing the camera.
const climbViewport=window.visualViewport
function fitClimb(){
 const v=climbViewport
 if(!v)return
 if(v.scale<=1.01||!Discover.rooms[s.room]?.climb||!matchMedia('(pointer:coarse)').matches){
  game.style.removeProperty('--climb-fit');return
 }
 const w=game.offsetWidth,h=game.offsetHeight
 if(!w||!h)return
 const scale=Math.min(1,v.width/w,v.height/h)
 const dx=v.pageLeft+v.width/2-game.offsetLeft-w/2,dy=v.pageTop+v.height/2-game.offsetTop-h/2
 game.style.setProperty('--climb-fit',`translate(${dx}px,${dy}px) scale(${scale})`)
}
// A turn can send orientationchange, window resize and visualViewport
// resize in separate frames. Clear the old grip once. A thumb placed
// on the new layout must survive late reports of those same dimensions.
let climbFrame=''
function refitClimb(e){
 if(!Discover.rooms[s.room]?.climb)return
 const v=climbViewport
 const frame=[innerWidth,innerHeight,v&&Math.round(v.width),v&&Math.round(v.height),v?.scale].join('/')
 if(frame!==climbFrame||e?.type==='orientationchange'||e?.type==='pageshow'){
  if(climbFrame)resetInput()
  climbFrame=frame
 }
 fitClimb()
}
climbViewport?.addEventListener('resize',refitClimb)
for(const type of ['orientationchange','resize','pageshow'])window.addEventListener(type,refitClimb)
// WebKit can interpret two thumbs on different controls as a page pinch.
function climbGesture(e){
 if(e.type==='touchstart'&&!modal.open)refitClimb(e)
 if(e.cancelable&&!modal.open&&(!e.touches||e.touches.length>1))e.preventDefault()
}
function climbSurface(active){
 // Keep blocking listeners off the document outside the climbing rooms.
 for(const type of ['touchstart','touchmove','gesturestart','gesturechange']){
  if(active)document.addEventListener(type,climbGesture,{capture:true,passive:false})
  else document.removeEventListener(type,climbGesture,true)
 }
 if(active)climbViewport?.addEventListener('scroll',fitClimb)
 else climbViewport?.removeEventListener('scroll',fitClimb)
 climbFrame=''
 if(active)refitClimb()
 else fitClimb()
}
let lastInput=0,cameraX=0,looking=false,lastRoom=''
function camera(dt,snap=false){
 const width=roomWidth()
 if(lastRoom!==s.room){
  const previous=lastRoom
  snap=true;looking=false;lastRoom=s.room
  // Size the stage from the same width as the canvas. An optional room
  // flag can be undefined, which makes DOMTokenList.toggle flip on entry.
  stage.classList.toggle('panorama',width===1920)
  stage.classList.toggle('granite',width===1584)
  stage.classList.toggle('trail',width===1440)
  stage.classList.toggle('teastudio',width===1620)
  stage.classList.toggle('lookout',width===1620&&!!window.MountainArrival?.places[s.room])
  game.classList.toggle('reels',s.room==='lodge')
  game.classList.toggle('technical',!!Discover.rooms[s.room]?.traverse)
  if(Discover.rooms[previous]?.climb||Discover.rooms[s.room]?.climb)climbSurface(!!Discover.rooms[s.room]?.climb)
 }
 if(!narrow.matches&&width===960){
  if(stage.style.transform)stage.style.transform=''
  v.viewCenter=null;v.viewLeft=0;cameraX=0;return
 }
 const scale=stage.clientWidth/width,extent=Math.min(width,game.clientWidth/scale)
 if(!scale)return
 const viewX=Discover.rooms[s.room]?.viewX
 if(viewX)cameraX=viewX(extent,dt,snap)
 else if(!looking){
  const center=target?target.x:p.x
  let anchor=p.x+limit((center-p.x)*.4,-32,32)
  // Keep the dog beside either chair in shot as the table closes.
  if(s.room==='gameroom'&&p.seat==='resting')anchor+=Math.sign(480-p.x)*limit(extent/2-96,0,177)
  if(s.room==='lodge'&&p.seat==='resting')anchor=486
  if(s.room==='camp'&&s.discover.campFinale&&Math.abs(p.x-337)<25)anchor-=Math.min(110,Math.max(0,420-extent/2))
  if(s.room==='deck'&&p.seat==='resting')anchor+=Math.min(77,extent*.26)
  if(s.room==='sauna'&&p.seat==='resting')anchor+=Math.min(64,Math.max(0,288-extent*.5),extent*.27)
  // Leave the trail marker in frame next to the chair on a narrow phone.
  if(s.room==='lake'&&!target&&p.x<260)anchor-=Math.min(62,Math.max(0,177-extent*.5)) * limit((260-p.x)/83)
  if(fetching&&!s.calm){
   const f=fx.flying
   const ball=f?f.x0+(f.x1-f.x0)*limit((v.t-f.begin)/.7):s.duck.room==='dog'?d.x:s.duck.x
   anchor=ball*.59+p.x*.41
  }
  if(shore.active())anchor=shore.focus(anchor)
  // Bring a doorway into view as he heads for it on a portrait phone.
  if(!p.seat)for(const [,x,,side] of exits[s.room]){
   if(side===p.dir)anchor+=Math.sign(x-p.x)*limit(extent*.95-Math.abs(x-p.x),0,64)
  }
  // Leave a sliver of the next bend visible on a portrait phone.
  if(s.room==='lake'&&!target&&p.x>690)anchor+=Math.min(73,(p.x-690)*.6)
  const goal=limit(anchor-extent*.5,0,width-extent)
  cameraX+=(goal-cameraX)*(snap||s.calm?1:1-Math.exp(-dt*8))
 }
 cameraX=limit(cameraX,0,width-extent)
 // Use the same rounded translation as the rendered camera. A walker
 // moving within the viewport cannot displace the scenery by himself.
 const density=window.devicePixelRatio||1
 const scroll=Math.min(stage.clientWidth-game.clientWidth,Math.round(SceneRaster.snap(cameraX)*scale*density)/density)
 v.viewLeft=scroll/scale
 v.viewCenter=v.viewLeft+extent*.5
 const tr='translateX('+(-scroll)+'px)'
 if(stage.style.transform!==tr)stage.style.transform=tr
}
function toggleMenu(visible){
 menu.hidden=!visible;more.setAttribute('aria-expanded',visible)
 if(visible)resetInput()
}
bindTap(more,()=>toggleMenu(menu.hidden))
// The dark between two rooms covers the corner buttons for a moment. A
// tap on the menu or the journal there waits until he is through.
let early=null
$('#curtain').onclick=e=>{
 early=[more,$('[data-act="journal"]')].find(btn=>{
  const b=btn?.getBoundingClientRect()
  return b?.width&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom
 })||early
 if(!busy)lateTap()
}
function lateTap(){
 const btn=early
 early=null
 if(btn&&!modal.open)btn.click()
}
document.addEventListener('pointerdown',e=>{
 lastInput=v.t;byKeys=false
 if(!menu.hidden&&!menu.contains(e.target)&&!more.contains(e.target)){
  toggleMenu(false)
  if(e.target===canvas)e.stopPropagation()
 }
},true)
game.addEventListener('pointermove',()=>{lastInput=v.t})
// Use the original walk, pick-up and aim sequence. Tapping the lit
// button again releases the throw, just like Space. Tapping the water
// or flicking from the beach still gives full control over the throw.
function beachAction(kind){
 if(shore.aiming()){if(shore.item===kind)shore.key(' ');return}
 field.act(s.room==='spring'?'poolBall':kind)
}
const actions={
 home(){
  panel('Teleport home?','home',
   '<p>You and your dog will return to the bedroom without skipping time.</p>'+
   '<div class="h-row">'+button('stay','Stay here')+button('return','Teleport home',null,'class="primary"')+'</div>',
   {stay:close,return(){close();change('bed','home')}},'small',
   container=>{container.querySelector('[data-do=stay]').focus()})
 },
 dance,
 carry:()=>{if(s.duck.room==='hand')toss();else if(s.cup==='hand')sip()},
 ball:()=>beachAction('ball'),stone:()=>beachAction('stone'),
 turntable:()=>{if(s.recordHand&&s.room==='music')field.act('turntable')},
 stop:()=>Tape.stop(),
 journal:()=>Journal.open(s,field),
 line:()=>Upperline.board(s,field),
 binoculars:()=>{
  const site=window.CedarBirds?.homeOrHabitat(s)
  if(site)device(site==='home'?'look':'birding')
 },
 settings,controls,camera:()=>CedarFilm.open(s,field),
 full:fullscreen,tape:()=>device('tape'),sky,sound:()=>{
  s.muted=!s.muted
  if(!s.muted&&s.volume===0)s.volume=.65
  preferences();updateMix();save();toast(s.muted?'Sound off':'Sound on',1000)
 }
}
for(const btn of document.querySelectorAll('[data-act]')){
 const run=()=>{
  if(busy||!ready||modal.open||btn.hidden||btn.disabled)return
  // A key step or a touch held across the reach boundary can happen
  // between two UI updates. Only dispatch an action that still applies.
  if(btn.parentNode.id==='quick'){
   QuickTools.refresh(s,shore,field.canThrow(),target,danceMode())
   if(btn.hidden||btn.disabled)return
  }
  toggleMenu(false)
  // Return Space to the scene after a pointer tap. A keyboard user
  // who tabbed to the button keeps focus until they walk away.
  if(btn.parentNode.id==='quick'&&!btn.matches(':focus-visible'))btn.blur()
  actions[btn.dataset.act]()
  QuickTools.refresh(s,shore,field.canThrow(),target,danceMode())
 }
 if(menu.contains(btn))btn.onclick=run
 else bindTap(btn,run,btn.parentNode.id==='quick')
}
bindTap($('#sky'),sky)
function at(e){
 const b=canvas.getBoundingClientRect()
 return point(limit((e.clientX-b.left)*roomWidth()/b.width,0,roomWidth()),limit((e.clientY-b.top)*540/b.height,0,540)+(Discover.rooms[s.room]?.viewY?.(s,v)||0))
}
function exitAt(pt,playing=false){
 const ex=exits[s.room]?.find(([,x,,d])=>d==='down'?pt.y>(playing?400:469)&&Math.abs(pt.x-x)<99:Math.abs(pt.x-x)<40&&pt.y>92&&pt.y<353)
 if(ex)return House.passage(ex[0],ex[3],ex[1])
}
function walkTo(pt){
 interrupt()
 stand();stopAlarm()
 motionTo=0
 travel=route(s.room,p,pt)
}
// On the trail, scroll the stage on the frame that repaints the inlet.
// Moving just the CSS transform between frames drags the whole lake.
function panTo(x){
 looking=true;cameraX=x
 if(s.room!=='trail'||s.trailArt!=='refined')camera(0)
}
// On a wide screen the full deck is still twice the viewport. A
// trackpad or wheel can scout ahead. Walking takes the camera back.
canvas.addEventListener('wheel',e=>{
 if(roomWidth()===960||busy||modal.open||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 const pixels=delta*(e.deltaMode===1?20:e.deltaMode===2?game.clientWidth:1)
 panTo(cameraX+pixels*roomWidth()/stage.clientWidth)
},{passive:false})
// A touch can open an instrument directly under the player's finger.
// The release belongs to the room. Do not click a new key or Record.
canvas.addEventListener('touchend',e=>{
 if(modal.open&&e.cancelable)e.preventDefault()
},{passive:false})
// Safari reports every pixel a fingertip rolls during a tap. Allow for that
// before calling it a drag, or a tap on a doorway only nudges the view.
const tapSlop=e=>e.pointerType==='touch'?14:6
canvas.onpointerdown=e=>{
 if(!ready||busy||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 const pt=at(e),item=hit(pt.x,pt.y)
 const pick=s.room==='lake'&&(item?.id==='ball'||item?.id==='stone')?item:null
 tap={point:pt,rods:item?.id==='chime'&&s.room==='deck'&&Math.abs(p.x-100)<122,linen:item?.id==='drape',id:e.pointerId,drag:false,last:0,client:e.clientX,clientY:e.clientY,camera:cameraX,pick,cast:shore.aiming(),start:performance.now()}
}
canvas.onpointerleave=()=>{hovering=null}
canvas.onpointermove=e=>{
 byKeys=false
 hovering=e.pointerType==='mouse'&&!e.buttons?{clientX:e.clientX,clientY:e.clientY}:null
 if(!ready||busy||modal.open)return
 const pt=at(e)
 Discover.rooms[s.room]?.feel?.(pt,s,v)
 if(tap&&e.pointerId===tap.id){
  if(Discover.rooms[s.room]?.touch)return
  if(tap.rods&&Math.abs(pt.x-98)<55&&pt.y<178){
   if(Math.abs(pt.x-tap.point.x)>3)tap.drag=true
   if(tap.drag)Perch.strike(s,v,field,pt.x)
   return
  }
  if(tap.linen&&s.room==='bed'){
   if(!tap.drag&&Math.abs(pt.x-tap.point.x)>8){tap.drag=true;sound('cloth',.58)}
   if(tap.drag)Linen.grab(s,tap.point.x,pt.x)
   return
  }
  if(tap.cast||tap.pick){
   tap.drag=dist(tap.point,pt)>10
   if(tap.cast&&tap.drag)shore.aim(pt)
   return
  }
  if(narrow.matches){
   // A swipe up the track can drift sideways a little on a phone.
   // Keep intentional horizontal pans separate from following the path.
   const upTrail=s.room==='yard'&&pt.x>=House.yardPath.left&&tap.point.y-pt.y>Math.abs(pt.x-tap.point.x)
   const slide=e.clientX-tap.client
   if(!tap.drag&&!upTrail&&Math.abs(slide)>tapSlop(e)){
    tap.drag=true
    // Pan from here, so the room does not jump by the slack.
    tap.client=e.clientX;tap.camera=cameraX
   }
   if(tap.drag)panTo(tap.camera+(tap.client-e.clientX)*roomWidth()/stage.clientWidth)
   return
  }
  if(dist(tap.point,pt)>9&&Math.hypot(e.clientX-tap.client,e.clientY-tap.clientY)>tapSlop(e))tap.drag=true
  if(tap.drag&&v.t>tap.last+.046){walkTo(pt);tap.last=v.t}
 }
}
canvas.onpointerleave=()=>Discover.rooms[s.room]?.feel?.(null,s,v)
canvas.onpointercancel=()=>{if(tap?.linen)Linen.release(s,false);tap=null;canvas.onpointerleave()}
canvas.onpointerup=e=>{
 if(!tap||tap.id!==e.pointerId)return
 const pt=at(e),o=hit(pt.x,pt.y)
 if(shore.dogBusy()&&!shore.aiming()){
  // Wander the beach while the dog fetches. Only doors take a tap.
  if(!tap.drag){
   const door=beachDoors.has(o?.id)?o:exitAt(pt)
   if(door)request(door);else walkTo(pt)
  }
  tap=null;return
 }
 if(!tap.drag&&s.discover.binoculars&&Alpine.watchAt(s,v,tap.point)){
  tap=null;looking=false;actions.binoculars();return
 }
 // The camera follows moving floes and ledges even while a finger is
 // still. Measure the gesture in screen space, the target in world space.
 const touchRoom=Discover.rooms[s.room]
 if(touchRoom?.touch){
  const scale=540/canvas.getBoundingClientRect().height
  const gesture={dx:(e.clientX-tap.client)*scale,dy:(e.clientY-tap.clientY)*scale}
  if(touchRoom.touch(pt,tap.point,s,v,field,gesture)){tap=null;looking=false;return}
 }
 if(tap.rods&&tap.drag){tap=null;return}
 if(o?.id==='chime')o.tube=pt.x
 if(tap.linen&&tap.drag){Linen.release(s,true);save();tap=null;return}
 if(tap.cast&&shore.aiming()){
  if(pt.y<379||tap.drag)shore.cast(pt,tap.point,performance.now()-tap.start)
  else {shore.cancel();if(o)request(o);else walkTo(pt)}
  tap=null;return
 }
 if(tap.pick&&tap.drag&&pt.y<379){
  const what=tap.pick;what.throwTo={pt,from:tap.point,ms:performance.now()-tap.start}
  tap=null;request(what);return
 }
 if(tap.drag&&narrow.matches){tap=null;return}
 if(s.room==='deck'&&o?.id==='look')o.x=limit(pt.x,282,1660)
 looking=false
 if(tap.drag&&o?.id!=='path')walkTo(pt)
 else if(o)request(o)
 else{
  // The entire visible jamb or doormat accepts a tap, even on a small phone.
  const ex=exitAt(pt)
  if(ex)request(ex)
  else walkTo(pt)
 }
 tap=null
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 unlock()
 if(!ready)return
 const key=e.key.toLowerCase()
 if(busy){
  // Between rooms. A key pressed in the dark still counts on the far side,
  // without waiting for the keyboard to repeat it.
  if(e.repeat||modal.open)return
  if(key==='j')early=$('[data-act="journal"]')
  else if(key==='m')actions.sound()
  else if(['arrowup','arrowleft','arrowright','arrowdown',s.keys.left,s.keys.right,s.keys.up,s.keys.down].includes(key))held.add(key)
  else return
  e.preventDefault()
  return
 }
 lastInput=v.t;byKeys=true;hovering=null
 if(!menu.hidden){
  if(key==='escape'){toggleMenu(false);e.preventDefault();return}
  if(['tab','enter',' '].includes(key))return
  toggleMenu(false)
 }
 if(modal.open){
  if(key!=='escape'&&e.target.matches?.('input,textarea,[contenteditable=true]'))return
  if(window.RoomMusic?.carrying()&&key.startsWith('arrow')&&(!e.shiftKey||held.has(key))){
   e.preventDefault();looking=false;held.add(key);return
  }
  if(key==='escape'){e.preventDefault();if(!UI.current?.key?.(e))close()}
  else if(UI.current?.key?.(e))e.preventDefault()
  return
 }
 if(key==='tab'||(['enter',' '].includes(key)&&e.target instanceof HTMLButtonElement))return
 if(s.room==='deck'&&Math.abs(p.x-100)<66&&p.y<421&&'12345'.includes(key)){
  e.preventDefault();if(!e.repeat)Perch.strike(s,v,field,87+6*(Number(key)-1));return
 }
 if(s.room==='meadow'&&p.seat&&key===' '){e.preventDefault();request(byId('meadowSwing'));return}
 if(e.target.closest?.('#quick')&&(key.startsWith('arrow')||[s.keys.left,s.keys.right,s.keys.up,s.keys.down].includes(key)))e.target.blur()
 if(shore.active()&&shore.key(key,e)){e.preventDefault();return}
 // Art comparison keys belong to the trials. In the regular game a stray
 // H or G would swap the look of the room. Settings has the same choices.
 // Keep a panned view in place when comparing the same part of a room.
 const compare=trial&&key==='h'&&artRooms[s.room]&&!Object.values(s.keys).includes(key)
 const compareWalk=trial&&key==='g'&&!window.Climb?.route.includes(s.room)&&!Object.values(s.keys).includes(key)
 if(!compare&&!compareWalk&&!(artRooms[s.room]&&(key==='shift'||key==='escape')))looking=false
 if(Discover.rooms[s.room]?.key?.(key,e,s,v,field)){e.preventDefault();return}
 if(key==='escape'){
  e.preventDefault()
  if(travel.length||v.dance)interrupt()
  else if(p.seat&&!s.alarm)stand()
  else settings()
  return
 }
 if(['arrowup','arrowleft','arrowright','arrowdown',s.keys.left,s.keys.right,s.keys.up,s.keys.down,'shift'].includes(key)){
  // Ignore OS repeats when changing between climbing and walking.
  if(e.repeat&&!held.has(key)&&(Discover.rooms[s.room]?.climb||window.Alpine?.rooms[s.room])){e.preventDefault();return}
  if(key!=='shift'&&(v.dance||target?.id==='dance'))interrupt()
  e.preventDefault();held.add(key)
  // A doorway clears input. Holding Shift through it still affects the
  // next directional event, even on keyboards that repeat only the arrow.
  if(e.shiftKey)held.add('shift')
  return
 }
 if(e.repeat)return
 if(compareWalk){
  e.preventDefault()
  s.gait=s.gait===2?1:2
  toast('Walk cycle · '+walkLabels[s.gait])
  save()
  return
 }
 if(compare){
  e.preventDefault()
  const {name,labels}=artRooms[s.room],art=name+'Art'
  if(name==='bedroom')BedroomStyle.toggle(s,e.shiftKey)
  else{
   const choices=Object.keys(labels)
   s[art]=choices[(choices.indexOf(s[art])+(e.shiftKey?-1:1)+choices.length)%choices.length]
  }
  toast(labels[s[art]]+' '+artTitle(s.room).toLowerCase())
  save()
  return
 }
 if(key==='z'&&s.room==='music'){e.preventDefault();dance();return}
 const action={j:actions.journal,...(window.Climb?.route.includes(s.room)?{g:actions.line}:{}),...(s.discover.binoculars?{n:actions.binoculars}:{}),...(s.cup==='hand'?{v:sip}:{}),t:sky,...(s.discover.recorder?{r:Tape.status().recording?actions.stop:actions.tape}:{}),...(s.discover.camera?{p:actions.camera}:{}),f:fullscreen,m:actions.sound,'?':controls,[s.keys.call]:callDog,[s.keys.use]:interact,' ':interact,enter:interact}
 if(action[key]){e.preventDefault();action[key]()}
})
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',resetInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();resetInput()}updateMix();lastFrame=performance.now()})
window.addEventListener('pagehide',()=>{if(Discover.rooms[s.room]?.climb)resetInput();save()})
let lastFrame=0
function stopDrawing(error){
 if(!ready)return
 ready=false
 clearTimeout(displayTimer);unveil()
 CedarStart.interrupted(error)
}
// Safari can evict the drawing surface while a tab is in the background.
// Let it come back without ticking the simulation or saving blind movement.
canvas.addEventListener('contextlost',()=>{
 displayLost=true
 held.clear();tap=null
 if(ready)displayTimer=setTimeout(()=>stopDrawing(Error('Display unavailable')),3500)
})
canvas.addEventListener('contextrestored',()=>{
 displayLost=false
 clearTimeout(displayTimer)
 lastFrame=performance.now()
})
function paint(){
 if(displayLost)throw Error('Display unavailable')
 try{Scene.render(s,v)}
 catch(error){
  // Discard any unbalanced clips and transforms from an interrupted
  // frame. Retry just the drawing, never the movement or room entry.
  if(displayLost||error.name!=='InvalidStateError')throw error
  canvas.width=canvas.width
  Scene.render(s,v)
 }
 if(window.CedarFilm?.afterPaint){
  CedarFilm.afterPaint(Math.min(.1,v.t-lastFilmPaint))
  lastFilmPaint=v.t
 }
 window.Surround?.draw(game,stage,canvas,s.room,performance.now())
 if(pendingEntry){pendingEntry=false;entered=true;save()}
}
// The first picture of a room is its slowest. Lift the curtain a frame
// later, or that picture uses up the whole fade and the room snaps in.
let entered=false
function unveil(){
 entered=false
 $('#curtain').classList.remove('drawn')
 if(v.crossing)v.crossing.at=performance.now()
}
let lastFilmPaint=0
function draw(ts){
 if(!ready)return
 requestAnimationFrame(draw)
 if(displayLost)return
 if(entered)unveil()
 try{advance(ts)}catch(error){stopDrawing(error)}
}
function advance(ts){
 const elapsed=ts-lastFrame
 // Leave scheduling slack so 60 Hz screens don't discard every other frame.
 if(document.hidden||elapsed<1000/60-1)return
 const dt=limit(elapsed/1000,.001,.069);lastFrame=ts
 v.t+=dt;v.dt=dt
 houseTick(dt)
 // He keeps running while the curtain comes across the end of a climb.
 if(busy&&!pendingEntry&&Discover.rooms[s.room]?.climb)updatePlayer(dt)
 if(!busy){
  updatePlayer(dt)
  window.Discover?.each('tick',s,v,field,dt)
 }
 settle()
 camera(dt)
 saveDelta+=dt;soundDelta+=dt
 // Writing the whole house down takes long enough to see at speed.
 if(saveDelta>3.3&&!Discover.rooms[s.room]?.steady)save()
 if(soundDelta>.085){updateMix();updateUI()}
 FieldNotices.tick(s,v,busy||v.t<motionTo||shore.active())
 // The finder composes the painted room, including moving actors. Other
 // close-ups that need a view through the window can run more slowly.
 const liveFinder=window.CedarFilm?.watching&&v.t-lastFilmPaint>=1/32
 const background=modal.open&&['panel','tape','stereo'].includes(modal.dataset.type)&&Math.floor(v.t*8)!==Math.floor((v.t-dt)*8)
 if(pendingEntry||!modal.open||liveFinder||background||window.RoomMusic?.pose()||!Scene.covers(v))paint()
}
function syncRecords(){
 Records.refresh()
 FieldCollections.sync(s)
 Records.reshelve(s)
 // Older sides have their date in the journal or in the transmitter's
 // log. Keep the earliest surviving entry, even if the disc airs again.
 const ledger=s.discover
 for(const side of Pressing.list()){
  const entry=ledger.journal?.days?.find(e=>e.id==='air-'+side.id)||
   [ledger.firstAir,ledger.onAir].find(e=>e?.id===side.id)
  if(entry)(ledger.airLog??={})[side.id]??={id:side.id,day:entry.day,minute:entry.minute}
 }
 if(Pressing.catalogReady&&s.discover.broadcast?.startsWith?.("cut-")&&!Pressing.find(s.discover.broadcast))s.discover.broadcast=null
}
let opening='assets'
async function boot(){
 if(CedarStart.failed)return
 preferences()
 CedarStart.stage('Loading the room…')
 SceneRaster.progress.tell=(done,asked)=>CedarStart.stage('Loading the room… '+done+' of '+asked)
 Pressing.restore(s).catch(error=>console.warn('Studio audio',error))
 Pressing.ready.then(()=>{
  // If the labels arrived first, the initial sync below already sees them.
  if(ready){syncRecords();updateUI();updateMix()}
 }).catch(error=>console.warn('Record shelf',error))
 const [first]=await Promise.all([loadRoom(s.room),Sprites.ready,window.poodleReady])
 SceneRaster.progress.tell=null
 if(CedarStart.failed)return
 if(!first){CedarStart.fail('The room couldn’t load. Check your connection.',null,opening);return}
 opening='records'
 syncRecords()
 opening='arrival'
 arrive(null)
 opening='controls'
 updatePlayer(.01);camera(1,true);updateUI();updateMix()
 opening='scene'
 paint()
 ready=true
 if(CedarStart.returning)save()
 CedarStart.finish();lastFrame=performance.now();requestAnimationFrame(draw)
 if(homeRooms.includes(s.room))warmHouse()
 if(s.room===trialRoom&&closeups[trialRoom]?.includes(activity)){
  if(activity==='binoculars'&&s.discover.binoculars)actions.binoculars()
  else if(activity==='guitar'||activity==='patch')request({...byId(activity),closeup:true})
  else request(byId(activity))
 }
}
boot().catch(error=>{
 const asset=error?.message?.match(/^Could not load ([a-z0-9-]+\.png)$/i)
 CedarStart.fail(asset?'Couldn’t load '+asset[1]+'. Check your connection.':'Couldn’t open the room. Your save hasn’t been changed.',error,opening)
})
})()
