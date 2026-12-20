/* A pencil trace of the last two flights of one folded sheet. Measurements
   stop at first contact. Keep drawing through the last bounce. */
window.FlightNotes=(()=>{
 'use strict'
 const {abs,max,round,ceil}=Math
 const traces=new WeakMap()
 const point=f=>[round(f.x*100),round(f.y*100),round(f.z*100)]
 function sample(f){
  let trace=traces.get(f)
  if(!trace)traces.set(f,trace={last:0,points:[[0,132,0]]})
  if(f.t-trace.last<.032)return
  trace.last=f.t
  trace.points.push(point(f))
 }
 // Even a long flight costs less than a kilobyte. Save the exact contact
 // separately as a marker so thinning the line never moves it.
 function record(p,f){
  const trace=traces.get(f)?.points||[[0,132,0]],path=[]
  const stride=max(1,ceil(trace.length/34))
  for(let i=0;i<trace.length;i+=stride)path.push(...trace[i])
  path.push(...point(f))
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
   speed:round(f.speed0*10),angle:round(f.angle),quality:round((r.quality??1)*100),
   hook:round((r.hook||0)*100),trim:round((p.trim||0)*10),flap:round((p.flap||0)*10),
   hitch:round((r.hitch||0)*100),
   tips:round((p.dihedral||0)*10),gust:round((f.wind?.across||0)*100)
  }
  p.log=[row,...(p.log||[]).slice(0,1)]
 }

 const ink='#135b55',rust='#a04b30'
 function chart(canvas,rows){
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const metres=max(...rows.flatMap(r=>r.path.filter((_,i)=>i%3===0)))/100
  const end=max(5,ceil(metres/5)*5),x=v=>20+v*280/(end*100)
  c.font='13px Cedar,monospace';c.lineJoin='round'
  for(let i=0;i<2;i++){
   const base=i?144:86
   const y=v=>base+v*(i?.16:-.129)
   c.fillStyle='#70422b'
   c.fillText(i?'From above':'From the side',19,i?109:15)
   c.font='12px Cedar,monospace'
   if(i){c.fillText('L',4,122);c.fillText('R',4,173)}
   c.strokeStyle='#8b5a4096';c.lineWidth=1;c.setLineDash([])
   c.beginPath();c.moveTo(20,i?114:22);c.lineTo(20,i?175:86)
   c.moveTo(20,base);c.lineTo(300,base);c.stroke()
   // The same deck scale runs under both projections.
   c.textAlign='center'
   for(let m=0;m<=end;m+=end<=10?2.5:5){
    const u=x(m*100)
    c.fillRect(u,base-2,1,5)
    if(i)c.fillText(m+(m===end?' m':''),u,193)
   }
   c.textAlign='left'
   for(let k=rows.length-1;k>=0;k--){
    const {path,contact}=rows[k]
    c.beginPath();c.strokeStyle=k?rust:ink;c.lineWidth=k?1.7:2.2
    c.setLineDash(k?[4,3]:[])
    for(let j=0;j<path.length;j+=3)c.lineTo(x(path[j]),y(path[j+1+i]))
    c.stroke()
    c.setLineDash([])
    c.beginPath();c.arc(x(contact[0]),y(contact[i+1]),3.4,0,Math.PI*2)
    c.fillStyle='#fae3b6';c.fill();c.stroke()
   }
   c.font='13px Cedar,monospace'
  }
 }
 function remark(p,r){
  if(r.rolls)return r.rolls===1?'A full roll before landing.':'A run of '+r.rolls+' rolls before landing.'
  if(abs(r.hook)>25)return 'Your wrist turned '+(r.hook>0?'right':'left')+' on release. Try the same trim with a straight throw.'
  if(r.hitch>40)return 'Your hand slowed at the end. Let go while your arm is still moving.'
  if(r.quality<71)return 'The plane left your hand with a wobble. Try a smoother stroke.'
  if(r.hit==='beam')return 'The nose reached the rafters. Try a shallower launch.'
  if(abs(r.contact[2])>42){
   if(abs(p.alignment)>.15&&r.contact[2]*p.alignment>0)
    return 'A straight release, but the folds lean '+(p.alignment>0?'right. Try left trim.':'left. Try right trim.')
   if(r.trim&&r.contact[2]*r.trim>0)return 'The plane turned with the wing trim. Try one step closer to level.'
   if(abs(r.gust)>18&&r.contact[2]*r.gust>0)return 'The plane drifted with the breeze. Watch the pennant before throwing again.'
  }
  if(r.bounces)return 'The first touch counts for distance. The line follows each bounce.'
  if(r.hit==='basket')return 'Over the wicker and into the basket.'
  if(p.accuracy<.75)return 'Uneven creases may be costing distance. Try the same design with closer folds.'
  const prior=p.log[1]
  if(r.hit==='floor'&&prior?.hit==='floor'){
   const extra=r.contact[0]-prior.contact[0],time=r.time-prior.time
   if(abs(extra)>8&&abs(time)>3)return 'Touchdown was '+(abs(extra)/100).toFixed(2)+' m '+(extra>0?'farther out':'closer')+
    ' and '+(abs(time)/100).toFixed(2)+' s '+(time>0?'later':'earlier')+' than last time.'
  }
  return 'Try changing just one thing on the next throw and compare the lines.'
 }
 const sign=n=>n>0?'+'+n:String(n)
 const side=n=>n===0?'Even':abs(n)+(n>0?' R':' L')
 function open(root,p,api,onClose){
  const rows=p.log.slice(0,2)
  const sheet=document.createElement('section')
  sheet.className='fl-notes';sheet.setAttribute('aria-label','Flight log')
  sheet.innerHTML='<div class="fl-paper"><div class="fl-head"><b>Flight log</b><span></span></div>'+
   '<div class="fl-body"><div><canvas width="640" height="400" aria-label="Flight paths from the side and above"></canvas>'+
   '<small>○ First contact</small></div><table></table></div>'+
   '<div class="fl-foot"><span></span><button type="button">Done</button></div></div>'
  const get=s=>sheet.querySelector(s)
  const name=window.PaperFold?.model?.plans?.[p.design]?.name||p.design
  get('.fl-head span').textContent=name+' · '+({letter:'Letter',news:'Newsprint',graph:'Graph'}[p.stock]||p.stock)
  if(p.time)get('small').textContent+='  ·  Best '+p.time.toFixed(2)+' s'
  const table=get('table')
  function row(label,value){
   const tr=table.insertRow()
   tr.insertCell().textContent=label
   rows.forEach((r,i)=>{tr.insertCell().textContent=value(r,i)})
  }
  row('',(r,i)=>i?'Prior':'Last')
  row('Distance',r=>(r.contact[0]/100).toFixed(2)+' m')
  row('Aloft',r=>(r.time/100).toFixed(2)+' s')
  row('Speed',r=>(r.speed/10).toFixed(1)+' m/s')
  row('Launch',r=>sign(r.angle)+'°')
  row('Wrist',r=>abs(r.hook)>25?(r.hook>0?'Right':'Left'):'Straight')
  row('Release',r=>r.quality+'%')
  row('Drift',r=>side(r.contact[2]).replace(' ',' cm '))
  row('Trim',r=>side(r.trim))
  row('Tail / tips',r=>sign(r.flap)+' / '+sign(r.tips))
  get('.fl-foot span').textContent=remark(p,rows[0])
  const field=root.querySelector('.gl-field')
  if(field)field.inert=true
  root.classList.add('gl-notes');root.append(sheet)
  chart(get('canvas'),rows)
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
