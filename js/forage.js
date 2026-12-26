/* Live bait from the walk down. Two of these turn up along the trail each
   day. Each is good for one bite, and fish come a long way for any of them. */
window.Forage=(()=>{
 'use strict'
 const kinds={
  hopper:{name:'Grasshopper',label:'Catch the grasshopper',got:'Got it. Fish will cross the lake for a grasshopper.',
   note:'I caught a grasshopper on the way to the lake. Fish can’t leave one alone.',spots:[[548,449],[1120,362],[806,452]]},
  mayfly:{name:'Mayfly',label:'Pick up the mayfly',got:'A mayfly. Even the wary fish want these.',
   note:'I found a mayfly resting on the fence. Even the wary fish want them.',spots:[[600,257],[418,257],[905,257]]},
  grub:{name:'Beetle grub',label:'Turn over the stone',got:'A fat beetle grub. No fish will think twice.',
   note:'I turned over a stone on the trail and found a fat grub for the hook.',spots:[[676,440],[210,436],[1064,446]]}
 }
 const order=Object.keys(kinds)
 // The day decides what is out and where. Coming back never rerolls it.
 const roll=(day,n)=>{let h=(day*374761393+n*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0}
 function today(day){
  const missing=roll(day,1)%3
  return order.filter((_,i)=>i!==missing).map((id,i)=>{
   const [x,y]=kinds[id].spots[roll(day,i+2)%3]
   return {id,x,y}
  })
 }
 function book(s){
  const f=s.discover.forage??={day:s.day,taken:[]}
  if(f.day!==s.day){f.day=s.day;f.taken=[];delete f.led}
  return f
 }
 const carried=s=>{const f=s.discover?.forage;return f?.kit&&kinds[f.kit]?{id:f.kit,left:f.left||1,...kinds[f.kit]}:null}
 // A bite takes the bait, whether or not the fish comes in.
 function spend(s){
  const f=s.discover?.forage
  if(!f?.kit)return
  f.left=(f.left||1)-1
  if(f.left<1){delete f.kit;delete f.left}
 }
 // Bait picked up somewhere other than the trail.
 function give(s,id,n=1){
  const f=book(s)
  f.left=(f.kit?f.left||1:0)+n;f.kit=id
 }
 const around=s=>today(s.day).filter(b=>!book(s).taken.includes(b.id))
 // Grasshoppers jump once as someone comes close, then sit tight.
 let hop=null,led=0
 function where(b,t=Infinity,calm){
  if(b.id!=='hopper'||!hop)return {x:b.x,y:b.y,z:0}
  const u=calm?1:Math.max(0,Math.min((t-hop.at)/.55,1))
  return {x:b.x+(hop.x-b.x)*u,y:b.y,z:Math.sin(u*Math.PI)*34,air:u>0&&u<1}
 }
 function items(s,A){
  if(s.room!=='trail')return
  for(const b of around(s)){
   const {x,y}=where(b),rail=b.id==='mayfly'
   if(rail)A('bait-mayfly',kinds.mayfly.label,x-17,y-27,34,34,x,357,'up')
   else A('bait-'+b.id,kinds[b.id].label,x-19,y-19,38,28,x+(x>720?-30:30),y,x>720?'right':'left')
  }
 }
 function use(id,s,api){
  if(!id.startsWith('bait-'))return false
  const b=around(s).find(b=>'bait-'+b.id===id)
  if(!b||s.room!=='trail')return true
  const at=where(b)
  if(b.id==='hopper'&&Math.hypot(s.p.x-at.x,s.p.y-at.y)>66){api.toast('It hopped off.');return true}
  const f=book(s),k=kinds[b.id],nose=s.discover.treat==='ready'&&f.led===b.id
  f.left=(f.kit?f.left||1:0)+(nose?2:1)
  f.taken.push(b.id);f.kit=b.id
  if(nose){delete s.discover.treat;delete f.led}
  api.hold(b.id==='mayfly'?'reach':'pet',.67);api.fx('cloth',.62)
  api.toast(nose?'He found two. '+k.got:k.got,4300)
  window.Journal?.remember(s,'livebait-'+b.id,k.note)
  api.save()
  return true
 }
 function tick(s,v,api,dt){
  if(s.room!=='trail'){hop=null;led=0;return}
  const out=around(s),b=out.find(b=>b.id==='hopper')
  if(b&&!hop&&Math.hypot(s.p.x-b.x,s.p.y-b.y)<76){
   const away=s.p.x<b.x?1:-1
   hop={x:Math.max(150,Math.min(b.x+away*96,1270)),at:v.t}
   api.fx('cloth',.25)
  }
  // Someone who shared his supper gets a guide the next time out.
  if(s.discover.treat!=='ready'||!out.length||v.t<led)return
  const f=book(s),find=out.find(b=>b.id===f.led)||out[0]
  const {x,y}=where(find)
  if(f.led!==find.id){f.led=find.id;api.toast('He’s onto something.')}
  led=v.t+7.5
  if(Math.hypot(s.p.x-x,s.p.y-y)>90)api.dog(x-(s.p.x<x?31:-31),find.id==='mayfly'?366:y+3)
 }
 // One character is one pixel of the scene.
 const ink={k:'#241a22',g:'#7fa63a',G:'#4f7430',y:'#d9e06a',w:'#fff6d2',W:'#d9d3b6',b:'#8c5a35',o:'#c98b4a',s:'#8f8a8c',S:'#625a69',h:'#c9c0b1',d:'#40384a',m:'#6b8a3c',c:'#f3dcae',C:'#c99a6a',e:'#1f1017'}
 const cels={
  hopper:[
   'kk.........................kk.',
   '.kkk.....................kkGGk',
   '...kkk..................kGGgkk',
   '.....kk...............kkGGgk..',
   '....kkkkkk.........kkkGGgkGk..',
   '..kkyyyyykkkkkkkkkkwGGggkkGk..',
   '.kyyyyyyygggggggggwwGggkk.kGk.',
   '.kykkyyggyggggwwwwwGGgkk..kGk.',
   'kyykkyggggyggggwwGGGGkk....kGk',
   'kyyyyygggggGGGGGGGGGkk.....kGk',
   '.kyyyggkGGGGGGGGkkkk.......kGk',
   '..kkkkkkkGkkkkGk...........kGk',
   '....kGk..kGk..kGk..........kGk',
   '...kGk...kGk...kGk........kGkk',
   '..kkkk..kkkk...kkkk......kkkkk'],
  leap:[
   'kk............................',
   '.kkk........kkkkkkkk..........',
   '...kkk...kkkwwwwwwwwkkk.......',
   '....kkkkkwwwwcwwwcwwwwWkkk....',
   '..kkyyyyykkwwwwcwwwWWWWWWWk...',
   '.kyyyyyyyggkkkwwwwWWWWkkkk....',
   '.kykkyyggyggggkkkkkkkkGGGkk...',
   'kyykkyggggygggggGGGGGgkkGGGkk.',
   'kyyyyygggggGGGGGGGkkkk..kkkGGk',
   '.kyyyggkGGGGGGkkkk.........kGk',
   '..kkkkkkGkkkGk..............kk',
   '....kGk.kGk.kGk...............'],
  mayfly:[
   '.........kkkk........',
   '.......kkwwwWk.......',
   '......kwwcwwWk.......',
   '.....kwwwwcwWk.......',
   '.....kwcwwwwWk.......',
   '....kwwwcwwWWk.......',
   '....kwwwwcwWk........',
   '....kwcwwwwWk........',
   '....kwwwcwwWk........',
   '.....kwwwcWWk........',
   '.....kwcwwWk.......kk',
   '..kkkkwwwWkkk....kkk.',
   '.koobbkkkkbbbkkkkk...',
   '.kekoobobobobbbbkkkk.',
   '.kkkbobobobkkkkk...kk',
   '..k.kkkkkkkk.........',
   '.k..k..k..k..........'],
  grub:[
   '........kkkkkkk.....',
   '.....kkkcwwwwwckkk..',
   '...kkcwwckwwwkcwwck.',
   '..kcwwwkccwwkccwwwck',
   '.kcwwkcccckkcccckwck',
   '.kwwkccCk....kkCCkck',
   'kcwkccCk.......kkkk.',
   'kwwkcCk.............',
   'kckbbkk..k..........',
   'kbbobbk.kk..........',
   'kbkbbbkkk...........',
   '.kkkkkk.............'],
  stone:['........kkkkkkkkkk........','.....kkkhhhhhhhhsskkk.....','...kkhhhhhsshhhhsssSSkk...','..khhhsshhhhhhsssssSSSSk..','.kmhhhhhhhssshhsssSSSSSSk.','.kmmsssssssssssssSSSSSSdk.','.kmmmSSSSSSSSSSSSSSSdddkk.','..kkddddddddddddddddkkk...'],
 }
 function cel(g,name,x,y,flip){
  const rows=cels[name],u=1/SceneRaster.scale,w=rows[0].length
  const left=Math.round((x-w*u/2)/u)*u,top=Math.round((y-rows.length*u)/u)*u
  rows.forEach((row,j)=>{for(let i=0;i<w;i++){
   const k=row[flip?w-1-i:i]
   if(k&&k!=='.'){g.fillStyle=ink[k];g.fillRect(left+i*u,top+j*u,u,u)}
  }})
 }
 function under(g,s,v,t,night){
  if(s.room!=='trail')return
  // The bugs are painted by day, and the wood around them has a night
  // painting of its own. Dim them to match, or they shine out of it.
  if(night)return WeatherArt.settle(g,s,false,g=>under(g,s,v,t,false))
  for(const b of around(s)){
   const {x,y,z,air}=where(b,v.t,s.calm)
   if(b.id!=='mayfly'){
    g.fillStyle='#2a142a66';g.beginPath();g.ellipse(x,y,b.id==='grub'?12:10,b.id==='grub'?2.6:1.6,0,0,Math.PI*2);g.fill()
   }
   // It gives itself away now and then with a small hop on the spot.
   const beat=(t+x)%4.7,spring=b.id==='hopper'&&!s.calm&&!air&&beat<.34?Math.sin(beat/.34*Math.PI)*7:0
   const twitch=!s.calm&&Math.sin(t*1.9+x)>.94?1/SceneRaster.scale:0
   if(b.id==='hopper')cel(g,air||spring>3?'leap':'hopper',x,y-z-spring-twitch,!!hop&&hop.x>b.x)
   else cel(g,b.id==='grub'?'stone':'mayfly',x,y-(b.id==='mayfly'?twitch:0),false)
  }
 }
 // The same drawing, doubled, for the hook and the tackle box.
 function onHook(g,id,w,h){
  const rows=cels[id],u=2,left=Math.round((w-rows[0].length*u)/2),top=Math.round((h-rows.length*u)/2)
  g.clearRect(0,0,w,h)
  rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.'){g.fillStyle=ink[k];g.fillRect(left+i*u,top+j*u,u,u)}}))
 }
 const api={kinds,today,around,carried,spend,give,onHook,cels,ink}
 window.Discover?.add({items,use,tick,under})
 return api
})()
