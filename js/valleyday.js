// The gauge measures the lake at first light. A shower upstream today
// reaches the reservoir overnight. Setting the clock back never drains it.
window.ValleyDay=(()=>{
 'use strict'
 const profiles={
  fog:   ['Valley fog',  11,22,1019,0,'Mist lifting by midmorning'],
  still: ['Still water', 14,25,1024,0,'Light air on the lake'],
  heat:  ['High summer', 19,31,1016,0,'Hot and dry into dusk'],
  storm: ['Thunderheads',17,23, 997,26,'Thunder early and late'],
  dew:   ['After rain',  12,19,1010,5,'Showers clearing at dawn'],
  cold:  ['Cold snap',    4,15,1026,0,'Clear and crisp all day'],
  fair:  ['Sunbreaks',   15,24,1011,7,'A shower after lunch'],
  clear: ['Clear sky',   13,24,1021,0,'Clear through evening'],
  rain:  ['Steady rain', 12,16,1002,19,'Rain along the ridge']
 }
 // Weather fronts arrive in runs. Let the first morning stay golden.
 // Every week includes a dry spell and the cool air behind a front.
 const runs=[
  ['fog','still','heat','storm','dew','cold','fair'],
  ['still','fog','heat','fair','storm','dew','cold'],
  ['cold','still','fair','heat','fog','storm','dew'],
  ['fog','heat','still','storm','dew','fair','cold']
 ]
 const random=n=>((Math.imul(n^0x87341,1597334677)^Math.imul(n+9067,3812015801))>>>0)/4294967296
 const unit=x=>Math.max(0,Math.min(1,x))
 const ramp=(x,a,b)=>{const p=unit((x-a)/(b-a));return p*p*(3-2*p)}
 const dayOf=s=>Math.max(1,Math.floor(s.day||1))
 // Each pressure range draws one front per day. Returning to the glass
 // or rewinding the clock can't reroll it or change tomorrow's forecast.
 const fronts={low:['storm','dew','fair','rain'],high:['fog','still','heat','cold','clear']}
 function setPressure(s,mode){
  if(!s.discover?.sluiceOpen||!(mode==='drift'||Object.hasOwn(fronts,mode)))return false
  s.weather=mode
  return true
 }
 function kindAt(s,day){
  if(day<1)return 'rain'
  if(day===dayOf(s)){
   if(s.artTrial&&s.weather==='clear')return 'clear'
   if(s.discover?.sluiceOpen&&Object.hasOwn(fronts,s.weather)){
    const choices=fronts[s.weather]
    return choices[Math.floor(random(day*37+13)*choices.length)]
   }
  }
  const week=Math.floor((day-1)/7)
  return runs[week?Math.floor(random(week+6)*4):0][(day-1)%7]
 }
 function forecast(s,ahead=0){
  const day=dayOf(s)+ahead,kind=kindAt(s,day)
  const [title,lo,hi,p,mm,sky]=profiles[kind]
  const dv=Math.round(random(day*7)*4-2)
  return {day,kind,title,low:lo+dv,high:hi+dv,pressure:p+Math.round(random(day)*6-3),mm:mm?mm+dv:0,sky}
 }
 function dry(s,ahead=0){
  const d=dayOf(s)+ahead
  let nights=0
  for(let i=d-1;i>0&&i>=d-3;i--){
   const recorded=s.runoff?.find(e=>e.day===i)
   if(recorded?recorded.wet:profiles[kindAt(s,i)][4])break
   nights++
  }
  return nights
 }
 const low=(s,ahead=0)=>dry(s,ahead)>=2
 function gauge(s){
  if(low(s))return low(s,1)?'Low water':'Low water · rising overnight'
  if(low(s,1))return 'Falling · low by dawn'
  return dry(s)===1?'Lake falling':forecast(s).mm?'Lake rising':'Lake steady'
 }
 function nextDay(s){
  s.runoff=[...(s.runoff||[]).slice(-2),{day:dayOf(s),wet:!!forecast(s).mm}]
  s.day=dayOf(s)+1
  s.weather='drift'
 }
 let last,token
 function at(s){
  const k=kindAt(s,dayOf(s)),m=s.minute??640,t=s.elapsed||0
  const id=k+'|'+m+'|'+t+'|'+!!s.calm+'|'+s.day
  if(token===id)return last
  const daylight=ramp(m,292,405)*ramp(m,1200,1060)
  const shift=Math.floor(random(dayOf(s))*32)
  const fog=k==='fog'?Math.max(ramp(m,610+shift,400),.48*ramp(m,1070,1280)):0
  const still=k==='still'?1:0
  const dew=k==='dew'?ramp(m,960,430):0
  const heat=k==='heat'?.37+.63*ramp(m,350,750)*ramp(m,1260,957):0
  const cold=k==='cold'?1-.59*ramp(m,420,710)*ramp(m,1120,860):0
  let rain=0,storm=0
  if(k==='storm'){
   storm=Math.max(ramp(m,645+shift,476),ramp(m,846,995+shift)*ramp(m,1380,1197))
   rain=.14+.82*storm
  }
  if(k==='fair')rain=.79*ramp(m,753+shift,820+shift)*ramp(m,998,900)
  if(k==='rain')rain=.86+.13*Math.sin(t/27)
  if(k==='dew')rain=.58*ramp(m,365,311)
  const wind=unit(.42+.08*Math.sin(t*.35)-.22*fog-.4*still+.5*storm-.16*heat+.17*cold+.06*rain)
  // A distant flash followed by sound, not a strobe. Each roll travels
  // a different distance. Reduced motion uses sound and captions only.
  const cycle=Math.floor(t/33)
  const seed=random(cycle+dayOf(s)*59)
  const lightning=t-cycle*33-(5+14*seed)
  const flash=s.calm||lightning<0||lightning>1.4?0:storm*ramp(lightning,0,.095)*Math.exp(-lightning*4.2)
  token=id
  return last={kind:k,daylight,fog,still,dew,heat,cold,storm,rain,wind,flash,thunder:lightning-1.35-2.2*seed}
 }
 return {at,forecast,low,gauge,nextDay,setPressure}
})()
