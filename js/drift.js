/* What is out on Cedar Lake. Three things are afloat each day, a loon keeps
   to one stretch of water with her chick, and a few unlit paper lanterns
   drift over from camp on dry nights. All of it answers the throttle. */
window.Drift=(()=>{
 'use strict'
 const {PI,abs,sin,cos,sign,round,floor,min,max,hypot,exp}=Math
 const clip=(v,a=0,b=1)=>max(a,min(b,v))
 const REACH=.44 // the same foreshortening as a course across the lake
 const EASY=.3 // slower than this, a find comes alongside
 const kept={
  float:'A glass fishing float, still in its net.',
  hat:'A straw hat. It fits him better than me.',
  mug:'An enamel mug, floating upright. Not a chip on it.',
  tug:'A little wooden tugboat. The paint has held up.',
  board:'The name off an old boat. Wren.'
 }
 const keepsakes=Object.keys(kept)
 const letters=[
  'If found, please write back. We are in Cabin 4. June',
  'Cabin 4 again. Did the first one float?',
  'The canoe is not lost. We know exactly where it is.',
  'We saw the loon with her chick up on her back.',
  'Dear lake, thank you for giving back one shoe.',
  'Cook says no more bottles.',
  'This is a different kind of bottle.',
  'Last day. If you see our lanterns, light them for us. June, Cabin 4'
 ]
 const visits=[
  'I let the boat drift, and a loon came over with a chick riding on her back.',
  'The loon’s chick is off her back and paddling now.',
  'The chick keeps putting its face in the water, just like her.',
  'The chick dived and came up somewhere else. She looked as surprised as I was.',
  'I could hardly tell the chick from its mother today.'
 ]
 // Low enough to be near water, clear of captions on a short screen.
 const spots=[[[440,618],[545,568],[770,622]],[[900,562],[1000,625],[1270,624]],[[1480,624],[1690,590],[1830,616]]]
 const homes=[[640,598],[1180,604],[1550,602]]
 // The day decides what is out and where. Setting out again never rerolls it.
 const roll=(day,n)=>{let h=(day*374761393+n*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0}
 const dark=s=>s.minute<325||s.minute>=1110
 const evening=s=>s.minute<325?s.day-1:s.day
 function book(s){
  const b=s.discover.drift??={}
  b.kept??=[];b.letters??=0;b.sits??=0
  if(b.day!==s.day){
   b.day=s.day;b.taken=[]
   const missing=keepsakes.filter(id=>!b.kept.includes(id))
   const daily=['ball','mayfly',...(b.letters<letters.length?['bottle']:[])]
   b.out=missing.length?[missing[roll(s.day,1)%missing.length]]:[]
   while(b.out.length<3&&daily.length)b.out.push(daily.splice(roll(s.day,2+b.out.length)%daily.length,1)[0])
  }
  if(b.night!==evening(s)){b.night=evening(s);b.lit=[]}
  return b
 }
 // One find lies close to the loon. The other two are in other waters,
 // so there is always more than one way round.
 function chart(day){
  const home=roll(day,9)%3,[hx,hy]=homes[home],side=roll(day,10)%2?1:-1
  const thirds=[home,(home+1)%3,(home+2)%3]
  return {loon:{x:hx,y:hy},finds:thirds.map((n,i)=>{
   if(!i)return {x:hx+side*84,y:hy+18}
   const [x,y]=spots[n][roll(day,11+i)%3]
   return {x,y}
  })}
 }
 const lamps=night=>[0,1,2].map(i=>{
  const [x,y]=spots[i][roll(night,21+i)%3]
  return {x:x+(roll(night,25+i)%60)-30,y:y-8}
 })
 // He keeps the hat and the ball while we stop to fish on the way.
 let worn=null
 function voyage(s,resumed){
  const b=book(s),map=chart(s.day)
  const canoe=window.Canoe?.voyage(s,b,[...b.out.map((id,i)=>map.finds[i]),map.loon])
  const finds=b.out.map((id,i)=>({id,...map.finds[i]})).filter(f=>!b.taken.includes(f.id))
   .map(f=>({...f,home:f.x,vx:0,vy:0,knock:0}))
  let lanterns=null,clock=0,spotted=null
  const loon={...map.loon,hx:map.loon.x,hy:map.loon.y,face:1,mode:'swim',age:0,alarm:0,ease:0,warned:false,
   called:9,stage:min(b.sits,4),met:b.loonDay===s.day}
  if(!resumed||!worn)worn={hat:false,ball:false}
  const crew={...worn,look:0,keen:false}
  const from=(m,f)=>hypot(f.x-m.x,(f.y-m.y)/REACH)
  const adrift=()=>[...finds.filter(f=>!f.taken),...(lanterns||[]).filter(f=>!f.lit),...(canoe?.mode==='loose'?[canoe]:[])]
  // The hull is long and narrow. Anything beside it is within reach.
  // The bow wave needs to be a little closer before it shoves.
  function alongside(m,f,k=1){
   const c=abs(cos(m.a))
   return abs(f.x-m.x)<(50+58*c)*k&&abs(f.y-m.y)<30+16*(1-c)
  }
  function float(f,m,dt,wind,out){
   const beside=alongside(m,f)
   f.knock=max(0,f.knock-dt)
   if(!beside)f.settled=false
   if(m.headway>=EASY&&!f.knock&&!f.settled&&alongside(m,f,.74)){
    // Too much way on. The bow wave shoulders it off, and it can be
    // followed at once. Nothing out here is ever lost.
    f.vx+=m.vx*.5;f.vy+=m.vy*.3+(f.y<m.y?-1:1)*110;f.knock=.9
    if(f.lit){f.lit=false;b.lit=b.lit.filter(n=>n!==f.n);out.push({type:'snuff',f})}
    else out.push({type:'knock',f})
   }
   const slow=exp(-dt*1.7)
   f.vx*=slow;f.vy*=slow
   f.x=clip(f.x+(f.vx+(abs(f.x-f.home)<130||f.x<f.home?wind*4:0))*dt,230,1942)
   f.y=clip(f.y+f.vy*REACH*dt,520,660)
   return beside&&m.headway<EASY&&!f.knock
  }
  function dive(m,out){
   const away=loon.x<m.x?-1:1
   let x=loon.x+away*330
   if(x<390||x>1790)x=m.x-away*330
   Object.assign(loon,{mode:'under',age:0,alarm:0,ease:0,warned:false,next:clip(x,390,1790)})
   out.push({type:'dive',f:loon})
  }
  function swim(m,dt,out){
   const l=loon
   l.age+=dt;l.called+=dt
   if(l.mode==='under'){
    if(l.age<3.8)return
    l.x=l.hx=l.next;l.y=l.hy=clip(l.hy+(l.hy>600?-34:30),556,632)
    l.mode='swim';l.age=0;l.face=l.x<m.x?1:-1
    out.push({type:'surface',f:l})
    return
   }
   const d=from(m,l)
   // She minds the motor more than the boat. Distance softens it.
   const noise=m.throttle*clip((600-d)/260)
   l.alarm=clip(l.alarm+dt*(noise>.28?.4+.6*noise:-.6),0,2)
   if(l.alarm>.28&&!l.warned){l.warned=true;out.push({type:'warn',f:l})}
   else if(!l.alarm)l.warned=false
   if(l.alarm>1.7||d<118&&m.headway>.3){dive(m,out);return}
   const quiet=m.throttle<.12&&d<350&&!l.alarm
   l.ease=quiet?l.ease+dt:max(0,l.ease-dt)
   const side=l.x<m.x?-1:1
   const gx=l.ease>1?m.x+side*150:l.hx+46*sin(clock*.13),gy=l.ease>1?clip(m.y+16,540,650):l.hy+9*sin(clock*.19)
   const dx=gx-l.x,dy=gy-l.y,far=hypot(dx,dy)
   if(far>3){
    const v=min(l.ease>1?24:11,far*.8)
    l.x+=dx/far*v*dt;l.y+=dy/far*v*dt*.6
    if(abs(dx)>8)l.face=sign(dx)
   }else if(l.ease>1)l.face=-side
   if(l.ease>6&&!l.met){
    l.met=true;b.loonDay=s.day;b.sits++
    out.push({type:'sit',f:l,n:b.sits})
   }
  }
  function tick(dt,m,wind){
   const out=[],night=dark(s)
   clock+=dt
   if(night&&!lanterns&&s.rain<.2){
    const b=book(s)
    lanterns=lamps(evening(s)).map((f,n)=>({...f,id:'lantern',n,home:f.x,vx:0,vy:0,knock:0,lit:b.lit.includes(n)}))
   }else if(!night)lanterns=null
   for(const f of finds){
    if(f.taken){f.taken+=dt;continue}
    if(!float(f,m,dt,wind,out))continue
    f.taken=dt;b.taken.push(f.id)
    let note=kept[f.id]
    if(note)b.kept.push(f.id)
    else if(f.id==='bottle')note=letters[b.letters++]
    if(f.id==='hat')crew.hat=worn.hat=true
    if(f.id==='ball')crew.ball=worn.ball=true
    out.push({type:'take',f,id:f.id,note,count:f.id==='bottle'?b.letters:b.kept.length})
   }
   for(let i=finds.length;i--;)if(finds[i].taken>.75)finds.splice(i,1)
   for(const f of lanterns||[])if(float(f,m,dt,wind,out)&&!f.lit){
    // Pulling away from one just lit should not blow it out again.
    f.lit=f.settled=true;b.lit.push(f.n)
    out.push({type:'light',f,all:b.lit.length===3})
   }
   swim(m,dt,out)
   canoe?.tick(dt,m,out)
   // He notices before you do. On a small screen he is the lookout.
   let near=null,d=Infinity
   for(const f of adrift()){const u=from(m,f);if(u<d){near=f;d=u}}
   crew.look=near&&d<820?(sign(near.x-m.x)||1)*(cos(m.a)<0?-1:1):0
   crew.keen=!!near&&d<360
   // With a tow on he watches the passenger instead.
   if(canoe?.mode==='tow'){crew.look=-1;crew.keen=canoe.fear>.5}
   if(crew.keen&&near&&spotted!==near){spotted=near;out.push({type:'spot',f:near})}
   else if(near===spotted&&d>520)spotted=null
   return out
  }
  function at(x,y){
   if(canoe?.mode==='loose'&&abs(canoe.x-x)<68&&abs(canoe.y-14-y)<30)return canoe
   let best=null,d=36
   for(const f of adrift()){const u=hypot(f.x-x,(f.y-8-y)*1.1);if(u<d){best=f;d=u}}
   return best
  }
  // Until she has been over today, a tap on her means keep a distance.
  const loonAt=(x,y)=>!loon.met&&loon.mode==='swim'&&hypot(loon.x-x,(loon.y-14-y)*1.2)<44
  return {finds,loon,canoe,crew,tick,at,loonAt,from,get lanterns(){return lanterns},dark:()=>dark(s)}
 }
 // Sound, a line at most, and the page it leaves in the journal.
 function tell(e,s,api,pan=0){
  if(window.Canoe?.tell(e,s,api,pan))return
  const b=s.discover.drift,note=(id,text)=>window.Journal?.remember(s,id,text)
  switch(e.type){
   case 'spot':
    api.fx('yip',.5)
    if(!b.shown&&!b.taken.length){b.shown=true;api.toast('He’s spotted something. Cut the motor early and glide up to it.',4300)}
    break
   case 'knock':case 'snuff':
    api.fx('splash',.3)
    if(e.type==='snuff')api.toast('My wake put it out.')
    else if(!b.wake){b.wake=true;api.toast('My wake pushed it off. Slower.',3000)}
    break
   case 'take':
    api.fx('water',.5)
    if(kept[e.id]){
     api.toast(e.note+(e.count===1?' I’ll hang it in the boathouse.':''),4600);note('drift-'+e.id,e.note)
    }else if(e.id==='bottle'){
     api.fx('page',.5);api.toast('A note in a bottle. “'+e.note+'”',6400)
     note('bottle-'+e.count,'I found a note in a bottle. “'+e.note+'”')
    }else if(e.id==='ball'){api.fx('yip');api.toast('So that’s where his ball went.')}
    else{window.Forage?.give(s,'mayfly',2);api.toast('Two mayflies on a leaf. Good bait if I stop to fish.',4300)}
    api.save()
    break
   case 'light':
    api.fx('peg',.6);api.save()
    if(e.all){
     api.toast('Three lights on the water.',4300)
     note('lanterns-'+b.night,'I lit the paper lanterns that had drifted over from camp. Three lights on the water.')
     api.fx('loon',.7,pan)
    }else if(b.lit.length===1)api.toast('A paper lantern from camp. The wick still lights.',4300)
    break
   case 'warn':
    api.fx('loon',.9,pan)
    if(!b.hush){b.hush=true;api.toast('A loon. Easy on the motor.',3000)}
    break
   case 'dive':api.fx('splash',.4,pan);break
   case 'sit':{
    api.fx('loon',.8,pan)
    const text=visits[min(e.n,visits.length)-1]
    if(e.n<=visits.length){api.toast(text,5200);note('loon-'+e.n,text)}
    api.save()
   }
  }
 }
 // One character is one pixel of the lake.
 const ink={k:'#241a22',w:'#fff8e0',W:'#d8d4bd',y:'#ffd662',Y:'#d89a35',s:'#f0c56e',S:'#b97f3a',r:'#d8432a',R:'#93271f',
  b:'#8c4a28',B:'#5b2b20',o:'#c9793b',u:'#3f7fb5',U:'#28527f',c:'#cfeee9',g:'#69b88f',G:'#2f7a62',h:'#a9ecc4',t:'#e2b98a',n:'#6d5347',N:'#453640',m:'#8f7564'}
 const rows={
  float:[
   '.......kkkkkkkk.......',
   '.....kkGGtGGGtkkk.....',
   '....kGGghtggggtGGk....',
   '...kGghwwthhggtgGGk...',
   '..kttthwwthhhgtggGtk..',
   '..kGghtttthhggtgttGk..',
   '.kGghhhhhtttttttggGGk.',
   '.kGghhhhhthhggtgggGGk.',
   '.kGtthhhhthggggtggGGk.',
   'kGGggttthtggggggttGGGk',
   'kGGggggttttttttttgGGGk',
   'kGGGgggggtggggtggGGGGk',
   '.kGGGggggtgggggtGGGGk.',
   '.kGGttgggtggggtttGGGk.',
   '.kGGGGttttttttGGGGGGk.',
   '..kGGGGGGtGGGtGGGGGk..',
   '..kkGGGGGtGGGtGGGGkk..',
   '...kkGGGGtGGtGGGkkk...',
   '....kkkGGttttGkkk.....',
   '......kkkkkkkkk.......'],
  hat:[
   '...........kkkkkkkk...........',
   '.........kksssyyssskk.........',
   '........kssyyyyyyyssSk........',
   '........ksyysyysyyssSk........',
   '.......kssyyyyyyyysssSk.......',
   '.......krrrrrrrrrrrRRRk.......',
   '.......kRrrrrrrrrRRRRRk.......',
   '...kkkkkSssSssSssSSSSSkkkkk...',
   '.kksyyyyysssssssssssssssSSSkk.',
   'ksyyyysyyyyysssysssssSssSSSSSk',
   '.kkSSssssSssssSssssSSSSSSSSkk.',
   '...kkkkkkkkkkkkkkkkkkkkkkkk...'],
  mug:[
   '...kkkkkkkkkkkk.....',
   '..kwwwwwwwwwwWWk....',
   '..kUkkkkkkkkkkUkkk..',
   '..kuUUUUUUUUUUUkUUk.',
   '..kucuuuuuuuuUUkkuUk',
   '..kucwuuuuuuuUUk.kUk',
   '..kucwuucuuuuUUk.kUk',
   '..kucuuuuuuucUUk.kUk',
   '..kucuuuuuuuuUUkkuUk',
   '..kuuuucuuuuuUUkUUk.',
   '..kuuuuuuuuuUUUkkk..',
   '..kkuuuuuuuUUUkk....',
   '...kkkkkkkkkkkk.....'],
  tug:[
   '..............kkkk..............',
   '..............kRrk..............',
   '..............krrk..............',
   '..............kwwk..............',
   '..............krrk..............',
   '.........kkkkkkrRkkk............',
   '.........kssssssssSk............',
   '.........kkkkkkkkkkkk...........',
   '..........kwwwwwwwWk............',
   '..........kwkkwkkwWk............',
   '..........kwuukuuwWk............',
   '..........kwwwwwwwWk.........kk.',
   '.kkkkk....kwwwwwwwWk.....kkkkok.',
   'kosssokkkkkkkkkkkkkkkkkkkkssosk.',
   'kroooooooooooooooooooooooooorRk.',
   '.krrrrrrrrrrrrrrrrrrrrrrrrrrRk..',
   '.kRrwwrrrrrrrrrrrrrrrrrrrrrRRk..',
   '..kRrrrrrrrrrrrrrrrrrrrrrRRRk...',
   '..kkBBBBBBBBBBBBBBBBBBBBBBBkk...',
   '....kkkkkkkkkkkkkkkkkkkkkkk.....'],
  board:[
   '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
   'kosssossssssossssssssosssssssosssssssk',
   'kouuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuUok',
   'kouuwuuuwuuwwwwuuuwwwwwuuwuuuwuuuuuUok',
   'ksuuwuuuwuuwuuuwuuwuuuuuuwwuuwuuuuuUbk',
   'kouuwuwuwuuwwwwuuuwwwwuuuwuwuwuuuuuUok',
   'kbuuwwuwwuuwuwuuuuwuuuuuuwuuwwuuuuuUok',
   'kouuwuuuwuuwuuwuuuwwwwwuuwuuuwuuuuuUbk',
   'koUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUok',
   'kbobbobbbobbbbobbbbbobbbbobbbbobbbbbBk',
   '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.'],
  ball:[
   '....kkkkk....',
   '..kkyyyyykk..',
   '.kyywyyyyyYk.',
   '.kywwyyyywYk.',
   'kyyyyyyywyyYk',
   'kwwyyyywyyyYk',
   'kyywyywyyyYYk',
   'kyyywywyyyYYk',
   '.kyyywyyyYYk.',
   '.kYyywyyYYYk.',
   '..kkYYYYYkk..',
   '....kkkkk....'],
  bottle:[
   '.......................kkkk...',
   '....................kkkkttkk..',
   '...............kkkkkhhkkttbk..',
   '..........kkkkkhhhhhhgGkbbk...',
   '......kkkkhhhhhhwwggGGkkkk....',
   '...kkkhhwwwwwwwwwWgGkkk.......',
   '..khhhwwWWwwWWwwWgGkk.........',
   '.khggwwwWWwwwwWgGGk...........',
   '.kgggwwWwwWWgggGGk............',
   '.kGgggWWWgggGGGkk.............',
   '..kGGGGGGGGGkkkk..............',
   '...kkkkkkkkkk.................'],
  leaf:[
   '..........kkkkkkkkkk........',
   '.....kkkkkggggggggggkkkk....',
   '..kkkgghggggggggghgggggGkkk.',
   'kkhhhhhhhhhhhhhhhhhhhhhhGGGk',
   '..kkGgggggghggggggggGGGGkkk.',
   '....kkkkGGGGGGGGGGGkkkkk....',
   '........kkkkkkkkkkk.........'],
  lantern:[
   '......kkkkkkkk......',
   '....kkBbbbbbbBkk....',
   '...kWWtWWWWWtWWWk...',
   '..kWwwtwwwwwtwwWWk..',
   '..kwwwtwwwwwtwwwWk..',
   '..kttttttttttttttk..',
   '..kwwwtwwwwwtwwwWk..',
   '..kwwwtwwwwwtwwwWk..',
   '..kwwwtwwwwwtwwwWk..',
   '..kttttttttttttttk..',
   '..kwwwtwwwwwtwwwWk..',
   '..kwwwtwwwwwtwwWWk..',
   '...kWWtWWWWWtWWWk...',
   '.kkkkBbbbbbbbBkkkkk.',
   'kobbbobbbbbobbbbobBk',
   '.kkkkkkkkkkkkkkkkkk.'],
  chick:[
   '...........kkkk..',
   '..........knnnnk.',
   '..........knwknkk',
   '..........knnnnkN',
   '.kk......knnnnk..',
   'kmnkkkkkknnmnk...',
   'knnmmnnnnnmmnk...',
   '.knnnmmmmnnnk....',
   '..kkNNNNNNkk.....'],
  young:[
   '................kkkk...',
   '...............kNNNNkk.',
   '...............kNwkNkkk',
   '...............kNNNNk..',
   '...............kNmmk...',
   '.kk...........kNmmk....',
   'kNNkkkkkkkkkkkNNmmk....',
   'kNNNmNNmNNmNNNNmmmk....',
   '.kNmNNmNNmNNNmmwmk.....',
   '..kmmwwmwwmmwwwwk......',
   '...kkkkkkkkkkkkk.......']
 }
 const cels=new Map()
 // Night pulls every colour toward the water. A lit lantern keeps its own.
 function cel(id,tone='day'){
  const key=id+tone
  if(cels.has(key))return cels.get(key)
  const art=rows[id],c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=max(...art.map(r=>r.length));c.height=art.length
  art.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.'){g.fillStyle=ink[k];g.fillRect(x,y,1,1)}}))
  if(tone!=='day'){
   g.globalCompositeOperation='source-atop'
   if(tone==='lit'){
    g.fillStyle='#ff8a2c70';g.fillRect(0,0,c.width,c.height)
    g.fillStyle='#ffe58c9e';g.fillRect(5,5,10,8)
    g.fillStyle='#fffbd8';g.fillRect(8,8,4,4)
   }else{g.fillStyle='#12234f94';g.fillRect(0,0,c.width,c.height)}
  }
  cels.set(key,c)
  return c
 }
 // Twice the size on the same grid. Corners are rounded off where two
 // neighbours agree, so the larger drawing keeps single-pixel edges.
 const large=new Map()
 function big(id,tone,art=rows[id],inks=ink){
  const key=id+tone
  if(large.has(key))return large.get(key)
  const w=max(...art.map(r=>r.length)),h=art.length
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=w*2;c.height=h*2
  const at=(x,y)=>art[y]?.[x]||'.'
  const put=(x,y,k)=>{if(k!=='.'){g.fillStyle=inks[k];g.fillRect(x,y,1,1)}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=at(x,y),a=at(x,y-1),b=at(x+1,y),d=at(x-1,y),e=at(x,y+1)
   put(2*x,2*y,d===a&&d!==e&&a!==b?a:p);put(2*x+1,2*y,a===b&&a!==d&&b!==e?b:p)
   put(2*x,2*y+1,e===d&&e!==b&&d!==a?d:p);put(2*x+1,2*y+1,b===e&&b!==a&&e!==d?e:p)
  }
  if(tone!=='day'){g.globalCompositeOperation='source-atop';g.fillStyle='#12234f94';g.fillRect(0,0,c.width,c.height)}
  large.set(key,c)
  return c
 }
 // A wet edge catches the light now and then, enough to notice from afar.
 function glint(g,x,y,t,seed,night){
  const u=(t+seed*.37)%3.8
  if(!t||u>.42)return
  const r=round(5*sin(PI*u/.42))
  g.fillStyle=night?'#d5ecff':'#ffffff'
  g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);g.fillRect(x-1,y-1,3,3)
 }
 function glow(g,x,y,r,color,alpha){
  const m=g.createRadialGradient(x,y,0,x,y,r)
  m.addColorStop(0,color);m.addColorStop(1,color.slice(0,7)+'00')
  g.save();g.globalAlpha*=alpha;g.fillStyle=m;g.fillRect(round(x-r),round(y-r),r*2,r*2);g.restore()
 }
 // It sits a few pixels into the water over its own broken reflection.
 const sunk={float:5,hat:1,mug:4,tug:3,board:3,ball:4,bottle:2,leaf:1,lantern:2,chick:1,young:1}
 function afloat(g,id,x,y,t,night,{lit=false,face=1,seed=0}={}){
  const art=cel(id,lit?'lit':night?'night':'day'),w=art.width,h=art.height-sunk[id]
  const bob=t?round(sin(t*2.1+seed)*1.3):0
  x=round(x);y=round(y)
  g.save();g.translate(x,y);g.scale(face,1)
  const left=-(w>>1)
  if(lit){
   const beat=t?.9+.1*sin(t*9+seed*3):1
   glow(g,0,-8,46,'#ff9a3c8a',beat)
   for(let i=0;i<15;i++){
    const k=1-i/15,sway=t?sin(t*2.3+i*1.7+seed)*(1+i*.3):0,span=(5+i%4*3)*(1-i*.02)
    g.globalAlpha=k*.75*beat;g.fillStyle=i%4?'#ff9b3f':'#ffe9a0'
    g.fillRect(round(-span/2+sway),4+i*3,round(span),1)
   }
   g.globalAlpha=1
  }
  g.fillStyle=night?'#030b2470':'#06346078'
  g.fillRect(left+2,0,w-4,2);g.fillRect(left+5,2,w-10,1)
  for(let i=0;i<min(h,14);i++){
   const sway=t?round(sin(t*2.7+i*.9+seed)*(.6+i*.13)):0
   g.globalAlpha=(night?.24:.4)*(1-i/15)
   if(i%3!==2)g.drawImage(art,0,h-1-i,w,1,left+sway,2+i,w,1)
  }
  g.globalAlpha=1
  g.drawImage(art,0,0,w,h+bob,left,-h-bob,w,h+bob)
  // A small collar of light where the ripples meet it.
  g.fillStyle=night?'#9ccbe6b0':'#eefff8d9'
  const lap=t?round(sin(t*2.1+seed+1)*2):0
  g.fillRect(left-3+lap,0,6,1);g.fillRect(left+w-5-lap,1,8,1);g.fillRect(left+round(w*.4)+lap,2,5,1)
  g.restore()
 }
 function ring(g,x,y,u,r,night){
  if(u<=0||u>=1)return
  g.save();g.globalAlpha*=(1-u)*.85;g.strokeStyle=night?'#a9d4ee':'#efffff';g.lineWidth=1.5
  g.beginPath();g.ellipse(x,y,4+r*u,(4+r*u)*.2,0,0,PI*2);g.stroke();g.restore()
 }
 function paintLoon(g,l,x,t,night,s){
  const y=round(l.y)
  if(l.mode==='under'){
   for(let i=0;i<3;i++)ring(g,x,y,l.age/1.5-i*.22,46,night)
   return
  }
  const face=l.face||1,stage=l.stage,near=l.ease>1
  const beat=(t+3)%8.6
  const pose=l.alarm>.28?'song':!near&&t&&beat>6.9&&beat<8?'dip':'rest'
  if(l.age<1.3)for(let i=0;i<2;i++)ring(g,x,y,l.age/1.3-i*.25,38,night)
  for(let i=1;i<4;i++){
   g.globalAlpha=.34-.08*i;g.fillStyle=night?'#8fbede':'#eaffff'
   g.fillRect(round(x-face*(16+i*11)-6),y+i*2,12,1);g.fillRect(round(x-face*(16+i*11)-4),y-i,9,1)
  }
  g.globalAlpha=1
  const sky=window.CedarBirds.skyAt(s.minute,s.rain)
  const young=(dx,dy,id)=>afloat(g,id,x+dx,y+dy,t,night,{face,seed:2})
  if(stage>0)young(-face*(stage>2?52:42),stage>1?9:6,stage>2?'young':'chick')
  g.save()
  g.globalAlpha=.25;g.translate(0,2*y+2);g.scale(1,-1);g.beginPath();g.rect(x-50,y-24,100,24);g.clip()
  window.CedarBirds.paintBird(g,8,{x,y,face,size:LOON,pose,water:true,blink:t%4.7<.12&&t>0},sky)
  g.restore()
  window.CedarBirds.paintBird(g,8,{x,y,face,size:LOON,pose,water:true,blink:t%4.7<.12&&t>0},sky)
  if(!stage){
   const c=cel('chick',night?'night':'day')
   g.save();g.translate(round(x-face*7),y-22+(t?round(sin(t*1.7)*.6):0));g.scale(face,1);g.drawImage(c,-8,-1);g.restore()
  }
 }
 const LOON=.62
 // Everything in the water, with the depth it should be sorted at.
 function scene(g,trip,project,m,t,night,s){
  const list=[]
  for(const f of trip.finds)if(!f.taken)list.push({y:f.y,draw(){
   const x=project(f.x,f.y),id=f.id==='mayfly'?'leaf':f.id
   if(f.knock)ring(g,x,f.y,1-f.knock/.9,40,night)
   afloat(g,id,x,f.y,t,night,{seed:f.home})
   glint(g,round(x)+4,round(f.y)-(id==='leaf'?5:9),t,f.home,night)
   if(id==='leaf')for(const [dx,dy,face] of [[-5,-13,1],[7,-11,-1]])fly(g,round(x)+dx,round(f.y)+dy,face,night)
  }})
  for(const f of trip.lanterns||[])list.push({y:f.y,draw(){
   const x=project(f.x,f.y)
   if(f.knock)ring(g,x,f.y,1-f.knock/.9,40,night)
   afloat(g,'lantern',x,f.y,t,night,{seed:f.home,lit:f.lit})
   if(!f.lit)glint(g,round(x)-4,round(f.y)-14,t,f.home,night)
  }})
  list.push({y:trip.loon.y,draw(){paintLoon(g,trip.loon,project(trip.loon.x,trip.loon.y),t,night,s)}})
  return list.sort((a,b)=>a.y-b.y)
 }
 // Lifted over the gunwale in one short arc.
 function aboard(g,trip,project,m,night){
  for(const f of trip.finds)if(f.taken){
   const u=clip(f.taken/.7),k=u*u*(3-2*u),art=cel(f.id==='mayfly'?'leaf':f.id,night?'night':'day')
   const x0=project(f.x,f.y),x1=project(m.x,m.y),x=x0+(x1-x0)*k,y=f.y+(m.y-30-f.y)*k-30*sin(PI*u)
   ring(g,x0,f.y,u,34,night)
   g.save();g.globalAlpha=clip((1-u)*6);g.drawImage(art,round(x-art.width/2),round(y-art.height));g.restore()
  }
 }
 function fly(g,x,y,face,night){
  const F=window.Forage
  if(!F)return
  F.cels.mayfly.forEach((r,j)=>{for(let i=0;i<r.length;i+=2){
   const k=r[i]
   if(j%2===0&&k!=='.'){g.fillStyle=night?'#3b4a72':F.ink[k];g.fillRect(x+face*(i>>1)-(face<0?0:5)+(face<0?5:0),y+(j>>1),1,1)}
  }})
 }
 // Hat and ball travel with him. Drawn in the poodle's own coordinates.
 function dress(g,crew,face,up){
  const head=up?[16,-36]:[7,-37],mouth=up?[27,-23]:[18,-24]
  if(crew.hat){
   const c=cel('hat')
   g.save();g.translate(head[0]*face,head[1]);g.rotate(-.1*face);g.drawImage(c,-14,-9,28,11);g.restore()
  }
  if(crew.ball){const c=cel('ball');g.drawImage(c,round(mouth[0]*face)-6,mouth[1]-5,12,11)}
 }
 // Everything brought home hangs from the big beam over the slip.
 const pegs={float:[352,22],hat:[432,8],tug:[519,17],mug:[604,10],board:[687,16]}
 function hang(g,s,t,night){
  const have=s.discover.drift?.kept
  if(!have?.length)return
  const u=1/SceneRaster.scale,calm=s.calm
  for(const id of have){
   const [x,drop]=pegs[id]||[],art=big(id,night?'night':'day')
   if(!x)continue
   const w=art.width*u,h=art.height*u,wide=id==='board'||id==='tug'
   const sway=calm?0:round(sin(t*.8+x)*1.2)*u,top=56
   g.fillStyle='#2b1720';g.fillRect(x-1.5,top-4,3,5);g.fillStyle='#e3a35a';g.fillRect(x-.75,top-4,1.5,3)
   g.strokeStyle=night?'#6b5a55':'#d9b27c';g.lineWidth=u
   g.beginPath()
   if(wide){g.moveTo(x,top);g.lineTo(x-w*.36+sway,top+drop+(id==='tug'?h*.7:1));g.moveTo(x,top);g.lineTo(x+w*.36+sway,top+drop+(id==='tug'?h*.7:1))}
   else{g.moveTo(x,top);g.lineTo(x+sway,top+drop+1)}
   g.stroke()
   g.drawImage(art,round((x-w/2+sway)/u)*u,round((top+drop)/u)*u,w,h)
  }
 }
 window.Discover?.add({under(g,s,v,t,night){if(s.room==='boathouse')hang(g,s,t,night>.4||night===true)}})
 return {voyage,tell,scene,aboard,dress,book,chart,keepsakes,letters,visits,rows,cel,big}
})()
