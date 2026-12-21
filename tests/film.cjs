// node --test tests/film.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const load=(name,context)=>runInNewContext(readFileSync(join(__dirname,'../js/'+name+'.js'),'utf8'),context)

// A world with one changing pixel lets the test control exactly when an
// actor moves relative to paint, input, JPEG encoding and the self timer.
function studio(){
 const storage=new Map(),elements=new Map()
 const tag=(name={})=>({...name,style:{},classList:{toggle(){}},focus(){},hidden:true,setAttribute(){},removeAttribute(){},remove(){}})
 const stage={width:1280,height:720,pose:10,parentElement:{append(){}}}
 function plate(){
  const c=tag({width:768,height:512,pose:0,toDataURL(){return String(c.pose)}})
  const g={canvas:c,globalAlpha:1,
   drawImage(source,...crop){
    c.crop=crop
    c.pose=c.pose*(1-g.globalAlpha)+source.pose*g.globalAlpha
   },
   getImageData(){return {width:1,height:1,data:new Uint8ClampedArray([c.pose,c.pose,c.pose,255]),pose:c.pose}},
   putImageData(img){c.pose=img.pose}
  }
  c.getContext=()=>g
  return c
 }
 const document={querySelector:()=>stage,createElement:type=>type==='canvas'?plate():tag()}
 const el=q=>{
  if(!elements.has(q))elements.set(q,q==='canvas'?plate():tag())
  return elements.get(q)
 }
 const host={querySelector:el,querySelectorAll:q=>q==='[data-ev]'?[-1,1].map(ev=>Object.assign(el('[data-ev="'+ev+'"]'),{dataset:{ev}})):[]}
 const s={room:'deck',p:{x:500,y:321},discover:{camera:true},minute:730,day:3}
 let hooks,tool,lab
 const localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)}
 const UI={modal:{open:false},clock:()=> '12:10'}
 const Discover={add(value){hooks=value},rooms:{}}
 const api={show(name,build){api.close();UI.modal.open=true;tool=build(host)},save(){return true},fx(){},toast(){},close(){tool?.destroy();tool=null;UI.modal.open=false}}
 const window={},Darkroom={open(h,state,tools,opts){lab=opts}}
 load('film',{window,Discover,House:{width:()=>960,names:{}},UI,localStorage,document,Darkroom})
 const film=window.CedarFilm
 const show=()=>film.open(s,api)
 const last=()=>s.discover.frames.at(-1)
 const pixel=()=>Number(storage.get('cedarFM.print.'+last().id))
 const paint=(dt=.05)=>{hooks.tick(s,{},api,dt);film.afterPaint(dt)}
 const shoot=()=>el('.cf-shoot').onclick()
 return {show,film,stage,el,api,s,last,pixel,paint,shoot,key:key=>tool.key({key}),lab(){film.gallery(s,api);return lab}}
}

test('a still finder updates between inputs and shutter samples the latest pose, not its previous image',()=>{
 const {show,stage,film,paint,pixel,shoot,el,api}=studio()
 show();assert(film.watching)
 stage.pose=24;paint();assert.equal(el('canvas').pose,24)
 stage.pose=37;shoot();assert.equal(pixel(),37)
 stage.pose=59;shoot();assert.equal(pixel(),59)
 api.close();assert.equal(film.watching,false)
 stage.pose=83;paint();assert.equal(el('canvas').pose,59)
})
test('a slow shutter blends moving subjects, locks framing and releases just once',()=>{
 const {show,stage,paint,pixel,shoot,el,last,s,key,api}=studio()
 show();key('+');el('.cf-speed').onclick();shoot()
 stage.pose=70;key('+');shoot()
 for(let i=0;i<5;i++)paint()
 assert.equal(last().shutter,.25)
 assert.equal(last().lens,50)
 assert.equal(pixel(),60)
 assert.equal(s.discover.frames.length,1)
 shoot();api.close();paint(1)
 assert.equal(s.discover.frames.length,1)
})
test('timer exposes after paint, keeps lens and room, and never overfills a six-shot roll',()=>{
 const {show,stage,paint,pixel,shoot,s,key,last,film}=studio()
 show();key('+');key('t')
 assert(!film.watching)
 paint(6);stage.pose=76;paint(1)
 assert.equal(pixel(),76);assert.equal(last().self,true);assert.equal(last().lens,50)
 show();key('t');s.room='music';paint(7)
 assert.equal(s.discover.frames.length,1)
 show()
 for(let i=0;i<7;i++)shoot()
 assert.equal(s.discover.frames.length,6)
})
test('the spot meter responds to the light, film and EV while the finder stays optical',()=>{
 const {show,stage,paint,el,key,shoot,last,api}=studio()
 show()
 const meter=()=>parseFloat(el('.cf-spot u').style.left)
 stage.pose=118;paint(.2)
 assert.equal(meter(),50)
 assert.equal(el('.cf-stock').textContent,'Color 400')
 key('f');key('1')
 const sun=meter()
 assert(sun<50)
 el('[data-ev="1"]').onclick();assert(meter()>sun)
 assert.equal(el('canvas').pose,118)
 shoot();assert.equal(last().stock,'Daylight 100');assert.equal(last().ev,.5)
 api.close();show()
 assert.equal(el('.cf-stock').textContent,'Daylight 100')
 el('.cf-stock').onclick();key('Escape')
 assert(el('#cf-films').hidden)
 key('f');key('3');assert(meter()>50);key('t');paint(7)
 assert.equal(last().stock,'Silver 1600')
})

