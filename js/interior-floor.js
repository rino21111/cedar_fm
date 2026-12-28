/* The deck doors and windows cast light across two different surfaces.
   Draw on the 1280 x 720 stage. Actor lighting uses 960 x 540 coordinates. */
window.InteriorFloor=(()=>{
 'use strict'
 const {min,max,round,sin,abs}=Math
 const clamp=v=>max(0,min(1,v))
 const kitchen=new Path2D(`
 M0 475L44 395H62L103 331H280V338H1197L1226 388H1240L1280 472V720H0Z
`)
 const music=new Path2D(`
 M0 462L42 394H61L90 349H134V372H145V350H165V341H373V330H407V372H419V340H433V330H450L455 320H813V331H824V345H833V331H847L852 348L860 331H1075V345H1085V330H1100V345H1109V331H1183V345H1192V331H1197L1225 387H1241L1280 467V720H0Z
 M165 341H219V348L214 353L218 381L221 384V394H213L211 384L204 387L198 389V403H189V389L179 387L170 383V394H162V384L164 381L167 353L165 348Z
 M176 355H187V366L180 367L173 370Z M198 355H206L210 370L203 367L198 366Z
 M173 376L179 372L188 371V383L180 381Z M198 371L206 372L210 376L205 381L198 383Z
 M1061 393Q1064 361 1097 352V344H1109V340Q1198 340 1206 438V508H1196V438Q1192 361 1115 349Q1136 360 1138 394Q1105 413 1061 393Z
 M187 524L193 505H254L259 497H267V474L316 473L319 499H324V522H329V550H187Z
 `)
 const aperture={
  kitchen:[251,.66,.00084,[[96,109],[121,143],[316,353],[376,404],[442,500],[520,549],[583,611],[625,652]]],
  music:[240,-.66,.00106,[[355,389],[419,452],[477,511],[537,594]]]
 }
 function rect(g,x,y,w,h,ink){
  g.fillStyle=ink;g.fillRect(round(x),round(y),round(w),round(h))
 }
 function pool(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const gradient=g.createRadialGradient(0,0,0,0,0,1)
  gradient.addColorStop(0,c);gradient.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=gradient;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 function wash(g,top,bottom,colors){
  const brush=g.createLinearGradient(0,top,0,bottom)
  colors.forEach((c,i)=>brush.addColorStop(i/(colors.length-1),c))
  return brush
 }
 // Equal depths in floor space, progressively wider at the camera.
 const edge=(x,y)=>round(627+(x-627)*(1+(y-335)/1090))
 const row=z=>round(335+z/(1-z/1090))
 function tile(g,night){
  const clay=night?['#784537','#653338']:['#fcc17a','#d4854b']
  const dark=night?'#462531':'#9f5835',cream=night?'#eda1734a':'#fff1b792'
  rect(g,0,327,1280,393,dark)
  for(let j=-1;row(j*27)<720;j++){
   const top=row(j*27),end=row((j+1)*27)
   for(let i=0;i<31;i++){
    const x=(i-15)*48+603,parity=(i+j+2)%2
    const k=(i*17+j*31+57)%11
    g.fillStyle=clay[parity]
    for(let y=top+1;y<end;y++){
     const a=edge(x,y),b=edge(x+48,y),radius=y===top+1||y===end-1?2:1
     g.fillRect(a+radius,y,b-a+1-radius*2,1)
    }
    const a=edge(x,top+1),b=edge(x+48,top+1)
    rect(g,a+3,top+1,b-a-5,1,cream)
    rect(g,edge(x,end)+3,end-1,edge(x+48,end)-edge(x,end)-5,1,'#4e1e2824')
    if(k<5)rect(g,a+6+k*4,top+3+(k%3),k+2,1,'#ffdfa34b')
    if(k===3||k===8)rect(g,a+26,top+19,6,1,'#63302c1b')
    if(i%3===0&&j%3===1){
     // A small fired slip inlay sits across the four corners.
     const middle=edge(x,top)
     for(let dy=-4;dy<=4;dy++){
      const w=round((4-abs(dy))*1.42)
      rect(g,middle-w,top+dy,2*w+1,1,night?'#c07847':'#ffdd98')
      if(w>1)rect(g,middle-w+2,top+dy,2*w-3,1,night?'#532535':'#a5502a')
     }
    }
   }
  }
  rect(g,0,327,1280,393,wash(g,330,720,night?['#1a10387c','#200f324b','#34192b2f','#17112c69']:['#62233145','#f6943514','#f9a44212','#76332446']))
  if(night){
   // Glazed tile gives back each pane in broken runs, and none in the grout.
   const grout=new Set();for(let j=0;row(j*27)<720;j++)grout.add(row(j*27))
   for(const x of [492,667,825])for(const d of [-20,20])
    SceneRaster.shine(g,x+d,340,446,17,['#33509f','#3f68c4','#5c92ea','#9ccdf2'],{level:.8,rise:9,lean:(x+d-627)/1090,skip:v=>grout.has(v)})
   pool(g,150,339,146,76,'#ff9037ac')
   pool(g,1164,350,145,248,'#ff8b3385')
   pool(g,258,556,225,215,'#ff7a1e88')
  }else pool(g,667,514,595,372,'#ffe3874e')
  // The toe kicks shade the first course, even at midday.
  rect(g,277,336,941,15,wash(g,337,350,['#30142b9c','#5623312c','#4c182300']))
  pool(g,257,364,42,11,'#2b1424ba')
  pool(g,239,370,29,4,'#83412c63')
 }
 function boards(g,night){
  const stain=night?['#4a2630','#623033','#773728','#4d2229']:['#703627','#ae5e37','#ab562d','#803629']
  rect(g,0,310,1280,410,wash(g,320,720,stain))
  // Bookmatched walnut in a staggered running bond. Grain and end
  // joints stop at the same bevel instead of crossing other boards.
  for(let j=0;row(j*19-15)<720;j++){
   const top=row(j*19-15),end=row(j*19+4)
   for(let i=0;i<8;i++){
    const u=i*231-310+(j*87)%231,k=(j*7+i*17)%13
    const x=edge(u,top),w=edge(u+231,top)-x
    g.fillStyle=['#40132b20','#ffc26a0e','#f59c381a','#32122929','#ef924c11'][k%5]
    for(let y=top;y<end;y++){
     const a=edge(u,y),b=edge(u+231,y)
     g.fillRect(a,y,b-a,1)
    }
    for(let y=top+1;y<end;y++){
     const a=edge(u,y)
     rect(g,a,y,1,1,'#32132b98');rect(g,a+1,y,1,1,'#ffc17344')
    }
    for(let h=0;h<5;h++){
     const r=k+17*h,y=top+3+(r*19+7*h)%(end-top-5)
     const a=x+15+(r*29)%max(1,w-115),length=11+r%62
     const ink=h%3?'#3d192733':'#ffcb7b38'
     rect(g,a,y,length,1,ink)
     rect(g,a+length,y+(k%2?1:-1),9+(r*5)%21,1,ink)
    }
    if(k===3||k===11){
     const cx=x+73+(k*2),cy=round((top+end)/2)
     for(const sign of [-1,1]){
      rect(g,cx-13,cy+sign*2,26,1,sign>0?'#ffb96459':'#47182544')
      rect(g,cx-6,cy+sign*3,13,1,'#5e1d274f')
     }
     rect(g,cx-4,cy,8,2,'#4015227c');rect(g,cx-22,cy+1,11,1,'#63233788')
    }
   }
   rect(g,0,top,1280,1,night?'#211328bc':'#441b27b8')
   rect(g,0,top+1,1280,1,night?'#fa9d4131':'#ffc77660')
  }
  pool(g,176,382,219,170,night?'#ff7a1dac':'#ffa03c57')
  pool(g,1084,457,202,159,night?'#f9792fc1':'#ff9a405a')
  // Diffuse reflection below the glass doors. Broken runs of light
  // follow the grain and disappear further from the threshold.
  pool(g,627,332,380,318,night?'#2a479670':'#90b4e070')
  const glints=night?['#5673b8','#3c5fae','#2c4684']:
   ['#94daff','#95a857','#addbf1','#78bbdf','#dce897','#8ed5f7','#ffdda2','#a2daf7']
  for(let j=0;j<8;j++){
   const u=467+43*j,w=27+j%3*5
   for(let y=320;y<546;y++){
    const d=y-320,k=round(3*sin(y*2+j)+2*sin(y*.58+j))
    const x=u+k+(u-632)*d*.00062
    g.globalAlpha=clamp(1-d/(155+34*(j%3)))*(.56+.10*sin(y*1.11+j)+.09*sin(y*1.36))
    rect(g,x,y,w,1,glints[j%glints.length])
    if((y+3*j)%7===0)rect(g,x+4,y,14,1,night?'#5f7fc4':'#fff4d9')
    if(d%21<2)rect(g,x,y,w+4,1,'#3d244779')
   }
  }
  g.globalAlpha=1
  g.fillStyle='#29122b60'
  g.fill(new Path2D('M87 348H447L397 376H106Z M813 326H1199L1191 348L1074 356H802Z M165 670H328L310 683H137Z'))
  for(const [x,y,w,h] of [[267,346,209,36],[131,371,29,6],[409,371,27,6],[192,391,51,14],[952,340,157,15],[1151,341,79,12],[251,674,100,14]]){
   pool(g,x,y,w,h,'#180f23ad')
  }
 }
 // Light and reflections are cached separately. The rain can come in
 // gradually without redoing the grain, joinery or perspective grid.
 const sun=new Map()
 function paper(){
  const tile=document.createElement('canvas')
  tile.width=1280;tile.height=720
  return tile.getContext('2d')
 }
 function rays(room){
  const cook=room==='kitchen',g=paper()
  g.clip(cook?kitchen:music,'evenodd')
  // Keep projecting light behind the seats, counter, rug and lamp.
  g.beginPath()
  if(cook){
   g.moveTo(108,331);g.lineTo(229,331);g.lineTo(229,398)
   g.lineTo(193,398);g.lineTo(193,403);g.lineTo(88,403);g.closePath()
   g.moveTo(256,339);g.lineTo(1178,339);g.lineTo(1240,412);g.lineTo(1240,600)
   g.lineTo(1129,600);g.lineTo(1107,437);g.lineTo(1040,437);g.lineTo(1040,399)
   g.lineTo(943,399);g.lineTo(943,437);g.lineTo(885,437);g.lineTo(885,720)
   g.lineTo(357,720);g.lineTo(357,442);g.lineTo(276,368);g.closePath()
  }else{
   g.moveTo(455,320);g.lineTo(813,320);g.lineTo(800,502);g.lineTo(754,502)
   g.lineTo(768,720);g.lineTo(411,720);g.lineTo(405,490);g.lineTo(202,448)
   g.lineTo(233,382);g.lineTo(422,382);g.lineTo(422,349);g.closePath()
  }
  g.clip()
  const [base,slope,spread,panes]=aperture[room]
  const project=(u,y)=>round(u*4/3+(slope+(u-350)*spread)*(y-base*4/3))
  const color=wash(g,335,720,cook?['#fff6ad','#ffdc78','#ffb953']:['#5e6a50','#5a6048','#4a4c38'])
  const canopy=cook&&SceneRaster.dapple(SceneRaster.pens(g).noise)
  for(const [a,b] of panes){
   const distance=cook?(a===376?515:a===583?499:752):(a===419?512:a===355?425:a===537?744:622)
   for(let y=round(base*4/3);y<distance;y++){
    const x=project(a,y),w=project(b,y)-x
    const d=y-base*4/3
    const power=clamp((distance-y)/112)*clamp((d-2)/14)
    g.globalAlpha=power
    rect(g,x-6,y,w+12,1,cook?'#ffb64514':'#5a604814')
    rect(g,x-2,y,w+4,1,cook?'#ffd65e28':'#5a60483c')
    g.globalAlpha=power*(cook?.32:.35+.65*clamp(d/170))
    rect(g,x,y,w,1,color)
    if(cook&&!(y%2)&&d<229){
     // Project gaps in the cedar boughs through each actual pane. A
     // broad patch behind the sink tapers to flecks near the chairs.
     const reach=clamp((220-d)/145)
     for(let u=x;u<x+w;u+=3){
      const z=u-d*(.87+(a-350)*spread)
      const leaf=canopy(z/33,y/22)+.62*canopy(z/13,y/7)+.25*canopy(z/5,y/3)
      if(leaf<-.08)continue
      const hot=leaf>.2
      g.globalAlpha=power*reach*(hot?.91:leaf>.08?.63:.3)
      rect(g,u,y,3,2,hot?'#fff7bc':leaf>.08?'#ffdf72':'#ffc147')
     }
    }
    g.globalAlpha=power
    if(cook)rect(g,x+1,y,1,1,'#fff7b251')
    if(cook&&(y+a)%23===0)rect(g,x+3,y,min(w-5,12+(y%13)),1,'#fff1aa5f')
   }
  }
  // The booth and the crokinole table hold the light back on either side.
  if(cook)for(let i=0;i<32;i++){
   g.globalAlpha=1-i/32
   for(const x of [357+i,884-i]){
    g.save();g.globalCompositeOperation='destination-out'
    rect(g,x,604,1,116,'#000');g.restore()
   }
  }
  // The music room has only a few boughs at the top of the panes.
  g.globalCompositeOperation='destination-out'
  g.globalAlpha=1
  if(!cook)for(let i=0;i<36;i++){
   const x=round(180+((i*103)%760)),y=round(353+(i*23)%94)
   const w=5+(i*7)%29
   for(let v=-5;v<=5;v++){
    const span=round(w*(1-abs(v/6)))
    rect(g,x-v*1.6-span,y+v,span*2,1,i%4?'#0006':'#000b')
   }
  }
  return g.canvas
 }
 function paint(g,key){
  const cook=key==='kitchen'||key==='kitchen-night'
  const room=cook?'kitchen':'music'
  g.save();g.clip(cook?kitchen:music,'evenodd')
  if(cook)tile(g,key==='kitchen-night')
  else boards(g,key==='music')
  g.restore()
  if(!sun.has(room))sun.set(room,rays(room))
 }
 function light(g,s,eye,t,night){
  const cook=s.room==='kitchen'
  g.save()
  // The sun leaves the floor as the windows go dark.
  const warmth=(1-s.rain*.96)*(1-WeatherArt.hour(s).night)
  if(!night){
   g.globalAlpha=warmth
   // Dodged onto the boards, so they warm up and their seams stay dark.
   if(!cook)g.globalCompositeOperation='color-dodge'
   g.drawImage(sun.get(s.room),0,0)
   g.globalCompositeOperation='source-over'
   // Small pools of sun shift under the needles as the boughs move.
   // Confine them to the angle and width of their own window opening.
   const [base,slope,spread,panes]=aperture[s.room]
   for(let i=0;i<46;i++){
    const [a,b]=panes[(cook?2:0)+(i%(panes.length-(cook?2:0)))]
    const phase=t*1.62+i*3.41
    const y=361+(i*37)%73
    const u=a+(b-a)*(.33+(i*17%32)*.01)
    const x=round(u*4/3+(slope+(u-350)*spread)*(y-base*4/3)+sin(phase)*3)
    if(cook?x>938:x<446)continue
    g.globalAlpha=warmth*(cook?.34:.14)*(.6+.4*sin(phase*.66))
    for(let j=-2;j<=2;j++){
     const width=round((4-abs(j))*(2+sin(i*3)))
     rect(g,x+round(j*slope)-width,y+j,width*2,1,'#fff6ae')
    }
   }
  }
  // Reflections of the moving stile and the opened kitchen threshold.
  if(eye.slide){
   const f=eye.slide**2*(3-2*eye.slide)
   if(cook){
    g.globalAlpha=f*(night?.35:warmth*.55)
    g.fillStyle=wash(g,330,402,night?['#5478c4','#264aa400']:['#fffab6','#ffdf7600'])
    g.fill(new Path2D('M111 331H207L208 401H122L93 372Z'))
   }else{
    const x=round((604-118*f)*4/3)
    for(let y=320;y<465;y++){
     const a=x+round((x-627)*(y-320)/1090)
     g.globalAlpha=clamp(1-(y-320)/142)*.46
     rect(g,a-3,y,6,1,'#20142c')
     rect(g,a+3,y,1,1,night?'#92b8ff':'#ffdf96')
    }
   }
  }
  g.restore()
 }
 return {paint,light,aperture}
})()
