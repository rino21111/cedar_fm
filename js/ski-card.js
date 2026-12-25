/* The trail map at the bottom. One band for each place, the way the hill runs
   through it, with his line drawn over it and what it was worth. */
window.SkiCard=(()=>{
 'use strict'
 const {min,max,round,floor,ceil}=Math,H=window.SkiHill,{clamp}=H
 function band(g,p,w,h,line,old){
  const L=SkiScene.look(p.id),img=SkiScene.sky(p.id),z=max(w/960,h/300)
  g.imageSmoothingEnabled=true;g.drawImage(img,240,60,w/z,h/z,0,0,w,h)
  const fx=x=>(x-p.x)/(p.end-p.x)*w,a=H.ground(p.x),b=H.ground(p.end),span=(b-a)*.14+330
  // Lean the fall out of it, or six places would never fit on a page.
  const fy=(x,y)=>h*.74+(y-(a+(b-a)*(x-p.x)/(p.end-p.x)))/span*h*.9
  const hill=(o,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let i=0;i<=w;i+=1.5){const x=p.x+i/w*(p.end-p.x);g.lineTo(i,fy(x,H.ground(x))+o)}g.lineTo(w,h);g.fill()}
  hill(0,L.lit);hill(h*.035,L.mid);hill(h*.09,L.shade);hill(h*.15,L.deep)
  for(const s of H.shelves)if(s.l>p.x&&s.l<p.end)for(const [o,c] of [[h*.06,L.deep],[0,L.lit]]){g.strokeStyle=c;g.lineWidth=h*.045;g.beginPath();const y=(fy(s.l,H.shelf(s,s.l))+fy(s.r,H.shelf(s,s.r)))/2;g.moveTo(fx(s.l),y+o-h*.02);g.lineTo(fx(s.r),y+o+h*.02);g.stroke()}
  g.lineJoin='round'
  for(const [q,c,k] of [[old,'#dcebffb0',h*.02],[line,'#5a1420',h*.034],[line,'#ff4f24',h*.018]]){
   if(!q)continue
   g.strokeStyle=c;g.lineWidth=max(1,k);g.beginPath();for(const [x,y] of q)if(x*2>=p.x-60&&x*2<=p.end+60)g.lineTo(fx(x*2),fy(x*2,y*2)-h*.02);g.stroke()
  }
 }
 const n=x=>(x||0).toLocaleString('en')
 function open(s,api,run){
  let left=false
  const home=()=>{if(left)return;left=true;api.go('station',632,424,'left')}
  api.show('Your line down the mountain',host=>{
   const root=document.createElement('div');root.className='ski-card'
   const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
   const head=make('p','ski-total');head.append(make('b','',n(run.score)),make('span','',run.record?'Your best run yet':run.top?'Best run '+n(run.top):'First run down'))
   root.append(head)
   const line=Ski.unpack(run.line),old=run.old?Ski.unpack(run.old):null,list=make('ol'),views=[]
   for(const p of H.PLACES){
    const li=make('li'),cv=make('canvas'),was=run.best[p.id]||0,now=run.places[p.id]||0
    cv.setAttribute('aria-hidden','true')
    const row=make('div');row.append(make('strong','',p.name),make('span','ski-now',n(now)),make('small',now>was&&was?'new':'',now>was&&was?'New best':was?'Best '+n(was):''))
    li.append(cv,row);list.append(li);views.push([cv,p])
   }
   const row=make('div','ski-go'),button=(text,go)=>{const b=make('button','',text);b.type='button';b.onclick=()=>{api.fx('click');go()};row.append(b);return b}
   const first=button('Ski it again',()=>{left=true;api.close();Ski.again()}),last=button('Take them off',()=>{api.close();home()})
   root.append(list,row);host.append(root);first.focus({preventScroll:true})
   function size(){
    const dpr=min(3,window.devicePixelRatio||1)
    for(const [cv,p] of views){const w=round(cv.clientWidth*dpr),h=round(cv.clientHeight*dpr);if(!w||!h||cv.width===w&&cv.height===h)continue;cv.width=w;cv.height=h;band(cv.getContext('2d'),p,w,h,line,old)}
   }
   const watch=new ResizeObserver(size);watch.observe(root);size()
   return {
    key(e){
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return false
     (document.activeElement===first?last:first).focus();return true
    },
    destroy(){watch.disconnect();if(!left)setTimeout(home,0)}
   }
  })
 }
 function keepsakes(s){
  const k=s.discover.ski
  if(!k?.runs||!Ski.drawn(k))return []
  return [{id:'skiLine',kind:'Trail map',title:'The way down',day:k.day,minute:k.minute,room:'ski',
   note:'Best run '+n(k.top)+(k.runs>1?', out of '+k.runs:'')+'.',
   paint(g){const l=Ski.unpack(k.line),h=77/H.PLACES.length;H.PLACES.forEach((p,i)=>{g.save();g.translate(0,i*h);g.beginPath();g.rect(0,0,112,h);g.clip();band(g,p,112,h,l,null);g.restore()})}}]
 }
 return {open,keepsakes,band}
})()
