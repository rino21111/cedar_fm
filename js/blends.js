/* Pressings kept between the pages of the kettle book. A first cutting stocks
   the cupboard for good. There is never a cost for trying a different blend. */
window.Blends=(()=>{
 'use strict'
 const {sin,round,PI}=Math
 const assets=['blendbook','blendherbs']
 const herbs=[
  {name:'Mint',where:'Deck chairs',detail:'An enamel blue pot. A cold scent on my fingers.',time:-.38,
   room:'deck',at:[292,297,79,82,292,331],crop:[49,30,502,529]},
  {name:'Blackberry',where:'Trail bench',detail:'Just beyond the bench, under the birch. The darkest berries give way first.',time:.76,
   room:'trail',at:[933,339,139,84,931,364],crop:[483,86,757,458]},
  {name:'Chamomile',where:'By the swing',detail:'At the roots of the old oak. Tiny white suns that smell like apples.',time:.57,
   room:'meadow',at:[352,383,68,72,365,411],crop:[40,624,566,598]},
  {name:'Jasmine',where:'Under glass',detail:'In a little arch of bamboo beyond the potting bench. The flowers open at night.',time:-.32,
   room:'glasshouse',at:[911,382,79,108,908,406],crop:[682,555,508,692]}
 ]
 const teas=[
  {name:'Meadow',signature:'Sunbreak',mask:5,heat:'Tiny pearls',ink:'#465523',
   hint:'A little sun beneath the swing. A cold breath from the blue pot.',
   notes:['Sweet grass and new peas.','Garden peas, then a clean mint chill.','Wood sorrel with a tart purple edge.','Wild berries on cold, wet grass.','Sweet hay and yellow apple.','Lemon, cool as dew. A little honey at the end.','A warm apple and berry compote.','Green shoots and a drift of white flowers.','Mint ice and jasmine blossom.','A little winey. Like crushed violets.','Soft as steamed rice. A floral finish.']},
  {name:'Orchard',signature:'Bramble Crumble',mask:6,heat:'Steam plume',ink:'#8a371c',
   hint:'A purple stain from the trail, a sun from the meadow. The smell of pie.',
   notes:['Roasted apricot. A little smoke.','Smoked peaches with a cool finish.','Seedy bramble jam on burnt toast.','Iced fruit punch, tart and smoky.','Apples baked in their skins.','An apple slice dipped in cool water.','Dark berry juice under a crust of toasted oats.','Peach nectar and candied flowers.','Fresh peel. A little too perfumed.','A spoon of blackberry blossom honey.','Soft as custard, with a trace of smoke.']},
  {name:'White Hart',signature:'Winter Moon',mask:10,heat:'Kettle song',ink:'#274462',
   hint:'Dark fruit below a white star. One grows beside the trail, the other under glass.',
   notes:['Rose hips and wild plums.','A tang of frost on the last plums.','Deep red fruit. A dry, inky finish.','A sharp little burst of blackcurrant.','Yellow plums and a hint of straw.','Fresh snow on last summer’s hay.','Rose hips, jam and red apple skins.','An evening garden, faintly sweet.','Cool night air and white petals.','A dark velvet plum opens into white blossom.','Sweet flowers almost hide the fruit.']}
 ]
 const combinations=[0,1,2,3,4,5,6,8,9,10,12]
 const selected=bits=>herbs.filter((_,i)=>bits&(1<<i))
 const steepTime=(seconds,bits)=>seconds+selected(bits).reduce((n,h)=>n+h.time,0)
 const description=bits=>bits?selected(bits).map(h=>h.name).join(' + '):'Plain leaves'
 const title=(tea,bits,good)=>good&&teas[tea].mask===bits?teas[tea].signature:teas[tea].name+(bits?' + '+description(bits):'')
 const note=(tea,bits)=>teas[tea].notes[combinations.indexOf(bits)]
 function taste(tea,bits,cold,density){
  if(cold<0)return 'A little thin. More heat next time.'
  if(cold>0)return 'Scalded the leaves. Less heat next time.'
  if(density<.72)return 'Too faint. Let it steep longer.'
  if(density>1.32)return 'A bitter finish. Try a shorter steep.'
  return note(tea,bits)
 }
 function record(s,tea,bits,cold,density,color){
  const d=s.discover,good=cold===0&&density>=.72&&density<=1.32
  const signature=good&&bits===teas[tea].mask
  const first=signature&&!(d.teaSignatures&(1<<tea))
  if(signature)d.teaSignatures=(d.teaSignatures||0)|(1<<tea)
  // Keep one page per distinct cup. A great steep is never overwritten
  // by a weaker attempt. A new try still advances its page to the front.
  const list=d.teaJournal||[],old=list.find(o=>o.tea===tea&&o.bits===bits)
  const best=old?.good&&!good?old:{tea,bits,good,color,day:s.day,memo:taste(tea,bits,cold,density)}
  best.count=(old?.count||0)+1
  d.teaJournal=[best,...list.filter(o=>o!==old)]
  d.teaMix=bits
  d.teaBase=tea
  return {tea,herbs:bits,name:title(tea,bits,good),color,good,signature,first}
 }

 function oval(g,x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
 }
 function line(g,x,y,u,v,c,w=1){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(g,str,x,y,size=20,c='#392b22',width=330){
  g.fillStyle=c;g.font='bold '+size+'px Cedar';g.textAlign='center';g.textBaseline='middle'
  g.fillText(str,x,y,width)
 }
 function para(g,str,x,y,w,size=19,ink='#473026'){
  const lines=[]
  let row=''
  g.font='bold '+size+'px Cedar'
  for(const word of str.split(' ')){
   if(row&&g.measureText(row+' '+word).width>w){lines.push(row);row=word}
   else row+=(row?' ':'')+word
  }
  lines.push(row)
  lines.forEach((str,i)=>text(g,str,x,y+(i-(lines.length-1)*.5)*(size+2),size,ink,w))
 }
 // Prepare each sprite on the world raster once, including the cool side
 // of leaves at night. Separate crops avoid tiny stray pixels between plants.
 const cache=new Map()
 function sprite(i,garden,night,size){
  const key=[i,garden,night,size].join()
  if(cache.has(key))return cache.get(key)
  const source=Discover.art(garden?'blendgarden':'blendherbs')
  if(!source)return
  const crop=garden?herbs[i].crop:[i%2?631:16,i>=2?604:9,596,i>=2?640:585]
  const height=garden?herbs[i].at[3]:size
  // Average strokes in stages at small scales. A single large reduction
  // can turn a leaf vein into noise on low-power canvas implementations.
  let image=source,area=crop
  while(area[2]>size*2.9){
   const tile=document.createElement('canvas')
   tile.width=round(area[2]/2);tile.height=round(area[3]/2)
   tile.getContext('2d').drawImage(image,...area,0,0,tile.width,tile.height)
   image=tile;area=[0,0,tile.width,tile.height]
  }
  const pic=SceneRaster.prepare(image,round(size*4/3),round(height*4/3),area,true)
  if(garden){
   const g=pic.getContext('2d'),w=pic.width,h=pic.height
   if(i<2){
    g.save();g.globalCompositeOperation='destination-out'
    g.beginPath()
    if(!i){g.moveTo(w,h*.44);g.lineTo(w*.85,h*.94);g.lineTo(w,h)}
    else {g.lineTo(0,0);g.lineTo(.12*w,0);g.lineTo(.065*w,.5*h);g.lineTo(0,.5*h)}
    g.fill();g.restore()
   }
   g.globalCompositeOperation='source-atop'
   const light=g.createLinearGradient(0,0,0,h)
   const glass=i===3
   // Out of the lamps' reach, moonlight takes the green out of the leaves.
   const wild=night&&(i===1||i===2)
   light.addColorStop(0,glass?'#7363ea15':wild?'#0a215f00':night?'#0a215fa2':i===0?'#00346730':'#ffbf4410')
   light.addColorStop(1,glass?'#150c3839':wild?'#050e3666':night?'#050e36c4':'#2819203f')
   box(g,0,0,w,h,light)
   if(wild){SceneRaster.dusk(g,'#0c2058a6',.62);g.globalCompositeOperation='source-atop'}
   // Only the pots touch a hard surface. The kitchen light glances off
   // the blue glaze while the arch catches the gas lamps from the left.
   if(i===0||glass){
    const shade=g.createLinearGradient(13,0,w*.8,0)
    shade.addColorStop(0,'#10062100')
    shade.addColorStop(.45,'#10062108')
    shade.addColorStop(1,glass?'#0e082c65':'#05143f38')
    box(g,0,0,w,h,shade)
   }
   if(glass){
    for(const [x,y] of [[41,24],[59,35],[47,48],[40,53],[22,61],[61,69],[38,73],[31,78],[56,91]]){
     box(g,x-1,y,3,2,'#ffd477')
     box(g,x-2,y-3,2,3,'#fff9df')
     box(g,x+1,y+1,1,1,'#a0451e')
    }
    for(const [x,y] of [[28,30],[27,37],[28,76],[72,33],[72,35],[72,54],[72,75]]){
     box(g,x,y,2,4,'#ffe59a83')
    }
    box(g,30,107,43,2,'#210a217a')
    box(g,33,110,9,1,'#f9a261a0')
    box(g,29,98,11,1,'#ffbc798d')
    box(g,38,115,1,4,'#ffce8370')
    box(g,34,136,35,1,'#e88e4079')
    box(g,28,138,46,2,'#240c2868')
   }else if(i===0){
    box(g,34,80,7,2,night?'#fcc88f66':'#fff2bc90')
    box(g,37,77,2,3,night?'#ffd9926b':'#fff9c5ae')
    box(g,43,86,2,1,night?'#7bc4ff85':'#beeaff97')
    box(g,31,101,42,2,'#1d0c1a63')
   }
   g.globalCompositeOperation='source-over'
  }
  cache.set(key,pic)
  return pic
 }
 function specimen(g,i,x,y,size,a=0,opacity=1){
  const pic=sprite(i,false,false,size)
  if(!pic)return
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=opacity
  g.drawImage(pic,-size/2,-size/2,size,size)
  g.restore()
 }
 const garden=room=>herbs.findIndex(h=>h.room===room)
 const idFor=i=>'teaSprig'+i
 let requested=false,picking=null
 Discover.add({
  items(s,A){
   const i=garden(s.room)
   if(i<0||!Discover.art('blendgarden'))return
   const {name,at:[x,y,w,h,px,py]}=herbs[i]
   A(idFor(i),'Pick '+(name==='Blackberry'?'blackberries':name.toLowerCase()),x-w/2,y-h,w,h,px,py,'up')
  },
  use(id,s,api){
   const i=garden(s.room)
   if(i<0||id!==idFor(i))return false
   const h=herbs[i],d=s.discover,first=!(d.foraged&(1<<i))
   d.foraged=(d.foraged||0)|(1<<i)
   picking={i,at:s.elapsed}
   api.hold('reach',.68);api.fx('cloth',.77)
   if(first)api.toast(h.name+'. Enough to dry for tea. I’ll press a sprig in the kettle book.',3900)
   else api.toast(h.detail,3300)
   api.save()
   return true
  },
  under(g,s,v,t,night,dawn){
   const i=garden(s.room)
   if(i<0)return
   if(!requested){requested=true;Scene.load('blendgarden')}
   const [x,y,w,h]=herbs[i].at,pic=sprite(i,true,night,w)
   if(!pic)return
   const age=picking?.i===i?s.elapsed-picking.at:12
   const shake=age<.8&&!s.calm?sin(age*17)*.06*(1-age/.8):0
   g.translate(x,y)
   if(i===0&&!night){
    g.save();g.transform(1,-.18,0,1,0,0)
    oval(g,-14,-2,37,6,'#1c192d44');oval(g,-22,-1,27,5,'#1c192d3e')
    g.restore()
   }
   const hard=i===0||i===3
   oval(g,hard?4:7,-2,w*(hard?.32:.43),h*.055,hard?'#16092091':'#1809224a')
   oval(g,0,-2,w*(hard?.22:.31),h*.044,hard?'#100718a3':'#110a166d')
   if(i===3)oval(g,12,-3,18,3,'#17133477')
   g.rotate(shake)
   g.imageSmoothingEnabled=false
   const unit=1/SceneRaster.scale
   const cel=(to,pic)=>to.drawImage(pic,-round(pic.width*.5)*unit,-pic.height*unit,pic.width*unit,pic.height*unit)
   const plant=to=>{
    cel(to,pic)
    // The dimmed day leaves would stay green until the minute night falls.
    const late=!night&&(i===1||i===2)?WeatherArt.hour(s).night:0
    if(late>.02){to.save();to.globalAlpha=.6*late;cel(to,sprite(i,true,true,w));to.restore()}
   }
   // The trail and the meadow dim everything in them. The deck
   // doesn't, and its roof keeps off the worst of the rain.
   if(i===0)WeatherArt.settle(g,{minute:s.minute,rain:s.rain*.4},night,plant,[-w*.7,-h*1.2,w*1.4,h*1.3])
   else plant(g)
  }
 })

 // The little green notebook on the shelf has the same brass corners and
 // red ribbon as its open spread. The pressed sprigs show the current mix.
 function cover(g,bits){
  g.save();g.translate(822,76);g.rotate(.072)
  box(g,-2,1,112,123,'#2810178a')
  box(g,0,0,104,117,'#23161a')
  box(g,2,2,99,113,'#68602c');box(g,4,3,96,105,'#384724')
  box(g,8,4,2,102,'#152f22');box(g,12,5,1,99,'#7e8745')
  for(let i=0;i<110;i++)box(g,14+(i*17)%85,5+(i*31)%101,2,1,'#d0c28530')
  for(const y of [5,6,101,104])box(g,16,y,80,1,'#b6974c')
  for(const x of [17,94])box(g,x,6,1,97,'#b6974c')
  for(const y of [4,97]){
   box(g,91,y,9,9,'#af7125');box(g,91,y,8,2,'#ffdb7c');box(g,93,y+3,4,2,'#573b1b')
  }
  box(g,10,109,90,5,'#dbc08c');box(g,11,111,87,1,'#936348')
  box(g,72,111,9,21,'#772318');box(g,73,112,6,18,'#cf4520')
  text(g,'Blends',56,78,22,'#ffde95',72)
  const ids=herbs.map((_,i)=>i).filter(i=>bits&(1<<i))
  if(!ids.length)specimen(g,0,56,39,48,-.24)
  else ids.forEach((i,n)=>specimen(g,i,56+(n-(ids.length-1)/2)*31,40,42,n*.7-.3))
  g.restore()
 }
 // Pass the pot through the kettle stage from the counter close-up. The
 // ingredients float to the edges as it fills, then settle at the bottom.
 function infusion(g,bits,t,amount){
  if(!bits)return
  g.save()
  g.beginPath();g.ellipse(557,300,66,44,0,0,2*PI);g.clip()
  let j=0
  herbs.forEach((h,i)=>{
   if(!(bits&(1<<i)))return
   const k=j++?-1:1,a=sin(t*.25+i*.5)*1.5
   specimen(g,i,557+k*(23+10*amount)+4*sin(a),328-amount*29+amount*17*sin(a+.8*k),27,a*.3*k,.97)
  })
  g.restore()
 }
 // The same enamel and gilt marks are struck on the tins and printed
 // on their little portraits in the book.
 function sealMark(g,i,x,y,scale=1){
  g.save();g.translate(x,y);g.scale(scale,scale)
  const {box,dot,oval:disc,line:stroke}=SceneRaster.pens(g)
  const gold='#ffd376',lit='#fff0b1'
  disc(0,1,16,16,'#2e1010c9');disc(0,0,15,15,'#ae631f')
  disc(0,-1,14,14,gold);disc(0,0,13,13,teas[i].ink)
  disc(0,0,11,11,'#200d0b53')
  dot(-6,-14,lit,8);dot(0,14,'#efaf47',6)
  if(i===0){
   box(0,-6,1,15,gold)
   for(const k of [-1,1]){
    for(const y of [-5,1]){
     for(let j=0;j<5;j++)box((j-7)*k-1,y+j-1,3,3,j===2?lit:'#ebc458')
     stroke(k*-4,y+2,0,y+6,gold)
    }
   }
   disc(0,-7,2,3,lit)
  }else if(i===1){
   disc(0,2,8,7,gold);disc(1,2,7,6,'#ee7c19')
   stroke(-3,-2,-5,2,lit,2);stroke(0,-3,-3,-9,'#ffe598')
   stroke(1,-6,6,-9,'#d3b445',3)
   dot(2,-7,lit,4)
  }else{
   disc(0,-4,2,3,gold)
   for(const k of [-1,1]){
    stroke(0,5,6*k,1,gold,2);stroke(6*k,1,6*k,-8,lit)
    stroke(6*k,-1,10*k,-5,gold);stroke(7*k,0,10*k,-3,gold)
   }
   dot(-4,8,lit,9)
  }
  g.restore()
 }
 // Mottled paper, hand-stitched corners and a red cotton loop for
 // cuttings currently tucked into the strainer.
 function mounting(g,x,y,i,on,known){
  const {box,dot,line,noise}=SceneRaster.pens(g)
  g.save();g.translate(x,y);g.rotate([-.032,.044,.023,-.031][i])
  box(-52,-39,110,71,'#62301031')
  box(-55,-41,110,71,known?'#fff3cd':'#f3d7a9')
  box(-54,-40,108,69,known?'#fce9bc':'#ffebc0')
  for(let j=0;j<90;j++)dot(noise(j+3)*103-52,noise(j)*65-38,'#70250913',1+noise(j+11)*6)
  for(let j=0;j<6;j++)dot(43-16*j,28,'#915b251f',6)
  if(known){
   for(const [a,b] of [[-1,-1],[1,1]]){
    const u=a*49,v=b*29-6
    line(u-6*a,v,u,v-7*b,'#885024',2);line(u-6*a,v-1,u,v-7*b-1,'#e7ae53',2)
    dot(u-6*a,v,'#704523',2);dot(u,v-7*b,'#704523',2)
   }
  }
  if(on){
   box(36,-43,12,20,'#9f3823')
   box(38,-43,1,19,'#ffc079')
   for(let j=0;j<5;j++)dot(37+j,-23-j,'#ffe7ac',11-2*j)
  }
  g.restore()
 }
 function book(s,api,back){
  const refined=(s.room==='kitchen'?s.kitchenArt:s.saunaArt)==='refined'
  const d=s.discover,paused=d.kettleBrew
  const brewing=paused?.moveAt!=null
  const resume=()=>back?back():api.act('teaKettle')
  let tea=paused&&paused.tea>=0?paused.tea:d.teaBase||0
  let bits=(paused?.bits??d.teaMix??0)&d.foraged
  let details=''
  const journal=d.teaJournal||[]
  const critters=['A doe and fawn','Monarch butterflies','The white hart']
  const entries=()=>journal.filter(o=>o.tea===tea)
  const current=()=>entries().find(o=>o.bits===bits)
  const seal=()=>!!(d.teaSignatures&(1<<tea))
  api.fx('page',.68)
  api.show('Kettle book',host=>TeaLife.prepare(host,TeaLife.leaves,()=>{
   host.innerHTML='<section class="bl-book"><canvas width="1280" height="720" tabindex="0"></canvas><span role="status"></span></section>'
   const root=host.querySelector('.bl-book'),canvas=root.querySelector('canvas'),status=root.querySelector('span')
   window.Scene?.beyond?.(root,canvas,9,36,null,'worktop')
   const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=720
   const g=sheet.getContext('2d')
   let vertical=null,keys=false,focus=tea,hits=[]
   let changed=false
   function bookmark(){
    const f=d.teaFavorite
    if(!f)return
    const x=84
    g.save();g.translate(x,17)
    // The ribbon lives on the outside margin, clear of the jar hit areas.
    g.beginPath();g.moveTo(-16,0);g.lineTo(16,0);g.lineTo(16,99);g.lineTo(0,86);g.lineTo(-16,99)
    g.closePath();g.fillStyle='#9c311e';g.fill()
    box(g,-16,1,3,94,'#b84622');box(g,13,1,2,93,'#6f231a')
    for(let y=2;y<86;y+=5)for(const side of [-1,1])box(g,side*11,y,1,3,'#f4bc72')
    g.save();g.translate(0,59);g.rotate(-.36)
    oval(g,1,-3,6,9,'#ecbf62')
    line(g,-1,11,2,-7,'#7a3c19',1.5);line(g,1,-1,-3,-5,'#7a3c19',1)
    g.restore();g.restore()
    px(x,75,56,104,12,'Recall '+f.name)
   }
   // An illustration appears only after the animal has actually visited.
   // The deer are tiny impressions of the same two drawings seen outside.
   function visitor(){
    const wild=api.art('wildlife'),hart=api.art('whitehart')
    g.save()
    g.translate(159,261);g.rotate(-.07)
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
    if(tea===0&&wild){
     g.drawImage(wild,16,0,460,490,-37,-30,55,58)
     g.drawImage(wild,1106,89,407,398,-1,-12,42,42)
    }else if(tea===2&&hart)g.drawImage(hart,-52,-39,100,81)
    else if(tea===1){
     for(const [x,y,angle,size] of [[17,-9,.19,1],[-22,8,-.34,.67]]){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size)
      oval(g,0,2,1.9,13,'#371a1d')
      for(const k of [-1,1]){
       g.save();g.scale(k,1)
       line(g,0,-10,6,-17,'#371a1d',1)
       g.beginPath();g.moveTo(0,2);g.bezierCurveTo(4,-17,31,-30,23,-9)
       g.lineTo(17,1);g.bezierCurveTo(22,17,7,26,0,6)
       g.closePath();g.fillStyle='#d9571e';g.fill()
       g.lineWidth=3;g.strokeStyle='#371a1d';g.stroke()
       for(const [u,v] of [[22,-8],[22,-16],[17,1],[7,16],[16,12]])line(g,0,3,u,v,'#371a1d',1.5)
       for(const [u,v] of [[13,-16],[18,-19],[23,-18],[23,-13],[13,16],[16,12]])oval(g,u,v,1,1,'#ffebc3')
       g.restore()
      }
      g.restore()
     }
    }
    g.restore()
   }
   const bg=LeafLight.plate('blendbook',api.art('blendbook'),s)
   const jars=api.art('teawater')
   const seals=['#62712e','#be491b','#28527b']
   const px=(x,y,w,h,id,label)=>hits.push({x,y,w,h,id,label})
   const pick=(id)=>{
    details=''
    if(id<3){
     changed=true
     tea=id;api.fx('page',.5)
    }else if(id<7){
     const i=id-3,h=herbs[i],bit=1<<i
     if(!(d.foraged&bit)){details=h.detail;api.fx('page',.27)}
     else if(!(bits&bit)&&selected(bits).length>=2){details='Two sprigs fit in the strainer. Lift one out to make room.';api.fx('cloth',.39)}
     else{bits^=bit;changed=true;api.fx('cloth',.71)}
    }else if(id===7||id===8){
     const e=entries()
     if(e.length){
      const j=e.indexOf(current()),dir=id===8?1:-1
      changed=true
      bits=e[((j<0?(dir===1?-1:0):j)+dir+e.length)%e.length].bits
      api.fx('page',.59)
     }
    }else if(id===9){
     if(!brewing){
      d.teaBase=tea;d.teaMix=bits
      if(paused){paused.tea=tea;paused.bits=bits}
      else d.kettleBrew={tea,bits,clock:0}
     }
     api.fx('page',.55);api.close();resume()
     return
    }else if(id===10){
     bits=0;changed=true;api.fx('cloth',.53)
    }else if(id===12&&d.teaFavorite){
     tea=d.teaFavorite.tea;bits=d.teaFavorite.bits;changed=true;api.fx('page',.7)
    }else if(id===13&&current()?.good){
     if(d.teaFavorite?.tea===tea&&d.teaFavorite.bits===bits)delete d.teaFavorite
     else d.teaFavorite={tea,bits,herbs:bits,name:title(tea,bits,true),color:current().color,good:true,signature:bits===teas[tea].mask,first:false}
     api.fx('peg',.57);api.save()
    }
    draw()
   }
   function paint(){
    const ink=teas[tea].ink,kind=teas[tea],e=current()
    const special=seal()&&bits===kind.mask
    hits=[]
    g.drawImage(bg,0,0,960,540)
    bookmark()
    text(g,'Tasting notes',282,61,31,'#513422')
    for(let n=0;n<3;n++){
     const x=166+116*n,j=n===tea
     px(x,134,111,113,n,teas[n].name)
     g.save();g.translate(x,158)
     if(j){oval(g,0,-34,43,43,seals[n]+'21');oval(g,0,-3,30,5,'#622e202d')}
     // Miniatures taken from the actual three tea tins.
     const w=j?58:50,h=j?73:64
     g.beginPath();g.moveTo(-w/2,-3-h*.72);g.bezierCurveTo(-w/2,-3-h*1.06,w/2,-3-h*1.06,w/2,-3-h*.72)
     g.lineTo(w/2,-3-h*.15);g.bezierCurveTo(w/2,0,-w/2,0,-w/2,-3-h*.15);g.closePath();g.clip()
     g.drawImage(jars,(351+n*154)*jars.width/960,12*jars.height/540,132*jars.width/960,161*jars.height/540,-w/2,-3-h,w,h)
     g.restore()
     if(refined)sealMark(g,n,x,132,j?.95:.78)
     text(g,teas[n].name,x,175,20,j?ink:'#634938',105)
     if(j)line(g,x-44,190,x+44,189,ink,2.2)
    }
    text(g,kind.heat+'   ·   '+['fresh grass','roast apricot','wild plum'][tea],283,214,19,ink)
    if(seal()){
     const visited=d.teaVisitors&(1<<tea)
     if(visited)visitor()
     const x=visited?322:282,width=visited?234:303
     text(g,kind.signature,x,251,24,ink,width)
     text(g,description(kind.mask),x,280,19,ink,width)
    }
    else para(g,kind.hint,282,263,314,19,'#633b2b')
    line(g,120,311,444,311,'#90582774')
    const list=entries(),at=list.indexOf(e)
    if(!details&&(list.length>1||list.length&&!e)){
     px(139,343,59,56,7,'Earlier tasting')
     px(426,343,59,56,8,'Next tasting')
     for(const n of [-1,1]){
      const x=282+n*144
      line(g,x-6*n,333,x+5*n,343,ink,2.6)
      line(g,x+5*n,343,x-6*n,353,ink,2.6)
     }
    }
    if(details){
     text(g,'Field notes',282,343,22,ink)
     para(g,details,282,399,309,19)
    }else if(e){
     const x=194
     text(g,'Day '+e.day+'   ·   '+(at+1)+' / '+list.length,291,342,19,ink,196)
     oval(g,x,341,9,9,ink);oval(g,x,341,7.4,7.4,e.color);oval(g,x-2.4,338,2,1.5,'#fff5c386')
     const seen=d.teaVisitors&(1<<tea)
     text(g,special?(seen?critters[tea]:'Sit by the falls'):description(bits),283,368,21,ink,302)
     para(g,e.memo,282,403,322,18,'#43281f')
     const marked=d.teaFavorite?.tea===tea&&d.teaFavorite.bits===bits
     if(e.good){
      const action=marked?'Remove ribbon':'Mark for home'
      text(g,action,282,444,17,'#8b3223')
      line(g,218,455,346,454,'#8b3223')
      px(282,442,183,44,13,action)
     }else text(g,'Try another steep',282,444,17,'#754b35')
    }else{
     text(g,list.length?'Browse '+list.length+(list.length>1?' cups':' cup'):'First pressing',282,343,22,ink)
     para(g,list.length?'I haven’t tasted this one yet.':'I’ll note every new cup here, even the bitter ones.',282,397,298,20)
    }
    text(g,'Pressed sprigs',673,61,31,'#513422')
    text(g,'Choose up to two for the pot',673,94,19,'#68432c')
    herbs.forEach((herb,i)=>{
     const x=591+165*(i%2),y=154+128*Math.floor(i/2)
     const known=d.foraged&(1<<i),on=bits&(1<<i)
     px(x,y+14,163,124,i+3,herb.name+(known?on?' selected':' available':', '+herb.where))
     if(refined)mounting(g,x,y,i,on,known)
     else if(on){
      g.save();g.translate(x,y);g.rotate(i%2?.048:-.03)
      oval(g,0,-4,48,38,'#bd472616')
      g.beginPath();g.ellipse(0,-4,46,39,0,0,2*PI);g.lineWidth=1.7;g.strokeStyle='#a33c29';g.stroke()
      g.restore()
     }
     specimen(g,i,x,y-6,68,(i-1.5)*.14,known?1:.29)
     text(g,herb.name,x,y+43,20,on?'#8c281d':'#463322',158)
     text(g,known?(on?'In the pot':'In the jar'):herb.where,x,y+62,16,on?'#8c281d':'#734229',154)
    })
    line(g,517,364,834,364,'#90582774')
    {
     const action=brewing?'Finish the pour':back?'Back to kettle':'Take to kettle'
     const str=brewing?'Finish the current cup first':title(tea,bits,special)
     text(g,str,673,384,19,ink,318)
     if(bits){
      text(g,'Clear',562,427,19,'#673827')
      px(561,427,91,54,10,'Clear both sprigs')
      line(g,539,440,584,439,'#673827')
     }
     const x=bits?722:674
     px(x,425,214,55,9,action)
     g.save();g.translate(x,426);g.rotate(-.012)
     box(g,-107,-20,214,40,'#542918')
     box(g,-106,-20,212,38,ink)
     for(const offset of [-17,15])box(g,-106,offset,212,1,'#dfb467')
     text(g,action,0,-1,22,'#ffebc3',196)
     g.restore()
    }
    if(drag)specimen(g,drag.id-3,drag.x,drag.y-10,66,.24)
    if(keys){
     const f=hits.find(o=>o.id===focus)
     if(f){
      for(const i of [-1,1])for(const j of [-1,1]){
       const x=f.x+i*(f.w/2-4),y=f.y+j*(f.h/2-4)
       line(g,x,y,x-i*12,y,'#9d311a',2.7)
       line(g,x,y,x,y-j*12,'#9d311a',2.7)
      }
     }
    }
    status.textContent=[hits.find(o=>o.id===focus)?.label,kind.name,description(bits),details||e?.memo||kind.hint].filter((w,i,all)=>w&&all.indexOf(w)===i).join('. ')
   }
   function draw(){
    const narrow=root.clientWidth/root.clientHeight<1.03
    if(vertical!==narrow){
     vertical=narrow
     canvas.width=vertical?640:1280;canvas.height=vertical?1312:720
     canvas.className=vertical?'stack':''
    }
    const c=canvas.getContext('2d')
    c.imageSmoothingEnabled=false
    g.save()
    g.setTransform(4/3,0,0,4/3,0,0)
    g.imageSmoothingEnabled=false
    paint()
    g.restore()
    if(vertical){
     c.drawImage(g.canvas,60,0,566,656,0,0,640,656)
     c.drawImage(g.canvas,654,0,566,656,0,656,640,656)
    }else c.drawImage(g.canvas,0,0)
   }
   function point(x,y){
    const r=canvas.getBoundingClientRect()
    x=(x-r.left)/r.width;y=(y-r.top)/r.height
    if(vertical){
     x=(x*566+(y>=.5?654:60))*.75
     y=(y*2%1)*492
    }else{x*=960;y*=540}
    return {x,y}
   }
   function hit(u,v){
    const {x,y}=point(u,v)
    return hits.find(o=>Math.abs(o.x-x)<o.w*.5&&Math.abs(o.y-y)<o.h*.5)
   }
   let down,drag=null
   canvas.onpointerdown=e=>{
    if(e.button)return
    down=hit(e.clientX,e.clientY)
    if(down)canvas.setPointerCapture(e.pointerId)
   }
   canvas.onpointerup=e=>{
    const h=hit(e.clientX,e.clientY)
    const previous=drag
    drag=null
    if(down&&h&&down.id===h.id){keys=false;focus=h.id;pick(h.id)}
    else if(previous&&h&&h.id<3){
     // Drop a pressed specimen directly on any tea tin.
     tea=h.id;changed=true;keys=false;focus=tea
     if(bits&(1<<(down.id-3)))pick(h.id)
     else pick(down.id)
    }else if(previous)draw()
    down=null
   }
   canvas.onpointermove=e=>{
    canvas.style.cursor=hit(e.clientX,e.clientY)?'pointer':'default'
    if(down&&down.id>=3&&down.id<7&&(d.foraged&(1<<(down.id-3)))){
     const p=point(e.clientX,e.clientY)
     if(drag||Math.hypot(p.x-down.x,p.y-down.y)>55){
      drag={id:down.id,...p}
      draw()
     }
    }
   }
   canvas.onpointercancel=()=>{down=null;drag=null;draw()}
   canvas.setAttribute('aria-label','Tea blends. Tap a jar, up to two pressed sprigs, then the kettle. Use arrows and Enter to choose.')
   canvas.focus({preventScroll:true})
   const ob=new ResizeObserver(draw);ob.observe(root);draw()
   return {destroy(){
    if(changed&&!brewing){
     d.teaBase=tea;d.teaMix=bits
     if(paused){paused.tea=tea;paused.bits=bits}
    }
    ob.disconnect()
   },key(e){
    const k=e.key.toLowerCase()
    if(k==='escape'||k==='tab'||e.target?.tagName==='BUTTON')return false
    if(k.startsWith('arrow')){
     const n=hits.findIndex(o=>o.id===focus),dir=k==='arrowup'||k==='arrowleft'?-1:1
     focus=hits[(n+dir+hits.length)%hits.length].id
     keys=true;draw();return true
    }
    if(['e',' ','enter'].includes(k)){
     if(!e.repeat)pick(focus)
     return true
    }
    return false
   }}
  }))
 }
 return {assets,specimen,book,sealMark,cover,infusion,taste,title,record,steepTime}
})()
