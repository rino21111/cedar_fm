/* The deck art is registered in source pixels. Repair the open rail behind
   the furniture before placing its two silhouettes at the room's scale. */
(() => {
 'use strict'
 const X = 1671 / 960, Y = 941 / 540

 function path(g, points) {
  g.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i+1])
  g.closePath()
 }

 // Feather the plank joins while keeping the grain and the joints horizontal.
 function planks(g, img, source, dest, left, right, bottom) {
  const [x,y,w,h]=dest
  const strip=document.createElement('canvas')
  strip.width=w;strip.height=h
  const c=strip.getContext('2d')
  c.translate(w,0);c.scale(-1,1)
  c.drawImage(img,...source,0,0,w,h)
  c.resetTransform()
  c.globalCompositeOperation='destination-in'
  const edge=c.createLinearGradient(0,0,w,0)
  if(left)edge.addColorStop(0,'transparent')
  edge.addColorStop(left/w,'black')
  edge.addColorStop(1-right/w,'black')
  if(right)edge.addColorStop(1,'transparent')
  c.fillStyle=edge;c.fillRect(0,0,w,h)
  if(bottom){
   const down=c.createLinearGradient(0,h-bottom,0,h)
   down.addColorStop(0,'black');down.addColorStop(1,'transparent')
   c.fillStyle=down;c.fillRect(0,0,w,h)
  }
  g.drawImage(strip,x,y)
 }

 function repair(g, img) {
  g.save()
  // The planting to the left and the top cap of the rail stay untouched.
  g.beginPath()
  path(g, [181,361,343,361,343,401,354,401,354,420,402,420,402,423,443,423,
   443,445,465,449,465,539,275,539,275,557,188,557,188,537,164,537,
   174,485,178,442,192,432,180,396])
  g.clip()

  // Rails at this depth are level. Draw one clear bay from the same plate,
  // extending the neighboring post through the gaps.
  g.drawImage(img,379,360,171,62,174,360,178,62)
  g.drawImage(img,460,416,90,73,170,416,90,73)
  g.drawImage(img,461,416,90,73,260,416,92,73)
  g.drawImage(img,555,413,25,77,352,409,25,81)
  g.save();g.translate(922,0);g.scale(-1,1)
  g.drawImage(img,461,418,84,71,461,418,84,71)
  g.restore()

  // Replace the old legs with floorboards in the shadow of the bench.
  g.drawImage(img,149,489,20,35,154,489,311,35)
  planks(g,img,[149,524,20,13],[154,524,311,13],0,0,13)
  planks(g,img,[250,513,70,25],[192,513,188,25],22,24,2)
  planks(g,img,[254,535,57,22],[198,535,74,22],24,21,6)
  planks(g,img,[465,489,96,50],[328,489,137,50],122,0,16)

  // The posts and foliage at this end of the deck are under the eaves.
  const dim=g.createLinearGradient(178,0,465,0)
  dim.addColorStop(0,'#11091a25');dim.addColorStop(.46,'#150b1644')
  dim.addColorStop(1,'#1b0e1800')
  g.fillStyle=dim;g.fillRect(160,360,306,129)
  g.restore()
 }

 // Shadows are drawn in room coordinates, so the feet remain planted.
 function shade(g,x,y,w,h,col) {
  g.beginPath();g.ellipse(x*X,y*Y,w*X,h*Y,0,0,Math.PI*2)
  g.fillStyle=col;g.fill()
 }
 // Keep the seat and top rail on their original vanishing lines. Most
 // of the extra width belongs to the two cushions and the boards under
 // them. The blanket and the front posts retain the same timber gauge.
 function bench(g,img) {
  const tile=document.createElement('canvas')
  tile.width=232;tile.height=191
  const c=tile.getContext('2d')
  c.translate(-169,-362)
  c.beginPath()
  path(c, [
   184,393,189,386,208,372,219,368,229,367,241,370,261,382,264,386,
   274,376,286,368,296,364,310,366,326,373,337,382,339,410,
   350,407,352,411,350,420,352,426,399,434,399,440,391,442,390,453,
   387,466,387,524,376,526,371,524,371,494,342,498,337,507,325,505,
   326,501,244,514,244,547,232,550,225,546,225,495,218,497,220,526,
   204,528,203,531,189,529,187,524,170,517,176,488,178,451,182,442,
   196,437,189,416])
  // Leave the space between the far arm and the cushion open. The rail
  // and valley remain visible through that opening as the camera pans.
  path(c,[351,436,371,441,371,459,365,458,353,456,350,452])
  c.clip('evenodd')
  c.drawImage(img,0,0)

  // Daylight travels left across the deck. At night the nearby post
  // lamp catches the opposite side of both uprights. Keep the contact
  // shadow directly below each foot in either direction.
  const night=img.key==='deck-night'
  const pigment=night?'#0c0921':'#21101f'
  g.save();g.scale(X,Y)
  function pool(x,y,w,h,opacity){
   g.save()
   g.translate(x,y);g.transform(w,-.078*w,0,h,0,0)
   const fade=g.createRadialGradient(0,0,.18,0,0,1)
   fade.addColorStop(0,pigment);fade.addColorStop(1,pigment+'00')
   g.globalAlpha=opacity;g.fillStyle=fade;g.fillRect(-1,-1,2,2)
   g.restore()
  }
  pool(153,300,88,17,.55)
  pool(132,302,56,10,.32)
  for(const [x,y,w,depth] of [[114,309.8,6.6,1],[212,299.4,5,.72],[96,301,5,.51]]){
   const dx=(night?23:-25)*depth,dy=9*depth
   const shade=g.createLinearGradient(x,y,x+dx,y+dy)
   shade.addColorStop(0,pigment+'90');shade.addColorStop(1,pigment+'00')
   g.beginPath();path(g,[x-w,y-1,x+w,y-1,x+dx+w,y+dy,x+dx-w,y+dy])
   g.fillStyle=shade;g.fill()
   pool(x,y,w*2.1,3.6,.67)
   pool(x,y,w*1.4,1.75,.85)
  }
  g.restore()
  // Splice on vertical leg seams and just below the cushion. Pixel
  // boundaries are shared by adjacent bands to avoid a hairline seam.
  const cuts=[[169,82],[225,108],[371,208],[401,223]]
  const row=Math.round(282*Y)
  for(let i=1;i<cuts.length;i++){
   const [u,x]=cuts[i-1],[v,y]=cuts[i]
   const a=Math.round(x*X),b=Math.round(y*X)
   g.drawImage(tile,u-169,0,v-u,120,a,Math.round(218*Y),b-a,row-Math.round(218*Y))
   g.drawImage(tile,u-169,120,v-u,71,a,row,b-a,Math.round(311*Y)-row)
  }
 }

 function table(g,img,occupied) {
  g.save();g.translate(Math.round(16*X),0)
  shade(g,222,303,19,5,'#1a0f2080')
  shade(g,220,307,5,1.5,'#170d1a88')
  g.save()
  g.scale(X,Y);g.translate(209,271);g.scale(.48,.48);g.translate(-390,-445)
  g.beginPath()
  path(g,[390,448,415,443,430,445,455,451,460,453,460,461,453,463,453,515,
   443,517,440,515,440,505,419,509,419,521,411,523,405,520,405,506,
   396,502,396,510,389,509,389,459,388,458])
  path(g,[396,470,405,473,405,496,396,492])
  path(g,[419,475,423,474,423,495,419,497])
  path(g,[430,473,440,471,440,494,430,490])
  g.clip('evenodd')
  g.drawImage(img,0,0)
  if(!occupied){
   // Extend the clear end of the top across the saucer footprint.
   g.beginPath()
   path(g,[388,448,418,442,459,453,410,460,389,454]);g.clip()
   g.drawImage(img,433,449,12,6,387,442,74,19)
   g.fillStyle='#6f1e1140';g.fillRect(387,442,18,20)
   g.fillStyle='#ffd4748c'
   pathLine(g,[390,449,418,444,457,453,447,452,417,446])
   pathLine(g,[399,457,437,447,438,448,402,458])
  }
  g.restore()
  if(occupied) {
   g.save()
   g.scale(X,Y);g.translate(209,271);g.scale(.48,.48);g.translate(-390,-445)
   g.beginPath()
   path(g,[403,448,408,446,408,428,412,425,425,425,430,428,430,432,435,431,
    438,434,436,441,428,446,434,449,432,453,423,456,410,455,403,453])
   path(g,[430,435,434,434,435,437,433,441,429,443])
   g.clip('evenodd');g.drawImage(img,0,0);g.restore()
  }
  g.restore()
 }
 function pathLine(g,pts){g.beginPath();path(g,pts);g.fill()}

 window.DeckSeat={repair,bench,table}
})()
