/* The firing book keeps the result of each visit to the kiln. As long as
   a piece is on a shelf its picture is the piece itself, at the same turn. */
window.PotteryBook=(()=>{
 'use strict'
 const forms={mug:'Mug',dog:'Water bowl',vase:'Vase',planter:'Planter',fruit:'Fruit bowl',dripper:'Dripper',pencil:'Pencil cup',studio:'Studio piece'}
 const bodies=['Terracotta','Buff stoneware','Porcelain']
 const enamels=['Celadon','Persimmon','Indigo','Snow','Ash','Plum']
 const firings=['Low fire','High fire','Smoke']
 const racks=p=>[...(p.cups||[]),...(p.home||[])].filter(Boolean)
 const type=c=>c.kind?forms[window.PotteryHome?.slot?.(c)||c.kind]||'Cup':'Cup'
 // Scaled down, the thin outline of the full-size pot breaks into dots.
 // Ink the edge again at the size of the picture.
 function outline(g){
  const {width:w,height:h}=g.canvas
  const image=g.getImageData(0,0,w,h),{data}=image
  const solid=Uint8Array.from({length:w*h},(_,i)=>data[4*i+3]>127?1:0)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x
   if(!solid[i])continue
   if(x&&x<w-1&&y&&y<h-1&&solid[i-1]&&solid[i+1]&&solid[i-w]&&solid[i+w])continue
   data.set([49,20,25,255],4*i)
  }
  g.putImageData(image,0,0)
 }
 function portrait(c){
  const art=window.Ceramics
  const image=document.createElement('canvas')
  image.width=176;image.height=136
  const g=image.getContext('2d')
  const b=art.still(c,.26)
  const drawn=art.place(g,b,88,122,162,117)
  outline(g)
  g.globalCompositeOperation='destination-over'
  // The shadow sits under the foot even on a wide, overhanging lip.
  const r=drawn.footRadius
  for(const [scale,ink] of [[1.62,'#723b1616'],[1.24,'#60291120'],[1.05,'#35131d48']]){
   const rx=Math.min(r*scale,86),ry=Math.min(r*b.box.angle*scale,133-drawn.footY)
   const shift=Math.min(86-rx,r*(scale-1)*.5)
   g.fillStyle=ink
   g.beginPath()
   g.ellipse(drawn.x+shift,drawn.footY+1,rx,ry,0,0,Math.PI*2)
   g.fill()
  }
  return image
 }
 // Retiring a piece must never replace its page with the next tenant of the
 // same shelf slot. Keep a small, fixed portrait instead of a second glaze
 // map, and keep it in the same save as its notes. Safari can export JPEG
 // on a paper ground when transparent WebP encoding is unavailable.
 function retire(c){
  const image=document.createElement('canvas')
  image.width=132;image.height=102
  const g=image.getContext('2d')
  g.drawImage(portrait(c),0,0,image.width,image.height)
  for(const quality of [.78,.64]){
   const transparent=image.toDataURL('image/webp',quality)
   if(!transparent.startsWith('data:image/webp'))break
   if(transparent.length<=6200)return transparent
  }
  // Print JPEG ink onto the page. Pure white lets the paper show through.
  g.globalCompositeOperation='destination-over'
  g.fillStyle='#fff';g.fillRect(0,0,image.width,image.height)
  for(const quality of [.8,.63]){
   const jpg=image.toDataURL('image/jpeg',quality)
   if(jpg.startsWith('data:image/jpeg')&&jpg.length<=6200)return jpg
  }
 }
 function memory(s,e){
  const first=s.discover.journal?.days?.[0]
  if(e.type==='Mug'&&first?.id==='coffeeCup'&&!first.pot&&first.day===e.day&&first.minute===e.minute&&first.room===s.room){
   first.pot=e.id
   return
  }
  const thought=e.notes?.[0]||e.use||'I took my '+e.type.toLowerCase()+' out of the kiln.'
  window.Journal?.remember(s,e.id,thought,{pot:e.id})
 }
 function record(s,c,replaced=false){
  if(!c||c.thrown&&c.stage!=='fired')return null
  const p=s.discover.pottery??={cups:[],pick:-1}
  // Number earlier shelves first, even when the player goes straight from
  // an old save to the workshop without opening the journal in between.
  for(const old of racks(p))if(!old.thrown&&!old.potId&&old!==c)register(s,p,old)
  return register(s,p,c,replaced)
 }
 function register(s,p,c,replaced){
  const book=p.firings??=[]
  let e=c.potId&&book.find(x=>x.id===c.potId)
  if(!e){
   const id='pot-'+(book.length+1)
   const glaze=c.coatNames||(c.thrown?'Bare clay':enamels[c.glaze])
   const title=c.name||[glaze,type(c).toLowerCase()].filter(Boolean).join(' ')
   e={id,type:type(c),title,glaze,firing:c.firing||firings[c.fire]}
   if(c.thrown){
    e.body=bodies[c.body]
    e.notes=[...new Set(c.notes||[])]
    e.use=window.PotteryHome?.profile(c)?.note
    if(c.stamp?.mark&&!(c.stamp.fade>=1)){
     const marks=p.makers??=[]
     if(!marks.includes(c.stamp.mark))marks.push(c.stamp.mark)
     e.seal=marks.indexOf(c.stamp.mark)
     // The mark faces the reader as it did in the player's hand.
     // Pressure and wear belong to this impression, not the shared seal.
     const {depth,fade}=c.stamp
     e.imprint={depth,fade}
    }
    e.day=s.day;e.minute=Math.floor(s.minute)
   }
   c.potId=id
   book.unshift(e)
   // Never assign today's date or a new diary entry to an earlier cup.
   if(c.thrown&&!replaced)memory(s,e)
  }else if(c.name)e.title=c.name
  if(replaced&&!e.print){
   try{e.print=retire(c)}catch{}
   // Keep the actual outline even if a browser blocks local canvas exports.
   if(!e.print&&c.form)e.sketch={form:c.form.map(Math.round),h:c.h}
  }
  return e
 }
 function entries(s){
  const p=s.discover.pottery
  if(!p)return []
  const pieces=new Map()
  for(const c of racks(p)){
   if(!c.potId&&(!c.thrown||c.stage==='fired'))register(s,p,c)
   if(c.potId)pieces.set(c.potId,c)
  }
  return (p.firings||[]).map(e=>({...e,kind:'Pottery',room:'sauna',piece:pieces.get(e.id),
   stamp:e.imprint&&{...e.imprint,mark:p.makers?.[e.seal]}}))
 }
 function paint(g,e){
  const {width:w,height:h}=g.canvas
  function draw(image){
   const scale=Math.min(w/image.width,h/image.height)
   g.drawImage(image,(w-scale*image.width)/2,(h-scale*image.height)/2,scale*image.width,scale*image.height)
  }
  if(e.piece?.form?.length){
   draw(portrait(e.piece))
  }else if(e.print&&/^data:image\/(?:webp|jpeg|png);base64,/.test(e.print)){
   if(e.print.startsWith('data:image/jpeg'))g.canvas.style.mixBlendMode='multiply'
   const image=new Image()
   image.onload=()=>draw(image)
   image.src=e.print
  }else if(e.sketch){
   const {form,h:height=155}=e.sketch
   const scale=Math.min(w/(Math.max(...form)*2.3),h/(height+.54*form[0]))
   g.save();g.translate(w/2,h*.92);g.scale(scale,scale)
   g.beginPath()
   for(const sign of [1,-1])for(let i=0;i<form.length;i++){
    const j=sign===1?i:form.length-1-i
    g.lineTo(sign*form[j],-height*(1-j/(form.length-1)))
   }
   g.fillStyle='#975333';g.fill()
   g.beginPath();g.ellipse(0,-height,form[0],form[0]*.23,0,0,Math.PI*2)
   g.fillStyle='#6b381f';g.fill();g.restore()
  }
 }
 return {record,entries,paint}
})()
