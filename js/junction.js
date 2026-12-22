/* The junction behind Signal Works. Two running lines, a platform, the
   sawmill and a quay, all worked from the same five levers. The timetable
   and the interlocking are plain data, so a turn can be saved halfway. */
window.Junction=(()=>{
 'use strict'
 const {min,max,abs,floor,sin,sqrt,PI}=Math
 const EAST=1,WEST=-1
 // Lever numbers, in the order of the handles on the cabinet.
 const GO=0,BACK=1,CROSS=2,MILL=3,QUAY=4
 const rows={mill:74,platform:100,west:126,east:152,quay:178}
 // Both approaches are the same length, so each bell gives equal notice.
 const signalAt=464,signalX={[EAST]:104,[WEST]:454},lead=360
 const cruise=62,brake=36,pull=24,gap=14,pitch=38
 const kinds={
  express:{cars:3,home:{[EAST]:'east',[WEST]:'west'}},
  local:{cars:2,home:{[EAST]:'platform'}},
  timber:{cars:3,home:{[EAST]:'mill'}},
  boat:{cars:2,home:{[WEST]:'quay'}}
 }
 const lengthOf=kind=>(kinds[kind].cars+1)*pitch
 // Where a train stands on each siding, and for how long.
 const berth={platform:{x:496,wait:4.4},mill:{x:438,wait:4.4},quay:{x:126,wait:4.4}}
 const legs={
  east:[],west:[],
  platform:[[112,164,'east','west'],[176,220,'west','platform']],
  mill:[[112,164,'east','west'],[176,220,'west','platform'],[232,278,'platform','mill']],
  quay:[[446,394,'west','east'],[382,338,'east','quay']]
 }
 const dirOf=road=>road==='west'||road==='quay'?WEST:EAST
 const ease=u=>u*u*(3-2*u)
 // Height of the rails on one road at a given x.
 function height(road,x){
  const dir=dirOf(road)
  let y=rows[dir===EAST?'east':'west']
  for(const [a,b,from,to] of legs[road]){
   const u=min(1,max(0,(x-a)/(b-a)))
   if(u>0)y=rows[from]+(rows[to]-rows[from])*ease(u)
  }
  return y
 }
 const xAt=(dir,at)=>signalX[dir]+dir*(at-signalAt)
 const past=(train,x)=>train.at-lengthOf(train.kind)>signalAt+abs(x-signalX[train.dir])

 function random(seed){
  let a=seed>>>0
  return()=>{
   a=a+0x6d2b79f5>>>0
   let t=Math.imul(a^a>>>15,1|a)
   t=t+Math.imul(t^t>>>7,61|t)^t
   return ((t^t>>>14)>>>0)/4294967296
  }
 }
 const crosses=road=>road==='platform'||road==='mill'
 // Two roads that cannot be open together.
 const clash=(a,b)=>crosses(a)&&b==='west'||crosses(b)&&a==='west'||a==='quay'&&b==='east'||b==='quay'&&a==='east'
 // The least time between two bells that still lets both trains run in
 // without a stop, if the levers are ready for them.
 function spacing(a,b){
  const from=kinds[a.kind].home[a.dir],to=kinds[b.kind].home[b.dir]
  if(from===to&&berth[from])return 23
  if(a.dir===b.dir)return 8.6
  if(!clash(from,to))return 1.6
  return crosses(from)||from==='quay'?7.6:11
 }
 const opening=[['express',EAST],['boat',WEST],['local',EAST],['express',WEST],['timber',EAST],['boat',WEST]]
 const services=[['express',EAST],['express',WEST],['local',EAST],['timber',EAST],['boat',WEST],['boat',WEST]]
 function timetable(turn,seed){
  const next=random(seed*7919+turn*104729+17),list=[]
  if(!turn)for(const [kind,dir] of opening)list.push({kind,dir})
  else{
   const count=min(10,6+turn)
   let bag=[]
   while(list.length<count){
    if(!bag.length)bag=services.slice()
    const [kind,dir]=bag.splice(floor(next()*bag.length),1)[0]
    list.push({kind,dir})
   }
  }
  // Later turns bring the trains closer together.
  const slack=turn?max(.5,4.4-turn*.9):5
  let at=1.6
  list.forEach((train,i)=>{
   for(let j=0;j<i;j++)at=max(at,list[j].at+spacing(list[j],train))
   if(i)at+=slack*(turn?next():1)
   train.at=Math.round(at*100)/100
  })
  return list
 }
 function begin(turn=0,seed=1){
  const plan=timetable(turn,seed)
  return {turn,time:0,levers:[0,0,0,0,0],plan,trains:[],total:plan.length,served:0,clean:0,next:1,done:false}
 }
 const roadFor=(q,dir)=>dir===EAST?q.levers[CROSS]?q.levers[MILL]?'mill':'platform':'east':q.levers[QUAY]?'quay':'west'
 const signalOf=dir=>dir===EAST?GO:BACK
 // What stands in the way of clearing a signal? Null when the road is good.
 function obstruction(q,dir){
  const road=roadFor(q,dir),other=signalOf(-dir)
  if(q.levers[other]&&clash(road,roadFor(q,-dir)))return {lever:other}
  for(const train of q.trains){
   if(!train.road)continue
   if(train.dir===dir){
    if(berth[road]&&train.road===road)return {train:train.id}
    if(!past(train,dir===EAST?road==='east'?170:282:road==='west'?390:334))return {train:train.id}
   }else if(clash(road,train.road)&&!past(train,{west:106,east:452,platform:226,mill:226,quay:332}[train.road]))return {train:train.id}
  }
  return null
 }
 // Blades stay put under a train and beneath a cleared signal.
 const blades={[CROSS]:[100,166],[MILL]:[214,280],[QUAY]:[392,458]}
 function locked(q,i){
  const side=i===QUAY?BACK:GO
  if(q.levers[side])return {lever:side}
  const [a,b]=blades[i]
  for(const train of q.trains){
   if(!train.road)continue
   if(i===MILL&&!crosses(train.road))continue
   if(i===CROSS&&train.road==='quay'||i===QUAY&&crosses(train.road))continue
   const x=xAt(train.dir,train.at),tail=x-train.dir*lengthOf(train.kind)
   if(max(x,tail)>a&&min(x,tail)<b)return {train:train.id}
  }
  return null
 }
 const first=(q,dir)=>q.trains.filter(t=>t.dir===dir&&!t.road).sort((a,b)=>b.at-a.at)[0]
 // Returns null when the lever moved, or whatever is holding it.
 function pullLever(q,i,on=!q.levers[i]){
  on=on?1:0
  if(q.levers[i]===on)return null
  if(i<=BACK){
   const dir=i===GO?EAST:WEST
   if(on){
    const held=obstruction(q,dir)
    if(held)return held
   }else{
    // Too late to put a signal back in front of a moving train.
    const train=first(q,dir)
    if(train&&train.v>2&&signalAt-train.at<train.v*train.v/(2*brake)+5)return {train:train.id}
   }
  }else{
   const held=locked(q,i)
   if(held)return held
  }
  q.levers[i]=on
  return null
 }
 function step(q,dt,tell=()=>{}){
  if(q.done)return
  q.time+=dt
  while(q.plan.length&&q.plan[0].at<=q.time){
   const {kind,dir,again}=q.plan.shift()
   // A late train queues behind the one already standing at the board.
   const last=q.trains.filter(t=>t.dir===dir&&!t.road).sort((a,b)=>a.at-b.at)[0]
   const at=last?min(0,last.at-lengthOf(last.kind)-gap):0
   const train={id:q.next++,kind,dir,at,v:cruise,road:null,held:0,again:!!again}
   q.trains.push(train);tell('bell',train)
  }
  for(const train of q.trains.slice().sort((a,b)=>b.at-a.at)){
   const size=lengthOf(train.kind),stop=[]
   if(!train.road){
    if(!q.levers[signalOf(train.dir)]||first(q,train.dir)!==train)stop.push(signalAt-1)
    for(const ahead of q.trains)if(ahead!==train&&ahead.dir===train.dir&&ahead.at>train.at)
     stop.push(ahead.at-lengthOf(ahead.kind)-gap)
   }
   const right=train.road===kinds[train.kind].home[train.dir],rest=berth[train.road]
   const end=rest&&signalAt+abs(rest.x-signalX[train.dir])
   if(rest&&right&&train.wait!==0)stop.push(end)
   const room=stop.length?max(0,min(...stop)-train.at):Infinity
   train.v=min(train.v+pull*dt,cruise,sqrt(2*brake*room))
   if(room<.35)train.v=0
   train.at+=min(room,train.v*dt)
   if(!train.road){
    if(train.v<2&&train.at>0){
     const before=train.held;train.held+=dt
     if(!before)tell('held',train)
     else if(floor((before+3)/8)!==floor((train.held+3)/8))tell('waiting',train)
    }
    if(train.at>=signalAt&&q.levers[signalOf(train.dir)]){
     train.road=roadFor(q,train.dir)
     q.levers[signalOf(train.dir)]=0
     tell('pass',train)
    }
   }else if(rest&&right&&train.wait!==0){
    if(train.wait===undefined&&end-train.at<.5){train.wait=rest.wait;serve(q,train,tell)}
    else if(train.wait>0){
     train.wait=max(0,train.wait-dt)
     if(!train.wait)tell('leave',train)
    }
   }else if(!train.served&&!train.stray&&train.at>signalAt+250){
    if(right)serve(q,train,tell)
    else{
     train.stray=true
     const at=max(q.time+11,...q.plan.map(p=>p.at+7))
     q.plan.push({kind:train.kind,dir:train.dir,at,again:true})
     tell('stray',train)
    }
   }
   if(train.road&&train.at-size>signalAt+474)train.gone=true
  }
  q.trains=q.trains.filter(t=>!t.gone)
  if(!q.plan.length&&!q.trains.length){q.done=true;tell('quiet')}
 }
 function serve(q,train,tell){
  train.served=true;q.served++
  const clean=!train.held&&!train.again
  if(clean)q.clean++
  tell('served',train,clean)
 }
 // An older or damaged save starts a fresh turn.
 const sound=q=>!!q&&Array.isArray(q.levers)&&q.levers.length===5&&Array.isArray(q.trains)&&Array.isArray(q.plan)&&!q.done&&
  q.trains.every(t=>kinds[t.kind]&&Number.isFinite(t.at)&&Number.isFinite(t.v)&&(!t.road||legs[t.road]))&&q.plan.every(t=>kinds[t.kind]?.home[t.dir])
 return {EAST,WEST,GO,BACK,CROSS,MILL,QUAY,rows,kinds,legs,berth,blades,signalX,signalAt,pitch,lead,
  begin,step,pullLever,roadFor,obstruction,height,xAt,lengthOf,timetable,sound,first,signalOf}
})()