function flat(scan,stock,value,ev=0,id='test',shutter=0){
 const d=new Uint8ClampedArray(64*32*4)
 for(let i=0;i<d.length;i+=4)d.set([value,value,value,255],i)
 scan(d,64,32,{stock,ev,shutter},id)
 const sample=d.filter((_,i)=>!(i%4))
 const mean=sample.reduce((s,x)=>s+x,0)/sample.length
 return {sample,mean,sd:Math.sqrt(sample.reduce((s,x)=>s+(x-mean)**2,0)/sample.length)}
}
test('the three emulsions have distinct sensitivity and stable grain tied to the negative',()=>{
 const {scan}=studio().film.model
 const [slow,normal,fast]=[0,1,2].map(i=>flat(scan,i,80))
 assert(slow.mean<normal.mean-10&&normal.mean<fast.mean-10)
 assert(slow.sd<normal.sd&&normal.sd<fast.sd)
 assert.deepEqual(fast.sample,flat(scan,2,80).sample)
 assert.notDeepEqual(fast.sample,flat(scan,2,80,0,'next').sample)
 const colors=new Uint8ClampedArray([150,32,9,255])
 scan(colors,1,1,{stock:2,ev:0,shutter:0},'mono')
 assert.equal(colors[0],colors[1]);assert.equal(colors[1],colors[2]);assert.equal(colors[3],255)
})
test('shadow detail and highlight latitude depend on stock, shutter and available light',()=>{
 const {scan}=studio().film.model
 assert.equal(flat(scan,0,18,-2).sd,0)
 assert(flat(scan,2,18).mean>flat(scan,1,18).mean)
 assert(flat(scan,1,18).mean>flat(scan,0,18).mean)
 assert.equal(flat(scan,2,200,2).sd,0)
 assert.equal(flat(scan,2,255,2).mean,flat(scan,2,200,2).mean)
 assert(flat(scan,1,255,1).mean>flat(scan,1,200,1).mean)
 assert(flat(scan,1,80,-1).sd>flat(scan,1,80,1).sd)
 assert(flat(scan,0,80,0,'bulb',1).mean>flat(scan,0,80,0,'bulb',.25).mean)
})
test('reserving, replacing and removing cover art preserve the tape, note and paper choice',()=>{
 const {lab,api,s}=studio()
 const d=s.discover
 d.frames=[{id:'A',fixed:true},{id:'B',fixed:true}]
 d.cutDraft={title:'Sunset',source:'take-a',note:'Here',print:'A',jacket:{stock:2,x:1,y:.2,zoom:2}}
 const tools=lab()
 tools.reserveCover(d.frames[0])
 assert.equal(d.cutDraft.jacket.zoom,2)
 tools.reserveCover(d.frames[1])
 assert.equal(tools.coverId(),'B')
 assert.equal(d.cutDraft.jacket.zoom,1)
 assert.equal(d.cutDraft.jacket.stock,2)
 api.save=()=>false
 assert.equal(tools.reserveCover(null),false);assert.equal(tools.coverId(),'B')
 api.save=()=>true;assert.equal(tools.reserveCover(null),true)
 assert.equal(d.cutDraft.print,null)
 assert.equal(d.cutDraft.title,'Sunset');assert.equal(d.cutDraft.source,'take-a');assert.equal(d.cutDraft.note,'Here')
})
test('uncropped legacy sleeves and new proofs use bounded source pixels with identical margins',()=>{
 const window={},photo={naturalWidth:768,naturalHeight:512}
 const g=new Proxy({measureText:()=>({width:12}),drawImage(img,...rect){this.rect=rect}},{
  get:(t,k)=>t[k]||(()=>{})
 })
 load('records',{window,document:{createElement:()=>({getContext:()=>g})}})
 const {sleeve}=window.Records
 assert.equal(sleeve({title:'First light'},photo).width,480)
 assert.deepEqual(g.rect,[0,0,768,512,6,17,148,99])
 sleeve({title:'First light',jacket:{zoom:2,x:1,y:.5,stock:2}},photo)
 assert.deepEqual(g.rect,[384,128,384,256,6,17,148,99])
})

test('an interrupted album save recovers the finished paper while leaving legacy contact prints sealed',()=>{
 const {show,shoot,s,lab,last}=studio()
 show();shoot()
 const shot=last(),tools=lab()
 tools.stash(shot.id+'.paper','paper')
 tools.stash(shot.id+'.settings',JSON.stringify({stock:2}))
 const contact={id:'previous',fixed:true}
 s.discover.frames.push(contact)
 tools.stash(contact.id,'previous print')
 lab()
 assert.equal(shot.fixed,true)
 assert.equal(shot.edition,'Silver')
 assert.equal(tools.paper(shot),'paper')
 assert.equal(tools.paper(contact),'previous print')
 assert.equal(tools.negatives(s.discover),0)
})
