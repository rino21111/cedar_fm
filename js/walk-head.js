/* Cedar FM · Head turn drawings, registered to the neck and ear line.
   Each row goes from front through both right turns to the back. */
window.WalkHead=(()=>{
 'use strict'
 const sheet=new Image()
 const ready=SceneRaster.loadImage(sheet,'turns.png')
 ready.catch(()=>{})
 const player=[
  [20,12,357,366,55,56,-28,-58],
  [401,12,362,364,56,56,-28,-57],
  [776,9,366,363,56,56,-29,-58],
  [1162,13,352,355,55,55,-28,-57],
  [1542,19,354,362,54,55,-27,-58]
 ]
 const pup=[
  [8,458,386,305,41,33],
  [401,446,359,329,39,34],
  [782,457,362,322,40,34],
  [1160,455,352,322,39,34],
  [1525,458,388,312,41,33]
 ]
 const angle=view=>view.x?2-view.y:view.y<0?4:0
 function tile(row,i){
  const cell=row[i]
  return cell.art??=SceneRaster.prepare(sheet,cell[4],cell[5],cell.slice(0,4),true)
 }
 // At native resolution a highlight can fall between two pixels.
 // Register the catchlights and the resting blink to each eye line.
 const eyes=[
  [[-11,-27,8],[4,-27,8]],
  [[0,-26,7],[13,-26,5]],
  [[9,-27,5]]
 ]
 function person(g,view,blink){
  const i=angle(view),art=tile(player,i)
  g.drawImage(art,player[i][6],player[i][7])
  if(!eyes[i])return
  for(const [x,y,w] of eyes[i]){
   if(blink){
    g.fillStyle='#f8b67f';g.fillRect(x,y,w,7)
    g.fillStyle='#e99662';g.fillRect(x+1,y+1,w-2,1)
    g.fillStyle='#562822'
    g.fillRect(x,y+3,1,1);g.fillRect(x+1,y+4,w-2,1);g.fillRect(x+w-1,y+3,1,1)
   }else{
    g.fillStyle='#fff4ce'
    g.fillRect(x+(i===0&&x>0?3:w-3),y+2,1,1)
   }
  }
 }
 const glints=[[[-5,-2],[5,-2]],[[1,-2],[10,-4]],[[7,-3]]]
 // Lower bounds of the ears in each drawing. The inner edges overlap
 // the cheek by two pixels. Pin the top row and let the ends follow
 // the head without leaving a second copy at the resting position.
 const tips=[
  [4,[-21,-9],[8,20]], [4,[-20,-3]], [4,[-14,4]],
  [4,[-6,12]], [4,[-21,-8],[7,20]]
 ]
 function dog(g,view,ear=0){
  const i=angle(view),art=tile(pup,i)
  const l=-Math.round(art.width/2),t=-Math.round(art.height/2)
  g.save()
  if(ear){
   const [y,...ears]=tips[i],h=art.height+t-y
   g.drawImage(art,0,0,art.width,y-t,l,t,art.width,y-t)
   function tuft(a,b,shear=0){
    if(b<=a)return
    g.save()
    g.transform(1,0,shear,1,-shear*y,0)
    g.drawImage(art,a-l,y-t,b-a,h,a,y,b-a,h)
    g.restore()
   }
   let edge=l
   for(const [a,b] of ears){
    tuft(edge,a+2)
    edge=b-2
   }
   tuft(edge,l+art.width)
   for(const [a,b] of ears)tuft(a,b,ear*(a>0?1:-1))
  }else g.drawImage(art,l,t)
  if(i===3){
   g.fillStyle='#381c1c';g.fillRect(15,1,2,2);g.fillRect(16,2,2,2)
   g.fillStyle='#ec955e';g.fillRect(15,1,1,1)
  }
  if(glints[i]){
   g.fillStyle='#fff5d6'
   for(const [x,y] of glints[i])g.fillRect(x,y,1,1)
  }
  g.restore()
 }
 return {ready,dog,person}
})()
