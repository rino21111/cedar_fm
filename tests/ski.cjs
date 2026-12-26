// node --test tests/ski.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const root=path.join(__dirname,'..')

function hill(){
 const window={},c=vm.createContext({window,Math,Number,Array})
 for(const f of ['ski-hill','ski-ride'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),c)
 return {H:window.SkiHill,make:window.SkiRide.make}
}
function ski(policy,{from=40,seconds=200,fps=60,day=1}={}){
 const {H,make}=hill(),ride=make(),a=ride.a,events=[];ride.place(from,day)
 let t=0,slow=1e9
 while(t<seconds&&!a.done){
  policy(ride,a,H,t);events.push(...ride.advance(1/fps));t+=1/fps;if(a.leap!==2)slow=Math.min(slow,a.vx)
  assert.ok([a.x,a.y,a.vx,a.vy,a.v,a.angle].every(Number.isFinite))
  if(!a.rope&&!a.on&&!a.track)assert.ok(a.y<=H.ground(a.x)+1,'under the snow at '+Math.round(a.x))
 }
 return {a,events,t,slow,H}
}
const idle=()=>{}
// Jumps off every lip and turns over once if the jump is long enough.
const flow=(r,a,H)=>{
 if(a.rope){r.release();return}
 if(a.track){if(a.hop<=0||!a.spun&&a.hop>20)r.hold();else r.release();return}
 if(a.air){if(a.jumped&&a.flown>.35&&a.spun<1&&!a.flip&&!a.held)r.hold();else if(a.flown>.5||a.flown<.3)r.release();return}
 if(H.lakes.some(l=>a.x>l.l&&a.x<l.r)||H.slope(a.x)>-.05&&H.slope(a.x-40)<-.02)r.hold();else r.release()
}
const mash=(r,a,H,t)=>{if(t%1.1<.1)r.hold();else r.release()}

