/* A single pizza made by hand. Close the oven or switch apps to pause. */
(()=>{
 'use strict'
 const T=PizzaTechnique,P=PizzaPeel,TAU=Math.PI*2,Q=Math.PI/2
 const limit=v=>Math.min(1,Math.max(0,v)),ease=x=>x*x*(3-2*x)
 const D=PizzaDough,L=PizzaLadle,F=PizzaFire
 const A=PizzaPrep
 const standard=[['salami','Pepperoni']]
 const extras=[['mushroom','Mushrooms'],['basil','Basil'],['garlic','Wild garlic'],['chili','Red chilies'],['rosemary','Rosemary'],['trout','Smoked trout']]
 const button=(name,label)=>'<button type="button" data-do="'+name+'">'+label+'</button>'
 const size=262
 const crustScale=p=>p.dough?1:Math.min(1.04,Math.max(.91,1+(p.radius-1)*.31))
 // Keep a print independent of the next bake. The same peel and six cut
 // paths reproduce it without putting a large data URL in every autosave.
 let peelBoard
 const servingBoard=peel=>peelBoard??=SceneRaster.prepare(peel,1280,720)
 // A maple peel, two bands of walnut let into its edge. Use a copy of
 // the painting so a saved print or Original session never inherits it.
 let worktop
 function maplePeel(peel){
  if(worktop)return worktop
  const board=document.createElement('canvas')
  board.width=1280;board.height=720
  const g=board.getContext('2d'),{dot,line,oval,box,noise}=SceneRaster.pens(g)
  const mark=SceneRaster.shape(g)(638,678)
  g.drawImage(peel,0,0)
  const {cos,sin,round}=Math
  for(let i=0;i<2700;i++){
   const a=i/2700*TAU,x=cos(a),y=sin(a)
   for(const [r,col,w] of [[304,'#ffdf9773',2],[303,'#8e3e22a3',1],[296,'#ffefa789',1],[294,'#9e4d25c9',2],[293,'#763425ac',1],[292,'#ffc56baf',1]]){
    box(638+x*r,328+y*r,w,w,col)
   }
  }
  // Short nicks accumulate where the cutter runs off the crust. Draw
  // near-parallel pairs where a second pass went through the same cut.
  for(let i=0;i<44;i++){
   const a=i*2.315,b=a+.06*(.5-noise(i)),r=222+noise(29+i)*55,t=248+noise(92-i)*47
   const x=638+cos(a)*r,y=328+sin(a)*r,u=638+cos(b)*t,v=328+sin(b)*t
   line(x,y,u,v,'#ac452337')
   line(x+1,y+1,u+1,v+1,'#fff6bb82')
   if(i%3===1)line(x+2,y+2,u+3,v+3,'#97412035')
  }
  for(const k of [-1,1]){
   const x=round(638+26*k)
   line(x+10*k,643,x,659,'#ae5d2d',3)
   box(x,659,3,61,'#994321')
   box(x+1,659,1,61,'#753b20')
   line(x+5*k,645,x-4*k,659,'#ffc461',2)
   box(x-3*k,659,1,61,'#ca722a')
   box(x-5*k,660,1,60,'#ffe591')
  }
  // Burned-in stamp from the maker of the enamel kettle.
  oval(638,680,21,14,'#ffd47c');oval(638,678,21,14,'#80321b')
  oval(638,678,19,12,'#ffc36c');oval(638,678,17,10,'#9e4324')
  mark('#fed989',-14,5,-4,-7,1,-2,6,-6,14,5)
  mark('#ad5226',-8,5,-2,-1,5,5)
  for(const k of [-1,1])dot(637+k*14,677,'#ffd588',2)
  // Swipes of semolina on the dry wood, before a hand presses into it.
  for(const [a,span,r] of [[.32,.62,276],[1.38,.8,250],[2.53,.42,181],[3.45,.87,236],[4.78,.61,218],[5.6,.4,265]]){
   for(let i=0;i<440;i++){
    const u=noise(i*4+a),v=a+u*span,d=r+7*sin(7*v)+(noise(i+a*.3)-.48)*(i%3?8:42)
    dot(638+d*cos(v),328+d*sin(v),i%4?'#fff8cf83':'#fff6e1d1',i%6?1:2)
   }
  }
  return worktop=board
 }
 // A fine ridge of meal pushed out in front of the fingers. Sample
 // the same curved rim as the dough tool and leave the grip visible.
 function looseMeal(g,p){
  const {sin,cos,round}=Math
  for(let i=0;i<152;i++){
   const a=TAU*i/152,r=D.radius(p,a),u=cos(a),v=sin(a)
   const d=r+1.8+sin(i*32.33)*1.38
   g.fillStyle='#f6b05c5a'
   g.fillRect(round(d*u),round(d*v),1.6,1.7)
   for(let j=0;j<3;j++){
    const t=d+sin(i*20+j*5.1)**4*(j>0?7:3),b=a+.042*j
    g.fillStyle=j===1?'#fff8d4ce':'#fff6cd8a'
    g.fillRect(round(t*cos(b)),round(t*sin(b)),j?.9:1.7,j?.78:1.22)
   }
  }
 }
 function movingPeel(c,board,r,depth){
  const length=depth*621/309
  // Project this very board onto the ellipse beneath the sliding pizza.
  c.save()
  c.beginPath();c.ellipse(0,0,r,depth,0,0,TAU);c.clip()
  c.drawImage(board,329,19,618,618,-r,-depth,r*2,depth*2)
  c.restore()
  for(const k of [-1,1]){
   c.fillStyle='#7e321b'
   c.fillRect(k*11-1,length/2,2,713)
  }
 }
 // Keep hundreds of individual shreds without filling the house save.
 // Each flake fits four bytes at the exact precision used by the grater:
 // two signed half-unit positions, a hundredth-radian angle and length.
 function packShreds(shreds){
  let bits=''
  for(const {x,y,a,l} of shreds){
   const n=(x*2+256)|((y*2+256)<<9)|(Math.round(a*100)<<18)|(l*2<<27)
   bits+=String.fromCharCode(n&255,(n>>>8)&255,(n>>>16)&255,n>>>24)
  }
  return btoa(bits)
 }
 function unpackShreds(data){
  const raw=atob(data),list=[]
  for(let i=0;i<raw.length;i+=4){
   const n=raw.charCodeAt(i)|raw.charCodeAt(i+1)<<8|raw.charCodeAt(i+2)<<16|raw.charCodeAt(i+3)<<24
   list.push({x:((n&511)-256)/2,y:((n>>>9&511)-256)/2,a:(n>>>18&511)/100,l:(n>>>27)/2})
  }
  return list
 }
 const grades={dough:'Dough',sauce:'Sauce',cheese:'Cheese',bake:'Bake',slices:'Cuts'}
 window.PizzaPrint={
  grades,
  capture(s){
   const {radius,sauce,cheese,turns,heat,toppings,pivot,cuts,honey,honeyZ,heirloom,dough,shreds,spoon,layerSeq,result}=s.pizza
   const pie=JSON.parse(JSON.stringify({radius,sauce,cheese,turns,heat,toppings,pivot,cuts,honey,honeyZ,heirloom,dough,shreds,spoon,layerSeq,eaten:0}))
   if(pie.shreds){
    if(layerSeq)pie.grateOrder=A.runs(pie.shreds)
    pie.grate=packShreds(pie.shreds);delete pie.shreds
   }
   if(pie.dough)delete pie.dough.strain
   const tasting=result.notes&&Object.keys(grades).filter(k=>result[k]!=null)
    .map(k=>({kind:k,mark:result[k],note:result.notes[k]}))
   return {id:'new-print',tasting,day:s.day,minute:Math.floor(s.minute),score:result.score,thought:result.thought,stone:s.pizza.launch,turns:s.pizza.turnCount,pie}
  },
  ingredients({pie}){
   const list=[]
   if(pie.sauce){
    const samples=pie.spoon?.length?pie.spoon:[{}]
    if(samples.some(d=>!(d.gold??pie.heirloom)))list.push('Red tomato sauce')
    if(samples.some(d=>d.gold??pie.heirloom))list.push('Golden tomato sauce')
   }
   if(pie.cheese)list.push('Mozzarella')
   if(!pie.sauce&&!pie.cheese)list.push('Wood-fired flatbread')
   for(const [kind,label] of [...standard,...extras]){
    const count=pie.toppings.filter(t=>t.kind===kind).length
    if(count)list.push(label+(count>1?'\u00a0×\u00a0'+count:''))
   }
   if(pie.honey?.length)list.push('Wildflower honey')
   return list
  },
  async draw(c,{pie}){
   const peel=await Scene.load('peel')
   const {width:w,height:h}=c.canvas
   c.fillStyle='#874829';c.fillRect(0,0,w,h)
   if(peel)c.drawImage(servingBoard(peel),638-w/2,328-h/2,w,h,0,0,w,h)
   const scale=size/100*crustScale(pie)
   c.save();c.translate(w/2,h/2);c.scale(scale,scale)
   const saved=pie.grate!=null?{...pie,shreds:A.restore(unpackShreds(pie.grate),pie.grateOrder)}:pie
   P.slices(c,saved)
   c.restore()
  }
 }
 window.openPizza=function(host,p,api){
  // Keep the heat in the masonry between pizzas, even after eating the
  // last slice on the deck. An oven from a previous day starts cold.
  function reset(){
   const best=p.best??null,fire=p.fire
   for(const k of Object.keys(p))delete p[k]
   Object.assign(p,T.fresh(best))
   if(fire)p.fire=fire
  }
  if(p.version===2&&p.phase!=='dough'){
   // Preserve the exact original round, even mid-bake. Convert a partially
   // spread swirl to a matching series of spoon positions.
   if(p.phase==='sauce'){
    p.spoon=[]
    for(let a=0;a<p.spread*TAU;a+=.11)p.spoon.push(T.polar(p.offset-Q+(p.direction||1)*a,47))
    p.sauce=!!p.spoon.length
   }
   p.fire={stone:398,flame:.79,fuel:.56,day:api.state.day};p.version=3
  }
  if(p.version!==3||p.phase==='result'&&p.eaten===63)reset()
  const fire=p.fire??=F.cold()
  if(fire.day!=null&&fire.day!==api.state.day&&p.phase!=='bake')Object.assign(fire,F.cold())
  fire.day=api.state.day
  if(!p.pivot&&p.phase!=='result')p.pivot={x:0,y:0}
  if(p.phase==='dough')D.init(p)
  const owned=k=>Pantry.has(api.state,k)
  const hasTomato=owned('tomato'),hasHoney=owned('honey')
  const foods=standard.concat(extras.filter(([k])=>owned(k)))
  const dishes=[['red','Red tomato sauce','S'],['cheese','Mozzarella','C'],
   ...foods.map(([k,label],i)=>[k,label,String(i+1)])]
  if(hasTomato)dishes.push(['gold','Golden tomato sauce','G'])
  if(hasHoney)dishes.push(['honey','Wildflower honey','H'])
  const layout=PizzaBowls.layout(dishes.map(d=>d[0]))
  const dressing=()=>A.dressing(p.phase)
  if(dressing())A.enter(p)
  let honeyMode=false
  const root=document.createElement('div')
  root.className='pizza-stage'
  root.innerHTML='<canvas aria-label="Pizza oven. Space lights the fire. Use Enter for the next step, O for the oven, and Z to undo. Shape with arrows and Space. Choose S for sauce, C for cheese or a numbered bowl. Hold Space and move to spread or sprinkle. During baking, Space turns, Shift and left or right slide on the stone, Up checks the base, Enter takes out. Tap a slice or press Enter to take it to the deck table."></canvas>'+
   '<div class="pz-bowls"></div><div class="pz-bar"><div role="status" class="pz-note"></div></div>'
  const stove=document.createElement('button')
  stove.type='button';stove.className='pz-stove';stove.hidden=true
  stove.setAttribute('aria-keyshortcuts','O')
  stove.innerHTML='<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path fill="#e97437" d="M8 0h2v2h2v4h2v2h1v5h-2v2H4v-2H2V8h1V6h2v2h1V5h2z"/><path fill="#ffcf5c" d="M9 6h1v3h2v4h-2v2H6v-2H4v-3h2v1h1V9h2z"/><path fill="#fff4b3" d="M9 11h1v3H9v1H7v-3h2z"/></svg><span></span>'
  root.append(stove)
  const photo=document.createElement('button')
  photo.className='pz-photo';photo.type='button';photo.hidden=true
  photo.setAttribute('aria-keyshortcuts','P')
  root.append(photo)
  host.append(root)
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
  const bowls=root.querySelector('.pz-bowls'),bar=root.querySelector('.pz-bar'),note=bar.firstChild
  const refined=api.state.deckArt==='refined'
  const original=servingBoard(Scene.art('peel'))
  let board=refined?maplePeel(original):original
  const dull=LeafLight.dullness(api.state)
  if(dull>.02){
   // The day board is kept for prints, so the evening one is a copy.
   const copy=document.createElement('canvas')
   copy.width=1280;copy.height=720
   copy.getContext('2d').drawImage(board,0,0)
   LeafLight.fade('peel',copy,dull)
   board=copy
  }
  const boards={}
  const still=api.reduced,tempo=still?.62:1,fx=(n,l=1)=>api.fx(n,l)
  const night=api.sky().minute>=1110||api.sky().minute<325
  let tall,wide,high,ox=0,oy=0,around,hearth,cx,cy,raf,last=0,time=0,stopped=false,keyboard=false,tabbing=false
  let drag,spin,slide,rolled,test,match,keyStroke,lastToolSound=-1
  let checking=false,lift=0,fromTime=0,fireButton
  const strokes={dough:[]}
  const prepPhase=()=>p.phase==='dough'||dressing()
  const brush=()=>p.phase==='sauce'||p.phase==='cheese'
  const ink=()=>p.phase==='sauce'?p.spoon:p.shreds
  let saveAt=0,nextFire=0,afterRating=-1,flash
  let cursor={x:0,y:-51},aim=0
  const crustSize=()=>crustScale(p)
  const distance=q=>Math.hypot(q.x,q.y)
  const rimAt=q=>D.radius(p,Math.atan2(q.y,q.x)-p.turns*Q)
  const onDough=(q,margin=0)=>distance(q)<=rimAt(q)+margin
  const reading=()=>Math.round(fire.stone/5)*5+'°C'
  function showHeat(){
   // Once the logs are lit, the large button goes back to the board itself.
   const back=p.phase==='fire'&&p.returnTo&&(!fire.fuel||A.dressing(p.returnTo))
   stove.hidden=!prepPhase()&&!back
   if(stove.hidden)return
   const returning=p.phase==='fire'
   const label=returning?'‹ Prep':reading()
   if(stove.lastChild.textContent!==label){
    stove.lastChild.textContent=label
    stove.title=returning?'Return to the board (O)':'Check the oven (O) · '+label
    stove.setAttribute('aria-label',stove.title)
    stove.classList.toggle('returning',returning)
   }
  }
  api.bindTap(stove,visitFire)
  function syncPhoto(){
   photo.hidden=p.phase!=='result'
   if(photo.hidden)return
   const saved=!!p.print
   photo.innerHTML=UI.icon(saved?'journal':'camera')+(saved?'Saved':'Photo')
   photo.title=(saved?'View saved pizza':'Save pizza photo to journal')+' (P)'
   photo.setAttribute('aria-label',photo.title)
  }
  function takePhoto(){
   if(p.phase!=='result'||!root.isConnected)return
   cancel()
   if(!p.print)fx('shutter',.72)
   api.journal('pizza',p.print||'new-print')
  }
  api.bindTap(photo,takePhoto)
  const say=text=>{if(note.textContent!==text)note.textContent=text}
  function tip(){
   switch(p.phase){
    case 'fire':
     if(!fire.fuel)return keyboard?'Space to strike a match':handWords('Tap the kindling to light it','Space to strike a match')
     if(!p.returnTo)return keyboard?'Enter for dough':''
     return keyboard?'Space for fire · F for flour · Enter to continue':test?'':handWords('Tap the stone to test with flour')
    case 'dough':
     if(keyboard)return p.dough.holes.length?'Space to pinch':'← → move · Space pull · ↓ tuck'
     return p.dough.holes.length?handWords('Tap to pinch'):p.dough.pulls?'':'Drag to stretch'
    case 'sauce':case 'cheese':case 'top':case 'glaze':
     return dishes.find(([kind])=>kind===p.tool)?.[1]||(keyboard?'Pick a bowl by its letter':'Pick a bowl')
    case 'bake':
     if(checking)return ''
     if(keyboard)return 'Space turns · Shift + ← → slides · ↑ lifts'
     return time-fromTime<4?handWords('Tap to turn · drag to slide · hold to lift'):''
    case 'cut':
     if(honeyMode)return keyboard?'Arrows to aim · Space to drizzle · Enter to cut':'Wildflower honey'
     if(canDrizzle())return keyboard?'H for honey · arrows to aim · Space to cut':handWords('Swipe to cut · tap honey to drizzle')
     return (keyboard?'Arrows to aim · Space to cut':'Swipe to cut')+' · '+p.cuts.length+'/3'
   }
  }
  function updateText(){
   if(p.phase==='result')return
   if(flash&&flash.until>time)say(flash.text)
   else say(tip())
  }
  function help(text,duration=.82){
   flash={text,until:time+duration}
   updateText()
  }
  function ui(){
   root.dataset.phase=p.phase
   syncPhoto();showHeat()
   bowls.hidden=!dressing()&&!canDrizzle()
   for(const b of bowls.children){
    const kind=b.dataset.food
    b.hidden=!dressing()&&!(canDrizzle()&&kind==='honey')
    b.setAttribute('aria-pressed',String(dressing()?p.tool===kind:honeyMode))
   }
   if(!bowls.hidden)positionBowls()
   let left='',right=''
   if(p.phase==='fire'){
    fireButton=F.action(fire)
    if(!fire.fuel)right=button('tend','Light')
    else{
     left=button('tend',fireButton)
     right=A.dressing(p.returnTo)?button('bake','Launch'):button('board',p.returnTo?'Prep':'Dough')
    }
   }
   if(p.phase==='dough'){
    if(strokes.dough.length)left=button('undoPrep','Undo')
    if(D.report(p).ready)right=button('next','Dress')
   }
   if(dressing()){
    left=p.prepLog.length?button('undo','Undo'):button('back','Back')
    right=button('oven','Oven')
   }
   if(canDrizzle()&&honeyMode){
    if(p.honey?.length>(p.bakedHoney||0))left=button('undoHoney','Undo')
    right=button('honey','Cut')
   }
   if(p.phase==='bake'){
    left=button('turn','Turn')
    right=button('pull','Take out')
   }
   if(p.phase==='result'){
    left=button('again','Again');right=button('done',p.eaten===63?'Done':'To table')
    const score=(p.result.score/10).toFixed(1)
    const best=p.best>p.result.score?' · Best '+(p.best/10).toFixed(1):''
    note.innerHTML='<strong>'+score+'<small> / 10'+best+'</small></strong><span></span>'
    note.lastChild.textContent=p.result.thought
    if(p.result.slices!=null){
     const marks=document.createElement('div')
     marks.className='pz-marks'
     for(const [k,label] of Object.entries(grades)){
      if(p.result[k]==null)continue
      const detail=p.result.notes?.[k]
      const item=document.createElement(detail?'button':'span')
      const value=document.createElement('span')
      value.textContent=(p.result[k]/10).toFixed(1)
      item.append(label+' ',value)
      marks.append(item)
      if(!detail)continue
      item.type='button'
      item.setAttribute('aria-pressed','false')
      item.title='Tasting note · '+label
      api.bindTap(item,()=>{
       const on=item.getAttribute('aria-pressed')==='true'
       for(const b of marks.children)b.setAttribute('aria-pressed',String(!on&&b===item))
       note.lastChild.textContent=on?p.result.thought:detail
      })
     }
     note.insertBefore(marks,note.lastChild)
    }
   }
   bar.classList.toggle('solo',!left&&!right)
   if(bar.dataset.actions!==left+right){
    bar.dataset.actions=left+right;bar.replaceChildren(note)
    bar.insertAdjacentHTML('beforeend',left+right)
    for(const b of bar.querySelectorAll('[data-do]')){
     if(b.dataset.do==='done')b.setAttribute('aria-keyshortcuts','Enter')
     api.bindTap(b,actions[b.dataset.do])
    }
   }
   updateText();api.save()
  }
  function cancel(){
   if(drag?.tool)finishTool(drag)
   if(keyStroke)finishTool(keyStroke)
   drag=keyStroke=null;checking=false
   last=0
  }
  function resize(){
   if(!root.isConnected)return
   tall=root.clientWidth<root.clientHeight
   wide=tall?720:1280;high=tall?1280:720
   // The table and the terrace carry on past the stage to the edges of
   // the screen. Everything that is played with stays where it was.
   const unit=wide/root.clientWidth
   const spare=(all,own)=>Math.max(0,Math.ceil((all-own)*unit/2))||0
   ox=spare(host.clientWidth,root.clientWidth);oy=spare(host.clientHeight,root.clientHeight)
   canvas.width=wide+2*ox;canvas.height=high+2*oy
   canvas.style.cssText='left:'+-ox/wide*100+'%;top:'+-oy/high*100+'%;width:'+canvas.width/wide*100+'%;height:'+canvas.height/high*100+'%'
   root.style.setProperty('--side',ox/unit+'px');root.style.setProperty('--foot',oy/unit+'px')
   around=null
   // A very tall screen would run past the top of the chimney.
   hearth=tall?Math.min(high*.465,541*1700/1254-oy):high*.43
   c.imageSmoothingEnabled=false
   cx=tall?392:638;cy=tall?638:328
   cancel()
   positionBowls()
  }
  function positionBowls(){
   for(const [kind] of dishes){
    const [x,y,r]=canDrizzle()&&kind==='honey'?[176,219,116]:layout[kind]
    const b=bowls.querySelector('[data-food="'+kind+'"]')
    b.style.left=(tall?1-y/720:x/1280)*100+'%'
    b.style.top=(tall?x/1280:y/720)*100+'%'
    b.style.width=2*r/(tall?720:1280)*100+'%'
    b.style.height=2*r/(tall?1280:720)*100+'%'
   }
  }
  function phase(name){
   p.phase=name;flash=null;fromTime=time
   if(name==='dough')D.init(p)
   if(dressing()){A.enter(p);cursor={x:0,y:0}}
   ui()
  }
  function tend(){
   if(p.phase!=='fire'||(match!=null&&time-match<.7))return
   const kind=F.tend(fire)
   match=time;test=null;nextFire=0
   fire.day=api.state.day
   fx(kind==='Light'?'kindle':'splitWood',.92)
   flash=null;ui()
   if(kind!=='Light')help(kind==='Add wood'?'A fresh split catches':'Coals banked to the side',1.35)
  }
  function visitFire(){
   if(drag||keyStroke)return
   if(p.phase==='fire'&&p.returnTo){toBoard();return}
   if(!prepPhase())return
   p.returnTo=p.phase;test=null
   fx('cloth',.55);phase('fire')
  }
  function toBoard(){
   const previous=p.returnTo,point=cursor
   if(!previous&&!fire.fuel){tend();return}
   delete p.returnTo;test=null
   fx('cloth',.52);phase(previous||'dough')
   if(previous)cursor=point
  }
  function flourTest(at){
   if(!fire.fuel)return tend()
   test={x:Math.max(567,Math.min(800,at?.x||670)),y:Math.max(555,Math.min(596,at?.y||574)),t:0,toast:0}
   fx('sprinkle',.8);flash=null
  }
  function next(){
   if(drag||keyStroke||p.phase!=='dough'||!D.report(p).ready)return
   fx('pat',.6);phase('top')
  }
  function back(){
   if(drag||keyStroke||!dressing()||p.prepLog.length)return
   // Returning to the dough leaves the bowls unselected. In particular,
   // never carry a sauce brush into the topping-placement handler.
   delete p.tool
   delete p.prepLog
   fx('cloth',.6);phase('dough')
  }
  function undoPrep(){
   if(drag||keyStroke||p.phase!=='dough')return
   const previous=strokes.dough.pop()
   if(!previous)return
   p.dough=previous.dough;p.radius=previous.radius
   fx('cloth',.55);flash=null;ui()
  }
  function beginTool(d,q){
   flash=null
   if(p.phase==='dough'){
    d.tool=D.begin(p,q)
    if(!d.tool)return
    d.before={dough:JSON.parse(JSON.stringify(p.dough)),radius:p.radius}
    fx(d.tool.pinch?'pat':'stretch',.55)
   }else{
    d.before=ink().length
    d.tool=L.begin(p,q,time)
    spreadSound(d)
   }
  }
  function spreadSound(d){
   if(!d.tool.placed)return
   A.tag(p,d,p.phase==='sauce'?'spoon':'shreds')
   if(time-lastToolSound>.26){
    fx(p.phase==='sauce'?'sauce':'sprinkle',.51)
    lastToolSound=time
   }
  }
  function moveTool(d,q){
   if(!d.tool)return
   if(p.phase==='dough'){
    const was=d.tool.torn
    D.move(p,d.tool,q)
    if(!was&&d.tool.torn)fx('tearDough')
   }else{
    const n=d.tool.placed
    L.move(p,d.tool,q,time)
    if(d.tool.placed>n)spreadSound(d)
   }
  }
  function finishTool(d){
   if(!d.tool||d.phase!==p.phase)return
   const stack=strokes[p.phase]
   if(p.phase==='dough'){
    const report=D.end(p,d.tool)
    if(p.dough.rev!==d.before.dough.rev)stack.push(d.before)
    if(report.repaired){fx('pat');help('Pinched shut',.65)}
    else if(!report.torn)fx('pat',.38)
   }else{
    L.end(p,d.tool,time)
    A.tag(p,d,p.phase==='sauce'?'spoon':'shreds')
   }
   if(stack?.length>80)stack.shift()
   d.tool=null;ui()
  }
  function clampToCheese(q){
   const k=Math.max(1,distance(q)/Math.max(16,rimAt(q)-19))
   return {x:q.x/k,y:q.y/k}
  }
  function choose(kind){
   if(drag||keyStroke||!dressing())return
   A.choose(p,kind);fx('cloth',.45);flash=null;ui()
  }
  // The bowls sit on the table while he shapes the dough. Reaching for one
  // moves on to the toppings, or says what the dough still needs.
  function bowlAt(e){
   positionBowls();bowls.hidden=false
   const held=[...bowls.children].map(b=>[b,b.hidden])
   for(const [b] of held)b.hidden=false
   const b=held.map(h=>h[0]).find(b=>{
    const {left,top,width,height}=b.getBoundingClientRect()
    return Math.hypot((e.clientX-left)/width-.5,(e.clientY-top)/height-.5)<=.5
   })
   for(const [b,hide] of held)b.hidden=hide
   bowls.hidden=true
   return b?.dataset.food
  }
  function skipAhead(kind){
   const ready=D.report(p).ready
   if(kind&&ready){next();choose(kind);return}
   help(p.dough.holes.length?'Pinch the dough shut first':kind&&p.dough.pulls?'Stretch the dough a little more':
    ready?'Pick a bowl to add toppings':'Start on the dough',1.3)
  }
  function nearest(q){
   let best=16,at=-1
   p.toppings.forEach((o,i)=>{
    const d=T.distance(o,q)
    if(d<=best){best=d;at=i}
   })
   return at
  }
  // Remember one splice per gesture. Adding, moving and taking a piece
  // off all undo cleanly, even when several pieces share the same spot.
  function edit(at,remove,...pieces){
   A.edit(p,at,remove,...pieces)
   flash=null;fx(pieces.length?'topping':'cloth',pieces.length?1:.48);ui()
  }
  function place(kind,q,index=-1){
   if(p.phase!=='top'||!kind||A.mode(kind)!=='top')return
   const angle=p.toppings[index]?.angle??Math.random()*TAU
   const item={kind,...clampToCheese(q),angle}
   if(index<0)edit(p.toppings.length,0,item)
   else edit(index,1,item)
  }
  function undo(){
   if(!dressing()||drag||keyStroke)return
   if(!p.prepLog.length)return back()
   A.undo(p)
   flash=null;fx('cloth',.48);ui()
  }
  function bake(){
   if(p.phase!=='fire'||!A.dressing(p.returnTo)||drag)return
   if(!fire.fuel){tend();return}
   delete p.prepLog
   p.bakedHoney=p.honey?.length||0
   p.turnCount=0;test=null
   delete p.returnTo
   p.sole=0;p.launch=Math.round(fire.stone)
   spin=null;nextFire=0
   if(api.state?.discover)api.state.discover.warmUntil=api.state.elapsed+165
   slide=still?null:{at:time,out:false}
   fx('peel');phase('bake')
  }
  // Push the peel toward the fire or pull it sideways onto the cooler
  // stone. The exposed lip toasts faster while the base keeps baking.
  function slideTo(offset){
   if(slide||spin||checking||lift>.05)return
   p.shift=Math.max(-39,Math.min(45,offset))
  }
  function turn(direction=1){
   if(p.phase!=='bake'||slide||spin||checking||lift>.05)return
   p.turnCount=(p.turnCount||0)+1
   p.turns=(p.turns+direction+4)%4
   spin=still?null:{at:time,direction}
   fx('turn');api.save()
  }
  function pull(){
   if(p.phase!=='bake'||slide?.out)return
   fx('peel')
   if(still)serve()
   else slide={at:time,out:true}
  }
  function serve(){
   slide=spin=null;checking=false;lift=0;aim=0
   api.react('food');phase('cut')
  }
  // A glaze is a sequence of independent brush strokes, with every
  // sample pinned to the cheese in dough units. It never changes a cut.
  const canDrizzle=()=>hasHoney&&p.phase==='cut'&&!p.cuts.length
  function toggleHoney(){
   if(!canDrizzle())return
   honeyMode=!honeyMode;flash=null
   fx(honeyMode?'mug':'cloth',.38);ui()
  }
  function drizzle(stroke,q){
   if(p.phase!=='glaze'&&(!honeyMode||!canDrizzle()))return
   if(!onDough(q,-6)){stroke.line=null;return}
   const a=p.turns*Q
   const x=Math.round(q.x*Math.cos(a)+q.y*Math.sin(a))
   const y=Math.round(q.y*Math.cos(a)-q.x*Math.sin(a))
   const lines=p.honey??=[]
   if(!stroke.line){
    if(lines.length>=32)return
    stroke.before??=lines.length
    lines.push(stroke.line=[])
    if(p.phase==='glaze')A.tag(p,stroke,'honey')
    fx('sauce',.25)
   }
   const line=stroke.line
   if(line.length>=240||Math.hypot(x-line.at(-2),y-line.at(-1))<2.4)return
   line.push(x,y)
  }
  function honeyKeys(){
   const stroke={}
   for(let i=-34;i<=34;i++){
    const a=i*2.23,b=Math.sin(i*.32)*35
    drizzle(stroke,{x:Math.cos(aim)*a-Math.sin(aim)*b,y:Math.sin(aim)*a+Math.cos(aim)*b})
   }
   ui()
  }
  function undoHoney(){
   if(!canDrizzle()||!honeyMode)return
   if(!(p.honey?.length>(p.bakedHoney||0)))return
   p.honey.pop();flash=null;fx('cloth',.36);ui()
  }
  function cut(from,to){
   if(p.phase!=='cut'||p.cuts.length>=3)return
   const path=T.stroke(p,from,to)
   if(path.error){help(path.error,1.3);return}
   p.pivot=path.pivot
   p.cuts.push(path.angle)
   fx('wheel');flash=null
   rolled={at:time,angle:path.angle}
   honeyMode=false;ui()
   return true
  }
  function judge(){
   p.result=T.evaluate(p)
   p.best=Math.max(p.best??0,p.result.score)
   afterRating=time
   fx(p.result.score>=88?'bakeGreat':p.result.score>=65?'bakeGood':'bakeLow')
   phase('result')
  }
  // Selecting a wedge only starts the walk. The table owns the bite.
  // One cut too many shouldn't send the pie off before the verdict is read.
  const justCut=()=>time-afterRating<1
  function toTable(i){
   if(justCut())return
   if(i!=null&&(i<0||p.eaten&(1<<i)))return
   api.toTable(i)
  }
  function again(){
   reset()
   cancel()
   slide=rolled=spin=flash=test=match=null
   strokes.dough.length=0
   lift=0
   cursor={x:0,y:-51};aim=0
   afterRating=-1;honeyMode=false
   fx('cloth',.6);ui()
  }
  // The oven, the journal photo and the table all use this same pie.
  // Only "Again" or finishing the last slice clears the board.
  const actions={tend,board:toBoard,oven:visitFire,next,back,undoPrep,bake,turn,pull,again,undo,honey:toggleHoney,undoHoney,done:()=>p.eaten===63?api.close():toTable()}
  function point(e){
   const b=canvas.getBoundingClientRect()
   const scale=size*crustSize()
   return {x:((e.clientX-b.left)*canvas.width/b.width-ox-cx)*100/scale,
           y:((e.clientY-b.top)*canvas.height/b.height-oy-cy)*100/scale}
  }
  for(const [kind,title,shortcut] of dishes){
   const b=document.createElement('button')
   b.dataset.food=kind;b.setAttribute('aria-label',title)
   b.setAttribute('aria-keyshortcuts',shortcut)
   b.title=title+' · '+shortcut
   b.innerHTML='<span>'+shortcut+'</span>'
   b.onclick=e=>{
    if(e.detail||b.hidden)return
    if(dressing())choose(kind)
    else toggleHoney()
   }
   bowls.append(b)
  }
  function ovenPoint(e){
   const b=canvas.getBoundingClientRect(),unit=1254/(tall?1700:2110)
   return {x:627+((e.clientX-b.left)/b.width-.5)*canvas.width*unit,
    y:541+((e.clientY-b.top)/b.height*canvas.height-oy-hearth)*unit}
  }
  function checkBase(){
   if(slide||spin||p.sole==null||checking)return
   checking=true;fx('peel',.72)
  }
  root.onpointerdown=e=>{
   tabbing=keyboard=false;root.classList.remove('keys')
   if(e.button!==0||drag||keyStroke||e.target.closest('.pz-bar,.pz-photo,.pz-stove'))return
   root.setPointerCapture(e.pointerId)
   const q=point(e)
   const kind=e.target.closest('[data-food]')?.dataset.food
   if(kind&&dressing())choose(kind)
   drag={id:e.pointerId,kind,pos:q,start:q,x:e.clientX,y:e.clientY,phase:p.phase,at:time}
   if(p.phase==='bake'){
    const at=ovenPoint(e)
    drag.contact=at.x
    drag.origin=p.shift||0
    return
   }
   if(kind==='honey'&&p.phase==='cut')return
   if(p.phase==='glaze'||p.phase==='cut'&&honeyMode){drizzle(drag,q);return}
   if(p.phase==='dough'||brush())beginTool(drag,q)
   else if(p.phase==='top'&&!drag.kind){
    drag.index=nearest(q)
    const o=p.toppings[drag.index]
    if(o)drag.shift={x:o.x-q.x,y:o.y-q.y}
   }else if(p.phase==='cut'&&p.cuts.length<3)rolled=null
  }
  function pointerMove(e){
   if(!drag||drag.id!==e.pointerId||drag.phase!==p.phase)return
   drag.pos=point(e)
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true
   if(p.phase==='bake'&&!checking){
    if(!drag.sliding&&drag.moved&&Math.abs(e.clientX-drag.x)>1.25*Math.abs(e.clientY-drag.y)){
     drag.sliding=true
     fx('peel',.38)
    }
    if(drag.sliding)slideTo(drag.origin+ovenPoint(e).x-drag.contact)
    return
   }
   if(p.phase==='cut'&&drag.kind==='honey'&&drag.moved&&!honeyMode)toggleHoney()
   if(p.phase==='glaze'||p.phase==='cut'&&honeyMode){drizzle(drag,drag.pos);return}
   if(p.phase==='dough'||brush())moveTool(drag,drag.pos)
   else if(p.phase==='cut')drag.preview=T.stroke(p,drag.start,drag.pos)
  }
  root.onpointermove=e=>{
   const trace=e.getCoalescedEvents?.()
   if(trace?.length)for(const sample of trace)pointerMove(sample)
   else pointerMove(e)
  }
  root.onpointercancel=cancel
  root.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const d=drag,q=point(e);drag=null
   if(p.phase!==d.phase)return
   if(p.phase==='cut'&&d.kind==='honey'&&!d.moved){toggleHoney();return}
   if(p.phase==='glaze'||p.phase==='cut'&&honeyMode){drizzle(d,q);ui();return}
   if(p.phase==='fire'){
    const a=ovenPoint(e)
    if(!fire.fuel||a.x<523&&a.y>401&&a.y<583)tend()
    else if(a.x>352&&a.x<896&&a.y>490&&a.y<642)flourTest(a)
   }else if(p.phase==='dough'||brush()){
    if(d.tool){moveTool(d,q);finishTool(d)}
    else if(p.phase==='dough')skipAhead(bowlAt(e))
   }else if(p.phase==='top'){
    if(d.shift&&d.moved){
     if(onDough(q,7))place(p.toppings[d.index].kind,{x:q.x+d.shift.x,y:q.y+d.shift.y},d.index)
     else edit(d.index,1)
    }else if(onDough(q,5))place(d.kind||p.tool,q)
   }else if(p.phase==='bake'){
    if(checking){checking=false;return}
    if(d.sliding){slideTo(d.origin+ovenPoint(e).x-d.contact);api.save();return}
    if(e.clientY-d.y>Math.min(56,root.clientHeight*.115))pull()
    else turn(e.clientX<d.x-30?-1:1)
   }else if(p.phase==='cut')cut(d.start,q)
   else if(p.phase==='result'&&!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<=7){
    const slice=P.bite(p,d.start)
    if(slice===P.bite(p,q))toTable(slice)
   }
  }
  function key(e){
   const k=e.key.toLowerCase()
   if(k==='escape'&&p.phase==='fire'&&p.returnTo){toBoard();return true}
   if(k==='p'&&p.phase==='result'){if(!e.repeat)takePhoto();return true}
   if(k==='tab'){tabbing=true;return false}
   if(!['enter',' ','arrowleft','arrowright','arrowdown','arrowup','backspace','z','r','1','2','3','4','5','6','7','h','f','o','s','g','c'].includes(k))return false
   e.preventDefault()
   if(drag||e.repeat&&!k.startsWith('arrow'))return true
   keyboard=true;root.classList.add('keys')
   const use=k===' '||k==='enter'
   if(tabbing&&use&&root.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'){
    document.activeElement.click();return true
   }
   tabbing=false
   if(k==='o'){visitFire();return true}
   if(p.phase==='fire'){
    if(k==='f')flourTest()
    else if(k===' '||k==='enter'&&!fire.fuel)tend()
    else if(k==='enter')A.dressing(p.returnTo)?bake():toBoard()
   }else if(p.phase==='dough'&&(k==='z'||k==='backspace'))undoPrep()
   else if(p.phase==='dough'){
    const pick=dishes.find(d=>d[2].toLowerCase()===k)
    if(k==='enter')next()
    else if(pick)skipAhead(pick[0])
    else if(k==='arrowright'||k==='arrowleft')aim+=(k==='arrowleft'?-1:1)*Math.PI/(e.shiftKey?16:4)
    else if(k===' '||k==='arrowup'||k==='arrowdown'){
     const hole=p.dough.holes[0],r=D.radius(p,aim)-3
     const d={phase:p.phase}
     beginTool(d,hole||T.polar(aim,r))
     if(!hole)moveTool(d,T.polar(aim,r+(k==='arrowdown'?-12:e.shiftKey?9:25)))
     finishTool(d)
    }
   }else if(dressing()){
    const pick=dishes.find(d=>d[2].toLowerCase()===k)
    if(pick)choose(pick[0])
    else if(k==='z'||k==='backspace')undo()
    else if(k==='enter')visitFire()
    else if(k===' '&&brush()&&!keyStroke){
     keyStroke={phase:p.phase}
     beginTool(keyStroke,cursor)
    }else if(k.startsWith('arrow')){
     const step=e.shiftKey?2:8
     const dx=k==='arrowright'?step:k==='arrowleft'?-step:0
     const dy=k==='arrowdown'?step:k==='arrowup'?-step:0
     if(p.phase==='glaze')aim+=Math.sign(dx+dy)*Math.PI/(e.shiftKey?180:36)
     else{
      const q={x:cursor.x+dx,y:cursor.y+dy}
      if(onDough(q,-6))cursor=q
      if(keyStroke)moveTool(keyStroke,cursor)
     }
    }else if(k===' '&&p.phase==='glaze')honeyKeys()
    else if(k===' '&&p.phase==='top')place(p.tool,cursor)
   }else if(p.phase==='bake'){
    if(e.shiftKey&&(k==='arrowright'||k==='arrowleft'))slideTo((p.shift||0)+(k==='arrowright'?9:-9))
    else if(k==='arrowup')checkBase()
    else if(k==='enter'||k==='arrowdown')pull()
    else if(!e.repeat&&(k===' '||k==='arrowleft'||k==='arrowright'))turn(k==='arrowleft'?-1:1)
   }else if(p.phase==='cut'){
    if(canDrizzle()&&(k==='h'||honeyMode&&k==='enter'))toggleHoney()
    else if(honeyMode&&k===' ')honeyKeys()
    else if(honeyMode&&(k==='z'||k==='backspace'))undoHoney()
    else if(k.startsWith('arrow')){
     const sign=k==='arrowleft'||k==='arrowup'?-1:1
     aim+=sign*Math.PI/(e.shiftKey?180:36)
    }else if(use&&cut(T.tip(p,aim+Math.PI),T.tip(p,aim))&&p.cuts.length<3){
     // Turn the wheel to the next even slice, ready to cut again.
     aim+=Math.PI/3
    }
   }else if(p.phase==='result'){
    if(k==='r')again()
    else if(k==='enter')actions.done()
    else if(use)toTable()
   }
   return true
  }
  function keyUp(e){
   if(e.key==='ArrowUp')checking=false
   if(e.key===' '&&keyStroke){const d=keyStroke;keyStroke=null;finishTool(d)}
  }
  function ellipse(x,y,w,h,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function steam(x,y,z){
   if(still||Math.max(...p.heat)<.48)return
   c.save();c.translate(x,y);c.scale(z,z)
   for(let i=0;i<6;i++){
    const a=(time*.66+i*.27)%1
    // A long wisp that thins toward both ends, so it reads as steam.
    for(let j=0;j<22;j++){
     const u=j/21,wide=1.6+1.6*Math.sin(u*Math.PI)
     c.fillStyle='rgba(255,238,197,'+Math.sin(a*Math.PI)*Math.sin(u*Math.PI)*.2+')'
     c.fillRect(Math.floor(62*Math.sin(i*11)+Math.sin(a*4+u*4.4+i)*(1.5+4*u)),-a*34-j*1.4,wide,1.5)
    }
   }
   c.restore()
  }
  function toppings(){
   const moving=drag?.moved&&drag.shift
   PizzaPie.draw(c,moving?{...p,toppings:p.toppings.filter((_,i)=>i!==drag.index)}:p)
   const lifted=moving?p.toppings[drag.index]:null
   if(drag?.moved&&(drag.kind||moving)||keyboard&&p.tool){
    const pos=keyboard?cursor:drag.pos
    let x=pos.x+(drag?.shift?.x||0),y=pos.y+(drag?.shift?.y||0)
    if(onDough(pos,6))({x,y}=clampToCheese({x,y}))
    c.save();c.translate(x,y)
    ellipse(1,4,12,9,'#50152869')
    if(keyboard){
     c.globalAlpha=.74
     c.strokeStyle='#50231a';c.lineWidth=1.6;c.setLineDash([4,3])
     c.beginPath();c.arc(0,0,16,0,TAU);c.stroke()
    }
    c.rotate(lifted?.angle||0)
    PizzaPie.garnish(c,lifted?.kind||drag?.kind||p.tool);c.restore()
   }
  }
  function topView(){
   c.save();c.translate(ox,oy)
   c.save()
   if(tall){c.translate(720,0);c.rotate(Q)}
   if(ox||oy){
    const ax=tall?oy:ox,ay=tall?ox:oy
    c.drawImage(around??=PizzaBowls.table(board,ax,ay),-ax,-ay)
   }
   // Use the player's real pantry even before dressing and after cutting.
   const prepared=boards.all??=PizzaBowls.paint(board,layout,1-dull)
   // Clear the sauce side for the dipper. The other tray still
   // reflects this save's harvest, including on the first bake.
   const surface=canDrizzle()?(boards.finish??=PizzaBowls.finish(board,layout,1-dull)):prepared
   c.drawImage(surface,0,0)
   if(tall&&p.phase==='result'){
    // The score is written on the tray, so its bowls are cleared away.
    c.globalAlpha=still?1:ease(limit((time-afterRating)/.37))
    c.drawImage(boards.away??=PizzaBowls.paint(board,layout,1-dull,true),0,0)
   }
   c.restore()
   c.save()
   c.translate(cx,cy);c.scale(size/100,size/100)
   const result=p.phase==='result'
   const r=crustSize()
   c.save();c.scale(r,r)
   if(p.phase==='dough'){
    // A dusting of flour from the previous round, left on the wood.
    if(refined)looseMeal(c,p)
    else for(let i=0;i<990;i++){
     const a=i*2.399963,d=98+Math.sin(i*.7)*5+Math.cos(i*5.27)*2.5+Math.sin(i*.34)*Math.cos(i*1.24)*13
     c.fillStyle=i%4?'#fff6cd8a':'#ffedc657'
     c.fillRect(Math.round(d*Math.cos(a)),Math.round(d*Math.sin(a)),.7+i%3*.63,1+i%2)
    }
   }
   if(!result){
    if(p.dough){c.save();c.rotate(p.turns*Q);PizzaPie.shadow(c,p);c.restore()}
    else{
     ellipse(-1,3.6,100.5,99.8,'#7729115c')
     ellipse(0,1.6,100,100,'#622114a6')
    }
   }
   if(p.phase==='dough'||brush()){
    const grip=drag?.tool||keyStroke?.tool
    PizzaPie.draw(c,p)
    if(p.phase==='dough')D.draw(c,p,grip,time,still)
    else L.draw(c,p,grip,time,still)
    if(keyboard&&!grip){
     const pt=p.phase==='dough'?p.dough.holes[0]||T.polar(aim,D.radius(p,aim)-3):cursor
     c.save();c.translate(pt.x,pt.y)
     c.setLineDash([3,2])
     for(const [color,width] of [['#42211ed9',2],['#fff2cb',1]]){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath()
      c.arc(0,0,p.phase==='dough'?7:17,0,TAU);c.stroke()
     }
     c.restore()
    }
   }
   if(p.phase==='top')toppings()
   if(p.phase==='cut'||p.phase==='glaze'){
    c.save();c.rotate(p.turns*Q);PizzaPie.draw(c,p);c.restore()
    const trace=drag?.phase==='cut'&&p.cuts.length<3?drag:null
    const finish=rolled&&!still?{angle:rolled.angle,t:limit((time-rolled.at)/.19)}:null
    if(honeyMode||p.phase==='glaze'){
     if(keyboard){
      c.save();c.rotate(aim);c.strokeStyle='#ffdc70bb';c.lineWidth=1.4;c.setLineDash([3,4]);c.beginPath()
      for(let i=-34;i<=34;i++)c.lineTo(i*2.23,35*Math.sin(i*.32))
      c.stroke();c.restore()
     }
     if(drag&&Math.hypot(drag.pos.x,drag.pos.y)<95){
      c.save();c.translate(drag.pos.x,drag.pos.y);c.rotate(.62)
      ellipse(-1,-1,7,6,'#8b280966');c.fillStyle='#743119';c.fillRect(-2,-43,4,36)
      c.fillStyle='#ffbd60';c.fillRect(-.5,-43,1,35)
      for(let i=0;i<5;i++){
       ellipse(0,-4-i*3,6,3,'#722211');ellipse(.2,-5-i*3,5.6,2.2,'#ed8818')
       ellipse(.2,-5.5-i*3,3.8,1,'#ffcf43')
      }
      c.restore()
     }
    }else P.cutter(c,p,trace,keyboard?aim:null,finish)
   }
   if(result)P.slices(c,p,still?1:ease(limit((time-afterRating)/.37)))
   c.restore()
   if((p.phase==='cut'||result)&&p.eaten!==63)steam(0,-39,1.35)
   c.restore()
   c.restore()
  }
  function bakeView(){
   const W=canvas.width,H=canvas.height,sky=WeatherArt.hour(api.state)
   const bg=Scene.art(night?'deck-night':'deck')
   // Center on the stone, leaving room for the long handle in portrait.
   const size=tall?1700:2110
   c.fillStyle='#381e24';c.fillRect(0,0,W,H)
   if(bg){
    const across=499/wide,down=(tall?862:281)/high,fit=Math.min(1,bg.height/(H*down))
    const w=W*across*fit,h=H*down*fit
    c.drawImage(bg,482.5-w/2,Math.max(0,Math.min(bg.height-h,76-oy*down)),w,h,0,0,W,H)
    if(!night)WeatherArt.grade(c,0,0,W,H,api.state)
    c.fillStyle='#21112386';c.fillRect(0,0,W,H)
   }
   c.save()
   c.translate(W/2,oy+hearth)
   c.scale(size/1254,size/1254);c.translate(-627,-541)
   Hearth.paint(c,time,night,fire,still,refined,Math.max(sky.night,.4*sky.rain))
   if(p.phase==='fire'){
    if(test)F.flour(c,test,still)
    if(match!=null&&time-match<.6&&!still){
     const u=(time-match)/.6
     Hearth.glow(c,437,536,110,74,'#ffc132a6')
     c.fillStyle='#ffdc7e'
     for(let i=0;i<17;i++)c.fillRect(437+u*75*Math.sin(i*21),536-u*(75+43*Math.cos(i*3)),2,3)
    }
    c.restore();return
   }
   if(lift>0&&!slide&&!spin){
    // Rotate the base about the back contact. At edge-on only the lip
    // shows, then the toasted surface becomes visible above the peel.
    const f=ease(lift),depth=.29-.58*f,x=638+(p.shift||0),y=568-79*f,a=p.turns*Q
    const unit=177*crustSize()/100
    ellipse(x,585,179,36,'#240f1768')
    const height=9+limit(Math.max(...p.heat))*5
    c.save();c.translate(x,y);c.scale(unit,unit)
    // Stack the actual textured rim through the thickness of the base,
    // foreshortening the picture as it turns away from the viewer.
    const ring=T.outline(p,112)
    const avg=p.heat.reduce((sum,h)=>sum+h,0)*.25
    const lip=avg<.4?['#773423','#bc7843','#ecba7b','#f8d99b']:
     avg<1.19?['#531a1c','#993722','#d7692c','#e89744']:['#320f19','#67211c','#942d18','#c44b1f']
    for(let layer=0;layer<=height;layer++){
     c.beginPath()
     for(let i=0;i<ring.length;i++){
      const pt=ring[i],w=.84*Math.sin(i*17.1)+.77*Math.sin(i*1.26)
      c.lineTo(pt.x+w,depth*pt.y+layer+w*.84)
     }
     c.closePath()
     const u=layer/height
     c.fillStyle=lip[u<.12||u>.84?0:u<.36?3:u<.6?2:1];c.fill()
    }
    for(let i=0;i<110;i++){
     const pt=ring[(i*73)%112]
     if(depth*pt.y<0)continue
     c.fillStyle=i%4?lip[1]:lip[0]
     c.fillRect(pt.x,depth*pt.y+2+(i*61%17)/17*(height-4),1+i%3,1+i%2)
    }
    if(depth>.02){
     c.scale(1,depth);c.rotate(a)
     PizzaPie.draw(c,p)
    }else if(depth<-.02){
     c.translate(0,height);c.scale(1,depth);c.rotate(a)
     F.underside(c,p)
    }
    c.restore()
    // The small peel props up one side, leaving the base visible.
    const tipX=x+62,tipY=y+height*unit+depth*87
    c.save();c.translate(tipX,tipY);c.rotate(-.22)
    const steel=c.createLinearGradient(-53,-5,56,9)
    for(const [u,col] of [[0,'#601e16'],[.13,'#f9b36a'],[.24,'#ad6d4c'],[.49,'#654544'],[.57,'#947169'],[.85,'#69504f'],[1,'#e88642']])steel.addColorStop(u,col)
    for(const [offset,col] of [[4,'#26121a'],[2,'#dc9360'],[0,steel]])ellipse(0,offset,54,16,col)
    for(let i=-2;i<=2;i++)for(const side of [-1,1]){
     c.fillStyle='#3d2322'
     c.fillRect(side*(12+2*Math.abs(i))-(side<0?23:0),i*4-2,23,2)
    }
    for(const [w,col] of [[19,'#321821'],[15,'#7e341d'],[8,'#b25426']]){
     c.fillStyle=col;c.fillRect(-w/2,4,w,910)
    }
    c.fillStyle='#ea9440';c.fillRect(4,4,2,910)
    c.fillStyle=steel;c.fillRect(-10,-3,20,61)
    for(const y of [2,22,45]){
     ellipse(0,y,3,3,'#4c2d22');ellipse(1,y-1,2,2,'#d49964')
    }
    c.restore()
    c.restore();return
   }
   const progress=slide?limit((time-slide.at)/.74):1
   const reach=slide?(slide.out?progress:1-progress):0
   const travel=ease(limit((reach-.28)/.72))
   const x=638+(p.shift||0)*(1-travel)+travel*4,y=568+travel*(tall?690:285),r=177*crustSize()+travel*74
   const turnEase=spin?ease(limit((time-spin.at)/.39)):1
   const turnLift=Math.sin(turnEase*Math.PI)
   const a=(p.turns-(spin?.direction||0)*(1-turnEase))*Q
   ellipse(x+4,y+17,r+7,38+travel*58,'#1e081567')
   if(slide||turnLift>.01){
    const dy=slide?1-ease(limit(reach/.28)):1-ease(limit(turnLift*1.6))
    c.save();c.translate(x,y+16+dy*(tall?680:285))
    c.fillStyle='#541d0e';c.fillRect(-17,18,34,714)
    c.fillStyle='#c77331';c.fillRect(-15,19,30,714)
    c.fillStyle='#ffce74';c.fillRect(-15,20,4,714)
    ellipse(0,4,r+14,48+travel*56,'#743420')
    ellipse(0,0,r+15,47+travel*56,'#ffbd6d')
    ellipse(0,0,r+10,44+travel*56,'#d8873f')
    if(refined)movingPeel(c,board,r+11,45+travel*56)
    c.restore()
   }
   c.save()
   c.translate(x,y-5*turnLift)
   const depth=.29+travel*.11
   const rise=16+7*limit(Math.max(...p.heat))
   const profile={x:rise*Math.sin(a),y:rise*Math.cos(a)}
   c.scale(r/100,depth*r/100)
   c.rotate(a)
   PizzaPie.draw(c,{...p,t:still?0:time,profile})
   c.restore()
   steam(x,y-12,1.9)
   c.restore()
  }
  function oven(dt){
   if(slide){
    if(time-slide.at>=.74){
     if(slide.out)serve()
     slide=null
    }
    return
   }
   if(spin){
    // Heat follows the moving rim during a turn. The peel briefly
    // separates the underside from the stone.
    const u=limit((time-spin.at)/.39)
    T.heat(p,dt*tempo,-spin.direction*(1-ease(u)),1-.74*Math.sin(u*Math.PI))
    if(u===1)spin=null
    return
   }
   if(drag&&!drag.moved&&time-drag.at>.29)checkBase()
   lift=still?Number(checking):limit(lift+(checking?1:-1)*dt*4.35)
   // Looking under the lip takes the bottom off the stone briefly.
   T.heat(p,dt*tempo*(1-lift*.22),0,1-lift)
  }
  function advance(dt){
   if(prepPhase())showHeat()
   if(time>=nextFire&&fire.flame>.01){
    nextFire=time+1.25
    fx('oven',(p.phase==='fire'||p.phase==='bake'?.94:.32)*fire.flame)
    if(p.phase==='bake'&&!slide)fx('sizzle',.28+.54*limit(Math.max(...p.heat)))
   }
   if(p.phase==='fire'){
    if(fireButton!==F.action(fire))ui()
    if(test){
     test.t+=dt
     test.toast+=dt*Math.pow(Math.max(0,(fire.stone-245)/150),3)*.43
     if(test.toast>1.25&&test.t<2.1)test.scorched=true
     if(test.t>3.7)test=null
    }
   }else if(p.phase==='bake'){
    F.tick(fire,dt*tempo)
    oven(dt)
   }else if(p.phase==='cut'&&rolled&&time-rolled.at>.21){
    rolled=null
    if(p.cuts.length===3)judge()
   }
   if(time>saveAt&&p.phase==='bake'){
    saveAt=time+1.2
    api.save()
   }
   updateText()
  }
  function frame(ms){
   if(stopped)return
   raf=requestAnimationFrame(frame)
   if(document.hidden||!root.isConnected){last=0;return}
   if(!last&&p.phase==='result')syncPhoto()
   if(ms-last<1000/60-1)return
   const dt=last?Math.min(.1,(ms-last)/1000):0
   last=ms;time+=dt
   advance(dt)
   if(p.phase==='bake'||p.phase==='fire')bakeView()
   else topView()
  }
  window.addEventListener('keyup',keyUp)
  window.addEventListener('blur',cancel)
  document.addEventListener('visibilitychange',cancel)
  const ro=new ResizeObserver(resize);ro.observe(root);ro.observe(host)
  resize()
  if(p.phase==='cut'&&p.cuts.length===3)judge()
  ui()
  if(p.phase==='bake'||p.phase==='fire')bakeView()
  else topView()
  raf=requestAnimationFrame(frame)
  return {key,destroy(){
   stopped=true;cancelAnimationFrame(raf);ro.disconnect()
   window.removeEventListener('keyup',keyUp)
   window.removeEventListener('blur',cancel)
   document.removeEventListener('visibilitychange',cancel)
   if(slide?.out)p.phase='cut'
   if(p.phase==='result'&&p.eaten===63)reset()
   api.save()
  }}
 }
})()
