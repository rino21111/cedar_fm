const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const source=file=>readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8')
const {ValleyDay}=runInNewContext(source('valleyday')+'\nwindow',{window:{}})
const {forecast,at,nextDay,setPressure}=ValleyDay

test('old locks and pressure without the glass revert to the daily forecast on load',()=>{
 const game=source('game')
 const init=game.slice(game.indexOf('const query='),game.indexOf('const roomWidth='))
 for(const weather of ['clear','rain','high','low']){
  const saved={room:'bed',p:{x:284,y:281},dog:{room:'bed'},day:4,minute:570,weather,rain:0}
  const s=runInNewContext(init+'\ns',{
   URLSearchParams,location:{search:''},window:{},BedroomStyle:{labels:{}},
   CedarStart:{},names:{bed:'Bedroom'},House:{beachChair:{x:0,y:0}},ValleyDay,
   matchMedia:()=>({matches:false}),localStorage:{getItem:()=>JSON.stringify(saved)}
  })
  assert.equal(s.weather,'drift')
  assert.equal(s.day,4)
  assert.equal(s.rain,at({day:4,minute:570}).rain)
  assert.equal(setPressure(s,'low'),false)
  assert.equal(setPressure(s,'high'),false)
 }
})

test('the weather glass shifts pressure for one day and preserves the next forecast and runoff',()=>{
 const seen={high:new Set(),low:new Set()}
 for(let day=1;day<=28;day++){
  const s={day,weather:'drift',discover:{sluiceOpen:true}}
  const today=forecast(s),tomorrow=forecast(s,1)
  for(const kind of ['rain','clear','storm'])assert.equal(setPressure(s,kind),false)
  for(const mode of ['high','low']){
   assert.ok(setPressure(s,mode))
   const front=forecast(s)
   seen[mode].add(front.kind)
   assert.equal(front.mm>0,mode==='low')
   assert.deepEqual(forecast(s,1),tomorrow)
   assert.equal(at({...s,minute:1160}).kind,front.kind)
   assert.ok(setPressure(s,'drift'))
   assert.deepEqual(forecast(s),today)
   setPressure(s,mode)
   const resumed=JSON.parse(JSON.stringify(s))
   assert.deepEqual(forecast(resumed),front)
   nextDay(resumed)
   assert.equal(resumed.weather,'drift')
   assert.deepEqual(forecast(resumed),tomorrow)
   assert.equal(resumed.runoff.at(-1).wet,mode==='low')
  }
 }
 for(const group of Object.values(seen))assert.ok(group.size>1)
})

test('outdoor things take the rain and dusk on their own paint, and are left alone in daylight and at night',()=>{
 const noop=()=>{},inks=[]
 const layer={canvas:{width:0,height:0},save:noop,restore:noop,setTransform:noop,clearRect:noop,beginPath:noop,rect:noop,clip:noop,
  fillRect(){inks.push([this.globalCompositeOperation,this.globalAlpha])}}
 const stage={canvas:{width:960,height:540},save:noop,restore:noop,setTransform:noop,getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),drawImage(...a){put=a.slice(1)}}
 let put
 const world={document:{createElement:()=>({getContext:()=>layer})},SceneRaster:{pixels:noop,prepare:noop}}
 world.window=world
 runInNewContext(source('weatherart'),world)
 const tint=(minute,rain,night=false)=>{
  let on
  inks.length=0
  world.WeatherArt.settle(stage,{minute,rain},night,g=>on=g)
  assert.equal(on,inks.length?layer:stage)
  assert.ok(inks.every(([mode])=>mode==='source-atop'))
  return inks.reduce((sum,[,a])=>sum+a,0)
 }
 assert.equal(tint(720,0),0)
 assert.equal(tint(1300,1,true),0)
 assert.ok(tint(720,1)>0)
 assert.ok(tint(1100,0)>tint(1080,0))
 assert.ok(tint(345,0)>0)
 // One corner of the view goes back exactly where it was taken from.
 world.WeatherArt.settle(stage,{minute:720,rain:1},false,noop,[900,40.5,100,60])
 assert.deepEqual(put,[0,0,60,61,900,40,60,61])
})
