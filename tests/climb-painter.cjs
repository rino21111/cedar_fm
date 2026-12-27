const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const root=join(__dirname,'..'),source=readFileSync(join(root,'js/climb-painter.js'),'utf8')
const page=[...readFileSync(join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>'https://cedar/'+m[1])

function painter(more={}){
 const hired=[],window={}
 class Worker{
  constructor(src){this.src=src;this.sent=[];hired.push(this)}
  postMessage(m){this.sent.push(m)}
  terminate(){this.gone=true}
 }
 runInNewContext(source,{window,Worker,OffscreenCanvas:function(){},
  document:{currentScript:{src:'https://cedar/js/climb-painter.js'},scripts:page.map(src=>({src}))},...more})
 return {hired,...window.ClimbPainter}
}
const picture=()=>({closed:0,close(){this.closed++}})

test('every script the painter needs is on the page, in the version the page uses',()=>{
 const p=painter();p.ask('Crown')
 const {scripts}=p.hired[0].sent[0]
 assert.ok(scripts.length>20)
 for(const s of scripts){assert.ok(page.includes(s),s);assert.ok(existsSync(join(root,new URL(s).pathname)),s)}
})
test('the pictures come back to whoever asked, and are let go if he turned back',()=>{
 const p=painter(),job=p.ask('Crown'),a=picture(),b=picture()
 p.hired[0].onmessage({data:{id:'Crown',layers:[a]}})
 assert.equal(job.layers[0],a);assert.equal(a.closed,0)
 const left=p.ask('Windward');p.cancel(left)
 p.hired[0].onmessage({data:{id:'Windward',layers:[b]}})
 assert.equal(b.closed,1);assert.ok(!left.layers);assert.equal(p.hired.length,1)
})
test('without a second thread the climb paints itself',()=>{
 assert.equal(painter({Worker:undefined}).ask('Crown').failed,true)
 assert.equal(painter({Worker:function(){throw Error('opened from a folder')}}).ask('Crown').failed,true)
 const p=painter(),job=p.ask('Crown')
 p.hired[0].onerror({preventDefault(){}})
 assert.equal(job.failed,true);assert.ok(p.hired[0].gone);assert.equal(p.ask('Crown').failed,true)
})
test('a trail hands its painting across, and failing at one leaves the painter to the climbs',()=>{
 const p=painter(),art=[picture(),picture()],job=p.ask('ravine',art)
 assert.equal(p.hired[0].sent[1].art,art)
 const layers=[picture()],spots=[{x:4,y:0}]
 p.hired[0].onmessage({data:{id:'ravine',layers,spots}})
 assert.equal(job.layers,layers);assert.equal(job.spots,spots)
 const next=p.ask('timberline',art)
 p.hired[0].onmessage({data:{id:'timberline',failed:true}})
 assert.equal(next.failed,true);assert.ok(!p.hired[0].gone);assert.ok(!p.ask('Crown').failed)
})
