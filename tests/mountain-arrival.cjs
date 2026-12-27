const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const read=f=>readFileSync(join(__dirname,'../js/'+f+'.js'),'utf8')
const ROUTE=['lanternwood','ravine','weepingstair','timberline','sleepingstones','starhollow','saddle','windward','crown','crest']
const next=id=>ROUTE[ROUTE.indexOf(id)+1]

function mountain(){
 const timers=[],days=[],plugs=[],rooms=Object.fromEntries(ROUTE.map(id=>[id,{title:id,height:4260,climb:!['ravine','timberline','saddle','crest'].includes(id)}]))
 const window={Climb:{next,trailhead:()=>'lanternwood'},ValleyDay:{nextDay(s){s.day++;days.push(s.day)},at:s=>({rain:s.day/10})}}
 const world={window,Climb:window.Climb,ValleyDay:window.ValleyDay,Discover:{rooms,add(p){plugs.push(p)}},document:{},
  setTimeout(f){timers.push(f);return timers.length},clearTimeout(n){if(n)timers[n-1]=null}}
 runInNewContext(read('mountain-arrival'),world)
 return {window,timers,days,enter:(s,from)=>plugs[0].enter(s,{},from),places:window.MountainArrival.places}
}

test('the clock goes with him up the trail, with one night out at High Saddle',()=>{
 const m=mountain(),s={room:'station',minute:566,day:3,rain:0}
 let from='station'
 for(const room of ROUTE){
  s.room=room;m.enter(s,from);from=room
  assert.equal(s.minute,m.places[room][0],room)
 }
 assert.deepEqual(m.days,[4]);assert.equal(s.rain,.4)
 // Higher at every stop, and later in each of the two days.
 const all=ROUTE.map(r=>m.places[r])
 for(let i=1;i<all.length;i++){assert.ok(all[i][1]>all[i-1][1]);if(ROUTE[i]!=='windward')assert.ok(all[i][0]>all[i-1][0])}
})
test('a held clock, a gondola or an old save keeps the hour it had',()=>{
 for(const [from,hold] of [['station',true],['crest',false],[null,false],['summit',false]]){
  const m=mountain(),s={room:'windward',minute:700,day:1,rain:0,hold}
  m.enter(s,from);assert.equal(s.minute,700,String(from));assert.deepEqual(m.days,[])
 }
 // The gondola runs at any hour, and he skis back to it at any hour.
 const m=mountain(),s={room:'crest',minute:1200,day:1,rain:0}
 m.enter(s,'station');assert.equal(s.minute,1200)
})
test('a slow climb never skips a day',()=>{
 const m=mountain(),s={room:'weepingstair',minute:1300,day:2,rain:0}
 m.enter(s,'ravine');assert.equal(s.minute,775);assert.equal(s.day,2)
})
test('the climb above is painted from the trail below it, and stops if he turns back',()=>{
 const m=mountain(),s={room:'ravine',minute:600,day:1,hold:true};let steps=0
 m.window.WeepingstairScene={warm:()=>++steps>=5}
 const run=()=>{for(let i=0;i<40;i++){const f=m.timers.findLast(Boolean);if(!f)return;m.timers.fill(null);f()}}
 m.enter(s,'lanternwood');run();assert.equal(steps,5)
 steps=0;m.enter(s,'lanternwood');s.room='yard';run();assert.equal(steps,0)
 // At the station it waits until he heads for the sign.
 m.window.LanternwoodScene=m.window.WeepingstairScene
 Object.assign(s,{room:'station',p:{x:300}});m.enter(s,'yard');run();assert.equal(steps,0)
 s.p.x=700;run();assert.equal(steps,5)
 // From one climb into the next, it waits until he is past halfway.
 m.window.CrownScene={warm:(s,aside)=>{assert.equal(aside,true);return ++steps>=5}}
 steps=0;Object.assign(s,{room:'windward',p:{x:300,y:4000}});m.enter(s,'saddle');run();assert.equal(steps,0)
 s.p.y=900;run();assert.equal(steps,5)
})