test('the hill goes down through every place without a break',()=>{
 const {H}=hill()
 for(let x=0;x<H.LENGTH;x+=5)if(!H.tracks.some(t=>t.kind==='spiral'&&x>t.l-640&&x<t.l))assert.ok(Math.abs(H.ground(x+1)-H.ground(x))<5.5,'a cliff at '+x)
 for(const p of H.PLACES)assert.ok(H.ground(p.end)>H.ground(p.x)+800)
 for(let x=0;x<H.LENGTH;x+=400)assert.ok(H.altitude(x)>=H.altitude(x+400))
})
test('nothing on the hill can stop him, whatever is pressed',()=>{
 for(const day of [1,2,3])for(const p of [idle,mash,flow,r=>r.hold()]){const r=ski(p,{day});assert.ok(r.a.done);assert.ok(r.slow>=250,'slow '+r.slow);assert.ok(r.t>110&&r.t<170,'long '+r.t)}
})
test('timing is worth much more than doing nothing',()=>{
 for(const day of [1,2,3]){const [a,b]=[idle,flow].map(p=>ski(p,{day}).a.score);assert.ok(b>a*2.5,b+' against '+a)}
})
test('the pace swells but never stalls or lurches',()=>{
 for(const p of [idle,flow,mash]){
  let last=null,jolt=0;ski((r,a,H,t)=>{p(r,a,H,t);if(last&&t>1)jolt=Math.max(jolt,Math.abs(a.vx-last));last=a.vx})
  assert.ok(jolt<330,'speed jumped by '+jolt)
 }
})
test('the score is what each place added up to',()=>{
 const {a}=ski(flow);assert.equal(Object.values(a.places).reduce((n,x)=>n+x,0),a.score);assert.equal(a.chain.points,0)
})
test('a chain multiplies, and a rough landing keeps what it was worth',()=>{
 const {make,H}=hill(),r=make(),a=r.a;r.place(40,1)
 r.advance(1/60);a.chain={points:200,links:3,left:2,names:[]}
 Object.assign(a,{air:true,y:H.ground(a.x)-1,vx:300,vy:900,flip:.3})
 const e=r.advance(1/30),bank=e.find(e=>e.type==='bank')
 assert.equal(bank.why,'rough');assert.equal(bank.total,600);assert.equal(a.score,600);assert.ok(a.v>=280)
})
test('a press jumps at once and holding on turns him over',()=>{
 const {H,make}=hill(),r=make(),a=r.a,crest=H.PLACES[0].crests[3][0];r.place(crest-60,1);r.advance(1/60);a.v=600
 r.hold();assert.ok(a.air&&a.vy<-200,'the jump waits');r.release()
 let e=[];for(let i=0;i<20;i++)e.push(...r.advance(1/60));assert.ok(!e.some(e=>e.type==='flip'),'a tap is only a jump')
 const q=make();q.place(crest-60,1);q.advance(1/60);q.a.v=600;q.hold();e=[]
 for(let i=0;i<200;i++){if(q.a.spun)q.release();e.push(...q.advance(1/60))}
 assert.ok(e.some(e=>e.type==='score'&&e.name==='Flip'));assert.ok(e.some(e=>e.type==='boost'))
})
test('a press just before landing becomes the next jump',()=>{
 const {H,make}=hill(),r=make(),a=r.a,x=H.PLACES[0].crests[3][0]+260;r.place(x,1)
 Object.assign(a,{air:true,jumped:true,flown:1,y:H.ground(x)-14,vx:560,vy:260});r.advance(1/120);r.hold();r.release()
 const e=[];for(let i=0;i<14;i++)e.push(...r.advance(1/60))
 assert.ok(e.findIndex(e=>e.type==='land')>=0&&e.some(e=>e.type==='leave'&&e.pop<-300))
})
test('the ride is the same at 30 and 120 frames',()=>{
 const at=fps=>{const {make}=hill(),r=make();r.place(40,1);for(let i=0;i<9*fps;i++){if(i===4*fps)r.hold();if(i===4.2*fps)r.release();r.advance(1/fps)}return r.a}
 const a=at(30),b=at(120);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<70,a.x-b.x)
})
test('jumps come down with the hill, whoever is pressing',()=>{
 // A run of presses and rests of any length, the way a first-time player would
 const wild=seed=>{let next=0,n=seed;return (r,a,H,t)=>{if(t<next)return;n=(n*16807)%2147483647;next=t+.12+(n%1000)/1000*.9;if(a.held)r.release();else r.hold()}}
 let all=0,rise=0
 for(const day of [1,2,3])for(const p of [flow,mash,...[7,19,53,101,211].map(wild)]){
  const {H,make}=hill(),r=make(),a=r.a;r.place(40,day);let t=0
  while(!a.done&&t<200){p(r,a,H,t);for(const e of r.advance(1/60))if(e.type==='land'&&e.time>.5&&!a.on&&!a.track){all++;if(H.slope(e.x)<-.08)rise++}t+=1/60}
 }
 assert.ok(all>200);assert.ok(rise/all<.06,rise+' of '+all+' landed on a rise')
})
test('ropes and high lines hang clear of the snow and lead back to it',()=>{
 const {H,make}=hill(),r=make()
 for(const q of H.ropes){assert.ok(q.y1>q.y0);for(let x=q.x0;x<=q.x1;x+=10)assert.ok(H.ground(x)-r.onRope(q,x)-66>30,'feet drag at '+x)}
 for(const s of H.shelves.filter(s=>s.kind==='rock'))for(let x=s.l;x<=s.r;x+=10)assert.ok(H.ground(x)-H.shelf(s,x)>40)
})
test('every high line and rope can be reached from the crest before it',()=>{
 const {H,make}=hill(),crests=H.PLACES.flatMap(p=>p.crests)
 for(const goal of [...H.shelves.filter(s=>['rock','log'].includes(s.kind)).map(s=>['on',s,s.l]),...H.ropes.filter((q,i,l)=>!i||q.x0-l[i-1].x1>700).map(q=>['rope',q,q.x0])]){
  const [cx]=crests.findLast(c=>c[0]<goal[2]);let hit=false
  // Every speed he can carry, and a few places to jump from
  for(const v of [480,560,640,720])for(const back of [0,40,90,150]){
   const r=make(),a=r.a;r.place(cx-back-140,1);a.v=v
   for(let i=0;i<220&&!hit;i++){if(a.x>cx-back&&!a.jumped)r.hold();else r.release();r.advance(1/60);if(a[goal[0]]===goal[1])hit=true}
  }
  assert.ok(hit,goal[0]+' out of reach at '+Math.round(goal[2]))
 }
})
test('everyone meets the big moments, even without pressing a thing',()=>{
 for(const p of [idle,flow,mash]){
  const {a,events}=ski(p),n=x=>events.filter(e=>e.name===x).length,saw=t=>events.some(e=>e.type===t)
  for(const x of ['Avalanche','Round the pillar','Over the lake'])assert.equal(n(x),1,x)
  for(const t of ['slide','breach','leap','photo'])assert.ok(saw(t),t)
  assert.ok(a.photo);assert.equal(a.roll,0);assert.equal(a.face,1)
 }
 const {events}=ski(idle);assert.equal(events.filter(e=>e.name==='Loop').length,2)
 for(const b of events.filter(e=>e.type==='bounce'))assert.ok(b.n<4)
})
test('the avalanche chases and never catches',()=>{
 for(const p of [idle,flow,mash])ski((r,a,H,t)=>{p(r,a,H,t);assert.ok(!a.slide||Number.isFinite(a.slide.x),'the avalanche is nowhere at '+a.x);if(a.slide&&!a.slide.out)assert.ok(a.slide.x<a.x-90,'caught at '+a.x)})
})
test('the last jump always reaches the far shore',()=>{
 for(const p of [idle,flow,mash,r=>r.hold()]){let air=0;const {H}=ski((r,a,H,t)=>{p(r,a,H,t);if(a.leap===1&&a.air&&H.ground(a.x)-a.y<2&&a.x>H.LEAP.x+200)air=a.x});assert.ok(!air||air>H.LEAP.to-300)}
})
test('one gondola roof leads to the next',()=>{
 const {events}=ski(flow),n=events.filter(e=>e.type==='bounce').map(e=>e.n);assert.deepEqual(n,[0,1,2,3])
})
test('a jump straight off a landing skips over the ice',()=>{
 const {events}=ski(flow);assert.ok(events.some(e=>e.type==='skip'&&e.n>=3))
})
test('the white hart comes to a long chain, and a deer to everyone else',()=>{
 for(const [links,name] of [[6,'The White Hart'],[1,'Deer']]){
  const {H,make}=hill(),r=make(),a=r.a,q=H.sights.find(q=>q.kind==='hart');r.place(q.l-60,1);a.chain={points:100,links,left:9,names:[]};const e=[]
  for(let i=0;i<900;i++)e.push(...r.advance(1/60));assert.ok(e.some(e=>e.name===name))
 }
})
test('the ice breaks behind him, never under him',()=>{
 const {a,events,H}=ski(idle)
 assert.ok(events.filter(e=>e.name==='Thin ice').length>=H.ices.length-1)
 assert.ok(H.ices.filter(i=>a.broken[i.id]).every(i=>a.broken[i.id]===2))
})
test('the pup gets out, keeps up and always gets back in',()=>{
 for(const p of [idle,flow,mash]){
  let far=0;const {a,events,H}=ski((r,a,H,t)=>{if(a.pup.out)far=Math.max(far,Math.abs(a.pup.x-a.x));p(r,a,H,t)}),n=t=>events.filter(e=>e.type===t).length
  assert.equal(n('pupOut'),n('pupIn'));assert.equal(a.pup.out,false);assert.ok(n('pupOut')>0);assert.ok(far<520,far)
 }
})
test('the snow changes from day to day and the bells move with it',()=>{
 const {H}=hill(),kinds=new Set(Array.from({length:6},(_,i)=>H.snow(i+1).id));assert.equal(kinds.size,3)
 assert.notEqual(H.hang(1)[0].list[0].x,H.hang(2)[0].list[0].x)
})
test('the pages load in order and the climb keeps its place',()=>{
 const page=fs.readFileSync(path.join(root,'index.html'),'utf8'),order=['mountain-stone','climb-paint','windward-climber','ski-hill','ski-ride','ski-places','ski-sound','ski-scene','ski-card','ski'].map(n=>page.indexOf('js/'+n+'.js?'))
 assert.ok(order.every(n=>n>0));assert.ok(order.slice(3).every((n,i)=>n>Math.max(...order.slice(0,3))&&(!i||n>order[i+2])))
 assert.match(fs.readFileSync(path.join(root,'js/upperline.js'),'utf8'),/s\.room!=='ski'&&/)
})

