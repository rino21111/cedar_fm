/* The paper in the breakfast booth. Only the printed checkpoints are
   shipped. Test every route for a unique solution before printing it. */
(()=>{
 'use strict'
 const issues=[[14,23,21,16,5,7,9,12,18],[8,12,1,2,19,18,17,10,20],[20,17,23,14,4,6,1,16,12],[10,20,12,8,22,14,4,2,6],[16,6,5,21,19,13,17,8,4],[12,5,6,4,8,14,23,15,22],[16,10,1,8,6,12,24,18,4],[12,22,11,10,6,2,23,14,4],[22,14,18,7,3,0,6,20,10],[14,24,9,3,6,10,20,11,22],[20,23,16,6,0,12,3,9,24],[6,10,3,4,7,19,18,22,16],[8,14,13,23,15,0,11,16,2],[10,0,16,22,7,3,13,23,14],[4,24,18,3,0,7,16,22,10],[16,10,1,2,9,6,22,18,14],[0,13,8,24,26,33,4,16,22,29],[20,24,26,16,8,13,1,10,29,28],[14,0,30,19,32,28,21,16,2,15],[31,13,0,15,4,10,23,19,35,32],[21,11,9,8,25,0,18,32,35,22],[26,18,33,15,10,34,23,3,12,8],[19,0,24,25,20,15,2,22,29,5],[16,22,34,20,5,3,7,19,26,30],[27,24,6,9,11,16,8,26,34,23],[14,25,6,7,4,16,23,33,21,10],[27,9,5,29,31,24,21,8,18,0],[9,25,20,6,3,16,28,34,31,13],[1,13,19,2,10,17,34,30,28,9],[20,31,35,21,10,23,5,8,18,14],[27,19,16,35,31,30,6,13,9,4],[22,35,16,26,31,13,20,1,3,4],[24,46,22,42,16,0,10,33,4,34,40],[26,41,13,11,14,29,46,37,8,31,12],[22,1,13,26,24,33,47,36,29,15,12],[8,28,16,3,20,31,19,23,35,45,34],[16,10,12,19,40,46,18,37,31,35,0],[24,48,20,23,32,37,36,15,8,12,2],[8,28,16,31,42,40,33,9,11,6,26],[36,38,39,34,30,7,22,4,13,25,26],[12,10,19,47,37,26,23,2,8,22,36],[38,36,21,25,46,34,24,15,13,4,14],[6,48,33,11,46,24,43,29,15,17,0],[30,19,24,34,39,37,28,15,1,13,8],[46,36,47,33,18,30,15,9,24,6,2],[40,29,41,46,35,15,18,0,10,13,26],[38,43,32,29,24,41,12,11,9,14,18],[22,36,47,33,18,31,13,9,0,16,40]]
 const title=['The short walk','Across the pass','Last light']
 const {floor,round,min,max,hypot,abs}=Math
 function open(s,api){
  const d=s.discover
  window.CedarLibrary?.supplement(s,api)
  const data=d.crossings??={page:0,pen:{},finished:[]}
  api.show('The Cedar Dispatch',host=>{
   const paper=document.createElement('div')
   paper.className='cedar-page'
   paper.style.setProperty('--press','url("'+asset('worktop.png')+'")')
   paper.innerHTML='<article><div class="banner">The Cedar Dispatch</div><div class="issue"></div><h3></h3>'+
    '<p class="rules">Join the numbers in order. Visit every square once, moving up, down or sideways.</p>'+
    '<canvas width="476" height="476" tabindex="0" aria-label="Draw a path from number one. Use the arrows to move and Backspace to retrace."></canvas>'+
    '<footer><button aria-label="Previous puzzle">‹</button><button class="rub">Rub out</button><span role="status"></span><button aria-label="Next puzzle">›</button></footer></article>'
   host.append(paper)
   const pg=paper.querySelector('canvas'),g=pg.getContext('2d')
   const [prev,rub,next]=paper.querySelectorAll('button'),notice=paper.querySelector('span')
   const insert=document.createElement('button')
   insert.className='cl-insert'
   insert.textContent='Sunday insert'
   insert.setAttribute('aria-label','Open The Sunday Supplement')
   insert.onclick=()=>{api.fx('page');window.CedarLibrary?.open(s,api,4)}
   notice.after(insert)
   let path,n,check,done,pointer,point,tip,tag,err=-1,timeout
   const at=i=>[(i%n+.5)*476/n,(floor(i/n)+.5)*476/n]
   const original=()=>data.page%48
   function draw(){
    g.clearRect(0,0,476,476)
    const unit=476/n
    g.fillStyle='#59402e87'
    for(let i=1;i<n;i++){
     const x=round(i*unit)
     g.fillRect(0,x,476,2);g.fillRect(x,0,2,476)
    }
    const line=done?'#346056':'#34465b'
    g.lineJoin=g.lineCap='round'
    for(let j=0;j<3;j++){
     g.beginPath();g.strokeStyle=line;g.globalAlpha=j===0?.8:.39;g.lineWidth=j===0?6:2
     for(const [k,i] of path.entries()){
      const [x,y]=at(i)
      g.lineTo(x+Math.sin(i)*j*2,y+Math.sin(k*4.2)*j*2)
     }
     g.stroke()
    }
    g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle'
    const r=unit*.274
    for(const [k,i] of check.entries()){
     const [x,y]=at(i),seen=path.includes(i)
     g.fillStyle=err===i?'#d16d44':seen?line:'#e8d8b8'
     g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
     g.strokeStyle=seen?line:'#412e28';g.lineWidth=2.5;g.stroke()
     g.fillStyle=seen?'#f4e4c2':'#352b28'
     g.font='bold '+round(r*1.33)+'px Georgia,serif';g.fillText(k+1,x,y+1)
    }
    if(!done){
     const [x,y]=at(path.at(-1))
     g.beginPath();g.arc(x,y,check.includes(path.at(-1))?r+6:8,0,Math.PI*2);g.strokeStyle='#b0442d';g.lineWidth=3;g.stroke()
    }
    paper.firstElementChild.classList.toggle('solved',done)
    rub.disabled=path.length<2;rub.textContent=done?'Replay':'Rub out'
    insert.hidden=!done||!window.CedarLibrary
    notice.hidden=!insert.hidden
    notice.textContent=tip|| (done?'Complete':path.length+' / '+n*n)
   }
   function load(index){
    data.page=(index+48)%48
    const page=original(),level=page%3,issue=floor(page/3)
    const seq=issues[level*16+issue]
    n=5+level;check=seq
    tag=String(page)
    path=data.pen[tag]??=[seq[0]]
    done=path.length===n*n
    tip='';err=-1;pointer=null;clearTimeout(timeout)
    const wx=ValleyDay.forecast(s)
    const report=wx.title+'  /  '+(ValleyDay.low(s)?'Low water':ValleyDay.low(s,1)?'Lake falling':wx.high+'°C')
    paper.querySelector('.issue').textContent='No. '+String(issue+1).padStart(2,'0')+'     /     '+report
    paper.querySelector('h3').textContent=title[level]
    draw()
   }
   function guide(i,text){
    tip=text;err=i;draw();api.fx('cloth',.47)
    clearTimeout(timeout);timeout=setTimeout(()=>{err=-1;tip='';draw()},1420)
   }
   function step(i,drag=false){
    if(done||i===path.at(-1)||i<0||i>=n*n)return
    const a=path.at(-1),k=path.indexOf(i)
    if(k>=0&&(!drag||k===path.length-2)){
     path.length=k+1;err=-1;tip='';api.fx('cloth',.39);draw();return
    }
    if(k>=0||abs(i%n-a%n)+abs(floor(a/n)-floor(i/n))!==1)return
    const ix=check.indexOf(i)
    if(ix!==-1){
     const missing=check.findIndex(q=>!path.includes(q))
     if(ix!==missing){guide(i,'Find '+(missing+1)+' first');return}
     if(ix===check.length-1&&path.length<n*n-1){guide(i,'Fill every square');return}
    }
    path.push(i);err=-1;tip='';done=path.length===n*n
    if(done){
     if(!data.finished.includes(tag))data.finished.push(tag)
     window.CedarLibrary?.supplement(s,api)
     api.fx('bakeGreat',.73);api.save()
    }else api.fx(ix<0?'peg':'disc',ix<0?.22:.47)
    draw()
   }
   function pen(e,drag){
    const r=pg.getBoundingClientRect(),x=(e.clientX-r.left)*n/r.width,y=(e.clientY-r.top)*n/r.height
    if(x<0||x>=n||y<0||y>=n)return
    const q=floor(x)+n*floor(y)
    if(drag&&hypot(x%1-.5,y%1-.5)>.48)return
    const a=path.at(-1)
    if(drag&&path.indexOf(q)<0&&(q%n===a%n||floor(a/n)===floor(q/n))){
     const delta=Math.sign(q-a)*(q%n===a%n?n:1)
     for(let k=a+delta;k!==q&&delta;k+=delta){
      step(k,true);if(path.at(-1)!==k)return
     }
    }
    step(q,drag)
   }
   pg.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    pg.setPointerCapture(e.pointerId);pointer=e.pointerId;pen(e,false)
   }
   pg.onpointermove=e=>{if(pointer===e.pointerId)pen(e,true)}
   pg.onpointercancel=pg.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;api.save()}}
   function flip(dir){api.fx('page');load(data.page+dir);api.save()}
   prev.onclick=()=>flip(-1);next.onclick=()=>flip(1)
   rub.onclick=()=>{path.length=1;done=false;tip='';err=-1;api.fx('cloth');draw();api.save()}
   load(data.page)
   pg.focus({preventScroll:true})
   return {key(e){
    const k=e.key
    if(k==='PageDown'||k==='PageUp'){flip(k==='PageDown'?1:-1);return true}
    if(e.target?.tagName==='BUTTON'&&[' ','Enter'].includes(k))return false
    if(done&&k==='Enter'){flip(1);return true}
    if(k==='Backspace'){if(path.length>1)step(path.at(-2));return true}
    const delta={ArrowUp:-n,ArrowRight:1,ArrowDown:n,ArrowLeft:-1}[k]
    if(!delta)return false
    step(path.at(-1)+delta,true);return true
   },destroy(){clearTimeout(timeout);api.save()}}
  })
 }
 Discover.add({
  items(s,A){if(s.room==='kitchen')A('dispatch','Read the newspaper',126,414,94,46,294,440,'left')},
  use(id,s,api){
   if(id!=='dispatch')return false
   api.fx('page');open(s,api);return true
  }
 })
})()
