const test=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const root=join(__dirname,'..')
const read=f=>readFileSync(join(root,f),'utf8')
const win={SceneRaster:{scale:4/3}};win.window=win
runInNewContext(read('js/acting.js'),win)
const {Acting}=win
const save=over=>({room:'kitchen',calm:false,cup:null,duck:{room:'bed'},recordHand:null,...over})
const body=over=>({x:400,y:350,dir:'right',seat:null,...over})
const box=(id,over)=>({id,x:400,y:350,l:420,t:180,w:60,h:60,...over})
const ids=Object.keys(Acting.cast).filter(id=>Acting.cast[id])
const parts=['near','far']

test('every staged activity has a finite gesture that lands before its close view opens',()=>{
 assert.ok(ids.length>50)
 for(const id of ids)for(const dir of ['left','right','up','down']){
  const p=body({dir}),clip=Acting.lead(box(id),save(),p)
  assert.ok(clip,id)
  assert.ok(clip.contact>.25&&clip.contact<1.2,id+' keeps the player waiting')
  for(let t=0;t<=clip.contact+.05;t+=.02){
   const a=Acting.pose(clip,t)
   for(const k of parts)if(a[k])assert.ok(Number.isFinite(a[k].x)&&Number.isFinite(a[k].y),id+' '+k)
   assert.ok(['side','back','front'].includes(a.view))
   assert.ok([a.lean||0,a.drop||0,a.rise||0].every(Number.isFinite),id)
  }
 }
})

test('hands leave from rest and never jump between frames, going in or coming out',()=>{
 for(const id of ids){
  const clip=Acting.lead(box(id),save(),body()),out=Acting.tail(clip)
  for(const [c,span] of [[clip,clip.contact],[out,out.span]]){
   let last=null
   for(let t=0;t<=span;t+=1/60){
    const a=Acting.pose(c,t)
    if(last)for(const k of parts)if(a[k]&&last[k])
     assert.ok(Math.hypot(a[k].x-last[k].x,a[k].y-last[k].y)<27,id+' '+k+' snaps at '+t.toFixed(2)+(c.tail?' out':''))
    last=a
   }
  }
  // Both ends meet the standing cel.
  for(const a of [Acting.pose(clip,0),Acting.pose(out,out.span)]){
   assert.ok(Math.abs(a.lean||0)<1.5&&Math.abs(a.drop||0)<1.5,id)
   for(const k of parts)if(a[k])assert.ok(a[k].y>-66,id+' '+k+' starts raised')
  }
 }
})

test('full hands, a seat and reduced motion go straight to the activity',()=>{
 const o=box('pancakes')
 assert.equal(Acting.lead(o,save({calm:true}),body()),null)
 assert.equal(Acting.lead(o,save({cup:'hand'}),body()),null)
 assert.equal(Acting.lead(o,save({duck:{room:'hand'}}),body()),null)
 assert.equal(Acting.lead(o,save(),body({seat:'kitchen'})),null)
 assert.equal(Acting.lead(box('unlisted'),save(),body()),null)
 assert.equal(Acting.lead(box('constructor'),save(),body()),null)
 // Nobody is moved to a mark when there is nothing to act out.
 const spot={x:1,y:2}
 assert.equal(Acting.place(o,save({calm:true}),spot),spot)
 assert.notEqual(Acting.place(o,save(),spot),spot)
})

test('the stove asks for the hand that suits the pancake',()=>{
 const lead=(phase,pan)=>Acting.lead(box('pancakes'),save({pancakes:{phase,pan}}),body())
 assert.equal(lead('served'),null)
 assert.equal(lead('mix').g,Acting.gestures.whisk)
 assert.equal(lead('pan',[{}]).g,Acting.gestures.flip)
 assert.equal(lead('pan',[]).g,Acting.gestures.touch)
})

test('sitting starts where the player stood and ends on the cushion',()=>{
 for(const [room,from,to] of [
  ['music',{x:598,y:407},{x:705,y:404,seat:'music'}],
  ['kitchen',{x:296,y:419},{x:85,y:444,seat:'kitchen'}],
  ['deck',{x:193,y:324},{x:182,y:298,seat:'deck'}],
  ['basement',{x:325,y:356},{x:355,y:475,seat:'resting'}]
 ]){
  const down=Acting.seat(from,to,true,room),up=Acting.seat(to,{...from,seat:null},false,room)
  for(const q of [down,up]){
   const span=Acting.sitSpan(q),a=Acting.seating(q,0),b=Acting.seating(q,span)
   assert.ok(Math.hypot(a.x-(from.x-to.x)*(q.down?1:-1),a.y-(from.y-to.y)*(q.down?1:-1))<1,room+' starts in place')
   assert.ok(Math.hypot(b.x,b.y)<1,room+' ends in place')
   let last=a
   for(let t=0;t<=span;t+=1/60){
    const n=Acting.seating(q,t)
    assert.ok(Math.hypot(n.x-last.x,n.y-last.y)<16,room+' slides at '+t)
    last=n
   }
   assert.ok(span<1.2)
  }
 }
})

test('idle habits are rare, short and leave room for a glance at the dog',()=>{
 let busy=0
 for(let t=0;t<200;t+=.1){
  const h=Acting.habit(t,'right')
  if(!h)continue
  busy+=.1
  const turn=(t-7)%19
  assert.ok(t>10&&turn>2.6,'overlaps the glance at '+t)
 }
 assert.ok(busy>8&&busy<45)
})

test('the page loads the figure and its gestures before the game',()=>{
 const page=read('index.html'),at=f=>page.indexOf('js/'+f+'.js')
 assert.ok(at('sprites')<at('figure')&&at('figure')<at('acting')&&at('acting')<at('game'))
})

test('doing the same thing again is quicker, and never slower than the first time',()=>{
 for(const id of ids){
  const first=Acting.lead(box(id),save(),body()),again=Acting.lead(box(id),save(),body(),true)
  assert.ok(again.contact<=first.contact&&again.contact<.7,id)
  // Both land on the same pose.
  const a=Acting.pose(again,again.contact),b=Acting.pose(first,first.contact)
  for(const k of parts)if(b[k])assert.ok(Math.hypot(a[k].x-b[k].x,a[k].y-b[k].y)<.01,id+' '+k)
 }
})

test('few activities share the plain reach',()=>{
 const plain=ids.filter(id=>Acting.cast[id].gesture==='touch')
 assert.ok(plain.length<3,plain.join())
})

test('getting out of bed goes from the mattress to the floor beside it',()=>{
 const q=Acting.seat({x:231,y:268,seat:'bed'},{x:284,y:281,dir:'right',seat:null},false,'bed')
 let last=Acting.seating(q,0)
 assert.deepEqual([last.x,last.y],[-53,-13])
 for(let t=0;t<=Acting.sitSpan(q);t+=1/60){
  const r=Acting.seating(q,t)
  assert.ok(Math.hypot(r.x-last.x,r.y-last.y)<9)
  last=r
 }
 assert.deepEqual([last.x,last.y],[0,0])
})