test('the sound gets a real number on every frame of a run',()=>{
 let asked=0
 const param=()=>({value:0,setTargetAtTime(v){asked++;assert.ok(Number.isFinite(v))}})
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},start(){},stop(){}})
 const {H,make}=hill(),window={SkiHill:H,Sound:{ctx:{state:'running',sampleRate:100,currentTime:0,createBuffer:(n,l)=>({getChannelData:()=>new Float32Array(l)}),createBufferSource:node,createBiquadFilter:node,createGain:node},fieldBus:{},fx(){}}}
 const c=vm.createContext({window,Sound:window.Sound,Climb:{chime:(...n)=>assert.ok(n.every(Number.isFinite))},document:{hidden:false},Math,Number,Array,Float32Array})
 let code=fs.readFileSync(path.join(root,'js/ski-sound.js'),'utf8')
 // Ask without the safety net, so a bad number shows up here.
 code=code.replace('if(!Number.isFinite(g+f))return;','');vm.runInContext(code,c)
 const ride=make(),a=ride.a;ride.place(40,1)
 for(let t=0;t<200&&!a.done;t+=1/60){flow(ride,a,H,t);window.SkiSound.advance({muted:false},a,ride.advance(1/60))}
 assert.ok(a.done&&asked>10000)
})

test('he comes to a stand on the platform, on green ground',()=>{
 const {H,make}=hill(),ride=make(),a=ride.a;let still=0
 ride.place(H.LEAP.x-300,1);for(let t=0;t<30;t+=1/60)for(const e of ride.advance(1/60))if(e.type==='still')still++
 assert.equal(still,1);assert.equal(a.x,H.STOP);assert.equal(a.v,0)
 assert.equal(H.melt(H.LEAP.to),0);assert.equal(H.melt(H.STOP),1)
})
test('the skis stand at the far end of the peak and by the car below',()=>{
 let scene;const quiet=()=>({}),window={Discover:null},sky=[],s={room:'crest',day:1,discover:{},p:{x:1590,dir:'right'}},went=[]
 const c=vm.createContext({window,Math,Number,Array,Object,Set,setTimeout:()=>0,document:{querySelector:()=>null},matchMedia:()=>({matches:false}),SkiPlaces:{load(){}},SkiScene:{ask:()=>sky.push('ask'),drop:()=>sky.push('drop')},SkiSound:{stop(){}},SkiCard:{keepsakes:quiet},Upperline:{running:()=>true},Discover:{add:o=>scene=o}})
 for(const f of ['ski-hill','ski-ride'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),c)
 c.SkiHill=window.SkiHill;c.SkiRide=window.SkiRide;vm.runInContext(fs.readFileSync(path.join(root,'js/ski.js'),'utf8'),c)
 const api={fx(){},toast(){},save(){},go:r=>went.push(r),through:r=>went.push(r)},list=()=>{const out=[];scene.items(s,(id,label,x)=>out.push([id,x]));return out}
 scene.enter(s,api,'crown');assert.equal(list()[0][0],'skiDown');assert.ok(list()[0][1]>1400)
 assert.ok(!scene.edge(s,api,-1));assert.ok(scene.edge(s,api,1));assert.deepEqual(went,['ski'])
 s.room='station';assert.equal(list().length,0);s.discover.ski={runs:1};assert.equal(list()[0][0],'skiUp')
 // The skies are begun on the peak, and let go if he leaves it another way.
 assert.deepEqual(sky,['ask']);scene.enter(s,api,'crest');assert.deepEqual(sky,['ask','drop'])
})

