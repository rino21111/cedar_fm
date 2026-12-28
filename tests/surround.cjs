const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
// Just enough of a canvas to follow what the bands are painted with.
function setup(top,foot){
 const fills=[],made=[]
 const element=()=>{
  const c={hidden:false,setAttribute(){},getContext:()=>c.g}
  let row=0
  c.g={drawImage(_,x,y){row=y},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},
   getImageData(){const d=new Uint8ClampedArray(256);for(let i=0;i<256;i+=4)d.set([...(row?foot:top)(i/4),255],i);return {data:d}},
   fillRect(){fills.push(c.g.fillStyle)}}
  made.push(c);return c
 }
 const box={window:{},document:{createElement:element},DOMMatrix:class{constructor(){this.e=-100}}}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/surround.js'),'utf8'),box)
 const game={clientWidth:390,clientHeight:844,technical:false,prepend(c){game.view=c},classList:{contains:()=>game.technical}}
 const stage={offsetTop:149,offsetHeight:546,clientWidth:971,style:{transform:''}}
 return {draw:(room='bed',now=0)=>box.window.Surround.draw(game,stage,{width:1280,height:720},room,now),game,stage,fills}
}
test('each band takes the average color of the edge beside it',()=>{
 const t=setup(i=>i<32?[200,0,0]:[100,0,0],()=>[10,60,20])
 t.draw()
 assert.deepEqual(t.fills,['rgb(150,0,0)','rgb(10,60,20)'])
})
test('a still room is not painted again, and a new room is painted at once',()=>{
 let c=[40,40,40];const t=setup(()=>c,()=>c)
 t.draw('bed',0);t.draw('bed',500)
 assert.equal(t.fills.length,2)
 c=[90,20,10];t.draw('deck',501)
 assert.equal(t.fills.at(-1),'rgb(90,20,10)')
})
test('there are no bands when the picture fills the screen or on a climb',()=>{
 const t=setup(()=>[1,1,1],()=>[1,1,1])
 t.stage.offsetHeight=844;t.draw();assert.equal(t.game.view,undefined)
 t.stage.offsetHeight=546;t.draw();assert.equal(t.game.view.hidden,false)
 t.game.technical=true;t.draw();assert.equal(t.game.view.hidden,true)
})
