// The album owns the decision to open the easel. Drive the actual keyboard
// handler and inspect its rendered controls, including on resumed sheets.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')

function gallery(frame,stage,strip=false){
 let image
 const noop=()=>{},listeners={addEventListener:noop,removeEventListener:noop}
 const nodes=new Map(),buttons=new Map()
 const pixels=()=>({data:new Uint8ClampedArray(768*512*4)})
 const pen=new Proxy({getImageData:pixels,createImageData:pixels},{get:(o,k)=>o[k]||noop})
 function tag(){
  return {children:[],dataset:{},style:{setProperty:noop},classList:{toggle:noop},
   append(item){this.children.push(item)},replaceChildren(){this.children=[]},
   remove:noop,focus:noop,setAttribute:noop,removeAttribute:noop,getContext:()=>pen,toDataURL:()=>'data:image/jpeg;base64,AB',
   click(){if(!this.disabled)this.onclick?.()},
   set innerHTML(html){
    this.firstChild={};this.lastChild={}
    for(const [,name] of html.matchAll(/<button [^>]*data-(?:cf|name)="([^"]+)"/g))buttons.set(name,tag())
   },
   querySelector(selector){
    const match=selector.match(/^\[data-(?:cf|name)="?([^"\]]+)/)
    if(match)return buttons.get(match[1])||null
    if(selector==='.cf-dial-knob'&&!buttons.has('less'))return null
    if(!nodes.has(selector)){
     const element=tag()
     element.hidden=selector==='.cf-guide'
     nodes.set(selector,element)
    }
    return nodes.get(selector)
   }
  }
 }
 const window={...listeners,WetBench:{draw:noop,ripple:noop}}
 const context={window,handWords:t=>t,document:{...listeners,createElement:tag},UI:{icon:()=>''},asset:()=>'',performance,
  ResizeObserver:class{observe(){} disconnect(){}},Image:class{set src(v){image=this}},
  setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop}
 for(const file of ['photopaper','darkroom']){
  runInNewContext(readFileSync(join(__dirname,'../js/'+file+'.js'),'utf8'),context)
 }
 const P=window.PhotoPaper,sheet=P.fresh()
 if(stage)sheet.stage=stage
 sheet.test=strip
 if(['developer','stop','fixer','view'].includes(stage))sheet.bath={...P.bath(),age:12,fix:stage==='view'?1:0}
 const files={A:'negative'}
 if(frame.fixed)files['A.paper']='print'
 if(stage)files['A.bench']=JSON.stringify(sheet)
 const host=tag(),lab={read:id=>files[id],frames:()=>[frame],loaded:new Map(),roomName:()=>'Deck',
  paper:f=>files[f.fixed?'A.paper':'A'],coverId:()=>null,negatives:()=>+!frame.fixed,
  erase:id=>delete files[id],stash:(id,value)=>{files[id]=value;return true}}
 const tool=window.Darkroom.open(host,{discover:{},calm:true},{fx:noop,save:()=>true},lab)
 const album=host.children[0].children[0]
 function key(key){
  tool.key({key})
  if(image){image.onload?.();image=null}
 }
 function pickTime(x){
  const photo=nodes.get('.cf-window')
  photo.getBoundingClientRect=()=>({left:0,top:0,width:768,height:512})
  photo.onpointerdown({button:0,clientX:x,clientY:200})
 }
 return {key,lab,album,files,buttons,pickTime,panel:()=>host.children[0].children[1],close:tool.destroy}
}

test('a negative can only enter hand printing, D and Space cannot develop it',()=>{
 for(const k of ['d',' ']){
  const f={id:'A'}
  const g=gallery(f)
  g.key(k)
  assert.ok(!f.fixed)
  g.close()
 }
 const f={id:'A'}
 const g=gallery(f)
 assert.ok(!g.buttons.has('do'))
 g.key('e')
 assert.ok(g.album.hidden)
 assert.ok(g.buttons.has('start'))
 assert.ok(!f.fixed)
 g.close()
})

test('finished photographs stay sealed even with an old unfinished sheet',()=>{
 for(const edition of [undefined,'Silver']){
  const f={id:'A',fixed:true,edition}
  const g=gallery(f,'burn')
  const print=g.buttons.get('print')
  assert.ok(!print||print.hidden||print.disabled)
  for(const k of ['d',' ','e'])g.key(k)
  print?.click()
  assert.ok(!g.album.hidden)
  assert.ok(!g.buttons.has('develop'))
  assert.ok(!g.buttons.get('sleeve').hidden)
  assert.equal(g.files['A.paper'],'print')
  assert.equal(f.edition,edition)
  g.close()
 }
})

test('resuming a full sheet never offers a fresh exposure',()=>{
 for(const [stage,control] of [['expose','size'],['burn','develop'],['developer','stop'],['stop','fix'],['fixer','left']]){
  const g=gallery({id:'A'},stage)
  g.key('e')
  assert.ok(g.buttons.has(control),stage)
  for(const name of ['start','reset','again','test','easel']){
   const button=g.buttons.get(name)
   assert.ok(!button||button.hidden||button.disabled,stage+' offered '+name)
  }
  g.close()
 }
})

test('a dry sheet from an older session goes straight into the album',()=>{
 const f={id:'A'}
 const g=gallery(f,'view')
 g.key('e')
 assert.ok(f.fixed)
 assert.equal(g.files.A,'negative')
 assert.equal(g.files['A.bench'],undefined)
 assert.equal(g.files['A.paper'],'data:image/jpeg;base64,AB')
 assert.ok(g.buttons.has('album'))
 assert.ok(!g.buttons.has('easel'))
 g.close()
})

test('a dry test strip still allows choosing the full sheet exposure',()=>{
 const f={id:'A'}
 const g=gallery(f,'view',true)
 g.key('e')
 assert.ok(!f.fixed)
 assert.ok(g.album.hidden)
 assert.ok(g.buttons.has('easel'))
 g.pickTime(50)
 assert.ok(g.buttons.has('start'))
 assert.equal(JSON.parse(g.files['A.bench']).stage,'setup')
 assert.equal(g.files['A.paper'],undefined)
 g.close()
})

test('a full disk permits saving the same sheet again, never exposing it again',()=>{
 const f={id:'A'}
 const g=gallery(f,'view')
 g.lab.stash=()=>false
 g.key('e')
 assert.ok(!f.fixed)
 assert.equal(JSON.parse(g.files['A.bench']).stage,'view')
 assert.ok(g.buttons.has('save'))
 for(const name of ['easel','again','reset','start'])assert.ok(!g.buttons.has(name))
 g.close()
})

test('a thumb still rocking the tray cannot press Back when the print dries',()=>{
 const g=gallery({id:'A'},'view',true)
 g.key('e')
 const panel=g.panel()
 const button=name=>({dataset:{name},closest(){return this}})
 const rock=button('left'),back=button('back')
 panel.onpointerdown({target:rock})
 panel.onclick({detail:1,target:back})
 assert.ok(g.album.hidden,'the release left the darkroom')
 panel.onpointerdown({target:back})
 panel.onclick({detail:1,target:back})
 assert.ok(!g.album.hidden,'a real press still goes back')
 g.close()
})
