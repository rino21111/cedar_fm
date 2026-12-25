/* A pencil trace of the last two flights of one folded sheet. Measurements
   stop at first contact. Keep drawing through the last bounce. */
window.FlightNotes=(()=>{
 'use strict'
 const {abs,max,min,round,ceil}=Math
 const traces=new WeakMap()
 const point=f=>[round(f.x*100),round(f.y*100),round(f.z*100)]
 function sample(f){
  let trace=traces.get(f)
  if(!trace)traces.set(f,trace={last:0,points:[[0,132,0]]})
  // Keep the fast movements just after release, then sample a long
  // valley glide less often once the plane clears the porch.
  const interval=f.valley&&f.t>2&&!f.pilot?.snap ? .12 : .032
  if(f.t-trace.last<interval)return
  trace.last=f.t
  trace.points.push(point(f))
 }
 // Keep each bend in the throw, even on a long flight. Both projections
 // share the same points, with the straight glides needing the fewest.
 function tracePath(points){
  const keep=[0,points.length-1]
  while(keep.length<33){
   let worst=0,index,slot
   for(let j=1;j<keep.length;j++){
    const a=keep[j-1],b=keep[j]
    for(let i=a+1;i<b;i++){
     const t=(i-a)/(b-a)
     let error=0
     for(let k=0;k<3;k++){
      const chord=points[a][k]+(points[b][k]-points[a][k])*t
      error+=(points[i][k]-chord)**2
     }
     if(error>worst){worst=error;index=i;slot=j}
    }
   }
   if(!worst)break
   keep.splice(slot,0,index)
  }
  return keep.flatMap(i=>points[i])
 }
 // Even a long flight costs less than a kilobyte. Save the exact contact
 // separately as a marker so thinning the line never moves it.
 function record(p,f){
  const trace=traces.get(f)?.points||[[0,132,0]]
  const path=tracePath([...trace,point(f)])
  traces.delete(f)
  const contact=f.landing||f,r=f.release||{}
  if(f.landing){
   // A bounce can fall between samples. Keep its sharp corner on the line.
   const [x,y,z]=point(contact)
   const j=path.findIndex((v,i)=>i%3===0&&v>=x)
   if(j>=0)path.splice(j,0,x,y,z)
  }
  const row={
   path,contact:point(contact),time:round(contact.t*100),
   hit:f.hit,rolls:f.rolls||0,bounces:f.bounces||0,
   speed:round((f.peak||f.speed0)*10),angle:round(f.angle),quality:round((r.quality??1)*100),
   hook:round((r.hook||0)*100),trim:round((p.trim||0)*10),flap:round((p.flap||0)*10),
   hitch:round((r.hitch||0)*100),
   tips:round((p.dihedral||0)*10),gust:round((f.wind?.across||0)*100)
  }
  if(f.valley){
   // Keep the directions together on this sheet. Older flights have a
   // count but no bearings or record of which columns were entered.
   if(f.rollSides!=null)row.rollSides=f.rollSides
   if(f.pilot?.visited)row.visited=f.pilot.visited
   row.along=round((f.wind?.along||0)*100)
   row.bearing=round(f.bearing||0)
   // Time under control and in a stall use the same clock as aloft.
   // Rising air is accumulated updraft, not a change in altitude.
   row.piloted=!!f.piloted
   row.turnTime=round((f.turnTime||0)*100)
   row.buffet=round((f.buffet||0)*100)
   row.lifted=round((f.lifted||0)*10)
   row.cores=f.cores||0
   // Flights seen from the side have no drift to plot.
   row.side=true
   row.loops=f.loops||0
   row.geese=round((f.geese||0)*10)
  }else{
   // Zero marks a distance throw. Older logs did not store the target.
   row.target=round((f.bucket||0)*100)
   if(f.crossing)row.crossing=[round(f.crossing.off*100),round(f.crossing.side*100)]
  }
  const key=f.valley?'valleyLog':'log'
  p[key]=[row,...(p[key]||[]).slice(0,1)]
 }

 const ink='#135b55',rust='#a04b30'
 // The whole flight on one profile of the hill and the lake, with height
 // stretched so a loop or a stall still shows on a long crossing.
 function profile(c,rows){
  const V=window.ValleyFlight,fresh=rows.some(r=>r.side)
  const axis=n=>rows.flatMap(r=>r.path.filter((_,i)=>i%3===n))
  const visited=rows.reduce((mask,r)=>mask|(r.side?r.visited:0),0)
  const metres=max(...axis(0))/100
  const tick=[1,2,5,10,20,25,50].find(n=>n*5>=metres)||100
  const end=max(2,ceil(metres/tick))*tick
  const left=39,right=294,top=24,bottom=175
  const span=n=>max(5,ceil(n/500)*5)
  const values=axis(1)
  if(fresh)values.push(100*V.ground(min(metres,V.shore)))
  const high=span(max(...values)),low=span(-min(...values)+100)
  const scale=(bottom-top)/(100*(high+low)),base=top+high*100*scale
  const x=v=>left+v*(right-left)/(end*100),y=v=>base-v*scale
  c.lineJoin='round'
  c.fillStyle='#70422b';c.font='15px Cedar,monospace'
  c.fillText('Height from deck · m',left,15)
  c.font='14px Cedar,monospace';c.textAlign='right'
  c.fillText('+'+high,left-5,top+5,left-6)
  c.fillText('−'+low,left-5,bottom+3,left-6)
  if(min(bottom-base,base-top)>12)c.fillText('0',left-5,base+4)
  c.textAlign='left'
  if(fresh){
   // Pencil in the warm air that one of these throws found.
   V.columns.forEach((t,i)=>{
    if(!(visited&(1<<i)))return
    const l=x(100*(t.x-t.length*.55)),r=min(right,x(100*(t.x+t.length*.55)))
    c.fillStyle='#dc8b1e3d';c.fillRect(l,top,r-l,bottom-top)
    c.fillStyle='#9d5b22a0'
    for(let v=bottom-3;v>top;v-=7){c.fillRect(l,v-3,1,3);c.fillRect(r-1,v-3,1,3)}
   })
   for(let u=left;u<right;u++){
    const m=(u-left)*end/(right-left),v=max(top,y(V.ground(m)*100))
    if(v>=bottom)continue
    c.fillStyle=V.wet(m)?'#548994':'#8d753177';c.globalAlpha=V.wet(m)?.34:1
    c.fillRect(u,v,1,bottom-v);c.globalAlpha=1
   }
   c.fillStyle='#5163349c'
   for(const t of V.trees){
    const u=x(t.x*100),v=y(t.top*100),b=min(bottom,y(t.base*100)),w=max(1.4,x(t.r*100)-left)
    if(u>right-2||v>=b)continue
    c.beginPath();c.moveTo(u,v);c.lineTo(u-w,b);c.lineTo(u+w,b);c.fill()
   }
   // The nest, the pier and the trestle are worth aiming for again.
   c.fillStyle='#70422bb0'
   const bar=(l,r,h)=>{const a=x(l*100),b=min(right,x(r*100)),v=y(h*100);if(b>a&&v<bottom)c.fillRect(a,v,b-a,1.6)}
   bar(46,50,V.spots[0].top());bar(94,104,V.spots[1].top());bar(V.track.l,V.track.r,V.track.y)
   if(x(4780)<right){const v=y(100*V.spots[0].top()),b=min(bottom,y(100*V.ground(47.8)));if(b>v)c.fillRect(x(4780)-.7,v,1.4,b-v)}
  }
  c.fillStyle='#70422b';c.strokeStyle='#8b5a4096';c.lineWidth=1;c.setLineDash([])
  c.beginPath();c.moveTo(left,top);c.lineTo(left,bottom);c.lineTo(right,bottom)
  c.moveTo(left,base);c.lineTo(right,base);c.stroke()
  c.textAlign='center'
  for(let m=0;m<=end;m+=tick){
   const u=x(m*100)
   c.fillRect(u,bottom-2,1,5);c.fillText(m+(m===end?' m':''),u,193,m===end?2*(319-right):40)
  }
  c.textAlign='left'
  for(let k=rows.length-1;k>=0;k--)flightLine(c,rows[k],k,x,y,1)
 }
 function flightLine(c,{path,contact},k,x,y,n){
  c.beginPath();c.strokeStyle=k?rust:ink;c.lineWidth=k?1.7:2.2
  c.setLineDash(k?[4,3]:[])
  for(let j=0;j<path.length;j+=3)c.lineTo(x(path[j]),y(path[j+n]))
  c.stroke()
  c.setLineDash([])
  c.beginPath();c.arc(x(contact[0]),y(contact[n]),3.4,0,Math.PI*2)
  c.fillStyle='#fae3b6';c.fill();c.stroke()
 }
 function chart(canvas,rows,valley){
  const c=canvas.getContext('2d')
  c.scale(2,2)
  if(valley){profile(c,rows);return}
  const basket=window.Glide?.model.basket
  const metres=max(...rows.flatMap(r=>r.path.filter((_,i)=>i%3===0)),...rows.map(r=>r.target?r.target+100*basket.reach:0))/100
  const tick=metres<=10?2.5:5,end=max(5,ceil(metres/5)*5),left=20,right=300
  const x=v=>left+v*(right-left)/(end*100)
  c.lineJoin='round'
  for(let i=0;i<2;i++){
   const top=i?114:22,bottom=i?175:86,base=i?144:86,scale=i?.16:-.129
   c.fillStyle='#70422b'
   c.font='15px Cedar,monospace'
   c.fillText(i?'From above':'From the side',left,i?109:15)
   c.font='14px Cedar,monospace'
   if(i){c.fillText('L',4,122);c.fillText('R',4,173)}
   const y=v=>base+v*scale
   c.fillStyle='#70422b';c.strokeStyle='#8b5a4096';c.lineWidth=1;c.setLineDash([])
   c.beginPath();c.moveTo(left,top);c.lineTo(left,bottom)
   c.moveTo(left,base);c.lineTo(right,base);c.stroke()
   // The same distance scale runs under both projections.
   c.textAlign='center'
   for(let m=0;m<=end;m+=tick){
    const u=x(m*100)
    c.fillRect(u,base-2,1,5)
    if(i)c.fillText(m+(m===end?' m':''),u,193,m===end?2*(319-right):40)
   }
   c.textAlign='left'
   // Trace each attempted basket at the actual rim height and width.
   // Keep one outline when the second throw was a retry at the same mark.
   for(let k=rows.length-1;k>=0;k--){
    const target=rows[k].target
    if(!target||k&&target===rows[0].target)continue
    const u=x(target),v=y(100*basket.rim),rx=x(100*basket.reach)-left
    c.save();c.strokeStyle=k?rust:ink;c.globalAlpha=.72;c.lineWidth=1
    c.fillStyle='#b86e2344';c.beginPath()
    if(i)c.ellipse(u,base,rx,100*basket.mouth*scale,0,0,2*Math.PI)
    else{
     c.moveTo(u-rx,v);c.lineTo(u-rx*.8,base);c.lineTo(u+rx*.8,base);c.lineTo(u+rx,v)
     c.closePath()
    }
    c.fill();c.stroke();c.restore()
   }
   for(let k=rows.length-1;k>=0;k--)flightLine(c,rows[k],k,x,y,i+1)
  }
 }
 function remark(p,[r,prior],valley){
  if(valley&&r.hit==='rail')return 'Caught the railing. Give the next throw a quicker flick.'
  if(r.hit==='basket')return 'Over the wicker and into the basket.'
  // The basket is always out. Talk about it after a throw that went there.
  const near=r.target&&(r.hit==='lip'||abs(r.contact[0]-r.target)<170)
  if(near&&r.hit==='lip'&&r.bounces)return 'Skipped into the wicker. Aim a little higher to clear the near rim.'
  if(near&&(r.hit==='lip'||r.crossing&&r.hit==='floor')){
   const [off,side]=r.crossing||[r.contact[0]-r.target,r.contact[2]]
   const {mouth,reach}=window.Glide.model.basket
   const wide=abs(side)*reach>abs(off)*mouth
   if(r.hit==='lip')return 'Clipped the '+(wide?(side>0?'right':'left'):(off>0?'far':'near'))+' rim.'
   return 'At rim height, '+(wide?abs(side)+' cm '+(side>0?'right':'left')+' of centre':
    abs(off)+' cm '+(off>0?'past the centre':'short of centre'))+'.'
  }
  if(valley&&(r.piloted||r.cores||r.loops)){
   const out=round(r.contact[0]/100)
   if(r.buffet>=80)return 'Stalled for '+(r.buffet/100).toFixed(1)+' s. Ease the nose down to regain speed, then level out.'
   if(r.hit==='trees')return 'Caught in the cedars at '+out+' m. '+(out>150?'Arrive a little higher.':'Raise the nose a little sooner.')
   if(r.geese>=40)return 'Rode behind the geese for '+(r.geese/10).toFixed(1)+' s. The air just behind a wing is always going up.'
   if(r.loops)return r.loops===1?'One clean loop. A longer dive leaves speed for a second.':r.loops+' loops. Each one spends about a metre of height.'
   if(r.cores){
    const caught=r.cores===1?'Caught an updraft. ':'Caught '+r.cores+' updrafts. '
    if(prior?.lifted!=null&&r.lifted-prior.lifted>=10)
     return caught+((r.lifted-prior.lifted)/10).toFixed(1)+' m more lift than last time.'
    if(r.visited)return caught+'The gold bands mark rising air on the chart.'
    return caught+'Raise the nose in rising air to stay in it longer.'
   }
   if(r.turnTime>r.time*.7)return 'You steered for most of the flight. Let the wings settle now and then.'
   if(r.lifted>=10)return 'Passed through rising air. Raise the nose there to climb.'
  }
  if(r.rollSides===3)return 'Rolled both left and right on the same flight.'
  if(r.rolls)return r.rolls===1?'A full roll before landing.':'A run of '+r.rolls+' rolls before landing.'
  if(r.hit==='beam')return 'The nose reached the rafters. Try a flatter throw.'
  if(!r.piloted&&abs(r.contact[2])>(valley?500:42)&&!r.side){
   if(abs(p.alignment)>.15&&r.contact[2]*p.alignment>0)
    return 'The folds lean '+(p.alignment>0?'right. Try left trim.':'left. Try right trim.')
   if(r.trim&&r.contact[2]*r.trim>0)return 'The plane turned with the wing trim. Try one step closer to level.'
   if(abs(r.gust)>18&&r.contact[2]*r.gust>0){
    if(valley)return 'The launch breeze blew '+(r.gust>0?'right':'left')+'. Try a little trim into the wind.'
    return 'The plane drifted with the breeze. Watch the pennant before throwing again.'
   }
  }
  if(r.bounces)return 'The first touch counts for distance. The line follows each bounce.'
  if(p.accuracy<.75)return 'Uneven creases may be costing distance. Try the same design with closer folds.'
  if(prior&&(valley||r.hit==='floor'&&prior.hit==='floor')){
   const extra=r.contact[0]-prior.contact[0],time=r.time-prior.time
   if(abs(extra)>8&&abs(time)>3)return 'Touchdown was '+(abs(extra)/100).toFixed(2)+' m '+(extra>0?'farther out':'closer')+
    ' and '+(abs(time)/100).toFixed(2)+' s '+(time>0?'later':'earlier')+' than last time.'
  }
  return valley?'Wind is measured at launch. Compare the same throw in a different breeze.':
   'Try changing just one thing on the next throw and compare the lines.'
 }
 const sign=n=>n>0?'+'+n:String(n)
 const side=n=>n===0?'Even':abs(n)+(n>0?' R':' L')
 function open(root,p,api,onClose,valley=false){
  const rows=(valley?p.valleyLog:p.log).slice(0,2)
  const guided=valley&&rows.some(r=>r.piloted)
  const sheet=document.createElement('section')
  sheet.className='fl-notes'+(valley?' fl-valley':'')+(guided?' fl-pilot':'')
  sheet.setAttribute('aria-label',valley?'Valley flight log':'Flight log')
  sheet.innerHTML='<div class="fl-paper"><div class="fl-head"><b>Flight log</b><span></span></div>'+
   '<div class="fl-body"><div><canvas width="640" height="400" aria-label="'+(valley?'Flight paths over the hill and lake':'Flight paths from the side and above')+'"></canvas>'+
   '<small>○ First contact</small></div><table></table></div>'+
   '<div class="fl-foot"><span></span><button type="button">Done</button></div></div>'
  const get=s=>sheet.querySelector(s)
  const name=window.PaperFold?.model?.plans?.[p.design]?.name||p.design
  get('.fl-head span').textContent=name+' · '+({letter:'Letter',news:'Newsprint',graph:'Graph'}[p.stock]||p.stock)
  if(valley){
   get('b').textContent='Valley log'
   get('small').textContent='○ Landing'
   if(p.valleyBest)get('small').textContent+='  ·  Best '+p.valleyBest.toFixed(2)+' m'
   if(p.valleyTime)get('small').textContent+='  ·  '+p.valleyTime.toFixed(2)+' s'
  }else{
   if(p.best)get('small').textContent+='  ·  Best '+p.best.toFixed(2)+' m'
   if(p.time)get('small').textContent+='  ·  '+p.time.toFixed(2)+' s'
  }
  const table=get('table')
  function row(label,value){
   const tr=table.insertRow()
   tr.insertCell().textContent=label
   rows.forEach((r,i)=>{tr.insertCell().textContent=value(r,i)??'–'})
   return tr
  }
  row('',(r,i)=>i?'Prior':'Last')
  if(valley)row('Landing',r=>window.ValleyFlight?.places[r.hit]||r.hit[0].toUpperCase()+r.hit.slice(1))
  else{
   if(rows.some(r=>r.target))row('Basket',r=>r.target==null?'–':r.target?(r.target/100).toFixed(1)+' m':'–')
   const result={basket:'Caught',lip:'Rim',floor:'Boards',end:'Far post',edge:'Edge',beam:'Rafters',stall:'Stall'}
   row('Result',r=>r.hit==='lip'&&r.bounces?'Wicker':result[r.hit])
  }
  row('Distance',r=>(r.contact[0]/100).toFixed(2)+' m')
  row('Aloft',r=>(r.time/100).toFixed(2)+' s')
  if(guided||valley&&rows.some(r=>r.lifted||r.cores)){
   // Logs saved before steering was available have no measurements.
   if(guided)row('Steering',r=>r.piloted==null?'–':r.piloted?(r.turnTime/100).toFixed(2)+' s':'Free')
   if(rows.some(r=>r.cores)){
    const tr=row('Updrafts',r=>r.cores)
    if(rows.some(r=>r.visited))tr.className='fl-thermal'
   }
   row('Lift',r=>r.lifted==null?'–':(r.lifted/10).toFixed(1)+' m')
  }
  if(valley){
   const wind=(n,a,b)=>n==null?'–':abs(n)<5?'Calm':(abs(n)/100).toFixed(1)+' '+(n>0?a:b)
   row('Wind m/s',r=>wind(r.along,'tail','head'))
   if(rows.some(r=>!r.side))row('Cross m/s',r=>wind(r.gust,'R','L'))
  }
  row('Throw speed',r=>r.speed==null?'–':(r.speed/10).toFixed(1)+' m/s')
  // Older Valley throws could also aim to either side.
  if(!valley||rows.some(r=>r.angle||r.bearing)){
   if(valley&&rows.some(r=>!r.side))row('Pitch / aim',r=>sign(r.angle||0)+'° / '+abs(r.bearing||0)+'°'+(r.bearing>0?'R':r.bearing<0?'L':''))
   else row('Angle',r=>sign(r.angle||0)+'°')
  }
  if(valley&&rows.some(r=>r.loops))row('Loops',r=>r.loops??'–')
  if(valley&&rows.some(r=>r.geese>9))row('With geese',r=>r.geese==null?'–':(r.geese/10).toFixed(1)+' s')
  if(rows.some(r=>r.rolls))row('Rolls',r=>r.rolls==null?'–':r.rolls+(['',' L',' R',' L+R'][r.rollSides]||''))
  if(rows.some(r=>abs(r.hook)>25))row('Wrist',r=>abs(r.hook)>25?(r.hook>0?'Right':'Left'):'Straight')
  if(rows.some(r=>r.quality!=null&&r.quality<100))row('Release',r=>r.quality==null?'–':r.quality+'%')
  if(rows.some(r=>!r.side))row('Drift',r=>r.side?'–':valley&&abs(r.contact[2])>=100?
   (abs(r.contact[2])/100).toFixed(1)+' m '+(r.contact[2]>0?'R':'L'):side(r.contact[2]).replace(' ',' cm '))
  row('Trim',r=>r.trim==null?'–':side(r.trim))
  row('Tail / tips',r=>r.flap==null||r.tips==null?'–':sign(r.flap)+' / '+sign(r.tips))
  get('.fl-foot span').textContent=remark(p,rows,valley)
  const field=root.querySelector('.gl-field')
  if(field)field.inert=true
  root.classList.add('gl-notes');root.append(sheet)
  chart(get('canvas'),rows,valley)
  const done=get('button')
  api.bindTap(done,onClose)
  done.focus({preventScroll:true})
  return {destroy(){
   if(!sheet.parentNode)return
   sheet.remove();root.classList.remove('gl-notes')
   if(field)field.inert=false
  }}
 }
 return {sample,record,open}
})()
