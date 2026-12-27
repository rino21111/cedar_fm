/* Bedroom carpentry. Draw the return walls, shelves and drawer faces on
   the room's 1280 x 720 grid, before placing the ivy and the live props. */
window.BedroomJoinery=(()=>{
 'use strict'
 // From shaded cedar to the reflected edge of a freshly planed board.
 const stains={
  'bed-day':['#211322','#45202a','#602e26','#7a3a26','#914729','#ac5528','#cb692b','#e08a3b','#ffb951','#ffe28a'],
  'bed':['#201420','#421d24','#582623','#753020','#903d21','#aa4a23','#cd6226','#e5782c','#ffad3f','#ffda77'],
  'bed-night':['#110f20','#291320','#401b1a','#562318','#702b17','#8e3615','#b64c17','#d56c22','#f89b32','#ffcb65']
 }
 function paint(g,key,d,jacket){
  const p=stains[key],night=key==='bed-night'
  const dark='#200e2145',honey=night?'#ff873129':'#ffce7140'
  function box(x,y,w,h,tone){g.fillStyle=p[tone]||tone;g.fillRect(x,y,w,h)}
  function mask(path){g.save();g.clip(new Path2D(path),'evenodd')}
  function wash(x,y,w,h,a,b){
   const color=g.createLinearGradient(x,y,x,y+h)
   color.addColorStop(0,p[a]);color.addColorStop(1,p[b]);box(x,y,w,h,color)
  }
  function glow(x,y,r,ink){
   const light=g.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,ink);light.addColorStop(1,ink.slice(0,7)+'00')
   box(x-r,y-r,2*r,2*r,light)
  }
  function peg(x,y){
   box(x,y,4,4,1);box(x+1,y,2,3,3);box(x,y+4,4,1,honey)
  }
  // Small runs of grain follow the join, with a stop before either end.
  function grain(x,y,w,h){
   for(let i=0;i<w/29;i++){
    const a=x+3+(i*83+y)%Math.max(1,w-20),b=y+2+(i*17+x)%Math.max(1,h-5)
    box(a,b,Math.min(w+x-a-3,9+i*7%37),1,i%2?honey:dark)
   }
  }
  // Cast light into the wall recess, preserving the switch, sconces,
  // landscape, window trim, socket, fan guard and trailing wire. The boards
  // run on behind the potted plant, which is drawn live in front.
  mask('M90 33H371V215H362V237H354V299H349V210H126L122 216L117 198L125 193L128 186L137 177V192H164L177 179L157 159L149 151H90Z '+
   'M90 152H138L124 170L117 172L108 178V193L114 198V216L90 251Z '+
   'M251 53H344V171H251Z M1011 33H1194V296H1087V269H1066V296H1028V273L1043 261L1050 244L1048 223L1033 205L1011 202Z M1059 63H1147V180H1059Z')
  for(const x of [90,1011]){
   const w=x===90?281:183
   wash(x,33,w,101,2,4)
   wash(x,134,w,166,4,3)
   if(x===90){
    glow(156,190,111,night?'#ff7700cf':'#ffa635ab')
    glow(156,186,51,night?'#ffc21ada':'#ffc944b1')
   }
   glow(x===90?80:1208,107,139,night?'#ff6b0fd6':'#ff8508b8')
   for(let i=0;i<w;i+=20){
    const u=x+i
    box(u,33,20,269,['#2f0f2214','#ee842217','#41152621','#ffb55009'][i/20%4])
    box(u,33,1,269,'#24101cb5');box(u+1,33,1,269,honey)
    for(let k=0;k<4;k++){
     const a=u+4+k*4,b=37+(u*13+k*79)%208
     box(a,b,1,20+(k*41+u)%38,k%2?'#61211640':'#ffca6627')
    }
    if(i%80===20){
     const y=54+i%91
     box(u+9,y,2,9,dark);box(u+8,y+2,4,5,dark);box(u+7,y+3,1,6,honey)
    }
   }
   box(x,33,w,5,dark)
  }
  for(const [x,y,w,h] of [[253,54,90,116],[1061,65,85,113],[90,139,142,12],[127,210,221,16]]){
   box(x+3,y+4,w,h,'#200f2270');box(x+6,y+7,w,h,dark)
  }
  // The planter and its lower leaves shade the boards they stand against.
  glow(1150,262,64,'#180b1b8c')
  g.restore()

  // Continuous lintel with recessed pins over each post.
  mask('M0 0H58V32H0Z M90 0H1194V32H90Z M1224 0H1280V32H1224Z')
  wash(0,0,1280,8,1,0)
  box(0,8,1280,3,0)
  wash(0,11,1280,21,3,4)
  box(0,11,1280,1,5);box(0,29,1280,2,3);box(0,31,1280,1,1)
  glow(72,49,77,'#ff8c222e');glow(1208,49,77,'#ff8c222e')
  grain(0,12,1280,17)
  for(const x of [98,376,462,810,1000,1183,1234]){
   peg(x,17);box(x-3,29,12,1,honey)
  }
  g.restore()

  // HouseEnds draws the return posts and their lanterns.
  // Baseboard behind the potted plant, up to the doorway post.
  box(1168,296,26,16,1);box(1168,297,26,13,3);box(1168,297,26,1,6)
  window.HouseEnds?.paint(g,night,'bed')
  const patch=SceneRaster.shape(g)(0,0)
  // Book cloth, paper fore edges, short titles and stamped spine marks.
  const cloth=['#535d36','#344660','#a44727','#bd7a39','#254353','#e0ad6d','#784036','#385155','#9e552a']
  function shelf(left,base,width,heights){
   const low=base===645,top=base-(low?56:45)
   box(left,top,width,base-top,0)
   box(left,top+2,width,base-top-2,night?'#24141a':'#38222a')
   let x=left+2
   // Leave room for two slipped volumes against the right stile.
   if(low)width-=34
   for(let i=0;i<heights.length;i++){
    const w=Math.round((width-4-x+left)/(heights.length-i))+(i===heights.length-1?0:(i*7+left)%3-1)
    const h=heights[i],y=base-h,k=(i*5+left+Math.floor(i/4)+(base===141?4:0))%cloth.length
    const foil=k===5?'#733a2b':i%3?'#c99a55':'#e4b576'
    // Four steps at the top turn the row into the depth of the case.
    for(let j=1;j<=4;j++){
     box(x+j,y-j,w-1,1,j===4?0:cloth[k])
     box(x+1+j,y-j,w-3,1,j===2?'#ffcd8b80':'#28112360')
    }
    box(x,y,w-1,h,cloth[k]);box(x,y,1,h,honey);box(x+w-2,y,1,h,dark)
    if(i%3!==2)box(x+1,y+1,w-3,1,foil)
    if(i%4)box(x+1,base-4,w-3,1,foil)
    if(i%5===2){
     box(x+2,y+2,w-5,h-6,i%2?dark:honey)
     box(x+3,y+5,1,Math.min(h-10,15),foil)
    }else if(i%3===1){
     box(x+2,y+6,w-5,8,foil)
     box(x+3,y+8,w-7,1,cloth[k]);box(x+3,y+10,w-7,1,cloth[k])
    }else{
     const mid=x+Math.floor(w/2)-1
     box(mid,y+5,1,5,foil);box(mid-1,y+6,3,2,foil)
     if(i%2)box(mid,base-11,1,3,foil)
     if(i%4===0)box(mid-1,y+13,3,1,foil)
    }
    box(x,base-9,w-1,7,'#2c112728')
    x+=w
   }
   if(low){
    width+=34
    for(const [u,v,w,h,dx,ink] of [[302,644,8,36,12,'#5d6942'],[311,644,10,42,15,'#94452c']]){
     patch(p[0],u-1,v,u+dx-1,v-h-1,u+w+dx+4,v-h-3,u+w+1,v+1)
     patch('#c59464',u+dx,v-h,u+dx+4,v-h-2,u+w+dx+3,v-h-2,u+w+dx,v-h)
     patch(ink,u,v,u+dx,v-h,u+w+dx,v-h,u+w,v)
     for(let i=0;i<h;i++){
      const t=u+Math.round(i*dx/h)
      box(t,v-i,1,1,honey);box(t+w-1,v-i,1,1,dark)
      if(i===h-3||i===4||i===6)box(t+1,v-i,w-2,1,'#cb9957')
      if(i>=h-17&&i<h-7)box(t+4,v-i,1,1,'#ddad64')
     }
    }
   }
   if(night)box(left,top,width,base-top,'#2911265c')
   box(left,base-2,width,2,dark)
  }
  shelf(92,79,139,[29,34,32,35,30,29,34,28,32,33,31,35,36])
  shelf(92,141,139,[38,34,32,33,33,34,26,32,38,34,30,28,35])
  for(const y of [79,141]){
   box(90,y,142,10,0);wash(91,y+1,140,7,5,3)
   box(92,y+1,138,1,7);box(96,y+4,2,2,2);box(224,y+4,2,2,2)
  }
  // The binocular strap hangs in front of the books until picked up.
  mask('M160 588H338V654H160Z'+(d.binoculars?'':' M200 589H210V608H216V589H224V614L218 619H205L200 611Z'))
  shelf(161,645,177,[45,41,43,45,39,37,41,46,44,39,35,45,42])
  wash(161,645,177,8,4,2);box(161,645,177,1,7)
  g.restore()
  mask('M167 539H348L344 581H155Z'+(d.binoculars?'':' M169 537H227L233 552V570L225 582H198L204 575L170 571Z'))
  wash(155,539,194,42,6,5)
  box(158,539,190,1,7);box(156,579,190,1,7)
  grain(163,542,178,36)
  // The feet of the field glasses leave the varnish a little darker.
  for(const [x,y] of [[184,567],[211,568]]){
   patch(d.binoculars?'#641a2514':'#34111d8a',x-15,y,x-5,y-5,x+15,y-2,x+14,y+4,x+4,y+8,x-10,y+6)
   box(x-8,y+6,13,1,honey)
  }
  for(const [x,y,w] of [[164,573,19],[225,542,23],[247,571,13],[289,567,32],[308,553,11]]){
   box(x,y,w,1,dark);box(x-3,y+1,w-5,1,honey)
  }
  g.restore()

  // Rails and narrow brass-set drawers, including the open linen drawer.
  function rail(x,y,w,h){
   wash(x,y,w,h,5,3);box(x,y,w,2,7);box(x,y+h-1,w,1,1)
   grain(x,y+2,w,h-3);peg(x+4,y+5);peg(x+w-9,y+5)
  }
  rail(128,211,217,10)
  rail(67,432,257,15)
  function pull(x,y){
   const widths=[2,4,5,6,6,6,6,5,4,2]
   widths.forEach((w,i)=>box(x-w+3,y+i-2,w*2,1,'#240d2099'))
   for(let i=0;i<10;i++){
    const w=widths[i]
    box(x-w,y+i-5,w*2,1,0)
    box(x-w+1,y+i-5,w*2-2,1,i<2?8:i<5?7:i<7?6:3)
   }
   box(x-3,y-3,4,2,8);box(x-2,y-3,2,1,9);box(x+3,y+1,1,2,7)
  }
  function drawer(x,y,w,h){
   wash(x,y,w,h,4,5);box(x,y,w,2,3);box(x,y+2,w,1,6);box(x,y+h-2,w,1,6)
   grain(x+2,y+3,w-4,h-6)
   if(w<90)pull(x+Math.floor(w/2),y+13)
   else{pull(x+27,y+14);pull(x+w-25,y+14)}
  }
  drawer(363,266,71,24)
  drawer(869,543,178,25)
  drawer(869,570,178,24)
  mask('M870 616H943L949 624H966L971 644L984 645L1015 635V615H1047V646H870Z')
  drawer(870,617,177,29)
  g.restore()
  // The mirror, jewellery box, recorder and cable occupy separate
  // parts of the dresser. Leave their contact shadows on the same plane.
  // Every edge follows an object, so the varnish never stops in mid-air.
  const jewelBox='M874 503H912L917 514V527H877L874 515Z'
  const deckShape='M924 502H969V497L974 501L976 505L982 508V519L980 522L955 527H944L943 529H936L925 513Z'
  const phones='M983 507V490L985 480L990 473L998 468L1003 467H1012L1021 469L1028 473L1034 482L1036 490L1034 498L1031 503L1027 512L1021 516H1015L1011 522L1003 528L996 530H990L985 526L983 521L985 518L994 517L999 512H990Z'
  const phonesGap='M992 485L995 481L1003 478H1015L1025 483L1029 488V494L1024 490H1016L1010 494L1006 500L1005 510L1009 514H1004L1003 511L1004 500L1003 490L1000 487Z'
  const cordGap='M986 523L989 521L999 516H1009L1005 521L999 525H992L988 524Z'
  g.save()
  g.clip(new Path2D('M855 479H889V492L892 496V502H969V495H972V479H1046L1054 532H864Z '+jewelBox+
   (d.recorder?'':deckShape+phones+phonesGap+cordGap)),'evenodd')
  wash(855,479,199,54,6,7);grain(859,480,189,50)
  g.translate(3,2)
  g.fillStyle='#34111d5c'
  g.fill(new Path2D(jewelBox))
  if(!d.recorder){
   g.fill(new Path2D(deckShape))
   g.fill(new Path2D(phones+phonesGap+cordGap),'evenodd')
  }
  g.restore()
  box(863,533,189,1,7);box(867,536,181,1,5)
  if(d.recorder){
   box(981,489,43,1,dark);box(989,490,32,1,honey);box(933,511,28,1,dark)
   box(962,523,57,1,dark);box(978,524,38,1,honey)
  }

  // Upholstery picks up the blue window light by day and the warmer
  // lamp shadows at either end of the day. Leave the piping in place.
  const tint=(day,dawn,evening)=>night?evening:key==='bed'?dawn:day
  function shape(color,path){g.fillStyle=color;g.fill(new Path2D(path))}
  function seam(color,path){g.strokeStyle=color;g.lineWidth=1;g.stroke(new Path2D(path))}
  const blue=tint('#617ba7','#62668d','#383752')
  const indigo=tint('#324973','#383e63','#1e1e35')
  const ivory=tint('#ffe3b4','#ffd696','#efac58')
  const cream=tint('#e7ae7e','#dc8c59','#bc6036')
  mask('M100 542H155L162 546L152 577L150 635L140 668H22L20 664L21 649L52 575L58 580L64 580L82 568L104 559L104 551Z')
  box(18,540,149,130,blue)
  box(18,654,128,17,indigo)
  box(21,654,124,1,'#b5d7fc55')
  shape('#1d214067','M21 667L42 664L117 665L142 663L138 670H21Z M42 589L54 560L106 545L109 562L82 572L62 585Z')
  if(!night){
   shape('#f8e2f359','M39 608L52 601L70 599L59 611L52 612L48 637L38 631Z M72 616L89 601L111 612L124 617L135 628L118 631L102 627L72 645L59 647Z')
   shape('#fce4ec2c','M53 608L63 604L51 628L46 628Z M79 623L100 611L125 621L119 627L104 623L85 634Z')
  }
  shape('#24234942','M44 600L57 561L102 541H162L162 547H113L110 555L101 562L86 566L69 581L58 585L51 588Z M144 571L164 537V655H131L141 650L145 618L142 610L149 574Z')
  // Tuft seams recede slightly towards the back of the cushion.
  for(let i=0;i<5;i++){
   const x=42+22*i
   seam('#21254962','M'+x+' 654l4 -20l3 -17l11 -22l6 -22l4 -12')
   box(x,656,1,9,'#bfd4f43b')
  }
  for(const [x,y,w] of [[54,573,100],[45,593,108],[36,615,115],[26,635,123]]){
   box(x,y,w,1,'#2028485c')
   for(let u=x+9;u<x+w-6;u+=23){
    shape('#20234451','M'+u+' '+y+'l-6 -3l5 1l4 -4l-1 4l6 2l-5 1l-2 4l-1 -3l-6 1Z')
    box(u-1,y,3,2,indigo)
    box(u+1,y+2,5,1,night?'#e4ecff23':'#e4ecff42')
    box(u+4,y-3,9,1,'#ebeeff21')
   }
  }
  g.restore()
  // Woven border on the loose cushion, with two pinched corners.
  mask('M41 524L63 514L80 501L85 506L102 551L103 557L83 565L63 578L59 579L52 554Z')
  box(40,500,65,80,ivory)
  shape(cream,'M41 526L52 540L61 571L75 563L89 554L104 553V568L60 584Z')
  shape('#79383956','M72 551L78 559L99 550L106 541L106 560L75 578Z')
  shape('#d18a4e4a','M56 532L65 552L65 566L94 545L89 531L102 549L64 575L53 558Z')
  seam('#9f522ea0','M47 528L66 519L80 508L97 551L79 560L62 571Z')
  shape('#fffac878','M41 523L59 513L82 500L78 507L61 518L50 524L58 528L47 529Z')
  for(const [x,y] of [[57,535],[69,528],[81,521],[62,548],[74,541],[86,534],[67,561],[79,554],[91,547]]){
   seam('#9d492e88','M'+x+' '+y+'l1 -6l5 3l-1 5Z')
  }
  g.restore()
  rail(12,675,136,13)

  // The rail stands against its own boards. They darken towards the shelf,
  // and the clothes throw a shadow a little to the right.
  const recess=g.createLinearGradient(0,405,0,601)
  recess.addColorStop(0,p[4]);recess.addColorStop(.2,p[3]);recess.addColorStop(.75,p[1]);recess.addColorStop(1,p[2])
  box(1069,405,166,196,recess)
  for(let x=1073,n=0;x<1235;x+=21,n++){
   box(x,405,1,196,p[0]);box(x+1,405,1,196,dark);box(x+2,407,1,193,honey)
   for(let y=411+n*17%29;y<592;y+=47){
    box(x+7+n%3*3,y,1,19,dark);box(x+14-n%2*3,y+16,1,13,honey)
   }
  }
  patch('#180f2355',1076,436,1100,420,1226,420,1233,450,1234,540,1200,556,1120,558,1084,552,1076,530)

  // Dress the wooden rail from back to front. The far sleeve of the
  // linen shirt is only visible when the raincoat has been picked up.
  if(jacket){
   const a=SceneRaster.shape(g)(1201,415)
   a(p[0],-33,19,-6,3,-5,-2,5,-2,7,3,29,19,30,27,-33,27)
   a(p[4],-32,20,-4,3,-4,-1,4,-1,6,3,28,20,28,25,-32,25)
   a(p[1],-27,22,-2,6,1,5,25,22)
   a('#210e20',-22,21,-1,7,24,21)
   a(p[7],-29,18,-4,3,-3,0,3,0,6,4,26,19,21,17,1,3,-3,4,-24,17)
   box(1189,437,39,1,6);box(1191,440,36,1,3)
   box(1199,423,1,13,p[0]);box(1201,424,1,12,honey)
  }
  // Thin brass hooks turn over the top of the dowel and back under
  // the collars. The right recess stays visible with the jacket gone.
  for(const x of [1101,1132,1165,1201]){
   const hook=SceneRaster.shape(g)(x,401)
   hook(p[0],-6,-7,-4,-10,0,-10,3,-7,3,3,1,6,1,13,-3,15,-2,5,0,2,0,-6)
   hook(p[7],-4,-8,0,-9,2,-6,2,3,-1,6,-1,12,-2,12,-1,5,0,2,0,-6)
   box(x+1,396,1,5,9);box(x-1,407,1,4,6)
   box(x-4,413,8,2,6);box(x-3,413,4,1,8)
  }
  // Each garment has an ink edge a pixel wide all the way round.
  function cut(color,...points){
   for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]])patch('#17131f',...points.map((n,i)=>n+(i%2?v:u)))
   patch(color,...points)
  }
  // A turned shoulder of the hanger in the open neck, then both collar points.
  function neck(x,color,fold,lining){
   patch('#17131f',x-9,421,x-5,418,x+6,418,x+10,421,x+8,434,x+1,442,x-7,434)
   patch(lining,x-6,421,x+7,421,x+6,432,x+1,439,x-5,432)
   hanger(x)
   patch('#17131f',x-7,417,x-4,419,x-5,428,x+1,439,x-4,446,x-12,432,x-11,424)
   patch(color,x-8,420,x-6,420,x-6,429,x,439,x-4,443,x-11,431,x-10,425)
   patch('#17131f',x+8,417,x+5,419,x+6,428,x+1,439,x+6,446,x+13,432,x+12,424)
   patch(fold,x+9,420,x+7,420,x+7,429,x+2,439,x+6,443,x+12,431,x+11,425)
  }
  function hanger(x){
   patch(p[0],x-2,411,x+3,411,x+7,416,x+8,427,x+5,425,x+1,423,x-4,425,x-7,427,x-6,416)
   patch(p[6],x-1,412,x+2,412,x+6,417,x+7,424,x+3,422,x-2,422,x-6,424,x-5,417)
   patch(p[8],x-1,413,x+1,413,x-3,417,x-4,422,x-5,422,x-5,417)
  }
  const shirt=tint('#e9b393','#d59771','#a26746')
  const chambray=tint('#405885','#3e486e','#292541')
  const shade=tint('#233557','#272b48','#18172c')
  const linen=tint('#f5d8bf','#efbb92','#b47654')
  cut(shirt,1069,483,1076,442,1086,430,1094,421,1108,421,1116,430,1114,490,1106,490,1106,544,1086,545,1078,540,1078,488)
  mask('M1069 483L1076 442L1087 430L1093 444L1097 440L1104 448L1095 486L1105 490V540L1086 545L1078 540V489Z')
  box(1068,426,38,121,shirt)
  shape('#6324385f','M1084 451L1088 465V490H1076L1084 485Z M1092 444H1107V547H1092L1097 501Z')
  for(let y=448;y<548;y+=14){
   box(1068,y,40,2,'#a04d2c75');box(1068,y+3,40,1,'#fff0b964')
  }
  for(let x=1072;x<1107;x+=11){
   box(x,430,2,117,'#9d442964');box(x+3,430,1,117,'#ffefc966')
  }
  g.restore()
  neck(1101,shirt,tint('#cb8a72','#b87a5a','#8a5237'),tint('#7d4436','#6d392b','#43201d'))
  cut(chambray,1097,485,1104,443,1112,430,1124,421,1139,420,1150,428,1152,445,1146,519,1145,544,1132,549,1117,551,1106,548,1106,488)
  mask('M1097 485L1104 443L1121 423L1129 440L1134 438L1140 420L1149 427L1137 444L1130 516L1145 519V544L1133 547L1129 515L1125 548L1117 551L1106 548V488Z')
  box(1096,420,54,132,chambray)
  shape(shade,'M1106 438L1116 451L1124 443L1121 540L1116 552V494L1104 491V480L1113 485L1114 456Z M1134 439L1146 434L1144 548L1133 548Z')
  shape('#749ac04e','M1108 452L1111 474L1101 478L1103 470Z M1110 490L1116 498L1110 542Z')
  g.restore()
  box(1130,441,1,108,'#101426b0')
  for(let y=444;y<488;y+=14)box(1131,y,2,2,'#e5b884')
  seam('#98b3e255','M1098 476L1114 478L1115 454M1109 490V536L1111 548')
  neck(1132,chambray,shade,shade)
  cut(linen,1131,512,1139,445,1149,430,1158,421,1173,421,1182,431,1192,443,1200,514,1186,516,1186,542,1164,543,1152,544,1146,541,1146,515)
  mask(jacket?
   'M1131 512L1139 445L1150 430L1157 444L1166 438L1175 444L1181 431L1192 443L1200 514L1185 516V542L1164 541L1152 544L1146 541V515Z':
   'M1131 512L1139 445L1150 430L1157 444L1166 438L1157 523L1167 526V541L1153 544L1146 541V515Z')
  box(1130,430,71,116,linen)
  shape('#62304262','M1149 443L1153 465L1150 515L1146 540L1144 512Z M1166 438L1179 445L1186 518L1188 546L1176 540L1179 498L1171 458L1168 510L1166 542H1159Z')
  shape('#fff5d635','M1157 458L1154 493L1150 525L1157 515L1159 489Z M1171 486L1175 536L1169 515Z')
  seam('#64384a8c','M1131 505L1148 508L1150 468M1165 441L1162 542M1183 508L1200 505')
  for(let y=451;y<540;y+=15)box(1165,y,2,2,'#864637')
  g.restore()
  neck(1165,linen,tint('#d7ad9b','#cf9878','#94603f'),tint('#8d625e','#7d5148','#4d2f2b'))
  if(!jacket){
   const moss=tint('#77722b','#786025','#54401a')
   const fern=tint('#4c512b','#52472b','#352720')
   cut(moss,1158,514,1167,440,1173,428,1186,418,1194,414,1210,414,1220,419,1229,431,1233,443,1233,523,1229,524,1229,542,1211,547,1191,547,1170,543,1170,523,1159,523)
   mask('M1159 513L1169 439L1180 444L1198 463L1215 444L1227 444L1235 515L1229 516V542L1211 547H1191L1170 543V517Z')
   box(1159,439,78,109,moss)
   shape(fern,'M1169 440L1182 449L1187 464L1179 508L1182 536L1168 543L1165 505L1174 476Z M1217 445H1231L1227 503L1239 511L1235 546L1219 545L1221 527L1213 500L1217 461L1208 469Z')
   shape('#e0b82e57','M1185 455L1196 466L1192 503L1188 509L1189 468Z M1167 447L1173 460L1166 497L1159 511Z M1204 463L1212 454L1207 475Z')
   shape('#fff89624','M1183 464L1189 482L1185 505L1184 521L1183 494Z M1203 477L1207 469L1206 487L1216 507L1207 493Z')
   shape('#19182944','M1170 529L1184 533L1195 530L1196 537L1172 535Z M1203 531L1219 533L1229 529L1229 539Z')
   box(1198,460,2,88,shade);box(1197,460,1,86,ivory)
   box(1196,465,4,6,'#352631');box(1197,466,2,4,'#d8a341')
   seam('#281a29ac','M1188 506L1181 525M1211 506L1219 525M1170 535L1195 538H1214L1228 535M1159 510H1171M1225 509L1235 508')
   seam('#ffdd606c','M1186 505L1178 524M1214 506L1222 524')
   g.restore()
   // The hood has slumped back over the shoulders. Its far rim shows behind
   // the hanger, and the front edges roll outwards above the zip.
   const hem=tint('#9a9336','#a37f30','#6d5320'),k='#17131f'
   patch(k,1184,419,1192,412,1211,412,1219,419,1217,436,1201,460,1186,436)
   patch(moss,1186,420,1193,414,1210,414,1217,420,1213,424,1190,424)
   patch(hem,1190,416,1194,414,1209,414,1213,416)
   patch(tint('#22391f','#2a3320','#17170f'),1189,420,1194,417,1209,417,1214,420,1213,437,1201,457,1190,437)
   patch(tint('#182a1b','#1e2419','#100f0d'),1194,417,1209,417,1212,421,1211,428,1192,428,1191,421)
   hanger(1201)
   // Left roll, its fold, then the narrower right one in shade.
   patch(k,1188,417,1181,421,1173,430,1168,440,1172,446,1181,448,1190,456,1197,467,1201,458,1193,444,1190,433)
   patch(moss,1187,419,1181,423,1174,431,1170,439,1173,444,1182,446,1191,454,1197,463,1199,458,1191,444,1188,433)
   patch(hem,1186,421,1180,426,1175,434,1174,438,1181,434,1186,427)
   patch(hem,1188,434,1190,444,1198,458,1197,461,1188,448,1185,438)
   patch(fern,1186,430,1181,436,1173,441,1174,443,1182,444,1190,452,1184,442,1184,436)
   patch(k,1215,417,1222,421,1229,430,1234,440,1230,446,1221,448,1213,456,1205,467,1201,458,1210,444,1213,433)
   patch(moss,1216,419,1222,423,1228,431,1232,439,1229,444,1220,446,1212,454,1205,463,1203,458,1212,444,1215,433)
   patch(fern,1219,429,1223,435,1230,440,1228,443,1220,444,1212,452,1218,442,1218,436)
   patch(hem,1215,434,1213,444,1204,458,1205,460,1214,447,1217,438)
   // Drawcords hang from an eyelet on either edge.
   for(const [x,h] of [[1190,21],[1212,16]]){
    box(x-1,456,3,h+3,k);box(x,457,1,h,ivory);box(x-1,457+h,3,3,'#d8a341')
   }
   box(1159,514,10,1,fern);box(1160,516,8,1,hem);box(1229,514,4,1,fern)
  }
  stand(p[0])
  const leather=tint(['#4a2119','#7a3a22','#a35429','#c97a3c','#f0b868'],
   ['#42201c','#733623','#a04f27','#c97234','#f5ae55'],
   ['#24111a','#4a2019','#6f3019','#9a4a1d','#d98532'])
  boot(1074,569,leather);boot(1103,571,leather)
  pack(leather)

  // The two posts, the dowel and the shelf the boots are kept on. The boards
  // at the back meet the grooves uncovered behind the raincoat.
  function stand(ink){
   box(1069,389,166,7,3);box(1069,389,166,1,1)
   for(const [x,w] of [[1074,19],[1108,31],[1149,12],[1176,40]]){box(x,392,w,1,2);box(x+2,393,w-5,1,honey)}
   box(1069,601,166,3,1);box(1069,603,166,1,ink)
   box(1069,604,166,30,4);box(1069,604,166,5,3)
   for(const [x,y,w] of [[1143,612,13],[1072,628,21],[1146,625,17],[1100,630,38],[1186,631,34]]){
    box(x,y,w,1,3);box(x+3,y+1,w-6,1,honey)
   }
   box(1069,633,166,1,8);box(1069,634,166,1,7)
   box(1069,635,166,8,5);box(1069,641,166,2,3);box(1069,643,166,2,ink)
   for(const [x,w] of [[1078,24],[1117,37],[1171,15],[1199,26]])box(x,638,w,1,3)
   box(1068,396,167,1,ink);box(1068,397,167,2,7);box(1068,398,167,1,6)
   box(1068,399,167,3,5);box(1068,402,167,2,3);box(1068,404,167,1,ink)
   for(const x of [1101,1132,1165,1201]){
    // Wire turned over the dowel, with its short end left open at the front.
    const wire=[[-4,395],[-4,394],[-3,393],[-2,392],[-1,392],[0,392],[1,392],[2,393],[3,394],[3,395],[3,396],[3,397],[3,398],[3,399],[3,400],[3,401],[3,402],[2,403],[2,404],[1,405],[1,406],[0,407],[0,408],[0,409],[0,410]]
    for(const [u,v] of wire)box(x+u-1,v-1,4,3,ink)
    for(const [u,v] of wire){box(x+u,v,2,1,7);if(v<402)box(x+u,v,1,1,9)}
   }
   for(const x of [1058,1235]){
    box(x,389,11,277,ink)
    box(x+1,390,9,275,5);box(x+1,390,2,275,7);box(x+8,390,2,275,3)
    box(x+1,390,9,2,8);box(x+1,663,9,2,2)
    for(const [y,h] of [[413,31],[461,18],[497,44],[559,25],[602,17],[648,9]])box(x+5,y,1,h,3)
    peg(x+4,399);peg(x+4,637)
   }
  }
  // Laced leather, turned a little to the left on a cleated sole.
  function boot(x,y,[ink,low,mid,high,shine]){
   const a=SceneRaster.shape(g)(x,y),k='#1c1019'
   a('#1c101966',-1,53,38,57,43,53,41,59,3,60)
   a(k,16,2,20,-1,36,0,39,3,38,16,37,29,38,42,39,52,34,57,6,57,0,53,-1,44,3,38,11,33,15,25,17,14)
   a(mid,17,3,20,1,35,2,37,4,36,16,35,29,36,46,1,46,2,42,5,39,13,35,17,26,19,14)
   // Heel and ankle turn away from the window.
   a(low,30,5,37,4,36,16,35,29,36,46,25,46,27,36,30,27,31,14)
   a(high,3,42,6,39,13,36,18,36,20,40,18,43,9,44)
   box(x+6,y+39,6,1,shine);box(x+5,y+40,3,1,shine)
   // The padded cuff, with the dark opening behind the tongue.
   a(k,18,2,21,0,35,1,36,4,31,6,21,5);a(low,21,3,24,2,33,3,33,4,24,4)
   box(x+17,y+5,3,3,high);box(x+20,y+6,12,3,high);box(x+32,y+5,4,3,mid);box(x+18,y+9,18,1,ink)
   // Tongue and six crossed laces.
   a(ink,18,10,27,10,26,22,22,32,15,36,13,34,17,26)
   for(const [u,v] of [[18,12],[18,16],[17,20],[16,24],[14,28],[12,32]]){
    box(x+u,y+v,8,1,shine);box(x+u+1,y+v+1,8,1,low);box(x+u-1,y+v,1,2,shine);box(x+u+8,y+v+1,2,1,shine)
   }
   box(x+20,y+37,1,9,ink);box(x+21,y+36,4,1,ink)
   // Welt and the blocks of the sole.
   box(x+1,y+46,37,1,shine);box(x,y+47,38,2,ink)
   box(x+1,y+49,37,4,'#59403a');box(x+1,y+49,37,1,'#8d6750')
   for(let u=4;u<36;u+=6)box(x+u,y+51,2,5,k)
  }
  // Canvas pack: lid, pocket and two buckled straps on the face, with the
  // gusset and its bottle pocket on the shaded side.
  function pack([ink,low,mid,high,shine]){
   const a=SceneRaster.shape(g)(1160,552),k='#14141c'
   const olive=tint('#6d7a2b','#706c29','#4d4519'),light=tint('#929b3c','#978937','#6f5d22')
   const lit=tint('#b6b956','#c2a648','#94782d'),deep=tint('#43551f','#474c20','#302c17'),dim=tint('#2c3c1d','#30351d','#1d1c15')
   a('#1c101966',2,71,64,74,73,67,72,77,8,79)
   a(k,26,9,29,0,46,0,51,9,51,14,46,14,45,5,31,5,30,14,26,14)
   a(mid,28,9,30,2,45,2,48,9,48,12,47,12,45,4,31,4,29,12,28,12);box(1191,553,13,1,shine)
   a(k,7,15,13,8,55,7,64,12,70,26,72,58,69,71,57,77,10,77,4,72,3,58,0,55,0,44,4,41,5,28)
   a(deep,56,10,63,14,68,27,70,57,67,69,57,75)
   a(dim,62,14,63,14,68,27,70,57,67,69,65,70,66,40)
   a(olive,7,38,56,38,55,75,11,75,6,71)
   a(deep,7,63,56,66,55,75,11,75,6,71)
   box(1161,597,3,9,deep)
   // Pocket front and its seam.
   a(k,12,49,48,49,49,71,46,73,14,73,11,70);a(olive,13,50,47,50,48,70,45,72,15,72,12,69)
   a(light,13,50,47,50,47,54,13,53);box(1174,602,33,1,lit);box(1174,607,33,1,dim)
   a(deep,13,66,48,66,48,70,45,72,15,72,12,69)
   // Lid, folded over the front.
   a(k,9,11,14,8,54,8,56,14,55,38,51,42,8,40,5,36,6,22)
   a(light,10,13,15,10,53,10,54,15,53,36,50,40,9,38,7,35,8,22)
   a(olive,8,29,54,30,53,36,50,40,9,38,7,35);box(1175,562,37,1,lit);box(1170,565,2,14,lit)
   box(1171,588,38,1,dim);a(lit,16,15,38,14,34,17,17,19)
   // Bottle pocket on the gusset.
   a(k,58,46,67,42,71,46,70,63,60,69,57,66);a(olive,59,48,66,44,69,47,68,61,60,67);box(1220,597,7,1,light)
   for(const x of [1171,1194]){
    box(x-1,580,9,36,k);box(x,581,7,34,mid);box(x,581,2,34,high);box(x+6,581,1,34,low)
    box(x-1,597,9,8,k);box(x,598,7,6,shine);box(x+2,600,3,2,ink);box(x+3,585,1,2,ink);box(x+3,590,1,2,ink);box(x+3,609,1,2,ink)
   }
  }
 }
 return {paint}
})()
