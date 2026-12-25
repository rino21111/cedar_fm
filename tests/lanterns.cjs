// node --test tests/lanterns.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

const PLACES={lanternwood:'Lanternwood',weepingstair:'Weepingstair',sleepingstones:'Sleepingstones',starhollow:'Starhollow',windward:'Windward',crown:'Crown'}
function visit(id,saved){
 const noop=()=>{},held=new Set(),window={Windward:{pad:()=>null},MountainPad:()=>null},Discover={add(p){Object.assign(this,p)}}
 let place,saves=0
 const s={room:id,p:{},dog:{},keys:{use:'e',up:'w',left:'a',right:'d',down:'s',call:'c'},discover:saved?{[id]:saved}:{},calm:false,muted:true}
 const v={t:0},api={fx:noop,save(){saves++},toast:noop,go:noop}
 const world={window,Discover,Journal:{remember:noop},SceneRaster:{snap:n=>n,scale:4/3},matchMedia:()=>({matches:false}),document:{hidden:false}}
 const load=f=>runInNewContext(readFileSync(join(__dirname,`../js/${f}.js`),'utf8'),world)
 load('climb');load('mountain-ground');world.MountainGround=window.MountainGround;world.Climb={...window.Climb,place:def=>place=window.Climb.place(def)};load(id)
 window[PLACES[id]].enter(s,api,null)
 const tick=()=>{v.t+=1/60;Discover.rooms[id].traverse(s,v,api,1/60,held)}
 // Sets him down on a ledge as if he had just jumped to it
 const drop=i=>{const {a,camps}=place,c=camps[i];Object.assign(s.p,{x:c.x,y:c.y-24});Object.assign(a,{mode:'air',on:null,vx:0,vy:60,air:.3,cut:true});for(let k=0;k<40&&a.mode!=='ground';k++)tick();assert.equal(a.mode,'ground',`${id} ledge ${i}`)}
 return {s,place,tick,drop,saves:()=>saves}
}
for(const id of Object.keys(PLACES)){
 test(`${id} saves progress only at the designated lanterns`,()=>{
  const g=visit(id),{a,camps,lamps}=g.place,lit=lamps.map(c=>camps.indexOf(c))
  // The Chimney is the longest and has one more, on common ground
  assert.equal(lit.length,id==='starhollow'?5:4);assert.equal(lit[0],0);assert.equal(lit.at(-1),camps.length-1)
  for(let i=1;i<=lit.at(-2);i++){
   g.drop(i);assert.equal(a.home,i)
   const last=lit.filter(k=>k<=i).at(-1)
   assert.equal(a.rest,last);assert.equal(g.s.discover[id]?.home??0,last)
  }
  assert.equal(g.saves(),lit.length-2)
 })
 test(`${id}: a fall goes back to the last lantern, however far on he was`,()=>{
  const g=visit(id),{a,camps,lamps}=g.place,first=camps.indexOf(lamps[1])
  for(let i=1;i<first;i++)g.drop(i)
  assert.equal(a.home,first-1);g.place.fall()
  for(let k=0;k<120&&a.mode!=='ground';k++)g.tick()
  assert.equal(a.home,0);assert.ok(Math.abs(a.x-camps[0].x)<2&&Math.abs(a.y-camps[0].y)<8)
 })
 test(`${id}: landing on a ledge he had passed makes that the one he is on`,()=>{
  const g=visit(id),{a}=g.place
  g.drop(1);g.drop(2);g.drop(1);assert.equal(a.home,1);g.drop(2);assert.equal(a.home,2)
 })
 test(`${id}: a save from when every ledge had a lantern begins at the one below`,()=>{
  const {camps,lamps}=visit(id).place,lit=lamps.map(c=>camps.indexOf(c))
  // The Granite Wall had one more until the first two stretches became one.
  const moved=id==='weepingstair'?{4:5}:{}
  for(let i=0;i<camps.length;i++)assert.equal(visit(id,{home:i}).place.a.rest,moved[i]??lit.filter(k=>k<=i).at(-1))
 })
}