test('the score keeps whole, even strokes at every size it is drawn',()=>{
 const window={},fills=[]
 class Path2D{constructor(){this.r=[]}rect(...a){this.r.push(a)}}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/lettering.js'),'utf8'),{window,Path2D,ResizeObserver:class{}})
 let m={a:4/3,b:0,c:0,d:4/3,e:0,f:0}
 const g={textAlign:'center',textBaseline:'middle',getTransform:()=>({...m}),save(){this.k=m},restore(){m=this.k},setTransform(a,b,c,d,e,f){m={a,b,c,d,e,f}},fill(p){fills.push([this.fillStyle,m.e,m.f,p])}}
 for(const size of [16,17,22,25,29,32])for(const x of [480,480.37,301.9]){
  fills.length=0;window.PanelType.inked(g,'1,101 × 9',x,56.2,size,'gold','ink')
  const [,X,Y,p]=fills.at(-1),off=fills.slice(0,-1).map(q=>[q[1]-X,q[2]-Y])
  assert.equal(fills.at(-1)[0],'gold')
  const sum=k=>off.slice(0,8).reduce((n,q)=>n+q[k],0)
  assert.equal(sum(0),0);assert.equal(sum(1),0)
  for(const n of [X,Y,...p.r.flat()])assert.equal(n,Math.round(n))
 }
})

test('engraved letters keep one width and one weight along a sign',()=>{
 const window={},fills=[]
 class Path2D{constructor(){this.r=[]}rect(...a){this.r.push(a)}}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/lettering.js'),'utf8'),{window,Path2D,ResizeObserver:class{}})
 const g={textBaseline:'top',getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),save(){},restore(){},setTransform(){},fill(p){fills.push(p.r)}}
 for(let size=11;size<40;size+=.7)for(const limit of [Infinity,size*7]){
  fills.length=0;window.PanelType.draw(g,'HHHHHHHHH',0,0,size,limit)
  if(!fills.length)continue
  const stems=fills[0].filter(q=>q[3]>=Math.round(size*.72)).sort((a,b)=>a[0]-b[0])
  assert.equal(stems.length,18)
  assert.equal(new Set(stems.map(q=>q[2])).size,1,'one weight at '+size)
  assert.equal(new Set(stems.slice(2).map((q,i)=>q[0]-stems[i][0])).size,1,'even spacing at '+size)
  if(limit<Infinity)assert.ok(stems.at(-1)[0]+stems.at(-1)[2]<=limit)
 }
})
