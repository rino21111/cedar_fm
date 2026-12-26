/* The end of a run: the photo, what it all came to, and each place in turn.
   The trail map with his line on it is kept in the journal. */
window.SkiCard=(()=>{
 'use strict'
 const {min,max,round,floor,ceil}=Math,H=window.SkiHill,{clamp}=H
 function band(g,p,w,h,line,old){
  const L=SkiScene.look(p.id),img=SkiScene.skies(p.id),z=max(w/960,h/300)
  g.imageSmoothingEnabled=true;if(img)g.drawImage(img,240,60,w/z,h/z,0,0,w,h);else SkiPlaces.air(g,p.id,w,h)
  const fx=x=>(x-p.x)/(p.end-p.x)*w
  // Lean the fall out of it, or six places would never fit on a page. What is
  // left is how far each part stands out from the hill around it.
  const N=60,step=(p.end-p.x)/N,base=Array.from({length:N+1},(_,i)=>{let t=0;for(let k=-6;k<=6;k++)t+=H.ground(p.x+i*step+k*300);return t/13})
  const rest=x=>{const u=clamp((x-p.x)/step,0,N-.001),i=floor(u);return base[i]+(base[i+1]-base[i])*(u-i)}
  const fy=(x,y)=>h*.72+(y-rest(x))/900*h*.8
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
 // A small window on each place: its own sky, its trees or stone, its snow
 function glimpse(g,p,w,h){
  const L=SkiScene.look(p.id),sky=SkiScene.skies(p.id),far=SkiScene.range(p.id),z=h/430
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  if(sky)g.drawImage(sky,min(p.id==='windward'?620:360,1584-w/z),90,w/z,430,0,0,w,h);else SkiPlaces.air(g,p.id,w,h)
  if(far)g.drawImage(far,200,0,w/z,640,0,h*.12,w,640*z)
  for(const [o,c] of [[0,L.lit],[.05,L.mid],[.13,L.shade],[.24,L.deep]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let i=0;i<=20;i++){const u=i/20;g.lineTo(u*w,h*(.64+o+.2*u+.05*Math.sin(u*7)))}g.lineTo(w,h);g.fill()}
 }
 const caption=k=>k?.spun>1?k.spun+' times round, over the lake':k?.spun?'Once round, over the lake':'Over the lake'
 // `then` hears once whether he is going straight back up.
 function open(s,api,run,then){
  let left=false,frame=0
  const leave=again=>{if(left)return;left=true;then(again)}
  api.show('Your run down the mountain',host=>{
   // The photo and the slip lie on the same worktop as the other benches.
   const desk=document.createElement('div'),root=document.createElement('div');desk.className='ski-desk';root.className='ski-card'
   desk.style.setProperty('--bench','url("'+asset('worktop.png')+'")');desk.append(root)
   const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
   // ---- the picture, and what the whole run came to
   const print=make('figure','ski-print'),photo=make('canvas');photo.setAttribute('role','img');photo.setAttribute('aria-label','A photo of the last jump, over the lake')
   print.append(photo,make('figcaption','',caption(run.photo)))
   const total=make('p','ski-total'),sum=make('b','',n(run.score));total.append(make('span',run.record?'ski-best':'',run.record?'Best run yet':run.top?'Best '+n(run.top):'First run down'),sum)
   const c=run.count,facts=make('p','ski-facts')
   if(c)for(const [v,one,many] of [[c.flips,'flip','flips'],[c.bells,'bell','bells'],[c.chain,'in a row','in a row']])if(v){const q=make('span');q.append(make('b','',n(v)),' '+(v===1?one:many));facts.append(q)}
   const top=make('section','ski-top');top.append(print,total,facts)
   // ---- place by place
   const list=make('ol','ski-list'),views=[[photo,(g,w,h)=>SkiScene.postcard(g,w,h,run.photo)]]
   H.PLACES.forEach((p,i)=>{
    const li=make('li'),cv=make('canvas'),was=run.best[p.id]||0,now=run.places[p.id]||0,up=was&&now>was
    cv.setAttribute('aria-hidden','true');li.style.setProperty('--i',i)
    const name=make('div');name.append(make('strong','',p.name));if(was)name.append(make('small',up?'ski-best':'',up?'New best':'Best '+n(was)))
    li.append(cv,name,make('span','ski-now',n(now)));list.append(li);views.push([cv,(g,w,h)=>glimpse(g,p,w,h)])
   })
   const row=make('div','ski-go'),button=(text,go)=>{const b=make('button','',text);b.type='button';b.onclick=()=>{api.fx('click');go()};row.append(b);return b}
   const first=button('Ski it again',()=>{leave(true);api.close()}),last=button('Take them off',()=>api.close())
   const side=make('section','ski-side');side.append(list,row);root.append(top,side);host.append(desk);first.focus({preventScroll:true})
   function size(){
    const dpr=min(3,window.devicePixelRatio||1)
    for(const [cv,draw] of views){const w=round(cv.clientWidth*dpr),h=round(cv.clientHeight*dpr);if(!w||!h||cv.width===w&&cv.height===h)continue;cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h)}
   }
   const watch=new ResizeObserver(size);watch.observe(root);size()
   // The total runs up to where it ends. A screen reader hears only the end.
   if(!s.calm){
    const t0=performance.now();sum.setAttribute('aria-label',n(run.score))
    const tick=t=>{const u=clamp((t-t0)/900);sum.textContent=n(round(run.score*(1-(1-u)**3)));if(u<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)
   }else root.classList.add('calm')
   return {
    key(e){
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return false
     const to=document.activeElement===first?last:first
     to.focus();return true
    },
    destroy(){cancelAnimationFrame(frame);watch.disconnect();leave(false)}
   }
  })
 }
 function keepsakes(s){
  const k=s.discover.ski
  if(!k?.runs||!Ski.drawn(k))return []
  return [{id:'skiLine',kind:'Trail map',title:'The way down',day:k.day,minute:k.minute,room:'ski',
   note:'Best run '+n(k.top)+(k.runs>1?', out of '+k.runs:'')+'.',
   paint(g){const l=Ski.unpack(k.line),h=77/H.PLACES.length;H.PLACES.forEach((p,i)=>{g.save();g.translate(0,i*h);g.beginPath();g.rect(0,0,112,h);g.clip();band(g,p,112,h,l,null);g.restore()})}},
   ...(k.photo?[{id:'skiPhoto',kind:'Photo',title:'Over the lake',day:k.day,minute:k.minute,room:'ski',note:k.photo.spun>1?k.photo.spun+' times round, and still going.':'Somebody at the station had a camera.',paint(g){SkiScene.postcard(g,112,77,k.photo)}}]:[])]
 }
 return {open,keepsakes,band}
})()
