/* Cabin 4's canoe. It works loose every day or two and drifts off with
   somebody aboard. Come in gently and he takes the line. The tow has its
   own weight. It snaps a slack rope, swings wide and runs on when we stop. */
window.Canoe=(()=>{
 'use strict'
 const {PI,abs,sin,cos,atan2,round,min,max,hypot,exp}=Math
 const clip=(v,a=0,b=1)=>max(a,min(b,v))
 const REACH=.44,EASY=.3
 const STERN=78,HALF=58,LINE=92 // boat to stern, half a canoe, stern to its middle
 const waters=[[620,640],[860,632],[1090,622],[745,570],[1290,634]]
 const landing={x:1672,y:466}
 const riders={
  otter:['the otter','The otter rode to camp on its back and slid out at the landing.'],
  egret:['the egret','The egret rode all the way to camp and stepped off without looking back.'],
  turtle:['the turtle','The turtle was still sunning itself on the seat when we got to camp.'],
  duck:['the ducks','A duck rode into camp with two ducklings, then led them up the bank.'],
  raccoon:['the raccoon','The raccoon got off at camp with somebody’s sandwich.']
 }
 const kinds=Object.keys(riders)
 const notes=[
  'Thank you for bringing her back. We tied a better knot. June',
  'It was not a better knot.',
  'We all learned the bowline. This should be the last time.',
  'It was a very good bowline. We forgot to tie it to anything.',
  'Cook does the knots now.',
  'Cook says it was the wind. There was no wind.'
 ]
 // What is out there and who is in it stays put until she is home again.
 function moor(s,b,taken=[]){
  b.towed??=0;b.rode??=[]
  if(b.canoe||s.day<(b.canoeDue||0))return b.canoe||null
  const [x,y]=waters.slice(b.towed%waters.length).concat(waters)
   .find(([x,y])=>taken.every(f=>hypot(f.x-x,(f.y-y)/REACH)>150))||waters[0]
  const fresh=kinds.filter(id=>!b.rode.includes(id)),pool=fresh.length?fresh:kinds
  return b.canoe={x,y,a:0,hitched:false,rider:pool[(s.day*7+b.towed*3)%pool.length]}
 }
 function voyage(s,b,taken){
  const book=moor(s,b,taken)
  if(!book)return null
  let mode=book.hitched?'tow':'loose',line=LINE,placed=!book.hitched,slack=true,led=false,calm=0,touched=0
  const c={id:'canoe',book,x:book.x,y:book.y,a:book.a||0,home:book.x,vx:0,vy:0,fear:0,knock:0,taut:0,warned:false,gone:null,rock:0,
   get rider(){return book.rider},get mode(){return mode}}
  const stern=m=>[m.x-STERN*cos(m.a),m.y/REACH-STERN*sin(m.a)*.55]
  function startle(n,out){
   // One mistake is a warning. It takes a second to empty the canoe.
   if(n>.08){if(calm>0)return;calm=.6}
   c.fear+=min(n,.66);c.rock=max(c.rock,min(1,n*2))
   if(!book.rider||c.fear<.5)return
   if(c.fear>=1){
    c.gone={id:book.rider,x:c.x,y:c.y,t:0,way:c.x<1086?1:-1}
    book.rider=null
    out.push({type:'leap',f:c,id:c.gone.id})
   }else if(!c.warned){c.warned=true;out.push({type:'uneasy',f:c})}
  }
  function arrive(out){
   mode='home'
   const rider=book.rider
   b.towed++;b.canoe=null;b.canoeDue=s.day+1+b.towed%2
   b.ashore={day:s.day,rider}
   if(rider&&!b.rode.includes(rider))b.rode.push(rider)
   out.push({type:'home',f:c,id:rider})
  }
  function tick(dt,m,out){
   c.knock=max(0,c.knock-dt);c.rock=max(0,c.rock-dt*.9);calm-=dt;touched-=dt
   if(c.gone&&(c.gone.t+=dt)>3)c.gone=null
   if(mode==='home')return
   if(mode==='beach'){
    const dx=landing.x-c.x,dy=landing.y-c.y,k=1-exp(-dt*1.5)
    c.x+=dx*k;c.y+=dy*k;c.a+=atan2(sin(-c.a),cos(-c.a))*k
    if(hypot(dx,dy)<4)arrive(out)
    return
   }
   let Y=c.y/REACH
   if(!placed){
    // Picking up a tow again after a landing or a stop to fish.
    placed=true
    c.x=clip(m.x-(STERN+LINE-6)*(cos(m.a)<0?-1:1),215,1957);c.y=clip(m.y+6,500,662);Y=c.y/REACH
    c.a=cos(m.a)<0?PI:0
   }
   if(mode==='loose'){
    const flat=abs(cos(m.a)),near=k=>abs(c.x-m.x)<(76+52*flat)*k&&abs(c.y-m.y)<(32+18*(1-flat))*k
    if(near(1)&&!c.knock){
     if(m.headway<EASY){
      mode='tow';book.hitched=true
      const [sx,sy]=stern(m)
      line=max(LINE,hypot(c.x-sx,Y-sy)+8);slack=true
      m.vx*=.3;m.vy*=.3 // he braces against the gunwale
      out.push({type:'hitch',f:c,n:b.towed})
     }else if(near(.78)){
      c.vx+=m.vx*.55;c.vy+=m.vy*.3+(c.y<m.y?-1:1)*70;c.knock=.9
      out.push({type:'shove',f:c});startle(.55,out)
     }
    }
   }else{
    const [sx,sy]=stern(m)
    line=max(LINE,line-46*dt)
    const dx=c.x-sx,dy=Y-sy,d=max(1,hypot(dx,dy)),nx=dx/d,ny=dy/d
    const apart=(c.vx-m.vx)*nx+(c.vy-m.vy)*ny
    if(d>=line){
     // Taking up the slack at speed is what everyone aboard feels.
     if(slack&&apart>64){
      startle(clip((apart-64)/150),out)
      out.push({type:'snap',f:c,power:clip(apart/200)})
     }
     slack=false;led=true;c.taut=1
     if(apart>0){c.vx-=nx*apart;c.vy-=ny*apart;m.vx+=nx*apart*.12;m.vy+=ny*apart*.12}
     const pull=(d-line)*min(1,dt*9)
     c.x-=nx*pull;Y-=ny*pull
     // Crack the whip and she heels over.
     const swing=abs((c.vx-m.vx)*-ny+(c.vy-m.vy)*nx)/d
     if(swing>1.7){c.rock=max(c.rock,.5);startle((swing-1.7)*dt*.9,out)}
     const to=atan2(-ny,-nx),turn=atan2(sin(to-c.a),cos(to-c.a))
     c.a+=turn*(1-exp(-dt*4))
    }else{
     c.taut=max(0,c.taut-dt*4)
     if(d<line-14)slack=true
     if(led&&d<HALF&&apart<0){
      // She runs on after the motor stops and nudges the transom.
      startle(clip((-apart-46)/120),out)
      if(apart<-30&&touched<0){touched=.8;out.push({type:'nudge',f:c,power:clip(-apart/160)})}
      c.vx-=nx*apart*1.3;c.vy-=ny*apart*1.3
     }
    }
    if(c.x>1560&&c.x<1905&&c.y<576){
     // Close enough. He lets go and she carries on in by herself.
     mode='beach';book.hitched=false
     startle(clip((hypot(c.vx,c.vy)-70)/150),out)
     out.push({type:'slip',f:c})
     return
    }
   }
   // Two hulls lie side by side, never one across the other.
   const over=96+42*abs(cos(m.a))-abs(c.x-m.x),beside=27*(.6+.4*abs(cos(m.a)))-abs(c.y-m.y)
   if(over>0&&beside>0){
    const away=c.y<m.y?-1:1
    c.vx+=(m.vx-c.vx)*min(1,dt*2)
    Y+=(m.y+away>=655&&away>0?-1:away)*min(beside,62*dt)/REACH
   }
   const fore=(c.vx*cos(c.a)+c.vy*sin(c.a))*exp(-dt*.85),side=(c.vy*cos(c.a)-c.vx*sin(c.a))*exp(-dt*2.6)
   c.vx=cos(c.a)*fore-sin(c.a)*side;c.vy=sin(c.a)*fore+cos(c.a)*side
   c.x=clip(c.x+c.vx*dt,215,1957);c.y=clip((Y+c.vy*dt)*REACH,500,662)
   if(c.y===500||c.y===662)c.vy=0
   c.fear=max(0,c.fear-dt*.06)
   if(c.fear<.2)c.warned=false
   Object.assign(book,{x:c.x,y:c.y,a:c.a})
  }
  // Landing at camp hands over the line even if she is still astern.
  function deliver(out){if(mode==='tow'||mode==='beach'){book.hitched=false;arrive(out)}}
  return Object.assign(c,{tick,deliver,stern})
 }
 // Sound, a line at most, and the page it leaves in the journal.
 function tell(e,s,api,pan=0){
  const b=s.discover.drift,note=(id,text)=>window.Journal?.remember(s,id,text)
  switch(e.type){
   case 'hitch':{
    api.fx('leash',.8,pan)
    const letter=notes[e.n-1]
    if(!e.n)api.toast('“Cabin 4” is painted on the bow. He has the line. We can tow it back to camp.',6200)
    else if(letter){
     api.fx('page',.5);api.toast('A note under the seat. “'+letter+'”',6200)
     note('canoe-note-'+e.n,'Cabin 4’s canoe was loose again, with a note under the seat. “'+letter+'”')
    }else api.toast('Cabin 4 again. He has the line.',3400)
    api.save();return true
   }
   case 'shove':api.fx('splash',.45,pan);if(!b.wake){b.wake=true;api.toast('My wake pushed it off. Slower.',3000)}return true
   case 'snap':api.fx('leash',.5+.5*e.power,pan);api.fx('cloth',.5*e.power,pan);return true
   case 'nudge':api.fx('mug',.25+.5*e.power,pan);return true
   case 'uneasy':
    api.fx('yip',.5,pan)
    if(!b.tug){b.tug=true;api.toast('Easy. Our passenger didn’t like that.',3400)}
    return true
   case 'leap':
    api.fx(e.id==='egret'||e.id==='duck'?'swallow':'splash',.7,pan)
    api.toast('Too rough for '+riders[e.id][0]+'.',3600);api.save();return true
   case 'slip':api.fx('water',.5,pan);return true
   case 'home':{
    api.fx('land',.5,pan)
    const text=e.id?riders[e.id][1]:'Cabin 4 has its canoe back.'
    api.toast(text,5600);note(e.id?'canoe-'+e.id:'canoe-home',text);api.save();return true
   }
  }
 }

 // One character is one pixel of the lake, like everything else adrift.
 const ink={k:'#241a22',n:'#5b3b32',N:'#432a2a',m:'#8b5d44',M:'#b98560',w:'#fff4d6',p:'#e2b98a',g:'#5f8f45',G:'#36603a',h:'#a5bf5c',
  y:'#e8c860',s:'#8d8794',S:'#625d6e',d:'#37323f',r:'#d8432a',t:'#efc27c'}
 const rows={
  otter:[
   '....kkkkkk......',
   '..kknmmmmnkk....',
   '..knmmmmmmnk....',
   '.kknkmmmkmnkk...',
   '.knmmmkkmmmnk...',
   '..kMwwkkwwMk....',
   '..kMwwwwwwMk....',
   '...kMMwwMMk.....',
   '...knMMMMnk.....',
   '..knnmMMmnnk....',
   '..knmkmmkmnk....',
   '..knmkwwkmnk....',
   '..knmmkkmmnk....',
   '..knmMMMMmnk....',
   '..knmMMMMmnnk...',
   '..knmMMMMmnnnk..',
   '..knnmMMmnnkNnk.',
   '..kNnmmmmnNkkNnk'],
  turtle:[
   '.........kkkkkk.........',
   '......kkkhGhGGGkkk......',
   '....kkhhGghhgGggGGkk....',
   '...khhGgghGgghGgggGGk...',
   '..khGgggGhgggGhggGgGGkkk',
   '..kGGGGGGGGGGGGGGGGkkhyk',
   '.kyhyhyhyhyhyhyhyhkghghk',
   '..kkkkkkkkkkkkkkkkkhyhhk',
   '..khgk..........khgkkkk.',
   '...kk............kk.....'],
  raccoon:[
   '..kk.......kk.....',
   '.kSsk.....ksSk....',
   '.kSssSSSSSssSk....',
   '..kssswwwsssk.....',
   '.ksswwsSswwssk....',
   '.kddkddsddkddk....',
   'kwdddkdwdkdddwk...',
   '.kwwwwwkwwwwwk....',
   '..kkswwwwwskk.....',
   '...kSssssssk..kk..',
   '..kSssssssSk.kdsk.',
   '..kSkttttkSk.ksdk.',
   '..kdkgrrgkdk.kdsk.',
   '..kkkttttkkkkksdk.',
   '..kSsskkssSskdsk..',
   '..kSSsssssSSkkk...']
 }
 const cels=new Map()
 function cel(id,night){
  const key=id+!!night
  if(cels.has(key))return cels.get(key)
  const art=rows[id],q=document.createElement('canvas'),g=q.getContext('2d')
  q.width=max(...art.map(r=>r.length));q.height=art.length
  art.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.'){g.fillStyle=ink[k];g.fillRect(x,y,1,1)}}))
  if(night){g.globalCompositeOperation='source-atop';g.fillStyle='#12234f94';g.fillRect(0,0,q.width,q.height)}
  cels.set(key,q)
  return q
 }
 // Two halves, so whoever is aboard sits down inside the hull.
 const hulls=new Map(),SPAN=88
 function hull(yaw,night,face,fine=1){
  const key=[round(yaw*20)/20,!!night,face,fine].join('/')
  if(hulls.has(key))return hulls.get(key)
  if(hulls.size>40)hulls.delete(hulls.keys().next().value)
  const c=abs(cos(yaw)),z=sin(yaw)
  const p=(x,y,h)=>[c*x-z*y,.244*(x*z+c*y)-h]
  const beam=x=>19*(1-abs(x/SPAN)**2.6),sheer=x=>15+13*abs(x/SPAN)**3.2
  const at=[];for(let x=-SPAN;x<=SPAN;x+=8)at.push(x)
  const edge=(side,f=0)=>at.map(x=>p(x*(1-.1*f),side*beam(x)*(1-.3*f),sheer(x)*(1-f)-2*f))
  const layer=paint=>{
   const q=document.createElement('canvas');q.width=Math.ceil(200*fine);q.height=Math.ceil(96*fine)
   const g=q.getContext('2d');g.scale(fine,fine);g.translate(100,68);g.lineJoin='round'
   const shape=(k,pts)=>{g.beginPath();pts.forEach(v=>g.lineTo(...v));g.closePath();g.fillStyle=k;g.fill()}
   const line=(k,w,pts)=>{g.beginPath();pts.forEach(v=>g.lineTo(...v));g.lineWidth=w;g.strokeStyle=k;g.stroke()}
   paint(shape,line,g)
   if(night){g.globalCompositeOperation='source-atop';g.fillStyle='#0e2150a0';g.fillRect(-100,-68,200,96)}
   return q
  }
  const side=(n,shape,line)=>{
   shape('#c67a1f',[...edge(n),...edge(n,1).reverse()])
   shape('#eeb03b',[...edge(n,.08),...edge(n,.5).reverse()])
   shape('#fbd36b',[...edge(n,.16),...edge(n,.27).reverse()])
   shape('#8f4a1c',[...edge(n,.84),...edge(n,1).reverse()])
   line('#2b1a22',1.6,edge(n,1));line('#2b1a22',3.6,edge(n));line('#2f7a5a',2,edge(n));line('#8fd0a0',.7,edge(n,-.03))
  }
  const back=layer((shape,line)=>{
   side(-1,shape,line)
   shape('#5e3322',[...edge(-1),...edge(1).reverse()])
   shape('#a8683a',[...edge(-.86),...edge(.86).reverse()])
   for(let x=-72;x<=72;x+=12)line('#7a4427',1.4,[p(x,-beam(x)*.9,sheer(x)-1),p(x,beam(x)*.9,sheer(x)-1)])
   for(const x of [-46,46])line('#2b1a22',5,[p(x,-beam(x),sheer(x)),p(x,beam(x),sheer(x))]),line('#e8b877',2.6,[p(x,-beam(x),sheer(x)),p(x,beam(x),sheer(x))])
  })
  const front=layer((shape,line,g)=>{
   side(1,shape,line)
   if(c>.6){
    const [x,y]=p(58,beam(58),12)
    g.fillStyle='#2b1a22'
    for(const [u,v,w,h] of [[0,0,2,5],[5,0,2,9],[0,4,9,2]])g.fillRect(round(x+(face<0?9-u-w:u)),round(y+v-6),w,h)
   }
  })
  const made={back,front,seat:p(0,0,9),bow:p(SPAN,0,sheer(SPAN))}
  hulls.set(key,made)
  return made
 }
 const bird=(g,i,o,sky)=>window.CedarBirds.paintBird(g,i,o,sky)
 const LIFT={otter:7,egret:3,turtle:2,duck:6,raccoon:8} // up onto the seat
 function passenger(g,id,x,y,k,face,t,night,sky,uneasy=0){
  const jump=(uneasy>.5?round(abs(sin(t*13))*2):0)+round(LIFT[id]*k)
  if(id==='egret'){bird(g,7,{x,y:y+4-jump,face,size:.52*k,pose:uneasy>.5?'song':'rest',blink:t%4<.12,wire:true},sky);return}
  if(id==='duck'){
   bird(g,18,{x:x+face*12*k,y:y+3-jump,face,size:.4*k,pose:uneasy>.5?'song':'rest',blink:t%5<.12,wire:true},sky)
   const near=k>1.5,q=window.Drift[near?'big':'cel']('chick',night?'night':'day')
   for(let i=0;i<2;i++){g.save();g.translate(round(x-face*(13+i*15)*k),round(y+3-(t?abs(sin(t*2+i*2)):0)));g.scale(near?face:face*k,near?1:k);g.drawImage(q,-(q.width>>1),-q.height);g.restore()}
   return
  }
  // Up close on the sand he is drawn at twice the size on the same grid.
  const near=k>1.5,q=near?window.Drift.big(id,night?'night':'day',rows[id],ink):cel(id,night),bob=t&&id!=='turtle'?round(sin(t*1.8)*.6):0
  g.save();g.translate(round(x),round(y+(id==='turtle'?0:3)-jump+bob));g.scale(near?face:face*k,near?1:k);g.drawImage(q,-(q.width>>1),-q.height);g.restore()
 }
 function draw(g,x,y,yaw,size,t,night,{rider,rock=0,uneasy=0,beached=false}={},sky){
  const face=cos(yaw)<0?-1:1,h=hull(Math.asin(clip(sin(yaw),-1,1)),night,face,beached?size*(window.SceneRaster?.scale||1):1)
  const bob=t&&!beached?sin(t*1.6+1)*1.2:0,roll=t?rock*sin(t*9)*.07:0,flat=abs(cos(yaw))
  x=round(x);y=round(y)
  g.save();g.translate(x,y)
  g.fillStyle=beached?'#4a241f66':'#06234a78';g.beginPath();g.ellipse(0,2,size*(24+68*flat),size*(7+10*(1-flat)),0,0,PI*2);g.fill()
  if(!beached)for(let i=0;i<12;i++){
   const sway=t?sin(t*2.6+i*1.3)*(1+i*.2):0,w=size*(150*flat+22)*(1-i/14)
   g.globalAlpha=.4*(1-i/12);g.fillStyle=night?(i%3?'#4b4a5e':'#7c6b57'):(i%3?'#d08a2c':'#f2c25a')
   g.fillRect(round(-w/2+sway),4+i*2,round(w),1)
  }
  g.globalAlpha=1
  g.translate(0,bob);g.rotate(roll);g.scale(face*size,size)
  g.imageSmoothingEnabled=false
  g.drawImage(h.back,-100,-68,200,96)
  g.restore()
  if(rider)passenger(g,rider,x+face*h.seat[0]*size,y+h.seat[1]*size+bob,max(.8,size*1.45),face,t,night,sky,uneasy)
  g.save();g.translate(x,y+bob);g.rotate(roll);g.scale(face*size,size);g.imageSmoothingEnabled=false
  g.drawImage(h.front,-100,-68,200,96)
  g.restore()
  return [x+face*h.bow[0]*size,y+h.bow[1]*size+bob]
 }
 function fleeing(g,o,project,t,night,sky){
  const u=o.t,x=project(o.x,o.y)
  if(o.id==='egret'||o.id==='duck'){
   const i=o.id==='egret'?7:18,lift=u*u*70+u*46
   g.save();g.globalAlpha=clip((2.6-u)*2)
   bird(g,i,{x:x+o.way*u*150,y:o.y-20-lift,face:o.way,size:i===7?.5:.38,pose:'flight',air:true,flap:floor(u*9)%3},sky)
   g.restore()
   return
  }
  const k=clip(u/.55),X=x+o.way*k*46
  if(k<1)passenger(g,o.id,X,o.y-12-34*sin(PI*k)+k*14,.95,o.way,0,night,sky)
  else{
   const v=(u-.55)/1.3
   if(v<1){g.save();g.globalAlpha=1-v;g.strokeStyle=night?'#a9d4ee':'#efffff';g.lineWidth=1.5
    for(const r of [16,34]){g.beginPath();g.ellipse(X,o.y+4,4+r*v,(4+r*v)*.2,0,0,PI*2);g.stroke()}
    g.restore()}
  }
 }
 const floor=Math.floor
 // The line runs from the dog's end of the boat to her bow.
 function rope(g,a,b,taut,t,night){
  const sag=(1-taut)*clip(34-hypot(a[0]-b[0],a[1]-b[1])*.12,8,30)+(t?sin(t*3)*.6:0)
  for(const [w,k] of [[3,'#251a24'],[1.3,night?'#a08c78':'#ffe3a6']]){
   g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,...b);g.lineWidth=w;g.strokeStyle=k;g.stroke()
  }
 }
 // The evening she is brought back, she sits on the sand below the lodge.
 window.Discover?.add({under(g,s,v,t,night){
  const a=s.room==='camp'&&s.discover.drift?.ashore
  if(!a||a.day!==s.day)return
  const dark=night===true||night>.4
  draw(g,212,404,0,1.2,0,dark,{rider:a.rider,beached:true},window.CedarBirds.skyAt(s.minute,s.rain))
 }})
 return {voyage,tell,draw,rope,fleeing,moor,riders,kinds,notes,landing,EASY}
})()
