/* Each opening is twelve units square. Only settled positions belong in
   the save. The hand and its shadow work on a fresh copy of the shelf. */
window.BoxPacking=(()=>{
 'use strict'
 const size=12
 const inside=(cell,count)=>Number.isInteger(cell)&&cell>=0&&cell<count
 const off=(id,turned=false)=>({id,cell:-1,x:0,y:0,turned})

 // Track the top of each column. A lid can span two shorter boxes, but
 // needs contact under at least half its width and support on both sides
 // of its centre. A box propped up on one corner would tip over.
 function drop(tops,game,cell,x,turned){
  const w=turned?game.h:game.w,h=turned?game.w:game.h
  if(!Number.isInteger(x)||x<0||x+w>size)return null
  let floor=size
  for(let i=x;i<x+w;i++)floor=Math.min(floor,tops[i])
  if(floor<h)return null
  let left=size,right=0,n=0
  for(let i=x;i<x+w;i++)if(tops[i]===floor){
   left=Math.min(left,i);right=i+1;n++
  }
  if(n*2<w||left>=x+w/2||right<=x+w/2)return null
  return {id:game.id,cell,x,y:floor-h,turned}
 }
 function nearest(tops,game,cell,x,turned){
  let best=null
  const w=turned?game.h:game.w
  for(let i=0;i<=size-w;i++){
   if(best&&Math.abs(i-x)>=Math.abs(best.x-x))continue
   const box=drop(tops,game,cell,i,turned)
   if(box)best=box
  }
  return best
 }

 function arrange(rows,games,count,move){
  const catalog=new Map(games.map(game=>[game.id,game]))
  const tops=Array.from({length:count},()=>Array(size).fill(size))
  const placed=new Map()
  function put(box){
   if(box.cell>=0){
    const game=catalog.get(box.id)
    tops[box.cell].fill(box.y,box.x,box.x+(box.turned?game.h:game.w))
   }
   placed.set(box.id,box)
  }

  // Rebuild from the bottom up. Everything over a lifted box can fall
  // straight down, but no other stack should slide to make room for it.
  const saved=Array.isArray(rows)?rows.filter(b=>b&&catalog.has(b.id)&&b.id!==move?.id):[]
  for(const b of saved.sort((a,b)=>(Number(b.y)||0)-(Number(a.y)||0))){
   if(placed.has(b.id))continue
   const turned=b.turned===true
   if(b.cell===-1){put(off(b.id,turned));continue}
   if(!inside(b.cell,count))continue
   const box=drop(tops[b.cell],catalog.get(b.id),b.cell,b.x,turned)
   if(box)put(box)
   else if(move)return null
  }
  if(move){
   const {id,cell,x,turned}=move,game=catalog.get(id)
   if(!game)return null
   if(cell===-1)put(off(id,turned))
   else{
    if(!inside(cell,count)||!Number.isFinite(x))return null
    const box=nearest(tops[cell],game,cell,x,turned)
    if(!box)return null
    put(box)
   }
  }

  // Existing positions take precedence over new discoveries, even when
  // the catalogue order changes. Never lose a box if the shelf is full.
  for(const [id,game] of catalog){
   if(placed.has(id))continue
   let box
   if(!game.waiting)for(let cell=0;cell<count&&!box;cell++){
    box=nearest(tops[cell],game,cell,0,false)||nearest(tops[cell],game,cell,0,true)
   }
   put(box||off(id))
  }
  return Array.from(catalog.keys(),id=>placed.get(id))
 }
 function read(s,games,count){
  return arrange(s.discover?.gameShelf,games,count)
 }
 function preview(layout,games,count,id,cell,x,turned){
  return arrange(layout,games,count,{id,cell,x,turned:!!turned})
 }
 function save(s,layout){
  const d=s.discover??={}
  d.gameShelf=layout.map(({id,cell,x,y,turned})=>({id,cell,x,y,turned}))
 }
 return {read,preview,save}
})()
