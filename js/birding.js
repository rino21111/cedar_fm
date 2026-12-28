/* Cedar FM · A pocket field guide. The journal keeps a pose, branch and light
   reading, so a whole album can be restored without storing image data. */
(()=>{
 'use strict'
 const {round,floor,PI,sin,cos,max,min,abs,hypot}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const ease=t=>t*t*(3-2*t)
 const birds=[
  ['jay','Steller’s jay',1.07,'Listen for a raspy call above the lake.','A blue flash under the cedars. The crest lifts just before the call.','19223d 253359 32558c 316ebf 4098d6 7eceec 112039 263954 3873b8 275499'],
  ['chickadee','Black-capped chickadee',.74,'Watch the thin tips of the lower branches.','It holds a single seed under one foot, tapping until the shell gives way.','28232c 413e46 6a737f 929ba0 c4cbc9 fff4cd 1a1a25 30303b e8bc83 ffe9bd'],
  ['robin','American robin',.92,'A clear, rising song from the sunlit boughs.','It goes still to look for a worm, with its head tipped to one side.','342532 473940 5d5250 80675b b69478 ead8b9 292731 4a4141 ae4224 f98132'],
  ['flicker','Northern flicker',1.07,'Listen for a long, rolling call near old wood.','A black crescent on the chest. In flight, the red underwings catch the sun.','35232c 563737 955b3a b28055 d7a776 ffe9bb 766461 b39c7c c29267 f6d89d'],
  ['kingfisher','Belted kingfisher',1.03,'Try a low branch that hangs over water.','It watches the same patch of water for minutes, then dives headfirst.','1a2634 20374e 365972 527e90 84b0ba e5f4df 2a4d64 608699 e5d4ad fff8d5'],
  ['owl','Great horned owl',1.21,'Come back near dusk for a low, soft hoot.','Two bright eyes in the blue hour. Those little tufts are feathers, not ears.','2f1e28 52332f 774732 a56a3d d6964b ffdc8b 66412e b87441 ba8250 f9ce87'],
  ['swallow','Barn swallow',.81,'Look where the wires dip.','A rust-red throat, then a flash of blue. Even a tight turn leaves those two tail streamers trailing.','142036 192747 213a65 2b568a 5488ac fce2bf 10203a 22446a db9964 ffe1a4'],
  ['egret','Great egret',1.31,'Watch for a white reflection in the shallows.','The neck folds like a spring. For a moment the reflection and the bird seem to touch bills.','3b3441 486278 819ca9 acc4c9 dceddf fffae6 e78122 ffc445 d7dfcc fffbe6'],
  ['loon','Common loon',1.22,'An echo carries all the way across the water.','Its eyes go under first. I lost sight of it in one ring of ripples and found it in another.','0f1c2d 142439 23354b 374a5e 8baab3 f8f5ce 102530 1d5355 c6ddd4 fff5d3'],
  ['dipper','American dipper',.89,'Listen through the sound of falling water.','Almost the color of the wet stone it bobs on. It can walk along the bottom of a stream.','212438 303542 414a54 546474 7b9197 c6cabb 494545 685751 495060 5f6a79'],
  ['nuthatch','Red-breasted nuthatch',.79,'Check the trunk as well as the branches.','Down the trunk headfirst, pausing at every crack in the bark. A little black stripe runs right through its eye.','182539 2b3645 425266 607492 96aeb4 fcf2cf 1b2029 2e3440 c76c3b f2ae67'],
  ['osprey','Osprey',1.24,'Watch the high branches over open water.','It turns a fish headfirst for the flight back. The dark marks on the bent wings look like wrists.','201b25 342e35 4f413d 6d5240 ac8260 fff0c1 302833 493937 e3d2b4 fff9dc'],
  ['hummingbird','Rufous hummingbird',.7,'Look for red flowers.','The orange throat goes dark as it turns. For an instant it hangs so still that only the wings are moving.','302232 56323c 87503a be703d f8a259 fcdf99 693322 b35927 ee994d fff3cd'],
  ['eagle','Golden eagle',1.26,'Watch for long, level wings.','The wind lifts it over the pass. When it banks, the feathers on the back of its neck turn to gold.','231c29 37232a 4b2d2c 684032 98603f d99451 432724 af6c3a 58352d 875137'],
  ['ptarmigan','White-tailed ptarmigan',.94,'Listen for a low cluck among the rocks.','I mistook it for a stone until it lowered its head to feed. Even its feet are feathered.','332633 5a3c39 83543f ad7650 dfa467 f6d091 ad7650 e93a21 dee2dc fffef1'],
  ['nutcracker','Clark’s nutcracker',1.03,'Listen for a rough call high in the pines.','A flash of white at the edge of the tail. It can hide thousands of pine seeds and find them again under snow.','1c2030 303346 56596f 93949d bbbdba fff3d5 868692 cccdc8 bfc4c8 f6ebd9'],
  ['rosyfinch','Gray-crowned rosy-finch',.81,'Watch where the snow meets bare stone.','The pink on the wings is easier to see against snow. It picks up tiny seeds that the wind carries over the ridge.','2b1b2a 4c2729 754438 925b45 c68d6c f6c999 535265 c9c3ba c15662 f99293'],
  ['raven','Common raven',1.21,'Listen for a deep croak that carries a long way.','A wedge at the end of the tail and a shaggy throat. I watched one roll over in the wind just for the fun of it.','100f1f 17182b 25253d 323556 4f5d7e 8ca7be 22263c 5e6581 262036 373555'],
  ['harlequin','Harlequin duck',1.08,'Follow the white water downstream.','Chestnut sides and little white crescents. It slips under the current and walks along the bottom of the stream.','131829 222338 263454 3d5576 527799 85aaca b7cede fffbe6 a1432d d56733'],
  ['bufflehead','Bufflehead',.99,'A small white patch vanishes beneath the surface.','A puff of white on the back of the head. In the right light the dark cheek turns green and violet.','131829 222338 263454 3d5576 527799 85aaca 1f5259 452c59 b7cede fffbe6'],
  ['tanager','Western tanager',.88,'Scan the sunny side of the canopy.','A burning red face above a bright yellow breast. It gets the red pigment from insects it eats.','211d2d 343242 535062 c48a20 fcd939 fff99c b73821 f65623 eeba2a ffe859'],
  ['bluebird','Mountain bluebird',.86,'Check the open ground beyond the trees.','The blue of the sky all the way down its back. Sometimes it hangs in the air over the grass before dropping on a beetle.','14213f 243769 315caf 287def 51baff a2e5ff 2554a6 429bfc 7ac9f0 e5f2ec'],
  ['pileated','Pileated woodpecker',1.08,'Follow the drum that slows down at the end.','It braces its tail against the bark with every blow. Look for big rectangular holes and a pile of fresh chips.','171625 252236 363449 555669 a8afbc fff3d4 a9132d f52b28 363449 252236']
 ].map(([id,name,scale,clue,note,colors])=>({id,name,scale,clue,note,p:colors.split(' ').map(c=>'#'+c)}))
 function surface(w,h){
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const c=tile.getContext('2d')
  c.imageSmoothingEnabled=false
  return c
 }
 // Author silhouettes on a small grid. Straight runs and stepped outlines
 // keep the feather edges clean when the same cel is enlarged for the book.
 function pen(c){
  const box=(ink,x,y,w=1,h=1)=>{
   c.fillStyle=ink;c.fillRect(round(x),round(y),w,h)
  }
  function line(ink,x,y,u,v,w=1){
   const n=max(abs(u-x),abs(v-y),1)
   for(let i=0;i<=n;i++)box(ink,x+(u-x)*i/n,y+(v-y)*i/n,w,w)
  }
  function oval(ink,x,y,w,h){
   for(let j=-h;j<=h;j++){
    const r=round(w*Math.sqrt(1-j*j/(h*h+.28)))
    box(ink,x-r,y+j,r*2+1)
   }
  }
  function patch(ink,...coords){
   const ys=coords.filter((_,i)=>i%2),bottom=max(...ys)
   for(let y=min(...ys);y<bottom;y++){
    const xx=[]
    for(let i=0;i<coords.length;i+=2){
     let j=(i+2)%coords.length
     const a=coords[i+1],b=coords[j+1]
     if((a>y)!==(b>y))xx.push(round(coords[i]+(y-a)*(coords[j]-coords[i])/(b-a)))
    }
    xx.sort((a,b)=>a-b)
    for(let i=1;i<xx.length;i+=2)box(ink,xx[i-1],y,xx[i]-xx[i-1]+1)
   }
  }
  return {box,line,oval,patch}
 }
 const cache=new Map()
 function plumage(id,{pose='rest',blink=false,flap=0}={}){
  const key=[id,pose,blink,flap].join('/')
  if(cache.has(key))return cache.get(key)
  const g=surface(128,108)
  g.translate(64,84)
  const {box:b,line:l,oval:o,patch:p}=pen(g)
  const [ink,dark,wing,back,light,rim,cap,crown,belly,bib]=birds[id].p
  const jay=id===0,chick=id===1,robin=id===2,pecker=id===3,blue=id===4,owl=id===5
  const swallow=id===6,dipper=id===9,nuthatch=id===10,raptor=id===11
  const song=pose==='song',flight=pose==='flight',dip=pose==='dip'
  const white='#fff9dc',shadow='#171826',wine='#842d27'
  const eye=(x,y,r=2)=>{
   if(blink){b(ink,x-r,y,r*2+1,1);return}
   o(shadow,x,y,r,r);b('#030d1c',x-1,y-1,3,3)
   b('#faf6d6',x,y-1)
  }
  function minnow(x,y){
   p('#2e5973',x-1,y-5,x+2,y-10,x+3,y-4,x+7,y+2,x+6,y+7,x+4,y+6,x,y)
   l('#74c4d4',x+2,y-2,x+5,y+4,2);l('#fcffdf',x+2,y,x+4,y+4)
   b(ink,x+6,y+5);b('#f9e78e',x+2,y-4,2,1)
  }
  // Long-necked water birds need quite different silhouettes. The feet
  // meet the waterline, so the reflection can be cut at that exact pixel.
  if(id>=20)Songster({id,b,l,o,p,eye,pose,flap,blink})
  else if(id>=18)WaterBird({id,b,l,o,p,eye,pose,flap,blink})
  else if(id>=15||id===11&&flight)HighBird({id,b,l,o,p,eye,pose,flap,blink})
  else if(id===13)GoldenEagle({b,l,o,p,pose,flap,blink})
  else if(id===14)Ptarmigan({b,l,o,p,eye,pose,blink})
  else if(id===7){
   const hunt=pose==='strike',fly=flight,stretch=pose==='catch'
   if(fly){
    for(let j=0;j<2;j++)l(ink,-11,-19,-54,-12-j*4,2)
    p(back,2,-24,-13,-51,-33,-72,-29,-47,-16,-25)
   }else for(const x of [-6,4]){
    l(ink,x-1,-29,x-4,-15,2);l(ink,x-4,-15,x+1,0,2)
    l(wing,x-2,-19,x-3,-14);l(wing,x-3,-12,x+1,-1)
   }
   const d=fly?9:hunt?5:0
   g.save();g.translate(0,d)
   p(back,-30,-22,-12,-36,5,-42,17,-37,10,-26,-8,-21)
   o(back,-2,-31,18,10);o(light,1,-33,17,10);o(rim,8,-36,10,8)
   if(!fly){
    p(light,-29,-25,-11,-42,5,-43,8,-32,-5,-27)
    p(rim,-22,-28,-5,-42,5,-43,3,-36)
    for(let j=0;j<5;j++){
     l(back,-18+j,-26+j,-7+j*2,-29+j)
     l(rim,-26+j*2,-25+j,-12+j*2,-29+j)
    }
    l(rim,-16,-29,-27,-16);l(light,-14,-26,-24,-15)
   }
   // Three successive curves of the S neck. At the strike the bill and
   // neck straighten and meet the water in front of the toes.
   let path=hunt?[[10,-34],[20,-37],[28,-30],[32,-18]]:fly?[[10,-34],[19,-34],[18,-40],[27,-40]]:dip?[[10,-32],[20,-39],[18,-54],[27,-54]]:stretch?[[9,-34],[17,-45],[11,-64],[19,-74]]:[[9,-34],[17,-43],[10,-59],[18,-66]]
   for(let j=0;j<3;j++){
    const [a,b0]=path[j],[u,v]=path[j+1],n=2+max(abs(a-u),abs(v-b0))
    for(let k=0;k<=n;k++){
     const x=a+(u-a)*k/n,y=b0+(v-b0)*k/n,r=round(5.4-.95*(j+k/n))
     o(light,x,y,r,r);o(rim,x+1,y,r-1,r-1)
    }
   }
   const [u,v]=path[3]
   g.translate(u,v)
   o(light,2,0,7,5);o(rim,3,-1,7,4)
   p(back,-5,0,0,3,6,1,3,4,-4,3)
   if(hunt){
    p(crown,3,3,9,-1,14,16)
    l(cap,4,4,14,16)
   }else{
    const tip=stretch?-5:song?-7:1
    p(cap,6,-1,29,tip,7,3);p(crown,7,-1,28,tip,8,1)
    l('#fff19d',9,-1,22,tip-1)
    if(song)l(cap,7,2,28,0)
    if(stretch)minnow(19,tip)
   }
   o('#98a849',7,0,3,1);o('#ffda52',5,-1,2,2);eye(5,-1,1)
   g.restore()
  }else if(id===8){
   const hunt=pose==='strike'
   p(dark,-36,-17,-10,-19,23,-17,30,-2,11,0,-23,-1)
   o(back,0,-10,28,9);o(dark,-2,-10,26,8)
   p(ink,-30,-8,-21,-16,-4,-19,17,-16,25,-7,-1,-4)
   p(belly,-23,-4,13,-7,27,-15,32,-6,26,-1,-15,0)
   p(bib,17,-7,24,-19,31,-12,30,-4)
   for(let j=0;j<3;j++)for(let k=0;k<7-j;k++){
    const x=-22+j*5+5*k,y=-8-j*3-round(3*sin(k*.49))
    b(j?rim:light,x,y,k===0?2:3,j?2:1)
   }
   g.save();g.translate(21,-13)
   if(hunt){g.translate(4,6);g.rotate(1.02)}
   else if(dip){g.translate(4,3);g.rotate(.63)}
   else if(song)g.rotate(-.35)
   p(cap,-10,-3,-4,-17,9,-17,7,4,-3,10)
   o(ink,4,-17,11,9);o(cap,4,-18,10,8)
   l(crown,-5,-18,-2,-22,2);l(back,-1,-24,7,-24)
   p(crown,-4,-15,9,-14,4,-11,-4,-10)
   for(let j=0;j<5;j++)l(rim,-5+j*2,-11,-6+j*2,-7)
   l(bib,4,-7,8,-9)
   o('#b12b20',9,-18,2,2);b('#f99558',9,-19);b(ink,9,-18)
   const tip=song?-22:-17
   p(ink,12,-19,30,tip,12,-14)
   l(light,14,-19,27,tip)
   if(song)l(ink,12,-14,28,-16,2)
   if(pose==='catch')minnow(21,-17)
   g.restore()
  }else if(id===12){
   g.save()
   if(dip)g.translate(0,5)
   // Rufous tail with a single pale tip. Rapid strokes drawn as a pair
   // of translucent trailing feathers and a dark, narrow leading edge.
   p(dark,-14,-18,-32,dip?-13:1,-28,3,-5,-11)
   p(light,-16,-15,-27,dip?-14:-2,-21,-5,-6,-15)
   l(rim,-28,dip?-12:0,-25,dip?-12:1)
   o(back,0,-22,14,10);o(belly,1,-21,11,10);o(bib,6,-24,8,8)
   p(back,-17,-15,-10,-28,3,-34,6,-20,-11,-13)
   const h=[-57,-48,-25,-14,-26,-45][flap]
   const k=[-18,-31,-44,-40,-39,-33][flap]
   p('#54334588',-2,-24,k-4,h+7,k-2,h,-8,-28)
   p('#423442',-1,-24,k+4,h-4,k,h,-16,-20)
   for(let j=0;j<4;j++)l(j===0?'#788687':wing,-4-j*3,-25+j,k+j,h+j)
   p('#739154',-8,-25,-2,-33,3,-31,1,-25)
   l('#c9cf7e',-6,-29,-3,-31)
   o(crown,8,-33,9,8);o(back,8,-35,8,6)
   l(light,2,-39,10,-41,2);l('#ffbd65',10,-40,14,-38)
   p('#932125',4,-30,16,-32,11,-22,6,-21,3,-24)
   for(let j=0;j<4;j++){
    l(dip?'#cc4223':'#ff6621',5+j,-29+j,13-j,-31+j*2)
    b('#ffa718',6+j,-29+j)
   }
   l(bib,4,-32,7,-32);eye(12,-35)
   l(shadow,16,-34,40,dip?-27:-35,2)
   b('#f1bb99',17,-34,4,1)
   g.restore()
  }else{
  // Dark far wing and legs. Each set of toes curls over the perch.
  if(flight){
   p(dark,3,-27,18,-51,33,-63+flap*10,22,-31,4,-20)
  }else for(const x of [-6,5]){
   l(ink,x-3,-12,x,-2,2);l('#af7251',x-2,-8,x+1,-3)
   l(ink,x-2,-1,x+4,-2,2);l(dark,x+4,-2,x+5,1)
   l(owl?rim:'#df9d60',x-2,-2,x+3,-2)
   if(owl){b('#e7ad52',x-2,-4,6,2);b('#f7c06e',x-2,-2,2,3)}
  }
  if(owl){
   p(dark,-13,-15,-13,8,-7,9,-4,0,3,-12)
   b(wing,-13,3,5,3)
   o(wing,0,-23,16,21);o(belly,1,-20,13,15);o(bib,2,-20,10,13)
   for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const x=j*4+(i%2)*2,y=-24+i*4+abs(j)
    l(wing,x-2,y,x,y+1);l(wing,x,y+1,x+1,y)
   }
   for(const s of [-1,1]){
    g.save();g.scale(s,1)
    p(dark,9,-32,16,-32,19,-19,17,-6,15,-3,11,-23)
    p(wing,11,-30,15,-29,18,-18,17,-10,14,-20)
    for(let j=0;j<3;j++)l(light,13+j,-24+j*5,16,-22+j*5)
    g.restore()
   }
   g.save();g.translate(dip?3:0,song?-2:dip?3:0)
   o(wing,0,-41,17,15);o(back,0,-42,16,12)
   for(let i=-2;i<=2;i++)l(dark,i*3,-53,i*2,-49)
   for(const s of [-1,1]){
    g.save();g.scale(s,1)
    p(dark,5,-51,19,-60,16,-48,12,-43)
    p(back,8,-51,17,-57,14,-48)
    l(rim,10,-53,17,-58)
    o(dark,8,-40,8,10);o(light,8,-40,7,8);o(bib,7,-40,6,6)
    o(ink,7,-41,6,5)
    if(blink){
     b(back,1,-43,12,4)
     l(shadow,3,-41,11,-40)
    }else{
     o('#fb922a',7,-41,4,4);o('#ffdb55',7,-40,4,3)
     eye(7,-41,2)
    }
    l(ink,2,-43,14,-48,2);l('#ffebb1',1,-46,12,-50,2)
    l(white,3,-34,9,-33)
    b(wing,12,-36,2,2)
    g.restore()
   }
   p('#ffdd91',-7,-32,0,-38,7,-32,2,-28,-5,-29)
   p(shadow,-3,-39,3,-39,0,song?-30:-33)
   b('#917c64',-2,-39,3,2)
   g.restore()
  }else{
   // Tail, folded primaries, breast and the characteristic field markings.
   const end=dipper?-29:nuthatch?-34:swallow?-50:blue?-31:jay?-49:chick?-40:-43
   const ty=dipper?-23:nuthatch?-14:swallow?flight?-17:4:flight?-15:dip?-9:chick?-4:5
   p(dark,-13,-21,end,ty-4,end+2,ty+2,end+10,ty+1,0,-10)
   p(wing,-14,-19,end+2,ty-4,end+3,ty,-16,-11)
   l(back,end+2,ty-4,-16,-18)
   l(jay?light:pecker?'#fa6541':rim,end+5,ty-3,end+7,ty)
   if(swallow){
    p(dark,-18,-18,-52,ty+11,-28,ty-8,-14,-23)
    p(cap,-11,-19,-55,ty-11,-32,ty-11,-10,-24)
    l(white,-33,ty-7,-31,ty-4,2)
   }
   if(jay&&!flight)for(let i=0;i<4;i++)l(dark,end+11+4*i,ty-7-i*2,end+12+4*i,ty-4-i*2)
   p(wing,-23,-16,-12,-28,2,-37,12,-36,18,-24,13,-12,4,-8,-9,-7)
   o(belly,1,-20,17,13);o(bib,5,-22,13,12)
   p(belly,-18,-17,-14,-9,-5,-6,7,-8,12,-13,1,-10)
   p(robin?'#ffd9a6':light,-8,-8,-15,-13,-19,-14,-15,-9,-13,-8)
   l(robin?'#ffaf49':rim,17,-24,15,-16)
   if(pecker){
    for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
     const x=14-i*3-j*5,y=-21+i*4
     b(dark,x,y,2,2);b(ink,x+1,y+2)
    }
    p(shadow,1,-27,11,-25,18,-28,16,-23,11,-22,7,-22)
   }
   if(blue){
    p(wing,-3,-29,13,-26,18,-28,18,-21,10,-20,3,-23)
    l(back,9,-24,16,-23,2)
   }
   if(jay)p(cap,-1,-36,15,-35,18,-24,12,-18,4,-24)
   if(chick)p(cap,4,-34,20,-35,14,-24,9,-26)
   if(robin)p(crown,-8,-31,-1,-37,9,-36,12,-29,2,-30)
   if(!flight){
    p(dark,-32,-7,-22,-21,-9,-31,2,-30,6,-24,1,-17,-10,-12,-22,-7)
    p(wing,-29,-9,-15,-24,-3,-30,3,-28,5,-22,-3,-18,-18,-11)
    for(let i=0;i<4;i++){
     const y=-10-i*3,x=-26+i*4
     l(ink,x,y,-5+i*2,y-7,2)
     l(i===2&&chick?white:back,x,y,-5+i*2,y-7)
    }
    p(back,-19,-20,-9,-30,3,-29,5,-23,-2,-19,-11,-17)
    l(light,-19,-21,-9,-29);l(rim,-10,-29,-5,-30)
    for(let i=0;i<4;i++){
     const x=-12+i*4,y=-21-floor(i*.7)
     l(jay?wing:light,x-2,y-1,x,y)
     l(wing,x,y,x+1,y-2)
    }
    if(pecker||jay)for(let i=0;i<4;i++)l(pecker?dark:wing,-14+3*i,-23-i,-10+3*i,-21-i)
    if(chick||blue)l(white,-13,-18,-6,-20,2)
    if(robin)b(light,-8,-29,4,1)
   }
   // Crown and cheeks. Lift the bill when singing, tuck it when preening.
   g.save();g.translate(9+(dip?4:0),-36+(dip?7:song?-3:0))
   o(cap,0,0,12,10);o(crown,0,-2,11,8)
   if(jay||blue){
    p(cap,-12,4,-16,-8,-10,-6,-16,song?-24:-19,-9,-14,1,-10,8,-7,-5,1)
    p(crown,-11,-6,-14,song?-21:-17,-7,-11,4,-8,-4,-5)
    if(blue){
     p(cap,-11,2,-19,-4,-8,-5,-18,-11,-9,-9,-2,-3)
     p(white,-13,6,-5,3,-2,9,10,6,7,11,-7,10)
     b(rim,7,-6,4,1)
    }else{
     l(wing,4,-8,6,-5,2);l(light,8,-6,9,-4)
     l('#477ba5',-11,-15,-3,-10)
    }
   }
   if(swallow){
    p('#c15127',1,-8,9,-5,11,-2,10,2,6,-2,1,-3)
    p('#ba461f',-5,3,10,1,8,6,1,8,-4,5)
    l('#fa7831',-2,4,6,4,2)
   }
   if(raptor){
    o(bib,0,-1,13,11)
    p(white,-16,0,-12,-7,3,-11,8,-7,3,1,-13,8)
    p(dark,-18,4,-4,-2,10,-4,11,2,3,2,-10,8)
    for(let j=0;j<4;j++)l(back,-11+j*4,-6,-8+j*4,-9)
    o('#fddb46',5,-2,4,4)
   }
   if(nuthatch){
    l(white,-11,-4,5,-6,2);l(white,5,-6,11,-3,2)
    p(white,-13,-1,-4,2,10,0,11,3,7,8,-5,6)
    p(cap,-12,-2,7,-4,9,0,0,2)
   }
   if(chick){
    p(white,-11,-2,9,0,11,2,3,5,-6,6,-12,3)
    p(cap,-12,-2,-10,-8,-3,-11,5,-10,11,-5,10,0)
    p(cap,2,5,11,3,6,9,-2,10)
   }
   if(robin){
    p(cap,-7,-9,2,-11,9,-8,11,-2,4,3,-6,4)
    l(white,2,-4,6,-5);l(white,3,1,7,0)
    for(let i=0;i<3;i++)l(white,-1+i*4,5-i,1+i*4,7-i)
   }
   if(pecker){
    o('#8c8072',0,0,11,8)
    p('#c22f22',-5,5,0,2,10,1,5,5,-3,7)
    l('#fe7440',-4,5,5,2)
    l(rim,-9,-6,-5,-9,2)
   }
   if(!jay)l(light,-4,-10,3,-10)
   if(!raptor)o(ink,5,-2,3,3);eye(5,-2);if(chick&&!blink)b(white,5,-3,2,1)
   const tip=raptor?20:dipper?20:swallow?15:nuthatch?23:blue?30:pecker?26:chick?16:21
   const gold=robin?'#ffb226':ink
   const y=song?-5:dip?6:1
   p(gold,10,-2,tip,y,10,2)
   l(robin?'#ffec75':'#b0aa9b',11,-2,tip-3,y-1)
   if(raptor){p(ink,9,-4,17,-2,21,0,17,6,17,2,10,1);l(wing,10,-3,16,-2)}
   else if(song)p(ink,10,2,tip-2,3,10,4)
   else l(robin?'#95451e':shadow,10,2,tip,y)
   g.restore()
  }
  if(pose==='catch'){
   if(raptor)minnow(-4,4)
   else if(blue)minnow(30,-36)
   else if(dipper)l('#e9ac58',28,-35,30,-31,2)
   else {const x=chick?26:nuthatch?33:31;o('#bc7228',x,-36,3,2);l('#ffdf97',x-2,-37,x+1,-37)}
  }
  }
  if(flight&&id<11&&id!==8){
   const y=[-76,-55,-19,7,-19,-55][flap]
   const x=[-23,-36,-44,-32,-42,-33][flap]
   p(wing,0,-22,-16,-14,x-5,y+5,x,y-4,x+11,y+6,1,-32)
   for(let i=0;i<6;i++){
    const X=x+i*4,Y=y+i*2
    l(pecker?'#ff6937':light,-10+i,-24,X,Y,3)
    l(dark,-10+i,-24,X,Y)
   }
   o(back,-7,-25,9,5)
   if(raptor){
    p(bib,0,-22,-16,-17,x+1,y+9,x+9,y+8,-9,-29)
    o(ink,round(x*.6),round(y*.57-11),6,4)
    p(dark,-18,-10,-7,-14,0,-11,-5,-6)
   }
  }
  const final=surface(128,108)
  for(const [x,y] of [[-1,0],[1,0],[0,1],[0,-1]])final.drawImage(g.canvas,x,y)
  final.globalCompositeOperation='source-in'
  final.fillStyle='#1e1628'
  final.fillRect(0,0,128,108)
  final.globalCompositeOperation='source-over'
  final.drawImage(g.canvas,0,0)
  cache.set(key,final.canvas)
  return final.canvas
 }
 // The valley goes dark by half past six. Up on the mountain the last
 // light stays longer, both on the slopes and in the glass.
 const high=new Set(['ravine','fork','timberline','saddle','highwire','crag','crest'])
 const skyAt=(minute,rain,room)=>{
  const night=high.has(room)?clamp(max((375-minute)/68,(minute-1060)/95)):clamp(max((373-minute)/48,(minute-1064)/46))
  const gold=clamp(max((530-minute)/135,(minute-908)/155))*(1-night)*(1-rain)
  return {night,gold,rain,minute}
 }
 function lighting(g,sky,w,h,subject=false){
  const {night,gold,rain}=sky
  g.save()
  function layer(mode,color,opacity){
   g.globalAlpha=opacity
   g.globalCompositeOperation=mode
   g.fillStyle=color;g.fillRect(0,0,w,h)
  }
  if(subject){
   // The bird keeps more of its own colour than the woods behind it.
   layer('multiply','#ffc49c',gold*.6)
   layer('multiply','#9fb2c0',rain*(1-night)*.7)
   layer('multiply','#acbed6',night*.92)
   layer('source-over','#1d2c57',night*.12)
  }else{
   WeatherArt.lowSun(g,0,0,w,h,gold*.9,sky.minute<720)
   WeatherArt.overcast(g,0,0,w,h,rain*(1-night))
   WeatherArt.moonlight(g,0,0,w,h,night)
  }
  g.restore()
 }
 function paintBird(g,i,f,sky){
  const r=birds[i].scale*(f.size||1)
  g.save()
  if(f.left!=null&&!f.water&&!f.landing)
   g.globalAlpha*=ease(clamp(min(f.left,f.age)/.87))
  g.translate(round(f.x),round(f.y))
  if(i!==22&&!f.air&&!f.water&&!f.tilt&&!f.wire){
   g.fillStyle='#0c0d22a1';g.fillRect(-8*r,-1,20*r,Math.max(1,3*r));g.fillRect(-5*r,2*r,12*r,1)
  }
  g.scale(f.face<0?-1:1,1)
  if(f.puff)g.scale(1+f.puff,1-f.puff*.43)
  if(f.tilt){g.translate(0,-25*r);g.rotate(f.tilt);g.translate(0,25*r)}
  const w=round(128*r),h=round(108*r)
  let sprite=plumage(i,f)
  if(sky.night>.25||sky.gold>.4||sky.rain>.4){
   const k=[round(sky.night*4),round(sky.gold*3),round(sky.rain*3)].join('')
   if(sprite.lit?.key!==k){
    const tile=surface(128,108)
    tile.drawImage(sprite,0,0)
    lighting(tile,sky,128,108,true)
    tile.globalCompositeOperation='destination-in'
    tile.drawImage(sprite,0,0)
    sprite.lit={key:k,image:tile.canvas}
   }
   sprite=sprite.lit.image
  }
  g.drawImage(sprite,-round(64*r),-round(84*r),w,h)
  g.restore()
 }
 function specks(g,sky,t,x,y,w,h){
  for(let j=0;j<52;j++){
   const a=(j*197.319+x*.4+32*sin(t*.58+j*2.74))%w
   const b=(j*137.555+y*.2+24*cos(t*.47+j*2))%h
   const k=sin(t*.91+1.37*j)
   if(k<.3)continue
   g.globalAlpha=(k-.3)*(1-sky.rain)
   if(sky.night>.6&&j%3===2){
    g.fillStyle='#fff58a33';g.fillRect(floor(a)-3,floor(b)-3,8,8)
    g.fillStyle='#eee65373';g.fillRect(floor(a)-1,floor(b)-1,4,4)
   }
   g.fillStyle=sky.night>.6?'#eeff92':'#fff8cb'
   g.fillRect(floor(a),floor(b),j%4?1:2,j%4?1:2)
  }
  if(sky.rain>.08){
   for(let j=0;j<120*sky.rain;j++){
    const a=floor((j*337+2*w-t*93%w+x*.4)%w)
    const b=floor((j*661+t*425+y*.2)%h)
    g.globalAlpha=(.11+j%5*.05)*sky.rain
    g.fillStyle='#d4eeff';g.fillRect(a,b,1,3);g.fillRect(a-1,b+3,1,4)
   }
  }
  g.globalAlpha=1
 }
 // Merge the two eyepieces in the middle. On a vertical screen they
 // collapse to a single large field so the shutter stays within reach.
 function glass(w,h,refined){
  const g=surface(w,h)
  if(refined)return FieldGlass.mask(g,w,h)
  const image=g.createImageData(w,h),data=image.data
  const gap=clamp((w-h*1.03)*.5,0,w*.185)
  const rx=w*.49-gap,ry=h*.483
  const rim=[[8,15,25],[14,23,34],[27,39,49],[69,73,72],[35,45,49],[12,22,30],[6,12,20]]
  for(let y=0;y<h;y++){
   const dy=((y-h*.5)/ry)**2
   for(let x=0;x<w;x++){
    const u=abs(x-w*.5)-gap
    const r=Math.sqrt((u/rx)**2+dy),k=(y*w+x)*4
    if(r<1){
     const fade=clamp((r-.66)/.34)
     data[k]=5;data[k+1]=12;data[k+2]=23
     data[k+3]=round(178*fade**2+67*clamp((r-.96)/.04))
    }else{
     const edge=floor((r-1)*min(ry,rx))
     const color=edge===3&&y<h*.13&&abs(u)<.49*rx?[136,101,73]:rim[edge]||rim[0]
     data[k]=color[0];data[k+1]=color[1];data[k+2]=color[2];data[k+3]=255
    }
   }
  }
  g.putImageData(image,0,0)
  return g.canvas
 }
 // Cedar boughs and bare perches register to the original painting. Pull
 // just the sky, distant blue hills and water out of the gap, once. The
 // green needles and warm bark stay in front as the sightline turns.
 const views=new WeakMap()
 function shoreline(src,cove){
  if(!cove||!cove.width)return null
  if(views.has(src))return views.get(src)
  const forest=surface(1672,941),lake=surface(1672,941)
  forest.drawImage(src,0,0,1672,941)
  lake.imageSmoothingEnabled=true
  lake.imageSmoothingQuality='high'
  lake.drawImage(cove,-600,-8,1920,947)
  lake.fillStyle='rgba(137,201,243,.13)'
  lake.fillRect(0,0,1672,941)
  let pixels
  try{pixels=forest.getImageData(0,0,1672,941)}
  catch(e){
   // Direct file: launches can taint a canvas. Keep the painted view.
   if(e.name==='SecurityError')return null
   throw e
  }
  const a=pixels.data
  for(let y=0;y<870;y++)for(let x=365;x<1313;x++){
   const i=4*(y*1672+x)
   const r=a[i],g=a[i+1],b=a[i+2]
   let back=clamp((b-104)/35)*clamp((b-g+16)/16)*clamp((b-r+32)/34)
   if(y<240&&b>189&&g>176)back=max(back,clamp((b-r+63)/26)*clamp((b-g+54)/25))
   // In the old lake opening there are some distant green tips too.
   // Exclude them without cutting across either overhanging branch.
   if(y>430&&x>645&&x<1094){
    const inner=clamp((x-645)/63)*clamp((1094-x)/63)
    const shade=clamp((b-68)/36)*clamp((b-r+14)/40)
    const low=clamp((y-584)/132)
    const water=x>828&&x<1031&&y<570?1:shade
    const shore=(y>490&&y<562)?clamp((x-705)/17):0
    back=max(back,inner*max(shore,water)*(1-low*.3))
   }
   const edge=clamp((870-y)/130)*clamp((x-365)/35)*clamp((1313-x)/35)
   a[i+3]=255*(1-back*edge)
   if(back>0&&back<1&&edge>.93)a[i+2]=min(b,g+14)
  }
  // Keep only foliage connected to the woods, discarding isolated
  // flecks of distant conifers in the water.
  const W=1672,left=642,right=1080,top=431,bottom=797
  const live=new Uint8Array(W*bottom)
  const q=[]
  function add(j){
   if(!live[j]&&a[j*4+3]>78){live[j]=1;q.push(j)}
  }
  for(let y=top;y<bottom;y++){add(y*W+left);add(y*W+right-1)}
  for(let x=left;x<right;x++){add((bottom-1)*W+x);add(top*W+x)}
  while(q.length){
   const j=q.pop(),x=j%W,y=floor(j/W)
   for(let s=max(y-1,top);s<=min(y+1,bottom-1);s++){
    for(let t=max(x-1,left);t<=min(x+1,right-1);t++)add(s*W+t)
   }
  }
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
   const j=y*W+x
   if(!live[j]&&a[j*4+3])a[j*4+3]=0
  }
  forest.putImageData(pixels,0,0)
  const scene={forest:forest.canvas,lake:lake.canvas}
  views.set(src,scene)
  return scene
 }
 // Pan a little less at the opposite shore. Save the viewing angle,
 // not the display size, so the photograph matches even after rotation.
 function sightline(x,y){
  return {dx:round((x-836)*.115),dy:round((y-470)*.062)}
 }
 // All habitats share the camera, its film, and its touch/keyboard
 // gestures. Only the planes visible through the glass vary by position.
 function render(g,W,H,cam,scale,frames,sky,t,scene,offset){
  const {id,home,still}=scene
  if(home){
   home.paint(g,W,H,cam,scale,frames,sky,t,still,scene.print)
   return
  }
  const {image,extra}=CedarHabitat.sites[id]
  const src=Scene.art(image)
  if(!src)return
  const x=round(cam.x-W/(2*scale)),y=round(cam.y-H/(2*scale))
  const ox=round(W*.5-cam.x*scale),oy=round(H*.5-cam.y*scale)
  g.save();g.imageSmoothingEnabled=false
  g.translate(ox,oy);g.scale(scale,scale)
  if(extra){
   const plates=shoreline(src,Scene.art(extra)),a=offset||sightline(cam.x,cam.y)
   if(plates){
    if(sky.refined&&Scene.art('lake'))OpticsLand.cove(g,a,sky,t)
    else{
     g.drawImage(plates.lake,a.dx,a.dy)
     WeatherArt.high(g,sky.air,t,false,false,-194,2154,828,312,-86)
     WeatherArt.low(g,sky.air,t,false,false,-194,2154,821,403,438)
    }
    g.drawImage(plates.forest,0,0)
   }else g.drawImage(src,0,0)
  }else{
   CedarHabitat.backdrop(g,id,src,scene.pivot||cam,t,sky)
   if(sky.refined)OpticsLand.rooms(g,id,src,sky,t)
   CedarHabitat.distance(g,id,src,t,sky)
   CedarHabitat.weather(g,id,sky,t)
  }
  if(sky.refined)OpticsLand.close(g,id,sky,t)
  g.restore()
  if(id!=='summit')lighting(g,sky,W,H)
  g.save();g.translate(ox,oy);g.scale(scale,scale)
  for(const f of frames){
   if(f.x<x-112||f.x>x+W/scale+112||f.y<y-117||f.y>y+H/scale+130)continue
   CedarHabitat.visitor(g,f,sky,t)
  }
  g.restore()
  if(['saddle','crag','crest'].includes(id)){
   // Windblown ice replaces the valley's rain and fireflies.
   g.save();g.fillStyle='#f3ffff'
   for(let j=0;j<20+105*sky.rain;j++){
    const u=(j*157.53+t*(38+j%27)-x*.34)%(W+10)
    const v=(j*37.2+t*(12+j%19)-y*.34)%(H+10)
    const r=j%4?1:2
    g.globalAlpha=(.42+.29*sin(t*1.6+j))*(1-sky.night*.42)
    g.fillRect(round((u+W+10)%(W+10))-5,round((v+H+10)%(H+10))-5,r,r)
   }
   g.restore()
  }else specks(g,sky,t,x,y,W,H)
 }
 // Keep small contact prints with their in-memory shots. The
 // old window planes are only needed for prints made before the valley update.
 const prints=new WeakMap()
 let windowPrint,releasePrint
 function photo(g,i,f,w=g.canvas.width,h=g.canvas.height){
  if(!f||!birds[i])return
  const cached=prints.get(f)
  if(cached&&cached.width===w&&cached.height===h){g.drawImage(cached,0,0,w,h);return}
  const id=f.site||'trail',home=id==='home',r=birds[i].scale*(f.size||1)
  if(home){
   clearTimeout(releasePrint)
   releasePrint=setTimeout(()=>{windowPrint=null},1700)
  }
  const scene={id,print:true,still:true,home:home?(windowPrint??=CedarOverlook.create()):null}
  const sky=f.sky||skyAt(f.minute||630,0)
  const angle=f.angle||sightline(f.x,f.y)
  const z=i===13||f.soaring||(f.air&&i>=15)?min(w/(152*r),h/(99*r)):min(w/((i===8?134:128)*r),h/((i===7?126:114)*r))
  const d=f.d||1
  const x=((f.aimX??f.x)+f.face*4*r)/d
  const y=((f.aimY??(f.y-r*25))-(home?103:0))/d
  const {width=1672,height=941}=CedarHabitat.sites[id]
  const cam=home?{x,y}:{x:clamp(x,w/(2*z),width-w/(2*z)),y:clamp(y,h/(2*z),height-h/(2*z))}
  g.save();g.imageSmoothingEnabled=false
  g.beginPath();g.rect(0,0,w,h);g.clip()
  const draw=()=>{
   // Reconstruct in the photograph's own coordinates. This also lets a
   // stamp, frame or tilted paper call us with its transform already set.
   const p=surface(w,h)
   render(p,w,h,cam,z,[{...f,i}],sky,f.at||0,{...scene,pivot:f.pivot},angle)
   prints.set(f,p.canvas)
   g.drawImage(p.canvas,0,0,w,h)
  }
  const layers=CedarHabitat.layers(id,f)
  if(layers.some(name=>!Scene.art(name))){
   g.fillStyle='#c4ac80';g.fillRect(0,0,w,h)
   paintBird(g,i,{...f,x:w*.5,y:h*.72,size:z*f.size||z},sky)
   CedarHabitat.preload(f).then(()=>{if(g.canvas.isConnected&&g.canvas.width===w&&g.canvas.height===h&&layers.every(name=>Scene.art(name)))draw()})
  }else draw()
  g.restore()
 }
 function watch(host,state,api,id,look,subject){
  const s=api.state,skyNow=()=>{
   const {minute,rain,sceneTime}=api.sky(),sky=skyAt(minute,rain,id)
   // Photographs keep the weather at shutter time, including a flash
   // caught over the ridge. Earlier photographs have no atmosphere data.
   const w=ValleyDay.at(s)
   sky.air={}
   for(const k of ['fog','dew','cold','storm','heat','still','wind','flash'])sky.air[k]=round(w[k]*100)/100
   // A print belongs to the rendering seen at shutter time. The earlier
   // waterfall and deck editions also have their own saved variants.
   if(window.RoomArt?.refined(s)){
    sky.refined=true
    sky.calm=!!(s.calm||api.reduced)
   }
   if(id==='falls'&&(s.room==='sauna'?s.saunaArt:s.springArt)==='refined'){
    sky.refinedFalls=true;sky.calm??=!!s.calm
   }
   if(id==='summit')Object.assign(sky,{lights:Aurora.active(s,true),lamps:{...s.lamps}})
   // The same lit cabins through the glasses, for anyone who has answered.
   if(id==='summit'||look){
    const answers=window.Neighbors?.known(s).map(who=>({who}))
    if(answers?.length)sky.answers=answers
   }
   if(look)Object.assign(sky,{pass:true,deckArt:sky.refined?'refined':s.deckArt,liftPower:!!s.discover.liftPower,railTime:sceneTime,calm:sky.calm??!!s.calm,
    echo:!!look.echo,lights:Aurora.active(s,true),seed:state.seedDay===s.day&&s.elapsed<state.seedUntil})
   return sky
  }
  const {width=1672,height=941}=CedarHabitat.sites[id]
  const all=state.sightings??={},seen=i=>all[birds[i].id]
  const prefs=look||((state.glass??={})[id]??={})
  const home=look?CedarOverlook.create():null
  let ready=false,sky=skyNow()
  const unit=home?2:1,horizon=home?103:0,still=!!api.reduced
  const scene={id,home,still}
  const root=document.createElement('div')
  root.className='bd-trail view-wait'
  root.innerHTML=`
   <canvas class="bd-view" role="application" tabindex="0" aria-label="Drag or use arrows to pan. Tap a detail or pinch to zoom. Hold a bird or press Space for a photograph. B opens the journal."></canvas>
   <div class="bd-mark" role="status"></div>
   <div class="bd-controls">
    <button class="bd-guide" type="button" aria-keyshortcuts="B J" title="Journal (B)">${UI.icon('book')} <span>Journal</span></button>
    <div class="bd-cue" role="status" aria-live="polite"></div>
    <div class="bd-optics">
     <button class="bd-out" type="button" title="Zoom out (−)" aria-label="Zoom out">−</button>
     <button class="bd-center" type="button" title="Recenter (R)" aria-label="Recenter"></button>
     <button class="bd-in" type="button" title="Zoom in (+)" aria-label="Zoom in">+</button>
    </div>
    <button class="bd-release" type="button" aria-label="Photograph centered bird" aria-keyshortcuts="Space" title="Photograph (Space)">
     <svg viewBox="0 0 24 20" fill="currentColor" shape-rendering="crispEdges"><path fill-rule="evenodd" d="M1 5h6V2h10v3h6v14H1zm2 2v10h18V7zm6-3v1h6V4zm1 4h4v1h1v1h1v4h-1v1h-1v1h-4v-1H9v-1H8v-4h1V9h1z"/></svg>
    </button>
   </div>`
  host.append(root)
  const find=part=>root.querySelector(part)
  const view=find('.bd-view'),g=view.getContext('2d',{alpha:false})
  const cue=find('.bd-cue'),tag=find('.bd-guide'),mark=find('.bd-mark')
  const shutter=find('.bd-release'),minus=find('.bd-out'),plus=find('.bd-in'),center=find('.bd-center')
  const {bindTap}=api
  let mask,W,H,cam,goal,capture,focus=0,tipUntil=0
  let timer=0,last=0,raf,stopped=false,keys=new Set(),contacts=new Map()
  let calling,callEnd=0,lastShot=-10
  // Briefly track the subject on a narrow phone as the lens comes up.
  // The first pan takes control immediately.
  let followUntil=0,following
  let flock=[],drag,guard=false,z=id==='saddle'||CedarHabitat.sites[id].visits?1:1+clamp(Number(prefs.zoom)||0,0,2)/2,zoom=z
  const at=k=>flock.find(f=>f.key===k&&!f.hidden)
  const clock=()=>still?0:s.elapsed||0
  function cueFor(text,seconds){
   cue.textContent=text;tipUntil=timer+seconds
  }
  function journal(){
   cancel()
   const i=state.page
   api.journal?.('birds',birds[i]&&seen(i)?birds[i].id:undefined)
  }
  function abort(){
   capture=null;focus=0
  }
  function cancel(){
   drag=null;guard=false
   contacts.clear();keys.clear();abort()
  }
  function photograph(f){
   const {i}=f,entry=birds[i],prev=seen(i)
   const behavior=f.behavior||({flight:'In flight',rest:'Perched',dip:'Foraging',song:'Calling'})[f.pose]||'At rest'
   const rank=({rest:1,dip:2,song:3,flight:4,catch:6,strike:6})[f.pose]+(f.hunt?2:0)+(f.i===12&&f.pose==='dip'?2:0)-(f.blink?.5:0)
   const count=(prev?.count||0)+1
   const shot={...f,day:s.day,minute:s.minute,room:s.room,site:id,sky:{...sky},behavior,
    id:entry.id+'-'+count,at:clock(),pivot:{x:round(cam.x),y:round(cam.y)},angle:sightline(cam.x,cam.y),rank}
   for(const k of ['serial','age','left','landing'])delete shot[k]
   const page=all[entry.id]??={}
   page.count=count
   if(!page.best||rank>=(page.best.rank||0))page.best=shot
   page.latest=shot
   page.behaviors??={}
   page.behaviors[behavior]=(page.behaviors[behavior]||0)+1
   page.sites??={}
   page.sites[id]=(page.sites[id]||0)+1
   state.page=i
   if(f.air){following=f.key;followUntil=timer+1.2}
   let text=entry.name+'  ·  '+behavior
   if(f.hunt&&(id==='lake'||id==='island')){
    state.diveUntil=s.elapsed+240
    state.diveBy=entry.id
    state.diveAt=clamp(f.x/1672,.13,.86)
    text='A school of fish, '+(state.diveAt<.38?'to the left':state.diveAt>.62?'to the right':'out in front')
   }
   window.Journal?.bird?.(s,entry.id,shot)
   api.fx('shutter',.7)
   lastShot=timer;cueFor(text,2.5)
   api.save()
   guard=true;abort()
  }
  function fit(pt,k=zoom){
   if(home)return home.fit(pt,H/(2*k*unit))
   const x=W/(2*k),y=H/(2*k)
   return {x:clamp(pt.x,x,width-x),y:clamp(pt.y,y,height-y)}
  }
  function frame(f,k=zoom){
   return fit({x:f.aimX/f.d,y:(f.aimY-horizon)/f.d},k)
  }
  function pixel(f){
   return {x:(f.aimX-cam.x*f.d)*z*unit,y:(f.aimY-horizon-cam.y*f.d)*z*unit}
  }
  function buttons(){
   minus.disabled=zoom<=1
   plus.disabled=zoom>=2
   center.textContent=round(6*zoom)+'×'
  }
  function resize(){
   if(stopped||!root.isConnected||!root.clientWidth||!root.clientHeight)return
   const aspect=max(.35,root.clientWidth/root.clientHeight)
   H=round(clamp(461/aspect**.23,303,556));W=round(min(934,H*aspect))
   H=round(W/aspect)
   view.width=W;view.height=H;g.imageSmoothingEnabled=false
   root.classList.toggle('bd-refined',!!sky.refined)
   mask=glass(W,H,sky.refined)
   if(cam){cam=fit(cam,z);goal=fit(goal)}
   cancel()
  }
  const observer=new ResizeObserver(resize)
  function raise(f){
   const point=f.landing?{...f,aimX:f.landing.x,aimY:f.landing.y}:f
   if(!f.landing&&(f.air||f.swim||f.i===10)){following=f.key;followUntil=timer+3.5}
   return frame(point)
  }
  function season(){
   flock=CedarHabitat.frames(id,s,sky,still)
   if(!cam){
    const visible=flock.filter(f=>!f.hidden)
    const fresh=visible.find(f=>f.feed||birds[f.i].id===subject)||(!home&&visible[0])
    const start=fresh||visible.find(f=>!seen(f.i))||visible[0]||flock[0]
    const nearby=flock.some(f=>abs(f.aimX-prefs.x)<W*.39/z&&abs(f.aimY-prefs.y)<H*.38/z)
    const saved=Number.isFinite(prefs.x)&&Number.isFinite(prefs.y)&&(home?prefs.pass&&prefs.window===s.room:nearby)
    const view={ravine:[1480,797],timberline:[1610,658],fork:[1330,692],crest:[2200,496],saddle:[1550,469],
     meadow:[1240,420],camp:[520,507],summit:[965,391],crag:[1220,390]}[id]
    const stillView=view?fit({x:view[0],y:view[1]}):{x:width*.5,y:height*.5}
    const end=saved?fit(prefs):start?raise(start):home?fit(home.origin(s)):stillView
    goal=cam=fresh?raise(fresh):end
   }
   if(!at(capture))abort()
   // A single directional call per visit, shared by every window on
   // this habitat. Opening the glass repeatedly can't restart the call.
   const next=flock[0]
   if(next&&!next.feed&&!next.hidden&&!next.hunt&&next.age>=2&&next.left>2&&
      (next.age<=4.6||next.age<7.5&&Math.abs(pixel(next).x)>W*.45)){
    const stamp=id+'-'+next.serial
    if(state.lastVoice!==stamp&&s.elapsed>=(state.quietUntil||0)){
     state.lastVoice=stamp;state.quietUntil=s.elapsed+16
     calling=next.key;callEnd=timer+(next.i===8||next.i===5?2.2:1.65)
     api.fx(birds[next.i].id,.46,clamp(pixel(next).x*2/W,-.9,.9))
    }
   }
   const singer=at(calling)
   if(timer<callEnd&&singer&&!singer.air&&!singer.hunt&&singer.pose==='rest'){
    singer.pose='song';singer.behavior=singer.i===22?'Drumming':'Calling'
   }
  }
  function closest(pt,radius,framed=false){
   let found=null,best=Infinity
   for(const f of flock){
    if(f.hidden)continue
    const pos=pixel(f)
    // Hit either wing, even during a steep bank.
    const wide=f.air&&(f.i===13||f.i>=15||f.soaring),dx=pos.x-pt.x,dy=pos.y-pt.y,a=wide?(f.tilt||0)*f.face:0
    const dist=wide?hypot((dx*cos(a)+dy*sin(a))*.53,dy*cos(a)-dx*sin(a)):hypot(dx,dy)
    const reach=max(radius,birds[f.i].scale*f.size*unit*z*32)
    if(dist>reach&&framed){
     const fitted=frame(f,z)
     if(hypot(fitted.x-cam.x,fitted.y-cam.y)*unit*z>reach)continue
    }else if(dist>reach)continue
    if(dist<best){best=dist;found=f}
   }
   return found
  }
  function steady(f){
   abort()
   if(!f){cueFor(flock.length?'Center a bird in the glass':'All quiet for now',1.6);return}
   capture=f.key;goal=frame(f)
  }
  function shoot(){
   if(ready&&timer-lastShot>=.44)steady(closest({x:0,y:0},53,true))
  }
  function adjust(action){
   abort()
   if(action==='center'){
    zoom=1
    if(!home&&flock[0]){
     goal=raise(flock[0])
    }else goal=fit(home?home.origin(s):{x:width/2,y:height/2})
   }else{
    if(action==='cycle')zoom=zoom<1.99?min(2,zoom+.5):1
    else zoom=clamp(zoom+action*.5,1,2)
    goal=fit(goal)
   }
   buttons();api.fx('click',.49)
  }
  bindTap(shutter,shoot)
  bindTap(tag,journal)
  bindTap(minus,()=>adjust(-1));bindTap(plus,()=>adjust(1));bindTap(center,()=>adjust('center'))
  view.onwheel=e=>{
   e.preventDefault()
   if(e.deltaY)adjust(e.deltaY<0?1:-1)
  }
  function point(e){
   const r=view.getBoundingClientRect()
   return {x:((e.clientX-r.left)/r.width-.5)*W,y:((e.clientY-r.top)/r.height-.5)*H}
  }
  function midpoint(){
   const [a,b]=contacts.values()
   return !b?a:{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,dist:max(1,hypot(a.x-b.x,a.y-b.y))}
  }
  function anchor(moved){
   if(!contacts.size){drag=null;return}
   const pt=midpoint(),f=closest(pt,36)
   const u=pt.x/(z*unit),v=pt.y/(z*unit)
   const seen=home?.match(cam,u,v)
   drag={pt,f,seen,moved,d:f?.d||seen?.d||1,cam,z}
  }
  view.onpointerdown=e=>{
   if(!ready||e.button!==0||contacts.size>=2)return
   view.focus({preventScroll:true});view.setPointerCapture(e.pointerId)
   followUntil=0
   contacts.set(e.pointerId,point(e))
   abort();guard=false;anchor(contacts.size===2)
   if(!drag.moved&&drag.f)steady(drag.f)
  }
  view.onpointermove=e=>{
   if(!contacts.has(e.pointerId))return
   contacts.set(e.pointerId,point(e))
   const q=midpoint(),a=drag,dx=a.pt.x-q.x,dy=a.pt.y-q.y
   if(!a.moved&&hypot(dx,dy)<8)return
   if(!a.moved){abort();a.moved=true;a.cam=cam}
   if(q.dist){zoom=clamp(a.z*q.dist/a.pt.dist,1,2);buttons()}
   const d=unit*a.d
   goal=fit({x:a.cam.x+(a.pt.x/a.z-q.x/zoom)/d,y:a.cam.y+(a.pt.y/a.z-q.y/zoom)/d})
  }
  view.onpointerup=e=>{
   if(!contacts.delete(e.pointerId))return
   const {pt,f,moved,seen,cam:from,z:k}=drag
   anchor(true)
   if(moved||guard)return
   if(f&&focus>.66)return
   if(home){
    if(f?.i===6&&!f.air){
     const slot=f.key===6?0:1
     ;(look.swallows??=[])[slot]=s.elapsed+.15
     api.fx('swallow',.49)
    }
    adjust(zoom<2?1:-1)
   }else if(f)adjust(1)
   abort()
   goal=f?frame(f):seen?fit(seen):fit({x:from.x+pt.x/(k*unit),y:from.y+pt.y/(k*unit)})
   if(f&&!seen&&timer>tipUntil)cueFor('Hold for a photograph',1.6)
  }
  view.onpointercancel=cancel
  view.onlostpointercapture=e=>{if(contacts.has(e.pointerId))cancel()}
  const dirs={arrowright:[1,0],d:[1,0],arrowleft:[-1,0],a:[-1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}
  function key(e){
   if(e.ctrlKey||e.metaKey||e.altKey)return false
   const k=e.key.toLowerCase(),use=k===' '||k==='enter'
   if(k==='b'||k==='j'){if(!e.repeat)journal();return true}
   if(use&&e.target?.tagName==='BUTTON')return false
   if(k in dirs){
    if(!e.repeat){
     const [x,y]=dirs[k]
     followUntil=0;abort();keys.add(k)
     goal=fit({x:goal.x+x*10/unit,y:goal.y+y*10/unit})
    }
    return true
   }
   const action={'+':1,'=':1,'-':-1,'_':-1,r:'center',e:'cycle'}[k]
   if(action){if(!e.repeat)adjust(action);return true}
   if(use){
    if(!e.repeat){
     if(home&&!closest({x:0,y:0},53,true)&&k===' ')adjust('cycle')
     else shoot()
    }
    return true
   }
   return false
  }
  function release(e){keys.delete(e.key.toLowerCase())}
  function update(dt){
   sky=skyNow();season()
   if(keys.size){
    let x=0,y=0
    for(const k of keys){x+=dirs[k][0];y+=dirs[k][1]}
    goal=fit({x:goal.x+x*dt*286/(unit*z),y:goal.y+y*dt*286/(unit*z)})
   }
   const target=at(capture)
   if(target)goal=frame(target)
   else if(timer<followUntil&&at(following))goal=frame(at(following))
   const smooth=still||drag?.moved?1:1-Math.exp(-dt*(target?28:16))
   z+=(zoom-z)*smooth
   if(abs(z-zoom)<.001)z=zoom
   cam=fit({x:cam.x+(goal.x-cam.x)*smooth,y:cam.y+(goal.y-cam.y)*smooth},z)
   if(target){
    const pt=frame(target,z),fast=target.air||target.hunt
    if(hypot(pt.x-cam.x,pt.y-cam.y)*unit<(fast?45:21))focus+=dt/(fast?.31:.46)
    else focus=max(0,focus-dt)
    if(focus>=1)photograph(target)
   }
   if(timer>=tipUntil&&cue.textContent)cue.textContent=''
  }
  function draw(){
   // Wait for the full plate before lifting the mask.
   if(!ready){g.drawImage(mask,0,0);return}
   render(g,W,H,cam,z*unit,flock,sky,clock(),scene)
   if(home){
    const inscription=drag||capture!=null?'':home.inscription(api,look,cam,z)
    if(mark.textContent!==inscription)mark.textContent=inscription
   }
   g.drawImage(mask,0,0)
   if(sky.refined)FieldGlass.barrel(g,mask,z)
   const d=timer-lastShot
   if(d<.25&&!still){
    g.fillStyle='#06111b';g.globalAlpha=(1-d/.25)*.66;g.fillRect(0,0,W,H);g.globalAlpha=1
   }
   // A pair of sound waves points to the bird singing out of frame. A
   // muted player can follow the same clues as a listener with headphones.
   const caller=at(calling)
   if(caller&&timer<callEnd){
    const {x:dx,y:dy}=pixel(caller),len=hypot(dx/W,dy/H)
    const edge=len>.41
    const u=round(W/2+(edge?.405*dx/len:dx+caller.face*birds[caller.i].scale*caller.size*unit*z*33))
    const v=round(H/2+(edge?.405*dy/len:dy-11*unit*z*caller.size))
    g.save();g.translate(u,v);g.rotate(edge?Math.atan2(dy,dx):caller.face<0?0:PI)
    g.globalAlpha=still?.82:.74+.17*cos(timer*9)
    for(const col of ['#192025','#fff2c1']){
     g.lineWidth=col==='#192025'?3:1;g.strokeStyle=col
     for(const r of [6,10]){
      g.beginPath();g.arc(0,0,r,2.57,3.72);g.stroke()
     }
    }
    g.restore()
   }
   if(timer-lastShot<1.1&&capture==null)return
   const target=at(capture)||closest({x:0,y:0},53,true)
   const p=target?pixel(target):{x:0,y:0}
   const x0=W*.5+p.x,y0=H*.5+p.y
   const radius=target?round(clamp(43*birds[target.i].scale*target.size*unit*z,23,min(W,H)*.38))-floor(focus*6):16
   g.globalAlpha=target==null?.43:capture==null?.67:1
   if(sky.refined){
    FieldGlass.reticle(g,x0,y0,radius,focus,target)
    g.globalAlpha=1
    return
   }
   for(const a of [-1,1])for(const b of [-1,1]){
    g.save();g.translate(round(x0)+a*radius,round(y0)+b*radius);g.scale(-a,-b)
    g.fillStyle='#120e1abb';g.fillRect(-1,-1,9,3);g.fillRect(-1,-1,3,9)
    g.fillStyle='#fff5d6';g.fillRect(0,0,7,1);g.fillRect(0,0,1,7)
    g.restore()
   }
   g.globalAlpha=1
   if(focus>0){
    g.beginPath();g.arc(x0,y0,radius+3,-PI/2,2*PI*focus-PI/2)
    g.lineWidth=3;g.strokeStyle='#0d14248a';g.stroke()
    g.lineWidth=1;g.strokeStyle='#ffe6a3';g.stroke()
   }
  }
  function tick(ms){
   if(stopped)return
   raf=requestAnimationFrame(tick)
   if(!root.isConnected||!W||!H||document.hidden){last=0;cancel();return}
   if(last&&ms-last<24)return
   const dt=last?min(.075,(ms-last)/1000):0
   last=ms
   if(!ready){draw();return}
   timer+=dt
   update(dt);draw()
  }
  document.addEventListener('keyup',release)
  window.addEventListener('blur',cancel)
  view.focus({preventScroll:true})
  resize();observer.observe(root);buttons()
  tick(performance.now())
  CedarHabitat.preload({site:id,sky}).then(art=>{
   if(stopped)return
   if(art.some(a=>!a)){api.close();api.toast('Couldn’t load the view. Try again in a moment.');return}
   ready=true;root.classList.remove('view-wait')
   // The hint waits for something to look at.
   if(!Object.keys(all).length&&!state.raised){state.raised=true;cueFor('Drag to look  ·  Hold a bird to photograph',4)}
  })
  return {key,destroy(){
   stopped=true;cancelAnimationFrame(raf);observer.disconnect()
   document.removeEventListener('keyup',release);window.removeEventListener('blur',cancel)
   if(goal){
    if(home){prefs.pass=true;prefs.window=s.room}
    prefs.x=round(goal.x);prefs.y=round(goal.y);prefs.zoom=2*(zoom-1)
   }
   root.remove();api.save()
  }}
 }
 window.CedarBirds={birds,plumage,paintBird,skyAt,photo,watch}
 window.openBirding=function(host,state,api,subject){
  const id=CedarHabitat.site(api.state)||'trail'
  return watch(host,state,api,id,id==='home'?api.state.look:null,subject)
 }
})()
