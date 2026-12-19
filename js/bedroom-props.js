/* Inventory on the bedroom study, in the painting's native coordinates.
   Reuse the adjacent boards, cloth and book spines beneath each pickup. */
window.bedroomProps=(g,art,d,jacket)=>{
 'use strict'
 const copy=(x,y,w,h,u,v,dw=w,dh=h)=>g.drawImage(art,x,y,w,h,u,v,dw,dh)
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 g.save()
 g.imageSmoothingEnabled=false

 // The game draws the duck separately, even when it's still on the rug.
 copy(883,575,71,45,810,575)
 if(d.binoculars){
  // Keep the stripe of window light running diagonally across the boards.
  copy(248,659,68,13,224,681,68,15)
  copy(309,695,131,66,214,695,225)
  // The strap runs over a pair of books. Continue their covers down to the shelf.
  copy(299,761,24,5,258,761,36)
  copy(333,766,13,67,260,766,18)
  copy(346,766,16,67,278,766)
 }
 if(d.recorder){
  // Clear the headband above the rim. Complete the mirror stand by
  // reflecting its unobstructed left foot across the glass.
  copy(1284,582,72,15,1284,603)
  copy(1269,617,10,9,1279,617,81)
  copy(1120,626,25,19,1279,626,84)
  copy(1131,645,10,44,1203,645,159)
  copy(1353,671,8,17,1362,642,6,30)
  g.save()
  g.translate(2425,0);g.scale(-1,1)
  copy(1145,623,69,25,1145,623)
  g.restore()
  copy(1199,641,4,9,1201,641,28)
  fill(1203,648,53,3,'#84250c36')
  const wood=g.createLinearGradient(1203,0,1362,0)
  wood.addColorStop(0,'#da581c18');wood.addColorStop(.48,'#ffce5d17');wood.addColorStop(1,'#cf401e19')
  fill(1203,650,159,39,wood)
  for(let i=0;i<64;i++)fill(1203+(i*61+i*i*3)%147,653+i*13%35,2+i*7%12,1,i%3?'#7723170c':'#ffedb629')
 }
 if(jacket){
  // Preserve the hook, frame and backpack. Continue the boards behind
  // the rack, then reveal the far sleeve of the cream shirt.
  g.save()
  g.clip(new Path2D('M1506 679L1518 583L1536 546L1553 540L1562 535H1575L1584 540L1605 540L1611 560L1614 683H1609V713H1526V686Z'))
  copy(1400,531,17,18,1506,531,108)
  copy(1491,729,24,45,1506,549,108,164)
  for(const x of [1528,1562,1597]){
   fill(x,549,2,164,'#210d2061');fill(x+2,549,1,164,'#dc82522e')
  }
  const shade=g.createLinearGradient(0,548,0,716)
  shade.addColorStop(0,'#28112758');shade.addColorStop(1,'#27172800')
  fill(1506,549,108,165,shade)
  const hanger=new Path2D('M1532 565L1559 546L1564 537H1572L1577 546L1603 565V568H1532Z')
  g.lineJoin='round'
  for(const [color,width] of [['#201125',6],['#bd5e27',3],['#ffc367',1]]){
   g.lineWidth=width;g.strokeStyle=color;g.stroke(hanger)
  }
  g.translate(3047,0);g.scale(-1,1)
  g.clip(new Path2D('M1527 545L1527 700L1496 705V673L1476 668L1487 579L1505 551L1516 546Z'))
  copy(1473,545,55,161,1473,545)
  g.restore()
  // Placket and the folds under the two sleeves.
  g.save()
  g.clip(new Path2D('M1519 571H1527L1536 594L1538 680L1541 702L1526 701L1515 704L1506 704L1508 620Z'))
  copy(1506,575,2,125,1506,571,35,134)
  g.fillStyle='#fee1c491'
  g.fill(new Path2D('M1518 580L1522 592L1518 703H1510L1514 661Z'))
  g.fillStyle='#54264d4d'
  g.fill(new Path2D('M1531 583L1539 597L1543 704H1534L1535 639Z'))
  fill(1523,576,2,127,'#50223570')
  for(let y=587;y<697;y+=18)fill(1520,y,2,2,'#543047')
  g.restore()
 }
 g.restore()
}
